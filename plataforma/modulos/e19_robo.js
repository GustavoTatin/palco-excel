// PALCO EXCEL · Encontro 19 · DESAFIO: O ROBÔ DO ARMAZÉM (versão pelo link)
// Arquétipo: ROBÔ SEPARADOR / ENDEREÇAMENTO. O aluno não limpa dados (E18), não monta cronograma (E17) nem responde a consultas de um catálogo
// que gira (E16): ele PROGRAMA O ENDEREÇAMENTO de um robô. A fórmula é o caminho do robô: ela diz em que vaga, em que linha e coluna,
// em que galpão ir. O PALCO roda os pedidos do turno e o armazém é REABASTECIDO a cada rodada (produtos trocam de vaga, a grade muda, os lotes
// entram, as caixas mudam de tamanho). Na planta à direita o robô marca cada pedido no endereço certo: ✓ trouxe o item certo, ✗ voltou errado.
// Frase do jogo: o aluno programa as buscas do robô para que ele traga o item certo depois de cada reabastecimento, e só consegue se usar
// CORRESP, ÍNDICE, ÍNDICE+CORRESP, a dupla entrada, os modos do PROCX (faixa, de baixo para cima, curinga), DESLOC e INDIRETO do jeito certo.
// Prova de esforço: o PALCO não confere célula de resposta. Em 12 rodadas por fase ele reabastece o armazém, lê as fórmulas e compara.
// Endereço digitado (ou resposta digitada) cai na primeira rodada.
// Armadilhas: CORRESP sem o 0 (busca aproximada em lista fora de ordem), lista sem $ (anda ao copiar), devolver a posição em vez do item,
// ÍNDICE na coluna errada, linha e coluna trocadas, busca exata numa tabela de faixas (#N/D), próximo MENOR no lugar do maior,
// PROCX que para no primeiro lote, busca sem curinga, DESLOC sem o −1 (zero é ficar parado), deslocamento trocado, doca sem $,
// INDIRETO com linha e coluna trocadas.
// Segredo: O GALPÃO CERTO (ÍNDICE(INDIRETO(galpão);prateleira;corredor) com os galpões NORTE, SUL e LESTE nomeados).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); o pedido que precisa sair no turno (significado); uma linha
// "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de rodar (competência); a pista e cada ✗ fazem PERGUNTA,
// apontam a rodada, o pedido, o que o robô trouxe e o que o pedido pedia (regulação).
// SENAI SP · capacidades técnicas: CORRESP, ÍNDICE, ÍNDICE+CORRESP, dupla entrada, PROCX (modos 1, 2 e direção −1), DESLOC, INDIRETO,
// nomes definidos, referência absoluta.
// Socioemocionais: raciocínio espacial (linha × coluna), atenção a detalhes, pensamento crítico (desconfiar da busca que "parece" certa), autonomia.
// Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e17_obra.js e no e18_triagem.js)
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
function temFn(f, nome) { if (nome === "*") return norm(f).split('"').some(function (p, i) { return i % 2 === 1 && p.indexOf("*") >= 0; }); if (nome === "&") return norm(f).split('"').some(function (p, i) { return i % 2 === 0 && p.indexOf("&") >= 0; }); return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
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

// ---------------------------------------------------------------- o armazém
var N = 6, NL = 12;
var PECAS = ["Parafuso", "Porca", "Arruela", "Broca", "Bucha", "Rebite", "Fita", "Lixa", "Luva", "Trena", "Alicate", "Martelo", "Serra", "Disco", "Cola", "Prego", "Mola", "Pino", "Graxa", "Cabo", "Grampo", "Tinta", "Solda", "Chave"];
var TIPOS = ["Parafuso", "Porca", "Arruela", "Broca", "Bucha", "Rebite", "Lixa", "Disco", "Grampo", "Pino", "Mola", "Abraçadeira"];
var ADJ = ["sextavado", "borboleta", "zincado", "galvanizado", "cromado", "inox", "temperado", "escareado", "autobrocante", "flangeado", "ranhurado", "reforçado", "flexível", "isolado", "dentado", "niquelado", "polido", "aramado", "trançado", "fosfatizado"];
var MEDIDA = ["4 mm", "6 mm", "8 mm", "10 mm", "12 mm", "1/4 pol", "3/8 pol", "1/2 pol", "5 cm", "7 pol"];
var PRATS = ["A", "B", "C", "D", "E", "F"], CORRS = ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"], GALS = ["NORTE", "SUL", "LESTE"];
var CAIXAS = [[[1, 2, 5, 10, 20, 50], ["Envelope", "Caixa P", "Caixa M", "Caixa G", "Caixote", "Palete"]], [[2, 5, 10, 25, 50, 100], ["Saco", "Caixa P", "Caixa M", "Caixa G", "Engradado", "Palete"]],
  [[0.5, 1, 3, 8, 15, 30], ["Envelope", "Pacote", "Caixa P", "Caixa M", "Caixa G", "Caixote"]], [[1.5, 4, 9, 18, 35, 70], ["Pacote", "Caixa P", "Caixa M", "Caixa G", "Engradado", "Palete"]]];
var ABAS = [null, "ROBÔ 1 VAGA", "ROBÔ 2 CÓDIGO", "ROBÔ 3 ESTANTE", "ROBÔ 4 CAIXA", "ROBÔ 5 LOTE", "ROBÔ 6 CURINGA", "ROBÔ 7 DESLOC", "ROBÔ 8 SEGREDO"];
var CAB = [null, ["PEDIDO", "PRODUTO", "", "VAGA", "", ""], ["PEDIDO", "PRODUTO", "", "CÓDIGO", "ESTOQUE", ""], ["PEDIDO", "PRATELEIRA", "CORREDOR", "QUANTIDADE", "", ""],
  ["PEDIDO", "PESO (kg)", "", "CAIXA", "", ""], ["PEDIDO", "PRODUTO", "", "ÚLTIMO LOTE", "", ""], ["PEDIDO", "PALAVRA", "", "CÓDIGO", "", ""],
  ["PEDIDO", "PRATELEIRA Nº", "CORREDOR Nº", "CÓDIGO", "", ""], ["PEDIDO", "GALPÃO", "PRATELEIRA Nº", "CORREDOR Nº", "CÓDIGO", ""]];
var SAI = [null, ["E"], ["E", "F"], ["E"], ["E"], ["E"], ["E"], ["E"], ["F"]];
var OUT = SAI.map(function (cs) { if (!cs) return null; var v = []; for (var i = 0; i < N; i++) cs.forEach(function (c) { v.push(c + (8 + i)); }); return v; });
var LAB = [null, { E: "VAGA" }, { E: "CÓDIGO", F: "ESTOQUE" }, { E: "QUANTIDADE" }, { E: "CAIXA" }, { E: "ÚLTIMO LOTE" }, { E: "CÓDIGO" }, { E: "CÓDIGO" }, { F: "CÓDIGO" }];
function rotulo(k, a) { return LAB[k][a.charAt(0)] + " · pedido " + (cel(a)[0] - 7); }
function fv(v) {
  if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
  if (typeof v === "number") return String(Math.round(v * 100) / 100).replace(".", ",");
  return v === "" || v == null ? "(vazio)" : String(v);
}
// células que a fórmula da linha tem que citar
function CITA(k, a) { var r = cel(a)[0]; if (k === 3 || k === 7) return ["C" + r, "D" + r]; if (k === 8) return ["C" + r, "D" + r, "E" + r]; return ["C" + r]; }
// a área de dados travada com $ que cada fase consulta
var TRAVA = [null, /\$I\$8:\$I\$19/, /\$J\$8:\$J\$19/, /\$I\$8:\$P\$13/, /\$I\$8:\$I\$13/, /\$I\$8:\$I\$19/, /\$J\$8:\$J\$19/, /\$I\$8(?![:\d])/, null];

// ---------------------------------------------------------------- as rodadas (a cada rodada o armazém é reabastecido)
function codigos(g, n) { var v = g.emb(serie(900, function (i) { return 100 + i; })).slice(0, n); return v.map(function (x) { return "P-" + x; }); }
function vagas(g, n) { return g.emb(serie(48, function (i) { return [Math.floor(i / 8), i % 8]; })).slice(0, n); }
function gera(k, g) {
  var e = { k: k };
  if (k === 1 || k === 2) {
    e.prod = g.emb(PECAS.slice()).slice(0, NL); e.cod = codigos(g, NL); e.est = serie(NL, function () { return g.ent(1, 500); });
    e.C = g.emb(e.prod.slice()).slice(0, N); e.loc = vagas(g, NL);
  }
  if (k === 3) { e.grade = serie(6, function () { return serie(8, function () { return g.ent(0, 99); }); }); e.C = serie(N, function () { return g.um(PRATS); }); e.D = serie(N, function () { return g.um(CORRS); }); }
  if (k === 4) {
    var cx = g.um(CAIXAS); e.cap = cx[0]; e.cx = cx[1];
    e.C = serie(N, function () { return g.r() < 0.25 ? g.um(e.cap) : Math.round(g.r() * e.cap[5] * 10) / 10 || 0.1; });
  }
  if (k === 5) {
    var nomes = g.emb(PECAS.slice()).slice(0, 4), lote = g.ent(1000, 8000);
    e.log = serie(NL, function () { lote += g.ent(1, 9); return [g.um(nomes), "L-" + lote]; });
    var dois = nomes.filter(function (p) { return e.log.filter(function (l) { return l[0] === p; }).length >= 2; });
    if (!dois.length) dois = [e.log[0][0]];
    e.C = serie(N, function () { return g.um(dois); }); e.loc = vagas(g, 4); e.nomes = nomes;
  }
  if (k === 6) {
    var adj = g.emb(ADJ.slice()).slice(0, NL); e.cod = codigos(g, NL);
    e.desc = adj.map(function (a) { return g.um(TIPOS) + " " + a + " " + g.um(MEDIDA); });
    e.palavra = adj; e.C = g.emb(adj.slice()).slice(0, N); e.loc = vagas(g, NL);
  }
  if (k === 7) { var cs = codigos(g, 48); e.grade = serie(6, function (r) { return serie(8, function (c) { return cs[r * 8 + c]; }); }); e.C = serie(N, function () { return g.ent(1, 6); }); e.D = serie(N, function () { return g.ent(1, 8); }); }
  if (k === 8) {
    var cc = codigos(g, 144); e.gal = GALS.map(function (x, q) { return serie(6, function (r) { return serie(8, function (c) { return cc[q * 48 + r * 8 + c]; }); }); });
    e.C = serie(N, function () { return g.um(GALS); }); e.D = serie(N, function () { return g.ent(1, 6); }); e.E = serie(N, function () { return g.ent(1, 8); });
  }
  return e;
}
function cont(s, p) { return String(s).toLowerCase().indexOf(String(p).toLowerCase()) >= 0; }
// o que o robô traz (m = null: o certo; m = nome de um jeito errado comum)
function calc(k, e, m) {
  var T = {};
  for (var i = 0; i < N; i++) {
    var r = 8 + i;
    if (k === 1) { var p = e.prod.indexOf(e.C[i]) + 1; T["E" + r] = m === "rel" ? (p - 1 >= i ? p - i : "#N/D") : p; }
    if (k === 2) { var j = e.prod.indexOf(e.C[i]), fora = m === "rel" && j < i;
      T["E" + r] = fora ? "#N/D" : m === "pos" ? j + 1 : m === "nome" ? e.prod[j] : e.cod[j]; T["F" + r] = fora ? "#N/D" : e.est[j]; }
    if (k === 3) { var a = PRATS.indexOf(e.C[i]), b = CORRS.indexOf(e.D[i]);
      T["E" + r] = m === "rel" && i > 0 ? "#N/D" : m === "troca" ? (b > 5 ? "#REF!" : e.grade[b][a]) : e.grade[a][b]; }
    if (k === 4) { var w = e.C[i], q, x;
      if (m === "exato") { q = e.cap.indexOf(w); x = q < 0 ? "#N/D" : e.cx[q]; }
      else if (m === "menor") { q = -1; e.cap.forEach(function (c0, t) { if (c0 <= w) q = t; }); x = q < 0 ? "#N/D" : e.cx[q]; }
      else { q = -1; for (var t = 0; t < 6 && q < 0; t++) if (e.cap[t] >= w) q = t; x = q < 0 ? "#N/D" : e.cx[q]; }
      T["E" + r] = x; }
    if (k === 5) { var L = e.log.filter(function (l) { return l[0] === e.C[i]; }); T["E" + r] = L.length ? (m === "primeiro" ? L[0][1] : L[L.length - 1][1]) : "#N/D"; }
    if (k === 6) { var h = -1; e.desc.forEach(function (d0, t) { if (h < 0 && cont(d0, e.C[i])) h = t; }); T["E" + r] = m === "semCuringa" || h < 0 ? "#N/D" : e.cod[h]; }
    if (k === 7) { var lr = e.C[i] - 1, lc = e.D[i] - 1;
      if (m === "semMenos1") { lr++; lc++; } else if (m === "troca") { var t2 = lr; lr = lc; lc = t2; } else if (m === "rel") lr += i;
      T["E" + r] = lr <= 5 && lc <= 7 ? e.grade[lr][lc] : 0; }
    if (k === 8) { var G = e.gal[GALS.indexOf(e.C[i])], pr = e.D[i] - 1, co = e.E[i] - 1;
      T["F" + r] = m === "troca" ? (co > 5 ? "#REF!" : G[co][pr]) : G[pr][co]; }
  }
  return T;
}
function vetor(k, T) { return OUT[k].map(function (a) { return T[a]; }); }
function esperado(k, e) { return vetor(k, calc(k, e, null)); }
var MODS = [null, ["rel"], ["rel", "pos", "nome"], ["troca", "rel"], ["exato", "menor"], ["primeiro"], ["semCuringa"], ["semMenos1", "troca", "rel"], ["troca"]];
function modelos(k, e) { var M = {}; MODS[k].forEach(function (m) { M[m] = vetor(k, calc(k, e, m)); }); return M; }
function confere1(v, x) { return typeof x === "number" ? eqN(v, x) : v === x || (eErro(v) && eErro(x)); }
function certo1(v, x) { return typeof x === "number" ? eqN(v, x) : v === x; }
// a rodada só serve se cada armadilha dá outro resultado e a lista de palavras do curinga não é ambígua
function rodadaBoa(k, e, esp) {
  if (k === 6 && !e.palavra.every(function (p) { var n = e.desc.filter(function (d0) { return cont(d0, p); }).length; return n === 1; })) return false;
  if (esp.some(function (x) { return eErro(x); })) return false;
  var M = modelos(k, e);
  return MODS[k].every(function (m) { return M[m].some(function (x, j) { return !certo1(x, esp[j]); }); });
}
function umaRodada(k, g) {
  for (var t = 0; t < 400; t++) { var e = gera(k, g), esp = esperado(k, e); if (rodadaBoa(k, e, esp)) { e.esp = esp; return e; } }
  throw new Error("rodada impossível na fase " + k);
}
var TXT = [null, "a doca foi reabastecida e os produtos trocaram de vaga", "o catálogo foi reabastecido (códigos e estoques novos)", "a estante foi reabastecida",
  "as caixas mudaram de tamanho", "entraram lotes novos", "o catálogo trocou as descrições", "a grade foi reabastecida", "os três galpões foram reabastecidos"];
function rodadas(k, g) { var n = k === 8 ? 8 : 12, L = []; for (var i = 0; i < n; i++) { var e = umaRodada(k, g); e.txt = TXT[k]; L.push(e); } return L; }
function mundo(U) { var f = [null]; for (var k = 1; k <= 8; k++) { f[k] = umaRodada(k, Sorte("ROBO|" + U + "|base|" + k)); f[k].txt = TXT[k]; } return { f: f }; }
// o que o PALCO escreve na aba a cada rodada: os pedidos (C, D, E) e a área de dados (H7 em diante)
function entradas(k, e) {
  var L = [["C8:C13", colv(e.C)]];
  if (e.D) L.push(["D8:D13", colv(e.D)]);
  if (e.E && k === 8) L.push(["E8:E13", colv(e.E)]);
  if (k === 1) L.push(["I8:I19", colv(e.prod)]);
  if (k === 2) L.push(["I8:K19", e.prod.map(function (p, i) { return [e.cod[i], p, e.est[i]]; })]);
  if (k === 3 || k === 7) L.push(["I8:P13", e.grade]);
  if (k === 4) L.push(["I8:J13", e.cap.map(function (c0, i) { return [c0, e.cx[i]]; })]);
  if (k === 5) L.push(["I8:J19", e.log]);
  if (k === 6) L.push(["I8:J19", e.desc.map(function (d0, i) { return [e.cod[i], d0]; })]);
  if (k === 8) GALS.forEach(function (x, q) { L.push(["I" + (8 + 8 * q) + ":P" + (13 + 8 * q), e.gal[q]]); });
  return L;
}
// onde fica, na planta do armazém (6 prateleiras × 8 corredores), o item de cada pedido
function alvo(k, e, i) {
  if (k === 1 || k === 2) return e.loc[e.prod.indexOf(e.C[i])];
  if (k === 3) return [PRATS.indexOf(e.C[i]), CORRS.indexOf(e.D[i])];
  if (k === 4) { var q = 0; while (q < 5 && e.cap[q] < e.C[i]) q++; return [5, q + 1]; }
  if (k === 5) return e.loc[e.nomes.indexOf(e.C[i])];
  if (k === 6) return e.loc[e.palavra.indexOf(e.C[i])];
  if (k === 7) return [e.C[i] - 1, e.D[i] - 1];
  return [e.D[i] - 1, e.E[i] - 1];
}
var NUM = ["①", "②", "③", "④", "⑤", "⑥"];
// tickets (S8:U13) e planta (W8:AD13): vals = {célula: valor do aluno}; mostra = false antes da primeira rodada
function tickets(k, e, vals, mostra) {
  var T = calc(k, e, null);
  return serie(N, function (i) {
    var r = 8 + i, cs = SAI[k];
    if (!mostra) return ["", "🤖 na doca", ""];
    var ok = cs.every(function (c) { return vals && certo1(vals[c + r], T[c + r]); });
    return [ok ? "✓" : "✗", cs.map(function (c) { return vals ? fv(vals[c + r]) : ""; }).join(" · "), ok ? "" : cs.map(function (c) { return fv(T[c + r]); }).join(" · ")];
  });
}
function planta(k, e, vals, mostra) {
  var P = serie(6, function () { return serie(8, function () { return "·"; }); }), T = calc(k, e, null);
  for (var i = 0; i < N; i++) {
    var a = alvo(k, e, i), r = 8 + i, ok = SAI[k].every(function (c) { return vals && certo1(vals[c + r], T[c + r]); });
    var s = NUM[i] + (mostra && vals ? (ok ? "✓" : "✗") : "");
    P[a[0]][a[1]] = P[a[0]][a[1]] === "·" ? s : P[a[0]][a[1]] + s;
  }
  return P;
}

// ---------------------------------------------------------------- o juiz
// ✅ certo · ⚠️ a fórmula deu erro · 📦 voltou com o item errado
function status(e, r) {
  if (!r || !r.v) return "erro";
  if (e.esp.every(function (x, j) { return certo1(r.v[j], x); })) return "certo";
  return r.v.some(function (v) { return eErro(v); }) ? "erro" : "errado";
}
function placar(X) { var p = { certo: 0, erro: 0, errado: 0 }; X.ev.forEach(function (e, i) { p[status(e, X.res[i])]++; }); return p; }
var FICHA = [null,
  [["formula", "As 6 VAGAS (E8:E13) são fórmulas", 1], ["usa", "Usam CORRESP", 1], ["noite", "O robô achou a vaga certa nas 12 rodadas", 1], ["cifrao", "A lista entra travada: $I$8:$I$19", 0], ["copia", "Uma fórmula só, copiada até E13", 0]],
  [["formula", "CÓDIGO e ESTOQUE (E8:F13) são fórmulas", 1], ["usa", "Usam ÍNDICE e CORRESP", 1], ["noite", "O robô trouxe o código e o estoque certos nas 12 rodadas", 1], ["cifrao", "A coluna dos nomes entra travada: $J$8:$J$19", 0], ["copia", "Cada coluna tem uma fórmula só, copiada para baixo", 0]],
  [["formula", "As 6 QUANTIDADES (E8:E13) são fórmulas", 1], ["usa", "Usam ÍNDICE com duas CORRESP", 1], ["noite", "As 12 estantes reabastecidas responderam certo", 1], ["cifrao", "A grade entra travada: $I$8:$P$13", 0], ["copia", "Uma fórmula só, copiada até E13", 0]],
  [["formula", "As 6 CAIXAS (E8:E13) são fórmulas", 1], ["usa", "Usam uma busca (PROCX)", 1], ["noite", "Nenhum pacote ficou sem caixa ou numa caixa pequena nas 12 rodadas", 1], ["cifrao", "A tabela de caixas entra travada: $I$8:$I$13", 0]],
  [["formula", "Os 6 LOTES (E8:E13) são fórmulas", 1], ["usa", "Usam PROCX", 1], ["noite", "O robô pegou o lote mais recente nas 12 rodadas", 1], ["cifrao", "O registro entra travado: $I$8:$I$19", 0]],
  [["formula", "Os 6 CÓDIGOS (E8:E13) são fórmulas", 1], ["usa", "A busca usa curinga (*)", 1], ["noite", "Todas as palavras acharam o produto nas 12 rodadas", 1], ["cifrao", "As descrições entram travadas: $J$8:$J$19", 0]],
  [["formula", "Os 6 CÓDIGOS (E8:E13) são fórmulas", 1], ["usa", "Usam DESLOC", 1], ["noite", "O robô andou até o endereço certo nas 12 rodadas", 1], ["cifrao", "A doca entra travada: $I$8", 0], ["copia", "Uma fórmula só, copiada até E13", 0]],
  [["formula", "Os 6 CÓDIGOS (F8:F13) são fórmulas", 1], ["usa", "Usam INDIRETO dentro do ÍNDICE (ou do DESLOC)", 1], ["noite", "Os 8 turnos acharam o galpão e o endereço certos", 1]]];
var USA = [null, { E: [["MATCH", "XMATCH"]] }, { E: [["INDEX"], ["MATCH", "XMATCH"]], F: [["INDEX"], ["MATCH", "XMATCH"]] }, { E: [["INDEX"], ["MATCH", "XMATCH"]] },
  { E: [["XLOOKUP", "MATCH", "XMATCH", "VLOOKUP", "LOOKUP"]] }, { E: [["XLOOKUP", "LOOKUP"]] }, { E: [["XLOOKUP", "MATCH", "XMATCH", "VLOOKUP"], ["*"]] }, { E: [["OFFSET"]] }, { F: [["INDIRECT"], ["INDEX", "OFFSET"]] }];
var USAQ = [null,
  "Que função devolve a POSIÇÃO de um item numa lista?",
  "O código está à ESQUERDA do nome. Que dupla de funções busca para qualquer lado?",
  "A grade tem linha E coluna. Que função vai até uma linha e uma coluna, e qual acha cada uma delas?",
  "A tabela de caixas tem faixas. Que função de busca tem um modo para o \"próximo maior\"?",
  "Que função de busca sabe procurar de BAIXO para cima?",
  "A palavra está no MEIO da descrição. Que caractere quer dizer \"qualquer coisa\" numa busca?",
  "Que função anda um número de linhas e de colunas a partir de uma célula?",
  "O galpão vem ESCRITO na coluna C. Que função transforma um texto num intervalo de verdade?"];
var DICAS = [null,
  { rel: "Na primeira linha deu certo e nas de baixo não: a lista andou quando você copiou (I9:I20, I10:I21…). Trave com F4: $I$8:$I$19.",
    aprox: "Faltou o 0 no fim da CORRESP. Sem ele a busca é aproximada e só funciona em lista ordenada: =CORRESP(C8;$I$8:$I$19;0).",
    fixo: "O armazém foi reabastecido e a vaga não mudou. A fórmula olha o produto da C da própria linha?",
    gen: "=CORRESP(C8;$I$8:$I$19;0): o que procurar, onde (travado) e o 0 do exato." },
  { rel: "Nas linhas de baixo deu #N/D: as listas andaram quando você copiou. Trave: $I$8:$I$19 e $J$8:$J$19.",
    pos: "O robô trouxe um NÚMERO no lugar do código: isso é a posição. A CORRESP vai DENTRO do ÍNDICE: ÍNDICE($I$8:$I$19;CORRESP(…)).",
    nome: "O robô trouxe o próprio nome do produto. O ÍNDICE tem que ir na coluna do CÓDIGO ($I$8:$I$19) e, para o estoque, na do ESTOQUE ($K$8:$K$19).",
    fixo: "O catálogo mudou e o robô trouxe o mesmo item. A fórmula olha o produto da C da própria linha?",
    gen: "CÓDIGO = ÍNDICE($I$8:$I$19;CORRESP(C8;$J$8:$J$19;0)). ESTOQUE = a mesma coisa com $K$8:$K$19." },
  { troca: "Linha e coluna trocadas: o ÍNDICE quer primeiro a LINHA (a prateleira, em H8:H13) e depois a COLUNA (o corredor, em I7:P7).",
    rel: "Só a primeira linha acertou: a grade e os cabeçalhos andaram quando você copiou. Trave: $I$8:$P$13, $H$8:$H$13 e $I$7:$P$7.",
    fixo: "A fórmula tem que olhar a prateleira (C) e o corredor (D) da própria linha.",
    gen: "=ÍNDICE($I$8:$P$13;CORRESP(C8;$H$8:$H$13;0);CORRESP(D8;$I$7:$P$7;0)): linha pela prateleira, coluna pelo corredor." },
  { exato: "Deu #N/D nos pesos que não estão na tabela. A tabela é de FAIXAS: o modo 1 do PROCX pega o próximo maior. =PROCX(C8;$I$8:$I$13;$J$8:$J$13;;1).",
    menor: "O pacote foi para uma caixa PEQUENA demais: a busca pegou a faixa de baixo (modo −1 ou PROCV aproximado). A caixa certa é a primeira que COMPORTA o peso: modo 1.",
    rel: "Nas linhas de baixo a tabela de caixas andou quando você copiou. Trave: $I$8:$I$13 e $J$8:$J$13.",
    fixo: "A fórmula tem que olhar o peso da C da própria linha.",
    gen: "=PROCX(C8;$I$8:$I$13;$J$8:$J$13;;1): o 4º argumento vazio e o 5º = 1, exato ou o próximo maior." },
  { primeiro: "O robô pegou o lote MAIS ANTIGO: a busca parou no primeiro que achou. O 6º argumento −1 procura de baixo para cima: =PROCX(C8;$I$8:$I$19;$J$8:$J$19;;0;-1).",
    rel: "Nas linhas de baixo o registro andou quando você copiou. Trave: $I$8:$I$19 e $J$8:$J$19.",
    fixo: "A fórmula tem que olhar o produto da C da própria linha.",
    gen: "=PROCX(C8;$I$8:$I$19;$J$8:$J$19;;0;-1): exato (0) e de baixo para cima (−1)." },
  { semCuringa: "Deu #N/D: a palavra está no MEIO da descrição e a busca procurou a descrição inteira. O curinga vai dos DOIS lados: \"*\"&C8&\"*\", e no PROCX o modo 2.",
    rel: "Nas linhas de baixo o catálogo andou quando você copiou. Trave: $J$8:$J$19 e $I$8:$I$19.",
    fixo: "A fórmula tem que olhar a palavra da C da própria linha.",
    gen: "=PROCX(\"*\"&C8&\"*\";$J$8:$J$19;$I$8:$I$19;;2). Também vale ÍNDICE($I$8:$I$19;CORRESP(\"*\"&C8&\"*\";$J$8:$J$19;0))." },
  { semMenos1: "O robô andou um passo a mais. DESLOC conta a partir de ZERO: a prateleira 1 é a própria doca. Use C8−1 e D8−1.",
    troca: "O robô desceu o que era para andar para o lado. DESLOC é (partida; LINHAS; COLUNAS): a prateleira vem antes do corredor.",
    rel: "Só o primeiro pedido acertou: a doca andou quando você copiou (I9, I10…). Trave: $I$8.",
    fixo: "A fórmula tem que olhar a prateleira (C) e o corredor (D) da própria linha.",
    gen: "=DESLOC($I$8;C8-1;D8-1): parte da doca travada, desce C−1 e anda D−1." },
  { troca: "Prateleira e corredor trocados: dentro do galpão, o ÍNDICE quer a LINHA (prateleira, D) e depois a COLUNA (corredor, E).",
    fixo: "A fórmula tem que olhar o galpão (C), a prateleira (D) e o corredor (E) da própria linha.",
    gen: "=ÍNDICE(INDIRETO(C8);D8;E8): o INDIRETO transforma o nome escrito (NORTE, SUL, LESTE) no galpão de verdade." }];
function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function desejavel(k, id, L) {
  var F = L.f || {}, cs = OUT[k];
  if (id === "copia") return SAI[k].every(function (c) {
    var L2 = cs.filter(function (a) { return a.charAt(0) === c; }), b = L2[0], r0 = cel(b)[0];
    return L2.every(function (a) { return norm(F[a]) === desloca(F[b], cel(a)[0] - r0); }); });
  if (id === "cifrao") return cs.every(function (a) { return TRAVA[k].test(norm(F[a])); });
  return false;
}
function quem(k) { return FASES[k].quem; }
function usaOk(k, a, f) { return USA[k][a.charAt(0)].every(function (alt) { return alt.some(function (n) { return temFn(f, n); }); }); }
function aprox(f) { var n = norm(f); return /(^|[^X])MATCH\(/.test(n) && !/,0\)|,FALSE\)|,FALSO\)/.test(n); }
function julga(k, X) {
  var L = X.pre, F = L.f, res = {}, Q = quem(k), a0 = null;
  OUT[k].forEach(function (a) { if (a0 == null && !eF(F[a])) a0 = a; });
  res.formula = a0 == null ? [true] : [false, Q + ": \"" + rotulo(k, a0) + " (" + a0 + ") " + (String(F[a0] == null ? "" : F[a0]) === "" ? "está vazio" : "tem " + fv(L.v[a0]) + " digitado") +
    ". O armazém é reabastecido a cada turno e esse valor fica velho. O robô só segue uma BUSCA, uma fórmula.\""];
  var bad = null;
  OUT[k].forEach(function (a) { if (!bad && !usaOk(k, a, F[a])) bad = a; });
  var dz = "";
  if (bad && X.base) {
    var Mb = modelos(k, X.base), cb = OUT[k].map(function (a, j) { return a.charAt(0) === bad.charAt(0) ? j : -1; }).filter(function (j) { return j >= 0; });
    var difere = cb.some(function (j) { return !certo1(L.v[OUT[k][j]], X.base.esp[j]); });
    MODS[k].forEach(function (m) { if (!dz && difere && cb.every(function (j) { return confere1(L.v[OUT[k][j]], Mb[m][j]); })) dz = " " + DICAS[k][m]; });
  }
  res.usa = !bad ? [true] : [false, Q + ": \"" + rotulo(k, bad) + " (" + bad + ") não usa a busca da fase." + (dz || " " + USAQ[k]) + "\""];
  FICHA[k].forEach(function (x) { if (!x[2]) res[x[0]] = [desejavel(k, x[0], L)]; });
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && status(e, X.res[i]) !== "certo") i0 = i; });
    res.noite = i0 < 0 ? [true] : [false, porque(k, F, X.ev[i0], X.res[i0], i0)];
  }
  return ficha(k, res);
}
function porque(k, F, e, r, i) {
  var j = 0;
  if (r && r.v) { for (j = 0; j < e.esp.length; j++) if (!certo1(r.v[j], e.esp[j])) break; }
  if (j >= e.esp.length) j = 0;
  var a = OUT[k][j], v = r && r.v ? r.v[j] : null;
  var got = r && r.v ? fv(v) : "nada (o PALCO não conseguiu ler os pedidos" + (r && r.err ? ": " + r.err : "") + ")";
  var f = F && F[a], tag = null, M = modelos(k, e);
  if (f && !CITA(k, a).every(function (c) { return cita(f, c); })) tag = "fixo";
  if (!tag && f && k === 1 && aprox(f)) tag = "aprox";
  if (!tag && f && TRAVA[k] && !TRAVA[k].test(norm(f)) && DICAS[k].rel) tag = "rel";
  if (!tag && r && r.v) MODS[k].forEach(function (m) { if (!tag && M[m].every(function (x, q) { return confere1(r.v[q], x); })) tag = m; });
  if (!tag && r && r.v) MODS[k].forEach(function (m) { if (!tag && confere1(v, M[m][j])) tag = m; });
  var dica = DICAS[k][tag] || DICAS[k].gen;
  return quem(k) + ": \"Rodada " + (i + 1) + " · " + e.txt + ". " + rotulo(k, a) + " (" + a + "): o robô trouxe " + got + " e o pedido pedia " + fv(e.esp[j]) + ". " + dica + "\"";
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}
// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "A VAGA NA DOCA", ic: "📍", cor: "#1B4F72", quem: "Engenheira Tainá", regra: "A vaga é a POSIÇÃO do produto na lista da doca, buscada exata (o 0 no fim).",
    faz: "Em E8, escreva =CORRESP(C8;$I$8:$I$19;0) e copie até E13.",
    brief: "Oi! Sou a Tainá, engenheira de logística do Armazém Bandeirante. O nosso robô separador só entende NÚMEROS de vaga: diga \"vaga 7\" e ele vai até a 7ª vaga da doca. A cada turno a doca é reabastecida e tudo troca de lugar. Programe o robô com uma busca, não com números decorados.",
    ex: ["A posição de \"Tinta\" numa lista de cores em B2:B9.", "=CORRESP(\"Tinta\";$B$2:$B$9;0)", "Sem o 0 a busca é aproximada e erra em lista fora de ordem, sem avisar. Sem o $ a lista desce quando você copia."],
    trab: "No trabalho: achar a linha de um cliente, a posição de um item no ranking, a coluna de um mês." },
  { nome: "O CÓDIGO À ESQUERDA", ic: "↩️", cor: "#117A65", quem: "Engenheira Tainá", regra: "O código está à ESQUERDA do nome: a CORRESP acha a linha e o ÍNDICE pega o código (e o estoque) dessa linha.",
    faz: "E8 = ÍNDICE($I$8:$I$19;CORRESP(C8;$J$8:$J$19;0)) e F8 = ÍNDICE($K$8:$K$19;CORRESP(C8;$J$8:$J$19;0)). Copie até a linha 13.",
    brief: "O pedido chega com o NOME do produto, mas a etiqueta do robô precisa do CÓDIGO, que fica na coluna da esquerda. O PROCV não volta para a esquerda. A dupla ÍNDICE + CORRESP volta, e ainda traz o estoque para o robô saber se tem peça.",
    ex: ["O CPF (coluna A) de quem se chama Ana (coluna B), em A2:B20.", "=ÍNDICE($A$2:$A$20;CORRESP(\"Ana\";$B$2:$B$20;0))", "Só a CORRESP dá a posição (um número). O ÍNDICE é que vai até essa posição e traz o que há lá."],
    trab: "No trabalho: buscar o código pelo nome, a matrícula pelo e-mail, sem mudar a ordem das colunas." },
  { nome: "A ESTANTE", ic: "✚", cor: "#6C3483", quem: "Operador Marcelo", regra: "A quantidade está no cruzamento da prateleira (linha) com o corredor (coluna).",
    faz: "E8 = ÍNDICE($I$8:$P$13;CORRESP(C8;$H$8:$H$13;0);CORRESP(D8;$I$7:$P$7;0)). Copie até E13.",
    brief: "Sou o Marcelo, operador do turno. A estante principal tem 6 prateleiras (A a F) e 8 corredores (C1 a C8). O pedido diz prateleira e corredor, e o robô precisa saber quantas peças há lá antes de ir. A cada turno a estante é reabastecida.",
    ex: ["Numa tabela de frete com cidades nas linhas (A3:A9) e meses nas colunas (B2:M2), o valor de Mogi em março.", "=ÍNDICE($B$3:$M$9;CORRESP(\"Mogi\";$A$3:$A$9;0);CORRESP(\"mar\";$B$2:$M$2;0))", "Primeiro a LINHA, depois a COLUNA. Trocadas, a busca cai noutro lugar ou dá #REF!."],
    trab: "No trabalho: tabela de preços por tamanho e cor, frete por cidade e peso, notas por aluno e prova." },
  { nome: "A CAIXA CERTA", ic: "📏", cor: "#B9770E", quem: "Operador Marcelo", regra: "Cada pacote vai na MENOR caixa que comporta o peso: a primeira capacidade igual ou maior que ele.",
    faz: "E8 = PROCX(C8;$I$8:$I$13;$J$8:$J$13;;1). Copie até E13.",
    brief: "Antes de despachar, o robô embala. A tabela diz até quantos quilos cada caixa aguenta. Um pacote de 7,3 kg não está na tabela e a busca exata dá #N/D. Caixa pequena rasga; caixa grande demais desperdiça frete. E a tabela de caixas muda de fornecedor para fornecedor.",
    ex: ["A faixa de desconto para uma compra de R$ 430, numa tabela \"até R$\" em A2:B6.", "=PROCX(430;$A$2:$A$6;$B$2:$B$6;;1)", "Modo 1 = exato ou o próximo MAIOR. Modo −1 = o próximo MENOR (tabelas \"a partir de\"). O PROCV com VERDADEIRO acha o menor."],
    trab: "No trabalho: faixa de frete por peso, comissão por meta, classificação por nota, tamanho de embalagem." },
  { nome: "O LOTE MAIS NOVO", ic: "⏮️", cor: "#7D6608", quem: "Conferente Rosângela", regra: "O robô pega sempre o lote mais RECENTE: o último registro do produto, buscado de baixo para cima.",
    faz: "E8 = PROCX(C8;$I$8:$I$19;$J$8:$J$19;;0;-1). Copie até E13.",
    brief: "Sou a Rosângela, conferente. O registro anota cada lote que entra, um embaixo do outro, e o mesmo produto aparece várias vezes. O cliente quer a peça do lote mais novo. A busca comum para no primeiro que acha, o mais velho.",
    ex: ["O último preço pago por \"Cimento\" num histórico de compras A2:B50.", "=PROCX(\"Cimento\";$A$2:$A$50;$B$2:$B$50;;0;-1)", "O 6º argumento é a direção: 1 de cima para baixo (o padrão), −1 de baixo para cima."],
    trab: "No trabalho: o último preço pago, a última visita do cliente, o status mais recente de um pedido." },
  { nome: "PELA METADE", ic: "✳️", cor: "#922B21", quem: "Conferente Rosângela", regra: "O pedido traz só uma palavra que está no MEIO da descrição: a busca usa curinga dos dois lados.",
    faz: "E8 = PROCX(\"*\"&C8&\"*\";$J$8:$J$19;$I$8:$I$19;;2). Copie até E13.",
    brief: "O vendedor anota o pedido do jeito que lembra: \"o zincado\", \"aquele flangeado\". A descrição completa é \"Parafuso zincado 8 mm\". O robô precisa do código do produto que TEM aquela palavra.",
    ex: ["O código do produto cuja descrição contém \"azul\", em A2:B40.", "=PROCX(\"*azul*\";$B$2:$B$40;$A$2:$A$40;;2)", "O * quer dizer \"qualquer coisa\" (até nada). Com * só de um lado, a palavra teria que estar no começo ou no fim."],
    trab: "No trabalho: achar um cliente por parte do nome, um produto por uma palavra, um e-mail pelo domínio." },
  { nome: "O ROBÔ ANDA", ic: "🤖", cor: "#1F618D", quem: "Operador Marcelo", regra: "O robô parte da doca ($I$8 = prateleira 1, corredor 1) e anda prateleira−1 linhas e corredor−1 colunas.",
    faz: "E8 = DESLOC($I$8;C8-1;D8-1). Copie até E13.",
    brief: "Agora o robô navega sozinho: ele parte da doca e anda pela grade. O pedido diz o número da prateleira e do corredor (começando em 1), e o DESLOC diz quantos passos dar. Lembre: ficar na doca é andar zero.",
    ex: ["Partindo de B2, o valor da 3ª linha e 2ª coluna de uma grade que começa em B2.", "=DESLOC($B$2;3-1;2-1)", "DESLOC($B$2;0;0) é a própria B2. Por isso a 3ª linha é andar 2."],
    trab: "No trabalho: total dos últimos N meses, a célula ao lado de um achado, intervalos que crescem sozinhos." },
  { nome: "O GALPÃO CERTO", ic: "🏭", cor: "#B7950B", quem: "Engenheira Tainá", regra: "O galpão vem ESCRITO (NORTE, SUL, LESTE): o INDIRETO transforma o nome no galpão e o ÍNDICE vai à prateleira e ao corredor.",
    faz: "Na aba ROBÔ 8 SEGREDO: F8 = ÍNDICE(INDIRETO(C8);D8;E8), copiada até F13. Os galpões já têm nome (Fórmulas › Gerenciador de Nomes).",
    brief: "Segredo do armazém: são três galpões iguais, cada um com o seu nome definido no Excel. O pedido diz o galpão por escrito. Uma fórmula só tem que servir para os três.",
    ex: ["A soma da coluna cujo nome está escrito em A1 (os nomes Jan, Fev, Mar já existem).", "=SOMA(INDIRETO(A1))", "INDIRETO(\"Jan\") é o intervalo de verdade. Se o texto não for um nome ou endereço válido, dá #REF!."],
    trab: "No trabalho: um resumo que troca de aba ou de tabela conforme o que está escrito numa célula." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Tainá: \"Conte à mão: o produto do pedido 1 está na linha 8, 9, 10…? Que número sai? A sua fórmula tem o 0 no fim?\"",
  "Tainá: \"Escreva só a CORRESP numa célula ao lado. Que número sai? Agora: em que coluna está o código?\"",
  "Marcelo: \"Na grade, a prateleira é linha ou coluna? E na sua fórmula, qual CORRESP vem primeiro?\"",
  "Marcelo: \"Um pacote de 4,2 kg numa tabela 1, 2, 5, 10: em que caixa ele cabe? Na de 2 ou na de 5?\"",
  "Rosângela: \"O mesmo produto aparece 3 vezes no registro. Qual é o de baixo? A sua busca começa por cima ou por baixo?\"",
  "Rosângela: \"A palavra está no começo, no meio ou no fim da descrição? Quantos * a sua busca tem?\"",
  "Marcelo: \"Prateleira 1, corredor 1: quantos passos o robô anda a partir da doca?\"",
  "Tainá: \"Em C8 está escrito NORTE. O ÍNDICE entende esse texto sozinho? Que função transforma texto em intervalo?\""];

if (PALCO.teste) PALCO.teste.robo = { mundo: mundo, rodadas: rodadas, umaRodada: umaRodada, gera: gera, calc: calc, esperado: esperado, modelos: modelos, julga: julga, resumo: resumo,
  status: status, placar: placar, tickets: tickets, planta: planta, entradas: entradas, desloca: desloca, desejavel: desejavel, Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABAS: ABAS, OUT: OUT, SAI: SAI,
  MODS: MODS, DICAS: DICAS, VALOR: VALOR, TOTAL: TOTAL, cita: cita, temFn: temFn, usaOk: usaOk, alvo: alvo, GALS: GALS, PRATS: PRATS, CORRS: CORRS };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function buzina() { tom(330, 0.25, 0.04, "square"); tom(330, 0.35, 0.04, "square", 0.32); }
function bipe() { tom(1320, 0.07, 0.03, "square"); tom(1760, 0.07, 0.025, "square", 0.08); }
function motor() { tom(110, 0.35, 0.04, "triangle", 0, 220); }
function erra() { tom(330, 0.25, 0.04, "sawtooth"); tom(247, 0.3, 0.04, "sawtooth", 0.22); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".rb-galpao{position:relative;background:repeating-linear-gradient(90deg,#17202A 0 18px,#1C2833 18px 36px);border:3px solid #1ABC9C;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".rb-ests{display:flex;justify-content:space-between}.rb-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#212F3D;border:2px solid #566573;font-size:16px;line-height:1.1;color:#fff;transition:all .4s}" +
  ".rb-est small{display:block;font-size:9px;color:#D5D8DC;font-weight:700}.rb-est.ok{background:#1F618D;border-color:#5DADE2}.rb-est.pul{opacity:.45}.rb-est.atual{border-color:#1ABC9C;box-shadow:0 0 0 2px #1ABC9C}" +
  ".rb-rota{display:grid;gap:3px;margin-top:8px}.rb-pt{height:30px;border-radius:6px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:17px;color:#fff;transition:all .35s}" +
  ".rb-pt.vem{animation:trAnda .6s linear infinite}.rb-pt.certo{background:rgba(93,173,226,.4)}.rb-pt.erro{background:rgba(160,160,160,.4);animation:trTreme .35s 3}.rb-pt.errado{background:rgba(203,67,53,.45);animation:trTreme .35s 3}" +
  "@keyframes trAnda{0%{transform:translateX(-4px)}50%{transform:translateX(4px)}100%{transform:translateX(-4px)}}@keyframes trTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".rb-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.rb-plac span{background:rgba(0,0,0,.35);border-radius:6px;padding:2px 6px}" +
  ".rb-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.rb-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".rb-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.rb-ficha i{font-style:normal;width:16px}.rb-ficha span{flex:1}.rb-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.rb-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".rb-balao{background:#EBF5FB;color:#1B2631;border-left:5px solid #1F618D;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.rb-balao.pr{background:#FDEDEC;border-color:#922B21}.rb-balao.ok{background:#EAFAF1;border-color:#1E8449}.rb-balao.ar{background:#1C2833;color:#A3E4D7;border-color:#1ABC9C}" +
  ".rb-pauta{background:#F4F6F7;border-left:5px solid #1ABC9C;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.rb-pauta b{display:block;font-size:11px;color:#1ABC9C;letter-spacing:.5px}.rb-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".rb-ex{background:#1C2833;color:#A3E4D7;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".rb-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.rb-ctl button{padding:6px 8px;font-size:12px}.rb-ctl button.roda{background:#1ABC9C;color:#fff;font-weight:800}.rb-ctl button[disabled]{opacity:.45}" +
  ".rb-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("robo19css")) { var s = document.createElement("style"); s.id = "robo19css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "✅", erro: "⚠️", errado: "📦" };

return function robo(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_robo19_" + U;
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

  // ============================================================ EXCEL: montar o armazém de cada fase
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal"].forEach(function (b) { try { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; } catch (e) {} }); }
  function cabec(ws, a, cor) { var g = ws.getRange(a); g.format.fill.color = cor || "#1B2631"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k, linha2) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:AD1").format.fill.color = "#0E2F44"; g("B1").values = [["🤖 ARMAZÉM BANDEIRANTE · O ROBÔ SEPARADOR · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]];
    g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#48C9B0"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · " + linha2]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  // a área de dados (H7 em diante): títulos e rótulos que não mudam de rodada
  var DADOS = [null, { cab: ["H7:I7", ["VAGA", "PRODUTO NA DOCA"]], rot: ["H8:H19", serie(12, function (i) { return i + 1; })] },
    { cab: ["I7:K7", ["CÓDIGO", "PRODUTO", "ESTOQUE"]] }, { cab: ["I7:P7", CORRS], rot: ["H8:H13", PRATS] }, { cab: ["I7:J7", ["CAPACIDADE (kg)", "CAIXA"]] },
    { cab: ["I7:J7", ["PRODUTO", "LOTE"]] }, { cab: ["I7:J7", ["CÓDIGO", "DESCRIÇÃO"]] }, { cab: ["I7:P7", serie(8, function (i) { return i + 1; })], rot: ["H8:H13", serie(6, function (i) { return i + 1; })] }, null];
  function desenha(ws, k, e, vals, mostra) {
    ws.getRange("S8:U13").values = tickets(k, e, vals, mostra);
    ws.getRange("W8:AD13").values = planta(k, e, vals, mostra);
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), e0 = D.f[k], cab = CAB[k], Dd = DADOS[k];
      function g(a) { return ws.getRange(a); }
      topoAba(ws, k, "programador(a) do robô. Escreva as buscas na moldura dourada e aperte 🤖 SOLTAR O ROBÔ no PALCO.");
      g("B5").values = [["As células azuis são do PALCO: ele reabastece o armazém a cada rodada. À direita, o que o robô trouxe, o que o pedido pedia e a planta: ①…⑥ onde está o item de cada pedido (✓ certo, ✗ errado)."]];
      g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 56; g("C:E").format.columnWidth = 92; g("F:G").format.columnWidth = 80;
      g("H:H").format.columnWidth = 44; g("I:P").format.columnWidth = k === 2 ? 70 : 56; g("Q:R").format.columnWidth = 10;
      if (k === 1 || k === 4 || k === 5) { g("I:I").format.columnWidth = 110; g("J:J").format.columnWidth = 80; }
      if (k === 2) g("J:J").format.columnWidth = 90;
      if (k === 6) { g("I:I").format.columnWidth = 56; g("J:J").format.columnWidth = 190; }
      g("S:S").format.columnWidth = 30; g("T:U").format.columnWidth = 110; g("V:V").format.columnWidth = 22; g("W:AD").format.columnWidth = 30;
      g("7:13").format.rowHeight = 20;
      g("B7:G7").values = [cab]; cab.forEach(function (h, j) { if (h) cabec(ws, "BCDEFG".charAt(j) + "7", "#0E2F44"); });
      g("B8:B13").values = colv(serie(N, function (i) { return "🤖 " + (i + 1); })); g("B8:B13").format.font.bold = true;
      if (Dd) { g(Dd.cab[0]).values = [Dd.cab[1]]; cabec(ws, Dd.cab[0], "#117A65"); if (Dd.rot) { g(Dd.rot[0]).values = colv(Dd.rot[1]); cabec(ws, Dd.rot[0], "#117A65"); } }
      if (k === 7) { g("H7").values = [["DOCA ↘"]]; cabec(ws, "H7", "#1F618D"); g("I8").format.font.color = "#1F618D"; }
      if (k === 8) GALS.forEach(function (nm, q) {
        var r0 = 8 * q + 7; g("H" + r0 + ":P" + r0).values = [[nm].concat(serie(8, function (i) { return i + 1; }))]; cabec(ws, "H" + r0 + ":P" + r0, ["#1B4F72", "#7D6608", "#922B21"][q]);
        g("H" + (r0 + 1) + ":H" + (r0 + 6)).values = colv(serie(6, function (i) { return i + 1; })); cabec(ws, "H" + (r0 + 1) + ":H" + (r0 + 6), "#566573"); });
      entradas(k, e0).forEach(function (x) { var r = g(x[0]); r.values = x[1]; r.format.fill.color = "#EAF2F8"; });
      if (k === 4) g("C8:C13").numberFormat = serie(N, function () { return ["0.0"]; });
      SAI[k].forEach(function (c0) { var a = c0 + "8:" + c0 + "13"; moldura(ws, a); g(a).format.font.bold = true; });
      g("S4").values = [["🤖 O ROBÔ (o PALCO redesenha a cada rodada)"]]; g("S4").format.font.bold = true; g("S4").format.font.color = "#117A65";
      g("S7:U7").values = [["OK?", "O ROBÔ TROUXE", "O PEDIDO PEDIA"]]; cabec(ws, "S7:U7", "#117A65");
      g("W6").values = [["🗺️ A PLANTA DO ARMAZÉM"]]; g("W6").format.font.bold = true; g("W6").format.font.color = "#117A65";
      g("W7:AD7").values = [CORRS]; cabec(ws, "W7:AD7", "#566573"); g("V8:V13").values = colv(PRATS); cabec(ws, "V8:V13", "#566573");
      g("S8:S13").format.horizontalAlignment = "Center"; g("S8:S13").format.font.bold = true; g("W8:AD13").format.horizontalAlignment = "Center";
      g("T8:U13").format.font.size = 9; g("T8:T13").format.font.color = "#1F618D"; g("U8:U13").format.font.color = "#922B21";
      try {
        var c1 = g("S8:S13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c1.custom.rule.formula = '=S8="✓"'; c1.custom.format.fill.color = "#D5F5E3";
        var c2 = g("S8:S13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c2.custom.rule.formula = '=S8="✗"'; c2.custom.format.fill.color = "#FADBD8";
        var c3 = g("W8:AD13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c3.custom.rule.formula = '=ISNUMBER(SEARCH("✓",W8))'; c3.custom.format.fill.color = "#D5F5E3";
        var c4 = g("W8:AD13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c4.custom.rule.formula = '=ISNUMBER(SEARCH("✗",W8))'; c4.custom.format.fill.color = "#FADBD8";
        var c5 = g("W8:AD13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c5.custom.rule.formula = '=W8="·"'; c5.custom.format.font.color = "#BFC9CA";
      } catch (er) {}
      desenha(ws, k, e0, null, false);
      await ctx.sync();
      if (k === 8) { // os três galpões ganham nome (só nesta aba): NORTE, SUL e LESTE
        for (var q = 0; q < 3; q++) { var nv2 = ws.names.getItemOrNullObject(GALS[q]); await ctx.sync(); if (!nv2.isNullObject) { nv2.delete(); await ctx.sync(); }
          ws.names.add(GALS[q], g("I" + (8 + 8 * q) + ":P" + (13 + 8 * q))); await ctx.sync(); }
      }
      g(OUT[k][0]).select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || OUT[k][0]).select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler os pedidos e soltar o robô
  function mapa6(r, campo) { var o = {}; r[campo].forEach(function (l, i) { l.forEach(function (x, j) { o["CDEFG".charAt(j) + (8 + i)] = campo === "values" ? x : String(x); }); }); return o; }
  async function le(k) {
    return Excel.run(async function (ctx) {
      var r = ctx.workbook.worksheets.getItem(ABAS[k]).getRange("C8:G13"); r.load("values,formulas"); await ctx.sync();
      return { f: mapa6(r, "formulas"), v: mapa6(r, "values") };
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

  // ============================================================ painel: o galpão e a ficha
  function armazemHTML(k, n) {
    return '<div class="rb-galpao" id="armazem"><div class="rb-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="rb-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="rb-rota" id="rota" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="rb-pt" id="pt' + i + '">·</div>'; }).join("") + '</div><div class="rb-plac" id="plac"></div>' : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DO ROBÔ") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O ROBÔ <span>DO ARMAZÉM</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🤖 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + armazemHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Armazém Bandeirante · você programa o robô separador</div><div class="rb-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (ROBÔ 1 a ROBÔ 7). Os pedidos ficam em B7:G13, as suas fórmulas na moldura dourada, o estoque a partir de H7 e, à direita, o que o robô trouxe e a planta do armazém.</li>" +
        "<li>Você escreve as buscas e aperta 🤖 SOLTAR O ROBÔ. Primeiro a equipe confere se são fórmulas e se usam a busca da fase.</li>" +
        "<li>O PALCO não confere resposta: ele REABASTECE O ARMAZÉM. Em 12 turnos troca tudo de lugar, lê as suas fórmulas e solta o robô. ✅ trouxe o item certo · ⚠️ a fórmula deu erro · 📦 voltou com o item errado.</li>" +
        "<li>Errou: a equipe diz em que rodada, em que pedido, o que o robô trouxe e o que o pedido pedia, e faz uma pergunta (−5% da fase). Pista −10.</li><li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O GALPÃO CERTO</b><small>vale ' + BONUS + " pts · depois da fase 7 · o galpão escrito numa célula</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Engenheira Tainá: \"Bem-vindo(a) ao Armazém Bandeirante. O nosso robô separador é rápido, mas só vai até o endereço que você mandar. E aqui nada fica parado: a cada turno o armazém é reabastecido e os produtos trocam de lugar. Programe as buscas do robô com fórmulas. Eu solto os pedidos e vejo se ele volta com o item certo.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="rb-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Essas buscas já aguentaram o armazém reabastecido. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="rb-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="rb-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="rb-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="rb-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🤖 IR PARA O ARMAZÉM</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
  }

  // ============================================================ A ESTEIRA: escrever as fórmulas e 📦 PASSAR A CARGA
  async function sala(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Ligando o robô…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var nN = seg ? 8 : 12, botao = "🤖 SOLTAR O ROBÔ";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">🤖 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + armazemHTML(k, nN) +
      '<div class="rb-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="rb-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="rb-balao" id="bal">Escreva as fórmulas na aba ' + esc(ABAS[k]) + " e aperte " + botao + ".</div>" +
      '<div class="rb-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="rb-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "rb-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "rb-pt " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>✅ " + p.certo + "</span><span>⚠️ " + p.erro + "</span><span>📦 " + p.errado + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Tainá deixou esses pedidos para o próximo turno (vale 0). Vamos à próxima fase.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("O robô travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, naCarga) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); erra();
      fala((naCarga ? "📦 O robô voltou com o item errado.\n" : "🔎 A equipe não soltou o robô.\n") + S.falha.why, "pr");
      log((naCarga ? "📦 nas rodadas · " : "🔎 conferência · ") + "✗ " + S.falha.t);
    }
    function vence(J, txt) {
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino(); mostraFicha(J);
      fala(seg ? "⭐ SEGREDO DO ARMAZÉM: INDIRETO transforma um TEXTO (o nome do galpão) num intervalo de verdade. Com nomes definidos, uma fórmula só serve para todos os galpões, abas ou tabelas. +" + BONUS + " pts"
        : "🏆 Fase " + k + " concluída: " + txt + " Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "fase " + k) + " concluída");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ FASE " + (k + 1) : k === 7 ? "⭐ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    async function roda2() {
      fala("🔎 " + Fz.quem + " confere as fórmulas…", ""); await dorme(600);
      await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABAS[k]); entradas(k, D.f[k]).forEach(function (y) { ws.getRange(y[0]).values = y[1]; }); desenha(ws, k, D.f[k], null, false); await ctx.sync(); });
      var L0 = await le(k), J0 = julga(k, { pre: L0, base: D.f[k] }); if (!vivo(minha)) return; mostraFicha(J0);
      if (!resumo(J0).crit) return para(J0, false);
      var EV = rodadas(k, Sorte("ROBO|" + U + "|" + k + "|" + (st.voltas++))), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); buzina(); fala("🚨 Turno aberto. " + Fz.quem + ": \"Vou reabastecer o armazém " + EV.length + " vezes. O robô tem que trazer tudo certo.\"", "ar"); await dorme(1300);
      for (var i = 0; i < EV.length; i++) {
        if (!vivo(minha)) return;
        var e = EV[i]; ponto(i, "vem", "🤖"); motor();
        res[i] = await executa(k, e); await dorme(380);
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); (s === "certo" ? bipe : erra)();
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
    R.innerHTML = PALCO.topo("FIM DO <span>TURNO</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🤖") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Mestre(a) dos Endereços." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: em que rodada o robô voltou com o item errado, e o que na busca explicava isso?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "robo", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
