const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http')
const assert=require('node:assert/strict')
const server=http.createServer((req,res)=>{
 const name=req.url.slice(1)||'index.html'
 if(!/^[a-z0-9.-]+$/i.test(name)||!fs.existsSync(name)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',name.endsWith('.js')?'application/javascript':name.endsWith('.png')?'image/png':'text/html')
 fs.createReadStream(name).pipe(res)
})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+server.address().port+'/'
  const errors=[]
  async function profile(touch){
   const context=await browser.newContext({acceptDownloads:true,hasTouch:touch,isMobile:touch,viewport:{width:1024,height:768}})
   const page=await context.newPage()
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(url)
   await page.click('#continueGame')
   await page.waitForFunction(()=>document.querySelector('#clock').textContent)
   return page
  }
  const source=await profile(false)
  await source.evaluate(()=>{
   openTrip();document.querySelector('#tripFiles').click()
   saveCatchPhoto('sample')
   catches.push({name:fish[7].name,water:'Breakwater Beach',kg:1.2,cm:30,photoId:'sample',coins:21})
   selectItem('Bait',2)
   trips.garage.push(fleet[0].name);trips.kit.push('Field glasses');trips.harvests=trips.bucks=1;trips.bestRack=12
   trips.photos.push({name:'Magpie',photoId:'sample'})
   visited.add('South Camp')
   x=properties[0].a;z=properties[0].b;trips.prizes=5000;trips.land=[properties[0].id]
  })
  const download=source.waitForEvent('download')
  await source.click('#exportTrip')
  const buf=fs.readFileSync(await (await download).path())
  const data=JSON.parse(buf)
  assert.equal(data.pictures.length,2);assert.ok(data.pictures.every(v=>v?.startsWith('data:image/jpeg')))
  await source.context().close()
  const tablet=await profile(true)
  await tablet.tap('#worldsBtn');await tablet.getByText('My trip',{exact:true}).tap();await tablet.tap('#tripFiles')
  const put=buffer=>tablet.setInputFiles('#transfers input',{name:'trip.json',mimeType:'application/json',buffer})
  await put(Buffer.from('{}'))
  await tablet.waitForFunction(()=>document.querySelector('#transfers [role=status]').textContent.includes('Invalid'))
  assert.equal(await tablet.isVisible('#applyTrip'),false)
  await put(buf)
  await tablet.waitForSelector('#applyTrip',{state:'visible'})
  await Promise.all([tablet.waitForEvent('load'),tablet.tap('#applyTrip')])
  await tablet.waitForFunction(()=>document.querySelector('#clock').textContent)
  assert.deepEqual(await tablet.evaluate(()=>[ownsLand(properties[0]),x,z]),[true,-720,-700])
  assert.deepEqual(await tablet.evaluate(()=>[trips.kit[0],trips.bestRack,trips.bucks]),['Field glasses',12,1])
  assert.deepEqual(await tablet.evaluate(()=>[catches[0].name,catches[0].water]),['Yellowfin bream','Breakwater Beach'])
  const result=await tablet.evaluate(async()=>[catches.length,kit.selected.Bait,trips.garage.length,visited.has('South Camp'),(await photoStore(false,catches[0].photoId)).length,(await photoStore(false,trips.photos[0].photoId)).length])
  assert.deepEqual(result,[1,2,1,true,data.pictures[0].length,data.pictures[1].length])
  await tablet.setViewportSize({width:768,height:1024})
  await tablet.tap('#worldsBtn');await tablet.getByText('My trip',{exact:true}).tap();await tablet.tap('#tripFiles');await tablet.tap('#undoTrip')
  await Promise.all([tablet.waitForEvent('load'),tablet.tap('#applyTrip')])
  await tablet.waitForFunction(()=>document.querySelector('#clock').textContent)
  assert.deepEqual(await tablet.evaluate(()=>[catches.length,trips.garage.length,kit.selected.Bait]),[0,0,0])
  assert.deepEqual(errors,[])
  console.log('PASS desktop export, invalid file rejection, tablet touch restore, journal and wildlife JPEG transfer, garage, equipment and undo')
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
