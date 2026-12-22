import sys; sys.path.insert(0,'/home/user/arte')
from lib import *; import celo
RAR=['comum','raro','epico','lendario']
def P(r):
    return dict(
     comum=dict(la=mat('la','#c3ccd6',.32,metal=.75,emit=.06),gu=mat('gu','#8d6a45',.5,emit=.05),de=mat('de','#a7adb8',.4,metal=.6,emit=.05),pa=mat('pa','#8a5a33',.6,emit=.08),pb=mat('pb','#a9774a',.6,emit=.08),em=mat('em','#f0e2c0',.5,emit=.25)),
     raro=dict(la=mat('la','#8fd0ff',.18,metal=.55,emit=.16),gu=mat('gu','#dfe8f2',.22,metal=.85,emit=.1),de=mat('de','#dfe8f2',.22,metal=.85,emit=.1),pa=mat('pa','#2468c8',.35,emit=.14,coat=.4),pb=mat('pb','#3f8cf0',.35,emit=.14,coat=.4),em=mat('em','#ffffff',.4,emit=.45)),
     epico=dict(la=mat('la','#c58bff',.1,emit=.42,coat=1),gu=mat('gu','#ffcf5a',.22,metal=.8,emit=.15),de=mat('de','#ffcf5a',.22,metal=.8,emit=.15),pa=mat('pa','#5d2bb8',.3,emit=.16,coat=.5),pb=mat('pb','#8a4be8',.3,emit=.16,coat=.5),em=mat('em','#ffe27a',.3,emit=.6)),
     lendario=dict(la=mat('la','#ffe08a',.14,metal=.55,emit=.36),gu=mat('gu','#e8303f',.12,coat=1,emit=.25),de=mat('de','#ffbf3a',.2,metal=.85,emit=.2),pa=mat('pa','#ffbf3a',.2,metal=.8,emit=.2),pb=mat('pb','#ffd873',.2,metal=.75,emit=.2),em=mat('em','#c0182c',.2,emit=.35,coat=1)))[r]
def couro(): return mat('co','#5a3420',.6,emit=.05)
def espada(p,m,n):
    w=.30+.03*n; L=2.25+.12*n
    extr(m['la'],[(-w,0),(-w*1.05,L*.55),(-w*.8,L*.82),(0,L),(w*.8,L*.82),(w*1.05,L*.55),(w,0)],.10,.06,(0,0,.35),parent=p)
    box(mat('sl','#ffffff',.3,emit=.35),(0,-.12,.35+L*.38),(.08,.05,L*.62),.02,parent=p)
    # guarda em forma de Σ deitado
    tube(m['gu'],[(-.75,0,.42),(-.4,0,.22),(0,0,.3),(.4,0,.22),(.75,0,.42)],.13,[1.4,1,1.2,1,1.4],parent=p)
    cyl(couro(),(0,0,-.12),.11,.72,parent=p); sph(m['de'],(0,0,-.6),.24,parent=p); text(m['em'],'Σ',.52,.04,(0,-.22,.3),parent=p,bev=.02)
    if n>=2:
        for s in(-1,1): sph(m['gu'] if n==3 else m['la'],(s*.8,-.02,.5),.14,parent=p)
def martelo(p,m,n):
    cyl(couro(),(0,0,.65),.12,2.7,parent=p); sph(m['de'],(0,0,-.75),.2,parent=p)
    s=.95+.06*n; box(m['pa'] if n else m['de'],(0,0,2.0),(1.75*s,.9*s,.95*s),.14,parent=p)
    for q in(-1,1): box(m['la'],(q*.82*s,0,2.0),(.3,1.02*s,1.08*s),.08,parent=p)
    cyl(mat('dc','#3a2418',.5,emit=.05),(0,-.46*s,2.0),.40,.1,rot=(90,0,0),parent=p); text(m['em'],'$',.86,.05,(0,-.55*s,1.99),parent=p,bev=.02)
    if n>=2: cyl(m['de'],(0,0,2.62+.05*n),.2,.5,0,0,parent=p)
def arco(p,m,n):
    tube(m['pa'],[(-.35,0,1.75),(.02,0,1.45),(.38,0,.75),(.28,0,0),(.38,0,-.75),(.02,0,-1.45),(-.35,0,-1.75)],.13,[.5,.9,1.15,1.3,1.15,.9,.5],parent=p)
    tube(mat('fi','#fff6dd',.5,emit=.4),[(-.33,0,1.72),(-.36,0,0),(-.33,0,-1.72)],.025,parent=p)
    tor(m['de'],(.55,0,0),.33,.07,(90,0,0),p); sph(mat('lt','#9fe6ff',.05,emit=.35,coat=1),(.55,0,0),.3,(1,.2,1),parent=p)
    for s in(-1,1): sph(m['de'],(.36,0,s*.8),.17,(1,1,1.5),parent=p); 
    if n>=2:
        for s in(-1,1): cyl(m['la'],(.52,0,s*1.05),.13,.6,0,0,(0,90 if s>0 else 90,0),p)
def escudo_se(p,m,n):
    A=[(-1,.95),(0,1.12),(1,.95),(.95,.0),(.6,-.75),(0,-1.25),(-.6,-.75),(-.95,0)]
    extr(m['de'],A,.18,.07,parent=p,bezier=False)
    e=.82; extr(m['pa'],[(0,.92),(-.82,.78),(-.78,0),(-.5,-.62),(0,-1.02)],.1,.03,(0,-.13,0),parent=p); extr(m['pb'],[(0,.92),(.82,.78),(.78,0),(.5,-.62),(0,-1.02)],.1,.03,(0,-.13,0),parent=p)
    extr(m['em'] if n!=3 else mat('emb','#fff3d6',.4,emit=.35),[(0,.66),(.62,0),(0,-.66),(-.62,0)],.08,.03,(0,-.24,.05),parent=p); text(mat('se','#2a160c',.6),'SE',.66,.04,(0,-.32,.05),parent=p,bev=.012)
def escudo_seerro(p,m,n):
    cyl(m['de'],(0,0,0),1.1,.2,bev=.08,rot=(90,0,0),parent=p); cyl(m['pa'],(0,-.08,0),.9,.16,bev=.04,rot=(90,0,0),parent=p); sph(m['pb'],(0,-.1,0),.62,(1,.4,1),parent=p)
    box(m['em'],(0,-.36,.12),(.17,.1,.5),.05,parent=p); sph(m['em'],(0,-.36,-.3),.12,parent=p)
    for i in range(8): a=i*math.pi/4; sph(m['de'],(1.0*math.cos(a),-.12,1.0*math.sin(a)),.1,parent=p)
def hold():
    m=bpy.data.materials.new('h'); m.use_nodes=True; nt=m.node_tree; h=nt.nodes.new('ShaderNodeHoldout'); o=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; nt.links.new(h.outputs[0],o.inputs[0]); return m
def corpo_hold(p):
    o=celo.corpo('feliz',p); o.data.materials.clear(); o.data.materials.append(hold())
def elmo_maximo(p,m,n): # elmo alto com pluma em seta para cima
    g=empty((0,0,1.36),p); g.scale=(1.0,.92,1)
    cyl(m['de'],(0,0,.04),1.12,.2,bev=.07,parent=g); sph(m['de'] if n else m['la'],(0,0,.1),.98,(1,1,.92),parent=g)
    box(m['gu'] if n!=3 else m['pb'],(0,-.0,.5),(.2,1.9,.95),.09,parent=g)
    for s in(-1,1): sph(m['pb'],(s*.98,-.1,.22),.17,parent=g)
    pl=mat('pl',['#a0442f','#2e7df0','#a04bff','#e8303f'][n],.6,emit=.2)
    tube(pl,[(0,-.25,1.0),(0,.1,1.5),(0,.75,1.55),(0,1.15,1.0)],.2,[.7,1.5,1.4,.4],parent=g); extr(m['em'],[(0,.42),(.33,.05),(.13,.05),(.13,-.3),(-.13,-.3),(-.13,.05),(-.33,.05)],.08,.02,(0,-1.0,.42),(-14,0,0),g)
    if n==3:
        for i in range(-2,3): cyl(m['pb'],(.42*i,-.98+.12*abs(i),.42+.0*i),.09,.42,0,0,parent=g)
def elmo_minimo(p,m,n): # chapéu de ferro baixo, com nasal
    g=empty((0,0,1.36),p)
    cyl(m['de'],(0,0,.06),1.5,.1,bev=.05,parent=g); cyl(m['de'],(0,0,.12),1.42,.22,.9,.04,parent=g); sph(m['la'] if n<2 else m['pa'],(0,0,.15),.92,(1,1,.62),parent=g); tor(m['gu'],(0,0,.24),.92,.08,parent=g)
    sph(m['em'],(0,-.92,.28),.15,(1,.6,1),parent=g); cyl(m['gu'],(0,0,.75),.12,.3,.04,.02,parent=g)
    if n>=2:
        for s in(-1,1): tube(m['pb'],[(s*.85,0,.3),(s*1.35,.05,.55),(s*1.45,.05,1.05)],.17,[1.2,.9,.15],parent=g)
def faixa(m,z0,z1,esc,p,rasgo=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((v.co.x*3.1*esc,v.co.y*2.05*esc*1.02,v.co.z*2.95*esc))
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.62*esc,segments=12,profile=.5,affect='EDGES')
    for v in bm.verts:
        k=1-.035*(1-(v.co.z/1.475)); v.co.x*=k; v.co.y*=k
    for z,no in((z0,(0,0,-1)),(z1,(0,0,1))): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,z),plane_no=no,clear_outer=True)
    me=bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('f',me); link(o,m,p); md=o.modifiers.new('s','SOLIDIFY'); md.thickness=.09; md.offset=1; return o
def ombro(m,m2,p,s):
    g=empty((s*1.55,0,.05),p); sph(m,(s*.02,0,0),.52,(.8,1.05,.8),parent=g); sph(m2,(s*.12,0,-.25),.44,(.8,1,.7),parent=g); return g
def armadura_contse(p,m,n): # placas: uma a mais por raridade
    faixa(m['pa'],-1.6,-.72,1.03,p); faixa(m['de'],-.8,-.68,1.055,p); faixa(couro(),-1.22,-1.05,1.06,p)
    box(m['de'],(0,-1.12,-1.13),(.42,.12,.34),.07,parent=p); text(m['em'],'≥',.36,.03,(0,-1.2,-1.13),parent=p,bev=.012)
    ombro(m['pb'],m['pa'],p,-1); ombro(m['pb'],m['pa'],p,1)
    if n>=2: cyl(m['de'],(-1.75,0,.5),.13,.5,0,0,(0,-25,0),p)
def armadura_somase(p,m,n): # cota com bolsas de moeda
    faixa(m['de'],-1.6,-.85,1.03,p); 
    for i in range(3): faixa(m['pa'],-1.02-.22*i,-.93-.22*i,1.05,p)
    faixa(m['pb'],-.92,-.76,1.055,p); sph(m['em'],(0,-1.1,-.84),.2,(1,.5,1),parent=p); ombro(m['de'],m['pb'],p,-1); ombro(m['de'],m['pb'],p,1)
    sph(couro(),(-.9,-1.12,-1.1),.24,(1,.8,1.1),parent=p); sph(mat('mo','#ffd34d',.25,metal=.5,emit=.4),(-.9,-1.2,-.88),.13,(1,1,.4),parent=p)
F=dict(espada=espada,martelo=martelo,arco=arco,escudo_se=escudo_se,escudo_seerro=escudo_seerro,elmo_maximo=elmo_maximo,elmo_minimo=elmo_minimo,armadura_contse=armadura_contse,armadura_somase=armadura_somase)
CAMI=dict(espada=(4.4,(0,0,1.05)),martelo=(4.4,(0,0,1.05)),arco=(4.0,(0,0,0)),escudo_se=(3.0,(0,0,0)),escudo_seerro=(3.0,(0,0,0)))
def item(n,i,modo='item'):
    if n in CAMI:
        sc,ce=CAMI[n]; reset(320,20,sc,0,ce); p=empty((0,0,0),None,(0,0,{'espada':14,'martelo':24,'arco':0}.get(n,-14)))
    else:
        p=celo.monta(None,7.6,846,20)
        if modo=='item': corpo_hold(p)
    F[n](p,P(RAR[i]),i); shot(f'/home/user/arte/out/{"ic_" if modo!="item" else "it_"}{n}_{i}.png')
if __name__=='__main__':
    for j in sys.argv[1:]:
        a=j.split(':'); item(a[0],int(a[1]),a[2] if len(a)>2 else 'item')
