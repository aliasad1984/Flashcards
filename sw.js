const C='fc-shell-v1'; // v2 worker: fresh-first card fetching
const SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const key=u=>new Request(u.origin+u.pathname);
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(u.origin!==location.origin) return;
  if(u.pathname.endsWith('.json')||e.request.mode==='navigate'){
    // Always ask GitHub for a fresh copy (a unique query skips the CDN cache); fall back to the saved copy offline.
    const fresh=u.pathname.endsWith('.json') ? fetch(u.origin+u.pathname+'?v='+Date.now(),{cache:'no-store'}) : fetch(e.request,{cache:'no-store'});
    e.respondWith(fresh.then(r=>{ if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(key(u),c));} return r; })
      .catch(()=>caches.match(key(u)).then(r=>r||caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const c=n.clone();caches.open(C).then(x=>x.put(e.request,c));return n;})));
});
