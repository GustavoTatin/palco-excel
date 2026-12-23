// PALCO EXCEL · Encontro 27 · GRANDE FINAL: a apuração oficial (motor comum: motor.js)
// Etapas: A nota de cada um · Pódio, medalhas e entrega · Pista Ninja · Desafio · Reflexão
// A física da aula: um resultado oficial é contestado. Ele só aguenta o recurso se for vivo (fórmulas que leem a base inteira), justo (a regra do
// regulamento, não a ordem da lista) e rastreável (quem fez o quê, e com que ajuda).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" && isFinite(v); }
function perto(a, b, tol) { return num(a) && Math.abs(a - b) <= (tol == null ? 1e-6 : tol); }
function iguais(a, b) { return typeof b === "number" ? perto(a, b, 0.005) : typeof b === "boolean" ? a === b : typeof a === "string" && semAc(a) === semAc(b); }
function tem(f, n) { return U().temFn(f, n); }
function temAlgum(o, fns) { return [].concat(fns).every(function (n) { return o.f.some(function (l) { return l.some(function (f) { return eF(f) && tem(f, n); }); }); }); }
// lê um intervalo e diz se ele está "vivo": cada célula tem fórmula ou é despejo de uma fórmula (nada digitado, nada vazio)
async function lerS(H, ctx, a) {
  var r = H.r(a); r.load("values,formulas"); await ctx.sync(); var pend = [];
  r.formulas.forEach(function (l, i) { l.forEach(function (f, j) { if (!eF(f)) { var sp = r.getCell(i, j).getSpillParentOrNullObject(); sp.load("address"); pend.push(sp); } }); });
  var viva = true; try { await ctx.sync(); viva = !pend.some(function (s) { return s.isNullObject; }); } catch (e) { viva = pend.length === 0; }
  return { v: r.values, f: r.formulas, viva: viva };
}
function bate(o, esp) { return o.viva && esp.length === o.v.length && esp.every(function (l, i) { return l.every(function (e, j) { return iguais(o.v[i][j], e); }); }); }
// contas da apuração (as mesmas do desafio)
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
function oficial(v) { return (soma(v) - Math.max.apply(null, v) - Math.min.apply(null, v)) / (v.length - 2); }
function interna(v, pc) { var s = v.slice().sort(function (a, b) { return a - b; }), k = Math.floor(v.length * pc / 2); return soma(s.slice(k, s.length - k)) / (s.length - 2 * k); }
function unicos(v) { var o = []; v.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
function notasDe(L, n, iN, iV) { return L.filter(function (l) { return l[iN] === n; }).map(function (l) { return l[iV]; }); }
function ordena(L, chaves) { return L.map(function (l, i) { return [l, i]; }).sort(function (a, b) { for (var k = 0; k < chaves.length; k++) { var c = chaves[k], x = a[0][c[0]], y = b[0][c[0]]; if (x !== y) return c[1] * (x < y ? -1 : 1); } return a[1] - b[1]; }).map(function (p) { return p[0]; }); }
function posicao(L, iG, iV) { return L.map(function (l) { return 1 + L.filter(function (m) { return m[iG] === l[iG] && m[iV] > l[iV]; }).length; }); }
var TR27 = { lerS: lerS, bate: bate, temAlgum: temAlgum, iguais: iguais, oficial: oficial, interna: interna, unicos: unicos, notasDe: notasDe, ordena: ordena, posicao: posicao, eF: eF, perto: perto, semAc: semAc };
PALCO.oficina27 = TR27;

var PERG = ["Esta é a última aula do curso. Qual comando ou ideia você vai levar para o trabalho logo na primeira semana? Para quê?",
  "No desafio, um recurso derrubou o seu pódio? O que estava \"morto\" na sua apuração (digitado, intervalo fixo, regra esquecida) e como você descobriu?",
  "Por que um resultado oficial precisa da regra de desempate escrita ANTES da prova? O que acontece quando quem decide é a ordem da lista?",
  "Onde a IA ajudou você neste curso e como você conferiu o que ela respondeu? O que você não deixaria uma IA fazer sozinha?"];

var extras = {};
function extra(arq, titulo) {
  return function (c) {
    if (extras[arq]) { extras[arq](c); return; }
    R.innerHTML = PALCO.topo(titulo) + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/" + arq + "?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { extras[arq] = new Function("PALCO", js)(PALCO); extras[arq](c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>27</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e27.json
var TREINO = {
  aquec1: { cod: 27, etapa: "aquec1", roteiro: "e27.json", blocos: ["notas"], titulo: "A NOTA DE <span>CADA UM</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 27, etapa: "comando", roteiro: "e27.json", blocos: ["podio", "medalhas", "entrega"], titulo: "PÓDIO, MEDALHAS <span>E ENTREGA</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>27</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[27] = {
  etapas: [
    { id: "aquec1", ic: "🏟️", t: "Aquecimento · A nota de cada um", d: "4 comandos novos, junto com o professor: MÁXIMOSES e MÍNIMOSES, MÉDIA.INTERNA, a nota oficial e a coluna de dentro do resultado. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "⚖️", t: "Comandos · Pódio, medalhas e entrega", d: "10 comandos novos: EMPILHARH, desempate, PEGAR, ESCOLHERCOLS, posição no grupo, quadro de medalhas, telão e diário. Ver, fazer junto, fazer sozinho e decidir", min: 35, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · A apuração", d: "24 obstáculos em 8 estações: MÁXIMOSES e MÍNIMOSES, MÉDIA.INTERNA, nota oficial, EMPILHARH, desempate, PEGAR, ESCOLHERCOLS e posição no grupo", min: 40, abrir: usa(function (M, c) { M.pista(c, "e27_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "O que você leva do curso", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🏆", t: "Desafio: O PÓDIO DAS PROFISSÕES (Grande Final)", d: "7 dias + segredo · você é o apurador da Olimpíada das Profissões: trata a súmula, calcula a nota oficial, desempata pelo regulamento, conta medalhas por UF, liga o telão a um controle e protege. A cada cerimônia, o PALCO aplica 3 recursos e o pódio tem que se corrigir sozinho", min: 90, abrir: extra("e27_podio.js", "O PÓDIO <span>DAS PROFISSÕES</span>") }]
};
