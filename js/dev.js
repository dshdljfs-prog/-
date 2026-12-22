/* ============================================================================
   متجر بوده المكسيكي — لوحة تحكم المطورين (js/dev.js)
   ----------------------------------------------------------------------------
   المطور بيسجل دخول بجوجل، يرفع تطبيقه (بيانات + أيقونة + ملف APK)، والطلب
   بيتخزن في Firestore في مجموعة devApps بحالة pending.
   التطبيق مايظهرش في المتجر غير لما صاحب المتجر يوافق من لوحة التحكم،
   وساعتها اللوحة بترفع الملفات على المستودع وتنشر data.json.
   ========================================================================== */
(function () {
  'use strict';

  var MAX_BYTES = 15 * 1024 * 1024;      /* أقصى حجم APK */
  var CHUNK = 480000;                     /* بايت في كل جزء (بيتحول base64 ~640 ألف حرف) */
  var ICON_MAX = 110000;                  /* أقصى حجم للأيقونة بعد الضغط (حرف base64) */

  var U = null, DB = null, CATS = ['تطبيقات', 'ألعاب', 'أدوات', 'شروحات', 'مدفوعة'];
  var iconData = '', apkFile = null, busy = false, unsub = null;

  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(id, txt, kind) {
    var e = $(id); if (!e) return;
    e.className = 'msg ' + (txt ? 'on ' : '') + (kind || '');
    e.textContent = txt || '';
  }
  function fsize(b) {
    if (!b) return '';
    var mb = b / 1048576;
    if (mb >= 1) return (Math.round(mb * 10) / 10) + ' ميجابايت';
    return Math.max(1, Math.round(b / 1024)) + ' كيلوبايت';
  }
  function when(ms) {
    try { return new Date(ms).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }
  function ready() { return window.firebase && firebase.auth && firebase.apps && firebase.apps.length; }
  function db() { if (!DB) DB = firebase.firestore(); return DB; }
  /* قاعدة البيانات بتتحمّل بعد تسجيل الدخول بلحظة — بنستنى بدل ما نرمي خطأ */
  function whenDb(cb, tries) {
    tries = tries || 0;
    if (window.firebase && firebase.firestore) { try { cb(db()); } catch (e) { say('fmsg', 'تعذّر تجهيز قاعدة البيانات: ' + (e.message || e), 'err'); } return; }
    if (tries > 60) { say('fmsg', 'قاعدة البيانات مش متاحة دلوقتي، حدّث الصفحة وجرّب تاني.', 'err'); return; }
    setTimeout(function () { whenDb(cb, tries + 1); }, 250);
  }

  /* ---------- الأيقونة: ضغطها قبل الرفع ---------- */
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

  function sliceB64(file, start, end) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(String(fr.result).split(',')[1] || ''); };
      fr.onerror = function () { rej(new Error('مش قادر أقرأ الملف')); };
      fr.readAsDataURL(file.slice(start, end));
    });
  }

  /* ---------- عرض الحالة ---------- */
  function paintUser() {
    var em = $('uem'), ph = $('uph');
    if (U) {
      em.textContent = (U.displayName ? U.displayName + ' · ' : '') + U.email;
      if (U.photoURL) ph.src = U.photoURL;
    }
    $('gate').classList.toggle('hide', !!U);
    $('app').classList.toggle('hide', !U);
  }

  function statusChip(st) {
    if (st === 'approved') return '<span class="chip a">منشور في المتجر</span>';
    if (st === 'rejected') return '<span class="chip r">مرفوض</span>';
    return '<span class="chip p">قيد المراجعة</span>';
  }

  function appLink(id) { return 'https://dshdljfs-prog.github.io/-/#app=' + encodeURIComponent(id); }

  function renderMine(list) {
    var box = $('mine');
    if (!list.length) { box.innerHTML = '<div class="empty">لسه مرفعتش تطبيق. ابدأ من الفورم فوق.</div>'; return; }
    box.innerHTML = list.map(function (a) {
      var meta = (a.cat || '') + (a.ver ? ' · إصدار ' + a.ver : '') + (a.apkSize ? ' · ' + fsize(a.apkSize) : '') + (a.ts ? ' · ' + when(a.ts) : '');
      var extra = '';
      if (a.status === 'approved' && a.appId) {
        extra = '<a class="btn ol sm" style="text-decoration:none;display:inline-block" href="' + appLink(a.appId) + '" target="_blank" rel="noopener">شوفه في المتجر</a>';
      } else if (a.status === 'rejected') {
        extra = '<div class="note" style="color:#fecaca">سبب الرفض: ' + esc(a.note || 'مفيش سبب مكتوب') + '</div>';
        extra += '<button class="btn ol sm" data-del="' + esc(a.id) + '">امسح الطلب</button>';
      } else {
        extra = '<button class="btn ol sm" data-del="' + esc(a.id) + '">إلغاء الطلب</button>';
      }
      return '<div class="app">' +
        (a.icon ? '<img src="' + esc(a.icon) + '" alt="">' : '<img alt="" src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\'/%3E">') +
        '<div class="t"><b>' + esc(a.name) + '</b><small>' + esc(meta) + '</small>' + statusChip(a.status) + extra + '</div></div>';
    }).join('');
  }

  function loadMine() {
    if (!U) return;
    whenDb(function (d) {
    d.collection('devApps').where('devUid', '==', U.uid).get().then(function (qs) {
      var out = [];
      qs.forEach(function (d) { var v = d.data() || {}; v.id = d.id; out.push(v); });
      out.sort(function (x, y) { return (y.ts || 0) - (x.ts || 0); });
      renderMine(out);
    }, function (e) {
      $('mine').innerHTML = '<div class="empty">تعذّر تحميل تطبيقاتك (' + esc(e && (e.code || e.message) || '') + ')</div>';
    });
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
    if (apk && apk.size > MAX_BYTES) return 'حجم الملف أكبر من 15 ميجا — اضغطه أو حط رابط تحميل بدل الملف';
    if (link && !/^https?:\/\/\S+$/i.test(link)) return 'الرابط لازم يبدأ بـ http أو https';
    return '';
  }

  function send() {
    if (busy || !U) return;
    var name = ($('f_name').value || '').trim().replace(/\s+/g, ' ');
    var cat = $('f_cat').value || '';
    var ver = ($('f_ver').value || '').trim();
    var desc = ($('f_desc').value || '').trim();
    var yt = ($('f_yt').value || '').trim();
    var link = ($('f_link').value || '').trim();
    var bad = validate(name, cat, desc, apkFile, link);
    if (bad) { say('fmsg', bad, 'err'); return; }

    busy = true;
    $('send').disabled = true;
    $('bar').classList.add('on');
    $('barI').style.width = '2%';
    say('fmsg', 'جاري تجهيز الطلب…', 'info');

    var ref = db().collection('devApps').doc();
    var id = ref.id;
    var total = apkFile ? Math.ceil(apkFile.size / CHUNK) : 0;

    var doc = {
      name: name, cat: cat, ver: ver, desc: desc,
      icon: iconData || '',
      shots: [],
      yt: yt,
      apkUrl: link, apkName: apkFile ? apkFile.name.slice(0, 120) : '', apkSize: apkFile ? apkFile.size : 0,
      apkChunks: total,
      devUid: U.uid, devEmail: U.email || '', devName: U.displayName || '',
      status: 'pending', note: '', appId: '',
      ts: Date.now(), decidedAt: 0
    };

    ref.set(doc).then(function () {
      if (!total) return null;
      var i = 0;
      function next() {
        if (i >= total) return null;
        var start = i * CHUNK, end = Math.min(apkFile.size, start + CHUNK);
        var idx = i;
        return sliceB64(apkFile, start, end).then(function (b64) {
          return ref.collection('chunks').doc(String(idx)).set({ i: idx, b64: b64 });
        }).then(function () {
          i++;
          var p = Math.round((i / total) * 96) + 2;
          $('barI').style.width = p + '%';
          say('fmsg', 'جاري رفع الملف… ' + Math.round((i / total) * 100) + '%', 'info');
          return next();
        });
      }
      return next();
    }).then(function () {
      $('barI').style.width = '100%';
      say('fmsg', 'تم إرسال التطبيق للمراجعة. هيظهر في المتجر بعد موافقة الإدارة.', 'ok');
      resetForm();
      loadMine();
      busy = false; $('send').disabled = false;
      setTimeout(function () { $('bar').classList.remove('on'); $('barI').style.width = '0'; }, 2500);
    }, function (e) {
      busy = false; $('send').disabled = false;
      $('bar').classList.remove('on');
      var code = (e && (e.code || e.message)) || '';
      say('fmsg', /permission|insufficient/i.test(code)
        ? 'الرفع اترفض من السيرفر. اتأكد إنك مسجل دخول وحاول تاني.'
        : 'تعذّر إرسال الطلب: ' + code, 'err');
    });
  }

  function resetForm() {
    ['f_name', 'f_ver', 'f_desc', 'f_yt', 'f_link'].forEach(function (i) { $(i).value = ''; });
    iconData = ''; apkFile = null;
    $('ipv').src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";
    $('ipvTxt').innerHTML = '<b>اختار صورة</b> من جهازك';
    $('apkTxt').innerHTML = '<b>اختار ملف APK</b> من جهازك (لحد 15 ميجا)';
  }

  function fillCats() {
    var s = $('f_cat');
    s.innerHTML = CATS.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
  }

  function loadCats() {
    fetch('data.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var c = d && d.cfg && d.cfg.cats;
      if (c && c.length) { CATS = c.filter(function (x) { return x !== 'مدفوعة'; }); }
      fillCats();
    }).catch(function () { fillCats(); });
  }

  /* ---------- ربط العناصر ---------- */
  function wire() {
    $('signin').addEventListener('click', function () {
      if (window.MSAuth && MSAuth.signIn) MSAuth.signIn();
      else say('gateMsg', 'تسجيل الدخول مش متاح دلوقتي، جرّب تحديث الصفحة.', 'err');
    });
    $('signout').addEventListener('click', function () {
      if (window.MSAuth && MSAuth.signOut) { MSAuth.signOut(); return; }
      firebase.auth().signOut().then(function () { location.reload(); });
    });
    $('f_icon').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (!/^image\//.test(f.type)) { say('fmsg', 'اختار صورة.', 'err'); return; }
      compressImage(f).then(function (d) {
        iconData = d;
        $('ipv').src = d;
        $('ipvTxt').innerHTML = '<b>' + esc(f.name.slice(0, 40)) + '</b><br>' + fsize(d.length * 0.75);
      }, function () { say('fmsg', 'مش قادر أقرأ الصورة، جرّب صورة تانية.', 'err'); });
    });
    $('f_apk').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (!/\.apk$/i.test(f.name)) { say('fmsg', 'الملف لازم يكون APK.', 'err'); apkFile = null; return; }
      if (f.size > MAX_BYTES) { say('fmsg', 'الملف أكبر من 15 ميجا.', 'err'); apkFile = null; $('apkTxt').innerHTML = '<b>اختار ملف APK</b>'; return; }
      apkFile = f;
      $('apkTxt').innerHTML = '<b>' + esc(f.name.slice(0, 40)) + '</b><br>' + fsize(f.size);
      say('fmsg', '', '');
    });
    $('send').addEventListener('click', send);
    $('mine').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]');
      if (b) delApp(b.getAttribute('data-del'));
    });
  }

  /* ---------- بدء ---------- */
  function boot() {
    if (!window.MS_FIREBASE_CONFIG || !window.MS_FIREBASE_CONFIG.apiKey) {
      say('gateMsg', 'تسجيل الدخول مش متظبط على الصفحة دي.', 'err');
      return;
    }
    var t0 = Date.now(), iv = setInterval(function () {
      if (ready()) {
        clearInterval(iv);
        loadCats();
        wire();
        unsub = firebase.auth().onAuthStateChanged(function (u) {
          U = u || null;
          paintUser();
          if (U) { loadMine(); $('gateMsg').textContent = ''; }
        });
        firebase.auth().getRedirectResult().catch(function () {});
      } else if (Date.now() - t0 > 20000) {
        clearInterval(iv);
        say('gateMsg', 'تعذّر تحميل تسجيل الدخول. حدّث الصفحة وجرّب تاني.', 'err');
      }
    }, 250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
