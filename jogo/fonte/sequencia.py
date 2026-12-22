"""Transforma pastas de quadros PNG com fundo transparente em sequências que o jogo entende.

  python3 sequencia.py pedido.json

pedido.json:
{ "celo": { "altura": 92,                         altura do personagem em pé, em unidades da cena (o Celo tem 92, a gosma 66, o ogro 104, o dragão 222)
            "chao": 1540,                         linha do chão em pixels do quadro (sem isso: o ponto mais baixo do primeiro quadro)
            "centro": 900,                        meio do corpo em pixels (sem isso: o meio do primeiro quadro)
            "parado":  { "pasta": "celo/parado", "fps": 10 },
            "andar":   { "pasta": "celo/andar", "passo": 72 },      passo = quanto a estrada anda em um ciclo inteiro
            "golpe":   { "pasta": "celo/golpe", "contato": 6 },     contato = número do quadro (de 0) em que a arma encosta
            "dano":    { "pasta": "celo/dano", "fps": 14 },
            "queda":   { "pasta": "celo/queda", "fps": 12, "para": true },
            "vitoria": { "pasta": "celo/vitoria", "fps": 12 } } }

Sai arte/seq_NOME.webp e arte/sequencias.js. Um personagem que não está no pedido continua com a arte atual."""
import sys, json, glob, os
from PIL import Image
aqui=os.path.dirname(os.path.abspath(__file__)); DST=os.path.join(aqui,'..','arte'); ped=sys.argv[1]; base=os.path.dirname(os.path.abspath(ped)); P=json.load(open(ped)); PPU=2.6  # pixels do atlas por unidade da cena
QUADROS={}; SEQ={}
for nome,p in P.items():
    todos=[]
    for est,e in p.items():
        if not isinstance(e,dict): continue
        fs=sorted(glob.glob(os.path.join(base,e['pasta'],'*.png')))
        if not fs: raise SystemExit(f'sem quadros em {e["pasta"]}')
        if est=='golpe' and not 0<e.get('contato',len(fs)//2)<len(fs): raise SystemExit(f'{nome}: contato fora da sequência')
        SEQ.setdefault(nome,{})[est]=dict(q=[f'seq_{nome}_{est}_{i:02d}' for i in range(len(fs))],**{k:e[k] for k in('fps','passo','para') if k in e}); 
        if est=='golpe': SEQ[nome][est]['contato']=e.get('contato',len(fs)//2)
        todos+=[(f'seq_{nome}_{est}_{i:02d}',f) for i,f in enumerate(fs)]
    r=Image.open(todos[0][1]).convert('RGBA').getbbox(); chao=p.get('chao',r[3]); centro=p.get('centro',(r[0]+r[2])/2); pp=(chao-r[1])/p['altura']; s=min(1,PPU/pp); cortes=[]
    for n,f in todos:
        im=Image.open(f).convert('RGBA'); b=im.getbbox() or (0,0,1,1); c=im.crop(b).convert('RGBa'); c=c.resize((max(1,round(c.width*s)),max(1,round(c.height*s))),Image.LANCZOS).convert('RGBA'); cortes.append((n,c,(b[0]-centro)/pp,(b[1]-chao)/pp))
    cortes.sort(key=lambda t:-t[1].height); area=sum((c.width+4)*(c.height+4) for _,c,_,_ in cortes); W=min(2048,max(int(area**.5*1.08)//64*64+64,max(c.width for _,c,_,_ in cortes)+4)); x=y=h=0; pos=[]
    for _,c,_,_ in cortes:
        if x+c.width+4>W: x=0; y+=h; h=0
        pos.append((x+2,y+2)); x+=c.width+4; h=max(h,c.height+4)
    if y+h>4096: raise SystemExit(f'{nome}: quadros demais para um atlas de celular ({y+h} px). Use menos quadros.')
    at=Image.new('RGBA',(W,y+h))
    for (n,c,ox,oy),q in zip(cortes,pos): at.paste(c,q); QUADROS[n]=[f'seq_{nome}',q[0],q[1],c.width,c.height,round(ox,2),round(oy,2),round(pp*s,3)]
    f=os.path.join(DST,f'seq_{nome}.webp'); at.save(f,quality=84,method=5,alpha_quality=90); print(nome,len(cortes),'quadros',at.size,os.path.getsize(f)//1024,'KB')
open(os.path.join(DST,'sequencias.js'),'w').write('/* gerado por fonte/sequencia.py */\n(function(r){const C=r.CA1=r.CA1||{};Object.assign(C.ARTE,'+json.dumps(QUADROS,separators=(',',':'))+');C.SEQ='+json.dumps(SEQ,separators=(',',':'))+'})(typeof window!=="undefined"?window:globalThis);\n')
