// PALCO EXCEL · Encontro 23 · PISTA NINJA DAS TABELAS DINÂMICAS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// Cada obstáculo monta a Tabela PistaN em B4 (10 a 12 vendas de uma loja diferente). O aluno cria a dinâmica (sugestão: Planilha Existente › K4 do bloco)
// e o PALCO acha a dinâmica pela ORIGEM e compara o que ela mostra com a conta certa. Na estação 8 a dinâmica é do PALCO e o aluno escreve a fórmula.
// sol = o que fazer (só para o guia do professor).
var P23 = PALCO.pivo23, u = PALCO.motor.u;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function dt(d, m) { return Math.round((Date.UTC(2026, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
var CAB = ["DATA", "LOJA", "SETOR", "VENDEDOR", "FORMA", "QTD", "VALOR", "CUSTO"];
// os mundos da pista: cada estação vende outra coisa (as colunas são sempre as mesmas)
var MUNDOS = [
  { lojas: ["Centro", "Jardim", "Estação"], setores: ["Cadernos", "Canetas", "Mochilas"], vend: ["Ana", "Davi", "Rosa"], preco: [18, 6, 120] },
  { lojas: ["Matriz", "Shopping", "Feira"], setores: ["Sucos", "Lanches", "Bolos"], vend: ["Caio", "Lia", "Téo"], preco: [9, 16, 12] },
  { lojas: ["Centro", "Vila", "Parque"], setores: ["Bebidas", "Salgados", "Doces"], vend: ["Bia", "Edu", "Gil"], preco: [7, 8, 6] },
  { lojas: ["Norte", "Sul", "Leste"], setores: ["Tênis", "Camisetas", "Bonés"], vend: ["Iara", "Juca", "Kel"], preco: [210, 60, 45] },
  { lojas: ["Mogi", "Poá", "Suzano"], setores: ["Plantas", "Vasos", "Adubo"], vend: ["Lu", "Mel", "Nico"], preco: [35, 28, 15] },
  { lojas: ["Loja 1", "Loja 2", "Loja 3"], setores: ["Livros", "Revistas", "Jogos"], vend: ["Otto", "Pri", "Rui"], preco: [55, 18, 90] },
  { lojas: ["Centro", "Bairro", "Online"], setores: ["Peças", "Óleo", "Pneus"], vend: ["Sol", "Tati", "Vini"], preco: [80, 45, 380] },
  { lojas: ["Centro", "Jardim", "Vila"], setores: ["Pizza", "Esfiha", "Refri"], vend: ["Zé", "Yara", "Wil"], preco: [52, 6, 10] }];
var FORMAS = ["PIX", "Cartão", "Dinheiro"];
function dados(e, j) {
  var g = gerador(semente("PISTA23|" + e + "|" + j)), W = MUNDOS[e], n = 10 + Math.floor(g() * 3);
  function um(v) { return v[Math.floor(g() * v.length)]; }
  var L = serie(n, function (i) { var s = Math.floor(g() * 3), q = 1 + Math.floor(g() * 9), pr = W.preco[s] * (0.9 + Math.round(g() * 4) / 10), v = Math.round(q * pr * 100) / 100;
    return [dt(1 + Math.floor(g() * 27), 1 + (i % 4)), um(W.lojas), W.setores[s], um(W.vend), um(FORMAS), q, v, Math.round(v * (0.45 + g() * 0.25) * 100) / 100]; });
  // cada loja, setor, vendedor e forma aparece pelo menos uma vez (as respostas têm sempre todas as linhas)
  W.lojas.forEach(function (x, i) { L[i][1] = x; }); W.setores.forEach(function (x, i) { L[3 + i][2] = x; }); W.vend.forEach(function (x, i) { L[6 + i][3] = x; }); FORMAS.forEach(function (x, i) { L[i + 1][4] = x; });
  return L;
}
function soma(L, j) { return L.reduce(function (s, r) { return s + r[j]; }, 0); }
var A = P23.agrega, VAL = function (r) { return r[6]; }, QTD = function (r) { return r[5]; }, CUS = function (r) { return r[7]; };
function mes(r) { return MES[P23.mesSerial(r[0])]; }
// um obstáculo de dinâmica: E = a conta certa (mapa), tol = tolerância
function ob(e, j, t, keys, conta, sol, tol) {
  var D = dados(e, j), nome = "Pista" + (e * 3 + j + 1), E = conta(D), n = D.length;
  return { e: e, fim: Math.max(16, n + 8), t: t, keys: keys, sol: sol, E: E, D: D, nome: nome, foco: "K4",
    monta: async function (H, ctx) {
      var tb = ctx.workbook.tables.getItemOrNullObject(nome); await ctx.sync(); if (!tb.isNullObject) { tb.delete(); await ctx.sync(); }
      H.r("B4:I" + (4 + n)).values = [CAB].concat(D); H.r("B5:B" + (4 + n)).numberFormat = D.map(function () { return ["dd/mm/yyyy"]; });
      var t2 = H.ws.tables.add(H.r("B4:I" + (4 + n)), true); t2.name = nome; t2.style = "TableStyleLight" + (9 + e % 6);
      H.r("K4").values = [["🎡 a dinâmica (Tabela " + nome + ")"]]; H.r("K4").format.font.color = "#B5651D"; H.r("K4").format.font.bold = true;
    },
    confere: async function () { var L = await P23.lePivos(nome); return L.some(function (p) { return P23.bateMapa(p.M, E, tol); }); } };
}
// um obstáculo de INFODADOSTABELADINÂMICA: a dinâmica é do PALCO (em K4); a resposta vai em E da linha n+7
function info(e, j, t, keys, linhas, colunas, valor, pares, conta, sol) {
  var D = dados(e, j), nome = "Pista" + (e * 3 + j + 1), n = D.length, E = conta(D), a = "E" + (n + 7);
  return { e: e, fim: Math.max(18, n + 9), t: t.replace("{a}", a), keys: keys, sol: sol.replace("{a}", a), E: E, D: D, nome: nome, alvo: a, foco: a,
    monta: async function (H, ctx) {
      var tb = ctx.workbook.tables.getItemOrNullObject(nome); await ctx.sync(); if (!tb.isNullObject) { tb.delete(); await ctx.sync(); }
      try { var PT = H.ws.pivotTables, px = PT.getItemOrNullObject("palco" + nome); await ctx.sync(); if (!px.isNullObject) { px.delete(); await ctx.sync(); } } catch (er) {}
      H.r("B4:I" + (4 + n)).values = [CAB].concat(D); H.r("B5:B" + (4 + n)).numberFormat = D.map(function () { return ["dd/mm/yyyy"]; });
      var t2 = H.ws.tables.add(H.r("B4:I" + (4 + n)), true); t2.name = nome; t2.style = "TableStyleLight" + (9 + e % 6); await ctx.sync();
      var pt = H.ws.pivotTables.add("palco" + nome, nome, H.r("K5"));
      linhas.forEach(function (x) { pt.rowHierarchies.add(pt.hierarchies.getItem(x)); }); colunas.forEach(function (x) { pt.columnHierarchies.add(pt.hierarchies.getItem(x)); });
      pt.dataHierarchies.add(pt.hierarchies.getItem(valor));
      H.r("K4").values = [["📌 dinâmica do PALCO (comece em K5)"]]; H.r("K4").format.font.color = "#7F7F7F";
      H.r("D" + (n + 6) + ":E" + (n + 6)).values = [["PERGUNTA", "RESPOSTA"]]; H.r("D" + (n + 6) + ":E" + (n + 6)).format.font.bold = true;
      H.r("D" + (n + 7)).values = [[pares.map(function (p) { return p[1]; }).join(" · ")]]; H.alvo(a);
    },
    conf: [{ a: a, fn: "GETPIVOTDATA", ok: function (r) { var v = r.values[0][0]; return typeof v === "number" && Math.abs(v - E) < 0.005; } }] };
}
var OBST = [
  // 1 · CRIAR (linhas + valores)
  ob(0, 0, "A PAPELARIA: crie a dinâmica da Tabela Pista1 (Planilha Existente › K4) com LOJA nas Linhas e a soma de VALOR.", ["Inserir", "Tabela Dinâmica", "K4", "LOJA › Linhas", "VALOR › Valores"], function (D) { return A(D, 1, null, VAL); }, "Inserir › Tabela Dinâmica › K4 · LOJA em Linhas · Soma de VALOR"),
  ob(0, 1, "QUEM VENDEU MAIS: dinâmica da Pista2 com VENDEDOR nas Linhas e a soma de QTD.", ["Tabela Dinâmica", "VENDEDOR › Linhas", "QTD › Valores"], function (D) { return A(D, 3, null, QTD); }, "VENDEDOR em Linhas · Soma de QTD"),
  ob(0, 2, "O SETOR MAIS CARO: dinâmica da Pista3 com SETOR nas Linhas e a soma de CUSTO.", ["?"], function (D) { return A(D, 2, null, CUS); }, "SETOR em Linhas · Soma de CUSTO"),
  // 2 · COLUNAS
  ob(1, 0, "A GRADE: dinâmica da Pista4 com LOJA nas Linhas, FORMA nas Colunas e a soma de VALOR.", ["LOJA › Linhas", "FORMA › Colunas", "VALOR › Valores"], function (D) { return A(D, 1, 4, VAL); }, "LOJA em Linhas · FORMA em Colunas · Soma de VALOR"),
  ob(1, 1, "SETOR × LOJA: Pista5 com SETOR nas Linhas, LOJA nas Colunas e a soma de QTD.", ["SETOR › Linhas", "LOJA › Colunas", "QTD › …"], function (D) { return A(D, 2, 1, QTD); }, "SETOR em Linhas · LOJA em Colunas · Soma de QTD"),
  ob(1, 2, "QUEM VENDE O QUÊ: Pista6 com VENDEDOR nas Linhas, SETOR nas Colunas e a soma de VALOR.", ["?"], function (D) { return A(D, 3, 2, VAL); }, "VENDEDOR em Linhas · SETOR em Colunas · Soma de VALOR"),
  // 3 · FILTROS
  ob(2, 0, "SÓ O PIX: Pista7 com FORMA em Filtros (só PIX), LOJA nas Linhas e a soma de VALOR.", ["FORMA › Filtros", "▼ PIX", "LOJA › Linhas", "VALOR › Valores"], function (D) { return A(D, 1, null, VAL, null, function (r) { return r[4] === "PIX"; }); }, "FORMA em Filtros = PIX · LOJA em Linhas · Soma de VALOR"),
  ob(2, 1, "SÓ O CENTRO: Pista8 com LOJA em Filtros (só Centro), VENDEDOR nas Linhas e a soma de QTD.", ["LOJA › Filtros", "▼ Centro", "VENDEDOR › …"], function (D) { return A(D, 3, null, QTD, null, function (r) { return r[1] === "Centro"; }); }, "LOJA em Filtros = Centro · VENDEDOR em Linhas · Soma de QTD"),
  ob(2, 2, "SÓ AS BEBIDAS: Pista9 com SETOR em Filtros (só Bebidas), FORMA nas Linhas e a soma de VALOR.", ["?"], function (D) { return A(D, 4, null, VAL, null, function (r) { return r[2] === "Bebidas"; }); }, "SETOR em Filtros = Bebidas · FORMA em Linhas · Soma de VALOR"),
  // 4 · RESUMIR POR
  ob(3, 0, "QUANTAS VENDAS: Pista10 com LOJA nas Linhas e VALOR resumido por CONTAGEM.", ["LOJA › Linhas", "VALOR › Valores", "Configurações do Campo de Valor", "Contagem"], function (D) { return A(D, 1, null, VAL, "conta"); }, "LOJA em Linhas · VALOR resumido por Contagem", 1e-9),
  ob(3, 1, "O TICKET MÉDIO: Pista11 com VENDEDOR nas Linhas e a MÉDIA de VALOR.", ["VENDEDOR › Linhas", "VALOR › …", "Média"], function (D) { return A(D, 3, null, VAL, "media"); }, "VENDEDOR em Linhas · Média de VALOR"),
  ob(3, 2, "A MAIOR VENDA: Pista12 com SETOR nas Linhas e o MÁXIMO de VALOR.", ["?"], function (D) { return A(D, 2, null, VAL, "max"); }, "SETOR em Linhas · Máx de VALOR"),
  // 5 · MOSTRAR VALORES COMO
  ob(4, 0, "A FATIA: Pista13 com LOJA nas Linhas e VALOR mostrado como % do Total Geral.", ["LOJA › Linhas", "VALOR › Valores", "Mostrar Valores Como", "% do Total Geral"], function (D) { return A(D, 1, null, VAL, "pct"); }, "LOJA em Linhas · VALOR como % do Total Geral", 1e-6),
  ob(4, 1, "A FATIA DAS PEÇAS: Pista14 com SETOR nas Linhas e QTD como % do Total Geral.", ["SETOR › Linhas", "QTD › …", "% do Total Geral"], function (D) { return A(D, 2, null, QTD, "pct"); }, "SETOR em Linhas · QTD como % do Total Geral", 1e-6),
  ob(4, 2, "QUEM PESA MAIS: Pista15 com VENDEDOR nas Linhas e VALOR como % do Total Geral.", ["?"], function (D) { return A(D, 3, null, VAL, "pct"); }, "VENDEDOR em Linhas · VALOR como % do Total Geral", 1e-6),
  // 6 · AGRUPAR DATAS
  ob(5, 0, "MÊS A MÊS: Pista16 com DATA nas Linhas agrupada por MESES e a soma de VALOR.", ["DATA › Linhas", "Agrupar", "Meses", "VALOR › Valores"], function (D) { return A(D, mes, null, VAL); }, "DATA em Linhas agrupada por Meses · Soma de VALOR"),
  ob(5, 1, "PEÇAS POR MÊS: Pista17 com DATA por MESES e a soma de QTD.", ["DATA › Linhas", "Meses", "QTD › …"], function (D) { return A(D, mes, null, QTD); }, "DATA por Meses · Soma de QTD"),
  ob(5, 2, "VENDAS POR MÊS: Pista18 com DATA por MESES e quantas vendas houve (Contagem de VALOR).", ["?"], function (D) { return A(D, mes, null, VAL, "conta"); }, "DATA por Meses · Contagem de VALOR", 1e-9),
  // 7 · CAMPO CALCULADO
  ob(6, 0, "O LUCRO: Pista19 com LOJA nas Linhas e o Campo Calculado LUCRO = VALOR − CUSTO.", ["Analisar", "Campos, Itens e Conjuntos", "Campo Calculado", "LUCRO = VALOR-CUSTO"], function (D) { return A(D, 1, null, function (r) { return r[6] - r[7]; }); }, "Campo Calculado LUCRO =VALOR-CUSTO · LOJA em Linhas"),
  ob(6, 1, "A MARGEM: Pista20 com SETOR nas Linhas e o Campo Calculado MARGEM = (VALOR − CUSTO) / VALOR.", ["Campo Calculado", "MARGEM = (VALOR-CUSTO)/VALOR"], function (D) { return A(D, 2, null, function (L) { var v = soma(L, 6), c = soma(L, 7); return (v - c) / v; }, "razao"); }, "Campo Calculado MARGEM =(VALOR-CUSTO)/VALOR · SETOR em Linhas", 1e-6),
  ob(6, 2, "O PREÇO MÉDIO: Pista21 com VENDEDOR nas Linhas e o Campo Calculado PREÇO = VALOR / QTD.", ["?"], function (D) { return A(D, 3, null, function (L) { return soma(L, 6) / soma(L, 5); }, "razao"); }, "Campo Calculado PRECO =VALOR/QTD · VENDEDOR em Linhas", 1e-6),
  // 8 · INFODADOSTABELADINÂMICA (a dinâmica é do PALCO)
  info(7, 0, "BUSCA PELO NOME: a dinâmica do PALCO (K5) soma VALOR por LOJA. Em {a}, o total da loja Centro com INFODADOSTABELADINÂMICA.", ["=INFODADOSTABELADINÂMICA(", "\"VALOR\";$K$5;", "\"LOJA\";\"Centro\")"], ["LOJA"], [], "VALOR", [["LOJA", "Centro"]],
    function (D) { return D.filter(function (r) { return r[1] === "Centro"; }).reduce(function (s, r) { return s + r[6]; }, 0); }, "{a}: =INFODADOSTABELADINÂMICA(\"VALOR\";$K$5;\"LOJA\";\"Centro\")"),
  info(7, 1, "O VENDEDOR: a dinâmica do PALCO soma QTD por VENDEDOR. Em {a}, quantas peças a Yara vendeu.", ["=INFODADOSTABELADINÂMICA(", "\"QTD\";…;\"VENDEDOR\";\"Yara\")"], ["VENDEDOR"], [], "QTD", [["VENDEDOR", "Yara"]],
    function (D) { return D.filter(function (r) { return r[3] === "Yara"; }).reduce(function (s, r) { return s + r[5]; }, 0); }, "{a}: =INFODADOSTABELADINÂMICA(\"QTD\";$K$5;\"VENDEDOR\";\"Yara\")"),
  info(7, 2, "DOIS CAMPOS: a dinâmica do PALCO cruza LOJA (linhas) e FORMA (colunas). Em {a}, o VALOR da loja Jardim no PIX.", ["?"], ["LOJA"], ["FORMA"], "VALOR", [["LOJA", "Jardim"], ["FORMA", "PIX"]],
    function (D) { return D.filter(function (r) { return r[1] === "Jardim" && r[4] === "PIX"; }).reduce(function (s, r) { return s + r[6]; }, 0); }, "{a}: =INFODADOSTABELADINÂMICA(\"VALOR\";$K$5;\"LOJA\";\"Jardim\";\"FORMA\";\"PIX\")")
];
// (a margem e o preço médio são contas com as SOMAS de cada grupo: é assim que o campo calculado trabalha)
if (PALCO.teste) PALCO.teste.pista23 = { OBST: OBST, dados: dados };

return {
  cod: 23, obst: OBST,
  estacoes: ["CRIAR", "COLUNAS", "FILTROS", "RESUMIR POR", "MOSTRAR COMO", "AGRUPAR DATAS", "CAMPO CALCULADO", "INFODADOS"],
  emo: ["🎡", "🧭", "🔎", "🧮", "🍕", "📅", "➗", "📌"],
  regra: "Cada obstáculo monta a sua Tabela (PistaN) em B4. Crie a dinâmica dela (sugestão: Planilha Existente › K4 do bloco): o PALCO acha a dinâmica pela origem e lê o que ela mostra. Na última estação, a dinâmica é do PALCO e você escreve a fórmula.",
  aviso: { ic: "🚚", t: "Desafio: A ROTA DOS FOOD TRUCKS", d: "Na Rota dos Food Trucks do Alto Tietê, você monta uma tabela dinâmica por relatório. O PALCO despeja as vendas de cada noite na Tabela e atualiza: barracas, cidades e meses novos aparecem.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio A Rota dos Food Trucks (🎧 use fone)." }
};
