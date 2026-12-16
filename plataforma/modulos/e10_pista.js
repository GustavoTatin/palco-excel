// PALCO EXCEL · Encontro 10 · PISTA NINJA DE DATAS E HORAS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. A primeira estação revisa Preencher › Série (E03).
function S(a, m, d) { return PALCO.serial(a, m, d); }
function T(h, m, s) { return (h * 3600 + (m || 0) * 60 + (s || 0)) / 86400; }
function hoje() { var d = new Date(); return S(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
function agora() { var d = new Date(); return hoje() + T(d.getHours(), d.getMinutes(), d.getSeconds()); }
function col(v) { return v.map(function (x) { return [x]; }); }
function nl(v, pre) { return v.map(function (x, i) { return [(pre || "Item ") + (i + 1)].concat(x); }); }
function dmy(x) { var d = new Date(Date.UTC(1899, 11, 30) + Math.round(x) * 86400000); return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()]; }
function sem(x) { return new Date(Date.UTC(1899, 11, 30) + x * 86400000).getUTCDay() + 1; }
function frac(x) { var f = x - Math.floor(x); return f < 1e-9 ? 0 : f; }
var GERAL = /^(general|geral)$/i;

var DTS4 = [S(2026, 1, 1), S(2026, 6, 15), S(2026, 12, 31), S(2000, 1, 1), S(1990, 5, 20), S(2030, 1, 1)];
var VIAG = [[S(2026, 7, 1), S(2026, 7, 15)], [S(2026, 12, 20), S(2027, 1, 5)], [S(2026, 2, 27), S(2026, 3, 2)], [S(2026, 10, 10), S(2026, 10, 11)], [S(2026, 1, 31), S(2026, 3, 1)], [S(2026, 4, 1), S(2026, 4, 30)]];
var HDEC = [T(8, 30), T(12, 15), T(17, 45), T(6), T(22, 30), T(1, 20)];
var FALTA = [3, 10, 30, 1, 100, 365];
var DT10 = [S(2026, 8, 7), S(1999, 12, 31), S(2026, 2, 14), S(2010, 6, 1), S(2026, 11, 15), S(2001, 9, 9)];
var HR11 = [[7, 30, 0], [19, 5, 30], [0, 45, 10], [12, 0, 59], [23, 10, 5], [5, 55, 55]];
var NASC = [S(2008, 3, 15), S(2007, 12, 1), S(2009, 7, 20), S(2006, 1, 30), S(2008, 10, 10), S(2005, 5, 5)];
var AMD = [[2026, 8, 7], [2026, 12, 25], [2027, 1, 1], [2026, 4, 21], [2026, 9, 7], [2026, 11, 2]];
var MES = [S(2026, 3, 17), S(2026, 7, 31), S(2026, 12, 8), S(2027, 2, 28), S(2026, 1, 5), S(2026, 10, 30)];
var ANO1 = [S(2026, 3, 17), S(2026, 7, 31), S(2024, 2, 29), S(2026, 12, 8), S(2026, 1, 5), S(2026, 10, 30)];
var VENC = [[S(2026, 3, 10), 30], [S(2026, 12, 20), 15], [S(2026, 1, 31), 28], [S(2026, 6, 1), 90], [S(2026, 11, 25), 10], [S(2026, 2, 15), 45]];
var OBRA = [[S(2026, 1, 5), S(2026, 3, 20)], [S(2026, 2, 1), S(2026, 2, 28)], [S(2026, 6, 10), S(2026, 12, 10)], [S(2025, 12, 15), S(2026, 1, 15)], [S(2026, 3, 1), S(2026, 3, 31)], [S(2026, 7, 1), S(2027, 6, 30)]];
var ONIB = [[T(8), T(2, 30)], [T(13, 15), T(1, 50)], [T(6, 40), T(0, 45)], [T(10), T(3, 15)], [T(15, 30), T(2)], [T(9, 10), T(4, 35)]];
var TURNO = [[T(22), T(6)], [T(19), T(3, 30)], [T(14), T(22)], [T(23), T(7)], [T(21, 30), T(5, 45)], [T(6), T(14)]];
var VOO = [[T(22, 30), T(3)], [T(23, 45), T(1, 30)], [T(20), T(5, 15)], [T(18), T(2)], [T(21, 10), T(4)], [T(13), T(2, 30)]];
var SONO = [[T(23), T(7)], [T(22, 15), T(6, 30)], [T(1), T(8)], [T(0, 30), T(7, 15)], [T(21, 45), T(5, 45)], [T(23, 30), T(6)]];
var LIG = [T(0, 5), T(0, 12, 30), T(1), T(0, 45), T(0, 2, 15), T(0, 30)];
var TRAB = [T(8), T(6, 30), T(9, 15), T(4, 45), T(10), T(7, 20)];
var SEMANA = [S(2026, 12, 6), S(2026, 12, 7), S(2026, 12, 13), S(2026, 12, 31), S(2027, 1, 3), S(2026, 12, 19)];
function serie(v) { return { f: false, v: function (i) { return v[i]; } }; }

var OBST = [
  // 1 · REVISÃO: SÉRIES
  { e: 0, fim: 12, t: "HORÁRIOS DAS AULAS: em C5:C12, de 07:00 a 10:30, de 30 em 30 minutos.", keys: ["07:00", "07:30", "selecione os dois", "alça até C12"],
    cab: ["B4:C4", ["AULA", "HORÁRIO"]], vals: [["B5:B12", col([1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return "Aula " + i; }))]], nf: [["C5:C12", "hh:mm"]], grade: "B5:C12", alvo: "C5:C12",
    conf: [Object.assign({ a: "C5:C12" }, serie([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return T(7) + i * T(0, 30); })))], semLO: true },
  { e: 0, fim: 10, t: "DIA 10 DE CADA MÊS: em C5:C10, de 10/01/2026 até 10/06/2026 (Preencher › Série › Data › Mês).", keys: ["10/01/2026", "Preencher", "Série", "Mês"],
    cab: ["B4:C4", ["PARCELA", "VENCIMENTO"]], vals: [["B5:B10", col([1, 2, 3, 4, 5, 6])]], nf: [["C5:C10", "dd/mm/yyyy"]], grade: "B5:C10", alvo: "C5:C10",
    conf: [Object.assign({ a: "C5:C10" }, serie([1, 2, 3, 4, 5, 6].map(function (m) { return S(2026, m, 10); })))], semLO: true },
  { e: 0, fim: 16, t: "CONTAGEM REGRESSIVA: em C5 digite 100 e faça a Série em coluna com incremento −10 e limite 0.", keys: ["?"],
    cab: ["B4:C4", ["PASSO", "CONTAGEM"]], grade: "B5:C15", alvo: "C5:C15",
    conf: [Object.assign({ a: "C5:C15" }, serie([100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0])), { a: "C16", f: false, v: "" }], semLO: true },
  // 2 · DATA E HORA SÃO NÚMEROS
  { e: 1, fim: 10, t: "NÚMERO DE SÉRIE: C5:C10 = a DATA de B no formato Geral (=B5 e Ctrl+Shift+~).", keys: ["=", "B5", "Ctrl+Shift+~"],
    cab: ["B4:C4", ["DATA", "Nº DE SÉRIE"]], vals: [["B5:B10", col(DTS4)]], nf: [["B5:B10", "dd/mm/yyyy"]], grade: "B5:C10", viva: [["C5:C10", "B5", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { return DTS4[i]; }, nf: GERAL }] },
  { e: 1, fim: 10, t: "DIAS DE VIAGEM: D5:D10 = VOLTA − SAÍDA.", keys: ["=", "C5", "-", "B5"],
    cab: ["B4:D4", ["SAÍDA", "VOLTA", "DIAS"]], vals: [["B5:C10", VIAG]], nf: [["B5:C10", "dd/mm/yyyy"], ["D5:D10", "0"]], grade: "B5:D10", viva: [["D5:D10", "C5-B5", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return VIAG[i][1] - VIAG[i][0]; } }] },
  { e: 1, fim: 10, t: "HORA DECIMAL: C5:C10 = HORA × 24 (08:30 vira 8,5).", keys: ["?"],
    cab: ["B4:C4", ["HORA", "DECIMAL"]], vals: [["B5:B10", col(HDEC)]], nf: [["B5:B10", "hh:mm"], ["C5:C10", "0.00"]], grade: "B5:C10", viva: [["C5:C10", "B5*24", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { return HDEC[i] * 24; } }] },
  // 3 · HOJE E AGORA
  { e: 2, fim: 6, t: "AGORA: C5 = HOJE() e C6 = AGORA() (as duas mudam sozinhas).", keys: ["=HOJE()", "·", "=AGORA()"], semLO: true,
    cab: ["B4:C4", ["FUNÇÃO", "RESULTADO"]], vals: [["B5:B6", [["HOJE()"], ["AGORA()"]]]], nf: [["C5", "dd/mm/yyyy"], ["C6", "dd/mm/yyyy hh:mm"]], alvo: "C5:C6",
    conf: [{ a: "C5", fn: "TODAY", ok: function (r) { return r.values[0][0] === hoje(); } }, { a: "C6", fn: "NOW", ok: function (r) { return Math.abs(r.values[0][0] - agora()) < 0.01; } }] },
  { e: 2, fim: 10, t: "QUANTO FALTA: C5:C10 = EVENTO − HOJE() (dias que faltam para cada evento).", keys: ["=", "B5", "-", "HOJE()"], semLO: true,
    cab: ["B4:C4", ["EVENTO", "FALTAM"]], nf: [["B5:B10", "dd/mm/yyyy"], ["C5:C10", "0"]], grade: "B5:C10",
    monta: function (H) { H.r("B5:B10").values = col(FALTA.map(function (x) { return hoje() + x; })); },
    conf: [{ a: "C5:C10", v: function (i) { return FALTA[i]; }, fn: "TODAY" }] },
  { e: 2, fim: 6, t: "CARIMBO: C5 = data de hoje FIXA (Ctrl+;) e C6 = hora de agora FIXA (Ctrl+Shift+:). Não é fórmula!", keys: ["?"], semLO: true,
    cab: ["B4:C4", ["CARIMBO", "VALOR"]], vals: [["B5:B6", [["data"], ["hora"]]]], alvo: "C5:C6",
    conf: [{ a: "C5", f: "valor", ok: function (r) { return r.values[0][0] === hoje(); } }, { a: "C6", f: "valor", ok: function (r) { var v = r.values[0][0]; return typeof v === "number" && v < 1 && Math.abs(v - frac(agora())) < 0.011; } }] },
  // 4 · DESMONTAR
  { e: 3, fim: 10, t: "C5:E10 = DIA, MÊS e ANO de cada data.", keys: ["=DIA(", "B5", ")", "·", "=MÊS(", "·", "=ANO("],
    cab: ["B4:E4", ["DATA", "DIA", "MÊS", "ANO"]], vals: [["B5:B10", col(DT10)]], nf: [["B5:B10", "dd/mm/yyyy"]], grade: "B5:E10", viva: [["C5:C10", "DAY(B5)", "n"], ["D5:D10", "MONTH(B5)", "n"], ["E5:E10", "YEAR(B5)", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { return dmy(DT10[i])[0]; }, fn: "DAY" }, { a: "D5:D10", v: function (i) { return dmy(DT10[i])[1]; }, fn: "MONTH" }, { a: "E5:E10", v: function (i) { return dmy(DT10[i])[2]; }, fn: "YEAR" }] },
  { e: 3, fim: 10, t: "C5:E10 = HORA, MINUTO e SEGUNDO de cada horário.", keys: ["=HORA(", "B5", ")", "·", "=MINUTO(", "·", "=SEGUNDO("],
    cab: ["B4:E4", ["HORÁRIO", "HORA", "MINUTO", "SEGUNDO"]], vals: [["B5:B10", col(HR11.map(function (h) { return T(h[0], h[1], h[2]); }))]], nf: [["B5:B10", "hh:mm:ss"]], grade: "B5:E10",
    viva: [["C5:C10", "HOUR(B5)", "n"], ["D5:D10", "MINUTE(B5)", "n"], ["E5:E10", "SECOND(B5)", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { return HR11[i][0]; }, fn: "HOUR" }, { a: "D5:D10", v: function (i) { return HR11[i][1]; }, fn: "MINUTE" }, { a: "E5:E10", v: function (i) { return HR11[i][2]; }, fn: "SECOND" }] },
  { e: 3, fim: 10, t: "ANIVERSÁRIOS: C5:C10 = MÊS do nascimento e D5:D10 = ANO do nascimento.", keys: ["?"],
    cab: ["B4:D4", ["NASCIMENTO", "MÊS", "ANO"]], vals: [["B5:B10", col(NASC)]], nf: [["B5:B10", "dd/mm/yyyy"]], grade: "B5:D10", viva: [["C5:C10", "MONTH(B5)", "n"], ["D5:D10", "YEAR(B5)", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { return dmy(NASC[i])[1]; }, fn: "MONTH" }, { a: "D5:D10", v: function (i) { return dmy(NASC[i])[2]; }, fn: "YEAR" }] },
  // 5 · MONTAR
  { e: 4, fim: 10, t: "E5:E10 = DATA(ANO; MÊS; DIA) com as colunas B, C e D.", keys: ["=DATA(", "B5", ";", "C5", ";", "D5", ")"],
    cab: ["B4:E4", ["ANO", "MÊS", "DIA", "DATA"]], vals: [["B5:D10", AMD]], nf: [["E5:E10", "dd/mm/yyyy"]], grade: "B5:E10", viva: [["E5:E10", "DATE(B5,C5,D5)", "n"]],
    conf: [{ a: "E5:E10", v: function (i) { return S(AMD[i][0], AMD[i][1], AMD[i][2]); }, fn: "DATE" }] },
  { e: 4, fim: 10, t: "PRIMEIRO DO MÊS: C5:C10 = DATA(ANO(B5); MÊS(B5); 1).", keys: ["=DATA(", "ANO(B5)", ";", "MÊS(B5)", ";1)"],
    cab: ["B4:C4", ["DATA", "DIA 1 DO MÊS"]], vals: [["B5:B10", col(MES)]], nf: [["B5:C10", "dd/mm/yyyy"]], grade: "B5:C10", viva: [["C5:C10", "DATE(YEAR(B5),MONTH(B5),1)", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { var d = dmy(MES[i]); return S(d[2], d[1], 1); }, fn: "DATE" }] },
  { e: 4, fim: 10, t: "UM ANO DEPOIS: C5:C10 = a mesma data no ano seguinte (repare no 29 de fevereiro).", keys: ["?"],
    cab: ["B4:C4", ["DATA", "+1 ANO"]], vals: [["B5:B10", col(ANO1)]], nf: [["B5:C10", "dd/mm/yyyy"]], grade: "B5:C10", viva: [["C5:C10", "DATE(YEAR(B5)+1,MONTH(B5),DAY(B5))", "n"]],
    conf: [{ a: "C5:C10", v: function (i) { var d = dmy(ANO1[i]); return S(d[2] + 1, d[1], d[0]); }, fn: "DATE" }] },
  // 6 · SOMAR E CONTAR
  { e: 5, fim: 10, t: "VENCIMENTO: D5:D10 = COMPRA + PRAZO (dias).", keys: ["=", "B5", "+", "C5"],
    cab: ["B4:D4", ["COMPRA", "PRAZO", "VENCE EM"]], vals: [["B5:C10", VENC]], nf: [["B5:B10", "dd/mm/yyyy"], ["D5:D10", "dd/mm/yyyy"]], grade: "B5:D10", viva: [["D5:D10", "B5+C5", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return VENC[i][0] + VENC[i][1]; } }] },
  { e: 5, fim: 10, t: "DURAÇÃO DA OBRA: D5:D10 = DIAS(FIM; INÍCIO).", keys: ["=DIAS(", "C5", ";", "B5", ")"],
    cab: ["B4:D4", ["INÍCIO", "FIM", "DIAS"]], vals: [["B5:C10", OBRA]], nf: [["B5:C10", "dd/mm/yyyy"]], grade: "B5:D10", viva: [["D5:D10", "DAYS(C5,B5)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return OBRA[i][1] - OBRA[i][0]; }, fn: "DAYS" }] },
  { e: 5, fim: 10, t: "CHEGADA DO ÔNIBUS: D5:D10 = SAÍDA + DURAÇÃO.", keys: ["?"],
    cab: ["B4:D4", ["SAÍDA", "DURAÇÃO", "CHEGADA"]], vals: [["B5:C10", ONIB]], nf: [["B5:D10", "hh:mm"]], grade: "B5:D10", viva: [["D5:D10", "B5+C5", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return ONIB[i][0] + ONIB[i][1]; } }] },
  // 7 · A VIRADA DA MEIA-NOITE
  { e: 6, fim: 10, t: "TURNO DA NOITE: D5:D10 = duração do turno, inclusive os que viram a meia-noite (MOD(SAÍDA − ENTRADA; 1)).", keys: ["=MOD(", "C5", "-", "B5", ";1)"],
    cab: ["B4:D4", ["ENTRADA", "SAÍDA", "TURNO"]], vals: [["B5:C10", TURNO]], nf: [["B5:C10", "hh:mm"], ["D5:D10", "[h]:mm"]], grade: "B5:D10", viva: [["D5:D10", "MOD(C5-B5,1)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return frac(TURNO[i][1] - TURNO[i][0] + 1); } }] },
  { e: 6, fim: 10, t: "VOO NOTURNO: D5:D10 = horário de chegada = MOD(SAÍDA + DURAÇÃO; 1).", keys: ["=MOD(", "B5", "+", "C5", ";1)"],
    cab: ["B4:D4", ["SAÍDA", "DURAÇÃO", "CHEGADA"]], vals: [["B5:C10", VOO]], nf: [["B5:D10", "hh:mm"]], grade: "B5:D10", viva: [["D5:D10", "MOD(B5+C5,1)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return frac(VOO[i][0] + VOO[i][1]); } }] },
  { e: 6, fim: 10, t: "NOITE DE SONO: D5:D10 = horas dormidas entre DEITOU e ACORDOU.", keys: ["?"],
    cab: ["B4:D4", ["DEITOU", "ACORDOU", "DORMIU"]], vals: [["B5:C10", SONO]], nf: [["B5:C10", "hh:mm"], ["D5:D10", "[h]:mm"]], grade: "B5:D10", viva: [["D5:D10", "MOD(C5-B5,1)", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return frac(SONO[i][1] - SONO[i][0] + 1); } }] },
  // 8 · MINUTOS, DINHEIRO E DIA DA SEMANA
  { e: 7, fim: 10, t: "LIGAÇÕES: D5:D10 = minutos de cada ligação (DURAÇÃO × 1440).", keys: ["=", "C5", "*1440"],
    cab: ["B4:D4", ["CLIENTE", "DURAÇÃO", "MINUTOS"]], vals: [["B5:C10", nl(col(LIG), "Cliente ")]], nf: [["C5:C10", "hh:mm:ss"]], grade: "B5:D10", viva: [["D5:D10", "C5*1440", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return LIG[i] * 1440; } }] },
  { e: 7, fim: 10, t: "PAGAMENTO: D5:D10 = horas trabalhadas × 24 × VALOR da hora (G4, travado).", keys: ["=", "C5", "*24*", "G4", "F4"],
    cab: ["B4:D4", ["FUNCIONÁRIO", "HORAS", "R$"]], vals: [["B5:C10", nl(col(TRAB), "Func. ")], ["F4:G4", [["VALOR/H", 22.5]]]], nf: [["C5:C10", "[h]:mm"]], grade: "B5:D10", viva: [["D5:D10", "C5*24*$G$4", "n"]],
    conf: [{ a: "D5:D10", v: function (i) { return TRAB[i] * 24 * 22.5; }, ref: "$G$4" }] },
  { e: 7, fim: 10, t: "ESCALA DA SEMANA: C5:C10 = DIA.DA.SEMANA da data (1 = domingo); D5:D10 = SE for domingo, \"FOLGA\"; senão, \"TRABALHO\".", keys: ["?"],
    cab: ["B4:D4", ["DATA", "Nº", "ESCALA"]], vals: [["B5:B10", col(SEMANA)]], nf: [["B5:B10", "dd/mm/yyyy"]], grade: "B5:D10", viva: [["C5:C10", "WEEKDAY(B5)", "n"], ["D5:D10", "IF(C5=1,\"FOLGA\",\"TRABALHO\")", "t"]],
    conf: [{ a: "C5:C10", v: function (i) { return sem(SEMANA[i]); }, fn: "WEEKDAY" }, { a: "D5:D10", v: function (i) { return sem(SEMANA[i]) === 1 ? "FOLGA" : "TRABALHO"; }, fn: "IF" }] }
];
if (PALCO.teste) PALCO.teste.pista10 = { OBST: OBST };

return {
  cod: 10, obst: OBST,
  estacoes: ["REVISÃO: SÉRIES", "DATA E HORA SÃO NÚMEROS", "HOJE E AGORA", "DESMONTAR A DATA E A HORA", "MONTAR COM DATA", "SOMAR E CONTAR DIAS", "A VIRADA DA MEIA-NOITE", "MINUTOS, DINHEIRO E SEMANA"],
  emo: ["🔁", "🔢", "📍", "🧩", "🧱", "➕", "🌙", "💰"],
  regra: "Só vale FÓRMULA (com a função certa) nas estações de conta; nas séries e no carimbo vale o valor certo. Valor digitado no lugar de fórmula não passa.",
  aviso: { ic: "🌍", t: "Desafio A VOLTA AO MUNDO EM 80 DIAS", d: "Agora é com você: leve o Viajante de Londres a Londres antes das 20h45 do 80º dia. A fita da viagem é uma corrente de carimbos (DATA com o ano-espelho, dias + horas/24, MOD na meia-noite, × 1440 e × 24, domingo com DIA.DA.SEMANA), e o Detetive ataca à frente do navio: a fita tem que se ajustar sozinha.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio A Volta ao Mundo em 80 Dias (🔊 som ligado: apito, trovão e o Big Ben do Clube)." }
};
