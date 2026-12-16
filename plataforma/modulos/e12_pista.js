// PALCO EXCEL · Encontro 12 · PISTA NINJA DE GRÁFICOS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. Cada gráfico certo é arrumado pelo PALCO no lado direito do bloco.
var u = PALCO.motor.u;
function col(v) { return v.map(function (x) { return [x]; }); }
function G(o) { o.pos = o.pos || ["F4", "L18"]; var f = async function (H, ctx) { return u.grafico(H, ctx, o); }; f.g = o; return f; }
function busca(t, k, c) { for (var i = 0; i < t.length; i++) if (u.igual(t[i][0], k)) return t[i][c]; return null; }

var PRECO = [["Caneta", 2.5], ["Caderno", 18.9], ["Mochila", 129.9], ["Lápis", 1.2], ["Estojo", 24.5], ["Régua", 3.8]], QP = ["Mochila", "Estojo", "Caderno", "Régua", "Caneta", "Lápis"];
var VEND = [["Ana", 300], ["Bia", 250], ["Caio", 400], ["Ana", 150], ["Davi", 200], ["Bia", 350], ["Caio", 100], ["Davi", 300], ["Ana", 220], ["Bia", 80], ["Caio", 260], ["Davi", 90]], QV = ["Ana", "Bia", "Caio", "Davi"];
var METAS = [["Centro", 400], ["Shopping", 500], ["Bairro", 250], ["Online", 350]], VLOJA = [["Centro", 380], ["Shopping", 520], ["Bairro", 210], ["Online", 400]];
var GOLS = [["Leões", 18], ["Águias", 12], ["Tubarões", 21], ["Lobos", 9], ["Falcões", 15]];
var ANO2 = [["Camiseta", 120, 150], ["Boné", 80, 95], ["Tênis", 60, 72], ["Meia", 200, 180], ["Mochila", 35, 50]];
var CANAL = [["JAN", 50, 20], ["FEV", 55, 30], ["MAR", 48, 41], ["ABR", 60, 52]];
var VISIT = [["JAN", 1200], ["FEV", 1350], ["MAR", 1100], ["ABR", 1600], ["MAI", 1800], ["JUN", 2100], ["JUL", 2500], ["AGO", 2300], ["SET", 1900], ["OUT", 1700], ["NOV", 1500], ["DEZ", 2600]];
var VIS2 = VISIT.map(function (x, i) { return [x[0], x[1] - 200 + (i * 37) % 300, x[1]]; });
var DOLAR = [["Sem 1", 5.42], ["Sem 2", 5.38], ["Sem 3", 5.51], ["Sem 4", 5.47], ["Sem 5", 5.6], ["Sem 6", 5.55]];
var ORIG = [["Suzano", 18], ["Mogi", 9], ["Poá", 5], ["Ferraz", 7]], APPS = [["Vídeos", 140], ["Mensagens", 90], ["Jogos", 60]];
var ORC = [["Aluguel", 1200], ["Mercado", 800], ["Transporte", 300], ["Lazer", 250], ["Outros", 150]];
var CURSOS = [["Técnico em Automação Industrial", 38], ["Técnico em Desenvolvimento de Sistemas", 52], ["Mecânico de Manutenção de Máquinas", 29], ["Assistente de Recursos Humanos", 44], ["Operador de Processos Químicos", 23]];
var ALTPESO = [[1.55, 52], [1.6, 58], [1.65, 61], [1.7, 66], [1.72, 70], [1.75, 72], [1.8, 79], [1.82, 80], [1.85, 84], [1.9, 90]];
var CHUVA = [["JAN", 250], ["FEV", 470], ["MAR", 640], ["ABR", 720], ["MAI", 770], ["JUN", 800]];
var PROD2 = [["Notebook", 12, 15, 9, 18], ["Tablet", 7, 6, 11, 10]];
var LOJA2 = [["JAN", 100, 80], ["FEV", 120, 95], ["MAR", 90, 110], ["ABR", 140, 120], ["MAI", 160, 150], ["JUN", 150, 170]];
var CIDA = [["Suzano", 52, 58, 61], ["Mogi", 70, 75, 73], ["Poá", 31, 33, 36], ["Ferraz", 44, 47, 50]];
var PUBLI = [["SEG", 120], ["TER", 95], ["QUA", 140], ["QUI", 160]], DOAC = [["Roupas", 320], ["Alimentos", 540], ["Livros", 180], ["Brinquedos", 250], ["Higiene", 210]];
var PRODUC = [["Turno A", 480], ["Turno B", 495], ["Turno C", 470], ["Turno D", 500]];
var SEGUI = [["JAN", 800], ["FEV", 950], ["MAR", 1300], ["ABR", 1250], ["MAI", 1700], ["JUN", 2400], ["JUL", 2300], ["AGO", 2900], ["SET", 3500], ["OUT", 3400], ["NOV", 4100], ["DEZ", 5000]];
var AREA = [["Produção", 45000], ["Pessoal", 30000], ["Marketing", 8000], ["Manutenção", 12000]];
var TREINO = [[2, 1], [3, 1], [4, 2], [5, 2], [6, 3], [7, 3], [8, 4], [9, 5], [10, 5], [12, 6]];

var OBST = [
  // 1 · REVISÃO: BUSCA E RESUMO PARA O GRÁFICO
  { e: 0, fim: 18, graf: true, t: "PREÇOS: C5:C10 = PROCV do preço de cada produto na tabela H5:I10; depois um gráfico de COLUNAS de B4:C10.", keys: ["=PROCV(", "B5", ";", "H5:I10", "F4", ";2;0)", "·", "B4:C10", "Alt+F1"],
    cab: ["B4:C4", ["PRODUTO", "PREÇO"]], vals: [["B5:B10", col(QP)], ["H4:I4", [["PRODUTO", "PREÇO"]]], ["H5:I10", PRECO]], viva: [["C5:C10", "VLOOKUP(B5,$H$5:$I$10,2,FALSE)", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { return busca(PRECO, QP[i], 1); }, fn: "VLOOKUP" }], extra: G({ tipo: /Column/, series: 1, pos: ["B11", "G18"] }) },
  { e: 0, fim: 18, graf: true, t: "RANKING: C5:C8 = SOMASE das vendas de cada vendedor (dados em H5:I16); depois um gráfico de BARRAS de B4:C8.", keys: ["=SOMASE(", "H5:H16", "F4", ";", "B5", ";", "I5:I16", "F4", ")", "·", "Barras"],
    cab: ["B4:C4", ["VENDEDOR", "TOTAL"]], vals: [["B5:B8", col(QV)], ["H4:I4", [["VENDEDOR", "VALOR"]]], ["H5:I16", VEND]], viva: [["C5:C8", "SUMIF($H$5:$H$16,B5,$I$5:$I$16)", "n"]],
    conf: [{ a: "C5:C8", v: function (i) { return VEND.filter(function (x) { return x[0] === QV[i]; }).reduce(function (s, x) { return s + x[1]; }, 0); }, fn: "SUMIF" }], extra: G({ tipo: /Bar/, series: 1, pos: ["B11", "G18"] }) },
  { e: 0, fim: 18, graf: true, t: "VENDA x META: D5:D8 = META de cada loja buscada na tabela H5:I8; depois colunas de B4:D8 com as duas séries (VENDA e META).", keys: ["?"],
    cab: ["B4:D4", ["LOJA", "VENDA", "META"]], vals: [["B5:C8", VLOJA], ["H4:I4", [["LOJA", "META"]]], ["H5:I8", METAS]], viva: [["D5:D8", "VLOOKUP(B5,$H$5:$I$8,2,FALSE)", "n"]],
    conf: [{ a: "D5:D8", v: function (i) { return busca(METAS, VLOJA[i][0], 1); } }], extra: G({ tipo: /Column/, series: 2, pos: ["B11", "G18"] }) },
  // 2 · COLUNAS
  { e: 1, fim: 18, graf: true, t: "GOLS DO CAMPEONATO: gráfico de COLUNAS de B4:C9 (segure Alt e aperte a tecla F1).", keys: ["B4:C9", "Alt+F1"],
    cab: ["B4:C4", ["TIME", "GOLS"]], vals: [["B5:C9", GOLS]], extra: G({ tipo: /Column/, series: 1, valores: GOLS.map(function (x) { return x[1]; }) }) },
  { e: 1, fim: 18, graf: true, t: "2025 x 2026: COLUNAS AGRUPADAS de B4:D9, com uma série para cada ano.", keys: ["B4:D9", "Inserir", "Colunas Agrupadas"],
    cab: ["B4:D4", ["PRODUTO", "ANO 2025", "ANO 2026"]], vals: [["B5:D9", ANO2]], extra: G({ tipo: /ColumnClustered/, series: 2 }) },
  { e: 1, fim: 18, graf: true, t: "LOJA + ONLINE: COLUNAS EMPILHADAS de B4:D8 (cada coluna é o total do mês).", keys: ["?"],
    cab: ["B4:D4", ["MÊS", "LOJA", "ONLINE"]], vals: [["B5:D8", CANAL]], extra: G({ tipo: /ColumnStacked$/, series: 2 }) },
  // 3 · LINHAS
  { e: 2, fim: 18, graf: true, t: "VISITANTES DO MUSEU: gráfico de LINHAS de B4:C16.", keys: ["B4:C16", "Inserir", "Linhas"],
    cab: ["B4:C4", ["MÊS", "VISITANTES"]], vals: [["B5:C16", VISIT]], extra: G({ tipo: /Line/, series: 1 }) },
  { e: 2, fim: 18, graf: true, t: "DOIS ANOS NO MESMO GRÁFICO: LINHAS de B4:D16, uma linha para 2025 e outra para 2026.", keys: ["B4:D16", "Inserir", "Linhas"],
    cab: ["B4:D4", ["MÊS", "ANO 2025", "ANO 2026"]], vals: [["B5:D16", VIS2]], extra: G({ tipo: /Line/, series: 2 }) },
  { e: 2, fim: 18, graf: true, t: "DÓLAR DA SEMANA: LINHAS COM MARCADORES de B4:C10.", keys: ["?"],
    cab: ["B4:C4", ["SEMANA", "R$"]], vals: [["B5:C10", DOLAR]], extra: G({ tipo: /LineMarkers/, series: 1 }) },
  // 4 · PIZZA E ROSCA
  { e: 3, fim: 18, graf: true, t: "DE ONDE VÊM OS ALUNOS: PIZZA de B4:C8.", keys: ["B4:C8", "Inserir", "Pizza"],
    cab: ["B4:C4", ["CIDADE", "ALUNOS"]], vals: [["B5:C8", ORIG]], extra: G({ tipo: /Pie/, series: 1 }) },
  { e: 3, fim: 18, graf: true, t: "TEMPO NO CELULAR: ROSCA de B4:C7.", keys: ["B4:C7", "Inserir", "Pizza", "Rosca"],
    cab: ["B4:C4", ["APP", "MINUTOS"]], vals: [["B5:C7", APPS]], extra: G({ tipo: /Doughnut/, series: 1 }) },
  { e: 3, fim: 18, graf: true, t: "ORÇAMENTO COM NÚMEROS: PIZZA de B4:C9 com os Rótulos de Dados ligados.", keys: ["?"],
    cab: ["B4:C4", ["GASTO", "VALOR"]], vals: [["B5:C9", ORC]], extra: G({ tipo: /Pie/, rotulos: true }) },
  // 5 · BARRAS, DISPERSÃO E ÁREA
  { e: 4, fim: 18, graf: true, t: "CURSOS DE NOME COMPRIDO: BARRAS de B4:C9.", keys: ["B4:C9", "Inserir", "Barras"],
    cab: ["B4:C4", ["CURSO", "INSCRITOS"]], vals: [["B5:C9", CURSOS]], extra: G({ tipo: /Bar/, series: 1 }) },
  { e: 4, fim: 18, graf: true, t: "ALTURA x PESO: DISPERSÃO (X Y) de B4:C14.", keys: ["B4:C14", "Inserir", "Dispersão"],
    cab: ["B4:C4", ["ALTURA (m)", "PESO (kg)"]], vals: [["B5:C14", ALTPESO]], extra: G({ tipo: /XYScatter/ }) },
  { e: 4, fim: 18, graf: true, t: "CHUVA ACUMULADA: gráfico de ÁREA de B4:C10.", keys: ["?"],
    cab: ["B4:C4", ["MÊS", "ACUMULADO (mm)"]], vals: [["B5:C10", CHUVA]], extra: G({ tipo: /Area/, series: 1 }) },
  // 6 · SÉRIES: SELECIONAR DADOS E ALTERNAR
  { e: 5, fim: 18, graf: true, t: "MESES COMO SÉRIES: colunas de B4:F6 e Alternar Linha/Coluna até as séries serem os 4 MESES.", keys: ["B4:F6", "Alt+F1", "Design do Gráfico", "Alternar Linha/Coluna"],
    cab: ["B4:F4", ["PRODUTO", "JAN", "FEV", "MAR", "ABR"]], vals: [["B5:F6", PROD2]], extra: G({ tipo: /Column/, series: 4, pos: ["H4", "N18"] }) },
  { e: 5, fim: 18, t: "SELECIONAR DADOS: o gráfico ao lado veio só com a LOJA A. Adicione a LOJA B (coluna D) para ficar com 2 séries.", keys: ["clique no gráfico", "Design do Gráfico", "Selecionar Dados", "Adicionar", "D4:D10"],
    cab: ["B4:D4", ["MÊS", "LOJA A", "LOJA B"]], vals: [["B5:D10", LOJA2]], monta: function (H) { var g = u.criaGrafico(H, Excel.ChartType.columnClustered, "B4:C10", "SERIES", ["F4", "L18"]); g.title.text = "Vendas por mês"; },
    extra: G({ nome: "SERIES", series: 2 }) },
  { e: 5, fim: 18, graf: true, t: "CIDADES COMO SÉRIES: colunas de B4:E8 em que as séries sejam as 4 CIDADES.", keys: ["?"],
    cab: ["B4:E4", ["CIDADE", "ANO 2024", "ANO 2025", "ANO 2026"]], vals: [["B5:E8", CIDA]], extra: G({ tipo: /Column/, series: 4 }) },
  // 7 · TÍTULOS, RÓTULOS E EIXOS
  { e: 6, fim: 18, graf: true, t: "TÍTULO: colunas de B4:C8 com o título \"Público por dia\".", keys: ["Alt+F1", "clique no título", "Público por dia"],
    cab: ["B4:C4", ["DIA", "PÚBLICO"]], vals: [["B5:C8", PUBLI]], extra: G({ tipo: /Column/, titulo: /publico por dia/ }) },
  { e: 6, fim: 18, graf: true, t: "RÓTULOS: colunas de B4:C9 com os Rótulos de Dados ligados (botão + do gráfico).", keys: ["Alt+F1", "botão +", "Rótulos de Dados"],
    cab: ["B4:C4", ["DOAÇÃO", "kg"]], vals: [["B5:C9", DOAC]], extra: G({ tipo: /Column/, rotulos: true }) },
  { e: 6, fim: 18, t: "EIXO HONESTO: o gráfico ao lado começa o eixo vertical em 450. Faça ele começar em 0.", keys: ["?"],
    cab: ["B4:C4", ["TURNO", "PEÇAS"]], vals: [["B5:C8", PRODUC]],
    monta: function (H) { var g = u.criaGrafico(H, Excel.ChartType.columnClustered, "B4:C8", "EIXO", ["F4", "L18"]); g.title.text = "O turno D é o melhor de longe?"; g.axes.valueAxis.minimum = 450; },
    extra: G({ nome: "EIXO", minimo: 0 }) },
  // 8 · O GRÁFICO CERTO PARA A PERGUNTA
  { e: 7, fim: 18, graf: true, t: "PERGUNTA: \"Como os seguidores mudaram mês a mês?\" Crie o gráfico que responde, com B4:C16.", keys: ["tempo", "→", "linha"],
    cab: ["B4:C4", ["MÊS", "SEGUIDORES"]], vals: [["B5:C16", SEGUI]], extra: G({ tipo: /Line|Area/ }) },
  { e: 7, fim: 18, graf: true, t: "PERGUNTA: \"Que parte do orçamento vai para cada área?\" Crie o gráfico que responde, com B4:C8.", keys: ["partes do todo", "→", "pizza"],
    cab: ["B4:C4", ["ÁREA", "R$"]], vals: [["B5:C8", AREA]], extra: G({ tipo: /Pie|Doughnut/ }) },
  { e: 7, fim: 18, graf: true, t: "PERGUNTA: \"Quem treina mais faz mais gols?\" Crie o gráfico que responde, com B4:C14.", keys: ["?"],
    cab: ["B4:C4", ["HORAS DE TREINO", "GOLS"]], vals: [["B5:C14", TREINO]], extra: G({ tipo: /XYScatter/ }) }
];
if (PALCO.teste) PALCO.teste.pista12 = { OBST: OBST };

return {
  cod: 12, obst: OBST,
  estacoes: ["REVISÃO: BUSCA E RESUMO", "COLUNAS", "LINHAS", "PIZZA E ROSCA", "BARRAS, DISPERSÃO E ÁREA", "SÉRIES", "TÍTULOS, RÓTULOS E EIXOS", "O GRÁFICO CERTO"],
  emo: ["🔍", "📊", "📈", "🥧", "📉", "🔀", "🏷️", "❓"],
  regra: "Vale o gráfico do tipo certo, feito a partir dos dados do bloco; quando ele passa, o PALCO o arruma ao lado dos dados.",
  aviso: { ic: "📺", t: "Desafio A FINAL AO VIVO", d: "Agora é com você: dirija a arte da transmissão da final de futsal. Cada pergunta do narrador pede o gráfico certo no telão, e ele tem que acompanhar cada lance do jogo. No fim, o Canal Rival mente com gráficos e você conserta no ar.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio A Final ao Vivo (🔊 som ligado: apito, vinheta e torcida)." }
};
