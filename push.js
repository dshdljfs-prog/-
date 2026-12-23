/* ============================================================================
   إشعارات Web Push — متجر بوده المكسيكي
   ----------------------------------------------------------------------------
   الملف ده هو اللي بيخلي الإشعارات توصل والموقع مقفول:
   1) بيسأل الزائر إذن الإشعارات ويسجّل اشتراك Push مع المتصفح.
   2) بيبعت الاشتراك للسيرفر (Cloudflare Worker) عشان يقدر يبعت له بعدين.
   3) بيبعت للسيرفر قائمة تطبيقات الزائر المفضلة واللي حمّلها، عشان إشعار
      «تحديث» يوصل بس للي يهمه.
   4) وقت نشر تطبيق جديد أو تحديث من لوحة التحكم، أو رد على رسالة،
      بيطلب من السيرفر يبعت الإشعارات.
   الملف مستقل عن custom.js عشان أي تعديل في لوحة التحكم ميمسحوش.
   ========================================================================== */
(function () {
  if (window.__msPush) return;

  var API = 'https://boda-push.bod01276461885.workers.dev';
  var VAPID = 'BAx0f2rywFvxLCrUejYVZ3kCy-hI_JQ1H3i7vSH9apy4smqbee4QIR1fQ2OnwGaKyzumz2uyjQsDGXqOqMi1p7A';
  var SITE = 'https://dshdljfs-prog.github.io/-/';
  var LS_EP = 'mspush_ep', LS_PREFS = 'mspush_prefs';

  function supported() {
    return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window);
  }
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function standalone() {
    try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; }
  }
  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  function box(html) {
    var o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:16px';
    var c = document.createElement('div');
    c.style.cssText = 'background:var(--card,#141824);color:var(--tx,#fff);border:1px solid var(--bd,#2a3350);border-radius:18px;max-width:420px;width:100%;padding:18px;font:500 15px/1.9 system-ui,sans-serif;text-align:start;max-height:80vh;overflow:auto';
    c.innerHTML = html + '<div style="margin-top:14px;text-align:center"><button class="btn" style="min-width:140px">تمام</button></div>';
    o.appendChild(c);
    o.addEventListener('click', function (e) { if (e.target === o) o.remove(); });
    c.querySelector('button').addEventListener('click', function () { o.remove(); });
    document.body.appendChild(o);
  }
  function toast(t, ok) {
    if (window.msg) { try { window.msg(t, ok); return; } catch (e) {} }
    var d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:99999;background:' + (ok ? '#16a34a' : '#b91c1c') + ';color:#fff;padding:10px 18px;border-radius:12px;font:600 14px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center';
    document.body.appendChild(d);
    setTimeout(function () { try { d.remove(); } catch (e) {} }, 4200);
  }
  function keyBytes() {
    var b64 = VAPID.replace(/-/g, '+').replace(/_/g, '/');
    var pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
    var raw = atob(b64 + pad);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function favs() {
    try { return String(localStorage.getItem('fav') || '').split(',').filter(Boolean).slice(0, 60); } catch (e) { return []; }
  }
  function dls() {
    try { var o = JSON.parse(localStorage.getItem('dlrec') || '{}'); return Object.keys(o || {}).slice(0, 60); } catch (e) { return []; }
  }
  function uid() {
    try { if (window.firebase && firebase.auth && firebase.auth().currentUser) return firebase.auth().currentUser.uid || ''; } catch (e) {}
    return '';
  }
  function ready() {
    if (!('serviceWorker' in navigator)) return Promise.reject(new Error('no_sw'));
    return navigator.serviceWorker.ready;
  }
  function post(path, body) {
    return fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json().catch(function () { return {}; }); });
  }

  function current() {
    return ready().then(function (reg) { return reg.pushManager.getSubscription(); });
  }

  var INFLIGHT = null;
  function enable() {
    if (INFLIGHT) return INFLIGHT;
    INFLIGHT = enableOnce().then(function (r) { setTimeout(function () { INFLIGHT = null; }, 4000); return r; },
      function (e) { INFLIGHT = null; throw e; });
    return INFLIGHT;
  }
  function enableOnce() {
    if (!supported()) {
      box('<b>المتصفح ده مش بيدعم إشعارات الويب</b><br>جرّب كروم أو إيدج أو فايرفوكس على أندرويد، أو سفاري على الآيفون بعد إضافة المتجر للشاشة الرئيسية. الإشعارات جوه الموقع هتفضل شغالة عادي.');
      return Promise.resolve(false);
    }
    if (isIOS() && !standalone()) {
      box('<b>على الآيفون والآيباد</b><br>الإشعارات برّه الموقع بتشتغل بس لما المتجر يبقى متثبت على الشاشة الرئيسية:<br>1) اضغط زر المشاركة في سفاري (المربع اللي فوقه سهم).<br>2) اختار «إضافة إلى الشاشة الرئيسية».<br>3) افتح المتجر من الأيقونة اللي ظهرت، وبعدها اضغط «فعّل الإشعارات».<br><br>لو فتحت المتجر من سفاري عادي، الإشعارات جواه بس هي اللي هتشتغل.');
      return Promise.resolve(false);
    }
    if (Notification.permission === 'denied') {
      box('<b>الإشعارات مقفولة للموقع ده من إعدادات المتصفح</b><br>افتح إعدادات الموقع في المتصفح (علامة القفل جنب العنوان ← الإشعارات) وخليها «سماح»، وبعدها اضغط «فعّل الإشعارات» تاني.');
      return Promise.resolve(false);
    }
    var ask = Notification.permission === 'granted' ? Promise.resolve('granted') : Notification.requestPermission();
    return ask.then(function (p) {
      if (p !== 'granted') { toast('مفيش إشعارات من غير إذنك'); return false; }
      return current().then(function (ex) {
        return ex || ready().then(function (reg) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes() }); });
      }).then(function (sub) {
        var j = sub.toJSON();
        return post('/sub', { endpoint: sub.endpoint, keys: j.keys, uid: uid(), favs: favs(), dls: dls() }).then(function () {
          ls(LS_EP, sub.endpoint);
          ls(LS_PREFS, JSON.stringify({ u: uid(), f: favs(), d: dls() }));
          toast('تم تفعيل الإشعارات ✓ هتوصلك حتى لو الموقع مقفول', 1);
          return true;
        });
      }).catch(function (e) {
        toast('تعذّر تفعيل الإشعارات — جرّب تاني');
        return false;
      });
    });
  }

  function syncPrefs() {
    return current().then(function (sub) {
      if (!sub) return false;
      var now = JSON.stringify({ u: uid(), f: favs(), d: dls() });
      if (now === ls(LS_PREFS)) return false;
      return post('/prefs', { endpoint: sub.endpoint, uid: uid(), favs: favs(), dls: dls() }).then(function () {
        ls(LS_PREFS, now);
        return true;
      }).catch(function () { return false; });
    }).catch(function () { return false; });
  }

  function adminToken() {
    try {
      var cu = window.firebase && firebase.auth && firebase.auth().currentUser;
      if (!cu) return Promise.resolve('');
      return cu.getIdToken().then(function (t) { return t || ''; }).catch(function () { return ''; });
    } catch (e) { return Promise.resolve(''); }
  }

  function notify(payload) {
    return adminToken().then(function (tok) {
      if (!tok) return { ok: false, error: 'no_admin' };
      var skip = 0, out = { sent: 0, failed: 0, total: 0 };
      function step() {
        return fetch(API + '/notify', {
          method: 'POST',
          headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + tok },
          body: JSON.stringify(Object.assign({ skip: skip, limit: 60 }, payload)),
        }).then(function (r) { return r.json().catch(function () { return {}; }); }).then(function (j) {
          if (!j || !j.ok) return out;
          out.sent += j.sent || 0; out.failed += j.failed || 0; out.total = j.total || out.total;
          if (j.more) { skip = j.nextSkip || skip + 60; return step(); }
          return out;
        });
      }
      return step();
    }).catch(function () { return { ok: false }; });
  }

  /* نشر تطبيق جديد أو تحديث: بيتبعت من متصفح المدير بعد نجاح النشر */
  function publish(list) {
    if (!list || !list.length) return Promise.resolve(false);
    var seq = Promise.resolve();
    list.slice(0, 6).forEach(function (x) {
      seq = seq.then(function () { return notify({ kind: x.kind, appId: x.appId, name: x.name, ver: x.ver }); });
    });
    return seq.then(function () { return true; });
  }

  /* رد على رسالة زائر */
  function reply(u) {
    if (!u) return Promise.resolve(false);
    return notify({ kind: 'reply', uid: u }).then(function () { return true; });
  }

  /* --- ربط الأزرار الموجودة في الموقع --- */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-fav],[data-app],[data-dl],[data-msu-bell],[data-z-notif]') : null;
    if (!t) return;
    if (t.hasAttribute('data-msu-bell') || t.hasAttribute('data-z-notif')) { e.preventDefault(); e.stopPropagation(); enable(); return; }
    setTimeout(function () { syncPrefs(); }, 900);
  }, true);

  window.__msPush = { enable: enable, syncPrefs: syncPrefs, publish: publish, reply: reply, supported: supported, isIOS: isIOS, standalone: standalone, notify: notify, API: API };

  /* لو الزائر مشترك بالفعل: حدّث المفضلة/التحميلات والـ uid لو اتغيروا */
  if (supported()) {
    try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
    setTimeout(function () { syncPrefs(); }, 2500);
  }
})();
