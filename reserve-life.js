'use strict'
function itemPicture(row,type,i,item){
 const c=typeof item.color==='number'?'#'+item.color.toString(16).padStart(6,'0'):['#ea8653','#71c5b6','#edbf55','#a0b7db'][i%4]
 const line=(d,w=3,color='#203941')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="none"/>'
 const disc=(x,y,r,f=c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
 const body=d=>'<path d="'+d+'" fill="'+c+'"/>'
 const wheels=disc(23,46,10,'#23353a')+disc(75,46,10,'#23353a')+disc(23,46,4,'#bed1cd')+disc(75,46,4,'#bed1cd')
 let art
 switch(type){
 case 'Garage':
  art=i===6?wheels+body("M20 26L45 25 61 18 68 30 53 41H38Z")+line("M22 46L45 33 75 46 63 13H71",4)+line("M56 27H82",4,c):i===5?wheels+line('M23 46L39 23 48 46H23M48 46L67 23H39M75 46L64 14H72M32 21H43',4,c):
   i<3?body('M6 30L94 26 78 45H21Z')+line('M16 36H82',3,'white')+(i?line('M19 31V19H10',7):line('M23 50L72 14'))+(i===2?body('M42 29V13H59L70 29Z'):''):
   body('M6 45V26H39V13H64L76 28 93 31V45Z')+line('M46 21H62L66 25',7)+wheels;break
 case 'Field':art=i?body('M26 9H54V32L79 43V53H25Z')+line('M25 52H80M42 20H54M42 26H54',4):line('M27 43L36 17H64L73 43',15)+disc(27,43,14)+disc(73,43,14)+disc(27,43,9,'#23516a')+disc(73,43,9,'#23516a');break
 case 'Rods':
  if(item.offshore){
   art=line('M8 54L38 32Q67 10 93 11',6,c)+line('M8 54L32 36',9)+disc(41,40,11,'#193342')+disc(41,40,8,'#e9ae50')+disc(41,40,4,c)+line('M41 40L54 46H59',3)+line('M41 32L65 20L93 11',1)
   break
  }
  art=line('M8 53Q51 21 93 '+(25-(item.range||40)*.3),4,c)+line('M8 53L26 40',8)+disc(34,44,8)+disc(34,44,4,'white')+line('M34 44L93 '+(25-(item.range||40)*.3),1);break
 case 'Reels':art=line('M27 10H52L40 32M50 37L75 48H86',6)+disc(44,36,20)+disc(44,36,13,'#dae1db')+disc(44,36,8)+line('M44 36L63 21H72',4);break
 case 'Line':art=line('M31 14V50M66 14V50',8)+line('M32 32H65',30,c)+line('M32 23H65M32 29H65M32 35H65M32 41H65Q87 38 86 56',1,'#fff');break
 case 'Hat':art=body('M22 39Q28 0 65 21L73 38 92 45H16Z')+line('M24 37H73');break
 case 'Jacket':art=body('M20 15L40 7 50 18 60 7 80 15 91 46 74 49 69 32V56H31V32L26 49 9 46Z')+line('M50 18V56M33 35H45M55 35H67');break
 case 'Hooks':{
  const x=39+22*item.width
  art=line('M39 14V'+(30*item.length)+'Q39 54 '+(x-9)+' 54T'+x+' 31'+(item.circle?'L'+(x-9)+' 35':'l-5 7'),3+i*.19,c)+disc(39,10,6)+disc(39,10,3,'white')
  break
 }
 case 'Rig':art=line('M49 4V44Q50 62 63 48V43')+disc(49,20,7+i)+line('M42 21H56',4,'white');break
 default:art=[
 line('M14 42C23 4 40 60 52 31S76 9 86 34',9,item.color?c:'#bd6151'),
 line('M15 49L74 9M15 49Q5 32 19 35')+disc(56,31,12),
 disc(38,30,12)+disc(58,24,11)+disc(54,42,10),
 body('M12 32Q32 8 71 30L89 17V48L71 35Q32 53 12 32Z')+disc(26,29,3,'black'),
 line('M28 25Q53 9 68 29L57 44H31Z',16,'#bd8644')+line('M31 27L53 23 62 31 47 41H33Z',10,'#fff3cc'),
 line('M19 31Q44 15 70 37L83 29',11,c)+disc(81,36,8),
 line('M30 28L15 13M30 38L15 52M35 20L60 47M35 46L60 20',5,c)+line('M29 31H73',15,c),
 disc(37,25,14)+disc(63,25,14)+line('M50 17V46',13),
 line('M22 29Q55 9 68 35T50 48',11,item.color?c:'#f5ca81'),
 line('M18 47L75 11')+line('M34 37L62 20',19,item.color?c:'#b46736')
 ][item.model??i]||disc(50,32,18)
 }
 row.classList.add('product')
 row.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 100 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="50" cy="55" rx="36" ry="4" fill="#17333222"/>'+art+'</svg>')
}
let homeFloor=0,houseModel,tankFish
function anglerLevel(){return 1+Math.floor(Math.sqrt(catches.length))}
function requiredLevel(item){
 const n=item.level||{'Breaker 360':3,'Offshore braid':4,'Sprint 6000':5,'Summit Carbon 285':5,'Headland Pro 420':6,'Shelf Hunter 240':6,'Bluewater Elite 330':8}[item.name]
 return career&&!owned(item)&&anglerLevel()<n?n:0
}
function seasonResult(prize){
 if(!career)return
 trips.events=(trips.events||0)+1
 if(prize>0)trips.podiums=(trips.podiums||0)+1
 if(trips.events%4===0){
  trips.seasonBonus=(trips.podiums||0)*80
  trips.prizes+=trips.seasonBonus;trips.podiums=0
 }
}
function lifeDay(){return Math.floor((t+2100)/7200)}
function legendAt(school){
 if(!career)return
 const lake=lakeFor(school.sx,school.sz),hour=(7+t/300)%24
 let rare
 if(anglerLevel()>=3&&school.index===0&&lake===lakes[0]&&hour>=6&&hour<8)
  rare={name:'Golden carp',color:0xffab24,length:114}
 if(anglerLevel()>=5&&school.index===1&&lake===lakes[2]&&hour>=18&&hour<21)
  rare={name:'Glacier trout',color:0x49bdea,length:92}
 if(rare&&!catches.some(c=>c.legend===rare.name&&c.day===lifeDay()))return rare
}
function rewardCatch(water){
 if(!career)return {}
 const day=lifeDay(),week=Math.floor(day/7),waters=new Set(catches.filter(a=>a.week===week).map(a=>a.water))
 const awards=[]
 if(catches.filter(a=>a.day===day).length===2){payout+=60;awards.push('Daily +$60')}
 if(waters.size===2&&!waters.has(water)){payout+=240;awards.push('Weekly +$240')}
 const legend=feeding?.legend?.name
 if(legend){awards.push(legend+' +$300');payout+=300}
 trips.rep=(trips.rep||0)+1+awards.length*4
 return {day,week,legend,award:awards.join(' · ')}
}
function lifePanel(title,image){
 shop.className='life'
 shop.innerHTML='<button style="float:right">Back</button><small>FISH HUNT / 2027</small><h2></h2>'
 shop.querySelector('button').onclick=()=>shop.close()
 shop.querySelector('h2').textContent=title
 menuImage(shop,image)
 if(!shop.open)shop.showModal()
}
function lifeText(s){
 const p=document.createElement('p');p.textContent=s;shop.append(p)
}
function startScreen(launch=false){
 lifePanel(launch?'Fish Hunt 2027':'Save slots','camp')
 if(launch)shop.firstElementChild.hidden=true
 const profiles=JSON.parse(localStorage.getItem('fh27-profiles')||'[]')
 function play(id,mode){
  saveTrip();localStorage.setItem('fh27-profile',id);localStorage.setItem('fh27-mode',mode);location.reload()
 }
 const active=profiles.find(p=>p.id===saveId)
 menuButton(shop,'Continue · '+(active?.name||'Original')+' / '+activeSlot,()=>shop.close()).id='continueGame'
 for(const p of [{name:'Original',id:'',mode:activeSlot},...profiles]){
  if(p.id!==saveId)menuButton(shop,p.name+' / '+p.mode,()=>play(p.id,p.mode))
 }
 lifeText('Start a separate game')
 const name=document.createElement('input');name.placeholder='Save name';name.maxLength=24;shop.append(name)
 for(const mode of ['career','free'])menuButton(shop,'New '+(mode==='free'?'Free Roam':'Career'),()=>{
  if(!name.value.trim())name.value='Angler '+(profiles.length+1)
  const id=Date.now().toString(36)
  profiles.push({id,name:name.value.trim(),mode})
  localStorage.setItem('fh27-profiles',JSON.stringify(profiles));play(id,mode)
 })
}
let homeStage=0
function careerPanel(){
 lifePanel('South Camp · '+currency(balance()),'trees')
 const e=trips.estate??={spent:0,stage:0}
 if(career){
  lifeText('Level '+anglerLevel()+' · '+(trips.rep||0)+' reputation · '+(anglerLevel()**2-catches.length)+' catches to level up')
  lifeText('Daily · '+Math.min(3,catches.filter(a=>a.day===lifeDay()).length)+'/3 catches (+$60)   /   Weekly · '+new Set(catches.filter(a=>a.week===Math.floor(lifeDay()/7)).map(a=>a.water)).size+'/3 waters (+$240)')
  lifeText('Season '+(1+Math.floor((trips.events||0)/4))+' · '+((trips.events||0)%4)+'/4 tournaments · $80 per prize finish at season end')
  lifeText('Golden carp · Level 3 at Gumtree Bend from 6 to 8 am · '+catches.filter(a=>a.legend==='Golden carp').length+' landed')
  lifeText('Glacier trout · Level 5 at Silver Reach from 6 to 9 pm · '+catches.filter(a=>a.legend==='Glacier trout').length+' landed')
 }
 lifeText(['Vacant plot east of South Camp','Your land','Timber cabin','Lake house'][e.stage])
 function buy(text,cost,fn){
  menuButton(shop,text+' · '+currency(cost),()=>{
   if(balance()<cost)return
   e.spent+=cost;fn();buildHome();saveTrip();refreshKit();careerPanel()
  }).disabled=balance()<cost
 }
 if(e.stage<3)buy(['Buy land','Build cabin','Extend to house'][e.stage],[900,3200,6200][e.stage],()=>e.stage++)
 menuButton(shop,'Hunting land / 9 ha properties',landMarket)
 if(e.stage<2)return
 if(!e.table)buy('Table and benches',260,()=>e.table=true)
 if(!e.tank)buy('Freshwater aquarium',480,()=>e.tank=true)
 if(!e.wall)buy('Record display',320,()=>e.wall=true)
 if(e.tank){
  lifeText('Choose a freshwater species from your journal')
  fish.slice(0,7).forEach((f,i)=>{
   if(catches.some(a=>a.name===f.name))menuButton(shop,(e.species===i?'✓ ':'')+f.name,()=>{e.species=i;buildHome();saveTrip();careerPanel()})
  })
 }
 if(e.stage===3)menuButton(shop,'Open garage',()=>openOutdoors('garage'))
}
function houseInside(a,b){return homeStage>=2&&!inCoast&&Math.abs(a-8)<3&&Math.abs(b-185)<3}
function houseBlocked(a,b){
 if(homeStage<2)return false
 const u=Math.abs(a-8)
 return u<3.2&&b>181.8&&b<188.2&&(u>2.78||b>187.8||b<182.2&&u>.8)
}
function buildHome(){
 if(houseModel){
  scene.remove(houseModel)
  houseModel.traverse(o=>{if(o.userData.home){if(o.isInstancedMesh)o.dispose();o.material.dispose()}})
 }
 const e=trips.estate||{}
 homeStage=e.stage||0
 houseModel=new T.Group();scene.add(houseModel);tankFish=null
 homeFloor=bankHeight(8,185)+.25
 houseModel.position.set(8,homeFloor,185)
 function wood(a,b,d,w,h,l,c=0xb7966a){
  const m=put(box,new T.MeshStandardMaterial({map:maps.plank,color:c}),a,b,d,w,h,l,houseModel)
  m.castShadow=m.receiveShadow=m.userData.home=true;return m
 }
 if(homeStage<2){wood(-2,-.2,-3.6,.11,2.5,.11);wood(-2,.9,-3.6,1,.45,.1,homeStage?0x608475:0xdbac57)}
 if(homeStage<2)return
 cabinTrim(houseModel)
 finishSurface(wood(0,-.35,0,6,.7,6,0xcfb999).material,maps.stone,.035);wood(0,1.5,3,6,3,.1)
 for(const side of [-1,1]){
  for(const [u,v,w,h] of [[2,.555,2,1.11],[2,2.57,2,.86],[1.29,1.625,.58,1.03],[2.71,1.625,.58,1.03]]){
   finishSurface(wood(side*u,v,-3,w,h,.12,0xc9ae8c).material,maps.cedar,.016)
  }
  const windowPane=wood(side*2,1.625,-3,.84,1.03,.019,0x89b1bd)
  Object.assign(windowPane.material,{map:null,transparent:true,opacity:.34,depthWrite:false,roughness:.2})
  const light=wood(side*1.17,2.23,-3.17,.104,.19,.12,0xffd581)
  light.material.emissive.setHex(0xffac41);light.material.emissiveIntensity=.45
  for(const end of [-1,1])wood(side*3,1.5,end*2,.1,3,2)
  wood(side*3,.5,0,.1,1,2);wood(side*3,2.7,0,.1,.6,2)
  const metalRoof=wood(side*1.65,3.54,0,3.6,.18,6.8,0x7ea29c)
  metalRoof.rotation.z=-side*.34;finishSurface(metalRoof.material,maps.roof,.028,.54)
 }
 wood(0,3.04,0,6,.12,6,0xb39572)
 wood(0,2.76,-3,2,.48,.1)
 wood(-2,.26,1.5,1.5,.52,2.4);wood(-2,.6,1.5,1.5,.18,2.4,0x658f91);wood(-2,.76,2.3,1,.18,.44,0xffeed5)
 if(e.table){
  wood(1.8,.8,-1,1.6,.1,.8);wood(1.8,.4,-1,.45,.8,.5)
  for(const side of [-1,1])wood(1.8,.23,-1+side*.74,1.5,.46,.32)
 }
 if(homeStage===3){
  wood(4.7,2.7,0,3.7,.16,6,0x486667);wood(6.4,1.35,0,.14,2.7,6);wood(4.7,1.35,3,3.4,2.7,.14)
  finishSurface(wood(4.7,-.3,0,3.4,.6,6,0xd9d5c8).material,maps.concrete,.012)
 }
 function specimen(i,a,b,d,size){
  const f=fish[i].clone();houseModel.add(f);f.visible=true;f.position.set(a,b,d);f.scale.setScalar(size);f.rotation.set(0,0,0);return f
 }
 if(e.wall){
  const best=[...catches].sort((a,b)=>b.cm-a.cm)[0]
  const i=fish.findIndex(f=>f.name===best?.name)
  wood(0,1.8,2.9,2.1,1,.08,0x774532)
  if(i>=0)specimen(i,0,1.8,2.65,.55)
 }
 if(e.tank){
  wood(1.7,.43,2.32,2,.86,1)
  const glass=wood(1.7,1.32,2.32,2,.92,1,0x63dcea)
  Object.assign(glass.material,{transparent:true,opacity:.25,depthWrite:false})
  if(fish[e.species])tankFish=specimen(e.species,1.7,1.32,2.32,.19)
 }
}
function updateHome(){
 houseModel.visible=!inCoast
 if(tankFish){tankFish.position.x=1.7+.56*sin(t);tankFish.rotation.y=.55*sin(t*2)+(cos(t)<0?PI:0)}
}
function contextAction(){
 nearAction.hidden=true
 if(ride||diving||fieldMode||state!=='ready'||!inCoast&&(!campUse.hidden||!boardRide.hidden||!talkBtn.hidden))return
 function show(label,fn){
  nearAction.hidden=false;nearAction.textContent=label+' · E';nearAction.onclick=fn
 }
 if(!inCoast){
  if(!trips.event&&houseInside(x,z)&&Math.hypot(x-6,z-186.5)<1.45)return show('Sleep until 7 am',()=>{t=(Math.floor(t/7200)+1)*7200;saveTrip()})
  if(homeStage===3&&Math.hypot(x-12.7,z-182)<3)return show('Garage',()=>openOutdoors('garage'))
  if(houseInside(x,z)||Math.hypot(x-6,z-181.4)<3)return show('Property',careerPanel)
  const pad=padNear(x,z)
  if(pad>0&&Math.hypot(x-campPads[pad][1],z-campPads[pad][2])>3.8&&!campModels[pad].visible)return show('Pitch tent',()=>{
   trips.pitchSite=pad;adjustCamp();saveTrip();messageField(campPads[pad][0])
  })
  const parcel=propertyAt(x,z)
  if(parcel&&Math.hypot(x-parcel.a,z-parcel.b)<11){
   if(ownsLand(parcel))return show('Hunt '+parcel.name,()=>setFieldMode('hunt'))
   return show('Buy land',landMarket)
  }
  if(dealerAt())return show('Dealership',()=>openOutdoors())
  if(atStore())return show('Tackle shop',()=>openShop())
 }
 if(stowed&&(inCoast?z<4:radiusAt(x,z)<1.12||deckAt(x,z)))show('Swim',toggleDive)
}
function initReserveLife(){
 for(const parts of shopParts.values()){
  if(parts.length<3)continue
  const first=parts[0],material=first.material.clone()
  material.color.setHex(0xffffff)
  const batch=new T.InstancedMesh(first.geometry,material,parts.length)
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow
  parts.forEach((o,i)=>{
   o.updateMatrix();batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,o.material.color)
   scene.remove(o)
  })
  scene.add(batch)
 }
 shopParts.clear()
 buildHome();storePaths();dressPiers()
 window.addEventListener('load',()=>{
  if(!localStorage.getItem('fh27-play')){
   localStorage.setItem('fh27-play','1')
   if(slotInfo||saveId||catches.length||sessionStorage.getItem('fh27-play'))return
   requestAnimationFrame(()=>{if(!shop.open&&!logbook.open)startScreen(true)})
  }
 })
 shop.addEventListener("close",()=>{if(!shop.open)shop.classList.remove("life")})
 const colors=[]
 for(let i=0;i<grass.attributes.position.count;i++){
  const h=grass.attributes.position.getY(i)+.5
  colors.push(.35+.95*h,.52+.7*h,.38+.25*h)
 }
 grass.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 blades.material.vertexColors=true
 blades.material.onBeforeCompile=s=>{
  s.uniforms.breeze=sky.material.uniforms.time
  s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.045*(position.y+.5)*sin(instanceMatrix[3].x*.8+instanceMatrix[3].z+breeze*2.);')
 }
 scene.traverse(o=>{
  const m=o.material
  if(o.isMesh&&m?.isMeshStandardMaterial&&!m.map&&!m.transparent&&o.geometry.attributes.uv&&!m.vertexColors){
   m.map=maps.earth;m.needsUpdate=true
  }
 })
}

// Each fixture pass authors in the original local frame, including collision circles.
const shopParts=new Map()
const shopSites=[
 [5,10.5,5.6,11.4,.28],
 [-6,16,-7.6,17.3,-.44],
 [6,16,8.8,19.4,.39],
 [-9,26,-10.3,28,-.56]
]
function stageStore(i){
 const first=scene.children.length,solid=obstacles.length
 const [a,b,A,B,r]=shopSites[i],rise=ground(A,B)-ground(a,b)
 const turn=(u,v)=>[A+(u-a)*cos(r)+(v-b)*sin(r),B+(v-b)*cos(r)-(u-a)*sin(r)]
 return ()=>{
  for(const o of scene.children.slice(first)){
   if(tabletRender&&o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.emissive.getHex()&&!o.children.length){
    const key=[i,o.geometry.id,o.material.map?.id,o.material.bumpMap?.id,o.castShadow,o.receiveShadow].join('/')
    if(!shopParts.has(key))shopParts.set(key,[])
    shopParts.get(key).push(o)
   }
   const [u,v]=turn(o.position.x,o.position.z)
   o.position.set(u,o.position.y+rise,v);o.rotateOnWorldAxis(new V(0,1,0),r)
  }
  for(const p of obstacles.slice(solid))[p[0],p[1]]=turn(p[0],p[1])
 }
}
function storeLocal(i,u,v){
 const [,,a,b,r]=shopSites[i]
 return [(u-a)*cos(r)-(v-b)*sin(r),(u-a)*sin(r)+(v-b)*cos(r)]
}
function counterSolid(a,b){
 const [u,v]=storeLocal(0,a,b)
 return Math.abs(u)<2.04&&v>-.85&&v<1.5
}
function storePaths(){
 for(const [i,[,,a,b,r]] of shopSites.entries()){
  const d=i===0?1.35:2.55,endX=a-d*sin(r),endZ=b-d*cos(r)
  const pts=[],uv=[],indices=[],tints=[]
  for(let j=0;j<=32;j++){
   const f=j/32,u=f*endX,v=endZ-3*(1-f)+.46*sin(PI*f*1.5)*(1-f)
   for(let k=-2;k<=2;k++){
    const w=k*(.36+.039*sin(j*1.3+k)),px=u-w*3/endX,pz=v+w
    pts.push(px,ground(px,pz)+.042,pz);uv.push(f*4,k*.3)
    tints.push(1.56,1.34,1.04,Math.abs(k)===2?0:.92)
    const n=j*5+k+2
    if(j&&k>-2)indices.push(n-6,n-1,n,n-6,n,n-5)
   }
  }
  const geo=new T.BufferGeometry()
  for(const [key,ar,size] of [['position',pts,3],['uv',uv,2],['color',tints,4]])geo.setAttribute(key,new T.Float32BufferAttribute(ar,size))
  geo.setIndex(indices);geo.computeVertexNormals()
  mesh(geo,new T.MeshStandardMaterial({map:maps.soil,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})).receiveShadow=true
 }
}
const lakePiers=[[147,-16,true,5],[158,-165,false,3.5],[-161,-9,false,6],[-345,-14,false,5],[280,66,false,4]]
function pierAt(a,b,margin=0){
 for(const pier of lakePiers){
  const [u,v,west,len]=pier
  const along=west?u-a:b-v
  if(along>=-len+margin&&along<=2.25&&Math.abs(west?b-v:a-u)<1.36-margin)return pier
 }
}
function dressPiers(){
 const batch=new Map()
 for(const [a,b,west,len] of [...lakePiers,[0,0,false,2.64]]){
  const root=new T.Group();root.position.set(a,0,b);root.rotation.y=west?-PI/2:0
  const width=a?1.36:2
  function piece(g,color,u,h,v,w,y,d,angle=0){
   const obj=new T.Object3D();obj.position.set(u,h,v);obj.scale.set(w,y,d);obj.rotation.y=angle
   root.add(obj);obj.updateWorldMatrix(true,false)
   if(!batch.has(g))batch.set(g,[])
   batch.get(g).push([obj.matrixWorld,new T.Color(color)])
  }
  for(let j=0;j<(a?Math.ceil((2.25+len)/.29):30);j++){
   const v=.29*j-len+.14
   if(a)piece(box,[0xae815d,0x976b4c,0xbd946b,0x997958][(j+len*2)%4],0,.3,v,width*2+.056*sin(j*19),.13,.279,.004*sin(j))
   for(const side of [-1,1]){
    piece(tube,0x493a30,side*(width-.28),.37,v,.023,.012,.023)
    if(j%3===1)piece(box,0x563b2a,side*(width-.25),.371,v+.068,.24+.21*sin(j),.004,.011,.045*cos(j))
   }
   if(j%5===1)piece(rock,j%2?0x8f702d:0xac974a,(width-.36)*sin(j*2),.386,v,.092,.012,.035,j)
  }
  const rope=new T.TorusGeometry(.146,.019,5,24);rope.rotateX(PI/2)
  for(const side of [-1,1]){
   const u=side*(width-.15),v=a?-len+.26:-2.4
   if(a)for(const end of [v,1.37]){
    piece(trunk,0x704733,u,-.82,end,.19,3.74,.19)
    obstacles.push([a+(west?-end:u),b+(west?u:end),.32])
   }
   for(let k=0;k<5;k++)piece(rope,0xc9a56e,u,.64+.034*k,v,1,1,1)
   piece(tube,0x493b2b,u,a?1.05:1.22,v,.111,.035,.111)
  }
 }
 for(const [g,list] of batch){
  const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({map:g===box?maps.plank:maps.earth}),list.length)
  list.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c.multiplyScalar(g===box?1.8:1.15))})
  m.receiveShadow=m.castShadow=true;scene.add(m)
 }
}

function expandTackle(){
 // Append to preserve saved loadout indices.
 for(const [name,price,range,flex,color,level,offshore=false] of [
  ['Brook Willow 150',55,20,.83,0x68954e,1],['Creek Scout 180',85,27,.96,0xd17246,1],
  ['Bankside Glass 210',115,24,.74,0x399499,1],['Reed Runner 225',155,32,.89,0xac9643,1],
  ['Orchard Spin 240',195,29,.66,0x973d66,2],['Dune Cast 330',260,41,.91,0xd9b578,2],
  ['Timber Flex 195',320,26,.54,0x855137,2],['Delta Carbon 260',395,38,.68,0x4977ac,3],
  ['Breaker Light 390',490,48,.8,0xc94632,3],['Night Heron 270',590,36,.51,0x433a65,4],
  ['Jetty Stick 215',710,31,.56,0x217e82,4,true],['Reef Runner 250',940,39,.6,0xcb7f39,5,true],
  ['Sandbar 450',1100,58,.7,0x857662,5],['Gorge Carbon 300',1380,45,.43,0x336944,6],
  ['Pelagic Spin 295',1790,53,.52,0x3076b9,6,true],['Canyon Jig 195',2190,35,.33,0x97457c,7,true],
  ['Tuna Rail 265',3650,50,.29,0x172d52,9,true],['Southern Cross 360',5250,60,.32,0xa27b29,10,true]
 ])catalog.Rods.push({name,price,range,flex,color,level,offshore,desc:range+' m cast / '+Math.round((1-flex)*100)+'% shock absorption'+(offshore?' / Offshore':'')})
 const species=['carp','rainbow trout','redfin','bass','golden perch','brown trout','catfish','bream','salmon','tailor','snapper','kingfish','tuna']
 for(const [name,price,model,depth,color,targets] of [
  ['Red wriggler',12,0,.85,0xd74a36,[1,2,5]],['Firefly spinner',24,1,.48,0xcae458,[2,3]],
  ['Honey maize',18,2,1.65,0xeaa936,[0,4]],['Ghost smelt',38,3,1.2,0x8fc6ca,[1,5,8]],
  ['Mulberry dough',26,2,.55,0xa35b90,[0,6]],['Motor oil shad',48,5,1.48,0x878341,[2,4,7]],
  ['River prawn',42,6,1.95,0xee9366,[4,6,7]],['Midnight beetle',52,7,.08,0x374157,[3,5]],
  ['Wax grub',34,8,.35,0xf6dc88,[0,1]],['Rainbow spoon',65,9,1.35,0x558ebe,[1,8,9]],
  ['Beach worm',58,0,2.1,0xad6a42,[7,10]],['Chartreuse curl',82,8,1.7,0xa2c43e,[3,4,9]],
  ['Whole pilchard',96,3,3.5,0x69749b,[8,9,10]],['Reef paddle',125,5,5,0xef5062,[10,11]],
  ['Rock crab',140,6,6.5,0xb24f32,[7,10]],['Chrome slug',165,9,2.7,0x899fa9,[8,9,11]],
  ['Live slimy mackerel',195,3,8,0x267b77,[11,12]],['Abyss jig',245,9,18,0x8f52b6,[10,11,12]],
  ['Bluefin bonito',290,3,12,0x304777,[12]],['Sunrise skirt',375,5,4.5,0xe65f24,[11,12]]
 ]){
  const appeal=species.slice(0,7).map((_,i)=>targets.includes(i)?2.6:.65)
  catalog.Bait.push({name,price,model,depth,color,targets,appeal,desc:depth+' m / Best for '+targets.map(i=>species[i]).join(', ')})
 }
 for(const [live,name,targets,color,depth] of [
  ['minnow','Live minnow',[1,2,3,4,5,6],0x8caa60,1.35],
  ['sardine','Live sardine',[8,9,10,11,12],0x438ec4,4]
 ])catalog.Bait.push({name,live,price:0,model:3,color,targets,depth,appeal:species.slice(0,7).map((_,i)=>targets.includes(i)?3.6:.65),desc:'Best for '+targets.map(i=>species[i]).join(', ')})
 catalog.Hooks=[
  ['Standard J #6',0,3,2.6],['Fine wire #12',20,3.6,2.2],['Bait keeper #8',42,2.9,3.2],
  ['Long shank #6',72,3.5,2.8],['Wide gap #4',95,2.7,3.8],['Bronze circle #2',130,4,2.7],
  ['Octopus 1/0',180,3.6,3.4],['Reef keeper 2/0',255,3.2,4.2],['Surf circle 3/0',390,4.6,3],
  ['Forged J 5/0',535,3.8,4.3],['Tuna circle 8/0',790,5,3.7],['Titan wide gap 10/0',1150,4.1,5]
 ].map(([name,price,strike,hold],i)=>({name,price,strike,hold,color:[0x495764,0x9a6037,0x287776,0x674465][i%4],
  circle:name.includes('circle'),width:name.includes('gap')?1.35:1,length:i===3?1.4:1,
  desc:strike+' s to strike / '+hold+' s of slack before escape'}))
}
function buildTackleModels(){
 catalog.Bait.forEach((spec,i)=>{
  if(spec.model==null)return
  const copy=baits[spec.model].clone()
  copy.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.lerp(new T.Color(spec.color),.78)}})
  copy.scale.setScalar(spec.depth>3?1.45:1.08)
  baits[i].add(copy)
 })
 return catalog.Hooks.map((spec,i)=>{
  const group=new T.Group(),metal=new T.MeshStandardMaterial({color:spec.color,metalness:.35,roughness:.3})
  const points=[[0,0],[0,-.035*spec.length],[.006,-.049],[.026,-.051],[.036,-.037],[spec.circle?.024:.035,-.024]]
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,y])=>new V(x*spec.width,y,0))),22,.0027,6,false),metal,group)
  mesh(new T.TorusGeometry(.005,.002,5,12),metal,group)
  group.position.y=-.05
  group.scale.setScalar(i===0?1:.73+i*.075)
  lureModel.add(group)
  return group
 })
}

let baitThrow
function netTarget(){
 if(stowed||swimPoint||fieldMode||diving||ride&&ride.v.kind!=='boat'||!canFish())return null
 return landingPoint(yaw,min(castDistance(),max(6,landingRange(yaw)+2)))
}
function throwBaitNet(){
 if(state!=='ready'||logbook.open)return
 const target=netTarget(),kind=inCoast?'sardine':'minnow'
 if(!target||kit.live[kind]>=12){notice=target?'Livewell full':'Equip your rod and face open water';until=t+3;return}
 if(shop.open)shop.close()
 if(!baitThrow){
  const geo=new T.ConeGeometry(1.42,.57,24,6,true)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xd0ede9,wireframe:true,transparent:true,opacity:.75}))
  const rim=new T.Mesh(new T.TorusGeometry(1.42,.026,6,40),new T.MeshBasicMaterial({color:0xe49a43}))
  rim.rotation.x=PI/2;rim.position.y=-.285;mesh.add(rim)
  baitThrow={mesh}
 }
 Object.assign(baitThrow,{target,kind,origin:new V(x,feet+1.25,z),wet:false})
 ;(inCoast?coast.scene:scene).add(baitThrow.mesh)
 change('netting');updateBaitNet(0)
}
function updateBaitNet(age){
 const n=baitThrow,{mesh,target,kind}=n
 const u=min(1,age/.85),haul=clamp((age-1.65)/.85,0,1)
 mesh.position.lerpVectors(n.origin,target,u-haul)
 mesh.position.y+=4*u*(1-u)+.28*u-.46*clamp((age-.85)*2,0,1)+2*haul*(1-haul)
 mesh.scale.setScalar(.15+.85*(u-haul))
 mesh.rotation.y=age*2
 if(!n.wet&&u===1){n.wet=true;puff(target,0xc5efff,19,true);fx('splash')}
 if(haul<1)return u<1?'Casting bait net':haul?'Hauling net':'Letting the net sink'
 mesh.parent.remove(mesh)
 const count=min(12-kit.live[kind],1+Math.floor(R()*3)+(nearby(target)?3:0))
 kit.live[kind]+=count
 change('ready')
 selectItem('Bait',catalog.Bait.findIndex(b=>b.live===kind))
 notice='Netted '+count+' '+kind+(count===1?'':'s')+' / '+kit.live[kind]+' ready to cast';until=t+4
 return notice
}
function livewellMenu(el){
 const kind=inCoast?'sardine':'minnow'
 const btn=el(shop,'button','Cast bait net (N)')
 btn.disabled=!netTarget()||kit.live[kind]>=12
 el(shop,'p','Livewell / '+kit.live.minnow+' minnows / '+kit.live.sardine+' sardines. '+(kit.live[kind]>=12?'Full for this water.':btn.disabled?'Equip rod and face open water.':'Aim at schools for a bigger haul.')+' One live fish per cast.')
 for(const [i,b] of catalog.Bait.entries()){
  if(!b.live||!kit.live[b.live])continue
  const row=el(shop,'div','','item'),info=el(row,'div',b.name+' x '+kit.live[b.live])
  itemPicture(row,'Bait',i,b);el(info,'p',b.desc)
  const current=kit.selected.Bait===i
  const use=el(row,'button',current?'Equipped':'Equip')
  use.disabled=current;use.onclick=()=>{selectItem('Bait',i);openShop('Bait')}
 }
 btn.onclick=throwBaitNet
}

// Share maps and geometry between fixtures. Small fittings share a single draw call.
function materialLibrary(){
 const table={linen:'rough_linen',denim:'denim_fabric_04',leather:'brown_leather',steel:'metal_plate_02',roof:'worn_corrugated_iron',cedar:'japanese_cedar_planks',concrete:'brushed_concrete',stone:'rock_wall_06'}
 const loader=new T.TextureLoader()
 for(const [key,id] of Object.entries(table)){
  const map=maps[key]=loader.load(modelPack[id])
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  map.name=id
 }
}
function finishSurface(m,map,depth=.006,rough=.82){
 m.map=map;m.bumpMap=map;m.bumpScale=depth;m.roughness=rough
 return m
}
function fittings(parent,rows,map=maps.linen,shape=box){
 const material=new T.MeshStandardMaterial({map,roughness:map===maps.steel?.51:.82})
 const group=new T.InstancedMesh(shape,material,rows.length)
 const o=new T.Object3D()
 rows.forEach(([x,y,z,w,h,d,color,rx=0,ry=0,rz=0],i)=>{
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
  group.setMatrixAt(i,o.matrix)
  group.setColorAt(i,new T.Color(color).multiplyScalar(map===maps.steel?2.65:1.45))
 })
 group.receiveShadow=true;parent.add(group)
 return group
}
function dressAngler(){
 const c=angler.children
 // Preserve skin, hair and glasses. The earlier general-purpose ground map covered faces.
 angler.traverse(m=>{if(m.material?.map===maps.earth){m.material.map=m.material.bumpMap=null}})
 for(const j of [0,3,4])finishSurface(c[j].material,maps.linen)
 for(const j of [5,6])finishSurface(c[j].material,maps.leather).color.multiplyScalar(3)
 for(const {arm,leg} of limbs){
  finishSurface(arm.children[0].material,maps.linen)
  finishSurface(leg.children[0].material,maps.denim).color.setHex(0x96a693)
  for(const i of [1,3,4])finishSurface(leg.children[i].material,maps.leather)
 }
 const trim=[[0,1.33,.35,.345,.042,.03,0xc09a61],[0,1.11,.348,.355,.036,.027,0x2c3332],[0,1.25,.35,.114,.068,.016,0xc28e4e],[0,1.25,.362,.072,.022,.008,0xf9df96],[0,1.22,-.202,.018,.05,.016,0xe7aa56]]
 for(const s of [-1,1]){
  trim.push([s*.142,1.18,.35,.032,.39,.03,0x26362c],[s*.142,1.1,.367,.055,.056,.015,0xbab695],
   [s*.125,1.31,-.153,.047,.2,.024,0x5d523e,0,0,-s*.32],[s*.145,1.233,-.18,.066,.044,.017,0xc0a26b],
   [s*.207,1.09,.175,.068,.154,.12,0x40524b],[s*.207,1.17,.175,.07,.024,.125,0xcab48a])
 }
 fittings(angler,trim)
}
function vehicleTrim(g,v){
 const parts=[]
 if(v.kind==='ute'){
  parts.push([0,1.12,.57,1.71,.065,.1,0xc6cfca],[0,1.01,1.65,1.45,.065,.062,0x747d77],
   [-.4,.93,.93,.64,.32,.49,0x32444b],[-.4,1.109,.93,.68,.056,.53,0xe3cfab],
   [.41,.93,.9,.62,.3,.45,0x9b6137],[.41,1.1,.9,.66,.06,.48,0xb57b44])
  for(const s of [-1,1]){
   parts.push([s*.64,1.87,-.3,.058,.076,1.68,0x283434],[s*.65,1.82,.499,.038,.052,.044,0xb9c2b8],
    [s*.893,.81,1.31,.065,.068,1.39,0xd8b364],[s*.97,.414,-.05,.17,.062,1.69,0x343936],
    [s*.635,.83,2.145,.16,.044,.022,0xffd99b],[s*.332,.49,2.246,.066,.068,.024,0xcbd0ca],
    [.41+s*.19,.983,1.14,.052,.32,.028,0x39372f],[.41+s*.19,1.14,.9,.052,.028,.49,0x39372f])
   for(let i=0;i<3;i++)parts.push([s*(.51+.12*i),1.3,.482,.023,.49,.029,0x435254])
  }
  parts.push([0,.545,-2.225,.43,.124,.017,0xc3af75],[0,.871,-2.163,.152,.102,.026,0xdce8e4],
   [0,1.09,-1.42,1.52,.027,.055,0x243339])
  for(const side of [-1,1]){
   parts.push([side*.32,1.19,-1.29,.53,.03,.032,0x152529,0,0,side*.16],
    [side*.69,1.08,-1.64,.053,.023,.78,0x303f41],[side*.48,1.224,-1.294,.038,.17,.025,0x202f31,0,0,side*.82],
    [side*.94,.928,-.53,.036,.053,.24,0xd3d2bd],[side*.943,.807,-.13,.025,.5,.019,0x1a3033],
    [side*.715,.919,-2.166,.229,.051,.034,0xfda357],[side*.702,.799,-2.173,.164,.109,.035,0xffefbc])
  }
  for(const wheel of g.userData.wheels){
   const tread=[]
   for(let k=0;k<24;k++){
    const a=PI*k/12
    tread.push([0,.424*cos(a),.424*sin(a),.307,.033,.068,0x202421,a])
   }
   fittings(wheel,tread,maps.steel)
  }
  for(const d of [-.93,.27])parts.push([0,1.929,d,1.52,.062,.076,0x485358])
 }else if(v.kind==='boat'){
  const small=v===fleet[0],w=small?.43:.78
  if(!small){
   const rope=new T.TorusGeometry(.117,.014,6,24)
   const coils=[]
   for(let j=0;j<4;j++)coils.push([.343,.773+.023*j,1.12,1,.94,1,0xd8ab62,PI/2])
   fittings(g,coils,maps.linen,rope)
   for(let i=0;i<5;i++)parts.push([-.38,.84,.91+i*.102,.51,.018,.012,0x8eb9b4])
   for(const s of [-1,1])parts.push([-.38+s*.18,.661,.872,.053,.101,.034,0xc3b999],
    [s*.74,.46,.9,.033,.033,.92,0x8e9e9f],[s*.75,.481,.647,.122,.078,.21,0x324249])
  }
  for(const s of [-1,1]){
   for(const d of [.52,1.24]){
    parts.push([s*w,.415,d,.08,.045,.195,0xd2dbcd],[s*w,.457,d,.036,.045,.092,0x454c4d])
   }
   parts.push([s*w,.325,.59,.022,.055,1.64,0xf1cc68])
   if(!small)parts.push([s*.68,.734,1.21,.065,.62,.065,0x8c9e96],[s*.68,1.04,1.21,.089,.074,.084,0xdb643b])
  }
  if(small)for(let i=0;i<4;i++)parts.push([0,.473,.73+i*.145,.58,.024,.025,0x292f2b,0,i%2?.28:-.28])
  else parts.push([.346,.54,1.12,.5,.32,.46,0xc77a34],[.346,.72,1.12,.52,.061,.48,0xffdb96],[.346,.59,.875,.12,.09,.035,0x303c3c])
 }else{
  for(const s of [-1,1])parts.push([s*.269,1.14,-.39,.121,.049,.058,0x1c2829],[s*.091,.666,-.525,.035,.43,.059,0xabaea9,-.34],
   [s*.073,.667,.424,.03,.54,.033,0x995422,-.82])
  parts.push([0,1.096,-.464,.101,.074,.044,0xffecca],[0,.827,.286,.083,.045,.066,0xe0401d])
 }
 fittings(g,parts,maps.steel)
}
function cabinTrim(parent){
 const parts=[],dark=0x334642,cream=0xe5ce99
 for(const s of [-1,1]){
  for(const b of [-3,3])parts.push([s*2.982,1.5,b,.17,3.07,.16,dark],[s*1.66,3.547,b*1.131,3.58,.17,.137,cream,0,0,-s*.34])
  parts.push([s*1.02,1.28,-3.11,.156,2.56,.139,dark],[s*3.036,1.04,0,.26,.112,2.31,cream],
   [s*3.017,2.38,0,.14,.105,2.16,dark],[s*3.01,1.71,0,.104,.071,2.05,cream],
   [s*3.25,2.96,0,.135,.152,6.7,dark])
  for(const z of [-1,0,1])parts.push([s*3.016,1.7,z,.114,1.4,.085,cream])
  for(const y of [.22,.48,.74,.99,2.26,2.51,2.76])parts.push([s*2,y,-3.065,1.86,.026,.025,0x634635])
  for(const u of [1.54,2,2.46])parts.push([s*u,1.625,-3.083,u===2?.045:.089,1.19,.117,dark])
  for(const h of [1.09,1.67,2.16])parts.push([s*2,h,-3.092,1.03,h===1.67?.048:.094,.128,dark])
  parts.push([s*2,1.03,-3.15,1.18,.085,.28,cream],[s*1.17,2.35,-3.17,.18,.067,.174,dark],
   [s*1.17,2.11,-3.17,.153,.053,.166,dark],[s*1.09,1.23,-3.2,.042,.34,.065,0xd9ac58])
  for(let k=0;k<5;k++)parts.push([s*2.72,1.23+k*.192,-3.11,.302,.159,.084,0x365350,.13])
 }
 for(const b of [-3,3])for(let k=0;k<10;k++){
  parts.push([0,3.1+k*.098,b,5.86-k*.565,.094,.123,k%2?0x947553:0xa48562])
 }
 parts.push([0,2.55,-3.105,2.3,.17,.152,dark],[0,4.16,0,.21,.133,6.85,dark],[0,.066,-3.22,2.01,.13,.49,0x976947],
 [-1.9,3.86,1.64,.49,1.59,.49,0x874e37],[-1.9,4.69,1.64,.64,.132,.63,0x303d42])
 if(homeStage===3)for(let k=0;k<6;k++)parts.push([4.7,.15+k*.38,2.72,3.25,.08,.078,0x413327])
 const trim=fittings(parent,parts,maps.linen)
 trim.userData.home=true
 trim.castShadow=true
}

function landMarket(){
 lifePanel('Hunting land / '+currency(balance()),'trees')
 lifeText('Each property covers 9 hectares. Amber posts mark the boundary. Public hunting areas stay open. Visit the property sign to unlock fast travel.')
 for(const p of properties){
  const own=ownsLand(p),d=Math.round(Math.hypot(x-p.a,z-p.b))
  lifeText(p.name+' / '+(own?'Owned':currency(p.price))+' / '+d+' m')
  if(!own)menuButton(shop,'Buy '+p.name+' / '+currency(p.price),()=>{
   if(ownsLand(p)||balance()<p.price)return
   trips.land??=[]
   trips.land.push(p.id)
   saveTrip();refreshKit();landMarket()
  }).disabled=balance()<p.price
  const index=destinations.findIndex(d=>d[0]===p.name)
  menuButton(shop,'Guide to '+p.name,()=>{waypoint=index;shop.close()}).disabled=inCoast
  if(own&&visited.has(p.name))menuButton(shop,'Hunt at '+p.name,()=>{
   if(!ownsLand(p)||state!=='ready'||inCoast||swimPoint)return
   if(ride)leaveRide()
   if(ride)return
   stopStick();setDive(false);waypoint=null
   x=p.a;z=p.b;feet=ground(x,z);vertical=pace=0
   yaw=targetYaw=0;pitch=targetPitch=-.08
   shop.close();setFieldMode('hunt');shadowDirty=true;saveTrip()
  }).disabled=inCoast||state!=='ready'||!!swimPoint
 }
}
