// PALCO EXCEL · Encontro 16 · DESAFIO: O CÉU SOB ENCOMENDA (versão pelo link)
// Arquétipo: CONSULTA AO CÉU / CÉU SOB ENCOMENDA (o aluno escreve CONSULTAS a um catálogo vivo; o PALCO gira o céu a cada noite e a cúpula
// acende as estrelas que a consulta encontra). Nenhum desafio anterior pôs o aluno para PERGUNTAR a uma base que muda inteira: aqui não há
// sistema quebrado (E15) nem ondas contra uma defesa (E14). O catálogo de 30 estrelas é reescrito toda noite e o pedido do visitante muda;
// só a consulta bem escrita (critério na célula, grade de critérios com os cabeçalhos certos, texto exato, E na linha e OU entre linhas)
// continua respondendo. A cúpula do Observatório da Serra desenha o céu da noite e acende em dourado as estrelas do pedido.
// Frase do jogo: o aluno responde aos pedidos dos visitantes do observatório, noite após noite, e só consegue se usar SOMASES, CONT.SES,
// MÉDIASES, a grade de critérios das funções BD, o Subtotal e o Filtro Avançado do jeito certo.
// Prova de esforço: o PALCO não confere célula de resposta. Em 12 noites ele reescreve o catálogo (e o pedido), lê o painel e compara com o
// céu de verdade (🌟 certo · ☁️ o painel deu erro · 🌑 contou o céu errado). Número digitado e critério digitado dentro da fórmula caem na
// primeira noite. No Subtotal, os minutos do diário mudam toda noite; no Filtro Avançado, o céu gira e a carta tem que sair de novo.
// Armadilhas: a fronteira (">=" ou ">"), argumentos na ordem do SOMASE, cabeçalho da grade diferente do catálogo, linha vazia na grade
// (pega TODAS), BDCONTAR em campo de texto (dá 0), texto na grade = "começa com" (Azul pega Azul-claro, Leão pega Leão Menor), E e OU
// trocados na grade, Subtotal sem classificar (a turma aparece duas vezes) e BDEXTRAIR que acha mais de uma (#NÚM!).
// Segredo: A ESTRELA DO LEÃO (BDEXTRAIR: uma só estrela responde ao pedido; a grade tem que ser exata).
//
// Mediação (Feuerstein): meta da noite em 1 frase (intencionalidade); visitantes e uma astrônoma que dependem da resposta (significado);
// uma linha "no trabalho" por fase (transcendência); exemplo resolvido + ficha visível antes de abrir a cúpula (competência);
// a pista e cada ✗ fazem PERGUNTA e apontam a noite em que a consulta errou e o que ela contou (regulação).
// SENAI SP · capacidades técnicas: SOMASES, CONT.SES, MÉDIASES com critério na célula; grade de critérios; BDCONTAR, BDCONTARA, BDSOMA,
// BDMÉDIA, BDMÍN, BDEXTRAIR; Classificar + Dados › Subtotal; Filtro Avançado com cópia para outro local.
// Socioemocionais: atenção a detalhes, pensamento crítico (desconfiar do resultado que "parece" certo), organização e autonomia.
// Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e15_voo.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function lo(t) { return String(t == null ? "" : t).trim().toLowerCase(); } // compara texto sem tirar acento (o Excel diferencia Ó de O)
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome + "\\(").test(norm(f)); }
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
function fv(v) {
  if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
  if (typeof v === "number") return String(Math.round(v * 100) / 100).replace(".", ",");
  return v === "" || v == null ? "(vazio)" : String(v);
}
function soma(l) { return l.reduce(function (s, x) { return s + x; }, 0); }

// ---------------------------------------------------------------- o céu
var CONST = ["Órion", "Cisne", "Dragão", "Leão", "Leão Menor", "Escorpião", "Pégaso", "Cruzeiro"];
var LIVRES = ["Órion", "Cisne", "Dragão", "Escorpião", "Pégaso", "Cruzeiro"]; // nenhum é começo de outro
var CORES = ["Azul", "Azul-claro", "Branca", "Amarela", "Laranja", "Vermelha"];
var CLIVRES = ["Azul-claro", "Branca", "Amarela", "Laranja", "Vermelha"];
var SIL1 = ["Al", "Be", "Ca", "Dra", "El", "Fo", "Gar", "Hy", "Ir", "Ka", "Lu", "Mi", "Nar", "Or", "Pol", "Ri", "Sa", "Te", "Va", "Ze", "Tu", "Ny"];
var SIL2 = ["ra", "nis", "tor", "lia", "dus", "mar", "vel", "sia", "ron", "ka", "bel", "dor", "xa", "tis"];
var CAMPOS = ["ESTRELA", "CONSTELAÇÃO", "COR", "BRILHO", "DISTÂNCIA"], NE = 30, LADO = 16;
var BRILHO = ["·", "∙", "•", "✦", "✶", "★"];

// critério de grade (funções BD e Filtro Avançado), como o Excel: vazio = todos; texto = COMEÇA COM; ="=x" = exato; operadores com número
function critOk(val, c) {
  if (c === "" || c == null) return true;
  if (typeof c === "number") return typeof val === "number" ? val === c : lo(val) === String(c);
  var s = String(c), m = /^(>=|<=|<>|>|<|=)(.*)$/.exec(s);
  if (m) {
    var op = m[1], r = m[2].trim(), n = r !== "" && !isNaN(+r) ? +r : null;
    if (n !== null) {
      if (typeof val !== "number") return op === "<>";
      return op === ">=" ? val >= n : op === "<=" ? val <= n : op === ">" ? val > n : op === "<" ? val < n : op === "<>" ? val !== n : val === n;
    }
    if (op === "=") return r === "" ? val === "" || val == null : lo(val) === lo(r);
    if (op === "<>") return lo(val) !== lo(r);
    return false;
  }
  return typeof val === "string" && lo(val).indexOf(lo(s)) === 0;
}
// grade: linhas de critério (objetos {campo: critério}); um registro passa se alguma linha passa inteira
function grade(cat, linhas) { return cat.filter(function (l) { return linhas.some(function (g) { return Object.keys(g).every(function (k) { return critOk(l[CAMPOS.indexOf(k)], g[k]); }); }); }); }

function nomes(g, n) { var v = []; while (v.length < n) { var x = g.um(SIL1) + g.um(SIL2) + (g.r() < 0.35 ? g.um(SIL2) : ""); if (v.indexOf(x) < 0) v.push(x); } return v; }
// catálogo: as estrelas pedidas (specs) + estrelas soltas, embaralhadas; distâncias sem repetir; evita(l) recusa estrela solta
function catalogo(g, specs, evita) {
  var usadas = {}, nm = nomes(g, NE), L = [];
  specs.forEach(function (s) { if (s.d != null) usadas[s.d] = 1; });
  function dist() { var d; do { d = g.ent(4, 980); } while (usadas[d]); usadas[d] = 1; return d; }
  specs.forEach(function (s) { L.push([null, s.c != null ? s.c : g.um(CONST), s.k != null ? s.k : g.um(CORES), s.b != null ? s.b : g.ent(1, 6), s.d != null ? s.d : dist()]); });
  while (L.length < NE) { var l = [null, g.um(CONST), g.um(CORES), g.ent(1, 6), 0]; l[4] = dist(); if (evita && evita(l)) { delete usadas[l[4]]; continue; } L.push(l); }
  g.emb(L); L.forEach(function (l, i) { l[0] = nm[i]; });
  return L;
}
function outro(g, v, x) { var o; do { o = g.um(v); } while (o === x); return o; }

// ---------------------------------------------------------------- as fases
var ABAS = [null, "CÉU 1 CONTAGEM", "CÉU 2 BRILHO", "CÉU 3 GRADE", "CÉU 4 SÓ O AZUL", "CÉU 5 UM OU OUTRO", "CÉU 6 DIÁRIO", "CÉU 7 CARTA", "CÉU 8 SEGREDO"];
var OUT = [null, ["I12"], ["I12", "I13"], ["I12", "I13"], ["I12", "I13"], ["I12", "I13"], null, null, ["I12"]];
var ROT = [null, ["QUANTAS ESTRELAS"], ["BRILHO TOTAL", "DISTÂNCIA MÉDIA"], ["QUANTAS", "DISTÂNCIA TOTAL"], ["QUANTAS", "A MAIS PERTO (anos-luz)"],
  ["QUANTAS", "DISTÂNCIA MÉDIA"], null, null, ["A ESTRELA"]];
var CAB3 = ["CONSTELAÇÃO", "COR", "BRILHO"];
// pedido fixo das fases 4, 5, 7 e do segredo (linhas da grade)
var PED = { 4: [{ "COR": "=Azul", "BRILHO": ">=4" }], 5: [{ "CONSTELAÇÃO": "=Cisne" }, { "COR": "=Vermelha", "BRILHO": ">=5" }],
  7: [{ "COR": "=Azul", "BRILHO": ">=4" }, { "CONSTELAÇÃO": "=Leão" }], 8: [{ "CONSTELAÇÃO": "=Leão", "COR": "=Amarela", "BRILHO": ">=5" }] };

function col(cat, j) { return cat.map(function (l) { return l[j]; }); }
function media(v) { return v.length ? soma(v) / v.length : null; }
// o que o painel CERTO mostra numa noite
function esperado(k, cat, p) {
  if (k === 1) return [cat.filter(function (l) { return l[1] === p[0] && l[3] >= p[1]; }).length];
  if (k === 2) { var s = cat.filter(function (l) { return l[2] === p[0] && l[4] <= p[1]; }); return [soma(col(s, 3)), media(col(s, 4))]; }
  if (k === 3) { var g3 = {}; CAB3.forEach(function (h, j) { if (p[j] !== "") g3[h] = p[j]; }); var s3 = grade(cat, [g3]); return [s3.length, soma(col(s3, 4))]; }
  if (k === 4) { var s4 = grade(cat, PED[4]); return [s4.length, Math.min.apply(null, col(s4, 4))]; }
  if (k === 5) { var s5 = grade(cat, PED[5]); return [s5.length, media(col(s5, 4))]; }
  if (k === 8) { var s8 = grade(cat, PED[8]); return [s8.length === 1 ? s8[0][0] : "#NÚM!"]; }
  return null;
}
// os jeitos errados mais comuns (o que o painel mostraria): o juiz usa para explicar a noite
function modelos(k, cat, p) {
  var M = {};
  function cnt(f) { return cat.filter(f).length; }
  if (k === 1) {
    M.soConst = [cnt(function (l) { return l[1] === p[0]; })]; M.soBrilho = [cnt(function (l) { return l[3] >= p[1]; })];
    M.maior = [cnt(function (l) { return l[1] === p[0] && l[3] > p[1]; })];
  }
  if (k === 2) {
    var a = cat.filter(function (l) { return l[2] === p[0]; }), b = cat.filter(function (l) { return l[2] === p[0] && l[4] < p[1]; }), s = cat.filter(function (l) { return l[2] === p[0] && l[4] <= p[1]; });
    M.semDist = [soma(col(a, 3)), media(col(a, 4))]; M.menor = [soma(col(b, 3)), media(col(b, 4))];
    M.trocado = [soma(col(s, 4)), media(col(s, 3))];
  }
  if (k === 3) { M.todas = [NE, soma(col(cat, 4))]; M.texto = [0, null]; }
  if (k === 4) {
    var c4 = grade(cat, [{ "COR": "Azul", "BRILHO": ">=4" }]), d4 = grade(cat, [{ "COR": "=Azul" }]), e4 = grade(cat, [{ "COR": "=Azul", "BRILHO": ">4" }]);
    M.comeca = [c4.length, Math.min.apply(null, col(c4, 4))]; M.semBrilho = [d4.length, Math.min.apply(null, col(d4, 4))];
    if (e4.length) M.maior = [e4.length, Math.min.apply(null, col(e4, 4))]; M.todas = [NE, Math.min.apply(null, col(cat, 4))];
  }
  if (k === 5) {
    var x1 = grade(cat, [{ "CONSTELAÇÃO": "=Cisne", "COR": "=Vermelha", "BRILHO": ">=5" }]), x2 = grade(cat, [{ "CONSTELAÇÃO": "=Cisne" }, { "COR": "=Vermelha" }]),
      x3 = grade(cat, [{ "CONSTELAÇÃO": "=Cisne", "BRILHO": ">=5" }, { "COR": "=Vermelha", "BRILHO": ">=5" }]), x4 = grade(cat, [{ "CONSTELAÇÃO": "=Cisne", "COR": "=Vermelha" }, { "BRILHO": ">=5" }]);
    M.tudoE = [x1.length, media(col(x1, 4))]; M.semBrilho = [x2.length, media(col(x2, 4))]; M.brilhoCisne = [x3.length, media(col(x3, 4))];
    M.linhaTrocada = [x4.length, media(col(x4, 4))]; M.todas = [NE, media(col(cat, 4))];
  }
  if (k === 8) { var s8 = grade(cat, [{ "CONSTELAÇÃO": "Leão", "COR": "=Amarela", "BRILHO": ">=5" }]); M.comeca = [s8.length === 1 ? s8[0][0] : "#NÚM!"]; }
  return M;
}

// ---------------------------------------------------------------- o mundo do aluno (fixo pela semente) e as noites
function pedido(k, g) {
  if (k === 1) return [g.um(CONST), g.ent(2, 5)];
  if (k === 2) return [g.um(CORES), g.ent(15, 70) * 10];
  if (k === 3) {
    var p = ["", "", ""], quais = g.emb([0, 1, 2]).slice(0, g.ent(2, 3));
    if (quais.indexOf(0) >= 0) p[0] = g.um(LIVRES);
    if (quais.indexOf(1) >= 0) p[1] = g.um(CLIVRES);
    if (quais.indexOf(2) >= 0) p[2] = g.r() < 0.7 ? ">=" + g.ent(2, 5) : "<=" + g.ent(2, 4);
    return p;
  }
  return null;
}
// as estrelas que a noite precisa ter (para cada armadilha aparecer)
function specs(k, g, p, i) {
  if (k === 1) { var o1 = outro(g, CONST, p[0]); return [{ c: p[0], b: p[1] }, { c: p[0], b: g.ent(p[1] + 1, 6) }, { c: p[0], b: g.ent(1, p[1] - 1) }, { c: o1, b: g.ent(p[1], 6) }, { c: o1, b: g.ent(p[1], 6) }]; }
  if (k === 2) { var o2 = outro(g, CORES, p[0]); return [{ k: p[0], d: p[1] }, { k: p[0], d: g.ent(30, p[1] - 10) }, { k: p[0], d: g.ent(p[1] + 10, 980) }, { k: o2, d: g.ent(30, p[1] - 10) }]; }
  if (k === 3) {
    var s = { c: p[0] || undefined, k: p[1] || undefined }, m = /^(>=|<=)(\d)$/.exec(p[2]);
    if (m) s.b = m[1] === ">=" ? g.ent(+m[2], 6) : g.ent(1, +m[2]);
    return [s, Object.assign({}, s)];
  }
  if (k === 4) {
    var L = [{ k: "Azul", b: g.ent(4, 6), d: g.ent(200, 600) }, { k: "Azul", b: 4 }, { k: "Azul-claro", b: g.ent(4, 6), d: g.ent(20, 150) }, { k: "Azul-claro", b: g.ent(4, 6) }];
    if (i % 2) L.push({ k: "Azul", b: g.ent(1, 3), d: g.ent(10, 190) });
    return L;
  }
  if (k === 5) {
    var nc = function () { return outro(g, CONST, "Cisne"); }, nv = function () { return outro(g, CORES, "Vermelha"); };
    var L5 = [{ c: "Cisne", b: g.ent(1, 4) }, { c: "Cisne" }, { c: nc(), k: "Vermelha", b: g.ent(5, 6) }, { c: nc(), k: "Vermelha", b: g.ent(1, 4) },
      { c: nc(), k: nv(), b: g.ent(5, 6) }, { c: nc(), k: "Vermelha", b: g.ent(5, 6) }];
    if (i % 3 === 0) L5.push({ c: "Cisne", k: "Vermelha", b: 6 });
    return L5;
  }
  if (k === 8) {
    var L8 = [{ c: "Leão", k: "Amarela", b: g.ent(5, 6) }, { c: "Leão", k: "Amarela", b: 4 }, { c: "Leão", k: outro(g, CORES, "Amarela"), b: 6 }];
    if (i % 4 !== 3) L8.push({ c: "Leão Menor", k: "Amarela", b: g.ent(5, 6) });
    return L8;
  }
  if (k === 7) {
    var sl = function () { return g.um(LIVRES); }, nz = function () { return g.um(["Branca", "Amarela", "Laranja", "Vermelha"]); };
    return [{ c: sl(), k: "Azul", b: g.ent(4, 6) }, { c: sl(), k: "Azul", b: g.ent(4, 6) }, { c: "Leão" }, { c: "Leão" }, { c: "Leão Menor", k: nz() }, { c: "Leão Menor", k: nz() },
      { c: sl(), k: "Azul-claro", b: g.ent(4, 6) }, { c: sl(), k: "Azul", b: g.ent(1, 3) }];
  }
  return [];
}
function evita(k) {
  if (k === 8) return function (l) { return l[1] === "Leão" && l[2] === "Amarela" && l[3] >= 5; };
  return null;
}
// a noite só serve se as armadilhas aparecem de verdade (o jeito errado dá outro número)
function noiteBoa(k, cat, p, esp) {
  var M = modelos(k, cat, p), dif = function (m) { return !m || m.some(function (x, j) { return !(x === esp[j] || (typeof x === "number" && typeof esp[j] === "number" && eqN(x, esp[j]))); }); };
  if (k === 1) return esp[0] >= 1 && dif(M.soConst) && dif(M.soBrilho) && dif(M.maior);
  if (k === 2) return esp[0] >= 1 && dif(M.semDist) && dif(M.menor) && dif(M.trocado);
  if (k === 3) return esp[0] >= 1 && esp[0] < NE;
  if (k === 4) return esp[0] >= 1 && dif(M.comeca) && dif(M.semBrilho);
  if (k === 5) return dif(M.tudoE) && dif(M.semBrilho) && dif(M.brilhoCisne) && dif(M.linhaTrocada);
  if (k === 8) return esp[0] !== "#NÚM!";
  return true;
}
function posicoes(g) { return g.emb(serie(LADO * LADO, function (i) { return i; })).slice(0, NE); }
function umaNoite(k, g, i) {
  for (var t = 0; t < 200; t++) {
    var p = pedido(k, g), cat = catalogo(g, specs(k, g, p, i), evita(k)), esp = esperado(k, cat, p);
    if (noiteBoa(k, cat, p, esp)) return { cat: cat, p: p, esp: esp, pos: posicoes(g) };
  }
  throw new Error("noite impossível na fase " + k);
}
function noites(k, g) {
  var n = k === 8 ? 8 : 12, L = [];
  for (var i = 0; i < n; i++) {
    var e = umaNoite(k, g, i);
    e.txt = k === 1 ? "pedido: " + e.p[0] + ", brilho mínimo " + e.p[1] : k === 2 ? "pedido: estrelas " + e.p[0] + ", até " + e.p[1] + " anos-luz"
      : k === 3 ? "o Tonico pediu: " + CAB3.map(function (h, j) { return h + " " + (e.p[j] === "" ? "(qualquer)" : e.p[j]); }).join(" · ") : "o céu girou: 30 estrelas novas no catálogo";
    L.push(e);
  }
  return L;
}
// DIÁRIO do Rui (fase 6): 18 observações, 4 turmas, fora de ordem
var TURMAS = ["Turma Ágata", "Turma Berilo", "Turma Cristal", "Turma Diamante"];
function diario(g) {
  var t = []; TURMAS.forEach(function (x, i) { for (var j = 0; j < [5, 4, 5, 4][i]; j++) t.push(x); });
  do { g.emb(t); } while (t.some(function (x, i) { return i > 0 && x === t[i - 1]; }) && g.r() < 0.97);
  return t.map(function (x) { return [x, g.um(CONST), g.ent(3, 25), g.ent(10, 90)]; });
}
// Filtro Avançado (fase 7): a carta certa de um catálogo
function carta(cat) { return grade(cat, PED[7]); }
function mundo(U) {
  var g = Sorte("CEU|" + U), f = [null];
  [1, 2, 3, 4, 5, 8].forEach(function (k) { f[k] = umaNoite(k, Sorte("CEU|" + U + "|base|" + k), 0); });
  f[6] = { dia: diario(g) };
  f[7] = umaNoite(7, Sorte("CEU|" + U + "|carta|0"), 0);
  return { f: f };
}
function noiteCarta(U, r) { return umaNoite(7, Sorte("CEU|" + U + "|carta|" + r), r); }

// ---------------------------------------------------------------- o juiz
function confere1(v, x) {
  if (x === null) return v === "" || eErro(v);
  if (typeof x === "number") return eqN(v, x);
  return typeof v === "string" && !eErro(v) && lo(v) === lo(x);
}
// 🌟 certo · ☁️ o painel deu erro · 🌑 o painel contou o céu errado
function status(e, r) {
  if (!r || !r.v) return "erro";
  if (e.esp.every(function (x, j) { return confere1(r.v[j], x); })) return "certo";
  return r.v.some(function (v, j) { return eErro(v) && !eErro(e.esp[j]); }) ? "erro" : "errado";
}
function placar(X) { var p = { certo: 0, erro: 0, errado: 0 }; X.ev.forEach(function (e, i) { p[status(e, X.res[i])]++; }); return p; }

var FICHA = [null,
  [["formula", "QUANTAS ESTRELAS (I12) é fórmula", 1], ["usa", "I12 usa CONT.SES", 1], ["noite", "As 12 noites saíram certas, com o pedido mudando", 1],
    ["op", "O mínimo entra como \">=\"&I9 (operador entre aspas, célula fora)", 0]],
  [["formula", "BRILHO TOTAL e DISTÂNCIA MÉDIA são fórmulas", 1], ["usa", "I12 usa SOMASES e I13 usa MÉDIASES", 1], ["noite", "As 12 noites saíram certas", 1],
    ["formato", "DISTÂNCIA MÉDIA com 1 casa decimal", 0]],
  [["grade", "Os cabeçalhos da grade (H8:J8) são iguais aos do catálogo", 1], ["formula", "QUANTAS e DISTÂNCIA TOTAL são fórmulas", 1],
    ["usa", "I12 usa BDCONTAR ou BDCONTARA e I13 usa BDSOMA", 1], ["noite", "Os 12 pedidos do Tonico saíram certos", 1],
    ["campo", "O campo da BDSOMA vem pelo nome (\"DISTÂNCIA\") ou pela célula do cabeçalho", 0]],
  [["formula", "QUANTAS e A MAIS PERTO são fórmulas", 1], ["usa", "I12 usa BDCONTAR ou BDCONTARA e I13 usa BDMÍN", 1], ["noite", "As 12 noites saíram certas (só o Azul de verdade)", 1],
    ["conta", "QUANTAS usa BDCONTARA (conta qualquer campo)", 0]],
  [["formula", "QUANTAS e DISTÂNCIA MÉDIA são fórmulas", 1], ["usa", "I12 usa BDCONTAR ou BDCONTARA e I13 usa BDMÉDIA", 1], ["noite", "As 12 noites saíram certas", 1],
    ["formato", "DISTÂNCIA MÉDIA com 1 casa decimal", 0]],
  [["subtotal", "Dados › Subtotal aplicado: um grupo por turma, cada total bate", 1], ["noite", "Os totais acompanharam as 12 noites do diário", 1],
    ["duplo", "ESTRELAS VISTAS também ganhou subtotal", 0]],
  [["carta", "A carta tem só as estrelas do pedido, na ordem do catálogo", 1], ["noites", "A carta saiu certa em 3 noites (o céu girou entre elas)", 1],
    ["exato", "A grade usa texto exato (=\"=Azul\" e =\"=Leão\")", 0]],
  [["formula", "A ESTRELA (I12) é fórmula", 1], ["usa", "I12 usa BDEXTRAIR", 1], ["noite", "As 8 noites devolveram a estrela certa", 1]]];
var USA = [null, [["COUNTIFS"]], [["SUMIFS"], ["AVERAGEIFS"]], [["DCOUNTA", "DCOUNT"], ["DSUM"]], [["DCOUNTA", "DCOUNT"], ["DMIN"]], [["DCOUNTA", "DCOUNT"], ["DAVERAGE"]], null, null, [["DGET"]]];
var USAQ = [null,
  "Contar com UMA ou mais condições, cada uma com o seu intervalo: que função faz isso numa célula só?",
  "Somar o brilho com condições, e tirar a média da distância com as mesmas condições: que duas funções terminadas em SES fazem isso?",
  "A grade H8:J9 é o critério. Que função conta (BDCONTAR ou BDCONTARA) e qual soma (BDSOMA) olhando uma grade?",
  "Contar pela grade e achar a MENOR distância pela grade: quais duas funções BD fazem isso?",
  "Contar pela grade e tirar a MÉDIA da distância pela grade: quais duas funções BD fazem isso?",
  null, null,
  "Uma função BD devolve o próprio conteúdo da célula (o nome da estrela), e não uma conta. Qual?"];
var DICAS = [null,
  { soConst: "A fórmula contou todas as estrelas da constelação, sem olhar o brilho. No CONT.SES, cada condição é um par intervalo;critério: falta o par do BRILHO.",
    soBrilho: "Contou todas as estrelas fortes do céu, de qualquer constelação. Falta o par da CONSTELAÇÃO (C8:C37;I8).",
    maior: "Uma estrela com brilho IGUAL ao mínimo entra no pedido. O critério é \">\"&I9 ou \">=\"&I9?",
    fixo: "O pedido mudou e a fórmula respondeu o mesmo. Ela usa as células I8 e I9 ou um nome e um número digitados dentro dela?",
    gen: "Leia o pedido em voz alta: estrelas da constelação de I8 E com brilho maior ou igual a I9. A fórmula diz isso, com os intervalos C e E?" },
  { semDist: "Somou o brilho de todas as estrelas da cor, até as distantes demais. Falta o par da DISTÂNCIA com \"<=\"&I9.",
    menor: "Uma estrela EXATAMENTE na distância máxima entra (é \"até\"). O critério é \"<\"&I9 ou \"<=\"&I9?",
    trocado: "Os números saíram trocados: o BRILHO TOTAL soma a coluna E (BRILHO) e a média é da coluna F (DISTÂNCIA). No SOMASES, o intervalo que soma vem PRIMEIRO.",
    fixo: "A cor e a distância mudaram e a fórmula não. Ela usa I8 e I9?",
    gen: "No SOMASES e no MÉDIASES o primeiro argumento é o que se soma ou se tira a média; depois vêm os pares intervalo;critério. Confira a ordem." },
  { todas: "Contou o céu inteiro (30 estrelas). A grade da fórmula pega uma linha VAZIA? Linha vazia na grade quer dizer \"qualquer estrela\". Use só H8:J9.",
    texto: "Deu 0. O BDCONTAR só conta números: no campo ESTRELA (texto) ele não acha nada. Use um campo numérico ou o BDCONTARA.",
    gen: "A grade é H8:J9: cabeçalhos na linha 8, pedido do Tonico na linha 9. O banco de dados é B7:F37 (com o cabeçalho). A fórmula usa os três pedaços certos?" },
  { comeca: "Entrou estrela Azul-claro. Na grade, Azul quer dizer \"começa com Azul\". Para o Azul exato, escreva na célula =\"=Azul\".",
    semBrilho: "Entraram estrelas azuis fracas. Falta o BRILHO >=4 na MESMA linha da cor (mesma linha = E).",
    maior: "Uma azul com brilho EXATAMENTE 4 entra. O critério está >4 ou >=4?",
    todas: "A consulta pegou o céu inteiro: a grade tem uma linha vazia no intervalo ou nenhum critério embaixo dos cabeçalhos.",
    gen: "A grade precisa de dois cabeçalhos iguais aos do catálogo (COR e BRILHO) e, na linha de baixo, =\"=Azul\" e >=4, lado a lado." },
  { tudoE: "Saiu quase nada: o Cisne, a cor e o brilho estão na MESMA linha (isso é E). O pedido é Cisne OU vermelha forte: duas linhas.",
    semBrilho: "Entraram vermelhas fracas. O BRILHO >=5 vai na linha da Vermelha (mesma linha = E).",
    brilhoCisne: "Faltou estrela fraca do Cisne. Do Cisne valem TODAS; o BRILHO >=5 vale só para as vermelhas. Ele não pode estar na linha do Cisne.",
    linhaTrocada: "O brilho ficou sozinho numa linha: aí ENTRA toda estrela forte, de qualquer cor. O brilho vai junto da Vermelha.",
    todas: "Contou o céu inteiro: a grade da fórmula tem uma linha vazia no meio ou embaixo.",
    gen: "Linha 1 da grade: CONSTELAÇÃO =\"=Cisne\". Linha 2: COR =\"=Vermelha\" e BRILHO >=5. O intervalo da grade pega as duas linhas, e nenhuma vazia." },
  null, null,
  { comeca: "Deu #NÚM!: a grade achou MAIS de uma estrela. Leão sem o = também pega o Leão Menor. Texto exato: =\"=Leão\".",
    num: "Deu #NÚM!: mais de uma estrela respondeu à grade. Confira o texto exato da constelação e o BRILHO >=5.",
    valor: "Deu #VALOR!: nenhuma estrela respondeu. Os cabeçalhos estão iguais aos do catálogo, e a cor está escrita certo?",
    gen: "O pedido é uma estrela só: COR Amarela, CONSTELAÇÃO exatamente Leão e BRILHO >=5, tudo na mesma linha da grade." }];

function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function temExato(G, txt) { return (G || []).some(function (l) { return l.some(function (v) { return lo(v) === lo("=" + txt); }); }); }
function desejavel(k, id, L) {
  var F = L.f || [];
  if (id === "op") return /">="&\$?I\$?9(?![0-9])/.test(norm(F[0]));
  if (id === "formato") return /0[.,]0(?!0)/.test(String((L.nf || [])[1] || ""));
  if (id === "campo") return /DSUM\([^,]+,("DIST[^"]*NCIA"|\$?F\$?7),/.test(norm(F[1]));
  if (id === "conta") return temFn(F[0], "DCOUNTA");
  if (id === "exato") return temExato(L.g, "Azul") && temExato(L.g, "Leão");
  if (id === "duplo") return !!L.duplo;
  return false;
}
function quem(k) { return FASES[k].quem; }
// L = { f, v, nf, h (cabeçalhos H8:J8), g (grade H7:K14) } lido antes das noites. X = { pre: L, ev, res }
function julga(k, D, X) {
  var L = X.pre, F = L.f, res = {}, Q = quem(k);
  if (k === 3) {
    var h = L.h || [], j3 = -1; CAB3.forEach(function (c, j) { if (j3 < 0 && lo(h[j]) !== lo(c)) j3 = j; });
    res.grade = j3 < 0 ? [true] : [false, Q + ": \"Na grade, a célula " + "HIJ".charAt(j3) + "8 tem " + fv(h[j3]) + " e o catálogo chama essa coluna de " + CAB3[j3] +
      ". A função BD só reconhece o cabeçalho escrito IGUAL ao do catálogo (acento conta). Copie os cabeçalhos do catálogo com Ctrl+C.\""];
  }
  var j0 = -1; F.forEach(function (f, j) { if (j0 < 0 && !eF(f)) j0 = j; });
  res.formula = j0 < 0 ? [true] : [false, Q + ": \"" + ROT[k][j0] + " (" + OUT[k][j0] + ") " + (String(F[j0]) === "" ? "está vazio" : "tem " + fv(L.v[j0]) + " digitado") +
    ". Hoje à noite o céu gira e esse número fica velho. Quem responde ao céu é uma FÓRMULA.\""];
  if (USA[k]) res.usa = USA[k].every(function (alt, j) { return alt.some(function (n) { return temFn(F[j], n); }); }) ? [true] : [false, Q + ": \"" + USAQ[k] + "\""];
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
  var v = r && r.v ? r.v[j] : null, got = r && r.v ? fv(v) : "nada (o PALCO não conseguiu ler o painel" + (r && r.err ? ": " + r.err : "") + ")";
  var M = modelos(k, e.cat, e.p), tag = null;
  if ((k === 1 || k === 2) && F && F[j] && !(cita(F[j], "I8") && cita(F[j], "I9"))) tag = "fixo";
  var bate = function (a, b) { return confere1(a, b) || (eErro(a) && eErro(b) && sa(a).replace(/[^a-z]/g, "") === sa(b).replace(/[^a-z]/g, "")); };
  if (!tag && r && r.v) Object.keys(M).forEach(function (m) { if (!tag && M[m].every(function (x, q) { return x == null || bate(r.v[q], x); }) && !bate(v, e.esp[j])) tag = m; });
  if (!tag) Object.keys(M).forEach(function (m) { if (!tag && M[m][j] != null && bate(v, M[m][j]) && !bate(v, e.esp[j])) tag = m; });
  if (!tag && k === 8 && eErro(v)) tag = /NUM|NÚM/i.test(v) ? "num" : /VAL/i.test(v) ? "valor" : null;
  var dica = DICAS[k][tag] || DICAS[k].gen;
  return quem(k) + ": \"Noite " + (i + 1) + " · " + e.txt + ". " + ROT[k][j] + " (" + OUT[k][j] + ") mostrou " + got + " e o céu de verdade tinha " + fv(e.esp[j]) + ". " + dica + "\"";
}
// fase 6: o diário (F, V = fórmulas e valores de B8:E50; base = o diário original)
function subtot(F, V, c, v) {
  var sub = [], fim = -1;
  for (var i = 0; i < F.length; i++) { var f = String(F[i][v]); if (eF(f) && /SUBTOTAL\((9|109),/.test(norm(f))) { sub.push(i); fim = i; } }
  if (sub.length < 2) return { ok: false, grupos: 0, total: 0, sub: sub };
  var tot = 0, ini = 0, vistos = {}, ok = true, rep = false;
  for (var s = 0; s < sub.length - 1; s++) {
    var sm = 0, nome = null, n = 0;
    for (var r = ini; r < sub[s]; r++) {
      var x = String(V[r][c]).trim(); if (x === "" && V[r][v] === "") continue;
      if (nome == null) nome = x; else if (sa(x) !== sa(nome)) ok = false;
      if (typeof V[r][v] === "number") sm += V[r][v]; n++;
    }
    if (!n) ok = false; if (vistos[sa(nome)]) { ok = false; rep = true; } vistos[sa(nome)] = 1;
    if (typeof V[sub[s]][v] !== "number" || Math.abs(V[sub[s]][v] - sm) > 1e-6) ok = false;
    tot += sm; ini = sub[s] + 1;
  }
  if (ini !== sub[sub.length - 1]) ok = false;
  if (Math.abs(V[fim][v] - tot) > 1e-6) ok = false;
  return { ok: ok, grupos: sub.length - 1, total: V[fim][v], sub: sub, rep: rep };
}
// linhas de registro do diário (nem subtotal, nem vazia)
function registros(F, V) { var L = []; for (var i = 0; i < F.length; i++) { var t = String(V[i][0]).trim(); if (t !== "" && typeof V[i][3] === "number" && !eF(F[i][3])) L.push(i); } return L; }
function julgaDiario(D, X) {
  var L = X.pre, res = {}, Q = quem(6), base = D.f[6].dia, s = subtot(L.f, L.v, 0, 3), reg = registros(L.f, L.v);
  var cont = {}; reg.forEach(function (i) { cont[sa(L.v[i][0])] = (cont[sa(L.v[i][0])] || 0) + 1; });
  var igual = reg.length === base.length && TURMAS.every(function (t) { return cont[sa(t)] === base.filter(function (l) { return l[0] === t; }).length; });
  var tot = soma(reg.map(function (i) { return L.v[i][3]; }));
  var why = !s.sub.length ? "Ainda não há Subtotal no diário. Classifique pela TURMA (Dados › Classificar) e use Dados › Subtotal: a cada alteração em TURMA, Soma, em MINUTOS."
    : s.rep ? "A mesma turma apareceu em dois grupos: o Subtotal fecha um grupo toda vez que a TURMA muda. Classifique pela TURMA ANTES (remova o Subtotal, classifique e aplique de novo)."
    : !igual ? "O diário perdeu ou ganhou linhas. O Subtotal só ACRESCENTA as linhas de total; as 18 observações continuam lá. Desfaça e aplique de novo."
    : s.grupos !== TURMAS.length ? "Eram " + TURMAS.length + " turmas e saíram " + s.grupos + " grupos. O Subtotal foi feito a cada alteração em TURMA?"
    : "Algum total não bate com o seu grupo, ou o Total Geral não soma tudo. Os totais estão na coluna MINUTOS, com a função Soma?";
  res.subtotal = s.ok && igual && s.grupos === TURMAS.length && eqN(s.total, tot) ? [true] : [false, Q + ": \"" + why + "\""];
  res.duplo = [!!L.duplo];
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && !(X.res[i] && X.res[i].ok)) i0 = i; });
    res.noite = i0 < 0 ? [true] : [false, Q + ": \"Noite " + (i0 + 1) + " · mudaram os MINUTOS das observações. " + (X.res[i0] && X.res[i0].msg ? X.res[i0].msg : "Um total ficou parado no valor antigo.") +
      " O total do Subtotal é a fórmula SUBTOTAL(9;…): número digitado no lugar dela não acompanha o diário.\""];
  }
  return ficha(6, res);
}
function noitesDiario(g, n) { return serie(n, function () { return serie(18, function () { return g.ent(10, 90); }); }); }
// fase 7: compara a carta do aluno (linhas de L8:P…) com a carta certa
function julgaCarta(cat, rows) {
  var ok = carta(cat), lin = rows.filter(function (l) { return l.some(function (x) { return x !== "" && x != null; }); });
  var nm = lin.map(function (l) { return String(l[0]); }), cert = ok.map(function (l) { return l[0]; });
  var igual = lin.length === ok.length && ok.every(function (l, i) { return l.every(function (x, j) { return confere1(lin[i][j], x); }); });
  var vaz = rows.length >= ok.length && rows.slice(0, lin.length).every(function (l) { return l.some(function (x) { return x !== "" && x != null; }); });
  if (igual && vaz) return [true];
  var Q = quem(7), por = cat.reduce(function (o, l) { o[l[0]] = l; return o; }, {});
  var extra = nm.filter(function (n) { return cert.indexOf(n) < 0; }).map(function (n) { return por[n]; }).filter(Boolean), falta = cert.filter(function (n) { return nm.indexOf(n) < 0; }).map(function (n) { return por[n]; });
  var w, az = function (l) { return /^azul/i.test(l[2]); }, le = function (l) { return /^leão/i.test(l[1]); };
  var tudoE = lin.length < ok.length && nm.every(function (n) { var l = por[n]; return l && l[1] === "Leão" && l[2] === "Azul" && l[3] >= 4; });
  if (!lin.length) w = "A carta está vazia. Se o Filtro Avançado já rodou, nenhuma estrela passou: Azul, brilho e Leão na MESMA linha da grade querem dizer E, e o pedido é (Azul forte) OU Leão, em duas linhas. Se ainda não rodou: Dados › Avançado › Copiar para outro local, Copiar para: L7:P7.";
  else if (tudoE) w = "Saiu quase nada: Azul, brilho e Leão estão todos na MESMA linha (E). O pedido é (Azul forte) OU Leão: duas linhas.";
  else if (extra.some(function (l) { return l[1] === "Leão Menor" && !az(l); })) w = "Entrou estrela do Leão Menor: na grade, Leão quer dizer \"começa com Leão\". Escreva =\"=Leão\".";
  else if (extra.some(function (l) { return l[2] === "Azul-claro" && !le(l); })) w = "Entrou estrela Azul-claro: na grade, Azul é \"começa com\". Escreva =\"=Azul\".";
  else if (extra.some(function (l) { return l[2] === "Azul" && l[3] < 4 && !le(l); })) w = "Entrou azul fraca: o BRILHO >=4 tem que estar na MESMA linha do Azul.";
  else if (extra.some(function (l) { return l[1] === "Leão Menor"; })) w = "Entrou estrela do Leão Menor: na grade, Leão quer dizer \"começa com Leão\". Escreva =\"=Leão\".";
  else if (extra.some(function (l) { return l[2] === "Azul-claro"; })) w = "Entrou estrela Azul-claro: na grade, Azul é \"começa com\". Escreva =\"=Azul\".";
  else if (extra.some(function (l) { return l[2] === "Azul" && l[3] < 4; })) w = "Entrou azul fraca: o BRILHO >=4 tem que estar na MESMA linha do Azul.";
  else if (falta.length && !extra.length && falta.every(function (l) { return l[1] === "Leão"; })) w = "Faltaram estrelas do Leão. O Leão é OUTRA linha da grade (OU), sozinho, e o intervalo de critérios tem que pegar essa linha.";
  else if (extra.length) w = "Entraram estrelas que não são do pedido (por exemplo " + extra[0][0] + ", " + extra[0][1] + ", " + extra[0][2] + ", brilho " + extra[0][3] + "). A grade tem linha vazia ou critério solto?";
  else if (falta.length) w = "Faltou " + falta[0][0] + " (" + falta[0][1] + ", " + falta[0][2] + ", brilho " + falta[0][3] + "). O intervalo do catálogo vai de B7 até F37?";
  else w = "As estrelas estão certas, mas fora de ordem ou com colunas a mais. Copie para L7:P7 sem classificar a carta.";
  return [false, Q + ": \"" + w + "\""];
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}

// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "A PRIMEIRA ENCOMENDA", ic: "🔢", cor: "#1F3A93", quem: "Astrônoma Iara", regra: "Contar as estrelas da constelação pedida com brilho de no mínimo o pedido.",
    faz: "Em I12, conte com CONT.SES as estrelas da constelação de I8 com BRILHO maior ou igual a I9. Use as células no critério: \">=\"&I9.",
    brief: "Boa noite! Sou a Iara, a astrônoma do Observatório da Serra. Os visitantes chegam com pedidos: quantas estrelas do Órion com brilho 3 ou mais dá para ver hoje? Eu não dou conta de contar no catálogo à mão. A cada noite o céu gira e o pedido muda.",
    ex: ["Uma loja: quantas vendas da Ana com valor de 50 ou mais (o mínimo está em G4).", "=CONT.SES(B5:B40;\"Ana\";D5:D40;\">=\"&G4)", "\">=\"&G4: o operador vai entre aspas e a célula fica fora, ligada pelo &. Escrito \">=G4\", o Excel procura o texto G4."],
    trab: "No trabalho: quantos pedidos de um cliente acima de um valor, quantos chamados de uma equipe com prioridade alta. O limite numa célula deixa o relatório reutilizável." },
  { nome: "O BRILHO DA COR", ic: "➕", cor: "#7D3C98", quem: "Astrônoma Iara", regra: "Somar o brilho e tirar a média da distância das estrelas da cor pedida, até a distância máxima.",
    faz: "I12 = SOMASES do BRILHO com COR igual a I8 e DISTÂNCIA \"<=\"&I9. I13 = MÉDIASES da DISTÂNCIA com as mesmas condições.",
    brief: "Hoje vem uma escola. A professora quer saber o brilho somado das estrelas de uma cor que estão perto (até uma distância) e a que distância elas ficam, em média. Cor e distância mudam a cada turma que entra.",
    ex: ["O total vendido de Bolo pela Ana, e o ticket médio dessas vendas.", "=SOMASES(D5:D40;B5:B40;\"Ana\";C5:C40;\"Bolo\") e =MÉDIASES(D5:D40;B5:B40;\"Ana\";C5:C40;\"Bolo\")", "No SOMASES o que se SOMA vem primeiro (no SOMASE antigo era o último). Trocar a ordem soma a coluna errada."],
    trab: "No trabalho: faturamento por região e produto, prazo médio de entrega por transportadora. Um total e uma média com as mesmas condições." },
  { nome: "A GRADE DO GUIA", ic: "🗂️", cor: "#117A65", quem: "Guia Tonico", regra: "Os cabeçalhos da grade são a ponte: o Tonico escreve os pedidos embaixo deles.",
    faz: "Escreva em H8:J8 os cabeçalhos CONSTELAÇÃO, COR e BRILHO, iguais aos do catálogo. Toda noite o Tonico escreve o pedido em H9:J9. I12 = BDCONTARA (ou BDCONTAR de um campo numérico) e I13 = BDSOMA da DISTÂNCIA, as duas com a grade H8:J9.",
    brief: "Ê, sou o Tonico, o guia das trilhas noturnas. Eu não sei fórmula nenhuma, mas sei escrever o que o grupo quer embaixo de uma palavra. Você monta a grade e as fórmulas; eu só escrevo o pedido. Às vezes deixo uma casa vazia: quer dizer qualquer uma.",
    ex: ["Um estoque: quanto há de Parafuso na região Sul.", "Grade G4:H5 com REGIÃO e PRODUTO, Sul e Parafuso embaixo. =BDSOMA(B4:E40;\"QTD\";G4:H5)", "Cabeçalho da grade diferente do banco (REGIAO sem til) e a função não reconhece a coluna. Célula vazia embaixo do cabeçalho = qualquer valor."],
    trab: "No trabalho: um painel de consulta onde o colega só escreve o filtro (setor, mês, situação) e os totais se refazem." },
  { nome: "SÓ O AZUL", ic: "🔵", cor: "#2471A3", quem: "Astrônoma Iara", regra: "Na grade, texto quer dizer \"começa com\": Azul pega Azul-claro. Texto exato é =\"=Azul\".",
    faz: "Monte a grade perto de H8 (COR exatamente Azul e BRILHO >=4, na mesma linha). I12 = quantas (BDCONTARA) e I13 = a mais perto (BDMÍN da DISTÂNCIA).",
    brief: "Um casal de fotógrafos quer só estrelas azuis de verdade, fortes, e quer saber qual fica mais perto. As azul-claras eles dispensam. Cuidado: o catálogo tem muitas azul-claras perto daqui.",
    ex: ["Clientes que se chamam exatamente Ana (e não Anabela).", "Na grade, embaixo de NOME: =\"=Ana\". Na célula aparece =Ana.", "Escrito só Ana, a grade pega Ana, Anabela e Ananias: texto na grade é \"começa com\"."],
    trab: "No trabalho: código P-20 que não pode puxar o P-200, a filial Centro que não pode puxar Centro-Oeste. O texto exato evita somar o que não é." },
  { nome: "UM OU OUTRO", ic: "🔀", cor: "#B03A2E", quem: "Guia Tonico", regra: "Linhas diferentes da grade = OU; mesma linha = E.",
    faz: "Pedido fixo: estrelas do Cisne OU estrelas vermelhas com BRILHO >=5. Monte a grade em H8 com as linhas certas. I12 = quantas e I13 = distância média (BDMÉDIA).",
    brief: "Hoje o grupo se dividiu: metade quer o Cisne inteiro, metade quer as vermelhas mais fortes do céu, de qualquer constelação. Uma estrela que é as duas coisas conta uma vez só. Eu vou levar todo mundo junto.",
    ex: ["Clientes de Santos OU pedidos de 500 ou mais.", "Grade F4:G6: F5 = Santos (G5 vazio); G6 = >=500 (F6 vazio). =BDSOMA(B4:D40;\"VALOR\";F4:G6)", "Na mesma linha seria Santos E >=500. E uma linha toda vazia no intervalo da grade pega TODO mundo."],
    trab: "No trabalho: clientes de duas regiões, ou produtos em falta OU vencidos. A grade escreve qualquer mistura de E e OU sem fórmula comprida." },
  { nome: "O DIÁRIO DO RUI", ic: "📑", cor: "#6E2C00", quem: "Bibliotecário Rui", regra: "Classifique pela TURMA e use Dados › Subtotal: os totais acompanham o diário quando os minutos mudam.",
    faz: "Na aba " + "CÉU 6 DIÁRIO" + ": classifique pela TURMA e aplique Dados › Subtotal (a cada alteração em TURMA, usar Soma, em MINUTOS). Depois aperte 🔭 ABRIR A CÚPULA.",
    brief: "Sou o Rui, cuido do diário de observação. Cada turma anota quantos minutos olhou o céu. Eu preciso do total de cada turma e do total geral, e o diário muda toda noite, porque as turmas corrigem os minutos.",
    ex: ["Vendas por vendedor, com total de cada um.", "Classificar por VENDEDOR; Dados › Subtotal: a cada alteração em VENDEDOR, Soma, em VALOR.", "Sem classificar, o vendedor aparece em dois grupos e ganha dois totais. Os botões 1 2 3 à esquerda mostram só os totais."],
    trab: "No trabalho: fechamento por setor, por mês, por cliente, em segundos e sem fórmula escrita à mão. Os totais usam SUBTOTAL(9;…), que não conta duas vezes." },
  { nome: "A CARTA CELESTE", ic: "🗺️", cor: "#1B2631", quem: "Astrônoma Iara", regra: "Três noites, três cartas: o Filtro Avançado copia só as estrelas do pedido.",
    faz: "Monte a grade em H8:J10 com (COR =\"=Azul\" e BRILHO >=4) OU CONSTELAÇÃO =\"=Leão\". Dados › Avançado › Copiar para outro local, Copiar para: L7:P7. Aperte 🔭 CONFERIR A CARTA. A cada carta certa o céu gira e você roda o filtro de novo.",
    brief: "O planetário da cidade pediu uma carta celeste: a lista das azuis fortes e de todas as estrelas do Leão, para imprimir. Três noites seguidas. Eu não quero apagar o catálogo: a carta vai ao lado.",
    ex: ["Uma lista de clientes Ouro ou de Mogi, copiada ao lado.", "Grade com PLANO =\"=Ouro\" numa linha e CIDADE =\"=Mogi\" na outra. Dados › Avançado › Copiar para outro local.", "O Filtro Avançado não é fórmula: ele copia os dados da hora. Se o catálogo muda, roda de novo (Ctrl+Y não refaz o filtro)."],
    trab: "No trabalho: extrair a lista de inadimplentes, de pedidos atrasados ou de peças críticas para outra aba ou outro arquivo, sem mexer na base." },
  { nome: "A ESTRELA DO LEÃO", ic: "⭐", cor: "#B7950B", quem: "Astrônoma Iara", regra: "Uma estrela só responde: Amarela, do Leão (não do Leão Menor), brilho 5 ou mais.",
    faz: "Na aba CÉU 8 SEGREDO, monte a grade (perto de H8) e faça I12 = BDEXTRAIR do campo ESTRELA. Se der #NÚM!, a grade pegou mais de uma.",
    brief: "Segredo do observatório: toda noite UMA estrela amarela e forte do Leão é a estrela-guia dos visitantes. Eu quero o NOME dela, não uma conta. E o Leão Menor vive tentando roubar o lugar.",
    ex: ["O nome do produto de código exatamente P-20.", "=BDEXTRAIR(B4:D40;\"PRODUTO\";F4:F5) com F5 = =\"=P-20\".", "BDEXTRAIR devolve UM valor: se a grade acha duas linhas, dá #NÚM!; se não acha nenhuma, #VALOR!."],
    trab: "No trabalho: buscar o único registro que atende a várias condições (o pedido daquele cliente naquela data), avisando quando há duplicidade." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Iara: \"Escreva em I9 um número maior que todos os brilhos (7). O painel tem que dar 0. Volte para 1: tem que dar todas da constelação. Os dois pares intervalo;critério estão lá?\"",
  "Iara: \"Em I9, escreva a distância EXATA de uma estrela da cor de I8. Ela entra na soma? E o primeiro intervalo do SOMASES é a coluna que você quer somar?\"",
  "Tonico: \"Clique em H8 e no CONSTELAÇÃO do catálogo, B7… quero dizer C7. Estão escritos igualzinho? E a grade da fórmula termina na linha 9 ou pega a 10, vazia?\"",
  "Iara: \"Filtre o catálogo de cabeça: quantas Azul-claro fortes há? Se o painel conta elas, o que a grade está entendendo quando lê Azul?\"",
  "Tonico: \"Pegue uma estrela fraca do Cisne. Ela entra no pedido? E uma vermelha fraca de outra constelação? Em qual linha da grade fica o BRILHO?\"",
  "Rui: \"Antes do Subtotal, as turmas estão juntinhas, uma embaixo da outra? Olhe os totais: algum número está digitado em vez de SUBTOTAL?\"",
  "Iara: \"Quantas linhas tem a sua grade? O intervalo de critérios do Filtro Avançado pega exatamente as linhas que você escreveu, sem uma vazia?\"",
  "Iara: \"Deu #NÚM!? Conte quantas estrelas amarelas fortes há no Leão E no Leão Menor. A grade sabe a diferença?\""];

if (PALCO.teste) PALCO.teste.ceu = { mundo: mundo, noites: noites, noiteCarta: noiteCarta, umaNoite: umaNoite, esperado: esperado, modelos: modelos, critOk: critOk, grade: grade,
  julga: julga, julgaDiario: julgaDiario, julgaCarta: julgaCarta, resumo: resumo, status: status, placar: placar, subtot: subtot, registros: registros, noitesDiario: noitesDiario,
  carta: carta, Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABAS: ABAS, OUT: OUT, PED: PED, CAB3: CAB3, DICAS: DICAS, TURMAS: TURMAS, VALOR: VALOR, TOTAL: TOTAL, cita: cita };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function cupula() { tom(196, 1.1, 0.04, "sine", 0, 392); tom(294, 1.1, 0.03, "sine", 0.2, 588); }
function brilha() { tom(1046, 0.12, 0.03, "triangle"); tom(1568, 0.2, 0.03, "triangle", 0.08); }
function nuvem() { tom(180, 0.5, 0.05, "square", 0, 90); }
function erra() { tom(330, 0.25, 0.04, "sawtooth"); tom(247, 0.3, 0.04, "sawtooth", 0.22); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".cs-ceu{position:relative;background:radial-gradient(ellipse at top,#1B2a5a,#070B1F 75%);border:2px solid #0B1033;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".cs-ests{display:flex;justify-content:space-between}.cs-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#141B3D;border:2px solid #2E3A6E;font-size:16px;line-height:1.1;color:#fff;transition:all .4s}" +
  ".cs-est small{display:block;font-size:9px;color:#AEB6D9;font-weight:700}.cs-est.ok{background:#3D3209;border-color:#F4D03F}.cs-est.pul{opacity:.45}.cs-est.atual{border-color:#5DADE2;box-shadow:0 0 0 2px #5DADE2}" +
  ".cs-rota{display:grid;gap:3px;margin-top:8px}.cs-pt{height:30px;border-radius:6px;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:17px;color:#fff;transition:all .35s}" +
  ".cs-pt.vem{animation:csPisca .8s ease-in-out infinite}.cs-pt.certo{background:rgba(244,208,63,.28)}.cs-pt.erro{background:rgba(160,160,160,.35);animation:csTreme .35s 3}.cs-pt.errado{background:rgba(120,40,140,.4);animation:csTreme .35s 3}" +
  "@keyframes csPisca{50%{opacity:.35}}@keyframes csTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".cs-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.cs-plac span{background:rgba(255,255,255,.12);border-radius:6px;padding:2px 6px}" +
  ".cs-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.cs-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".cs-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.cs-ficha i{font-style:normal;width:16px}.cs-ficha span{flex:1}.cs-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.cs-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".cs-balao{background:#EBF0FA;color:#1B2631;border-left:5px solid #1F3A93;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.cs-balao.pr{background:#FDEDEC;border-color:#922B21}.cs-balao.ok{background:#FEF9E7;border-color:#B7950B}.cs-balao.ar{background:#0B1033;color:#D6EAF8;border-color:#5DADE2}" +
  ".cs-pauta{background:#F4F6FB;border-left:5px solid #1F3A93;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.cs-pauta b{display:block;font-size:11px;color:#1F3A93;letter-spacing:.5px}.cs-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".cs-ex{background:#0B1033;color:#F9E79F;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".cs-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.cs-ctl button{padding:6px 8px;font-size:12px}.cs-ctl button.roda{background:#1F3A93;color:#fff;font-weight:800}.cs-ctl button[disabled]{opacity:.45}" +
  ".cs-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("ceu16css")) { var s = document.createElement("style"); s.id = "ceu16css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "🌟", erro: "☁️", errado: "🌑" };

return function ceu(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_ceu16_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, D: null, voltas: 0, carta: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (!st.D) st.D = mundo(U);
  var D = st.D;
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu || k > 7) return 0; var d = x.des || [0, 1], p = Math.round(VALOR[k] * (0.8 + 0.2 * d[0] / Math.max(1, d[1])) * Math.max(0.5, 1 - 0.05 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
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
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; }); }
  function cabec(ws, a, cor) { var g = ws.getRange(a); g.format.fill.color = cor || "#1B2631"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  function colv(v) { return v.map(function (x) { return [x]; }); }
  function catRange(cat) { return "B8:F" + (7 + cat.length); }
  var DOMO = "R8:AG23";
  // a cúpula: 16×16 células, uma estrela por posição (o tamanho do símbolo é o brilho); alvo = nomes que acendem em dourado
  function domo(ws, cat, pos, alvo) {
    var M = serie(LADO, function () { return serie(LADO, function () { return ""; }); });
    cat.forEach(function (l, i) { var p = pos[i]; M[Math.floor(p / LADO)][p % LADO] = BRILHO[Math.max(1, Math.min(6, l[3])) - 1]; });
    var g = ws.getRange(DOMO); g.values = M; g.format.fill.color = "#0B1033"; g.format.font.color = "#D6EAF8";
    (alvo || []).forEach(function (nm) { var i = cat.map(function (l) { return l[0]; }).indexOf(nm); if (i < 0) return; var p = pos[i], cl = ws.getRange(DOMO).getCell(Math.floor(p / LADO), p % LADO); cl.format.fill.color = "#F4D03F"; cl.format.font.color = "#1B2631"; });
  }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k, linha2) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:AH1").format.fill.color = "#0B1033"; g("B1").values = [["🔭 OBSERVATÓRIO DA SERRA · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]]; g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#F7DC6F"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · " + linha2]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), F = D.f[k];
      function g(a) { return ws.getRange(a); }
      if (k === 6) {
        topoAba(ws, 6, "aprendiz do observatório. Arrume o diário e aperte 🔭 ABRIR A CÚPULA no PALCO.");
        g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 140; g("C:C").format.columnWidth = 110; g("D:D").format.columnWidth = 110; g("E:E").format.columnWidth = 90;
        g("B5").values = [["Toda noite as turmas corrigem os MINUTOS. Os totais do Subtotal têm que acompanhar. Não deixe nada à direita do diário: o Subtotal insere linhas."]]; g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
        g("B7:E7").values = [["TURMA", "CONSTELAÇÃO", "ESTRELAS VISTAS", "MINUTOS"]]; cabec(ws, "B7:E7", FASES[6].cor);
        g("B8:E" + (7 + F.dia.length)).values = F.dia; g("C8:E" + (7 + F.dia.length)).format.horizontalAlignment = "Center";
        g("B8").select(); await ctx.sync(); return;
      }
      var e0 = k === 7 ? noiteCarta(U, st.carta || 0) : F;
      topoAba(ws, k, k === 7 ? "cartógrafo(a) do céu. Monte a grade, rode o Filtro Avançado e aperte 🔭 CONFERIR A CARTA." : "aprendiz do observatório. Escreva a consulta na moldura dourada e aperte 🔭 ABRIR A CÚPULA.");
      g("B5").values = [["O catálogo (B7:F37) é do PALCO: ele reescreve as 30 estrelas a cada noite. A cúpula (à direita) mostra o céu e acende em dourado o que o pedido encontra."]]; g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 90; g("C:C").format.columnWidth = 95; g("D:D").format.columnWidth = 80; g("E:E").format.columnWidth = 60; g("F:F").format.columnWidth = 75;
      g("G:G").format.columnWidth = 14; g("H:H").format.columnWidth = 150; g("I:I").format.columnWidth = 130; g("J:J").format.columnWidth = 90; g("K:K").format.columnWidth = 14;
      g("L:P").format.columnWidth = 78; g("Q:Q").format.columnWidth = 14; g("R:AG").format.columnWidth = 16; g("8:23").format.rowHeight = 17;
      g("B7:F7").values = [CAMPOS]; cabec(ws, "B7:F7", "#0B1033");
      g(catRange(e0.cat)).values = e0.cat; g("D8:F37").format.horizontalAlignment = "Center";
      g("R6").values = [["🔭 A CÚPULA"]]; g("R6").format.font.bold = true; g("R6").format.font.color = "#1F3A93";
      g(DOMO).format.horizontalAlignment = "Center"; g(DOMO).format.font.size = 10; domo(ws, e0.cat, e0.pos, null);
      if (k === 1 || k === 2) {
        g("H7:I7").values = [["PEDIDO DO VISITANTE", ""]]; cabec(ws, "H7:I7", "#7D6608");
        g("H8:H9").values = k === 1 ? [["CONSTELAÇÃO"], ["BRILHO MÍNIMO"]] : [["COR"], ["DISTÂNCIA MÁXIMA (anos-luz)"]]; g("H8:H9").format.font.bold = true;
        g("I8:I9").values = colv(e0.p); g("I8:I9").format.horizontalAlignment = "Center";
      }
      if (k === 3) {
        g("H6").values = [["GRADE: escreva os cabeçalhos em H8:J8 · o Tonico escreve o pedido em H9:J9"]]; g("H6").format.font.bold = true; g("H6").format.font.color = "#117A65";
        moldura(ws, "H8:J8"); g("H9:J9").values = [e0.p]; g("H9:J9").format.fill.color = "#E8F6F3"; g("H9:J9").format.horizontalAlignment = "Center";
      }
      if (k === 4 || k === 5 || k === 8) { g("H6").values = [["GRADE DE CRITÉRIOS: monte aqui (H8 em diante)"]]; g("H6").format.font.bold = true; g("H6").format.font.color = FASES[k].cor; moldura(ws, "H8:J10"); }
      if (k === 7) {
        g("H6").values = [["GRADE DE CRITÉRIOS (H8:J10)"]]; g("H6").format.font.bold = true; moldura(ws, "H8:J10");
        g("L6").values = [["🗺️ A CARTA (Copiar para: L7:P7)"]]; g("L6").format.font.bold = true; g("L7:P7").values = [CAMPOS]; cabec(ws, "L7:P7", "#1B2631");
        g("L8:P70").clear("Contents");
      }
      if (OUT[k]) {
        g("H11:I11").values = [["RESPOSTA DA CÚPULA", "SUA FÓRMULA"]]; cabec(ws, "H11:I11", "#1F3A93");
        g("H12:H" + (11 + OUT[k].length)).values = colv(ROT[k]); g("H12:H" + (11 + OUT[k].length)).format.font.bold = true;
        moldura(ws, "I12:I" + (11 + OUT[k].length)); g("I12:I" + (11 + OUT[k].length)).format.horizontalAlignment = "Center"; g("I12:I" + (11 + OUT[k].length)).format.font.bold = true;
      }
      g(k === 3 ? "H8" : k === 7 ? "H8" : OUT[k] && (k === 1 || k === 2) ? "I12" : "H8").select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || "I12").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler o painel e rodar as noites
  async function le(k) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), n = OUT[k].length, p = ws.getRange("I12:I" + (11 + n)), h = ws.getRange("H8:J8"), gr = ws.getRange("H7:K14");
      p.load("values,formulas,numberFormat"); h.load("values"); gr.load("values"); await ctx.sync();
      return { f: p.formulas.map(function (l) { return String(l[0]); }), v: p.values.map(function (l) { return l[0]; }), nf: p.numberFormat.map(function (l) { return String(l[0]); }), h: h.values[0], g: gr.values };
    });
  }
  async function executa(k, e) {
    var r = { ok: false };
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[k]), n = OUT[k].length;
        ws.getRange(catRange(e.cat)).values = e.cat;
        if (k === 1 || k === 2) ws.getRange("I8:I9").values = colv(e.p);
        if (k === 3) ws.getRange("H9:J9").values = [e.p];
        await ctx.sync();
        var p = ws.getRange("I12:I" + (11 + n)); p.load("values"); await ctx.sync();
        r.v = p.values.map(function (l) { return l[0]; }); r.ok = true;
        var alvo = k === 1 ? e.cat.filter(function (l) { return l[1] === e.p[0] && l[3] >= e.p[1]; }) : k === 2 ? e.cat.filter(function (l) { return l[2] === e.p[0] && l[4] <= e.p[1]; })
          : k === 3 ? grade(e.cat, [CAB3.reduce(function (o, h, j) { if (e.p[j] !== "") o[h] = e.p[j]; return o; }, {})]) : grade(e.cat, PED[k]);
        domo(ws, e.cat, e.pos, alvo.map(function (l) { return l[0]; })); await ctx.sync();
      });
    } catch (er) { r.err = String(er.message || er); }
    return r;
  }
  // fase 6: lê o diário
  async function leDiario() {
    return Excel.run(async function (ctx) {
      var r = ctx.workbook.worksheets.getItem(ABAS[6]).getRange("B8:E60"); r.load("values,formulas"); await ctx.sync();
      var F = r.formulas, V = r.values, s = subtot(F, V, 0, 3);
      var duplo = s.sub.length > 1 && s.sub.every(function (i) { return eF(F[i][2]) && /SUBTOTAL\((9|109),/.test(norm(F[i][2])); });
      return { f: F, v: V, duplo: duplo };
    });
  }
  async function noiteDiario(reg, mins) {
    var r = { ok: false };
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[6]);
        reg.forEach(function (i, j) { ws.getRange("E" + (8 + i)).values = [[mins[j]]]; });
        await ctx.sync();
        var a = ws.getRange("B8:E60"); a.load("values,formulas"); await ctx.sync();
        var s = subtot(a.formulas, a.values, 0, 3), tot = soma(mins);
        r.ok = s.ok && s.grupos === TURMAS.length && eqN(s.total, tot);
        if (!r.ok) {
          var e = s.sub.filter(function (i) { return !eF(a.formulas[i][3]); })[0];
          r.msg = e != null ? "A linha " + (8 + e) + " tem um total digitado." : !eqN(s.total, tot) ? "O Total Geral mostrou " + fv(s.total) + " e o diário somava " + fv(tot) + "." : "";
        }
      });
    } catch (er) { r.err = String(er.message || er); }
    return r;
  }

  // ============================================================ painel: o céu do painel e a ficha
  function ceuHTML(k, n) {
    return '<div class="cs-ceu" id="ceu"><div class="cs-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="cs-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="cs-rota" id="rota" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="cs-pt" id="pt' + i + '">·</div>'; }).join("") + '</div><div class="cs-plac" id="plac"></div>' : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DA NOITE") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O CÉU <span>SOB ENCOMENDA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🔭 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + ceuHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Observatório da Serra · você é o(a) aprendiz da noite</div><div class="cs-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (CÉU 1 a CÉU 7). O catálogo de 30 estrelas fica em B7:F37; a sua consulta, na moldura dourada; a cúpula, à direita.</li>" +
        "<li>Você escreve a consulta e aperta 🔭 ABRIR A CÚPULA. Primeiro a equipe confere se a resposta é fórmula e usa a função da fase.</li>" +
        "<li>O PALCO não confere resposta: ele GIRA O CÉU. Em 12 noites reescreve o catálogo (e o pedido), lê a sua resposta e acende a cúpula. 🌟 certo · ☁️ a fórmula deu erro · 🌑 contou o céu errado.</li>" +
        "<li>Errou: a equipe diz em que noite e o que a consulta contou, e faz uma pergunta (−5% da fase). Pista −10.</li><li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · A ESTRELA DO LEÃO</b><small>vale ' + BONUS + " pts · depois da fase 7 · uma estrela só responde</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Astrônoma Iara: \"O Observatório da Serra abriu para visitas noturnas e os pedidos não param: quantas estrelas do Órion dá para ver hoje? Qual a azul mais perto? Eu não dou conta de procurar no catálogo à mão. Escreva as consultas e a cúpula acende o céu que elas encontram. Só que o céu gira toda noite: consulta mal escrita apaga no dia seguinte.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="cs-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Essa consulta já aguentou o céu girando. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="cs-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="cs-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="cs-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="cs-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🔭 IR PARA A CÚPULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
  }

  // ============================================================ A CÚPULA: escrever a consulta e 🔭 ABRIR
  async function sala(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo a cúpula…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k, k === 6 ? "B8" : k === 7 || k >= 3 ? "H8" : "I12");
    if (!vivo(minha)) return;
    var nN = k === 7 ? 3 : seg ? 8 : 12, botao = k === 7 ? "🔭 CONFERIR A CARTA" : "🔭 ABRIR A CÚPULA";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">🔭 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + ceuHTML(k, nN) +
      '<div class="cs-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="cs-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="cs-balao" id="bal">' + (k === 7 ? "Monte a grade, rode o Filtro Avançado e aperte " + botao + ". Carta " + ((st.carta || 0) + 1) + " de 3." : "Escreva a consulta na aba " + esc(ABAS[k]) + " e aperte " + botao + ".") + '</div>' +
      '<div class="cs-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="cs-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "cs-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var d = document.getElementById("log"); if (!d) return; d.style.display = "block"; d.textContent = t + "\n" + d.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "cs-pt " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>🌟 " + p.certo + "</span><span>☁️ " + p.erro + "</span><span>🌑 " + p.errado + "</span>"; }
    if (k === 7) for (var q = 0; q < (st.carta || 0); q++) ponto(q, "certo", "🌟");
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k, k === 6 ? "B8" : k >= 3 ? "H8" : "I12"); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Iara guardou esse pedido para outra noite (vale 0). Vamos ao próximo.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await (k === 6 ? rodaDiario() : k === 7 ? rodaCarta() : roda2()); } catch (e) { fala("A cúpula travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, noCeu) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); erra();
      fala((noCeu ? "🌥️ A cúpula fechou.\n" : "🔎 A equipe não abriu a cúpula.\n") + S.falha.why, "pr");
      log((noCeu ? "🌥️ nas noites · " : "🔎 conferência · ") + "✗ " + S.falha.t);
    }
    function vence(J, txt) {
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino(); mostraFicha(J);
      fala(seg ? "⭐ SEGREDO DO ENCONTRO: o BDEXTRAIR devolve o conteúdo de UMA linha. Duas linhas na grade dão #NÚM!, nenhuma dá #VALOR!; o texto exato (=\"=Leão\") separa o Leão do Leão Menor. +" + BONUS + " pts"
        : "🏆 Fase " + k + " concluída: " + txt + " Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "fase " + k) + " concluída");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ FASE " + (k + 1) : k === 7 ? "⭐ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    async function roda2() {
      fala("🔎 " + Fz.quem + " confere a consulta…", ""); await dorme(600);
      var L0 = await le(k), J0 = julga(k, D, { pre: L0 }); if (!vivo(minha)) return; mostraFicha(J0);
      if (!resumo(J0).crit) return para(J0, false);
      var EV = noites(k, Sorte("CEU|" + U + "|" + k + "|" + (st.voltas++))), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); cupula(); fala("🔭 A cúpula abriu. " + Fz.quem + ": \"" + (k <= 3 ? "Vou trazer um pedido diferente a cada noite." : "O pedido é o mesmo; o céu é que gira.") + "\"", "ar"); await dorme(1300);
      for (var i = 0; i < EV.length; i++) {
        if (!vivo(minha)) return;
        var e = EV[i]; ponto(i, "vem", "✨");
        res[i] = await executa(k, e); await dorme(380);
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); (s === "certo" ? brilha : s === "erro" ? nuvem : erra)();
        if (s !== "certo") log("✗ noite " + (i + 1) + ": " + e.txt);
      }
      if (!vivo(minha)) return;
      var J = julga(k, D, { pre: L0, ev: EV, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      vence(J, "🌟 " + p.certo + " de " + EV.length + " noites certas.");
    }
    async function rodaDiario() {
      fala("🔎 O Rui confere o diário…", ""); await dorme(600);
      var L0 = await leDiario(), J0 = julgaDiario(D, { pre: L0 }); if (!vivo(minha)) return; mostraFicha(J0);
      if (!resumo(J0).crit) return para(J0, false);
      var reg = registros(L0.f, L0.v), M = noitesDiario(Sorte("CEU|" + U + "|6|" + (st.voltas++)), 12), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); cupula(); fala("📑 O Rui: \"As turmas vão corrigir os minutos, noite após noite. Os totais têm que acompanhar.\"", "ar"); await dorme(1200);
      var EV = M.map(function (m) { return { m: m }; });
      for (var i = 0; i < M.length; i++) {
        if (!vivo(minha)) return;
        ponto(i, "vem", "✨"); res[i] = await noiteDiario(reg, M[i]); await dorme(300);
        var s = res[i].ok ? "certo" : "errado"; p[s]++; ponto(i, s, ICONE[s]); plac(p); (s === "certo" ? brilha : erra)();
      }
      if (!vivo(minha)) return;
      var J = julgaDiario(D, { pre: L0, ev: EV, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      vence(J, "os totais acompanharam " + p.certo + " de 12 noites.");
    }
    async function rodaCarta() {
      var r0 = st.carta || 0, e = noiteCarta(U, r0);
      var L = await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[7]), a = ws.getRange("L8:P70"), gr = ws.getRange("H7:K14"); a.load("values"); gr.load("values"); await ctx.sync();
        return { rows: a.values, g: gr.values };
      });
      if (!vivo(minha)) return;
      var ok = julgaCarta(e.cat, L.rows), J = ficha(7, { carta: ok, noites: [r0 + (ok[0] ? 1 : 0) >= 3], exato: [desejavel(7, "exato", { g: L.g })] });
      mostraFicha(J);
      if (!ok[0]) { x.falhas = (x.falhas || 0) + 1; x.ficha = J; salva(); erra(); ponto(r0, "errado", "🌑"); fala("🗺️ Carta " + (r0 + 1) + " de 3 recusada.\n" + ok[1], "pr"); log("✗ carta " + (r0 + 1)); return; }
      ponto(r0, "certo", "🌟"); brilha();
      await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABAS[7]); domo(ws, e.cat, e.pos, carta(e.cat).map(function (l) { return l[0]; })); await ctx.sync(); });
      st.carta = r0 + 1; salva();
      if (st.carta >= 3) return vence(J, "🌟 três cartas certas, com o céu girando.");
      await dorme(900);
      var e2 = noiteCarta(U, st.carta);
      await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABAS[7]); ws.getRange(catRange(e2.cat)).values = e2.cat; ws.getRange("L8:P70").clear("Contents"); domo(ws, e2.cat, e2.pos, null); await ctx.sync(); });
      cupula(); fala("🗺️ Carta " + (r0 + 1) + " aceita! O céu girou: catálogo novo e a carta foi apagada. Rode o Filtro Avançado de novo (a grade continua valendo) e confira a carta " + (st.carta + 1) + " de 3.", "ok");
    }
    rel();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DA <span>NOITE NO OBSERVATÓRIO</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🔭") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Astrônomo(a) de Plantão." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: em que noite a sua consulta contou o céu errado, e o que na grade explicava isso?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "ceu", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
