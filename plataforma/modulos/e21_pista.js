// PALCO EXCEL · Encontro 21 · PISTA NINJA DAS CONSULTAS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// Cada obstáculo monta a sua tabela de origem (PistaN, em B4) e, quando precisa, uma segunda (ApoioN, em H4). O aluno faz a consulta no Power Query
// e carrega o resultado; o PALCO procura, entre as tabelas carregadas, uma igual ao resultado esperado (sem olhar os nomes das colunas nem a ordem das linhas).
// Dica de ritmo: o mesmo obstáculo pode continuar a consulta do anterior (Consultas e Conexões › duplo clique), quando a origem for igual.
var u = PALCO.motor.u;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function serial(d, m, a) { return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
function dataTxt(t) { var p = String(t).split("/"); return serial(+p[0], +p[1], +p[2]); }
function num(t) { return +String(t).replace(/\./g, "").replace(",", "."); }
function proper(s) { return String(s).toLowerCase().replace(/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])([a-zà-öø-ÿ])/g, function (m, p, c) { return p + c.toUpperCase(); }); }
function chave(l) { return l.map(function (x) { return typeof x === "number" ? String(Math.round(x * 1e6) / 1e6) : x == null ? "" : String(x); }).join("\u0001"); }
function multiset(V) { return V.map(chave).sort(); }
function mesmaTabela(V, E) { if (!V || V.length !== E.length || !V.length || V[0].length !== E[0].length) return false; var a = multiset(V), b = multiset(E); return a.every(function (x, i) { return x === b[i]; }); }
function distintas(T) { var o = [], vistos = {}; T.forEach(function (l) { var k = chave(l); if (!vistos[k]) { vistos[k] = 1; o.push(l); } }); return o; }
function agrupa(T, jk, f) { var o = [], ix = {}; T.forEach(function (l) { var k = l[jk]; if (!(k in ix)) { ix[k] = o.length; o.push([k, []]); } o[ix[k]][1].push(l); }); return o.map(function (g) { return [g[0], f(g[1])]; }); }
var DO_PALCO = /^(Feira|Origem\d+|Precos\d+|Pista\d+|Apoio\d+|Malote\d+)$/i;
async function tabelasAluno(ctx, lugar) {
  var T = ctx.workbook.tables; T.load("items/name"); await ctx.sync();
  var L = T.items.filter(function (t) { return !DO_PALCO.test(t.name); }).map(function (t) { var b = t.getDataBodyRange(); b.load("values"); var r = null; if (lugar) { r = t.getRange(); r.load("address"); } return { nome: t.name, b: b, r: r }; });
  await ctx.sync();
  return L.map(function (x) { return { nome: x.nome, V: x.b.values, end: x.r ? x.r.address : "" }; });
}
async function poeOrigem(H, ctx, a, nome, cab, rows, txtCols) {
  var ex = ctx.workbook.tables.getItemOrNullObject(nome); await ctx.sync();
  if (!ex.isNullObject) { ex.delete(); await ctx.sync(); }
  var c0 = a.charCodeAt(0) - 65, r0 = +a.slice(1), c1 = String.fromCharCode(65 + c0 + cab.length - 1), rng = a + ":" + c1 + (r0 + rows.length);
  (txtCols || []).forEach(function (j) { var L = String.fromCharCode(65 + c0 + j); H.r(L + (r0 + 1) + ":" + L + (r0 + rows.length)).numberFormat = serie(rows.length, function () { return ["@"]; }); });
  H.r(rng).values = [cab].concat(rows);
  var t = H.ws.tables.add(H.r(rng), true); t.name = nome; t.style = "TableStyleMedium2";
  await ctx.sync();
}

// os dados da padaria (pedidos do dia)
var D = [[3001, "Centro", "Pão francês", 12, 0.8], [3002, "Vila", "Sonho", 4, 6.5], [3003, "Centro", "Broa", 3, 5], [3004, "Jardim", "Rosca", 2, 9.9], [3005, "Vila", "Pão de queijo", 15, 1.2], [3006, "Centro", "Sonho", 6, 6.5]];
var CABD = ["PEDIDO", "LOJA", "PRODUTO", "QTD", "PREÇO"];
var NOVA = [3007, "Jardim", "Broa", 8, 5];
var TXT3 = [["01/12/2026", "Pão francês", "12", "18,50"], ["02/12/2026", "Sonho", "4", "9,60"], ["02/12/2026", "Broa", "3", "7,20"], ["03/12/2026", "Rosca", "2", "12,00"], ["04/12/2026", "Bolo de fubá", "1", "25,00"]];
var CLI = [[4101, "  ana souza "], [4102, "BRUNO lima"], [4103, "  carla DIAS"], [4104, "diego reis  "], [4105, "Elisa RAMOS"]];
var COD = [[1, "pf-01"], [2, "so-02"], [3, "br-03"], [4, "ro-04"], [5, "pq-05"]];
var LOJ = [[5101, "Ctr", 18.5], [5102, "Vila", 9.6], [5103, "Ctr", 7.2], [5104, "Jardim", 12], [5105, "Ctr", 14]];
var BRANCO = [[6001, "Centro", 12], ["", "", ""], [6002, "Vila", 4], [6003, "Jardim", 9], ["", "", ""], [6004, "Centro", 7]];
var STAT = [[7001, "Centro", "OK", 18.5], [7002, "Vila", "CANCELADO", 9.6], [7001, "Centro", "OK", 18.5], [7003, "Jardim", "OK", 12], [7004, "Vila", "OK", 25], [7003, "Jardim", "OK", 12], [7005, "Centro", "CANCELADO", 7]];
var NOMES = [[8001, "Ana Souza"], [8002, "Bruno Lima"], [8003, "Carla Dias"], [8004, "Diego Reis"], [8005, "Elisa Ramos"]];
var LOJA_B = [[3101, "Parque", "Broa", 5, 5], [3102, "Parque", "Sonho", 2, 6.5], [3103, "Estação", "Pão francês", 30, 0.8]];
var PED = [[9001, "C-1", 3], [9002, "C-3", 1], [9003, "C-2", 4], [9004, "C-1", 2], [9005, "C-4", 5]], CLIS = [["C-1", "Suzano"], ["C-2", "Mogi das Cruzes"], ["C-3", "Poá"], ["C-4", "Ferraz de Vasconcelos"]];
var PRC = [["Broa", 5], ["Pão francês", 0.8], ["Rosca", 9.9], ["Sonho", 6.5], ["Pão de queijo", 1.2]];
function cidade(c) { for (var i = 0; i < CLIS.length; i++) if (CLIS[i][0] === c) return CLIS[i][1]; return null; }
function preco(p) { for (var i = 0; i < PRC.length; i++) if (PRC[i][0] === p) return PRC[i][1]; return null; }
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }

var N = 0;
// um obstáculo: origem PistaN em B4 (+ ApoioN em H4); E = o resultado que a consulta tem que carregar; opc.extra = conferência a mais (lugar, atualização)
function pq(e, t, keys, cab, rows, E, opc) {
  opc = opc || {}; var n = ++N, nome = "Pista" + n, ap = opc.apoio;
  var O = { e: e, fim: 4 + Math.max(rows.length, ap ? ap.rows.length : 0) + 2, t: t, keys: keys, foco: "B5", cabPropria: true,
    monta: async function (H, ctx) {
      await poeOrigem(H, ctx, "B4", nome, cab, rows, opc.txt);
      if (ap) await poeOrigem(H, ctx, "H4", "Apoio" + n, ap.cab, ap.rows, ap.txt);
      H.r("B3").values = [["📋 Tabela " + nome + (ap ? "  ·  Tabela Apoio" + n + " (em H4)" : "")]]; H.r("B3").format.font.bold = true; H.r("B3").format.font.color = "#1F618D";
      if (opc.monta) await opc.monta(H, ctx, nome);
    },
    confere: async function (H, ctx) {
      var L = await tabelasAluno(ctx, !!opc.lugar);
      var bons = L.filter(function (x) { return mesmaTabela(x.V, opc.alvo ? opc.alvo() : E); });
      if (!bons.length) { if (opc.antes) await opc.antes(H, ctx, L, nome); return false; }
      return opc.extra ? !!(await opc.extra(H, ctx, bons, nome)) : true;
    } };
  return O;
}
var ATU = { n: 0 };
var OBST = [
  // 1 · IMPORTAR, CARREGAR E ATUALIZAR
  pq(0, "CARREGAR: traga a Tabela Pista1 pelo Power Query (Dados › Da Tabela/Intervalo) e carregue (Fechar e Carregar).", ["Dados", "Da Tabela/Intervalo", "·", "Fechar e Carregar"], CABD, D, D),
  pq(0, "CARREGAR NO LUGAR: traga a Pista2 e carregue NESTA aba, com o canto em J4 (Fechar e Carregar Para… › Tabela › Planilha Existente).", ["Fechar e Carregar Para…", "Tabela", "Planilha Existente", "J4"], CABD, D, D,
    { lugar: true, extra: async function (H, ctx, bons) { var alvo = u.desloca("J4", H.off); return bons.some(function (x) { var p = String(x.end).split("!"); return p.length === 2 && p[1].replace(/\$/g, "").split(":")[0] === alvo && /PISTA NINJA E21/.test(p[0]); }); } }),
  pq(0, "ATUALIZAR: traga a Pista3 e carregue. O PALCO vai pôr o pedido 3007 na origem: aperte Ctrl+Alt+F5 até ele chegar.", ["?"], CABD, D, D,
    { monta: async function () { ATU.n = 0; }, alvo: function () { return ATU.n ? D.concat([NOVA]) : D; },
      extra: async function (H, ctx, bons, nome) { if (ATU.n) return true; ATU.n = 1; ctx.workbook.tables.getItem(nome).rows.add(null, [NOVA]); await ctx.sync(); return false; } }),
  // 2 · REMOVER COLUNAS
  pq(1, "SEM O PREÇO: traga a Pista4 e remova a coluna PREÇO (clique no título › Delete).", ["clique em PREÇO", "Delete", "·", "Fechar e Carregar"], CABD, D, D.map(function (l) { return l.slice(0, 4); })),
  pq(1, "SÓ DUAS: traga a Pista5 e fique só com PEDIDO e QTD (selecione as duas › Remover Outras Colunas).", ["PEDIDO", "Ctrl+clique em QTD", "Remover Colunas", "Remover Outras Colunas"], CABD, D, D.map(function (l) { return [l[0], l[3]]; })),
  pq(1, "NA ORDEM CERTA: traga a Pista6 e fique só com PRODUTO e LOJA, nessa ordem (PRODUTO primeiro).", ["?"], CABD, D, D.map(function (l) { return [l[2], l[1]]; })),
  // 3 · TIPOS DE DADOS
  pq(2, "VALOR É NÚMERO: traga a Pista7 e troque o tipo de VALOR para Número Decimal (ícone ABC do título).", ["ícone ABC de VALOR", "Número Decimal"], ["DATA", "PRODUTO", "QTD", "VALOR"], TXT3,
    TXT3.map(function (l) { return [l[0], l[1], l[2], num(l[3])]; }), { txt: [0, 2, 3] }),
  pq(2, "DATA É DATA: traga a Pista8 e troque DATA para o tipo Data.", ["ícone ABC de DATA", "Data"], ["DATA", "PRODUTO", "QTD", "VALOR"], TXT3,
    TXT3.map(function (l) { return [dataTxt(l[0]), l[1], l[2], l[3]]; }), { txt: [0, 2, 3] }),
  pq(2, "TUDO NO TIPO: traga a Pista9 com DATA como Data, QTD como Número Inteiro e VALOR como Número Decimal.", ["?"], ["DATA", "PRODUTO", "QTD", "VALOR"], TXT3,
    TXT3.map(function (l) { return [dataTxt(l[0]), l[1], +l[2], num(l[3])]; }), { txt: [0, 2, 3] }),
  // 4 · TEXTO
  pq(3, "APARAR: traga a Pista10 e tire os espaços das pontas de CLIENTE (Transformar › Formatar › Aparar).", ["Transformar", "Formatar", "Aparar"], ["PEDIDO", "CLIENTE"], CLI, CLI.map(function (l) { return [l[0], l[1].trim()]; })),
  pq(3, "MAIÚSCULAS: traga a Pista11 e deixe o CÓDIGO todo em maiúsculas (Formatar › MAIÚSCULAS).", ["Transformar", "Formatar", "MAIÚSCULAS"], ["Nº", "CÓDIGO"], COD, COD.map(function (l) { return [l[0], l[1].toUpperCase()]; })),
  pq(3, "SUBSTITUIR: traga a Pista12 e troque \"Ctr\" por \"Centro\" na coluna LOJA (Transformar › Substituir Valores).", ["?"], ["PEDIDO", "LOJA", "VALOR"], LOJ, LOJ.map(function (l) { return [l[0], l[1] === "Ctr" ? "Centro" : l[1], l[2]]; })),
  // 5 · LINHAS
  pq(4, "MAIS DE 5: traga a Pista13 e fique só com os pedidos de QTD maior que 5 (seta de QTD › Filtros de Número › É Maior Que).", ["seta de QTD", "Filtros de Número", "É Maior Que", "5"], CABD, D, D.filter(function (l) { return l[3] > 5; })),
  pq(4, "SEM LINHAS VAZIAS: traga a Pista14 e tire as linhas em branco (Página Inicial › Remover Linhas › Remover Linhas em Branco).", ["Remover Linhas", "Remover Linhas em Branco"], ["PEDIDO", "LOJA", "QTD"], BRANCO, BRANCO.filter(function (l) { return l[0] !== ""; })),
  pq(4, "SÓ OS VÁLIDOS: traga a Pista15 sem os CANCELADO e sem as linhas repetidas.", ["?"], ["PEDIDO", "LOJA", "STATUS", "VALOR"], STAT, distintas(STAT.filter(function (l) { return l[2] !== "CANCELADO"; }))),
  // 6 · DIVIDIR E COLUNAS NOVAS
  pq(5, "DIVIDIR: traga a Pista16 e separe NOME em nome e sobrenome (Dividir Coluna › Por Delimitador › Espaço).", ["Dividir Coluna", "Por Delimitador", "Espaço"], ["Nº", "NOME"], NOMES, NOMES.map(function (l) { var p = l[1].split(" "); return [l[0], p[0], p[1]]; })),
  pq(5, "TOTAL: traga a Pista17 e crie a coluna TOTAL = [QTD]*[PREÇO] (Adicionar Coluna › Coluna Personalizada).", ["Adicionar Coluna", "Coluna Personalizada", "=[QTD]*[PREÇO]"], CABD, D, D.map(function (l) { return l.concat([l[3] * l[4]]); })),
  pq(5, "ATACADO OU VAREJO: traga a Pista18 e crie a coluna TIPO: \"ATACADO\" quando QTD for 10 ou mais, senão \"VAREJO\" (Coluna Condicional).", ["?"], CABD, D, D.map(function (l) { return l.concat([l[3] >= 10 ? "ATACADO" : "VAREJO"]); })),
  // 7 · AGRUPAR POR
  pq(6, "QUANTOS POR LOJA: traga a Pista19 e conte os pedidos de cada LOJA (Agrupar Por › Contar Linhas).", ["Agrupar Por", "LOJA", "Contar Linhas"], CABD, D, agrupa(D, 1, function (g) { return g.length; })),
  pq(6, "QTD POR LOJA: traga a Pista20 e some a QTD de cada LOJA (Agrupar Por › Soma de QTD).", ["Agrupar Por", "LOJA", "Soma", "QTD"], CABD, D, agrupa(D, 1, function (g) { return soma(g.map(function (l) { return l[3]; })); })),
  pq(6, "FATURAMENTO POR PRODUTO: traga a Pista21 e faça o total vendido (QTD × PREÇO) de cada PRODUTO.", ["?"], CABD, D, agrupa(D, 2, function (g) { return soma(g.map(function (l) { return l[3] * l[4]; })); })),
  // 8 · JUNTAR CONSULTAS
  pq(7, "ACRESCENTAR: a Pista22 é da loja A e a Apoio22 da loja B. Junte as duas numa lista só (Acrescentar Consultas).", ["Apoio22: Apenas Conexão", "·", "Pista22", "Acrescentar Consultas", "Apoio22"], CABD, D, D.concat(LOJA_B),
    { apoio: { cab: CABD, rows: LOJA_B } }),
  pq(7, "MESCLAR: traga a Pista23 com a CIDADE de cada cliente, que está na Apoio23 (Mesclar Consultas pela coluna CLIENTE e expanda CIDADE).", ["Apoio23: Apenas Conexão", "·", "Pista23", "Mesclar Consultas", "CLIENTE com CLIENTE", "expandir CIDADE"],
    ["PEDIDO", "CLIENTE", "QTD"], PED, PED.map(function (l) { return l.concat([cidade(l[1])]); }), { apoio: { cab: ["CLIENTE", "CIDADE"], rows: CLIS } }),
  pq(7, "O PREÇO QUE FALTAVA: os pedidos da Pista24 não têm preço. Traga o PREÇO da Apoio24 e crie TOTAL = QTD × PREÇO.", ["?"], ["PEDIDO", "PRODUTO", "QTD"], D.map(function (l) { return [l[0], l[2], l[3]]; }),
    D.map(function (l) { return [l[0], l[2], l[3], preco(l[2]), l[3] * preco(l[2])]; }), { apoio: { cab: ["PRODUTO", "PREÇO"], rows: PRC } })
];
if (PALCO.teste) PALCO.teste.pista21 = { OBST: OBST, D: D, ATU: ATU, NOVA: NOVA };

return {
  cod: 21, obst: OBST,
  estacoes: ["IMPORTAR E ATUALIZAR", "REMOVER COLUNAS", "TIPOS DE DADOS", "TEXTO", "LINHAS", "DIVIDIR E COLUNAS NOVAS", "AGRUPAR POR", "JUNTAR CONSULTAS"],
  emo: ["📥", "✂️", "🔣", "🔤", "🧹", "➕", "🧮", "🔗"],
  regra: "Cada obstáculo tem a sua tabela de origem (PistaN). Faça a consulta no Power Query e carregue: o PALCO procura o resultado entre as tabelas carregadas. Tabela digitada não vale, e quando a origem é igual à do obstáculo anterior você pode continuar a mesma consulta.",
  aviso: { ic: "📬", t: "Desafio: O MALOTE DAS LOJAS", d: "Na Padaria Pão da Serra, as lojas mandam malotes de dados sujos três vezes por dia. Você grava a receita de cada malote no Power Query uma vez só, e o PALCO entrega os malotes novos: você só aperta Atualizar Tudo.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Malote das Lojas (🎧 use fone)." }
};
