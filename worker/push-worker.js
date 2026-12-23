/* ============================================================================
   متجر بوده المكسيكي — Web Push sender (Cloudflare Worker, free plan)
   ----------------------------------------------------------------------------
   بيبعت إشعارات حقيقية للزوار حتى لو الموقع مقفول، عن طريق Web Push (VAPID).

   Bindings (dashboard → Worker → Settings):
     KV namespace   PUSH          (namespace المتجر، المفاتيح كلها بتبدأ بـ push:)
     Secret         VAPID_PRIVATE (JWK خاص بمفتاح VAPID — JSON فيه d و x و y و kty و crv)
     Var            VAPID_PUBLIC  (المفتاح العام base64url)
     Var            VAPID_SUBJECT (mailto:...)
     Var            FB_API_KEY    (مفتاح Firebase العام بتاع الموقع)
     Var            OWNER_EMAILS  (إيميلات مسموح لها تبعت، مفصولة بفاصلة)
     Secret         TEST_KEY      (اختياري — للتشخيص فقط)

   Endpoints:
     POST /sub     {endpoint, keys:{p256dh,auth}, uid, favs, dls}
     POST /prefs   {endpoint, favs, dls, uid}
     POST /unsub   {endpoint}
     POST /ack     {sid, title, ts}            (من الـ service worker وقت الاختبار)
     POST /notify  {kind:'new'|'upd'|'reply'|'custom', appId, name, ver, title, body, url, uid, skip, limit}
     GET  /status  (للمالك أو TEST_KEY)
   ========================================================================== */
const SITE = "https://dshdljfs-prog.github.io";
const KEY_PREFIX = "push:s:";
const UID_PREFIX = "push:u:";
const ACK_PREFIX = "push:a:";

function cors(origin) {
  const ok = origin === SITE || origin === "http://localhost:8788" || origin === "http://127.0.0.1:8788";
  return {
    "access-control-allow-origin": ok ? origin : SITE,
    "access-control-allow-headers": "content-type,authorization,x-test-key",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-max-age": "86400",
    vary: "origin",
  };
}
const j = (o, status, origin) =>
  new Response(JSON.stringify(o), { status: status || 200, headers: { ...cors(origin), "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

/* ---------- encoding helpers ---------- */
const te = new TextEncoder();
function b64uFromBytes(bytes) {
  let s = "";
  const b = new Uint8Array(bytes);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function bytesFromB64u(s) {
  const b64 = String(s || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
  const raw = atob(b64 + pad);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
function concat(...arrs) {
  const n = arrs.reduce((a, x) => a + x.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const a of arrs) { out.set(a, o); o += a.length; }
  return out;
}
async function sha256B64u(str) {
  const d = await crypto.subtle.digest("SHA-256", te.encode(str));
  return b64uFromBytes(d).slice(0, 32);
}
async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, len * 8);
  return new Uint8Array(bits);
}

/* ---------- VAPID (RFC 8292) ---------- */
const JWT_CACHE = new Map();
async function vapidAuth(endpoint, env) {
  const aud = new URL(endpoint).origin;
  const cached = JWT_CACHE.get(aud);
  if (cached && cached.exp > Date.now() / 1000 + 300) return `vapid t=${cached.jwt}, k=${env.VAPID_PUBLIC}`;
  const header = b64uFromBytes(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const exp = Math.floor(Date.now() / 1000) + 11 * 3600;
  const payload = b64uFromBytes(te.encode(JSON.stringify({ aud, exp, sub: env.VAPID_SUBJECT || "mailto:dshdljfs@gmail.com" })));
  const priv = JSON.parse(env.VAPID_PRIVATE);
  const key = await crypto.subtle.importKey("jwk", priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, te.encode(`${header}.${payload}`));
  const jwt = `${header}.${payload}.${b64uFromBytes(sig)}`;
  JWT_CACHE.set(aud, { jwt, exp });
  return `vapid t=${jwt}, k=${env.VAPID_PUBLIC}`;
}

/* ---------- payload encryption (RFC 8291 / aes128gcm) ---------- */
async function encryptPayload(obj, p256dh, auth) {
  const uaPublic = bytesFromB64u(p256dh);
  const authSecret = bytesFromB64u(auth);
  const asKeys = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey("raw", asKeys.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, asKeys.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, concat(te.encode("WebPush: info\0"), uaPublic, asPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const padded = concat(te.encode(JSON.stringify(obj)), new Uint8Array([2]));
  const ck = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, tagLength: 128 }, ck, padded));
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  return concat(salt, rs, new Uint8Array([asPublic.length]), asPublic, ct);
}

async function deliver(rec, payload, env) {
  try {
    const auth = await vapidAuth(rec.ep, env);
    const body = await encryptPayload(payload, rec.k.p256dh, rec.k.auth);
    const r = await fetch(rec.ep, {
      method: "POST",
      headers: {
        Authorization: auth,
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: String(payload.ttl || 86400),
        Urgency: payload.urgency || "normal",
      },
      body,
    });
    return { status: r.status };
  } catch (e) {
    return { status: 0, err: String(e).slice(0, 120) };
  }
}

/* ---------- admin auth ---------- */
async function whoIs(token, env) {
  if (!token) return null;
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FB_API_KEY}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idToken: token }),
  });
  if (!r.ok) return null;
  const d = await r.json().catch(() => null);
  const u = d && d.users && d.users[0];
  if (!u) return null;
  return { uid: u.localId, email: String(u.email || "").toLowerCase() };
}
function isAdmin(who, env) {
  if (!who) return false;
  const list = String(env.OWNER_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return list.indexOf(who.email) > -1;
}

/* ---------- KV helpers ---------- */
async function listKeys(env, prefix) {
  const out = [];
  let cursor = undefined;
  for (let i = 0; i < 10; i++) {
    const page = await env.PUSH.list({ prefix, cursor, limit: 1000 });
    for (const k of page.keys) out.push(k.name);
    if (page.list_complete) break;
    cursor = page.cursor;
  }
  return out;
}
const recKey = (sid) => KEY_PREFIX + sid;
async function getRec(env, sid) {
  const raw = await env.PUSH.get(recKey(sid));
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}

async function saveSub(env, rec) {
  const sid = await sha256B64u(rec.ep);
  const row = { ep: rec.ep, k: rec.k, uid: rec.uid || "", favs: rec.favs || [], dls: rec.dls || [], ts: Date.now(), ua: (rec.ua || "").slice(0, 90) };
  await env.PUSH.put(recKey(sid), JSON.stringify(row));
  if (row.uid) await env.PUSH.put(UID_PREFIX + row.uid + ":" + sid, "1");
  return sid;
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get("origin") || "";
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });

    try {
      if (path === "/" || path === "/health") return j({ ok: true, service: "boda-push" }, 200, origin);

      /* ---- subscribe ---- */
      if (path === "/sub" && req.method === "POST") {
        const b = await req.json().catch(() => null);
        if (!b || !b.endpoint || !b.keys || !b.keys.p256dh || !b.keys.auth) return j({ ok: false, error: "bad_subscription" }, 400, origin);
        if (!/^https:\/\//.test(b.endpoint)) return j({ ok: false, error: "bad_endpoint" }, 400, origin);
        if (String(b.endpoint).length > 900) return j({ ok: false, error: "endpoint_too_long" }, 400, origin);
        const sid = await saveSub(env, {
          ep: b.endpoint, k: { p256dh: b.keys.p256dh, auth: b.keys.auth },
          uid: b.uid || "", favs: Array.isArray(b.favs) ? b.favs.slice(0, 60) : [], dls: Array.isArray(b.dls) ? b.dls.slice(0, 60) : [],
          ua: req.headers.get("user-agent") || "",
        });
        return j({ ok: true, sid }, 200, origin);
      }

      /* ---- prefs (favourites / downloads) ---- */
      if (path === "/prefs" && req.method === "POST") {
        const b = await req.json().catch(() => null);
        if (!b || !b.endpoint) return j({ ok: false, error: "bad_request" }, 400, origin);
        const sid = await sha256B64u(b.endpoint);
        const rec = await getRec(env, sid);
        if (!rec) return j({ ok: false, error: "not_subscribed" }, 404, origin);
        rec.favs = Array.isArray(b.favs) ? b.favs.slice(0, 60) : rec.favs;
        rec.dls = Array.isArray(b.dls) ? b.dls.slice(0, 60) : rec.dls;
        if (b.uid && b.uid !== rec.uid) { rec.uid = b.uid; await env.PUSH.put(UID_PREFIX + b.uid + ":" + sid, "1"); }
        rec.ts = Date.now();
        await env.PUSH.put(recKey(sid), JSON.stringify(rec));
        return j({ ok: true }, 200, origin);
      }

      /* ---- unsubscribe ---- */
      if (path === "/unsub" && req.method === "POST") {
        const b = await req.json().catch(() => null);
        if (!b || !b.endpoint) return j({ ok: false, error: "bad_request" }, 400, origin);
        const sid = await sha256B64u(b.endpoint);
        const rec = await getRec(env, sid);
        await env.PUSH.delete(recKey(sid));
        if (rec && rec.uid) await env.PUSH.delete(UID_PREFIX + rec.uid + ":" + sid);
        return j({ ok: true }, 200, origin);
      }

      /* ---- delivery ack from the service worker ---- */
      if (path === "/ack" && req.method === "POST") {
        const b = await req.json().catch(() => null);
        if (!b || !b.sid) return j({ ok: false }, 400, origin);
        await env.PUSH.put(ACK_PREFIX + String(b.sid).slice(0, 40), JSON.stringify({ sid: b.sid, title: String(b.title || "").slice(0, 120), ts: b.ts || Date.now(), at: Date.now() }));
        return j({ ok: true }, 200, origin);
      }

      /* ---- admin: send ---- */
      if (path === "/notify" && req.method === "POST") {
        const auth = req.headers.get("authorization") || "";
        const token = auth.replace(/^Bearer\s+/i, "");
        const testKey = req.headers.get("x-test-key") || "";
        let admin = false;
        if (env.TEST_KEY && testKey && testKey === env.TEST_KEY) admin = true;
        else admin = isAdmin(await whoIs(token, env), env);
        if (!admin) return j({ ok: false, error: "unauthorized" }, 401, origin);

        const b = await req.json().catch(() => null);
        if (!b || !b.kind) return j({ ok: false, error: "bad_request" }, 400, origin);
        const skip = Math.max(0, parseInt(b.skip, 10) || 0);
        const limit = Math.min(60, Math.max(1, parseInt(b.limit, 10) || 60));

        let sids = [];
        if (b.kind === "reply") {
          if (!b.uid) return j({ ok: false, error: "uid_required" }, 400, origin);
          const keys = await listKeys(env, UID_PREFIX + b.uid + ":");
          sids = keys.map((k) => k.slice((UID_PREFIX + b.uid + ":").length));
        } else {
          const keys = await listKeys(env, KEY_PREFIX);
          sids = keys.map((k) => k.slice(KEY_PREFIX.length));
        }

        const total = sids.length;
        const page = sids.slice(skip, skip + limit);
        const recs = [];
        for (const sid of page) {
          const rec = await getRec(env, sid);
          if (!rec) continue;
          if (b.kind === "upd") {
            const hit = (rec.favs || []).indexOf(b.appId) > -1 || (rec.dls || []).indexOf(b.appId) > -1;
            if (!hit) continue;
          }
          recs.push({ sid, rec });
        }

        const base = b.url || SITE + "/";
        const payload = (sid) => {
          if (b.kind === "new") return { title: "تطبيق جديد: " + (b.name || ""), body: "نزل على المتجر — افتح وشوف", url: base, tag: "msu-new-" + (b.appId || ""), sid, ack: !!b.ack };
          if (b.kind === "upd") return { title: "تحديث: " + (b.name || ""), body: b.ver ? "النسخة " + b.ver + " نزلت — حدّث تطبيقك" : "نسخة جديدة نزلت — حدّث تطبيقك", url: base, tag: "msu-upd-" + (b.appId || ""), sid, ack: !!b.ack };
          if (b.kind === "reply") return { title: "رد جديد على رسالتك", body: "افتح المتجر وشوف رد الإدارة", url: base + "#contact", tag: "msu-reply", sid, ack: !!b.ack };
          return { title: b.title || "متجر بوده المكسيكي", body: b.body || "", url: base, tag: b.tag || "msu-msg", sid, ack: !!b.ack };
        };

        let sent = 0, failed = 0, gone = 0;
        const chunks = [];
        for (let i = 0; i < recs.length; i += 15) chunks.push(recs.slice(i, i + 15));
        for (const chunk of chunks) {
          const res = await Promise.all(chunk.map(async ({ sid, rec }) => ({ sid, r: await deliver(rec, payload(sid), env) })));
          for (const { sid, r } of res) {
            if (r.status >= 200 && r.status < 300) sent++;
            else if (r.status === 404 || r.status === 410) { gone++; await env.PUSH.delete(recKey(sid)); }
            else failed++;
          }
        }
        return j({ ok: true, kind: b.kind, total, considered: recs.length, sent, failed, gone, more: skip + limit < total, nextSkip: skip + limit }, 200, origin);
      }

      /* ---- status / diagnostics ---- */
      if (path === "/status" && req.method === "GET") {
        const auth = req.headers.get("authorization") || "";
        const token = auth.replace(/^Bearer\s+/i, "");
        const testKey = req.headers.get("x-test-key") || "";
        let admin = false;
        if (env.TEST_KEY && testKey && testKey === env.TEST_KEY) admin = true;
        else admin = isAdmin(await whoIs(token, env), env);
        if (!admin) return j({ ok: false, error: "unauthorized" }, 401, origin);
        const subs = await listKeys(env, KEY_PREFIX);
        const acks = await listKeys(env, ACK_PREFIX);
        const ackRows = [];
        for (const k of acks.slice(0, 20)) {
          const v = await env.PUSH.get(k);
          if (v) { try { ackRows.push(JSON.parse(v)); } catch (e) {} }
        }
        return j({ ok: true, subscriptions: subs.length, acks: ackRows }, 200, origin);
      }

      return j({ ok: false, error: "not_found" }, 404, origin);
    } catch (e) {
      return j({ ok: false, error: "server_error", detail: String(e).slice(0, 200) }, 500, origin);
    }
  },
};
