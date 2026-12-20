// PALCO EXCEL · Encontro 26 · IA no Excel e automação moderna (motor comum: motor.js)
// Etapas: A Bancada de Testes (aquecimento, uma rodada só) · A oficina da IA (10 comandos) · Pista Ninja · Reflexão · Desafio O LABORATÓRIO DE CRASH TEST (e26_crash.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Formato do aquecimento: UMA bancada com quatro mesas (tradução, fronteira, texto e resumo) que a turma vai usando pedido a pedido.
// Comandos novos: trazer para o Excel em português a fórmula que a IA escreveu em inglês (nomes, ; e vírgula decimal), Analisar Dados (a IA do próprio
// Excel), casos-teste na fronteira, 2ª solução e coluna CONFERE com contador de divergências, REGEXTEST, REGEXEXTRACT, REGEXREPLACE, AGRUPARPOR,
// caixa de seleção na célula (Inserir › Caixa de Seleção) e Automatizar › Gravar Ações (Scripts do Office).
// A física da aula: fórmula que veio pronta (de uma IA, de um site, de um colega) só vale depois de PROVADA: traduzida, testada nas bordas e comparada com
// uma 2ª solução. Dados sempre fictícios: nada de colar dados de pessoas reais numa IA.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" && isFinite(v); }
function perto(a, b, tol) { return num(a) && Math.abs(a - b) <= (tol == null ? 1e-6 : tol); }
function mesmoTxt(a, b) { return typeof a === "string" && semAc(a) === semAc(b); }
function tem(f, n) { return U().temFn(f, n); }
function cita(f, a) { return new RegExp("(^|[^A-Z0-9_])\\$?" + a.replace(/(\d+)$/, "\\$?$1") + "(?![0-9])").test(U().norm(f)); }
function citaCol(f, c) { return new RegExp("(^|[^A-Z0-9_])\\$?" + c + "\\$?\\d").test(U().norm(f)); }
function iguais(a, b) { return typeof b === "number" ? perto(a, b) : typeof b === "boolean" ? a === b : mesmoTxt(a, b); }
// todas as células de um intervalo com fórmula e com os valores esperados
function colOk(o, esp, fn) { return o.f.length === esp.length && o.f.every(function (l, i) { return eF(l[0]) && (!fn || [].concat(fn).every(function (n) { return tem(l[0], n); })) && iguais(o.v[i][0], esp[i]); }); }
// achou no despejo (AGRUPARPOR): cada [rótulo, valor] aparece numa linha
function noDespejo(V, pares) { return pares.every(function (p) { return V.some(function (l) { return mesmoTxt(l[0], p[0]) && perto(l[1], p[1]); }); }); }
// formatos célula a célula (getCellProperties, ExcelApi 1.9; senão, célula por célula) e bordas de um intervalo (como no E25)
async function props(ctx, rg, linhas, colunas) {
  try {
    var p = rg.getCellProperties({ format: { fill: { color: true }, font: { bold: true } } }); await ctx.sync();
    return p.value.map(function (l) { return l.map(function (c) { return { fill: c.format && c.format.fill ? c.format.fill.color : null, bold: c.format && c.format.font ? c.format.font.bold : null }; }); });
  } catch (e) {
    var L = serie(linhas, function (i) { return serie(colunas, function (j) { var c = rg.getCell(i, j); c.load("format/fill/color,format/font/bold"); return c; }); });
    await ctx.sync();
    return L.map(function (l) { return l.map(function (c) { return { fill: c.format.fill.color, bold: c.format.font.bold }; }); });
  }
}
var LADOS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];
async function bordas(ctx, rg) { var B = LADOS.map(function (l) { var b = rg.format.borders.getItem(l); b.load("style"); return b; }); await ctx.sync(); var o = {}; LADOS.forEach(function (l, i) { o[l] = B[i].style; }); return o; }
function semFundo(c) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(c || "")); return !m || parseInt(m[1], 16) > 245 && parseInt(m[2], 16) > 245 && parseInt(m[3], 16) > 245; }
function temLinha(s) { return !!s && s !== "None"; }
var TR26 = { props: props, bordas: bordas, semFundo: semFundo, temLinha: temLinha, semAc: semAc, eF: eF, perto: perto, mesmoTxt: mesmoTxt, iguais: iguais, colOk: colOk, noDespejo: noDespejo, cita: cita, citaCol: citaCol };
PALCO.oficina26 = TR26;

// ======================================================================= AQUECIMENTO · A BANCADA DE TESTES
// Quatro mesas numa aba só: TRADUÇÃO (G4:I8), FRONTEIRA (K3:N10), TEXTO (G11:L15) e RESUMO e CAIXAS (G17:O24).
var NOTAS = [45, 60, 72, 59], COMPRAS = [120, 199.99, 250, 80];
var CEPS = ["08673-010", "8673-010", "ABCDE-FGH", "01310-100"], CEP_OK = [true, false, false, true];
var FRASES = ["Pedido PED-4521 enviado", "Cliente pediu PED-0098 ontem", "PED-7310 cancelado", "Troca do PED-1204"], PEDS = ["PED-4521", "PED-0098", "PED-7310", "PED-1204"];
var FONES = ["(11) 98765-4321", "(47) 91234-0000", "11 9 8888-1234", "(21)97777-6543"], DIG = ["11987654321", "47912340000", "11988881234", "21977776543"];
var SETORES = [["Pintura", 320], ["Solda", 180], ["Pintura", 95], ["Montagem", 410], ["Solda", 60], ["Montagem", 150], ["Pintura", 200], ["Solda", 75], ["Montagem", 90], ["Pintura", 30]];
var SOMA_SET = [["Montagem", 650], ["Pintura", 645], ["Solda", 315]];
function frete(v) { return v >= 200 ? 0 : 15; }
function g26(ws) { return function (a) { return ws.getRange(a); }; }
function cabAq(g, a, nomes, cor) { var r = g(a); r.values = [nomes]; r.format.fill.color = cor || "#1F3A5F"; r.format.font.color = "#FFFFFF"; r.format.font.bold = true; }
var AQ = {
  cod: 26, aba: "AQUECIMENTO E26", titulo: "A BANCADA <span>DE TESTES</span>", ic: "🧪", t3: 900, t2: 1500, linhas: 30,
  regra1: "Os comandos novos da aula, juntos com o professor: trazer a fórmula da IA para o Excel em português, testar na fronteira, comparar com uma 2ª solução, REGEX, AGRUPARPOR e caixas de seleção.",
  dica: "Fórmula de IA vem quase sempre em inglês: IF vira SE, SUMIFS vira SOMASES, a vírgula entre argumentos vira ponto e vírgula e o ponto decimal vira vírgula. E nada de dados reais numa IA: só fictícios.",
  apoio: "Cada mesa da bancada tem o seu título. O PALCO confere a fórmula e o resultado em cada célula pedida.",
  monta: async function (ws, ctx) {
    var g = g26(ws);
    g("G3").values = [["🌎 MESA 1 · TRADUÇÃO"]]; g("G3").format.font.bold = true; g("G3").format.font.color = "#1F618D";
    cabAq(g, "G4:I4", ["NOTA", "=IF(G5>=60,…) ✍️", "SOMASES ✍️"]); g("G5:G8").values = col(NOTAS);
    g("K2").values = [["🧱 MESA 2 · FRONTEIRA · frete grátis a partir de R$ 200; senão R$ 15"]]; g("K2").format.font.bold = true; g("K2").format.font.color = "#922B21";
    cabAq(g, "K4:N4", ["COMPRA", "🤖 IA", "2ª SOLUÇÃO ✍️", "CONFERE ✍️"], "#922B21"); g("K5:K8").values = col(COMPRAS); g("K9").format.fill.color = "#FFF2CC";
    g("L5:L9").formulas = serie(5, function (i) { return ["=IF(K" + (5 + i) + ">200,0,15)"]; }); g("K10").values = [["boneco ↑ · divergências →"]]; g("K10").format.font.italic = true; g("N10").format.fill.color = "#FFF2CC";
    g("G10").values = [["🔤 MESA 3 · TEXTO"]]; g("G10").format.font.bold = true; g("G10").format.font.color = "#117A65";
    cabAq(g, "G11:L11", ["CEP", "VÁLIDO? ✍️", "FRASE", "PEDIDO ✍️", "TELEFONE", "SÓ DÍGITOS ✍️"], "#117A65");
    g("G12:G15").values = col(CEPS); g("G12:G15").numberFormat = col(["@", "@", "@", "@"]); g("I12:I15").values = col(FRASES); g("K12:K15").values = col(FONES);
    g("G17").values = [["📊 MESA 4 · RESUMO E CAIXAS"]]; g("G17").format.font.bold = true; g("G17").format.font.color = "#4A235A";
    cabAq(g, "G18:H18", ["SETOR", "HORAS"], "#4A235A"); g("G19:H28").values = SETORES; g("J18").values = [["AGRUPARPOR em J19 ✍️"]]; g("J18").format.font.italic = true;
    cabAq(g, "M18:N18", ["TESTE", "PASSOU? ☑️"], "#4A235A"); g("M19:M23").values = serie(5, function (i) { return ["Teste " + (i + 1) + " (linha " + (5 + i) + ")"]; }); g("N24").format.fill.color = "#FFF2CC"; g("M24").values = [["aprovados →"]];
    g("G:G").format.columnWidth = 90; g("H:H").format.columnWidth = 100; g("I:I").format.columnWidth = 150; g("J:J").format.columnWidth = 80; g("K:K").format.columnWidth = 110; g("L:L").format.columnWidth = 90; g("M:M").format.columnWidth = 110; g("N:N").format.columnWidth = 90;
    await ctx.sync();
  },
  pedidos: [[
    Q("A IA respondeu =IF(G5>=60,\"OK\",\"REFAZER\"). Em H5 escreva a mesma fórmula no Excel em português e copie até H8.", ["=SE(", ";", "\"OK\"", "Ctrl+D"],
      { a: "H5", ok: function (x, q) { return colOk(q("H5:H8"), NOTAS.map(function (n) { return n >= 60 ? "OK" : "REFAZER"; }), "IF"); } }),
    Q("A IA respondeu =SUMIFS(G5:G8,G5:G8,\">=60\"). Em I5, escreva em português: a soma das notas de quem passou.", ["=SOMASES(", ";", "\">=60\""],
      { a: "I5", ok: function (x) { return eF(x.f) && tem(x.f, "SUMIFS") && perto(x.v, 132); } }),
    Q("A IA fez a coluna L (=SE(K5>200;0;15)). Em K9, o boneco da fronteira: o valor EXATO do limite do requisito.", ["K9", "200", "Enter"],
      { a: "K9", ok: function (x) { return !eF(x.f) && perto(x.v, 200); } }),
    Q("Em M5, a sua 2ª solução do requisito (frete grátis a partir de 200), sem olhar a coluna L. Copie até M9.", ["=SE(K5>=200;0;15)", "Ctrl+D"],
      { a: "M5", ok: function (x, q) { var o = q("M5:M9"); return colOk(o, COMPRAS.concat([200]).map(frete)) && o.f.every(function (l) { return !citaCol(l[0], "L"); }); } }),
    Q("Em N5, a coluna CONFERE: =L5=M5. Copie até N9. Onde aparecer FALSO, a IA errou.", ["=L5=M5", "Ctrl+D"],
      { a: "N5", ok: function (x, q) { return colOk(q("N5:N9"), [true, true, true, true, false]); } }),
    Q("Em N10, conte as divergências: =CONT.SE(N5:N9;FALSO).", ["=CONT.SE(", "N5:N9", ";FALSO)"],
      { a: "N10", ok: function (x) { return eF(x.f) && perto(x.v, 1); } }),
    Q("Em H12: =REGEXTEST(G12;\"^\\d{5}-\\d{3}$\") e copie até H15. ^ é o começo, \\d um algarismo, {5} cinco vezes, $ o fim.", ["=REGEXTEST(", "\"^\\d{5}-\\d{3}$\"", "Ctrl+D"],
      { a: "H12", ok: function (x, q) { return colOk(q("H12:H15"), CEP_OK, "REGEXTEST"); } }),
    Q("Em J12: =REGEXEXTRACT(I12;\"PED-\\d{4}\") e copie até J15: só o código do pedido sai da frase.", ["=REGEXEXTRACT(", "\"PED-\\d{4}\"", "Ctrl+D"],
      { a: "J12", ok: function (x, q) { return colOk(q("J12:J15"), PEDS, "REGEXEXTRACT"); } }),
    Q("Em L12: =REGEXREPLACE(K12;\"\\D\";\"\") e copie até L15. \\D é tudo o que NÃO é algarismo: sai, e sobram só os dígitos.", ["=REGEXREPLACE(", "\"\\D\"", "\"\"", "Ctrl+D"],
      { a: "L12", ok: function (x, q) { return colOk(q("L12:L15"), DIG, "REGEXREPLACE"); } }),
    Q("Em J19: =AGRUPARPOR(G19:G28;H19:H28;SOMA). Uma fórmula só despeja o total de horas por setor (e o Total geral).", ["=AGRUPARPOR(", "G19:G28", "H19:H28", "SOMA"],
      { a: "J19", ok: function (x, q) { return eF(x.f) && tem(x.f, "GROUPBY") && noDespejo(q("J19:K24").v, SOMA_SET); } }),
    Q("Selecione N19:N23 › Inserir › Caixa de Seleção. Marque só os testes que passaram (os VERDADEIRO da coluna N5:N9).", ["N19:N23", "Inserir", "Caixa de Seleção", "Espaço"],
      { a: "N19", ok: function (x, q) { var o = q("N19:N23"); return o.v.every(function (l, i) { return l[0] === (i < 4) && !eF(o.f[i][0]); }); } }),
    Q("Em N24, conte as caixas marcadas: =CONT.SE(N19:N23;VERDADEIRO).", ["=CONT.SE(", "N19:N23", ";VERDADEIRO)"],
      { a: "N24", ok: function (x) { return eF(x.f) && tem(x.f, "COUNTIF") && perto(x.v, 4); } })]]
};

// ======================================================================= A OFICINA DA IA (10 comandos)
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 3200 }; }
function cab(H, a, nomes, cor) { var c = H.r(a); c.values = [nomes]; c.format.fill.color = cor || "#1F3A5F"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
function lerR(H, ctx, a) { var r = H.r(a); r.load("values,formulas"); return ctx.sync().then(function () { return { v: r.values, f: r.formulas }; }); }
function nota(H, a, t, cor) { var c = H.r(a); c.values = [[t]]; c.format.font.italic = true; c.format.font.color = cor || "#1F618D"; }
function d(H, a) { return U().desloca(a, H.off); }
var QTDS = [4, 10, 12, 9, 25], PRECOS = [80, 1200, 650, 499.9, 1000];
function desc(v) { return v >= 1000 ? v * 0.9 : v >= 500 ? v * 0.95 : v; }
var CEPS2 = ["08673-010", "01310100", "12345-6789", "04538-133", "0453-8133", "57000-000", "X8673-010", "22041-001"];
var MAILS = ["Fale com ana.souza@lojafic.com.br hoje", "contato: vendas@exemplo.com", "Responder para joao_lima@empresa.org até sexta", "Sem e-mail nesta linha? sim: suporte@ti.net"];
var MAILS_OK = ["ana.souza@lojafic.com.br", "vendas@exemplo.com", "joao_lima@empresa.org", "suporte@ti.net"];
var CPFS = ["123.456.789-09", "987.654.321-00", "111.222.333-96", "000.111.222-33", "555.666.777-88"];
var LOJAS = [["Centro", 1200], ["Norte", 800], ["Centro", 450], ["Sul", 990], ["Norte", 300], ["Sul", 150], ["Centro", 600], ["Leste", 720], ["Norte", 410], ["Leste", 280], ["Sul", 500], ["Centro", 90]];
function somaPor(L) { var o = {}; L.forEach(function (l) { o[l[0]] = (o[l[0]] || 0) + l[1]; }); return Object.keys(o).map(function (k) { return [k, o[k]]; }); }
var TAREFAS = [["Traduzir a fórmula da IA", true], ["Testar a fronteira", true], ["Testar o vazio", false], ["Escrever a 2ª solução", true], ["Comparar as duas", false], ["Registrar onde usou IA", true]];
var ANTES = {}; // quantos gráficos e dinâmicas havia quando o bloco do Analisar Dados foi montado
async function contaIdeias(ctx) {
  var W = ctx.workbook.worksheets; W.load("items/name"); await ctx.sync();
  var C = W.items.map(function (w) { var c = w.charts; c.load("items/name"); return c; }), P = null;
  try { P = ctx.workbook.pivotTables; P.load("items/name"); } catch (e) {}
  await ctx.sync();
  return { g: C.reduce(function (s, c) { return s + c.items.length; }, 0), p: P ? P.items.length : 0, abas: W.items.length };
}
var MAGICAS = [
  { t: "TRAZER A FÓRMULA DA IA PARA O EXCEL EM PORTUGUÊS", fim: 12, cabPropria: true, foco: "D5", keys: ["=SE(", "IF → SE", ", → ;", "0.95 → 0,95", "Ctrl+D"],
    passos: ["A IA (Copilot, ChatGPT…) quase sempre responde no Excel em inglês: =IF(C5>=10,C5*0.95,C5).",
      "No Excel em português: troque o nome (IF → SE), a vírgula entre argumentos por ponto e vírgula e o ponto decimal por vírgula: =SE(C5>=10;C5*0,95;C5).",
      "Escreva em D5, copie até D9 e confira com a conta de cabeça numa linha. Nada de dados reais no pedido para a IA: use dados fictícios."],
    tarefa: "Em D5, a resposta da IA no Excel em português (desconto de 5% a partir de 10 unidades sobre o valor de C5) e copie até D9.",
    monta: async function (H) { cab(H, "B4:D4", ["PRODUTO", "QTD", "COM DESCONTO ✍️"]); H.r("B5:C9").values = QTDS.map(function (q, i) { return ["Item " + (i + 1), q]; });
      nota(H, "F5", "🤖 A IA respondeu: =IF(" + d(H, "C5") + ">=10," + d(H, "C5") + "*0.95," + d(H, "C5") + ")"); H.alvo("D5:D9"); },
    confere: async function (H, ctx) { var o = await lerR(H, ctx, "D5:D9"); return colOk(o, QTDS.map(function (q) { return q >= 10 ? q * 0.95 : q; }), "IF"); },
    g: { sol: "=SE(C5>=10;C5*0,95;C5) em D5 e Ctrl+D até D9", conf: "D5:D9 com SE (IF) e os valores 4, 9,5, 11,4, 9 e 23,75.", arm: "Colar a resposta da IA como veio: =IF(...,...) com vírgulas dá erro de fórmula no Excel em português, e 0.95 vira texto." },
    demo: [passo(["IF → SE", ", → ;", "0.95 → 0,95"], "A resposta da IA em F5, traduzida: =SE(C5>=10;C5*0,95;C5).", async function (H) { H.r("D5").formulas = [["=IF(" + d(H, "C5") + ">=10," + d(H, "C5") + "*0.95," + d(H, "C5") + ")"]]; H.r("D5").select(); }, 3400),
      passo(["Ctrl+D"], "Copiada até D9: só as linhas com 10 ou mais ganharam desconto.", async function (H) { H.r("D6:D9").formulas = serie(4, function (i) { var c = d(H, "C" + (6 + i)); return ["=IF(" + c + ">=10," + c + "*0.95," + c + ")"]; }); H.r("D5:D9").select(); }, 3200)] },
  { t: "ANALISAR DADOS: A IA DO PRÓPRIO EXCEL", fim: 18, cabPropria: true, limpaGraf: true, foco: "B5", keys: ["B5", "Página Inicial", "Analisar Dados", "+ Inserir"],
    passos: ["Clique numa célula dos dados (B5) e vá em Página Inicial › Analisar Dados (no fim da faixa). O painel mostra perguntas e ideias prontas.",
      "Escreva uma pergunta no campo (\"total de vendas por loja\") ou escolha uma sugestão. Cada ideia é um gráfico ou uma tabela dinâmica.",
      "+ Inserir põe a ideia numa aba nova. É IA: confira o resultado com uma conta sua (SOMASE, por exemplo) antes de usar."],
    tarefa: "Com uma célula dos dados selecionada, abra Página Inicial › Analisar Dados e insira uma ideia (gráfico ou tabela dinâmica) na pasta.",
    monta: async function (H, ctx) { cab(H, "B4:D4", ["MÊS", "LOJA", "VENDAS"]); H.r("B5:D16").values = serie(12, function (i) { return [["jan", "fev", "mar", "abr"][i % 4], ["Centro", "Norte", "Sul"][Math.floor(i / 4)], 300 + (i * 137) % 900]; });
      try { ANTES = await contaIdeias(ctx); } catch (e) { ANTES = { g: 0, p: 0, abas: 0 }; } },
    confere: async function (H, ctx) { var a = await contaIdeias(ctx); return a.g > ANTES.g || a.p > ANTES.p; },
    g: { sol: "Página Inicial › Analisar Dados › + Inserir em qualquer ideia (ex.: VENDAS por LOJA)", conf: "Apareceu na pasta um gráfico ou uma tabela dinâmica que não existia quando o bloco foi montado.", arm: "Sem internet (ou com as experiências conectadas desligadas) o botão fica cinza: aí vale montar a dinâmica à mão." },
    demo: [passo(["B5", "Analisar Dados"], "O painel Analisar Dados abre à direita, com ideias prontas. (O PALCO não abre o painel: ele mostra uma ideia inserida.)", async function (H) { H.r("B5").select(); }, 3400),
      passo(["+ Inserir"], "Uma ideia inserida: VENDAS por LOJA. Confira com uma conta sua antes de confiar.", async function (H, ctx) { var ch = H.ws.charts.add("ColumnClustered", H.r("C4:D16"), "Auto"); ch.title.text = "VENDAS por LOJA (ideia)"; ch.top = 30; ch.left = 420; }, 3600)] },
  { t: "CASOS-TESTE NA FRONTEIRA", fim: 13, cabPropria: true, foco: "B6", keys: ["49,99", "50", "50,01", "=SE(B6>=50;\"BRINDE\";\"\")", "=C6=D6"],
    passos: ["Requisito: BRINDE para compras a partir de R$ 50. A IA escreveu a coluna C: =SE(B6>50;\"BRINDE\";\"\").",
      "Os bonecos que mais pegam erro ficam na fronteira: um pouco abaixo (49,99), o limite exato (50) e um pouco acima (50,01).",
      "Em D, a sua 2ª solução; em E, =C6=D6. FALSO no 50 mostra que a IA usou > onde o requisito pedia >=."],
    tarefa: "Em B6:B8 os bonecos 49,99, 50 e 50,01; em D6:D8 a sua 2ª solução (BRINDE a partir de 50); em E6:E8 a comparação =C6=D6.",
    monta: async function (H) { H.r("B4").values = [["Requisito: BRINDE para compras a partir de R$ 50 (inclusive)."]]; H.r("B4").format.font.bold = true;
      cab(H, "B5:E5", ["BONECO ✍️", "🤖 IA", "2ª SOLUÇÃO ✍️", "CONFERE ✍️"]); H.r("C6:C8").formulas = serie(3, function (i) { return ["=IF(" + d(H, "B" + (6 + i)) + ">50,\"BRINDE\",\"\")"]; }); H.r("B6:B8").format.fill.color = "#FFF2CC"; },
    confere: async function (H, ctx) { var b = await lerR(H, ctx, "B6:E8"), xs = b.v.map(function (l) { return l[0]; }).slice().sort(function (a, c) { return a - c; });
      if (!(perto(xs[0], 49.99) && perto(xs[1], 50) && perto(xs[2], 50.01))) return false;
      return b.v.every(function (l, i) { return eF(b.f[i][2]) && !citaCol(b.f[i][2], "C") && mesmoTxt(String(l[2]), l[0] >= 50 ? "BRINDE" : "") && eF(b.f[i][3]) && l[3] === (mesmoTxt(String(l[1]), String(l[2]))); }); },
    g: { sol: "B6:B8 = 49,99 · 50 · 50,01; D6 =SE(B6>=50;\"BRINDE\";\"\") e Ctrl+D; E6 =C6=D6 e Ctrl+D", conf: "Os três bonecos da fronteira em B6:B8, a 2ª solução certa em D (sem citar C) e a comparação em E (FALSO no 50).", arm: "Testar só valores \"comuns\" (10, 100, 1000): a IA passa em todos e o defeito do limite fica escondido." },
    demo: [passo(["49,99", "50", "50,01"], "Os três bonecos da fronteira.", async function (H) { H.r("B6:B8").values = [[49.99], [50], [50.01]]; }, 3000),
      passo(["=SE(B6>=50;\"BRINDE\";\"\")"], "A 2ª solução, escrita direto do requisito (>= porque é \"a partir de\").", async function (H) { H.r("D6:D8").formulas = serie(3, function (i) { return ["=IF(" + d(H, "B" + (6 + i)) + ">=50,\"BRINDE\",\"\")"]; }); }, 3200),
      passo(["=C6=D6"], "CONFERE: FALSO no 50. A IA errou justo no cliente do limite.", async function (H) { H.r("E6:E8").formulas = serie(3, function (i) { return ["=" + d(H, "C" + (6 + i)) + "=" + d(H, "D" + (6 + i))]; }); H.r("E7").select(); }, 3400)] },
  { t: "2ª SOLUÇÃO E CONTADOR DE DIVERGÊNCIAS", fim: 13, cabPropria: true, foco: "D5", keys: ["=B5*(1-PROCX(B5;G5:G7;H5:H7;;-1))", "Ctrl+D", "=SOMARPRODUTO(--(C5:C9<>D5:D9))"],
    passos: ["A IA calculou o desconto com SE aninhado (coluna C). Faça o mesmo cálculo por OUTRO caminho: a tabela de faixas em G4:H7 e PROCX com correspondência -1 (o menor mais próximo).",
      "Em D5: =B5*(1-PROCX(B5;G5:G7;H5:H7;;-1)) e copie até D9. Duas soluções independentes que concordam valem muito mais que uma.",
      "Em F5 conte as divergências de uma vez: =SOMARPRODUTO(--(C5:C9<>D5:D9)). Zero = as duas concordam em todos os casos."],
    tarefa: "Em D5:D9, o valor com desconto pela tabela de faixas (PROCX ou PROCV aproximado), e em F5 o contador de divergências entre C5:C9 e D5:D9 (deve dar 0).",
    monta: async function (H) { cab(H, "B4:D4", ["VALOR", "🤖 IA", "2ª SOLUÇÃO ✍️"]); H.r("B5:B9").values = col(PRECOS);
      H.r("C5:C9").formulas = serie(5, function (i) { var b = d(H, "B" + (5 + i)); return ["=IF(" + b + ">=1000," + b + "*0.9,IF(" + b + ">=500," + b + "*0.95," + b + "))"]; });
      cab(H, "G4:H4", ["A PARTIR DE", "DESCONTO"]); H.r("G5:H7").values = [[0, 0], [500, 0.05], [1000, 0.1]]; H.r("H5:H7").numberFormat = [["0%"], ["0%"], ["0%"]];
      H.r("F4").values = [["DIVERGÊNCIAS ✍️"]]; H.r("F4").format.font.bold = true; H.alvo("D5:D9"); },
    confere: async function (H, ctx) { var o = await lerR(H, ctx, "D5:D9"), f = await lerR(H, ctx, "F5");
      return colOk(o, PRECOS.map(desc)) && o.f.every(function (l) { return !citaCol(l[0], "C") && (tem(l[0], "XLOOKUP") || tem(l[0], "VLOOKUP") || tem(l[0], "LOOKUP")); }) && eF(f.f[0][0]) && perto(f.v[0][0], 0); },
    g: { sol: "D5 =B5*(1-PROCX(B5;$G$5:$G$7;$H$5:$H$7;;-1)) e Ctrl+D; F5 =SOMARPRODUTO(--(C5:C9<>D5:D9))", conf: "D5:D9 com busca (PROCX ou PROCV) e os mesmos valores da IA; F5 com fórmula e 0.", arm: "Copiar a fórmula da IA para a coluna D: as duas concordam sempre, mas porque são a mesma; a 2ª solução tem que ser outro caminho." },
    demo: [passo(["PROCX(B5;G5:G7;H5:H7;;-1)"], "PROCX com -1 acha a faixa: 650 cai na linha do 500 (5%).", async function (H) { H.r("D5").formulas = [["=" + d(H, "B5") + "*(1-XLOOKUP(" + d(H, "B5") + "," + d(H, "$G$5:$G$7") + "," + d(H, "$H$5:$H$7") + ",,-1))"]]; H.r("D5").select(); }, 3400),
      passo(["Ctrl+D"], "Copiada até D9.", async function (H) { H.r("D6:D9").formulas = serie(4, function (i) { var b = d(H, "B" + (6 + i)); return ["=" + b + "*(1-XLOOKUP(" + b + "," + d(H, "$G$5:$G$7") + "," + d(H, "$H$5:$H$7") + ",,-1))"]; }); }, 3000),
      passo(["=SOMARPRODUTO(--(C5:C9<>D5:D9))"], "Zero divergências: as duas soluções concordam.", async function (H) { H.r("F5").formulas = [["=SUMPRODUCT(--(" + d(H, "C5:C9") + "<>" + d(H, "D5:D9") + "))"]]; H.r("F5").select(); }, 3200)] },
  { t: "REGEXTEST: O FORMATO CERTO", fim: 14, cabPropria: true, foco: "C5", keys: ["=REGEXTEST(B5;\"^\\d{5}-\\d{3}$\")", "Ctrl+D"],
    passos: ["REGEXTEST(texto;padrão) responde VERDADEIRO se o texto segue o padrão. Padrão de CEP: ^\\d{5}-\\d{3}$.",
      "^ = começo, \\d = um algarismo, {5} = cinco vezes, - = o hífen, $ = fim. Sem ^ e $, \"X12345-678\" também passaria.",
      "Em C5: =REGEXTEST(B5;\"^\\d{5}-\\d{3}$\") e copie até C12."],
    tarefa: "Em C5:C12, REGEXTEST com o padrão de CEP (5 algarismos, hífen, 3 algarismos, nada antes nem depois).",
    monta: async function (H) { cab(H, "B4:C4", ["CEP", "VÁLIDO? ✍️"]); H.r("B5:B12").numberFormat = col(CEPS2.map(function () { return "@"; })); H.r("B5:B12").values = col(CEPS2); H.alvo("C5:C12"); },
    confere: async function (H, ctx) { var o = await lerR(H, ctx, "C5:C12"); return colOk(o, CEPS2.map(function (c) { return /^\d{5}-\d{3}$/.test(c); }), "REGEXTEST"); },
    g: { sol: "C5 =REGEXTEST(B5;\"^\\d{5}-\\d{3}$\") e Ctrl+D", conf: "C5:C12 com REGEXTEST e VERDADEIRO só nos CEPs 08673-010, 04538-133, 57000-000 e 22041-001.", arm: "Esquecer ^ e $: 12345-6789 e X8673-010 passam como válidos." },
    demo: [passo(["=REGEXTEST(B5;\"^\\d{5}-\\d{3}$\")"], "VERDADEIRO: 08673-010 segue o padrão.", async function (H) { H.r("C5").formulas = [["=REGEXTEST(" + d(H, "B5") + ",\"^\\d{5}-\\d{3}$\")"]]; }, 3200),
      passo(["Ctrl+D"], "Os que têm sobra, letra ou hífen fora do lugar ficam FALSO.", async function (H) { H.r("C6:C12").formulas = serie(7, function (i) { return ["=REGEXTEST(" + d(H, "B" + (6 + i)) + ",\"^\\d{5}-\\d{3}$\")"]; }); H.r("C5:C12").select(); }, 3400)] },
  { t: "REGEXEXTRACT: TIRAR O PEDAÇO CERTO", fim: 12, cabPropria: true, foco: "C5", keys: ["=REGEXEXTRACT(B5;\"[\\w.]+@[\\w.]+\")", "Ctrl+D"],
    passos: ["REGEXEXTRACT(texto;padrão) devolve o PEDAÇO do texto que segue o padrão, esteja onde estiver.",
      "Um e-mail: letras, algarismos, ponto ou _ ([\\w.]+), a arroba e o domínio ([\\w.]+). \\w = letra, algarismo ou _.",
      "Em C5: =REGEXEXTRACT(B5;\"[\\w.]+@[\\w.]+\") e copie até C8. (E-mails fictícios: nada de dados de clientes reais numa IA.)"],
    tarefa: "Em C5:C8, só o e-mail de cada frase, com REGEXEXTRACT.",
    monta: async function (H) { cab(H, "B4:C4", ["MENSAGEM", "E-MAIL ✍️"]); H.r("B5:B8").values = col(MAILS); H.alvo("C5:C8"); },
    confere: async function (H, ctx) { var o = await lerR(H, ctx, "C5:C8"); return colOk(o, MAILS_OK, "REGEXEXTRACT"); },
    g: { sol: "C5 =REGEXEXTRACT(B5;\"[\\w.]+@[\\w.]+\") e Ctrl+D", conf: "C5:C8 com REGEXEXTRACT e os quatro e-mails sem o resto da frase.", arm: "Tentar com EXT.TEXTO e PROCURAR: funciona numa frase e quebra na outra, porque o e-mail muda de lugar e de tamanho." },
    demo: [passo(["=REGEXEXTRACT(B5;\"[\\w.]+@[\\w.]+\")", "Ctrl+D"], "Cada frase entregou só o e-mail, em qualquer posição.", async function (H) { H.r("C5:C8").formulas = serie(4, function (i) { return ["=REGEXEXTRACT(" + d(H, "B" + (5 + i)) + ",\"[\\w.]+@[\\w.]+\")"]; }); H.r("C5:C8").select(); }, 3600)] },
  { t: "REGEXREPLACE: LIMPAR NUM GOLPE", fim: 13, cabPropria: true, foco: "C5", keys: ["=REGEXREPLACE(B5;\"\\D\";\"\")", "Ctrl+D"],
    passos: ["REGEXREPLACE(texto;padrão;troca) troca TUDO o que segue o padrão.",
      "\\D (maiúsculo) é tudo o que NÃO é algarismo. Trocar \\D por \"\" deixa só os dígitos: ponto, hífen, espaço e parêntese somem juntos.",
      "Em C5: =REGEXREPLACE(B5;\"\\D\";\"\") e copie até C9. Com SUBSTITUIR seriam três funções aninhadas."],
    tarefa: "Em C5:C9, os CPFs fictícios só com os 11 dígitos (sem ponto e sem hífen), com REGEXREPLACE.",
    monta: async function (H) { cab(H, "B4:C4", ["CPF (fictício)", "SÓ DÍGITOS ✍️"]); H.r("B5:B9").values = col(CPFS); H.alvo("C5:C9"); },
    confere: async function (H, ctx) { var o = await lerR(H, ctx, "C5:C9"); return colOk(o, CPFS.map(function (c) { return c.replace(/\D/g, ""); }), "REGEXREPLACE"); },
    g: { sol: "C5 =REGEXREPLACE(B5;\"\\D\";\"\") e Ctrl+D", conf: "C5:C9 com REGEXREPLACE e só os 11 dígitos de cada CPF (como texto).", arm: "\\d minúsculo no lugar de \\D: some tudo o que É algarismo e sobram só os pontos e hífens." },
    demo: [passo(["=REGEXREPLACE(B5;\"\\D\";\"\")", "Ctrl+D"], "Ponto e hífen saíram de uma vez: só os 11 dígitos.", async function (H) { H.r("C5:C9").formulas = serie(5, function (i) { return ["=REGEXREPLACE(" + d(H, "B" + (5 + i)) + ",\"\\D\",\"\")"]; }); H.r("C5:C9").select(); }, 3600)] },
  { t: "AGRUPARPOR: O RESUMO NUMA FÓRMULA", fim: 18, cabPropria: true, foco: "E5", keys: ["=AGRUPARPOR(B5:B16;C5:C16;SOMA)"],
    passos: ["AGRUPARPOR(o que agrupa; o que resume; a função) faz numa fórmula só o que a tabela dinâmica faz: um total por grupo.",
      "Em E5: =AGRUPARPOR(B5:B16;C5:C16;SOMA). O resultado se despeja: uma linha por loja, em ordem, e o Total no fim.",
      "Troque SOMA por MÉDIA ou CONT.NÚM para outro resumo. Mudou um dado em C, o resumo muda na hora (sem Atualizar)."],
    tarefa: "Em E5, o total de vendas por loja com AGRUPARPOR (uma fórmula só, que se despeja).",
    monta: async function (H) { cab(H, "B4:C4", ["LOJA", "VENDAS"]); H.r("B5:C16").values = LOJAS; H.r("E4").values = [["RESUMO ✍️ (E5)"]]; H.r("E4").format.font.bold = true; },
    confere: async function (H, ctx) { var o = await lerR(H, ctx, "E5:F11"); return eF(o.f[0][0]) && U().temFn(o.f[0][0], "GROUPBY") && noDespejo(o.v, somaPor(LOJAS)); },
    g: { sol: "E5 =AGRUPARPOR(B5:B16;C5:C16;SOMA)", conf: "E5 com AGRUPARPOR (GROUPBY) e, no despejo, Centro 2340, Leste 1000, Norte 1510 e Sul 1640 (mais o Total).", arm: "Escrever alguma coisa embaixo de E5: o despejo não cabe e aparece #DESPEJAR!." },
    demo: [passo(["=AGRUPARPOR(B5:B16;C5:C16;SOMA)"], "Uma fórmula, quatro lojas e o Total. Nenhum arrastar.", async function (H) { H.r("E5").formulas = [["=GROUPBY(" + d(H, "B5:B16") + "," + d(H, "C5:C16") + ",SUM)"]]; H.r("E5").select(); }, 3800)] },
  { t: "CAIXA DE SELEÇÃO NA CÉLULA", fim: 13, cabPropria: true, foco: "C5", keys: ["C5:C10", "Inserir", "Caixa de Seleção", "Espaço", "=CONT.SE(C5:C10;VERDADEIRO)"],
    passos: ["Selecione C5:C10 e vá em Inserir › Caixa de Seleção: cada célula vira uma caixinha que vale VERDADEIRO (marcada) ou FALSO.",
      "Marque com o mouse ou com a barra de Espaço. Marque só as tarefas que têm ✔ na coluna D.",
      "Em E5: =CONT.SE(C5:C10;VERDADEIRO) conta as marcadas. A caixa é um valor: fórmulas, filtros e formatação condicional enxergam."],
    tarefa: "Caixas de seleção em C5:C10, marcadas só onde D tem ✔, e em E5 a contagem das marcadas.",
    monta: async function (H) { cab(H, "B4:D4", ["TAREFA", "FEITA? ☑️", "CHECAGEM"]); H.r("B5:B10").values = col(TAREFAS.map(function (t) { return t[0]; })); H.r("D5:D10").values = col(TAREFAS.map(function (t) { return t[1] ? "✔" : ""; }));
      H.r("E4").values = [["MARCADAS ✍️"]]; H.r("E4").format.font.bold = true; },
    confere: async function (H, ctx) { var o = await lerR(H, ctx, "C5:C10"), e = await lerR(H, ctx, "E5");
      return o.v.every(function (l, i) { return l[0] === TAREFAS[i][1] && !eF(o.f[i][0]); }) && eF(e.f[0][0]) && perto(e.v[0][0], 4); },
    g: { sol: "C5:C10 › Inserir › Caixa de Seleção; marcar C5, C6, C8 e C10; E5 =CONT.SE(C5:C10;VERDADEIRO)", conf: "C5:C10 = VERDADEIRO nas linhas com ✔ e FALSO nas outras, sem fórmula; E5 = 4 com fórmula.", arm: "Digitar VERDADEIRO à mão funciona para a conta, mas a turma perde a caixinha clicável (que é o objetivo do comando)." },
    demo: [passo(["Inserir", "Caixa de Seleção"], "As células viraram caixinhas (todas FALSO no começo).", async function (H) { H.r("C5:C10").values = col(TAREFAS.map(function () { return false; })); }, 3200),
      passo(["Espaço"], "Marcadas as feitas.", async function (H) { H.r("C5:C10").values = col(TAREFAS.map(function (t) { return t[1]; })); }, 3000),
      passo(["=CONT.SE(C5:C10;VERDADEIRO)"], "4 tarefas feitas.", async function (H) { H.r("E5").formulas = [["=COUNTIF(" + d(H, "C5:C10") + ",TRUE)"]]; H.r("E5").select(); }, 3000)] },
  { t: "AUTOMATIZAR: GRAVAR AÇÕES (SCRIPTS DO OFFICE)", fim: 14, cabPropria: true, foco: "B4", keys: ["Automatizar", "Gravar Ações", "Ctrl+N", "Todas as Bordas", "Parar", "Executar"],
    passos: ["A guia Automatizar grava o que você faz como um Script do Office (TypeScript): roda no Excel de mesa e no Excel para a Web, e pode ser chamado pelo Power Automate.",
      "Automatizar › Gravar Ações. Selecione B4:E4, Ctrl+N e uma cor de preenchimento; depois B4:E10 › Todas as Bordas. Parar.",
      "Limpe os formatos de B4:E10 e rode: Automatizar › Todos os Scripts › o seu script › Executar. (Sem a guia Automatizar no laboratório, a macro do E25 faz o mesmo.)"],
    tarefa: "Grave um script que deixa B4:E4 em negrito com preenchimento e põe Todas as Bordas em B4:E10. Limpe os formatos e execute o script.",
    monta: async function (H) { H.r("B4:E4").values = [["CARRO", "TESTE", "RESULTADO", "DATA"]]; H.r("B5:E10").values = serie(6, function (i) { return ["Protótipo " + (i + 1), ["fronteira", "vazio", "texto", "zero", "teto", "ramo"][i], i % 3 ? "passou" : "bateu", "20/12"]; }); },
    confere: async function (H, ctx) { var P = await props(ctx, H.r("B4:E4"), 1, 4), B = await bordas(ctx, H.r("B4:E10"));
      return P[0].every(function (x) { return x.bold === true && !semFundo(x.fill); }) && LADOS.every(function (l) { return temLinha(B[l]); }); },
    g: { sol: "Automatizar › Gravar Ações › (B4:E4: Ctrl+N + preenchimento; B4:E10: Todas as Bordas) › Parar › Limpar Formatos › Todos os Scripts › Executar", conf: "B4:E4 em negrito e com fundo; B4:E10 com todas as bordas (o PALCO confere o efeito, não o script).", arm: "Gravar com a seleção já feita antes de começar: o script não grava o clique e formata o lugar errado quando roda." },
    demo: [passo(["Automatizar", "Gravar Ações"], "Gravando: tudo o que você faz vira código. (O PALCO não grava scripts: ele mostra o efeito.)", async function (H) { H.r("B4:E4").select(); }, 3000),
      passo(["Ctrl+N", "Preenchimento", "Todas as Bordas"], "Cabeçalho em negrito, cor e bordas na tabela.", async function (H) { var r = H.r("B4:E4"); r.format.font.bold = true; r.format.fill.color = "#F4D03F"; var t = H.r("B4:E10"); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (l) { t.format.borders.getItem(l).style = "Continuous"; }); }, 3400),
      passo(["Parar", "Todos os Scripts", "Executar"], "Parar. Depois de limpar os formatos, Executar refaz tudo num clique.", async function (H) { H.r("B5").select(); }, 3000)] }
];
var CMD = { cod: 26, aba: "COMANDO E26", titulo: "A OFICINA <span>DA IA</span>", resumo: "A OFICINA DA IA · seu resumo: traduzir a fórmula da IA, Analisar Dados, casos-teste na fronteira, 2ª solução e contador, REGEXTEST, REGEXEXTRACT, REGEXREPLACE, AGRUPARPOR, caixa de seleção e Automatizar", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Por que uma fórmula que a IA escreveu precisa ser testada antes de ir para uma planilha de verdade? O que pode dar errado?",
  "Quais bonecos (casos-teste) você testa primeiro numa regra com limite? E numa conta com divisão?",
  "Na Pista Ninja, qual REGEX deu mais trabalho? Como você descobriu o que o padrão aceitava a mais ou a menos?",
  "Que cuidado você toma com os dados quando pede ajuda a uma IA? Onde, no seu trabalho, a IA ajudaria e onde você não usaria?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>26</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e26 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, PERG: PERG, TR26: TR26, NOTAS: NOTAS, COMPRAS: COMPRAS, CEPS: CEPS, CEP_OK: CEP_OK, FRASES: FRASES, PEDS: PEDS, FONES: FONES, DIG: DIG, SETORES: SETORES, SOMA_SET: SOMA_SET,
  QTDS: QTDS, PRECOS: PRECOS, CEPS2: CEPS2, MAILS: MAILS, MAILS_OK: MAILS_OK, CPFS: CPFS, LOJAS: LOJAS, TAREFAS: TAREFAS, somaPor: somaPor, desc: desc };

PALCO.modulos[26] = {
  etapas: [
    { id: "aquec1", ic: "🧪", t: "Aquecimento · A Bancada de Testes", d: "12 pedidos numa bancada só, feitos junto com o professor e com as teclas à vista: trazer a fórmula da IA para o português, boneco na fronteira, 2ª solução e CONFERE, REGEXTEST, REGEXEXTRACT, REGEXREPLACE, AGRUPARPOR e caixas de seleção", min: 25, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🤖", t: "A oficina da IA", d: "10 comandos: traduzir a fórmula da IA, Analisar Dados, casos-teste na fronteira, 2ª solução e contador, REGEXTEST, REGEXEXTRACT, REGEXREPLACE, AGRUPARPOR, caixa de seleção e Automatizar › Gravar Ações", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · IA e REGEX", d: "24 obstáculos em 8 estações: tradução, fronteira, conferência, REGEXTEST, REGEXEXTRACT, REGEXREPLACE, AGRUPARPOR e caixas de seleção", min: 40, abrir: usa(function (M, c) { M.pista(c, "e26_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚗", t: "Desafio: O LABORATÓRIO DE CRASH TEST", d: "7 fases + segredo · uma IA projeta os carros (fórmulas) e você decide o que vai para a rua: traduz, monta o boneco que faz o carro bater, escreve a sua 2ª solução, conserta e caça mutantes. Antes de aceitar cada decisão, o PALCO solta a bateria de bonecos", min: 70, abrir: extra("e26_crash.js", "O LABORATÓRIO <span>DE CRASH TEST</span>") }]
};
