'use strict'
const fleet=[
 {name:'Reed kayak',kind:'boat',cost:60,speed:5.6,color:0xe49430},
 {name:'Wattle tinny',kind:'boat',cost:210,speed:10,color:0x7ba1a9},
 {name:'Tournament 450',kind:'boat',cost:480,speed:15,color:0xc14335},
 {name:'Paddock ute',kind:'ute',cost:115,speed:13,color:0x89905b},
 {name:'Ridge 4WD',kind:'ute',cost:340,speed:19,color:0xad5230},
 {name:'Bush trail bike',kind:'bike',cost:40,speed:9,color:0xc25a31},
 {name:'Outback MX 250',kind:'bike',motor:true,cost:2750,speed:23,color:0xde481e}
]
const challenges=['Rabbit','Swamp wallaby','Pacific black duck','Magpie','Fallow deer']
let ride=null,fieldMode='',fieldTarget=null,fieldAnimals=[],deer=[],lastFieldAction=-10
const fieldKit=[
 {name:'Field glasses',cost:35,detail:'Extra zoom on foot in Wildlife mode and distance readings for centred animals.'},
 {name:'Quiet boots',cost:45,detail:'Deer tolerate closer approaches while you walk.'}
]
function expeditionData(saved){
 return {garage:[],photos:[],harvests:0,kit:[],bucks:0,bestRack:0,prizes:0,event:null,lastEvent:null,depth:0,meals:3,cargo:0,pitchSite:0,fedUntil:0,...saved}
}
function vehiclePrice(v){
 return [1250,4800,12500,3900,9500,440,2750][fleet.indexOf(v)]
}
function expeditionBalance(){
 return trips.prizes-properties.reduce((sum,p)=>sum+(ownsLand(p)?p.price:0),0)-(trips.tent?2500:0)+trips.harvests*55+trips.bucks*45-fieldKit.reduce((sum,k)=>sum+(trips.kit.includes(k.name)?k.cost:0),0)+trips.photos.length*25-fleet.reduce((sum,v)=>sum+(trips.garage.includes(v.name)?(trips.paid?.[v.name]??v.cost):0),0)
}
let contactMap
function vehicleModel(v){
 const model=buildVehicle(v)
 vehicleTrim(model,v)
 if(v.kind==='ute'){
  if(!contactMap){
   const c=document.createElement('canvas');c.width=c.height=64
   const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32)
   gradient.addColorStop(0,'#000b');gradient.addColorStop(.58,'#0008');gradient.addColorStop(1,'#0000')
   ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);contactMap=new T.CanvasTexture(c)
  }
  const contact=mesh(new T.PlaneGeometry(3.25,5.85),new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false}),model)
  contact.rotation.x=-PI/2;contact.position.y=.058
 }
 model.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.transparent||!o.geometry.attributes.uv)return
  const m=o.material
  if(!m.map&&o.parent===model&&o.geometry!==sphere){
   finishSurface(m,maps.steel,.003,.49)
   m.color.multiplyScalar(2.65)
  }
 })
 return model
}
function buildVehicle(v){
 if(v.kind==='bike')return trailBike(v.motor)
 const g=new T.Group(),paint=v.color,dark=0x263335,metal=0xb2bdb9
 const wheels=[]
 function block(c,a,b,d,w,h,l){
  const o=put(box,c,a,b,d,w,h,l,g)
  o.castShadow=o.receiveShadow=true
  return o
 }
 if(v.kind==='ute'){
  block(dark,0,.47,0,1.53,.26,3.71)
  block(paint,0,.79,-.69,1.85,.55,2.85)
  const glass=block(0x263d48,0,1.39,-.39,1.68,.74,1.73)
  glass.material=glass.material.clone();Object.assign(glass.material,{transparent:true,opacity:.24,depthWrite:false})
  const driver=angler.clone()
  driver.visible=true;driver.rotation.set(0,0,0);driver.position.set(.39,.22,-.14);driver.scale.setScalar(.83);g.add(driver);g.userData.occupants=[driver]
  for(const {arm,leg} of limbs){
   driver.children[angler.children.indexOf(arm)].rotation.set(1.14,0,0)
   const thigh=driver.children[angler.children.indexOf(leg)]
   articulateKnee(thigh)
   thigh.rotation.set(1.36,0,0);thigh.knee.rotation.x=-1.16
  }
  block(paint,0,1.82,-.39,1.88,.14,1.85)
  block(dark,0,.68,1.32,1.77,.15,1.56)
  block(paint,0,.86,2.06,1.86,.53,.11)
  block(metal,0,.49,-2.15,1.97,.15,.16)
  block(dark,0,.81,-2.13,.97,.32,.08)
  for(let i=0;i<4;i++)block(metal,0,.7+i*.073,-2.18,.82,.025,.023)
  for(const side of [-1,1]){
   block(paint,.88*side,.88,1.25,.095,.48,1.67)
   for(const z of [-1.19,.4])block(paint,side*.83,1.39,z,.105,.75,.12)
   block(0xffedbc,.707*side,.87,-2.15,.337,.22,.08)
   block(0xc73a1b,.77*side,.88,2.13,.18,.25,.09)
   block(dark,side*1.01,1.35,-.96,.24,.16,.11)
   for(let j=0;j<3;j++)block(j===0?0xd5c59e:dark,side*.934,.73+j*.055,-.55,.012,.026,2.4-j*.2)
   block(0xb82918,side*.75,.89,2.13,.21,.27,.04)
   block(metal,side*.953,.96,.12,.044,.056,.25)
   for(const z of [-1.35,1.38]){
    const axle=new T.Group();g.add(axle);axle.position.set(.934*side,.42,z)
    put(tube,0x151819,0,0,0,.429,.305,.429,axle).rotation.z=PI/2
    put(tube,metal,side*.158,0,0,.237,.047,.237,axle).rotation.z=PI/2
    for(let i=0;i<6;i++)put(sphere,dark,side*.186,.14*sin(i*PI/3),.14*cos(i*PI/3),.021,.039,.039,axle)
    wheels.push(axle)
   }
  }
  // Cab pillars, a ribbed tray, tailgate fittings and bumper.
  for(const side of [-1,1]){
   for(const end of [-1.2,.43])block(paint,side*.837,1.395,end,.081,.76,.083)
   block(0xffb14a,side*.72,.934,2.14,.21,.054,.04)
   block(metal,side*.62,.65,2.131,.22,.048,.046)
   block(dark,side*.908,1.13,1.27,.064,.053,1.51)
   block(dark,side*.392,1.16,.22,.51,.58,.14)
  }
  for(let i=-5;i<=5;i++)block(0x39474c,i*.14,.775,1.28,.045,.04,1.32)
  block(metal,0,.48,2.16,1.93,.16,.16)
  block(dark,0,.987,2.14,.32,.089,.04)
  block(0xe4cb87,0,.624,2.14,.41,.12,.032)
  block(0xdb4739,0,1.78,.51,.4,.046,.035)
  // One draw call for all opaque body panels, independent of wheels and glass.
  const panels=g.children.filter(o=>o.geometry===box&&!o.material.transparent)
  const batch=new T.InstancedMesh(box,new T.MeshStandardMaterial({roughness:.55,metalness:.18}),panels.length)
  panels.forEach((o,i)=>{
   o.updateMatrix();batch.setMatrixAt(i,o.matrix)
   batch.setColorAt(i,o.material.color.clone().multiplyScalar(1.38));g.remove(o)
  })
  batch.castShadow=batch.receiveShadow=true;g.add(batch)
  if(v.speed>15){
   block(dark,0,1.98,-.28,1.63,.11,1.65)
   for(let i=-2;i<=2;i++)block(0xffe3a7,i*.291,2.08,-1.13,.21,.14,.1)
  }
 }else{
  const kayak=v===fleet[0],w=kayak?.5:.92
  const hull=new T.Shape()
  hull.moveTo(0,-2.02);hull.quadraticCurveTo(w,-1.4,w,.15)
  hull.lineTo(w*.86,1.59);hull.lineTo(-w*.86,1.59);hull.lineTo(-w,.15);hull.quadraticCurveTo(-w,-1.4,0,-2.02)
  const shell=mesh(new T.ExtrudeGeometry(hull,{depth:.31,bevelSize:.064,bevelThickness:.055,bevelSegments:3}),paint,g)
  shell.rotation.x=PI/2;shell.position.y=.29;shell.castShadow=true
  block(dark,0,.31,.38,w*1.48,.078,2)
  for(const s of [-1,1])block(metal,s*w*.83,.375,.44,.057,.12,2.32)
  block(0x765f42,0,.43,.18,w*1.54,.16,.4)
  if(kayak){
   block(dark,0,.535,.18,.61,.09,.46)
   block(dark,0,.67,.44,.57,.32,.08)
   g.userData.row=createPaddler(g,paint)
  }else{
   const seat=createPaddler(g,paint);seat.paddle.visible=false;g.userData.occupants.shift()
   g.userData.row={pose:r=>seat.pose({...r,stroke:0,effort:0})}
   block(0xc6cfba,-.38,.59,1.11,.51,.39,.56)
   block(0x335b65,-.38,.81,1.11,.54,.07,.59)
   for(const side of [-1,1])block(metal,side*.74,.5,.05,.035,.04,1.43)
   block(dark,0,.36,1.79,.39,1.09,.32)
   block(paint,0,.78,1.79,.5,.41,.54)
   block(0x3d5d67,.44,.67,-.64,.52,.67,.32)
   block(metal,.43,1.03,-.64,.61,.055,.42)
  }
 }
 g.userData.wheels=wheels
 return g
}
function createPaddler(g,paint){
 const paddle=new T.Group(),limbSet=new T.Group()
 g.add(paddle,limbSet);g.userData.occupants=[paddle,limbSet]
 const axis=new T.Vector3(0,1,0),arms=[]
 function segment(color,width){
  const m=put(sphere,color,0,0,0,width,1,width,limbSet)
  m.castShadow=true
  const align=(a,b)=>{
   m.position.lerpVectors(a,b,.5)
   m.scale.y=a.distanceTo(b)*.5+width*.47
   m.quaternion.setFromUnitVectors(axis,b.clone().sub(a).normalize())
  }
  align.mesh=m;return align
 }
 put(sphere,0x243339,0,0,0,1.21,.024,.024,paddle)
 for(const s of [-1,1]){
  const blade=put(sphere,paint,s*1.22,0,0,.319,.123,.029,paddle)
  blade.castShadow=true
  put(sphere,0xffda88,s*1.18,0,-.027,.238,.014,.009,paddle)
  put(sphere,0x283236,s*.86,0,0,.024,.058,.058,paddle)
  const hip=new T.Vector3(s*.13,.61,.18),knee=new T.Vector3(s*.187,.72,-.218)
  segment(0x374346,.115)(hip,knee)
  segment(0x46504c,.094)(knee,new T.Vector3(s*.16,.475,-.56))
  put(sphere,0x302920,s*.16,.46,-.616,.101,.089,.168,limbSet)
  arms.push({s,upper:segment(0x305f54,.096),lower:segment(0xc58a60,.067),
   hand:put(sphere,0xb4744e,0,0,0,.069,.079,.064,limbSet)})
 }
 return {paddle,pose(r){
  const a=r.stroke,k=r.effort
  paddle.position.set(.105*k*sin(a),.891+.037*k*cos(2*a),-.22)
  paddle.rotation.set(0,-.44*k*cos(a),.842*k*sin(a),'YXZ')
  if(!stowed){
   paddle.position.set(0,.463,1.14)
   paddle.rotation.set(0,0,0)
  }
  for(const {s,upper,lower,hand} of arms){
   upper.mesh.visible=lower.mesh.visible=hand.visible=stowed
   if(!stowed)continue
   const shoulder=new T.Vector3(s*.245,1.108,.18)
   const grip=hand.position.set(s*.346,0,0).applyQuaternion(paddle.quaternion).add(paddle.position)
   const line=grip.clone().sub(shoulder)
   const bend=new T.Vector3(s*.64,-1,.38).projectOnPlane(line).normalize()
   const elbow=shoulder.clone().lerp(grip,.5).addScaledVector(bend,Math.sqrt(Math.max(0,.33**2-line.lengthSq()/4)))
   upper(shoulder,elbow);lower(elbow,grip)
  }
  limbSet.visible=state!=='caught'
 }}
}
function buildHuntingStore(){
 const lodge=new T.Group();lodge.userData.fixture=true;scene.add(lodge)
 lodge.position.set(-9,ground(-9,26),26)
 function timber(a,b,d,w,h,l,c=0x966344){
  const m=put(box,c,a,b,d,w,h,l,lodge)
  m.castShadow=m.receiveShadow=true
  m.material.map=maps.plank
  return m
 }
 timber(0,.1,0,6,.2,4.8)
 for(let j=0;j<12;j++)timber(0,.32+j*.22,2,5.7,.213,.18,j%2?0xaa7954:0x98714d)
 for(const s of [-1,1]){
  for(const d of [-2,2])timber(s*2.74,1.57,d,.22,3,.22,0x704127)
  const roof=timber(s*1.61,3.36,0,3.48,.18,5.25,0x698578)
  roof.rotation.z=-s*.32;finishSurface(roof.material,maps.roof,.025,.47)
  timber(s*2.72,.7,0,.14,1,4)
  for(let i=0;i<3;i++)timber(s*1.86,1+i*.55,1.66,1.55,.09,.56)
  for(let j=0;j<3;j++){
   const a=s*(1.36+j*.47)
   timber(a,1.25,1.66,.39,.42,.37,0x6a7647)
   timber(a,1.25,1.46,.1,.42,.03,0xc69862)
   put(trunk,0xcb7f39,a,1.79,1.61,.138,.38,.14,lodge)
  }
  const lamp=put(new T.SphereGeometry(.13,12,8),0xffcf72,s*2.44,2.52,-2,.95,1.5,.95,lodge)
  lamp.material.emissive.setHex(0xffb448)
  timber(s*2.44,2.82,-2,.24,.25,.24,0x33291d)
 }
 timber(0,2.86,-2,5.8,.38,.23)
 timber(0,.7,-.7,4.76,1,.8,0x65402d)
 timber(0,1.24,-.7,4.94,.11,1,0xb58857)
 timber(0,1.92,1.74,1.55,1.66,.1,0x344638)
 const crest=new T.Group();lodge.add(crest);crest.position.set(0,1.09,1.44)
 rack(crest,6)
 for(let a=-2.5;a<=2.5;a+=.5){
  obstacles.push([-9+a,25.3,.55],[-9+a,28,.35])
 }
 for(const s of [-1,1])for(let d=-2;d<=2;d+=.5)obstacles.push([-9+s*2.74,26+d,.3])

}
function buildDealers(){
 const finishLodge=stageStore(3);buildHuntingStore();finishLodge()
 for(const [a,v,title] of [[-6,fleet[1],'BOAT SALES'],[6,fleet[3],'UTE SALES']]){
  const finish=stageStore(a<0?1:2),h=ground(a,16)
  finishSurface(put(box,0xbdafa0,a,h+.1,16,5.9,.2,4.7).material,maps.concrete,.018)
  for(const s of [-1,1])for(const d of [-1,1]){
   put(box,0x765638,a+s*2.72,h+1.52,16+d*2,.132,3.08,.132)
   obstacles.push([a+s*2.72,16+d*2,.35,true])
  }
  const roof=put(box,a<0?0x448574:0xb96748,a,h+3.1,16,6.18,.23,4.88)
  roof.castShadow=true;finishSurface(roof.material,maps.roof,.022,.54)
  const display=vehicleModel(v);occupied(display,false);display.userData.fixture=true
  scene.add(display);display.rotation.y=PI/2;display.position.set(a,h+.23,16)
  obstacles.push([a-1,16,1.36],[a+1,16,1.36])
  trailMarker(a+Math.sign(a)*2.7,13.5,PI,title);finish()
 }
}
function dealerAt(){
 if(Math.hypot(...storeLocal(3,x,z))<4.8)return 'store'
 if(Math.hypot(...storeLocal(x<0?1:2,x,z))<4.8)return x<0?'boat':'ute'
 return ''
}
function vehicleClear(v,a,b,heading){
 for(const [other,m] of parked)if(other!==v&&m.parent===(inCoast?coast.scene:scene)&&Math.hypot(a-m.position.x,b-m.position.z)<2.6)return false
 if(inCoast)return v.kind==='boat'&&Math.abs(a)<oceanLimits.side&&b< -5&&b> -oceanLimits.boat
 if(v.kind==='ute'&&Math.abs(a)<130&&b>466&&b<640)return false
 const boat=v.kind==='boat',r=boat&&v===fleet[0]?.54:.97
 for(const side of [-r,0,r])for(const d of [-1.72,0,1.72]){
  const A=a+cos(heading)*side+sin(heading)*d,B=b+sin(heading)*side-cos(heading)*d
  if(boat?(radiusAt(A,B)>.985||deckAt(A,B)):(!walkable(A,B,ride?.v===v)||deckAt(A,B)||inTent(A,B)))return false
 }
 // Wildlife steers clear of moving vehicles. Keep spawn points clear too.
 return ride?.v===v||!fieldAnimals.some(o=>o.visible&&o.position.y<(boat?0:ground(a,b))+3.4&&Math.hypot(o.position.x-a,o.position.z-b)<2.65)
}
function findParking(v){
 if(v.kind==='boat'){
  if(radiusAt(x,z)>1.32)return null
  for(let d=2.3;d<=11;d+=.5){
   const a=x+sin(yaw)*d,b=z-cos(yaw)*d
   if(vehicleClear(v,a,b,yaw))return [a,b]
  }
  return null
 }
 for(const angle of [yaw,yaw+PI/2,yaw-PI/2,yaw+PI])for(const distance of [0,3,5]){
  const a=x+sin(angle)*distance,b=z-cos(angle)*distance
  if(vehicleClear(v,a,b,yaw))return [a,b]
 }
 return null
}
function messageField(s){
 notice=s;until=t+3
}
function startRide(v,board=false){
 if(state!=='ready'||ride||!trips.garage.includes(v.name))return
 const saved=board&&trips.parking[v.name]
 const pos=saved?[saved.a,saved.b]:findParking(v)
 if(!pos){messageField(v.kind==='boat'?'Stand on the bank and face open water':'Find a wider spot on dry land');return}
 setFieldMode('');setDive(false)
 const model=collectRide(v)
 scene.add(model)
 if(saved)targetYaw=yaw=saved.heading
 ride={v,model,heading:yaw,origin:[x,z],oldView:third,velocity:0,stroke:0,effort:0}
 if(!third)toggleView()
 stowed=true
 x=pos[0];z=pos[1];feet=v.kind==='boat'?.38:ground(x,z)
 vertical=0;positionRide();saveTrip()
 messageField(v===fleet[0]?'Paddle with WASD or the stick · Equip rod to fish':v.kind==='boat'?'Equip rod to anchor and fish':'Drive with WASD or the joystick')
}
function positionRide(){
 if(!ride)return
 ride.model.position.set(x,ride.v.kind==='boat'?.012*sin(t*2):feet,z)
 ride.model.userData.row?.pose(ride)
 ride.model.userData.pedal?.()
 if(inCoast){floatBoat();return}
 ride.model.rotation.y=-ride.heading
 ride.model.rotation.z=ride.v.kind==='boat'?.012*sin(t*1.65):0
}
function leaveRide(){
 if(!ride||state!=='ready'||ride.airborne)return
 const {model,origin,oldView,v}=ride
 let safe=origin
 for(let d=1.68;d<4.5;d+=.65){
  const options=Array.from({length:12},(_,i)=>[x+d*cos(i*PI/6),z+d*sin(i*PI/6)])
  const candidate=options.find(([a,b])=>walkable(a,b)&&!deckAt(a,b))
  if(candidate){safe=candidate;break}
 }
 const dock=dockNearby()
 if(dock)safe=dock.slice(1,3)
 model.rotation.set(0,-ride.heading,0);if(v.kind!=='boat')model.position.y=rideFloor(x,z)
 parkVehicle(ride,false)
 ride=null;x=safe[0];z=safe[1];feet=ground(x,z);vertical=0
 if(third!==oldView)toggleView()
 saveTrip();messageField('Parked · Walk up to enter or call from Garage')
}
function bikeAction(){
 if(!ride?.v.motor||state!=='ready')return
 if(!ride.airborne){
  ride.lift=4.8;ride.airborne=true
 }else if(ride.lift>1&&!ride.trick){
  ride.trick=ride.steer<0?-1:1
  ride.tabletop=!!(keys.ShiftLeft||keys.ShiftRight||ride.mono)
  ride.trickTime=0
  ride.trickLength=min(.72,.16+ride.lift*.12)
 }
}
function rideFloor(a,b){return ground(a,b)+rockRise(a,b)}
function suspension(r,dt,oldRise){
 const rise=rockRise(x,z),floor=ground(x,z)+rise,speed=Math.abs(r.velocity)
 if(!r.airborne&&rise>oldRise&&dt>0){
  r.rampSpeed=min(6.4,speed*.52,max((r.rampSpeed||0)*Math.exp(-dt*1.45),(rise-oldRise)/dt))
 }
 if(!r.airborne&&oldRise>.1&&rise<oldRise&&r.rampSpeed>1.25&&speed>4){
  r.airborne=true;r.lift=r.rampSpeed;r.rampSpeed=0
 }
 if(r.airborne){
  r.lift-=11.4*dt
  feet+=r.lift*dt
  if(feet<=floor&&r.lift<=0){
   feet=floor;r.airborne=false;r.lift=0;r.trick=0;r.rampSpeed=0
  }else feet=max(feet,floor)
 }else{
  feet=floor
  if(rise<.01||speed<3)r.rampSpeed=0
 }
}
function drive(dt,f,s){
 const r=ride,v=r.v,enabled=state==='ready'&&stowed&&!diving
 if(!enabled){r.velocity=0;positionRide();return}
 const wet=v.kind==='boat',bike=v.kind==='bike'
 r.steer=((r.steer||0)-s)*Math.exp(-dt*(wet?4:10))+s
 const ute=v.kind==='ute',previous=r.velocity
 const steeringAngle=r.steer*(.58-.31*min(1,Math.abs(previous)/v.speed))
 const turn=dt*(ute?previous*Math.tan(steeringAngle)/2.73:r.steer*(previous<-.2?-1:1)*1.98)
 const heading=r.heading+turn
 if(turn&&vehicleClear(v,x,z,heading)){r.heading=heading;targetYaw+=turn}
 const traction=v.kind==='ute'&&!nearTrack(x,z,2.45)?.72:1
 if(ute){
  const goal=v.speed*traction*clamp(f,-.42,1)
  const braking=f*previous<0
  const rate=braking?11:!f?3.6:previous>goal&&f>0?4.5:5.9*traction
  r.velocity+=clamp((braking?0:goal)-previous,-rate*dt,rate*dt)
  for(const wheel of r.model.userData.wheels){
   wheel.rotation.order='YXZ'
   wheel.rotation.y=wheel.position.z<0?-steeringAngle:0
  }
 }else r.velocity+=(v.speed*traction*clamp(f,-.56,1)-r.velocity)*(1-Math.exp(-dt*(f*r.velocity<0?6:f?(wet?1.35:2.45):wet?.96:2.9)))
 const oldRise=wet?0:rockRise(x,z)
 const steps=Math.ceil(Math.abs(r.velocity*dt)/.19)
 for(let k=0;k<steps;k++){
  const d=r.velocity*dt/steps
  const a=x+d*sin(r.heading),b=z-d*cos(r.heading)
  if(!vehicleClear(v,a,b,r.heading)){r.velocity=0;break}
  x=a;z=b
  for(const wheel of r.model.userData.wheels)wheel.rotation.x-=d/.42
 }
 if(v.kind==='boat'&&!f&&!s){
  const drift=dt*windKph*.005
  if(vehicleClear(v,x+drift,z-drift*.4,r.heading)){x+=drift;z-=drift*.4}
 }
 if(v===fleet[0]){
  const power=Math.min(1,Math.hypot(f,s))
  r.effort+=(power-r.effort)*(1-Math.exp(-dt*7))
  if(power)r.stroke+=dt*(f<0?-1:1)*(3.3+1.5*power)
 }
 if(!wet)suspension(r,dt,oldRise)
 positionRide()
 if(ute){
  const u=sin(r.heading),v=cos(r.heading),body=r.model
  const grade=r.airborne?r.lift*.11:rideFloor(x+u*1.36,z-v*1.36)-rideFloor(x-u*1.36,z+v*1.36)
  const bank=ground(x+v*.9,z+u*.9)-ground(x-v*.9,z-u*.9)
  const acceleration=clamp((r.velocity-previous)/max(.001,dt),-11,6)
  const blend=1-Math.exp(-dt*9)
  r.tilt=(r.tilt||0)+(Math.atan2(grade,2.72)+acceleration*.004-(r.tilt||0))*blend
  r.roll=(r.roll||0)+(Math.atan2(bank,1.8)+clamp(turn*r.velocity/max(.001,dt),-12,12)*.007-(r.roll||0))*blend
  body.rotation.set(r.tilt,-r.heading,r.roll,'YXZ')
  return
 }
 if(!wet){
  const dx=sin(r.heading)*.65,dz=-cos(r.heading)*.65
  r.model.rotation.order='YXZ'
  const pitch=r.airborne?clamp(r.lift*.051,-.41,.41):Math.atan2(rideFloor(x+dx,z+dz)-rideFloor(x-dx,z-dz),1.3)
  const mono=v.motor&&!r.airborne&&(keys.ShiftLeft||keys.ShiftRight||r.mono)&&r.velocity>2
  r.wheelie=(r.wheelie||0)+((mono?.79:0)-(r.wheelie||0))*(1-Math.exp(-7*dt))
  r.model.rotation.x=pitch+r.wheelie
  r.model.position.y+=.64*sin(r.wheelie)
  if(r.trick){
   r.trickTime+=dt
   const whip=sin(PI*min(1,r.trickTime/r.trickLength))*r.trick
   r.model.rotation.y+=whip*(r.tabletop?.44:1.32);r.model.rotation.z+=whip*(r.tabletop?1.48:.74)
  }
 }
 r.model.rotation.z+=(bike?-.4:wet?-.09:.055)*r.steer*r.velocity/v.speed
}
// Build each rack as a single mesh with curved beams and tapered ivory tips.
function rack(parent,points){
 const vertices=[],colours=[]
 function branch(a,b,r,s){
  const axis=b.clone().sub(a).normalize()
  const u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u)
  a=a.clone().addScaledVector(axis,-r*.47)
  b=b.clone().addScaledVector(axis,s*.47)
  function ring(p,radius,i){
   const q=p.clone().addScaledVector(u,radius*cos(i*PI/4)).addScaledVector(v,radius*sin(i*PI/4))
   vertices.push(q.x,q.y,q.z)
   const c=new T.Color(0x744124).lerp(new T.Color(0xffebbb),Math.min(1,(p.y-.42)*1.2))
   colours.push(c.r,c.g,c.b)
  }
  for(let i=0;i<8;i++){
   ring(a,r,i);ring(a,r,i+1);ring(b,s,i);ring(b,s,i);ring(a,r,i+1);ring(b,s,i+1)
  }
 }
 for(const side of [-1,1]){
  const beam=f=>new T.Vector3(side*(.072+.49*sin(f*1.94)),.39+.78*f,-.13+.47*f*f)
  for(let j=0;j<10;j++)branch(beam(j/10),beam((j+1)/10),.043-j*.0039,.043-(j+1)*.0039)
  for(let j=0;j<points-1;j++){
   const f=.13+j*.68/(points-2),p=beam(f)
   const q=p.clone().add(new T.Vector3(side*.033,.12,-.096))
   branch(p,q,.027,.019)
   branch(q,q.clone().add(new T.Vector3(-side*.046,.11+.1*sin(f*PI),-.058)),.019,.001)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 geom.computeVertexNormals()
 mesh(geom,new T.MeshStandardMaterial({vertexColors:true}),parent).castShadow=true
}
function createDeer(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#efdbc5';ctx.fillRect(0,0,512,256)
 for(let i=0;i<26000;i++){
  const a=(i*73.634)%512,b=(i*19.1627)%256
  ctx.strokeStyle=i%3?'#fff6e844':'#64361544'
  ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+2*sin(i),b+4);ctx.stroke()
 }
 const hide=new T.CanvasTexture(canvas)
 hide.colorSpace=T.SRGBColorSpace

 const low=new T.SphereGeometry(1,12,8)
 for(let i=0;i<4;i++){
  const points=[0,8,0,12][i],coat=points?0x985230:0xbd7542
  const g=new T.Group();g.userData.points=points;g.scale.setScalar(points?1.1+points*.014:1)
  g.name='Fallow deer';scene.add(g)
  const legs=[],head=new T.Group();g.add(head);head.position.set(0,1.09,-.46)
  function fur(c,a,b,d,w,h,l,parent=g){
   const m=put(low,c,a,b,d,w,h,l,parent)
   m.material.map=hide;m.castShadow=m.receiveShadow=true
   return m
  }
  if(points){
   rack(head,points/2)
   fur(0x693d29,0,1.11,-.45,.212,.38,.214).rotation.x=-.44
   fur(coat,0,.908,-.32,.28,.343,.33)
  }
  fur(0x42291e,0,1.166,0,.075,.05,.312)
  fur(0xdeb580,0,.249,-.271,.09,.073,.126,head)
  fur(coat,0,.89,0,.249,.315,.63)
  fur(0xd6a97a,0,.73,0,.217,.163,.45)
  fur(coat,0,1.156,-.471,.152,.362,.146).rotation.x=-.44
  fur(coat,0,.31,-.19,.13,.147,.21,head)
  fur(0x3a2c20,0,.271,-.369,.084,.071,.086,head)
  fur(0xffe2b0,0,.987,.568,.107,.16,.074)
  for(const side of [-1,1]){
   fur(0x2b231f,side*.048,.29,-.432,.017,.011,.012,head)
   fur(0xe5be90,side*.105,.378,-.246,.035,.009,.045,head).rotation.z=side*.28
   fur(0x4e3926,side*.097,.312,-.279,.013,.014,.072,head).rotation.x=-.28
   fur(0xf6dfba,side*.145,.456,-.14,.021,.058,.014,head).rotation.z=-side*.85
   for(let j=0;j<7;j++)fur(0xd59b66,side*.225,.896+.04*sin(j*3),-.224+j*.068,.019,.012,.023)
   fur(0xffebbe,side*.133,.356,-.254,.005,.006,.006,head)
   fur(0x181b18,side*.114,.348,-.244,.022,.024,.022,head)
   fur(coat,side*.138,.422,-.093,.065,.144,.044,head).rotation.z=-side*.85
   for(let k=0;k<7;k++)fur(0xecd1a1,side*.227,.98+.045*sin(k*4),-.242+k*.084,.016,.019,.032)
   for(const d of [-1,1]){
    const limb=new T.Group();limb.position.set(.136*side,.81,d*.384);g.add(limb)
    fur(coat,0,-.134,0,.091,.237,.122,limb)
    put(trunk,0x754832,0,-.48,0,.049,.54,.063,limb)
    fur(0x342c29,0,-.746,-.025,.062,.064,.089,limb)
    legs.push(limb)
   }
   fur(0xdca582,side*.14,.426,-.128,.041,.1,.022,head).rotation.z=-side*.85
  }
  // Keep the animated head separate, but draw each coat and its spots together.
  for(const group of [g,head]){
   const pieces=group.children.filter(o=>o.geometry===low)
   const batch=new T.InstancedMesh(low,new T.MeshStandardMaterial({map:hide,roughness:.95}),pieces.length)
   pieces.forEach((o,j)=>{
    o.updateMatrix();batch.setMatrixAt(j,o.matrix);batch.setColorAt(j,o.material.color)
    group.remove(o)
   })
   batch.castShadow=batch.receiveShadow=true;group.add(batch)
  }
  deer.push({g,head,legs,until:0,phase:i,placed:false})
 }
 fieldAnimals=scene.children.filter(o=>challenges.includes(o.name))
 for(const animal of fieldAnimals){
  const footprint={'Fallow deer':[.92,1.73],'Rabbit':[.39,.64],'Swamp wallaby':[.66,1.05]}[animal.name]
  if(footprint&&contactMap){
   const patch=mesh(new T.PlaneGeometry(...footprint),new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,opacity:.7}),animal)
   patch.rotation.x=-PI/2;patch.position.y=.035
  }
  if(animal.name==='Fallow deer')continue
  animal.traverse(o=>{
   if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.isInstancedMesh&&o.geometry.attributes.uv&&o.scale.x>.03){
    o.material.map=hide;o.material.roughness=.86
   }
  })
 }
}
function updateDeer(dt){
 for(const [i,d] of deer.entries()){
  const o=d.g,p=o.position
  if(t<d.until){o.visible=false;continue}
  if(!d.placed||Math.hypot(p.x-x,p.z-z)>72){
   if(!d.placed&&t<d.retryAt)continue
   d.retryAt=t+.35
   const a=i*1.52+Math.floor(t*.24)*.78
   const A=x+sin(a)*31,B=z-cos(a)*31
   o.visible=d.placed=animalClear(A,B)&&Math.hypot(A,B)>30
   if(!o.visible)continue
   p.set(A,ground(A,B),B)
  }
  o.visible=true
  const flee=Math.hypot(p.x-x,p.z-z)<(ride?16:fieldMode&&trips.kit.includes('Quiet boots')&&pace<5?6:10)
  const heading=flee?Math.atan2(p.x-x,p.z-z):i+sin(t*.17+i)
  const speed=flee?6.5:sin(t*.44+i)>0?1.18:0
  const walking=forage(o,heading,speed,dt,.75)
  d.phase+=dt*o.userData.strideSpeed*2.4
  d.legs.forEach((leg,k)=>leg.rotation.x=walking?(k===0||k===3?1:-1)*sin(d.phase)*.51:0)
  d.head.rotation.x=walking?0:-.36+.27*cos(t*2+i)
  p.y=ground(p.x,p.z)+(walking?.045*Math.abs(sin(d.phase)):0)
 }
}
let fieldView=null
function setFieldMode(mode){
 if(ride||inCoast||swimPoint||state!=='ready')return
 if(scopeOn)setScope(false)
 if(mode&&!fieldMode){
  fieldView={third,fov}
  if(third)toggleView()
 }
 fieldMode=mode;fieldTarget=null
 if(!mode&&fieldView){
  if(third!==fieldView.third)toggleView()
  fov=fieldView.fov
  fieldView=null
 }
 if(mode){
  setDive(false);stowed=true

  messageField(mode==='hunt'?'Track a deer in the grasslands':'Centre wildlife in the lens')
 }
}
function findWildlife(){
 let best=null,score=.132
 const eye=cam.position,point=new V(),projected=new V(),q=new V()
 for(const o of fieldAnimals){
  if(!o.visible)continue
  const p=point.copy(o.position)
  p.y+=o.name==='Fallow deer'?.94*o.scale.y:o.name==='Swamp wallaby'?.51:o.name==='Magpie'?0:.18
  projected.copy(p).project(cam)
  const gap=Math.hypot(projected.x*cam.aspect,projected.y)
  if(projected.z>1||projected.z<0||gap>=score||eye.distanceTo(p)>45)continue
  let visible=true
  const n=Math.ceil(eye.distanceTo(p)*2)
  for(let k=1;k<n;k++){
   q.lerpVectors(eye,p,k/n)
   const floor=ground(q.x,q.z)
   if(q.y<floor||q.y<floor+3&&
    (forestCollision(q.x,q.z)||inTent(q.x,q.z)||atCounter(q.x,q.z)||obstacles.some(([a,b,r,tree])=>tree&&(q.x-a)**2+(q.z-b)**2<r*r))){
    visible=false;break
   }
  }
  if(visible){best=o;score=gap}
 }
 return best
}
function fieldAction(){
 if(!fieldMode||ride||state!=='ready'||shop.open||logbook.open||t-lastFieldAction<.45)return
 if(fieldMode==='hunt'&&t<reloadAt)return
 lastFieldAction=t
 const o=findWildlife()
 if(fieldMode==='hunt'){
  const locked=privateGround(x,z)||(o&&privateGround(o.position.x,o.position.z))
  if(locked)return messageField(locked.name+' / Buy hunting rights in Career & home')
  if(o&&!deer.some(d=>d.g===o))return messageField('Protected wildlife · Photos only')
  reloadAt=t+1;fx('report')
  if(!o){fieldImpact();messageField('Missed');return}
 }
 if(!o)return messageField('Centre an animal within 45 m')
 if(fieldMode==='hunt'){
  const target=deer.find(d=>d.g===o)
  if(!target)return messageField('Protected wildlife · Photos only')
  target.placed=false;target.until=t+90;o.visible=false
  trips.harvests++
  const points=o.userData.points
  if(points){trips.bucks++;trips.bestRack=Math.max(points,trips.bestRack)}
  messageField(points?points+'-point buck · +'+currency(100):'Deer harvest · +'+currency(55))
 }else{
  if(trips.photos.some(p=>p.name===o.name))return messageField('Already photographed · Find a new species')
  const id='field-'+Date.now()+'-'+Math.floor(R()*1e6)
  saveCatchPhoto(id)
  trips.photos.push({name:o.name,photoId:id})
  messageField(o.name+' photographed · +'+currency(25))
 }
 refreshKit();saveTrip()
}
function openOutdoors(tab=dealerAt()||'garage',receipt){
 if(state!=='ready'||logbook.open)return
 stopStick();for(const k in keys)keys[k]=false
 shop.classList.remove('atlas','trip')
 shop.innerHTML='<button id="fieldClose" style="float:right">Back</button><small>GIPPSLAND RESERVE</small><h2>Outdoors</h2><p>Manage vehicles, shop for equipment or start a wildlife outing.</p><p id="fieldBalance"></p><div class="tabs"></div>'
 const add=(parent,tag,txt,cls='')=>{
  const node=document.createElement(tag);node.textContent=txt;node.className=cls;parent.append(node);return node
 }
 shop.querySelector('#fieldClose').onclick=()=>shop.close()
 shop.querySelector('#fieldBalance').textContent=currency(balance())+' · '+priceMode+' · Purchases stay in this mode.'
 for(const [id,title] of [['garage','Garage'],['boat','Boat shop'],['ute','Utes & bikes'],['store','Hunting store'],['wild','Wildlife']]){
  const btn=add(shop.querySelector('.tabs'),'button',title,id===tab?'':'plain')
  btn.onclick=()=>openOutdoors(id)
 }
 clerkGreeting(tab,receipt)
 if(tab==='store'){
  add(shop,'h3','Gumtree Hunting Store')
  add(shop,'p','South of the boat shop · Gear applies automatically in Wildlife mode.')
  for(const k of fieldKit){
   const row=add(shop,'div','','item'),label=add(row,'div',k.name)
   add(label,'p',k.detail)
   itemPicture(row,'Field',fieldKit.indexOf(k),k)
   const owned=trips.kit.includes(k.name)
   const b=add(row,'button',owned?'Owned':'Buy · '+currency(k.cost))
   b.disabled=owned||balance()<k.cost
   b.onclick=()=>{
    if(trips.kit.includes(k.name)||balance()<k.cost)return
    trips.kit.push(k.name);saveTrip();refreshKit();openOutdoors('store',k.name+' purchased. They’re ready to use in Wildlife mode.')
   }
  }
  const rifle=add(shop,'button','Equip Wattle hunting rifle')
  rifle.disabled=!!ride
  rifle.onclick=()=>{shop.close();setFieldMode('hunt')}
  add(shop,'button','Open Wildlife').onclick=()=>openOutdoors('wild')
 }else if(tab==='wild'){
  add(shop,'h3','Wildlife album · '+trips.photos.length+' / '+challenges.length)
  add(shop,'p','Photo challenge · Centre each species and take a picture for '+currency(25)+'. Ducks, kangaroos, wallabies, magpies and rabbits are protected.')
  add(shop,'p','Deer hunt · Search grassland away from the jetty. Only deer can be harvested. A doe earns '+currency(55)+' and a buck earns '+currency(100)+'. Total deer · '+trips.harvests)
  add(shop,'p','Bucks · '+trips.bucks+'   /   Best rack · '+(trips.bestRack?trips.bestRack+' points':'None yet'))
  for(const [id,name] of [['photo','Photo challenge'],['hunt','Deer hunt']]){
   const b=add(shop,'button',name);b.disabled=!!ride;b.onclick=()=>{shop.close();setFieldMode(id)}
  }
  if(ride)add(shop,'p','Exit the vehicle to begin.')
  for(const name of challenges){
   const item=add(shop,'div',name,'item')
   const p=trips.photos.find(p=>p.name===name)
   if(p){
    const img=add(item,'img','');img.alt=name;img.width=152
    photoStore(false,p.photoId).then(data=>{if(data)img.src=data}).catch(()=>{})
   }else add(item,'small','Not photographed')
  }
 }else{
  if(ride){
   const b=add(shop,'button',ride.v.kind==='boat'?'Return to shore':'Park')
   b.onclick=()=>{shop.close();leaveRide();saveTrip()}
  }
  if(tab==='garage'&&!trips.garage.length)add(shop,'p','Your garage is empty. Visit either shop here or walk south from the jetty to the two display bays.')
  add(shop,'p','Launch from shore facing the water. Drive on open ground. W / S or stick up / down moves. A / D or stick left / right steers. Equip your rod aboard a boat to anchor.')
  for(const v of fleet){
   const owned=trips.garage.includes(v.name),price=vehiclePrice(v)
   if(tab==='garage'?!owned:(v.kind==='bike'?'ute':v.kind)!==tab)continue
   const row=add(shop,'div','','item'),name=add(row,'div',v.name)
   itemPicture(row,'Garage',fleet.indexOf(v),v)
   add(name,'p',['Quiet paddle craft for shallow water','Stable fishing boat with an outboard','Fast offshore boat for distant schools','Carry camp meals on dirt roads','High-speed four-wheel drive','Lightweight bike for short trail rides','Dirt bike · Shift for mono · Space to hop, again in air for a whip · Hold mono for a tabletop'][fleet.indexOf(v)])
   add(name,'p',v.speed+' m/s · '+(owned?'Owned':currency(price)+(price>balance()?' · Save '+currency(price-balance())+' more':'')))
   const spot=trips.parking[v.name]
   if(spot)add(name,'p',spot.sea?'Parked at Breakwater Beach':'Parked · '+Math.round(Math.hypot(x-spot.a,z-spot.b))+' m away')
   const b=add(row,'button',owned?spot?'Call & enter':v.kind==='boat'?'Launch':v.kind==='bike'?'Ride':'Drive':'Buy')
   b.disabled=owned?!!ride:balance()<price
   b.onclick=()=>{
    if(owned){shop.close();startRide(v);return}
    if(!trips.garage.includes(v.name)&&balance()>=price){
     trips.paid??={};trips.paid[v.name]=price;trips.garage.push(v.name);saveTrip();refreshKit();openOutdoors(tab,v.name+' is yours. You’ll find it in Garage.')
    }
   }
  }
 }
 if(!shop.open)shop.showModal()
 shop.scrollTop=0
}
function updateOutdoors(){
 const active=state==='ready'&&!diving
 outdoors.hidden=!active||!stowed&& !ride
 fieldButton.hidden=!active||(!fieldMode&&!ride)
 fieldButton.textContent=fieldMode?'End':ride?.v.kind==='boat'?(dockNearby()?'Dock':'Shore'):'Park'
 outdoors.textContent=fieldMode==='hunt'?'Fire':fieldMode==='photo'?'Take photo':ride?'Garage':dealerAt()==='boat'?'Boat shop':dealerAt()==='ute'?'Ute shop':dealerAt()==='store'?'Hunting store':'Outdoors'
 reticle.hidden=!fieldMode||!active
 if(!active)return
 if(fieldMode){
  stowBtn.hidden=true
  fieldTarget=findWildlife()
  const locked=fieldMode==='hunt'&&(privateGround(x,z)||(fieldTarget&&privateGround(fieldTarget.position.x,fieldTarget.position.z)))
  if(locked){
   fieldTarget=null;reticle.classList.remove('locked')
   hint.textContent=locked.name+' / Private land / Buy in Career & home'
   return
  }
  reticle.classList.toggle('locked',!!fieldTarget)
  if(t>=until)hint.textContent=fieldTarget?(fieldTarget.userData.points?fieldTarget.userData.points+'-point buck':fieldTarget.name)+(trips.kit.includes('Field glasses')?' · '+Math.round(cam.position.distanceTo(fieldTarget.position))+' m':'')+(fieldMode==='hunt'&&!deer.some(d=>d.g===fieldTarget)?' · Protected':''):fieldMode==='hunt'?'Search grassland for deer':'Centre wildlife for a photo'
 }else if(ride){
  stowBtn.hidden=ride.v.kind!=='boat'
  if(t>=until)hint.textContent=ride.v.name+(stowed?' · '+Math.round(Math.abs(ride.velocity)*3.6)+' km/h · E park'+(ride.v.motor?' · Shift mono · Space hop / trick':''):' · Anchored · Hold to cast')
 }else if(t>=until&&dealerAt())hint.textContent='E · '+(dealerAt()==='boat'?'Boat shop':dealerAt()==='store'?'Hunting store':'Ute shop')
}

// Save only locations. Reuse at most one parked model per vehicle.
const parked=new Map()
function occupied(model,active){
 for(const p of model.userData.occupants||[])p.visible=active
}
function parkVehicle(r,sea){
 if(sea&&reserveTrip?.ride?.v===r.v){r.model.removeFromParent();return}
 const {v,model,heading}=r
 occupied(model,false)
 const p=model.position
 trips.parking[v.name]={a:p.x,b:p.z,heading,sea}
 parked.set(v,model);shadowDirty=true
}
function restoreParking(sea){
 for(const v of fleet){
  const data=trips.parking[v.name]
  if(!data||!!data.sea!==sea||parked.has(v)||!trips.garage.includes(v.name))continue
  const {a,b,heading}=data
  if(![a,b,heading].every(Number.isFinite)||Math.max(Math.abs(a),Math.abs(b))>reserveEdge)continue
  const model=vehicleModel(v)
  model.position.set(a,v.kind==='boat'?0:ground(a,b),b)
  model.rotation.y=-heading;occupied(model,false);parked.set(v,model)
  ;(sea?coast.scene:scene).add(model)
 }
}
function collectRide(v){
 const old=parked.get(v)
 if(old){old.removeFromParent();parked.delete(v)}
 delete trips.parking[v.name]
 const model=old||vehicleModel(v)
 model.rotation.set(0,0,0);occupied(model,true)
 return model
}
function nearbyRide(){
 if(ride||diving||fieldMode||state!=='ready')return null
 for(const [v,model] of parked){
  if(model.parent!==(inCoast?coast.scene:scene))continue
  if(Math.hypot(model.position.x-x,model.position.z-z)<(v.kind==='boat'?4.6:3.2))return v
 }
 return null
}
function parkedPrompt(){
 const v=nearbyRide()
 boardRide.hidden=!v
 if(v){
  boardRide.textContent='Enter '+v.name+' · E'
  boardRide.onclick=()=>{if(nearbyRide()===v)startRide(v,true)}
 }
 if(inCoast)for(const [v,m] of parked)if(m.parent===coast.scene){
  const {x:a,z:b}=m.position
  m.position.y=swell(a,b);m.rotation.z=.045*sin(t*1.8+a)
 }
}
