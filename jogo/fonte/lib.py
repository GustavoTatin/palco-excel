import bpy, math, os, sys
from mathutils import Vector, Matrix, Euler
import bmesh
def reset(res=512, samples=24, scale=4.0, elev=8, center=(0,0,0)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples
    s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True
    s.cycles.max_bounces=6; s.cycles.transparent_max_bounces=6
    s.render.film_transparent=True
    s.render.resolution_x=s.render.resolution_y=res
    s.view_settings.view_transform='Standard'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.render.use_persistent_data=True
    w=bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True
    bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND']
    bg=bg[0] if bg else w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value=(0.50,0.58,0.80,1); bg.inputs[1].default_value=0.55
    out=[n for n in w.node_tree.nodes if n.type=='OUTPUT_WORLD']
    out=out[0] if out else w.node_tree.nodes.new('ShaderNodeOutputWorld')
    w.node_tree.links.new(bg.outputs[0],out.inputs[0])
    cam=bpy.data.cameras.new('C'); cam.type='ORTHO'; cam.ortho_scale=scale
    co=bpy.data.objects.new('C',cam); s.collection.objects.link(co); s.camera=co
    e=math.radians(elev); d=20
    co.location=Vector(center)+Vector((0,-d*math.cos(e),d*math.sin(e)))
    co.rotation_euler=(math.pi/2-e,0,0)
    def area(loc,power,size,col,target=(0,0,0)):
        L=bpy.data.lights.new('L','AREA'); L.energy=power; L.size=size; L.color=col
        o=bpy.data.objects.new('L',L); s.collection.objects.link(o); o.location=Vector(center)+Vector(loc)
        o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
    area((-5,-7,8),950,4,(1,.93,.82)); area((6,-6,2),220,5,(.75,.85,1)); area((4,6,6),900,3,(.8,.9,1)); area((-6,5,2),350,3,(1,.8,.6))
    return s
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
_m={}
def mat(name,color,rough=.35,metal=0,sss=0,emit=0,alpha=1,coat=0,trans=0,emitc=None):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]; I=b.inputs
    c=lin(color) if isinstance(color,str) else color
    I['Base Color'].default_value=c; I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.3,.3,.3); I['Subsurface Scale'].default_value=.5
    if emit: I['Emission Color'].default_value=lin(emitc) if emitc else c; I['Emission Strength'].default_value=emit
    if coat: I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08
    if trans: I['Transmission Weight'].default_value=trans; I['IOR'].default_value=1.15
    I['Alpha'].default_value=alpha
    return m
def link(o,m=None,parent=None,smooth=True):
    if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    if parent: o.parent=parent
    return o
def empty(loc=(0,0,0),parent=None,rot=(0,0,0)):
    o=bpy.data.objects.new('E',None); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]
    if parent: o.parent=parent
    return o
def _bm(bm,name):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return bpy.data.objects.new(name,me)
def tr(o,loc,rot,sc):
    o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]; o.scale=sc if hasattr(sc,'__len__') else (sc,)*3; return o
def sph(m,loc=(0,0,0),r=1,sc=(1,1,1),rot=(0,0,0),parent=None,seg=40):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r); o=_bm(bm,'s'); tr(o,loc,rot,sc); return link(o,m,parent)
def box(m,loc=(0,0,0),size=(1,1,1),bev=.1,rot=(0,0,0),parent=None,seg=5):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(size)*.499),segments=seg,profile=.5,affect='EDGES')
    o=_bm(bm,'b'); tr(o,loc,rot,1); return link(o,m,parent)
def cyl(m,loc=(0,0,0),r=.5,h=1,r2=None,bev=.04,rot=(0,0,0),parent=None,seg=48,sc=(1,1,1)):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else max(r2,.0001),depth=h)
    if bev:
        ed=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6 and len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)]
        if ed: bmesh.ops.bevel(bm,geom=ed,offset=bev,segments=4,profile=.5,affect='EDGES')
    o=_bm(bm,'c'); tr(o,loc,rot,sc); return link(o,m,parent)
def tor(m,loc=(0,0,0),R=.5,r=.1,rot=(0,0,0),parent=None,sc=(1,1,1),arc=360,seg=64):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=6; cu.use_fill_caps=True
    sp=cu.splines.new('POLY'); n=seg if arc>=360 else max(6,int(seg*arc/360)); k=n if arc>=360 else n+1
    sp.points.add(k-1)
    for i in range(k):
        a=math.radians(arc)*i/n; sp.points[i].co=(R*math.cos(a),R*math.sin(a),0,1)
    sp.use_cyclic_u=arc>=360
    o=bpy.data.objects.new('t',cu); tr(o,loc,rot,sc); link(o,m,parent,False); return o
def tube(m,pts,r=.1,rads=None,loc=(0,0,0),rot=(0,0,0),parent=None,res=8,sc=(1,1,1)):
    cu=bpy.data.curves.new('tb','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=8; cu.use_fill_caps=True; cu.resolution_u=res
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for i,p in enumerate(pts):
        b=sp.bezier_points[i]; b.co=p; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=rads[i] if rads else 1
    o=bpy.data.objects.new('tb',cu); tr(o,loc,rot,sc); link(o,m,parent,False); return o
def extr(m,pts,depth=.1,bev=.03,loc=(0,0,0),rot=(0,0,0),parent=None,sc=(1,1,1),bezier=False,holes=()):
    """contorno 2D (x,z) extrudado em y"""
    cu=bpy.data.curves.new('x','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth/2; cu.bevel_depth=bev; cu.bevel_resolution=4
    for P in (pts,)+tuple(holes):
        if bezier:
            sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(P)-1)
            for i,p in enumerate(P):
                b=sp.bezier_points[i]; b.co=(p[0],p[1],0); b.handle_left_type=b.handle_right_type='AUTO'
        else:
            sp=cu.splines.new('POLY'); sp.points.add(len(P)-1)
            for i,p in enumerate(P): sp.points[i].co=(p[0],p[1],0,1)
        sp.use_cyclic_u=True
    g=empty(loc,parent,rot); g.scale=sc if hasattr(sc,'__len__') else (sc,)*3
    o=bpy.data.objects.new('x',cu); o.rotation_euler=(math.pi/2,0,0); link(o,m,g,False); return g
_font=[None]
FONT='/home/user/arte/fonte.ttf'
FONT2='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def text(m,s,size=.5,depth=.03,loc=(0,0,0),rot=(0,0,0),parent=None,bev=.008):
    cu=bpy.data.curves.new('tx','FONT'); cu.body=s; cu.size=size; cu.extrude=min(depth,.02); cu.offset=0; cu.align_x='CENTER'; cu.align_y='CENTER'
    FF=FONT2 if s in 'Σ≥' else FONT; f=[f for f in bpy.data.fonts if FF.split('/')[-1] in f.filepath]; cu.font=f[0] if f else bpy.data.fonts.load(FF)
    g=empty(loc,parent,rot); o=bpy.data.objects.new('tx',cu); o.rotation_euler=(math.pi/2,0,0); link(o,m,g,False); return g
def shot(path):
    s=bpy.context.scene; s.render.filepath=path; bpy.ops.render.render(write_still=True)

def kf(L,x):
    i=int(max(0,min(len(L)-1,x))); f=max(0,min(1,x-i)); f=f*f*(3-2*f); return L[i]+(L[min(i+1,len(L)-1)]-L[i])*f
