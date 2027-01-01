'use strict'
let coast=null,inCoast=false,reserveTrip=null
function worldsMenu(){
 if(state!=='ready'||shop.open||logbook.open)return
 weather.open=false;stopStick()
 for(const k in keys)keys[k]=false
 shop.classList.remove('atlas','trip')
 shop.innerHTML='<button style="float:right">Back</button><small>TRAVEL</small><h2>Coastal travel</h2>'
 shop.querySelector('button').onclick=()=>shop.close()
 function place(name,description){
  const card=document.createElement('div')
  card.className='destination'
  card.innerHTML='<h3>'+name+'</h3><p>'+description+'</p>'
  shop.append(card)
  return card
 }
 function option(card,label,action){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=()=>{shop.close();action()}
  card.append(b)
 }
 const home=place('Gippsland Lakes',inCoast?'Resume your freshwater trip where you left it.':'Here now · Fishing, wildlife and dealerships')
 if(inCoast)option(home,'Return to lakes',returnReserve)
 const beach=place('Breakwater Beach',(inCoast?'Here now · ':'')+'Fish from the sand or your boat for bream, Australian salmon and tailor. Take a boat out and cast beyond 75 m offshore for pink snapper or 105 m for yellowtail kingfish. Look for southern bluefin tuna past 300 m.')
 const boats=fleet.filter(v=>v.kind==='boat'&&trips.garage.includes(v.name))
 if(!inCoast||ride)option(beach,inCoast?'Go ashore':'Fish from shore',()=>visitBeach(null))
 for(const v of boats)if(v!==ride?.v||!inCoast)option(beach,(!inCoast&&ride?.v===v?'Bring ':'Launch ')+v.name,()=>visitBeach(v))
 if(!boats.length)option(beach,inCoast?'Return to boat shop':'Boat shop',()=>{if(inCoast)returnReserve();openOutdoors('boat')})
 shop.showModal();shop.scrollTop=0
}
function storeBeachBoat(){
 if(!ride)return
 parkVehicle(ride,true)
 ride=null
}
function visitBeach(v){
 if(diving)setDive(false)
 if(state!=='ready'||v&&(v.kind!=='boat'||!trips.garage.includes(v.name)))return
 if(!coast)coast=makeCoast()
 restoreParking(true)
 if(!inCoast){
  setDive(false);setFieldMode('')
  reserveTrip={x,z,feet,yaw,pitch,third,ride,stowed,fov}
  visited.add('Beach access');saveTrip()
  ride=null;inCoast=true
  coastGear(coast.scene)
  document.body.classList.add('beach')
 }else storeBeachBoat()
 shadowDirty=true;x=0;z=v?-10:6;feet=v ? .38 : sandHeight(x,z);vertical=pace=0
 yaw=targetYaw=0;pitch=targetPitch=-.15;fov=66;stowed=!!v
 if(v){
  // Keep the launch lane clear when swapping boats at the beach.
  for(const lane of [0,4,-4,8,-8]){
   const taken=[...parked].some(([other,m])=>other!==v&&m.parent===coast.scene&&Math.abs(m.position.x-lane)<3&&m.position.z> -36)
   if(!taken){x=lane;break}
  }
  const model=collectRide(v);coast.scene.add(model)
  ride={v,model,heading:0,velocity:0,stroke:0,effort:0}
  if(!third)toggleView()
  positionRide()
 }
 saveTrip()
 coastAction.textContent=v?'Go ashore':fleet.some(b=>b.kind==='boat'&&trips.garage.includes(b.name))?'Choose boat':'Beach'
}
function returnReserve(){
 if(diving)setDive(false)
 if(!inCoast)return
 storeBeachBoat()
 coastGear(scene)
 ;({x,z,feet,yaw,pitch,third,ride,stowed,fov}=reserveTrip)
 targetYaw=yaw;targetPitch=pitch;vertical=pace=0
 viewBtn.setAttribute('aria-checked',String(third))
 inCoast=false;reserveTrip=null;shadowDirty=true;saveTrip()
 document.body.classList.remove('beach')
 if(reserveTripWalk){z=473;feet=ground(x,z);yaw=targetYaw=0;reserveTripWalk=false}
 messageField('Back in Gippsland')
}
const oceanLimits={side:280,boat:650,swim:715,depth:165}
function sandHeight(a,b){
 const shelf=T.MathUtils.smoothstep(-b,155,490)
 return .14*b+.09*sin(.29*a+.21*b)-shelf*(50+5*sin(a*.036+b*.031)+3*cos(b*.094))+max(0,b-10)*(.25+.18*sin(.19*a)+.09*cos(.48*b))
}
function swell(a,b){
 return .36*sin(b*.52+.12*a-t*1.67)+.14*sin(.91*b-.18*a-t*2.14)+.07*cos(a*.52+b*.31-t*1.3)
}
function floatBoat(){
 const g=ride.model,h=ride.heading
 const slopeX=swell(x+.5,z)-swell(x-.5,z),slopeZ=swell(x,z+.5)-swell(x,z-.5)
 g.position.y=swell(x,z)
 g.rotation.set(-Math.atan(slopeZ*cos(h)-slopeX*sin(h)),-h,Math.atan(slopeX*cos(h)+slopeZ*sin(h)),'YXZ')
 feet=.38+g.position.y
}
function makeCoast(){
 const world=new T.Scene(),dome=sky.clone(),fill=ambient.clone(),key=sun.clone()
 world.fog=new T.FogExp2(0xb9d9dd,.008)
 key.shadow.mapSize.set(1024,1024)
 world.add(dome,fill,key,key.target)
 const u={...uniforms,boat:{value:new T.Vector4()}}
 const waterMesh=mesh(new T.PlaneGeometry(1060,940,496,488).rotateX(-PI/2).translate(0,0,-460),new T.ShaderMaterial({
  uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
  uniform float time;
  varying vec3 pos;
  void main(){
   pos=position;
   pos.y=.36*sin(pos.z*.52+.12*pos.x-time*1.67)+.14*sin(.91*pos.z-.18*pos.x-time*2.14)+.07*cos(pos.x*.52+pos.z*.31-time*1.3);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }`,
  fragmentShader:`
  uniform float time,day,overcast;
  uniform vec3 light;
  uniform mat4 modelMatrix;
  uniform vec4 boat;
  varying vec3 pos;
  float noise2(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec4 r=fract(sin(dot(i,vec2(41.,289.))+vec4(0.,41.,289.,330.))*43758.);
   return mix(mix(r.x,r.y,f.x),mix(r.z,r.w,f.x),f.y);
  }
  void main(){
   vec2 p=pos.xz;
   float depth=pos.y-.14*p.y-.09*sin(.29*p.x+.21*p.y)+smoothstep(155.,490.,-p.y)*(50.+5.*sin(p.x*.036+p.y*.031)+3.*cos(p.y*.094));
   float grit=noise2(p*3.-time*.45)+.52*noise2(p*9.+time*.6);
   vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
   if(n.y<0.)n=-n;
   n=normalize(n+vec3(.09*(grit-.75),0.,.055*sin(14.*p.y+grit*5.-time*2.)));
   vec3 eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
   vec3 view=normalize(eye-pos);
   float fres=pow(1.-max(0.,dot(view,n)),3.);
   vec3 col=mix(vec3(.13,.74,.7),vec3(.014,.22,.36),smoothstep(0.,6.,depth));
   col=mix(col,vec3(.56,.8,.93),.62*fres);
   float glint=pow(max(0.,dot(reflect(-view,n),light*mat3(modelMatrix))),180.);
   col+=vec3(1.,.86,.54)*glint*1.6*(1.-overcast);
   float foam=1.-smoothstep(.02,.23,depth-.18*grit);
   foam+=smoothstep(.42,.58,pos.y+.12*(grit-.6))*(1.-smoothstep(0.,2.5,depth));
   vec2 d=p-boat.xy,axis=vec2(-sin(boat.z),cos(boat.z));
   float aft=dot(d,axis),side=abs(dot(d,vec2(axis.y,-axis.x)));
   float wake=abs(side-.55-max(0.,aft)*.31);
   foam+=boat.w*smoothstep(-1.,1.,aft)*(1.-smoothstep(1.,12.,aft))*(1.-smoothstep(.01,.35,wake-.12*grit));
   col=mix(col,vec3(.91,.99,1.),clamp(foam*grit*1.5,0.,1.));
   col=mix(col,vec3(.75,.86,.89),smoothstep(48.,158.,distance(eye,pos)));
   float trans=(1.-fres)*exp(-max(0.,depth)*.32);
   if(eye.y<pos.y){
    float refraction=pow(clamp(abs(dot(view,n)),0.,1.),2.);
    float sunlit=pow(max(0.,grit*.62+.25),8.);
    col=mix(vec3(.063,.37,.41),vec3(.68,.92,.85),clamp(refraction+.22*sunlit,0.,1.));
    col=mix(vec3(.073,.39,.42),col,exp(-.075*distance(eye,pos)));
    trans=0.;
   }
   gl_FragColor=vec4(col*day*(1.-.34*overcast),1.-.72*trans*(1.-clamp(foam,0.,1.)));
  }`
 }),world)
 waterMesh.frustumCulled=false
 const sand=new T.PlaneGeometry(830,900,320,360).rotateX(-PI/2).translate(0,0,-362)
 const pts=sand.attributes.position,colors=[]
 for(let i=0;i<pts.count;i++){
  const a=pts.getX(i),b=pts.getZ(i)
  pts.setY(i,sandHeight(a,b))
  const c=new T.Color(0xf5d6a0).multiplyScalar((b<3?.68:1)*(.92+.08*sin(8*a+13*b)))
  colors.push(c.r,c.g,c.b)
 }
 sand.setAttribute('color',new T.Float32BufferAttribute(colors,3));sand.computeVertexNormals()
 const seabed=new T.MeshStandardMaterial({vertexColors:true,roughness:1,map:maps.earth,bumpMap:maps.soil,bumpScale:.04})
 const uv=sand.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,pts.getX(j)*.42,pts.getZ(j)*.42)
 seabed.onBeforeCompile=s=>{
  s.uniforms.tide=uniforms.time
  s.fragmentShader='uniform float tide;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec2 q=vMapUv*12.;float ray=sin(q.x+sin(q.y+tide))+cos(q.y*1.4+sin(q.x-tide*.65));diffuseColor.rgb*=.93+.46*pow(max(0.,1.-abs(ray)),7.);')
 }
 mesh(sand,seabed,world).receiveShadow=true
 const rand=fieldSeed(48,72)
 function scatter(geometry,count,place){
  const batch=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),count),o=new T.Object3D()
  for(let i=0;i<count;i++){
   const color=place(o,i)
   o.updateMatrix();batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,new T.Color(color))
  }
  batch.castShadow=batch.receiveShadow=true;world.add(batch)
 }
 scatter(rock,170,(o,i)=>{
  const s=i%2?1:-1,h=1+rand()*6
  o.position.set(s*(119+rand()*26),-2,-rand()*150)
  o.scale.set(h*1.6,h,h);o.rotation.y=rand()*6
  return i%3?0x766853:0x544e44
 })
 scatter(rock,240,(o,i)=>{
  const a=rand()*300-150,b=20+rand()*28
  o.position.set(a,sandHeight(a,b),b)
  o.scale.set(5,2+rand()*5,5);o.rotation.y=rand()*6
  return i%2?0x52613a:0x788343
 })
 scatter(trunk,4300,(o,i)=>{
  const a=rand()*250-125,b=11+rand()*10
  o.position.set(a,sandHeight(a,b)+.24,b)
  o.scale.set(.042,.44+rand()*.7,.05);o.rotation.z=rand()-.5
  return i%3?0xb8ad62:0x758143
 })
 scatter(rock,700,(o,i)=>{
  const a=rand()*240-120,b=rand()*10
  o.position.set(a,sandHeight(a,b),b)
  o.scale.set(.09,.028,.064);o.rotation.y=rand()*6
  return i%3?0xf9e6be:0xc27c52
 })
 world.add(...fish.slice(7))
 return {reef:makeReef(world),scene:world,waterMesh,dome,fill,key,u,...surfSchools(world)}
}
function renderCoast(dt,day){

 const {dome,fill,key,u}=coast
 dome.position.copy(cam.position)
 key.target.position.set(x,0,z);key.position.copy(sun.position).sub(sun.target.position).add(key.target.position)
 key.color.copy(sun.color);fill.groundColor.copy(ambient.groundColor)
 key.intensity=sun.intensity;fill.intensity=ambient.intensity;fill.color.copy(ambient.color)
 coast.scene.fog.color.set(0xb9d9dd).multiplyScalar(day)
 rain.visible=rainAmount>.04
 u.boat.value.set(x,z,ride?.heading||0,ride?min(1,Math.abs(ride.velocity)/4):0)
 spot.textContent='Breakwater Beach · '+(ride?Math.round(-z)+' m offshore · '+Math.round(depthAt(x,z))+' m deep':'Sand dunes')
 coastAction.hidden=state!=='ready'||!stowed
 renderer.shadowMap.needsUpdate=t-lastShadow>shadowInterval||shadowDirty
 if(renderer.shadowMap.needsUpdate){lastShadow=t;shadowDirty=false}
 const wet=!!swimPoint,world=coast.scene
 if(wet)for(const s of coast.groups)for(const m of [...s.ripples,...s.bubbles])m.visible=false
 coast.dome.visible=!wet
 if(!wet){world.background=null;world.userData.column?.removeFromParent()}
 world.fog.density=wet?.092+.001*min(40,-swimPoint.y):.0048
 if(wet){
  const attenuation=.065+.935*Math.exp(swimPoint.y*.044)
  world.fog.color.set(0x14636b).multiplyScalar(day*attenuation);world.background=world.fog.color
  key.intensity=day*2.2*attenuation;key.position.set(x-5,10,z+2);key.target.position.copy(swimPoint)
  fill.color.setHex(0x88e8ff);fill.intensity=day*1.7*attenuation
  cam.position.copy(swimPoint);cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateMatrixWorld()
  angler.visible=rain.visible=rod.visible=guides.visible=reelRig.visible=line.visible=hanger.visible=false
  landing.hidden=true;hint.textContent=swimLabel();spot.textContent='Breakwater Reef · Swimming'
  aimLamp(world,cam);animateColumn(world,cam)
 }
 marineLife()
 renderer.render(world,cam)
}

// Keep the coastal species in the journal even before the first trip to the beach.
function registerSeaFish(){
 const species=[
  ['Yellowfin bream',2,0xa2b5b5,0xdab34d,{speed:1.85,period:3.7,pull:1,ideal:19,depth:1.6,length:[15,54],peak:8,weight:.000021}],
  ['Australian salmon',1,0x639c99,0x426b78,{speed:2.52,period:4.5,pull:1.22,ideal:17,depth:2.4,length:[24,89],peak:7,weight:.000013}],
  ['Tailor',5,0x7ca8bf,0x3d7983,{speed:2.32,period:4.1,pull:1.14,ideal:20,depth:2,length:[22,90],peak:18,weight:.000012}],
  ['Pink snapper',2,0xf3a18c,0xa34643,{speed:1.86,period:5,pull:1.18,ideal:18,depth:3,length:[24,112],peak:6,weight:.000014}],
  ['Yellowtail kingfish',1,0x739697,0xe4b941,{speed:2.6,period:4,pull:1.3,ideal:19,depth:2,length:[38,175],peak:8,weight:.00001}],
  ['Southern bluefin tuna',1,0x486889,0x28475d,{speed:2.85,period:4.6,pull:1.38,ideal:16,depth:3,length:[78,245],peak:7,weight:.00001767}]
 ]
 for(const [name,source,body,fin,profile] of species){
  const model=fish[source].clone()
  model.name=name;model.visible=false
  model.children.forEach((part,i)=>{
   part.material=part.material.clone()
   if(i===0||i>=7)part.material.color.setHex(i===0?body:fin)
   part.material.roughness=.36
  })
  fish.push(model);traits.push(profile)
  for(const bait of catalog.Bait)bait.appeal.push(bait.targets?(bait.targets.includes(fish.length-1)?(bait.live?3.6:2.6):.65):bait.appeal[source])
 }
}
function coastGear(parent){
 parent.add(angler,rain,rod,reelRig,guides,hanger,line,bob,ring,net,targetRing,targetDot)
}
function surfSchools(world){
 const groups=[],shoal=[]
 const ripple=new T.RingGeometry(.94,1,36),bubble=new T.RingGeometry(.63,1,12)
 function sign(geometry){
  const o=surfaceMesh(geometry,0xf4ffff)
  world.add(o);return o
 }
 for(let i=0;i<81;i++){
  const s={ripples:[sign(ripple),sign(ripple)],bubbles:[sign(bubble),sign(bubble),sign(bubble)],shadows:[],prey:new V()}
  groups.push(s)
  shoal.push({school:s,position:new V(),phase:i,i:0,interest:0,mode:'school'})
 }
 return {groups,shoal}
}
function seaBiteAllowed(s,p){
 if(s.index<10)return true
 const limit=s.index===12?300:s.index===10?75:105
 return ride?.v.kind==='boat'&&s.sz<=-limit&&p.z<=-limit
}
function positionSchools(){
 // Recycle the outer rows as the player walks. Never move a school during a cast.
 if(state!=='ready')return
 const ahead=swimPoint?0:Math.max(0,equipped('Rods').range-36)
 const ix=Math.round((swimPoint?.x??x+ahead*sin(yaw))/10)
 const iz=Math.min(-5,Math.round((swimPoint?.z??z-ahead*cos(yaw))/10))
 for(let a=ix-4;a<=ix+4;a++)for(let b=iz-4;b<=iz+4;b++){
  const f=coast.shoal[((a%9+9)%9)*9+(b%9+9)%9],s=f.school
  if(s.a===a&&s.b===b)continue
  s.a=a;s.b=b
  s.sx=a*10+1.7*sin(a*13+b*7)
  s.sz=b*10+2+1.6*sin(a*17+b*3)
  const kinds=s.sz<=-105?5:s.sz<=-75?4:3
  s.index=s.sz<=-300?10+((a+2*b)%3+3)%3:7+((a*3+b*7)%kinds+kinds)%kinds
  s.prey.set(s.sx,0,s.sz)
  f.position.copy(s.prey);f.interest=0;f.mode='school';f.lengthCm=fishLength(s.index,s)
 }
}
function surfHeight(p){return swell(p.x,p.z)+.074}

let reserveTripWalk=false,coastPreview
function walkCoast(){
 if(inCoast){
  if(!ride&&z>16&&state==='ready'){
   const a=-x,heading=yaw+PI
   returnReserve()
   if(ride)leaveRide()
   x=a;z=473;feet=ground(x,z);yaw=targetYaw=heading;pitch=targetPitch=-.12
   visited.add('Beach access');saveTrip()
  }
  return
 }
 if(z>360&&!coastPreview){
  coast??=makeCoast()
  coastPreview=coast.waterMesh.clone()
  coastPreview.geometry=new T.PlaneGeometry(256,156,180,154).rotateX(-PI/2).translate(0,0,-70)
  coastPreview.rotation.y=PI;coastPreview.position.z=488
  scene.add(coastPreview)
 }
 if(coastPreview){coastPreview.visible=z>360;coast.u.boat.value.w=0}
 if(z>475&&z<478&&Math.abs(x)<109&&!ride&&state==='ready'){
  const a=-x,heading=yaw-PI
  visitBeach(null);reserveTripWalk=true
  x=a;z=12.9;feet=sandHeight(x,z);yaw=targetYaw=heading;pitch=targetPitch=-.16
  waypoint=null
 }
}

function makeReef(world){
 const reef=new T.Group();world.add(reef)
 const rand=fieldSeed(31,67),parts=[],plants=[],fauna=[]
 const pebble=new T.IcosahedronGeometry(1,1)
 function patch(geo,items){
  const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({map:maps.earth,roughness:.83}),items.length)
  const dummy=new T.Object3D()
  items.forEach(([a,h,b,w,y,d,angle,color],i)=>{
   dummy.position.set(a,h,b);dummy.scale.set(w,y,d);dummy.rotation.z=angle
   dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,new T.Color(color))
  })
  reef.add(m);return m
 }
 for(let i=0;i<514;i++){
  const a=i===0?1:i<80?rand()*20-10:rand()*174-87,b=i===0?-16:i<80?-14-rand()*16:-7-rand()*122,h=sandHeight(a,b)
  const r=.22+rand()**2*1.32
  parts.push([a,h,b,r,r*.62,r*.73,.19,i%3?0x877768:0x656d47])
  for(let n=0;n<5;n++){
   const s=rand()*.115+.03,A=a+rand()*2-1,B=b+rand()*2-1
   parts.push([A,sandHeight(A,B),B,s,s*.68,s*1.3,rand(),n%2?0x827966:0xc4baa3])
  }
  for(let j=-3;j<=3;j++){
   const px=a+r+j*.08,pz=b+.19*sin(j),height=.28+rand()*.85
   if(j%2===0)plants.push([px,sandHeight(px,pz)+height*.46,pz,.48,height,.48,j*.046,[0x749f72,0x4d866b,0x9ea356][i%3]])
   if(i%3===0){
    const y=.14+rand()*.22
    parts.push([a+j*.085,h+.42*r+y,b,.075,y,.09,-j*.18,i%2?0xe88054:0xe5aa78])
    parts.push([a+j*.09,h+.42*r+1.8*y,b,.092,.067,.11,0xffcfa2])
   }
  }
 }
 // Cluster basalt ledges and sponges on the outer shelf, away from the beach reef.
 const outer=[]
 for(let i=0;i<1450;i++){
  const a=(rand()-.5)*670,b=-140-rand()*585
  for(let j=0;j<4;j++){
   const A=a+j*1.1,B=b+sin(j+a),r=.45+rand()*1.35
   outer.push([A,sandHeight(A,B),B,r,r*.52,r*.86,.25*sin(a),j%2?0x60616b:0x756d67])
   if(j===1)for(let k=-1;k<2;k++)outer.push([A+.19*k,sandHeight(A,B)+r*.53,B,.105,.31+.09*k,.105,-k*.22,0xdc8050])
  }
 }
 // Avoid drawing the entire offshore shelf through opaque water.
 const cells=new Map()
 for(const row of outer){
  const key=Math.floor(row[0]/84)+','+Math.floor(row[2]/84)
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push(row)
 }
 const shelf=[]
 for(const rows of cells.values()){
  const batch=patch(pebble,rows)
  batch.computeBoundingSphere()
  shelf.push(batch)
 }
 world.userData.shelf=shelf
 const reefs=patch(pebble,parts);reefs.castShadow=reefs.receiveShadow=true
 const weeds=patch(waterFronds(true),plants)
 weeds.material=frondMaterial(0xffffff)
 for(let i=0;i<18;i++){
  const g=new T.Group();reef.add(g)
  const turtle=i%3===0,base=turtle?0x75884a:0xcf6940
  put(sphere,base,0,0,0,.31,.135,.39,g)
  const shell=put(sphere,turtle?0x4c6243:0xc05239,0,.065,0,.29,.122,.35,g)
  shell.material.map=maps.earth
  if(turtle)for(let k=0;k<7;k++){
   const a=k*PI/3,r=k?.168:0
   put(pebble,k%2?0x596933:0x7e8640,r*sin(a),k?.149:.178,r*cos(a)*1.2,.093,.032,.104,g)
  }
  put(sphere,base,0,.04,-.395,.11,.095,.14,g)
  const flippers=[]
  for(const side of [-1,1]){
   put(sphere,0x141a1c,.068*side,.073,-.493,.023,.021,.018,g)
   for(let k=0;k<(turtle?2:4);k++){
    const fin=put(sphere,base,side*.33,0,-.2+k*(turtle?.43:.135),turtle?.26:.19,.034,turtle?.085:.023,g)
    fin.rotation.y=side*(k?.55:-.68);flippers.push(fin)
   }
  }
  if(!turtle)g.scale.setScalar(.44)
  fauna.push({g,turtle,flippers})
 }
 return fauna
}
function marineLife(){
 const eye=swimPoint||cam.position
 for(const batch of coast.scene.userData.shelf){
  const bounds=batch.boundingSphere
  batch.visible=bounds.center.distanceToSquared(eye)<(bounds.radius+(swimPoint?98:58))**2
 }
 for(const [i,{g,turtle,flippers}] of coast.reef.entries()){
  const a=i?sin(i*34)*29:0,b=-16-i*2.8
  g.position.set(a+3*sin(t*.32+i),turtle?-.93+.23*sin(t*.6+i):sandHeight(a,b)+.13,b+1.2*cos(t*.32+i))
  g.rotation.y=Math.atan2(-3*cos(t*.32+i),1.2*sin(t*.32+i))
  flippers.forEach((m,k)=>m.rotation.z=.47*sin(t*(turtle?2:7)+k*.7))
 }
 for(const f of coast.shoal){
  const p=f.position,i=f.school.index
  if(!Number.isFinite(i)||!f.lengthCm)continue
  if(f.model)f.model.visible=false
  if(Math.hypot(cam.position.x-p.x,cam.position.z-p.z)>26||f===feeding&&state==='fight')continue
  if(f.model?.name!==fish[i].name){
   f.model?.removeFromParent();f.model=fish[i].clone();coast.scene.add(f.model)
  }
  const m=f.model
  setFishDetail(m,i,m.position.distanceToSquared(cam.position)<13)
  m.visible=true;m.scale.setScalar(f.lengthCm/fish[i].userData.spanCm)
  const layer=Math.abs((f.school.a*5+f.school.b)%9)
  const cruising=i<10?.95:layer<4?1.7+layer*1.3:-sandHeight(p.x,p.z)*(layer-3)/5.2
  const waterline=-cruising-.55*sin(t*.75+f.phase)
  const depth=f.mode==='chase'?T.MathUtils.lerp(-baitDepth(p.x,p.z),waterline,min(1,p.distanceTo(lurePoint())/5)):waterline
  m.position.set(p.x,max(sandHeight(p.x,p.z)+.24,depth),p.z)
  m.rotation.y=-f.phase;m.children[7].rotation.y=.31*sin(t*8+f.phase)
 }
}
