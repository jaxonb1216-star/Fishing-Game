const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs')
let revision='initial'
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice('/Fishing-Game/'.length)||'index.html'
 if(!/^[a-z0-9.-]+$/i.test(name)||!fs.existsSync(name)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',name.endsWith('.js')?'application/javascript':name.endsWith('.png')?'image/png':name.endsWith('.webmanifest')?'application/manifest+json':'text/html')
 if(name==='sw.js'){res.end(fs.readFileSync(name,'utf8').replace('BUILD_VERSION',revision));return}
 fs.createReadStream(name).pipe(res)
})
;(async()=>{
 const browser=await chromium.launchPersistentContext('',{channel:'chrome',headless:true})
 try{
 let url='https://jaxonb1216-star.github.io/Fishing-Game/'
 if(!process.argv.includes('--live')){
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  url='http://127.0.0.1:'+server.address().port+'/Fishing-Game/'
 }
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e.message))
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,140))})
 const response=await page.goto(url)
 if(!response.ok())throw Error('HTTP '+response.status())
 await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('canvas')&&document.getElementById('clock').textContent.length>0,null,{timeout:20000})
 if(typeof await page.evaluate(()=>window.sculptFish?.name)!=='string')throw Error('Missing fish profiles')
 if(await page.locator('#bearingTape').count()!==1)throw Error('Missing compass update')
 if(await page.locator('#talkBtn').count()!==1)throw Error('Older deployment')
 await page.click('#continueGame')
 if(await page.textContent('#wallet')!=='$120')throw Error('Missing Free Roam dollar wallet')
 await page.click('#worldsBtn')
 await page.click('#updateGame')
 await page.getByText('You’re up to date.',{exact:true}).waitFor()
 if(!process.argv.includes('--live')){
  revision='updated'
  await page.click('#updateGame')
  await page.getByText('Save & update',{exact:true}).click()
  await page.waitForFunction(async()=> (await caches.keys()).some(k=>k.endsWith('-updated'))&&!document.querySelector('#updateGame')&&document.querySelector('#clock')?.textContent)
  console.log('PASS service worker upgrade and restart')
 }else await page.click('#resumePlay')
 await page.locator('#weather summary').click()
 await page.locator('#quality').selectOption('Medium')
 await page.locator('#weather summary').click()
 await page.click('#stowBtn')
 await page.click('#worldsBtn');await page.getByText('My trip',{exact:true}).click()
 await page.click('#saveNow')
 await page.click('#swapTrip')
 await page.waitForFunction(()=>document.querySelector('#wallet')?.textContent==='$250')
 const price=await page.evaluate(()=>fleet.map(vehiclePrice))
 if(price[0]!==1250||price[3]!==3900)throw Error('Missing career prices')
 await page.click('#worldsBtn');await page.getByText('My trip',{exact:true}).click()
 await page.click('#tripHome')
 await page.click('#swapTrip')
 await page.waitForFunction(()=>document.querySelector('#stowBtn')?.textContent==='Equip rod')
 await page.click('#stowBtn')
 console.log('PASS Career start and Free Roam save restore')
 const session=await page.context().newCDPSession(page)
 const result=await session.send('Page.getInstallabilityErrors')
 console.log('Installability',result)
 if(result.installabilityErrors.length)throw Error('Not installable')
 await page.evaluate(()=>sessionStorage.clear())
 await page.context().setOffline(true)
 await page.reload()
 await page.waitForFunction(()=>document.getElementById('clock').textContent.length>0)
 await page.waitForFunction(()=>['grass','road','bark','soil','plank'].every(k=>maps[k].image?.naturalWidth>0))
 console.log('PASS offline terrain textures')
 if(await page.locator('#quality').inputValue()!=='Medium')throw Error('Preset not saved')
 await page.click('#viewBtn')
 if(await page.getAttribute('#viewBtn','aria-checked')!=='true')throw Error('Offline input failed')
 console.log('PASS offline reload and third-person switch',url)
 }finally{await browser.close();server.close()}
})()
