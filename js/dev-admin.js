/* ============================================================================
   متجر بوده المكسيكي — تبويب «طلبات المطورين» في لوحة التحكم (js/dev-admin.js)
   ----------------------------------------------------------------------------
   بيعرض طلبات المطورين اللي جاية من صفحة dev.html (مجموعة devApps في Firestore).
   «انشر» = بيرفع ملف التطبيق والأيقونة على المستودع، وبيضيف التطبيق في data.json
   (يعني بيظهر للناس في المتجر). «رفض» = بيبعت للمطور سبب الرفض في لوحة المطورين.
   ========================================================================== */
(function () {
  'use strict';

  var DB = null, PEND = [], DONE = [], LOADED = false, BUSY = false, SEEN = {};

  function api() { return window.MSAdmApi || null; }
  function db() { if (!DB) DB = firebase.firestore(); return DB; }
  function esc(s) { var A = api(); return A ? A.esc(s) : String(s == null ? '' : s); }
  function ico(n) { var A = api(); return A ? A.ico(n) : ''; }
  function msg(t, ok) { var A = api(); if (A) A.msg(t, ok); }
  function fsize(b) {
    if (!b) return '';
    var mb = b / 1048576;
    return mb >= 1 ? (Math.round(mb * 10) / 10) + ' ميجابايت' : Math.max(1, Math.round(b / 1024)) + ' كيلوبايت';
  }
  function when(ms) {
    try { return new Date(ms).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }
  function initial(s) { return String(s || '؟').trim().charAt(0).toUpperCase() || '؟'; }

  /* ---------- ستايل التبويب (بيتحقن مرة واحدة) ---------- */
  function css() {
    if (document.getElementById('dvCss')) return;
    var st = document.createElement('style');
    st.id = 'dvCss';
    st.textContent = [
      '#admin .dv-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}',
      '#admin .dv-cnt{display:inline-flex;align-items:center;gap:7px;border-radius:99px;padding:5px 13px;font-size:.8rem;font-weight:700;background:rgba(245,179,1,.12);border:1px solid rgba(245,179,1,.4);color:#b45309}',
      '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) #admin .dv-cnt{color:#fbbf24}}',
      '#admin .dv-card{border:1px solid var(--bd);border-radius:16px;padding:14px;margin-top:12px;background:var(--card);box-shadow:0 10px 30px -22px rgba(0,0,0,.5)}',
      '#admin .dv-head{display:flex;gap:12px;align-items:flex-start}',
      '#admin .dv-ic{width:56px;height:56px;border-radius:15px;object-fit:cover;flex:none;background:var(--soft);display:grid;place-items:center;color:var(--mut);border:1px solid var(--bd)}',
      '#admin .dv-tt{min-width:0;flex:1}',
      '#admin .dv-nm{font-weight:800;font-size:.98rem;display:block;line-height:1.5;word-break:break-word}',
      '#admin .dv-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}',
      '#admin .dv-chip{font-size:.72rem;color:var(--mut);border:1px solid var(--bd);border-radius:99px;padding:1px 9px;background:var(--soft);white-space:nowrap}',
      '#admin .dv-pill{font-size:.72rem;font-weight:800;border-radius:99px;padding:3px 10px;border:1px solid rgba(245,179,1,.45);background:rgba(245,179,1,.12);color:#b45309;white-space:nowrap;flex:none}',
      '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) #admin .dv-pill{color:#fbbf24}}',
      '#admin .dv-dev{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--bd);font-size:.78rem;color:var(--mut)}',
      '#admin .dv-av{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:.72rem;background:linear-gradient(140deg,#f5b301,#d97706);color:#1a1205;flex:none}',
      '#admin .dv-dev b{color:var(--tx);font-weight:600}',
      '#admin .dv-desc{margin-top:10px;font-size:.85rem;line-height:1.85;white-space:pre-wrap;color:var(--tx);max-height:96px;overflow:hidden;position:relative}',
      '#admin .dv-desc.open{max-height:none}',
      '#admin .dv-more{margin-top:6px;background:none;border:0;color:var(--a,#9b3fc4);font:inherit;font-size:.78rem;cursor:pointer;padding:0}',
      '#admin .dv-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
      '#admin .dv-ok,#admin .dv-no{flex:1 1 160px;border:0;border-radius:12px;padding:11px 14px;font:inherit;font-size:.9rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px}',
      '#admin .dv-ok{background:linear-gradient(135deg,#16a34a,#15803d);color:#fff}',
      '#admin .dv-no{background:transparent;border:1px solid rgba(220,38,38,.5);color:#dc2626}',
      '#admin .dv-ok:disabled,#admin .dv-no:disabled{opacity:.6;cursor:default}',
      '#admin .dv-row{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--bd);font-size:.84rem}',
      '#admin .dv-row:first-child{border-top:0}',
      '#admin .dv-row .dv-dot{width:8px;height:8px;border-radius:50%;flex:none}',
      '#admin .dv-empty{text-align:center;padding:22px 10px;color:var(--mut);font-size:.88rem}',
      '#admin .dv-empty b{display:block;color:var(--tx);font-size:.92rem;margin-bottom:3px}'
    ].join('');
    document.head.appendChild(st);
  }

  /* ---------- قراءة الطلبات ---------- */
  var ERR = '';
  var AUTH_NEED = null;
  var SCAN = {};   /* نتائج الفحص التلقائي: id → {verdict, reasons, published} */   /* معرّف الطلب اللي مستني تسجيل دخول تاني */

  /* بنتأكد إن مكتبة قاعدة البيانات اتحمّلت — بعض الأجهزة بتقفلها من auth.js
     (علم ms_fs_off) فكان التبويب بيفضل «جاري التحميل» للأبد. بنحمّلها بنفسنا هنا. */
  function ensureFs() {
    if (window.firebase && firebase.firestore) return Promise.resolve(true);
    if (ensureFs._p) return ensureFs._p;
    ensureFs._p = new Promise(function (res) {
      var fin = function (ok) { ensureFs._p = null; res(ok); };
      if (!window.firebase) return fin(false);
      var t0 = Date.now();
      var iv = setInterval(function () {
        if (window.firebase && firebase.firestore) { clearInterval(iv); fin(true); }
        else if (Date.now() - t0 > 15000) { clearInterval(iv); fin(false); }
      }, 150);
      try {
        var sc = document.createElement('script');
        sc.src = 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore-compat.js';
        sc.async = true;
        sc.onerror = function () { clearInterval(iv); fin(false); };
        document.head.appendChild(sc);
      } catch (e) { clearInterval(iv); fin(false); }
    });
    return ensureFs._p;
  }

  /* بنستنى تسجيل الدخول يخلص قبل ما نسأل — الطلب من غير توكن بيترفض */
  function whenAuth() {
    return new Promise(function (res) {
      if (!window.firebase || !firebase.auth) return res(false);
      if (firebase.auth().currentUser) return res(true);
      var done = false;
      var fin = function (v) { if (done) return; done = true; res(v); };
      try {
        var off = firebase.auth().onAuthStateChanged(function (u) { try { if (off) off(); } catch (e) {} fin(!!u); });
      } catch (e) {}
      setTimeout(function () { fin(!!(window.firebase && firebase.auth && firebase.auth().currentUser)); }, 6000);
    });
  }

  function errBox() {
    return '<div class="dv-empty"><b>تعذّر تحميل الطلبات</b>' + esc(ERR) +
      '<div style="margin-top:10px"><button class="btn ol" style="padding:6px 12px;margin:0" data-dv-reload>حاول تاني</button></div></div>';
  }

  function fail(e) {
    LOADED = false;
    ERR = (e && (e.code || e.message)) || 'خطأ غير معروف';
    var box = document.getElementById('dv_list');
    if (box) box.innerHTML = errBox();
  }

  /* أي قراءة بتاخد أكتر من ١٢ ثانية بتعتبر فشلت — مفيش «جاري التحميل» للأبد */
  function withTimeout(p, ms) {
    return new Promise(function (res, rej) {
      var done = false;
      var t = setTimeout(function () { if (done) return; done = true; rej({ code: 'timeout', message: 'السيرفر مش بيرد — جرّب تحاول تاني' }); }, ms || 12000);
      p.then(function (v) { if (done) return; done = true; clearTimeout(t); res(v); },
             function (e) { if (done) return; done = true; clearTimeout(t); rej(e); });
    });
  }

  function fillPending(qs, raw) {
    PEND = [];
    if (raw) { PEND = qs.slice(); } else {
      qs.forEach(function (d) { var v = d.data() || {}; v.id = d.id; PEND.push(v); });
    }
    PEND.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    LOADED = true; ERR = '';
    setTimeout(loadScans, 50);
    var n = PEND.length;
    if (window.DEVPEND !== n) {
      window.DEVPEND = n;
      var A2 = api();
      if (A2 && A2.tabNow() !== 'dev') setTimeout(function () { try { A2.render() } catch (e) {} }, 0);
    }
    paint();
  }

  function load() {
    if (!window.firebase) { fail({ code: 'no-firebase', message: 'مكتبة فايربيز مش محمّلة — اعمل تحديث للصفحة' }); return; }
    whenAuth().then(function () {
      return ensureFs();
    }).then(function (ok) {
      if (!ok) throw { code: 'no-firestore', message: 'مكتبة قاعدة البيانات مش محمّلة' };
      return withTimeout(db().collection('devApps').where('status', '==', 'pending').get());
    }).then(function (qs) {
      fillPending(qs);
    }, function (e) {
      /* محاولة تانية: نقرا المجموعة كلها ونفلتر إحنا — بتنجح لو الاستعلام نفسه اترفض */
      if (e && e.code === 'timeout') { fail(e); return; }
      try {
        return withTimeout(db().collection('devApps').limit(100).get()).then(function (qs) {
          var only = [];
          qs.forEach(function (d) { var v = d.data() || {}; if (v.status === 'pending') { v.id = d.id; only.push(v); } });
          fillPending(only, true);
        }, function (e2) { fail(e2); });
      } catch (e2) { fail(e2); }
    });
    whenAuth().then(function () { return ensureFs(); }).then(function (ok) {
      if (!ok) return null;
      return withTimeout(db().collection('devApps').where('status', 'in', ['approved', 'rejected']).limit(15).get());
    }).then(function (qs) {
      if (!qs) return;
      DONE = [];
      qs.forEach(function (d) { var v = d.data() || {}; v.id = d.id; DONE.push(v); });
      DONE.sort(function (a, b) { return (b.decidedAt || b.ts || 0) - (a.decidedAt || a.ts || 0); });
      paint();
    }, function () {});
  }

  function vTxt(v) {
    return v === 'clean' ? 'الفحص: آمن' : v === 'dangerous' ? 'الفحص: خطر' :
      v === 'uncertain' ? 'الفحص: محتاج قرارك' : '';
  }

  function scanUrl(id) {
    return 'https://raw.githubusercontent.com/dshdljfs-prog/-/main/scans/' + encodeURIComponent(id) + '.json?t=' + Date.now();
  }

  /* بنقرا نتيجة الفحص لكل طلب، وبنطبّق السياسة:
     آمن + اتنشر → الطلب خلص، خطر → مرفوض بسبب، مش واضح → بيفضل مستني قراره */
  function loadScans() {
    PEND.forEach(function (a) {
      fetch(scanUrl(a.id), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.verdict) return;
          SCAN[a.id] = j;
          var ref = db().collection('devApps').doc(a.id);
          if (j.published && a.status === 'pending' && a.kind !== 'update') {
            ref.update({ status: 'approved', appId: j.appId || '', decidedAt: Date.now(), note: '' })
              .then(load, function () { paint(); });
          } else if (j.verdict === 'dangerous' && a.status === 'pending') {
            ref.update({ status: 'rejected', decidedAt: Date.now(),
                note: (j.reasons || []).slice(0, 3).join(' · ') || 'التطبيق خطر' })
              .then(load, function () { paint(); });
          } else { paint(); }
        }).catch(function () {});
    });
  }

  function card(a) {
    var chips = [
      a.cat || '',
      a.ver ? 'إصدار ' + a.ver : '',
      a.apkSize ? fsize(a.apkSize) : (a.apkUrl ? 'رابط تحميل' : ''),
      a.ts ? when(a.ts) : ''
    ].filter(Boolean).map(function (c) { return '<span class="dv-chip">' + esc(c) + '</span>'; }).join('');
    var isUpd = a.kind === 'update';
    if (isUpd) chips += '<span class="dv-chip" style="border-color:rgba(245,179,1,.6)">تحديث ' +
      (a.fromVer ? 'v' + esc(a.fromVer) + ' ← ' : '') + 'v' + esc(a.ver || '') + '</span>';

    var desc = String(a.desc || '');
    var longDesc = desc.length > 220;

    var sc = SCAN[a.id] ? '<span class="dv-chip" style="border-color:rgba(245,179,1,.5)">' + esc(vTxt(SCAN[a.id].verdict)) + '</span>' : '';
    return '<div class="dv-card">' +
      '<div class="dv-head">' +
        (a.icon ? '<img class="dv-ic" src="' + esc(a.icon) + '" alt="">'
          : '<span class="dv-ic">' + ico('apps') + '</span>') +
        '<div class="dv-tt"><span class="dv-nm">' + esc(a.name) + '</span>' +
          '<div class="dv-chips">' + chips + sc + '</div></div>' +
        '<span class="dv-pill">' + (isUpd ? 'تحديث مستني موافقتك' : 'مستني موافقتك') + '</span>' +
      '</div>' +
      '<div class="dv-dev"><span class="dv-av">' + esc(initial(a.devName || a.devEmail)) + '</span>' +
        '<span>المطور: <b>' + esc(a.devName || 'بدون اسم') + '</b> · <span dir="ltr">' + esc(a.devEmail || '—') + '</span></span></div>' +
      (SCAN[a.id] && SCAN[a.id].reasons && SCAN[a.id].reasons.length ? '<div class="dv-desc" style="max-height:none"><b>نتيجة الفحص:</b> ' + esc(SCAN[a.id].reasons.slice(0, 3).join(' · ')) + '</div>' : '') +
      (desc ? '<div class="dv-desc" data-desc="' + esc(a.id) + '">' + esc(desc) + '</div>' +
        (longDesc ? '<button class="dv-more" data-dv-more="' + esc(a.id) + '">عرض الوصف كامل</button>' : '') : '') +
      '<div class="dv-acts">' +
        '<button class="dv-ok" data-dv-ok="' + esc(a.id) + '">' + ico('check') + (isUpd ? ' موافق وانشر التحديث' : ' موافق وانشر في المتجر') + '</button>' +
        '<button class="dv-no" data-dv-no="' + esc(a.id) + '">' + ico('x') + ' رفض</button>' +
      '</div></div>';
  }

  function row(a) {
    var ok = a.status === 'approved';
    var meta = [a.cat || '', a.apkSize ? fsize(a.apkSize) : '', a.decidedAt ? when(a.decidedAt) : ''].filter(Boolean).join(' · ');
    return '<div class="dv-row"><span class="dv-dot" style="background:' + (ok ? '#16a34a' : '#dc2626') + '"></span>' +
      '<span style="flex:1;min-width:0"><b>' + esc(a.name) + '</b><br>' +
      '<small style="color:var(--mut)">' + (ok ? (a.kind === 'update' ? 'اتنشر تحديث' : 'اتنشر') : 'اترفض') + (meta ? ' · ' + esc(meta) : '') +
      (a.note ? ' · ' + esc(a.note) : '') + '</small></span></div>';
  }

  function paint() {
    var box = document.getElementById('dv_list');
    if (box) {
      if (ERR && !LOADED) box.innerHTML = errBox();
      else if (!LOADED) box.innerHTML = '<div class="dv-empty">جاري التحميل…</div>';
      else if (!PEND.length) box.innerHTML = '<div class="dv-empty"><b>مفيش طلبات مستنية موافقة دلوقتي</b>كل طلب جديد من المطورين هيظهر هنا على طول</div>';
      else {
        var one = PEND.filter(function (x) { return x.id === AUTH_NEED; })[0];
        box.innerHTML = (AUTH_NEED ? signInHtml(AUTH_NEED, one ? one.name : '') : '') + PEND.map(card).join('');
      }
    }
    var d = document.getElementById('dv_done');
    if (d) d.innerHTML = DONE.length ? DONE.map(row).join('') : '<div class="dv-empty">لسه مفيش طلبات اتحسمت</div>';
    var c = document.getElementById('dv_n');
    if (c) c.textContent = PEND.length;
  }

  /* ---------- الموافقة والنشر ---------- */
  function chunksB64(id, n) {
    return db().collection('devApps').doc(id).collection('chunks').get().then(function (qs) {
      var arr = [];
      qs.forEach(function (d) { var v = d.data() || {}; arr[v.i] = String(v.b64 || ''); });
      var out = '';
      for (var i = 0; i < n; i++) {
        if (typeof arr[i] !== 'string') throw new Error('جزء من الملف ناقص (' + (i + 1) + '/' + n + ')');
        out += arr[i];
      }
      return out;
    });
  }

  /* مسار الملف على المستودع لازم يكون حروف إنجليزي/أرقام بس — بوابة النشر بترفض العربي */
  function safeName(s) {
    return String(s || 'app').replace(/[^\w.\-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'app';
  }

  /* المطور بيعدّل اسمه من صفحته، والاسم بيتحفظ في طلبه — هنا بنوصّله لتطبيقات المتجر */
  function syncNames() {
    var A = api(); if (!A || !A.need('pub')) return;
    if (BUSY) return;
    BUSY = true;
    msg('بنحدّث أسماء المطورين…', 1);
    db().collection('devApps').where('status', '==', 'approved').get().then(function (qs) {
      var ST = A.st(), todo = [];
      qs.forEach(function (d) {
        var v = d.data() || {};
        var nm = String(v.devName || '').trim();
        if (!v.appId || !nm) return;
        var ap = (ST.apps || []).filter(function (x) { return x.id === v.appId; })[0];
        if (!ap || ap.devName === nm) return;
        todo.push({ id: v.appId, nm: nm });
      });
      if (!todo.length) { BUSY = false; msg('كل الأسماء محدّثة بالفعل', 1); return; }
      A.commit(function () {
        var S2 = A.st();
        todo.forEach(function (t) {
          var ap = (S2.apps || []).filter(function (x) { return x.id === t.id; })[0];
          if (ap) ap.devName = t.nm;
        });
      }).then(function (ok) {
        BUSY = false;
        msg(ok ? ('اتحدّث اسم المطور على ' + todo.length + ' تطبيق في المتجر') : 'فشل التحديث — اتأكد إنك داخل بحساب المدير', ok);
      }, function () { BUSY = false; msg('فشل تحديث أسماء المطورين'); });
    }, function () { BUSY = false; msg('تعذّر قراءة طلبات المطورين'); });
  }

  function setBtns(off) {
    [].forEach.call(document.querySelectorAll('#dv_list .dv-ok, #dv_list .dv-no'), function (b) { b.disabled = !!off; });
  }

  /* ---------- تحديث أي تطبيق في المتجر (مالك المتجر) ---------- */
  /* نفس مسار تحديث المطوّر: الملف الجديد بياخد مكان القديم في نفس الإدخال،
     والإصدار و«ما الجديد» بيتحدّثوا، والملف القديم بيتشال من المتجر. */
  var FILES_API = 'https://boda-devfiles.bod01276461885.workers.dev';
  var TS_KEY = '0x4AAAAAAG8ULPQLu2Xd3W29';
  var updApk = null, updBusy = false;

  function updMsg(t, ok) {
    var e = document.getElementById('dv_upd_msg');
    if (e) { e.textContent = t || ''; e.style.color = ok ? '#16a34a' : '#dc2626'; }
  }
  function tsToken() {
    return new Promise(function (res) {
      var done = false;
      function fin(t) { if (done) return; done = true; res(t || ''); }
      try {
        if (!window.turnstile) {
          if (!document.getElementById('dvts')) {
            var sc = document.createElement('script');
            sc.id = 'dvts'; sc.async = true; sc.defer = true;
            sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
            document.head.appendChild(sc);
          }
          var t0 = Date.now();
          (function w() {
            if (done) return;
            if (!window.turnstile) { if (Date.now() - t0 > 8000) return fin(''); return setTimeout(w, 250); }
            go();
          })();
          return;
        }
        go();
      } catch (e) { fin(''); }
      function go() {
        try {
          var d = document.createElement('div');
          d.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:99999';
          document.body.appendChild(d);
          var id = turnstile.render(d, {
            sitekey: TS_KEY, appearance: 'interaction-only',
            callback: function (t) { fin(t); setTimeout(function () { try { turnstile.remove(id) } catch (e) {} try { d.remove() } catch (e) {} }, 2000); },
            'error-callback': function () { fin(''); },
            'timeout-callback': function () { fin(''); }
          });
          setTimeout(function () { fin(''); }, 20000);
        } catch (e) { fin(''); }
      }
    });
  }
  function upPost(url, token, body, method, tsTok) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open(method || 'POST', url, true);
      x.setRequestHeader('Authorization', 'Bearer ' + token);
      if (tsTok) x.setRequestHeader('x-ts', tsTok);
      if (body) x.setRequestHeader('Content-Type', 'application/octet-stream');
      x.onload = function () {
        var j = null;
        try { j = JSON.parse(x.responseText); } catch (e) {}
        if (x.status === 200 && j) return res(j);
        var m = (j && j.e) || ('http' + x.status);
        rej(new Error(m === 'big' ? 'الملف أكبر من المسموح' : m === 'auth' ? 'الرفع اترفض — سجّل دخول تاني' :
          m === 'captcha' ? 'تحقق الأمان فشل — جرّب تاني' : m === 'type' ? 'الملف مش APK صالح' :
          m === 'slow' ? 'محاولات كتير — استنى شوية' : 'تعذّر رفع الملف (' + m + ')'));
      };
      x.onerror = function () { rej(new Error('تعذّر الاتصال بسيرفر الملفات')); };
      x.send(body || null);
    });
  }
  function uploadApk(file, token, onp) {
    return tsToken().then(function (tk) {
      return upPost(FILES_API + '/new?name=' + encodeURIComponent(file.name) + '&size=' + file.size, token, null, 'POST', tk);
    }).then(function (info) {
      var total = info.count, done = 0, i = 0;
      function step() {
        if (i >= total) return null;
        var start = i * info.chunk, end = Math.min(file.size, start + info.chunk), idx = i;
        return upPost(FILES_API + '/chunk?id=' + info.id + '&i=' + idx, token, file.slice(start, end),
          function () {}, 'PUT').then(function () { i++; done += (end - start); if (onp) onp(done / file.size); return step(); });
      }
      return step().then(function () { return upPost(FILES_API + '/done?id=' + info.id, token); });
    });
  }

  function updCard() {
    var A = api();
    var apps = (A && A.st() && A.st().apps) || [];
    var opts = apps.map(function (x) {
      return '<option value="' + esc(x.id) + '">' + esc(x.name || x.id) + (x.ver ? ' · v' + esc(x.ver) : '') + '</option>';
    }).join('') || '<option value="">مفيش تطبيقات في المتجر</option>';
    return '<div class="pn"><h3>' + ico('up') + ' تحديث تطبيق في المتجر</h3>' +
      '<small style="color:var(--mut);display:block;margin-bottom:10px">لأي تطبيق في المتجر — نفس الإدخال بيتحدّث، والملف القديم بيتشال. التطبيق مش هيتكرر.</small>' +
      '<div class="f"><label>التطبيق</label><select id="dv_upd_app">' + opts + '</select>' +
      '<label>الإصدار الجديد</label><input id="dv_upd_ver" dir="ltr" placeholder="1.1" maxlength="20">' +
      '<label>ما الجديد في الإصدار ده (اختياري)</label><textarea id="dv_upd_new" rows="3" maxlength="600"></textarea>' +
      '<label>ملف التطبيق الجديد (APK)</label><input id="dv_upd_file" type="file" accept=".apk,application/vnd.android.package-archive">' +
      '<button class="btn" style="margin-top:10px" data-dv-upd-go>' + ico('up') + ' انشر التحديث</button>' +
      '<div id="dv_upd_msg" style="font-size:.85rem;margin-top:8px"></div></div></div>';
  }

  function wireUpd() {
    var f = document.getElementById('dv_upd_file');
    if (f && !f.__w) {
      f.__w = 1;
      f.addEventListener('change', function () {
        var x = f.files && f.files[0];
        if (!x) { updApk = null; return; }
        if (!/\.apk$/i.test(x.name)) { updApk = null; updMsg('الملف لازم يكون APK', 0); return; }
        if (x.size > 1024 * 1024 * 1024) { updApk = null; updMsg('الملف أكبر من 1 جيجا', 0); return; }
        updApk = x; updMsg('الملف جاهز · ' + fsize(x.size), 1);
      });
    }
  }

  function updGo() {
    var A = api(); if (!A || !A.need('pub')) return;
    if (updBusy) return;
    var sel = document.getElementById('dv_upd_app');
    var id = sel ? sel.value : '';
    var app = (A.st().apps || []).filter(function (x) { return x.id === id; })[0];
    var ver = ((document.getElementById('dv_upd_ver') || {}).value || '').trim().slice(0, 20);
    var wn = ((document.getElementById('dv_upd_new') || {}).value || '').trim().slice(0, 600);
    if (!app) { updMsg('اختار التطبيق', 0); return; }
    if (!ver) { updMsg('اكتب رقم الإصدار الجديد', 0); return; }
    if (String(app.ver || '') === ver) { updMsg('الإصدار الجديد لازم يبقى مختلف عن الحالي (v' + ver + ')', 0); return; }
    if (!updApk) { updMsg('اختار ملف APK جديد', 0); return; }
    /* تأكيد بالاسم: الاستبدال مش بيحصل بالغلط */
    var typed = prompt('هتستبدل ملف «' + app.name + '» (v' + (app.ver || '—') + ') بنسخة v' + ver + '.\nاكتب اسم التطبيق بالظبط للتأكيد:');
    if (typed === null) return;
    if (typed.trim() !== String(app.name || '').trim()) { updMsg('الاسم مش مطابق — مفيش حاجة اتنشرت', 0); return; }
    var u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u) { updMsg('سجّل دخول المدير الأول', 0); return; }
    updBusy = true;
    var oldVer = String(app.ver || '');
    var sizeMb = (Math.round((updApk.size / 1048576) * 10) / 10) + ' ميجابايت';
    updMsg('جاري رفع الملف…', 1);
    u.getIdToken().then(function (tk) {
      return uploadApk(updApk, tk, function (p) { updMsg('جاري رفع الملف… ' + Math.round(p * 100) + '%', 1); });
    }).then(function (r) {
      updMsg('بننشر التحديث في المتجر…', 1);
      return A.commit(function () {
        var S2 = A.st();
        var x = (S2.apps || []).filter(function (y) { return y.id === id; })[0];
        if (!x) throw new Error('التطبيق اختفى من المتجر');
        x.ver = ver;
        x.size = sizeMb;
        x.url = r.url;
        x.src = r.url;
        x.asset = '';
        x.updAt = Date.now();
        x.prevVer = oldVer;
        if (wn) x.whatsNew = wn;
        logUpd(S2, x, oldVer, ver);
      }).then(function (ok) { if (!ok) throw new Error('النشر في المتجر فشل — اتأكد إنك داخل بحساب المدير'); });
    }).then(function () {
      updBusy = false; updApk = null;
      var f = document.getElementById('dv_upd_file'); if (f) f.value = '';
      updMsg('اتنشر التحديث v' + ver + '. الملف القديم بيتشال والجديد بياخد مكانه.', 1);
      try { A.render(); } catch (e) {}
    }, function (e) {
      updBusy = false;
      try { console.error('admin update', e); } catch (x) {}
      updMsg('تعذّر نشر التحديث: ' + ((e && (e.message || e.code)) || 'خطأ غير معروف'), 0);
    });
  }

  /* بنسجّل التحديث في قسم «التحديثات» بنفسنا — مش معتمدين على التقاط النشر */
  function logUpd(S2, x, oldVer, newVer) {
    try {
      var list = Array.isArray(S2.upd) ? S2.upd.slice() : [];
      list.push({ id: 'u' + x.id + '-' + Date.now(), t: Date.now(), kind: 'upd', appId: x.id,
        name: x.name || '', ver: newVer || '', old: oldVer || '', icon: x.icon || '' });
      S2.upd = list.slice(-200);
      S2.upsnap = S2.upsnap || {};
      S2.upsnap[x.id] = { ver: newVer || '', name: x.name || '' };
    } catch (e) {}
  }

  /* ---------- ملاحظة عن التحديثات: اسم الحزمة ممكن يتغيّر ----------
     التحديث مش لازم يكون نفس ملف التطبيق: المطور ممكن يبني النسخة الجديدة بأداة
     تانية فيتغيّر اسم الحزمة (package) — زي Almushaf اللي اتحوّل من
     co.median.android.dyxmwmj لـ com.ahmedsabry.mushaf.pro مع تحديث v1.1.
     يعني للمستخدم اللي منزّل النسخة القديمة: أندرويد بيعتبر الجديد تطبيق مختلف،
     فالتحديث مايتثبتش فوق القديم — لازم يمسح القديم وينزّل الجديد، وبياناته
     القديمة مش بتتنقل معاه.
     قبل الموافقة على أي تحديث: قارن facts.package في scans/<request>.json مع
     النسخة اللي فاتت. لو اتغيّر، ده مش عطل — بس لازم يتقال للمطور/صاحب المتجر
     إن الناس محتاجة تمسح النسخة القديمة الأول، ولو ده مش مقصود يترفض التحديث.
  */
  /* ---------- نشر تحديث: بيعدّل نفس الإدخال في المتجر، مش بيضيف تطبيق جديد ---------- */
  function applyUpdate(a, A) {
    var ST = A.st();
    var ap = (ST.apps || []).filter(function (x) { return x.id === a.targetAppId; })[0];
    if (!ap) return Promise.reject(new Error('التطبيق الأصلي مش لاقيه في المتجر — ممكن اتمسح'));
    if (!a.apkUrl) return Promise.reject(new Error('مفيش ملف في طلب التحديث'));
    /* التحديث لازم ييجي من صاحب التطبيق نفسه — طلب من حساب تاني مايستبدلش تطبيق حد */
    var ownerMail = String(ap.dev || '').trim().toLowerCase();
    var reqMail = String(a.devEmail || '').trim().toLowerCase();
    if (ownerMail && reqMail && ownerMail !== reqMail) {
      return Promise.reject(new Error('الطلب ده مش من صاحب التطبيق الأصلي، فمش هينفع يحدّثه. لو انت عايز تحدّثه بنفسك استخدم «تحديث تطبيق في المتجر».'));
    }
    var oldVer = String(ap.ver || '');
    msg('بننشر التحديث…', 1);
    return A.commit(function () {
      var S2 = A.st();
      var x = (S2.apps || []).filter(function (y) { return y.id === a.targetAppId; })[0];
      if (!x) throw new Error('التطبيق اختفى من المتجر أثناء النشر');
      x.ver = String(a.ver || x.ver || '1.0').slice(0, 20);
      if (a.apkSize) x.size = fsize(a.apkSize);
      x.url = a.apkUrl;
      x.src = a.apkUrl;
      x.asset = '';
      x.updAt = Date.now();
      x.prevVer = oldVer;
      if (a.whatsNew) x.whatsNew = String(a.whatsNew).slice(0, 600);
      logUpd(S2, x, oldVer, x.ver);
    }).then(function (ok) {
      if (!ok) throw new Error('النشر في المتجر فشل — اتأكد إنك داخل بحساب المدير');
      return oldVer;
    });
  }

  function approve(id, skipConfirm) {
    if (BUSY) return;
    var A = api(); if (!A || !A.need('pub')) return;
    var a = PEND.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    /* التحديث بيمشي في طريق تاني: بيحدّث التطبيق الموجود بدل ما ينشر تطبيق جديد */
    if (a.kind === 'update') {
      if (!skipConfirm && !confirm('هننشر تحديث «' + a.name + '» — ' + (a.fromVer ? 'v' + a.fromVer + ' ← ' : '') + 'v' + (a.ver || '') + '\nالملف القديم بيتشال والجديد بياخد مكانه. متأكد؟')) return;
      BUSY = true; setBtns(true);
      applyUpdate(a, A).then(function () {
        return db().collection('devApps').doc(id).update({ status: 'approved', appId: a.targetAppId, decidedAt: Date.now(), note: '' });
      }).then(function () {
        BUSY = false; setBtns(false);
        msg('اتنشر تحديث «' + a.name + '» v' + (a.ver || ''), 1);
        load();
      }, function (e) {
        BUSY = false; setBtns(false);
        msg('تعذّر نشر التحديث: ' + ((e && (e.message || e.code)) || 'خطأ غير معروف'));
        load();
      });
      return;
    }
    if (!skipConfirm && !confirm('هنشر «' + a.name + '» في المتجر ويظهر للناس. متأكد؟')) return;
    BUSY = true;
    setBtns(true);
    msg('جاري نشر التطبيق… استنى شوية', 1);

    var url = a.apkUrl || '', iconPath = '', appId = '';
    var step = Promise.resolve();

    /* 1) ملف التطبيق: مرفوع بالفعل على سيرفر الملفات وقت الإرسال — مفيش أي تنزيل هنا */
    if (!a.apkUrl) {
      BUSY = false; setBtns(false);
      msg('الطلب ده مفيهوش ملف — اطلب من المطور يرفعه تاني');
      return;
    }
    url = a.apkUrl;

    /* 2) الأيقونة: لو مخزنة كنص جوه الطلب، بنحوّلها لملف صغير على المتجر (أقل من 100 كيلو) */
    step = step.then(function () {
      if (!a.icon || a.icon.indexOf('data:') !== 0) return;
      var ext = /^data:image\/(\w+)/.exec(a.icon);
      ext = (ext && ext[1] === 'png') ? 'png' : 'jpg';
      var b64 = a.icon.split(',')[1] || '';
      var path = 'uploads/dev-' + id + '-icon.' + ext;
      return A.pubFile(path, b64, 'developer icon').then(function () { iconPath = path; });
    });

    /* 3) النشر في data.json */
    step = step.then(function () {
      if (!url) throw new Error('مفيش ملف ولا رابط للتطبيق');
      appId = id0();
      var ST = A.st();
      var cat = (ST.cfg && ST.cfg.cats && ST.cfg.cats.indexOf(a.cat) > -1) ? a.cat : (ST.cfg.cats && ST.cfg.cats[0]) || 'تطبيقات';
      var app = {
        id: appId, name: a.name, cat: cat, ver: a.ver || '1.0',
        size: a.apkSize ? fsize(a.apkSize) : '',
        desc: a.desc || '', url: url, src: url, icon: iconPath,
        shots: (a.shots || []).slice(0, 6), yt: a.yt || '',
        date: Date.now(), feat: false, rel: 0, dev: a.devEmail || '', devName: a.devName || '',
        whatsNew: a.whatsNew || ''
      };
      msg('بننشر التطبيق في المتجر…', 1);
      return A.commit(function () { A.st().apps.unshift(app); }).then(function (ok) {
        if (!ok) throw new Error('النشر في المتجر فشل — اتأكد إنك داخل بحساب المدير');
        return true;
      });
    });

    /* 4) تحديث حالة الطلب + تنظيف أجزاء الملف */
    step = step.then(function () {
      return db().collection('devApps').doc(id).update({
        status: 'approved', appId: appId, decidedAt: Date.now(), note: ''
      });
    }).then(function () {
      return db().collection('devApps').doc(id).collection('chunks').get().then(function (qs) {
        var jobs = []; qs.forEach(function (d) { jobs.push(d.ref.delete()); });
        return Promise.all(jobs);
      }).catch(function () {});
    }).then(function () {
      BUSY = false;
      AUTH_NEED = null;
      msg('اتنشر «' + a.name + '» في المتجر ', 1);
      load();
    }, function (e) {
      BUSY = false;
      setBtns(false);
      var tok = (A && A.token) ? A.token() : null;
      if (!tok) signInCard(id);        /* الجلسة محتاجة تجديد — بنعرض زرار بدل ما نقف */
      msg('تعذّر النشر: ' + ((e && (e.message || e.code)) || 'خطأ غير معروف'));
      load();
    });
  }

  /* كارت «سجّل دخول تاني وكمّل النشر» — بيفضل ظاهر لحد ما الجلسة تتجدد */
  function signInHtml(id, name) {
    return '<div class="dv-card" id="dv_signin">' +
      '<div class="dv-head"><span class="dv-ic">' + ico('shield') + '</span>' +
      '<div class="dv-tt"><span class="dv-nm">الجلسة محتاجة تسجيل دخول تاني</span>' +
      '<div class="dv-chips"><span class="dv-chip">' + esc(name || '') + '</span></div></div></div>' +
      '<div class="dv-desc" style="max-height:none">النشر محتاج توكن المدير، والجلسة الحالية مش معاها توكن. دوس الزرار وهنكمّل الموافقة لوحده.</div>' +
      '<div class="dv-acts"><button class="dv-ok" data-dv-signin="' + esc(id) + '">' + ico('key') + ' سجّل دخول تاني وكمّل النشر</button></div></div>';
  }
  function signInCard(id) { AUTH_NEED = id; paint(); }

  function reauth(id) {
    var A = api();
    if (!window.MSAuth || !MSAuth.refreshAdmin) { msg('مش قادر أجدد الجلسة — اعمل تحديث للصفحة'); return; }
    msg('بنجدّد جلسة المدير…', 1);
    MSAuth.refreshAdmin().then(function (j) {
      var ok = !!(j && j.t) || !!(A && A.token && A.token());
      var c = document.getElementById('dv_signin');
      if (ok) {
        AUTH_NEED = null;
        if (c && c.parentNode) c.parentNode.removeChild(c);
        approve(id, true);            /* بيكمّل الموافقة على طول من غير تأكيد تاني */
      } else {
        msg('تعذّر تجديد الجلسة — اعمل تحديث للصفحة وسجّل دخول بحساب المدير');
      }
    }, function () { msg('تعذّر تجديد الجلسة — اعمل تحديث للصفحة'); });
  }

  function id0() { var A = api(); return A ? A.id() : (Date.now().toString(36) + Math.random().toString(36).slice(2, 5)); }

  function reject(id) {
    if (BUSY) return;
    var A = api(); if (!A || !A.need('pub')) return;
    var a = PEND.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var why = prompt('سبب الرفض (المطور هيشوفه):', '');
    if (why === null) return;
    BUSY = true;
    setBtns(true);
    db().collection('devApps').doc(id).update({
      status: 'rejected', note: String(why || 'مطابقش شروط المتجر').slice(0, 300), decidedAt: Date.now()
    }).then(function () {
      BUSY = false; msg('اترفض الطلب', 1); load();
    }, function (e) {
      BUSY = false; setBtns(false); msg('تعذّر الرفض: ' + ((e && (e.code || e.message)) || ''));
    });
  }

  /* ---------- الواجهة ---------- */
  function render() {
    css();
    setTimeout(load, 60);
    setTimeout(wireUpd, 0);
    /* بنجيب توكن النشر بدري عشان «موافق وانشر» تشتغل من أول دوسة */
    setTimeout(function () {
      try {
        var A = api();
        if (A && !A.token() && window.MSAuth && MSAuth.refreshAdmin) MSAuth.refreshAdmin();
      } catch (e) {}
    }, 200);
    var n = PEND.length || 0;
    return updCard() +
      '<div class="pn"><h3>' + ico('users') + ' طلبات المطورين</h3>' +
      '<small style="color:var(--mut);display:block;margin-bottom:12px">دي التطبيقات اللي المطورين رفعوها من <a href="dev.html" target="_blank" rel="noopener">صفحة المطورين</a>. مفيش تطبيق بيظهر للناس غير لما تدوس «موافق وانشر».</small>' +
      '<div class="dv-top"><span class="dv-cnt">' + ico('clock') + ' مستني موافقتك: <b id="dv_n">' + n + '</b></span>' +
        '<button class="btn ol" style="padding:6px 12px;margin:0" data-dv-reload>' + ico('refresh') + ' تحديث</button>' +
        '<button class="btn ol" style="padding:6px 12px;margin:0" data-dv-names>' + ico('users') + ' تحديث أسماء المطورين</button>' +
        '<a class="btn ol" style="padding:6px 12px;margin:0;text-decoration:none" href="dev.html" target="_blank" rel="noopener">' + ico('link') + ' افتح صفحة المطورين</a></div>' +
      '<div id="dv_list"><div class="dv-empty">جاري التحميل…</div></div></div>' +
      '<div class="pn"><h3>' + ico('check') + ' طلبات اتحسمت</h3><div id="dv_done"><div class="dv-empty">—</div></div></div>';
  }

  function click(d) {
    if (d.dvUpdGo !== undefined) { updGo(); return true; }
    if (d.dvOk) { approve(d.dvOk); return true; }
    if (d.dvSignin) { reauth(d.dvSignin); return true; }
    if (d.dvNo) { reject(d.dvNo); return true; }
    if (d.dvReload !== undefined) { LOADED = false; paint(); load(); return true; }
    if (d.dvNames !== undefined) { syncNames(); return true; }
    if (d.dvMore) {
      var box = document.querySelector('[data-desc="' + d.dvMore + '"]');
      var btn = document.querySelector('[data-dv-more="' + d.dvMore + '"]');
      if (box) {
        var open = box.classList.toggle('open');
        if (btn) btn.textContent = open ? 'اختصار الوصف' : 'عرض الوصف كامل';
      }
      return true;
    }
    return false;
  }

  window.BodaDevAdmin = { render: render, click: click, load: load, pendCount: function () { return PEND.length; } };

  /* تحديث عدد الطلبات أول ما اللوحة تفتح، عشان يبان على التبويب — للأدمن بس */
  setTimeout(function () {
    try {
      if (window.MSAuth && MSAuth.isAdmin && MSAuth.isAdmin() && window.firebase && firebase.firestore) load();
    } catch (e) {}
  }, 3000);
})();
