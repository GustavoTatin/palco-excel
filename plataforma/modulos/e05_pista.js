// PALCO EXCEL · Encontro 05 · PISTA NINJA DE FÓRMULAS (mesmo motor das E03 e E04)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA (a dica custa 1 estrela).
// Cada obstáculo vira um bloco colorido na aba PISTA NINJA E05, um embaixo do outro. O PALCO confere se a célula é FÓRMULA
// (valor digitado não vale) e se o resultado bate; a formatação condicional pinta verde/vermelho enquanto o aluno faz.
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
function dTxt(t, off) {
  return String(t).replace(/\b([B-H])(\d+)\b/g, function (m, c, l, pos, s) {
    if (c === "F" && (l === "2" || l === "4") && s.charAt(pos - 1) !== ":" && !/^:\$?[A-Z]/.test(s.slice(pos + m.length))) return m;
    return c + (+l + off);
  });
}

// ---------------------------------------------------------------- visual
var COR = ["#1F3A5F", "#0B6E6E", "#A0442F", "#5B2C83", "#7A1F2B", "#4F6228", "#B5651D", "#2B2B2B"];
var TINTA = ["#E8EEF6", "#E1F1F1", "#F7E9E5", "#EEE7F4", "#F4E4E7", "#EEF2E3", "#F8EDE2", "#ECECEC"];
var EMO = ["✏️", "✖️", "🔺", "🔗", "🧮", "⬇️", "Σ", "🚨"];
var OK = ["#C6EFCE", "#006100"], RUIM = ["#FFC7CE", "#9C0006"], PEND = ["#FFEB9C", "#9C5700"];
var ESTACOES = ["IGUAL, MAIS E MENOS", "VEZES E DIVIDIR", "POTÊNCIA ^", "JUNTAR &", "PARÊNTESES", "A FÓRMULA QUE DESCE", "AUTOSSOMA Alt+=", "ERROS E RAIO-X"];

// ferramentas de desenho de um bloco (endereços escritos como se o cabeçalho estivesse na linha 4)
function kit(ws, off, e, k) {
  var H = {
    ws: ws,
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
var ITENS = ["Rolamento 6204", "Retentor 35x52", "Correia A-42", "Graxa de lítio", "Filtro de óleo", "Mangueira 1/2\"", "Luva nitrílica", "Parafuso M8"];
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }

// ---------------------------------------------------------------- os 24 obstáculos de fórmulas (cabeçalho na linha 4)
var D1 = [[1200, 350], [980, 1020], [2500, 740], [430, 90], [1500, 1500], [760, 1210]];
var D2 = [[12, 8, 5], [30, 0, 14], [7, 7, 7], [100, 250, 3], [45, 15, 60], [9, 21, 33]];
var D3 = [[50, 20, 35], [120, 60, 90], [8, 30, 12], [300, 0, 175], [64, 16, 70], [25, 40, 10]];
var D4 = [[12, 4.5], [3, 120], [40, 0.25], [7, 18.9], [150, 1.2], [2, 999.9]];
var D5 = [[18.9, 0.5], [42, 2], [7.5, 0.25], [120, 8], [33.6, 1.2], [9.99, 0.3]];
var D6 = [[240, 4], [1350, 6], [88, 8], [415.5, 3], [72, 9], [1000, 16]];
var LADOS = [4, 12, 2.5, 30, 0.8, 7];
var CAP = [[1000, 0.01, 12], [5000, 0.02, 6], [250, 0.05, 10], [12000, 0.008, 24], [800, 0.015, 3], [3000, 0.1, 2]];
var PESSOAS = [["Ana", "Lima"], ["Bruno", "Sá"], ["Caio", "Nunes"], ["Duda", "Prado"], ["Edu", "Rocha"], ["Gabi", "Leal"]];
var UF = [["SP", 104], ["RJ", 77], ["MG", 3010], ["BA", 5], ["PR", 412], ["RS", 960]];
var UN = [[12, "kg"], [3, "caixas"], [250, "g"], [40, "peças"], [2, "litros"], [6, "rolos"]];
var NOTAS = [[6, 8, 10], [7, 7, 4], [9, 5, 10], [3, 8, 7], [10, 10, 7], [5, 6, 4]];
var GRAUS = [0, 100, 37, -10, 25, 180];
var DESC = [[200, 0.1], [89.9, 0.25], [1500, 0.05], [45, 0.5], [320, 0.15], [12.5, 0.2]];
var L40 = serie(40, function (i) { return [(i * 7) % 13 + 1, (i * 5) % 9 + 2]; });
var MESES3 = [[10, 20, 30], [12, 8, 15], [30, 25, 40], [7, 9, 11], [50, 45, 60], [18, 22, 20]];
var OBST = [
  // 1 · = E + −
  { e: 0, fim: 10, t: "Calcule o SALDO em D5:D10 = ENTRADA − SAÍDA.", keys: ["=", "B5", "-", "C5", "Enter"],
    monta: function (H) { H.cab("B4:D4", ["ENTRADA", "SAÍDA", "SALDO"]); H.r("B5:C10").values = D1; H.grade("B5:D10"); vivaN(H, "D5:D10", "B5-C5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return D1[i][0] - D1[i][1]; }); } },
  { e: 0, fim: 10, t: "Some as três parcelas: TOTAL em E5:E10 = B + C + D.", keys: ["=", "B5", "+", "C5", "+", "D5"],
    monta: function (H) { H.cab("B4:E4", ["PARCELA 1", "PARCELA 2", "PARCELA 3", "TOTAL"]); H.r("B5:D10").values = D2; H.grade("B5:E10"); vivaN(H, "E5:E10", "B5+C5+D5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "E5:E10", function (i) { return D2[i][0] + D2[i][1] + D2[i][2]; }); } },
  { e: 0, fim: 10, t: "ESTOQUE FINAL em E5:E10 = INICIAL + COMPRAS − VENDAS.", keys: ["=", "B5", "+", "C5", "-", "D5"],
    monta: function (H) { H.cab("B4:E4", ["INICIAL", "COMPRAS", "VENDAS", "FINAL"]); H.r("B5:D10").values = D3; H.grade("B5:E10"); vivaN(H, "E5:E10", "B5+C5-D5"); H.barra("E5:E10"); },
    confere: function (H, ctx) { return confereF(H, ctx, "E5:E10", function (i) { return D3[i][0] + D3[i][1] - D3[i][2]; }); } },
  // 2 · * E /
  { e: 1, fim: 10, t: "TOTAL em D5:D10 = QTD × PREÇO.", keys: ["=", "B5", "*", "C5", "Enter"],
    monta: function (H) { H.cab("B4:D4", ["QTD", "PREÇO", "TOTAL"]); H.r("B5:C10").values = D4; H.grade("B5:D10"); vivaN(H, "D5:D10", "B5*C5"); H.barra("D5:D10"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return D4[i][0] * D4[i][1]; }); } },
  { e: 1, fim: 10, t: "PREÇO POR KG em D5:D10 = PREÇO ÷ PESO.", keys: ["=", "B5", "/", "C5", "Enter"],
    monta: function (H) { H.cab("B4:D4", ["PREÇO (R$)", "PESO (kg)", "R$ POR KG"]); H.r("B5:C10").values = D5; H.grade("B5:D10"); vivaN(H, "D5:D10", "B5/C5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return D5[i][0] / D5[i][1]; }); } },
  { e: 1, fim: 10, t: "RATEIO: em D5:D10, quanto cada um paga = CONTA ÷ PESSOAS.", keys: ["=", "B5", "/", "C5"],
    monta: function (H) { H.cab("B4:D4", ["CONTA (R$)", "PESSOAS", "CADA UM"]); H.r("B5:C10").values = D6; H.grade("B5:D10"); vivaN(H, "D5:D10", "B5/C5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return D6[i][0] / D6[i][1]; }); } },
  // 3 · POTÊNCIA ^
  { e: 2, fim: 10, t: "ÁREA do quadrado em C5:C10 = LADO ao quadrado (use ^).", keys: ["=", "B5", "^", "2"],
    monta: function (H) { H.cab("B4:C4", ["LADO (m)", "ÁREA (m²)"]); H.r("B5:B10").values = LADOS.map(function (x) { return [x]; }); H.grade("B5:C10"); vivaN(H, "C5:C10", "B5^2"); H.barra("C5:C10"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:C10", function (i) { return Math.pow(LADOS[i], 2); }, /\^/); } },
  { e: 2, fim: 10, t: "VOLUME do cubo em C5:C10 = ARESTA ao cubo.", keys: ["=", "B5", "^", "3"],
    monta: function (H) { H.cab("B4:C4", ["ARESTA (cm)", "VOLUME (cm³)"]); H.r("B5:B10").values = LADOS.map(function (x) { return [x]; }); H.grade("B5:C10"); vivaN(H, "C5:C10", "B5^3"); H.barra("C5:C10"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:C10", function (i) { return Math.pow(LADOS[i], 3); }, /\^/); } },
  { e: 2, fim: 10, t: "MONTANTE em E5:E10 = CAPITAL × (1 + TAXA) elevado aos MESES.", keys: ["=", "B5", "*", "(1+C5)", "^", "D5"],
    monta: function (H) { H.cab("B4:E4", ["CAPITAL", "TAXA AO MÊS", "MESES", "MONTANTE"]); H.r("B5:D10").values = CAP; H.r("C5:C10").numberFormat = CAP.map(function () { return ["0.0%"]; });
      H.r("B5:B10").numberFormat = CAP.map(function () { return ['"R$" #,##0.00']; }); H.r("E5:E10").numberFormat = CAP.map(function () { return ['"R$" #,##0.00']; }); H.grade("B5:E10"); vivaN(H, "E5:E10", "B5*(1+C5)^D5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "E5:E10", function (i) { return CAP[i][0] * Math.pow(1 + CAP[i][1], CAP[i][2]); }, /\^/); } },
  // 4 · JUNTAR &
  { e: 3, fim: 10, t: "NOME COMPLETO em D5:D10 = nome, um espaço e sobrenome.", keys: ["=", "B5", "&", "\" \"", "&", "C5"],
    monta: function (H) { H.cab("B4:D4", ["NOME", "SOBRENOME", "COMPLETO"]); H.r("B5:C10").values = PESSOAS; H.grade("B5:D10"); vivaT(H, "D5:D10", "B5&\" \"&C5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return PESSOAS[i][0] + " " + PESSOAS[i][1]; }, /&/); } },
  { e: 3, fim: 10, t: "CÓDIGO em D5:D10 = ESTADO, um hífen e o NÚMERO (ex.: SP-104).", keys: ["=", "B5", "&", "\"-\"", "&", "C5"],
    monta: function (H) { H.cab("B4:D4", ["ESTADO", "NÚMERO", "CÓDIGO"]); H.r("B5:C10").values = UF; H.grade("B5:D10"); vivaT(H, "D5:D10", "B5&\"-\"&C5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return UF[i][0] + "-" + UF[i][1]; }, /&/); } },
  { e: 3, fim: 10, t: "ETIQUETA em D5:D10 = QTD, um espaço e a UNIDADE (ex.: 12 kg).", keys: ["=", "B5", "&", "\" \"", "&", "C5"],
    monta: function (H) { H.cab("B4:D4", ["QTD", "UNIDADE", "ETIQUETA"]); H.r("B5:C10").values = UN; H.grade("B5:D10"); vivaT(H, "D5:D10", "B5&\" \"&C5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return UN[i][0] + " " + UN[i][1]; }, /&/); } },
  // 5 · PARÊNTESES
  { e: 4, fim: 10, t: "As MÉDIAS em E5:E10 estão erradas (falta parêntese). Conserte.", keys: ["F2", "(", "B5+C5+D5", ")", "/3"],
    monta: function (H) { H.cab("B4:E4", ["N1", "N2", "N3", "MÉDIA"]); H.r("B5:D10").values = NOTAS; H.r("E5:E10").formulasR1C1 = NOTAS.map(function () { return ["=RC[-3]+RC[-2]+RC[-1]/3"]; });
      H.grade("B5:E10"); vivaN(H, "E5:E10", "(B5+C5+D5)/3"); },
    confere: function (H, ctx) { return confereF(H, ctx, "E5:E10", function (i) { return (NOTAS[i][0] + NOTAS[i][1] + NOTAS[i][2]) / 3; }); } },
  { e: 4, fim: 10, t: "°C para °F em C5:C10: a regra é °C × 9 ÷ 5 + 32. O parêntese está no lugar errado: conserte.", keys: ["F2", "tirar o (", "Enter"],
    monta: function (H) { H.cab("B4:C4", ["°C", "°F"]); H.r("B5:B10").values = GRAUS.map(function (x) { return [x]; }); H.r("C5:C10").formulasR1C1 = GRAUS.map(function () { return ["=RC[-1]*9/(5+32)"]; });
      H.grade("B5:C10"); vivaN(H, "C5:C10", "B5*9/5+32"); H.escala("C5:C10", "#5B9BD5", "#F8696B"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:C10", function (i) { return GRAUS[i] * 9 / 5 + 32; }); } },
  { e: 4, fim: 10, t: "PREÇO COM DESCONTO em D5:D10 = PREÇO × (1 − DESCONTO). A fórmula pronta está errada: conserte.", keys: ["F2", "(1-C5)", "Enter"],
    monta: function (H) { H.cab("B4:D4", ["PREÇO", "DESCONTO", "COM DESCONTO"]); H.r("B5:C10").values = DESC; H.r("C5:C10").numberFormat = DESC.map(function () { return ["0%"]; });
      H.r("D5:D10").formulasR1C1 = DESC.map(function () { return ["=RC[-2]*1-RC[-1]"]; }); H.grade("B5:D10"); vivaN(H, "D5:D10", "B5*(1-C5)"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return DESC[i][0] * (1 - DESC[i][1]); }); } },
  // 6 · A FÓRMULA QUE DESCE (40 linhas)
  { e: 5, fim: 44, t: "A fórmula de D5 já existe. Leve-a até D44 com DUPLO CLIQUE na alça.", keys: ["Duplo clique", "na alça"],
    monta: function (H) { H.cab("B4:D4", ["QTD", "PREÇO", "TOTAL"]); H.r("B5:C44").values = L40; H.r("D5").formulasR1C1 = [["=RC[-2]*RC[-1]"]]; vivaN(H, "D5:D44", "B5*C5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D44", function (i) { return L40[i][0] * L40[i][1]; }); } },
  { e: 5, fim: 44, t: "O DOBRO de B5:B44 vai em C5:C44. A fórmula de C5 existe: selecione C5:C44 e Ctrl+D.", keys: ["Selecionar", "Ctrl", "D"],
    monta: function (H) { H.cab("B4:C4", ["VALOR", "DOBRO"]); H.r("B5:B44").values = L40.map(function (x) { return [x[0] * 3]; }); H.r("C5").formulasR1C1 = [["=RC[-1]*2"]]; vivaN(H, "C5:C44", "B5*2"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:C44", function (i) { return L40[i][0] * 6; }); } },
  { e: 5, fim: 44, t: "Selecione D5:D44, digite a fórmula da SOMA (B + C) e aperte Ctrl+Enter: preenche tudo de uma vez.", keys: ["Selecionar", "=B5+C5", "Ctrl", "Enter"],
    monta: function (H) { H.cab("B4:D4", ["A", "B", "A + B"]); H.r("B5:C44").values = L40.map(function (x) { return [x[1] * 4, x[0] * 2]; }); vivaN(H, "D5:D44", "B5+C5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D44", function (i) { return L40[i][1] * 4 + L40[i][0] * 2; }); } },
  // 7 · AUTOSSOMA Alt+=
  { e: 6, fim: 11, t: "Total da COLUNA: em C11, some C5:C10 com Alt+=.", keys: ["C11", "Alt", "="],
    monta: function (H) { H.cab("B4:C4", ["ITEM", "QTD"]); H.r("B5:C10").values = ITENS.slice(0, 6).map(function (x, i) { return [x, (i + 2) * 7]; }); H.r("B11").values = [["TOTAL"]]; H.r("B11:C11").format.font.bold = true; H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "C11"); return eF(r.formulas[0][0]) && /SUM\(/i.test(r.formulas[0][0]) && igual(r.values[0][0], 2 * 7 + 3 * 7 + 4 * 7 + 5 * 7 + 6 * 7 + 7 * 7); } },
  { e: 6, fim: 10, t: "Total das LINHAS: selecione F5:F10 e Alt+= (soma JAN a MAR de cada linha).", keys: ["Selecionar", "Alt", "="],
    monta: function (H) { H.cab("B4:F4", ["LINHA", "JAN", "FEV", "MAR", "TOTAL"]); H.r("B5:E10").values = MESES3.map(function (x, i) { return ["L" + (i + 1)].concat(x); }); H.grade("B5:F10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "F5:F10"); return temOp(r, /SUM\(/i) && batem(r, function (i) { return MESES3[i][0] + MESES3[i][1] + MESES3[i][2]; }); } },
  { e: 6, fim: 11, t: "Linha e coluna de uma vez: selecione C5:F11 e Alt+=.", keys: ["Selecionar", "Alt", "="],
    monta: function (H) { H.cab("B4:F4", ["LINHA", "JAN", "FEV", "MAR", "TOTAL"]); H.r("B5:E10").values = MESES3.map(function (x, i) { return ["L" + (i + 1)].concat(x.map(function (y) { return y * 2; })); }); H.r("B11").values = [["TOTAL"]]; H.r("B11:F11").format.font.bold = true; H.grade("B5:F11"); },
    confere: async function (H, ctx) { var a = await lerF(H, ctx, "F5:F10"), b = await lerF(H, ctx, "C11:F11");
      var col = MESES3.map(function (x) { return 2 * (x[0] + x[1] + x[2]); }), lin = [0, 1, 2].map(function (j) { return MESES3.reduce(function (s, x) { return s + 2 * x[j]; }, 0); }); lin.push(col.reduce(function (s, x) { return s + x; }, 0));
      return temOp(a, /SUM\(/i) && temOp(b, /SUM\(/i) && batem(a, function (i) { return col[i]; }) && batem(b, function (i, j) { return lin[j]; }); } },
  // 8 · ERROS E RAIO-X
  { e: 7, fim: 10, t: "#DIV/0!: falta a QTD de duas peças. A coluna NOTA diz quanto é. Conserte o DADO, não a fórmula.", keys: ["ler a NOTA", "digitar a QTD"],
    q: [[600, 12], [450, 9], [990, 18], [360, 8], [1250, 25], [84, 7]], vaz: [0, 3],
    monta: function (H) { var Q = this.q, V = this.vaz; H.cab("B4:F4", ["PEÇA", "TOTAL (R$)", "QTD", "UNIT. (R$)", "NOTA"]);
      H.r("B5:F10").values = Q.map(function (x, i) { var v = V.indexOf(i) >= 0; return [ITENS[i], x[0], v ? "" : x[1], "", v ? "QTD não digitada: " + x[1] : ""]; });
      H.r("E5:E10").formulasR1C1 = Q.map(function () { return ["=RC[-2]/RC[-1]"]; }); H.grade("B5:F10"); erroVivo(H, "E5:E10"); },
    confere: function (H, ctx) { var Q = this.q; return confereF(H, ctx, "E5:E10", function (i) { return Q[i][0] / Q[i][1]; }); } },
  { e: 7, fim: 10, t: "#VALOR!: as quantidades foram digitadas como \"12 un\". Deixe só os números (Localizar e Substituir ajuda).", keys: ["Ctrl", "U", "\" un\"", "por nada"],
    q: [[12, 3.5], [40, 0.9], [7, 12], [150, 0.15], [3, 99], [25, 4]],
    monta: function (H) { var Q = this.q; H.cab("B4:D4", ["QTD", "PREÇO", "TOTAL"]); H.r("B5:B10").numberFormat = Q.map(function () { return ["@"]; });
      H.r("B5:C10").values = Q.map(function (x) { return [x[0] + " un", x[1]]; }); H.r("B5:B10").numberFormat = Q.map(function () { return ["General"]; });
      H.r("D5:D10").formulasR1C1 = Q.map(function () { return ["=RC[-2]*RC[-1]"]; }); H.grade("B5:D10"); erroVivo(H, "D5:D10"); },
    confere: async function (H, ctx) { var Q = this.q, b = await lerF(H, ctx, "B5:B10"); return b.values.every(function (l) { return typeof l[0] === "number"; }) && confereF(H, ctx, "D5:D10", function (i) { return Q[i][0] * Q[i][1]; }); } },
  { e: 7, fim: 12, t: "RAIO-X: três TOTAIS em D5:D12 foram digitados à mão. Ache com Ctrl+' e troque por fórmula.", keys: ["Ctrl", "'"],
    d: [[4, 3], [6, 12], [10, 7], [3, 25], [8, 9], [15, 4], [2, 33], [11, 6]], falsos: [0, 3, 6],
    monta: function (H) { var D = this.d, F = this.falsos; H.cab("B4:D4", ["QTD", "PREÇO", "TOTAL"]); H.r("B5:C12").values = D;
      D.forEach(function (x, i) { var c = H.r("D" + (5 + i)); if (F.indexOf(i) >= 0) c.values = [[x[0] * x[1]]]; else c.formulasR1C1 = [["=RC[-2]*RC[-1]"]]; }); H.grade("B5:D12"); },
    confere: function (H, ctx) { var D = this.d; return confereF(H, ctx, "D5:D12", function (i) { return D[i][0] * D[i][1]; }); } }
];

var NIVEIS = [["COM DICA", 0], ["MEIA DICA", 1], ["SEM DICA", 2]];
var INICIO = 5; // primeira linha de bloco (linhas 1 a 3 = placar congelado)

return function pista(c) {
  var CH = "palco_pista5_" + PALCO.S.usuario;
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
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button>' + (niv[1] ? '<button class="sec" id="btDica">💡 DICA (−1 ⭐)</button>' : "") + '<button class="sec" id="btPula">PULAR ▶</button></div>' +
      '<div class="msg" id="m" style="display:none"></div>';
    PALCO.ligaSair();
    PALCO.teclas(document.getElementById("tec"), O.keys, niv[1]); ligaTrilha();
    document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btPula").onclick = function () { if (estr[k] == null) { tempos[k] = null; pul[k] = 1; } marca(estr[k] != null, 0, estr[k] || 0, true).then(proximo); };
    var bd = document.getElementById("btDica");
    if (bd) bd.onclick = function () { dicaUsada = true; bd.disabled = true; PALCO.teclas(document.getElementById("tec"), O.kd || O.keys, 0); };
    dicaUsada = false; feito = false;
    prepara(O);
  }

  async function prepara(O) {
    try {
      if (!criada) { await PALCO.aba("PISTA NINJA E05"); criada = true; prox = INICIO; await cabecalho(); }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("PISTA NINJA E05"); await ctx.sync();
        if (v.isNullObject) { ctx.workbook.worksheets.add("PISTA NINJA E05"); await ctx.sync(); prox = INICIO; await cabecalho(); } else { v.activate(); await ctx.sync(); } });
      var reusa = bases[k] != null && estr[k] == null; // volta a um bloco pulado: os dados (e os das abas de apoio) já estão lá
      if (reusa) {
        await Excel.run(async function (ctx) {
          var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E05");
          ws.activate();
          base = bases[k]; off = base - 1;
          var ban = ws.getRange("B" + base + ":I" + base); ban.format.fill.color = COR[O.e];
          ws.getRange("I" + base).values = [["⏳ valendo"]];
          ws.getRange("B" + (base + 4)).select();
          await ctx.sync();
        });
      } else {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E05");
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
      O.kd = O.keys.map(function (x) { return dTxt(x, off); }); PALCO.teclas(document.getElementById("tec"), O.kd, dicaUsada ? 0 : NIVEIS[k % 3][1]); // teclas com o endereço do bloco
      salva();
      document.getElementById("dq").textContent = (reusa ? "De volta ao bloco " : "Bloco ") + (k + 1) + (reusa ? " na" : " montado na") + " aba PISTA NINJA (linha " + base + "). As cores reagem ao que você faz: verde = certo, vermelho = falta." +
        (estr[k] != null ? " Você já fez este: vale a melhor nota." : "");
    } catch (e) { var m = document.getElementById("m"); if (m) { m.style.display = ""; m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; } return; }
    t0 = performance.now();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100);
    PALCO.vigia(async function () {
      if (feito) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E05");
        if (await O.confere(kit(ws, off, O.e, k), ctx)) await vence();
      });
    }, 700);
  }

  async function cabecalho() {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E05");
      ws.showGridlines = false;
      ws.getRange("A:A").format.columnWidth = 14; ws.getRange("B:I").format.columnWidth = 92;
      var t = ws.getRange("B1:I3"); t.format.fill.color = "#001838";
      ws.getRange("B1").values = [["🥷 PISTA NINJA · ENCONTRO 05"]]; ws.getRange("B1").format.font.size = 18; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#D9A441";
      ws.getRange("1:1").format.rowHeight = 30;
      ws.getRange("B2").values = [["👤 " + PALCO.S.usuario]]; ws.getRange("B2").format.font.color = "#F3E9D2";
      ws.getRange("E2").values = [[placarTxt()]]; ws.getRange("E2").format.font.color = "#D9A441"; ws.getRange("E2").format.font.bold = true; ws.getRange("E2").format.font.size = 12;
      ws.getRange("B3").values = [["8 estações · 24 obstáculos · cada bloco fica guardado aqui embaixo como o seu caderno de fórmulas"]];
      ws.getRange("B3").format.font.color = "#9FB3C8"; ws.getRange("B3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      await ctx.sync();
    });
  }

  async function marca(venceu, s, e, mantem) {
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E05");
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E05"), b = prox;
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
      (vencidos < 24 ? '<div class="dica" style="margin-top:8px">Faltou algum? Clique num tracinho cinza da trilha abaixo para voltar, fazer e ganhar as estrelas.</div>' : "") + trilhaHTML() +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; ligaTrilha();
    var ok = await PALCO.registra(c, "pista", { concluida: true, estrelas: est, tempo_s: Math.round(total()), detalhes: { tempos: tempos, lenta: lenta[0] } });
    document.getElementById("m").textContent = ok ? "Gravado! O Desafio REFLORESTA: O DRONE COLIBRI está liberado." : "Guardado para enviar depois.";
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
      '<li>Só vale FÓRMULA: valor digitado não passa. A planilha é viva: verde = fórmula certa, vermelho = falta ou erro.</li>' +
      '<li>Menos de 30 s = ⭐⭐⭐ · menos de 60 s = ⭐⭐ · depois = ⭐. A 💡 dica custa 1 estrela.</li><li>No fim aparece a sua estação mais lenta.</li></ol>' +
      '<div class="linha"><button id="btGo">LARGAR! ▶</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btGo").onclick = tela;
  }
};
