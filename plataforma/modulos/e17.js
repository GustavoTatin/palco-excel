// PALCO EXCEL · Encontro 17 · Datas avançadas e dias úteis (motor comum: motor.js)
// Etapas: Prazo Relâmpago (aquecimento, uma rodada só) · O escritório de prazos (10 comandos) · Pista Ninja · Reflexão · Desafio A OBRA NO CALENDÁRIO (e17_obra.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Fórmulas pela API vão em inglês com vírgula (WORKDAY, WORKDAY.INTL, NETWORKDAYS, NETWORKDAYS.INTL, EOMONTH, EDATE, DATEDIF, WEEKNUM, ISOWEEKNUM);
// o Excel do aluno mostra DIATRABALHO, DIATRABALHO.INTL, DIATRABALHOTOTAL, DIATRABALHOTOTAL.INTL, FIMMÊS, DATAM, DATADIF, NÚMSEMANA e NÚMSEMANAISO.
// A física da aula: data é um NÚMERO (dias desde 1900). DIATRABALHO conta N dias úteis DEPOIS do início (o início não conta; negativo conta para trás);
// DIATRABALHOTOTAL conta os dois extremos; o .INTL escolhe a folga por código (1 = sáb e dom, 11 = só domingo, 7 = sex e sáb) ou por texto de 7 dígitos
// começando na SEGUNDA (1 = folga): "0000011" = sábado e domingo. FIMMÊS(d;0) = último dia do mês; DATAM soma meses no calendário (31/01 + 1 = 28/02).
// Os valores esperados saem do calendário calculado aqui (mesma regra do Excel, conferida contra uma planilha de referência em 4.800 casos).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; } // local: o motor só chega quando a etapa abre
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function fx(v, fns, re) {
  return { ok: function (x) { var u = U(); return u.eF(x.f) && u.igual(x.v, v) && [].concat(fns || []).every(function (n) { return u.temFn(x.f, n); }) && (!re || re.test(u.norm(x.f))); } };
}

// ----------------------------------------------------------------------- calendário (número de série do Excel: dias desde 30/12/1899)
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
function semana(x) { var j1 = d(1, 1, dmy(x)[2]); return Math.floor((x - j1 + dow(j1)) / 7) + 1; }
var DT = "dd/mm/yyyy";

// ======================================================================= AQUECIMENTO · PRAZO RELÂMPAGO (os comandos NOVOS da E17, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista. A reforma fica em H4:J9 (TAREFA, INÍCIO, DIAS), os feriados em L5:L7 e a admissão do mestre de obras em N5.
var REF = [["Demolição", d(1, 3, 2027), 5], ["Elétrica", d(8, 3, 2027), 7], ["Hidráulica", d(19, 3, 2027), 6], ["Pintura", d(5, 4, 2027), 8], ["Limpeza", d(26, 4, 2027), 3]];
var FER_AQ = [d(26, 3, 2027), d(21, 4, 2027), d(1, 5, 2027)], ADM = d(15, 8, 2019);
var AQ = {
  cod: 17, aba: "AQUECIMENTO E17", titulo: "PRAZO <span>RELÂMPAGO</span>", ic: "⏱️", t3: 300, t2: 480, linhas: 20,
  regra1: "Os comandos novos da aula, juntos com o professor: DIATRABALHO (com feriados e para trás), DIATRABALHOTOTAL, as versões .INTL, FIMMÊS, DATAM, DATADIF e NÚMSEMANAISO. A reforma está em H4:J9.",
  dica: "Data é número: o Excel conta os dias. DIATRABALHO(início;dias) pula sábado, domingo e os feriados que você passar no 3º argumento. Dias negativos contam para trás.",
  apoio: "As respostas de data já estão formatadas como dd/mm/aaaa.",
  monta: async function (ws, ctx) {
    function g(a) { return ws.getRange(a); }
    function cab(a, cor) { var c = g(a); c.format.fill.color = cor || "#7A4A12"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
    function tit(a, t) { g(a).values = [[t]]; g(a).format.font.bold = true; g(a).format.font.color = "#7A4A12"; }
    tit("H3", "🏗️ A REFORMA"); g("H4:J9").values = [["TAREFA", "INÍCIO", "DIAS"]].concat(REF); cab("H4:J4"); g("I5:I9").numberFormat = serie(5, function () { return [DT]; });
    tit("L3", "📅 FERIADOS"); g("L4").values = [["FERIADO"]]; cab("L4", "#1F3A5F"); g("L5:L7").values = FER_AQ.map(function (x) { return [x]; }); g("L5:L7").numberFormat = serie(3, function () { return [DT]; });
    tit("N3", "👷 MESTRE"); g("N4").values = [["ADMISSÃO"]]; cab("N4", "#4F6228"); g("N5").values = [[ADM]]; g("N5").numberFormat = [[DT]];
    ["D5", "D6", "D7", "D9", "D11", "D12"].forEach(function (a) { g(a).numberFormat = [[DT]]; });
    g("H:H").format.columnWidth = 70; g("I:J").format.columnWidth = 68; g("L:L").format.columnWidth = 68; g("N:N").format.columnWidth = 68; g("K:K").format.columnWidth = 14; g("M:M").format.columnWidth = 14;
    await ctx.sync();
  },
  pedidos: [[
    Q("Término da Demolição: começa em I5 e leva J5 dias úteis (DIATRABALHO pula sábado e domingo)", ["=DIATRABALHO(", "I5", ";J5)"], fx(diaTrab(REF[0][1], REF[0][2]), "WORKDAY")),
    Q("Término da Hidráulica descontando os feriados de L5:L7 (terceiro argumento)", ["=DIATRABALHO(", "I7;J7", ";L5:L7)"], fx(diaTrab(REF[2][1], REF[2][2], FER_AQ), "WORKDAY", /L\$?5:\$?L\$?7/)),
    Q("Para trás: a data 3 dias úteis ANTES do início da Limpeza, com os feriados (dias negativos)", ["=DIATRABALHO(", "I9;-3", ";L5:L7)"], fx(diaTrab(REF[4][1], -3, FER_AQ), "WORKDAY", /L\$?5:\$?L\$?7/)),
    Q("Quantos dias úteis vão do início da Demolição (I5) ao início da Limpeza (I9), com os feriados? (conta os dois extremos)", ["=DIATRABALHOTOTAL(", "I5;I9", ";L5:L7)"], fx(diasUteis(REF[0][1], REF[4][1], FER_AQ), "NETWORKDAYS")),
    Q("A equipe da Elétrica trabalha aos sábados: término com o código 11 (folga só no domingo)", ["=DIATRABALHO.INTL(", "I6;J6", ";11)"], fx(diaTrab(REF[1][1], REF[1][2], null, 11), "WORKDAY.INTL", /,11[,)]/)),
    Q("A pintora folga segunda e domingo: quantos dias ela trabalha de I8 a I9? Use o texto \"1000001\" (começa na segunda; 1 = folga)", ["=DIATRABALHOTOTAL.INTL(", "I8;I9", ";\"1000001\")"], fx(diasUteis(REF[3][1], REF[4][1], null, "1000001"), "NETWORKDAYS.INTL", /"1000001"/)),
    Q("O último dia do mês em que a Limpeza começa (FIMMÊS com 0)", ["=FIMMÊS(", "I9", ";0)"], fx(fimMes(REF[4][1], 0), "EOMONTH")),
    Q("A garantia vale 6 meses a partir do início da Limpeza: a data com DATAM", ["=DATAM(", "I9", ";6)"], fx(dataM(REF[4][1], 6), "EDATE")),
    Q("Quantos anos completos de casa o mestre (admitido em N5) terá no início da Limpeza? DATADIF com \"Y\"", ["=DATADIF(", "N5;I9", ";\"Y\")"], fx(dataDif(ADM, REF[4][1], "Y"), "DATEDIF", /"Y"/)),
    Q("Em que semana do ano (padrão ISO, a de segunda a domingo) começa a Limpeza?", ["=NÚMSEMANAISO(", "I9)"], fx(semIso(REF[4][1]), "ISOWEEKNUM"))]]
};

// ======================================================================= O ESCRITÓRIO DE PRAZOS (10 comandos)
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 2400 }; }
function um(k, dd, chave, ms) { return passo(k, dd, async function (H, ctx, Mg) { U().escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, dd, chaves, ms) { return passo(k, dd, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); U().escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
function ap(v, f) { return function (i) { return f(v[i], i); }; }
function moldura(lista) { return async function (H) { lista.forEach(function (a) { var c = H.r(a); c.format.fill.color = "#7A4A12"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }); }; }
function col(v) { return v.map(function (x) { return [x]; }); }
function fdt(a) { return [a, DT]; }

var T1 = [["Fundação", d(1, 3, 2027), 10], ["Alvenaria", d(15, 3, 2027), 15], ["Telhado", d(5, 4, 2027), 8], ["Elétrica", d(14, 4, 2027), 6], ["Hidráulica", d(19, 4, 2027), 7], ["Reboco", d(3, 5, 2027), 12], ["Piso", d(19, 5, 2027), 9], ["Pintura", d(2, 6, 2027), 10]];
var FER2 = [d(26, 3, 2027), d(21, 4, 2027), d(1, 5, 2027), d(27, 5, 2027), d(7, 9, 2027)];
var T2 = [["Laje", d(22, 3, 2027), 5], ["Muro", d(19, 4, 2027), 4], ["Portão", d(26, 4, 2027), 6], ["Calçada", d(24, 5, 2027), 5], ["Jardim", d(1, 9, 2027), 6], ["Garagem", d(15, 3, 2027), 12], ["Varanda", d(12, 4, 2027), 10], ["Fachada", d(17, 5, 2027), 15]];
var FER3 = [d(7, 9, 2027), d(12, 10, 2027), d(2, 11, 2027)];
var T3 = [["Feira de ciências", d(13, 9, 2027), 5], ["Mostra de robótica", d(15, 10, 2027), 8], ["Formatura", d(5, 11, 2027), 6], ["Inventário", d(30, 9, 2027), 10], ["Auditoria", d(22, 10, 2027), 12], ["Liquidação", d(26, 11, 2027), 15], ["Visita técnica", d(8, 9, 2027), 3], ["Prova final", d(3, 11, 2027), 4]];
var T4 = [["Cozinha", d(1, 3, 2027), d(31, 3, 2027)], ["Telhado", d(5, 4, 2027), d(30, 4, 2027)], ["Muro", d(3, 5, 2027), d(28, 5, 2027)], ["Pintura geral", d(1, 6, 2027), d(30, 6, 2027)], ["Elétrica", d(15, 3, 2027), d(9, 4, 2027)], ["Piso", d(19, 4, 2027), d(7, 5, 2027)], ["Jardim", d(24, 5, 2027), d(11, 6, 2027)], ["Fachada", d(30, 8, 2027), d(17, 9, 2027)]];
var T5 = [["Laje", d(22, 3, 2027), 5], ["Muro", d(19, 4, 2027), 10], ["Portão", d(26, 4, 2027), 6], ["Calçada", d(24, 5, 2027), 8], ["Garagem", d(15, 3, 2027), 12], ["Varanda", d(12, 4, 2027), 9], ["Fachada", d(17, 5, 2027), 15], ["Jardim", d(1, 9, 2027), 7]];
var MESES = ["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO"];
var T6 = MESES.map(function (m, i) { return [m, d(1, i + 1, 2027), d(1, i + 2, 2027) - 1]; });
var T7 = [["NF 101", d(5, 1, 2027)], ["NF 102", d(28, 1, 2027)], ["NF 103", d(10, 2, 2027)], ["NF 104", d(31, 3, 2027)], ["NF 105", d(15, 4, 2027)], ["NF 106", d(30, 6, 2027)], ["NF 107", d(20, 11, 2027)], ["NF 108", d(10, 12, 2027)]];
var T8 = [["Aluguel A", d(31, 1, 2027), 1], ["Aluguel B", d(15, 3, 2027), 12], ["Seguro", d(31, 8, 2027), 1], ["Garantia", d(29, 2, 2028), 12], ["Estágio", d(1, 2, 2027), 6], ["Consórcio", d(30, 11, 2027), 3], ["Manutenção", d(31, 5, 2027), 4], ["Licença", d(10, 10, 2027), 18]];
var HOJE9 = d(30, 6, 2027);
var T9 = [["Marta", d(15, 3, 2015)], ["Rui", d(1, 7, 2019)], ["Lia", d(30, 6, 2020)], ["Téo", d(20, 12, 2022)], ["Ivo", d(31, 1, 2025)], ["Ana", d(10, 8, 2010)], ["Gil", d(1, 6, 2027)], ["Eva", d(29, 2, 2024)]];
var T10 = [d(27, 12, 2026), d(31, 12, 2026), d(1, 1, 2027), d(2, 1, 2027), d(3, 1, 2027), d(4, 1, 2027), d(11, 1, 2027), d(31, 12, 2027)];

var MAGICAS = [
  { fim: 12, t: "DIATRABALHO: O PRAZO EM DIAS ÚTEIS", keys: ["=DIATRABALHO(", "C5", ";D5)", "Ctrl+D"],
    passos: ["Para o Excel, data é um NÚMERO: 01/03/2027 é o dia 46.447 contado desde 1900. Somar C5+D5 anda dias CORRIDOS, com sábado e domingo.",
      "DIATRABALHO(início;dias) anda só dias úteis: =DIATRABALHO(C5;D5). O início não conta: 10 dias úteis depois de segunda 01/03 cai em segunda 15/03.",
      "Se a célula mostrar um número como 46461, é a data sem formato: Ctrl+1 › Data (ou Ctrl+Shift+3)."],
    tarefa: "E5:E12 = o TÉRMINO de cada serviço: o início em C5 mais os DIAS ÚTEIS de D5 (DIATRABALHO, copiado para baixo).",
    cab: ["B4:E4", ["SERVIÇO", "INÍCIO", "DIAS ÚTEIS", "TÉRMINO"]], vals: [["B5:D12", T1]], alvo: "E5:E12", nf: [fdt("C5:C12"), fdt("E5:E12")],
    viva: [["E5:E12", "WORKDAY(C5,D5)", "n"]],
    conf: [{ a: "E5:E12", v: ap(T1, function (l) { return diaTrab(l[1], l[2]); }), fn: "WORKDAY" }],
    sol: { "E5:E12": "=WORKDAY(C5,D5)" } },
  { fim: 12, t: "OS FERIADOS NO TERCEIRO ARGUMENTO", keys: ["=DIATRABALHO(", "C5;D5", ";$G$5:$G$9)", "Ctrl+D"],
    passos: ["Feriado também para a obra. A lista de feriados fica numa coluna (G5:G9) e entra no TERCEIRO argumento: =DIATRABALHO(C5;D5;$G$5:$G$9).",
      "Trave a lista com $ (F4): a fórmula desce, a lista não pode descer junto. Sem $, cada linha de baixo olharia uma lista que também desceu, e as últimas caem em células vazias.",
      "A Laje começa em 22/03 e leva 5 dias úteis: sem feriados termina em 29/03; com a Sexta-feira Santa (26/03) na lista, em 30/03."],
    tarefa: "E5:E12 = o TÉRMINO de cada serviço descontando os FERIADOS de G5:G9 (lista travada com $).",
    cab: ["B4:E4", ["SERVIÇO", "INÍCIO", "DIAS ÚTEIS", "TÉRMINO"]], vals: [["B5:D12", T2], ["G4", [["FERIADOS 2027"]]], ["G5:G9", col(FER2)]], alvo: "E5:E12",
    nf: [fdt("C5:C12"), fdt("E5:E12"), fdt("G5:G9")], monta: moldura(["G4"]),
    viva: [["E5:E12", "WORKDAY(C5,D5,$G$5:$G$9)", "n"]],
    conf: [{ a: "E5:E12", v: ap(T2, function (l) { return diaTrab(l[1], l[2], FER2); }), fn: "WORKDAY", ref: "$G$5:$G$9" }],
    sol: { "E5:E12": "=WORKDAY(C5,D5,$G$5:$G$9)" } },
  { fim: 12, t: "CONTAR PARA TRÁS (DIAS NEGATIVOS)", keys: ["=DIATRABALHO(", "C5;-D5", ";$G$5:$G$7)"],
    passos: ["A data da entrega é fixa e a pergunta é: quando eu preciso COMEÇAR? É o mesmo DIATRABALHO com os dias negativos.",
      "=DIATRABALHO(C5;-D5;$G$5:$G$7): o sinal de menos na frente do D5 faz o Excel voltar no calendário, pulando fim de semana e feriado.",
      "Se a resposta cair DEPOIS da entrega, faltou o sinal de menos."],
    tarefa: "E5:E12 = quando COMEÇAR o preparo de cada evento: a DATA DA ENTREGA menos os DIAS DE PREPARO, em dias úteis, com os feriados de G5:G7.",
    cab: ["B4:E4", ["EVENTO", "ENTREGA", "DIAS DE PREPARO", "COMEÇAR EM"]], vals: [["B5:D12", T3], ["G4", [["FERIADOS"]]], ["G5:G7", col(FER3)]], alvo: "E5:E12",
    nf: [fdt("C5:C12"), fdt("E5:E12"), fdt("G5:G7")], monta: moldura(["G4"]),
    viva: [["E5:E12", "WORKDAY(C5,-D5,$G$5:$G$7)", "n"]],
    conf: [{ a: "E5:E12", v: ap(T3, function (l) { return diaTrab(l[1], -l[2], FER3); }), fn: "WORKDAY" }],
    sol: { "E5:E12": "=WORKDAY(C5,-D5,$G$5:$G$7)" } },
  { fim: 12, t: "DIATRABALHOTOTAL: QUANTOS DIAS ÚTEIS HÁ", keys: ["=DIATRABALHOTOTAL(", "C5;D5", ";$G$5:$G$9)"],
    passos: ["Agora a pergunta se inverte: tenho o início e o fim, quantos dias úteis há no meio? =DIATRABALHOTOTAL(C5;D5;$G$5:$G$9).",
      "Ele conta os DOIS extremos: de segunda a sexta da mesma semana dá 5. Já D5-C5 dá 4 e ainda conta sábado e domingo.",
      "Os feriados entram no terceiro argumento, como no DIATRABALHO. É a conta da folha de ponto e da medição da obra."],
    tarefa: "E5:E12 = os DIAS ÚTEIS de cada projeto, do INÍCIO ao FIM, descontando os FERIADOS de G5:G9.",
    cab: ["B4:E4", ["PROJETO", "INÍCIO", "FIM", "DIAS ÚTEIS"]], vals: [["B5:D12", T4], ["G4", [["FERIADOS 2027"]]], ["G5:G9", col(FER2)]], alvo: "E5:E12",
    nf: [fdt("C5:D12"), fdt("G5:G9")], monta: moldura(["G4"]),
    viva: [["E5:E12", "NETWORKDAYS(C5,D5,$G$5:$G$9)", "n"]],
    conf: [{ a: "E5:E12", v: ap(T4, function (l) { return diasUteis(l[1], l[2], FER2); }), fn: "NETWORKDAYS" }],
    sol: { "E5:E12": "=NETWORKDAYS(C5,D5,$G$5:$G$9)" } },
  { fim: 12, t: "DIATRABALHO.INTL: A OBRA QUE TRABALHA SÁBADO", keys: ["=DIATRABALHO.INTL(", "C5;D5", ";11", ";$G$5:$G$9)"],
    passos: ["Nem toda equipe folga sábado e domingo. O .INTL tem um argumento a mais, o FIM DE SEMANA: =DIATRABALHO.INTL(C5;D5;11;$G$5:$G$9).",
      "Os códigos: 1 = sábado e domingo (o normal), 11 = só domingo, 17 = só sábado, 7 = sexta e sábado. O Excel mostra a lista quando você chega no argumento.",
      "Com o sábado valendo, a obra termina antes. A ordem é início; dias; FIM DE SEMANA; feriados."],
    tarefa: "E5:E12 = a ENTREGA de cada serviço para uma equipe que só folga no DOMINGO (código 11), com os FERIADOS de G5:G9.",
    cab: ["B4:E4", ["SERVIÇO", "INÍCIO", "DIAS DE TRABALHO", "ENTREGA"]], vals: [["B5:D12", T5], ["G4", [["FERIADOS 2027"]]], ["G5:G9", col(FER2)]], alvo: "E5:E12",
    nf: [fdt("C5:C12"), fdt("E5:E12"), fdt("G5:G9")], monta: moldura(["G4"]),
    viva: [["E5:E12", "WORKDAY.INTL(C5,D5,11,$G$5:$G$9)", "n"]],
    conf: [{ a: "E5:E12", v: ap(T5, function (l) { return diaTrab(l[1], l[2], FER2, 11); }), fn: "WORKDAY.INTL", re: /,11,/ }],
    sol: { "E5:E12": "=WORKDAY.INTL(C5,D5,11,$G$5:$G$9)" } },
  { fim: 12, t: "A FOLGA SOB MEDIDA: O TEXTO DE 7 DÍGITOS", keys: ["=DIATRABALHOTOTAL.INTL(", "C5;D5", ";\"1100000\")"],
    passos: ["E se a folga for segunda e terça, como num restaurante? Nenhum código serve. O fim de semana pode ser um TEXTO de 7 dígitos, entre aspas.",
      "Cada dígito é um dia, começando na SEGUNDA: 1 = folga, 0 = trabalha. \"1100000\" = folga segunda e terça. \"0000011\" é o fim de semana normal.",
      "=DIATRABALHOTOTAL.INTL(C5;D5;\"1100000\") conta os dias de restaurante aberto no mês. Sem as aspas o Excel não entende."],
    tarefa: "E5:E12 = quantos dias o restaurante abre em cada mês de 2027 (fecha segunda e terça: \"1100000\"), do PRIMEIRO ao ÚLTIMO dia.",
    cab: ["B4:E4", ["MÊS", "PRIMEIRO DIA", "ÚLTIMO DIA", "DIAS ABERTO"]], vals: [["B5:D12", T6]], alvo: "E5:E12", nf: [fdt("C5:D12")],
    viva: [["E5:E12", "NETWORKDAYS.INTL(C5,D5,\"1100000\")", "n"]],
    conf: [{ a: "E5:E12", v: ap(T6, function (l) { return diasUteis(l[1], l[2], null, "1100000"); }), fn: "NETWORKDAYS.INTL", re: /"1100000"/ }],
    sol: { "E5:E12": "=NETWORKDAYS.INTL(C5,D5,\"1100000\")" } },
  { fim: 12, t: "FIMMÊS: O ÚLTIMO DIA DO MÊS", keys: ["=FIMMÊS(", "C5;1)", "·", "=FIMMÊS(", "C5;0)+1"],
    passos: ["Boleto que vence \"no fim do mês que vem\": =FIMMÊS(C5;1). O segundo argumento é quantos meses andar; 0 é o próprio mês.",
      "O FIMMÊS acerta sozinho 28, 29, 30 ou 31. Ninguém precisa decorar quantos dias tem cada mês.",
      "Truque: FIMMÊS(C5;0)+1 é o PRIMEIRO dia do mês seguinte (o dia depois do último)."],
    tarefa: "D5:D12 = o VENCIMENTO de cada nota (último dia do mês SEGUINTE à compra) e E5:E12 = o PRIMEIRO DIA do mês seguinte (FIMMÊS com 0, mais 1).",
    cab: ["B4:E4", ["NOTA", "COMPRA", "VENCIMENTO", "1º DIA DO MÊS SEGUINTE"]], vals: [["B5:C12", T7]], alvo: "D5:E12", nf: [fdt("C5:E12")],
    viva: [["D5:D12", "EOMONTH(C5,1)", "n"], ["E5:E12", "EOMONTH(C5,0)+1", "n"]],
    conf: [{ a: "D5:D12", v: ap(T7, function (l) { return fimMes(l[1], 1); }), fn: "EOMONTH" }, { a: "E5:E12", v: ap(T7, function (l) { return fimMes(l[1], 0) + 1; }), fn: "EOMONTH" }],
    sol: { "D5:D12": "=EOMONTH(C5,1)", "E5:E12": "=EOMONTH(C5,0)+1" } },
  { fim: 12, t: "DATAM: SOMAR MESES NO CALENDÁRIO", keys: ["=DATAM(", "C5", ";D5)"],
    passos: ["Contrato de 12 meses não é C5+365 (o ano bissexto tem 366) nem C5+30×12. =DATAM(C5;D5) anda MESES no calendário e mantém o dia.",
      "Quando o dia não existe no mês de chegada, o DATAM para no último dia: 31/01 + 1 mês = 28/02; 31/08 + 1 mês = 30/09.",
      "Meses negativos voltam: DATAM(C5;-3) é três meses antes."],
    tarefa: "E5:E12 = o TÉRMINO de cada contrato: o INÍCIO mais os MESES de D5 (DATAM).",
    cab: ["B4:E4", ["CONTRATO", "INÍCIO", "MESES", "TÉRMINO"]], vals: [["B5:D12", T8]], alvo: "E5:E12", nf: [fdt("C5:C12"), fdt("E5:E12")],
    viva: [["E5:E12", "EDATE(C5,D5)", "n"]],
    conf: [{ a: "E5:E12", v: ap(T8, function (l) { return dataM(l[1], l[2]); }), fn: "EDATE" }],
    sol: { "E5:E12": "=EDATE(C5,D5)" } },
  { fim: 12, t: "DATADIF: ANOS E MESES DE CASA", keys: ["=DATADIF(", "C5;$G$5", ";\"Y\")", "·", "=DATADIF(", "C5;$G$5", ";\"YM\")"],
    passos: ["DATADIF(início;fim;unidade) dá a diferença inteira: \"Y\" = anos completos, \"M\" = meses completos, \"YM\" = os meses que sobram além dos anos.",
      "A data da consulta está em G5 (travada com $). No dia a dia ela seria =HOJE(); aqui fica fixa para a conta não mudar amanhã.",
      "O DATADIF não aparece na lista de funções do Excel (é escondido), mas funciona. O início vem PRIMEIRO; ao contrário dá #NÚM!."],
    tarefa: "D5:D12 = os ANOS completos de casa de cada um na data de G5 e E5:E12 = os MESES que sobram além dos anos (DATADIF com \"Y\" e com \"YM\").",
    cab: ["B4:E4", ["FUNCIONÁRIO", "ADMISSÃO", "ANOS", "MESES ALÉM"]], vals: [["B5:C12", T9], ["G4", [["CONSULTA"]]], ["G5", [[HOJE9]]]], alvo: "D5:E12",
    nf: [fdt("C5:C12"), fdt("G5")], monta: moldura(["G4"]),
    viva: [["D5:D12", "DATEDIF(C5,$G$5,\"Y\")", "n"], ["E5:E12", "DATEDIF(C5,$G$5,\"YM\")", "n"]],
    conf: [{ a: "D5:D12", v: ap(T9, function (l) { return dataDif(l[1], HOJE9, "Y"); }), fn: "DATEDIF", ref: "$G$5", re: /,"Y"\)/ },
      { a: "E5:E12", v: ap(T9, function (l) { return dataDif(l[1], HOJE9, "YM"); }), fn: "DATEDIF", ref: "$G$5", re: /,"YM"\)/ }],
    sol: { "D5:D12": "=DATEDIF(C5,$G$5,\"Y\")", "E5:E12": "=DATEDIF(C5,$G$5,\"YM\")" } },
  { fim: 12, t: "NÚMSEMANA E NÚMSEMANAISO", keys: ["=NÚMSEMANA(", "B5)", "·", "=NÚMSEMANAISO(", "B5)"],
    passos: ["NÚMSEMANA(data) conta a semana do ano começando no domingo, e a semana que tem o 1º de janeiro é sempre a semana 1.",
      "NÚMSEMANAISO(data) usa o padrão das fábricas e da Europa: semana de segunda a domingo, e a semana 1 é a que tem a primeira quinta-feira do ano.",
      "Na virada do ano elas discordam: 01/01/2027 (sexta) é a semana 1 no NÚMSEMANA e a semana 53 de 2026 no ISO."],
    tarefa: "C5:C12 = a semana de cada data com NÚMSEMANA e D5:D12 = a semana com NÚMSEMANAISO. Repare onde as duas discordam.",
    cab: ["B4:D4", ["DATA", "NÚMSEMANA", "NÚMSEMANAISO"]], vals: [["B5:B12", col(T10)]], alvo: "C5:D12", nf: [fdt("B5:B12")],
    viva: [["C5:C12", "WEEKNUM(B5)", "n"], ["D5:D12", "ISOWEEKNUM(B5)", "n"]],
    conf: [{ a: "C5:C12", v: ap(T10, function (x) { return semana(x); }), fn: "WEEKNUM" }, { a: "D5:D12", v: ap(T10, function (x) { return semIso(x); }), fn: "ISOWEEKNUM" }],
    sol: { "C5:C12": "=WEEKNUM(B5)", "D5:D12": "=ISOWEEKNUM(B5)" } }
];
var DEMOS = [
  [um(["=DIATRABALHO(", "C5", ";D5)"], "Em E5: a Fundação começa segunda 01/03 e leva 10 dias úteis. Termina segunda 15/03 (os fins de semana ficaram de fora).", "E5:E12", 3000),
    tudo(["Ctrl", "D"], "Ctrl+D: cada serviço com o seu término. A Alvenaria, de 15 dias úteis, ocupa três semanas.")],
  [um(["=DIATRABALHO(", "C5;D5", ";$G$5:$G$9)"], "Em E5: com a Sexta-feira Santa na lista, a Laje termina em 30/03 e não em 29/03.", "E5:E12", 3000),
    tudo(["Ctrl", "D"], "Copiado: a lista $G$5:$G$9 ficou parada. O Muro passa pelo Tiradentes e termina um dia útil depois: 26/04 em vez de 23/04.")],
  [um(["=DIATRABALHO(", "C5;-D5", ";$G$5:$G$7)"], "Em E5: a Feira é em 13/09 e o preparo leva 5 dias úteis. Começar em 03/09: o feriado de 07/09 foi pulado.", "E5:E12", 3200),
    tudo(["Ctrl", "D"], "Todas para trás. Nenhuma data ficou depois da entrega: o sinal de menos está certo.")],
  [um(["=DIATRABALHOTOTAL(", "C5;D5", ";$G$5:$G$9)"], "Em E5: março de 2027 tem 23 dias úteis; com a Sexta-feira Santa, 22.", "E5:E12", 3000),
    tudo(["Ctrl", "D"], "Os oito projetos medidos. Compare com D5-C5: os corridos são bem mais.")],
  [um(["=DIATRABALHO.INTL(", "C5;D5", ";11", ";$G$5:$G$9)"], "Em E5: com o sábado 27/03 valendo (código 11), a Laje termina segunda 29/03, um dia antes da equipe que folga no sábado.", "E5:E12", 3000),
    tudo(["Ctrl", "D"], "A equipe que trabalha sábado entrega tudo antes.")],
  [um(["=DIATRABALHOTOTAL.INTL(", "C5;D5", ";\"1100000\")"], "Em E5: em janeiro o restaurante abre 23 dias (fecha as segundas e terças).", "E5:E12", 3000),
    tudo(["Ctrl", "D"], "Os oito meses. O texto \"1100000\" começa na segunda: os dois primeiros dígitos são segunda e terça.")],
  [um(["=FIMMÊS(", "C5;1)"], "Em D5: compra em 05/01, vencimento no fim do mês seguinte, 28/02/2027.", "D5:D12", 2800),
    tudo(["=FIMMÊS(", "C5;0)+1"], "Em E5 o dia seguinte ao último dia do mês: o primeiro dia do mês que vem.")],
  [um(["=DATAM(", "C5", ";D5)"], "Em E5: 31/01 + 1 mês. Fevereiro não tem dia 31, e o DATAM para em 28/02.", "E5:E12", 3000),
    tudo(["Ctrl", "D"], "O Seguro de 31/08 vai para 30/09; a Garantia de 29/02/2028 vai para 28/02/2029.")],
  [um(["=DATADIF(", "C5;$G$5", ";\"Y\")"], "Em D5: a Marta entrou em 15/03/2015. Em 30/06/2027 ela tem 12 anos completos.", "D5:D12", 3000),
    tudo(["=DATADIF(", "C5;$G$5", ";\"YM\")"], "Em E5 os meses além dos anos: 12 anos e 3 meses. O Gil, que entrou em junho, tem 0 anos e 0 meses.")],
  [um(["=NÚMSEMANA(", "B5)"], "Em C5: domingo 27/12/2026 está na semana 53 de 2026.", "C5:C12", 2600),
    tudo(["=NÚMSEMANAISO(", "B5)"], "No ISO, 01/01/2027 ainda é a semana 53 de 2026: a semana 1 de 2027 começa na segunda 04/01.")]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 17, aba: "COMANDO E17", titulo: "O ESCRITÓRIO <span>DE PRAZOS</span>", resumo: "O ESCRITÓRIO DE PRAZOS · seu resumo de dias úteis, feriados, .INTL, FIMMÊS, DATAM, DATADIF e semanas", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Por que somar dias a uma data (C5+10) dá um prazo diferente do DIATRABALHO(C5;10)?",
  "Quando você usaria o código 11 e quando usaria um texto como \"1100000\" no DIATRABALHO.INTL?",
  "Na Pista Ninja, que prazo deu uma data errada na primeira tentativa? O que faltava na fórmula (feriados, folgas ou o dia de início)?",
  "No seu trabalho (ou num trabalho que você imagina), que prazo você calcularia em dias úteis e com que feriados?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E14, no E15 e no E16)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>17</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e17 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, cal: { d: d, dmy: dmy, dow: dow, diaTrab: diaTrab, diasUteis: diasUteis, fimMes: fimMes, dataM: dataM, dataDif: dataDif, semIso: semIso, semana: semana } };

PALCO.modulos[17] = {
  etapas: [
    { id: "aquec1", ic: "⏱️", t: "Aquecimento · Prazo Relâmpago", d: "10 pedidos com os comandos novos da aula (DIATRABALHO com feriados e para trás, DIATRABALHOTOTAL, as versões .INTL, FIMMÊS, DATAM, DATADIF e NÚMSEMANAISO), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "📆", t: "O escritório de prazos", d: "10 comandos: DIATRABALHO, feriados com $, contar para trás, DIATRABALHOTOTAL, DIATRABALHO.INTL com código, a folga em texto de 7 dígitos, FIMMÊS, DATAM, DATADIF e as semanas do ano", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Prazos e calendários", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e17_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🏗️", t: "Desafio: A OBRA NO CALENDÁRIO", d: "7 semanas de obra + segredo · você monta o cronograma da Construtora Prumo e o PALCO desenha as barras do canteiro com as datas que as suas fórmulas dão. Toda semana mudam os prazos, os feriados e as folgas: se o cronograma não se redesenhar sozinho, a obra atrasa", min: 70, abrir: extra("e17_obra.js", "A OBRA <span>NO CALENDÁRIO</span>") }]
};
