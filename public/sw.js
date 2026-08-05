const CACHE="nagoya-family-v11-live-updates";
const SCOPE_PATH=new URL(self.registration.scope).pathname.replace(/\/$/,"");
const scoped=path=>`${SCOPE_PATH}${path}`||"/";
const CORE=[scoped("/"),scoped("/manifest.webmanifest"),scoped("/images/day5/penguin_photo.jpg"),scoped("/images/legoland/summer_2026.webp"),scoped("/images/suzuka/circuit_challenger.jpg")];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||url.pathname.startsWith(scoped("/@vite"))||url.pathname.startsWith(scoped("/node_modules/")))return;
  if(url.pathname==="/api/weather"||url.pathname===scoped("/api/weather")){
    event.respondWith(fetch(event.request).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}
      return response;
    }).catch(()=>caches.match(event.request).then(cached=>cached||new Response(JSON.stringify({error:"weather-unavailable"}),{status:503,headers:{"content-type":"application/json;charset=utf-8"}}))));
    return;
  }
  if(event.request.mode==="navigate"){
    event.respondWith(fetch(event.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(scoped("/"),copy));return response}).catch(()=>caches.match(scoped("/"))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>{
    const network=fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return response});
    if(cached){event.waitUntil(network.catch(()=>{}));return cached}
    return network;
  }));
});
