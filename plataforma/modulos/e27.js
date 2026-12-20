// PALCO EXCEL · Encontro 27 · GRANDE FINAL: a apuração oficial (motor comum: motor.js)
// Etapas: O Ensaio da Cerimônia (aquecimento, uma rodada só) · A mesa da apuração (10 comandos) · Pista Ninja · Reflexão · Desafio O PÓDIO DAS PROFISSÕES (e27_podio.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Formato do aquecimento: UMA arena com três mesas (súmula, desempate e medalhas) que a turma vai usando pedido a pedido.
// Comandos novos: MÁXIMOSES e MÍNIMOSES, MÉDIA.INTERNA, a nota oficial de cada um (SOMASES − MÁXIMOSES − MÍNIMOSES sobre o despejo do ÚNICO), EMPILHARH,
// CLASSIFICARPOR com várias chaves (o desempate), PEGAR, ESCOLHERCOLS, a posição dentro do grupo (CONT.SES com ">"&), proteger a estrutura da pasta e
// a Tabela de registro do uso de IA (o Diário).
// A física da aula: um resultado oficial é contestado. Ele só aguenta o recurso se for vivo (fórmulas que leem a base inteira), justo (a regra do
// regulamento, não a ordem da lista) e rastreável (quem fez o quê, e com que ajuda).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" && isFinite(v); }
function perto(a, b, tol) { return num(a) && Math.abs(a - b) <= (tol == null ? 1e-6 : tol); }
function iguais(a, b) { return typeof b === "number" ? perto(a, b, 0.005) : typeof b === "boolean" ? a === b : typeof a === "string" && semAc(a) === semAc(b); }
function tem(f, n) { return U().temFn(f, n); }
function temAlgum(o, fns) { return [].concat(fns).every(function (n) { return o.f.some(function (l) { return l.some(function (f) { return eF(f) && tem(f, n); }); }); }); }
// lê um intervalo e diz se ele está "vivo": cada célula tem fórmula ou é despejo de uma fórmula (nada digitado, nada vazio)
async function lerS(H, ctx, a) {
  var r = H.r(a); r.load("values,formulas"); await ctx.sync(); var pend = [];
  r.formulas.forEach(function (l, i) { l.forEach(function (f, j) { if (!eF(f)) { var sp = r.getCell(i, j).getSpillParentOrNullObject(); sp.load("address"); pend.push(sp); } }); });
  var viva = true; try { await ctx.sync(); viva = !pend.some(function (s) { return s.isNullObject; }); } catch (e) { viva = pend.length === 0; }
  return { v: r.values, f: r.formulas, viva: viva };
}
function bate(o, esp) { return o.viva && esp.length === o.v.length && esp.every(function (l, i) { return l.every(function (e, j) { return iguais(o.v[i][j], e); }); }); }
// contas da apuração (as mesmas do desafio)
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
function oficial(v) { return (soma(v) - Math.max.apply(null, v) - Math.min.apply(null, v)) / (v.length - 2); }
function interna(v, pc) { var s = v.slice().sort(function (a, b) { return a - b; }), k = Math.floor(v.length * pc / 2); return soma(s.slice(k, s.length - k)) / (s.length - 2 * k); }
function unicos(v) { var o = []; v.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
function notasDe(L, n, iN, iV) { return L.filter(function (l) { return l[iN] === n; }).map(function (l) { return l[iV]; }); }
function ordena(L, chaves) { return L.map(function (l, i) { return [l, i]; }).sort(function (a, b) { for (var k = 0; k < chaves.length; k++) { var c = chaves[k], x = a[0][c[0]], y = b[0][c[0]]; if (x !== y) return c[1] * (x < y ? -1 : 1); } return a[1] - b[1]; }).map(function (p) { return p[0]; }); }
function posicao(L, iG, iV) { return L.map(function (l) { return 1 + L.filter(function (m) { return m[iG] === l[iG] && m[iV] > l[iV]; }).length; }); }
var TR27 = { lerS: lerS, bate: bate, temAlgum: temAlgum, iguais: iguais, oficial: oficial, interna: interna, unicos: unicos, notasDe: notasDe, ordena: ordena, posicao: posicao, eF: eF, perto: perto, semAc: semAc };
PALCO.oficina27 = TR27;

// ======================================================================= AQUECIMENTO · O ENSAIO DA CERIMÔNIA
// Três mesas numa aba só: SÚMULA (G4:I20 + contas em K:X), DESEMPATE (G24:J30) e MEDALHAS (G34:J43).
var SUM_AQ = (function () { var N = { Ana: [82, 95, 78, 88], Bia: [90, 70, 92, 91], Caio: [85, 87, 60, 99], Davi: [75, 80, 79, 98] }, L = [];
  Object.keys(N).forEach(function (n) { N[n].forEach(function (x, j) { L.push([n, "J" + (j + 1), x]); }); }); return L; })();
var NOMES_AQ = unicos(SUM_AQ.map(function (l) { return l[0]; }));
var OF_AQ = NOMES_AQ.map(function (n) { return oficial(notasDe(SUM_AQ, n, 0, 2)); });
var POD_AQ = ordena(NOMES_AQ.map(function (n, i) { return [n, OF_AQ[i]]; }), [[1, -1]]);
var DES_AQ = [["Lia", 90, 80, 200], ["Rui", 92, 70, 210], ["Gil", 90, 85, 190], ["Noel", 90, 85, 180], ["Olga", 88, 90, 150], ["Teo", 92, 75, 230]];
var DES_ORD = ordena(DES_AQ, [[1, -1], [2, -1], [3, 1]]);
var MED_AQ = [["Solda", "Ana", "SP", 90], ["Web", "Davi", "RJ", 70], ["Usinagem", "Gil", "MG", 99], ["Solda", "Bia", "MG", 85], ["Web", "Eva", "SP", 95], ["Usinagem", "Hugo", "RJ", 91], ["Solda", "Caio", "SP", 88], ["Web", "Fábio", "MG", 80], ["Usinagem", "Íris", "SP", 60]];
var POS_AQ = posicao(MED_AQ, 0, 3), UF_AQ = unicos(MED_AQ.map(function (l) { return l[2]; }));
var OURO_AQ = UF_AQ.map(function (u) { return MED_AQ.filter(function (l, i) { return l[2] === u && POS_AQ[i] === 1; }).length; });
function g27(ws) { return function (a) { return ws.getRange(a); }; }
function cabAq(g, a, nomes, cor) { var r = g(a); r.values = [nomes]; r.format.fill.color = cor || "#1F3A5F"; r.format.font.color = "#FFFFFF"; r.format.font.bold = true; }
// no aquecimento o motor chama prep(ctx, ws) e só depois faz o sync: tudo é carregado de uma vez (valores, fórmulas e a âncora do despejo de cada célula)
function tamA(a) { var p = String(a).split(":"), f = function (x) { var m = /^([A-Z]+)(\d+)$/.exec(x), c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }, i = f(p[0]), j = f(p[1] || p[0]); return [j[0] - i[0] + 1, j[1] - i[1] + 1]; }
function prepS(a, extra) { return function (ctx, ws) { var r = ws.getRange(a), t = tamA(a), sp = []; r.load("values,formulas");
  for (var i = 0; i < t[0]; i++) for (var j = 0; j < t[1]; j++) { var c = r.getCell(i, j).getSpillParentOrNullObject(); c.load("address"); sp.push(c); }
  var x = extra ? ws.getRange(extra) : null; if (x) x.load("values"); return { r: r, sp: sp, w: t[1], x: x }; }; }
function vivo(h) { var o = { v: h.r.values, f: h.r.formulas }; o.viva = o.f.every(function (l, i) { return l.every(function (f, j) { return eF(f) || !h.sp[i * h.w + j].isNullObject; }); }); o.sobra = h.x ? h.x.values[0][0] : null; return o; }
var AQ = {
  cod: 27, aba: "AQUECIMENTO E27", titulo: "O ENSAIO <span>DA CERIMÔNIA</span>", ic: "🏟️", t3: 900, t2: 1500, linhas: 45,
  regra1: "Os comandos novos da aula, juntos com o professor: o maior e o menor de cada um, a nota oficial sem as pontas, MÉDIA.INTERNA, EMPILHARH, CLASSIFICARPOR com desempate, PEGAR, ESCOLHERCOLS e a posição dentro do grupo.",
  dica: "Quando a conta é de várias pessoas, a função termina em SES (MÁXIMOSES, MÍNIMOSES, SOMASES, CONT.SES) e o critério pode ser o despejo inteiro do ÚNICO: K5#.",
  apoio: "Cada mesa da arena tem o seu título. O PALCO confere o resultado e se ele vem de fórmula (ou do despejo de uma fórmula).",
  monta: async function (ws, ctx) {
    var g = g27(ws);
    g("G3").values = [["📋 MESA 1 · SÚMULA DOS JURADOS"]]; g("G3").format.font.bold = true; g("G3").format.font.color = "#1F618D";
    cabAq(g, "G4:I4", ["NOME", "JURADO", "NOTA"]); g("G5:I20").values = SUM_AQ;
    cabAq(g, "K4:O4", ["COMPETIDOR ✍️", "MAIOR ✍️", "MENOR ✍️", "OFICIAL ✍️", "INTERNA (Ana) ✍️"], "#1F618D");
    cabAq(g, "Q4:R4", ["EMPILHARH ✍️", ""], "#7D3C98"); cabAq(g, "T4:U4", ["EM ORDEM ✍️", ""], "#7D3C98"); cabAq(g, "W4:X4", ["PÓDIO ✍️", ""], "#7D6608");
    g("G23").values = [["🎯 MESA 2 · DESEMPATE · maior NOTA, depois maior CRÍTICO, depois menor TEMPO"]]; g("G23").format.font.bold = true; g("G23").format.font.color = "#B9770E";
    cabAq(g, "G24:J24", ["NOME", "NOTA", "CRÍTICO", "TEMPO"], "#B9770E"); g("G25:J30").values = DES_AQ; g("L24").values = [["CLASSIFICARPOR em L25 ✍️"]]; g("Q24").values = [["PÓDIO em Q25 ✍️"]]; g("L24:Q24").format.font.italic = true;
    g("G33").values = [["🏅 MESA 3 · MEDALHAS"]]; g("G33").format.font.bold = true; g("G33").format.font.color = "#922B21";
    cabAq(g, "G34:K34", ["OCUPAÇÃO", "NOME", "UF", "NOTA", "POSIÇÃO ✍️"], "#922B21"); g("G35:J43").values = MED_AQ;
    cabAq(g, "M34:N34", ["UF ✍️", "OUROS ✍️"], "#922B21");
    g("G:G").format.columnWidth = 90; g("K:X").format.columnWidth = 80;
    await ctx.sync();
  },
  pedidos: [[
    Q("Em K5: =ÚNICO(G5:G20). Uma fórmula só lista cada competidor uma vez.", ["=ÚNICO(", "G5:G20"],
      { fora: "K5", prep: prepS("K5:K8"), ok: function (x, q, h) { var p = vivo(h); return bate(p, col(NOMES_AQ)) && temAlgum(p, "UNIQUE"); } }),
    Q("Em L5: =MÁXIMOSES(I5:I20;G5:G20;K5#). A maior nota de cada competidor: o critério é o despejo inteiro K5#.", ["=MÁXIMOSES(", "I5:I20", "G5:G20", "K5#"],
      { fora: "L5", prep: prepS("L5:L8"), ok: function (x, q, h) { var p = vivo(h); return bate(p, col(NOMES_AQ.map(function (n) { return Math.max.apply(null, notasDe(SUM_AQ, n, 0, 2)); }))) && temAlgum(p, "MAXIFS"); } }),
    Q("Em M5: =MÍNIMOSES(I5:I20;G5:G20;K5#). A menor nota de cada um.", ["=MÍNIMOSES(", "K5#"],
      { fora: "M5", prep: prepS("M5:M8"), ok: function (x, q, h) { var p = vivo(h); return bate(p, col(NOMES_AQ.map(function (n) { return Math.min.apply(null, notasDe(SUM_AQ, n, 0, 2)); }))) && temAlgum(p, "MINIFS"); } }),
    Q("Em N5, a nota OFICIAL (sem a maior e a menor): =(SOMASES(I5:I20;G5:G20;K5#)-L5#-M5#)/(CONT.SES(G5:G20;K5#)-2).", ["=(SOMASES(", "-L5#-M5#", ")/(CONT.SES(", "-2)"],
      { fora: "N5", prep: prepS("N5:N8"), ok: function (x, q, h) { var p = vivo(h); return bate(p, col(OF_AQ)) && temAlgum(p, ["SUMIFS", "COUNTIFS"]); } }),
    Q("Em O5, a 2ª solução só para a Ana (linhas 5 a 8): =MÉDIA.INTERNA(I5:I8;0,5). Tem que dar o mesmo que N5.", ["=MÉDIA.INTERNA(", "I5:I8", ";0,5)"],
      { a: "O5", ok: function (x) { return eF(x.f) && tem(x.f, "TRIMMEAN") && perto(x.v, OF_AQ[0]); } }),
    Q("Em Q5: =EMPILHARH(K5#;N5#). O nome e a nota oficial lado a lado, numa matriz só.", ["=EMPILHARH(", "K5#", "N5#"],
      { fora: "Q5", prep: prepS("Q5:R8"), ok: function (x, q, h) { var p = vivo(h); return bate(p, NOMES_AQ.map(function (n, i) { return [n, OF_AQ[i]]; })) && temAlgum(p, "HSTACK"); } }),
    Q("Em T5: =CLASSIFICARPOR(Q5#;N5#;-1). Do maior para o menor pela nota oficial (−1).", ["=CLASSIFICARPOR(", "Q5#", "N5#", "-1"],
      { fora: "T5", prep: prepS("T5:U8"), ok: function (x, q, h) { var p = vivo(h); return bate(p, POD_AQ) && temAlgum(p, "SORTBY"); } }),
    Q("Em W5: =PEGAR(T5#;3). Só os 3 primeiros: o pódio.", ["=PEGAR(", "T5#", ";3)"],
      { fora: "W5", prep: prepS("W5:X7", "W8"),
        ok: function (x, q, h) { var p = vivo(h); return bate(p, POD_AQ.slice(0, 3)) && temAlgum(p, "TAKE") && p.sobra === ""; } }),
    Q("Em L25: =CLASSIFICARPOR(G25:J30;H25:H30;-1;I25:I30;-1;J25:J30;1). Empatou na nota, decide o crítico; empatou de novo, o menor tempo.", ["=CLASSIFICARPOR(", "H25:H30;-1", "I25:I30;-1", "J25:J30;1"],
      { fora: "L25", prep: prepS("L25:O30"), ok: function (x, q, h) { var p = vivo(h); return bate(p, DES_ORD) && temAlgum(p, "SORTBY"); } }),
    Q("Em Q25: =PEGAR(ESCOLHERCOLS(L25#;1;2);3). Do desempate, só o nome e a nota dos 3 primeiros.", ["=PEGAR(", "ESCOLHERCOLS(", "L25#;1;2)", ";3)"],
      { fora: "Q25", prep: prepS("Q25:R27"), ok: function (x, q, h) { var p = vivo(h); return bate(p, DES_ORD.slice(0, 3).map(function (l) { return [l[0], l[1]]; })) && temAlgum(p, ["TAKE", "CHOOSECOLS"]); } }),
    Q("Em K35, a posição de cada um DENTRO da ocupação: =CONT.SES(G35:G43;G35:G43;J35:J43;\">\"&J35:J43)+1.", ["=CONT.SES(", "G35:G43;G35:G43", "\">\"&J35:J43", ")+1"],
      { fora: "K35", prep: prepS("K35:K43"), ok: function (x, q, h) { var p = vivo(h); return bate(p, col(POS_AQ)) && temAlgum(p, "COUNTIFS"); } }),
    Q("Em M35: =ÚNICO(I35:I43). Em N35, os ouros de cada UF: =CONT.SES(I35:I43;M35#;K35:K43;1).", ["=ÚNICO(I35:I43)", "=CONT.SES(", "M35#", "K35:K43;1)"],
      { fora: "N35", prep: prepS("M35:N37"), ok: function (x, q, h) { var p = vivo(h); return bate(p, UF_AQ.map(function (u, i) { return [u, OURO_AQ[i]]; })) && temAlgum(p, "COUNTIFS"); } })]]
};

// ======================================================================= A MESA DA APURAÇÃO (10 comandos)
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 3200 }; }
function cab(H, a, nomes, cor) { var c = H.r(a); c.values = [nomes]; c.format.fill.color = cor || "#1F3A5F"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
function d(H, a) { return U().desloca(a, H.off); }
function intercala(N) { var nomes = Object.keys(N), L = []; for (var j = 0; j < N[nomes[0]].length; j++) nomes.forEach(function (n) { L.push([n, "J" + (j + 1), N[n][j]]); }); return L; }
var S1 = intercala({ Lia: [88, 93, 79], Noel: [95, 72, 84], Olga: [81, 86, 90] }), N1 = unicos(S1.map(function (l) { return l[0]; }));
var S2 = [["Rui", 90, 40, 85, 88, 92], ["Teo", 70, 99, 75, 80, 78], ["Gil", 85, 86, 84, 60, 100]];
var S3 = intercala({ Lia: [80, 90, 70, 85], Noel: [95, 60, 88, 90], Olga: [77, 79, 99, 81], Rui: [91, 85, 86, 50] }), N3 = unicos(S3.map(function (l) { return l[0]; }));
var S4 = [["Lia", "SP", 82.5], ["Noel", "MG", 89], ["Olga", "RJ", 80], ["Rui", "SP", 85.5]];
var S5 = [["Ari", 88, 70, 200], ["Bel", 91, 80, 215], ["Cid", 88, 82, 190], ["Dora", 88, 82, 170], ["Ema", 91, 85, 230], ["Fred", 85, 90, 160]];
var S6 = [["Lia", 82.5], ["Noel", 89], ["Olga", 80], ["Rui", 85.5], ["Teo", 77], ["Gil", 91], ["Ema", 84]];
var S7 = [["Lia", "SP", "Solda", 84, 190], ["Noel", "MG", "Web", 91, 205], ["Olga", "RJ", "Solda", 88, 170], ["Rui", "SP", "Robótica", 79, 230], ["Teo", "BA", "Web", 86, 200]];
var S8 = [["Solda", "Lia", "SP", 90], ["Web", "Rui", "RJ", 70], ["Usinagem", "Ema", "MG", 99], ["Solda", "Noel", "MG", 85], ["Web", "Teo", "SP", 95], ["Usinagem", "Fred", "RJ", 91], ["Solda", "Olga", "SP", 88], ["Web", "Gil", "MG", 80], ["Usinagem", "Cid", "SP", 60]];
var S10 = [["Dia 3", "fórmula da nota sem a maior e a menor"], ["Dia 5", "como achar a posição dentro da ocupação"], ["Dia 7", "limpar os nomes com espaços a mais"]];
async function tiraTabela(ctx, nome) { try { var t = ctx.workbook.tables.getItemOrNullObject(nome); await ctx.sync(); if (!t.isNullObject) { t.delete(); await ctx.sync(); } } catch (e) {} }
var MAGICAS = [
  { t: "MÁXIMOSES E MÍNIMOSES: O MAIOR E O MENOR DE CADA UM", fim: 13, cabPropria: true, foco: "G5", keys: ["=MÁXIMOSES(", "$D$5:$D$13", "$B$5:$B$13", "F5", "Ctrl+D"],
    passos: ["MÁXIMOSES(onde estão os números; onde está o critério; o critério) devolve o MAIOR número só das linhas que batem com o critério. MÍNIMOSES devolve o menor.",
      "Em G5: =MÁXIMOSES($D$5:$D$13;$B$5:$B$13;F5) e copie até G7. Em H5, o mesmo com MÍNIMOSES. Os $ prendem a súmula quando a fórmula desce.",
      "É a mesma família do SOMASES e do CONT.SES: dá para pôr mais pares de critério (outra coluna; outro critério)."],
    tarefa: "Em G5:G7 a maior nota de cada competidor (MÁXIMOSES) e em H5:H7 a menor (MÍNIMOSES).",
    monta: async function (H) { cab(H, "B4:D4", ["NOME", "JURADO", "NOTA"]); H.r("B5:D13").values = S1; cab(H, "F4:H4", ["NOME", "MAIOR ✍️", "MENOR ✍️"], "#1F618D"); H.r("F5:F7").values = col(N1); H.alvo("G5:H7"); },
    confere: async function (H, ctx) { var o = await lerS(H, ctx, "G5:H7"); return bate(o, N1.map(function (n) { var v = notasDe(S1, n, 0, 2); return [Math.max.apply(null, v), Math.min.apply(null, v)]; })) && temAlgum(o, ["MAXIFS", "MINIFS"]); },
    g: { sol: "G5 =MÁXIMOSES($D$5:$D$13;$B$5:$B$13;F5) e H5 =MÍNIMOSES($D$5:$D$13;$B$5:$B$13;F5), Ctrl+D até a linha 7", conf: "G5:G7 = 93, 95 e 90; H5:H7 = 79, 72 e 81, com MÁXIMOSES e MÍNIMOSES.", arm: "Usar MÁXIMO(D5:D13): dá 95 para todo mundo, porque olha a súmula inteira e não só as linhas do competidor." },
    demo: [passo(["=MÁXIMOSES(", "$D$5:$D$13", "$B$5:$B$13", "F5"], "A maior nota de cada um: só as linhas com o nome de F.", async function (H) { H.r("G5:G7").formulas = serie(3, function (i) { return ["=MAXIFS(" + d(H, "$D$5:$D$13") + "," + d(H, "$B$5:$B$13") + "," + d(H, "F" + (5 + i)) + ")"]; }); H.r("G5:G7").select(); }, 3400),
      passo(["=MÍNIMOSES(", "Ctrl+D"], "E a menor. Noel tem a maior (95) e a menor (72) da súmula.", async function (H) { H.r("H5:H7").formulas = serie(3, function (i) { return ["=MINIFS(" + d(H, "$D$5:$D$13") + "," + d(H, "$B$5:$B$13") + "," + d(H, "F" + (5 + i)) + ")"]; }); H.r("H5:H7").select(); }, 3200)] },
  { t: "MÉDIA.INTERNA: A MÉDIA SEM AS PONTAS", fim: 8, cabPropria: true, foco: "I5", keys: ["=MÉDIA.INTERNA(", "C5:G5", ";0,4)", "Ctrl+D"],
    passos: ["MÉDIA.INTERNA(notas; porcentagem) tira uma fatia de cima e de baixo antes de fazer a média. A porcentagem é do TOTAL de notas, dividida entre as duas pontas.",
      "Com 5 notas, 0,4 (40%) tira 2 notas: a maior e a menor. Compare em I com a MÉDIA comum da coluna H: o 40 do Rui e o 99 do Teo deixam de pesar.",
      "Em I5: =MÉDIA.INTERNA(C5:G5;0,4) e copie até I7. É o jeito das bancas: um jurado bravo ou bonzinho demais não decide sozinho."],
    tarefa: "Em I5:I7, a média de cada competidor sem a maior e a menor nota, com MÉDIA.INTERNA.",
    monta: async function (H) { cab(H, "B4:I4", ["NOME", "J1", "J2", "J3", "J4", "J5", "MÉDIA", "INTERNA ✍️"]); H.r("B5:G7").values = S2; H.r("H5:H7").formulas = serie(3, function (i) { return ["=AVERAGE(" + d(H, "C" + (5 + i) + ":G" + (5 + i)) + ")"]; }); H.alvo("I5:I7"); },
    confere: async function (H, ctx) { var o = await lerS(H, ctx, "I5:I7"); return bate(o, S2.map(function (l) { return [interna(l.slice(1), 0.4)]; })) && temAlgum(o, "TRIMMEAN"); },
    g: { sol: "I5 =MÉDIA.INTERNA(C5:G5;0,4) e Ctrl+D até I7", conf: "I5:I7 com MÉDIA.INTERNA (TRIMMEAN): 87,67, 77,67 e 85.", arm: "MÉDIA.INTERNA(C5:G5;0,2) com 5 notas: 20% de 5 é 1 nota, que dividida pelas duas pontas vira 0, e nada é cortado." },
    demo: [passo(["=MÉDIA.INTERNA(", "C5:G5", ";0,4)"], "Rui: sem o 40 e sem o 92, a média dos três do meio dá 87,67 (a comum dava 79).", async function (H) { H.r("I5").formulas = [["=TRIMMEAN(" + d(H, "C5:G5") + ",0.4)"]]; H.r("I5").select(); }, 3600),
      passo(["Ctrl+D"], "Copiada até I7: compare a coluna H (comum) com a I (interna).", async function (H) { H.r("I6:I7").formulas = serie(2, function (i) { return ["=TRIMMEAN(" + d(H, "C" + (6 + i) + ":G" + (6 + i)) + ",0.4)"]; }); H.r("H5:I7").select(); }, 3200)] },
  { t: "A NOTA OFICIAL DE CADA UM NUMA FÓRMULA", fim: 20, cabPropria: true, foco: "G5", keys: ["=ÚNICO(B5:B20)", "=(SOMASES(", "-MÁXIMOSES(", "-MÍNIMOSES(", ")/(CONT.SES(", "-2)"],
    passos: ["Com a súmula longa (uma linha por nota), MÉDIA.INTERNA não serve direto: as notas de cada um estão espalhadas. A conta vira: (soma − maior − menor) ÷ (quantas − 2).",
      "Em F5: =ÚNICO(B5:B20). Em G5: =(SOMASES(D5:D20;B5:B20;F5#)-MÁXIMOSES(D5:D20;B5:B20;F5#)-MÍNIMOSES(D5:D20;B5:B20;F5#))/(CONT.SES(B5:B20;F5#)-2).",
      "Com o critério F5#, cada função devolve uma resposta por competidor e o G5 despeja sozinho. Chegou mais uma nota? A conta continua certa (quantas − 2)."],
    tarefa: "Em F5, os competidores (ÚNICO); em G5, a nota oficial de cada um (sem a maior e a menor), numa fórmula só que despeja.",
    monta: async function (H) { cab(H, "B4:D4", ["NOME", "JURADO", "NOTA"]); H.r("B5:D20").values = S3; cab(H, "F4:G4", ["COMPETIDOR ✍️", "OFICIAL ✍️"], "#7D3C98"); H.alvo("F5:G8"); },
    confere: async function (H, ctx) { var o = await lerS(H, ctx, "F5:G8"); return bate(o, N3.map(function (n) { return [n, oficial(notasDe(S3, n, 0, 2))]; })) && temAlgum(o, ["SUMIFS", "MAXIFS", "MINIFS", "COUNTIFS"]); },
    g: { sol: "F5 =ÚNICO(B5:B20); G5 =(SOMASES(D5:D20;B5:B20;F5#)-MÁXIMOSES(D5:D20;B5:B20;F5#)-MÍNIMOSES(D5:D20;B5:B20;F5#))/(CONT.SES(B5:B20;F5#)-2)", conf: "F5:F8 = Lia, Noel, Olga, Rui (do ÚNICO) e G5:G8 = 82,5, 89, 80 e 85,5, com SOMASES, MÁXIMOSES, MÍNIMOSES e CONT.SES.", arm: "Dividir por 4 fixo: funciona hoje e erra no dia em que chegar a nota de um jurado atrasado. O CONT.SES − 2 acompanha." },
    demo: [passo(["=ÚNICO(B5:B20)"], "Cada competidor uma vez, em F5#.", async function (H) { H.r("F5").formulas = [["=UNIQUE(" + d(H, "B5:B20") + ")"]]; }, 2800),
      passo(["=(SOMASES(", "-MÁXIMOSES(", "-MÍNIMOSES(", ")/(CONT.SES(", "-2)"], "A nota oficial de todos de uma vez: Noel 89 (sem o 95 e sem o 60).", async function (H) { var a = d(H, "D5:D20"), b = d(H, "B5:B20"), f = d(H, "F5#");
        H.r("G5").formulas = [["=(SUMIFS(" + a + "," + b + "," + f + ")-MAXIFS(" + a + "," + b + "," + f + ")-MINIFS(" + a + "," + b + "," + f + "))/(COUNTIFS(" + b + "," + f + ")-2)"]]; H.r("G5").select(); }, 4200)] },
  { t: "EMPILHARH: COLUNAS LADO A LADO", fim: 8, cabPropria: true, foco: "F5", keys: ["=EMPILHARH(", "B5:B8", "D5:D8"],
    passos: ["EMPILHARH(coluna 1; coluna 2; …) gruda as colunas lado a lado numa matriz só (o EMPILHARV do E20 gruda uma embaixo da outra).",
      "Em F5: =EMPILHARH(B5:B8;D5:D8). Sai o NOME e a NOTA, pulando a UF do meio.",
      "Serve para juntar despejos que estão separados (=EMPILHARH(F5#;G5#)) antes de ordenar ou cortar: o pódio sai inteiro numa fórmula."],
    tarefa: "Em F5, com EMPILHARH, uma matriz com o NOME e a NOTA (sem a UF).",
    monta: async function (H) { cab(H, "B4:D4", ["NOME", "UF", "NOTA"]); H.r("B5:D8").values = S4; H.r("F4").values = [["NOME E NOTA ✍️ (F5)"]]; H.r("F4").format.font.bold = true; },
    confere: async function (H, ctx) { var o = await lerS(H, ctx, "F5:G8"); return bate(o, S4.map(function (l) { return [l[0], l[2]]; })) && temAlgum(o, "HSTACK"); },
    g: { sol: "F5 =EMPILHARH(B5:B8;D5:D8)", conf: "F5:G8 com o nome e a nota de cada um, do despejo de EMPILHARH (HSTACK).", arm: "Escrever algo em G5:G8 antes: o despejo não cabe e aparece #DESPEJAR!." },
    demo: [passo(["=EMPILHARH(", "B5:B8", "D5:D8"], "Duas colunas viraram uma matriz de duas colunas, sem a UF.", async function (H) { H.r("F5").formulas = [["=HSTACK(" + d(H, "B5:B8") + "," + d(H, "D5:D8") + ")"]]; H.r("F5").select(); }, 3600)] },
  { t: "CLASSIFICARPOR COM VÁRIAS CHAVES: O DESEMPATE", fim: 10, cabPropria: true, foco: "G5", keys: ["=CLASSIFICARPOR(", "C5:C10;-1", "D5:D10;-1", "E5:E10;1"],
    passos: ["Regulamento: maior NOTA; empatou, maior CRÍTICO; empatou de novo, menor TEMPO. CLASSIFICARPOR aceita várias chaves, em ordem: (matriz; chave1; ordem1; chave2; ordem2; …).",
      "Em G5: =CLASSIFICARPOR(B5:E10;C5:C10;-1;D5:D10;-1;E5:E10;1). −1 é do maior para o menor; 1, do menor para o maior.",
      "Sem as chaves de desempate, quem decide é a ordem da lista: Bel apareceria antes de Ema, e Cid antes de Dora."],
    tarefa: "Em G5, a lista inteira em ordem pelo regulamento: NOTA (maior), CRÍTICO (maior), TEMPO (menor).",
    monta: async function (H) { cab(H, "B4:E4", ["NOME", "NOTA", "CRÍTICO", "TEMPO"]); H.r("B5:E10").values = S5; H.r("G4").values = [["CLASSIFICAÇÃO ✍️ (G5)"]]; H.r("G4").format.font.bold = true; },
    confere: async function (H, ctx) { var o = await lerS(H, ctx, "G5:J10"); return bate(o, ordena(S5, [[1, -1], [2, -1], [3, 1]])) && temAlgum(o, "SORTBY"); },
    g: { sol: "G5 =CLASSIFICARPOR(B5:E10;C5:C10;-1;D5:D10;-1;E5:E10;1)", conf: "G5:J10 na ordem Ema, Bel, Dora, Cid, Ari, Fred, com CLASSIFICARPOR (SORTBY).", arm: "Só a primeira chave (=CLASSIFICARPOR(B5:E10;C5:C10;-1)): Bel fica na frente de Ema porque vem antes na lista." },
    demo: [passo(["=CLASSIFICARPOR(", "C5:C10;-1"], "Só pela nota: Bel e Ema empatam em 91 e fica a ordem da lista.", async function (H) { H.r("G5").formulas = [["=SORTBY(" + d(H, "B5:E10") + "," + d(H, "C5:C10") + ",-1)"]]; }, 3400),
      passo(["D5:D10;-1", "E5:E10;1"], "Com o crítico e o tempo: Ema sobe (85 de crítico) e Dora passa Cid (170 min).", async function (H) { H.r("G5").formulas = [["=SORTBY(" + d(H, "B5:E10") + "," + d(H, "C5:C10") + ",-1," + d(H, "D5:D10") + ",-1," + d(H, "E5:E10") + ",1)"]]; H.r("G5:J10").select(); }, 3800)] },
  { t: "PEGAR: SÓ OS PRIMEIROS", fim: 11, cabPropria: true, foco: "E5", keys: ["=PEGAR(", "CLASSIFICAR(B5:C11;2;-1)", ";3)"],
    passos: ["PEGAR(matriz; linhas) fica com as primeiras linhas de uma matriz; com número negativo, com as últimas (PEGAR(…;-2) = os dois últimos).",
      "Em E5: =PEGAR(CLASSIFICAR(B5:C11;2;-1);3). Primeiro ordena pela nota (coluna 2, do maior para o menor), depois corta os 3 primeiros.",
      "Entrou mais alguém na lista? O pódio refaz sozinho. (DESCARTAR faz o contrário: tira as primeiras linhas.)"],
    tarefa: "Em E5, numa fórmula só, os 3 com as maiores notas (nome e nota), do 1º para o 3º.",
    monta: async function (H) { cab(H, "B4:C4", ["NOME", "NOTA"]); H.r("B5:C11").values = S6; H.r("E4").values = [["PÓDIO ✍️ (E5)"]]; H.r("E4").format.font.bold = true; },
    confere: async function (H, ctx) { var o = await lerS(H, ctx, "E5:F7"), s = H.r("E8"); s.load("values"); await ctx.sync(); return bate(o, ordena(S6, [[1, -1]]).slice(0, 3)) && temAlgum(o, "TAKE") && s.values[0][0] === ""; },
    g: { sol: "E5 =PEGAR(CLASSIFICAR(B5:C11;2;-1);3)", conf: "E5:F7 = Gil 91, Noel 89, Rui 85,5 (do despejo de PEGAR), e nada em E8.", arm: "PEGAR antes de ordenar (=CLASSIFICAR(PEGAR(B5:C11;3);2;-1)): pega os 3 primeiros DA LISTA e só depois ordena." },
    demo: [passo(["=PEGAR(", "CLASSIFICAR(B5:C11;2;-1)", ";3)"], "Ordenou pela nota e cortou em 3: Gil, Noel e Rui.", async function (H) { H.r("E5").formulas = [["=TAKE(SORT(" + d(H, "B5:C11") + ",2,-1),3)"]]; H.r("E5:F7").select(); }, 3800)] },
  { t: "ESCOLHERCOLS: SÓ AS COLUNAS DO TELÃO", fim: 9, cabPropria: true, foco: "H5", keys: ["=ESCOLHERCOLS(", "B5:F9", ";1;4)"],
    passos: ["ESCOLHERCOLS(matriz; nº da coluna; nº da coluna; …) devolve só as colunas pedidas, na ordem que você escrever.",
      "Em H5: =ESCOLHERCOLS(B5:F9;1;4). O telão mostra só o NOME (coluna 1) e a NOTA (coluna 4).",
      "Junta bem com os outros: =PEGAR(ESCOLHERCOLS(CLASSIFICARPOR(…);1;4);3) é o pódio pronto para o telão."],
    tarefa: "Em H5, só o NOME e a NOTA de todos, com ESCOLHERCOLS.",
    monta: async function (H) { cab(H, "B4:F4", ["NOME", "UF", "OCUPAÇÃO", "NOTA", "TEMPO"]); H.r("B5:F9").values = S7; H.r("H4").values = [["TELÃO ✍️ (H5)"]]; H.r("H4").format.font.bold = true; },
    confere: async function (H, ctx) { var o = await lerS(H, ctx, "H5:I9"); return bate(o, S7.map(function (l) { return [l[0], l[3]]; })) && temAlgum(o, "CHOOSECOLS"); },
    g: { sol: "H5 =ESCOLHERCOLS(B5:F9;1;4)", conf: "H5:I9 com o nome e a nota de cada linha, do despejo de ESCOLHERCOLS (CHOOSECOLS).", arm: "Contar a coluna pela letra da planilha (D = 4?): o número é a posição DENTRO da matriz B5:F9, e a NOTA é a 4ª (E), não a D." },
    demo: [passo(["=ESCOLHERCOLS(", "B5:F9", ";1;4)"], "Só o nome e a nota: o resto da súmula fica fora do telão.", async function (H) { H.r("H5").formulas = [["=CHOOSECOLS(" + d(H, "B5:F9") + ",1,4)"]]; H.r("H5:I9").select(); }, 3600)] },
  { t: "A POSIÇÃO DENTRO DO GRUPO", fim: 13, cabPropria: true, foco: "F5", keys: ["=CONT.SES(", "B5:B13;B5:B13", "E5:E13;\">\"&E5:E13", ")+1"],
    passos: ["Quem é ouro, prata e bronze em CADA ocupação? A posição de alguém = quantos da MESMA ocupação têm nota maior + 1.",
      "Em F5: =CONT.SES(B5:B13;B5:B13;E5:E13;\">\"&E5:E13)+1. O primeiro par pede \"mesma ocupação\"; o segundo, \"nota maior que a minha\". Com os intervalos inteiros, a fórmula despeja.",
      "Posição 1 é ouro. Os ouros de SP: =CONT.SES(D5:D13;\"SP\";F5#;1). É assim que nasce o quadro de medalhas."],
    tarefa: "Em F5, a posição de cada competidor dentro da sua ocupação (1 = maior nota da ocupação).",
    monta: async function (H) { cab(H, "B4:F4", ["OCUPAÇÃO", "NOME", "UF", "NOTA", "POSIÇÃO ✍️"]); H.r("B5:E13").values = S8; H.alvo("F5:F13"); },
    confere: async function (H, ctx) { var o = await lerS(H, ctx, "F5:F13"); return bate(o, col(posicao(S8, 0, 3))) && temAlgum(o, "COUNTIFS"); },
    g: { sol: "F5 =CONT.SES(B5:B13;B5:B13;E5:E13;\">\"&E5:E13)+1 (ou, por linha, =CONT.SES($B$5:$B$13;B5;$E$5:$E$13;\">\"&E5)+1 e Ctrl+D)", conf: "F5:F13 = 1, 3, 1, 3, 1, 2, 2, 2, 3, com CONT.SES.", arm: "ORDEM.EQ(E5;$E$5:$E$13): dá a posição no GERAL, misturando as ocupações (o Teo da Web seria 2º, atrás da Ema da Usinagem)." },
    demo: [passo(["=CONT.SES(", "B5:B13;B5:B13", "E5:E13;\">\"&E5:E13", ")+1"], "Cada um contra a própria ocupação: Ema, Teo e Lia são ouro.", async function (H) { var b = d(H, "B5:B13"), e = d(H, "E5:E13"); H.r("F5").formulas = [["=COUNTIFS(" + b + "," + b + "," + e + ",\">\"&" + e + ")+1"]]; H.r("F5:F13").select(); }, 4000)] },
  { t: "PROTEGER A ESTRUTURA DA PASTA", fim: 9, cabPropria: true, foco: "B5", keys: ["Revisão", "Proteger Pasta de Trabalho", "Estrutura", "OK"],
    passos: ["Proteger Planilha (E14) tranca as células de UMA aba. Proteger Pasta de Trabalho tranca a ESTRUTURA: ninguém insere, apaga, renomeia, move ou reexibe abas.",
      "Revisão › Proteger Pasta de Trabalho › marque Estrutura › OK (no laboratório, sem senha). Clique com o botão direito numa guia de aba: Inserir, Excluir e Renomeir ficam cinza.",
      "O resultado oficial vai assim para a imprensa: as abas da apuração não somem. O PALCO confere e tira a proteção em seguida, porque as próximas etapas criam abas."],
    tarefa: "Proteja a estrutura da pasta (Revisão › Proteger Pasta de Trabalho › Estrutura), sem senha.",
    monta: async function (H, ctx) { try { ctx.workbook.protection.unprotect(); await ctx.sync(); } catch (e) {}
      H.r("B5:B8").values = col(["Proteger Planilha = as células de uma aba.", "Proteger Pasta de Trabalho = as abas (inserir, excluir, renomear, mover, reexibir).", "Com senha, só quem sabe a senha desfaz. Senha perdida não se recupera.", "No laboratório, proteja SEM senha."]); },
    desfaz: async function (H, ctx) { try { ctx.workbook.protection.unprotect(); await ctx.sync(); } catch (e) {} },
    confere: async function (H, ctx) { var p = ctx.workbook.protection; p.load("protected"); await ctx.sync(); if (!p.protected) return false; try { p.unprotect(); await ctx.sync(); } catch (e) {} return true; },
    g: { sol: "Revisão › Proteger Pasta de Trabalho › Estrutura › OK (sem senha)", conf: "A pasta ficou com a estrutura protegida (o PALCO confere e desprotege na hora, para as etapas seguintes criarem abas).", arm: "Pôr senha no laboratório: o PALCO não consegue desproteger, e a Pista e o Desafio não conseguem criar as abas deles." },
    demo: [passo(["Revisão", "Proteger Pasta de Trabalho", "Estrutura"], "Estrutura protegida: as abas não podem ser inseridas, apagadas nem renomeadas. (Clique com o botão direito numa guia para ver.)", async function (H, ctx) { ctx.workbook.protection.protect(); }, 4200),
      passo(["Revisão", "Proteger Pasta de Trabalho"], "O mesmo botão desprotege. O PALCO desfaz agora para você repetir.", async function (H, ctx) { ctx.workbook.protection.unprotect(); }, 3000)] },
  { t: "O DIÁRIO DA IA: UMA TABELA DE REGISTRO", fim: 8, cabPropria: true, foco: "B4", keys: ["B4:D7", "Ctrl+Alt+T", "Design da Tabela", "Nome da Tabela", "tbRegistro"],
    passos: ["Usou IA num trabalho que outras pessoas vão usar? Registre: em que ETAPA, O QUE você pediu (sem dados reais de pessoas) e COMO CONFERIU a resposta.",
      "Selecione B4:D7, Ctrl+Alt+T (a tabela tem cabeçalhos) e, em Design da Tabela › Nome da Tabela, escreva tbRegistro. Linha nova entra na tabela sozinha.",
      "Em D5:D7, uma frase de conferência em cada linha: um boneco feito à mão, uma 2ª solução, a comparação com a dinâmica. Registro sem conferência não prova nada."],
    tarefa: "Transforme B4:D7 numa Tabela chamada tbRegistro e preencha COMO CONFERI (D5:D7) com uma frase em cada linha.",
    monta: async function (H, ctx) { await tiraTabela(ctx, "tbRegistro"); H.r("B4:D4").values = [["ETAPA", "O QUE PEDI À IA", "COMO CONFERI"]]; H.r("B5:C7").values = S10; H.r("D5:D7").format.fill.color = "#FFF2CC"; },
    desfaz: async function (H, ctx) { await tiraTabela(ctx, "tbRegistro"); },
    confere: async function (H, ctx) { var t = ctx.workbook.tables.getItemOrNullObject("tbRegistro"); await ctx.sync(); if (t.isNullObject) return false;
      var h = t.getHeaderRowRange(), b = t.getDataBodyRange(); h.load("values"); b.load("values"); await ctx.sync();
      var ok = b.values.filter(function (l) { return l.length >= 3 && String(l[0]).trim() && String(l[1]).trim() && String(l[2]).trim().length >= 10; }); return /conferi/i.test(semAc(h.values[0][2])) && ok.length >= 3; },
    g: { sol: "B4:D7 › Ctrl+Alt+T › Nome da Tabela: tbRegistro; D5:D7 com uma frase de conferência em cada linha", conf: "Existe a Tabela tbRegistro com 3 linhas completas e COMO CONFERI com 10 caracteres ou mais em cada uma.", arm: "Escrever \"ok\" ou \"conferido\" em COMO CONFERI: o registro existe, mas não diz como a resposta foi provada." },
    demo: [passo(["B4:D7", "Ctrl+Alt+T"], "A faixa virou Tabela (com cabeçalhos).", async function (H) { var t = H.ws.tables.add(d(H, "B4:D7"), true); t.name = "tbRegistro"; }, 3200),
      passo(["Nome da Tabela", "tbRegistro"], "Com o nome tbRegistro, as fórmulas podem citar tbRegistro[COMO CONFERI].", async function (H) { H.r("D5:D7").values = col(["testei à mão com 5 notas e deu 81", "comparei com a dinâmica filtrada por ocupação", "vi os nomes repetidos sumirem no ÚNICO"]); H.r("D5:D7").select(); }, 3600)] }
];
var CMD = { cod: 27, aba: "COMANDO E27", titulo: "A MESA <span>DA APURAÇÃO</span>", resumo: "A MESA DA APURAÇÃO · seu resumo: MÁXIMOSES e MÍNIMOSES, MÉDIA.INTERNA, a nota oficial de cada um, EMPILHARH, CLASSIFICARPOR com desempate, PEGAR, ESCOLHERCOLS, a posição dentro do grupo, proteger a estrutura da pasta e o Diário da IA", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Esta é a última aula do curso. Qual comando ou ideia você vai levar para o trabalho logo na primeira semana? Para quê?",
  "No desafio, um recurso derrubou o seu pódio? O que estava \"morto\" na sua apuração (digitado, intervalo fixo, regra esquecida) e como você descobriu?",
  "Por que um resultado oficial precisa da regra de desempate escrita ANTES da prova? O que acontece quando quem decide é a ordem da lista?",
  "Onde a IA ajudou você neste curso e como você conferiu o que ela respondeu? O que você não deixaria uma IA fazer sozinha?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>27</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e27 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, PERG: PERG, TR27: TR27, SUM_AQ: SUM_AQ, NOMES_AQ: NOMES_AQ, OF_AQ: OF_AQ, POD_AQ: POD_AQ, DES_AQ: DES_AQ, DES_ORD: DES_ORD, MED_AQ: MED_AQ, POS_AQ: POS_AQ, UF_AQ: UF_AQ, OURO_AQ: OURO_AQ,
  S1: S1, S2: S2, S3: S3, S4: S4, S5: S5, S6: S6, S7: S7, S8: S8, S10: S10 };

PALCO.modulos[27] = {
  etapas: [
    { id: "aquec1", ic: "🏟️", t: "Aquecimento · O Ensaio da Cerimônia", d: "12 pedidos numa arena só, feitos junto com o professor e com as teclas à vista: MÁXIMOSES, MÍNIMOSES, a nota oficial sem as pontas, MÉDIA.INTERNA, EMPILHARH, CLASSIFICARPOR com desempate, PEGAR, ESCOLHERCOLS e a posição dentro do grupo", min: 25, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "⚖️", t: "A mesa da apuração", d: "10 comandos: MÁXIMOSES e MÍNIMOSES, MÉDIA.INTERNA, a nota oficial de cada um, EMPILHARH, CLASSIFICARPOR com desempate, PEGAR, ESCOLHERCOLS, a posição dentro do grupo, proteger a estrutura da pasta e o Diário da IA", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · A apuração", d: "24 obstáculos em 8 estações: MÁXIMOSES e MÍNIMOSES, MÉDIA.INTERNA, nota oficial, EMPILHARH, desempate, PEGAR, ESCOLHERCOLS e posição no grupo", min: 40, abrir: usa(function (M, c) { M.pista(c, "e27_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "O que você leva do curso", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🏆", t: "Desafio: O PÓDIO DAS PROFISSÕES (Grande Final)", d: "7 dias + segredo · você é o apurador da Olimpíada das Profissões: trata a súmula, calcula a nota oficial, desempata pelo regulamento, conta medalhas por UF, liga o telão a um controle e protege. A cada cerimônia, o PALCO aplica 3 recursos e o pódio tem que se corrigir sozinho", min: 90, abrir: extra("e27_podio.js", "O PÓDIO <span>DAS PROFISSÕES</span>") }]
};
