/* ============================================================================
   MEXICAN STORE — تسجيل الدخول بحساب جوجل (Firebase Auth + Firestore)
   ----------------------------------------------------------------------------
   - بيشتغل مع الموقع وهو ساكن على GitHub Pages (مفيش سيرفر).
   - لو إعدادات firebase-config.js فاضية، الملف بيسكت خالص والموقع شغال زي ما هو.
   - المفضلة بتتحفظ على الحساب في Firestore، ولو النت قطع بترجع للمحلي.
   - المفاتيح اللي بتتحكم في إجباريّة التسجيل: MS_AUTH_RULES تحت.
   ========================================================================== */
(function () {
  'use strict';

  var SDK = 'https://www.gstatic.com/firebasejs/12.6.0/';
  var GIS_SRC = 'https://accounts.google.com/gsi/client';
  var GIS_CID = '503264801823-66ielf55mend62al09864h3a8gh2bukk.apps.googleusercontent.com';
  var CFG = window.MS_FIREBASE_CONFIG || {};

  /* ---------- المفاتيح: عيّر هنا لو عايز تقفل أو تفتح ---------- */
  var RULES = {
    fav: true,        // لازم تسجيل دخول قبل إضافة تطبيق للمفضلة
    contact: true,    // لازم تسجيل دخول قبل التواصل مع المطور
    download: false   // التحميل مفتوح للكل (متغيّرش ده إلا لو طلبت)
  };
  window.MS_AUTH_RULES = RULES;

  var A = { cfg: false, init: false, failed: false, user: null, db: null, dbOff: false, pending: null, syncing: false, t: null };

  /* Firestore اختياري: لو الداتابيز مش موجودة أو القواعد رافضة، بنشتغل على الجهاز */
  function fsOff() { if (A.dbOff) return true; try { return localStorage.getItem('ms_fs_off') === '1'; } catch (e) { return false; } }
  function markFsOff() { A.dbOff = true; try { localStorage.setItem('ms_fs_off', '1'); } catch (e) {} }
  function withTimeout(pr, ms) {
    return new Promise(function (res) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; res(null); } }, ms);
      pr.then(function (v) { if (!done) { done = true; clearTimeout(t); res(v); } },
              function () { if (!done) { done = true; clearTimeout(t); res(null); } });
    });
  }
  function uKey(uid) { return 'ms_user_' + uid; }
  function uLocal(uid) { try { return JSON.parse(localStorage.getItem(uKey(uid)) || 'null'); } catch (e) { return null; } }
  function uSave(uid, obj) { try { localStorage.setItem(uKey(uid), JSON.stringify(obj)); } catch (e) {} }

  /* ---------- أدوات ---------- */
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isSet() {
    var need = ['apiKey', 'authDomain', 'projectId', 'appId'];
    for (var i = 0; i < need.length; i++) {
      var v = CFG[need[i]];
      if (!v || typeof v !== 'string' || /YOUR_|PASTE|xxxx/i.test(v)) return false;
    }
    return true;
  }
  A.cfg = isSet();

  function load(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }

  /* ---------- المفضلة ---------- */
  function favList() { return (ls('fav') || '').split(',').filter(Boolean); }
  function favSet(a) { lsSet('fav', a.join(',')); }

  function pushFavs() {
    if (!A.user || A.syncing) return;
    clearTimeout(A.t);
    A.t = setTimeout(function () {
      if (!A.user) return;
      var uid = A.user.uid, f = favList();
      var rec = uLocal(uid) || { name: A.user.name, email: A.user.email, photo: A.user.photo, created: Date.now() };
      rec.fav = f; rec.updated = Date.now(); uSave(uid, rec);
      if (A.db && !fsOff()) {
        try {
          A.db.collection('users').doc(uid).set(
            { uid: uid, fav: f, updated: firebase.firestore.FieldValue.serverTimestamp() },
            { merge: true }
          ).catch(function () { markFsOff(); });
        } catch (e) { markFsOff(); }
      }
    }, 700);
  }

  // أي تغيير في المفضلة (من أي مكان في الموقع) بيتبعت للحساب
  try {
    var _si = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      var r = _si.apply(this, arguments);
      try { if (k === 'fav' && this === window.localStorage && A.user) pushFavs(); } catch (e) {}
      return r;
    };
  } catch (e) {}

  /* ---------- الحالة ---------- */
  function mapUser(u) {
    if (!u) return null;
    return {
      uid: u.uid,
      name: u.displayName || (u.email || '').split('@')[0] || 'مستخدم',
      email: u.email || '',
      photo: u.photoURL || ''
    };
  }

  async function syncAccount() {
    if (!A.user) return false;
    var uid = A.user.uid, local = favList(), remote = [], stored = uLocal(uid) || {};
    var prof = { name: A.user.name, email: A.user.email, photo: A.user.photo, created: stored.created || Date.now(), updated: Date.now() };
    if (A.db && !fsOff()) {
      try {
        var doc = await withTimeout(A.db.collection('users').doc(uid).get(), 5000);
        if (doc && doc.exists) {
          var d = doc.data() || {};
          if (Array.isArray(d.fav)) remote = d.fav.filter(function (x) { return typeof x === 'string'; });
          if (d.created) prof.created = d.created;
        }
      } catch (e) { markFsOff(); }
    }
    if (!remote.length && Array.isArray(stored.fav)) remote = stored.fav;
    var union = local.slice();
    remote.forEach(function (x) { if (union.indexOf(x) < 0) union.push(x); });
    A.syncing = true;
    favSet(union);
    A.syncing = false;
    prof.fav = union;
    uSave(uid, prof);
    if (A.db && !fsOff()) {
      try {
        await A.db.collection('users').doc(uid).set(
          { uid: uid, name: prof.name, email: prof.email, photo: prof.photo, fav: union, created: prof.created, lastLogin: firebase.firestore.FieldValue.serverTimestamp(), updated: firebase.firestore.FieldValue.serverTimestamp() },
          { merge: true }
        );
      } catch (e) { markFsOff(); }
    }
    return union.length !== local.length;
  }

  function replay() {
    var p = A.pending; A.pending = null;
    if (!p) return false;
    try {
      if (p.el && p.el.isConnected) { p.el.click(); return true; }
    } catch (e) {}
    if (p.kind === 'fav' && p.id) {
      var f = favList();
      if (f.indexOf(p.id) < 0) { f.push(p.id); favSet(f); }
      return false;
    }
    return false;
  }

  function softRefresh() {
    try {
      if (sessionStorage.getItem('ms_fr')) return;
      sessionStorage.setItem('ms_fr', '1');
      location.reload();
    } catch (e) {}
  }

  /* ---------- الواجهة ---------- */
  function css() {
    if (document.getElementById('msa-css')) return;
    var s = document.createElement('style');
    s.id = 'msa-css';
    s.textContent = [
      '.hdr .acct{display:inline-flex;align-items:center;gap:6px;padding:0 6px;width:auto;min-width:40px}',
      '.hdr .acct .msa-av{width:26px;height:26px;border-radius:50%;object-fit:cover;display:block;background:var(--soft)}',
      '.hdr .acct .msa-ini{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--a);color:#fff;font-size:.8rem;font-weight:700;line-height:1}',
      '.hdr .acct .msa-nm{display:none;max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.85rem;font-weight:600}',
      '@media(min-width:760px){.hdr .acct .msa-nm{display:inline}}',
      '.msa-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:130;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}',
      '.msa-c{background:var(--card,#fff);color:var(--tx,#111);border:1px solid var(--bd,#e5e7eb);border-radius:18px;max-width:390px;width:100%;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.35);text-align:center;direction:rtl}',
      '.msa-c h3{margin:0 0 6px;font-size:1.15rem;display:flex;align-items:center;justify-content:center;gap:8px}',
      '.msa-c p{margin:0 0 14px;font-size:.95rem;color:var(--mut,#6b7280);line-height:1.7}',
      '.msa-av2{width:64px;height:64px;border-radius:50%;object-fit:cover;margin:2px auto 8px;display:block;border:2px solid var(--a,#9b3fc4)}',
      '.msa-ini2{width:64px;height:64px;border-radius:50%;margin:2px auto 8px;display:grid;place-items:center;background:var(--a,#9b3fc4);color:#fff;font-size:1.5rem;font-weight:700}',
      '.msa-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;background:#fff;color:#1f1f1f;border:1px solid #dadce0;border-radius:12px;padding:12px 16px;font-weight:700;font-size:1rem;cursor:pointer;margin:4px 0 10px;box-shadow:0 1px 2px rgba(0,0,0,.08)}',
      '.msa-g:hover{background:#f7f8f8}.msa-g svg{width:20px;height:20px;flex:none}',
      '.msa-g[disabled]{opacity:.55;cursor:not-allowed}',
      '.msa-b{display:block;width:100%;background:var(--soft,#f3f4f6);color:var(--tx,#111);border:1px solid var(--bd,#e5e7eb);border-radius:12px;padding:11px 16px;font-weight:600;cursor:pointer;margin:8px 0 0}',
      '.msa-b.dg{color:var(--dng,#dc2626)}',
      '.msa-x{display:block;margin:12px auto 0;background:none;border:0;color:var(--mut,#6b7280);font-size:.85rem;cursor:pointer;text-decoration:underline}',
      '.msa-note{font-size:.8rem;color:var(--mut,#6b7280);margin:10px 0 0;line-height:1.6}',
      '.msa-mail{direction:ltr;font-size:.9rem;color:var(--mut,#6b7280);margin:0 0 12px;word-break:break-all}',
      '.msa-st{display:flex;gap:8px;justify-content:center;margin:0 0 14px;flex-wrap:wrap}',
      '.msa-st span{background:var(--soft,#f3f4f6);border:1px solid var(--bd,#e5e7eb);border-radius:99px;padding:4px 12px;font-size:.8rem}'
    ].join('\n');
    document.head.appendChild(s);
  }

  var GICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.2 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v7.8h12.5c-.3 2.1-1.6 5.2-4.6 7.3l7.7 6c4.5-4.2 6.5-10.3 6.5-17z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.6-5.8l-7.7-6c-2.1 1.4-4.8 2.4-7.9 2.4-6.3 0-11.6-3.7-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';

  var T = {
    fav: { t: 'تسجيل الدخول', m: 'عشان تضيف تطبيق للمفضلة، سجّل دخولك الأول بحسابك في الموقع. المفضلة بتتحفظ على حسابك.' },
    contact: { t: 'تسجيل الدخول', m: 'عشان تتواصل مع المطور، سجّل دخولك الأول بحسابك في الموقع.' },
    download: { t: 'تسجيل الدخول', m: 'سجّل دخولك عشان تنزّل التطبيقات.' },
    me: { t: 'حسابك', m: 'سجّل دخولك بحسابك عشان مفضلتك تتحفظ وتفضل معاك.' }
  };
  var TG = {
    fav: { t: 'تسجيل الدخول بجوجل', m: 'عشان تضيف تطبيق للمفضلة، سجّل دخولك بحساب جوجل. المفضلة بتتحفظ على حسابك وتفضل معاك على أي جهاز.' },
    contact: { t: 'تسجيل الدخول بجوجل', m: 'عشان تتواصل مع المطور، سجّل دخولك بحساب جوجل.' },
    download: { t: 'تسجيل الدخول بجوجل', m: 'سجّل دخولك بحساب جوجل عشان تنزّل التطبيقات.' },
    me: { t: 'حسابك', m: 'سجّل دخولك بحساب جوجل عشان مفضلتك تتحفظ على حسابك وتفضل معاك على أي جهاز.' }
  };

  function overlay(inner) {
    css();
    var old = document.getElementById('msa-ov');
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'msa-ov';
    ov.className = 'msa-ov';
    ov.innerHTML = '<div class="msa-c" role="dialog" aria-modal="true">' + inner + '</div>';
    ov.addEventListener('click', function (e) { if (e.target === ov) { A.pending = null; close(); } });
    document.body.appendChild(ov);
    document.addEventListener('keydown', escClose);
    return ov;
  }
  function escClose(e) { if (e.key === 'Escape') { A.pending = null; close(); } }
  function close() {
    var o = document.getElementById('msa-ov');
    if (o) o.remove();
    document.removeEventListener('keydown', escClose);
  }

  function initials(n) {
    n = String(n || '').trim();
    return n ? n.charAt(0).toUpperCase() : '؟';
  }

  function localLoggedIn() {
    try { return !!JSON.parse(ls('me') || 'null'); } catch (e) { return false; }
  }

  function watchLocalLogin() {
    if (A.lw) clearInterval(A.lw);
    var t0 = Date.now();
    A.lw = setInterval(function () {
      if (localLoggedIn()) { clearInterval(A.lw); A.lw = null; replay(); return; }
      if (Date.now() - t0 > 180000) { clearInterval(A.lw); A.lw = null; A.pending = null; }
    }, 500);
  }

  function openAccount(kind, localFn) {
    /* من غير إعدادات جوجل: بنستخدم حساب الموقع نفسه */
    if (!A.cfg && !A.user) {
      if (typeof localFn === 'function') { localFn(); return; }
      var c0 = (kind && T[kind]) ? T[kind] : T.me;
      overlay(
        '<h3>' + esc(c0.t) + '</h3>' +
        '<p>' + esc(c0.m) + '</p>' +
        '<button class="msa-g" data-msa-local style="background:var(--a,#9b3fc4);color:#fff;border:0">تسجيل الدخول / إنشاء حساب</button>' +
        '<button class="msa-x" data-msa-close>إلغاء</button>'
      );
      return;
    }
    var src = A.cfg ? TG : T;
    var note = kind && src[kind] ? src[kind] : (kind === 'note' ? { t: 'حسابك', m: '' } : src.me);
    if (typeof kind === 'string' && !src[kind] && kind.length > 20) { note = { t: 'حسابك', m: kind }; }
    if (typeof kind === 'string' && kind.length > 20) { note = { t: 'حسابك', m: kind }; kind = ''; }
    var u = A.user;
    if (u) {
      var n = favList().length;
      overlay(
        (u.photo ? '<img class="msa-av2" src="' + esc(u.photo) + '" alt="" referrerpolicy="no-referrer">'
                 : '<div class="msa-ini2">' + esc(initials(u.name)) + '</div>') +
        '<h3>' + esc(u.name) + '</h3>' +
        '<p class="msa-mail">' + esc(u.email) + '</p>' +
        '<div class="msa-st"><span>المفضلة: ' + n + ' تطبيق</span><span>الحساب مربوط بجوجل</span></div>' +
        '<button class="msa-b dg" data-msa-out>تسجيل الخروج</button>' +
        '<button class="msa-x" data-msa-close>إغلاق</button>'
      );
      return;
    }
    var ready = A.cfg;
    overlay(
      '<h3>' + esc(note.t) + '</h3>' +
      '<p>' + esc(note.m) + '</p>' +
      '<div id="msa-gsi" style="display:none;justify-content:center;margin:4px 0 10px"></div>' +
      '<button class="msa-g" data-msa-in' + (ready ? '' : ' disabled') + ' style="display:none">' + GICON + 'تسجيل الدخول بجوجل</button>' +
      (ready ? '' : '<p class="msa-note">تسجيل الدخول بجوجل لسه بيتفعّل. جرّب تاني بعد شوية، أو استخدم الدخول بالاسم ورقم الهاتف.</p>') +
      (typeof localFn === 'function' ? '<button class="msa-b" data-msa-local>الدخول بالاسم ورقم الهاتف</button>' : '') +
      '<button class="msa-x" data-msa-close>إلغاء</button>'
    );
    if (ready) gisRender();
  }

  function paint() {
    css();
    var b = document.getElementById('ubtn');
    if (!b) return;
    var u = A.user;
    if (!u) {
      if (!b.dataset.msaBase) { b.dataset.msaBase = '1'; }
      if (b.querySelector('.msa-av,.msa-ini,.msa-nm')) {
        b.innerHTML = '<svg class="ic" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-user"/></svg>';
      }
      b.classList.remove('on');
      b.setAttribute('title', 'تسجيل الدخول بجوجل');
      b.setAttribute('aria-label', 'تسجيل الدخول بجوجل');
      return;
    }
    b.innerHTML =
      (u.photo ? '<img class="msa-av" src="' + esc(u.photo) + '" alt="" referrerpolicy="no-referrer">'
               : '<span class="msa-ini">' + esc(initials(u.name)) + '</span>') +
      '<span class="msa-nm">' + esc(u.name) + '</span>';
    b.classList.add('on');
    b.setAttribute('title', u.name);
    b.setAttribute('aria-label', 'حسابك: ' + u.name);
  }

  /* ---------- الدخول والخروج ---------- */
  function gisReady() { return !!(window.google && google.accounts && google.accounts.id); }
  function loadGis() {
    if (gisReady()) return Promise.resolve();
    return load(GIS_SRC);
  }
  function gisRender() {
    var el = document.getElementById('msa-gsi');
    if (!el || !A.cfg) return;
    loadGis().then(function () {
      try {
        google.accounts.id.initialize({
          client_id: GIS_CID,
          ux_mode: 'popup',
          auto_select: false,
          locale: 'ar',
          callback: function (resp) {
            if (!resp || !resp.credential) { msg('تعذّر تسجيل الدخول'); return; }
            var cred = firebase.auth.GoogleAuthProvider.credential(resp.credential);
            firebase.auth().signInWithCredential(cred).then(function () { close(); })
              .catch(function (e) { msg('تعذّر تسجيل الدخول: ' + ((e && e.code) || '')); });
          }
        });
        google.accounts.id.renderButton(el, {
          type: 'standard', theme: 'outline', size: 'large', text: 'signin_with',
          shape: 'pill', logo_alignment: 'center', width: 300, locale: 'ar'
        });
        el.style.display = 'flex';
      } catch (e) {
        var b = document.querySelector('[data-msa-in]');
        if (b) b.style.display = '';
      }
    }).catch(function () {
      var b = document.querySelector('[data-msa-in]');
      if (b) b.style.display = '';
    });
  }

  function signIn() {
    if (!A.cfg) { openAccount('me'); return; }
    if (!A.init || !window.firebase || !firebase.auth) {
      msg('جاري تحميل تسجيل الدخول… جرّب تاني بعد لحظة');
      return;
    }
    var auth = firebase.auth();
    var provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try { auth.languageCode = 'ar'; } catch (e) {}
    var btn = document.querySelector('[data-msa-in]');
    if (btn) btn.disabled = true;
    auth.signInWithPopup(provider).then(function () { close(); }).catch(function (err) {
      var code = (err && err.code) || '';
      if (btn) btn.disabled = false;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      if (/popup-blocked|operation-not-supported|popup-request-cancelled|web-storage-unsupported|internal-error/.test(code)) {
        try { auth.signInWithRedirect(provider); return; } catch (e) {}
      }
      msg('تعذّر تسجيل الدخول: ' + (code ? code.replace('auth/', '') : 'جرّب تاني'));
    });
  }

  function signOutNow() {
    close();
    A.pending = null;
    if (window.firebase && firebase.auth) {
      firebase.auth().signOut().then(function () {
        A.fu = null; A.user = null; paint();
        try { location.reload(); } catch (e) {}
      }).catch(function () {});
    } else {
      A.fu = null; A.user = null; paint();
    }
  }

  function msg(t) {
    var o = document.getElementById('toast');
    if (o) { o.textContent = t; o.className = 'toast'; setTimeout(function () { o.classList.add('hidden'); }, 6000); }
  }

  /* ---------- لوحة المستخدمين (للأدمن فقط) ---------- */
  var ADMIN_EMAILS = ['dshdljfs@gmail.com', 'bod01276461885@gmail.com'];
  var ADM_OK = null;
  function idToken() {
    return new Promise(function (res) {
      try {
        if (!A.fu || !A.fu.getIdToken) { res(null); return; }
        var p = A.fu.getIdToken();
        if (p && p.then) p.then(function (t) { res(t || null); }).catch(function () { res(null); });
        else res(null);
      } catch (e) { res(null); }
    });
  }
  function refreshAdmin() {
    ADM_OK = null;
    return idToken().then(function (t) {
      if (!t) { ADM_OK = false; return null; }
      var base = (A.cfg && A.cfg.apiBase) || '';
      if (!base) { ADM_OK = null; return null; }
      return fetch(base.replace(/\/$/, '') + '/whoami', {
        method: 'POST',
        headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + t },
        body: '{}'
      }).then(function (r) {
        if (!r.ok) { ADM_OK = false; return null; }
        return r.json().then(function (j) {
          ADM_OK = !!(j && j.t);
          if (ADM_OK && window.__setAdmTok) window.__setAdmTok(j.t, j.perms || {}, j.u || '');
          return j;
        });
      }).catch(function () { return null; });
    });
  }
  function cmAdd(o) {
    return ensureDb().then(function (db) {
      if (!A.fu) return Promise.reject(new Error('no-auth'));
      var d = {};
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) d[k] = o[k];
      d.uid = A.fu.uid;
      d.text = String(o.x || '');
      if (!d.text) return Promise.reject(new Error('empty'));
      return db.collection('comments').add(d).then(function () { return true; });
    });
  }
  function cmList() {
    return ensureDb().then(function (db) {
      return db.collection('comments').orderBy('ts', 'desc').limit(500).get().then(function (qs) {
        var out = [];
        qs.forEach(function (doc) {
          var v = doc.data() || {};
          v.__id = doc.id;
          out.push(v);
        });
        return out;
      });
    });
  }
  function isAdmin() {
    var u = A.user;
    if (!u || !u.email) return false;
    if (ADM_OK === true) return true;
    if (ADM_OK === false) return false;
    return ADMIN_EMAILS.indexOf(String(u.email).toLowerCase()) > -1;
  }
  function ensureDb() {
    return new Promise(function (res, rej) {
      if (A.db) { res(A.db); return; }
      var t0 = Date.now();
      var iv = setInterval(function () {
        if (A.db) { clearInterval(iv); res(A.db); return; }
        if (Date.now() - t0 > 8000) { clearInterval(iv); rej(new Error('no-db')); }
      }, 200);
    });
  }
  function tsVal(v) {
    if (!v) return 0;
    if (typeof v === 'number') return v;
    if (typeof v.toMillis === 'function') return v.toMillis();
    if (typeof v.seconds === 'number') return v.seconds * 1000;
    return 0;
  }
  function listUsers() {
    return ensureDb().then(function (db) {
      return db.collection('users').limit(500).get().then(function (qs) {
        var out = [];
        qs.forEach(function (d) {
          var v = d.data() || {};
          out.push({
            uid: d.id,
            name: v.name || '',
            email: v.email || '',
            photo: v.photo || '',
            created: tsVal(v.created),
            lastLogin: tsVal(v.lastLogin) || tsVal(v.updated),
            fav: Array.isArray(v.fav) ? v.fav.length : 0
          });
        });
        out.sort(function (x, y) { return (y.lastLogin || 0) - (x.lastLogin || 0); });
        return out;
      });
    });
  }
  function delUser(uid) {
    if (!uid) return Promise.reject(new Error('no-uid'));
    return ensureDb().then(function (db) { return db.collection('users').doc(uid).delete(); });
  }

  /* ---------- تشغيل ---------- */
  function onUser(fu) {
    A.fu = fu || null;
    A.user = mapUser(fu);
    try { refreshAdmin(); } catch (e) {}
    paint();
    if (A.user) {
      syncAccount().then(function (added) {
        if (replay()) return;
        if (added) softRefresh();
      });
    }
  }

  function boot() {
    if (!A.cfg) { paint(); return; }
    try { if (sessionStorage.getItem('ms_fr')) sessionStorage.removeItem('ms_fr'); } catch (e) {}
    load(SDK + 'firebase-app-compat.js')
      .then(function () { return load(SDK + 'firebase-auth-compat.js'); })
      .then(function () {
        firebase.initializeApp(CFG);
        A.init = true;
        try { firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function () {}); } catch (e) {}
        firebase.auth().onAuthStateChanged(function (u) { onUser(u); });
        try { firebase.auth().getRedirectResult().catch(function () {}); } catch (e) {}
        /* Firestore اختياري: لو مش موجود أو مقفول، تسجيل الدخول بيكمل عادي */
        if (!fsOff()) {
          load(SDK + 'firebase-firestore-compat.js').then(function () {
            try {
              A.db = firebase.firestore();
              try { A.db.enablePersistence({ synchronizeTabs: true }).catch(function () {}); } catch (e) {}
            } catch (e) { markFsOff(); }
          }).catch(function () { markFsOff(); });
        }
      })
      .catch(function () { A.failed = true; paint(); });
  }

  /* ---------- اعتراض الأزرار المحتاجة تسجيل ---------- */
  function intercept(e) {
    if (A.failed || A.user || localLoggedIn()) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var el = null, kind = '';
    if (RULES.fav) { el = t.closest('[data-fav]'); if (el) kind = 'fav'; }
    if (!el && RULES.contact) { el = t.closest('[data-contact]'); if (el) kind = 'contact'; }
    if (!el && RULES.download) { el = t.closest('[data-dl],[data-dlgo]'); if (el) kind = 'download'; }
    if (!el) return;
    e.preventDefault();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    e.stopPropagation();
    A.pending = { kind: kind, el: el, id: el.getAttribute('data-fav') || '' };
    openAccount(kind);
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-msa-in]')) { e.preventDefault(); signIn(); return; }
    if (t.closest('[data-msa-out]')) { e.preventDefault(); signOutNow(); return; }
    if (t.closest('[data-msa-close]')) { e.preventDefault(); A.pending = null; close(); return; }
    var lc = t.closest('[data-msa-local]');
    if (lc) {
      e.preventDefault();
      close();
      var f = window.__msLocalUserModal;
      if (typeof f === 'function') f();
      watchLocalLogin();
      return;
    }
  }, false);

  document.addEventListener('click', intercept, true);

  window.MSAuth = {
    version: '20261207f',
    isAdmin: isAdmin,
    cmAdd: cmAdd,
    cmList: cmList,
    refreshAdmin: refreshAdmin,
    adminEmails: ADMIN_EMAILS,
    listUsers: listUsers,
    delUser: delUser,
    configured: function () { return A.cfg; },
    ready: function () { return A.init; },
    user: function () { return A.user; },
    signedIn: function () { return !!A.user; },
    rules: RULES,
    openAccount: openAccount,
    signIn: signIn,
    signOut: signOutNow,
    paint: paint,
    favourites: favList,
    me: function () {
      var u = A.user;
      if (!u) return null;
      var local = null;
      try { local = JSON.parse(ls('me') || 'null'); } catch (e) {}
      return { n: u.name, p: (local && local.p) || '', e: u.email, g: u.uid, av: u.photo, gmail: 1 };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
