// Seeded Gippsland reserve. One world unit is one metre.
const campZ=184
const tracks=[
 [[0,6],[0,19],[-8,40],[-6,57],[9,82],[13,104],[0,133],[-6,152],[0,170],[0,182]],
 [[-6,57],[-80,90],[-157,72],[-238,120],[-307,204],[-264,291],[-138,335],[0,309],[0,184]],
 [[13,104],[90,90],[160,132],[220,194],[295,181],[372,82],[330,-65],[262,-154],[165,-206],[38,-176],[38,-50]],
 [[38,-176],[-95,-230],[-221,-194],[-287,-100],[-238,120]],
 [[0,309],[90,384],[210,409],[295,181]],
 [[-6,57],[-36,32],[-68,16],[-88,-1],[-114,-2],[-166,-13],[-207,-6],[-236,-5],[-257,11]],
 [[-166,-13],[-166,-36]],
 [[-287,-100],[-402,-184],[-418,-302],[-323,-399],[-95,-230]]
]
const paths=tracks.flatMap(route=>route.slice(1).map(([b,d],i)=>{
 const [a,c]=route[i],u=b-a,v=d-c
 return {a,c,u,v,len:u*u+v*v}
}))
function nearTrack(px,pz,width=2){
 return paths.some(({a,c,u,v,len})=>{
  const dx=px-a,dz=pz-c,k=Math.max(0,Math.min(1,(dx*u+dz*v)/len))
  return (dx-k*u)**2+(dz-k*v)**2<width*width
 })
}
function hills(a,b){
 const s=Math.min(1,Math.max(0,(Math.hypot(a,b+16)-41)/85))
 const h=9+4*Math.sin(a*.031+b*.013)+3*Math.cos(b*.038)+1.3*Math.sin(a*.075)*Math.sin(b*.069)
 const k=Math.min(1,Math.max(0,(Math.hypot(a,b-campZ)-9)/28))
 return .6+s*s*(3-2*s)*(7+(h-7)*k*k*(3-2*k))
}
function bushDensity(a,b){
 return sin(.041*a+.017*b)+cos(.056*b-.031*a)+.65*sin(.12*a)*cos(.074*b)
}
function fieldSeed(i,j){
 let seed=(Math.imul(i,73856093)^Math.imul(j,19349663)^273189)>>>0
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const forestGrid=new Map(),rails=[]
function forestCollision(a,b){
 const i=Math.floor(a/20),j=Math.floor(b/20)
 for(let m=i-1;m<=i+1;m++)for(let n=j-1;n<=j+1;n++){
  const group=forestGrid.get(m*100+n)
  if(group&&group.some(p=>(a-p.x)**2+(b-p.z)**2<p.rad**2))return true
 }
 return false
}
function inTent(a,b){return Math.abs(a)<2.3&&Math.abs(b-campZ)<2.6}
function blockedField(a,b){
 if(Math.max(Math.abs(a),Math.abs(b))>500)return true
 const dx=Math.abs(a),dz=b-campZ
 if(dx<2.55&&Math.abs(dz)<2.85&&(dx>2.06||dz>2.32||dz< -2.3&&dx>.78))return true
 if(Math.abs(b-campZ)<2&&dx>1&&dx<2.2)return true
 return rails.some(([px,lo,hi])=>Math.abs(a-px)<.32&&b>lo-.2&&b<hi+.2)||forestCollision(a,b)
}
function makeCountryside(){
 const earth=new T.MeshLambertMaterial({vertexColors:true,map:maps.earth})
 for(let bx=-720;bx<720;bx+=120)for(let bz=-720;bz<720;bz+=120){
  const step=bx<0&&bx>=-360&&bz===-120?120:60
  const geo=new T.PlaneGeometry(120,120,step,step)
  geo.rotateX(-PI/2);geo.translate(bx+60,0,bz+60)
  const {position:p,uv}=geo.attributes,shade=[]
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getZ(i)
   p.setY(i,bankHeight(a,b));uv.setXY(i,a*.4,b*.4)
   const c=new T.Color(0xb5a659).lerp(new T.Color(0x526539),clamp(.48+.26*bushDensity(a,b),0,1))
   c.multiplyScalar(.93+.06*sin(.41*a+.15*b))
   if(a< -34&&radiusAt(a,b)<1.09)c.setHex(radiusAt(a,b)<1?0x907653:0xb59e6b)
   shade.push(c.r,c.g,c.b)
  }
  const idx=[]
  for(let i=0;i<geo.index.count;i+=3){
   const v=geo.index.array.subarray(i,i+3)
   if(!v.every(k=>Math.abs(p.getX(k)-11)<=45&&Math.abs(p.getZ(k)+16)<=36))idx.push(...v)
  }
  geo.setIndex(idx);geo.setAttribute('color',new T.Float32BufferAttribute(shade,3));geo.computeVertexNormals()
  mesh(geo,earth).receiveShadow=true
 }
 // Worn tracks with irregular shoulders, following the terrain.
 const verts=[],uvs=[],idx=[],tints=[]
 for(const {a,c,u,v,len} of paths){
  const d=Math.sqrt(len),steps=Math.ceil(d/.8)
  for(let i=0;i<=steps;i++){
   const k=i/steps,A=a+u*k,B=c+v*k
   for(const side of [-1,-.75,0,.75,1]){
    const w=side*(1.43+.12*sin(A*.7+B*.4))
    const px=A+w*v/d,pz=B-w*u/d
    const n=verts.length/3
    verts.push(px,ground(px,pz)+.048,pz);uvs.push(px*.54,pz*.54)
    const tint=new T.Color(Math.abs(side)===1?0x908848:side===0?0xaf935c:0xc7ac79)
    tints.push(tint.r,tint.g,tint.b)
    if(i&&side!==-1)idx.push(n-6,n-1,n,n-6,n,n-5)
   }
  }
 }
 const path=new T.BufferGeometry()
 path.setAttribute('position',new T.Float32BufferAttribute(verts,3));path.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 path.setAttribute('color',new T.Float32BufferAttribute(tints,3));path.setIndex(idx);path.computeVertexNormals()
 mesh(path,new T.MeshLambertMaterial({map:maps.earth,vertexColors:true,side:T.DoubleSide})).receiveShadow=true
 // Independent seeds keep neighbouring cells stable when changing graphics quality.
 for(let i=-32;i<32;i++)for(let j=-32;j<32;j++){
  const rand=fieldSeed(i,j),group=[]
  for(let k=0;k<17;k++){
   const a=(i+rand())*20,b=(j+rand())*20
   if(rand()>.043+.84*clamp((bushDensity(a,b)+.25)*.61,0,1)||radiusAt(a,b)<(a< -34?1.16:1.72)||trail(a,b)||nearTrack(a,b,3.1)||Math.hypot(a,b-campZ)<13)continue
   const h=4+rand()*10
   group.push({x:a,z:b,y:ground(a,b),rad:.27+h*.017,h,spin:rand()*6})
  }
  forestGrid.set(i*100+j,group)
 }
 westernBed()
 buildPaddocks()
 buildTent()
 trailMarker(1.85,15,PI,'CAMP  180 m')
 trailMarker(-8.3,56,PI,'CAMP  135 m')
 trailMarker(15,103,PI,'CAMP  88 m')
 trailMarker(2,170,PI,'SOUTH CAMP')
 trailMarker(-2,168,0,'LAKES  175 m')
 trailMarker(40,-57,0,'RIDGE WALK')
 scene.add(sun.target)
}
function buildPaddocks(){
 const planks=[]
 for(const [a,start,end] of [[-17,21,106],[24,27,92],[24,112,181],[-24,91,167],[64,42,145],[-110,-79,152],[205,-211,202],[-203,20,256],[43,205,391]]){
  let last
  for(let b=start;b<=end;b+=3){
   if(nearTrack(a,b,3.1)||radiusAt(a,b)<1.2){last=null;continue}
   const y=ground(a,b)
   planks.push([a,y+.62,b,.14,1.38,.14,0])
   if(last){
    const slope=y-last.y
    rails.push([a,b-3,b])
    for(const h of [.49,1.02])planks.push([a,y+h-slope/2,b-1.5,.085,.12,Math.hypot(3,slope),-Math.atan2(slope,3)])
   }
   last={y}
  }
 }
 const fence=new T.InstancedMesh(box,new T.MeshLambertMaterial({color:0x96704a,map:maps.plank}),planks.length)
 planks.forEach(([a,y,b,w,h,d,r],i)=>{
  dummy.position.set(a,y,b);dummy.rotation.set(r,0,0);dummy.scale.set(w,h,d);dummy.updateMatrix();fence.setMatrixAt(i,dummy.matrix)
 })
 fence.castShadow=fence.receiveShadow=true;scene.add(fence)
}
function buildTent(){
 const home=new T.Group();home.position.set(0,ground(0,campZ),campZ);scene.add(home)
 const canvas=0xd28b39,trim=0x365448,wood=0x8a5838
 function block(c,a,y,b,w,h,d){
  const m=put(box,c,a,y,b,w,h,d,home);m.castShadow=m.receiveShadow=true
  return m
 }
 block(trim,0,.037,0,4.7,.074,5.35)
 block(canvas,0,1.18,2.62,4.7,2.36,.08)
 for(const side of [-1,1]){
  block(canvas,side*2.34,1.18,0,.09,2.36,5.3)
  block(canvas,side*1.69,1.18,-2.62,1.35,2.36,.09)
  block(trim,side*1.26,2.76,0,2.75,.12,5.84).rotation.z=-side*.36
  block(0xf8bb5f,side*1.05,1.15,-2.71,.18,2.3,.22)
  for(const b of [-2.66,2.66])block(wood,side*2.36,1.18,b,.1,2.46,.1)
  block(wood,side*1.62,.24,.6,1.13,.32,2.37)
  block(side===1?0x38787b:0xb75d31,side*1.62,.47,.6,1.09,.21,2.31)
  block(0xf7dfb4,side*1.62,.61,1.38,.85,.18,.5)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-2.38,2.31,0,2.38,2.31,0,0,3.27,0],3));g.computeVertexNormals()
  mesh(g,canvas,home).position.z=side*2.62
 }
 block(trim,0,2.21,-2.63,2.12,.32,.12)
 block(wood,0,2.96,-.3,.035,.57,.035)
 block(new T.MeshBasicMaterial({color:0xffdf90}),0,2.6,-.3,.24,.28,.24)
 const lamp=new T.PointLight(0xffc267,8,5);lamp.position.set(0,2.36,-.3);home.add(lamp)
 for(let i=0;i<10;i++){
  const a=i*PI/5
  put(rock,0x786a5d,4+.73*cos(a),.1,-5+.73*sin(a),.27,.2,.26,home)
 }
 for(let i=0;i<3;i++)block(wood,4,.16+i*.1,-5,.97,.15,.15).rotation.y=i*2
 block(wood,5.8,.37,-5,.51,.41,2.1)
 for(const b of [-5.7,-4.3])block(wood,5.8,.18,b,.44,.36,.2)
}
function fieldPool(g,mat,cap){
 const obj=new T.InstancedMesh(g,mat,cap)
 obj.count=0;obj.frustumCulled=false;scene.add(obj)
 return obj
}
function scatter(obj,a,y,b,w,h,d,heading,color,tilt=0){
 if(obj.count>=obj.instanceMatrix.count)return
 dummy.position.set(a,y,b);dummy.rotation.set(0,heading,tilt);dummy.scale.set(w,h,d);dummy.updateMatrix()
 obj.setMatrixAt(obj.count,dummy.matrix);obj.setColorAt(obj.count++,new T.Color(color))
}
function createFields(){
 const trunks=fieldPool(new T.CylinderGeometry(.46,1,1,6),new T.MeshLambertMaterial({map:maps.bark}),3500)
 const crowns=fieldPool(leaves,canopy.material,7300)
 crowns.customDepthMaterial=canopy.customDepthMaterial
 const shrubs=fieldPool(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),1600)
 const grassMat=new T.MeshLambertMaterial({side:T.DoubleSide})
 grassMat.onBeforeCompile=s=>{
  s.uniforms.breeze=uniforms.time
  s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=position.y*.15*sin(breeze*2.+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4);')
 }
 const tuft=new T.BufferGeometry(),points=[]
 for(let k=0;k<7;k++){
  const a=k*2.4,u=cos(a),v=sin(a),r=.25+.14*sin(k)
  points.push(r*u-.08*v,0,r*v+.08*u,r*u+.08*v,0,r*v-.08*u,u*.65,.72+.27*cos(k),v*.65)
 }
 tuft.setAttribute('position',new T.Float32BufferAttribute(points,3));tuft.computeVertexNormals()
 const grass=fieldPool(tuft,grassMat,9600)
 const petals=fieldPool(new T.IcosahedronGeometry(.04,0),new T.MeshLambertMaterial(),1800)
 trunks.castShadow=crowns.castShadow=shrubs.castShadow=true
 grass.receiveShadow=trunks.receiveShadow=shrubs.receiveShadow=true
 const all=[trunks,crowns,shrubs,grass,petals]
 let old=''
 return function(){
  const cx=Math.round(x/8),cz=Math.round(z/8),key=[cx,cz,quality.value].join()
  if(key===old)return
  old=key
  const density=presets[quality.value][4]
  for(const m of all)m.count=0
  const X=cx*8,Z=cz*8
  for(let i=Math.floor(X/20)-7;i<=Math.floor(X/20)+7;i++)for(let j=Math.floor(Z/20)-7;j<=Math.floor(Z/20)+7;j++){
   for(const p of forestGrid.get(i*100+j)||[]){
    const {x:a,y,z:b,h,spin}=p,dist=(a-X)**2+(b-Z)**2
    if(dist>135**2)continue
    scatter(trunks,a,y+h*.32-.2,b,h*.024,h*.69,h*.024,spin,0xaf9880)
    for(let k=0;k<(dist<55**2?4:2);k++){
     const dir=spin+k*1.57
     scatter(crowns,a+.092*h*cos(dir),y+h*(.68+k*.057),b+.092*h*sin(dir),h*.69,h*.52,1,dir,k%2?0x779454:0x496d52,.12*sin(dir))
    }
   }
  }
  for(let i=cx-5;i<=cx+5;i++)for(let j=cz-5;j<=cz+5;j++){
   const rand=fieldSeed(i+900,j)
   for(let k=0;k<110*density;k++){
    const a=i*8+rand()*8,b=j*8+rand()*8,r=radiusAt(a,b)
    if(r<(a< -34?1.065:1.24)||trail(a,b)||nearTrack(a,b,1.45)||Math.hypot(a,b-campZ)<4||atCounter(a,b))continue
    const y=ground(a,b),h=.19+rand()*.36,w=.23+rand()*.39,spin=rand()*6
    if(k<6&&r>1.35&&bushDensity(a,b)>.15&&!nearTrack(a,b,2.5)){
     scatter(shrubs,a,y+.19,b,w*1.6,h*1.5,w*1.35,spin,k%3?0x61773a:0x73674e)
    }
    scatter(grass,a,y-.034,b,w,h,w,spin,k%4===0?0xc0ac52:k%3?0x869342:0x637937)
    if(k%9===0)scatter(petals,a,y+h*.78,b,1,.64,1,spin,k%2?0xffc342:0xfff7d3)
   }
  }
  for(const m of all){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  shadowDirty=true
 }
}
function atCounter(a,b){return Math.abs(a-5)<2.3&&Math.abs(b-10.5)<1.4}
function createWildlife(){
 const flock=[],rabbits=[]
 for(let i=0;i<9;i++){
  const bird=new T.Group();bird.name="Magpie";scene.add(bird)
  put(sphere,0x262d33,0,0,0,.083,.08,.24,bird)
  put(sphere,0xf7eabc,0,.04,-.21,.065,.05,.09,bird)
  const wings=[-1,1].map(side=>{
   const wing=new T.Group();bird.add(wing)
   put(sphere,0x242733,.23*side,0,0,.31,.025,.124,wing)
   put(sphere,0xf5efd6,.29*side,.012,.018,.135,.022,.084,wing)
   return wing
  })
  flock.push({bird,wings})
 }
 for(let i=0;i<10;i++){
  const bunny=new T.Group();bunny.name="Rabbit";scene.add(bunny)
  const coat=i%2?0x997656:0x7b6852
  put(sphere,coat,0,.155,0,.125,.154,.235,bunny)
  put(sphere,coat,0,.265,-.168,.108,.111,.115,bunny)
  put(sphere,0xfff9e1,0,.15,.216,.066,.066,.066,bunny)
  for(const s of [-1,1]){
   put(sphere,coat,s*.05,.401,-.12,.035,.134,.036,bunny).rotation.x=.41
   put(sphere,0x171813,s*.085,.29,-.235,.018,.018,.018,bunny)
   put(sphere,coat,s*.087,.05,.046,.055,.042,.139,bunny)
  }
  rabbits.push(bunny)
 }
 return dt=>{
  flock.forEach(({bird,wings},i)=>{
   const a=t*.22+i*.19,r=17+i%4*3
   bird.position.set(x+r*cos(a),feet+12+i*.6+1.5*sin(a*2),z+r*sin(a))
   bird.rotation.y=PI-a
   wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*(.21+sin(t*10+i)*max(0,cos(a*3))*.75))
  })
  rabbits.forEach((o,i)=>{
   const p=o.position
   if(!o.userData.active||Math.hypot(x-p.x,z-p.z)>49){
    const a=i*2.4+Math.floor(t*.5)*.63
    p.set(x+(12+i*2)*cos(a),0,z+(12+i*2)*sin(a))
    o.userData.active=!inTent(p.x,p.z)&&radiusAt(p.x,p.z)>1.32&&!blockedField(p.x,p.z)
   }
   o.visible=o.userData.active
   if(!o.visible)return
   const flee=Math.hypot(x-p.x,z-p.z)<6
   const a=flee?Math.atan2(p.x-x,p.z-z):i*7+sin(t*.48+i)
   const speed=flee?3.8:sin(t*.82+i)>0?.85:0
   const A=p.x+dt*sin(a)*speed,B=p.z+dt*cos(a)*speed
   if(radiusAt(A,B)>1.24&&!blockedField(A,B)&&!inTent(A,B)){p.x=A;p.z=B}
   o.rotation.y=PI+a
   p.y=ground(p.x,p.z)+(speed?.19*Math.abs(sin(t*9+i)):0)
  })
 }
}
function reserveMap(){
 let svg='<svg viewBox="-530 -530 1060 1060" aria-label="One kilometre reserve"><rect x="-500" y="-500" width="1000" height="1000" fill="#bcc58a"/>'
 for(let a=-475;a<500;a+=50)for(let b=-475;b<500;b+=50)if(bushDensity(a,b)>.25)svg+='<circle cx="'+a+'" cy="'+b+'" r="34" fill="#657f50" opacity=".6"/>'
 for(const route of tracks)svg+='<polyline fill="none" stroke="#80542e" stroke-width="7" points="'+route.map(p=>p.join(',')).join(' ')+'"/>'
 svg+='<path d="M-187 -48 Q-175 -54 -167 -48 T-147 -48" stroke="#135c76" stroke-width="14" fill="none"/>'
 for(const l of lakes)svg+='<ellipse fill="#135c76" cx="'+l.cx+'" cy="'+l.cz+'" rx="'+l.rx+'" ry="'+l.rz+'"/>'
 for(const [a,b,name] of [[-286,-105,'West lakes'],[5,-79,'Jetty'],[-97,230,'South Camp'],[-400,-340,'Bush trail'],[206,46,'Paddocks'],[372,-425,'N ↑'],[-458,463,'1 km × 1 km']]){
  svg+='<text style="font:bold 35px system-ui;fill:#182f25;paint-order:stroke;stroke:#eee4bb;stroke-width:5" x="'+a+'" y="'+b+'">'+name+'</text>'
 }
 return svg+'<rect x="-9" y="176" width="18" height="18" fill="#b65423"/><path transform="translate('+x+' '+z+') rotate('+yaw*180/PI+')" d="M0 -29L19 22L0 11L-19 22Z" stroke="#20302c" stroke-width="5" fill="#ffda45"/></svg>'
}

// Keep the familiar jetty shoals, then draw a different set of feeding grounds per trip.
function populateWaters(spots){
 for(const p of spots){
  if(p[0]===0)continue
  p[0]+=(R()-.5)*1.2;p[1]+=(R()-.5)*1.1
 }
 for(const [a,b,choices] of [[-10,-16,[0,1,2]],[8,-10,[0,2]],[0,-30,[0,1]],[44,-22,[3,4,5]],[33,-20,[3,4,5]],[51,-44,[1,3,5]]]){
  spots.push([a+R()-.5,b+R()-.5,choices[Math.floor(R()*choices.length)]])
 }
 for(const l of lakes.slice(3)){
  const count=l===lakes[3]?14:12
  const start=R()*PI*2
  for(let k=0;k<count;k++){
   const angle=start+(k+.54*R())*2*PI/count
   const r=.56+R()*.27
   spots.push([l.cx+l.rx*cos(angle)*r,l.cz+l.rz*sin(angle)*r,Math.floor(R()*6)])
  }
 }
 for(const a of [-176,-167,-158])spots.push([a+R()-.5,creekZ(a)+R()-.5,R()<.5?1:5])
 return spots
}
function sameWater(a,b,c,d){
 const source=lakeFor(a,b),target=lakeFor(c,d)
 if(source===target&&a>=-34)return true
 if(a>=-34||c>=-34||Math.abs(a-c)>17||Math.abs(b-d)>17)return false
 for(let k=1;k<8;k++)if(radiusAt(a+(c-a)*k/8,b+(d-b)*k/8)>.99)return false
 return true
}
function localSchool(){
 const l=lakeFor(x,z)
 if(x>=-34)return schools[l===lakes[2]?8:l===lakes[1]?4:1]
 return schools.reduce((best,s)=>(s.sx-x)**2+(s.sz-z)**2<(best.sx-x)**2+(best.sz-z)**2?s:best)
}
function westernBed(){
 const geo=new T.PlaneGeometry(250,110,250,110)
 geo.rotateX(-PI/2);geo.translate(-160,0,-48)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,-depthAt(p.getX(i),p.getZ(i)))
 geo.computeVertexNormals()
 const tex=maps.earth.clone();tex.repeat.set(97,44);tex.needsUpdate=true
 mesh(geo,new T.MeshStandardMaterial({color:0x95805b,map:tex}),depthScene)
 const reeds=fieldPool(trunk,new T.MeshLambertMaterial(),1600)
 const rand=fieldSeed(116,84)
 for(const l of lakes.slice(3))for(let i=0;i<950;i++){
  const a=rand()*PI*2,r=.992-rand()*.009
  const A=l.cx+l.rx*r*cos(a),B=l.cz+l.rz*r*sin(a)
  if(Math.abs(sin(a*9))<.57||radiusAt(A,B)<.98)continue
  scatter(reeds,A,.18,B,.03,.63+rand()*.67,.03,rand()*6,0x91954b,rand()*.31)
 }
 trailMarker(-8.2,59,0,'WEST LAKES')
 trailMarker(-87,-2,0,'LAKE WATTLE')
 trailMarker(-208,-6,0,'BLACKWOOD')
 trailMarker(-166,-37,0,'REED CREEK')
}
