// PALCO EXCEL · Encontro 17 · DESAFIO: A OBRA NO CALENDÁRIO (versão pelo link)
// Arquétipo: CRONOGRAMA VIVO / GANTT QUE SE REDESENHA (canteiro de obras). O aluno não responde a pedidos (E16), não conserta um sistema (E15)
// nem defende ondas (E14): ele CONSTRÓI o cronograma da creche do bairro com fórmulas de data, e o PALCO remarca a obra (datas, durações,
// folgas das equipes, feriados, vistoria) rodada após rodada. A cada rodada a faixa de calendário à direita se redesenha: barras douradas
// com o cronograma de verdade, colunas cinza nos fins de semana e feriados, 🚩 onde a fórmula do aluno marcou a data errada.
// Frase do jogo: o aluno monta o cronograma da obra da creche para que ele continue certo quando a construtora remarca tudo, e só consegue
// se usar DIATRABALHO, DIATRABALHO.INTL, DIATRABALHOTOTAL, FIMMÊS, DATAM e DATADIF do jeito certo.
// Prova de esforço: o PALCO não confere célula de resposta. Em 12 rodadas ele reescreve as entradas, lê as fórmulas e compara com o
// calendário calculado aqui (mesma regra do Excel). Data digitada cai na primeira rodada.
// Armadilhas: dias corridos (D+C), contar o dia do início, TÉRMINO+1 caindo no sábado, feriados sem $ (a lista anda ao copiar), código
// de folga digitado, DIATRABALHO comum para equipe que folga em outro dia, TÉRMINO−INÍCIO no lugar dos dias úteis, +30/+180 no lugar de
// FIMMÊS/DATAM, DATA(ANO;MÊS+6;DIA) que transborda no dia 31, /365 perto do aniversário (bissexto), "M" no lugar de "YM".
// Segredo: O DIA DO PAGAMENTO (último dia útil do mês: DIATRABALHO(FIMMÊS(E;0)+1;-1;feriados)).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); a creche do bairro e a equipe que depende do prazo (significado);
// uma linha "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de rodar (competência); a pista e cada ✗ fazem
// PERGUNTA, apontam a rodada e a etapa em que a data saiu errada e o que a fórmula deu (regulação).
// SENAI SP · capacidades técnicas: DIATRABALHO (com feriados e negativo), DIATRABALHO.INTL (código e texto de 7 dígitos),
// DIATRABALHOTOTAL, FIMMÊS, DATAM, DATADIF ("Y" e "YM"), referência absoluta, formato de data.
// Socioemocionais: atenção a detalhes, planejamento, pensamento crítico (desconfiar da data que "parece" certa), autonomia.
// Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e16_ceu.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
function eqN(a, b) { return typeof a === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }
function cel(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a)); var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function refs(f) {
  var out = [];
  norm(f).split('"').forEach(function (p, i) {
    if (i % 2) return;
    p.replace(/(^|[^A-Z0-9_.$])(\$?[A-Z]{1,3}\$?\d+)(:\$?[A-Z]{1,3}\$?\d+)?(?![A-Z0-9_(])/g, function (m, pre, a, b) {
      var x = cel(a), y = b ? cel(b.slice(1)) : x; out.push([Math.min(x[0], y[0]), Math.min(x[1], y[1]), Math.max(x[0], y[0]), Math.max(x[1], y[1])]); return m; });
  });
  return out;
}
function cita(f, a) { var c = cel(a); return refs(f).some(function (r) { return c[0] >= r[0] && c[0] <= r[2] && c[1] >= r[1] && c[1] <= r[3]; }); }
// a mesma fórmula copiada dr linhas para baixo (referências relativas andam, as com $ ficam)
function desloca(f, dr) {
  return norm(f).split('"').map(function (p, i) { if (i % 2) return p;
    return p.replace(/(^|[^A-Z0-9_.])(\$?)([A-Z]{1,3})(\$?)(\d+)(?![\d(])/g, function (m, pre, a, c, b, n) { return pre + a + c + b + (b ? n : +n + dr); }); }).join('"');
}
function colv(v) { return v.map(function (x) { return [x]; }); }

// ---------------------------------------------------------------- calendário (o mesmo do e17.js: número de série do Excel)
var EPO = Date.UTC(1899, 11, 30);
function d(dd, mm, aa) { return Math.round((Date.UTC(aa, mm - 1, dd) - EPO) / 864e5); }
function dmy(x) { var t = new Date(EPO + Math.round(x) * 864e5); return [t.getUTCDate(), t.getUTCMonth() + 1, t.getUTCFullYear()]; }
function dow(x) { return new Date(EPO + Math.round(x) * 864e5).getUTCDay(); }
var CODIGOS = { 1: [6, 0], 2: [0, 1], 3: [1, 2], 4: [2, 3], 5: [3, 4], 6: [4, 5], 7: [5, 6], 11: [0], 12: [1], 13: [2], 14: [3], 15: [4], 16: [5], 17: [6] };
function mascara(w) { if (w == null) w = 1; var m = [0, 0, 0, 0, 0, 0, 0]; if (typeof w === "string") { for (var i = 0; i < 7; i++) if (w.charAt(i) === "1") m[(i + 1) % 7] = 1; } else CODIGOS[w].forEach(function (k) { m[k] = 1; }); return m; }
function util(x, m, fer) { return !m[dow(x)] && (!fer || fer.indexOf(x) < 0); }
function diaTrab(s, n, fer, w) { var m = mascara(w), x = s, p = n > 0 ? 1 : -1, k = Math.abs(n); while (k > 0) { x += p; if (util(x, m, fer)) k--; } return x; }
function diasUteis(a, b, fer, w) { var m = mascara(w), p = a <= b ? 1 : -1, c = 0; for (var x = a; p > 0 ? x <= b : x >= b; x += p) if (util(x, m, fer)) c++; return p * c; }
function fimMes(x, k) { var t = dmy(x); return d(1, t[1] + k + 1, t[2]) - 1; }
function dataM(x, k) { var t = dmy(x), ult = dmy(d(1, t[1] + k + 1, t[2]) - 1)[0]; return d(Math.min(t[0], ult), t[1] + k, t[2]); }
function dataDif(a, b, un) { var A = dmy(a), B = dmy(b), mo = (B[2] - A[2]) * 12 + (B[1] - A[1]) - (B[0] < A[0] ? 1 : 0); return un === "M" ? mo : un === "Y" ? Math.floor(mo / 12) : un === "YM" ? mo % 12 : b - a; }
var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
function dois2(n) { return (n < 10 ? "0" : "") + n; }
function fd(x) { var t = dmy(x); return dois2(t[0]) + "/" + dois2(t[1]) + "/" + t[2]; }
var DT = "dd/mm/yyyy";

// ---------------------------------------------------------------- a obra
var ETAPAS = ["Fundação", "Estrutura", "Alvenaria", "Telhado", "Instalações", "Acabamento"], N = 6;
var FOLGAS = [1, 11, 17, 7, 2, "0000001", "1000001", "0000011", "0000111"];
function nomeFolga(w) {
  var m = mascara(w), D7 = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], v = [];
  [1, 2, 3, 4, 5, 6, 0].forEach(function (i) { if (m[i]) v.push(D7[i]); });
  return v.join("+");
}
var ABAS = [null, "OBRA 1 PRAZO", "OBRA 2 CORRENTE", "OBRA 3 FERIADOS", "OBRA 4 FOLGAS", "OBRA 5 DIAS ÚTEIS", "OBRA 6 MEDIÇÃO", "OBRA 7 VISTORIA", "OBRA 8 SEGREDO"];
// cabeçalho da tabela B7:G7 (vazio = coluna sem uso na fase)
var CAB = [null,
  ["ETAPA", "DIAS", "INÍCIO", "TÉRMINO", "", ""], ["ETAPA", "DIAS", "INÍCIO", "TÉRMINO", "", ""], ["ETAPA", "DIAS", "INÍCIO", "TÉRMINO", "", ""],
  ["ETAPA", "DIAS", "INÍCIO", "TÉRMINO", "FOLGA", ""], ["ETAPA", "", "INÍCIO", "TÉRMINO", "DIAS ÚTEIS", ""], ["ETAPA", "", "", "TÉRMINO", "MEDIÇÃO", "GARANTIA"],
  ["ETAPA", "", "", "TÉRMINO", "ANOS", "MESES"], ["ETAPA", "", "", "TÉRMINO", "PAGAMENTO", ""]];
var FER = [null, false, false, true, true, true, false, false, true];
function col(c) { return serie(N, function (i) { return c + (8 + i); }); }
function corrente() { var v = ["E8"]; for (var i = 1; i < N; i++) v.push("D" + (8 + i), "E" + (8 + i)); return v; }
function par(a, b) { var v = []; for (var i = 0; i < N; i++) v.push(a + (8 + i), b + (8 + i)); return v; }
// as células que o aluno escreve (na ordem em que o juiz olha)
var OUT = [null, col("E"), corrente(), corrente(), col("E"), col("F"), par("F", "G"), par("F", "G"), col("F")];
var TIPO = [null, { E: "d" }, { D: "d", E: "d" }, { D: "d", E: "d" }, { E: "d" }, { F: "n" }, { F: "d", G: "d" }, { F: "n", G: "n" }, { F: "d" }];
var LAB = [null, { E: "TÉRMINO" }, { D: "INÍCIO", E: "TÉRMINO" }, { D: "INÍCIO", E: "TÉRMINO" }, { E: "TÉRMINO" }, { F: "DIAS ÚTEIS" },
  { F: "MEDIÇÃO", G: "GARANTIA" }, { F: "ANOS", G: "MESES" }, { F: "PAGAMENTO" }];
function rotulo(k, a) { var c = cel(a); return LAB[k][a.charAt(0)] + " · " + ETAPAS[c[0] - 8]; }
function fv(v, t) {
  if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
  if (typeof v === "number") return t === "d" && v > 1000 ? fd(v) : String(Math.round(v * 100) / 100).replace(".", ",");
  return v === "" || v == null ? "(vazio)" : String(v);
}
// células que a fórmula da linha tem que citar
function CITA(k, a) {
  var r = cel(a)[0], c = a.charAt(0);
  if (k === 1) return ["C" + r, "D" + r];
  if (k === 2 || k === 3) return c === "D" ? ["E" + (r - 1)] : ["C" + r, "D" + r];
  if (k === 4) return ["C" + r, "D" + r]; // a folga (F) fica com a armadilha "onze"
  if (k === 5) return ["D" + r, "E" + r];
  // fase 7: a vistoria (K8) fica com a armadilha "rel" (sem $)
  return ["E" + r];
}

// ---------------------------------------------------------------- as rodadas (cada rodada remarca a obra)
function segunda(g) { return d(1, 3, 2027) + 7 * g.ent(0, 34); }
function feriados(g, a, b, n, fixos) {
  var v = (fixos || []).slice(), t = 0;
  while (v.length < n && t++ < 800) { var x = g.ent(a, b); if (dow(x) % 6 && v.indexOf(x) < 0) v.push(x); }
  return v.sort(function (p, q) { return p - q; });
}
function ultimoUtil(m, y, fer) { return diaTrab(d(1, m + 1, y), -1, fer); }
function gera(k, g) {
  var B = segunda(g), e = { k: k };
  if (k === 1) { e.C = serie(N, function () { return g.ent(3, 9); }); e.D = serie(N, function () { return B + g.ent(0, 20); }); }
  if (k === 2 || k === 3) { e.D = [B + g.ent(0, 4)]; e.C = serie(N, function () { return g.ent(2, 6); }); if (k === 3) e.fer = feriados(g, B + 3, B + 48, 6); }
  if (k === 4) { e.C = serie(N, function () { return g.ent(3, 8); }); e.D = serie(N, function () { return B + g.ent(0, 18); }); e.F = g.emb(FOLGAS.slice()).slice(0, N); e.fer = feriados(g, B + 2, B + 32, 6); }
  if (k === 5) { e.D = serie(N, function () { return B + g.ent(0, 10); }); e.E = e.D.map(function (x) { return x + g.ent(6, 40); }); e.fer = feriados(g, B, B + 50, 6); }
  if (k === 6) {
    var L31 = [1, 3, 5, 7, 8, 10, 12];
    e.E = g.emb(serie(N, function (i) { return i < 3 ? d(g.ent(29, 31), g.um(L31), 2027) : d(g.ent(1, 28), g.ent(1, 12), 2027); }));
  }
  if (k === 7) {
    var vd = g.ent(1, 28), vm = g.ent(1, 12), vy = 2027; e.vis = d(vd, vm, vy);
    var tipos = g.emb(["a", "b", "c", "c", "x", "x"]);
    e.E = tipos.map(function (t) {
      var n = g.ent(4, 8), ani = d(vd, vm, vy - n);
      if (t === "a") return ani + 1;
      if (t === "b") return ani - g.ent(1, 20);
      if (t === "c") return ani + g.ent(2, 40);
      return d(g.ent(1, 28), g.ent(1, 12), g.ent(2018, 2025));
    });
  }
  if (k === 8) {
    var y = g.ent(2027, 2029), m = g.ent(1, 11), fx = [];
    e.E = serie(N, function () { return d(g.ent(1, 28), m + g.ent(0, 1), y); });
    if (g.r() < 0.7) fx.push(ultimoUtil(m + g.ent(0, 1), y, null));
    e.fer = feriados(g, d(1, m, y), d(1, m + 2, y) - 1, 6, fx);
    e.mes = MES[m - 1] + " e " + MES[m] + " de " + y;
  }
  return e;
}
// o cronograma calculado (m = null: o certo; m = nome de um jeito errado comum)
function calc(k, e, m) {
  var T = {}, i, r;
  if (k === 1) for (i = 0; i < N; i++) T["E" + (8 + i)] = m === "corr" ? e.D[i] + e.C[i] : m === "conta1" ? diaTrab(e.D[i], e.C[i] - 1) : diaTrab(e.D[i], e.C[i]);
  if (k === 2 || k === 3) {
    var f3 = k === 3 && m !== "semFer" ? e.fer : null, Di = e.D[0];
    for (i = 0; i < N; i++) {
      r = 8 + i;
      if (i > 0) { var Ea = T["E" + (r - 1)]; Di = m === "mais1" ? Ea + 1 : m === "mesmo" ? Ea : diaTrab(Ea, 1, m === "rel" ? e.fer.slice(i - 1) : f3); T["D" + r] = Di; }
      T["E" + r] = m === "corr" ? Di + e.C[i] : diaTrab(Di, e.C[i], m === "rel" ? e.fer.slice(i) : f3);
    }
  }
  if (k === 4) for (i = 0; i < N; i++) T["E" + (8 + i)] = diaTrab(e.D[i], e.C[i], m === "semFer" ? null : m === "rel" ? e.fer.slice(i) : e.fer, m === "plain" ? 1 : m === "onze" ? 11 : e.F[i]);
  if (k === 5) for (i = 0; i < N; i++) T["F" + (8 + i)] = m === "corr" ? e.E[i] - e.D[i] : m === "corr1" ? e.E[i] - e.D[i] + 1 : diasUteis(e.D[i], e.E[i], m === "semFer" ? null : m === "rel" ? e.fer.slice(i) : e.fer);
  if (k === 6) for (i = 0; i < N; i++) {
    var x = e.E[i], t = dmy(x); r = 8 + i;
    T["F" + r] = m === "f30" ? x + 30 : m === "f0" ? fimMes(x, 0) : fimMes(x, 1);
    T["G" + r] = m === "gData" ? d(t[0], t[1] + 6, t[2]) : m === "g180" ? x + 180 : dataM(x, 6);
  }
  if (k === 7) for (i = 0; i < N; i++) {
    r = 8 + i; var a = e.E[i], v = m === "rel" && i > 0 ? 0 : e.vis;
    T["F" + r] = m === "rel" && i > 0 ? "#NÚM!" : m === "d365" ? Math.floor((e.vis - a) / 365) : m === "ano" ? dmy(e.vis)[2] - dmy(a)[2] : dataDif(a, v, "Y");
    T["G" + r] = m === "rel" && i > 0 ? "#NÚM!" : m === "mes" ? dataDif(a, v, "M") : dataDif(a, v, "YM");
  }
  if (k === 8) for (i = 0; i < N; i++) {
    var z = fimMes(e.E[i], 0);
    T["F" + (8 + i)] = m === "fim" ? z : m === "antes" ? diaTrab(z, -1, e.fer) : diaTrab(z + 1, -1, m === "semFer" ? null : m === "rel" ? e.fer.slice(i) : e.fer);
  }
  return T;
}
function vetor(k, T) { return OUT[k].map(function (a) { return T[a]; }); }
function esperado(k, e) { return vetor(k, calc(k, e, null)); }
var MODS = [null, ["corr", "conta1"], ["mais1", "mesmo", "corr"], ["semFer", "rel", "mais1"], ["plain", "onze", "semFer", "rel"], ["corr", "corr1", "semFer", "rel"],
  ["f30", "f0", "gData", "g180"], ["d365", "ano", "mes", "rel"], ["fim", "antes", "semFer", "rel"]];
function modelos(k, e) { var M = {}; MODS[k].forEach(function (m) { M[m] = vetor(k, calc(k, e, m)); }); return M; }
// a rodada só serve se cada armadilha dá outro cronograma
function noiteBoa(k, e, esp) {
  var M = modelos(k, e);
  return MODS[k].every(function (m) { return M[m].some(function (x, j) { return !(x === esp[j] || eqN(x, esp[j])); }); });
}
function umaNoite(k, g, i) {
  for (var t = 0; t < 400; t++) { var e = gera(k, g), esp = esperado(k, e); if (noiteBoa(k, e, esp)) { e.esp = esp; return e; } }
  throw new Error("rodada impossível na fase " + k);
}
function textoNoite(k, e) {
  if (k === 1) return "a construtora remarcou as 6 etapas (inícios e dias novos)";
  if (k === 2) return "a obra agora começa em " + fd(e.D[0]) + " e as durações mudaram";
  if (k === 3) return "obra a partir de " + fd(e.D[0]) + ", com a lista de feriados nova";
  if (k === 4) return "as equipes trocaram de folga e saíram feriados novos";
  if (k === 5) return "inícios, términos e feriados remarcados";
  if (k === 6) return "novas datas de término";
  if (k === 7) return "a vistoria foi marcada para " + fd(e.vis);
  return "términos em " + e.mes + ", com feriados novos";
}
function noites(k, g) { var n = k === 8 ? 8 : 12, L = []; for (var i = 0; i < n; i++) { var e = umaNoite(k, g, i); e.txt = textoNoite(k, e); L.push(e); } return L; }
function mundo(U) { var f = [null]; for (var k = 1; k <= 8; k++) { f[k] = umaNoite(k, Sorte("OBRA|" + U + "|base|" + k), 0); f[k].txt = textoNoite(k, f[k]); } return { f: f }; }
// o que o PALCO escreve na aba a cada rodada
function entradas(k, e) {
  var L = [];
  if (k <= 4) L.push(["C8:C13", colv(e.C)]);
  if (k === 1 || k === 4 || k === 5) L.push(["D8:D13", colv(e.D)]);
  if (k === 2 || k === 3) L.push(["D8", [[e.D[0]]]]);
  if (k >= 5) L.push(["E8:E13", colv(e.E)]);
  if (k === 4) L.push(["F8:F13", colv(e.F.map(function (w) { return typeof w === "string" ? "'" + w : w; }))]);
  if (FER[k]) L.push(["I8:I13", colv(e.fer)]);
  if (k === 7) L.push(["K8", [[e.vis]]]);
  return L;
}

// ---------------------------------------------------------------- a faixa do cronograma (L5:CD13): o PALCO redesenha a cada rodada
var C0 = 13, NC = 70; // M = coluna 13
function colL(n) { var s = ""; while (n > 0) { var q = (n - 1) % 26; s = String.fromCharCode(65 + q) + s; n = Math.floor((n - 1) / 26); } return s; }
var FIMCOL = colL(C0 + NC - 1), FAIXA = "L5:" + FIMCOL + "13";
function escala(k) { return k === 6 ? "mes" : k === 7 ? "ano" : "dia"; }
// barra certa de cada linha: [início, fim, folga, marca 💰]
function barras(k, e) {
  var T = calc(k, e, null);
  return serie(N, function (i) {
    var r = 8 + i;
    if (k === 1) return [e.D[i], T["E" + r], 1];
    if (k === 2 || k === 3) return [i ? T["D" + r] : e.D[0], T["E" + r], 1];
    if (k === 4) return [e.D[i], T["E" + r], e.F[i]];
    if (k === 5) return [e.D[i], e.E[i], 1];
    if (k === 6) return [e.E[i], T["G" + r], 1, T["F" + r]];
    if (k === 7) return [e.E[i], e.vis, 1];
    return [e.E[i], T["F" + r], 1, T["F" + r]];
  });
}
// mostra = false: só o ▶ do início (antes da primeira rodada). vals = {célula: valor do aluno}
function faixa(k, e, vals, mostra) {
  var es = escala(k), B = barras(k, e), T = calc(k, e, null), ini = Math.min.apply(null, B.map(function (b) { return b[0]; })), y0, m0, W;
  if (es === "dia") W = ini - (dow(ini) + 6) % 7;
  else { var t0 = dmy(ini); y0 = t0[2]; m0 = t0[1]; }
  function pos(x) { var t = dmy(x); return es === "dia" ? x - W : es === "mes" ? (t[2] * 12 + t[1]) - (y0 * 12 + m0) : t[2] - y0; }
  var M = serie(9, function () { return serie(NC + 1, function () { return ""; }); });
  for (var c = 0; c < NC; c++) {
    if (es === "dia") { var x = W + c, t = dmy(x), w = dow(x);
      if (c === 0 || t[0] === 1) M[0][c + 1] = MES[t[1] - 1] + "/" + String(t[2]).slice(2);
      M[1][c + 1] = t[0]; M[2][c + 1] = e.fer && e.fer.indexOf(x) >= 0 ? "F" : w === 6 ? "S" : w === 0 ? "D" : "·"; }
    else if (es === "mes") { var mm = (m0 - 1 + c) % 12, yy = y0 + Math.floor((m0 - 1 + c) / 12);
      if (c === 0 || mm === 0) M[0][c + 1] = String(yy); M[1][c + 1] = MES[mm]; M[2][c + 1] = "·"; }
    else { if (c <= 12) { M[1][c + 1] = String(y0 + c).slice(2); M[2][c + 1] = "·"; } }
  }
  M[2][0] = "OK?";
  var ok = serie(N, function () { return true; });
  if (vals) OUT[k].forEach(function (a, j) { var v = vals[a], x = e.esp[j]; if (!(v === x || eqN(v, x))) ok[cel(a)[0] - 8] = false; });
  B.forEach(function (b, i) {
    var L = M[3 + i], pa = pos(b[0]), pb = pos(b[1]), msk = mascara(b[2]);
    function put(p, s) { if (p >= 0 && p < NC) L[p + 1] = s; }
    if (!mostra) { put(pa, "▶"); return; }
    for (var p = Math.max(0, pa); p <= Math.min(NC - 1, pb); p++) put(p, es === "dia" ? (util(W + p, msk, k === 3 || k === 4 || k === 5 || k === 8 ? e.fer : null) ? "█" : "░") : "█");
    if (b[3] != null) put(pos(b[3]), "💰");
    if (vals) OUT[k].forEach(function (a) {
      if (cel(a)[0] !== 8 + i || TIPO[k][a.charAt(0)] !== "d") return;
      var v = vals[a]; if (typeof v === "number" && !eqN(v, T[a]) && v > 1000) put(pos(v), "🚩");
    });
    if (vals) L[0] = ok[i] ? "✓" : "✗";
  });
  return M;
}

// ---------------------------------------------------------------- o juiz
function confere1(v, x) {
  if (typeof x === "number") return eqN(v, x);
  return typeof v === "string" && sa(v) === sa(x);
}
// ✅ certo · ⚠️ a fórmula deu erro · 🚧 data (ou conta) errada
function status(e, r) {
  if (!r || !r.v) return "erro";
  if (e.esp.every(function (x, j) { return confere1(r.v[j], x); })) return "certo";
  return r.v.some(function (v, j) { return eErro(v) && !eErro(e.esp[j]); }) ? "erro" : "errado";
}
function placar(X) { var p = { certo: 0, erro: 0, errado: 0 }; X.ev.forEach(function (e, i) { p[status(e, X.res[i])]++; }); return p; }

var FICHA = [null,
  [["formula", "Os 6 TÉRMINOS (E8:E13) são fórmulas", 1], ["usa", "Os términos usam DIATRABALHO", 1], ["noite", "As 12 rodadas saíram certas, com a obra remarcada", 1],
    ["formato", "TÉRMINO aparece como data (dd/mm/aaaa)", 0], ["copia", "Uma fórmula só, escrita em E8 e copiada até E13", 0]],
  [["formula", "D9:D13 e E8:E13 são fórmulas", 1], ["usa", "INÍCIO e TÉRMINO usam DIATRABALHO", 1], ["noite", "A corrente andou certa nas 12 rodadas", 1],
    ["formato", "INÍCIO e TÉRMINO aparecem como data", 0], ["copia", "D9 e E8 foram copiadas para baixo", 0]],
  [["formula", "D9:D13 e E8:E13 são fórmulas", 1], ["usa", "INÍCIO e TÉRMINO usam DIATRABALHO", 1], ["noite", "Nenhuma equipe trabalhou em feriado nas 12 rodadas", 1],
    ["cifrao", "Os feriados entram travados: $I$8:$I$13", 0]],
  [["formula", "Os 6 TÉRMINOS são fórmulas", 1], ["usa", "Os términos usam DIATRABALHO.INTL", 1], ["noite", "Cada equipe respeitou a sua folga nas 12 rodadas", 1],
    ["celula", "A folga vem da coluna F (nenhum código digitado na fórmula)", 0], ["cifrao", "Os feriados entram travados: $I$8:$I$13", 0]],
  [["formula", "Os 6 DIAS ÚTEIS (F8:F13) são fórmulas", 1], ["usa", "Os dias úteis usam DIATRABALHOTOTAL", 1], ["noite", "As contas bateram nas 12 rodadas", 1],
    ["cifrao", "Os feriados entram travados: $I$8:$I$13", 0]],
  [["formula", "MEDIÇÃO (F) e GARANTIA (G) são fórmulas", 1], ["usa", "MEDIÇÃO usa FIMMÊS e GARANTIA usa DATAM", 1], ["noite", "As datas bateram nas 12 rodadas", 1],
    ["formato", "MEDIÇÃO e GARANTIA aparecem como data", 0]],
  [["formula", "ANOS (F) e MESES (G) são fórmulas", 1], ["usa", "ANOS e MESES usam DATADIF", 1], ["noite", "As idades bateram nas 12 vistorias", 1],
    ["ancora", "A vistoria entra travada: $K$8", 0]],
  [["formula", "Os 6 PAGAMENTOS (F8:F13) são fórmulas", 1], ["usa", "O pagamento usa DIATRABALHO e FIMMÊS", 1], ["noite", "Os 8 meses pagaram no último dia útil", 1]]];
var DT1 = [["WORKDAY", "WORKDAY.INTL"]];
var USA = [null, { E: DT1 }, { D: DT1, E: DT1 }, { D: DT1, E: DT1 }, { E: [["WORKDAY.INTL"]] }, { F: [["NETWORKDAYS", "NETWORKDAYS.INTL"]] },
  { F: [["EOMONTH"]], G: [["EDATE"]] }, { F: [["DATEDIF"]], G: [["DATEDIF"]] }, { F: [["WORKDAY", "WORKDAY.INTL"], ["EOMONTH"]] }];
var USAQ = [null,
  "Que função anda N dias ÚTEIS a partir de uma data, pulando sábado e domingo?",
  "O término e o início da etapa seguinte usam a mesma função: qual anda em dias úteis?",
  "A função que anda em dias úteis tem um 3º argumento para os feriados. Qual é ela?",
  "Qual versão do DIATRABALHO deixa escolher a folga de cada equipe?",
  "Que função CONTA os dias úteis entre duas datas?",
  "Último dia de um mês e \"o mesmo dia, N meses depois\": quais duas funções fazem isso?",
  "Que função conta anos e meses completos entre duas datas? (Ela não aparece na lista do Excel, mas funciona.)",
  "O pagamento junta duas funções: uma acha o fim do mês e a outra anda em dias úteis. Quais?"];
var DICAS = [null,
  { corr: "A fórmula somou dias corridos (INÍCIO + DIAS): a equipe trabalhou no sábado e no domingo. DIATRABALHO(D8;C8) pula o fim de semana.",
    conta1: "O término saiu um dia útil antes. O DIATRABALHO não conta o dia do início: começar na segunda com 1 dia útil termina na terça. Use DIATRABALHO(D8;C8), sem tirar 1.",
    fixo: "As datas mudaram e o término não acompanhou. A fórmula usa D e C da própria linha ou uma data digitada?",
    gen: "Leia a linha em voz alta: termina C dias úteis depois de D. =DIATRABALHO(D8;C8), copiada até a linha 13." },
  { mais1: "Uma etapa começou num sábado. TÉRMINO+1 não pula o fim de semana: o próximo dia ÚTIL é DIATRABALHO(E8;1).",
    mesmo: "A etapa começou no mesmo dia em que a anterior terminou. A equipe só entra no dia útil SEGUINTE: DIATRABALHO(E8;1).",
    corr: "Os términos foram contados em dias corridos. O TÉRMINO de cada etapa é DIATRABALHO(D;C).",
    fixo: "A corrente parou. O INÍCIO de cada etapa olha o TÉRMINO da linha de cima (D9 olha E8) e o TÉRMINO olha D e C da própria linha?",
    gen: "D9 = DIATRABALHO(E8;1) e E8 = DIATRABALHO(D8;C8), copiadas para baixo. Quando a data da obra muda, a corrente inteira anda." },
  { semFer: "A equipe chegou num feriado e encontrou o portão fechado. O 3º argumento do DIATRABALHO é a lista $I$8:$I$13, no INÍCIO e no TÉRMINO.",
    rel: "Na primeira etapa deu certo e nas de baixo não: a lista de feriados andou quando você copiou (I9:I14, I10:I15…). Trave com F4: $I$8:$I$13.",
    mais1: "Uma etapa começou num sábado. TÉRMINO+1 não pula o fim de semana: DIATRABALHO(E8;1;$I$8:$I$13).",
    fixo: "A corrente parou. D9 olha E8, e E8 olha D8 e C8?",
    gen: "E8 = DIATRABALHO(D8;C8;$I$8:$I$13) e D9 = DIATRABALHO(E8;1;$I$8:$I$13). Os $ seguram a lista quando você copia." },
  { plain: "A equipe folgou no sábado e no domingo como todo mundo, mas cada equipe tem a SUA folga na coluna F. Isso pede o DIATRABALHO.INTL(D8;C8;F8;…).",
    onze: "Todas as equipes ficaram com a folga 11 (só domingo). O código está digitado na fórmula? A folga vem da célula F da linha.",
    semFer: "A equipe trabalhou no feriado: faltou o 4º argumento, $I$8:$I$13.",
    rel: "Nas linhas de baixo a lista de feriados andou quando você copiou. Trave: $I$8:$I$13.",
    fixo: "A fórmula tem que olhar C, D e F da própria linha.",
    gen: "=DIATRABALHO.INTL(D8;C8;F8;$I$8:$I$13): início, dias, folga da equipe (código ou texto de 7 dígitos) e feriados." },
  { corr: "Deu TÉRMINO−INÍCIO: dias corridos, com fim de semana e tudo. Dias úteis = DIATRABALHOTOTAL(D8;E8;$I$8:$I$13).",
    corr1: "Deu os dias corridos contando as duas pontas. Fim de semana e feriado não são dias úteis: use o DIATRABALHOTOTAL.",
    semFer: "O feriado entrou na conta como dia útil. O 3º argumento é $I$8:$I$13.",
    rel: "Nas linhas de baixo a lista de feriados andou quando você copiou. Trave: $I$8:$I$13.",
    fixo: "A conta tem que olhar D e E da própria linha.",
    gen: "DIATRABALHOTOTAL conta o início E o término, se forem úteis. =DIATRABALHOTOTAL(D8;E8;$I$8:$I$13)." },
  { f30: "A medição caiu 30 dias depois do término, mas a regra é o ÚLTIMO DIA do mês seguinte: FIMMÊS(E8;1).",
    f0: "A medição caiu no fim do PRÓPRIO mês do término. A regra é o mês seguinte: FIMMÊS(E8;1).",
    gData: "Um término no dia 31 virou garantia no começo do mês seguinte: DATA(ANO;MÊS+6;DIA) transborda quando o mês não tem dia 31. DATAM(E8;6) para no último dia do mês.",
    g180: "A garantia saiu 180 dias depois, mas 6 meses não são 180 dias. Meses de calendário: DATAM(E8;6).",
    fixo: "A fórmula tem que olhar o TÉRMINO da própria linha (E8).",
    gen: "MEDIÇÃO = FIMMÊS(E8;1). GARANTIA = DATAM(E8;6). As duas devolvem número de data: formate como data." },
  { d365: "Deu um ano a mais perto do aniversário: dividir por 365 esquece os anos bissextos. DATADIF(E8;$K$8;\"Y\") conta anos completos de calendário.",
    ano: "Deu ANO(vistoria) − ANO(término): conta um ano que ainda não fechou. Anos completos: DATADIF(E8;$K$8;\"Y\").",
    mes: "Os MESES vieram com o total de meses desde o término. Os meses que sobram depois dos anos completos são DATADIF(E8;$K$8;\"YM\").",
    rel: "Nas linhas de baixo a vistoria sumiu: K8 andou quando você copiou (K9, K10…). Trave: $K$8.",
    fixo: "A fórmula tem que olhar o TÉRMINO da linha e a vistoria em $K$8.",
    gen: "ANOS = DATADIF(E8;$K$8;\"Y\") e MESES = DATADIF(E8;$K$8;\"YM\"). A data mais antiga vem primeiro." },
  null];
DICAS[8] = { fim: "O pagamento caiu num fim de semana ou feriado: FIMMÊS sozinho é o último dia do calendário, não o último dia ÚTIL.",
  antes: "Quando o último dia do mês é útil, o pagamento é NELE. DIATRABALHO(FIMMÊS(E8;0);-1) já sai pulando esse dia. Comece do dia 1 do mês seguinte: FIMMÊS(E8;0)+1.",
  semFer: "O pagamento caiu num feriado. Faltou $I$8:$I$13 no DIATRABALHO.",
  rel: "Nas linhas de baixo a lista de feriados andou quando você copiou. Trave: $I$8:$I$13.",
  fixo: "A fórmula tem que olhar o TÉRMINO da própria linha (E8).",
  gen: "=DIATRABALHO(FIMMÊS(E8;0)+1;-1;$I$8:$I$13): vai ao dia 1 do mês seguinte e volta um dia útil." };

function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function colunas(k) { var c = {}; OUT[k].forEach(function (a) { c[a.charAt(0)] = 1; }); return Object.keys(c); }
function desejavel(k, id, L) {
  var F = L.f || {}, cs = OUT[k];
  if (id === "formato") return cs.filter(function (a) { return TIPO[k][a.charAt(0)] === "d"; }).every(function (a) { var n = String((L.nf || {})[a] || ""); return /d/i.test(n) && /[ya]/i.test(n); });
  if (id === "copia") return colunas(k).every(function (c) {
    var L2 = cs.filter(function (a) { return a.charAt(0) === c; }), b = L2[0], r0 = cel(b)[0];
    return L2.every(function (a) { return norm(F[a]) === desloca(F[b], cel(a)[0] - r0); }); });
  if (id === "cifrao") return cs.every(function (a) { return /\$I\$8:\$I\$13/.test(norm(F[a])); });
  if (id === "celula") return cs.every(function (a) { return cita(F[a], "F" + cel(a)[0]); });
  if (id === "ancora") return cs.every(function (a) { return /\$K\$8(?!\d)/.test(norm(F[a])); });
  return false;
}
function quem(k) { return FASES[k].quem; }
// L = { f, v, nf } (mapas célula → fórmula, valor, formato) lido antes das rodadas. X = { pre: L, ev, res }
function julga(k, X) {
  var L = X.pre, F = L.f, res = {}, Q = quem(k), a0 = null;
  OUT[k].forEach(function (a) { if (a0 == null && !eF(F[a])) a0 = a; });
  res.formula = a0 == null ? [true] : [false, Q + ": \"" + rotulo(k, a0) + " (" + a0 + ") " + (String(F[a0] == null ? "" : F[a0]) === "" ? "está vazio" : "tem " + fv(L.v[a0], TIPO[k][a0.charAt(0)]) + " digitado") +
    ". A construtora remarca a obra toda hora e essa data fica velha. Quem acompanha a obra é uma FÓRMULA.\""];
  var u = USA[k], bad = null;
  OUT[k].forEach(function (a) { if (bad) return; var g = u[a.charAt(0)]; if (!g.every(function (alt) { return alt.some(function (n) { return temFn(F[a], n); }); })) bad = a; });
  var dz = "";
  if (bad && X.base) { // a tabela está com a obra de base: o valor da célula mostra qual armadilha caiu
    var jb = OUT[k].indexOf(bad), Mb = modelos(k, X.base), vb = L.v[bad];
    var fb = norm(F[bad]), SIG = { d365: /365/, ano: /YEAR\(/ };
    MODS[k].forEach(function (m) { if (!dz && m !== "rel" && m !== "semFer" && (!SIG[m] || SIG[m].test(fb)) && confere1(vb, Mb[m][jb]) && !confere1(vb, X.base.esp[jb])) dz = " " + DICAS[k][m]; });
  }
  res.usa = !bad ? [true] : [false, Q + ": \"" + rotulo(k, bad) + " (" + bad + ") não usa a função da fase." + (dz || " " + USAQ[k]) + "\""];
  FICHA[k].forEach(function (x) { if (!x[2]) res[x[0]] = [desejavel(k, x[0], L)]; });
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && status(e, X.res[i]) !== "certo") i0 = i; });
    res.noite = i0 < 0 ? [true] : [false, porque(k, F, X.ev[i0], X.res[i0], i0)];
  }
  return ficha(k, res);
}
function porque(k, F, e, r, i) {
  var j = 0;
  if (r && r.v) { for (j = 0; j < e.esp.length; j++) if (!confere1(r.v[j], e.esp[j])) break; }
  if (j >= e.esp.length) j = 0;
  var a = OUT[k][j], tp = TIPO[k][a.charAt(0)], v = r && r.v ? r.v[j] : null;
  var got = r && r.v ? fv(v, tp) : "nada (o PALCO não conseguiu ler a tabela" + (r && r.err ? ": " + r.err : "") + ")";
  var f = F && F[a], tag = null, M = modelos(k, e);
  if (f && !CITA(k, a).every(function (c) { return cita(f, c); })) tag = "fixo";
  if (!tag && f && FER[k] && /\$?I\$?\d/.test(norm(f)) && !/\$I\$8:\$I\$13/.test(norm(f))) tag = "rel";
  if (!tag && f && k === 7 && /\$?K\$?\d/.test(norm(f)) && !/\$K\$8(?!\d)/.test(norm(f))) tag = "rel";
  var bate = function (x, y) { return confere1(x, y) || (eErro(x) && eErro(y)); };
  if (!tag && f && FER[k] && !/I\$?\d/.test(norm(f)) && M.semFer && bate(v, M.semFer[j]) && !bate(v, e.esp[j])) tag = "semFer";
  if (!tag && r && r.v) MODS[k].forEach(function (m) { if (!tag && m !== "rel" && M[m].every(function (x, q) { return bate(r.v[q], x); })) tag = m; });
  if (!tag && r && r.v) MODS[k].forEach(function (m) { if (!tag && m !== "rel" && bate(v, M[m][j])) tag = m; });
  var dica = DICAS[k][tag] || DICAS[k].gen;
  return quem(k) + ": \"Rodada " + (i + 1) + " · " + e.txt + ". " + rotulo(k, a) + " (" + a + ") deu " + got + " e o cronograma certo tinha " + fv(e.esp[j], tp) + ". " + dica + "\"";
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}
// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "O PRIMEIRO PRAZO", ic: "📅", cor: "#B9770E", quem: "Engenheira Dandara", regra: "O término é C dias ÚTEIS depois do início: sábado e domingo não contam, e o dia do início também não.",
    faz: "Em E8, escreva =DIATRABALHO(D8;C8) e copie até E13. Formate como data (Ctrl+1 › Data).",
    brief: "Oi! Sou a Dandara, engenheira da Construtora Prumo. Vamos construir a creche do bairro e a prefeitura quer o cronograma. Cada etapa tem um início e quantos dias úteis leva. Quando eu mudar uma data, o cronograma tem que se redesenhar sozinho.",
    ex: ["Uma entrega que sai em B4 e leva C4 dias úteis.", "=DIATRABALHO(B4;C4)", "B4+C4 conta o sábado e o domingo. E o dia da saída não entra: sair na segunda com 1 dia útil chega na terça."],
    trab: "No trabalho: prazo de entrega, vencimento em dias úteis, previsão de término de um serviço." },
  { nome: "A CORRENTE", ic: "🔗", cor: "#7D6608", quem: "Engenheira Dandara", regra: "Cada etapa começa no dia útil SEGUINTE ao término da anterior.",
    faz: "E8 = DIATRABALHO(D8;C8). D9 = DIATRABALHO(E8;1). Copie D9 até D13 e E8 até E13. O PALCO só escreve a data de D8 e as durações.",
    brief: "Na obra uma etapa espera a outra: o telhado só começa quando a alvenaria acaba. Se a fundação atrasa, a creche inteira atrasa. Eu quero mudar só a data de início da obra e ver a corrente inteira andar.",
    ex: ["Três tarefas em fila: a 2ª começa no dia útil depois que a 1ª termina (em C4).", "B5 = DIATRABALHO(C4;1)", "C4+1 cai no sábado quando a 1ª termina numa sexta. DIATRABALHO(C4;1) leva para a segunda."],
    trab: "No trabalho: cronograma de projeto em que uma tarefa espera a outra, como o Gantt dos programas de projeto." },
  { nome: "OS FERIADOS DA CIDADE", ic: "🎉", cor: "#922B21", quem: "Engenheira Dandara", regra: "Feriado não é dia útil: a lista $I$8:$I$13 entra em todas as fórmulas, travada.",
    faz: "Refaça a corrente com o 3º argumento: E8 = DIATRABALHO(D8;C8;$I$8:$I$13) e D9 = DIATRABALHO(E8;1;$I$8:$I$13). Copie para baixo.",
    brief: "A prefeitura mandou a lista de feriados municipais, e ela muda todo ano. Em feriado o canteiro fica fechado. Se a fórmula esquecer um feriado, a equipe chega e encontra o portão trancado.",
    ex: ["Um prazo de 10 dias úteis com os feriados em H2:H8.", "=DIATRABALHO(B4;10;$H$2:$H$8)", "Sem os $ a lista desce junto quando você copia (H3:H9, H4:H10…) e os primeiros feriados somem das linhas de baixo."],
    trab: "No trabalho: prazos de banco, de cartório e de contrato, que não correm em feriado." },
  { nome: "CADA EQUIPE, SUA FOLGA", ic: "🗓️", cor: "#1F618D", quem: "Mestre Bento", regra: "Cada equipe tem a sua folga na coluna F: um código (1, 11, 17…) ou um texto de 7 dígitos que começa na segunda.",
    faz: "E8 = DIATRABALHO.INTL(D8;C8;F8;$I$8:$I$13), copiada até E13.",
    brief: "Sou o Bento, mestre de obras. As equipes são terceirizadas e cada uma folga num dia: a do concreto folga só no domingo, a da elétrica no sábado e no domingo, a do telhado na segunda e no domingo. A Dandara quer o término certo de cada uma.",
    ex: ["Uma loja que abre de segunda a sábado: entrega em 6 dias úteis.", "=DIATRABALHO.INTL(B4;6;11;$H$2:$H$8)  ou  =DIATRABALHO.INTL(B4;6;\"0000001\";$H$2:$H$8)", "O texto tem 7 dígitos, de segunda a domingo, e 1 = folga. \"0000011\" é sábado e domingo, igual ao código 1."],
    trab: "No trabalho: escala 6x1, lojas que abrem no sábado, turnos que folgam em dias diferentes." },
  { nome: "QUANTOS DIAS ÚTEIS", ic: "🧮", cor: "#117A65", quem: "Engenheira Dandara", regra: "DIATRABALHOTOTAL conta os dias úteis entre duas datas, com as duas pontas.",
    faz: "F8 = DIATRABALHOTOTAL(D8;E8;$I$8:$I$13), copiada até F13.",
    brief: "A prefeitura paga a mão de obra por dia útil no canteiro. Eu tenho o início e o término de cada etapa e preciso saber quantos dias úteis cada equipe trabalhou. Diferença de datas não serve: ela conta o fim de semana.",
    ex: ["Quantos dias úteis de B4 a C4, com os feriados em H2:H8.", "=DIATRABALHOTOTAL(B4;C4;$H$2:$H$8)", "C4−B4 dá dias corridos e ainda esquece uma das pontas. O DIATRABALHOTOTAL conta o primeiro e o último dia, se forem úteis."],
    trab: "No trabalho: dias trabalhados no mês, prazo de atendimento em dias úteis, diárias a pagar." },
  { nome: "MEDIÇÃO E GARANTIA", ic: "📆", cor: "#6C3483", quem: "Contadora Lívia", regra: "Medição no último dia do mês seguinte (FIMMÊS) e garantia 6 meses depois, no calendário (DATAM).",
    faz: "F8 = FIMMÊS(E8;1) e G8 = DATAM(E8;6), copiadas até a linha 13. Formate como data.",
    brief: "Sou a Lívia, do financeiro da Prumo. Cada etapa terminada vira uma medição, paga no último dia do mês seguinte. E cada etapa tem 6 meses de garantia. Mês não tem tamanho fixo, então nada de +30 ou +180.",
    ex: ["Vencimento no fim do mês seguinte e renovação 12 meses depois de uma compra em B4.", "=FIMMÊS(B4;1)  e  =DATAM(B4;12)", "B4+30 erra nos meses de 31 dias e em fevereiro. DATA(ANO(B4);MÊS(B4)+6;DIA(B4)) transborda: 31/08 vira 02/03. O DATAM para em 29/02."],
    trab: "No trabalho: vencimento de fatura, fim de garantia, renovação de contrato, data de reajuste." },
  { nome: "A VISTORIA DA PREFEITURA", ic: "🔍", cor: "#1B4F72", quem: "Fiscal Joana", regra: "A idade de cada etapa no dia da vistoria: anos completos (\"Y\") e os meses que sobram (\"YM\").",
    faz: "F8 = DATADIF(E8;$K$8;\"Y\") e G8 = DATADIF(E8;$K$8;\"YM\"), copiadas até a linha 13.",
    brief: "Sou a Joana, fiscal da prefeitura. A creche já tem anos de uso e eu vou fazer a vistoria. O contrato cobra cada etapa pela idade em anos completos e meses. Um dia faz diferença: quem fez aniversário ontem tem um ano a mais.",
    ex: ["O tempo de casa de quem foi admitido em B4, na data de C1.", "=DATADIF(B4;$C$1;\"Y\")  e  =DATADIF(B4;$C$1;\"YM\")", "DATADIF não aparece na lista do Excel, mas funciona. (C1−B4)/365 erra perto do aniversário por causa dos anos bissextos."],
    trab: "No trabalho: tempo de casa, idade, tempo de contrato, carência de plano de saúde." },
  { nome: "O DIA DO PAGAMENTO", ic: "💰", cor: "#B7950B", quem: "Contadora Lívia", regra: "A equipe recebe no último dia ÚTIL do mês em que a etapa terminou.",
    faz: "Na aba OBRA 8 SEGREDO: F8 = DIATRABALHO(FIMMÊS(E8;0)+1;-1;$I$8:$I$13), copiada até F13.",
    brief: "Segredo da obra: a equipe recebe no último dia útil do mês em que a etapa terminou. Se o mês acaba no domingo, paga na sexta. Se a sexta é feriado, na quinta. E se o último dia do mês é útil, é nele mesmo.",
    ex: ["O último dia útil do mês de uma data em B4.", "=DIATRABALHO(FIMMÊS(B4;0)+1;-1;$H$2:$H$8)", "FIMMÊS(B4;0)+1 é o dia 1 do mês seguinte. Voltar 1 dia útil a partir dele cai no último dia útil do mês."],
    trab: "No trabalho: data do salário, fechamento contábil, vencimento que não pode cair no fim de semana." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Dandara: \"Pegue a Fundação e conte na faixa da direita, pulando sábado e domingo. O dia do início conta como dia 1 ou como dia 0?\"",
  "Dandara: \"Se a Fundação termina numa sexta, em que dia a Estrutura começa? O TÉRMINO+1 dá esse dia?\"",
  "Dandara: \"Clique na fórmula da ÚLTIMA linha: a lista de feriados ainda é I8:I13?\"",
  "Bento: \"A coluna F diz a folga de cada equipe. A sua fórmula lê a F da linha ou tem um número escrito dentro?\"",
  "Dandara: \"Conte à mão uma semana sem feriado: de segunda a sexta, quantos dias úteis? A sua fórmula dá 5?\"",
  "Lívia: \"Um término em 31/08: em que dia vence a garantia de 6 meses? E qual é o último dia do mês seguinte?\"",
  "Joana: \"Uma etapa terminou um dia DEPOIS da data da vistoria, alguns anos antes. Quantos anos completos ela tem: N ou N−1?\"",
  "Lívia: \"Pense num mês que termina no domingo: qual é o último dia útil? E num mês que termina numa quarta?\""];

if (PALCO.teste) PALCO.teste.obra = { mundo: mundo, noites: noites, umaNoite: umaNoite, gera: gera, calc: calc, esperado: esperado, modelos: modelos, julga: julga, resumo: resumo,
  status: status, placar: placar, faixa: faixa, entradas: entradas, desloca: desloca, desejavel: desejavel, Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABAS: ABAS, OUT: OUT,
  MODS: MODS, DICAS: DICAS, TIPO: TIPO, VALOR: VALOR, TOTAL: TOTAL, cita: cita, temFn: temFn, cal: { d: d, dmy: dmy, dow: dow, diaTrab: diaTrab, diasUteis: diasUteis, fimMes: fimMes, dataM: dataM, dataDif: dataDif, fd: fd } };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function sirene() { tom(392, 0.35, 0.04, "square", 0, 523); tom(523, 0.35, 0.03, "square", 0.35, 392); }
function bate() { tom(140, 0.09, 0.06, "square"); tom(1200, 0.06, 0.02, "triangle", 0.03); }
function poeira() { tom(160, 0.45, 0.05, "sawtooth", 0, 80); }
function erra() { tom(330, 0.25, 0.04, "sawtooth"); tom(247, 0.3, 0.04, "sawtooth", 0.22); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".ob-obra{position:relative;background:repeating-linear-gradient(135deg,#2C3E50 0 14px,#34495E 14px 28px);border:3px solid #F1C40F;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".ob-ests{display:flex;justify-content:space-between}.ob-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#1C2833;border:2px solid #566573;font-size:16px;line-height:1.1;color:#fff;transition:all .4s}" +
  ".ob-est small{display:block;font-size:9px;color:#D5D8DC;font-weight:700}.ob-est.ok{background:#7D6608;border-color:#F4D03F}.ob-est.pul{opacity:.45}.ob-est.atual{border-color:#F39C12;box-shadow:0 0 0 2px #F39C12}" +
  ".ob-rota{display:grid;gap:3px;margin-top:8px}.ob-pt{height:30px;border-radius:6px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:17px;color:#fff;transition:all .35s}" +
  ".ob-pt.vem{animation:obPisca .8s ease-in-out infinite}.ob-pt.certo{background:rgba(244,208,63,.35)}.ob-pt.erro{background:rgba(160,160,160,.4);animation:obTreme .35s 3}.ob-pt.errado{background:rgba(203,67,53,.45);animation:obTreme .35s 3}" +
  "@keyframes obPisca{50%{opacity:.35}}@keyframes obTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".ob-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.ob-plac span{background:rgba(0,0,0,.35);border-radius:6px;padding:2px 6px}" +
  ".ob-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.ob-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".ob-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.ob-ficha i{font-style:normal;width:16px}.ob-ficha span{flex:1}.ob-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.ob-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".ob-balao{background:#FEF5E7;color:#1B2631;border-left:5px solid #B9770E;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.ob-balao.pr{background:#FDEDEC;border-color:#922B21}.ob-balao.ok{background:#FEF9E7;border-color:#B7950B}.ob-balao.ar{background:#1C2833;color:#F9E79F;border-color:#F1C40F}" +
  ".ob-pauta{background:#FBF6EE;border-left:5px solid #B9770E;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.ob-pauta b{display:block;font-size:11px;color:#B9770E;letter-spacing:.5px}.ob-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".ob-ex{background:#1C2833;color:#F9E79F;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".ob-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.ob-ctl button{padding:6px 8px;font-size:12px}.ob-ctl button.roda{background:#B9770E;color:#fff;font-weight:800}.ob-ctl button[disabled]{opacity:.45}" +
  ".ob-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("obra17css")) { var s = document.createElement("style"); s.id = "obra17css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "✅", erro: "⚠️", errado: "🚧" };

return function obra(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_obra17_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, D: null, voltas: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (!st.D) st.D = mundo(U);
  var D = st.D;
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu || k > 7) return 0; var d0 = x.des || [0, 1], p = Math.round(VALOR[k] * (0.8 + 0.2 * d0[0] / Math.max(1, d0[1])) * Math.max(0.5, 1 - 0.05 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }
  function rel() { PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000); }

  // ============================================================ EXCEL: montar a aba de cada fase
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal"].forEach(function (b) { try { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; } catch (e) {} }); }
  function cabec(ws, a, cor) { var g = ws.getRange(a); g.format.fill.color = cor || "#1B2631"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k, linha2) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:" + FIMCOL + "1").format.fill.color = "#1C2833"; g("B1").values = [["🏗️ CONSTRUTORA PRUMO · CRECHE DO BAIRRO · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]];
    g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#F4D03F"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · " + linha2]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  function desenha(ws, k, e, vals, mostra) {
    var g = ws.getRange(FAIXA); g.values = faixa(k, e, vals, mostra);
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), e0 = D.f[k], cab = CAB[k];
      function g(a) { return ws.getRange(a); }
      topoAba(ws, k, "planejador(a) da obra. Escreva as fórmulas na moldura dourada e aperte 🏗️ RODAR O CRONOGRAMA no PALCO.");
      g("B5").values = [["As células azuis são do PALCO: ele remarca a obra a cada rodada. A faixa à direita é o cronograma: █ dia de trabalho, ░ folga ou feriado no meio da etapa, 💰 pagamento, 🚩 onde a sua fórmula marcou errado."]];
      g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 82; g("C:C").format.columnWidth = 44; g("D:G").format.columnWidth = 74;
      g("H:H").format.columnWidth = 10; g("I:I").format.columnWidth = 74; g("J:J").format.columnWidth = 10; g("K:K").format.columnWidth = 74;
      g("L:L").format.columnWidth = 30; g("M:" + FIMCOL).format.columnWidth = 13; g("5:13").format.rowHeight = 18;
      g("B7:G7").values = [cab]; cab.forEach(function (h, j) { if (h) cabec(ws, "BCDEFG".charAt(j) + "7", "#1C2833"); });
      g("B8:B13").values = colv(ETAPAS); g("B8:B13").format.font.bold = true;
      if (FER[k]) { g("I7").values = [["FERIADOS"]]; cabec(ws, "I7", "#922B21"); g("I8:I13").numberFormat = serie(N, function () { return [DT]; }); }
      if (k === 7) { g("K7").values = [["VISTORIA"]]; cabec(ws, "K7", "#1B4F72"); g("K8").numberFormat = [[DT]]; }
      entradas(k, e0).forEach(function (x) { var r = g(x[0]); r.values = x[1]; r.format.fill.color = "#EAF2F8"; r.format.horizontalAlignment = "Center"; });
      if (k === 1 || k === 4 || k === 5) g("D8:D13").numberFormat = serie(N, function () { return [DT]; });
      if (k === 2 || k === 3) g("D8").numberFormat = [[DT]];
      if (k >= 5) g("E8:E13").numberFormat = serie(N, function () { return [DT]; });
      if (k === 4) { g("F8:F13").format.horizontalAlignment = "Center"; g("F6").values = [["folga: código ou texto seg→dom"]]; g("F6").format.font.size = 8; g("F6").format.font.color = "#7F7F7F"; }
      var cols = {}; OUT[k].forEach(function (a) { cols[a.charAt(0)] = (cols[a.charAt(0)] || []).concat([cel(a)[0]]); });
      Object.keys(cols).forEach(function (c0) { var rs = cols[c0], a = c0 + Math.min.apply(null, rs) + ":" + c0 + Math.max.apply(null, rs); moldura(ws, a); g(a).format.horizontalAlignment = "Center"; g(a).format.font.bold = true; });
      g("L5:" + FIMCOL + "7").format.font.size = 8; g("L5:" + FIMCOL + "7").format.font.color = "#7F7F7F"; g("L5:" + FIMCOL + "13").format.horizontalAlignment = "Center";
      g("M8:" + FIMCOL + "13").format.font.color = "#B9770E"; g("M8:" + FIMCOL + "13").format.font.size = 10;
      g("L8:L13").format.font.bold = true; g("M4").values = [["🏗️ O CRONOGRAMA (o PALCO redesenha a cada rodada)"]]; g("M4").format.font.bold = true; g("M4").format.font.color = "#B9770E";
      try {
        var cf = g("M8:" + FIMCOL + "13").conditionalFormats.add(Excel.ConditionalFormatType.custom);
        cf.custom.rule.formula = '=OR(M$7="S",M$7="D",M$7="F")'; cf.custom.format.fill.color = "#E5E7E9";
        var c1 = g("L8:L13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c1.custom.rule.formula = '=L8="✓"'; c1.custom.format.fill.color = "#D5F5E3";
        var c2 = g("L8:L13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c2.custom.rule.formula = '=L8="✗"'; c2.custom.format.fill.color = "#FADBD8";
      } catch (er) {}
      desenha(ws, k, e0, null, false);
      g(OUT[k][0]).select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || OUT[k][0]).select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler a tabela e rodar as rodadas
  function mapa6(r, campo) { var o = {}; r[campo].forEach(function (l, i) { l.forEach(function (x, j) { o["CDEFG".charAt(j) + (8 + i)] = campo === "values" ? x : String(x); }); }); return o; }
  async function le(k) {
    return Excel.run(async function (ctx) {
      var r = ctx.workbook.worksheets.getItem(ABAS[k]).getRange("C8:G13"); r.load("values,formulas,numberFormat"); await ctx.sync();
      return { f: mapa6(r, "formulas"), v: mapa6(r, "values"), nf: mapa6(r, "numberFormat") };
    });
  }
  async function executa(k, e) {
    var res = { ok: false };
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[k]);
        entradas(k, e).forEach(function (x) { ws.getRange(x[0]).values = x[1]; });
        await ctx.sync();
        var r = ws.getRange("C8:G13"); r.load("values"); await ctx.sync();
        var V = mapa6(r, "values"); res.v = OUT[k].map(function (a) { return V[a]; }); res.ok = true;
        desenha(ws, k, e, V, true); await ctx.sync();
      });
    } catch (er) { res.err = String(er.message || er); }
    return res;
  }

  // ============================================================ painel: o canteiro e a ficha
  function obraHTML(k, n) {
    return '<div class="ob-obra" id="obra"><div class="ob-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="ob-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="ob-rota" id="rota" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="ob-pt" id="pt' + i + '">·</div>'; }).join("") + '</div><div class="ob-plac" id="plac"></div>' : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DA OBRA") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("A OBRA <span>NO CALENDÁRIO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🏗️ ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + obraHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Construtora Prumo · você é o(a) planejador(a) da obra</div><div class="ob-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (OBRA 1 a OBRA 7). A tabela das etapas fica em B7:G13, as suas fórmulas na moldura dourada e o cronograma na faixa à direita.</li>" +
        "<li>Você escreve as fórmulas e aperta 🏗️ RODAR O CRONOGRAMA. Primeiro a equipe confere se são fórmulas e se usam a função da fase.</li>" +
        "<li>O PALCO não confere resposta: ele REMARCA A OBRA. Em 12 rodadas troca as datas, as durações, as folgas e os feriados, lê as suas fórmulas e redesenha o cronograma. ✅ certo · ⚠️ a fórmula deu erro · 🚧 data ou conta errada.</li>" +
        "<li>Errou: a equipe diz em que rodada, em que etapa e o que a fórmula deu, e faz uma pergunta (−5% da fase). Pista −10.</li><li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O DIA DO PAGAMENTO</b><small>vale ' + BONUS + " pts · depois da fase 7 · o último dia útil do mês</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Engenheira Dandara: \"A Construtora Prumo ganhou a obra da creche do bairro, e a prefeitura quer o cronograma: quando cada etapa termina, quando a equipe recebe, quando vence a garantia. Só que a obra é remarcada toda hora: chove, chega feriado, uma equipe troca de folga. Monte o cronograma com fórmulas de data, que eu remarco tudo e vejo se ele aguenta.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="ob-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Esse cronograma já aguentou a obra remarcada. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="ob-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="ob-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="ob-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="ob-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🏗️ IR PARA O CANTEIRO</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
  }

  // ============================================================ O CANTEIRO: escrever as fórmulas e 🏗️ RODAR
  async function sala(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo o canteiro…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var nN = seg ? 8 : 12, botao = "🏗️ RODAR O CRONOGRAMA";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">🏗️ ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + obraHTML(k, nN) +
      '<div class="ob-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="ob-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="ob-balao" id="bal">Escreva as fórmulas na aba ' + esc(ABAS[k]) + " e aperte " + botao + ".</div>" +
      '<div class="ob-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="ob-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "ob-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "ob-pt " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>✅ " + p.certo + "</span><span>⚠️ " + p.erro + "</span><span>🚧 " + p.errado + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Dandara deixou essa parte do cronograma para depois (vale 0). Vamos à próxima.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("O canteiro travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, naObra) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); erra();
      fala((naObra ? "🚧 O cronograma não aguentou a obra remarcada.\n" : "🔎 A equipe não liberou o canteiro.\n") + S.falha.why, "pr");
      log((naObra ? "🚧 nas rodadas · " : "🔎 conferência · ") + "✗ " + S.falha.t);
    }
    function vence(J, txt) {
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino(); mostraFicha(J);
      fala(seg ? "⭐ SEGREDO DA OBRA: o último dia útil do mês é DIATRABALHO(FIMMÊS(E8;0)+1;-1;feriados). Vai ao dia 1 do mês seguinte e volta um dia útil. FIMMÊS sozinho cai no fim de semana; DIATRABALHO(FIMMÊS(E8;0);-1) pula o próprio último dia quando ele é útil. +" + BONUS + " pts"
        : "🏆 Fase " + k + " concluída: " + txt + " Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "fase " + k) + " concluída");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ FASE " + (k + 1) : k === 7 ? "⭐ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    async function roda2() {
      fala("🔎 " + Fz.quem + " confere as fórmulas…", ""); await dorme(600);
      await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABAS[k]); entradas(k, D.f[k]).forEach(function (y) { ws.getRange(y[0]).values = y[1]; }); desenha(ws, k, D.f[k], null, false); await ctx.sync(); });
      var L0 = await le(k), J0 = julga(k, { pre: L0, base: D.f[k] }); if (!vivo(minha)) return; mostraFicha(J0);
      if (!resumo(J0).crit) return para(J0, false);
      var EV = noites(k, Sorte("OBRA|" + U + "|" + k + "|" + (st.voltas++))), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); sirene(); fala("🏗️ Canteiro aberto. " + Fz.quem + ": \"Vou remarcar a obra " + EV.length + " vezes. O cronograma tem que acompanhar.\"", "ar"); await dorme(1300);
      for (var i = 0; i < EV.length; i++) {
        if (!vivo(minha)) return;
        var e = EV[i]; ponto(i, "vem", "🔨");
        res[i] = await executa(k, e); await dorme(380);
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); (s === "certo" ? bate : s === "erro" ? poeira : erra)();
        if (s !== "certo") log("✗ rodada " + (i + 1) + ": " + e.txt);
      }
      if (!vivo(minha)) return;
      var J = julga(k, { pre: L0, base: D.f[k], ev: EV, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      vence(J, "✅ " + p.certo + " de " + EV.length + " rodadas certas.");
    }
    rel();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DO DIA <span>NO CANTEIRO</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🏗️") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Mestre(a) do Cronograma." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: em que rodada o seu cronograma marcou uma data errada, e o que na fórmula explicava isso?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "obra", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
