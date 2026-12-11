// PALCO EXCEL · Encontro 13 · Impressão e Estreia do Básico (motor comum: motor.js)
// Etapas: Check-up do Básico 1 · Pronto para imprimir (10 comandos) · Check-up do Básico 2 · Pista Ninja · Reflexão · Desafio (em breve)
// Configuração de página é da ABA inteira: cada comando confere só a sua propriedade, e a volta da demo desfaz só ela.
// PDF, CSV e Inspecionar Documento não têm API no Office.js: o comando 10 é confirmado pelo aluno (FIZ).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function fx(v, fns, re) { return function (c) { var u = U(); return u.eF(c.f) && u.igual(c.v, v) && [].concat(fns || []).every(function (n) { return u.temFn(c.f, n); }) && (!re || re.test(u.norm(c.f))); }; }
function S(a, m, d) { return PALCO.serial(a, m, d); }

// ======================================================================= LEITURA DA CONFIGURAÇÃO DE PÁGINA (usada também pela Pista)
function semAba(a) { return String(a || "").split(",").map(function (x) { return x.replace(/^.*!/, "").replace(/\$/g, "").toUpperCase(); }).join(","); }
var IMP = {
  semAba: semAba,
  pagina: async function (H, ctx) {
    var p = H.ws.pageLayout; p.load("orientation,leftMargin,rightMargin,topMargin,bottomMargin,centerHorizontally,centerVertically,zoom"); await ctx.sync();
    return { orient: String(p.orientation).toLowerCase(), esq: p.leftMargin, dir: p.rightMargin, cima: p.topMargin, baixo: p.bottomMargin, ch: p.centerHorizontally, cv: p.centerVertically, zoom: p.zoom || {} };
  },
  area: async function (H, ctx) { var a = H.ws.pageLayout.getPrintAreaOrNullObject(); a.load("address"); await ctx.sync(); return a.isNullObject ? "" : semAba(a.address); },
  titLinhas: async function (H, ctx) { var r = H.ws.pageLayout.getPrintTitleRowsOrNullObject(); r.load("address"); await ctx.sync(); return r.isNullObject ? "" : semAba(r.address); },
  titColunas: async function (H, ctx) { var r = H.ws.pageLayout.getPrintTitleColumnsOrNullObject(); r.load("address"); await ctx.sync(); return r.isNullObject ? "" : semAba(r.address); },
  hf: async function (H, ctx) { var d = H.ws.pageLayout.headersFooters.defaultForAllPages; d.load("leftHeader,centerHeader,rightHeader,leftFooter,centerFooter,rightFooter"); await ctx.sync(); return d; },
  // quebra de página manual logo acima da célula a (endereço do bloco)
  quebra: async function (H, ctx, a) {
    var pb = H.ws.horizontalPageBreaks; pb.load("items"); var alvo = H.r(a); alvo.load("rowIndex"); await ctx.sync();
    var cs = pb.items.map(function (b) { var c = b.getCellAfterBreak(); c.load("rowIndex"); return c; }); await ctx.sync();
    return cs.some(function (c) { return c.rowIndex === alvo.rowIndex; });
  },
  // comentário (Ctrl+Alt+M) ou nota (Shift+F2) na célula
  anotada: async function (H, ctx, a) {
    var r = H.r(a); r.load("address"); await ctx.sync();
    try { var c = ctx.workbook.comments.getItemByCell(r.address); c.load("content"); await ctx.sync(); if (c.content) return true; } catch (e) {}
    try {
      var ns = H.ws.notes; ns.load("items"); await ctx.sync();
      var ls = ns.items.map(function (n) { var l = n.getLocation(); l.load("address"); return l; }); await ctx.sync();
      var alvo = semAba(r.address); return ls.some(function (l) { return semAba(l.address) === alvo; });
    } catch (e) { return false; }
  },
  apagaComentario: async function (H, ctx, a) {
    var r = H.r(a); r.load("address"); await ctx.sync();
    try { ctx.workbook.comments.getItemByCell(r.address).delete(); await ctx.sync(); } catch (e) {}
  },
  link: async function (H, ctx, a) { var r = H.r(a); r.load("hyperlink"); await ctx.sync(); var h = r.hyperlink; return !!(h && (h.documentReference || h.address)); },
  // a produção da Pedal Forte: n linhas de DATA, TURNO, MODELO, QTD, CUSTO UN., TOTAL
  producao: function (n, ini) {
    var MOD = [["Urbana Flex", 410], ["Speed Pro", 1630], ["Trilha X", 930], ["Kids Raio", 230], ["Cargo Max", 1050], ["Kids Flor", 215]], v = [];
    for (var i = 0; i < n; i++) { var m = MOD[(i * 5 + (ini || 0)) % MOD.length], q = 6 + (i * 7 + (ini || 0) * 3) % 19; v.push([S(2026, 12, 1) + Math.floor(i / 3), "ABC".charAt(i % 3), m[0], q, m[1], q * m[1]]); }
    return v;
  }
};
PALCO.e13imp = IMP;

// ======================================================================= AQUECIMENTO · CHECK-UP DO BÁSICO (revisão de E07 a E12)
var AQ = {
  cod: 13, aba: "AQUECIMENTO E13", titulo: "CHECK-UP DO <span>BÁSICO</span>", ic: "🩺",
  regra1: "Cada pedido vira uma FÓRMULA na coluna D. O catálogo da Pedal Forte está em G2:L8 (código, modelo, categoria, preço, vendidas e lançamento).",
  dica: "Revisão de E07 a E12: funções, SE, SOMASE/CONT.SE/MÉDIASE, datas, PROCV e PROCX. Critério de texto vai entre aspas.",
  apoio: "Catálogo em G2:L8.",
  monta: async function (ws) {
    ws.getRange("G2:L8").values = [["CÓDIGO", "MODELO", "CATEGORIA", "PREÇO", "VENDIDAS", "LANÇAMENTO"],
      ["B01", "Urbana Flex", "URBANA", 1290, 64, S(2025, 3, 10)], ["B02", "Speed Pro", "SPEED", 4890, 18, S(2025, 8, 22)], ["B03", "Trilha X", "MOUNTAIN", 2790, 37, S(2024, 11, 5)],
      ["B04", "Kids Raio", "INFANTIL", 690, 85, S(2025, 5, 30)], ["B05", "Cargo Max", "URBANA", 3150, 22, S(2026, 1, 15)], ["B06", "Kids Flor", "INFANTIL", 640, 71, S(2025, 10, 2)]];
    ws.getRange("L3:L8").numberFormat = [["dd/mm/yyyy"], ["dd/mm/yyyy"], ["dd/mm/yyyy"], ["dd/mm/yyyy"], ["dd/mm/yyyy"], ["dd/mm/yyyy"]];
    ws.getRange("G2:L2").format.fill.color = "#001838"; ws.getRange("G2:L2").format.font.color = "#FFFFFF"; ws.getRange("G2:L2").format.font.bold = true;
    ws.getRange("G3:L8").format.fill.color = "#E8EEF6"; ws.getRange("G:L").format.columnWidth = 78; ws.getRange("H:H").format.columnWidth = 92;
  },
  pedidos: [[
    { p: "Total de bicicletas VENDIDAS", k: ["=SOMA(", "K3:K8", ")"], ok: fx(297, "SUM") },
    { p: "PREÇO médio, arredondado sem casas", k: ["=ARRED(", "MÉDIA(", "J3:J8", ")", ";0)"], ok: fx(2242, ["ROUND", "AVERAGE"]) },
    { p: "O maior número de VENDIDAS", k: ["=MÁXIMO(", "K3:K8", ")"], ok: fx(85, "MAX") },
    { p: "Quantos modelos venderam 50 ou mais (CONT.SE)", k: ["=CONT.SE(", "K3:K8", ";", "\">=50\"", ")"], ok: fx(3, "COUNTIF") },
    { p: "VENDIDAS da categoria URBANA (SOMASE)", k: ["=SOMASE(", "I3:I8", ";", "\"URBANA\"", ";", "K3:K8", ")"], ok: fx(86, "SUMIF") },
    { p: "PREÇO médio da categoria INFANTIL (MÉDIASE)", k: ["=MÉDIASE(", "I3:I8", ";", "\"INFANTIL\"", ";", "J3:J8", ")"], ok: fx(665, "AVERAGEIF") },
    { p: "PREÇO do código B03 (PROCV exato)", k: ["=PROCV(", "\"B03\"", ";", "G3:L8", ";4;0)"], ok: fx(2790, "VLOOKUP") },
    { p: "CÓDIGO da Cargo Max (PROCX)", k: ["=PROCX(", "\"Cargo Max\"", ";", "H3:H8", ";", "G3:G8", ")"], ok: fx("B05", "XLOOKUP") },
    { p: "\"PREMIUM\" se o PREÇO do B02 (J4) passa de 3000; senão \"POPULAR\"", k: ["=SE(", "J4>3000", ";", "\"PREMIUM\"", ";", "\"POPULAR\"", ")"], ok: fx("PREMIUM", "IF") },
    { p: "Dias entre o lançamento da Trilha X (L5) e o da Cargo Max (L7)", k: ["=DIAS(", "L7", ";", "L5", ")"], ok: fx(436) },
    { p: "Faturamento do B04: PREÇO × VENDIDAS", k: ["=", "J6", "*", "K6"], ok: fx(58650) },
    { p: "O ANO de lançamento da Speed Pro", k: ["=ANO(", "L4", ")"], ok: fx(2025, "YEAR") }], [
    { p: "Soma de todos os PREÇOS", ok: fx(13450, "SUM") },
    { p: "Média de VENDIDAS, arredondada sem casas", ok: fx(50, ["ROUND", "AVERAGE"]) },
    { p: "O menor PREÇO", ok: fx(640, "MIN") },
    { p: "Quantos modelos são da categoria INFANTIL", ok: fx(2, "COUNTIF") },
    { p: "VENDIDAS da categoria INFANTIL", ok: fx(156, "SUMIF") },
    { p: "PREÇO médio da categoria URBANA", ok: fx(2220, "AVERAGEIF") },
    { p: "VENDIDAS do código B06 (PROCV)", ok: fx(71, "VLOOKUP") },
    { p: "MODELO do código B02 (PROCX)", ok: fx("Speed Pro", "XLOOKUP") },
    { p: "\"REPOR\" se as VENDIDAS do B04 (K6) passam de 80; senão \"OK\"", ok: fx("REPOR", "IF") },
    { p: "Dias entre o lançamento da Urbana Flex (L3) e o da Kids Flor (L8)", ok: fx(206) },
    { p: "Faturamento do B02: PREÇO × VENDIDAS", ok: fx(88020) },
    { p: "O MÊS de lançamento da Kids Raio", ok: fx(5, "MONTH") }]]
};

// ======================================================================= PRONTO PARA IMPRIMIR (10 comandos)
// cada bloco traz a produção de dezembro (30 linhas em B4:G34), larga demais para uma folha em pé
var CAB = ["B4:G4", ["DATA", "TURNO", "MODELO", "QTD", "CUSTO UN.", "TOTAL"]];
function bloco(ini) {
  return { cab: CAB, vals: [["B5:G34", IMP.producao(30, ini)]], nf: [["B5:B34", "dd/mm/yyyy"], ["F5:G34", "\"R$\" #,##0.00"]], grade: "B4:G34", fim: 36, foco: "B4" };
}
function C(o, ini) { return Object.assign(bloco(ini), o); }
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
function nome(H, ctx, n) { var x = H.ws.names.getItemOrNullObject(n); return ctx.sync().then(function () { if (!x.isNullObject) x.delete(); }); }
var NORMAL = { leftMargin: 50.4, rightMargin: 50.4, topMargin: 54, bottomMargin: 54, headerMargin: 21.6, footerMargin: 21.6, centerHorizontally: false, centerVertically: false };

var MAGICAS = [
  C({ t: "CTRL+P E A FOLHA DEITADA", keys: ["Ctrl+P", "Layout da Página", "Orientação", "Paisagem"],
    passos: ["Ctrl+P (ou Ctrl+F2) abre a Visualização de Impressão: veja a folha ANTES de gastar papel. Esc volta.", "Tabela larga em folha em pé corta colunas. Layout da Página › Orientação › Paisagem deita a folha.", "Exibir › Layout da Página mostra as folhas enquanto você edita; Normal volta."],
    tarefa: "Deixe esta aba em PAISAGEM (Layout da Página › Orientação).",
    demo: [passo(["Ctrl+P"], "Ctrl+P: na prévia, a coluna TOTAL cai na 2ª folha.", vai("B4:G34"), 2400),
      passo(["Layout da Página", "Orientação", "Paisagem"], "Orientação › Paisagem: a folha deita e a tabela cabe na largura.", async function (H) { H.ws.pageLayout.orientation = "Landscape"; }, 2800)],
    desfaz: async function (H) { H.ws.pageLayout.orientation = "Portrait"; },
    confere: async function (H, ctx) { return (await IMP.pagina(H, ctx)).orient === "landscape"; } }, 0),
  C({ t: "MARGENS E CENTRALIZAR", keys: ["Layout da Página", "Margens", "Estreita", "Margens Personalizadas", "Centralizar: Horizontalmente"],
    passos: ["Layout da Página › Margens › Estreita: sobra mais papel para a tabela.", "Margens › Margens Personalizadas › marque Centralizar na página: Horizontalmente. A tabela fica no meio da folha.", "Na prévia do Ctrl+P, o botão Mostrar Margens deixa arrastar cada margem com o mouse."],
    tarefa: "Margens ESTREITAS e tabela centralizada HORIZONTALMENTE na página.",
    demo: [passo(["Margens", "Estreita"], "Margens › Estreita: esquerda e direita com 0,64 cm.", async function (H) { Object.assign(H.ws.pageLayout, { leftMargin: 18, rightMargin: 18, topMargin: 54, bottomMargin: 54, headerMargin: 21.6, footerMargin: 21.6 }); }, 2600),
      passo(["Margens Personalizadas", "Centralizar: Horizontalmente"], "Margens Personalizadas › Centralizar Horizontalmente: a tabela no meio da folha.", async function (H) { H.ws.pageLayout.centerHorizontally = true; }, 2800)],
    desfaz: async function (H) { Object.assign(H.ws.pageLayout, NORMAL); },
    confere: async function (H, ctx) { var p = await IMP.pagina(H, ctx); return p.esq <= 20 && p.dir <= 20 && p.ch; } }, 1),
  C({ t: "TUDO NUMA PÁGINA DE LARGURA", keys: ["Layout da Página", "Largura", "1 página", "Altura", "Automático"],
    passos: ["Layout da Página › Dimensionar para Ajustar › Largura: 1 página; Altura: Automático. O Excel encolhe só o necessário para as colunas caberem.", "Pelo Ctrl+P: Sem Dimensionamento › Ajustar Todas as Colunas em Uma Página faz o mesmo.", "Ajustar a planilha INTEIRA numa página só deixa a letra minúscula quando a tabela é comprida: prefira 1 de largura."],
    tarefa: "Faça todas as colunas caberem em 1 página de LARGURA (altura automática).",
    demo: [passo(["Ctrl+P"], "Na prévia: a tabela pede 2 folhas de largura.", vai("B4:G34"), 2200),
      passo(["Largura", "1 página"], "Dimensionar para Ajustar › Largura: 1 página. Todas as colunas na mesma folha.", async function (H) { H.ws.pageLayout.zoom = { horizontalFitToPages: 1, verticalFitToPages: 0 }; }, 2800)],
    desfaz: async function (H) { H.ws.pageLayout.zoom = { scale: 100 }; },
    confere: async function (H, ctx) { return (await IMP.pagina(H, ctx)).zoom.horizontalFitToPages === 1; } }, 2),
  C({ t: "ÁREA DE IMPRESSÃO", keys: ["B4:G34", "Layout da Página", "Área de Impressão", "Definir Área de Impressão"],
    passos: ["Selecione só o que vai para o papel (B4:G34) › Layout da Página › Área de Impressão › Definir Área de Impressão.", "O resto da aba (anotações, rascunhos, os outros blocos) não sai na impressão.", "Para desfazer: Área de Impressão › Limpar Área de Impressão. Ctrl+P confirma o que vai sair."],
    tarefa: "Defina a área de impressão desta aba como a tabela B4:G34.",
    demo: [passo(["B4:G34"], "Seleciona só a tabela.", vai("B4:G34"), 1600),
      passo(["Área de Impressão", "Definir Área de Impressão"], "Área de Impressão › Definir: agora só a tabela vai para o papel.", async function (H) { H.ws.pageLayout.setPrintArea(H.r("B4:G34")); }, 2800)],
    desfaz: async function (H, ctx) { await nome(H, ctx, "Print_Area"); },
    confere: async function (H, ctx) { return (await IMP.area(H, ctx)) === U().desloca("B4:G34", H.off); } }, 3),
  C({ t: "IMPRIMIR TÍTULOS", keys: ["Layout da Página", "Imprimir Títulos", "Linhas a repetir na parte superior", "B4:G4"],
    passos: ["Tabela de várias folhas: da 2ª em diante ninguém sabe o que é cada coluna.", "Layout da Página › Imprimir Títulos › Linhas a repetir na parte superior: clique na linha do cabeçalho (B4:G4).", "Diferente de Congelar Painéis, que só vale na tela: Imprimir Títulos vale no papel."],
    tarefa: "Faça a linha do cabeçalho (B4:G4) repetir no topo de cada página impressa.",
    demo: [passo(["Layout da Página", "Imprimir Títulos"], "Imprimir Títulos abre a guia Planilha da Configurar Página.", vai("B4:G4"), 2200),
      passo(["Linhas a repetir", "B4:G4"], "Linhas a repetir na parte superior: a linha do cabeçalho. Cada folha começa com DATA, TURNO, MODELO...", async function (H) { H.ws.pageLayout.setPrintTitleRows(H.r("B4:G4").getEntireRow()); }, 3000)],
    desfaz: async function (H, ctx) { await nome(H, ctx, "Print_Titles"); },
    confere: async function (H, ctx) { var t = await IMP.titLinhas(H, ctx), r = U().desloca("4:4", H.off); return t === r; } }, 4),
  C({ t: "CABEÇALHO E RODAPÉ", keys: ["Inserir", "Cabeçalho e Rodapé", "Rodapé", "Página 1 de ?"],
    passos: ["Inserir › Cabeçalho e Rodapé (ou Layout da Página › Imprimir Títulos › guia Cabeçalho/Rodapé).", "Rodapé pronto: Página 1 de ?. No papel aparece Página 1 de 3, Página 2 de 3...", "Os botões do cabeçalho põem códigos que se atualizam sozinhos: &[Página], &[Páginas], &[Data], &[Guia] (nome da aba), &[Arquivo]."],
    tarefa: "Rodapé CENTRAL com \"Página X de Y\" (número da página e total de páginas).",
    demo: [passo(["Inserir", "Cabeçalho e Rodapé"], "Cabeçalho e Rodapé: o centro do cabeçalho com o nome da aba (&[Guia]).", async function (H) { H.ws.pageLayout.headersFooters.defaultForAllPages.centerHeader = "&A"; }, 2600),
      passo(["Rodapé", "Página 1 de ?"], "Rodapé central: Página &[Página] de &[Páginas]. Cada folha numerada sozinha.", async function (H) { H.ws.pageLayout.headersFooters.defaultForAllPages.centerFooter = "Página &P de &N"; }, 2800)],
    desfaz: async function (H) { var d = H.ws.pageLayout.headersFooters.defaultForAllPages; d.centerHeader = ""; d.centerFooter = ""; },
    confere: async function (H, ctx) { var f = String((await IMP.hf(H, ctx)).centerFooter || ""); return /&P/.test(f) && /&N/.test(f); } }, 5),
  C({ t: "QUEBRA DE PÁGINA NO LUGAR CERTO", keys: ["B20", "Layout da Página", "Quebras", "Inserir Quebra de Página", "Exibir", "Visualização da Quebra de Página"],
    passos: ["O Excel quebra a folha onde o papel acaba, às vezes no meio de um dia. Você escolhe onde quebrar.", "Clique em B20 › Layout da Página › Quebras › Inserir Quebra de Página: a folha nova começa na linha de B20.", "Exibir › Visualização da Quebra de Página mostra as folhas em azul: dá para arrastar as linhas da quebra. Normal volta."],
    tarefa: "Insira uma quebra de página para que a 2ª folha comece na linha de B20.",
    demo: [passo(["B20"], "Clica na primeira linha que deve ir para a folha 2.", vai("B20"), 1800),
      passo(["Quebras", "Inserir Quebra de Página"], "Quebras › Inserir Quebra de Página: a linha tracejada aparece acima de B20.", async function (H) { H.ws.horizontalPageBreaks.add(H.r("B20")); }, 2800)],
    desfaz: async function (H) { H.ws.horizontalPageBreaks.removePageBreaks(); },
    confere: async function (H, ctx) { return IMP.quebra(H, ctx, "B20"); } }, 6),
  C({ t: "COMENTÁRIOS E NOTAS", keys: ["G20", "Ctrl+Alt+M", "ou", "Shift+F2"],
    passos: ["Comentário (Revisão › Novo Comentário, Ctrl+Alt+M) é uma conversa: outra pessoa responde e você resolve.", "Nota (Shift+F2) é o recado amarelo antigo: fica na célula, sem conversa. O triângulo no canto mostra que existe.", "Layout da Página › Imprimir Títulos › guia Planilha › Comentários e notas: escolha se saem no fim da folha."],
    tarefa: "Deixe um comentário ou uma nota em G20 para a diretoria (ex.: Conferir o custo da Speed Pro).",
    demo: [passo(["G20"], "Clica na célula do recado.", vai("G20"), 1600),
      passo(["Ctrl+Alt+M"], "Ctrl+Alt+M: novo comentário. Escreve e publica.", async function (H, ctx) { var r = H.r("G20"); r.load("address"); await ctx.sync(); ctx.workbook.comments.add(r.address, "Conferir o custo da Speed Pro antes de imprimir."); }, 3000)],
    desfaz: async function (H, ctx) { await IMP.apagaComentario(H, ctx, "G20"); },
    confere: async function (H, ctx) { return IMP.anotada(H, ctx, "G20"); } }, 7),
  C({ t: "HIPERLINK NUM SUMÁRIO", keys: ["I5", "Ctrl+K", "Colocar neste Documento", "A1"],
    passos: ["Planilha grande pede um sumário: cada item é um hiperlink que leva ao lugar certo.", "Escreva em I5 › Ctrl+K › Colocar neste Documento › escolha a aba e a célula A1 › OK.", "Ctrl+K também liga a um site ou a outro arquivo. Para editar sem abrir o link, clique e segure ou use o botão direito."],
    tarefa: "Em I5, crie um hiperlink \"↑ TOPO\" que leve ao topo desta aba, a célula A1 (Ctrl+K).",
    demo: [passo(["I5"], "Escolhe a célula do link.", vai("I5"), 1600),
      passo(["Ctrl+K", "Colocar neste Documento", "A1"], "Ctrl+K › Colocar neste Documento › A1. Um clique e você volta ao topo.", async function (H) { H.r("I5").hyperlink = { documentReference: "'COMANDO E13'!A1", textToDisplay: "↑ TOPO", screenTip: "Voltar ao topo" }; }, 3000)],
    confere: async function (H, ctx) { return IMP.link(H, ctx, "I5"); } }, 8),
  C({ honra: true, t: "PDF, CSV E INSPECIONAR", keys: ["F12", "Tipo: PDF", "Opções", "·", "Arquivo", "Informações", "Inspecionar Documento"],
    passos: ["A tecla F12 (Salvar Como) › Tipo: PDF. Em Opções escolha Planilha ativa ou Seleção. Ou Arquivo › Exportar › Criar PDF/XPS.", "CSV (tecla F12 › CSV UTF-8) salva só a aba ativa, só os valores, sem fórmula e sem formato: é para outro sistema ler.", "Antes de mandar o arquivo: Arquivo › Informações › Verificar Problemas › Inspecionar Documento remove comentários, propriedades e dados ocultos; as Propriedades (Título, Autor) ficam ao lado."],
    tarefa: "Salve esta aba em PDF (tecla F12 › PDF) na sua pasta e abra o PDF para conferir. Depois aperte FIZ.",
    demo: [passo(["F12", "Tipo: PDF"], "O Excel não deixa o PALCO salvar arquivos. Veja o caminho: tecla F12 › Tipo: PDF › Opções › Planilha ativa.", vai("B4:G34"), 3200),
      passo(["Arquivo", "Informações", "Inspecionar Documento"], "Arquivo › Informações › Verificar Problemas › Inspecionar Documento: confira o que vai junto antes de enviar.", vai("B4"), 3200)] }, 9)
];
var CMD = { cod: 13, aba: "COMANDO E13", titulo: "PRONTO PARA <span>IMPRIMIR</span>", resumo: "PRONTO PARA IMPRIMIR · seu resumo de impressão, PDF, comentários e hiperlinks", magicas: MAGICAS, proxima: "o Check-up do Básico (rodada 2)" };

var PERG = ["Antes de imprimir uma tabela larga e comprida, quais ajustes você faz e em que ordem? Por quê?",
  "Qual a diferença entre Congelar Painéis e Imprimir Títulos? E entre comentário e nota?",
  "No desafio da Pedal Forte, que parte do controle deu mais trabalho e como você conferiu que ela continuava certa quando os dados mudaram?",
  "Olhando o Básico inteiro (E01 a E13): qual comando mais mudou o seu jeito de trabalhar e onde você vai usar primeiro?"];

function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>13</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e13 = { AQ: AQ, CMD: CMD, IMP: IMP };

PALCO.modulos[13] = {
  etapas: [
    { id: "aquec1", ic: "🩺", t: "Aquecimento · Check-up do Básico (rodada 1)", d: "12 pedidos de revisão de E07 a E12, com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🖨️", t: "Pronto para imprimir", d: "10 comandos: Ctrl+P, orientação, margens, ajustar, área de impressão, títulos, cabeçalho e rodapé, quebras, comentários, hiperlinks e PDF", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "aquec2", ic: "🔥", t: "Check-up do Básico (rodada 2)", d: "12 pedidos gêmeos, agora sem cola", min: 5, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec2", 2); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Impressão e revisão", d: "24 obstáculos, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e13_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje e o seu Básico inteiro", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚲", t: "Desafio ESTREIA: A FÁBRICA DE BICICLETAS", d: "em breve · monte do zero o controle de produção e vendas da Pedal Forte e prove numa semana de fábrica", min: 70 }]
};
