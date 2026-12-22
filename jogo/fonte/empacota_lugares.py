"""Junta as peças de lugares.py no atlas lugares.webp e em arte/lugares.js (mesmo formato de arte.js)."""
from PIL import Image
import numpy as np, glob, os, json, sys
sys.path.insert(0,'/home/user/arte'); src=open('/home/user/arte/lugares.py').read(); i=src.index('C2=dict('); exec(src[i:src.index('\n',i)])
DST='/home/claude/palco-excel/jogo/arte/'; PP=54; L=[]
for n,cam in C2.items():
    im=Image.open(f'/home/user/arte/lug/{n}.png').convert('RGBa'); S=im.size[0]; s=min(1,PP/(S/cam)); N=round(S*s); im=im.resize((N,N),Image.LANCZOS).convert('RGBA'); a=np.array(im)[...,3]>6; ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]; b=(xs[0],ys[0],xs[-1]+1,ys[-1]+1); pp=N/cam; L.append(('ce_'+n,im.crop(b),(b[0]-N/2)/pp,(b[1]-N/2)/pp,pp))
L.sort(key=lambda t:-t[1].size[1]); W=1024; x=y=h=0; pos=[]
for t in L:
    w,hh=t[1].size
    if x+w+4>W: x=0; y+=h; h=0
    pos.append((x+2,y+2)); x+=w+4; h=max(h,hh+4)
at=Image.new('RGBA',(W,y+h)); J={}
for t,p in zip(L,pos): at.paste(t[1],p); J[t[0]]=['lugares',p[0],p[1],*t[1].size,round(t[2],3),round(t[3],3),round(t[4],2)]
at.save(DST+'lugares.webp',quality=84,method=5,alpha_quality=90); open(DST+'lugares.js','w').write('/* gerado por fonte/empacota_lugares.py */\n(function(r){const C=r.CA1=r.CA1||{};Object.assign(C.ARTE,'+json.dumps(J,separators=(',',':'))+')})(typeof window!=="undefined"?window:globalThis);\n'); print(at.size,os.path.getsize(DST+'lugares.webp')//1024,'KB')
