// PALCO EXCEL · Encontro 12 · Gráficos e minigráficos (motor comum: motor.js)
// Etapas: Gráfico Relâmpago (aquecimento, uma rodada só) · O gráfico certo (10 mágicas) · Pista Ninja · Reflexão · Desafio A Final ao Vivo (e12_final.js).
// Aquecimento refeito em 16/12/2026 (pedido do professor): os comandos NOVOS da aula, feitos junto com a turma (nada de revisão da E11).
// Minigráficos não têm API no Office.js: pelo link a mágica 10 é confirmada pelo aluno (FIZ); a versão VBA confere.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }

// ======================================================================= DADOS DOS GRÁFICOS (aquecimento e mágicas)
var MES6 = [["JAN", 120], ["FEV", 150], ["MAR", 90], ["ABR", 170], ["MAI", 210], ["JUN", 180]];
var TEMP = [["JAN", 28], ["FEV", 29], ["MAR", 27], ["ABR", 24], ["MAI", 21], ["JUN", 19], ["JUL", 18], ["AGO", 20], ["SET", 22], ["OUT", 24], ["NOV", 26], ["DEZ", 27]];
var ORC = [["Aluguel", 1200], ["Mercado", 800], ["Transporte", 300], ["Lazer", 250], ["Outros", 150]];
var CURSO = [["Técnico em Mecatrônica", 42], ["Técnico em Logística", 35], ["Assistente Administrativo", 58], ["Eletricista de Manutenção", 27], ["Operador de Empilhadeira", 64]];
var ESTUDO = [[1, 4.5], [2, 5], [2.5, 6], [3, 6.5], [4, 7], [4.5, 7.5], [5, 8], [6, 8.5], [7, 9], [8, 9.5]];
var AGUA = [["JAN", 30], ["FEV", 55], ["MAR", 85], ["ABR", 100], ["MAI", 110], ["JUN", 115]];
var LOJAS = [["Loja A", 120, 135, 150, 160], ["Loja B", 90, 95, 110, 105], ["Loja C", 150, 140, 165, 180]];
var VLOJA = [["Centro", 320], ["Shopping", 450], ["Bairro", 210], ["Online", 380]], MENTE = [["Ana", 97], ["Bia", 98], ["Caio", 99], ["Davi", 100]];
var MINI = [["Ana", 10, 12, 9, 14, 15, 13], ["Bia", 8, 7, 9, 11, 10, 12], ["Caio", 15, 14, 16, 13, 17, 18], ["Davi", 6, 9, 8, 7, 10, 11]];
var POS = ["E4", "K18"], POS7 = ["H4", "N18"]; // na mágica 7 a tabela vai até F: o gráfico fica à direita dela
function G(o) { var f = async function (H, ctx) { return U().grafico(H, ctx, o); }; f.g = o; return f; }

// ======================================================================= AQUECIMENTO · GRÁFICO RELÂMPAGO (os comandos NOVOS da E12, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista, antes das 10 mágicas (sem rodada 2 e sem revisão da E11: pedido do professor em 12/12/2026).
// Cada pedido é um GRÁFICO desta aba, achado pelo nome da série (o cabeçalho da tabela) ou, nos pedidos 8, 11 e 12, pelo nome do gráfico que o PALCO deixa pronto.
// A rodada confere com uma leitura só por vez; os gráficos pedem uma segunda leitura (as séries de cada um), feita à parte e usada na conferência seguinte.
var AQG = { lista: [], roda: false, ger: 0 }; // ger: cada montagem da aba começa uma geração nova (leitura velha não vale)
function leGraficos() {
  if (AQG.roda) return; AQG.roda = true; var ger = AQG.ger;
  Excel.run(async function (ctx) {
    var cs = ctx.workbook.worksheets.getItem(AQ.aba).charts; cs.load("items/name,items/chartType"); await ctx.sync();
    var l = cs.items.map(function (g) { var s = g.series; s.load("items/name,items/hasDataLabels"); g.title.load("text"); return { g: g, s: s, ax: null }; });
    await ctx.sync();
    // o eixo só do gráfico que mente, numa leitura à parte: se o aluno trocar o tipo dele (pizza não tem eixo), o resto da conferência continua
    l.forEach(function (x) { if (x.g.name === "AQ_MENTE") x.ax = x.g.axes.valueAxis; });
    try { l.forEach(function (x) { if (x.ax) x.ax.load("minimum"); }); await ctx.sync(); } catch (e) { l.forEach(function (x) { x.ax = null; }); }
    if (ger === AQG.ger) AQG.lista = l.map(function (x) { var sa = U().semAcento;
      return { nome: x.g.name, tipo: String(x.g.chartType), series: x.s.items.map(function (y) { return sa(y.name); }), rotulos: x.s.items.some(function (y) { return y.hasDataLabels; }),
        titulo: sa(x.g.title.text), minimo: x.ax ? x.ax.minimum : null }; });
  }).catch(function () {}).then(function () { AQG.roda = false; });
}
function GQ(teste) { return { fora: "gráfico nesta aba", prep: function () { leGraficos(); return AQG; }, ok: function (x, q, h) { return h.lista.some(teste); } }; }
function serie(nome, tipo) { return function (g) { return g.series.length === 1 && g.series[0] === nome && (!tipo || tipo.test(g.tipo)); }; }
function Q(p, k, x) { x.p = p; x.k = k; return x; }
var AQD = {
  visitas: [["MÊS", "VISITAS"], ["JAN", 820], ["FEV", 950], ["MAR", 700], ["ABR", 1100], ["MAI", 1300], ["JUN", 1250]],
  temp: [["MÊS", "TEMPERATURA"]].concat(TEMP),
  gastos: [["ITEM", "GASTOS"], ["Aluguel", 1200], ["Mercado", 800], ["Transporte", 300], ["Lazer", 250], ["Outros", 150]],
  cursos: [["CURSO", "INSCRITOS"], ["Técnico em Química", 31], ["Técnico em Eletrotécnica", 47], ["Auxiliar de Linha de Produção", 55], ["Operador de Logística", 38], ["Desenhista de Moldes", 22]],
  notas: [["HORAS", "NOTA"], [1, 5], [1.5, 5.5], [2, 6], [3, 6], [3.5, 7], [4, 7.5], [5, 8], [6, 8], [7, 9], [8, 9.5]],
  agua: [["MÊS", "ACUMULADO"], ["JAN", 40], ["FEV", 70], ["MAR", 95], ["ABR", 130], ["MAI", 150], ["JUN", 160]],
  lojas: [["LOJA", "JAN", "FEV", "MAR", "ABR"], ["Loja A", 110, 125, 140, 150], ["Loja B", 80, 90, 100, 95], ["Loja C", 140, 130, 160, 175]],
  publico: [["JOGO", "PÚBLICO"], ["Rodada 1", 320], ["Rodada 2", 410], ["Rodada 3", 380], ["Rodada 4", 520]],
  series: [["MÊS", "LOJA A", "LOJA B"], ["JAN", 100, 80], ["FEV", 120, 95], ["MAR", 90, 110], ["ABR", 140, 120]],
  mente: [["VENDEDOR", "VENDAS"], ["Ana", 97], ["Bia", 98], ["Caio", 99], ["Davi", 100]],
  segue: [["MÊS", "SEGUIDORES"], ["JAN", 800], ["FEV", 950], ["MAR", 1300], ["ABR", 1250], ["MAI", 1700], ["JUN", 2400]]
};
// onde cada tabela fica na aba (o canto de cima à esquerda; o cabeçalho fica nessa linha)
var AQT = [["visitas", "H4"], ["temp", "K4"], ["gastos", "N4"], ["cursos", "Q4"], ["notas", "T4"], ["agua", "H19"], ["lojas", "K19"], ["publico", "Q19"], ["series", "H29"], ["mente", "M29"], ["segue", "P29"]];
function cantoAQ(nome) { var t = AQT.filter(function (x) { return x[0] === nome; })[0], m = /^([A-Z])(\d+)$/.exec(t[1]); return { c: m[1].charCodeAt(0), l: +m[2], d: AQD[nome] }; }
function faixaAQ(nome) { var k = cantoAQ(nome); return String.fromCharCode(k.c) + k.l + ":" + String.fromCharCode(k.c + k.d[0].length - 1) + (k.l + k.d.length - 1); }
function cabAQ(nome) { var k = cantoAQ(nome); return String.fromCharCode(k.c) + k.l + ":" + String.fromCharCode(k.c + k.d[0].length - 1) + k.l; }
var AQ = {
  cod: 12, aba: "AQUECIMENTO E12", titulo: "GRÁFICO <span>RELÂMPAGO</span>", ic: "📊", t3: 360, t2: 600, linhas: 20,
  regra1: "Os comandos novos da aula, juntos com o professor: cada pedido é um GRÁFICO nesta aba, feito com uma das tabelas da direita. Os gráficos dos pedidos 8, 11 e 12 já estão prontos embaixo da lista, esperando o conserto.",
  dica: "Selecione a tabela COM o cabeçalho antes de criar o gráfico. Alt+F1 faz colunas na hora; os outros tipos moram em Inserir › Gráficos. Clicando no gráfico aparecem a guia Design do Gráfico e o botão +.",
  apoio: "Arraste cada gráfico novo para um canto livre, para não cobrir as tabelas.",
  monta: async function (ws, ctx) {
    AQG.ger++; AQG.lista = [];
    ws.getRange("H2").values = [["📊 AS TABELAS DOS GRÁFICOS (cada pedido diz qual usar)"]]; ws.getRange("H2").format.font.bold = true; ws.getRange("H2").format.font.color = "#A0442F";
    AQT.forEach(function (t) {
      var a = faixaAQ(t[0]), cab = ws.getRange(cabAQ(t[0]));
      ws.getRange(a).values = AQD[t[0]]; ws.getRange(a).format.fill.color = "#E8EEF6";
      cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true;
    });
    ws.getRange("H:V").format.columnWidth = 64; ws.getRange("Q:Q").format.columnWidth = 170;
    ws.getRange("B18").values = [["⬇ OS GRÁFICOS DOS PEDIDOS 8, 11 E 12 (prontos para consertar)"]]; ws.getRange("B18").format.font.bold = true; ws.getRange("B18").format.font.color = "#A0442F";
    function pronto(tipo, a, nome, de, ate, titulo) { var g = ws.charts.add(tipo, ws.getRange(a), Excel.ChartSeriesBy.columns); g.name = nome; g.setPosition(de, ate); if (titulo) g.title.text = titulo; return g; }
    pronto(Excel.ChartType.columnClustered, "H29:I33", "AQ_SERIES", "B19", "E32", "Vendas por mês");
    pronto(Excel.ChartType.columnClustered, faixaAQ("mente"), "AQ_MENTE", "B34", "E47", "Davi vende muito mais!").axes.valueAxis.minimum = 95;
    pronto(Excel.ChartType.pie, faixaAQ("segue"), "AQ_TIPO", "B49", "E62", "Seguidores por mês");
    await ctx.sync();
  },
  pedidos: [[
    Q("Colunas em 1 segundo: as VISITAS (H4:I10)", ["H4:I10", "Alt+F1"], GQ(serie("visitas", /Column/))),
    Q("Linhas: a TEMPERATURA do ano (K4:L16)", ["K4:L16", "Inserir", "Gráfico de Linhas"], GQ(serie("temperatura", /Line/))),
    Q("Pizza: os GASTOS do mês (N4:O9)", ["N4:O9", "Inserir", "Pizza"], GQ(serie("gastos", /Pie|Doughnut/))),
    Q("Barras: os INSCRITOS de cada curso (Q4:R9)", ["Q4:R9", "Inserir", "Barras"], GQ(serie("inscritos", /Bar/))),
    Q("Dispersão: HORAS × NOTA (T4:U14)", ["T4:U14", "Inserir", "Dispersão (X Y)"], GQ(serie("nota", /XYScatter/))),
    Q("Área, pelos Gráficos Recomendados: a água ACUMULADA (H19:I25)", ["H19:I25", "Inserir", "Gráficos Recomendados", "Área"], GQ(serie("acumulado", /Area/))),
    Q("Colunas das lojas (K19:O22) com os 4 MESES como séries", ["K19:O22", "Alt+F1", "Design do Gráfico", "Alternar Linha/Coluna"],
      GQ(function (g) { return /Column/.test(g.tipo) && g.series.length === 4 && ["jan", "fev", "mar", "abr"].every(function (m) { return g.series.indexOf(m) >= 0; }); })),
    Q("No gráfico Vendas por mês (B19): junte a LOJA B (J29:J33)", ["clique no gráfico", "Design do Gráfico", "Selecionar Dados", "Adicionar", "J29:J33"],
      GQ(function (g) { return g.nome === "AQ_SERIES" && g.series.length === 2; })),
    Q("Colunas do PÚBLICO (Q19:R23) com o título Público por jogo", ["Q19:R23", "Alt+F1", "clique no título", "Público por jogo"], GQ(function (g) { return g.series.length === 1 && g.series[0] === "publico" && /publico por jogo/.test(g.titulo); })),
    Q("No gráfico do PÚBLICO: os Rótulos de Dados ligados", ["clique no gráfico", "botão +", "Rótulos de Dados"], GQ(function (g) { return g.series.length === 1 && g.series[0] === "publico" && g.rotulos; })),
    Q("O gráfico que mente (B34): eixo vertical começando em 0", ["clique no eixo vertical", "Ctrl+1", "Limites › Mínimo", "0"], GQ(function (g) { return g.nome === "AQ_MENTE" && g.minimo === 0; })),
    Q("Os SEGUIDORES em pizza (B49): troque para LINHAS", ["clique no gráfico", "Design do Gráfico", "Alterar Tipo de Gráfico", "Linhas"], GQ(function (g) { return g.nome === "AQ_TIPO" && /Line/.test(g.tipo); }))]]
};

// ======================================================================= O GRÁFICO CERTO (10 mágicas)
var MAGICAS = [
  { fim: 18, graf: true, t: "UM GRÁFICO EM 1 SEGUNDO", antes: [["MÊS", "VENDAS"], ["JAN", "120"], ["FEV", "150"]], depois: [["GRÁFICO"], ["▇ ▆ ▃ ▇ █ ▇"], ["colunas"]],
    ops: ["Desenhou retângulos com Inserir › Formas", "Selecionou os dados e apertou Alt+F1", "Copiou um gráfico da internet"], certa: 1,
    keys: ["B4:C10", "Alt+F1"],
    passos: ["Selecione os dados COM o cabeçalho (B4:C10) e aperte Alt+F1: nasce na hora um gráfico de colunas na própria aba.", "A tecla F11 faz o mesmo numa aba só do gráfico. Pelo menu: Inserir › Gráficos.", "O gráfico fica LIGADO aos dados: mude um valor em C e veja a coluna mudar. Imagem colada não faz isso."],
    tarefa: "Selecione B4:C10 e crie um gráfico de COLUNAS (Alt+F1).",
    cab: ["B4:C4", ["MÊS", "VENDAS"]], vals: [["B5:C10", MES6]], foco: "B4",
    extra: G({ tipo: /Column/, series: 1, valores: MES6.map(function (x) { return x[1]; }), pos: POS }) },
  { fim: 18, graf: true, t: "LINHAS: A TENDÊNCIA NO TEMPO", antes: [["MÊS", "TEMP."], ["JAN", "28"], ["JUL", "18"]], depois: [["GRÁFICO"], ["╲__╱ (linha)"], ["sobe e desce no ano"]],
    ops: ["Colunas, porque são números", "Linha: o tempo no eixo de baixo, a tendência no desenho", "Pizza, uma fatia por mês"], certa: 1,
    keys: ["B4:C16", "Inserir", "Gráfico de Linhas"],
    passos: ["Quando a pergunta é \"como mudou com o tempo?\", o gráfico é de LINHAS: o olho segue a subida e a descida.", "Selecione B4:C16 › Inserir › Gráfico de Linhas (ou de Linhas com Marcadores).", "Os meses precisam estar em ordem no eixo de baixo. Pizza com 12 meses vira uma confusão."],
    tarefa: "Crie um gráfico de LINHAS com B4:C16 (temperatura média por mês).",
    cab: ["B4:C4", ["MÊS", "TEMPERATURA"]], vals: [["B5:C16", TEMP]], foco: "B4",
    extra: G({ tipo: /Line/, series: 1, pos: POS }) },
  { fim: 18, graf: true, t: "PIZZA: AS PARTES DO TODO", antes: [["GASTO", "R$"], ["Aluguel", "1.200"], ["Lazer", "250"]], depois: [["GRÁFICO"], ["◔ pizza"], ["aluguel = 44%"]],
    ops: ["Colunas, uma por gasto", "Pizza: cada fatia é uma parte do mesmo total", "Linhas ligando os gastos"], certa: 1,
    keys: ["B4:C9", "Inserir", "Pizza"],
    passos: ["Pizza responde \"que parte do total é cada coisa?\": as fatias somam 100%.", "Selecione B4:C9 › Inserir › Gráfico de Pizza. Rosca é a prima da pizza, com um furo no meio.", "Pizza só com poucas fatias (até 5 ou 6) e partes de um mesmo total. Para comparar tamanhos, colunas leem melhor."],
    tarefa: "Crie um gráfico de PIZZA com o orçamento de B4:C9.",
    cab: ["B4:C4", ["GASTO", "VALOR"]], vals: [["B5:C9", ORC]], foco: "B4",
    extra: G({ tipo: /Pie|Doughnut/, series: 1, pos: POS }) },
  { fim: 18, graf: true, t: "BARRAS: NOMES COMPRIDOS", antes: [["CURSO", "INSCRITOS"], ["Técnico em Mecatrônica", "42"]], depois: [["GRÁFICO"], ["▬▬▬▬ barras deitadas"], ["nomes legíveis"]],
    ops: ["Colunas e girou o texto 90°", "Barras: deitadas, os nomes longos cabem inteiros", "Diminuiu a fonte até caber"], certa: 1,
    keys: ["B4:C9", "Inserir", "Barras"],
    passos: ["Barras são colunas deitadas. Quando as categorias têm nomes compridos, o nome fica inteiro na frente da barra.", "Selecione B4:C9 › Inserir › Gráfico de Barras › Barras Agrupadas.", "Colunas com nome comprido viram texto inclinado ou cortado. Barras também leem bem em ranking (do maior ao menor)."],
    tarefa: "Crie um gráfico de BARRAS com os cursos de B4:C9.",
    cab: ["B4:C4", ["CURSO", "INSCRITOS"]], vals: [["B5:C9", CURSO]], foco: "B4",
    extra: G({ tipo: /Bar/, series: 1, pos: POS }) },
  { fim: 18, graf: true, t: "DISPERSÃO: UMA MEDIDA CONTRA A OUTRA", antes: [["HORAS", "NOTA"], ["1", "4,5"], ["8", "9,5"]], depois: [["GRÁFICO"], ["· ·  ·· ·· (pontos)"], ["sobe junto"]],
    ops: ["Linhas com as horas no eixo", "Dispersão (X Y): cada aluno é um ponto", "Duas colunas lado a lado"], certa: 1,
    keys: ["B4:C14", "Inserir", "Dispersão (X Y)"],
    passos: ["Dispersão responde \"uma coisa acompanha a outra?\": horas de estudo no eixo X, nota no eixo Y, um ponto por aluno.", "Selecione B4:C14 › Inserir › Dispersão (X Y). Os dois eixos são números.", "Se os pontos sobem juntos da esquerda para a direita, há relação. Linha liga pontos em ordem de tempo, e aqui não há tempo."],
    tarefa: "Crie um gráfico de DISPERSÃO com HORAS DE ESTUDO × NOTA (B4:C14).",
    cab: ["B4:C4", ["HORAS DE ESTUDO", "NOTA"]], vals: [["B5:C14", ESTUDO]], foco: "B4",
    extra: G({ tipo: /XYScatter/, pos: POS }) },
  { fim: 18, graf: true, t: "ÁREA E GRÁFICOS RECOMENDADOS", antes: [["MÊS", "ACUMULADO"], ["JAN", "30"], ["JUN", "115"]], depois: [["GRÁFICO"], ["◢ área cheia"], ["o volume crescendo"]],
    ops: ["Colunas empilhadas à mão", "Área: a linha com o volume pintado embaixo", "Pizza do acumulado"], certa: 1,
    keys: ["B4:C10", "Inserir", "Gráficos Recomendados", "Área"],
    passos: ["Área é um gráfico de linha com o espaço embaixo pintado: mostra o VOLUME que vai se acumulando no tempo.", "Experimente Inserir › Gráficos Recomendados: o Excel sugere tipos a partir dos dados. Escolha Área (na guia Todos os Gráficos).", "Recomendado é sugestão, não ordem: quem decide é a pergunta que o gráfico precisa responder."],
    tarefa: "Crie um gráfico de ÁREA com B4:C10 (água acumulada no ano).",
    cab: ["B4:C4", ["MÊS", "ÁGUA ACUMULADA"]], vals: [["B5:C10", AGUA]], foco: "B4",
    extra: G({ tipo: /Area/, series: 1, pos: POS }) },
  { fim: 18, graf: true, t: "ALTERNAR LINHA/COLUNA", antes: [["", "JAN", "FEV"], ["Loja A", "120", "135"], ["Loja B", "90", "95"]], depois: [["SÉRIES"], ["JAN · FEV · MAR · ABR"], ["(4 séries)"]],
    ops: ["Recortou e colou a tabela de lado", "Design do Gráfico › Alternar Linha/Coluna troca o que é série", "Fez um gráfico para cada mês"], certa: 1,
    keys: ["B4:F7", "Alt+F1", "Design do Gráfico", "Alternar Linha/Coluna"],
    passos: ["Série é cada grupo de barras de uma cor. O Excel escolhe sozinho se as séries são as linhas (lojas) ou as colunas (meses).", "Crie as colunas de B4:F7 e use Design do Gráfico › Alternar Linha/Coluna até as séries serem os 4 MESES.", "Selecionar Dados (mesmo menu) mostra as séries e deixa adicionar, tirar ou reordenar cada uma."],
    tarefa: "Crie um gráfico de colunas com B4:F7 em que as SÉRIES sejam os 4 meses (Alternar Linha/Coluna).",
    cab: ["B4:F4", ["LOJA", "JAN", "FEV", "MAR", "ABR"]], vals: [["B5:F7", LOJAS]], foco: "B4",
    extra: G({ tipo: /Column/, series: 4, pos: POS7 }) },
  { fim: 18, graf: true, t: "TÍTULO E RÓTULOS", antes: [["LOJA", "VENDAS"], ["Centro", "320"]], depois: [["GRÁFICO"], ["Vendas por loja"], ["▇ 320  ▇ 450 ..."]],
    ops: ["Escreveu o título numa caixa de texto por cima", "Clicou no título do gráfico e ligou os Rótulos de Dados (botão +)", "Colocou os números numa tabela ao lado"], certa: 1,
    keys: ["Alt+F1", "clique no título", "Vendas por loja", "botão +", "Rótulos de Dados"],
    passos: ["Clique no título do gráfico e escreva \"Vendas por loja\": título bom diz o que o gráfico mostra.", "No botão + ao lado do gráfico (Elementos), ligue Rótulos de Dados: cada coluna mostra o seu número.", "Layout Rápido e Estilos de Gráfico (Design do Gráfico) mudam título, legenda e cores de uma vez."],
    tarefa: "Crie um gráfico de colunas com B4:C8, com o título \"Vendas por loja\" e os Rótulos de Dados ligados.",
    cab: ["B4:C4", ["LOJA", "VENDAS"]], vals: [["B5:C8", VLOJA]], foco: "B4",
    extra: G({ tipo: /Column/, titulo: /vendas por loja/, rotulos: true, pos: POS }) },
  { fim: 18, t: "O GRÁFICO QUE MENTE", antes: [["VENDEDOR", "VENDAS"], ["Ana", "97"], ["Davi", "100"]], depois: [["EIXO"], ["começava em 95"], ["agora começa em 0"]],
    ops: ["Apagou o gráfico e desistiu", "Formatar Eixo › Mínimo = 0: a diferença volta ao tamanho real", "Aumentou o gráfico"], certa: 1,
    keys: ["clique no eixo vertical", "Ctrl+1", "Limites › Mínimo", "0"],
    passos: ["O gráfico ao lado começa o eixo em 95: Davi parece vender o quádruplo da Ana, mas a diferença real é de 3%.", "Clique no eixo vertical › Ctrl+1 (Formatar Eixo) › Limites › Mínimo: digite 0.", "Eixo cortado é o truque mais comum para enganar com gráfico. Em colunas, o eixo começa no zero."],
    tarefa: "Conserte o gráfico deste bloco: o eixo vertical precisa começar em 0.",
    cab: ["B4:C4", ["VENDEDOR", "VENDAS"]], vals: [["B5:C8", MENTE]],
    monta: function (H) { var g = U().criaGrafico(H, Excel.ChartType.columnClustered, "B4:C8", "MENTE", POS); g.title.text = "Davi vende muito mais!"; g.axes.valueAxis.minimum = 95; },
    extra: G({ nome: "MENTE", minimo: 0 }) },
  { fim: 8, honra: true, t: "MINIGRÁFICOS", antes: [["VENDEDOR", "JAN … JUN"], ["Ana", "10 12 9 14 15 13"]], depois: [["VENDEDOR", "TENDÊNCIA"], ["Ana", "╱╲╱‾ (dentro da célula)"]],
    ops: ["Um gráfico grande para cada vendedor", "Inserir › Minigráficos › Linha: um gráfico dentro de cada célula", "Desenhou setas com o teclado"], certa: 1,
    keys: ["I5:I8", "Inserir", "Minigráficos", "Linha", "C5:H8"],
    passos: ["Minigráfico é um gráfico pequeno que mora DENTRO de uma célula: ótimo para mostrar a tendência de cada linha da tabela.", "Selecione I5:I8 › Inserir › Minigráficos › Linha › Intervalo de dados: C5:H8. Também há Coluna e Ganhos/Perdas.", "A guia Minigráfico marca o ponto mais alto e o mais baixo. Para apagar, use Limpar na guia Minigráfico (Delete não apaga)."],
    tarefa: "Em I5:I8, crie minigráficos de LINHA com os dados C5:H8 (um por vendedor) e aperte FIZ.",
    cab: ["B4:I4", ["VENDEDOR", "JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "TENDÊNCIA"]], vals: [["B5:H8", MINI]], alvo: "I5:I8" }
];
// ------------------------------------------------------------------ MODO FANTASMA: o PALCO faz cada comando na planilha real, desfaz e passa a vez
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
// gabarito (sol) na planilha: um = só a 1ª célula; tudo = a faixa inteira, copiada como a alça
function um(k, d, chave, ms) { return passo(k, d, async function (H, ctx, Mg) { PALCO.motor.u.escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, d, chaves, ms) { return passo(k, d, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); PALCO.motor.u.escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
function graf(tipo, a, porLinha, pos) { return async function (H) { var g = PALCO.motor.u.criaGrafico(H, Excel.ChartType[tipo], a, "DEMO", pos || POS, porLinha ? false : undefined); g.name = "PALCO_" + Date.now(); }; }
async function novo(H, ctx, Mg) { return PALCO.motor.u.graficoNovo(H.ws, ctx, Mg.antesGraf); }
var DEMOS = [
  [passo(["B4:C10"], "Seleciona a tabela inteira, com o cabeçalho.", vai("B4:C10"), 1400),
   passo(["Alt+F1"], "Alt+F1: um gráfico de colunas em 1 segundo, ao lado da tabela.", graf("columnClustered", "B4:C10"), 2800)],
  [passo(["B4:C16"], "Seleciona os 12 meses.", vai("B4:C16"), 1400),
   passo(["Inserir", "Gráfico de Linhas"], "Inserir › Linhas: a linha mostra a tendência no tempo, subindo e descendo.", graf("line", "B4:C16"), 2800)],
  [passo(["B4:C9"], "Seleciona o orçamento.", vai("B4:C9"), 1400),
   passo(["Inserir", "Pizza"], "Inserir › Pizza: cada fatia é uma parte do todo. Funciona com poucas partes.", graf("pie", "B4:C9"), 2800)],
  [passo(["B4:C9"], "Seleciona os cursos: nomes compridos.", vai("B4:C9"), 1400),
   passo(["Inserir", "Barras"], "Inserir › Barras: deitadas, os nomes cabem e dá para ler.", graf("barClustered", "B4:C9"), 2800)],
  [passo(["B4:C14"], "Seleciona HORAS DE ESTUDO e NOTA.", vai("B4:C14"), 1400),
   passo(["Inserir", "Dispersão (X Y)"], "Inserir › Dispersão: cada aluno é um ponto. Mais horas, nota mais alta.", graf("xyscatter", "B4:C14"), 2800)],
  [passo(["B4:C10"], "Seleciona a água acumulada.", vai("B4:C10"), 1400),
   passo(["Inserir", "Gráficos Recomendados", "Área"], "Gráficos Recomendados › Área: o volume crescendo, com a área cheia embaixo da linha.", graf("area", "B4:C10"), 2800)],
  [passo(["B4:F7", "Alt+F1"], "Alt+F1: o Excel escolheu as LOJAS como séries (3 cores).", graf("columnClustered", "B4:F7", true, POS7), 2800),
   passo(["Design do Gráfico", "Alternar Linha/Coluna"], "Design do Gráfico › Alternar Linha/Coluna: agora os 4 MESES são as séries.", async function (H, ctx, Mg) { var g = await novo(H, ctx, Mg); if (g) g.setData(H.r("B4:F7"), Excel.ChartSeriesBy.columns); }, 2800)],
  [passo(["Alt+F1"], "Alt+F1 com B4:C8.", graf("columnClustered", "B4:C8"), 2200),
   passo(["clique no título", "Vendas por loja"], "Clica no título e escreve: Vendas por loja.", async function (H, ctx, Mg) { var g = await novo(H, ctx, Mg); if (g) { g.title.text = "Vendas por loja"; g.title.visible = true; } }, 2400),
   passo(["botão +", "Rótulos de Dados"], "Botão + › Rótulos de Dados: o número em cima de cada coluna.", async function (H, ctx, Mg) { var g = await novo(H, ctx, Mg); if (g) { var s = g.series; s.load("items"); await ctx.sync(); s.items.forEach(function (x) { x.hasDataLabels = true; }); } }, 2600)],
  [passo(["clique no eixo vertical"], "Olha o eixo: começa em 95. Uma diferença de 3 vendas parece enorme.", vai("B4:C8"), 2600),
   passo(["Ctrl+1", "Limites › Mínimo", "0"], "Clica no eixo, Ctrl+1 › Limites › Mínimo: 0. Agora as colunas contam a verdade.", async function (H) { H.ws.charts.getItem("MENTE_" + H.off).axes.valueAxis.minimum = 0; }, 3000)],
  [passo(["I5:I8"], "O Excel não deixa o PALCO desenhar minigráficos. Veja o caminho: seleciona I5:I8.", vai("I5:I8"), 2600),
   passo(["Inserir", "Minigráficos", "Linha", "C5:H8"], "Inserir › Minigráficos › Linha › Intervalo de dados C5:H8 › OK: um gráfico pequeno dentro de cada célula.", vai("C5:H8"), 3200)]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
MAGICAS[8].graf = true; // o PALCO cria o gráfico que mente: na volta da demo ele é refeito, sem apagar os gráficos dos comandos anteriores
// o texto da tarefa anda com o bloco (B4 vira B28…), mas o nome da tecla não: Alt+F1 continua Alt+F1 em todos os blocos
function dTxt(t, off) {
  var g = [];
  return U().dTxt(String(t).replace(/Alt\+F\d+/g, function (m) { g.push(m); return "\u0001" + (g.length - 1) + "\u0002"; }), off).replace(/\u0001(\d+)\u0002/g, function (m, i) { return g[+i]; });
}
var CMD = { cod: 12, aba: "COMANDO E12", titulo: "O GRÁFICO <span>CERTO</span>", resumo: "O GRÁFICO CERTO · seu resumo de gráficos e minigráficos", magicas: MAGICAS, proxima: "a Pista Ninja", dTxt: dTxt };

var PERG = ["Para cada pergunta, qual gráfico você escolheria e por quê: comparar vendas de lojas; mostrar a temperatura no ano; mostrar as partes de um orçamento.",
  "O que muda quando você alterna linha/coluna? Como você decide o que vai ser a série?",
  "Como um gráfico pode enganar? Conte como você consertou o gráfico que mentia.",
  "Por que um gráfico ligado aos dados é melhor do que a imagem de um gráfico?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>12</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e12 = { AQ: AQ, AQG: AQG, AQD: AQD, faixaAQ: faixaAQ, CMD: CMD, dTxt: dTxt };

PALCO.modulos[12] = {
  etapas: [
    { id: "aquec1", ic: "📊", t: "Aquecimento · Gráfico Relâmpago", d: "12 gráficos com os comandos novos da aula (Alt+F1, linhas, pizza, barras, dispersão, área, séries, título, rótulos, eixo e Alterar Tipo), feitos junto com o professor e com as teclas à vista", min: 20, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "📊", t: "O gráfico certo", d: "10 mágicas: Alt+F1, colunas, linhas, pizza, barras, dispersão, área, séries, títulos, eixo honesto e minigráficos", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Gráficos", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e12_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "📺", t: "Desafio A FINAL AO VIVO", d: "7 fases · dirija a arte da transmissão da final de futsal: colunas com Ctrl, linhas com o minuto no eixo, pizza sem o TOTAL, barras com o 1º no topo, Alternar Linha/Coluna, dispersão com o X certo e o Canal Rival", min: 70, abrir: extra("e12_final.js", "A FINAL <span>AO VIVO</span>") }]
};
