// 讓 App 離線可用：先用快取，背景檢查新版
const C='engapp-v1',HOME=new URL('./',self.location).href,FILES=['./','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const page=e.request.mode==='navigate',key=page?HOME:e.request;
 e.respondWith(caches.open(C).then(async c=>{const old=await c.match(key);
  const net=fetch(page?HOME:e.request,{cache:'no-cache'}).then(async r=>{if(r.ok&&(page||FILES.some(f=>u.pathname.endsWith(f)))){if(page&&old){const[a,b]=await Promise.all([old.clone().text(),r.clone().text()]);if(a!==b){await c.put(key,r.clone());for(const w of await self.clients.matchAll())w.postMessage('new')}}else await c.put(key,r.clone())}return r});
  if(old){e.waitUntil(net.catch(()=>{}));return old}return net}))});
