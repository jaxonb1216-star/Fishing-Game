'use strict'
const anglers=[],locals=[
 ['Nell',0,1.04,0xb6572c],['Ash',0,1.71,0x356189],['Jo',0,2.34,0x79823e],
 ['Nell',1,-.82,0xb6572c],['Ash',2,1.94,0x356189],['Jo',3,-.92,0x79823e],['Nell',4,.65,0xb6572c]
]
function buildAnglers(){
 for(const [name,i,theta,color] of locals){
  const l=lakes[i]
  // Find a clear stretch of bank off the road rather than placing people on paths.
  for(let k=0;k<60;k++){
   const a=theta+.054*k,A=l.cx+sin(a)*l.rx*1.036,B=l.cz+cos(a)*l.rz*1.036
   if(!walkable(A,B)||nearTrack(A,B,3)||deckAt(A,B)||anglers.some(p=>p.g.position.distanceTo(new V(A,ground(A,B),B))<5))continue
   const g=angler.clone()
   g.position.set(A,ground(A,B),B)
   g.rotation.y=Math.atan2(A-l.cx,B-l.cz)
   const shirt=g.children[0]
   shirt.material=shirt.material.clone();shirt.material.color.setHex(color)
   for(const {arm} of limbs)g.children[angler.children.indexOf(arm)].rotation.x=1.32
   const rodGroup=new T.Group();g.add(rodGroup)
   rodGroup.position.set(.24,1.17,-.47)
   put(trunk,0x2b3741,0,0,-1.26,.022,2.62,.022,rodGroup).rotation.x=-PI/2
   put(sphere,0xb58d57,0,-.11,-.21,.086,.09,.07,rodGroup)
   const float=put(sphere,0xff9963,A+(l.cx-A)*.55,.06,B+(l.cz-B)*.55,.055,.109,.055)
   const thread=put(tube,0xe4dbc4,0,0,0,.004,1,.004)
   scene.add(g);anglers.push({g,rodGroup,float,thread,name,i})
   obstacles.push([A,B,.46])
   break
  }
 }
}
function updateAnglers(){
 for(const p of anglers){
  const {g,rodGroup,float,thread}=p
  g.visible=float.visible=thread.visible=!inCoast&&Math.hypot(x-g.position.x,z-g.position.z)<76
  if(!g.visible)continue
  const phase=t+p.i*3+g.position.x
  rodGroup.rotation.x=.29+.065*sin(phase)+.26*Math.pow(max(0,sin(phase*.39)),10)
  float.position.y=.062+.028*sin(phase*3)
  bridgePart(thread,rodGroup.localToWorld(new V(0,0,-2.56)),float.position,.004)
 }
}
const eventTypes=['Longest fish','Most fish','Heaviest bag']
function scoreCatch(score,c,type){
 return type===0?max(score,c.cm):type===1?score+1:Math.round((score+c.kg)*100)/100
}
function standings(e){
 return ['You','Nell','Ash','Jo'].map((name,i)=>({name,score:e.scores[i]})).sort((a,b)=>b.score-a.score)
}
function eventTime(e){
 return Math.floor(Math.ceil(e.left)/60)+':'+String(Math.ceil(e.left)%60).padStart(2,'0')
}
function startContest(type){
 if(trips.event||state!=='ready')return
 trips.event={type,left:180,scores:[0,0,0,0],next:[29,37,45]}
 shop.close();saveTrip()
}
function updateContest(dt){
 const e=trips.event
 scoreBtn.hidden=!e
 if(!e)return
 scoreBtn.disabled=state==='charge'
 e.left=max(0,e.left-dt)
 for(let i=0;i<3;i++){
  e.next[i]-=dt
  if(e.next[i]>0)continue
  const cm=24+Math.floor(R()*33)
  e.scores[i+1]=scoreCatch(e.scores[i+1],{cm,kg:cm**3*.000014},e.type)
  e.next[i]=31+R()*24
 }
 const rank=1+e.scores.filter(s=>s>e.scores[0]).length
 scoreBtn.textContent=eventTime(e)+' · #'+rank
 if(!e.left){
  const prize=e.scores[0]&&rank===1?100:0
  seasonResult(prize);trips.prizes+=prize
  trips.lastEvent={type:e.type,scores:e.scores,prize}
  trips.event=null;scoreBtn.hidden=true
  refreshKit();saveTrip()
  messageField('Final rank '+rank+' / 4 · '+(prize?'Won '+currency(prize):'Trip for results'))
 }
}
function contestMenu(){
 if(logbook.open)return
 stopStick();for(const k in keys)keys[k]=false
 shop.classList.remove('atlas');shop.classList.add('trip')
 const e=trips.event||trips.lastEvent
 shop.innerHTML='<button style="float:right">Back</button><small>GIPPSLAND ANGLERS</small><h2>Fishing competitions</h2>'
 shop.firstChild.onclick=()=>shop.close()
 if(e){
  const unit=[' cm',' fish',' kg'][e.type]
  const title=trips.event?eventTime(e)+' left':'Final · '+(e.prize?'Won '+currency(e.prize):'Complete')
  const board=document.createElement('div')
  board.className='destination'
  board.innerHTML='<h3>'+eventTypes[e.type]+' · '+title+'</h3>'
  for(const row of standings(e)){
   const line=document.createElement('p')
   line.textContent=row.name+'   '+row.score+unit
   board.append(line)
  }
  shop.append(board)
 }
 if(!trips.event){
  const details=document.createElement('p')
  details.textContent='Free entry · 3 minutes of play · All waters. Only netted catches count. Beat or tie the best score with a catch to earn '+currency(100)+'. Menus pause the clock.'
  shop.append(details)
  eventTypes.forEach((name,i)=>{
   const b=document.createElement('button');b.textContent='Start · '+name;b.disabled=state!=='ready'
   b.onclick=()=>startContest(i);shop.append(b)
  })
 }
 if(!shop.open)shop.showModal()
 shop.scrollTop=0
}


let waypoint=null
function updateWaypoint(){
 const dest=destinations[waypoint]
 routeBtn.hidden=!dest||inCoast||state!=='ready'
 if(routeBtn.hidden)return
 const [,a,b]=dest,name=stopTitle(dest),d=Math.hypot(a-x,b-z)
 if(d<4){waypoint=null;routeBtn.hidden=true;messageField('Reached '+name);return}
 const bearing=Math.atan2(a-x,z-b)-yaw
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing*4/PI)%8+8)%8]
 routeBtn.textContent=arrow+' '+name+' · '+Math.round(d)+' m  ×'
}

// Active reserve effects use a fixed pool and move between the two scenes.
let fieldFX,scopeOn=false,reloadAt=0,impactCursor=0,smokeTime=0
function effects(){
 const group=new T.Group()
 const particles=Array.from({length:60},()=>({o:put(rock,0xffffff,0,0,0,.04,.04,.04,group),v:new V(),life:0}))
 const waves=Array.from({length:16},()=>{
  const o=mesh(new T.RingGeometry(.92,1,32),new T.MeshBasicMaterial({color:0xfffdf0,transparent:true,side:T.DoubleSide,depthWrite:false}),group)
  o.rotation.x=-PI/2;return {o,life:0}
 })
 const marks=Array.from({length:20},()=>{
  const o=mesh(new T.CircleGeometry(.042,10),new T.MeshBasicMaterial({color:0x38271c,side:T.DoubleSide}),scene)
  o.visible=false;return o
 })
 const rifle=new T.Group();cam.add(rifle)
 function stock(c,a,b,d,w,h,l){return put(box,c,a,b,d,w,h,l,rifle)}
 stock(0x845231,0,-.04,-.18,.092,.12,.71).material.map=maps.plank
 stock(0x27373a,0,.026,-.29,.082,.074,.43)
 for(const [d,h,len,r] of [[-.69,.051,.59,.021],[-.32,.16,.33,.052],[-.5,.16,.084,.065],[-.17,.16,.058,.058]]){
  put(tube,0x2a3236,0,h,d,r,len,r,rifle).rotation.x=PI/2
 }
 stock(0x263237,0,.102,-.32,.05,.07,.13)
 put(tube,0x396e78,0,.16,-.138,.042,.009,.042,rifle).rotation.x=PI/2
 put(sphere,0xc58961,-.02,-.072,-.469,.068,.064,.089,rifle)
 put(sphere,0x31564b,-.13,-.16,-.29,.067,.071,.25,rifle).rotation.y=-.53
 rifle.visible=false
 return {group,particles,waves,marks,rifle,particle:0,ripple:0}
}
function puff(origin,color,count,water=false){
 const f=fieldFX
 if(!f)return
 for(let i=0;i<count;i++){
  const p=f.particles[f.particle++%f.particles.length]
  p.o.position.copy(origin);p.o.material.color.setHex(color)
  p.v.set(R()*2-1,.7+R()*(water?2.4:1.8),R()*2-1)
  p.life=.28+R()*.36;p.size=.015+R()*.047
 }
 if(water){
  const w=f.waves[f.ripple++%f.waves.length]
  w.life=1.45;w.o.position.copy(origin)
 }
}
function moveEffects(dt){
 fieldFX??=effects()
 const f=fieldFX,parent=inCoast?coast.scene:scene
 if(f.group.parent!==parent){parent.add(f.group);for(const p of [...f.particles,...f.waves])p.life=0}
 const hunting=fieldMode==='hunt'
 f.rifle.visible=hunting&&!scopeOn
 scopeBtn.hidden=!hunting
 reloadInfo.hidden=!hunting
 const reload=max(0,reloadAt-t)
 reloadInfo.textContent=reload?'Reloading · '+reload.toFixed(1)+' s':'Ready · Q scope'
 f.rifle.position.set(.23,-.325-.19*sin(PI*reload),-.34+.09*reload**7)
 f.rifle.rotation.set(-.31*sin(PI*reload),.19,.22*sin(PI*reload))
 if(ride&&Math.abs(ride.velocity)>1&&t>smokeTime){
  const wet=ride.v.kind==='boat'
  smokeTime=t+.08
  for(const side of [-1,1]){
   const p=ride.model.localToWorld(new V(side*(ride.v.kind==='bike'?.04:ride.v===fleet[0]?.44:.88),wet?.06:.1,wet?.95:ride.v.kind==='bike'?.64:1.45))
   if(wet)p.y=inCoast?surfHeight(p):.035
   puff(p,wet?0xc8eef4:nearTrack(p.x,p.z,2.4)?0xc1a173:0x859343,wet?3:2,wet)
  }
 }
 for(const p of f.particles){
  p.life-=dt;p.o.visible=p.life>0
  if(!p.o.visible)continue
  p.o.position.addScaledVector(p.v,dt);p.v.y-=7*dt
  p.o.scale.setScalar(p.size*min(1,p.life*6));p.o.rotation.z+=dt*7
 }
 for(const w of f.waves){
  w.life-=dt;w.o.visible=w.life>0
  if(!w.o.visible)continue
  const p=w.o.position;p.y=inCoast?surfHeight(p):.026
  w.o.scale.setScalar(.16+(1.45-w.life)*.79);w.o.material.opacity=w.life*.31
 }
}
function setScope(on){
 scopeOn=on&&fieldMode==='hunt'
 document.body.classList.toggle('scoped',scopeOn)
 scopeBtn.textContent=scopeOn?'Lower':'Scope'
 fov=scopeOn?19:59
}
function fieldImpact(){
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(),cam);ray.far=48
 const surfaces=scene.children.filter(o=>o.visible&&o.isMesh&&o!==water&&o!==sky&&o!==ring&&o!==line&&o!==grassBed&&o!==blades&&o.geometry!==leaves&&!fieldFX.marks.includes(o))
 for(const group of scene.children)if(group.visible&&group.userData.fixture)group.traverseVisible(o=>{if(o.isMesh)surfaces.push(o)})
 const hit=ray.intersectObjects(surfaces,false)[0]
 const p=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V())
 if(p&&radiusAt(p.x,p.z)<1&&p.distanceTo(cam.position)<Math.min(48,hit?.distance??49)){
  puff(p,0xbcf0ff,12,true);fx('splash');return
 }
 if(!hit||!hit.face)return
 const wood=hit.object.material.map===maps.bark||hit.object.material.map===maps.plank||hit.object.geometry===trunk
 puff(hit.point,wood?0xd8ac72:0x99795c,11)
 const transform=hit.object.matrixWorld.clone()
 if(hit.instanceId!==undefined){
  const inst=new T.Matrix4();hit.object.getMatrixAt(hit.instanceId,inst);transform.multiply(inst)
 }
 const normal=hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(transform))
 if(normal.dot(ray.ray.direction)>0)normal.negate()
 const mark=fieldFX.marks[impactCursor++%fieldFX.marks.length]
 mark.visible=true;mark.position.copy(hit.point).addScaledVector(normal,.009)
 mark.quaternion.setFromUnitVectors(new V(0,0,1),normal)
}
function castResult(){
 const offset=power<.37?(power-.37)*1.55:power>.58?(power-.58)*.65:0
 const desired=dist*(1+offset)
 let actual=clamp(desired,netRange+.25,min(farWater(angle),equipped('Rods').range))
 for(let d=netRange;d<actual;d+=.25)if(!openWater(angle,d)){actual=max(netRange+.2,d-.26);break}
 return actual
}
function powerDisplay(){
 const actual=castResult()
 const cue=power<.37?'Short':power>.58?'Long':'On target'
 castGauge.style.setProperty('--charge',power*100+'%')
 castGauge.querySelector('span').textContent=cue+' · '+actual.toFixed(1)+' m'
 return cue
}


const campPads=[['South Camp',0,184],['Wattle Grove',-157,12],['Dune Camp',-13,450],['Fernwater Hollow',137,-8],['Silver Pines',169,-156],['Blackwood Bank',-357,-3],['Pond Clearing',291,75]]
const campModels=[]
function padNear(a,b,r=9){
 return campPads.findIndex(([,A,B])=>Math.hypot(a-A,b-B)<r)
}
function adjustCamp(){
 campModels.forEach((g,i)=>{g.visible=i===0||trips.pitchSite===i})
}
function campPanel(){
 const index=padNear(x,z),here=index>=0&&!ride,ready=here&&(index===0||index===trips.pitchSite)
 const title=shop.querySelector('h3'),info=shop.querySelector('#campInfo')
 title.textContent=index<0?'Camping':campPads[index][0]
 info.textContent=ride?'Park before setting up.':index<0?'Look for campsite triangles on the reserve map.':ready?'Tent ready · '+trips.meals+' meals packed':'Clearing · Pitch your tent beside the marker.'
 const actions=document.createElement('div')
 actions.className='choiceRow';info.after(actions)
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label
  b.onclick=()=>{fn();adjustCamp();saveTrip();shop.close()};actions.append(b)
 }
 const rest=h=>{
  const target=Math.floor(t/7200)*7200+((h+17)%24)*300
  t=target>t?target:target+7200
  messageField('Rested until '+String(h).padStart(2,'0')+':00')
 }
 const dawn=shop.querySelector('#restTrip')
 dawn.disabled=!ready||!!trips.event
 dawn.onclick=()=>{rest(7);saveTrip();shop.close()}
 if(here&&index>0&&!ready)button('Pitch tent here',()=>{
  trips.pitchSite=index
  ;[,x,z]=campPads[index];z-=5;feet=ground(x,z);yaw=targetYaw=PI
  messageField('Camp set · Trip to cook or sleep')
 })
 if(ready){
  const upgrade=document.createElement('button')
  upgrade.textContent=trips.tent?'Customise tent':'Upgrade tent · '+currency(2500)
  upgrade.disabled=!trips.tent&&balance()<2500
  upgrade.onclick=()=>{shop.close();tentStudio()}
  actions.append(upgrade)
  button(trips.fires[index]?'Extinguish fire':'Light fire',()=>trips.fires[index]=!trips.fires[index])
  if(!trips.event)for(const hour of [12,18,22])button('Sleep to '+hour+':00',()=>rest(hour))
  if(trips.meals>0)button('Cook dinner',()=>{
   trips.fires[index]=true;trips.meals--;trips.fedUntil=t+360;messageField('Dinner cooked · Run faster for 6 min')
  })
  if(index>0)button('Pack tent',()=>{trips.fires[index]=false;trips.pitchSite=0})
  else button('Restock meals',()=>{trips.meals=3})
 }
 if(ride?.v.kind==='ute'){
  if(trips.meals>0)button('Load meal into ute',()=>{trips.meals--;trips.cargo++;messageField('Ute storage · '+trips.cargo+' meals')})
  if(trips.cargo>0)button('Unload meal',()=>{trips.cargo--;trips.meals++;messageField('Pack · '+trips.meals+' meals')})
 }
}
function campGlow(){
 for(const [i,g] of campModels.entries()){
  if(!g.visible)continue
  const flame=g.userData.flame
  flame.visible=trips.fires[i]&&padNear(x,z,35)===i
  if(flame.visible)flame.scale.y=.8+.21*sin(14*t)+.11*cos(24*t)
 }
}
function dressStores(){
 function detail(a,b,z0,w,h,d,color,wood=false){
  const m=put(box,color,a,b,z0,w,h,d)
  if(wood){m.material.map=maps.plank;m.material.color.multiplyScalar(1.65)}
  m.castShadow=m.receiveShadow=true;return m
 }
 function badge(a,y,b,label,sub){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144
  const c=canvas.getContext('2d')
  c.fillStyle='#163a34';c.fillRect(0,0,768,144)
  c.strokeStyle='#e6be7c';c.lineWidth=4;c.strokeRect(7,7,754,130)
  c.textAlign='center';c.fillStyle='#fff4d6';c.font='bold 69px Georgia';c.fillText(label,384,79)
  c.font='bold 26px Arial';c.fillStyle='#efc576';c.fillText(sub,384,116)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  const sign=mesh(new T.PlaneGeometry(3.49,.65),new T.MeshBasicMaterial({map:tex}))
  sign.rotation.y=PI;sign.position.set(a,y,b)
 }
 for(const [a,b,w,h,name,sub] of [
  [5,10.5,4,2.4,'GUMTREE TACKLE','BAIT   /   RODS   /   REELS'],
  [-6,16,6,3.1,'BEND MARINE','KAYAKS   /   TINNIES   /   BOATS'],
  [6,16,6,3.1,'RIDGE MOTORS','UTES   /   4WD   /   TOURING'],
  [-9,26,6,3.15,'GUMTREE FIELD','OPTICS   /   HUNTING   /   BOOTS']]){
  const finish=stageStore(w===4?0:b===26?3:a<0?1:2)
  const floor=ground(a,b),front=b-(w===4?1.24:2.5)
  badge(a,floor+h+.04,front-.14,name,sub)
  detail(a,floor+h,front,w,.37,.22,0x865637,true)
  for(const side of [-1,1]){
   const px=a+side*(w/2-.39)
   detail(px,floor+h-.45,front+.18,.09,.95,.12,0xb17d53,true).rotation.z=side*.82
   const lamp=put(sphere,0xffcb71,px,floor+h-.36,front-.06,.09,.13,.09)
   lamp.material.emissive.setHex(0xffad51)
   detail(px,floor+h-.19,front-.06,.22,.07,.22,0x2c3231)
  }
  if(b===16){
   for(let k=0;k<10;k++)detail(a,floor+.39+.234*k,b+2.08,5.62,.227,.116,0x946640,true)
   for(const s of [-1,1]){
    detail(a+s*2.73,floor+.67,b,.13,.95,4,0x926343,true)
    for(let j=0;j<2;j++)put(tube,a<0?0xff8035:0x22282a,a+s*2.28,floor+.35+.24*j,b+1.36,.34,.23,.34)
   }
   for(let k=-2;k<=2;k++){
    if(a<0){
     put(trunk,0xebae59,a+k*.62,floor+1.48,b+1.87,.036,2.05,.038)
     put(sphere,k%2?0xe2ad42:0x5aafac,a+k*.62,floor+2.17,b+1.87,.13,.33,.055)
    }else{
     detail(a+k*.67,floor+1.55,b+1.86,.52,.88,.24,k%2?0x935235:0x43544b)
     detail(a+k*.67,floor+2.02,b+1.86,.24,.08,.13,0x232e31)
    }
   }
  }
  finish()
 }
 const finishTackle=stageStore(0),y=ground(5,10.5)
 for(const level of [1.31,1.69,2.04]){
  detail(5,y+level,10.95,3.5,.04,.34,0xad7749,true)
  for(let j=-5;j<=5;j++){
   put(tube,0xd1c394,5+j*.28,y+level+.12,10.9,.09,.2,.09)
   put(tube,[0xb2512f,0x20454a,0xcfa43b][(j+6)%3],5+j*.28,y+level+.22,10.9,.095,.05,.095)
  }
 }
 for(let i=0;i<6;i++){
  put(trunk,0x2c3836,6.23+i*.1,y+1.22,9.65,.029,2.28,.03)
  put(tube,0xc29a52,6.23+i*.1,y+.57+i*.09,9.57,.083,.069,.083).rotation.z=PI/2
 }
 finishTackle()
}

function drawBreach(){
 const b=battle
 if(!b||state!=='fight')return
 if(diving){hook.visible=false;return}
 if(b.jump==null)return
 const age=t-b.jump
 if(age>.66){
  if(age<2){puff(bob.position,0xddf8ff,15,true);fx('splash')}
  b.jump=null;hook.visible=false;return
 }
 const u=age/.66
 hook.position.copy(bob.position)
 hook.position.y+=(4+min(4,Math.sqrt(kg)))*u*(1-u)
 hook.scale.setScalar(cm/hook.userData.spanCm)
 hook.rotation.set(0,angle,(u-.5)*2.5)
 hook.visible=true
}
function marketValue(){
 return state==='caught'&&(inCoast||hook===fish[0])&&!catches.at(-1).sold?Math.round(8+kg*6):0
}
function sellCatch(){
 const price=marketValue()
 if(!price)return
 const c=catches.at(-1)
 c.coins+=price;c.sold=true
 localStorage.setItem(slotKey('fh27'),JSON.stringify(catches))
 refreshKit();reset('Catch sold · +'+currency(price))
}
function launchRamps(){
 for(const [a,b,heading] of [[145,-12,PI/2],[-157,-7,0],[-341,-12,0]]){
  for(let n=0;n<16;n++){
   const A=a+sin(heading)*(n*.35-3),B=b-cos(heading)*(n*.35-3)
   const h=ground(A,B)
   if(h<-.3)continue
   const board=put(box,0xbcb2a1,A,h+.028,B,3.7,.092,.335)
   board.rotation.y=-heading;board.material.map=maps.soil;board.receiveShadow=true
  }
  trailMarker(a+3.1*cos(heading),b+3.1*sin(heading),-heading,'BOAT RAMP')
 }
}
function dockNearby(){
 if(!ride||ride.v.kind!=='boat'||inCoast)return null
 return destinations.find(([name,a,b])=>['Fernwater','Lake Wattle','Blackwood Dam'].includes(name)&&Math.hypot(x-a,z-b)<10)
}
function trailBike(){
 const g=new T.Group(),wheels=[],frame=0xc25a31,metal=0xabb1ac,tyre=0x222625
 const V3=(x,y,z)=>new V(x,y,z)
 function bar(a,b,r,color,parent=g){
  const part=put(tube,color,0,0,0,1,1,1,parent)
  bridgePart(part,a,b,r);part.castShadow=true
  return part
 }
 const front=V3(0,.36,-.64),back=V3(0,.36,.64),post=V3(0,.92,.19),crank=V3(0,.38,.06),fork=V3(0,.86,-.45)
 const rim=new T.TorusGeometry(.33,.036,8,32)
 for(const p of [front,back]){
  const w=new T.Group();g.add(w);w.position.copy(p)
  mesh(rim,tyre,w).rotation.y=PI/2
  for(let k=0;k<10;k++)bar(V3(0,0,0),V3(0,.32*sin(k*PI/5),.32*cos(k*PI/5)),.005,metal,w)
  wheels.push(w)
 }
 for(const [p,q] of [[post,crank],[post,back],[back,crank],[fork,crank],[fork,post],[front,fork]])bar(p,q,.026,frame)
 bar(fork,V3(0,1.14,-.39),.026,metal)
 bar(V3(-.32,1.14,-.39),V3(.32,1.14,-.39),.022,tyre)
 put(sphere,tyre,0,.936,.19,.116,.051,.166,g)
 const rider=angler.clone();rider.traverse(o=>{if(o.isMesh)o.material=o.material.clone()});g.add(rider);rider.visible=true;rider.position.set(0,.136,.39);rider.rotation.set(-.23,0,0);rider.scale.setScalar(1)
 const knees=[]
 for(const {leg,arm,sign} of limbs){
  for(const part of [arm,leg])rider.children[angler.children.indexOf(part)].visible=false
  const shoulder=V3(.245*sign,1.48,.067),elbow=V3(.308*sign,1.22,-.071),hand=V3(.281*sign,1.14,-.39)
  bar(shoulder,elbow,.086,0x305f54);bar(elbow,hand,.059,0xc58a60)
  put(sphere,0xc58a60,...hand.toArray(),.071,.069,.076,g)
  const hip=V3(.121*sign,.98,.19),foot=put(sphere,0x302922,0,0,0,.086,.065,.146,g)
  const upper=bar(hip,post,.105,0x374346),lower=bar(hip,post,.079,0x374346)
  knees.push(()=>{const a=wheels[0].rotation.x*.42+(sign>0?PI:0)
   foot.position.set(.15*sign,.424+.148*cos(a),.06+.148*sin(a))
   const knee=hip.clone().lerp(foot.position,.5)
   const D=hip.distanceTo(foot.position),offset=Math.sqrt(max(0,.425**2-D*D/4))
   knee.addScaledVector(V3(0,hip.z-foot.position.z,foot.position.y-hip.y).normalize(),offset)
   bridgePart(upper,hip,knee,.105);bridgePart(lower,knee,foot.position,.079)
  })
 }
 g.userData.occupants=g.children.slice(g.children.indexOf(rider))
 g.userData.pedal=()=>knees.forEach(move=>move())
 g.userData.wheels=wheels
 return g
}

// Staff stand behind their own counters. Remote shopping stays available on the trail.
const shopTeam=[
 {id:'tackle',name:'Mia',role:'Gumtree Tackle',a:4.8,b:10.49,y:.02,shirt:0x337e77,cap:0xe9b352,skin:0xd49369,hair:0x4c3023},
 {id:'boat',name:'Finn',role:'Bend Marine',a:-4.6,b:14.44,y:.21,shirt:0x306998,cap:0xf5e6b4,skin:0x985637,hair:0x302520},
 {id:'ute',name:'Riley',role:'Ridge Motors',a:4.6,b:14.44,y:.21,shirt:0xa64029,cap:0x26343b,skin:0xe3ab80,hair:0x754427},
 {id:'store',name:'Hazel',role:'Gumtree Field',a:-9,b:26.09,y:.2,shirt:0x686b36,cap:0xcb6936,skin:0xad704e,hair:0x292622}
]
function buildShopTeam(){
 for(const [i,p] of shopTeam.entries()){
  const finish=stageStore(i),g=p.model=new T.Group(),head=p.head=new T.Group()
  scene.add(g);g.add(head)
  g.name=p.name+' · '+p.role
  const h=p.floor=ground(i===0?5:i===3?-9:Math.sign(p.a)*6,i===0?10.5:i===3?26:16)+p.y
  g.position.set(p.a,h,p.b)
  const oval=(color,a,b,c,w,d,l,parent=g)=>part(parent,sphere,color,a,b,c,w,d,l)
  const dark=0x203032
  oval(p.shirt,0,1.16,0,.29,.385,.17)
  oval(dark,0,.88,0,.238,.157,.158)
  oval(p.skin,0,1.485,0,.093,.117,.1)
  head.position.y=1.65
  oval(p.skin,0,0,0,.157,.2,.151,head)
  oval(p.hair,0,.03,.055,.166,.19,.134,head)
  oval(p.skin,0,-.033,-.145,.027,.033,.024,head)
  oval(0x7c3f35,0,-.095,-.131,.043,.008,.01,head)
  if(i===0||i===3)oval(p.hair,0,-.121,.139,.157,.222,.088,head)
  if(i===1)oval(p.hair,0,-.131,-.042,.128,.088,.097,head)
  oval(p.cap,0,.132,.004,.18,.116,.183,head)
  oval(p.cap,0,.103,-.137,.168,.023,.158,head)
  part(head,box,0xffefcc,0,.157,-.171,.064,.041,.015)
  part(g,box,0xffe9ad,.128,1.337,-.145,.109,.05,.019)
  part(g,box,dark,.128,1.338,-.156,.071,.009,.006)
  if(i===0)part(g,box,0x213e43,0,1.03,-.163,.391,.424,.036)
  p.arms=[]
  for(const side of [-1,1]){
   oval(p.skin,side*.152,-.016,0,.028,.055,.027,head)
   oval(0x28211e,side*.064,.009,-.14,.016,.019,.013,head)
   oval(p.hair,side*.065,.052,-.142,.035,.008,.009,head)
   oval(dark,side*.12,.49,0,.107,.46,.12)
   oval(0x342923,side*.12,.075,-.045,.116,.079,.18)
   const arm=new T.Group();arm.position.set(side*.249,1.386,0);g.add(arm)
   oval(p.shirt,0,-.133,0,.099,.202,.098,arm)
   const fore=new T.Group();fore.position.y=-.284;arm.add(fore)
   oval(p.skin,0,-.141,0,.068,.183,.069,fore)
   oval(p.skin,0,-.33,0,.071,.091,.052,fore)
   p.arms.push({arm,fore,side})
  }
  if(i===1||i===2){
   const desk=put(box,0x997454,p.a,h+.476,p.b-.54,1.35,.95,.52)
   desk.material.map=maps.plank;desk.castShadow=true
   put(box,dark,p.a,h+.983,p.b-.54,1.49,.074,.61)
   obstacles.push([p.a,p.b-.54,.68])
  }
  obstacles.push([p.a,p.b,.42])
  const top=h+(i===0?1.023:i===3?1.096:1.02)
  const padZ=p.b-(i===3?.67:.49)
  put(box,0x283837,p.a-.4,top+.12,padZ,.23,.235,.07).rotation.x=-.32
  put(box,0xefe5c6,p.a+.19,top+.016,padZ,.28,.025,.19)
  finish();p.a=g.position.x;p.b=g.position.z;p.floor=g.position.y
  p.waveUntil=0;p.near=false
 }
}
function clerkHere(){
 if(inCoast||ride||diving||fieldMode||state!=='ready')return null
 return shopTeam.find(p=>z<p.b+.17&&Math.hypot(x-p.a,z-p.b)<3.5)||null
}
function updateClerks(){
 const current=clerkHere()
 talkBtn.hidden=!current
 if(current){
  talkBtn.textContent='Talk to '+current.name
  outdoors.hidden=tackle.hidden=true
  if(t>=until)hint.textContent=current.role+' · '+(desktop.matches?'E to talk':'Tap to talk')
 }
 for(const [i,p] of shopTeam.entries()){
  const g=p.model,near=p===current
  g.visible=!inCoast&&Math.hypot(x-p.a,z-p.b)<52
  if(!g.visible){p.near=false;continue}
  if(near&&!p.near)p.waveUntil=t+1.55
  p.near=near
  const phase=t*2+i,hello=near&&t<p.waveUntil
  g.position.y=p.floor+.006*sin(phase)
  p.head.rotation.y=near?clamp(Math.atan2(p.a-x,p.b-z),-.82,.82):.24*sin(.7*phase)
  p.head.rotation.x=near?.05*sin(phase*2):-.23+.07*sin(phase)
  for(const {arm,fore,side} of p.arms){
   const waving=hello&&side===1
   arm.rotation.z=side*(waving?1.2:.06)
   arm.rotation.x=waving?.28:.32+.065*sin(phase+side)
   fore.rotation.x=waving?.3:1.17+.19*sin(phase*1.73+side)
   fore.rotation.z=waving?1.61+.41*sin(phase*5):-.21*side
  }
 }
}
function talkToClerk(){
 const p=clerkHere()
 if(!p||shop.open||logbook.open)return
 if(p.id==='tackle')openShop()
 else openOutdoors(p.id)
}
function clerkGreeting(id,receipt){
 const p=clerkHere()
 if(!p||p.id!==id)return
 const greeting={
  tackle:catches.length?'Welcome back! Your last catch was a '+catches.at(-1).cm+' cm '+catches.at(-1).name+'. Need anything for the next one?':'First trip? Try a worm by the jetty. Release in the green band to hit your mark.',
  boat:trips.garage.some(n=>fleet.some(v=>v.kind==='boat'&&v.name===n))?'Head to a boat ramp and choose Launch from your garage.':'The Reed kayak is a good first boat. Equip your rod to anchor it.',
  ute:'The trail bike is handy for short trips. Take a ute to carry meals to camp.',
  store:trips.photos.length?'You have '+trips.photos.length+' of the five wildlife photos. The field glasses help with the rest.':'Try the photo challenge. Each new species earns '+currency(25)+'.'
 }
 const card=document.createElement('div')
 card.className='clerkCard';card.setAttribute('role','status')
 const title=document.createElement('strong')
 title.textContent=p.name+' · '+p.role
 card.append(title,document.createTextNode(receipt||greeting[id]))
 shop.querySelector('.tabs').before(card)
}
