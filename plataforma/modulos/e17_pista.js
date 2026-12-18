// PALCO EXCEL · Encontro 17 · PISTA NINJA DE PRAZOS E CALENDÁRIOS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// As luzes vivas comparam com a data certa (calculada aqui com a mesma regra do Excel); a conferência exige a função da estação.
// Datas são números de série: 01/03/2027 = 46447. As respostas de data já vêm formatadas como dd/mm/aaaa.
var u = PALCO.motor.u;
var EPO = Date.UTC(1899, 11, 30);
function d(dd, mm, aa) { return Math.round((Date.UTC(aa, mm - 1, dd) - EPO) / 864e5); }
function dmy(x) { var t = new Date(EPO + Math.round(x) * 864e5); return [t.getUTCDate(), t.getUTCMonth() + 1, t.getUTCFullYear()]; }
function dow(x) { return new Date(EPO + Math.round(x) * 864e5).getUTCDay(); }
var CODIGOS = { 1: [6, 0], 2: [0, 1], 3: [1, 2], 4: [2, 3], 5: [3, 4], 6: [4, 5], 7: [5, 6], 11: [0], 12: [1], 13: [2], 14: [3], 15: [4], 16: [5], 17: [6] };
function mascara(w) { if (w == null) w = 1; var m = [0, 0, 0, 0, 0, 0, 0]; if (typeof w === "string") { for (var i = 0; i < 7; i++) if (w.charAt(i) === "1") m[(i + 1) % 7] = 1; } else CODIGOS[w].forEach(function (k) { m[k] = 1; }); return m; }
function util(x, m, fer) { return !m[dow(x)] && (!fer || fer.indexOf(x) < 0); }
function diaTrab(s, n, fer, w) { var m = mascara(w), x = s, p = n > 0 ? 1 : -1, k = Math.abs(n); while (k > 0) { x += p; if (util(x, m, fer)) k--; } return x; }
function diasUteis(a, b, fer, w) { var m = mascara(w), p = a <= b ? 1 : -1, c = 0; for (var x = a; p > 0 ? x <= b : x >= b; x += p) if (util(x, m, fer)) c++; return p * c; }
function fimMes(x, k) { var t = dmy(x); return d(1, t[1] + k + 1, t[2]) - 1; }
function dataM(x, k) { var t = dmy(x), ult = dmy(d(1, t[1] + k + 1, t[2]) - 1)[0]; return d(Math.min(t[0], ult), t[1] + k, t[2]); }
function dataDif(a, b, un) { var A = dmy(a), B = dmy(b), mo = (B[2] - A[2]) * 12 + (B[1] - A[1]) - (B[0] < A[0] ? 1 : 0); return un === "M" ? mo : un === "Y" ? Math.floor(mo / 12) : un === "YM" ? mo % 12 : b - a; }
function semIso(x) { var t = new Date(EPO + Math.round(x) * 864e5), w = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - w + 3); var a = t.getUTCFullYear(), j4 = Date.UTC(a, 0, 4), w4 = (new Date(j4).getUTCDay() + 6) % 7; return 1 + Math.round(((t - j4) / 864e5 + w4 - 3) / 7); }
var DT = "dd/mm/yyyy";
function viva(a, v) { return [a, String(v), "n"]; }

// o projeto da oficina: TAREFA, INÍCIO, DIAS ÚTEIS em B4:D9; feriados em I5:I7
var TB = [["Projeto", d(1, 3, 2027), 4], ["Compras", d(8, 3, 2027), 6], ["Montagem", d(22, 3, 2027), 5], ["Testes", d(19, 4, 2027), 3], ["Entrega", d(26, 4, 2027), 2]];
var FER = [d(26, 3, 2027), d(21, 4, 2027), d(1, 5, 2027)];
var ABR = [d(1, 4, 2027), d(30, 4, 2027)], ADM = [d(10, 8, 2018), d(30, 6, 2027)];
var BASE = { cab: ["B4:D4", ["TAREFA", "INÍCIO", "DIAS ÚTEIS"]], vals: [["B5:D9", TB], ["I4", [["FERIADOS"]]], ["I5:I7", FER.map(function (x) { return [x]; })]], nf: [["C5:C9", DT], ["I5:I7", DT]] };
function ob(o, extra) {
  var b = { cab: BASE.cab, vals: BASE.vals.concat(extra && extra.vals || []), nf: BASE.nf.concat(extra && extra.nf || []) };
  if (o.data) b.nf = b.nf.concat([[o.alvo, DT]]);
  if (o.rotulo) b.vals = b.vals.concat([o.alvo.indexOf(":") > 0 ? ["G4", [[o.rotulo]]] : ["F" + o.alvo.replace(/^[A-Z]+(\d+).*$/, "$1"), [[o.rotulo]]]]);
  return Object.assign(b, o);
}
var EABR = { vals: [["K4:L4", [["DE", "ATÉ"]]], ["K5:L5", [ABR]]], nf: [["K5:L5", DT]] };
var EADM = { vals: [["K4:L4", [["ADMISSÃO", "CONSULTA"]]], ["K5:L5", [ADM]]], nf: [["K5:L5", DT]] };
var RFER = /I\$?5:\$?I\$?7/;
function um(e, t, keys, a, v, fn, x) { return Object.assign({ e: e, fim: 10, t: t, keys: keys, alvo: a, viva: [viva(a, v)], conf: [Object.assign({ a: a, v: v, fn: fn }, x || {})] }, {}); }

var OBST = [
  // 1 · DIATRABALHO
  ob(Object.assign(um(0, "FIM DO PROJETO: G5 = DIATRABALHO do início (C5) com os DIAS ÚTEIS de D5.", ["=DIATRABALHO(", "C5", ";D5)"], "G5", diaTrab(TB[0][1], TB[0][2]), "WORKDAY"), { data: true, rotulo: "FIM DO PROJETO" })),
  ob(Object.assign(um(0, "FIM DA MONTAGEM: G5 = término da Montagem (linha 7) em dias úteis.", ["=DIATRABALHO(", "C7;", "D7)"], "G5", diaTrab(TB[2][1], TB[2][2]), "WORKDAY"), { data: true, rotulo: "FIM DA MONTAGEM" })),
  ob(Object.assign(um(0, "VINTE DIAS: G5 = a data 20 dias úteis depois do início das Compras.", ["?"], "G5", diaTrab(TB[1][1], 20), "WORKDAY"), { data: true, rotulo: "20 DIAS ÚTEIS" })),
  // 2 · FERIADOS
  ob(Object.assign(um(1, "MONTAGEM COM FERIADOS: G5 = DIATRABALHO(C7;D7;I5:I7). A Sexta-feira Santa empurra o fim.", ["=DIATRABALHO(", "C7;D7", ";I5:I7)"], "G5", diaTrab(TB[2][1], TB[2][2], FER), "WORKDAY", { re: RFER }), { data: true, rotulo: "MONTAGEM" })),
  ob(Object.assign(um(1, "TESTES COM FERIADOS: G5 = término dos Testes descontando os feriados de I5:I7.", ["=DIATRABALHO(", "C8;D8", ";…)"], "G5", diaTrab(TB[3][1], TB[3][2], FER), "WORKDAY", { re: RFER }), { data: true, rotulo: "TESTES" })),
  ob({ e: 1, fim: 10, t: "TODOS OS TÉRMINOS: G5:G9 = o término de cada tarefa com os feriados, numa fórmula só copiada para baixo (trave a lista de feriados).", keys: ["?"],
    alvo: "G5:G9", data: true, rotulo: "TÉRMINO", viva: [["G5:G9", "WORKDAY(C5,D5,$I$5:$I$7)", "n"]],
    conf: [{ a: "G5:G9", v: function (i) { return diaTrab(TB[i][1], TB[i][2], FER); }, fn: "WORKDAY", re: /\$I\$5:\$I\$7/ }] }),
  // 3 · PARA TRÁS
  ob(Object.assign(um(2, "ANTES DA MONTAGEM: G5 = a data 5 dias úteis ANTES do início da Montagem (dias negativos).", ["=DIATRABALHO(", "C7", ";-5)"], "G5", diaTrab(TB[2][1], -5), "WORKDAY"), { data: true, rotulo: "5 DIAS ANTES" })),
  ob(Object.assign(um(2, "CONVITE DA ENTREGA: G5 = 3 dias úteis antes do início da Entrega, com os feriados de I5:I7.", ["=DIATRABALHO(", "C9;-3", ";…)"], "G5", diaTrab(TB[4][1], -3, FER), "WORKDAY", { re: RFER }), { data: true, rotulo: "CONVITE" })),
  ob(Object.assign(um(2, "PEDIDO DE MATERIAL: o fornecedor precisa de 18 dias úteis. G5 = o último dia para pedir, contando para trás do início dos Testes, com os feriados.", ["?"], "G5", diaTrab(TB[3][1], -18, FER), "WORKDAY", { re: RFER }), { data: true, rotulo: "PEDIR ATÉ" })),
  // 4 · DIATRABALHOTOTAL
  ob(Object.assign(um(3, "DIAS ÚTEIS DO PROJETO: G5 = DIATRABALHOTOTAL do início do Projeto (C5) ao início da Entrega (C9).", ["=DIATRABALHOTOTAL(", "C5", ";C9)"], "G5", diasUteis(TB[0][1], TB[4][1]), "NETWORKDAYS"), { rotulo: "DIAS ÚTEIS" })),
  ob(Object.assign(um(3, "AGORA COM FERIADOS: G5 = os mesmos dias úteis de C5 a C9, descontando I5:I7.", ["=DIATRABALHOTOTAL(", "C5;C9", ";…)"], "G5", diasUteis(TB[0][1], TB[4][1], FER), "NETWORKDAYS", { re: RFER }), { rotulo: "COM FERIADOS" })),
  ob(Object.assign(um(3, "ABRIL: G5 = quantos dias úteis há em abril de 2027 (de K5 até L5), com os feriados.", ["?"], "G5", diasUteis(ABR[0], ABR[1], FER), "NETWORKDAYS", { re: RFER }), { rotulo: "ÚTEIS EM ABRIL" }), EABR),
  // 5 · .INTL COM CÓDIGO
  ob(Object.assign(um(4, "SÁBADO VALE: G5 = término da Montagem para quem folga só no domingo: DIATRABALHO.INTL(C7;D7;11).", ["=DIATRABALHO.INTL(", "C7;D7", ";11)"], "G5", diaTrab(TB[2][1], TB[2][2], null, 11), "WORKDAY.INTL", { re: /,11[,)]/ }), { data: true, rotulo: "COM SÁBADO" })),
  ob(Object.assign(um(4, "COMPRAS COM SÁBADO: G5 = término das Compras, folga só no domingo (11) e com os feriados de I5:I7.", ["=DIATRABALHO.INTL(", "C6;D6;11", ";…)"], "G5", diaTrab(TB[1][1], TB[1][2], FER, 11), "WORKDAY.INTL", { re: /,11,/ }), { data: true, rotulo: "COMPRAS" })),
  ob(Object.assign(um(4, "QUEM FOLGA SÁBADO: G5 = quantos dias de trabalho há de C5 a C9 para uma equipe que folga só no SÁBADO (código 17).", ["?"], "G5", diasUteis(TB[0][1], TB[4][1], null, 17), "NETWORKDAYS.INTL", { re: /,17[,)]/ }), { rotulo: "SÓ SÁBADO DE FOLGA" })),
  // 6 · .INTL COM TEXTO
  ob(Object.assign(um(5, "FOLGA NA SEGUNDA: G5 = dias de trabalho de C5 a C9 com folga segunda e domingo: DIATRABALHOTOTAL.INTL(C5;C9;\"1000001\").", ["=DIATRABALHOTOTAL.INTL(", "C5;C9", ";\"1000001\")"], "G5", diasUteis(TB[0][1], TB[4][1], null, "1000001"), "NETWORKDAYS.INTL", { re: /"1000001"/ }), { rotulo: "SEG E DOM DE FOLGA" })),
  ob(Object.assign(um(5, "FOLGA NA QUARTA: G5 = término da Montagem para quem folga quarta e domingo (o texto começa na segunda).", ["=DIATRABALHO.INTL(", "C7;D7", ";\"0010001\")"], "G5", diaTrab(TB[2][1], TB[2][2], null, "0010001"), "WORKDAY.INTL", { re: /"0010001"/ }), { data: true, rotulo: "QUA E DOM DE FOLGA" })),
  ob(Object.assign(um(5, "MEIO PERÍODO: o técnico só trabalha segunda, quarta e sexta. G5 = os dias de trabalho dele em abril (K5 a L5), com os feriados.", ["?"], "G5", diasUteis(ABR[0], ABR[1], FER, "0101011"), "NETWORKDAYS.INTL", { re: /"0101011"/ }), { rotulo: "DIAS DO TÉCNICO" }), EABR),
  // 7 · FIMMÊS E DATAM
  ob(Object.assign(um(6, "FIM DO MÊS: G5 = FIMMÊS(C7;0), o último dia do mês em que a Montagem começa.", ["=FIMMÊS(", "C7", ";0)"], "G5", fimMes(TB[2][1], 0), "EOMONTH"), { data: true, rotulo: "ÚLTIMO DIA" })),
  ob(Object.assign(um(6, "TRÊS MESES: G5 = a data 3 meses depois do início das Compras (DATAM).", ["=DATAM(", "C6", ";…)"], "G5", dataM(TB[1][1], 3), "EDATE"), { data: true, rotulo: "3 MESES DEPOIS" })),
  ob(Object.assign(um(6, "VENCIMENTO: G5 = o último dia do mês SEGUINTE ao início dos Testes.", ["?"], "G5", fimMes(TB[3][1], 1), "EOMONTH"), { data: true, rotulo: "VENCIMENTO" })),
  // 8 · DATADIF E SEMANA
  ob(Object.assign(um(7, "ANOS DE CASA: G5 = DATADIF(K5;L5;\"Y\"), os anos completos entre a admissão e a consulta.", ["=DATADIF(", "K5;L5", ";\"Y\")"], "G5", dataDif(ADM[0], ADM[1], "Y"), "DATEDIF", { re: /"Y"\)/ }), { rotulo: "ANOS" }), EADM),
  ob(Object.assign(um(7, "MESES ALÉM: G5 = os meses que sobram além dos anos completos (unidade \"YM\").", ["=DATADIF(", "K5;L5", ";…)"], "G5", dataDif(ADM[0], ADM[1], "YM"), "DATEDIF", { re: /"YM"\)/ }), { rotulo: "MESES ALÉM" }), EADM),
  ob(Object.assign(um(7, "SEMANA DA FÁBRICA: G5 = a semana ISO (segunda a domingo) em que a Montagem começa.", ["?"], "G5", semIso(TB[2][1]), "ISOWEEKNUM"), { rotulo: "SEMANA ISO" }))
];
if (PALCO.teste) PALCO.teste.pista17 = { OBST: OBST, TB: TB, FER: FER };

return {
  cod: 17, obst: OBST,
  estacoes: ["DIATRABALHO", "FERIADOS", "PARA TRÁS", "DIATRABALHOTOTAL", ".INTL COM CÓDIGO", ".INTL COM TEXTO", "FIMMÊS E DATAM", "DATADIF E SEMANA"],
  emo: ["📅", "🎉", "⏪", "🧮", "🗓️", "🔢", "📆", "⏳"],
  regra: "Cada obstáculo pede a função da estação. As luzes acendem verde quando a sua fórmula dá a data (ou a contagem) certa. Data digitada não vale: o PALCO exige a fórmula.",
  aviso: { ic: "🏗️", t: "Desafio: A OBRA NO CALENDÁRIO", d: "Na Construtora Prumo, a engenheira Dandara entrega a obra da creche do bairro. Você monta o cronograma com dias úteis, feriados e folgas, e o PALCO desenha as barras do canteiro com as datas das suas fórmulas, semana após semana.",
    msg: "Próxima parada: o desafio A Obra no Calendário (🎧 use fone). Depois, a Reflexão." }
};
