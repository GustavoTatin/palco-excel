// PALCO EXCEL · Encontro 13 · PISTA NINJA DE IMPRESSÃO (motor comum: motor.js; leitura da página em PALCO.e13imp, do e13.js)
// 8 estações de impressão × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. A configuração de página é da aba inteira:
// cada obstáculo pede um estado diferente do anterior da mesma estação, para nunca passar sozinho.
var u = PALCO.motor.u, I = PALCO.e13imp;
function pg(f) { return async function (H, ctx) { return f(await I.pagina(H, ctx), H); }; }
function cm(x) { return x / 2.54 * 72; }
function perto(a, b) { return Math.abs(a - b) < 1.5; }

// tabela de produção para os obstáculos de impressão: DATA, TURNO, MODELO, QTD, TOTAL em B4:F(4+n)
function T(n, ini, o) {
  var v = I.producao(n, ini).map(function (l) { return [l[0], l[1], l[2], l[3], l[5]]; }), f = 4 + n;
  return Object.assign({ fim: f + 1, cab: ["B4:F4", ["DATA", "TURNO", "MODELO", "QTD", "TOTAL"]], vals: [["B3", [["PEDAL FORTE · PRODUÇÃO DE DEZEMBRO"]]], ["B5:F" + f, v]],
    nf: [["B5:B" + f, "dd/mm/yyyy"], ["F5:F" + f, "\"R$\" #,##0.00"]], grade: "B4:F" + f, foco: "B4" }, o);
}

var OBST = [
  // 1 · PRÉVIA E LAYOUT (linhas de grade, títulos de linha e coluna, quebras)
  T(20, 2, { e: 0, t: "Para conferir os dados no papel: imprima as LINHAS DE GRADE e os TÍTULOS de linha e coluna (1, 2, 3… e A, B, C…).", keys: ["Layout da Página", "Opções de Planilha", "Linhas de Grade: Imprimir", "Títulos: Imprimir"],
    confere: pg(function (p) { return p.grade && p.titulos; }) }),
  T(20, 3, { e: 0, t: "A quebra que já está aqui (acima de B9) corta o dia no meio. Remova essa quebra e faça a 2ª folha começar na linha de B15.", keys: ["Exibir", "Visualização da Quebra de Página", "B9", "Quebras", "Remover Quebra de Página", "B15", "Inserir Quebra de Página"],
    monta: async function (H) { H.ws.horizontalPageBreaks.add(H.r("B9")); },
    confere: async function (H, ctx) { return (await I.quebra(H, ctx, "B15")) && !(await I.quebra(H, ctx, "B9")); } }),
  T(20, 4, { e: 0, t: "Folha limpa para a diretoria: SEM linhas de grade, COM os títulos de linha e coluna, e em PRETO E BRANCO.", keys: ["?"],
    confere: pg(function (p) { return !p.grade && p.titulos && p.pb; }) }),
  // 2 · PDF E COMENTÁRIOS (comentário x nota, hiperlink, área + orientação para o PDF)
  T(12, 5, { e: 1, t: "Comentário (Ctrl+Alt+M) em F6: \"confirmar com o turno A\". Nota (Shift+F2) em F15: \"valor revisado\".", keys: ["F6", "Ctrl+Alt+M", "·", "F15", "Shift+F2"],
    confere: async function (H, ctx) { return (await I.comentario(H, ctx, "F6")) && (await I.nota(H, ctx, "F15")); } }),
  T(12, 0, { e: 1, t: "Em H5, crie um hiperlink \"→ ÚLTIMO DIA\" que leve à célula B16 desta aba.", keys: ["H5", "Ctrl+K", "Colocar neste Documento", "B16"],
    confere: async function (H, ctx) { return (await I.destino(H, ctx, "H5")) === u.desloca("B16", H.off); } }),
  T(16, 1, { e: 1, t: "Prepare o PDF da semana: área de impressão B4:D20 com a folha em PAISAGEM (depois é só a tecla F12 › PDF).", keys: ["?"],
    confere: async function (H, ctx) { return (await I.area(H, ctx)) === u.desloca("B4:D20", H.off) && (await I.pagina(H, ctx)).orient === "landscape"; } }),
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
    confere: async function (H, ctx) { return (await I.destino(H, ctx, "H5")) === "A1"; } }) // o A1 não anda com o bloco
];
if (PALCO.teste) PALCO.teste.pista13 = { OBST: OBST };

return {
  cod: 13, obst: OBST,
  estacoes: ["PRÉVIA E LAYOUT", "PDF E COMENTÁRIOS", "ORIENTAÇÃO E AJUSTE", "MARGENS", "ÁREA DE IMPRESSÃO", "IMPRIMIR TÍTULOS", "CABEÇALHO E RODAPÉ", "QUEBRAS, NOTAS E LINKS"],
  emo: ["👁️", "📎", "📄", "📏", "✂️", "🔁", "🏷️", "🔗"],
  regra: "O PALCO lê a configuração de página da aba inteira, os comentários, as notas e os links: use Ctrl+P para conferir antes. Cada obstáculo pede um estado novo, então nada passa sozinho.",
  aviso: { ic: "🚲", t: "Desafio ESTREIA: A FÁBRICA DE BICICLETAS", d: "Você vai montar do zero o controle de produção e vendas da Pedal Forte e provar, dia a dia, que ele aguenta o Turno da Noite.",
    msg: "Próxima parada: a Reflexão e depois o desafio da Pedal Forte." }
};
