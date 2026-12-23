/* متجر بوده المكسيكي — service worker
   - كاش سريع للصفحة (زي الأول)
   - Web Push: بيستقبل الإشعارات والسيرفر بيبعتها حتى لو مفيش صفحة مفتوحة
*/
const C='store-v5';
const PUSH_API='https://boda-push.bod01276461885.workers.dev';
const VAPID='BAx0f2rywFvxLCrUejYVZ3kCy-hI_JQ1H3i7vSH9apy4smqbee4QIR1fQ2OnwGaKyzumz2uyjQsDGXqOqMi1p7A';

self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','icon-192.png']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skipWaiting')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{
  if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>{c.put(r,cp);if(/app\.js|index\.html/.test(u.pathname)){c.keys().then(ks=>ks.forEach(k=>{if(k.url!==r.url&&/app\.js|index\.html/.test(k.url))c.delete(k)}))}}).catch(()=>{})}
  return res;
 }).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./'):undefined))))
});

/* ---------- Web Push ---------- */
self.addEventListener('push',function(e){
 var d={};
 try{ d=e.data?e.data.json():{}; }catch(err){ try{ d={title:'متجر بوده المكسيكي',body:e.data?e.data.text():''}; }catch(e2){ d={}; } }
 var title=d.title||'متجر بوده المكسيكي';
 var opts={
  body:d.body||'',
  icon:'icon-192.png',
  badge:'icon-96.png',
  tag:d.tag||'ms-push',
  dir:'rtl',
  lang:'ar',
  renotify:true,
  data:{url:d.url||'./'}
 };
 e.waitUntil((function(){
  return self.registration.showNotification(title,opts).catch(function(){
   return self.registration.showNotification('متجر بوده المكسيكي',{body:title,icon:'icon-192.png',dir:'rtl',lang:'ar',data:opts.data});
  }).then(function(){
   if(!d.ack||!d.sid)return;
   return fetch(PUSH_API+'/ack',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sid:d.sid,title:title,ts:Date.now()})}).catch(function(){});
  });
 })());
});

self.addEventListener('notificationclick',function(e){
 e.notification.close();
 var url=(e.notification.data&&e.notification.data.url)||'./';
 try{ url=new URL(url,self.location.origin).href; }catch(err){ url=self.location.origin+'/'; }
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
  for(var i=0;i<list.length;i++){
   var c=list[i];
   if(c.url.indexOf(self.location.origin)===0){
    var p=c.focus();
    try{ if('navigate' in c&&c.url!==url)p=c.navigate(url).then(function(){return c.focus()}).catch(function(){return c}); }catch(err){}
    return p;
   }
  }
  if(clients.openWindow)return clients.openWindow(url);
 }));
});

/* المتصفح بيسحب الاشتراك أحيانًا (تحديث أو انتهاء) — بنعيد التسجيل لوحده */
self.addEventListener('pushsubscriptionchange',function(e){
 e.waitUntil((function(){
  var old=e.oldSubscription;
  function b64(s){var b=s.replace(/-/g,'+').replace(/_/g,'/');var p=b.length%4?'='.repeat(4-(b.length%4)):'';var r=atob(b+p);var o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o;}
  return self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)}).then(function(sub){
   var j=sub.toJSON();
   return fetch(PUSH_API+'/sub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint,keys:j.keys})});
  }).catch(function(){});
 })());
});
