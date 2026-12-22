import sys; sys.path.insert(0,'/home/user/arte')
from lib import *
YAW=30
def corpo_mat(expr):
    m=bpy.data.materials.new('corpo'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    b=[n for n in N if n.type=='BSDF_PRINCIPLED'][0]
    img=bpy.data.images.load(f'/home/user/arte/tex/{expr}.png')
    tc=N.new('ShaderNodeTexCoord'); sep=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sep.inputs[0])
    def math_(op,a,bv):
        n=N.new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((a,bv)):
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: L.new(v,n.inputs[i])
        return n.outputs[0]
    u=math_('ADD',math_('DIVIDE',sep.outputs[0],3.1),.5); v=math_('ADD',math_('DIVIDE',sep.outputs[2],2.95),.5)
    cb=N.new('ShaderNodeCombineXYZ'); L.new(u,cb.inputs[0]); L.new(v,cb.inputs[1])
    t=N.new('ShaderNodeTexImage'); t.image=img; t.extension='EXTEND'; L.new(cb.outputs[0],t.inputs[0])
    # normal no espaço do objeto: frente = -Y
    sn=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'],sn.inputs[0])
    f=math_('MULTIPLY',sn.outputs[1],-1)
    mr=N.new('ShaderNodeMapRange'); L.new(f,mr.inputs[0]); mr.inputs[1].default_value=.35; mr.inputs[2].default_value=.75
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(mr.outputs[0],mx.inputs[0])
    ci=[i for i in mx.inputs if i.type=='RGBA']; ci[0].default_value=lin('#17a567'); L.new(t.outputs[0],ci[1])
    co=[o for o in mx.outputs if o.type=='RGBA'][0]
    L.new(co,b.inputs['Base Color']); L.new(co,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.38
    b.inputs['Roughness'].default_value=.28; b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.15
    return m
def corpo(expr,parent):
    # caixa bem arredondada, com leve afinamento embaixo como na arte
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((v.co.x*3.1,v.co.y*2.05,v.co.z*2.95))
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.62,segments=12,profile=.5,affect='EDGES')
    for v in bm.verts:
        k=1-.035*(1-(v.co.z/1.475)); v.co.x*=k; v.co.y*=k
    o=_bmo(bm); return link(o,corpo_mat(expr),parent)
def _bmo(bm):
    me=bpy.data.meshes.new('corpo'); bm.to_mesh(me); bm.free(); return bpy.data.objects.new('corpo',me)
VERDE='#17a567'
def pele(): return mat('pele',VERDE,.3,sss=.15,coat=.25,emit=.18)
def bota(parent,m): # perna: origem no quadril
    cyl(m,(0,0,-.3),.27,.8,bev=.02,parent=parent); sph(m,(0,0,.08),.27,parent=parent)
    sph(m,(0,-.12,-.78),.4,(1,1.35,.72),parent=parent)
def mao(parent,m):  # punho fechado
    sph(m,(0,0,0),.34,(1,.95,.95),parent=parent)
    for i in range(3): sph(m,(.2,-.12,.18-.17*i),.16,(1,1.2,.8),parent=parent)
    sph(m,(.02,-.28,.05),.15,(1,1,1.25),rot=(0,20,0),parent=parent)
def monta(expr='determinado',cam=4.6,res=512,samples=24,center=(0,0,0)):
    reset(res,samples,cam,8,center); return empty((0,0,0),None,(0,0,YAW))
if __name__=='__main__':
    q=sys.argv[1:]
    for e in ['determinado','feliz','comemorando','triste','uau','piscando']:
        if q and e not in q: continue
        r=monta(); corpo(e,r); shot(f'/home/user/arte/out/corpo_{e}.png')
    if not q or 'membros' in q:
        r=monta(); g=empty((0,0,0),r); bota(g,pele()); shot('/home/user/arte/out/perna.png')
        r=monta(); mao(r,pele()); shot('/home/user/arte/out/mao.png')
        r=monta(); m=pele(); tube(m,[(0,0,.45),(.02,0,0),(0,0,-.45)],.2,parent=r); shot('/home/user/arte/out/braco.png')
