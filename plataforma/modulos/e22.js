// PALCO EXCEL · Encontro 22 · Funções financeiras e análise de hipóteses (motor comum: motor.js)
// Etapas: Balcão Aberto (aquecimento, uma rodada só) · O feirão do crédito (10 comandos) · Pista Ninja · Reflexão · Desafio O BALCÃO DA COOPERATIVA (e22_balcao.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Formato escolhido para o aquecimento: UM caso só (a moto da turma, em H4:I17), e cada pedido faz uma pergunta nova sobre ele com um comando novo.
// Nada de corrida: é uma conversa de balcão. O pedido 11 (Atingir Meta) muda a ENTRADA, e os pedidos que dependem dela continuam ✅ porque o PALCO
// confere cada resposta com os valores que estão na planilha naquele momento.
// Comandos novos: PGTO, a conversão da taxa anual (/12) e do prazo em anos (*12), VP, VF, NPER, TAXA, IPGTO, PPGTO, VPL, TIR,
// Atingir Meta, Tabela de Dados e Gerenciador de Cenários.
// Fórmulas pela API vão em inglês com vírgula (PMT, PV, FV, NPER, RATE, IPMT, PPMT, NPV, IRR); o Excel do aluno mostra os nomes em português.
// A física da aula: dinheiro tem DATA. R$ 1.000 hoje valem mais que R$ 1.000 daqui a um ano, e o sinal diz o sentido: o que entra no seu bolso é
// positivo, o que sai é negativo. Por isso a parcela de um empréstimo de 18.000 é =PGTO(taxa;n;-18000).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }

// ---------------------------------------------------------------- matemática financeira (mesmas convenções do Excel)
function pmt(r, n, pv, fv, t) { fv = fv || 0; t = t || 0; if (!r) return -(pv + fv) / n; var q = Math.pow(1 + r, n); return -(r * (pv * q + fv)) / ((1 + r * t) * (q - 1)); }
function pv(r, n, p, fv, t) { fv = fv || 0; t = t || 0; if (!r) return -(fv + p * n); var q = Math.pow(1 + r, n); return -(fv + p * (1 + r * t) * (q - 1) / r) / q; }
function fv(r, n, p, v, t) { v = v || 0; t = t || 0; if (!r) return -(v + p * n); var q = Math.pow(1 + r, n); return -(v * q + p * (1 + r * t) * (q - 1) / r); }
function nper(r, p, v, f, t) { f = f || 0; t = t || 0; if (!r) return -(v + f) / p; var a = p * (1 + r * t); return Math.log((a - f * r) / (a + v * r)) / Math.log(1 + r); }
function rate(n, p, v, f) { f = f || 0; var r = 0.01; for (var i = 0; i < 200; i++) { var y = pv(r, n, p, f) - v, h = 1e-7, d = (pv(r + h, n, p, f) - pv(r - h, n, p, f)) / (2 * h); var r2 = r - y / d; if (Math.abs(r2 - r) < 1e-13) return r2; r = r2; } return r; }
function ipmt(r, per, n, v) { var p = pmt(r, n, v); return fv(r, per - 1, p, v) * r; }
function ppmt(r, per, n, v) { return pmt(r, n, v) - ipmt(r, per, n, v); }
function npv(r, L) { return L.reduce(function (s, x, i) { return s + x / Math.pow(1 + r, i + 1); }, 0); }
function irr(L) { var r = 0.1; for (var i = 0; i < 200; i++) { var y = 0, d = 0; L.forEach(function (x, t) { y += x / Math.pow(1 + r, t); d -= t * x / Math.pow(1 + r, t + 1); }); var r2 = r - y / d; if (Math.abs(r2 - r) < 1e-13) return r2; r = r2; } return r; }
var FIN = { pmt: pmt, pv: pv, fv: fv, nper: nper, rate: rate, ipmt: ipmt, ppmt: ppmt, npv: npv, irr: irr };

// ======================================================================= AQUECIMENTO · BALCÃO ABERTO (um caso só: a moto da turma)
// H4:I17 = o caso; K4:L9 = o fluxo da moto de entregas; N4:O8 = a Tabela de Dados. Cada pedido lê os valores ATUAIS da planilha.
var CASO = [["PREÇO À VISTA", 18000, "#,##0.00"], ["ENTRADA", 3000, "#,##0.00"], ["TAXA AO MÊS", 0.018, "0.00%"], ["PARCELAS", 36, "0"], ["TAXA AO ANO (banco)", 0.21, "0.00%"],
  ["PRAZO EM ANOS (banco)", 3, "0"], ["PARCELA QUE CABE", 450, "#,##0.00"], ["DEPÓSITO MENSAL", 400, "#,##0.00"], ["RENDE AO MÊS", 0.008, "0.00%"], ["MESES JUNTANDO", 24, "0"],
  ["PARCELA DA LOJA", 1690, "#,##0.00"], ["VEZES NA LOJA", 12, "0"], ["TMA AO ANO", 0.15, "0.00%"]];
var FLUXO = [[0, -18000], [1, 6000], [2, 7000], [3, 7500], [4, 8000]];
var PRAZOS = [12, 24, 36, 48];
function I(q, n) { var v = q("I" + n).v; return typeof v === "number" ? v : NaN; }
function perto(a, b, tol) { return typeof a === "number" && isFinite(b) && Math.abs(a - b) <= (tol == null ? 0.005 : tol); }
// pedido de fórmula: D da linha; fns = funções (em inglês) que a fórmula precisa ter; calc(q) = o valor certo com o que está na planilha agora
function fq(fns, calc, tol) { return { ok: function (x, q) { var u = U(); return u.eF(x.f) && [].concat(fns).every(function (n) { return u.temFn(x.f, n); }) && perto(x.v, calc(q), tol); } }; }
function finan(q) { return I(q, 5) - I(q, 6); }
var AQ = {
  cod: 22, aba: "AQUECIMENTO E22", titulo: "BALCÃO <span>ABERTO</span>", ic: "🏍️", t3: 540, t2: 840, linhas: 20,
  regra1: "Os comandos novos da aula, juntos com o professor, sobre UM caso só: a moto da turma (H4:I17). PGTO, taxa anual, VP, VF, NPER, TAXA, IPGTO, PPGTO, VPL, TIR, Atingir Meta e Tabela de Dados.",
  dica: "Dinheiro que SAI do seu bolso entra com sinal de menos: a parcela de quem pega 15.000 emprestado é =PGTO(taxa;parcelas;-15000). Taxa e prazo sempre na MESMA unidade (mês com mês).",
  apoio: "Cada resposta é conferida com os valores que estão na planilha agora: se a ENTRADA mudar, as contas que dependem dela continuam valendo.",
  monta: async function (ws, ctx) {
    function g(a) { return ws.getRange(a); }
    function cab(a, cor) { var c = g(a); c.format.fill.color = cor; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
    g("H3").values = [["🏍️ A MOTO DA TURMA"]]; g("H3").format.font.bold = true; g("H3").format.font.color = "#1B4F72";
    g("H4:I4").values = [["ITEM", "VALOR"]]; cab("H4:I4", "#1B4F72");
    g("H5:I17").values = CASO.map(function (l) { return [l[0], l[1]]; });
    g("I5:I17").numberFormat = CASO.map(function (l) { return [l[2]]; });
    g("I5:I17").format.fill.color = "#EAF2F8";
    g("K3").values = [["🛵 A MOTO VIRA ENTREGAS"]]; g("K3").format.font.bold = true; g("K3").format.font.color = "#117A65";
    g("K4:L9").values = [["ANO", "FLUXO"]].concat(FLUXO); cab("K4:L4", "#117A65"); g("L5:L9").numberFormat = serie(5, function () { return ["#,##0.00"]; });
    g("N3").values = [["📊 TABELA DE DADOS (pedido 12)"]]; g("N3").format.font.bold = true; g("N3").format.font.color = "#7D6608";
    g("N4:O4").values = [["PRAZO", "PARCELA"]]; cab("N4:O4", "#7D6608"); g("N5:N8").values = col(PRAZOS);
    var m = g("O4:O8"); m.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = m.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; });
    g("O4:O8").numberFormat = serie(5, function () { return ["#,##0.00"]; });
    g("D5:D16").numberFormat = [["#,##0.00"], ["#,##0.00"], ["#,##0.00"], ["#,##0.00"], ["0.0"], ["0.00%"], ["#,##0.00"], ["#,##0.00"], ["#,##0.00"], ["0.00%"], ["#,##0.00"], ["@"]];
    g("H:H").format.columnWidth = 132; g("I:I").format.columnWidth = 74; g("J:J").format.columnWidth = 14; g("K:K").format.columnWidth = 36; g("L:L").format.columnWidth = 74; g("M:M").format.columnWidth = 14; g("N:O").format.columnWidth = 70;
    await ctx.sync();
  },
  pedidos: [[
    Q("A parcela da moto: o que falta pagar (preço − entrada), em I8 parcelas, a I7 ao mês (PGTO, com o menos).", ["=PGTO(", "I7;I8;", "-(I5-I6))"], fq("PMT", function (q) { return pmt(I(q, 7), I(q, 8), -finan(q)); })),
    Q("No banco a taxa é AO ANO (I9) e o prazo em ANOS (I10): a parcela mensal, com /12 e *12.", ["=PGTO(", "I9/12;", "I10*12;", "-(I5-I6))"], fq("PMT", function (q) { return pmt(I(q, 9) / 12, I(q, 10) * 12, -finan(q)); })),
    Q("Quanto dá para financiar com a parcela que cabe no bolso (I11), em I8 parcelas a I7 (VP)?", ["=VP(", "I7;I8;", "-I11)"], fq("PV", function (q) { return pv(I(q, 7), I(q, 8), -I(q, 11)); })),
    Q("Juntando I12 por mês, rendendo I13, por I14 meses: quanto você terá (VF)?", ["=VF(", "I13;I14;", "-I12)"], fq("FV", function (q) { return fv(I(q, 13), I(q, 14), -I(q, 12)); })),
    Q("Quantos meses juntando I12 por mês, rendendo I13, até ter o preço à vista (I5)? (NPER: o 4º argumento é o que já tem, 0; o 5º é a meta.)", ["=NPER(", "I13;-I12;", "0;I5)"], fq("NPER", function (q) { return nper(I(q, 13), -I(q, 12), 0, I(q, 5)); }, 1e-6)),
    Q("A loja faz em I16 vezes de I15 \"sem juros\", mas à vista é I5. Qual é a taxa ao mês escondida (TAXA)?", ["=TAXA(", "I16;-I15;", "I5)"], fq("RATE", function (q) { return rate(I(q, 16), -I(q, 15), I(q, 5)); }, 1e-6)),
    Q("Quanto da 1ª parcela da moto (pedido 1) é JUROS (IPGTO)?", ["=IPGTO(", "I7;1;I8;", "-(I5-I6))"], fq("IPMT", function (q) { return ipmt(I(q, 7), 1, I(q, 8), -finan(q)); })),
    Q("E quanto da 1ª parcela abate a dívida, a AMORTIZAÇÃO (PPGTO)?", ["=PPGTO(", "I7;1;I8;", "-(I5-I6))"], fq("PPMT", function (q) { return ppmt(I(q, 7), 1, I(q, 8), -finan(q)); })),
    Q("A moto vai fazer entregas (fluxo em L5:L9). O VPL à TMA de I17: os anos 1 a 4 descontados, mais o ano 0.", ["=VPL(", "I17;L6:L9)", "+L5"], fq("NPV", function (q) { return npv(I(q, 17), [6, 7, 8, 9].map(function (n) { return q("L" + n).v; })) + q("L5").v; })),
    Q("A TIR do mesmo fluxo: a taxa que zera o VPL (o ano 0 entra junto).", ["=TIR(", "L5:L9)"], fq("IRR", function (q) { return irr([5, 6, 7, 8, 9].map(function (n) { return q("L" + n).v; })); }, 1e-6)),
    Q("Atingir Meta: que ENTRADA (I6) deixa a parcela do pedido 1 (D5) em R$ 450? Definir D5 · Para 450 · Alternando I6.", ["Dados", "Teste de Hipóteses", "Atingir Meta", "D5 · 450 · I6"],
      { fora: "I6", ok: function (x, q) { var c = q("I6"), d = q("D5"), u = U(); return typeof c.v === "number" && !u.eF(c.f) && Math.abs(c.v - 3000) > 1 && u.eF(d.f) && u.temFn(d.f, "PMT") && perto(d.v, 450, 0.05); } }),
    Q("Tabela de Dados: em O4 escreva =D5; selecione N4:O8 › Dados › Teste de Hipóteses › Tabela de Dados › Célula de entrada da coluna: I8.", ["O4: =D5", "N4:O8", "Tabela de Dados", "coluna: I8"],
      { a: "O5:O8", ok: function (x, q) { return PRAZOS.every(function (n, i) { return /^[={]/.test(String(x.f[i][0])) && perto(x.v[i][0], pmt(I(q, 7), n, -finan(q))); }); } })]]
};

// ======================================================================= O FEIRÃO DO CRÉDITO (10 comandos)
// Cada bloco: ITEM/VALOR em B:C (linhas 5 a 8), a resposta em E5 (e F5). Fórmulas da demonstração em inglês, com vírgula.
function escreve(a, f) { return async function (H) { H.r(a).formulas = [[U().desloca(f, H.off)]]; H.r(a).select(); }; }
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 2800 }; }
function itens(L) { return [["B5:C" + (4 + L.length), L.map(function (l) { return [l[0], l[1]]; })]]; }
function nfs(L) { return L.map(function (l, i) { return ["C" + (5 + i), l[2] || "General"]; }).filter(function (x) { return x[1] !== "General"; }); }
function c1(a, val, fns, tol) { return { a: a, fn: fns, ok: function (r) { return perto(r.values[0][0], val, tol); } }; }
function azul(H, n) { H.r("C5:C" + (4 + n)).format.fill.color = "#EAF2F8"; }

var M1 = [["VALOR FINANCIADO", 25000, "#,##0.00"], ["TAXA AO MÊS", 0.015, "0.00%"], ["PARCELAS", 48]];
var M2 = [["VALOR FINANCIADO", 120000, "#,##0.00"], ["TAXA AO ANO", 0.108, "0.00%"], ["PRAZO EM ANOS", 8]];
var M3 = [["PARCELA QUE CABE", 600, "#,##0.00"], ["TAXA AO MÊS", 0.012, "0.00%"], ["PARCELAS", 36], ["DEPÓSITO MENSAL", 250, "#,##0.00"], ["RENDE AO MÊS", 0.008, "0.00%"], ["MESES", 60], ["SALDO INICIAL", 1000, "#,##0.00"]];
var M4 = [["DÍVIDA", 8000, "#,##0.00"], ["PAGAMENTO POR MÊS", 500, "#,##0.00"], ["JUROS AO MÊS", 0.02, "0.00%"]];
var M5 = [["PREÇO À VISTA", 3600, "#,##0.00"], ["PARCELA", 360, "#,##0.00"], ["Nº DE PARCELAS", 12]];
var M6 = [["VALOR FINANCIADO", 10000, "#,##0.00"], ["TAXA AO MÊS", 0.02, "0.00%"], ["PARCELAS", 12]];
var M7 = [["TMA AO ANO", 0.12, "0.00%"]], FL7 = [[0, -50000], [1, 12000], [2, 15000], [3, 18000], [4, 20000], [5, 22000]];
var M8 = [["VALOR FINANCIADO", 30000, "#,##0.00"], ["TAXA AO MÊS", 0.016, "0.00%"], ["PARCELAS", 48]], META = 800;
var M9 = [["VALOR FINANCIADO", 20000, "#,##0.00"], ["TAXA AO MÊS", 0.015, "0.00%"], ["PARCELAS", 24]], TX9 = [0.01, 0.015, 0.02, 0.025], PZ9 = [12, 24, 36, 48, 60];
var M10 = [["VALOR FINANCIADO", 40000, "#,##0.00"], ["TAXA AO MÊS", 0.016, "0.00%"], ["PARCELAS", 48]];
var CEN = [["OTIMISTA", 0.012, 60], ["REALISTA", 0.016, 48], ["PESSIMISTA", 0.022, 36]];
var E7J = serie(12, function (i) { return ipmt(0.02, i + 1, 12, -10000); }), E7P = serie(12, function (i) { return ppmt(0.02, i + 1, 12, -10000); });
var VPL7 = npv(0.12, FL7.slice(1).map(function (l) { return l[1]; })) + FL7[0][1], TIR7 = irr(FL7.map(function (l) { return l[1]; }));
async function sheetsCenario(ctx) { var W = ctx.workbook.worksheets; W.load("items/name"); await ctx.sync(); return W.items.filter(function (w) { return /cen[aá]rio|scenario/i.test(w.name); }); }

var MAGICAS = [
  { fim: 9, t: "PGTO: A PARCELA", keys: ["=PGTO(", "C6;C7;", "-C5)"], foco: "E5",
    passos: ["PGTO(taxa; nº de parcelas; valor presente) dá a parcela fixa de um financiamento. A taxa e as parcelas precisam estar na MESMA unidade: ao mês com meses.",
      "=PGTO(C6;C7;-C5): o valor financiado entra NEGATIVO porque é dinheiro que você vai devolver. Sem o menos, a parcela sai negativa.",
      "Confira de cabeça: 48 × a parcela dá MAIS que 25.000. A diferença é o juro total do financiamento."],
    tarefa: "E5 = a parcela de 25.000 em 48 vezes a 1,5% ao mês (PGTO, com o valor negativo para a parcela sair positiva).",
    cab: ["B4:E4", ["ITEM", "VALOR", "", "PARCELA"]], vals: itens(M1), nf: nfs(M1).concat([["E5", "#,##0.00"]]), alvo: "E5", foco: "E5",
    monta: async function (H) { azul(H, 3); H.viva("E5", "PMT(C6,C7,-C5)", "n"); }, conf: [c1("E5", pmt(0.015, 48, -25000), "PMT")],
    demo: [passo(["=PGTO(", "C6;C7;", "C5)"], "Sem o menos: a parcela aparece NEGATIVA. O Excel diz que é dinheiro saindo do seu bolso.", escreve("E5", "=PMT(C6,C7,C5)")),
      passo(["=PGTO(", "C6;C7;", "-C5)"], "Com -C5 a parcela vira positiva: 734,37 por mês. 48 × 734,37 = 35.250: são 10.250 de juros.", escreve("E5", "=PMT(C6,C7,-C5)"), 3400)] },
  { fim: 9, t: "TAXA AO ANO, PRAZO EM ANOS", keys: ["=PGTO(", "C6/12;", "C7*12;", "-C5)"], foco: "E5",
    passos: ["O banco fala em taxa AO ANO e prazo em ANOS, mas a parcela é mensal. Tudo tem que virar MÊS antes de entrar no PGTO.",
      "=PGTO(C6/12;C7*12;-C5): a taxa anual dividida por 12 e o prazo em anos vezes 12 (8 anos = 96 parcelas).",
      "Erro clássico: dividir a taxa e esquecer o prazo (ou o contrário). O resultado sai absurdo, e a conferência de cabeça pega."],
    tarefa: "E5 = a parcela MENSAL de 120.000 a 10,8% ao ano em 8 anos (PGTO com C6/12 e C7*12).",
    cab: ["B4:E4", ["ITEM", "VALOR", "", "PARCELA MENSAL"]], vals: itens(M2), nf: nfs(M2).concat([["E5", "#,##0.00"]]), alvo: "E5", foco: "E5",
    monta: async function (H) { azul(H, 3); H.viva("E5", "PMT(C6/12,C7*12,-C5)", "n"); }, conf: [c1("E5", pmt(0.108 / 12, 96, -120000), "PMT")],
    demo: [passo(["=PGTO(", "C6;C7;", "-C5)"], "Taxa ao ano com prazo em anos: sai a parcela ANUAL, 23.152,46. Não é o que o cliente paga por mês.", escreve("E5", "=PMT(C6,C7,-C5)")),
      passo(["=PGTO(", "C6/12;", "C7*12;", "-C5)"], "Tudo em meses: 0,9% ao mês em 96 parcelas = 1.872,09 por mês.", escreve("E5", "=PMT(C6/12,C7*12,-C5)"), 3400)] },
  { fim: 12, t: "VP E VF: O DINHEIRO NO TEMPO", keys: ["=VP(", "C6;C7;", "-C5)", "·", "=VF(", "C9;C10;", "-C8;", "-C11)"], foco: "E5",
    passos: ["VP(taxa; parcelas; parcela) responde \"quanto vale HOJE uma série de parcelas\": com a parcela que cabe no bolso, quanto dá para financiar.",
      "VF(taxa; meses; depósito; saldo inicial) responde \"quanto vou ter no FIM\": o depósito e o saldo que saem do bolso entram negativos.",
      "Depósito no INÍCIO do mês rende um mês a mais: é o 5º argumento, tipo 1. =VF(C9;C10;-C8;-C11;1)."],
    tarefa: "E5 = quanto dá para financiar com 600 por mês (VP). E8 = quanto você terá depositando 250 por mês por 60 meses, com 1.000 já guardados (VF).",
    cab: ["B4:E4", ["ITEM", "VALOR", "", "RESPOSTA"]], vals: itens(M3).concat([["D5", [["VP ›"]]], ["D8", [["VF ›"]]]]), nf: nfs(M3).concat([["E5", "#,##0.00"], ["E8", "#,##0.00"]]), alvo: ["E5", "E8"], foco: "E5",
    monta: async function (H) { azul(H, 7); H.viva("E5", "PV(C6,C7,-C5)", "n"); H.viva("E8", "FV(C9,C10,-C8,-C11)", "n"); },
    conf: [c1("E5", pv(0.012, 36, -600), "PV"), c1("E8", fv(0.008, 60, -250, -1000), "FV")],
    demo: [passo(["=VP(", "C6;C7;", "-C5)"], "Em E5: com 600 por mês, 36 vezes a 1,2%, dá para financiar 17.455,95.", escreve("E5", "=PV(C6,C7,-C5)"), 3200),
      passo(["=VF(", "C9;C10;", "-C8;", "-C11)"], "Em E8: 250 por mês por 5 anos, mais os 1.000 que já estavam guardados, rendendo 0,8%: 20.768,96.", escreve("E8", "=FV(C9,C10,-C8,-C11)"), 3400)] },
  { fim: 9, t: "NPER: QUANTOS MESES", keys: ["=ARREDONDAR.PARA.CIMA(", "NPER(C7;-C6;C5);", "0)"], foco: "E5",
    passos: ["NPER(taxa; pagamento; valor presente) dá QUANTAS parcelas faltam: pagando 500 por mês, quando a dívida de 8.000 acaba?",
      "O resultado quebrado (19,5) quer dizer 19 parcelas cheias e uma 20ª menor. Para dizer \"em quantos meses\", arredonde PARA CIMA.",
      "Se o pagamento não cobre nem os juros do mês, a dívida nunca acaba e o NPER dá #NÚM!. Com SEERRO você mostra um aviso no lugar."],
    tarefa: "E5 = o número de meses para quitar 8.000 pagando 500 por mês a 2% (NPER). F5 = o mesmo arredondado para cima (meses inteiros).",
    cab: ["B4:F4", ["ITEM", "VALOR", "", "NPER", "MESES"]], vals: itens(M4), nf: nfs(M4).concat([["E5", "0.00"]]), alvo: "E5:F5", foco: "E5",
    monta: async function (H) { azul(H, 3); H.viva("E5", "NPER(C7,-C6,C5)", "n"); H.viva("F5", "ROUNDUP(NPER(C7,-C6,C5),0)", "n"); },
    conf: [c1("E5", nper(0.02, -500, 8000), "NPER", 1e-6), c1("F5", Math.ceil(nper(0.02, -500, 8000)), "ROUNDUP", 1e-9)],
    demo: [passo(["=NPER(", "C7;-C6;", "C5)"], "Em E5: 19,5 parcelas. O pagamento sai do bolso (−C6) e a dívida é o valor presente (C5).", escreve("E5", "=NPER(C7,-C6,C5)"), 3200),
      passo(["=ARREDONDAR.PARA.CIMA(", "E5;0)"], "Em F5: 20 meses. Arredondar para baixo daria 19 e deixaria um resto da dívida sem pagar.", escreve("F5", "=ROUNDUP(E5,0)"), 3000)] },
  { fim: 9, t: "TAXA: O JURO ESCONDIDO", keys: ["=TAXA(", "C7;-C6;", "C5)", "·", "=(1+E5)^12-1"], foco: "E5",
    passos: ["TAXA(parcelas; parcela; valor à vista) descobre o juro que está dentro de uma oferta. 12 × 360 = 4.320 por uma coisa que custa 3.600 à vista.",
      "=TAXA(C7;-C6;C5): a parcela sai do bolso (−), o produto à vista é o que você recebe (+). Com os dois do mesmo sinal, dá #NÚM!.",
      "Taxa ao ano EQUIVALENTE: =(1+E5)^12-1. Multiplicar por 12 subestima, porque juro rende juro."],
    tarefa: "E5 = a taxa ao mês escondida em 12 x 360 de um produto de 3.600 à vista (TAXA). F5 = a taxa ao ano equivalente, =(1+E5)^12-1.",
    cab: ["B4:F4", ["ITEM", "VALOR", "", "AO MÊS", "AO ANO"]], vals: itens(M5), nf: nfs(M5).concat([["E5:F5", "0.00%"]]), alvo: "E5:F5", foco: "E5",
    monta: async function (H) { azul(H, 3); H.viva("E5", "RATE(C7,-C6,C5)", "n"); H.viva("F5", "(1+RATE(C7,-C6,C5))^12-1", "n"); },
    conf: [c1("E5", rate(12, -360, 3600), "RATE", 1e-6), { a: "F5", ok: function (r) { return perto(r.values[0][0], Math.pow(1 + rate(12, -360, 3600), 12) - 1, 1e-6); } }],
    demo: [passo(["=TAXA(", "C7;-C6;", "C5)"], "Em E5: 2,92% ao mês. O \"sem juros\" tinha juros.", escreve("E5", "=RATE(C7,-C6,C5)"), 3000),
      passo(["=(1+E5)^12-1"], "Em F5: 41,3% ao ano. Multiplicar por 12 daria só 35%.", escreve("F5", "=(1+E5)^12-1"), 3000)] },
  { fim: 17, t: "IPGTO E PPGTO: JUROS E AMORTIZAÇÃO", keys: ["=IPGTO(", "$C$6;E5;$C$7;-$C$5)", "·", "=PPGTO(", "$C$6;E5;$C$7;-$C$5)"], foco: "F5",
    passos: ["Toda parcela tem duas partes: o JURO do mês (IPGTO) e a AMORTIZAÇÃO, o que abate a dívida (PPGTO). As duas somadas dão o PGTO.",
      "=IPGTO($C$6;E5;$C$7;-$C$5): o 2º argumento é QUAL parcela (o mês em E5). Os dados do financiamento vão travados com $ para copiar para baixo.",
      "Veja a tabela: no começo quase tudo é juro; no fim, quase tudo é amortização. É a Tabela Price."],
    tarefa: "F5:F16 = os juros de cada parcela (IPGTO) e G5:G16 = a amortização (PPGTO) do financiamento de 10.000 em 12x a 2%. Escreva na linha 5 e copie.",
    cab: ["B4:G4", ["ITEM", "VALOR", "", "MÊS", "JUROS", "AMORTIZAÇÃO"]], vals: itens(M6).concat([["E5:E16", col(serie(12, function (i) { return i + 1; }))]]),
    nf: nfs(M6).concat([["F5:G16", "#,##0.00"]]), alvo: "F5:G16", foco: "F5",
    monta: async function (H) { azul(H, 3); H.viva("F5:F16", "IPMT($C$6,E5,$C$7,-$C$5)", "n"); H.viva("G5:G16", "PPMT($C$6,E5,$C$7,-$C$5)", "n"); },
    conf: [{ a: "F5:F16", fn: "IPMT", v: function (i) { return E7J[i]; } }, { a: "G5:G16", fn: "PPMT", v: function (i) { return E7P[i]; } }],
    demo: [passo(["=IPGTO(", "$C$6;E5;$C$7;-$C$5)"], "Em F5: 200 de juros na 1ª parcela (2% de 10.000). Copiando para baixo, o juro cai mês a mês.", async function (H) { H.r("F5:F16").formulas = serie(12, function (i) { return ["=IPMT($C$6,E" + (5 + i) + ",$C$7,-$C$5)"]; }).map(function (l) { return [U().desloca(l[0], H.off)]; }); }, 3400),
      passo(["=PPGTO(", "$C$6;E5;$C$7;-$C$5)"], "Em G5: a amortização sobe. Juros + amortização = 945,60 em TODA linha: é a parcela fixa.", async function (H) { H.r("G5:G16").formulas = serie(12, function (i) { return [U().desloca("=PPMT($C$6,E" + (5 + i) + ",$C$7,-$C$5)", H.off)]; }); }, 3400)] },
  { fim: 13, t: "VPL E TIR: VALE A PENA?", keys: ["=VPL(", "C5;C9:C13)", "+C8", "·", "=TIR(", "C8:C13)"], foco: "E5",
    passos: ["VPL(taxa; fluxos) traz cada valor futuro para HOJE, descontado pela taxa mínima (TMA). Se o VPL der positivo, o projeto rende mais que a TMA.",
      "O VPL desconta já o 1º valor. Por isso o ano 0 (o investimento, que acontece hoje) fica FORA e é somado depois: =VPL(C5;C9:C13)+C8.",
      "TIR(fluxos) é a taxa que zera o VPL. Aqui o ano 0 entra junto: =TIR(C8:C13). TIR maior que a TMA = vale a pena."],
    tarefa: "E5 = o VPL do food truck à TMA de 12% (anos 1 a 5 no VPL, mais o ano 0). F5 = a TIR do fluxo inteiro.",
    cab: ["B4:F4", ["ITEM", "VALOR", "", "VPL", "TIR"]], vals: itens(M7).concat([["B7:C7", [["ANO", "FLUXO"]]], ["B8:C13", FL7]]), nf: nfs(M7).concat([["C8:C13", "#,##0.00"], ["E5", "#,##0.00"], ["F5", "0.00%"]]), alvo: "E5:F5", foco: "E5",
    monta: async function (H) { azul(H, 1); H.r("B7:C7").format.font.bold = true; H.viva("E5", "NPV(C5,C9:C13)+C8", "n"); H.viva("F5", "IRR(C8:C13)", "n"); },
    conf: [c1("E5", VPL7, "NPV", 0.005), c1("F5", TIR7, "IRR", 1e-6)],
    demo: [passo(["=VPL(", "C5;C8:C13)"], "Com o ano 0 dentro do VPL, o investimento também é descontado, como se fosse pago daqui a um ano: o VPL sai inflado.", escreve("E5", "=NPV(C5,C8:C13)"), 3200),
      passo(["=VPL(", "C5;C9:C13)", "+C8"], "Certo: os anos 1 a 5 descontados, mais o ano 0 inteiro. VPL de 10.677,99: o food truck rende mais que 12%.", escreve("E5", "=NPV(C5,C9:C13)+C8"), 3200),
      passo(["=TIR(", "C8:C13)"], "Em F5: TIR de 19,4%, bem acima da TMA de 12%.", escreve("F5", "=IRR(C8:C13)"), 3000)] },
  { fim: 9, t: "ATINGIR META: DE TRÁS PARA A FRENTE", keys: ["Dados", "Teste de Hipóteses", "Atingir Meta", "E5 · 800 · C5"], foco: "E5",
    passos: ["Você sabe o RESULTADO que quer (a parcela de 800) e quer descobrir a ENTRADA da conta. Atingir Meta faz as tentativas por você.",
      "Dados › Teste de Hipóteses › Atingir Meta. Definir célula: E5 (a fórmula). Para valor: 800. Alternando célula: C5 (um valor digitado, nunca uma fórmula).",
      "O Excel muda C5 até E5 dar 800 e pergunta se você quer manter. A fórmula de E5 continua lá: só a entrada mudou."],
    tarefa: "Com Atingir Meta, descubra o VALOR FINANCIADO (C5) que deixa a parcela de E5 em exatamente 800. A fórmula de E5 tem que continuar lá.",
    cab: ["B4:F4", ["ITEM", "VALOR", "", "PARCELA", "META"]], vals: itens(M8).concat([["F5", [[META]]]]), forms: [["E5", "=PMT(C6,C7,-C5)"]], nf: nfs(M8).concat([["E5:F5", "#,##0.00"]]), alvo: "C5", foco: "C5",
    monta: async function (H) { azul(H, 3); H.r("F5").format.font.bold = true; },
    confere: async function (H, ctx) {
      var e = H.r("E5"), c = H.r("C5"); e.load("formulas,values"); c.load("formulas,values"); await ctx.sync(); var u = U();
      return u.eF(e.formulas[0][0]) && u.temFn(e.formulas[0][0], "PMT") && perto(e.values[0][0], META, 0.05) && !u.eF(c.formulas[0][0]) && typeof c.values[0][0] === "number" && Math.abs(c.values[0][0] - 30000) > 1;
    },
    demo: [passo(["Dados", "Teste de Hipóteses", "Atingir Meta"], "Definir célula E5, para valor 800, alternando C5. O Excel tenta valores até a parcela bater.", async function (H) { H.r("E5").select(); }, 2600),
      passo(["OK"], "Achou: financiando 26.661,55 a parcela fica em 800. A fórmula de E5 não mudou, só o valor de C5.", async function (H) { H.r("C5").values = [[Math.round(pv(0.016, 48, -META) * 100) / 100]]; H.r("C5").select(); }, 3400)] },
  { fim: 13, t: "TABELA DE DADOS: TODAS AS COMBINAÇÕES", keys: ["E7: =PGTO(C6;C7;-C5)", "E7:I12", "Dados", "Teste de Hipóteses", "Tabela de Dados", "Linha: C6 · Coluna: C7"], foco: "E7",
    passos: ["A Tabela de Dados calcula a MESMA fórmula para várias combinações de entrada: aqui, cada taxa (linha 7) com cada prazo (coluna E).",
      "No canto E7 vai a fórmula da parcela, =PGTO(C6;C7;-C5). As taxas ficam à direita (F7:I7) e os prazos embaixo (E8:E12).",
      "Selecione E7:I12 › Dados › Teste de Hipóteses › Tabela de Dados. Célula de entrada da LINHA: C6 (as taxas). Da COLUNA: C7 (os prazos)."],
    tarefa: "Monte a Tabela de Dados da parcela de 20.000: fórmula no canto E7, taxas em F7:I7 (linha › C6), prazos em E8:E12 (coluna › C7). F8:I12 = as 20 parcelas.",
    cab: ["B4:C4", ["ITEM", "VALOR"]], vals: itens(M9).concat([["F7:I7", [TX9]], ["E8:E12", col(PZ9)], ["E6", [["PRAZO ↓ · TAXA →"]]]]),
    nf: nfs(M9).concat([["F7:I7", "0.0%"], ["F8:I12", "#,##0.00"], ["E7", "#,##0.00"]]), alvo: "F8:I12", foco: "E7",
    monta: async function (H) { azul(H, 3); H.r("F7:I7").format.font.bold = true; H.r("E8:E12").format.font.bold = true; H.r("E7").format.fill.color = "#FDEBD0"; H.viva("F8:I12", "PMT(F$7,$E8,-$C$5)", "n"); },
    conf: [{ a: "F8:I12", f: false, v: function (i, j) { return pmt(TX9[j], PZ9[i], -20000); }, ok: function (r) { return r.formulas.every(function (l) { return l.every(function (f) { return /^[={]/.test(String(f)); }); }); } }],
    demo: [passo(["E7: =PGTO(C6;C7;-C5)"], "No canto E7, a fórmula da parcela com as entradas C6 (taxa) e C7 (prazo).", escreve("E7", "=PMT(C6,C7,-C5)"), 2800),
      passo(["Tabela de Dados", "Linha: C6 · Coluna: C7"], "O resultado da Tabela de Dados: cada célula é a parcela daquela taxa com aquele prazo. (O PALCO escreveu as contas para mostrar; a Tabela de Dados faz tudo com uma ordem só.)",
        async function (H) { H.r("F8:I12").formulas = serie(5, function (i) { return serie(4, function (j) { return U().desloca("=PMT(" + "FGHI".charAt(j) + "$7,$E" + (8 + i) + ",-$C$5)", H.off); }); }); }, 3800)] },
  { fim: 10, t: "GERENCIADOR DE CENÁRIOS", keys: ["Dados", "Teste de Hipóteses", "Gerenciador de Cenários", "Adicionar ×3", "Resumo › E5"], foco: "C6",
    passos: ["Um cenário guarda um CONJUNTO de valores de entrada com nome: OTIMISTA, REALISTA, PESSIMISTA. Você alterna entre eles sem perder nenhum.",
      "Dados › Teste de Hipóteses › Gerenciador de Cenários › Adicionar. Células variáveis: C6:C7. Crie os três cenários da tabela G5:I7.",
      "Resumo › Células de resultado: E5. O Excel cria a aba Resumo do cenário, com a parcela de cada cenário lado a lado."],
    tarefa: "Crie os cenários OTIMISTA, REALISTA e PESSIMISTA (taxa em C6 e prazo em C7, valores em G5:I7) e gere o Resumo com a parcela de E5.",
    cab: ["B4:I4", ["ITEM", "VALOR", "", "PARCELA", "", "CENÁRIO", "TAXA", "PRAZO"]], vals: itens(M10).concat([["G5:I7", CEN]]), forms: [["E5", "=PMT(C6,C7,-C5)"]],
    nf: nfs(M10).concat([["E5", "#,##0.00"], ["H5:H7", "0.0%"]]), alvo: "C6:C7", foco: "C6",
    monta: async function (H) { azul(H, 3); H.r("G5:G7").format.font.bold = true; },
    confere: async function (H, ctx) {
      var L = await sheetsCenario(ctx); if (!L.length) return false;
      var U0 = L.map(function (w) { var r = w.getUsedRange(true); r.load("values"); return r; }); await ctx.sync();
      var nums = [].concat.apply([], U0.map(function (r) { return [].concat.apply([], r.values); })).filter(function (x) { return typeof x === "number"; });
      return CEN.every(function (c) { var p = pmt(c[1], c[2], -40000); return nums.some(function (x) { return Math.abs(x - p) < 0.01; }); });
    },
    demo: [passo(["Gerenciador de Cenários", "Adicionar", "OTIMISTA · C6:C7"], "Cada cenário é um nome com os valores de C6 e C7. Aqui o PALCO só mostra a ideia: o Gerenciador fica no menu Dados.", async function (H) { H.r("G5:I5").select(); }, 2800),
      passo(["Resumo", "Células de resultado: E5"], "O Resumo mostra a parcela de cada cenário lado a lado (o PALCO escreveu as contas aqui embaixo para você ver o que vai sair).",
        async function (H) { H.r("E7:E9").values = CEN.map(function (c) { return [c[0] + ": " + pmt(c[1], c[2], -40000).toFixed(2).replace(".", ",")]; }); }, 3600)] }
];
var CMD = { cod: 22, aba: "COMANDO E22", titulo: "O FEIRÃO <span>DO CRÉDITO</span>", resumo: "O FEIRÃO DO CRÉDITO · seu resumo de PGTO, taxa anual, VP, VF, NPER, TAXA, IPGTO, PPGTO, VPL, TIR, Atingir Meta, Tabela de Dados e Cenários", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Por que o valor financiado entra com sinal de menos no PGTO? O que o sinal quer dizer?",
  "Que erro aparece quando a taxa está ao ano e o prazo em meses? Como você percebe de cabeça que o resultado está absurdo?",
  "Na Pista Ninja, qual estação foi mais difícil: a do NPER, a da TAXA ou a do VPL? O que você mudou para acertar?",
  "Que decisão da sua vida (ou de um trabalho que você imagina) você testaria com Atingir Meta ou com uma Tabela de Dados?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>22</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e22 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, CASO: CASO, FLUXO: FLUXO, PRAZOS: PRAZOS, FIN: FIN, CEN: CEN, PERG: PERG };

PALCO.modulos[22] = {
  etapas: [
    { id: "aquec1", ic: "🏍️", t: "Aquecimento · Balcão Aberto", d: "12 pedidos sobre um caso só, a moto da turma, feitos junto com o professor e com as teclas à vista: PGTO, taxa anual, VP, VF, NPER, TAXA, IPGTO, PPGTO, VPL, TIR, Atingir Meta e Tabela de Dados", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "💳", t: "O feirão do crédito", d: "10 comandos: PGTO, taxa ao ano e prazo em anos, VP e VF, NPER, TAXA, IPGTO e PPGTO, VPL e TIR, Atingir Meta, Tabela de Dados e Gerenciador de Cenários", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Dinheiro no tempo", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e22_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🏦", t: "Desafio: O BALCÃO DA COOPERATIVA", d: "7 fases + segredo · você monta o simulador de cada balcão da Cooperativa Alto Tietê, e o PALCO manda a fila de cooperados: cada um chega com outro valor, outra taxa e outro prazo e lê a resposta do simulador. Sinal trocado, taxa ao ano sem dividir ou ano 0 dentro do VPL fazem o cooperado ir embora", min: 70, abrir: extra("e22_balcao.js", "O BALCÃO <span>DA COOPERATIVA</span>") }]
};
