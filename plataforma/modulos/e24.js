// PALCO EXCEL · Encontro 24 · Painel: controles de formulário e gráficos avançados (motor comum: motor.js)
// Etapas: Cabine Aberta (aquecimento, uma rodada só) · O hangar dos instrumentos (10 comandos) · Pista Ninja · Reflexão · Desafio O SIMULADOR DE VOO (e24_voo.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Formato do aquecimento: UMA cabine só, montada peça por peça (guia Desenvolvedor, barra de rolagem, botão de rotação, caixa de seleção, botões de opção,
// caixa de combinação) e, ao lado, os gráficos novos (combinação com eixo secundário, cascata, histograma, caixa estreita, funil e mapa de árvore).
// Comandos novos: guia Desenvolvedor, Controles de Formulário (Barra de Rolagem, Botão de Rotação, Caixa de Seleção, Botão de Opção, Caixa de Grupo,
// Caixa de Combinação, Caixa de Listagem), Formatar Controle (mínimo, máximo, incremento, vínculo da célula, intervalo de entrada), ÍNDICE e ESCOLHER
// ligados ao vínculo, lista que cresce com NOME + Tabela, gráfico que segue o controle, gráfico de combinação com eixo secundário, cascata, histograma,
// caixa estreita, funil, mapa de árvore e Pareto.
// Como o PALCO confere: o Office.js não enxerga controles de formulário, mas enxerga a CÉLULA VINCULADA (o número, VERDADEIRO/FALSO que o controle escreve)
// e as fórmulas que leem essa célula. Os gráficos ele lê pelo tipo (chartType), pelas séries (eixo e tipo de cada série) e pelos valores das séries.
// A física da aula: o controle não calcula nada, ele só ESCREVE um número na célula vinculada. Quem transforma o número em leitura é a fórmula.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
function cita(f, a) { return new RegExp("(^|[^A-Z0-9])\\$?" + a.replace(/(\d+)$/, "\\$?$1") + "(?![0-9])").test(norm(f)); }
function num(v) { return typeof v === "number" && isFinite(v); }
function perto(a, b, tol) { return num(a) && Math.abs(a - b) <= (tol == null ? 1e-9 : tol); }
function mesmoTxt(a, b) { return typeof a === "string" && semAc(a) === semAc(b); }

// ---------------------------------------------------------------- leitura de gráficos (usada também pela Pista e pelo desafio: PALCO.cabine24)
// Tipos do Excel 365 que o Office.js devolve em chartType (ExcelApi 1.9): Waterfall, Histogram, Boxwhisker, Pareto, Funnel, Treemap, Sunburst.
var TIPOS = { cascata: /waterfall/i, histograma: /histogram/i, caixa: /box/i, funil: /funnel/i, arvore: /treemap/i, pareto: /pareto/i, solar: /sunburst/i };
var NOME_TIPO = { cascata: "Cascata", histograma: "Histograma", caixa: "Caixa e Caixa Estreita", funil: "Funil", arvore: "Mapa de Árvore", pareto: "Pareto", solar: "Explosão Solar" };
var LEGADO = /column|bar|line|pie|doughnut|area|xy|scatter|bubble|radar|stock|surface|cylinder|cone|pyramid/i;
// todos os gráficos de uma aba: tipo, séries (tipo e eixo de cada série) e, se pedir, os valores de cada série
async function graficos(ws, ctx, comValores) {
  var ch = ws.charts; ch.load("items/name,items/chartType"); await ctx.sync();
  var L = [];
  for (var i = 0; i < ch.items.length; i++) {
    var g = ch.items[i], o = { nome: g.name, tipo: String(g.chartType || ""), series: [], obj: g };
    try {
      var s = g.series; s.load("items/name,items/chartType,items/axisGroup"); await ctx.sync();
      o.series = s.items.map(function (x) { return { nome: x.name, tipo: String(x.chartType || ""), eixo: String(x.axisGroup || ""), obj: x }; });
      if (comValores) for (var j = 0; j < o.series.length; j++) {
        try { var v = o.series[j].obj.getDimensionValues(Excel.ChartSeriesDimension.values); await ctx.sync(); o.series[j].v = v.value.map(function (x) { return x === "" || x == null ? null : Number(x); }); } catch (e) { o.series[j].v = null; }
      }
    } catch (e) { o.semSeries = true; }
    L.push(o);
  }
  return L;
}
function eDoTipo(g, chave) { return TIPOS[chave].test(g.tipo); }
function tipoIlegivel(g) { return !g.tipo || /^(unknown|invalid|unsupported)$/i.test(g.tipo); }
// gráfico de combinação: duas séries ou mais, uma delas no eixo SECUNDÁRIO e de tipo diferente (coluna + linha)
function eCombinacao(g) {
  if (g.series.length < 2) return false;
  var sec = g.series.filter(function (s) { return /secondary/i.test(s.eixo); }), pri = g.series.filter(function (s) { return !/secondary/i.test(s.eixo); });
  if (!sec.length || !pri.length) return false;
  var tipos = g.series.map(function (s) { return /line/i.test(s.tipo) ? "L" : /column|bar/i.test(s.tipo) ? "C" : /area/i.test(s.tipo) ? "A" : "?"; });
  return tipos.indexOf("L") >= 0 && (tipos.indexOf("C") >= 0 || tipos.indexOf("A") >= 0);
}
function igualLista(a, b, tol) { if (!a || a.length !== b.length) return false; for (var i = 0; i < b.length; i++) if (!perto(a[i], b[i], tol == null ? 1e-6 : tol)) return false; return true; }
// os controles de formulário NÃO aparecem para o Office.js de forma garantida: o que der para ler vira só um aviso amigável
async function formas(ws, ctx) { try { var s = ws.shapes; s.load("items/name,items/type"); await ctx.sync(); return s.items.map(function (x) { return { nome: x.name, tipo: String(x.type) }; }); } catch (e) { return null; } }
var CAB24 = { TIPOS: TIPOS, NOME_TIPO: NOME_TIPO, LEGADO: LEGADO, graficos: graficos, eDoTipo: eDoTipo, tipoIlegivel: tipoIlegivel, eCombinacao: eCombinacao, igualLista: igualLista, formas: formas,
  semAc: semAc, eF: eF, norm: norm, temFn: temFn, cita: cita, perto: perto, mesmoTxt: mesmoTxt, painel: painel, lerA: lerA, cab4: cab4 };
PALCO.cabine24 = CAB24;

// ======================================================================= AQUECIMENTO · CABINE ABERTA (uma cabine só, montada peça por peça)
// Painel em H4:J9 (INSTRUMENTO · VÍNCULO · LEITURA): o aluno desenha os controles ao lado (colunas K e L) e liga cada um a uma célula da coluna I.
// Dados dos gráficos à direita: perfil do voo Q4:S15, combustível U4:V10, atrasos X4:X24, embarque Z4:AA9, carga AC4:AD10.
var DESTINOS = ["Salvador", "Recife", "Fortaleza", "Manaus", "Porto Alegre", "Curitiba", "Belém", "Natal"];
var PERFIL = [["MIN", "ALTITUDE (pés)", "COMBUSTÍVEL (L)"], [0, 0, 9000], [5, 6500, 8350], [10, 14000, 7800], [15, 22000, 7350], [20, 31000, 6950], [25, 35000, 6600],
  [30, 35000, 6280], [35, 35000, 5960], [40, 24000, 5700], [45, 11000, 5480], [50, 0, 5320]];
var CASCATA = [["ETAPA", "LITROS"], ["NA DECOLAGEM", 9000], ["TÁXI", -300], ["SUBIDA", -1350], ["CRUZEIRO", -1900], ["DESCIDA", -430], ["SOBROU (total)", 5020]];
var ATRASOS = [12, 3, 0, 25, 7, 41, 9, 15, 2, 18, 5, 33, 11, 0, 8, 22, 6, 14, 95, 10];
var EMBARQUE = [["ETAPA", "PESSOAS"], ["Compraram", 186], ["Fizeram check-in", 171], ["Raio-X", 168], ["Portão", 160], ["Embarcaram", 157]];
var CARGA = [["CARGA", "KG"], ["Malas", 2850], ["Correio", 640], ["Peças", 1180], ["Remédios", 310], ["Frutas", 900], ["Eletrônicos", 520]];
var GRAF = { L: [], ok: false }, LENDO = false;
function lerGraficos() {
  if (LENDO) return; LENDO = true;
  Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(AQ.aba); GRAF = { L: await graficos(ws, ctx, false), ok: true }; })
    .catch(function () {}).then(function () { LENDO = false; });
}
var TRAVA = {};
function trava(id, f) { return function (x, q) { if (TRAVA[id]) return true; var ok = false; try { ok = !!f(x, q); } catch (e) {} if (ok) TRAVA[id] = true; return !!TRAVA[id]; }; }
// pedido de controle: a célula vinculada tem o número (ou VERDADEIRO/FALSO) que só o controle escreve; nada de fórmula
function vinculo(x, alvo) { return x && !eF(x.f) && (typeof alvo === "boolean" ? x.v === alvo : perto(x.v, alvo)); }
function gr(id, f) { return { fora: "o gráfico", prep: function () { lerGraficos(); return null; }, ok: trava(id, function () { return GRAF.ok && GRAF.L.some(function (g) { try { return f(g); } catch (e) { return false; } }); }) }; }
function tipoOu(chave) { return function (g) { return eDoTipo(g, chave) || tipoIlegivel(g); }; }
var AQ = {
  cod: 24, aba: "AQUECIMENTO E24", titulo: "CABINE <span>ABERTA</span>", ic: "🛫", t3: 600, t2: 900, linhas: 24,
  regra1: "Os comandos novos da aula, juntos com o professor, numa cabine só: cada controle de formulário escreve um número na coluna I, a sua fórmula da coluna J vira a leitura do instrumento, e os gráficos novos do Excel nascem dos dados da direita.",
  dica: "Sem a guia Desenvolvedor? Arquivo › Opções › Personalizar Faixa de Opções › marque Desenvolvedor › OK. Depois: Desenvolvedor › Inserir › CONTROLES DE FORMULÁRIO (a linha de cima). Botão direito no controle › Formatar Controle › guia Controle.",
  apoio: "O PALCO não vê o controle: ele vê a célula vinculada (coluna I) mudar quando você mexe nele. Cada pedido, uma vez visto, fica ✅.",
  monta: async function (ws, ctx) {
    TRAVA = {}; GRAF = { L: [], ok: false };
    function g(a) { return ws.getRange(a); }
    g("H3").values = [["🛫 A CABINE (desenhe cada controle ao lado do instrumento, nas colunas K e L)"]]; g("H3").format.font.bold = true; g("H3").format.font.color = "#1F618D";
    g("H4:J4").values = [["INSTRUMENTO", "VÍNCULO (o controle escreve)", "LEITURA (sua fórmula)"]];
    g("H4:J4").format.fill.color = "#0B2545"; g("H4:J4").format.font.color = "#FFFFFF"; g("H4:J4").format.font.bold = true;
    g("H5:H9").values = [["⚡ POTÊNCIA (barra 0 a 100)"], ["🎚️ COMPENSADOR (rotação 0 a 20)"], ["🛞 TREM DE POUSO (seleção)"], ["🤖 PILOTO (opções)"], ["📍 DESTINO (combinação)"]];
    g("I5:I9").format.fill.color = "#EAF2F8"; g("J5:J9").format.fill.color = "#FFF8E6"; g("H5:H9").format.font.bold = true;
    ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = g("H4:J9").format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
    g("K4:L4").values = [["⬇ controles aqui", ""]]; g("K4").format.font.color = "#7F7F7F"; g("K4").format.font.italic = true;
    g("O4").values = [["DESTINOS"]]; g("O5:O12").values = col(DESTINOS); g("O4").format.font.bold = true; g("O5:O12").format.fill.color = "#F2F4F7";
    g("Q3").values = [["📈 PERFIL DO VOO"]]; g("Q4:S15").values = PERFIL; g("R5:S15").numberFormat = serie(11, function () { return ["#,##0", "#,##0"]; });
    g("U3").values = [["⛽ COMBUSTÍVEL"]]; g("U4:V10").values = CASCATA; g("V5:V10").numberFormat = serie(6, function () { return ["#,##0"]; });
    g("X3").values = [["⏱ ATRASOS (min)"]]; g("X4").values = [["ATRASO"]]; g("X5:X24").values = col(ATRASOS);
    g("Z3").values = [["🚶 EMBARQUE"]]; g("Z4:AA9").values = EMBARQUE;
    g("AC3").values = [["📦 CARGA"]]; g("AC4:AD10").values = CARGA;
    ["Q4:S4", "U4:V4", "X4", "Z4:AA4", "AC4:AD4"].forEach(function (a) { g(a).format.fill.color = "#1F618D"; g(a).format.font.color = "#FFFFFF"; g(a).format.font.bold = true; });
    ["Q3", "U3", "X3", "Z3", "AC3"].forEach(function (a) { g(a).format.font.bold = true; g(a).format.font.color = "#1F618D"; });
    g("H:H").format.columnWidth = 190; g("I:I").format.columnWidth = 120; g("J:J").format.columnWidth = 110; g("K:L").format.columnWidth = 90; g("M:N").format.columnWidth = 20;
    g("O:O").format.columnWidth = 80; g("Q:S").format.columnWidth = 78; g("U:U").format.columnWidth = 96; g("V:V").format.columnWidth = 60; g("X:X").format.columnWidth = 56;
    g("Z:Z").format.columnWidth = 104; g("AA:AA").format.columnWidth = 60; g("AC:AC").format.columnWidth = 80; g("AD:AD").format.columnWidth = 54;
    g("5:9").format.rowHeight = 30; g("H5:J9").format.verticalAlignment = "Center";
    await ctx.sync();
  },
  pedidos: [[
    Q("Ative a guia Desenvolvedor (Arquivo › Opções › Personalizar Faixa de Opções). Desenvolvedor › Inserir › Barra de Rolagem (Controles de Formulário): desenhe em K5. Botão direito › Formatar Controle: Mínimo 0, Máximo 100, Vínculo da célula I5. Leve a barra até 60.",
      ["Desenvolvedor", "Inserir", "Barra de Rolagem", "Formatar Controle", "Vínculo: I5"], { a: "I5", ok: trava("p1", function (x) { return vinculo(x, 60); }) }),
    Q("Em J5, a POTÊNCIA em %: =I5/100 e formato % (Ctrl+Shift+5). Mexa a barra: a leitura acompanha sozinha.", ["=I5/100", "Ctrl+Shift+5"],
      { a: "J5", ok: trava("p2", function (x, q) { var i = q("I5"); return eF(x.f) && cita(x.f, "I5") && num(i.v) && perto(x.v, i.v / 100) && /%/.test(x.nf); }) }),
    Q("Botão de Rotação em K6 (Mínimo 0, Máximo 20, Vínculo I6). O controle não tem negativo: em J6 =I6-10. Deixe o COMPENSADOR em +4.", ["Inserir", "Botão de Rotação", "Vínculo: I6", "=I6-10"],
      { a: "J6", ok: trava("p3", function (x, q) { var i = q("I6"); return vinculo(i, 14) && eF(x.f) && cita(x.f, "I6") && perto(x.v, 4); }) }),
    Q("Caixa de Seleção em K7, com o texto Trem baixado e Vínculo I7. Marque. Em J7: =SE(I7;\"BAIXADO\";\"RECOLHIDO\").", ["Inserir", "Caixa de Seleção", "Vínculo: I7", "=SE(I7;…)"],
      { a: "J7", ok: trava("p4", function (x, q) { var i = q("I7"); return vinculo(i, true) && eF(x.f) && temFn(x.f, "IF") && mesmoTxt(x.v, "BAIXADO"); }) }),
    Q("Dois Botões de Opção em K8 e L8 (MANUAL e AUTOMÁTICO), os dois com Vínculo I8. Marque AUTOMÁTICO. Em J8: =ESCOLHER(I8;\"MANUAL\";\"AUTOMÁTICO\").", ["Inserir", "Botão de Opção", "Vínculo: I8", "=ESCOLHER(I8;…)"],
      { a: "J8", ok: trava("p5", function (x, q) { var i = q("I8"); return vinculo(i, 2) && eF(x.f) && temFn(x.f, "CHOOSE") && mesmoTxt(x.v, "AUTOMÁTICO"); }) }),
    Q("Caixa de Combinação em K9: Intervalo de entrada O5:O12, Vínculo I9. Escolha Manaus (ela escreve a POSIÇÃO, 4). Em J9: =ÍNDICE(O5:O12;I9).", ["Inserir", "Caixa de Combinação", "Entrada: O5:O12", "Vínculo: I9", "=ÍNDICE(O5:O12;I9)"],
      { a: "J9", ok: trava("p6", function (x, q) { var i = q("I9"); return vinculo(i, 4) && eF(x.f) && temFn(x.f, "INDEX") && mesmoTxt(x.v, "Manaus"); }) }),
    Q("Selecione Q4:S15 › Inserir › Gráfico de Combinação › Coluna Clusterizada - Linha no Eixo Secundário: altitude em colunas e combustível em linha, cada um na sua escala.", ["Q4:S15", "Inserir", "Gráfico de Combinação", "Linha no Eixo Secundário"], gr("p7", eCombinacao)),
    Q("Selecione U4:V10 › Inserir › Cascata. Clique só na última barra › botão direito › Definir como total.", ["U4:V10", "Inserir", "Cascata", "Definir como total"], gr("p8", tipoOu("cascata"))),
    Q("Selecione X4:X24 › Inserir › Gráfico Estatístico › Histograma: quantos voos caem em cada faixa de atraso.", ["X4:X24", "Inserir", "Gráfico Estatístico", "Histograma"], gr("p9", tipoOu("histograma"))),
    Q("Com X4:X24 › Inserir › Gráfico Estatístico › Caixa e Caixa Estreita: a mediana, os quartis e o atraso fora da curva (o pontinho).", ["X4:X24", "Inserir", "Gráfico Estatístico", "Caixa e Caixa Estreita"], gr("p10", tipoOu("caixa"))),
    Q("Selecione Z4:AA9 › Inserir › Funil: quantas pessoas ficam em cada etapa do embarque.", ["Z4:AA9", "Inserir", "Funil"], gr("p11", tipoOu("funil"))),
    Q("Selecione AC4:AD10 › Inserir › Gráfico de Hierarquia › Mapa de Árvore: cada carga é um retângulo do tamanho do seu peso.", ["AC4:AD10", "Inserir", "Hierarquia", "Mapa de Árvore"], gr("p12", tipoOu("arvore")))]]
};

// ======================================================================= O HANGAR DOS INSTRUMENTOS (10 comandos)
// Cada bloco: o painel do instrumento em B4 (CONTROLE · VÍNCULO · · LEITURA), o aluno desenha o controle à direita (coluna G em diante).
// O PALCO não desenha controles de formulário (o Office.js não cria): na demonstração ele mostra as teclas, escreve no vínculo o número que o controle
// escreveria e a fórmula da leitura. Os gráficos ele desenha de verdade quando o Excel deixa.
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 3000 }; }
function cab4(H, nomes, cor) { var c = H.r("B4:" + String.fromCharCode(65 + nomes.length) + "4"); c.values = [nomes]; c.format.fill.color = cor || "#0B2545"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
function painel(H, linhas, cor) { // linhas = [[rótulo, linha]]: vínculo em C (azul claro) e leitura em E (moldura)
  cab4(H, ["CONTROLE", "VÍNCULO", "", "LEITURA"], cor);
  linhas.forEach(function (l) { H.r("B" + l[1]).values = [[l[0]]]; H.r("B" + l[1]).format.font.bold = true; H.r("C" + l[1]).format.fill.color = "#EAF2F8"; });
  H.r("G4").values = [["⬇ desenhe o controle aqui"]]; H.r("G4").format.font.color = "#7F7F7F"; H.r("G4").format.font.italic = true;
}
function lerA(H, ctx, as) { var L = as.map(function (a) { var r = H.r(a); r.load("values,formulas,numberFormat"); return r; }); return ctx.sync().then(function () { return L.map(function (r) { return { v: r.values[0][0], f: String(r.formulas[0][0]), nf: String(r.numberFormat[0][0]), V: r.values, F: r.formulas }; }); }); }
function rel(f, a, H) { return cita(f, U().desloca(a, H.off)); }
var CID = [["Recife", 2235], ["Salvador", 1454], ["Brasília", 1015], ["Manaus", 3971], ["Porto Alegre", 1109], ["Belém", 3250], ["Florianópolis", 705], ["Goiânia", 926]];
var ROT6 = [["Recife", 2235], ["Salvador", 1454], ["Brasília", 1015], ["Manaus", 3971], ["Porto Alegre", 1109], ["Belém", 3250], ["Goiânia", 926]], NOVA6 = ["Natal", 2780];
var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"], VOOS8 = [412, 380, 455, 470, 498, 520, 610, 640, 505, 488, 530, 702];
var PAX7 = [[ "MÊS", "PASSAGEIROS", "OCUPAÇÃO" ], ["jan", 18400, 0.71], ["fev", 15900, 0.64], ["mar", 17100, 0.69], ["abr", 16800, 0.67], ["mai", 17600, 0.70], ["jun", 19300, 0.76], ["jul", 24800, 0.91], ["ago", 20100, 0.79], ["set", 18800, 0.74], ["out", 19700, 0.77], ["nov", 21400, 0.82], ["dez", 26300, 0.94]];
var CASC9 = [["ETAPA", "LITROS"], ["NA DECOLAGEM", 12000], ["SUBIDA", -1800], ["CRUZEIRO", -6500], ["VENTO A FAVOR", 400], ["DESCIDA", -900], ["NO POUSO (total)", 3200]];
var EMB10 = [34, 41, 28, 52, 37, 45, 39, 31, 48, 36, 43, 29, 55, 40, 38, 33, 46, 42, 35, 61, 30, 44, 39, 47, 37, 50, 32, 41, 36, 58];
function nomeT(i, H) { return "Hangar" + (i + 1) + "_" + H.off; }
async function poeTabela(H, ctx, nome, a, rows, estilo) {
  var t = ctx.workbook.tables.getItemOrNullObject(nome); await ctx.sync(); if (!t.isNullObject) { t.delete(); await ctx.sync(); }
  var tb = H.ws.tables.add(H.r(a), true); tb.name = nome; tb.style = estilo || "TableStyleLight9"; await ctx.sync(); return tb;
}
async function poeGrafico(H, ctx, tipo, a, pos, nome) { // gráfico que o PALCO desenha na demonstração (sem quebrar se o Excel recusar o tipo)
  try { var g = H.ws.charts.add(tipo, H.r(a), Excel.ChartSeriesBy.columns); if (nome) g.name = nome + "_" + H.off; g.setPosition(H.r(pos[0]), H.r(pos[1])); await ctx.sync(); return g; } catch (e) { return null; }
}
async function graficoNovoInfo(H, ctx, comValores) { var L = await graficos(H.ws, ctx, comValores); return L.filter(function (g) { return (H.antesGraf || []).indexOf(g.nome) < 0; }); }
function blocoC(o) { return Object.assign({ fim: 14, cabPropria: true, foco: "C5" }, o); }
var MAGICAS = [
  blocoC({ t: "GUIA DESENVOLVEDOR E BARRA DE ROLAGEM", keys: ["Desenvolvedor", "Inserir", "Barra de Rolagem", "Formatar Controle", "Vínculo: C5", "=C5/10"],
    passos: ["Arquivo › Opções › Personalizar Faixa de Opções › marque Desenvolvedor. A guia aparece de vez (uma vez só por computador).",
      "Desenvolvedor › Inserir › CONTROLES DE FORMULÁRIO › Barra de Rolagem. Desenhe arrastando, ao lado do painel (em G5).",
      "Botão direito › Formatar Controle › guia Controle: Valor mínimo 0, Valor máximo 200, Alteração incremental 5, Vínculo da célula C5.",
      "A barra só escreve números INTEIROS (até 30.000). Para ter decimal, a fórmula divide: em E5, =C5/10."],
    tarefa: "Termômetro da cabine de 0,0 a 20,0 °C: Barra de Rolagem (Mín 0, Máx 200, incremento 5, Vínculo C5). Em E5: =C5/10. Deixe a leitura em 12,5.",
    monta: async function (H) { painel(H, [["🌡️ TERMÔMETRO (°C)", 5]], "#1F618D"); H.alvo("E5"); H.r("E5").numberFormat = [["0.0"]]; },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["C5", "E5"]); return !eF(L[0].f) && perto(L[0].v, 125) && eF(L[1].f) && rel(L[1].f, "C5", H) && perto(L[1].v, 12.5); },
    demo: [passo(["Desenvolvedor", "Inserir", "Barra de Rolagem"], "Desenvolvedor › Inserir › Barra de Rolagem: arraste para desenhar ao lado do painel. (O PALCO não desenha controles: ele mostra o que o controle faz.)", async function (H) { H.r("G5").select(); }, 3200),
      passo(["Formatar Controle", "Mín 0 · Máx 200", "Incremento 5", "Vínculo: C5"], "Formatar Controle › Controle: mínimo 0, máximo 200, incremento 5, vínculo C5. Mexendo a barra, ela escreve o número em C5: aqui, 125.", async function (H) { H.r("C5").values = [[125]]; }, 3600),
      passo(["=C5/10"], "Em E5, =C5/10: o número inteiro da barra vira 12,5 °C. Quem calcula é a fórmula; o controle só escreve.", async function (H) { H.r("E5").formulas = [[U().desloca("=C5/10", H.off)]]; H.r("E5").select(); }, 3400)] }),
  blocoC({ t: "BOTÃO DE ROTAÇÃO (E O NEGATIVO)", keys: ["Inserir", "Botão de Rotação", "Mín 0 · Máx 30", "Vínculo: C5", "=C5-15"],
    passos: ["Desenvolvedor › Inserir › Botão de Rotação (as duas setinhas). Cada clique soma ou tira o incremento.",
      "Formatar Controle: mínimo 0, máximo 30, incremento 1, Vínculo C5. O controle NÃO aceita número negativo.",
      "Para ter de −15 a +15, desloque na fórmula: em E5, =C5-15. Com C5 = 0 a leitura é −15; com 30, +15."],
    tarefa: "Temperatura lá fora de −15 a +15 °C: Botão de Rotação (Mín 0, Máx 30, Vínculo C5) e, em E5, =C5-15. Deixe a leitura em −6.",
    monta: async function (H) { painel(H, [["❄️ TEMPERATURA LÁ FORA (°C)", 5]], "#117A65"); H.alvo("E5"); },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["C5", "E5"]); return !eF(L[0].f) && perto(L[0].v, 9) && eF(L[1].f) && rel(L[1].f, "C5", H) && perto(L[1].v, -6); },
    demo: [passo(["Inserir", "Botão de Rotação", "Vínculo: C5"], "Botão de Rotação com mínimo 0 e máximo 30, vínculo C5. Três cliques na seta de cima: C5 vale 9.", async function (H) { H.r("C5").values = [[9]]; }, 3400),
      passo(["=C5-15"], "Em E5, =C5-15: o 9 do controle vira −6 °C. O deslocamento é o truque para qualquer escala com negativo.", async function (H) { H.r("E5").formulas = [[U().desloca("=C5-15", H.off)]]; H.r("E5").select(); }, 3400)] }),
  blocoC({ t: "CAIXA DE SELEÇÃO (VERDADEIRO OU FALSO)", keys: ["Inserir", "Caixa de Seleção", "Vínculo: C5 e C6", "=SE(E(C5;C6);…)"],
    passos: ["Desenvolvedor › Inserir › Caixa de Seleção. Clique no texto dela para trocar o nome (LUZES).",
      "Formatar Controle › Vínculo da célula C5. Marcada, ela escreve VERDADEIRO; desmarcada, FALSO. Faça outra (MOTOR) com vínculo C6.",
      "A leitura junta as duas: em E5, =SE(E(C5;C6);\"PRONTO\";\"AGUARDE\")."],
    tarefa: "Duas Caixas de Seleção: LUZES (Vínculo C5) e MOTOR (Vínculo C6). Em E5: =SE(E(C5;C6);\"PRONTO\";\"AGUARDE\"). Deixe as duas marcadas.",
    monta: async function (H) { painel(H, [["💡 LUZES", 5], ["⚙️ MOTOR", 6]], "#6C3483"); H.r("D5").values = [["→"]]; H.alvo("E5"); },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["C5", "C6", "E5"]); return !eF(L[0].f) && L[0].v === true && !eF(L[1].f) && L[1].v === true && eF(L[2].f) && temFn(L[2].f, "IF") && temFn(L[2].f, "AND") && mesmoTxt(L[2].v, "PRONTO"); },
    demo: [passo(["Inserir", "Caixa de Seleção", "Vínculo: C5"], "Caixa de Seleção LUZES com vínculo C5: marcada, C5 = VERDADEIRO. A do MOTOR escreve em C6.", async function (H) { H.r("C5:C6").values = [[true], [false]]; }, 3400),
      passo(["=SE(E(C5;C6);", "\"PRONTO\";\"AGUARDE\")"], "Com só uma marcada, a leitura diz AGUARDE…", async function (H) { H.r("E5").formulas = [[U().desloca("=IF(AND(C5,C6),\"PRONTO\",\"AGUARDE\")", H.off)]]; }, 3000),
      passo(["clique: MOTOR"], "…e marcando o MOTOR, PRONTO. A fórmula usa o VERDADEIRO/FALSO direto, sem =VERDADEIRO.", async function (H) { H.r("C6").values = [[true]]; H.r("E5").select(); }, 3000)] }),
  blocoC({ t: "BOTÕES DE OPÇÃO E CAIXA DE GRUPO", keys: ["Inserir", "Caixa de Grupo", "Botão de Opção", "Vínculo: C5", "=ESCOLHER(C5;…)"],
    passos: ["Botões de Opção escolhem UM entre vários: todos do mesmo grupo escrevem no MESMO vínculo a posição do marcado (1, 2, 3…).",
      "Dois grupos na mesma aba? Desenhe antes uma Caixa de Grupo para cada um e os botões DENTRO dela. Sem a caixa, os 5 botões viram um grupo só.",
      "Grupo CLASSE (3 botões) com vínculo C5 e grupo REFEIÇÃO (2 botões) com vínculo C6. A leitura: =ESCOLHER(C5;\"ECONÔMICA\";\"EXECUTIVA\";\"PRIMEIRA\")."],
    tarefa: "Caixa de Grupo CLASSE com 3 Botões de Opção (Vínculo C5) e Caixa de Grupo REFEIÇÃO com 2 (Vínculo C6). E5: =ESCOLHER(C5;\"ECONÔMICA\";\"EXECUTIVA\";\"PRIMEIRA\"); E6: =ESCOLHER(C6;\"MASSA\";\"SALADA\"). Marque EXECUTIVA e SALADA.",
    monta: async function (H) { painel(H, [["💺 CLASSE", 5], ["🍽️ REFEIÇÃO", 6]], "#B9770E"); H.alvo("E5:E6"); },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["C5", "C6", "E5", "E6"]); return !eF(L[0].f) && perto(L[0].v, 2) && !eF(L[1].f) && perto(L[1].v, 2) && eF(L[2].f) && temFn(L[2].f, "CHOOSE") && mesmoTxt(L[2].v, "EXECUTIVA") && eF(L[3].f) && temFn(L[3].f, "CHOOSE") && mesmoTxt(L[3].v, "SALADA"); },
    demo: [passo(["Inserir", "Caixa de Grupo"], "Primeiro a Caixa de Grupo; depois os Botões de Opção desenhados DENTRO dela. Cada grupo tem o seu vínculo.", async function (H) { H.r("G5").select(); }, 3200),
      passo(["Botão de Opção", "Vínculo: C5"], "No grupo CLASSE, marcar o 2º botão escreve 2 em C5. No grupo REFEIÇÃO, o 2º escreve 2 em C6.", async function (H) { H.r("C5:C6").values = [[2], [2]]; }, 3200),
      passo(["=ESCOLHER(C5;…)", "=ESCOLHER(C6;…)"], "ESCOLHER troca a posição pelo nome: 2 = EXECUTIVA, 2 = SALADA.", async function (H) { H.r("E5:E6").formulas = [[U().desloca("=CHOOSE(C5,\"ECONÔMICA\",\"EXECUTIVA\",\"PRIMEIRA\")", H.off)], [U().desloca("=CHOOSE(C6,\"MASSA\",\"SALADA\")", H.off)]]; H.r("E5").select(); }, 3600)] }),
  blocoC({ t: "CAIXA DE COMBINAÇÃO E ÍNDICE", keys: ["Inserir", "Caixa de Combinação", "Entrada: H5:H12", "Vínculo: C5", "=ÍNDICE(H5:H12;C5)"],
    passos: ["Caixa de Combinação é a lista suspensa dos controles. Formatar Controle: Intervalo de entrada H5:H12 (a lista), Vínculo C5, Linhas suspensas 8.",
      "Ela NÃO escreve o nome escolhido: escreve a POSIÇÃO dele na lista (Brasília = 3).",
      "Quem traz o nome e a distância é o ÍNDICE: E5 =ÍNDICE(H5:H12;C5) e F5 =ÍNDICE(I5:I12;C5)."],
    tarefa: "Caixa de Combinação (Entrada H5:H12, Vínculo C5). E5: =ÍNDICE(H5:H12;C5); F5: =ÍNDICE(I5:I12;C5). Escolha Brasília.",
    monta: async function (H) { painel(H, [["📍 DESTINO", 5]], "#922B21"); H.r("F4").values = [["KM"]]; H.r("F4").format.fill.color = "#0B2545"; H.r("F4").format.font.color = "#FFFFFF"; H.r("F4").format.font.bold = true;
      H.r("H4:I4").values = [["CIDADE", "KM"]]; H.r("H4:I4").format.font.bold = true; H.r("H5:I12").values = CID; H.r("H5:I12").format.fill.color = "#F2F4F7"; H.r("G4").values = [[""]]; H.r("K4").values = [["⬇ desenhe o controle aqui (K5)"]]; H.r("K4").format.font.color = "#7F7F7F"; H.alvo("E5:F5"); },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["C5", "E5", "F5"]); return !eF(L[0].f) && perto(L[0].v, 3) && eF(L[1].f) && temFn(L[1].f, "INDEX") && mesmoTxt(L[1].v, "Brasília") && eF(L[2].f) && temFn(L[2].f, "INDEX") && perto(L[2].v, 1015); },
    demo: [passo(["Inserir", "Caixa de Combinação", "Entrada: H5:H12", "Vínculo: C5"], "Caixa de Combinação com a lista H5:H12 e vínculo C5. Escolher Brasília escreve 3 (a posição), não o nome.", async function (H) { H.r("C5").values = [[3]]; }, 3400),
      passo(["=ÍNDICE(H5:H12;C5)", "=ÍNDICE(I5:I12;C5)"], "ÍNDICE vai à 3ª linha da lista: Brasília, 1.015 km.", async function (H) { H.r("E5:F5").formulas = [[U().desloca("=INDEX(H5:H12,C5)", H.off), U().desloca("=INDEX(I5:I12,C5)", H.off)]]; H.r("E5").select(); }, 3400)] }),
  blocoC({ t: "A LISTA QUE CRESCE (NOME + TABELA)", keys: ["Fórmulas", "Definir Nome", "=Tabela[CIDADE]", "Entrada: o nome", "=ÍNDICE(Tabela[CIDADE];C5)"],
    passos: ["O intervalo de entrada fixo (H5:H11) não cresce: cidade nova embaixo não aparece na caixa. A saída é uma TABELA + um NOME.",
      "A lista já é uma Tabela. Fórmulas › Definir Nome: Nome DESTINOS, Refere-se a =<nome da Tabela>[CIDADE] (digite o nome da Tabela e escolha a coluna).",
      "Na Caixa de Combinação, Intervalo de entrada: DESTINOS. Na leitura use a coluna da Tabela: =ÍNDICE(<Tabela>[CIDADE];C5). Cidade nova digitada embaixo entra na Tabela, no nome e na caixa."],
    tarefa: "Defina o nome DESTINOS = a coluna CIDADE da Tabela do bloco. Caixa de Combinação com Entrada DESTINOS e Vínculo C5. E5: =ÍNDICE(<Tabela>[CIDADE];C5). Digite Natal em H12 e escolha Natal na caixa.",
    monta: async function (H, ctx) { painel(H, [["📍 DESTINO (lista viva)", 5]], "#4F6228"); H.r("K4").values = [["⬇ controle aqui (K5)"]]; H.r("K4").format.font.color = "#7F7F7F"; H.r("G4").values = [[""]];
      H.r("H4:I11").values = [["CIDADE", "KM"]].concat(ROT6); await poeTabela(H, ctx, nomeT(5, H), "H4:I11", null, "TableStyleLight11"); H.r("H3").values = [["📋 Tabela " + nomeT(5, H) + " (cidade nova: digite em H12)"]]; H.r("H3").format.font.color = "#4F6228"; H.r("H3").format.font.bold = true; H.alvo("E5"); },
    confere: async function (H, ctx) {
      var L = await lerA(H, ctx, ["C5", "E5"]), T = nomeT(5, H); if (!(!eF(L[0].f) && perto(L[0].v, 8) && eF(L[1].f) && temFn(L[1].f, "INDEX") && mesmoTxt(L[1].v, "Natal"))) return false;
      var N = ctx.workbook.names; N.load("items/name,items/formula"); await ctx.sync();
      var viva = N.items.some(function (n) { return norm(n.formula).indexOf(T.toUpperCase() + "[") >= 0; });
      return viva && (norm(L[1].f).indexOf(T.toUpperCase() + "[") >= 0 || N.items.some(function (n) { return norm(n.formula).indexOf(T.toUpperCase() + "[") >= 0 && norm(L[1].f).indexOf(n.name.toUpperCase()) >= 0; }));
    },
    demo: [passo(["Fórmulas", "Definir Nome", "=Tabela[CIDADE]"], "Fórmulas › Definir Nome: DESTINOS = a coluna CIDADE da Tabela. O nome cresce junto com a Tabela.", async function (H, ctx) {
        try { var v = ctx.workbook.names.getItemOrNullObject("PALCO_DESTINOS"); await ctx.sync(); if (!v.isNullObject) { v.delete(); await ctx.sync(); } ctx.workbook.names.add("PALCO_DESTINOS", "=" + nomeT(5, H) + "[CIDADE]"); } catch (e) {} }, 3600),
      passo(["H12: Natal"], "Natal digitada em H12 entra na Tabela (a Tabela se estende sozinha).", async function (H, ctx) { try { ctx.workbook.tables.getItem(nomeT(5, H)).rows.add(null, [NOVA6]); await ctx.sync(); } catch (e) { H.r("H12:I12").values = [NOVA6]; } }, 3000),
      passo(["Vínculo: C5", "=ÍNDICE(Tabela[CIDADE];C5)"], "Na caixa (entrada = o nome), Natal já está lá: posição 8. A leitura, pela coluna da Tabela, mostra Natal.", async function (H) { H.r("C5").values = [[8]]; H.r("E5").formulas = [["=INDEX(" + nomeT(5, H) + "[CIDADE]," + U().desloca("C5", H.off) + ")"]]; H.r("E5").select(); }, 3600)],
    desfaz: async function (H, ctx) { try { var v = ctx.workbook.names.getItemOrNullObject("PALCO_DESTINOS"); await ctx.sync(); if (!v.isNullObject) v.delete(); } catch (e) {} } }),
  blocoC({ t: "GRÁFICO DE COMBINAÇÃO (EIXO SECUNDÁRIO)", fim: 18, graf: true, limpaGraf: true, foco: "B5", keys: ["B4:D16", "Inserir", "Gráfico de Combinação", "Linha no Eixo Secundário"],
    passos: ["PASSAGEIROS (milhares) e OCUPAÇÃO (porcentagem) no mesmo gráfico de colunas: a ocupação vira uma linha colada no chão, porque a escala é outra.",
      "Selecione B4:D16 › Inserir › Gráfico de Combinação › Coluna Clusterizada - Linha no Eixo Secundário.",
      "Ou num gráfico pronto: botão direito na série › Alterar Tipo de Gráfico de Série › Combinação › marque Eixo Secundário."],
    tarefa: "Gráfico de Combinação de B4:D16: PASSAGEIROS em colunas e OCUPAÇÃO em linha no eixo secundário.",
    monta: async function (H) { H.r("B4:D16").values = PAX7; cab4(H, PAX7[0], "#1B4F72"); H.r("C5:C16").numberFormat = serie(12, function () { return ["#,##0"]; }); H.r("D5:D16").numberFormat = serie(12, function () { return ["0%"]; }); },
    confere: async function (H, ctx) { var N = await graficoNovoInfo(H, ctx, false); return N.some(eCombinacao); },
    demo: [passo(["B4:D16", "Inserir", "Colunas"], "Colunas com as duas séries: a OCUPAÇÃO (0 a 1) some no chão, perto dos 26 mil passageiros.", async function (H, ctx) { var g = await poeGrafico(H, ctx, Excel.ChartType.columnClustered, "B4:D16", ["F4", "L18"], "palcoComb"); }, 3400),
      passo(["Alterar Tipo de Gráfico de Série", "Linha", "Eixo Secundário"], "OCUPAÇÃO virou LINHA no eixo SECUNDÁRIO (à direita): cada série na sua escala.", async function (H, ctx) {
        try { var g = H.ws.charts.getItem("palcoComb_" + H.off), s = g.series; s.load("items"); await ctx.sync(); if (s.items[1]) { s.items[1].chartType = Excel.ChartType.line; s.items[1].axisGroup = Excel.ChartAxisGroup.secondary; } } catch (e) {} }, 3600)] }),
  blocoC({ t: "O GRÁFICO QUE SEGUE O CONTROLE", fim: 18, graf: true, limpaGraf: true, foco: "C5", keys: ["Barra de Rolagem", "Vínculo: C5", "=ÍNDICE($H$5:$H$16;$C$5+LINS($E$6:E6)-1)", "Inserir", "Colunas"],
    passos: ["Gráfico dinâmico de painel: o gráfico NÃO olha os dados todos, olha uma JANELA que a fórmula monta a partir do número do controle.",
      "Barra de Rolagem (Mín 1, Máx 7, Vínculo C5) = o mês em que a janela começa. Janela de 6 meses em E6:F11.",
      "E6: =ÍNDICE($H$5:$H$16;$C$5+LINS($E$6:E6)-1) e F6 igual com $I$5:$I$16. Copie até a linha 11. LINS conta 1, 2, 3… conforme desce.",
      "Gráfico de Colunas de E5:F11. Mexa a barra: a janela anda e o gráfico anda junto."],
    tarefa: "Barra de Rolagem (Mín 1, Máx 7, Vínculo C5). Janela E6:F11 com ÍNDICE (E6 =ÍNDICE($H$5:$H$16;$C$5+LINS($E$6:E6)-1), F6 com $I$5:$I$16, copiadas até 11). Gráfico de colunas de E5:F11. Deixe a janela começando em abril.",
    monta: async function (H) { cab4(H, ["CONTROLE", "INÍCIO"], "#0B6E6E"); H.r("B5").values = [["🎞️ JANELA DE 6 MESES"]]; H.r("B5").format.font.bold = true; H.r("C5").format.fill.color = "#EAF2F8";
      H.r("E5:F5").values = [["MÊS", "VOOS"]]; H.r("E5:F5").format.fill.color = "#0B6E6E"; H.r("E5:F5").format.font.color = "#FFFFFF"; H.r("E5:F5").format.font.bold = true; H.alvo("E6:F11");
      H.r("H4:I4").values = [["MÊS", "VOOS"]]; H.r("H4:I4").format.font.bold = true; H.r("H5:I16").values = MES.map(function (m, i) { return [m, VOOS8[i]]; }); H.r("H5:I16").format.fill.color = "#F2F4F7"; H.r("G4").values = [["⬇ barra (D7)"]]; H.r("G4").format.font.color = "#7F7F7F"; },
    confere: async function (H, ctx) {
      var L = await lerA(H, ctx, ["C5", "E6:F11"]); if (!(!eF(L[0].f) && perto(L[0].v, 4))) return false;
      var V = L[1].V, F = L[1].F; for (var i = 0; i < 6; i++) { if (!eF(F[i][0]) || !eF(F[i][1]) || !mesmoTxt(V[i][0], MES[3 + i]) || !perto(V[i][1], VOOS8[3 + i])) return false; }
      var N = await graficoNovoInfo(H, ctx, true); return N.some(function (g) { return g.semSeries || g.series.some(function (s) { return s.v == null || igualLista(s.v, VOOS8.slice(3, 9)); }); });
    },
    demo: [passo(["Barra de Rolagem", "Mín 1 · Máx 7", "Vínculo: C5"], "A barra escreve o mês de início em C5. Começando em abril: 4.", async function (H) { H.r("C5").values = [[4]]; }, 3000),
      passo(["=ÍNDICE($H$5:$H$16;$C$5+LINS($E$6:E6)-1)"], "A janela: cada linha pega o mês C5, C5+1, C5+2… com ÍNDICE e LINS.", async function (H) { H.r("E6:F11").formulas = serie(6, function (i) { var r = 6 + i + H.off, o = 6 + H.off; return ["=INDEX($H$" + (5 + H.off) + ":$H$" + (16 + H.off) + ",$C$" + (5 + H.off) + "+ROWS($E$" + o + ":E" + r + ")-1)", "=INDEX($I$" + (5 + H.off) + ":$I$" + (16 + H.off) + ",$C$" + (5 + H.off) + "+ROWS($E$" + o + ":E" + r + ")-1)"]; }); }, 3600),
      passo(["E5:F11", "Inserir", "Colunas"], "O gráfico olha só a janela E5:F11.", async function (H, ctx) { await poeGrafico(H, ctx, Excel.ChartType.columnClustered, "E5:F11", ["K4", "P17"], "palcoJan"); }, 3000),
      passo(["barra ▶ julho"], "A barra foi para julho (C5 = 7): a janela andou e o gráfico mostrou jul a dez, sem mexer no gráfico.", async function (H) { H.r("C5").values = [[7]]; }, 3600),
      passo(["barra ◀ abril"], "De volta para abril (C5 = 4): a janela e o gráfico voltam junto. É nessa posição que a tarefa pede.", async function (H) { H.r("C5").values = [[4]]; H.r("C5").select(); }, 3000)] }),
  blocoC({ t: "GRÁFICO DE CASCATA", fim: 18, graf: true, limpaGraf: true, foco: "B5", keys: ["B4:C10", "Inserir", "Cascata", "Definir como total"],
    passos: ["Cascata mostra como um valor inicial vira o final: cada barra sobe (verde) ou desce (vermelha) a partir de onde a outra parou.",
      "Selecione B4:C10 › Inserir › Gráfico de Cascata (o ícone de barras que flutuam).",
      "A última barra é o resultado: clique duas vezes só nela › botão direito › Definir como total. Ela passa a sair do zero."],
    tarefa: "Gráfico de Cascata de B4:C10, com NO POUSO definido como total.",
    monta: async function (H) { H.r("B4:C10").values = CASC9; cab4(H, CASC9[0], "#7A1F2B"); H.r("C5:C10").numberFormat = serie(6, function () { return ["#,##0"]; }); },
    confere: async function (H, ctx) { var N = await graficoNovoInfo(H, ctx, false); return N.some(function (g) { return eDoTipo(g, "cascata") || tipoIlegivel(g); }); },
    demo: [passo(["B4:C10", "Inserir", "Cascata"], "A cascata do combustível: começa em 12.000 L e cada etapa tira ou põe.", async function (H, ctx) { await poeGrafico(H, ctx, "Waterfall", "B4:C10", ["E4", "L18"], "palcoCasc"); }, 3600),
      passo(["botão direito", "Definir como total"], "Na última barra: Definir como total. (Se o PALCO não conseguir desenhar a cascata no seu Excel, siga as teclas.)", async function (H) { H.r("C10").select(); }, 3200)] }),
  blocoC({ t: "HISTOGRAMA E CAIXA ESTREITA", fim: 36, graf: true, limpaGraf: true, foco: "B5", keys: ["B4:B34", "Inserir", "Gráfico Estatístico", "Histograma", "Largura do compartimento: 5"],
    passos: ["Histograma conta quantos valores caem em cada faixa (compartimento). Não precisa de CONT.SE nem tabela de faixas.",
      "Selecione B4:B34 › Inserir › Gráfico Estatístico › Histograma. Clique no eixo de baixo › Formatar Eixo › Largura do compartimento 5.",
      "Caixa e Caixa Estreita (mesmo menu) mostra mediana, quartis e os pontos fora da curva: bom para comparar turmas, máquinas, turnos."],
    tarefa: "Histograma dos tempos de embarque de B4:B34 (compartimentos de 5 minutos).",
    monta: async function (H) { H.r("B4").values = [["EMBARQUE (min)"]]; cab4(H, ["EMBARQUE (min)"], "#5B2C83"); H.r("B5:B34").values = col(EMB10); },
    confere: async function (H, ctx) { var N = await graficoNovoInfo(H, ctx, false); return N.some(function (g) { return eDoTipo(g, "histograma") || eDoTipo(g, "pareto") || tipoIlegivel(g); }); },
    demo: [passo(["B4:B34", "Inserir", "Histograma"], "O histograma: cada coluna é uma faixa de tempo.", async function (H, ctx) { await poeGrafico(H, ctx, "Histogram", "B4:B34", ["D4", "K20"], "palcoHist"); }, 3600),
      passo(["Formatar Eixo", "Largura do compartimento: 5"], "Formatar Eixo › Compartimentos › Largura 5: faixas de 5 em 5 minutos. (Se o PALCO não desenhar, siga as teclas.)", async function (H) { H.r("B5").select(); }, 3000)] })
];
var CMD = { cod: 24, aba: "COMANDO E24", titulo: "O HANGAR <span>DOS INSTRUMENTOS</span>", resumo: "O HANGAR DOS INSTRUMENTOS · seu resumo de controles de formulário (barra, rotação, seleção, opção, grupo, combinação), vínculo + fórmula, lista que cresce, gráfico que segue o controle, combinação com eixo secundário, cascata e histograma", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["O controle de formulário calcula alguma coisa? Explique o papel da célula vinculada e o papel da fórmula.",
  "Por que a Caixa de Combinação escreve 3 e não \"Brasília\"? Como você transforma a posição no nome?",
  "Na Pista Ninja, que controle ou gráfico novo deu mais trabalho? O que você fez para acertar?",
  "Que painel do seu trabalho (ou de um trabalho que você imagina) ficaria melhor com controles e um gráfico que segue a escolha?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>24</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e24 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, PERG: PERG, CAB24: CAB24, DESTINOS: DESTINOS, CID: CID, ROT6: ROT6, NOVA6: NOVA6, VOOS8: VOOS8, MES: MES,
  setGraf: function (L) { GRAF = { L: L, ok: true }; }, TRAVA: function () { return TRAVA; }, zera: function () { TRAVA = {}; } };

PALCO.modulos[24] = {
  etapas: [
    { id: "aquec1", ic: "🛫", t: "Aquecimento · Cabine Aberta", d: "12 peças numa cabine só, feitas junto com o professor e com as teclas à vista: guia Desenvolvedor, barra de rolagem, botão de rotação, caixa de seleção, botões de opção, caixa de combinação, combinação com eixo secundário, cascata, histograma, caixa estreita, funil e mapa de árvore", min: 20, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🔧", t: "O hangar dos instrumentos", d: "10 comandos: barra de rolagem, botão de rotação, caixa de seleção, botões de opção com caixa de grupo, caixa de combinação com ÍNDICE, lista que cresce (nome + Tabela), gráfico de combinação, gráfico que segue o controle, cascata e histograma", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Painéis", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e24_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "✈️", t: "Desafio: O SIMULADOR DE VOO", d: "7 fases + segredo · você monta cada instrumento da cabine (controle + célula vinculada + fórmula ou gráfico) e pilota: a torre dá os comandos, você mexe SÓ nos controles e os instrumentos têm que mostrar o que a torre pediu. Turbulência mexe nos controles sozinha. Leitura que não acompanha, barra sem máximo, grupo de opções sem caixa ou lista que não cresce derrubam o voo", min: 70, abrir: extra("e24_voo.js", "O SIMULADOR <span>DE VOO</span>") }]
};
