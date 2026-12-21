/* ============================================================================
   MEXICAN STORE — App Check (reCAPTCHA Enterprise / Google Cloud Fraud Defense)
   ----------------------------------------------------------------------------
   بيفعّل التحقق من الطلبات قبل ما أي خدمة Firebase تشتغل (Firestore / Auth).
   المفتاح مربوط بمشروع boda-store ومصرّح له دومين dshdljfs-prog.github.io
   وكمان panda-kids-wear.pages.dev. الملف ما بيعملش أي حاجة لو Firebase مش موجود.
   ========================================================================== */
(function () {
  'use strict';
  var KEY = '6LeId00uAAAAAItXgVME5hu3vCrrIQKyqmgpf5gb';
  var tried = false;
  var waited = 0;
  var compatAsked = false;

  function loadCompat() {
    if (compatAsked) return;
    compatAsked = true;
    var v = (window.firebase && firebase.SDK_VERSION) || '10.12.2';
    var s = document.createElement('script');
    s.src = 'https://www.gstatic.com/firebasejs/' + v + '/firebase-app-check-compat.js';
    s.onload = function () { activate(); };
    s.onerror = function () { window.MS_APPCHECK_ERR = 'app-check-sdk-failed'; };
    document.head.appendChild(s);
  }

  function activate() {
    if (tried) return true;
    if (!window.firebase || !firebase.apps || !firebase.apps.length) return false;
    if (!firebase.appCheck) { loadCompat(); return true; }
    tried = true;
    try {
      var P = firebase.appCheck.RecaptchaEnterpriseProvider || firebase.appCheck.ReCaptchaEnterpriseProvider;
      if (!P) { window.MS_APPCHECK_ERR = 'no-enterprise-provider'; return true; }
      firebase.appCheck().activate(new P(KEY), true);
      window.MS_APPCHECK_ON = true;
    } catch (e) {
      window.MS_APPCHECK_ERR = (e && e.message) || String(e);
    }
    return true;
  }

  var t = setInterval(function () {
    waited += 200;
    if (activate() || waited > 20000) clearInterval(t);
  }, 200);
  document.addEventListener('DOMContentLoaded', activate);
  window.addEventListener('load', activate);
})();
