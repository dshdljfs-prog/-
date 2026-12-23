/* ============================================================================
   متجر بوده المكسيكي — لوحة تحكم المطورين (js/dev.js)
   ----------------------------------------------------------------------------
   الصفحة بتترسم فورًا من غير أي مكتبات. مكتبات Firebase (تسجيل الدخول +
   قاعدة البيانات) بتتحمّل بعد أول رسم، وبس لما تكون محتاجها، عشان الصفحة
   تفتح بسرعة على النت الضعيف.

   المطور بيرفع تطبيقه (بيانات + أيقونة + APK) والطلب بيتخزن في Firestore في
   مجموعة devApps بحالة pending. التطبيق مايظهرش في المتجر غير لما صاحب
   المتجر يوافق من لوحة التحكم (js/dev-admin.js).
   ========================================================================== */
(function () {
  'use strict';

  var SDK = 'https://www.gstatic.com/firebasejs/12.6.0/';
  var FILES_API = 'https://boda-devfiles.bod01276461885.workers.dev';
  var GATE = 'https://boda-gateway.bod01276461885.workers.dev';
  var RAW = 'https://raw.githubusercontent.com/dshdljfs-prog/-/main/';

  /* ---- Turnstile: توكن لكل بدء رفع ---- */
  var TS_KEY = '0x4AAAAAAG8ULPQLu2Xd3W29';
  var tsLoaded = null;
  function loadTs() {
    if (window.turnstile) return Promise.resolve(true);
    if (tsLoaded) return tsLoaded;
    tsLoaded = new Promise(function (res) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true; s.defer = true;
      s.onload = function () { res(true); };
      s.onerror = function () { res(false); };
      document.head.appendChild(s);
      setTimeout(function () { res(!!window.turnstile); }, 6000);
    });
    return tsLoaded;
  }
  function tsToken() {
    return new Promise(function (res) {
      var done = false, t0 = Date.now();
      function fin(t) { if (done) return; done = true; res(t || ''); }
      (function wait() {
        if (done) return;
        try {
          if (!window.turnstile) {
            if (Date.now() - t0 > 6000) return fin('');
            loadTs();
            return setTimeout(wait, 200);
          }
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
        } catch (e) { fin('') }
      })();
    });
  }
  var SCAN = {};            /* نتائج الفحص: id → {verdict, reasons} */
  var MAX_BYTES = 1024 * 1024 * 1024;    /* أقصى حجم APK = 1 جيجا (السيرفر بيقسّمه 20 ميجا للجزء) */
  var CHUNK = 480000;                     /* بايت في كل جزء (بيتحول base64 ~640 ألف حرف) */
  var ICON_MAX = 110000;                  /* أقصى حجم للأيقونة بعد الضغط */

  var U = null, DB = null, CATS = ['تطبيقات', 'ألعاب', 'أدوات', 'شروحات'];
  var iconData = '', apkFile = null, busy = false;
  var uApk = null, MINE = [], LIVE = null, LIVE_OK = false;   /* نشر تحديث: ملف الإصدار الجديد + تطبيقات المطور المنشورة + نسخة المتجر الحيّة */
  var SDK_ON = false, SDK_P = null, AUTH_ON = false, FS_ON = false;

  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(id, txt, kind) {
    var e = $(id); if (!e) return;
    e.className = 'msg ' + (txt ? 'on ' : '') + (kind || '');
    e.textContent = txt || '';
  }
  /* رسالة خطأ مفهومة: خطأ قاعدة البيانات مش مشكلة تسجيل دخول، ومابنعرضش الكود للمستخدم */
  function errText(e) {
    var code = String((e && e.code) || '');
    var msg = String((e && e.message) || '');
    if (code) {
      if (/permission|insufficient/i.test(code + ' ' + msg))
        return 'الطلب اترفض من السيرفر (صلاحيات قاعدة البيانات). جرّب تاني بعد شوية، ولو اتكرر كلّم الإدارة.';
      return 'تعذّر حفظ الطلب في قاعدة البيانات. جرّب تاني بعد شوية.';
    }
    if (!msg) return 'تعذّر إرسال الطلب. جرّب تاني.';
    if (/الملف أكبر|مش APK|تحقق الأمان|الرفع اترفض|تعذّر الاتصال/.test(msg)) return msg;
    return 'تعذّر إرسال الطلب: ' + msg;
  }
  function fsize(b) {
    if (!b) return '';
    var mb = b / 1048576;
    return mb >= 1 ? (Math.round(mb * 10) / 10) + ' ميجابايت' : Math.max(1, Math.round(b / 1024)) + ' كيلوبايت';
  }
  function when(ms) {
    try { return new Date(ms).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }

  /* ---------- تحميل المكتبات عند الحاجة ---------- */
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(true); };
      s.onerror = function () { rej(new Error('تعذّر تحميل ' + src)); };
      document.head.appendChild(s);
    });
  }
  function waitAppCheck(ms) {
    return new Promise(function (res) {
      var t0 = Date.now(), iv = setInterval(function () {
        if (window.MS_APPCHECK_ON || window.MS_APPCHECK_ERR || Date.now() - t0 > ms) { clearInterval(iv); res(true); }
      }, 120);
    });
  }
  function whenIdle(fn) {
    if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: 1200 });
    else setTimeout(fn, 200);
  }
  function bootSdk() {
    if (SDK_P) return SDK_P;
    SDK_P = loadScript('firebase-config.js?v=20261207b')
      .then(function () { return loadScript(SDK + 'firebase-app-compat.js'); })
      .then(function () {
        if (!window.firebase || !firebase.apps || !firebase.apps.length) {
          if (!window.MS_FIREBASE_CONFIG || !window.MS_FIREBASE_CONFIG.apiKey) throw new Error('no-config');
          firebase.initializeApp(window.MS_FIREBASE_CONFIG);
        }
        SDK_ON = true;
        return loadScript('appcheck.js?v=1');   /* بيفعّل التحقق (App Check) لوحده */
      })
      .then(function () { return waitAppCheck(4000); })
      .then(function () { return loadScript(SDK + 'firebase-auth-compat.js'); })
      .then(function () { AUTH_ON = true; return true; });
    return SDK_P;
  }
  function bootFs() {
    if (FS_ON) return Promise.resolve(true);
    return bootSdk().then(function () { return waitAppCheck(4000); })
      .then(function () { return loadScript(SDK + 'firebase-firestore-compat.js'); })
      .then(function () { FS_ON = true; DB = null; return true; });
  }
  function db() { if (!DB) DB = firebase.firestore(); return DB; }

  /* ---------- الصورة: ضغطها قبل الرفع ---------- */
  function compressImage(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var side = 256, cv = document.createElement('canvas'), c = cv.getContext('2d');
          cv.width = cv.height = side;
          var s = Math.min(img.width, img.height);
          c.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, side, side);
          var q = 0.85, out = cv.toDataURL('image/jpeg', q);
          while (out.length > ICON_MAX && q > 0.35) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
          if (out.length > ICON_MAX) {
            side = 192; cv.width = cv.height = side;
            c.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, side, side);
            out = cv.toDataURL('image/jpeg', 0.7);
          }
          res(out);
        };
        img.onerror = function () { rej(new Error('الصورة مش مقروءة')); };
        img.src = fr.result;
      };
      fr.onerror = function () { rej(new Error('مش قادر أقرأ الصورة')); };
      fr.readAsDataURL(file);
    });
  }

  /* ---------- رفع الملف على سيرفر الملفات (مقسّم 20 ميجا عشان يعدّي أي حجم) ---------- */
  function post(url, token, body, onProgress, method, tsTok) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open(method || 'POST', url, true);
      x.setRequestHeader('Authorization', 'Bearer ' + token);
      if (tsTok) x.setRequestHeader('x-ts', tsTok);
      if (body) x.setRequestHeader('Content-Type', 'application/octet-stream');
      if (onProgress) x.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded, e.total); };
      x.onload = function () {
        var j = null;
        try { j = JSON.parse(x.responseText); } catch (e) {}
        if (x.status === 200 && j) { res(j); return; }
        var m = (j && j.e) || ('http' + x.status);
        rej(new Error(m === 'big' ? 'الملف أكبر من المسموح' : m === 'auth' ? 'الرفع اترفض — سجّل دخول تاني' : m === 'captcha' ? 'تحقق الأمان فشل — جرّب تاني' : m === 'origin' ? 'الطلب اترفض (مصدر غير معروف)' : m === 'type' ? 'الملف مش APK صالح' : m === 'slow' ? 'محاولات كتير — استنى شوية وجرّب تاني' : 'تعذّر رفع الملف (' + m + ')'));
      };
      x.onerror = function () { rej(new Error('تعذّر الاتصال بسيرفر الملفات')); };
      x.send(body || null);
    });
  }

  function uploadApk(file, token, onProgress) {
    return tsToken()
      .then(function (tk) {
        return post(FILES_API + '/new?name=' + encodeURIComponent(file.name) + '&size=' + file.size, token, null, null, 'POST', tk);
      })
      .then(function (info) {
        var total = info.count, done = 0, i = 0;
        function step() {
          if (i >= total) return null;
          var start = i * info.chunk, end = Math.min(file.size, start + info.chunk);
          var idx = i;
          return post(FILES_API + '/chunk?id=' + info.id + '&i=' + idx, token, file.slice(start, end),
            function (loaded) { if (onProgress) onProgress((done + loaded) / file.size); }, 'PUT')
            .then(function () { i++; done += (end - start); if (onProgress) onProgress(done / file.size); return step(); });
        }
        return step().then(function () {
          return post(FILES_API + '/done?id=' + info.id, token);
        });
      });
  }

  /* ---------- الحالة ---------- */
  function paintUser() {
    var box = $('avBox'), nm = $('uname'), em = $('uem');
    if (U) {
      nm.textContent = U.displayName || 'مطور';
      em.textContent = U.email || '';
      if (U.photoURL && box) box.innerHTML = '<img src="' + esc(U.photoURL) + '" alt="">';
    }
    $('gate').classList.toggle('hide', !!U);
    $('app').classList.toggle('hide', !U);
  }

  function statusOf(st) {
    if (st === 'approved') return { c: 'a', t: 'منشور في المتجر' };
    if (st === 'rejected') return { c: 'r', t: 'مرفوض' };
    return { c: 'p', t: 'قيد المراجعة' };
  }
  function appLink(id) { return 'https://dshdljfs-prog.github.io/-/app/' + encodeURIComponent(id) + '/'; }

  function emptyBox(icon, title, sub) {
    return '<div class="empty"><div class="ei">' + icon + '</div><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></div>';
  }

  /* ---------- الفحص التلقائي: بنطلب من السيرفر يشغّل الفحص، وبنستنى النتيجة ---------- */
  var VERDICT_TXT = {
    clean: 'الفحص: آمن',
    dangerous: 'الفحص: خطر — اترفض',
    uncertain: 'الفحص: محتاج مراجعة الإدارة'
  };

  function startScan(id, url, name) {
    if (!id || !url || !U) return;
    U.getIdToken().then(function (tk) {
      return fetch(GATE + '/scan', {
        method: 'POST', cache: 'no-store',
        headers: { 'content-type': 'application/json', 'Authorization': 'Bearer ' + tk },
        body: JSON.stringify({ id: id, url: url, name: name || '' })
      });
    }).then(function (r) {
      if (!r.ok) throw new Error('scan ' + r.status);
      say('fmsg', 'تم الإرسال. بيفحص التطبيق تلقائيًا دلوقتي…', 'info');
      watchScan(id, 0);
    }).catch(function () {
      say('fmsg', 'تم الإرسال للمراجعة. (الفحص التلقائي مشتغلش، الإدارة هتشوفه)', 'ok');
    });
  }

  function scanUrl(id) { return RAW + 'scans/' + encodeURIComponent(id) + '.json?t=' + Date.now(); }

  function watchScan(id, n) {
    if (n > 24) return;
    setTimeout(function () {
      fetch(scanUrl(id), { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('no');
        return r.json();
      }).then(function (j) {
        if (!j || !j.verdict) throw new Error('no');
        SCAN[id] = j;
        var t = VERDICT_TXT[j.verdict] || ('الفحص: ' + j.verdict);
        if (j.published) t += ' — اتنشر في المتجر';
        if (j.verdict === 'dangerous' && j.reasons && j.reasons.length) t += ' — ' + j.reasons[0];
        say('fmsg', t, j.verdict === 'dangerous' ? 'err' : 'ok');
        loadMine();
      }).catch(function () { watchScan(id, n + 1); });
    }, n === 0 ? 8000 : 15000);
  }

  function loadScans(list) {
    list.forEach(function (a) {
      if (a.status !== 'pending' || SCAN[a.id]) return;
      fetch(scanUrl(a.id), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (j && j.verdict) { SCAN[a.id] = j; var b = $('mine'); if (b) renderMine(list); }
        }).catch(function () {});
    });
  }

  function renderMine(list) {
    var box = $('mine');
    fillUpdate(list);
    /* اسم المطور: آخر اسم محفوظ في طلباته، وإلا اسم حساب جوجل */
    var saved = '';
    for (var k = 0; k < list.length; k++) { if (list[k] && String(list[k].devName || '').trim()) { saved = String(list[k].devName).trim(); break; } }
    if (!saved) saved = (U && U.displayName) || '';
    ['f_dev', 'd_name'].forEach(function (i) {
      var el = $(i);
      if (el && !el.value && saved) el.value = saved;
    });
    if (!list.length) {
      box.innerHTML = emptyBox(
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
        'لسه مرفعتش تطبيق', 'ابدأ من الفورم، وطلبك هيظهر هنا بحالته');
      return;
    }
    box.innerHTML = list.map(function (a) {
      /* طلب «منشور» وتطبيقه مش في الكتالوج = اتشال من المتجر، مش منشور */
      var gone = a.status === 'approved' && a.appId && LIVE_OK && !LIVE[a.appId];
      var st = gone ? { c: 'r', t: 'اتشال من المتجر' } : statusOf(a.status);
      var meta = '<span class="chip">' + esc(a.cat || '—') + '</span>' +
        (a.ver ? '<span class="chip">إصدار ' + esc(a.ver) + '</span>' : '') +
        (a.apkSize ? '<span class="chip">' + esc(fsize(a.apkSize)) + '</span>' : '') +
        (a.ts ? '<span class="chip">' + esc(when(a.ts)) + '</span>' : '') +
        (SCAN[a.id] ? '<span class="chip">' + esc(VERDICT_TXT[SCAN[a.id].verdict] || '') + '</span>' : '');
      if (a.kind === 'update') meta += '<span class="chip">تحديث' + (a.fromVer ? ' من v' + esc(a.fromVer) : '') + (a.ver ? ' لـ v' + esc(a.ver) : '') + '</span>';
      var extra = '';
      if (gone) {
        extra = '<div class="reason">التطبيق ده مش في المتجر دلوقتي — لو عايزه يرجع، كلّم الإدارة.</div>';
      } else if (a.status === 'approved' && a.appId) {
        extra = '<div class="arow"><a class="mini" href="' + appLink(a.appId) + '" target="_blank" rel="noopener">شوفه في المتجر</a></div>';
      } else if (a.status === 'rejected') {
        extra = '<div class="reason">سبب الرفض: ' + esc(a.note || 'مفيش سبب مكتوب') + '</div>' +
          '<div class="arow"><button class="mini plain" data-del="' + esc(a.id) + '">امسح الطلب</button></div>';
      } else {
        extra = '<div class="arow"><button class="mini plain" data-del="' + esc(a.id) + '">إلغاء الطلب</button></div>';
      }
      return '<div class="app">' +
        (a.icon ? '<img class="ai" src="' + esc(a.icon) + '" alt="" loading="lazy">'
          : '<span class="ai"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12h8M12 8v8"/></svg></span>') +
        '<div class="ab"><b>' + esc(a.name) + '</b><div class="meta">' + meta + '</div>' +
        '<span class="st ' + st.c + '">' + st.t + '</span>' + extra + '</div></div>';
    }).join('');
  }

  function loadMine() {
    if (!U) return;
    var box = $('mine');
    if (box && !box.querySelector('.app')) box.innerHTML = '<div class="skel"></div><div class="skel"></div>';
    bootFs().then(function () {
      return db().collection('devApps').where('devUid', '==', U.uid).get();
    }).then(function (qs) {
      var out = [];
      qs.forEach(function (d) { var v = d.data() || {}; v.id = d.id; out.push(v); });
      out.sort(function (x, y) { return (y.ts || 0) - (x.ts || 0); });
      renderMine(out);
      loadScans(out);
      loadLive(function () { renderMine(out); });
    }, function (e) {
      if (box) box.innerHTML = emptyBox('!', 'تعذّر تحميل تطبيقاتك', (e && (e.code || e.message)) || 'جرّب تحديث الصفحة');
    });
  }

  /* ---------- نشر تحديث لتطبيق منشور ---------- */
  /* نسخة المتجر الحيّة (data.json) — عشان نعرف الإصدار الحالي لكل تطبيق */
  function loadLive(cb) {
    if (LIVE) { if (cb) cb(); return; }
    fetch('data.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        LIVE = {};
        LIVE_OK = !!(d && Array.isArray(d.apps));
        ((d && d.apps) || []).forEach(function (a) { if (a && a.id) LIVE[a.id] = a; });
        if (cb) cb();
      }).catch(function () { LIVE = {}; LIVE_OK = false; if (cb) cb(); });
  }
  function pubOf(appId) {
    return MINE.filter(function (a) { return a.status === 'approved' && a.appId === appId; })[0] || null;
  }
  function fillUpdate(list) {
    MINE = list || [];
    var sel = $('u_app'); if (!sel) return;
    var approved = MINE.filter(function (a) { return a.status === 'approved' && a.appId; });
    /* بس التطبيقات اللي لسه موجودة في المتجر — لو اتشال من الكتالوج التحديث عليه هيضيع */
    var mine = LIVE_OK ? approved.filter(function (a) { return !!LIVE[a.appId]; }) : approved;
    if (!mine.length) {
      sel.innerHTML = '<option value="">' + (approved.length ? 'تطبيقاتك مش في المتجر دلوقتي' : 'مفيش تطبيق منشور ليك لسه') + '</option>';
      sel.disabled = true;
      if ($('u_send')) $('u_send').disabled = true;
      if ($('u_cnt')) $('u_cnt').textContent = approved.length ? '—' : 'انشر تطبيق الأول';
      if ($('u_cur')) $('u_cur').textContent = '—';
      return;
    }
    sel.disabled = false;
    if ($('u_send')) $('u_send').disabled = false;
    var keep = sel.value;
    sel.innerHTML = mine.map(function (a) {
      var lv = LIVE && LIVE[a.appId];
      var nm = (lv && lv.name) || a.name || '';
      var v = (lv && lv.ver) || a.ver || '';
      return '<option value="' + esc(a.appId) + '">' + esc(nm) + (v ? ' · v' + esc(v) : '') + '</option>';
    }).join('');
    if (keep && mine.some(function (a) { return a.appId === keep; })) sel.value = keep;
    updCur();
  }
  function updCur() {
    var sel = $('u_app'); if (!sel || !$('u_cur')) return;
    var id = sel.value, lv = LIVE && LIVE[id], src = pubOf(id);
    var v = (lv && lv.ver) || (src && src.ver) || '';
    $('u_cur').textContent = v ? 'الحالي: v' + v : '—';
    if ($('u_cnt')) $('u_cnt').textContent = (lv && lv.name) || (src && src.name) || '—';
  }
  /* ملاحظة: التحديث ممكن يغيّر اسم حزمة التطبيق (المطور يبني بأداة تانية)، وساعتها
     المستخدم لازم يمسح النسخة القديمة قبل ما ينزّل الجديدة. التفاصيل في js/dev-admin.js. */
  function sendUpdate() {
    if (busy || !U) return;
    var sel = $('u_app'), appId = sel ? sel.value : '';
    var ver = (($('u_ver') && $('u_ver').value) || '').trim().slice(0, 20);
    var whatsNew = (($('u_new') && $('u_new').value) || '').trim().slice(0, 600);
    var src = pubOf(appId);
    if (!appId || !src) { say('u_msg', 'اختار التطبيق اللي عايز تنشر له تحديث', 'err'); return; }
    if (!ver) { say('u_msg', 'اكتب رقم الإصدار الجديد', 'err'); return; }
    if (!uApk) { say('u_msg', 'اختار ملف APK الجديد', 'err'); return; }
    var lv = (LIVE && LIVE[appId]) || {};
    var cur = String(lv.ver || src.ver || '');
    if (cur && ver === cur) { say('u_msg', 'الإصدار الجديد لازم يبقى مختلف عن الحالي (v' + cur + ')', 'err'); return; }
    var nm = lv.name || src.name || '';

    busy = true;
    var b = $('u_send'); if (b) { b.disabled = true; b.classList.add('busy'); }
    var bar = $('u_bar'), barI = $('u_barI');
    if (bar) bar.classList.add('on');
    if (barI) barI.style.width = '2%';
    say('u_msg', 'جاري رفع الملف…', 'info');

    var apkUrl = '';
    U.getIdToken().then(function (tk) {
      return uploadApk(uApk, tk, function (p) {
        if (barI) barI.style.width = (Math.round(p * 96) + 2) + '%';
        say('u_msg', 'جاري رفع الملف… ' + Math.round(p * 100) + '%', 'info');
      });
    }).then(function (r) {
      apkUrl = r.url;
      var ref = db().collection('devApps').doc(), id = ref.id;
      return ref.set({
        kind: 'update', targetAppId: appId, fromVer: cur,
        name: nm, cat: lv.cat || src.cat || 'تطبيقات', ver: ver,
        desc: src.desc || '', icon: lv.icon || '', shots: lv.shots || [], yt: lv.yt || '',
        apkUrl: apkUrl, apkName: (uApk.name || '').slice(0, 120), apkSize: uApk.size, apkChunks: 0,
        devUid: U.uid, devEmail: U.email || '', devName: src.devName || U.displayName || '',
        whatsNew: whatsNew, status: 'pending', note: '', appId: '', ts: Date.now(), decidedAt: 0
      }).then(function () { return id; });
    }).then(function (id) {
      if (barI) barI.style.width = '100%';
      say('u_msg', 'تم إرسال التحديث للمراجعة. هيظهر في المتجر بعد موافقة الإدارة.', 'ok');
      try { startScan(id, apkUrl, nm); } catch (e) {}
      resetUpdate();
      loadMine();
      busy = false;
      if (b) { b.disabled = false; b.classList.remove('busy'); }
      setTimeout(function () { if (bar) bar.classList.remove('on'); if (barI) barI.style.width = '0'; }, 2500);
    }, function (e) {
      busy = false;
      if (b) { b.disabled = false; b.classList.remove('busy'); }
      if (bar) bar.classList.remove('on');
      try { console.error('dev update submit', e); } catch (x) {}
      say('u_msg', errText(e), 'err');
    });
  }
  function resetUpdate() {
    ['u_ver', 'u_new'].forEach(function (i) { if ($(i)) $(i).value = ''; });
    uApk = null;
    var d = $('uDrop'); if (d) d.classList.remove('on');
    if ($('uName')) $('uName').textContent = 'اختار ملف APK جديد';
    if ($('uHint')) $('uHint').textContent = 'هيترفع على المتجر بعد الموافقة';
  }

  /* ---------- حفظ اسم المطور على كل تطبيقاته ---------- */
  function saveName() {
    if (!U || busy) return;
    var nm = (($('d_name') && $('d_name').value) || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!nm) { say('d_msg', 'اكتب الاسم الأول', 'err'); return; }
    busy = true;
    bootFs().then(function () {
      return db().collection('devApps').where('devUid', '==', U.uid).get();
    }).then(function (qs) {
      var jobs = [], approved = 0;
      qs.forEach(function (d) {
        var v = d.data() || {};
        if (v.status === 'approved') approved++;
        jobs.push(d.ref.update({ devName: nm }));
      });
      if (!jobs.length) throw new Error('مفيش تطبيقات ليك لسه — الاسم هيتحفظ مع أول تطبيق');
      return Promise.all(jobs).then(function () { return approved; });
    }).then(function (approved) {
      busy = false;
      if ($('f_dev')) $('f_dev').value = nm;
      say('d_msg', approved
        ? 'الاسم اتحفظ على ' + approved + ' تطبيق منشور. هيظهر في المتجر بعد ما الإدارة تحدّث الصفحة.'
        : 'الاسم اتحفظ، وهيبقى على تطبيقاتك الجديدة.', 'ok');
    }, function (e) {
      busy = false;
      say('d_msg', (e && (e.message || e.code)) || 'تعذّر الحفظ', 'err');
    });
  }

  /* ---------- مسح طلب ---------- */
  function delApp(id) {
    if (!U || busy) return;
    if (!confirm('متأكد إنك عايز تمسح الطلب؟')) return;
    busy = true;
    var ref = db().collection('devApps').doc(id);
    ref.get().then(function (d) {
      if (!d.exists) throw new Error('الطلب مش موجود');
      if (d.data().devUid !== U.uid) throw new Error('الطلب ده مش بتاعك');
      if (d.data().status === 'approved') throw new Error('التطبيق اتنشر خلاص، مش هينفع يتمسح');
      return ref.collection('chunks').get().then(function (cs) {
        var jobs = [];
        cs.forEach(function (c) { jobs.push(c.ref.delete()); });
        return Promise.all(jobs);
      }).then(function () { return ref.delete(); });
    }).then(function () {
      busy = false; loadMine();
    }, function (e) {
      busy = false; alert((e && (e.message || e.code)) || 'تعذّر المسح');
    });
  }

  /* ---------- الإرسال ---------- */
  function validate(name, cat, desc, apk, link) {
    if (!name || name.length < 2) return 'اكتب اسم التطبيق';
    if (!cat) return 'اختار التصنيف';
    if (!desc || desc.length < 20) return 'الوصف لازم يكون 20 حرف على الأقل';
    if (!apk && !link) return 'اختار ملف APK أو حط رابط تحميل مباشر';
    if (apk && apk.size > MAX_BYTES) return 'حجم الملف أكبر من 1 جيجا — استخدم رابط تحميل مباشر بدل الملف';
    if (link && !/^https?:\/\/\S+$/i.test(link)) return 'الرابط لازم يبدأ بـ http أو https';
    return '';
  }

  function setBusy(on) {
    busy = on;
    var b = $('send');
    if (b) { b.disabled = on; b.classList.toggle('busy', on); }
  }

  function send() {
    if (busy || !U) return;
    var name = ($('f_name').value || '').trim().replace(/\s+/g, ' ');
    var cat = $('f_cat').value || '';
    var ver = ($('f_ver').value || '').trim();
    var desc = ($('f_desc').value || '').trim();
    var devName = (($('f_dev') && $('f_dev').value) || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    var whatsNew = (($('f_new') && $('f_new').value) || '').trim().slice(0, 600);
    var yt = ($('f_yt').value || '').trim();
    var link = ($('f_link').value || '').trim();
    var bad = validate(name, cat, desc, apkFile, link);
    if (bad) { say('fmsg', bad, 'err'); return; }

    setBusy(true);
    $('bar').classList.add('on');
    $('barI').style.width = '2%';
    say('fmsg', 'جاري تجهيز الطلب…', 'info');

    var ref, id, apkUrl = link, apkSize = apkFile ? apkFile.size : 0;

    bootFs().then(function () {
      if (!apkFile) return null;
      return U.getIdToken().then(function (tk) {
        return uploadApk(apkFile, tk, function (p) {
          $('barI').style.width = (Math.round(p * 96) + 2) + '%';
          say('fmsg', 'جاري رفع الملف… ' + Math.round(p * 100) + '%', 'info');
        });
      }).then(function (r) { apkUrl = r.url; });
    }).then(function () {
      ref = db().collection('devApps').doc();
      id = ref.id;
      return ref.set({
        name: name, cat: cat, ver: ver, desc: desc,
        icon: iconData || '',
        shots: [],
        yt: yt,
        apkUrl: apkUrl, apkName: apkFile ? apkFile.name.slice(0, 120) : '', apkSize: apkSize,
        apkChunks: 0,
        devUid: U.uid, devEmail: U.email || '', devName: devName || U.displayName || '', whatsNew: whatsNew,
        status: 'pending', note: '', appId: '',
        ts: Date.now(), decidedAt: 0
      });
    }).then(function () {
      $('barI').style.width = '100%';
      say('fmsg', 'تم إرسال التطبيق للمراجعة. هيظهر في المتجر بعد موافقة الإدارة.', 'ok');
      try { startScan(id, apkUrl, name); } catch (e) {}
      resetForm();
      loadMine();
      setBusy(false);
      setTimeout(function () { $('bar').classList.remove('on'); $('barI').style.width = '0'; }, 2500);
    }, function (e) {
      setBusy(false);
      $('bar').classList.remove('on');
      try { console.error('dev submit', e); } catch (x) {}
      say('fmsg', errText(e), 'err');
    });
  }

  function resetForm() {
    ['f_name', 'f_ver', 'f_desc', 'f_yt', 'f_link', 'f_new'].forEach(function (i) { if ($(i)) $(i).value = ''; });
    iconData = ''; apkFile = null;
    var d1 = $('iconDrop'), d2 = $('apkDrop');
    if (d1) { d1.classList.remove('on'); $('iconPrev').innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="M21 15l-5-5L5 21"/></svg>'; }
    if (d2) d2.classList.remove('on');
    $('iconName').textContent = 'اختار صورة من جهازك';
    $('iconHint').textContent = 'PNG أو JPG · مربعة أفضل';
    $('apkName').textContent = 'اختار ملف APK من جهازك';
    $('apkHint').textContent = 'هيترفع على سيرفر المتجر بعد الموافقة';
    var c = $('descCnt'); if (c) c.textContent = '0 / 4000';
  }

  function fillCats() {
    var s = $('f_cat');
    if (s) s.innerHTML = CATS.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
  }

  /* تصنيفات المتجر ثابتة — بنستغنى عن تحميل data.json (78 كيلو) عشان السرعة */
  function loadCats() { fillCats(); }

  /* ---------- ربط العناصر ---------- */
  function wire() {
    $('signin').addEventListener('click', function () {
      var b = this;
      b.disabled = true;
      say('gateMsg', 'جاري تجهيز تسجيل الدخول…', 'info');
      bootSdk().then(function () {
        say('gateMsg', '', '');
        var provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        try { firebase.auth().languageCode = 'ar'; } catch (e) {}
        return firebase.auth().signInWithPopup(provider).then(function () { b.disabled = false; }, function (err) {
          b.disabled = false;
          var code = (err && err.code) || '';
          if (/popup-closed|cancelled-popup/.test(code)) return;
          say('gateMsg', 'تعذّر تسجيل الدخول: ' + (code ? code.replace('auth/', '') : 'جرّب تاني'), 'err');
        });
      }).catch(function () {
        b.disabled = false;
        say('gateMsg', 'تعذّر تحميل تسجيل الدخول، اتأكد من النت وجرّب تاني.', 'err');
      });
    });

    $('signout').addEventListener('click', function () {
      if (!AUTH_ON) { location.reload(); return; }
      firebase.auth().signOut().then(function () { location.reload(); });
    });

    $('f_icon').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (!/^image\//.test(f.type)) { say('fmsg', 'اختار صورة.', 'err'); return; }
      compressImage(f).then(function (d) {
        iconData = d;
        $('iconDrop').classList.add('on');
        $('iconPrev').innerHTML = '<img src="' + d + '" alt="">';
        $('iconName').textContent = f.name.slice(0, 40);
        $('iconHint').textContent = fsize(d.length * 0.75) + ' · اتضغطت جاهزة للرفع';
      }, function () { say('fmsg', 'مش قادر أقرأ الصورة، جرّب صورة تانية.', 'err'); });
    });

    $('f_apk').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (!/\.apk$/i.test(f.name)) { say('fmsg', 'الملف لازم يكون APK.', 'err'); apkFile = null; return; }
      if (f.size > MAX_BYTES) { say('fmsg', 'الملف أكبر من 1 جيجا.', 'err'); apkFile = null; return; }
      apkFile = f;
      $('apkDrop').classList.add('on');
      $('apkName').textContent = f.name.slice(0, 40);
      $('apkHint').textContent = fsize(f.size) + ' · جاهز للرفع';
      say('fmsg', '', '');
    });

    var d = $('f_desc');
    if (d) d.addEventListener('input', function () {
      var c = $('descCnt'); if (c) c.textContent = d.value.length + ' / 4000';
    });

    $('send').addEventListener('click', send);
    if ($('u_apk')) $('u_apk').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (!/\.apk$/i.test(f.name)) { say('u_msg', 'الملف لازم يكون APK.', 'err'); uApk = null; return; }
      if (f.size > MAX_BYTES) { say('u_msg', 'الملف أكبر من 1 جيجا.', 'err'); uApk = null; return; }
      uApk = f;
      if ($('uDrop')) $('uDrop').classList.add('on');
      if ($('uName')) $('uName').textContent = f.name.slice(0, 40);
      if ($('uHint')) $('uHint').textContent = fsize(f.size) + ' · جاهز للرفع';
      say('u_msg', '', '');
    });
    if ($('u_send')) $('u_send').addEventListener('click', sendUpdate);
    if ($('u_app')) $('u_app').addEventListener('change', updCur);
    if ($('d_save')) $('d_save').addEventListener('click', saveName);
    if ($('d_name')) $('d_name').addEventListener('input', function () { var c = $('d_cnt'); if (c) c.textContent = this.value.length + ' / 40'; });

    $('mine').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]');
      if (b) delApp(b.getAttribute('data-del'));
    });
  }

  /* ---------- بدء ---------- */
  function boot() {
    loadCats();
    wire();
    paintUser();
    /* المكتبات بتتحمّل بعد أول رسم، عشان الصفحة تبان فورًا */
    whenIdle(function () {
      bootSdk().then(function () {
        firebase.auth().onAuthStateChanged(function (u) {
          U = u || null;
          paintUser();
          if (U) { say('gateMsg', '', ''); loadMine(); }
        });
        firebase.auth().getRedirectResult().catch(function () {});
      }).catch(function () {
        say('gateMsg', 'مش قادر أحمّل تسجيل الدخول — اتأكد من النت وحدّث الصفحة.', 'err');
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
