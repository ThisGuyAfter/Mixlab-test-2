const CACHE='mixlab-v5-6-rhyme-engine-2';
const APP_ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./mixlab-mark.svg','./rhyme-engine.js','./rhyme-worker.js'];

self.addEventListener('install',event=>event.waitUntil(
 caches.open(CACHE).then(cache=>cache.addAll(APP_ASSETS)).then(()=>self.skipWaiting())
));

self.addEventListener('activate',event=>event.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('mixlab-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())
));

self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cached=await caches.match(event.request);
  if(cached)return cached;
  try{
   const response=await fetch(event.request);
   if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)).catch(()=>{}));}
   return response;
  }catch(error){
   if(event.request.mode==='navigate'||url.pathname.endsWith('/index.html')){
    const shell=await caches.match('./index.html');if(shell)return shell;
   }
   return new Response('This MixLab resource is not available offline yet.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
  }
 })());
});
