// PALCO EXCEL · Encontro 10 · Datas e horas (motor comum: motor.js)
// Etapas: Série Relâmpago 1 · O tempo é número (10 mágicas) · Série Relâmpago 2 · Pista Ninja · Reflexão · Desafio A Volta ao Mundo (e10_volta.js)
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function fx(v, fns, re) { return function (c) { var u = U(); return u.eF(c.f) && u.igual(c.v, v) && [].concat(fns || []).every(function (n) { return u.temFn(c.f, n); }) && (!re || re.test(u.norm(c.f))); }; }
function S(a, m, d) { return PALCO.serial(a, m, d); }
function T(h, m, s) { return (h * 3600 + (m || 0) * 60 + (s || 0)) / 86400; }
function hoje() { var d = new Date(); return S(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
function agora() { var d = new Date(); return hoje() + T(d.getHours(), d.getMinutes(), d.getSeconds()); }
function serieOk(esp) { return function (c) { var v = c.v.map(function (l) { return l[0]; }); return esp.every(function (e, i) { return e === "" ? v[i] === "" : typeof v[i] === "number" && Math.abs(v[i] - e) < 1e-6; }); }; }

// ======================================================================= AQUECIMENTO · SÉRIE RELÂMPAGO (E09 + Preencher › Série)
var AQ = {
  cod: 10, aba: "AQUECIMENTO E10", titulo: "SÉRIE <span>RELÂMPAGO</span>", ic: "📅",
  regra1: "Pedidos de fórmula na coluna D (dados em G2:H10 e o LIMITE em J3). Os pedidos de Série vão nas colunas L, N e P, indicadas na coluna D.",
  dica: "Preencher › Série fica em Página Inicial › Edição › Preencher. Para horas e datas, digite os dois primeiros e arraste a alça, ou use a Série com a unidade certa e o Valor limite.",
  apoio: "Dados em G2:H10 e LIMITE em J3.",
  monta: async function (ws) {
    ws.getRange("G2:H10").values = [["REGIÃO", "VALOR"], ["Norte", 120], ["Sul", 45], ["Norte", 50], ["Leste", 130], ["Sul", 110], ["Norte", 300], ["Leste", 40], ["Sul", 280]];
    ws.getRange("J2:J3").values = [["LIMITE"], [200]];
    [ws.getRange("G2:H2"), ws.getRange("J2")].forEach(function (g) { g.format.fill.color = "#001838"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; });
    ws.getRange("G3:H10").format.fill.color = "#E8EEF6"; ws.getRange("J3").format.fill.color = "#E8EEF6";
    ws.getRange("L2").values = [["HORAS"]]; ws.getRange("N2").values = [["ANOS"]]; ws.getRange("P2").values = [["LIMITE"]];
    ws.getRange("L2:P2").format.font.bold = true; ws.getRange("L3:L12").numberFormat = Array(10).fill(["hh:mm"]); ws.getRange("N3:N9").numberFormat = Array(7).fill(["dd/mm/yyyy"]);
    ws.getRange("L:P").format.columnWidth = 74;
  },
  pedidos: [[
    { p: "Quantas vendas do Norte (CONT.SE em G3:G10)", k: ["=CONT.SE(", "G3:G10", ";\"Norte\")"], ok: fx(3, "COUNTIF") },
    { p: "Soma das vendas do Sul (SOMASE)", k: ["=SOMASE(", "G3:G10", ";\"Sul\";", "H3:H10", ")"], ok: fx(435, "SUMIF") },
    { p: "Média das vendas do Leste (MÉDIASE)", k: ["=MÉDIASE(", "G3:G10", ";\"Leste\";", "H3:H10", ")"], ok: fx(85, "AVERAGEIF") },
    { p: "Quantos valores acima de 100", k: ["=CONT.SE(", "H3:H10", ";\">100\")"], ok: fx(5, "COUNTIF") },
    { p: "Quantos valores acima do LIMITE de J3", k: ["=CONT.SE(", "H3:H10", ";\">\"&", "J3", ")"], ok: fx(2, "COUNTIF", /&/) },
    { p: "Soma dos valores a partir do LIMITE (maior ou igual)", k: ["=SOMASE(", "H3:H10", ";\">=\"&", "J3", ")"], ok: fx(580, "SUMIF", /&/) },
    { p: "Quantas regiões começam com N", k: ["=CONT.SE(", "G3:G10", ";\"N*\")"], ok: fx(3, "COUNTIF", /\*/) },
    { p: "SÉRIE em L3:L11: de 08:00 a 12:00, de 30 em 30 minutos", a: "L3:L11", k: ["08:00", "08:30", "selecione os dois", "arraste a alça"], ok: serieOk([8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12].map(function (h) { return h / 24; })) },
    { p: "SÉRIE em N3:N8: 01/01/2026 e os 5 aniversários seguintes (Série › Data › Ano)", a: "N3:N8", k: ["01/01/2026", "Preencher", "Série", "Data", "Ano"], ok: serieOk([0, 1, 2, 3, 4, 5].map(function (i) { return S(2026 + i, 1, 1); })) },
    { p: "SÉRIE em P3: 5, de 5 em 5, com LIMITE 40 (para sozinha em P10)", a: "P3:P11", k: ["5", "Preencher", "Série", "Colunas", "Incremento 5", "Limite 40"], ok: serieOk([5, 10, 15, 20, 25, 30, 35, 40, ""]) },
    { p: "Quantas regiões terminam em e", k: ["=CONT.SE(", "G3:G10", ";\"*e\")"], ok: fx(5, "COUNTIF", /\*/) },
    { p: "Média dos valores acima do LIMITE (MÉDIASE)", k: ["=MÉDIASE(", "H3:H10", ";\">\"&", "J3", ")"], ok: fx(290, "AVERAGEIF", /&/) }], [
    { p: "Quantas vendas do Sul", ok: fx(3, "COUNTIF") },
    { p: "Soma das vendas do Norte", ok: fx(470, "SUMIF") },
    { p: "Média das vendas do Sul", ok: fx(145, "AVERAGEIF") },
    { p: "Quantos valores abaixo de 100", ok: fx(3, "COUNTIF") },
    { p: "Quantos valores até o LIMITE (menor ou igual)", ok: fx(6, "COUNTIF", /&/) },
    { p: "Soma dos valores abaixo do LIMITE", ok: fx(495, "SUMIF", /&/) },
    { p: "Quantas regiões começam com L", ok: fx(2, "COUNTIF", /\*/) },
    { p: "SÉRIE em L3:L9: de 13:00 a 16:00, de 30 em 30 minutos", a: "L3:L9", ok: serieOk([13, 13.5, 14, 14.5, 15, 15.5, 16].map(function (h) { return h / 24; })) },
    { p: "SÉRIE em N3:N7: 15/06/2026 e os 4 aniversários seguintes", a: "N3:N7", ok: serieOk([0, 1, 2, 3, 4].map(function (i) { return S(2026 + i, 6, 15); })) },
    { p: "SÉRIE em P3: 3, de 3 em 3, com LIMITE 30 (para sozinha em P12)", a: "P3:P13", ok: serieOk([3, 6, 9, 12, 15, 18, 21, 24, 27, 30, ""]) },
    { p: "Quantas regiões têm exatamente 5 letras", ok: fx(5, "COUNTIF", /\?/) },
    { p: "Média dos valores abaixo do LIMITE", ok: fx(82.5, "AVERAGEIF", /&/) }]]
};

// ======================================================================= O TEMPO É NÚMERO (10 mágicas)
var D1 = [S(2026, 1, 1), S(2026, 3, 15), S(2026, 12, 25), S(2027, 1, 1)], H2 = [T(6), T(12), T(18), T(8, 30)];
var D4 = [S(2026, 3, 10), S(2008, 8, 15), S(2026, 12, 25), S(2025, 2, 28), S(2024, 2, 29), S(2000, 1, 1)];
var H5 = [[8, 15, 30], [13, 45, 0], [23, 59, 59], [0, 0, 1], [12, 30, 15], [7, 5, 45]];
var M6 = [[2026, 3, 10], [2026, 13, 1], [2026, 2, 30], [2025, 12, 25], [2026, 7, 4], [2027, 0, 1]];
var P7 = [[S(2026, 3, 10), 30], [S(2026, 12, 20), 15], [S(2026, 1, 31), 28], [S(2026, 6, 1), 90], [S(2026, 11, 25), 10], [S(2026, 2, 15), 45]];
var N8 = [[T(22), T(6)], [T(23, 30), T(7, 15)], [T(8), T(17)], [T(20), T(2)], [T(18, 45), T(0, 30)], [T(0), T(8)]];
var R9 = [T(2, 30), T(1, 15), T(0, 45), T(8), T(3, 20), T(10, 10)];
var W10 = [S(2026, 12, 8), S(2026, 12, 13), S(2026, 12, 25), S(2027, 1, 1), S(2026, 3, 10), S(2026, 7, 4)];
function sem(x) { return new Date(Date.UTC(1899, 11, 30) + x * 86400000).getUTCDay() + 1; }
function dmy(x) { var d = new Date(Date.UTC(1899, 11, 30) + Math.round(x) * 86400000); return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()]; }
function col(v) { return v.map(function (x) { return [x]; }); }
var GERAL = /^(general|geral)$/i;
var MAGICAS = [
  { fim: 8, t: "A DATA É UM NÚMERO", antes: [["DATA", "EM GERAL"], ["01/01/2026", "?"]], depois: [["DATA", "EM GERAL"], ["01/01/2026", "46023"]],
    ops: ["O Excel guarda a data como texto", "Data é o número de dias desde 1/1/1900: Ctrl+~ mostra", "Cada data tem um código secreto aleatório"], certa: 1,
    keys: ["=", "B5", "Enter", "Ctrl+~", "·", "=", "B8", "-", "B5"],
    passos: ["Para o Excel, a data é um número: quantos dias se passaram desde 1/1/1900. 01/01/2026 é o dia 46023.", "Em C5 faça =B5, desça até C8 e aplique o formato Geral (Ctrl+~): aparece o número de série. Volte com Ctrl+1 › Data quando quiser.", "Por ser número, dá para fazer conta: em E5, =B8-B5 dá os dias entre as duas datas."],
    tarefa: "C5:C8 = a data de B no formato Geral (=B5 e Ctrl+~); E5 = B8 − B5 (dias entre a primeira e a última).",
    cab: ["B4:E4", ["DATA", "EM GERAL", "", "DIAS ENTRE"]], vals: [["B5:B8", col(D1)]], nf: [["B5:B8", "dd/mm/yyyy"]], alvo: ["C5:C8", "E5"],
    conf: [{ a: "C5:C8", v: function (i) { return D1[i]; }, nf: GERAL }, { a: "E5", v: D1[3] - D1[0] }], sol: { "C5:C8": "=B5", "E5": "=B8-B5" }, nfSol: { "C5:C8": "General" } },
  { fim: 8, t: "A HORA É UMA FRAÇÃO DO DIA", antes: [["HORA", "EM GERAL"], ["06:00", "?"], ["12:00", "?"]], depois: [["HORA", "EM GERAL", "HORAS"], ["06:00", "0,25", "6"], ["12:00", "0,5", "12"]],
    ops: ["A hora é um texto com dois pontos", "A hora é uma fração do dia: 12:00 = 0,5", "A hora é o número de minutos"], certa: 1,
    keys: ["=", "B5", "Ctrl+~", "·", "=", "B5", "*24"],
    passos: ["O dia inteiro vale 1. Então 12:00 é 0,5; 06:00 é 0,25 e 18:00 é 0,75. Por isso data e hora cabem no mesmo número.", "Em C5 faça =B5 e aplique o formato Geral (Ctrl+~). Em D5, =B5*24 transforma em horas decimais (08:30 vira 8,5).", "Multiplicar por 24 é o segredo de toda conta de hora trabalhada, que aparece de novo na mágica 9."],
    tarefa: "C5:C8 = a hora de B em formato Geral; D5:D8 = B5 × 24 (horas decimais).",
    cab: ["B4:D4", ["HORA", "EM GERAL", "HORAS"]], vals: [["B5:B8", col(H2)]], nf: [["B5:B8", "hh:mm"]], alvo: "C5:D8",
    conf: [{ a: "C5:C8", v: function (i) { return H2[i]; }, nf: GERAL }, { a: "D5:D8", v: function (i) { return H2[i] * 24; } }], sol: { "C5:C8": "=B5", "D5:D8": "=B5*24" }, nfSol: { "C5:C8": "General" } },
  { fim: 8, t: "HOJE E AGORA", antes: [["", ""], ["HOJE", "?"], ["AGORA", "?"]], depois: [["", ""], ["HOJE", "08/12/2026"], ["AGORA", "08/12/2026 21:30"]], semLO: true,
    ops: ["Digitou a data olhando o relógio do Windows", "HOJE() e AGORA() se atualizam; Ctrl+; e Ctrl+Shift+: ficam fixos", "Copiou a data de um e-mail"], certa: 1,
    keys: ["=HOJE()", "·", "=AGORA()", "·", "Ctrl+;", "·", "Ctrl+Shift+:"],
    passos: ["=HOJE() mostra a data de hoje e =AGORA() a data com a hora. As duas se atualizam sozinhas toda vez que a planilha recalcula.", "Ctrl+; carimba a data de hoje e Ctrl+Shift+: carimba a hora, como valor fixo, que não muda amanhã.", "Para registrar QUANDO algo aconteceu (uma entrega, um ponto), use o carimbo. Para contar prazos até hoje, use a função."],
    tarefa: "C5 = HOJE(); C6 = AGORA(); C7 = data de hoje com Ctrl+; (fixa); C8 = hora atual com Ctrl+Shift+: (fixa).",
    cab: ["B4:C4", ["O QUÊ", "VALOR"]], vals: [["B5:B8", [["HOJE()"], ["AGORA()"], ["Ctrl+;"], ["Ctrl+Shift+:"]]]], alvo: "C5:C8",
    conf: [{ a: "C5", fn: "TODAY", ok: function (r) { return r.values[0][0] === hoje(); } }, { a: "C6", fn: "NOW", ok: function (r) { return Math.abs(r.values[0][0] - agora()) < 0.01; } },
      { a: "C7", f: "valor", ok: function (r) { return r.values[0][0] === hoje(); } }, { a: "C8", f: "valor", ok: function (r) { var v = r.values[0][0]; return typeof v === "number" && v < 1 && Math.abs(v - (agora() - hoje())) < 0.011; } }] },
  { fim: 10, t: "DESMONTAR A DATA", antes: [["DATA", "DIA", "MÊS", "ANO"], ["10/03/2026", "?", "?", "?"]], depois: [["DATA", "DIA", "MÊS", "ANO"], ["10/03/2026", "10", "3", "2026"]],
    ops: ["Texto para Colunas na barra", "DIA, MÊS e ANO tiram cada pedaço da data", "Digitou os pedaços olhando"], certa: 1,
    keys: ["=DIA(", "B5", ")", "·", "=MÊS(", "B5", ")", "·", "=ANO(", "B5", ")"],
    passos: ["=DIA(B5) devolve o dia (10), =MÊS(B5) o mês (3) e =ANO(B5) o ano (2026). O resultado é número, pronto para conta.", "Escreva as três em C5, D5 e E5, selecione C5:E10 e use Ctrl+D para descer tudo de uma vez.", "Se a data estiver guardada como TEXTO (alinhada à esquerda), as funções dão #VALOR!: primeiro ela precisa virar número."],
    tarefa: "C5:C10 = DIA, D5:D10 = MÊS e E5:E10 = ANO de cada data de B.",
    cab: ["B4:E4", ["DATA", "DIA", "MÊS", "ANO"]], vals: [["B5:B10", col(D4)]], nf: [["B5:B10", "dd/mm/yyyy"]], alvo: "C5:E10",
    conf: [{ a: "C5:C10", v: function (i) { return dmy(D4[i])[0]; }, fn: "DAY" }, { a: "D5:D10", v: function (i) { return dmy(D4[i])[1]; }, fn: "MONTH" }, { a: "E5:E10", v: function (i) { return dmy(D4[i])[2]; }, fn: "YEAR" }],
    sol: { "C5:C10": "=DAY(B5)", "D5:D10": "=MONTH(B5)", "E5:E10": "=YEAR(B5)" } },
  { fim: 10, t: "DESMONTAR A HORA", antes: [["HORÁRIO", "H", "MIN", "SEG"], ["08:15:30", "?", "?", "?"]], depois: [["HORÁRIO", "H", "MIN", "SEG"], ["08:15:30", "8", "15", "30"]],
    ops: ["Dividiu por 60 várias vezes", "HORA, MINUTO e SEGUNDO tiram cada pedaço", "Usou ESQUERDA e DIREITA no texto"], certa: 1,
    keys: ["=HORA(", "B5", ")", "·", "=MINUTO(", "B5", ")", "·", "=SEGUNDO(", "B5", ")"],
    passos: ["=HORA(B5) devolve as horas (0 a 23), =MINUTO(B5) os minutos e =SEGUNDO(B5) os segundos.", "Escreva as três em C5:E5 e desça com Ctrl+D (selecione C5:E10 antes).", "23:59:59 dá 23, 59 e 59; meia-noite e um segundo (00:00:01) dá 0, 0 e 1. A hora nunca passa de 23."],
    tarefa: "C5:C10 = HORA, D5:D10 = MINUTO e E5:E10 = SEGUNDO de cada horário de B.",
    cab: ["B4:E4", ["HORÁRIO", "HORA", "MINUTO", "SEGUNDO"]], vals: [["B5:B10", col(H5.map(function (h) { return T(h[0], h[1], h[2]); }))]], nf: [["B5:B10", "hh:mm:ss"]], alvo: "C5:E10",
    conf: [{ a: "C5:C10", v: function (i) { return H5[i][0]; }, fn: "HOUR" }, { a: "D5:D10", v: function (i) { return H5[i][1]; }, fn: "MINUTE" }, { a: "E5:E10", v: function (i) { return H5[i][2]; }, fn: "SECOND" }],
    sol: { "C5:C10": "=HOUR(B5)", "D5:D10": "=MINUTE(B5)", "E5:E10": "=SECOND(B5)" } },
  { fim: 10, t: "MONTAR A DATA", antes: [["ANO", "MÊS", "DIA", "DATA"], ["2026", "13", "1", "?"]], depois: [["ANO", "MÊS", "DIA", "DATA"], ["2026", "13", "1", "01/01/2027"]],
    ops: ["Juntou com & e barras: \"1/13/2026\"", "=DATA(ano; mês; dia) monta e corrige sozinha", "Digitou as datas uma a uma"], certa: 1,
    keys: ["=DATA(", "B5", ";", "C5", ";", "D5", ")"],
    passos: ["=DATA(B5;C5;D5) monta uma data de verdade (um número) a partir de ano, mês e dia em colunas separadas.", "Escreva em E5 e desça até E10. Se aparecer um número, aplique um formato de data com Ctrl+1.", "A DATA corrige o que passa do limite: mês 13 vira janeiro do ano seguinte, 30 de fevereiro vira 2 de março e mês 0 vira dezembro do ano anterior."],
    tarefa: "E5:E10 = DATA(ANO; MÊS; DIA) com as colunas B, C e D.",
    cab: ["B4:E4", ["ANO", "MÊS", "DIA", "DATA"]], vals: [["B5:D10", M6]], nf: [["E5:E10", "dd/mm/yyyy"]], alvo: "E5:E10",
    conf: [{ a: "E5:E10", v: function (i) { return S(M6[i][0], M6[i][1], M6[i][2]); }, fn: "DATE" }], sol: { "E5:E10": "=DATE(B5,C5,D5)" } },
  { fim: 10, t: "SOMAR DIAS E CONTAR DIAS", antes: [["PEDIDO", "PRAZO", "ENTREGA"], ["10/03/2026", "30", "?"]], depois: [["PEDIDO", "PRAZO", "ENTREGA", "DIAS"], ["10/03/2026", "30", "09/04/2026", "30"]],
    ops: ["Contou no calendário de parede", "Data + número de dias = nova data; DIAS(fim; início) conta", "Somou 1 no mês"], certa: 1,
    keys: ["=", "B5", "+", "C5", "·", "=DIAS(", "D5", ";", "B5", ")"],
    passos: ["Como a data é número, somar dias é só somar: =B5+C5 dá a data de entrega (o Excel já atravessa meses e anos).", "=DIAS(D5;B5) conta quantos dias há entre duas datas: primeiro a data FINAL, depois a INICIAL.", "Se a entrega aparecer como número, aplique um formato de data (Ctrl+1). A conta continua certa."],
    tarefa: "D5:D10 = PEDIDO + PRAZO (data de entrega); E5:E10 = DIAS(ENTREGA; PEDIDO).",
    cab: ["B4:E4", ["PEDIDO", "PRAZO", "ENTREGA", "DIAS"]], vals: [["B5:C10", P7]], nf: [["B5:B10", "dd/mm/yyyy"], ["D5:D10", "dd/mm/yyyy"]], alvo: "D5:E10",
    conf: [{ a: "D5:D10", v: function (i) { return P7[i][0] + P7[i][1]; } }, { a: "E5:E10", v: function (i) { return P7[i][1]; }, fn: "DAYS" }], sol: { "D5:D10": "=B5+C5", "E5:E10": "=DAYS(D5,B5)" } },
  { fim: 10, t: "A VIRADA DA MEIA-NOITE", antes: [["ENTRADA", "SAÍDA", "TURNO"], ["22:00", "06:00", "?"]], depois: [["ENTRADA", "SAÍDA", "TURNO"], ["22:00", "06:00", "08:00"]],
    ops: ["SAÍDA − ENTRADA e pronto", "MOD(SAÍDA − ENTRADA; 1) vira a meia-noite", "Somou 24 em todo mundo"], certa: 1,
    keys: ["=MOD(", "C5", "-", "B5", ";1)"],
    passos: ["06:00 − 22:00 dá um número negativo: o turno passou da meia-noite e o Excel mostra ###### numa hora negativa.", "=MOD(C5-B5;1) devolve só a parte que sobra dentro de um dia: o negativo vira as 8 horas certas. É o MOD da E07.", "Também funciona =SE(C5<B5;C5+1-B5;C5-B5). Os turnos de dia continuam certos com qualquer das duas."],
    tarefa: "D5:D10 = duração do turno, inclusive os que viram a meia-noite.",
    cab: ["B4:D4", ["ENTRADA", "SAÍDA", "TURNO"]], vals: [["B5:C10", N8]], nf: [["B5:C10", "hh:mm"], ["D5:D10", "[h]:mm"]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { var d = N8[i][1] - N8[i][0]; return d < 0 ? d + 1 : d; } }], sol: { "D5:D10": "=MOD(C5-B5,1)" } },
  { fim: 10, t: "HORAS EM MINUTOS E EM DINHEIRO", antes: [["DURAÇÃO", "MINUTOS", "R$"], ["02:30", "?", "?"]], depois: [["DURAÇÃO", "MINUTOS", "R$"], ["02:30", "150", "45"]],
    ops: ["Multiplicou 2,30 por 60", "× 1440 para minutos e × 24 × valor da hora para dinheiro", "Converteu de cabeça"], certa: 1,
    keys: ["=", "B5", "*1440", "·", "=", "B5", "*24*", "G4", "F4"],
    passos: ["Um dia tem 24 horas e 1440 minutos. Então =B5*1440 transforma a duração em minutos (02:30 vira 150).", "Para dinheiro, transforme em horas e multiplique pelo valor: =B5*24*$G$4 (trave G4 com F4).", "Armadilha: 2:30 não é 2,30 horas, é 2,5. Multiplicar a hora direto pelo valor, sem o × 24, dá um valor 24 vezes menor."],
    tarefa: "C5:C10 = minutos de cada duração (× 1440); D5:D10 = valor a pagar: duração × 24 × VALOR/H de G4 (travado).",
    cab: ["B4:D4", ["DURAÇÃO", "MINUTOS", "R$"]], vals: [["B5:B10", col(R9)], ["F4:G4", [["VALOR/H", 18]]]], nf: [["B5:B10", "[h]:mm"]], alvo: "C5:D10",
    conf: [{ a: "C5:C10", v: function (i) { return R9[i] * 1440; } }, { a: "D5:D10", v: function (i) { return R9[i] * 24 * 18; }, ref: "$G$4" }], sol: { "C5:C10": "=B5*1440", "D5:D10": "=B5*24*$G$4" } },
  { fim: 10, t: "QUE DIA DA SEMANA?", antes: [["DATA", "Nº", "NOME"], ["08/12/2026", "?", "?"]], depois: [["DATA", "Nº", "NOME"], ["08/12/2026", "3", "terça-feira"]],
    ops: ["Olhou no calendário do celular", "DIA.DA.SEMANA dá o número; o formato dddd mostra o nome", "Contou de 7 em 7 a partir de um domingo"], certa: 1,
    keys: ["=DIA.DA.SEMANA(", "B5", ")", "·", "=", "B5", "Ctrl+1", "dddd"],
    passos: ["=DIA.DA.SEMANA(B5) devolve 1 para domingo, 2 para segunda… até 7 para sábado. Volta na E17 para contar dias úteis.", "Para ver o nome, em D5 faça =B5 e aplique Ctrl+1 › Personalizado › dddd. O valor continua a data; muda só a aparência.", "Com ddd o nome sai abreviado (ter); com dddd sai completo (terça-feira). É o Valor x Aparência da E04."],
    tarefa: "C5:C10 = DIA.DA.SEMANA de cada data; D5:D10 = =B5 com o formato personalizado dddd.",
    cab: ["B4:D4", ["DATA", "Nº", "NOME"]], vals: [["B5:B10", col(W10)]], nf: [["B5:B10", "dd/mm/yyyy"]], alvo: "C5:D10",
    conf: [{ a: "C5:C10", v: function (i) { return sem(W10[i]); }, fn: "WEEKDAY" }, { a: "D5:D10", v: function (i) { return W10[i]; }, nf: /dddd/i }],
    sol: { "C5:C10": "=WEEKDAY(B5)", "D5:D10": "=B5" }, nfSol: { "D5:D10": "dddd" } }
];
// ------------------------------------------------------------------ MODO FANTASMA: o PALCO faz cada comando na planilha real, desfaz e passa a vez
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
// gabarito (sol) na planilha: um = só a 1ª célula; tudo = a faixa inteira, copiada como a alça
function um(k, d, chave, ms) { return passo(k, d, async function (H, ctx, Mg) { PALCO.motor.u.escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, d, chaves, ms) { return passo(k, d, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); PALCO.motor.u.escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
function nfm(a, f) { return function (H) { var p = a.split(":"), x = /([A-Z]+)(\d+)/.exec(p[0]), y = /([A-Z]+)(\d+)/.exec(p[1] || p[0]); var nl = +y[2] - +x[2] + 1, nc = y[1].charCodeAt(0) - x[1].charCodeAt(0) + 1;
  H.r(a).numberFormat = Array.from({ length: nl }, function () { return Array.from({ length: nc }, function () { return f; }); }); }; }
var DEMOS = [
  [um(["=", "B5", "Enter"], "Em C5: =B5. O Excel copia até a aparência de data.", "C5:C8"),
   passo(["Ctrl+~"], "Ctrl+~ (formato Geral) e desce: a data vira o número de dias desde 1900.", async function (H, ctx, Mg) { PALCO.motor.u.escreveSol(H, Mg.sol, "C5:C8"); nfm("C5:C8", "General")(H); H.r("C5:C8").select(); }, 2800),
   tudo(["=", "B8", "-", "B5"], "Data é número, então dá para subtrair: E5 = B8 − B5, os dias entre a primeira e a última.", ["E5"])],
  [passo(["=", "B5", "Ctrl+~"], "C5:C8 = a hora em Geral: meio-dia é 0,5. A hora é uma FRAÇÃO do dia.", async function (H, ctx, Mg) { PALCO.motor.u.escreveSol(H, Mg.sol, "C5:C8"); nfm("C5:C8", "General")(H); H.r("C5:C8").select(); }, 2800),
   tudo(["=", "B5", "*24"], "× 24 transforma a fração em horas decimais: 0,5 × 24 = 12.", ["D5:D8"], 2600)],
  [passo(["=HOJE()"], "C5 = HOJE(): a data de hoje, que muda sozinha amanhã.", async function (H) { H.r("C5").formulas = [["=TODAY()"]]; nfm("C5", "dd/mm/yyyy")(H); H.r("C5").select(); }, 2200),
   passo(["=AGORA()"], "C6 = AGORA(): data e hora, que mudam a cada cálculo.", async function (H) { H.r("C6").formulas = [["=NOW()"]]; nfm("C6", "dd/mm/yyyy hh:mm")(H); H.r("C6").select(); }, 2200),
   passo(["Ctrl+;", "·", "Ctrl+Shift+:"], "Ctrl+; e Ctrl+Shift+: escrevem a data e a hora FIXAS, que não mudam mais.", async function (H) { var h = hoje(); H.r("C7:C8").values = [[h], [agora() - h]]; nfm("C7", "dd/mm/yyyy")(H); nfm("C8", "hh:mm")(H); H.r("C8").select(); }, 2800)],
  [um(["=DIA(", "B5", ")"], "C5 = DIA(B5), D5 = MÊS(B5) e E5 = ANO(B5).", "C5:C10"),
   tudo(["Ctrl", "D"], "As três desmontam cada data em pedaços, linha por linha.")],
  [um(["=HORA(", "B5", ")"], "C5 = HORA, D5 = MINUTO, E5 = SEGUNDO: o mesmo jeito, agora com horários.", "C5:C10"),
   tudo(["Ctrl", "D"], "Desce até a linha 10.")],
  [um(["=DATA(", "B5", ";", "C5", ";", "D5", ")"], "=DATA(ANO; MÊS; DIA) monta a data com os pedaços.", "E5:E10", 2600),
   tudo(["Ctrl", "D"], "Desce: mês 13 ou dia 32 não dão erro, a DATA transborda para o mês seguinte.")],
  [um(["=", "B5", "+", "C5"], "Data + número = data: o PEDIDO mais o PRAZO dá a ENTREGA.", "D5:D10"),
   tudo(["Ctrl", "D"], "Desce até D10.", ["D5:D10"], 1800),
   tudo(["=DIAS(", "D5", ";", "B5", ")"], "=DIAS(fim; início) conta os dias entre as duas.", ["E5:E10"])],
  [um(["=MOD(", "C5", "-", "B5", ";1)"], "Fim − início fica negativo quando o turno vira a meia-noite. MOD(...;1) conserta.", "D5:D10", 2800),
   tudo(["Ctrl", "D"], "Desce até D10.")],
  [tudo(["=", "B5", "*1440"], "× 1440 (minutos do dia) transforma a duração em minutos.", ["C5:C10"], 2600),
   tudo(["=", "B5", "*24*", "G4", "F4"], "× 24 dá horas, e × VALOR/H travado em G4 dá o dinheiro.", ["D5:D10"], 2800)],
  [tudo(["=DIA.DA.SEMANA(", "B5", ")"], "=DIA.DA.SEMANA(B5): 1 é domingo, 7 é sábado.", ["C5:C10"], 2600),
   passo(["=", "B5", "Ctrl+1", "dddd"], "=B5 e Ctrl+1 › Personalizado › dddd: o nome do dia, e o valor continua sendo a data.", async function (H, ctx, Mg) { PALCO.motor.u.escreveSol(H, Mg.sol, "D5:D10"); nfm("D5:D10", "dddd")(H); H.r("D5:D10").select(); }, 2800)]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 10, aba: "COMANDO E10", titulo: "O TEMPO <span>É NÚMERO</span>", resumo: "O TEMPO É NÚMERO · seu resumo de datas e horas", magicas: MAGICAS, proxima: "a Série Relâmpago (rodada 2)" };

var PERG = ["Explique por que o Excel consegue somar 30 a uma data. O que é o número de série?",
  "Como você resolveu os turnos que viram a meia-noite? Por que a conta simples (saída − entrada) falha?",
  "Quando usar HOJE() e quando usar Ctrl+; ? Dê um exemplo de cada.",
  "Onde as contas × 1440 e × 24 aparecem no trabalho (cartão de ponto, ligações, hora extra)?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>10</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e10 = { AQ: AQ, CMD: CMD };

PALCO.modulos[10] = {
  etapas: [
    { id: "aquec1", ic: "📅", t: "Aquecimento · Série Relâmpago (rodada 1)", d: "SOMASE, CONT.SE e MÉDIASE da E09 e Preencher › Série com horas, anos e limite", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🗓️", t: "O tempo é número", d: "10 mágicas: número de série, HOJE e AGORA, DIA/MÊS/ANO, DATA, meia-noite, × 1440 e × 24", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "aquec2", ic: "🔥", t: "Série Relâmpago (rodada 2)", d: "12 pedidos gêmeos, agora sem cola", min: 5, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec2", 2); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Datas e horas", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e10_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🌍", t: "Desafio A VOLTA AO MUNDO EM 80 DIAS", d: "7 fases · leve o Viajante de Londres a Londres numa fita de carimbos: DATA e o ano-espelho, dias + horas/24, MOD na meia-noite, × 1440 e × 24, domingo com DIA.DA.SEMANA e a linha de data", min: 70, abrir: extra("e10_volta.js", "A VOLTA AO MUNDO <span>EM 80 DIAS</span>") }]
};
