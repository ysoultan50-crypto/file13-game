// الجاني بينكم - service worker: network-first للشلّة، بدون تخزين أي بيانات لعب.
const CACHE="f13-shell-v11";
const SHELL=["./","index.html","style.css","gen.js","app.js","voice.js","chat.js","manifest.webmanifest","13-f13-icon-192.png","12-f13-icon-512.png","14-f13-touch-icon.png","16-f13-cover.jpg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{
  if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}
  return r
 }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||(e.request.mode==="navigate"?caches.match("./"):Response.error()))))
});
