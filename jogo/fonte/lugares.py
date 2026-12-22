"""Peças de cenário por lugar do bloco 1: labirinto, celeiro, biblioteca, muralha, oficina e o labirinto de outono."""
import sys; sys.path.insert(0,'/home/user/arte')
from cenario import *
def tufos(p,ms,w,h,z0,seed,n,r=.36,y=-.35,flor=None):
    R=random.Random(seed)
    for i in range(n):
        x=R.uniform(-w,w); z=z0+R.uniform(0,h); sph(R.choice(ms),(x,y+R.uniform(-.12,.12),z),r*R.uniform(.7,1.15),(1,.7,.9),parent=p,seg=16)
    if flor:
        for i in range(n//12): sph(flor,(R.uniform(-w,w),y-.36,z0+R.uniform(0,h)),.09,parent=p,seg=12)
def sebe(p,c='#2f8a52',c2='#58b566',fl='#ffd34d',alto=2.4):
    a,b=folh(c,c2); ruido(box(a,(0,.1,-1.9+alto/2),(4.0,.9,alto),.22,parent=p,seg=8),.1,.35); tufos(p,(a,b,b,a),1.82,alto-.3,-1.75,3,150,r=.21,flor=mat('fl',fl,.4,emit=.35))
    for i in range(7): sph(b,(-1.8+.6*i,0,-1.9+alto+.02),.36,(1.05,1,.6),parent=p,seg=16)
def sebe_arco(p,c='#2f8a52',c2='#58b566',fl='#ff8fb0'):
    a,b=folh(c,c2)
    for x in(-1.5,1.5): ruido(box(a,(x,.1,-.6),(1.0,.9,2.7),.25,parent=p,seg=8),.1,.35)
    for i in range(13):
        t=pi*i/12; ruido(sph(b if i%2 else a,(1.5*cos(t),0,.75+1.25*sin(t)),.55,(1,.8,1),parent=p,seg=18),.1,.4)
    R=random.Random(6)
    for i in range(96):
        s=R.choice((-1,1)); sph(R.choice((a,b,b)),(s*1.5+R.uniform(-.4,.4),-.4,R.uniform(-1.8,.7)),.19,(1,.7,.9),parent=p,seg=14)
    f=mat('fl',fl,.4,emit=.3)
    for i in range(12): t=pi*R.random(); sph(f,(1.5*cos(t)+R.uniform(-.2,.2),-.5,.75+1.3*sin(t)),.1,parent=p,seg=12)
def topiaria(p,c='#2f8a52',c2='#58b566',vaso='#c8653f'):
    a,b=folh(c,c2); v=mat('vs',vaso,.5,coat=.3,emit=.05); cyl(v,(0,0,-1.6),.45,.8,.62,.06,parent=p); cyl(v,(0,0,-1.18),.7,.16,bev=.05,parent=p); cyl(mat('tr','#7a4d2e',.7),(0,0,-.6),.09,1.4,parent=p)
    for z,r in((.1,.78),(1.15,.55),(1.9,.34)): ruido(sph(a,(0,0,z),r,parent=p,seg=26),.09,.35); tufos(p,(b,),r*.6,r*1.0,z-r*.5,int(z*9)+2,7,.2,-r*.72)
def celeiro(p):
    v=mat('cv','#b8402f',.7,emit=.05); v2=mat('cv2','#98301f',.75); w=mat('cw','#f7ead0',.7,emit=.1); t=mat('ct','#5a4a58',.7)
    box(v,(0,0,-1.1),(3.4,2.0,2.2),.03,parent=p); extr(v,[(-1.7,0),(1.7,0),(1.15,1.0),(0,1.65),(-1.15,1.0)],1.96,.0,(0,0,-.02),parent=p)
    for i in range(9): box(v2,(-1.6+.4*i,-1.0,-1.1),(.04,.05,2.15),.01,parent=p)
    for s in(-1,1): box(t,(s*1.5,0,.55),(1.3,2.3,.16),.04,(0,s*61,0),p); box(t,(s*.6,0,1.42),(1.4,2.3,.16),.04,(0,s*30,0),p); box(w,(s*1.5,-1.12,.55),(1.3,.1,.14),.02,(0,s*61,0),p); box(w,(s*.6,-1.12,1.42),(1.4,.1,.14),.02,(0,s*30,0),p)
    box(v2,(0,-1.04,-1.35),(1.5,.1,1.7),.02,parent=p)
    for r in(((0,-1.1,-.5),(1.6,.08,.12),0),((0,-1.1,-2.15),(1.6,.08,.12),0),((-.78,-1.1,-1.33),(.12,.08,1.75),0),((.78,-1.1,-1.33),(.12,.08,1.75),0),((0,-1.1,-1.33),(.1,.08,1.7),0),((-.39,-1.1,-1.33),(.1,.06,1.75),24),((.39,-1.1,-1.33),(.1,.06,1.75),-24)): box(w,r[0],r[1],.02,(0,r[2],0),p)
    box(mat('ja','#ffd873',.4,emit=1.4),(0,-1.02,.62),(.6,.08,.6),.03,parent=p); box(w,(0,-1.08,.62),(.07,.06,.66),.01,parent=p); box(w,(0,-1.08,.62),(.66,.06,.07),.01,parent=p)
def feno(p):
    a=mat('fa','#e8b84a',.8,emit=.08); b=mat('fb','#c98f2e',.85,emit=.04); r=mat('fc','#a8573a',.7)
    cyl(a,(0,0,-.35),1.15,1.5,bev=.12,rot=(90,0,0),parent=p)
    for k in range(5): tor(b,(0,-.76,-.35),.2+.2*k,.04,rot=(90,0,0),parent=p)
    for y in(-.4,.35): tor(r,(0,y,-.35),1.16,.035,rot=(90,0,0),parent=p)
    R=random.Random(3)
    for i in range(26): x=R.uniform(-1.6,1.6); tube(a if i%2 else b,[(x,-.6,-1.55),(x+R.uniform(-.2,.2),-.7,-1.2+R.uniform(0,.3))],.03,parent=p)
def carroca(p):
    v=mat('v','#8a5a33',.7); v2=mat('v2','#6a4326',.75); a=mat('fa','#e8b84a',.8,emit=.08); f=mat('fe','#5a5868',.5,metal=.4)
    box(v,(0,0,-.55),(3.0,1.4,.16),.03,parent=p)
    for z in(-.35,-.05): box(v,(0,-.72,z),(3.1,.1,.22),.03,parent=p)
    for x in(-1.4,0,1.4): box(v2,(x,-.78,-.2),(.12,.08,.8),.02,parent=p)
    for x in(-1.0,1.0):
        tor(v2,(x,-.95,-1.1),.62,.09,rot=(90,0,0),parent=p); cyl(f,(x,-1.0,-1.1),.13,.16,rot=(90,0,0),parent=p)
        for k in range(6): box(v2,(x,-.95,-1.1),(.07,.06,1.15),.01,(0,30*k,0),p)
    tube(v2,[(1.4,-.3,-.6),(2.0,-.3,-.9),(2.35,-.3,-1.35)],.07,parent=p); R=random.Random(4)
    for i in range(22): ruido(sph(a,(R.uniform(-1.2,1.2),R.uniform(-.4,.2),R.uniform(.05,.55)),.42,(1.2,1,.7),parent=p,seg=14),.12,.3)
    for i in range(6): sph(mat('ab','#e8752a',.4,emit=.1),(-1.1+.42*i,-.62,.32+.06*(i%2)),.2,(1.1,1,.85),parent=p,seg=20)
def espantalho(p):
    v=mat('v','#8a5a33',.7); c=mat('cm','#3f74b8',.7,emit=.06); a=mat('fa','#e8b84a',.8,emit=.1); s=mat('sc','#e9cf9a',.8,emit=.06); h=mat('ch','#8a4a2a',.7); o=mat('ol','#2a1c18',.4)
    cyl(v,(0,.1,-.9),.09,3.0,parent=p); cyl(v,(0,.05,.25),.07,2.7,rot=(0,90,0),parent=p); box(c,(0,-.05,-.1),(1.0,.5,1.25),.22,parent=p); 
    for q in(-1,1):
        cyl(c,(q*.78,-.05,.25),.2,.75,.26,.05,rot=(0,q*90,0),parent=p)
        for k in range(5): tube(a,[(q*1.15,-.05,.25),(q*1.5,-.1,.25+(k-2)*.13)],.035,parent=p)
    ruido(sph(s,(0,-.05,1.05),.52,parent=p),.05,.5)
    for q in(-1,1): sph(o,(q*.18,-.52,1.12),.07,parent=p)
    tube(o,[(-.22,-.5,.88),(0,-.55,.8),(.22,-.5,.88)],.03,parent=p); cyl(h,(0,-.02,1.42),.85,.08,parent=p); cyl(h,(0,.02,1.7),.45,.6,.3,.06,rot=(6,8,0),parent=p); box(mat('fx','#e2443f',.6,emit=.1),(0,-.03,1.5),(.88,.88,.12),.05,parent=p)
    tor(mat('le','#e2443f',.6,emit=.12),(0,-.05,.58),.33,.11,parent=p,sc=(1,.8,1))
    for k in range(9): tube(a,[(-.4+.1*k,-.1,-.65),(-.5+.125*k,-.15,-1.0)],.035,parent=p)
def trigo(p):
    R=random.Random(5); a=mat('ta','#edc254',.7,emit=.12); b=mat('tb','#c79433',.75,emit=.05)
    for i in range(34):
        x=R.uniform(-1.5,1.5); y=R.uniform(-.5,.4); h=R.uniform(1.0,1.9); d=R.uniform(-.25,.35); tube(b,[(x,y,-1.3),(x+d*.4,y,-1.3+h*.6),(x+d,y,-1.3+h)],.025,parent=p)
        for k in range(4): sph(a,(x+d+(.05 if k%2 else -.05),y,-1.3+h+.1*k),.075,(1,1,1.5),parent=p,seg=10)
def estante(p):
    v=mat('v','#6e4426',.65,emit=.02); v2=mat('v2','#8f5c34',.6,emit=.03); g=mat('go','#e8b84a',.35,metal=.5,emit=.1); box(mat('fu','#3a2418',.8),(0,.3,.2),(3.0,.1,4.2),.02,parent=p)
    for x in(-1.55,1.55): box(v2,(x,0,.2),(.22,.8,4.4),.05,parent=p)
    for z in(-1.95,-.95,.05,1.05,2.05): box(v,(0,0,z),(3.1,.75,.14),.03,parent=p)
    box(v2,(0,-.05,2.45),(3.6,.95,.28),.08,parent=p); extr(v2,[(-1.2,0),(1.2,0),(.6,.5),(0,.7),(-.6,.5)],.4,.05,(0,-.05,2.55),parent=p); sph(g,(0,-.3,2.85),.16,parent=p)
    R=random.Random(7); cs=[mat('lv%d'%i,c,.55,emit=.06) for i,c in enumerate(('#c8402f','#2f7fb8','#3f9a55','#7a4bd8','#e0a030','#d86a9a','#2f5f7a'))]
    for z in(-1.88,-.88,.12,1.12):
        x=-1.38
        while x<1.25:
            w=R.uniform(.14,.27); h=R.uniform(.55,.8)
            if R.random()<.1: x+=.3; continue
            c=R.choice(cs); inc=R.choice((0,0,0,0,9)); box(c,(x+w/2,-.1,z+h/2),(w,.5,h),.025,(0,inc,0),p); box(g,(x+w/2,-.36,z+h*.72),(w*.8,.02,.04),.005,(0,inc,0),p); x+=w+.02+(.08 if inc else 0)
def livros(p):
    cs=('#c8402f','#2f7fb8','#e0a030','#7a4bd8','#3f9a55'); pg=mat('pg','#f7ecd0',.8,emit=.08); R=random.Random(2)
    for i in range(5):
        z=-1.05+.36*i; r=R.uniform(-14,14); g=empty((R.uniform(-.12,.12),0,z),p,(0,0,r)); w=1.9-.16*i; c=mat('l%d'%i,cs[i],.5,emit=.07); box(pg,(.04,-.02,0),(w-.1,1.2,.24),.02,parent=g)
        for s in(-1,1): box(c,(0,0,s*.145),(w,1.3,.06),.025,parent=g)
        box(c,(-w/2,0,0),(.08,1.3,.34),.03,parent=g); 
    g=empty((.15,-.1,.95),p,(24,0,8))
    for s in(-1,1): box(pg,(s*.52,0,.02),(1.0,.9,.1),.04,(0,-s*13,0),g); 
    box(mat('l9','#c8402f',.5,emit=.07),(0,0,-.1),(2.15,1.0,.05),.02,parent=g)
def coluna(p):
    m=mat('co','#cdbfe0',.75,emit=.05); m2=mat('co2','#a596c4',.8); cyl(m2,(0,0,-1.85),.85,.35,bev=.05,parent=p); cyl(m,(0,0,-1.6),.7,.2,bev=.06,parent=p); cyl(m,(0,0,-.35),.52,2.4,bev=.02,parent=p)
    for i in range(16): a=2*pi*i/16; cyl(m2,(.52*cos(a),.52*sin(a),-.35),.035,2.3,bev=0,parent=p,seg=8)
    ruido(cyl(m,(.03,0,.95),.55,.35,.42,.08,(8,10,0),p,seg=20),.18,.35); ruido(sph(m,(1.0,-.4,-1.75),.36,(1.2,1,.8),parent=p,seg=12),.15,.5); ruido(sph(m2,(-1.05,-.3,-1.85),.26,parent=p,seg=12),.12,.5)
    a,b=folh('#3f9a55','#6cc76a'); R=random.Random(3)
    for i in range(26): t=i/26; sph(R.choice((a,b)),(.55*cos(-2.4+t*3.0),.56*sin(-2.4+t*3.0),-1.5+t*2.3),.13,parent=p,seg=10)
def lampiao(p):
    f=mat('fe','#3d3a58',.45,metal=.5,emit=.03); cyl(f,(0,0,-1.75),.4,.22,.28,.05,parent=p); cyl(f,(0,0,-.55),.08,2.4,parent=p); tor(f,(0,0,.65),.2,.05,parent=p)
    box(mat('lz','#ffd873',.3,emit=3),(0,0,1.15),(.55,.55,.75),.08,parent=p)
    for x in(-.32,.32):
        for y in(-.32,.32): box(f,(x,y,1.15),(.07,.07,.85),.01,parent=p)
    cyl(f,(0,0,1.72),.55,.4,.08,.03,parent=p,seg=4,rot=(0,0,45)); cyl(f,(0,0,.74),.46,.1,parent=p,seg=4,rot=(0,0,45))
def muralha(p):
    m=mat('mu','#8a90b8',.85,emit=.04); m2=mat('mu2','#6a7296',.85,emit=.02); m3=mat('mu3','#a3a9cf',.85,emit=.05); R=random.Random(9); box(m2,(0,.2,-.1),(4.3,.6,3.9),.02,parent=p)
    for j in range(8):
        for i in range(-4,5):
            x=i*.62+(.31 if j%2 else 0)
            if abs(x)<2.0: box(R.choice((m,m3,m,m2)),(x,-.12,-1.78+.48*j),(.59,.3,.45),.07,parent=p)
    for i in range(4): box(m3,(-1.55+1.03*i,0,2.2),(.6,.75,.62),.07,parent=p)
    box(mat('ja','#ffd873',.4,emit=2.2),(0,-.3,.55),(.34,.2,.85),.15,parent=p); a,b=folh('#3f8a6a','#63b58a')
    for i in range(24): sph(R.choice((a,b)),(1.95-R.random()**2*1.5,-.32,2.0-R.random()*2.6),.17,(1,.6,1),parent=p,seg=10)
def estandarte(p,c='#c8402f'):
    v=mat('v','#7a4d2e',.6); t=mat('bt',c,.7,emit=.12); g=mat('go','#ffcf4d',.3,metal=.5,emit=.25); cyl(v,(0,.05,0),.08,4.6,parent=p); sph(g,(0,.05,2.4),.17,parent=p); cyl(v,(0,-.02,1.95),.06,1.9,rot=(0,90,0),parent=p)
    extr(t,[(-.8,1.95),(.8,1.95),(.82,-.35),(.4,-.05),(0,-.45),(-.4,-.05),(-.82,-.35)],.05,.015,(0,-.12,0),parent=p); extr(g,[(-.4,1.35),(.4,1.35),(.4,.45),(-.4,.45)],.04,.02,(0,-.2,0),parent=p); text(mat('bl',c,.6),'A1',.52,.03,(0,-.28,.9),parent=p,bev=.012)
    box(mat('mu','#8a90b8',.85),(0,.05,-2.2),(.9,.8,.3),.08,parent=p)
def barril(p):
    v=mat('v','#9a6334',.65,emit=.03); v2=mat('v2','#7d4d27',.7); f=mat('fe','#5a5868',.45,metal=.6)
    def b(x,z,s,rot=(0,0,0)):
        g=empty((x,0,z),p,rot); g.scale=(s,)*3
        for i in range(14): a=2*pi*i/14; tube(v if i%2 else v2,[(.52*cos(a),.52*sin(a),-.8),(.68*cos(a),.68*sin(a),0),(.52*cos(a),.52*sin(a),.8)],.16,parent=g)
        for z2,r in((-.5,.74),(.5,.74),(0,.84)): tor(f,(0,0,z2),r,.045,parent=g)
        cyl(v2,(0,0,.78),.55,.1,parent=g)
    b(-.7,-.55,1); b(.95,-.72,.8); b(.1,.75,.72)
def engrenagem(p):
    m=mat('en','#d9973a',.35,metal=.7,emit=.1); m2=mat('en2','#8b93ab',.4,metal=.7,emit=.05); v=mat('v','#7a4d2e',.65)
    def g1(x,z,R1,n,mm,rot):
        g=empty((x,-.1,z),p,(0,rot,0)); tor(mm,(0,0,0),R1*.8,R1*.17,rot=(90,0,0),parent=g); cyl(mm,(0,0,0),R1*.28,.4,rot=(90,0,0),bev=.05,parent=g)
        for k in range(n): a=360*k/n; box(mm,(R1*1.02*cos(math.radians(a)),0,R1*1.02*sin(math.radians(a))),(R1*.3,.36,R1*.3),.05,(0,-a,0),g)
        for k in range(4): box(mm,(0,0,0),(R1*1.6,.2,R1*.14),.03,(0,45*k+10,0),g)
    g1(-.55,.35,1.45,12,m,0); g1(1.35,-.85,.8,8,m2,14)
    for x in(-1.5,.5): box(v,(x,.3,-1.3),(.2,.3,2.6),.04,(0,x*7,0),p)
    box(v,(0,.2,-2.05),(4.0,.8,.25),.06,parent=p)
def forja(p):
    t=mat('tj','#a8573f',.8,emit=.04); t2=mat('tj2','#c06a4a',.8,emit=.05); e=mat('es','#5a4a58',.85); R=random.Random(4); box(t,(0,.1,-.8),(3.0,1.6,2.4),.1,parent=p)
    for j in range(6):
        for i in range(-3,4):
            x=i*.5+(.25 if j%2 else 0)
            if abs(x)<1.4: box(R.choice((t,t2)),(x,-.72,-1.8+.4*j),(.46,.14,.36),.05,parent=p)
    box(t,(0,.2,1.2),(1.3,1.0,2.0),.08,parent=p); box(e,(0,.2,2.25),(1.6,1.25,.25),.06,parent=p); box(e,(0,-.1,.48),(3.3,1.9,.22),.06,parent=p)
    extr(mat('fg','#ff8a2e',.4,emit=2.6),[(-.65,-1.7),(.65,-1.7),(.65,-.9),(.4,-.5),(0,-.38),(-.4,-.5),(-.65,-.9)],.1,.02,(0,-.82,0),parent=p); b=mat('br','#ffe08a',.4,emit=4)
    for i in range(7): ruido(sph(b if i%2 else mat('br2','#ff5a2a',.4,emit=2),(-.45+.15*i,-.95,-1.6),.17,parent=p,seg=12),.05,.3)
    for a in range(9): t9=pi*a/8; box(e,(.8*cos(t9),-.86,-.95+.62*sin(t9)),(.3,.16,.24),.04,(0,-math.degrees(t9)+90,0),p)
def bigorna(p):
    f=mat('fe','#6d7488',.35,metal=.75,emit=.03); v=mat('v','#7a4d2e',.7); cyl(v,(0,0,-1.0),.7,.9,.62,.05,parent=p); tor(f,(0,0,-.8),.69,.05,parent=p); box(f,(0,0,-.42),(1.0,.6,.25),.08,parent=p); box(f,(0,0,-.15),(.55,.4,.4),.08,parent=p); box(f,(.05,0,.2),(1.7,.6,.36),.08,parent=p); cyl(f,(-1.15,0,.22),.17,.7,.02,.0,rot=(0,-90,0),parent=p)
    g=empty((.35,-.05,.62),p,(0,58,10)); cyl(v,(0,0,0),.07,1.5,parent=g); box(f,(0,0,.75),(.34,.34,.62),.06,(0,90,0),g); sph(mat('fa','#ff9a3d',.3,emit=2),(-.35,-.1,.45),.13,(2,1,.5),parent=p)
def caixote(p):
    v=mat('v','#a87442',.7,emit=.03); v2=mat('v2','#7d4d27',.75)
    def c(x,z,s,r):
        g=empty((x,0,z),p,(0,0,r)); g.scale=(s,)*3; box(v,(0,0,0),(1.4,1.4,1.4),.03,parent=g)
        for a in(-.62,.62): box(v2,(a,-.72,0),(.2,.1,1.46),.02,parent=g); box(v2,(0,-.72,a),(1.46,.1,.2),.02,parent=g); box(v2,(.72,a,0),(.1,.2,1.46),.02,parent=g); box(v2,(.72,0,a),(.1,1.46,.2),.02,parent=g)
        box(v2,(0,-.7,0),(.18,.08,1.5),.02,(0,45,0),g)
    c(-.6,-.75,1,16); c(.95,-.95,.7,-14); c(-.45,.5,.75,-8)
O=('#a8452a','#e8893a','#ffcf4d')
P2=dict(sebe=sebe,sebe_arco=sebe_arco,topiaria=topiaria,celeiro=celeiro,feno=feno,carroca=carroca,espantalho=espantalho,trigo=trigo,estante=estante,livros=livros,coluna=coluna,lampiao=lampiao,muralha=muralha,estandarte=estandarte,barril=barril,engrenagem=engrenagem,forja=forja,bigorna=bigorna,caixote=caixote,
 sebe_o=lambda p:sebe(p,*O),arco_o=lambda p:sebe_arco(p,*O),topiaria_o=lambda p:topiaria(p,O[0],O[1],'#5a4a78'))
C2=dict(sebe=4.8,sebe_arco=5.4,topiaria=4.8,celeiro=5.6,feno=3.8,carroca=5.4,espantalho=4.8,trigo=4.0,estante=6.8,livros=3.4,coluna=4.4,lampiao=4.4,muralha=5.6,estandarte=5.4,barril=4.0,engrenagem=5.2,forja=5.6,bigorna=3.4,caixote=3.8,sebe_o=4.8,arco_o=5.4,topiaria_o=4.8)
if __name__=='__main__':
    import time
    for n in (sys.argv[1:] or P2):
        t=time.time(); reset(384 if C2[n]>4 else 288,16,C2[n],7,(0,0,0)); y=dict(feno=-22,celeiro=-20,estante=-14,forja=-16,carroca=12,sebe=0,sebe_o=0,sebe_arco=-8,arco_o=-8,muralha=0,engrenagem=-10,estandarte=-10).get(n,-12); P2[n](empty((0,0,0),None,(0,0,y))); shot(f'/home/user/arte/lug/{n}.png'); print(n,round(time.time()-t,1),flush=True)
