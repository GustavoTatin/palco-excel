// PALCO EXCEL · Encontro 19 · Pesquisa e referência (motor comum: motor.js)
// Etapas: Busca Relâmpago (aquecimento, uma rodada só) · A central de endereços (10 comandos) · Pista Ninja · Reflexão · Desafio O ROBÔ DO ARMAZÉM (e19_robo.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// O E11 já ensinou PROCV, PROCH e o PROCX básico. Aqui entram CORRESP, ÍNDICE, ÍNDICE+CORRESP (para a esquerda e em dupla entrada), os modos do PROCX
// (aproximado, de baixo para cima e com curinga), DESLOC, INDIRETO e ESCOLHER.
// Fórmulas pela API vão em inglês com vírgula (MATCH, INDEX, XLOOKUP, OFFSET, INDIRECT, CHOOSE); o Excel do aluno mostra CORRESP, ÍNDICE, PROCX, DESLOC, INDIRETO e ESCOLHER.
// A física da aula: toda busca é ENDEREÇO. CORRESP diz em que posição algo está; ÍNDICE vai até uma posição e devolve o que há lá.
// Separados, eles buscam para qualquer lado e em duas direções ao mesmo tempo.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function exato(v) { return function (x) { return typeof v === "number" ? typeof x.v === "number" && Math.abs(x.v - v) < 1e-6 : x.v === v; }; }
function fx(v, fns, re) {
  return { ok: function (x) { var u = U(); return u.eF(x.f) && exato(v)(x) && [].concat(fns || []).every(function (n) { return u.temFn(x.f, n); }) && (!re || re.test(u.norm(x.f))); } };
}
function pos(v, x) { return v.indexOf(x) + 1; }
function ultimo(L, x, j) { for (var i = L.length - 1; i >= 0; i--) if (L[i][0] === x) return L[i][j]; return "#N/D"; }
function proxMaior(caps, w) { for (var i = 0; i < caps.length; i++) if (caps[i] >= w) return i; return -1; }

// ======================================================================= AQUECIMENTO · BUSCA RELÂMPAGO (os comandos NOVOS da E19, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista. Catálogo em H4:K10, frete em M4:N8, registro de lotes em P4:Q10 e os endereços em S4:S5.
var CAT = [["P-101", "Parafuso sextavado", 120, 0.5], ["P-205", "Porca borboleta", 80, 0.8], ["P-310", "Arruela lisa", 300, 0.1],
  ["P-420", "Broca de aço", 45, 12], ["P-512", "Bucha de nylon", 200, 0.3], ["P-630", "Rebite de alumínio", 150, 0.2]];
var FRETE = [[1, 12], [5, 18], [10, 25], [30, 40]];
var LOTES = [["Parafuso", "L-0101"], ["Porca", "L-0102"], ["Parafuso", "L-0107"], ["Broca", "L-0110"], ["Parafuso", "L-0115"], ["Porca", "L-0121"]];
function cl(T, j) { return T.map(function (l) { return l[j]; }); }
var AQ = {
  cod: 19, aba: "AQUECIMENTO E19", titulo: "BUSCA <span>RELÂMPAGO</span>", ic: "🧭", t3: 300, t2: 480, linhas: 20,
  regra1: "Os comandos novos da aula, juntos com o professor: CORRESP, ÍNDICE, ÍNDICE+CORRESP, a dupla entrada, os modos do PROCX (próximo maior, de baixo para cima, curinga), DESLOC, INDIRETO e ESCOLHER. O catálogo está em H4:K10.",
  dica: "CORRESP(o que; onde; 0) devolve a POSIÇÃO. ÍNDICE(intervalo; posição) devolve o que está lá. O PROCX tem modos: 5º argumento 1 = exato ou próximo maior, 2 = curinga; 6º argumento −1 = de baixo para cima.",
  apoio: "Os textos e números das respostas são conferidos exatos.",
  monta: async function (ws, ctx) {
    function g(a) { return ws.getRange(a); }
    function cab(a, cor) { var c = g(a); c.format.fill.color = cor; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
    function tit(a, t, cor) { g(a).values = [[t]]; g(a).format.font.bold = true; g(a).format.font.color = cor; }
    tit("H3", "📦 O CATÁLOGO", "#1B4F72"); g("H4:K10").values = [["CÓDIGO", "PRODUTO", "ESTOQUE", "PREÇO"]].concat(CAT); cab("H4:K4", "#1B4F72");
    tit("M3", "🚚 FRETE", "#7D6608"); g("M4:N8").values = [["PESO ATÉ (kg)", "FRETE"]].concat(FRETE); cab("M4:N4", "#7D6608");
    tit("P3", "📜 LOTES", "#6C3483"); g("P4:Q10").values = [["PRODUTO", "LOTE"]].concat(LOTES); cab("P4:Q4", "#6C3483");
    tit("S3", "🧭 ENDEREÇO", "#117A65"); g("S4:S5").values = [["INTERVALO"], ["J5:J10"]]; cab("S4", "#117A65");
    g("H:H").format.columnWidth = 52; g("I:I").format.columnWidth = 120; g("J:K").format.columnWidth = 54; g("L:L").format.columnWidth = 14;
    g("M:N").format.columnWidth = 70; g("O:O").format.columnWidth = 14; g("P:Q").format.columnWidth = 64; g("R:R").format.columnWidth = 14; g("S:S").format.columnWidth = 70;
    await ctx.sync();
  },
  pedidos: [[
    Q("Em que POSIÇÃO da lista H5:H10 está o código P-420? (CORRESP com 0 = exato)", ["=CORRESP(", "\"P-420\";H5:H10", ";0)"], fx(pos(cl(CAT, 0), "P-420"), "MATCH", /,0\)$/)),
    Q("O 3º produto da lista I5:I10 (ÍNDICE vai até a posição)", ["=ÍNDICE(", "I5:I10;3)"], fx(CAT[2][1], "INDEX")),
    Q("O CÓDIGO da Bucha de nylon. O código está à ESQUERDA do nome: ÍNDICE do código com a CORRESP do nome", ["=ÍNDICE(", "H5:H10;", "CORRESP(\"Bucha de nylon\";I5:I10;0))"], fx(CAT[4][0], ["INDEX", "MATCH"])),
    Q("O ESTOQUE do P-205 na tabela inteira: ÍNDICE(H5:K10; CORRESP da linha; CORRESP da coluna)", ["=ÍNDICE(H5:K10;", "CORRESP(\"P-205\";H5:H10;0);", "CORRESP(\"ESTOQUE\";H4:K4;0))"], fx(CAT[1][2], "INDEX", /MATCH.*MATCH/)),
    Q("O frete de um pacote de 7 kg: PROCX com o modo 1 (exato ou o próximo MAIOR)", ["=PROCX(", "7;M5:M8;N5:N8", ";;1)"], fx(FRETE[proxMaior(cl(FRETE, 0), 7)][1], "XLOOKUP")),
    Q("O ÚLTIMO lote do Parafuso no registro P5:Q10: PROCX de baixo para cima (6º argumento −1)", ["=PROCX(", "\"Parafuso\";P5:P10;Q5:Q10", ";;0;-1)"], fx(ultimo(LOTES, "Parafuso", 1), "XLOOKUP")),
    Q("O CÓDIGO do produto que tem \"nylon\" no nome: PROCX com curinga (\"*nylon*\" e o modo 2)", ["=PROCX(", "\"*nylon*\";I5:I10;H5:H10", ";;2)"], fx(CAT[4][0], "XLOOKUP", /\*/)),
    Q("Partindo de H5, desça 2 linhas e ande 1 coluna para a direita (DESLOC)", ["=DESLOC(", "H5;2;1)"], fx(CAT[2][1], "OFFSET")),
    Q("A SOMA do intervalo cujo endereço está ESCRITO em S5 (INDIRETO lê o texto como endereço)", ["=SOMA(", "INDIRETO(S5))"], fx(CAT.reduce(function (s, l) { return s + l[2]; }, 0), ["SUM", "INDIRECT"])),
    Q("ESCOLHER: o 2º turno da lista \"Manhã\", \"Tarde\", \"Noite\"", ["=ESCOLHER(", "2;\"Manhã\";\"Tarde\";\"Noite\")"], fx("Tarde", "CHOOSE"))]]
};

// ======================================================================= A CENTRAL DE ENDEREÇOS (10 comandos)
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 2400 }; }
function um(k, dd, chave, ms) { return passo(k, dd, async function (H, ctx, Mg) { U().escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, dd, chaves, ms) { return passo(k, dd, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); U().escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
function moldura(lista) { return async function (H) { lista.forEach(function (a) { var c = H.r(a); c.format.fill.color = "#1B4F72"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }); }; }
function col(v) { return v.map(function (x) { return [x]; }); }
function cx(a, vf, fn, re) {
  return { a: a, fn: fn, re: re, ok: function (r) { return r.values.every(function (l, i) { return l.every(function (x, j) { var e = vf(i, j); return typeof e === "number" ? typeof x === "number" && Math.abs(x - e) < 1e-6 : x === e; }); }); } };
}
function ap(v, f) { return function (i) { return f(v[i], i); }; }

var PROD = ["Parafuso", "Porca", "Arruela", "Broca", "Bucha", "Rebite", "Lixa", "Trena"];
var PED1 = ["Broca", "Parafuso", "Trena", "Bucha", "Porca", "Lixa", "Rebite", "Arruela"];
var POS2 = [3, 1, 8, 5, 2, 7, 4, 6];
var CAT3 = [["P-101", "Parafuso", 120], ["P-205", "Porca", 80], ["P-310", "Arruela", 300], ["P-420", "Broca", 45], ["P-512", "Bucha", 200], ["P-630", "Rebite", 150], ["P-717", "Lixa", 60], ["P-808", "Trena", 25]];
var PED3 = ["Lixa", "Porca", "Trena", "Parafuso", "Rebite", "Broca", "Arruela", "Bucha"];
var PRAT = ["A", "B", "C", "D", "E", "F", "G", "H"], CORR = ["C1", "C2", "C3", "C4"];
var GRADE = [[12, 40, 7, 0], [25, 3, 18, 60], [9, 14, 33, 2], [50, 21, 6, 11], [0, 8, 45, 30], [17, 36, 1, 22], [44, 5, 27, 13], [3, 19, 10, 38]];
var PED4 = [["C", "C2"], ["A", "C4"], ["H", "C1"], ["E", "C3"], ["B", "C2"], ["G", "C4"], ["D", "C1"], ["F", "C3"]];
var FRT = [[1, 12], [3, 15], [5, 18], [10, 25], [20, 32], [30, 40]];
var PESO5 = [0.4, 1, 2.5, 5, 7.2, 12, 19.9, 28];
var REG6 = [["Parafuso", "L-0101"], ["Porca", "L-0102"], ["Parafuso", "L-0107"], ["Broca", "L-0110"], ["Porca", "L-0113"], ["Parafuso", "L-0115"], ["Bucha", "L-0118"], ["Porca", "L-0121"]];
var PED6 = ["Parafuso", "Porca", "Broca", "Bucha"];
var DESC7 = [["P-101", "Parafuso sextavado 8 mm"], ["P-205", "Porca borboleta 6 mm"], ["P-310", "Arruela lisa 10 mm"], ["P-420", "Broca de aço 6 mm"], ["P-512", "Bucha de nylon 8 mm"], ["P-630", "Rebite de alumínio 4 mm"], ["P-717", "Lixa d'água 220"], ["P-808", "Trena de aço 5 m"]];
var PED7 = ["nylon", "borboleta", "alumínio", "sextavado", "lisa", "água", "Trena", "Broca"];
function curinga(p) { for (var i = 0; i < DESC7.length; i++) if (DESC7[i][1].toLowerCase().indexOf(p.toLowerCase()) >= 0) return DESC7[i][0]; return "#N/D"; }
var GR8 = [["P-101", "P-205", "P-310", "P-420"], ["P-512", "P-630", "P-717", "P-808"], ["P-111", "P-222", "P-333", "P-444"], ["P-555", "P-666", "P-777", "P-888"],
  ["P-121", "P-232", "P-343", "P-454"], ["P-565", "P-676", "P-787", "P-898"], ["P-131", "P-242", "P-353", "P-464"], ["P-575", "P-686", "P-797", "P-909"]];
var MOV8 = [[0, 0], [2, 1], [7, 3], [1, 2], [5, 0], [3, 3], [6, 1], [4, 2]];
var GAL = { Norte: [120, 80, 45, 200, 15, 60, 90, 30], Sul: [10, 250, 70, 35, 140, 5, 65, 100], Leste: [55, 20, 180, 75, 40, 95, 15, 160] };
var PED9 = ["Sul", "Norte", "Leste", "Norte", "Sul", "Leste", "Leste", "Norte"];
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
var TURNO = [2, 1, 3, 3, 1, 2, 1, 3], NT = ["Manhã", "Tarde", "Noite"];

var MAGICAS = [
  { fim: 12, t: "CORRESP: EM QUE POSIÇÃO ESTÁ", keys: ["=CORRESP(", "D5;", "$B$5:$B$12", ";0)", "Ctrl+D"],
    passos: ["CORRESP não devolve o produto: devolve a POSIÇÃO dele na lista. A Broca está na 4ª linha da lista, então dá 4.",
      "=CORRESP(D5;$B$5:$B$12;0): o que procurar; onde procurar (travado com F4); e o 0, que quer dizer \"exatamente igual\".",
      "Sem o 0 o Excel faz busca aproximada, que só funciona em lista ordenada, e devolve posições erradas sem avisar."],
    tarefa: "E5:E12 = a POSIÇÃO de cada pedido (D5:D12) na lista da estante B5:B12 (CORRESP com 0, lista travada).",
    cab: ["B4:E4", ["ESTANTE", "", "PEDIDO", "POSIÇÃO"]], vals: [["B5:B12", col(PROD)], ["D5:D12", col(PED1)]], alvo: "E5:E12",
    viva: [["E5:E12", "MATCH(D5,$B$5:$B$12,0)", "n"]],
    conf: [cx("E5:E12", ap(PED1, function (p) { return pos(PROD, p); }), "MATCH", /,0\)/)],
    sol: { "E5:E12": "=MATCH(D5,$B$5:$B$12,0)" } },
  { fim: 12, t: "ÍNDICE: O QUE HÁ NA POSIÇÃO", keys: ["=ÍNDICE(", "$B$5:$B$12", ";D5)"],
    passos: ["ÍNDICE é o caminho de volta: recebe uma POSIÇÃO e devolve o que está lá. =ÍNDICE($B$5:$B$12;3) dá o 3º item, Arruela.",
      "A posição pode vir de uma célula: =ÍNDICE($B$5:$B$12;D5). Trave a lista, porque a fórmula vai descer.",
      "Posição maior que a lista dá #REF!: a lista tem 8 itens, não existe o 9º."],
    tarefa: "E5:E12 = o item da estante que está na POSIÇÃO de D5:D12 (ÍNDICE, lista travada).",
    cab: ["B4:E4", ["ESTANTE", "", "POSIÇÃO", "ITEM"]], vals: [["B5:B12", col(PROD)], ["D5:D12", col(POS2)]], alvo: "E5:E12",
    viva: [["E5:E12", "INDEX($B$5:$B$12,D5)", "x"]],
    conf: [cx("E5:E12", ap(POS2, function (p) { return PROD[p - 1]; }), "INDEX")],
    sol: { "E5:E12": "=INDEX($B$5:$B$12,D5)" } },
  { fim: 12, t: "ÍNDICE + CORRESP: BUSCA PARA A ESQUERDA", keys: ["=ÍNDICE(", "$B$5:$B$12;", "CORRESP(", "F5;$C$5:$C$12;0))"],
    passos: ["O código está à ESQUERDA do nome. O PROCV não volta. Mas a dupla volta: a CORRESP acha a linha do nome e o ÍNDICE vai a essa linha na coluna do código.",
      "=ÍNDICE($B$5:$B$12;CORRESP(F5;$C$5:$C$12;0)). Leia de dentro para fora: em que linha está o nome? Qual é o código dessa linha?",
      "As duas listas têm que ter o mesmo tamanho e começar na mesma linha. Se uma começar uma linha abaixo, a resposta sai da linha de baixo."],
    tarefa: "G5:G12 = o CÓDIGO de cada produto pedido em F5:F12 (o código está à esquerda: ÍNDICE com CORRESP).",
    cab: ["B4:G4", ["CÓDIGO", "PRODUTO", "ESTOQUE", "", "PEDIDO", "CÓDIGO"]], vals: [["B5:D12", CAT3], ["F5:F12", col(PED3)]], alvo: "G5:G12",
    viva: [["G5:G12", "INDEX($B$5:$B$12,MATCH(F5,$C$5:$C$12,0))", "x"]],
    conf: [cx("G5:G12", ap(PED3, function (p) { return CAT3[pos(CAT3.map(function (l) { return l[1]; }), p) - 1][0]; }), ["INDEX", "MATCH"])],
    sol: { "G5:G12": "=INDEX($B$5:$B$12,MATCH(F5,$C$5:$C$12,0))" } },
  { fim: 12, t: "DUPLA ENTRADA: LINHA E COLUNA", keys: ["=ÍNDICE(", "$C$5:$F$12;", "CORRESP(H5;$B$5:$B$12;0);", "CORRESP(I5;$C$4:$F$4;0))"],
    passos: ["A estante é uma grade: prateleiras nas linhas (A a H) e corredores nas colunas (C1 a C4). O ÍNDICE aceita duas posições: linha e coluna.",
      "=ÍNDICE($C$5:$F$12;CORRESP(H5;$B$5:$B$12;0);CORRESP(I5;$C$4:$F$4;0)): uma CORRESP acha a linha da prateleira e a outra a coluna do corredor.",
      "A ordem é sempre LINHA e depois COLUNA. Trocadas, a busca cai em outra prateleira ou dá #REF!."],
    tarefa: "J5:J12 = a QUANTIDADE guardada na prateleira (H) e no corredor (I) de cada pedido, lida na grade C5:F12.",
    cab: ["B4:J4", ["PRATELEIRA"].concat(CORR).concat(["", "PEDE PRAT.", "PEDE CORR.", "QUANTIDADE"])], vals: [["B5:B12", col(PRAT)], ["C5:F12", GRADE], ["H5:I12", PED4]], alvo: "J5:J12",
    viva: [["J5:J12", "INDEX($C$5:$F$12,MATCH(H5,$B$5:$B$12,0),MATCH(I5,$C$4:$F$4,0))", "n"]],
    conf: [cx("J5:J12", ap(PED4, function (p) { return GRADE[pos(PRAT, p[0]) - 1][pos(CORR, p[1]) - 1]; }), ["INDEX", "MATCH"], /MATCH.*MATCH/)],
    sol: { "J5:J12": "=INDEX($C$5:$F$12,MATCH(H5,$B$5:$B$12,0),MATCH(I5,$C$4:$F$4,0))" } },
  { fim: 12, t: "PROCX POR FAIXA: O PRÓXIMO MAIOR", keys: ["=PROCX(", "E5;$B$5:$B$10;$C$5:$C$10", ";;1)"],
    passos: ["A tabela de frete tem faixas: até 1 kg, até 3 kg, até 5 kg… Um pacote de 2,5 kg não está na lista, e a busca exata dá #N/D.",
      "O 5º argumento do PROCX é o MODO: 1 = exato ou o próximo MAIOR. =PROCX(E5;$B$5:$B$10;$C$5:$C$10;;1). O 4º fica vazio (;;).",
      "Modo −1 é o próximo MENOR (faixas do tipo \"a partir de\"). O PROCV com VERDADEIRO também acha o menor, e por isso erra numa tabela \"até\"."],
    tarefa: "F5:F12 = o FRETE de cada peso de E5:E12 na tabela \"PESO ATÉ\" (PROCX com o modo 1).",
    cab: ["B4:F4", ["PESO ATÉ (kg)", "FRETE", "", "PESO", "FRETE"]], vals: [["B5:C10", FRT], ["E5:E12", col(PESO5)]], alvo: "F5:F12",
    viva: [["F5:F12", "XLOOKUP(E5,$B$5:$B$10,$C$5:$C$10,,1)", "n"]],
    conf: [cx("F5:F12", ap(PESO5, function (w) { return FRT[proxMaior(FRT.map(function (l) { return l[0]; }), w)][1]; }), "XLOOKUP")],
    sol: { "F5:F12": "=XLOOKUP(E5,$B$5:$B$10,$C$5:$C$10,,1)" } },
  { fim: 12, t: "PROCX DE BAIXO PARA CIMA", keys: ["=PROCX(", "E5;$B$5:$B$12;$C$5:$C$12", ";;0;-1)"],
    passos: ["O registro anota cada lote que entra, um embaixo do outro. O Parafuso aparece três vezes. Qual é o lote MAIS RECENTE?",
      "O PROCV e o PROCX comum param no PRIMEIRO que acham (o mais antigo). O 6º argumento do PROCX é a direção: −1 procura de baixo para cima.",
      "=PROCX(E5;$B$5:$B$12;$C$5:$C$12;;0;-1): o 0 é o modo exato e o −1 faz achar o último."],
    tarefa: "F5:F8 = o lote MAIS RECENTE de cada produto de E5:E8 (PROCX com o 6º argumento −1).",
    cab: ["B4:F4", ["PRODUTO", "LOTE", "", "PEDIDO", "ÚLTIMO LOTE"]], vals: [["B5:C12", REG6], ["E5:E8", col(PED6)]], alvo: "F5:F8",
    viva: [["F5:F8", "XLOOKUP(E5,$B$5:$B$12,$C$5:$C$12,,0,-1)", "x"]],
    conf: [cx("F5:F8", ap(PED6, function (p) { return ultimo(REG6, p, 1); }), "XLOOKUP", /,-1\)/)],
    sol: { "F5:F8": "=XLOOKUP(E5,$B$5:$B$12,$C$5:$C$12,,0,-1)" } },
  { fim: 12, t: "CURINGA: ACHAR PELA METADE", keys: ["=PROCX(", "\"*\"&E5&\"*\";", "$C$5:$C$12;$B$5:$B$12", ";;2)"],
    passos: ["O pedido chega só com uma palavra: \"nylon\". A descrição é \"Bucha de nylon 8 mm\". Busca exata não acha.",
      "O asterisco quer dizer \"qualquer coisa\": \"*\"&E5&\"*\" é qualquer coisa, a palavra, qualquer coisa. No PROCX, o modo 2 liga o curinga.",
      "=PROCX(\"*\"&E5&\"*\";$C$5:$C$12;$B$5:$B$12;;2). A CORRESP com 0 também aceita curinga. Maiúscula e minúscula tanto faz."],
    tarefa: "F5:F12 = o CÓDIGO do produto cuja descrição CONTÉM a palavra de E5:E12 (PROCX com curinga e modo 2).",
    cab: ["B4:F4", ["CÓDIGO", "DESCRIÇÃO", "", "PALAVRA", "CÓDIGO"]], vals: [["B5:C12", DESC7], ["E5:E12", col(PED7)]], alvo: "F5:F12",
    viva: [["F5:F12", "XLOOKUP(\"*\"&E5&\"*\",$C$5:$C$12,$B$5:$B$12,,2)", "x"]],
    conf: [cx("F5:F12", ap(PED7, curinga), "XLOOKUP", /\*/)],
    sol: { "F5:F12": "=XLOOKUP(\"*\"&E5&\"*\",$C$5:$C$12,$B$5:$B$12,,2)" } },
  { fim: 12, t: "DESLOC: ANDAR A PARTIR DE UM PONTO", keys: ["=DESLOC(", "$B$5;", "G5;H5)"],
    passos: ["DESLOC(ponto de partida; linhas; colunas) anda a partir de uma célula: =DESLOC($B$5;2;1) desce 2 e anda 1 para a direita.",
      "Zero é ficar parado: DESLOC($B$5;0;0) é a própria B5. Por isso a 3ª linha da grade é andar 2, não 3.",
      "Com mais dois argumentos ele devolve um bloco: =SOMA(DESLOC($C$5;0;0;3;1)) soma 3 linhas a partir de C5. É assim que se faz um total \"dos últimos N\"."],
    tarefa: "I5:I12 = o código que está a G linhas para baixo e H colunas para a direita da doca B5 (DESLOC com a doca travada).",
    cab: ["B4:I4", ["DOCA →", "", "", "", "", "DESCE", "ANDA", "CÓDIGO"]], vals: [["B5:E12", GR8], ["G5:H12", MOV8]], alvo: "I5:I12",
    viva: [["I5:I12", "OFFSET($B$5,G5,H5)", "x"]],
    conf: [cx("I5:I12", ap(MOV8, function (p) { return GR8[p[0]][p[1]]; }), "OFFSET")],
    sol: { "I5:I12": "=OFFSET($B$5,G5,H5)" } },
  { fim: 12, t: "INDIRETO: O ENDEREÇO ESCRITO NUMA CÉLULA", keys: ["=SOMA(", "INDIRETO(", "G5))"],
    passos: ["Os três galpões têm NOME: Norte (C5:C12), Sul (D5:D12) e Leste (E5:E12). Fórmulas › Gerenciador de Nomes mostra os três.",
      "Em G5 está escrito \"Sul\". Isso é só um texto. =INDIRETO(G5) transforma o texto no intervalo de verdade, e =SOMA(INDIRETO(G5)) soma o galpão.",
      "Serve também para endereço montado: =INDIRETO(\"C\"&5) monta o endereço da coluna C, linha 5. Se o texto não for um nome ou endereço válido, dá #REF!."],
    tarefa: "H5:H12 = o ESTOQUE TOTAL do galpão escrito em G5:G12 (SOMA do INDIRETO).",
    cab: ["B4:H4", ["PRATELEIRA", "Norte", "Sul", "Leste", "", "GALPÃO", "TOTAL"]], vals: [["B5:B12", col(PRAT)], ["C5:E12", GAL.Norte.map(function (x, i) { return [x, GAL.Sul[i], GAL.Leste[i]]; })], ["G5:G12", col(PED9)]],
    nomes: [["Norte", "C5:C12"], ["Sul", "D5:D12"], ["Leste", "E5:E12"]], alvo: "H5:H12",
    viva: [["H5:H12", "SUM(INDIRECT(G5))", "n"]],
    conf: [cx("H5:H12", ap(PED9, function (p) { return soma(GAL[p]); }), ["SUM", "INDIRECT"])],
    sol: { "H5:H12": "=SUM(INDIRECT(G5))" } },
  { fim: 12, t: "ESCOLHER: O NÚMERO ESCOLHE A OPÇÃO", keys: ["=ESCOLHER(", "B5;", "\"Manhã\";\"Tarde\";\"Noite\")"],
    passos: ["ESCOLHER(número; opção 1; opção 2; …) devolve a opção da posição do número. Com 2 sai a segunda.",
      "=ESCOLHER(B5;\"Manhã\";\"Tarde\";\"Noite\"): o turno 1 é Manhã, o 2 é Tarde, o 3 é Noite. Cabe até 254 opções.",
      "Número fora da lista (0 ou 4) dá #VALOR!. As opções podem ser células ou até intervalos inteiros."],
    tarefa: "C5:C12 = o nome do TURNO de cada número de B5:B12 (ESCOLHER com Manhã, Tarde e Noite).",
    cab: ["B4:C4", ["TURNO Nº", "TURNO"]], vals: [["B5:B12", col(TURNO)]], alvo: "C5:C12",
    viva: [["C5:C12", "CHOOSE(B5,\"Manhã\",\"Tarde\",\"Noite\")", "x"]],
    conf: [cx("C5:C12", ap(TURNO, function (t) { return NT[t - 1]; }), "CHOOSE")],
    sol: { "C5:C12": "=CHOOSE(B5,\"Manhã\",\"Tarde\",\"Noite\")" } }
];
var DEMOS = [
  [um(["=CORRESP(", "D5;", "$B$5:$B$12", ";0)"], "Em E5: a Broca está na 4ª posição da estante.", "E5:E12", 2800), tudo(["Ctrl", "D"], "Copiado: a posição de cada pedido. A lista ficou parada por causa do $.")],
  [um(["=ÍNDICE(", "$B$5:$B$12", ";D5)"], "Em E5: na posição 3 está a Arruela.", "E5:E12", 2600), tudo(["Ctrl", "D"], "Cada posição virou o item. É o caminho de volta da CORRESP.")],
  [um(["=ÍNDICE(", "$B$5:$B$12;", "CORRESP(", "F5;$C$5:$C$12;0))"], "Em G5: a Lixa está na 7ª linha, e o código da 7ª linha é P-717. A busca voltou para a esquerda.", "G5:G12", 3200), tudo(["Ctrl", "D"], "Todos os códigos. O PROCV não faria isso sem mudar a tabela de lugar.")],
  [um(["=ÍNDICE(", "$C$5:$F$12;", "CORRESP(H5;…);", "CORRESP(I5;…))"], "Em J5: prateleira C (3ª linha), corredor C2 (2ª coluna): 14 peças.", "J5:J12", 3200), tudo(["Ctrl", "D"], "A grade inteira respondendo: linha pela prateleira, coluna pelo corredor.")],
  [um(["=PROCX(", "E5;$B$5:$B$10;$C$5:$C$10", ";;1)"], "Em F5: 0,4 kg cabe na faixa \"até 1 kg\": frete 12.", "F5:F12", 2800), tudo(["Ctrl", "D"], "2,5 kg vai para a faixa de 3 kg (15). 5 kg é exato: 18. Nenhum #N/D.")],
  [um(["=PROCX(", "E5;$B$5:$B$12;$C$5:$C$12", ";;0;-1)"], "Em F5: o Parafuso entrou três vezes. De baixo para cima, o primeiro achado é o L-0115.", "F5:F8", 3000), tudo(["Ctrl", "D"], "O último lote de cada produto. Sem o −1 sairiam os mais antigos.")],
  [um(["=PROCX(", "\"*\"&E5&\"*\";", "$C$5:$C$12;$B$5:$B$12", ";;2)"], "Em F5: \"nylon\" está no meio de \"Bucha de nylon 8 mm\". Código P-512.", "F5:F12", 3000), tudo(["Ctrl", "D"], "Cada palavra achou o seu produto. \"Trena\" está no começo e também vale: o * aceita nada.")],
  [um(["=DESLOC(", "$B$5;", "G5;H5)"], "Em I5: 0 linhas e 0 colunas, a própria doca: P-101.", "I5:I12", 2600), tudo(["Ctrl", "D"], "Desce 2 e anda 1: P-222. Desce 7 e anda 3: P-909, o canto da grade.")],
  [um(["=SOMA(", "INDIRETO(", "G5))"], "Em H5: G5 diz \"Sul\", e o INDIRETO transformou o texto no galpão Sul. Soma 675.", "H5:H12", 3000), tudo(["Ctrl", "D"], "Troque o texto de G5 para Leste e o total muda sozinho.")],
  [um(["=ESCOLHER(", "B5;", "\"Manhã\";\"Tarde\";\"Noite\")"], "Em C5: turno 2, Tarde.", "C5:C12", 2400), tudo(["Ctrl", "D"], "Cada número escolheu a sua opção.")]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 19, aba: "COMANDO E19", titulo: "A CENTRAL <span>DE ENDEREÇOS</span>", resumo: "A CENTRAL DE ENDEREÇOS · seu resumo de CORRESP, ÍNDICE, ÍNDICE+CORRESP, dupla entrada, PROCX por faixa, de baixo para cima e com curinga, DESLOC, INDIRETO e ESCOLHER", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Por que ÍNDICE + CORRESP busca para a esquerda e o PROCV não?",
  "Numa tabela de faixas \"até\", por que o PROCX precisa do modo 1? O que aconteceria com o PROCV aproximado?",
  "Na Pista Ninja, que busca voltou com o item errado na primeira tentativa? O que a sua fórmula tinha de diferente?",
  "No seu trabalho (ou num trabalho que você imagina), que tabela você consultaria por linha E coluna ao mesmo tempo?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>19</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e19 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, CAT: CAT, FRETE: FRETE, LOTES: LOTES };

PALCO.modulos[19] = {
  etapas: [
    { id: "aquec1", ic: "🧭", t: "Aquecimento · Busca Relâmpago", d: "10 pedidos com os comandos novos da aula (CORRESP, ÍNDICE, ÍNDICE+CORRESP, dupla entrada, PROCX por faixa, de baixo para cima e com curinga, DESLOC, INDIRETO e ESCOLHER), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "📍", t: "A central de endereços", d: "10 comandos: CORRESP, ÍNDICE, ÍNDICE+CORRESP para a esquerda, a dupla entrada, PROCX por faixa, PROCX de baixo para cima, curinga, DESLOC, INDIRETO com nomes e ESCOLHER", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Buscas e endereços", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e19_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🤖", t: "Desafio: O ROBÔ DO ARMAZÉM", d: "7 fases + segredo · você programa o endereçamento do robô do Armazém Bandeirante e o PALCO roda os pedidos do turno: a cada rodada o armazém é reabastecido e tudo muda de lugar. Se a sua busca errar o endereço, o robô volta com o item errado", min: 70, abrir: extra("e19_robo.js", "O ROBÔ <span>DO ARMAZÉM</span>") }]
};
