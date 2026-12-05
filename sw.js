const C="dva-v4";const CORE=["./","index.html","manifest.json","icon.svg","lessons.json","https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.hostname.endsWith("googleapis.com")&&u.pathname.startsWith("/youtube")||u.hostname==="api.anthropic.com")return;
 e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(r.ok&&(u.origin===location.origin||u.hostname.includes("cdnjs")||u.hostname.includes("fonts")))caches.open(C).then(c=>c.put(e.request,r.clone()));return r}).catch(()=>hit);return hit||net}))});
