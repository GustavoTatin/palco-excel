// PALCO EXCEL · Encontro 15 · PISTA NINJA DE LÓGICA, ERROS E AUDITORIA (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// As luzes vivas usam só SE/E/OU/NÃO/SEERRO (as funções novas dentro da formatação condicional dependem da versão do Excel); a conferência exige a função da estação.
var u = PALCO.motor.u;
var NOMES = ["Ana", "Bia", "Caio", "Davi", "Eva", "Gil"];
function nl(v) { return v.map(function (x, i) { return [NOMES[i]].concat(x); }); }
function ap(v, f) { return function (i) { return f(v[i], i); }; }
function n0(x) { return typeof x === "number" ? x : x === "" || x == null ? 0 : NaN; }
function div(a, b) { var x = n0(a), y = n0(b); return isNaN(x) || isNaN(y) || y === 0 ? null : x / y; }

var NF = [[8, 2], [6.5, 1], [9, 5], [7, 3], [5, 0], [7.5, 4]];
var CMP = [[250, "COMUM"], [120, "VIP"], [80, "COMUM"], [200, "COMUM"], [310, "VIP"], [199, "COMUM"]];
var EST = [[12, 10, "OK"], [4, 10, "OK"], [30, 20, "VENCIDO"], [10, 10, "OK"], [2, 5, "VENCIDO"], [25, 15, "OK"]];
var PG = ["PAGO", "ABERTO", "PAGO", "ATRASADO", "pago", "ABERTO"];
var CLI = [["EM DIA", "NÃO"], ["ATRASADO", "NÃO"], ["EM DIA", "SIM"], ["EM DIA", "NÃO"], ["ATRASADO", "SIM"], ["EM DIA", "NÃO"]];
var OBS = ["Entregue", "", "Avariado", "", "Entregue", "Faltou 1"];
var DIA = ["SEGUNDA", "SÁBADO", "QUARTA", "DOMINGO", "SEXTA", "SÁBADO"];
var FRT = [[150, "SP"], [80, "SP"], [300, "RJ"], [100, "SP"], [99, "SP"], [120, "MG"]];
var NOT = [9.5, 7, 6.9, 5, 3, 8.5], IDA = [8, 12, 17, 18, 59, 60], VND = [1500, 3000, 900, 5200, 2999, 0];
var SET = ["ADM", "TI", "RH", "LOG", "TI", "MKT"], DSN = [1, 7, 3, 9, 6, 2], CUP = ["NATAL10", "FRETE", "VIP20", "XYZ", "VIP20", ""];
var MED = [[1200, 10], [800, 0], [450, 3], [0, 0], [990, 9], [300, "?"]], META = [[90, 100], [120, 100], [50, 0], [0, 80], [75, 50], [30, ""]];
var LIT = [[500, 4], [320, "FALHA"], [600, 5], [150, 0], [280, 3.5], [90, ""]];
var TAB = [["P-10", 12.5], ["P-20", 8], ["P-30", 30], ["P-40", 4.75]], PED = ["P-20", "P-55", "P-10", "P-40", "P-99", "P-30"];
var FUN = [["M-1001", "Marta"], ["M-1002", "Rui"], ["M-1003", "Lia"], ["M-1004", "Téo"]], MAT = ["M-1003", "M-1010", "M-1001", "M-1004", "M-1002", "M-2000"];
var QTP = [["P-30", 2], ["P-77", 5], ["P-20", 3], ["P-10", 1], ["P-12", 4], ["P-40", 6]];
var ITM = [["Cabo", 3, 12], ["Plug", 10, 2.5], ["Fita", 4, 6], ["Chave", 2, 18], ["Lixa", 8, 1.5], ["Cola", 5, 7]];
var PRV = [[6, 8], [9, 7], [5, 5], [10, 6], [7.5, 8.5], [4, 9]], PSO = [["Mala A", 18], ["Mala B", 23], ["Mala C", 9], ["Mala D", 31]];
function prc(c) { var t = TAB.filter(function (l) { return l[0] === c; })[0]; return t ? t[1] : null; }
function conc(x) { return x >= 9 ? "A" : x >= 7 ? "B" : x >= 5 ? "C" : "D"; }
function faixa(x) { return x >= 60 ? "IDOSO" : x >= 18 ? "ADULTO" : x >= 12 ? "JOVEM" : "CRIANÇA"; }
function com(x) { return x >= 5000 ? 0.1 : x >= 3000 ? 0.07 : x >= 1000 ? 0.05 : 0; }
var SNOME = { ADM: "Administração", TI: "Tecnologia", RH: "Pessoas" }, DNOME = ["DOMINGO", "SEGUNDA", "TERÇA", "QUARTA", "QUINTA", "SEXTA", "SÁBADO"], CPCT = { NATAL10: 0.1, VIP20: 0.2 };

var OBST = [
  // 1 · E E OU
  { e: 0, fim: 10, t: "APROVADO? E5:E10 = NOTA no mínimo 7 E FALTAS no máximo 3.", keys: ["=E(", "C5>=7", ";", "D5<=3", ")"],
    cab: ["B4:E4", ["ALUNO", "NOTA", "FALTAS", "APROVADO?"]], vals: [["B5:D10", nl(NF)]], grade: "B5:E10", viva: [["E5:E10", "AND(C5>=7,D5<=3)", "t"]],
    conf: [{ a: "E5:E10", v: ap(NF, function (x) { return x[0] >= 7 && x[1] <= 3; }), fn: "AND" }] },
  { e: 0, fim: 10, t: "GANHA BRINDE? E5:E10 = COMPRA acima de 200 OU cliente VIP.", keys: ["=OU(", "C5>200", ";", "…", ")"],
    cab: ["B4:E4", ["CLIENTE", "COMPRA", "TIPO", "BRINDE?"]], vals: [["B5:D10", nl(CMP)]], grade: "B5:E10", viva: [["E5:E10", "OR(C5>200,D5=\"VIP\")", "t"]],
    conf: [{ a: "E5:E10", v: ap(CMP, function (x) { return x[0] > 200 || x[1] === "VIP"; }), fn: "OR" }] },
  { e: 0, fim: 10, t: "REPOR? F5:F10 = ESTOQUE abaixo do MÍNIMO OU VALIDADE = VENCIDO.", keys: ["?"],
    cab: ["B4:F4", ["ITEM", "ESTOQUE", "MÍNIMO", "VALIDADE", "REPOR?"]], vals: [["B5:E10", nl(EST)]], grade: "B5:F10", viva: [["F5:F10", "OR(C5<D5,E5=\"VENCIDO\")", "t"]],
    conf: [{ a: "F5:F10", v: ap(EST, function (x) { return x[0] < x[1] || x[2] === "VENCIDO"; }), fn: "OR" }] },
  // 2 · NÃO
  { e: 1, fim: 10, t: "PENDENTE? D5:D10 = NÃO está PAGO (o Excel não liga para maiúsculas).", keys: ["=NÃO(", "C5=\"PAGO\"", ")"],
    cab: ["B4:D4", ["CLIENTE", "SITUAÇÃO", "PENDENTE?"]], vals: [["B5:C10", nl(PG.map(function (x) { return [x]; }))]], grade: "B5:D10", viva: [["D5:D10", "NOT(C5=\"PAGO\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(PG, function (x) { return x.toUpperCase() !== "PAGO"; }), fn: "NOT" }] },
  { e: 1, fim: 10, t: "LIBERADO? E5:E10 = NÃO( OU( atrasado ; bloqueado ) ): nem atraso, nem bloqueio.", keys: ["=NÃO(", "OU(", "C5=\"ATRASADO\"", ";", "D5=\"SIM\"", "))"],
    cab: ["B4:E4", ["CLIENTE", "PAGAMENTO", "BLOQUEADO", "LIBERADO?"]], vals: [["B5:D10", nl(CLI)]], grade: "B5:E10", viva: [["E5:E10", "NOT(OR(C5=\"ATRASADO\",D5=\"SIM\"))", "t"]],
    conf: [{ a: "E5:E10", v: ap(CLI, function (x) { return !(x[0] === "ATRASADO" || x[1] === "SIM"); }), fn: ["NOT", "OR"] }] },
  { e: 1, fim: 10, t: "TEM OBSERVAÇÃO? D5:D10 = a célula da OBS NÃO está vazia (vazio é \"\").", keys: ["?"],
    cab: ["B4:D4", ["PEDIDO", "OBS", "TEM OBS?"]], vals: [["B5:C10", nl(OBS.map(function (x) { return [x]; }))]], grade: "B5:D10", viva: [["D5:D10", "NOT(C5=\"\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(OBS, function (x) { return x !== ""; }), fn: "NOT" }] },
  // 3 · SE COM E / OU
  { e: 2, fim: 10, t: "SITUAÇÃO: E5:E10 = SE( E(NOTA>=7; FALTAS<=3) ; \"APROVADO\" ; \"REPROVADO\" ).", keys: ["=SE(", "E(C5>=7;D5<=3)", ";\"APROVADO\"", ";\"REPROVADO\")"],
    cab: ["B4:E4", ["ALUNO", "NOTA", "FALTAS", "SITUAÇÃO"]], vals: [["B5:D10", nl(NF)]], grade: "B5:E10", viva: [["E5:E10", "IF(AND(C5>=7,D5<=3),\"APROVADO\",\"REPROVADO\")", "t"]],
    conf: [{ a: "E5:E10", v: ap(NF, function (x) { return x[0] >= 7 && x[1] <= 3 ? "APROVADO" : "REPROVADO"; }), fn: ["IF", "AND"] }] },
  { e: 2, fim: 10, t: "ESCALA: D5:D10 = FOLGA se o dia for SÁBADO OU DOMINGO, senão TRABALHO.", keys: ["=SE(", "OU(…)", ";\"FOLGA\"", ";\"TRABALHO\")"],
    cab: ["B4:D4", ["FUNCIONÁRIO", "DIA", "ESCALA"]], vals: [["B5:C10", nl(DIA.map(function (x) { return [x]; }))]], grade: "B5:D10", viva: [["D5:D10", "IF(OR(C5=\"SÁBADO\",C5=\"DOMINGO\"),\"FOLGA\",\"TRABALHO\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(DIA, function (x) { return x === "SÁBADO" || x === "DOMINGO" ? "FOLGA" : "TRABALHO"; }), fn: ["IF", "OR"] }] },
  { e: 2, fim: 10, t: "FRETE: E5:E10 = 0 quando a COMPRA é de 100 ou mais E o ESTADO é SP; senão 15.", keys: ["?"],
    cab: ["B4:E4", ["CLIENTE", "COMPRA", "ESTADO", "FRETE"]], vals: [["B5:D10", nl(FRT)]], grade: "B5:E10", viva: [["E5:E10", "IF(AND(C5>=100,D5=\"SP\"),0,15)", "n"]],
    conf: [{ a: "E5:E10", v: ap(FRT, function (x) { return x[0] >= 100 && x[1] === "SP" ? 0 : 15; }), fn: ["IF", "AND"] }] },
  // 4 · SES
  { e: 3, fim: 10, t: "CONCEITO com SES: 9 ou mais A, 7 ou mais B, 5 ou mais C, senão D (VERDADEIRO no fim).", keys: ["=SES(", "C5>=9;\"A\"", ";C5>=7;\"B\"", ";C5>=5;\"C\"", ";VERDADEIRO;\"D\")"],
    cab: ["B4:D4", ["ALUNO", "NOTA", "CONCEITO"]], vals: [["B5:C10", nl(NOT.map(function (x) { return [x]; }))]], grade: "B5:D10",
    viva: [["D5:D10", "IF(C5>=9,\"A\",IF(C5>=7,\"B\",IF(C5>=5,\"C\",\"D\")))", "t"]], conf: [{ a: "D5:D10", v: ap(NOT, conc), fn: "IFS" }] },
  { e: 3, fim: 10, t: "FAIXA com SES: 60 ou mais IDOSO, 18 ou mais ADULTO, 12 ou mais JOVEM, senão CRIANÇA.", keys: ["=SES(", "C5>=60;\"IDOSO\"", ";…;", "VERDADEIRO;\"CRIANÇA\")"],
    cab: ["B4:D4", ["NOME", "IDADE", "FAIXA"]], vals: [["B5:C10", nl(IDA.map(function (x) { return [x]; }))]], grade: "B5:D10",
    viva: [["D5:D10", "IF(C5>=60,\"IDOSO\",IF(C5>=18,\"ADULTO\",IF(C5>=12,\"JOVEM\",\"CRIANÇA\")))", "t"]], conf: [{ a: "D5:D10", v: ap(IDA, faixa), fn: "IFS" }] },
  { e: 3, fim: 10, t: "COMISSÃO com SES: 5000 ou mais 10%, 3000 ou mais 7%, 1000 ou mais 5%, senão 0%.", keys: ["?"],
    cab: ["B4:D4", ["VENDEDOR", "VENDA", "COMISSÃO"]], vals: [["B5:C10", nl(VND.map(function (x) { return [x]; }))]], nf: [["D5:D10", "0%"]], grade: "B5:D10",
    viva: [["D5:D10", "IF(C5>=5000,0.1,IF(C5>=3000,0.07,IF(C5>=1000,0.05,0)))", "n"]], conf: [{ a: "D5:D10", v: ap(VND, com), fn: "IFS" }] },
  // 5 · PARÂMETRO
  { e: 4, fim: 10, t: "SETOR com PARÂMETRO: ADM Administração, TI Tecnologia, RH Pessoas, senão OUTRO.", keys: ["=PARÂMETRO(", "C5", ";\"ADM\";\"Administração\"", ";…;", "\"OUTRO\")"],
    cab: ["B4:D4", ["FUNCIONÁRIO", "CÓDIGO", "SETOR"]], vals: [["B5:C10", nl(SET.map(function (x) { return [x]; }))]], grade: "B5:D10",
    viva: [["D5:D10", "IF(C5=\"ADM\",\"Administração\",IF(C5=\"TI\",\"Tecnologia\",IF(C5=\"RH\",\"Pessoas\",\"OUTRO\")))", "t"]],
    conf: [{ a: "D5:D10", v: ap(SET, function (x) { return SNOME[x] || "OUTRO"; }), fn: "SWITCH" }] },
  { e: 4, fim: 10, t: "DIA com PARÂMETRO: 1 DOMINGO … 7 SÁBADO, senão INVÁLIDO (o código é número, sem aspas).", keys: ["=PARÂMETRO(", "C5", ";1;\"DOMINGO\"", ";…;", "\"INVÁLIDO\")"],
    cab: ["B4:D4", ["REGISTRO", "Nº DO DIA", "DIA"]], vals: [["B5:C10", nl(DSN.map(function (x) { return [x]; }))]], grade: "B5:D10",
    viva: [["D5:D10", "IF(AND(C5>=1,C5<=7),CHOOSE(C5,\"DOMINGO\",\"SEGUNDA\",\"TERÇA\",\"QUARTA\",\"QUINTA\",\"SEXTA\",\"SÁBADO\"),\"INVÁLIDO\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(DSN, function (x) { return x >= 1 && x <= 7 ? DNOME[x - 1] : "INVÁLIDO"; }), fn: "SWITCH" }] },
  { e: 4, fim: 10, t: "DESCONTO com PARÂMETRO: NATAL10 10%, VIP20 20%, qualquer outro cupom 0%.", keys: ["?"],
    cab: ["B4:D4", ["CLIENTE", "CUPOM", "DESCONTO"]], vals: [["B5:C10", nl(CUP.map(function (x) { return [x]; }))]], nf: [["D5:D10", "0%"]], grade: "B5:D10",
    viva: [["D5:D10", "IF(C5=\"NATAL10\",0.1,IF(C5=\"VIP20\",0.2,0))", "n"]], conf: [{ a: "D5:D10", v: ap(CUP, function (x) { return CPCT[x] || 0; }), fn: "SWITCH" }] },
  // 6 · SEERRO
  { e: 5, fim: 10, t: "PREÇO MÉDIO: E5:E10 = TOTAL ÷ QTD; se der erro, SEM VENDAS.", keys: ["=SEERRO(", "C5/D5", ";\"SEM VENDAS\")"],
    cab: ["B4:E4", ["PRODUTO", "TOTAL (R$)", "QTD", "PREÇO MÉDIO"]], vals: [["B5:D10", nl(MED)]], nf: [["E5:E10", "0.00"]], grade: "B5:E10", viva: [["E5:E10", "IFERROR(C5/D5,\"SEM VENDAS\")", "t"]],
    conf: [{ a: "E5:E10", v: ap(MED, function (x) { var d = div(x[0], x[1]); return d == null ? "SEM VENDAS" : d; }), fn: "IFERROR" }] },
  { e: 5, fim: 10, t: "ATINGIU: E5:E10 = REALIZADO ÷ META em %, e 0 quando a meta for zero ou vazia.", keys: ["=SEERRO(", "C5/D5", ";0)"],
    cab: ["B4:E4", ["EQUIPE", "REALIZADO", "META", "ATINGIU"]], vals: [["B5:D10", nl(META)]], nf: [["E5:E10", "0%"]], grade: "B5:E10", viva: [["E5:E10", "IFERROR(C5/D5,0)", "n"]],
    conf: [{ a: "E5:E10", v: ap(META, function (x) { var d = div(x[0], x[1]); return d == null ? 0 : d; }), fn: "IFERROR" }] },
  { e: 5, fim: 10, t: "CONSUMO: E5:E10 = KM ÷ LITROS; sensor ruim (zero, vazio ou texto) mostra CONFERIR.", keys: ["?"],
    cab: ["B4:E4", ["CARRO", "KM", "LITROS", "KM POR LITRO"]], vals: [["B5:D10", nl(LIT)]], nf: [["E5:E10", "0.0"]], grade: "B5:E10", viva: [["E5:E10", "IFERROR(C5/D5,\"CONFERIR\")", "t"]],
    conf: [{ a: "E5:E10", v: ap(LIT, function (x) { var d = div(x[0], x[1]); return d == null ? "CONFERIR" : d; }), fn: "IFERROR" }] },
  // 7 · SENÃODISP
  { e: 6, fim: 10, t: "PREÇO: C5:C10 = PROCX do código na tabela G5:H8 (travada); não achou, SEM CADASTRO.", keys: ["=SENÃODISP(", "PROCX(B5;$G$5:$G$8;$H$5:$H$8)", ";\"SEM CADASTRO\")"],
    cab: ["B4:C4", ["CÓDIGO", "PREÇO"]], vals: [["B5:B10", PED.map(function (x) { return [x]; })], ["G4:H8", [["CÓDIGO", "PREÇO"]].concat(TAB)]], grade: "B5:C10",
    viva: [["C5:C10", "IFERROR(VLOOKUP(B5,$G$5:$H$8,2,FALSE),\"SEM CADASTRO\")", "t"]],
    conf: [{ a: "C5:C10", v: ap(PED, function (x) { var p = prc(x); return p == null ? "SEM CADASTRO" : p; }), fn: ["IFNA", "XLOOKUP"], ref: ["$G$5:$G$8", "$H$5:$H$8"] }] },
  { e: 6, fim: 10, t: "FUNCIONÁRIO: C5:C10 = nome pela MATRÍCULA (tabela G5:H8); não achou, NÃO ENCONTRADO.", keys: ["=SENÃODISP(", "PROCX(…)", ";\"NÃO ENCONTRADO\")"],
    cab: ["B4:C4", ["MATRÍCULA", "NOME"]], vals: [["B5:B10", MAT.map(function (x) { return [x]; })], ["G4:H8", [["MATRÍCULA", "NOME"]].concat(FUN)]], grade: "B5:C10",
    viva: [["C5:C10", "IFERROR(VLOOKUP(B5,$G$5:$H$8,2,FALSE),\"NÃO ENCONTRADO\")", "t"]],
    conf: [{ a: "C5:C10", v: ap(MAT, function (x) { var f = FUN.filter(function (l) { return l[0] === x; })[0]; return f ? f[1] : "NÃO ENCONTRADO"; }), fn: ["IFNA", "XLOOKUP"] }] },
  { e: 6, fim: 10, t: "TOTAL: D5:D10 = preço da tabela G5:H8 (0 se não achar, com SENÃODISP) × QTD.", keys: ["?"],
    cab: ["B4:D4", ["CÓDIGO", "QTD", "TOTAL"]], vals: [["B5:C10", QTP], ["G4:H8", [["CÓDIGO", "PREÇO"]].concat(TAB)]], nf: [["D5:D10", "0.00"]], grade: "B5:D10",
    viva: [["D5:D10", "IFERROR(VLOOKUP(B5,$G$5:$H$8,2,FALSE),0)*C5", "n"]],
    conf: [{ a: "D5:D10", v: ap(QTP, function (x) { return (prc(x[0]) || 0) * x[1]; }), fn: ["IFNA", "XLOOKUP"] }] },
  // 8 · AUDITORIA
  { e: 7, fim: 10, t: "UM NÚMERO DIGITADO: em E5:E10 (=C×D) alguém digitou um valor. Ache com Ctrl+` e deixe só contas.", keys: ["Ctrl+`", "…", "=C5*D5"],
    cab: ["B4:E4", ["ITEM", "QTD", "PREÇO", "TOTAL"]], vals: [["B5:D10", ITM]], nf: [["E5:E10", "0.00"]], grade: "B5:E10", viva: [["E5:E10", "C5*D5", "n"]],
    monta: async function (H) { H.r("E5:E10").formulas = ITM.map(function (x, i) { var l = 5 + i + H.off; return [i === 4 ? 10 : "=C" + l + "*D" + l]; }); },
    conf: [{ a: "E5:E10", v: ap(ITM, function (x) { return x[1] * x[2]; }) }] },
  { e: 7, fim: 10, t: "A ORDEM DA CONTA: E5:E10 = =C5+D5/2 está errado. A média das provas é (C5+D5)/2 (use Avaliar Fórmula).", keys: ["Avaliar Fórmula", "…", "=(C5+D5)/2"],
    cab: ["B4:E4", ["ALUNO", "PROVA 1", "PROVA 2", "MÉDIA"]], vals: [["B5:D10", nl(PRV)]], nf: [["E5:E10", "0.00"]], grade: "B5:E10", viva: [["E5:E10", "(C5+D5)/2", "n"]],
    monta: async function (H) { H.r("E5:E10").formulas = PRV.map(function (x, i) { var l = 5 + i + H.off; return ["=C" + l + "+D" + l + "/2"]; }); },
    conf: [{ a: "E5:E10", v: ap(PRV, function (x) { return (x[0] + x[1]) / 2; }), re: /\(C\d+\+D\d+\)\/2/ }] },
  { e: 7, fim: 10, t: "O TOTAL QUE SE SOMA: C9 tem referência circular. Conserte o TOTAL das malas.", keys: ["?"],
    cab: ["B4:C4", ["MALA", "PESO (kg)"]], vals: [["B5:C8", PSO], ["B9", [["TOTAL"]]]], grade: "B5:C9",
    monta: async function (H) { H.r("C9").formulas = [["=SUM(" + u.desloca("C5:C9", H.off) + ")"]]; },
    conf: [{ a: "C9", v: 81, fn: "SUM", re: /SUM\(C\d+:C\d+\)/ }] }
];
if (PALCO.teste) PALCO.teste.pista15 = { OBST: OBST };

return {
  cod: 15, obst: OBST,
  estacoes: ["E E OU", "NÃO", "SE COM E / OU", "SES", "PARÂMETRO", "SEERRO", "SENÃODISP", "AUDITORIA"],
  emo: ["🔗", "🔄", "🔀", "🪜", "🎛️", "🩹", "🔎", "🕵️"],
  regra: "Cada obstáculo pede a função da estação. As luzes acendem verde quando a sua fórmula dá o resultado certo; a conferência também olha se você usou a função pedida.",
  aviso: { ic: "✈️", t: "Desafio: O VOO DE TESTE", d: "O Seu Dirceu deixou o computador de bordo do Andorinha cheio de defeitos. Você audita e conserta cada sistema, e o PALCO voa com ele: se o painel errar, o voo não fecha.",
    msg: "Próxima parada: o desafio O Voo de Teste (🎧 use fone). Depois, a Reflexão." }
};
