const C='store-v4';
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
