// PALCO EXCEL · Encontro 23 · Tabelas e gráficos dinâmicos (motor comum: motor.js)
// Etapas: Giro da Feira (aquecimento, uma rodada só) · A central da feira (10 comandos) · Pista Ninja · Reflexão · Desafio A ROTA DOS FOOD TRUCKS (e23_rota.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Formato escolhido para o aquecimento: UMA tabela dinâmica só, que a turma vai GIRANDO a cada pedido (linhas, colunas, filtro, resumo, % do total,
// datas por mês, atualizar, segmentação e gráfico). Cada pedido fica ✅ quando o PALCO vê aquele giro, e continua ✅ quando a tabela gira de novo.
// Comandos novos: Inserir › Tabela Dinâmica, a lista de campos (Linhas, Colunas, Valores, Filtros), Configurações do Campo de Valor (Soma, Contagem,
// Média), Mostrar Valores Como (% do Total Geral), Agrupar datas por Meses, Campo Calculado, Atualizar (Alt+F5), Segmentação de Dados, Gráfico Dinâmico
// e INFODADOSTABELADINÂMICA.
// Como o PALCO confere: ele acha as tabelas dinâmicas da pasta pela ORIGEM (a Tabela do bloco), lê o que está na tela (rótulos de linha e de coluna,
// e os valores) e compara com a conta certa. Não importa onde a dinâmica foi posta (planilha nova ou existente).
// A física da aula: a tabela dinâmica não é uma fórmula, é uma VISTA dos dados. Você arrasta campos e ela se redobra; quando os dados mudam, Atualizar.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }

// ---------------------------------------------------------------- leitura das tabelas dinâmicas (usada também pela Pista e pelo desafio: PALCO.pivo23)
var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"], MESEN = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function mesDe(s) {
  var m = /^([a-z]{3})[a-z]*\.?$/.exec(s); if (!m) return null;
  var i = MESES.indexOf(m[1]); if (i < 0) i = MESEN.indexOf(m[1]); if (i < 0) return null;
  var cheio = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro", "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  return s.length <= 4 || cheio.indexOf(s.replace(".", "")) >= 0 ? "m" + String(i + 1).padStart(2, "0") : null;
}
function chave(x) { if (typeof x === "number") return String(Math.round(x * 1e6) / 1e6); var s = semAc(x); return mesDe(s) || s; }
function eTotal(s) { return /^(total geral|grand total|total)$/.test(semAc(s)); }
function vazioRot(s) { return /^\(?(vazio|blank|em branco)\)?$/.test(semAc(s)) || semAc(s) === ""; }
// lê UMA tabela dinâmica: rótulos, campos e o mapa rótulo-da-linha → rótulo-da-coluna → valor
async function lePivo(ctx, pt) {
  var o = { pt: pt, nome: pt.name, M: {}, linhas: [], colunas: [], dados: [], filtros: [], fonte: null, aba: "" };
  pt.load("name"); pt.worksheet.load("name");
  pt.rowHierarchies.load("items/name"); pt.columnHierarchies.load("items/name"); pt.dataHierarchies.load("items/name,summarizeBy"); pt.filterHierarchies.load("items/name");
  await ctx.sync();
  o.nome = pt.name; o.aba = pt.worksheet.name;
  o.linhas = pt.rowHierarchies.items.map(function (h) { return h.name; }); o.colunas = pt.columnHierarchies.items.map(function (h) { return h.name; });
  o.dados = pt.dataHierarchies.items.map(function (h) { return { nome: h.name, por: String(h.summarizeBy || "") }; }); o.filtros = pt.filterHierarchies.items.map(function (h) { return h.name; });
  try {
    var full = pt.layout.getRange(), body = pt.layout.getDataBodyRange();
    full.load("values,rowIndex,columnIndex,address"); body.load("values,rowIndex,columnIndex,rowCount,columnCount"); await ctx.sync();
    var F = full.values, r0 = body.rowIndex - full.rowIndex, c0 = body.columnIndex - full.columnIndex;
    o.end = full.address;
    for (var i = 0; i < body.rowCount; i++) {
      var lab = F[r0 + i] ? F[r0 + i][0] : ""; if (eTotal(lab) || vazioRot(lab) && body.values[i].every(function (x) { return x === "" || x == null; })) continue;
      for (var j = 0; j < body.columnCount; j++) {
        var cl = o.colunas.length ? (F[r0 - 1] ? F[r0 - 1][c0 + j] : "") : o.dados.length > 1 ? o.dados[j] && o.dados[j].nome : "_";
        if (o.colunas.length && (eTotal(cl) || vazioRot(cl))) continue;
        var v = body.values[i][j]; if (v === "" || v == null) continue;
        var kl = chave(lab), kc = o.colunas.length ? chave(cl) : o.dados.length > 1 ? semAc(cl) : "_";
        (o.M[kl] = o.M[kl] || {})[kc] = v;
      }
    }
  } catch (e) { o.erro = String(e.message || e); }
  return o;
}
// as dinâmicas da pasta (de uma origem, se pedir): primeiro as origens de todas, depois lê só as que servem, cada uma num lote próprio
function daFonte(fonte, f) { return f == null || new RegExp("(^|[^A-Za-z0-9_])" + fonte + "($|[^A-Za-z0-9_])", "i").test(f); }
async function lePivos(fonte) {
  var L = [];
  await Excel.run(async function (ctx) {
    var PT = ctx.workbook.pivotTables; PT.load("items/name"); await ctx.sync();
    var fs = PT.items.map(function (pt) { try { return pt.getDataSourceString(); } catch (e) { return null; } });
    try { await ctx.sync(); } catch (e) { fs = fs.map(function () { return null; }); }
    for (var i = 0; i < PT.items.length; i++) {
      var f = fs[i] ? String(fs[i].value || "") : null;
      if (fonte && !daFonte(fonte, f)) continue;
      try { var o = await lePivo(ctx, PT.items[i]); o.fonte = f; L.push(o); } catch (e) {}
    }
  });
  return L;
}
async function atualiza(fonte) {
  await Excel.run(async function (ctx) {
    var PT = ctx.workbook.pivotTables; PT.load("items/name"); await ctx.sync();
    var fs = PT.items.map(function (pt) { try { return pt.getDataSourceString(); } catch (e) { return null; } });
    try { await ctx.sync(); } catch (e) { fs = fs.map(function () { return null; }); }
    PT.items.forEach(function (pt, i) { var f = fs[i] ? String(fs[i].value || "") : null; if (!fonte || daFonte(fonte, f)) pt.refresh(); });
    await ctx.sync();
  });
}
// compara o que a dinâmica mostra (M) com a conta certa (E): os mesmos rótulos e os mesmos valores
function bateMapa(M, E, tol) {
  tol = tol == null ? 0.005 : tol;
  // relatório por mês: os dias abertos embaixo de cada mês (e o ano por cima) não contam, só as linhas dos meses
  var kE = Object.keys(E);
  if (kE.length && kE.every(function (x) { return /^m\d\d$/.test(x); }) && Object.keys(M).some(function (x) { return /^m\d\d$/.test(x); })) {
    var M2 = {}; Object.keys(M).forEach(function (x) { if (/^m\d\d$/.test(x)) M2[x] = M[x]; }); M = M2;
  }
  var a = Object.keys(M).sort(), b = Object.keys(E).sort();
  if (a.length !== b.length || a.some(function (x, i) { return x !== b[i]; })) return false;
  return b.every(function (l) { var cE = E[l], cM = M[l] || {};
    return Object.keys(cE).every(function (c) { return typeof cM[c] === "number" && Math.abs(cM[c] - cE[c]) <= tol; }) &&
      Object.keys(cM).every(function (c) { return c in cE || !cM[c]; }); });
}
// a conta certa: agrupa as linhas por uma coluna (e outra nas colunas) e resume
function agrega(rows, jl, jc, fv, como, filtro) {
  var G = {};
  rows.forEach(function (r) { if (filtro && !filtro(r)) return; var l = chave(typeof jl === "function" ? jl(r) : r[jl]), c = jc == null ? "_" : chave(r[jc]); ((G[l] = G[l] || {})[c] = G[l][c] || []).push(r); });
  var E = {}, tot = 0;
  Object.keys(G).forEach(function (l) { Object.keys(G[l]).forEach(function (c) { var L = G[l][c], v = como === "conta" ? L.length : como === "media" ? L.reduce(function (s, r) { return s + fv(r); }, 0) / L.length : como === "max" ? Math.max.apply(null, L.map(fv)) : como === "razao" ? fv(L) : L.reduce(function (s, r) { return s + fv(r); }, 0); (E[l] = E[l] || {})[c] = v; tot += v; }); });
  if (como === "pct") Object.keys(E).forEach(function (l) { Object.keys(E[l]).forEach(function (c) { E[l][c] = E[l][c] / tot; }); });
  return E;
}
function mesSerial(d) { return new Date(Date.UTC(1899, 11, 30) + d * 86400000).getUTCMonth(); }
var PIVO = { daFonte: daFonte, lePivos: lePivos, lePivo: lePivo, atualiza: atualiza, bateMapa: bateMapa, agrega: agrega, chave: chave, mesSerial: mesSerial, semAc: semAc };
PALCO.pivo23 = PIVO;

// ---------------------------------------------------------------- os dados da feira (as mesmas colunas no aquecimento, nos comandos e no desafio)
var CAB = ["DATA", "BARRACA", "CIDADE", "CATEGORIA", "PAGAMENTO", "QTD", "VALOR", "CUSTO"];
function dt(d, m) { return Math.round((Date.UTC(2026, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
var VEN = [[dt(9, 1), "Brasa do Zé", "Suzano", "Salgado", "PIX", 12, 336, 150], [dt(9, 1), "Tapioca da Lia", "Suzano", "Doce", "Cartão", 8, 160, 60], [dt(10, 1), "Pastel 10", "Mogi", "Salgado", "Dinheiro", 20, 200, 90],
  [dt(10, 1), "Açaí Sol", "Mogi", "Doce", "PIX", 15, 270, 120], [dt(16, 1), "Brasa do Zé", "Poá", "Salgado", "Cartão", 9, 252, 110], [dt(17, 1), "Tapioca da Lia", "Mogi", "Doce", "PIX", 11, 220, 80],
  [dt(6, 2), "Pastel 10", "Suzano", "Salgado", "PIX", 25, 250, 115], [dt(6, 2), "Açaí Sol", "Suzano", "Bebida", "Cartão", 10, 120, 40], [dt(7, 2), "Brasa do Zé", "Mogi", "Salgado", "PIX", 14, 392, 175],
  [dt(14, 2), "Tapioca da Lia", "Poá", "Doce", "Dinheiro", 6, 120, 45], [dt(20, 2), "Açaí Sol", "Poá", "Doce", "PIX", 18, 324, 140], [dt(21, 2), "Pastel 10", "Poá", "Bebida", "Cartão", 12, 96, 30],
  [dt(6, 3), "Brasa do Zé", "Suzano", "Salgado", "Dinheiro", 10, 280, 125], [dt(7, 3), "Tapioca da Lia", "Suzano", "Doce", "PIX", 13, 260, 95], [dt(13, 3), "Pastel 10", "Mogi", "Salgado", "Cartão", 18, 180, 80],
  [dt(14, 3), "Açaí Sol", "Mogi", "Bebida", "Dinheiro", 9, 108, 35]];
var NOVA = [dt(4, 4), "Brasa do Zé", "Mogi", "Salgado", "PIX", 15, 420, 190];
function V(r) { return r[6]; }

// ======================================================================= AQUECIMENTO · GIRO DA FEIRA (uma tabela dinâmica só, girando)
// A Tabela Vendas fica em H4:O20 (16 vendas de jan a mar). A linha NOVA (abril) espera em H23:O23 para o pedido 8.
var TRAVA = {}; // cada pedido, uma vez visto, fica ✅ (a tabela continua girando)
var LIDO = { L: [], quando: 0 }, LENDO = false;
function lerFundo() { if (LENDO) return; LENDO = true; lePivos("Vendas").then(function (L) { LIDO = { L: L, quando: Date.now() }; }).catch(function () {}).then(function () { LENDO = false; }); }
var GRAF = { n: 0 }, LENDO_G = false, GRAF0 = 0; // GRAF0 = gráficos que a pasta já tinha antes do aquecimento
function lerGraficos() {
  if (LENDO_G) return; LENDO_G = true;
  Excel.run(async function (ctx) {
    var S = ctx.workbook.worksheets; S.load("items/name"); await ctx.sync();
    var C = S.items.map(function (w) { var c = w.charts; c.load("items/name"); return c; }), sl = null;
    try { sl = ctx.workbook.slicers; sl.load("items/name,items/caption"); } catch (e) { sl = null; }
    await ctx.sync().catch(function () { sl = null; });
    GRAF = { n: C.reduce(function (s, c) { return s + c.items.length; }, 0), seg: sl ? sl.items.map(function (x) { return semAc(x.caption || x.name); }) : null };
  }).catch(function () {}).then(function () { LENDO_G = false; });
}
function algum(f) { return LIDO.L.some(function (p) { try { return f(p); } catch (e) { return false; } }); }
function tem(lista, nome) { return lista.some(function (x) { return semAc(x).indexOf(semAc(nome)) >= 0; }); }
function trava(id, f) { return function () { if (TRAVA[id]) return true; if (f()) TRAVA[id] = true; return !!TRAVA[id]; }; }
function pv(id, f) { return { fora: "a dinâmica", prep: function () { lerFundo(); lerGraficos(); return null; }, ok: trava(id, f) }; }
var TODAS = VEN.concat([NOVA]);
var AQ = {
  cod: 23, aba: "AQUECIMENTO E23", titulo: "GIRO <span>DA FEIRA</span>", ic: "🎡", t3: 540, t2: 840, linhas: 24,
  regra1: "Os comandos novos da aula, juntos com o professor, numa tabela dinâmica só que a turma vai girando: linhas, colunas, filtro, resumo, % do total, datas por mês, atualizar, segmentação e gráfico. A Tabela Vendas está em H4.",
  dica: "Clique na Tabela Vendas › Inserir › Tabela Dinâmica › Planilha Existente: Q4. Depois é só ARRASTAR os campos na lista da direita. Sumiu a lista? Clique dentro da dinâmica.",
  apoio: "O PALCO acha a sua dinâmica pela origem (a Tabela Vendas), em qualquer aba. Cada pedido, uma vez visto, fica ✅ mesmo quando a tabela gira de novo.",
  monta: async function (ws, ctx) {
    TRAVA = {}; LIDO = { L: [], quando: 0 };
    function g(a) { return ws.getRange(a); }
    var S0 = ctx.workbook.worksheets; S0.load("items/name"); await ctx.sync();
    var C0 = S0.items.map(function (w) { var c = w.charts; c.load("items/name"); return c; }); await ctx.sync();
    GRAF0 = C0.reduce(function (s, c) { return s + c.items.length; }, 0); GRAF = { n: GRAF0, seg: null };
    var t = ctx.workbook.tables.getItemOrNullObject("Vendas"); await ctx.sync(); if (!t.isNullObject) { t.delete(); await ctx.sync(); }
    g("H3").values = [["🚚 VENDAS DA ROTA (Tabela Vendas)"]]; g("H3").format.font.bold = true; g("H3").format.font.color = "#B9770E";
    g("H4:O20").values = [CAB].concat(VEN); g("H5:H20").numberFormat = serie(16, function () { return ["dd/mm/yyyy"]; }); g("N5:O20").numberFormat = serie(16, function () { return ["#,##0.00", "#,##0.00"]; });
    var tb = ws.tables.add(g("H4:O20"), true); tb.name = "Vendas"; tb.style = "TableStyleMedium7";
    g("H22").values = [["➕ VENDA NOVA (pedido 8): copie para a linha 21, logo abaixo da Tabela"]]; g("H22").format.font.bold = true; g("H22").format.font.color = "#922B21";
    g("H23:O23").values = [NOVA]; g("H23").numberFormat = [["dd/mm/yyyy"]]; g("H23:O23").format.fill.color = "#FDEDEC";
    g("Q3").values = [["🎡 A DINÂMICA DA TURMA (Inserir › Tabela Dinâmica › Planilha Existente: Q4)"]]; g("Q3").format.font.bold = true; g("Q3").format.font.color = "#117A65";
    g("H:H").format.columnWidth = 70; g("I:I").format.columnWidth = 92; g("J:L").format.columnWidth = 64; g("M:O").format.columnWidth = 52; g("P:P").format.columnWidth = 14; g("Q:T").format.columnWidth = 90;
    await ctx.sync();
  },
  pedidos: [[
    Q("Clique na Tabela Vendas › Inserir › Tabela Dinâmica › Planilha Existente: Q4 › OK. Aparece a dinâmica vazia e a lista de campos.", ["Inserir", "Tabela Dinâmica", "Planilha Existente: Q4"], pv("p1", function () { return LIDO.L.length > 0; })),
    Q("Arraste BARRACA para LINHAS e VALOR para VALORES: o total vendido por barraca.", ["BARRACA › Linhas", "VALOR › Valores"], pv("p2", function () { return algum(function (p) { return PIVO.bateMapa(p.M, agrega(VEN, 1, null, V)) || PIVO.bateMapa(p.M, agrega(TODAS, 1, null, V)); }); })),
    Q("Arraste CIDADE para COLUNAS: cada barraca em cada cidade.", ["CIDADE › Colunas"], pv("p3", function () { return algum(function (p) { return p.colunas.length && PIVO.bateMapa(p.M, agrega(VEN, 1, 2, V)); }); })),
    Q("Tire CIDADE das colunas e ponha PAGAMENTO em FILTROS. No filtro (em cima da dinâmica), escolha só PIX.", ["CIDADE › fora", "PAGAMENTO › Filtros", "▼ PIX"], pv("p4", function () { return algum(function (p) { return tem(p.filtros, "PAGAMENTO") && PIVO.bateMapa(p.M, agrega(VEN, 1, null, V, null, function (r) { return r[4] === "PIX"; })); }); })),
    Q("Volte o filtro para (Tudo). Em VALORES, Configurações do Campo de Valor › Contagem: quantas vendas cada barraca fez.", ["▼ (Tudo)", "Soma de VALOR", "Configurações do Campo de Valor", "Contagem"], pv("p5", function () { return algum(function (p) { return PIVO.bateMapa(p.M, agrega(VEN, 1, null, V, "conta"), 1e-9); }); })),
    Q("Volte para Soma. Agora Mostrar Valores Como › % do Total Geral: a fatia de cada barraca.", ["Configurações do Campo de Valor", "Soma", "Mostrar Valores Como", "% do Total Geral"], pv("p6", function () { return algum(function (p) { return PIVO.bateMapa(p.M, agrega(VEN, 1, null, V, "pct"), 1e-6); }); })),
    Q("Volte para Sem Cálculo. Troque BARRACA por DATA nas linhas. Se o Excel mostrar dias, clique numa data › Agrupar › Meses: o total de cada mês.", ["Mostrar Valores Como", "Sem Cálculo", "DATA › Linhas", "Agrupar", "Meses"], pv("p7", function () { return algum(function (p) { return PIVO.bateMapa(p.M, agrega(VEN, function (r) { return MESES[mesSerial(r[0])]; }, null, V)); }); })),
    Q("Copie a VENDA NOVA (H23:O23) para a linha 21: a Tabela cresce. Clique na dinâmica › Analisar › Atualizar (Alt+F5). Abril aparece.", ["Ctrl+C", "H21", "Ctrl+V", "Alt+F5"], pv("p8", function () { return algum(function (p) { return PIVO.bateMapa(p.M, agrega(TODAS, function (r) { return MESES[mesSerial(r[0])]; }, null, V)); }); })),
    Q("Analisar › Inserir Segmentação de Dados › BARRACA: botões que filtram a dinâmica com um clique.", ["Analisar", "Inserir Segmentação de Dados", "BARRACA"], pv("p9", function () { return GRAF.seg ? GRAF.seg.some(function (s) { return s.indexOf("barraca") >= 0; }) : LIDO.L.length > 0 && TRAVA.p8; })),
    Q("Analisar › Gráfico Dinâmico › Colunas: o gráfico que acompanha a dinâmica (e a segmentação).", ["Analisar", "Gráfico Dinâmico", "Colunas"], pv("p10", function () { return GRAF.n > GRAF0; }))]]
};

// ======================================================================= A CENTRAL DA FEIRA (10 comandos)
// Cada bloco: a Tabela CmdN_<deslocamento> em B4:I16 (12 vendas) e a dinâmica do aluno em K4 (Planilha Existente). O PALCO acha a dinâmica pela origem.
var DC = VEN.slice(0, 8).concat(VEN.slice(12, 16)); // 12 vendas de jan, fev e mar
function nomeT(i, H) { return "Cmd" + (i + 1) + "_" + H.off; }
async function poeTabela(H, ctx, nome, a, rows) {
  var t = ctx.workbook.tables.getItemOrNullObject(nome); await ctx.sync(); if (!t.isNullObject) { t.delete(); await ctx.sync(); }
  var fim = "I" + (4 + rows.length); H.r("B4:" + fim).values = [CAB].concat(rows);
  H.r("B5:B" + (4 + rows.length)).numberFormat = rows.map(function () { return ["dd/mm/yyyy"]; });
  var tb = H.ws.tables.add(H.r("B4:" + fim), true); tb.name = nome; tb.style = "TableStyleLight9"; await ctx.sync();
}
// apaga as dinâmicas (e as segmentações de demonstração) que estão nas linhas do bloco: o clear() do motor não mexe em dinâmica
async function limpaBloco(aba, off, fim) {
  try {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItemOrNullObject(aba); await ctx.sync(); if (ws.isNullObject) return;
      try { var sl = ctx.workbook.slicers; sl.load("items/name"); await ctx.sync(); sl.items.forEach(function (s) { if (/^palco/i.test(s.name)) s.delete(); }); await ctx.sync(); } catch (e) {}
      var PT = ws.pivotTables; PT.load("items/name"); await ctx.sync();
      var Rg = PT.items.map(function (p) { var r = p.layout.getRange(); r.load("rowIndex,rowCount"); return r; });
      try { await ctx.sync(); } catch (e) { return; }
      PT.items.forEach(function (p, i) { var r = Rg[i]; if (r.rowIndex + 1 >= off + 3 && r.rowIndex + 1 <= off + fim + 8) p.delete(); });
      await ctx.sync();
    });
  } catch (e) {}
}
async function dinamica(H, ctx, i, destino, linhas, valores, cols) { // a dinâmica que o PALCO monta (demonstração e comando 10)
  var pt = H.ws.pivotTables.add("palco" + (i + 1) + "_" + H.off, nomeT(i, H), H.r(destino));
  (linhas || []).forEach(function (n) { pt.rowHierarchies.add(pt.hierarchies.getItem(n)); });
  (cols || []).forEach(function (n) { pt.columnHierarchies.add(pt.hierarchies.getItem(n)); });
  var D = (valores || []).map(function (n) { return pt.dataHierarchies.add(pt.hierarchies.getItem(n)); });
  await ctx.sync(); return { pt: pt, D: D };
}
function confPivo(i, E, tol, extra) {
  return async function (H, ctx) {
    var L = await lePivos(nomeT(i, H));
    for (var k = 0; k < L.length; k++) if (PIVO.bateMapa(L[k].M, E, tol) && (!extra || (await extra(L[k], H, ctx)))) return true;
    return false;
  };
}
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 3000 }; }
var E1 = agrega(DC, 1, null, V), E2 = agrega(DC, 1, 4, function (r) { return r[5]; }), E3 = agrega(DC, 3, null, V, null, function (r) { return r[2] === "Suzano"; }),
  E4 = agrega(DC, 1, null, V, "media"), E5 = agrega(DC, 2, null, V, "pct"), E6 = agrega(DC, function (r) { return MESES[mesSerial(r[0])]; }, null, V),
  E7 = agrega(DC, 1, null, function (r) { return r[6] - r[7]; }), E8 = agrega(DC, 1, null, V, null, function (r) { return r[3] === "Doce"; }), E9 = agrega(DC, 2, null, V);
var INFO = "Pastel 10", INFOV = DC.filter(function (r) { return r[1] === INFO; }).reduce(function (s, r) { return s + r[6]; }, 0);
function bloco(i, t, keys, passos, tarefa, conf, demo, extra) {
  return Object.assign({ fim: 18, t: t, keys: keys, passos: passos, tarefa: tarefa, cabPropria: true, foco: "B5",
    prepara: function (off) { return limpaBloco(CMD.aba, off, 18); },
    monta: async function (H, ctx) { await poeTabela(H, ctx, nomeT(i, H), "B4", DC); var k = H.r("K3"); k.values = [["🎡 sua dinâmica aqui: Planilha Existente › K4"]]; k.format.font.color = "#B5651D"; k.format.font.bold = true; if (extra && extra.monta) await extra.monta(H, ctx); },
    confere: conf, demo: demo }, extra && extra.campos || {});
}
var MAGICAS = [
  bloco(0, "INSERIR A TABELA DINÂMICA", ["Inserir", "Tabela Dinâmica", "Planilha Existente: K4", "BARRACA › Linhas", "VALOR › Valores"],
    ["Clique em qualquer célula da Tabela › Inserir › Tabela Dinâmica. A origem já vem com o NOME da Tabela: é isso que deixa a dinâmica crescer com os dados.",
      "Escolha Planilha Existente e clique em K4. Na lista de campos, arraste BARRACA para LINHAS e VALOR para VALORES.",
      "Pronto: o total de cada barraca, sem nenhuma fórmula. Se os dados mudarem, clique na dinâmica e Atualizar (Alt+F5)."],
    "Crie a tabela dinâmica da Tabela do bloco em K4 (Planilha Existente) com BARRACA nas LINHAS e a SOMA de VALOR nos VALORES.", confPivo(0, E1),
    [passo(["Inserir", "Tabela Dinâmica", "K4"], "A dinâmica vazia nasce em K4, ligada à Tabela do bloco.", async function (H, ctx) { var pt = H.ws.pivotTables.add("palco1_" + H.off, nomeT(0, H), H.r("K4")); await ctx.sync(); }, 3000),
      passo(["BARRACA › Linhas", "VALOR › Valores"], "Arrastei BARRACA para as linhas e VALOR para os valores: o total de cada barraca.", async function (H, ctx) {
        var pt = H.ws.pivotTables.getItem("palco1_" + H.off); pt.rowHierarchies.add(pt.hierarchies.getItem("BARRACA")); pt.dataHierarchies.add(pt.hierarchies.getItem("VALOR")); }, 3400)]),
  bloco(1, "COLUNAS: UMA TABELA DE DUPLA ENTRADA", ["BARRACA › Linhas", "PAGAMENTO › Colunas", "QTD › Valores"],
    ["Um campo em COLUNAS abre a dinâmica em grade: cada barraca (linha) cruzada com cada forma de pagamento (coluna).",
      "BARRACA em Linhas, PAGAMENTO em Colunas, QTD em Valores. A célula do cruzamento é a quantidade vendida daquela barraca naquele pagamento.",
      "Errou o lugar? Arraste o campo de volta na lista. Girar a tabela é só trocar o campo de área: é por isso que se chama DINÂMICA."],
    "Em K4: BARRACA nas LINHAS, PAGAMENTO nas COLUNAS e a soma de QTD nos VALORES.", confPivo(1, E2, 1e-9),
    [passo(["BARRACA › Linhas", "PAGAMENTO › Colunas", "QTD › Valores"], "Cada barraca em cada forma de pagamento. Célula vazia = não houve venda.", async function (H, ctx) { await dinamica(H, ctx, 1, "K4", ["BARRACA"], ["QTD"], ["PAGAMENTO"]); }, 3600)]),
  bloco(2, "FILTROS: SÓ UMA CIDADE", ["CIDADE › Filtros", "▼ Suzano", "CATEGORIA › Linhas", "VALOR › Valores"],
    ["O campo em FILTROS fica EM CIMA da dinâmica, com uma setinha: ele filtra a tabela inteira sem aparecer nas linhas.",
      "CIDADE em Filtros, CATEGORIA em Linhas, VALOR em Valores. Na setinha do filtro, escolha Suzano.",
      "Para escolher várias cidades, marque Selecionar Vários Itens. Para voltar, (Tudo)."],
    "Em K4 (o filtro fica em K4 e a tabela começa em K6): CIDADE em FILTROS só com Suzano, CATEGORIA nas LINHAS e a soma de VALOR.", confPivo(2, E3),
    [passo(["CIDADE › Filtros", "CATEGORIA › Linhas", "VALOR › Valores"], "O filtro CIDADE fica em cima. Com (Tudo), a dinâmica soma todas as cidades.", async function (H, ctx) { var x = await dinamica(H, ctx, 2, "K6", ["CATEGORIA"], ["VALOR"]); x.pt.filterHierarchies.add(x.pt.hierarchies.getItem("CIDADE")); }, 3400),
      passo(["▼", "Suzano", "OK"], "Escolhendo Suzano, só as vendas de Suzano entram na conta.", async function (H, ctx) { try { var pt = H.ws.pivotTables.getItem("palco3_" + H.off); pt.filterHierarchies.getItem("CIDADE").fields.getItem("CIDADE").applyFilter({ manualFilter: { selectedItems: ["Suzano"] } }); await ctx.sync(); } catch (e) {} }, 3200)]),
  bloco(3, "RESUMIR POR: MÉDIA", ["Soma de VALOR", "Configurações do Campo de Valor", "Média"],
    ["Todo campo em VALORES tem um resumo: Soma (o padrão para números), Contagem, Média, Máx, Mín…",
      "Clique em Soma de VALOR na área Valores › Configurações do Campo de Valor › Média. O título vira Média de VALOR.",
      "No mesmo quadro, o botão Formato do Número deixa a coluna com R$ e casas decimais, e o formato fica mesmo quando a dinâmica é atualizada."],
    "Em K4: BARRACA nas LINHAS e a MÉDIA de VALOR (o ticket médio de cada barraca).", confPivo(3, E4),
    [passo(["BARRACA › Linhas", "VALOR › Valores"], "Com a Soma: o total de cada barraca.", async function (H, ctx) { await dinamica(H, ctx, 3, "K4", ["BARRACA"], ["VALOR"]); }, 2800),
      passo(["Configurações do Campo de Valor", "Média"], "Resumido por Média: o ticket médio de cada barraca.", async function (H, ctx) { var pt = H.ws.pivotTables.getItem("palco4_" + H.off), d = pt.dataHierarchies; d.load("items"); await ctx.sync(); if (d.items[0]) d.items[0].summarizeBy = Excel.AggregationFunction.average; }, 3400)]),
  bloco(4, "MOSTRAR VALORES COMO: % DO TOTAL", ["Mostrar Valores Como", "% do Total Geral"],
    ["Mostrar Valores Como troca o número pela sua PARTE no total: % do Total Geral, % da Coluna, % da Linha, Diferença de…",
      "CIDADE em Linhas e VALOR em Valores. Clique com o botão direito num valor › Mostrar Valores Como › % do Total Geral.",
      "O Total Geral vira 100%: cada cidade mostra a sua fatia das vendas."],
    "Em K4: CIDADE nas LINHAS e VALOR mostrado como % do Total Geral.", confPivo(4, E5, 1e-6),
    [passo(["CIDADE › Linhas", "VALOR › Valores"], "O total de cada cidade, em reais.", async function (H, ctx) { await dinamica(H, ctx, 4, "K4", ["CIDADE"], ["VALOR"]); }, 2800),
      passo(["Mostrar Valores Como", "% do Total Geral"], "Agora em fatias: as três cidades somam 100%.", async function (H, ctx) { var pt = H.ws.pivotTables.getItem("palco5_" + H.off), d = pt.dataHierarchies; d.load("items"); await ctx.sync(); if (d.items[0]) d.items[0].showAs = { calculation: Excel.ShowAsCalculation.percentOfGrandTotal }; }, 3400)]),
  bloco(5, "AGRUPAR DATAS POR MÊS", ["DATA › Linhas", "botão direito › Agrupar", "Meses"],
    ["Datas nas linhas viram uma linha por DIA. Para ver por mês, agrupe: botão direito numa data › Agrupar › Meses.",
      "O Excel 365 costuma agrupar sozinho quando você arrasta a DATA (aparece o campo Meses). Se aparecerem dias, agrupe à mão.",
      "Dá para agrupar por Anos, Trimestres e Meses ao mesmo tempo. Números também agrupam (de 10 em 10, por exemplo)."],
    "Em K4: DATA nas LINHAS agrupada por MESES e a soma de VALOR (o total de jan, fev e mar).", confPivo(5, E6),
    [passo(["DATA › Linhas", "VALOR › Valores"], "DATA nas linhas e VALOR nos valores. Se vier por dia, botão direito › Agrupar › Meses.", async function (H, ctx) { await dinamica(H, ctx, 5, "K4", ["DATA"], ["VALOR"]); }, 3600)]),
  bloco(6, "CAMPO CALCULADO: O LUCRO", ["Analisar", "Campos, Itens e Conjuntos", "Campo Calculado", "LUCRO = VALOR - CUSTO"],
    ["Campo Calculado cria um campo NOVO dentro da dinâmica, feito com os outros campos. A Tabela de origem não muda.",
      "Clique na dinâmica › Analisar › Campos, Itens e Conjuntos › Campo Calculado. Nome: LUCRO. Fórmula: =VALOR-CUSTO (dê duplo clique nos campos da lista).",
      "O campo calculado faz a conta com as SOMAS: lucro da barraca = soma dos valores − soma dos custos."],
    "Em K4: BARRACA nas LINHAS e o campo calculado LUCRO (= VALOR − CUSTO) nos VALORES.", confPivo(6, E7),
    [passo(["BARRACA › Linhas"], "A dinâmica com as barracas. O campo LUCRO ainda não existe: ele nasce em Analisar › Campos, Itens e Conjuntos.", async function (H, ctx) { await dinamica(H, ctx, 6, "K4", ["BARRACA"], []); }, 3200),
      passo(["Campo Calculado", "Nome: LUCRO", "=VALOR-CUSTO"], "Com o LUCRO criado e posto em Valores, cada barraca mostra quanto sobrou. (O PALCO não cria campo calculado: faça você.)", async function (H) { H.r("K3").select(); }, 3200)]),
  bloco(7, "SEGMENTAÇÃO DE DADOS", ["Analisar", "Inserir Segmentação de Dados", "CATEGORIA", "clique: Doce"],
    ["Segmentação de Dados é um painel de botões que filtra a dinâmica com um clique. Fica bonito em painel e qualquer pessoa entende.",
      "Clique na dinâmica › Analisar › Inserir Segmentação de Dados › marque CATEGORIA › OK. Clique em Doce.",
      "Ctrl + clique escolhe vários botões; o funil com X no canto limpa o filtro. Uma segmentação pode filtrar várias dinâmicas (Conexões de Relatório)."],
    "Em K4: BARRACA nas LINHAS e a soma de VALOR. Insira uma Segmentação de CATEGORIA e deixe só Doce marcado.", confPivo(7, E8, null, async function (p, H, ctx) { try { var sl = ctx.workbook.slicers; sl.load("items/name,items/caption"); await ctx.sync(); return sl.items.some(function (s) { return /categoria/i.test(semAc(s.caption || s.name)); }); } catch (e) { return true; } }),
    [passo(["BARRACA › Linhas", "VALOR › Valores"], "A dinâmica com todas as categorias.", async function (H, ctx) { await dinamica(H, ctx, 7, "K4", ["BARRACA"], ["VALOR"]); }, 2800),
      passo(["Inserir Segmentação de Dados", "CATEGORIA"], "A segmentação de CATEGORIA aparece como um painel de botões ao lado.", async function (H, ctx) { try { var pt = H.ws.pivotTables.getItem("palco8_" + H.off), s = ctx.workbook.slicers.add(pt, "CATEGORIA", H.ws); s.name = "palcoSeg" + H.off; s.left = 620; await ctx.sync(); } catch (e) {} }, 3400)]),
  bloco(8, "GRÁFICO DINÂMICO", ["Analisar", "Gráfico Dinâmico", "Colunas Agrupadas"],
    ["Gráfico Dinâmico é o gráfico ligado à dinâmica: girou a tabela ou filtrou, o gráfico acompanha. Ele tem os botões de campo dentro dele.",
      "Clique na dinâmica (CIDADE em Linhas, VALOR em Valores) › Analisar › Gráfico Dinâmico › Colunas Agrupadas › OK.",
      "Atualizou os dados? Alt+F5 na dinâmica e o gráfico muda junto. Os botões de campo podem ser escondidos em Analisar › Botões de Campo."],
    "Em K4: CIDADE nas LINHAS e a soma de VALOR. Depois crie um Gráfico Dinâmico de colunas dessa dinâmica.",
    confPivo(8, E9, null, async function (p, H, ctx) { var g = await U().graficoNovo(H.ws, ctx, H.antesGraf); if (g) return true; var w = ctx.workbook.worksheets.getItem(p.aba), c = w.charts; c.load("items/name"); await ctx.sync(); return c.items.length > 0; }),
    [passo(["CIDADE › Linhas", "VALOR › Valores"], "A dinâmica por cidade.", async function (H, ctx) { await dinamica(H, ctx, 8, "K4", ["CIDADE"], ["VALOR"]); }, 2800),
      passo(["Gráfico Dinâmico", "Colunas"], "O gráfico nasce ligado à dinâmica: uma coluna por cidade.", async function (H, ctx) { var pt = H.ws.pivotTables.getItem("palco9_" + H.off), r = pt.layout.getRange(); var g = H.ws.charts.add(Excel.ChartType.columnClustered, r, Excel.ChartSeriesBy.columns); g.setPosition(H.r("N4"), H.r("S16")); }, 3400)],
    { campos: { graf: true, limpaGraf: true } }),
  bloco(9, "INFODADOSTABELADINÂMICA", ["=INFODADOSTABELADINÂMICA(", "\"VALOR\";$K$4;", "\"BARRACA\";E19)"],
    ["INFODADOSTABELADINÂMICA busca UM número dentro da dinâmica pelo nome dos campos, e não pelo endereço. Se a dinâmica girar, a fórmula continua certa.",
      "Atalho: digite = e clique numa célula de valor da dinâmica. O Excel escreve a fórmula sozinho: =INFODADOSTABELADINÂMICA(\"VALOR\";$K$4;\"BARRACA\";\"Pastel 10\").",
      "Troque o texto fixo \"Pastel 10\" por uma célula (E19): aí a mesma fórmula busca qualquer barraca."],
    "A dinâmica de K4 é do PALCO (BARRACA × soma de VALOR). Em F19, o total vendido pela barraca escrita em E19, com INFODADOSTABELADINÂMICA.",
    async function (H, ctx) { var c = H.r("F19"); c.load("formulas,values"); await ctx.sync(); var u = U(), f = String(c.formulas[0][0]); return u.eF(f) && u.temFn(f, "GETPIVOTDATA") && typeof c.values[0][0] === "number" && Math.abs(c.values[0][0] - INFOV) < 0.005 && /E19|E\$19|\$E\$19|\$E19/.test(u.desloca(u.norm(f), -H.off)); },
    [passo(["=INFODADOSTABELADINÂMICA(", "\"VALOR\";$K$4;", "\"BARRACA\";E19)"], "Em F19: a fórmula acha o total do Pastel 10 pelo NOME, olhando a dinâmica.", async function (H) { H.r("F19").formulas = [[U().desloca("=GETPIVOTDATA(\"VALOR\",$K$4,\"BARRACA\",E19)", H.off)]]; H.r("F19").select(); }, 3400)],
    { monta: async function (H, ctx) { await dinamica(H, ctx, 9, "K4", ["BARRACA"], ["VALOR"]); H.r("E18:F18").values = [["BARRACA", "TOTAL"]]; H.r("E18:F18").format.font.bold = true; H.r("E19").values = [[INFO]]; H.r("E19").format.fill.color = "#EAF2F8"; H.r("K3").values = [["📌 dinâmica do PALCO (não mexa)"]]; },
      campos: { fim: 20, alvo: "F19", foco: "F19" } })
];
var CMD = { cod: 23, aba: "COMANDO E23", titulo: "A CENTRAL <span>DA FEIRA</span>", resumo: "A CENTRAL DA FEIRA · seu resumo de Tabela Dinâmica (linhas, colunas, filtros e valores), resumir por, mostrar como, agrupar datas, campo calculado, segmentação, gráfico dinâmico e INFODADOSTABELADINÂMICA", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Qual a diferença entre resumir os dados com SOMASE e com uma tabela dinâmica? Quando você usaria cada um?",
  "Por que a dinâmica deve nascer de uma TABELA (e não de um intervalo como H4:O20)? O que acontece quando chega uma venda nova?",
  "Na Pista Ninja, que giro da tabela foi mais difícil: filtro, % do total, agrupar datas ou campo calculado? O que você fez?",
  "Que relatório do seu trabalho (ou de um trabalho que você imagina) viraria uma tabela dinâmica com segmentação e gráfico?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>23</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e23 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, VEN: VEN, NOVA: NOVA, DC: DC, PIVO: PIVO, PERG: PERG, E: { E1: E1, E2: E2, E3: E3, E4: E4, E5: E5, E6: E6, E7: E7, E8: E8, E9: E9 }, INFOV: INFOV, setLido: function (L, g) { LIDO = { L: L }; GRAF = g || GRAF; }, TRAVA: function () { return TRAVA; }, zera: function () { TRAVA = {}; } };

PALCO.modulos[23] = {
  etapas: [
    { id: "aquec1", ic: "🎡", t: "Aquecimento · Giro da Feira", d: "10 giros numa tabela dinâmica só, feitos junto com o professor e com as teclas à vista: inserir, linhas e valores, colunas, filtro, contagem, % do total, datas por mês, atualizar, segmentação e gráfico dinâmico", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🎪", t: "A central da feira", d: "10 comandos: inserir a tabela dinâmica, colunas, filtros, resumir por média, % do total, agrupar datas por mês, campo calculado, segmentação de dados, gráfico dinâmico e INFODADOSTABELADINÂMICA", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Tabelas dinâmicas", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e23_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚚", t: "Desafio: A ROTA DOS FOOD TRUCKS", d: "7 fases + segredo · você monta UMA tabela dinâmica por relatório da Rota dos Food Trucks, e o PALCO despeja as vendas de cada noite na Tabela e atualiza: barracas, cidades, formas de pagamento e meses novos aparecem. Dinâmica presa a um intervalo, resumo errado ou filtro que deixa entrar o pagamento novo fazem o relatório mentir", min: 70, abrir: extra("e23_rota.js", "A ROTA <span>DOS FOOD TRUCKS</span>") }]
};
