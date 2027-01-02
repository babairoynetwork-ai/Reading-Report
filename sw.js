const C='rbt-v3.7.3',F=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    e.respondWith(
      caches.open(C).then(async cache=>{
        const cached=(await cache.match('./index.html',{ignoreSearch:true}))||(await cache.match('./',{ignoreSearch:true}));
        const net=fetch(req).then(res=>{if(res&&res.ok){cache.put('./index.html',res.clone());cache.put('./',res.clone())}return res}).catch(()=>null);
        if(cached){e.waitUntil(net);return cached}
        return (await net)||(await caches.match('./index.html',{ignoreSearch:true}))||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
      })
    );
    return;
  }
  e.respondWith(
    caches.open(C).then(async cache=>{
      const cached=await cache.match(req,{ignoreSearch:true});
      const net=fetch(req).then(res=>{if(res&&res.ok)cache.put(req,res.clone());return res}).catch(()=>null);
      if(cached){e.waitUntil(net);return cached}
      return (await net)||new Response('',{status:504});
    })
  );
});
