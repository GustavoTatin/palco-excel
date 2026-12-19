// PALCO EXCEL · Encontro 16 · SOMASES, funções BD, Filtro Avançado e Subtotal (motor comum: motor.js)
// Etapas: Feira Relâmpago (aquecimento, uma rodada só) · A central de consultas (10 comandos) · Pista Ninja · Reflexão · Desafio O CÉU SOB ENCOMENDA (e16_ceu.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Fórmulas pela API vão em inglês com vírgula (SUMIFS, COUNTIFS, AVERAGEIFS, DSUM, DCOUNT, DCOUNTA, DAVERAGE, DMAX, DMIN, DGET, SUBTOTAL);
// o Excel do aluno mostra SOMASES, CONT.SES, MÉDIASES, BDSOMA, BDCONTAR, BDCONTARA, BDMÉDIA, BDMÁX, BDMÍN, BDEXTRAIR e SUBTOTAL.
// A física da aula: SOMASES compara o texto INTEIRO; na grade de critérios das funções BD e do Filtro Avançado, texto quer dizer "COMEÇA COM"
// (Ana pega Anabela). Texto exato na grade: ="=Ana". Mesma linha = E; linhas diferentes = OU; linha vazia no intervalo = TODOS.
// O Filtro Avançado não tem API no Office.js: o PALCO confere o resultado copiado (e na demonstração escreve o resultado, explicando a caixa).
// O Subtotal é conferido pelas fórmulas SUBTOTAL que o comando Dados › Subtotal insere (cada total bate com o seu grupo e o geral não conta duas vezes).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; } // local: o motor só chega quando a etapa abre
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function fx(v, fns, re) {
  return { ok: function (x) { var u = U(); return u.eF(x.f) && u.igual(x.v, v) && [].concat(fns || []).every(function (n) { return u.temFn(x.f, n); }) && (!re || re.test(u.norm(x.f))); } };
}
function cont(f) { var u = U(); return u.temFn(f, "DCOUNT") || u.temFn(f, "DCOUNTA"); }
// Subtotal: lê a faixa (linhas de B a D, por exemplo) e confere os totais que o comando inseriu. c = coluna do grupo, v = coluna do valor (índices na faixa)
function subtot(F, V, c, v) {
  var u = U(), sub = [], rec = [], g = [], fim = -1;
  for (var i = 0; i < F.length; i++) {
    var f = String(F[i][v]);
    if (u.eF(f) && /SUBTOTAL\((9|109),/.test(u.norm(f))) { sub.push(i); fim = i; }
  }
  if (sub.length < 2) return { ok: false, n: sub.length };
  var tot = 0, ini = 0, vistos = {}, ok = true;
  for (var s = 0; s < sub.length - 1; s++) {
    var soma = 0, nome = null, n = 0;
    for (var r = ini; r < sub[s]; r++) {
      var nm = String(V[r][c]).trim(); if (nm === "" && V[r][v] === "") continue;
      if (nome == null) nome = nm; else if (u.semAcento(nm) !== u.semAcento(nome)) ok = false;
      if (typeof V[r][v] === "number") soma += V[r][v]; n++;
    }
    if (!n || vistos[u.semAcento(nome)]) ok = false; vistos[u.semAcento(nome)] = 1;
    if (typeof V[sub[s]][v] !== "number" || Math.abs(V[sub[s]][v] - soma) > 1e-6) ok = false;
    tot += soma; ini = sub[s] + 1;
  }
  if (ini !== sub[sub.length - 1]) ok = false; // nada solto entre o último grupo e o total geral
  if (Math.abs(V[fim][v] - tot) > 1e-6) ok = false;
  return { ok: ok, grupos: sub.length - 1, total: V[fim][v] };
}

// ======================================================================= AQUECIMENTO · FEIRA RELÂMPAGO (os comandos NOVOS da E16, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista. As vendas da feira ficam em H4:K12; as grades de critérios em M4:N5, P4:P6, R4:R5 e S4:T5;
// o VALOR MÍNIMO em Q9; o Filtro Avançado copia para H15; a mini tabela do Subtotal fica em H20:I25 (embaixo de tudo, porque o Subtotal insere linhas).
var FEIRA = [["Ana", "Bolo", 2, 30], ["Anabela", "Torta", 1, 25], ["Bia", "Bolo", 3, 45], ["Caio", "Pão", 5, 10], ["Ana", "Torta", 2, 50], ["Bia", "Pão", 4, 8], ["Caio", "Bolo", 1, 15], ["Anabela", "Bolo", 2, 30]];
var TURNOS = [["Manhã", 10], ["Manhã", 20], ["Tarde", 5], ["Tarde", 15], ["Noite", 30]];
var AQ = {
  cod: 16, aba: "AQUECIMENTO E16", titulo: "FEIRA <span>RELÂMPAGO</span>", ic: "🛒", t3: 360, t2: 540, linhas: 32,
  regra1: "Os comandos novos da aula, juntos com o professor: SOMASES, CONT.SES, MÉDIASES, o critério com &, a grade de critérios das funções BD, o Filtro Avançado e o Subtotal. As vendas da feira estão em H4:K12.",
  dica: "Na grade de critérios: mesma linha = E, linhas diferentes = OU. Texto na grade quer dizer COMEÇA COM (Ana pega Anabela). Para o texto exato: =\"=Ana\".",
  apoio: "Os pedidos 5 a 10 pedem que você escreva o critério na grade antes da fórmula.",
  monta: async function (ws, ctx) {
    function g(a) { return ws.getRange(a); }
    function cab(a, cor) { var c = g(a); c.format.fill.color = cor || "#7A1F2B"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
    function tit(a, t) { g(a).values = [[t]]; g(a).format.font.bold = true; g(a).format.font.color = "#7A1F2B"; }
    tit("H3", "🛒 VENDAS DA FEIRA"); g("H4:K12").values = [["VENDEDOR", "PRODUTO", "QTD", "VALOR"]].concat(FEIRA); cab("H4:K4");
    tit("M3", "GRADE 1"); g("M4:N4").values = [["VENDEDOR", "PRODUTO"]]; cab("M4:N4", "#1F3A5F");
    tit("P3", "GRADE 2 (OU)"); g("P4").values = [["PRODUTO"]]; cab("P4", "#1F3A5F");
    tit("R3", "GRADE 3"); g("R4").values = [["VENDEDOR"]]; cab("R4", "#1F3A5F");
    tit("S3", "GRADE 4"); g("S4:T4").values = [["VENDEDOR", "PRODUTO"]]; cab("S4:T4", "#1F3A5F");
    ["M5:N5", "P5:P6", "R5", "S5:T5"].forEach(function (a) { g(a).format.fill.color = "#FFF6D6"; });
    g("P9:Q9").values = [["VALOR MÍNIMO", 25]]; g("P9").format.font.bold = true; g("Q9").format.fill.color = "#E8EEF6";
    tit("H14", "📋 O FILTRO AVANÇADO COPIA PARA CÁ (H15)");
    tit("H19", "🧾 TURNOS (Subtotal aqui)"); g("H20:I25").values = [["TURNO", "VENDAS"]].concat(TURNOS); cab("H20:I20", "#4F6228");
    g("H:K").format.columnWidth = 64; g("M:T").format.columnWidth = 64; g("G:G").format.columnWidth = 14; g("L:L").format.columnWidth = 14; g("O:O").format.columnWidth = 14;
    await ctx.sync();
  },
  pedidos: [[
    Q("Total vendido pela Ana com SOMASES (Anabela é outra pessoa: aqui o texto é exato)", ["=SOMASES(", "K5:K12", ";H5:H12", ";\"Ana\")"], fx(80, "SUMIFS")),
    Q("Quantas vendas de Bolo valeram 30 ou mais? (CONT.SES: dois critérios)", ["=CONT.SES(", "I5:I12;\"Bolo\"", ";K5:K12;\">=30\")"], fx(3, "COUNTIFS")),
    Q("Valor médio das vendas de Bolo (MÉDIASES)", ["=MÉDIASES(", "K5:K12", ";I5:I12;\"Bolo\")"], fx(30, "AVERAGEIFS")),
    Q("Quantas vendas chegam ao VALOR MÍNIMO de Q9? O critério junta o sinal e a célula com &", ["=CONT.SES(", "K5:K12", ";\">=\"&Q9", ")"], fx(5, "COUNTIFS", /">="&\$?Q\$?9/)),
    Q("GRADE 1: escreva Bia em M5. Total da Bia com BDSOMA (o banco de dados vai COM o cabeçalho)", ["M5: Bia", "=BDSOMA(", "H4:K12", ";\"VALOR\"", ";M4:N5)"], fx(53, "DSUM")),
    Q("Mesma grade: quantas vendas a Bia fez? (BDCONTAR no campo QTD)", ["=BDCONTAR(", "H4:K12;\"QTD\"", ";M4:N5)"],
      { ok: function (x) { var u = U(); return u.eF(x.f) && u.igual(x.v, 2) && cont(x.f); } }),
    Q("Mesma grade: a QTD média da Bia (BDMÉDIA)", ["=BDMÉDIA(", "H4:K12;\"QTD\"", ";M4:N5)"], fx(3.5, "DAVERAGE")),
    Q("GRADE 2 (OU): Torta em P5 e Pão em P6. Total com BDSOMA", ["P5: Torta", "P6: Pão", "=BDSOMA(", "H4:K12;\"VALOR\"", ";P4:P6)"], fx(93, "DSUM")),
    Q("GRADE 3: escreva só Ana em R5 e some com BDSOMA. Repare: a Anabela entrou junto (na grade, texto = começa com)", ["R5: Ana", "=BDSOMA(", "H4:K12;\"VALOR\"", ";R4:R5)"], fx(135, "DSUM")),
    Q("GRADE 4: =\"=Ana\" em S5 (Ana exata) e Torta em T5. O VALOR dessa venda com BDEXTRAIR", ["S5: =\"=Ana\"", "T5: Torta", "=BDEXTRAIR(", "H4:K12;\"VALOR\"", ";S4:T5)"], fx(50, "DGET")),
    Q("Filtro Avançado: Dados › Avançado › Copiar para outro local. Lista H4:K12, critérios M4:N5, copiar para H15", ["Dados", "Avançado", "H4:K12", "M4:N5", "H15"],
      { fora: "H15:K17", ok: function (x, q) {
        var r = q("H15:K18"), u = U(), cab = ["VENDEDOR", "PRODUTO", "QTD", "VALOR"], bia = FEIRA.filter(function (l) { return l[0] === "Bia"; });
        return cab.every(function (c, j) { return u.igual(r.v[0][j], c); }) && bia.every(function (l, i) { return l.every(function (c, j) { return u.igual(r.v[1 + i][j], c); }); }) && r.v[3].every(function (c) { return c === ""; });
      } }),
    Q("Subtotal: selecione H20:I25 › Dados › Subtotal (a cada alteração em TURNO, usar Soma, em VENDAS)", ["H20:I25", "Dados", "Subtotal", "TURNO", "Soma", "VENDAS"],
      { fora: "H20:I30", ok: function (x, q) { var r = q("H21:I31"), s = subtot(r.f, r.v, 0, 1); return s.ok && s.grupos === 3 && s.total === 80; } })]]
};

// ======================================================================= A CENTRAL DE CONSULTAS (10 comandos)
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function um(k, d, chave, ms) { return passo(k, d, async function (H, ctx, Mg) { U().escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, d, chaves, ms) { return passo(k, d, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); U().escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
function escreve(k, d, a, v, ms) { return passo(k, d, async function (H) { [].concat(a).forEach(function (x, i) { var y = [].concat(v)[i]; if (/^=/.test(y)) H.r(x).formulas = [[y]]; else H.r(x).values = [[y]]; }); H.r([].concat(a)[0]).select(); }, ms); }
function vai(a) { return async function (H) { H.r(a).select(); }; }
function ap(v, f) { return function (i) { return f(v[i], i); }; }
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
function media(v) { return soma(v) / v.length; }
function moldura(lista) { return async function (H) { lista.forEach(function (a) { var c = H.r(a); c.format.fill.color = "#1F3A5F"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }); }; }

var C1 = [["Ana", "FERRAGENS", 120], ["Bia", "TINTAS", 80], ["Ana", "TINTAS", 60], ["Caio", "FERRAGENS", 200], ["Bia", "FERRAGENS", 150], ["Ana", "FERRAGENS", 90], ["Caio", "TINTAS", 40], ["Bia", "FERRAGENS", 30]];
var C2 = [["Rui", "TROCA DE ÓLEO", 25], ["Lia", "FREIO", 50], ["Rui", "FREIO", 40], ["Téo", "ALINHAMENTO", 35], ["Lia", "TROCA DE ÓLEO", 20], ["Téo", "FREIO", 55], ["Rui", "ALINHAMENTO", 30], ["Lia", "ALINHAMENTO", 45]];
var C3 = [["Martelo", 45], ["Furadeira", 320], ["Trena", 28], ["Alicate", 52], ["Serrote", 50], ["Esquadro", 35], ["Lixadeira", 280], ["Chave de fenda", 18]];
var C4 = [["Ana", "Sul", "Parafuso", 120], ["Bia", "Norte", "Prego", 80], ["Caio", "Sul", "Prego", 60], ["Ana", "Sul", "Parafuso", 90], ["Bia", "Sul", "Parafuso", 150], ["Caio", "Norte", "Parafuso", 70], ["Ana", "Norte", "Prego", 40], ["Bia", "Sul", "Prego", 30]];
var C5 = [["Marta", "MANUTENÇÃO", 6], ["Rui", "PRODUÇÃO", 4], ["Lia", "MANUTENÇÃO", "FOLGA"], ["Téo", "MANUTENÇÃO", 3], ["Ivo", "PRODUÇÃO", 8], ["Ana", "MANUTENÇÃO", 5], ["Gil", "PRODUÇÃO", "FOLGA"], ["Eva", "QUALIDADE", 2]];
var C6 = [["Loja A", "Santos", 300], ["Loja B", "Mogi", 650], ["Loja C", "Suzano", 200], ["Loja D", "Santos", 120], ["Loja E", "Suzano", 800], ["Loja F", "Mogi", 90], ["Loja G", "Santos", 510], ["Loja H", "Poá", 400]];
var C7 = [["Ana", "Cabo", 120], ["Anabela", "Plug", 300], ["Ana", "Fita", 45], ["Bia", "Cabo", 210], ["Anabela", "Fita", 15], ["Ana", "Plug", 80], ["Bia", "Fita", 60], ["Caio", "Cabo", 95]];
var C8 = [["P-10", "Parafuso M6", 500], ["P-20", "Porca M6", 320], ["P-200", "Arruela 1/4", 150], ["P-30", "Bucha 8", 80], ["P-21", "Porca M8", 45], ["P-300", "Rebite", 600], ["P-40", "Prego 17x21", 900], ["P-201", "Arruela 3/8", 60]];
var C9 = [[101, "Loja A", "Santos", 300], [102, "Loja B", "Mogi", 650], [103, "Loja C", "Suzano", 200], [104, "Loja D", "Santos", 120], [105, "Loja E", "Suzano", 800], [106, "Loja F", "Mogi", 90], [107, "Loja G", "Santos", 510], [108, "Loja H", "Poá", 400]];
var C9R = C9.filter(function (l) { return l[2] === "Suzano" || (l[2] === "Mogi" && l[3] >= 500); });
var C10 = [["TINTAS", "Rolo", 35], ["FERRAGENS", "Martelo", 45], ["ELÉTRICA", "Fio 2,5 mm", 180], ["TINTAS", "Lata 18 L", 320], ["FERRAGENS", "Trena", 28], ["ELÉTRICA", "Disjuntor", 60], ["TINTAS", "Pincel", 12], ["FERRAGENS", "Alicate", 52]];
var ORD10 = ["ELÉTRICA", "FERRAGENS", "TINTAS"];
function sumifs(v, ci, crit, cv) { return soma(v.filter(function (l) { return crit.every(function (c, j) { return c(l[ci[j]]); }); }).map(function (l) { return l[cv]; })); }
function eq(x) { return function (y) { return y === x; }; }
var VEND = ["Ana", "Bia", "Caio"], TEC = ["Rui", "Lia", "Téo"];

// o Subtotal da demonstração: classifica e escreve os grupos com SUBTOTAL(9;…) e o total geral (o bloco é o último da aba: as linhas novas cabem embaixo)
function layout10() {
  var L = [], ini = 5;
  ORD10.forEach(function (s) {
    var g = C10.filter(function (l) { return l[0] === s; }); g.forEach(function (l) { L.push([l[0], l[1], l[2]]); });
    var a = ini, b = ini + g.length - 1; L.push([s + " Total", "", "=SUBTOTAL(9,D" + a + ":D" + b + ")"]); ini = b + 2;
  });
  L.push(["Total Geral", "", "=SUBTOTAL(9,D5:D" + (ini - 1) + ")"]);
  return L;
}

var MAGICAS = [
  { fim: 12, t: "SOMASES: SOMA COM VÁRIOS CRITÉRIOS", keys: ["=SOMASES(", "$D$5:$D$12", ";$B$5:$B$12;F5", ";$C$5:$C$12;\"FERRAGENS\")", "Ctrl+D"],
    passos: ["SOMASES( ) soma só as linhas que passam em TODOS os critérios. O PRIMEIRO argumento é o que vai ser somado (ao contrário do SOMASE).",
      "Depois vêm os pares intervalo;critério: =SOMASES($D$5:$D$12;$B$5:$B$12;F5;$C$5:$C$12;\"FERRAGENS\"). O vendedor vem da célula F5.",
      "Os intervalos vão travados com $ (F4) porque a fórmula desce. No SOMASES o texto é exato: \"Ana\" não pega \"Anabela\"."],
    tarefa: "G5:G7 = quanto cada vendedor vendeu no setor FERRAGENS (SOMASES, o vendedor vem de F5).",
    cab: ["B4:D4", ["VENDEDOR", "SETOR", "VALOR (R$)"]], vals: [["B5:D12", C1], ["F4:G4", [["VENDEDOR", "FERRAGENS (R$)"]]], ["F5:F7", VEND.map(function (x) { return [x]; })]], alvo: "G5:G7",
    monta: moldura(["F4:G4"]), viva: [["G5:G7", "SUMIFS($D$5:$D$12,$B$5:$B$12,F5,$C$5:$C$12,\"FERRAGENS\")", "n"]],
    conf: [{ a: "G5:G7", v: ap(VEND, function (n) { return sumifs(C1, [0, 1], [eq(n), eq("FERRAGENS")], 2); }), fn: "SUMIFS" }],
    sol: { "G5:G7": "=SUMIFS($D$5:$D$12,$B$5:$B$12,F5,$C$5:$C$12,\"FERRAGENS\")" } },
  { fim: 12, t: "CONT.SES E MÉDIASES", keys: ["=CONT.SES(", "$B$5:$B$12;F5", ";$D$5:$D$12;\">30\")", "·", "=MÉDIASES(", "$D$5:$D$12", ";$B$5:$B$12;F5)"],
    passos: ["CONT.SES( ) conta as linhas que passam em todos os pares intervalo;critério. Não tem intervalo de soma.",
      "MÉDIASES( ) é como o SOMASES: primeiro o intervalo da média, depois os pares. =MÉDIASES($D$5:$D$12;$B$5:$B$12;F5).",
      "Critério com sinal vai entre aspas: \">30\" (mais de 30). \">=30\" já conta o 30. Se ninguém passar, a MÉDIASES dá #DIV/0!."],
    tarefa: "G5:G7 = quantos serviços de MAIS de 30 min cada técnico fez (CONT.SES) e H5:H7 = a média de minutos dele (MÉDIASES).",
    cab: ["B4:D4", ["TÉCNICO", "SERVIÇO", "MINUTOS"]], vals: [["B5:D12", C2], ["F4:H4", [["TÉCNICO", "MAIS DE 30 MIN", "MÉDIA (min)"]]], ["F5:F7", TEC.map(function (x) { return [x]; })]], alvo: "G5:H7",
    nf: [["H5:H7", "0.0"]], monta: moldura(["F4:H4"]),
    viva: [["G5:G7", "COUNTIFS($B$5:$B$12,F5,$D$5:$D$12,\">30\")", "n"], ["H5:H7", "AVERAGEIFS($D$5:$D$12,$B$5:$B$12,F5)", "n"]],
    conf: [{ a: "G5:G7", v: ap(TEC, function (n) { return C2.filter(function (l) { return l[0] === n && l[2] > 30; }).length; }), fn: "COUNTIFS" },
      { a: "H5:H7", v: ap(TEC, function (n) { return media(C2.filter(function (l) { return l[0] === n; }).map(function (l) { return l[2]; })); }), fn: "AVERAGEIFS" }],
    sol: { "G5:G7": "=COUNTIFS($B$5:$B$12,F5,$D$5:$D$12,\">30\")", "H5:H7": "=AVERAGEIFS($D$5:$D$12,$B$5:$B$12,F5)" } },
  { fim: 12, t: "O CRITÉRIO QUE VEM DE UMA CÉLULA (&)", keys: ["=CONT.SES(", "C5:C12", ";\">=\"&G5", ")", "·", "=SOMASES(", "C5:C12;C5:C12", ";\">=\"&G5)"],
    passos: ["O limite muda (hoje 50, amanhã 100). Em vez de escrever \">=50\" dentro da fórmula, o limite fica numa célula: G5.",
      "O sinal vai entre aspas e o & cola a célula: \">=\"&G5. =CONT.SES(C5:C12;\">=\"&G5). Escrever \">=G5\" é o erro clássico: aí G5 vira texto.",
      "Troque o 50 de G5 por 100: os dois resultados mudam sozinhos. É isso que o painel de um sistema faz."],
    tarefa: "G6 = QUANTOS produtos custam no mínimo o PREÇO MÍNIMO de G5 e G7 = o TOTAL deles (o critério junta \">=\" e G5 com &).",
    cab: ["B4:C4", ["PRODUTO", "PREÇO (R$)"]], vals: [["B5:C12", C3], ["F5:G5", [["PREÇO MÍNIMO", 50]]], ["F6:F7", [["QUANTOS"], ["TOTAL (R$)"]]]], alvo: "G6:G7",
    monta: async function (H) { H.r("F5:F7").format.font.bold = true; H.r("G5").format.fill.color = "#E8EEF6"; },
    conf: [{ a: "G6", v: C3.filter(function (l) { return l[1] >= 50; }).length, fn: "COUNTIFS", re: /">="&\$?G\$?\d+/ },
      { a: "G7", v: soma(C3.filter(function (l) { return l[1] >= 50; }).map(function (l) { return l[1]; })), fn: "SUMIFS", re: /">="&\$?G\$?\d+/ }],
    sol: { "G6": "=COUNTIFS(C5:C12,\">=\"&G5)", "G7": "=SUMIFS(C5:C12,C5:C12,\">=\"&G5)" } },
  { fim: 12, t: "A GRADE DE CRITÉRIOS E O BDSOMA", keys: ["G5: Sul", "H5: Parafuso", "·", "=BDSOMA(", "B4:E12", ";\"VALOR\"", ";G4:H5)"],
    passos: ["As funções BD trabalham com uma GRADE DE CRITÉRIOS: em cima, os cabeçalhos iguaizinhos aos da tabela; embaixo, o que você procura.",
      "Escreva Sul em G5 e Parafuso em H5 (mesma linha = E). =BDSOMA(B4:E12;\"VALOR\";G4:H5): banco de dados COM o cabeçalho, o campo pelo nome e a grade.",
      "Mudou a pergunta? Muda a grade, a fórmula fica. Troque Sul por Norte e veja o total mudar."],
    tarefa: "Escreva Sul em G5 e Parafuso em H5. H7 = TOTAL das vendas de Parafuso na região Sul (BDSOMA com a grade G4:H5).",
    cab: ["B4:E4", ["VENDEDOR", "REGIÃO", "PRODUTO", "VALOR"]], vals: [["B5:E12", C4], ["G4:H4", [["REGIÃO", "PRODUTO"]]], ["G7", [["TOTAL (R$)"]]]], alvo: ["G5:H5", "H7"],
    monta: moldura(["G4:H4"]),
    conf: [{ a: "G5", v: "Sul", f: false }, { a: "H5", v: "Parafuso", f: false }, { a: "H7", v: sumifs(C4, [1, 2], [eq("Sul"), eq("Parafuso")], 3), fn: "DSUM" }],
    sol: { "H7": "=DSUM(B4:E12,\"VALOR\",G4:H5)" } },
  { fim: 12, t: "BDCONTAR, BDCONTARA E BDMÉDIA", keys: ["=BDCONTAR(", "B4:D12;\"HORAS EXTRAS\"", ";F4:F5)", "·", "=BDCONTARA(", "B4:D12;\"FUNCIONÁRIO\"", ";F4:F5)", "·", "=BDMÉDIA(", "…)"],
    passos: ["A grade F4:F5 já pede o setor MANUTENÇÃO. As funções BD usam sempre os mesmos três argumentos: banco de dados, campo, grade.",
      "BDCONTAR conta só NÚMEROS do campo: quem está de FOLGA não entra. BDCONTARA conta o que não está vazio: no campo FUNCIONÁRIO, conta pessoas.",
      "BDMÉDIA faz a média do campo, só nas linhas da grade. A FOLGA (texto) fica fora da conta."],
    tarefa: "G7 = BDCONTAR das HORAS EXTRAS, G8 = BDCONTARA dos FUNCIONÁRIOS e G9 = BDMÉDIA das HORAS EXTRAS, todos com a grade F4:F5.",
    cab: ["B4:D4", ["FUNCIONÁRIO", "SETOR", "HORAS EXTRAS"]], vals: [["B5:D12", C5], ["F4:F5", [["SETOR"], ["MANUTENÇÃO"]]], ["F7:F9", [["BDCONTAR (horas)"], ["BDCONTARA (pessoas)"], ["BDMÉDIA (horas)"]]]], alvo: "G7:G9",
    nf: [["G9", "0.00"]], monta: async function (H) { await moldura(["F4"])(H); H.r("F7:F9").format.font.bold = true; },
    conf: [{ a: "G7", v: 3, fn: "DCOUNT" }, { a: "G8", v: 4, fn: "DCOUNTA" }, { a: "G9", v: 14 / 3, fn: "DAVERAGE" }],
    sol: { "G7": "=DCOUNT(B4:D12,\"HORAS EXTRAS\",F4:F5)", "G8": "=DCOUNTA(B4:D12,\"FUNCIONÁRIO\",F4:F5)", "G9": "=DAVERAGE(B4:D12,\"HORAS EXTRAS\",F4:F5)" } },
  { fim: 12, t: "OU NAS LINHAS DA GRADE", keys: ["F5: Santos", "G6: >=500", "·", "=BDSOMA(", "B4:D12;\"VALOR\"", ";F4:G6)"],
    passos: ["Na grade, MESMA linha quer dizer E; LINHAS DIFERENTES querem dizer OU. Cada linha é um jeito de entrar na conta.",
      "Escreva Santos em F5 (linha 1) e >=500 em G6 (linha 2). A grade agora diz: cidade Santos OU valor de 500 para cima.",
      "Cuidado com linha vazia DENTRO do intervalo da grade: ela não pede nada, então deixa entrar TODO mundo."],
    tarefa: "Grade F4:G6: Santos em F5 e >=500 em G6. G8 = TOTAL (BDSOMA) e G9 = PEDIDOS (BDCONTARA no campo CLIENTE) de quem é de Santos OU comprou 500 ou mais.",
    cab: ["B4:D4", ["CLIENTE", "CIDADE", "VALOR"]], vals: [["B5:D12", C6], ["F4:G4", [["CIDADE", "VALOR"]]], ["F8:F9", [["TOTAL (R$)"], ["PEDIDOS"]]]], alvo: ["F5:G6", "G8:G9"],
    monta: async function (H) { await moldura(["F4:G4"])(H); H.r("F8:F9").format.font.bold = true; },
    conf: [{ a: "F5", v: "Santos", f: false }, { a: "G6", v: ">=500", f: false }, { a: "G5", v: "", f: false }, { a: "F6", v: "", f: false },
      { a: "G8", v: soma(C6.filter(function (l) { return l[1] === "Santos" || l[2] >= 500; }).map(function (l) { return l[2]; })), fn: "DSUM" },
      { a: "G9", v: C6.filter(function (l) { return l[1] === "Santos" || l[2] >= 500; }).length, fn: "DCOUNTA" }],
    sol: { "G8": "=DSUM(B4:D12,\"VALOR\",F4:G6)", "G9": "=DCOUNTA(B4:D12,\"CLIENTE\",F4:G6)" } },
  { fim: 12, t: "TEXTO EXATO NA GRADE: =\"=Ana\"", keys: ["F5: Ana", "·", "F5: =\"=Ana\"", "·", "=BDMÁX(", "B4:D12;\"VALOR\";F4:F5)", "·", "=BDMÍN(", "…)"],
    passos: ["Na grade, texto quer dizer COMEÇA COM: Ana pega Ana e ANABELA. Com Ana em F5, a maior venda vira a da Anabela.",
      "Para o texto exato, a célula tem que mostrar =Ana. Escreva =\"=Ana\" (ou '=Ana com o apóstrofo). Só =Ana o Excel lê como fórmula e dá #NOME?.",
      "BDMÁX e BDMÍN dão o maior e o menor valor do campo dentro da grade. O SOMASES não tem esse problema: lá o texto já é exato."],
    tarefa: "F5 = Ana exata (=\"=Ana\"). G7 = MAIOR VENDA da Ana (BDMÁX) e G8 = MENOR VENDA da Ana (BDMÍN). A Anabela não entra.",
    cab: ["B4:D4", ["VENDEDOR", "PRODUTO", "VALOR"]], vals: [["B5:D12", C7], ["F4", [["VENDEDOR"]]], ["F7:F8", [["MAIOR VENDA"], ["MENOR VENDA"]]]], alvo: ["F5", "G7:G8"],
    monta: async function (H) { await moldura(["F4"])(H); H.r("F7:F8").format.font.bold = true; },
    conf: [{ a: "F5", v: "=Ana", f: false }, { a: "G7", v: 120, fn: "DMAX" }, { a: "G8", v: 45, fn: "DMIN" }],
    sol: { "G7": "=DMAX(B4:D12,\"VALOR\",F4:F5)", "G8": "=DMIN(B4:D12,\"VALOR\",F4:F5)" } },
  { fim: 12, t: "BDEXTRAIR: UM REGISTRO SÓ", keys: ["F5: =\"=P-20\"", "·", "=BDEXTRAIR(", "B4:D12;\"PEÇA\"", ";F4:F5)"],
    passos: ["BDEXTRAIR( ) devolve o valor de UM registro: o único que passa na grade. =BDEXTRAIR(B4:D12;\"PEÇA\";F4:F5).",
      "Com P-20 na grade, começa com pega P-20, P-200 e P-201: são três, e o BDEXTRAIR dá #NÚM!. Nenhum registro dá #VALOR!.",
      "A grade exata =\"=P-20\" deixa um só. O #NÚM! é um aviso útil: a sua pergunta não aponta para um registro só."],
    tarefa: "F5 = o código P-20 exato. G7 = a PEÇA e G8 = o ESTOQUE do P-20, com BDEXTRAIR.",
    cab: ["B4:D4", ["CÓDIGO", "PEÇA", "ESTOQUE"]], vals: [["B5:D12", C8], ["F4", [["CÓDIGO"]]], ["F7:F8", [["PEÇA"], ["ESTOQUE"]]]], alvo: ["F5", "G7:G8"],
    monta: async function (H) { await moldura(["F4"])(H); H.r("F7:F8").format.font.bold = true; },
    conf: [{ a: "F5", v: "=P-20", f: false }, { a: "G7", v: "Porca M6", fn: "DGET" }, { a: "G8", v: 320, fn: "DGET" }],
    sol: { "G7": "=DGET(B4:D12,\"PEÇA\",F4:F5)", "G8": "=DGET(B4:D12,\"ESTOQUE\",F4:F5)" } },
  { fim: 13, t: "FILTRO AVANÇADO: COPIAR PARA OUTRO LOCAL", keys: ["B4", "Dados", "Avançado", "Copiar para outro local", "B4:E12", "G4:H6", "G9:J9"],
    passos: ["O Filtro Avançado usa a mesma grade das funções BD. A grade G4:H6 pede: Suzano, OU Mogi com valor de 500 para cima.",
      "Clique na tabela › Dados › Avançado › Copiar para outro local. Intervalo da lista B4:E12, Intervalo de critérios G4:H6, Copiar para G9:J9 (o cabeçalho).",
      "O resultado é uma CÓPIA fixa: mudou a tabela, faça o filtro de novo. A grade tem as mesmas regras: E na linha, OU entre linhas, texto = começa com."],
    tarefa: "Use o Filtro Avançado para copiar para G9:J9 os pedidos de Suzano OU de Mogi com valor de 500 ou mais.",
    cab: ["B4:E4", ["PEDIDO", "CLIENTE", "CIDADE", "VALOR"]], vals: [["B5:E12", C9], ["G4:H6", [["CIDADE", "VALOR"], ["Suzano", ""], ["Mogi", ">=500"]]], ["G9:J9", [["PEDIDO", "CLIENTE", "CIDADE", "VALOR"]]]], alvo: "G10:J12",
    monta: async function (H) { await moldura(["G4:H4", "G9:J9"])(H); H.r("G8").values = [["📋 COPIAR PARA (G9:J9)"]]; H.r("G8").format.font.bold = true; H.r("G8").format.font.color = "#B5651D"; },
    conf: [{ a: "G10:J12", v: function (i, j) { return C9R[i][j]; }, f: false }, { a: "G13:J13", v: "", f: false }],
    sol: {} },
  { fim: 17, t: "SUBTOTAL: O TOTAL DE CADA GRUPO", keys: ["C5", "Dados", "Classificar A→Z", "·", "Dados", "Subtotal", "SETOR", "Soma", "VALOR"],
    passos: ["O Subtotal soma por grupo, e os grupos precisam estar JUNTOS: classifique primeiro pela coluna do grupo (Dados › Classificar de A a Z no SETOR).",
      "Dados › Subtotal: A cada alteração em SETOR, Usar função Soma, Adicionar subtotal a VALOR. O Excel insere uma linha de total embaixo de cada grupo e o Total Geral.",
      "Os totais são =SUBTOTAL(9;…). O Total Geral ignora os subtotais de dentro: um SOMA ali contaria tudo duas vezes. Os botões 1 2 3 na margem fecham e abrem os grupos."],
    tarefa: "Classifique por SETOR e use Dados › Subtotal para ter o total de VALOR de cada setor e o Total Geral.",
    cab: ["B4:D4", ["SETOR", "ITEM", "VALOR"]], vals: [["B5:D12", C10]],
    desfaz: async function (H, ctx) { try { H.r("5:20").ungroup("ByRows"); await ctx.sync(); } catch (e) {} try { H.ws.showOutlineLevels(8, 0); await ctx.sync(); } catch (e) {} },
    confere: async function (H, ctx) { var r = H.r("B5:D24"); r.load("formulas,values"); await ctx.sync(); var s = subtot(r.formulas, r.values, 0, 2); return s.ok && s.grupos === 3 && Math.abs(s.total - 732) < 1e-6; },
    sol: {} }
];
var DEMOS = [
  [um(["=SOMASES(", "$D$5:$D$12", ";$B$5:$B$12;F5", ";$C$5:$C$12;\"FERRAGENS\")"], "Em G5: primeiro o que se soma (VALOR), depois os pares. A Ana vendeu 210 em FERRAGENS.", "G5:G7"),
    tudo(["Ctrl", "D"], "Ctrl+D: Bia 180, Caio 200. Os intervalos travados com $ não andaram.")],
  [um(["=CONT.SES(", "$B$5:$B$12;F5", ";$D$5:$D$12;\">30\")"], "Em G5: o Rui fez só 1 serviço de mais de 30 minutos (o de 30 não conta: >30).", "G5:G7"),
    tudo(["=MÉDIASES(", "$D$5:$D$12", ";$B$5:$B$12;F5)"], "Em H5 a média de cada um, e as duas colunas copiadas para baixo.")],
  [um(["=CONT.SES(", "C5:C12", ";\">=\"&G5", ")"], "Em G6: o sinal entre aspas e o & colando a célula G5. 4 produtos custam 50 ou mais.", "G6"),
    tudo(["=SOMASES(", "C5:C12;C5:C12", ";\">=\"&G5)"], "Em G7 o total deles. Agora é só trocar o 50 de G5: as duas respostas acompanham.")],
  [escreve(["G5: Sul", "H5: Parafuso"], "A grade: os cabeçalhos iguais aos da tabela e, na mesma linha, Sul E Parafuso.", ["G5", "H5"], ["Sul", "Parafuso"], 2600),
    tudo(["=BDSOMA(", "B4:E12", ";\"VALOR\"", ";G4:H5)"], "=BDSOMA(B4:E12;\"VALOR\";G4:H5): o banco vai com o cabeçalho. Parafuso no Sul: 360.")],
  [um(["=BDCONTAR(", "B4:D12;\"HORAS EXTRAS\"", ";F4:F5)"], "BDCONTAR conta os NÚMEROS de HORAS EXTRAS da MANUTENÇÃO: 3. A Lia está de FOLGA (texto).", "G7"),
    tudo(["=BDCONTARA(", "…", ")", "·", "=BDMÉDIA(", "…", ")"], "BDCONTARA no campo FUNCIONÁRIO conta as 4 pessoas; BDMÉDIA faz a média só das horas: 4,67.")],
  [escreve(["F5: Santos", "G6: >=500"], "Linha 1 da grade: Santos. Linha 2: >=500. Linhas diferentes = OU.", ["F5", "G6"], ["Santos", ">=500"], 2800),
    tudo(["=BDSOMA(", "…", ";F4:G6)", "·", "=BDCONTARA(", "…", ")"], "Santos (3 pedidos) OU 500 ou mais (Mogi 650 e Suzano 800): 5 pedidos, R$ 2.380.")],
  [escreve(["F5: Ana"], "Com Ana na grade, o Excel entende COMEÇA COM: a Anabela entra junto.", "F5", "Ana", 2400),
    passo(["=BDMÁX(", "…", ")"], "A maior venda deu 300: é da Anabela, não da Ana.", async function (H, ctx, Mg) { U().escreveSol(H, Mg.sol, "G7"); H.r("G7").select(); }, 3000),
    escreve(["F5: =\"=Ana\""], "Agora a grade mostra =Ana: texto exato. A maior venda da Ana é 120.", "F5", "=\"=Ana\"", 2800),
    tudo(["=BDMÍN(", "…", ")"], "E a menor venda da Ana: 45 (a de 15 era da Anabela).")],
  [escreve(["F5: P-20"], "Com P-20 na grade (começa com), três peças passam: P-20, P-200 e P-201.", "F5", "P-20", 2200),
    passo(["=BDEXTRAIR(", "…", ")"], "O BDEXTRAIR avisa com #NÚM!: a pergunta aponta para mais de um registro.", async function (H, ctx, Mg) { U().escreveSol(H, Mg.sol, "G7"); H.r("G7").select(); }, 3200),
    escreve(["F5: =\"=P-20\""], "Com =\"=P-20\" sobra um só: a peça P-20.", "F5", "=\"=P-20\"", 2600),
    tudo(["=BDEXTRAIR(", "…;\"ESTOQUE\";…)"], "E o estoque dela: 320.")],
  [passo(["Dados", "Avançado"], "Clique na tabela › Dados › Avançado. Na caixa: Copiar para outro local.", vai("B4"), 3000),
    passo(["B4:E12", "G4:H6", "G9:J9"], "Lista B4:E12, critérios G4:H6, copiar para G9:J9. OK: o Excel copia só quem passa.", async function (H) { H.r("G10:J12").values = C9R; H.r("G10").select(); }, 3400)],
  [passo(["Dados", "Classificar A→Z"], "Primeiro classificar pelo SETOR: os grupos ficam juntos.", async function (H) { var s = C10.slice().sort(function (a, b) { return ORD10.indexOf(a[0]) - ORD10.indexOf(b[0]); }); H.r("B5:D12").values = s; H.r("C5").select(); }, 2800),
    passo(["Dados", "Subtotal", "SETOR", "Soma", "VALOR"], "Dados › Subtotal: uma linha de total embaixo de cada setor e o Total Geral, todos com SUBTOTAL(9;…).", async function (H) {
      var L = layout10(); H.r("B5:D" + (4 + L.length)).formulas = L.map(function (l) { return l.map(function (x) { return typeof x === "string" && x.charAt(0) === "=" ? U().desloca(x, H.off) : x; }); });
      L.forEach(function (l, i) { if (l[2] && String(l[2]).charAt(0) === "=") H.r("B" + (5 + i) + ":D" + (5 + i)).format.font.bold = true; });
      H.r("D" + (4 + L.length)).select(); }, 3600)]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 16, aba: "COMANDO E16", titulo: "A CENTRAL <span>DE CONSULTAS</span>", resumo: "A CENTRAL DE CONSULTAS · seu resumo de SOMASES, funções BD, Filtro Avançado e Subtotal", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Qual a diferença entre o SOMASES e o BDSOMA quando o critério é o texto Ana? Por que isso importa?",
  "Na grade de critérios, o que muda quando você escreve as condições na mesma linha ou em linhas diferentes?",
  "Na Pista Ninja, que consulta deu o número errado na primeira tentativa? O que você mudou nos critérios para ela acertar?",
  "No seu trabalho (ou num trabalho que você imagina), que relatório você faria com Subtotal ou com uma grade de critérios?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E14 e no E15)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>16</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e16 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, subtot: subtot, layout10: layout10, FEIRA: FEIRA };

PALCO.modulos[16] = {
  etapas: [
    { id: "aquec1", ic: "🛒", t: "Aquecimento · Feira Relâmpago", d: "12 pedidos com os comandos novos da aula (SOMASES, CONT.SES, MÉDIASES, critério com &, funções BD, Filtro Avançado e Subtotal), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🗂️", t: "A central de consultas", d: "10 comandos: SOMASES, CONT.SES e MÉDIASES, critério com &, a grade de critérios com BDSOMA, BDCONTAR e BDMÉDIA, OU nas linhas, texto exato, BDEXTRAIR, Filtro Avançado e Subtotal", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Consultas e totais", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e16_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🔭", t: "Desafio: O CÉU SOB ENCOMENDA", d: "7 noites + segredo · você monta as consultas do Observatório da Serra e o céu acende o grupo de estrelas que elas descrevem. Toda noite o céu gira: se a consulta não aguentar, a escola vê a estrela errada", min: 70, abrir: extra("e16_ceu.js", "O CÉU <span>SOB ENCOMENDA</span>") }]
};
