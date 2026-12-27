const CACHE='trading-pro-v1-report-simplified-6';
const SHELL=['./index.html','./manifest.json','./icon.png','./icon512.png'];
const scope=self.registration.scope;
const entry=new URL('./index.html',scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(SHELL.map(path=>new Request(new URL(path,scope).href,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith('trading-pro-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||!req.url.startsWith(scope))return;
  e.respondWith((async()=>{
    const nav=req.mode==='navigate';
    try{
      const response=await fetch(req,nav?{cache:'no-store'}:{});
      if(response.ok){
        try{const cache=await caches.open(CACHE);await cache.put(nav?entry:req,response.clone());}catch(err){}
      }
      return response;
    }catch(err){
      const cache=await caches.open(CACHE);
      return (await cache.match(nav?entry:req))||Response.error();
    }
  })());
});
