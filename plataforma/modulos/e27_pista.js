// PALCO EXCEL · Encontro 27 · PISTA NINJA DA APURAÇÃO (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// Cada bloco começa em B4: os dados ficam a partir de B, o aluno trabalha à direita. O PALCO confere o resultado e se ele vem de fórmula
// (ou do despejo de uma fórmula): nada de valor digitado.
// sol = a resposta (só para o guia do professor).
var u = PALCO.motor.u, T = PALCO.oficina27;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function L_(n) { return String.fromCharCode(64 + n); }
function cab(H, a, nomes, cor) { var c = H.r(a); c.values = [nomes]; c.format.fill.color = cor; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
function intercala(N) { var nomes = Object.keys(N), L = []; for (var j = 0; j < N[nomes[0]].length; j++) nomes.forEach(function (n) { if (j < N[n].length) L.push([n, "J" + (j + 1), N[n][j]]); }); return L; }
function longa(N) { var L = []; Object.keys(N).forEach(function (n) { N[n].forEach(function (x, j) { L.push([n, "J" + (j + 1), x]); }); }); return L; }
function mx(v) { return Math.max.apply(null, v); }
function mn(v) { return Math.min.apply(null, v); }
// bloco genérico: dados a partir de B4 (cabeçalho), resposta conferida na faixa "faixa" (valores + fórmulas vivas + funções)
function bloco(e, t, keys, sol, cabs, dados, faixa, esp, fns, opc) {
  opc = opc || {}; var n = dados.length, larg = dados[0].length;
  return { e: e, fim: Math.max(9, 4 + n, opc.fim || 0), t: t, keys: keys, sol: sol, foco: opc.foco || faixa.split(":")[0],
    monta: async function (H) { cab(H, "B4:" + L_(1 + larg) + "4", cabs, u.COR[e]); H.r("B5:" + L_(1 + larg) + (4 + n)).values = dados;
      if (opc.lado) { cab(H, opc.lado[0], opc.lado[1], u.COR[e]); if (opc.lado[2]) H.r(opc.lado[2]).values = opc.lado[3]; }
      if (opc.rot) { H.r(opc.rot[0]).values = [[opc.rot[1]]]; H.r(opc.rot[0]).format.font.bold = true; }
      if (opc.alvo) H.alvo(opc.alvo); },
    confere: async function (H, ctx) { var o = await T.lerS(H, ctx, faixa); if (!(T.bate(o, esp) && T.temAlgum(o, fns))) return false;
      if (opc.vazia) { var s = H.r(opc.vazia); s.load("values"); await ctx.sync(); if (s.values[0][0] !== "") return false; } return true; } };
}
// ---------------------------------------------------------------- dados
var A1 = intercala({ Ari: [77, 91, 85], Bel: [88, 70, 94], Cid: [90, 82, 86] }), NA1 = ["Ari", "Bel", "Cid"];
var A2 = intercala({ Dora: [65, 99, 80], Ema: [72, 78, 75], Fred: [91, 60, 88] }), NA2 = ["Dora", "Ema", "Fred"];
var A3 = intercala({ Gil: [70, 95, 82, 88], Hugo: [99, 64, 90, 85], Ivo: [80, 81, 79, 83] }), NA3 = ["Gil", "Hugo", "Ivo"];
var B1 = [["Lia", 88, 40, 90, 85, 87], ["Noel", 70, 72, 99, 74, 71], ["Olga", 95, 96, 60, 94, 93]];
var B2 = [["Rui", 80, 85, 30, 90, 88, 86], ["Teo", 99, 70, 72, 75, 74, 73], ["Uma", 81, 82, 83, 100, 50, 84]];
var B3 = [["Vivi", 90, 91, 50, 92, 99, 89, 88, 40, 93, 87], ["Wil", 70, 75, 80, 85, 90, 95, 100, 65, 60, 72], ["Zeca", 84, 86, 85, 83, 30, 99, 98, 82, 81, 80]];
var C1 = intercala({ Ari: [80, 92, 70, 88], Bel: [91, 89, 60, 95], Cid: [85, 84, 99, 86] }), NC1 = ["Ari", "Bel", "Cid"];
var C2 = intercala({ Dora: [70, 90, 80, 85, 75], Ema: [88, 66, 92, 90], Fred: [95, 85, 99, 60, 90] });
var C3 = longa({ Gil: [81, 79, 99, 83], Hugo: [92, 50, 90, 91, 89, 93], Ivo: [70, 99, 98, 97, 40] });
function unicos(L) { var o = []; L.forEach(function (l) { if (o.indexOf(l[0]) < 0) o.push(l[0]); }); return o; }
function notas(L, n) { return L.filter(function (l) { return l[0] === n; }).map(function (l) { return l[2]; }); }
var D1 = [["Lia", "SP", 82.5], ["Noel", "MG", 89], ["Olga", "RJ", 80], ["Rui", "BA", 85.5]];
var D2 = [["Teo", "PE", "Web", 77], ["Uma", "SC", "Solda", 91], ["Vivi", "SP", "Web", 84], ["Wil", "GO", "CNC", 88], ["Zeca", "AM", "Solda", 79]];
var E1 = [["Ari", 88, 200], ["Bel", 91, 215], ["Cid", 88, 190], ["Dora", 85, 170], ["Ema", 91, 205], ["Fred", 88, 230]];
var E2 = [["Gil", 90, 80, 200], ["Hugo", 92, 70, 210], ["Ivo", 90, 85, 190], ["Lia", 90, 85, 180], ["Noel", 88, 90, 150], ["Olga", 92, 75, 230]];
var E3 = [["Rui", 87], ["Ana", 92], ["Teo", 87], ["Bia", 92], ["Caio", 80], ["Davi", 87]];
var F1 = [["Gil", 95], ["Ema", 91], ["Noel", 89], ["Rui", 85.5], ["Lia", 82.5], ["Olga", 80]];
var F2 = [["Ari", 78], ["Bel", 93], ["Cid", 85], ["Dora", 97], ["Ema", 81], ["Fred", 90], ["Gil", 88]];
var F3 = [["Hugo", 72], ["Ivo", 95], ["Lia", 64], ["Noel", 88], ["Olga", 70], ["Rui", 91], ["Teo", 83]];
var G1 = [["Lia", "SP", "Solda", 84, 190], ["Noel", "MG", "Web", 91, 205], ["Olga", "RJ", "Solda", 88, 170], ["Rui", "SP", "CNC", 79, 230], ["Teo", "BA", "Web", 86, 200]];
var G3 = [["Ari", "SP", "Solda", 84, 190], ["Bel", "MG", "Web", 93, 205], ["Cid", "RJ", "Solda", 88, 170], ["Dora", "SP", "CNC", 79, 230], ["Ema", "BA", "Web", 96, 200], ["Fred", "PR", "CNC", 90, 185]];
var H1 = [["Solda", "Ari", "SP", 90], ["Web", "Bel", "RJ", 70], ["CNC", "Cid", "MG", 99], ["Solda", "Dora", "MG", 85], ["Web", "Ema", "SP", 95], ["CNC", "Fred", "RJ", 91], ["Solda", "Gil", "SP", 88], ["Web", "Hugo", "MG", 80], ["CNC", "Ivo", "SP", 60]];
var H2 = [["Lia", "SP", 88], ["Noel", "MG", 92], ["Olga", "SP", 95], ["Rui", "RJ", 70], ["Teo", "MG", 81], ["Uma", "RJ", 99], ["Vivi", "SP", 77]];
function posGrupo(L, iG, iV) { return L.map(function (l) { return 1 + L.filter(function (m) { return m[iG] === l[iG] && m[iV] > l[iV]; }).length; }); }
var P1 = posGrupo(H1, 0, 3), P2 = posGrupo(H2, 1, 2);
var UF1 = ["SP", "RJ", "MG"], OURO1 = UF1.map(function (uf) { return H1.filter(function (l, i) { return l[2] === uf && P1[i] === 1; }).length; });
function ord(L, ch) { return T.ordena(L, ch); }

var OBST = [
  // ---- estação 1 · MÁXIMOSES E MÍNIMOSES
  bloco(0, "MÁXIMOSES: em G5:G7, a maior nota de cada competidor de F5:F7.", ["=MÁXIMOSES(", "$D$5:$D$13", "$B$5:$B$13", "F5", "Ctrl+D"], "G5 =MÁXIMOSES($D$5:$D$13;$B$5:$B$13;F5) e Ctrl+D",
    ["NOME", "JURADO", "NOTA"], A1, "G5:G7", col(NA1.map(function (n) { return mx(notas(A1, n)); })), "MAXIFS", { lado: ["F4:G4", ["NOME", "MAIOR ✍️"], "F5:F7", col(NA1)], alvo: "G5:G7", foco: "G5" }),
  bloco(0, "MÍNIMOSES: em G5:G7, a menor nota de cada competidor de F5:F7.", ["=MÍNIMOSES(", "$"], "G5 =MÍNIMOSES($D$5:$D$13;$B$5:$B$13;F5) e Ctrl+D",
    ["NOME", "JURADO", "NOTA"], A2, "G5:G7", col(NA2.map(function (n) { return mn(notas(A2, n)); })), "MINIFS", { lado: ["F4:G4", ["NOME", "MENOR ✍️"], "F5:F7", col(NA2)], alvo: "G5:G7", foco: "G5" }),
  bloco(0, "Em F5 os competidores (ÚNICO) e em G5 a AMPLITUDE de cada um (maior nota − menor nota), numa fórmula que despeja.", ["?"], "F5 =ÚNICO(B5:B16); G5 =MÁXIMOSES(D5:D16;B5:B16;F5#)-MÍNIMOSES(D5:D16;B5:B16;F5#)",
    ["NOME", "JURADO", "NOTA"], A3, "F5:G7", NA3.map(function (n) { var v = notas(A3, n); return [n, mx(v) - mn(v)]; }), ["MAXIFS", "MINIFS"], { lado: ["F4:G4", ["NOME ✍️", "AMPLITUDE ✍️"]], foco: "F5", fim: 16 }),
  // ---- estação 2 · MÉDIA.INTERNA
  bloco(1, "MÉDIA.INTERNA: em H5:H7, a média de cada um sem a maior e a menor nota (5 notas).", ["=MÉDIA.INTERNA(", "C5:G5", ";0,4)", "Ctrl+D"], "H5 =MÉDIA.INTERNA(C5:G5;0,4) e Ctrl+D",
    ["NOME", "J1", "J2", "J3", "J4", "J5"], B1, "H5:H7", B1.map(function (l) { return [T.interna(l.slice(1), 0.4)]; }), "TRIMMEAN", { lado: ["H4", ["INTERNA ✍️"]], alvo: "H5:H7", foco: "H5" }),
  bloco(1, "MÉDIA.INTERNA 2: agora são 6 notas. Em I5:I7, a média sem a maior e a menor (uma de cada ponta).", ["?"], "I5 =MÉDIA.INTERNA(C5:H5;0,4) e Ctrl+D (com 6 notas, 0,4 = 2,4, que vira 2: uma de cada ponta)",
    ["NOME", "J1", "J2", "J3", "J4", "J5", "J6"], B2, "I5:I7", B2.map(function (l) { return [T.interna(l.slice(1), 0.4)]; }), "TRIMMEAN", { lado: ["I4", ["INTERNA ✍️"]], alvo: "I5:I7", foco: "I5" }),
  bloco(1, "MÉDIA.INTERNA 3: 10 notas. Em M5:M7, a média sem as DUAS maiores e as DUAS menores.", ["?"], "M5 =MÉDIA.INTERNA(C5:L5;0,4) e Ctrl+D (40% de 10 = 4 notas: 2 de cada ponta)",
    ["NOME", "J1", "J2", "J3", "J4", "J5", "J6", "J7", "J8", "J9", "J10"], B3, "M5:M7", B3.map(function (l) { return [T.interna(l.slice(1), 0.4)]; }), "TRIMMEAN", { lado: ["M4", ["INTERNA ✍️"]], alvo: "M5:M7", foco: "M5" }),
  // ---- estação 3 · NOTA OFICIAL
  bloco(2, "NOTA OFICIAL: em G5:G7, (soma − maior − menor) ÷ (quantas − 2) de cada competidor de F5:F7.", ["=(SOMASES(", "-MÁXIMOSES(", "-MÍNIMOSES(", ")/(CONT.SES(", "-2)", "Ctrl+D"],
    "G5 =(SOMASES($D$5:$D$16;$B$5:$B$16;F5)-MÁXIMOSES($D$5:$D$16;$B$5:$B$16;F5)-MÍNIMOSES($D$5:$D$16;$B$5:$B$16;F5))/(CONT.SES($B$5:$B$16;F5)-2) e Ctrl+D",
    ["NOME", "JURADO", "NOTA"], C1, "G5:G7", col(NC1.map(function (n) { return T.oficial(notas(C1, n)); })), ["SUMIFS", "COUNTIFS"], { lado: ["F4:G4", ["NOME", "OFICIAL ✍️"], "F5:F7", col(NC1)], alvo: "G5:G7", foco: "G5", fim: 16 }),
  bloco(2, "NOTA OFICIAL 2: cada um recebeu um número diferente de notas. Em F5 os competidores (ÚNICO) e em G5 a nota oficial de cada um (despejo).", ["?"],
    "F5 =ÚNICO(B5:B18); G5 =(SOMASES(D5:D18;B5:B18;F5#)-MÁXIMOSES(D5:D18;B5:B18;F5#)-MÍNIMOSES(D5:D18;B5:B18;F5#))/(CONT.SES(B5:B18;F5#)-2)",
    ["NOME", "JURADO", "NOTA"], C2, "F5:G7", unicos(C2).map(function (n) { return [n, T.oficial(notas(C2, n))]; }), ["SUMIFS", "MAXIFS", "MINIFS", "COUNTIFS"], { lado: ["F4:G4", ["NOME ✍️", "OFICIAL ✍️"]], foco: "F5", fim: 18 }),
  bloco(2, "NOTA OFICIAL 3: em F5 os competidores, em G5 a nota oficial de cada um e em H5 o NOME de quem ficou com a maior nota oficial.", ["?"],
    "F5 =ÚNICO(B5:B19); G5 =(SOMASES(D5:D19;B5:B19;F5#)-MÁXIMOSES(D5:D19;B5:B19;F5#)-MÍNIMOSES(D5:D19;B5:B19;F5#))/(CONT.SES(B5:B19;F5#)-2); H5 =PEGAR(CLASSIFICARPOR(F5#;G5#;-1);1) (ou ÍNDICE e CORRESP)",
    ["NOME", "JURADO", "NOTA"], C3, "F5:H5", [(function () { var n = unicos(C3), of = n.map(function (x) { return T.oficial(notas(C3, x)); }), b = n[of.indexOf(Math.max.apply(null, of))]; return [n[0], of[0], b]; })()],
    ["SUMIFS", "COUNTIFS"], { lado: ["F4:H4", ["NOME ✍️", "OFICIAL ✍️", "CAMPEÃO ✍️"]], foco: "F5", fim: 19 }),
  // ---- estação 4 · EMPILHARH
  bloco(3, "EMPILHARH: em F5, uma matriz com o NOME e a NOTA (sem a UF).", ["=EMPILHARH(", "B5:B8", "D5:D8"], "F5 =EMPILHARH(B5:B8;D5:D8)",
    ["NOME", "UF", "NOTA"], D1, "F5:G8", D1.map(function (l) { return [l[0], l[2]]; }), "HSTACK", { rot: ["F4", "NOME E NOTA ✍️ (F5)"] }),
  bloco(3, "EMPILHARH 2: em F5, a NOTA primeiro e o NOME depois.", ["?"], "F5 =EMPILHARH(D5:D8;B5:B8)",
    ["NOME", "UF", "NOTA"], D1, "F5:G8", D1.map(function (l) { return [l[2], l[0]]; }), "HSTACK", { rot: ["F4", "NOTA E NOME ✍️ (F5)"] }),
  bloco(3, "EMPILHARH 3: em H5, o NOME, a OCUPAÇÃO e a NOTA, nessa ordem.", ["?"], "H5 =EMPILHARH(B5:B9;D5:D9;E5:E9)",
    ["NOME", "UF", "OCUPAÇÃO", "NOTA"], D2, "H5:J9", D2.map(function (l) { return [l[0], l[2], l[3]]; }), "HSTACK", { rot: ["H4", "TELÃO ✍️ (H5)"] }),
  // ---- estação 5 · CLASSIFICARPOR COM DESEMPATE
  bloco(4, "DESEMPATE: em F5, a lista em ordem de NOTA (maior primeiro); empatou, menor TEMPO primeiro.", ["=CLASSIFICARPOR(", "C5:C10;-1", "D5:D10;1"], "F5 =CLASSIFICARPOR(B5:D10;C5:C10;-1;D5:D10;1)",
    ["NOME", "NOTA", "TEMPO"], E1, "F5:H10", ord(E1, [[1, -1], [2, 1]]), "SORTBY", { rot: ["F4", "CLASSIFICAÇÃO ✍️ (F5)"] }),
  bloco(4, "DESEMPATE 2: em G5, pela NOTA (maior), depois pelo CRÍTICO (maior), depois pelo TEMPO (menor).", ["?"], "G5 =CLASSIFICARPOR(B5:E10;C5:C10;-1;D5:D10;-1;E5:E10;1)",
    ["NOME", "NOTA", "CRÍTICO", "TEMPO"], E2, "G5:J10", ord(E2, [[1, -1], [2, -1], [3, 1]]), "SORTBY", { rot: ["G4", "CLASSIFICAÇÃO ✍️ (G5)"] }),
  bloco(4, "DESEMPATE 3: em E5, pela NOTA (maior); empatou, pelo NOME em ordem alfabética.", ["?"], "E5 =CLASSIFICARPOR(B5:C10;C5:C10;-1;B5:B10;1)",
    ["NOME", "NOTA"], E3, "E5:F10", ord(E3, [[1, -1], [0, 1]]), "SORTBY", { rot: ["E4", "CLASSIFICAÇÃO ✍️ (E5)"] }),
  // ---- estação 6 · PEGAR
  bloco(5, "PEGAR: a lista já está em ordem. Em E5, só os 3 primeiros (nome e nota).", ["=PEGAR(", "B5:C10", ";3)"], "E5 =PEGAR(B5:C10;3)",
    ["NOME", "NOTA"], F1, "E5:F7", F1.slice(0, 3), "TAKE", { rot: ["E4", "PÓDIO ✍️ (E5)"], vazia: "E8" }),
  bloco(5, "PEGAR 2: a lista está fora de ordem. Em E5, numa fórmula só, os 3 com as maiores notas, do 1º para o 3º.", ["?"], "E5 =PEGAR(CLASSIFICAR(B5:C11;2;-1);3)",
    ["NOME", "NOTA"], F2, "E5:F7", ord(F2, [[1, -1]]).slice(0, 3), "TAKE", { rot: ["E4", "PÓDIO ✍️ (E5)"], vazia: "E8" }),
  bloco(5, "PEGAR 3: em E5, os 2 com as MENORES notas, do pior para o menos pior (quem vai para a repescagem).", ["?"], "E5 =PEGAR(CLASSIFICAR(B5:C11;2;1);2)",
    ["NOME", "NOTA"], F3, "E5:F6", ord(F3, [[1, 1]]).slice(0, 2), "TAKE", { rot: ["E4", "REPESCAGEM ✍️ (E5)"], vazia: "E7" }),
  // ---- estação 7 · ESCOLHERCOLS
  bloco(6, "ESCOLHERCOLS: em H5, só o NOME (coluna 1) e a NOTA (coluna 4).", ["=ESCOLHERCOLS(", "B5:F9", ";1;4)"], "H5 =ESCOLHERCOLS(B5:F9;1;4)",
    ["NOME", "UF", "OCUPAÇÃO", "NOTA", "TEMPO"], G1, "H5:I9", G1.map(function (l) { return [l[0], l[3]]; }), "CHOOSECOLS", { rot: ["H4", "TELÃO ✍️ (H5)"] }),
  bloco(6, "ESCOLHERCOLS 2: em H5, a OCUPAÇÃO, o NOME e o TEMPO, nessa ordem.", ["?"], "H5 =ESCOLHERCOLS(B5:F9;3;1;5)",
    ["NOME", "UF", "OCUPAÇÃO", "NOTA", "TEMPO"], G1, "H5:J9", G1.map(function (l) { return [l[2], l[0], l[4]]; }), "CHOOSECOLS", { rot: ["H4", "QUADRO ✍️ (H5)"] }),
  bloco(6, "ESCOLHERCOLS 3: em H5, numa fórmula só, o NOME e a NOTA dos 3 com as maiores notas, do 1º para o 3º.", ["?"], "H5 =PEGAR(ESCOLHERCOLS(CLASSIFICARPOR(B5:F10;E5:E10;-1);1;4);3)",
    ["NOME", "UF", "OCUPAÇÃO", "NOTA", "TEMPO"], G3, "H5:I7", ord(G3, [[3, -1]]).slice(0, 3).map(function (l) { return [l[0], l[3]]; }), ["CHOOSECOLS", "TAKE"], { rot: ["H4", "PÓDIO ✍️ (H5)"], vazia: "H8" }),
  // ---- estação 8 · POSIÇÃO NO GRUPO
  bloco(7, "POSIÇÃO: em F5:F13, a posição de cada um DENTRO da sua ocupação (1 = maior nota).", ["=CONT.SES(", "B5:B13;B5:B13", "E5:E13;\">\"&E5:E13", ")+1"], "F5 =CONT.SES(B5:B13;B5:B13;E5:E13;\">\"&E5:E13)+1",
    ["OCUPAÇÃO", "NOME", "UF", "NOTA"], H1, "F5:F13", col(P1), "COUNTIFS", { lado: ["F4", ["POSIÇÃO ✍️"]], alvo: "F5:F13", foco: "F5" }),
  bloco(7, "POSIÇÃO 2: em E5:E11, a posição de cada um dentro da sua UF (1 = maior nota da UF).", ["?"], "E5 =CONT.SES(C5:C11;C5:C11;D5:D11;\">\"&D5:D11)+1",
    ["NOME", "UF", "NOTA"], H2, "E5:E11", col(P2), "COUNTIFS", { lado: ["E4", ["POSIÇÃO NA UF ✍️"]], alvo: "E5:E11", foco: "E5", fim: 11 }),
  bloco(7, "OUROS: em F5 a posição dentro da ocupação; em H5 as UFs (ÚNICO) e em I5 quantos OUROS (posição 1) cada UF ganhou.", ["?"],
    "F5 =CONT.SES(B5:B13;B5:B13;E5:E13;\">\"&E5:E13)+1; H5 =ÚNICO(D5:D13); I5 =CONT.SES(D5:D13;H5#;F5:F13;1)",
    ["OCUPAÇÃO", "NOME", "UF", "NOTA"], H1, "H5:I7", UF1.map(function (uf, i) { return [uf, OURO1[i]]; }), "COUNTIFS", { lado: ["F4:I4", ["POSIÇÃO ✍️", "", "UF ✍️", "OUROS ✍️"]], foco: "F5" })
];
if (PALCO.teste) PALCO.teste.pista27 = { OBST: OBST };

return {
  cod: 27, obst: OBST,
  estacoes: ["MÁXIMOSES E MÍNIMOSES", "MÉDIA.INTERNA", "NOTA OFICIAL", "EMPILHARH", "DESEMPATE", "PEGAR", "ESCOLHERCOLS", "POSIÇÃO NO GRUPO"],
  emo: ["↕️", "✂️", "⚖️", "🧩", "🎯", "🥇", "📺", "🏅"],
  regra: "Cada bloco começa em B4. Escreva as fórmulas no Excel em português, na célula indicada. Onde a tarefa pede \"numa fórmula só\", ela despeja sozinha: deixe espaço livre embaixo e ao lado. Nada de digitar o resultado.",
  aviso: { ic: "🏆", t: "Desafio: O PÓDIO DAS PROFISSÕES (Grande Final)", d: "Você é o apurador da Olimpíada das Profissões. A cada cerimônia, o PALCO aplica 3 recursos na súmula e o pódio tem que se corrigir sozinho.",
    msg: "Próxima parada: a Reflexão. Depois, a Grande Final: O Pódio das Profissões (🎧 use fone)." }
};
