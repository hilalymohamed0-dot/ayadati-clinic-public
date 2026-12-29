const C='ayadati-shell-v1';
const SHELL=["./icon-192.png", "./manifest.json", "drugs.js", "extras.js?v=3", "https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap", "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js", "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js", "manifest.json", "pro.js?v=9", "sync.js?v=4", "./", "./index.html"];
const SKIP=['firestore.googleapis.com','identitytoolkit.googleapis.com','securetoken.googleapis.com','www.googleapis.com'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>{const x=new URL(u,location.href);return fetch(new Request(x.href,x.origin===location.origin?{}:{mode:'no-cors'})).then(r=>c.put(x.href,r)).catch(()=>{})}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||SKIP.includes(u.hostname)||!/^https?:$/.test(u.protocol))return;
  e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(async()=>
    (await caches.match(r))||(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await caches.match('./index.html'):Response.error())));
});
