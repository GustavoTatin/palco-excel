// PALCO EXCEL · Encontro 02 · Seleção, edição e estrutura da planilha (motor comum: motor.js; navegação: e01.js)
// Etapas: Pôr e tirar linhas · Ver melhor e mexer rápido · Cuidar das abas · Pista Ninja · Desafio · Reflexão
// Estrutura muda endereços (excluir, inserir, mover): a conferência procura pelo CONTEÚDO, não pela posição.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }

// ------------------------------------------------------------------ utilidades (também usadas pela pista e pela maratona)
function sep(a) { a = String(a).trim(); var i = a.lastIndexOf("!"); return { aba: a.slice(0, i).replace(/^'(.*)'$/, "$1").replace(/''/g, "'"), end: a.slice(i + 1).replace(/\$/g, "") }; }
function linCol(a) { var m = /^([A-Z]+)(\d+)$/.exec(String(a)); if (!m) return [0, 0]; var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function letra(c) { var s = ""; while (c > 0) { var r = (c - 1) % 26; s = String.fromCharCode(65 + r) + s; c = Math.floor((c - 1) / 26); } return s; }
function semente(t) { var h = 2166136261; t = String(t); for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function nr(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
function trecho(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function txt(v) { return String(v == null ? "" : v).trim(); }
function igualT(a, b) { return U().semAcento(a) === U().semAcento(b); }
// seleção atual (uma ou várias áreas) como lista de endereços sem aba e sem $
async function selecoes(ctx) {
  var ra = ctx.workbook.getSelectedRanges(); ra.load("address"); var ac = ctx.workbook.getActiveCell(); ac.load("address"); await ctx.sync();
  return { aba: sep(ac.address).aba, areas: String(ra.address).split(",").map(function (x) { return sep(x).end; }) };
}
// linhas ocultas de um intervalo de linhas absolutas
async function ocultas(ws, ctx, l1, l2) {
  var v = []; for (var l = l1; l <= l2; l++) { var x = ws.getRange(l + ":" + l); x.load("rowHidden"); v.push(x); }
  await ctx.sync(); return v.map(function (x) { return !!x.rowHidden; });
}
async function colOculta(ws, ctx, c) { var x = ws.getRange(c + ":" + c); x.load("columnHidden"); await ctx.sync(); return !!x.columnHidden; }
async function nomesAbas(ctx) { var w = ctx.workbook.worksheets; w.load("items/name,items/position"); await ctx.sync(); return w.items.slice().sort(function (a, b) { return a.position - b.position; }).map(function (x) { return x.name; }); }
// lê um intervalo do bloco: valores e as linhas absolutas
async function bloco(H, ctx, a) { var r = H.r(a); r.load("values,address"); await ctx.sync(); var ini = linCol(sep(r.address).end.split(":")[0])[0]; return { v: r.values, l0: ini }; }
// registros (linhas não vazias) com código numérico na 1ª coluna
function registros(v) { return v.map(function (l, i) { return { i: i, l: l }; }).filter(function (x) { return typeof x.l[0] === "number"; }); }
PALCO.e02 = { sep: sep, linCol: linCol, letra: letra, semente: semente, rng: rng, nr: nr, trecho: trecho, txt: txt, igualT: igualT, selecoes: selecoes, ocultas: ocultas,
  colOculta: colOculta, nomesAbas: nomesAbas, bloco: bloco, registros: registros };

var PERG = ["Qual a diferença entre APAGAR (Delete) e EXCLUIR (Ctrl+-)? Dê um exemplo em que confundir os dois estraga a planilha.",
  "Na Maratona, que ordem você fez primeiro e por quê? Faria em outra sequência agora?",
  "Quando você ocultou uma coluna, os dados sumiram? Como você sabe?",
  "Pense numa planilha do seu trabalho ou da sua vida: o que você congelaria e o que ocultaria para ela ficar mais fácil de ler?"];

function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>02</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
var extras = {};
function extra(arq, titulo) {
  return usa(function (M, c) {
    if (extras[arq]) { extras[arq](c); return; }
    R.innerHTML = PALCO.topo(titulo) + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/" + arq + "?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { extras[arq] = new Function("PALCO", js)(PALCO); extras[arq](c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  });
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e02.json
var TREINO = {
  aquec1: { cod: 2, etapa: "aquec1", roteiro: "e02.json", blocos: ["linhas"], titulo: "PÔR E <span>TIRAR LINHAS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 2, etapa: "comando", roteiro: "e02.json", blocos: ["ver", "editar"], titulo: "VER MELHOR E <span>MEXER RÁPIDO</span>", maximo: 30, proxima: "a última parte dos comandos" },
  aquec2: { cod: 2, etapa: "aquec2", roteiro: "e02.json", blocos: ["abas"], titulo: "CUIDAR DAS <span>ABAS</span>", maximo: 3, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>02</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[2] = {
  etapas: [
    { id: "aquec1", ic: "🏁", t: "Aquecimento · Pôr e tirar linhas", d: "3 comandos novos, junto com o professor: excluir, inserir uma ou várias linhas, inserir e excluir colunas. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🧰", t: "Comandos · Ver melhor e mexer rápido", d: "11 comandos novos: ocultar e reexibir, congelar, linhas de grade, F2, Alt+Enter, células separadas, Ctrl+Enter, Ctrl+Shift+End, substituir e mover. Ver, fazer junto, fazer sozinho e decidir", min: 40, abrir: treina("comando") },
    { id: "aquec2", ic: "🔥", t: "Comandos, última parte · Cuidar das abas", d: "3 comandos novos: criar e nomear, copiar e mover, excluir. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec2") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Estrutura e edição", d: "24 obstáculos, 3 por estação (as ordens da ferramentaria)", min: 45, abrir: usa(function (M, c) { M.pista(c, "e02_pista.js"); }) },
    { id: "desafio", ic: "🏃", t: "Desafio MARATONA DE MANIPULAÇÃO", d: "20 ordens de serviço contra o relógio: o cadastro do RH da Suzano Peças precisa estar pronto antes da auditoria", min: 50, abrir: extra("e02_maratona.js", "MARATONA DE <span>MANIPULAÇÃO</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) }]
};
