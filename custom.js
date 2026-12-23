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
  s.textContent='.msvc{text-decoration:none;color:inherit;transition:transform .15s}.msvc:hover{transform:translateY(-3px)}.msvc .th .pl{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.msvc .th .pl i{width:54px;height:54px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;font-size:1.15rem;font-style:normal}.msvc .th .msvth{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0b0b0b;z-index:0}.card.msvc .th{aspect-ratio:16/9;background:#0b0b0b}.card.msvc .th.noimg{background:linear-gradient(135deg,#ef4444,#b91c1c)}';
  document.head.appendChild(s);
 }
 function section(){
  var v=VIDS.slice().sort(function(a,b){return (b.date||0)-(a.date||0)});
  return '<div class="sch"><span class="secimg" style="background-image:linear-gradient(135deg,#ef4444,#b91c1c)">'+svg('flame')+'</span><h2>الشروحات</h2><small style="color:var(--mut)">('+v.length+')</small></div><div class="grid">'+v.map(function(x){
   var y=x.yid||yid(x.url);
   var src=x.thumb?x.thumb:('https://img.youtube.com/vi/'+y+'/oar2.jpg');
   var fb='https://img.youtube.com/vi/'+y+'/maxresdefault.jpg';
   return '<a class="card msvc" href="https://youtu.be/'+esc(y)+'" target="_blank" rel="noopener"><div class="th"><img class="msvth" src="'+esc(src)+'" data-fb="'+esc(fb)+'" alt="" loading="lazy" decoding="async"><span class="pl"><i>&#9654;</i></span><span class="pill">يوتيوب</span></div><div class="cb"><h3>'+esc(x.title||'')+'</h3><div class="meta"><span>'+svg('calendar',16)+' '+esc(fdate(x.date))+'</span></div><div class="act"><span class="btn w">شاهد على يوتيوب »</span></div></div></a>';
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
  var msvFix=function(im){
   if(!im)return;
   var w=im.naturalWidth,s=im.getAttribute('src')||'';
   if(w===0)return;
   if(w<300){
    if(s.indexOf('oar2')>-1){im.src=im.getAttribute('data-fb');return;}
    if(s.indexOf('maxresdefault')>-1){im.src=s.replace('maxresdefault','hqdefault');return;}
    im.style.display='none';im.parentNode.classList.add('noimg');return;
   }
   if(im.naturalHeight>im.naturalWidth)im.parentNode.classList.add('vert');
  };
  Array.prototype.forEach.call(wrap.querySelectorAll('.msvth'),function(im){
   im.addEventListener('load',function(){msvFix(im)});
   im.addEventListener('error',function(){msvFix(im)});
  });
  var msvSweep=setInterval(function(){
   if(!document.body.contains(wrap)){clearInterval(msvSweep);return;}
   Array.prototype.forEach.call(wrap.querySelectorAll('.msvth'),msvFix);
  },700);
  setTimeout(function(){clearInterval(msvSweep)},45000);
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


/* ============================================================================
   نظام التحديثات — قسم «التحديثات» + إشعارات المتصفح
   - القسم بيقرأ من data.json مفتاح upd: [{id,t,kind,appId,name,ver,old,icon}]
   - التسجيل تلقائي: أول ما المدير يحفظ من اللوحة، الكود بيقارن التطبيقات بالنسخة
     اللي في upsnap ويضيف سطر «تطبيق جديد» أو «تحديث إصدار» قبل النشر.
   - الإشعارات بقت Web Push حقيقي: بتوصل حتى لو الموقع مقفول، عن طريق
     service worker (sw.js) + سيرفر Cloudflare Worker (worker/push-worker.js).
     الكود اللي بيسجّل الزائر ويطلب الإشعارات في push.js.
   ========================================================================== */
(function(){
 if(window.__msUpd)return;window.__msUpd=1;
 var UPD=[],SNAP={},VER=0,LAST=0,LASTT=0,SEEN=0;
 try{SEEN=+(localStorage.getItem('msupd_seen')||0)}catch(e){}

 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function ic(n,k){var s=k||22;return '<svg class="ic" width="'+s+'" height="'+s+'" aria-hidden="true" focusable="false"><use href="#i-'+n+'"/></svg>'}
 function fdate(t){try{return new Date(t).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})}catch(e){return ''}}
 function toast(t,ok){var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:99999;background:'+(ok?'#16a34a':'#b91c1c')+';color:#fff;padding:10px 18px;border-radius:12px;font:600 14px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(function(){try{d.remove()}catch(e){}},4200)}
 function ago(t){
  if(!t)return '';
  var d=Date.now()-t;if(d<0)d=0;
  var m=Math.round(d/60000);
  if(m<2)return 'دلوقتي';
  if(m<60)return 'من '+m+' دقيقة';
  var h=Math.round(m/60);
  if(h<24)return 'من '+h+' ساعة';
  var dd=Math.round(h/24);
  if(dd===1)return 'امبارح';
  if(dd<30)return 'من '+dd+' يوم';
  return fdate(t);
 }
 function lab(u){
  if(u.kind==='new')return 'تطبيق جديد نزل على المتجر';
  var v=u.ver?('v'+u.ver):'';
  var o=u.old?(' — كان v'+u.old):'';
  return 'تحديث الإصدار '+(v||'')+o;
 }
 function newest(){var n=0;for(var i=0;i<UPD.length;i++){var t=UPD[i].t||0;if(t>n)n=t}return n}
 function unread(){var n=0;for(var i=0;i<UPD.length;i++){if((UPD[i].t||0)>SEEN)n++}return n}

 function load(cb){
  fetch('data.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
   UPD=Array.isArray(d&&d.upd)?d.upd.slice():[];
   SNAP=(d&&d.upsnap)||{};
   VER=(d&&d.ver)||0;
   cb&&cb();
  }).catch(function(){cb&&cb()});
 }

 /* ---- تسجيل التحديثات وقت الحفظ من اللوحة ---- */
 window.__msUpdDiff=function(d){
  try{
   if(!d||!Array.isArray(d.apps))return d;
   var snap=d.upsnap||{},list=Array.isArray(d.upd)?d.upd.slice():[],ch=false,now=Date.now();
   d.apps.forEach(function(a){
    if(!a||!a.id)return;
    var s=snap[a.id];
    if(!s){
     list.push({id:'u'+a.id,t:a.date||now,kind:'new',appId:a.id,name:a.name||'',ver:a.ver||'',icon:a.icon||''});
     snap[a.id]={ver:a.ver||'',name:a.name||''};ch=true;
    }else if(String(s.ver||'')!==String(a.ver||'')){
     list.push({id:'u'+a.id+'-'+now,t:now,kind:'upd',appId:a.id,name:a.name||'',ver:a.ver||'',old:s.ver||'',icon:a.icon||''});
     snap[a.id]={ver:a.ver||'',name:a.name||''};ch=true;
    }
   });
   if(ch){d.upd=list.slice(-200);d.upsnap=snap}
   else if(!d.upsnap){d.upsnap=snap}
   return d;
  }catch(e){return d}
 };

 /* ---- الإشعارات ---- */
 function notify(list){
  try{
   if(typeof Notification==='undefined'||Notification.permission!=='granted')return;
   var head=function(u){return u.kind==='new'?('تطبيق جديد: '+(u.name||'')):('تحديث: '+(u.name||''))};
   var body=function(u){return u.kind==='new'?'نزل على المتجر — افتح وشوف':lab(u)};
   list.slice(0,3).forEach(function(u){
    try{
     if(navigator.serviceWorker&&navigator.serviceWorker.ready){
      navigator.serviceWorker.ready.then(function(reg){try{reg.showNotification(head(u),{body:body(u),icon:'icon-192.png',badge:'icon-96.png',tag:'msu-'+(u.id||u.appId||''),dir:'rtl',lang:'ar'})}catch(e){}}).catch(function(){});
     }else{new Notification(head(u),{body:body(u),icon:'icon-192.png'})}
    }catch(e){}
   });
  }catch(e){}
 }
 function ask(){
  if(window.__msPush&&__msPush.supported&&__msPush.supported()){__msPush.enable().then(function(ok){if(ok)mount()});return}
  if(typeof Notification==='undefined'){toast('المتصفح ده مش بيدعم الإشعارات');return}
  if(Notification.permission==='granted'){toast('الإشعارات مفعّلة أصلًا ✓',1);return}
  if(Notification.permission==='denied'){toast('الإشعارات مقفولة من إعدادات المتصفح — افتح إعدادات الموقع وفعّلها');return}
  Notification.requestPermission().then(function(p){
   if(p==='granted'){
    toast('تم تفعيل الإشعارات ✓',1);
    notify([{kind:'new',name:'إشعارات المتجر',appId:'',t:Date.now()}]);
    mount();
   }else{toast('مفيش إشعارات من غير إذنك')}
  }).catch(function(){toast('المتصفح رفض طلب الإشعارات')});
 }

 /* ---- الرسم ---- */
 function style(){
  if(document.getElementById('msupdcss'))return;
  var s=document.createElement('style');s.id='msupdcss';
  s.textContent='.msu-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:8px}'+
   '.msu-it{display:flex;align-items:center;gap:10px;background:var(--soft);border:1px solid var(--bd);border-radius:14px;padding:10px;cursor:pointer;transition:.15s}'+
   '.msu-it:hover{border-color:rgba(37,99,235,.55)}'+
   '.msu-ic{width:44px;height:44px;border-radius:12px;background:var(--card);background-size:cover;background-position:center;display:grid;place-items:center;flex:none;overflow:hidden}'+
   '.msu-ic .ic{fill:var(--mut)}'+
   '.msu-tx{flex:1;min-width:0}.msu-tx b{display:block;font-size:.95rem;line-height:1.3}.msu-tx small{color:var(--mut);font-size:.76rem}'+
   '.msu-d{font-size:.72rem;color:var(--mut);white-space:nowrap}'+
   '.msu-n{background:#16a34a;color:#fff;font-size:.64rem;font-weight:800;padding:2px 7px;border-radius:99px;white-space:nowrap}'+
   '.msu-note{background:rgba(22,163,74,.12);border:1px solid rgba(22,163,74,.35);color:#22c55e;border-radius:12px;padding:8px 12px;font-size:.8rem;font-weight:700;margin-bottom:10px}'+
   '.msu-hint{display:flex;gap:6px;align-items:flex-start;color:var(--mut);font-size:.72rem;margin-top:10px;line-height:1.6}'+
   '.msu-hint .ic{flex:none;margin-top:2px}'+
   '.msu-bell{margin-inline-start:auto;font-size:.78rem;min-height:36px;padding:0 12px;display:inline-flex;align-items:center;gap:6px}'+
   '.msu-bell[disabled]{opacity:.75}';
  document.head.appendChild(s);
 }
 function row(u){
  var icn=u.icon?' style="background-image:url('+esc(u.icon)+')"':'';
  return '<div class="msu-it" data-app="'+esc(u.appId||'')+'" role="button" tabindex="0"><span class="msu-ic"'+icn+'>'+(u.icon?'':ic('apps'))+'</span><span class="msu-tx"><b>'+esc(u.name||'')+'</b><small>'+esc(lab(u))+'</small></span><span class="msu-d">'+esc(ago(u.t))+'</span>'+(u.t>SEEN?'<span class="msu-n">جديد</span>':'')+'</div>';
 }
 function section(){
  var l=UPD.slice().sort(function(a,b){return (b.t||0)-(a.t||0)}).slice(0,12);
  var n=unread();
  var on=(typeof Notification!=='undefined'&&Notification.permission==='granted');
  return '<div class="sch"><span class="secimg" style="background-image:linear-gradient(135deg,#2563eb,#1e3a8a)">'+ic('bell')+'</span><h2>التحديثات</h2><small style="color:var(--mut)">('+UPD.length+')</small>'+
   '<button class="btn ol msu-bell" data-msu-bell'+(on?' disabled':'')+'>'+ic(on?'check':'bell',16)+' '+(on?'الإشعارات مفعّلة':'فعّل الإشعارات')+'</button></div>'+
   (n?'<div class="msu-note">عندك '+n+' تحديث جديد من آخر زيارة</div>':'')+
   '<div class="msu-list">'+(l.length?l.map(row).join(''):'<div class="empty">مفيش تحديثات لسه</div>')+'</div>'+
   '<div class="msu-hint">'+ic('bell',15)+'<span>الإشعارات بتوصل على التليفون والكمبيوتر حتى لو الموقع مقفول، بعد ما تدوس «فعّل الإشعارات» وتوافق على إذن المتصفح. على الآيفون والآيباد لازم تضيف المتجر للشاشة الرئيسية الأول (زر المشاركة ← «إضافة إلى الشاشة الرئيسية») وتفتحه من الأيقونة. في المتصفحات اللي مش بتدعم إشعارات الويب، أو لو الإشعارات مقفولة من إعدادات المتصفح، هتلاقي التحديثات جوه الموقع بس.</span></div>';
 }
 function markSeen(){
  var nt=newest();
  if(nt>SEEN){try{localStorage.setItem('msupd_seen',String(nt))}catch(e){}}
 }
 function mount(){
  var main=document.getElementById('main');if(!main)return;
  var home=!!main.querySelector('.grid')&&!!main.querySelector('.chip.on[data-cat="الكل"]');
  var box=document.getElementById('msupd');
  if(!home||!UPD.length){if(box)box.remove();return}
  var sig=UPD.length+'|'+newest()+'|'+unread();
  if(box&&box.getAttribute('data-sig')===sig)return;
  if(box)box.remove();
  style();
  var w=document.createElement('div');w.id='msupd';w.className='sc';w.setAttribute('data-sig',sig);w.innerHTML=section();
  var vids=document.getElementById('msvids');
  if(vids&&vids.parentNode){vids.parentNode.insertBefore(w,vids.nextSibling)}
  else{var last=main.lastElementChild;if(last&&last.classList&&last.classList.contains('ad'))main.insertBefore(w,last);else main.appendChild(w)}
  markSeen();
 }
 function poll(){
  load(function(){
   if(LAST&&VER!==LAST){
    var fresh=UPD.filter(function(u){return (u.t||0)>LASTT});
    if(fresh.length)notify(fresh);
    mount();
   }
   LAST=VER;LASTT=newest();
  });
 }

 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-msu-bell]'):null;
  if(!b)return;e.preventDefault();ask();
 },true);

 load(function(){
  LAST=VER;LASTT=newest();mount();
  var main=document.getElementById('main');
  if(main)new MutationObserver(function(){mount()}).observe(main,{childList:true});
  setInterval(poll,180000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)poll()});
  window.addEventListener('focus',poll);
 });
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
      var _snap=Object.assign({},d.upsnap||{});
      try{if(window.__msUpdDiff)d=window.__msUpdDiff(d)}catch(e){}
      if((!Array.isArray(d.videos)||!d.videos.length)&&VIDS.length){d.videos=VIDS;o=Object.assign({},o,{body:JSON.stringify(Object.assign({},b,{content:JSON.stringify(d,null,1)}))})}
      var _res=of(u,o);
      try{
       var _hadSnap=Object.keys(_snap).length>0;
       if(_hadSnap&&_res&&_res.then)_res.then(function(r){
        try{
         if(!r||!r.ok||!window.__msPush||!_hadSnap)return;
         var ch=[];
         (d.apps||[]).forEach(function(a){
          if(!a||!a.id)return;
          var pv=_snap[a.id];
          if(!pv)ch.push({kind:'new',appId:a.id,name:a.name||'',ver:a.ver||''});
          else if(String(pv.ver||'')!==String(a.ver||''))ch.push({kind:'upd',appId:a.id,name:a.name||'',ver:a.ver||''});
         });
         if(ch.length)__msPush.publish(ch);
        }catch(e){}
       });
      }catch(e){}
      return _res;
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


/* ============================================================================
   المساعد البرمجي + نشر تطبيق من لينك APK  (لوحة التحكم بس — v17)
   - بيفتح من زرار جوه لوحة التحكم، ومش بيظهر ولا بيشتغل لغير المدير:
     كل طلب بيروح للبوابة بتوكن جلسة إداري قصير، والزائر بياخد 401.
   - الشات بيروح لـ /ai (عقل برمجي على السيرفر، المفتاح مش في المتصفح).
   - لو الرسالة فيها لينك APK: السيرفر بينزّل الملف بنفسه (مش من نت موبايلك)،
     بيتأكد إنه APK حقيقي، بيقرا الاسم والإصدار والأيقونة من جوه الملف،
     وبعد ما تأكد بينشر الملف ويضيفه في المتجر.
   - عشان تمسح الإضافة: امسح البلوك ده من custom.js.
   ========================================================================== */
(function(){
 if(window.__msBot)return;window.__msBot=1;
 var API='https://boda-gateway.bod01276461885.workers.dev';
 var CH=[],TKC={t:null,exp:0},BUSY=false,CATS=[];
 var ERR={
  badlink:'اللينك مش مظبوط. ابعت لينك كامل بيبدأ بـ https://',
  badhost:'اللينك ده مش مسموح.',
  html:'اللينك ده صفحة ويب مش ملف APK مباشر. افتح صفحة التحميل، دوس تحميل، وابعتلي لينك الملف نفسه اللي بينتهي بـ .apk (لو اللينك محتاج تسجيل دخول جوجل مش هينفع).',
  notapk:'الملف اللي على اللينك ده مش APK (أو ناقص AndroidManifest).',
  big:'الملف كبير أوي. الحد الأقصى ٣٤ ميجا.',
  fetchfail:'مش قادر أوصل للينك من السيرفر.',
  read:'مقدرتش أقرا الملف من اللينك.',
  gh:'حصلت مشكلة في الرفع على المستودع.',
  nodata:'مش لاقي data.json في المستودع.',
  'no-ai':'عقل البرمجة مش متاح دلوقتي على السيرفر.',
  'ai-down':'السيرفر مش راضي يرد على المساعد دلوقتي. جرّب تاني بعد شوية.'
 };
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function ic(n,k){var s=k||20;return '<svg class="ic" width="'+s+'" height="'+s+'" aria-hidden="true" focusable="false"><use href="#i-'+n+'"/></svg>'}
 function fmt(n){var m=n/1048576;return (m>=1?m.toFixed(1):(n/1024).toFixed(0))+(m>=1?' ميجا':' كيلو')}
 function md(t){
  var s=esc(t);
  s=s.replace(/```[a-zA-Z0-9+#-]*\n?([\s\S]*?)```/g,function(m,c){return '<pre dir="ltr" style="background:#0f1115;border:1px solid var(--bd,#2a2a33);border-radius:10px;padding:10px;overflow:auto;font-size:.82rem;line-height:1.6;text-align:left;white-space:pre">'+c+'</pre>'});
  s=s.replace(/`([^`\n]+)`/g,'<code dir="ltr" style="background:#0f1115;border-radius:6px;padding:1px 5px;font-size:.85em">$1</code>');
  s=s.replace(/\n/g,'<br>');
  return s;
 }
 function token(){
  if(TKC.t&&Date.now()<TKC.exp)return Promise.resolve(TKC.t);
  var cu=window.firebase&&firebase.auth&&firebase.auth().currentUser;
  if(!cu)return Promise.reject(new Error('سجّل دخول المدير الأول'));
  return cu.getIdToken().then(function(t){
   return fetch(API+'/whoami',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+t},body:'{}'});
  }).then(function(r){return r.ok?r.json():null}).then(function(j){
   if(!j||!j.t)throw new Error('الجلسة مش مصرح لها — سجّل خروج ودخول تاني');
   TKC={t:j.t,exp:Date.now()+8*60*1000};return j.t;
  });
 }
 function post(path,body){
  return token().then(function(tk){
   return fetch(API+path,{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tk},body:JSON.stringify(body)});
  }).then(function(r){
   if(r.status===401)throw new Error('الجلسة انتهت — اقفل اللوحة وافتحها تاني');
   if(r.status===429)throw new Error('كترت الطلبات — استنى دقيقة وجرّب');
   return r.json();
  });
 }
 /* ---------- الواجهة ---------- */
 function style(){
  if(document.getElementById('msbcss'))return;
  var s=document.createElement('style');s.id='msbcss';
  s.textContent='#msbot{position:fixed;inset:0;z-index:99998;background:var(--bg,#0b0d0b);color:var(--tx,#f1f1f4);display:none;flex-direction:column;direction:rtl;font-family:inherit}'+
  '#msbot.on{display:flex}'+
  '#msb-m{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}'+
  '.msb-b{max-width:92%;padding:10px 13px;border-radius:14px;font-size:.95rem;line-height:1.9;white-space:normal;word-break:break-word}'+
  '.msb-u{align-self:flex-start;background:linear-gradient(135deg,#3b2a08,#b45309);color:#fff3d6}'+
  '.msb-a{align-self:flex-end;background:var(--card,#14161a);border:1px solid var(--bd,#2a2a33)}'+
  '.msb-card{align-self:flex-end;width:100%;background:var(--card,#14161a);border:1px solid var(--bd,#2a2a33);border-radius:16px;padding:12px}'+
  '.msb-in{display:flex;gap:8px;padding:10px;border-top:1px solid var(--bd,#2a2a33);background:var(--card,#14161a)}'+
  '.msb-in textarea{flex:1;resize:none;min-height:46px;max-height:140px;border-radius:12px;border:1px solid var(--bd,#2a2a33);background:var(--soft,#1f1f28);color:inherit;padding:10px;font:inherit}'+
  '.msb-h{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--bd,#2a2a33);background:var(--card,#14161a)}'+
  '.msb-f{display:grid;gap:8px;margin-top:8px}'+
  '.msb-f input,.msb-f select,.msb-f textarea{width:100%;border-radius:10px;border:1px solid var(--bd,#2a2a33);background:var(--soft,#1f1f28);color:inherit;padding:9px;font:inherit}'+
  '.msb-f label{font-size:.78rem;color:var(--mut,#a0a3b1)}'+
  '.msb-ic{width:56px;height:56px;border-radius:14px;background-size:cover;background-position:center;border:1px solid var(--bd,#2a2a33);flex:none}';
  document.head.appendChild(s);
 }
 function open(){
  style();
  var b=document.getElementById('msbot');
  if(!b){
   b=document.createElement('div');b.id='msbot';
   b.innerHTML='<div class="msb-h">'+ic('robot',22)+'<b style="flex:1">المساعد البرمجي</b><button class="btn ol" data-msb-clr style="min-height:34px;padding:0 12px;font-size:.78rem">مسح</button><button class="btn ol" data-msb-x style="min-height:34px;padding:0 12px">✕</button></div>'+
   '<div id="msb-m"></div>'+
   '<div class="msb-in"><textarea id="msb-t" rows="1" placeholder="اسأل في البرمجة… أو: نزّل التطبيق ده: https://example.com/app.apk"></textarea><button class="btn" data-msb-send style="min-width:70px">إرسال</button></div>';
   document.body.appendChild(b);
   b.addEventListener('click',function(e){
    if(e.target.closest('[data-msb-x]')){b.classList.remove('on');return}
    if(e.target.closest('[data-msb-clr]')){CH=[];paint();return}
    if(e.target.closest('[data-msb-send]')){send();return}
    var pub=e.target.closest('[data-msb-pub]');
    if(pub){doPublish(pub.getAttribute('data-msb-pub'));return}
    var can=e.target.closest('[data-msb-cancel]');
    if(can){var c=document.getElementById('msb-cur');if(c)c.remove();return}
   });
   b.querySelector('#msb-t').addEventListener('keydown',function(e){
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}
   });
  }
  b.classList.add('on');
  if(!CH.length)push('a','أهلاً 👋 أنا المساعد البرمجي بتاع المتجر. اسألني في أي كود: أندرويد، جافا، Sketchware، Python، JavaScript، Firebase، أو خطأ بيطلعلك.\n\nولو عندك تطبيق جاهز: اكتب «نزّل التطبيق ده:» وحط لينك APK مباشر، وأنا هنزّله على المتجر من السيرفر — مش هياخد من نت موبايلك.');
  paint();
  var t=b.querySelector('#msb-t');if(t)setTimeout(function(){try{t.focus()}catch(e){}},200);
 }
 function push(r,c){CH.push({role:r,content:c});paint()}
 function paint(){
  var m=document.getElementById('msb-m');if(!m)return;
  m.innerHTML=CH.map(function(x){
   return '<div class="msb-b '+(x.role==='user'?'msb-u':'msb-a')+'">'+md(x.content)+'</div>';
  }).join('')||'<div class="msb-b msb-a">جاهز.</div>';
  m.scrollTop=m.scrollHeight;
 }
 function note(txt){
  var m=document.getElementById('msb-m');if(!m)return;
  var d=document.createElement('div');d.className='msb-b msb-a';d.style.color='var(--mut,#a0a3b1)';d.textContent=txt;
  m.appendChild(d);m.scrollTop=m.scrollHeight;
 }
 function send(){
  var t=document.getElementById('msb-t');if(!t||BUSY)return;
  var txt=t.value.trim();if(!txt)return;
  t.value='';push('user',txt);
  var link=(txt.match(/https?:\/\/[^\s"'<>]+/i)||[])[0]||'';
  if(link&&/\.(apk|xapk|apks)(\?|$)/i.test(link)||(/نزّل|نزل|انشر|ضيف/i.test(txt)&&link)){
   inspect(link||txt);return;
  }
  if(/^نزّل|^نزل/i.test(txt)&&!link){push('a','ابعت اللينك مع الأمر: نزّل التطبيق ده: https://...');return}
  ask(txt);
 }
 function ask(txt){
  BUSY=true;note('بفكر…');
  post('/ai',{messages:CH.slice(-12)}).then(function(j){
   var m=document.getElementById('msb-m');
   var last=m&&m.lastElementChild;
   if(last&&last.textContent==='بفكر…')last.remove();
   if(j&&j.ok&&j.answer)push('a',j.answer);
   else push('a',ERR[(j&&j.err)||'ai-down']||'حصلت مشكلة. جرّب تاني.');
  }).catch(function(e){
   var m=document.getElementById('msb-m');var last=m&&m.lastElementChild;
   if(last&&last.textContent==='بفكر…')last.remove();
   push('a',(e&&e.message)||'حصلت مشكلة.');
  }).then(function(){BUSY=false});
 }
 /* ---------- نشر تطبيق من لينك ---------- */
 function cats(cb){
  if(CATS.length)return cb(CATS);
  fetch('data.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
   CATS=(d&&d.cfg&&d.cfg.cats)||[];cb(CATS);
  }).catch(function(){cb([])});
 }
 function inspect(link){
  BUSY=true;note('بنزّل الملف وبفحصه على السيرفر…');
  post('/apk',{url:link,dry:1}).then(function(j){
   BUSY=false;
   var m=document.getElementById('msb-m');var last=m&&m.lastElementChild;
   if(last&&/بنزّل الملف/.test(last.textContent))last.remove();
   if(!j||!j.ok){push('a',ERR[(j&&j.err)||'fetchfail']||'مش عارف أقرا الملف ده.');return}
   cats(function(list){
    var m2=document.getElementById('msb-m');
    var old=document.getElementById('msb-cur');if(old)old.remove();
    var d=document.createElement('div');d.className='msb-card';d.id='msb-cur';
    d.innerHTML='<div style="display:flex;gap:10px;align-items:center;margin-bottom:6px">'+
     (j.icon?'<span class="msb-ic" style="background-image:url('+esc(j.icon)+')"></span>':'<span class="msb-ic"></span>')+
     '<div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis">'+esc(j.name||'تطبيق')+'</b><small style="color:var(--mut,#a0a3b1)">'+fmt(j.size||0)+(j.ver?' · إصدار '+esc(j.ver):'')+(j.pkg?' · '+esc(j.pkg):'')+'</small></div></div>'+
     '<div class="msb-f"><label>اسم التطبيق في المتجر</label><input id="msb-n" value="'+esc(j.name||'')+'">'+
     '<label>الإصدار</label><input id="msb-v" value="'+esc(j.ver||'1.0')+'">'+
     '<label>التصنيف</label><select id="msb-c">'+list.map(function(c){return '<option'+(c==='تطبيقات'?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select>'+
     '<label>الوصف (اختياري — سيبته فاضي عشان مفيش وصف من عندي)</label><textarea id="msb-d" rows="3"></textarea></div>'+
     '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-msb-pub="'+esc(link)+'" style="flex:1">انشر على المتجر</button><button class="btn ol" data-msb-cancel>إلغاء</button></div>'+
     '<small style="display:block;margin-top:8px;color:var(--mut,#a0a3b1)">الملف هيتحمّل على السيرفر ويترفع على المستودع — مش هياخد من نت موبايلك.</small>';
    m2.appendChild(d);m2.scrollTop=m2.scrollHeight;
   });
  }).catch(function(e){
   BUSY=false;var m=document.getElementById('msb-m');var last=m&&m.lastElementChild;
   if(last&&/بنزّل الملف/.test(last.textContent))last.remove();
   push('a',(e&&e.message)||'حصلت مشكلة.');
  });
 }
 function doPublish(link){
  if(BUSY)return;BUSY=true;
  var name=(document.getElementById('msb-n')||{}).value||'';
  var ver=(document.getElementById('msb-v')||{}).value||'';
  var cat=(document.getElementById('msb-c')||{}).value||'';
  var desc=(document.getElementById('msb-d')||{}).value||'';
  note('برفع الملف وبضيفه في المتجر…');
  post('/apk',{url:link,name:name,ver:ver,cat:cat,desc:desc}).then(function(j){
   BUSY=false;var m=document.getElementById('msb-m');var last=m&&m.lastElementChild;
   if(last&&/برفع الملف/.test(last.textContent))last.remove();
   var c=document.getElementById('msb-cur');if(c)c.remove();
   if(!j||!j.ok){push('a',ERR[(j&&j.err)||'gh']||'النشر فشل.');return}
   push('a','تم النشر ✅\n«'+j.name+'» — '+fmt(j.size)+' · إصدار '+j.ver+'\nاللينك: '+(j.share||'')+'\nهيظهر في المتجر خلال دقيقة تقريبًا (بيتبني لوحده).');
  }).catch(function(e){
   BUSY=false;var m=document.getElementById('msb-m');var last=m&&m.lastElementChild;
   if(last&&/برفع الملف/.test(last.textContent))last.remove();
   push('a',(e&&e.message)||'حصلت مشكلة.');
  });
 }
 /* ---------- التركيب جوه لوحة التحكم ---------- */
 function mount(){
  var adm=document.getElementById('admin');
  if(!adm||adm.classList.contains('hidden'))return;
  var act=adm.querySelector('.zact');
  if(!act||act.querySelector('[data-msb-open]'))return;
  var b=document.createElement('button');
  b.className='btn';b.setAttribute('data-msb-open','1');
  b.innerHTML=ic('robot',16)+' المساعد البرمجي';
  b.addEventListener('click',function(e){e.preventDefault();open()});
  act.appendChild(b);
 }
 function boot(){
  var adm=document.getElementById('admin');
  if(adm)new MutationObserver(mount).observe(adm,{childList:true,attributes:true,attributeFilter:['class']});
  mount();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
