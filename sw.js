const prefix='fish-hunt-2027-'+self.registration.scope+'-'
const cacheName=prefix+'faecc73df2b9146e3780a76f463b71197d299c1d'
const files=['./','index.html','game.js','world.js','transfer.js','expedition.js','fish.js','three.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','THREE-LICENSE.txt']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  return await cache.match(req,{ignoreSearch:true})||fetch(req)
 })())
})