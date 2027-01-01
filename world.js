// Seeded Gippsland reserve. One world unit is one metre.
const campZ=184,reserveEdge=1000
const properties=[
 {id:'gum',name:'Red Gum',a:-720,b:-700,price:2400},
 {id:'spur',name:'Eagle Spur',a:720,b:-700,price:3800},
 {id:'fern',name:'Fern Ridge',a:-720,b:700,price:5200},
 {id:'glen',name:'Stag Glen',a:720,b:700,price:7600}
]
function propertyAt(a,b){
 return properties.find(p=>Math.abs(a-p.a)<=150&&Math.abs(b-p.b)<=150)
}
function ownsLand(p){return trips.land?.includes(p.id)===true}
function privateGround(a,b){
 const p=propertyAt(a,b)
 return p&&!ownsLand(p)?p:null
}
const tracks=[
 [[0,8.5],[0,19],[-8,40],[-6,57],[9,82],[13,104],[0,133],[-6,152],[0,170],[0,178]],
 [[-6,57],[-80,90],[-157,72],[-238,120],[-307,204],[-264,291],[-138,335],[0,309],[-12,218],[-10,183],[0,170]],
 [[13,104],[90,90],[160,132],[220,194],[295,181],[372,82],[330,-65],[262,-154],[165,-206],[82,-197],[38,-176],[38,-50]],
 [[38,-176],[-95,-230],[-221,-194],[-287,-100],[-406,-102],[-416,23],[-238,120]],
 [[0,309],[90,384],[210,409],[295,181]],
 [[-6,57],[-36,32],[-68,16],[-124,7],[-161,-2],[-210,-12],[-257,-13],[-303,-1],[-345,-6],[-382,11]],
 [[-257,-13],[-257,-36]],
 [[20,-16],[143,-16]],[[158,-35],[158,-161]],[[90,90],[100,35],[114,-16]],
 [[-8,40],[-26,36],[-32,5],[-34,-30],[-19,-54],[20,-68],[38,-50],[44,-16]],
 [[-34,-30],[-79,-62],[-99,-92],[-143,-109],[-192,-105],[-221,-194]],
 [[-99,-92],[-92,-39],[-99,-5],[-124,7]],
 [[38,-50],[86,-77],[131,-91],[158,-88],[203,-67],[229,-29],[207,30],[160,132]],
 [[-80,90],[-67,138],[-44,167],[0,170],[48,158],[90,90]],
 [[0,19],[17,31],[42,26],[77,33],[100,35]],
 [[38,-176],[18,-238],[-21,-281],[-95,-230]],
 [[0,309],[-12,339],[4,378],[-6,412],[0,445],[0,465]],
 [[-264,291],[-220,359],[-143,395],[-71,421],[-6,412]],
 [[210,409],[150,433],[75,422],[0,445]],
 [[-287,-100],[-402,-184],[-418,-302],[-323,-399],[-95,-230]],
 [[-323,-399],[-516,-470],[-615,-632],[-720,-700],[-860,-610],[-910,-352],[-861,24],[-915,350],[-720,700]],
 [[-323,-399],[30,-450],[298,-566],[536,-518],[720,-700],[897,-434],[862,-164],[916,226],[815,478],[720,700]],
 [[-720,-700],[-431,-857],[-158,-800],[30,-840],[320,-896],[720,-700]],
 [[-720,700],[-446,838],[-192,766],[160,827],[412,769],[720,700]],
 [[-416,23],[-562,94],[-724,29],[-861,24]],
 [[-307,204],[-488,347],[-593,568],[-720,700]],
 [[372,82],[514,164],[725,112],[916,226]],
 [[210,409],[403,569],[584,555],[720,700]]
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
 if(b>438&&b<695&&Math.abs(a)<145){
  const m=T.MathUtils.smoothstep(b,438,474)*(1-T.MathUtils.smoothstep(b,625,695))*(1-T.MathUtils.smoothstep(Math.abs(a),108,145))
  return hills(a,438)*(1-m)+sandHeight(-a,488-Math.min(b,520))*m
 }
 const s=Math.min(1,Math.max(0,(Math.hypot(a,b+16)-41)/85))
 const h=9+4*Math.sin(a*.031+b*.013)+3*Math.cos(b*.038)+1.3*Math.sin(a*.075)*Math.sin(b*.069)
 const k=Math.min(1,Math.max(0,(Math.hypot(a,b-campZ)-9)/28))
 return .6+s*s*(3-2*s)*(7+(h-7)*k*k*(3-2*k))
}
// Western gullies hold moisture, exposed eastern slopes dry out.
function moisture(a,b){
 return T.MathUtils.smoothstep(-a+.38*b+137*sin(.009*b+.004*a)+86*cos(.014*a-.007*b)+28*bushDensity(a,b),-470,470)
}
function bushDensity(a,b){
 return sin(.041*a+.017*b)+cos(.056*b-.031*a)+.65*sin(.12*a)*cos(.074*b)
}
function fieldSeed(i,j){
 let seed=(Math.imul(i,73856093)^Math.imul(j,19349663)^273189)>>>0
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const forestGrid=new Map(),rails=[]
function forestCell(i,j){
 const key=i*256+j
 if(forestGrid.has(key))return forestGrid.get(key)
  const rand=fieldSeed(i,j),group=[]
  for(let k=0;k<17;k++){
   const a=(i+rand())*20,b=(j+rand())*20
   if(extraStops.some(([,u,v])=>(u-a)**2+(v-b)**2<115)||padNear(a,b,8)>0||b>459&&b<640&&Math.abs(a)<142||rand()>.043+.84*clamp((bushDensity(a,b)+.25)*.61,0,1)||radiusAt(a,b)<(a< -34?1.16:1.72)||trail(a,b)||nearTrack(a,b,3.65)||Math.hypot(a,b-campZ)<13)continue
   const h=4+rand()*10
   group.push({x:a,z:b,y:ground(a,b),rad:.27+h*.017,h,spin:rand()*6})
  }
 const trees=group.filter(p=>p.spin/6<.32+.92*moisture(p.x,p.z)).filter(p=>Math.abs(p.x+9)>3.6||Math.abs(p.z-25)>4.6)
 forestGrid.set(key,trees)
 return trees
}
function forestCollision(a,b){
 const i=Math.floor(a/20),j=Math.floor(b/20)
 for(let m=i-1;m<=i+1;m++)for(let n=j-1;n<=j+1;n++){
  const group=forestCell(m,n)
  if(group&&group.some(p=>(a-p.x)**2+(b-p.z)**2<p.rad**2))return true
 }
 return false
}
function inTent(a,b){return campPads.some(([,A,B],i)=>(!i||trips.pitchSite===i)&&Math.abs(a-A)<2.3&&Math.abs(b-B)<2.6)}
function blockedField(a,b){
 if(Math.abs(a)<143&&b>477&&b<640||Math.max(Math.abs(a),Math.abs(b))>reserveEdge)return true
 for(const [i,[,A,B]] of campPads.entries()){
 if(i!==0&&i!==trips.pitchSite)continue
 const dx=Math.abs(a-A),dz=b-B
 if(dx<2.55&&Math.abs(dz)<2.85&&(dx>2.06||dz>2.32||dz< -2.3&&dx>.78))return true
 if(Math.abs(dz)<2&&dx>1&&dx<2.2)return true
 }
 return rails.some(([px,lo,hi])=>Math.abs(a-px)<.32&&b>lo-.2&&b<hi+.2)||forestCollision(a,b)
}
// Grass, leaf litter and stony ground share UVs with the RGB height channels.
function applyRelief(mat){
 mat.bumpMap=maps.relief;mat.bumpScale=.72
 mat.onBeforeCompile=s=>{
  for(const id of ['leafy_grass','leaves_forest_ground','sparse_grass'])s.uniforms[id]={value:maps[id]}
  s.uniforms.litter={value:maps.soil};s.uniforms.stones={value:maps.meadow}
  s.vertexShader='varying vec3 groundMix;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec2 p=position.xz;
   float patchiness=sin(p.x*.39+p.y*.21)*cos(p.y*.53)+.5*sin(p.y*.9-p.x*.65);
   float damp=smoothstep(-470.,470.,-p.x+.38*p.y+137.*sin(.009*p.y+.004*p.x)+86.*cos(.014*p.x-.007*p.y));
   float leaf=.81*smoothstep(.26,1.25,damp+.45*patchiness);
   float gravel=.78*smoothstep(.22,1.22,-patchiness*.65+.33-damp*.49+4.*(1.-normal.y));
   groundMix=vec3((1.-leaf)*(1.-gravel),leaf*(1.-gravel),gravel);`)
  const bump=T.ShaderChunk.bumpmap_pars_fragment.replace(/texture2D\( bumpMap, vBumpMapUv(.*?)\s*\)\.x/g,'dot(texture2D(bumpMap,vMapUv$1).rgb,groundMix)').replaceAll('vBumpMapUv','vMapUv')
  s.fragmentShader='varying vec3 groundMix; uniform sampler2D litter,stones,leafy_grass,leaves_forest_ground,sparse_grass;\n'+s.fragmentShader.replace('#include <bumpmap_pars_fragment>',bump).replace('#include <map_fragment>',`
   vec3 soil=texture2D(map,vMapUv).rgb*groundMix.x+texture2D(litter,vMapUv).rgb*groundMix.y*1.24+texture2D(stones,vMapUv).rgb*groundMix.z;
   vec2 detailUV=mat2(.79,-.61,.61,.79)*groundXZ;
   vec3 turf=texture2D(leafy_grass,detailUV*.48).rgb;
   vec3 blades=texture2D(sparse_grass,groundXZ*.89).rgb;
   vec3 leaves=texture2D(leaves_forest_ground,detailUV*1.06).rgb;
   float cover=smoothstep(.17,.73,texture2D(stones,groundXZ*.056).g+.25*(turf.g-.45));
   vec3 grass=mix(blades*1.68,turf*.93,cover);
   vec3 floorColor=mix(soil,grass,.38+.47*cover);
   floorColor=mix(floorColor,leaves,.82*groundMix.y*smoothstep(.21,.6,soil.r));
   diffuseColor.rgb*=floorColor;
  `)
 }
}
function makeCountryside(){
 const earth=new T.MeshStandardMaterial({vertexColors:true,map:maps.grass,color:new T.Color(1.92,1.98,1.91),roughness:.94,bumpMap:maps.soil,bumpScale:.018})
 for(let bx=-1080;bx<1080;bx+=120)for(let bz=-1080;bz<1080;bz+=120){
  const step=bx===240&&bz===0?180:bx===120&&(bz===-120||bz===-240||bz===0)?180:bx<0&&bx>=-480&&bz===-120?120:60
  const geo=new T.PlaneGeometry(120,120,step,step)
  geo.rotateX(-PI/2);geo.translate(bx+60,0,bz+60)
  const {position:p,uv}=geo.attributes,shade=[]
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getZ(i)
   p.setY(i,bankHeight(a,b));uv.setXY(i,a*.4,b*.4)
   const c=new T.Color(0x998959).lerp(new T.Color(0x526539),clamp(.48+.26*bushDensity(a,b),0,1))
   const wet=moisture(a,b)
   c.lerp(new T.Color(0xb0956d),.59*(1-wet)**3).lerp(new T.Color(0x40583c),.53*wet**3)
   const slope=Math.hypot(hills(a+1,b)-hills(a-1,b),hills(a,b+1)-hills(a,b-1))
   c.lerp(new T.Color(0x9b8261),clamp((slope-.22)*1.8,0,.76))
   c.multiplyScalar(.91+.06*sin(.41*a+.15*b)+.05*cos(.28*a-.31*b))
   if((a< -34||a>90)&&radiusAt(a,b)<1.09)c.setHex(radiusAt(a,b)<1?0x907653:0xb59e6b)
   if(b>448&&b<640&&Math.abs(a)<132)c.lerp(new T.Color(0xffd996),T.MathUtils.smoothstep(b,448,468))
   shade.push(c.r,c.g,c.b)
  }
  const idx=[]
  for(let i=0;i<geo.index.count;i+=3){
   const v=geo.index.array.subarray(i,i+3)
   const first=v[0],a=p.getX(first),b=p.getZ(first)
   if(Math.abs(a-11)<48&&Math.abs(b+16)<39&&v.every(k=>Math.abs(p.getX(k)-11)<=45&&Math.abs(p.getZ(k)+16)<=36))continue
   if((a< -80||a>100)&&radiusAt(a,b)<.91)continue
   idx.push(...v)
  }
  geo.setIndex(idx);geo.setAttribute('color',new T.Float32BufferAttribute(shade,3));geo.computeVertexNormals()
  mesh(geo,earth).receiveShadow=true
 }
 const field=trackField()
 finishGround(earth,field);finishGround(bankMat,field)
 // Independent seeds keep neighbouring cells stable when changing graphics quality.
 for(let i=-32;i<32;i++)for(let j=-32;j<32;j++)forestCell(i,j)
 // Broken stands of gums conceal the water, with gaps between the trunks.
 const groveSeed=fieldSeed(74,22)
 for(let k=0;k<68;k++){
  const angle=k*PI/34,r=1.52+groveSeed()*.65
  const a=backwater.cx+backwater.rx*r*cos(angle),b=backwater.cz+backwater.rz*r*sin(angle)
  if(nearTrack(a,b,3)||forestCollision(a,b)||Math.abs(sin(3*angle))<.16)continue
  forestGrid.get(Math.floor(a/20)*256+Math.floor(b/20)).push({x:a,z:b,y:ground(a,b),rad:.44,h:6+groveSeed()*7,spin:groveSeed()*6})
 }
 westernBed()
 buildPaddocks()
 campPads.forEach(([,a,b],i)=>{buildTent(a,b);if(i)trailMarker(a+3.4,b-4,PI,'CAMPSITE')});adjustCamp()
 trailMarker(2.68,14,PI,'CAMP  180 m')
 trailMarker(-3.25,54,PI,'CAMP  135 m')
 trailMarker(16.4,101,PI,'CAMP  88 m')
 trailMarker(3,166,PI,'SOUTH CAMP')
 trailMarker(-4,166,0,'LAKES  175 m')
 trailMarker(161.2,-116,0,'RIDGE WALK')
 trailMarker(-13,212,PI,'BEACH  265 m')
 trailMarker(3.6,307,PI,'BEACH  170 m')
 trailMarker(3.35,461,PI,'PARK & WALK')
 trailMarker(-3.1,470,PI,'BEACH   ↓')
 scene.add(sun.target)
}
function buildPaddocks(){
 const planks=[]
 for(const [a,start,end] of [[-17,21,106],[24,27,92],[24,112,181],[-24,91,167],[64,42,145],[-110,-79,152],[205,-211,202],[-203,20,256],[43,205,391]]){
  let last
  for(let b=start;b<=end;b+=3){
   if(nearTrack(a,b,3.65)||radiusAt(a,b)<1.2){last=null;continue}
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
function buildCampFlame(home){
 const flame=new T.Group()
 home.add(flame);flame.position.set(4,.19,-5);home.userData.flame=flame;flame.visible=false
 const glow=new T.PointLight(0xff8739,7,6);glow.position.y=.77;flame.add(glow)
 const shader=new T.ShaderMaterial({
  uniforms:{clock:uniforms.time},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 coord;
  void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 coord;
  uniform float clock;
  float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float grain(vec2 p){
   vec2 v=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(v),hash(v+vec2(1,0)),f.x),mix(hash(v+vec2(0,1)),hash(v+1.),f.x),f.y);
  }
  void main(){
   float y=coord.y*2.8,x=(coord.x-.5)*2.1;
   float s=mod(clock,500.);
   vec2 p=vec2(x*4.,y*2.9-s*3.6);
   float w=grain(p*.55+vec2(s*.6,0.))-.5;
   x-=w*(.16+y*.32)+.09*y;
   float n=.62*grain(p+vec2(w*2.,0.))+.27*grain(p*2.3)+.11*grain(p*5.);
   float plume=1.-smoothstep(.08,.68,abs(x));
   float heat=plume*(.55+n*.85)-y*.68+.15*sin(19.*x+4.*w);
   float edge=smoothstep(.13,.29,heat);
   vec3 fire=mix(vec3(1.,.18,.025),vec3(1.,.74,.08),smoothstep(.18,.57,heat));
   fire=mix(fire,vec3(1.,.97,.75),smoothstep(.53,.96,heat));
   float smoke=.34*plume*smoothstep(.3,.8,n)*smoothstep(.45,1.4,y)*(1.-smoothstep(1.5,2.8,y));
   float halo=.19*exp(-4.*abs(x)-1.7*y);
   float a=(edge+smoke+halo)*smoothstep(0.,.12,y)*(1.-smoothstep(.88,1.05,abs(coord.x-.5)*2.));
   gl_FragColor=vec4(mix(vec3(.41,.37,.34),fire,clamp(edge+halo*4.,0.,1.)),min(a,1.));
  }`
 })
 const sheet=mesh(new T.PlaneGeometry(2.1,2.8),shader,flame)
 sheet.position.y=1.4;sheet.renderOrder=3
 const sparks=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(24*3),3)
 sparks.setAttribute('position',coords)
 const embers=new T.Points(sparks,new T.PointsMaterial({color:0xffad43,size:.018,transparent:true,depthWrite:false}))
 embers.frustumCulled=false;embers.renderOrder=4;flame.add(embers)
 const coals=new T.InstancedMesh(rock,new T.MeshBasicMaterial({color:0xff5320}),24)
 flame.add(coals)
 for(let i=0;i<24;i++){
  const r=.1+.41*(i%7)/7
  coals.setMatrixAt(i,new T.Matrix4().makeScale(.082,.042,.063).setPosition(r*sin(i*2.4),.015,r*cos(i*2.4)))
 }
 flame.userData.animate=()=>{
  const flicker=.83+.1*sin(14*t)+.09*cos(24*t)+.08*sin(9*t)
  glow.intensity=9*flicker;sheet.scale.y=.88+flicker*.15;sheet.position.y=1.4*sheet.scale.y
  sheet.rotation.y=Math.atan2(x-home.position.x-4,z-home.position.z+5)
  coals.material.color.setRGB(1,.07+.14*flicker,.008)
  for(let i=0;i<24;i++){
   const h=(t*(.44+.042*(i%7))+i*.618)%1
   coords.setXYZ(i,.28*sin(i*7+h*3)+.16*h,.12+h*(.87+.2*(i%9)),.25*cos(i*5+h*4))
  }
  coords.needsUpdate=true
 }
}
function buildTent(A,B){
 const home=new T.Group();home.position.set(A,ground(A,B),B);scene.add(home)
 home.userData.fixture=true;campModels.push(home)
 const canvas=0xd28b39,trim=0x365448,wood=0x8a5838
 function block(c,a,y,b,w,h,d){
  const m=put(box,c,a,y,b,w,h,d,home)
  if(c===canvas)m.userData.fabric=true
  if(!c.isMaterial){
   m.material.map=c===wood?maps.cedar:c===canvas?maps.linen:maps.denim;m.material.bumpMap=m.material.map;m.material.bumpScale=.007
  }
  m.castShadow=m.receiveShadow=true
  return m
 }
 block(trim,0,.037,0,4.7,.074,5.35)
 block(canvas,0,1.18,2.62,4.7,2.36,.08)
 for(const side of [-1,1]){
  block(canvas,side*2.34,1.18,0,.09,2.36,5.3)
  block(canvas,side*1.69,1.18,-2.62,1.35,2.36,.09)
  const roof=block(trim,side*1.26,2.76,0,2.75,.12,5.84);roof.rotation.z=-side*.36;roof.userData.roof=side
  block(0xf8bb5f,side*1.05,1.15,-2.71,.18,2.3,.22)
  for(const b of [-2.66,2.66])block(wood,side*2.36,1.18,b,.1,2.46,.1)
  block(wood,side*1.62,.24,.6,1.13,.32,2.37)
  block(side===1?0x38787b:0xb75d31,side*1.62,.47,.6,1.09,.21,2.31)
  block(0xf7dfb4,side*1.62,.61,1.38,.85,.18,.5)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-2.38,2.31,0,2.38,2.31,0,0,3.27,0],3));g.computeVertexNormals()
  const panel=mesh(g,canvas,home);panel.position.z=side*2.62;panel.userData.gable=true
  const gear=[]
  for(const s of [-1,1]){
   gear.push([side*1.64+s*.265,.35,-1.963,.074,.5,.025,0x4e4539],
    [side*1.64+s*.265,.65,-1.61,.074,.037,.712,0x574d3d],
    [side*1.62,.633,-.27+s*.13,1.07,.023,.04,0x47574d])
  }
  gear.push([side*1.64,.46,-1.968,.172,.107,.024,0xc4ae72],[side*1.64,.46,-1.988,.09,.035,.02,0x433830])
  for(let j=0;j<5;j++)gear.push([side*1.17,.23+j*.47,-2.681,.16,.058,.045,0x284443])
  fittings(home,gear)
 }
 // Folding table, kettle, mugs, field notes and storage.
 block(wood,0,.78,2.04,1.76,.085,.62)
 for(const side of [-1,1]){
  block(trim,side*.74,.41,2.05,.075,.79,.44)
  block(0xe7d5a1,side*1.62,.59,-.21,1.09,.06,.18)
  put(tube,0xbba075,side*.32,.89,1.96,.06,.14,.06,home)
  block(wood,side*1.64,.32,-1.61,.88,.52,.68)
  block(trim,side*1.64,.61,-1.61,.9,.08,.7)
 }
 const kettle=put(sphere,0x91a29e,-.62,.956,2.03,.16,.15,.16,home)
 finishSurface(kettle.material,maps.steel,.003,.31)
 put(tube,0x363e3c,-.62,1.085,2.03,.107,.026,.107,home)
 put(sphere,0x181f21,-.62,1.117,2.03,.039,.028,.039,home)
 put(trunk,0x697574,-.798,1.001,2.03,.028,.182,.048,home).rotation.z=.85
 const loop=new T.TorusGeometry(1,.092,6,18)
 put(loop,0x292a24,-.62,1.096,2.03,.131,.152,.124,home)
 for(const s of [-1,1]){
  put(loop,0xb6915e,s*.391,.896,1.96,.039,.044,.067,home)
  put(tube,0x462e1c,s*.32,.961,1.96,.053,.006,.053,home)
 }
 const sewing=[]
 for(const s of [-1,1]){
  for(const z of [-.46,.44,1.34])sewing.push([s*1.62,.421,z,1.153,.069,.114,0x412e26])
  for(let i=0;i<4;i++)sewing.push([s*1.62,.587,.625+i*.088,1.09,.033,.056,i%2?0x9d5937:0xbbae85])
  sewing.push([s*2.26,1.11,.58,.057,.44,1.68,0x465948],[s*2.22,1.286,.58,.076,.097,1.78,0xdb9e5a])
  for(let k=0;k<4;k++)sewing.push([s*2.212,1.058,.04+k*.38,.063,.305,.024,0xcac3a0])
 }
 for(let j=0;j<17;j++)sewing.push([0,.089,-.12+j*.091,1.49,.024,.093,[0x374d4b,0xd2a672,0x853d2a,0x375854,0x324948][j%5]])
 sewing.push([0,1.81,2.538,1.34,1.04,.064,0x484239],[0,1.81,2.49,1.21,.91,.056,0xbdb994])
 for(let j=0;j<4;j++)sewing.push([-.44+j*.272,1.84+.12*sin(j*2),2.451,.21,.3,.019,j%2?0xffdeb4:0xe4d3ac,0,0,.17*sin(j)])
 fittings(home,sewing)

 block(0xe9d4a8,.58,.84,2.02,.31,.037,.34).rotation.y=.29
 block(trim,0,2.21,-2.63,2.12,.32,.12)
 block(wood,0,2.96,-.3,.035,.57,.035)
 block(new T.MeshBasicMaterial({color:0xffdf90}),0,2.6,-.3,.24,.28,.24)
 const lamp=new T.PointLight(0xffc267,8,5);lamp.position.set(0,2.36,-.3);home.add(lamp)
 const pit=new T.Group()
 pit.position.set(A,ground(A+4,B-5),B);scene.add(pit)
 buildCampFlame(pit)
 home.userData.flame=pit.userData.flame
 fireSites.push({pit,a:A+4,b:B-5})
 for(let i=0;i<10;i++){
  const a=i*PI/5
  finishSurface(put(rock,0xbfafa0,4+.73*cos(a),.1,-5+.73*sin(a),.27,.2,.26,pit).material,maps.concrete,.019)
 }
 for(let i=0;i<5;i++){
  const log=put(new T.CylinderGeometry(.082,.106,1.06,9),0x553122,4+.12*cos(i*2),.15+i*.06,-5+.13*sin(i*2),1,1,1,pit)
  log.material.map=maps.plank;log.material.bumpMap=maps.earth;log.material.bumpScale=.027
  log.rotation.set(0,i*2,PI/2+.11*sin(i),'YXZ')
  for(const end of [-1,1])put(trunk,0xb58962,0,.53*end,0,.075,.009,.075,log)
 }
 for(const [h,b,w,d] of [[.37,-5,.51,2.1],[.18,-5.7,.44,.2],[.18,-4.3,.44,.2]]){
  const beam=block(wood,5.8,h,b,w,h===.37?.41:.36,d);pit.add(beam)
 }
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
// Each blade has its own buried root and leans away from the centre.
function meadowTuft(count,curved){
 const pos=[],colors=[],indices=[],normals=[],rand=fieldSeed(328,92)
 for(let i=0;i<count;i++){
  const angle=i*2.4,u=cos(angle),v=sin(angle),r=.5*Math.sqrt(rand())
  const turn=angle+2.6*(rand()-.5),dx=cos(turn),dz=sin(turn)
  const h=.41+rand()*.68-.28*r,bend=.07+rand()*.32,shade=.63+.44*rand()
  const width=(.006+rand()*.012)*(curved?1:1.6)
  const base=pos.length/3
  function vertex(level,side,light){
   const lean=bend*level*level
   pos.push(u*r+dx*lean-dz*side*width,level*h,v*r+dz*lean+dx*side*width)
   colors.push(light*shade*(.82+.27*level),light*shade,light*shade*.87)
   normals.push(.36*u,.93,.36*v)
  }
  vertex(-.38,-1,.16);vertex(-.38,1,.16)
  if(curved){
   vertex(.52,-.68,.76);vertex(.52,.68,.76)
   indices.push(base,base+1,base+2,base+2,base+1,base+3)
  }
  vertex(1,0,1.18)
  const tip=pos.length/3-1
  indices.push(tip-2,tip-1,tip)
 }
 const g=new T.BufferGeometry()
 for(const [key,values] of [['position',pos],['color',colors],['normal',normals]])g.setAttribute(key,new T.Float32BufferAttribute(values,3))
 g.setIndex(indices)
 return g
}
// Close trees use indexed trunk meshes and leaf sprays centred on the
// original canopy. Connect each spray to the nearest wood surface.
function groveMeshes(tree,distant=false){
 const pts=tree.verts.map(v=>v/4096),idx=tree.faces.slice(),uv=[]
 const foliage=[],uvs=[],leafIdx=[],rand=fieldSeed(25,13)
 for(let i=0;i<pts.length;i+=3)uv.push(pts[i]*4+pts[i+2]*2,pts[i+1]*2)
 // Far trees retain a tapered trunk, forked branches and fixed leaf
 // clusters in world space. Only their triangle count changes.
 const capacity=distant?4200:260
 if(distant){
  const thick=tree===groveAssets.trees[1]
  pts.length=idx.length=uv.length=0
  for(let ring=0;ring<3;ring++)for(let i=0;i<6;i++){
   const r=(thick?.055:.029)*[1,.72,.26][ring],a=i*PI/3
   pts.push(r*cos(a)+ring*(thick?-.014:.026),[0,.24,.56][ring],r*sin(a))
   uv.push(i/5,ring)
   const k=ring*6+i
   if(i&&ring)idx.push(k-7,k-1,k,k-7,k,k-6)
  }
 }
 const stemCount=pts.length
 const clusters=distant?tree.clusters.filter((_,i)=>i%4===0):tree.clusters
 for(const cluster of clusters){
  const tip=new V(...cluster).multiplyScalar(1/4096)
  let best=Infinity,start=new V()
  for(let j=0;j<stemCount;j+=3){
   const d=(pts[j]-tip.x)**2+(pts[j+1]-tip.y+.05)**2+(pts[j+2]-tip.z)**2
   if(d<best){best=d;start.fromArray(pts,j)}
  }
  const axis=tip.clone().sub(start).normalize(),right=axis.clone().cross(new V(0,1,0)).normalize(),up=right.clone().cross(axis)
  const base=pts.length/3
  for(let j=0;j<5;j++){
   const angle=j*PI*.5,radial=right.clone().multiplyScalar(cos(angle)).addScaledVector(up,sin(angle))
   pts.push(...start.clone().addScaledVector(radial,.006).toArray(),...tip.clone().addScaledVector(radial,.0016).toArray())
   uv.push(j*.035,0,j*.035,.44)
   const k=base+2*j
   if(j)idx.push(k-2,k-1,k,k,k-1,k+1)
  }
  const scale=distant?.4+rand()*.13:.23+rand()*.14
  for(let j=0;j<(distant?2:3);j++){
   const angle=rand()*PI+j*PI/3,tilt=j===2?1.23:rand()*.7-.35
   const n=foliage.length/3
   for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
    const dx=(u-.5)*scale,dy=(v-.5)*scale
    foliage.push(tip.x+dx*cos(angle)-dy*sin(tilt)*sin(angle),tip.y+dy*cos(tilt),tip.z+dx*sin(angle)+dy*sin(tilt)*cos(angle))
    uvs.push(u,v)
   }
   leafIdx.push(n,n+1,n+2,n+2,n+1,n+3)
  }
 }
 function geo(p,t,f){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2))
  g.setIndex(f);g.computeVertexNormals();return g
 }
 const bark=fieldPool(geo(pts,uv,idx),new T.MeshLambertMaterial({map:maps.bark,side:T.DoubleSide}),capacity)
 const mat=new T.MeshLambertMaterial({map:maps.spray,side:T.DoubleSide,alphaTest:.32})
 mat.onBeforeCompile=s=>{
  s.uniforms.breeze=uniforms.wind;s.uniforms.elapsed=uniforms.time
  s.vertexShader='uniform float breeze,elapsed;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.003*breeze*sin(elapsed*1.4+instanceMatrix[3].x+position.z*5.)*position.y;')
 }
 const sprays=fieldPool(geo(foliage,uvs,leafIdx),mat,capacity)
 sprays.userData.foliage=true
 bark.castShadow=bark.receiveShadow=sprays.castShadow=!distant
 sprays.customDepthMaterial=new T.MeshDepthMaterial({map:maps.spray,alphaTest:.32,depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 return [bark,sprays]
}
// Index only solid outcrops and shore boulders. Gravel remains walkable.
const rockCells=new Map()
function indexRocks(...pools){
 rockCells.clear()
 function addRock(e){
  const a=e[12],b=e[14],rx=Math.hypot(e[0],e[1],e[2]),rz=Math.hypot(e[8],e[9],e[10])
  if(rx<.25||Math.abs(e[13]-ground(a,b))>1)return
  const h=e[13]-ground(a,b)+Math.abs(e[5])*.86
  if(h<=.09)return
  const radius=max(rx,rz)+1.4
  const shape={a,b,rx,rz,h,c:e[0]/rx,s:e[2]/rx}
  for(let i=Math.floor((a-radius)/6);i<=Math.floor((a+radius)/6);i++)
   for(let j=Math.floor((b-radius)/6);j<=Math.floor((b+radius)/6);j++){
    const key=i*512+j
    if(!rockCells.has(key))rockCells.set(key,[])
    rockCells.get(key).push(shape)
   }
 }
 for(const pool of pools)for(let i=0;i<pool.count;i++)addRock(pool.instanceMatrix.array.subarray(i*16,i*16+16))
 for(const [matrix] of groups.get(rock)||[])addRock(matrix.elements)
}
function rockRise(x,z,walking=false){
 const cells=rockCells.get(Math.floor(x/6)*512+Math.floor(z/6))
 if(!cells)return 0
 const margin=walking?.14:.95
 let top=0
 for(const {a,b,rx,rz,h,c,s} of cells){
  const u=x-a,v=z-b
  const d=((u*c+v*s)/(rx+margin))**2+((v*c-u*s)/(rz+margin))**2
  if(d<1)top=max(top,h*(1-d))
 }
 return top
}
function createFields(){
 const sod=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 sod.onBeforeCompile=s=>{
  s.uniforms.wind=uniforms.wind;s.uniforms.elapsed=uniforms.time
  s.vertexShader='uniform float wind,elapsed;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   vec3 base=instanceMatrix[3].xyz;
   float tip=max(0.,position.y);
   transformed.x+=tip*tip*.065*wind*sin(elapsed*1.8+base.x*.8+base.z*.7+position.z);
   transformed.y*=1.-smoothstep(29.,39.,distance(cameraPosition.xz,base.xz));
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;')
 }
 const bladesNear=fieldPool(meadowTuft(62,true),sod,1250)
 const bladesFar=fieldPool(meadowTuft(14,false),sod,13000)
 for(const tuft of [bladesNear,bladesFar])tuft.receiveShadow=tuft.userData.foliage=true
 const herbs=fieldPool(new T.PlaneGeometry(1,1,1,3).translate(0,.5,0),plantMaterial(),17500)
 herbs.receiveShadow=herbs.userData.foliage=true
 const deadwood=fieldPool(new T.CylinderGeometry(.78,1,1,7),new T.MeshLambertMaterial({map:maps.bark}),300)
 deadwood.receiveShadow=true
 const pebbles=fieldPool(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({map:maps.stone}),4500)
 pebbles.receiveShadow=true
 const patchPool=[bladesNear,bladesFar,herbs,pebbles,deadwood],cache=new Map()
 // Broad granite seams remain visible beyond the grass draw distance.
 const granite=new T.IcosahedronGeometry(1,1)
 const points=granite.attributes.position
 for(let i=0;i<points.count;i++){
  const a=points.getX(i),b=points.getY(i),c=points.getZ(i)
  points.setXYZ(i,a+.15*b,b*.8+.11*sin(4*a+c*2),c+.125*cos(3*a+b))
 }
 granite.computeVertexNormals()
 const ledges=fieldPool(granite,new T.MeshLambertMaterial({map:maps.stone}),720)
 ledges.receiveShadow=ledges.castShadow=true
 const detailed=groveAssets.trees.map(tree=>groveMeshes(tree))
 const distant=groveAssets.trees.map(tree=>groveMeshes(tree,true))
 const all=[ledges,...detailed.flat(),...distant.flat(),...patchPool]
 function placeTree(a,y,b,h,tile,spin,tint=0xb7c0ac){
  const kind=tile<2?0:1
  const close=(x-a)**2+(z-b)**2<=20**2&&detailed[kind][0].count<260
  const [bark,sprays]=(close?detailed:distant)[kind]
  const scale=h*(tile<2?.85:.8)
  scatter(bark,a,y,b,scale,h,scale,spin,0xc2bdb2)
  scatter(sprays,a,y,b,scale,h,scale,spin,tint)
 }
 let old=''
 return function(){
  const cx=Math.round(x/8),cz=Math.round(z/8),key=[cx,cz,quality.value].join()
  if(key===old)return
  old=key
  const density=presets[quality.value][4]
  for(const m of all)m.count=0
  const X=cx*8,Z=cz*8
  for(const args of shoreTrees)if((args[0]-X)**2+(args[2]-Z)**2<135**2)placeTree(...args)
  for(let i=Math.floor(X/20)-7;i<=Math.floor(X/20)+7;i++)for(let j=Math.floor(Z/20)-7;j<=Math.floor(Z/20)+7;j++){
   const seed=fieldSeed(i-401,j+840)
   const u=i*20+20*seed(),v=j*20+20*seed()
   if(seed()<.47&&bushDensity(u,v)<-.28&&radiusAt(u,v)>1.65&&padNear(u,v,14)<0&&!nearTrack(u,v,9)&&!trail(u,v)&&!atCounter(u,v)&&!(v>452&&v<648&&Math.abs(u)<154)&&Math.hypot(u,v-campZ)>20){
    const heading=.65+.44*sin(u*.043+v*.019)
    for(let n=-3;n<=3;n++){
     const a=u+n*1.28*cos(heading),b=v+n*1.28*sin(heading)+seed()*.82
     if(nearTrack(a,b,5)||trail(a,b)||atCounter(a,b)||radiusAt(a,b)<1.4)continue
     const size=(2.35+seed())/(1+.51*Math.abs(n))
     scatter(ledges,a,ground(a,b)-.21,b,size,size*(.43+.4*seed()),size*.83,-heading,seed()<.5?0xb3aa9b:0x958f82,.28*sin(n))
    }
   }
   for(const p of forestCell(i,j)){
    const {x:a,y,z:b,h,spin}=p,dist=(a-X)**2+(b-Z)**2
    if(dist>135**2)continue
    const wet=moisture(a,b),tile=Math.floor(Math.abs(spin*23))%4
    placeTree(a,y-.025*h,b,h,tile,spin,wet<.28?0xcac19b:0xa6b9a7)
   }
  }
  for(let i=cx-5;i<=cx+5;i++)for(let j=cz-5;j<=cz+5;j++){
   const close=Math.abs(cx-i)<=1&&Math.abs(cz-j)<=1
   cachedPatch(patchPool,cache,[i,j,density,close].join(),()=>{
   const rand=fieldSeed(i+900,j)
   for(let k=0;k<110*density;k++){
    const a=i*8+rand()*8,b=j*8+rand()*8,r=radiusAt(a,b)
    if((Math.abs(a-9.7)<5.4&&Math.abs(b-185)<3.8)||deckAt(a,b)||padNear(a,b,5)>0||b>461&&b<640&&Math.abs(a)<142||Math.abs(a+9)<3.2&&Math.abs(b-26)<2.8)continue
    if(r<(a< -34?1.065:1.24)||trail(a,b)||nearTrack(a,b,2.42)||Math.hypot(a,b-campZ)<4||atCounter(a,b))continue
    const y=ground(a,b),h=.19+rand()*.36,w=.23+rand()*.39,spin=rand()*6
    const wet=moisture(a,b)
    const patch=sin(a*.38+b*.21)+cos(b*.54-a*.12)
    const open=bushDensity(a,b)<.15
    const lush=clamp(.5+.29*patch+.12*sin(a*3+b),.08,1)
    if(k<2+5*wet&&r>1.35&&patch>-.4&&!nearTrack(a,b,3.25)){
     const tile=wet>.5&&k%2?3:k%2
     scatter(herbs,a,y-.09,b,w*1.72,h*(open?1.55:2.1),tile+1,spin,open?0x92865c:0x889771)
    }
    const tint=wet<.28?0x988549:k%4===0?0x91924f:0x718446
    scatter(close?bladesNear:bladesFar,a,y-.016,b,w*1.86,.093+h*(.18+.59*lush),w*1.61,spin,tint)
    if(k%13===0&&lush>.5)scatter(herbs,a,y-.04,b,w*.8,h*.74,k%2?5:6,spin,0xaeb18d)
    // Broken rock outcrops and fallen timber in the gaps between groves.
    if(k<3&&open&&r>1.4&&!nearTrack(a,b,5)&&padNear(a,b,8)<0&&!atCounter(a,b)){
     if(patch>.58){
      for(let n=0;n<4;n++){
       const px=a+n*.43*cos(spin),pz=b+n*.43*sin(spin),size=(w+.52)/(1+.43*n)
       scatter(pebbles,px,ground(px,pz)-.12,pz,size,size*(.5+.28*sin(spin+n)),size*.69,spin+n,0xa59c87,.31*sin(n))
      }
     }else if(k===0&&patch<-.58)scatter(deadwood,a,y+.085,b,.14,2+w*2,.14,spin,0xab9784,PI/2)
    }
    if(k%15===0&&sin(a*.39+b*.21)*cos(b*.53)+.5*sin(b*.9-a*.65)<.15){
     for(let n=0;n<3;n++){
      const size=(.056+w*.19)/(1+n*.71),px=a+cos(spin+n)*n*.14,pz=b+sin(spin+n)*n*.17
      scatter(pebbles,px,ground(px,pz)-.008,pz,size,size*(.45+.2*cos(spin)),size*.77,spin+n,n%2?0xc5b496:0x99968b,.19*sin(spin))
     }
    }
   }
   })
  }
  indexRocks(ledges,pebbles)
  for(const m of all){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  shadowDirty=true
 }
}
function atCounter(a,b){return counterSolid(a,b)}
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
  put(sphere,0x22252b,0,.01,.238,.089,.027,.16,bird)
  put(sphere,0xf3f0d6,0,.065,.092,.079,.028,.083,bird)
  for(const side of [-1,1])put(sphere,0x1a1513,.053*side,.067,-.194,.014,.014,.014,bird)
  put(trunk,0x69634d,0,.022,-.317,.031,.131,.036,bird).rotation.x=-PI/2
  for(const [j,wing] of wings.entries()){
   const strokes=[]
   for(let k=0;k<5;k++)strokes.push([(j?1:-1)*(.379+k*.034),.006,.034-k*.018,.169-k*.011,.018,.029,k<2?0x465267:0x202632,0,(j?1:-1)*(.13+k*.106)])
   fittings(wing,strokes,maps.linen,rock)
  }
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
  put(sphere,0xc59d82,0,.228,-.238,.068,.045,.063,bunny)
  put(sphere,0x342724,0,.25,-.287,.026,.018,.02,bunny)
  for(const side of [-1,1]){
   put(sphere,0xc88e79,.05*side,.403,-.147,.017,.102,.013,bunny).rotation.x=.41
   put(sphere,coat,.089*side,.15,.092,.083,.118,.103,bunny)
  }
  bunny.traverse(m=>{if(m.isMesh){m.material.map=maps.earth;m.castShadow=true}})
  const whiskers=[]
  for(const s of [-1,1]){
   for(let k=0;k<3;k++)whiskers.push([s*.074,.235-k*.011,-.279,.126,.002,.002,0xf4e4d6,0,-s*.12,s*(.28-.21*k)])
   whiskers.push([s*.089,.297,-.25,.008,.008,.008,0xffffff])
  }
  fittings(bunny,whiskers)
  rabbits.push(bunny)
 }
 return dt=>{
  flock.forEach(({bird,wings},i)=>{
   const a=t*.22+i*.19,r=17+i%4*3
   if(!bird.userData.home||Math.hypot(bird.userData.home.x-x,bird.userData.home.z-z)>85)bird.userData.home={x,z}
   const origin=bird.userData.home
   bird.position.set(origin.x+1.65*r*cos(a),hills(origin.x,origin.z)+12+i*.6+4*sin(a*.83),origin.z+r*sin(a*1.73+i))
   bird.rotation.y=Math.atan2(1.65*sin(a),-1.73*cos(a*1.73+i));bird.rotation.z=.31*cos(a)
   wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*(.21+sin(t*10+i)*max(0,cos(a*3))*.75))
  })
  rabbits.forEach((o,i)=>{
   const p=o.position
   if(!o.userData.active||Math.hypot(x-p.x,z-p.z)>49){
    const a=i*2.4+Math.floor(t*.5)*.63
    p.set(x+(12+i*2)*cos(a),0,z+(12+i*2)*sin(a))
    o.userData.active=animalClear(p.x,p.z)
   }
   o.visible=o.userData.active
   if(!o.visible)return
   const flee=Math.hypot(x-p.x,z-p.z)<6
   const a=flee?Math.atan2(p.x-x,p.z-z):i*7+sin(t*.48+i)
   const speed=flee?3.8:sin(t*.82+i)>0?.85:0
   const moving=forage(o,a,speed,dt,.44)
   o.children[1].rotation.x=moving?0:.18*sin(t*4+i)
   p.y=ground(p.x,p.z)+(moving?.19*Math.abs(sin(t*9+i)):0)
  })
 }
}
function reserveMap(central=false){
 let svg='<svg viewBox="'+(central?'-520 -520 1040 1040':'-1040 -1040 2080 2080')+'" aria-label="Reserve roads and numbered destinations, north up"><rect x="-1000" y="-1000" width="2000" height="2000" rx="18" fill="#b9bf8b"/>'
 for(let a=-975;a<1000;a+=50)for(let b=-975;b<1000;b+=50)if(bushDensity(a,b)>.25)svg+='<circle cx="'+a+'" cy="'+b+'" r="36" fill="#53704f" opacity=".47"/>'
 svg+='<rect x="-120" y="477" width="240" height="163" fill="#238995"/>'
 for(const p of properties){
  const owned=ownsLand(p)
  svg+='<rect x="'+(p.a-150)+'" y="'+(p.b-150)+'" width="300" height="300" rx="14" fill="'+(owned?'#15554e':'#71452d')+'" stroke="#ffdc92" stroke-width="8"/>'
 }
 for(const route of tracks)svg+='<polyline fill="none" stroke="#835c37" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" points="'+route.map(p=>p.join(',')).join(' ')+'"/>'
 svg+='<path d="M-307 -48 Q-278 -59 -257 -48 T-206 -48" stroke="#135c76" stroke-width="14" fill="none"/>'
 for(const l of visited.has(backwater.name)?[...lakes,backwater]:lakes)svg+='<ellipse fill="#135c76" cx="'+l.cx+'" cy="'+l.cz+'" rx="'+l.rx+'" ry="'+l.rz+'"/>'
 for(const p of properties){
  svg+='<text text-anchor="middle" style="font:bold 43px system-ui;fill:white;stroke:#362f21;stroke-width:7;paint-order:stroke" x="'+p.a+'" y="'+(p.b-76)+'">'+p.name+'<tspan x="'+p.a+'" dy="47">'+(ownsLand(p)?'Owned':currency(p.price))+'</tspan></text>'
 }
 const offsets=[[-25,-80],[64,72],[0,53],[76,-25],[61,-55],[-6,64],[-65,-84],[0,-82],[0,-41]]
 destinations.forEach(([name,a,b],i)=>{
  const [dx,dz]=offsets[i]||destinations[i].slice(5),A=a+dx,B=b+dz
  svg+='<path d="M'+a+' '+b+' L'+A+' '+B+'" stroke="#243734" stroke-width="4"/>'+stopMarker(i,A,B,30)
 })
 for(const [,a,b] of campPads)svg+='<path d="M'+a+' '+b+'l-14 25h28z" fill="#ffe08c" stroke="#613e26" stroke-width="4"/>'
 for(const [a,b,name] of [[-448,-335,'West lakes'],[94,-295,'Silver Reach'],[-112,305,'South Camp'],[889,-924,'N ↑'],[-940,957,'2 km × 2 km'],[45,467,'Breakwater Beach']]){
  svg+='<text style="font:bold 37px system-ui;fill:#192f2c;stroke:#f1edce;stroke-width:6" x="'+a+'" y="'+b+'">'+name+'</text>'
 }
 return svg+'<path transform="translate('+x+' '+z+') rotate('+yaw*180/PI+')" d="M0 -30L19 22L0 12L-19 22Z" stroke="#20302c" stroke-width="5" fill="#ffda45"/></svg>'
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
 for(const a of [-294,-275,-257,-236,-220])spots.push([a+R()-.5,creekZ(a)+R()-.5,R()<.5?1:5])
 for(const p of spots)if(p[0]>22){p[0]+=120;if(p[1]< -34)p[1]-=128}
 for(const [dx,dz,i] of [[-6,2,6],[6,2,3],[1,-5,6],[-7,-4,3]])spots.push([backwater.cx+dx,backwater.cz+dz,i])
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
 if(x>=-34&&l!==backwater)return schools[l===lakes[2]?8:l===lakes[1]?4:1]
 return schools.reduce((best,s)=>(s.sx-x)**2+(s.sz-z)**2<(best.sx-x)**2+(best.sz-z)**2?s:best)
}
function westernBed(){
 const geo=new T.PlaneGeometry(320,110,320,110)
 geo.rotateX(-PI/2);geo.translate(-253,0,-48)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,-depthAt(p.getX(i),p.getZ(i)))
 geo.computeVertexNormals()
 const tex=maps.earth.clone();tex.repeat.set(97,44);tex.needsUpdate=true
 const bottom=mesh(geo,new T.MeshStandardMaterial({color:0x95805b,map:tex}),depthScene)
 finishBed(bottom.material);lakeBed.add(bottom.clone())
 for(const l of [...lakes.slice(1,3),backwater]){
  const g=new T.PlaneGeometry(50,48,100,96)
  g.rotateX(-PI/2);g.translate(l.cx,0,l.cz)
  const q=g.attributes.position
  for(let i=0;i<q.count;i++)q.setY(i,-depthAt(q.getX(i),q.getZ(i)))
  g.computeVertexNormals()
  const gravel=maps.earth.clone();gravel.repeat.set(18,18);gravel.needsUpdate=true
  const bed=mesh(g,new T.MeshStandardMaterial({map:gravel,color:0xa09066}),depthScene)
  finishBed(bed.material);lakeBed.add(bed.clone())
 }
 const pads=fieldPool(pad,new T.MeshLambertMaterial({map:maps.leaves,side:T.DoubleSide}),100)
 const plantSeed=fieldSeed(44,57)
 for(let i=0;i<100;i++){
  const a=(i%5)*1.29+.31*plantSeed(),r=.75+.2*plantSeed(),w=.11+.19*plantSeed()
  scatter(pads,backwater.cx+backwater.rx*r*cos(a),.016+.006*plantSeed(),backwater.cz+backwater.rz*r*sin(a),w,1,w,plantSeed()*6,i%2?0x6d9235:0x486e37)
 }
 pads.frustumCulled=true
 const reeds=fieldPool(trunk,new T.MeshLambertMaterial(),1600)
 const rand=fieldSeed(116,84)
 for(const l of [...lakes.slice(3),backwater])for(let i=0;i<(l===backwater?430:950);i++){
  const a=rand()*PI*2,r=.992-rand()*.009
  const A=l.cx+l.rx*r*cos(a),B=l.cz+l.rz*r*sin(a)
  if(deckAt(A,B)||Math.abs(sin(a*9))<.57||radiusAt(A,B)<.98)continue
  scatter(reeds,A,.18,B,.03,.63+rand()*.67,.03,rand()*6,0x91954b,rand()*.31)
 }
 trailMarker(-11.5,62,0,'WEST LAKES')
 trailMarker(-159,-5,0,'LAKE WATTLE')
 trailMarker(-343,-9,0,'BLACKWOOD')
 trailMarker(-255,-35,0,'REED CREEK')
}
function travelMenu(){
 const panel=document.createElement('div');panel.id='travelPanel'
 const title=document.createElement('p')
 title.textContent=state==='ready'?'? Secret spot · Tap a marker for directions. Select a visited place to travel.':'Quick travel · Finish fishing first'
 panel.append(title)
 for(const [index,[name,a,b,heading]] of destinations.entries()){
  const btn=document.createElement('button')
  const distance=Math.round(Math.hypot(a-x,b-z))
  const headingText=['N','NE','E','SE','S','SW','W','NW'][(8+Math.round(Math.atan2(a-x,z-b)*4/PI))%8]
  btn.textContent=(index+1)+'  '+stopTitle(destinations[index])
  const small=document.createElement('span')
  small.textContent=(visited.has(name)?'Travel':'Locked')+' · '+distance+' m '+headingText
  btn.append(small)
  btn.disabled=!visited.has(name)||state!=='ready'||!walkable(a,b)
  btn.onclick=()=>{
   if(state!=='ready'||!visited.has(name)||!walkable(a,b))return
   if(ride)leaveRide();setFieldMode('');stopStick();setDive(false);follow=false
   waypoint=null;x=a;z=b;feet=ground(x,z);vertical=0;pace=0
   yaw=targetYaw=heading;pitch=targetPitch=-.13
   shop.close();shadowDirty=true;saveTrip()
   notice='Arrived · '+name;until=t+2.5
  }
  const row=document.createElement('div')
  const pin=document.createElement('a')
  pin.textContent='Guide';pin.href='#'
  pin.setAttribute('aria-label','Guide me to '+stopTitle(destinations[index]))
  pin.onclick=ev=>{ev.preventDefault();waypoint=index;shop.close()}
  row.append(btn,pin)
  panel.append(row)
 }
 shop.querySelector('#chart').after(panel)
}
function discoverTravel(){
 if(state!=='ready')return
 let location=extraStops.find(([,a,b])=>Math.hypot(x-a,z-b)<10)?.[0]
 if(!location&&z>=455&&z<478&&Math.abs(x)<110)location='Beach access'
 else if(!location&&atCamp())location='South Camp'
 else if(!location&&atStore())location='Tackle counter'
 else if(!location&&(radiusAt(x,z)<1.25||deckAt(x,z)))location=lakeFor(x,z).name
 if(location&&!visited.has(location)){
  visited.add(location);saveTrip()
  notice='Quick travel unlocked · '+location;until=t+2.6
 }
}
// Native freshwater wildlife. Local scenes use small, articulated meshes.
function reserveWildlife(){
 const pebble=new T.SphereGeometry(1,12,8),bone=new T.CylinderGeometry(.62,1,1,6)
 function form(group,color,a,b,c,w,h,d,tilt=0){
  const m=put(pebble,color,a,b,c,w,h,d,group)
  if(group.parent===scene){m.castShadow=true;m.material.map=maps.earth}
  m.rotation.x=tilt
  return m
 }
 function joint(parent,c,A,B,r){
  const m=mesh(bone,c,parent)
  bridgePart(m,new V(...A),new V(...B),r)
  return m
 }
 function cluster(parent,name){
  const g=new T.Group();g.name=name;parent.add(g);return g
 }
 const cray=cluster(depthScene,'Gippsland spiny crayfish'),claws=[],legs=[]
 const shell=0x643d2b,rim=0xd5813d,black=0x11171a
 form(cray,shell,0,.045,0,.045,.041,.083)
 for(let j=0;j<6;j++){
  const r=.041-j*.003
  form(cray,j%2?0x855033:0x70432c,0,.043-j*.003,.061+j*.018,r,r*.74,.019)
 }
 for(const side of [-1,1]){
  form(cray,shell,side*.019,.019,.171,.022,.008,.034).rotation.y=.48*side
  form(cray,black,side*.025,.073,-.056,.008,.008,.009)
  joint(cray,rim,[side*.013,.06,-.059],[side*.117,.107,-.262],.0019)
  for(let j=0;j<6;j++)joint(cray,0xc9904d,[side*.028,.068,-.042+j*.015],[side*.043,.083,-.05+j*.015],.005)
  for(let j=0;j<4;j++){
   const leg=cluster(cray,'Walking leg')
   leg.position.set(side*.024,.033,j*.024-.032)
   joint(leg,0x955837,[0,0,0],[side*.044,.01,.006],.005)
   joint(leg,rim,[side*.044,.01,.006],[side*.067,-.031,.014],.0034)
   legs.push(leg)
  }
  const arm=cluster(cray,'Pincer')
  arm.position.set(side*.034,.043,-.024)
  joint(arm,shell,[0,0,0],[side*.044,0,-.045],.014)
  form(arm,0x834427,side*.046,0,-.075,.025,.019,.047)
  for(const k of [-1,1])joint(arm,k===side?rim:shell,[side*.046+k*.015,0,-.099],[side*.046+k*.008,.006,-.157],.011)
  claws.push(arm)
 }
 const shade=mesh(new T.PlaneGeometry(.48,.54),new T.ShaderMaterial({
  transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.03,.06,.04,.62*exp(-dot(p,p)*20.));}'
 }),depthScene)
 shade.rotation.x=-PI/2
 cray.traverse(o=>{if(o.isMesh){o.material.map=maps.earth;o.material.roughness=.38}})
 const shrimp=[]
 for(let i=0;i<5;i++){
  const body=cluster(depthScene,'Freshwater shrimp')
  for(let j=0;j<6;j++){
   const m=form(body,j%2?0xd6d3bc:0xb8b695,0,-j*j*.00022,j*.005,.005-j*.00042,.006-j*.0004,.005)
   m.material.transparent=true;m.material.opacity=.76;m.material.roughness=.28
  }
  form(body,0x8c6748,0,-.0008,.006,.0021,.002,.008)
  for(const side of [-1,1]){
   for(let k=0;k<5;k++)joint(body,0xd2be92,[side*.002,-.002,k*.003],[side*.006,-.009,k*.003-.003],.00043)
   form(body,black,side*.0037,.003,-.003,.0016,.0016,.0016)
   joint(body,0xe8d7ba,[0,.002,0],[side*.018,.012,-.028],.00048)
   form(body,0xc1b58b,side*.003,-.006,.029,.004,.001,.006)
  }
  shrimp.push(body)
 }
 const weed=new T.BufferGeometry(),points=[],uv=[],tri=[]
 for(let i=0;i<=8;i++){
  const q=i/8
  for(const side of [-1,1]){
   points.push(side*.033*(1-q*q)+.052*q*q,q,sin(q*6)*.028)
   uv.push((side+1)/2,q)
  }
  const n=i*2
  if(i)tri.push(n-2,n-1,n,n-1,n+1,n)
 }
 weed.setAttribute('position',new T.Float32BufferAttribute(points,3));weed.setAttribute('uv',new T.Float32BufferAttribute(uv,2));weed.setIndex(tri);weed.computeVertexNormals()
 const reedMat=new T.MeshLambertMaterial({side:T.DoubleSide})
 reedMat.onBeforeCompile=s=>{
  s.uniforms.flow=uniforms.time
  s.vertexShader='uniform float flow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.11*position.y*position.y*sin(flow*1.3+instanceMatrix[3].z*2.);')
 }
 const blades=new T.InstancedMesh(weed,reedMat,schools.length*112)
 blades.count=0;depthScene.add(blades)
 const rand=fieldSeed(175,39)
 for(const school of schools)for(let i=0;i<14;i++){
  const r=1.45+rand()*2.8,a=rand()*PI*2
  const A=school.sx+r*cos(a),B=school.sz+r*sin(a)
  if(radiusAt(A,B)>.88)continue
  for(let k=0;k<8;k++)scatter(blades,A+.22*rand(),-.06-depthAt(A,B),B+.21*rand(),.6+rand(),.3+rand()*.71,1,rand()*6,k%2?0x879c47:0x485f27,(rand()-.5)*.78)
 }
 const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({map:maps.earth}),schools.length*80)
 stones.count=0;depthScene.add(stones)
 for(const s of schools)for(let i=0;i<80;i++){
  const a=s.sx+rand()*4-2,b=s.sz+rand()*4-2,w=.012+rand()**3*.105
  scatter(stones,a,.008-depthAt(a,b),b,w,w*.54,w*.8,rand()*6,i%2?0x665648:0x99856c)
 }
 const ducks=[],roos=[]
 for(let i=0;i<4;i++){
  const bird=cluster(scene,'Pacific black duck')
  form(bird,0x533e2b,0,.073,0,.137,.113,.27)
  form(bird,0x483022,0,.193,-.133,.078,.143,.073,-.44)
  form(bird,0x362b24,0,.274,-.182,.091,.085,.097)
  form(bird,0x6a7073,0,.256,-.299,.054,.018,.084)
  for(const side of [-1,1]){
   form(bird,0x956e48,side*.11,.104,.04,.052,.066,.19)
   form(bird,0x225445,side*.153,.108,.108,.012,.034,.064)
   form(bird,0xffdf9e,side*.076,.269,-.175,.015,.019,.086)
   form(bird,black,side*.085,.292,-.21,.01,.01,.01)
  }
  joint(bird,0x382820,[0,.08,.15],[0,.17,.36],.075)
  const feathers=[]
  for(const s of [-1,1])for(let k=0;k<6;k++)feathers.push([s*.149,.139-k*.008,.052+k*.026,.019,.015,.095,k<2?0x997352:k===2?0xf6d89a:0x285645,-.19])
  fittings(bird,feathers,maps.linen,rock)
  ducks.push(bird)
 }
 for(let i=0;i<3;i++){
  const roo=cluster(scene,'Swamp wallaby')
  form(roo,0x6d5843,0,.48,0,.195,.39,.209,-.4)
  form(roo,0xb0875d,0,.55,-.103,.16,.279,.136,-.4)
  joint(roo,0x594233,[0,.32,.117],[0,.038,.87],.101)
  form(roo,0x765841,0,.858,-.189,.117,.139,.148)
  form(roo,0x302821,0,.819,-.312,.075,.058,.09)
  for(const s of [-1,1]){
   form(roo,0x574535,s*.152,.321,.016,.107,.209,.167,.45)
   joint(roo,0x584435,[s*.15,.238,.082],[s*.15,.05,-.021],.051)
   form(roo,0x342922,s*.149,.046,-.111,.049,.045,.154)
   form(roo,0x443931,s*.077,1.012,-.151,.046,.123,.041,.34).rotation.z=-s*.31
   form(roo,black,s*.091,.884,-.263,.015,.016,.015)
   joint(roo,0x383027,[s*.123,.687,-.118],[s*.094,.473,-.323],.038)
  }
  form(roo,0xad8264,0,.616,-.202,.098,.153,.053,-.26)
  for(const side of [-1,1]){
   form(roo,0xbb9679,side*.079,1.01,-.181,.024,.089,.017,.34).rotation.z=-side*.31
   form(roo,0x28231e,side*.094,.453,-.334,.027,.042,.03,.45)
  }
  const muzzle=[]
  for(const s of [-1,1])muzzle.push([s*.049,.83,-.367,.036,.042,.044,0xb59370],[s*.027,.845,-.387,.013,.014,.017,0x1e1b18],[s*.096,.891,-.275,.006,.006,.006,0xf8ead1])
  fittings(roo,muzzle,maps.linen,rock)
  roos.push(roo)
 }
 return {
  surface(dt){
   const l=lakeFor(x,z)
   ducks.forEach((bird,i)=>{
    bird.visible=l!==stream&&radiusAt(x,z)<1.7
    if(!bird.visible)return
    const a=t*.045+i*.26,r=.71-i*.055
    bird.position.set(l.cx+cos(a)*l.rx*r,.012*sin(t*3+i),l.cz+sin(a)*l.rz*r)
    const lift=ride?.v.kind==='boat'&&escapeLane(bird.position)!=null
    bird.userData.lift=clamp((bird.userData.lift||0)+dt*(lift?8:-2),0,4)
    bird.position.y+=bird.userData.lift
    bird.rotation.y=Math.atan2(l.rx*sin(a),-l.rz*cos(a))
   })
   roos.forEach((o,i)=>{
    const p=o.position
    if(!o.visible||!o.userData.placed||Math.hypot(p.x-x,p.z-z)>54){
     const a=i*2.31+Math.floor(t*.6)
     p.set(x+20*cos(a),0,z+20*sin(a))
     o.userData.placed=o.visible=animalClear(p.x,p.z)
    }
    if(!o.visible)return
    const flee=Math.hypot(p.x-x,p.z-z)<9
    const a=flee?Math.atan2(p.x-x,p.z-z):i*2+sin(t*.32+i)
    const speed=flee?5.8:sin(t*.51+i)>.74?1.8:0
    const moving=forage(o,a,speed,dt,.72)
    p.y=ground(p.x,p.z)+(moving?.27*Math.abs(sin(t*7+i)):0)
    o.rotation.x=moving?.12*sin(t*14+i):-.27+.22*sin(t+i)
   })
  },
  bottom(center,close){
   const a=center.x,b=center.z
   cray.visible=lakeFor(a,b)===stream
   const X=a+.15*sin(t*.29),Z=b+.07*cos(t*.46)
   cray.position.set(X,.012-depthAt(X,Z),Z)
   shade.visible=cray.visible
   shade.position.set(X,.009-depthAt(X,Z),Z)
   cray.rotation.y=2.61+sin(t*.31)*.38
   claws.forEach((m,i)=>m.rotation.y=.17*sin(t*2+i*3))
   legs.forEach((m,i)=>m.rotation.x=.32*sin(t*5+i*2))
   shrimp.forEach((o,i)=>{
    const A=a+.082*sin(t*.78+i*2)+i*.06-.12,B=b+.093*cos(t*.61+i)
    o.position.set(A,.068+.035*sin(t*2+i)-depthAt(A,B),B)
    o.rotation.y=t*.66+i
   })
   if(close){
    const focus=cray.visible?cray.position:shrimp[2].position
    const range=cray.visible?.54:.19
    depthCam.position.copy(focus).addScaledVector(new V(.46,.49,1),range)
    depthCam.lookAt(focus.x,focus.y+(cray.visible?.06:0),focus.z)
    hint.textContent=(cray.visible?cray.name:'Freshwater shrimp')+' · B to follow fish'
   }
  }
 }
}
// Use the same moving caustic field on every lake floor, including Reed Creek.
function finishBed(mat){
 mat.onBeforeCompile=s=>{
  s.uniforms.flowTime=uniforms.time
  s.uniforms.cloudCover=uniforms.overcast
  s.vertexShader='varying vec3 sediment;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sediment=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 sediment;uniform float flowTime,cloudCover;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 q=sediment.xz*5.;
   float u=flowTime*.46;
   vec2 curl=q+vec2(sin(.91*q.y+u)+.38*sin(1.74*q.x-u),cos(.75*q.x-u)+.41*sin(1.81*q.y+u));
   float beam=abs(sin(curl.x+.6*u)+.75*cos(curl.y-u)+.25*sin(dot(curl,vec2(1.8,1.3))));
   float grain=texture2D(map,sediment.xz*2.35).g;
   float sandDust=texture2D(map,sediment.zx*5.23).r;
   float moss=.5+.5*cos(dot(q,vec2(.15,.26))+sin(q.y*.41));
   diffuseColor.rgb*=mix(vec3(.62,.78,.61),vec3(.94,1.,.92),moss);
   diffuseColor.rgb*= .53+.32*grain+.22*sandDust+.54*(1.-cloudCover)*exp(-beam*7.);
   diffuseColor.rgb+=vec3(.076,.11,.093)*exp(-beam*22.)*(1.-cloudCover);
  `)
 }
 mat.needsUpdate=true
 return mat
}

// Reveal the pond on the atlas after discovery.
const backwater={name:'Hidden pond',maxDepth:8,cx:280,cz:54,rx:15,rz:12}
function buildCatfish(){
 const model=new T.Group()
 model.name='Freshwater catfish';model.visible=false;scene.add(model)
 const rings=[[-1,.036,.024],[-.96,.116,.073],[-.86,.185,.114],[-.68,.211,.155],[-.49,.194,.182],[-.25,.153,.175],[0,.117,.147],[.28,.077,.109],[.56,.044,.081],[.82,.025,.058],[1,.003,.004]]
 const verts=[],tri=[],colors=[]
 for(const [i,[a,w,h]] of rings.entries()){
  for(let j=0;j<32;j++){
   const angle=j*PI/16,v=sin(angle),n=verts.length/3
   verts.push(a,w*cos(angle),h*v*(a<-.54&&v<0?.69:1))
   const color=new T.Color(0x493f26).lerp(new T.Color(0xcdb881),clamp(.3-.75*v,0,1))
   colors.push(color.r,color.g,color.b)
   if(i){
    const k=j===31?n-31:n+1
    tri.push(n-32,k-32,n,k-32,k,n)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(tri);geo.computeVertexNormals()
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,side:T.DoubleSide})
 mesh(geo,skin,model).rotation.x=-PI/2
 const fin=0x635335
 for(const side of [-1,1]){
  put(sphere,0xccab62,-.786,.051,side*.18,.043,.042,.021,model)
  put(sphere,0x11130e,-.794,.054,side*.196,.026,.03,.013,model)
  const flipper=put(sphere,fin,-.408,-.044,side*.209,.174,.021,.085,model)
  flipper.rotation.set(.18,-side*.57,-.37)
 }
 const tail=new T.Group();tail.position.x=.36;model.add(tail)
 put(sphere,fin,.28,0,0,.369,.124,.013,tail)
 put(sphere,fin,.32,-.097,0,.46,.061,.016,model).rotation.z=.04
 put(sphere,fin,-.322,.167,0,.097,.113,.015,model).rotation.z=.45
 put(sphere,0x271c14,-.966,-.026,0,.038,.014,.112,model)
 const whisker=new T.MeshStandardMaterial({color:0xafa078})
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const k=j/3
  const arc=new T.CatmullRomCurve3([
   new V(-.943,-.028,side*(.04+.026*j)),
   new V(-1.045,-.05+.07*k,side*(.07+.044*j)),
   new V(-1.08+.15*k,-.12+.16*k,side*(.09+.085*j)),
   new V(-1.03+.39*k,-.21+.105*k,side*(.11+.118*j))
  ])
  mesh(new T.TubeGeometry(arc,12,.007,5,false),whisker,model)
 }
 return model
}
// A sliding window keeps patches shared between successive camera positions.
// Only newly visible cells need sampling and matrix construction.
function cachedPatch(pool,cache,key,generate){
 const saved=cache.get(key)
 if(saved){
  cache.delete(key);cache.set(key,saved)
  pool.forEach((m,i)=>{
   const {matrix,color}=saved[i]
   if(!matrix.length)return
   m.instanceMatrix.array.set(matrix,m.count*16)
   m.instanceColor.array.set(color,m.count*3)
   m.count+=matrix.length/16
  })
  return
 }
 const start=pool.map(m=>m.count)
 generate()
 cache.set(key,pool.map((m,i)=>({
  matrix:m.instanceMatrix.array.slice(start[i]*16,m.count*16),
  color:m.instanceColor?.array.slice(start[i]*3,m.count*3)
 })))
 if(cache.size>196)cache.delete(cache.keys().next().value)
}
function animalClear(a,b,escaping=false){
 if(ride&&!escaping&&Math.hypot(a-x,b-z)<2.65)return false
 if(radiusAt(a,b)<1.18||inTent(a,b)||atCounter(a,b)||blockedField(a,b))return false
 if(Math.abs(a)<9&&Math.abs(b-campZ)<9)return false
 return !obstacles.some(([u,v,r])=>(u-a)**2+(v-b)**2<(r+.18)**2)
}
// Project into the vehicle's lane, including when it is reversing.
function escapeLane(p){
 if(!ride||inCoast)return null
 const dx=p.x-x,dz=p.z-z,s=sin(ride.heading),c=cos(ride.heading)
 const across=dx*c+dz*s,forward=(dx*s-dz*c)*(ride.velocity<0?-1:1)
 if(Math.abs(across)>4.3||forward< -3||forward>6+Math.abs(ride.velocity)*1.1)return null
 return PI/2-ride.heading+(across<0?PI:0)
}
function forage(o,desired,speed,dt,radius){
 const p=o.position,side=o.userData.turn||1
 const escape=escapeLane(p)
 if(escape!=null){
  desired=escape
  speed=max(speed,5.5+radius*2)
 }
 o.userData.strideSpeed=speed
 if(speed===0)return false
 for(const deviation of [0,.56,-.56,1.15,-1.15,1.72,-1.72,2.4,PI]){
  const a=desired+deviation*side,u=sin(a),v=cos(a)
  const stride=dt*speed
  if(escape!=null&&cos(deviation)<0)continue
  if(!animalClear(p.x+u*stride,p.z+v*stride,escape!=null)||!animalClear(p.x+u*(stride+radius),p.z+v*(stride+radius),escape!=null))continue
  if(deviation<0)o.userData.turn=-side
  p.x+=stride*u;p.z+=stride*v
  const target=PI+a,delta=target-o.rotation.y
  o.rotation.y+=Math.atan2(sin(delta),cos(delta))*min(1,dt*12)
  return true
 }
 return false
}
// Bend only the above-water copy of submerged geometry. Estimate apparent
// depth using Snell's law, then perturb the projection with the ripple phase.
function refractBeds(){
 const copies=new Map()
 lakeBed.traverse(o=>{
  if(!o.isMesh)return
  const source=o.material
  if(!copies.has(source)){
   const mat=source.clone()
   mat.customProgramCacheKey=()=>source.customProgramCacheKey()+'-surface-bend'
   mat.onBeforeCompile=(s,r)=>{
    source.onBeforeCompile(s,r)
    s.uniforms.ripple=uniforms.wavePhase
    s.vertexShader='uniform float ripple;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec4 bedVertex=vec4(transformed,1.);
     #ifdef USE_INSTANCING
      bedVertex=instanceMatrix*bedVertex;
     #endif
     vec3 realPoint=(modelMatrix*bedVertex).xyz;
     if(realPoint.y<0. && cameraPosition.y>0.){
      float distanceXZ=length(realPoint.xz-cameraPosition.xz);
      float depth=-realPoint.y;
      float apparent=depth*.75;
      for(int stepNo=0;stepNo<3;stepNo++){
       float tangent=distanceXZ/(cameraPosition.y+apparent);
       apparent=depth*inversesqrt(1.7778+.7778*tangent*tangent);
      }
      vec2 uvWater=mix(cameraPosition.xz,realPoint.xz,cameraPosition.y/(cameraPosition.y+apparent));
      vec2 jitter=sin(uvWater*vec2(4.,7.)+ripple+sin(uvWater.yx*2.5-ripple*.8));
      realPoint.xz+=jitter*min(depth,.9)*.023;
      realPoint.y=-apparent;
      gl_Position=projectionMatrix*viewMatrix*vec4(realPoint,1.);
     }`)
   }
   copies.set(source,mat)
  }
  o.material=copies.get(source)
 })
}
function prepareUnderwaterShadows(){
 underwaterSun.castShadow=true
 depthScene.add(underwaterSun.target)
 Object.assign(underwaterSun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.15,far:35})
 underwaterSun.shadow.camera.updateProjectionMatrix()
 underwaterSun.shadow.normalBias=.012;underwaterSun.shadow.bias=-.00015
 depthScene.traverse(o=>{
  if(!o.isMesh||o===ceiling||o.material.transparent)return
  o.receiveShadow=true
  o.castShadow=o.geometry.type!=='PlaneGeometry'
 })
}
let underwaterShadowTime=-1
function updateUnderwaterShadows(center){
 const light=underwaterSun,shadow=light.shadow
 const size=quality.value==='Low'?512:quality.value==='Ultra'?1536:1024
 const refresh=t-underwaterShadowTime>=max(.05,shadowInterval)||light.target.position.distanceToSquared(center)>1||shadow.mapSize.x!==size
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=refresh
 if(!refresh)return
 if(shadow.mapSize.x!==size){
  shadow.map?.dispose();shadow.map=null
  shadow.mapSize.set(size,size)
 }
 underwaterShadowTime=t
 light.target.position.copy(center)
 light.position.copy(center).add(new V(-4,14,5))
}

// Each texel holds distance to the nearest track. Intersections share the ground
// geometry and a single continuous material, including across terrain tiles.
function trackField(){
 const size=2048,data=new Uint8Array(size*size)
 data.fill(255)
 for(const {a,c,u,v,len} of paths){
  const steps=Math.ceil(Math.sqrt(len)/2)
  for(let i=0;i<=steps;i++){
   const X=Math.round(size/2+(a+u*i/steps)),Z=Math.round(size/2+(c+v*i/steps))
   for(let j=Z-8;j<=Z+8;j++)for(let k=X-8;k<=X+8;k++){
    const dx=k-size/2-a,dz=j-size/2-c
    const f=clamp((dx*u+dz*v)/len,0,1),index=j*size+k
    data[index]=min(data[index],Math.round(64*Math.hypot(dx-f*u,dz-f*v)))
   }
  }
 }
 const tex=new T.DataTexture(data,size,size,T.RedFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
function finishGround(mat,field){
 applyRelief(mat)
 const relief=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  relief(s)
  s.uniforms.routeField={value:field}
  s.uniforms.dirt={value:maps.road}
  s.uniforms.meadow={value:maps.meadow}
  s.vertexShader='varying vec2 groundXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n groundXZ=position.xz;')
  s.fragmentShader='varying vec2 groundXZ; uniform sampler2D routeField,dirt,meadow;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 g=groundXZ;
   vec3 fine=texture2D(meadow,mat2(.38,-.23,.23,.38)*g).rgb;
   float patchiness=.5+.26*sin(g.x*.32+g.y*.45)+.22*cos(g.x*.78-g.y*.24);
   diffuseColor.rgb*=mix(vec3(1.),fine*1.84,.4+.46*patchiness);
   float grassCover=smoothstep(-1.2,1.1,sin(g.x*.38+g.y*.21)+cos(g.y*.54-g.x*.12)+fine.g-.4);
   diffuseColor.rgb*=mix(vec3(.97,.94,.92),vec3(.47,.71,.48)*(.56+fine.g),grassCover*.86);
   float distanceToTrack=texture2D(routeField,(g+1024.5)/2048.).r*3.984375;
   float edge=distanceToTrack+.12*sin(.73*g.x+.35*g.y)+.28*(fine.g-.45);
   float rut=1.-smoothstep(.18,.62,abs(distanceToTrack-1.08));
   vec3 dust=texture2D(dirt,g*.52).rgb*vec3(1.54,1.2,.81);
   dust*=.78+rut*.35;
   diffuseColor.rgb=mix(diffuseColor.rgb,dust,1.-smoothstep(2.08,2.75,edge));
  `)
 }
 mat.needsUpdate=true
}

// Appended to the original stops so old route numbers remain stable.
const extraStops=[
 ['Ridge fire tower',-95,-230,0,'tower',-46,-33],
 ['Drovers picnic ground',-264,291,Math.PI,'picnic',-45,38],
 ['Ironbark water tank',295,181,Math.PI/2,'tank',53,38],
 ['Old windpump',210,409,Math.PI/2,'mill',68,-36],
 ['Hidden pond',280,67,0,'secret',68,-36],
 ['Blackwood ledge',-393,-48,Math.PI/2,'secret',-49,52],
 ['Silver shallows',158,-180,Math.PI,'secret',-70,-75],
 ...properties.map(p=>[p.name,p.a,p.b,0,'property',0,55])
]
function stopTitle(d){return d[4]==='secret'&&!visited.has(d[0])?'? Secret spot':d[0]}
function stopMarker(i,a,b,r){
 const d=destinations[i],locked=d[4]==='secret'&&!visited.has(d[0])
 const text=locked?'?':i+1
 return '<g data-stop="'+i+'" role="button" tabindex="0" aria-label="Guide to '+stopTitle(d)+'" transform="translate('+a+' '+b+')" style="cursor:pointer"><circle r="'+(r+14)+'" fill="transparent"/><circle r="'+r+'" fill="'+(locked?'#752e46':visited.has(d[0])?'#15554e':'#584e39')+'" stroke="'+(locked?'#ffd883':'#f4efda')+'" stroke-width="4"/><text y="'+r*.4+'" text-anchor="middle" style="font:bold '+r*1.23+'px system-ui;fill:#fff8de;stroke:none">'+text+'</text></g>'
}
function buildLandmarks(){
 for(const [name,a,b,angle,type] of extraStops){
  if(type==='property'){
   trailMarker(a+5,b+1,PI,name.toUpperCase())
   const boundary=[]
   for(const sign of [-1,1])for(let j=-150;j<=150;j+=30){
    for(const [u,v] of [[a+j,b+sign*150],[a+sign*150,b+j]]){
     if(nearTrack(u,v,3))continue
     const h=ground(u,v)
     boundary.push([u,h+.64,v,.14,1.36,.14,0x795839],[u,h+1.23,v,.154,.16,.154,0xf7ad53])
    }
   }
   fittings(scene,boundary)
   continue
  }
  const hidden=type==='secret'
  const u=hidden?a+3.4*cos(angle):a+7*sin(angle),v=hidden?b+3.4*sin(angle):b-7*cos(angle)
  const y=ground(u,v)
  const group=new T.Group();group.position.set(u,y,v);group.rotation.y=-angle;scene.add(group)
  function plank(px,h,pz,w,l,d,c=0xab7949){
   const m=put(box,c,px,h,pz,w,l,d,group);m.material.map=maps.plank;m.castShadow=m.receiveShadow=true;return m
  }
  if(hidden){
   plank(0,.46,0,2.2,.14,.48)
   for(const s of [-1,1])plank(s*.82,.1,0,.18,.7,.4)
   put(tube,0x798b78,.72,.76,0,.19,.45,.19,group)
   obstacles.push([u,v,.94]);continue
  }
  trailMarker(u+3*cos(angle),v+3*sin(angle),-angle,name.toUpperCase())
  obstacles.push([u,v,1.86])
  if(type==='picnic'){
   for(const s of [-1,1]){
    plank(s,.22,0,.18,1.1,1.9)
    plank(0,.42,s,3,.13,.44)
   }
   plank(0,.82,0,3,.15,1.15)
   for(const s of [-1,1])plank(0,2.85,s*.9,4,.14,2.1,0x487677).rotation.x=s*.31
   for(const s of [-1,1])plank(s*1.65,1.2,0,.19,4,.19)
   continue
  }
  const h=type==='tower'?8:4
  for(const s of [-1,1])for(const j of [-1,1]){
   plank(s,h/2-.5,j,.23,h+1,.23)
   plank(0,h/2,s,.12,Math.hypot(2,h),.13).rotation.z=j*Math.atan2(2,h)
  }
  plank(0,h,0,3.4,.22,3.4)
  if(type==='tank'){
   put(tube,0x7a9b94,0,h+1.32,0,1.65,2.56,1.65,group)
   for(let i=0;i<6;i++)put(tube,0x404e4d,0,h+.15+i*.48,0,1.69,.07,1.69,group)
  }else if(type==='mill'){
   plank(0,h+1.3,0,.26,2.6,.2)
   for(let i=0;i<12;i++){
    const r=i*PI/6
    plank(1.19*sin(r),h+2.6+1.19*cos(r),.2,.31,2,.09,0xb87851).rotation.z=-r
   }
   put(tube,0x556566,0,h+2.6,.24,.38,.36,.38,group).rotation.x=PI/2
  }else{
   for(const s of [-1,1]){
    plank(0,h+.52,s*1.42,3,.99,.11,0x426558)
    for(const j of [-1,1])plank(s*1.4,h+1.2,j*1.4,.12,2.4,.12)
   }
   plank(0,h+2.44,0,3.85,.21,3.85,0x98452c)
   for(let i=0;i<20;i++)plank(0,i*.39,1.17,.95,.083,.09)
   for(const s of [-1,1])plank(.48*s,4,1.17,.12,8,.12)
  }
 }
}
