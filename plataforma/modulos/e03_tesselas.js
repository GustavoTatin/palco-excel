// PALCO EXCEL · Encontro 03 · DESAFIO TESSELAS (ao vivo)
// O museu foi alagado e os mosaicos chegaram em tiras embaralhadas. Cada painel é uma tabela: 11 tiras × 23 tesselas.
// A formatação condicional pinta cada número com a sua cor; quando as tiras voltam ao lugar, aparece o número de tombo.
// Cada aluno recebe painéis diferentes (sorteio pelo usuário). Comandos não são ditos: o aluno decide qual usar.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (um museu por aluno)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var rnd = Math.random;
function inteiro(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function embaralha(v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; }
function perm(n) { for (;;) { var p = embaralha(Array.from({ length: n }, function (x, i) { return i; })); if (p.filter(function (x, i) { return x === i; }).length <= 1) return p; } }
function amostra(v, n) { return embaralha(v.slice()).slice(0, n); }

// ---------------------------------------------------------------- o painel 23 × 11 com o número de tombo
var GLIFO = { 0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"], 1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"], 3: ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"], 5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"], 7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"], 9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"] };
var PAL = { 1: "#F3E9D2", 2: "#E3CFA6", 3: "#A0442F", 4: "#D9A441", 5: "#1F3A5F", 6: "#4F6228", 7: "#2B2B2B", 8: "#FFFFFF", 9: "#7A1F2B" };
var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
function painel(n, cor) {
  var g = [];
  for (var r = 0; r < 11; r++) { g.push([]); for (var c = 0; c < 23; c++) g[r].push((r + c) % 2 === 0 ? 1 : 2); }
  for (c = 0; c < 23; c++) { g[0][c] = g[10][c] = c % 2 === 0 ? 3 : 4; }
  for (r = 0; r < 11; r++) { g[r][0] = g[r][22] = 3; }
  String(n).split("").forEach(function (d, k) { GLIFO[d].forEach(function (lin, rr) { lin.split("").forEach(function (b, cc) { if (b === "1") g[2 + rr][2 + k * 7 + cc] = cor; }); }); });
  return g;
}
var usados = {};
function numero() { for (;;) { var n = inteiro(102, 987), s = String(n); if (!usados[n] && new Set(s).size > 1) { usados[n] = 1; return n; } } }
var CORES = [5, 9, 6, 7], kc = 0;
function novo() { var n = numero(); return { n: n, g: painel(n, CORES[kc++ % 4]) }; }
function mesesTam() {
  for (;;) {
    var nm = rnd() < 0.5 ? 3 : 4;
    var ms = amostra(MESES, nm).sort(function (a, b) { return MESES.indexOf(a) - MESES.indexOf(b); });
    if (ms.slice().sort().join() === ms.join()) continue; // alfabética = calendário? sorteia de novo
    return { ms: ms, tam: embaralha(nm === 3 ? [4, 4, 3] : [3, 3, 3, 2]) };
  }
}
function caixas(mt) { var out = []; mt.ms.forEach(function (m, i) { for (var j = 0; j < mt.tam[i]; j++) out.push([m, j + 1]); }); return out; }
function fotos(n) { var v = amostra(Array.from({ length: 8999 }, function (x, i) { return 1000 + i; }), n); return v.map(function (x) { return "F-" + x; }); }

// cada gerador devolve { n, g, keys:[nomes], rows:[[chaves..., 23 tesselas]] } (sala 4 devolve T deitado)
var GERA = {
  1: function () { var P = novo(), p = perm(11); P.keys = ["TIRA"]; P.rows = p.map(function (t) { return [t + 1].concat(P.g[t]); }); return P; },
  2: function () { var P = novo(), mt = mesesTam(), cx = caixas(mt), p = perm(11); P.keys = ["CAIXA", "TIRA"]; P.rows = p.map(function (t) { return cx[t].concat(P.g[t]); }); return P; },
  3: function () {
    var P = novo(), mt = mesesTam(), cx = caixas(mt), grupos = [], i0 = 0;
    mt.tam.forEach(function (t) { grupos.push(Array.from({ length: t }, function (x, j) { return i0 + j; })); i0 += t; });
    var ordem; do { ordem = embaralha(grupos.map(function (x, i) { return i; })); } while (ordem.join() === grupos.map(function (x, i) { return i; }).join());
    P.keys = ["CAIXA", "TIRA"]; P.rows = [];
    ordem.forEach(function (gi) { var idx = grupos[gi].slice(); if (idx.length > 1) { var orig = idx.join(); do { embaralha(idx); } while (idx.join() === orig); }
      idx.forEach(function (i, j) { P.rows.push([j === 0 ? cx[i][0] : "", cx[i][1]].concat(P.g[i])); }); });
    return P; },
  4: function () { var P = novo(), p = perm(11); P.T = [["TIRA"].concat(p.map(function (t) { return t + 1; }))];
    for (var j = 0; j < 23; j++) P.T.push(["P" + (j + 1)].concat(p.map(function (t) { return P.g[t][j]; })));
    return P; },
  5: function () { var P = novo(), nd = inteiro(2, 4), dups = amostra(Array.from({ length: 11 }, function (x, i) { return i; }), nd);
    var lista = embaralha(Array.from({ length: 11 }, function (x, i) { return i; }).concat(dups)), f = fotos(lista.length);
    P.keys = ["FOTO", "TIRA"]; P.rows = lista.map(function (t, i) { return [f[i], t + 1].concat(P.g[t]); }); return P; },
  6: function () { var P = novo(), nD = inteiro(2, 4), nE = inteiro(2, 3), alvo = amostra([1, 2, 3, 4, 5, 6, 7, 8, 9], nD + nE), laudo = {};
    alvo.forEach(function (t, i) { laudo[t] = i < nD ? "D" : "E"; });
    P.keys = ["LAUDO", "TIRA"]; P.rows = perm(11).map(function (t) { var f = laudo[t] === "D" ? -1 : laudo[t] === "E" ? 10 : 1;
      return [laudo[t] || "OK", t + 1].concat(P.g[t].map(function (v) { return v * f; })); }); return P; },
  7: function () { var P = novo(), mt = mesesTam(), cx = caixas(mt), laudo = {};
    amostra([1, 2, 3, 4, 5, 6, 7, 8, 9], 5).forEach(function (t, i) { laudo[t] = i < 3 ? "D" : "E"; });
    var dups = amostra(Array.from({ length: 11 }, function (x, i) { return i; }), 3);
    var lista = embaralha(Array.from({ length: 11 }, function (x, i) { return i; }).concat(dups)), f = fotos(lista.length);
    P.keys = ["CAIXA", "FOTO", "LAUDO", "TIRA"];
    P.rows = lista.map(function (t, i) { var m = laudo[t] === "D" ? -1 : laudo[t] === "E" ? 10 : 1;
      return [cx[t][0], f[i], laudo[t] || "OK", cx[t][1]].concat(P.g[t].map(function (v) { return v * m; })); });
    return P; }
};

var SALAS = [null,
  { nome: "A CHEGADA", pts: 4, np: 2, txt: "As tiras foram empilhadas fora de ordem. A coluna TIRA diz o lugar de cada uma.",
    dica: "Qual coluna manda na ordem? O que acontece com as tesselas de uma linha quando ela muda de lugar: elas vão junto?" },
  { nome: "AS CAIXAS DA ENCHENTE", pts: 5, np: 2, txt: "Cada painel foi dividido em caixas com o MÊS em que foram fechadas; a TIRA recomeça em 1 em cada caixa. As caixas foram fechadas mês a mês.",
    dica: "Em ordem alfabética, abr vem antes de jan. Isso respeita o calendário? O Excel conhece alguma lista que já está na ordem dos meses?" },
  { nome: "ETIQUETAS QUE CAÍRAM", pts: 6, np: 2, txt: "A etiqueta do mês só ficou na 1ª tira de cada pilha. Tira sem etiqueta = mesma caixa da tira de cima.",
    dica: "Se você mexer na ordem ANTES de completar as etiquetas, ainda dá para saber de qual caixa era cada tira? O que precisa vir primeiro?" },
  { nome: "PAINÉIS DEITADOS", pts: 7, np: 2, txt: "Os painéis foram fotografados de lado: cada COLUNA é uma tira e a linha TIRA diz a ordem. Monte em pé na área dourada.",
    dica: "Deitado ninguém lê o número. Dá para copiar e colar de um jeito que as linhas virem colunas?" },
  { nome: "A COPIADORA MALUCA", pts: 8, np: 2, txt: "Algumas tiras foram registradas duas vezes, com FOTOs diferentes. Um painel tem 11 tiras, cada uma uma vez só.",
    dica: "Duas linhas são \"iguais\" se a FOTO é diferente? Quais colunas definem que é a mesma tira?" },
  { nome: "TESSELAS DESBOTADAS", pts: 9, np: 2, txt: "LAUDO D = desbotada (sinal trocado, aparece CINZA). LAUDO E = estourada (10 vezes maior, aparece BRANCA). Conserte sem fórmula.",
    dica: "Que operação desfaz o sinal trocado? E o ×10? Como aplicar só nas tiras D (ou só nas E) de uma vez? E repare: o Colar Especial cola só o VALOR ou cola tudo?" },
  { nome: "O GRANDE PAINEL", pts: 11, np: 1, txt: "Tudo ao mesmo tempo: caixas por mês, tiras repetidas e laudos D e E. Pense na ORDEM em que vai consertar.",
    dica: "A TIRA recomeça em cada caixa: a tira 2 de jan e a tira 2 de abr são a mesma? Quais colunas, juntas, dizem que é repetida?" }];
var COR_SALA = ["", "#1F3A5F", "#0B6E6E", "#A0442F", "#5B2C83", "#7A1F2B", "#4F6228", "#B5651D"];
var TOTAL_PTS = SALAS.reduce(function (s, x) { return s + (x ? x.pts * x.np : 0); }, 0); // 89
var MEDALHAS = [[75, "🥇 OURO", 3], [55, "🥈 PRATA", 2], [30, "🥉 BRONZE", 1]];
var DURACAO = 60 * 60; // 60 minutos de prova

// ---------------------------------------------------------------- layout fixo das abas SALA k
// colunas B..E = chaves (encostadas no E), F..AB = 23 tesselas
var COLS = "FGHIJKLMNOPQRSTUVWXYZ".split("").concat(["AA", "AB"]);
var KEYC = ["B", "C", "D", "E"];
function blocoLinhas(k, P) { return k === 4 ? 44 : 6 + P.rows.length; } // altura do bloco + 2 linhas de folga

return function tesselas(c) {
  var U = PALCO.S.usuario, CH = "palco_tess_" + U;
  var st = { inicio: 0, res: {}, dicas: {}, fim: false };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = s0; } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }

  // o museu deste aluno (mesmo sorteio sempre)
  rnd = gerador(semente("TESSELAS|" + U)); usados = {}; kc = 0;
  var MUSEU = [null];
  for (var k = 1; k <= 7; k++) { MUSEU.push([]); for (var i = 0; i < SALAS[k].np; i++) MUSEU[k].push(GERA[k]()); }
  // onde fica cada painel na sua aba
  for (k = 1; k <= 7; k++) { var lin = 5; MUSEU[k].forEach(function (P) { P.base = lin; lin += blocoLinhas(k, P) + 2; }); }

  function pontos() { return Object.keys(st.res).reduce(function (s, x) { return s + st.res[x]; }, 0); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feitos(k) { return MUSEU[k].filter(function (P, i) { return st.res[k + "-" + i] != null; }).length; }
  function salaAberta(k) { return k === 1 || feitos(k - 1) > 0 || !!(PALCO.livre && PALCO.livre()); }

  // ============================================================ MAPA DO MUSEU
  function mapa() {
    PALCO.paraTudo();
    var p = pontos(), m = medalha(p);
    var h = PALCO.topo("TESSELAS <span>AO VIVO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🏛️ ' + p + " / " + TOTAL_PTS + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.round(p / TOTAL_PTS * 100) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">O museu alagou</div><div class="tarefa" style="font-size:15px">Os mosaicos do museu foram desmontados em tiras para secar e voltaram embaralhados. ' +
        "Cada painel tem 11 tiras de 23 tesselas. Restaure e leia o <b>número de tombo</b> que aparece no meio.</div>" +
        '<ol class="passos"><li>Ninguém vai dizer qual comando usar: você decide.</li><li>Medalhas: 🥉 30 · 🥈 55 · 🥇 75 pontos. Você tem 60 minutos.</li>' +
        "<li>Cada aluno recebe painéis diferentes.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var S = SALAS[k], f = feitos(k), ab = salaAberta(k);
      h += '<div class="etapa ' + (f === S.np ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + COR_SALA[k] + '"><div class="ic">' + (f === S.np ? "✅" : ab ? "🧩" : "🔒") + "</div>" +
        '<div class="tx"><b>SALA ' + k + " · " + S.nome + "</b><small>" + S.np + " painel" + (S.np > 1 ? "is" : "") + " · " + S.pts + " pts cada</small></div>" +
        '<div class="estado">' + f + "/" + S.np + "</div></div>";
    }
    h += '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { abreSala(+el.dataset.k); }; });
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }

  // ============================================================ MONTA A ABA DA SALA
  function pinta(ws, end) {
    var r = ws.getRange(end);
    r.format.font.size = 7; r.format.horizontalAlignment = "Center";
    for (var v = 1; v <= 9; v++) {
      var cf = r.conditionalFormats.add(Excel.ConditionalFormatType.cellValue);
      cf.cellValue.format.fill.color = PAL[v]; cf.cellValue.format.font.color = PAL[v];
      cf.cellValue.rule = { formula1: String(v), operator: "EqualTo" };
    }
    var n = r.conditionalFormats.add(Excel.ConditionalFormatType.cellValue);
    n.cellValue.format.fill.color = "#C9C9C9"; n.cellValue.format.font.color = "#8C8C8C"; n.cellValue.rule = { formula1: "0", operator: "LessThan" };
    var b = r.conditionalFormats.add(Excel.ConditionalFormatType.cellValue);
    b.cellValue.format.fill.color = "#FFFFFF"; b.cellValue.format.font.color = "#BFBFBF"; b.cellValue.rule = { formula1: "9", operator: "GreaterThan" };
  }
  function grade(ws, end) {
    var g = ws.getRange(end);
    ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (x) { var bd = g.format.borders.getItem(x); bd.style = "Continuous"; bd.color = "#B9AE9C"; });
  }
  async function montaSala(k) {
    var nome = "SALA " + k, S = SALAS[k];
    await PALCO.aba(nome);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(nome);
      ws.showGridlines = false;
      ws.getRange("A:A").format.columnWidth = 12; ws.getRange("B:E").format.columnWidth = 62; ws.getRange("F:AB").format.columnWidth = 15;
      var t = ws.getRange("B1:AB3"); t.format.fill.color = "#001838";
      ws.getRange("B1").values = [["🏛️ TESSELAS · SALA " + k + " · " + S.nome]]; ws.getRange("B1").format.font.size = 16; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#D9A441";
      ws.getRange("1:1").format.rowHeight = 28;
      ws.getRange("B2").values = [[S.txt]]; ws.getRange("B2").format.font.color = "#F3E9D2";
      ws.getRange("B3").values = [["Restaure cada painel e digite o número de tombo no painel do PALCO. Vale " + S.pts + " pontos por painel."]];
      ws.getRange("B3").format.font.color = "#9FB3C8"; ws.getRange("B3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      MUSEU[k].forEach(function (P, i) {
        var b = P.base;
        var ban = ws.getRange("B" + b + ":AB" + b);
        ban.values = [["🧩 PAINEL " + (i + 1) + " · SALA " + k].concat(Array(26).fill(""))];
        ban.format.fill.color = COR_SALA[k]; ban.format.font.color = "#FFFFFF"; ban.format.font.bold = true; ban.format.font.size = 12; ban.format.rowHeight = 24;
        if (k === 4) {
          var h0 = b + 2; // tabela deitada: 24 linhas (TIRA + P1..P23) × 12 colunas (E..P)
          ws.getRange("E" + h0 + ":P" + (h0 + 23)).values = P.T;
          ws.getRange("E" + h0 + ":P" + h0).format.font.bold = true; ws.getRange("E" + h0 + ":P" + h0).format.fill.color = "#EDE3CF";
          ws.getRange("E" + h0 + ":E" + (h0 + 23)).format.font.bold = true;
          pinta(ws, "F" + (h0 + 1) + ":P" + (h0 + 23)); grade(ws, "E" + h0 + ":P" + (h0 + 23));
          ws.getRange("F" + (h0 + 1) + ":P" + (h0 + 23)).format.rowHeight = 15;
          var a0 = h0 + 26; // área dourada para montar em pé: cabeçalho + 11 linhas (E..AB)
          ws.getRange("E" + (a0 - 1)).values = [["Monte em pé aqui ▼"]]; ws.getRange("E" + (a0 - 1)).format.font.bold = true; ws.getRange("E" + (a0 - 1)).format.font.color = "#B5651D";
          var al = ws.getRange("E" + a0 + ":AB" + (a0 + 11)); al.format.fill.color = "#FFF8E6";
          ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (x) { var bd = al.format.borders.getItem(x); bd.style = "Dash"; bd.color = "#D9A441"; bd.weight = "Medium"; });
          pinta(ws, "F" + (a0 + 1) + ":AB" + (a0 + 11));
          ws.getRange((a0 + 1) + ":" + (a0 + 11)).format.rowHeight = 15;
          P.alvo = a0 + 1; P.deitado = h0;
        } else {
          var hd = b + 2, nk = P.keys.length, k0 = KEYC[4 - nk];
          ws.getRange(k0 + hd + ":AB" + hd).values = [P.keys.concat(COLS.map(function (x, j) { return "P" + (j + 1); }))];
          var cab = ws.getRange(k0 + hd + ":E" + hd); cab.format.fill.color = COR_SALA[k]; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true; cab.format.horizontalAlignment = "Center";
          var ct = ws.getRange("F" + hd + ":AB" + hd); ct.format.font.size = 6; ct.format.font.color = "#A6A6A6"; ct.format.fill.color = "#F7F3EA";
          var d0 = hd + 1, d1 = hd + P.rows.length;
          ws.getRange(k0 + d0 + ":AB" + d1).values = P.rows;
          ws.getRange(k0 + d0 + ":E" + d1).format.horizontalAlignment = "Center"; ws.getRange(k0 + d0 + ":E" + d1).format.font.bold = true;
          ws.getRange(k0 + d0 + ":E" + d1).format.fill.color = "#F7F3EA";
          pinta(ws, "F" + d0 + ":AB" + d1); grade(ws, k0 + hd + ":AB" + d1);
          ws.getRange(d0 + ":" + d1).format.rowHeight = 15;
          P.alvo = d0;
        }
      });
      ws.getRange("B5").select();
      await ctx.sync();
    });
  }

  // refaz a pintura das tesselas da sala (o mosaico nunca "quebra" na planilha)
  function repinta(k) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem("SALA " + k);
      MUSEU[k].forEach(function (P) {
        var areas = k === 4 ? ["F" + (P.deitado + 1) + ":P" + (P.deitado + 23), "F" + P.alvo + ":AB" + (P.alvo + 10)] : ["F" + P.alvo + ":AB" + (P.alvo + P.rows.length - 1)];
        areas.forEach(function (a) { ws.getRange(a).conditionalFormats.clearAll(); pinta(ws, a); });
      });
      await ctx.sync();
    }).catch(function () {});
  }

  // ============================================================ TELA DA SALA (mosaico ao vivo)
  function lugar(P, rows) { var n = 0; for (var i = 0; i < 11; i++) { var r = rows[i] || []; if (P.g[i].every(function (v, j) { return Number(r[j]) === v; })) n++; } return n; }
  function desenha(cv, rows) {
    var x = cv.getContext("2d"), s = cv.width / 23;
    x.fillStyle = "#0B2A4A"; x.fillRect(0, 0, cv.width, cv.height);
    for (var r = 0; r < 11; r++) for (var c = 0; c < 23; c++) {
      var v = rows[r] ? Number(rows[r][c]) : NaN;
      x.fillStyle = isNaN(v) || rows[r][c] === "" ? "#16324F" : v < 0 ? "#C9C9C9" : v > 9 ? "#FFFFFF" : (PAL[v] || "#16324F");
      x.fillRect(c * s + 0.5, r * s + 0.5, s - 1, s - 1);
    }
  }
  async function abreSala(k) {
    PALCO.paraTudo();
    var S = SALAS[k];
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("SALA <span>" + k + "</span>") + '<div class="msg">Preparando a aba SALA ' + k + "...</div>";
    try {
      var existe = await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("SALA " + k); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; });
      if (!existe) await montaSala(k);
      else MUSEU[k].forEach(function (P) { if (k === 4) { P.deitado = P.base + 2; P.alvo = P.base + 2 + 27; } else P.alvo = P.base + 3; });
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var h = PALCO.topo("SALA <span>" + k + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">' + esc(S.nome) + " · " + S.pts + ' pts por painel</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + COR_SALA[k] + '"><div class="tarefa" style="font-size:14px">' + esc(S.txt) + "</div>" +
      '<div class="dica" id="dz" style="margin-top:8px;display:' + (st.dicas[k] ? "" : "none") + '">💡 ' + esc(S.dica) + "</div></div>";
    MUSEU[k].forEach(function (P, i) {
      var key = k + "-" + i, ok = st.res[key] != null;
      h += '<div class="caixa" style="position:relative"><div class="etiq">Painel ' + (i + 1) + (ok ? " · ✅ tombo " + P.n + " · +" + st.res[key] + " pts" : "") + "</div>" +
        '<canvas id="cv' + i + '" width="276" height="132" style="width:100%;max-width:330px;border-radius:6px;display:block;margin:8px 0"></canvas>' +
        '<div style="font-size:12px">Tiras no lugar: <b id="lg' + i + '">?</b>/11</div><div class="barra" style="margin:4px 0 8px"><i id="bl' + i + '" style="width:0%"></i></div>' +
        (ok ? "" : '<div class="linha" style="margin-top:4px"><input id="in' + i + '" inputmode="numeric" maxlength="3" placeholder="nº de tombo" style="flex:1"><button id="bt' + i + '" style="flex:0 0 120px">CONFERIR</button></div>' +
          '<div class="msg" id="ms' + i + '" style="display:none"></div>') +
        '<div class="linha" style="margin-top:6px"><button class="sec" id="go' + i + '">IR AO PAINEL NA PLANILHA</button></div>' +
        '<div class="estrelas" id="es' + i + '"></div></div>';
    });
    h += '<div class="linha"><button class="sec" id="btM">◄ SALAS</button><button class="sec" id="btD"' + (st.dicas[k] ? " disabled" : "") + '>💡 PISTA (−1 pt)</button><button class="sec" id="btR">↺ REMONTAR SALA</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btD").onclick = function () { st.dicas[k] = 1; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btR").onclick = async function () { this.disabled = true; this.textContent = "remontando..."; await montaSala(k); abreSala(k); };
    var leitura = MUSEU[k].map(function () { return [] }), assinatura = null;
    MUSEU[k].forEach(function (P, i) {
      document.getElementById("go" + i).onclick = function () { Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem("SALA " + k); ws.activate(); ws.getRange("B" + P.base).select(); await ctx.sync(); }); };
      var bt = document.getElementById("bt" + i); if (!bt) return;
      var inp = document.getElementById("in" + i);
      inp.onkeydown = function (e) { if (e.key === "Enter") bt.click(); };
      bt.onclick = function () {
        var ms = document.getElementById("ms" + i); ms.style.display = "";
        var v = parseInt(inp.value, 10), lg = lugar(P, leitura[i]);
        if (v !== P.n) { ms.className = "msg erro"; ms.textContent = "Ainda não é esse. " + (lg < 11 ? "Só " + lg + " de 11 tiras estão no lugar: olhe o mosaico ao lado." : "O painel está montado: leia o número com calma."); PALCO.som("erro"); return; }
        if (k >= 5 && lg < 11) { ms.className = "msg erro"; ms.textContent = "⚠ Número certo, mas o painel ainda tem tira repetida ou tessela danificada. Termine a restauração."; PALCO.som("erro"); return; }
        var p = S.pts - (st.dicas[k] ? 1 : 0); if (resta() <= 0) p = Math.ceil(p / 2);
        st.res[k + "-" + i] = p; salva(); PALCO.som("fim");
        PALCO.celebra(document.getElementById("es" + i), "🏛️ +" + p, 1300);
        Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem("SALA " + k); var ban = ws.getRange("B" + P.base + ":AB" + P.base);
          ban.format.fill.color = "#2E9E5B"; ws.getRange("B" + P.base).values = [["✅ PAINEL " + (i + 1) + " RESTAURADO · TOMBO " + P.n + " · +" + p + " pts"]]; await ctx.sync(); }).catch(function () {});
        setTimeout(function () { abreSala(k); }, 1400);
      };
    });
    // vigia: lê os painéis da sala e redesenha os mosaicos
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("SALA " + k), rs = [];
        MUSEU[k].forEach(function (P) {
          var a = ws.getRange("F" + P.alvo + ":AB" + (P.alvo + 10)).load("values"), d = null;
          if (k === 4) d = ws.getRange("F" + (P.deitado + 1) + ":P" + (P.deitado + 23)).load("values");
          rs.push([a, d]);
        });
        await ctx.sync();
        // mudou alguma coisa? repinta: um Colar Especial com "Tudo" apaga a formatação condicional das tesselas
        var sig = JSON.stringify(rs.map(function (x) { return [x[0].values, x[1] ? x[1].values : null]; }));
        if (assinatura !== null && sig !== assinatura) repinta(k);
        assinatura = sig;
        MUSEU[k].forEach(function (P, i) {
          var rows = rs[i][0].values;
          if (k === 4) { // vale montar em pé na área dourada OU classificar o deitado da esquerda para a direita
            var pe = rows, dt = rs[i][1].values, deit = [];
            for (var t = 0; t < 11; t++) deit.push(dt.map(function (l) { return l[t]; }));
            var vazio = pe.every(function (l) { return l.every(function (v) { return v === ""; }); });
            rows = vazio || lugar(P, deit) > lugar(P, pe) ? deit : pe;
          }
          leitura[i] = rows;
          var cv = document.getElementById("cv" + i); if (cv) desenha(cv, rows);
          var n = lugar(P, rows), l = document.getElementById("lg" + i), b = document.getElementById("bl" + i);
          if (l) l.textContent = n; if (b) b.style.width = Math.round(n / 11 * 100) + "%";
        });
      });
    }, 1200);
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    PALCO.paraTudo();
    var p = pontos(), m = medalha(p), n = Object.keys(st.res).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("TESSELAS <span>ENCERRADO</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🏛️") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL_PTS + '</b><small>PONTOS</small></div><div><b>' + n + '/13</b><small>PAINÉIS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (30 - p) + " pontos para o bronze.") + " Na reflexão, pense: em qual sala a ORDEM das operações fez diferença?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR ÀS SALAS</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "tesselas", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { pontos: p, paineis: st.res, dicas: Object.keys(st.dicas) } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
