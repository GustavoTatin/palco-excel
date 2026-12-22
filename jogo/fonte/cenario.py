import sys; sys.path.insert(0,'/home/user/arte')
from lib import *; import random
from math import pi,cos,sin
def ruido(o,f=.12,s=1.2,seed=0):
    tx=bpy.data.textures.new('t','CLOUDS'); tx.noise_scale=s; d=o.modifiers.new('d','DISPLACE'); d.texture=tx; d.strength=f; d.texture_coords='GLOBAL'; return o
def folh(cor,cor2): return mat('fo',cor,.6,sss=.15,emit=.08),mat('fo2',cor2,.6,sss=.15,emit=.1)
def arvore(p,c='#3f9a55',c2='#63bf62'):
    a,b=folh(c,c2); t=mat('tr','#7a4d2e',.7)
    tube(t,[(0,0,-2.4),(.08,0,-1.2),(-.05,0,.2)],.32,[1.5,.9,.7],parent=p); tube(t,[(.05,0,-.9),(.5,0,-.4),(.75,0,.1)],.16,[1,.8,.6],parent=p)
    R=random.Random(4)
    for x,y,z,r,m in((0,0,1.1,1.25,a),(-.95,.1,.55,.85,a),(.95,.1,.65,.9,a),(-.4,-.6,1.45,.75,b),(.5,-.6,1.15,.6,b),(0,0,2.0,.8,b),(-1.0,-.4,.85,.5,b)): ruido(sph(m,(x,y,z),r,(1,1,.9),parent=p),.14,.5)
    for i in range(5): sph(mat('ma','#ff6b5a',.3,emit=.2),(R.uniform(-1.1,1.1),-1.15,R.uniform(.5,1.7)),.1,parent=p)
def pinheiro(p,c='#2f8060',c2='#49a377'):
    a,b=folh(c,c2); cyl(mat('tr','#6a4329',.7),(0,0,-2.0),.24,.9,parent=p)
    for i,(z,r) in enumerate(((-1.0,1.25),(-.1,1.02),(.75,.78),(1.5,.52))):
        o=cyl(a if i%2 else b,(0,0,z),r,1.35,.04,.05,parent=p,seg=11); 
def arbusto(p):
    a,b=folh('#3c9152','#6cc76a')
    for x,z,r,m in((-.7,-.35,.65,a),(.65,-.4,.6,a),(0,-.05,.8,b)): ruido(sph(m,(x,0,z),r,parent=p),.1,.4)
    for x,z in((-.5,.0),(.2,.3),(.55,-.2),(-.1,-.35)): sph(mat('fl','#ffd34d',.4,emit=.3),(x,-.78,z),.1,parent=p)
def pedra(p,c='#8792a6'):
    m=mat('pe',c,.8)
    for x,z,r,s in((0,0,.9,(1.2,1,.8)),(.95,-.3,.5,(1,1,.8)),(-.9,-.35,.42,(1.1,1,.8))): ruido(sph(m,(x,0,z-.2),r,s,parent=p,seg=14),.2,.8)
def cogumelo(p):
    c=mat('cg','#f4e6d0',.6,emit=.08); r=mat('cr','#e2443f',.35,emit=.12,coat=.4); w=mat('cw','#ffffff',.5,emit=.3)
    for x,z,s in((-.35,0,1),(.55,-.35,.6)):
        g=empty((x,0,z),p); g.scale=(s,)*3; cyl(c,(0,0,-.45),.24,.95,.17,.06,parent=g); sph(r,(0,0,.05),.72,(1,1,.62),parent=g)
        for a,h in((-90,.2),(-50,.35),(-130,.3),(-75,.42)): sph(w,(.62*cos(math.radians(a)),.62*sin(math.radians(a)),h),.11,(1,.5,1),parent=g)
def placa(p):
    m=mat('pm','#a06a3c',.65); m2=mat('pm2','#7a4d2a',.7); cyl(m2,(0,.1,-.7),.13,2.4,parent=p); 
    extr(m,[(-1,.3),(.75,.3),(1.15,0),(.75,-.3),(-1,-.3)],.14,.05,(0,-.05,.35),(0,-4,0),p); text(mat('pt','#fff3d6',.5,emit=.2),'A1',.5,.03,(-.05,-.2,.35),(0,-4,0),p,.01)
def cerca(p):
    m=mat('ce','#b98a58',.7)
    for x in(-1.4,-.5,.4,1.3): box(m,(x,0,-.2),(.26,.16,1.5),.06,(0,random.Random(int(x*10)).uniform(-4,4),0),p)
    for z in(-.45,.15): box(m,(0,.1,z),(3.4,.1,.2),.04,(0,1.5,0),p)
def casa(p,tel='#c8553d',par='#f1dcb4'):
    w=mat('w',par,.8,emit=.05); v=mat('v','#7a4d2e',.7); t=mat('t',tel,.6,emit=.06); jan=mat('ja','#ffd873',.4,emit=1.3)
    box(w,(0,0,-1.0),(2.6,2.0,2.1),.05,parent=p)
    for x in(-1.28,1.28): box(v,(x,-1.0,-1.0),(.18,.12,2.15),.03,parent=p)
    for z in(-1.95,-.95,0): box(v,(0,-1.0,z),(2.7,.12,.16),.03,parent=p)
    extr(w,[(-1.3,0),(1.3,0),(0,1.55)],1.96,.0,(0,0,.02),parent=p)
    for s in(-1,1): 
        box(t,(s*.78,0,.78),(2.35,2.5,.2),.06,(0,s*49,0),p)
        for k in range(4): box(t,(s*(.28+.37*k),-1.27,1.42-.43*k),(.5,.1,.3),.05,(0,s*49,0),p)
    box(v,(.55,-1.02,-1.4),(.72,.1,1.25),.05,parent=p); sph(mat('ma2','#ffcf4d',.3,metal=.8),(.8,-1.1,-1.4),.06,parent=p)
    for x,z in((-.55,-.95),): box(jan,(x,-1.02,z),(.7,.08,.7),.03,parent=p); box(v,(x,-1.08,z),(.07,.06,.72),.01,parent=p); box(v,(x,-1.08,z),(.72,.06,.07),.01,parent=p)
    cyl(jan,(0,-1.0,.6),.2,.08,rot=(90,0,0),parent=p); box(mat('chm','#9a8f8c',.8),(.75,.4,1.7),(.42,.42,1.1),.05,parent=p)
def moinho(p):
    w=mat('w','#efe0c4',.8,emit=.05); v=mat('v','#7a4d2e',.7); t=mat('t','#3b6ea5',.6,emit=.08)
    cyl(w,(0,0,-1.0),1.25,3.4,.85,.05,parent=p); cyl(t,(0,0,1.2),1.1,1.2,.05,.04,parent=p); box(v,(0,-1.12,-2.1),(.7,.2,1.1),.05,parent=p); box(mat('ja','#ffd873',.4,emit=1.2),(0,-1.0,-.4),(.45,.2,.5),.05,parent=p)
def moinho_pas(p):
    v=mat('v','#7a4d2e',.7); pa=mat('pn','#fff3d6',.7,emit=.15); sph(v,(0,-.1,0),.22,parent=p)
    for k in range(4):
        g=empty((0,0,0),p,(0,90*k+20,0)); box(v,(0,0,1.0),(.1,.08,2.0),.02,parent=g); box(pa,(.27,0,1.25),(.5,.04,1.3),.02,parent=g)
def barraca(p):
    v=mat('v','#8a5a33',.7); a=mat('a1','#c8402f',.6,emit=.1); b=mat('b1','#fff0d2',.6,emit=.12)
    for x in(-1.4,1.4): cyl(v,(x,-.5,-.6),.09,2.6,parent=p)
    box(v,(0,-.4,-1.1),(3.0,.9,.9),.05,parent=p)
    for k in range(6): box(a if k%2 else b,(-1.42+.57*k,-.45,.95),(.56,1.7,.12),.03,(24,0,0),p); cyl(a if k%2 else b,(-1.42+.57*k,-1.22,.6),.28,.08,rot=(90,0,0),parent=p)
    for i,cx in enumerate(('#e2443f','#ffb83d','#7ac74f','#e2443f','#ffb83d','#8a4be8')): sph(mat('f'+str(i),cx,.3,emit=.12),(-1.15+.46*i,-.6,-.52),.23,parent=p)
def torre(p,c='#7f87a8'):
    m=mat('to',c,.85,emit=.03); m2=mat('to2','#666e90',.85); r=mat('tr','#4a3f8f',.6,emit=.08)
    cyl(m,(0,0,-1.0),.95,4.4,bev=.03,parent=p); cyl(m2,(0,0,1.25),1.15,.35,bev=.04,parent=p)
    for i in range(12): a=i*pi/6; box(m,(1.08*cos(a),1.08*sin(a),1.62),(.34,.34,.45),.04,(0,0,math.degrees(a)),p)
    cyl(r,(0,0,2.35),.9,1.5,.02,.03,parent=p); cyl(mat('mt','#6b4a30',.7),(0,0,3.4),.04,.8,bev=0,parent=p); extr(mat('bd','#ffcf4d',.5,emit=.3),[(0,.2),(.7,0),(0,-.2)],.03,.01,(.02,0,3.6),parent=p)
    box(mat('ja','#ffd873',.4,emit=2),(-.1,-.95,.2),(.3,.15,.65),.12,parent=p); box(mat('ja','#ffd873',.4,emit=2),(.25,-.92,-1.5),(.3,.15,.65),.12,parent=p)
    R=random.Random(2)
    for i in range(14): a=R.uniform(-pi,0); box(m2,(.95*cos(a),.95*sin(a),R.uniform(-3,1)),(.36,.05,.18),.03,(0,0,math.degrees(a)+90),p)
def muro(p,c='#7f87a8'):
    m=mat('mu',c,.85,emit=.03); m2=mat('mu2','#6a7296',.85); m3=mat('mu3','#8f98ba',.85,emit=.04); R=random.Random(5)
    box(m2,(0,.1,-.4),(4.0,.5,2.4),.02,parent=p)
    for j in range(5):
        for i in range(-3,4):
            x=i*.66+(.33 if j%2 else 0)
            if abs(x)<1.95: box(R.choice((m,m3,m)),(x,-.12,-1.38+.48*j),(.63,.3,.45),.07,parent=p)
    for i in range(-1,3): box(m3,(-.5+i*1.0-.0,0,1.05),(.55,.6,.55),.06,parent=p)
def tocha(p):
    fe=mat('fe','#4b4a5c',.5,metal=.5); cyl(mat('mt','#6b4a30',.7),(0,0,-.5),.1,1.8,.14,parent=p); cyl(fe,(0,0,.45),.17,.3,.27,.03,parent=p); cyl(fe,(0,0,-1.45),.35,.15,parent=p)
def lapide(p):
    m=mat('la','#8f98ba',.85,emit=.04); extr(m,[(-.6,-1),(.6,-1),(.6,.3),(.42,.72),(0,.92),(-.42,.72),(-.6,.3)],.3,.06,parent=p); text(mat('lt','#454c6e',.8),'#REF!',.38,.02,(0,-.22,.2),parent=p,bev=.01); box(m,(0,0,-1.0),(1.6,.6,.25),.06,parent=p)
def arvore_seca(p):
    t=mat('ts','#5a4a6a',.8,emit=.04)
    tube(t,[(0,0,-2.3),(.12,0,-1.0),(-.1,0,.3),(.15,0,1.4)],.34,[1.4,.95,.7,.3],parent=p)
    for pts in(((.05,0,-.5),(.8,0,.2),(1.3,0,1.1)),((-.05,0,.1),(-.8,0,.7),(-1.1,0,1.6)),((-.05,0,.6),(.5,0,1.3),(.7,0,2.1)),((.75,0,.15),(1.3,0,.3),(1.7,0,.75)),((-.75,0,.65),(-1.3,0,.8),(-1.6,0,1.2))): tube(t,pts,.16,[1,.65,.2],parent=p)
def cristal(p):
    m=mat('cr','#ff7a4d',.08,emit=.55,coat=1); m2=mat('cr2','#ffb14d',.08,emit=.6,coat=1); r=mat('rk','#4a3048',.8)
    ruido(sph(r,(0,0,-1.0),1.0,(1.4,1,.45),parent=p,seg=14),.2,.8)
    for x,h,a,k in((0,2.2,0,m),(-.6,1.5,-22,m2),(.62,1.6,20,m),(.25,1.0,8,m2)):
        g=empty((x,-.1*(h<2),-.95),p,(0,a,0)); cyl(k,(0,0,h*.4),.3,h*.8,.34,.03,parent=g,seg=6); cyl(k,(0,0,h*.8+.22),.34,.45,0,0,parent=g,seg=6)
def ouro(p):
    g=mat('gl','#ffc83d',.25,metal=.6,emit=.35); R=random.Random(8); sph(g,(0,0,-1.0),1.0,(1.9,1.2,.75),parent=p)
    for i in range(70):
        a=R.uniform(-pi,0); q=R.uniform(.2,1); x=1.85*q*cos(a); z=-1.0+.74*math.sqrt(max(0,1-q*q)); cyl(g,(x,1.15*q*sin(a)*.9,z+.03),.2,.06,bev=.015,rot=(R.uniform(-60,60),R.uniform(-60,60),0),parent=p,seg=20)
    sph(mat('r','#ff4d6d',.08,coat=1,emit=.4),(-.6,-.9,-.55),.2,parent=p); sph(mat('s','#46c8ff',.08,coat=1,emit=.4),(.7,-.9,-.6),.18,parent=p); cyl(mat('cp','#ffe08a',.2,metal=.8,emit=.2),(.1,-.3,.05),.32,.5,.45,.03,(0,20,0),p)
def castelo(p): # silhueta distante, já pintada
    m=mat('ca','#8b93c4',.9,emit=.12); r=mat('cr','#5b56a6',.7,emit=.12); j=mat('ja','#ffe08a',.4,emit=1.5)
    def t(x,y,h,w,tel=1):
        cyl(m,(x,y,h/2-2),w,h,parent=p); cyl(m,(x,y,h-1.95),w*1.18,.25,parent=p)
        if tel: cyl(r,(x,y,h-1.2),w*1.15,1.4,.02,.02,parent=p)
        box(j,(x-.02,y-w,h-2.8),(.16,.15,.36),.06,parent=p)
    t(-1.9,0,2.6,.45); t(1.9,0,2.6,.45); t(-.9,.6,4.0,.5); t(.95,.6,3.6,.45); t(0,.9,5.2,.6)
    box(m,(0,.2,-1.1),(3.8,.6,1.8),.05,parent=p)
    for i in range(-4,5): box(m,(i*.42,-.05,-.1),(.24,.3,.3),.03,parent=p)
    extr(mat('po','#3d3564',.8),[(-.42,0),(.42,0),(.42,.6),(.25,.95),(0,1.08),(-.25,.95),(-.42,.6)],.1,.02,(0,-.15,-2.0),parent=p)
def moeda(p):
    g=mat('gl','#ffc83d',.22,metal=.55,emit=.3); g2=mat('gl2','#e09a1e',.3,metal=.5,emit=.2); cyl(g,(0,0,0),1,.26,bev=.08,rot=(90,0,0),parent=p); cyl(g2,(0,-.1,0),.78,.12,bev=.02,rot=(90,0,0),parent=p); text(g,'A1',.85,.08,(0,-.2,0),parent=p,bev=.02)
def coroa(p):
    g=mat('gl','#ffc83d',.2,metal=.75,emit=.22); cyl(g,(0,0,-.3),.95,.45,1.0,.05,parent=p)
    for i in range(8): a=i*pi/4+.2; cyl(g,(.93*cos(a),.93*sin(a),.25),.28,.75,.03,.0,parent=p,seg=12); sph(mat('r','#ff4d6d',.08,coat=1,emit=.4),(.96*cos(a),.96*sin(a),.68),.12,parent=p); sph(mat('s','#46c8ff',.08,coat=1,emit=.4),(1.0*cos(a),1.0*sin(a),-.3),.12,parent=p)
def coracao(p): extr(mat('co','#ff4d6d',.12,coat=1,emit=.3),[(0,-1),(-.95,-.05),(-.9,.62),(-.42,.86),(0,.5),(.42,.86),(.9,.62),(.95,-.05)],.3,.18,parent=p,bezier=True)
def laje(p):
    m=mat('lj','#c9b591',.75,emit=.05); m2=mat('lj2','#a8926c',.8); box(m2,(0,.0,-.35),(2.5,2.0,.6),.08,parent=p); box(m,(0,0,0),(2.4,1.95,.22),.09,parent=p)
P=dict(arvore=arvore,arvore2=lambda p:arvore(p,'#d9803a','#f0a94a'),pinheiro=pinheiro,arbusto=arbusto,pedra=pedra,cogumelo=cogumelo,placa=placa,cerca=cerca,casa=casa,casa2=lambda p:casa(p,'#3b6ea5','#f4e6cf'),moinho=moinho,moinho_pas=moinho_pas,barraca=barraca,torre=torre,muro=muro,tocha=tocha,lapide=lapide,arvore_seca=arvore_seca,cristal=cristal,ouro=ouro,castelo=castelo,moeda=moeda,coroa=coroa,coracao=coracao)
C=dict(arvore=5.8,arvore2=5.8,pinheiro=5.4,arbusto=3.2,pedra=3.6,cogumelo=2.6,placa=3.6,cerca=3.8,casa=5.6,casa2=5.6,moinho=6.4,moinho_pas=4.6,barraca=4.2,torre=8.4,muro=4.4,tocha=3.6,lapide=2.6,arvore_seca=5.4,cristal=4.0,ouro=4.6,castelo=9.4,moeda=2.5,coroa=2.6,coracao=2.6)
def faz(n):
    r=dict(moeda=128,coracao=128,coroa=256,castelo=640,torre=640,casa=512,casa2=512,arvore=448,arvore2=448,pinheiro=448,moinho=512,moinho_pas=400).get(n,320); cz=dict(castelo=.5,torre=.4,moinho=-.4).get(n,0)
    reset(r,18,C[n],7,(0,0,cz)); y=dict(casa=-24,casa2=22,barraca=14,castelo=0,coroa=10,muro=0,moeda=18).get(n,-12); P[n](empty((0,0,0),None,(0,0,y))); shot(f'/home/user/arte/out/ce_{n}.png')
if __name__=='__main__':
    for n in (sys.argv[1:] or P): faz(n)
