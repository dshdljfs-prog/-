/* ============================================================================
   متجر بوده المكسيكي — تبويب «طلبات المطورين» في لوحة التحكم (js/dev-admin.js)
   ----------------------------------------------------------------------------
   بيعرض طلبات المطورين اللي جاية من صفحة dev.html (مجموعة devApps في Firestore).
   «انشر» = بيرفع ملف التطبيق والأيقونة على المستودع، وبيضيف التطبيق في data.json
   (يعني بيظهر للناس في المتجر). «رفض» = بيبعت للمطور سبب الرفض في لوحة المطورين.
   ========================================================================== */
(function () {
  'use strict';

  var DB = null, PEND = [], DONE = [], LOADED = false, BUSY = false;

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

  /* ---------- قراءة الطلبات ---------- */
  function load() {
    if (!window.firebase || !firebase.firestore) return;
    db().collection('devApps').where('status', '==', 'pending').get().then(function (qs) {
      PEND = [];
      qs.forEach(function (d) { var v = d.data() || {}; v.id = d.id; PEND.push(v); });
      PEND.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
      LOADED = true;
      var n = PEND.length;
      if (window.DEVPEND !== n) {
        window.DEVPEND = n;
        var A2 = api();
        if (A2 && A2.tabNow() !== 'dev') setTimeout(function () { try { A2.render() } catch (e) {} }, 0);
      }
      paint();
    }, function (e) {
      var box = document.getElementById('dv_list');
      if (box) box.innerHTML = '<div class="msg">تعذّر تحميل الطلبات: ' + esc((e && (e.code || e.message)) || '') + '</div>';
    });
    db().collection('devApps').where('status', 'in', ['approved', 'rejected']).limit(15).get().then(function (qs) {
      DONE = [];
      qs.forEach(function (d) { var v = d.data() || {}; v.id = d.id; DONE.push(v); });
      DONE.sort(function (a, b) { return (b.decidedAt || b.ts || 0) - (a.decidedAt || a.ts || 0); });
      paint();
    }, function () {});
  }

  function card(a, live) {
    var meta = [
      a.cat || '—',
      a.ver ? 'إصدار ' + a.ver : '',
      a.apkSize ? fsize(a.apkSize) : '',
      a.ts ? when(a.ts) : ''
    ].filter(Boolean).join(' · ');
    var who = (a.devName ? a.devName + ' · ' : '') + (a.devEmail || 'مطور');
    var desc = String(a.desc || '');
    var head = '<div style="display:flex;gap:12px;align-items:flex-start">' +
      (a.icon ? '<img src="' + esc(a.icon) + '" alt="" style="width:56px;height:56px;border-radius:14px;object-fit:cover;flex:none">' : '') +
      '<div style="min-width:0;flex:1"><b style="display:block">' + esc(a.name) + '</b>' +
      '<small style="color:var(--mut);display:block;font-size:.78rem">' + esc(meta) + '</small>' +
      '<small dir="ltr" style="color:var(--mut);display:block;font-size:.76rem;word-break:break-all">' + esc(who) + '</small></div></div>';
    var body = '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:.84rem;color:var(--mut)">الوصف (' + desc.length + ' حرف)</summary>' +
      '<div style="white-space:pre-wrap;font-size:.86rem;margin-top:6px;max-height:220px;overflow:auto">' + esc(desc) + '</div></details>';
    var acts = '';
    if (live) {
      acts = '<div class="act" style="margin-top:10px;flex-wrap:wrap">' +
        '<button class="btn" style="padding:7px 14px" data-dv-ok="' + esc(a.id) + '">' + ico('check') + ' موافق وانشر في المتجر</button>' +
        '<button class="btn dg" style="padding:7px 14px" data-dv-no="' + esc(a.id) + '">' + ico('x') + ' رفض</button>' +
        '</div>';
    } else {
      acts = '<small style="color:var(--mut);display:block;margin-top:6px">' +
        (a.status === 'approved' ? 'اتنشر · ' : 'مرفوض · ') + esc(when(a.decidedAt || 0)) +
        (a.note ? ' · ' + esc(a.note) : '') + '</small>';
    }
    return '<div style="border-top:1px solid var(--bd);padding-top:12px;margin-top:12px">' + head + body + acts + '</div>';
  }

  function paint() {
    var box = document.getElementById('dv_list');
    if (!box) return;
    var h = '';
    if (!LOADED) h = '<div class="empty">جاري التحميل…</div>';
    else if (!PEND.length) h = '<div class="empty">مفيش طلبات مستنية موافقة دلوقتي.</div>';
    else h = PEND.map(function (a) { return card(a, true); }).join('');
    var d = document.getElementById('dv_done');
    if (d) d.innerHTML = DONE.length ? DONE.map(function (a) { return card(a, false); }).join('') : '<div class="empty">لسه مفيش طلبات اتحسمت.</div>';
    box.innerHTML = h;
    var c = document.getElementById('dv_n');
    if (c) c.textContent = PEND.length;
  }

  /* ---------- الموافقة والنشر ---------- */
  function b64ToSize(s) { return Math.floor(s.length * 3 / 4); }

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

  function approve(id) {
    if (BUSY) return;
    var A = api(); if (!A || !A.need('pub')) return;
    var a = PEND.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    if (!confirm('هنشر «' + a.name + '» في المتجر ويظهر للناس. متأكد؟')) return;
    BUSY = true;
    msg('جاري نشر التطبيق… استنى شوية', 1);

    var url = a.apkUrl || '', iconPath = '', appId = '';
    var step = Promise.resolve();

    /* 1) ملف التطبيق */
    if (a.apkChunks > 0) {
      step = step.then(function () {
        msg('بنزّل ملف التطبيق من الطلب…', 1);
        return chunksB64(id, a.apkChunks);
      }).then(function (b64) {
        var path = 'uploads/dev-' + id + '-' + safeName(a.name) + '.apk';
        msg('بنرفع ملف التطبيق على المتجر…', 1);
        return A.pubFile(path, b64, 'app from developer: ' + a.name).then(function () { url = path; });
      });
    }

    /* 2) الأيقونة */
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
        desc: a.desc || '', url: url, icon: iconPath,
        shots: (a.shots || []).slice(0, 6), yt: a.yt || '',
        date: Date.now(), feat: false, rel: 0, dev: a.devEmail || ''
      };
      msg('بننشر التطبيق في المتجر…', 1);
      return A.commit(function () { A.st().apps.unshift(app); }).then(function (ok) {
        if (!ok) throw new Error('النشر في المتجر فشل — اتأكد إنك داخل بحساب المدير');
        return true;
      });
    });

    /* 4) تحديث حالة الطلب */
    step = step.then(function () {
      return db().collection('devApps').doc(id).update({
        status: 'approved', appId: appId, decidedAt: Date.now(), note: ''
      });
    }).then(function () {
      /* تنظيف أجزاء الملف بعد النشر */
      return db().collection('devApps').doc(id).collection('chunks').get().then(function (qs) {
        var jobs = []; qs.forEach(function (d) { jobs.push(d.ref.delete()); });
        return Promise.all(jobs);
      }).catch(function () {});
    }).then(function () {
      BUSY = false;
      msg('اتنشر «' + a.name + '» في المتجر ', 1);
      load();
    }, function (e) {
      BUSY = false;
      msg('تعذّر النشر: ' + ((e && (e.message || e.code)) || 'خطأ غير معروف'));
      load();
    });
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
    db().collection('devApps').doc(id).update({
      status: 'rejected', note: String(why || 'مطابقش شروط المتجر').slice(0, 300), decidedAt: Date.now()
    }).then(function () {
      BUSY = false; msg('اترفض الطلب', 1); load();
    }, function (e) {
      BUSY = false; msg('تعذّر الرفض: ' + ((e && (e.code || e.message)) || ''));
    });
  }

  /* ---------- الواجهة ---------- */
  function render() {
    setTimeout(load, 60);
    return '<div class="pn"><h3>' + ico('users') + ' طلبات المطورين (<span id="dv_n">' + (PEND.length || 0) + '</span>)</h3>' +
      '<small style="color:var(--mut);display:block;margin-bottom:10px">دي التطبيقات اللي المطورين رفعوها من صفحة المطورين. مفيش تطبيق بيظهر للناس غير لما تدوس «موافق وانشر».</small>' +
      '<div class="act" style="margin-bottom:6px;flex-wrap:wrap"><button class="btn ol" style="padding:6px 12px" data-dv-reload>' + ico('refresh') + ' تحديث الطلبات</button>' +
      '<a class="btn ol" style="padding:6px 12px;text-decoration:none" href="dev.html" target="_blank" rel="noopener">' + ico('link') + ' صفحة المطورين</a></div>' +
      '<div id="dv_list"><div class="empty">جاري التحميل…</div></div></div>' +
      '<div class="pn"><h3>' + ico('check') + ' طلبات اتحسمت</h3><div id="dv_done"><div class="empty">—</div></div></div>';
  }

  function click(d) {
    if (d.dvOk) { approve(d.dvOk); return true; }
    if (d.dvNo) { reject(d.dvNo); return true; }
    if (d.dvReload !== undefined) { LOADED = false; paint(); load(); return true; }
    return false;
  }

  window.BodaDevAdmin = { render: render, click: click, load: load, pendCount: function () { return PEND.length; } };
  /* تحديث عدد الطلبات أول ما اللوحة تفتح، عشان يبان على التبويب */
  setTimeout(function () {
    try {
      if (window.MSAuth && MSAuth.isAdmin && MSAuth.isAdmin() && window.firebase && firebase.firestore) load();
    } catch (e) {}
  }, 3000);
})();
