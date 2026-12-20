// PALCO EXCEL · Encontro 21 · Power Query: importar, tratar e atualizar (motor comum: motor.js)
// Etapas: Consulta Relâmpago (aquecimento, uma rodada só) · A cozinha de dados (10 comandos) · Pista Ninja · Reflexão · Desafio O MALOTE DAS LOJAS (e21_malote.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Formato escolhido para o aquecimento: UMA consulta só, que ganha um passo a cada pedido (é assim que o Power Query trabalha: as Etapas Aplicadas).
// Cada pedido fica ✅ quando o resultado carregado na planilha mostra aquele passo, e continua ✅ quando vierem os passos seguintes.
// Comandos novos: Da Tabela/Intervalo, Fechar e Carregar, Atualizar Tudo (Ctrl+Alt+F5), Remover Colunas (e Remover Outras Colunas), Tipo de Dados,
// Aparar e Colocar Cada Palavra em Maiúscula, Filtrar linhas, Remover Duplicatas, Dividir Coluna por Delimitador, Coluna Personalizada, Agrupar Por e Mesclar Consultas.
// O PALCO não mexe no Power Query (o Office.js não cria consultas): ele monta a TABELA de origem, mostra a prévia do resultado e confere a tabela que a
// consulta do aluno CARREGOU na planilha (qualquer tabela que não seja do PALCO). A conferência ignora os nomes das colunas e a ordem das linhas.
// A física da aula: a consulta é uma RECEITA. Você grava os passos uma vez; quando os dados mudam, Atualizar Tudo refaz a receita sozinho.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function cl(T, j) { return T.map(function (l) { return l[j]; }); }
function serial(d, m, a) { return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
function dataTxt(t) { var p = String(t).split("/"); return serial(+p[0], +p[1], +p[2]); }
function num(t) { return +String(t).replace(/\./g, "").replace(",", "."); }
function proper(s) { return String(s).toLowerCase().replace(/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])([a-zà-öø-ÿ])/g, function (m, p, c) { return p + c.toUpperCase(); }); }
function apara(s) { return String(s).trim(); }
function chave(l) { return l.map(function (x) { return typeof x === "number" ? String(Math.round(x * 1e6) / 1e6) : String(x); }).join("\u0001"); }
function multiset(V) { return V.map(chave).sort(); }
function mesmaTabela(V, E) { if (!V || V.length !== E.length || !V.length || V[0].length !== E[0].length) return false; var a = multiset(V), b = multiset(E); return a.every(function (x, i) { return x === b[i]; }); }
function distintas(T) { var o = [], vistos = {}; T.forEach(function (l) { var k = chave(l); if (!vistos[k]) { vistos[k] = 1; o.push(l); } }); return o; }
function agrupa(T, jk, jv) { var o = [], ix = {}; T.forEach(function (l) { var k = l[jk]; if (!(k in ix)) { ix[k] = o.length; o.push([k, 0]); } o[ix[k]][1] += l[jv]; }); return o; }
// tabelas do PALCO (as de origem): todo o resto é resultado de consulta do aluno
var DO_PALCO = /^(Feira|Origem\d+|Precos\d+|Pista\d+|Apoio\d+|Malote\d+)$/i;
async function tabelasAluno(ctx) {
  var T = ctx.workbook.tables; T.load("items/name"); await ctx.sync();
  var L = T.items.filter(function (t) { return !DO_PALCO.test(t.name); }).map(function (t) { var b = t.getDataBodyRange(); b.load("values"); return { nome: t.name, b: b }; });
  await ctx.sync();
  return L.map(function (x) { return { nome: x.nome, V: x.b.values }; });
}
// cria (ou recria) a tabela de origem do PALCO no bloco; colunas de texto que parecem número/data vão como TEXTO (formato @)
async function poeOrigem(H, ctx, a, nome, cab, rows, txtCols) {
  var ws = H.ws, ex = ctx.workbook.tables.getItemOrNullObject(nome); await ctx.sync();
  if (!ex.isNullObject) { ex.delete(); await ctx.sync(); }
  var c0 = a.charCodeAt(0) - 65, r0 = +a.slice(1), c1 = String.fromCharCode(65 + c0 + cab.length - 1), rng = a + ":" + c1 + (r0 + rows.length);
  (txtCols || []).forEach(function (j) { var L = String.fromCharCode(65 + c0 + j); H.r(L + (r0 + 1) + ":" + L + (r0 + rows.length)).numberFormat = serie(rows.length, function () { return ["@"]; }); });
  H.r(rng).values = [cab].concat(rows);
  var t = ws.tables.add(H.r(rng), true); t.name = nome; t.style = "TableStyleMedium2";
  await ctx.sync();
}
async function apagaTab(nome) { try { await Excel.run(async function (ctx) { var t = ctx.workbook.tables.getItemOrNullObject(nome); await ctx.sync(); if (!t.isNullObject) { t.delete(); await ctx.sync(); } }); } catch (e) {} }

// ======================================================================= AQUECIMENTO · CONSULTA RELÂMPAGO (uma consulta só, que ganha um passo por pedido)
// A tabela Feira (H4:M14) tem tudo o que dá trabalho: texto com espaço e maiúscula bagunçada, preço e data como TEXTO, uma linha repetida, um QTD zero e a coluna OBS.
var FEIRA = [["05/12/2026", "  banca do zé - suzano ", "Tomate", 4, "3,50", "conferir"], ["05/12/2026", "BANCA DA LIA - mogi", "Alface", 10, "2,00", ""],
  ["06/12/2026", "banca do zé - suzano", "Batata", 0, "4,20", "faltou"], ["06/12/2026", "  Banca Sol - poá", "Cenoura", 6, "3,10", ""],
  ["05/12/2026", "BANCA DA LIA - mogi", "Alface", 10, "2,00", ""], ["07/12/2026", "banca sol - poá ", "Tomate", 3, "3,60", "promo"],
  ["07/12/2026", "banca do zé - suzano", "Cebola", 8, "2,80", ""], ["08/12/2026", "BANCA DA LIA - mogi", "Batata", 5, "4,00", ""],
  ["08/12/2026", "banca sol - poá", "Alface", 7, "2,10", ""], ["08/12/2026", "banca do zé - suzano", "Tomate", 2, "3,50", ""]];
var CABF = ["DATA", "BANCA", "PRODUTO", "QTD", "PREÇO", "OBS"];
var PRECOS = FEIRA.map(function (l) { return num(l[4]); }), DATAS = FEIRA.map(function (l) { return dataTxt(l[0]); }), QTDS = FEIRA.map(function (l) { return l[3]; });
var BANCAP = FEIRA.map(function (l) { return proper(apara(l[1])); }), BANCA1 = BANCAP.map(function (b) { return b.split(" - ")[0]; }), CIDADE = BANCAP.map(function (b) { return b.split(" - ")[1]; });
var TOTAIS = FEIRA.map(function (l) { return l[3] * num(l[4]); });
var VALIDAS = distintas(FEIRA).filter(function (l) { return l[3] > 0; });
var GRUPO = agrupa(VALIDAS.map(function (l) { return [proper(apara(l[1])).split(" - ")[0], l[3] * num(l[4])]; }), 0, 1);
var GRUPO2 = agrupa(VALIDAS.map(function (l) { return [proper(apara(l[1])), l[3] * num(l[4])]; }), 0, 1);
// colunas de uma tabela do aluno
function colunas(V) { return V.length ? V[0].map(function (x, j) { return V.map(function (l) { return l[j]; }); }) : []; }
function todasEm(c, conj, nMin) { return c.length >= (nMin || 1) && c.every(function (x) { return conj.some(function (y) { return typeof y === "number" ? typeof x === "number" && Math.abs(x - y) < 1e-6 : x === y; }); }); }
var CACHE = { L: [] }; // tabelas carregadas pelo aluno, relidas a cada 0,8 s enquanto o aquecimento está aberto
function vigiaTabelas() { PALCO.vigia(async function () { await Excel.run(async function (ctx) { CACHE.L = await tabelasAluno(ctx); }); }, 800); }
var FEITO = {}, PRODS = ["Tomate", "Alface", "Batata", "Cenoura", "Cebola"];
function daFeira(V) { return colunas(V).some(function (c) { return todasEm(c, PRODS, 5); }); } // só vale tabela que veio da Feira (não as de outros encontros)
function linhasCom(V, a, b) { return V.filter(function (l) { return l.indexOf(a) >= 0 && l.indexOf(b) >= 0; }).length; }
function pa(i, teste) { // pedido "grudento": quando o passo apareceu uma vez, fica ✅ mesmo depois dos passos seguintes
  return { fora: "tabela carregada",
    ok: function () { if (FEITO[i]) return true; var L = CACHE.L || []; if (L.some(function (x) { return x.V && x.V.length && (i === 9 || daFeira(x.V)) && teste(x.V); })) FEITO[i] = true; return !!FEITO[i]; } };
}
var AQ = {
  cod: 21, aba: "AQUECIMENTO E21", titulo: "CONSULTA <span>RELÂMPAGO</span>", ic: "🍳", t3: 600, t2: 900, linhas: 20,
  regra1: "Os comandos novos da aula, juntos com o professor, numa consulta só que ganha um passo por pedido: importar e carregar, remover coluna, tipos, aparar e maiúsculas, dividir, filtrar, tirar repetidos, coluna nova e agrupar. A tabela Feira está em H4.",
  dica: "Clique na tabela Feira › Dados › Da Tabela/Intervalo. A cada passo: Página Inicial › Fechar e Carregar. Para voltar à consulta: Dados › Consultas e Conexões › clique duas vezes nela.",
  apoio: "O PALCO olha a tabela que a sua consulta carregou na planilha. Cada passo fica ✅ quando aparece no resultado.",
  monta: async function (ws, ctx) {
    function g(a) { return ws.getRange(a); }
    g("H3").values = [["🥕 A TABELA FEIRA (o que chegou das bancas)"]]; g("H3").format.font.bold = true; g("H3").format.font.color = "#4F6228";
    var ex = ctx.workbook.tables.getItemOrNullObject("Feira"); await ctx.sync(); if (!ex.isNullObject) { ex.delete(); await ctx.sync(); }
    g("H5:H14").numberFormat = serie(10, function () { return ["@"]; }); g("L5:L14").numberFormat = serie(10, function () { return ["@"]; });
    g("H4:M14").values = [CABF].concat(FEIRA);
    var t = ws.tables.add(g("H4:M14"), true); t.name = "Feira"; t.style = "TableStyleMedium7";
    g("H:H").format.columnWidth = 70; g("I:I").format.columnWidth = 150; g("J:J").format.columnWidth = 64; g("K:L").format.columnWidth = 46; g("M:M").format.columnWidth = 60;
    Object.keys(FEITO).forEach(function (k) { delete FEITO[k]; }); CACHE.L = [];
    await ctx.sync();
    vigiaTabelas();
  },
  pedidos: [[
    Q("Clique na tabela Feira › Dados › Da Tabela/Intervalo › no editor: Fechar e Carregar. A tabela volta numa aba nova.", ["Dados", "Da Tabela/Intervalo", "·", "Fechar e Carregar"], pa(0, function (V) { return V.length >= 9 && V[0].length >= 5; })),
    Q("Volte à consulta (Consultas e Conexões › duplo clique) e remova a coluna OBS (clique no título › Delete). Fechar e Carregar.", ["clique em OBS", "Delete", "·", "Fechar e Carregar"], pa(1, function (V) { return V[0].length === 5 && colunas(V).some(function (c) { return todasEm(c, QTDS, 5); }); })),
    Q("PREÇO veio como texto (\"3,50\"). Ícone ABC do título › Número Decimal. Fechar e Carregar.", ["ícone ABC de PREÇO", "Número Decimal"], pa(2, function (V) { return colunas(V).some(function (c) { return c.some(function (x) { return x !== 0 && typeof x === "number" && x % 1; }) && todasEm(c, PRECOS, 5); }); })),
    Q("DATA também é texto. Ícone ABC de DATA › Data. Fechar e Carregar.", ["ícone ABC de DATA", "Data"], pa(3, function (V) { return colunas(V).some(function (c) { return todasEm(c, DATAS, 5); }); })),
    Q("BANCA tem espaço sobrando e maiúscula bagunçada: Transformar › Formatar › Aparar e depois Colocar Cada Palavra Em Maiúscula.", ["Transformar", "Formatar", "Aparar", "·", "Colocar Cada Palavra Em Maiúscula"],
      pa(4, function (V) { return colunas(V).some(function (c) { return todasEm(c, BANCAP, 5) || (todasEm(c, BANCA1, 5) && c.some(function (x) { return x !== x.toUpperCase(); })); }); })),
    Q("Separe BANCA e CIDADE: Página Inicial › Dividir Coluna › Por Delimitador, com \" - \" (espaço, traço, espaço).", ["Dividir Coluna", "Por Delimitador", "\" - \""],
      pa(5, function (V) { var C = colunas(V), lim = function (c) { return c.map(function (x) { return proper(apara(x)); }); }; return C.some(function (c) { return todasEm(lim(c), BANCA1, 5); }) && C.some(function (c) { return todasEm(lim(c), CIDADE, 5); }); })),
    Q("Tire a linha com QTD 0 (a batata que faltou): seta do título QTD › desmarque o 0.", ["seta de QTD", "desmarque 0", "OK"], pa(6, function (V) { return colunas(V).some(function (c) { return todasEm(c, QTDS, 5) && c.indexOf(0) < 0 && c.length >= 8; }) && V.length <= 9; })),
    Q("A alface da Lia veio repetida: selecione todas as colunas (Ctrl+A) › Remover Linhas › Remover Duplicatas.", ["Ctrl+A", "Remover Linhas", "Remover Duplicatas"],
      pa(7, function (V) { return V.length <= 9 && linhasCom(V, "Alface", 10) === 1 && distintas(V).length === V.length; })),
    Q("Adicionar Coluna › Coluna Personalizada: TOTAL = [QTD]*[PREÇO].", ["Adicionar Coluna", "Coluna Personalizada", "=[QTD]*[PREÇO]"], pa(8, function (V) { return colunas(V).some(function (c) { return todasEm(c, TOTAIS, 5) && c.some(function (x) { return x > 20; }); }); })),
    Q("O total de cada banca: Página Inicial › Agrupar Por › BANCA, Soma de TOTAL.", ["Agrupar Por", "BANCA", "Soma de TOTAL"], pa(9, function (V) { return V[0].length === 2 && (mesmaTabela(V, GRUPO) || mesmaTabela(V, GRUPO2)); }))]]
};
// ======================================================================= A COZINHA DE DADOS (10 comandos)
// Cada comando: o PALCO monta a tabela de origem (OrigemN) no bloco e mostra, na demo, a PRÉVIA do resultado à direita (em cinza).
// A sua vez: Da Tabela/Intervalo, os passos no editor e Fechar e Carregar. O PALCO procura, entre as tabelas carregadas, uma igual ao resultado.
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 3200 }; }
function previa(E, cabE, a) { return async function (H) { var r = H.r(a); var c0 = a.charCodeAt(0) - 65, r0 = +a.slice(1); var fim = String.fromCharCode(65 + c0 + cabE.length - 1) + (r0 + E.length);
  var g = H.r(a + ":" + fim); g.values = [cabE].concat(E); g.format.font.italic = true; g.format.font.color = "#7F7F7F"; g.format.fill.color = "#F2F2F2";
  H.r(a).getOffsetRange(-1, 0).values = [["👀 PRÉVIA: assim a consulta vai carregar"]]; H.r(a).getOffsetRange(-1, 0).format.font.color = "#B5651D"; H.r(a).getOffsetRange(-1, 0).format.font.bold = true; r.select(); }; }
function confPQ(E, extra) { return async function (H, ctx) { var L = await tabelasAluno(ctx); var ok = L.some(function (x) { return mesmaTabela(x.V, E); }); return ok && (!extra || !!(await extra(H, ctx, L))); }; }
function cmd(n, o) { // n = número do comando; o.cab/o.rows = origem; o.txt = colunas que entram como texto; o.E/o.cabE = resultado esperado
  var nome = "Origem" + n, ultima = String.fromCharCode(65 + 1 + o.cab.length - 1);
  return Object.assign({ fim: 5 + Math.max(o.rows.length, (o.E || []).length) + 1, cabPropria: true, foco: "B5", keys: o.keys,
    prepara: async function () { await apagaTab(nome); if (o.extraTab) await apagaTab(o.extraTab.nome); },
    monta: async function (H, ctx) {
      await poeOrigem(H, ctx, "B4", nome, o.cab, o.rows, o.txt);
      if (o.extraTab) await poeOrigem(H, ctx, o.extraTab.a, o.extraTab.nome, o.extraTab.cab, o.extraTab.rows);
      H.r("B3").values = [["📋 Tabela " + nome + (o.extraTab ? " e Tabela " + o.extraTab.nome : "") + " (origem)"]]; H.r("B3").format.font.bold = true; H.r("B3").format.font.color = "#1F618D";
    },
    confere: confPQ(o.E, o.extra),
    demo: o.demo || [passo(o.keys, o.leg, previa(o.E, o.cabE, o.pv || "J4"), 3600)] }, o.mg);
}
var P1 = [[1001, "Ana Souza", "Pão francês", 12], [1002, "Bruno Lima", "Sonho", 4], [1003, "Carla Dias", "Bolo de fubá", 1], [1004, "Diego Reis", "Pão francês", 20],
  [1005, "Ana Souza", "Rosca", 2], [1006, "Elisa Ramos", "Sonho", 6], [1007, "Fábio Nunes", "Broa", 3], [1008, "Gisele Prado", "Pão de queijo", 15]];
var LINHA9 = [1009, "Hugo Alves", "Rosca", 5];
var ETAPA1 = { n: 0 };
var P2 = [[2001, "Centro", "não conferido", "Pão francês", "x", 18.5], [2002, "Vila", "", "Sonho", "rascunho", 9.6], [2003, "Centro", "ok", "Broa", "", 7.2], [2004, "Jardim", "", "Rosca", "x", 12],
  [2005, "Vila", "ver preço", "Bolo de fubá", "", 25], [2006, "Jardim", "", "Pão de queijo", "x", 30.4]];
var P3 = [["01/12/2026", "Pão francês", "18,50"], ["02/12/2026", "Sonho", "9,60"], ["02/12/2026", "Broa", "7,20"], ["03/12/2026", "Rosca", "12,00"], ["04/12/2026", "Bolo de fubá", "25,00"], ["05/12/2026", "Pão de queijo", "30,40"]];
var P4 = [[4001, "  ANA souza"], [4002, "bruno LIMA  "], [4003, "carla dias"], [4004, "  DIEGO REIS "], [4005, "elisa ramos"], [4006, "FÁBIO nunes"]];
var P5 = [[5001, "Centro", "OK", 18.5], [5002, "Vila", "CANCELADO", 9.6], [5003, "Centro", "OK", 7.2], [5004, "Jardim", "OK", 12], [5005, "Vila", "OK", 25], [5006, "Jardim", "CANCELADO", 30.4], [5007, "Centro", "OK", 14]];
var P6 = [[6001, "Centro", 18.5], [6002, "Vila", 9.6], [6001, "Centro", 18.5], [6003, "Jardim", 12], [6004, "Vila", 25], [6002, "Vila", 9.6], [6005, "Centro", 7.2]];
var P7 = [[7001, "Loja Centro - Suzano"], [7002, "Loja Vila - Mogi das Cruzes"], [7003, "Loja Jardim - Poá"], [7004, "Loja Parque - Itaquaquecetuba"], [7005, "Loja Estação - Suzano"]];
var P8 = [[8001, "Pão francês", 12, 0.8], [8002, "Sonho", 4, 6.5], [8003, "Broa", 3, 5], [8004, "Rosca", 2, 9.9], [8005, "Pão de queijo", 15, 1.2]];
var P9 = [[9001, "Centro", 18.5], [9002, "Vila", 9.6], [9003, "Centro", 7.2], [9004, "Jardim", 12], [9005, "Vila", 25], [9006, "Jardim", 30.4], [9007, "Centro", 14]];
var P10 = [[10001, "Sonho", 4], [10002, "Broa", 3], [10003, "Pão francês", 12], [10004, "Sonho", 6], [10005, "Rosca", 2]], TP10 = [["Broa", 5], ["Pão francês", 0.8], ["Rosca", 9.9], ["Sonho", 6.5]];
function preco10(p) { for (var i = 0; i < TP10.length; i++) if (TP10[i][0] === p) return TP10[i][1]; return null; }
var MAGICAS = [
  cmd(1, { cab: ["PEDIDO", "CLIENTE", "PRODUTO", "QTD"], rows: P1, E: P1, cabE: ["PEDIDO", "CLIENTE", "PRODUTO", "QTD"], keys: ["Dados", "Da Tabela/Intervalo", "·", "Fechar e Carregar", "·", "Ctrl+Alt+F5"],
    leg: "Da Tabela/Intervalo abre o editor do Power Query. Sem mexer em nada, Fechar e Carregar devolve a tabela numa aba nova, ligada à origem.",
    confere: null,
    mg: { t: "IMPORTAR, CARREGAR E ATUALIZAR", tarefa: "Traga a Tabela Origem1 pelo Power Query e carregue (Fechar e Carregar). Quando carregar, o PALCO põe o pedido 1009 na origem: aperte Ctrl+Alt+F5 e veja ele chegar.",
      passos: ["Clique em qualquer célula da Tabela Origem1 › guia Dados › Da Tabela/Intervalo. Abre o editor do Power Query, com os dados e as Etapas Aplicadas à direita.",
        "Página Inicial › Fechar e Carregar: o resultado volta numa aba nova, como uma tabela verde. A consulta fica guardada em Dados › Consultas e Conexões.",
        "A consulta é uma RECEITA ligada à origem. Mudou a origem? Dados › Atualizar Tudo (Ctrl+Alt+F5) refaz a receita e traz os dados novos."] } }),
  cmd(2, { cab: ["PEDIDO", "LOJA", "OBS", "PRODUTO", "RASCUNHO", "VALOR"], rows: P2, E: P2.map(function (l) { return [l[0], l[1], l[3], l[5]]; }), cabE: ["PEDIDO", "LOJA", "PRODUTO", "VALOR"],
    keys: ["clique em PEDIDO", "Ctrl+clique em LOJA, PRODUTO, VALOR", "Remover Colunas", "Remover Outras Colunas"], leg: "Selecionei as colunas que FICAM e usei Remover Outras Colunas: se amanhã vier uma coluna nova de lixo, ela também sai.",
    mg: { t: "REMOVER COLUNAS", tarefa: "Traga a Origem2 e fique só com PEDIDO, LOJA, PRODUTO e VALOR (selecione as quatro › Remover Colunas › Remover Outras Colunas). Fechar e Carregar.",
      passos: ["No editor, clique no título PEDIDO e, com Ctrl, nos títulos LOJA, PRODUTO e VALOR: as quatro ficam selecionadas.",
        "Página Inicial › Remover Colunas › Remover Outras Colunas. Saem OBS e RASCUNHO.",
        "Remover Colunas tira as que você marcou; Remover Outras Colunas guarda as que você marcou. A segunda aguenta uma coluna nova que apareça amanhã."] } }),
  cmd(3, { cab: ["DATA", "PRODUTO", "VALOR"], rows: P3, txt: [0, 2], E: P3.map(function (l) { return [dataTxt(l[0]), l[1], num(l[2])]; }), cabE: ["DATA", "PRODUTO", "VALOR"],
    keys: ["ícone ABC de DATA", "Data", "·", "ícone ABC de VALOR", "Número Decimal"], leg: "DATA e VALOR vieram como TEXTO (alinhados à esquerda, ícone ABC). Trocando o tipo, viram data e número de verdade.",
    mg: { t: "TIPO DE DADOS", tarefa: "Traga a Origem3 e troque os tipos: DATA › Data e VALOR › Número Decimal (o ícone no título de cada coluna). Fechar e Carregar.",
      passos: ["Cada coluna tem um ícone de tipo no título: ABC é texto, 123 é inteiro, 1.2 é decimal, o calendário é data.",
        "Clique no ícone de DATA › Data. Clique no ícone de VALOR › Número Decimal. \"18,50\" vira 18,5 (um número que dá para somar).",
        "Se aparecer Error em alguma célula, o texto não tinha jeito de data ou número. Tipo errado é o erro mais comum de importação."] } }),
  cmd(4, { cab: ["PEDIDO", "CLIENTE"], rows: P4, E: P4.map(function (l) { return [l[0], proper(apara(l[1]))]; }), cabE: ["PEDIDO", "CLIENTE"],
    keys: ["clique em CLIENTE", "Transformar", "Formatar", "Aparar", "·", "Colocar Cada Palavra Em Maiúscula"], leg: "Aparar tira os espaços das pontas; Colocar Cada Palavra Em Maiúscula arruma o \"ANA souza\" para \"Ana Souza\".",
    mg: { t: "APARAR E MAIÚSCULAS", tarefa: "Traga a Origem4 e limpe CLIENTE: Transformar › Formatar › Aparar e depois Colocar Cada Palavra Em Maiúscula. Fechar e Carregar.",
      passos: ["Clique no título CLIENTE › guia Transformar › Formatar › Aparar: tira os espaços do começo e do fim.",
        "De novo Formatar › Colocar Cada Palavra Em Maiúscula: \"bruno LIMA\" vira \"Bruno Lima\".",
        "Cada clique vira uma linha em Etapas Aplicadas. Clique numa etapa para ver como os dados estavam naquele passo."] } }),
  cmd(5, { cab: ["PEDIDO", "LOJA", "STATUS", "VALOR"], rows: P5, E: P5.filter(function (l) { return l[2] !== "CANCELADO"; }), cabE: ["PEDIDO", "LOJA", "STATUS", "VALOR"],
    keys: ["seta de STATUS", "desmarque CANCELADO", "OK"], leg: "A seta do título filtra como no Excel, mas aqui o filtro vira uma ETAPA: na próxima atualização ele é aplicado de novo.",
    mg: { t: "FILTRAR LINHAS", tarefa: "Traga a Origem5 e tire os pedidos CANCELADO (seta do título STATUS › desmarque CANCELADO). Fechar e Carregar.",
      passos: ["Clique na seta do título STATUS e desmarque CANCELADO › OK.",
        "Diferente do filtro da planilha, as linhas não ficam escondidas: elas saem do resultado.",
        "Filtros de Texto › Não É Igual a… faz a mesma coisa e deixa claro na etapa o que foi tirado."] } }),
  cmd(6, { cab: ["PEDIDO", "LOJA", "VALOR"], rows: P6, E: distintas(P6), cabE: ["PEDIDO", "LOJA", "VALOR"],
    keys: ["Ctrl+A", "Página Inicial", "Remover Linhas", "Remover Duplicatas"], leg: "O malote veio com pedidos repetidos (a loja mandou duas vezes). Com todas as colunas selecionadas, Remover Duplicatas deixa cada linha uma vez.",
    mg: { t: "REMOVER DUPLICATAS", tarefa: "Traga a Origem6 e tire as linhas repetidas (Ctrl+A no editor › Remover Linhas › Remover Duplicatas). Fechar e Carregar.",
      passos: ["Clique numa célula da prévia e aperte Ctrl+A: todas as colunas ficam selecionadas.",
        "Página Inicial › Remover Linhas › Remover Duplicatas. Fica a primeira vez de cada linha.",
        "Se você selecionar só a coluna PEDIDO, ele tira os pedidos repetidos olhando só o número, mesmo que o resto seja diferente."] } }),
  cmd(7, { cab: ["PEDIDO", "LOJA"], rows: P7, E: P7.map(function (l) { var p = l[1].split(" - "); return [l[0], p[0], p[1]]; }), cabE: ["PEDIDO", "LOJA.1", "LOJA.2"],
    keys: ["clique em LOJA", "Dividir Coluna", "Por Delimitador", "Personalizado: \" - \""], leg: "Dividir Coluna separa \"Loja Centro - Suzano\" em duas colunas: a loja e a cidade.",
    mg: { t: "DIVIDIR COLUNA", tarefa: "Traga a Origem7 e divida LOJA em loja e cidade (Página Inicial › Dividir Coluna › Por Delimitador › Personalizado: espaço, traço, espaço). Fechar e Carregar.",
      passos: ["Clique no título LOJA › Página Inicial › Dividir Coluna › Por Delimitador.",
        "Escolha Personalizado e digite \" - \" (espaço, traço, espaço). Em cada ocorrência do delimitador › OK.",
        "Saem LOJA.1 e LOJA.2. Clique duas vezes no título para renomear (LOJA e CIDADE)."] } }),
  cmd(8, { cab: ["PEDIDO", "PRODUTO", "QTD", "PREÇO"], rows: P8, E: P8.map(function (l) { return l.concat([l[2] * l[3]]); }), cabE: ["PEDIDO", "PRODUTO", "QTD", "PREÇO", "TOTAL"],
    keys: ["Adicionar Coluna", "Coluna Personalizada", "Nome: TOTAL", "=[QTD]*[PREÇO]"], leg: "Coluna Personalizada cria uma coluna nova com uma conta. As colunas entram entre colchetes: [QTD]*[PREÇO].",
    mg: { t: "COLUNA PERSONALIZADA", tarefa: "Traga a Origem8 e crie a coluna TOTAL = [QTD]*[PREÇO] (Adicionar Coluna › Coluna Personalizada). Fechar e Carregar.",
      passos: ["Guia Adicionar Coluna › Coluna Personalizada. Nome da nova coluna: TOTAL.",
        "Na fórmula, clique duas vezes em QTD na lista (entra [QTD]), digite *, e clique duas vezes em PREÇO: =[QTD]*[PREÇO].",
        "A conta é feita em cada linha, inclusive nas que chegarem amanhã. Não precisa copiar fórmula para baixo."] } }),
  cmd(9, { cab: ["PEDIDO", "LOJA", "VALOR"], rows: P9, E: agrupa(P9, 1, 2), cabE: ["LOJA", "TOTAL"],
    keys: ["Página Inicial", "Agrupar Por", "LOJA", "Soma de VALOR"], leg: "Agrupar Por junta as linhas de cada loja e soma os valores. Sai uma tabela resumida, uma linha por loja.",
    mg: { t: "AGRUPAR POR", tarefa: "Traga a Origem9 e faça o total de cada LOJA (Página Inicial › Agrupar Por › LOJA › Operação Soma, coluna VALOR). Fechar e Carregar.",
      passos: ["Página Inicial (ou Transformar) › Agrupar Por. Agrupar por: LOJA.",
        "Nome da nova coluna: TOTAL. Operação: Soma. Coluna: VALOR › OK.",
        "Outras operações: Contar Linhas, Média, Máx, Mín. Com Avançado, dá para agrupar por mais de uma coluna."] } }),
  cmd(10, { cab: ["PEDIDO", "PRODUTO", "QTD"], rows: P10, E: P10.map(function (l) { return l.concat([preco10(l[1])]); }), cabE: ["PEDIDO", "PRODUTO", "QTD", "PREÇO"],
    extraTab: { nome: "Precos10", a: "F4", cab: ["PRODUTO", "PREÇO"], rows: TP10 },
    keys: ["Precos10: Da Tabela/Intervalo", "Fechar e Carregar Para", "Apenas Criar Conexão", "·", "Origem10: Da Tabela/Intervalo", "Mesclar Consultas", "PRODUTO com PRODUTO", "expandir PREÇO"],
    leg: "Mesclar Consultas é o PROCV do Power Query: junta as duas tabelas pela coluna PRODUTO e traz o PREÇO para cada pedido.",
    mg: { t: "MESCLAR CONSULTAS", tarefa: "Traga a Precos10 como Apenas Conexão. Depois traga a Origem10, Mesclar Consultas com a Precos10 pela coluna PRODUTO e expanda só o PREÇO. Fechar e Carregar.",
      passos: ["Precos10: Da Tabela/Intervalo › Fechar e Carregar Para… › Apenas Criar Conexão. Ela vira uma consulta que não aparece na planilha.",
        "Origem10: Da Tabela/Intervalo › Página Inicial › Mesclar Consultas › escolha Precos10 › clique em PRODUTO nas duas › OK.",
        "Aparece uma coluna Precos10 com \"Table\": clique nas setinhas do título › marque só PREÇO › desmarque \"Usar o nome da coluna original como prefixo\" › OK."] } })
];
// comando 1: a prova da atualização (o PALCO põe o pedido 1009 na origem depois do primeiro carregamento)
MAGICAS[0].prepara = async function () { ETAPA1.n = 0; await apagaTab("Origem1"); };
MAGICAS[0].confere = async function (H, ctx) {
  var L = await tabelasAluno(ctx);
  if (ETAPA1.n === 0) {
    if (L.some(function (x) { return mesmaTabela(x.V, P1); })) { ETAPA1.n = 1; var t = ctx.workbook.tables.getItem("Origem1"); t.rows.add(null, [LINHA9]); await ctx.sync(); }
    return false;
  }
  return L.some(function (x) { return mesmaTabela(x.V, P1.concat([LINHA9])); });
};
var CMD = { cod: 21, aba: "COMANDO E21", titulo: "A COZINHA <span>DE DADOS</span>", resumo: "A COZINHA DE DADOS · seu resumo do Power Query: importar, carregar e atualizar, remover colunas, tipos, aparar e maiúsculas, filtrar, remover duplicatas, dividir, coluna personalizada, agrupar e mesclar", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["O que muda entre arrumar os dados à mão e gravar os passos numa consulta do Power Query?",
  "Para que serve Atualizar Tudo (Ctrl+Alt+F5)? O que acontece com os passos quando chegam dados novos?",
  "Na Pista Ninja, que etapa deu Error ou um resultado diferente do esperado? Como você descobriu, olhando as Etapas Aplicadas?",
  "Que planilha que chega toda semana no seu trabalho (ou num trabalho que você imagina) você transformaria numa consulta?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>21</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e21 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, FEIRA: FEIRA, mesmaTabela: mesmaTabela, proper: proper, FEITO: FEITO, CACHE: CACHE, GRUPO: GRUPO, VALIDAS: VALIDAS, P1: P1, LINHA9: LINHA9, ETAPA1: ETAPA1 };

PALCO.modulos[21] = {
  etapas: [
    { id: "aquec1", ic: "🍳", t: "Aquecimento · Consulta Relâmpago", d: "10 passos numa consulta só, feitos junto com o professor e com as teclas à vista: importar e carregar, remover coluna, tipos, aparar e maiúsculas, dividir, filtrar, tirar repetidos, coluna personalizada e agrupar", min: 20, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🧑‍🍳", t: "A cozinha de dados", d: "10 comandos do Power Query: importar, carregar e atualizar, remover colunas, tipos de dados, aparar e maiúsculas, filtrar linhas, remover duplicatas, dividir coluna, coluna personalizada, agrupar por e mesclar consultas", min: 45, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Consultas", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e21_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "📬", t: "Desafio: O MALOTE DAS LOJAS", d: "7 fases + segredo · você grava a receita de cada malote no Power Query UMA vez, e o PALCO entrega os malotes do dia (manhã, tarde e noite) com mais linhas e sujeiras novas. Você só aperta Atualizar Tudo: se a receita não aguentar, o fechamento do dia sai errado", min: 70, abrir: extra("e21_malote.js", "O MALOTE <span>DAS LOJAS</span>") }]
};
