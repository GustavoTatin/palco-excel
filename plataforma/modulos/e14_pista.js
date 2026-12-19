// PALCO EXCEL · Encontro 14 · PISTA NINJA DE TABELAS E DEFESAS (motor comum: motor.js; leitura em PALCO.e14tab, do e14.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. Tabelas e nomes valem para a pasta inteira: cada obstáculo usa nomes só dele.
// Validação conferida pelo próprio Excel: o PALCO escreve um valor de teste, lê se a regra aceitou (dataValidation.valid) e devolve o que estava lá.
// Proteção: o PALCO confere e tira a proteção (por isso o aluno protege SEM senha).
var u = PALCO.motor.u, I = PALCO.e14tab;
function sa(t) { return I.sa(t); }
function perto(a, b) { return typeof a === "number" && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)); }
var CAB = ["CÓDIGO", "ITEM", "CATEGORIA", "QTD", "PREÇO"];

// almoxarifado em B4:F(4+n), cru (sem cabeçalho colorido: a tabela pinta o próprio)
function T(n, ini, o) {
  var f = 4 + n;
  return Object.assign({ fim: f + 3, vals: n ? [["B3", [["ALMOXARIFADO DO PORTO"]]], ["B4:F4", [CAB]], ["B5:F" + f, I.itens(n, ini)]] : [], nf: n ? [["F5:F" + f, "\"R$\" #,##0.00"]] : [], foco: "B4" }, o);
}
// o bloco já nasce tabela (com coluna extra vazia, se pedir)
function TAB(n, ini, extra, o) {
  var f = 4 + n, c = extra ? "G" : "F";
  return T(n, ini, Object.assign({ vals: [["B3", [["ALMOXARIFADO DO PORTO"]]], ["B4:" + c + "4", [CAB.concat(extra ? [extra] : [])]], ["B5:F" + f, I.itens(n, ini)]],
    monta: async function (H, ctx) { H.ws.tables.add(H.r("B4:" + c + f), true); await ctx.sync(); if (o.depois) await o.depois(H, ctx); } }, o));
}
async function tabs(H, ctx) { return I.tabelas(H, ctx, 30); }
function achaTab(nome, fim) { return async function (H, ctx) { return (await tabs(H, ctx)).some(function (x) { return (!nome || sa(x.nome) === sa(nome)) && x.l1 === 4 + H.off && x.l2 >= fim + H.off && x.c1 === 1 && x.c2 >= 5; }); }; }
// coluna G da tabela: fórmula com referência estruturada e valor esperado a partir de E (QTD) e F (PREÇO); D é a CATEGORIA
function colG(esp) {
  return async function (H, ctx) {
    var r = H.r("D5:G14"); r.load("values,formulas"); await ctx.sync();
    return r.values.every(function (l, i) { var e = esp(l[1], l[2]), f = String(r.formulas[i][3]); return /\[/.test(f) && (typeof e === "number" ? perto(l[3], e) : sa(l[3]) === sa(e)); });
  };
}
async function totais(H, ctx) { var x = (await tabs(H, ctx))[0]; if (!x || !x.totais) return null; var tr = x.t.getTotalRowRange(), d = x.t.getDataBodyRange(); tr.load("values,formulas"); d.load("values"); await ctx.sync(); return { x: x, v: tr.values[0], f: tr.formulas[0], d: d.values }; }
function sub(f, cods) { var m = /SUBTOTAL\((\d+)/i.exec(String(f)); return !!m && cods.indexOf(+m[1]) >= 0; }
async function fatiadores(H, ctx) { var ss = H.ws.slicers; ss.load("items/caption,items/name,items/isFilterCleared"); await ctx.sync(); return ss.items; }
async function nomeEm(H, ctx, n, a) { var x = await I.nome(ctx, n, H.ws); return !!x && x.end === u.desloca(a, H.off); }
function criaNomes(L) { return async function (H, ctx) { for (var i = 0; i < L.length; i++) { await I.apagaNome(ctx, L[i][0]); ctx.workbook.names.add(L[i][0], H.r(L[i][1])); } await ctx.sync(); }; }
// testa a regra de validação com valores: [[célula, valor, deve aceitar?]] e devolve o que estava lá
function testa(area, casos, prep) {
  return async function (H, ctx) {
    var g = H.r(area); g.load("values"); await ctx.sync(); var antes = g.values, ok = true;
    try { if (prep) { await prep(H, ctx); } for (var i = 0; i < casos.length && ok; i++) ok = (await I.aceita(H, ctx, casos[i][0], casos[i][1])) === casos[i][2]; }
    finally { g.values = antes; await ctx.sync(); }
    return ok;
  };
}
// proteção: confere com a planilha trancada e destranca
function protege(teste) { return async function (H, ctx) { var p = await I.protegida(H, ctx); if (!p.sim) return false; var ok = await teste(H, ctx, p.op); await I.solta(H, ctx); return ok; }; }
function livre(a) { return async function (H, ctx) { return (await I.travada(H, ctx, a)) === false; }; }
function presa(a) { return async function (H, ctx) { return (await I.travada(H, ctx, a)) === true; }; }

var OBST = [
  // 1 · TABELAS (Ctrl+Alt+T e nome)
  T(8, 0, { e: 0, t: "Transforme a lista B4:F12 em TABELA, com cabeçalhos.", keys: ["B4", "Ctrl+Alt+T", "Minha tabela tem cabeçalhos ☑", "OK"], confere: achaTab(null, 12) }),
  T(10, 1, { e: 0, t: "Transforme B4:F14 em tabela e dê a ela o nome Caixas.", keys: ["Ctrl+Alt+T", "Design da Tabela", "Nome da Tabela"], confere: achaTab("Caixas", 14) }),
  T(10, 2, { e: 0, t: "A lista B4:F14 tem que virar a tabela Pallets, inteira (nenhuma linha nem coluna de fora).", keys: ["?"], confere: achaTab("Pallets", 14) }),
  // 2 · COLUNA CALCULADA
  TAB(10, 3, "TOTAL", { e: 1, t: "Coluna calculada: em G5, =[@QTD]*[@PREÇO] e Enter (a coluna se preenche sozinha).", keys: ["G5", "=[@QTD]*[@PREÇO]", "Enter"], confere: colG(function (q, p) { return q * p; }) }),
  TAB(10, 4, "COM IMPOSTO", { e: 1, t: "COM IMPOSTO (G) = PREÇO da linha com 10% a mais, numa coluna calculada.", keys: ["G5", "=[@PREÇO]*1,1"], confere: colG(function (q, p) { return p * 1.1; }) }),
  TAB(10, 5, "SITUAÇÃO", { e: 1, t: "SITUAÇÃO (G): REPOR quando a QTD da linha for menor que 10, senão OK. Coluna calculada.", keys: ["?"], confere: colG(function (q) { return q < 10 ? "REPOR" : "OK"; }) }),
  // 3 · LINHA DE TOTAIS E ESTILO
  TAB(10, 6, null, { e: 2, t: "Ligue a Linha de Totais e mostre a SOMA da QTD.", keys: ["Ctrl+Shift+T", "QTD", "▼", "Soma"],
    confere: async function (H, ctx) { var z = await totais(H, ctx); return !!z && sub(z.f[3], [9, 109]) && perto(z.v[3], z.d.reduce(function (s, l) { return s + l[3]; }, 0)); } }),
  TAB(10, 7, null, { e: 2, t: "Na Linha de Totais: a MÉDIA do PREÇO (e nada de média digitada).", keys: ["Ctrl+Shift+T", "PREÇO", "▼", "Média"],
    confere: async function (H, ctx) { var z = await totais(H, ctx); return !!z && sub(z.f[4], [1, 101]) && perto(z.v[4], z.d.reduce(function (s, l) { return s + l[4]; }, 0) / z.d.length); } }),
  TAB(10, 8, null, { e: 2, t: "Troque o estilo da tabela, destaque a Primeira Coluna e conte os ITENS na Linha de Totais.", keys: ["?"],
    confere: async function (H, ctx) { var z = await totais(H, ctx); return !!z && z.x.estilo !== "TableStyleMedium2" && z.x.primeira === true && sub(z.f[1], [2, 3, 102, 103]) && z.v[1] === z.d.length; } }),
  // 4 · SEGMENTAÇÃO E FILTRO
  TAB(10, 9, null, { e: 3, t: "Insira uma Segmentação de Dados da CATEGORIA.", keys: ["Inserir", "Segmentação de Dados", "CATEGORIA ☑"],
    confere: async function (H, ctx) { return (await fatiadores(H, ctx)).some(function (s) { return /categ/i.test(s.caption + " " + s.name); }); } }),
  TAB(10, 10, null, { e: 3, t: "Pela Segmentação da CATEGORIA, deixe à vista só PINTURA.", keys: ["Segmentação de Dados", "CATEGORIA", "PINTURA"],
    confere: async function (H, ctx) {
      // a 1ª segmentação da aba é a que sobrou do obstáculo anterior: confere as linhas DESTE bloco (só PINTURA à vista)
      if (!(await fatiadores(H, ctx)).some(function (s) { return /categ/i.test(s.caption + " " + s.name); })) return false;
      var d = H.r("D5:D14"); d.load("values"); var ls = u.serie(10, function (i) { var r = H.r("D" + (5 + i)); r.load("rowHidden"); return r; }); await ctx.sync();
      return d.values.every(function (l, i) { return ls[i].rowHidden === (sa(l[0]) !== "pintura"); });
    } }),
  TAB(10, 11, null, { e: 3, t: "Pelo botão de filtro do cabeçalho, mostre só os itens com QTD MAIOR que 20.", keys: ["?"],
    confere: async function (H, ctx) {
      var d = H.r("E5:E14"); d.load("values"); var ls = u.serie(10, function (i) { var r = H.r("E" + (5 + i)); r.load("rowHidden"); return r; }); await ctx.sync();
      return d.values.every(function (l, i) { return ls[i].rowHidden === !(l[0] > 20); });
    } }),
  // 5 · NOMES DA SELEÇÃO
  T(0, 0, { e: 4, t: "Crie os nomes ALUGUEL, ENERGIA e AGUA a partir de B5:C7.", keys: ["B5:C7", "Ctrl+Shift+F3", "Coluna esquerda ☑"], fim: 9,
    vals: [["B4:C4", [["CONTA", "VALOR"]]], ["B5:C7", [["ALUGUEL", 3200], ["ENERGIA", 840], ["AGUA", 310]]]], nf: [["C5:C7", "\"R$\" #,##0.00"]], foco: "B5",
    confere: async function (H, ctx) { return (await nomeEm(H, ctx, "ALUGUEL", "C5")) && (await nomeEm(H, ctx, "ENERGIA", "C6")) && (await nomeEm(H, ctx, "AGUA", "C7")); } }),
  T(0, 0, { e: 4, t: "Cada coluna de B4:D8 vira um nome com o título dela (JANEIRO, FEVEREIRO, MARCO).", keys: ["B4:D8", "Ctrl+Shift+F3", "Linha superior ☑"], fim: 10,
    vals: [["B4:D8", [["JANEIRO", "FEVEREIRO", "MARCO"], [120, 98, 143], [87, 110, 95], [64, 71, 88], [140, 132, 151]]]], foco: "B4",
    confere: async function (H, ctx) { return (await nomeEm(H, ctx, "JANEIRO", "B5:B8")) && (await nomeEm(H, ctx, "FEVEREIRO", "C5:C8")) && (await nomeEm(H, ctx, "MARCO", "D5:D8")); } }),
  T(10, 12, { e: 4, t: "Dê o nome ESTOQUE_ATUAL à coluna de QTD (E5:E14) e use o nome numa SOMA em H5.", keys: ["?"], foco: "E5",
    confere: async function (H, ctx) { var h = H.r("H5"); h.load("values,formulas"); var e = H.r("E5:E14"); e.load("values"); await ctx.sync();
      return (await nomeEm(H, ctx, "ESTOQUE_ATUAL", "E5:E14")) && /ESTOQUE_ATUAL/i.test(String(h.formulas[0][0])) && perto(h.values[0][0], e.values.reduce(function (s, l) { return s + l[0]; }, 0)); } }),
  // 6 · NOMES NAS FÓRMULAS E GERENCIADOR
  T(0, 0, { e: 5, t: "Em D5: a conta da caixa com os nomes já criados, =QTD_CAIXA*PRECO_CAIXA.", keys: ["D5", "=QTD_CAIXA*PRECO_CAIXA", "Enter"], fim: 9,
    vals: [["B4:C4", [["PARÂMETRO", "VALOR"]]], ["B5:C6", [["QTD_CAIXA", 24], ["PRECO_CAIXA", 7.5]]], ["D4", [["CONTA"]]]], nomes: [["QTD_CAIXA", "C5"], ["PRECO_CAIXA", "C6"]], foco: "D5",
    confere: async function (H, ctx) { var d = H.r("D5"); d.load("values,formulas"); await ctx.sync(); var f = String(d.formulas[0][0]); return /QTD_CAIXA/i.test(f) && /PRECO_CAIXA/i.test(f) && perto(d.values[0][0], 180); } }),
  T(0, 0, { e: 5, t: "O nome COMISSAO aponta para a célula errada (C6). Pelo Gerenciador de Nomes, faça-o apontar para C5.", keys: ["Ctrl+F3", "COMISSAO", "Refere-se a", "C5"], fim: 9,
    vals: [["B4:C4", [["PARÂMETRO", "VALOR"]]], ["B5:C6", [["COMISSÃO", 0.05], ["valor antigo", 0.5]]]], nf: [["C5:C6", "0%"]], nomes: [["COMISSAO", "C6"]], foco: "B5",
    confere: async function (H, ctx) { return nomeEm(H, ctx, "COMISSAO", "C5"); } }),
  TAB(10, 13, null, { e: 5, t: "Crie o nome COLUNA_QTD para a coluna QTD da tabela Lote6 e some com ele em H5: =SOMA(COLUNA_QTD).", keys: ["?"],
    depois: async function (H, ctx) { var x = (await tabs(H, ctx))[0]; if (x) x.t.name = "Lote6"; },
    confere: async function (H, ctx) { var n = await I.nome(ctx, "COLUNA_QTD", H.ws), h = H.r("H5"), e = H.r("E5:E14"); h.load("values,formulas"); e.load("values"); await ctx.sync();
      return !!n && /\[QTD\]/i.test(n.formula) && /COLUNA_QTD/i.test(String(h.formulas[0][0])) && perto(h.values[0][0], e.values.reduce(function (s, l) { return s + l[0]; }, 0)); } }),
  // 7 · VALIDAÇÃO (lista de nome, dependente, personalizada)
  T(0, 0, { e: 6, t: "Em C5:C14, lista suspensa com a fonte =SETORES (o nome já existe).", keys: ["C5:C14", "Validação de Dados", "Lista", "=SETORES"], fim: 15,
    vals: [["B4:C4", [["PEDIDO", "SETOR"]]], ["H4:H8", [["SETORES"], ["Compras"], ["Oficina"], ["Doca"], ["Escritório"]]]], nomes: [["SETORES", "H5:H8"]], foco: "C5",
    confere: async function (H, ctx) { var d = await I.dv(H, ctx, "C5:C14"); return /list/.test(d.tipo) && /SETORES/i.test(d.fonte); } }),
  T(0, 0, { e: 6, t: "Em C5:C14, a lista de PRODUTO depende do TIPO da mesma linha (os nomes FRIOS, SECOS e GRANEL já existem).", keys: ["C5:C14", "Lista", "=INDIRETO(B5)"], fim: 15,
    vals: [["B4:C4", [["TIPO", "PRODUTO"]]], ["H4:J7", [["FRIOS", "SECOS", "GRANEL"], ["Queijo", "Arroz", "Milho"], ["Iogurte", "Feijão", "Trigo"], ["Manteiga", "Macarrão", "Soja"]]]],
    nomes: [["FRIOS", "H5:H7"], ["SECOS", "I5:I7"], ["GRANEL", "J5:J7"]], foco: "C5",
    confere: async function (H, ctx) { var d = await I.dv(H, ctx, "C5:C14"); if (!/list/.test(d.tipo)) return false;
      return testa("B12:C14", [["C12", "Trigo", true], ["C13", "Arroz", true], ["C14", "Queijo", true], ["C14", "Soja", false]], async function (H2) { H2.r("B12:B14").values = [["GRANEL"], ["SECOS"], ["FRIOS"]]; })(H, ctx); } }),
  T(8, 14, { e: 6, t: "Em B5:B16, nenhum CÓDIGO pode se repetir (B13:B16 são para códigos novos). Alerta Parar.", keys: ["?"], fim: 18,
    confere: async function (H, ctx) { var d = await I.dv(H, ctx, "B5:B16"); if (!/custom/.test(d.tipo)) return false;
      var b = H.r("B5:B6"); b.load("values"); await ctx.sync();
      return testa("B13:B16", [["B16", b.values[0][0], false], ["B13", b.values[1][0], false], ["B16", "NOVO77", true]])(H, ctx); } }),
  // 8 · PROTEÇÃO
  T(10, 15, { e: 7, t: "Proteja a planilha (sem senha): ninguém mexe em nada.", keys: ["Revisão", "Proteger Planilha", "OK"], confere: protege(async function () { return true; }) }),
  T(10, 16, { e: 7, t: "Deixe livres só QTD e PREÇO (E5:F14) e proteja a planilha, sem senha.", keys: ["E5:F14", "Ctrl+1", "Proteção", "Bloqueada ☐", "·", "Proteger Planilha"],
    monta: async function (H) { H.r("E5:F14").format.fill.color = "#FFF8E6"; },
    confere: protege(async function (H, ctx) { return (await livre("E5:F14")(H, ctx)) && (await presa("B5:D14")(H, ctx)); }) }),
  T(10, 0, { e: 7, t: "Só a QTD (E5:E14) aceita digitação, e o filtro (AutoFiltro) continua funcionando com a planilha protegida. Sem senha.", keys: ["?"],
    confere: protege(async function (H, ctx, op) { return op.allowAutoFilter === true && (await livre("E5:E14")(H, ctx)) && (await presa("F5:F14")(H, ctx)) && (await presa("B5:D14")(H, ctx)); }) })
];
if (PALCO.teste) PALCO.teste.pista14 = { OBST: OBST };

return {
  cod: 14, obst: OBST,
  estacoes: ["TABELAS", "COLUNA CALCULADA", "TOTAIS E ESTILO", "SEGMENTAÇÃO E FILTRO", "NOMES DA SELEÇÃO", "NOMES NAS FÓRMULAS", "VALIDAÇÃO", "PROTEÇÃO"],
  emo: ["🗂️", "🧮", "➕", "🔘", "🏷️", "📛", "🚧", "🔒"],
  regra: "O PALCO lê as tabelas, os nomes e as regras da pasta. Validação ele testa de verdade: escreve um valor, vê se a regra recusou e devolve o que estava. Proteção, sempre SEM senha: ele confere e destranca.",
  aviso: { ic: "⚓", t: "Desafio: O PORTO BLINDADO", d: "Você vai blindar a alfândega do Porto de Santa Brisa. A cada maré, o PALCO manda navios legítimos e contrabandistas: os seus comandos decidem quem atraca.",
    msg: "Próxima parada: a Reflexão e depois o desafio do Porto Blindado." }
};
