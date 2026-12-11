// PALCO EXCEL · Encontro 09 · DESAFIO O MAPA DA ÁGUA (versão pelo link)
// Arquétipo: CARTOGRAFIA VIVA. A aba PLANTA E09 é a planta de Nova Lagoa (bairros, ruas, lago, reservatórios), em 7 camadas
// empilhadas. A placa (nome escrito em cima do lugar) é o critério; a célula do lugar (o "lote") guarda o resumo que o aluno
// escreve (CONT.SE, SOMASE, MÉDIASE) e quem pinta o mapa é a formatação condicional que ele cria. Não existe célula de
// resposta: o lugar só vale quando o número E a cor estão certos e sobrevivem à RONDA DO PREFEITO (3 ofícios: leituras
// novas, LIMITE, MÊS, TIPO). Mapa que se repinta sem o aluno mexer ganha o selo 💧.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
var LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function colL(c) { var s = ""; while (c > 0) { var m = (c - 1) % 26; s = LETRAS[m] + s; c = Math.floor((c - 1) / 26); } return s; }
function colN(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function eErro(v) { return typeof v === "string" && /^#/.test(v) && v.length > 2; }
function eForm(f) { return typeof f === "string" && f.charAt(0) === "="; }
function nfmt(v) { return typeof v === "number" ? (Math.round(v * 100) / 100).toLocaleString("pt-BR") : v === "" || v == null ? "vazio" : String(v); }
function igual(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
function up(s) { return String(s == null ? "" : s).trim().toUpperCase(); }

// ---------------------------------------------------------------- o mundo
var ABA = "PLANTA E09", LEIT = "LEITURAS E09", ARQ = "ARQUIVO E09";
var FRAME = { L: [5, 204], A: [5, 604] }; // quadro da prancheta (linhas reservadas para leituras novas)
var BAIRROS = ["PORTO", "PORTO ALTO", "CENTRO", "VILA NOVA", "VILA ROSA", "JARDIM", "LAGOA", "MORRO", "ESTAÇÃO", "PRAIA", "CAMPO", "SERRA"];
var ILHA = "ILHA";
var TIPOS = ["R", "C", "I", "P"], TNOME = { R: "RESIDENCIAL", C: "COMERCIAL", I: "INDUSTRIAL", P: "PÚBLICO" };
var FAIXA = { R: [6, 38], C: [20, 95], I: [90, 320], P: [30, 140] };
var MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO"];
var TC = ["C", "E", "G", "I", "K"]; // colunas dos lotes (D, F, H, J são ruas estreitas)
var DECOR = [["🌳", "PRAÇA"], ["⛪", "IGREJA"], ["🏟️", "ESTÁDIO"], ["🏥", "HOSPITAL"]];
var KIND = { s: ["🏘️", "SUMIF", "quanto gasta (SOMASE)"], c: ["🔢", "COUNTIF", "quantos hidrômetros (CONT.SE)"], m: ["⚖️", "AVERAGEIF", "gasto médio por hidrômetro (MÉDIASE)"] };
var RUAS = ["Rua das Flores", "Rua do Poço", "Rua da Fonte", "Av. das Águas", "Rua do Cais", "Rua da Chuva"];

// Layout de uma camada-mapa: título b, instrução b+1, gabinete b+2 (rótulos) / b+3 (valores), borda b+4,
// faixa j (0..3): placa b+5+3j, lote b+6+3j, rua b+7+3j. Lago fixo nos azulejos (0,4) e (1,4).
function tileAddr(Ly, j, i) { return { placa: TC[i] + (Ly.b + 5 + 3 * j), lote: TC[i] + (Ly.b + 6 + 3 * j), pr: Ly.b + 5 + 3 * j, lr: Ly.b + 6 + 3 * j, c: TC[i] }; }

function cidade(U) {
  var g = Sorte("MAPA|" + U), livres = [];
  for (var j = 0; j < 4; j++) for (var i = 0; i < 5; i++) if (!(i === 4 && j < 2)) livres.push([j, i]);
  g.emb(livres);
  var bairros = BAIRROS.slice(); g.emb(bairros);
  var pos = {}; bairros.forEach(function (n, x) { pos[n] = livres[x]; });
  var res = [livres[12], livres[13]], dec = [livres[14], livres[15], livres[16], livres[17]];
  var quente = g.um(BAIRROS.filter(function (n) { return n !== "PORTO" && n !== "PORTO ALTO"; }));
  var mult = {}; BAIRROS.forEach(function (n) { mult[n] = n === quente ? 2.2 : 0.7 + g.r() * 0.7; });
  var kinds = g.emb(["s", "s", "s", "s", "c", "c", "c", "c", "m", "m", "m", "m"]), kind = {};
  bairros.forEach(function (n, x) { kind[n] = kinds[x]; });
  return { ordem: bairros, pos: pos, res: res, dec: dec, quente: quente, mult: mult, kind: kind, decor: g.emb(DECOR.slice()) };
}

// ---------------------------------------------------------------- a prancheta (dados brutos dos hidrômetros)
function linha(mes, bairro, tipo, num, cons) { return { p: mes + "-" + bairro + "-" + tipo + "-" + String(num).padStart(4, "0"), m: mes, b: bairro, t: tipo, v: cons }; }
function consumo(g, C, b, t) { var f = FAIXA[t], x = g.ent(f[0], f[1]); return Math.max(1, Math.round(x * (b === ILHA ? 1.6 : C.mult[b]))); }
function mesRows(g, C, mes, nums) {
  var out = [];
  function num() { var n; do { n = g.ent(100, 9899); } while (nums[n]); nums[n] = 1; return n; }
  BAIRROS.forEach(function (b) {
    TIPOS.forEach(function (t) { out.push(linha(mes, b, t, num(), consumo(g, C, b, t))); });
    var extra = g.ent(2, 6); for (var e = 0; e < extra; e++) { var t2 = g.um(["R", "R", "R", "C", "C", "I", "P"]); out.push(linha(mes, b, t2, num(), consumo(g, C, b, t2))); }
  });
  for (var q = 0; q < 3; q++) out.push(linha(mes, ILHA, "R", num(), consumo(g, C, ILHA, "R")));
  return g.emb(out);
}
// evento de ofício sobre a prancheta: add (leituras novas) · big (leitura enorme num bairro) · fix (vazamento consertado) · move (leitura no bairro errado corrigida) · mes (chega um mês inteiro)
function aplica(rows, ev, g, C, nums, cap) {
  var ult = rows.length ? rows[rows.length - 1].m : "MAR";
  if ((ev === "add" || ev === "big") && rows.length + 8 > cap) ev = "fix";
  if (ev === "mes" && rows.length + 120 > cap) ev = rows.length + 8 > cap ? "fix" : "add";
  if (ev === "add" || ev === "big") {
    var n = g.ent(4, 7), alvo = g.um(BAIRROS);
    for (var i = 0; i < n; i++) { var b = i === 0 ? alvo : g.um(BAIRROS.concat([ILHA])), t = g.um(TIPOS), nn; do { nn = g.ent(100, 9899); } while (nums[nn]); nums[nn] = 1;
      var r = linha(ult, b, t, nn, consumo(g, C, b, t)); if (ev === "big" && i === 0) r.v = r.v * 6 + 400; rows.push(r); }
  } else if (ev === "fix") { var x = 0, mx = -1; rows.forEach(function (r, k) { if (r.m === ult && r.b !== ILHA && r.v > mx) { mx = r.v; x = k; } }); rows[x] = Object.assign({}, rows[x], { v: Math.max(3, Math.round(rows[x].v / 8)) }); }
  else if (ev === "move") { var k = g.ent(0, rows.length - 1), nb; do { nb = g.um(BAIRROS); } while (nb === rows[k].b); var o = rows[k]; rows[k] = linha(o.m, nb, o.t, o.p.slice(-4), o.v); }
  else if (ev === "mes") { var prox = MESES[MESES.indexOf(ult) + 1] || "AGO"; mesRows(g, C, prox, nums).forEach(function (r) { rows.push(r); }); }
  return rows;
}
function prancheta(U, C, qual, evs) {
  var g = Sorte("PRANCHETA|" + qual + "|" + U), nums = {}, rows = [];
  (qual === "L" ? ["MAR"] : ["JAN", "FEV", "MAR"]).forEach(function (m) { rows = rows.concat(mesRows(g, C, m, nums)); });
  if (qual === "A") rows = Sorte("ORDEM|" + U).emb(rows);
  var cap = FRAME[qual][1] - FRAME[qual][0] + 1;
  (evs || []).forEach(function (ev, i) { aplica(rows, ev, Sorte("EV|" + qual + "|" + U + "|" + i), C, nums, cap); });
  return rows;
}
function mesesDe(rows) { var s = {}; rows.forEach(function (r) { s[r.m] = 1; }); return MESES.filter(function (m) { return s[m]; }); }
// consultas "de verdade" (sem fórmula): o que a prancheta diz
function filtra(rows, q) { return rows.filter(function (r) { return (!q.b || r.b === q.b) && (!q.m || r.m === q.m) && (!q.t || q.t === "?" || r.t === q.t); }); }
function soma(rs) { return rs.reduce(function (s, r) { return s + r.v; }, 0); }
function media(rs) { return rs.length ? soma(rs) / rs.length : "#DIV/0!"; }

// ---------------------------------------------------------------- as 7 camadas
var FASES = [null,
  { nome: "OS HIDRÔMETROS", ic: "🔢", cor: "#2E86C1", regra: "Cada bairro conta seus hidrômetros com CONT.SE: o critério é a placa e a prancheta vai travada com $." },
  { nome: "O MAPA DE CALOR", ic: "🌡️", cor: "#E67E22", regra: "Cada bairro soma o consumo com SOMASE, e UMA Escala de Cor pinta o mapa inteiro." },
  { nome: "CADA LUGAR, SUA PERGUNTA", ic: "🧭", cor: "#16A085", regra: "O símbolo diz a função: 🏘️ soma, 🔢 conta, ⚖️ média; e os ⚖️ ganham Conjunto de Ícones." },
  { nome: "RUA POR RUA", ic: "🚨", cor: "#C0392B", regra: "O operador vai colado ao limite: \">\"&$G$x; e a casa acima do LIMITE fica vermelha." },
  { nome: "O PROTOCOLO", ic: "🧾", cor: "#8E44AD", regra: "O critério se monta com &: o MÊS do Prefeito, a placa e um curinga *." },
  { nome: "QUEM GASTA", ic: "🏭", cor: "#D35400", regra: "O TIPO do Prefeito entra no protocolo (\"?\" = qualquer tipo) e a placa acende pela FC com fórmula." },
  { nome: "A SECA", ic: "🏜️", cor: "#7E5109", regra: "Agora o mapa pinta onde FALTA: média abaixo do LIMITE. Junta tudo e desconfia da regra velha." }];
// ofícios do Prefeito (3 por camada): L/A = evento na prancheta/arquivo · g = troca no gabinete · c = casas novas
var OFICIOS = [null,
  [["L", "add", "A Leiturista instalou hidrômetros novos (linhas novas no fim da prancheta)."], ["L", "add", "Mais hidrômetros novos chegaram na prancheta."], ["L", "move", "Uma leitura estava no bairro errado: a Leiturista corrigiu."]],
  [["L", "big", "Leitura enorme num bairro: cano estourado?"], ["L", "fix", "O Encanador consertou o maior vazamento."], ["L", "add", "Chegaram leituras novas."]],
  [["L", "add", "Chegaram leituras novas."], ["L", "move", "Uma leitura estava no bairro errado: a Leiturista corrigiu."], ["L", "big", "Leitura enorme: alguém deixou a mangueira aberta."]],
  [["g", "lim", "O Prefeito mudou o LIMITE."], ["c", "casas", "Leitura nova das casas do Centro."], ["g", "lim", "O Prefeito mudou o LIMITE de novo."]],
  [["g", "mes", "O Prefeito quer ver outro MÊS."], ["A", "mes", "Chegou o arquivo de um mês novo: o Prefeito quer ver esse mês."], ["g", "mes", "O Prefeito volta para outro MÊS."]],
  [["g", "tipo", "O Prefeito quer ver outro TIPO de consumidor."], ["g", "todos", "O Prefeito quer ver TODOS os tipos (TIPO = ?)."], ["g", "limmes", "Novo MÊS e novo LIMITE."]],
  [["g", "lim", "O Prefeito mudou o LIMITE do racionamento."], ["g", "mestipo", "Novo MÊS e novo TIPO."], ["A", "add", "Chegaram leituras atrasadas no arquivo."]]];

function layouts() {
  var Ly = [null], b = 6;
  for (var k = 1; k <= 7; k++) {
    var L = { b: b, gab: b + 3, k: k };
    if (k === 4) { L.casas = serie(6, function (i) { return b + 5 + i; }); L.trav = b + 11; L.fim = b + 11; L.lim = "G" + (b + 3); }
    else {
      L.fim = b + 16; L.lago = tileAddr(L, 0, 4).lote; L.ilha = tileAddr(L, 1, 4);
      if (k >= 5) L.mes = "C" + (b + 3); if (k >= 6) L.tipo = "E" + (b + 3); if (k >= 6) L.lim = "G" + (b + 3);
    }
    Ly.push(L); b = L.fim + 4;
  }
  return Ly;
}
var LY = layouts();
function abs(a) { return a.replace(/([A-Z]+)(\d+)/, "$$$1$$$2"); }

function mundo(U) {
  var C = cidade(U), M = { U: U, C: C, Ly: LY };
  M.lugares = function (k) { // lugares que o aluno resume nesta camada
    var Ly = LY[k], out = [];
    if (k === 4) {
      Ly.casas.forEach(function (r, i) { out.push({ id: "rua" + i, nome: RUAS[i], a: "M" + r, kind: "rua", fam: "COUNTIF", row: r }); });
      TC.forEach(function (c, i) { out.push({ id: "trav" + i, nome: "Travessa " + (i + 1), a: c + Ly.trav, kind: "trav", fam: "SUMIF", col: c }); });
      return out;
    }
    C.ordem.forEach(function (n) { var p = C.pos[n], t = tileAddr(Ly, p[0], p[1]); out.push({ id: n, nome: n, a: t.lote, placa: t.placa, j: p[0], i: p[1], kind: k === 3 ? C.kind[n] : "b",
      fam: k === 1 ? "COUNTIF" : k === 3 ? KIND[C.kind[n]][1] : k === 7 ? "AVERAGEIF" : "SUMIF" }); });
    return out;
  };
  M.exemplo = function () { return M.lugares(1)[0]; };
  return M;
}

// estado de dados de uma camada: { L: linhas da prancheta, A: arquivo, gab: {mes, tipo, lim}, casas: [[...]] }
function gabinete(M, k, o, A) {
  var g = Sorte("GAB|" + M.U + "|" + k + "|" + o), ms = mesesDe(A), G = {};
  if (k === 5) G.mes = o === 0 ? "MAR" : o === 2 ? ms[ms.length - 1] : g.um(ms.filter(function (m) { return m !== (o === 1 ? "MAR" : ms[ms.length - 1]); }));
  if (k === 6 || k === 7) {
    var m0 = "FEV", t0 = k === 6 ? "R" : "C";
    G.mes = o >= (k === 6 ? 3 : 2) ? g.um(ms.filter(function (m) { return m !== m0; })) : m0;
    G.tipo = k === 6 ? (o === 0 ? t0 : o === 1 ? "C" : o === 2 ? "?" : "?") : (o >= 2 ? "I" : t0);
    // LIMITE separa os bairros (há gente dos dois lados) e nunca fica igual ao anterior
    var vals = BAIRROS.map(function (b) { var rs = filtra(A, { m: G.mes, b: b, t: G.tipo }); return k === 6 ? soma(rs) : (rs.length ? soma(rs) / rs.length : 0); }).sort(function (a, b) { return a - b; });
    var q = o === 0 ? 0.5 : o % 2 ? 0.35 : 0.65, lo = vals[Math.floor(q * 11)], hi = vals[Math.floor(q * 11) + 1];
    G.lim = Math.round((lo + hi) / 2);
    if (o > 0) { var ant = gabinete(M, k, o - 1, A); // o ofício tem que mudar quem fica de cada lado
      if (ant.mes === G.mes && ant.tipo === G.tipo) { var cnt = function (L) { return vals.filter(function (v) { return v > L; }).length; };
        if (cnt(G.lim) === cnt(ant.lim)) { var q2 = cnt(ant.lim) > 5 ? 0.2 : 0.8; G.lim = Math.round((vals[Math.floor(q2 * 11)] + vals[Math.floor(q2 * 11) + 1]) / 2); } } }
  }
  return G;
}
function casas(M, v) { var g = Sorte("CASAS|" + M.U + "|" + v); return serie(6, function () { return serie(5, function () { return g.ent(8, 40); }); }); }
function limCasas(M, o, cs, ant) { // sempre um valor de alguma casa (a fronteira aparece) e diferente do anterior
  var g = Sorte("LIMC|" + M.U + "|" + o), fl = [].concat.apply([], cs), L;
  for (var t = 0; t < 200; t++) { L = g.um(fl); var ac = fl.filter(function (x) { return x > L; }).length; if (L !== ant && (ant == null || ac !== fl.filter(function (x) { return x > ant; }).length) && L >= 14 && L <= 34 && ac >= 6 && ac <= 22) break; }
  return L;
}
// estado da camada k no ofício o (0 = antes dos ofícios). st guarda os eventos já aplicados nas pranchetas.
function estado(M, k, o, evL, evA) {
  var E = { L: prancheta(M.U, M.C, "L", evL), A: prancheta(M.U, M.C, "A", evA) };
  if (k === 4) { var c0 = casas(M, 0), c1 = casas(M, 1), L0 = limCasas(M, 0, c0), L1 = limCasas(M, 1, c0, L0), L3 = limCasas(M, 3, c1, L1);
    E.casas = o >= 2 ? c1 : c0; E.gab = { lim: [L0, L1, L1, L3][Math.min(3, o)] }; }
  else E.gab = gabinete(M, k, o, E.A);
  return E;
}
// o que cada lugar tem que mostrar
function esp(M, k, lg, E) {
  if (k === 4) {
    var L = E.gab.lim;
    if (lg.kind === "rua") { var i = +lg.id.slice(3); return E.casas[i].filter(function (x) { return x > L; }).length; }
    var c = +lg.id.slice(4); return E.casas.reduce(function (s, r) { return s + (r[c] > L ? r[c] : 0); }, 0);
  }
  var b = lg.nome;
  if (k === 1) return filtra(E.L, { b: b }).length;
  if (k === 2) return soma(filtra(E.L, { b: b }));
  if (k === 3) { var rs = filtra(E.L, { b: b }); return lg.kind === "s" ? soma(rs) : lg.kind === "c" ? rs.length : media(rs); }
  if (k === 5) return soma(filtra(E.A, { b: b, m: E.gab.mes }));
  if (k === 6) return soma(filtra(E.A, { b: b, m: E.gab.mes, t: E.gab.tipo }));
  return media(filtra(E.A, { b: b, m: E.gab.mes, t: E.gab.tipo }));
}
// fórmula de referência (inglês, vírgula, como o Office.js devolve)
function rgL(c, k) { var q = k >= 5 ? "A" : "L", s = k >= 5 ? ARQ : LEIT; return "'" + s + "'!$" + c + "$" + FRAME[q][0] + ":$" + c + "$" + FRAME[q][1]; }
function solF(M, k, lg) {
  var Ly = LY[k];
  if (k === 4) return lg.kind === "rua" ? "=COUNTIF(C" + lg.row + ":K" + lg.row + ",\">\"&" + abs(Ly.lim) + ")" : "=SUMIF(" + lg.col + Ly.casas[0] + ":" + lg.col + Ly.casas[5] + ",\">\"&" + abs(Ly.lim) + ")";
  var pl = lg.placa;
  if (k === 1) return "=COUNTIF(" + rgL("D", 1) + "," + pl + ")";
  if (k === 2) return "=SUMIF(" + rgL("D", 2) + "," + pl + "," + rgL("F", 2) + ")";
  if (k === 3) return lg.kind === "c" ? "=COUNTIF(" + rgL("D", 3) + "," + pl + ")" : "=" + (lg.kind === "s" ? "SUMIF" : "AVERAGEIF") + "(" + rgL("D", 3) + "," + pl + "," + rgL("F", 3) + ")";
  var crit = abs(Ly.mes) + "&\"-\"&" + pl + "&\"-" + (k === 5 ? "*\"" : "\"&" + abs(Ly.tipo) + "&\"-*\"");
  return "=" + (k === 7 ? "AVERAGEIF" : "SUMIF") + "(" + rgL("B", k) + "," + crit + "," + rgL("F", k) + ")";
}
function ptBR(f) {
  return String(f).replace(/AVERAGEIF\(/g, "MÉDIASE(").replace(/SUMIF\(/g, "SOMASE(").replace(/COUNTIF\(/g, "CONT.SE(").replace(/,/g, ";");
}

// ---------------------------------------------------------------- formatação condicional: ler e simular
function rect(a) { // "'PLANTA E09'!C10:D12" → {aba, r1, c1, r2, c2}
  var m = /^(?:'?(.*?)'?!)?\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/.exec(String(a).trim()); if (!m) return null;
  var c1 = colN(m[2]), r1 = +m[3], c2 = m[4] ? colN(m[4]) : c1, r2 = m[5] ? +m[5] : r1;
  return { aba: m[1] || "", r1: Math.min(r1, r2), r2: Math.max(r1, r2), c1: Math.min(c1, c2), c2: Math.max(c1, c2) };
}
function areas(txt) { return String(txt || "").split(",").map(rect).filter(function (x) { return x && (!x.aba || x.aba === ABA); }); }
function dentro(ars, a) { var p = rect(a); return ars.some(function (x) { return p.r1 >= x.r1 && p.r1 <= x.r2 && p.c1 >= x.c1 && p.c1 <= x.c2; }); }
var OPN = { greaterthan: ">", lessthan: "<", greaterthanorequal: ">=", lessthanorequal: "<=", equalto: "=", notequalto: "<>", between: "between", notbetween: "notbetween" };
// operando relativo: {num} | {txt} | {ref:{dr,dc,ar,ac}} a partir de uma fórmula A1 ancorada no canto da regra
function operando(s, anc) {
  s = String(s == null ? "" : s).trim().replace(/^=/, "");
  if (/^-?\d+(\.\d+)?$/.test(s)) return { num: +s };
  var t = /^"(.*)"$/.exec(s); if (t) return { txt: t[1] };
  var m = /^(\$?)([A-Z]+)(\$?)(\d+)$/.exec(s.toUpperCase()); if (!m) return null;
  var c = colN(m[2]), r = +m[4];
  return { ref: { ar: !!m[3], ac: !!m[1], r: m[3] ? r : r - anc.r1, c: m[1] ? c : c - anc.c1 } };
}
function valOp(o, r, c, val) { if (!o) return undefined; if ("num" in o) return o.num; if ("txt" in o) return o.txt; var rr = o.ref.ar ? o.ref.r : r + o.ref.r, cc = o.ref.ac ? o.ref.c : c + o.ref.c; return val(rr, cc); }
function ordem(v) { return typeof v === "number" ? 0 : typeof v === "string" ? 1 : 2; }
function cmpX(a, op, b) {
  if (a === "" || a == null) a = typeof b === "string" ? "" : 0; if (b === "" || b == null) b = typeof a === "string" ? "" : 0;
  var x;
  if (ordem(a) !== ordem(b)) x = ordem(a) - ordem(b); else if (typeof a === "string") { a = a.toUpperCase(); b = b.toUpperCase(); x = a < b ? -1 : a > b ? 1 : 0; } else x = a < b ? -1 : a > b ? 1 : 0;
  return { ">": x > 0, "<": x < 0, ">=": x >= 0, "<=": x <= 0, "=": x === 0, "<>": x !== 0 }[op];
}
// comparação simples numa regra personalizada: A op B (A e B: célula, número ou texto)
function custom(fA1, anc) {
  var m = /^=?\s*(.+?)\s*(>=|<=|<>|>|<|=)\s*(.+?)\s*$/.exec(String(fA1 || "")); if (!m) return null;
  var a = operando(m[1], anc), b = operando(m[3], anc); if (!a || !b) return null;
  return { a: a, op: m[2], b: b };
}
// a regra pinta a célula (r,c)? undefined = regra que o PALCO não sabe simular
function ancora(regra, modo) { var a = regra.ars; if (!a.length) return null; if (!modo) return a[0];
  return { r1: Math.min.apply(null, a.map(function (x) { return x.r1; })), c1: Math.min.apply(null, a.map(function (x) { return x.c1; })) }; }
function pinta(regra, r, c, val, modo) {
  var anc = ancora(regra, modo); if (!anc) return false;
  if (regra.tipo === "cellvalue") {
    var op = OPN[String(regra.op || "").toLowerCase()], v = val(r, c);
    var o1 = operando(regra.f1, anc), o2 = operando(regra.f2, anc); if (!op || !o1) return undefined;
    var x1 = valOp(o1, r, c, val), x2 = valOp(o2, r, c, val);
    if (op === "between") return cmpX(v, ">=", Math.min(x1, x2)) && cmpX(v, "<=", Math.max(x1, x2));
    if (op === "notbetween") return !(cmpX(v, ">=", Math.min(x1, x2)) && cmpX(v, "<=", Math.max(x1, x2)));
    if ((v === "" || v == null) && typeof x1 === "number") v = 0;
    return cmpX(v, op, x1);
  }
  if (regra.tipo === "custom") { var q = custom(regra.fA1, anc); if (!q) return undefined; return cmpX(valOp(q.a, r, c, val), q.op, valOp(q.b, r, c, val)); }
  return false;
}
async function lerCF(ctx, ws, area) {
  var cfs = ws.getRange(area).conditionalFormats; cfs.load("items/type"); await ctx.sync();
  var it = cfs.items.map(function (x) {
    var t = String(x.type).toLowerCase(), o = { x: x, tipo: t, rg: x.getRanges() }; o.rg.load("address");
    if (t === "cellvalue") { o.cv = x.cellValueOrNullObject; o.cv.load("rule"); }
    if (t === "custom") { o.cu = x.customOrNullObject.rule; o.cu.load("formula"); }
    return o;
  });
  await ctx.sync();
  return it.map(function (o) {
    var r = { tipo: o.tipo, ars: areas(o.rg.address), addr: o.rg.address };
    if (o.cv && !o.cv.isNullObject) { r.op = o.cv.rule.operator; r.f1 = o.cv.rule.formula1; r.f2 = o.cv.rule.formula2; }
    if (o.cu) r.fA1 = o.cu.formula;
    return r;
  });
}

// ---------------------------------------------------------------- o juiz
var ICONE = { ok: "✅", torto: "🔴", func: "🟠", papel: "📄", erro: "⚫", vazio: "⬜" };
function nAt(f) { return (String(f).match(/\$?[A-Z]+\$?(\d+)/g) || []).length; }
function porque(k, lg, f, v, e, M) {
  var F = String(f || "").toUpperCase();
  if (k !== 4) {
    var fim = /!\$?[A-Z]+\$?\d+:\$?[A-Z]+\$?(\d+)/.exec(F), q = k >= 5 ? "A" : "L";
    if (fim && +fim[1] < FRAME[q][1] && typeof v === "number" && typeof e === "number") return "a prancheta da fórmula termina na linha " + fim[1] + ": as leituras novas caem até a " + FRAME[q][1] + " (Ctrl+Shift+↓ só vai até a última linha cheia)";
    if (/!\$?[A-Z]+\d+:/.test(F) && !/!\$[A-Z]+\$\d+:\$[A-Z]+\$\d+/.test(F)) return "a prancheta andou quando você colou: trave com $ (F4)";
    if (lg.placa && F.indexOf(lg.placa) < 0) return "o critério não olha a placa deste bairro (" + lg.placa + ")";
  }
  if (k === 4) { if (/">\$?[A-Z]+\$?\d+"/.test(F)) return "a célula foi parar DENTRO das aspas: \">G" + "x\" procura o texto, não o número"; if (!/\$G\$\d+/.test(F)) return "o LIMITE andou ao copiar: trave a célula do LIMITE com $"; if (/">="/.test(F)) return "\"acima do LIMITE\" é >: quem está exatamente no limite não conta"; }
  if (k >= 5) {
    if (/"\*"\s*&|&\s*"\*"\s*&/.test(F) || /"-\*"/.test(F) === false && /\*/.test(F) && typeof v === "number" && v > e) return "o curinga pegou bairros demais: depois do nome vem \"-\" (PORTO não é PORTO ALTO)";
    if (k >= 5 && !/\$C\$\d+/.test(F)) return "o MÊS não vem do gabinete travado ($C$" + LY[k].gab + ")";
    if (k >= 6 && !/\$E\$\d+/.test(F)) return "o TIPO não vem do gabinete travado ($E$" + LY[k].gab + ")";
  }
  return "o mapa mostra " + nfmt(v) + ", a prancheta diz " + nfmt(e);
}
function julgaLugar(M, k, lg, v, f, E) {
  var e = esp(M, k, lg, E), o = { lg: lg, v: v, e: e, est: "ok", porque: "" };
  if (!eForm(f)) { if (v === "" || v == null) o.est = "vazio"; else { o.est = "papel"; o.porque = "número digitado: mapa de papel, não acompanha as leituras"; } return o; }
  if (eErro(v) && v !== e) { o.est = "erro"; o.porque = v + " — a fórmula quebrou"; return o; }
  if (v === e) return chkFam(o, f, lg);
  if (!igual(v, e)) { o.est = "torto"; o.porque = porque(k, lg, f, v, e, M); return o; }
  return chkFam(o, f, lg);
}
function chkFam(o, f, lg) {
  if (lg.fam && !new RegExp("(^|[^A-Z.])" + lg.fam + "\\(", "i").test(f)) { o.est = "func"; o.porque = "número certo por outro caminho; aqui o pedido é " + ({ COUNTIF: "CONT.SE", SUMIF: "SOMASE", AVERAGEIF: "MÉDIASE" })[lg.fam]; }
  return o;
}
// pintura da camada (regras lidas do Excel)
function julgaPintura(M, k, regras, val, E) {
  var lgs = M.lugares(k), Ly = LY[k], P = { ok: true, msg: "", pint: {} };
  function falha(t) { P.ok = false; P.msg = t; return P; }
  if (k === 1) return P;
  if (k === 2 || k === 5) {
    var esc = regras.filter(function (r) { return r.tipo === "colorscale" && lgs.some(function (l) { return dentro(r.ars, l.a); }); });
    if (!esc.length) return falha("O mapa ainda não tem cor: selecione os 12 lotes (Ctrl+clique) › Formatação Condicional › Escalas de Cor.");
    if (esc.length > 1) return falha("Há " + esc.length + " escalas: cada pedaço do mapa compara só consigo mesmo. Apague e faça UMA escala para os 12 lotes juntos.");
    if (!lgs.every(function (l) { return dentro(esc[0].ars, l.a); })) return falha("A escala não cobre todos os bairros: falta(m) " + lgs.filter(function (l) { return !dentro(esc[0].ars, l.a); }).map(function (l) { return l.nome; }).join(", ") + ".");
    if (dentro(esc[0].ars, Ly.lago)) return falha("A escala pegou o LAGO (" + Ly.lago + "): com um número gigante na comparação, todos os bairros ficam da mesma cor. Tire o lago da escala.");
    return P;
  }
  if (k === 3) {
    var med = lgs.filter(function (l) { return l.kind === "m"; }), ic = regras.filter(function (r) { return r.tipo === "iconset" && lgs.some(function (l) { return dentro(r.ars, l.a); }); });
    if (!ic.length) return falha("Os ⚖️ ainda não têm ícones: Ctrl+clique nos 4 lotes ⚖️ › Formatação Condicional › Conjunto de Ícones.");
    if (ic.length > 1) return falha("Há " + ic.length + " conjuntos de ícones: cada ⚖️ sozinho é sempre o \"melhor\". Faça UM conjunto para os 4 juntos.");
    if (!med.every(function (l) { return dentro(ic[0].ars, l.a); })) return falha("Os ícones não cobrem todos os ⚖️.");
    var intr = lgs.filter(function (l) { return l.kind !== "m" && dentro(ic[0].ars, l.a); });
    if (intr.length) return falha("Os ícones pegaram lugar que não é média (" + intr.map(function (l) { return l.nome; }).join(", ") + "): somas e contagens não se comparam com médias.");
    return P;
  }
  // realce: simula as regras sobre as células-alvo e compara com o esperado
  var alvo, quer;
  if (k === 4) { alvo = []; Ly.casas.forEach(function (r, i) { TC.forEach(function (c, j) { alvo.push({ a: c + r, quer: E.casas[i][j] > E.gab.lim }); }); }); }
  else if (k === 6) alvo = lgs.map(function (l) { return { a: l.placa, quer: esp(M, k, l, E) > E.gab.lim, nome: l.nome }; });
  else alvo = lgs.map(function (l) { var e = esp(M, k, l, E); return { a: l.a, quer: typeof e === "number" && e < E.gab.lim, nome: l.nome }; });
  var hl = regras.filter(function (r) { return (r.tipo === "cellvalue" || r.tipo === "custom") && alvo.some(function (x) { return dentro(r.ars, x.a); }); });
  if (!hl.length) return falha(k === 4 ? "As casas ainda não acendem: selecione as 30 casas › Realçar Regras › É Maior do que › clique no LIMITE." : k === 6 ? "As placas ainda não acendem: selecione as 12 placas › Nova Regra › Usar uma fórmula… (a placa olha o número de baixo)." : "Os bairros secos ainda não aparecem: lotes › Realçar Regras › É Menor do que › clique no LIMITE.");
  // a fórmula relativa de uma regra com várias áreas é ancorada no canto da 1ª área (ou do retângulo todo): vale a que acertar
  var errados = [], nao = false, melhor = null;
  [0, 1].forEach(function (modo) {
    var er = [], pi = {}, na = false;
    alvo.forEach(function (x) {
      var p = rect(x.a), pt = false;
      hl.forEach(function (r) { if (!dentro(r.ars, x.a)) return; var q = pinta(r, p.r1, p.c1, val, modo); if (q === undefined) na = true; if (q) pt = true; });
      pi[x.a] = pt; if (pt !== x.quer) er.push(x);
    });
    if (!melhor || er.length < melhor.er.length) melhor = { er: er, pi: pi, na: na };
  });
  errados = melhor.er; P.pint = melhor.pi; nao = melhor.na && errados.length > 0;
  if (nao) return falha("Há uma regra que o PALCO não consegue ler. Use Realçar Regras (É Maior/Menor do que, clicando na célula) ou uma fórmula simples como =C12>$G$9.");
  if (errados.length) {
    var x0 = errados[0], txt = (x0.nome || x0.a) + (x0.quer ? " devia acender e está apagado" : " acendeu sem motivo");
    if (k === 6 && hl.some(function (r) { return r.tipo === "cellvalue"; })) txt += ". A placa é texto: ela não se compara com o limite, ela tem que OLHAR o número de baixo (Usar uma fórmula).";
    else if (k === 7 && hl.some(function (r) { return r.tipo === "cellvalue" && /greater/i.test(r.op || ""); })) txt += ". Abra Gerenciar Regras: tem uma regra de MAIOR QUE (a do mapa da enchente) pintando o contrário.";
    else txt += ". A regra usa o LIMITE do gabinete travado ($)? Se o número foi digitado na regra, ele não acompanha o Prefeito.";
    return falha(errados.length + " lugar(es) com a cor errada: " + txt);
  }
  return P;
}
// juiz de uma leitura completa da camada
function julga(M, k, V, Fm, regras, E) {
  var Ly = LY[k], b0 = Ly.b;
  function val(r, c) { var rr = r - b0, cc = c - 1; return V[rr] && V[rr][cc] !== undefined ? V[rr][cc] : undefined; }
  function at(a) { var p = rect(a); return { v: val(p.r1, p.c1), f: Fm[p.r1 - b0] ? Fm[p.r1 - b0][p.c1 - 1] : "" }; }
  var rows = M.lugares(k).map(function (lg) { var x = at(lg.a); return julgaLugar(M, k, lg, x.v, x.f, E); });
  var P = julgaPintura(M, k, regras, val, E), okL = rows.filter(function (q) { return q.est === "ok"; }).length;
  return { rows: rows, P: P, okL: okL, ok: okL === rows.length && P.ok };
}
// assinatura do que é do aluno (para saber se ele mexeu depois do ofício)
function assinatura(M, k, Fm, regras) {
  var b0 = LY[k].b, s = M.lugares(k).map(function (lg) { var p = rect(lg.a); return Fm[p.r1 - b0] ? Fm[p.r1 - b0][p.c1 - 1] : ""; }).join("|");
  return s + "#" + regras.map(function (r) { return r.tipo + r.addr + (r.op || "") + (r.f1 || "") + (r.fA1 || ""); }).join(";");
}
// solução da camada (PULAR, testes)
function solucao(M, k) { return M.lugares(k).map(function (lg) { return { a: lg.a, f: solF(M, k, lg) }; }); }
function solCF(M, k) {
  var lgs = M.lugares(k), Ly = LY[k];
  if (k === 2 || k === 5) return [{ tipo: "colorscale", em: lgs.map(function (l) { return l.a; }) }];
  if (k === 3) return [{ tipo: "iconset", em: lgs.filter(function (l) { return l.kind === "m"; }).map(function (l) { return l.a; }) }];
  if (k === 4) return [{ tipo: "cellvalue", em: ["C" + Ly.casas[0] + ":K" + Ly.casas[5]], op: "GreaterThan", f1: "=" + abs(Ly.lim) }];
  if (k === 6) return [{ tipo: "custom", em: lgs.map(function (l) { return l.placa; }), f: "=" + lgs[0].a + ">" + abs(Ly.lim) }];
  if (k === 7) return [{ tipo: "cellvalue", em: lgs.map(function (l) { return l.a; }), op: "LessThan", f1: "=" + abs(Ly.lim) }];
  return [];
}
if (PALCO.teste) PALCO.teste.mapa = { mundo: mundo, LY: LY, estado: estado, esp: esp, julga: julga, julgaLugar: julgaLugar, julgaPintura: julgaPintura, pinta: pinta, areas: areas, rect: rect,
  solF: solF, solucao: solucao, solCF: solCF, ptBR: ptBR, prancheta: prancheta, filtra: filtra, OFICIOS: OFICIOS, FRAME: FRAME, gabinete: gabinete, casas: casas, ABA: ABA, LEIT: LEIT, ARQ: ARQ, assinatura: assinatura };

// ---------------------------------------------------------------- pontos, pistas e exemplos
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Leiturista: \"Se você colar a fórmula do primeiro bairro em outro, para onde vai a prancheta? E se eu escrever uma leitura nova na linha 150, ela entra na sua conta?\"",
  "Encanador: \"Quando cada bairro tem a sua própria escala, quem é o maior de cada uma? E o lago, que guarda milhares de m³, devia entrar na comparação dos bairros?\"",
  "Leiturista: \"Olhe o símbolo ao lado do lote. Ele pergunta QUANTO, QUANTOS ou QUANTO EM MÉDIA? Que função responde cada pergunta?\"",
  "Prefeito: \"Leia o critério em voz alta: maior que… o quê? A célula do LIMITE fica dentro ou fora das aspas? E a casa que gastou exatamente o limite, passou dele?\"",
  "Leiturista: \"Escreva num papel o protocolo de uma leitura do PORTO em março. Que pedaço muda de bairro para bairro? O que vem logo depois do nome? E o PORTO ALTO, começa igual?\"",
  "Encanador: \"A placa é um texto. Ela consegue se comparar com o LIMITE? De qual célula ela devia olhar o número? Quando a regra é copiada para as outras placas, o que anda e o que fica?\"",
  "Prefeito: \"Abra Formatação Condicional › Gerenciar Regras com o mapa selecionado. Quantas regras pintam os bairros? Alguma delas foi feita para a enchente, não para a seca?\""];
var EXEMPLO = [null,
  ["A Leiturista resolveu o primeiro bairro: conta quantas linhas da prancheta têm o nome da placa.", function (M) { var l = M.exemplo(); return ptBR(solF(M, 1, l)) + "   (em " + l.a + ")"; }, "A placa (" + "a célula de cima) é o critério; a prancheta vai até a linha 204 e fica travada com $. Copie (Ctrl+C) e cole (Ctrl+V) em cada lote."],
  ["Soma com critério: onde procurar, o quê, o que somar.", function (M) { return ptBR(solF(M, 2, M.lugares(2)[0])); }, "Depois: Ctrl+clique nos 12 lotes › Formatação Condicional › Escalas de Cor. UMA escala para todos, sem o lago."],
  ["Mesma placa, três perguntas.", function () { return "🏘️ SOMASE(…;placa;consumo) · 🔢 CONT.SE(…;placa) · ⚖️ MÉDIASE(…;placa;consumo)"; }, "Os 4 ⚖️ ganham UM Conjunto de Ícones (Ctrl+clique nos quatro)."],
  ["A sirene da rua conta as casas acima do LIMITE.", function () { var Ly = LY[4]; return "=CONT.SE(C" + Ly.casas[0] + ":K" + Ly.casas[0] + ";\">\"&" + abs(Ly.lim) + ")"; }, "O operador fica entre aspas e a célula fica FORA, colada com &. A travessa usa SOMASE com o mesmo critério."],
  ["O protocolo é MÊS-BAIRRO-TIPO-Nº (ex.: MAR-PORTO-R-0417).", function (M) { return ptBR(solF(M, 5, M.lugares(5)[0])); }, "O critério vira \"MAR-PORTO-*\": o * cobre o tipo e o número. E faça de novo a Escala de Cor."],
  ["O tipo entra no meio do protocolo.", function (M) { return ptBR(solF(M, 6, M.lugares(6)[0])); }, "Nas placas: Nova Regra › Usar uma fórmula: =lote_de_baixo>$G$x (sem $ no lote, para cada placa olhar o seu)."],
  ["Seca: o gasto médio por hidrômetro.", function (M) { return ptBR(solF(M, 7, M.lugares(7)[0])); }, "Realçar Regras › É Menor do que › clique no LIMITE. E desconfie das regras que já estavam lá."]];

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso) {
  if (!SOM) return; var a = au(); if (!a) return;
  try { var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (atraso || 0); o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02); } catch (e) {}
}
function ploc() { tom(880, 0.08, 0.05, "sine"); tom(1320, 0.12, 0.04, "sine", 0.05); }
function sirene() { for (var i = 0; i < 4; i++) { tom(i % 2 ? 660 : 880, 0.22, 0.03, "square", i * 0.24); } }
function vinheta() { [523, 659, 784, 659, 1047].forEach(function (f, i) { tom(f, 0.18, 0.05, "triangle", i * 0.13); }); }
var CSS = ".ma-cv{width:100%;max-width:340px;display:block;margin:4px auto;border-radius:12px;background:#0B2238}" +
  ".ma-balao{background:#EAF6FB;border-left:5px solid #1F7FA8;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}" +
  ".ma-balao.pf{background:#FEF5E7;border-color:#D68910}.ma-balao.en{background:#EAFAF1;border-color:#1E8449}.ma-balao.al{background:#FDEDEC;border-color:#C0392B}" +
  ".ma-ex{background:#0B2238;color:#D6EAF8;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".ma-info{text-align:center;font-size:12px;color:#1B4F72;font-weight:600}.ma-of{display:flex;gap:6px;justify-content:center;margin:4px 0}.ma-of i{width:46px;height:10px;border-radius:5px;background:#D5D8DC}" +
  ".ma-of i.s{background:#2E86C1}.ma-of i.c{background:#F5B041}.ma-of i.a{background:#85C1E9;animation:mapul 1s infinite}@keyframes mapul{50%{opacity:.4}}" +
  ".ma-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}.ma-ctl button{padding:6px 8px;font-size:12px}" +
  ".ma-lista{font-size:12px;margin-top:6px}.ma-lista div{display:flex;gap:6px;padding:3px 0;border-bottom:1px solid #EEE}.ma-lista b{min-width:120px}.ma-lista small{display:block;color:#922B21}" +
  ".ma-pint{font-size:12px;padding:6px 8px;border-radius:8px;margin-top:6px;background:#FDEDEC;color:#78281F}.ma-pint.ok{background:#E9F7EF;color:#145A32}";
function injetaCSS() { if (!document.getElementById("mapa9css")) { var s = document.createElement("style"); s.id = "mapa9css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function heat(t) { // 0 = seco (verde-água) … 1 = desperdício (vermelho)
  t = Math.max(0, Math.min(1, t)); var a = [[99, 190, 123], [255, 235, 132], [248, 105, 107]], i = t < 0.5 ? 0 : 1, u = t < 0.5 ? t * 2 : t * 2 - 1;
  return "rgb(" + [0, 1, 2].map(function (q) { return Math.round(a[i][q] + (a[i + 1][q] - a[i][q]) * u); }).join(",") + ")";
}

return function mapaDaAgua(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_mapa9_" + U, M = mundo(U);
  var st = { inicio: 0, fase: {}, bonus: null, montada: false, som: true, evL: [], evA: [], ofic: {} };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, selos: 0, meia: false }); }
  function oN(k) { return st.ofic[k] || 0; }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu) return 0; var p = Math.round(VALOR[k] * (0.4 + 0.2 * Math.min(3, x.selos || 0))); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  function E_(k) { return estado(M, k, oN(k), st.evL, st.evA); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  if (PALCO.teste) PALCO.teste.vivo = { cod: 9, ch: CH, st: function () { return st; }, escreveSol: function (k) { return escreveSol(k); } }; // autoteste
  function vivo(m) { return m === tela; }

  // ============================================================ EXCEL
  async function existe() { return Excel.run(async function (ctx) { var n = [ABA, LEIT, ARQ].map(function (a) { return ctx.workbook.worksheets.getItemOrNullObject(a); }); await ctx.sync(); return n.every(function (v) { return !v.isNullObject; }); }); }
  function linhasPr(rows, q) { var n = FRAME[q][1] - FRAME[q][0] + 1; return serie(n, function (i) { var r = rows[i]; return r ? [r.p, r.m, r.b, TNOME[r.t] + " (" + r.t + ")", r.v] : ["", "", "", "", ""]; }); }
  async function escrevePr(q) { var E = E_(1), rows = q === "L" ? E.L : E.A;
    await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem(q === "L" ? LEIT : ARQ).getRange("B" + FRAME[q][0] + ":F" + FRAME[q][1]).values = linhasPr(rows, q); await ctx.sync(); }); }
  async function escreveGab(k) {
    var E = E_(k), Ly = LY[k];
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      if (k === 4) ws.getRange("C" + Ly.casas[0] + ":K" + Ly.casas[5]).values = E.casas.map(function (r) { return [r[0], "", r[1], "", r[2], "", r[3], "", r[4]]; });
      if (Ly.mes) ws.getRange(Ly.mes).values = [[E.gab.mes]]; if (Ly.tipo) ws.getRange(Ly.tipo).values = [[E.gab.tipo]]; if (Ly.lim) ws.getRange(Ly.lim).values = [[E.gab.lim]];
      await ctx.sync();
    });
  }
  async function leCamada(k) {
    var Ly = LY[k];
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), r = ws.getRange("A" + Ly.b + ":M" + Ly.fim); r.load("values,formulas"); await ctx.sync();
      var regras = await lerCF(ctx, ws, "B" + (Ly.b + 4) + ":M" + Ly.fim);
      return { V: r.values, F: r.formulas, regras: regras };
    });
  }
  async function escreveSol(k) {
    var Ly = LY[k];
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      solucao(M, k).forEach(function (x) { ws.getRange(x.a).formulas = [[x.f]]; });
      ws.getRange("B" + (Ly.b + 4) + ":M" + Ly.fim).conditionalFormats.clearAll();
      solCF(M, k).forEach(function (q) { addCF(ws, q); });
      await ctx.sync();
    });
  }
  function addCF(ws, q) {
    var rg = q.em.length > 1 ? ws.getRanges(q.em.join(",")) : ws.getRange(q.em[0]), T = Excel.ConditionalFormatType;
    if (q.tipo === "colorscale") { var x = rg.conditionalFormats.add(T.colorScale); x.colorScale.criteria = { minimum: { formula: null, type: "LowestValue", color: "#63BE7B" }, midpoint: { formula: "50", type: "Percentile", color: "#FFEB84" }, maximum: { formula: null, type: "HighestValue", color: "#F8696B" } }; }
    if (q.tipo === "iconset") { var y = rg.conditionalFormats.add(T.iconSet); y.iconSet.style = "ThreeArrows"; }
    if (q.tipo === "cellvalue") { var z = rg.conditionalFormats.add(T.cellValue); z.cellValue.format.fill.color = q.cor || "#F1948A"; z.cellValue.format.font.color = "#641E16"; z.cellValue.rule = { formula1: q.f1, operator: q.op }; }
    if (q.tipo === "custom") { var w = rg.conditionalFormats.add(T.custom); w.custom.rule.formula = q.f; w.custom.format.fill.color = "#E74C3C"; w.custom.format.font.color = "#FFFFFF"; }
  }
  async function irPara(k, sel) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(sel || M.lugares(k)[k === 1 ? 1 : 0].a).select(); } await ctx.sync(); }).catch(function () {}); }

  async function monta() {
    await PALCO.aba(LEIT); await PALCO.aba(ARQ); await PALCO.aba(ABA);
    await Excel.run(async function (ctx) {
      var E1 = E_(1);
      [[LEIT, "L", "📋 PRANCHETA DA LEITURISTA · leituras de MARÇO", E1.L], [ARQ, "A", "🗄️ ARQUIVO DA COMPANHIA · leituras de todos os meses", E1.A]].forEach(function (x) {
        var w = ctx.workbook.worksheets.getItem(x[0]), q = x[1], f = FRAME[q];
        w.showGridlines = false; try { w.tabColor = q === "L" ? "#1F7FA8" : "#5D6D7E"; } catch (e) {}
        w.getRange("B1").values = [[x[2]]]; w.getRange("B1").format.font.bold = true; w.getRange("B1").format.font.size = 14; w.getRange("B1").format.font.color = "#1B4F72";
        w.getRange("B2").values = [["Protocolo = MÊS-BAIRRO-TIPO-Nº. O quadro vai da linha " + f[0] + " à " + f[1] + ": as linhas vazias estão reservadas para as leituras novas."]]; w.getRange("B2").format.font.italic = true; w.getRange("B2").format.font.color = "#7F8C8D";
        w.getRange("B4:F4").values = [["PROTOCOLO", "MÊS", "BAIRRO", "TIPO", "CONSUMO (m³)"]]; w.getRange("B4:F4").format.fill.color = "#1B4F72"; w.getRange("B4:F4").format.font.color = "#FFFFFF"; w.getRange("B4:F4").format.font.bold = true;
        w.getRange("B" + f[0] + ":F" + f[1]).values = linhasPr(x[3], q);
        var fr = w.getRange("B" + f[0] + ":F" + f[1]); fr.format.fill.color = "#F4F9FC";
        ["EdgeLeft", "EdgeRight", "EdgeBottom", "EdgeTop"].forEach(function (l) { var bb = fr.format.borders.getItem(l); bb.style = "Continuous"; bb.color = "#1F7FA8"; bb.weight = "Medium"; });
        w.getRange("B:B").format.columnWidth = 150; w.getRange("C:C").format.columnWidth = 44; w.getRange("D:D").format.columnWidth = 90; w.getRange("E:E").format.columnWidth = 110; w.getRange("F:F").format.columnWidth = 90;
        w.getRange("B" + (f[1] + 1)).values = [["▲ fim do quadro (linha " + f[1] + ")"]]; w.getRange("B" + (f[1] + 1)).format.font.color = "#1F7FA8";
        try { w.freezePanes.freezeRows(4); } catch (e) {}
      });
      var ws = ctx.workbook.worksheets.getItem(ABA);
      function g(a) { return ws.getRange(a); }
      function pin(a, fill, cor, b, tam) { var r = g(a); if (fill) r.format.fill.color = fill; if (cor) r.format.font.color = cor; if (b) r.format.font.bold = true; if (tam) r.format.font.size = tam; return r; }
      function txt(a, t) { g(a).values = [[t]]; }
      ws.showGridlines = false; try { ws.tabColor = "#1F7FA8"; } catch (e) {}
      var fim = LY[7].fim;
      g("A:A").format.columnWidth = 8; g("B:B").format.columnWidth = 112; ["C", "E", "G", "I", "K", "M"].forEach(function (cc) { g(cc + ":" + cc).format.columnWidth = 86; }); ["D", "F", "H", "J", "L"].forEach(function (cc) { g(cc + ":" + cc).format.columnWidth = 20; });
      g("A1:M" + fim).format.font.name = "Segoe UI"; g("A1:M" + fim).format.font.size = 10; g("A1:M" + fim).format.verticalAlignment = "Center"; g("C1:M" + fim).format.horizontalAlignment = "Center";
      pin("A1:M4", "#0B2238", "#D6EAF8");
      txt("B1", "💧 O MAPA DA ÁGUA · PLANTA DE NOVA LAGOA"); pin("B1", null, "#7FDBFF", true, 15); g("1:1").format.rowHeight = 26; g("B1:B4").format.horizontalAlignment = "Left";
      txt("B2", "👤 " + U + " · a cidade perde água e ninguém sabe onde. Você é quem desenha o mapa."); g("B2").format.font.italic = true;
      txt("B3", "PLACA = nome do lugar (o critério) · LOTE = a célula de baixo, onde vai a sua fórmula · quem pinta é a SUA formatação condicional");
      txt("B4", "Dados brutos nas abas " + LEIT + " e " + ARQ + ". Número digitado = mapa de papel · cor pintada à mão = tinta de parede: nenhum dos dois acompanha o Prefeito.");
      pin("B3:B4", null, "#AED6F1", false, 9);
      for (var k = 1; k <= 7; k++) {
        var Ly = LY[k], cor = FASES[k].cor, E = E_(k), lgs = M.lugares(k);
        pin("B" + Ly.b + ":M" + Ly.b, cor, "#FFFFFF", true, 11); g(Ly.b + ":" + Ly.b).format.rowHeight = 22; g("B" + Ly.b).format.horizontalAlignment = "Left";
        txt("B" + Ly.b, FASES[k].ic + " CAMADA " + k + " · " + FASES[k].nome);
        txt("B" + (Ly.b + 1), FASES[k].regra); pin("B" + (Ly.b + 1), null, "#1B4F72", false, 9); g("B" + (Ly.b + 1)).format.horizontalAlignment = "Left";
        if (Ly.mes || Ly.lim) {
          txt("B" + (Ly.b + 2), "🏛️ GABINETE"); txt("B" + Ly.gab, "(o Prefeito troca)"); pin("B" + (Ly.b + 2) + ":B" + Ly.gab, "#FEF5E7", "#7E5109", true);
          [[Ly.mes, "📅 MÊS"], [Ly.tipo, "👥 TIPO (R C I P ou ?)"], [Ly.lim, "📏 LIMITE" + (k === 4 ? " (m³ por casa)" : k === 7 ? " (média)" : " (m³)")]].forEach(function (x) {
            if (!x[0]) return; var cc = x[0].replace(/\d+/, ""); txt(cc + (Ly.b + 2), x[1]); pin(cc + (Ly.b + 2), "#FEF5E7", "#7E5109", true, 8); pin(x[0], "#FCF3CF", "#7D6608", true, 13);
          });
        }
        if (k === 4) {
          txt("B" + (Ly.b + 4), "🏙️ CENTRO (zoom) · casa por casa"); pin("B" + (Ly.b + 4) + ":M" + (Ly.b + 4), "#D6EAF8", "#1B4F72", true);
          TC.forEach(function (cc, i) { txt(cc + (Ly.b + 4), "Casa " + (i + 1)); }); txt("M" + (Ly.b + 4), "🚨 SIRENE (quantas casas acima)");
          Ly.casas.forEach(function (r, i) { txt("B" + r, RUAS[i]); pin("B" + r, "#EAEDED", "#2C3E50", true); pin("D" + r + ":L" + r, "#D5D8DC"); pin("M" + r, "#FDEDEC", "#78281F", true); });
          TC.forEach(function (cc) { pin(cc + Ly.casas[0] + ":" + cc + Ly.casas[5], "#FBFCFC", "#1B2631"); });
          txt("B" + Ly.trav, "💧 m³ ACIMA (travessa)"); pin("B" + Ly.trav + ":K" + Ly.trav, "#FDEDEC", "#78281F", true);
          g("C" + Ly.casas[0] + ":K" + Ly.casas[5]).values = E.casas.map(function (r) { return [r[0], "", r[1], "", r[2], "", r[3], "", r[4]]; });
          g(Ly.lim).values = [[E.gab.lim]];
        } else {
          // água em volta, ruas, lotes
          pin("B" + (Ly.b + 4) + ":L" + (Ly.b + 4), "#AED6F1"); pin("B" + (Ly.b + 5) + ":B" + Ly.fim, "#AED6F1"); pin("L" + (Ly.b + 5) + ":L" + Ly.fim, "#AED6F1");
          for (var j = 0; j < 4; j++) { pin("C" + (Ly.b + 7 + 3 * j) + ":K" + (Ly.b + 7 + 3 * j), "#ABB2B9"); ["D", "F", "H", "J"].forEach(function (cc) { pin(cc + (Ly.b + 5 + 3 * j) + ":" + cc + (Ly.b + 6 + 3 * j), "#ABB2B9"); }); }
          for (var j2 = 0; j2 < 2; j2++) { var tl = tileAddr(Ly, j2, 4); pin(tl.placa + ":" + tl.lote, "#5DADE2", "#FFFFFF", true); pin("J" + tl.pr + ":J" + tl.lr, "#5DADE2"); }
          pin("J" + (Ly.b + 7) + ":K" + (Ly.b + 7), "#5DADE2");
          var lago = tileAddr(Ly, 0, 4); txt(lago.placa, "🌊 LAGO (m³)"); txt(lago.lote, 48000 + (k * 731) % 5000);
          var ilha = Ly.ilha; txt(ilha.placa, "🏝️ ?"); g(ilha.lote).format.font.color = "#FFFFFF";
          M.C.res.forEach(function (p, i) { var t = tileAddr(Ly, p[0], p[1]); txt(t.placa, "🛢️ RESERVATÓRIO"); txt(t.lote, i ? "SUL" : "NORTE"); pin(t.placa + ":" + t.lote, "#D6DBDF", "#34495E", true, 8); });
          M.C.dec.forEach(function (p, i) { var t = tileAddr(Ly, p[0], p[1]), d = M.C.decor[i]; txt(t.placa, d[0] + " " + d[1]); pin(t.placa + ":" + t.lote, "#D5F5E3", "#1E8449", true, 8); });
          lgs.forEach(function (l) {
            txt(l.placa, l.nome); pin(l.placa, "#FDFEFE", "#17202A", true, 9); pin(l.a, "#FFFFFF", "#17202A", true, 11); g(l.a).numberFormat = [[k === 7 || l.kind === "m" ? "#,##0.0" : "#,##0"]];
            var bb = g(l.placa + ":" + l.a).format.borders; ["EdgeLeft", "EdgeRight", "EdgeTop", "EdgeBottom"].forEach(function (s) { var x = bb.getItem(s); x.style = "Continuous"; x.color = "#5D6D7E"; });
            if (k === 3) { var lc = colL(colN(l.a.replace(/\d+/, "")) - 1) + rect(l.a).r1; txt(lc, KIND[l.kind][0]); g(lc).format.font.size = 11; }
          });
          if (k === 3) { txt("M" + (Ly.b + 5), "🏘️ quanto gasta · SOMASE"); txt("M" + (Ly.b + 6), "🔢 quantos hidrômetros · CONT.SE"); txt("M" + (Ly.b + 7), "⚖️ média por hidrômetro · MÉDIASE"); pin("M" + (Ly.b + 5) + ":M" + (Ly.b + 7), "#E8F8F5", "#0E6251", false, 8); g("M" + (Ly.b + 5) + ":M" + (Ly.b + 7)).format.wrapText = true; }
          if (Ly.mes) { g(Ly.mes).values = [[E.gab.mes]]; } if (Ly.tipo) g(Ly.tipo).values = [[E.gab.tipo]]; if (Ly.lim) g(Ly.lim).values = [[E.gab.lim]];
          if (k === 1) { var ex = M.exemplo(); g(ex.a).formulas = [[solF(M, 1, ex)]]; txt("M" + rect(ex.a).r1, "✍️ exemplo da Leiturista: " + ex.nome); pin("M" + rect(ex.a).r1, null, "#1F7FA8", false, 8); g("M" + rect(ex.a).r1).format.wrapText = true; }
          if (k === 7) { addCF(ws, { tipo: "cellvalue", em: lgs.map(function (l) { return l.a; }), op: "GreaterThan", f1: "=" + abs(Ly.lim), cor: "#85C1E9" }); txt("M" + (Ly.b + 5), "⚠️ o mapa da enchente do ano passado ficou com uma regra velha…"); pin("M" + (Ly.b + 5), null, "#7E5109", false, 8); g("M" + (Ly.b + 5)).format.wrapText = true; }
        }
      }
      try { ws.freezePanes.freezeRows(4); } catch (e) {}
      ws.activate(); g(M.lugares(1)[1].a).select();
      await ctx.sync();
    });
    for (var k = 1; k <= 7; k++) if (feita(k)) await escreveSol(k); // conserva o que já passou
    st.montada = true; salva();
  }
  async function garante() { if (!st.montada || !(await existe())) await monta(); }

  // ============================================================ MAPA DO DESAFIO
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O MAPA <span>DA ÁGUA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">💧 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Nova Lagoa · Prefeitura, sala de mapas</div><div class="ma-balao pf" id="maq"></div>' +
        '<ol class="passos"><li>A aba ' + ABA + " é a planta da cidade em 7 camadas. A PLACA (nome) é o critério; o LOTE (logo abaixo) recebe a sua fórmula.</li>" +
        "<li>Os dados brutos estão nas abas " + LEIT + " (março) e " + ARQ + " (vários meses). Linhas vazias no quadro = lugar das leituras novas.</li>" +
        "<li>Quem pinta o mapa é a formatação condicional que VOCÊ cria. Número digitado vira mapa de papel; cor pintada à mão vira tinta de parede.</li>" +
        "<li>Camada certa → a RONDA DO PREFEITO: 3 ofícios (leituras novas, MÊS, TIPO, LIMITE). Se o mapa se repintar sem você mexer, ganha o selo 💧.</li>" +
        "<li>7 camadas. Pista −10. Medalhas: 🥉 150 · 🥈 260 · 🥇 350.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>CAMADA ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.venceu ? " · selos 💧 " + (x.selos || 0) + "/3" : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #148F77"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🏝️" : "🔒") + '</div><div class="tx"><b>SEGREDO · A ILHA DO LAGO</b><small>vale ' + BONUS + ' pts · depois da camada 7 · "a conta da cidade não fecha"</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "★") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) bonus(); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Prefeito: \"Nova Lagoa está perdendo água e cada um me diz um bairro diferente. Quero um mapa que mostre ONDE, e que se repinte sozinho toda vez que chegar leitura nova. Mapa feito à mão eu já tenho: está errado desde março.\"", i = 0; (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 16); })(); }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ BRIEFING (exemplo resolvido)
  function briefing(k) {
    nova(); var Ly = LY[k], ex = EXEMPLO[k], n = M.lugares(k).length;
    var quem = { 1: "", 2: "en", 3: "", 4: "pf", 5: "", 6: "en", 7: "pf" }[k];
    var fala = { 1: "Leiturista: \"Primeiro eu preciso saber quantos hidrômetros cada bairro tem. A prancheta está na aba " + LEIT + ".\"", 2: "Encanador: \"Contar não basta: quero ver o m³. E quero ver com os olhos: vermelho onde se gasta, verde onde se economiza.\"",
      3: "Leiturista: \"Cada lugar faz uma pergunta diferente. Leia o símbolo antes de escrever.\"", 4: "Prefeito: \"Vamos descer ao Centro, casa por casa. O LIMITE fica no gabinete e eu mudo quando quiser.\"",
      5: "Leiturista: \"Agora é o arquivo do ano: vários meses juntos. O protocolo carrega o mês, o bairro e o tipo, e você só tem uma condição por função…\"", 6: "Encanador: \"Quero as PLACAS acesas: quando o bairro passa do LIMITE, a placa pisca. A placa não tem número, ela olha o lote.\"",
      7: "Prefeito: \"Seca! O problema virou o contrário: onde está FALTANDO água. Média por hidrômetro abaixo do LIMITE.\"" }[k];
    R.innerHTML = PALCO.topo("CAMADA " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + FASES[k].cor + '"><div class="ma-balao ' + quem + '">' + esc(fala) + "</div>" +
      '<div class="tarefa">' + esc(FASES[k].regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido</div><div class="ma-ex">📜 ' + esc(ex[0]) + "\n✍️ " + esc(ex[1](M)) + "</div><div class=\"msg\">" + esc(ex[2]) + "</div>" +
      '<ol class="passos"><li>Camada ' + k + ": linhas " + Ly.b + " a " + Ly.fim + " da aba " + ABA + ". " + n + (k === 4 ? " sirenes" : " lugares") + " + a pintura.</li>" +
      "<li>⌨️ Escreva uma vez, F4 para travar, Ctrl+C e Ctrl+V em cada lote (Ctrl+clique escolhe vários de uma vez).</li>" +
      "<li>Camada certa → a Ronda do Prefeito (3 ofícios). Não mexa: o selo 💧 é para o mapa que se repinta sozinho.</li></ol>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button>' + (feita(k) ? '<button class="sec" id="btR">↺ RONDA DE NOVO</button>' : "") + '<button id="btT">🗺️ IR À PLANTA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
    var br = document.getElementById("btR"); if (br) br.onclick = function () { au(); sala(k, true); };
  }

  // ============================================================ A SALA DE MAPAS (ao vivo)
  async function sala(k, deNovo) {
    var minha = nova(), Ly = LY[k], x = F_(k), replay = !!(deNovo || x.venceu || x.pulou);
    R.innerHTML = PALCO.topo("CAMADA " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="msg">Abrindo a planta…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a planta: ' + esc(e.message) + "</div>"; return; }
    if (replay && oN(k) > 0) { st.ofic[k] = 0; salva(); }
    await escreveGab(k); // o gabinete depende do arquivo, que outras camadas podem ter mudado
    await irPara(k);
    if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("CAMADA " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="pts"></div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<canvas class="ma-cv" id="cv" width="340" height="280"></canvas><div class="ma-info" id="inf"></div><div class="ma-of" id="of"></div>' +
      '<div class="ma-balao" id="bal">A planta está aberta. Escreva os resumos nos lotes e pinte o mapa.</div><div class="ma-pint" id="pnt"></div>' +
      '<div class="ma-ctl"><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 PLANTA</button><button class="sec" id="bP">💡 PISTA −' + PISTA + '</button><button class="sec" id="bPu">⏭️ PULAR</button><button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="ma-lista" id="lst"></div>';
    PALCO.ligaSair();
    var cv = document.getElementById("cv"), cx = cv.getContext("2d");
    // ronda: 0 = construindo · 1..3 = esperando o efeito do ofício o · fim
    var J = null, E = E_(k), escrevendo = 0, leit = 0, fase = "constroi", sigAntes = "", leitDesde = 0, mexeu = false, fim = false, ultOk = false, t0 = performance.now(), truck = null, sig = "", aviso = 0;
    var ronda = replay ? 0 : oN(k);
    function fala(t, quem) { var b = document.getElementById("bal"); if (b) { b.className = "ma-balao " + (quem || ""); b.textContent = t; } }
    function info() {
      var el = document.getElementById("inf"), G = E.gab || {};
      if (el) el.textContent = (fase === "constroi" ? "🛠️ construindo a camada" : fase === "ronda" ? "🏛️ RONDA DO PREFEITO · ofício " + ronda + "/3" : "✅ camada entregue") + (G.mes ? " · MÊS " + G.mes : "") + (G.tipo ? " · TIPO " + G.tipo : "") + (G.lim != null ? " · LIMITE " + nfmt(G.lim) : "");
      var of = document.getElementById("of"); if (of) of.innerHTML = serie(3, function (i) { var s = (x.marcas || [])[i]; return '<i class="' + (s === 1 ? "s" : s === 0 ? "c" : fase === "ronda" && i === ronda - 1 ? "a" : "") + '" title="ofício ' + (i + 1) + '"></i>'; }).join("");
      var pt = document.getElementById("pts"); if (pt) pt.textContent = "💧 " + pontos() + " / " + TOTAL + " · selos " + (x.marcas || []).filter(function (s) { return s === 1; }).length + "/3";
    }
    function lista() {
      if (!J) return; var s = J.rows.map(function (q) { return q.est + q.porque; }).join("|") + J.P.msg; if (s === sig) return; sig = s;
      var el = document.getElementById("lst"); if (el) el.innerHTML = J.rows.map(function (q) { return "<div><b>" + ICONE[q.est] + " " + esc((k === 3 ? KIND[q.lg.kind][0] + " " : "") + q.lg.nome) + "</b><span>" + esc(q.lg.a) + (q.est === "ok" ? " · " + nfmt(q.v) : "") + (q.porque ? "<small>" + esc(q.porque) + "</small>" : "") + "</span></div>"; }).join("");
      var pn = document.getElementById("pnt"); if (pn) { pn.className = "ma-pint" + (J.P.ok ? " ok" : ""); pn.textContent = k === 1 ? "🎨 Nesta camada o mapa ainda não tem pintura: só os números." : J.P.ok ? "🎨 Pintura certa: o mapa está colorido pela regra." : "🎨 " + J.P.msg; }
    }
    if (!x.marcas || replay) x.marcas = replay ? [] : (x.marcas || []);
    info();
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; if (SOM) au(); };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !replay) { x.dica = true; salva(); info(); } fala(PISTAS[k], "pf"); };
    document.getElementById("bPu").onclick = async function () {
      if (this.dataset.ok !== "1") { var bt = this; bt.dataset.ok = "1"; bt.textContent = "⏭️ CONFIRMA? (0 pt)"; setTimeout(function () { bt.dataset.ok = ""; bt.textContent = "⏭️ PULAR"; }, 3000); return; }
      fim = true; escrevendo++; await escreveSol(k); if (!x.venceu) x.pulou = true; salva(); mapa();
    };
    async function oficio() {
      var o = ronda + 1, d = OFICIOS[k][o - 1];
      fala("📜 OFÍCIO " + o + " do Prefeito: " + d[2] + " Não mexa: veja se o mapa se repinta sozinho.", "pf"); vinheta();
      escrevendo++; J = null;
      if (d[0] === "L") st.evL.push(d[1]); if (d[0] === "A") st.evA.push(d[1]);
      st.ofic[k] = o; ronda = o; salva(); E = E_(k);
      if (d[0] === "L") await escrevePr("L"); if (d[0] === "A") await escrevePr("A");
      await escreveGab(k);
      escrevendo++; fase = "ronda"; leitDesde = leit; mexeu = false; info();
    }
    function vence() {
      fim = true; fase = "fim";
      if (!replay) { x.venceu = true; x.pulou = false; x.selos = x.marcas.filter(function (s) { return s === 1; }).length; if (resta() <= 0) x.meia = true; }
      salva(); PALCO.som("fim"); info();
      fala("🏛️ O Prefeito assina o mapa! " + (replay ? "" : "Camada " + k + ": " + ptsF(k) + " pontos (" + x.selos + " selo(s) 💧).") + " ", "en");
      var b = document.getElementById("bal"); if (b) { var bt = document.createElement("button"); bt.textContent = k < 7 ? "▶ PRÓXIMA CAMADA" : "◄ MAPA"; bt.style.marginLeft = "8px"; bt.onclick = function () { if (k < 7) briefing(k + 1); else mapa(); }; b.appendChild(bt); }
    }
    // leitura da camada (só julga leitura feita depois da última escrita do PALCO)
    PALCO.vigia(async function () {
      if (fim) return; var marca = escrevendo, L = await leCamada(k);
      if (!vivo(minha) || marca !== escrevendo || fim) return;
      leit++; var jAnt = J; J = julga(M, k, L.V, L.F, L.regras, E); var s = assinatura(M, k, L.F, L.regras); lista(); info();
      if (jAnt) J.rows.forEach(function (q, i) { if (q.est === "ok" && jAnt.rows[i] && jAnt.rows[i].est !== "ok") ploc(); });
      if (J.rows.some(function (q) { return q.est === "ok"; }) && k >= 4 && J.P.ok && Object.keys(J.P.pint).some(function (a) { return J.P.pint[a]; }) && Date.now() - aviso > 15000) { aviso = Date.now(); sirene(); }
      if (fase === "constroi") {
        if (J.ok) { ultOk = true; fala("✅ Camada certa! O Prefeito começa a ronda em 3 segundos. Tire as mãos do teclado…", "en"); sigAntes = s; await dorme(3000); if (!vivo(minha) || fim) return; await oficio(); }
        return;
      }
      if (fase === "ronda") {
        if (s !== sigAntes) mexeu = true;
        if (leit - leitDesde < 2) return; // espera duas leituras depois do ofício
        if (J.ok) {
          x.marcas[ronda - 1] = mexeu ? 0 : 1; salva();
          fala(mexeu ? "🔧 Consertado. O mapa voltou a mostrar a verdade, mas precisou da sua mão." : "💧 Repintou sozinho! Selo da Prefeitura.", "en"); if (!mexeu) ploc();
          info(); sigAntes = s;
          if (ronda >= 3) return vence();
          await dorme(2500); if (!vivo(minha) || fim) return; await oficio();
        } else if (!mexeu && leit - leitDesde === 2) {
          var ruim = J.rows.filter(function (q) { return q.est !== "ok"; })[0];
          fala("🚨 Depois do ofício o mapa mentiu: " + (ruim ? ruim.lg.nome + " — " + ruim.porque : J.P.msg) + " Conserte.", "al"); PALCO.som("erro");
        }
      }
    }, 1200);
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    // ---------------- desenho (espelho da planta)
    function corLugar(q, vals) {
      if (q.est === "papel") return "#F5E6C8"; if (q.est === "erro") return "#17202A"; if (q.est === "vazio") return "#566573"; if (q.est !== "ok") return "#7B241C";
      if (k === 2 || k === 5) { if (!J.P.ok) return "#AEB6BF"; var mn = Math.min.apply(null, vals), mxx = Math.max.apply(null, vals); return heat(mxx > mn ? (q.v - mn) / (mxx - mn) : 0.5); }
      if (k === 6) return J.P.pint[q.lg.placa] ? "#E74C3C" : "#5DADE2"; if (k === 7) return J.P.pint[q.lg.a] ? "#F0B27A" : "#48C9B0";
      if (k === 3) return { s: "#5499C7", c: "#48C9B0", m: "#F4D03F" }[q.lg.kind];
      return "#5DADE2";
    }
    function desenha(t) {
      var W = 340, H = 280, s = (t - t0) / 1000; cx.clearRect(0, 0, W, H);
      cx.fillStyle = "#0B2238"; cx.fillRect(0, 0, W, H);
      cx.textAlign = "center";
      if (k === 4) {
        var cw = 44, ch = 30, ox = 20, oy = 20;
        for (var i = 0; i < 6; i++) for (var j = 0; j < 5; j++) {
          var a = TC[j] + Ly.casas[i], v = E.casas[i][j], on = J && J.P.pint[a], ac = v > E.gab.lim;
          cx.fillStyle = on ? "#E74C3C" : "#34495E"; cx.fillRect(ox + j * (cw + 6), oy + i * (ch + 6), cw, ch);
          if (on !== undefined && J && on !== ac) { cx.strokeStyle = "#F7DC6F"; cx.lineWidth = 2; cx.strokeRect(ox + j * (cw + 6) - 1, oy + i * (ch + 6) - 1, cw + 2, ch + 2); }
          cx.fillStyle = "#FDFEFE"; cx.font = "10px Segoe UI"; cx.fillText("🏠 " + v, ox + j * (cw + 6) + cw / 2, oy + i * (ch + 6) + 19);
          if (on) { cx.globalAlpha = 0.4 + 0.4 * Math.sin(s * 6); cx.fillStyle = "#7FDBFF"; cx.beginPath(); cx.arc(ox + j * (cw + 6) + cw - 6, oy + i * (ch + 6) + 6 + ((s * 20) % 18), 2.5, 0, 7); cx.fill(); cx.globalAlpha = 1; }
        }
        if (J) J.rows.forEach(function (q, n) {
          var ok = q.est === "ok", xx, yy;
          if (q.lg.kind === "rua") { xx = 285; yy = oy + n * (ch + 6) + 18; } else { xx = ox + (n - 6) * (cw + 6) + cw / 2; yy = oy + 6 * (ch + 6) + 14; }
          cx.fillStyle = ok ? (q.v > 0 ? "#E74C3C" : "#27AE60") : "#566573"; cx.beginPath(); cx.arc(xx, yy, 10, 0, 7); cx.fill();
          if (ok && q.v > 0) { cx.globalAlpha = 0.3 + 0.3 * Math.sin(s * 8); cx.beginPath(); cx.arc(xx, yy, 15, 0, 7); cx.fill(); cx.globalAlpha = 1; }
          cx.fillStyle = "#FFF"; cx.font = "bold 9px Segoe UI"; cx.fillText(ok ? nfmt(q.v) : ICONE[q.est], xx, yy + 3);
        });
        cx.fillStyle = "#F7DC6F"; cx.font = "11px Segoe UI"; cx.fillText("📏 LIMITE " + E.gab.lim + " m³ · 🚨 casa acima acende", W / 2, H - 8);
        return;
      }
      // a cidade: 5 x 4 azulejos
      var tw = 56, th = 46, gx = 8, ox2 = 14, oy2 = 18;
      cx.fillStyle = "#1A5276"; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = "#85929E"; cx.lineWidth = 6;
      for (var r2 = 0; r2 <= 4; r2++) { cx.beginPath(); cx.moveTo(ox2 - 4, oy2 + r2 * (th + gx) - gx / 2); cx.lineTo(ox2 + 5 * (tw + gx) - 4, oy2 + r2 * (th + gx) - gx / 2); cx.stroke(); }
      for (var c2 = 0; c2 <= 5; c2++) { cx.beginPath(); cx.moveTo(ox2 + c2 * (tw + gx) - gx / 2, oy2 - 4); cx.lineTo(ox2 + c2 * (tw + gx) - gx / 2, oy2 + 4 * (th + gx) - 4); cx.stroke(); }
      // água correndo nos canos
      cx.fillStyle = "#7FDBFF";
      for (var d = 0; d < 26; d++) { var pp = ((s * 0.25 + d / 26) % 1), lx = ox2 - 4 + pp * 5 * (tw + gx), ly = oy2 + ((d % 3) + 1) * (th + gx) - gx / 2; cx.beginPath(); cx.arc(lx, ly, 1.8, 0, 7); cx.fill(); }
      function tile(j, i, fill, l1, l2, borda) {
        var xx = ox2 + i * (tw + gx), yy = oy2 + j * (th + gx); cx.fillStyle = fill; cx.fillRect(xx, yy, tw, th);
        if (borda) { cx.strokeStyle = borda; cx.lineWidth = 3; cx.strokeRect(xx + 1.5, yy + 1.5, tw - 3, th - 3); }
        cx.fillStyle = "#17202A"; cx.font = "bold 8px Segoe UI"; cx.fillText(l1, xx + tw / 2, yy + 14); cx.font = "bold 11px Segoe UI"; cx.fillText(l2, xx + tw / 2, yy + 32); return [xx + tw / 2, yy + th / 2];
      }
      for (var lj = 0; lj < 2; lj++) { var xw = ox2 + 4 * (tw + gx), yw = oy2 + lj * (th + gx); cx.fillStyle = "#2E86C1"; cx.fillRect(xw - gx / 2, yw - gx / 2, tw + gx, th + gx); cx.strokeStyle = "rgba(255,255,255,.4)"; cx.lineWidth = 1; for (var wv = 0; wv < 3; wv++) { cx.beginPath(); for (var wx = 0; wx < tw; wx += 4) cx.lineTo(xw + wx, yw + 12 + wv * 12 + Math.sin(s * 2 + wx / 6 + wv) * 2); cx.stroke(); } }
      cx.fillStyle = "#FFF"; cx.font = "10px Segoe UI"; cx.fillText("🌊 LAGO", ox2 + 4 * (tw + gx) + tw / 2, oy2 + 30);
      if (st.bonus != null) { cx.font = "16px Segoe UI Emoji"; cx.fillText("🏝️", ox2 + 4 * (tw + gx) + tw / 2, oy2 + (th + gx) + 28); }
      M.C.res.forEach(function (p) { tile(p[0], p[1], "#D6DBDF", "🛢️", "RESERV."); });
      M.C.dec.forEach(function (p, i) { var xy = tile(p[0], p[1], "#D5F5E3", M.C.decor[i][0], ""); cx.fillStyle = "#1E8449"; cx.font = "bold 8px Segoe UI"; cx.fillText(M.C.decor[i][1], xy[0], xy[1] + 10); });
      var vals = J ? J.rows.filter(function (q) { return q.est === "ok" && typeof q.v === "number"; }).map(function (q) { return q.v; }) : [];
      var centro = {}, pior = null, verdade = null;
      (J ? J.rows : M.lugares(k).map(function (lg) { return { lg: lg, est: "vazio" }; })).forEach(function (q) {
        var fill = J ? corLugar(q, vals) : "#566573", bd = null;
        if (k === 6 && J && q.est === "ok" && J.P.pint[q.lg.placa]) { fill = Math.sin(s * 8) > 0 ? "#E74C3C" : "#F5B7B1"; }
        if (q.est !== "ok" && q.est !== "vazio") bd = "#F7DC6F";
        var lbl = q.lg.nome.length > 9 ? q.lg.nome.slice(0, 9) : q.lg.nome;
        centro[q.lg.nome] = tile(q.lg.j, q.lg.i, fill, (k === 3 ? KIND[q.lg.kind][0] + " " : "") + lbl, q.est === "ok" ? nfmt(Math.round(q.v * 10) / 10) : ICONE[q.est] || "", bd);
        if (q.est === "ok" && typeof q.v === "number" && (pior == null || q.v > pior.v)) pior = q;
        if (typeof q.e === "number" && (verdade == null || q.e > verdade.e)) verdade = q;
      });
      // o caminhão-pipa do Encanador vai até o pior bairro do SEU mapa (camadas de calor)
      if ((k === 2 || k === 5) && J && J.P.ok && pior) {
        var alvo = centro[pior.lg.nome]; if (!truck) truck = { x: 0, y: H - 14 };
        truck.x += (alvo[0] - truck.x) * 0.04; truck.y += (alvo[1] + 14 - truck.y) * 0.04;
        cx.font = "18px Segoe UI Emoji"; cx.fillText("🚚", truck.x, truck.y);
        if (verdade && verdade.lg.nome !== pior.lg.nome) { cx.fillStyle = "#F7DC6F"; cx.font = "10px Segoe UI"; cx.fillText("o caminhão foi ao " + pior.lg.nome + "… mas o vazamento é em " + verdade.lg.nome, W / 2, H - 6); }
        else { cx.fillStyle = "#ABEBC6"; cx.font = "10px Segoe UI"; cx.fillText("🚚 Encanador a caminho do " + pior.lg.nome, W / 2, H - 6); }
      } else if (k === 7) { cx.fillStyle = "#F5CBA7"; cx.font = "10px Segoe UI"; cx.fillText("🏜️ laranja = falta água (média abaixo do LIMITE)", W / 2, H - 6); }
      if (k === 2 && J) { var tot = E.L.reduce(function (a, r) { return a + r.v; }, 0), noMapa = J.rows.reduce(function (a, q) { return a + (q.est === "ok" ? q.v : 0); }, 0); cx.fillStyle = "#D6EAF8"; cx.font = "9px Segoe UI"; cx.fillText("prancheta: " + nfmt(tot) + " m³ · no mapa: " + nfmt(noMapa) + " m³", W / 2, 11); }
      if (fase === "ronda" && leit - leitDesde < 2) { cx.fillStyle = "rgba(0,0,0,.5)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#F7DC6F"; cx.font = "bold 14px Segoe UI"; cx.fillText("📜 ofício " + ronda + " chegando…", W / 2, H / 2); }
    }
    PALCO.vigia(async function () { if (!vivo(minha) || !document.body.contains(cv)) return; desenha(performance.now()); }, 50);
  }

  // ============================================================ SEGREDO · A ILHA DO LAGO
  async function bonus() {
    var minha = nova(), Ly = LY[2], il = Ly.ilha;
    R.innerHTML = PALCO.topo("A ILHA <span>DO LAGO</span>") + '<div class="caixa entra" style="border-left:6px solid #148F77"><div class="ma-balao en">Encanador: "Somei a prancheta inteira e somei o seu mapa. Não bate. Tem água saindo para um lugar que não está no mapa… Será que alguém puxa água do lago?"</div>' +
      '<ol class="passos"><li>Na camada 2, compare a soma da prancheta (' + LEIT + ') com a soma dos 12 bairros. A diferença é água de alguém.</li><li>Descubra o bairro que não tem placa (um CLASSIFICAR(ÚNICO(…)) numa célula livre, ou um filtro na coluna BAIRRO).</li>' +
      "<li>No lago da camada 2: escreva o nome dele na placa " + il.placa + " e o SOMASE no lote " + il.lote + ".</li><li>O PALCO confere e manda leituras novas: a ilha tem que acompanhar.</li></ol>" +
      '<div class="msg" id="bm">Procurando…</div><div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btI">📍 O LAGO</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa; document.getElementById("btI").onclick = function () { irPara(2, il.placa); };
    try { await garante(); } catch (e) { return; }
    var boas = 0, trocou = false, escrevendo = 0;
    PALCO.vigia(async function () {
      if (st.bonus != null) return;
      var marca = escrevendo, L = await Excel.run(async function (ctx) { var r = ctx.workbook.worksheets.getItem(ABA).getRange(il.placa + ":" + il.lote); r.load("values,formulas"); await ctx.sync(); return { V: r.values, F: r.formulas }; });
      if (!vivo(minha) || marca !== escrevendo) return;
      var el = document.getElementById("bm"), nome = up(L.V[0][0]), v = L.V[1][0], f = L.F[1][0], E = E_(2), e = soma(filtra(E.L, { b: ILHA }));
      if (nome !== ILHA) { boas = 0; if (el) el.textContent = nome && nome !== "🏝️ ?" ? "🏝️ \"" + nome + "\" não aparece na prancheta. Procure de novo." : "🏝️ A placa da ilha ainda está vazia."; return; }
      if (!eForm(f) || !/SUMIF\(/i.test(f)) { boas = 0; if (el) el.textContent = "🏝️ Achou o nome! Agora o lote: SOMASE com a placa da ilha."; return; }
      if (!igual(v, e)) { boas = 0; if (el) el.textContent = "🏝️ A ilha mostra " + nfmt(v) + " m³, mas a prancheta diz outra coisa. A prancheta inteira está na fórmula (até a linha " + FRAME.L[1] + ")?"; return; }
      boas++; if (el) el.textContent = "🏝️ A ilha apareceu no mapa: " + nfmt(v) + " m³ puxados do lago" + (trocou ? "… e acompanhou as leituras novas!" : ". Chegam leituras novas…"); tom(1047, 0.5, 0.05, "sine");
      if (boas >= 2 && !trocou) { trocou = true; boas = 0; escrevendo++; st.evL.push("add"); salva(); await escrevePr("L"); escrevendo++; }
      else if (boas >= 2 && trocou) { st.bonus = BONUS; salva(); PALCO.som("fim"); if (el) el.textContent = "🏝️ O Segredo do encontro é seu: o mapa estava incompleto e só a conta mostrou. +" + BONUS + " pontos."; }
    }, 1200);
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DA RONDA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "💧") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>CAMADAS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Cartógrafo das Águas." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: qual critério parecia certo e contava errado?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "mapa", modo: "link", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
