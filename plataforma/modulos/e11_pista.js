// PALCO EXCEL · Encontro 11 · PISTA NINJA DE BUSCA E VALIDAÇÃO (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. A primeira estação revisa outra aba e $ (E06) com a aba CATÁLOGO E11.
var u = PALCO.motor.u;
function S(a, m, d) { return PALCO.serial(a, m, d); }
function col(v) { return v.map(function (x) { return [x]; }); }
function nl(v, pre) { return v.map(function (x, i) { return [(pre || "Item ") + (i + 1)].concat(x); }); }
function busca(t, k, c) { for (var i = 0; i < t.length; i++) if (u.igual(t[i][0], k)) return t[i][c]; return null; }
// O motor desloca nos textos tudo o que parece endereço (B a M + número): "E11" do nome da aba e o "D7" de A2:D7 andavam com o bloco
// (a tarefa mostrava "CATÁLOGO E15 (A2:D11)"). Um espaço de largura zero depois da letra esconde os dois do deslocamento, sem mudar o que se lê.
var CAT_T = "CATÁLOGO E\u200B11", TAB_T = "A2:D\u200B7";
// O Excel devolve os limites da validação como fórmula em texto ("=1", "=46023"): numF tira o "=" antes de comparar.
function numF(f) {
  if (typeof f === "number") return f;
  var s = String(f == null ? "" : f).trim().replace(/^=/, "").replace(/\s+/g, "");
  if (/^-?\d+([.,]\d+)?$/.test(s)) return Number(s.replace(",", "."));
  var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s); if (m) return S(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); if (m) return S(+m[3], +m[2], +m[1]);
  m = /^(?:_XLFN\.)?(?:DATE|DATA)\((\d{4})[,;](\d{1,2})[,;](\d{1,2})\)$/i.exec(s); if (m) return S(+m[1], +m[2], +m[3]);
  return NaN;
}
function faixa(t, x) { var r = null; t.forEach(function (l) { if (x >= l[0]) r = l[1]; }); return r; }

var CAT = [["A10", "Parafuso", 0.35, 500], ["A20", "Porca", 0.2, 800], ["A30", "Arruela", 0.12, 1200], ["B10", "Rebite", 0.28, 300], ["B20", "Bucha", 0.45, 450], ["C10", "Prego", 0.08, 2000]];
var APOIO = { aba: "CATÁLOGO E11", vals: [["A1:D7", [["CÓDIGO", "PRODUTO", "PREÇO", "ESTOQUE"]].concat(CAT)]], cab: "A1:D1", larg: ["A:D", 80] };
var QC = ["A20", "C10", "A10", "B20", "A30", "B10"], QQ = [100, 50, 200, 30, 10, 400];
var ALU = [[1001, "Ana"], [1002, "Bia"], [1003, "Caio"], [1004, "Davi"], [1005, "Eva"], [1006, "Gil"], [1007, "Igor"], [1008, "Lara"]], QA = [1004, 1001, 1008, 1006, 1002, 1007];
var MERC = [["X1", "Arroz 5kg", 27.9], ["X2", "Feijão 1kg", 8.5], ["X3", "Óleo 900ml", 7.2], ["X4", "Café 500g", 18.9], ["X5", "Açúcar 1kg", 4.8], ["X6", "Leite 1L", 5.3], ["X7", "Macarrão", 4.2], ["X8", "Sal 1kg", 2.5]], QM = ["X4", "X1", "X8", "X2", "X6", "X3"];
var DDD = [[11, "São Paulo"], [21, "Rio de Janeiro"], [31, "Belo Horizonte"], [41, "Curitiba"], [51, "Porto Alegre"], [61, "Brasília"], [71, "Salvador"], [81, "Recife"]], QD = [41, 11, 71, 81, 21, 61];
var PROD = [["P01", "Caneta", 2.5, 120], ["P02", "Caderno", 18.9, 40], ["P03", "Mochila", 129.9, 8], ["P04", "Lápis", 1.2, 300], ["P05", "Estojo", 24.5, 25], ["P06", "Régua", 3.8, 60]], QP = ["P02", "P05", "P04"];
var QA8 = [1003, 1008, 1001, 1005, 1007, 1002, 1006, 1004];
var FUNC = [[201, "Ana", 2800], [202, "Bia", 3100], [203, "Caio", 2450], [204, "Davi", 5200], [205, "Eva", 3900], [206, "Gil", 2700], [207, "Igor", 4100], [208, "Lara", 3300]], QF = [205, 201, 208, 203, 207, 202];
var FRETE = [[0, 10], [1, 25], [5, 40], [10, 60]], PESO = [0.2, 1.5, 4.99, 5, 7, 12];
var DESC = [[0, 0], [10, 0.05], [50, 0.1], [100, 0.15]], QTD = [5, 10, 49, 50, 99, 150];
var CONC = [[0, "E"], [5, "D"], [6, "C"], [7.5, "B"], [9, "A"]], NOT = [4.9, 5, 6.5, 7.5, 8.9, 10];
var TAM = [["P", "M", "G", "GG"], [29.9, 34.9, 39.9, 44.9]], QT = ["M", "GG", "P", "G"];
var META = [["JAN", "FEV", "MAR", "ABR"], [1000, 1200, 900, 1500]], QME = ["MAR", "JAN", "ABR", "FEV"];
var TAR = [[0, 10, 50, 100], [5, 12, 30, 50]], QK = [3, 10, 75, 200];
var ESQ = [["Ana", "F-10"], ["Bia", "F-20"], ["Caio", "F-30"], ["Davi", "F-40"], ["Eva", "F-50"], ["Gil", "F-60"]], QE = ["F-30", "F-10", "F-60", "F-20", "F-50", "F-40"];
var QN = ["P02", "P09", "P06", "P11", "P01", "P04"];
var MAIL = [["Ana", "RH", "ana@empresa.com"], ["Bia", "TI", "bia@empresa.com"], ["Caio", "Vendas", "caio@empresa.com"], ["Davi", "TI", "davi@empresa.com"], ["Eva", "Compras", "eva@empresa.com"], ["Gil", "RH", "gil@empresa.com"]];
var QML = ["davi@empresa.com", "ze@empresa.com", "ana@empresa.com", "eva@empresa.com", "bia@empresa.com", "rui@empresa.com"];
var SETORES = ["Vendas", "RH", "TI", "Compras", "Financeiro"];
var PRECOS = [["Caneta", 2.5], ["Caderno", 18.9], ["Mochila", 129.9], ["Lápis", 1.2], ["Estojo", 24.5], ["Régua", 3.8]];
var TURMA = [["Ana", "1º A", 8.5], ["Bia", "1º B", 7], ["Caio", "1º A", 9.5], ["Davi", "1º C", 6], ["Eva", "1º B", 10], ["Gil", "1º C", 5.5]];
var CIDADE = [["Suzano", 1.5], ["Mogi", 2], ["Poá", 1.8], ["Ferraz", 1.7], ["Biritiba", 2.6]];
function vertical(H, a1, a2) { H.r(a1).format.font.bold = true; H.r(a1).format.fill.color = "#E8EEF6"; H.r(a2).format.fill.color = "#001838"; H.r(a2).format.font.color = "#FFFFFF"; }
async function listaOk(H, ctx, a, fonte) { var dv = await u.validacao(H, ctx, a); return String(dv.type).toLowerCase() === "list" && u.fonteLista(dv) === u.desloca(fonte, H.off); }
async function ler(H, ctx, a) { var r = H.r(a); r.load("values,formulas"); await ctx.sync(); return r; }

var OBST = [
  // 1 · REVISÃO: OUTRA ABA E JANELAS
  { e: 0, fim: 10, apoio: APOIO, t: "PRODUTO DO CATÁLOGO: C5:C10 = PROCV do código de B na tabela da aba " + CAT_T + " (" + TAB_T + ", travada), coluna 2.", keys: ["=PROCV(", "B5", ";", "guia CATÁLOGO E11", "A2:D7", "F4", ";2;0)"],
    cab: ["B4:C4", ["CÓDIGO", "PRODUTO"]], vals: [["B5:B10", col(QC)]], grade: "B5:C10", viva: [["C5:C10", "VLOOKUP(B5,'CATÁLOGO E11'!$A$2:$D$7,2,FALSE)", "t"]],
    conf: [{ a: "C5:C10", v: function (i) { return busca(CAT, QC[i], 1); }, fn: "VLOOKUP", re: /CAT[AÁ]LOGO/ }] },
  { e: 0, fim: 10, apoio: APOIO, t: "TOTAL DO PEDIDO: D5:D10 = QTD × PREÇO, com o PREÇO buscado no " + CAT_T + " (coluna 3, tabela travada).", keys: ["=", "C5", "*PROCV(", "B5", ";", "CATÁLOGO E11 › A2:D7", "F4", ";3;0)"],
    cab: ["B4:D4", ["CÓDIGO", "QTD", "TOTAL"]], vals: [["B5:C10", QC.map(function (c, i) { return [c, QQ[i]]; })]], grade: "B5:D10", viva: [["D5:D10", "C5*VLOOKUP(B5,'CATÁLOGO E11'!$A$2:$D$7,3,FALSE)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return QQ[i] * busca(CAT, QC[i], 2); }, fn: "VLOOKUP", re: /CAT[AÁ]LOGO/ }] },
  { e: 0, fim: 10, apoio: APOIO, t: "ESTOQUE: C5:C10 = ESTOQUE de cada código (coluna 4 do " + CAT_T + "). Dica: Exibir › Nova Janela e Organizar Tudo mostram as duas abas lado a lado.", keys: ["?"],
    cab: ["B4:C4", ["CÓDIGO", "ESTOQUE"]], vals: [["B5:B10", col(QC)]], grade: "B5:C10", viva: [["C5:C10", "VLOOKUP(B5,'CATÁLOGO E11'!$A$2:$D$7,4,FALSE)", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { return busca(CAT, QC[i], 3); }, fn: "VLOOKUP", re: /CAT[AÁ]LOGO/ }] },
  // 2 · PROCV EXATO
  { e: 1, fim: 12, t: "NOME PELA MATRÍCULA: D5:D10 = PROCV da matrícula de C na tabela G5:H12 (coluna 2, exata).", keys: ["=PROCV(", "C5", ";", "G5:H12", "F4", ";2;0)"],
    cab: ["B4:D4", ["PROVA", "MATRÍCULA", "NOME"]], vals: [["B5:C10", nl(col(QA), "Prova ")], ["G4:H4", [["MATRÍCULA", "NOME"]]], ["G5:H12", ALU]], grade: "B5:D10", viva: [["D5:D10", "VLOOKUP(C5,$G$5:$H$12,2,FALSE)", "t"]],
    conf: [{ a: "D5:D10", v: function (i) { return busca(ALU, QA[i], 1); }, fn: "VLOOKUP" }] },
  { e: 1, fim: 12, t: "PREÇO DO MERCADO: D5:D10 = PROCV do código de C na tabela G5:I12, coluna 3 (preço).", keys: ["=PROCV(", "C5", ";", "G5:I12", "F4", ";3;0)"],
    cab: ["B4:D4", ["CARRINHO", "CÓDIGO", "PREÇO"]], vals: [["B5:C10", nl(col(QM), "Item ")], ["G4:I4", [["CÓDIGO", "PRODUTO", "PREÇO"]]], ["G5:I12", MERC]], grade: "B5:D10", viva: [["D5:D10", "VLOOKUP(C5,$G$5:$I$12,3,FALSE)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return busca(MERC, QM[i], 2); }, fn: "VLOOKUP" }] },
  { e: 1, fim: 12, t: "CIDADE PELO DDD: D5:D10 = cidade de cada DDD de C, pela tabela G5:H12.", keys: ["?"],
    cab: ["B4:D4", ["LIGAÇÃO", "DDD", "CIDADE"]], vals: [["B5:C10", nl(col(QD), "Ligação ")], ["G4:H4", [["DDD", "CIDADE"]]], ["G5:H12", DDD]], grade: "B5:D10", viva: [["D5:D10", "VLOOKUP(C5,$G$5:$H$12,2,FALSE)", "t"]],
    conf: [{ a: "D5:D10", v: function (i) { return busca(DDD, QD[i], 1); }, fn: "VLOOKUP" }] },
  // 3 · A COLUNA CERTA E O $
  { e: 2, fim: 10, t: "FICHA DO PRODUTO: D5:F7 = PRODUTO (col. 2), PREÇO (col. 3) e ESTOQUE (col. 4) de cada código de C, tabela H5:K10 travada.", keys: ["=PROCV(", "C5", ";", "H5:K10", "F4", ";2;0)", "·", ";3;0)", "·", ";4;0)"],
    cab: ["B4:F4", ["PEDIDO", "CÓDIGO", "PRODUTO", "PREÇO", "ESTOQUE"]], vals: [["B5:C7", nl(col(QP), "Pedido ")], ["H4:K4", [["CÓDIGO", "PRODUTO", "PREÇO", "ESTOQUE"]]], ["H5:K10", PROD]], grade: "B5:F7",
    viva: [["D5:D7", "VLOOKUP(C5,$H$5:$K$10,2,FALSE)", "t"], ["E5:E7", "VLOOKUP(C5,$H$5:$K$10,3,FALSE)", "n"], ["F5:F7", "VLOOKUP(C5,$H$5:$K$10,4,FALSE)", "n"]],
    conf: [{ a: "D5:D7", v: function (i) { return busca(PROD, QP[i], 1); }, fn: "VLOOKUP" }, { a: "E5:E7", v: function (i) { return busca(PROD, QP[i], 2); }, fn: "VLOOKUP" }, { a: "F5:F7", v: function (i) { return busca(PROD, QP[i], 3); }, fn: "VLOOKUP" }] },
  { e: 2, fim: 12, t: "COPIAR SEM QUEBRAR: D5:D12 = nome de cada matrícula, com a tabela G5:H12 travada ($) antes de copiar.", keys: ["=PROCV(", "C5", ";", "G5:H12", "F4", ";2;0)", "duplo clique na alça"],
    cab: ["B4:D4", ["SALA", "MATRÍCULA", "NOME"]], vals: [["B5:C12", nl(col(QA8), "Sala ")], ["G4:H4", [["MATRÍCULA", "NOME"]]], ["G5:H12", ALU]], grade: "B5:D12", viva: [["D5:D12", "VLOOKUP(C5,$G$5:$H$12,2,FALSE)", "t"]],
    conf: [{ a: "D5:D12", v: function (i) { return busca(ALU, QA8[i], 1); }, fn: "VLOOKUP", re: /\$G\$\d+:\$H\$\d+/ }] },
  { e: 2, fim: 12, t: "DUAS INFORMAÇÕES: D5:D10 = NOME e E5:E10 = SALÁRIO de cada matrícula, pela tabela G5:I12.", keys: ["?"],
    cab: ["B4:E4", ["CRACHÁ", "MATRÍCULA", "NOME", "SALÁRIO"]], vals: [["B5:C10", nl(col(QF), "Crachá ")], ["G4:I4", [["MATRÍCULA", "NOME", "SALÁRIO"]]], ["G5:I12", FUNC]], grade: "B5:E10",
    viva: [["D5:D10", "VLOOKUP(C5,$G$5:$I$12,2,FALSE)", "t"], ["E5:E10", "VLOOKUP(C5,$G$5:$I$12,3,FALSE)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return busca(FUNC, QF[i], 1); }, fn: "VLOOKUP" }, { a: "E5:E10", v: function (i) { return busca(FUNC, QF[i], 2); }, fn: "VLOOKUP" }] },
  // 4 · FAIXAS (APROXIMADA)
  { e: 3, fim: 10, t: "FRETE POR PESO: D5:D10 = frete pela tabela de faixas G5:H8 (PROCV com VERDADEIRO).", keys: ["=PROCV(", "C5", ";", "G5:H8", "F4", ";2;", "VERDADEIRO", ")"],
    cab: ["B4:D4", ["PACOTE", "PESO (kg)", "FRETE"]], vals: [["B5:C10", nl(col(PESO), "Pacote ")], ["G4:H4", [["A PARTIR DE", "FRETE"]]], ["G5:H8", FRETE]], grade: "B5:D10", viva: [["D5:D10", "VLOOKUP(C5,$G$5:$H$8,2,TRUE)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return faixa(FRETE, PESO[i]); }, fn: "VLOOKUP", re: /,2(,TRUE|,1)?\)/ }] },
  { e: 3, fim: 10, t: "DESCONTO PROGRESSIVO: D5:D10 = % de desconto pela QTD, com as faixas de G5:H8.", keys: ["=PROCV(", "C5", ";", "G5:H8", "F4", ";2;1)"],
    cab: ["B4:D4", ["PEDIDO", "QTD", "DESCONTO"]], vals: [["B5:C10", nl(col(QTD), "Pedido ")], ["G4:H4", [["A PARTIR DE", "DESCONTO"]]], ["G5:H8", DESC]], nf: [["H5:H8", "0%"], ["D5:D10", "0%"]], grade: "B5:D10", viva: [["D5:D10", "VLOOKUP(C5,$G$5:$H$8,2,TRUE)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return faixa(DESC, QTD[i]); }, fn: "VLOOKUP", re: /,2(,TRUE|,1)?\)/ }] },
  { e: 3, fim: 10, t: "CONCEITO PELA NOTA: D5:D10 = conceito de cada nota pelas faixas de G5:H9.", keys: ["?"],
    cab: ["B4:D4", ["ALUNO", "NOTA", "CONCEITO"]], vals: [["B5:C10", nl(col(NOT), "Aluno ")], ["G4:H4", [["A PARTIR DE", "CONCEITO"]]], ["G5:H9", CONC]], grade: "B5:D10", viva: [["D5:D10", "VLOOKUP(C5,$G$5:$H$9,2,TRUE)", "t"]],
    conf: [{ a: "D5:D10", v: function (i) { return faixa(CONC, NOT[i]); }, fn: "VLOOKUP", re: /,2(,TRUE|,1)?\)/ }] },
  // 5 · PROCH
  { e: 4, fim: 12, t: "PREÇO POR TAMANHO: D9:D12 = preço de cada tamanho pela tabela horizontal C5:F6 (PROCH exato).", keys: ["=PROCH(", "C9", ";", "C5:F6", "F4", ";2;0)"],
    vals: [["B5:F6", [["TAMANHO"].concat(TAM[0]), ["PREÇO"].concat(TAM[1])]], ["B8:D8", [["PEDIDO", "TAMANHO", "PREÇO"]]], ["B9:C12", nl(col(QT), "Pedido ")]], grade: "B9:D12",
    monta: function (H) { vertical(H, "B5:B6", "C5:F5"); H.r("B8:D8").format.font.bold = true; }, viva: [["D9:D12", "HLOOKUP(C9,$C$5:$F$6,2,FALSE)", "n"]],
    conf: [{ a: "D9:D12", v: function (i) { return TAM[1][TAM[0].indexOf(QT[i])]; }, fn: "HLOOKUP" }] },
  { e: 4, fim: 12, t: "META DO MÊS: D9:D12 = meta de cada mês pela linha 2 da tabela C5:F6 (PROCH).", keys: ["=PROCH(", "C9", ";", "C5:F6", "F4", ";2;0)"],
    vals: [["B5:F6", [["MÊS"].concat(META[0]), ["META"].concat(META[1])]], ["B8:D8", [["LOJA", "MÊS", "META"]]], ["B9:C12", nl(col(QME), "Loja ")]], grade: "B9:D12",
    monta: function (H) { vertical(H, "B5:B6", "C5:F5"); H.r("B8:D8").format.font.bold = true; }, viva: [["D9:D12", "HLOOKUP(C9,$C$5:$F$6,2,FALSE)", "n"]],
    conf: [{ a: "D9:D12", v: function (i) { return META[1][META[0].indexOf(QME[i])]; }, fn: "HLOOKUP" }] },
  { e: 4, fim: 12, t: "TARIFA POR DISTÂNCIA: D9:D12 = tarifa de cada viagem pelas faixas de km da tabela horizontal C5:F6.", keys: ["?"],
    vals: [["B5:F6", [["A PARTIR DE (km)"].concat(TAR[0]), ["TARIFA"].concat(TAR[1])]], ["B8:D8", [["VIAGEM", "km", "TARIFA"]]], ["B9:C12", nl(col(QK), "Viagem ")]], grade: "B9:D12",
    monta: function (H) { vertical(H, "B5:B6", "C5:F5"); H.r("B8:D8").format.font.bold = true; }, viva: [["D9:D12", "HLOOKUP(C9,$C$5:$F$6,2,TRUE)", "n"]],
    conf: [{ a: "D9:D12", v: function (i) { return faixa(TAR[0].map(function (k, j) { return [k, TAR[1][j]]; }), QK[i]); }, fn: "HLOOKUP", re: /,2(,TRUE|,1)?\)/ }] },
  // 6 · PROCX
  { e: 5, fim: 10, semLO: true, t: "BUSCA À ESQUERDA: D5:D10 = nome do dono de cada crachá de C (o código está em H, o nome em G).", keys: ["=PROCX(", "C5", ";", "H5:H10", "F4", ";", "G5:G10", "F4", ")"],
    cab: ["B4:D4", ["PORTA", "CRACHÁ", "NOME"]], vals: [["B5:C10", nl(col(QE), "Porta ")], ["G4:H4", [["NOME", "CRACHÁ"]]], ["G5:H10", ESQ]], grade: "B5:D10", viva: [["D5:D10", "XLOOKUP(C5,$H$5:$H$10,$G$5:$G$10)", "t"]],
    conf: [{ a: "D5:D10", v: function (i) { return ESQ.filter(function (x) { return x[1] === QE[i]; })[0][0]; }, fn: "XLOOKUP" }] },
  { e: 5, fim: 10, semLO: true, t: "NÃO CADASTRADO: D5:D10 = produto de cada código, ou \"NÃO CADASTRADO\" quando ele não existe (PROCX).", keys: ["=PROCX(", "C5", ";", "G5:G10", ";", "H5:H10", ";", "\"NÃO CADASTRADO\"", ")"],
    cab: ["B4:D4", ["LEITURA", "CÓDIGO", "PRODUTO"]], vals: [["B5:C10", nl(col(QN), "Leitura ")], ["G4:H4", [["CÓDIGO", "PRODUTO"]]], ["G5:H10", PROD.map(function (p) { return [p[0], p[1]]; })]], grade: "B5:D10",
    viva: [["D5:D10", "XLOOKUP(C5,$G$5:$G$10,$H$5:$H$10,\"NÃO CADASTRADO\")", "t"]],
    conf: [{ a: "D5:D10", v: function (i) { return busca(PROD, QN[i], 1) || "NÃO CADASTRADO"; }, fn: "XLOOKUP" }] },
  { e: 5, fim: 10, semLO: true, t: "QUEM É PELO E-MAIL: D5:D10 = nome de quem tem o e-mail de C (o e-mail está em I, o nome em G); \"?\" se não achar.", keys: ["?"],
    cab: ["B4:D4", ["MENSAGEM", "E-MAIL", "NOME"]], vals: [["B5:C10", nl(col(QML), "Msg ")], ["G4:I4", [["NOME", "SETOR", "E-MAIL"]]], ["G5:I10", MAIL]], grade: "B5:D10",
    viva: [["D5:D10", "XLOOKUP(C5,$I$5:$I$10,$G$5:$G$10,\"?\")", "t"]],
    conf: [{ a: "D5:D10", v: function (i) { var m = MAIL.filter(function (x) { return x[2] === QML[i]; })[0]; return m ? m[0] : "?"; }, fn: "XLOOKUP" }] },
  // 7 · VALIDAÇÃO DE DADOS
  { e: 6, fim: 10, semLO: true, t: "LISTA DE SETORES: em C5:C10, Validação de Dados › Lista com os setores de G5:G9; depois escolha um setor em C5.", keys: ["C5:C10", "Dados", "Validação", "Lista", "Fonte: G5:G9", "Alt+↓"],
    cab: ["B4:C4", ["FUNCIONÁRIO", "SETOR"]], vals: [["B5:B10", col(["Ana", "Bia", "Caio", "Davi", "Eva", "Gil"])], ["G4", [["SETORES"]]], ["G5:G9", col(SETORES)]], grade: "B5:C10", alvo: "C5:C10", foco: "C5",
    extra: async function (H, ctx) { var r = await ler(H, ctx, "C5"); return (await listaOk(H, ctx, "C5:C10", "G5:G9")) && SETORES.some(function (s) { return u.igual(r.values[0][0], s); }); } },
  { e: 6, fim: 10, semLO: true, t: "NOTA DE 1 A 10: em C5:C10, aceite só números inteiros de 1 a 10; depois escreva 7 em C5.", keys: ["Validação", "Número inteiro", "entre 1 e 10", "·", "7"],
    cab: ["B4:C4", ["JURADO", "NOTA"]], vals: [["B5:B10", col(["Jurado 1", "Jurado 2", "Jurado 3", "Jurado 4", "Jurado 5", "Jurado 6"])]], grade: "B5:C10", alvo: "C5:C10", foco: "C5",
    extra: async function (H, ctx) { var dv = await u.validacao(H, ctx, "C5:C10"), r = await ler(H, ctx, "C5"); try { var w = dv.rule.wholeNumber;
      return String(dv.type).toLowerCase() === "wholenumber" && /between/i.test(w.operator) && numF(w.formula1) === 1 && numF(w.formula2) === 10 && r.values[0][0] === 7; } catch (e) { return false; } } },
  { e: 6, fim: 10, semLO: true, t: "SÓ DATAS DE 2026: em C5:C10, aceite só datas entre 01/01/2026 e 31/12/2026, com Alerta de erro no estilo Parar e uma mensagem.", keys: ["?"],
    cab: ["B4:C4", ["TAREFA", "PRAZO"]], vals: [["B5:B10", col(["Tarefa 1", "Tarefa 2", "Tarefa 3", "Tarefa 4", "Tarefa 5", "Tarefa 6"])]], nf: [["C5:C10", "dd/mm/yyyy"]], grade: "B5:C10", alvo: "C5:C10", foco: "C5",
    extra: async function (H, ctx) { var dv = await u.validacao(H, ctx, "C5:C10"); try { var d = dv.rule.date;
      function eh(f, a, m, dd) { return numF(f) === S(a, m, dd); }
      return String(dv.type).toLowerCase() === "date" && /between/i.test(d.operator) && eh(d.formula1, 2026, 1, 1) && eh(d.formula2, 2026, 12, 31) && dv.errorAlert.showAlert && /stop/i.test(dv.errorAlert.style) && String(dv.errorAlert.message || "").length > 0; } catch (e) { return false; } } },
  // 8 · A LISTA QUE CONSULTA
  { e: 7, fim: 10, semLO: true, t: "VITRINE: C5 = lista suspensa dos produtos (G5:G10); D5 = preço do produto escolhido (PROCX ou PROCV na tabela G5:H10).", keys: ["C5", "Validação", "Lista", "G5:G10", "·", "D5", "=PROCX(", "C5", ";", "G5:G10", ";", "H5:H10", ")"],
    cab: ["B4:D4", ["", "ESCOLHA", "PREÇO"]], vals: [["G4:H4", [["PRODUTO", "PREÇO"]]], ["G5:H10", PRECOS]], alvo: ["C5", "D5"], foco: "C5",
    extra: async function (H, ctx) { var r = await ler(H, ctx, "C5:D5"), p = busca(PRECOS, r.values[0][0], 1);
      return (await listaOk(H, ctx, "C5", "G5:G10")) && p != null && u.eF(r.formulas[0][1]) && u.igual(r.values[0][1], p) && /XLOOKUP|VLOOKUP/.test(u.norm(r.formulas[0][1])); } },
  { e: 7, fim: 10, semLO: true, t: "BOLETIM: C5 = lista dos alunos (G5:G10); D5 = TURMA e E5 = NOTA do aluno escolhido (tabela G5:I10).", keys: ["C5", "Lista", "·", "=PROCX(", "C5", ";", "G5:G10", ";", "H5:H10", ")", "·", "I5:I10"],
    cab: ["B4:E4", ["", "ALUNO", "TURMA", "NOTA"]], vals: [["G4:I4", [["ALUNO", "TURMA", "NOTA"]]], ["G5:I10", TURMA]], alvo: ["C5", "D5:E5"], foco: "C5",
    extra: async function (H, ctx) { var r = await ler(H, ctx, "C5:E5"), a = r.values[0][0];
      return (await listaOk(H, ctx, "C5", "G5:G10")) && busca(TURMA, a, 1) != null && u.eF(r.formulas[0][1]) && u.eF(r.formulas[0][2]) && u.igual(r.values[0][1], busca(TURMA, a, 1)) && u.igual(r.values[0][2], busca(TURMA, a, 2)); } },
  { e: 7, fim: 10, semLO: true, t: "ENTREGA: C5 = lista das cidades (G5:G9); D5 = frete por kg da cidade escolhida; E5 = PESO (B5) × frete.", keys: ["?"],
    cab: ["B4:E4", ["PESO (kg)", "CIDADE", "R$/kg", "FRETE"]], vals: [["B5", [[12]]], ["G4:H4", [["CIDADE", "R$/kg"]]], ["G5:H9", CIDADE]], alvo: ["C5", "D5:E5"], foco: "C5",
    extra: async function (H, ctx) { var r = await ler(H, ctx, "C5:E5"), f = busca(CIDADE, r.values[0][0], 1);
      return (await listaOk(H, ctx, "C5", "G5:G9")) && f != null && u.eF(r.formulas[0][1]) && u.igual(r.values[0][1], f) && u.eF(r.formulas[0][2]) && u.igual(r.values[0][2], 12 * f); } }
];
if (PALCO.teste) PALCO.teste.pista11 = { OBST: OBST, numF: numF };

return {
  cod: 11, obst: OBST,
  estacoes: ["REVISÃO: OUTRA ABA E JANELAS", "PROCV EXATO", "A COLUNA CERTA E O $", "FAIXAS (APROXIMADA)", "PROCH", "PROCX", "VALIDAÇÃO DE DADOS", "A LISTA QUE CONSULTA"],
  emo: ["🗂️", "🎯", "📌", "📶", "↔️", "🔙", "🛡️", "🔽"],
  regra: "Só vale FÓRMULA de busca (a resposta digitada não passa); nas estações 7 e 8 a validação de dados também é conferida.",
  aviso: { ic: "🎨", t: "Desafio O LABORATÓRIO DE CORES", d: "Agora é com você: envase as 10 latas da fábrica de tintas. Cada lata se monta com buscas no catálogo do Fornecedor (PROCV, PROCH e PROCX), a ficha se defende do Estagiário com validação, e o caminhão do lote novo embaralha o catálogo: as latas têm que acompanhar sozinhas.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Laboratório de Cores." }
};
