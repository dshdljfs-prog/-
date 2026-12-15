/* videos.js — قسم «الشروحات» في المتجر، بيتبني أوتوماتيك من مصفوفة videos في data.json */
(function () {
  var YT = 'https://youtu.be/', TH = 'https://i.ytimg.com/vi/';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(ms) {
    try { return new Date(ms).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return ''; }
  }
  function vidOf(v) {
    if (v.yid) return String(v.yid);
    var u = String(v.url || '');
    var m = u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }
  function card(v) {
    var id = vidOf(v);
    if (!id) return '';
    var t = v.title || v.t || 'شرح جديد';
    return '<a class="vcard" href="' + YT + esc(id) + '" target="_blank" rel="noopener">' +
      '<span class="vth" style="background-image:url(' + TH + esc(id) + '/hqdefault.jpg)"><i class="vplay"></i></span>' +
      '<span class="vt">' + esc(t) + '</span>' +
      (v.date ? '<span class="vd">' + esc(fmt(v.date)) + '</span>' : '') +
      '</a>';
  }
  function css() {
    if (document.getElementById('vcss')) return;
    var s = document.createElement('style');
    s.id = 'vcss';
    s.textContent =
      '.vsec{margin:18px 0}' +
      '.vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}' +
      '.vcard{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--bd);border-radius:16px;overflow:hidden;text-decoration:none;color:var(--tx);transition:transform .15s ease,box-shadow .15s ease}' +
      '.vcard:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(0,0,0,.18)}' +
      '.vth{position:relative;display:block;aspect-ratio:16/9;background:var(--soft) center/cover no-repeat}' +
      '.vplay{position:absolute;inset:0;margin:auto;width:54px;height:54px;border-radius:50%;background:rgba(0,0,0,.55);display:grid;place-items:center}' +
      '.vplay:after{content:"";border-style:solid;border-width:11px 0 11px 18px;border-color:transparent transparent transparent #fff;margin-left:5px}' +
      '.vt{padding:10px 12px 2px;font-weight:700;font-size:.95rem;line-height:1.5}' +
      '.vd{padding:0 12px 12px;color:var(--mut);font-size:.82rem}';
    document.head.appendChild(s);
  }
  function build(list) {
    var wrap = document.createElement('div');
    wrap.className = 'vsec';
    wrap.setAttribute('data-videos', '');
    wrap.innerHTML = '<div class="sec"><h2>الشروحات</h2><small style="color:var(--mut);font-size:.85rem">' +
      'شرح جديد كل يوم على القناة</small></div><div class="vgrid">' + list.map(card).join('') + '</div>';
    return wrap;
  }
  var fb = null, fetching = false;
  function inject() {
    var main = document.getElementById('main');
    if (!main || main.querySelector('[data-videos]')) return;
    if (!main.querySelector('[data-appssec]')) return;
    if (main.querySelector('[data-showall]')) return;
    var list = (window.S && window.S.videos) || fb || [];
    if (!list.length) {
      if (!fetching && window.fetch) {
        fetching = true;
        fetch('data.json?t=' + Date.now(), { cache: 'no-store' })
          .then(function (r) { return r.json(); })
          .then(function (d) { fb = (d && d.videos) || []; fetching = false; inject(); })
          .catch(function () { fetching = false; });
      }
      return;
    }
    css();
    var sec = build(list);
    var anchor = main.querySelector('[data-appssec]');
    var g = anchor.nextElementSibling;
    if (g && g.classList && g.classList.contains('grid')) anchor = g;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else main.appendChild(sec);
  }
  function boot() {
    var main = document.getElementById('main');
    if (!main) { setTimeout(boot, 300); return; }
    inject();
    if (window.MutationObserver) {
      new MutationObserver(function () {
        if (!main.querySelector('[data-videos]')) inject();
      }).observe(main, { childList: true });
    }
    setTimeout(inject, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
