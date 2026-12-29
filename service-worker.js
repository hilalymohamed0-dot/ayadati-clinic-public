/* موظفو العيادة فقط: نخزن ملفات الواجهة المحددة، لا قاعدة البيانات أو الطلبات */
const CACHE='ayadati-shell-exam-r3.7';
const ROOT=new URL('./',self.location.href);
const CORE=['./','index.html','icon-192.png','icon-512.png','manifest.json','drugs.js?v=37','extras.js?v=37','pro.js?v=37','sync.js?v=37'];
const PATHS=new Set(CORE.map(k=>new URL(k,ROOT).href));
const LIBS=new Set(['app','auth','firestore'].map(k=>'https://www.gstatic.com/firebasejs/10.12.2/firebase-'+k+'-compat.js'));
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(CORE.map(path=>new Request(new URL(path,ROOT),{cache:'reload'})));await Promise.allSettled([...LIBS].map(async url=>{const res=await fetch(url,{mode:'no-cors'});if(res.ok||res.type==='opaque')await cache.put(url,res)}))})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();for(const k of keys)if(k!==CACHE&&/^(ayadati-shell-exam-r|ayadati-shell-v1$|ayadati-v1$)/.test(k))await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const url=req.url;if(!PATHS.has(url)&&!LIBS.has(url))return;event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const res=await fetch(req);if(res.ok||res.type==='opaque')await cache.put(req,res.clone()).catch(()=>{});return res}catch{return await cache.match(req)||Response.error()}})())});
