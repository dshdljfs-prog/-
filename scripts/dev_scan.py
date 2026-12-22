#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
فحص تطبيقات المطورين قبل النشر.

بياخد ملف APK (من سيرفر الرفع) ويعمل عليه:
  - تحليل ثابت: اسم الحزمة والإصدار، شهادة التوقيع وبصمتها، الأذونات (والخطيرة
    منها)، المكوّنات المصدَّرة، تحميل كود ديناميكي، روابط ودومينات وآيبيات
    مكتوبة جوه الكود، مفاتيح مكتوبة جوه الملف، وهل الملف فعلًا APK سليم.
  - سمعة: بحث بالبصمة (SHA-256) على VirusTotal لو مفتاح VT_KEY متظبط.
    مفيش رفع لأي ملف عند أي طرف تالت.

بيطلع ملف scans/<id>.json فيه الحكم والأسباب، ولو الحكم "آمن" بينشر التطبيق
على طول (إصدار على GitHub + تحديث data.json).

الاستخدام:  python3 scripts/dev_scan.py <id> <url> <name>
"""
import base64
import hashlib
import json
import os
import re
import struct
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile

REPO = os.environ.get("REPO") or os.environ.get("GITHUB_REPOSITORY", "")
TOKEN = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN", "")
VT_KEY = os.environ.get("VT_KEY", "")
API = "https://api.github.com"
UPLOADS = "https://uploads.github.com"
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120 Safari/537.36")

# ------------------------------------------------------------------ أذونات
DANGEROUS = {
    "android.permission.SEND_SMS": "إرسال رسائل SMS",
    "android.permission.READ_SMS": "قراءة الرسائل",
    "android.permission.RECEIVE_SMS": "استقبال الرسائل",
    "android.permission.RECEIVE_MMS": "استقبال MMS",
    "android.permission.READ_CALL_LOG": "قراءة سجل المكالمات",
    "android.permission.WRITE_CALL_LOG": "تعديل سجل المكالمات",
    "android.permission.CALL_PHONE": "الاتصال من غير تدخّل",
    "android.permission.PROCESS_OUTGOING_CALLS": "مراقبة المكالمات الصادرة",
    "android.permission.READ_CONTACTS": "قراءة جهات الاتصال",
    "android.permission.WRITE_CONTACTS": "تعديل جهات الاتصال",
    "android.permission.RECORD_AUDIO": "تسجيل الصوت",
    "android.permission.CAMERA": "الكاميرا",
    "android.permission.ACCESS_FINE_LOCATION": "الموقع الدقيق",
    "android.permission.ACCESS_BACKGROUND_LOCATION": "الموقع في الخلفية",
    "android.permission.READ_PHONE_STATE": "بيانات الجهاز والخط",
    "android.permission.READ_PHONE_NUMBERS": "رقم الهاتف",
    "android.permission.REQUEST_INSTALL_PACKAGES": "تثبيت تطبيقات تانية",
    "android.permission.SYSTEM_ALERT_WINDOW": "الرسم فوق التطبيقات",
    "android.permission.MANAGE_EXTERNAL_STORAGE": "التحكم الكامل في الملفات",
    "android.permission.READ_EXTERNAL_STORAGE": "قراءة الملفات",
    "android.permission.WRITE_EXTERNAL_STORAGE": "الكتابة على الملفات",
    "android.permission.QUERY_ALL_PACKAGES": "معرفة كل التطبيقات المثبتة",
    "android.permission.PACKAGE_USAGE_STATS": "معرفة استخدام التطبيقات",
    "android.permission.BIND_ACCESSIBILITY_SERVICE": "خدمة إمكانية الوصول",
    "android.permission.RECEIVE_BOOT_COMPLETED": "التشغيل مع بداية الجهاز",
    "android.permission.FOREGROUND_SERVICE": "خدمة في المقدمة",
    "android.permission.POST_NOTIFICATIONS": "الإشعارات",
    "android.permission.INTERNET": "الإنترنت",
    "android.permission.ACCESS_NETWORK_STATE": "حالة الشبكة",
    "android.permission.VIBRATE": "الاهتزاز",
    "android.permission.WAKE_LOCK": "منع النوم",
}

HIGH_RISK = {
    "SEND_SMS", "READ_SMS", "RECEIVE_SMS", "RECEIVE_MMS", "READ_CALL_LOG",
    "WRITE_CALL_LOG", "CALL_PHONE", "PROCESS_OUTGOING_CALLS",
    "BIND_ACCESSIBILITY_SERVICE", "REQUEST_INSTALL_PACKAGES",
    "SYSTEM_ALERT_WINDOW", "MANAGE_EXTERNAL_STORAGE", "QUERY_ALL_PACKAGES",
    "PACKAGE_USAGE_STATS", "ACCESS_BACKGROUND_LOCATION",
}

DEBUG_CERT_HINTS = [b"Android Debug", b"CN=Android Debug", b"debug.keystore"]

URL_RE = re.compile(rb"https?://[A-Za-z0-9._~:/?#\[\]@!$&'()*+,;=%-]{4,120}")
IP_RE = re.compile(rb"\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b")
KEY_RES = [
    (re.compile(rb"AIza[0-9A-Za-z_\-]{35}"), "مفتاح Google API"),
    (re.compile(rb"AKIA[0-9A-Z]{16}"), "مفتاح AWS"),
    (re.compile(rb"sk_live_[0-9A-Za-z]{16,}"), "مفتاح Stripe حقيقي"),
    (re.compile(rb"-----BEGIN (?:RSA )?PRIVATE KEY-----"), "مفتاح خاص مكتوب جوه الملف"),
    (re.compile(rb"ghp_[0-9A-Za-z]{30,}"), "توكن GitHub"),
]
DYN_HINTS = [b"DexClassLoader", b"InMemoryDexClassLoader", b"loadDex"]
TRUSTED_TLDS = (".google.com", ".googleapis.com", ".gstatic.com", ".android.com",
                ".firebaseio.com", ".firebaseapp.com", ".github.com",
                ".githubusercontent.com", ".schema.org", ".w3.org", ".apache.org",
                ".kotlinlang.org", ".jetbrains.com", ".facebook.com",
                ".cloudflare.com", ".cloudflareinsights.com", ".mozilla.org")


# --------------------------------------------------------- قراءة AXML (manifest)
def _pool(data, off):
    (typ, hsize, size, count, styles, flags, sstart, send_) = struct.unpack_from("<HHIIIIII", data, off)
    utf8 = bool(flags & (1 << 8))
    offs = [struct.unpack_from("<I", data, off + hsize + 4 * i)[0] for i in range(count)]
    base = off + sstart
    out = []
    for o in offs:
        p = base + o
        if utf8:
            n = data[p]
            p += 2 if n & 0x80 else 1
            n = data[p]
            if n & 0x80:
                n = ((n & 0x7F) << 8) | data[p + 1]
                p += 2
            else:
                p += 1
            out.append(data[p:p + n].decode("utf-8", "replace"))
        else:
            n = struct.unpack_from("<H", data, p)[0]
            p += 2
            if n & 0x8000:
                n = ((n & 0x7FFF) << 16) | struct.unpack_from("<H", data, p)[0]
                p += 2
            out.append(data[p:p + n * 2].decode("utf-16-le", "replace"))
    return out


def parse_axml(data):
    """بيرجّع (package attrs, [elements]) من AndroidManifest.xml الثنائي."""
    if len(data) < 8 or struct.unpack_from("<H", data, 0)[0] != 0x0003:
        return None
    off = struct.unpack_from("<H", data, 2)[0]
    strings, resmap, elements = [], [], []
    while off + 8 <= len(data):
        typ, hsize, size = struct.unpack_from("<HHI", data, off)
        if size < 8:
            break
        if typ == 0x0001:
            strings = _pool(data, off)
        elif typ == 0x0180:
            n = (size - hsize) // 4
            resmap = [struct.unpack_from("<I", data, off + hsize + 4 * i)[0] for i in range(n)]
        elif typ == 0x0102:  # START_ELEMENT
            ns_i, name_i, astart, asize, acount = struct.unpack_from("<IIHHH", data, off + 16)
            attrs = []
            for i in range(acount):
                a = off + 16 + astart + i * asize
                ans, anm, araw = struct.unpack_from("<III", data, a)
                dsize, res0, dtype, ddata = struct.unpack_from("<HBBI", data, a + 12)
                nm = strings[anm] if anm < len(strings) else ""
                if dtype == 0x03:
                    val = strings[ddata] if ddata < len(strings) else ""
                elif dtype in (0x10, 0x11):
                    val = str(ddata)
                elif dtype == 0x12:
                    val = "true" if ddata else "false"
                elif dtype == 0x01:
                    val = "@ref/0x%08x" % ddata
                elif araw and araw != 0xFFFFFFFF and araw < len(strings):
                    val = strings[araw]
                else:
                    val = str(ddata)
                attrs.append((nm, val))
            elements.append((strings[name_i] if name_i < len(strings) else "", dict(attrs)))
        elif typ == 0x0103:  # END_ELEMENT
            pass
        off += size
    return elements


def cert_from_signing_block(raw):
    """بيطلع شهادة التوقيع (DER) من APK Signing Block (توقيع v2/v3)."""
    try:
        eocd = raw.rfind(b"PK\x05\x06")
        if eocd < 0:
            return None
        cd_off = struct.unpack_from("<I", raw, eocd + 16)[0]
        magic = b"APK Sig Block 42"
        blk_end = cd_off
        if raw[blk_end - 16:blk_end] != magic:
            return None
        size2 = struct.unpack_from("<Q", raw, blk_end - 24)[0]
        blk_start = blk_end - size2 - 8
        p = blk_start + 8
        end = blk_end - 24
        while p + 12 <= end:
            plen = struct.unpack_from("<Q", raw, p)[0]
            pid = struct.unpack_from("<I", raw, p + 8)[0]
            val = raw[p + 12:p + 8 + plen]
            if pid in (0x7109871a, 0xf05368c0):  # v2 أو v3
                q = 4 + 4  # signers: length-prefixed
                n = struct.unpack_from("<I", val, 0)[0]
                if n == 0:
                    return None
                slen = struct.unpack_from("<I", val, 4)[0]
                signer = val[8:8 + slen]
                sd_len = struct.unpack_from("<I", signer, 0)[0]
                signed = signer[4:4 + sd_len]
                dg_len = struct.unpack_from("<I", signed, 0)[0]
                p2 = 4 + dg_len
                certs_len = struct.unpack_from("<I", signed, p2)[0]
                p3 = p2 + 4
                clen = struct.unpack_from("<I", signed, p3)[0]
                return signed[p3 + 4:p3 + 4 + clen]
            p += 8 + plen
    except Exception:
        return None
    return None


def cert_from_v1(z):
    for n in z.namelist():
        if n.upper().startswith("META-INF/") and n.upper().endswith((".RSA", ".DSA", ".EC")):
            try:
                der = z.read(n)
                i = der.find(b"\x30\x82")
                return der[i:] if i >= 0 else der
            except Exception:
                return None
    return None


def printable(der, n=80):
    runs = re.findall(rb"[ -~]{4,}", der)
    txt = " | ".join(r.decode("ascii", "replace") for r in runs[:6])
    return txt[:n]


# ------------------------------------------------------------------ التحليل
def analyse(path):
    facts = {"permissions": [], "dangerousPermissions": [], "components": [],
             "exported": [], "urls": [], "ips": [], "keys": [], "dynamic": False,
             "isApk": False, "hasDex": False, "cert": {}}
    reasons, risks = [], []

    with open(path, "rb") as f:
        raw = f.read()

    if not raw.startswith(b"PK\x03\x04"):
        facts["isApk"] = False
        return facts, ["الملف مش ZIP صالح — يعني مش APK حقيقي"], ["الملف مش APK"]

    try:
        z = zipfile.ZipFile(path)
    except Exception as e:
        return facts, ["الملف تالف: %s" % e], ["ملف تالف"]

    names = z.namelist()
    facts["isApk"] = "AndroidManifest.xml" in names
    facts["hasDex"] = any(n.endswith(".dex") for n in names)
    facts["entries"] = len(names)

    if not facts["isApk"]:
        return facts, ["مفيش AndroidManifest.xml جوه الملف — مش تطبيق أندرويد"], ["مش APK"]
    if not facts["hasDex"]:
        reasons.append("مفيش كود dex جوه الملف")
        risks.append("ملف من غير كود")

    # المانيفست
    try:
        man = parse_axml(z.read("AndroidManifest.xml")) or []
    except Exception as e:
        man = []
        reasons.append("المانيفست مش مقروء: %s" % e)
    pkg = ver = vcode = None
    perms, comps = [], []
    for name, attrs in man:
        if name == "manifest":
            pkg = attrs.get("package")
            ver = attrs.get("versionName")
            vcode = attrs.get("versionCode")
        elif name in ("uses-permission", "uses-permission-sdk-23"):
            p = attrs.get("name")
            if p:
                perms.append(p)
        elif name in ("activity", "activity-alias", "service", "receiver", "provider"):
            comps.append({"type": name, "name": attrs.get("name") or "",
                          "exported": attrs.get("exported")})
    facts.update({"package": pkg, "versionName": ver, "versionCode": vcode})
    facts["permissions"] = perms
    facts["components"] = comps
    facts["exported"] = [c for c in comps if str(c["exported"]).lower() == "true"]

    for p in perms:
        short = p.rsplit(".", 1)[-1]
        if p in DANGEROUS:
            facts["dangerousPermissions"].append({"name": p, "why": DANGEROUS[p]})
        elif short in DANGEROUS and short not in ("INTERNET",):
            facts["dangerousPermissions"].append({"name": p, "why": DANGEROUS.get("android.permission." + short, short)})

    # الشهادة
    der = cert_from_signing_block(raw) or cert_from_v1(z)
    if der:
        facts["cert"] = {
            "sha256": hashlib.sha256(der).hexdigest(),
            "subject": printable(der),
            "scheme": "v2/v3" if cert_from_signing_block(raw) else "v1",
            "debug": any(h in der for h in DEBUG_CERT_HINTS),
        }
    else:
        facts["cert"] = {"missing": True}

    # الكود: نصوص وروابط ومفاتيح
    blob = b""
    for n in names:
        if n.endswith(".dex"):
            try:
                blob += z.read(n)
            except Exception:
                pass
    for h in DYN_HINTS:
        if h in blob:
            facts["dynamic"] = True
            break
    facts["bundledDex"] = [n for n in names if n.endswith(".dex") and not re.match(r"classes\d*\.dex$", n)]
    if facts["bundledDex"]:
        reasons.append("فيه ملف dex جوه الأصول: " + "، ".join(facts["bundledDex"][:3]))

    urls, ips, keys = set(), set(), []
    for m in URL_RE.finditer(blob):
        try:
            u = m.group(0).decode("ascii", "replace")
        except Exception:
            continue
        host = re.sub(r"^https?://", "", u).split("/")[0].split(":")[0].lower()
        trusted = any(host == t[1:] or host.endswith(t) for t in TRUSTED_TLDS)
        if re.match(r"^(?:\d{1,3}\.){3}\d{1,3}$", host):
            ips.add(host)
        elif "." in host and not trusted:
            urls.add(host)
        if len(urls) > 60:
            break
    for rx, label in KEY_RES:
        m = rx.search(blob)
        if m:
            keys.append(label)
    facts["urls"] = sorted(urls)[:40]
    facts["ips"] = sorted(ips)[:20]
    facts["keys"] = keys

    # ---------------- الحكم ----------------
    high = [p for p in perms if p.rsplit(".", 1)[-1] in HIGH_RISK]
    facts["highRisk"] = high

    if facts["cert"].get("missing"):
        risks.append("التطبيق مش موقّع")
        reasons.append("مفيش شهادة توقيع — ملف مش موقّع")
    elif facts["cert"].get("debug"):
        reasons.append("موقّع بمفتاح تجريبي (debug) — ملاحظة، مش خطر بحد ذاته")

    if facts["keys"]:
        reasons.append("مفاتيح مكتوبة جوه الملف: " + "، ".join(keys))
        risks.append("مفاتيح مكشوفة")

    if facts["dynamic"]:
        reasons.append("بيحمّل كود ديناميكي وقت التشغيل (DexClassLoader وأمثاله)")
        risks.append("تحميل كود ديناميكي")

    if ips:
        reasons.append("آيبيات مكتوبة جوه الكود: " + "، ".join(sorted(ips)[:5]))
        risks.append("آيبيات مباشرة")

    if facts["urls"]:
        reasons.append("دومينات مكتوبة جوه الكود: " + "، ".join(facts["urls"][:5]))

    sms = [p for p in perms if p.rsplit(".", 1)[-1] in ("SEND_SMS", "READ_SMS", "RECEIVE_SMS", "RECEIVE_MMS")]
    if sms:
        reasons.append("بيطلب أذونات رسائل: " + "، ".join(p.rsplit(".", 1)[-1] for p in sms))
        risks.append("أذونات رسائل")

    if high:
        reasons.append("أذونات خطيرة: " + "، ".join(sorted({p.rsplit('.', 1)[-1] for p in high})))
        risks.append("أذونات خطيرة")

    if facts["exported"]:
        reasons.append("%d مكوّن مصدَّر (exported) — أي تطبيق تاني يقدر يناديه" % len(facts["exported"]))

    return facts, reasons, risks


def verdict_of(facts, reasons, risks, vt):
    """بيرجّع clean / dangerous / uncertain + الأسباب المختصرة."""
    if vt and vt.get("malicious", 0) > 0:
        return "dangerous", ["VirusTotal: %d محرك شايفه ضار من %d" % (vt["malicious"], vt.get("total", 0))]
    if not facts.get("isApk") or not facts.get("hasDex"):
        return "dangerous", ["الملف مش تطبيق أندرويد سليم"]
    perms = {p.rsplit(".", 1)[-1] for p in facts.get("permissions", [])}
    sms = perms & {"SEND_SMS", "READ_SMS", "RECEIVE_SMS", "RECEIVE_MMS"}
    # خطر واضح: رسائل + (تحميل كود أو دومينات/آيبيات غير معروفة أو تثبيت تطبيقات)
    if sms and (facts.get("dynamic") or facts.get("urls") or facts.get("ips")
                or "REQUEST_INSTALL_PACKAGES" in perms):
        return "dangerous", ["بيطلب أذونات رسائل ومعاه " + (
            "تحميل كود ديناميكي" if facts.get("dynamic") else
            "دومينات/آيبيات مكتوبة جوه الكود" if (facts.get("urls") or facts.get("ips")) else
            "القدرة على تثبيت تطبيقات")]
    if "BIND_ACCESSIBILITY_SERVICE" in perms and (facts.get("dynamic") or facts.get("urls")):
        return "dangerous", ["خدمة إمكانية وصول مع تحميل كود/دومينات خارجية"]
    if facts.get("dynamic") and (facts.get("ips") or facts.get("keys")):
        return "dangerous", ["تحميل كود ديناميكي مع آيبيات أو مفاتيح مكشوفة"]
    if len(facts.get("dangerousPermissions", [])) >= 3 or facts.get("dynamic") \
            or facts.get("ips") or facts.get("keys"):
        return "uncertain", reasons[:4] or ["محتاج مراجعة بشرية"]
    if not vt:
        return "clean", ["الفحص الثابت نضيف (مفيش فحص سمعة — مفتاح VirusTotal مش متظبط)"]
    if vt.get("unknown"):
        return "uncertain", ["البصمة مش موجودة على VirusTotal — أول مرة يتشاف"]
    return "clean", ["الفحص الثابت نضيف وفيروس توتال مفيهوش أي بلاغ"]


def vt_lookup(sha):
    if not VT_KEY:
        return None
    req = urllib.request.Request("https://www.virustotal.com/api/v3/files/" + sha,
                                 headers={"x-apikey": VT_KEY, "User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            j = json.loads(r.read().decode())
        st = (j.get("data") or {}).get("attributes", {}).get("last_analysis_stats", {}) or {}
        return {"malicious": int(st.get("malicious", 0)), "suspicious": int(st.get("suspicious", 0)),
                "total": sum(int(v) for v in st.values() if isinstance(v, (int, float))),
                "link": "https://www.virustotal.com/gui/file/" + sha}
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return {"unknown": True, "malicious": 0, "total": 0}
        return {"error": "http%d" % e.code}
    except Exception as e:
        return {"error": str(e)[:80]}


# ------------------------------------------------------------ GitHub helpers
def gh(method, url, data=None, headers=None, timeout=600):
    h = {"Authorization": "Bearer " + TOKEN, "Accept": "application/vnd.github+json",
         "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "boda-dev-scan"}
    if headers:
        h.update(headers)
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        body = r.read()
        try:
            return r.status, json.loads(body.decode() or "{}")
        except Exception:
            return r.status, {}


def download(url, path):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=900) as r, open(path, "wb") as f:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            f.write(b)
    return os.path.getsize(path)


def safe(s, n=90):
    return ("".join(c if (c.isalnum() or c in "-_.") else "_" for c in str(s))[:n] or "app")


def put_file(path, text, message):
    """بيكتب/بيحدّث ملف في المستودع عبر API."""
    body = {"message": message, "content": base64.b64encode(text.encode("utf-8")).decode(), "branch": "main"}
    try:
        st, cur = gh("GET", "%s/repos/%s/contents/%s?ref=main" % (API, REPO, path))
        if cur.get("sha"):
            body["sha"] = cur["sha"]
    except urllib.error.HTTPError as e:
        if e.code != 404:
            raise
    for i in range(5):
        try:
            gh("PUT", "%s/repos/%s/contents/%s" % (API, REPO, path),
               json.dumps(body).encode(), {"Content-Type": "application/json"})
            return True
        except urllib.error.HTTPError as e:
            if e.code in (409, 422):
                try:
                    st, cur = gh("GET", "%s/repos/%s/contents/%s?ref=main" % (API, REPO, path))
                    if cur.get("sha"):
                        body["sha"] = cur["sha"]
                except Exception:
                    pass
                time.sleep(2)
                continue
            print("تعذّر كتابة %s: %s" % (path, e), file=sys.stderr)
            return False
    return False


def read_data():
    st, cur = gh("GET", "%s/repos/%s/contents/data.json?ref=main" % (API, REPO))
    d = json.loads(base64.b64decode(cur.get("content") or "").decode())
    return d, cur.get("sha")


def write_data(d, sha, msg):
    body = {"message": msg,
            "content": base64.b64encode(json.dumps(d, ensure_ascii=False, indent=1).encode()).decode(),
            "sha": sha, "branch": "main"}
    gh("PUT", "%s/repos/%s/contents/data.json" % (API, REPO),
       json.dumps(body).encode(), {"Content-Type": "application/json"})


def find_update_target(facts):
    """بيرجّع معرّف التطبيق المنشور اللي الملف ده تحديث ليه، أو None.

    المطابقة باسم الحزمة: بنقرا سجلات الفحص القديمة، ولو فيها نفس اسم الحزمة بنشوف
    رابط الملف بتاعها موجود في data.json ولا لأ. لو موجود يبقى الملف الجديد نسخة
    تانية من نفس التطبيق — ومش بننشره تلقائي كتطبيق جديد عشان مايبقاش عندنا إدخالين
    لنفس التطبيق. القرار بيرجع للإدارة من اللوحة.
    """
    pkg = str((facts or {}).get("package") or "").strip()
    if not pkg:
        return None
    try:
        d, _ = read_data()
    except Exception:
        return None
    by_url = {}
    for a in d.get("apps") or []:
        for k in ("src", "url"):
            u = str(a.get(k) or "").strip()
            if u:
                by_url[u] = a.get("id")
    if not os.path.isdir("scans"):
        return None
    for fn in sorted(os.listdir("scans")):
        if not fn.endswith(".json"):
            continue
        try:
            with open(os.path.join("scans", fn), encoding="utf-8") as f:
                rec = json.load(f)
        except Exception:
            continue
        if str((rec.get("facts") or {}).get("package") or "").strip() != pkg:
            continue
        aid = by_url.get(str(rec.get("url") or "").strip())
        if aid:
            return aid
    return None


def publish(app, local, aid):
    """بينشر التطبيق: إصدار على GitHub + إضافة في data.json، وبيتأكد إن الإضافة ثبتت."""
    tag = "app-" + safe(aid, 40)
    try:
        st, rel = gh("POST", "%s/repos/%s/releases" % (API, REPO), json.dumps({
            "tag_name": tag, "name": (app.get("name") or aid)[:120],
            "body": "تطبيق من لوحة المطورين — %s" % aid,
            "draft": False, "prerelease": False}).encode(), {"Content-Type": "application/json"})
    except urllib.error.HTTPError as e:
        if e.code == 422:
            st, rel = gh("GET", "%s/repos/%s/releases/tags/%s" % (API, REPO, tag))
        else:
            raise
    asset_name = safe(aid + "-" + (app.get("apkName") or "app.apk"), 120)
    try:
        with open(local, "rb") as fh:
            st, asset = gh("POST", "%s/repos/%s/releases/%s/assets?name=%s" % (
                UPLOADS, REPO, rel["id"], urllib.parse.quote(asset_name)), fh,
                {"Content-Type": "application/vnd.android.package-archive",
                 "Content-Length": str(os.path.getsize(local))})
    except urllib.error.HTTPError as e:
        if e.code != 422:
            raise
        st, listing = gh("GET", "%s/repos/%s/releases/%s/assets" % (API, REPO, rel["id"]))
        asset = next((a for a in listing if a.get("name") == asset_name), None)
        if not asset:
            raise
    url = asset.get("browser_download_url")

    size_mb = os.path.getsize(local) / 1048576.0
    entry = {
        "id": aid, "name": app.get("name") or aid, "cat": app.get("cat") or "تطبيقات",
        "ver": app.get("ver") or "1.0",
        "size": ("%.1f" % size_mb).rstrip("0").rstrip(".") + " ميجابايت",
        "desc": app.get("desc") or "", "url": url, "src": app.get("src") or "", "icon": app.get("icon") or "",
        "shots": [], "yt": app.get("yt") or "", "date": int(time.time() * 1000),
        "feat": False, "rel": 0, "dev": app.get("devEmail") or "",
        "devName": app.get("devName") or "",
        "whatsNew": app.get("whatsNew") or "",
        "asset": asset_name,
    }
    for attempt in range(5):
        try:
            d, sha = read_data()
        except Exception as e:
            print("تعذّر قراءة data.json: %s" % e, file=sys.stderr)
            time.sleep(3)
            continue
        apps = d.setdefault("apps", [])
        if not any(a.get("id") == aid for a in apps):
            apps.insert(0, entry)
            try:
                write_data(d, sha, "Dev scan: نشر تطبيق اجتاز الفحص (%s)" % aid)
            except Exception as e:
                print("محاولة كتابة %d فشلت: %s" % (attempt + 1, e), file=sys.stderr)
                time.sleep(4)
                continue
        time.sleep(4)
        try:
            d2, _ = read_data()
        except Exception:
            continue
        if any(a.get("id") == aid for a in (d2.get("apps") or [])):
            return url, True
        print("التطبيق مش في data.json بعد الكتابة — بنعيد (محاولة %d)" % (attempt + 1), file=sys.stderr)
        time.sleep(3)
    return url, False


def main():
    if len(sys.argv) < 3:
        print("الاستخدام: dev_scan.py <id> <url> [name]", file=sys.stderr)
        return 2
    did = sys.argv[1]
    url = sys.argv[2]
    name = sys.argv[3] if len(sys.argv) > 3 else ""
    if not REPO or not TOKEN:
        print("مفيش REPO أو TOKEN", file=sys.stderr)
        return 1

    local = "/tmp/%s.apk" % safe(did, 40)
    rec = {"id": did, "name": name, "url": url, "at": int(time.time() * 1000)}
    try:
        size = download(url, local)
        rec["bytes"] = size
        rec["sha256"] = hashlib.sha256(open(local, "rb").read()).hexdigest()
    except Exception as e:
        rec.update({"verdict": "uncertain", "reasons": ["تعذّر تنزيل الملف للفحص: %s" % e],
                    "facts": {}})
        put_file("scans/%s.json" % safe(did, 40), json.dumps(rec, ensure_ascii=False, indent=1),
                 "Dev scan: تعذّر تنزيل %s" % did)
        print("تعذّر التنزيل", file=sys.stderr)
        return 1

    facts, reasons, risks = analyse(local)
    vt = vt_lookup(rec["sha256"])
    v, why = verdict_of(facts, reasons, risks, vt)
    rec.update({"verdict": v, "reasons": why, "details": reasons, "facts": facts, "vt": vt})

    upd_of = find_update_target(facts)
    if upd_of:
        rec["updateOf"] = upd_of
        rec["note"] = ("نفس حزمة تطبيق منشور — ده تحديث للإصدار، ومحتاج موافقة الإدارة "
                       "(التحديثات مابتنشرش تلقائي)")

    if v == "clean" and not upd_of:
        try:
            app = {"name": name, "apkName": os.path.basename(url.split("?")[0]), "cat": "تطبيقات", "src": url}
            appid = "m" + base64.b32encode(hashlib.sha256(did.encode()).digest()).decode().lower()[:10].replace("=", "")
            pub_url, ok = publish(app, local, appid)
            rec["published"] = bool(ok)
            rec["appId"] = appid
            rec["download"] = pub_url
        except Exception as e:
            rec["verdict"] = "uncertain"
            rec["reasons"] = ["الفحص نضيف بس النشر التلقائي فشل: %s" % e]
            print("فشل النشر: %s" % e, file=sys.stderr)

    put_file("scans/%s.json" % safe(did, 40), json.dumps(rec, ensure_ascii=False, indent=1),
             "Dev scan: %s — %s" % (did, rec["verdict"]))
    print("الحكم: %s — %s" % (rec["verdict"], "؛ ".join(rec["reasons"][:3])))
    try:
        os.remove(local)
    except OSError:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
