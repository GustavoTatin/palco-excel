// PALCO EXCEL · Encontro 07 · PISTA NINJA DE FUNÇÕES (mesmo motor das E03 a E06)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA (a dica custa 1 estrela).
// Cada obstáculo vira um bloco colorido na aba PISTA NINJA E07, um embaixo do outro: no fim, ela é o caderno de funções do aluno.
// A primeira estação revisa porcentagem e formatos (o que faltou na E04 e na E05).
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt, SER = PALCO.serial;
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function num(v) { return typeof v === "number" ? v : (v === "" || v == null ? NaN : Number(String(v).replace(",", "."))); }
function igual(a, b) { return typeof b === "number" ? Math.abs(num(a) - b) < 1e-6 : semAcento(a) === semAcento(b); }
function cmpTxt(a, b) { return String(a).localeCompare(String(b), "pt", { sensitivity: "base" }); }
function col(v) { return v.map(function (x) { return [x]; }); }
function primeiros(lista, chave) { var vistos = {}; return lista.filter(function (l) { var k = chave(l); if (vistos[k]) return false; vistos[k] = 1; return true; }); }

// ---------------------------------------------------------------- deslocamento dos blocos
function desloca(a, off) {
  return String(a).replace(/(\$?[A-Z]{1,2}\$?)(\d+)/g, function (m, c, l) { return c + (+l + off); })
    .replace(/^(\d+):(\d+)$/, function (m, x, y) { return (+x + off) + ":" + (+y + off); });
}
// F2, F3 e F4 soltos são teclas, não células
function dTxt(t, off) {
  return String(t).replace(/(^|[^A-Za-z0-9_\[])(\$?)([B-K])(\$?)(\d+)\b/g, function (m, pre, d1, c, d2, l, pos, s) {
    if (c === "F" && !d1 && !d2 && (l === "2" || l === "3" || l === "4" || l === "9") && s.charAt(pos + m.length) !== ":" && pre !== ":") return m;
    return pre + d1 + c + d2 + (+l + off);
  });
}

// ---------------------------------------------------------------- visual
var COR = ["#1F3A5F", "#0B6E6E", "#A0442F", "#5B2C83", "#7A1F2B", "#4F6228", "#B5651D", "#2B2B2B"];
var TINTA = ["#E8EEF6", "#E1F1F1", "#F7E9E5", "#EEE7F4", "#F4E4E7", "#EEF2E3", "#F8EDE2", "#ECECEC"];
var EMO = ["％", "⚖️", "🏆", "🔢", "🎯", "🥇", "🔁", "🌊"];
var OK = ["#C6EFCE", "#006100"], RUIM = ["#FFC7CE", "#9C0006"], PEND = ["#FFEB9C", "#9C5700"];
var ESTACOES = ["REVISÃO: PORCENTAGEM E FORMATOS", "MÉDIA x MED", "MÍNIMO · MÁXIMO · MAIOR · MENOR", "CONT.NÚM · CONT.VALORES · CONTAR.VAZIO", "ARREDONDAR O VALOR", "ABS E ORDEM.EQ", "MOD E INT: CICLOS", "SEQUÊNCIA, ALEATÓRIOENTRE E MISTURA"];

// ferramentas de desenho de um bloco (endereços escritos como se o cabeçalho estivesse na linha 4)
function kit(ws, off, e, k) {
  var H = {
    ws: ws, off: off,
    r: function (a) { return ws.getRange(desloca(a, off)); },
    linha: function (n) { return n + off; },
    cab: function (a, nomes, cor) {
      var c = H.r(a); c.values = [nomes];
      c.format.fill.color = cor || COR[e]; c.format.font.color = "#FFFFFF"; c.format.font.bold = true;
      c.format.horizontalAlignment = "Center"; c.format.rowHeight = 22; return c;
    },
    grade: function (a) {
      var g = H.r(a);
      ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) {
        try { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; } catch (er) {}
      });
      H.cf(a, "=MOD(ROW(),2)=0", [TINTA[e], null], 9);
      return g;
    },
    cf: function (a, f, cores, prio) {
      var cf = H.r(a).conditionalFormats.add(Excel.ConditionalFormatType.custom);
      cf.custom.rule.formula = desloca(f, off);
      if (cores[0]) cf.custom.format.fill.color = cores[0];
      if (cores[1]) { cf.custom.format.font.color = cores[1]; cf.custom.format.font.bold = true; }
      try { cf.priority = prio == null ? 0 : prio; } catch (er) {}
      return cf;
    },
    barra: function (a, cor) {
      var cf = H.r(a).conditionalFormats.add(Excel.ConditionalFormatType.dataBar);
      cf.dataBar.positiveFormat.fillColor = cor || COR[e]; cf.dataBar.positiveFormat.gradientFill = true;
      try { cf.dataBar.negativeFormat.fillColor = "#BC1F36"; } catch (er) {}
    },
    escala: function (a, c1, c2) {
      var cf = H.r(a).conditionalFormats.add(Excel.ConditionalFormatType.colorScale);
      cf.colorScale.criteria = {
        minimum: { formula: null, type: Excel.ConditionalFormatColorCriterionType.lowestValue, color: c1 },
        maximum: { formula: null, type: Excel.ConditionalFormatColorCriterionType.highestValue, color: c2 } };
    },
    repetidos: function (a) {
      var cf = H.r(a).conditionalFormats.add(Excel.ConditionalFormatType.presetCriteria);
      cf.preset.format.fill.color = RUIM[0]; cf.preset.format.font.color = RUIM[1];
      cf.preset.rule = { criterion: Excel.ConditionalFormatPresetCriterion.duplicateValues };
      try { cf.priority = 0; } catch (er) {}
    },
    alvo: function (a, txt) { // área onde o aluno deve colar: moldura tracejada dourada
      var g = H.r(a); g.format.fill.color = "#FFF8E6";
      ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; });
      if (txt) { var t = H.r(a.split(":")[0]).getOffsetRange(-1, 0); t.values = [[txt]]; t.format.font.color = "#B5651D"; t.format.font.bold = true; }
    },
    tabelaExcel: function (a, nomes, dados, estilo) { // Tabela do Excel (cada uma tem o seu próprio filtro)
      var t = ws.tables.add(desloca(a, off), true);
      t.name = "PN" + (k + 1) + "_" + (Date.now() % 100000);
      t.style = estilo || "TableStyleMedium2";
      t.getHeaderRowRange().values = [nomes];
      t.getDataBodyRange().values = dados;
      return t;
    }
  };
  return H;
}
async function ler(H, ctx, a, props) { var r = H.r(a).load(props || "values"); await ctx.sync(); return r; }
async function tabela(H, ctx, a, esp) { var r = await ler(H, ctx, a); return r.values.every(function (l, i) { return l.every(function (v, j) { return igual(v, esp[i][j]); }); }); }
async function filtrado(H, ctx, dados, fica) {
  var ls = dados.map(function (d, i) { var x = H.r((5 + i) + ":" + (5 + i)); x.load("rowHidden"); return x; });
  await ctx.sync();
  return ls.every(function (x, i) { return x.rowHidden === !fica(dados[i]); });
}
function semFormula(r) { return r.formulas.every(function (l) { return l.every(function (f) { return String(f).charAt(0) !== "="; }); }); }

// ---------------------------------------------------------------- leitura de aparência (texto exibido e formatos)
function sp(t) { return String(t == null ? "" : t).replace(/\s/g, " ").trim(); }
async function lerT(H, ctx, a) { var r = H.r(a).load("text,values,numberFormat,numberFormatLocal"); await ctx.sync(); return r; }
function txts(r) { return r.text.map(function (l) { return l.map(sp); }); }
function nums(r) { return r.values.every(function (l) { return l.every(function (v) { return typeof v === "number"; }); }); }
async function fonte(H, ctx, a) { var r = H.r(a); r.format.font.load("bold,italic,underline,strikethrough,color,size,name"); r.format.fill.load("color"); r.format.load("horizontalAlignment,verticalAlignment,wrapText,textOrientation,columnWidth"); await ctx.sync(); return r.format; }
async function bordas(H, ctx, a, quais) { var r = H.r(a), bs = quais.map(function (b) { var x = r.format.borders.getItem(b); x.load("style,weight"); return x; }); await ctx.sync(); return bs; }
var TODAS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];

// ---------------------------------------------------------------- conferência de fórmulas
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
async function lerF(H, ctx, a) { var r = H.r(a).load("formulas,values,text"); await ctx.sync(); return r; }
function soFormulas(r) { return r.formulas.every(function (l) { return l.every(eF); }); }
function batem(r, fn) { return r.values.every(function (l, i) { return l.every(function (v, j) { return igual(v, fn(i, j)); }); }); }
function temOp(r, re) { return r.formulas.every(function (l) { return l.every(function (f) { return re.test(String(f)); }); }); }
async function confereF(H, ctx, a, fn, re) { var r = await lerF(H, ctx, a); return soFormulas(r) && batem(r, fn) && (!re || temOp(r, re)); }
// planilha viva: verde quando a célula é FÓRMULA e dá o resultado esperado; vermelho quando tem algo errado
function vivaN(H, a, expr) {
  var c = a.split(":")[0];
  H.cf(a, "=AND(ISFORMULA(" + c + "),ISNUMBER(" + c + "),ABS(" + c + "-(" + expr + "))<0.000001)", OK, 0);
  H.cf(a, "=AND(" + c + "<>\"\",NOT(AND(ISFORMULA(" + c + "),ISNUMBER(" + c + "),ABS(" + c + "-(" + expr + "))<0.000001)))", RUIM, 1);
}
function vivaT(H, a, expr) {
  var c = a.split(":")[0];
  H.cf(a, "=AND(ISFORMULA(" + c + ")," + c + "=" + expr + ")", OK, 0);
  H.cf(a, "=AND(" + c + "<>\"\",NOT(AND(ISFORMULA(" + c + ")," + c + "=" + expr + ")))", RUIM, 1);
}
function erroVivo(H, a) { var c = a.split(":")[0]; H.cf(a, "=ISERROR(" + c + ")", RUIM, 0); }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
function nums(v) { return v.filter(function (x) { return typeof x === "number"; }); }
function med(v) { var s = nums(v).sort(function (a, b) { return a - b; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
function rank(v, x, asc) { return 1 + v.filter(function (y) { return asc ? y < x : y > x; }).length; }
function rnd(x, d) { var f = Math.pow(10, d || 0), y = Math.abs(x) * f, r = Math.floor(y + 0.5 + 1e-9); return (x < 0 ? -r : r) / f; }
function temFn(f, nome) { return new RegExp("(^|[^A-Z.])" + nome.replace(/\./g, "\\.") + "\\(").test(String(f).replace(/\s/g, "").toUpperCase().replace(/_XL(FN|WS)\./g, "")); } // ignora o prefixo _xlfn. das funções novas
function comFn(r, nome) { return r.formulas.every(function (l) { return l.every(function (f) { return temFn(f, nome); }); }); }
async function lerNF(H, ctx, a) { var r = H.r(a).load("formulas,values,numberFormat"); await ctx.sync(); return r; }
var VEND = [["Ana", 1200], ["Bia", 3400], ["Caio", 950], ["Davi", 2100], ["Eva", 4800], ["Gil", 1550]];
var PRECO = [80, 125.5, 40, 300, 19.9, 64], AUM = [0.1, 0.05, 0.25, 0.08, 0.5, 0.12];
var ANTES = [200, 150, 80, 1000, 45, 600], DEPOIS = [250, 120, 100, 1150, 45, 540];
var SAL = [["Ana", 2100], ["Bruno", 1980], ["Carla", 2250], ["Davi", 2050], ["Edu", 1890], ["Dono", 19500]];
var VOLTAS = [62.4, 61.9, 63.1, 245, 62.2, 61.7, 62.8];
var BANCA = [[8, 7.5, 9, 8.5, 2], [6, 6.5, 7, 6, 6.5], [9.5, 9, 10, 9.5, 9], [5, 7, 7.5, 7, 7], [8, 8, 8.5, 1, 8], [7, 9, 8, 8, 7.5]];
var PTS8 = [["Águias", 87], ["Leões", 95], ["Tubarões", 72], ["Falcões", 95], ["Lobos", 64], ["Ursos", 81], ["Panteras", 90], ["Corujas", 58]];
var BARATO = [["Parafuso", 0.35], ["Porca", 0.2], ["Arruela", 0.12], ["Rebite", 0.28], ["Bucha", 0.45], ["Prego", 0.08], ["Grampo", 0.15], ["Pino", 0.31], ["Mola", 0.9], ["Clipe", 0.1]];
var TEMPS = [[31, 29, 33, 30], [27, 28, 26, 29], [22, 19, 21, 20], [18, 15, 17, 16], [16, 14, 13, 17], [24, 26, 25, 23]];
var CHAM = [8.5, "faltou", 7, "", 9.5, 0, "faltou", 6, "", 10, 7.5, ""];
var ESTOQ = [12, 0, "", 5, 0, 30, "", 8, "", 0];
var LOJAS7 = [[120, "", 95, 130, "", 88, 140], ["", "", 60, 75, 80, "", 90], [200, 210, "", 190, 205, 220, ""], [50, 45, 40, "", "", "", 70], [99, 101, 98, 97, 100, "", 102]];
var PR3 = [2.346, 1.125, 7.999, 0.504, 3.333, 12.678], ALUN = [87, 40, 121, 15, 200, 79], NEG = [2.7, -2.7, 5.5, -5.5, -0.2, 9.99];
var PREV = [[120, 135], [80, 72], [45, 45], [300, 288], [60, 75], [150, 141]], PTSR = [88, 95, 70, 95, 88, 60, 95, 75], TEMPOR = [62.5, 58.1, 60.0, 58.1, 71.3, 59.9, 64.2, 60.0];
var MINS = [135, 59, 60, 1000, 245, 7], UNID = [25, 6, 13, 60, 5, 47];
var PROVAS = [[7, 8, "", 9], [5.5, 6, 7, 6.5], [9, 9.5, 10, ""], [6, "", 5, 7], [8, 7, 8.5, 9], [4, 6, 5.5, 6]];
var NOMES6 = ["Ana", "Bia", "Caio", "Davi", "Eva", "Gil"];
var OBST = [
  // 1 · REVISÃO: PORCENTAGEM E FORMATOS
  { e: 0, fim: 11, t: "PARTE DO TOTAL: em D5:D10, a venda de cada um ÷ TOTAL (C11, travado), com formato %.", keys: ["=", "C5", "/", "C11", "F4", "Ctrl+Shift+%"],
    monta: function (H) { H.cab("B4:D4", ["VENDEDOR", "VENDA", "PARTE"]); H.r("B5:C10").values = VEND; H.r("B11").values = [["TOTAL"]]; H.r("C11").formulas = [[desloca("=SUM(C5:C10)", H.off)]]; H.grade("B5:D11"); vivaN(H, "D5:D10", "C5/$C$11"); H.barra("D5:D10"); },
    confere: async function (H, ctx) { var r = await lerNF(H, ctx, "D5:D10"), t = soma(VEND.map(function (x) { return x[1]; })); return soFormulas(r) && batem(r, function (i) { return VEND[i][1] / t; }) && r.numberFormat.every(function (l) { return /%/.test(l[0]); }); } },
  { e: 0, fim: 10, t: "AUMENTO E DESCONTO: E5:E10 = PREÇO com o AUMENTO da linha; F5:F10 = PREÇO com o DESCONTO de H5 (travado).", keys: ["=", "C5", "*", "(1+D5)", "·", "=", "C5", "*", "(1−", "H5", "F4", ")"],
    monta: function (H) { H.cab("B4:F4", ["ITEM", "PREÇO", "AUMENTO", "COM AUMENTO", "COM DESCONTO"]); H.r("B5:D10").values = PRECO.map(function (p, i) { return ["Item " + (i + 1), p, AUM[i]]; }); H.r("D5:D10").numberFormat = col(AUM.map(function () { return "0%"; }));
      H.r("H4:H5").values = [["DESCONTO"], [0.15]]; H.r("H5").numberFormat = [["0%"]]; H.alvo("H5"); H.grade("B5:F10"); vivaN(H, "E5:E10", "C5*(1+D5)"); vivaN(H, "F5:F10", "C5*(1-$H$5)"); },
    confere: async function (H, ctx) { var a = await lerF(H, ctx, "E5:F10"); return soFormulas(a) && batem(a, function (i, j) { return j ? PRECO[i] * 0.85 : PRECO[i] * (1 + AUM[i]); }); } },
  { e: 0, fim: 10, t: "VARIAÇÃO %: D5:D10 = (DEPOIS − ANTES) ÷ ANTES, em %. Depois aplique o formato CONTÁBIL em B5:C10.", keys: ["=(", "C5", "−", "B5", ")/", "B5", "Ctrl+1"],
    monta: function (H) { H.cab("B4:D4", ["ANTES", "DEPOIS", "VARIAÇÃO"]); H.r("B5:C10").values = ANTES.map(function (a, i) { return [a, DEPOIS[i]]; }); H.grade("B5:D10"); vivaN(H, "D5:D10", "(C5-B5)/B5"); },
    confere: async function (H, ctx) { var r = await lerNF(H, ctx, "D5:D10"), b = await lerNF(H, ctx, "B5:C10"); return soFormulas(r) && batem(r, function (i) { return (DEPOIS[i] - ANTES[i]) / ANTES[i]; }) && r.numberFormat.every(function (l) { return /%/.test(l[0]); }) && b.numberFormat.every(function (l) { return l.every(function (x) { return /\*/.test(x); }); }); } },
  // 2 · MÉDIA x MED
  { e: 1, fim: 10, t: "SALÁRIO TÍPICO: F5 = MÉDIA dos salários; F6 = MED (o dono puxa a média).", keys: ["=MED(", "C5:C10", ")"],
    monta: function (H) { H.cab("B4:C4", ["NOME", "SALÁRIO"]); H.r("B5:C10").values = SAL; H.r("E5:E6").values = [["MÉDIA"], ["MED (típico)"]]; H.alvo("F5:F6"); H.grade("B5:C10"); vivaN(H, "F5", "AVERAGE($C$5:$C$10)"); vivaN(H, "F6", "MEDIAN($C$5:$C$10)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "F5:F6"), v = SAL.map(function (x) { return x[1]; }); return soFormulas(r) && batem(r, function (i) { return i ? med(v) : soma(v) / 6; }) && temFn(r.formulas[1][0], "MEDIAN"); } },
  { e: 1, fim: 11, t: "VOLTAS DA CORRIDA (a 4ª teve pane): F5 = MÉDIA, F6 = volta típica (MED), F7 = tempo total (SOMA).", keys: ["=MÉDIA(", "·", "=MED(", "·", "=SOMA("],
    monta: function (H) { H.cab("B4:C4", ["VOLTA", "SEGUNDOS"]); H.r("B5:C11").values = VOLTAS.map(function (x, i) { return ["volta " + (i + 1), x]; }); H.r("E5:E7").values = [["MÉDIA"], ["MED"], ["TOTAL"]]; H.alvo("F5:F7"); H.grade("B5:C11"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "F5:F7"); return soFormulas(r) && batem(r, function (i) { return [soma(VOLTAS) / 7, med(VOLTAS), soma(VOLTAS)][i]; }); } },
  { e: 1, fim: 10, t: "BANCA DE 5 JUÍZES: H5:H10 = MÉDIA de cada candidato e I5:I10 = MED (um juiz às vezes dá nota absurda).", keys: ["=MÉDIA(", "C5:G5", ")", "·", "=MED("],
    monta: function (H) { H.cab("B4:I4", ["CANDIDATO", "J1", "J2", "J3", "J4", "J5", "MÉDIA", "MED"]); H.r("B5:G10").values = BANCA.map(function (l, i) { return ["Cand. " + (i + 1)].concat(l); }); H.grade("B5:I10"); vivaN(H, "H5:H10", "AVERAGE(C5:G5)"); vivaN(H, "I5:I10", "MEDIAN(C5:G5)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "H5:I10"); return soFormulas(r) && batem(r, function (i, j) { return j ? med(BANCA[i]) : soma(BANCA[i]) / 5; }); } },
  // 3 · MÍNIMO, MÁXIMO, MAIOR, MENOR
  { e: 2, fim: 12, t: "PÓDIO: F5 = 1º (MÁXIMO), F6 = 2º (MAIOR k=2), F7 = 3º (MAIOR k=3), F8 = último (MÍNIMO). Repare no empate!", keys: ["=MAIOR(", "C5:C12", ";", "2", ")"],
    monta: function (H) { H.cab("B4:C4", ["EQUIPE", "PONTOS"]); H.r("B5:C12").values = PTS8; H.r("E5:E8").values = [["1º"], ["2º"], ["3º"], ["último"]]; H.alvo("F5:F8"); H.grade("B5:C12"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "F5:F8"); return soFormulas(r) && batem(r, function (i) { return [95, 95, 90, 58][i]; }); } },
  { e: 2, fim: 14, t: "OS MAIS BARATOS: F5 = o menor preço (MÍNIMO), F6 = o 2º menor (MENOR k=2), F7 = o 3º menor.", keys: ["=MENOR(", "C5:C14", ";", "2", ")"],
    monta: function (H) { H.cab("B4:C4", ["PEÇA", "PREÇO"]); H.r("B5:C14").values = BARATO; H.r("E5:E7").values = [["1º"], ["2º"], ["3º"]]; H.alvo("F5:F7"); H.grade("B5:C14"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "F5:F7"), s = BARATO.map(function (x) { return x[1]; }).sort(function (a, b) { return a - b; }); return soFormulas(r) && batem(r, function (i) { return s[i]; }); } },
  { e: 2, fim: 10, t: "TEMPERATURAS: por mês, G = máxima das 4 semanas, H = mínima, I = amplitude (máxima − mínima).", keys: ["=MÁXIMO(", "·", "=MÍNIMO(", "·", "=G5−H5"],
    monta: function (H) { H.cab("B4:I4", ["MÊS", "SEM 1", "SEM 2", "SEM 3", "SEM 4", "MÁX", "MÍN", "AMPLITUDE"]); H.r("B5:F10").values = TEMPS.map(function (l, i) { return [["JAN", "MAR", "MAI", "JUL", "AGO", "OUT"][i]].concat(l); }); H.grade("B5:I10"); vivaN(H, "G5:G10", "MAX(C5:F5)"); vivaN(H, "H5:H10", "MIN(C5:F5)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "G5:I10"); return soFormulas(r) && batem(r, function (i, j) { var mx = Math.max.apply(null, TEMPS[i]), mn = Math.min.apply(null, TEMPS[i]); return [mx, mn, mx - mn][j]; }); } },
  // 4 · CONTAGENS
  { e: 3, fim: 16, t: "CHAMADA: F5 = quantos têm nota (CONT.NÚM), F6 = quantos foram lançados (CONT.VALORES), F7 = quantos faltam lançar (CONTAR.VAZIO).", keys: ["=CONT.NÚM(", "·", "=CONT.VALORES(", "·", "=CONTAR.VAZIO("],
    monta: function (H) { H.cab("B4:C4", ["ALUNO", "NOTA"]); H.r("B5:C16").values = CHAM.map(function (x, i) { return ["Aluno " + (i + 1), x]; }); H.r("E5:E7").values = [["com nota"], ["lançados"], ["falta lançar"]]; H.alvo("F5:F7"); H.grade("B5:C16"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "F5:F7"); var n = nums(CHAM).length, b = CHAM.filter(function (x) { return x === ""; }).length; return soFormulas(r) && batem(r, function (i) { return [n, CHAM.length - b, b][i]; }); } },
  { e: 3, fim: 14, t: "ZERO NÃO É VAZIO: F5 = itens contados (o 0 conta!), F6 = itens não contados (vazios), F7 = MÉDIA do estoque contado.", keys: ["=CONT.NÚM(", "·", "=CONTAR.VAZIO(", "·", "=MÉDIA("],
    monta: function (H) { H.cab("B4:C4", ["ITEM", "ESTOQUE"]); H.r("B5:C14").values = ESTOQ.map(function (x, i) { return ["Item " + (i + 1), x]; }); H.r("E5:E7").values = [["contados"], ["não contados"], ["média"]]; H.alvo("F5:F7"); H.grade("B5:C14"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "F5:F7"), n = nums(ESTOQ); return soFormulas(r) && batem(r, function (i) { return [n.length, 3, soma(n) / n.length][i]; }); } },
  { e: 3, fim: 9, t: "SEMANA DAS LOJAS: J5:J9 = dias com venda registrada (números) e K5:K9 = dias sem registro (vazios) de cada loja.", keys: ["=CONT.NÚM(", "C5:I5", ")", "·", "=CONTAR.VAZIO("],
    monta: function (H) { H.cab("B4:K4", ["LOJA", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM", "COM VENDA", "SEM REGISTRO"]); H.r("B5:I9").values = LOJAS7.map(function (l, i) { return ["Loja " + (i + 1)].concat(l); }); H.grade("B5:K9"); vivaN(H, "J5:J9", "COUNT(C5:I5)"); vivaN(H, "K5:K9", "COUNTBLANK(C5:I5)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "J5:K9"); return soFormulas(r) && batem(r, function (i, j) { var n = nums(LOJAS7[i]).length; return j ? 7 - n : n; }); } },
  // 5 · ARREDONDAR
  { e: 4, fim: 11, t: "ARRED DE VERDADE: D5:D10 = preço com 2 casas (ARRED). D11 = SOMA dos arredondados.", keys: ["=ARRED(", "C5", ";", "2", ")"],
    monta: function (H) { H.cab("B4:D4", ["ITEM", "PREÇO", "ARREDONDADO"]); H.r("B5:C10").values = PR3.map(function (p, i) { return ["Item " + (i + 1), p]; }); H.r("B11").values = [["SOMA"]]; H.grade("B5:D11"); vivaN(H, "D5:D10", "ROUND(C5,2)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D11"), a = PR3.map(function (p) { return rnd(p, 2); }); return soFormulas(r) && batem(r, function (i) { return i < 6 ? a[i] : rnd(soma(a), 2); }) && r.formulas.slice(0, 6).every(function (l) { return temFn(l[0], "ROUND"); }); } },
  { e: 4, fim: 10, t: "ÔNIBUS E CAIXAS: D5:D10 = ônibus de 40 lugares para os alunos (ninguém fica); E5:E10 = caixas COMPLETAS de 12.", keys: ["=ARREDONDAR.PARA.CIMA(", "C5/40", ";0)", "·", "=ARREDONDAR.PARA.BAIXO("],
    monta: function (H) { H.cab("B4:E4", ["TURMA", "ALUNOS", "ÔNIBUS", "CAIXAS DE 12"]); H.r("B5:C10").values = ALUN.map(function (a, i) { return ["Turma " + (i + 1), a]; }); H.grade("B5:E10"); vivaN(H, "D5:D10", "ROUNDUP(C5/40,0)"); vivaN(H, "E5:E10", "ROUNDDOWN(C5/12,0)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:E10"); return soFormulas(r) && batem(r, function (i, j) { return j ? Math.floor(ALUN[i] / 12) : Math.ceil(ALUN[i] / 40); }); } },
  { e: 4, fim: 10, t: "INT x PARA.BAIXO: D5:D10 = INT do número; E5:E10 = ARREDONDAR.PARA.BAIXO(número;0). Compare os negativos.", keys: ["=INT(", "·", "=ARREDONDAR.PARA.BAIXO("],
    monta: function (H) { H.cab("B4:E4", ["", "NÚMERO", "INT", "PARA.BAIXO"]); H.r("C5:C10").values = col(NEG); H.grade("C5:E10"); vivaN(H, "D5:D10", "INT(C5)"); vivaN(H, "E5:E10", "ROUNDDOWN(C5,0)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:E10"); return soFormulas(r) && batem(r, function (i, j) { return j ? (NEG[i] < 0 ? Math.ceil(NEG[i]) : Math.floor(NEG[i])) : Math.floor(NEG[i]); }); } },
  // 6 · ABS E ORDEM.EQ
  { e: 5, fim: 10, t: "ERRO DA PREVISÃO: E5:E10 = distância entre PREVISTO e REAL, sem sinal (ABS).", keys: ["=ABS(", "C5", "−", "D5", ")"],
    monta: function (H) { H.cab("B4:E4", ["MÊS", "PREVISTO", "REAL", "ERRO"]); H.r("B5:D10").values = PREV.map(function (p, i) { return ["mês " + (i + 1), p[0], p[1]]; }); H.grade("B5:E10"); vivaN(H, "E5:E10", "ABS(C5-D5)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "E5:E10"); return soFormulas(r) && batem(r, function (i) { return Math.abs(PREV[i][0] - PREV[i][1]); }); } },
  { e: 5, fim: 12, t: "RANKING: D5:D12 = posição de cada um (mais pontos = 1º). Empate divide a posição.", keys: ["=ORDEM.EQ(", "C5", ";", "C5:C12", "F4", ";0)"],
    monta: function (H) { H.cab("B4:D4", ["JOGADOR", "PONTOS", "POSIÇÃO"]); H.r("B5:C12").values = PTSR.map(function (p, i) { return ["J" + (i + 1), p]; }); H.grade("B5:D12"); vivaN(H, "D5:D12", "RANK.EQ(C5,$C$5:$C$12,0)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D12"); return soFormulas(r) && batem(r, function (i) { return rank(PTSR, PTSR[i]); }); } },
  { e: 5, fim: 12, t: "MENOR TEMPO GANHA: D5:D12 = posição de cada corredor (o MENOR tempo é o 1º).", keys: ["=ORDEM.EQ(", "…", ";1)"],
    monta: function (H) { H.cab("B4:D4", ["CORREDOR", "TEMPO (s)", "POSIÇÃO"]); H.r("B5:C12").values = TEMPOR.map(function (p, i) { return ["C" + (i + 1), p]; }); H.grade("B5:D12"); vivaN(H, "D5:D12", "RANK.EQ(C5,$C$5:$C$12,1)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D12"); return soFormulas(r) && batem(r, function (i) { return rank(TEMPOR, TEMPOR[i], true); }); } },
  // 7 · MOD E INT
  { e: 6, fim: 10, t: "HORAS E MINUTOS: D5:D10 = horas inteiras (INT ÷ 60); E5:E10 = minutos que sobram (MOD 60).", keys: ["=INT(", "C5/60", ")", "·", "=MOD(", "C5", ";60)"],
    monta: function (H) { H.cab("B4:E4", ["TAREFA", "MINUTOS", "HORAS", "MIN"]); H.r("B5:C10").values = MINS.map(function (m, i) { return ["tarefa " + (i + 1), m]; }); H.grade("B5:E10"); vivaN(H, "D5:D10", "INT(C5/60)"); vivaN(H, "E5:E10", "MOD(C5,60)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:E10"); return soFormulas(r) && batem(r, function (i, j) { return j ? MINS[i] % 60 : Math.floor(MINS[i] / 60); }); } },
  { e: 6, fim: 14, t: "RODÍZIO DE 3 TURNOS: C5:C14 = turno do dia (1, 2, 3, 1, 2, 3…), a partir do DIA em B.", keys: ["=MOD(", "B5−1", ";3)", "+1"],
    monta: function (H) { H.cab("B4:C4", ["DIA", "TURNO"]); H.r("B5:B14").values = col(serie(10, function (i) { return i + 1; })); H.grade("B5:C14"); vivaN(H, "C5:C14", "MOD(B5-1,3)+1"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "C5:C14"); return soFormulas(r) && batem(r, function (i) { return i % 3 + 1; }); } },
  { e: 6, fim: 10, t: "PACOTES DE 6: D5:D10 = pacotes completos; E5:E10 = unidades que sobram.", keys: ["?"],
    monta: function (H) { H.cab("B4:E4", ["PEDIDO", "UNIDADES", "PACOTES", "SOBRA"]); H.r("B5:C10").values = UNID.map(function (u, i) { return ["pedido " + (i + 1), u]; }); H.grade("B5:E10"); vivaN(H, "D5:D10", "INT(C5/6)"); vivaN(H, "E5:E10", "MOD(C5,6)"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:E10"); return soFormulas(r) && batem(r, function (i, j) { return j ? UNID[i] % 6 : Math.floor(UNID[i] / 6); }); } },
  // 8 · SEQUÊNCIA, ALEATÓRIOENTRE E MISTURA
  { e: 7, fim: 14, t: "DERRAMAR: em C5, =SEQUÊNCIA(10) (1 a 10 até C14). Em E5, a tabuada do 7 até 70: =SEQUÊNCIA(10;1;7;7).", keys: ["=SEQUÊNCIA(", "10", ")", "·", "=SEQUÊNCIA(", "10;1;7;7", ")"],
    monta: function (H) { H.cab("B4:E4", ["", "1 A 10", "", "TABUADA DO 7"]); H.alvo("C5"); H.alvo("E5"); },
    confere: async function (H, ctx) { var a = await lerF(H, ctx, "C5:C14"), b = await lerF(H, ctx, "E5:E14"); return temFn(a.formulas[0][0], "SEQUENCE") && temFn(b.formulas[0][0], "SEQUENCE") && batem(a, function (i) { return i + 1; }) && batem(b, function (i) { return 7 * (i + 1); }); } },
  { e: 7, fim: 10, t: "SEIS DADOS: C5:C10 = um dado de 1 a 6 em cada linha (ALEATÓRIOENTRE). E5 = SOMA dos dados; E6 = quantos dados (CONT.NÚM). F9 sorteia de novo.", keys: ["=ALEATÓRIOENTRE(", "1;6", ")", "F9"],
    monta: function (H) { H.cab("B4:C4", ["DADO", "VALOR"]); H.r("B5:B10").values = col(serie(6, function (i) { return "dado " + (i + 1); })); H.r("D5:D6").values = [["SOMA"], ["QUANTOS"]]; H.alvo("E5:E6"); H.grade("B5:C10"); },
    confere: async function (H, ctx) { // os dados e a SOMA na MESMA leitura: ALEATÓRIOENTRE sorteia de novo a cada cálculo, e duas leituras podiam pegar sorteios diferentes
      var a = H.r("C5:C10").load("formulas,values,text"), b = H.r("E5:E6").load("formulas,values,text"); await ctx.sync(); var v = a.values.map(function (l) { return l[0]; });
      return comFn(a, "RANDBETWEEN") && v.every(function (x) { return typeof x === "number" && x >= 1 && x <= 6; }) && soFormulas(b) && batem(b, function (i) { return i ? 6 : soma(v); }); } },
  { e: 7, fim: 10, t: "BOLETIM: G5:G10 = MÉDIA das provas (prova não feita fica vazia e não conta); H5:H10 = ARRED da média com 1 casa; I5:I10 = posição na turma pela nota arredondada.", keys: ["?"],
    monta: function (H) { H.cab("B4:I4", ["ALUNO", "P1", "P2", "P3", "P4", "MÉDIA", "NOTA", "POSIÇÃO"]); H.r("B5:F10").values = PROVAS.map(function (l, i) { return [NOMES6[i]].concat(l); }); H.grade("B5:I10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "G5:I10"), m = PROVAS.map(function (l) { var n = nums(l); return soma(n) / n.length; }), a = m.map(function (x) { return rnd(x, 1); });
      return soFormulas(r) && batem(r, function (i, j) { return [m[i], a[i], rank(a, a[i])][j]; }); } }
];

if (PALCO.teste) PALCO.teste.pista7 = { OBST: OBST, dTxt: dTxt, desloca: desloca };

function semDica(O) { return O.keys.every(function (t) { return t === "?"; }); } // obstáculo sem teclas para mostrar: nada de dica que custa estrela
var NIVEIS = [["COM DICA", 0], ["MEIA DICA", 1], ["SEM DICA", 2]];
var INICIO = 5; // primeira linha de bloco (linhas 1 a 3 = placar congelado)

return function pista(c) {
  var CH = "palco_pista7_" + PALCO.S.usuario;
  var k = 0, est = 0, tempos = [], t0 = 0, dicaUsada = false, feito = false, prox = INICIO, off = 0, base = 0, criada = false;
  // estr[i] = estrelas do obstáculo i (fica a melhor) · bases[i] = linha do bloco i na aba · pul[i] = pulado · alc = o mais longe que o aluno chegou
  var estr = [], bases = [], pul = [], alc = 0, fimVisto = false;
  function somaEst() { est = estr.reduce(function (s, x) { return s + (x || 0); }, 0); }
  function salva() { try { localStorage.setItem(CH, JSON.stringify({ k: k, est: est, tempos: tempos, prox: prox, estr: estr, bases: bases, pul: pul, alc: alc, fimVisto: fimVisto })); } catch (e) {} }
  function apaga() { try { localStorage.removeItem(CH); } catch (e) {} }
  function total() { return tempos.reduce(function (s, x) { return s + (x || 0); }, 0); }
  function placarTxt() { return "⭐ " + est + " / 72     🥷 " + tempos.filter(function (x) { return x != null; }).length + " / 24 obstáculos     ⏱ " + fmt(total() * 1000); }

  function trilhaHTML() {
    return '<div class="trilha" id="trilha">' + OBST.map(function (x, i) {
      var cls = estr[i] != null ? "feito" : i === k ? "atual" : "", st = "height:14px;" + (i % 3 === 2 && i < 23 ? "margin-right:6px;" : "");
      if (pul[i] && estr[i] == null && i !== k) st += "background:#7F7F7F;";
      if (i <= alc && i !== k) st += "cursor:pointer;";
      var dica = (i + 1) + "/24 · " + ESTACOES[OBST[i].e] + (estr[i] != null ? " · " + "⭐".repeat(estr[i]) + " (clique para refazer)" : pul[i] ? " · pulado (clique para fazer)" : i === k ? " · agora" : i <= alc ? " · clique para voltar" : "");
      return '<i data-i="' + i + '" class="' + cls + '" title="' + esc(dica) + '" style="' + st + '"></i>';
    }).join("") + "</div>";
  }
  function ligaTrilha() {
    var t = document.getElementById("trilha"); if (!t) return;
    t.querySelectorAll("i").forEach(function (el) {
      var i = +el.dataset.i; if (i > alc || i === k) return;
      el.onclick = function () { if (!feito && estr[k] == null && k === alc) salva(); k = i; salva(); tela(); };
    });
  }

  function tela() {
    PALCO.paraTudo(); if (k > alc) alc = k;
    var O = OBST[k], niv = NIVEIS[k % 3];
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">⭐ ' + est + " de 72 · total " + fmt(total() * 1000) + '</div><div class="relogio" id="rel">00:00.0</div></div>' +
      trilhaHTML() +
      '<div class="caixa obst entra" style="border-left:6px solid ' + COR[O.e] + '"><div class="etiq">' + EMO[O.e] + " Estação " + (O.e + 1) + " · " + ESTACOES[O.e] + " · " + (k + 1) + "/24 · " + niv[0] + "</div>" +
      '<div class="tarefa" id="tar">' + esc(O.t) + '</div><div class="teclas" id="tec"></div>' +
      '<div class="dica" id="dq">Montando o bloco ' + (k + 1) + " na aba PISTA NINJA...</div>" +
      '<div class="estrelas" id="est"></div></div>' +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button>' + (niv[1] && !semDica(O) ? '<button class="sec" id="btDica">💡 DICA (−1 ⭐)</button>' : "") + '<button class="sec" id="btPula">PULAR ▶</button></div>' +
      '<div class="msg" id="m" style="display:none"></div>';
    PALCO.ligaSair();
    PALCO.teclas(document.getElementById("tec"), O.keys, niv[1]); ligaTrilha();
    document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btPula").onclick = function () { if (estr[k] == null) { tempos[k] = null; pul[k] = 1; } marca(estr[k] != null, 0, estr[k] || 0, true).then(proximo); };
    var bd = document.getElementById("btDica");
    if (bd) bd.onclick = function () { dicaUsada = true; bd.disabled = true; PALCO.teclas(document.getElementById("tec"), O.keys, 0); };
    dicaUsada = false; feito = false;
    prepara(O);
  }

  async function prepara(O) {
    try {
      if (!criada) { await PALCO.aba("PISTA NINJA E07"); criada = true; prox = INICIO; await cabecalho(); }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("PISTA NINJA E07"); await ctx.sync();
        if (v.isNullObject) { ctx.workbook.worksheets.add("PISTA NINJA E07"); await ctx.sync(); prox = INICIO; await cabecalho(); } else { v.activate(); await ctx.sync(); } });
      var reusa = bases[k] != null && estr[k] == null; // volta a um bloco pulado: os dados (e os das abas de apoio) já estão lá
      if (reusa) {
        await Excel.run(async function (ctx) {
          var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E07");
          ws.activate();
          base = bases[k]; off = base - 1;
          var ban = ws.getRange("B" + base + ":I" + base); ban.format.fill.color = COR[O.e];
          ws.getRange("I" + base).values = [["⏳ valendo"]];
          ws.getRange("B" + (base + 4)).select();
          await ctx.sync();
        });
      } else {
      if (O.lado) await O.lado(prox - 1);
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E07");
        ws.activate();
        base = prox; off = base - 1; bases[k] = base; // banner na linha base, tarefa base+1, vazio base+2, cabeçalho base+3 (= linha 4 do obstáculo)
        var niv = NIVEIS[k % 3];
        var ban = ws.getRange("B" + base + ":I" + base);
        ban.values = [[EMO[O.e] + "  ESTAÇÃO " + (O.e + 1) + " · " + ESTACOES[O.e] + "  ·  obstáculo " + (k + 1) + "/24  ·  " + niv[0], "", "", "", "", "", "", "⏳ valendo"]];
        ban.format.fill.color = COR[O.e]; ban.format.font.color = "#FFFFFF"; ban.format.font.bold = true; ban.format.font.size = 12; ban.format.rowHeight = 26;
        ban.format.verticalAlignment = "Center"; ws.getRange("I" + base).format.horizontalAlignment = "Right";
        var tar = ws.getRange("B" + (base + 1)); tar.values = [["🎯 " + dTxt(O.t, off)]];
        tar.format.font.bold = true; tar.format.font.color = COR[O.e]; tar.format.font.size = 11;
        ws.getRange("B" + (base + 1) + ":I" + (base + 1)).format.fill.color = TINTA[O.e];
        O.monta(kit(ws, off, O.e, k));
        prox = O.fim + off + 3;
        ws.getRange("B" + (base + 4)).select();
        await ctx.sync();
      });
      }
      document.getElementById("tar").textContent = dTxt(O.t, off);
      salva();
      document.getElementById("dq").textContent = (reusa ? "De volta ao bloco " : "Bloco ") + (k + 1) + (reusa ? " na" : " montado na") + " aba PISTA NINJA (linha " + base + "). As cores reagem ao que você faz: verde = certo, vermelho = falta." +
        (estr[k] != null ? " Você já fez este: vale a melhor nota." : "");
    } catch (e) { var m = document.getElementById("m"); if (m) { m.style.display = ""; m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; } return; }
    t0 = performance.now();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100);
    PALCO.vigia(async function () {
      if (feito) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E07");
        if (await O.confere(kit(ws, off, O.e, k), ctx)) await vence();
      });
    }, 700);
  }

  async function cabecalho() {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E07");
      ws.showGridlines = false;
      ws.getRange("A:A").format.columnWidth = 14; ws.getRange("B:I").format.columnWidth = 92;
      var t = ws.getRange("B1:I3"); t.format.fill.color = "#001838";
      ws.getRange("B1").values = [["🥷 PISTA NINJA · ENCONTRO 07"]]; ws.getRange("B1").format.font.size = 18; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#D9A441";
      ws.getRange("1:1").format.rowHeight = 30;
      ws.getRange("B2").values = [["👤 " + PALCO.S.usuario]]; ws.getRange("B2").format.font.color = "#F3E9D2";
      ws.getRange("E2").values = [[placarTxt()]]; ws.getRange("E2").format.font.color = "#D9A441"; ws.getRange("E2").format.font.bold = true; ws.getRange("E2").format.font.size = 12;
      ws.getRange("B3").values = [["8 estações · 24 obstáculos · cada bloco fica guardado aqui embaixo como o seu caderno de funções"]];
      ws.getRange("B3").format.font.color = "#9FB3C8"; ws.getRange("B3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      await ctx.sync();
    });
  }

  async function marca(venceu, s, e, mantem) {
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E07");
        var ban = ws.getRange("B" + base + ":I" + base);
        ban.format.fill.color = venceu ? "#2E9E5B" : "#7F7F7F";
        ws.getRange("I" + base).values = [[venceu ? "✔ " + (mantem ? "" : fmt(s * 1000) + "  ") + "⭐".repeat(e) : "⏭ pulado"]];
        ws.getRange("E2").values = [[placarTxt()]];
        await ctx.sync();
      });
    } catch (er) {}
  }

  async function vence() {
    if (feito) return; feito = true;
    var s = (performance.now() - t0) / 1000;
    var e = s < 30 ? 3 : s < 60 ? 2 : 1;
    if (dicaUsada) e = Math.max(1, e - 1);
    estr[k] = Math.max(estr[k] || 0, e); pul[k] = 0; somaEst();
    tempos[k] = tempos[k] != null ? Math.min(tempos[k], Math.round(s * 10) / 10) : Math.round(s * 10) / 10;
    PALCO.som("ok");
    PALCO.celebra(document.getElementById("est"), "⭐".repeat(e) + " " + fmt(s * 1000), 1000);
    await marca(true, s, e);
    setTimeout(proximo, 1200);
  }
  function proximo() {
    if (k < alc || fimVisto) { if (fimVisto) { salva(); fim(); return; } k = alc; } else { k++; alc = Math.max(alc, k); }
    salva(); if (k < OBST.length) tela(); else fim();
  }

  async function fim() {
    alc = OBST.length - 1; k = OBST.length; fimVisto = true;
    PALCO.paraTudo(); PALCO.som("fim"); apaga();
    var porEst = ESTACOES.map(function (n, i) { return [n, [0, 1, 2].reduce(function (s, j) { return s + (tempos[i * 3 + j] || 0); }, 0)]; });
    var lenta = porEst.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    var vencidos = tempos.filter(function (x) { return x != null; }).length;
    try { // fecha a aba com um quadro de resultado por estação
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E07"), b = prox;
        var t = ws.getRange("B" + b + ":I" + b); t.values = [["🏁 RESULTADO DA PISTA", "", "", "", "", "", "", fmt(total() * 1000)]];
        t.format.fill.color = "#001838"; t.format.font.color = "#D9A441"; t.format.font.bold = true; t.format.font.size = 13; t.format.rowHeight = 26;
        var q = ws.getRange("B" + (b + 1) + ":C" + (b + 8));
        q.values = porEst.map(function (p) { return [p[0], Math.round(p[1] * 10) / 10]; });
        ws.getRange("D" + (b + 1) + ":D" + (b + 8)).values = porEst.map(function (p, i) { return [EMO[i]]; });
        var cf = ws.getRange("C" + (b + 1) + ":C" + (b + 8)).conditionalFormats.add(Excel.ConditionalFormatType.dataBar);
        cf.dataBar.positiveFormat.fillColor = "#A0442F"; cf.dataBar.positiveFormat.gradientFill = true;
        ws.getRange("C" + (b + 1) + ":C" + (b + 8)).numberFormat = Array(8).fill(['0.0" s"']);
        ws.getRange("B" + (b + 1) + ":C" + (b + 8)).format.font.bold = true;
        ws.getRange("B" + b).select();
        await ctx.sync();
      });
    } catch (er) {}
    R.innerHTML = PALCO.topo("PISTA <span>CONCLUÍDA</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + fmt(total() * 1000) + '</b><small>TEMPO TOTAL</small></div><div><b>' +
      est + "/72</b><small>ESTRELAS</small></div><div><b>" + vencidos + '/24</b><small>OBSTÁCULOS</small></div></div>' +
      '<div class="etiq" style="margin-top:14px">Tempo por estação</div>' +
      porEst.map(function (p, i) { return '<div style="font-size:12px;margin-top:6px">' + EMO[i] + " " + esc(p[0]) + " · " + fmt(p[1] * 1000) + '</div><div class="barra" style="margin:3px 0"><i style="width:' +
        Math.round(p[1] / Math.max(1, lenta[1]) * 100) + '%"></i></div>'; }).join("") +
      '<div class="msg">Sua estação mais lenta: <b>' + esc(lenta[0]) + "</b>. É ela que você treina primeiro.</div>" +
      '<div class="caixa" style="border-left:6px solid #B9770E;margin-top:10px"><div class="etiq">🕰️ A seguir: Desafio O RELÓGIO DA ESTAÇÃO</div><div class="dica">7 fases · monte as peças do relógio centenário da Vila Neblina (palhetas, carrilhão, catraca, calendário, telégrafo, carrossel) e gire o tempo até a meia-noite da festa. Cada peça é uma função: escolha a certa pelo dado.</div></div>' +
      (vencidos < 24 ? '<div class="dica" style="margin-top:8px">Faltou algum? Clique num tracinho cinza da trilha abaixo para voltar, fazer e ganhar as estrelas.</div>' : "") + trilhaHTML() +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; ligaTrilha();
    var ok = await PALCO.registra(c, "pista", { concluida: true, estrelas: est, tempo_s: Math.round(total()), detalhes: { tempos: tempos, lenta: lenta[0] } });
    document.getElementById("m").textContent = ok ? "Gravado! Próxima parada: o Desafio O RELÓGIO DA ESTAÇÃO. A torre está parada há décadas e cada peça é uma fórmula: só a peça certa acompanha o tempo em qualquer instante." : "Guardado para enviar depois.";
  }

  var ck = null; try { ck = JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) {}
  if (ck && (ck.alc || ck.k) > 0 && ck.k < OBST.length) {
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="caixa entra"><div class="etiq">Você parou no obstáculo ' + (ck.k + 1) + " de 24</div>" +
      '<div class="tarefa" style="font-size:16px">⭐ ' + ck.est + ' estrelas até aqui. Continuar de onde parou?</div>' +
      '<div class="dica" style="margin-top:8px">Continuar mantém a aba PISTA NINJA com os blocos já feitos. Recomeçar apaga a aba.</div>' +
      '<div class="linha"><button id="btCont">CONTINUAR ▶</button><button class="sec" id="btZero">RECOMEÇAR</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btCont").onclick = function () {
      k = ck.k; tempos = ck.tempos || []; prox = ck.prox || INICIO; criada = true;
      estr = ck.estr || []; bases = ck.bases || []; pul = ck.pul || []; alc = ck.alc != null ? ck.alc : ck.k;
      fimVisto = !!ck.fimVisto;
      if (!ck.estr) tempos.forEach(function (t, i) { if (t != null) estr[i] = t < 30 ? 3 : t < 60 ? 2 : 1; });
      somaEst();
      tela(); };
    document.getElementById("btZero").onclick = function () { apaga(); tela(); };
  } else {
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="caixa entra"><div class="etiq">8 estações · 24 obstáculos</div>' +
      '<div class="tarefa" style="font-size:16px">Cada comando aparece 3 vezes: COM DICA, MEIA DICA e SEM DICA.</div>' +
      '<ol class="passos"><li>Cada obstáculo vira um bloco colorido na aba PISTA NINJA, um embaixo do outro: no fim, ela é o seu caderno de treino.</li>' +
      '<li>Só vale FÓRMULA (com a função certa): valor digitado não passa.</li>' +
      '<li>Menos de 30 s = ⭐⭐⭐ · menos de 60 s = ⭐⭐ · depois = ⭐. A 💡 dica custa 1 estrela.</li><li>No fim aparece a sua estação mais lenta.</li></ol>' +
      '<div class="linha"><button id="btGo">LARGAR! ▶</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btGo").onclick = tela;
  }
};
