// Gør appen til noget, der kan ligge på hjemmeskærmen og åbne uden net. Nyeste udgave hentes altid først; det gemte bruges kun, når nettet er væk.
// Det, holdet retter, går aldrig gennem her: api.php og drift.json hentes altid direkte.
const V='hr-app-1',FILER=['./','besked.css','besked.js','app.webmanifest','ikon-192.png','../tid.js','../img/logo-hvid.svg','../skrift/archivo-normal.woff2','../skrift/archivo-italic.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILER)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hr-app-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('api.php')||u.pathname.endsWith('drift.json')||e.request.destination==='iframe')return;
 const gemt=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()));
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&FILER.some(f=>new URL(f,self.registration.scope).pathname===u.pathname)){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(gemt))});
