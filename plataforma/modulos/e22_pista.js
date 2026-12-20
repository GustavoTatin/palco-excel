// PALCO EXCEL · Encontro 22 · PISTA NINJA DO DINHEIRO NO TEMPO (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// Cada obstáculo monta os dados em B4:C (ITEM, VALOR) e a resposta vai em E5 (fluxos de VPL e TIR em B7:C13).
// A luz viva compara E5 com a conta certa; a conferência exige FÓRMULA com a função da estação e o valor certo.
// sol = a resposta em português (só para o guia do professor).
var u = PALCO.motor.u;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function pmt(r, n, pv, fv, t) { fv = fv || 0; t = t || 0; if (!r) return -(pv + fv) / n; var q = Math.pow(1 + r, n); return -(r * (pv * q + fv)) / ((1 + r * t) * (q - 1)); }
function pv(r, n, p, fv, t) { fv = fv || 0; t = t || 0; if (!r) return -(fv + p * n); var q = Math.pow(1 + r, n); return -(fv + p * (1 + r * t) * (q - 1) / r) / q; }
function fv(r, n, p, v, t) { v = v || 0; t = t || 0; if (!r) return -(v + p * n); var q = Math.pow(1 + r, n); return -(v * q + p * (1 + r * t) * (q - 1) / r); }
function nper(r, p, v, f, t) { f = f || 0; t = t || 0; if (!r) return -(v + f) / p; var a = p * (1 + r * t); return Math.log((a - f * r) / (a + v * r)) / Math.log(1 + r); }
function rate(n, p, v, f) { f = f || 0; var r = 0.01; for (var i = 0; i < 200; i++) { var y = pv(r, n, p, f) - v, h = 1e-7, d = (pv(r + h, n, p, f) - pv(r - h, n, p, f)) / (2 * h); var r2 = r - y / d; if (Math.abs(r2 - r) < 1e-13) return r2; r = r2; } return r; }
function ipmt(r, per, n, v) { var p = pmt(r, n, v); return fv(r, per - 1, p, v) * r; }
function ppmt(r, per, n, v) { return pmt(r, n, v) - ipmt(r, per, n, v); }
function npv(r, L) { return L.reduce(function (s, x, i) { return s + x / Math.pow(1 + r, i + 1); }, 0); }
function irr(L) { var r = 0.1; for (var i = 0; i < 200; i++) { var y = 0, d = 0; L.forEach(function (x, t) { y += x / Math.pow(1 + r, t); d -= t * x / Math.pow(1 + r, t + 1); }); var r2 = r - y / d; if (Math.abs(r2 - r) < 1e-13) return r2; r = r2; } return r; }
var MOEDA = "#,##0.00", PCT = "0.00%";
var NF = { "%": PCT, "R$": MOEDA, "n": "0" };
// um obstáculo: L = [[ITEM, valor, tipo]], E = valor certo, fns = funções em inglês, expr = conta em inglês para a luz viva, tol, opc.fluxo = [[ANO, FLUXO]]
function ob(e, t, keys, L, E, fns, expr, sol, opc) {
  opc = opc || {};
  var vals = [["B5:C" + (4 + L.length), L.map(function (l) { return [l[0], l[1]]; })]], nf = L.map(function (l, i) { return ["C" + (5 + i), NF[l[2] || "R$"]]; });
  if (opc.fluxo) { var n = opc.fluxo.length; vals.push(["B7:C7", [["ANO", "FLUXO"]]]); vals.push(["B8:C" + (7 + n), opc.fluxo]); nf.push(["C8:C" + (7 + n), MOEDA]); }
  nf.push(["E5", opc.nfE || MOEDA]);
  var tol = opc.tol == null ? 0.005 : opc.tol;
  return { e: e, fim: opc.fluxo ? 8 + opc.fluxo.length : 9, t: t, keys: keys, sol: sol, E: E, x: expr, cab: ["B4:E4", ["ITEM", "VALOR", "", "RESPOSTA"]], vals: vals, nf: nf, alvo: "E5", foco: "E5",
    monta: async function (H) { H.r("C5:C" + (4 + L.length)).format.fill.color = "#EAF2F8"; if (opc.fluxo) H.r("B7:C7").format.font.bold = true; H.viva("E5", expr, "n"); },
    conf: [{ a: "E5", fn: fns, ok: function (r) { var v = r.values[0][0]; return typeof v === "number" && Math.abs(v - E) <= tol; } }] };
}
var R6 = 1e-6;
var F8a = [[0, -30000], [1, 9000], [2, 11000], [3, 12000], [4, 10000]], F8b = [[0, -80000], [1, 20000], [2, 25000], [3, 30000], [4, 30000], [5, 15000]], F8c = [[0, -12000], [1, 2500], [2, 3500], [3, 4500], [4, 5000]];
function fl(F) { return F.map(function (l) { return l[1]; }); }
var OBST = [
  // 1 · PGTO
  ob(0, "A PARCELA: 12.000 em 24 vezes a 2% ao mês. E5 = a parcela (PGTO, com o valor negativo).", ["=PGTO(", "C6;C7;", "-C5)"], [["VALOR FINANCIADO", 12000], ["TAXA AO MÊS", 0.02, "%"], ["PARCELAS", 24, "n"]],
    pmt(0.02, 24, -12000), "PMT", "PMT(C6,C7,-C5)", "=PGTO(C6;C7;-C5)"),
  ob(0, "O CARRO: 50.000 em 60 parcelas a 1,1% ao mês. E5 = a parcela.", ["=PGTO(", "…;-C5)"], [["VALOR FINANCIADO", 50000], ["TAXA AO MÊS", 0.011, "%"], ["PARCELAS", 60, "n"]],
    pmt(0.011, 60, -50000), "PMT", "PMT(C6,C7,-C5)", "=PGTO(C6;C7;-C5)"),
  ob(0, "O CELULAR: 3.600 em 10 vezes a 3,5% ao mês. E5 = a parcela que o cliente paga.", ["?"], [["PREÇO", 3600], ["TAXA AO MÊS", 0.035, "%"], ["VEZES", 10, "n"]],
    pmt(0.035, 10, -3600), "PMT", "PMT(C6,C7,-C5)", "=PGTO(C6;C7;-C5)"),
  // 2 · TAXA AO ANO E PRAZO EM ANOS
  ob(1, "AO ANO VIRA AO MÊS: 80.000 a 12% ao ano por 5 anos. E5 = a parcela MENSAL (C6/12 e C7*12).", ["=PGTO(", "C6/12;", "C7*12;", "-C5)"], [["VALOR FINANCIADO", 80000], ["TAXA AO ANO", 0.12, "%"], ["PRAZO EM ANOS", 5, "n"]],
    pmt(0.01, 60, -80000), "PMT", "PMT(C6/12,C7*12,-C5)", "=PGTO(C6/12;C7*12;-C5)"),
  ob(1, "O APARTAMENTO: 150.000 a 9,6% ao ano em 10 anos. E5 = a parcela mensal.", ["=PGTO(", "…/12;", "…*12;", "-C5)"], [["VALOR FINANCIADO", 150000], ["TAXA AO ANO", 0.096, "%"], ["PRAZO EM ANOS", 10, "n"]],
    pmt(0.008, 120, -150000), "PMT", "PMT(C6/12,C7*12,-C5)", "=PGTO(C6/12;C7*12;-C5)"),
  ob(1, "O QUANTO CABE AO ANO: com 1.200 por mês, a 18% ao ano, por 4 anos. E5 = quanto dá para financiar (VP, tudo em meses).", ["?"], [["PARCELA MENSAL", 1200], ["TAXA AO ANO", 0.18, "%"], ["PRAZO EM ANOS", 4, "n"]],
    pv(0.015, 48, -1200), "PV", "PV(C6/12,C7*12,-C5)", "=VP(C6/12;C7*12;-C5)"),
  // 3 · VP
  ob(2, "QUANTO DÁ PARA PEGAR: parcela de 800, a 1,5% ao mês, em 36 vezes. E5 = o valor que dá para financiar (VP).", ["=VP(", "C6;C7;", "-C5)"], [["PARCELA QUE CABE", 800], ["TAXA AO MÊS", 0.015, "%"], ["PARCELAS", 36, "n"]],
    pv(0.015, 36, -800), "PV", "PV(C6,C7,-C5)", "=VP(C6;C7;-C5)"),
  ob(2, "A CASA PRÓPRIA: parcela de 2.000, a 0,9% ao mês, em 120 vezes. E5 = o valor presente.", ["=VP(", "…;-C5)"], [["PARCELA", 2000], ["TAXA AO MÊS", 0.009, "%"], ["PARCELAS", 120, "n"]],
    pv(0.009, 120, -2000), "PV", "PV(C6,C7,-C5)", "=VP(C6;C7;-C5)"),
  ob(2, "O PRÊMIO: você vai receber 50.000 daqui a 5 anos; o dinheiro rende 10% ao ano. E5 = quanto esse prêmio vale HOJE (VP sem parcela, só o valor futuro).", ["?"], [["VALOR FUTURO", 50000], ["TAXA AO ANO", 0.1, "%"], ["ANOS", 5, "n"]],
    pv(0.1, 5, 0, -50000), "PV", "PV(C6,C7,0,-C5)", "=VP(C6;C7;0;-C5)"),
  // 4 · VF
  ob(3, "O COFRINHO: 300 por mês, rendendo 1% ao mês, por 12 meses. E5 = quanto terá no fim (VF).", ["=VF(", "C6;C7;", "-C5)"], [["DEPÓSITO MENSAL", 300], ["RENDE AO MÊS", 0.01, "%"], ["MESES", 12, "n"]],
    fv(0.01, 12, -300), "FV", "FV(C6,C7,-C5)", "=VF(C6;C7;-C5)"),
  ob(3, "COM SALDO: 500 por mês, a 0,7% ao mês, por 60 meses, e 2.000 já guardados. E5 = o saldo final.", ["=VF(", "C6;C7;", "-C5;", "-C8)"], [["DEPÓSITO MENSAL", 500], ["RENDE AO MÊS", 0.007, "%"], ["MESES", 60, "n"], ["SALDO INICIAL", 2000]],
    fv(0.007, 60, -500, -2000), "FV", "FV(C6,C7,-C5,-C8)", "=VF(C6;C7;-C5;-C8)"),
  ob(3, "NO INÍCIO DO MÊS: 250 por mês depositados no DIA 1, a 0,8% ao mês, por 36 meses. E5 = o saldo final (tipo 1).", ["?"], [["DEPÓSITO MENSAL", 250], ["RENDE AO MÊS", 0.008, "%"], ["MESES", 36, "n"]],
    fv(0.008, 36, -250, 0, 1), "FV", "FV(C6,C7,-C5,0,1)", "=VF(C6;C7;-C5;0;1)"),
  // 5 · NPER
  ob(4, "QUANDO ACABA: dívida de 5.000, pagando 400 por mês a 3% ao mês. E5 = o número de parcelas (NPER).", ["=NPER(", "C7;-C6;", "C5)"], [["DÍVIDA", 5000], ["PAGAMENTO POR MÊS", 400], ["JUROS AO MÊS", 0.03, "%"]],
    nper(0.03, -400, 5000), "NPER", "NPER(C7,-C6,C5)", "=NPER(C7;-C6;C5)", { tol: R6, nfE: "0.00" }),
  ob(4, "MESES INTEIROS: dívida de 12.000, pagando 650 por mês a 2,5%. E5 = em quantos MESES acaba (arredondado para cima).", ["=ARREDONDAR.PARA.CIMA(", "NPER(…);", "0)"], [["DÍVIDA", 12000], ["PAGAMENTO POR MÊS", 650], ["JUROS AO MÊS", 0.025, "%"]],
    Math.ceil(nper(0.025, -650, 12000)), ["NPER", "ROUNDUP"], "ROUNDUP(NPER(C7,-C6,C5),0)", "=ARREDONDAR.PARA.CIMA(NPER(C7;-C6;C5);0)", { tol: 1e-9, nfE: "0" }),
  ob(4, "A META: juntar 20.000 depositando 700 por mês, rendendo 0,9%. E5 = em quantos meses (inteiro, para cima).", ["?"], [["META", 20000], ["DEPÓSITO MENSAL", 700], ["RENDE AO MÊS", 0.009, "%"]],
    Math.ceil(nper(0.009, -700, 0, 20000)), ["NPER", "ROUNDUP"], "ROUNDUP(NPER(C7,-C6,0,C5),0)", "=ARREDONDAR.PARA.CIMA(NPER(C7;-C6;0;C5);0)", { tol: 1e-9, nfE: "0" }),
  // 6 · TAXA
  ob(5, "O SEM JUROS: 3.000 à vista ou 10 x 345. E5 = a taxa ao mês escondida (TAXA).", ["=TAXA(", "C7;-C6;", "C5)"], [["PREÇO À VISTA", 3000], ["PARCELA", 345], ["Nº DE PARCELAS", 10, "n"]],
    rate(10, -345, 3000), "RATE", "RATE(C7,-C6,C5)", "=TAXA(C7;-C6;C5)", { tol: R6, nfE: PCT }),
  ob(5, "A MOTO: 20.000 financiados em 24 x 1.050. E5 = a taxa ao mês do financiamento.", ["=TAXA(", "…;-C6;", "C5)"], [["VALOR FINANCIADO", 20000], ["PARCELA", 1050], ["Nº DE PARCELAS", 24, "n"]],
    rate(24, -1050, 20000), "RATE", "RATE(C7,-C6,C5)", "=TAXA(C7;-C6;C5)", { tol: R6, nfE: PCT }),
  ob(5, "AO ANO DE VERDADE: geladeira de 4.200 à vista ou 18 x 290. E5 = a taxa AO ANO equivalente: (1 + taxa ao mês)^12 − 1.", ["?"], [["PREÇO À VISTA", 4200], ["PARCELA", 290], ["Nº DE PARCELAS", 18, "n"]],
    Math.pow(1 + rate(18, -290, 4200), 12) - 1, "RATE", "(1+RATE(C7,-C6,C5))^12-1", "=(1+TAXA(C7;-C6;C5))^12-1", { tol: R6, nfE: PCT }),
  // 7 · IPGTO E PPGTO
  ob(6, "O JURO DA 1ª: 20.000 em 36 vezes a 1,5%. E5 = quanto da 1ª parcela é juro (IPGTO).", ["=IPGTO(", "C6;1;C7;", "-C5)"], [["VALOR FINANCIADO", 20000], ["TAXA AO MÊS", 0.015, "%"], ["PARCELAS", 36, "n"]],
    ipmt(0.015, 1, 36, -20000), "IPMT", "IPMT(C6,1,C7,-C5)", "=IPGTO(C6;1;C7;-C5)"),
  ob(6, "A AMORTIZAÇÃO DA 10ª: 45.000 em 48 vezes a 1,2%. E5 = quanto a parcela do mês C8 abate da dívida (PPGTO).", ["=PPGTO(", "C6;C8;C7;", "-C5)"], [["VALOR FINANCIADO", 45000], ["TAXA AO MÊS", 0.012, "%"], ["PARCELAS", 48, "n"], ["QUAL PARCELA", 10, "n"]],
    ppmt(0.012, 10, 48, -45000), "PPMT", "PPMT(C6,C8,C7,-C5)", "=PPGTO(C6;C8;C7;-C5)"),
  ob(6, "O JURO DA ÚLTIMA: 9.000 em 18 vezes a 2,2%. E5 = o juro da ÚLTIMA parcela.", ["?"], [["VALOR FINANCIADO", 9000], ["TAXA AO MÊS", 0.022, "%"], ["PARCELAS", 18, "n"]],
    ipmt(0.022, 18, 18, -9000), "IPMT", "IPMT(C6,C7,C7,-C5)", "=IPGTO(C6;C7;C7;-C5)"),
  // 8 · VPL E TIR
  ob(7, "O VPL: a padaria investe 30.000 (ano 0) e recebe os fluxos dos anos 1 a 4. TMA de 10%. E5 = VPL dos anos 1 a 4 + o ano 0.", ["=VPL(", "C5;C9:C12)", "+C8"], [["TMA AO ANO", 0.1, "%"]],
    npv(0.1, fl(F8a).slice(1)) + F8a[0][1], "NPV", "NPV(C5,C9:C12)+C8", "=VPL(C5;C9:C12)+C8", { fluxo: F8a }),
  ob(7, "A TIR: a nova máquina custa 80.000 e rende por 5 anos. E5 = a TIR do fluxo inteiro (o ano 0 entra junto).", ["=TIR(", "C8:C13)"], [["TMA AO ANO", 0.12, "%"]],
    irr(fl(F8b)), "IRR", "IRR(C8:C13)", "=TIR(C8:C13)", { fluxo: F8b, tol: R6, nfE: PCT }),
  ob(7, "VALE A PENA? O curso custa 12.000 e aumenta o salário nos anos 1 a 4. TMA de 15%. E5 = o VPL.", ["?"], [["TMA AO ANO", 0.15, "%"]],
    npv(0.15, fl(F8c).slice(1)) + F8c[0][1], "NPV", "NPV(C5,C9:C12)+C8", "=VPL(C5;C9:C12)+C8", { fluxo: F8c })
];
if (PALCO.teste) PALCO.teste.pista22 = { OBST: OBST };

return {
  cod: 22, obst: OBST,
  estacoes: ["PGTO", "TAXA AO ANO", "VP", "VF", "NPER", "TAXA", "IPGTO E PPGTO", "VPL E TIR"],
  emo: ["💳", "📅", "⏪", "🐷", "⏳", "🕵️", "🧾", "📈"],
  regra: "Os dados ficam em B5:C8 (e os fluxos em B7:C13). A resposta vai em E5: só vale FÓRMULA com a função da estação. Dinheiro que sai do bolso entra negativo, e taxa e prazo na mesma unidade.",
  aviso: { ic: "🏦", t: "Desafio: O BALCÃO DA COOPERATIVA", d: "Na Cooperativa de Crédito Alto Tietê, você monta o simulador de cada balcão. A fila de cooperados chega: cada um com outro valor, outra taxa e outro prazo, e lê a resposta do seu simulador.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Balcão da Cooperativa (🎧 use fone)." }
};
