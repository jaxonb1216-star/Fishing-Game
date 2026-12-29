import bpy,math,json,os
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
out={}
for i,(name,base,fin,h) in enumerate([('Common carp',0xb58b43,0xb1642f,.34),('Rainbow trout',0x789c94,0x996754,.23),('Redfin perch',0x829549,0xdb4822,.31),
    ('Australian bass',0x657c61,0x465645,.29),('Golden perch',0xcba63e,0xb8782f,.37),('Brown trout',0x9f773f,0xa45f31,.215)]):
    parts=[]
    def mesh(v,f,c):
        m=bpy.data.meshes.new(name)
        m.from_pydata(v,[],f)
        o=bpy.data.objects.new(name,m)
        bpy.context.collection.objects.link(o)
        o.location.z=i
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=tuple(((c>>k&255)/255)**2.2 for k in [16,8,0])+(1,)
        m.materials.append(mat)
        m.calc_loop_triangles()
        parts.append([v,[list(t.vertices) for t in m.loop_triangles],c])
    def body(x,y,z,a,b,d,c,taper=False):
        v=[];f=[]
        for j in range(25):
            u=cos(j*pi/24);r=sin(j*pi/24)*(1-.43*u if taper else 1)
            for k in range(20):
                v.append((x+a*u,y+b*r*cos(k*pi/10),z+d*r*sin(k*pi/10)))
                p=j*20+k;q=j*20+(k+1)%20
                if j:f.append((p-20,p,q,q-20))
        mesh(v,f,c)
    body(0,0,0,1,.16,h,base,True)
    for s in [-1,1]:
        body(-.75,.128*s,.075,.061,.03,.061,0xffdd88)
        body(-.76,.15*s,.075,.037,.02,.037,0x111822)
        mesh([(-.46,.14*s,0),(-.08,.24*s,-.22),(-.22,.15*s,-.02)],[(0,1,2)],fin)
    for points in [[(.72,.03),(1.32,.32),(1.21,0),(1.32,-.32),(.72,-.03)],[(-.48,h*.8),(-.15,h*1.57),(.53,h*.51)],[(-.25,-h*.7),(.18,-h*1.44),(.18,-h*.6)]]:
        mesh([(x,0,z) for x,z in points],[tuple(range(len(points)))],fin)
    if i in (3,4):
        for ray in range(8):
            x=-.52+ray*.085
            mesh([(x,0,h*.88),(x+.076,0,h*(1.22+.3*sin(ray*.4))),(x+.13,0,h*.8)],[(0,1,2)],fin)
    if i==5:
        mesh([(.50,0,.11),(.59,0,.19),(.71,0,.085)],[(0,1,2)],fin)
    out[name]=parts
path=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(path,'River fish.blend'))
open(os.path.join(path,'fish.js'),'w').write('const models='+json.dumps(out,separators=(',',':'))+';')
bpy.ops.export_scene.gltf(filepath=os.path.join(path,'fish.glb'))

