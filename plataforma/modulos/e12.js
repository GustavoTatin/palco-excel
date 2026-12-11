// PALCO EXCEL · Encontro 12 · Gráficos e minigráficos (motor comum: motor.js)
// Etapas: Busca Relâmpago 1 · O gráfico certo (10 mágicas) · Busca Relâmpago 2 · Pista Ninja · Reflexão · Desafio A Final ao Vivo (e12_final.js)
// Minigráficos não têm API no Office.js: pelo link a mágica 10 é confirmada pelo aluno (FIZ); a versão VBA confere.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function fx(v, fns, re) { return function (c) { var u = U(); return u.eF(c.f) && u.igual(c.v, v) && [].concat(fns || []).every(function (n) { return u.temFn(c.f, n); }) && (!re || re.test(u.norm(c.f))); }; }
function col(v) { return v.map(function (x) { return [x]; }); }

// ======================================================================= AQUECIMENTO · BUSCA RELÂMPAGO (PROCV, PROCH, PROCX e validação da E11)
function lista(fonte, valor) {
  return { prep: function (ctx, ws) { var dv = ws.getRange(this.a).dataValidation; dv.load("type,rule"); return dv; },
    ok: function (c, q, h) { return String(h.type).toLowerCase() === "list" && U().fonteLista(h) === fonte && U().igual(c.v, valor); } };
}
function inteiro(min, max, valor) {
  return { prep: function (ctx, ws) { var dv = ws.getRange(this.a).dataValidation; dv.load("type,rule"); return dv; },
    ok: function (c, q, h) { try { var w = h.rule.wholeNumber; return String(h.type).toLowerCase() === "wholenumber" && Number(w.formula1) === min && Number(w.formula2) === max && c.v === valor; } catch (e) { return false; } } };
}
function P(p, k, x, a) { x.p = p; x.k = k; if (a) x.a = a; if (x.prep) { var pr = x.prep; x.prep = function (ctx, ws) { return pr.call(x, ctx, ws); }; } return x; }
var AQ = {
  cod: 12, aba: "AQUECIMENTO E12", titulo: "BUSCA <span>RELÂMPAGO</span>", ic: "🔎",
  regra1: "Cada pedido vira uma FÓRMULA na coluna D (ou uma validação, nos pedidos 8 e 10). Tabelas: produtos em G2:J8, descontos em L2:M6 e tamanhos em O2:R3.",
  dica: "Revisão da E11: PROCV exato termina com 0 (FALSO); faixas usam VERDADEIRO; o PROCX olha para a esquerda e tem o \"se não achar\".",
  apoio: "Tabelas em G2:J8, L2:M6 e O2:R3.",
  monta: async function (ws) {
    ws.getRange("G2:J8").values = [["CÓDIGO", "PRODUTO", "PREÇO", "ESTOQUE"], ["P01", "Caneta", 2.5, 120], ["P02", "Caderno", 18.9, 40], ["P03", "Mochila", 129.9, 8], ["P04", "Lápis", 1.2, 300], ["P05", "Estojo", 24.5, 25], ["P06", "Régua", 3.8, 60]];
    ws.getRange("L2:M6").values = [["A PARTIR DE", "DESCONTO"], [0, 0], [10, 0.05], [50, 0.1], [100, 0.15]]; ws.getRange("M3:M6").numberFormat = [["0%"], ["0%"], ["0%"], ["0%"]];
    ws.getRange("O2:R3").values = [["P", "M", "G", "GG"], [30, 35, 40, 45]];
    [ws.getRange("G2:J2"), ws.getRange("L2:M2"), ws.getRange("O2:R2")].forEach(function (g) { g.format.fill.color = "#001838"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; });
    ws.getRange("G3:J8").format.fill.color = "#E8EEF6"; ws.getRange("L3:M6").format.fill.color = "#E8EEF6"; ws.getRange("O3:R3").format.fill.color = "#E8EEF6";
    ws.getRange("G:R").format.columnWidth = 64;
  },
  pedidos: [[
    P("PRODUTO do código P02 (PROCV exato)", ["=PROCV(", "\"P02\"", ";", "G3:J8", ";2;0)"], { ok: fx("Caderno", "VLOOKUP", /,(FALSE|0)\)/) }),
    P("PREÇO do código P04", ["=PROCV(", "\"P04\"", ";", "G3:J8", ";3;0)"], { ok: fx(1.2, "VLOOKUP") }),
    P("ESTOQUE do código P05, com a tabela travada", ["=PROCV(", "\"P05\"", ";", "G3:J8", "F4", ";4;0)"], { ok: fx(25, "VLOOKUP", /\$G\$\d+:\$J\$\d+/) }),
    P("CÓDIGO da Mochila (PROCX olhando para a esquerda)", ["=PROCX(", "\"Mochila\"", ";", "H3:H8", ";", "G3:G8", ")"], { ok: fx("P03", "XLOOKUP") }),
    P("PRODUTO do código P99, ou \"NÃO TEM\" se não achar (PROCX)", ["=PROCX(", "\"P99\"", ";", "G3:G8", ";", "H3:H8", ";", "\"NÃO TEM\"", ")"], { ok: fx("NÃO TEM", "XLOOKUP") }),
    P("DESCONTO para 60 unidades (faixas em L3:M6, aproximado)", ["=PROCV(", "60", ";", "L3:M6", ";2;", "VERDADEIRO", ")"], { ok: fx(0.1, "VLOOKUP") }),
    P("PREÇO do tamanho G (PROCH em O2:R3)", ["=PROCH(", "\"G\"", ";", "O2:R3", ";2;0)"], { ok: fx(40, "HLOOKUP") }),
    P("Lista suspensa com os produtos (H3:H8) aqui em D12; escolha Caderno", ["Dados", "Validação", "Lista", "H3:H8", "Alt+↓"], lista("H3:H8", "Caderno"), "D12"),
    P("PREÇO do produto escolhido em D12", ["=PROCX(", "D12", ";", "H3:H8", ";", "I3:I8", ")"], { ok: fx(18.9, [], /XLOOKUP|VLOOKUP/) }),
    P("Em D14, aceite só inteiros de 1 a 10 e digite 5", ["Validação", "Número inteiro", "1 a 10", "5"], inteiro(1, 10, 5), "D14"),
    P("O dobro do PREÇO do P06", ["=PROCV(", "\"P06\"", ";", "G3:J8", ";3;0)", "*2"], { ok: fx(7.6, "VLOOKUP") }),
    P("DESCONTO para 7 unidades (aproximado, sem o 4º argumento)", ["=PROCV(", "7", ";", "L3:M6", ";2)"], { ok: fx(0, "VLOOKUP") })], [
    P("PRODUTO do código P05", null, { ok: fx("Estojo", "VLOOKUP") }),
    P("PREÇO do código P01", null, { ok: fx(2.5, "VLOOKUP") }),
    P("ESTOQUE do código P02, com a tabela travada", null, { ok: fx(40, "VLOOKUP", /\$G\$\d+:\$J\$\d+/) }),
    P("CÓDIGO do Lápis (PROCX)", null, { ok: fx("P04", "XLOOKUP") }),
    P("PRODUTO do código P00, ou \"NÃO TEM\"", null, { ok: fx("NÃO TEM", "XLOOKUP") }),
    P("DESCONTO para 150 unidades", null, { ok: fx(0.15, "VLOOKUP") }),
    P("PREÇO do tamanho P (PROCH)", null, { ok: fx(30, "HLOOKUP") }),
    P("Lista suspensa com os CÓDIGOS (G3:G8) em D12; escolha P03", null, lista("G3:G8", "P03"), "D12"),
    P("PRODUTO do código escolhido em D12", null, { ok: fx("Mochila", [], /XLOOKUP|VLOOKUP/) }),
    P("Em D14, aceite só inteiros de 10 a 50 e digite 20", null, inteiro(10, 50, 20), "D14"),
    P("O PREÇO do P03 com 10% de desconto", null, { ok: fx(116.91, "VLOOKUP") }),
    P("DESCONTO para 10 unidades (cuidado com a fronteira)", null, { ok: fx(0.05, "VLOOKUP") })]]
};

// ======================================================================= O GRÁFICO CERTO (10 mágicas)
var MES6 = [["JAN", 120], ["FEV", 150], ["MAR", 90], ["ABR", 170], ["MAI", 210], ["JUN", 180]];
var TEMP = [["JAN", 28], ["FEV", 29], ["MAR", 27], ["ABR", 24], ["MAI", 21], ["JUN", 19], ["JUL", 18], ["AGO", 20], ["SET", 22], ["OUT", 24], ["NOV", 26], ["DEZ", 27]];
var ORC = [["Aluguel", 1200], ["Mercado", 800], ["Transporte", 300], ["Lazer", 250], ["Outros", 150]];
var CURSO = [["Técnico em Mecatrônica", 42], ["Técnico em Logística", 35], ["Assistente Administrativo", 58], ["Eletricista de Manutenção", 27], ["Operador de Empilhadeira", 64]];
var ESTUDO = [[1, 4.5], [2, 5], [2.5, 6], [3, 6.5], [4, 7], [4.5, 7.5], [5, 8], [6, 8.5], [7, 9], [8, 9.5]];
var AGUA = [["JAN", 30], ["FEV", 55], ["MAR", 85], ["ABR", 100], ["MAI", 110], ["JUN", 115]];
var LOJAS = [["Loja A", 120, 135, 150, 160], ["Loja B", 90, 95, 110, 105], ["Loja C", 150, 140, 165, 180]];
var VLOJA = [["Centro", 320], ["Shopping", 450], ["Bairro", 210], ["Online", 380]], MENTE = [["Ana", 97], ["Bia", 98], ["Caio", 99], ["Davi", 100]];
var MINI = [["Ana", 10, 12, 9, 14, 15, 13], ["Bia", 8, 7, 9, 11, 10, 12], ["Caio", 15, 14, 16, 13, 17, 18], ["Davi", 6, 9, 8, 7, 10, 11]];
var POS = ["E4", "K18"];
function G(o) { var f = async function (H, ctx) { return U().grafico(H, ctx, o); }; f.g = o; return f; }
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
    extra: G({ tipo: /Column/, series: 4, pos: POS }) },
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
    // na volta da demo, apaga o gráfico consertado antes de remontar (senão sobra um MENTE com mínimo 0 e o bloco confere sozinho)
    desfaz: async function (H, ctx) { var g = H.ws.charts.getItemOrNullObject("MENTE_" + H.off); await ctx.sync(); if (!g.isNullObject) { g.delete(); await ctx.sync(); } },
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
function graf(tipo, a, porLinha) { return async function (H) { var g = PALCO.motor.u.criaGrafico(H, Excel.ChartType[tipo], a, "DEMO", POS, porLinha ? false : undefined); g.name = "PALCO_" + Date.now(); }; }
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
  [passo(["B4:F7", "Alt+F1"], "Alt+F1: o Excel escolheu as LOJAS como séries (3 cores).", graf("columnClustered", "B4:F7", true), 2800),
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
var CMD = { cod: 12, aba: "COMANDO E12", titulo: "O GRÁFICO <span>CERTO</span>", resumo: "O GRÁFICO CERTO · seu resumo de gráficos e minigráficos", magicas: MAGICAS, proxima: "a Busca Relâmpago (rodada 2)" };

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
if (PALCO.teste) PALCO.teste.e12 = { AQ: AQ, CMD: CMD };

PALCO.modulos[12] = {
  etapas: [
    { id: "aquec1", ic: "🔎", t: "Aquecimento · Busca Relâmpago (rodada 1)", d: "12 pedidos de PROCV, PROCH, PROCX e validação da E11, com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "📊", t: "O gráfico certo", d: "10 mágicas: Alt+F1, colunas, linhas, pizza, barras, dispersão, área, séries, títulos, eixo honesto e minigráficos", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "aquec2", ic: "🔥", t: "Busca Relâmpago (rodada 2)", d: "12 pedidos gêmeos, agora sem cola", min: 5, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec2", 2); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Gráficos", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e12_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "📺", t: "Desafio A FINAL AO VIVO", d: "7 fases · dirija a arte da transmissão da final de futsal: colunas com Ctrl, linhas com o minuto no eixo, pizza sem o TOTAL, barras com o 1º no topo, Alternar Linha/Coluna, dispersão com o X certo e o Canal Rival", min: 70, abrir: extra("e12_final.js", "A FINAL <span>AO VIVO</span>") }]
};
