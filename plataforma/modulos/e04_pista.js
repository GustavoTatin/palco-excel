// PALCO EXCEL · Encontro 04 · PISTA NINJA DE FORMATAÇÃO (mesmo motor da E03)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA (a dica custa 1 estrela).
// Cada obstáculo vira um bloco colorido na aba PISTA NINJA, um embaixo do outro, com formatação condicional
// que reage ao que o aluno faz (verde = certo, vermelho = falta, barras e escalas de cor que se reorganizam).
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
function dTxt(t, off) { return String(t).replace(/\b([B-H])(\d+)\b/g, function (m, c, l) { return c + (+l + off); }); }

// ---------------------------------------------------------------- visual
var COR = ["#1F3A5F", "#0B6E6E", "#A0442F", "#5B2C83", "#7A1F2B", "#4F6228", "#B5651D", "#2B2B2B"];
var TINTA = ["#E8EEF6", "#E1F1F1", "#F7E9E5", "#EEE7F4", "#F4E4E7", "#EEF2E3", "#F8EDE2", "#ECECEC"];
var EMO = ["🅱️", "💲", "📅", "🧩", "↔️", "🔲", "🖌️", "🎭"];
var OK = ["#C6EFCE", "#006100"], RUIM = ["#FFC7CE", "#9C0006"], PEND = ["#FFEB9C", "#9C5700"];
var ESTACOES = ["ESTILOS DE FONTE", "FORMATOS RÁPIDOS", "DATAS E HORAS", "PERSONALIZADO", "ALINHAMENTO", "BORDAS E PREENCHIMENTO", "PINCEL E LARGURA", "VALOR x APARÊNCIA"];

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
var PRECOS = [1234.5, 89.9, 45, 193.14, 2430, 7.5, 640, 15.99];
var TAXAS = [0.125, 0.05, 0.3, 0.0875, 0.2, 0.15];
var DATAS = [46356, 46360, 46367, 46371, 46380, 46388];
var ITENS = ["Rolamento 6204", "Retentor 35x52", "Correia A-42", "Graxa de lítio", "Filtro de óleo", "Mangueira 1/2\"", "Luva nitrílica", "Parafuso M8"];

// ---------------------------------------------------------------- os 24 obstáculos de formatação (cabeçalho na linha 4)
var OBST = [
  // 1 · ESTILOS DE FONTE
  { e: 0, fim: 10, t: "Deixe o cabeçalho B4:D4 em NEGRITO.", keys: ["Ctrl", "N"],
    monta: function (H) { H.r("B4:D4").values = [["ITEM", "QTD", "PREÇO"]]; H.r("B5:D10").values = ITENS.slice(0, 6).map(function (x, i) { return [x, i + 2, PRECOS[i]]; }); H.grade("B5:D10");
      H.r("B4:D4").format.fill.color = TINTA[0]; },
    confere: async function (H, ctx) { var f = await fonte(H, ctx, "B4:D4"); return f.font.bold === true; } },
  { e: 0, fim: 10, t: "Deixe em ITÁLICO as observações (C5:C10).", keys: ["Ctrl", "I"],
    monta: function (H) { H.cab("B4:C4", ["ITEM", "OBSERVAÇÃO"]); H.r("B5:C10").values = ITENS.slice(0, 6).map(function (x, i) { return [x, ["conferir lote", "urgente", "trocar fornecedor", "ok", "aguardar", "frágil"][i]]; }); H.grade("B5:C10"); },
    confere: async function (H, ctx) { var f = await fonte(H, ctx, "C5:C10"); return f.font.italic === true; } },
  { e: 0, fim: 12, t: "Risque (TACHADO) só os itens CANCELADOS da lista B5:B12.", keys: ["Selecionar", "Ctrl", "5"],
    st: ["ok", "CANCELADO", "ok", "ok", "CANCELADO", "ok", "CANCELADO", "ok"],
    monta: function (H) { H.cab("B4:C4", ["ITEM", "STATUS"]); H.r("B5:C12").values = ITENS.map(function (x, i) { return [x, this.st[i]]; }, this); H.grade("B5:C12");
      H.cf("C5:C12", "=C5=\"CANCELADO\"", RUIM); },
    confere: async function (H, ctx) { var S = this.st, rs = S.map(function (x, i) { var r = H.r("B" + (5 + i)); r.format.font.load("strikethrough"); return r; }); await ctx.sync();
      return rs.every(function (r, i) { return r.format.font.strikethrough === (S[i] === "CANCELADO"); }); } },
  // 2 · FORMATOS RÁPIDOS
  { e: 1, fim: 12, t: "Mostre os PREÇOS (C5:C12) em Moeda.", keys: ["Ctrl", "Shift", "$"],
    monta: function (H) { H.cab("B4:C4", ["ITEM", "PREÇO"]); H.r("B5:C12").values = ITENS.map(function (x, i) { return [x, PRECOS[i]]; }); H.grade("B5:C12"); H.barra("C5:C12", "#0B6E6E"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C12"); return nums(r) && txts(r).every(function (l) { return /R\$/.test(l[0]); }); } },
  { e: 1, fim: 10, t: "Mostre as TAXAS (C5:C10) em Porcentagem.", keys: ["Ctrl", "Shift", "%"],
    monta: function (H) { H.cab("B4:C4", ["FILIAL", "TAXA"]); H.r("B5:C10").values = TAXAS.map(function (x, i) { return ["Filial " + (i + 1), x]; }); H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return nums(r) && txts(r).every(function (l) { return /%$/.test(l[0]); }); } },
  { e: 1, fim: 10, t: "Mostre as QUANTIDADES (C5:C10) com separador de milhar e 2 casas.", keys: ["Ctrl", "Shift", "!"],
    monta: function (H) { H.cab("B4:C4", ["PRODUTO", "QUANTIDADE"]); H.r("B5:C10").values = [[ "Parafuso", 125000], ["Porca", 48700], ["Arruela", 1230500], ["Rebite", 9800], ["Pino", 33333], ["Bucha", 250000]]; H.grade("B5:C10"); H.barra("C5:C10", "#0B6E6E"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return nums(r) && txts(r).every(function (l) { return /^\d{1,3}(\.\d{3})+,\d{2}$/.test(l[0]); }); } },
  // 3 · DATAS E HORAS
  { e: 2, fim: 10, t: "Os PRAZOS (C5:C10) viraram números. Mostre como data curta.", keys: ["Ctrl", "Shift", "#"],
    monta: function (H) { H.cab("B4:C4", ["PEDIDO", "PRAZO"]); H.r("B5:C10").values = DATAS.map(function (x, i) { return [201 + i, x]; }); H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return nums(r) && txts(r).every(function (l) { return /[\/\-]/.test(l[0]) && !/^\d{5}$/.test(l[0]); }); } },
  { e: 2, fim: 10, t: "Mostre os PRAZOS (C5:C10) por extenso (Data Completa).", keys: ["Formato de Número", "Data Completa"],
    monta: function (H) { H.cab("B4:C4", ["PEDIDO", "PRAZO"]); H.r("B5:C10").values = DATAS.map(function (x, i) { return [301 + i, x]; }); H.r("C5:C10").numberFormat = Array(6).fill(["dd/mm/yyyy"]); H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return nums(r) && txts(r).every(function (l) { return / de /.test(l[0]); }); } },
  { e: 2, fim: 10, t: "Mostre os HORÁRIOS (C5:C10) como hora (hh:mm).", keys: ["Ctrl", "Shift", "@"],
    monta: function (H) { H.cab("B4:C4", ["TURNO", "ENTRADA"]); H.r("B5:C10").values = [["Manhã", 0.25], ["Manhã B", 0.2916666667], ["Tarde", 0.5833333333], ["Tarde B", 0.625], ["Noite", 0.9166666667], ["Noite B", 0.9375]]; H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return nums(r) && txts(r).every(function (l) { return /^\d{1,2}:\d{2}/.test(l[0]); }); } },
  // 4 · PERSONALIZADO
  { e: 3, fim: 9, t: "Mostre os CEPs (C5:C9) como 00000-000.", keys: ["Ctrl", "1", "Personalizado", "00000-000"],
    v: [8674000, 1310100, 6455000, 13087530, 8780911],
    monta: function (H) { H.cab("B4:C4", ["FORNECEDOR", "CEP"]); H.r("B5:C9").values = this.v.map(function (x, i) { return ["Fornecedor " + (i + 1), x]; }); H.grade("B5:C9"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C9"), V = this.v; return nums(r) && txts(r).every(function (l, i) { var s = String(V[i]).padStart(8, "0"); return l[0] === s.slice(0, 5) + "-" + s.slice(5); }); } },
  { e: 3, fim: 10, t: "Mostre os CÓDIGOS (C5:C10) sempre com 4 algarismos (7 vira 0007).", keys: ["Ctrl", "1", "Personalizado", "0000"],
    v: [7, 42, 315, 8, 1200, 99],
    monta: function (H) { H.cab("B4:C4", ["PEÇA", "CÓDIGO"]); H.r("B5:C10").values = this.v.map(function (x, i) { return [ITENS[i], x]; }); H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"), V = this.v; return nums(r) && txts(r).every(function (l, i) { return l[0] === String(V[i]).padStart(4, "0"); }); } },
  { e: 3, fim: 10, t: "Mostre as TEMPERATURAS (C5:C10) com \" °C\" no final, sem perder o número.", keys: ["Ctrl", "1", "Personalizado", "0\" °C\""],
    v: [21, 35, -4, 18, 40, 27],
    monta: function (H) { H.cab("B4:C4", ["FORNO", "TEMPERATURA"]); H.r("B5:C10").values = this.v.map(function (x, i) { return ["Forno " + (i + 1), x]; }); H.grade("B5:C10"); H.escala("C5:C10", "#5B9BD5", "#F8696B"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return nums(r) && txts(r).every(function (l) { return /\d\s?°C$/.test(l[0]); }); } },
  // 5 · ALINHAMENTO
  { e: 4, fim: 9, t: "Centralize o título de B4 sobre B4:E4 SEM mesclar.", keys: ["Ctrl", "1", "Alinhamento", "Centralizar na seleção"],
    monta: function (H) { var t = H.r("B4"); t.values = [["INVENTÁRIO · ALMOXARIFADO"]]; t.format.font.bold = true; t.format.font.size = 13; t.format.font.color = COR[4];
      H.r("B6:E9").values = [["ITEM", "QTD", "LOCAL", "RESP."], ["Eixo", 4, "A1", "Lia"], ["Polia", 2, "A2", "Ravi"], ["Mola", 12, "B1", "Bia"]]; },
    confere: async function (H, ctx) { var f = await fonte(H, ctx, "B4:E4"), m = H.r("B4").getMergedAreasOrNullObject(); m.load("address"); await ctx.sync(); return f.horizontalAlignment === "CenterAcrossSelection" && m.isNullObject; } },
  { e: 4, fim: 6, t: "Faça os cabeçalhos compridos (B4:E4) quebrarem em várias linhas.", keys: ["Página Inicial", "Quebrar Texto"],
    monta: function (H) { H.cab("B4:E4", ["Quantidade produzida no turno", "Peças refugadas na inspeção", "Tempo de máquina parada", "Responsável pela linha"]); H.r("B5:E6").values = [[1200, 14, 35, "Lia"], [980, 22, 70, "Ravi"]]; },
    confere: async function (H, ctx) { var f = await fonte(H, ctx, "B4:E4"); return f.wrapText === true; } },
  { e: 4, fim: 6, t: "Gire os cabeçalhos B4:G4 para ficarem em pé (90°).", keys: ["Página Inicial", "Orientação", "Girar Texto para Cima"],
    monta: function (H) { H.cab("B4:G4", ["SEGUNDA", "TERÇA", "QUARTA", "QUINTA", "SEXTA", "SÁBADO"]); H.r("B5:G6").values = [[12, 15, 9, 20, 18, 6], [8, 11, 14, 10, 16, 3]]; H.barra("B5:G6", "#7A1F2B"); },
    confere: async function (H, ctx) { var f = await fonte(H, ctx, "B4:G4"); return f.textOrientation === 90; } },
  // 6 · BORDAS E PREENCHIMENTO
  { e: 5, fim: 10, t: "Coloque TODAS as bordas na tabela B4:D10.", keys: ["Página Inicial", "Bordas", "Todas as Bordas"],
    monta: function (H) { H.r("B4:D10").values = [["ITEM", "QTD", "LOCAL"]].concat(ITENS.slice(0, 6).map(function (x, i) { return [x, (i + 1) * 3, "A" + (i + 1)]; })); H.r("B4:D4").format.font.bold = true; },
    confere: async function (H, ctx) { var b = await bordas(H, ctx, "B4:D10", TODAS); return b.every(function (x) { return x.style && x.style !== "None"; }); } },
  { e: 5, fim: 10, t: "Coloque uma borda inferior ESPESSA embaixo do cabeçalho B4:D4.", keys: ["Bordas", "Borda Inferior Espessa"],
    monta: function (H) { H.cab("B4:D4", ["ITEM", "QTD", "LOCAL"]); H.r("B5:D10").values = ITENS.slice(2, 8).map(function (x, i) { return [x, (i + 2) * 4, "B" + (i + 1)]; }); H.grade("B5:D10"); },
    confere: async function (H, ctx) { var b = await bordas(H, ctx, "B4:D4", ["EdgeBottom"]); return b[0].style !== "None" && (b[0].weight === "Thick" || b[0].weight === "Medium"); } },
  { e: 5, fim: 10, t: "Pinte de AMARELO o fundo das linhas dos itens URGENTES (B:D).", keys: ["Selecionar", "Cor de Preenchimento", "Amarelo"],
    st: ["normal", "URGENTE", "normal", "URGENTE", "normal", "normal"],
    monta: function (H) { H.cab("B4:D4", ["ITEM", "PRIORIDADE", "QTD"]); H.r("B5:D10").values = this.st.map(function (s, i) { return [ITENS[i], s, i + 1]; }); },
    confere: async function (H, ctx) { var S = this.st, rs = S.map(function (x, i) { var r = H.r("B" + (5 + i) + ":D" + (5 + i)); r.format.fill.load("color"); return r; }); await ctx.sync();
      return rs.every(function (r, i) { var c = String(r.format.fill.color), m = /^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/i.exec(c),
        am = !!m && parseInt(m[1], 16) > 200 && parseInt(m[2], 16) > 180 && parseInt(m[3], 16) < 150;
        return S[i] === "URGENTE" ? am : !am; }); } },
  // 7 · PINCEL E LARGURA
  { e: 6, fim: 9, t: "Copie a formatação do cabeçalho B4:D4 para F4:H4 com o Pincel.", keys: ["Pincel de Formatação", "Arrastar"],
    monta: function (H) { var c = H.cab("B4:D4", ["NOME", "SETOR", "TURNO"], "#B5651D"); H.r("B5:D9").values = [["Lia", "TI", "M"], ["Ravi", "RH", "T"], ["Bia", "TI", "N"], ["Caio", "Vendas", "M"], ["Nina", "RH", "T"]]; H.grade("B5:D9");
      H.r("F4:H4").values = [["CÓDIGO", "PEÇA", "LOTE"]]; H.r("F5:H9").values = [[101, "Eixo", "A"], [102, "Polia", "B"], [103, "Mola", "A"], [104, "Pino", "C"], [105, "Trava", "B"]]; },
    confere: async function (H, ctx) { var cs = ["F4", "G4", "H4"].map(function (a) { var x = H.r(a); x.format.fill.load("color"); x.format.font.load("bold"); return x; }); await ctx.sync();
      return cs.every(function (x) { return String(x.format.fill.color).toUpperCase() === "#B5651D" && x.format.font.bold; }); } },
  { e: 6, fim: 10, t: "O FATURAMENTO (C5:C10) aparece como ####. Faça os números aparecerem sem mexer no tamanho da fonte.", keys: ["Duplo clique", "na divisa da coluna"],
    monta: function (H) { H.cab("B4:C4", ["CLIENTE", "FATURAMENTO"]); H.r("B5:C10").values = [["Ana", 1234567.89], ["Bruno", 98765.4], ["Caio", 4567890.12], ["Duda", 345678.9], ["Edu", 7654321], ["Gabi", 23456.78]];
      H.r("C5:C10").numberFormat = Array(6).fill(["\"R$\" #,##0.00"]); H.grade("B5:C10"); H.r("C5:C10").format.font.size = 26; H.r("C:C").format.columnWidth = 92; }, // a coluna C é de todos os blocos: um autoajuste anterior (Data Completa) esconderia o ####
    confere: async function (H, ctx) { var f = await fonte(H, ctx, "C5:C10"); return f.font.size === 26 && f.columnWidth >= 140; } }, // Range.text nunca mostra ####: confere a largura
  { e: 6, fim: 10, t: "Use o Pincel para copiar o formato de moeda de C5 para D5:D10 e E5:E10 (de uma vez: duplo clique no Pincel).", keys: ["Duplo clique no Pincel", "Arrastar", "Arrastar", "Esc"],
    monta: function (H) { H.cab("B4:E4", ["MÊS", "JANEIRO", "FEVEREIRO", "MARÇO"]); H.r("B5:E10").values = ITENS.slice(0, 6).map(function (x, i) { return [x, 100 * (i + 1), 120 * (i + 1), 90 * (i + 1)]; });
      H.r("C5:C10").numberFormat = Array(6).fill(["\"R$\" #,##0.00"]); H.grade("B5:E10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "D5:E10"); return nums(r) && txts(r).every(function (l) { return l.every(function (t) { return /R\$/.test(t); }); }); } },
  // 8 · VALOR x APARÊNCIA
  { e: 7, fim: 10, t: "Os PESOS (C5:C10) aparecem como data por engano. Volte para Geral.", keys: ["Ctrl", "Shift", "~"],
    monta: function (H) { H.cab("B4:C4", ["CAIXA", "PESO (kg)"]); H.r("B5:C10").values = [["A1", 45], ["A2", 38], ["A3", 52], ["B1", 41], ["B2", 60], ["B3", 33]]; H.r("C5:C10").numberFormat = Array(6).fill(["dd/mm/yyyy"]); H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return txts(r).every(function (l) { return /^\d+$/.test(l[0]); }); } },
  { e: 7, fim: 10, t: "Mostre as MEDIDAS (C5:C10) com exatamente 3 casas decimais.", keys: ["Aumentar Casas Decimais", "Diminuir Casas Decimais"],
    monta: function (H) { H.cab("B4:C4", ["PEÇA", "MEDIDA (mm)"]); H.r("B5:C10").values = [["Eixo", 12.5], ["Pino", 3.14159], ["Bucha", 7.2], ["Mola", 0.85], ["Trava", 15], ["Polia", 22.0675]]; H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return nums(r) && txts(r).every(function (l) { return /^\d+,\d{3}$/.test(l[0]); }); } },
  { e: 7, fim: 10, t: "Mostre as NOTAS (C5:C10) SEM casas decimais. Repare: a média em C11 não muda!", keys: ["Diminuir Casas Decimais"],
    monta: function (H) { H.cab("B4:C4", ["ALUNO", "NOTA"]); H.r("B5:C10").values = [["Ana", 7.4], ["Bruno", 8.6], ["Caio", 6.5], ["Duda", 9.2], ["Edu", 5.8], ["Gabi", 7.7]];
      H.r("C5:C10").numberFormat = Array(6).fill(["0.0"]); H.r("B11").values = [["MÉDIA"]]; H.r("C11").formulasR1C1 = [["=AVERAGE(R[-6]C:R[-1]C)"]]; H.r("C11").numberFormat = [["0.00"]]; H.r("B11:C11").format.font.bold = true; H.grade("B5:C10"); },
    confere: async function (H, ctx) { var r = await lerT(H, ctx, "C5:C10"); return nums(r) && txts(r).every(function (l) { return /^\d+$/.test(l[0]); }); } }
];
var NIVEIS = [["COM DICA", 0], ["MEIA DICA", 1], ["SEM DICA", 2]];
var INICIO = 5; // primeira linha de bloco (linhas 1 a 3 = placar congelado)

return function pista(c) {
  var CH = "palco_pista4_" + PALCO.S.usuario;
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
    if (bd) bd.onclick = function () { dicaUsada = true; bd.disabled = true; PALCO.teclas(document.getElementById("tec"), O.keys, 0); };
    dicaUsada = false; feito = false;
    prepara(O);
  }

  async function prepara(O) {
    try {
      if (!criada) { await PALCO.aba("PISTA NINJA E04"); criada = true; prox = INICIO; await cabecalho(); }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("PISTA NINJA E04"); await ctx.sync();
        if (v.isNullObject) { ctx.workbook.worksheets.add("PISTA NINJA E04"); await ctx.sync(); prox = INICIO; await cabecalho(); } else { v.activate(); await ctx.sync(); } });
      var reusa = bases[k] != null && estr[k] == null;
      if (reusa) {
        await Excel.run(async function (ctx) {
          var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E04");
          base = bases[k]; off = base - 1;
          var ban = ws.getRange("B" + base + ":I" + base); ban.format.fill.color = COR[O.e];
          ws.getRange("I" + base).values = [["⏳ valendo"]];
          ws.getRange("B" + (base + 4)).select();
          await ctx.sync();
        });
      } else await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E04");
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E04");
        if (await O.confere(kit(ws, off, O.e, k), ctx)) await vence();
      });
    }, 700);
  }

  async function cabecalho() {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E04");
      ws.showGridlines = false;
      ws.getRange("A:A").format.columnWidth = 14; ws.getRange("B:I").format.columnWidth = 92;
      var t = ws.getRange("B1:I3"); t.format.fill.color = "#001838";
      ws.getRange("B1").values = [["🥷 PISTA NINJA · ENCONTRO 04"]]; ws.getRange("B1").format.font.size = 18; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#D9A441";
      ws.getRange("1:1").format.rowHeight = 30;
      ws.getRange("B2").values = [["👤 " + PALCO.S.usuario]]; ws.getRange("B2").format.font.color = "#F3E9D2";
      ws.getRange("E2").values = [[placarTxt()]]; ws.getRange("E2").format.font.color = "#D9A441"; ws.getRange("E2").format.font.bold = true; ws.getRange("E2").format.font.size = 12;
      ws.getRange("B3").values = [["8 estações · 24 obstáculos · cada bloco fica guardado aqui embaixo como o seu caderno de treino"]];
      ws.getRange("B3").format.font.color = "#9FB3C8"; ws.getRange("B3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      await ctx.sync();
    });
  }

  async function marca(venceu, s, e, mantem) {
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E04");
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA E04"), b = prox;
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
    document.getElementById("m").textContent = ok ? "Gravado! O Desafio O BAILE DE MÁSCARAS está liberado." : "Guardado para enviar depois.";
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
      '<li>A planilha é viva: o que falta fica vermelho ou amarelo e o que está certo fica verde, enquanto você faz.</li>' +
      '<li>Menos de 30 s = ⭐⭐⭐ · menos de 60 s = ⭐⭐ · depois = ⭐. A 💡 dica custa 1 estrela.</li><li>No fim aparece a sua estação mais lenta.</li></ol>' +
      '<div class="linha"><button id="btGo">LARGAR! ▶</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btGo").onclick = tela;
  }
};
