/* Fast offline-first service worker.
   App files are served instantly from the cache and refreshed in the background.
   Each deploy bumps the cache name below, so the new version is downloaded once and then used. */
const C="dva-v12";
const CORE=["./","index.html","manifest.json","icon.svg","lessons.json"];
const LIB="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>fetch(u,{cache:"reload"}).then(r=>r.ok&&c.put(u,r))))).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=="dva-lib").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 const same=u.origin===location.origin;
 if(same){const key=r.mode==="navigate"?"index.html":u.pathname.endsWith("/")?"./":r;
  e.respondWith(caches.open(C).then(c=>c.match(key,{ignoreSearch:true}).then(hit=>{const net=fetch(r).then(res=>{if(res.ok&&!u.pathname.endsWith("sw.js"))c.put(key,res.clone());return res}).catch(()=>hit);if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net})));return}
 if(u.hostname.includes("cdnjs")||u.hostname==="fonts.gstatic.com"||u.hostname==="fonts.googleapis.com"){
  e.respondWith(caches.open("dva-lib").then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}))))}});
