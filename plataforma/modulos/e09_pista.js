// PALCO EXCEL · Encontro 09 · PISTA NINJA DE CRITÉRIOS E CORES (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
var u = PALCO.motor.u;
function nl(v, pre) { return v.map(function (x, i) { return [(pre || "Item ") + (i + 1), x]; }); }
var ALUNOS = ["Ana", "Bia", "Caio", "Davi", "Eva", "Gil", "Igor", "Lara", "Rui", "Theo"];
function nomes(v) { return v.map(function (x, i) { return [ALUNOS[i], x]; }); }

var PRES = ["P", "P", "F", "P", "F", "P", "P", "P", "F", "P"], NOTA10 = [10, 7, 0, 10, 5, 10, 0, 8, 9, 10];
var VENC = ["Leões", "Águias", "Leões", "Empate", "Leões", "Águias", "Leões", "Empate", "Águias", "Leões"];
var GASTO = [["Mercado", 250], ["Transporte", 80], ["Lazer", 120], ["Mercado", 310], ["Transporte", 95], ["Mercado", 180], ["Lazer", 60], ["Transporte", 40], ["Mercado", 90], ["Lazer", 200]];
var HORAS = [["Ana", 8], ["Davi", 6], ["Ana", 4], ["Bia", 8], ["Davi", 7], ["Ana", 5], ["Bia", 3], ["Davi", 8], ["Ana", 2], ["Bia", 6]];
var TIME = [["Azul", 12], ["Verde", 8], ["Azul", 15], ["Verde", 10], ["Amarelo", 9], ["Azul", 7], ["Verde", 14], ["Amarelo", 11], ["Azul", 5], ["Verde", 6]];
var SETOR = [["Vendas", 500], ["RH", 200], ["TI", 350], ["Vendas", 420], ["Compras", 150], ["TI", 280], ["RH", 180], ["Vendas", 390], ["Compras", 210], ["TI", 300], ["RH", 90], ["Compras", 120]];
var CAT = ["Bebida", "Lanche", "Doce", "Bebida", "Fruta", "Lanche", "Bebida", "Doce", "Bebida", "Fruta", "Lanche", "Bebida"];
var VEND = [["Ana", 100], ["Bia", 250], ["Caio", 80], ["Ana", 300], ["Bia", 120], ["Ana", 50], ["Caio", 400], ["Bia", 60], ["Ana", 210], ["Caio", 90], ["Bia", 300], ["Ana", 40]];
var V50 = [30, 75, 50, 120, 45, 90, 51, 10, 200, 49], IDADES = [15, 18, 22, 17, 30, 18, 12, 25, 16, 40], FX = [15, 18, 22, 31, 30, 45, 19, 29, 17, 30];
var TURMA = [["A", 8], ["B", 6], ["A", 7], ["B", 9], ["A", 5], ["B", 7], ["A", 10], ["B", 8], ["A", 6], ["B", 5]], ZEROS = [0, 120, 0, 80, 200, 0, 100, 0, 60, 40];
var BEB = [["Café", 5], ["Chá", 4], ["Suco", 7], ["Café", 6], ["Suco", 8], ["Chá", 3], ["Café", 5.5], ["Suco", 6.5], ["Chá", 4.5], ["Café", 4.5], ["Suco", 7.5], ["Chá", 5]];
var UF = ["SP-01", "RJ-02", "SP-03", "MG-04", "SP-05", "RJ-06", "BA-07", "SP-08", "RS-09", "SP-10"];
var AZUL = [["Caneta azul", 10], ["Lápis", 25], ["Caneta preta", 8], ["Pasta azul", 4], ["Borracha", 30], ["Caderno azul", 12], ["Régua", 15], ["Mochila azul-marinho", 2], ["Cola", 20], ["Estojo verde", 6]];
var NOM4 = ["Ana", "Bia", "Davi", "Gil", "Caio", "Lara", "Rui", "Igor", "Eva", "Theo"];
var CID = ["Suzano", "Mogi", "Suzano", "Poá", "Mogi", "Ferraz", "Suzano", "Poá", "Biritiba", "Mogi"];
var PADA = [["Pão", 8], ["Leite", 6], ["Café", 15], ["Pão", 4], ["Café", 12], ["Leite", 6], ["Pão", 8], ["Queijo", 20], ["Café", 10], ["Pão", 4]];
var NOTAS = [7, 5.5, 8, 4, 9, 6, 3.5, 10, 6.5, 5];
function soma(l, f) { return l.filter(f).reduce(function (s, x) { return s + x[1]; }, 0); }
function conta(l, f) { return l.filter(f).length; }

var OBST = [
  // 1 · CONT.SE
  { e: 0, fim: 14, t: "CHAMADA: G5 = quantos \"P\" (presentes) em C5:C14; G6 = quantos \"F\".", keys: ["=CONT.SE(", "C5:C14", ";\"P\")"],
    cab: ["B4:C4", ["ALUNO", "PRESENÇA"]], vals: [["B5:C14", nomes(PRES)], ["F5:F6", [["presentes"], ["faltas"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "COUNTIF($C$5:$C$14,\"P\")", "n"], ["G6", "COUNTIF($C$5:$C$14,\"F\")", "n"]], conf: [{ a: "G5:G6", v: [[7], [3]], fn: "COUNTIF" }] },
  { e: 0, fim: 14, t: "NOTA DEZ: G5 = quantas notas 10; G6 = quantas notas 0 (critério número não precisa de aspas).", keys: ["=CONT.SE(", "C5:C14", ";10)"],
    cab: ["B4:C4", ["ALUNO", "NOTA"]], vals: [["B5:C14", nomes(NOTA10)], ["F5:F6", [["notas 10"], ["notas 0"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "COUNTIF($C$5:$C$14,10)", "n"], ["G6", "COUNTIF($C$5:$C$14,0)", "n"]], conf: [{ a: "G5:G6", v: [[4], [2]], fn: "COUNTIF" }] },
  { e: 0, fim: 14, t: "CAMPEONATO: G5 = vitórias dos Leões; G6 = quantos jogos terminaram em Empate.", keys: ["?"],
    cab: ["B4:C4", ["JOGO", "VENCEDOR"]], vals: [["B5:C14", nl(VENC, "Jogo ")], ["F5:F6", [["Leões"], ["empates"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "COUNTIF($C$5:$C$14,\"Leões\")", "n"], ["G6", "COUNTIF($C$5:$C$14,\"Empate\")", "n"]], conf: [{ a: "G5:G6", v: [[5], [2]], fn: "COUNTIF" }] },
  // 2 · SOMASE
  { e: 1, fim: 14, t: "GASTOS DO MÊS: G5 = total gasto com Mercado; G6 = total com Transporte.", keys: ["=SOMASE(", "B5:B14", ";\"Mercado\";", "C5:C14", ")"],
    cab: ["B4:C4", ["CATEGORIA", "VALOR"]], vals: [["B5:C14", GASTO], ["F5:F6", [["Mercado"], ["Transporte"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "SUMIF($B$5:$B$14,\"Mercado\",$C$5:$C$14)", "n"], ["G6", "SUMIF($B$5:$B$14,\"Transporte\",$C$5:$C$14)", "n"]], conf: [{ a: "G5:G6", v: [[830], [215]], fn: "SUMIF" }] },
  { e: 1, fim: 14, t: "BANCO DE HORAS: G5 = horas da Ana; G6 = horas do Davi.", keys: ["=SOMASE(", "…", "\"Ana\"", "…"],
    cab: ["B4:C4", ["NOME", "HORAS"]], vals: [["B5:C14", HORAS], ["F5:F6", [["Ana"], ["Davi"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "SUMIF($B$5:$B$14,\"Ana\",$C$5:$C$14)", "n"], ["G6", "SUMIF($B$5:$B$14,\"Davi\",$C$5:$C$14)", "n"]], conf: [{ a: "G5:G6", v: [[19], [21]], fn: "SUMIF" }] },
  { e: 1, fim: 14, t: "GINCANA: G5 = pontos do time Azul; G6 = pontos do Verde.", keys: ["?"],
    cab: ["B4:C4", ["TIME", "PONTOS"]], vals: [["B5:C14", TIME], ["F5:F6", [["Azul"], ["Verde"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "SUMIF($B$5:$B$14,\"Azul\",$C$5:$C$14)", "n"], ["G6", "SUMIF($B$5:$B$14,\"Verde\",$C$5:$C$14)", "n"]], conf: [{ a: "G5:G6", v: [[39], [38]], fn: "SUMIF" }] },
  // 3 · CRITÉRIO NA CÉLULA ($)
  { e: 2, fim: 16, t: "RESUMO POR SETOR: G5:G8 = SOMASE com o setor de F5:F8; trave os intervalos e copie para baixo.", keys: ["=SOMASE(", "B5:B16", "F4", ";", "F5", ";", "C5:C16", "F4", ")"],
    cab: ["B4:C4", ["SETOR", "VALOR"]], vals: [["B5:C16", SETOR], ["F5:F8", [["Vendas"], ["RH"], ["TI"], ["Compras"]]]], grade: "B5:C16", alvo: "G5:G8",
    viva: [["G5:G8", "SUMIF($B$5:$B$16,F5,$C$5:$C$16)", "n"]], conf: [{ a: "G5:G8", v: [[1310], [470], [930], [480]], fn: "SUMIF", re: /\$B\$\d+:\$B\$\d+/ }] },
  { e: 2, fim: 16, t: "CARDÁPIO: G5:G8 = quantos itens de cada categoria de F5:F8 (CONT.SE travado).", keys: ["=CONT.SE(", "B5:B16", "F4", ";", "F5", ")"],
    cab: ["B4:C4", ["CATEGORIA", "ITEM"]], vals: [["B5:C16", CAT.map(function (c, i) { return [c, "Item " + (i + 1)]; })], ["F5:F8", [["Bebida"], ["Lanche"], ["Doce"], ["Fruta"]]]], grade: "B5:C16", alvo: "G5:G8",
    viva: [["G5:G8", "COUNTIF($B$5:$B$16,F5)", "n"]], conf: [{ a: "G5:G8", v: [[5], [3], [2], [2]], fn: "COUNTIF", re: /\$B\$\d+:\$B\$\d+/ }] },
  { e: 2, fim: 16, t: "RESUMO DUPLO: G5:G7 = total de cada vendedor de F5:F7 e H5:H7 = quantas vendas ele fez.", keys: ["?"],
    cab: ["B4:C4", ["VENDEDOR", "VALOR"]], vals: [["B5:C16", VEND], ["F5:F7", [["Ana"], ["Bia"], ["Caio"]]], ["G4:H4", [["TOTAL", "VENDAS"]]]], grade: "B5:C16", alvo: "G5:H7",
    viva: [["G5:G7", "SUMIF($B$5:$B$16,F5,$C$5:$C$16)", "n"], ["H5:H7", "COUNTIF($B$5:$B$16,F5)", "n"]],
    conf: [{ a: "G5:G7", v: [[700], [730], [570]], fn: "SUMIF" }, { a: "H5:H7", v: [[5], [4], [3]], fn: "COUNTIF" }] },
  // 4 · OPERADOR E &
  { e: 3, fim: 14, t: "ACIMA DE 50: G5 = quantos valores maiores que 50; G6 = soma deles.", keys: ["=CONT.SE(", "C5:C14", ";\">50\")"],
    cab: ["B4:C4", ["ITEM", "VALOR"]], vals: [["B5:C14", nl(V50)], ["F5:F6", [["quantos > 50"], ["soma > 50"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "COUNTIF($C$5:$C$14,\">50\")", "n"], ["G6", "SUMIF($C$5:$C$14,\">50\")", "n"]], conf: [{ a: "G5", v: 5, fn: "COUNTIF" }, { a: "G6", v: 536, fn: "SUMIF" }] },
  { e: 3, fim: 14, t: "IDADE MÍNIMA: G5 = quantos têm idade MAIOR OU IGUAL ao LIMITE de G4; G6 = quantos estão abaixo dele (use \">=\"&G4).", keys: ["=CONT.SE(", "C5:C14", ";\">=\"", "&", "G4", ")"],
    cab: ["B4:C4", ["NOME", "IDADE"]], vals: [["B5:C14", nomes(IDADES)], ["F4:G4", [["LIMITE", 18]]], ["F5:F6", [["a partir do limite"], ["abaixo"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "COUNTIF($C$5:$C$14,\">=\"&$G$4)", "n"], ["G6", "COUNTIF($C$5:$C$14,\"<\"&$G$4)", "n"]], conf: [{ a: "G5:G6", v: [[6], [4]], fn: "COUNTIF", re: /&/ }] },
  { e: 3, fim: 14, t: "FAIXA: G5 = quantas idades estão entre 18 e 30, contando as duas pontas.", keys: ["?"],
    cab: ["B4:C4", ["NOME", "IDADE"]], vals: [["B5:C14", nomes(FX)], ["F5", [["de 18 a 30"]]]], grade: "B5:C14", alvo: "G5",
    viva: [["G5", "COUNTIF($C$5:$C$14,\">=18\")-COUNTIF($C$5:$C$14,\">30\")", "n"]], conf: [{ a: "G5", v: 6, re: /COUNTIFS?\(/ }] },
  // 5 · MÉDIASE
  { e: 4, fim: 14, t: "MÉDIA POR TURMA: G5 = média da turma A; G6 = média da turma B.", keys: ["=MÉDIASE(", "B5:B14", ";\"A\";", "C5:C14", ")"],
    cab: ["B4:C4", ["TURMA", "NOTA"]], vals: [["B5:C14", TURMA], ["F5:F6", [["turma A"], ["turma B"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "AVERAGEIF($B$5:$B$14,\"A\",$C$5:$C$14)", "n"], ["G6", "AVERAGEIF($B$5:$B$14,\"B\",$C$5:$C$14)", "n"]], conf: [{ a: "G5:G6", v: [[7.2], [7]], fn: "AVERAGEIF" }] },
  { e: 4, fim: 14, t: "SEM OS ZEROS: G5 = MÉDIA de todas as vendas; G6 = média só das vendas maiores que 0 (MÉDIASE).", keys: ["=MÉDIA(", "·", "=MÉDIASE(", "C5:C14", ";\">0\")"],
    cab: ["B4:C4", ["DIA", "VENDAS"]], vals: [["B5:C14", nl(ZEROS, "Dia ")], ["F5:F6", [["média geral"], ["média sem zeros"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "AVERAGE($C$5:$C$14)", "n"], ["G6", "AVERAGEIF($C$5:$C$14,\">0\")", "n"]], conf: [{ a: "G5", v: 60, fn: "AVERAGE" }, { a: "G6", v: 100, fn: "AVERAGEIF" }] },
  { e: 4, fim: 16, t: "PREÇO MÉDIO: G5:G7 = preço médio de cada bebida de F5:F7 (MÉDIASE travado, copiado).", keys: ["?"],
    cab: ["B4:C4", ["BEBIDA", "PREÇO"]], vals: [["B5:C16", BEB], ["F5:F7", [["Café"], ["Chá"], ["Suco"]]]], grade: "B5:C16", alvo: "G5:G7",
    viva: [["G5:G7", "AVERAGEIF($B$5:$B$16,F5,$C$5:$C$16)", "n"]], conf: [{ a: "G5:G7", v: [[5.25], [4.125], [7.25]], fn: "AVERAGEIF", re: /\$B\$\d+:\$B\$\d+.*\$C\$\d+:\$C\$\d+/ }] },
  // 6 · CURINGAS
  { e: 5, fim: 14, t: "COMEÇA COM: G5 = quantos códigos começam com SP; G6 = quantos com RJ (\"SP*\").", keys: ["=CONT.SE(", "B5:B14", ";\"SP*\")"],
    cab: ["B4:C4", ["CÓDIGO", "LOJA"]], vals: [["B5:C14", UF.map(function (c, i) { return [c, "Loja " + (i + 1)]; })], ["F5:F6", [["SP*"], ["RJ*"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "COUNTIF($B$5:$B$14,\"SP*\")", "n"], ["G6", "COUNTIF($B$5:$B$14,\"RJ*\")", "n"]], conf: [{ a: "G5:G6", v: [[5], [2]], fn: "COUNTIF", re: /\*/ }] },
  { e: 5, fim: 14, t: "TEM AZUL NO NOME: G5 = quantos produtos têm \"azul\" em qualquer lugar do nome; G6 = soma do estoque deles.", keys: ["=CONT.SE(", "B5:B14", ";\"*azul*\")", "·", "=SOMASE("],
    cab: ["B4:C4", ["PRODUTO", "ESTOQUE"]], vals: [["B5:C14", AZUL], ["F5:F6", [["quantos"], ["estoque"]]]], grade: "B5:C14", alvo: "G5:G6",
    viva: [["G5", "COUNTIF($B$5:$B$14,\"*azul*\")", "n"], ["G6", "SUMIF($B$5:$B$14,\"*azul*\",$C$5:$C$14)", "n"]], conf: [{ a: "G5", v: 4, fn: "COUNTIF", re: /\*/ }, { a: "G6", v: 28, fn: "SUMIF", re: /\*/ }] },
  { e: 5, fim: 14, t: "NOMES CURTOS: G5 = quantos nomes têm exatamente 4 letras.", keys: ["?"],
    cab: ["B4:C4", ["NOME", "TURMA"]], vals: [["B5:C14", NOM4.map(function (n, i) { return [n, i % 2 ? "B" : "A"]; })], ["F5", [["4 letras"]]]], grade: "B5:C14", alvo: "G5",
    viva: [["G5", "COUNTIF($B$5:$B$14,\"????\")", "n"]], conf: [{ a: "G5", v: 5, fn: "COUNTIF", re: /\?\?\?\?/ }] },
  // 7 · ÚNICO E CLASSIFICAR
  { e: 6, fim: 14, semLO: true, t: "LISTA SEM REPETIR: em F5, =ÚNICO(B5:B14) (deixe derramar).", keys: ["=ÚNICO(", "B5:B14", ")"],
    cab: ["B4:C4", ["CIDADE", "PEDIDO"]], vals: [["B5:C14", CID.map(function (c, i) { return [c, "Pedido " + (i + 1)]; })]], grade: "B5:C14", alvo: "F5",
    conf: [{ a: "F5", fn: "UNIQUE" }, { a: "F5:F9", f: false, v: [["Suzano"], ["Mogi"], ["Poá"], ["Ferraz"], ["Biritiba"]] }] },
  { e: 6, fim: 14, semLO: true, t: "LISTA EM ORDEM: F5 = CLASSIFICAR(ÚNICO(B5:B14)); G5 = CONT.SE(B5:B14; F5#), quantos pedidos de cada cidade.", keys: ["=CLASSIFICAR(", "ÚNICO(", "…", "·", "F5#"],
    cab: ["B4:C4", ["CIDADE", "PEDIDO"]], vals: [["B5:C14", CID.map(function (c, i) { return [c, "Pedido " + (i + 1)]; })]], grade: "B5:C14", alvo: ["F5", "G5"],
    conf: [{ a: "F5", fn: ["UNIQUE", "SORT"] }, { a: "F5:F9", f: false, v: [["Biritiba"], ["Ferraz"], ["Mogi"], ["Poá"], ["Suzano"]] }, { a: "G5", fn: "COUNTIF" }, { a: "G5:G9", f: false, v: [[1], [1], [3], [2], [3]] }] },
  { e: 6, fim: 14, semLO: true, t: "RESUMO AUTOMÁTICO: F5 = lista dos produtos sem repetir e em ordem; G5 = total vendido de cada um.", keys: ["?"],
    cab: ["B4:C4", ["PRODUTO", "VALOR"]], vals: [["B5:C14", PADA]], grade: "B5:C14", alvo: ["F5", "G5"],
    conf: [{ a: "F5", fn: ["UNIQUE", "SORT"] }, { a: "F5:F8", f: false, v: [["Café"], ["Leite"], ["Pão"], ["Queijo"]] }, { a: "G5", fn: "SUMIF" }, { a: "G5:G8", f: false, v: [[37], [12], [24], [20]] }] },
  // 8 · FORMATAÇÃO CONDICIONAL
  { e: 7, fim: 14, semLO: true, t: "REALCE: em C5:C14, destaque as notas MENORES QUE 6 (Realçar Regras das Células › É Menor do que).", keys: ["C5:C14", "Formatação Condicional", "Realçar Regras", "É Menor do que", "6"],
    cab: ["B4:C4", ["ALUNO", "NOTA"]], vals: [["B5:C14", nomes(NOTAS)]],
    extra: async function (H, ctx) { var t = await u.regrasCF(H, ctx, "C5:C14"); return t.indexOf("cellvalue") >= 0 || t.indexOf("custom") >= 0; } },
  { e: 7, fim: 14, semLO: true, t: "BARRAS E CORES: Barras de Dados em C5:C14 e Escala de Cor em D5:D14.", keys: ["Barras de Dados", "·", "Escalas de Cor"],
    cab: ["B4:D4", ["DIA", "VENDAS", "TEMPERATURA"]], vals: [["B5:D14", ZEROS.map(function (v, i) { return ["Dia " + (i + 1), v, 18 + (i * 7) % 15]; })]],
    extra: async function (H, ctx) { var c = await u.regrasCF(H, ctx, "C5:C14"), d = await u.regrasCF(H, ctx, "D5:D14"); return c.indexOf("databar") >= 0 && d.indexOf("colorscale") >= 0; } },
  { e: 7, fim: 14, semLO: true, t: "FAXINA: D5:D14 veio com Barras de Dados por engano. Limpe as regras de D5:D14 e aplique um Conjunto de Ícones.", keys: ["?"],
    cab: ["B4:D4", ["ALUNO", "NOTA", "% PRESENÇA"]], vals: [["B5:C14", nomes(NOTAS)], ["D5:D14", PRES.map(function (p, i) { return [[0.95, 0.6, 0.8, 1, 0.45, 0.9, 0.75, 0.85, 0.5, 1][i]]; })]], nf: [["D5:D14", "0%"]],
    monta: function (H) { H.barra("D5:D14", "#BC1F36"); },
    extra: async function (H, ctx) { var t = await u.regrasCF(H, ctx, "D5:D14"); return t.indexOf("iconset") >= 0 && t.indexOf("databar") < 0; } }
];
if (PALCO.teste) PALCO.teste.pista9 = { OBST: OBST };

return {
  cod: 9, obst: OBST,
  estacoes: ["CONT.SE", "SOMASE", "CRITÉRIO NA CÉLULA ($)", "OPERADOR E &", "MÉDIASE", "CURINGAS", "ÚNICO E CLASSIFICAR", "FORMATAÇÃO CONDICIONAL"],
  emo: ["🔢", "➕", "📌", "🔗", "⚖️", "🃏", "📋", "🎨"],
  regra: "Só vale FÓRMULA com a função certa; na estação 8 vale a regra de formatação condicional, conferida pelo tipo.",
  aviso: { ic: "💧", t: "Desafio O MAPA DA ÁGUA", d: "Agora é com você: desenhe o mapa de Nova Lagoa e mostre ONDE a água se perde. Cada bairro resume os hidrômetros com CONT.SE, SOMASE e MÉDIASE, a sua formatação condicional pinta a cidade, e o Prefeito manda ofícios: o mapa tem que se repintar sozinho.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Mapa da Água (🔊 som ligado: sirene e vinheta do Prefeito)." }
};
