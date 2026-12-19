// PALCO EXCEL · Encontro 08 · DESAFIO A ORQUESTRA DE UMA PLANILHA SÓ (versão pelo link)
// Arquétipo: PERFORMANCE AO VIVO. A aba PARTITURA E08 é a partitura: cada linha é a pauta de um músico, cada coluna
// (D:S) é um compasso. O aluno escreve a regra do músico (comparações, SE, "", SE dentro de SE, $, VERDADEIRO = 1)
// e o PALCO toca a partitura em loop, sem parar. O conserto vale na volta seguinte. Não existe célula de resposta:
// número = toca nessa força · "" = pausa · 0 = nota morta · VERDADEIRO/FALSO = luz da estante (fase 1).
// A prova é o show: a Maestrina vira a página (peça nova), o andamento sobe e a Fiscal troca o LIMITE.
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
var NC = 16, C0 = 4; // compassos em D:S
function colJ(j) { return colL(C0 + j); }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function eErro(v) { return typeof v === "string" && /^#/.test(v) && v.length > 2; }
function eForm(f) { return typeof f === "string" && f.charAt(0) === "="; }

// ---------------------------------------------------------------- o mundo
var ABA = "PARTITURA E08";
var NAIPE = { c: ["🎻", "#2E86C1"], m: ["🎷", "#1E8449"], b: ["🎺", "#D4AC0D"], p: ["🥁", "#A04000"], t: ["🎹", "#7D3C98"], v: ["🎤", "#C0392B"], g: ["🎸", "#B9770E"] };
var INSTR = [["Violino", "c"], ["Viola", "c"], ["Violoncelo", "c"], ["Contrabaixo", "c"], ["Flauta", "m"], ["Oboé", "m"], ["Clarinete", "m"], ["Fagote", "m"], ["Saxofone", "m"],
  ["Trompete", "b"], ["Trombone", "b"], ["Trompa", "b"], ["Tuba", "b"], ["Tímpano", "p"], ["Caixa", "p"], ["Pratos", "p"], ["Piano", "t"], ["Harpa", "t"], ["Soprano", "v"], ["Tenor", "v"], ["Violão", "g"]];
var NEG = { ">": "<=", ">=": "<", "<": ">=", "<=": ">", "=": "<>", "<>": "=" };
var PECAS = 4, BPM = [80, 100, 120, 140];
var CAMPOS = { c: "comp", d: "din", p: "plat" };

function cmp(a, op, b) { switch (op) { case ">": return a > b; case ">=": return a >= b; case "<": return a < b; case "<=": return a <= b; case "=": return a === b; default: return a !== b; } }
function E(k, a) { return { k: k, a: a }; } // expressão do que o músico toca
var PAUSA = E("pausa");
function ev(e, D) { var d = D.d; switch (e.k) { case "pausa": return ""; case "n": return e.a; case "d": return d; case "dpa": return d + e.a; case "dma": return d - e.a; case "d2": return d * 2; case "dm": return d / 2; case "dc": return 10 - d; case "L": return D.L; } }
function campoV(c, D) { return c.campo === "c" ? D.c : c.campo === "d" ? D.d : c.campo === "p" ? D.p : D.em; }
function testa(c, D) { return cmp(campoV(c, D), c.op, c.t === "L" ? D.L : c.t); }
function esp(r, D) {
  if (r.kind === "luz") { var x = testa(r.c, D); return r.inv ? !x : x; }
  if (r.kind === "se") return testa(r.c, D) ? ev(r.s, D) : ev(r.n, D);
  if (r.kind === "se2") return testa(r.c, D) ? ev(r.v1, D) : testa(r.c2, D) ? ev(r.v2, D) : ev(r.v3, D);
  if (r.kind === "seg") return D.em < r.k ? 5 : "";
  return r.f(D);
}
// ---- textos dos bilhetes
function exTxt(e) { return { n: String(e.a), d: "a dinâmica", dpa: "a dinâmica + " + e.a, dma: "a dinâmica − " + e.a, d2: "o dobro da dinâmica", dm: "a metade da dinâmica", dc: "10 − a dinâmica", L: "o LIMITE" }[e.k]; }
function tocaTxt(e) { return e.k === "pausa" ? "pausa" : "toca " + exTxt(e); }
function condTxt(c) {
  if (c.campo === "c") return { ">": "depois do compasso " + c.t, ">=": "a partir do compasso " + c.t, "<": "antes do compasso " + c.t, "<=": "até o compasso " + c.t, "=": "só no compasso " + c.t, "<>": "em todo compasso, menos no " + c.t }[c.op];
  if (c.t === "L") return { ">": "quando a dinâmica passar do LIMITE", ">=": "quando a dinâmica chegar ao LIMITE (ou passar)", "<": "quando a dinâmica ficar abaixo do LIMITE", "<=": "quando a dinâmica for até o LIMITE" }[c.op];
  var n = c.campo === "d" ? "a dinâmica" : c.campo === "p" ? "a plateia" : "os músicos em cena";
  return { ">": "quando " + n + " passar de " + c.t, ">=": "quando " + n + " for " + c.t + " ou mais", "<": "quando " + n + " ficar abaixo de " + c.t, "<=": "quando " + n + " for até " + c.t, "=": "quando " + n + " for exatamente " + c.t, "<>": "quando " + n + " for diferente de " + c.t }[c.op];
}
function curto(c) { return { ">": "acima de " + c.t, ">=": c.t + " ou mais", "<": "abaixo de " + c.t, "<=": "até " + c.t }[c.op]; }
function tc(e) { return e.k === "pausa" ? "cala" : "toca " + exTxt(e); }
function bilhete(r) {
  if (r.kind === "luz") return (r.inv ? "Luz APAGADA " : "Luz acesa ") + condTxt(r.c) + (r.inv ? "; acesa no resto." : "; apagada no resto.");
  if (r.kind === "se") return r.s.k === "pausa" ? "Cala " + condTxt(r.c) + "; senão, " + tocaTxt(r.n) + "." : cap(condTxt(r.c)) + ", " + tocaTxt(r.s) + "; senão, " + tocaTxt(r.n) + ".";
  if (r.kind === "se2") return "Plateia " + curto(r.c) + ": " + tc(r.v1) + " · " + curto(r.c2) + ": " + tc(r.v2) + " · senão: " + tc(r.v3) + ".";
  if (r.kind === "seg") return "Toca 5 quando menos de " + r.k + " músicos estiverem EM CENA; senão, pausa.";
  return r.txt;
}
// ---- fórmulas de referência (como o Office.js devolve: inglês, vírgula)
function fE(e, col, Ly) { var d = col + Ly.din; return { pausa: '""', n: String(e.a), d: d, dpa: d + "+" + e.a, dma: d + "-" + e.a, d2: d + "*2", dm: d + "/2", dc: "10-" + d, L: "$C$" + Ly.lim }[e.k]; }
function fC(c, col, Ly, inv) { var ref = c.campo === "e" ? col + Ly.med[0] : col + Ly[CAMPOS[c.campo]]; return ref + (inv ? NEG[c.op] : c.op) + (c.t === "L" ? "$C$" + Ly.lim : c.t); }
function solF(r, col, Ly) {
  if (r.kind === "luz") return "=" + fC(r.c, col, Ly, r.inv);
  if (r.kind === "se") return "=IF(" + fC(r.c, col, Ly) + "," + fE(r.s, col, Ly) + "," + fE(r.n, col, Ly) + ")";
  if (r.kind === "se2") return "=IF(" + fC(r.c, col, Ly) + "," + fE(r.v1, col, Ly) + ",IF(" + fC(r.c2, col, Ly) + "," + fE(r.v2, col, Ly) + "," + fE(r.v3, col, Ly) + "))";
  if (r.kind === "seg") return "=IF(" + col + Ly.med[0] + "<" + r.k + ",5,\"\")";
  return r.sol(col, Ly);
}
function ptBR(f) { return String(f).replace(/IF\(/g, "SE(").replace(/COUNT\(/g, "CONT.NÚM(").replace(/,/g, ";"); }

// ---------------------------------------------------------------- as 7 fases
var FASES = [null,
  { nome: "AS LUZES DE ENTRADA", ic: "💡", cor: "#F1C40F", regra: "Uma comparação acende a luz da estante (VERDADEIRO = de pé)." },
  { nome: "TOCA OU CALA", ic: "🔇", cor: "#2E86C1", regra: "SE escolhe entre tocar (número) e pausar (\"\")." },
  { nome: "NA MÃO DA MAESTRINA", ic: "🎼", cor: "#1E8449", regra: "O se-sim e o se-não podem ser contas com a dinâmica." },
  { nome: "PIANO, MEZZO, FORTE", ic: "📶", cor: "#AF601A", regra: "SE dentro de SE separa três faixas da PLATEIA." },
  { nome: "O LIMITE DA FISCAL", ic: "📏", cor: "#C0392B", regra: "O limite mora numa célula travada com $." },
  { nome: "A MESA DE SOM", ic: "🎚️", cor: "#6C3483", regra: "Comparação vira 0 ou 1, e a soma conta quem toca." },
  { nome: "O CONCERTO", ic: "🎆", cor: "#17202A", regra: "Agora o bilhete diz quando CALAR: SE(teste;\"\";nota). Junta tudo." }];
var OPS = [">", ">=", "<", "<=", "=", "<>"];

function regrasFase(k, g) {
  var mus = [], orq = [], med = [], seg = null;
  function C(campo, op, t) { return { campo: campo, op: op, t: t }; }
  function tC() { return g.ent(3, 14); } function tD() { return g.ent(2, 8); }
  if (k === 1) {
    var ops = g.emb(OPS.slice()).concat(g.emb(OPS.slice())).slice(0, 10);
    ops.forEach(function (op, i) { var c = i % 2 === 0 ? C("c", op, tC()) : C("d", op, tD()); mus.push({ kind: "luz", c: c }); });
    mus[0] = { kind: "luz", c: C("c", ">=", 5), exemplo: true };
  } else if (k === 2) {
    for (var i = 0; i < 10; i++) { var op = OPS[i % 6]; mus.push({ kind: "se", c: i % 3 === 0 ? C("c", op, tC()) : C("d", op, tD()), s: E("n", g.ent(3, 10)), n: PAUSA }); }
  } else if (k === 3) {
    var T = [function () { return { c: C("d", ">", g.ent(3, 6)), s: E("dma", 2), n: E("dpa", 2) }; }, function () { return { c: C("d", ">=", g.ent(3, 7)), s: E("d"), n: E("dpa", g.ent(1, 3)) }; },
      function () { return { c: C("d", "<", g.ent(3, 6)), s: E("d2"), n: E("d") }; }, function () { return { c: C("d", "<=", g.ent(3, 6)), s: E("dc"), n: E("dm") }; },
      function () { return { c: C("c", ">=", tC()), s: E("d"), n: PAUSA }; }, function () { return { c: C("c", "<", tC()), s: E("dpa", 1), n: E("d") }; },
      function () { return { c: C("d", "=", g.ent(3, 7)), s: E("n", 10), n: E("d") }; }, function () { return { c: C("d", "<>", g.ent(3, 7)), s: E("d"), n: PAUSA }; },
      function () { return { c: C("c", ">", tC()), s: E("dm"), n: E("dpa", 3) }; }, function () { return { c: C("d", ">", g.ent(4, 7)), s: E("n", 10), n: E("dm") }; }];
    g.emb(T.slice()).forEach(function (f) { var x = f(); x.kind = "se"; mus.push(x); });
  } else if (k === 4) {
    var th = g.emb([g.ent(20, 35), g.ent(45, 58), g.ent(68, 82)]).sort(function (a, b) { return a - b; });
    for (var q = 0; q < 8; q++) {
      var asc = q % 2 === 1, op = (q >> 1) % 2 ? (asc ? "<=" : ">=") : (asc ? "<" : ">"), pr = g.ent(0, 2), a = th[pr === 2 ? 1 : 0], b = th[pr === 0 ? 1 : 2];
      var vs = g.emb([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3).sort(function (x, y) { return y - x; });
      if (asc) mus.push({ kind: "se2", c: C("p", op, a), v1: E("n", vs[2]), c2: C("p", op, b), v2: E("n", vs[1]), v3: E("n", vs[0]) });
      else mus.push({ kind: "se2", c: C("p", op, b), v1: E("n", vs[0]), c2: C("p", op, a), v2: E("n", vs[1]), v3: E("n", vs[2]) });
    }
    g.emb(mus);
  } else if (k === 5) {
    var L5 = [{ c: C("d", "<=", "L"), s: E("d"), n: PAUSA }, { c: C("d", ">", "L"), s: E("L"), n: E("d") }, { c: C("d", "<", "L"), s: E("dpa", 1), n: PAUSA }, { c: C("d", ">=", "L"), s: E("L"), n: PAUSA }];
    g.emb(L5.concat(L5).map(function (x) { return { kind: "se", c: x.c, s: x.s, n: x.n }; })).forEach(function (x) { mus.push(x); });
  } else if (k === 6) {
    for (var o = 0; o < 6; o++) orq.push({ kind: "se", c: C("d", g.um([">", ">=", "<", "<="]), g.ent(3, 8)), s: E("n", g.ent(4, 10)), n: PAUSA, nome: ["Violino", "Viola", "Violoncelo", "Trompete", "Trombone", "Tuba"][o] });
    med = medidores6(g);
  } else {
    mus.push({ kind: "luz", inv: true, c: C("c", g.um([">", ">=", "<", "<="]), tC()) });
    mus.push({ kind: "luz", inv: true, c: C("d", g.um([">", "<", "=", "<>"]), tD()) });
    var th7 = [g.ent(25, 45), g.ent(60, 80)], resto = [
      { kind: "se", c: C("c", g.um(OPS), tC()), s: PAUSA, n: E("n", g.ent(3, 10)) }, { kind: "se", c: C("d", g.um([">", ">=", "<", "<="]), tD()), s: PAUSA, n: E("n", g.ent(3, 10)) },
      { kind: "se", c: C("d", g.um(["=", "<>"]), tD()), s: PAUSA, n: E("n", g.ent(3, 10)) }, { kind: "se", c: C("c", g.um([">", "<"]), tC()), s: PAUSA, n: E("n", g.ent(3, 10)) },
      { kind: "se", c: C("d", ">", g.ent(5, 8)), s: PAUSA, n: E("dpa", g.ent(1, 2)) }, { kind: "se", c: C("d", "<", g.ent(3, 5)), s: PAUSA, n: E("d") },
      { kind: "se2", c: C("p", ">", th7[1]), v1: PAUSA, c2: C("p", ">", th7[0]), v2: E("n", g.ent(6, 8)), v3: E("n", g.ent(2, 4)) },
      { kind: "se2", c: C("p", "<", th7[0]), v1: PAUSA, c2: C("p", "<", th7[1]), v2: E("n", g.ent(3, 5)), v3: E("n", g.ent(7, 9)) },
      { kind: "se", c: C("d", ">", "L"), s: PAUSA, n: E("d") }, { kind: "se", c: C("d", "<", "L"), s: PAUSA, n: E("L") }];
    g.emb(resto).forEach(function (x) { mus.push(x); });
    med = [{ kind: "med", nome: "EM CENA", ic: "👥", txt: "Quantos músicos tocam (as duas luzes não contam: pausa não conta).", f: function (D) { return D.em; },
      sol: function (col, Ly) { return "=COUNT(" + col + Ly.mus[2] + ":" + col + Ly.mus[11] + ")"; } }];
    seg = { kind: "seg", k: 0, nome: "Triângulo", nai: "p", ic: "🔺" };
  }
  return { mus: mus, orq: orq, med: med, seg: seg };
}
function medidores6(g) {
  var M = [], ka = g.ent(3, 5), kf = g.ent(6, 8);
  function cnt(D, a, b) { var s = 0; for (var i = a; i <= b; i++) if (D.o[i] !== "") s++; return s; }
  function t3(col, Ly, a) { return "(" + col + Ly.orq[a] + "<>\"\")+(" + col + Ly.orq[a + 1] + "<>\"\")+(" + col + Ly.orq[a + 2] + "<>\"\")"; }
  M.push({ nome: "CORDAS", ic: "🎻", txt: "Quantas cordas tocam (Violino, Viola, Violoncelo).", f: function (D) { return cnt(D, 0, 2); }, sol: function (col, Ly) { return "=" + t3(col, Ly, 0); } });
  M.push({ nome: "METAIS", ic: "🎺", txt: "Quantos metais tocam (Trompete, Trombone, Tuba).", f: function (D) { return cnt(D, 3, 5); }, sol: function (col, Ly) { return "=" + t3(col, Ly, 3); } });
  M.push({ nome: "EM CENA", ic: "👥", txt: "Quantos dos 6 tocam (CORDAS + METAIS).", f: function (D) { return cnt(D, 0, 5); }, sol: function (col, Ly) { return "=" + col + Ly.med[0] + "+" + col + Ly.med[1]; } });
  var pool = [
    { nome: "HOLOFOTES", ic: "🔦", txt: "2 holofotes por corda em cena + 1 por metal.", f: function (D) { return 2 * D.m[0] + D.m[1]; }, sol: function (col, Ly) { return "=" + col + Ly.med[0] + "*2+" + col + Ly.med[1]; } },
    { nome: "SILÊNCIO", ic: "🤫", txt: "1 quando ninguém toca; senão, 0. (VERDADEIRO × 1)", f: function (D) { return D.m[2] === 0 ? 1 : 0; }, sol: function (col, Ly) { return "=(" + col + Ly.med[2] + "=0)*1"; } },
    { nome: "SOLO", ic: "🌟", txt: "1 quando só UM músico toca; senão, 0.", f: function (D) { return D.m[2] === 1 ? 1 : 0; }, sol: function (col, Ly) { return "=(" + col + Ly.med[2] + "=1)*1"; } },
    { nome: "DUETO", ic: "💞", txt: "1 quando o Violino e o Trompete tocam juntos (multiplique os dois testes).", f: function (D) { return D.o[0] !== "" && D.o[3] !== "" ? 1 : 0; }, sol: function (col, Ly) { return "=(" + col + Ly.orq[0] + "<>\"\")*(" + col + Ly.orq[3] + "<>\"\")"; } },
    { nome: "DUELO", ic: "⚔️", txt: "1 quando há mais cordas que metais em cena; senão, 0.", f: function (D) { return D.m[0] > D.m[1] ? 1 : 0; }, sol: function (col, Ly) { return "=(" + col + Ly.med[0] + ">" + col + Ly.med[1] + ")*1"; } },
    { nome: "FORTÍSSIMO", ic: "💥", txt: "1 ponto se a dinâmica for " + kf + " ou mais, + 1 se os 3 metais tocam.", f: function (D) { return (D.d >= kf ? 1 : 0) + (D.m[1] === 3 ? 1 : 0); }, sol: function (col, Ly) { return "=(" + col + Ly.din + ">=" + kf + ")*1+(" + col + Ly.med[1] + "=3)*1"; } }];
  var pick = g.emb(pool.slice()).slice(0, 4);
  pick.push({ nome: "APLAUSO", ic: "👏", txt: "Palmas: 2 se " + ka + " ou mais estão EM CENA, + 1 se a dinâmica for 10.", f: function (D) { return (D.m[2] >= ka ? 2 : 0) + (D.d === 10 ? 1 : 0); }, sol: function (col, Ly) { return "=(" + col + Ly.med[2] + ">=" + ka + ")*2+(" + col + Ly.din + "=10)*1"; } });
  var out = M.concat(pick).map(function (x) { x.kind = "med"; return x; }); out.ka = ka; return out;
}
// dados da regente (compassos, dinâmica, plateia, limite) de cada peça
function pecaDados(k, g, n, R) {
  var lo = k === 3 ? 1 : (k === 5 || k === 7) ? 1 : 0, hi = k === 3 ? 9 : 10, din = [];
  for (var v = lo; v <= hi; v++) din.push(v);
  while (din.length < NC) din.push(g.ent(lo, hi));
  din = g.emb(din.slice(0, NC));
  var ths = [];
  R.mus.concat(R.orq).forEach(function (r) { [r.c, r.c2].forEach(function (c) { if (c && c.campo === "p") ths.push(c.t); }); });
  if (R.aplP) ths.push(R.aplP);
  var plat = [];
  ths.forEach(function (t) { [t, t + 1, t - 1].forEach(function (x) { if (plat.indexOf(x) < 0 && plat.length < 12) plat.push(x); }); });
  while (plat.length < NC) plat.push(g.ent(0, 100));
  plat = g.emb(plat);
  var s = n === 0 ? 1 : g.um([3, 5, 9, 13, 17]);
  return { comp: serie(NC, function (j) { return s + j; }), din: din, plat: plat, L: (k === 5 || k === 7) ? limite(g, n, R) : null, bpm: BPM[n] };
}
function limite(g, n, R) { if (n === 0) return (R.L0 = g.ent(4, 6)); var v; do { v = g.ent(3, 8); } while (v === R.L0); return v; }
// o que cada coluna vale de verdade (inclui a orquestra da fase 6 e os medidores)
function dados(F, p) {
  return serie(NC, function (j) {
    var D = { c: p.comp[j], d: p.din[j], p: p.plat[j], L: p.L, o: [], m: [] };
    D.o = F.orq.map(function (r) { return esp(r, D); });
    if (F.k === 7) { D.em = 0; for (var i = 2; i < 12; i++) if (esp(F.mus[i], D) !== "") D.em++; }
    F.med.forEach(function (r) { D.m.push(esp(r, D)); });
    return D;
  });
}
function mundo(U) {
  var M = { U: U, F: [null] }, b = 6;
  for (var k = 1; k <= 7; k++) {
    var g = Sorte("ORQUESTRA|" + U + "|" + k), F, ok = false, tent = 0;
    while (!ok && tent++ < 200) {
      F = regrasFase(k, g); F.k = k;
      if (k === 7) {
        F.aplK = g.ent(4, 6); F.aplP = g.ent(50, 75);
        F.med.push({ kind: "med", nome: "APLAUSO", ic: "👏", txt: "Palmas: 2 se " + F.aplK + " ou mais estão EM CENA, + 1 se a plateia for " + F.aplP + " ou mais.",
          f: (function (K, P) { return function (D) { return (D.em >= K ? 2 : 0) + (D.p >= P ? 1 : 0); }; })(F.aplK, F.aplP),
          sol: (function (K, P) { return function (col, Ly) { return "=(" + col + Ly.med[0] + ">=" + K + ")*2+(" + col + Ly.plat + ">=" + P + ")*1"; }; })(F.aplK, F.aplP) });
      }
      F.pecas = serie(PECAS, function (n) { return pecaDados(k, g, n, F); });
      ok = valida(F, g);
    }
    // nomes dos músicos
    var nomes = g.emb(INSTR.slice());
    F.mus.forEach(function (r, i) { var x = nomes[i % nomes.length]; r.nome = x[0]; r.nai = x[1]; });
    F.orq.forEach(function (r, i) { r.nai = i < 3 ? "c" : "b"; });
    F.mus.concat(F.orq).forEach(function (r) { r.ic = NAIPE[r.nai][0]; });
    F.mus.concat(F.orq, F.med, F.seg ? [F.seg] : []).forEach(function (r) { if (r.kind !== "med") r.txt = bilhete(r); });
    // layout
    var Ly = { b: b, comp: b + 1, din: b + 2, plat: b + 3, lim: b + 4, mus: [], orq: [], med: [] }, r0 = b + 5;
    F.mus.forEach(function (x, i) { Ly.mus.push(r0 + i); });
    F.orq.forEach(function (x, i) { Ly.orq.push(r0 + i); });
    var depois = r0 + F.mus.length + F.orq.length;
    if (F.seg) { Ly.seg = depois; depois++; }
    if (F.med.length) { Ly.medT = depois; F.med.forEach(function (x, i) { Ly.med.push(depois + 1 + i); }); depois += 1 + F.med.length; }
    Ly.fim = depois - 1; F.Ly = Ly; b = depois + 2;
    M.F.push(F);
  }
  return M;
}
function valida(F, g) {
  var D0 = dados(F, F.pecas[0]);
  // na peça de ensaio todo músico toca e cala (ou acende e apaga)
  var var0 = F.mus.every(function (r) { var vs = D0.map(function (D) { return String(esp(r, D)); }); return vs.some(function (x) { return x !== vs[0]; }); });
  if (!var0) return false;
  for (var n = 0; n < PECAS; n++) {
    var Ds = dados(F, F.pecas[n]);
    if (F.k === 6) { var em = Ds.map(function (D) { return D.m[2]; }); if (em.indexOf(0) < 0 && n === 0) return false; if (Math.max.apply(null, em) - Math.min.apply(null, em) < 2) return false; if (Ds.every(function (D) { return D.d !== 10; })) return false; }
    if (F.k === 7) { var e7 = Ds.map(function (D) { return D.em; }); if (Math.max.apply(null, e7) - Math.min.apply(null, e7) < 2) return false; }
  }
  function toca(f) { return F.pecas.some(function (p) { return dados(F, p).some(f); }); }
  if (F.k === 6 && !toca(function (D) { return D.m[2] === F.med.ka; })) return false;
  if (F.k === 7 && !toca(function (D) { return D.em === F.aplK; })) return false;
  if (F.k === 7) { // o Triângulo: k que separa em todas as peças
    var cands = [3, 4, 5, 6, 7].filter(function (k) { return F.pecas.every(function (p) { var e = dados(F, p).map(function (D) { return D.em; }); return e.some(function (x) { return x < k; }) && e.some(function (x) { return x >= k; }); }); });
    if (!cands.length) return false; F.seg.k = g.um(cands);
  }
  return true;
}

// ---------------------------------------------------------------- o juiz (lê a pauta como o PALCO toca)
var PIOR = ["presa", "erro", "confuso", "morta", "fora", "vazia", "ok"];
function codigo(e, v, f, med) {
  if (!eForm(f)) return (v === "" || v == null) ? "vazia" : "presa";
  if (eErro(v)) return "erro";
  if (typeof e === "boolean") return v === e ? "ok" : typeof v === "boolean" ? "fora" : "confuso";
  if (e === "") return v === "" ? "ok" : v === 0 ? "morta" : typeof v === "number" ? "fora" : "confuso";
  if (typeof v === "number") return Math.abs(v - e) < 1e-9 ? "ok" : (v === 0 && !med) ? "morta" : "fora";
  return v === "" ? "fora" : "confuso";
}
function nv(v) { return v === "" ? "pausa" : v === true ? "luz acesa" : v === false ? "luz apagada" : typeof v === "number" ? (Math.round(v * 100) / 100).toLocaleString("pt-BR") : '"' + v + '"'; }
function porque(r, cod, v, e, D) {
  var onde = "compasso " + D.c + " (dinâmica " + D.d + (r.kind === "se2" || (r.c && r.c.campo === "p") || r.nome === "APLAUSO" ? ", plateia " + D.p : "") + (D.L != null ? ", LIMITE " + D.L : "") + "): ";
  if (cod === "presa") return "nota presa: número digitado não acompanha a Maestrina. Escreva a regra.";
  if (cod === "vazia") return "faltam compassos: espalhe a regra de D até S.";
  if (cod === "erro") return onde + "a fórmula quebrou (" + v + ").";
  if (cod === "morta") return onde + "0 é nota morta. Pausa é \"\" (aspas sem nada).";
  if (cod === "confuso" && typeof e === "boolean") return onde + "a luz recebeu " + nv(v) + ": a luz só entende VERDADEIRO ou FALSO, e a comparação sozinha já dá isso (sem SE).";
  if (cod === "confuso") return onde + (typeof v === "boolean" ? "o músico recebeu " + (v ? "VERDADEIRO" : "FALSO") + " e não sabe o que tocar" + (r.kind === "med" ? " (× 1 vira número)" : " (falta o se-sim ou o se-não?)") : "o músico leu a palavra " + nv(v) + ". Pausa é \"\".");
  if (r.kind === "luz") return onde + nv(v) + ", o bilhete pedia " + nv(e) + ".";
  if (r.kind === "med") return onde + "o medidor marcou " + nv(v) + ", o certo era " + nv(e) + ".";
  if (v === "") return onde + "ficou em pausa, o bilhete pedia " + nv(e) + ".";
  if (e === "") return onde + "tocou " + nv(v) + " fora do tempo: o bilhete pedia pausa.";
  return onde + "tocou " + nv(v) + ", o bilhete pedia " + nv(e) + ".";
}
// V e F: matrizes lidas de A{b}:S{fim}; devolve o estado de cada linha conferida
function julgaLinha(r, row, V, F, Ds, b) {
  var vv = V[row - b] || [], ff = F[row - b] || [], cods = [], vs = [], es = [], pior = 6, j0 = -1, tudoVazio = true;
  for (var j = 0; j < NC; j++) {
    var v = vv[3 + j], f = ff[3 + j], e = esp(r, Ds[j]); if (v == null) v = "";
    var c = codigo(e, v, f, r.kind === "med"); cods.push(c); vs.push(v); es.push(e);
    if (c !== "vazia") tudoVazio = false;
    var p = PIOR.indexOf(c); if (p < pior) { pior = p; j0 = j; }
  }
  var est = tudoVazio ? "vazia" : PIOR[pior];
  return { r: r, est: est, cods: cods, v: vs, e: es, j: j0, porque: est === "ok" ? "" : porque(r, est, vs[j0], es[j0], Ds[j0]) };
}
function julga(F, n, V, Fm) {
  var Ds = dados(F, F.pecas[n]), Ly = F.Ly, rows = [];
  F.mus.forEach(function (r, i) { rows.push(julgaLinha(r, Ly.mus[i], V, Fm, Ds, Ly.b)); });
  rows.forEach(function (x, i) { var e = x.r, usaL = (e.c && e.c.t === "L") || [e.s, e.n].some(function (y) { return y && y.k === "L"; }), ff = Fm[Ly.mus[i] - Ly.b] || [];
    if (x.est !== "ok" && usaL && ff.some(function (f) { f = String(f).toUpperCase(); return eForm(f) && new RegExp("[A-Z]\\$?" + Ly.lim + "(?![0-9])").test(f) && f.indexOf("$C$" + Ly.lim) < 0 && f.indexOf("$C" + Ly.lim) < 0; }))
      x.porque = "o LIMITE andou junto com a fórmula: trave C" + Ly.lim + " com $ (tecla F4) → $C$" + Ly.lim + "."; });
  F.med.forEach(function (r, i) { rows.push(julgaLinha(r, Ly.med[i], V, Fm, Ds, Ly.b)); });
  var okC = 0, tot = 0; rows.forEach(function (x) { x.cods.forEach(function (c) { tot++; if (c === "ok") okC++; }); });
  return { rows: rows, ok: rows.every(function (x) { return x.est === "ok"; }), okC: okC, tot: tot, Ds: Ds };
}
function solucaoFase(F) { // linhas e fórmulas da solução (PULAR, testes, orquestra da fase 6)
  var out = [];
  function linha(r, row) { out.push({ row: row, f: serie(NC, function (j) { return solF(r, colJ(j), F.Ly); }) }); }
  F.mus.forEach(function (r, i) { linha(r, F.Ly.mus[i]); }); F.med.forEach(function (r, i) { linha(r, F.Ly.med[i]); });
  return out;
}
if (PALCO.teste) PALCO.teste.orquestra = { mundo: mundo, dados: dados, esp: esp, julga: julga, julgaLinha: julgaLinha, solF: solF, solucaoFase: solucaoFase, colJ: colJ, codigo: codigo, ptBR: ptBR, NC: NC };

// ---------------------------------------------------------------- pontos, falas, pistas
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "“A partir do 5” inclui o 5; “depois do 5” começa no 6. Qual operador inclui a fronteira? Leia o número do bilhete e teste de cabeça exatamente esse compasso. Na luz não precisa de SE: a comparação sozinha já dá VERDADEIRO ou FALSO.",
  "Pausa é texto vazio: duas aspas sem nada (\"\"). O 0 é uma nota com força zero: nota morta. E se o SE não tiver o se-não, o que o músico recebe quando a condição falha?",
  "Leia o bilhete em duas metades: o que toca quando a condição vale e o que toca quando não vale. As duas metades podem ser conta com a célula da DINÂMICA do mesmo compasso.",
  "Por qual faixa você começa? Se testar a mais fácil primeiro, quem chega à mais alta já para no primeiro SE. Três faixas precisam de quantos SE?",
  "Espalhe a regra e clique numa célula do compasso 9: para onde ela olha o LIMITE? O LIMITE é um só, na coluna C. O que impede o endereço de andar (F4)?",
  "Pausa é \"\", um texto. No Excel, texto é sempre diferente de 0 e fica “acima” de qualquer número: <>0 e >0 contam a pausa! Como perguntar “a célula não está vazia”? Uma comparação entre parênteses vira 1 ou 0 quando entra numa conta.",
  "Agora o bilhete começa por quando CALAR: a pausa vai no se-sim. A luz APAGADA é o contrário da comparação: qual é o oposto de >? E EM CENA: qual função conta só números (pausa e luz ficam de fora)?"];
var EXEMPLO = [null,
  ["Luz acesa a partir do compasso 5; apagada no resto.", function (Ly) { return "=D" + Ly.comp + ">=5"; }, "“A partir do 5” inclui o 5: >=. A comparação sozinha já é a luz. A Maestrina escreveu esta na primeira linha da fase."],
  ["Quando a dinâmica passar de 6, toca 8; senão, pausa.", function (Ly) { return "=SE(D" + Ly.din + ">6;8;\"\")"; }, "“Passar de 6” não inclui o 6: >. Pausa é \"\", nunca 0."],
  ["Quando a dinâmica ficar abaixo de 4, toca o dobro da dinâmica; senão, toca a dinâmica.", function (Ly) { return "=SE(D" + Ly.din + "<4;D" + Ly.din + "*2;D" + Ly.din + ")"; }, "Os dois lados do SE podem ser conta. A célula da dinâmica é do mesmo compasso (D, E, F… andam juntas)."],
  ["Plateia acima de 70: toca 9 · acima de 40: toca 6 · senão: toca 3.", function (Ly) { return "=SE(D" + Ly.plat + ">70;9;SE(D" + Ly.plat + ">40;6;3))"; }, "Comece pela faixa mais alta. O segundo SE só é lido quando o primeiro falha."],
  ["Quando a dinâmica passar do LIMITE, toca o LIMITE; senão, toca a dinâmica.", function (Ly) { return "=SE(D" + Ly.din + ">$C$" + Ly.lim + ";$C$" + Ly.lim + ";D" + Ly.din + ")"; }, "O LIMITE é um só, na coluna C: com $ ele não anda quando você espalha para a direita."],
  ["CORDAS: quantas cordas tocam.", function (Ly) { return "=(D" + Ly.orq[0] + "<>\"\")+(D" + Ly.orq[1] + "<>\"\")+(D" + Ly.orq[2] + "<>\"\")"; }, "Cada comparação vira 1 ou 0 na soma. <>\"\" pergunta “não está em pausa”."],
  ["Cala quando a dinâmica passar de 7; senão, toca 5.", function (Ly) { return "=SE(D" + Ly.din + ">7;\"\";5)"; }, "O bilhete começa pelo silêncio: a pausa vai no se-sim."]];

// ---------------------------------------------------------------- som (Web Audio)
// Todo som passa por MESTRE (o potenciômetro, 0% a 700%) e depois por um compressor-limitador que segura os
// picos perto de 0 dB: acima de 100% o volume sobe de verdade sem estourar a caixa de som do laboratório.
// Em 100% o som fica praticamente como sempre foi (o limitador quase não age).
var AU = null, SOM = true, VOL = 100, VOL_MAX = 700, MESTRE = null;
function au() {
  try {
    if (!AU) {
      AU = new (window.AudioContext || window.webkitAudioContext)();
      try {
        var lim = AU.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 3; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.15;
        var m = AU.createGain(); m.gain.value = VOL / 100; m.connect(lim); lim.connect(AU.destination); MESTRE = m;
      } catch (e2) { MESTRE = null; }
    }
    if (AU.state === "suspended") AU.resume();
  } catch (e) {}
  return AU;
}
function saida(a) { return MESTRE || a.destination; }
function ajustaVol(v) {
  VOL = Math.max(0, Math.min(VOL_MAX, Math.round(+v || 0))); SOM = VOL > 0;
  if (AU && MESTRE) { try { MESTRE.gain.setTargetAtTime(VOL / 100, AU.currentTime, 0.03); } catch (e) { MESTRE.gain.value = VOL / 100; } }
  return VOL;
}
function tom(f, dur, vol, tipo, atraso) {
  if (!SOM) return; var a = au(); if (!a) return;
  var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (atraso || 0);
  o.type = tipo || "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(saida(a)); o.start(t); o.stop(t + dur + 0.05);
}
function ruido(dur, vol, passa) {
  if (!SOM) return; var a = au(); if (!a) return;
  var b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  var s = a.createBufferSource(), g = a.createGain(), fl = a.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = passa || 1800; s.buffer = b; g.gain.value = vol;
  s.connect(fl); fl.connect(g); g.connect(saida(a)); s.start();
}
var ACORDES = [[261.63, 329.63, 392, 523.25], [220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [196, 246.94, 293.66, 392]];
var TIMBRE = { c: ["triangle", 1], m: ["sine", 2], b: ["sawtooth", 0.5], t: ["triangle", 1], v: ["sine", 1], g: ["triangle", 0.5], p: ["sine", 0.5] };

// ---------------------------------------------------------------- tela
var CSS = ".oq-cv{width:100%;max-width:340px;display:block;margin:4px auto;border-radius:12px;background:#0E1A2B}" +
  ".oq-lista{font-size:12px;max-height:230px;overflow:auto;margin-top:6px}.oq-lista div{display:flex;gap:6px;padding:3px 0;border-bottom:1px dashed rgba(255,255,255,.1);align-items:flex-start}" +
  ".oq-lista b{min-width:92px;font-weight:600}.oq-lista span{flex:1}.oq-lista small{display:block;color:#F5B7B1;font-size:11px}" +
  ".oq-balao{position:relative;background:#FDF2E9;color:#1B1B1B;border-radius:12px;padding:9px 12px;font-size:13px;font-weight:600;margin:8px 0 4px 36px;min-height:36px}" +
  ".oq-balao:before{content:'🎼';position:absolute;left:-34px;top:2px;font-size:25px}.oq-balao.tb:before{content:'🎺'}.oq-balao.fi:before{content:'📏'}.oq-balao.ts:before{content:'🎚️'}" +
  ".oq-ctl{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:6px 0}.oq-ctl button{padding:5px 8px;font-size:12px;min-width:0}" +
  ".oq-info{text-align:center;font:700 13px Consolas,monospace;color:#F7DC6F}.oq-pecas{display:flex;gap:3px;margin:5px 0}.oq-pecas i{flex:1;height:8px;border-radius:3px;background:#2E4A6B}" +
  ".oq-vol{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:3px 6px;border-radius:8px;background:var(--azul,#2A313A);color:#fff;cursor:ns-resize;user-select:none;touch-action:none;font:800 12px 'Segoe UI',Arial,sans-serif;outline:none}" +
  ".oq-vol:focus-visible{box-shadow:0 0 0 2px #F7DC6F}.oq-vol b{min-width:52px;text-align:left;font-variant-numeric:tabular-nums}" +
  ".oq-knob{position:relative;width:30px;height:30px;border-radius:50%;flex:none}.oq-knob:after{content:'';position:absolute;inset:4px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#5D6D7E,#1C2833);box-shadow:0 1px 3px rgba(0,0,0,.6)}" +
  ".oq-ponteiro{position:absolute;left:50%;top:50%;width:2px;height:10px;margin:-10px 0 0 -1px;background:#F7DC6F;border-radius:1px;transform-origin:50% 100%;z-index:1}" +
  ".oq-pecas i.f{background:#2E9E5B}.oq-pecas i.a{background:#F1C40F;animation:pisca 1s infinite}.oq-ex{font:600 13px Consolas,monospace;background:#0B1D33;color:#AED6F1;padding:8px;border-radius:8px;margin:6px 0;white-space:pre-wrap}";
var ICONE = { ok: "✅", fora: "🔴", morta: "⚪", confuso: "❓", presa: "🟣", erro: "⚫", vazia: "⬜" };
var FRASE_TB = ["Entrei fora do tempo? Ninguém me avisou!", "Ops… acho que pulei um compasso.", "A plateia olhou feio pra mim.", "Era pra eu calar ali? Ninguém disse!"];
function injetaCSS() { if (!document.getElementById("orq8css")) { var s = document.createElement("style"); s.id = "orq8css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

// ---------------------------------------------------------------- potenciômetro de volume (0% a 700%)
// Arrastar para cima/direita aumenta (cerca de 4% por pixel), rodinha do mouse e setas mudam de 25 em 25,
// perto de 100% ele "trava" como um potenciômetro de verdade. Um clique sem arrastar cala ou volta ao volume
// anterior; duplo clique volta a 100%. Cada mudança chama aoMudar(volume) para guardar a escolha.
function corVol(v) { return v === 0 ? "#7F8C8D" : v <= 100 ? "#2E9E5B" : v <= 300 ? "#F1C40F" : "#E67E22"; }
function desenhaVol(el, v) {
  var k = el.querySelector(".oq-knob"), p = el.querySelector(".oq-ponteiro"), t = el.querySelector("b"), ang = v / VOL_MAX * 270;
  if (k) k.style.background = "conic-gradient(from 225deg," + corVol(v) + " 0deg " + ang + "deg,#3B4552 " + ang + "deg 270deg,transparent 270deg)";
  if (p) p.style.transform = "rotate(" + (ang - 135) + "deg)";
  if (t) t.textContent = (v === 0 ? "🔇 " : "🔊 ") + v + "%";
  el.setAttribute("aria-valuenow", v); el.setAttribute("aria-valuetext", v + "%");
}
function trava(v) { return Math.abs(v - 100) <= 8 ? 100 : Math.round(v / 5) * 5; }
function montaPot(el, inicial, aoMudar) {
  var v = inicial, antes = inicial > 0 ? inicial : 100, arr = null;
  function poe(n, fim) { n = Math.max(0, Math.min(VOL_MAX, Math.round(n))); if (n > 0) antes = n; v = n; desenhaVol(el, v); aoMudar(v, !!fim); }
  desenhaVol(el, v);
  el.addEventListener("pointerdown", function (e) { arr = { x: e.clientX, y: e.clientY, v: v, mexeu: false }; try { el.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); el.focus(); });
  el.addEventListener("pointermove", function (e) {
    if (!arr) return; var d = (arr.y - e.clientY) + (e.clientX - arr.x);
    if (!arr.mexeu && Math.abs(d) < 3) return; arr.mexeu = true; poe(trava(arr.v + d * 4));
  });
  function solta(e) { if (!arr) return; var a = arr; arr = null; try { el.releasePointerCapture(e.pointerId); } catch (x) {} if (a.mexeu) poe(v, true); else poe(v > 0 ? 0 : antes, true); }
  el.addEventListener("pointerup", solta); el.addEventListener("pointercancel", solta);
  el.addEventListener("dblclick", function (e) { e.preventDefault(); poe(100, true); });
  el.addEventListener("wheel", function (e) { e.preventDefault(); poe(trava(v + (e.deltaY < 0 ? 25 : -25)), true); }, { passive: false });
  el.addEventListener("keydown", function (e) {
    var m = { ArrowUp: 25, ArrowRight: 25, ArrowDown: -25, ArrowLeft: -25, PageUp: 100, PageDown: -100 }[e.key];
    if (m) { e.preventDefault(); poe(v + m, true); }
    else if (e.key === "Home") { e.preventDefault(); poe(0, true); }
    else if (e.key === "End") { e.preventDefault(); poe(VOL_MAX, true); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); poe(v > 0 ? 0 : antes, true); }
  });
  return { valor: function () { return v; } };
}

return function orquestra(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_orq8_" + U, M = mundo(U);
  var st = { inicio: 0, fase: {}, bonus: null, montada: false, som: true };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (typeof st.vol !== "number") st.vol = st.som === false ? 0 : 100;
  ajustaVol(st.vol); st.som = SOM;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function potenciometro(el) {
    if (!el) return;
    montaPot(el, VOL, function (v, fim) { ajustaVol(v); st.vol = VOL; st.som = SOM; if (SOM) au(); if (fim) salva(); });
  }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, peca: 0, limpas: 0, ok: 0, tot: 0, meia: false }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu) return 0; var p = Math.round(VALOR[k] * Math.max(0.5, x.tot ? x.ok / x.tot : 1)); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }

  // ============================================================ EXCEL
  async function existe() { return Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); return !v.isNullObject; }); }
  async function leBloco(F, ate) {
    return Excel.run(async function (ctx) { var r = ctx.workbook.worksheets.getItem(ABA).getRange("A" + F.Ly.b + ":S" + (ate || F.Ly.fim)); r.load("values,formulas"); await ctx.sync(); return { V: r.values, F: r.formulas }; });
  }
  async function escrevePeca(k, n) {
    var F = M.F[k], p = F.pecas[n], Ly = F.Ly;
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      ws.getRange("D" + Ly.comp + ":S" + Ly.comp).values = [p.comp]; ws.getRange("D" + Ly.din + ":S" + Ly.din).values = [p.din]; ws.getRange("D" + Ly.plat + ":S" + Ly.plat).values = [p.plat];
      if (p.L != null) ws.getRange("C" + Ly.lim).values = [[p.L]];
      await ctx.sync();
    });
  }
  async function escreveSol(k) {
    var F = M.F[k];
    await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA); solucaoFase(F).forEach(function (x) { ws.getRange("D" + x.row + ":S" + x.row).formulas = [x.f]; }); await ctx.sync(); });
  }
  async function irPara(k, sel) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(sel || ("D" + M.F[k].Ly.mus.concat(M.F[k].Ly.med)[0])).select(); } await ctx.sync(); }).catch(function () {}); }

  async function monta() {
    await PALCO.aba(ABA);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      function g(a) { return ws.getRange(a); }
      function pinta(a, fill, cor, b, tam) { var r = g(a); if (fill) r.format.fill.color = fill; if (cor) r.format.font.color = cor; if (b) r.format.font.bold = true; if (tam) r.format.font.size = tam; return r; }
      function txt(a, t) { g(a).values = [[t]]; }
      function borda(a, lado, cor, peso) { var x = g(a).format.borders.getItem(lado); x.style = "Continuous"; x.color = cor; if (peso) x.weight = peso; }
      function cf(a, f, fill, cor) { try { var x = g(a).conditionalFormats.add(Excel.ConditionalFormatType.custom); x.custom.rule.formula = f; if (fill) x.custom.format.fill.color = fill; if (cor) x.custom.format.font.color = cor; } catch (e) {} }
      function escala(a) { try { var x = g(a).conditionalFormats.add(Excel.ConditionalFormatType.colorScale); x.colorScale.criteria = { minimum: { formula: "1", type: "Number", color: "#FEF5D4" }, maximum: { formula: "10", type: "Number", color: "#E67E22" } }; } catch (e) {} }
      ws.showGridlines = false; try { ws.tabColor = "#6B3FA0"; } catch (e) {}
      var fim = M.F[7].Ly.fim;
      g("A:A").format.columnWidth = 8; g("B:B").format.columnWidth = 104; g("C:C").format.columnWidth = 230; g("D:S").format.columnWidth = 30;
      g("A1:S" + fim).format.font.name = "Segoe UI"; g("A1:S" + fim).format.font.size = 10; g("A1:S" + fim).format.verticalAlignment = "Center";
      pinta("A1:S4", "#14102A", "#F4ECF7");
      txt("B1", "🎼 A ORQUESTRA DE UMA PLANILHA SÓ · PARTITURA · Coreto da Praça das Acácias"); pinta("B1", null, "#F7DC6F", true, 15); g("1:1").format.rowHeight = 26;
      txt("B2", "👤 " + U + " · domingo, concerto ao vivo · a Maestrina está na estrada e você rege pela planilha"); pinta("B2", null, "#BB8FCE"); g("B2").format.font.italic = true;
      txt("B3", "número = toca nessa força (1 a 10) · \"\" = pausa · 0 = nota morta · VERDADEIRO = luz acesa (fase 1) · número digitado = nota presa");
      txt("B4", "✍️ Escreva a regra do músico em D e espalhe até S (selecione D:S, digite e Ctrl+Enter · ou Ctrl+R). A música não para: conserte tocando."); pinta("B3:B4", null, "#D7BDE2", false, 9);
      for (var k = 1; k <= 7; k++) {
        var F = M.F[k], Ly = F.Ly, cor = FASES[k].cor, p = F.pecas[st.fase[k] ? st.fase[k].peca || 0 : 0];
        var t = pinta("B" + Ly.b + ":S" + Ly.b, cor, k === 1 ? "#1B1B1B" : "#FFFFFF", true, 11); g(Ly.b + ":" + Ly.b).format.rowHeight = 22;
        txt("B" + Ly.b, FASES[k].ic + " FASE " + k + " · " + FASES[k].nome + " — " + FASES[k].regra);
        [["comp", "COMPASSO"], ["din", "DINÂMICA (0 a 10)"], ["plat", "PLATEIA (barulho 0 a 100)"]].forEach(function (x) { txt("B" + Ly[x[0]], x[1]); });
        txt("C" + Ly.comp, "linhas da Maestrina (o PALCO troca a cada peça)"); pinta("C" + Ly.comp, null, "#7F8C8D"); g("C" + Ly.comp).format.font.italic = true;
        pinta("B" + Ly.comp + ":S" + Ly.comp, "#1B2631", "#F7DC6F", true); pinta("B" + Ly.din + ":S" + Ly.din, "#EAF2F8", "#1B4F72", true); pinta("B" + Ly.plat + ":S" + Ly.plat, "#FDEDEC", "#78281F", true);
        g("D" + Ly.comp + ":S" + Ly.comp).values = [p.comp]; g("D" + Ly.din + ":S" + Ly.din).values = [p.din]; g("D" + Ly.plat + ":S" + Ly.plat).values = [p.plat];
        if (p.L != null) { txt("B" + Ly.lim, "📏 LIMITE DA FISCAL"); txt("C" + Ly.lim, p.L); pinta("B" + Ly.lim + ":C" + Ly.lim, "#FCF3CF", "#7D6608", true, 12); g("C" + Ly.lim).format.horizontalAlignment = "Center"; }
        var linhas = Ly.mus.concat(Ly.orq), regras = F.mus.concat(F.orq);
        regras.forEach(function (r, i) {
          var row = linhas[i]; txt("B" + row, r.ic + " " + r.nome); txt("C" + row, r.txt); g(row + ":" + row).format.rowHeight = 28;
          pinta("B" + row, "#F4ECF7", NAIPE[r.nai][1], true); g("C" + row).format.wrapText = true; g("C" + row).format.font.size = 9;
        });
        if (F.orq.length) { Ly.orq.forEach(function (row, i) { g("D" + row + ":S" + row).formulas = [serie(NC, function (j) { return solF(F.orq[i], colJ(j), Ly); })]; }); pinta("C" + Ly.orq[0] + ":C" + Ly.orq[5], "#EBDEF0", "#5B2C6F"); }
        if (k === 1) { g("D" + Ly.mus[0] + ":S" + Ly.mus[0]).formulas = [serie(NC, function (j) { return solF(F.mus[0], colJ(j), Ly); })]; txt("C" + Ly.mus[0], F.mus[0].txt + "  ✍️ exemplo da Maestrina"); }
        if (linhas.length) {
          var area = "D" + linhas[0] + ":S" + linhas[linhas.length - 1];
          escala(area); cf(area, "=AND(ISNUMBER(D" + linhas[0] + "),D" + linhas[0] + "=0)", "#D5D8DC", "#7F8C8D");
          cf(area, "=D" + linhas[0] + "=TRUE", "#F9E79F", "#7D6608"); cf(area, "=AND(ISLOGICAL(D" + linhas[0] + "),D" + linhas[0] + "=FALSE)", "#2C3E50", "#85929E");
          cf(area, "=AND(ISTEXT(D" + linhas[0] + "),D" + linhas[0] + "<>\"\")", "#D2B4DE", "#4A235A");
        }
        if (F.seg) { var sr = Ly.seg; txt("B" + sr, F.seg.ic + " " + F.seg.nome); txt("C" + sr, F.seg.txt); pinta("B" + sr, "#F4ECF7", "#A04000", true); g("C" + sr).format.font.size = 9; g(sr + ":" + sr).rowHidden = true; }
        if (F.med.length) {
          txt("B" + Ly.medT, "🎚️ MESA DE SOM"); pinta("B" + Ly.medT + ":S" + Ly.medT, "#4A235A", "#F5EEF8", true);
          F.med.forEach(function (r, i) { var row = Ly.med[i]; txt("B" + row, r.ic + " " + r.nome); txt("C" + row, r.txt); pinta("B" + row, "#EBDEF0", "#4A235A", true); g("C" + row).format.wrapText = true; g("C" + row).format.font.size = 9; g(row + ":" + row).format.rowHeight = 26; });
          var am = "D" + Ly.med[0] + ":S" + Ly.med[Ly.med.length - 1]; cf(am, "=AND(ISNUMBER(D" + Ly.med[0] + "),D" + Ly.med[0] + ">0)", "#D6EAF8", "#1B4F72");
        }
        var todo = "D" + Ly.comp + ":S" + Ly.fim; g(todo).format.horizontalAlignment = "Center"; g(todo).format.font.size = 9;
        for (var q = 0; q < NC; q += 4) borda(colJ(q) + Ly.comp + ":" + colJ(q) + Ly.fim, "EdgeLeft", "#6B3FA0", "Medium");
        borda("S" + Ly.comp + ":S" + Ly.fim, "EdgeRight", "#6B3FA0", "Medium");
        try { var iv = g("D" + Ly.comp + ":S" + Ly.fim).format.borders.getItem("InsideVertical"); iv.style = "Continuous"; iv.color = "#D7BDE2"; } catch (e) {}
      }
      try { ws.freezePanes.freezeAt(g("A1:C4")); } catch (e) { try { ws.freezePanes.freezeRows(4); } catch (e2) {} }
      ws.activate(); g("D" + M.F[1].Ly.mus[1]).select();
      await ctx.sync();
    });
    for (var k = 1; k <= 7; k++) if (feita(k)) await escreveSol(k); // conserva o que já passou
    st.montada = true; salva();
  }
  async function garante() { if (!st.montada || !(await existe())) await monta(); }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("A ORQUESTRA <span>DE UMA PLANILHA SÓ</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🎼 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Coreto da Praça das Acácias · domingo, 17h</div><div class="oq-balao" id="maq"></div>' +
        '<ol class="passos"><li>A aba PARTITURA E08 é a partitura: cada linha é um músico, cada coluna de D a S é um compasso.</li>' +
        "<li>Você escreve a regra do bilhete de cada músico e o PALCO toca a partitura sem parar. Regra errada = músico fora do tempo (você vê e ouve).</li>" +
        "<li>Número = toca nessa força · \"\" = pausa · 0 = nota morta · número digitado = nota presa (não acompanha a troca de peça).</li>" +
        "<li>Ensaio limpo duas voltas → a plateia chega: a Maestrina vira a página, o andamento sobe e a Fiscal troca o LIMITE. A fase termina no BIS limpo; o aplausômetro dá os pontos.</li>" +
        "<li>7 fases. Pista −10. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. 🎧 Use fone.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.tot ? " · aplausômetro " + Math.round(100 * x.ok / x.tot) + "%" : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #A04000"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🔺" : "🔒") + '</div><div class="tx"><b>SEGREDO · O MÚSICO DA ÚLTIMA FILEIRA</b><small>vale ' + BONUS + ' pts · depois da fase 7 · "alguém só toca no silêncio"</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "★") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) bonus(); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Maestrina: \"Fiquei presa na estrada e o concerto começa agora. Deixei um bilhete para cada músico. Escreva as regras na partitura: eles tocam exatamente o que estiver lá, no compasso em que estiver.\"", i = 0; (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 16); })(); }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ BRIEFING (exemplo resolvido)
  function briefing(k) {
    nova(); var F = M.F[k], Ly = F.Ly, ex = EXEMPLO[k], x = F_(k);
    var quem = k === 5 ? "fi" : k === 6 ? "ts" : "";
    var fala = { 1: "Antes da música, as luzes. Cada estante tem uma lâmpada: acesa, o músico fica de pé pronto para entrar.", 2: "Agora eles tocam. Cada músico toca ou fica em silêncio, compasso a compasso.", 3: "Hoje eu rejo com as mãos: a força de cada um segue a minha DINÂMICA.", 4: "O barulho da plateia muda tudo: três faixas, três forças.", 5: "Fiscal: \"Barulho tem limite. O número está na célula C" + Ly.lim + " e eu mudo quando quiser.\"", 6: "Técnico de Som: \"A orquestra já toca sozinha. Eu preciso dos medidores: quantos tocam, holofotes, palmas.\"", 7: "O concerto inteiro. Os bilhetes agora dizem quando CALAR." }[k];
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + FASES[k].cor + '"><div class="oq-balao ' + quem + '">' + esc(fala) + "</div>" +
      '<div class="tarefa">' + esc(FASES[k].regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido</div><div class="oq-ex">📜 ' + esc(ex[0]) + "\n✍️ " + esc(ex[1](Ly)) + "</div><div class=\"msg\">" + esc(ex[2]) + "</div>" +
      '<ol class="passos"><li>Linhas da fase ' + k + ": " + Ly.b + " a " + Ly.fim + " da aba " + ABA + ". " + (F.mus.length ? F.mus.length + " músicos" : "") + (F.med.length ? (F.mus.length ? " + " : "") + F.med.length + " medidores" : "") + ".</li>" +
      "<li>⌨️ Selecione D:S da linha, digite a regra e Ctrl+Enter (⚡ espalha de uma vez) · ou escreva em D e Ctrl+R com D:S selecionado.</li>" +
      "<li>A música toca enquanto você escreve. Ensaio limpo 2 voltas → peça nova → andamento sobe → BIS.</li></ol>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button>' + (feita(k) ? '<button class="sec" id="btR">↺ TOCAR DE NOVO</button>' : "") + '<button id="btT">🎼 IR AO CORETO</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); palco(k); };
    var br = document.getElementById("btR"); if (br) br.onclick = function () { au(); palco(k, true); };
  }

  // ============================================================ O CORETO (ao vivo)
  async function palco(k, deNovo) {
    var minha = nova(), F = M.F[k], Ly = F.Ly, x = F_(k);
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="msg">Afinando a orquestra…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a partitura: ' + esc(e.message) + "</div>"; return; }
    if (deNovo || x.venceu || x.pulou) { x.peca = 0; x.limpas = 0; }
    var replay = !!(deNovo || x.venceu || x.pulou);
    await escrevePeca(k, x.peca); await irPara(k);
    if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="pts"></div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<canvas class="oq-cv" id="cv" width="340" height="270"></canvas><div class="oq-info" id="inf"></div><div class="oq-pecas" id="pec"></div>' +
      '<div class="oq-balao" id="bal">Ensaio: a música já está tocando. Escreva as regras na partitura.</div>' +
      '<div class="oq-ctl"><div class="oq-vol" id="bSom" role="slider" tabindex="0" aria-label="Volume" aria-valuemin="0" aria-valuemax="' + VOL_MAX + '" title="Volume de 0% a ' + VOL_MAX + '%: arraste para cima ou gire a rodinha do mouse · clique cala ou volta · duplo clique volta a 100%"><i class="oq-knob" id="volKnob"><i class="oq-ponteiro" id="volPont"></i></i><b id="volTxt"></b></div><button class="sec" id="bIr">📍 PARTITURA</button><button class="sec" id="bP">💡 PISTA −' + PISTA + '</button><button class="sec" id="bPu">⏭️ PULAR</button><button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="oq-lista" id="lst"></div>';
    PALCO.ligaSair();
    var cv = document.getElementById("cv"), cx = cv.getContext("2d");
    var J = null, pos = 0, bpm = F.pecas[x.peca].bpm, ult = performance.now(), jAnt = -1, esperando = true, anuncio = false, flash = {}, fim = false, escrevendo = 0, sig = "", tbFala = 0;
    function fala(t, quem) { var b = document.getElementById("bal"); if (b) { b.className = "oq-balao " + (quem || ""); b.textContent = t; } }
    function info() {
      var el = document.getElementById("inf"); if (el) el.textContent = (x.peca === 0 ? "ENSAIO" : x.peca === PECAS - 1 ? "BIS" : "PEÇA " + (x.peca + 1)) + " · ♩ = " + bpm + (F.pecas[x.peca].L != null ? " · LIMITE " + F.pecas[x.peca].L : "") + (x.peca === 0 ? " · voltas limpas " + x.limpas + "/2" : "");
      var pc = document.getElementById("pec"); if (pc) pc.innerHTML = serie(PECAS, function (n) { return '<i class="' + (n < x.peca || fim ? "f" : n === x.peca ? "a" : "") + '"></i>'; }).join("");
      var pt = document.getElementById("pts"); if (pt) pt.textContent = "🎼 " + pontos() + " / " + TOTAL + (x.tot ? " · aplausômetro " + Math.round(100 * x.ok / x.tot) + "%" : "");
    }
    function lista() {
      if (!J) return; var s = J.rows.map(function (q) { return q.est + q.porque; }).join("|"); if (s === sig) return; sig = s;
      var el = document.getElementById("lst"); if (!el) return;
      el.innerHTML = J.rows.map(function (q) { return "<div><b>" + ICONE[q.est] + " " + esc(q.r.ic + " " + q.r.nome) + "</b><span>" + esc(q.r.txt) + (q.porque ? "<small>" + esc(q.porque) + "</small>" : "") + "</span></div>"; }).join("");
    }
    info();
    potenciometro(document.getElementById("bSom"));
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !replay) { x.dica = true; salva(); info(); } fala(PISTAS[k], "tb"); };
    document.getElementById("bPu").onclick = async function () {
      if (this.dataset.ok !== "1") { var bt = this; bt.dataset.ok = "1"; bt.textContent = "⏭️ CONFIRMA? (0 pt)"; setTimeout(function () { bt.dataset.ok = ""; bt.textContent = "⏭️ PULAR"; }, 3000); return; }
      fim = true; await escreveSol(k); if (!x.venceu) { x.pulou = true; } salva(); mapa();
    };
    // leitura da partitura (só julga leitura feita depois da última escrita do PALCO)
    PALCO.vigia(async function () {
      if (fim) return; var marca = escrevendo, L = await leBloco(F);
      if (!vivo(minha) || marca !== escrevendo) return;
      J = julga(F, x.peca, L.V, L.F); esperando = false; lista();
    }, 1000);
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    async function trocaPeca(n) {
      x.peca = n; x.limpas = 0; salva(); bpm = F.pecas[n].bpm; esperando = true; escrevendo++; J = null;
      await escrevePeca(k, n); escrevendo++; info();
    }
    function fimDaVolta() {
      if (!J || esperando || fim) return;
      if (x.peca > 0 && !replay) { x.ok += J.okC; x.tot += J.tot; }
      if (anuncio) { anuncio = false; trocaPeca(x.peca + 1); return; }
      if (J.ok) x.limpas++; else { x.limpas = 0; var ruim = J.rows.filter(function (q) { return q.est !== "ok" && q.est !== "vazia"; })[0]; if (ruim && Date.now() - tbFala > 9000) { tbFala = Date.now(); fala(ruim.r.ic + " " + ruim.r.nome + ": \"" + FRASE_TB[Math.floor(Math.random() * FRASE_TB.length)] + "\" (" + ruim.porque + ")", "tb"); } }
      if (J.ok) {
        if (x.peca === PECAS - 1) return vence();
        if (x.peca > 0 || x.limpas >= 2) {
          anuncio = true; var p2 = F.pecas[x.peca + 1];
          if (x.peca === 0) fala("🎟️ Ensaio limpo! A plateia chegou: na próxima volta a Maestrina vira a página (peça nova, ♩ = " + p2.bpm + ").");
          else if (x.peca === PECAS - 2) fala("👏 A plateia pede BIS! Na próxima volta: última peça, ♩ = " + p2.bpm + ". Tem que sair limpa.");
          else fala("⏩ Na próxima volta o andamento sobe para ♩ = " + p2.bpm + " e a peça muda.");
          if (p2.L != null && p2.L !== F.pecas[x.peca].L) fala("Fiscal: \"Na próxima volta o LIMITE passa a ser " + p2.L + ".\" (e a peça muda, ♩ = " + p2.bpm + ")", "fi");
        }
      }
      info(); salva();
    }
    function vence() {
      fim = true;
      if (!replay) { x.venceu = true; x.pulou = false; if (resta() <= 0) x.meia = true; }
      salva(); PALCO.som("fim"); info();
      fala("🎆 BIS limpo! A praça inteira aplaude. " + (replay ? "" : "Fase " + k + ": " + ptsF(k) + " pontos.") + " ");
      var b = document.getElementById("bal"); if (b) { var bt = document.createElement("button"); bt.textContent = k < 7 ? "▶ PRÓXIMA FASE" : "◄ MAPA"; bt.style.marginLeft = "8px"; bt.onclick = function () { if (k < 7) briefing(k + 1); else mapa(); }; b.appendChild(bt); }
      for (var i = 0; i < 30; i++) setTimeout(function () { ruido(0.25, 0.05, 2500); }, i * 60);
    }
    // som de um compasso
    function toca(j) {
      tom(j % 4 === 0 ? 1600 : 1200, 0.03, 0.03, "square");
      if (!J) return; var ac = ACORDES[Math.floor(j / 2) % 4], vivos = 0;
      if (k === 6) J.Ds[j].o.forEach(function (v, i) { if (typeof v === "number" && v > 0) { var tb = TIMBRE[i < 3 ? "c" : "b"]; tom(ac[i % 4] * tb[1], 60 / bpm * 0.9, Math.min(0.08, 0.012 + 0.006 * v), tb[0]); } });
      J.rows.forEach(function (q, i) {
        var v = q.v[j], cd = q.cods[j], r = q.r; if (r.kind === "med") return;
        var tb = TIMBRE[r.nai] || TIMBRE.c, f = ac[i % 4] * tb[1];
        if (cd !== "ok" && cd !== "vazia") flash[i] = 8;
        if (r.kind === "luz") { if (v === true) tom(f * 2, 0.25, 0.025, "sine"); return; }
        if (cd === "morta") { ruido(0.04, 0.12, 3000); return; }
        if (typeof v !== "number" || v <= 0) return;
        vivos++; var vol = Math.min(0.09, 0.012 + 0.007 * v);
        if (r.nai === "p") { tom(f / 2, 0.18, vol * 1.4, "sine"); ruido(0.06, vol * 0.6, 900); }
        else tom(cd === "ok" ? f : f * 1.0595, 60 / bpm * 0.9, cd === "ok" ? vol : vol * 1.3, cd === "ok" ? tb[0] : "sawtooth");
      });
      var ap = J.rows.filter(function (q) { return q.r.nome === "APLAUSO"; })[0];
      if (ap && typeof ap.v[j] === "number" && ap.v[j] > 0) ruido(0.3, 0.025 * ap.v[j], 2200);
    }
    // desenho
    function desenha(t) {
      var W = 340, H = 270; cx.clearRect(0, 0, W, H);
      var gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#0E1A2B"); gr.addColorStop(1, "#28385E"); cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
      var j = Math.floor(pos) % NC, fase = pos - Math.floor(pos);
      // telhado do coreto e luzinhas
      cx.fillStyle = "#7B241C"; cx.beginPath(); cx.moveTo(30, 46); cx.lineTo(170, 8); cx.lineTo(310, 46); cx.closePath(); cx.fill();
      for (var i = 0; i < 15; i++) { cx.fillStyle = (i + j) % 3 === 0 ? "#F9E79F" : "#F5B041"; cx.globalAlpha = 0.5 + 0.5 * ((i + j) % 2); cx.beginPath(); cx.arc(36 + i * 19, 50 + Math.sin(i) * 2, 2.5, 0, 7); cx.fill(); } cx.globalAlpha = 1;
      cx.fillStyle = "#5D4037"; cx.beginPath(); cx.ellipse(170, 200, 160, 34, 0, 0, 7); cx.fill();
      // músicos
      var rows = J ? J.rows.filter(function (q) { return q.r.kind !== "med"; }) : (F.mus.length ? F.mus : F.orq).map(function (r) { return { r: r, v: [], cods: [] }; });
      if (!J && F.orq.length === 0 && !rows.length) rows = [];
      var orqRows = k === 6 ? F.orq.map(function (r, i) { var D = J ? J.Ds[j] : null; return { r: r, v: D ? [D.o[i]] : [], cods: ["ok"], fix: true }; }) : [];
      var todos = k === 6 ? orqRows : rows, n = todos.length;
      todos.forEach(function (q, i) {
        var fil = i < Math.ceil(n / 2) ? 0 : 1, pos0 = fil ? i - Math.ceil(n / 2) : i, nf = fil ? n - Math.ceil(n / 2) : Math.ceil(n / 2);
        var xx = 40 + (nf > 1 ? pos0 * (260 / (nf - 1)) : 130), yy = fil ? 120 : 175;
        var v = q.fix ? q.v[0] : q.v[j], cd = q.fix ? "ok" : (q.cods[j] || "vazia"), est = q.fix ? "ok" : q.est, cor = NAIPE[q.r.nai][1];
        var toc = typeof v === "number" && v > 0 && cd !== "morta", rad = 11 + (toc ? Math.min(10, v) * 1.1 * (1 - fase * 0.25) : 0);
        if (q.r.kind === "luz") { cx.fillStyle = v === true ? "rgba(249,231,159,.9)" : "#34495E"; cx.beginPath(); cx.arc(xx, yy - 26, 6, 0, 7); cx.fill(); if (v === true) { cx.fillStyle = "rgba(249,231,159,.18)"; cx.beginPath(); cx.arc(xx, yy - 26, 16, 0, 7); cx.fill(); } }
        cx.globalAlpha = toc || (q.r.kind === "luz" && v === true) ? 1 : 0.45;
        cx.fillStyle = cd === "morta" ? "#95A5A6" : est === "presa" ? "#8E44AD" : est === "erro" ? "#000" : cor; cx.beginPath(); cx.arc(xx, yy - (toc ? 4 : 0), rad, 0, 7); cx.fill();
        cx.globalAlpha = 1;
        if ((flash[i] || 0) > 0) { cx.strokeStyle = "#E74C3C"; cx.lineWidth = 3; cx.beginPath(); cx.arc(xx, yy, rad + 5, 0, 7); cx.stroke(); }
        cx.font = (toc ? 18 : 14) + "px Segoe UI Emoji, sans-serif"; cx.textAlign = "center"; cx.fillText(q.r.ic, xx, yy + 5 - (toc ? 4 : 0));
        if (cd === "confuso") { cx.fillStyle = "#FFF"; cx.font = "bold 14px Segoe UI"; cx.fillText("?", xx + rad, yy - rad); }
        if (toc && !q.fix) { cx.fillStyle = "#FDFEFE"; cx.font = "9px Segoe UI"; cx.fillText(Math.round(v * 10) / 10, xx, yy + rad + 10); }
      });
      // medidores (fase 6 e 7)
      if (J && F.med.length) {
        var meds = J.rows.filter(function (q) { return q.r.kind === "med"; }), bw = Math.min(36, 300 / meds.length);
        meds.forEach(function (q, i) { var v = q.v[j], ok = q.cods[j] === "ok", xx = 20 + i * bw, h = typeof v === "number" ? Math.max(0, Math.min(1, v / 8)) * 34 : 0;
          cx.fillStyle = "#1B2631"; cx.fillRect(xx, 62, bw - 4, 36); cx.fillStyle = ok ? "#2ECC71" : "#E74C3C"; cx.fillRect(xx, 98 - h, bw - 4, h);
          cx.fillStyle = "#FDFEFE"; cx.font = "8px Segoe UI"; cx.textAlign = "center"; cx.fillText(q.r.ic + (typeof v === "number" ? v : "·"), xx + (bw - 4) / 2, 108); });
      }
      // LIMITE (decibelímetro)
      var p = F.pecas[x.peca];
      if (p.L != null && J) { var dn = J.Ds[j].d; cx.fillStyle = "#1B2631"; cx.fillRect(318, 60, 12, 110); cx.fillStyle = dn > p.L ? "#E74C3C" : "#2ECC71"; cx.fillRect(318, 170 - dn * 11, 12, dn * 11); cx.fillStyle = "#F7DC6F"; cx.fillRect(314, 170 - p.L * 11, 20, 2); cx.font = "8px Segoe UI"; cx.fillText("LIM", 324, 180); }
      // régua de compassos
      for (var q = 0; q < NC; q++) { cx.fillStyle = q === j ? "#F1C40F" : (J && J.rows.some(function (r) { return r.cods[q] && r.cods[q] !== "ok"; })) ? "#922B21" : "#2E4053"; cx.fillRect(10 + q * 20, 240, 18, 10); }
      cx.fillStyle = "#FDFEFE"; cx.font = "10px Consolas"; cx.textAlign = "left"; cx.fillText("compasso " + (J ? J.Ds[j].c : j + 1) + (J ? " · din " + J.Ds[j].d + " · plateia " + J.Ds[j].p : ""), 10, 264);
      var apl = J ? J.okC / Math.max(1, J.tot) : 0; cx.fillStyle = "#1B2631"; cx.fillRect(10, 222, 320, 10); cx.fillStyle = apl === 1 ? "#2ECC71" : apl > 0.7 ? "#F4D03F" : "#E74C3C"; cx.fillRect(10, 222, 320 * apl, 10);
      cx.fillStyle = "#FDFEFE"; cx.font = "8px Segoe UI"; cx.fillText("👏 aplausômetro", 12, 230);
      if (esperando) { cx.fillStyle = "rgba(0,0,0,.55)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#F7DC6F"; cx.font = "bold 15px Segoe UI"; cx.textAlign = "center"; cx.fillText("📄 a Maestrina vira a página…", 170, 135); }
    }
    PALCO.vigia(async function () {
      if (!vivo(minha) || !document.body.contains(cv)) return;
      var agora = performance.now(), dt = Math.min(0.25, (agora - ult) / 1000); ult = agora;
      if (!esperando && !fim) {
        pos += dt * bpm / 60;
        var j = Math.floor(pos) % NC;
        if (j !== jAnt) { if (pos >= NC) { pos -= NC; j = Math.floor(pos) % NC; fimDaVolta(); } jAnt = j; Object.keys(flash).forEach(function (i) { flash[i]--; }); if (!esperando) toca(j); }
      }
      desenha(agora);
    }, 40);
  }

  // ============================================================ SEGREDO
  async function bonus() {
    var minha = nova(), F = M.F[7], Ly = F.Ly, x7 = F_(7);
    R.innerHTML = PALCO.topo("O MÚSICO <span>DA ÚLTIMA FILEIRA</span>") + '<div class="caixa entra" style="border-left:6px solid #A04000"><div class="oq-balao ts">Técnico de Som: "Na fase 7 tem alguém que a Maestrina escondeu. Ele só aparece quando quase ninguém toca. Olhe bem a numeração das linhas…"</div>' +
      '<ol class="passos"><li>Ache a linha escondida na fase 7 (a numeração pula um número). Selecione as linhas de cima e de baixo · botão direito · Reexibir.</li><li>Leia o bilhete dele e escreva a regra de D a S. Ela olha a linha EM CENA da mesa de som.</li><li>O PALCO confere com a peça atual e depois vira a página: só regra viva acompanha.</li></ol>' +
      '<div class="msg" id="bm">Procurando o músico…</div><div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btI">📍 FASE 7</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa; document.getElementById("btI").onclick = function () { irPara(7, "B" + (Ly.seg - 1)); };
    try { await garante(); } catch (e) { return; }
    var n = x7.peca || 0, boas = 0, trocou = false, escrevendo = 0;
    PALCO.vigia(async function () {
      if (st.bonus != null) return;
      var marca = escrevendo, L = await leBloco(F); if (!vivo(minha) || marca !== escrevendo) return;
      var Ds = dados(F, F.pecas[n]), q = julgaLinha(F.seg, Ly.seg, L.V, L.F, Ds, Ly.b), el = document.getElementById("bm");
      if (q.est !== "ok") { boas = 0; if (el) el.textContent = ICONE[q.est] + " " + (q.porque || "Ainda em silêncio."); return; }
      boas++; if (el) el.textContent = "🔺 Ting! O Triângulo entrou certinho" + (trocou ? "… e acompanhou a peça nova!" : ". Agora a Maestrina vira a página…");
      tom(2093, 0.6, 0.06, "sine");
      if (boas >= 2 && !trocou) { trocou = true; boas = 0; n = (n + 1) % PECAS; escrevendo++; x7.peca = n; salva(); await escrevePeca(7, n); escrevendo++; }
      else if (boas >= 2 && trocou) { st.bonus = BONUS; salva(); PALCO.som("fim"); if (el) el.textContent = "🔺 O Segredo do encontro é seu: o músico que só toca no silêncio. +" + BONUS + " pontos."; }
    }, 1100);
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DO CONCERTO</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🎼") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Regente do Coreto." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Pense: qual músico mais entrou fora do tempo, e por quê?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "orquestra", modo: "link", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
