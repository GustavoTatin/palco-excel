#!/bin/sh
# Traz os vilões articulados do projeto visual para o jogo. uso: sh fonte/viloes.sh /mnt/project-files/jogo-celo/projeto/pecas
cd "$(dirname "$0")/.." && cp "$1/boneco.js" js/boneco.js && node -e '
const fs=require("fs"),R=JSON.parse(fs.readFileSync(process.argv[1]+"/rig.json")),D={bau:"guarda"},o={};
for(const n of Object.keys(R)){if(/^(celo|dragao|meio)$/.test(n))continue;const k=D[n]||n;const r=R[n];o[k]={anim:n,chao:r.chao,alt:r.alt,pecas:r.pecas};fs.copyFileSync(process.argv[1]+"/"+n+".webp","arte/v_"+k+".webp");
 let x0=1e9,x1=-1e9,y0=1e9;for(const p of r.pecas){if(p.o===0)continue;x0=Math.min(x0,p.x);x1=Math.max(x1,p.x+p.w);y0=Math.min(y0,p.y);}console.log(k,"alt",r.alt,"chao",r.chao,"esq",x0-r.chao[0],"dir",x1-r.chao[0],"altura real",r.chao[1]-y0);}
fs.writeFileSync("arte/rig.js","/* gerado por fonte/viloes.sh */(function(g){(g.CA1=g.CA1||{}).RIG="+JSON.stringify(o)+"})(window);");' "$1"; ls -la arte/v_* arte/rig.js
