const prefix='fish-hunt-2027-'+self.registration.scope+'-'
const cacheName=prefix+'8065d68ebd70ddf5f4ccb3edb216aad380811762'
const files=['./','index.html','game.js','reserve-life.js','menu-art.js','menus.js','aquatic.js','world.js','transfer.js','expedition.js','coast.js','reserve.js','terrain-pack.js','materials.js','foliage.js','fish.js','three.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','THREE-LICENSE.txt']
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
self.addEventListener('message',event=>{
 if(event.data==='APPLY_UPDATE')event.waitUntil(self.skipWaiting())
})