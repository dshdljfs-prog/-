(function(){
 function adOpen(){try{var a=document.querySelector('[data-z-pg="advertise"]');if(a){a.click();return true}}catch(e){}return false}
 try{if(location.hash==='#advertise'){setTimeout(adOpen,700)}}catch(e){}
 try{window.addEventListener('hashchange',function(){try{if(location.hash==='#advertise')adOpen()}catch(e){}})}catch(e){}
 try{window.addEventListener('message',function(e){
   if(!e||e.data!=='adchat')return;
   try{if(e.source)e.source.postMessage('adchat-ok','*')}catch(x){}
   try{var c=document.querySelector('#zpg [data-z-pgx]');if(c)c.click()}catch(x){}
   try{var f=document.getElementById('fab');if(f)f.click()}catch(x){}
 })}catch(e){}
})();

/* ============================================================================
   الشروحات — فيديوهات يوتيوب (إضافة بوده المكسيكي)
   - قسم «الشروحات» في الصفحة الرئيسية: كرت لكل فيديو (صورة يوتيوب + العنوان + التاريخ)
     والضغط على الكرت بيفتح الفيديو على يوتيوب في تاب جديد.
   - في لوحة التحكم: تلصق لينك يوتيوب، العنوان والصورة بيتجابوا لوحدهم، وتضغط إضافة.
   - البيانات بتتخزن في data.json جوه المفتاح videos، والنشر بيمر على بوابة الموقع.
   - عشان تمسح الإضافة: امسح البلوك ده من custom.js (ومفتاح videos من data.json).
   ========================================================================== */
(function(){
 if(window.__msVid)return;window.__msVid=1;
 var API='https://boda-gateway.bod01276461885.workers.dev';
 var VIDS=[],TKC={t:null,exp:0},SIG='',BUSY=false;

 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function yid(u){var m=String(u||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/|v\/))([\w-]{11})/);return m?m[1]:''}
 function fdate(t){try{return new Date(t).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})}catch(e){return ''}}
 function svg(n,s){var k=s||24;return '<svg class="ic" width="'+k+'" height="'+k+'" aria-hidden="true" focusable="false"><use href="#i-'+n+'"/></svg>'}
 function toast(t,ok){var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:99999;background:'+(ok?'#16a34a':'#b91c1c')+';color:#fff;padding:10px 18px;border-radius:12px;font:600 14px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)';document.body.appendChild(d);setTimeout(function(){try{d.remove()}catch(e){}},3800)}

 /* ---- العنوان من يوتيوب من غير أي طلب خارجي: المشغّل المدمج بيبعت بيانات الفيديو ---- */
 function ytTitle(y,cb){
  var done=false,f=document.createElement('iframe');
  function fin(t){if(done)return;done=true;try{window.removeEventListener('message',on)}catch(e){}try{f.remove()}catch(e){}cb(t||'')}
  function on(e){try{var d=typeof e.data==='string'?JSON.parse(e.data):e.data;var t=d&&d.info&&d.info.videoData&&d.info.videoData.title;if(t)fin(t)}catch(x){}}
  window.addEventListener('message',on);
  f.src='https://www.youtube.com/embed/'+y+'?enablejsapi=1&rel=0';
  f.title='YouTube';
  f.style.cssText='position:fixed;width:320px;height:180px;left:0;top:0;border:0;opacity:0;pointer-events:none;z-index:-1';
  document.body.appendChild(f);
  setTimeout(function(){try{f.contentWindow.postMessage('{"event":"listening","id":"msvid","channel":"widget"}','*')}catch(e){}},2500);
  setTimeout(function(){fin('')},13000);
 }

 /* ---- قراءة البيانات ---- */
 function load(cb){
  fetch('data.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
   VIDS=Array.isArray(d&&d.videos)?d.videos:[];cb&&cb();
  }).catch(function(){cb&&cb()});
 }

 /* ---- القسم في الصفحة الرئيسية ---- */
 function style(){
  if(document.getElementById('msvidcss'))return;
  var s=document.createElement('style');s.id='msvidcss';
  s.textContent='.msvc{text-decoration:none;color:inherit;transition:transform .15s}.msvc:hover{transform:translateY(-3px)}.msvc .th .pl{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.msvc .th .pl i{width:54px;height:54px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;font-size:1.15rem;font-style:normal}';
  document.head.appendChild(s);
 }
 function section(){
  var v=VIDS.slice().sort(function(a,b){return (b.date||0)-(a.date||0)});
  return '<div class="sch"><span class="secimg" style="background-image:linear-gradient(135deg,#ef4444,#b91c1c)">'+svg('flame')+'</span><h2>الشروحات</h2><small style="color:var(--mut)">('+v.length+')</small></div><div class="grid">'+v.map(function(x){
   var y=x.yid||yid(x.url);
   return '<a class="card msvc" href="https://youtu.be/'+esc(y)+'" target="_blank" rel="noopener"><div class="th" style="background-image:url(https://img.youtube.com/vi/'+esc(y)+'/hqdefault.jpg)"><span class="pl"><i>&#9654;</i></span><span class="pill">يوتيوب</span></div><div class="cb"><h3>'+esc(x.title||'')+'</h3><div class="meta"><span>'+svg('calendar',16)+' '+esc(fdate(x.date))+'</span></div><div class="act"><span class="btn w">شاهد على يوتيوب »</span></div></div></a>';
  }).join('')+'</div>';
 }
 function paint(){
  var main=document.getElementById('main');if(!main)return;
  var home=!!main.querySelector('.grid')&&!!main.querySelector('.chip.on[data-cat="الكل"]');
  var sig=VIDS.map(function(v){return v.id}).join(',')+'|'+(home?1:0);
  if(sig===SIG&&document.getElementById('msvids'))return;
  var old=document.getElementById('msvids');if(old)old.remove();
  SIG=sig;
  if(!home||!VIDS.length)return;
  style();
  var wrap=document.createElement('div');wrap.id='msvids';wrap.className='sc';wrap.innerHTML=section();
  var last=main.lastElementChild;
  if(last&&last.classList&&last.classList.contains('ad'))main.insertBefore(wrap,last);else main.appendChild(wrap);
 }

 /* ---- النشر ---- */
 function token(){
  if(TKC.t&&Date.now()<TKC.exp)return Promise.resolve(TKC.t);
  var cu=window.firebase&&firebase.auth&&firebase.auth().currentUser;
  if(!cu)return Promise.reject(new Error('سجّل دخول المدير الأول'));
  return cu.getIdToken().then(function(t){
   return fetch(API+'/whoami',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+t},body:'{}'});
  }).then(function(r){return r.ok?r.json():null}).then(function(j){
   if(!j||!j.t)throw new Error('الجلسة مش مصرح لها بالنشر — سجّل خروج ودخول تاني');
   TKC={t:j.t,exp:Date.now()+8*60*1000};return j.t;
  });
 }
 function publish(list){
  return token().then(function(tk){
   return fetch('custom.js?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).catch(function(){return ''}).then(function(src){
    return fetch('data.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
    d.videos=list;
    if(src&&src.indexOf('__msVid')>-1){d.ed=d.ed||{};d.ed.js=src}
    return fetch(API+'/publish',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tk},body:JSON.stringify({path:'data.json',content:JSON.stringify(d,null,1),message:'videos: '+list.length})});
    });
   }).then(function(r){if(!r.ok)throw new Error('تعذّر النشر ('+r.status+')');return true});
  });
 }

 /* ---- لوحة التحكم ---- */
 function listHtml(){
  return '<div class="f" style="margin-top:10px">'+(VIDS.length?VIDS.map(function(v){
   return '<div class="it"><span>'+(v.yid?'<img src="https://img.youtube.com/vi/'+esc(v.yid)+'/default.jpg" alt="" style="width:64px;border-radius:8px;vertical-align:middle;margin-inline-end:8px">':'')+esc(v.title||'')+'<br><small style="color:var(--mut)">'+esc(fdate(v.date))+'</small></span><span class="act" style="display:flex;gap:6px"><a class="btn ol" href="https://youtu.be/'+esc(v.yid||yid(v.url))+'" target="_blank" rel="noopener">فتح</a><button class="btn dg" data-msv-del="'+esc(v.id)+'">حذف</button></span></div>';
  }).join(''):'<div class="empty">لا توجد شروحات بعد</div>')+'</div>';
 }
 function panel(){
  var adm=document.getElementById('admin');
  if(!adm||adm.classList.contains('hidden')||!adm.querySelector('.zh'))return;
  if(adm.querySelector('#msvpanel'))return;
  var zh=adm.querySelector('.zh');
  var d=document.createElement('div');d.id='msvpanel';d.className='pn';
  d.innerHTML='<h3>'+svg('link')+' الشروحات (يوتيوب)</h3><div class="f"><label>رابط الفيديو على يوتيوب</label><input id="msv_url" dir="ltr" placeholder="https://youtu.be/xxxxxxxxxxx"><label>العنوان (بيتعبى لوحده من يوتيوب — تقدر تعدله)</label><input id="msv_title" placeholder="عنوان الشرح"><button class="btn" data-msv-add>'+svg('plus')+' إضافة ونشر</button></div><small style="color:#22c55e">'+svg('check',16)+' الصورة والعنوان بيتجابوا من يوتيوب تلقائيًا</small><div id="msv_list">'+listHtml()+'</div>';
  zh.parentNode.insertBefore(d,zh.nextSibling);
  var u=d.querySelector('#msv_url'),t=d.querySelector('#msv_title');
  u.addEventListener('input',function(){
   var y=yid(u.value);if(!y)return;
   if(t.dataset.yid===y)return;t.dataset.yid=y;
   ytTitle(y,function(title){if(title&&!t.value.trim())t.value=title});
  });
  d.addEventListener('click',function(e){
   var add=e.target.closest&&e.target.closest('[data-msv-add]');
   var del=e.target.closest&&e.target.closest('[data-msv-del]');
   if(add){
    var y=yid(u.value);
    if(!y){toast('رابط يوتيوب غير صحيح');return}
    if(BUSY)return;BUSY=true;
    var title=t.value.trim();
    var go=function(tt){
     var item={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),yid:y,url:'https://youtu.be/'+y,title:String(tt||('شرح '+y)).trim(),date:Date.now()};
     var next=[item].concat(VIDS);
     publish(next).then(function(){
      VIDS=next;u.value='';t.value='';t.dataset.yid='';BUSY=false;
      var l=d.querySelector('#msv_list');if(l)l.innerHTML=listHtml();
      toast('تم نشر الشرح — ظهر في الموقع',1);SIG='';paint();
     }).catch(function(err){BUSY=false;toast(err&&err.message?err.message:'تعذّر النشر')});
    };
    if(title){go(title);return}
    toast('بجيب العنوان من يوتيوب...',1);
    ytTitle(y,function(tt){go(tt)});
    return;
   }
   if(del){
    if(BUSY)return;
    var id=del.getAttribute('data-msv-del');
    var it=VIDS.filter(function(v){return v.id===id})[0];
    if(!it)return;
    if(!confirm('حذف «'+it.title+'» من الشروحات؟'))return;
    BUSY=true;
    var next=VIDS.filter(function(v){return v.id!==id});
    publish(next).then(function(){
     VIDS=next;BUSY=false;
     var l=d.querySelector('#msv_list');if(l)l.innerHTML=listHtml();
     toast('تم الحذف',1);SIG='';paint();
    }).catch(function(err){BUSY=false;toast(err&&err.message?err.message:'تعذّر الحذف')});
   }
  });
 }

 /* ---- أيقونة يوتيوب الحقيقية في صف «تابعنا على» (svg مدمج، بنفس مقاس أيقونات واتساب وتليجرام وفيسبوك) ---- */
 (function(){
  var YT='<svg viewBox="0 0 24 24" style="width:100%;height:100%;display:block" aria-hidden="true" focusable="false"><rect x="1.1" y="6.1" width="21.8" height="11.8" rx="3.4" fill="#ff0000"/><path d="M10.2 9.3 16.2 12l-6 2.7z" fill="#fff"/></svg>';
  function isYT(u){return /youtube\.com\/@Boda_Mexican521/i.test(String(u||''))}
  function mark(el){
   if(!el||el.getAttribute('data-yti')==='1')return;
   el.setAttribute('data-yti','1');
   el.innerHTML=YT;
   el.style.background='#fff';
  }
  function fix(){
   try{
    [].forEach.call(document.querySelectorAll('a.ch'),function(a){if(isYT(a.getAttribute('href')))mark(a.querySelector('.chi'))});
    [].forEach.call(document.querySelectorAll('[data-cf="url"]'),function(i){if(!isYT(i.value))return;var r=i.parentNode,k=0;while(r&&r!==document.body&&k++<8){if(r.classList&&r.classList.contains('f')&&r.querySelector('.chi'))break;r=r.parentNode}if(r&&r.classList&&r.classList.contains('f'))mark(r.querySelector('.chi'))});
   }catch(e){}
  }
  window.__msYtFix=fix;
  fix();setTimeout(fix,1200);setTimeout(fix,3000);
 })();

 /* ---- إصلاح توكن النشر: دخول جوجل مبيجيبش توكن النشر لأن refreshAdmin بيقرأ إعداد مش موجود ---- */
 try{
  if(window.MSAuth&&MSAuth.refreshAdmin&&!MSAuth.__msFix){
   MSAuth.__msFix=1;
   MSAuth.refreshAdmin=function(){
    var cu=window.firebase&&firebase.auth&&firebase.auth().currentUser;
    if(!cu)return Promise.resolve(null);
    return cu.getIdToken().then(function(t){
     return fetch(API+'/whoami',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+t},body:'{}'});
    }).then(function(r){return r.ok?r.json():null}).then(function(j){
     if(j&&j.t&&window.__setAdmTok)window.__setAdmTok(j.t,j.p||{},j.u||'');
     return j;
    }).catch(function(){return null});
   };
  }
 }catch(e){}

 /* ---- شبكة أمان: لو حد حفظ من لوحة التحكم ونسخة الشروحات مش موجودة، منضيّعهاش ---- */
 (function(){
  var of=window.fetch.bind(window);
  window.fetch=function(u,o){
   try{
    var url=String((u&&u.url)||u);
    if(o&&String(o.method||'').toUpperCase()==='POST'&&url.indexOf('/publish')>-1&&typeof o.body==='string'){
     var b=JSON.parse(o.body);
     if(b&&b.path==='data.json'&&typeof b.content==='string'){
      var d=JSON.parse(b.content);
      if((!Array.isArray(d.videos)||!d.videos.length)&&VIDS.length){d.videos=VIDS;o=Object.assign({},o,{body:JSON.stringify(Object.assign({},b,{content:JSON.stringify(d,null,1)}))})}
     }else if(b&&b.path==='custom.js'&&typeof b.content==='string'&&b.content.indexOf('__msVid')<0){
      return of('custom.js?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).then(function(txt){
       if(txt&&txt.indexOf('__msVid')>-1)o=Object.assign({},o,{body:JSON.stringify(Object.assign({},b,{content:txt}))});
       return of(u,o);
      }).catch(function(){return of(u,o)});
     }
    }
   }catch(e){}
   return of(u,o);
  };
 })();

 /* ---- التشغيل ---- */
 function boot(){
  load(function(){
   paint();
   var main=document.getElementById('main');
   if(main)new MutationObserver(function(){paint();try{window.__msYtFix&&window.__msYtFix()}catch(e){}}).observe(main,{childList:true});
   var adm=document.getElementById('admin');
   if(adm)new MutationObserver(function(){panel();try{window.__msYtFix&&window.__msYtFix()}catch(e){}}).observe(adm,{childList:true,attributes:true,attributeFilter:['class']});
   panel();
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
