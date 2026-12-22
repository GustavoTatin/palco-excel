import sys; sys.path.insert(0,'/home/user/arte')
from lib import *
from math import sin,cos,pi
T=2*pi
def olho(p,loc,r=.2,cor='#1a1030',dor=0,atk=0,yaw=0,iris=None):
    b=mat('esc','#ffffff',.2,emit=.25); pt=mat('pup',cor,.08,coat=1)
    g=empty(loc,p,(0,0,yaw))
    if dor:  # olho apertado > <
        s=1 if loc[0]<0 else -1
        m=mat('ris',cor,.4); tube(m,[(-.16*s,-.02,.12),(.12*s,-.06,0),(-.16*s,-.02,-.12)],.045,parent=g); return g
    sph(b,(0,0,0),r,(1,.55,1.15),parent=g); sph(pt,(.03,-r*.42,-.01),r*(.55 if not atk else .42),(1,.5,1.15),parent=g)
    sph(b,(-r*.12,-r*.66,r*.25),r*.17,parent=g)
    return g
def sobr(p,loc,s,ang,cor='#1a1030',w=.2,r=.05):
    g=empty(loc,p,(0,ang*s,0)); tube(mat('sob',cor,.5),[(-w,0,0),(0,-.03,.03),(w,0,0)],r,parent=g); return g
def boca(p,loc,w=.3,h=.2,dentes=True,cor='#4a1030',aberta=1):
    g=empty(loc,p); sph(mat('bo',cor,.5),(0,0,0),1,(w,.08,h*aberta),parent=g)
    if dentes:
        d=mat('de','#fff6e0',.3,emit=.15)
        for s in(-1,1): cyl(d,(s*w*.5,-.06,h*aberta*.62),.055,.16,.005,0,(180,0,0),g)
    return g
# ---------- 1 gosma #N/D ----------
def gosma(p,t,modo):
    amp={'idle':.07,'atk':.0,'dor':-.16}[modo]; k=1+amp*sin(T*t)
    if modo=='atk': k=1+kf([-.2,-.25,.1,.32,.2,0],t*6)
    c=empty((0,0,-1.1),p); c.scale=(1/k**.6,1/k**.6,k)
    pele=mat('g','#7a4bd8',.12,sss=.45,coat=1,emit=.22); esc=mat('g2','#5a2fb8',.2,sss=.3,coat=.6,emit=.12); cl=mat('g3','#c9b2ff',.2,emit=.35)
    sph(pele,(0,0,.78),1.15,(1.1,1,.86),parent=c)
    for a in range(0,360,40): sph(esc if a%80 else pele,(1.05*cos(math.radians(a)),1.0*sin(math.radians(a)),.17),.34,(1.2,1.2,.62),parent=c)
    for x,y,z,r in((-.55,-.75,1.25,.12),(-.75,-.6,.95,.07),(.5,-.8,.35,.08)): sph(cl,(x,y,z),r,parent=c)
    # antena com ponto de interrogação: procura e não encontra
    s=.18*sin(T*t); tube(pele,[(0,0,1.7),(.1+s*.4,0,2.1),(s,0,2.45)],.09,[1.4,1,.8],parent=c)
    text(mat('i','#ffd34d',.3,emit=.6),'?',.95,.07,(s,-.05,2.78),(0,s*60,0),c,.03)
    lx=.12*sin(T*t)
    for sx in(-1,1): olho(c,(sx*.38+lx*.3,-1.0,1.0),.27,dor=modo=='dor',atk=modo=='atk')
    boca(c,(-.25,-1.12,.6),.22,.13 if modo!='atk' else .24)
# ---------- 2 ogro ###### espremido no barril ----------
def ogro(p,t,modo):
    b=sin(T*t); pele=mat('og','#d98a3d',.4,sss=.2,emit=.1); pe2=mat('og2','#b86a28',.45,emit=.08)
    mad=mat('mad','#8a5a30',.55); mad2=mat('mad2','#6f4524',.6); fe=mat('fe','#8d97a8',.3,metal=.9)
    esc=1.0 if modo!='atk' else 1+.05*sin(T*t*2)
    for s in(-1,1): sph(pe2,(s*.42,-.1,-1.5),.36,(1,1.3,.7),parent=p)
    g=empty((0,0,0),p)
    n=16
    for i in range(n):
        a=T*i/n; box(mad if i%2 else mad2,(.92*cos(a),.92*sin(a),-.72),(.13,.40,1.35),.04,(0,0,math.degrees(a)),g)
    for z in(-1.12,-.35): tor(fe,(0,0,z),1.0,.075,parent=g)
    text(mat('ht','#fff3d6',.4,emit=.35),'######',.62,.04,(0,-1.13,-.76),(0,0,0),g,.014)
    c=empty((0,0,.06*b if modo=='idle' else 0),p)
    sph(pele,(0,0,.18),1.12,(1.12,1.0,.52),parent=c)        # pneuzinho que sobra do barril
    sph(pele,(0,-.05,1.0),.86,(1.05,.95,.92),parent=c)
    for s in(-1,1):
        e=empty((s*.85,0,1.15),c,(0,s*22,0)); cyl(pe2,(s*.18,0,0),.2,.55,.02,.0,(0,s*90,0),e)
        cyl(mat('ch','#f4e6c4',.35),(s*.42,-.1,1.78),.15,.5,.02,.02,(0,s*18,0),c)
        olho(c,(s*.32,-.78,1.16),.2,dor=modo=='dor',atk=modo=='atk'); sobr(c,(s*.32,-.86,1.46),s,-22 if modo!='dor' else 20,'#5a2c10',.2,.07)
    sph(pe2,(0,-.92,.95),.17,(1.2,.8,.9),parent=c)
    boca(c,(0,-.84,.66),.34,.12 if modo!='atk' else .2,False)
    for s in(-1,1): cyl(mat('pr','#fff6e0',.3,emit=.1),(s*.22,-.92,.72),.075,.26,.01,0,(0,0,0),c)
    # braços e clava
    q={'idle':-12+8*b,'dor':35,'atk':kf([-60,-95,-70,40,62,30],t*6)}[modo]
    e=empty((-.98,-.25,.35),c,(0,0,0)); a=empty((0,0,0),e,(0,-q,0))
    tube(pele,[(0,0,0),(-.45,-.15,-.05),(-.75,-.25,.2)],.23,[1.2,1,.95],parent=a); sph(pe2,(-.8,-.28,.26),.28,parent=a)
    cl=empty((-.8,-.3,.26),a,(0,-14,0)); cyl(mad2,(0,0,.62),.14,1.5,.3,.08,parent=cl)
    for i in range(5): cyl(fe,(.27*cos(i*1.26),.27*sin(i*1.26),1.0),.07,.2,0,0,(0,90,math.degrees(i*1.26)),cl)
    a2=empty((.98,-.25,.35),c,(0,10+6*b,0)); tube(pele,[(0,0,0),(.4,-.2,-.25),(.3,-.65,-.45)],.22,parent=a2); sph(pe2,(.28,-.72,-.48),.27,parent=a2)
# ---------- 3 diabrete #DIV/0! (corpo em forma de zero, com um risco de divisão) ----------
def diabrete(p,t,modo):
    b=sin(T*t); v=mat('d','#e2443f',.22,sss=.25,coat=.8,emit=.16); v2=mat('d2','#a8231f',.35,emit=.08); am=mat('da','#ffd34d',.3,emit=.5)
    c=empty((0,0,.12*b),p,(0,0 if modo!='atk' else kf([12,20,-10,-22,-12,0],t*6),0))
    o=tor(v,(0,0,0),.72,.40,(90,0,0),c,(1,1.32,1))
    sph(mat('dv','#3a0c14',.6),(0,.12,0),.7,(1,.2,1.3),parent=c)
    for s in(-1,1):
        cyl(am,(s*.5,0,1.42),.16,.55,.01,.02,(0,s*20,0),c)
        olho(c,(s*.32,-.40,.95),.21,dor=modo=='dor',atk=modo=='atk'); sobr(c,(s*.32,-.52,1.22),s,-26 if modo!='dor' else 18,'#3a0c14',.18,.06)
        tube(v2,[(s*.3,0,-1.2),(s*.34,0,-1.45)],.14,parent=c); sph(v2,(s*.36,-.12,-1.55-.08*s*b),.22,(1,1.5,.65),parent=c)
    boca(c,(0,-.45,-1.0),.28,.1 if modo!='atk' else .16)
    # sinal de divisão no buraco do zero
    box(am,(0,-.1,-.05),(.72,.12,.13),.05,parent=c); sph(am,(0,-.1,.3),.12,parent=c); sph(am,(0,-.1,-.4),.12,parent=c)
    tube(v2,[(.7,.3,-.9),(1.3,.3,-.9),(1.5,.3,-.3+.15*b)],.07,parent=c); cyl(v2,(1.52,.3,-.12+.15*b),.17,.32,0,0,parent=c)
    q={'idle':b*14,'dor':50,'atk':kf([-50,-80,-40,50,60,20],t*6)}[modo]
    for s in(-1,1):
        a=empty((s*1.0,-.05,.1),c,(0,(-q if s<0 else q*.5),0)); tube(v,[(0,0,0),(s*.4,-.1,-.12),(s*.62,-.2,.12)],.13,parent=a); sph(v2,(s*.66,-.22,.18),.2,parent=a)
        if s<0:
            f=empty((s*.66,-.24,.18),a); cyl(mat('ma','#6f4524',.6),(0,0,.2),.05,1.7,bev=0,parent=f)
            for k in(-1,0,1): cyl(am,(k*.18,0,1.2),.06,.45,.0,0,parent=f)
            box(am,(0,0,1.0),(.44,.08,.08),.03,parent=f)
# ---------- 4 fantasma #NOME? ----------
def fantasma(p,t,modo):
    b=sin(T*t); f=mat('f','#93cdf2',.3,sss=.3,coat=.3,emit=.22); f2=mat('f2','#8cc9f0',.3,emit=.3)
    c=empty((0,0,.16*b),p,(0,kf([14,24,0,-20,-14,0],t*6) if modo=='atk' else 4*b,0))
    # lençol: superfície de revolução com ondas
    me=bmesh.new(); U,V=64,34; vs=[]
    for j in range(V+1):
        q=j/V; th=min(1,q/.42)*pi/2; z=1.25-(1-cos(th))*1.0-max(0,q-.42)*2.93; r=max(.001,sin(th)) if q<.42 else 1.0+.12*(q-.42)
        row=[]
        for i in range(U):
            a=T*i/U; w=max(0,q-.45)/.55; rr=r*(1+w*.14*sin(a*6+T*t)); zz=z+w*.17*sin(a*6+T*t+1)
            row.append(me.verts.new((rr*cos(a)+w*.25*sin(T*t+q*3),rr*sin(a)*.9,zz)))
        vs.append(row)
    for j in range(V):
        for i in range(U): me.faces.new((vs[j][i],vs[j+1][i],vs[j+1][(i+1)%U],vs[j][(i+1)%U]))
    me.normal_update(); me2=bpy.data.meshes.new('l'); me.to_mesh(me2); me.free(); o=bpy.data.objects.new('l',me2); link(o,f,c); bpy.context.view_layer.update()
    md=o.modifiers.new('s','SOLIDIFY'); md.thickness=.06
    for s in(-1,1):
        olho(c,(s*.36,-.86,.45),.25,'#16304f',dor=modo=='dor',atk=modo=='atk')
        q={'idle':10*b,'dor':-40,'atk':-60}[modo]
        a=empty((s*.92,-.3,.05),c,(0,s*q,0)); tube(f,[(0,0,0),(s*.4,-.2,.05),(s*.62,-.3,-.1)],.2,[1.2,1,.7],parent=a)
    boca(c,(0,-.98,-.02),.19,.24 if modo!='dor' else .1,False,'#16304f')
    # crachá sem nome
    g=empty((.0,-1.12,-.62),c,(6,5*b,0)); box(mat('cr','#fff3d6',.5,emit=.15),(0,0,0),(1.15,.07,.6),.05,parent=g); box(mat('cv','#a0442f',.5),(0,-.02,.24),(1.15,.08,.17),.04,parent=g)
    text(mat('nt','#16304f',.5),'#NOME?',.36,.02,(0,-.06,-.07),parent=g,bev=.004)
# ---------- 5 morcego #VALOR! ----------
def morcego(p,t,modo):
    b=sin(T*t); m=mat('mo','#3f7f8f',.5,sss=.2,emit=.12); m2=mat('mo2','#255564',.55,emit=.08); as_=mat('asa','#e58a4a',.45,sss=.3,emit=.16)
    c=empty((0,0,-.14*b),p,(0,kf([10,20,-6,-24,-12,0],t*6) if modo=='atk' else 0,0))
    sph(m,(0,0,0),.82,(1,.95,1),parent=c); sph(mat('ba','#a7d5d8',.6,emit=.1),(0,-.32,-.2),.62,(.95,.85,.9),parent=c)
    ang=38*b if modo!='dor' else -30
    for s in(-1,1):
        cyl(m,(s*.42,0,.85),.28,.7,.02,0,(0,s*16,0),c,sc=(1,.5,1)); cyl(as_,(s*.42,-.09,.82),.17,.5,.01,0,(0,s*16,0),c,sc=(1,.4,1))
        olho(c,(s*.3,-.72,.2),.23,dor=modo=='dor',atk=modo=='atk'); sobr(c,(s*.3,-.84,.48),s,-20,'#12303a',.17,.05)
        w=empty((s*.7,.1,.15),c,(0,-s*ang,s*-12))
        pts=[(0,.35),(s*.7,.95),(s*1.65,.75),(s*1.5,.1),(s*1.25,-.35),(s*.98,.0),(s*.72,-.42),(s*.42,-.05),(0,-.35)]
        extr(as_,pts,.03,.03,parent=w)
        for q in((s*1.65,.75),(s*1.25,-.35),(s*.72,-.42)): tube(m2,[(0,-.02,.3),(s*.7,-.05,.92),(q[0],-.05,q[1])],.055,[1.3,1,.5],parent=w)
        sph(m2,(s*.28,-.1,-.85),.16,(1,1.4,.8),parent=c)
    boca(c,(0,-.86,-.18),.22,.11 if modo!='atk' else .2)
    text(mat('vt','#ffffff',.4,emit=.4),'#VALOR!',.42,.03,(0,-.97,-.52),(-24,0,0),c,.012)
# ---------- 6 bruxa da referência circular ----------
def bruxa(p,t,modo):
    b=sin(T*t); ro=mat('br','#3d2a78',.6,emit=.08); ro2=mat('br2','#7a3fc0',.5,emit=.14); pe=mat('bp','#9fd66b',.4,sss=.3,emit=.12); ou=mat('bo','#ffcf4d',.28,metal=.5,emit=.35)
    c=empty((0,0,.1*b),p)
    cyl(ro,(0,0,-.55),1.0,1.7,.42,.12,parent=c); tor(ou,(0,0,-1.32),.93,.06,parent=c); sph(ro2,(0,0,.12),.55,(1.15,1,.55),parent=c)
    h=empty((0,-.05,.62),c,(0,4*b,0)); sph(pe,(0,0,0),.6,(1,.95,.95),parent=h)
    cab=mat('cab','#e8622c',.6,emit=.12)
    for s in(-1,1): tube(cab,[(s*.4,.05,.25),(s*.68,-.02,-.1),(s*.6,-.05,-.55)],.17,[1,1,.5],parent=h)
    cyl(ro,(0,.05,.38),1.02,.1,bev=.04,parent=h,rot=(-6,0,0)); g=empty((0,.05,.38),h,(-6,0,0)); cyl(ro,(0,0,.5),.56,.95,.2,.02,parent=g); tube(ro,[(0,0,.9),(.12,0,1.15),(.42,0,1.18)],.2,[1,.75,.2],parent=g); tor(ou,(0,0,.14),.55,.07,parent=g)
    for s in(-1,1): olho(h,(s*.22,-.5,.05),.16,dor=modo=='dor',atk=modo=='atk')
    cyl(pe,(0,-.72,-.08),.12,.45,.03,.02,(80,0,0),h); boca(h,(.02,-.52,-.3),.2,.07 if modo!='atk' else .13)
    q={'idle':20+12*b,'dor':-20,'atk':kf([40,70,100,100,70,40],t*6)}[modo]
    for s in(-1,1):
        a=empty((s*.52,-.1,.15),c,(0,-s*q,0)); cyl(ro2,(s*.35,-.1,-.02),.13,.75,.26,.03,(0,s*90,0),a); sph(pe,(s*.82,-.12,0),.16,parent=a)
    # anel de setas que gira em volta: a fórmula que depende dela mesma
    r=empty((0,0,-.35),c,(16,-8,360*t/2))
    for k in range(2):
        rr=empty((0,0,0),r,(0,0,180*k)); tor(ou,(0,0,0),1.42,.075,parent=rr,arc=140); x=math.radians(148); cyl(ou,(1.42*cos(x),1.42*sin(x),0),.24,.45,0,.0,(-90,0,math.degrees(x)),rr)
# ---------- 7 baú (mímico/tesouro) ----------
def bau(p,t,modo):
    ab={'idle':0,'atk':min(1,t*1.25)*105,'dor':105}[modo]
    ma=mat('b1','#9a5a2c',.5); ma2=mat('b2','#7a4420',.55); ou=mat('b3','#ffc443',.25,metal=.85,emit=.12)
    box(ma,(0,0,-.55),(2.2,1.4,1.05),.08,parent=p)
    for x in(-.85,.85): box(ou,(x,0,-.55),(.24,1.48,1.12),.05,parent=p)
    box(ou,(0,0,-1.02),(2.28,1.48,.16),.05,parent=p)
    if ab>5:
        g=mat('gl','#ffd34d',.25,metal=.4,emit=.55); import random; R=random.Random(3)
        sph(g,(0,0,-.1),.6,(1.6,1,.42),parent=p)
        for i in range(34): cyl(g,(R.uniform(-.9,.9),R.uniform(-.55,.5),.02+R.uniform(-.05,.22)),.17,.05,bev=.015,rot=(R.uniform(-50,50),R.uniform(-50,50),0),parent=p,seg=20)
        sph(mat('j1','#ff4d6d',.1,coat=1,emit=.4),(-.45,-.4,.2),.17,parent=p); sph(mat('j2','#46c8ff',.1,coat=1,emit=.4),(.5,-.35,.18),.15,parent=p)
    l=empty((0,.7,0),p,(-ab,0,0)); o=cyl(ma2,(0,-.7,0),.7,2.18,bev=.05,rot=(0,90,0),parent=l)
    for x in(-.85,.85): cyl(ou,(x,-.7,0),.75,.24,bev=.05,rot=(0,90,0),parent=l)
    box(ou,(0,-1.42,-.02),(.42,.14,.5),.06,parent=l); sph(mat('kh','#3a1c08',.6),(0,-1.5,.0),.08,parent=l)
# ---------- companheiros ----------
def coruja(p,t,modo):
    b=sin(T*t); c1=mat('c1','#8a6cf0',.5,emit=.12); c2=mat('c2','#e9ddff',.6,emit=.15); am=mat('cb','#ffb83d',.35,emit=.3)
    c=empty((0,0,-.1*b),p); sph(c1,(0,0,0),1,(.95,.9,1.05),parent=c); sph(c2,(0,-.35,-.25),.72,(.95,.8,.95),parent=c)
    for s in(-1,1):
        cyl(c1,(s*.5,0,.95),.24,.5,0,0,(0,s*24,0),c); sph(c2,(s*.36,-.7,.32),.36,(1,.45,1),parent=c); olho(c,(s*.36,-.84,.32),.24)
        w=empty((s*.85,0,.2),c,(0,-s*(42*b),0)); sph(c1,(s*.6,.05,-.1),.75,(1,.22,.55),parent=w); sph(c2,(s*.95,.03,-.2),.42,(1,.2,.5),parent=w)
    cyl(am,(0,-1.0,.1),.13,.35,0,0,(110,0,0),c)
    # luneta: ela acha o que procura
    for s in(-1,1): tor(mat('lu','#ffcf4d',.25,metal=.8,emit=.15),(s*.36,-.92,.32),.31,.05,(90,0,0),c)
def filhote(p,t,modo):
    b=sin(T*t); c1=mat('f1','#ff7a4d',.35,sss=.3,coat=.4,emit=.16); c2=mat('f2','#ffe0a8',.5,emit=.18); c3=mat('f3','#c93c2a',.45,emit=.1)
    c=empty((0,0,-.1*b),p); sph(c1,(0,.1,-.45),.68,(1,1,.95),parent=c); sph(c2,(0,-.25,-.5),.5,(.9,.8,.95),parent=c); sph(c1,(0,-.1,.45),.75,(1.05,.95,.88),parent=c); sph(c1,(0,-.7,.25),.38,(1.15,.8,.75),parent=c)
    for s in(-1,1):
        cyl(c2,(s*.42,.1,1.1),.14,.45,0,0,(0,s*24,0),c); olho(c,(s*.33,-.7,.62),.22); sph(c3,(s*.14,-1.0,.34),.04,parent=c)
        w=empty((s*.55,.35,-.1),c,(0,-s*(34*b+10),0)); extr(c3,[(0,.2),(s*.5,.75),(s*1.1,.6),(s*.85,.1),(s*.6,-.1),(s*.3,.0),(0,-.2)],.03,.04,parent=w)
        sph(c1,(s*.35,-.35,-1.0),.2,(1,1.4,.7),parent=c)
    tube(c1,[(0,.6,-.7),(.3,1.1,-.8),(.7,1.1,-.4)],.2,[1.3,.8,.3],parent=c)
def dragao(p,t,modo):
    b=sin(T*t); c1=mat('dr1','#b3263a',.32,sss=.2,coat=.5,emit=.13); c2=mat('dr2','#7c1530',.45,emit=.08); ba=mat('dr3','#ffc27a',.45,emit=.16); ch=mat('dr4','#f6e7c1',.3,emit=.1); as_=mat('dr5','#e8653a',.45,sss=.3,emit=.18)
    k=min(7,int(t*8)); at=modo=='atk'
    inc=kf([-8,-16,-20,6,14,14,10,2],t*8) if at else (12 if modo=='dor' else 2.5*b); mand=kf([6,12,24,50,56,54,40,16],t*8) if at else (24 if modo=='dor' else 5+3*b)
    c=empty((0,0,.05*b),p)
    # corpo
    sph(c1,(.35,.2,-.75),1.35,(1.05,1.0,1.08),parent=c); sph(ba,(.12,-.42,-.72),1.05,(.95,.85,1.12),parent=c)
    for i in range(5): tube(mat('fx','#e79a55',.5,emit=.1),[(-.62+.03*i,-1.12,-.15-.32*i),(.05,-1.36,-.2-.32*i),(.72,-1.16,-.15-.32*i)],.035,parent=c)
    for s in(-1,1):
        sph(c1,(.35+s*.85,-.1,-1.45),.62,(1,1.15,1),parent=c); sph(c2,(.32+s*.9,-.62,-1.98),.42,(1,1.35,.6),parent=c)
        for q in(-1,0,1): cyl(ch,(.32+s*.9+q*.22,-1.15,-2.03),.09,.28,0,0,(100,0,0),c)
        a=empty((.2+s*.95,-.55,-.2),c,(0,(s*8*b if not at else -s*kf([0,20,40,-40,-50,-40,-20,0],t*8)),0)); tube(c1,[(0,0,0),(s*.38,-.25,-.25),(s*.28,-.7,-.2)],.24,[1.2,1,.8],parent=a); sph(c2,(s*.26,-.78,-.18),.27,parent=a)
        for q in(-1,0,1): cyl(ch,(s*.26+q*.14,-1.05,-.2),.06,.24,0,0,(100,0,0),a)
    # cauda
    tube(c1,[(1.0,.8,-1.5),(2.0,1.0,-1.75),(2.75,.5,-1.5),(2.9+.15*b,.1,-.8)],.5,[1.2,.85,.5,.16],parent=c); extr(as_,[(0,.42),(.3,0),(0,-.25),(-.3,0)],.1,.04,(2.92+.15*b,.08,-.55),parent=c)
    # asas
    ang=26*sin(T*t) if modo=='idle' else (-34 if modo=='dor' else kf([30,40,30,-20,-10,-16,-8,10],t*8))
    for s in(-1,1):
        w=empty((.45+s*.7,.75,.15),c,(0,-s*ang,s*-16)); P=[(0,.25),(s*.75,1.55),(s*1.0,1.75),(s*2.6,1.35),(s*2.35,.45),(s*2.05,-.35),(s*1.6,.12),(s*1.2,-.6),(s*.8,-.1),(s*.35,-.55),(0,-.3)]
        extr(as_,P,.04,.04,parent=w)
        tube(c2,[(0,0,0),(s*.75,-.06,1.5),(s*1.0,-.06,1.78)],.13,[1.3,1,.6],parent=w); cyl(ch,(s*1.0,-.06,1.95),.09,.35,0,0,parent=w)
        for q in((s*2.6,1.35),(s*2.05,-.35),(s*1.2,-.6)): tube(c2,[(s*.95,-.07,1.7),(s*.5+q[0]*.45,-.1,.9+q[1]*.35),(q[0],-.07,q[1])],.07,[1.2,1,.5],parent=w)
    # pescoço e cabeça
    n=empty((.2,-.35,.2),c,(0,-inc,0)); tube(c1,[(0,.15,-.4),(-.05,.1,.45),(-.25,-.1,1.15)],.62,[1.25,.95,.85],parent=n)
    h=empty((-.3,-.2,1.5),n,(4,-inc*.4,0))
    sph(c1,(0,.05,.15),.82,(1,1,.88),parent=h); sph(c1,(0,-.72,.02),.55,(1.05,1.0,.62),parent=h)
    j=empty((0,-.1,-.22),h,(-mand,0,0)); sph(c2,(0,-.55,-.1),.5,(1.0,1.15,.36),parent=j); sph(mat('lg','#ff7d8c',.3,emit=.2),(0,-.55,.03),.33,(.9,1.15,.2),parent=j)
    for s in(-1,1):
        for q in(0,1,2): cyl(ch,(s*(.4-.08*q),-.78-.17*q,-.27),.055,.2,0,0,(180,0,0),h); 
        for q in(0,1): cyl(ch,(s*.36,-.6-.25*q,.08),.05,.18,0,0,(0,0,0),j)
        olho(h,(s*.38,-.62,.42),.23,'#3a0c14',dor=modo=='dor',atk=at); sobr(h,(s*.38,-.74,.7),s,-24 if modo!='calmo' else 14,'#5a1024',.24,.09)
        tube(ch,[(s*.45,.15,.72),(s*.75,.35,1.15),(s*.7,.3,1.65)],.2,[1.2,.85,.15],parent=h); sph(c2,(s*.18,-1.2,.2),.07,parent=h)
        extr(as_,[(0,.3),(s*.55,.45),(s*.4,.05),(s*.5,-.2),(0,-.25)],.05,.04,(s*.72,.2,.1),(0,0,s*-20),h)
    for i in range(4): cyl(ch,(-.15+.12*i,.75-.0*i,1.15-.5*i),.15,.4,0,0,(-60,0,0),n)
    # colar de placa #REF!
    g=empty((.02,-1.42,.02),c,(10,3*b,0)); box(mat('pl','#ffcf4d',.25,metal=.7,emit=.2),(0,0,0),(1.75,.1,.74),.1,parent=g); text(mat('rt','#4a0c1c',.6),'#REF!',.72,.03,(0,-.07,-.01),parent=g,bev=.01)
D=dict(dragao=dragao,gosma=gosma,ogro=ogro,diabrete=diabrete,fantasma=fantasma,morcego=morcego,bruxa=bruxa,bau=bau,coruja=coruja,filhote=filhote)
CAM=dict(dragao=(7.6,(.15,0,.35)),gosma=(4.6,(0,0,.45)),ogro=(5.4,(0,0,.45)),diabrete=(4.6,(0,0,.1)),fantasma=(4.2,(0,0,0)),morcego=(5.2,(0,0,.1)),bruxa=(4.8,(0,0,.2)),bau=(3.9,(0,0,.1)),coruja=(3.9,(0,0,0)),filhote=(3.6,(0,0,.1)))
YAW=dict(bau=-14,coruja=26,filhote=26,fantasma=-22,morcego=-18)
def frame(n,modo,t,path,res=320,samples=20):
    sc,ce=CAM[n]; reset(res,samples,sc,8,ce); p=empty((0,0,0),None,(0,0,YAW.get(n,-30)))
    if n=='dragao' and res==320: bpy.context.scene.render.resolution_x=bpy.context.scene.render.resolution_y=640
    D[n](p,t,modo); shot(path)
if __name__=='__main__':
    # monstros.py nome modo i n saida
    for job in sys.argv[1:]:
        n,modo,i,N=job.split(':'); frame(n,modo,int(i)/int(N),f'/home/user/arte/out/{n}_{modo}_{int(i):02d}.png')
