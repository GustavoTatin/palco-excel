// PALCO EXCEL · Encontro 11 · PROCV, PROCH, PROCX e validação de dados (motor comum: motor.js)
// Etapas: Consulta Relâmpago (aquecimento) · Ache na tabela (10 mágicas) · Pista Ninja · Reflexão · Desafio O Laboratório de Cores (e11_cores.js)
// Aquecimento refeito em 16/12/2026 (pedido do professor, padrão da E07/E08/E13): os comandos NOVOS da aula, uma rodada só, teclas à vista (sem a revisão da E10).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function fx(v, fns, re) { return function (c) { var u = U(); return u.eF(c.f) && u.igual(c.v, v) && [].concat(fns || []).every(function (n) { return u.temFn(c.f, n); }) && (!re || re.test(u.norm(c.f))); }; }
function S(a, m, d) { return PALCO.serial(a, m, d); }
function col(v) { return v.map(function (x) { return [x]; }); }

// ======================================================================= AQUECIMENTO · CONSULTA RELÂMPAGO (os comandos NOVOS da E11, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista, antes dos 10 comandos (padrão da E07/E08/E13: pedido do professor em 12/12/2026; refeito em 16/12/2026).
// A cantina: cardápio em G4:J10, desconto por quantidade (faixas) em L4:M8, acréscimo por tamanho (tabela deitada) em G13:K14 e o balcão em O4:P8.
// Os pedidos 9 a 12 são de validação: a regra é lida da própria célula da resposta (D13 a D16).
// O Excel devolve os limites da validação como fórmula em texto ("=1", "=46388"): numF tira o "=" antes de comparar.
function numF(f) {
  if (typeof f === "number") return f;
  var s = String(f == null ? "" : f).trim().replace(/^=/, "").replace(/\s+/g, "");
  if (/^-?\d+([.,]\d+)?$/.test(s)) return Number(s.replace(",", "."));
  var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s); if (m) return S(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); if (m) return S(+m[3], +m[2], +m[1]);
  m = /^(?:_XLFN\.)?(?:DATE|DATA)\((\d{4})[,;](\d{1,2})[,;](\d{1,2})\)$/i.exec(s); if (m) return S(+m[1], +m[2], +m[3]);
  return NaN;
}
function dvDe(a) { return function (ctx, ws) { var d = ws.getRange(a).dataValidation; d.load("type,rule,prompt,errorAlert"); return d; }; }
var CARD = [["C01", "Pão de queijo", 4.5, 40], ["C02", "Coxinha", 6, 25], ["C03", "Suco natural", 8, 18], ["C04", "Bolo de pote", 9.5, 12], ["C05", "Café", 3, 60], ["C06", "Misto quente", 7.5, 20]];
var AQ = {
  cod: 11, aba: "AQUECIMENTO E11", titulo: "CONSULTA <span>RELÂMPAGO</span>", ic: "🔎", t3: 300, t2: 480, linhas: 40,
  regra1: "Os comandos novos da aula, juntos com o professor: a cantina consulta o cardápio (G4:J10) com PROCV, PROCH e PROCX e defende o balcão com validação de dados. Cada pedido vai na coluna D.",
  dica: "PROCV(o que procurar; tabela travada com F4; coluna; FALSO). VERDADEIRO acha a faixa. PROCH procura na 1ª LINHA. PROCX(o que; onde; o que devolver; se não achar). Validação: Dados › Validação de Dados.",
  apoio: "O balcão (o que procurar) está em O4:P8.",
  monta: async function (ws) {
    function cab(a) { var r = ws.getRange(a); r.format.fill.color = "#001838"; r.format.font.color = "#FFFFFF"; r.format.font.bold = true; }
    function tit(a, t) { var r = ws.getRange(a); r.values = [[t]]; r.format.font.bold = true; r.format.font.color = "#A0442F"; }
    tit("G3", "🍞 CARDÁPIO DA CANTINA"); ws.getRange("G4:J10").values = [["CÓDIGO", "ITEM", "PREÇO", "ESTOQUE"]].concat(CARD); cab("G4:J4");
    ws.getRange("I5:I10").numberFormat = CARD.map(function () { return ["0.00"]; });
    tit("L3", "📶 DESCONTO POR QTD"); ws.getRange("L4:M8").values = [["QTD", "DESCONTO"], [0, 0], [10, 0.05], [20, 0.1], [50, 0.15]]; cab("L4:M4");
    ws.getRange("M5:M8").numberFormat = [["0%"], ["0%"], ["0%"], ["0%"]];
    tit("G12", "↔️ ACRÉSCIMO POR TAMANHO (tabela deitada)"); ws.getRange("G13:K14").values = [["TAMANHO", "P", "M", "G", "GG"], ["ACRÉSCIMO", 0, 1.5, 3, 4.5]];
    cab("G13:G14"); ws.getRange("H13:K13").format.font.bold = true; ws.getRange("H14:K14").numberFormat = [["0.00", "0.00", "0.00", "0.00"]];
    tit("O3", "🧾 BALCÃO (o que procurar)"); ws.getRange("O4:P8").values = [["CÓDIGO", "C03"], ["ITEM", "Café"], ["QTD", 27], ["TAMANHO", "G"], ["CÓDIGO NOVO", "C09"]];
    ws.getRange("O4:O8").format.font.bold = true; ws.getRange("O4:P8").format.fill.color = "#E8EEF6"; ws.getRange("P4:P8").format.horizontalAlignment = "Center";
    ws.getRange("G5:J10").format.fill.color = "#F4F7FB"; ws.getRange("L5:M8").format.fill.color = "#F4F7FB"; ws.getRange("H14:K14").format.fill.color = "#F4F7FB";
    ws.getRange("G:G").format.columnWidth = 78; ws.getRange("H:H").format.columnWidth = 96; ws.getRange("I:M").format.columnWidth = 62; ws.getRange("N:N").format.columnWidth = 14; ws.getRange("O:O").format.columnWidth = 92; ws.getRange("P:P").format.columnWidth = 60;
    ws.getRange("D16").numberFormat = [["dd/mm/yyyy"]];
  },
  pedidos: [[
    { p: "O ITEM do CÓDIGO do balcão (P4): PROCV exato, coluna 2", k: ["=PROCV(", "P4", ";", "G5:J10", ";2;", "FALSO", ")"], ok: fx("Suco natural", "VLOOKUP", /,(FALSE|0)\)$/) },
    { p: "O PREÇO do mesmo código (coluna 3), com o cardápio travado (F4)", k: ["=PROCV(", "P4", ";", "G5:J10", "F4", ";3;0)"], ok: fx(8, "VLOOKUP", /\$G\$5:\$J\$10/) },
    { p: "O ESTOQUE do mesmo código: conte as colunas a partir do CÓDIGO", k: ["=PROCV(", "P4", ";", "$G$5:$J$10", ";4;0)"], ok: fx(18, "VLOOKUP") },
    { p: "O DESCONTO da QTD (P6) pelas faixas L5:M8: PROCV aproximado", k: ["=PROCV(", "P6", ";", "L5:M8", "F4", ";2;", "VERDADEIRO", ")"], ok: fx(0.1, "VLOOKUP", /,2(,TRUE|,1)?\)$/) },
    { p: "O ACRÉSCIMO do TAMANHO (P7) na tabela deitada H13:K14: PROCH, linha 2", k: ["=PROCH(", "P7", ";", "H13:K14", ";2;", "FALSO", ")"], ok: fx(3, "HLOOKUP") },
    { p: "O CÓDIGO do ITEM do balcão (P5): o código está à ESQUERDA, use PROCX", k: ["=PROCX(", "P5", ";", "H5:H10", ";", "G5:G10", ")"], ok: fx("C05", "XLOOKUP") },
    { p: "O ITEM do CÓDIGO NOVO (P8), com \"NÃO CADASTRADO\" se não achar", k: ["=PROCX(", "P8", ";", "G5:G10", ";", "H5:H10", ";", "\"NÃO CADASTRADO\"", ")"], ok: fx("NÃO CADASTRADO", "XLOOKUP") },
    { p: "O VALOR do pedido: QTD (P6) × PREÇO do CÓDIGO (P4) buscado no cardápio", k: ["=", "P6", "*", "PROCV(", "P4", ";", "$G$5:$J$10", ";3;0)"], ok: function (c) { var u = U(); return u.eF(c.f) && /VLOOKUP|XLOOKUP/.test(u.norm(c.f)) && u.igual(c.v, 216); } },
    { p: "Na sua célula: lista suspensa com os ITENS (H5:H10); escolha Misto quente", k: ["Dados", "Validação de Dados", "Lista", "Fonte: H5:H10", "Alt+↓"],
      prep: dvDe("D13"), ok: function (c, q, d) { return String(d.type).toLowerCase() === "list" && U().fonteLista(d) === "H5:H10" && U().igual(c.v, "Misto quente"); } },
    { p: "Na sua célula: o PREÇO do item escolhido em D13 (PROCX)", k: ["=PROCX(", "D13", ";", "H5:H10", ";", "I5:I10", ")"], ok: function (c, q) { var u = U(); return u.eF(c.f) && /XLOOKUP|VLOOKUP/.test(u.norm(c.f)) && /D13/.test(u.norm(c.f)) && u.igual(c.v, 7.5) && u.igual(q("D13").v, "Misto quente"); } },
    { p: "Na sua célula: só números inteiros de 1 a 50, com Mensagem de entrada; depois digite 12", k: ["Validação de Dados", "Número inteiro", "entre 1 e 50", "Mensagem de entrada", "12"],
      prep: dvDe("D15"), ok: function (c, q, d) { try { var w = d.rule.wholeNumber; return String(d.type).toLowerCase() === "wholenumber" && /between/i.test(w.operator) && numF(w.formula1) === 1 && numF(w.formula2) === 50 && d.prompt.showPrompt && String(d.prompt.message || "").trim().length > 0 && c.v === 12; } catch (e) { return false; } } },
    { p: "Na sua célula: só datas a partir de 01/01/2027, com Alerta de erro Parar e mensagem; depois digite 15/01/2027", k: ["Validação de Dados", "Data", "maior ou igual a", "01/01/2027", "Alerta de erro", "Parar", "15/01/2027"],
      prep: dvDe("D16"), ok: function (c, q, d) { try { var r = d.rule.date, a = d.errorAlert; return String(d.type).toLowerCase() === "date" && /^greaterthanorequalto$/i.test(r.operator) && numF(r.formula1) === S(2027, 1, 1) && a.showAlert && /stop/i.test(a.style) && String(a.message || "").trim().length > 0 && c.v === S(2027, 1, 15); } catch (e) { return false; } } }]]
};

// ======================================================================= ACHE NA TABELA (10 mágicas)
var PROD = [["P01", "Caneta", 2.5, 120], ["P02", "Caderno", 18.9, 40], ["P03", "Mochila", 129.9, 8], ["P04", "Lápis", 1.2, 300], ["P05", "Estojo", 24.5, 25], ["P06", "Régua", 3.8, 60]];
var CABP = ["B4:E4", ["CÓDIGO", "PRODUTO", "PREÇO", "ESTOQUE"]];
var Q3 = ["P03", "P01", "P06"];
function achar(c) { for (var i = 0; i < PROD.length; i++) if (PROD[i][0] === c) return PROD[i]; return null; }
var FRETE = [[0, 10], [1, 25], [5, 40], [10, 60]], PESO = [0.5, 1, 3.2, 5, 9.9, 15];
function faixa(t, x) { var r = null; t.forEach(function (l) { if (x >= l[0]) r = l[1]; }); return r; }
var TAM = ["P", "M", "G", "GG"], PTAM = [39.9, 44.9, 49.9, 54.9], QTAM = ["G", "P", "GG", "M"];
var INV = PROD.map(function (p) { return [p[1], p[0]]; }), Q4 = ["P03", "P99", "P05", "P10"];
var MAGICAS = [
  { fim: 10, t: "O PROCV EXATO", antes: [["CÓDIGO", "PRODUTO"], ["P03", "?"], ["P01", "?"]], depois: [["CÓDIGO", "PRODUTO"], ["P03", "Mochila"], ["P01", "Caneta"]],
    ops: ["Usou Ctrl+L e copiou o nome", "=PROCV(o que procurar; tabela; coluna; FALSO)", "Classificou a tabela e foi descendo"], certa: 1,
    keys: ["=PROCV(", "G5", ";", "B5:E10", "F4", ";2;", "FALSO", ")"],
    passos: ["PROCV procura na PRIMEIRA coluna da tabela e devolve outra coluna da mesma linha: =PROCV(G5;$B$5:$E$10;2;FALSO) devolve o produto (coluna 2).", "FALSO (ou 0) quer dizer \"exatamente igual\". Trave a tabela com F4 e desça até H7.", "Código que não existe dá #N/D. Espaço sobrando no código também: \"P03 \" não é \"P03\"."],
    tarefa: "H5:H7 = nome do produto de cada código de G5:G7 (PROCV exato, coluna 2, tabela travada).",
    cab: CABP, vals: [["B5:E10", PROD], ["G4:H4", [["CÓDIGO", "PRODUTO"]]], ["G5:G7", col(Q3)]], alvo: "H5:H7",
    conf: [{ a: "H5:H7", v: function (i) { return achar(Q3[i])[1]; }, fn: "VLOOKUP", re: /,(FALSE|0)\)/ }], sol: { "H5:H7": "=VLOOKUP(G5,$B$5:$E$10,2,FALSE)" } },
  { fim: 10, t: "A COLUNA CERTA E O $", antes: [["CÓDIGO", "PREÇO", "ESTOQUE"], ["P03", "?", "?"]], depois: [["CÓDIGO", "PREÇO", "ESTOQUE"], ["P03", "129,90", "8"]],
    ops: ["Contou as colunas a partir da coluna A da planilha", "Conta a partir da 1ª coluna DA TABELA: preço é 3, estoque é 4", "Usou a letra da coluna (D)"], certa: 1,
    keys: ["=PROCV(", "G5", ";", "B5:E10", "F4", ";3;0)", "·", ";4;0)"],
    passos: ["O número da coluna conta a partir da primeira coluna DA TABELA: CÓDIGO é 1, PRODUTO 2, PREÇO 3, ESTOQUE 4.", "H5 =PROCV(G5;$B$5:$E$10;3;0) e I5 com 4. Selecione H5:I7 e Ctrl+D: os códigos descem, a tabela fica parada.", "Sem o $, a tabela desce ao copiar (B6:E11, B7:E12...) e as últimas linhas começam a dar #N/D."],
    tarefa: "H5:H7 = PREÇO (coluna 3) e I5:I7 = ESTOQUE (coluna 4) de cada código, com a tabela travada.",
    cab: CABP, vals: [["B5:E10", PROD], ["G4:I4", [["CÓDIGO", "PREÇO", "ESTOQUE"]]], ["G5:G7", col(Q3)]], alvo: "H5:I7",
    conf: [{ a: "H5:H7", v: function (i) { return achar(Q3[i])[2]; }, fn: "VLOOKUP", re: /\$B\$\d+:\$E\$\d+/ }, { a: "I5:I7", v: function (i) { return achar(Q3[i])[3]; }, fn: "VLOOKUP", re: /\$B\$\d+:\$E\$\d+/ }],
    sol: { "H5:H7": "=VLOOKUP(G5,$B$5:$E$10,3,0)", "I5:I7": "=VLOOKUP(G5,$B$5:$E$10,4,0)" } },
  { fim: 10, t: "AS FAIXAS (APROXIMADA)", antes: [["PESO", "FRETE"], ["3,2 kg", "?"]], depois: [["PESO", "FRETE"], ["3,2 kg", "25 (faixa de 1 a 5)"]],
    ops: ["Um SE dentro de SE para cada faixa", "PROCV com VERDADEIRO: acha a faixa onde o peso cabe", "PROCV exato com todos os pesos possíveis"], certa: 1,
    keys: ["=PROCV(", "C5", ";", "G5:H8", "F4", ";2;", "VERDADEIRO", ")"],
    passos: ["Com VERDADEIRO (ou sem o 4º argumento), o PROCV para na maior faixa que não passa do valor: 3,2 kg cai na faixa que começa em 1.", "=PROCV(C5;$G$5:$H$8;2;VERDADEIRO) e desça até D10. A tabela de faixas traz só o começo de cada faixa.", "A primeira coluna das faixas PRECISA estar em ordem crescente (0, 1, 5, 10). Fora de ordem, a resposta sai errada sem aviso."],
    tarefa: "D5:D10 = frete de cada pacote pela tabela de faixas G5:H8 (PROCV aproximado).",
    cab: ["B4:D4", ["PACOTE", "PESO (kg)", "FRETE"]], vals: [["B5:C10", PESO.map(function (p, i) { return ["Pacote " + (i + 1), p]; })], ["G4:H4", [["A PARTIR DE (kg)", "FRETE"]]], ["G5:H8", FRETE]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { return faixa(FRETE, PESO[i]); }, fn: "VLOOKUP", re: /,2(,TRUE|,1)?\)/ }], sol: { "D5:D10": "=VLOOKUP(C5,$G$5:$H$8,2,TRUE)" } },
  { fim: 12, t: "PROCH (HORIZONTAL)", antes: [["", "P", "M", "G"], ["PREÇO", "39,90", "44,90", "49,90"]], depois: [["PEDIDO", "TAM.", "PREÇO"], ["Pedido 1", "G", "49,90"]],
    ops: ["Transpôs a tabela para usar o PROCV", "PROCH procura na 1ª LINHA e desce até a linha pedida", "Digitou o preço de cada tamanho"], certa: 1,
    keys: ["=PROCH(", "C9", ";", "C5:F6", "F4", ";2;0)"],
    passos: ["PROCH é o PROCV deitado: procura na PRIMEIRA LINHA da tabela e devolve outra linha da mesma coluna.", "=PROCH(C9;$C$5:$F$6;2;0): procura o tamanho na linha 1 da tabela e devolve a linha 2 (o preço). Desça até D12.", "O número agora é da LINHA da tabela, não da coluna. FALSO (0) continua sendo busca exata."],
    tarefa: "D9:D12 = preço de cada tamanho pedido, pela tabela horizontal C5:F6 (PROCH exato).",
    vals: [["B5:F6", [["TAMANHO"].concat(TAM), ["PREÇO"].concat(PTAM)]], ["B8:D8", [["PEDIDO", "TAMANHO", "PREÇO"]]], ["B9:C12", QTAM.map(function (t, i) { return ["Pedido " + (i + 1), t]; })]], alvo: "D9:D12",
    monta: function (H) { var t = H.r("B5:B6"); t.format.font.bold = true; t.format.fill.color = "#E8EEF6"; H.r("C5:F5").format.fill.color = "#001838"; H.r("C5:F5").format.font.color = "#FFFFFF"; H.r("B8:D8").format.font.bold = true; },
    conf: [{ a: "D9:D12", v: function (i) { return PTAM[TAM.indexOf(QTAM[i])]; }, fn: "HLOOKUP" }], sol: { "D9:D12": "=HLOOKUP(C9,$C$5:$F$6,2,0)" } },
  { fim: 10, t: "PROCX: BUSCA PARA A ESQUERDA", antes: [["PRODUTO", "CÓDIGO"], ["Mochila", "P03"]], depois: [["CÓDIGO", "PRODUTO"], ["P03", "Mochila"]], semLO: true,
    ops: ["Recortou a coluna CÓDIGO para a esquerda", "PROCX(o que procurar; onde procurar; o que devolver)", "PROCV com coluna −1"], certa: 1,
    keys: ["=PROCX(", "G5", ";", "C5:C10", "F4", ";", "B5:B10", "F4", ")"],
    passos: ["O PROCV só olha para a direita. O PROCX recebe a coluna de busca e a coluna de resposta separadas, em qualquer ordem.", "=PROCX(G5;$C$5:$C$10;$B$5:$B$10): procura o código em C e devolve o produto de B, que está à esquerda.", "No PROCX a busca já é exata por padrão: não precisa do FALSO."],
    tarefa: "H5:H7 = produto de cada código de G5:G7, com o código na coluna C e o produto na B (PROCX).",
    cab: ["B4:C4", ["PRODUTO", "CÓDIGO"]], vals: [["B5:C10", INV], ["G4:H4", [["CÓDIGO", "PRODUTO"]]], ["G5:G7", col(Q3)]], alvo: "H5:H7",
    conf: [{ a: "H5:H7", v: function (i) { return achar(Q3[i])[1]; }, fn: "XLOOKUP" }] },
  { fim: 10, t: "PROCX: E SE NÃO ACHAR?", antes: [["CÓDIGO", "PRODUTO"], ["P99", "#N/D"]], depois: [["CÓDIGO", "PRODUTO"], ["P99", "NÃO CADASTRADO"]], semLO: true,
    ops: ["Apagou os #N/D à mão", "O 4º argumento do PROCX diz o que mostrar quando não acha", "Pintou o #N/D de branco"], certa: 1,
    keys: ["=PROCX(", "G5", ";", "B5:B10", ";", "C5:C10", ";", "\"NÃO CADASTRADO\"", ")"],
    passos: ["Quando o código não existe, a busca devolve #N/D. O PROCX tem um 4º argumento para trocar isso por uma mensagem.", "=PROCX(G5;$B$5:$B$10;$C$5:$C$10;\"NÃO CADASTRADO\") e desça até H8.", "A mensagem é para quem lê. Esconder o #N/D com cor branca engana: o erro continua lá e estraga as contas."],
    tarefa: "H5:H8 = produto de cada código de G5:G8, mostrando \"NÃO CADASTRADO\" quando o código não existe.",
    cab: CABP, vals: [["B5:E10", PROD], ["G4:H4", [["CÓDIGO", "PRODUTO"]]], ["G5:G8", col(Q4)]], alvo: "H5:H8",
    conf: [{ a: "H5:H8", v: function (i) { var p = achar(Q4[i]); return p ? p[1] : "NÃO CADASTRADO"; }, fn: "XLOOKUP" }] },
  { fim: 10, t: "A LISTA SUSPENSA", antes: [["PRODUTO"], ["(digite...)"]], depois: [["PRODUTO"], ["Estojo ▾"]], semLO: true,
    ops: ["Escreveu os nomes num comentário", "Validação de Dados › Lista, com a fonte nos produtos", "Bloqueou a célula com senha"], certa: 1,
    keys: ["G5", "Dados", "Validação de Dados", "Lista", "Fonte: C5:C10", "OK", "Alt+↓"],
    passos: ["Selecione G5 › Dados › Validação de Dados › Permitir: Lista › Fonte: selecione C5:C10 (vira =$C$5:$C$10).", "Aparece a setinha. Com a célula selecionada, Alt+↓ abre a lista pelo teclado; escolha Estojo.", "Quem digita um nome fora da lista recebe um alerta. Lista = ninguém escreve Estojo de três jeitos diferentes."],
    tarefa: "G5 = lista suspensa com os produtos de C5:C10 (Validação de Dados › Lista); depois escolha Estojo.",
    cab: CABP, vals: [["B5:E10", PROD], ["G4", [["ESCOLHA"]]]], alvo: "G5", foco: "G5",
    extra: async function (H, ctx) { var u = U(), dv = await u.validacao(H, ctx, "G5"), r = H.r("G5"); r.load("values"); await ctx.sync();
      return String(dv.type).toLowerCase() === "list" && u.fonteLista(dv) === u.desloca("C5:C10", H.off) && u.igual(r.values[0][0], "Estojo"); } },
  { fim: 10, t: "SÓ NÚMEROS DE 1 A 100 + MENSAGEM", antes: [["QTD"], ["mil"], ["-5"]], depois: [["QTD"], ["(só 1 a 100)"], ["💬 Digite de 1 a 100"]], semLO: true,
    ops: ["Escreveu um aviso na célula ao lado", "Validação › Número inteiro entre 1 e 100 + Mensagem de entrada", "Formatou como Número"], certa: 1,
    keys: ["G5:G8", "Dados", "Validação de Dados", "Número inteiro", "entre 1 e 100", "Mensagem de entrada"],
    passos: ["Selecione G5:G8 › Validação de Dados › Permitir: Número inteiro › Dados: entre › Mínimo 1 › Máximo 100.", "Na aba Mensagem de entrada, escreva um título e um aviso (\"Digite de 1 a 100\"): aparece quando alguém clica na célula.", "A validação vale para o que for DIGITADO. Colar por cima de uma célula validada passa por ela: cuidado com Ctrl+V."],
    tarefa: "G5:G8: aceitar só números inteiros de 1 a 100, com uma Mensagem de entrada.",
    cab: CABP, vals: [["B5:E10", PROD], ["G4", [["QTD PEDIDA"]]]], alvo: "G5:G8", foco: "G5",
    extra: async function (H, ctx) { var dv = await U().validacao(H, ctx, "G5:G8"); try { var w = dv.rule.wholeNumber;
      return String(dv.type).toLowerCase() === "wholenumber" && /between/i.test(w.operator) && numF(w.formula1) === 1 && numF(w.formula2) === 100 && dv.prompt.showPrompt && String(dv.prompt.message || "").length > 0; } catch (e) { return false; } } },
  { fim: 10, t: "DATA COM ALERTA DE ERRO", antes: [["ENTREGA"], ["15/03/2025"]], depois: [["ENTREGA"], ["⛔ Só datas de 2026 em diante"]], semLO: true,
    ops: ["Pediu para as pessoas tomarem cuidado", "Validação › Data maior ou igual a 01/01/2026 + Alerta de erro Parar", "Usou formatação condicional vermelha"], certa: 1,
    keys: ["G5:G8", "Validação de Dados", "Data", "maior ou igual a", "01/01/2026", "Alerta de erro", "Parar"],
    passos: ["Selecione G5:G8 › Validação de Dados › Permitir: Data › Dados: maior ou igual a › Data inicial: 01/01/2026.", "Na aba Alerta de erro, estilo Parar, com título e mensagem (\"Só datas de 2026 em diante\"): a data errada é recusada.", "Os estilos Aviso e Informações deixam a pessoa insistir. Parar não deixa."],
    tarefa: "G5:G8: aceitar só datas a partir de 01/01/2026, com Alerta de erro no estilo Parar, título e mensagem.",
    cab: CABP, vals: [["B5:E10", PROD], ["G4", [["ENTREGA"]]]], nf: [["G5:G8", "dd/mm/yyyy"]], alvo: "G5:G8", foco: "G5",
    extra: async function (H, ctx) { var dv = await U().validacao(H, ctx, "G5:G8"); try { var d = dv.rule.date, data = numF(d.formula1) === S(2026, 1, 1);
      return String(dv.type).toLowerCase() === "date" && /greaterthanorequal/i.test(d.operator) && data && dv.errorAlert.showAlert && /stop/i.test(dv.errorAlert.style) && String(dv.errorAlert.message || "").length > 0; } catch (e) { return false; } } },
  { fim: 10, t: "A LISTA QUE CONSULTA", antes: [["ESCOLHA", "PREÇO"], ["▾", "?"]], depois: [["ESCOLHA", "PREÇO"], ["Mochila ▾", "129,90"]], semLO: true,
    ops: ["Digitou o produto e procurou o preço", "Lista suspensa em G5 + PROCX em H5 que lê a escolha", "Uma lista com os preços"], certa: 1,
    keys: ["G5", "Validação", "Lista", "C5:C10", "·", "H5", "=PROCX(", "G5", ";", "C5:C10", ";", "D5:D10", ")"],
    passos: ["Em G5, a lista suspensa com os produtos (Validação de Dados › Lista › =$C$5:$C$10).", "Em H5, =PROCX(G5;$C$5:$C$10;$D$5:$D$10) busca o preço do que foi escolhido (o PROCV também serve, com a tabela a partir da coluna C).", "Troque a escolha com Alt+↓ e veja o preço mudar: entrada controlada + consulta = ninguém digita errado."],
    tarefa: "G5 = lista suspensa dos produtos (C5:C10); H5 = preço do produto escolhido. Escolha Mochila.",
    cab: CABP, vals: [["B5:E10", PROD], ["G4:H4", [["ESCOLHA", "PREÇO"]]]], alvo: ["G5", "H5"], foco: "G5",
    extra: async function (H, ctx) { var u = U(), dv = await u.validacao(H, ctx, "G5"), r = H.r("G5:H5"); r.load("values,formulas"); await ctx.sync();
      var p = PROD.filter(function (x) { return u.igual(r.values[0][0], x[1]); })[0];
      return String(dv.type).toLowerCase() === "list" && u.fonteLista(dv) === u.desloca("C5:C10", H.off) && u.igual(r.values[0][0], "Mochila") && !!p && u.eF(r.formulas[0][1]) && u.igual(r.values[0][1], p[2]) && /XLOOKUP|VLOOKUP/.test(u.norm(r.formulas[0][1])); } }
];
// ------------------------------------------------------------------ MODO FANTASMA: o PALCO faz cada comando na planilha real, desfaz e passa a vez
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
// gabarito (sol) na planilha: um = só a 1ª célula; tudo = a faixa inteira, copiada como a alça
function um(k, d, chave, ms) { return passo(k, d, async function (H, ctx, Mg) { PALCO.motor.u.escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, d, chaves, ms) { return passo(k, d, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); PALCO.motor.u.escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
function cola(k, d, a, f, ms) { return passo(k, d, async function (H) { var o = {}; o[a] = f; PALCO.motor.u.escreveSol(H, o, a); H.r(a.split(":")[0]).select(); }, ms); }
function lista(a) { return async function (H) { H.r(a).dataValidation.clear(); H.r(a).dataValidation.rule = { list: { inCellDropDown: true, source: "=" + PALCO.motor.u.desloca("$C$5:$C$10", H.off) } }; H.r(a).select(); }; }
var DEMOS = [
  [um(["=PROCV(", "G5", ";", "B5:E10", "F4", ";2;", "FALSO", ")"], "=PROCV(o que procurar; a tabela travada; a coluna; FALSO). FALSO = só o código exato.", "H5:H7", 3000),
   tudo(["Ctrl", "D"], "Desce: cada código acha o seu produto.")],
  [um(["=PROCV(", "G5", ";", "B5:E10", "F4", ";3;0)"], "Coluna 3 = PREÇO. A tabela travada com F4 não anda quando a fórmula desce.", "H5:H7", 2800),
   tudo([";4;0)"], "Coluna 4 = ESTOQUE, na coluna do lado. Tudo copiado para baixo.")],
  [um(["=PROCV(", "C5", ";", "G5:H8", "F4", ";2;", "VERDADEIRO", ")"], "VERDADEIRO = aproximado: acha a faixa em que o peso cai (a tabela começa no menor valor).", "D5:D10", 3000),
   tudo(["Ctrl", "D"], "Desce: cada pacote no frete da sua faixa.")],
  [um(["=PROCH(", "C9", ";", "C5:F6", "F4", ";2;0)"], "PROCH é o PROCV deitado: procura na primeira LINHA e devolve a linha 2.", "D9:D12", 2800),
   tudo(["Ctrl", "D"], "Desce até D12.")],
  [cola(["=PROCX(", "G5", ";", "C5:C10", "F4", ";", "B5:B10", "F4", ")"], "=PROCX(o que procurar; onde procurar; o que devolver). O produto está à ESQUERDA do código, e tudo bem.", "H5", "=XLOOKUP(G5,$C$5:$C$10,$B$5:$B$10)", 3000),
   cola(["Ctrl", "D"], "Desce até H7.", "H5:H7", "=XLOOKUP(G5,$C$5:$C$10,$B$5:$B$10)")],
  [cola(["=PROCX(", "G5", ";", "B5:B10", ";", "C5:C10", ";", "\"NÃO CADASTRADO\"", ")"], "O 4º argumento do PROCX diz o que mostrar quando não acha: nada de #N/D.", "H5", "=XLOOKUP(G5,$B$5:$B$10,$C$5:$C$10,\"NÃO CADASTRADO\")", 3000),
   cola(["Ctrl", "D"], "Desce até H8: o P99 mostra NÃO CADASTRADO.", "H5:H8", "=XLOOKUP(G5,$B$5:$B$10,$C$5:$C$10,\"NÃO CADASTRADO\")")],
  [passo(["G5", "Dados", "Validação de Dados", "Lista", "Fonte: C5:C10", "OK"], "G5 › Dados › Validação de Dados › Permitir: Lista › Fonte: os produtos de C5:C10.", lista("G5"), 3000),
   passo(["Alt+↓"], "Alt+↓ abre a lista: escolhe Estojo, sem digitar e sem errar.", async function (H) { H.r("G5").values = [["Estojo"]]; H.r("G5").select(); }, 2400)],
  [passo(["G5:G8", "Dados", "Validação de Dados", "Número inteiro", "entre 1 e 100"], "G5:G8 › Validação de Dados › Número inteiro, entre 1 e 100.", async function (H) { var v = H.r("G5:G8").dataValidation; v.clear(); v.rule = { wholeNumber: { formula1: 1, formula2: 100, operator: "Between" } }; H.r("G5:G8").select(); }, 3000),
   passo(["Mensagem de entrada"], "Aba Mensagem de entrada: o aviso aparece quando a célula é selecionada.", async function (H) { H.r("G5:G8").dataValidation.prompt = { showPrompt: true, title: "QTD", message: "Digite um número inteiro de 1 a 100." }; H.r("G5").select(); }, 2800)],
  [passo(["G5:G8", "Validação de Dados", "Data", "maior ou igual a", "01/01/2026"], "G5:G8 › Validação de Dados › Data, maior ou igual a 01/01/2026.", async function (H) { var v = H.r("G5:G8").dataValidation; v.clear(); v.rule = { date: { formula1: S(2026, 1, 1), operator: "GreaterThanOrEqualTo" } }; H.r("G5:G8").select(); }, 3000),
   passo(["Alerta de erro", "Parar"], "Aba Alerta de erro, estilo Parar, com título e mensagem: data de 2025 é recusada.", async function (H) { H.r("G5:G8").dataValidation.errorAlert = { showAlert: true, style: "Stop", title: "Data inválida", message: "Só datas de 2026 em diante." }; H.r("G5").select(); }, 2800)],
  [passo(["G5", "Validação", "Lista", "C5:C10"], "G5 vira lista suspensa dos produtos.", lista("G5"), 2600),
   cola(["H5", "=PROCX(", "G5", ";", "C5:C10", ";", "D5:D10", ")"], "H5 = PROCX do produto escolhido: devolve o preço.", "H5", "=XLOOKUP(G5,C5:C10,D5:D10)", 2800),
   passo(["Alt+↓"], "Escolhe Mochila na lista: o preço aparece sozinho.", async function (H) { H.r("G5").values = [["Mochila"]]; H.r("G5:H5").select(); }, 2400)]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 11, aba: "COMANDO E11", titulo: "ACHE <span>NA TABELA</span>", resumo: "ACHE NA TABELA · seu resumo de PROCV, PROCH, PROCX e validação", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Explique a diferença entre a busca EXATA e a APROXIMADA do PROCV. Quando a aproximada é a certa?",
  "Por que travar a tabela com $ antes de copiar o PROCV? O que acontece se não travar?",
  "O que o PROCX faz que o PROCV não faz? Dê um exemplo.",
  "Como a validação de dados (lista, número, data) evita erros numa planilha do trabalho?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>11</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e11 = { AQ: AQ, CMD: CMD, numF: numF };

PALCO.modulos[11] = {
  etapas: [
    { id: "aquec1", ic: "🔎", t: "Aquecimento · Consulta Relâmpago", d: "12 pedidos com os comandos novos da aula (PROCV exato e aproximado, PROCH, PROCX e validação de dados), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🔍", t: "Ache na tabela", d: "10 mágicas: PROCV exato e aproximado, PROCH, PROCX e validação de dados", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Busca e validação", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e11_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🎨", t: "Desafio O LABORATÓRIO DE CORES", d: "7 fases · envase as latas de uma fábrica de tintas buscando no catálogo: PROCV exato, coluna certa e $, faixas com o aproximado, PROCH na cartela deitada, PROCX com \"SOB ENCOMENDA\", validação contra o Estagiário e a cartela da cliente em lista suspensa", min: 70, abrir: extra("e11_cores.js", "O LABORATÓRIO <span>DE CORES</span>") }]
};
