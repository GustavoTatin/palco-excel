// PALCO EXCEL · Encontro 07 · DESAFIO O RELÓGIO DA ESTAÇÃO (versão pelo link)
// Arquétipo: MECANISMO/TRANSMISSÃO (giro). O aluno monta as complicações do relógio centenário da Vila Neblina:
// cada peça é uma fórmula sobre o EIXO (segundos desde a meia-noite do dia 1). O PALCO gira o tempo e lê a máquina
// inteira: palhetas, ponteiros, sinos, catraca, corda, calendário, lua, telégrafo, pêndulo, carrossel e desfile.
// Não existe célula de resposta: cada peça é parte da máquina (normal = certa · vermelho = errada · roxo = número
// digitado · preto = erro · cinza = vazia) e a prova é o tempo passar pelos instantes críticos.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}

// ---------------------------------------------------------------- endereços e contas do Excel
var LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function colL(c) { var s = ""; while (c > 0) { var m = (c - 1) % 26; s = LETRAS[m] + s; c = Math.floor((c - 1) / 26); } return s; }
function A(r, c) { return colL(c) + r; }
function rc(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a).toUpperCase()); if (!m) return null; var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function mod(a, n) { return ((a % n) + n) % n; } // MOD do Excel: o resto tem o sinal do divisor
function arred(x, d) { var f = Math.pow(10, d || 0), y = Math.abs(x) * f, r = Math.floor(y + 0.5 + 1e-9); return (x < 0 ? -r : r) / f; } // ARRED: metade longe do zero
function num(x) { return typeof x === "number" && isFinite(x) ? x : NaN; }
function eForm(f) { var s = String(f == null ? "" : f); return s.charAt(0) === "=" && /[A-Za-z]/.test(s.slice(1)); } // =601 é número colado: a peça tem de olhar para alguma célula ou função
function eErro(v) { return typeof v === "string" && /^#(REF|VALUE|VALOR|DIV|N\/A|NAME|NOME|NUM|NULL|NULO|SPILL|DESPEJAR|CALC|BUSY|GETTING|CONNECT)/i.test(v); }
function T(d, h, m, s) { return (d - 1) * 86400 + h * 3600 + m * 60 + s; }
function hms(e) { var x = mod(Math.round(e), 86400); return [Math.floor(x / 3600), Math.floor(x / 60) % 60, x % 60].map(function (n) { return String(n).padStart(2, "0"); }).join(":"); }
function diaDe(e) { return Math.floor(e / 86400) + 1; }
function mediana(v) { var s = v.filter(function (x) { return typeof x === "number"; }).sort(function (a, b) { return a - b; }), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; }
function media(v) { var s = v.filter(function (x) { return typeof x === "number"; }); return s.length ? s.reduce(function (a, b) { return a + b; }, 0) / s.length : NaN; }

// ---------------------------------------------------------------- o mundo
var ABA = "CASA DAS MÁQUINAS";
var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
var DSEM = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];
var CIDADES = [["Lisboa", 3], ["Londres", 3], ["Paris", 4], ["Moscou", 6], ["Dubai", 7], ["Tóquio", 12], ["Sydney", 14], ["Auckland", 16], ["Kiritimati", 17],
  ["Nova York", -2], ["C. do México", -3], ["Los Angeles", -5], ["Honolulu", -7], ["Manaus", -1]];
var ESTACOES = ["Rio Grande da Serra", "Ribeirão Pires", "Mauá", "Santo André", "Prefeito Saladino", "Utinga", "São Caetano", "Ipiranga", "Mooca", "Brás", "Luz", "Jundiaí"];
var BONECOS = { 0: ["👴", "Mestre"], 1: ["🎺", "Trompetista"], 2: ["🥁", "Tamborileiro"], 3: ["🐓", "Galo"], 4: ["🦉", "Coruja"], 5: ["🤴", "Barão"], 6: ["👸", "Baronesa"],
  7: ["🧙", "Mago"], 8: ["🧚", "Fada"], 9: ["💂", "Guarda"], 10: ["🤡", "Palhaço"], 11: ["🚂", "Maquinista"], 12: ["🐻", "Urso"], 13: ["🦊", "Raposa"], 14: ["🎻", "Violinista"],
  15: ["🐴", "Cavalo"], 16: ["🐈", "Gato"], 17: ["🦜", "Papagaio"], 18: ["🐸", "Sapo"], 19: ["💃", "Bailarina"], 20: ["🎩", "Mágico"], 21: ["🐢", "Tartaruga"], 22: ["🐼", "Panda"],
  23: ["🦁", "Leão"], 24: ["🐘", "Elefante"], 25: ["👮", "Guarda-noturno"], 26: ["🎨", "Pintor"], 27: ["🦢", "Cisne"], 28: ["🐟", "Peixe"], 29: ["🌞", "Sol"], 30: ["🌛", "Lua"] };
var LUAS = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];
var CAIU = "LINHA CAÍDA", CONSERTO = "CONSERTO";

function corda(g) { var Q, CM, x; do { Q = g.ent(200, 500) / 10; CM = g.ent(6, 9); x = 7 * Q / CM; } while (x - Math.floor(x) < 0.05 || x - Math.floor(x) > 0.45); return [Q, CM]; }
function telegramas(g, verd, sinal) {
  var v = []; for (var i = 0; i < 6; i++) v.push(verd + g.ent(-4, 4));
  v.push(verd + sinal * 3600); v.push(""); v.push(CAIU); return g.emb(v);
}
function luaBoa(d, ln) { var x = Math.abs((d - ln) * 8 / 29.53), f = x - Math.floor(x); return Math.abs(f - 0.5) > 0.03; }
function mesInfo(m) { return { des: new Date(Date.UTC(2026, m - 1, 1)).getUTCDay(), dias: new Date(Date.UTC(2026, m, 0)).getUTCDate() }; }
function mundo(U) {
  var g = Sorte("RELOGIO|" + U), M = {};
  M.mes = g.ent(1, 12); var mi = mesInfo(M.mes); M.des = mi.des; M.dias = mi.dias;
  do { M.ln = g.ent(3, 13); } while (!luaBoa(1, M.ln) || !luaBoa(M.ln + 15, M.ln));
  M.D = M.ln + 15; M.V = (M.D - 1) * 86400;
  var neg = g.emb(CIDADES.filter(function (c) { return c[1] < 0; }).slice()), big = g.emb(CIDADES.filter(function (c) { return c[1] >= 12; }).slice());
  var esc6 = [neg[0], big[0]], resto = g.emb(CIDADES.filter(function (c) { return esc6.indexOf(c) < 0; }).slice());
  M.fusos = g.emb(esc6.concat(resto.slice(0, 4)));
  var cq = corda(g); M.Q = cq[0]; M.CM = cq[1];
  M.verd = g.ent(400, 900); M.tel = telegramas(g, M.verd, 1); M.est = g.emb(ESTACOES.slice()).slice(0, 9);
  M.lim = g.ent(10, 15);
  var nums = g.emb(serie(30, function (i) { return i + 1; })), nf = g.ent(6, 8), nc = g.ent(1, 2), tri = [];
  for (var i = 0; i < 12; i++) tri.push(i < nf ? nums[i] : i < nf + nc ? CONSERTO : "");
  M.tri = g.emb(tri);
  M.aut = g.emb(serie(30, function (i) { return i + 1; })).slice(0, 12);
  var vs = []; while (vs.length < 11) { var v = g.ent(40, 400); if (vs.indexOf(v) < 0) vs.push(v); }
  vs.push(g.um(vs)); M.vot = g.emb(vs);
  return M;
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }

// ---------------------------------------------------------------- as células da casa das máquinas
var CEL = { PEN: "C4", ACE: "C5", EIXO: "C6", SOR: "C7", HORA: "E4", MIN: "G4", SEG: "I4", DIA: "K4", SEM: "L4", LUA: "M4",
  BAD: "C16", QUA: "C17", TIQ: "C21", GIRO: "C22", VOL: "C23", Q: "C24", CM: "C25", COR: "C26",
  DES: "C29", DIAS: "C30", LN: "C31", CAL: "E31", CALA: "E31:K36", BAL: "C42", LIM: "C43", BAT: "C44",
  NT: "C51", VEZ: "C52", LES: "C53", OES: "C54", LAM: "C55", RES: "C61", BH: "S23", BM: "S24" };
var LIN = { fusN: 10, fusO: 11, fus: 12, bf: 13, est: 40, tel: 41, gan: 48, tri: 49, lamp: 50, aut: 58, vot: 59, ord: 60 };
var LEITURA = "A1:T66";
// peças: f = fase (8 = bônus, 9 = dado); t = palheta ou mostrador
var PECAS = (function () {
  var P = [{ id: "HORA", f: 1, end: CEL.HORA, nome: "HORA", t: "pal", lim: 24 }, { id: "MIN", f: 1, end: CEL.MIN, nome: "MINUTO", t: "pal", lim: 60 },
    { id: "SEG", f: 1, end: CEL.SEG, nome: "SEGUNDO (do Mestre)", t: "pal", lim: 60, deco: true }];
  for (var j = 0; j < 6; j++) P.push({ id: "FU" + j, f: 1, end: A(LIN.fus, 3 + j), nome: "HORA LÁ " + (j + 1), t: "pal", lim: 24, j: j, grupo: "FU" });
  P.push({ id: "BAD", f: 2, end: CEL.BAD, nome: "BADALADAS", t: "mos" }, { id: "QUA", f: 2, end: CEL.QUA, nome: "QUARTOS", t: "mos" });
  for (j = 0; j < 6; j++) P.push({ id: "BF" + j, f: 2, end: A(LIN.bf, 3 + j), nome: "BADALADAS LÁ " + (j + 1), t: "mos", j: j, grupo: "BF" });
  P.push({ id: "TIQ", f: 3, end: CEL.TIQ, nome: "TIQUE", t: "mos" }, { id: "VOL", f: 3, end: CEL.VOL, nome: "VOLTAS COMPLETAS", t: "mos" }, { id: "COR", f: 3, end: CEL.COR, nome: "VOLTAS DE CORDA", t: "mos" });
  P.push({ id: "DIA", f: 4, end: CEL.DIA, nome: "DIA", t: "pal", lim: 32 }, { id: "SEM", f: 4, end: CEL.SEM, nome: "SEMANA", t: "pal", lim: 8 },
    { id: "CAL", f: 4, end: CEL.CAL, nome: "CALENDÁRIO", t: "cal" }, { id: "LUA", f: 4, end: CEL.LUA, nome: "LUA", t: "pal", lim: 8 });
  P.push({ id: "ACE", f: 5, end: CEL.ACE, nome: "ACERTO", t: "mos" }, { id: "BAT", f: 5, end: CEL.BAT, nome: "BATENTE", t: "mos" });
  P.push({ id: "NT", f: 6, end: CEL.NT, nome: "NO TRILHO", t: "mos" }, { id: "VEZ", f: 6, end: CEL.VEZ, nome: "VEZ", t: "mos" }, { id: "LES", f: 6, end: CEL.LES, nome: "JANELA LESTE", t: "mos" },
    { id: "OES", f: 6, end: CEL.OES, nome: "JANELA OESTE", t: "mos" }, { id: "LAM", f: 6, end: CEL.LAM, nome: "LÂMPADAS", t: "mos" });
  for (j = 0; j < 12; j++) P.push({ id: "OR" + j, f: 7, end: A(LIN.ord, 3 + j), nome: "ORDEM " + (j + 1), t: "mos", j: j, grupo: "OR" });
  P.push({ id: "RES", f: 7, end: CEL.RES, nome: "RESTAM", t: "mos" });
  P.push({ id: "BH", f: 8, end: CEL.BH, nome: "HORA DO BARÃO", t: "mos" }, { id: "BM", f: 8, end: CEL.BM, nome: "MINUTO DO BARÃO", t: "mos" });
  return P;
})();
function pecaId(id) { return PECAS.filter(function (p) { return p.id === id; })[0]; }

// dados escritos pelo PALCO (constantes do mundo)
function dadosBase(M) {
  var d = [];
  M.fusos.forEach(function (c, j) { d.push({ end: A(LIN.fusN, 3 + j), v: c[0] }, { end: A(LIN.fusO, 3 + j), v: c[1] }); });
  d.push({ end: CEL.Q, v: M.Q }, { end: CEL.CM, v: M.CM }, { end: CEL.DES, v: M.des }, { end: CEL.DIAS, v: M.dias }, { end: CEL.LN, v: M.ln });
  M.est.forEach(function (n, j) { d.push({ end: A(LIN.est, 3 + j), v: n }); });
  d = d.concat(lote("tel", M.tel));
  d.push({ end: CEL.BAL, v: -(M.lim + 4) }, { end: CEL.LIM, v: M.lim });
  for (var j = 0; j < 12; j++) d.push({ end: A(LIN.gan, 3 + j), v: j + 1 });
  d = d.concat(lote("tri", M.tri));
  M.aut.forEach(function (n, j) { d.push({ end: A(LIN.aut, 3 + j), v: BONECOS[n][0] + " " + BONECOS[n][1] }); });
  d = d.concat(lote("vot", M.vot));
  return d;
}
function lote(qual, v) { var lin = { tel: LIN.tel, tri: LIN.tri, vot: LIN.vot }[qual]; return v.map(function (x, j) { return { end: A(lin, 3 + j), v: x }; }); }
// fórmulas do Mestre (decorado) e da torre
function formulasBase() { return [{ end: CEL.EIXO, f: "=C4+C5" }, { end: CEL.SEG, f: "=MOD(EIXO,60)" }, { end: CEL.GIRO, f: "=-EIXO/90" }]; }
// a solução de cada fase (o Mestre monta quando o aluno pula)
function solucao(k) {
  var s = [];
  function f(end, x) { s.push({ end: end, f: x }); }
  if (k === 1) { f(CEL.HORA, "=MOD(INT(EIXO/3600),24)"); f(CEL.MIN, "=MOD(INT(EIXO/60),60)"); f(CEL.SEG, "=MOD(EIXO,60)"); for (var j = 0; j < 6; j++) f(A(LIN.fus, 3 + j), "=MOD($E$4+" + A(LIN.fusO, 3 + j) + ",24)"); }
  if (k === 2) { f(CEL.BAD, "=MOD(E4-1,12)+1"); f(CEL.QUA, "=MOD(INT(G4/15)-1,4)+1"); for (j = 0; j < 6; j++) f(A(LIN.bf, 3 + j), "=MOD(" + A(LIN.fus, 3 + j) + "-1,12)+1"); }
  if (k === 3) { f(CEL.TIQ, "=INT(EIXO/2)"); f(CEL.VOL, "=INT(ABS(C22))"); f(CEL.COR, "=ROUNDUP(7*C24/C25,0)"); }
  if (k === 4) { f(CEL.DIA, "=INT(EIXO/86400)+1"); f(CEL.SEM, "=MOD(K4-1+C29,7)+1"); f(CEL.CAL, "=SEQUENCE(6,7,1-C29)"); f(CEL.LUA, "=MOD(ROUND((K4-C31)*8/29.53,0),8)"); }
  if (k === 5) { f(CEL.ACE, "=MEDIAN(C41:K41)"); f(CEL.BAT, "=MIN(MAX(C42,-C43),C43)"); }
  if (k === 6) { f(CEL.NT, "=COUNT(C49:N49)"); f(CEL.VEZ, "=MOD(INT(EIXO/10),C51)+1"); f(CEL.LES, "=SMALL(C49:N49,C52)"); f(CEL.OES, "=LARGE(C49:N49,C52)"); f(CEL.LAM, "=COUNTBLANK(C49:N49)"); }
  if (k === 7) { for (j = 0; j < 12; j++) f(A(LIN.ord, 3 + j), "=RANK.EQ(" + A(LIN.vot, 3 + j) + ",$C$59:$N$59,0)"); f(CEL.RES, "=MOD(-EIXO,86400)"); }
  if (k === 8) { f(CEL.BH, "=INT(MOD(EIXO,86400)/8640)"); f(CEL.BM, "=INT(MOD(EIXO,8640)/86.4)"); }
  return s;
}

// ---------------------------------------------------------------- leitura e juiz
function leituraDe(v, f) { // v e f: matrizes de A1:T66
  function at(m, end) { var p = rc(end); if (!p) return ""; var l = m[p[0] - 1]; return l ? (l[p[1] - 1] == null ? "" : l[p[1] - 1]) : ""; }
  return { v: function (e) { return at(v, e); }, f: function (e) { return at(f, e); }, V: v, F: f };
}
function constantes(L) {
  var K = { fus: [], tel: [], tri: [], vot: [] };
  for (var j = 0; j < 6; j++) K.fus.push(num(L.v(A(LIN.fusO, 3 + j))));
  K.Q = num(L.v(CEL.Q)); K.CM = num(L.v(CEL.CM)); K.des = num(L.v(CEL.DES)); K.dias = num(L.v(CEL.DIAS)); K.ln = num(L.v(CEL.LN));
  for (j = 0; j < 9; j++) K.tel.push(L.v(A(LIN.tel, 3 + j)));
  K.bal = num(L.v(CEL.BAL)); K.lim = num(L.v(CEL.LIM));
  for (j = 0; j < 12; j++) K.tri.push(L.v(A(LIN.tri, 3 + j)));
  for (j = 0; j < 12; j++) K.vot.push(num(L.v(A(LIN.vot, 3 + j))));
  return K;
}
function triNums(K) { return K.tri.filter(function (x) { return typeof x === "number"; }); }
function verdade(id, e, K) {
  var H = mod(Math.floor(e / 3600), 24), Mi = mod(Math.floor(e / 60), 60), D = diaDe(e), j = +String(id).slice(2), N = triNums(K).length;
  if (id === "HORA") return H; if (id === "MIN") return Mi; if (id === "SEG") return mod(e, 60);
  if (/^FU/.test(id)) return mod(H + K.fus[j], 24);
  if (id === "BAD") return mod(H - 1, 12) + 1; if (id === "QUA") return mod(Math.floor(Mi / 15) - 1, 4) + 1;
  if (/^BF/.test(id)) return mod(mod(H + K.fus[j], 24) - 1, 12) + 1;
  if (id === "TIQ") return Math.floor(e / 2); if (id === "VOL") return Math.floor(e / 90); if (id === "COR") return Math.ceil(7 * K.Q / K.CM - 1e-9);
  if (id === "DIA") return D; if (id === "SEM") return mod(D - 1 + K.des, 7) + 1;
  if (id === "CAL") return serie(6, function (i) { return serie(7, function (c) { return 1 - K.des + 7 * i + c; }); });
  if (id === "LUA") return mod(arred((D - K.ln) * 8 / 29.53, 0), 8);
  if (id === "ACE") return mediana(K.tel); if (id === "BAT") return Math.min(Math.max(K.bal, -K.lim), K.lim);
  var vez = mod(Math.floor(e / 10), N) + 1, s = triNums(K).sort(function (a, b) { return a - b; });
  if (id === "NT") return N; if (id === "VEZ") return vez; if (id === "LES") return s[vez - 1]; if (id === "OES") return s[N - vez];
  if (id === "LAM") return K.tri.filter(function (x) { return x === ""; }).length;
  if (/^OR/.test(id)) return 1 + K.vot.filter(function (x) { return x > K.vot[j]; }).length;
  if (id === "RES") return mod(-e, 86400);
  if (id === "BH") return Math.floor(mod(e, 86400) / 8640); if (id === "BM") return Math.floor(mod(e, 8640) * 10 / 864);
  return NaN;
}
function igualN(a, b) { return typeof a === "number" && Math.abs(a - b) < 1e-6; }
function estadoDe(v, f, esp) {
  if ((f === "" || f == null) && (v === "" || v == null)) return "vazio";
  if (eErro(v)) return "erro";
  if (!eForm(f)) return "falso";
  return igualN(v, esp) ? "ok" : "errado";
}
function estadoCal(L, esp) {
  var p = rc(CEL.CAL), v = [], f0 = L.f(CEL.CAL), v0 = L.v(CEL.CAL);
  if ((f0 === "" || f0 == null) && (v0 === "" || v0 == null)) return { st: "vazio", v: "" };
  if (eErro(v0)) return { st: "erro", v: v0 };
  for (var i = 0; i < 6; i++) { v.push([]); for (var c = 0; c < 7; c++) v[i].push(L.v(A(p[0] + i, p[1] + c))); }
  var ok = v.every(function (l, i) { return l.every(function (x, c) { return igualN(x, esp[i][c]); }); });
  if (!eForm(f0)) return { st: "falso", v: v0 };
  return { st: ok ? "ok" : "errado", v: v0 };
}
// por que a peça falhou (frase curta, no idioma do mundo)
function porque(p, v, esp, e, K) {
  var id = p.id;
  if (typeof v !== "number") return eErro(v) ? (/NUM/i.test(v) && (id === "LES" || id === "OES") ? "a porta abriu e não saiu ninguém (" + v + "): a VEZ passou do número de bonecos" : /SPILL|DESPEJAR/i.test(v) ? "o calendário não consegue derramar: deixe E31:K36 livre" : "a peça quebrou (" + v + ")") : "a peça está vazia";
  var inteiro = Math.abs(v - Math.round(v)) < 1e-9;
  if (p.t === "pal" && !inteiro) return "cartão pela metade (" + String(v).replace(".", ",") + "): a palheta só tem números inteiros";
  if (p.t === "pal" && (v >= p.lim || v < 0)) return "não existe cartão " + v + " nesta palheta: falta dar a volta (MOD)";
  if ((id === "HORA" || id === "MIN" || /^FU/.test(id)) && v === esp + 1) return "virou antes da hora: ARRED arredonda para o mais perto";
  if (id === "BAD" || /^BF/.test(id)) { if (v === 0) return "o sino ficou mudo: MOD(…;12) dá 0 ao meio-dia e à meia-noite"; if (v > 12) return "o sino bateu " + v + " vezes: falta dar a volta em 12"; }
  if (id === "QUA" && v === 0) return "o carrilhão calou na hora cheia: o ciclo vai de 1 a 4";
  if (id === "TIQ") { if (!inteiro) return "a catraca escorregou entre dois dentes"; if (v === esp + 1) return "a catraca adiantou um dente: ela só anda quando o pêndulo chega ao fim"; }
  if (id === "VOL") { if (v < 0) return "o contador não tem número negativo: tire o sinal (ABS)"; if (!inteiro) return "o contador só mostra voltas inteiras"; if (v === esp + 1) return "contou a volta que ainda não terminou"; }
  if (id === "COR") { if (!inteiro) return "ninguém dá meia volta na manivela"; if (v < esp) return "faltou corda: o peso bate no chão antes do domingo"; if (v > esp) return "corda demais: o peso passa do teto (é o MÍNIMO de voltas inteiras)"; }
  if (id === "DIA" && v === esp - 1) return "dia zero não existe: no dia 1 o EIXO vale 0";
  if (id === "SEM") return v === 0 || v === 8 ? "a semana tem 7 colunas, de 1 a 7" : "a semana não bate com o dia 1 do mês (o deslocamento)";
  if (id === "LUA") return !inteiro ? "a lua ficou entre duas fases" : v < 0 || v >= 8 ? "a lua não tem fase " + v + ": falta dar a volta em 8" : "a lua atrasou ou adiantou: ARRED vai para a fase mais perto";
  if (id === "ACE") return Math.abs(v - media(K.tel)) < 1e-6 ? "a torre ficou " + Math.round(Math.abs(v - esp) / 60) + " min fora: o telegrama absurdo puxou a média" : "a torre não ficou na hora certa";
  if (id === "BAT") return Math.abs(v) > K.lim + 1e-9 ? "TOC! o pêndulo bateu na caixa: falta a trava" : "o pêndulo parou fora do lugar";
  if (id === "NT") return v === K.tri.filter(function (x) { return x !== ""; }).length ? "contou o boneco do CONSERTO (é texto)" : v === 12 ? "contou os ganchos vazios também" : "a conta dos bonecos não bate";
  if (id === "VEZ") return v === 0 ? "a vez começa em 1" : v > triNums(K).length ? "a vez passou do número de bonecos" : "a vez está fora de ordem";
  if (id === "LAM") return v === 12 - triNums(K).length ? "acendeu lâmpada no gancho do CONSERTO: conte só os vazios" : "as lâmpadas não batem com os ganchos vazios";
  if (/^OR/.test(id)) return v === 13 - esp ? "o desfile saiu ao contrário: com 0, o mais votado é o 1º" : "a lista de votos andou ou a ordem não bate";
  if (id === "RES") return v === 86400 ? "a contagem chegou a 24:00:00 e não a zero" : v < 0 ? "contagem negativa: falta o MOD" : "a contagem não bate com a meia-noite";
  return "marca " + v + "; neste instante devia marcar " + esp;
}
// julga a máquina (fases 1..fase; ou uma lista de ids)
function julga(L, fase, ids) {
  var e = num(L.v(CEL.EIXO)), K = constantes(L), pecas = [], n = { ok: 0, errado: 0, falso: 0, erro: 0, vazio: 0 }, msgs = [];
  var lista = ids ? PECAS.filter(function (p) { return ids.indexOf(p.id) >= 0; }) : PECAS.filter(function (p) { return p.f <= fase; });
  lista.forEach(function (p) {
    var esp = isFinite(e) ? verdade(p.id, e, K) : NaN, v = L.v(p.end), f = L.f(p.end), st;
    if (p.t === "cal") { var c = estadoCal(L, esp); st = c.st; v = c.v; }
    else if (!isFinite(e)) st = eErro(v) ? "erro" : (f === "" && v === "" ? "vazio" : "errado");
    else st = estadoDe(v, f, esp);
    var x = { id: p.id, f: p.f, end: p.end, nome: p.nome, t: p.t, st: st, v: v, esp: esp, grupo: p.grupo };
    if (st === "errado" || st === "erro") x.porque = p.t === "cal" ? (eErro(v) ? porque(p, v) : "o calendário não bate com a semana: comece em 1 − deslocamento") : porque(p, v, esp, e, K);
    if (st === "falso") x.porque = "número digitado: peça colada, não gira";
    n[st]++; pecas.push(x);
    if (x.porque && msgs.length < 4) msgs.push(p.nome + " (" + p.end + "): " + x.porque);
  });
  if (!isFinite(e)) msgs.unshift("O EIXO parou (" + L.v(CEL.EIXO) + "): confira o ACERTO em C5.");
  return { e: e, K: K, pecas: pecas, n: n, total: pecas.length, tudo: pecas.length > 0 && n.ok === pecas.length, msgs: msgs };
}

// ---------------------------------------------------------------- roteiros do giro de prova
// passo: { e: EIXO alvo | p: PÊNDULO direto, set: [{end, v}], fala, quem, anim, rapido }
function roteiro(k, M, U, n) {
  var g = Sorte("T|" + U + "|" + k + "|" + n), P = [];
  function pa(o) { P.push(o); }
  function acaso(dMin, dMax, impar) { var s = g.ent(0, 59); if (impar) s = s | 1; return T(g.ent(dMin, dMax), g.ent(0, 23), g.ent(0, 59), s); }
  if (k === 1) {
    pa({ e: T(1, 10, 14, 30), quem: "zu", fala: "10:14:30. O trem das 10:15 ainda está na plataforma: o painel NÃO pode mostrar 10:15.", anim: "trem0" });
    pa({ e: T(1, 10, 15, 0), quem: "zu", fala: "10:15 em ponto: o trem sai!", anim: "trem" });
    pa({ e: T(1, 23, 59, 59), quem: "mestre", fala: "Última volta do dia 1: 23:59:59." });
    pa({ e: T(2, 0, 0, 0), quem: "bia", fala: "Meia-noite! Todas as palhetas dão a volta: 00:00:00.", anim: "virada" });
    pa({ e: T(2, 12, 0, 0), quem: "mestre", fala: "Meio-dia do dia 2. E na parede dos fusos? Lá fora é outra hora." });
    pa({ e: acaso(3, 8, true), quem: "mestre", fala: "Giro a manivela ao acaso..." });
    pa({ e: acaso(9, 14, true), quem: "mestre", fala: "Mais uma vez, sem olhar..." });
  }
  if (k === 2) {
    pa({ e: T(1, 12, 0, 0), quem: "bia", fala: "Meio-dia! Vou contar as badaladas.", anim: "sinos" });
    pa({ e: T(1, 13, 0, 0), quem: "bia", fala: "Uma da tarde...", anim: "sinos" });
    pa({ e: T(2, 0, 0, 0), quem: "bia", fala: "Meia-noite! Doze badaladas?", anim: "sinos" });
    pa({ e: T(2, 1, 0, 0), quem: "bia", fala: "Uma da manhã...", anim: "sinos" });
    pa({ e: T(2, 10, 15, 0), quem: "mestre", fala: "10:15: o carrilhão toca uma frase.", anim: "quartos" });
    pa({ e: T(2, 10, 30, 0), quem: "mestre", fala: "10:30: duas frases.", anim: "quartos" });
    pa({ e: T(2, 10, 45, 0), quem: "mestre", fala: "10:45: três frases.", anim: "quartos" });
    pa({ e: T(2, 11, 0, 0), quem: "mestre", fala: "11:00: as quatro frases e depois as horas.", anim: "sinos" });
    var hh = g.ent(14, 23); pa({ e: T(3, hh, 0, 0), quem: "bia", fala: "E às " + hh + "h?", anim: "sinos" });
    var cj = M.fusos[g.ent(0, 5)], hc = mod(-cj[1], 12) + 12 * g.ent(0, 1);
    pa({ e: T(4, hc, 0, 0), quem: "bia", fala: "Agora é meio-dia ou meia-noite em " + cj[0] + ": quantas badaladas lá?", anim: "sinos" });
  }
  if (k === 3) {
    var b = g.ent(20000, 60000);
    pa({ e: b | 1, quem: "mestre", fala: "Segundo ímpar: o pêndulo está no meio do balanço. A catraca ainda não pode andar.", anim: "tique" });
    pa({ e: (b | 1) + 1, quem: "mestre", fala: "Agora o pêndulo chegou ao fim: um dente.", anim: "tique" });
    var q = g.ent(300, 900);
    pa({ e: 90 * q + g.ent(46, 89), quem: "mestre", fala: "A contra-roda está no meio de uma volta. Quantas voltas COMPLETAS?", anim: "contra" });
    pa({ e: 90 * q, quem: "mestre", fala: "Volta exata: o contador vira agora.", anim: "contra" });
    pa({ quem: "mestre", fala: "Uma semana inteira, acelerada. O peso desce... e chega até domingo?", anim: "peso" });
    var cq; do { cq = corda(g); } while (Math.ceil(cq[0] / cq[1]) * 7 - Math.ceil(7 * cq[0] / cq[1] - 1e-9) < 2);
    pa({ set: [{ end: CEL.Q, v: cq[0] }, { end: CEL.CM, v: cq[1] }], quem: "mestre", fala: "Troquei o peso e a manivela: " + String(cq[0]).replace(".", ",") + " cm por dia, " + cq[1] + " cm por volta. A corda acompanha?", anim: "peso" });
    pa({ set: [{ end: CEL.Q, v: M.Q }, { end: CEL.CM, v: M.CM }], quem: "mestre", fala: "Voltei o peso original." });
  }
  if (k === 4) {
    var sab = 7 - M.des, dom = 1 + mod(7 - M.des, 7), cres = M.ln + 2;
    pa({ e: T(1, 0, 0, 0), quem: "mestre", fala: "Dia 1 do mês, meia-noite.", anim: "folhinha" });
    pa({ e: T(M.ln - 1, 18, 0, 0), quem: "bia", fala: "Véspera da lua nova: a lua quase sumiu.", anim: "folhinha" });
    if (luaBoa(cres, M.ln)) pa({ e: T(cres, 20, 0, 0), quem: "bia", fala: "Dois dias depois da lua nova: já aparece um fiapo?", anim: "folhinha" });
    pa({ e: T(sab, 9, 0, 0), quem: "zu", fala: "Sábado: o trem de fim de semana.", anim: "folhinha" });
    pa({ e: T(dom, 9, 0, 0), quem: "zu", fala: "Domingo: estação fechada.", anim: "folhinha" });
    pa({ e: T(M.D, 0, 0, 0), quem: "bia", fala: "A noite da festa: lua cheia!", anim: "folhinha" });
    pa({ e: T(M.dias, 23, 59, 59), quem: "mestre", fala: "Último segundo do mês.", anim: "folhinha" });
    var m2; do { m2 = g.ent(1, 12); } while (m2 === M.mes || mesInfo(m2).des === M.des);
    var mi = mesInfo(m2), ln2; do { ln2 = g.ent(3, 20); } while (!luaBoa(1, ln2) || !luaBoa(10, ln2));
    pa({ set: [{ end: CEL.DES, v: mi.des }, { end: CEL.DIAS, v: mi.dias }, { end: CEL.LN, v: ln2 }], e: T(1, 8, 0, 0), quem: "mestre", fala: "Pendurei a folhinha de " + MESES[m2 - 1] + ": o calendário e a semana acompanham?", anim: "folhinha" });
    pa({ e: T(10, 8, 0, 0), quem: "mestre", fala: "Dia 10 de " + MESES[m2 - 1] + "...", anim: "folhinha" });
    pa({ set: [{ end: CEL.DES, v: M.des }, { end: CEL.DIAS, v: M.dias }, { end: CEL.LN, v: M.ln }], e: T(M.D, 0, 0, 0), quem: "mestre", fala: "De volta ao mês do centenário.", anim: "folhinha" });
  }
  if (k === 5) {
    pa({ set: lote("tel", M.tel), quem: "zu", fala: "Telegramas das estações! Cada um diz quantos segundos a torre está atrasada.", anim: "telegrama" });
    pa({ p: T(2, 12, 0, 0) - M.verd, quem: "zu", fala: "Meio-dia VERDADEIRO: o canhão da estação dispara! A torre marca meio-dia?", anim: "canhao" });
    var t2 = telegramas(g, M.verd, -1);
    pa({ set: lote("tel", t2), quem: "zu", fala: "Segundo lote: agora uma estação está uma hora ADIANTADA.", anim: "telegrama" });
    pa({ p: T(3, 12, 0, 0) - M.verd, quem: "zu", fala: "Meio-dia verdadeiro de novo: canhão!", anim: "canhao" });
    [-(M.lim + g.ent(2, 6)), M.lim - 1.5, M.lim + g.ent(1, 5) + 0.5, 0, -M.lim + 0.5].forEach(function (x, i) {
      pa({ set: [{ end: CEL.BAL, v: x }], quem: "mestre", fala: i === 0 ? "Agora o pêndulo: o motor empurra forte. O batente segura?" : "Balanço de " + String(x).replace(".", ",") + "°.", anim: "pendulo" });
    });
  }
  if (k === 6) {
    var N = M.tri.filter(function (x) { return typeof x === "number"; }).length, t0 = T(2, 9, 0, 0);
    for (var i = 0; i < Math.min(2 * N, 12); i++) pa({ e: t0 + 10 * i, quem: i ? "" : "bia", fala: i ? "" : "O carrossel começa: um boneco a cada 10 segundos!", anim: "carrossel", rapido: i > 0 });
    var tri = M.tri.slice(), figs = function () { return tri.map(function (x, j) { return typeof x === "number" ? j : -1; }).filter(function (j) { return j >= 0; }); };
    function mexe(ix, v, fala) { // depois de cada troca, 4 giros a partir do instante em que um CONT.VALORES passaria do número de bonecos
      tri[ix] = v; var Nn = tri.filter(function (x) { return typeof x === "number"; }).length, Nw = tri.filter(function (x) { return x !== ""; }).length, base = T(3, g.ent(8, 18), 0, 0);
      base += 10 * g.ent(0, 9);
      function bom(t) { var i0 = Math.floor(t / 10); if (Nw > Nn && mod(i0, Nw) !== Nn) return false; // pega quem conta o CONSERTO
        return [Nn - 1, Nn + 1].every(function (W) { if (W < 1) return true; for (var r = 0; r < 4; r++) if (mod(i0 + r, W) !== mod(i0 + r, Nn)) return true; return false; }); } // e quem deixou o número de bonecos fixo
      for (var tt = 0; tt < 400 && !bom(base); tt++) base += 10;
      pa({ set: [{ end: A(LIN.tri, 3 + ix), v: v }], e: base, quem: "mestre", fala: fala, anim: "carrossel" });
      for (var r = 1; r <= 3; r++) pa({ e: base + 10 * r, fala: "", anim: "carrossel", rapido: true }); }
    var a = g.um(figs()); mexe(a, CONSERTO, "O " + BONECOS[tri[a]][1] + " foi para o CONSERTO.");
    var cs = tri.map(function (x, j) { return x === CONSERTO ? j : -1; }).filter(function (j) { return j >= 0; }), usados = tri.filter(function (x) { return typeof x === "number"; }).concat(M.tri.filter(function (x) { return typeof x === "number"; }));
    var novo; do { novo = g.ent(1, 30); } while (usados.indexOf(novo) >= 0);
    mexe(g.um(cs), novo, "Voltou do conserto: o " + BONECOS[novo][1] + "!");
    var vz = tri.map(function (x, j) { return x === "" ? j : -1; }).filter(function (j) { return j >= 0; });
    mexe(g.um(vz), 0, "Pendurei um boneco meu: a figura número 0, o próprio Mestre!");
    var b2 = g.um(figs()); mexe(b2, "", "O " + BONECOS[tri[b2]][1] + " caiu do gancho: gancho vazio.");
    pa({ set: lote("tri", M.tri), quem: "mestre", fala: "Arrumei o trilho como estava." });
  }
  if (k === 7) {
    pa({ set: lote("vot", M.vot), e: M.V - 10, quem: "bia", fala: "Faltam 10 segundos para o centenário!", anim: "contagem" });
    pa({ e: M.V - 1, quem: "bia", fala: "Um segundo!", anim: "contagem" });
    pa({ e: M.V, quem: "bia", fala: "ZERO! Feliz centenário!", anim: "fogos" });
    pa({ e: M.V + 1, quem: "mestre", fala: "Um segundo depois: faltam 86.399 segundos para a próxima meia-noite.", anim: "contagem" });
    var v2 = M.vot.slice(), ia = g.ent(0, 11), ib; do { ib = g.ent(0, 11); } while (ib === ia || v2[ib] === v2[ia]);
    v2[ib] = v2[ia]; var ic = g.ent(0, 11); if (ic !== ia && ic !== ib) v2[ic] += g.ent(5, 60);
    pa({ set: lote("vot", v2), quem: "zu", fala: "Chegou uma urna atrasada: os votos mudaram (e tem empate novo).", anim: "desfile" });
    [-15, -10, -5, 0, 5, 10, 15].forEach(function (d) { pa({ e: M.V + d, quem: d === -15 ? "mestre" : "", fala: d === -15 ? "A GRANDE FINAL: tudo junto, de 23:59:45 até 00:00:15." : d === 0 ? "MEIA-NOITE DO CENTENÁRIO!" : "", anim: d === 0 ? "final" : "contagem", todas: true }); });
    pa({ set: lote("vot", M.vot), quem: "mestre", fala: "Guardei a urna atrasada. Fim da festa." });
  }
  if (k === 8) {
    for (var c = 0; c < 5; c++) { var x; do { x = acaso(1, 20, false); } while (Math.abs(mod(x, 8640) * 10 / 864 % 1 - 0.5) > 0.45 || Math.abs(mod(x, 86400) / 8640 % 1 - 0.5) > 0.49); pa({ e: x, quem: "mestre", fala: c ? "" : "O mostrador do Barão contra a manivela...", anim: "barao" }); }
  }
  return P;
}

if (PALCO.teste) PALCO.teste.relogio = { mundo: mundo, PECAS: PECAS, CEL: CEL, LIN: LIN, verdade: verdade, julga: julga, roteiro: roteiro, solucao: solucao, dadosBase: dadosBase,
  formulasBase: formulasBase, leituraDe: leituraDe, constantes: constantes, mod: mod, arred: arred, T: T, LEITURA: LEITURA, BONECOS: BONECOS, mesInfo: mesInfo };

// ================================================================ INTERFACE
var FASES = [null,
  { nome: "O PAINEL DE PALHETAS", ic: "🕰️", cor: "#1F3A5F", regra: "MOD e INT: o ciclo e a parte inteira", zona: "E4",
    dica: "Depois de 59 vem 00: qual função dá o RESTO de uma divisão? INT guarda só a parte inteira: quantos minutos INTEIROS já passaram desde a meia-noite? ARRED arredonda para o mais perto e às 10:14:30 já diz 15. Na parede dos fusos, a hora daqui fica presa com $ e o fuso anda." },
  { nome: "O CARRILHÃO", ic: "🔔", cor: "#7D3C98", regra: "ciclo que começa em 1: MOD(x−1;n)+1", zona: "C16",
    dica: "O sino nunca bate 0 nem 13. Conte de 1 a 12: tire 1 ANTES do MOD e devolva 1 DEPOIS. Teste de cabeça: 12h, 0h e 13h. Os quartos fazem o mesmo de 1 a 4 com INT(MINUTO/15)." },
  { nome: "A CATRACA E A CORDA", ic: "⚙️", cor: "#7A4E1D", regra: "arredondar o valor: INT, ARRED, PARA.CIMA, PARA.BAIXO e ABS", zona: "C21",
    dica: "A catraca só anda dente inteiro e só quando o pêndulo chega ao fim: corte os decimais (INT), não arredonde. Volta completa é volta TERMINADA: tire o sinal (ABS) antes de cortar. Ninguém dá meia volta na manivela, e faltar corda para o relógio: arredonde para CIMA." },
  { nome: "O CALENDÁRIO E A LUA", ic: "📅", cor: "#117A65", regra: "MOD e INT nos dias, SEQUÊNCIA e ARRED", zona: "E31",
    dica: "No dia 1 o EIXO vale 0, e INT(EIXO/86400) também. A semana dá a volta em 7 a partir do deslocamento do dia 1. SEQUÊNCIA(linhas;colunas;início): quando o dia 1 não cai no domingo, o calendário começa antes do 1 (em 1 − deslocamento). Lua: ARRED para a fase mais perto e MOD 8 para dar a volta." },
  { nome: "A HORA CERTA", ic: "📡", cor: "#1F6F8B", regra: "escolher pela forma do dado: MED x MÉDIA; MÍNIMO e MÁXIMO como trava", zona: "C5",
    dica: "Um telegrama absurdo puxa a média para longe. Qual medida fica com o telegrama do MEIO e ignora os extremos? Texto e célula vazia já ficam de fora sozinhos. Na trava do pêndulo: MÁXIMO segura por baixo, MÍNIMO segura por cima." },
  { nome: "O CARROSSEL", ic: "🎠", cor: "#A0442F", regra: "contar números, valores ou vazios; MENOR e MAIOR(k)", zona: "C51",
    dica: "Só desfila boneco que é número. CONSERTO é texto, gancho vazio é vazio, e o 0 é número. A vez dá a volta no número de bonecos (MOD) e começa em 1. MENOR(trilho;1) é o menor, MENOR(trilho;2) o segundo menor; MAIOR faz o contrário." },
  { nome: "A VIRADA DO CENTENÁRIO", ic: "🎆", cor: "#922B21", regra: "inversão (quanto falta) + ORDEM.EQ com empate + tudo junto", zona: "C61",
    dica: "Quanto falta para a meia-noite? MOD de um número negativo dá a volta para o positivo: MOD(−10;60) = 50, e MOD(0;60) = 0. No desfile, mais votos vem primeiro: ORDEM.EQ(voto;votos;0), com a lista de votos presa com $ para poder copiar." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DADO = 5, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS + DADO; // 425
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var INICIAL = { 1: function () { return T(1, 10, 14, 30); }, 2: function () { return T(1, 12, 0, 0); }, 3: function () { return T(1, 10, 14, 31); }, 4: function () { return T(1, 9, 0, 0); },
  5: function () { return T(2, 9, 30, 0); }, 6: function (M) { var Nw = M.tri.filter(function (x) { return x !== ""; }).length, t = T(2, 9, 0, 0); while (mod(Math.floor(t / 10), Nw) !== Nw - 1) t += 10; return t; }, 7: function (M) { return M.V - 10; } };
var ZONAS = [null, { lin: 9, nome: "PAREDE DOS FUSOS" }, { lin: 15, nome: "CARRILHÃO" }, { lin: 20, nome: "CATRACA E CORDA" }, { lin: 28, nome: "CALENDÁRIO E LUA" },
  { lin: 39, nome: "TELÉGRAFO E PÊNDULO" }, { lin: 47, nome: "CARROSSEL DOS AUTÔMATOS" }, { lin: 57, nome: "A VIRADA DO CENTENÁRIO" }];
var EST = { pal: { ok: ["#0B0B0B", "#FFD447"], errado: ["#7B1F1F", "#FFFFFF"], falso: ["#5B2C83", "#FFFFFF"], erro: ["#000000", "#FF5252"], vazio: ["#3A3A3A", "#9A9A9A"] },
  mos: { ok: ["#D5F5E3", "#145A32"], errado: ["#FFC7CE", "#9C0006"], falso: ["#E8DAEF", "#5B2C83"], erro: ["#1B1B1B", "#FF7675"], vazio: ["#FFF8E6", "#9C5700"] },
  cal: { ok: ["#117A65", "#FFFFFF"], errado: ["#BC1F36", "#FFFFFF"], falso: ["#5B2C83", "#FFFFFF"], erro: ["#000000", "#FF5252"], vazio: ["#7F8C8D", "#FFFFFF"] } };
var ICONE = { ok: "✅", errado: "🔴", falso: "🟣", erro: "⚫", vazio: "⬜" };

var CSS = ".rl-canvas{width:100%;max-width:330px;display:block;margin:4px auto;border-radius:10px;background:#0B1D33}" +
  ".rl-man{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:6px 0}.rl-man button{padding:4px 7px;font-size:12px;min-width:0}" +
  ".rl-inst{text-align:center;font:700 16px Consolas,monospace;color:#FFD447;letter-spacing:1px}" +
  ".rl-pecas{font-size:12px;max-height:190px;overflow:auto;margin-top:6px}.rl-pecas div{display:flex;gap:6px;padding:2px 0;border-bottom:1px dashed rgba(255,255,255,.08)}.rl-pecas b{flex:1;font-weight:600}.rl-pecas span{font-family:Consolas,monospace;color:#AED6F1}" +
  ".rl-pecas small{display:block;color:#F5B7B1;font-size:11px}.rl-balao{position:relative;background:#F3E9D2;color:#1B1B1B;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:600;margin:8px 0 4px 34px;min-height:38px}" +
  ".rl-balao:before{content:'👴';position:absolute;left:-34px;top:2px;font-size:26px}.rl-balao.zu:before{content:'👩‍✈️'}.rl-balao.bia:before{content:'👧'}" +
  ".rl-diario{font:11px Consolas,monospace;max-height:110px;overflow:auto;background:#06121f;border:1px solid #1F4E79;border-radius:8px;padding:6px;color:#AED6F1;margin-top:6px}" +
  ".rl-diario div{border-bottom:1px dashed #1F3A5F;padding:2px 0}.rl-passos{display:flex;gap:2px;margin:6px 0}.rl-passos i{flex:1;height:7px;border-radius:3px;background:#2E4A6B}" +
  ".rl-passos i.f{background:#2E9E5B}.rl-passos i.a{background:#D9A441;animation:pisca 1s infinite}.rl-passos i.x{background:#BC1F36}.rl-maq{white-space:pre-wrap}";
function injetaCSS() { if (!document.getElementById("relogio7css")) { var s = document.createElement("style"); s.id = "relogio7css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function nb(x) { return typeof x === "number" ? x.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : String(x); }
function mat(end, v) { var p = String(end).split(":"), a = rc(p[0]), b = rc(p[1] || p[0]), m = []; for (var i = a[0]; i <= b[0]; i++) { var l = []; for (var j = a[1]; j <= b[1]; j++) l.push(v); m.push(l); } return m; }

// ---------------------------------------------------------------- sons (sinos, carrilhão, canhão, apito, fogos)
var AU = null;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return AU; }
function nota(f, t0, dur, vol, tipo) { var a = au(); if (!a) return; var o = a.createOscillator(), g = a.createGain(); o.type = tipo || "sine"; o.frequency.value = f; o.connect(g); g.connect(a.destination); var t = a.currentTime + t0; g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.start(t); o.stop(t + dur + 0.05); }
function dong() { nota(196, 0, 1.6, 0.25); nota(392, 0, 1.0, 0.08); nota(587, 0, 0.6, 0.04); }
var WEST = [[415.3, 369.99, 329.63, 246.94], [329.63, 415.3, 369.99, 246.94], [329.63, 369.99, 415.3, 329.63], [415.3, 329.63, 369.99, 246.94], [246.94, 369.99, 415.3, 329.63]];
var FRASES = { 1: [0], 2: [1, 2], 3: [3, 4, 0], 4: [1, 2, 3, 4] };
function carrilhao(q) { var fr = FRASES[q] || [], t = 0; fr.forEach(function (i) { WEST[i].forEach(function (f, k) { nota(f, t + k * 0.42, 0.9, 0.12, "triangle"); }); t += 1.9; }); return t; }
function boom() { var a = au(); if (!a) return; var b = a.createBuffer(1, a.sampleRate * 0.6, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); var s = a.createBufferSource(), g = a.createGain(); g.gain.value = 0.5; s.buffer = b; s.connect(g); g.connect(a.destination); s.start(); }
function apito() { nota(880, 0, 0.5, 0.08, "square"); nota(660, 0.5, 0.6, 0.07, "square"); }
function pop() { nota(1200 + Math.random() * 800, 0, 0.15, 0.05, "square"); }

return function relogio(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_relogio7_" + U, M = mundo(U);
  var st = { inicio: 0, fase: {}, bonus: null, bfalhas: 0, dado: false, aberta: {}, montada: false, e: null };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, falhas: 0, dica: false, pulou: false, tent: 0, meia: false }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu) return 0; var p = Math.round(VALOR[k] * Math.max(0.5, 1 - 0.1 * x.falhas)); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.dado ? DADO : 0) + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }

  // ============================================================ EXCEL: montar, ler, escrever
  async function existe() { return Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); return !v.isNullObject; }); }
  async function le() {
    return Excel.run(async function (ctx) { var r = ctx.workbook.worksheets.getItem(ABA).getRange(LEITURA); r.load("values,formulas"); await ctx.sync(); return leituraDe(r.values, r.formulas); });
  }
  async function escreve(sets, forms) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      (sets || []).forEach(function (d) { ws.getRange(d.end).values = [[d.v]]; });
      (forms || []).forEach(function (d) { ws.getRange(d.end).formulas = [[d.f]]; });
      await ctx.sync();
    });
  }
  // leva o relógio a um instante (o PÊNDULO compensa o ACERTO que estiver na torre)
  async function vaiPara(e, p) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), a = ws.getRange(CEL.ACE); a.load("values"); await ctx.sync();
      var ace = num(a.values[0][0]); ws.getRange(CEL.PEN).values = [[p != null ? p : e - (isFinite(ace) ? ace : 0)]]; await ctx.sync();
    });
    if (e != null) { st.e = e; salva(); }
  }
  async function irPara(end) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(end || "C4").select(); } await ctx.sync(); }).catch(function () {}); }

  async function monta() {
    await PALCO.aba(ABA);
    await Excel.run(async function (ctx) {
      var wb = ctx.workbook, ws = wb.worksheets.getItem(ABA);
      function g(a) { return ws.getRange(a); }
      function pinta(a, fill, cor, b, tam) { var r = g(a); if (fill) r.format.fill.color = fill; if (cor) r.format.font.color = cor; if (b) r.format.font.bold = true; if (tam) r.format.font.size = tam; return r; }
      function txt(a, t) { g(a).values = [[t]]; }
      function moldura(a, cor, estilo) { var r = g(a); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = r.format.borders.getItem(b); x.style = estilo || "Continuous"; x.color = cor; }); }
      ws.showGridlines = false; try { ws.tabColor = "#7A4E1D"; } catch (e) {}
      g("A:A").format.columnWidth = 9; g("B:B").format.columnWidth = 132; g("C:T").format.columnWidth = 46;
      g("1:66").format.rowHeight = 17; g("1:1").format.rowHeight = 26; g("2:2").format.rowHeight = 15; g("3:3").format.rowHeight = 14; g("4:4").format.rowHeight = 36;
      g("B1:T66").format.font.name = "Segoe UI"; g("B1:T66").format.font.size = 10; g("B1:T66").format.verticalAlignment = "Center";
      // cabeçalho congelado
      pinta("A1:T7", "#0B1D33", "#F3E9D2");
      txt("B1", "🕰️ O RELÓGIO DA ESTAÇÃO · CASA DAS MÁQUINAS · Vila Neblina"); pinta("B1", null, "#D9A441", true, 15);
      txt("B2", "👤 " + U + " · inaugurado em " + MESES[M.mes - 1] + " de 1926 · festa do centenário: meia-noite em que começa o dia " + M.D); pinta("B2", null, "#9FB3C8"); g("B2").format.font.italic = true;
      txt("B3", "⚙️ EIXO-MESTRE"); pinta("B3", null, "#D9A441", true);
      [["B4", "PÊNDULO (s) · o PALCO gira"], ["B5", "ACERTO (s) · fase 5"], ["B6", "EIXO = PÊNDULO + ACERTO"], ["B7", "🎲 SORTEIO · dado do relojoeiro"]].forEach(function (x) { txt(x[0], x[1]); });
      g("C4:C7").format.horizontalAlignment = "Center";
      pinta("C4", "#E1F1F1", "#0B2545", true); g("C4").numberFormat = [["#,##0"]];
      pinta("C5", EST.mos.vazio[0], "#0B2545", true); g("C5").values = [[0]]; g("C5").numberFormat = [['+0" s";-0" s";0" s"']];
      pinta("C6", "#F3E9D2", "#0B2545", true); g("C6").numberFormat = [["#,##0"]];
      pinta("C7", EST.mos.vazio[0], "#9C5700", true); g("C7").numberFormat = [["#,##0"]];
      [["E3", "HORA"], ["G3", "MIN"], ["I3", "SEG"], ["K3", "DIA"], ["L3", "SEM"], ["M3", "LUA"]].forEach(function (x) { txt(x[0], x[1]); pinta(x[0], null, "#9FB3C8", true, 8); g(x[0]).format.horizontalAlignment = "Center"; });
      txt("F4", ":"); txt("H4", ":"); pinta("F4:H4", null, "#D9A441", true, 22); g("F4:H4").format.horizontalAlignment = "Center";
      [CEL.HORA, CEL.MIN, CEL.SEG, CEL.DIA, CEL.SEM, CEL.LUA].forEach(function (a, i) {
        var r = pinta(a, i < 3 ? EST.pal.vazio[0] : "#2C2C2C", EST.pal.vazio[1], true, i < 3 ? 22 : 14); r.format.font.name = "Consolas"; r.format.horizontalAlignment = "Center"; r.numberFormat = [["00"]]; moldura(a, "#D9A441", "Dash"); });
      g(CEL.SEM).numberFormat = [['0']]; g(CEL.LUA).numberFormat = [['0']];
      txt("E5", "PAINEL DE PALHETAS DA ESTAÇÃO"); pinta("E5", null, "#9FB3C8", false, 8);
      txt("K5", "dia · semana (1 = dom) · lua (0 nova, 4 cheia)"); pinta("K5", null, "#9FB3C8", false, 8);
      g("A7:T7").format.borders.getItem("EdgeBottom").style = "Continuous"; g("A7:T7").format.borders.getItem("EdgeBottom").color = "#D9A441";
      // zonas
      for (var k = 1; k <= 7; k++) { var z = ZONAS[k], b = g("B" + z.lin + ":T" + z.lin); b.values = [["🔒 FASE " + k + " · " + z.nome].concat(serie(18, function () { return ""; }))]; b.format.fill.color = "#7F8C8D"; b.format.font.color = "#FFFFFF"; b.format.font.bold = true; b.format.font.size = 11; g(z.lin + ":" + z.lin).format.rowHeight = 21; }
      // fase 1 e 2: fusos
      txt("B10", "CIDADE"); txt("B11", "FUSO (h) em relação a nós"); txt("B12", "HORA LÁ · fase 1"); txt("B13", "BADALADAS LÁ · fase 2");
      pinta("C10:H10", "#E8EEF6", "#1F3A5F", true, 8); g("C10:H10").format.wrapText = true; g("10:10").format.rowHeight = 26;
      pinta("C11:H11", "#E8EEF6", "#1F3A5F", true); g("C11:H11").numberFormat = mat("C11:H11", '+0;-0;0');
      var f12 = pinta("C12:H12", EST.pal.vazio[0], EST.pal.vazio[1], true, 13); f12.format.font.name = "Consolas"; f12.numberFormat = mat("C12:H12", "00");
      pinta("C13:H13", EST.mos.vazio[0], EST.mos.vazio[1], true); g("C13:H13").numberFormat = mat("C13:H13", '0" 🔔"');
      g("C10:H13").format.horizontalAlignment = "Center";
      // fase 2: carrilhão
      txt("B16", "BADALADAS (último toque das horas)"); txt("B17", "QUARTOS (frases do último carrilhão)");
      pinta("C16:C17", EST.mos.vazio[0], EST.mos.vazio[1], true, 12); g(CEL.BAD).numberFormat = [['0" 🔔"']]; g(CEL.QUA).numberFormat = [['0" ♪"']];
      // fase 3: catraca e corda
      [["B21", "TIQUE (dentes da catraca)"], ["B22", "GIRO DA CONTRA-RODA · do Mestre"], ["B23", "VOLTAS COMPLETAS (contador)"], ["B24", "QUEDA DO PESO (cm por dia)"], ["B25", "CM POR VOLTA DA MANIVELA"], ["B26", "VOLTAS DE CORDA (a semana)"]].forEach(function (x) { txt(x[0], x[1]); });
      pinta(CEL.TIQ, EST.mos.vazio[0], EST.mos.vazio[1], true); g(CEL.TIQ).numberFormat = [["#,##0"]];
      pinta(CEL.GIRO, "#F3E9D2", "#0B2545"); g(CEL.GIRO).numberFormat = [['0.00" v"']];
      pinta(CEL.VOL, "#1B1B1B", "#F3E9D2", true); g(CEL.VOL).numberFormat = [["0000"]]; g(CEL.VOL).format.font.name = "Consolas";
      pinta("C24:C25", "#E8EEF6", "#1F3A5F", true); g(CEL.Q).numberFormat = [['0.0']];
      pinta(CEL.COR, EST.mos.vazio[0], EST.mos.vazio[1], true); g(CEL.COR).numberFormat = [['0" v"']];
      // fase 4: calendário
      txt("B29", "O DIA 1 CAI NA (0 = domingo)"); txt("B30", "DIAS NO MÊS"); txt("B31", "LUA NOVA NO DIA");
      pinta("C29:C31", "#E8EEF6", "#1F3A5F", true);
      g("E30:K30").values = [DSEM]; pinta("E30:K30", "#117A65", "#FFFFFF", true, 9); g("E30:K30").format.horizontalAlignment = "Center";
      pinta(CEL.CALA, "#FDFEFE", "#0B2545", true, 11); g(CEL.CALA).format.horizontalAlignment = "Center";
      var gc = g("E30:K36"); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = gc.format.borders.getItem(b); x.style = "Continuous"; x.color = "#A9CCE3"; });
      txt("E37", "o calendário derrama daqui ↖ (E31) · deixe E31:K36 livre"); pinta("E37", null, "#7F8C8D"); g("E37").format.font.italic = true; g("E37").format.font.size = 8;
      // fase 5: telégrafo e pêndulo
      txt("B40", "ESTAÇÃO"); txt("B41", "ATRASO DA TORRE (s)"); txt("B42", "BALANÇO DO MOTOR (°)"); txt("B43", "LIMITE DO BATENTE (°)"); txt("B44", "BATENTE (ângulo do pêndulo)");
      pinta("C40:K40", "#E8EEF6", "#1F6F8B", true, 7); g("C40:K40").format.wrapText = true; g("40:40").format.rowHeight = 30;
      pinta("C41:K41", "#FDF2E9", "#784212", true); g("C40:K41").format.horizontalAlignment = "Center";
      pinta(CEL.BAL, "#E1F1F1", "#0B2545"); g(CEL.BAL).numberFormat = [['0.0"°"']]; pinta(CEL.LIM, "#E8EEF6", "#1F3A5F", true); g(CEL.LIM).numberFormat = [['0"°"']];
      pinta(CEL.BAT, EST.mos.vazio[0], EST.mos.vazio[1], true); g(CEL.BAT).numberFormat = [['0.0"°"']];
      // fase 6: carrossel
      txt("B48", "GANCHO"); txt("B49", "TRILHO (número = boneco)"); txt("B50", "luz dos ganchos vazios");
      txt("B51", "NO TRILHO (bonecos que desfilam)"); txt("B52", "VEZ (de 1 até o nº de bonecos)"); txt("B53", "JANELA LESTE (do menor ao maior)"); txt("B54", "JANELA OESTE (do maior ao menor)"); txt("B55", "LÂMPADAS (ganchos vazios)");
      pinta("C48:N48", "#E8EEF6", "#7F8C8D", true, 8); pinta("C49:N49", "#FDF2E9", "#A0442F", true); g("C48:N50").format.horizontalAlignment = "Center"; g("50:50").format.rowHeight = 24;
      pinta("C51:C55", EST.mos.vazio[0], EST.mos.vazio[1], true); g(CEL.NT).numberFormat = [['0" 🎎"']]; g(CEL.VEZ).numberFormat = [['0"ª"']]; g(CEL.LAM).numberFormat = [['0" 💡"']];
      // fase 7: virada
      txt("B58", "AUTÔMATO"); txt("B59", "VOTOS DA VILA"); txt("B60", "ORDEM NO DESFILE"); txt("B61", "RESTAM (s) até a meia-noite");
      pinta("C58:N58", "#E8EEF6", "#922B21", true, 7); g("C58:N58").format.wrapText = true; g("58:58").format.rowHeight = 30;
      pinta("C59:N59", "#FDF2E9", "#922B21", true); pinta("C60:N60", EST.mos.vazio[0], EST.mos.vazio[1], true); g("C60:N60").numberFormat = mat("C60:N60", '0"º"');
      g("C58:N60").format.horizontalAlignment = "Center";
      pinta(CEL.RES, EST.mos.vazio[0], EST.mos.vazio[1], true); g(CEL.RES).numberFormat = [["#,##0"]];
      // o segredo do Barão (escondido atrás do retrato)
      txt("P22", "⚙️ MOSTRADOR DO BARÃO (10 horas de 100 minutos)"); txt("P23", "HORA DO BARÃO (0 a 9)"); txt("P24", "MINUTO DO BARÃO (0 a 99)");
      pinta("P22:T24", "#F5EEF8", "#5B2C83"); g("P22").format.font.bold = true; g("P22").format.font.size = 8;
      pinta("S23:S24", EST.mos.vazio[0], EST.mos.vazio[1], true);
      g("B9:B66").format.font.color = "#0B2545"; ZONAS.forEach(function (z) { if (z) g("B" + z.lin).format.font.color = "#FFFFFF"; });
      // dados do mundo e fórmulas do Mestre
      dadosBase(M).forEach(function (d) { g(d.end).values = [[d.v]]; });
      g(CEL.PEN).values = [[INICIAL[1](M)]];
      formulasBase().forEach(function (d) { g(d.end).formulas = [[d.f]]; });
      await ctx.sync();
      var nm = wb.names.getItemOrNullObject("EIXO"); await ctx.sync(); if (!nm.isNullObject) { nm.delete(); await ctx.sync(); }
      wb.names.add("EIXO", g(CEL.EIXO));
      // calendário vivo: dia de hoje (do aluno) em dourado; fora do mês em cinza; coluna da semana acesa
      function cf(a, f, fill, cor) { var x = g(a).conditionalFormats.add(Excel.ConditionalFormatType.custom); x.custom.rule.formula = f; if (fill) x.custom.format.fill.color = fill; if (cor) x.custom.format.font.color = cor; return x; }
      cf(CEL.CALA, "=AND(ISNUMBER(E31),E31=$K$4)", "#F1C40F", "#1B1B1B");
      cf(CEL.CALA, "=AND(ISNUMBER(E31),OR(E31<1,E31>$C$30))", null, "#D5D8DC");
      cf("E30:K30", "=COLUMN()-4=$L$4", "#F1C40F", "#1B1B1B");
      cf("C49:N49", "=C49=\"" + CONSERTO + "\"", "#FADBD8", "#922B21");
      try { ws.freezePanes.freezeRows(7); } catch (e) {}
      g(CEL.HORA).select();
      await ctx.sync();
    });
    st.montada = true; st.aberta = {}; st.e = INICIAL[1](M); salva(); tinta = {}; cache = {};
    await criaCena();
  }
  async function abreZona(k) {
    if (st.aberta[k]) return;
    var z = ZONAS[k];
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), b = ws.getRange("B" + z.lin + ":T" + z.lin);
      b.values = [[FASES[k].ic + " FASE " + k + " · " + z.nome + " · " + FASES[k].regra].concat(serie(18, function () { return ""; }))]; b.format.fill.color = FASES[k].cor;
      await ctx.sync();
    });
    st.aberta[k] = true; salva();
  }
  // o Mestre monta as fases anteriores que ficaram vazias (professor ou fase pulada)
  async function completaAnteriores(k) {
    var L = await le(), forms = [];
    for (var j = 1; j < k; j++) solucao(j).forEach(function (s) { if (L.f(s.end) === "" && L.v(s.end) === "") forms.push(s); });
    if (forms.length) await escreve(null, forms);
  }
  async function prepara(k, refaz) {
    if (refaz || !st.montada || !(await existe())) await monta();
    else await geometria();
    for (var j = 1; j <= k; j++) await abreZona(j);
    await completaAnteriores(k);
  }

  // ============================================================ PINTOR DAS PEÇAS (só o que mudou)
  var tinta = {};
  async function pintaPecas(J) {
    var mud = [];
    J.pecas.forEach(function (p) { var cor = EST[p.t][p.st], k = p.end + (p.t === "cal" ? "h" : ""), s = cor.join(); if (tinta[k] !== s) { tinta[k] = s; mud.push([p.t === "cal" ? "E30:K30" : p.end, cor]); } });
    if (!mud.length) return;
    await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA); mud.forEach(function (x) { var r = ws.getRange(x[0]); r.format.fill.color = x[1][0]; r.format.font.color = x[1][1]; }); await ctx.sync(); }).catch(function () {});
  }

  // ============================================================ CENA NA PLANILHA (formas do Office.js)
  var GEO = null, cache = {};
  function TIPO(n) { var m = { ellipse: "Ellipse", rectangle: "Rectangle", gear9: "Gear9", gear6: "Gear6", star5: "Star5", roundRectangle: "RoundRectangle" }; return (Excel.GeometricShapeType && Excel.GeometricShapeType[n]) || m[n]; }
  async function geometria() {
    if (GEO) return GEO;
    var ends = { dial: "O2:R7", sino: "E15:J18", eng: "E20:J26", peso: "K20:L26", lua: "M31:N35", pend: "M40:P45", portas: "E51:J55", cont: "E61:J62", desf: "C63:N65", ret: "P21:T25" };
    GEO = await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), rs = {}, lamp = [];
      Object.keys(ends).forEach(function (k) { rs[k] = ws.getRange(ends[k]); rs[k].load("left,top,width,height"); });
      for (var j = 0; j < 12; j++) { var r = ws.getRange(A(LIN.lamp, 3 + j)); r.load("left,top,width,height"); lamp.push(r); }
      await ctx.sync();
      var o = {}; Object.keys(rs).forEach(function (k) { var r = rs[k]; o[k] = { l: r.left, t: r.top, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      o.lamp = lamp.map(function (r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
      return o;
    });
    return GEO;
  }
  function caixa(s, x, y, w, h) { s.left = x - w / 2; s.top = y - h / 2; s.width = w; s.height = h; }
  function txtBox(ws, nome, t, x, y, w, h, tam, fundo, cor) {
    var s = ws.shapes.addTextBox(t); s.name = nome; caixa(s, x, y, w, h);
    if (fundo) s.fill.setSolidColor(fundo); else s.fill.clear(); try { s.lineFormat.visible = false; } catch (e) {}
    try { s.textFrame.textRange.font.size = tam || 12; s.textFrame.textRange.font.color = cor || "#1B1B1B"; s.textFrame.textRange.font.bold = true; s.textFrame.horizontalAlignment = "Center"; s.textFrame.verticalAlignment = "Middle"; s.textFrame.leftMargin = 0; s.textFrame.rightMargin = 0; s.textFrame.topMargin = 0; s.textFrame.bottomMargin = 0; } catch (e) {}
    return s;
  }
  function geo(ws, nome, tipo, x, y, w, h, cor, linha) { var s = ws.shapes.addGeometricShape(TIPO(tipo)); s.name = nome; caixa(s, x, y, w, h); if (cor) s.fill.setSolidColor(cor); else s.fill.clear(); try { if (linha) s.lineFormat.color = linha; else s.lineFormat.visible = false; } catch (e) {} return s; }
  async function criaCena() {
    GEO = null; var G = await geometria();
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), sh = ws.shapes.load("items/name"); await ctx.sync();
      sh.items.forEach(function (s) { if (s.name.indexOf("rlg_") === 0) s.delete(); }); await ctx.sync();
      var d = G.dial, r = Math.min(d.w, d.h) / 2 - 4;
      geo(ws, "rlg_mostr", "ellipse", d.x, d.y, 2 * r, 2 * r, "#F8F1E0", "#D9A441");
      for (var i = 1; i <= 12; i++) { var a = i * Math.PI / 6; txtBox(ws, "rlg_n" + i, String(i), d.x + (r - 10) * Math.sin(a), d.y - (r - 10) * Math.cos(a), 16, 12, 8, null, "#3B2A1A"); }
      geo(ws, "rlg_ph", "rectangle", d.x, d.y - r * 0.25, 4, r * 0.5, "#1B1B1B"); geo(ws, "rlg_pm", "rectangle", d.x, d.y - r * 0.4, 3, r * 0.8, "#1B1B1B");
      geo(ws, "rlg_ps", "rectangle", d.x, d.y - r * 0.42, 1.5, r * 0.85, "#C0392B"); geo(ws, "rlg_pc", "ellipse", d.x, d.y, 7, 7, "#D9A441");
      var sn = G.sino; txtBox(ws, "rlg_sino", "🔔", sn.l + 40, sn.y, 54, 54, 34); for (i = 1; i <= 4; i++) txtBox(ws, "rlg_q" + i, "🔔", sn.l + 90 + i * 30, sn.y + 6, 24, 24, 15);
      var e = G.eng; geo(ws, "rlg_g1", "gear9", e.l + 50, e.y, 78, 78, "#B7950B", "#7E5109"); geo(ws, "rlg_g2", "gear9", e.l + 112, e.y - 22, 42, 42, "#7F8C8D", "#424949"); geo(ws, "rlg_g3", "gear6", e.l + 112, e.y + 30, 46, 46, "#A04000", "#6E2C00");
      var p = G.peso; geo(ws, "rlg_chao", "rectangle", p.x, p.t + p.h - 3, p.w - 10, 4, "#5D4037"); geo(ws, "rlg_corda", "rectangle", p.x, p.t + 10, 2, 18, "#7F8C8D"); geo(ws, "rlg_peso", "rectangle", p.x, p.t + 26, 26, 18, "#2C3E50", "#D9A441");
      txtBox(ws, "rlg_lua", "🌑", G.lua.x, G.lua.y, 60, 60, 38, "#0B1D33");
      var pe = G.pend; geo(ws, "rlg_cx1", "rectangle", pe.x - 52, pe.t + pe.h / 2, 3, pe.h - 8, "#7E5109"); geo(ws, "rlg_cx2", "rectangle", pe.x + 52, pe.t + pe.h / 2, 3, pe.h - 8, "#7E5109");
      geo(ws, "rlg_haste", "rectangle", pe.x, pe.t + 40, 3, 70, "#7E5109"); geo(ws, "rlg_bola", "ellipse", pe.x, pe.t + 76, 18, 18, "#D9A441", "#7E5109");
      var po = G.portas; txtBox(ws, "rlg_leste", "🚪", po.l + 40, po.y, 56, 64, 30, "#FDEBD0"); txtBox(ws, "rlg_oeste", "🚪", po.l + 110, po.y, 56, 64, 30, "#FDEBD0");
      txtBox(ws, "rlg_lt", "LESTE", po.l + 40, po.t + 6, 56, 12, 7, null, "#A0442F"); txtBox(ws, "rlg_ot", "OESTE", po.l + 110, po.t + 6, 56, 12, 7, null, "#A0442F");
      G.lamp.forEach(function (l, j) { var s = txtBox(ws, "rlg_l" + j, "💡", l.x, l.y, 18, 18, 11); s.visible = false; });
      txtBox(ws, "rlg_cont", "--:--:--", G.cont.x, G.cont.y, 190, 34, 22, "#0B1D33", "#FFD447");
      for (i = 0; i < 12; i++) txtBox(ws, "rlg_d" + i, BONECOS[M.aut[i]][0], G.desf.l + 14 + i * 28, G.desf.y, 24, 24, 15);
      var rt = txtBox(ws, "rlg_barao", "🖼️\nO BARÃO DE NEBLINA\n1926", G.ret.x, G.ret.y, G.ret.w + 4, G.ret.h + 4, 11, "#5D4037", "#F3E9D2");
      try { rt.lineFormat.visible = true; rt.lineFormat.color = "#D9A441"; rt.lineFormat.weight = 4; } catch (e2) {}
      await ctx.sync();
    }).catch(function () { /* sem formas nesta versão do Excel: o jogo segue pelas células e pelo painel */ });
    cache = {};
  }
  // calcula a posição de cada forma a partir das peças do aluno
  function alvoCena(L, J) {
    var G = GEO; if (!G) return {};
    var o = {}, v = function (id) { return num(L.v(CEL[id])); };
    var H = v("HORA"), Mi = v("MIN"), S = v("SEG"), d = G.dial, r = Math.min(d.w, d.h) / 2 - 4;
    function ponteiro(nome, ang, comp, larg, ok) { var a = ang * Math.PI / 180; o[nome] = { left: d.x + comp / 2 * Math.sin(a) - larg / 2, top: d.y - comp / 2 * Math.cos(a) - comp / 2, rotation: mod(ang, 360), cor: ok ? null : "#C0392B" }; }
    ponteiro("rlg_ph", isFinite(H) ? (mod(H, 12) + (isFinite(Mi) ? Mi : 0) / 60) * 30 : 180, r * 0.5, 4, isFinite(H));
    ponteiro("rlg_pm", isFinite(Mi) ? (Mi + (isFinite(S) ? S : 0) / 60) * 6 : 180, r * 0.8, 3, isFinite(Mi));
    ponteiro("rlg_ps", isFinite(S) ? S * 6 : 180, r * 0.85, 1.5, isFinite(S));
    var tq = v("TIQ"), gi = num(L.v(CEL.GIRO));
    if (isFinite(tq)) o.rlg_g2 = { rotation: mod(tq * 12, 360) };
    if (isFinite(gi)) { o.rlg_g3 = { rotation: mod(gi * 360, 360) }; o.rlg_g1 = { rotation: mod(-gi * 240, 360) }; }
    var lu = v("LUA"); o.rlg_lua = { text: isFinite(lu) && lu >= 0 && lu < 8 && lu === Math.round(lu) ? LUAS[lu] : "☁️" };
    var bat = v("BAT"), K = J.K, ang = isFinite(bat) ? bat : K.bal, pe = G.pend, Lh = 70, a2 = ang * Math.PI / 180, px = pe.x, py = pe.t + 6;
    o.rlg_haste = { left: px + Lh / 2 * Math.sin(a2) - 1.5, top: py + Lh / 2 * Math.cos(a2) - Lh / 2, rotation: mod(-ang, 360) };
    o.rlg_bola = { left: px + Lh * Math.sin(a2) - 9, top: py + Lh * Math.cos(a2) - 9, cor: Math.abs(ang) > K.lim + 1e-9 ? "#C0392B" : "#D9A441" };
    var les = v("LES"), oes = v("OES");
    o.rlg_leste = { text: isFinite(les) && BONECOS[les] ? BONECOS[les][0] : "🚪" }; o.rlg_oeste = { text: isFinite(oes) && BONECOS[oes] ? BONECOS[oes][0] : "🚪" };
    var lam = v("LAM"), ordemG = [], vaz = [], outros = []; K.tri.forEach(function (x, j) { (x === "" ? vaz : outros).push(j); }); ordemG = vaz.concat(outros);
    for (var j = 0; j < 12; j++) o["rlg_l" + j] = { visible: false };
    if (isFinite(lam)) for (j = 0; j < Math.min(12, Math.max(0, Math.round(lam))); j++) { var gj = ordemG[j], l = G.lamp[gj]; o["rlg_l" + j] = { visible: true, left: l.x - 9, top: l.y - 9, text: K.tri[gj] === "" ? "💡" : "🔥" }; }
    var res = v("RES"); o.rlg_cont = { text: isFinite(res) ? (res >= 86400 ? "24:00:00 ?!" : hms(res)) : "--:--:--" };
    var de = G.desf, usados = {};
    for (j = 0; j < 12; j++) { var oj = num(L.v(A(LIN.ord, 3 + j))); if (isFinite(oj) && oj >= 1 && oj <= 12) { var n = usados[oj] = (usados[oj] || 0) + 1; o["rlg_d" + j] = { left: de.l + 14 + (oj - 1) * 28 - 12, top: de.y - 12 - (n - 1) * 24 }; } else o["rlg_d" + j] = { left: de.l + 14 + j * 28 - 12, top: de.y + 4 }; }
    return o;
  }
  var cenaOcupada = false;
  async function atualizaCena(o, forca) {
    if (!GEO || cenaOcupada) return; cenaOcupada = true;
    var mud = Object.keys(o).filter(function (k) { var s = JSON.stringify(o[k]); if (!forca && cache[k] === s) return false; cache[k] = s; return true; });
    if (mud.length) await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), sh = ws.shapes.load("items/name"); await ctx.sync();
      var tem = {}; sh.items.forEach(function (s) { tem[s.name] = s; });
      mud.forEach(function (k) { var s = tem[k], x = o[k]; if (!s) return;
        if (x.left != null) s.left = x.left; if (x.top != null) s.top = x.top; if (x.rotation != null) s.rotation = x.rotation; if (x.visible != null) s.visible = x.visible;
        if (x.cor !== undefined) s.fill.setSolidColor(x.cor || (k === "rlg_bola" ? "#D9A441" : k === "rlg_ps" ? "#C0392B" : "#1B1B1B"));
        if (x.text != null) try { s.textFrame.textRange.text = x.text; } catch (e) {} });
      await ctx.sync();
    }).catch(function () { cache = {}; });
    cenaOcupada = false;
  }
  async function anim(nome, passos, ms) { // passos: lista de objetos de propriedades aplicados em sequência
    for (var i = 0; i < passos.length; i++) { var o = {}; o[nome] = passos[i]; await atualizaCena(o, true); await dorme(ms || 60); }
  }
  async function balancaSino(nome, n, fx) {
    for (var i = 0; i < n; i++) { dong(); if (fx) fx.sino = 18; await anim(nome, [{ rotation: 25 }, { rotation: 335 }], 120); if (fx && fx.conta) fx.conta(i + 1); await dorme(150); }
    await anim(nome, [{ rotation: 0 }], 10);
  }
  async function fogos(fx) {
    if (fx) fx.fogos = 140;
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), G = GEO, s = [];
      for (var i = 0; i < 10; i++) { var x = G.cont.l + Math.random() * 380, y = G.cont.t - 30 - Math.random() * 60, cor = ["#F1C40F", "#E74C3C", "#3498DB", "#2ECC71", "#9B59B6"][i % 5]; s.push(geo(ws, "rlgfx_" + i, "star5", x, y, 8, 8, cor)); }
      await ctx.sync();
      for (var f = 1; f <= 5; f++) { s.forEach(function (x) { x.width = 8 + f * 7; x.height = 8 + f * 7; x.left -= 3.5; x.top -= 3.5; }); pop(); await ctx.sync(); await dorme(70); }
      for (f = 1; f <= 4; f++) { s.forEach(function (x) { x.fill.transparency = f / 5; }); await ctx.sync(); await dorme(60); }
      s.forEach(function (x) { x.delete(); }); await ctx.sync();
    }).catch(function () {});
  }

  // ============================================================ PAINEL: A TORRE POR FORA (canvas)
  function desenha(cv, E, minha) {
    var W = 330, H = 270, dpr = window.devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
    var x = cv.getContext("2d"); x.scale(dpr, dpr);
    var ang = { h: 0, m: 0, s: 0 }, t = 0, part = [];
    function suave(a, alvo) { var d = mod(alvo - a + 180, 360) - 180; return a + d * 0.25; }
    function quadro() {
      if (!vivo(minha) || !document.body.contains(cv)) return;
      t++; var e = isFinite(E.e) ? E.e : 0, hv = mod(e, 86400) / 3600, dia = hv > 6.5 && hv < 18.5;
      var ce = x.createLinearGradient(0, 0, 0, H); ce.addColorStop(0, dia ? "#7FB3D5" : "#0B1D33"); ce.addColorStop(1, dia ? "#D6EAF8" : "#1B2A49"); x.fillStyle = ce; x.fillRect(0, 0, W, H);
      if (!dia) { x.fillStyle = "#FDFEFE"; for (var i = 0; i < 30; i++) x.fillRect((i * 97) % W, (i * 53) % 120, 1.5, 1.5); }
      var lu = E.v.LUA; // a lua que a peça do aluno manda mostrar
      x.font = "26px Segoe UI Emoji"; x.fillText(isFinite(lu) && lu >= 0 && lu < 8 && lu === Math.round(lu) ? LUAS[lu] : "☁️", 38, 52);
      x.fillStyle = "#2E4053"; x.beginPath(); x.moveTo(0, 200); x.lineTo(60, 150); x.lineTo(120, 190); x.lineTo(200, 140); x.lineTo(270, 185); x.lineTo(W, 160); x.lineTo(W, H); x.lineTo(0, H); x.fill();
      x.fillStyle = "#6E2C00"; x.fillRect(125, 70, 80, 170); x.fillStyle = "#4A235A"; x.beginPath(); x.moveTo(118, 72); x.lineTo(165, 22); x.lineTo(212, 72); x.fill();
      var sw = E.fx.sino > 0 ? Math.sin(t / 2) * 0.5 : 0; if (E.fx.sino > 0) E.fx.sino--; x.save(); x.translate(165, 48); x.rotate(sw); x.font = "18px Segoe UI Emoji"; x.fillText("🔔", -10, 8); x.restore();
      var cx = 165, cy = 112, r = 30; x.fillStyle = "#F8F1E0"; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = "#D9A441"; x.lineWidth = 3; x.stroke();
      for (i = 0; i < 12; i++) { var a = i * Math.PI / 6; x.fillStyle = "#3B2A1A"; x.fillRect(cx + (r - 5) * Math.sin(a) - 1, cy - (r - 5) * Math.cos(a) - 1, 2.5, 2.5); }
      var V = E.v, H2 = V.HORA, M2 = V.MIN, S2 = V.SEG;
      ang.h = suave(ang.h, isFinite(H2) ? (mod(H2, 12) + (isFinite(M2) ? M2 : 0) / 60) * 30 : 180); ang.m = suave(ang.m, isFinite(M2) ? M2 * 6 + (isFinite(S2) ? S2 / 10 : 0) : 180); ang.s = suave(ang.s, isFinite(S2) ? S2 * 6 : 180);
      function mao(g, l, w, c) { var a2 = g * Math.PI / 180; x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + l * Math.sin(a2), cy - l * Math.cos(a2)); x.stroke(); }
      mao(ang.h, 15, 3.5, isFinite(H2) ? "#1B1B1B" : "#C0392B"); mao(ang.m, 24, 2.5, isFinite(M2) ? "#1B1B1B" : "#C0392B"); mao(ang.s, 26, 1, "#C0392B");
      x.fillStyle = "#0B0B0B"; x.fillRect(135, 150, 60, 18); x.fillStyle = "#FFD447"; x.font = "bold 12px Consolas"; x.fillText(E.palhetas || "--:--:--", 138, 163);
      if (E.cont != null) { x.fillStyle = "#0B1D33"; x.fillRect(118, 176, 94, 22); x.fillStyle = "#FFD447"; x.font = "bold 14px Consolas"; x.fillText(E.cont, 122, 192); }
      x.fillStyle = "#566573"; x.fillRect(0, 238, W, 32); x.fillStyle = "#AEB6BF"; x.fillRect(0, 236, W, 3);
      if (E.fx.trem > 0) { var tx = W - (180 - E.fx.trem) * 3; x.font = "26px Segoe UI Emoji"; x.fillText("🚂🚃🚃", tx, 262); E.fx.trem--; }
      if (E.fx.canhao > 0) { x.fillStyle = "rgba(236,240,241," + E.fx.canhao / 60 + ")"; x.beginPath(); x.arc(40 + (60 - E.fx.canhao), 222 - (60 - E.fx.canhao) / 2, 8 + (60 - E.fx.canhao) / 3, 0, 7); x.fill(); E.fx.canhao--; }
      x.font = "16px Segoe UI Emoji"; x.fillText("💣", 20, 252);
      if (E.sol != null) { var ss = (mod(E.sol, 86400) / 3600 - 12) * 15 * Math.PI / 180; x.fillStyle = "#F0B27A"; x.beginPath(); x.arc(290, 252, 14, Math.PI, 0); x.fill(); x.strokeStyle = "#1B1B1B"; x.lineWidth = 2; x.beginPath(); x.moveTo(290, 252); x.lineTo(290 + 14 * Math.sin(ss), 252 - 14 * Math.cos(ss)); x.stroke(); x.fillStyle = "#F3E9D2"; x.font = "9px Segoe UI"; x.fillText("relógio de sol", 262, 236); }
      if (E.fx.fogos > 0) { if (E.fx.fogos % 12 === 0) for (var k = 0; k < 18; k++) part.push({ x: 60 + Math.random() * 210, y: 40 + Math.random() * 60, vx: Math.random() * 3 - 1.5, vy: Math.random() * 3 - 1.5, c: ["#F1C40F", "#E74C3C", "#3498DB", "#2ECC71", "#F5B7B1"][k % 5], v: 40 }); E.fx.fogos--; }
      part = part.filter(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.v--; x.fillStyle = p.c; x.fillRect(p.x, p.y, 2.5, 2.5); return p.v > 0; });
      x.fillStyle = "rgba(255,255,255,0.10)"; for (i = 0; i < 3; i++) { var fy = 150 + i * 28, fx2 = mod(t * (0.4 + i * 0.2) + i * 90, W + 200) - 200; x.fillRect(fx2, fy, 200, 14); }
      requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }
  function valoresDe(L) { var v = {}; ["HORA", "MIN", "SEG", "LUA", "RES"].forEach(function (k) { v[k] = num(L.v(CEL[k])); }); return v; }
  function palhetasTxt(L) { var p = function (id) { var x = L.v(CEL[id]); return typeof x === "number" ? (x === Math.round(x) ? String(x).padStart(2, "0") : "??") : "--"; }; return p("HORA") + ":" + p("MIN") + ":" + p("SEG"); }
  function lista(J) {
    var grupos = {}, h = "";
    J.pecas.forEach(function (p) {
      if (p.grupo) { var g = grupos[p.grupo] = grupos[p.grupo] || { n: 0, ok: 0, pior: null, nome: p.nome.replace(/ \d+$/, "") + " (" + (p.grupo === "OR" ? "12" : "6") + ")", ex: null }; g.n++; if (p.st === "ok") g.ok++; else if (!g.pior) { g.pior = p.st; g.ex = p; } return; }
      h += "<div>" + ICONE[p.st] + "<b>" + esc(p.nome) + "</b><span>" + esc(p.t === "cal" ? (p.st === "ok" ? "✔" : "") : typeof p.v === "number" ? nb(p.v) : p.v) + "</span></div>" + (p.porque ? "<small>" + esc(p.porque) + "</small>" : "");
    });
    Object.keys(grupos).forEach(function (k) { var g = grupos[k]; h += "<div>" + ICONE[g.pior || "ok"] + "<b>" + esc(g.nome) + "</b><span>" + g.ok + "/" + g.n + "</span></div>" + (g.ex && g.ex.porque ? "<small>" + esc(g.ex.end + ": " + g.ex.porque) + "</small>" : ""); });
    return h;
  }
  function instTxt(e) { return isFinite(e) ? "📍 DIA " + diaDe(e) + " · " + hms(e) : "📍 EIXO parado"; }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O RELÓGIO <span>DA ESTAÇÃO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🕰️ ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Vila Neblina · torre parada desde a guerra</div><div class="tarefa rl-maq" id="maq" style="font-size:15px"></div>' +
        '<ol class="passos"><li>A planilha é a casa das máquinas. Cada peça do relógio é uma FÓRMULA sobre o EIXO (os segundos desde a meia-noite do dia 1).</li>' +
        "<li>As peças reagem na hora: normal = certa · 🔴 errada · 🟣 número digitado (peça colada) · ⚫ quebrada (erro) · cinza = vazia.</li>" +
        "<li>Com tudo certo, ⚙️ DAR CORDA E TESTAR: o Mestre gira o tempo por meia-noite, meio-dia, segundos ímpares, semanas, meses… Peça bem feita acompanha qualquer instante.</li>" +
        "<li>7 fases, uma regra nova em cada. Pista −10. Cada giro de prova com avaria tira 10% da fase. Medalhas: 🥉 150 · 🥈 260 · 🥇 350.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + F.regra + (x.falhas ? " · " + x.falhas + " giro(s) com avaria" : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(1);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #5B2C83"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🖼️" : "🔒") + '</div><div class="tx"><b>BÔNUS · O SEGREDO DO BARÃO</b><small>vale ' + BONUS + ' pts · depois da fase 1 · "o Barão contava o dia de outro jeito"</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "★") + "</div></div>" +
      '<div class="etapa ' + (st.dado ? "feita" : "atual") + '" data-k="9" style="border-left:6px solid #1F6F8B"><div class="ic">🎲</div><div class="tx"><b>O DADO DO RELOJOEIRO</b><small>+' + DADO + ' pts · monte o sorteio da manivela em C7 e use o botão 🎲 em qualquer fase</small></div><div class="estado">' + (st.dado ? "+" + DADO : "☆") + "</div></div>" +
      '</div>' + (st.inicio ? '<div class="linha"><button class="sec" id="btZ">⏱️ RESETAR O TEMPO</button></div>' : "") +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    var bz = document.getElementById("btZ");
    if (bz) bz.onclick = function () { if (!bz.dataset.ok) { bz.dataset.ok = 1; bz.textContent = "⏱️ CONFIRMAR: VOLTAR A 60:00?"; return; } st.inicio = Date.now(); salva(); mapa(); };
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) bonus(); else if (k === 9) dadoInfo(); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Mestre Benedito: \"Cem anos, aprendiz. A torre parou e eu já não tenho mão firme. Cada peça que você montar é uma fórmula: se ela acompanhar o EIXO em qualquer instante, a vila ouve o sino na meia-noite do centenário.\"", i = 0; (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 16); })(); }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }
  // o dado vale com o dia inteiro: ALEATÓRIOENTRE(0;86399) ou (0;86400), também com 1 no começo e com a fórmula dentro de outra (o valor não é conferido: ele muda a cada cálculo)
  function dadoCerto(f) { return /RANDBETWEEN\(\$?[01],\$?(86399|86400)\)/.test(String(f).toUpperCase().replace(/\s/g, "").replace(/_XLFN\./g, "")); }
  function dadoInfo() {
    nova();
    R.innerHTML = PALCO.topo("O DADO <span>DO RELOJOEIRO</span>") + '<div class="caixa entra"><div class="rl-balao">O Mestre confere um relógio girando a manivela AO ACASO: quem acerta só os instantes que testou não fez um relógio.</div>' +
      '<ol class="passos"><li>Na célula C7 (🎲 SORTEIO) escreva =ALEATÓRIOENTRE(0;86399): um segundo qualquer do dia.</li><li>Aperte F9: o Excel sorteia de novo (ALEATÓRIOENTRE muda sozinho a cada cálculo).</li>' +
      "<li>Na montagem de qualquer fase, o botão 🎲 leva o relógio para o segundo sorteado. O dado vale +" + DADO + " pontos uma vez.</li><li>O PALCO não confere nada com o seu sorteio: ele testa com instantes que ele mesmo escolhe.</li></ol>" +
      '<div class="msg" id="mdado">' + (st.dado ? "✅ Dado montado: +" + DADO + "." : "Ainda não montado. Escreva a fórmula em C7 e aperte CONFERIR O DADO.") + '</div><div class="linha"><button class="sec" id="btM">◄ MAPA</button>' + (st.dado ? "" : '<button id="btCD">🎲 CONFERIR O DADO</button>') + '</div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    var bcd = document.getElementById("btCD"); // confere aqui mesmo: o PALCO lê a FÓRMULA de C7 (o valor muda a cada cálculo, por isso não é conferido)
    if (bcd) bcd.onclick = async function () {
      var ms = document.getElementById("mdado"), L;
      try { L = await le(); } catch (e) { ms.className = "msg erro"; ms.textContent = "Não achei a aba do relógio: abra uma fase (🔨) para o PALCO montar a torre e volte aqui."; return; }
      var f = String(L.f(CEL.SOR)).toUpperCase().replace(/\s/g, ""), v = num(L.v(CEL.SOR));
      if (!dadoCerto(f)) { ms.className = "msg erro"; ms.textContent = /RANDBETWEEN/.test(f) ? "Quase: o dado tem que sortear um segundo do dia inteiro, de 0 a 86399 (=ALEATÓRIOENTRE(0;86399))." : "Em C7 ainda não há o dado: escreva =ALEATÓRIOENTRE(0;86399) e aperte Enter."; PALCO.som("erro"); return; }
      st.dado = true; salva(); PALCO.som("ok"); ms.className = "msg ok"; ms.textContent = "✅ Dado montado: +" + DADO + ". Sorteou o segundo " + v + ". Na montagem de qualquer fase, o 🎲 leva o relógio até ele."; bcd.remove();
    };
  }

  // ============================================================ BRIEFING (exemplo resolvido)
  function exemploDe(k) {
    var e0 = INICIAL[k](M);
    if (k === 1) return ["Às 10:14:30 do dia 1, o EIXO vale " + nb(e0) + ".", "SEGUNDO (já montado pelo Mestre em I4): =MOD(EIXO;60) → resto de " + nb(e0) + " ÷ 60 = 30.",
      "Minutos inteiros desde a meia-noite: INT(" + nb(e0) + "/60) = " + nb(Math.floor(e0 / 60)) + ". A palheta MIN só tem 00 a 59: dê a volta em 60.", "HORA: as horas inteiras desde a meia-noite, com a volta em 24. Parede dos fusos (C12:H12): hora daqui (presa com $) + fuso da cidade, com a volta em 24; escreva uma e copie."];
    if (k === 2) return ["Ao meio-dia a HORA vale 12 e MOD(12;12) = 0: o sino ficaria mudo!", "O truque do ciclo que começa em 1: MOD(HORA − 1; 12) + 1. Às 12h: MOD(11;12)+1 = 12. À meia-noite: MOD(−1;12)+1 = 12. Às 13h: 1.",
      "QUARTOS: o carrilhão toca 1 frase às :15, 2 às :30, 3 às :45 e 4 na hora cheia. Use INT(MINUTO/15) e o mesmo truque com 4.", "BADALADAS LÁ (C13:H13): o mesmo truque para a hora de cada cidade, copiado."];
    if (k === 3) return ["A catraca anda 1 dente a cada 2 segundos, quando o pêndulo chega ao fim do balanço: TIQUE = INT(EIXO/2). Às 10:14:31 (EIXO " + nb(e0) + "), " + nb(e0 / 2) + " vira " + nb(Math.floor(e0 / 2)) + ".",
      "O GIRO da contra-roda é negativo (ela gira para trás): " + nb(-e0 / 90) + " voltas. O contador só mostra voltas TERMINADAS e sem sinal: " + nb(Math.floor(e0 / 90)) + ".",
      "Cuidado: INT(−4,5) = −5 (vai para baixo); ARRED.PARA.BAIXO(−4,5;0) = −4 (vai para o zero).", "CORDA: o peso desce QUEDA cm por dia e cada volta sobe CM. Para 7 dias: o MÍNIMO de voltas inteiras que dá conta da semana."];
    if (k === 4) return ["DIA: no dia 1 o EIXO vai de 0 a 86.399. INT(EIXO/86400) dá 0 no dia 1: some 1.", "SEMANA (1 = domingo … 7 = sábado): o dia 1 cai na coluna " + (M.des + 1) + " (deslocamento " + M.des + " em C29). Dê a volta em 7 com o truque do ciclo que começa em 1.",
      "CALENDÁRIO: em E31, =SEQUÊNCIA(6;7;início). Se o dia 1 cai na " + DSEM[M.des] + ", a primeira célula é o dia " + (1 - M.des) + " (fica cinza).", "LUA (0 = nova, 4 = cheia): (DIA − LUA NOVA) × 8 ÷ 29,53, arredondado para a fase mais perto, com a volta em 8."];
    if (k === 5) return ["Os telegramas dizem quantos segundos a torre está ATRASADA (C41:K41). O ACERTO em C5 soma isso ao PÊNDULO.", "Exemplo: 600, 602, 598, 601, 7200 → a média é 2.120 (puxada pelo 7200!); o do meio, depois de ordenar, é 601.",
      "Texto (LINHA CAÍDA) e vazio ficam de fora das funções estatísticas sozinhos.", "BATENTE: o motor empurra o pêndulo além do LIMITE (C43). Trave entre −LIMITE e +LIMITE com MÁXIMO (piso) e MÍNIMO (teto)."];
    if (k === 6) return ["Trilho com 12 ganchos: número = boneco; CONSERTO = boneco fora; vazio = gancho livre.", "NO TRILHO: quantos NÚMEROS há (só eles desfilam). Um boneco a cada 10 s: VEZ = MOD(INT(EIXO/10); NO TRILHO) + 1.",
      "JANELA LESTE: =MENOR(trilho; VEZ) (do menor para o maior). JANELA OESTE: =MAIOR(trilho; VEZ).", "LÂMPADAS: uma em cada gancho VAZIO (o do conserto não conta)."];
    return ["RESTAM: quanto falta para a próxima meia-noite. Às 23:59:50, faltam 10; à meia-noite, 0; um segundo depois, 86.399.", "MOD com número negativo dá a volta: MOD(−10;86400) = 86.390; MOD(0;86400) = 0.",
      "ORDEM NO DESFILE (C60:N60): =ORDEM.EQ(voto; $C$59:$N$59; 0). Empate: os dois ficam na mesma posição e a seguinte é pulada.", "Depois vem a GRANDE FINAL: todas as peças das 7 fases juntas, de 23:59:45 até 00:00:15."];
  }
  var FALAS = ["", "Primeiro o painel de palhetas da estação: HORA, MINUTO e SEGUNDO, e a parede com a hora de seis cidades. Palheta só tem cartão inteiro, e depois do último vem o primeiro.",
    "Agora o carrilhão. O sino conta as horas de 1 a 12, os quartos de 1 a 4. Na meia-noite do centenário ele não pode ficar mudo, aprendiz.",
    "A catraca, o contador da contra-roda e a corda. Engrenagem não tem meio dente nem volta pela metade: escolha bem como arredondar.",
    "A folhinha da estação e a lua. O calendário inteiro sai de uma fórmula só, e a lua precisa estar cheia na noite da festa.",
    "A torre nunca foi acertada. A Dona Zuleica trouxe os telegramas das estações da linha, mas tem estação com relógio maluco. E o pêndulo precisa de batente.",
    "O carrossel dos autômatos: a cada 10 segundos sai um boneco pela janela. Tem boneco no conserto e gancho vazio. Conte certo, senão a porta abre e não sai ninguém.",
    "A virada do centenário! A contagem regressiva, o desfile pela votação da vila e, depois, a GRANDE FINAL com tudo junto."];
  function briefing(k) {
    var minha = nova(), F = FASES[k], x = F_(k);
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    var ex = exemploDe(k);
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(F.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">' + esc(F.regra) + " · vale " + VALOR[k] + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + F.cor + '"><div class="rl-balao rl-maq" id="maq"></div>' +
      '<div class="dica" style="margin-top:8px"><b>EXEMPLO RESOLVIDO</b><br>' + ex.map(esc).join("<br>") + "</div>" +
      '<div class="dica" id="dz" style="margin-top:8px;display:' + (x.dica ? "" : "none") + '">💡 ' + esc(F.dica) + "</div>" +
      '</div><div class="linha"><button id="btGo">🔧 IR PARA A CASA DAS MÁQUINAS</button></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btD"' + (x.dica ? " disabled" : "") + ">💡 PISTA (−" + PISTA + ' pts)</button><button class="sec" id="btP">⏭ PULAR</button></div>' +
      '<div class="msg" id="m" style="display:none"></div>';
    PALCO.ligaSair();
    var mq = document.getElementById("maq"), i = 0, fala = "Mestre Benedito: " + FALAS[k]; (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = fala.slice(0, ++i); if (i < fala.length) setTimeout(escreveTx, 12); })();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btD").onclick = function () { x.dica = true; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btP").onclick = function () { pular(k); };
    document.getElementById("btGo").onclick = async function () {
      var b = this; b.disabled = true; var m = document.getElementById("m"); m.style.display = ""; m.className = "msg"; m.textContent = "Abrindo a casa das máquinas...";
      try { await prepara(k); if (st.fase[k] && st.fase[k].e != null) await vaiPara(st.fase[k].e); else await vaiPara(INICIAL[k](M)); await irPara(FASES[k].zona); }
      catch (e) { m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; b.disabled = false; return; }
      if (vivo(minha)) montagem(k);
    };
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }
  async function pular(k) {
    if (!confirm("O Mestre monta a fase " + k + " para você (0 ponto nesta fase). Continuar?")) return;
    var minha = nova(); R.innerHTML = PALCO.topo("O MESTRE <span>TRABALHA</span>") + '<div class="msg">Montando as peças da fase ' + k + "...</div>";
    try { await prepara(k); await escreve(null, solucao(k)); } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var x = F_(k); x.pulou = true; salva(); if (vivo(minha)) mapa();
  }

  // ============================================================ MONTAGEM (peças ao vivo e manivela)
  function montagem(k) {
    var minha = nova(), F = FASES[k], x = F_(k), E = { e: st.e, v: {}, fx: { sino: 0, trem: 0, canhao: 0, fogos: 0 }, palhetas: "", cont: null, sol: null };
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(F.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="sub">' + esc(F.regra) + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa lado" style="border-left:6px solid ' + F.cor + '"><canvas class="rl-canvas" id="cv"></canvas><div class="rl-inst" id="inst"></div>' +
      '<div class="rl-man"><button class="sec" data-d="-3600">−1 h</button><button class="sec" data-d="-60">−1 min</button><button class="sec" data-d="1">+1 s</button><button class="sec" data-d="60">+1 min</button><button class="sec" data-d="3600">+1 h</button><button class="sec" data-d="86400">+1 dia</button><button class="sec" id="btDado">🎲</button><button class="sec" id="btAnda">▶ andar</button></div>' +
      '<div class="rl-pecas" id="pc"></div><div class="msg" id="ms">Lendo a máquina...</div><div class="dica" id="dz" style="margin-top:6px;display:' + (x.dica ? "" : "none") + '">💡 ' + esc(F.dica) + "</div></div>" +
      '<div class="linha"><button id="btT" disabled>⚙️ DAR CORDA E TESTAR</button></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btIr">📍 IR PARA A ZONA</button><button class="sec" id="btD"' + (x.dica ? " disabled" : "") + ">💡 PISTA (−" + PISTA + ")</button><button class=\"sec\" id=\"btB\">📖 BRIEFING</button></div>" +
      '<div class="dica" style="font-size:11px">A manivela escreve no PÊNDULO e isso limpa o Ctrl+Z do Excel. Gire depois de editar.</div>';
    PALCO.ligaSair();
    desenha(document.getElementById("cv"), E, minha);
    document.getElementById("btM").onclick = mapa; document.getElementById("btB").onclick = function () { briefing(k); };
    document.getElementById("btIr").onclick = function () { irPara(F.zona); };
    document.getElementById("btD").onclick = function () { x.dica = true; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btT").onclick = function () { teste(k); };
    var ocupado = false, andando = 0;
    async function gira(alvo) { if (!isFinite(alvo) || alvo < 0) alvo = 0; ocupado = true; try { await vaiPara(alvo); x.e = alvo; salva(); } catch (e) {} ocupado = false; ler(); }
    R.querySelectorAll(".rl-man button[data-d]").forEach(function (b) { b.onclick = function () { gira((isFinite(st.e) ? st.e : 0) + (+b.dataset.d)); }; });
    document.getElementById("btDado").onclick = async function () {
      var L = await le(), v = num(L.v(CEL.SOR)), f = String(L.f(CEL.SOR)).toUpperCase().replace(/\s/g, ""), ms = document.getElementById("ms");
      if (!dadoCerto(f)) { ms.className = "msg"; ms.textContent = "Monte o dado em C7: =ALEATÓRIOENTRE(0;86399). Depois aperte F9 para sortear e clique em 🎲."; return; }
      if (!st.dado) { st.dado = true; salva(); PALCO.som("ok"); }
      gira((diaDe(isFinite(st.e) ? st.e : 0) - 1) * 86400 + mod(v, 86400));
    };
    document.getElementById("btAnda").onclick = async function () { if (andando) { andando = 0; return; } andando = 15; while (andando > 0 && vivo(minha)) { andando--; await gira(st.e + 60); await dorme(700); } andando = 0; };
    async function ler() {
      if (!vivo(minha)) return;
      try {
        var L = await le(); if (!vivo(minha)) return;
        var J = julga(L, k); E.e = J.e; E.v = valoresDe(L); E.palhetas = palhetasTxt(L); E.cont = k >= 7 && isFinite(E.v.RES) ? hms(E.v.RES) : null; E.sol = k === 5 ? num(L.v(CEL.PEN)) + M.verd : null;
        await pintaPecas(J); await atualizaCena(alvoCena(L, J));
        document.getElementById("inst").textContent = instTxt(J.e);
        document.getElementById("pc").innerHTML = lista({ pecas: J.pecas.filter(function (p) { return p.f === k; }) });
        var ant = J.pecas.filter(function (p) { return p.f < k && p.st !== "ok"; }), ms = document.getElementById("ms");
        var prontas = J.pecas.filter(function (p) { return p.f === k; }), okk = prontas.filter(function (p) { return p.st === "ok"; }).length;
        ms.className = "msg " + (J.tudo ? "ok" : ""); ms.textContent = J.tudo ? "Todas as peças certas neste instante. Gire a manivela para conferir outros, ou ⚙️ DAR CORDA E TESTAR." :
          ant.length ? "Peça de fase anterior com problema: " + ant[0].nome + " (" + ant[0].end + ") · " + (ant[0].porque || "") : okk + " de " + prontas.length + " peças certas neste instante." + (J.msgs[0] ? " " + J.msgs[0] : "");
        document.getElementById("btT").disabled = !J.tudo;
      } catch (e) { var m2 = document.getElementById("ms"); if (m2) { m2.className = "msg erro"; m2.textContent = "Erro ao ler a máquina: " + e.message; } }
    }
    PALCO.vigia(async function () { if (ocupado || andando) return; await ler(); }, 1100);
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    ler();
  }

  // ============================================================ GIRO DE PROVA
  async function teste(k, bonusMode) {
    var minha = nova(), F = bonusMode ? { nome: "O SEGREDO DO BARÃO", cor: "#5B2C83" } : FASES[k], x = bonusMode ? { tent: st.bfalhas + 1 } : F_(k), diario = [], falhas = [];
    if (!bonusMode) { x.tent++; salva(); }
    var passos = roteiro(bonusMode ? 8 : k, M, U, x.tent), E = { e: st.e, v: {}, fx: { sino: 0, trem: 0, canhao: 0, fogos: 0 }, palhetas: "", cont: null, sol: null };
    R.innerHTML = PALCO.topo("GIRO DE PROVA · <span>" + (bonusMode ? "BÔNUS" : "FASE " + k) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="sub">' + esc(F.nome) + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="rl-passos">' + passos.map(function (p, i) { return '<i id="ps' + i + '"></i>'; }).join("") + "</div>" +
      '<div class="caixa lado" style="border-left:6px solid ' + F.cor + '"><div class="rl-balao" id="bal">…</div><canvas class="rl-canvas" id="cv"></canvas><div class="rl-inst" id="inst"></div>' +
      '<div class="rl-pecas" id="pc"></div><div class="rl-diario" id="dia"></div></div><div class="linha"><button class="sec" id="btA">◄ PARAR O GIRO</button></div>';
    PALCO.ligaSair();
    desenha(document.getElementById("cv"), E, minha);
    var parou = false, mexeu = false; document.getElementById("btA").onclick = function () { parou = true; volta(); if (bonusMode) bonus(); else montagem(k); };
    // o giro troca dados da casa das máquinas (peso, folhinha, pêndulo, carrossel): parado ou com avaria, devolve tudo como estava
    async function volta() { if (!mexeu) return; mexeu = false; try { await escreve(dadosBase(M)); } catch (e) {} }
    function anota(t) { diario.unshift(t); var d = document.getElementById("dia"); if (d) d.innerHTML = diario.slice(0, 40).map(function (s) { return "<div>" + esc(s) + "</div>"; }).join(""); }
    function fala(t, quem) { var b = document.getElementById("bal"); if (b && t) { b.className = "rl-balao " + (quem || ""); b.textContent = (quem === "zu" ? "Dona Zuleica: " : quem === "bia" ? "Bia: " : "Mestre Benedito: ") + t; } }
    function marca(i, cls) { var el = document.getElementById("ps" + i); if (el) el.className = cls; }
    var ids = bonusMode ? ["BH", "BM"] : null, faseJ = bonusMode ? 0 : k;
    for (var i = 0; i < passos.length; i++) {
      if (parou || !vivo(minha)) { await volta(); return; }
      var p = passos[i]; marca(i, "a"); fala(p.fala, p.quem);
      try {
        if (p.set) { mexeu = true; await escreve(p.set); }
        if (p.e != null || p.p != null) await vaiPara(p.e, p.p);
        var L = await le(), J = julga(L, faseJ, ids);
        E.e = J.e; E.v = valoresDe(L); E.palhetas = palhetasTxt(L); E.cont = k >= 7 && isFinite(E.v.RES) ? hms(E.v.RES) : null; E.sol = k === 5 ? num(L.v(CEL.PEN)) + M.verd : null;
        document.getElementById("inst").textContent = instTxt(J.e);
        await pintaPecas(J); await atualizaCena(alvoCena(L, J));
        await efeito(p, L, J, E, fala);
        var ruins = J.pecas.filter(function (q) { return q.st !== "ok"; });
        document.getElementById("pc").innerHTML = lista(J);
        if (ruins.length) {
          marca(i, "x"); ruins.slice(0, 3).forEach(function (q) { anota("✖ " + instTxt(J.e).slice(3) + " · " + q.nome + " (" + q.end + "): " + (q.porque || q.st)); });
          falhas.push({ passo: i, pecas: ruins.map(function (q) { return q.id; }) }); PALCO.som("erro");
          fala("Avaria! " + ruins[0].nome + ": " + (ruins[0].porque || "não acompanhou"), "");
          await dorme(1600); break;
        }
        marca(i, "f"); if (p.fala) anota("✔ " + instTxt(J.e).slice(3) + " · " + p.fala.slice(0, 60));
        await dorme(p.rapido ? 250 : 700);
      } catch (e) { anota("Erro no Excel: " + e.message); falhas.push({ passo: i, erro: e.message }); break; }
    }
    await volta();
    if (parou || !vivo(minha)) return;
    var venceu = !falhas.length;
    if (bonusMode) {
      if (venceu) { st.bonus = Math.max(20, BONUS - 10 * st.bfalhas); salva(); PALCO.som("fim"); E.fx.fogos = 120; fala("O mostrador do Barão funciona! +" + st.bonus + " pontos. O segredo da torre é seu.", "bia"); }
      else { st.bfalhas++; salva(); }
    } else if (venceu) {
      x.venceu = true; if (resta() <= 0) x.meia = true; salva(); PALCO.som("fim"); E.fx.fogos = k === 7 ? 200 : 60;
      fala(k === 7 ? "A vila inteira ouviu as doze badaladas do centenário. O relógio é seu, aprendiz." : "Peças certas em todos os instantes. Fase " + k + " vencida: " + ptsF(k) + " pontos.", k === 7 ? "" : "bia");
    } else { x.falhas++; salva(); }
    var ln = document.getElementById("btA").parentNode;
    ln.innerHTML = venceu ? '<button id="btOk">' + (bonusMode ? "◄ MAPA" : k < 7 ? "PRÓXIMA FASE ▶" : "🏁 ENCERRAR") + '</button><button class="sec" id="btMp">◄ MAPA</button>'
      : '<button id="btOk">🔧 VOLTAR E CONSERTAR</button><button class="sec" id="btMp">◄ MAPA</button>';
    document.getElementById("btMp").onclick = mapa;
    document.getElementById("btOk").onclick = function () { if (!venceu) { if (bonusMode) bonus(); else montagem(k); } else if (bonusMode) mapa(); else if (k < 7) briefing(k + 1); else encerra(); };
  }
  async function efeito(p, L, J, E, fala) {
    var v = function (id) { return num(L.v(CEL[id])); };
    if (p.anim === "trem") { E.fx.trem = 180; apito(); await dorme(900); }
    if (p.anim === "virada") { E.fx.fogos = 40; await dorme(500); }
    if (p.anim === "sinos" || p.anim === "quartos") {
      var q = v("QUA"); if (isFinite(q) && q >= 1 && q <= 4 && (mod(v("MIN"), 15) === 0)) { var dur = carrilhao(q); for (var i = 1; i <= 4; i++) await anim("rlg_q" + i, [{ rotation: 20 }, { rotation: 340 }, { rotation: 0 }], 80); await dorme(Math.max(0, dur * 1000 - 1200)); }
      if (p.anim === "sinos") { var n = v("BAD"); if (isFinite(n) && n >= 0) { if (n === 0) fala("Silêncio... o sino não bateu nenhuma vez?!", "bia"); else await balancaSino("rlg_sino", Math.min(n, 15), { sino: 0, conta: function (c) { fala(c + "…", "bia"); E.fx.sino = 18; } }); } }
    }
    if (p.anim === "tique" || p.anim === "contra") await dorme(400);
    if (p.anim === "peso") { var cor = v("COR"), K = J.K, G = GEO;
      if (G) { var topo = G.peso.t + 26, fundo = G.peso.t + G.peso.h - 14, alt = fundo - topo;
        for (var d = 0; d <= 7; d++) { var fr = Math.min(1, d * K.Q / Math.max(1, (isFinite(cor) ? cor : 0) * K.CM)); await atualizaCena({ rlg_peso: { top: topo - 9 + fr * alt }, rlg_corda: { top: G.peso.t + 10, rotation: 0 } }, true); E.palhetas = "DIA " + (d + 1); await dorme(220); if (fr >= 1 && d < 7) { fala("CLONC! O peso bateu no chão no dia " + (d + 1) + ". O relógio parou antes do domingo.", "bia"); break; } }
        await atualizaCena({ rlg_peso: { top: topo - 9 } }, true); } }
    if (p.anim === "telegrama") { PALCO.som("ok"); await dorme(500); }
    if (p.anim === "canhao") { E.fx.canhao = 60; boom(); var tw = num(L.v(CEL.EIXO)); fala("BUM! E a torre marca " + hms(tw) + (Math.abs(mod(tw, 86400) - 43200) <= 5 ? ". Na hora!" : "... fora do meio-dia!"), "zu"); await dorme(1300); }
    if (p.anim === "pendulo") { var b = v("BAT"); if (isFinite(b) && Math.abs(b) > J.K.lim + 1e-9) { boom(); fala("TOC! O pêndulo bateu na caixa.", "mestre"); } await dorme(400); }
    if (p.anim === "carrossel") { var les = v("LES"); if (!isFinite(les)) fala("A porta abriu e... não saiu ninguém!", "bia"); else if (!p.rapido) fala("Saiu o " + (BONECOS[les] ? BONECOS[les][1] : "boneco " + les) + "!", "bia"); }
    if (p.anim === "fogos" || p.anim === "final") { if (v("RES") === 0) { await fogos(E.fx); if (p.anim === "final") { var cq = carrilhao(4); await dorme(cq * 1000); await balancaSino("rlg_sino", 12, { conta: function (c) { fala(c + "…", "bia"); E.fx.sino = 18; } }); } } else fala("A contagem não chegou a zero: nada de fogos!", "bia"); }
    if (p.anim === "desfile") await dorme(600);
  }

  // ============================================================ BÔNUS: O SEGREDO DO BARÃO
  function bonus() {
    var minha = nova();
    R.innerHTML = PALCO.topo("O SEGREDO <span>DO BARÃO</span>") + '<div class="caixa entra" style="border-left:6px solid #5B2C83"><div class="rl-balao rl-maq" id="maq"></div>' +
      '<ol class="passos"><li>Procure na casa das máquinas. Às vezes um quadro na parede é só um quadro… às vezes não.</li><li>O dia do Barão tinha 10 horas de 100 minutos: 1 hora do Barão = 8.640 segundos; 1 minuto do Barão = 86,4 segundos.</li>' +
      "<li>Monte as duas peças com a manivela de sempre (o EIXO). Elas também dão a volta: o dia do Barão recomeça à meia-noite.</li><li>Vale " + BONUS + " pontos (−10 por giro com avaria, mínimo 20).</li></ol>" +
      '<div class="msg" id="ms">' + (st.bonus != null ? "✅ Segredo descoberto: +" + st.bonus : "Procurando...") + '</div></div><div class="linha"><button id="btT" disabled>⚙️ TESTAR O MOSTRADOR DO BARÃO</button></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btIr">📍 IR PARA A CASA DAS MÁQUINAS</button></div>';
    PALCO.ligaSair();
    var mq = document.getElementById("maq"), i = 0, fala = "Mestre Benedito: O Barão dizia que o dia tem 10 horas. Ninguém nunca achou o mostrador dele... e o retrato dele está pendurado na casa das máquinas desde 1926."; (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = fala.slice(0, ++i); if (i < fala.length) setTimeout(escreveTx, 14); })();
    document.getElementById("btM").onclick = mapa; document.getElementById("btIr").onclick = async function () { try { await prepara(1); } catch (e) {} irPara("L20"); };
    document.getElementById("btT").onclick = function () { teste(8, true); };
    PALCO.vigia(async function () {
      if (!vivo(minha) || st.bonus != null) return;
      try { var L = await le(), achou = eForm(L.f(CEL.BH)) || eForm(L.f(CEL.BM)), J = julga(L, 0, ["BH", "BM"]), ms = document.getElementById("ms");
        if (achou) { ms.className = "msg " + (J.tudo ? "ok" : ""); ms.textContent = J.tudo ? "O mostrador escondido marca certo neste instante! Teste com a manivela do Barão." : "Você achou o mostrador! " + J.pecas.map(function (p) { return p.nome + ": " + ICONE[p.st]; }).join(" · "); document.getElementById("btT").disabled = !J.tudo; }
      } catch (e) {}
    }, 1200);
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DA FESTA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🕰️") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Relojoeiro da Estação." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: qual peça quase deixou o sino mudo?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "relogio", modo: "link", pontos: p, fases: st.fase, bonus: st.bonus, dado: st.dado } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
