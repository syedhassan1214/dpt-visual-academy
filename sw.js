/* Network-first for the app itself so every visitor always gets the newest version; cache is only an offline fallback. */
const C="dva-v10";const CORE=["./","index.html","manifest.json","icon.svg","lessons.json","https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.hostname==="api.anthropic.com"||u.hostname.endsWith("googleapis.com")&&u.pathname.startsWith("/youtube")||u.hostname.includes("huggingface")||u.hostname.includes("mlc"))return;
 const same=u.origin===location.origin,app=same&&(r.mode==="navigate"||/\.(html|json|js)$/.test(u.pathname)||u.pathname.endsWith("/"));
 if(app){e.respondWith(fetch(r,{cache:"no-store"}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(h=>h||caches.match("index.html"))));return}
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&(same||u.hostname.includes("cdnjs")||u.hostname.includes("fonts")||u.hostname.includes("jsdelivr")))caches.open(C).then(c=>c.put(r,res.clone()));return res})))});
