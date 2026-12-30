'use strict'
let coast=null,inCoast=false,reserveTrip=null
function worldsMenu(){
 if(state!=='ready'||shop.open||logbook.open)return
 weather.open=false;stopStick()
 for(const k in keys)keys[k]=false
 shop.classList.remove('atlas','trip')
 shop.innerHTML='<button style="float:right">Back</button><small>TRAVEL</small><h2>Worlds</h2>'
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
 const beach=place('Breakwater Beach',(inCoast?'Here now · ':'')+'Walk the dunes or ride the surf. Fishing is available at the lakes.')
 const boats=fleet.filter(v=>v.kind==='boat'&&trips.garage.includes(v.name))
 if(!inCoast||ride)option(beach,inCoast?'Go ashore':'Walk on the beach',()=>visitBeach(null))
 for(const v of boats)if(v!==ride?.v||!inCoast)option(beach,(!inCoast&&ride?.v===v?'Bring ':'Launch ')+v.name,()=>visitBeach(v))
 if(!boats.length)option(beach,inCoast?'Return to boat shop':'Boat shop',()=>{if(inCoast)returnReserve();openOutdoors('boat')})
 shop.showModal();shop.scrollTop=0
}
function storeBeachBoat(){
 if(!ride)return
 const model=ride.model
 coast.scene.remove(model)
 model.traverse(o=>{if(o.isMesh){o.material.dispose();if(o.geometry.type==='ExtrudeGeometry')o.geometry.dispose()}})
 ride=null
}
function visitBeach(v){
 if(state!=='ready'||v&&(v.kind!=='boat'||!trips.garage.includes(v.name)))return
 if(!coast)coast=makeCoast()
 if(!inCoast){
  setDive(false);setFieldMode('')
  reserveTrip={x,z,feet,yaw,pitch,third,ride,stowed,fov}
  saveTrip()
  ride=null;inCoast=true
  coast.scene.add(angler,rain)
  document.body.classList.add('beach')
 }else storeBeachBoat()
 shadowDirty=true;x=0;z=v?-10:6;feet=v ? .38 : sandHeight(x,z);vertical=pace=0
 yaw=targetYaw=0;pitch=targetPitch=-.15;fov=59;stowed=true
 if(v){
  const model=vehicleModel(v);coast.scene.add(model)
  ride={v,model,heading:0,velocity:0,stroke:0,effort:0}
  if(!third)toggleView()
  positionRide()
 }
 coastAction.textContent=v?'Go ashore':fleet.some(b=>b.kind==='boat'&&trips.garage.includes(b.name))?'Choose boat':'Worlds'
}
function returnReserve(){
 if(!inCoast)return
 storeBeachBoat()
 scene.add(angler,rain)
 ;({x,z,feet,yaw,pitch,third,ride,stowed,fov}=reserveTrip)
 targetYaw=yaw;targetPitch=pitch;vertical=pace=0
 viewBtn.setAttribute('aria-checked',String(third))
 inCoast=false;reserveTrip=null;shadowDirty=true
 document.body.classList.remove('beach')
 messageField('Back in Gippsland')
}
function sandHeight(a,b){
 return .14*b+.09*sin(.29*a+.21*b)+max(0,b-10)*(.25+.18*sin(.19*a)+.09*cos(.48*b))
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
 const waterMesh=mesh(new T.PlaneGeometry(620,410,440,420).rotateX(-PI/2).translate(0,0,-195),new T.ShaderMaterial({
  uniforms:u,side:T.DoubleSide,
  vertexShader:`
  uniform float time;
  varying vec3 pos;
  void main(){
   pos=position;
   pos.y=.36*sin(pos.z*.52+.12*pos.x-time*1.67)+.14*sin(.91*pos.z-.18*pos.x-time*2.14)+.07*cos(pos.x*.52+pos.z*.31-time*1.3);
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`,
  fragmentShader:`
  uniform float time,day,overcast;
  uniform vec3 light;
  uniform vec4 boat;
  varying vec3 pos;
  float noise2(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec4 r=fract(sin(dot(i,vec2(41.,289.))+vec4(0.,41.,289.,330.))*43758.);
   return mix(mix(r.x,r.y,f.x),mix(r.z,r.w,f.x),f.y);
  }
  void main(){
   vec2 p=pos.xz;
   float depth=pos.y-.14*p.y-.09*sin(.29*p.x+.21*p.y);
   float grit=noise2(p*3.-time*.45)+.52*noise2(p*9.+time*.6);
   vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
   if(n.y<0.)n=-n;
   n=normalize(n+vec3(.09*(grit-.75),0.,.055*sin(14.*p.y+grit*5.-time*2.)));
   vec3 view=normalize(cameraPosition-pos);
   float fres=pow(1.-max(0.,dot(view,n)),3.);
   vec3 col=mix(vec3(.13,.74,.7),vec3(.014,.22,.36),smoothstep(0.,6.,depth));
   col=mix(col,vec3(.56,.8,.93),.62*fres);
   float glint=pow(max(0.,dot(reflect(-view,n),light)),180.);
   col+=vec3(1.,.86,.54)*glint*1.6*(1.-overcast);
   float foam=1.-smoothstep(.02,.23,depth-.18*grit);
   foam+=smoothstep(.42,.58,pos.y+.12*(grit-.6))*(1.-smoothstep(0.,2.5,depth));
   vec2 d=p-boat.xy,axis=vec2(-sin(boat.z),cos(boat.z));
   float aft=dot(d,axis),side=abs(dot(d,vec2(axis.y,-axis.x)));
   float wake=abs(side-.55-max(0.,aft)*.31);
   foam+=boat.w*smoothstep(-1.,1.,aft)*(1.-smoothstep(1.,12.,aft))*(1.-smoothstep(.01,.35,wake-.12*grit));
   col=mix(col,vec3(.91,.99,1.),clamp(foam*grit*1.5,0.,1.));
   col=mix(col,vec3(.75,.86,.89),smoothstep(48.,158.,distance(cameraPosition,pos)));
   gl_FragColor=vec4(col*day*(1.-.34*overcast),1.);
  }`
 }),world)
 waterMesh.frustumCulled=false
 const sand=new T.PlaneGeometry(510,98,320,100).rotateX(-PI/2).translate(0,0,39)
 const pts=sand.attributes.position,colors=[]
 for(let i=0;i<pts.count;i++){
  const a=pts.getX(i),b=pts.getZ(i)
  pts.setY(i,sandHeight(a,b))
  const c=new T.Color(0xf5d6a0).multiplyScalar((b<3?.68:1)*(.92+.08*sin(8*a+13*b)))
  colors.push(c.r,c.g,c.b)
 }
 sand.setAttribute('color',new T.Float32BufferAttribute(colors,3));sand.computeVertexNormals()
 mesh(sand,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),world).receiveShadow=true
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
 return {scene:world,dome,fill,key,u}
}
function renderCoast(dt,day){
 cameraStep(dt);movePlayer(dt);placeCamera()
 const {dome,fill,key,u}=coast
 dome.position.copy(cam.position)
 key.target.position.set(x,0,z);key.position.copy(key.target.position).add(sun.position)
 key.intensity=sun.intensity;fill.intensity=ambient.intensity
 coast.scene.fog.color.set(0xb9d9dd).multiplyScalar(day)
 rain.visible=rainAmount>.04
 u.boat.value.set(x,z,ride?.heading||0,ride?min(1,Math.abs(ride.velocity)/4):0)
 spot.textContent='Breakwater Beach · '+(ride?ride.v.name:'Sand dunes')
 hint.textContent=ride?'Steer with A / D or the stick · '+Math.round(Math.abs(ride.velocity)*3.6)+' km/h':'Walk the beach · Worlds to return'
 renderer.shadowMap.needsUpdate=t-lastShadow>shadowInterval||shadowDirty
 if(renderer.shadowMap.needsUpdate){lastShadow=t;shadowDirty=false}
 renderer.render(coast.scene,cam)
}
