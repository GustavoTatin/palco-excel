// PALCO EXCEL · Encontro 13 · Impressão e Estreia do Básico (motor comum: motor.js)
// Etapas: Gráfico Relâmpago 1 (aquecimento) · Pronto para imprimir (10 comandos) · Gráfico Relâmpago 2 · Pista Ninja · Reflexão · Desafio A FÁBRICA DE BICICLETAS (e13_fabrica.js). Aquecimento de volta em 12/12/2026 (pedido do professor): revisão da E12 feita junto com a turma.
// Configuração de página é da ABA inteira: cada comando confere só a sua propriedade, e a volta da demo desfaz só ela.
// PDF, CSV e Inspecionar Documento não têm API no Office.js: o comando 10 é confirmado pelo aluno (FIZ).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function S(a, m, d) { return PALCO.serial(a, m, d); }

// ======================================================================= LEITURA DA CONFIGURAÇÃO DE PÁGINA (usada também pela Pista)
function semAba(a) { return String(a || "").split(",").map(function (x) { return x.replace(/^.*!/, "").replace(/\$/g, "").toUpperCase(); }).join(","); }
var IMP = {
  semAba: semAba,
  pagina: async function (H, ctx) {
    var p = H.ws.pageLayout; p.load("orientation,leftMargin,rightMargin,topMargin,bottomMargin,centerHorizontally,centerVertically,zoom,printGridlines,printHeadings,blackAndWhite"); await ctx.sync();
    return { orient: String(p.orientation).toLowerCase(), esq: p.leftMargin, dir: p.rightMargin, cima: p.topMargin, baixo: p.bottomMargin, ch: p.centerHorizontally, cv: p.centerVertically, zoom: p.zoom || {},
      grade: !!p.printGridlines, titulos: !!p.printHeadings, pb: !!p.blackAndWhite };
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
  // comentário (Ctrl+Alt+M) ou nota (Shift+F2) na célula; comentario e nota separam os dois
  anotada: async function (H, ctx, a) { return (await IMP.comentario(H, ctx, a)) || (await IMP.nota(H, ctx, a)); },
  comentario: async function (H, ctx, a) {
    var r = H.r(a); r.load("address"); await ctx.sync();
    try { var c = ctx.workbook.comments.getItemByCell(r.address); c.load("content"); await ctx.sync(); return !!c.content; } catch (e) { return false; }
  },
  nota: async function (H, ctx, a) {
    var r = H.r(a); r.load("address"); await ctx.sync();
    try {
      var ns = H.ws.notes; ns.load("items"); await ctx.sync();
      var ls = ns.items.map(function (n) { var l = n.getLocation(); l.load("address"); return l; }); await ctx.sync();
      var alvo = semAba(r.address); return ls.some(function (l) { return semAba(l.address) === alvo; });
    } catch (e) { return false; }
  },
  // destino do hiperlink da célula, sem a aba e sem $ ("" se não houver link para dentro da pasta)
  destino: async function (H, ctx, a) { var r = H.r(a); r.load("hyperlink"); await ctx.sync(); var h = r.hyperlink || {}; return h.documentReference ? semAba(String(h.documentReference).replace(/^#/, "").split(":")[0]) : ""; },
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

// ======================================================================= AQUECIMENTO · GRÁFICO RELÂMPAGO (revisão da E12, feito junto com o professor)
// Como nas aulas anteriores: rodada 1 com as teclas à vista (antes dos comandos) e rodada 2 gêmea, sem cola (depois dos comandos).
// Cada pedido é um gráfico: a resposta fica na aba (→ gráfico), e o PALCO confere o tipo, o título, a legenda e o eixo dos gráficos da aba.
// Os 2 gráficos que o PALCO cria pronto (A MENTIRA e O TIPO ERRADO) têm nome PALCO_ e não contam como gráfico do aluno.
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function graficos(ctx, ws) { // um só load por conferência, dividido por todos os pedidos
  if (!ctx._palcoG13) { var ch = ws.charts; ch.load("items/name,items/chartType,items/title/text,items/legend/position"); ctx._palcoG13 = ch; }
  return ctx._palcoG13;
}
function GR(tipo, titulo, legenda) { // um gráfico do aluno com esse tipo (e título / legenda, se pedidos)
  return { fora: "gráfico", prep: graficos, ok: function (x, q, h) {
    return h.items.some(function (g) { return !/^PALCO_/.test(g.name) && tipo.test(String(g.chartType)) && (!titulo || titulo.test(sa(g.title.text))) && (!legenda || String(g.legend.position) === legenda); }); } };
}
function PR(nome, o) { // um gráfico que o PALCO criou pronto: eixo começando em 0 ou tipo trocado
  return { fora: "gráfico " + nome.replace("PALCO_", ""), prep: function (ctx, ws) { var g = ws.charts.getItemOrNullObject(nome); g.load("name,chartType"); if (o.minimo != null) g.axes.valueAxis.load("minimum"); return g; },
    ok: function (x, q, g) { return !g.isNullObject && (!o.tipo || o.tipo.test(String(g.chartType))) && (o.minimo == null || g.axes.valueAxis.minimum === o.minimo); } };
}
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
// os dados de cada rodada (gêmeos: mesmo comando, outro assunto)
var AQD = [null, {
  col: ["MÊS", "VENDAS", [["JAN", 120], ["FEV", 150], ["MAR", 90], ["ABR", 170], ["MAI", 210], ["JUN", 180]]],
  lin: ["MÊS", "TEMP. (°C)", [["JAN", 28], ["FEV", 29], ["MAR", 27], ["ABR", 24], ["MAI", 21], ["JUN", 19], ["JUL", 18], ["AGO", 20], ["SET", 22], ["OUT", 24], ["NOV", 26], ["DEZ", 27]]],
  piz: ["GASTO", "R$", [["Aluguel", 1200], ["Mercado", 800], ["Transporte", 300], ["Lazer", 250], ["Outros", 150]]],
  bar: ["CURSO", "INSCRITOS", [["Técnico em Mecatrônica", 42], ["Técnico em Logística", 35], ["Assistente Administrativo", 58], ["Eletricista de Manutenção", 27], ["Operador de Empilhadeira", 64]]],
  dis: ["HORAS DE ESTUDO", "NOTA", [[1, 4.5], [2, 5], [2.5, 6], [3, 6.5], [4, 7], [4.5, 7.5], [5, 8], [6, 8.5], [7, 9], [8, 9.5]]],
  are: ["MÊS", "ACUMULADO", [["JAN", 30], ["FEV", 55], ["MAR", 85], ["ABR", 100], ["MAI", 110], ["JUN", 115]]],
  men: ["VENDEDOR", "VENDAS", [["Ana", 97], ["Bia", 98], ["Caio", 99], ["Davi", 100]]],
  tip: ["MÊS", "VISITAS", [["JAN", 310], ["FEV", 290], ["MAR", 350], ["ABR", 400], ["MAI", 380], ["JUN", 420], ["JUL", 460], ["AGO", 440]]],
  tLin: "Temperatura no ano", tBar: "Inscritos por curso", tDis: "Estudo e nota",
  txt: ["as VENDAS de cada mês", "a TEMPERATURA ao longo do ano", "para onde vai o dinheiro (GASTOS)", "INSCRITOS por CURSO (nomes compridos)", "HORAS DE ESTUDO contra NOTA", "o ACUMULADO crescendo"]
}, {
  col: ["TURNO", "PEÇAS", [["Manhã", 340], ["Tarde", 310], ["Noite", 260]]],
  lin: ["MÊS", "CHUVA (mm)", [["JAN", 240], ["FEV", 215], ["MAR", 180], ["ABR", 75], ["MAI", 70], ["JUN", 55], ["JUL", 45], ["AGO", 40], ["SET", 80], ["OUT", 125], ["NOV", 145], ["DEZ", 200]]],
  piz: ["O DIA", "HORAS", [["Sono", 8], ["Trabalho", 8], ["Estudo", 3], ["Transporte", 2], ["Lazer", 3]]],
  bar: ["CIDADE", "ALUNOS", [["Suzano", 48], ["Mogi das Cruzes", 31], ["Poá", 17], ["Ferraz de Vasconcelos", 22], ["Itaquaquecetuba", 26]]],
  dis: ["KM DE TREINO", "TEMPO (min)", [[10, 62], [15, 58], [20, 55], [25, 53], [30, 50], [35, 49], [40, 47], [45, 46]]],
  are: ["SEMANA", "INSCRITOS", [["S1", 12], ["S2", 30], ["S3", 47], ["S4", 60], ["S5", 71], ["S6", 78]]],
  men: ["LINHA", "PEÇAS", [["Linha 1", 196], ["Linha 2", 198], ["Linha 3", 199], ["Linha 4", 200]]],
  tip: ["DIA", "PEDIDOS", [["SEG", 42], ["TER", 38], ["QUA", 51], ["QUI", 47], ["SEX", 60], ["SÁB", 72], ["DOM", 30]]],
  tLin: "Chuva no ano", tBar: "Alunos por cidade", tDis: "Treino e tempo",
  txt: ["as PEÇAS de cada turno", "a CHUVA ao longo do ano", "as HORAS do dia", "ALUNOS por CIDADE (nomes compridos)", "KM DE TREINO contra TEMPO", "os INSCRITOS crescendo"]
}];
// onde fica cada bloco de dados na aba (as colunas B:E são da lista de pedidos)
var AQB = { col: "G2", lin: "J2", piz: "M2", bar: "P2", dis: "S2", are: "V2", men: "G22", tip: "J22" };
function blocoG(ws, a, d) {
  var m = /^([A-Z]+)(\d+)$/.exec(a), c1 = m[1], r1 = +m[2], c2 = String.fromCharCode(c1.charCodeAt(0) + 1), r2 = r1 + d[2].length;
  ws.getRange(c1 + r1 + ":" + c2 + r2).values = [[d[0], d[1]]].concat(d[2]);
  var cab = ws.getRange(c1 + r1 + ":" + c2 + r1); cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true;
  ws.getRange(c1 + (r1 + 1) + ":" + c2 + r2).format.fill.color = "#E8EEF6";
  return c1 + r1 + ":" + c2 + r2;
}
function faixa(k, n) { var d = AQD[n][k]; return AQB[k] + ":" + String.fromCharCode(AQB[k].charCodeAt(0) + 1) + (+AQB[k].slice(1) + d[2].length); }
function rodadaG(n) {
  var d = AQD[n], t = function (s) { return new RegExp(sa(s).split(" ")[0]); }, um = n === 1;
  return [
    Q("COLUNAS: " + d.txt[0] + " (" + faixa("col", n) + ")", um && [faixa("col", n), "Alt+F1"], GR(/^Column/)),
    Q("LINHAS: " + d.txt[1] + " (" + faixa("lin", n) + ")", um && [faixa("lin", n), "Inserir", "Linhas"], GR(/^Line/)),
    Q("PIZZA: " + d.txt[2] + " (" + faixa("piz", n) + ")", um && [faixa("piz", n), "Inserir", "Pizza"], GR(/^(Pie|Doughnut)/)),
    Q("BARRAS: " + d.txt[3] + " (" + faixa("bar", n) + ")", um && [faixa("bar", n), "Inserir", "Barras"], GR(/^Bar/)),
    Q("DISPERSÃO: " + d.txt[4] + " (" + faixa("dis", n) + ")", um && [faixa("dis", n), "Inserir", "Dispersão"], GR(/^XY/)),
    Q("ÁREA: " + d.txt[5] + " (" + faixa("are", n) + ")", um && [faixa("are", n), "Inserir", "Área"], GR(/^Area/)),
    Q("Título do gráfico de LINHAS: \"" + d.tLin + "\"", um && ["clique no título", "digite", "Enter"], GR(/^Line/, t(d.tLin))),
    Q("Legenda da PIZZA embaixo", um && ["+ (Elementos)", "Legenda", "Abaixo"], GR(/^(Pie|Doughnut)/, null, "Bottom")),
    Q("Título do gráfico de BARRAS: \"" + d.tBar + "\"", um && ["clique no título", "digite", "Enter"], GR(/^Bar/, t(d.tBar))),
    Q("Título da DISPERSÃO: \"" + d.tDis + "\"", um && ["clique no título", "digite", "Enter"], GR(/^XY/, t(d.tDis))),
    Q("O gráfico A MENTIRA (pronto): o eixo vertical começa em 0", um && ["Ctrl+1 no eixo", "Mínimo", "0"], PR("PALCO_MENTIRA", { minimo: 0 })),
    Q("O gráfico O TIPO ERRADO (pizza pronta): vira LINHAS", um && ["Design", "Alterar Tipo", "Linhas"], PR("PALCO_TIPO", { tipo: /^Line/ }))];
}
var AQ = {
  cod: 13, aba: "AQUECIMENTO E13", titulo: "GRÁFICO <span>RELÂMPAGO</span>", ic: "📊", t3: 420, t2: 660,
  regra1: "Cada pedido é um GRÁFICO feito com os dados da direita (G em diante). Selecione o bloco certo e use o comando da E12. Vamos juntos!",
  regra2: "Pedidos gêmeos, outros dados e nenhuma cola. Quantas vezes mais rápido você ficou?",
  dica: "Revisão da E12: colunas comparam, linhas mostram o tempo, pizza mostra as partes, barras aguentam nome comprido e dispersão cruza duas medidas. Eixo honesto começa em 0.",
  apoio: "Os dados estão de G2 em diante; A MENTIRA e O TIPO ERRADO já estão prontos embaixo.",
  monta: async function (ws, ctx, n) {
    var d = AQD[n];
    ws.getRange("G:X").format.columnWidth = 64; ws.getRange("P:P").format.columnWidth = 150;
    ws.getRange("G1").values = [["📊 DADOS PARA OS GRÁFICOS"]]; ws.getRange("G1").format.font.bold = true; ws.getRange("G1").format.font.color = "#A0442F";
    Object.keys(AQB).forEach(function (k) { blocoG(ws, AQB[k], d[k]); });
    ws.getRange("G21").values = [["🛠️ GRÁFICOS PRONTOS PARA CONSERTAR"]]; ws.getRange("G21").format.font.bold = true; ws.getRange("G21").format.font.color = "#A0442F";
    var m = ws.charts.add(Excel.ChartType.columnClustered, ws.getRange(faixa("men", n)), Excel.ChartSeriesBy.columns);
    m.name = "PALCO_MENTIRA"; m.title.text = "A MENTIRA"; m.axes.valueAxis.minimum = d.men[2][0][1] - 2; m.setPosition("G32", "L46");
    var p = ws.charts.add(Excel.ChartType.pie, ws.getRange(faixa("tip", n)), Excel.ChartSeriesBy.columns);
    p.name = "PALCO_TIPO"; p.title.text = "O TIPO ERRADO"; p.setPosition("N32", "S46");
    await ctx.sync();
  },
  pedidos: [rodadaG(1), rodadaG(2)]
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
var CMD = { cod: 13, aba: "COMANDO E13", titulo: "PRONTO PARA <span>IMPRIMIR</span>", resumo: "PRONTO PARA IMPRIMIR · seu resumo de impressão, PDF, comentários e hiperlinks", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Antes de imprimir uma tabela larga e comprida, quais ajustes você faz e em que ordem? Por quê?",
  "Qual a diferença entre Congelar Painéis e Imprimir Títulos? E entre comentário e nota?",
  "No desafio da Pedal Forte, que parte do controle deu mais trabalho e como você conferiu que ela continuava certa quando os dados mudaram?",
  "Olhando o Básico inteiro (E01 a E13): qual comando mais mudou o seu jeito de trabalhar e onde você vai usar primeiro?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E12)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>13</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e13 = { CMD: CMD, IMP: IMP, AQ: AQ };

PALCO.modulos[13] = {
  etapas: [
    { id: "aquec1", ic: "📊", t: "Aquecimento · Gráfico Relâmpago (rodada 1)", d: "12 gráficos de revisão da E12 (colunas, linhas, pizza, barras, dispersão, área, títulos, legenda e eixo honesto), com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🖨️", t: "Pronto para imprimir", d: "10 comandos: Ctrl+P, orientação, margens, ajustar, área de impressão, títulos, cabeçalho e rodapé, quebras, comentários, hiperlinks e PDF", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "aquec2", ic: "🔥", t: "Gráfico Relâmpago (rodada 2)", d: "12 gráficos gêmeos, outros dados, agora sem cola", min: 5, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec2", 2); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Impressão", d: "24 obstáculos em 8 estações de impressão, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e13_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje e o seu Básico inteiro", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚲", t: "Desafio ESTREIA: A FÁBRICA DE BICICLETAS", d: "7 dias de fábrica · monte do zero o controle de produção e vendas da Pedal Forte: cadastro formatado, custo com $, fechamento, sinal do pátio, SOMASE das lojas, balcão com PROCV e o relatório pronto para imprimir. Cada dia passa pelo Turno da Noite", min: 70, abrir: extra("e13_fabrica.js", "A FÁBRICA DE <span>BICICLETAS</span>") }]
};
