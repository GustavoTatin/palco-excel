// PALCO EXCEL · Encontro 03 · PISTA NINJA (versão 2: blocos empilhados e planilha "viva")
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
var EMO = ["🧰", "🔢", "🕳️", "📋", "🧮", "🔀", "♻️", "🔍"];
var OK = ["#C6EFCE", "#006100"], RUIM = ["#FFC7CE", "#9C0006"], PEND = ["#FFEB9C", "#9C5700"];
var ESTACOES = ["PREENCHER", "SÉRIES", "VAZIOS", "COLAR ESPECIAL I", "COLAR ESPECIAL II", "CLASSIFICAR", "DUPLICATAS", "FILTRAR"];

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

// ---------------------------------------------------------------- dados
var NOMES = ["Ana", "Bruno", "Caio", "Duda", "Edu", "Fábio", "Gabi", "Hugo", "Iara", "João", "Kaique", "Lara", "Mário", "Nina", "Otávio", "Paula", "Rafa",
  "Sofia", "Téo", "Ugo", "Vivi", "Wesley", "Yara", "Zeca", "Alice"];
var MESES3 = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
var SET3 = ["Compras", "", "", "Vendas", "", "", "", "RH", "", "TI", "", "", "", ""];
var VEND3 = [12, "", 8, 15, "", "", 22, 9, "", 14, "", 30, 7, "", 11, 5];
var ITENS3 = [["Parafuso", 120], ["", ""], ["Porca", 80], ["Arruela", 200], ["", ""], ["", ""], ["Rebite", 45], ["Bucha", 60], ["", ""], ["Prego", 300],
  ["Pino", 25], ["", ""], ["Mola", 40], ["", ""], ["Trava", 18], ["Eixo", 6], ["", ""], ["Polia", 9]];
var TRANSP = [["DIA", "ALUNOS"], ["seg", 18], ["ter", 22], ["qua", 15], ["qui", 20], ["sex", 12], ["sáb", 9]];
var EST5 = [40, 15, 0, 120, 75, 33, 8, 250, 64, 19];
var VAL5 = [125000, 48000, 7500, 230000, 91000, 12000, 66000, 3000, 150000, 87000];
var SALDO5 = [300, -120, 45, -80, 1000, 0, -15, 260, 75, -400];
var PROD6 = [["Caneta", "Papelaria", 3.5], ["Mochila", "Escolar", 120], ["Caderno", "Papelaria", 22.9], ["Régua", "Escolar", 4], ["Estojo", "Escolar", 35],
  ["Grampeador", "Escritório", 48], ["Lápis", "Papelaria", 1.2], ["Agenda", "Escritório", 59.9], ["Cola", "Papelaria", 7.5], ["Tesoura", "Escritório", 15]];
var EVT6 = [["Feira de Ciências", SER(2026, 9, 18)], ["Olimpíada de Matemática", SER(2026, 5, 7)], ["Semana da Indústria", SER(2026, 11, 23)], ["Visita técnica", SER(2026, 3, 12)],
  ["Formatura", SER(2026, 12, 15)], ["Gincana", SER(2026, 8, 2)], ["Palestra NR-12", SER(2026, 4, 28)], ["Workshop de Excel", SER(2026, 10, 9)], ["Torneio de robótica", SER(2026, 6, 20)]];
var VEN6 = [["Lia", "Suzano", 4200], ["Ravi", "Santos", 3100], ["Bia", "Mogi", 5800], ["Davi", "Suzano", 2700], ["Nina", "Campinas", 6100], ["Caio", "Santos", 4900],
  ["Leo", "Mogi", 1500], ["Malu", "Campinas", 3300], ["Theo", "Suzano", 5100], ["Gael", "Santos", 2200], ["Luna", "Mogi", 3900], ["Enzo", "Campinas", 4400]];
var DUP7 = [[201, "Luva", "M"], [202, "Óculos", "U"], [201, "Luva", "M"], [203, "Capacete", "G"], [204, "Bota", "42"], [202, "Óculos", "U"], [205, "Protetor", "U"],
  [204, "Bota", "42"], [206, "Avental", "G"], [201, "Luva", "M"], [207, "Máscara", "U"], [208, "Colete", "M"]];
var COD7 = [[310, "Torno", "Lote A"], [311, "Fresa", "Lote A"], [310, "Torno", "Lote B"], [312, "Prensa", "Lote A"], [311, "Fresa", "Lote C"], [313, "Serra", "Lote B"],
  [310, "Torno", "Lote C"], [314, "Retífica", "Lote A"], [312, "Prensa", "Lote B"], [315, "Furadeira", "Lote C"]];
var NOM7 = ["Pedro", "Clara", "Pedro", "Lucas", "Marina", "Clara", "Igor", "Lucas", "Pedro", "Rita", "Marina", "Otto", "Igor", "Vera", "Clara", "Rita", "Saulo", "Otto", "Tânia", "Pedro"];
var UF8 = [["Loja Centro", "SP", 820], ["Loja Praia", "RJ", 450], ["Loja Norte", "SP", 300], ["Loja Sul", "PR", 990], ["Loja Leste", "SP", 610], ["Loja Serra", "MG", 275],
  ["Loja Porto", "RJ", 700], ["Loja Vale", "SP", 150], ["Loja Lago", "MG", 530], ["Loja Ilha", "SC", 880], ["Loja Mar", "SP", 495], ["Loja Sol", "PR", 505]];
var GEN8 = [["Hugo", "TI", 31], ["Ana", "RH", 25], ["Caio", "TI", 40], ["Lara", "Vendas", 22], ["João", "RH", 47], ["Nina", "TI", 29], ["Téo", "TI", 28],
  ["Iara", "RH", 33], ["Bento", "Vendas", 51], ["Sofia", "TI", 45], ["Rui", "TI", 30], ["Bia", "Vendas", 38]];

// ---------------------------------------------------------------- os 24 obstáculos (fim = última linha usada, contando o cabeçalho na linha 4)
var OBST = [
  // 1 · PREENCHER
  { e: 0, fim: 29, t: "Numere de 1 a 25 a coluna Nº (B5:B29), ao lado dos nomes.", keys: ["1 e 2", "Selecionar", "Duplo clique na alça"],
    monta: function (H) { H.cab("B4:C4", ["Nº", "NOME"]); H.r("B5").values = [[1]]; H.r("C5:C29").values = col(NOMES); H.grade("B5:C29");
      H.cf("B5:B29", "=B5=\"\"", PEND); H.cf("B5:B29", "=B5=ROW()-ROW(B$4)", OK); H.r("B5:B29").format.horizontalAlignment = "Center"; },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "B5:B29"); return r.values.every(function (l, i) { return num(l[0]) === i + 1; }); } },
  { e: 0, fim: 24, t: "Escreva Pendente em TODAS as células C5:C24 de uma vez só.", keys: ["Selecionar C5:C24", "Pendente", "Ctrl", "Enter"],
    monta: function (H) { H.cab("B4:C4", ["PEDIDO", "STATUS"]); H.r("B5:B24").values = col(Array.from({ length: 20 }, function (x, i) { return 1001 + i; })); H.grade("B5:C24");
      H.cf("C5:C24", "=C5=\"\"", PEND); H.cf("C5:C24", "=LOWER(C5)=\"pendente\"", OK); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "C5:C24"); return r.values.every(function (l) { return semAcento(l[0]) === "pendente"; }); } },
  { e: 0, fim: 20, t: "Copie a fórmula de D5 para D6:D20 sem arrastar.", keys: ["Selecionar D5:D20", "Ctrl", "D"],
    monta: function (H) { H.cab("B4:D4", ["QTD", "PREÇO", "TOTAL"]);
      H.r("B5:C20").values = Array.from({ length: 16 }, function (x, i) { return [(i % 5) + 1, 10 + i * 3]; });
      H.r("D5").formulasR1C1 = [["=RC[-2]*RC[-1]"]]; H.r("C5:D20").numberFormat = Array(16).fill(["\"R$\" #,##0.00", "\"R$\" #,##0.00"]); H.grade("B5:D20");
      H.cf("D5:D20", "=D5=\"\"", PEND); H.cf("D5:D20", "=ISFORMULA(D5)", OK); H.barra("D5:D20", "#5B9BD5"); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "D6:D20", "formulasR1C1"); return r.formulasR1C1.every(function (l) { return String(l[0]).replace(/\s/g, "").toUpperCase() === "=RC[-2]*RC[-1]"; }); } },
  // 2 · SÉRIES
  { e: 1, fim: 24, t: "Preencha B5:B24 de 5 em 5: 5, 10, 15... até 100.", keys: ["5 e 10", "Selecionar", "Arrastar a alça"],
    monta: function (H) { H.cab("B4:C4", ["SENHA", "GUICHÊ"]); H.r("B5").values = [[5]]; H.r("C5:C24").values = col(Array.from({ length: 20 }, function (x, i) { return "Guichê " + ((i % 4) + 1); }));
      H.grade("B5:C24"); H.cf("B5:B24", "=B5=\"\"", PEND); H.cf("B5:B24", "=B5=(ROW()-ROW(B$4))*5", OK); H.barra("B5:B24", "#0B6E6E"); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "B5:B24"); return r.values.every(function (l, i) { return num(l[0]) === 5 * (i + 1); }); } },
  { e: 1, fim: 16, t: "Preencha B5:B16 com os meses abreviados: jan, fev, mar... dez.", keys: ["Arrastar a alça"],
    monta: function (H) { H.cab("B4:C4", ["MÊS", "META (peças)"]); H.r("B5").values = [["jan"]];
      H.r("C5:C16").values = col([120, 135, 150, 140, 160, 175, 170, 185, 190, 200, 210, 240]); H.grade("B5:C16");
      H.cf("B5:B16", "=B5=\"\"", PEND); H.cf("B5:B16", "=B5<>\"\"", OK); H.barra("C5:C16", "#0B6E6E"); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "B5:B16"); return r.values.every(function (l, i) { return semAcento(l[0]).slice(0, 3) === MESES3[i]; }); } },
  { e: 1, fim: 16, t: "Preencha B5:B16 com o dia 10 de CADA MÊS de 2027 (10/01, 10/02, 10/03...).", keys: ["Preencher", "Série", "Unidade: Mês"],
    monta: function (H) { H.cab("B4:C4", ["VENCIMENTO", "PARCELA"]); H.r("B5").values = [[SER(2027, 1, 10)]];
      H.r("B5:B16").numberFormat = Array(12).fill(["ddd dd/mm/yyyy"]); H.r("C5:C16").values = col(Array.from({ length: 12 }, function (x, i) { return (i + 1) + "/12"; }));
      H.grade("B5:C16"); H.cf("B5:B16", "=B5=\"\"", PEND); H.cf("B5:B16", "=AND(B5<>\"\",DAY(B5)=10)", OK); H.cf("B5:B16", "=AND(B5<>\"\",DAY(B5)<>10)", RUIM); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "B5:B16"); return r.values.every(function (l, i) { return num(l[0]) === SER(2027, i + 1, 10); }); } },
  // 3 · VAZIOS
  { e: 2, fim: 18, t: "Complete os vazios do SETOR (B5:B18): cada um repete o setor de cima.", keys: ["F5", "Especial", "Vazios", "=", "↑", "Ctrl", "Enter"],
    monta: function (H) { H.cab("B4:C4", ["SETOR", "FUNCIONÁRIO"]); H.r("B5:C18").values = SET3.map(function (s, i) { return [s, NOMES[i]]; }); H.grade("B5:C18");
      H.cf("B5:B18", "=B5=\"\"", RUIM); H.cf("B5:B18", "=B5=\"TI\"", ["#DCE6F2", "#1F3A5F"], 5); H.cf("B5:B18", "=B5=\"RH\"", ["#F2DCDB", "#7A1F2B"], 5);
      H.cf("B5:B18", "=B5=\"Vendas\"", ["#EBF1DE", "#4F6228"], 5); H.cf("B5:B18", "=B5=\"Compras\"", ["#FDE9D9", "#B5651D"], 5); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "B5:B18"), u = ""; return r.values.every(function (l, i) { if (SET3[i]) u = SET3[i]; return l[0] === u; }); } },
  { e: 2, fim: 20, t: "Coloque 0 em TODAS as vendas vazias (C5:C20) de uma vez.", keys: ["F5", "Especial", "Vazios", "0", "Ctrl", "Enter"],
    monta: function (H) { H.cab("B4:C4", ["PRODUTO", "VENDAS"]); H.r("B5:C20").values = VEND3.map(function (v, i) { return ["Item " + (i + 1), v]; }); H.grade("B5:C20");
      H.cf("C5:C20", "=C5=\"\"", RUIM); H.cf("C5:C20", "=AND(C5<>\"\",C5=0)", PEND); H.barra("C5:C20", "#A0442F"); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "C5:C20"); return r.values.every(function (l, i) { return num(l[0]) === (VEND3[i] === "" ? 0 : VEND3[i]); }); } },
  { e: 2, fim: 22, t: "Exclua as LINHAS vazias da tabela (B5:C22), sem deixar buracos.", keys: ["F5", "Especial", "Vazios", "Ctrl", "-", "Linha inteira"],
    monta: function (H) { H.cab("B4:C4", ["ITEM", "QTD"]); H.r("B5:C22").values = ITENS3; H.grade("B5:C22");
      H.cf("B5:C22", "=AND($B5=\"\",$C5=\"\",COUNTA($B5:$C$22)>0)", RUIM); H.barra("C5:C22", "#A0442F"); },
    confere: async function (H, ctx) { var esp = ITENS3.filter(function (l) { return l[0]; }); while (esp.length < 18) esp.push(["", ""]); return tabela(H, ctx, "B5:C22", esp); } },
  // 4 · COLAR ESPECIAL I
  { e: 3, fim: 14, t: "Transponha a tabela B4:C10 (em pé) para DEITADA a partir de B13.", keys: ["Ctrl", "C", "·", "Ctrl", "Alt", "V", "Transpor"],
    monta: function (H) { H.r("B4:C10").values = TRANSP; H.cab("B4:C4", TRANSP[0]); H.grade("B5:C10"); H.barra("C5:C10", "#5B2C83");
      H.alvo("B13:H14", "Cole aqui, deitada ▼"); H.cf("B13:H14", "=B13<>\"\"", OK); },
    confere: async function (H, ctx) { return tabela(H, ctx, "B13:H14", [TRANSP.map(function (l) { return l[0]; }), TRANSP.map(function (l) { return l[1]; })]); } },
  { e: 3, fim: 14, t: "Cole só os VALORES de D5:D14 em F5:F14 (sem levar as fórmulas).", keys: ["Ctrl", "C", "·", "Ctrl", "Alt", "V", "Valores"],
    monta: function (H) { H.cab("B4:D4", ["QTD", "PREÇO", "TOTAL"]); H.cab("F4", ["TOTAL FIXO"], "#D9A441");
      H.r("B5:C14").values = Array.from({ length: 10 }, function (x, i) { return [i + 3, 7 * (i + 2)]; });
      H.r("D5:D14").formulasR1C1 = Array(10).fill(["=RC[-2]*RC[-1]"]); H.grade("B5:D14"); H.alvo("F5:F14");
      H.cf("F5:F14", "=ISFORMULA(F5)", RUIM); H.cf("F5:F14", "=AND(F5<>\"\",NOT(ISFORMULA(F5)))", OK); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "F5:F14", "values,formulas"); return semFormula(r) && r.values.every(function (l, i) { return num(l[0]) === (i + 3) * 7 * (i + 2); }); } },
  { e: 3, fim: 9, t: "Copie só a FORMATAÇÃO do cabeçalho dourado B4:D4 para F4:H4 (o texto de F4:H4 não muda).", keys: ["Ctrl", "C", "·", "Ctrl", "Alt", "V", "Formatos"],
    monta: function (H) { var c = H.cab("B4:D4", ["NOME", "TURMA", "NOTA"], "#D9A441"); c.format.font.color = "#001838"; c.format.font.size = 12;
      H.r("B5:D9").values = [["Ana", "T1", 9.5], ["Caio", "T2", 7], ["Iara", "T1", 8.5], ["Nina", "T3", 6], ["Téo", "T2", 10]]; H.grade("B5:D9");
      H.r("F4:H4").values = [["CÓDIGO", "PEÇA", "SALA"]]; H.r("F5:H9").values = [[101, "Ânfora", "Egito"], [102, "Busto", "Roma"], [103, "Vaso", "Grécia"], [104, "Elmo", "Grécia"], [105, "Taça", "Pérsia"]];
      H.grade("F5:H9"); H.escala("D5:D9", "#F8696B", "#63BE7B"); },
    confere: async function (H, ctx) {
      var cs = ["F4", "G4", "H4"].map(function (a) { var x = H.r(a); x.load("values"); x.format.fill.load("color"); x.format.font.load("bold,color,size"); return x; });
      await ctx.sync(); // Colar Formatos leva também a cor e o tamanho da letra (pintar à mão não leva)
      return cs.every(function (x, i) { return String(x.format.fill.color).toUpperCase() === "#D9A441" && x.format.font.bold && String(x.format.font.color).toUpperCase() === "#001838" && x.format.font.size === 12 && x.values[0][0] === ["CÓDIGO", "PEÇA", "SALA"][i]; }); } },
  // 5 · COLAR ESPECIAL II
  { e: 4, fim: 14, t: "Some 50 a todo o ESTOQUE (B5:B14), sem fórmula.", keys: ["50", "Ctrl", "C", "·", "Ctrl", "Alt", "V", "Adição"],
    monta: function (H) { H.cab("B4:C4", ["ESTOQUE", "PEÇA"]); H.r("B5:B14").values = col(EST5); H.r("C5:C14").values = col(NOMES.slice(0, 10).map(function (n) { return "Peça de " + n; }));
      H.grade("B5:C14"); H.barra("B5:B14", "#7A1F2B"); H.cf("B5:B14", "=ISFORMULA(B5)", RUIM); H.cf("B5:B14", "=B5<50", PEND, 3);
      H.alvo("E5", "rascunho ▼"); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "B5:B14", "values,formulas"); return semFormula(r) && r.values.every(function (l, i) { return num(l[0]) === EST5[i] + 50; }); } },
  { e: 4, fim: 14, t: "Converta C5:C14 para MILHARES: divida tudo por 1000, sem fórmula.", keys: ["1000", "Ctrl", "C", "·", "Ctrl", "Alt", "V", "Divisão"],
    monta: function (H) { H.cab("B4:C4", ["FILIAL", "VALOR (R$ mil)"]); H.r("B5:C14").values = VAL5.map(function (v, i) { return ["Filial " + (i + 1), v]; });
      H.r("C5:C14").numberFormat = Array(10).fill(["#,##0.0"]); H.grade("B5:C14"); H.barra("C5:C14", "#7A1F2B");
      H.cf("C5:C14", "=ISFORMULA(C5)", RUIM); H.cf("C5:C14", "=C5>=1000", PEND, 3); H.alvo("E5", "rascunho ▼"); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "C5:C14", "values,formulas"); return semFormula(r) && r.values.every(function (l, i) { return Math.abs(num(l[0]) - VAL5[i] / 1000) < 1e-9; }); } },
  { e: 4, fim: 14, t: "Inverta o sinal de todo o SALDO (D5:D14), sem fórmula.", keys: ["-1", "Ctrl", "C", "·", "Ctrl", "Alt", "V", "Multiplicação"],
    monta: function (H) { H.cab("B4:D4", ["CONTA", "TIPO", "SALDO"]); H.r("B5:B14").values = col(NOMES.slice(0, 10));
      H.r("C5:C14").values = col(["corrente", "poupança", "corrente", "corrente", "salário", "poupança", "corrente", "salário", "corrente", "poupança"]);
      H.r("D5:D14").values = col(SALDO5); H.r("D5:D14").numberFormat = Array(10).fill(["\"R$\" #,##0;[Red]-\"R$\" #,##0"]); H.grade("B5:D14"); H.barra("D5:D14", "#2E9E5B");
      H.cf("D5:D14", "=ISFORMULA(D5)", RUIM); H.alvo("F5", "rascunho ▼"); },
    confere: async function (H, ctx) { var r = await ler(H, ctx, "D5:D14", "values,formulas"); return semFormula(r) && r.values.every(function (l, i) { return num(l[0]) === -SALDO5[i] || (SALDO5[i] === 0 && num(l[0]) === 0); }); } },
  // 6 · CLASSIFICAR
  { e: 5, fim: 14, t: "Classifique a tabela pelo PREÇO, do menor para o maior (as linhas não podem se separar).", keys: ["Clicar no PREÇO", "Dados", "Classificar de A a Z"],
    monta: function (H) { H.cab("B4:D4", ["PRODUTO", "CATEGORIA", "PREÇO"]); H.r("B5:D14").values = PROD6; H.r("D5:D14").numberFormat = Array(10).fill(["\"R$\" #,##0.00"]);
      H.grade("B5:D14"); H.escala("D5:D14", "#63BE7B", "#F8696B"); H.cf("D6:D14", "=AND(D6<>\"\",D6<D5)", RUIM); },
    confere: async function (H, ctx) { return tabela(H, ctx, "B5:D14", PROD6.slice().sort(function (a, b) { return a[2] - b[2]; })); } },
  { e: 5, fim: 13, t: "Classifique pela DATA, da mais recente para a mais antiga.", keys: ["Dados", "Classificar de Z a A"],
    monta: function (H) { H.cab("B4:C4", ["EVENTO", "DATA"]); H.r("B5:C13").values = EVT6; H.r("C5:C13").numberFormat = Array(9).fill(["dd/mmm/yyyy"]);
      H.grade("B5:C13"); H.escala("C5:C13", "#F2F2F2", "#4F6228"); H.cf("C6:C13", "=C6>C5", RUIM); },
    confere: async function (H, ctx) { return tabela(H, ctx, "B5:C13", EVT6.slice().sort(function (a, b) { return b[1] - a[1]; })); } },
  { e: 5, fim: 16, t: "Classifique por CIDADE (A a Z) e, na mesma cidade, VALOR do maior para o menor.", keys: ["Dados", "Classificar", "Adicionar Nível"],
    monta: function (H) { H.cab("B4:D4", ["VENDEDOR", "CIDADE", "VALOR"]); H.r("B5:D16").values = VEN6; H.r("D5:D16").numberFormat = Array(12).fill(["\"R$\" #,##0"]);
      H.grade("B5:D16"); H.barra("D5:D16", "#4F6228");
      H.cf("C5:C16", "=C5=\"Campinas\"", ["#DCE6F2", "#1F3A5F"], 5); H.cf("C5:C16", "=C5=\"Mogi\"", ["#EBF1DE", "#4F6228"], 5);
      H.cf("C5:C16", "=C5=\"Santos\"", ["#FDE9D9", "#B5651D"], 5); H.cf("C5:C16", "=C5=\"Suzano\"", ["#E4DFEC", "#5B2C83"], 5); },
    confere: async function (H, ctx) { return tabela(H, ctx, "B5:D16", VEN6.slice().sort(function (a, b) { return cmpTxt(a[1], b[1]) || b[2] - a[2]; })); } },
  // 7 · DUPLICATAS
  { e: 6, fim: 16, t: "Remova as linhas repetidas da tabela B4:D16 (fica a 1ª de cada).", keys: ["Dados", "Remover Duplicatas", "OK"],
    monta: function (H) { H.cab("B4:D4", ["CÓDIGO", "EPI", "TAMANHO"]); H.r("B5:D16").values = DUP7; H.grade("B5:D16");
      H.cf("B5:D16", "=AND($B5<>\"\",COUNTIFS($B$5:$B$16,$B5,$C$5:$C$16,$C5,$D$5:$D$16,$D5)>1)", RUIM); },
    confere: async function (H, ctx) { var esp = primeiros(DUP7, function (l) { return l.join("|"); }); while (esp.length < 12) esp.push(["", "", ""]); return tabela(H, ctx, "B5:D16", esp); } },
  { e: 6, fim: 14, t: "Remova as repetições olhando SÓ a coluna CÓDIGO (fica a 1ª ocorrência de cada código).", keys: ["Dados", "Remover Duplicatas", "Só CÓDIGO"],
    monta: function (H) { H.cab("B4:D4", ["CÓDIGO", "MÁQUINA", "LOTE"]); H.r("B5:D14").values = COD7; H.grade("B5:D14"); H.repetidos("B5:B14"); },
    confere: async function (H, ctx) { var esp = primeiros(COD7, function (l) { return l[0]; }); while (esp.length < 10) esp.push(["", "", ""]); return tabela(H, ctx, "B5:D14", esp); } },
  { e: 6, fim: 24, t: "Deixe cada nome UMA vez só na lista B5:B24.", keys: ["Dados", "Remover Duplicatas"],
    monta: function (H) { H.cab("B4", ["INSCRITOS"]); H.r("B5:B24").values = col(NOM7); H.grade("B5:B24"); H.repetidos("B5:B24"); },
    confere: async function (H, ctx) { var esp = primeiros(NOM7, function (x) { return x; }).map(function (x) { return [x]; }); while (esp.length < 20) esp.push([""]); return tabela(H, ctx, "B5:B24", esp); } },
  // 8 · FILTRAR (cada bloco é uma Tabela do Excel, com o seu próprio filtro)
  { e: 7, fim: 16, t: "Mostre só as lojas de SP (as outras ficam escondidas, não apagadas).", keys: ["Clicar em UF", "Alt", "↓", "Só SP"],
    monta: function (H) { H.tabelaExcel("B4:D16", ["LOJA", "UF", "VENDAS"], UF8, "TableStyleMedium2"); H.barra("D5:D16", "#2E75B6");
      H.cf("C5:C16", "=C5=\"SP\"", ["#DDEBF7", "#1F3A5F"], 5); },
    confere: async function (H, ctx) { return filtrado(H, ctx, UF8, function (d) { return d[1] === "SP"; }); } },
  { e: 7, fim: 16, t: "Mostre só as lojas com VENDAS maiores que 500.", keys: ["Clicar em VENDAS", "Alt", "↓", "Filtros de Número", "É Maior do que"],
    monta: function (H) { H.tabelaExcel("B4:D16", ["LOJA", "UF", "VENDAS"], UF8, "TableStyleMedium4"); H.escala("D5:D16", "#F8696B", "#63BE7B"); },
    confere: async function (H, ctx) { return filtrado(H, ctx, UF8, function (d) { return d[2] > 500; }); } },
  { e: 7, fim: 16, t: "Mostre só quem é do setor TI E tem 30 anos ou mais.", keys: ["Filtrar SETOR", "Filtrar IDADE", "Maior ou igual a"],
    monta: function (H) { H.tabelaExcel("B4:D16", ["NOME", "SETOR", "IDADE"], GEN8, "TableStyleMedium7"); H.barra("D5:D16", "#B5651D");
      H.cf("C5:C16", "=C5=\"TI\"", ["#DCE6F2", "#1F3A5F"], 5); },
    confere: async function (H, ctx) { return filtrado(H, ctx, GEN8, function (d) { return d[1] === "TI" && d[2] >= 30; }); } }
];
var NIVEIS = [["COM DICA", 0], ["MEIA DICA", 1], ["SEM DICA", 2]];
var INICIO = 5; // primeira linha de bloco (linhas 1 a 3 = placar congelado)

return function pista(c) {
  var CH = "palco_pista2_" + PALCO.S.usuario;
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
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button>' + (niv[1] && O.keys.join("") !== "?" ? '<button class="sec" id="btDica">💡 DICA (−1 ⭐)</button>' : "") + '<button class="sec" id="btPula">PULAR ▶</button></div>' +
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
      if (!criada) { await PALCO.aba("PISTA NINJA"); criada = true; prox = INICIO; await cabecalho(); }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("PISTA NINJA"); await ctx.sync();
        if (v.isNullObject) { ctx.workbook.worksheets.add("PISTA NINJA"); await ctx.sync(); prox = INICIO; await cabecalho(); } else { v.activate(); await ctx.sync(); } });
      var reusa = bases[k] != null && estr[k] == null;
      if (reusa) {
        await Excel.run(async function (ctx) {
          var ws = ctx.workbook.worksheets.getItem("PISTA NINJA");
          base = bases[k]; off = base - 1;
          var ban = ws.getRange("B" + base + ":I" + base); ban.format.fill.color = COR[O.e];
          ws.getRange("I" + base).values = [["⏳ valendo"]];
          ws.getRange("B" + (base + 4)).select();
          await ctx.sync();
        });
      } else await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA");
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA");
        if (await O.confere(kit(ws, off, O.e, k), ctx)) await vence();
      });
    }, 700);
  }

  async function cabecalho() {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem("PISTA NINJA");
      ws.showGridlines = false;
      ws.getRange("A:A").format.columnWidth = 14; ws.getRange("B:I").format.columnWidth = 92;
      var t = ws.getRange("B1:I3"); t.format.fill.color = "#001838";
      ws.getRange("B1").values = [["🥷 PISTA NINJA · ENCONTRO 03"]]; ws.getRange("B1").format.font.size = 18; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#D9A441";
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA");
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
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA"), b = prox;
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
    document.getElementById("m").textContent = ok ? "Gravado! O Desafio TESSELAS está liberado." : "Guardado para enviar depois.";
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
