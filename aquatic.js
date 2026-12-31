'use strict'
// The body is a set of elliptical cross sections, from the lips to the caudal
// peduncle. Width, dorsal and ventral radii are independent for each species.
const fishProfiles=[]
function sculptFish(i,height){
 const compact=[0,2,4,7,10].includes(i),trout=i===1||i===5
 const width=[.195,.131,.139,.163,.182,.149,.205,.133,.15,.124,.152,.139,.186][i]
 const jaw=[-.106,-.025,-.045,-.036,-.062,-.033,-.025,-.087,-.032,-.038,-.093,-.023,-.018][i]
 const nodes=[
  [-1.02,.06,.016,.016,jaw],[-.985,.235,.057,.041,jaw+.008],
  [-.92,.44,.098,.076,jaw*.63],[-.78,.71,height*.56,height*.51,0],
  [-.60,.91,height*(compact?.89:.76),height*.81,.004],
  [-.39,1,height*1.05,height*.94,0],[-.15,.96,height*1.01,height*.99,0],
  [.12,.81,height*(compact?.78:.91),height*(compact?.76:.86),0],
  [.38,.6,height*(compact?.51:.67),height*.54,.012],
  [.64,.33,height*.31,height*.31,.008],[.81,.205,.061,.058,.006],
  [.91,.16,.075,.07,.004],[.944,.01,.007,.007,0]
 ]
 if(i===10)nodes[4][2]*=1.1
 if(trout)nodes[3][2]*=.93
 function section(a){
  let k=0
  while(k<nodes.length-2&&a>nodes[k+1][0])k++
  const p=nodes[k],q=nodes[k+1],u=clamp((a-p[0])/(q[0]-p[0]),0,1)
  function smooth(j){
   const A=nodes[Math.max(0,k-1)][j],B=p[j],C=q[j],D=nodes[Math.min(k+2,nodes.length-1)][j]
   return B+.5*u*(C-A+u*(2*A-5*B+4*C-D+u*(3*(B-C)+D-A)))
  }
  return [width*smooth(1),smooth(2),smooth(3),smooth(4)]
 }
 function flank(a,b){
  const [w,top,bottom,y]=section(a)
  const n=(b-y)/(b>y?top:bottom)
  return w*Math.sqrt(max(0,1-n*n))
 }
 function bodyGeometry(detail){
  const geometry=new T.BufferGeometry(),verts=[],indices=[],colors=[]
  const rows=detail?112:24,cols=detail?168:40
  for(let j=0;j<=cols;j++){
   const a=-1.02+1.964*j/cols
   const [w,top,bottom,y]=section(a)
   for(let k=0;k<rows;k++){
    const theta=2*PI*k/rows,s=sin(theta),b=y+s*(s>0?top:bottom)
    const weight=detail?T.MathUtils.smoothstep(a,-.53,-.34)*(1-T.MathUtils.smoothstep(a,.57,.85)):0
    // Stagger neighbouring scale rows and curl the trailing edge into relief.
    const row=k/4,dy=row-Math.floor(row)-.5
    const arc=j/6+.5*(Math.floor(row)%2)+dy*dy*1.24
    const phase=arc-Math.floor(arc)
    const rise=weight*(.0019*phase+.0013*sin(PI*phase))
    verts.push(a,(w+rise)*cos(theta),b+rise*s)
    const glint=1+weight*(phase-.5)*.18
    colors.push(glint,glint,glint)
    if(!j)continue
    const n=j*rows+k,m=j*rows+(k+1)%rows
    indices.push(n-rows,m-rows,n,n,m-rows,m)
   }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  return geometry
 }
 return {jaw,section,flank,near:bodyGeometry(true),far:bodyGeometry(false)}
}
function setFishDetail(model,index,near){
 if(index!==6)model.children[0].geometry=fishProfiles[index][near?'near':'far']
}
function fishFeatures(f,i,h,side){
 const {flank,jaw}=fishProfiles[i],eyeX=-.753,eyeY=h*.28,z=flank(eyeX,eyeY)
 const iris=f.children[side<0?1:4],pupil=f.children[side<0?2:5]
 const radius=i===7?.058:i===0?.041:.049
 for(const [m,r,offset] of [[iris,radius,.002],[pupil,radius*.64,.014]]){
  m.geometry=sphere;m.position.set(eyeX-(m===pupil?.006:0),eyeY,side*(z+offset))
  m.rotation.set(0,-side*.38,0);m.scale.set(r,r,.017)
  m.material.roughness=.18
 }
 iris.material.color.setHex(i===2?0xd9b246:0xd4c5a5)
 pupil.material.color.setHex(0x081520)
 put(sphere,new T.MeshBasicMaterial({color:0xdfffff}),eyeX-.021,eyeY+.015,side*(z+.027),.008,.008,.006,f)
 const nostril=jaw*.5+.058
 put(sphere,0x28241d,-.905,nostril,side*(flank(-.905,nostril)+.003),.013,.006,.005,f)
 function seam(curve,r,color){
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(curve),20,r,6,false),color,f)
 }
 const lips=[]
 for(let k=0;k<=10;k++){
  const a=-1.016+k*(i===3||i===9?.024:.018),b=jaw-.021*sin(k*.24)+.02*k/10
  lips.push(new V(a,b,side*(flank(a,b)+.004)))
 }
 seam(lips,.0065,0x39251c)
 seam(lips.map(p=>new V(p.x,p.y-.013,p.z*.96)),.009,i===0?0xc38359:0xb49c81)
 if(i===0)seam([lips[5],lips[5].clone().add(new V(.018,-.045,side*.02)),lips[5].clone().add(new V(.09,-.093,side*.025))],.005,0xb6844a)
 const crease=[]
 for(let j=0;j<=18;j++){
  const u=j/9-1,a=-.454-.102*u*u+.024*u,b=h*.67*u
  crease.push(new V(a,b,side*(flank(a,b)+.007)))
 }
 seam(crease,.0036,0x49352b)
}


function flexFin(m){
 const offset=m.position.x
 m.material.onBeforeCompile=s=>{
  s.uniforms.timeFin=uniforms.time
  s.uniforms.mount={value:offset}
  s.vertexShader='uniform float timeFin,mount;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float along=position.x+mount;
   transformed.z-=.055*sin(8.*timeFin-3.*along)*smoothstep(.15,.96,along);`)
 }
 m.material.customProgramCacheKey=()=>'ray-fin'
}


// Baitfish, suspended silt, bubbles and columns of light are shared between
// the reef and inland waters. Keep the moving shoals in world coordinates.
function waterColumn(){
 const group=new T.Group(),rand=fieldSeed(711,14)
 const particles=new T.BufferGeometry(),locations=[]
 for(let i=0;i<1700;i++)locations.push(rand()*22,rand()*10,rand()*22)
 particles.setAttribute('position',new T.Float32BufferAttribute(locations,3))
 const spray=new T.Points(particles,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float time,day;
   varying float opacity;
   void main(){
    vec3 p=position+vec3(.14*time+.1*sin(time+position.x),time*.055,.08*cos(time+position.z));
    p=mod(p-cameraPosition,vec3(22.,10.,22.))-vec3(11.,5.,11.);
    opacity=(.12+.22*abs(sin(position.y*9.+time*.7)))*day*(1.-smoothstep(2.,11.,length(p)))*step(cameraPosition.y+p.y,-.08);
    gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
    gl_PointSize=clamp(13./max(1.,gl_Position.w),1.,6.);
   }`,
  fragmentShader:`varying float opacity;void main(){
   gl_FragColor=vec4(.68,.92,.89,opacity*(1.-smoothstep(.08,.49,length(gl_PointCoord-.5))));
  }`
 }))
 spray.frustumCulled=false;spray.renderOrder=6;group.add(spray)
 const rays=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 dir;
   void main(){
    vec3 r=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
    dir=r*mat3(viewMatrix);gl_Position=vec4(position.xy,0.,1.);
   }`,
  fragmentShader:`
   uniform float time,day,overcast;varying vec3 dir;
   void main(){
    vec3 v=normalize(dir);
    float y=smoothstep(-.69,.6,v.y);
    float a=atan(v.x,-v.z)+.38*v.y;
    float phase=cameraPosition.x*.27+cameraPosition.z*.11+time*.22;
    float g=sin(17.*a+phase)+.46*sin(33.*a-phase)+.28*cos(53.*a+phase*2.+.4*sin(6.*v.y+time*.4));
    float bands=pow(max(0.,.42+.34*g),3.)+.16*max(0.,sin(96.*a+phase));
    float mist=(.085+.32*bands)*y*day*(1.-overcast*.77)*exp(.16*cameraPosition.y);
    gl_FragColor=vec4(.48,.91,.84,mist);
   }`
 }),group)
 rays.frustumCulled=false;rays.renderOrder=7
 // One indexed mesh per baitfish, with forked tails, dark backs and silver flanks.
 const vertices=[],colours=[],faces=[]
 for(const [j,[a,r]] of [[-.58,.018],[-.44,.089],[-.21,.139],[.04,.128],[.28,.067],[.43,.028],[.55,.008]].entries()){
  for(let k=0;k<8;k++){
   const n=vertices.length/3,b=k*PI/4,m=k===7?n-7:n+1
   vertices.push(a,sin(b)*r,cos(b)*r*.63)
   colours.push(...(sin(b)>.6?[.08,.24,.26]:sin(b)<-.5?[.93,.9,.71]:[.48,.77,.81]))
   if(j)faces.push(n-8,n,m,m,m-8,n-8)
  }
 }
 vertices.push(.4,.02,0,.66,.176,0,.586,0,0,.66,-.176,0,.4,-.02,0)
 for(let j=0;j<5;j++)colours.push(.7,.53,.19)
 faces.push(56,57,58,56,58,60,58,59,60)
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 geom.setIndex(faces);geom.computeVertexNormals()
 const minnows=new T.InstancedMesh(geom,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.31,vertexColors:true}),84)
 minnows.frustumCulled=false;group.add(minnows)
 minnows.material.onBeforeCompile=s=>{
  s.uniforms.timeFry=uniforms.time
  s.vertexShader='uniform float timeFry;varying vec3 fry;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fry=position;transformed.z+=.095*smoothstep(.08,.66,position.x)*sin(timeFry*13.+instanceMatrix[3].x*5.);')
  s.fragmentShader='varying vec3 fry;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=.06+.94*smoothstep(.026,.044,length(fry.xy-vec2(-.412,.026)));')
 }
 const air=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshPhongMaterial({color:0x8fdfed,transparent:true,opacity:.24,depthWrite:false,specular:0xffffff,shininess:80}),54)
 group.add(air);air.frustumCulled=false
 const root=new V(999,999,999),obj=new T.Object3D()
 const offsets=Array.from({length:84},()=>[rand()*2-1,rand()-.5,rand()*2-1,rand()])
 return function(world,camera){
  const eye=camera.position
  if(group.parent!==world||root.distanceTo(eye)>11){
   world.add(group);world.userData.column=group;root.copy(eye).addScaledVector(camera.getWorldDirection(new V()),5)
  }
  let count=0
  for(let k=0;k<4;k++){
   const u=t*(.29+k*.036)+k*2.64
   const a=root.x+3.5*sin(u)+sin(k)*4,b=root.z+2.1*sin(u*1.53)+cos(k)*1.5
   const floor=depthAt(a,b)
   if(floor<.7)continue
   const py=clamp(root.y+.8*cos(u*.8)-k*.35,-floor+.48,-.55)
   const heading=Math.atan2(3.21*cos(1.53*u),-3.5*cos(u))
   for(let j=0;j<21;j++){
    const [dx,dy,dz,seed]=offsets[k*21+j]
    obj.position.set(a+dx*1.38,py+dy*.72+.09*sin(t*2+seed*8),b+dz*.86)
    if(obj.position.distanceToSquared(eye)<1.9)obj.position.y-=.62
    if(obj.position.y<.12-depthAt(obj.position.x,obj.position.z))continue
    obj.rotation.set(0,heading+.16*sin(t*10+seed*6),.09*sin(t*2+dx),'YXZ')
    obj.scale.setScalar(.094+seed*.12);obj.updateMatrix();minnows.setMatrixAt(count++,obj.matrix)
   }
  }
  minnows.count=count;minnows.instanceMatrix.needsUpdate=true
  for(let j=0;j<54;j++){
   const k=Math.floor(j/18),u=(t*.19+j*.0556)%1
   const a=root.x+2.2*cos(k*3),b=root.z+2*sin(k*2)
   obj.position.set(a+.1*sin(u*19+j)+.18*u,-depthAt(a,b)*(1-u),b+.14*cos(u*22+j))
   obj.scale.setScalar(.006+.017*u*(1+sin(j*23))*.5)
   obj.updateMatrix();air.setMatrixAt(j,obj.matrix)
  }
  air.instanceMatrix.needsUpdate=true
 }
}
