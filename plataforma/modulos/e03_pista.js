// PALCO EXCEL · Encontro 03 · PISTA NINJA
// 8 estações × 3 obstáculos: COM DICA (todas as teclas) · MEIA DICA (só a 1ª) · SEM DICA (a dica custa 1 estrela).
// Cada obstáculo monta a aba PISTA NINJA e a plataforma confere sozinha quando o aluno vence.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt, SER = PALCO.serial;
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function num(v) { return typeof v === "number" ? v : (v === "" || v == null ? NaN : Number(String(v).replace(",", "."))); }
function igual(a, b) { return typeof b === "number" ? Math.abs(num(a) - b) < 1e-6 : semAcento(a) === semAcento(b); }
function cmpTxt(a, b) { return String(a).localeCompare(String(b), "pt", { sensitivity: "base" }); }
async function ler(ws, ctx, end, props) { var r = ws.getRange(end).load(props || "values"); await ctx.sync(); return r; }
// confere uma tabela inteira (valores) contra o esperado
async function tabela(ws, ctx, end, esp) {
  var r = await ler(ws, ctx, end);
  return r.values.every(function (l, i) { return l.every(function (v, j) { return igual(v, esp[i][j]); }); });
}
// linhas 5.. ocultas exatamente onde a condição é falsa (filtro)
async function filtrado(ws, ctx, dados, fica) {
  var ls = dados.map(function (d, i) { var x = ws.getRange((5 + i) + ":" + (5 + i)); x.load("rowHidden"); return x; });
  await ctx.sync();
  return ls.every(function (x, i) { return x.rowHidden === !fica(dados[i]); });
}
function semFormula(r) { return r.formulas.every(function (l) { return l.every(function (f) { return String(f).charAt(0) !== "="; }); }); }
function col(v) { return v.map(function (x) { return [x]; }); }
function cab(ws, end, nomes) { var c = ws.getRange(end); c.values = [nomes]; c.format.font.bold = true; return c; }

var NOMES = ["Ana", "Bruno", "Caio", "Duda", "Edu", "Fábio", "Gabi", "Hugo", "Iara", "João", "Kaique", "Lara", "Mário", "Nina", "Otávio", "Paula", "Rafa",
  "Sofia", "Téo", "Ugo", "Vivi", "Wesley", "Yara", "Zeca", "Alice"];
var MESES3 = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// ---------------------------------------------------------------- dados fixos dos obstáculos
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
function primeiros(lista, chave) { var vistos = {}; return lista.filter(function (l) { var k = chave(l); if (vistos[k]) return false; vistos[k] = 1; return true; }); }

var ESTACOES = ["PREENCHER", "SÉRIES", "VAZIOS", "COLAR ESPECIAL I", "COLAR ESPECIAL II", "CLASSIFICAR", "DUPLICATAS", "FILTRAR"];
var OBST = [
  // 1 · PREENCHER
  { e: 0, t: "Numere de 1 a 25 a coluna Nº (B5:B29), ao lado dos nomes.", keys: ["1 e 2", "Selecionar", "Duplo clique na alça"],
    monta: function (ws) { cab(ws, "B4:C4", ["Nº", "NOME"]); ws.getRange("B5").values = [[1]]; ws.getRange("C5:C29").values = col(NOMES); },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "B5:B29"); return r.values.every(function (l, i) { return num(l[0]) === i + 1; }); } },
  { e: 0, t: "Escreva Pendente em TODAS as células C5:C24 de uma vez só.", keys: ["Selecionar C5:C24", "Pendente", "Ctrl", "Enter"],
    monta: function (ws) { cab(ws, "B4:C4", ["PEDIDO", "STATUS"]); ws.getRange("B5:B24").values = col(Array.from({ length: 20 }, function (x, i) { return 1001 + i; })); },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "C5:C24"); return r.values.every(function (l) { return semAcento(l[0]) === "pendente"; }); } },
  { e: 0, t: "Copie a fórmula de D5 para D6:D20 sem arrastar.", keys: ["Selecionar D5:D20", "Ctrl", "D"],
    monta: function (ws) { cab(ws, "B4:D4", ["QTD", "PREÇO", "TOTAL"]);
      ws.getRange("B5:C20").values = Array.from({ length: 16 }, function (x, i) { return [(i % 5) + 1, 10 + i * 3]; });
      ws.getRange("D5").formulasR1C1 = [["=RC[-2]*RC[-1]"]]; },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "D6:D20", "formulasR1C1"); return r.formulasR1C1.every(function (l) { return String(l[0]).replace(/\s/g, "").toUpperCase() === "=RC[-2]*RC[-1]"; }); } },
  // 2 · SÉRIES
  { e: 1, t: "Preencha B5:B24 de 5 em 5: 5, 10, 15... até 100.", keys: ["5 e 10", "Selecionar", "Arrastar a alça"],
    monta: function (ws) { cab(ws, "B4", ["SENHA"]); ws.getRange("B5").values = [[5]]; },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "B5:B24"); return r.values.every(function (l, i) { return num(l[0]) === 5 * (i + 1); }); } },
  { e: 1, t: "Preencha B5:B16 com os meses abreviados: jan, fev, mar... dez.", keys: ["Arrastar a alça"],
    monta: function (ws) { cab(ws, "B4", ["MÊS"]); ws.getRange("B5").values = [["jan"]]; },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "B5:B16"); return r.values.every(function (l, i) { return semAcento(l[0]).slice(0, 3) === MESES3[i]; }); } },
  { e: 1, t: "Preencha B5:B16 com o dia 10 de CADA MÊS de 2027 (10/01, 10/02, 10/03...).", keys: ["Preencher", "Série", "Unidade: Mês"],
    monta: function (ws) { cab(ws, "B4", ["VENCIMENTO"]); ws.getRange("B5").values = [[SER(2027, 1, 10)]]; ws.getRange("B5:B16").numberFormat = Array(12).fill(["dd/mm/yyyy"]); },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "B5:B16"); return r.values.every(function (l, i) { return num(l[0]) === SER(2027, i + 1, 10); }); } },
  // 3 · VAZIOS
  { e: 2, t: "Complete os vazios do SETOR (B5:B18): cada um repete o setor de cima.", keys: ["F5", "Especial", "Vazios", "=", "↑", "Ctrl", "Enter"],
    monta: function (ws) { cab(ws, "B4:C4", ["SETOR", "FUNCIONÁRIO"]); ws.getRange("B5:C18").values = SET3.map(function (s, i) { return [s, NOMES[i]]; }); },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "B5:B18"), u = ""; return r.values.every(function (l, i) { if (SET3[i]) u = SET3[i]; return l[0] === u; }); } },
  { e: 2, t: "Coloque 0 em TODAS as vendas vazias (C5:C20) de uma vez.", keys: ["F5", "Especial", "Vazios", "0", "Ctrl", "Enter"],
    monta: function (ws) { cab(ws, "B4:C4", ["PRODUTO", "VENDAS"]); ws.getRange("B5:C20").values = VEND3.map(function (v, i) { return ["Item " + (i + 1), v]; }); },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "C5:C20"); return r.values.every(function (l, i) { return num(l[0]) === (VEND3[i] === "" ? 0 : VEND3[i]); }); } },
  { e: 2, t: "Exclua as LINHAS vazias da tabela (B5:C22), sem deixar buracos.", keys: ["F5", "Especial", "Vazios", "Ctrl", "-", "Linha inteira"],
    monta: function (ws) { cab(ws, "B4:C4", ["ITEM", "QTD"]); ws.getRange("B5:C22").values = ITENS3; },
    confere: async function (ws, ctx) { var esp = ITENS3.filter(function (l) { return l[0]; }); while (esp.length < 18) esp.push(["", ""]); return tabela(ws, ctx, "B5:C22", esp); } },
  // 4 · COLAR ESPECIAL I
  { e: 3, t: "Transponha a tabela B4:C10 (em pé) para DEITADA a partir de B13.", keys: ["Ctrl", "C", "Ctrl", "Alt", "V", "Transpor"],
    monta: function (ws) { ws.getRange("B4:C10").values = TRANSP; ws.getRange("B4:C4").format.font.bold = true; ws.getRange("B12").values = [["Cole aqui ▼"]]; },
    confere: async function (ws, ctx) { return tabela(ws, ctx, "B13:H14", [TRANSP.map(function (l) { return l[0]; }), TRANSP.map(function (l) { return l[1]; })]); } },
  { e: 3, t: "Cole só os VALORES de D5:D14 em F5:F14 (sem levar as fórmulas).", keys: ["Ctrl", "C", "Ctrl", "Alt", "V", "Valores"],
    monta: function (ws) { cab(ws, "B4:D4", ["QTD", "PREÇO", "TOTAL"]); cab(ws, "F4", ["TOTAL FIXO"]);
      ws.getRange("B5:C14").values = Array.from({ length: 10 }, function (x, i) { return [i + 3, 7 * (i + 2)]; });
      ws.getRange("D5:D14").formulasR1C1 = Array(10).fill(["=RC[-2]*RC[-1]"]); },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "F5:F14", "values,formulas"); return semFormula(r) && r.values.every(function (l, i) { return num(l[0]) === (i + 3) * 7 * (i + 2); }); } },
  { e: 3, t: "Copie só a FORMATAÇÃO do cabeçalho B4:D4 para F4:H4 (o texto de F4:H4 não muda).", keys: ["Ctrl", "C", "Ctrl", "Alt", "V", "Formatos"],
    monta: function (ws) { var c = cab(ws, "B4:D4", ["NOME", "TURMA", "NOTA"]); c.format.fill.color = "#001838"; c.format.font.color = "#FFFFFF";
      ws.getRange("F4:H4").values = [["CÓDIGO", "PEÇA", "SALA"]]; },
    confere: async function (ws, ctx) {
      var cs = ["F4", "G4", "H4"].map(function (a) { var x = ws.getRange(a); x.load("values"); x.format.fill.load("color"); x.format.font.load("bold"); return x; });
      await ctx.sync();
      return cs.every(function (x, i) { return String(x.format.fill.color).toUpperCase() === "#001838" && x.format.font.bold && x.values[0][0] === ["CÓDIGO", "PEÇA", "SALA"][i]; }); } },
  // 5 · COLAR ESPECIAL II
  { e: 4, t: "Some 50 a todo o ESTOQUE (B5:B14), sem fórmula.", keys: ["50", "Ctrl", "C", "Ctrl", "Alt", "V", "Adição"],
    monta: function (ws) { cab(ws, "B4", ["ESTOQUE"]); ws.getRange("B5:B14").values = col(EST5); ws.getRange("D4").values = [["(use esta área se precisar) ▼"]]; },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "B5:B14", "values,formulas"); return semFormula(r) && r.values.every(function (l, i) { return num(l[0]) === EST5[i] + 50; }); } },
  { e: 4, t: "Converta C5:C14 para MILHARES: divida tudo por 1000, sem fórmula.", keys: ["1000", "Ctrl", "C", "Ctrl", "Alt", "V", "Divisão"],
    monta: function (ws) { cab(ws, "B4:C4", ["FILIAL", "VALOR (R$)"]); ws.getRange("B5:C14").values = VAL5.map(function (v, i) { return ["Filial " + (i + 1), v]; }); },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "C5:C14", "values,formulas"); return semFormula(r) && r.values.every(function (l, i) { return Math.abs(num(l[0]) - VAL5[i] / 1000) < 1e-9; }); } },
  { e: 4, t: "Inverta o sinal de todo o SALDO (D5:D14), sem fórmula.", keys: ["-1", "Ctrl", "C", "Ctrl", "Alt", "V", "Multiplicação"],
    monta: function (ws) { cab(ws, "B4:D4", ["CONTA", "", "SALDO"]); ws.getRange("B5:B14").values = col(NOMES.slice(0, 10)); ws.getRange("D5:D14").values = col(SALDO5); },
    confere: async function (ws, ctx) { var r = await ler(ws, ctx, "D5:D14", "values,formulas"); return semFormula(r) && r.values.every(function (l, i) { return num(l[0]) === -SALDO5[i] || (SALDO5[i] === 0 && num(l[0]) === 0); }); } },
  // 6 · CLASSIFICAR
  { e: 5, t: "Classifique a tabela pelo PREÇO, do menor para o maior (as linhas não podem se separar).", keys: ["Clicar no PREÇO", "Dados", "Classificar de A a Z"],
    monta: function (ws) { cab(ws, "B4:D4", ["PRODUTO", "CATEGORIA", "PREÇO"]); ws.getRange("B5:D14").values = PROD6; },
    confere: async function (ws, ctx) { return tabela(ws, ctx, "B5:D14", PROD6.slice().sort(function (a, b) { return a[2] - b[2]; })); } },
  { e: 5, t: "Classifique pela DATA, da mais recente para a mais antiga.", keys: ["Dados", "Classificar de Z a A"],
    monta: function (ws) { cab(ws, "B4:C4", ["EVENTO", "DATA"]); ws.getRange("B5:C13").values = EVT6; ws.getRange("C5:C13").numberFormat = Array(9).fill(["dd/mm/yyyy"]); },
    confere: async function (ws, ctx) { return tabela(ws, ctx, "B5:C13", EVT6.slice().sort(function (a, b) { return b[1] - a[1]; })); } },
  { e: 5, t: "Classifique por CIDADE (A a Z) e, na mesma cidade, VALOR do maior para o menor.", keys: ["Dados", "Classificar", "Adicionar Nível"],
    monta: function (ws) { cab(ws, "B4:D4", ["VENDEDOR", "CIDADE", "VALOR"]); ws.getRange("B5:D16").values = VEN6; },
    confere: async function (ws, ctx) { return tabela(ws, ctx, "B5:D16", VEN6.slice().sort(function (a, b) { return cmpTxt(a[1], b[1]) || b[2] - a[2]; })); } },
  // 7 · DUPLICATAS
  { e: 6, t: "Remova as linhas repetidas da tabela B4:D16 (fica a 1ª de cada).", keys: ["Dados", "Remover Duplicatas", "OK"],
    monta: function (ws) { cab(ws, "B4:D4", ["CÓDIGO", "EPI", "TAMANHO"]); ws.getRange("B5:D16").values = DUP7; },
    confere: async function (ws, ctx) { var esp = primeiros(DUP7, function (l) { return l.join("|"); }); while (esp.length < 12) esp.push(["", "", ""]); return tabela(ws, ctx, "B5:D16", esp); } },
  { e: 6, t: "Remova as repetições olhando SÓ a coluna CÓDIGO (fica a 1ª ocorrência de cada código).", keys: ["Dados", "Remover Duplicatas", "Só CÓDIGO"],
    monta: function (ws) { cab(ws, "B4:D4", ["CÓDIGO", "MÁQUINA", "LOTE"]); ws.getRange("B5:D14").values = COD7; },
    confere: async function (ws, ctx) { var esp = primeiros(COD7, function (l) { return l[0]; }); while (esp.length < 10) esp.push(["", "", ""]); return tabela(ws, ctx, "B5:D14", esp); } },
  { e: 6, t: "Deixe cada nome UMA vez só na lista B5:B24.", keys: ["Dados", "Remover Duplicatas"],
    monta: function (ws) { cab(ws, "B4", ["INSCRITOS"]); ws.getRange("B5:B24").values = col(NOM7); },
    confere: async function (ws, ctx) { var esp = primeiros(NOM7, function (x) { return x; }).map(function (x) { return [x]; }); while (esp.length < 20) esp.push([""]); return tabela(ws, ctx, "B5:B24", esp); } },
  // 8 · FILTRAR
  { e: 7, t: "Mostre só as lojas de SP (as outras ficam escondidas, não apagadas).", keys: ["Ctrl", "Shift", "L", "Alt", "↓"],
    monta: function (ws) { cab(ws, "B4:D4", ["LOJA", "UF", "VENDAS"]); ws.getRange("B5:D16").values = UF8; },
    confere: async function (ws, ctx) { return filtrado(ws, ctx, UF8, function (d) { return d[1] === "SP"; }); } },
  { e: 7, t: "Mostre só as lojas com VENDAS maiores que 500.", keys: ["Ctrl", "Shift", "L", "Filtros de Número", "É Maior do que"],
    monta: function (ws) { cab(ws, "B4:D4", ["LOJA", "UF", "VENDAS"]); ws.getRange("B5:D16").values = UF8; },
    confere: async function (ws, ctx) { return filtrado(ws, ctx, UF8, function (d) { return d[2] > 500; }); } },
  { e: 7, t: "Mostre só quem é do setor TI E tem 30 anos ou mais.", keys: ["Ctrl", "Shift", "L", "Filtrar SETOR", "Filtrar IDADE"],
    monta: function (ws) { cab(ws, "B4:D4", ["NOME", "SETOR", "IDADE"]); ws.getRange("B5:D16").values = GEN8; },
    confere: async function (ws, ctx) { return filtrado(ws, ctx, GEN8, function (d) { return d[1] === "TI" && d[2] >= 30; }); } }
];
var NIVEIS = [["COM DICA", 0], ["MEIA DICA", 1], ["SEM DICA", 2]];

return function pista(c) {
  var CH = "palco_pista_" + PALCO.S.usuario;
  var k = 0, est = 0, tempos = [], t0 = 0, dicaUsada = false, feito = false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify({ k: k, est: est, tempos: tempos })); } catch (e) {} }
  function apaga() { try { localStorage.removeItem(CH); } catch (e) {} }
  function total() { return tempos.reduce(function (s, x) { return s + (x || 0); }, 0); }

  function tela() {
    PALCO.paraTudo();
    var O = OBST[k], niv = NIVEIS[k % 3];
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">⭐ ' + est + " de " + OBST.length * 3 + " · total " + fmt(total() * 1000) + '</div><div class="relogio" id="rel">00:00.0</div></div>' +
      '<div class="trilha">' + OBST.map(function (x, i) { return '<i class="' + (i < k ? "feito" : i === k ? "atual" : "") + '"' + (i % 3 === 2 && i < 23 ? ' style="margin-right:6px"' : "") + "></i>"; }).join("") + "</div>" +
      '<div class="caixa obst entra"><div class="etiq">Estação ' + (O.e + 1) + " · " + ESTACOES[O.e] + " · obstáculo " + (k + 1) + "/24 · " + niv[0] + "</div>" +
      '<div class="tarefa">' + esc(O.t) + '</div><div class="teclas" id="tec"></div>' +
      '<div class="dica" id="dq">A aba PISTA NINJA já está pronta. Faça lá: eu confiro sozinho e o relógio para quando você vencer.</div>' +
      '<div class="estrelas" id="est"></div></div>' +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button>' + (niv[1] ? '<button class="sec" id="btDica">💡 DICA (−1 ⭐)</button>' : "") + '<button class="sec" id="btPula">PULAR ▶</button></div>' +
      '<div class="msg" id="m" style="display:none"></div>';
    PALCO.ligaSair();
    PALCO.teclas(document.getElementById("tec"), O.keys, niv[1]);
    document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btPula").onclick = function () { tempos[k] = null; proximo(); };
    var bd = document.getElementById("btDica");
    if (bd) bd.onclick = function () { dicaUsada = true; bd.disabled = true; PALCO.teclas(document.getElementById("tec"), O.keys, 0); };
    dicaUsada = false; feito = false;
    prepara(O);
  }
  async function prepara(O) {
    try {
      await PALCO.aba("PISTA NINJA");
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA");
        var t = ws.getRange("B2"); t.values = [["🥷 OBSTÁCULO " + (k + 1) + " · " + O.t]]; t.format.font.bold = true; t.format.font.color = "#A0442F";
        ws.getRange("B:H").format.columnWidth = 90;
        O.monta(ws);
        ws.getRange("B5").select();
        await ctx.sync();
      });
    } catch (e) { var m = document.getElementById("m"); if (m) { m.style.display = ""; m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; } return; }
    t0 = performance.now();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100);
    PALCO.vigia(async function () {
      if (feito) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PISTA NINJA");
        if (await O.confere(ws, ctx)) vence();
      });
    }, 700);
  }
  function vence() {
    if (feito) return; feito = true;
    var s = (performance.now() - t0) / 1000;
    var e = s < 30 ? 3 : s < 60 ? 2 : 1;
    if (dicaUsada) e = Math.max(1, e - 1);
    est += e; tempos[k] = Math.round(s * 10) / 10;
    PALCO.som("ok");
    PALCO.celebra(document.getElementById("est"), "⭐".repeat(e) + " " + fmt(s * 1000), 1000);
    setTimeout(proximo, 1200);
  }
  function proximo() { k++; salva(); if (k < OBST.length) tela(); else fim(); }

  async function fim() {
    PALCO.paraTudo(); PALCO.som("fim"); apaga();
    var porEst = ESTACOES.map(function (n, i) { return [n, [0, 1, 2].reduce(function (s, j) { return s + (tempos[i * 3 + j] || 0); }, 0)]; });
    var lenta = porEst.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    var vencidos = tempos.filter(function (x) { return x != null; }).length;
    R.innerHTML = PALCO.topo("PISTA <span>CONCLUÍDA</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + fmt(total() * 1000) + '</b><small>TEMPO TOTAL</small></div><div><b>' +
      est + "/72</b><small>ESTRELAS</small></div><div><b>" + vencidos + '/24</b><small>OBSTÁCULOS</small></div></div>' +
      '<div class="etiq" style="margin-top:14px">Tempo por estação</div>' +
      porEst.map(function (p) { return '<div style="font-size:12px;margin-top:6px">' + esc(p[0]) + " · " + fmt(p[1] * 1000) + '</div><div class="barra" style="margin:3px 0"><i style="width:' +
        Math.round(p[1] / Math.max(1, lenta[1]) * 100) + '%"></i></div>'; }).join("") +
      '<div class="msg">Sua estação mais lenta: <b>' + esc(lenta[0]) + "</b>. É ela que você treina primeiro.</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    var ok = await PALCO.registra(c, "pista", { concluida: true, estrelas: est, tempo_s: Math.round(total()), detalhes: { tempos: tempos, lenta: lenta[0] } });
    document.getElementById("m").textContent = ok ? "Gravado! O Desafio TESSELAS está liberado." : "Guardado para enviar depois.";
  }

  var ck = null; try { ck = JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) {}
  if (ck && ck.k > 0 && ck.k < OBST.length) {
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="caixa entra"><div class="etiq">Você parou no obstáculo ' + (ck.k + 1) + " de 24</div>" +
      '<div class="tarefa" style="font-size:16px">⭐ ' + ck.est + ' estrelas até aqui. Continuar de onde parou?</div>' +
      '<div class="linha"><button id="btCont">CONTINUAR ▶</button><button class="sec" id="btZero">RECOMEÇAR</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btCont").onclick = function () { k = ck.k; est = ck.est; tempos = ck.tempos || []; tela(); };
    document.getElementById("btZero").onclick = function () { apaga(); tela(); };
  } else {
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="caixa entra"><div class="etiq">8 estações · 24 obstáculos</div>' +
      '<div class="tarefa" style="font-size:16px">Cada comando aparece 3 vezes: COM DICA (todas as teclas), MEIA DICA (só a 1ª) e SEM DICA.</div>' +
      '<ol class="passos"><li>O relógio de cada obstáculo começa quando a aba PISTA NINJA fica pronta.</li><li>Menos de 30 s = ⭐⭐⭐ · menos de 60 s = ⭐⭐ · depois = ⭐.</li>' +
      '<li>Na MEIA DICA e na SEM DICA, o botão 💡 mostra as teclas, mas custa 1 estrela.</li><li>No fim você vê a sua estação mais lenta.</li></ol>' +
      '<div class="linha"><button id="btGo">LARGAR! ▶</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btGo").onclick = tela;
  }
};
