const version="business-2e7a1fbc7cab050b", files=["/business/app.js","/business/app.webmanifest","/business/cash.js","/business/icon-192.png","/business/icon-512.png","/business/install.js","/business/local.js","/business/network.js","/business/operations.js","/business/scanner.js","/business/storage.js","/business/style.css","/index.html","/business/zxing.js","/licenses.txt","/business/examples.js","/business/views.js"];
const base=new URL(self.registration.scope);
const prefix='pop-business:'+base.pathname+':';
const cacheName=prefix+version;
const paths=files.map(file=>new URL(file.slice(1),base).pathname);
self.addEventListener('install',event=>{
    event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(paths.map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
    event.waitUntil((async()=>{
        for(const name of await caches.keys()){
            if(name.startsWith(prefix) && name!==cacheName) await caches.delete(name);
        }
        await self.clients.claim();
    })());
});
self.addEventListener('fetch',event=>{
    const url=new URL(event.request.url);
    if(url.origin!==self.location.origin || event.request.method!=='GET') return;
    const key=url.pathname===base.pathname?base.pathname+'index.html':url.pathname;
    if(paths.includes(key)) event.respondWith(caches.open(cacheName).then(async cache=>
        await cache.match(key) || fetch(event.request)));
});
