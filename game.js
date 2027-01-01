const T=THREE,V=T.Vector3,R=Math.random,{sin,cos,PI,min,max}=Math,clamp=T.MathUtils.clamp
const tabletRender=matchMedia("(any-pointer:coarse)").matches
const renderer=new T.WebGLRenderer({antialias:!tabletRender,preserveDrawingBuffer:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.03,320)
document.body.prepend(renderer.domElement)
renderer.setPixelRatio(min(devicePixelRatio,tabletRender?1:1.5))
onresize=()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize()
scene.add(cam)
scene.fog=new T.FogExp2(0xffdeb1,.012)
const sun=new T.DirectionalLight(0xffd393,2.8),ambient=new T.HemisphereLight(0xd6efff,0x988475,1.45)
scene.add(sun,ambient)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-35,right:35,top:28,bottom:-28,far:165})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.042;sun.shadow.bias=-.00022;sun.shadow.radius=2
function mesh(g,c,parent=scene){
 let m=new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c,side:T.DoubleSide}))
 parent.add(m);return m
}
const sphere=new T.SphereGeometry(1,24,16),box=new T.BoxGeometry()
function put(g,c,x,y,z,a,b,d,parent){let m=mesh(g,c,parent);m.position.set(x,y,z);m.scale.set(a,b,d);return m}
const uniforms={floatPoint:{value:new T.Vector3()},drift:{value:0},wavePhase:{value:0},wind:{value:1},overcast:{value:0},light:{value:new V()},time:{value:0},day:{value:1},mirror:{value:null}}
const sky=mesh(new T.BoxGeometry(344,344,344),new T.ShaderMaterial({uniforms,side:T.BackSide,vertexShader:`
varying vec3 dir;
void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
uniform vec3 light;uniform float day;varying vec3 dir;

float rnd(vec2 p){return fract(sin(dot(p,vec2(43.1,81.7)))*4732.9);}
float haze(vec2 p){
vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);}
uniform float time,overcast,wind,drift;
void main(){
vec3 d=normalize(dir);float h=max(0.,d.y),r=distance(d,light);
vec3 c=mix(vec3(1.,.79,.54),vec3(.13,.50,.72),1.-exp(-h*4.));

vec2 q=d.xz/(h+.045)*vec2(1.1,2.)+drift;
float cloud=haze(q)*.56+haze(q*2.2)*.26+haze(q*5.)*.13+haze(q*12.)*.05;
c=mix(c,vec3(1.,.941,.844),smoothstep(.48,.75,cloud)*smoothstep(.03,.24,h)*.77);
c+=vec3(1.,.61,.22)*(.39*exp(-r*3.)+.62*exp(-r*16.))+vec3(1.)*(1.-smoothstep(.019,.021,r));

float wisps=haze(q*vec2(2.,12.)+time*.004);
c=mix(c,vec3(1.,.92,.81),.18*smoothstep(.58,.9,wisps)*smoothstep(.04,.44,h));
c=mix(c,vec3(.48,.57,.65)+cloud*.26,overcast);
vec2 starUV=d.xz/(1.+h)*143.;
vec2 cell=floor(starUV);
float seed=rnd(cell);
float radius=max(.058,fwidth(starUV.x)*.57);
vec2 delta=fract(starUV)-.2-.6*vec2(rnd(cell+41.),rnd(cell+13.));
float stars=step(.982,seed)*(1.-smoothstep(.0,radius*1.55,length(delta)))*smoothstep(.01,.32,h);
float clear=(1.-overcast)*(1.-smoothstep(.44,.72,cloud))*(1.-smoothstep(.1,.5,day));
float moon=length(d+light);
float maria=.76+.24*haze((d+light).xy*170.);
clear*=smoothstep(.0,.08,h);
vec3 night=mix(vec3(.056,.093,.16),vec3(.009,.022,.064),smoothstep(.0,.7,h));
c=mix(night,c,day)+clear*vec3(.85,.93,1.)*(stars*(.82+.18*cos(seed*855.+time*1.3))+maria*(1.-smoothstep(.022,.024,moon))+.22*exp(-moon*13.));
gl_FragColor=vec4(c,1.);}`}))
const rt=new T.WebGLRenderTarget(768,512),reflection=cam.clone()
uniforms.mirror.value=rt.texture
const water=mesh(new T.PlaneGeometry(980,540),new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
varying vec3 p;varying vec4 screen;
void main(){p=(modelMatrix*vec4(position,1.)).xyz;screen=gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`
uniform vec3 floatPoint;uniform float time,day,wind,wavePhase,overcast;uniform sampler2D mirror;uniform vec3 light;varying vec3 p;varying vec4 screen;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
vec3 eye=normalize(cameraPosition-p);vec2 q=p.xz*vec2(2.2,6.6);
float slow=wavePhase;
float swell=sin(q.y*.54+sin(q.x*.85)+slow)*.13+sin(q.y*.81-q.x*.7-slow*.77)*.085;
float n=noise(q+vec2(.055*sin(slow),.38*cos(slow)))-.5;
n+=.42*(noise(q*2.3+vec2(.065*cos(slow*.72),.48*sin(slow*1.34)))-.5);
n+=.18*(noise(q*4.5+vec2(.04*sin(slow*1.1),.52*cos(slow*.95)))-.5);
n=(n+swell)*(.69+.13*wind);
vec2 uv=screen.xy/screen.w*.5+.5;uv.y=1.-uv.y;
float shore=min(length((p.xz-vec2(158.55,-16.))/vec2(11.55,15.)),length((p.xz+vec2(.8,17.))/vec2(16.8,22.)));
shore=min(shore,length((p.xz-vec2(158.,-172.))/vec2(18.,7.)));
shore=min(shore,min(length((p.xz+vec2(161.,48.))/vec2(53.,39.)),length((p.xz+vec2(345.,48.))/vec2(45.,34.))));
shore=min(shore,length((p.xz-vec2(280.,54.))/vec2(15.,12.)));
float creek=0.;
if(p.x< -206.&&p.x> -308.){
 float bank=abs(p.z+48.-4.*sin((p.x+257.)*.09))/7.;
 shore=min(shore,bank);creek=1.-smoothstep(.75,1.,bank);
}
float shelf=smoothstep(.42,1.,shore);
vec2 crossWave=vec2(noise(q.yx*.81+vec2(.27*sin(slow),.29*cos(slow)))-.5,n);
vec2 slope=(crossWave*vec2(.088,.149)+.012*vec2(sin(q.x+slow),sin(q.y-slow)));
slope.x+=creek*.036*sin(p.x*5.-time*1.4+sin(p.z*3.));
vec2 delta=p.xz-floatPoint.xy;
float d=length(delta);
slope+=floatPoint.z*delta/max(.015,d)*cos(31.*d-time*6.)*.056*exp(-2.*d);
vec2 cell=p.xz*2.8;
float rnd=hash(floor(cell));
float age=fract(time*1.72+rnd);
vec2 drop=fract(cell)-.5;
slope+=smoothstep(.64,.87,overcast)*drop*.22*(1.-age)*sin(55.*(length(drop)-age*.49))*exp(-27.*abs(length(drop)-age*.49));
vec3 normal=normalize(vec3(slope.x,1.,slope.y));
vec3 ray=reflect(-eye,normal);
float facing=clamp(dot(normal,eye),0.,1.);
float fresnel=.025+.95*pow(1.-facing,4.1);
vec2 sampleUV=clamp(uv+slope*vec2(.18,.23),.003,.997);
vec3 reflected=texture2D(mirror,sampleUV).rgb;
float spec=max(0.,dot(ray,light));
vec3 shine=vec3(1.,.86,.59)*(1.-overcast)*day*(1.5*pow(spec,780.)+.15*pow(spec,48.));
float stain=noise(p.xz*.25)*.55+.45*noise(p.xz*.07);
vec3 body=mix(vec3(.026,.165,.186),vec3(.14,.335,.27),stain*.42+shelf*.56);
body*=(.24+.76*day)*(.69+.31*shelf);
vec3 result=mix(body,reflected,clamp(.15+.84*fresnel,0.,1.))+shine;
float rim=smoothstep(.962,.996,shore+.004*sin(4.*p.x+slow));
result+=vec3(.21,.25,.19)*rim*smoothstep(.37,.71,noise(p.xz*8.+.16*slow))*day;
float through=(.12+.58*shelf)*smoothstep(.06,.57,facing)*(1.-.48*overcast);
gl_FragColor=vec4(result,1.-through*(1.-fresnel));}`}))
water.rotation.x=-PI/2;water.renderOrder=-3
let scenerySeed=8277
function landscapeRandom(){scenerySeed=Math.imul(scenerySeed,1664525)+1013904223|0;return (scenerySeed>>>0)/4294967296}
const groups=new Map(),dummy=new T.Object3D(),rock=new T.DodecahedronGeometry(1,1),trunk=new T.CylinderGeometry(.55,1,1,8)
function inst(g,c,x,y,z,a,b,d,tilt=0){
 if(!groups.has(g))groups.set(g,[])
 dummy.position.set(x,y,z);dummy.scale.set(a,b,d);dummy.rotation.set(0,landscapeRandom()*6,tilt);dummy.updateMatrix()
 groups.get(g).push([dummy.matrix.clone(),new T.Color(c)])
}
// The unused Z scale of each upright card stores the atlas tile plus one.
// Keep the photographed trunk and its crown on one continuous surface.
// Concentrate vertices near the centre so the lower trunk can curve.
const leaves=new T.PlaneGeometry(1,1,6,3).translate(0,.5,0)
for(let i=0;i<leaves.attributes.position.count;i++){
 const u=[0,.36,.46,.5,.54,.64,1][i%7]
 leaves.attributes.position.setX(i,u-.5)
 leaves.attributes.uv.setX(i,u)
}
function gum(x,y,z,h){
 const tile=Math.floor(Math.abs(x*13+z*9))%4
 inst(leaves,0xb7c0ac,x,y-.08,z,h*[.74,1.09,.9,.94][tile],h,tile+1)
 // Preserve the original seeded placements of shoreline rocks and reeds.
 for(let i=0;i<203;i++)landscapeRandom()
}
// Shore mesh and walking physics share the same elliptical height field.
const lakes=[
 {name:'Gumtree Bend',maxDepth:7,cx:-.8,cz:-17,rx:16.8,rz:22},
 {name:'Fernwater',maxDepth:6,cx:158.55,cz:-16,rx:11.55,rz:15},
 {name:'Silver Reach',maxDepth:5,cx:158,cz:-172,rx:18,rz:7},
 {name:'Lake Wattle',maxDepth:10,cx:-161,cz:-48,rx:53,rz:39},
 {name:'Blackwood Dam',maxDepth:12,cx:-345,cz:-48,rx:45,rz:34}
]
const stream={name:'Reed Creek',cx:-257,cz:-48}
const creekZ=a=>-48+4*sin((a+257)*.09)
const creekRadius=(a,b)=>Math.abs(b-creekZ(a))/7
const basinRadius=(a,b,l)=>Math.sqrt(((a-l.cx)/l.rx)**2+((b-l.cz)/l.rz)**2)
function lakeFor(a,b){
 if(a>230&&basinRadius(a,b,backwater)<3)return backwater
 if(a< -34){
  if(a< -213&&a> -301&&creekRadius(a,b)<1.65)return stream
  return a< -257?lakes[4]:lakes[3]
 }
 return lakes[a>90&&b< -100?2:a>90?1:0]
}
function radiusAt(a,b){
 const core=min(basinRadius(a,b,lakes[0]),basinRadius(a,b,lakes[1]),basinRadius(a,b,lakes[2]))
 if(a>230)return min(core,basinRadius(a,b,backwater))
 if(a> -24)return core
 const r=min(core,basinRadius(a,b,lakes[3]),basinRadius(a,b,lakes[4]))
 return a< -206&&a> -308?min(r,creekRadius(a,b)):r
}
const northTrail=(px,pz)=>Math.abs(px-158)<1.5&&pz< -31&&pz> -165
const trail=(px,pz)=>northTrail(px,pz)||px>16&&px<147&&Math.abs(pz+16)<1.45
const mainDeck=(px,pz)=>Math.abs(px)<=2&&pz>=-2.64&&pz<=6.06
const deckAt=(a,b)=>mainDeck(a,b)||!!pierAt(a,b)
const obstacles=[]
function bankHeight(px,pz){
 const r=radiusAt(px,pz),s=r-1
 if((px< -34||px>90)&&s<0)return -depthAt(px,pz)
 const l=lakeFor(px,pz)
 const mix=clamp((r-1.19)*(px>90||px< -34?min(l.rx||7,l.rz||7)/33:3),0,1)
 return (1-mix)*(.31*clamp(s/.045,-1,1)+clamp(s*4,0,1)*(.2*sin(px*.4)+.21*cos(pz*.32)+.24))+mix*hills(px,pz)
}
function ground(px,pz){
 const h=bankHeight(px,pz)
 if(houseInside(px,pz))return homeFloor
 return deckAt(px,pz)?max(.365,h):h
}
const verts=[],colors=[],facesBank=[]
const cols=181,rows=145
for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 const px=i*.5-34
 const pz=j*.5-52
 const r=radiusAt(px,pz)
 verts.push(px,bankHeight(px,pz),pz)
 const path=trail(px,pz)||(r>1.09&&r<1.22)
 const c=new T.Color(r<1.04?0x97805a:path?0xb29a6d:r<1.09?0x939353:0x7e9149).multiplyScalar(.84+landscapeRandom()*.22)
 colors.push(c.r,c.g,c.b)
 const k=j*cols+i
 if(i&&j&&r>.88)facesBank.push(k-cols-1,k-1,k,k,k-cols,k-cols-1)
}
const terrain=new T.BufferGeometry()
terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3))
terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3))
terrain.setIndex(facesBank);terrain.computeVertexNormals()
terrain.setAttribute('uv',new T.Float32BufferAttribute(verts.filter((_,i)=>i%3!==1).map(v=>v*.4),2))
mesh(terrain,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})).receiveShadow=true
for(let i=0;i<105;i++){
 const a=2*PI*i/105,r=1.34+landscapeRandom()*.69,px=-.8+16.8*r*sin(a),pz=22*r*cos(a)-17,h=5+landscapeRandom()*10
 if((pz>6&&Math.abs(px)<9)||(a>2.42&&a<3.05)||radiusAt(px,pz)<1.32||trail(px,pz)||nearTrack(px,pz,3.4))continue
 gum(px,bankHeight(px,pz)-.08,pz,h)
 obstacles.push([px,pz,.36+h*.028,true])
}
for(let i=0;i<1250;i++){
 const a=landscapeRandom()*2*PI,r=1.26+landscapeRandom()*.23,px=16*r*sin(a),pz=21*r*cos(a)-16
 if((pz>6&&Math.abs(px)<9)||nearTrack(px,pz,2.8)||trail(px,pz)||radiusAt(px,pz)<1.24)continue
 inst(rock,i%2?0x70833b:0x576935,px,bankHeight(px,pz),pz,.26+landscapeRandom()*.43,.17+landscapeRandom()*.46,.52)
}
for(let i=0;i<1100;i++){
 const a=landscapeRandom()*2*PI,r=.976+landscapeRandom()*.022
 if(Math.abs(sin(a*6))<.63)continue
 inst(trunk,0x889448,-.8+16.8*r*sin(a),.25,22*r*cos(a)-17,.026,.45+landscapeRandom()*.65,.026,landscapeRandom()-.5)
}
for(let px of [-1.85,1.85])for(let pz of [-2.4,1,4])obstacles.push([px,pz,.4])
for(let i=0;i<30;i++)inst(box,0x916343,0,.3,i*.29-2.5,1,.13,.28)
for(let x of [-1.85,1.85])for(let z of [-2.4,1,4])inst(trunk,0x604434,x,.32,z,.16,1.8,.16)

const pad=new T.CircleGeometry(1,18,0,6.03)
pad.rotateX(-PI/2)
for(let side of [-1,1]){
 for(let i=0;i<12;i++){
 const px=side*(3.6+landscapeRandom()*4),pz=-2-landscapeRandom()*9
 for(let j=0;j<10;j++){
 const r=.08+landscapeRandom()*.16
 inst(pad,[0x437342,0x6c933a,0x94a748][j%3],px+landscapeRandom()*1.8,.009+landscapeRandom()*.009,pz+landscapeRandom()*1.6,r,1,r)
 }
 if(i%3===0)inst(pad,0x698c3e,px,.02,pz,.23,1,.23)
 if(i%3===0)for(let j=0;j<9;j++){
 const a=j*PI*2/9
 inst(rock,0xffe1ce,px+.075*cos(a),.06,pz+.075*sin(a),.05,.06,.05,.7)
 }
 }
 for(let i=0;i<160;i++){
 const px=side*(3.3+landscapeRandom()*3.4),pz=landscapeRandom()*8-3,h=.3+landscapeRandom()*1.1
 inst(trunk,i%3?0x839040:0xb8a054,px,h*.46,pz,.019,h,.019,landscapeRandom()*.47)
 if(i%8===0)inst(trunk,0x703520,px,h,pz,.045,.28,.045)
 }
}


for(let i=0;i<70;i++){
 const a=i*PI/35,r=1.41+landscapeRandom()*.41,px=158+11*r*sin(a),pz=-16+14*r*cos(a)
 if(nearTrack(px,pz,3.4)||trail(px,pz)||radiusAt(px,pz)<1.32||Math.abs(pz+16)<2.3&&px<158)continue
 const h=5+landscapeRandom()*8
 gum(px,bankHeight(px,pz)-.12,pz,h)
 obstacles.push([px,pz,.4+h*.024,true])
}
for(let i=0;i<590;i++){
 const a=landscapeRandom()*2*PI
 if(Math.abs(sin(5*a))<.54)continue
 const px=158.55+11.23*sin(a),pz=-16+14.57*cos(a)
 inst(trunk,0x87934a,px,.22,pz,.022,.45+landscapeRandom()*.68,.022,.26*landscapeRandom())
 if(i%6===0)inst(pad,0x659648,px-.8*sin(a),.018,pz-.8*cos(a),.27,1,.24)
}
// Frame the northern shore while keeping an open casting lane and walking loop.
for(let i=0;i<54;i++){
 const a=i*PI/27,px=158+24.7*sin(a),pz=-172+10.55*cos(a)
 if(nearTrack(px,pz,3.4)||trail(px,pz)||pz> -163||radiusAt(px,pz)<1.34)continue
 const h=4+landscapeRandom()*5
 gum(px,bankHeight(px,pz)-.16,pz,h)
 obstacles.push([px,pz,.51,true])
}
for(let i=0;i<380;i++){
 const a=landscapeRandom()*2*PI
 if(Math.abs(sin(a*4))<.58)continue
 const px=158+17.52*sin(a),pz=-172+6.78*cos(a)
 inst(trunk,0x939044,px,.12,pz,.019,.31+landscapeRandom()*.48,.019,.18)
 if(i%5===0)inst(pad,0x63945a,px-.5*sin(a),.018,pz-.5*cos(a),.23,1,.22)
}
// Cull separate banks independently instead of submitting every lake's reeds together.
const reedStem=new T.CylinderGeometry(.55,1,1,5,1,true),petalGeo=new T.IcosahedronGeometry(1,0)
function sceneryBatches(g,list){
 if(g!==trunk&&g!==rock)return [[g,list]]
 const bins=new Map()
 for(const pair of list){
  const m=pair[0].elements
  const width=Math.hypot(m[0],m[1],m[2])
  const shape=g===rock&&width<.09?petalGeo:g===trunk&&width<.048?reedStem:g
  const key=shape.id+':'+Math.round(m[12]/70)+':'+Math.round(m[14]/70)
  if(!bins.has(key))bins.set(key,[shape,[]])
  bins.get(key)[1].push(pair)
 }
 return bins.values()
}
for(const [source,list] of groups)for(const [g,items] of sceneryBatches(source,list)){
 let obj=new T.InstancedMesh(g,new T.MeshStandardMaterial(),items.length)
 items.forEach(([m,c],i)=>{if(g===box){
   m.makeRotationY(.0025*sin(i*7)).scale(new V(3.97+.065*sin(i*83),.126+.009*cos(i),.277+.005*sin(i))).setPosition(.023*cos(i),.3,i*.29-2.5)
   c.multiplyScalar(.84+.18*cos(i*78))
  };obj.setMatrixAt(i,m);obj.setColorAt(i,c)})
 
 if(g===box||g===trunk){
 obj.material.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 wood;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wood=position;')
 s.fragmentShader='varying vec3 wood;\n'+s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float grain=wood.z*150.+5.*sin(wood.x*6.+wood.z*8.); diffuseColor.rgb*=.95+.12*sin(grain)+.08*sin(3.8*grain);')
 }}
 obj.castShadow=obj.receiveShadow=true;scene.add(obj)
}
const fish=Object.entries(models).map(([name,parts])=>{
 let group=new T.Group();scene.add(group)
 for(let [v,f,c] of parts){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));g.setIndex(f.flat());g.computeVertexNormals()
 mesh(g,c,group).rotation.x=-PI/2
 }
 group.name=name;group.visible=false;return group
})
fish.push(buildCatfish())
const rod=new T.Group();scene.add(rod)
for(let i=0;i<14;i++){
 let r=.022-i*.00135
 let m=mesh(new T.CylinderGeometry(r-.0013,r,.17,10),i===0?0xaf7534:i%4===1?0xe2b158:0x20333b,rod)
 m.rotation.x=-PI/2
}
const bob=new T.Group();scene.add(bob)
put(sphere,new T.MeshBasicMaterial({color:0xff401a}),0,.08,0,.085,.125,.085,bob)
put(sphere,0xffffff,0,0,0,.09,.08,.09,bob)
const ring=mesh(new T.RingGeometry(.96,1,64),new T.MeshBasicMaterial({color:0xfffce0,transparent:true}))
ring.rotation.x=-PI/2

const strand=new T.BufferGeometry(),segments=32
const coords=new T.BufferAttribute(new Float32Array((segments+1)*6),3)
const sides=[],faces=[]
for(let i=0;i<=segments;i++){
 sides.push(-1,1)
 const j=i*2
 if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
}
strand.setIndex(faces)
strand.setAttribute('position',coords)
strand.setAttribute('edge',new T.Float32BufferAttribute(sides,1))
const line=mesh(strand,new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`attribute float edge;varying float e;
 void main(){e=edge;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 uniforms:{tint:{value:new T.Color(.98,1,.85)}},fragmentShader:`uniform vec3 tint;varying float e;
 void main(){
 float d=abs(e);
 gl_FragColor=vec4(mix(tint,vec3(.025,.09,.105),smoothstep(.28,.6,d)),1.-smoothstep(.51,1.,d));
 }`
}))
line.frustumCulled=false;line.renderOrder=5
const hanger=new T.Group();scene.add(hanger)
put(sphere,new T.MeshBasicMaterial({color:0xff5725}),0,.037,0,.026,.052,.026,hanger)
put(sphere,0xfff8df,0,-.005,0,.027,.036,.027,hanger)
put(sphere,0x242829,0,-.056,0,.009,.04,.009,hanger)
function drawStrand(tip,end,sag){
 const start=tip.clone().applyMatrix4(cam.matrixWorldInverse)
 const finish=end.clone().applyMatrix4(cam.matrixWorldInverse)
 const unit=2*Math.tan(cam.fov*PI/360)/innerHeight
 const point=new V(),offset=new V(),tangent=new V(),vertex=new V()
 for(let i=0;i<=segments;i++){
  const u=i/segments
  point.lerpVectors(start,finish,u)
  point.y-=4*sag*u*(1-u)
  tangent.subVectors(finish,start);tangent.y-=4*sag*(1-2*u)
  offset.set(tangent.y*point.z-point.y*tangent.z,point.x*tangent.z-tangent.x*point.z,0).normalize().multiplyScalar(-point.z*unit*[1.16,1.7,2.4][styleKit.Line??1])
  for(let k=0;k<2;k++){
   vertex.copy(point).addScaledVector(offset,k?1:-1).applyMatrix4(cam.matrixWorld)
   coords.setXYZ(i*2+k,vertex.x,vertex.y,vertex.z)
  }
 }
 coords.needsUpdate=true
}
let state='ready',t=0,start=0,yaw=0,pitch=-.13,x=0,z=0,power=0,dist=0,tension=0,energy=1,reel=false,hook,angle,wait,kg,cm,record,notice='',until=0

const surface=new T.Group()
scene.add(surface)
function surfaceMesh(geometry,color,opacity=1){
 const m=mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}),surface)
 m.rotation.x=-PI/2
 return m
}
const shape=new T.Shape()
shape.moveTo(-.64,0)
shape.bezierCurveTo(-.53,.23,.09,.19,.41,.025)
shape.lineTo(.63,.17);shape.lineTo(.58,0);shape.lineTo(.63,-.17);shape.lineTo(.41,-.025)
shape.bezierCurveTo(.09,-.19,-.53,-.23,-.64,0)
const silhouette=new T.ShapeGeometry(shape)
const schools=populateWaters([[-3.4,-10,0],[0,-16,2],[6,-21,1],[-7.4,-25,0],[33,-12,3],[43,-16,4],[38,-23,5],[30,-43,1],[39,-43,5],[46,-43,3]]).map(([sx,sz,index])=>({
 sx,sz,index,hidden:lakeFor(sx,sz)===backwater,
 shadows:Array.from({length:3},()=>surfaceMesh(silhouette,0x03282b,.62)),
 ripples:Array.from({length:3},()=>surfaceMesh(new T.RingGeometry(.968,1,64),0xd4ffed)),
 bubbles:Array.from({length:6},()=>surfaceMesh(new T.RingGeometry(.65,1,16),0xf3fff6,.84))
}))
const targetRing=surfaceMesh(new T.RingGeometry(.77,1,64),0xffdc79)
const targetDot=surfaceMesh(new T.CircleGeometry(.16,24),0xffdc79)
const landingPoint=(a,d)=>new V(x+sin(a)*d,.04,z-cos(a)*d)
const previewPoint=()=>landingPoint(state==='charge'?angle:yaw,castDistance())
const localSchools=()=>inCoast?coast.groups:schools
const localFish=()=>inCoast?coast.shoal:swimmers
const nearby=p=>localSchools().find(s=>(!inCoast||seaBiteAllowed(s,p))&&Math.hypot(s.sx-p.x,s.sz-p.z)<=2.1)
function trajectory(tip,end,u){
 const point=tip.clone().lerp(end,u)
 point.y+=sin(u*PI)*4
 return point
}


const traits=[
 {speed:1.28,period:2.1,pull:1.17,ideal:19,depth:1.8,length:[21,110],peak:19,weight:.000018},
 {speed:2.25,period:4.4,pull:1.03,ideal:13,depth:3.1,length:[15,86],peak:7,weight:.000012},
 {speed:1.86,period:3.2,pull:.9,ideal:16,depth:2.4,length:[13,56],peak:12,weight:.000012},
 {speed:2.15,period:4.1,pull:1.12,ideal:19,depth:2.1,length:[16,60],peak:18,weight:.000015},
 {speed:1.6,period:2.8,pull:1.27,ideal:21,depth:2.7,length:[21,78],peak:16,weight:.000019},
 {speed:2.34,period:4.8,pull:1.08,ideal:14,depth:3.2,length:[18,87],peak:6,weight:.000011},
 {speed:1.45,period:2.55,pull:1.31,ideal:20,depth:2.8,length:[22,90],peak:20,weight:.000011}
]
function fishLength(index,school,roll=R()){
 if(school&&school.hidden)return index===6?68+Math.floor(R()*17):53+Math.floor(R()*11)
 const [lo,hi]=traits[index].length
 // Juveniles dominate the shallows. Open-water schools skew toward mature fish.
 const offshore=index>=10?T.MathUtils.smoothstep(-(school?.sz??0),105,600):0
 const maturity=index===12?.12+.24*offshore:.16*offshore
 const fraction=maturity+(1-maturity)*roll**(1.85-.62*offshore)
 return Math.round(lo+(hi-lo)*fraction)
}
let castSchool,castTip,feeding,profile
const swimmers=schools.flatMap(s=>s.shadows.map((shadow,i)=>({
 school:s,shadow,i,phase:i*2.1+s.sz,position:new V(s.sx,.016,s.sz),interest:0
})))
function currentAt(px,pz){
 const side=lakeFor(px,pz).cx
 const rate=(.06+.04*sin(t*.12+pz*.2))*(1+rainAmount*.4)
 return new V(rate*cos(.26*pz),0,rate*sin((px-side)*.31))
}
function appetite(f,hour){
 const species=f.school.index,trait=traits[species]
 const daylight=sin((hour-6)*PI/12)
 const activity=.95+.28*cos((hour-trait.peak)*PI/12)
 const ideal=trait.ideal
 const temperature=clamp(1.12-Math.abs(ideal-lakeTemp)*.047,.75,1.12)
 const chop=clamp((windKph-9)/16,0,1)
 const visibility=kit.selected.Bait%2===1?1-.12*chop:1+.08*chop
 return (equipped("Line").appeal||1)*activity*temperature*visibility*equipped('Bait').appeal[species]*(1+rainAmount*(species===1?.23:-.11))
}
function feed(dt,hour){
 const lure=state==='wait'?lurePoint():null
 let best=0,leader
 for(const f of localFish()){
  const s=f.school,m=f.shadow,trait=traits[s.index]
  if(f.glance)f.glance.visible=false
  if((s.sx-x)**2+(s.sz-z)**2>65**2){f.interest=0;f.mode='school';continue}
  f.phase+=dt*trait.speed*.34
  const p=f.position,goal=new V(s.sx+cos(f.phase)*1.21,.016,s.sz+sin(f.phase)*.9)
  let speed=trait.speed*.7
  const cycle=(t+f.i*5+s.index*2)%18
  f.mode='school'
  if(f.i===2&&cycle<6+rainAmount*3){
   goal.set(s.sx+1.65,.016,s.sz-.94)
   f.mode='cover'
  }else if(f.i===1&&s.index!==0&&cycle<8){
   goal.copy(s.prey);speed=trait.speed*1.5;f.mode='hunt'
  }
  if(lure&&(inCoast?seaBiteAllowed(s,lure):sameWater(s.sx,s.sz,lure.x,lure.z))&&(f.i===0||attract>.3&&f.i===1)&&(!castSchool||s===castSchool||attract>.12)&&p.distanceTo(lure)<(attract>.1?16:12)){
   const habitat=depthAt(lure.x,lure.z)
   const preference=trait.depth
   const fishingDepth=baitDepth(lure.x,lure.z)
   const desired=equipped('Rig').bottom&&[0,4,6].includes(s.index)?habitat-.3:min(habitat*.75,trait.depth*.55)
   const presentation=max(.55,1.18-.24*Math.abs(fishingDepth-desired))
   const hunger=appetite(f,hour)*presentation*clamp(1.1-.16*Math.abs(preference-min(habitat,3.2)),.75,1.1),gap=p.distanceTo(lure)
   const response=1+attract*(equipped("Rig").action||1)*(kit.selected.Bait%2?2.6:1.35)
   f.interest+=dt*response*hunger*(s===castSchool?2.6:1.15)/(1+gap*.16)
   if(f.interest>.44+f.i*.16){
    goal.copy(lure);goal.y=.016;f.mode='chase'
    speed=trait.speed*(.85+.48*hunger+.78*attract)
    if(gap<.38&&f.interest>1.2&&hunger>best){leader=f;best=hunger}
   }
  }else f.interest=0
  if(f.mode==='school')goal.addScaledVector(currentAt(p.x,p.z),2)
  const delta=goal.sub(p)
  if(delta.length()>.001){
   if(m)m.rotation.z=Math.atan2(delta.z,-delta.x)+.085*sin(t*9+f.phase)
   p.add(delta.clampLength(0,speed*dt))
  }
  if(!m)continue
  m.position.copy(p);m.material.opacity=.73*Math.exp(-.42*cruisingDepth(s.index,depthAt(p.x,p.z)))
  const depth=cruisingDepth(s.index,depthAt(p.x,p.z))
  if(depth<2.2&&Math.hypot(p.x-x,p.z-z)<14&&f!==feeding){
   if(!f.glance){f.glance=f.model.clone();surface.add(f.glance)}
   const o=f.glance;o.visible=true;setFishDetail(o,s.index,false);o.position.copy(p);o.position.y=-depth+.06*sin(f.phase*3)
   o.rotation.y=m.rotation.z;o.children[7].rotation.y=.21*sin(t*9+f.phase)
   m.material.opacity*=.24
  }
  m.visible=!(f===feeding&&['fight','net','scoop'].includes(state))
 }
 if(leader&&t-castAt>1.7+wait*(1-.38*attract)){
  if(nibble===1){nibble=t+1.35;fx('click');return}
  if(t<nibble)return
  feeding=leader;profile=traits[leader.school.index];hook=fish[leader.school.index]
  leader.legend=legendAt(leader.school)
  cm=leader.legend?.length??leader.lengthCm
  if(leader.legend)hook.traverse(o=>{if(o.isMesh&&o.material.color){o.userData.native=o.material;o.material=o.material.clone();o.material.color.lerp(new T.Color(leader.legend.color),.62)}})
  kg=+(cm**3*profile.weight).toFixed(2)
  change('bite')
 }
}
const net=new T.Group();scene.add(net)
const hoop=mesh(new T.TorusGeometry(.52,.021,8,52),0xe2b465,net)
hoop.rotation.x=PI/2
const shaft=mesh(new T.CylinderGeometry(.028,.042,1,10),0x374452,net)
const cords=[]
for(let i=0;i<28;i++){
 const a=i*PI/14
 for(let j=0;j<2;j++){
 const b=a+(j?1:-1)*.82
 cords.push(.52*cos(a),0,.52*sin(a),.23*cos(b),-.25,.23*sin(b))
 }}
const cordGeo=new T.BufferGeometry()
cordGeo.setAttribute('position',new T.Float32BufferAttribute(cords,3))
net.add(new T.LineSegments(cordGeo,new T.LineBasicMaterial({color:0x172e2c})))
function drawNet(){
 net.visible=state==='net'||state==='scoop'
 if(!net.visible)return
 const lift=state==='scoop'?clamp((t-start)/.72,0,1):0
 net.position.copy(landingPoint(angle,dist))
 net.position.y=(inCoast?surfHeight(net.position):.075)+.47*lift
 const grip=new V(.45,-.48,-.5).applyMatrix4(eyes.matrixWorld).sub(net.position)
 const span=max(1,cm/98)
 hoop.scale.set(span,span,1)
 net.children[2].scale.set(span,Math.sqrt(span),span)
 const join=grip.clone().setY(0).normalize().multiplyScalar(.52*span)
 shaft.position.lerpVectors(join,grip,.5)
 shaft.scale.y=grip.distanceTo(join)
 shaft.quaternion.setFromUnitVectors(new V(0,1,0),grip.sub(join).normalize())
 hook.visible=true;hook.position.copy(net.position);hook.position.y-=.043
 hook.scale.setScalar(cm/hook.userData.spanCm);hook.rotation.set(.15,angle+.23*sin(t*7),.1*sin(t*13))
}

function showWaterSigns(){
 for(const {sx,sz,shadows,ripples,bubbles} of localSchools()){
  const visible=(sx-x)**2+(sz-z)**2<(inCoast?65:55)**2
  if(ripples[0].visible!==visible)for(const o of [...ripples,...bubbles,...shadows])o.visible=visible
  if(!visible)continue

  ripples.forEach((m,i)=>{
   const u=(t*.49+i/3+Math.abs(sx))%1
   m.position.set(sx,inCoast?swell(sx,sz)+.065:.024,sz)
   m.scale.setScalar(.16+u*1.65)
   m.material.opacity=.46*(1-u*u)
  })
  bubbles.forEach((m,i)=>{
   const a=i*2.4+sx,r=.3+i*.095
   m.position.set(sx+r*cos(a),.04,sz+r*sin(a))
   if(inCoast)m.position.y=surfHeight(m.position)
   m.scale.setScalar(.018+.028*(1+sin(t*4+i)))
   m.rotation.copy(cam.rotation)
  })
 }
 const show=!swimPoint&&!stowed&&(state==='charge'||(state==='ready'&&canFish()))
 landing.hidden=!show
 targetRing.visible=targetDot.visible=show

 if(!show)return
 const end=previewPoint(),hot=!!nearby(end),color=hot?0x70ffcd:0xffdc79
 if(inCoast)end.y=surfHeight(end)
 for(const m of [targetRing,targetDot]){
  m.position.copy(end);m.material.color.setHex(color);m.scale.setScalar(.62+(castDistance()-8)*.034)
 }

 const p=end.clone().project(cam)
 landing.classList.toggle('hot',hot)
 landing.style.left=clamp((p.x+1)*50,12,88)+'%'
 landing.style.top=clamp((1-p.y)*50,19,86)+'%'
 rangeText.textContent=(p.y>1?'↑ ':p.y< -1?'↓ ':'')+(hot?(inCoast?fish[nearby(end).index].name:'Fish nearby')+' · ':'')+Math.round(castDistance())+' m · '+depthAt(end.x,end.z).toFixed(1)+' m deep'
}
let stowed=false,windingIn=false,attract=0,castAt=0,fightAt=0,condition=100,lastTurn=0,wear=0
const activeSlot=localStorage.getItem('fh27-mode')==='career'?'career':'free'
const career=activeSlot==='career'
const priceMode=career?'Career':'Free Roam'
const saveId=localStorage.getItem('fh27-profile')||''
const slotKey=k=>k+(career?'-career':'')+(saveId?'-'+saveId:'')
const slotInfo=JSON.parse(localStorage.getItem(slotKey('fh27-trip'))||'null')
const trips=expeditionData(slotInfo?.trips)
const stats=trips.stats={walk:0,bike:0,boat:0,ute:0,swim:0,fishing:0,casts:0,...slotInfo?.trips?.stats}
const styleKit=trips.styleKit=slotInfo?.trips?.styleKit||{}
trips.player=slotInfo?.trips?.player||'Angler'
let nibble=0,swimPoint=null,padX=0,padY=0
let pendingPhoto=null;let payout=0;let catches=JSON.parse(localStorage.getItem(slotKey('fh27'))||'[]')
const keys={},change=s=>{
 if(s!=='fight'&&battle&&battle.jump!=null){battle.jump=null;if(hook)hook.visible=false}
 if(s==='charge'){weather.open=false;condition=100;wear=0;attract=0}
 if(s==='wait'){puff(landingPoint(angle,dist),0xc4edff,14,true);autoReturn=true;castAt=t;fx('splash')}
 if(s==='fight'){fightAt=t;lastTurn=yaw;beginBattle()}
 if(s==='bite')fx('bite')
 windingIn=false;state=s;start=t;reel=false
}

const returnFrom=new V()
let returnDuration=1,castView=null,autoReturn=true
function retrieveCast(){
 if(state==='charge'){reset('Cast cancelled');return}
 if(!activeLine())return
 returnFrom.copy(state==='cast'&&t===start?castTip:bob.position)
 returnDuration=clamp(dist/12,.45,2.4)/equipped('Reels').speed
 if(hook)hook.visible=false
 feeding=null;tension=0;follow=false;setDive(false)
 change('retrieve')
}
function lurePoint(){
 const p=landingPoint(angle,dist)
 const wave=.13*attract*sin(t*5)
 p.x+=cos(angle)*wave;p.z+=sin(angle)*wave
 return p
}
function slowReel(){
 autoReturn=false;windingIn=!windingIn
 if(windingIn){attract=1;castSchool=nearby(lurePoint())}
}
function toggleRod(){
 if(fieldMode||(ride&&ride.v.kind!=='boat'))return
 if(state!=='ready')return
 stowed=!stowed
 if(stowed)setDive(false)
 notice=stowed?'Rod stowed · H to equip':'Rod equipped';until=t+2
}
stowBtn.onclick=toggleRod
retrieve.onclick=retrieveCast
document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(weather))weather.open=false})
function reset(msg=''){
 const live=equipped('Bait').live
 if(live&&!kit.live[live]){selectItem('Bait',0);msg+=' / Livewell empty - worm equipped'}
 if(feeding?.legend)hook.traverse(o=>{if(o.userData.native){o.material.dispose();o.material=o.userData.native;delete o.userData.native}})
 if(state==='caught'&&feeding){feeding.lengthCm=fishLength(feeding.school.index,feeding.school);feeding.model?.scale.setScalar(feeding.lengthCm/hook.userData.spanCm)}
 if(castView){
  yaw=targetYaw=castView.yaw;pitch=targetPitch=castView.pitch;castView=null
 }
 follow=false;feeding=null;attract=0;castSchool=null;energy=1
 setDive(false);change('ready');fish.forEach(f=>f.visible=false);notice=msg;until=t+3;tension=0
}
function press(){
 if((logbook.open||shop.open))return
 if(swimPoint)return
 if(state==='ready'){if(fieldMode){fieldAction();return}if(stowed)return;if(diving)setDive(false);if(!canFish()){notice=movementHint();until=t+2;return}
 castView={yaw,pitch};angle=yaw;dist=castDistance();netRange=landingRange(angle);power=0;targetYaw=yaw;targetPitch=pitch;fov=cam.fov;change('charge')}
 else if(state==='bite'){change('fight');energy=1;tension=.28;reel=true}
 else if(state==='fight')reel=true
 else if(state==='net')change('scoop')
 else if(state==='caught')reset()
 else if(state==='wait')slowReel()
 else if(state==='cast')retrieveCast()
}
function biteDelay(target,distance){
 const usual=target?1.1+R()*1.4:2+R()*3+distance*.06
 return usual+(R()<.32?3+R()*4:0)
}
function release(){
 reel=false
 if(state==='charge'&&shop.open){reset('Cast cancelled');return}
 if(state==='charge'){
 if(t-start<.18){reset('Hold to build power, then release to cast');return}
 follow=true
 power=clamp((t-start-.18)/1.25,0,1)
 dist=castResult()
 castSchool=nearby(landingPoint(angle,dist));castTip=hanger.position.clone()
 stats.casts++;nibble=R()<.46?1:0;feeding=null;wait=biteDelay(castSchool,dist)
 const live=equipped('Bait').live
 if(live){
  kit.live[live]--
  wait*=.72
  const saved=kit.live[live]?kit:{...kit,selected:{...kit.selected,Bait:0}}
  localStorage.setItem(slotKey('fh27-kit'),JSON.stringify(saved))
 }
 change('cast')
 }}
act.onpointerdown=e=>{act.setPointerCapture(e.pointerId);press()}
act.onpointerup=release
act.onpointercancel=()=>{if(state==='charge')reset();else reel=false}

const catalog={
 Rods:[
 {name:'Creek 180',price:0,range:28,flex:1,color:0x20333b,desc:'28 m cast · Standard flex'},
 {name:'River Gum 210',price:90,range:30,flex:.88,color:0x208578,desc:'30 m cast · 12% less tension from runs'},
 {name:'High Country 240',price:220,range:32,flex:.76,color:0x993c32,desc:'32 m cast · 24% less tension from runs'},
 {name:'Willow 195',price:145,range:24,flex:.68,color:0x7e914c,desc:'24 m · Soft tip cushions runs on short casts'},
 {name:'Reach 300',price:295,range:39,flex:.84,color:0x285784,desc:'39 m · Reach distant schools across the lake'},
 {name:'Estuary 270',price:380,range:34,flex:.69,color:0x408f8a,desc:'34 m · Forgiving tip for heavy fish'},
 {name:'Breaker 360',price:645,range:48,flex:.93,color:0xa49d72,desc:'48 m · Long surf casts with a stiff blank'},
 {name:'Alpine 225',price:495,range:27,flex:.57,color:0x795f95,desc:'27 m · Extra soft action on short runs'},
 {name:'Summit Carbon 285',price:950,range:44,flex:.49,color:0x427958,desc:'44 m · Progressive carbon blank cushions sudden runs'},
 {name:'Headland Pro 420',price:1400,range:60,flex:.67,color:0xd4843b,desc:'60 m · Extra reach from open banks and surf beaches'},
 {name:'Shelf Hunter 240',price:1850,range:46,flex:.54,color:0x216e98,offshore:true,desc:'46 m · Deep sea · Reinforced guides give extra time to release tension at sea'},
 {name:'Bluewater Elite 330',price:2850,range:60,flex:.42,color:0x463f87,offshore:true,desc:'60 m · Deep sea · High shock absorption and faster offshore retrieval'}
 ],
 Reels:[
 {name:'Drift 1000',price:0,speed:1,color:0xe2b158,desc:'Standard retrieve speed'},
 {name:'Current 2000',price:75,speed:1.18,color:0xc7e9fb,desc:'18% faster retrieve'},
 {name:'Torrent 3000',price:185,speed:1.36,color:0xff793f,desc:'36% faster retrieve'},
 {name:'Finesse 800',price:38,speed:.83,color:0x6774b5,desc:'17% slower · Keeps lures near a school longer'},
 {name:'Rapid 4000',price:280,speed:1.52,color:0xfed277,desc:'52% faster · Retrieve over long distances'},
 {name:'Reef 5500',price:480,speed:1.61,color:0x77afbe,desc:'61% faster · Recover line between runs'},
 {name:'Sprint 6000',price:790,speed:1.76,color:0xd85c41,desc:'76% faster · Fast pickup in the surf'}
 ],
 Line:[
 {name:'River mono',price:0,strength:1,desc:'Standard line · 4 kg rating'},
 {name:'Clear fluorocarbon',price:45,strength:1.18,desc:'6 kg · Slower abrasion and reduced tension'},
 {name:'Lake braid',price:95,strength:1.37,desc:'9 kg · Handles powerful runs'},
 {name:'Fine mono',price:22,strength:.84,appeal:1.22,desc:'Light line · More bites, less abrasion resistance'},
 {name:'Timber leader',price:130,strength:1.57,appeal:.86,desc:'Heavy cover protection · Lower bite rate'},
 {name:'Reef braid',price:270,strength:1.78,appeal:.81,desc:'Abrasion resistant · More visible to fish'},
 {name:'Ghost leader',price:395,strength:1.27,appeal:1.16,desc:'Low visibility · 16% more interest'},
 {name:'Offshore braid',price:510,strength:2.04,appeal:.7,desc:'Maximum strength · Slower bites'}
 ],
 Rig:[
 {name:'Float',price:0,depth:1,desc:'Suspends bait at its usual depth'},
 {name:'Shallow runner',price:25,depth:.42,desc:'Runs just below the surface'},
 {name:'Bottom rig',price:55,bottom:true,desc:'Sinks to just above the lake bed'},
 {name:'Surface popper',price:30,depth:.14,action:1.34,desc:'Skims the surface · Extra attention during a retrieve'},
 {name:'Jig head',price:48,depth:1.68,action:1.2,desc:'Drops deeper on pauses · Twitch on retrieve'},
 {name:'Suspending float',price:95,depth:.64,action:1.28,desc:'Midwater presentation for shallow shelves'},
 {name:'Deep dropper',price:185,depth:2.15,action:1.11,desc:'Sink towards reef fish and deep schools'}
 ],
 Bait:[
 {name:'Worm',price:0,appeal:[1.35,.82,1.06,1.03,1.65,.95],desc:'A favourite of common carp'},
 {name:'Spinner',price:0,appeal:[.72,1.38,1.2,1.45,.95,1.74],desc:'Attracts trout and redfin'},
 {name:'Sweetcorn',price:35,appeal:[2,.6,.76,.52,.87,.48],desc:'Strong attraction for carp'},
 {name:'Silver minnow',price:60,appeal:[.65,1.85,1.74,1.92,1.44,1.53],desc:'Strong attraction for trout and redfin'},
 {name:'Bread',price:0,appeal:[1.68,.59,.83,.61,.87,.68],desc:'Free · Present shallow for carp'},
 {name:'Paddle tail',price:40,appeal:[.5,1.32,2,1.94,1.62,1.2],desc:'Soft plastic · Wind past bass and redfin'},
 {name:'Yabby',price:45,appeal:[1.16,.83,1.34,1.61,2.18,.84],desc:'Fish near the bottom for golden perch'},
 {name:'Cicada',price:52,appeal:[.63,1.6,1.23,2.24,.87,1.65],desc:'Surface lure · Pause between short retrieves for bass'},
 {name:'Grub',price:18,appeal:[1.4,1.79,1.34,1.33,1.26,1.86],desc:'Natural bait for trout in the shallows'},
 {name:'Copper spoon',price:72,appeal:[.47,2.1,1.83,1.4,1.22,2.02],desc:'Flashing metal lure · Retrieve through trout schools'}
 ]
}
catalog.Bait.forEach((item,i)=>item.appeal.push([1.68,.7,.8,1.12,.65,1.08,2.14,.53,1.55,.78][i]))
expandTackle()
const kit=JSON.parse(localStorage.getItem(slotKey('fh27-kit'))||'null')||{owned:[],selected:{Rods:0,Reels:0,Bait:0}}
kit.live??={minnow:0,sardine:0}
kit.selected.Line??=0;kit.selected.Rig??=0;kit.selected.Hooks??=0
const equipped=k=>catalog[k][kit.selected[k]]
if(equipped('Bait').live&&!kit.live[equipped('Bait').live])kit.selected.Bait=0
for(const item of Object.values(catalog).flat()){
 const old=item.price
 item.originalPrice=old
 item.price=Math.round(old*(old>=200?2.35:1.5)/5)*5
}
const owned=item=>item.price===0||kit.owned.includes(item.name)
const balance=()=>expeditionBalance()-(trips.estate?.spent||0)+(career?250:120)+catches.reduce((sum,c)=>sum+(c.coins||0),0)-Object.values(catalog).flat().filter(owned).reduce((sum,item)=>sum+(kit.paid?.[item.name]??item.originalPrice),0)
const castDistance=()=>state==='charge'?dist:min(farWater(yaw),clamp((feet+1.625)/Math.tan(Math.max(.01,-pitch)),8,equipped('Rods').range))
const flightTime=()=>1.1-.5*power
function refreshKit(){
 wallet.textContent=currency(balance())
 const selectedBait=equipped('Bait')
 bait.textContent=selectedBait.name+(selectedBait.live?' x'+kit.live[selectedBait.live]:'')+' / Net'
 rod.children.forEach((m,i)=>{if(i)m.material.color.setHex(i%4===1?equipped('Reels').color:equipped('Rods').color)})
}
function selectItem(category,i){
 const item=catalog[category][i]
 if(item.live&&!kit.live[item.live])return
 if(!owned(item)){
  if(balance()<item.price||requiredLevel(item))return
  kit.paid??={};kit.paid[item.name]=item.price;kit.owned.push(item.name)
 }
 kit.selected[category]=i
 localStorage.setItem(slotKey('fh27-kit'),JSON.stringify(kit))
 refreshKit();applyStyle()
}
function openShop(category='Rods',receipt){
 shop.classList.remove('atlas','trip')
 if(state!=='ready'||logbook.open)return
 stopStick()

 for(const k in keys)keys[k]=false
 shop.replaceChildren()
 function el(parent,type,text,cls=''){
  const n=document.createElement(type);n.textContent=text;n.className=cls;parent.append(n);return n
 }
 el(shop,'span',currency(balance()),'balance')
 el(shop,'h2',atStore()?'Gippsland Bait & Tackle':'Tackle shop')
 el(shop,'p',priceMode+' · '+Object.keys(catalog).map(k=>equipped(k).name).join(' · '))
 const tabs=el(shop,'div','','tabs')
 for(const k of Object.keys(catalog)){
  el(tabs,'button',k,k===category?'':'plain').onclick=()=>openShop(k)
 }
 for(const tab of ['Workshop','Outfits'])el(tabs,'button',tab,category===tab?'':'plain').onclick=()=>openShop(tab)
 if(['Workshop','Outfits'].includes(category))customShop(category,el)
 clerkGreeting('tackle',receipt)
 if(category==='Rig'){
  const setting=inCoast?'offshoreDepth':'depth'
  const control=el(shop,'label','Fishing depth · '+(equipped('Rig').bottom?'Bottom rig overrides depth':trips[setting]?trips[setting]+' m':'Automatic'))
  const slider=el(control,'input','')
  slider.type='range';slider.min=0;slider.max=inCoast?oceanLimits.depth:10;slider.step=inCoast?1:.25;slider.value=trips[setting]??0
  slider.disabled=!!equipped('Rig').bottom
  slider.oninput=()=>{trips[setting]=Number(slider.value);control.firstChild.textContent='Fishing depth · '+(trips[setting]?trips[setting]+' m':'Automatic')}
  slider.onchange=saveTrip
 }
 if(category==='Bait')livewellMenu(el)
 if(catalog[category]?.length>12){
  const search=el(shop,"input","")
  search.type="search";search.style.cssText="width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid #496764;background:#183537;color:white;font:inherit";search.onkeydown=e=>e.stopPropagation();search.placeholder=category==="Bait"?"Find bait or species":"Find rod or offshore"
  search.oninput=()=>shop.querySelectorAll(".item.product").forEach(row=>row.style.display=row.textContent.toLowerCase().includes(search.value.trim().toLowerCase())?"":"none")
 }
 catalog[category]?.forEach((item,i)=>{
  if(item.live)return
  const row=el(shop,'div','','item'),info=el(row,'div',item.name)
  itemPicture(row,category,i,item);el(info,'p',item.desc+' · '+currency(item.price))
  const current=kit.selected[category]===i,short=item.price-balance()
  const action=el(row,'button',current?'Equipped':owned(item)?'Equip':short>0?'Need '+currency(short)+' more':'Buy · '+currency(item.price),current?'active':'')
  const level=requiredLevel(item)
  if(level){action.textContent='Level '+level;action.disabled=true;return}
  action.disabled=current||(!owned(item)&&short>0)
  action.onclick=()=>{
   const buying=!owned(item)
   selectItem(category,i)
   openShop(category,item.name+(buying?' purchased and equipped.':' equipped.'))
  }
 })
 const bottom=el(shop,'div','','bottom')
 el(bottom,'p','Earn rewards by landing fish. All purchases equip immediately and are reusable.')
 el(bottom,'button','Done').onclick=()=>shop.close()
 if(!shop.open)shop.showModal()
 shop.scrollTop=0
}
refreshKit()
tackle.onclick=()=>openShop()
bait.onclick=()=>openShop('Bait')

function interactNearby(){
 if(diving){toggleDive();return}
 if(state!=='ready')return
 if(ride){
  if(ride.airborne){messageField('Land before parking');return}
  if(inCoast)visitBeach(null);else leaveRide()
  return
 }
 for(const button of [boardRide,campUse,talkBtn,nearAction]){
  if(!button.hidden&&!button.disabled){button.click();return}
 }
 if(inCoast){if(!coastAction.hidden)coastAction.click();return}
 if(clerkHere())talkToClerk()
 else if(dealerAt())openOutdoors()
 else if(atStore())openShop()
}
onkeydown=e=>{
 if(logbook.open||shop.open||e.target===quality)return
 const k=e.code
 if(k==='KeyE'){if(!e.repeat)interactNearby();return}
 if(k==='Space'||k==='KeyC'){
  e.preventDefault()
  if(e.repeat)return
  if(k==='Space'&&state==='ready'&&!ride){jumpPlayer();return}
  if(k==='Space'&&ride?.v.motor){bikeAction();return}
  keys[k]=true;press();return
 }
 if(inCoast&&['KeyG','KeyM','KeyP','KeyB'].includes(k)){if(!e.repeat)worldsMenu();return}
 const commands={KeyN:throwBaitNet,KeyJ:jumpPlayer,KeyL:toggleLamp,KeyI:backpack,Escape:mainMenu,
  KeyQ:()=>{if(fieldMode==='hunt')setScope(!scopeOn)},KeyG:openOutdoors,KeyB:toggleBed,
  KeyP:openTrip,KeyH:toggleRod,KeyM:showMap,KeyU:toggleDive,
  KeyF:()=>state==='wait'&&!windingIn?slowReel():retrieveCast(),KeyV:toggleView,KeyT:openShop,KeyR:centre}
 if(commands[k]){if(!e.repeat)commands[k]();return}
 keys[k]=true
}
onkeyup=e=>{
 const held=keys[e.code];keys[e.code]=false
 if(held&&(e.code==='Space'||e.code==='KeyC'))release()
}
onblur=()=>{stopStick();fishingPointer=null;pointers.clear();if(state==="charge")reset();else release();for(let k in keys)keys[k]=false}

const canvas=renderer.domElement,pointers=new Map()
let targetYaw=0,targetPitch=-.13,fov=66,follow=false
const activeLine=()=>['cast','wait','bite','fight','net','scoop'].includes(state)
function pan(dx,dy){
 follow=false
 targetYaw+=dx
 targetPitch=clamp(targetPitch+dy,-1.12,.85)
}
function zoomBy(d){if(scopeOn)return;fov=clamp(fov+d,fieldMode&&trips.kit.includes('Field glasses')?17:32,78)}
function centre(){
 if(diving)setDive(false)
 follow=activeLine()
 if(inCoast){
  const aim=follow?angle:ride?.heading??0
  targetYaw=yaw+Math.atan2(sin(aim-yaw),cos(aim-yaw))
  targetPitch=-.16;fov=66;return
 }
 const l=lakeFor(x,z)
 const aim=mainDeck(x,z)?0:l===stream?Math.atan2(0,z-creekZ(x)):Math.atan2(l.cx-x,z-l.cz)
 targetYaw=follow?angle:yaw+Math.atan2(sin(aim-yaw),cos(aim-yaw));targetPitch=-.13;fov=66
}
homeCam.onclick=centre
plusCam.onclick=()=>zoomBy(-7)
minusCam.onclick=()=>zoomBy(7)

const desktop=matchMedia('(any-pointer:fine)')
let fishingPointer=null
window.addEventListener('wheel',e=>{
 if((logbook.open||shop.open)||e.composedPath().includes(weather)||!e.deltaY)return
 e.preventDefault()
 if(state==='fight'&&!e.shiftKey){
  drag.value=clamp(Number(drag.value)-Math.sign(e.deltaY),1,10)
 }else zoomBy(Math.sign(e.deltaY)*4)
},{passive:false})
canvas.oncontextmenu=e=>e.preventDefault()

const span=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 if(e.pointerType==='mouse'){
  if(e.button===0){
   if(!['ready','cast','wait','bite','fight','net'].includes(state))return
   fishingPointer=e.pointerId
   if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
   press()
   return
  }
  if(e.button!==2)return
 }
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
}
function endPointer(e){
 pointers.delete(e.pointerId)
 if(fishingPointer!==e.pointerId)return
 fishingPointer=null
 if(e.type!=='pointerup'&&state==='charge')reset()
 else release()
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=endPointer
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId)
 if(!prev)return
 const pinch=pointers.size===2?span():0
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pinch)zoomBy((pinch-span())*.15)
 else pan((e.clientX-prev.x)*fov*.00005,(prev.y-e.clientY)*fov*.00005)
}

function cameraStep(dt){
 if(swimPoint)follow=false
 if(state==='charge'){targetYaw=yaw;targetPitch=pitch;fov=cam.fov;return}
 const key=k=>Number(!!keys[k])
 const dx=key('ArrowRight')-key('ArrowLeft'),dy=key('ArrowUp')-key('ArrowDown')
 if(dx||dy)pan(dx*dt,dy*dt)
 zoomBy((key('Minus')-key('Equal'))*35*dt)
 if(follow&&activeLine()){
 targetYaw=yaw+Math.atan2(sin(angle-yaw),cos(angle-yaw))
 targetPitch=-Math.atan2(1.95,dist)
 }
 const blend=1-Math.exp(-14*dt)
 yaw+=(targetYaw-yaw)*blend;pitch+=(targetPitch-pitch)*blend
 cam.fov+=(fov+(state==="fight"?battle.surge*6:0)-cam.fov)*blend;cam.updateProjectionMatrix()
 const scale=Math.tan(cam.fov*PI/360)/Math.tan(66*PI/360)
 rod.scale.set(scale,scale,1)
 zoomLevel.textContent=(1/scale).toFixed(1)+'×'
 homeCam.textContent=activeLine()?'Track':'Reset'
}
book.onclick=()=>openJournal(catches.length-1)
photo.onclick=()=>{let a=document.createElement('a');a.href=canvas.toDataURL();a.download=hook.name+'-'+cm+'cm.png';a.click()}
function land(){

 change('caught')
 record=!catches.some(c=>c.name===hook.name&&c.kg>=kg)
 const discovery=!catches.some(c=>c.name===hook.name)
 const caughtWater=inCoast?'Breakwater Beach':lakeFor(feeding.school.sx,feeding.school.sz).name
 const circuit=career&&lakes.some(l=>l.name===caughtWater)&&!catches.some(c=>c.water===caughtWater||c.circuit)&&new Set(catches.map(c=>c.water).filter(name=>lakes.some(l=>l.name===name))).size===2
 const bonus=career?(catches.length===0?100:discovery?50:0):0
 payout=(circuit?150:0)+15+Math.round(kg*12)+(record?10:0)+bonus
 advanceJob(hook.name,caughtWater,cm)
 const honours=rewardCatch(caughtWater)
 pendingPhoto=Date.now()+'-'+Math.floor(R()*1e7)
 catches.push({...honours,water:caughtWater,circuit,fightSeconds:Math.round(t-fightAt),hookType:equipped("Hooks").name,rig:equipped('Rig').name,line:equipped('Line').name,rarity:rarityOf(cm,profile),photoId:pendingPhoto,coins:payout,rod:equipped("Rods").name,reel:equipped("Reels").name,name:hook.name,cm,kg,bait:equipped('Bait').name,location:spotName(),date:new Date().toLocaleDateString()+' · '+clock.textContent})
 if(trips.event){
  const e=trips.event
  e.scores[0]=scoreCatch(e.scores[0],catches.at(-1),e.type)
 }
 localStorage.setItem(slotKey('fh27'),JSON.stringify(catches))
 if(trips.estate?.wall)buildHome()
 refreshKit();saveTrip();fx('land')
}
let last=performance.now()
sellBtn.onclick=sellCatch
scopeBtn.onclick=()=>setScope(!scopeOn)
worldsBtn.onclick=mainMenu
coastAction.onclick=()=>ride?visitBeach(null):worldsMenu()
// A fish chooses a burst, then coasts. The clutch can pay out line even while cranking.
let battle=null
function beginBattle(){
 battle={surge:0,spray:0,bearing:angle,side:R()<.5?-1:1,mode:'',time:0,duration:0,lastPush:false,
  pull:0,lateral:0,slip:0,depth:baitDepth(bob.position.x,bob.position.z),
  overload:0,loose:0,shake:0,phase:R()*PI*2,heading:chaseDirection,spoolAngle:0}
}
function chooseBurst(b){
 const first=!b.mode,close=dist<netRange+2.2
 if(!first&&close&&!b.lastPush&&energy>.23){
  b.mode='Last run';b.lastPush=true
 }else if(!first&&b.mode!=='Resting')b.mode='Resting'
 else{
  const r=R()
  b.mode=first?'Running':r<.16*profile.speed?'Turning':r<.55?'Diving':r<.78?'Head shakes':'Running'
 }
 if(!diving&&(first&&kg>=2||b.mode==='Last run'||b.mode==='Turning'&&energy>.24)){
  b.jump=t;puff(bob.position,0xd2faff,9,true)
 }
 b.time=0
 b.duration=b.mode==='Resting'?1.15+R()*.9+1-energy:
  b.mode==='Head shakes'?.8+R()*.36:(1.35+R()*.78)*clamp(3.4/profile.period,.77,1.26)
 if(b.mode!=='Resting'&&R()<.74)b.side*=-1
}
function battleStep(dt){
 const b=battle,d=Number(drag.value)/10,strength=equipped('Line').strength
 const size=clamp(.84+Math.sqrt(kg)*.16,.92,1.46)
 if(b.time>=b.duration)chooseBurst(b)
 b.time+=dt
 const resting=b.mode==='Resting',turn=b.mode==='Turning',dive=b.mode==='Diving'
 const burst=sin(PI*min(1,b.time/b.duration))
 b.phase+=dt*(12+profile.period*2)
 b.shake=sin(b.phase)*burst*energy*(b.mode==='Head shakes'?1:.13)
 const rush=b.mode==='Running'||b.mode==='Last run'
 b.surge=resting?0:burst*energy*(rush?1:dive?.8:.5)
 if(b.surge>.55&&!dive&&t>b.spray&&!diving){
  b.spray=t+.16;puff(bob.position,0xe2faff,5,true)
 }
 const effort=resting?.13:(.48+.87*burst)*(turn?.68:b.mode==='Last run'?1.22:1)
 b.pull+=(effort*profile.pull*size*energy-b.pull)*(1-Math.exp(-dt*5))
 const here=landingPoint(angle,dist)
 const timber=!inCoast&&schools.some(s=>Math.hypot(here.x-s.sx-1.72,here.z-s.sz+.95)<.95)
 const steer=clamp(Math.atan2(sin(yaw-angle),cos(yaw-angle)),-.6,.6)
 const sideSpeed=b.side*(turn?2.65:.82)*profile.speed*b.pull+steer*(timber?4:1.2)*tension
 b.lateral+=(sideSpeed-b.lateral)*(1-Math.exp(-dt*4))
 const next=clamp(angle+(b.lateral+b.shake*1.45)*dt/max(3,dist),b.bearing-.43,b.bearing+.43)
 // Leave a continuous path back to the net, especially on the narrow creek.
 let clear=true
 for(let r=dist;r>netRange;r-=.65)if(!openWater(next,r)){clear=false;break}
 if(clear&&openWater(next,netRange)){angle=next}
 else{b.side*=-1;b.lateral=0}
 const depth=max(.16,depthAt(here.x,here.z)-.25)
 const aimDepth=min(depth,.19+energy*profile.depth*(dive?2.35:resting?.23:.58))
 b.depth=clamp(b.depth+(aimDepth-b.depth)*(1-Math.exp(-dt*1.7)),.14,depth)
 const blank=equipped('Rods'),bluewater=inCoast&&blank.offshore
 const load=max(0,b.pull+.28*b.shake)*blank.flex/strength
 const dragLimit=.16+d*.97
 const fishLoad=load*(dive?1.12:1)
 const payout=max(0,b.pull*(turn?.52:1)-d*1.12)*(2.55+2.35*b.surge)
 const wind=reel?(1.65+3.3*d)*(bluewater&&blank.range===60?1.2:1)*equipped('Reels').speed*clamp(1-.55*b.pull-.18*b.surge,.14,1):0
 const speed=payout-wind*.83
 const before=dist
 dist=clamp(dist+dt*speed,netRange,max(netRange,farWater(angle)))
 b.slip=dt?max(0,(dist-before)/dt):0
 b.spoolAngle+=b.slip*dt*18
 const target=min(fishLoad*.74,dragLimit)+.18*fishLoad*d
 // Line stretch absorbs the first shock. Continued winding against the drag loads the rod.
 tension=clamp(tension+dt*((target-tension)*2.25+(reel?.6+d*.71:0)+.75*b.shake),0,1)
 // Brief spikes load the rod. Releasing the reel lets the drag pay out.
 if(!reel&&tension>.9)tension=max(.9,tension-dt*.85)
 b.overload=tension>=.995&&reel?b.overload+dt:max(0,b.overload-2*dt)
 wear=(timber?4:0)+max(0,tension-.75)*7
 condition=max(0,condition-dt*wear/strength)
 const fatigue=(.023+.086*tension+.043*b.pull)/size
 energy=clamp(energy+dt*(resting&&tension<.18?.044:-fatigue),.035,1)
 b.loose=tension<.1&&!reel?b.loose+dt:max(0,b.loose-dt*2)
 const course=Math.atan2(-sin(angle)*speed-cos(angle)*b.lateral,cos(angle)*speed-sin(angle)*b.lateral)
 if(Math.abs(speed)+Math.abs(b.lateral)>.18)b.heading+=Math.atan2(sin(course-b.heading),cos(course-b.heading))*(1-Math.exp(-dt*4))
 const cue=b.overload>0?'Release now!':tension>.79?'Ease off!':b.loose>.48?'Slack! Reel now':timber?'Timber · Steer away':
  b.slip>.24?(b.mode==='Last run'?'LAST RUN':'RUN')+' +'+b.slip.toFixed(1)+' m/s':resting?'Tiring · Reel in':b.mode
 const text=cue+' · '+dist.toFixed(1)+' m · '+Math.round(tension*100)+'% tension'
 stamina.value=energy;bar.hidden=false;bar.value=tension
 bar.style.accentColor=tension>.75?'#ff6345':tension<.15?'#ffce68':'#76e4b8'
 if(b.overload>=.68+.16*strength+(bluewater?.55:0)||condition<=0)reset(condition<=0?'Line worn through · Avoid timber':'Line snapped · Ease off during runs')
 else if(b.loose>equipped("Hooks").hold)reset('Fish shook the hook · Keep the line tight')
 else if(dist<=netRange+.001){
  if(energy>.25&&!b.lastPush){b.duration=0;dist=netRange+.08}
  else if(b.mode!=='Last run'||b.time>=b.duration){dist=netRange;follow=true;change('net')}
 }
 return state==='ready'?notice:text
}

// Cap touch rendering without dropping simulation time or accumulating RAF drift.
let nextTabletFrame=0
function tabletFrame(now){
 if(now<nextTabletFrame-1.5){requestAnimationFrame(tabletFrame);return}
 nextTabletFrame=(nextTabletFrame&&now-nextTabletFrame<16?nextTabletFrame:now)+1000/30
 frame(now)
}
function frame(now){
 worldsBtn.disabled=state!=='ready'
 requestAnimationFrame(tabletRender?tabletFrame:frame)
 const elapsed=now-last
 let dt=clamp(elapsed/1000,0,.08);last=now;pollPad(dt);if((logbook.open||shop.open))return
 if(tabletRender)adaptTablet(elapsed)
 updateContest(dt);updateAnglers(dt);updateWaypoint();moveEffects(dt);campGlow()
 t+=dt;let age=t-start
 let hr=(7+t/300)%24,phase=(hr-6)*PI/12,day=clamp(.55+sin(phase)*2,.09,1)
 clock.textContent=String(Math.floor(hr)).padStart(2,'0')+':'+String(Math.floor(hr%1*60)).padStart(2,'0')
 uniforms.time.value=t;uniforms.day.value=day
 let L=uniforms.light.value.set(cos(phase),sin(phase)*.79,-sin(phase)*.61).normalize()
 sun.position.copy(L).multiplyScalar(L.y<0?-85:85)
 sun.intensity=L.y<0?.36*T.MathUtils.smoothstep(-L.y,0,.36):3.15*T.MathUtils.smoothstep(L.y,0,.37)
 const elevation=clamp(L.y*2,0,1)
 sun.color.set(L.y<0?0xa2bcff:0xffb576).lerp(new T.Color(0xfff4df),elevation)
 const twilight=1-T.MathUtils.smoothstep(Math.abs(L.y),0,.26)
 ambient.color.set(0xa1c6f5).lerp(new T.Color(0xe0f0ff),elevation)
 ambient.groundColor.set(0xb58863).lerp(new T.Color(0x9f956e),elevation)
 ambient.intensity=1.49*day+.23+.22*twilight;scene.fog.color.set(0xffdeb1).lerp(new T.Color(0xc4dfe6),elevation).multiplyScalar(day)
 updateWeather(hr,day,dt)

 if(state==='caught')follow=false
 cameraStep(dt);updateCompass()
 const ox=x,oz=z
 movePlayer(dt)
 if(!swimPoint)stats[ride?.v.kind||'walk']+=Math.hypot(x-ox,z-oz)
 if(activeLine())stats.fishing+=dt
 walkCoast()
 if(inCoast)positionSchools()
 if(state==='wait'&&!windingIn&&autoReturn&&t-castAt>18&&!localFish().some(f=>f.mode==='chase'))slowReel()
 if(state==='wait'&&windingIn){
  dist-=dt*equipped('Reels').speed*1.08
  attract=.83+.17*sin(t*4)
  castSchool=nearby(lurePoint())
  if(dist<=netRange-.65)retrieveCast()
 }else attract=max(0,attract-dt*.74)
 if(!inCoast)movePrey(dt)
 feed(dt,hr);age=t-start
 placeCamera()
 parkedPrompt();campPrompt();aimLamp(inCoast?coast.scene:scene,cam)
 sky.position.copy(cam.position)
 if(!inCoast){updateFields();updateAnimals(dt);wildlife.surface(dt);updateDeer(dt)}
 sun.target.position.set(x,feet,z);sun.position.add(sun.target.position)
 updateAir(day)
 rain.position.y=feet
 diveBtn.disabled=inCoast?state!=='ready':state==='ready'&&radiusAt(x,z)>1.45
 let msg=t<until?notice:movementHint(),label='Hold to cast'
 if(state==='netting'){msg=updateBaitNet(age);label='Netting'}
 castGauge.hidden=state!=='charge'
 bar.hidden=true;bar.style.accentColor='#ffce68'
 if(state==='charge'){power=clamp((age-.18)/1.25,0,1);powerDisplay();msg='Release in the green band';label='Release'}
 if(state==='cast'){msg='Casting…';label='Reel in';if(age>=flightTime())change('wait')}
 else if(state==='wait'){msg=(castSchool?'Fish nearby · ':'Watch the float · ')+Math.round(dist)+' m';label=windingIn?'Pause':'Reel slowly';if(windingIn)msg='Slow retrieve · '+dist.toFixed(1)+' m';if(localFish().some(f=>f.mode==='chase'&&f.position.distanceTo(bob.position)<1.6))msg='Fish following · Get ready';if(nibble>t&&nibble!==1)msg='Light taps · Wait for the float to sink'}
 else if(state==='bite'){msg=desktop.matches?'Bite! Left-click to strike':'Bite! Strike now';label='Strike!';if(age>equipped("Hooks").strike)reset('Missed it! Cast again')}
 else if(state==='fight'){
 msg=battleStep(dt);label='Reel'
 }
 else if(state==='net'){
 msg='In reach · Click or press Space to scoop';label='Net fish'
 }else if(state==='scoop'){
 msg='Lifting the net…';label='Landing'
 if(age>.75)land()
 }
 if(state==='retrieve'){
  msg='Reeling in · '+max(0,Math.ceil(dist*(1-age/returnDuration)))+' m';label='Returning…'
  if(age>=returnDuration)reset('Line in · Ready to cast')
 }
 retrieve.hidden=!(state==='wait'&&windingIn)&&!['charge','bite','fight','net','scoop'].includes(state)
 retrieve.textContent=state==='charge'?'Cancel':state==='wait'?'Finish · F':'Reel in · F'
 let caught=state==='caught',out=activeLine()||state==='retrieve'
 if(caught){
 msg=hook.name+' · '+(cm>=100?(cm/100).toFixed(2)+' m':cm+' cm')+' · '+kg+' kg'+(record?' · Personal best!':'')+' · '+rarityOf(cm,profile)+' · +'+currency(payout)+(catches.at(-1)?.circuit?' · Three lakes complete!':'');if(catches.at(-1)?.award)msg+=' · '+catches.at(-1).award;if(trips.job?.completedAt===catches.length)msg+=' · Job complete';label='Release';bar.hidden=true
 cam.updateMatrixWorld();hook.visible=true
 const fraction=.25+.62*Math.pow(min(1,cm/245),.62)
 const distance=1.65
 const width=2*distance*Math.tan(cam.fov*PI/360)*min(cam.aspect,1.72)
 hook.scale.setScalar(100*width*fraction/hook.userData.spanCm)
 hook.position.set(0,-.02,-distance).applyMatrix4(cam.matrixWorld)
 hook.quaternion.copy(cam.quaternion);hook.rotateY(.2*sin(t*2))
 }
 sellBtn.hidden=!marketValue()
 if(!sellBtn.hidden)sellBtn.textContent='Sell +'+currency(marketValue())
 fightInfo.hidden=state!=='fight';photo.hidden=!caught;dragBox.hidden=state!=='fight';tackle.hidden=bait.hidden=state!=='ready';book.disabled=state!=='ready'&&!caught
 stowBtn.hidden=state!=='ready';stowBtn.textContent=stowed?'Equip rod':'Stow'
 act.hidden=stowed||state==='netting';bait.hidden=stowed||state!=='ready';if(fieldMode||ride)tackle.hidden=bait.hidden=true
 if(ride?.v.kind==='boat'&&!stowed&&state==='ready')bait.hidden=false
 if(!inCoast&&stowed&&t>=until&&radiusAt(x,z)<1.23&&!atStore())msg='Exploring · Equip rod to fish'
 updateTrip(dt)
 dragValue.textContent=drag.value+'/10';hint.textContent=msg;act.textContent=label;if(!inCoast)updateOutdoors();updateClerks()
 updateHome(dt);contextAction()
 if(swimPoint){act.hidden=tackle.hidden=bait.hidden=stowBtn.hidden=outdoors.hidden=fieldButton.hidden=true}
 rod.visible=!caught&&state!=='netting';bob.visible=line.visible=out;ring.visible=out&&state!=='cast'
 let lift=windingIn?.04*sin(5*t):state==='charge'?power*.22:state==='cast'?power*.22*max(0,1-age*4):0
 const fighting=state==='fight'
 if(fighting)lift+=.098*battle.shake-.078*battle.pull+.018*battle.surge*sin(t*35)
 const pullBack=state==='charge'?power:state==='cast'?power*max(0,1-age*4):0
 lift+=pullBack*.76
 let tip=new V(third?.22:.39,-.24+pullBack*.19,third?-.24+pullBack*.19:-.35)
 rod.children.forEach((m,i)=>{
 let a=.325+lift-tension*i*.021+.009*sin(t*2)
 const bend=fighting?clamp(sin(angle-yaw)*tension*.11+battle.shake*.033,-.055,.055):0
 let step=new V(.008+bend*i/14,.166*sin(a),-.166*cos(a))
 m.quaternion.setFromUnitVectors(new V(0,1,0),step.clone().normalize())
 m.position.copy(tip).addScaledVector(step,.5);tip.add(step)
 })
 animateReel(dt);rod.position.copy(eyes.position);rod.quaternion.copy(eyes.quaternion);rod.updateWorldMatrix(true,false);tip.applyMatrix4(rod.matrixWorld)
 showWaterSigns()
 tag.hidden=!out
 if(out){
 let u=state==='cast'?min(1,age/flightTime()):1
 let a=angle
 if(!openWater(a,dist))a=angle
 bob.position.copy(state==='wait'?lurePoint():landingPoint(a,dist))
 if(state==='retrieve'){
   const v=clamp(age/returnDuration,0,1)
   bob.position.copy(returnFrom).lerp(tip,v)
   bob.position.y=T.MathUtils.lerp(returnFrom.y,tip.y-.77*rod.scale.y,v**5)
  }else if(state==='cast')bob.position.copy(trajectory(castTip,bob.position,u))
 else bob.position.y+=.025*sin(t*4)-(state==='wait'&&nibble>t?.125*Math.max(0,sin((nibble-t)*11)):0)-(state==='bite'?.18:0)
 if(inCoast&&state!=='retrieve')bob.position.y+=swell(bob.position.x,bob.position.z)*(state==='cast'?u:1)
 ring.position.copy(bob.position);ring.position.y=inCoast?surfHeight(bob.position):.014;ring.scale.setScalar(.12+age%1.3);ring.material.opacity=.6*(1-age%1.3/1.3)

 let p=bob.position.clone().project(cam);tag.hidden=state==='retrieve'||p.z>1||Math.abs(p.x)>.98||Math.abs(p.y)>.95;tag.style.left=(p.x+1)*50+'%';tag.style.top=(1-p.y)*50-2+'%';tag.textContent=state==='bite'?'❗':'⌄'
 }
 const hanging=!stowed&&(state==='ready'||state==='charge')
 if(hanging){
  hanger.position.copy(tip).add(new V(.045*sin(t*2.3),-.77*rod.scale.y,.035*cos(t*2)))
  hanger.scale.setScalar(rod.scale.y)
 }
 tip.copy(threadRod(tip))
 if(!caught&&!stowed)drawStrand(tip,hanging?hanger.position:bob.position,hanging?0:state==='fight'?.32*(1-tension)**2:.15)
 hanger.visible=false
 net.visible=false;if(state==='net'||state==='scoop')hook.visible=false
 if(state==='net'||state==='scoop'){tag.hidden=true;line.visible=bob.visible=false}
 drawBreach()
 if(fighting&&battle.jump!=null&&hook.visible)drawStrand(tip,hook.position,.04)
 if(inCoast){
  drawNet()
  rod.visible=guides.visible=reelRig.visible=!stowed&&!caught&&!net.visible&&state!=='netting'
  hanger.visible=hanging;line.visible=!net.visible&&!stowed&&(out||hanging)
  bob.visible=out&&!net.visible;ring.visible=bob.visible&&state!=='cast'
  renderCoast(dt,day)
  if(caught&&pendingPhoto){saveCatchPhoto(pendingPhoto);pendingPhoto=null}
  return
 }
 if(diving&&['net','scoop','caught','retrieve'].includes(state))setDive(false)
 if(diving&&['ready','wait','bite','fight'].includes(state)){
  landing.hidden=true;tag.hidden=true
  if(state==='ready')hint.textContent=fish[localSchool().index].name+' · B for lakebed'
  renderDepth(day);return
 }
 uniforms.floatPoint.value.set(bob.position.x,bob.position.z,out?1:0)
 const refreshWater=radiusAt(x,z)<5&&reflectionDue()
 lakeBed.visible=false;rain.visible=false;guides.visible=reelRig.visible=false;surface.visible=false;water.visible=rod.visible=bob.visible=line.visible=ring.visible=false
 if(caught)hook.visible=false
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=shadowDirty||t-lastShadow>shadowInterval
 if(renderer.shadowMap.needsUpdate){lastShadow=t;shadowDirty=false}
 if(refreshWater){
  reflection.copy(cam,false);reflection.position.y*=-1;reflection.rotation.set(-cam.rotation.x,-yaw,0,'YXZ')
  reflectedAt=t
  renderer.setRenderTarget(rt);renderer.render(scene,reflection);renderer.setRenderTarget(null)}
 lakeBed.visible=true;surface.visible=!caught;water.visible=true;rod.visible=!caught&&state!=='netting';hanger.visible=hanging;line.visible=out||hanging;bob.visible=out;ring.visible=out&&state!=='cast';if(caught)hook.visible=true
 drawNet();if(net.visible)rod.visible=line.visible=bob.visible=ring.visible=false;rain.visible=rainAmount>.04&&!houseInside(x,z)&&!inTent(x,z);if(stowed)rod.visible=line.visible=hanger.visible=false;guides.visible=reelRig.visible=rod.visible;renderer.render(scene,cam)
 if(caught&&pendingPhoto){saveCatchPhoto(pendingPhoto);pendingPhoto=null}
}
requestAnimationFrame(tabletRender?tabletFrame:frame)

const fill=new T.PointLight(0xffefda,1.65,3)
fill.position.set(-.45,.57,-.85);cam.add(fill)
registerSeaFish()
for(const [i,f] of fish.entries()){
 const body=f.children[0]

 refineFish(f,i)
 const bounds=new T.Box3().setFromObject(f,true)
 f.userData.spanCm=100*(bounds.max.x-bounds.min.x)
 const mat=body.material
 mat.roughness=.27;mat.metalness=i===6?.02:.12
 mat.onBeforeCompile=s=>{
 s.uniforms.swimTime=uniforms.time
 s.vertexShader='uniform float swimTime; varying vec3 localFish;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localFish=position; transformed.y+=.055*sin(8.*swimTime-3.*position.x)*smoothstep(.15,.96,position.x);')
 s.fragmentShader='varying vec3 localFish;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 uvF=localFish.xz;
 float gill=abs(uvF.x+.454+2.2*uvF.y*uvF.y);
 diffuseColor.rgb*=1.-.34*exp(-gill*95.)*(1.-smoothstep(.1,.24,abs(uvF.y)));
 diffuseColor.rgb+=vec3(.12,.16,.17)*exp(-abs(uvF.y-.045)*100.);
 float belly=smoothstep(.0,.22,-uvF.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.86,.69),belly*.88);
 diffuseColor.rgb*=1.-.58*smoothstep(.03,.26,uvF.y);
 vec2 tile=uvF*vec2(14.25,22.);
 tile.x+=mod(floor(tile.y),2.)*.5;
 vec2 plate=fract(tile)-.5;
 float scaleF=length(plate);
 float edge=plate.x+1.08*plate.y*plate.y-.42;
 float detail=smoothstep(-.54,-.38,uvF.x)*(1.-smoothstep(.72,.98,uvF.x))*(1.-smoothstep(.28,.9,fwidth(tile.x)));
 if(${i===6?'false':'true'}){
  float nacre=sin(uvF.x*14.+uvF.y*35.+1.4*sin(uvF.x*5.));
  diffuseColor.rgb+=detail*vec3(.018,.052,.085)*nacre;
  diffuseColor.rgb*=1.+detail*(.14*plate.x-.25*exp(-abs(edge)*20.)+.05*sin(floor(tile.y)*83.+floor(tile.x)*34.));
  diffuseColor.rgb+=vec3(.19,.24,.21)*detail*exp(-abs(edge+.086)*31.)*smoothstep(-.2,.21,plate.y);
 }
 diffuseColor.rgb*=1.-.24*exp(-abs(uvF.y+.022+.025*sin(uvF.x*4.))*185.);
 ${i===1?`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.33,.38),.55*exp(-abs(uvF.y)*24.));
 if(fract(sin(dot(floor(tile),vec2(54.,17.)))*2843.)>.67&&uvF.y>-.06&&scaleF<.19)diffuseColor.rgb*=.14;`:i===2?`diffuseColor.rgb*=1.-.74*smoothstep(-.14,.2,uvF.y)*smoothstep(.3,1.,sin(uvF.x*23.+uvF.y*3.));`:i===3?'diffuseColor.rgb*=1.-.48*exp(-abs(uvF.y-.015)*90.);':i===4?'diffuseColor.rgb+=vec3(.24,.12,.0)*(1.-smoothstep(.03,.22,abs(uvF.y)));':i===7?'diffuseColor.rgb+=vec3(.09,.08,.03)*pow(abs(sin(uvF.y*79.)),14.);':i===8?'if(uvF.y>.08&&fract(sin(dot(floor(tile),vec2(47.,21.)))*8613.)>.79&&scaleF<.21)diffuseColor.rgb*=.45;':i===9?'diffuseColor.rgb+=vec3(.09,.16,.19)*exp(-abs(uvF.y)*23.);':i===5?'if(fract(sin(dot(floor(tile),vec2(32.,71.)))*1927.)>.69&&uvF.y>-.05&&scaleF<.27)diffuseColor.rgb=scaleF>.21?vec3(.87,.7,.4):vec3(.23,.046,.014);':''}
 `)
 }
 mat.customProgramCacheKey=()=>String(i)
 if(i!==6)for(const child of f.children.slice(7,10))flexFin(child)
}


// Locomotion, grounded player rig and independent touch input.
let feet=.365,vertical=0,third=false,netRange=4.25,stride=0,pace=0
const eyes=new T.Object3D(),angler=new T.Group()
scene.add(angler)
const limbs=[]
function part(parent,g,c,px,py,pz,w,h,d){
 const o=put(g,c,px,py,pz,w,h,d,parent)
 o.castShadow=true
 return o
}
part(angler,sphere,0x234842,0,1.12,0,.285,.39,.19)
part(angler,sphere,0xc58a60,0,1.59,-.035,.144,.183,.145)
part(angler,sphere,0x473629,0,1.62,.016,.149,.155,.15)
part(angler,trunk,0x96703b,0,1.77,0,.19,.15,.19)
part(angler,sphere,0xc59d56,0,1.707,0,.264,.024,.28)
part(angler,box,0x604f33,0,1.18,.18,.39,.47,.165)
part(angler,box,0x967549,0,1.1,.274,.31,.22,.055)
for(const sign of [-1,1]){
 const leg=new T.Group(),arm=new T.Group()
 angler.add(leg,arm);leg.position.set(.125*sign,.84,0);arm.position.set(.26*sign,1.38,0)
 part(leg,trunk,0x374346,0,-.34,0,.12,.68,.122)
 part(leg,sphere,0x312b26,0,-.75,-.042,.111,.101,.17)
 part(arm,trunk,0x305f54,0,-.145,0,.112,.32,.108)
 part(arm,sphere,0xc58a60,0,-.423,0,.076,.19,.074)
 limbs.push({sign,leg,arm})
}
// Pack webbing, wader reinforcement, hat band and utility hardware.
for(const {leg,arm,sign} of limbs){
 part(leg,sphere,0x4a5444,0,-.39,-.084,.09,.105,.049)
 part(leg,trunk,0x382923,0,-.63,0,.115,.22,.123)
 part(leg,sphere,0x171919,0,-.804,-.045,.115,.037,.18)
 part(arm,trunk,0x193536,0,-.268,0,.12,.046,.119)
 part(arm,sphere,0xb4744e,0,-.564,0,.069,.086,.068)
 part(angler,box,0x342919,sign*.129,1.18,.314,.035,.424,.018)
 part(angler,box,0xc3a375,sign*.129,1.126,.328,.054,.042,.022)
 part(angler,box,0x7c6447,sign*.191,1.234,-.123,.05,.375,.052).rotation.z=sign*.14
 part(angler,sphere,0x192c32,sign*.071,1.61,-.163,.063,.046,.025)
 part(angler,sphere,0xc18b65,sign*.139,1.58,-.029,.031,.054,.024)
}
part(angler,new T.CylinderGeometry(.95,1,1,24),0x492f1b,0,1.739,0,.181,.042,.185)
part(angler,box,0x283134,0,1.608,-.178,.057,.012,.012)
part(angler,new T.CylinderGeometry(.062,.062,.46,16),0x527068,0,1.457,.201,1,1,1).rotation.z=PI/2
// Keep the original outfit slots stable for saved wardrobe selections.
part(angler,sphere,0xb87a55,0,1.565,-.175,.03,.043,.037)
part(angler,sphere,0x8c4e40,0,1.518,-.165,.042,.009,.009)
part(angler,sphere,0x30434a,0,1.388,0,.177,.083,.15)
part(angler,box,0xaba284,0,1.14,-.192,.014,.43,.012)
for(const side of [-1,1]){
 part(angler,sphere,0x52767a,side*.072,1.623,-.186,.045,.012,.006).rotation.z=side*.14
 part(angler,box,0x392e27,side*.138,1.61,-.061,.012,.017,.155)
 part(angler,sphere,0x483024,side*.113,1.651,.028,.043,.077,.099)
 part(angler,box,0x263e3d,side*.117,1.105,-.174,.135,.132,.045)
 part(angler,box,0x617363,side*.117,1.154,-.2,.14,.042,.019)
 part(angler,sphere,0xdab373,side*.117,1.153,-.214,.014,.014,.006)
}
const joy={id:null,x:0,y:0,run:false}
function stopStick(){
 if(joy.id===null)return
 joy.x=joy.y=0;joy.id=null;thumb.style.transform=''
}
function steer(e){
 if(joy.id!==e.pointerId)return
 const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
 const limit=r.width*.32,len=Math.max(limit,Math.hypot(dx,dy))
 joy.x=dx/len;joy.y=-dy/len
 thumb.style.transform='translate('+joy.x*limit+'px,'+(-joy.y*limit)+'px)'
}
stick.onpointerdown=e=>{
 if(joy.id!==null||state!=='ready')return
 joy.id=e.pointerId;if(e.isTrusted)stick.setPointerCapture(e.pointerId);steer(e)
}
stick.onpointermove=steer
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(joy.id===e.pointerId)stopStick()}
runBtn.onclick=()=>{if(ride?.v.motor){ride.mono=!ride.mono;return}joy.run=!joy.run;runBtn.setAttribute('aria-pressed',String(joy.run));runBtn.textContent=joy.run?'Running':'Run'}
function toggleView(){
 if(fieldMode||(ride&&ride.v.kind!=='boat')&&third)return
 if(diving)setDive(false)
 if(state==='charge'||state==='caught')return
 third=!third
 viewBtn.setAttribute('aria-checked',String(third))
}
viewBtn.onclick=toggleView
function movementHint(){
 if(inCoast&&z>12&&!ride)return 'South to the surf · Walk inland to return'
 if(inCoast)return stowed?(ride?'Steer with A / D or the stick · Equip rod to anchor':'Equip rod to fish'):canFish()?'Aim at ripples · Hold to cast':ride?'Aim out to sea':'Move closer and face the surf'
 const parcel=propertyAt(x,z)
 if(parcel&&!fieldMode)return ownsLand(parcel)?'Your hunting land / Equip rifle in backpack':'Private hunting land / '+currency(parcel.price)+' in Career & home'
 if(z>452&&z<478&&Math.abs(x)<110)return ride?'Park and walk down to the surf':'Walk south to Breakwater Beach'
 if(inTent(x,z))return 'Inside tent · Trip to rest until dawn'
 if(padNear(x,z)>=0)return campPads[padNear(x,z)][0]+' · Trip for camping'
 if(radiusAt(x,z)>1.45)return 'Jetty '+Math.round(Math.hypot(x,z))+' m · Camp '+Math.round(Math.hypot(x,z-campZ))+' m · Map for trails'
 if(atStore())return 'Gippsland Bait & Tackle · E to browse'
 const touch=matchMedia('(any-pointer:coarse)').matches
 if(mainDeck(x,z)&&cos(yaw)>.77&&t<18)return touch?'Pull the joystick back to reach the trail':'Hold S to leave the jetty · Shift to run · V for camera'
 if(northTrail(x,z)&&radiusAt(x,z)>1.19)return 'Silver Reach north · Fernwater south'
 if(trail(x,z)&&radiusAt(x,z)>1.19)return 'Gumtree Bend west · Fernwater east'
 if(!canFish())return radiusAt(x,z)>1.19?'Move closer to the water':touch?'Tap Reset to face the lake':'Press R to face the lake'
 return touch?'Drag to look · Hold Cast to fish':'WASD walk · Shift run · V camera · Right-drag to aim'
}
function spotName(){
 const parcel=propertyAt(x,z)
 if(parcel)return parcel.name+(ownsLand(parcel)?' / Owned':' / Private')
 const stop=extraStops.find(([,a,b])=>Math.hypot(x-a,z-b)<11)
 if(stop&&stop[4]!=='secret')return stop[0]
 if(pierAt(x,z))return lakeFor(x,z).name+' jetty'
 const staff=clerkHere()
 if(staff)return staff.role
 if(lakeFor(x,z)===backwater&&radiusAt(x,z)<1.32)return backwater.name
 if(northTrail(x,z)&&radiusAt(x,z)>1.19)return 'North Track'
 if(x< -34&&radiusAt(x,z)<1.45)return lakeFor(x,z).name
 if(lakeFor(x,z)===lakes[2]&&radiusAt(x,z)<1.45)return 'Silver Reach'
 if(atStore())return 'Bait & Tackle'
 if(atCamp())return inTent(x,z)?'Camp tent':'South Camp'
 if(radiusAt(x,z)>1.45)return nearTrack(x,z)?'Reserve trail':bushDensity(x,z)>.25?'Gum forest':'Grasslands'
 if(trail(x,z)&&radiusAt(x,z)>1.19)return 'Fernwater Trail'
 if(x>90)return z<-21?'Fernwater North':z>-11?'Fernwater South':x<158?'Fernwater West':'Fernwater East'
 if(deckAt(x,z))return 'Gumtree Jetty'
 if(Math.abs(x)>Math.abs(z+16)*.77)return x>0?'East Bank':'West Bank'
 return z<-16?'North Point':'South Shore'
}
function walkable(px,pz,driving=false){
 if(inCoast)return Math.abs(px)<110&&pz>=.95&&pz<17
 const r=radiusAt(px,pz)
 if(!driving&&rockRise(px,pz,true)>.09)return false
 if(houseBlocked(px,pz))return false
 const onPier=pierAt(px,pz,.18)||Math.abs(px)<=1.71&&pz>=-2.35&&pz<=6
 if(counterSolid(px,pz)||blockedField(px,pz))return false
 if((!onPier&&r<1.023))return false
 return !obstacles.some(([ox,oz,radius])=>(px-ox)**2+(pz-oz)**2<radius**2)
}
function movePlayer(dt){
 jumpBtn.hidden=!!ride&&!ride.v.motor||diving||state!=='ready'
 jumpBtn.textContent=ride?.v.motor?(ride.airborne?'Trick':'Hop'):'Jump'
 runBtn.textContent=ride?.v.motor?(ride.mono?'Lower':'Mono'):joy.run?'Running':'Run'
 walkUI.hidden=state!=='ready'||diving&&!swimPoint
 viewBtn.disabled=state==='charge'||state==='caught'
 if(walkUI.hidden||shop.open||logbook.open)stopStick()
 const input=k=>keys[k]?1:0
 const f=input('KeyW')-input('KeyS')+joy.y+padY,s=input('KeyD')-input('KeyA')+joy.x+padX
 if(swimPoint){
  const p=swimPoint,d=dt*2.6/max(1,Math.hypot(f,s))
  const a=p.x+d*(sin(yaw)*f*cos(pitch)+cos(yaw)*s),b=p.z+d*(-cos(yaw)*f*cos(pitch)+sin(yaw)*s)
  if(inCoast?Math.abs(a)<oceanLimits.side+48&&b> -oceanLimits.swim&&b< -7:radiusAt(a,b)<.96){
   const h=clamp(p.y+d*f*sin(pitch),.32-depthAt(a,b),-.64)
   stats.swim+=Math.hypot(p.x-a,p.z-b,p.y-h);p.set(a,h,b)
  }
  return
 }
 if(ride){drive(dt,f,s);pace=0;spot.textContent='Gippsland · '+ride.v.name;return}
 const mag=Math.hypot(f,s),speed=(keys.ShiftLeft||keys.ShiftRight||joy.run?(trips.fedUntil>t?8.9:7.6):3.65)
 const step=state==='ready'&&!diving&&mag>.1?dt*speed/max(mag,1):0
 const dx=(sin(yaw)*f+cos(yaw)*s)*step,dz=(-cos(yaw)*f+sin(yaw)*s)*step
 const oldX=x,oldZ=z,n=max(1,Math.ceil(step/.075))
 for(let i=0;i<n;i++){
  if(walkable(x+dx/n,z))x+=dx/n
  if(walkable(x,z+dz/n))z+=dz/n
  vertical-=9.81*dt/n;feet+=vertical*dt/n
  const floor=inCoast?sandHeight(x,z):ground(x,z)
  if(feet<=floor){feet=floor;vertical=0}
 }
 const travelled=Math.hypot(x-oldX,z-oldZ)
 pace=dt?travelled/dt:0;stride+=travelled*3
 spot.textContent='Gippsland · '+spotName()
}
function placeCamera(){
 const swing=sin(stride)*min(1,pace/4)
 const seated=ride?.v.kind==='boat'
 eyes.position.set(x,feet+1.665,z)
 if(seated)eyes.position.set(0,1.39,.14).applyQuaternion(ride.model.quaternion).add(ride.model.position)
 eyes.rotation.set(pitch,-yaw,0,'YXZ');eyes.updateMatrixWorld()
 cam.position.copy(eyes.position);cam.rotation.copy(eyes.rotation)
 angler.visible=third&&!houseInside(x,z)&&!inTent(x,z)&&state!=='caught'
 angler.position.set(x,feet,z);angler.rotation.set(0,-yaw,0)
 if(seated){
  angler.quaternion.copy(ride.model.quaternion)
  angler.position.set(0,-.27,.18).applyQuaternion(angler.quaternion).add(ride.model.position)
 }
 for(const {sign,leg,arm} of limbs){
  leg.visible=!seated;arm.visible=!seated||!stowed
  leg.rotation.x=sign*swing*.68+(Math.abs(vertical)>.3?(sign>0?.81:-.29):0);leg.rotation.z=sign*.045
  arm.rotation.x=stowed?-sign*swing*.56:sign===1?1.6+pitch:1.05+swing*.32;arm.rotation.z=sign*(.11+.04*sin(t*2))
  arm.rotation.x+=state==='charge'?power*.98:state==='cast'?.72*Math.exp(-(t-start)*6):reel?.14*sin(t*12):.037*sin(t*2.4)
 }
 if(angler.visible&&(!ride||seated)){
  const tilt=clamp(pitch-.16,-1.12,.12)
  cam.rotation.set(tilt,-yaw,0,'YXZ')
  const behind=new V(-sin(yaw)*cos(tilt),-sin(tilt),cos(yaw)*cos(tilt))
  let distance=3.65
  for(let d=.4;d<3.65;d+=.15){
   const cx=x+behind.x*d,cz=z+behind.z*d
   if(inCoast?sandHeight(cx,cz)+.3>eyes.position.y+behind.y*d:inTent(cx,cz)||forestCollision(cx,cz)||ground(cx,cz)+.3>eyes.position.y+behind.y*d||obstacles.some(([ox,oz,r,tree])=>tree&&Math.hypot(cx-ox,cz-oz)<r)){distance=max(.45,d-.22);break}
  }
  cam.position.addScaledVector(behind,distance)
  cam.position.x+=cos(yaw)*.82;cam.position.z+=sin(yaw)*.82
  if(distance<.9){angler.visible=false;cam.position.copy(eyes.position);cam.rotation.copy(eyes.rotation)}
 }
 if((ride&&ride.v.kind!=='boat')){
  angler.visible=false
  const tilt=clamp(pitch-.21,-.92,-.09)
  cam.position.set(x-5.8*sin(yaw),feet+2.1-5.8*sin(tilt),z+5.8*cos(yaw))
  cam.position.y=max(cam.position.y,ground(cam.position.x,cam.position.z)+1.3)
  cam.lookAt(x,feet+.98,z)
 }
 cam.updateMatrixWorld()
}
function farWater(a){
 if(inCoast){
  const dx=sin(a),dz=-cos(a),limit=oceanLimits.side+64
  return max(0,min(60,dx>0?(limit-x)/dx:dx<0?(-limit-x)/dx:60,dz>0?(-3-z)/dz:60))
 }
 if(x< -34){
  if(radiusAt(x,z)>1.3)return 0
  let entered=false
  for(let d=.5;d<=120;d+=.25){
   const inside=openWater(a,d)
   if(inside)entered=true
   else if(entered)return d-.32
   else if(d>11)return 0
  }
  return entered?120:0
 }
 const {cx,cz,rx,rz}=lakeFor(x,z)
 const u=sin(a)/rx,v=-cos(a)/rz,px=(x-cx)/rx,pz=(z-cz)/rz
 const A=u*u+v*v,B=px*u+pz*v,C=px*px+pz*pz-.96**2
 return max(0,(-B+Math.sqrt(max(0,B*B-A*C)))/A)
}
function openWater(a,d){
 if(inCoast)return Math.abs(x+sin(a)*d)<oceanLimits.side+65&&z-cos(a)*d< -2.9
 const px=x+sin(a)*d,pz=z-cos(a)*d
 return radiusAt(px,pz)<.985&&!deckAt(px,pz)
}
function landingRange(a){
 if(inCoast)return ride?2.7:cos(a)>.01?(z+3)/cos(a)+1.1:Infinity
 for(let d=1.6;d<10;d+=.15)if(openWater(a,d))return d+1.1
 return 12
}
function canFish(){
 if(inCoast)return (!!ride||z<8)&&castDistance()>=6&&openWater(yaw,castDistance())&&landingRange(yaw)<castDistance()-.4
 if((ride&&ride.v.kind!=='boat')||fieldMode||!deckAt(x,z)&&radiusAt(x,z)>1.19)return false
 const distance=castDistance()
 if(distance<6||!openWater(yaw,distance)||landingRange(yaw)>distance-.4)return false
 for(let d=landingRange(yaw);d<distance;d+=.35)if(!openWater(yaw,d))return false
 return true
}

// Spinning reel mounted to the lower rod blank.
const reelRig=new T.Group(),crank=new T.Group(),rotor=new T.Group(),spool=new T.Group()
scene.add(reelRig);reelRig.add(crank,rotor,spool)
const alloy=new T.MeshStandardMaterial({color:0x839da2,metalness:.48,roughness:.3})
const trim=new T.MeshStandardMaterial({color:0xe1b85a,metalness:.34,roughness:.24})
const graphite=new T.MeshStandardMaterial({color:0x1b303a,metalness:.38,roughness:.38})
const tube=new T.CylinderGeometry(1,1,1,32)
put(box,graphite,0,.064,0,.025,.13,.034,reelRig)
// Turned gearbox profiles, ordered by the existing catalogue slots.
const gearbox=put(sphere,graphite,0,0,0,1,1,1,reelRig)
const housings=[
 [70,78,70,57,41,27,0],[68,74,69,52,36,20,0],[73,81,80,70,42,26,0],
 [63,68,60,43,26,15,0],[73,78,73,51,48,29,0],[78,84,82,79,68,44,0],[76,82,75,64,57,32,0]
].map((radii,i)=>new T.LatheGeometry(radii.map((r,k)=>new T.Vector2(r*.001,(Math.min(k,5)-2)*[.024,.026,.024,.022,.029,.027,.032][i])),28))
gearbox.rotation.x=PI/2
const cap=put(tube,trim,0,0,.073,.039,.008,.039,reelRig)
cap.rotation.x=PI/2
const capBolt=put(new T.CylinderGeometry(1,1,1,6),alloy,0,0,.08,.015,.009,.015,reelRig)
capBolt.rotation.x=PI/2
const bezel=put(tube,graphite,0,0,.084,.008,.004,.008,reelRig)
bezel.rotation.x=PI/2
put(tube,alloy,-.06,0,0,.055,.043,.055,reelRig).rotation.z=PI/2
put(tube,trim,-.085,0,0,.036,.014,.036,reelRig).rotation.z=PI/2
crank.position.x=-.098
put(box,alloy,-.014,.052,0,.022,.125,.018,crank).rotation.z=.25
const knob=put(sphere,new T.MeshStandardMaterial({color:0x443d31}),-.072,.108,0,.047,.023,.023,crank)
put(tube,trim,-.12,.108,0,.017,.009,.017,crank).rotation.z=PI/2
for(const [depth,radius,width,mat] of [[-.064,.079,.043,graphite],[-.087,.078,.01,trim],[-.122,.061,.068,alloy],[-.158,.075,.012,trim],[-.174,.04,.025,graphite]]){
 put(tube,mat,0,0,depth,radius,width,radius,spool).rotation.x=PI/2
}
for(let i=0;i<11;i++)put(tube,i%2?0x88ada1:0xcde4ce,0,0,-.096-i*.0055,.063,.0054,.063,spool).rotation.x=PI/2
const bail=mesh(new T.TorusGeometry(.093,.004,8,30,PI),alloy,rotor)
bail.rotation.x=-PI/2;bail.position.z=-.117
for(let sign of [-1,1])put(box,graphite,sign*.088,0,-.085,.018,.022,.079,rotor)
const vents=new T.InstancedMesh(sphere,new T.MeshStandardMaterial({color:0x10191d,roughness:.62}),12)
spool.add(vents)
for(let i=0;i<12;i++){
 const a=i*PI/6
 dummy.position.set(.079*cos(a),.079*sin(a),-.066)
 dummy.rotation.set(0,0,a);dummy.scale.set(.002,.009,.014);dummy.updateMatrix()
 vents.setMatrixAt(i,dummy.matrix)
}
let reelSlot=-1
function fitReel(i){
 reelSlot=i
 gearbox.geometry=housings[i]
 const depth=gearbox.geometry.parameters.points[5].y
 cap.position.z=depth;capBolt.position.z=depth+.007;bezel.position.z=depth+.012
 cap.scale.x=cap.scale.z=gearbox.geometry.parameters.points[5].x
 const radius=[.94,.98,1,.84,1.035,1.11,1.13][i]
 spool.scale.set(radius,radius,[.95,1,.98,.89,1.06,1.02,1.16][i])
 rotor.scale.copy(spool.scale)
 knob.scale.set(.047,[.023,.019,.028,.018,.024,.04,.034][i],i===5?.039:i%2?.015:.022)
 vents.visible=i!==0&&i!==5
}
let spin=0
function animateReel(dt){
 if(reelSlot!==kit.selected.Reels)fitReel(kit.selected.Reels)
 const winding=windingIn||reel||state==='retrieve'
 spin+=dt*(winding?(windingIn?4:10)*equipped('Reels').speed:0)
 crank.rotation.x=spin;rotor.rotation.z=spin*3.1
 spool.rotation.z=state==='fight'?battle.spoolAngle:0
 spool.position.z=.014*sin(spin*1.5)
 trim.color.set(styleKit.Reel===2?0x151515:styleKit.Reel===1?0xff6235:equipped('Reels').color)
 const anchor=rod.children[third?1:3]
 reelRig.position.copy(anchor.position);reelRig.position.y-=.124
 reelRig.position.multiply(rod.scale).applyQuaternion(eyes.quaternion).add(eyes.position)
 reelRig.quaternion.copy(eyes.quaternion);reelRig.rotateX(.325)
 reelRig.scale.setScalar(rod.scale.y*.83)
 for(const {arm,sign} of limbs){
  const [,forearm,,hand]=arm.children
  if(!third||stowed){
   forearm.position.set(0,-.423,0);forearm.quaternion.identity();forearm.scale.y=.19
   hand.position.set(0,-.564,0);continue
  }
  // Solve the two arm segments from the moving grip and crank.
  const end=sign<0?crank.localToWorld(new V(-.106,.108,0)):reelRig.localToWorld(new V(0,.124,.065))
  angler.worldToLocal(end).sub(arm.position)
  const bend=new V(sign*.48,-1,.14).projectOnPlane(end).normalize()
  const elbow=end.clone().multiplyScalar(.5).addScaledVector(bend,Math.sqrt(max(.002,.31**2-end.lengthSq()*.25)))
  arm.quaternion.setFromUnitVectors(new V(0,-1,0),elbow.normalize())
  end.applyQuaternion(arm.quaternion.clone().invert())
  const joint=new V(0,-.29,0)
  forearm.position.lerpVectors(joint,end,.5);forearm.scale.y=joint.distanceTo(end)*.56
  forearm.quaternion.setFromUnitVectors(new V(0,1,0),end.clone().sub(joint).normalize())
  hand.position.copy(end)
 }
}

// Local procedural material maps. No texture downloads needed.
function grainMap(kind){
 const tile=document.createElement('canvas');tile.width=tile.height=1024
 const ctx=tile.getContext('2d');ctx.scale(4,4)
 ctx.fillStyle='#e5e5e5';ctx.fillRect(0,0,256,256)
 for(let i=0;i<19000;i++){
  const a=R()*256,b=R()*256,l=R()
  ctx.fillStyle=R()<.45?'rgba(70,70,70,.32)':'rgba(255,255,255,.55)'
  if(kind==='bark')ctx.fillRect(a,b,1+R(),l*18)
  else if(kind==='plank')ctx.fillRect(a,b,l*36,.8)
  else if(kind==='leaves'){
   ctx.beginPath();ctx.ellipse(a,b,1+l*5,1+R()*2,R()*PI,0,PI*2);ctx.fill()
  }else ctx.fillRect(a,b,1+l*3,1+l*2)
 }
 for(let i=0;i<900;i++){
  const a=R()*256,b=R()*256
  ctx.strokeStyle=i%3?'rgba(51,40,20,.21)':'rgba(255,251,225,.63)'
  ctx.lineWidth=.14+R()*.28
  ctx.beginPath();ctx.moveTo(a,b)
  if(kind==='earth')ctx.quadraticCurveTo(a+1,b+R()*2,a+2+R()*4,b+R()*5-2)
  if(kind==='bark')ctx.bezierCurveTo(a+2,b+5,a-3,b+11,a,b+26)
  if(kind==='plank')ctx.bezierCurveTo(a+9,b+2,a+25,b-3,a+48,b)
  ctx.stroke()
 }
 const tex=new T.CanvasTexture(tile)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 return tex
}
const maps={leaves:grainMap('leaves'),earth:grainMap('earth')}
for(const [name,src] of Object.entries(terrainPack)){
 const tex=new T.TextureLoader().load(src)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 maps[name]=tex
}
materialLibrary()
finishSurface(alloy,maps.steel,.001,.31).color.multiplyScalar(2.7)
finishSurface(trim,maps.steel,.0006,.29)
graphite.bumpMap=maps.linen;graphite.bumpScale=.0007;graphite.roughness=.47
finishSurface(knob.material,maps.leather,.0015,.76).color.multiplyScalar(3)
rod.children.forEach((m,i)=>{
 const mat=m.material
 if(!i)finishSurface(mat,maps.leather,.0014,.78).color.multiplyScalar(2.8)
 else{
  const ferrule=i%4===1
  mat.bumpMap=ferrule?maps.steel:maps.linen;mat.bumpScale=.00025
  mat.metalness=ferrule?.53:.26;mat.roughness=ferrule?.31:.46
 }
})
for(const [id,url] of Object.entries(groveAssets.assets)){
 const tex=maps[id]=new T.TextureLoader().load(url)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
}
maps.grass.repeat.set(1.22,1.22);maps.road.repeat.set(.43,.43)
maps.plank.repeat.set(.52,.43)
scene.traverse(o=>{
 if(!o.isMesh||!o.material.isMeshStandardMaterial)return
 let tex
 if(o.geometry===terrain){tex=maps.grass;o.material.color.setRGB(1.87,1.94,1.85)}
 if(o.geometry===leaves)return
 if(o.isInstancedMesh)tex=o.geometry===trunk?maps.bark:o.geometry===box?maps.plank:maps.leaves
 if(o.parent===rod)tex=maps.plank
 if(o.parent===angler||limbs.some(({leg,arm})=>o.parent===leg||o.parent===arm))tex=maps.earth
 if(!tex)return
 if(tex===maps.bark||tex===maps.plank)o.material.color.multiplyScalar(1.9)
 o.material.map=tex;o.material.bumpMap=tex;o.material.bumpScale=o.geometry===terrain?.045:.009
 o.material.needsUpdate=true
})
dressAngler()
const grass=new T.ConeGeometry(.028,1,3),blades=new T.InstancedMesh(grass,new T.MeshStandardMaterial({color:0x93aa50}),5800)
for(let i=0;i<blades.count;i++){
 const a=R()*2*PI,r=R()<.5?1.024+R()*.055:1.23+R()*.17
 const lake=lakes[i%5===0?2:i%3===0?1:0],px=lake.cx+lake.rx*r*sin(a),pz=lake.rz*r*cos(a)+lake.cz,h=.075+R()*.235
 dummy.position.set(px,(Math.abs(px-9.7)<5.4&&Math.abs(pz-185)<3.8)||deckAt(px,pz)||trail(px,pz)||nearTrack(px,pz,2.48)?-2:bankHeight(px,pz)+h*.36,pz)
 dummy.scale.set(1,h,1);dummy.rotation.set(.42*R(),a,R()-.5);dummy.updateMatrix()
 blades.setMatrixAt(i,dummy.matrix);blades.setColorAt(i,new T.Color().setScalar(.55+R()*.79))
}
blades.receiveShadow=true;scene.add(blades)
const drops=new T.BufferAttribute(new Float32Array(850*6),3)
const rain=new T.LineSegments(new T.BufferGeometry().setAttribute('position',drops),new T.LineBasicMaterial({color:0xe4f9ff,transparent:true,opacity:.35,depthWrite:false}))
rain.frustumCulled=false;scene.add(rain)
let rainAmount=0,lakeTemp=16,windKph=8
function updateWeather(hr,day,dt){
 const front=clamp(.42-.43*cos(t*.024)+.13*sin(t*.009)+.09*sin(t*.051),0,1),cloud=front*.92
 const mist=clamp(1-Math.abs(hr-6)/2,0,1)*(.55+.45*cos(t*.007))
 const storm=front>.89
 rainAmount=clamp((front-.73)*4,0,1)
 const speed=8+front*(storm?26:14)+2*sin(.16*t)+sin(.53*t)
 const heading=225+40*sin(t*.018)
 const dir=['N','NE','E','SE','S','SW','W','NW'][Math.round(heading/45)%8]
 const air=Math.round(17+6*sin((hr-8)*PI/12)-3*front)
 skyIcon.textContent=rainAmount>.05?'☂':front>.35?'☁':day<.45?'☾':'☀'
 temp.textContent=air+'°C'
 conditions.textContent=storm?'Storm':mist>.4?'Morning fog':rainAmount>.05?'Rain showers':front>.35?'Cloudy':day<.45?'Clear night':'Mostly clear'
 windText.textContent=dir+' · '+Math.round(speed)+' km/h'
 gust.textContent=Math.round(speed*1.42)+' km/h'
 lakeTemp=16+2*sin((hr-10)*PI/12)-front*.8;windKph=speed
 waterTemp.textContent=Math.round(lakeTemp)+'°C'
 visibilityText.textContent=rainAmount>.1?'Reduced':front>.35?'Moderate':'Good'
 uniforms.overcast.value=cloud;uniforms.wind.value=speed/9
 uniforms.wavePhase.value+=dt*(.37+.035*speed/9);uniforms.drift.value+=dt*.009*speed/9
 sun.color.lerp(new T.Color(0xe7ecff),cloud*.7);sun.intensity*=1-cloud*.88;ambient.intensity*=1-cloud*.21
 scene.fog.color.lerp(new T.Color(0x98b5c0).multiplyScalar(day),cloud)
 scene.fog.density=.0048+.0045*cloud+.009*rainAmount+.006*mist
 if(storm)ambient.intensity+=1.1*Math.pow(max(0,cos(t*.51)),160)
 if(day<.4)ambient.color.lerp(new T.Color(0x86afff),.65)
 if(typeof bankMat!=='undefined')bankMat.roughness=.93-.54*rainAmount
 if(rainAmount>.04){
  rain.material.opacity=rainAmount*.35
  for(let i=0;i<drops.count/2;i++){
   const y0=12*((i*.618033-t*.93)%1+1)%12
   const px=x+((i*13.314)%22)-11+y0*.018*speed*cos(heading*PI/180)
   const pz=z+((i*7.496)%22)-11+y0*.018*speed*sin(heading*PI/180)
   drops.setXYZ(i*2,px,y0,pz);drops.setXYZ(i*2+1,px-.045,y0-.23,pz-.04)
  }
  drops.needsUpdate=true
 }
}

// Underwater view shares swimmer identity, locations and bite state with the surface.
let diving=false
let bedView=false
function toggleBed(){
 if(!diving||state!=='ready')return
 bedView=!bedView;bedBtn.textContent=bedView?'Fish':'Lakebed'
}
bedBtn.onclick=toggleBed
function setDive(on){
 shadowDirty=true;underwaterShadowTime=-1
 bedView=false;bedBtn.hidden=!on||state!=='ready';bedBtn.textContent='Lakebed'
 swimPoint=null
 if(on&&state==='ready'){
  follow=false
  const s=inCoast?{sx:x,sz:min(-12,z-3)}:localSchool()
  swimPoint=new V(s.sx,-min(1.4,depthAt(s.sx,s.sz)-.32),s.sz)
  if(inCoast){targetYaw=yaw=0;targetPitch=pitch=-.09}
  else{
   const a=s.sx-sin(yaw)*2.6,b=s.sz+cos(yaw)*2.6
   if(radiusAt(a,b)<.94)swimPoint.set(a,max(.33-depthAt(a,b),-cruisingDepth(s.index,depthAt(s.sx,s.sz))),b)
   targetPitch=pitch=-.04
  }
 }
 diving=on;diveBtn.textContent=on?'Surface':'Swim';diveBtn.setAttribute('aria-pressed',String(on))
}
function toggleDive(){
 if(fieldMode||(ride&&ride.v.kind!=='boat'))return
 if(inCoast&&state!=='ready')return
 if(!inCoast&&!diving&&state==="ready"&&radiusAt(x,z)>1.45)return
 if(!['net','scoop','caught','retrieve'].includes(state))setDive(!diving)
}
diveBtn.onclick=toggleDive
const depthScene=new T.Scene(),depthCam=new T.PerspectiveCamera(54,1,.035,45)
depthScene.background=new T.Color(0x286a6c)
depthScene.fog=new T.FogExp2(0x286a6c,.145)
const animateColumn=waterColumn()
const underwaterSun=new T.DirectionalLight(0xffefc7,2.6)
underwaterSun.position.set(-4,9,5)
depthScene.add(underwaterSun,new T.HemisphereLight(0xb5faff,0x60784a,1.9))

const benthic=new T.Group()
depthScene.add(benthic)
function depthAt(px,pz){
 if(inCoast)return clamp(-sandHeight(px,pz),.4,oceanLimits.depth)
 const r=radiusAt(px,pz),waterbody=lakeFor(px,pz)
 const channel=Math.exp(-((px-waterbody.cx-2.6*sin(pz*.35))**2)/10)
 const shelf=.32+clamp((1-r)*2.1,0,1)*(2.34+channel*.96+.23*sin(px*.8)*cos(pz*.7))
 if(waterbody===stream||r>=.93)return shelf
 // Ease from the original wading shelf into a broad basin, retaining channel relief.
 const bowl=T.MathUtils.smoothstep(1-r,.07,1)
 return shelf+(waterbody.maxDepth-shelf)*bowl
}
function baitDepth(px,pz){
 const depth=depthAt(px,pz),rig=equipped('Rig')
 const lift=windingIn?.18:0
 const requested=inCoast?trips.offshoreDepth:trips.depth
 if(!rig.bottom&&requested>0)return min(max(.12,depth-.2),requested)
 if(rig.bottom)return max(.16,min(depth-.28,.18+max(0,t-castAt)*1.65)-lift)
 const limit=depth*.82
 const target=min(limit,(equipped("Bait").depth??[1.22,.78,1.45,.94,.42,.88,1.75,.16,.68,1.02][kit.selected.Bait])*rig.depth)
 return min(limit,max(.18,target*clamp((t-castAt)*1.4,.2,1)-lift))
}
function cruisingDepth(index,depth){
 return index===6?max(.2,depth-.4):min(depth*.62,traits[index].depth*.78)
}
const bedGeo=new T.PlaneGeometry(84,78,166,152)
const bedPos=bedGeo.attributes.position
for(let i=0;i<bedPos.count;i++)bedPos.setZ(i,-depthAt(17+bedPos.getX(i),-16-bedPos.getY(i))+.045*sin(bedPos.getX(i)*2)+landscapeRandom()*.06)
bedGeo.computeVertexNormals()
const sand=maps.earth.clone();sand.repeat.set(35,35);sand.needsUpdate=true
const floorBed=mesh(bedGeo,new T.MeshStandardMaterial({map:sand,color:0x949060}),benthic)
floorBed.rotation.x=-PI/2;floorBed.position.set(17,0,-16)
finishBed(floorBed.material)
const ceiling=mesh(new T.PlaneGeometry(980,540),new T.ShaderMaterial({
 side:T.DoubleSide,uniforms,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 p;uniform float time,day,overcast;void main(){vec2 q=p.xy*vec2(3.,9.);float h=sin(q.y+sin(q.x+time*.58))+sin(q.y*.63+q.x*.76+sin(time*.64))+sin(q.y*2.12+sin(q.x*1.3-time*.83))*.55;float w=exp(-.16/gl_FragCoord.w);vec3 c=mix(vec3(.125,.36,.38),vec3(.62,.92,.78)+.078*h+.33*pow(max(0.,h*.4),5.),w);gl_FragColor=vec4(c*(.24+.76*day)*(1.-overcast*.34),1.);}'
}),depthScene)
ceiling.rotation.x=PI/2;ceiling.position.z=-16
const weedGeo=new T.ConeGeometry(.045,1,4)
// Curled, tapered ribbons. Shared by the lake and the coastal reef.
function waterFronds(marine){
 const xyz=[],colors=[],indices=[]
 for(let j=0;j<4;j++){
  const a=j*2.4,base=xyz.length/3
  for(let k=0;k<=5;k++){
   const v=k/5,w=(marine?.079:.135)*(1-v*v*.97),r=.065+v*v*(.27+.09*j)+.06*sin(v*6+j)
   for(const side of [-1,1]){
    xyz.push(r*cos(a)+side*w*sin(a+v),-.5+v*(1-.12*j),r*sin(a)-side*w*cos(a+v))
    const l=.28+.74*v+.035*j
    colors.push(l*(marine?.75:.94),l,l*(marine?.81:.5))
   }
   if(k){const n=base+k*2;indices.push(n-2,n-1,n,n,n-1,n+1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}
function frondMaterial(color){
 const mat=new T.MeshLambertMaterial({color,side:T.DoubleSide,vertexColors:true})
 mat.onBeforeCompile=s=>{
  s.uniforms.tide=uniforms.time
  s.vertexShader='uniform float tide;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 root=modelMatrix[3].xyz;
   #ifdef USE_INSTANCING
    root+=instanceMatrix[3].xyz;
   #endif
   transformed.x+=pow(max(0.,.5+position.y),2.)*(.23*sin(tide*1.3+root.z)+.12*cos(3.*position.y+root.x*3.+tide));`)
 }
 return mat
}
const lakePlant=waterFronds(false),weedMat=frondMaterial(0x89a363)
const minnowMat=new T.MeshStandardMaterial({color:0x9ebbbc,roughness:.24})
for(const s of schools){
 s.prey=new V(s.sx,.016,s.sz)
 s.fry=[]
 for(let j=0;j<(s.sx< -34?4:8);j++){
  const small=put(sphere,minnowMat,0,0,0,.105,.025,.019,depthScene)
  put(weedGeo,minnowMat,.98,0,0,.9,1.6,1.1,small).rotation.z=-PI/2
  s.fry.push(small)
 }
 const log=put(trunk,new T.MeshStandardMaterial({map:maps.bark,color:0x573e28}),s.sx+1.72,.35-depthAt(s.sx+1.72,s.sz-.95),s.sz-.95,.24,3.6,.24,benthic)
 log.rotation.set(1.42,.34,0)
 for(let i=0;i<(s.sx< -34?8:40);i++){
  const a=R()*2*PI,r=1.85+R()*2.6,px=s.sx+cos(a)*r,pz=s.sz+sin(a)*r
  if(i%4===0)put(rock,0x5c6252,px,.06-depthAt(px,pz),pz,.23+R()*.36,.1+R()*.28,.32,benthic)
  const h=.24+R()*.82
  put(lakePlant,weedMat,px,-depthAt(px,pz)+h*.42,pz,1,h,1,benthic).rotation.z=(R()-.5)*.7
 }
}
for(const f of swimmers){
 f.lengthCm=f.school.index===2&&f.i===0?54:fishLength(f.school.index,f.school)
 f.model=fish[f.school.index].clone()
 setFishDetail(f.model,f.school.index,false);f.model.visible=true;depthScene.add(f.model)
 f.model.scale.setScalar(f.lengthCm/fish[f.school.index].userData.spanCm)
}
const lureModel=new T.Group();depthScene.add(lureModel)
const baits=catalog.Bait.map(()=>{const model=new T.Group();lureModel.add(model);return model})
for(let i=0;i<13;i++)put(sphere,i%2?0xb85541:0xcc7259,0,.037-i*.009,0,.015,.012,.015,baits[0])
put(sphere,trim,0,.012,0,.032,.068,.008,baits[1])
put(sphere,0xff4717,0,-.047,0,.021,.019,.021,baits[1])
for(let i=0;i<3;i++)put(sphere,0xffcd37,.016*sin(i*2),.018-i*.027,0,.024,.022,.021,baits[2])
put(sphere,alloy,0,0,0,.081,.027,.023,baits[3])
put(weedGeo,0xf9ac49,.085,0,0,1,.061,.42,baits[3]).rotation.z=PI/2
for(let side of [-1,1])put(sphere,0x101720,-.048,.007,side*.019,.007,.007,.007,baits[3])
for(let i=0;i<4;i++)put(rock,0xffe8bf,.024*sin(i*2),.02*cos(i*2),0,.024,.026,.02,baits[4])
put(sphere,0xace34a,0,0,0,.079,.022,.022,baits[5])
put(sphere,0xff7831,.087,0,0,.016,.041,.023,baits[5])
put(sphere,0x975130,0,0,0,.057,.022,.032,baits[6])
put(sphere,0x403625,0,0,0,.056,.022,.022,baits[7])
for(const s of [-1,1]){
 put(sphere,0xba5a39,-.054,0,s*.042,.034,.018,.016,baits[6])
 put(sphere,0xd3bea0,.012,.014,s*.035,.052,.007,.022,baits[7])
}
for(let i=0;i<6;i++)put(sphere,0xf3dea5,.012*sin(i*.85),.03-i*.013,0,.017,.012,.015,baits[8])
put(sphere,0xd97938,0,0,0,.033,.067,.008,baits[9])
const leaderLine=put(tube,0xe7ebdc,0,.85,0,.002,1.7,.002,lureModel)
const hookModels=buildTackleModels()
let chaseDirection=1
const motes=new T.BufferGeometry()
motes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2800},()=>[R()*40-20,-R()*2.5,R()*48-40]).flat(),3))
const dust=new T.Points(motes,new T.PointsMaterial({color:0xe1f5c5,size:.014,opacity:.6,transparent:true}))
depthScene.add(dust)
function movePrey(dt){
 for(const s of schools){
  if((s.sx-x)**2+(s.sz-z)**2>65**2)continue
  const p=s.prey,f=swimmers.find(f=>f.school===s&&f.i===1)
  const escape=p.clone().sub(f.position),a=t*.96+s.sz
  const goal=new V(s.sx+1.67*cos(a),.016,s.sz+1.28*sin(a))
  if(escape.length()<.98&&f.mode==='hunt')goal.addScaledVector(escape.normalize(),1.7)
  p.lerp(goal,1-Math.exp(-dt*2.8))
 }
}
function renderDepth(day){
 const idle=state==='ready',fight=state==='fight',focus=idle?localSchool():castSchool
 const center=idle?new V(focus.sx,-cruisingDepth(focus.index,depthAt(focus.sx,focus.sz)),focus.sz):new V(bob.position.x,-baitDepth(bob.position.x,bob.position.z),bob.position.z)
 let approaching=null,nearest=Infinity
 for(const f of swimmers){
  if(f.mode!=='chase')continue
  const gap=Math.hypot(f.position.x-center.x,f.position.z-center.z)
  if(gap<nearest){nearest=gap;approaching=f}
 }
 if(fight){center.y=-battle.depth;chaseDirection=battle.heading}
 else if(approaching&&nearest>.12)chaseDirection=Math.atan2(approaching.position.x-center.x,approaching.position.z-center.z)
 for(const f of swimmers){
  const o=f.model,linked=f===feeding&&(fight||state==='bite')
  setFishDetail(o,f.school.index,linked||f.position.distanceToSquared(swimPoint||center)<10)
  o.position.copy(f.position);const depth=depthAt(f.position.x,f.position.z)
  o.position.y=f.mode==='cover'?.48-depth:-cruisingDepth(f.school.index,depth)+.08*sin(f.phase*2)
  if(f===approaching)o.position.y=T.MathUtils.lerp(center.y,o.position.y,clamp(nearest*.52,0,1))
  o.position.y=clamp(o.position.y,.15-depth,-.12)
  o.rotation.y=f.shadow.rotation.z+.08*sin(8*t+f.phase)
  if(linked||(!idle&&f===approaching&&nearest<o.scale.x)){
   o.position.copy(center)
   o.position.x+=sin(chaseDirection)*o.scale.x;o.position.z+=cos(chaseDirection)*o.scale.x
   o.rotation.y=chaseDirection-PI/2+(fight?.29*battle.shake:.08*sin(t*11))
  }
  o.children[7].rotation.y=linked&&fight?(.16+.21*battle.pull)*sin(battle.phase):(f.school.index===6?.22:.08)*sin(t*9+f.phase)
 }
 for(const s of schools)s.fry.forEach((m,i)=>{
  m.position.set(s.prey.x+.23*cos(i*4+t),-1.23+.13*sin(i*3+t),s.prey.z+.18*sin(i*3+t))
  m.rotation.y=t*.96+s.sz+PI/2
 })
 dust.position.set(center.x+.4*sin(t*.35),.08*sin(t*.27),center.z+16)
 lureModel.visible=!idle;lureModel.position.copy(center)
 leaderLine.scale.y=-center.y;leaderLine.position.y=-center.y*.5
 if(!fight&&equipped('Bait').live){
  lureModel.position.x+=.095*sin(t*5)
  lureModel.position.z+=.07*cos(t*7)
 }
 if(!fight)lureModel.position.addScaledVector(currentAt(center.x,center.z),.35)
 hookModels.forEach((m,i)=>m.visible=i===kit.selected.Hooks)
 baits.forEach((b,i)=>b.visible=i===kit.selected.Bait)
 baits[0].children.forEach((segment,i)=>segment.position.x=.013*sin(i*.61+t*3.5))
 const orbit=idle?t*.12:chaseDirection-PI/2
 lureModel.rotation.y=[1,9].includes(equipped("Bait").model??kit.selected.Bait)?t*5:orbit+(equipped('Bait').live?.55*sin(t*11):.18*sin(t*4))
 if(state==='wait')hint.textContent=equipped('Bait').name+' · '+(-center.y).toFixed(1)+' m down'+(windingIn?' · Retrieving · ':' · ')+(nearest<.52?'Inspecting bait':nearest<3?'Fish approaching':'Waiting for fish')
 else if(idle)hint.textContent=fish[focus.index].name+' · '+(swimmers.some(f=>f.school===focus&&f.mode==='hunt')?'Hunting minnows':'Patrolling')
 const reach=idle?0:min(1.5,Number.isFinite(nearest)?nearest:.38)
 center.x+=sin(chaseDirection)*reach*.36;center.z+=cos(chaseDirection)*reach*.36
 depthCam.aspect=cam.aspect;depthCam.updateProjectionMatrix()
 depthCam.position.copy(center).add(new V(sin(orbit),.07,cos(orbit)).multiplyScalar(idle?2.45:1.07+reach*.71))
 const camera=depthCam.position
 camera.y=clamp(camera.y,.22-depthAt(camera.x,camera.z),-.075)
 depthCam.lookAt(center)
 if(swimPoint&&!bedView){
  depthCam.position.copy(swimPoint);depthCam.rotation.set(pitch,-yaw,0,'YXZ')
  hint.textContent=swimLabel()
 }
 wildlife.bottom(center,bedView&&idle)
 const deep=T.MathUtils.smoothstep(-camera.y,1,12)
 dust.visible=false
 animateColumn(depthScene,depthCam)
 depthScene.fog.color.set(0x28676a).multiplyScalar((.25+.75*day)*(1-.58*deep))
 depthScene.background.copy(depthScene.fog.color)
 underwaterSun.intensity=day*(2.6-rainAmount)*(1-.57*deep)
 depthScene.fog.density=.107+rainAmount*.07+.059*deep
 updateUnderwaterShadows(swimPoint&&!bedView?swimPoint:center)
 renderer.setRenderTarget(null);aimLamp(depthScene,depthCam);renderer.render(depthScene,depthCam)
}

// Catch photographs live separately from the lightweight catch and wallet data.
const photoCache=new Map()
function photoStore(write,id,data){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('fish-hunt-album',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('pictures')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('pictures',write?'readwrite':'readonly')
   const store=tx.objectStore('pictures')
   const task=write?store.put(data,id):store.get(id)
   tx.oncomplete=()=>{resolve(task.result);db.close()}
   tx.onabort=()=>{reject(tx.error);db.close()}
  }
 })
}
function saveCatchPhoto(id){
 const c=document.createElement('canvas');c.width=768;c.height=448
 const context=c.getContext('2d')
 const w=canvas.width,h=canvas.height,ratio=c.width/c.height
 const sw=min(w,h*ratio),sh=min(h,w/ratio)
 context.drawImage(canvas,(w-sw)/2,(h-sh)/2,sw,sh,0,0,c.width,c.height)
 const data=c.toDataURL('image/jpeg',.86)
 photoCache.set(id,data)
 if(photoCache.size>10)photoCache.delete(photoCache.keys().next().value)
 photoStore(true,id,data).catch(()=>{notice='Photo storage unavailable';until=t+6})
}
function fieldSketch(name){
 const ink=['#ac762f','#567b6e','#6e803b','#51664c','#cb9d36','#9b6644','#6c613d','#809ba8','#40857d','#51839e','#d78178','#9caa45','#385378'][max(0,fish.findIndex(f=>f.name===name))]
 const pattern=Array.from({length:7},(_,i)=>'<path d="M'+(136+i*23)+' 82 q-16 32 2 50" stroke="#393b2b" opacity=".35" stroke-width="5" fill="none"/>').join('')
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 230"><rect width="400" height="230" fill="#ede5c9"/><g stroke="#453e28" stroke-width="2" fill="'+ink+'"><path d="M136 87L198 45L254 94M144 135L202 181L211 139"/><path d="M48 115 Q120 23 296 103 L355 68 L340 115 L355 161 L298 124 Q110 205 48 115Z"/><path d="M106 86Q137 120 103 144" fill="none"/><circle cx="85" cy="106" r="7" fill="#2d3226"/></g>'+pattern+'<path d="M42 191H360" stroke="#453e28"/></svg>')
}
function openJournal(index){
 stopStick();for(const k in keys)keys[k]=false
 logbook.replaceChildren()
 function el(parent,tag,text='',cls=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n
 }
 journalPages(el,index)
 const c=catches[index],found=fish.filter(f=>catches.some(entry=>entry.name===f.name))
 const spread=el(logbook,'div','','spread'),left=el(spread,'article'),right=el(spread,'article')
 const close=el(logbook,'button','×','closeBook');close.setAttribute('aria-label','Close journal');close.onclick=()=>logbook.close()
 el(left,'small',trips.player+'   /   Field journal')
 el(left,'h2',c?c.legend||c.name:'My first catch')
 const frame=el(left,'figure'),pic=el(frame,'img'),caption=el(frame,'figcaption')
 pic.alt=c?c.name:'Freshwater fish illustration'
 pic.src=fieldSketch(c?.name)
 caption.textContent='Field illustration'
 function showPicture(data){
  if(!data)return
  pic.src=data;caption.textContent=(c.location||'Gumtree Bend')+' · '+c.date
 }
 if(c?.photoId){
  if(photoCache.has(c.photoId))showPicture(photoCache.get(c.photoId))
  else photoStore(false,c.photoId).then(showPicture).catch(()=>{})
 }
 el(left,'small',catches.length+' catches · '+found.length+' / '+fish.length+' species')
 el(right,'small',c?'Entry '+String(index+1).padStart(3,'0'):'Gumtree Bend')
 el(right,'h2',c?'Catch notes':'Field notes')
 if(c){
  const entries=catches.filter(entry=>entry.name===c.name)
  const best=Math.max(...entries.map(e=>e.kg))
  el(right,'p',c.date+' · '+(c.location||'Gumtree Bend'))
  el(right,'p',c.cm+' cm   /   '+c.kg+' kg'+(c.coins?'   /   +'+currency(c.coins):''))
  if(c.bait)el(right,'p','Bait — '+c.bait)
  if(c.rod)el(right,'p',c.rod+' · '+c.reel)
  if(c.rig)el(right,'p',c.rig+' · '+c.line+(c.hookType?" / "+c.hookType:""))
  if(c.rarity)el(right,'p',c.rarity+' · '+c.fightSeconds+' s fight')
  if(c.kg===best)el(right,'div','PERSONAL BEST','stamp')
  el(right,'p','Heaviest '+best+' kg · Longest '+Math.max(...entries.map(e=>e.cm))+' cm')
  el(right,'p','First caught '+entries[0].date)
 }else el(right,'p','Look for ripples. Try worms for carp or a spinner for trout and redfin. Land your first fish to add a photo here.')
 const pager=el(right,'div','','pager')
 const prev=el(pager,'button','← Older');prev.disabled=index<=0;prev.onclick=()=>openJournal(index-1)
 el(pager,'small',Math.max(0,index+1)+' / '+catches.length)
 const next=el(pager,'button','Newer →');next.disabled=index>=catches.length-1;next.onclick=()=>openJournal(index+1)
 if(!logbook.open)logbook.showModal()
 logbook.scrollTop=0
}

// Offline cutouts share one texture per vegetation layer.
function plantMap(name){
 const map=new T.TextureLoader().load(plantImages[name])
 map.anisotropy=2
 return map
}
function plantMaterial(trees){
 const mat=new T.MeshLambertMaterial({map:plantMap(trees?'trees':'herbs'),alphaTest:trees?.24:.2,side:T.DoubleSide})
 mat.defines={PLANT_ROWS:trees?'2.0':'4.0'}
 mat.onBeforeCompile=plantShader
 return mat
}
function plantShader(s){
 s.uniforms.elapsed=uniforms.time;s.uniforms.gustStrength=uniforms.wind
 s.vertexShader='uniform float elapsed,gustStrength; varying float plantShade;\n'+s.vertexShader
  .replace('#include <uv_vertex>',`#include <uv_vertex>
   float tile=floor(length(instanceMatrix[2].xyz)+.5)-1.;
   vec3 root=instanceMatrix[3].xyz;
   vec2 localUV=uv;
   if(sin(root.x*32.+root.z)<0.)localUV.x=1.-localUV.x;
   vMapUv=(vec2(mod(tile,2.),PLANT_ROWS-1.-floor(tile*.5))+.008+.984*localUV)/vec2(2.,PLANT_ROWS);
   plantShade=mix(.56,1.08,uv.y);`)
  .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
  .replace('#include <begin_vertex>',`
   vec2 delta=cameraPosition.xz-root.xz;
   vec3 right=normalize(vec3(delta.y+.00001,0.,-delta.x));
   float wave=sin(root.x*.6+root.z*.4+elapsed*1.3+uv.y)*gustStrength;
   float offset=position.x*length(instanceMatrix[0].xyz)+uv.y*uv.y*wave*(PLANT_ROWS==2.? .043:.024);
   vec3 transformed=vec3(0.,position.y,0.);
   vec3 across=right*offset;
   if(PLANT_ROWS==2.){
    float curve=1.-smoothstep(.0,.085,abs(position.x));
    float radius=length(instanceMatrix[1].xyz)*(tile<1.5?.019:.044);
    across+=vec3(-right.z,0.,right.x)*curve*radius*(1.-smoothstep(.0,.38,uv.y));
   }
   transformed.x=dot(across,instanceMatrix[0].xyz)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);
   transformed.z=dot(across,instanceMatrix[2].xyz)/dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz);
  `)
 s.fragmentShader='varying float plantShade;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=plantShade/max(.52,diffuseColor.a);')
}
const canopy=scene.children.find(o=>o.geometry===leaves)
canopy.material=plantMaterial(true)
canopy.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:canopy.material.map,alphaTest:.24,side:T.DoubleSide})
canopy.customDepthMaterial.defines={PLANT_ROWS:'2.0'}
canopy.customDepthMaterial.onBeforeCompile=plantShader

// Bake sky visibility at terrain samples using tree solid angles and the local horizon.
const occlusion=[]
for(let i=0;i<verts.length;i+=3){
 const px=verts[i],py=verts[i+1],pz=verts[i+2]
 let cover=0
 for(const [tx,tz,r,tree] of obstacles){
  const d2=(px-tx)**2+(pz-tz)**2
  if(d2<81)cover+=(tree?.5:.21)*r*r/(d2*.35+r*r)
 }
 for(let k=0;k<12;k++){
  const a=k*PI/6
  let slope=0
  for(const dist of [.45,1.1,2.5,5]){
   slope=max(slope,(ground(px+cos(a)*dist,pz+sin(a)*dist)-py)/dist)
  }
  cover+=Math.atan(slope)/12
 }
 const v=clamp(Math.exp(-cover),.26,1)
 occlusion.push(v,v,v)
}
const ao=new T.DataTexture(new Uint8Array(occlusion.map(v=>Math.round(v*255)).flatMap((v,i)=>i%3===0?[v,v,v,255]:[])),cols,rows)
ao.magFilter=ao.minFilter=T.LinearFilter;ao.wrapS=T.RepeatWrapping;ao.channel=1;ao.needsUpdate=true
const aoUV=[]
for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)aoUV.push((i+.5)/cols,(j+.5)/rows)
terrain.setAttribute('uv1',new T.Float32BufferAttribute(aoUV,2))
const bankMat=scene.children.find(o=>o.geometry===terrain).material
maps.relief=new T.TextureLoader().load(soilRelief)
maps.relief.wrapS=maps.relief.wrapT=T.RepeatWrapping
bankMat.aoMap=ao;bankMat.aoMapIntensity=.95;bankMat.needsUpdate=true

// Shared habitat meshes are visible from above and below the waterline.
const shallows=new T.InstancedMesh(rock,new T.MeshStandardMaterial({map:maps.earth,roughness:.92}),1100)
const grassBed=new T.InstancedMesh(lakePlant,weedMat,1800)
for(let i=0;i<grassBed.count;i++){
 const a=landscapeRandom()*PI*2,r=.55+.44*landscapeRandom()
 const lake=lakes[i%3===0?1:0],px=lake.cx+lake.rx*r*sin(a),pz=lake.rz*r*cos(a)+lake.cz,depth=depthAt(px,pz)
 const h=min(depth*.57,.14+.58*landscapeRandom())
 dummy.position.set(px,.42*h-depth,pz)
 dummy.rotation.set(.24*sin(a*3),a,.12+.28*landscapeRandom());dummy.scale.set(.65,h,.78);dummy.updateMatrix()
 grassBed.setMatrixAt(i,dummy.matrix)
 if(i<shallows.count){
  const w=.06+.32*landscapeRandom()
  dummy.position.y=-depth+.035;dummy.scale.set(w,.46*w,w*.83);dummy.updateMatrix()
  shallows.setMatrixAt(i,dummy.matrix)
  shallows.setColorAt(i,new T.Color([0x797762,0x89755e,0x596559,0x707972][i%4]))
 }
}
benthic.add(shallows,grassBed)
const lakeBed=benthic.clone()
// The refracted surface needs only the stone silhouettes. Retain detailed rocks when submerged.
lakeBed.children[benthic.children.indexOf(shallows)].geometry=new T.IcosahedronGeometry(1,0)
lakeBed.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
scene.add(lakeBed)

// On touch devices, keep input and the main view at display cadence.
let reflectedAt=-1,ratioLimit=1,sampleTime=0,sampleFrames=0,fastWindows=0
function reflectionDue(){
 if(reflectedAt<0||t<reflectedAt||t-reflectedAt>.12)return true
 const interval=tabletRender?1/15:1/30
 return t-reflectedAt>=interval-.002||(reflection.position.x-cam.position.x)**2+(reflection.position.z-cam.position.z)**2+(reflection.position.y+cam.position.y)**2>.5||
  Math.abs(reflection.rotation.y+yaw)>.055||Math.abs(reflection.rotation.x+cam.rotation.x)>.055
}
function adaptTablet(ms){
 if(ms<=0||ms>120||document.hidden)return
 sampleTime+=ms;sampleFrames++
 if(sampleTime<1200)return
 const mean=sampleTime/sampleFrames
 sampleFrames=sampleTime=0
 const current=renderer.getPixelRatio()
 fastWindows=mean<34.5?fastWindows+1:0
 let ratio=current
 if(mean>38)ratio=max(min(ratioLimit,quality.value==='Low'?.8:1),current-.075)
 else if(fastWindows>=3){ratio=min(ratioLimit,current+.075);fastWindows=0}
 if(Math.abs(ratio-current)>.001)renderer.setPixelRatio(ratio)
}

const presets={
 Low:[.8,384,512,.24,.32],
 Medium:[1,576,1024,.12,.62],
 High:[1.5,768,2048,.05,1],
 Ultra:[2,1152,2048,0,1]
}
let shadowDirty=true,lastShadow=-1,shadowInterval=0
function applyQuality(name){
 let [ratio,width,shadow,interval,density]=presets[name]
 if(tabletRender){
  if(name==='Medium')ratio=1.25
  width=Math.round(width*.85)
  interval=max(interval,.16)
 }
 sampleFrames=sampleTime=fastWindows=0;reflectedAt=-1
 ratioLimit=min(devicePixelRatio,ratio)
 quality.value=name
 renderer.setPixelRatio(ratioLimit)
 rt.setSize(width,Math.round(width*2/3))
 if(sun.shadow.mapSize.x!==shadow){
  sun.shadow.mapSize.set(shadow,shadow)
  sun.shadow.map?.dispose();sun.shadow.map=null
 }
 shadowDirty=true;shadowInterval=interval
 blades.count=Math.round(5800*density)
 grassBed.count=Math.round(1800*density)
 for(const node of lakeBed.children)if(node.geometry===lakePlant&&node.isInstancedMesh)node.count=grassBed.count
}
quality.onchange=()=>{applyQuality(quality.value);localStorage.setItem('fh27-quality',quality.value);quality.blur()}
const savedQuality=localStorage.getItem('fh27-quality')
applyQuality(Object.hasOwn(presets,savedQuality)?savedQuality:matchMedia('(any-pointer:coarse)').matches?'Medium':'High')


// Map coordinates are derived from the world and each school, not a separate set of markers.
atlas.onclick=()=>showMap()
function showMap(){
 if(logbook.open||shop.open)return
 weather.open=false;stopStick()
 // Keep the cast key paired with its keyup even if the map takes focus.
 reel=false
 for(const k in keys)if((k!=='Space'&&k!=='KeyC')||state!=='charge')keys[k]=false
 const mx=v=>Math.round(170+(v>90?v-120:v)*7.4),mz=v=>Math.round(219+(v<-100?v+141:v+16)*7.4)
 shop.classList.remove('trip');shop.classList.add('atlas')
 shop.innerHTML='<button id="closeMap" style="float:right">Back</button><small>Gippsland · Lake guide</small><h2>Gippsland waters</h2><button id="mapScale">Reserve map</button> <button id="openLand">Hunting land</button> <button id="centralView">Central roads</button><div id="chart"></div><p class="mapNote">The gold arrow shows your position. Walk east to Fernwater, then north to Silver Reach. Follow the south trail to camp.</p><div id="speciesList"></div><p class="mapNote" id="fieldInfo"></p>'
 shop.querySelector('#closeMap').onclick=()=>shop.close()
 const chart=shop.querySelector('#chart'),list=shop.querySelector('#speciesList')
 function guideToStop(e){
  const marker=e.target.closest('[data-stop]')
  if(!marker)return
  e.preventDefault();waypoint=Number(marker.dataset.stop);shop.close()
 }
 chart.onclick=guideToStop
 chart.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')guideToStop(e)}
 function selectSpecies(i){
  let drawing='<svg viewBox="0 -120 620 580" aria-label="Three fishing areas joined by trails, north up"><path stroke="#d2bd8c" stroke-width="6" stroke-dasharray="8 4" d="M305 219H357 M451 99V51"/>'
  for(const l of lakes.slice(0,3)){
   const cx=mx(l.cx),cy=mz(l.cz)
   drawing+='<ellipse fill="none" stroke="#c4ae7d" stroke-width="4" stroke-dasharray="8 4" cx="'+cx+'" cy="'+cy+'" rx="'+l.rx*8.55+'" ry="'+l.rz*8.55+'"/>'
   for(const scale of [1,.72,.42])drawing+='<ellipse fill="'+(scale===1?'#377c75':scale===.72?'#286564':'#174c57')+'" stroke="#84c8ac" stroke-opacity=".4" cx="'+cx+'" cy="'+cy+'" rx="'+l.rx*7.4*scale+'" ry="'+l.rz*7.4*scale+'"/>'
   drawing+='<text x="'+cx+'" y="'+(cy-18-l.rz*8.55)+'" text-anchor="middle">'+l.name+'</text>'
  }
  drawing+='<rect x="157" y="319" width="26" height="62" fill="#b99062"/><text x="90" y="424">↓ Camp 180 m</text><text x="570" y="-40">▲ N</text><text x="348" y="200" text-anchor="middle">Trail</text>'
  for(const s of schools){
   if(s.hidden||s.sx< -34)continue
   const px=mx(s.sx),pz=mz(s.sz)
   drawing+='<circle cx="'+px+'" cy="'+pz+'" r="13" fill="'+(s.index===i?'#f1ae40':'#123a44')+'" stroke="#c6f7e8"/><text text-anchor="middle" x="'+px+'" y="'+(pz+5)+'">'+(s.index+1)+'</text>'
  }
  drawing+=stopMarker(destinations.findIndex(d=>d[0]==='Silver shallows'),mx(158)+62,mz(-180)+8,21)
  chart.innerHTML=drawing+'<path transform="translate('+mx(x)+' '+mz(z)+') rotate('+yaw*180/PI+')" d="M0 -16L10 11L0 6L-10 11Z" stroke="#1f2620" stroke-width="2" fill="#ffdc62"/></svg>'
  const profile=traits[i],l={name:[...new Set(schools.filter(s=>!s.hidden&&s.index===i).map(s=>lakeFor(s.sx,s.sz).name))].join(' / ')}
  const caught=catches.filter(c=>c.name===fish[i].name)
  shop.querySelector('#fieldInfo').textContent=l.name+' · '+profile.length.join('–')+' cm · Favours '+profile.depth+' m depth · '+(caught.length?'Best '+Math.max(...caught.map(c=>c.kg))+' kg':'Not caught yet')
  Array.from(list.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
 }
 fish.forEach((model,i)=>{
  if(!schools.some(s=>!s.hidden&&s.index===i))return
  const btn=document.createElement('button'),info=document.createElement('span')
  const best=catalog.Bait.reduce((best,item)=>item.appeal[i]>best.appeal[i]?item:best)
  btn.textContent=(i+1)+'  '+model.name
  info.textContent=best.name+' · Peak '+String(traits[i].peak).padStart(2,'0')+':00'
  btn.append(info);btn.onclick=()=>selectSpecies(i);list.append(btn)
 })
 const toggle=shop.querySelector('#mapScale')
 const west=document.createElement('button')
 west.id='westMap';west.textContent='West lakes'
 toggle.after(west)
 west.onclick=()=>{
  wide=false;list.style.display='none';shop.querySelector('#fieldInfo').hidden=true
  chart.classList.remove('wide')
  shop.querySelector('h2').textContent='Western waters'
  toggle.textContent='Reserve map'
  let map='<svg viewBox="0 0 620 340"><path d="M202 170 Q248 155 294 170 T393 170" fill="none" stroke="#337a7c" stroke-width="35"/>'
  for(const l of lakes.slice(3)){
   const cx=(l.cx+410)*1.92
   map+='<ellipse fill="#337a7c" cx="'+cx+'" cy="170" rx="'+l.rx*1.92+'" ry="'+l.rz*1.92+'"/><text text-anchor="middle" x="'+cx+'" y="43">'+l.name+'</text>'
  }
  for(const s of schools.filter(s=>s.sx< -34)){
   map+='<circle cx="'+(s.sx+410)*1.92+'" cy="'+(170+(s.sz+48)*1.92)+'" r="6" fill="#adf6dd"/>'
  }
  map+=stopMarker(destinations.findIndex(d=>d[0]==='Blackwood ledge'),33,170,20)
  if(x< -34)map+='<path transform="translate('+(x+410)*1.92+' '+(170+(z+48)*1.92)+') rotate('+yaw*180/PI+')" d="M0 -15L10 12L0 6L-10 12Z" fill="#ffd770" stroke="#243d36" stroke-width="2"/>'
  chart.innerHTML=map+'<text x="310" y="120" text-anchor="middle">Reed Creek</text></svg>'
  shop.querySelector('.mapNote').textContent='Mint dots show feeding grounds. The creek joins the two lakes. Follow the western fork on the camp trail.'
 }
 let wide=true,central=false
 const centerBtn=shop.querySelector('#centralView')
 centerBtn.onclick=()=>{central=!central;drawScale()}
 const landBtn=shop.querySelector('#openLand')
 landBtn.disabled=state!=='ready'||inCoast
 landBtn.onclick=landMarket
 function drawScale(){
  toggle.textContent=wide?'East lakes':'Reserve map'
  shop.querySelector('h2').textContent=wide?'Gippsland Reserve':'Gippsland waters'
  chart.classList.toggle('wide',wide)
  shop.querySelector('.mapNote').textContent=wide?'Gold arrow = you · Triangles = camps · ? = secret spot. Tap a marker to guide you there.':'Lake detail · Distances compressed. Walk 158 m east to Fernwater, then 156 m north to Silver Reach.'
  list.style.display=wide?'none':''
  shop.querySelector('#fieldInfo').hidden=wide
  centerBtn.hidden=!wide
  centerBtn.textContent=central?'Full reserve':'Central roads'
  if(wide)chart.innerHTML=reserveMap(central)
  else selectSpecies(x< -34||x>230?2:localSchool().index)
 }
 toggle.onclick=()=>{wide=!wide;drawScale()}
 drawScale()
 travelMenu()
 shop.showModal();shop.scrollTop=0
}

// Painted trail markers beside both lakes.
function trailMarker(px,pz,heading,label,height=1.51){
 const y0=ground(px,pz)
 if(height===1.51)put(box,0x6c4b30,px,y0+.83,pz,.11,1.7,.11).castShadow=true
 const panel=document.createElement('canvas');panel.width=512;panel.height=128
 const paint=panel.getContext('2d')
 paint.fillStyle='#123931';paint.fillRect(0,0,512,128)
 paint.strokeStyle='#f0d6a0';paint.lineWidth=6;paint.strokeRect(6,6,500,116)
 paint.font='bold 44px Arial';paint.fillStyle='#fff0ca';paint.textAlign='center';paint.fillText(label,256,80)
 const tex=new T.CanvasTexture(panel);tex.colorSpace=T.SRGBColorSpace
 const sign=mesh(new T.PlaneGeometry(1.66,.415),new T.MeshBasicMaterial({map:tex}))
 sign.rotation.y=heading
 sign.position.set(px+.08*sin(heading),y0+height,pz+.08*cos(heading))
 const back=sign.clone();back.rotation.y+=PI;back.position.set(px-.08*sin(heading),y0+height,pz-.08*cos(heading));scene.add(back)
 if(height===1.51)obstacles.push([px,pz,.29])
}
trailMarker(20.25,-19.1,-PI/2,'FERNWATER')
trailMarker(143.8,-12.8,PI/2,'GUMTREE BEND')
function currency(n){return '$'+n.toLocaleString('en-AU')}
function rarityOf(size,p){
 if(size>=200||p===traits[3]&&size>=53)return 'Trophy'
 const [lo,hi]=p.length,ratio=(size-lo)/(hi-lo)
 return ratio>.93?'Trophy':ratio>.75?'Rare':ratio>.45?'Uncommon':'Common'
}
function atStore(){return !inCoast&&Math.hypot(...storeLocal(0,x,z))<3.6}
function atCamp(){return Math.hypot(x,z-campZ)<7}

const guides=new T.Group()
scene.add(guides)
const rodEyes=[5,7,9,11,13].map((index,i)=>({
 index,radius:.022-i*.0034,
 eye:mesh(new T.TorusGeometry(.022-i*.0034,.0024,6,16),0xb5bcb9,guides),
 stem:mesh(tube,0x454b4d,guides),
 filament:mesh(tube,new T.MeshBasicMaterial({color:0xfff4cc}),guides)
}))
function bridgePart(part,a,b,w){
 part.position.copy(a).lerp(b,.5)
 part.scale.set(w,a.distanceTo(b),w)
 part.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())
}
function threadRod(tip){
 let prev=reelRig.localToWorld(new V(-.06,.045,-.13))
 const side=new V(1,0,0).applyQuaternion(rod.quaternion)
 for(const g of rodEyes){
  const seg=rod.children[g.index]
  const dir=new V(0,1,0).applyQuaternion(seg.quaternion).multiply(rod.scale).applyQuaternion(rod.quaternion).normalize()
  const down=dir.clone().cross(side).normalize()
  const base=g.index===13?tip.clone():rod.localToWorld(seg.position.clone())
  const centre=base.clone().addScaledVector(down,g.radius+.016)
  g.eye.position.copy(centre)
  g.eye.quaternion.setFromUnitVectors(new V(0,0,1),dir)
  bridgePart(g.stem,base,centre.clone().addScaledVector(down,-g.radius),.003)
  bridgePart(g.filament,prev,centre,.0016)
  prev=centre
 }
 return prev
}

// South Camp and the open-air tackle counter
{
 const finish=stageStore(0),h=ground(5,10.5)
 function timber(c,dx,y,dz,w,b,d){
  const m=put(box,c,5+dx,h+y,10.5+dz,w,b,d)
  finishSurface(m.material,y===2.38?maps.roof:y===1.15?maps.steel:maps.cedar,.01)
  m.material.color.multiplyScalar(y===1.15?2.5:1.23)
  m.castShadow=m.receiveShadow=true
 }
 for(const dx of [-1.75,1.75])for(const dz of [-.72,.72])timber(0x735038,dx,1.18,dz,.13,2.36,.13)
 timber(0x285754,0,2.38,0,4.2,.16,2.4)
 timber(0xd7a04d,0,2.22,-1.1,4.16,.19,.1)
 timber(0x775437,0,.5,-.54,3.6,1,.55)
 timber(0xceab7a,0,1,-.54,3.8,.1,.68)
 timber(0x734e39,0,1,.76,3.6,2,.12)
 for(let i=-4;i<=4;i++){
  timber(i%2?0x47858a:0xe49548,i*.36,1.15,-.5,.25,.2,.21)
  timber(0x252b2e,i*.36,1.18,.54,.025,1.82,.025)
 }
 trailMarker(2.65,9.5,PI,'BAIT & TACKLE');finish()

 trailMarker(161.2,-35,0,'SILVER REACH')
}

let guideOn=slotInfo?.guideOn??true,volume=slotInfo?.volume??.32,nextSave=12,nextClick=0,audioCtx
// A single local particle cloud follows the camera without spawning meshes.
const airborne=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xffe3a0,size:.016,transparent:true,opacity:.4,depthWrite:false}))
const airSeed=fieldSeed(17,43)
airborne.geometry.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:288},airSeed),3))
airborne.frustumCulled=false
let breezeAudio,lastMix=-1
function mixAir(){
 if(!breezeAudio)return
 const {gain,filter}=breezeAudio,now=audioCtx.currentTime
 const muted=document.hidden||logbook.open||shop.open
 const surf=inCoast?.45+.3*cos(t*.88):0
 gain.gain.setTargetAtTime(muted?0:volume*(diving?.18:.039+.003*windKph+.11*rainAmount+.095*surf),now,.14)
 filter.frequency.setTargetAtTime(diving?210:430+330*surf+windKph*13+rainAmount*1800+72*sin(t*.57),now,.23)
}
for(const panel of [logbook,shop])new MutationObserver(mixAir).observe(panel,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',mixAir)
function updateAir(day){
 if(Math.abs(t-lastMix)>.24){mixAir();lastMix=t}
 airborne.visible=!diving&&rainAmount<.15&&day>.18
 if(!airborne.visible)return
 const parent=inCoast?coast.scene:scene
 if(airborne.parent!==parent)parent.add(airborne)
 airborne.material.opacity=.38*day*(1-rainAmount*6)
 const p=airborne.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const phase=i*2.4
  p.setXYZ(i,x-6+T.MathUtils.euclideanModulo(i*5.32+t*.24-x,12),feet+1.7+1.6*sin(phase+t*.31),z-6+T.MathUtils.euclideanModulo(i*3.13+t*.13+sin(phase+t*.45)-z,12))
 }
 p.needsUpdate=true
}
function enableEffects(){
 if(!volume||!window.AudioContext)return
 audioCtx??=new AudioContext()
 if(audioCtx.state==='suspended')audioCtx.resume()
 if(!breezeAudio){
  const buf=audioCtx.createBuffer(1,audioCtx.sampleRate*4,audioCtx.sampleRate),samples=buf.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain()
  gain.gain.value=0;src.buffer=buf;src.loop=true;src.connect(filter).connect(gain).connect(audioCtx.destination)
  breezeAudio={gain,filter};src.start();mixAir()
 }
}
for(const ev of ['pointerdown','keydown'])addEventListener(ev,enableEffects,{passive:true})
function fx(name){
 if(!audioCtx||!volume)return
 const duration={splash:.34,bite:.13,land:.48,click:.026,report:.38}[name]
 const count=Math.floor(duration*audioCtx.sampleRate),buf=audioCtx.createBuffer(1,count,audioCtx.sampleRate)
 const samples=buf.getChannelData(0)
 let noise=0
 for(let i=0;i<count;i++){
  noise=noise*.68+(Math.random()-.5)*.32
  if(name==='report'){
   const seconds=i/audioCtx.sampleRate
   samples[i]=volume*(noise*1.9+.36*sin(2*PI*seconds*(105-100*seconds)))*Math.exp(-seconds*16)
   continue
  }
  samples[i]=noise*(1-i/count)*volume*(name==='click'?.38:1.4)
 }
 const src=audioCtx.createBufferSource()
 src.buffer=buf;src.connect(audioCtx.destination);src.start()
}
function saveTrip(){
 if(restoring)return
 if(inCoast){
  const key=slotKey('fh27-trip'),record=JSON.parse(localStorage.getItem(key))
  if(record)localStorage.setItem(key,JSON.stringify({...record,trips,t}))
  nextSave=t+12;return
 }
 localStorage.setItem(slotKey('fh27-trip'),JSON.stringify({version:2,trips,visited:[...visited],x:ride?.v.kind==='boat'?ride.origin[0]:x,z:ride?.v.kind==='boat'?ride.origin[1]:z,t,yaw,pitch,third:ride?ride.oldView:third,stowed,drag:drag.value,guideOn,volume}))
 nextSave=t+12
}
makeCountryside()
buildDealers();dressStores();buildShopTeam();launchRamps();buildAnglers()
const destinations=[
 ['Gumtree Bend',0,0,0],['Tackle counter',4.9,9.1,PI],['South Camp',0,178,PI],
 ['Fernwater',145,-16,PI/2],['Silver Reach',158,-164.4,0],
 ['Lake Wattle',-161,-7,0],['Blackwood Dam',-345,-12,0],['Reed Creek',-257,-40,0],['Beach access',0,465,PI],...extraStops
]
buildLandmarks()
const visited=new Set(slotInfo?.visited||[])
for(const c of catches)if(destinations.some(d=>d[0]===c.water))visited.add(c.water)
const updateFields=createFields(),updateAnimals=createWildlife(),wildlife=reserveWildlife();createDeer()
refractBeds();prepareUnderwaterShadows()
if(slotInfo&&slotInfo.version===1){
 if(Math.hypot((slotInfo.x-38.55)/11.55,(slotInfo.z+16)/15)<1.4||Math.hypot((slotInfo.x-38)/18,(slotInfo.z+44)/7)<1.4){
  slotInfo.x+=120;if(slotInfo.z< -34)slotInfo.z-=128
 }else if(Math.hypot((slotInfo.x+101)/53,(slotInfo.z+48)/39)<1.3||Math.hypot((slotInfo.x+225)/45,(slotInfo.z+48)/34)<1.3||Math.abs(slotInfo.x+167)<15&&Math.abs(slotInfo.z+48)<12){
  slotInfo.x-=slotInfo.x< -181?120:slotInfo.x> -153?60:90
 }
}
if(slotInfo&&!walkable(slotInfo.x,slotInfo.z)){
 const closest=destinations.filter(([,a,b])=>walkable(a,b)).sort(([,a,b],[,c,d])=>Math.hypot(a-slotInfo.x,b-slotInfo.z)-Math.hypot(c-slotInfo.x,d-slotInfo.z))[0]
 if(closest)[,slotInfo.x,slotInfo.z,slotInfo.yaw]=closest
}
if(slotInfo&&walkable(slotInfo.x,slotInfo.z)){
 ;({x,z,t,yaw,pitch,stowed}=slotInfo)
 targetYaw=yaw;targetPitch=pitch;drag.value=slotInfo.drag
 if(slotInfo.third)toggleView()
}else if(career){x=0;z=campZ-5;stowed=true}
feet=ground(x,z)
addEventListener('pagehide',saveTrip)
function openTrip(){
 if(state!=='ready'||logbook.open||shop.open)return
 stopStick()
 for(const k in keys)keys[k]=false
 shop.classList.remove('atlas');shop.classList.add('trip')
 shop.innerHTML='<button id="backTrip" style="float:right">Back</button><small>GIPPSLAND  /  TRIP</small><h2></h2><p></p><button id="saveNow">Save trip</button> <button id="swapTrip"></button><h3>South Camp</h3><button id="restTrip">Rest until dawn</button><p id="campInfo"></p><label><input type="checkbox" id="tipsTrip"> Fishing tips</label><label>Sound effects <input type="range" min="0" max="100" id="fxTrip"></label><p>WASD to walk · Shift to run · Right drag to look · V for camera · H to stow · M for map</p>'
 const find=id=>shop.querySelector(id)
 find('h2').textContent=(career?'Career':'Free Roam')+' · '+currency(balance())
 find('p').textContent=(career?(catches.length?'New species earn $50 extra.':'Land your first fish for a $100 bonus.'):'Explore all five lakes.')+' Each mode has its own autosave.'
 if(career){
  const waters=lakes.filter(l=>!catches.some(c=>c.water===l.name))
  find('p').textContent+=waters.length>lakes.length-3?' Land a fish in any three lakes for $150. Unvisited · '+waters.map(l=>l.name).join(', '):' Three lakes complete!'
 }
 find('#backTrip').onclick=()=>shop.close()
 const garage=document.createElement('button');garage.id='garageBtn';garage.textContent='Garage · Shops · Wildlife'
 garage.onclick=()=>openOutdoors()
 const comps=document.createElement('button')
 comps.id='competitions';comps.textContent=trips.event?'Live standings':'Competitions';comps.onclick=contestMenu
 find('p').after(comps,garage)
 find('#saveNow').onclick=e=>{saveTrip();e.target.textContent='Saved'}
 find('#swapTrip').textContent=career?'Switch to Free Roam':'Switch to Career'
 find('#swapTrip').onclick=()=>{saveTrip();localStorage.setItem('fh27-mode',career?'free':'career');location.reload()}
 find('#restTrip').disabled=!atCamp()
 find('#campInfo').textContent=atCamp()?'South Camp · Reserve trail':'Follow the trail 180 m south of the jetty to the tent.'
 find('#restTrip').onclick=()=>{t+=7200-t%7200;saveTrip();shop.close()}
 campPanel()
 find('#tipsTrip').checked=guideOn
 find('#tipsTrip').onchange=e=>{guideOn=e.target.checked;saveTrip()}
 transferPanel()
 arrangeTrip()
 find('#fxTrip').value=volume*100
 find('#fxTrip').oninput=e=>{volume=e.target.value/100;mixAir();enableEffects();fx('bite');saveTrip()}
 shop.showModal();shop.scrollTop=0
}
scoreBtn.onclick=()=>{if(state!=='charge'){reel=false;contestMenu()}}
talkBtn.onclick=talkToClerk
tripBtn.onclick=openTrip
outdoors.onclick=()=>fieldMode?fieldAction():openOutdoors()
fieldButton.onclick=()=>{if(ride)leaveRide();else setFieldMode('');saveTrip()}
function updateTrip(){
 if(!inCoast&&!swimPoint)discoverTravel()
 tripBtn.disabled=state!=='ready'
 if(state==='ready'&&t>nextSave)saveTrip()
 if(state==='fight'&&battle.slip>.22&&t>nextClick){fx('click');nextClick=t+clamp(.105/battle.slip,.032,.125)}
 else if((windingIn||reel)&&t>nextClick){fx('click');nextClick=t+.14}
 const job=trips.job
 const tip=job&&!job.done&&state==='ready'?jobs[job.id][0]+' · '+job.progress.length+'/'+jobs[job.id][2]+' · '+currency(jobs[job.id][3]):state==='fight'?'Line '+Math.round(condition)+'% · '+Math.floor(t-fightAt)+'s':
 guideOn?({ready:z>452&&z<478&&Math.abs(x)<110?'Beach access · Walk south':atCamp()?'Trip · Rest until dawn':clerkHere()?'Talk to '+clerkHere().name:atStore()?'Tackle · Browse the counter':radiusAt(x,z)>1.45?'Follow the trail · Open Map for directions':stowed?'Equip your rod to fish':!catches.length?'Aim at ripples · Hold to cast, release to throw':'',
 wait:windingIn?'Tap to pause · Watch for a strike':'Tap to retrieve slowly and attract fish',bite:'Strike now!',net:'Tap to net your fish'})[state]:''
 tripStatus.hidden=diving||!!ride||!!fieldMode||!tip
 if(tip&&tripStatus.textContent!==tip)tripStatus.textContent=tip
}

function swimLabel(){return 'Swimming · '+(-swimPoint.y).toFixed(1)+' m · Look up or down and move forward · Surface to return'}
let previousPad=[]
function pollPad(dt){
 const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
 padX=padY=0
 if(!pad){if(previousPad[0])release();previousPad=[];return}
 const down=pad.buttons.map(b=>b.pressed),hit=i=>down[i]&&!previousPad[i]
 const dialog=shop.open?shop:logbook.open?logbook:null
 if(!down[0]&&previousPad[0])release()
 if(dialog){
  const buttons=[...dialog.querySelectorAll('button:enabled')].filter(b=>b.offsetWidth)
  const dir=hit(12)||hit(14)?-1:hit(13)||hit(15)?1:0
  if(dir&&buttons.length)buttons[(buttons.indexOf(document.activeElement)+dir+buttons.length)%buttons.length].focus()
  if(hit(0)&&buttons.includes(document.activeElement))document.activeElement.click()
  if(hit(1)||hit(9))dialog.close()
 }else{
  const axis=i=>Math.abs(pad.axes[i])>.16?pad.axes[i]:0
  padX=axis(0);padY=-axis(1)
  if(axis(2)||axis(3))pan(axis(2)*dt*2,-axis(3)*dt*2)
  if(hit(9))mainMenu()
  if(hit(10))jumpPlayer()
  if(hit(13)&&state==='ready')throwBaitNet()
  if(hit(0)&&!talkBtn.hidden){talkBtn.click();previousPad=down;return}
  if(hit(0)&&!nearAction.hidden){nearAction.click();previousPad=down;return}
  if(hit(0)&&!boardRide.hidden){boardRide.click();previousPad=down;return}
  if(hit(4))backpack()
  if(hit(5))toggleLamp()
  if(hit(0)&&!campUse.hidden){campUse.click();previousPad=down;return}
  if(hit(0)&&!swimPoint)press()
  if(hit(1))diveBtn.click()
  if(hit(2))stowBtn.click()
  if(hit(3))viewBtn.click()
 }
 previousPad=down
}
function journalPages(el,index){
 const tabs=el(logbook,'div','','pages')
 function page(title,draw){
  el(tabs,'button',title).onclick=()=>{
   logbook.querySelector('.spread')?.remove();logbook.querySelector('.entries')?.remove()
   const body=el(logbook,'article','','entries')
   el(body,'h2',title);draw(body);logbook.scrollTop=0
  }
 }
 el(tabs,'button','Catch notes').onclick=()=>openJournal(index)
 page('Species',body=>{
  fish.forEach((f,i)=>{
   const list=catches.map((c,j)=>({...c,j})).filter(c=>c.name===f.name)
   const b=el(body,'button',f.name+' · '+(i===12?'Boat · 300 m offshore':i===11?'Boat · 105 m offshore':i===10?'Boat · 75 m offshore':i>=7?'Ocean':'Freshwater')+' · '+(list.length?list.length+' caught':'Undiscovered'))
   b.disabled=!list.length
   b.onclick=()=>{
    body.replaceChildren();el(body,'h2',f.name)
    for(const c of list.reverse())el(body,'button',c.cm+' cm · '+c.kg+' kg · '+(c.water||c.location||'Gippsland')+' · '+c.date).onclick=()=>openJournal(c.j)
   }
  })
 })
 page('Hunting',body=>{
  el(body,'p',trips.harvests+' deer · '+trips.bucks+' bucks · Best rack '+trips.bestRack+' points')
  el(body,'h3','Wildlife photography')
  for(const name of challenges){
   const p=trips.photos.find(o=>o.name===name)
   el(body,'p',(p?'✓ ':'○ ')+name)
   if(p?.photoId){
    const img=el(body,'img');img.style.width='100%'
    photoStore(false,p.photoId).then(src=>{if(src)img.src=src}).catch(()=>{})
   }
  }
 })
 page('Stats',body=>{
  el(body,'h3',trips.player+' · Day '+(1+Math.floor((t+2100)/7200)))
  el(body,'p',Math.floor(stats.fishing/3600)+' h '+Math.floor(stats.fishing/60)%60+' min '+Math.floor(stats.fishing%60)+' s fishing · '+stats.casts+' casts')
  el(body,'p',catches.length+' caught · '+new Set(catches.map(c=>c.name)).size+' species · '+catches.reduce((a,c)=>a+Number(c.kg||0),0).toFixed(2)+' kg')
  for(const [key,label] of Object.entries({walk:'On foot',bike:'Bike',ute:'Ute',boat:'Boat',swim:'Swimming'}))el(body,'p',label+' · '+(stats[key]/1000).toFixed(3)+' km')
  el(body,'small','Time, casts and distance tracked since the journal update.')
 })
}
const designs={
 Rod:['Graphite','Pinstripe','Two tone'],Reel:['Classic','Contrast','Black spool'],Line:['Fine','Standard','Heavy'],
 Eyelets:['Steel','Gold stems','Dark stems'],Float:['Pear','Pencil','Round'],
 Hat:['Bush hat','Cap','Beanie'],Jacket:['Field jacket','High visibility','Vest'],Boots:['Hiking','Gumboots','Trail']
}
const kitPalette=['#245349','#ffab38','#cb473b','#427dc2','#25303b','#cedbd3','#914c89','#77432e']
function customShop(tab,el){
 el(shop,'p','Included with your gear · Changes save automatically')
 for(const [name,types] of Object.entries(designs)){
  if((tab==='Outfits')!==['Hat','Jacket','Boots'].includes(name))continue
  const heading=el(shop,'h3',name)
  itemPicture(heading,({Rod:'Rods',Reel:'Reels',Boots:'Field',Float:'Rig',Eyelets:'Line'})[name]||name,1,{color:parseInt((styleKit[name+'Color']||kitPalette[0]).slice(1),16)})
  const row=el(shop,'div','','tabs')
  types.forEach((label,i)=>{
   el(row,'button',label,(styleKit[name]??(name==='Line'?1:0))===i?'':'plain').onclick=()=>{
    styleKit[name]=i;applyStyle();saveTrip();openShop(tab)
   }
  })
  const palette=el(shop,'div')
  for(const color of kitPalette){
   const b=el(palette,'button',styleKit[name+'Color']===color?'✓':'')
   b.title=name+' '+color;b.setAttribute('aria-label',b.title);b.style.cssText='background:'+color+';width:30px;height:30px;margin:3px;padding:0;vertical-align:middle;border:1px solid #fff;color:white;text-shadow:0 1px 3px black'
   b.onclick=()=>{styleKit[name+'Color']=color;applyStyle();saveTrip();openShop(tab)}
  }
 }
}
const vestPockets=[]
for(const sign of [-1,1]){
 vestPockets.push(part(angler,box,0x416553,sign*.142,1.135,-.161,.154,.145,.063))
 part(angler,box,0xc09a61,sign*.142,1.188,-.196,.157,.029,.015)
 part(angler,sphere,0xe5cba0,sign*.142,1.16,-.198,.012,.012,.009)
 part(angler,sphere,0x33564c,sign*.173,1.35,-.042,.108,.109,.132)
}
part(angler,box,0xdcba82,0,1.2,-.188,.013,.406,.013)
part(angler,sphere,0xc98b65,0,1.55,-.176,.026,.036,.035)
part(angler,sphere,0x674432,0,1.499,-.153,.064,.012,.009)
const stripe=part(angler,box,0xf9dc6b,0,1.24,.363,.354,.046,.023)
function applyStyle(){
 const s=styleKit,c=angler.children
 c[0].material.color.set(s.JacketColor||0x234842)
 stripe.visible=s.Jacket===1
 for(const p of vestPockets)p.material.color.set(s.JacketColor||0x416553)
 c[3].material.color.set(s.HatColor||0x96703b);c[4].material.color.copy(c[3].material.color)
 c[4].visible=s.Hat!==2;c[4].scale.x=s.Hat===1?.16:.264;c[4].position.z=s.Hat===1?-.085:0
 c[3].scale.y=s.Hat===2?.21:.15
 for(const {arm,leg} of limbs){
  arm.children[0].material.color.set(s.Jacket===2?0xd2b483:s.JacketColor||0x305f54)
  for(const i of [1,3])leg.children[i].material.color.set(s.BootsColor||0x382923)
  leg.children[3].scale.y=[.22,.42,.14][s.Boots||0]
 }
 rod.children.forEach((m,i)=>{
  if(i)m.material.color.set((s.Rod===2?i>7:i%(s.Rod===1?2:4)===1)?s.ReelColor||equipped('Reels').color:s.RodColor||equipped('Rods').color)
 })
 graphite.color.set(s.ReelColor||0x1b303a);trim.color.set(s.Reel===2?0x151515:s.Reel===1?0xff6235:0xe1b85a)
 line.material.uniforms.tint.value.set(s.LineColor||0xfaffda)
 for(const {eye,stem,filament} of rodEyes){
  eye.material.color.set(s.EyeletsColor||0xb5bcb9);stem.material.color.set([0x454b4d,0xe6b853,0x131313][s.Eyelets||0])
  filament.material.color.set(s.LineColor||0xfff4cc)
 }
 bob.children[0].material.color.set(s.FloatColor||0xff401a)
 bob.scale.set(...[[1,1,1],[.62,1.65,.62],[1.35,.82,1.35]][s.Float||0])
}
applyStyle()


trips.parking??={}
restoreParking(false)
buildPostLamps()
trips.lamps=postLamps.map((_,i)=>typeof trips.lamps?.[i]==='boolean'?trips.lamps[i]:true)
trips.fires=campPads.map((_,i)=>!!trips.fires?.[i])
const torch=new T.SpotLight(0xffefce,0,48,.39,.7,1.5)
function toggleLamp(){
 torch.intensity=torch.intensity?0:140
 messageField(torch.intensity?'Flashlight on':'Flashlight off')
}
function aimLamp(world,camera){
 if(!torch.intensity&&torch.parent===null)return
 if(torch.parent!==world)world.add(torch,torch.target)
 torch.position.copy(camera.position);torch.position.y-=.12
 torch.target.position.set(0,0,-9).applyQuaternion(camera.quaternion).add(camera.position)
}
function backpack(){
 if(state!=='ready'||shop.open||logbook.open)return
 stopStick();for(const k in keys)keys[k]=false
 shop.classList.remove('atlas','trip')
 shop.innerHTML='<button style="float:right">Close</button><small>FIELD EQUIPMENT</small><h2>Backpack</h2><div class="hub"></div>'
 shop.querySelector('button').onclick=()=>shop.close()
 function pick(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>{shop.close();fn()};shop.querySelector('.hub').append(b)
 }
 pick(torch.intensity?'Switch light off':'Flashlight',toggleLamp)
 if(!ride||ride.v.kind==='boat'){
  pick(equipped('Rods').name,()=>{setDive(false);setFieldMode('');stowed=false})
  pick('Free hands',()=>{setFieldMode('');stowed=true})
 }
 if(!ride&&!inCoast){
  pick('Camera',()=>setFieldMode('photo'))
  pick('Hunting rifle',()=>setFieldMode('hunt'))
 }
 pick('Change outfit',()=>openShop('Outfits'))
 pick('Fishing gear',()=>openShop())
 shop.showModal()
}
function campPrompt(){
 campUse.hidden=true;campUse.style.cssText=''
 if(inCoast||ride||state!=='ready'||diving)return
 const fireIndex=fireSites.findIndex(p=>Math.hypot(x-p.a,z-p.b)<2.5)
 const fire=fireIndex>=0
 if(!fire){
  const j=postLamps.findIndex(p=>Math.hypot(x-p.a,z-p.b)<2.05)
  if(j>=0){
   campUse.hidden=false
   campUse.textContent=(trips.lamps[j]?'Switch lamp off':'Switch lamp on')+' / E'
   campUse.onclick=()=>{trips.lamps[j]=!trips.lamps[j];updatePostLamps();saveTrip();campPrompt()}
   return
  }
 }
 const i=fire?fireIndex:padNear(x,z)
 if(i<0||!fire&&!campModels[i].visible)return
 const [,a,b]=campPads[i]
 if(!fire&&(!inTent(x,z)||Math.abs(z-b-.6)>1.6||trips.event))return
 if(!fire){
  if(Math.abs(x-a)<.4)return
  const pin=new V(a+Math.sign(x-a)*1.55,ground(a,b)+.72,b+clamp(z-b-1.2*cos(yaw),-.32,1.52)).project(cam)
  if(pin.z>1||Math.abs(pin.x)>1||Math.abs(pin.y)>1)return
  campUse.style.cssText='position:fixed;left:'+clamp((pin.x+1)*50,18,82)+'%;top:'+clamp((1-pin.y)*50,18,78)+'%;transform:translate(-50%,-50%)'
 }
 campUse.hidden=false
 campUse.textContent=(fire?trips.fires[i]?'Put out fire':'Light fire':'Sleep in bed')+' · E'
 campUse.onclick=()=>{
  if(fire){trips.fires[i]=!trips.fires[i];campGlow()}
  else{t+=7200-t%7200;messageField('Rested until 07:00')}
  saveTrip();campPrompt()
 }
}


function tentStudio(){
 shop.classList.remove('atlas','trip')
 shop.innerHTML='<button style="float:right">Back</button><small>CAMP / CANVAS</small><h2>Expedition tent</h2><p>Unlock three roof profiles, fabric patterns and eight colors at every campsite.</p>'
 shop.querySelector('button').onclick=()=>{shop.close();openTrip()}
 function option(label,fn){
  const b=document.createElement('button');b.textContent=label
  b.onclick=()=>{fn();dressTent();saveTrip();refreshKit();tentStudio()};shop.append(b);return b
 }
 if(!trips.tent){
  option('Buy upgrade · '+currency(2500),()=>{if(balance()>=2500)trips.tent={shape:1,pattern:1,color:kitPalette[0]}}).disabled=balance()<2500
 }else{
  for(const [key,list] of Object.entries({shape:['Classic','High peak','Low pitch'],pattern:['Plain','Bands','Check'],color:kitPalette})){
   shop.append(document.createElement('br'))
   list.forEach((value,i)=>{
    const v=key==='color'?value:i
    const b=option((v===trips.tent[key]?'✓ ':'')+(key==='color'?'●':value),()=>trips.tent[key]=v)
    if(key==='color'){b.style.background=value;b.title=value;b.style.color='white'}
   })
  }
 }
 if(!shop.open)shop.showModal()
}
function dressTent(){
 const s=trips.tent
 if(!s)return
 const rise=[.96,1.78,.51][s.shape]
 for(const group of campModels)for(const m of group.children){
  const {roof,fabric,gable}=m.userData
  if(roof){
   m.position.y=2.35+rise*.5;m.rotation.z=-roof*Math.atan2(rise,2.52)
   m.scale.x=Math.hypot(2.52,rise)+.15
  }
  if(gable){m.scale.y=rise/.96;m.position.y=2.31*(1-m.scale.y)}
  if(!fabric&&!gable&&!roof)continue
  const mat=m.material
  mat.color.set(s.color).multiplyScalar(roof?.62:1)
  const pattern=s.pattern
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 canvasPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n canvasPos=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader='varying vec3 canvasPos;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(pattern===1?'diffuseColor.rgb*=.64+.36*step(.35,fract(canvasPos.y*2.));':pattern===2?'diffuseColor.rgb*=.64+.36*mod(floor(canvasPos.y*3.)+floor((canvasPos.x+canvasPos.z)*3.),2.);':''))
  }
  mat.customProgramCacheKey=()=> 'canvas'+pattern;mat.needsUpdate=true
 }
 shadowDirty=true
}
dressTent()
const jobs=[
 ['Mixed bag','Catch 3 different species',3,120],
 ['Lake circuit','Catch fish at 3 different waters',3,165],
 ['Surf report','Land 4 fish at Breakwater Beach',4,180],
 ['Trophy hunt','Land 3 fish measuring at least 45 cm',3,210]
]
function advanceJob(name,water,length){
 const j=trips.job
 if(!j||j.done)return
 const [, ,goal,reward]=jobs[j.id]
 if(j.id===2&&water!=='Breakwater Beach'||j.id===3&&length<45)return
 const key=j.id===0?name:j.id===1?water:j.progress.length
 if(!j.progress.includes(key))j.progress.push(key)
 if(j.progress.length>=goal){j.done=true;j.completedAt=catches.length+1;payout+=reward;trips.jobsDone=(trips.jobsDone||0)+1}
}
function jobsMenu(){
 shop.classList.remove('atlas','trip')
 shop.innerHTML='<button style="float:right">Back</button><small>ANGLERS CLUB</small><h2>Fishing jobs</h2>'
 shop.querySelector('button').onclick=()=>shop.close()
 const current=trips.job
 const summary=document.createElement('p')
 summary.textContent=currency(balance())+' · '+(trips.jobsDone||0)+' completed · Bonus paid with final catch'
 shop.append(summary)
 jobs.forEach(([title,description,total,reward],id)=>{
  const row=document.createElement('div'),info=document.createElement('div'),b=document.createElement('button')
  const active=current?.id===id
  info.textContent=title+' · '+currency(reward)
  const p=document.createElement('p');p.textContent=description+(active?' · '+current.progress.length+'/'+total+(current.done?' paid':''):'')
  info.append(p);row.className='item';row.append(info,b);shop.append(row)
  b.disabled=!!current&&!current.done&&!active
  b.textContent=active&&!current.done?'Cancel':active?'Repeat':'Accept'
  b.onclick=()=>{trips.job=active&&!current.done?null:{id,progress:[]};saveTrip();jobsMenu()}
 })
 if(!shop.open)shop.showModal()
}

const compassNames=['N','NE','E','SE','S','SW','W','NW']
for(let i=-15;i<=63;i++){
 const tick=document.createElement('span')
 tick.style.left=i*15+'px'
 if(i%6===0)tick.textContent=compassNames[(i/6+8)%8]
 if(tick.textContent==='N')tick.style.color='#ffcf65'
 bearingTrack.append(tick)
}
function updateCompass(){
 const angle=((yaw*180/PI)%360+360)%360
 bearingTrack.style.transform='translateX('+(-2*angle)+'px)'
 bearingReadout.textContent=String(Math.round(angle)%360).padStart(3,'0')+'°'
 const dest=destinations[waypoint]
 bearingPin.hidden=!dest||inCoast
 if(!bearingPin.hidden){
  const diff=Math.atan2(dest[1]-x,z-dest[2])-yaw
  const delta=Math.atan2(sin(diff),cos(diff))*360/PI,limit=bearingTape.clientWidth*.36
  bearingPin.style.left='calc(50% + '+clamp(delta,-limit,limit)+'px)'
  bearingPin.textContent=Math.abs(delta)>limit?(delta<0?'◀':'▶'):'◆'
 }
}

function jumpPlayer(){
 if(ride?.v.motor){bikeAction();return}
 if(ride||diving||shop.open||logbook.open||state!=='ready'||vertical!==0)return
 const floor=inCoast?sandHeight(x,z):ground(x,z)
 if(feet<=floor+.03)vertical=inTent(x,z)?2.9:4.85
}
jumpBtn.onclick=jumpPlayer

// Build ribbed membranes from root and edge curves, in fish-local coordinates.
// Preserve the tail node at index 7 so the fight and school animations share it.
function refineFish(f,i){
 const pieces=f.children,body=pieces[0],cat=i===6
 const h=[.34,.23,.31,.29,.37,.215,.18,.31,.23,.215,.36,.23,.275][i]
 const spiny=[2,3,4,7,10].includes(i)
 if(!cat){
  fishProfiles[i]=sculptFish(i,h)
  body.geometry=fishProfiles[i].near
  body.material.vertexColors=true
 }
 const finColor=cat?0x83714a:pieces[7].material.color.clone()
 function sheet(target,count,sample,color){
  const pts=[],idx=[],shade=[]
  for(let j=0;j<=count;j++)for(let k=0;k<=4;k++){
   const u=j/count,v=k/4,n=pts.length/3
   const [a,b,c,q]=sample(u,v,j)
   pts.push(a,b,c);shade.push(q,q,q)
   if(j&&k)idx.push(n-6,n-5,n,n-6,n,n-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const m=new T.MeshStandardMaterial({color,vertexColors:true,side:T.DoubleSide,roughness:.37})
  if(!target)return mesh(geo,m,f)
  target.geometry=geo;target.material=m;target.rotation.set(0,0,0)
  target.scale.setScalar(1);return target
 }
 const ray=(j,v)=>.28+.27*v+(j%3===0?.52:.05)
 if(!cat){
  // Articulate the fork at the peduncle instead of rotating about the belly.
  const tail=sheet(pieces[7],54,(u,v,j)=>{
   const t=2*u-1,lobe=Math.abs(t)
   return [v*(.31+(i===12?.41:i===11?.34:.2)*Math.pow(lobe,i===12?2.5:1.6)+.035*sin(lobe*PI)-.012*(j%3)),t*(.056+v*(i===12?.38:.256)),.013*sin(PI*v)*cos(16*u),ray(j,v)]
  },finColor)
  tail.position.x=.79
  sheet(pieces[8],48,(u,v,j)=>{
   const a=spiny?-.49+u*1.06:i===0?-.37+u*.97:-.14+u*.54
   const base=fishProfiles[i].section(a)[1]
   const height=(.09+.47*sin(PI*Math.pow(u,.65)))*(spiny&&j%3===0?1.19:1)*(spiny?1-.56*Math.exp(-((u-.58)**2)/.005):1)
   return [a+.14*v,base*(.77+(.12+height)*v),.013*sin(12*u)*v,ray(j,v)]
  },finColor)
  sheet(pieces[9],30,(u,v,j)=>[.19+.34*u+.115*v,-fishProfiles[i].section(.19+.34*u)[2]*(.88+v*(.25+.61*sin(PI*u))),.012*v,ray(j,v)],finColor)
  if(i===3||i===4)for(const m of pieces.slice(10))m.visible=false
  if(i===9)pieces[10].visible=false
  if(i===12){
   // Paired yellow finlets run from the dorsal and anal fins to the tail.
   for(const side of [-1,1])for(let n=0;n<7;n++){
    sheet(null,5,(u,v,j)=>{
     const a=.38+n*.065+u*.059
     const edge=fishProfiles[i].section(a)[side===1?1:2]
     return [a+.031*v,side*(edge*.94+v*(.05-.003*n)*sin(PI*u)),.002,ray(j,v)]
    },0xf3bb4b)
   }
  }
  if(i===1||i===5){
   const small=sheet(i===5?pieces[10]:null,18,(u,v,j)=>{
    const a=.51+.164*u
    return [a+.045*v,fishProfiles[i].section(a)[1]*(.78+.2*v)+v*.055*sin(PI*u),0,ray(j,v)]
   },finColor)
   flexFin(small)
  }
 }
 for(const side of [-1,1]){
  const base=side<0?3:6
  if(!cat){
   sheet(pieces[base],30,(u,v,j)=>[-.45+.09*u+v*(.24+.12*sin(u*PI)),-.046-v*(.035+u*.18),side*(fishProfiles[i].flank(-.45+.09*u,-.046)+.008+.088*v),ray(j,v)],finColor)
   sheet(null,21,(u,v,j)=>[-.24+u*.16+v*.13,-h*(.91+v*(.18+.19*sin(u*PI))),side*(.06+.086*v),ray(j,v)],finColor)
  }
  // Raised operculum with a dark trailing edge, lip, nostril and eye highlight.
  const lid=sheet(null,24,(u,v)=>{
   const t=u*2-1,a=-.466-(1-v)*.207*(1-t*t)-.099*t*t+.024*t,b=h*t*.67
   const half=cat?.198:.16*Math.sqrt(1-a*a)*(1-.43*a)
   const z=cat?half*Math.sqrt(Math.max(.01,1-(b/h)**2))+.008+v*.012:fishProfiles[i].flank(a,b)-.003+v*.012
   return [a,b,side*z,(.84+v*.28-t*.36)*(v===1?.83:1)]
  },cat?0x796847:body.material.color.clone())
  lid.material.onBeforeCompile=s=>{
   s.fragmentShader='varying vec3 operculum;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.74,.56),.7*smoothstep(.02,.23,-operculum.y));
    diffuseColor.rgb+=vec3(.025,.03,.03)*pow(abs(sin(operculum.y*84.+operculum.x*39.)),16.);
   `)
   s.vertexShader='varying vec3 operculum;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n operculum=position;')
   s.uniforms.pulse=uniforms.time
   s.vertexShader='uniform float pulse;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z*=1.+.023*sin(pulse*3.8)*smoothstep(-.7,-.46,position.x);')
  }
  if(cat)put(sphere,0xfffefa,-.774,.065,side*.209,.009,.009,.006,f)
  else fishFeatures(f,i,h,side)
 }
}

initReserveLife()
