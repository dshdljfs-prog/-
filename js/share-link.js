/* لينك المشاركة: صفحة التطبيق الثابتة app/<id>/ بدل #app=<id>
   عشان واتساب / تلجرام / فيسبوك يطلّعوا كارت معاينة (صورة + اسم + اسم المطور).
   الملف ده بيتحمّل بعد app.js فبيستبدل الدالة القديمة. */
function siteBase(){var p=location.pathname.replace(/[^\/]*$/,'');return location.origin+p}
function appURL(i){return siteBase()+'app/'+encodeURIComponent(i)+'/'}
