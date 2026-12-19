// PALCO EXCEL · Encontro 06 · PISTA NINJA DE REFERÊNCIAS (mesmo motor das E03, E04 e E05)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA (a dica custa 1 estrela).
// Cada obstáculo vira um bloco colorido na aba PISTA NINJA E06, um embaixo do outro. As abas de apoio (TABELA E06, DEPOSITO, LOJA A…D)
// recebem os dados nas MESMAS linhas do bloco, para a referência a outra aba e a soma 3D ficarem alinhadas.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt, SER = PALCO.serial;
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function num(v) { return typeof v === "number" ? v : (v === "" || v == null ? NaN : Number(String(v).replace(",", "."))); }
function igual(a, b) { return typeof b === "number" ? Math.abs(num(a) - b) < 1e-6 : semAcento(a) === semAcento(b); }
function cmpTxt(a, b) { return String(a).localeCompare(String(b), "pt", { sensitivity: "base" }); }
function col(v) { return v.map(function (x) { return [x]; }); }
function primeiros(lista, chave) { var vistos = {}; return lista.filter(function (l) { var k = chave(l); if (vistos[k]) return false; vistos[k] = 1; return true; }); }

// ---------------------------------------------------------------- deslocamento dos blocos
function desloca(a, off) {
  return String(a).replace(/(\$?[A-Z]{1,2}\$?)(\d+)/g, function (m, c, l) { return l.charAt(0) === "0" ? m : c + (+l + off); })
    .replace(/^(\d+):(\d+)$/, function (m, x, y) { return (+x + off) + ":" + (+y + off); });
}
// F2, F3 e F4 soltos são teclas, não células
function dTxt(t, off) {
  return String(t).replace(/\blinha (\d+)\b/g, function (m, l) { return "linha " + (+l + off); }).replace(/(^|[^A-Z$])\$(\d+)\b/g, function (m, pre, l) { return pre + "$" + (+l + off); })
    .replace(/(^|[^A-Za-z0-9_\[])(\$?)([B-K])(\$?)(\d+)\b/g, function (m, pre, d1, c, d2, l, pos, s) {
    if (l.charAt(0) === "0") return m; // "TABELA E06": nome de aba, não endereço
    if (c === "F" && !d1 && !d2 && (l === "2" || l === "3" || l === "4") && !/^:\$?[A-Z]/.test(s.slice(pos + m.length)) && pre !== ":") return m;
    return pre + d1 + c + d2 + (+l + off);
  });
}

// ---------------------------------------------------------------- visual
var COR = ["#1F3A5F", "#0B6E6E", "#A0442F", "#5B2C83", "#7A1F2B", "#4F6228", "#B5651D", "#2B2B2B"];
var TINTA = ["#E8EEF6", "#E1F1F1", "#F7E9E5", "#EEE7F4", "#F4E4E7", "#EEF2E3", "#F8EDE2", "#ECECEC"];
var EMO = ["↘️", "🔒", "✖️", "🗂️", "🧱", "🏷️", "🕵️", "🌀"];
var OK = ["#C6EFCE", "#006100"], RUIM = ["#FFC7CE", "#9C0006"], PEND = ["#FFEB9C", "#9C5700"];
var ESTACOES = ["RELATIVA: O ENDEREÇO ANDA", "ABSOLUTA $A$1", "MISTA $A1 · A$1", "OUTRA ABA", "SOMA 3D", "NOMES", "AUDITORIA · #REF! · RECORTAR", "MISTURA FINAL"];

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
var ITENS = ["Rolamento 6204", "Retentor 35x52", "Correia A-42", "Graxa de lítio", "Filtro de óleo", "Mangueira 1/2\"", "Luva nitrílica", "Parafuso M8"];
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }

// ---------------------------------------------------------------- abas de apoio (dados nas mesmas linhas do bloco)
var TAB = "TABELA E06", DEP = "DEPOSITO", LOJAS = ["LOJA A", "LOJA B", "LOJA C"], LOJA_D = "LOJA D";
async function apoio(nome, off, dados, colIni) { // escreve dados numa aba de apoio, a partir da linha 5 do bloco
  await Excel.run(async function (ctx) {
    var v = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync();
    var ws = v.isNullObject ? ctx.workbook.worksheets.add(nome) : v; ws.showGridlines = false;
    ws.getRange("B1").values = [["📦 " + nome + " · aba de apoio da PISTA NINJA E06"]]; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#0B6E6E";
    var c0 = colIni || "C", d = dados.map(function (x) { return Array.isArray(x) ? x : [x]; });
    var c1 = String.fromCharCode(c0.charCodeAt(0) + d[0].length - 1);
    ws.getRange(c0 + (5 + off) + ":" + c1 + (4 + off + d.length)).values = d;
    ws.getRange(c0 + (5 + off) + ":" + c1 + (4 + off + d.length)).format.fill.color = "#E1F1F1";
    await ctx.sync();
  });
}
async function lojas(off, col, dados, comD) { // LOJA A, B, C em sequência; LOJA D fora do bloco (depois da C)
  for (var i = 0; i < 3; i++) await apoio(LOJAS[i], off, dados[i], col);
  await apoio(LOJA_D, off, dados[3], col);
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets; ws.load("items/name"); await ctx.sync(); var n = ws.items.length;
    if (comD !== "deixa") for (var i = 0, nomes = LOJAS.concat([LOJA_D]); i < nomes.length; i++) { ws.getItem(nomes[i]).position = n - 1; await ctx.sync(); }
    ws.getItem("PISTA NINJA E06").activate(); await ctx.sync();
  });
}
async function semNome(nomes) { await Excel.run(async function (ctx) { var x = nomes.map(function (n) { return ctx.workbook.names.getItemOrNullObject(n); }); await ctx.sync(); x.forEach(function (y) { if (!y.isNullObject) y.delete(); }); await ctx.sync(); }); }
async function nomeAponta(ctx, nome, re) { var x = ctx.workbook.names.getItemOrNullObject(nome); x.load("formula"); await ctx.sync(); return !x.isNullObject && re.test(String(x.formula).toUpperCase().replace(/'/g, "")); }
function soma3(L, i, j) { return L.reduce(function (s, x) { return s + x[i][j]; }, 0); }

// ---------------------------------------------------------------- os 24 obstáculos de referências (cabeçalho na linha 4)
var MOV = [350, -120, 80, -400, 260, -50], PRECO = [12.5, 8, 30, 4.75, 18, 9.9], QTD = [3, 10, 2, 8, 5, 12], VEND6 = [1800, 950, 3200, 2600, 700, 4100];
var USD6 = [20, 5.5, 120, 9.9, 48, 75], CAP6 = [1000, 2500, 400, 8000, 1200, 600], QT4 = [1, 2, 5, 10, 12], DESC4 = [0.05, 0.1, 0.15, 0.2, 0.3], MESES6 = [1, 2, 3, 6, 9, 12];
var EST6 = [40, 25, 60, 12, 33, 80], SAI6 = [5, 9, 20, 2, 13, 30];
var LJ = [[[12, 3], [8, 5], [20, 1], [5, 9], [15, 4], [9, 2]], [[7, 6], [11, 2], [4, 8], [13, 3], [6, 7], [10, 5]], [[9, 4], [5, 7], [16, 2], [8, 6], [12, 1], [3, 9]], [[2, 1], [4, 2], [1, 3], [6, 1], [3, 2], [5, 4]]];
function lj(k, col) { return LJ[k].map(function (x) { return [x[col]]; }); }
function pascal(i, j) { var v = []; for (var a = 0; a <= i + 1; a++) { v.push([]); for (var b = 0; b <= j + 1; b++) v[a].push(a === 0 || b === 0 ? 1 : v[a - 1][b] + v[a][b - 1]); } return v[i + 1][j + 1]; }
var OBST = [
  // 1 · RELATIVA
  { e: 0, fim: 11, t: "SALDO em D6:D11 = saldo de cima + movimento da linha. Escreva D6 e arraste para baixo.", keys: ["=", "D5", "+", "C6", "arrastar ↓"],
    monta: function (H) { H.cab("B4:D4", ["DIA", "MOVIMENTO", "SALDO"]); H.r("B5:D5").values = [["abertura", "", 1000]]; H.r("B6:C11").values = MOV.map(function (m, i) { return ["dia " + (i + 1), m]; }); H.grade("B5:D11"); vivaN(H, "D6:D11", "D5+C6"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D6:D11", function (i) { return 1000 + MOV.slice(0, i + 1).reduce(function (s, x) { return s + x; }, 0); }); } },
  { e: 0, fim: 5, t: "PROJEÇÃO para o lado: em D5:H5, cada mês = mês anterior × 1,1. Escreva D5 e arraste para a direita.", keys: ["=", "C5", "*", "1,1", "arrastar →"],
    monta: function (H) { H.cab("B4:H4", ["", "JAN", "FEV", "MAR", "ABR", "MAI", "JUN"]); H.r("B5:C5").values = [["VENDAS", 1000]]; H.grade("B5:H5"); vivaN(H, "D5:H5", "C5*1.1"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:H5", function (i, j) { return 1000 * Math.pow(1.1, j + 1); }); } },
  { e: 0, fim: 10, t: "CAMINHOS: em C5:H10, cada célula = a da ESQUERDA + a de CIMA. Uma fórmula em C5, arrastada para o lado e para baixo.", keys: ["=", "B5", "+", "C4", "→", "↓"],
    monta: function (H) { H.r("C4:H4").values = [[1, 1, 1, 1, 1, 1]]; H.r("B5:B10").values = col([1, 1, 1, 1, 1, 1]); H.r("B4").values = [["↘"]]; H.r("C4:H4").format.fill.color = "#E1F1F1"; H.r("B5:B10").format.fill.color = "#E1F1F1"; H.grade("C5:H10"); vivaN(H, "C5:H10", "B5+C4"); H.escala("C5:H10", "#FFFFFF", "#0B6E6E"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:H10", function (i, j) { return pascal(i, j); }); } },
  // 2 · ABSOLUTA
  { e: 1, fim: 10, t: "COMISSÃO em D5:D10 = VENDA × TAXA. A taxa fica só em F5: trave com F4.", keys: ["=", "C5", "*", "F5", "F4", "arrastar ↓"],
    monta: function (H) { H.cab("B4:D4", ["VENDEDOR", "VENDA", "COMISSÃO"]); H.r("B5:C10").values = VEND6.map(function (v, i) { return ["V" + (i + 1), v]; }); H.r("F4:F5").values = [["TAXA"], [0.06]]; H.r("F5").numberFormat = [["0%"]]; H.alvo("F5"); H.grade("B5:D10"); vivaN(H, "D5:D10", "C5*$F$5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return VEND6[i] * 0.06; }); } },
  { e: 1, fim: 10, t: "CONVERSÃO em D5:D10 = preço em US$ × COTAÇÃO (G5, travada).", keys: ["=", "C5", "*", "G5", "F4"],
    monta: function (H) { H.cab("B4:D4", ["ITEM", "US$", "R$"]); H.r("B5:C10").values = USD6.map(function (v, i) { return [ITENS[i], v]; }); H.r("G4:G5").values = [["COTAÇÃO"], [5.4]]; H.alvo("G5"); H.grade("B5:D10"); vivaN(H, "D5:D10", "C5*$G$5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return USD6[i] * 5.4; }); } },
  { e: 1, fim: 11, t: "PARTICIPAÇÃO em D5:D10 = venda ÷ TOTAL (C11). O total não pode andar.", keys: ["=", "C5", "/", "C11", "F4"],
    monta: function (H) { H.cab("B4:D4", ["LOJA", "VENDA", "% DO TOTAL"]); H.r("B5:C10").values = VEND6.map(function (v, i) { return ["Loja " + (i + 1), v]; }); H.r("B11").values = [["TOTAL"]]; H.r("C11").formulas = [[desloca("=SUM(C5:C10)", H.off)]];
      H.r("D5:D10").numberFormat = VEND6.map(function () { return ["0.0%"]; }); H.grade("B5:D11"); vivaN(H, "D5:D10", "C5/$C$11"); H.barra("D5:D10"); },
    confere: function (H, ctx) { var t = VEND6.reduce(function (s, x) { return s + x; }, 0); return confereF(H, ctx, "D5:D10", function (i) { return VEND6[i] / t; }); } },
  // 3 · MISTA
  { e: 2, fim: 10, t: "TABELA DE PREÇOS em C5:G10 = PREÇO (coluna B) × QUANTIDADE (linha 4). Uma fórmula só.", keys: ["=", "$B5", "*", "C$4"],
    monta: function (H) { H.r("B4:G4").values = [["PREÇO \\ QTD"].concat(QT4)]; H.r("B5:B10").values = col(PRECO); H.r("C4:G4").format.fill.color = "#EEE7F4"; H.r("B5:B10").format.fill.color = "#EEE7F4"; H.grade("C5:G10"); vivaN(H, "C5:G10", "$B5*C$4"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:G10", function (i, j) { return PRECO[i] * QT4[j]; }); } },
  { e: 2, fim: 10, t: "COM DESCONTO em C5:G10 = PREÇO × (1 − DESCONTO da coluna).", keys: ["=", "$B5", "*", "(1-C$4)"],
    monta: function (H) { H.r("B4:G4").values = [["PREÇO \\ DESC."].concat(DESC4)]; H.r("C4:G4").numberFormat = [["0%", "0%", "0%", "0%", "0%"]]; H.r("B5:B10").values = col(PRECO); H.r("C4:G4").format.fill.color = "#EEE7F4"; H.r("B5:B10").format.fill.color = "#EEE7F4"; H.grade("C5:G10"); vivaN(H, "C5:G10", "$B5*(1-C$4)"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:G10", function (i, j) { return PRECO[i] * (1 - DESC4[j]); }); } },
  { e: 2, fim: 10, t: "JUROS SIMPLES em C5:H10 = CAPITAL (coluna B) × TAXA (J5, travada) × MESES (linha 4).", keys: ["=", "$B5", "*", "$J$5", "*", "C$4"],
    monta: function (H) { H.r("B4:H4").values = [["CAPITAL \\ MESES"].concat(MESES6)]; H.r("B5:B10").values = col(CAP6); H.r("J4:J5").values = [["TAXA/MÊS"], [0.02]]; H.r("J5").numberFormat = [["0%"]]; H.alvo("J5"); H.grade("C5:H10"); vivaN(H, "C5:H10", "$B5*$J$5*C$4"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:H10", function (i, j) { return CAP6[i] * 0.02 * MESES6[j]; }); } },
  // 4 · OUTRA ABA
  { e: 3, fim: 10, t: "PREÇO em D5:D10 vem da aba TABELA E06 (coluna C, mesma linha). Clique na guia!", keys: ["=", "guia TABELA E06", "C5", "Enter", "arrastar ↓"],
    lado: function (off) { return apoio(TAB, off, PRECO); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "", "PREÇO (da TABELA)"]); H.r("B5:B10").values = col(ITENS.slice(0, 6)); H.grade("B5:D10"); vivaN(H, "D5:D10", "'TABELA E06'!C5"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); return soFormulas(r) && temOp(r, /TABELA E06/i) && batem(r, function (i) { return PRECO[i]; }); } },
  { e: 3, fim: 10, t: "TOTAL em D5:D10 = QTD (aqui) × PREÇO (aba TABELA E06, coluna C).", keys: ["=", "C5", "*", "guia TABELA E06", "C5"],
    lado: function (off) { return apoio(TAB, off, PRECO); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "QTD", "TOTAL"]); H.r("B5:C10").values = QTD.map(function (q, i) { return [ITENS[i], q]; }); H.grade("B5:D10"); vivaN(H, "D5:D10", "C5*'TABELA E06'!C5"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); return soFormulas(r) && temOp(r, /TABELA E06/i) && batem(r, function (i) { return QTD[i] * PRECO[i]; }); } },
  { e: 3, fim: 10, t: "SALDO em D5:D10 = ESTOQUE da aba DEPOSITO (coluna D) − SAÍDA (aqui). Sem espaço no nome, sem aspas.", keys: ["=", "guia DEPOSITO", "D5", "-", "C5"],
    lado: function (off) { return apoio(DEP, off, EST6, "D"); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "SAÍDA", "SALDO"]); H.r("B5:C10").values = SAI6.map(function (q, i) { return [ITENS[i], q]; }); H.grade("B5:D10"); vivaN(H, "D5:D10", "DEPOSITO!D5-C5"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); return soFormulas(r) && temOp(r, /DEPOSITO!/i) && batem(r, function (i) { return EST6[i] - SAI6[i]; }); } },
  // 5 · 3D
  { e: 4, fim: 10, t: "TOTAL DAS LOJAS em D5:D10 = soma 3D da coluna C, de LOJA A até LOJA C.", keys: ["=SOMA(", "guia LOJA A", "Shift+guia LOJA C", "C5", ")"],
    lado: function (off) { return lojas(off, "C", [lj(0, 0), lj(1, 0), lj(2, 0), lj(3, 0)]); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "", "TOTAL (3 lojas)"]); H.r("B5:B10").values = col(ITENS.slice(0, 6)); H.grade("B5:D10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); return soFormulas(r) && temOp(r, /LOJA A:LOJA C'?!/i) && batem(r, function (i) { return soma3(LJ.slice(0, 3), i, 0); }); } },
  { e: 4, fim: 5, t: "TOTAL GERAL em D5 = soma 3D do intervalo C5:C10 de LOJA A até LOJA C (uma fórmula só).", keys: ["=SOMA(", "LOJA A", "Shift+LOJA C", "C5:C10", ")"],
    lado: function (off) { return lojas(off, "C", [lj(0, 1), lj(1, 1), lj(2, 1), lj(3, 1)]); },
    monta: function (H) { H.cab("B4:D4", ["", "", "TOTAL GERAL"]); H.alvo("D5"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5"); return soFormulas(r) && temOp(r, /LOJA A:LOJA C'?!/i) && batem(r, function () { var s = 0; for (var k = 0; k < 3; k++) for (var i = 0; i < 6; i++) s += LJ[k][i][1]; return s; }); } },
  { e: 4, fim: 10, t: "Soma 3D da coluna C (LOJA A até LOJA C) em D5:D10. Depois ARRASTE a guia LOJA D para o meio do bloco: ela entra na soma.", keys: ["=SOMA(", "LOJA A:LOJA C", "C5", "arrastar a guia"],
    lado: function (off) { return lojas(off, "C", [lj(0, 0), lj(1, 0), lj(2, 0), lj(3, 0)]); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "", "TOTAL (com a LOJA D)"]); H.r("B5:B10").values = col(ITENS.slice(0, 6)); H.grade("B5:D10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); return soFormulas(r) && temOp(r, /LOJA A:LOJA C'?!/i) && batem(r, function (i) { return soma3(LJ, i, 0); }); } },
  // 6 · NOMES
  { e: 5, fim: 10, t: "Dê o nome TAXA à célula F5 (Caixa de Nome) e calcule D5:D10 = VALOR × TAXA.", keys: ["F5", "Caixa de Nome", "TAXA", "=C5*TAXA"],
    lado: function () { return semNome(["TAXA"]); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "VALOR", "IMPOSTO"]); H.r("B5:C10").values = PRECO.map(function (p, i) { return [ITENS[i], p * 10]; }); H.r("F4:F5").values = [["TAXA"], [0.12]]; H.r("F5").numberFormat = [["0%"]]; H.alvo("F5"); H.grade("B5:D10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); if (!(await nomeAponta(ctx, "TAXA", new RegExp("\\$F\\$" + (5 + H.off) + "$")))) return false; return soFormulas(r) && temOp(r, /TAXA/i) && batem(r, function (i) { return PRECO[i] * 10 * 0.12; }); } },
  { e: 5, fim: 11, t: "Dê o nome VENDAS ao intervalo C5:C10 e, em C11, some com =SOMA(VENDAS).", keys: ["C5:C10", "Caixa de Nome", "VENDAS", "=SOMA(VENDAS)"],
    lado: function () { return semNome(["VENDAS"]); },
    monta: function (H) { H.cab("B4:C4", ["MÊS", "VENDAS"]); H.r("B5:C10").values = VEND6.map(function (v, i) { return ["mês " + (i + 1), v]; }); H.r("B11").values = [["TOTAL"]]; H.alvo("C11"); H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "C11"); if (!(await nomeAponta(ctx, "VENDAS", new RegExp("\\$C\\$" + (5 + H.off) + ":\\$C\\$" + (10 + H.off) + "$")))) return false; return eF(r.formulas[0][0]) && /VENDAS/i.test(r.formulas[0][0]) && igual(r.values[0][0], VEND6.reduce(function (s, x) { return s + x; }, 0)); } },
  { e: 5, fim: 10, t: "Na aba TABELA E06, dê o nome COTACAO à célula F5 de lá. Aqui, D5:D10 = US$ × COTACAO.", keys: ["guia TABELA E06", "F5", "Caixa de Nome", "COTACAO"],
    lado: async function (off) { await semNome(["COTACAO"]); await apoio(TAB, off, [[5.25]], "F"); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "US$", "R$"]); H.r("B5:C10").values = USD6.map(function (v, i) { return [ITENS[i], v]; }); H.grade("B5:D10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); if (!(await nomeAponta(ctx, "COTACAO", new RegExp("TABELA E06!\\$F\\$" + (5 + H.off) + "$")))) return false; return soFormulas(r) && temOp(r, /COTACAO/i) && batem(r, function (i) { return USD6[i] * 5.25; }); } },
  // 7 · AUDITORIA, #REF! E RECORTAR
  { e: 6, fim: 12, t: "O TOTAL em D5 está errado. Use Ctrl+[ até achar o número digitado errado (a NOTA diz o certo) e corrija só ele.", keys: ["D5", "Ctrl", "[", "Ctrl", "["],
    monta: function (H) { H.cab("B4:D4", ["", "", "TOTAL"]); H.r("D5").formulas = [[desloca("=H8*3", H.off)]]; H.r("H8").formulas = [[desloca("=J11+K11", H.off)]]; H.r("J11:K11").values = [[50, 30]];
      H.r("B8").values = [["NOTA: um número digitado deveria ser 70."]]; H.r("B8").format.font.color = "#A0442F"; erroVivo(H, "D5"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5"), h = await lerF(H, ctx, "H8"), j = await lerF(H, ctx, "J11:K11"); return eF(r.formulas[0][0]) && eF(h.formulas[0][0]) && igual(r.values[0][0], 300) && igual(j.values[0][0], 70) && igual(j.values[0][1], 30); } },
  { e: 6, fim: 10, t: "#REF!: alguém excluiu a coluna do PREÇO. Ele agora está em F5:F10. Refaça TOTAL em D5:D10 = QTD × PREÇO.", keys: ["=", "C5", "*", "F5", "arrastar ↓"],
    monta: function (H) { H.cab("B4:F4", ["ITEM", "QTD", "TOTAL", "", "PREÇO"]); H.r("B5:C10").values = QTD.map(function (q, i) { return [ITENS[i], q]; }); H.r("F5:F10").values = col(PRECO);
      H.r("D5:D10").formulas = QTD.map(function (q, i) { return ["=C" + (5 + i + H.off) + "*#REF!"]; }); H.grade("B5:F10"); erroVivo(H, "D5:D10"); vivaN(H, "D5:D10", "C5*F5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "D5:D10", function (i) { return QTD[i] * PRECO[i]; }); } },
  { e: 6, fim: 10, t: "Leve QTD e PREÇO (B5:C10) para F5:G10 com Ctrl+X e Ctrl+V. Os TOTAIS em D5:D10 têm que continuar certos.", keys: ["B5:C10", "Ctrl+X", "F5", "Ctrl+V"],
    monta: function (H) { H.cab("B4:D4", ["QTD", "PREÇO", "TOTAL"]); H.r("B5:C10").values = QTD.map(function (q, i) { return [q, PRECO[i]]; }); H.r("D5:D10").formulasR1C1 = QTD.map(function () { return ["=RC[-2]*RC[-1]"]; }); H.r("F4:G4").values = [["QTD", "PREÇO"]]; H.alvo("F5:G10"); erroVivo(H, "D5:D10"); },
    confere: async function (H, ctx) { var d = await lerF(H, ctx, "D5:D10"), b = await lerF(H, ctx, "B5:C10"); return soFormulas(d) && temOp(d, /F\d+\*G\d+|G\d+\*F\d+/i) && batem(d, function (i) { return QTD[i] * PRECO[i]; }) && b.values.every(function (l) { return l.every(function (v) { return v === ""; }); }); } },
  // 8 · MISTURA FINAL
  { e: 7, fim: 10, t: "FRETE em C5:G10 = PREÇO (coluna B) × QTD (linha 4) × FATOR (J5).", keys: ["=", "$B5", "*", "C$4", "*", "$J$5"],
    monta: function (H) { H.r("B4:G4").values = [["PREÇO \\ QTD"].concat(QT4)]; H.r("B5:B10").values = col(PRECO); H.r("J4:J5").values = [["FATOR"], [1.05]]; H.alvo("J5"); H.grade("C5:G10"); vivaN(H, "C5:G10", "$B5*C$4*$J$5"); },
    confere: function (H, ctx) { return confereF(H, ctx, "C5:G10", function (i, j) { return PRECO[i] * QT4[j] * 1.05; }); } },
  { e: 7, fim: 10, t: "EM REAIS em D5:D10 = preço em US$ da aba TABELA E06 (coluna C) × CÂMBIO (F5 daqui, travado).", keys: ["=", "TABELA E06!C5", "*", "F5", "F4"],
    lado: function (off) { return apoio(TAB, off, USD6); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "", "EM REAIS"]); H.r("B5:B10").values = col(ITENS.slice(0, 6)); H.r("F4:F5").values = [["CÂMBIO"], [5.4]]; H.alvo("F5"); H.grade("B5:D10"); vivaN(H, "D5:D10", "'TABELA E06'!C5*$F$5"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); return soFormulas(r) && temOp(r, /TABELA E06/i) && batem(r, function (i) { return USD6[i] * 5.4; }); } },
  { e: 7, fim: 10, t: "MÉDIA POR LOJA em D5:D10 = soma 3D (LOJA A até LOJA C, coluna C) ÷ número de lojas (F5, travado).", keys: ["=SOMA(", "LOJA A:LOJA C", "C5", ")", "/", "F5", "F4"],
    lado: function (off) { return lojas(off, "C", [lj(0, 1), lj(1, 1), lj(2, 1), lj(3, 1)]); },
    monta: function (H) { H.cab("B4:D4", ["ITEM", "", "MÉDIA POR LOJA"]); H.r("B5:B10").values = col(ITENS.slice(0, 6)); H.r("F4:F5").values = [["LOJAS"], [3]]; H.alvo("F5"); H.grade("B5:D10"); },
    confere: async function (H, ctx) { var r = await lerF(H, ctx, "D5:D10"); return soFormulas(r) && temOp(r, /LOJA A:LOJA C'?!/i) && batem(r, function (i) { return soma3(LJ.slice(0, 3), i, 1) / 3; }); } }
];

if (PALCO.teste) PALCO.teste.pista6 = { OBST: OBST, dTxt: dTxt, desloca: desloca, pascal: pascal };

var NIVEIS = [["COM DICA", 0], ["MEIA DICA", 1], ["SEM DICA", 2]];
var INICIO = 5; // primeira linha de bloco (linhas 1 a 3 = placar congelado)

return function pista(c) {
  var CH = "palco_pista6_" + PALCO.S.usuario;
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
      if (!criada) { await PALCO.aba("PISTA NINJA E06"); criada = true; prox = INICIO; await cabecalho(); }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("PISTA NINJA E06"); await ctx.sync();
        if (v.isNullObject) { ctx.workbook.worksheets.add("PISTA NINJA E06"); await ctx.sync(); prox = INICIO; await cabecalho(); } else { v.activate(); await ctx.sync(); } });
      var reusa = bases[k] != null && estr[k] == null; // volta a um bloco pulado: os dados (e os das abas de apoio) já estão lá
      if (reusa) {
        await Excel.run(async function (ctx) {
          var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E06");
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E06");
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E06");
        if (await O.confere(kit(ws, off, O.e, k), ctx)) await vence();
      });
    }, 700);
  }

  async function cabecalho() {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E06");
      ws.showGridlines = false;
      ws.getRange("A:A").format.columnWidth = 14; ws.getRange("B:I").format.columnWidth = 92;
      var t = ws.getRange("B1:I3"); t.format.fill.color = "#001838";
      ws.getRange("B1").values = [["🥷 PISTA NINJA · ENCONTRO 06"]]; ws.getRange("B1").format.font.size = 18; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#D9A441";
      ws.getRange("1:1").format.rowHeight = 30;
      ws.getRange("B2").values = [["👤 " + PALCO.S.usuario]]; ws.getRange("B2").format.font.color = "#F3E9D2";
      ws.getRange("E2").values = [[placarTxt()]]; ws.getRange("E2").format.font.color = "#D9A441"; ws.getRange("E2").format.font.bold = true; ws.getRange("E2").format.font.size = 12;
      ws.getRange("B3").values = [["8 estações · 24 obstáculos · cada bloco fica guardado aqui embaixo como o seu caderno de referências"]];
      ws.getRange("B3").format.font.color = "#9FB3C8"; ws.getRange("B3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      await ctx.sync();
    });
  }

  async function marca(venceu, s, e, mantem) {
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E06");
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E06"), b = prox;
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
      '<div class="caixa" style="border-left:6px solid #B9770E;margin-top:10px"><div class="etiq">🏢 A seguir: Desafio TORRE VIVA</div><div class="dica">7 fases · ligue o Edifício Aurora com referências (corredores, disjuntor, fachada, andares, prumada 3D, companhia em outro arquivo) e aguente a vistoria.</div></div>' +
      (vencidos < 24 ? '<div class="dica" style="margin-top:8px">Faltou algum? Clique num tracinho cinza da trilha abaixo para voltar, fazer e ganhar as estrelas.</div>' : "") + trilhaHTML() +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; ligaTrilha();
    var ok = await PALCO.registra(c, "pista", { concluida: true, estrelas: est, tempo_s: Math.round(total()), detalhes: { tempos: tempos, lenta: lenta[0] } });
    document.getElementById("m").textContent = ok ? "Gravado! Próxima parada: o Desafio TORRE VIVA. O Edifício Aurora está apagado e cada fio é uma referência: só o prédio bem ligado aguenta os eventos do Seu Jair." : "Guardado para enviar depois.";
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
      '<li>Só vale FÓRMULA com a referência certa: valor digitado não passa. As abas de apoio recebem os dados nas mesmas linhas do bloco.</li>' +
      '<li>Menos de 30 s = ⭐⭐⭐ · menos de 60 s = ⭐⭐ · depois = ⭐. A 💡 dica custa 1 estrela.</li><li>No fim aparece a sua estação mais lenta.</li></ol>' +
      '<div class="linha"><button id="btGo">LARGAR! ▶</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btGo").onclick = tela;
  }
};
