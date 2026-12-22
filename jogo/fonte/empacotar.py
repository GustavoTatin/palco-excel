"""Junta os renders em atlas webp + arte.js com a posição de cada quadro.
Cada quadro: [atlas, x, y, w, h, ox, oy, ppu]  (ox,oy = canto do recorte em relação ao centro da câmera, em unidades)"""
from PIL import Image
import numpy as np, glob, os, json, re
OUT='/home/user/arte/out/'; DST='/home/claude/palco-excel/jogo/arte/'; os.makedirs(DST,exist_ok=True)
CAM=dict(gosma=4.6,ogro=5.4,diabrete=4.6,fantasma=4.2,morcego=5.2,bruxa=4.8,bau=3.9,coruja=3.9,filhote=3.6,dragao=7.6,corpo=4.6,pe=1.4,mao=1.2,
 espada=4.4,martelo=4.4,arco=4.0,escudo_se=3.0,escudo_seerro=3.0,elmo_maximo=7.6,elmo_minimo=6.4,armadura_contse=6.4,armadura_somase=6.4)
CE=dict(arvore=5.8,arvore2=5.8,pinheiro=5.4,arbusto=3.2,pedra=3.6,cogumelo=2.6,placa=3.6,cerca=3.8,casa=5.6,casa2=5.6,moinho=6.4,moinho_pas=4.6,barraca=4.2,torre=8.4,muro=4.4,tocha=3.6,lapide=2.6,arvore_seca=5.4,cristal=4.0,ouro=4.6,castelo=9.4,moeda=2.5,coroa=2.6,coracao=2.6)
CZ=dict(espada=1.05,martelo=1.05) # centro da câmera acima do punho
# px por unidade no atlas
PPU=dict(corpo=76,pe=76,mao=76,espada=62,martelo=62,arco=62,escudo_se=70,escudo_seerro=70,elmo_maximo=76,elmo_minimo=76,armadura_contse=76,armadura_somase=76,dragao=78,coruja=40,filhote=46,bau=52)
CPPU=dict(moeda=44,coroa=52,coracao=36,castelo=62,torre=60,casa=66,casa2=66,moinho=62,moinho_pas=62,arvore=58,arvore2=58,pinheiro=58)
def grupo(f):
    b=os.path.basename(f)[:-4]
    if b.startswith('ce_'): return {'moeda':'celo','coroa':'celo','coracao':'celo'}.get(b[3:],'mundo')
    for p in ('corpo_','it_'):
        if b.startswith(p): return 'celo'
    if b in('pe','mao'): return 'celo'
    m=b.split('_')[0]
    return {'coruja':'amigos','filhote':'amigos','bau':'amigos'}.get(m,m)
G={}
for f in sorted(glob.glob(OUT+'*.png')):
    b=os.path.basename(f)[:-4]
    if b in('perna','braco'): continue
    if b.startswith('ce_'): n=b[3:]; cam=CE[n]; ppu=CPPU.get(n,56)
    else:
        n=re.sub(r'^it_','',b); k=re.sub(r'_(idle|atk|dor|calmo)_\d+$','',n); k=re.sub(r'_\d$','',k) if b.startswith('it_') else k
        if b.startswith('corpo_'): k='corpo'
        cam=CAM[k]; ppu=PPU.get(k,64)
    im=Image.open(f).convert('RGBA'); S=im.size[0]; nat=S/cam
    s=min(1,ppu/nat); 
    a=np.array(im)
    # pré-multiplica para reduzir sem halo
    if s<1:
        pm=a.astype(np.float32); pm[...,:3]*=pm[...,3:]/255; ns=round(S*s)
        ch=[np.array(Image.fromarray(pm[...,i]).resize((ns,ns),Image.LANCZOS)) for i in range(4)]
        al=np.clip(ch[3],0,255); rgb=[np.clip(np.where(al>0.5,c/np.maximum(al,.5)*255,0),0,255) for c in ch[:3]]
        a=np.dstack(rgb+[al]).astype('uint8'); S=ns
    m=a[...,3]>6; ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]; y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
    pp=S/cam; cz=CZ.get(re.sub(r'_\d$','',n),0)
    G.setdefault(grupo(f),[]).append((n if not b.startswith('ce_') else 'ce_'+n,Image.fromarray(a[y0:y1,x0:x1]),(x0-S/2)/pp,(y0-S/2)/pp-cz,pp))
J={}; tot=0
for g,L in G.items():
    L.sort(key=lambda t:-t[1].size[1]); area=sum((t[1].size[0]+4)*(t[1].size[1]+4) for t in L); W=min(2048,max(512,int((area*1.12)**.5/64+1)*64, max(t[1].size[0] for t in L)+4)); x=y=h=0; pos=[]
    for t in L:
        w,hh=t[1].size
        if x+w+4>W: x=0;y+=h;h=0
        pos.append((x+2,y+2)); x+=w+4; h=max(h,hh+4)
    H=y+h; at=Image.new('RGBA',(W,H))
    for t,p in zip(L,pos):
        at.paste(t[1],p); J[t[0]]=[g,p[0],p[1],t[1].size[0],t[1].size[1],round(t[2],3),round(t[3],3),round(t[4],2)]
    at.save(DST+g+'.webp',quality=84,method=5,alpha_quality=90); s=os.path.getsize(DST+g+'.webp'); tot+=s; print(g,len(L),W,H,s//1024,'KB')
open(DST+'arte.js','w').write('/* gerado por fonte/empacotar.py: posição de cada quadro nos atlas */\n(function(r){(r.CA1=r.CA1||{}).ARTE='+json.dumps(J,separators=(',',':')).replace('],','],\n')+';if(typeof module!=="undefined")module.exports=r.CA1})(typeof window!=="undefined"?window:globalThis);\n')
print('total KB',tot//1024)
