// PALCO EXCEL · Encontro 13 · PISTA NINJA DE IMPRESSÃO (motor comum: motor.js; leitura da página em PALCO.e13imp, do e13.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. A configuração de página é da aba inteira:
// cada obstáculo pede um estado diferente do anterior da mesma estação, para nunca passar sozinho.
var u = PALCO.motor.u, I = PALCO.e13imp;
function col(v) { return v.map(function (x) { return [x]; }); }
function G(o) { o.pos = o.pos || ["H4", "M18"]; var f = async function (H, ctx) { return u.grafico(H, ctx, o); }; f.g = o; return f; }
function busca(t, k, c) { for (var i = 0; i < t.length; i++) if (u.igual(t[i][0], k)) return t[i][c]; return null; }
function pg(f) { return async function (H, ctx) { return f(await I.pagina(H, ctx), H); }; }
function cm(x) { return x / 2.54 * 72; }
function perto(a, b) { return Math.abs(a - b) < 1.5; }

// tabela de produção para os obstáculos de impressão: DATA, TURNO, MODELO, QTD, TOTAL em B4:F(4+n)
function T(n, ini, o) {
  var v = I.producao(n, ini).map(function (l) { return [l[0], l[1], l[2], l[3], l[5]]; }), f = 4 + n;
  return Object.assign({ fim: f + 1, cab: ["B4:F4", ["DATA", "TURNO", "MODELO", "QTD", "TOTAL"]], vals: [["B3", [["PEDAL FORTE · PRODUÇÃO DE DEZEMBRO"]]], ["B5:F" + f, v]],
    nf: [["B5:B" + f, "dd/mm/yyyy"], ["F5:F" + f, "\"R$\" #,##0.00"]], grade: "B4:F" + f, foco: "B4" }, o);
}

var EST = [["Urbana Flex", 34], ["Speed Pro", 12], ["Trilha X", 25], ["Kids Raio", 8], ["Cargo Max", 41], ["Kids Flor", 19], ["Speed Lite", 30], ["Trilha Kids", 5]];
var EST2 = [["Urbana Flex", 9], ["Speed Pro", 22], ["Trilha X", 31], ["Kids Raio", 4], ["Cargo Max", 28], ["Kids Flor", 50]];
var VEND = [["Urbana Flex", 3], ["Speed Pro", 1], ["Kids Raio", 4], ["Urbana Flex", 2], ["Trilha X", 2], ["Speed Pro", 2], ["Kids Raio", 5], ["Trilha X", 1], ["Urbana Flex", 6], ["Kids Raio", 2], ["Speed Pro", 1], ["Trilha X", 3]], QV = ["Urbana Flex", "Speed Pro", "Trilha X", "Kids Raio"];
var PRECO = [["B01", 1290], ["B02", 4890], ["B03", 2790], ["B04", 690], ["B05", 3150], ["B06", 640]], QP = ["B04", "B01", "B06", "B02", "B05", "B03"];
var NOMES = [["B01", "Urbana Flex"], ["B02", "Speed Pro"], ["B03", "Trilha X"], ["B04", "Kids Raio"], ["B05", "Cargo Max"], ["B06", "Kids Flor"]], QN = ["B03", "B09", "B05", "B01"];
var TURNOS = [["Turno A", 48], ["Turno B", 52], ["Turno C", 39], ["Turno D", 45]];
function sinal(x, a, b) { return x < a ? "CRÍTICO" : x < b ? "REPOR" : "OK"; }

var OBST = [
  // 1 · REVISÃO: SE E SOMASE
  { e: 0, fim: 13, t: "ESTOQUE: D5:D12 = \"REPOR\" se o ESTOQUE for menor que o MÍNIMO (H5, travado); senão \"OK\".", keys: ["=SE(", "C5", "<", "H5", "F4", ";", "\"REPOR\"", ";", "\"OK\"", ")", "Ctrl+D"],
    cab: ["B4:D4", ["MODELO", "ESTOQUE", "SINAL"]], vals: [["B5:C12", EST], ["H4", [["MÍNIMO"]]], ["H5", [[20]]]], viva: [["D5:D12", "IF(C5<$H$5,\"REPOR\",\"OK\")", "t"]],
    conf: [{ a: "D5:D12", v: function (i) { return EST[i][1] < 20 ? "REPOR" : "OK"; }, fn: "IF", re: /\$H\$/ }] },
  { e: 0, fim: 17, t: "VENDAS POR MODELO: C5:C8 = SOMASE das quantidades de cada modelo (pedidos em H5:I16).", keys: ["=SOMASE(", "H5:H16", "F4", ";", "B5", ";", "I5:I16", "F4", ")"],
    cab: ["B4:C4", ["MODELO", "VENDIDAS"]], vals: [["B5:B8", col(QV)], ["H4:I4", [["MODELO", "QTD"]]], ["H5:I16", VEND]], viva: [["C5:C8", "SUMIF($H$5:$H$16,B5,$I$5:$I$16)", "n"]],
    conf: [{ a: "C5:C8", v: function (i) { return VEND.filter(function (x) { return x[0] === QV[i]; }).reduce(function (s, x) { return s + x[1]; }, 0); }, fn: "SUMIF" }] },
  { e: 0, fim: 11, t: "SINAL DO PÁTIO: D5:D10 = \"CRÍTICO\" abaixo de 10, \"REPOR\" abaixo de 30, senão \"OK\".", keys: ["?"],
    cab: ["B4:D4", ["MODELO", "ESTOQUE", "SINAL"]], vals: [["B5:C10", EST2]], viva: [["D5:D10", "IF(C5<10,\"CRÍTICO\",IF(C5<30,\"REPOR\",\"OK\"))", "t"]],
    conf: [{ a: "D5:D10", v: function (i) { return sinal(EST2[i][1], 10, 30); }, fn: "IF" }] },
  // 2 · REVISÃO: PROCV, PROCX E GRÁFICO
  { e: 1, fim: 11, t: "PREÇOS: C5:C10 = PROCV do preço de cada código na tabela H5:I10.", keys: ["=PROCV(", "B5", ";", "H5:I10", "F4", ";2;0)", "Ctrl+D"],
    cab: ["B4:C4", ["CÓDIGO", "PREÇO"]], vals: [["B5:B10", col(QP)], ["H4:I4", [["CÓDIGO", "PREÇO"]]], ["H5:I10", PRECO]], viva: [["C5:C10", "VLOOKUP(B5,$H$5:$I$10,2,FALSE)", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { return busca(PRECO, QP[i], 1); }, fn: "VLOOKUP" }] },
  { e: 1, fim: 11, t: "MODELOS: C5:C8 = PROCX do modelo de cada código (H5:I10); se não achar, \"SEM CADASTRO\".", keys: ["=PROCX(", "B5", ";", "H5:H10", "F4", ";", "I5:I10", "F4", ";", "\"SEM CADASTRO\"", ")"],
    cab: ["B4:C4", ["CÓDIGO", "MODELO"]], vals: [["B5:B8", col(QN)], ["H4:I4", [["CÓDIGO", "MODELO"]]], ["H5:I10", NOMES]], viva: [["C5:C8", "XLOOKUP(B5,$H$5:$H$10,$I$5:$I$10,\"SEM CADASTRO\")", "t"]],
    conf: [{ a: "C5:C8", v: function (i) { return busca(NOMES, QN[i], 1) || "SEM CADASTRO"; }, fn: "XLOOKUP" }] },
  { e: 1, fim: 18, graf: true, t: "PRODUÇÃO POR TURNO: gráfico de COLUNAS de B4:C8 com o título \"Produção por turno\".", keys: ["?"],
    cab: ["B4:C4", ["TURNO", "BICICLETAS"]], vals: [["B5:C8", TURNOS]], extra: G({ tipo: /Column/, series: 1, titulo: /producao por turno/ }) },
  // 3 · ORIENTAÇÃO E AJUSTE
  T(30, 1, { e: 2, t: "Deixe a aba em PAISAGEM com todas as colunas em 1 página de LARGURA.", keys: ["Layout da Página", "Orientação", "Paisagem", "Largura", "1 página"],
    confere: pg(function (p) { return p.orient === "landscape" && p.zoom.horizontalFitToPages === 1; }) }),
  T(30, 2, { e: 2, t: "Volte para RETRATO e ajuste a aba inteira em 1 página (1 de largura × 1 de altura).", keys: ["Orientação", "Retrato", "Largura: 1", "Altura: 1"],
    confere: pg(function (p) { return p.orient === "portrait" && p.zoom.horizontalFitToPages === 1 && p.zoom.verticalFitToPages === 1; }) }),
  T(30, 3, { e: 2, t: "PAISAGEM com escala de 75% (largura e altura em Automático).", keys: ["?"],
    confere: pg(function (p) { return p.orient === "landscape" && p.zoom.scale === 75 && !(p.zoom.horizontalFitToPages > 0); }) }),
  // 4 · MARGENS
  T(20, 4, { e: 3, t: "Margens ESTREITAS e a tabela centralizada HORIZONTALMENTE.", keys: ["Margens", "Estreita", "Margens Personalizadas", "Horizontalmente"],
    confere: pg(function (p) { return p.esq <= 20 && p.dir <= 20 && p.ch; }) }),
  T(20, 5, { e: 3, t: "Margens LARGAS (2,54 cm dos lados).", keys: ["Margens", "Larga"],
    confere: pg(function (p) { return p.esq >= 70 && p.dir >= 70; }) }),
  T(20, 0, { e: 3, t: "Margens personalizadas: 1,5 cm à esquerda e à direita, tabela centralizada na VERTICAL.", keys: ["?"],
    confere: pg(function (p) { return perto(p.esq, cm(1.5)) && perto(p.dir, cm(1.5)) && p.cv; }) }),
  // 5 · ÁREA DE IMPRESSÃO
  T(15, 1, { e: 4, t: "Área de impressão = a tabela inteira (B4:F19).", keys: ["B4:F19", "Área de Impressão", "Definir Área de Impressão"],
    confere: async function (H, ctx) { return (await I.area(H, ctx)) === u.desloca("B4:F19", H.off); } }),
  T(15, 2, { e: 4, t: "Área de impressão = só as 6 primeiras linhas com o cabeçalho (B4:F10).", keys: ["B4:F10", "Área de Impressão", "Definir"],
    confere: async function (H, ctx) { return (await I.area(H, ctx)) === u.desloca("B4:F10", H.off); } }),
  T(15, 3, { e: 4, t: "Área de impressão com DUAS partes: B4:C10 e E4:F10 (cada parte sai numa folha).", keys: ["?"],
    confere: async function (H, ctx) { return (await I.area(H, ctx)) === u.desloca("B4:C10", H.off) + "," + u.desloca("E4:F10", H.off); } }),
  // 6 · IMPRIMIR TÍTULOS
  T(30, 4, { e: 5, t: "Repita no topo de cada folha a linha do cabeçalho (B4:F4).", keys: ["Imprimir Títulos", "Linhas a repetir", "B4:F4"],
    confere: async function (H, ctx) { return (await I.titLinhas(H, ctx)) === u.desloca("4:4", H.off); } }),
  T(30, 5, { e: 5, t: "Repita no topo as DUAS linhas: o título (B3) e o cabeçalho (B4:F4).", keys: ["Imprimir Títulos", "Linhas a repetir", "B3:F4"],
    confere: async function (H, ctx) { return (await I.titLinhas(H, ctx)) === u.desloca("3:4", H.off); } }),
  T(30, 0, { e: 5, t: "Repita a linha do cabeçalho (B4:F4) no topo E a coluna B (DATA) à esquerda de cada folha.", keys: ["?"],
    confere: async function (H, ctx) { return (await I.titLinhas(H, ctx)) === u.desloca("4:4", H.off) && (await I.titColunas(H, ctx)) === "B:B"; } }),
  // 7 · CABEÇALHO E RODAPÉ
  T(12, 1, { e: 6, t: "Rodapé CENTRAL: Página X de Y.", keys: ["Inserir", "Cabeçalho e Rodapé", "Rodapé", "Página 1 de ?"],
    confere: async function (H, ctx) { var f = String((await I.hf(H, ctx)).centerFooter || ""); return /&P/.test(f) && /&N/.test(f); } }),
  T(12, 2, { e: 6, t: "Cabeçalho à DIREITA com a data de impressão (botão Data Atual).", keys: ["Cabeçalho", "à direita", "Data Atual"],
    confere: async function (H, ctx) { return /&D/.test(String((await I.hf(H, ctx)).rightHeader || "")); } }),
  T(12, 3, { e: 6, t: "Cabeçalho à ESQUERDA com o texto PEDAL FORTE e rodapé à DIREITA com o nome do arquivo.", keys: ["?"],
    confere: async function (H, ctx) { var d = await I.hf(H, ctx); return /pedal forte/i.test(String(d.leftHeader || "")) && /&F/.test(String(d.rightFooter || "")); } }),
  // 8 · QUEBRAS, NOTAS E LINKS
  T(20, 4, { e: 7, t: "Quebra de página: a 2ª folha começa na linha de B15.", keys: ["B15", "Quebras", "Inserir Quebra de Página"],
    confere: async function (H, ctx) { return I.quebra(H, ctx, "B15"); } }),
  T(12, 5, { e: 7, t: "Deixe uma nota (Shift+F2) ou um comentário (Ctrl+Alt+M) em F10: \"conferir o total\".", keys: ["F10", "Shift+F2", "ou", "Ctrl+Alt+M"],
    confere: async function (H, ctx) { return I.anotada(H, ctx, "F10"); } }),
  T(12, 0, { e: 7, t: "Em H5, crie um hiperlink \"↑ TOPO\" para o topo desta aba (célula A1).", keys: ["?"],
    confere: async function (H, ctx) { return I.link(H, ctx, "H5"); } })
];
if (PALCO.teste) PALCO.teste.pista13 = { OBST: OBST };

return {
  cod: 13, obst: OBST,
  estacoes: ["REVISÃO: SE E SOMASE", "REVISÃO: BUSCA E GRÁFICO", "ORIENTAÇÃO E AJUSTE", "MARGENS", "ÁREA DE IMPRESSÃO", "IMPRIMIR TÍTULOS", "CABEÇALHO E RODAPÉ", "QUEBRAS, NOTAS E LINKS"],
  emo: ["🚦", "🔍", "📄", "📏", "✂️", "🔁", "🏷️", "🔗"],
  regra: "Nas estações de revisão só vale FÓRMULA. Nas de impressão, o PALCO lê a configuração de página da aba: use Ctrl+P para conferir antes.",
  aviso: { ic: "🚲", t: "Desafio ESTREIA: A FÁBRICA DE BICICLETAS (em breve)", d: "Você vai montar do zero o controle de produção e vendas da Pedal Forte e provar que ele aguenta uma semana inteira de fábrica.",
    msg: "Próxima parada: a Reflexão. O desafio da Pedal Forte chega em breve." }
};
