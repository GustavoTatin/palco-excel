// PALCO EXCEL · Encontro 19 · PISTA NINJA DE BUSCAS E ENDEREÇOS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// O catálogo fica em B4:E10 (CÓDIGO, PRODUTO, ESTOQUE, PREÇO); as tabelas de apoio (frete, lotes, endereços) aparecem em I4 quando o obstáculo pede.
// As luzes vivas comparam com o valor certo (texto exato); a conferência exige a função da estação.
var u = PALCO.motor.u;
var CAT = [["P-101", "Parafuso sextavado", 120, 0.5], ["P-205", "Porca borboleta", 80, 0.8], ["P-310", "Arruela lisa", 300, 0.1],
  ["P-420", "Broca de aço", 45, 12], ["P-512", "Bucha de nylon", 200, 0.3], ["P-717", "Lixa d'água", 60, 1.5]];
var FRT = [[1, 12], [3, 15], [5, 18], [10, 25], [20, 32]];
var LOT = [["Parafuso", "L-0101"], ["Broca", "L-0104"], ["Porca", "L-0106"], ["Parafuso", "L-0109"], ["Porca", "L-0111"], ["Broca", "L-0116"]];
function cl(T, j) { return T.map(function (l) { return l[j]; }); }
var COD = cl(CAT, 0), PRO = cl(CAT, 1), EST = cl(CAT, 2), PRE = cl(CAT, 3), CABS = ["CÓDIGO", "PRODUTO", "ESTOQUE", "PREÇO"];
function pos(v, x) { return v.indexOf(x) + 1; }
function tem(p) { for (var i = 0; i < PRO.length; i++) if (PRO[i].toLowerCase().indexOf(p.toLowerCase()) >= 0) return i; return -1; }
function frete(w) { for (var i = 0; i < FRT.length; i++) if (FRT[i][0] >= w) return FRT[i][1]; return "#N/D"; }
function ultimo(p) { for (var i = LOT.length - 1; i >= 0; i--) if (LOT[i][0] === p) return LOT[i][1]; return "#N/D"; }
var BASE = { cab: ["B4:E4", CABS], vals: [["B5:E10", CAT]] };
var VFRT = { vals: [["I4:J4", [["PESO ATÉ (kg)", "FRETE"]]], ["I5:J9", FRT]] }, VLOT = { vals: [["I4:J4", [["PRODUTO", "LOTE"]]], ["I5:J10", LOT]] };
function cx(a, v, fn, re) { return { a: a, fn: fn, re: re, ok: function (r) { var x = r.values[0][0]; return typeof v === "number" ? typeof x === "number" && Math.abs(x - v) < 1e-6 : x === v; } }; }
function um(e, t, keys, rot, v, expr, fn, re, extra) {
  var tipo = typeof v === "number" ? "n" : "x";
  return Object.assign({ e: e, fim: 10, t: t, keys: keys, cab: BASE.cab, vals: BASE.vals.concat([["F5", [[rot]]]]).concat(extra && extra.vals || []), alvo: "G5", viva: [["G5", expr, tipo]], conf: [cx("G5", v, fn, re)] });
}
function q(s) { return '"' + s + '"'; }
function aqui(a, v) { return { vals: [[a, [[v]]]] }; }
var iMax = EST.indexOf(Math.max.apply(null, EST)), iCaro = PRE.indexOf(Math.max.apply(null, PRE));

var OBST = [
  // 1 · CORRESP
  um(0, "POSIÇÃO: G5 = CORRESP(\"Broca de aço\";C5:C10;0), a posição da Broca na lista.", ["=CORRESP(", q("Broca de aço") + ";C5:C10", ";0)"], "POSIÇÃO", pos(PRO, "Broca de aço"), "MATCH(\"Broca de aço\",C5:C10,0)", "MATCH", /,0\)/),
  um(0, "POSIÇÃO DO CÓDIGO: G5 = a posição do código P-717 na coluna B.", ["=CORRESP(", q("P-717") + ";…;0)"], "POSIÇÃO", pos(COD, "P-717"), "MATCH(\"P-717\",B5:B10,0)", "MATCH", /,0\)/),
  um(0, "O MAIOR ESTOQUE: G5 = em que POSIÇÃO da coluna ESTOQUE está o maior estoque (CORRESP com MÁXIMO dentro).", ["?"], "POSIÇÃO", iMax + 1, "MATCH(MAX(D5:D10),D5:D10,0)", ["MATCH", "MAX"]),
  // 2 · ÍNDICE
  um(1, "O 2º: G5 = ÍNDICE(C5:C10;2).", ["=ÍNDICE(", "C5:C10;2)"], "PRODUTO", PRO[1], "INDEX(C5:C10,2)", "INDEX"),
  um(1, "O 5º PREÇO: G5 = o preço que está na 5ª linha de E5:E10.", ["=ÍNDICE(", "E5:E10;…)"], "PREÇO", PRE[4], "INDEX(E5:E10,5)", "INDEX"),
  um(1, "O ÚLTIMO DA LISTA: G5 = o produto da última linha, com ÍNDICE e CONT.VALORES (a lista pode crescer).", ["?"], "ÚLTIMO", PRO[5], "INDEX(C5:C10,COUNTA(C5:C10))", ["INDEX", "COUNTA"]),
  // 3 · ÍNDICE + CORRESP
  um(2, "PARA A ESQUERDA: G5 = o código da Porca borboleta: ÍNDICE(B5:B10;CORRESP(\"Porca borboleta\";C5:C10;0)).", ["=ÍNDICE(", "B5:B10;", "CORRESP(" + q("Porca borboleta") + ";C5:C10;0))"], "CÓDIGO", COD[1], "INDEX(B5:B10,MATCH(\"Porca borboleta\",C5:C10,0))", ["INDEX", "MATCH"]),
  um(2, "O ESTOQUE DO CÓDIGO: G5 = o estoque do código P-512, com ÍNDICE e CORRESP.", ["=ÍNDICE(", "D5:D10;", "CORRESP(…))"], "ESTOQUE", EST[4], "INDEX(D5:D10,MATCH(\"P-512\",B5:B10,0))", ["INDEX", "MATCH"]),
  um(2, "O MAIS CARO: G5 = o CÓDIGO do produto de maior preço.", ["?"], "CÓDIGO", COD[iCaro], "INDEX(B5:B10,MATCH(MAX(E5:E10),E5:E10,0))", ["INDEX", "MATCH"]),
  // 4 · DUPLA ENTRADA
  um(3, "CRUZAMENTO: G5 = ÍNDICE(B5:E10;CORRESP(\"Bucha de nylon\";C5:C10;0);CORRESP(\"PREÇO\";B4:E4;0)).", ["=ÍNDICE(B5:E10;", "CORRESP(" + q("Bucha de nylon") + ";C5:C10;0);", "CORRESP(\"PREÇO\";B4:E4;0))"], "PREÇO", PRE[4], "INDEX(B5:E10,MATCH(\"Bucha de nylon\",C5:C10,0),MATCH(\"PREÇO\",B4:E4,0))", "INDEX", /MATCH.*MATCH/),
  um(3, "LINHA E COLUNA: G5 = o ESTOQUE da Lixa d'água, com uma CORRESP na coluna PRODUTO e outra no cabeçalho.", ["=ÍNDICE(B5:E10;", "CORRESP(…);", "CORRESP(…))"], "ESTOQUE", EST[5], "INDEX(B5:E10,MATCH(\"Lixa d'água\",C5:C10,0),MATCH(\"ESTOQUE\",B4:E4,0))", "INDEX", /MATCH.*MATCH/),
  um(3, "A CONSULTA: G5 = o valor no cruzamento do código escrito em I5 com a coluna escrita em J5.", ["?"], "RESPOSTA", PRE[2], "INDEX(B5:E10,MATCH(I5,B5:B10,0),MATCH(J5,B4:E4,0))", "INDEX", /MATCH.*MATCH/, { vals: [["I4:J4", [["CÓDIGO", "COLUNA"]]], ["I5:J5", [["P-310", "PREÇO"]]]] }),
  // 5 · FAIXAS
  um(4, "ATÉ 3 kg: G5 = PROCX(2,5;I5:I9;J5:J9;;1), o frete de 2,5 kg (o modo 1 pega o próximo MAIOR).", ["=PROCX(", "2,5;I5:I9;J5:J9", ";;1)"], "FRETE", frete(2.5), "XLOOKUP(2.5,I5:I9,J5:J9,,1)", "XLOOKUP", null, VFRT),
  um(4, "NO LIMITE: G5 = o frete de exatamente 10 kg, com o mesmo modo 1.", ["=PROCX(", "10;…", ";;1)"], "FRETE", frete(10), "XLOOKUP(10,I5:I9,J5:J9,,1)", "XLOOKUP", /,1\)/, VFRT),
  um(4, "O PACOTE PESADO: G5 = o frete de 14,5 kg.", ["?"], "FRETE", frete(14.5), "XLOOKUP(14.5,I5:I9,J5:J9,,1)", "XLOOKUP", null, VFRT),
  // 6 · O ÚLTIMO
  um(5, "MAIS RECENTE: G5 = PROCX(\"Porca\";I5:I10;J5:J10;;0;-1), o último lote da Porca.", ["=PROCX(", q("Porca") + ";I5:I10;J5:J10", ";;0;-1)"], "ÚLTIMO LOTE", ultimo("Porca"), "XLOOKUP(\"Porca\",I5:I10,J5:J10,,0,-1)", "XLOOKUP", /,-1\)/, VLOT),
  um(5, "A BROCA: G5 = o último lote da Broca (de baixo para cima).", ["=PROCX(", q("Broca") + ";…", ";;0;-1)"], "ÚLTIMO LOTE", ultimo("Broca"), "XLOOKUP(\"Broca\",I5:I10,J5:J10,,0,-1)", "XLOOKUP", /,-1\)/, VLOT),
  um(5, "O PEDIDO DA CÉLULA: G5 = o último lote do produto escrito em L5.", ["?"], "ÚLTIMO LOTE", ultimo("Parafuso"), "XLOOKUP(L5,I5:I10,J5:J10,,0,-1)", "XLOOKUP", /,-1\)/, { vals: VLOT.vals.concat([["L4:L5", [["PEDIDO"], ["Parafuso"]]]]) }),
  // 7 · CURINGA
  um(6, "PELA METADE: G5 = PROCX(\"*nylon*\";C5:C10;B5:B10;;2), o código do produto que tem \"nylon\".", ["=PROCX(", q("*nylon*") + ";C5:C10;B5:B10", ";;2)"], "CÓDIGO", COD[tem("nylon")], "XLOOKUP(\"*nylon*\",C5:C10,B5:B10,,2)", "XLOOKUP", /\*/),
  um(6, "A POSIÇÃO DA BORBOLETA: G5 = a posição do produto que tem \"borboleta\" (CORRESP também aceita curinga com o 0).", ["=CORRESP(", q("*borboleta*") + ";…", ";0)"], "POSIÇÃO", tem("borboleta") + 1, "MATCH(\"*borboleta*\",C5:C10,0)", "MATCH", /\*/),
  um(6, "A PALAVRA DA CÉLULA: G5 = o ESTOQUE do produto cuja descrição contém a palavra escrita em I5.", ["?"], "ESTOQUE", EST[tem("lisa")], "XLOOKUP(\"*\"&I5&\"*\",C5:C10,D5:D10,,2)", null, /\*/, { vals: [["I4:I5", [["PALAVRA"], ["lisa"]]]] }),
  // 8 · DESLOC, INDIRETO E ESCOLHER
  um(7, "ANDAR: G5 = DESLOC(B5;3;1), três linhas para baixo e uma para a direita de B5.", ["=DESLOC(", "B5;3;1)"], "ITEM", PRO[3], "OFFSET(B5,3,1)", "OFFSET"),
  Object.assign(um(7, "O ENDEREÇO ESCRITO: G5 = SOMA(INDIRETO(I5)), a soma do intervalo escrito em I5.", ["=SOMA(", "INDIRETO(", "I5))"], "SOMA", EST.reduce(function (s, x) { return s + x; }, 0), "SUM(INDIRECT(I5))", "INDIRECT", null, { vals: [["I4", [["ENDEREÇO"]]]] }),
    { monta: async function (H) { H.r("I5").values = [[u.desloca("D5:D10", H.off)]]; } }), // o endereço escrito anda com o bloco (o texto não é deslocado pelo motor)
  um(7, "O NÍVEL: G5 = o nível do número de I5 na lista Baixo, Médio, Alto.", ["?"], "NÍVEL", "Alto", "CHOOSE(I5,\"Baixo\",\"Médio\",\"Alto\")", "CHOOSE", null, { vals: [["I4:I5", [["NÚMERO"], [3]]]] })
];
if (PALCO.teste) PALCO.teste.pista19 = { OBST: OBST, CAT: CAT };

return {
  cod: 19, obst: OBST,
  estacoes: ["CORRESP", "ÍNDICE", "ÍNDICE + CORRESP", "DUPLA ENTRADA", "FAIXAS", "O ÚLTIMO", "CURINGA", "DESLOC, INDIRETO, ESCOLHER"],
  emo: ["📍", "👉", "↩️", "✚", "📏", "⏮️", "✳️", "🧭"],
  regra: "Cada obstáculo pede a função da estação. As luzes acendem verde quando a sua busca devolve o valor certo. Valor digitado não vale: o PALCO exige a fórmula.",
  aviso: { ic: "🤖", t: "Desafio: O ROBÔ DO ARMAZÉM", d: "No Armazém Bandeirante, o robô separador só sabe andar até o endereço que a sua fórmula der. Você programa as buscas, e o PALCO roda os pedidos do turno com o armazém reabastecido e tudo trocado de lugar.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Robô do Armazém (🎧 use fone)." }
};
