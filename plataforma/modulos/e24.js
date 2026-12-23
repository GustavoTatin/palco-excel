// PALCO EXCEL · Encontro 24 · Painel: controles de formulário e gráficos avançados (motor comum: motor.js)
// Etapas: Botões que mexem em células · Listas e gráficos do painel · Pista Ninja · Desafio · Reflexão
// Como o PALCO confere: o Office.js não enxerga controles de formulário, mas enxerga a CÉLULA VINCULADA (o número, VERDADEIRO/FALSO que o controle escreve)
// e as fórmulas que leem essa célula. Os gráficos ele lê pelo tipo (chartType), pelas séries (eixo e tipo de cada série) e pelos valores das séries.
// A física da aula: o controle não calcula nada, ele só ESCREVE um número na célula vinculada. Quem transforma o número em leitura é a fórmula.
var R = PALCO.R, esc = PALCO.esc;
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

function cab4(H, nomes, cor) { var c = H.r("B4:" + String.fromCharCode(65 + nomes.length) + "4"); c.values = [nomes]; c.format.fill.color = cor || "#0B2545"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
function painel(H, linhas, cor) { // linhas = [[rótulo, linha]]: vínculo em C (azul claro) e leitura em E (moldura)
  cab4(H, ["CONTROLE", "VÍNCULO", "", "LEITURA"], cor);
  linhas.forEach(function (l) { H.r("B" + l[1]).values = [[l[0]]]; H.r("B" + l[1]).format.font.bold = true; H.r("C" + l[1]).format.fill.color = "#EAF2F8"; });
  H.r("G4").values = [["⬇ desenhe o controle aqui"]]; H.r("G4").format.font.color = "#7F7F7F"; H.r("G4").format.font.italic = true;
}
function lerA(H, ctx, as) { var L = as.map(function (a) { var r = H.r(a); r.load("values,formulas,numberFormat"); return r; }); return ctx.sync().then(function () { return L.map(function (r) { return { v: r.values[0][0], f: String(r.formulas[0][0]), nf: String(r.numberFormat[0][0]), V: r.values, F: r.formulas }; }); }); }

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

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e24.json
var TREINO = {
  aquec1: { cod: 24, etapa: "aquec1", roteiro: "e24.json", blocos: ["controles"], titulo: "BOTÕES QUE MEXEM <span>EM CÉLULAS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 24, etapa: "comando", roteiro: "e24.json", blocos: ["listas", "graficos"], titulo: "LISTAS E GRÁFICOS <span>DO PAINEL</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>24</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[24] = {
  etapas: [
    { id: "aquec1", ic: "🛫", t: "Aquecimento · Botões que mexem em células", d: "4 comandos novos, junto com o professor: barra de rolagem, setinhas, caixa de seleção e botões de opção. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "🔧", t: "Comandos · Listas e gráficos do painel", d: "8 comandos novos: caixa de combinação, lista que cresce, duas escalas, gráfico que segue a barra, cascata, funil, histograma e Pareto. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Painéis", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e24_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "✈️", t: "Desafio: O SIMULADOR DE VOO", d: "7 fases + segredo · você monta cada instrumento da cabine (controle + célula vinculada + fórmula ou gráfico) e pilota: a torre dá os comandos, você mexe SÓ nos controles e os instrumentos têm que mostrar o que a torre pediu. Turbulência mexe nos controles sozinha. Leitura que não acompanha, barra sem máximo, grupo de opções sem caixa ou lista que não cresce derrubam o voo", min: 70, abrir: extra("e24_voo.js", "O SIMULADOR <span>DE VOO</span>") }]
};
