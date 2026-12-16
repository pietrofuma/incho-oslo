const scope=self.registration.scope;
const prefix='incho-'+scope+'-';
const cacheName=prefix+'75d0b9e025345b6f';
const assets=["index.html","manifest.webmanifest","icon.png","small.png"];
const urls=assets.map(path=>new URL(path,scope).href);
const home=new URL('index.html',scope).href;

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>
    cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))));
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix) && key!==cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

// Never cache status, requests to the frame or any user photograph.
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  url.search='';
  const asset=url.href===scope ? home : url.href;
  if(!urls.includes(asset)) return;
  event.respondWith(caches.open(cacheName).then(async cache=>
    (await cache.match(asset)) || fetch(event.request)));
});