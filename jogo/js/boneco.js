/* Boneco articulado do Cavaleiro A1. Desenha as pecas recortadas com movimento elastico.
   CA1Boneco.desenha(ctx, imagem, RIG.celo, CA1Boneco.ANIM.celo.andar, fase0a1, {x,y,altura})  x,y = ponto do chao */
(function(r){
const S=Math.sin,PI=Math.PI,T=2*PI,cl=(v,a,b)=>v<a?a:v>b?b:v;
const E={l:u=>u,s:u=>u*u*(3-2*u),i:u=>u*u*u,o:u=>1-Math.pow(1-u,3),e:u=>u<=0?0:u>=1?1:1+Math.pow(2,-9*u)*S((u*7-.75)*T/3)};
// quadros-chave: k(t,[tempo,valor,curva],...)
const k=(t,...p)=>{if(t<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(t<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*E[b[2]||'s']((t-a[0])/(b[0]-a[0]))}return p[p.length-1][1]};
const vol=s=>({sy:s,sx:1/Math.sqrt(s)});          // amassa sem perder volume
const pisca=(t,c)=>1-.92*Math.max(0,1-Math.abs(t-c)/.035);
const CICLO=112;                                    // px (na escala da folha) que o pe percorre apoiado
const pe=(f,ap)=>{f=(f%1+1)%1;if(f<ap)return{x:CICLO*(.5-f/ap),y:0,r:0};const u=(f-ap)/(1-ap);return{x:CICLO*(E.s(u)-.5),y:-46*S(PI*u),r:26*S(PI*u)*(u<.5?1:-.5)}};
const APOIO=.36;
const olho=(sy,f,d)=>({olho_e:{sy,o:f?0:1},olho_d:{sy,o:f?0:1},arco_e:{o:f,sx:.72,sy:1.15*d},arco_d:{o:f,sx:.72,sy:1.15*d}});
const ANIM={celo:{
 parado:{dur:1.2,loop:1,f:t=>{const b=S(T*t),c=S(T*t-.9);return{raiz:vol(1+.022*b),cubo:{y:-5*b,r:.8*S(T*t+.4)},elmo:{y:-5*c,r:1.6*c},penacho:{r:7*S(T*t-1.7),onda:[7,T*t]},capa:{onda:[13,T*t],r:2*c},braco_d:{r:-4*c},espada:{r:4*c},braco_e:{r:2*b},escudo:{r:-2*c},olho_e:{sy:pisca(t,.62)},olho_d:{sy:pisca(t,.62)}}}},
 andar:{dur:.62,loop:1,passo:CICLO/APOIO,f:t=>{const a=pe(t,APOIO),d=pe(t+.5,APOIO),q=2*T*(t-.13),s=S(q),l=S(q-1.1),w=S(T*t);return{raiz:{y:-13-13*s,...vol(1+.045*S(q+.5)),r:2.5},perna_e:a,perna_d:d,cintura:{r:2*w,skx:.05*w},cubo:{y:-6*s,r:2.2*S(T*t+.5)+2},elmo:{y:-9*l-2,r:-2.5*l},penacho:{r:9*l-6,onda:[12,2*T*t]},capa:{r:5+4*l,onda:[22,2*T*t]},braco_d:{r:-10*w-4},espada:{r:14*S(T*t-.6)-14},braco_e:{r:8*w},escudo:{r:-6*S(T*t-.6)},boca:{sx:1.06}}}},
 golpe:{dur:.7,contato:.43,f:t=>{const p=k(t,[0,0],[.24,1,'o'],[.36,1.08],[.43,0,'i'],[1,0]),g=k(t,[.36,0],[.43,1,'i'],[.56,1],[1,0]);return{
   raiz:{x:k(t,[0,0],[.26,-34,'o'],[.36,-40],[.43,64,'i'],[.6,52],[1,0]),r:-7*p+7*g,...vol(k(t,[0,1],[.2,.88,'o'],[.36,.9],[.41,1.12,'i'],[.47,.9],[.62,1.03],[.8,.99],[1,1]))},
   perna_d:{x:k(t,[.34,0],[.43,46,'i'],[.65,46],[.85,0]),y:k(t,[.34,0],[.385,-26],[.43,0],[.65,0],[.75,-18],[.85,0])},perna_e:{x:-10*p-20*g},
   cubo:{r:-7*p+6*g,x:-8*p+12*g},elmo:{r:k(t,[0,0],[.24,5],[.43,-9,'i'],[.55,7],[.7,-3],[1,0]),y:k(t,[.4,0],[.47,-12],[.58,3],[.7,0])},
   braco_d:{r:k(t,[0,0],[.24,-78,'o'],[.36,-84],[.43,22,'i'],[.55,34],[1,0]),sx:k(t,[.36,1],[.41,1.22],[.5,1.08],[.7,1])},espada:{r:k(t,[0,0],[.24,-122,'o'],[.36,-130],[.43,-88,'i'],[.55,-84,'o'],[.72,-58],[1,0]),sx:1,sy:1},
   braco_e:{r:12*p-10*g},escudo:{r:-8*p+10*g},capa:{r:-8*p+16*g,onda:[14+22*g,T*(t*2)]},penacho:{r:14*p-26*g+k(t,[.5,0],[.62,20],[.76,-8],[.9,0]),onda:[8,T*2*t]},cintura:{r:3*p-3*g},
   olho_e:{sy:k(t,[0,1],[.24,.72],[.43,1.12,'i'],[1,1])},olho_d:{sy:k(t,[0,1],[.24,.72],[.43,1.12,'i'],[1,1])},sobr_e:{y:5*p,r:5*p},sobr_d:{y:5*p,r:-5*p},boca:{sx:k(t,[.36,1],[.43,1.2],[.8,1.1],[1,1]),sy:k(t,[.36,1],[.43,1.9],[.7,1.5],[1,1])}}}},
 dano:{dur:.5,f:t=>{const g=k(t,[0,0],[.12,1,'o'],[.4,.85],[1,0]),z=S(t*30)*(1-t);return{raiz:{x:-46*g,r:-9*g,...vol(k(t,[0,1],[.1,.84,'o'],[.32,1.08],[.55,.97],[1,1]))},cubo:{r:-5*g+3*z},elmo:{y:-26*k(t,[0,0],[.2,1,'o'],[.5,0,'i'],[1,0]),r:-10*g+5*z},penacho:{r:22*g-10*z},capa:{r:-14*g,onda:[18,T*2*t]},braco_e:{r:-14*g},escudo:{r:16*g+4*z,x:14*g},braco_d:{r:-22*g},espada:{r:26*g},olho_e:{sy:1-.72*g},olho_d:{sy:1-.72*g},sobr_e:{y:9*g,r:8*g},sobr_d:{y:9*g,r:-8*g},boca:{sy:1-2*g,sx:1-.3*g}}}},
 queda:{dur:1,para:1,f:t=>{const g=k(t,[0,0],[.35,1,'s']),b=k(t,[.35,0],[.42,1,'o'],[.6,-.4],[.78,.2],[1,0]);return{raiz:{...vol(1-.2*b),x:-20*g,y:-34*S(PI*cl(t/.35,0,1))},perna_e:{x:-34*g,y:4*g,r:12*g},perna_d:{x:40*g,r:-24*g},cintura:{y:52*g},cubo:{r:-6*g+3*S(T*t*1.5)*(t>.5?1-t:0),y:6*g},elmo:{r:11*g+5*b,y:14*g-14*b,x:8*g},penacho:{r:-18*g+14*b},capa:{r:-12*g,onda:[8,T*t]},braco_e:{r:16*g},escudo:{r:14*g,y:12*g},braco_d:{r:26*g},espada:{r:-14*g},...olho(1-.88*g,g>.6?1:0,1),sobr_e:{y:-12*g,r:-26*g},sobr_d:{y:-12*g,r:26*g},boca:{sy:1-1.7*g,sx:1-.25*g}}}},
 vitoria:{dur:1.2,loop:1,f:t=>{const u=cl((t-.16)/.5,0,1),h=S(PI*u),p=k(t,[0,0],[.13,1,'o'],[.2,0,'i'],[1,0]),q=k(t,[.62,0],[.68,1,'o'],[.8,-.3],[1,0]),w=k(t,[0,.25],[.3,1,'o'],[.72,1],[1,.25]);return{raiz:{y:-120*h,...vol(1-.13*p-.14*q+.1*h),r:3*S(T*t)},perna_e:{x:-16*h,y:12*h,r:16*h},perna_d:{x:16*h,y:8*h,r:-18*h},cubo:{r:-3*w},elmo:{y:-22*k(t,[.3,0],[.55,1],[.74,0,'i'],[1,0]),r:4*S(T*t-1)},penacho:{r:16*S(T*t-1.4),onda:[10,T*t]},capa:{r:-8*h+4,onda:[24,T*t],sy:1+.12*h},braco_d:{r:-86*w+6*S(2*T*t)*w},espada:{r:-68*w},braco_e:{r:30*w},escudo:{r:-14*w},...olho(k(t,[0,1],[.16,.3],[.78,.3],[.9,1]),t>.14&&t<.8?1:0,-1),sobr_e:{y:-9*w,r:-22*w},sobr_d:{y:-9*w,r:22*w},boca:{sx:1+.22*w,sy:1+1*w}}}}
},
meio:{
 parado:{dur:1.2,loop:1,f:t=>{const a=S(T*t),b=S(T*t-1),c=S(T*t-2);return{baixo:{y:-6*a,r:2*b,...vol(1+.03*a)},meio:{y:-14*b,r:2.5*a,...vol(1+.025*b)},cima:{y:-20*c,r:-4*b,...vol(1+.03*c)},mao_e:{y:-22*c,r:12*S(2*T*t)},mao_d:{y:20*c,r:-10*b},faiscas:{sx:1+.05*S(2*T*t),sy:1+.05*S(2*T*t),o:.75+.25*S(2*T*t)}}}},
 andar:{dur:.7,loop:1,passo:260,f:t=>{const u=cl(t/.6,0,1),h=S(PI*u),q=k(t,[0,1],[.12,0],[.56,0],[.64,1,'o'],[.86,-.35],[1,1]),l=S(T*t-1.2),m=S(T*t-2);return{raiz:{y:-70*h,...vol(1-.12*q+.05*h)},baixo:{r:-5*h},pe_e:{r:22*h},pe_d:{r:-26*h},meio:{y:16*l+6,r:-4*h},cima:{y:26*m,r:-5*l},mao_e:{y:30*l,r:16*l},mao_d:{y:30*m,r:-16*l},faiscas:{o:.8}}}},
 golpe:{dur:.7,contato:.44,f:t=>{const p=k(t,[0,0],[.25,1,'o'],[.36,1.1],[.44,0,'i'],[1,0]),g=k(t,[.36,0],[.44,1,'i'],[.55,.9],[1,0]);return{raiz:{x:46*p-70*g,...vol(k(t,[0,1],[.25,.9],[.42,1.1,'i'],[.5,.92],[.66,1.03],[1,1]))},baixo:{r:6*p-4*g},meio:{x:40*p-96*g,y:18*p,r:12*p-16*g,sx:1-.06*p+.12*g},cima:{x:64*p-130*g,y:34*p+30*g,r:16*p-26*g},mao_e:{x:90*p-70*g,y:-40*p+40*g,r:40*p-40*g,sx:1+.3*g,sy:1+.3*g},mao_d:{x:40*p-90*g,y:-60*p,r:-30*p+20*g},faiscas:{o:1-.7*p,sx:1+.2*g,sy:1+.2*g}}}},
 dano:{dur:.5,f:t=>{const g=k(t,[0,0],[.14,1,'o'],[.4,.8],[1,0]),z=S(t*34)*(1-t);return{raiz:{x:50*g},baixo:{y:10*g,r:8*g},meio:{r:14*g+4*z,sx:1-.1*g,sy:1+.12*g},cima:{y:-70*g,x:40*g,r:24*g+8*z},mao_e:{x:-40*g,y:-50*g,r:-40*g},mao_d:{x:50*g,y:-40*g,r:40*g},faiscas:{sx:1+.25*g,sy:1+.25*g}}}},
 queda:{dur:1.1,para:1,f:t=>{const j=k(t,[0,0],[.12,-.25,'o'],[.34,1,'i']),b=k(t,[.34,0],[.4,1,'o'],[.54,-.6],[.7,.3],[.85,0]),h=S(PI*cl((t-.6)/.34,0,1));return{raiz:{y:-60*h,...vol(1-.13*b+.06*h)},baixo:{y:-4*j},meio:{y:42*j+8*b,x:-50*j,r:-13*j},cima:{y:104*j+16*b,x:-106*j,r:-4*j},mao_e:{x:30*j,y:-90*k(t,[.4,0],[.65,1,'o']),r:14*S(T*2*t)*j},mao_d:{x:-50*j,y:-240*k(t,[.4,0],[.65,1,'o']),r:-14*S(T*2*t)*j},faiscas:{o:1-j*.2,sx:1+.12*b,sy:1+.12*b}}}}
},
dragao:{
 parado:{dur:2.4,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.9),c=S(T*t-1.7);return{corpo:vol(1+.018*a),cabeca:{y:-5*b,r:2*b},asa_d:{r:-4*b,skx:.03*b,sy:1+.03*c},asa_e:{r:4*b,sy:1+.03*c},pata:{r:5*c,y:-3*a},cauda:{r:5*c,onda:[0,0]},...fl(t,5,1)}}},
 andar:{dur:1.2,loop:1,passo:190,f:t=>{const w=S(T*t),b=S(2*T*t);return{raiz:{r:2.6*w,y:-7-7*b},corpo:vol(1+.03*S(2*T*t-.5)),cabeca:{r:-3*w+2*b,y:-6*b},asa_d:{r:-7*b,sy:1+.07*b},asa_e:{r:7*b,sy:1+.07*b},pata:{r:9*w},cauda:{r:9*S(T*t-1)},...fl(t,8,1)}}},
 golpe:{dur:1.1,contato:.5,f:t=>{const p=k(t,[0,0],[.3,1,'o'],[.42,1.08],[.5,0,'i'],[1,0]),g=k(t,[.42,0],[.5,1,'i'],[.62,.92],[1,0]);return{raiz:{x:30*p-56*g,r:4*p-6*g},corpo:vol(1+.05*p-.05*g+.03*S(PI*cl((t-.62)/.2,0,1))),cabeca:{r:16*p-15*g,x:34*p-62*g,y:-30*p+34*g,sx:1+.06*g},asa_d:{r:-16*p+16*g,sy:1+.1*p-.12*g},asa_e:{r:14*p-12*g},pata:{r:52*p-34*g,x:14*p-30*g,y:-24*p+16*g},cauda:{r:-12*p+16*g},...fl(t,6,1+.3*g)}}},
 dano:{dur:.55,f:t=>{const g=k(t,[0,0],[.13,1,'o'],[.4,.8],[1,0]),z=S(t*32)*(1-t);return{raiz:{x:36*g,r:4*g},corpo:vol(1-.05*g),cabeca:{r:12*g+4*z,x:16*g,y:-10*g},asa_d:{r:10*g},asa_e:{r:-10*g},pata:{r:24*g},cauda:{r:-14*g+6*z},...fl(t,6,1+.35*g)}}},
 queda:{dur:1.6,para:1,f:t=>{const g=k(t,[.05,0],[.45,1]),h=k(t,[.62,0],[.78,1,'o'],[1,.6]),j=k(t,[.2,0],[.55,1,'i']);return{corpo:vol(1-.05*g+.05*h),cabeca:{r:-9*g+13*h,y:26*g-34*h},asa_d:{r:14*g-24*h,sy:1-.1*g+.12*h},asa_e:{r:-10*g+18*h},pata:{r:-16*g+46*h+8*S(T*3*t)*h},cauda:{r:8*g-14*h},calma:{o:k(t,[.6,0],[.66,1])},rem_corpo:{o:k(t,[.5,0],[.62,1])},rem_asa:{o:k(t,[.5,0],[.62,1])},rem_cauda:{o:k(t,[.5,0],[.62,1])},...volta(j)}}}
}};
/* === animacoes dos viloes do bloco 1 (acrescentado em boneco.js) === */
const troca=(t,a,b)=>({a:t<a?1:t>b?0:1-(t-a)/(b-a),b:t<a?0:t>b?1:Math.min(1,(t-a)/(b-a)*2)});
const pis=(t,...c)=>c.some(x=>Math.abs(t-x)<.028)?1:0;
Object.assign(ANIM,{
oca:{
 parado:{dur:1.6,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.8);return{corpo:{...vol(1+.025*a),r:1.2*b},braco_e:{r:7*b},braco_d:{r:-7*b},sobr_e:{y:-5*b,r:3*b},sobr_d:{y:-5*b,r:-3*b},pisca:{o:pis(t,.7)}}}},
 andar:{dur:.7,loop:1,passo:170,f:t=>{const w=S(T*t),q=S(2*T*t);return{raiz:{y:-8-8*q},perna_e:{r:24*w,y:-16*Math.max(0,S(T*t+1.2))},perna_d:{r:-24*w,y:-16*Math.max(0,-S(T*t+1.2))},corpo:{r:4*w,...vol(1+.035*S(2*T*t-.6))},braco_e:{r:14*w},braco_d:{r:14*w},sobr_e:{y:-4*q},sobr_d:{y:-4*q}}}},
 golpe:{dur:.75,contato:.45,f:t=>{const p=k(t,[0,0],[.26,1,'o'],[.37,1.1],[.45,0,'i'],[1,0]),g=k(t,[.37,0],[.45,1,'i'],[.58,.9],[1,0]);return{raiz:{x:40*p-90*g,...vol(k(t,[0,1],[.26,.86,'o'],[.4,1.12,'i'],[.47,.9],[.64,1.04],[1,1]))},corpo:{r:9*p-10*g,sy:1+.06*p+.12*g,sx:1-.03*p+.1*g},braco_e:{r:-34*p+46*g},braco_d:{r:34*p-46*g},sobr_e:{y:6*p-22*g,r:18*p},sobr_d:{y:6*p-22*g,r:-18*p},perna_d:{x:-26*g},perna_e:{x:-40*g}}}},
 dano:{dur:.5,f:t=>{const g=k(t,[0,0],[.13,1,'o'],[.4,.8],[1,0]),z=S(t*32)*(1-t);return{raiz:{x:46*g,r:6*g},corpo:{r:5*g+3*z,sy:1-.13*g,sx:1+.08*g},braco_e:{r:40*g+10*z},braco_d:{r:-40*g-10*z},sobr_e:{y:-24*g},sobr_d:{y:-24*g},pisca:{o:t>.08&&t<.6?1:0}}}},
 queda:{dur:1.5,para:1,f:t=>{const n=k(t,[.12,0],[.34,1.25,'o'],[.42,1]),c=t>.46?1:0,b=k(t,[.46,0],[.52,1,'o'],[.66,-.5],[.8,.25],[1,0]),q=k(t,[.05,0],[.2,1]);return{raiz:{y:-46*S(PI*cl((t-.62)/.3,0,1))},corpo:{o:c?0:1,...vol(1+.1*q*(1-c)-.1*b)},corpo_b:{o:c},flor:{o:n>0&&!c?1:0,sx:n,sy:n,r:-90*(1-cl(n,0,1))},braco_e:{r:-30*q*(1-c)+34*c*k(t,[.46,0],[.6,1])},braco_d:{r:30*q*(1-c)-34*c*k(t,[.46,0],[.6,1])},sobr_e:{y:-14*q,o:c?0:1},sobr_d:{y:-14*q,o:c?0:1}}}}
},
bau:{
 parado:{dur:1.6,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.9);return{corpo:vol(1+.012*a),tampa:{r:2.5+2.5*b},lingua:{r:-2*b,sy:1+.03*a},braco_e:{r:5*b},braco_d:{r:-5*b},sobr_e:{y:-4*a,r:3*a},sobr_d:{y:-6*b,r:4*b},pisca:{o:pis(t,.35)}}}},
 andar:{dur:.7,loop:1,passo:150,f:t=>{const w=S(T*t),q=S(2*T*t);return{raiz:{y:-8-8*q},corpo:{r:4.5*w},pe_e:{x:-34*w,y:-20*Math.max(0,S(T*t+1.3))},pe_d:{x:34*w,y:-20*Math.max(0,-S(T*t+1.3))},tampa:{r:3+4*S(2*T*t-.9)},lingua:{r:7*S(2*T*t-1.2)},braco_e:{r:12*w},braco_d:{r:12*w}}}},
 golpe:{dur:.75,contato:.46,f:t=>{const p=k(t,[0,0],[.26,1,'o'],[.38,1.08],[.46,0,'i'],[1,0]),g=k(t,[.38,0],[.46,1,'i'],[.58,.9],[1,0]);return{raiz:{x:44*p-84*g,r:5*p-8*g,...vol(k(t,[0,1],[.26,.92],[.41,1.08,'i'],[.48,.9],[.64,1.03],[1,1]))},tampa:{r:19*p-7*g},lingua:{r:6*p,sx:1+.05*g,sy:1+.1*p-.3*g},dentes:{y:0},braco_e:{r:-26*p+34*g},braco_d:{r:26*p-22*g},sobr_e:{y:-12*p+10*g},sobr_d:{y:-12*p+10*g},pe_e:{x:-30*g}}}},
 dano:{dur:.5,f:t=>{const g=k(t,[0,0],[.13,1,'o'],[.4,.8],[1,0]),z=S(t*34)*(1-t);return{raiz:{x:46*g,r:5*g},tampa:{r:12*g+5*z},lingua:{r:10*g+6*z},braco_e:{r:30*g},braco_d:{r:-30*g},sobr_e:{y:-20*g},sobr_d:{y:-20*g},pisca:{o:t>.08&&t<.55?1:0}}}},
 queda:{dur:1.4,para:1,f:t=>{const j=k(t,[0,0],[.16,-.35,'o'],[.36,1,'i']),c=t>=.37?1:0,b=k(t,[.36,0],[.43,1,'o'],[.58,-.5],[.74,.25],[1,0]),li=k(t,[.1,1],[.3,0]);return{corpo:vol(1-.09*b),tampa:{r:-5.5*cl(j,0,1)+10*Math.max(0,-j)*2.5,y:38*cl(j,0,1),o:c?0:1},tampa_b:{o:c,y:-10*Math.max(0,-b)},lingua:{sx:.35+.65*li,sy:.35+.65*li,o:t>.29?0:1},dentes:{o:c?0:1},braco_e:{r:24*k(t,[.4,0],[.6,1])},braco_d:{r:-24*k(t,[.4,0],[.6,1])}}}}
},
placa:{
 parado:{dur:1.6,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.9),c=S(T*t-1.7);return{poste:{r:1.2*a,...vol(1+.012*b)},seta_cima:{r:2.2*b,y:-4*b},seta_baixo:{r:-4*c},lenco:{r:2*c},pisca:{o:pis(t,.55)}}}},
 andar:{dur:.7,loop:1,passo:190,f:t=>{const w=S(T*t),q=S(2*T*t);return{raiz:{y:-8-9*q},perna_e:{r:17*w,y:-20*Math.max(0,S(T*t+1.3))},perna_d:{r:-17*w,y:-20*Math.max(0,-S(T*t+1.3))},poste:{r:3*w},seta_cima:{r:-5*S(T*t-.7),y:-5*q},seta_baixo:{r:8*S(T*t-1)},lenco:{r:5*S(2*T*t-1)}}}},
 golpe:{dur:.75,contato:.45,f:t=>{const p=k(t,[0,0],[.26,1,'o'],[.37,1.1],[.45,0,'i'],[1,0]),g=k(t,[.37,0],[.45,1,'i'],[.58,.9],[1,0]);return{raiz:{x:36*p-76*g},poste:{r:11*p-15*g,...vol(k(t,[0,1],[.26,.95],[.42,1.04,'i'],[.5,.96],[1,1]))},seta_cima:{r:-15*p+7*g,x:28*p-58*g,sx:1+.05*g},seta_baixo:{r:26*p-32*g},lenco:{r:-9*p+13*g},perna_e:{x:-24*g,r:-6*g},perna_d:{r:8*g}}}},
 dano:{dur:.55,f:t=>{const g=k(t,[0,0],[.13,1,'o'],[.4,.8],[1,0]),z=S(t*32)*(1-t);return{raiz:{x:40*g},poste:{r:8*g+3*z},seta_cima:{r:12*g+7*z,y:-16*g},seta_baixo:{r:-34*g+14*z},lenco:{r:10*g},pisca:{o:t>.08&&t<.55?1:0}}}},
 queda:{dur:1.5,para:1,f:t=>{const v=k(t,[.05,0],[.5,1,'l']),c=v>.5?1:0,b=k(t,[.5,0],[.57,1,'o'],[.7,-.5],[.84,.25],[1,0]),x=Math.max(.05,Math.abs(Math.cos(PI*v)));return{raiz:{...vol(1-.05*b)},poste:{r:0},seta_cima:{sx:x,o:c?0:1,y:-26*S(PI*v),r:3*b},seta_cima_b:{o:c},seta_baixo:{sx:1,r:10*S(2*PI*v)+6*b},lenco:{r:6*b}}}}
},
senhor:{
 parado:{dur:2.4,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.9),c=S(T*t-1.7);return{corpo:vol(1+.014*a),cabeca:{y:-6*b,r:1.8*b},braco_e:{r:3*c},braco_d:{r:-3*c},capa:{r:1.5*c},pisca:{o:pis(t,.3,.36)}}}},
 andar:{dur:1.15,loop:1,passo:170,f:t=>{const w=S(T*t),q=S(2*T*t);return{raiz:{y:-7-7*q,r:1.6*w},perna_e:{x:-34*w,y:-30*Math.max(0,S(T*t+1.4))},perna_d:{x:34*w,y:-30*Math.max(0,-S(T*t+1.4))},corpo:{r:2.4*w,...vol(1+.018*S(2*T*t-.5))},cabeca:{r:-3*w,y:-6*S(2*T*t-.8)},braco_e:{r:10*w},braco_d:{r:10*w},capa:{r:-4*S(T*t-.8)}}}},
 golpe:{dur:1.1,contato:.5,f:t=>{const p=k(t,[0,0],[.3,1,'o'],[.42,1.08],[.5,0,'i'],[1,0]),g=k(t,[.42,0],[.5,1,'i'],[.64,.92],[1,0]);return{raiz:{x:30*p-64*g},corpo:{r:6*p-8*g,...vol(1+.03*p-.05*g+.03*S(PI*cl((t-.64)/.2,0,1)))},cabeca:{r:5*p-8*g,y:-10*p+18*g},braco_e:{r:74*p-26*g,sx:1,sy:1+.06*g},braco_d:{r:-34*p+14*g},capa:{r:-6*p+9*g},perna_e:{x:-34*g}}}},
 dano:{dur:.55,f:t=>{const g=k(t,[0,0],[.13,1,'o'],[.4,.8],[1,0]),z=S(t*30)*(1-t);return{raiz:{x:32*g},corpo:{r:4*g+1.5*z},cabeca:{r:9*g+4*z,y:-14*g},braco_e:{r:24*g},braco_d:{r:-24*g},capa:{r:6*g},pisca:{o:t>.08&&t<.5?1:0}}}},
 queda:{dur:1.8,para:1,f:t=>{const o=k(t,[.02,0],[.12,-1],[.26,1],[.36,0]),n=k(t,[.34,0],[.46,1]),c=t>.5?1:0,b=k(t,[.5,0],[.57,1,'o'],[.7,-.5],[.84,.25],[1,0]),u=k(t,[.5,0],[.7,1,'o']);return{corpo:vol(1-.03*n*(1-c)+.03*u-.05*b),cabeca:{r:9*o,y:18*n*(1-c)-8*u,o:c?0:1},cabeca_b:{o:c},braco_e:{r:-6*n*(1-c)+30*u+5*b},braco_d:{r:6*n*(1-c)-30*u-5*b},capa:{r:3*o}}}}
},
centolinha:{
 parado:{dur:1.6,loop:1,f:t=>{const o={cabeca:{y:-7*S(T*t),r:2.2*S(T*t-.6)},pisca:{o:pis(t,.55)}};for(let i=0;i<9;i++)o['gomo'+i]={y:-6*S(T*t-.55*i-.4),...vol(1+.02*S(T*t-.55*i))};return o}},
 andar:{dur:.6,loop:1,passo:120,f:t=>{const o={cabeca:{y:-9*S(T*t+.6),r:3*S(T*t)}};for(let i=0;i<9;i++){const h=T*t-.75*i;o['gomo'+i]={y:-7-7*S(h)};o['perto'+i]={r:20*S(h+.6),y:-8*Math.max(0,S(h+1.9))};o['longe'+i]={r:-20*S(h+.6),y:-8*Math.max(0,-S(h+1.9))}}return o}},
 golpe:{dur:.8,contato:.47,f:t=>{const p=k(t,[0,0],[.28,1,'o'],[.39,1.08],[.47,0,'i'],[1,0]),g=k(t,[.39,0],[.47,1,'i'],[.6,.9],[1,0]),o={raiz:{x:0},cabeca:{x:26*p-34*g,y:-8*p+14*g,r:12*p-13*g,sx:1+.08*g,sy:1+.05*g},pisca:{o:0}};for(let i=0;i<9;i++){const m=i>4?.4:1-i*.15;o['gomo'+i]={r:i?0:5*p-6*g,x:(38-i*2)*p*(i>4?.5:1)-(62-i*7)*g,y:-20*p*S(i*.9+.6)*m-6*g*S(i),...vol(1+.05*p-.05*g)}}return o}},
 dano:{dur:.55,f:t=>{const g=k(t,[0,0],[.13,1,'o'],[.4,.8],[1,0]),z=S(t*32)*(1-t),o={cabeca:{x:34*g,y:-14*g,r:9*g+4*z},pisca:{o:t>.08&&t<.55?1:0}};for(let i=0;i<9;i++){const h=k(t,[.03*i,0],[.03*i+.13,1,'o'],[.03*i+.4,.4],[1,0]);o['gomo'+i]={x:(26-2*i)*h,y:-26*h*(i%2?1:-.15)}}return o}},
 queda:{dur:1.5,para:1,f:t=>{const j=k(t,[.08,0],[.2,-.12],[.44,1,'i']),c=t>.46?1:0,b=k(t,[.44,0],[.5,1,'o'],[.64,-.5],[.78,.2],[1,0]),o={tras:{x:-137*j},cabeca:{y:-12*k(t,[.5,0],[.6,1,'o'],[.75,0]),r:-4*b,o:c?0:1},cabeca_b:{o:c}};for(let i=0;i<9;i++){const h=k(t,[.46+.03*Math.abs(i-4.5),0],[.52+.03*Math.abs(i-4.5),1,'o'],[.72+.03*Math.abs(i-4.5),0]);o['gomo'+i]={y:-26*h,...vol(1+.04*h)};if(i>4){o['perto'+i]={r:16*S(T*3*t)*(t<.46&&t>.08?1:0)};o['longe'+i]={r:-16*S(T*3*t)*(t<.46&&t>.08?1:0)}}}return o}}
}});
/* === animacoes dos monstros do bloco 2 === */
// conserto: q = susto antes, c = ja resolvido, b = quique depois
const cons=(t,m)=>({q:k(t,[.03,0],[.16,1,'o'],[m-.04,1.15],[m,0,'i']),c:t>=m?1:0,b:k(t,[m,0],[m+.07,1,'o'],[m+.2,-.55],[m+.34,.25],[1,0]),z:t<m?S(t*46)*k(t,[.05,0],[m-.04,1]):0});
const bate=(t,c)=>({p:k(t,[0,0],[.26,1,'o'],[c-.08,1.1],[c,0,'i'],[1,0]),g:k(t,[c-.08,0],[c,1,'i'],[c+.13,.9],[1,0]),v:(a,b)=>k(t,[0,1],[.26,a],[c-.04,b,'i'],[c+.04,a+.03],[c+.2,1.03],[1,1])});
const leva=t=>({g:k(t,[0,0],[.13,1,'o'],[.4,.8],[1,0]),z:S(t*32)*(1-t),o:t>.08&&t<.55?1:0});
Object.assign(ANIM,{
gosma:{
 parado:{dur:1.7,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.8),c=S(T*t-1.6);return{base:{sx:1-.02*a},corpo:{...vol(1+.035*a),r:1.2*b},antena:{r:5*b,skx:.05*c},lampiao:{r:-9*c},braco_e:{r:2.5*b},braco_d:{r:-6*b,y:-5*a},pisca:{o:pis(t,.62)}}}},
 andar:{dur:.95,loop:1,passo:120,f:t=>{const w=S(T*t),q=S(2*T*t),l=S(T*t-1);return{base:{sx:1+.09*w,x:-14*w},corpo:{...vol(1-.06*w),r:-3*w,skx:.05*l},antena:{r:8*l},lampiao:{r:-16*S(T*t-1.7)},braco_e:{r:4*l},braco_d:{r:-9*l}}}},
 golpe:{dur:.8,contato:.46,f:t=>{const{p,g,v}=bate(t,.46);return{base:{x:14*p-36*g,sx:1+.05*g},corpo:{...vol(v(.86,1.12)),x:18*p-44*g,r:6*p-8*g,skx:-.06*p+.1*g},antena:{r:22*p-30*g,sy:1+.1*g},lampiao:{r:-20*p+44*g},braco_e:{r:-12*p+16*g},braco_d:{r:20*p-26*g}}}},
 dano:{dur:.55,f:t=>{const{g,z,o}=leva(t);return{corpo:{...vol(1-.13*g),x:22*g,r:6*g+2*z},base:{sx:1+.05*g,x:18*g},antena:{r:15*g+6*z},lampiao:{r:-26*g-14*z},braco_e:{r:16*g},braco_d:{r:-22*g+8*z},pisca:{o}}}},
 queda:{dur:1.5,para:1,f:t=>{const{q,c,b,z}=cons(t,.46);return{corpo:{...vol(1+.08*q-.11*b),r:1.4*z},base:{sx:1+.05*b},antena:{r:-8*q+16*b+3*z},lampiao:{r:22*q-26*b},braco_e:{r:-6*q+8*b},braco_d:{r:16*q-18*b},feliz:{o:c}}}}
},
trocaletra:{
 parado:{dur:1.5,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.9),c=S(T*t-1.6);return{corpo:{...vol(1+.018*a),r:1.2*b},pena1:{r:-4*c,y:-6*b},pena2:{r:3*c,y:-9*b},pena3:{r:5*c,y:-6*b},asa_e:{r:6*b},asa_d:{r:-6*b},rabo:{r:7*c},corneta:{r:2*b},pisca:{o:pis(t,.4)}}}},
 andar:{dur:.62,loop:1,passo:160,f:t=>{const w=S(T*t),q=S(2*T*t);return{raiz:{y:-8-9*q},perna_e:{r:24*w,y:-16*Math.max(0,S(T*t+1.3))},perna_d:{r:-24*w,y:-16*Math.max(0,-S(T*t+1.3))},corpo:{r:4*w,...vol(1+.03*S(2*T*t-.6))},pena1:{y:-8*S(2*T*t-1),r:-6*w},pena2:{y:-11*S(2*T*t-1.3),r:-6*w},pena3:{y:-8*S(2*T*t-1.6),r:-6*w},asa_e:{r:16*q},asa_d:{r:-16*q},rabo:{r:10*w},corneta:{r:-3*w}}}},
 golpe:{dur:.8,contato:.46,f:t=>{const{p,g,v}=bate(t,.46),n=S(t*70)*g;return{raiz:{x:26*p-34*g},corpo:{...vol(v(1.07,.93)),r:9*p-10*g},corneta:{r:9*p-7*g+1.5*n,sx:1-.05*p+.16*g,sy:1-.05*p+.2*g},pena1:{r:-10*p-14*g,y:-26*g},pena2:{r:-3*p+2*g,y:-34*g},pena3:{r:8*p+16*g,y:-26*g},asa_e:{r:-26*p+30*g},asa_d:{r:26*p-30*g},rabo:{r:-14*p+18*g},perna_e:{x:-10*g},pisca:{o:t>.4&&t<.62?1:0}}}},
 dano:{dur:.55,f:t=>{const{g,z,o}=leva(t);return{raiz:{x:40*g,r:5*g},corpo:{...vol(1-.07*g),r:5*g+3*z},pena1:{r:-26*g,y:-20*g,x:-14*g},pena2:{r:9*z,y:-34*g},pena3:{r:26*g,y:-20*g,x:14*g},asa_e:{r:34*g+10*z},asa_d:{r:-34*g-10*z},corneta:{r:12*g+7*z},rabo:{r:-18*g},pisca:{o}}}},
 queda:{dur:1.5,para:1,f:t=>{const{q,c,b,z}=cons(t,.48),s=k(t,[.08,0],[.44,1]);return{corpo:{...vol(1+.05*q-.08*b),r:1.5*z},pena1:{x:58*S(PI*s),y:-40*S(PI*s)-9*b,r:-16*b},pena2:{x:-26*S(2*PI*s),y:-60*S(PI*s)-12*b},pena3:{x:-58*S(PI*s),y:-40*S(PI*s)-9*b,r:16*b},asa_e:{r:20*q-24*b},asa_d:{r:-20*q+24*b},corneta:{r:-5*q+5*b,sy:1+.12*Math.max(0,b)},rabo:{r:12*b},feliz:{o:c}}}}
},
fantasma:{
 parado:{dur:2.2,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.9),c=S(T*t-1.8);return{raiz:{y:-10-14*a,r:1.6*b},corpo:vol(1+.03*b),braco_e:{r:6*c},braco_d:{r:-6*c},pisca:{o:pis(t,.55)}}}},
 andar:{dur:1.3,loop:1,passo:190,f:t=>{const a=S(T*t),b=S(T*t-.9),c=S(T*t-1.8);return{raiz:{y:-14-18*a,r:-4+3*b},corpo:{...vol(1+.045*b),skx:.05*c},braco_e:{r:12*c-4},braco_d:{r:12*b-4}}}},
 golpe:{dur:.9,contato:.48,f:t=>{const{p,g,v}=bate(t,.48);return{raiz:{y:-10-34*p+22*g,x:40*p-84*g,r:7*p-9*g},corpo:vol(v(.92,1.14)),braco_e:{r:14*p-17*g,sy:1+.1*g},braco_d:{r:-26*p-6*g}}}},
 dano:{dur:.55,f:t=>{const{g,z,o}=leva(t);return{raiz:{x:44*g,y:-10-10*g,r:9*g+3*z},corpo:{...vol(1-.1*g),skx:-.08*g},braco_e:{r:-13*g+4*z},braco_d:{r:12*g+4*z},pisca:{o}}}},
 queda:{dur:1.6,para:1,f:t=>{const{q,c,b,z}=cons(t,.46);return{raiz:{y:-10-22*k(t,[.46,0],[.62,1,'o'],[1,0]),x:3*z},corpo:vol(1-.1*q+.1*Math.max(0,b)-.05*Math.max(0,-b)),braco_e:{r:-14*q+20*b},braco_d:{r:14*q-20*b},feliz:{o:c}}}}
},
ogro:{
 parado:{dur:2,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.8),c=S(T*t-1.5);return{corpo:vol(1+.022*a),cabeca:{y:-5*a,r:1.6*b},anel:{r:.8*c},braco_e:{r:4*b},braco_d:{r:-4*b},perna_e:{r:5*c},pisca:{o:pis(t,.36)}}}},
 andar:{dur:.95,loop:1,passo:130,f:t=>{const w=S(T*t),q=S(2*T*t);return{raiz:{y:-6-8*q,r:4*w},perna_e:{r:-20*w,y:-12*Math.max(0,S(T*t+1.3))},perna_d:{r:20*w,y:-12*Math.max(0,-S(T*t+1.3))},anel:{r:-2*w,y:-3*S(2*T*t-.6)},corpo:{r:2*w,...vol(1+.025*S(2*T*t-.5))},cabeca:{r:-4*w,y:-5*S(2*T*t-.9)},braco_e:{r:14*w},braco_d:{r:14*w}}}},
 golpe:{dur:1,contato:.5,f:t=>{const{p,g,v}=bate(t,.5);return{raiz:{x:40*p-92*g,y:-36*S(PI*cl((t-.34)/.16,0,1)),r:8*p-9*g},anel:{r:3*p-4*g},corpo:{r:5*p-8*g,...vol(v(.95,1.06))},cabeca:{r:8*p-12*g,y:12*g,x:-14*g},braco_e:{r:38*p-30*g},braco_d:{r:-36*p+22*g},perna_e:{r:16*p-10*g},perna_d:{r:-14*g}}}},
 dano:{dur:.55,f:t=>{const{g,z,o}=leva(t);return{raiz:{x:32*g,r:5*g},corpo:{r:4*g+2*z,...vol(1-.05*g)},cabeca:{r:10*g+5*z,y:-10*g},anel:{r:-3*g},braco_e:{r:26*g+8*z},braco_d:{r:-26*g-8*z},perna_e:{r:14*g},pisca:{o}}}},
 queda:{dur:1.6,para:1,f:t=>{const{q,c,b,z}=cons(t,.5);return{raiz:{r:1.2*z},corpo:{sx:1-.05*q+.05*b,sy:1+.07*q-.06*b},cabeca:{y:-12*q-10*b,r:2*z},anel:{o:1-c,sx:1-.06*q},anel_b:{o:c,sx:1+.07*b,sy:1-.05*b},braco_e:{r:20*q-26*b},braco_d:{r:-20*q+26*b},feliz:{o:c}}}}
},
bruxa:{
 parado:{dur:2.1,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.8),c=S(T*t-1.6);return{raiz:{y:-6},anel:{y:7*a,r:2.6*b},corpo:{y:-12*a,r:1.6*b,...vol(1+.012*c)},chapeu:{r:1.4*c},ponta:{r:7*c},braco_e:{r:5*b},braco_d:{r:-5*b},pisca:{o:pis(t,.44)}}}},
 andar:{dur:1.1,loop:1,passo:190,f:t=>{const a=S(T*t),b=S(T*t-.8),c=S(T*t-1.6);return{raiz:{y:-10-9*a,r:-4+2*b},anel:{r:5*b,y:6*a,sx:1+.015*c},corpo:{r:3*c,y:-8*b},chapeu:{r:1.8*c},ponta:{r:12*c+4},braco_e:{r:10*b},braco_d:{r:10*c}}}},
 golpe:{dur:.95,contato:.48,f:t=>{const{p,g,v}=bate(t,.48);return{raiz:{x:34*p-70*g,y:-8-30*p+16*g},anel:{r:10*p-12*g,x:-30*g,sx:1+.06*g},corpo:{r:10*p-13*g,...vol(v(.95,1.06))},chapeu:{r:-3*p+3*g,y:-6*g},ponta:{r:-22*p+30*g},braco_e:{r:34*p-28*g},braco_d:{r:-34*p+20*g}}}},
 dano:{dur:.55,f:t=>{const{g,z,o}=leva(t);return{raiz:{x:38*g,y:-6},anel:{r:-9*g+4*z},corpo:{r:9*g+3*z,...vol(1-.05*g)},chapeu:{y:-9*g,r:2.5*g+z},ponta:{r:22*g+9*z},braco_e:{r:26*g},braco_d:{r:-26*g},pisca:{o}}}},
 queda:{dur:1.6,para:1,f:t=>{const{q,c,b,z}=cons(t,.5),w=S(t*30)*k(t,[.04,0],[.3,1],[.5,.2]);return{raiz:{y:-6},anel:{o:1-c,r:12*w,sy:1+.1*w},anel_b:{o:c,y:-10*b,sx:1+.04*b},corpo:{r:8*w*(1-c),y:-16*b,...vol(1-.05*b)},chapeu:{y:-4*q-6*b,r:2*w*(1-c)},ponta:{r:14*w+20*b},braco_e:{r:-14*q-22*b},braco_d:{r:14*q+22*b},feliz:{o:c}}}}
},
torre:{
 parado:{dur:2,loop:1,f:t=>{const h=i=>S(T*t-.75*i);return{andar1:{r:.7*h(0)},andar2:{r:-1.6*h(1),x:2*h(1)},andar3:{r:2.2*h(2),x:-3*h(2)},cabeca:{r:-3*h(3)},bandeira:{r:7*h(4),skx:.08*h(5)},braco_e:{r:8*h(3)},braco_d:{r:8*h(3.6)}}}},
 andar:{dur:1.15,loop:1,passo:150,f:t=>{const w=S(T*t),q=S(2*T*t),h=i=>S(T*t-.8*i);return{raiz:{y:-6-7*q,r:1.4*w},pe_e:{x:-26*w,y:-22*Math.max(0,S(T*t+1.4))},pe_d:{x:26*w,y:-22*Math.max(0,-S(T*t+1.4))},andar1:{r:1.8*h(0)},andar2:{r:-3*h(1),x:5*h(1)},andar3:{r:3.6*h(2),x:-6*h(2)},cabeca:{r:-5*h(3)},bandeira:{r:14*h(4)},braco_e:{r:15*h(2.5)},braco_d:{r:15*h(3)}}}},
 golpe:{dur:1.1,contato:.5,f:t=>{const{p,g}=bate(t,.5);return{raiz:{x:20*p-40*g},pe_e:{x:-30*g},andar1:{r:3*p-4*g},andar2:{r:5*p-6*g,x:8*p-14*g},andar3:{r:6*p-8*g,x:10*p-22*g},cabeca:{r:9*p-14*g,x:8*p-26*g,y:8*g},bandeira:{r:-26*p+34*g},braco_e:{r:46*p-40*g},braco_d:{r:24*p-52*g}}}},
 dano:{dur:.6,f:t=>{const{g,z}=leva(t);return{raiz:{x:22*g},andar1:{r:2*g+z},andar2:{r:-5*g+2*z,x:-10*g},andar3:{r:8*g-2*z,x:16*g},cabeca:{r:-9*g+4*z,y:-20*g,x:-10*g},bandeira:{r:26*g+12*z},braco_e:{r:-22*g+8*z},braco_d:{r:22*g+8*z}}}},
 queda:{dur:1.9,para:1,f:t=>{const{q,c,b,z}=cons(t,.54),w=t<.54?S(t*30)*k(t,[.02,0],[.3,1],[.5,.5]):0,j=k(t,[.4,0],[.54,1,'i']),o={o:1-c};return{raiz:vol(1-.07*b),pe_e:o,pe_d:o,andar1:{r:2*w-1.5*j,...o},andar2:{r:-6*w-2*j,x:9*w+16*j,...o},andar3:{r:7*w-2*j,x:-10*w,...o},cabeca:{r:-9*w-9*j,x:6*w-14*j,...o},bandeira:{r:22*w-10*j,...o},braco_e:{r:20*w,...o},braco_d:{r:20*w,...o},tudo_b:{o:c}}}}
},
repeteco:{
 parado:{dur:1.2,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.9);return{corpo:{...vol(1+.018*a),r:1.4*b},braco_e:{r:9*b},braco_d:{r:-5*b,y:-4*a},pisca:{o:pis(t,.5)}}}},
 andar:{dur:.62,loop:1,passo:150,f:t=>{const u=cl(t/.62,0,1),h=S(PI*u),q=k(t,[0,1],[.12,0],[.58,0],[.66,1,'o'],[.86,-.35],[1,1]);return{raiz:{y:-46*h,r:-5*h*(1-u),...vol(1-.1*q+.04*h)},braco_e:{r:22*h-8*q},braco_d:{r:-14*h+6*q}}}},
 golpe:{dur:.85,contato:.52,f:t=>{const p=k(t,[0,0],[.2,1,'o'],[.3,0]),h=k(t,[.2,0],[.38,1,'o'],[.44,1],[.52,0,'i']),g=k(t,[.5,0],[.54,1,'o'],[.68,-.45],[.82,.2],[1,0]),x=k(t,[.2,0],[.44,1],[.7,1],[1,0]);return{raiz:{x:-74*x,y:-128*h,r:7*S(PI*h)*(t<.44?1:0)-5*x*h,...vol(1-.14*p+.07*h-.17*g)},braco_e:{r:40*h-16*g},braco_d:{r:-26*h+12*g},pisca:{o:t>.44&&t<.6?1:0}}}},
 dano:{dur:.55,f:t=>{const{g,z,o}=leva(t);return{raiz:{x:36*g,r:10*g+3*z},corpo:vol(1-.05*g),braco_e:{r:30*g+10*z},braco_d:{r:-22*g},pisca:{o}}}},
 queda:{dur:1.6,para:1,f:t=>{const{c,b}=cons(t,.5),n=t<.5?Math.abs(S(t*PI/.125)):0,m=k(t,[0,1],[.38,.35],[.5,0]);return{raiz:{y:-52*n*m,...vol(1-.1*(1-n)*m*(t>.02?1:0)-.08*b)},braco_e:{r:24*n*m-16*b},braco_d:{r:-16*n*m+10*b},feliz:{o:c}}}}
},
senta:{
 parado:{dur:2.4,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.8),c=S(T*t-1.6);return{corpo:vol(1+.02*a),pompom:{r:4*c},braco_e:{r:4*b},braco_d:{r:-4*b},pergaminho:{sx:1-.006*a},pisca:{o:pis(t,.3,.36)}}}},
 andar:{dur:.95,loop:1,passo:110,f:t=>{const u=cl(t/.6,0,1),h=S(PI*u),q=k(t,[0,1],[.12,0],[.56,0],[.64,1,'o'],[.86,-.35],[1,1]);return{raiz:{y:-18*h},pergaminho:{y:6*h,r:-1.5*h},corpo:{y:-16*h,...vol(1-.07*q+.03*h)},pompom:{r:-7*h+5*q},braco_e:{r:16*h-6*q},braco_d:{r:-16*h+6*q}}}},
 golpe:{dur:1.05,contato:.54,f:t=>{const p=k(t,[0,0],[.2,1,'o'],[.3,0]),h=k(t,[.2,0],[.4,1,'o'],[.46,1],[.54,0,'i']),g=k(t,[.52,0],[.56,1,'o'],[.7,-.4],[.84,.2],[1,0]),x=k(t,[.2,0],[.46,1],[.72,1],[1,0]);return{raiz:{x:-66*x},pergaminho:{x:66*x*(t<.54?1:k(t,[.54,1],[1,0])),sy:1-.16*g,sx:1+.04*g},corpo:{y:-118*h,r:-4*h,...vol(1-.08*p+.05*h-.13*g)},pompom:{r:9*h-11*g},braco_e:{r:38*h-14*g},braco_d:{r:-38*h+14*g}}}},
 dano:{dur:.6,f:t=>{const{g,z,o}=leva(t);return{raiz:{x:20*g},corpo:{r:5*g+1.5*z,...vol(1-.05*g)},pompom:{r:8*g+5*z},braco_e:{r:22*g},braco_d:{r:-22*g},pisca:{o}}}},
 queda:{dur:1.7,para:1,f:t=>{const h=k(t,[.08,0],[.32,1,'o'],[.4,1],[.52,0,'i']),c=t>=.4?1:0,b=k(t,[.52,0],[.58,1,'o'],[.72,-.5],[.86,.2],[1,0]),u=k(t,[.12,0],[.4,1,'i']);return{corpo:{y:-104*h,...vol(1+.04*h-.1*b)},pergaminho:{x:230*u,y:-20*S(PI*u),r:12*u,o:1-c},almofada:{o:c,sy:1-.1*Math.max(0,b),sx:1+.03*b,y:0},pompom:{r:-8*h+9*b},braco_e:{r:30*h-14*b},braco_d:{r:-30*h+14*b},feliz:{o:c}}}}
},
risquinho:{
 parado:{dur:1.6,loop:1,f:t=>{const a=S(T*t),b=S(T*t-.8),c=S(T*t-1.5);return{corpo:{y:-5*a,...vol(1+.015*a)},cabeca:{r:2*b,y:-3*b},teia:{y:-4*c,sx:1+.015*b},pisca:{o:pis(t,.58)}}}},
 andar:{dur:.7,loop:1,passo:110,f:t=>{const w=S(T*t),q=S(2*T*t),l=(f)=>({r:13*S(T*t+f),y:-12*Math.max(0,S(T*t+f+1.4))});return{corpo:{y:-6-6*q,r:1.6*w},cabeca:{r:-3*w,y:-4*S(2*T*t-.9)},teia:{y:-5*S(2*T*t-1.3)},perna_e1:l(0),perna_e2:l(2.1),perna_e3:l(4.2),perna_d1:l(PI),perna_d2:l(PI+2.1),perna_d3:l(PI+4.2)}}},
 golpe:{dur:.8,contato:.46,f:t=>{const{p,g,v}=bate(t,.46);return{corpo:{x:26*p-34*g,y:8*p-6*g,r:5*p-6*g,...vol(v(.95,1.05))},cabeca:{r:4*p-5*g,x:5*p-7*g},teia:{x:10*p-26*g,sx:1-.05*p+.12*g,sy:1-.05*p+.14*g,r:4*p-5*g},perna_e1:{r:-8*g},perna_d1:{r:8*p}}}},
 dano:{dur:.55,f:t=>{const{g,z,o}=leva(t);return{corpo:{x:26*g,y:-10*g,r:5*g+2*z},cabeca:{r:9*g+4*z,y:-8*g},teia:{r:8*g+5*z,sx:1-.1*g},perna_e1:{r:16*g},perna_e2:{r:12*g},perna_d1:{r:-10*g},perna_d3:{r:-14*g},pisca:{o}}}},
 queda:{dur:1.5,para:1,f:t=>{const{q,c,b,z}=cons(t,.46),r={o:c};return{corpo:{y:-8*q+6*b,...vol(1-.06*b)},cabeca:{r:1.5*z,y:-8*q-10*b},teia:{o:1-c,sx:1-.35*k(t,[.2,0],[.46,1,'i']),sy:1-.45*k(t,[.2,0],[.46,1,'i'])},mao_be1:{r:22*b,...r},mao_be2:{r:14*b,...r},mao_bd1:{r:-18*b,...r},mao_bd2:{r:-12*b,...r},feliz:{o:c}}}}
}});
// depois do conserto: calmo e feliz, em ciclo
for(const n of['meio','dragao','oca','bau','placa','senhor','centolinha','gosma','trocaletra','fantasma','ogro','bruxa','torre','repeteco','senta','risquinho']){const q=ANIM[n].queda.f,p=ANIM[n].parado;ANIM[n].vitoria={dur:p.dur,loop:1,f:t=>{const a=q(1),b=p.f(t),o={};for(const k in{...a,...b}){if(/^cubo\d/.test(k)){o[k]=a[k];continue}const x=a[k]||{},y=b[k]||{};o[k]={x:(x.x||0)+(y.x||0),y:(x.y||0)+(y.y||0)*.5,r:(x.r||0)+(y.r||0),sx:(x.sx??1)*(y.sx??1),sy:(x.sy??1)*(y.sy??1),skx:y.skx||0,o:x.o??y.o}}if(o.pisca)o.pisca={o:0};return o}}}
// torre: respira inteira depois de alinhada
ANIM.torre.vitoria={dur:2,loop:1,f:t=>{const o=ANIM.torre.queda.f(1);o.raiz=vol(1+.014*S(T*t));return o}};
function fl(t,a,e){const o={};for(let i=1;i<6;i++){const s=T*t+i*1.9;o['cubo'+i]={y:a*S(s),x:(e-1)*(i<4?-60:60),r:7*S(s+1),sx:1,sy:1}}return o}
// no conserto, as celulas soltas voltam para os buracos
const BUR=[[715,352],[640,398],[455,472],[572,520],[728,776]];
function volta(j){const o={};const P=[[571,282.5],[559,329.5],[556,370.5],[756.5,515.5],[893.5,756.5]];for(let i=0;i<5;i++)o['cubo'+(i+1)]={x:(BUR[i][0]-P[i][0])*j,y:(BUR[i][1]-P[i][1])*j-60*S(PI*j),r:90*j,sx:1+.5*j,sy:1+.5*j,o:j>.97?0:1};return o}
const M=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
function loc(p,v){v=v||{};const r=(v.r||0)*PI/180,c=Math.cos(r),s=S(r),x=v.sx==null?1:v.sx,y=v.sy==null?1:v.sy,q=v.skx||0;let m=[c*x,s*x,(c*q-s)*y,(s*q+c)*y,0,0];m[4]=p[0]+(v.x||0)-(m[0]*p[0]+m[2]*p[1]);m[5]=p[1]+(v.y||0)-(m[1]*p[0]+m[3]*p[1]);return m}
function matrizes(rig,pose){const m={},by={};rig.pecas.forEach(p=>by[p.n]=p);const g=n=>{if(m[n])return m[n];if(n==='raiz')return m[n]=loc(rig.chao,pose.raiz);const p=by[n];return m[n]=M(g(p?(p.pai==='corpo'&&!by.corpo?'raiz':p.pai):'raiz'),loc(p?p.piv:rig.chao,pose[n]))};rig.pecas.forEach(p=>g(p.n));return m}
function desenha(c,img,rig,an,t,o){o=o||{};const pose=an.f(an.loop?((t%1)+1)%1:cl(t,0,1)),m=matrizes(rig,pose),s=(o.escala)||(o.altura?o.altura/(rig.alt||800):1);
 c.save();c.translate(o.x||0,o.y||0);c.scale(o.espelho?-s:s,s);c.translate(-rig.chao[0],-rig.chao[1]);
 for(const p of rig.pecas){const v=pose[p.n]||{},op=v.o!=null?v.o:p.o;if(op===0)continue;const q=m[p.n];c.save();if(op!=null)c.globalAlpha*=cl(op,0,1);c.transform(q[0],q[1],q[2],q[3],q[4],q[5]);
  if(v.onda&&v.onda[0]){const N=Math.ceil(p.w/8),L=p.w;for(let i=0;i<N;i++){const w=Math.min(11,p.w-i*8),d=cl((p.piv[0]-(p.x+i*8))/L,0,1),dy=v.onda[0]*Math.pow(d,1.4)*S(v.onda[1]+d*4.2);c.drawImage(img,p.ax+i*8,p.ay,w,p.h,p.x+i*8,p.y+dy,w,p.h)}}
  else c.drawImage(img,p.ax,p.ay,p.w,p.h,p.x,p.y,p.w,p.h);c.restore()}
 c.restore()}
const api={ANIM,desenha,matrizes};if(typeof module!=='undefined')module.exports=api;else r.CA1Boneco=api})(typeof window!=='undefined'?window:globalThis);
