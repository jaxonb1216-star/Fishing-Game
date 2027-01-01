'use strict'
// Portable single-mode saves. Journal pictures stay in IndexedDB outside the small save records.
let restoring=false
const restoreFields=['fh27-trip','fh27-kit','fh27']
function currentRecords(){
 saveTrip()
 return [JSON.parse(localStorage.getItem(slotKey(restoreFields[0]))),kit,catches]
}
async function exportTrip(){
 const records=currentRecords(),pictures=[]
 for(const entry of [...catches,...trips.photos]){
  const id=entry.photoId
  pictures.push(id?(photoCache.get(id)||await photoStore(false,id)||null):null)
 }
 return {format:'fish-hunt-2027',version:1,mode:activeSlot,created:new Date().toISOString(),records,pictures}
}
function validateTransfer(data){
 const check=ok=>{if(!ok)throw Error('Invalid or unsupported Fish Hunt save.')}
 check(data?.format==='fish-hunt-2027'&&data.version===1&&Array.isArray(data.records)&&data.records.length===3)
 check(['career','free'].includes(data.mode))
 if(data.mode!==activeSlot)throw Error('Switch to '+(data.mode==='career'?'Career':'Free Roam')+' before importing this file.')
 const [trip,gear,entries]=data.records
 check(trip?.version===2&&[trip.x,trip.z,trip.t,trip.pitch,trip.yaw,trip.volume].every(Number.isFinite))
 check(Math.max(Math.abs(trip.x),Math.abs(trip.z))<=reserveEdge&&trip.t>=0&&trip.t<1e10&&Math.abs(trip.pitch)<=2&&Math.abs(trip.yaw)<1e9)
 check(trip.volume>=0&&trip.volume<=1&&Number(trip.drag)>=1&&Number(trip.drag)<=10)
 check([trip.third,trip.stowed,trip.guideOn].every(v=>typeof v==='boolean'))
 check(Array.isArray(trip.visited)&&trip.visited.every(s=>destinations.some(d=>d[0]===s)))
 check(Array.isArray(gear?.owned)&&gear.owned.every(s=>Object.values(catalog).flat().some(item=>item.name===s)))
 if(gear.live!==undefined)check(['minnow','sardine'].every(k=>Number.isInteger(gear.live?.[k])&&gear.live[k]>=0&&gear.live[k]<=12))
 for(const [type,list] of Object.entries(catalog)){
  const n=type==='Hooks'&&gear.selected?.Hooks===undefined?0:gear.selected?.[type]
  check(Number.isInteger(n)&&list[n]&&(list[n].price===0||gear.owned.includes(list[n].name)))
 }
 const extra=expeditionData(trip.trips)
 check(extra.land==null||Array.isArray(extra.land)&&extra.land.length===new Set(extra.land).size&&extra.land.every(id=>properties.some(p=>p.id===id)))
 check(extra.offshoreDepth==null||Number.isFinite(extra.offshoreDepth)&&extra.offshoreDepth>=0&&extra.offshoreDepth<=oceanLimits.depth)
 check(Number.isInteger(extra.pitchSite)&&!!campPads[extra.pitchSite]&&Number.isFinite(extra.depth)&&extra.depth>=0&&extra.depth<=10)
 check([extra.meals,extra.cargo].every(n=>Number.isSafeInteger(n)&&n>=0&&n<1000000)&&Number.isFinite(extra.fedUntil))
 check(Number.isSafeInteger(extra.prizes)&&extra.prizes>=0&&extra.prizes<1e9)
 for(const e of [extra.event,extra.lastEvent])if(e!=null){
  check([0,1,2].includes(e.type)&&Array.isArray(e.scores)&&e.scores.length===4&&e.scores.every(n=>Number.isFinite(n)&&n>=0))
  if(e===extra.event)check(Number.isFinite(e.left)&&e.left>0&&e.left<=180&&Array.isArray(e.next)&&e.next.length===3&&e.next.every(Number.isFinite))
 }
 check(Array.isArray(extra.kit)&&extra.kit.every(name=>fieldKit.some(k=>k.name===name)))
 check(Number.isSafeInteger(extra.bucks)&&extra.bucks>=0&&extra.bucks<=extra.harvests&&[0,8,12].includes(extra.bestRack))
 check(Array.isArray(extra.garage)&&extra.garage.every(name=>fleet.some(v=>v.name===name)))
 check(Number.isSafeInteger(extra.harvests)&&extra.harvests>=0&&extra.harvests<1e7)
 check(Array.isArray(extra.photos)&&extra.photos.length<=challenges.length&&extra.photos.every(p=>p&&challenges.includes(p.name)))
 check(Array.isArray(entries)&&Array.isArray(data.pictures)&&entries.length+extra.photos.length===data.pictures.length)
 entries.forEach((c,i)=>{
  check(c&&fish.some(f=>f.name===c.name)&&Number.isFinite(c.kg)&&Number.isFinite(c.cm)&&Number.isFinite(c.coins??0))
  check(Object.values(c).every(v=>v==null||typeof v==='boolean'||Number.isFinite(v)||typeof v==='string'&&v.length<400))
 })
 data.pictures.forEach(image=>{
  check(image===null||typeof image==='string'&&image.length<2000000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(image))
 })
 return data
}
function replaceRecords(records){
 const keys=restoreFields.map(slotKey),original=keys.map(k=>localStorage.getItem(k))
 try{
  keys.forEach((key,i)=>localStorage.setItem(key,JSON.stringify(records[i])))
 }catch(error){
  keys.forEach((key,i)=>original[i]===null?localStorage.removeItem(key):localStorage.setItem(key,original[i]))
  throw error
 }
 restoring=true
 location.reload()
}
async function restoreTransfer(data){
 validateTransfer(data)
 const [trip,gear,entries]=data.records
 const staged=[]
 const extra=expeditionData(trip.trips)
 const all=entries.concat(extra.photos)
 for(let i=0;i<all.length;i++){
  const picture=data.pictures[i]
  const photoId=picture?'import-'+Date.now()+'-'+i+'-'+Math.floor(R()*1e8):null
  if(picture){
   const img=new Image();img.src=picture;await img.decode()
   if(img.width>2048||img.height>2048)throw Error('Unsupported journal picture.')
   await photoStore(true,photoId,picture)
  }
  staged.push({...all[i],photoId})
 }
 localStorage.setItem(slotKey('fh27-before-import'),JSON.stringify(currentRecords()))
 extra.photos=staged.slice(entries.length)
 replaceRecords([{...trip,trips:extra},gear,staged.slice(0,entries.length)])
}
function transferPanel(){
 const panel=document.createElement('div')
 panel.id='transfers'
 panel.innerHTML='<h3>Save transfer</h3><p>Move this mode, tackle, discoveries and catch photos to another device. Open the same mode there and import the file.</p><button id="exportTrip">Export save</button> <button id="loadTrip">Import save</button> <button id="undoTrip">Undo import</button><input type="file" hidden accept=".json,application/json"><p role="status"></p><button hidden id="applyTrip"></button>'
 shop.append(panel)
 const el=s=>panel.querySelector(s)
 const status=el('[role=status]'),file=el('input'),apply=el('#applyTrip'),undo=el('#undoTrip')
 const mode=career?'Career':'Free Roam',prior=localStorage.getItem(slotKey('fh27-before-import'))
 undo.hidden=!prior
 const failure=e=>{status.textContent=e.message||'Transfer failed. Check the file and available storage.'}
 el('#exportTrip').onclick=async()=>{
  status.textContent='Preparing save…'
  try{
   const data=await exportTrip()
   const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
   const link=document.createElement('a');link.href=url;link.download='Fish-Hunt-'+activeSlot+'-'+data.created.slice(0,10)+'.json'
   panel.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
   status.textContent=mode+' · '+data.records[2].length+' catches · '+data.pictures.filter(Boolean).length+' photos in file.'
  }catch(e){failure(e)}
 }
 function preview(label,fn){
  status.textContent=label+' This replaces your current '+mode+' progress.'
  apply.hidden=false;apply.textContent='Replace '+mode
  apply.onclick=async()=>{
   const controls=shop.querySelectorAll('button:enabled,input:enabled')
   shop.oncancel=e=>e.preventDefault()
   controls.forEach(o=>o.disabled=true)
   status.textContent='Restoring…'
   try{await fn()}catch(e){
    controls.forEach(o=>o.disabled=false)
    shop.oncancel=null
    failure(e)
   }
  }
  apply.scrollIntoView({block:'nearest'})
 }
 el('#loadTrip').onclick=()=>{file.value='';apply.hidden=true;file.click()}
 file.onchange=async()=>{
  apply.hidden=true
  if(!file.files.length)return
  try{
   const data=validateTransfer(JSON.parse(await file.files[0].text()))
   preview(mode+' · '+data.records[2].length+' catches · '+data.pictures.filter(Boolean).length+' photos.',()=>restoreTransfer(data))
  }catch(e){failure(e)}
 }
 undo.onclick=()=>preview('Restore the save from before your last import?',()=>replaceRecords(JSON.parse(prior)))
}
