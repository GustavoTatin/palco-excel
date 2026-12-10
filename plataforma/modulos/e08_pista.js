// PALCO EXCEL · Encontro 08 · PISTA NINJA DE SE E LÓGICA (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. A primeira estação revisa & e $ (E05 e E06).
var u = PALCO.motor.u;
var NOMES = ["Ana", "Bia", "Caio", "Davi", "Eva", "Gil"];
function nl(v) { return v.map(function (x, i) { return [NOMES[i], x]; }); }
function nl2(v) { return v.map(function (x, i) { return [NOMES[i]].concat(x); }); }
function ap(v, f) { return function (i) { return f(v[i], i); }; }

var ETQ = [["Ana", "Vendas"], ["Bia", "Estoque"], ["Caio", "RH"], ["Davi", "Vendas"], ["Eva", "TI"], ["Gil", "Compras"]];
var ITENS = [["Mouse", 50], ["Teclado", 120], ["Fone", 80], ["Cabo", 15], ["Webcam", 200], ["Pendrive", 35]];
var SIG = [["VEN", 12], ["EST", 7], ["RH", 3], ["TI", 45], ["COM", 9], ["FIN", 21]];
var EST = [["Parafuso", 40, 50], ["Porca", 120, 100], ["Arruela", 30, 30], ["Rebite", 5, 20], ["Bucha", 80, 60], ["Prego", 10, 15]];
var TIMES = [["Leões", "LEÕES"], ["Águias", "Falcões"], ["Tubarões", "tubarões"], ["Lobos", "Ursos"], ["Panteras", "Panteras"], ["Corujas", "Coruja"]];
var COD = [["A17", "A17"], ["B22", "B23"], ["C05", "C05"], ["D10", "d10"], ["E33", "E38"], ["F01", "F01"]];
var IDADE = [16, 15, 18, 17, 16, 14], VEL = [60, 61, 59, 80, 60.5, 45], MALA = [23, 23.1, 22, 30, 18, 23];
var NOTA = [6, 5.9, 8, 3, 6, 10], HORA = [8, 12, 11, 15, 9, 13];
var VENDA = [1200, 900, 1000, 2500, 999, 1500], CARR = [["Caneta", 12, 2], ["Caderno", 5, 15], ["Lápis", 10, 1.5], ["Borracha", 3, 2], ["Régua", 20, 4], ["Cola", 9, 6]];
var HRS = [9, 8, 10, 7.5, 12, 8.5], GOLS = [2, 0, "", 1, 3, 0], RESP = ["SIM", "não", "Sim", "sim", "", "NÃO"];
var QTD = [["Item A", 2, 10], ["Item B", "", 5], ["Item C", 3, 4], ["Item D", "", 8], ["Item E", 1, 20], ["Item F", 4, 2.5]];
var ID2 = [8, 12, 13, 17, 18, 40], CONC = [9.5, 7, 6.9, 9, 8, 4], PESO = [0.5, 1, 1.2, 5, 5.5, 12];
var PLAC = [[2, 1], [0, 0], [1, 3], [4, 4], [3, 0], [1, 2]], NOT7 = [7, 5, 9, 6.5, 7, 8], MIX = [60, "", 50, 49, "", 80];
function n(x) { return typeof x === "number" ? x : 0; }

var OBST = [
  // 1 · REVISÃO: & E $
  { e: 0, fim: 10, t: "ETIQUETAS: D5:D10 = NOME & \" - \" & SETOR (exemplo: Ana - Vendas).", keys: ["=", "B5", "&\" - \"&", "C5"],
    cab: ["B4:D4", ["NOME", "SETOR", "ETIQUETA"]], vals: [["B5:C10", ETQ]], grade: "B5:D10", viva: [["D5:D10", "B5&\" - \"&C5", "t"]],
    conf: [{ a: "D5:D10", v: ap(ETQ, function (x) { return x[0] + " - " + x[1]; }), re: /&/ }] },
  { e: 0, fim: 10, t: "PREÇO FINAL: D5:D10 = PREÇO × (1 + TAXA), com a TAXA de G4 travada ($G$4).", keys: ["=", "C5", "*(1+", "G4", "F4", ")"],
    cab: ["B4:D4", ["ITEM", "PREÇO", "FINAL"]], vals: [["B5:C10", ITENS], ["F4:G4", [["TAXA", 0.12]]]], nf: [["G4", "0%"]], grade: "B5:D10", viva: [["D5:D10", "C5*(1+$G$4)", "n"]],
    conf: [{ a: "D5:D10", v: ap(ITENS, function (x) { return x[1] * 1.12; }), ref: "$G$4" }] },
  { e: 0, fim: 10, t: "CÓDIGO: D5:D10 = SIGLA & \"-\" & NÚMERO (exemplo: VEN-12).", keys: ["?"],
    cab: ["B4:D4", ["SIGLA", "NÚMERO", "CÓDIGO"]], vals: [["B5:C10", SIG]], grade: "B5:D10", viva: [["D5:D10", "B5&\"-\"&C5", "t"]],
    conf: [{ a: "D5:D10", v: ap(SIG, function (x) { return x[0] + "-" + x[1]; }), re: /&/ }] },
  // 2 · COMPARAÇÕES
  { e: 1, fim: 10, t: "PRECISA REPOR? E5:E10 = ESTOQUE < MÍNIMO (VERDADEIRO = repor).", keys: ["=", "C5", "<", "D5"],
    cab: ["B4:E4", ["PEÇA", "ESTOQUE", "MÍNIMO", "REPOR?"]], vals: [["B5:D10", EST]], grade: "B5:E10", viva: [["E5:E10", "C5<D5", "t"]],
    conf: [{ a: "E5:E10", v: ap(EST, function (x) { return x[1] < x[2]; }) }] },
  { e: 1, fim: 10, t: "MESMO TIME? D5:D10 = TIME A = TIME B (maiúscula não muda nada).", keys: ["=", "B5", "=", "C5"],
    cab: ["B4:D4", ["TIME A", "TIME B", "IGUAIS?"]], vals: [["B5:C10", TIMES]], grade: "B5:D10", viva: [["D5:D10", "B5=C5", "t"]],
    conf: [{ a: "D5:D10", v: ap(TIMES, function (x) { return u.semAcento(x[0]) === u.semAcento(x[1]); }) }] },
  { e: 1, fim: 10, t: "LEITURA ERRADA? D5:D10 = CÓDIGO LIDO diferente do ESPERADO (VERDADEIRO = errou).", keys: ["?"],
    cab: ["B4:D4", ["LIDO", "ESPERADO", "DIFERENTE?"]], vals: [["B5:C10", COD]], grade: "B5:D10", viva: [["D5:D10", "B5<>C5", "t"]],
    conf: [{ a: "D5:D10", v: ap(COD, function (x) { return u.semAcento(x[0]) !== u.semAcento(x[1]); }) }] },
  // 3 · A FRONTEIRA
  { e: 2, fim: 10, t: "PODE VOTAR? D5:D10 = IDADE de 16 anos OU MAIS.", keys: ["=", "C5", ">=", "16"],
    cab: ["B4:D4", ["NOME", "IDADE", "VOTA?"]], vals: [["B5:C10", nl(IDADE)]], grade: "B5:D10", viva: [["D5:D10", "C5>=16", "t"]],
    conf: [{ a: "D5:D10", v: ap(IDADE, function (x) { return x >= 16; }) }] },
  { e: 2, fim: 10, t: "MULTA? D5:D10 = VELOCIDADE ACIMA de 60 km/h (quem passou a 60 não é multado).", keys: ["=", "C5", ">", "60"],
    cab: ["B4:D4", ["CARRO", "km/h", "MULTA?"]], vals: [["B5:C10", nl(VEL)]], grade: "B5:D10", viva: [["D5:D10", "C5>60", "t"]],
    conf: [{ a: "D5:D10", v: ap(VEL, function (x) { return x > 60; }) }] },
  { e: 2, fim: 10, t: "BAGAGEM: D5:D10 = a mala pode embarcar? Vale ATÉ 23 kg, inclusive.", keys: ["?"],
    cab: ["B4:D4", ["PASSAGEIRO", "kg", "EMBARCA?"]], vals: [["B5:C10", nl(MALA)]], grade: "B5:D10", viva: [["D5:D10", "C5<=23", "t"]],
    conf: [{ a: "D5:D10", v: ap(MALA, function (x) { return x <= 23; }) }] },
  // 4 · SE SIMPLES
  { e: 3, fim: 10, t: "SITUAÇÃO: D5:D10 = SE a nota for 6 ou mais, \"APROVADO\"; senão, \"REPROVADO\".", keys: ["=SE(", "C5>=6", ";\"APROVADO\";", "\"REPROVADO\")"],
    cab: ["B4:D4", ["ALUNO", "NOTA", "SITUAÇÃO"]], vals: [["B5:C10", nl(NOTA)]], grade: "B5:D10", viva: [["D5:D10", "IF(C5>=6,\"APROVADO\",\"REPROVADO\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(NOTA, function (x) { return x >= 6 ? "APROVADO" : "REPROVADO"; }), fn: "IF" }] },
  { e: 3, fim: 10, t: "TURNO: D5:D10 = SE a hora for menor que 12, \"MANHÃ\"; senão, \"TARDE\".", keys: ["=SE(", "C5<12", ";\"MANHÃ\";\"TARDE\")"],
    cab: ["B4:D4", ["TAREFA", "HORA", "TURNO"]], vals: [["B5:C10", HORA.map(function (h, i) { return ["Tarefa " + (i + 1), h]; })]], grade: "B5:D10", viva: [["D5:D10", "IF(C5<12,\"MANHÃ\",\"TARDE\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(HORA, function (x) { return x < 12 ? "MANHÃ" : "TARDE"; }), fn: "IF" }] },
  { e: 3, fim: 10, t: "ESTOQUE: E5:E10 = SE o ESTOQUE estiver abaixo do MÍNIMO, \"REPOR\"; senão, \"OK\".", keys: ["?"],
    cab: ["B4:E4", ["PEÇA", "ESTOQUE", "MÍNIMO", "AÇÃO"]], vals: [["B5:D10", EST]], grade: "B5:E10", viva: [["E5:E10", "IF(C5<D5,\"REPOR\",\"OK\")", "t"]],
    conf: [{ a: "E5:E10", v: ap(EST, function (x) { return x[1] < x[2] ? "REPOR" : "OK"; }), fn: "IF" }] },
  // 5 · SE COM CONTA E LIMITE
  { e: 4, fim: 10, t: "COMISSÃO: D5:D10 = SE a venda atingir a META (G4, travada), venda × 5%; senão, 0.", keys: ["=SE(", "C5>=", "G4", "F4", ";", "C5*5%", ";0)"],
    cab: ["B4:D4", ["VENDEDOR", "VENDA", "COMISSÃO"]], vals: [["B5:C10", nl(VENDA)], ["F4:G4", [["META", 1000]]]], grade: "B5:D10", viva: [["D5:D10", "IF(C5>=$G$4,C5*0.05,0)", "n"]],
    conf: [{ a: "D5:D10", v: ap(VENDA, function (x) { return x >= 1000 ? x * 0.05 : 0; }), fn: "IF", ref: "$G$4" }] },
  { e: 4, fim: 10, t: "ATACADO: E5:E10 = SE a quantidade for 10 ou mais, QTD × PREÇO × 0,9; senão, QTD × PREÇO.", keys: ["=SE(", "C5>=10", ";", "C5*D5*0,9", ";", "C5*D5", ")"],
    cab: ["B4:E4", ["ITEM", "QTD", "PREÇO", "TOTAL"]], vals: [["B5:D10", CARR]], grade: "B5:E10", viva: [["E5:E10", "IF(C5>=10,C5*D5*0.9,C5*D5)", "n"]],
    conf: [{ a: "E5:E10", v: ap(CARR, function (x) { return x[1] >= 10 ? x[1] * x[2] * 0.9 : x[1] * x[2]; }), fn: "IF" }] },
  { e: 4, fim: 10, t: "HORA EXTRA: D5:D10 = SE as horas passarem da JORNADA (G4), (horas − JORNADA) × VALOR (G5); senão, 0. Trave G4 e G5.", keys: ["?"],
    cab: ["B4:D4", ["FUNCIONÁRIO", "HORAS", "EXTRA R$"]], vals: [["B5:C10", nl(HRS)], ["F4:G5", [["JORNADA", 8], ["VALOR/H", 30]]]], grade: "B5:D10", viva: [["D5:D10", "IF(C5>$G$4,(C5-$G$4)*$G$5,0)", "n"]],
    conf: [{ a: "D5:D10", v: ap(HRS, function (x) { return x > 8 ? (x - 8) * 30 : 0; }), fn: "IF", ref: ["$G$4", "$G$5"] }] },
  // 6 · VAZIO E MAIÚSCULAS
  { e: 5, fim: 10, t: "SÓ QUEM JOGOU: D5:D10 = SE os gols forem maiores que 0, gols × 10; senão, vazio (\"\").", keys: ["=SE(", "C5>0", ";", "C5*10", ";", "\"\"", ")"],
    cab: ["B4:D4", ["JOGADOR", "GOLS", "PONTOS"]], vals: [["B5:C10", nl(GOLS)]], grade: "B5:D10", viva: [["D5:D10", "IF(C5>0,C5*10,\"\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(GOLS, function (x) { return n(x) > 0 ? x * 10 : ""; }), fn: "IF", re: /""/ }] },
  { e: 5, fim: 10, t: "PRESENÇA: D5:D10 = SE a resposta for sim (SIM, Sim ou sim), \"✔\"; senão, vazio.", keys: ["=SE(", "C5=\"sim\"", ";\"✔\";\"\")"],
    cab: ["B4:D4", ["CONVIDADO", "RESPOSTA", "VEM?"]], vals: [["B5:C10", nl(RESP)]], grade: "B5:D10", viva: [["D5:D10", "IF(C5=\"sim\",\"✔\",\"\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(RESP, function (x) { return u.semAcento(x) === "sim" ? "✔" : ""; }), fn: "IF" }] },
  { e: 5, fim: 10, t: "SEM ZERO NA TELA: E5:E10 = SE a quantidade estiver vazia, vazio; senão, QTD × PREÇO.", keys: ["?"],
    cab: ["B4:E4", ["ITEM", "QTD", "PREÇO", "TOTAL"]], vals: [["B5:D10", QTD]], grade: "B5:E10", viva: [["E5:E10", "IF(C5=\"\",\"\",C5*D5)", "t"]],
    conf: [{ a: "E5:E10", v: ap(QTD, function (x) { return x[1] === "" ? "" : x[1] * x[2]; }), fn: "IF" }] },
  // 7 · SE DENTRO DE SE
  { e: 6, fim: 10, t: "FAIXA ETÁRIA: D5:D10 = até 12, \"CRIANÇA\"; até 17, \"ADOLESCENTE\"; acima disso, \"ADULTO\".", keys: ["=SE(", "C5<=12", ";\"CRIANÇA\";", "SE(", "C5<=17", ";\"ADOLESCENTE\";\"ADULTO\"))"],
    cab: ["B4:D4", ["NOME", "IDADE", "FAIXA"]], vals: [["B5:C10", nl(ID2)]], grade: "B5:D10", viva: [["D5:D10", "IF(C5<=12,\"CRIANÇA\",IF(C5<=17,\"ADOLESCENTE\",\"ADULTO\"))", "t"]],
    conf: [{ a: "D5:D10", v: ap(ID2, function (x) { return x <= 12 ? "CRIANÇA" : x <= 17 ? "ADOLESCENTE" : "ADULTO"; }), re: /IF\(.*IF\(/ }] },
  { e: 6, fim: 10, t: "CONCEITO: D5:D10 = 9 ou mais, \"A\"; 7 ou mais, \"B\"; abaixo disso, \"C\".", keys: ["=SE(", "C5>=9", ";\"A\";", "SE(", "…"],
    cab: ["B4:D4", ["ALUNO", "NOTA", "CONCEITO"]], vals: [["B5:C10", nl(CONC)]], grade: "B5:D10", viva: [["D5:D10", "IF(C5>=9,\"A\",IF(C5>=7,\"B\",\"C\"))", "t"]],
    conf: [{ a: "D5:D10", v: ap(CONC, function (x) { return x >= 9 ? "A" : x >= 7 ? "B" : "C"; }), re: /IF\(.*IF\(/ }] },
  { e: 6, fim: 10, t: "FRETE POR PESO: D5:D10 = até 1 kg, 10; até 5 kg, 25; acima de 5 kg, 40.", keys: ["?"],
    cab: ["B4:D4", ["PACOTE", "kg", "FRETE"]], vals: [["B5:C10", PESO.map(function (p, i) { return ["Pacote " + (i + 1), p]; })]], grade: "B5:D10", viva: [["D5:D10", "IF(C5<=1,10,IF(C5<=5,25,40))", "n"]],
    conf: [{ a: "D5:D10", v: ap(PESO, function (x) { return x <= 1 ? 10 : x <= 5 ? 25 : 40; }), re: /IF\(.*IF\(/ }] },
  // 8 · LÓGICO VIRA NÚMERO E MISTURA
  { e: 7, fim: 10, t: "PONTOS DO JOGO: E5:E10 = (PRÓ > CONTRA) × 3 + (PRÓ = CONTRA) × 1. VERDADEIRO vale 1.", keys: ["=(", "C5>D5", ")*3+(", "C5=D5", ")*1"],
    cab: ["B4:E4", ["JOGO", "PRÓ", "CONTRA", "PONTOS"]], vals: [["B5:D10", PLAC.map(function (p, i) { return ["Jogo " + (i + 1)].concat(p); })]], grade: "B5:E10", viva: [["E5:E10", "(C5>D5)*3+(C5=D5)*1", "n"]],
    conf: [{ a: "E5:E10", v: ap(PLAC, function (x) { return x[0] > x[1] ? 3 : x[0] === x[1] ? 1 : 0; }) }] },
  { e: 7, fim: 11, t: "QUANTOS PASSARAM: D5:D10 = (NOTA >= 7) × 1 e D11 = SOMA de D5:D10.", keys: ["=(", "C5>=7", ")*1", "·", "=SOMA("],
    cab: ["B4:D4", ["ALUNO", "NOTA", "PASSOU (1/0)"]], vals: [["B5:C10", nl(NOT7)], ["B11", [["TOTAL"]]]], grade: "B5:D11", viva: [["D5:D10", "(C5>=7)*1", "n"]],
    conf: [{ a: "D5:D10", v: ap(NOT7, function (x) { return x >= 7 ? 1 : 0; }) }, { a: "D11", v: 4 }] },
  { e: 7, fim: 10, t: "PAINEL DA META: D5:D10 = SE o valor estiver vazio, vazio; senão, SE atingir a META (G4, travada), \"META\"; senão, \"ABAIXO\".", keys: ["?"],
    cab: ["B4:D4", ["DIA", "VALOR", "STATUS"]], vals: [["B5:C10", MIX.map(function (x, i) { return ["Dia " + (i + 1), x]; })], ["F4:G4", [["META", 50]]]], grade: "B5:D10", viva: [["D5:D10", "IF(C5=\"\",\"\",IF(C5>=$G$4,\"META\",\"ABAIXO\"))", "t"]],
    conf: [{ a: "D5:D10", v: ap(MIX, function (x) { return x === "" ? "" : x >= 50 ? "META" : "ABAIXO"; }), re: /IF\(.*IF\(/, ref: "$G$4" }] }
];
if (PALCO.teste) PALCO.teste.pista8 = { OBST: OBST };

return {
  cod: 8, obst: OBST,
  estacoes: ["REVISÃO: & E $", "COMPARAÇÕES", "A FRONTEIRA", "SE SIMPLES", "SE COM CONTA E LIMITE", "VAZIO E MAIÚSCULAS", "SE DENTRO DE SE", "LÓGICO VIRA NÚMERO"],
  emo: ["🔗", "⚖️", "🚧", "🔀", "🧮", "🔇", "🧩", "🔢"],
  aviso: { ic: "🎻", t: "Desafio A ORQUESTRA DE UMA PLANILHA SÓ", d: "Agora é com você: a orquestra do coreto toca sem parar e cada músico entra, cala e muda de força pelas regras de SE que você escrever na partitura.",
    msg: "Próxima parada: o desafio A Orquestra de uma Planilha Só (🎧 use fone). Depois, a Reflexão." }
};
