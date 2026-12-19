// PALCO EXCEL · Encontro 16 · PISTA NINJA DE CONSULTAS E TOTAIS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// As luzes vivas comparam com o número certo (calculado aqui); a conferência exige a função da estação e, nas grades, o critério escrito na grade.
// Nas grades das funções BD e do Filtro Avançado, texto = "começa com"; ="=Ana" = texto exato. Mesma linha = E; linhas diferentes = OU.
var u = PALCO.motor.u;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function soma(l) { return l.reduce(function (s, x) { return s + x; }, 0); }
function col(t, j) { return t.map(function (l) { return l[j]; }); }
function onde(t, f) { return t.filter(f); }
function viva(a, v) { return [a, String(v), "n"]; }
function nada(a) { return { a: a, f: false, ok: function (r) { return r.values.every(function (l) { return l.every(function (x) { return x === "" || x == null; }); }); } }; }

// vendas da feira (VENDEDOR, PRODUTO, VALOR)
var V1 = [["Ana", "Bolo", 30], ["Bia", "Pão", 12], ["Ana", "Torta", 25], ["Caio", "Bolo", 18], ["Ana", "Bolo", 15], ["Bia", "Bolo", 22]];
var V2 = [["Rui", "Norte", 40], ["Lia", "Sul", 15], ["Rui", "Sul", 22], ["Téo", "Norte", 8], ["Lia", "Norte", 31], ["Rui", "Norte", 19]];
var V3 = [["Ana", "Bolo", 30], ["Anabela", "Torta", 25], ["Bia", "Pão", 12], ["Ana", "Pão", 9], ["Anabela", "Bolo", 28], ["Caio", "Torta", 20]];
var CD = [["P-10", "Parafuso", 120], ["P-20", "Porca", 80], ["P-200", "Arruela", 45], ["P-30", "Bucha", 60], ["P-2", "Prego", 300], ["P-40", "Rebite", 90]];
var CL = [["Mogi", "Ouro", 520], ["Suzano", "Prata", 310], ["Mogi", "Prata", 180], ["Poá", "Ouro", 640], ["Suzano", "Ouro", 450], ["Poá", "Prata", 95]];
var ST = [["Corte", 12], ["Solda", 30], ["Corte", 18], ["Pintura", 25], ["Solda", 10], ["Corte", 7], ["Pintura", 14]];
var CAB = ["VENDEDOR", "PRODUTO", "VALOR"], CAB2 = ["TÉCNICO", "REGIÃO", "HORAS"], CAB3 = ["CÓDIGO", "PEÇA", "ESTOQUE"], CAB4 = ["CIDADE", "PLANO", "VALOR"];
function so(t, f) { return soma(col(onde(t, f), 2)); }
function nm(t, f) { return onde(t, f).length; }
function md(t, f) { var l = col(onde(t, f), 2); return soma(l) / l.length; }
function bloco(cab, t) { return { cab: ["B4:D4", cab], vals: [["B5:D10", t]] }; }
function ob(o, base) { return Object.assign({}, base, o); }

// Subtotal (Dados › Subtotal): confere as linhas que o comando inseriu (cada total bate com o seu grupo, o geral com tudo)
function subtot(F, V, c, v) {
  var sub = [], fim = -1;
  for (var i = 0; i < F.length; i++) { var f = String(F[i][v]); if (u.eF(f) && /SUBTOTAL\((9|109),/.test(u.norm(f))) { sub.push(i); fim = i; } }
  if (sub.length < 2) return { ok: false, grupos: 0, total: 0 };
  var tot = 0, ini = 0, vistos = {}, ok = true;
  for (var s = 0; s < sub.length - 1; s++) {
    var sm = 0, nome = null, n = 0;
    for (var r = ini; r < sub[s]; r++) {
      var x = String(V[r][c]).trim(); if (x === "" && V[r][v] === "") continue;
      if (nome == null) nome = x; else if (u.semAcento(x) !== u.semAcento(nome)) ok = false;
      if (typeof V[r][v] === "number") sm += V[r][v]; n++;
    }
    if (!n || vistos[u.semAcento(nome)]) ok = false; vistos[u.semAcento(nome)] = 1;
    if (typeof V[sub[s]][v] !== "number" || Math.abs(V[sub[s]][v] - sm) > 1e-6) ok = false;
    tot += sm; ini = sub[s] + 1;
  }
  if (ini !== sub[sub.length - 1]) ok = false;
  if (Math.abs(V[fim][v] - tot) > 1e-6) ok = false;
  return { ok: ok, grupos: sub.length - 1, total: V[fim][v] };
}

var A = bloco(CAB, V1), B = bloco(CAB2, V2), C = bloco(CAB, V3), D = bloco(CAB3, CD), E = bloco(CAB4, CL);
var OBST = [
  // 1 · SOMASES
  ob({ e: 0, fim: 10, t: "TOTAL DA ANA: G5 = SOMASES do VALOR (D5:D10) onde o VENDEDOR é Ana.", keys: ["=SOMASES(", "D5:D10", ";B5:B10;\"Ana\")"],
    vals: A.vals.concat([["F5", [["TOTAL DA ANA"]]]]), alvo: "G5", viva: [viva("G5", so(V1, function (l) { return l[0] === "Ana"; }))],
    conf: [{ a: "G5", v: so(V1, function (l) { return l[0] === "Ana"; }), fn: "SUMIFS" }] }, A),
  ob({ e: 0, fim: 10, t: "BOLO DA ANA: G5 = SOMASES do VALOR com VENDEDOR Ana E PRODUTO Bolo (um par intervalo;critério para cada condição).", keys: ["=SOMASES(", "D5:D10", ";B5:B10;\"Ana\"", ";C5:C10;\"Bolo\")"],
    vals: A.vals.concat([["F5", [["BOLO DA ANA"]]]]), alvo: "G5", viva: [viva("G5", so(V1, function (l) { return l[0] === "Ana" && l[1] === "Bolo"; }))],
    conf: [{ a: "G5", v: so(V1, function (l) { return l[0] === "Ana" && l[1] === "Bolo"; }), fn: "SUMIFS" }] }, A),
  ob({ e: 0, fim: 10, t: "HORAS DO RUI NO NORTE: G5 = soma das HORAS do técnico Rui na região Norte.", keys: ["?"],
    vals: B.vals.concat([["F5", [["RUI NO NORTE"]]]]), alvo: "G5", viva: [viva("G5", so(V2, function (l) { return l[0] === "Rui" && l[1] === "Norte"; }))],
    conf: [{ a: "G5", v: so(V2, function (l) { return l[0] === "Rui" && l[1] === "Norte"; }), fn: "SUMIFS" }] }, B),
  // 2 · CONT.SES
  ob({ e: 1, fim: 10, t: "QUANTAS DA ANA: G5 = CONT.SES de vendas com VENDEDOR Ana.", keys: ["=CONT.SES(", "B5:B10", ";\"Ana\")"],
    vals: A.vals.concat([["F5", [["VENDAS DA ANA"]]]]), alvo: "G5", viva: [viva("G5", nm(V1, function (l) { return l[0] === "Ana"; }))],
    conf: [{ a: "G5", v: nm(V1, function (l) { return l[0] === "Ana"; }), fn: "COUNTIFS" }] }, A),
  ob({ e: 1, fim: 10, t: "BOLOS GRANDES: G5 = quantas vendas de Bolo com VALOR de 20 ou mais (critério \">=20\" entre aspas).", keys: ["=CONT.SES(", "C5:C10;\"Bolo\"", ";D5:D10;\">=20\")"],
    vals: A.vals.concat([["F5", [["BOLOS >= 20"]]]]), alvo: "G5", viva: [viva("G5", nm(V1, function (l) { return l[1] === "Bolo" && l[2] >= 20; }))],
    conf: [{ a: "G5", v: nm(V1, function (l) { return l[1] === "Bolo" && l[2] >= 20; }), fn: "COUNTIFS", re: />=20/ }] }, A),
  ob({ e: 1, fim: 10, t: "FORA DO SUL: G5 = quantos atendimentos do Rui NÃO foram na região Sul (diferente é \"<>Sul\").", keys: ["?"],
    vals: B.vals.concat([["F5", [["RUI FORA DO SUL"]]]]), alvo: "G5", viva: [viva("G5", nm(V2, function (l) { return l[0] === "Rui" && l[1] !== "Sul"; }))],
    conf: [{ a: "G5", v: nm(V2, function (l) { return l[0] === "Rui" && l[1] !== "Sul"; }), fn: "COUNTIFS", re: /<>SUL/ }] }, B),
  // 3 · MÉDIASES
  ob({ e: 2, fim: 10, t: "MÉDIA DO BOLO: G5 = MÉDIASES do VALOR onde o PRODUTO é Bolo.", keys: ["=MÉDIASES(", "D5:D10", ";C5:C10;\"Bolo\")"],
    vals: A.vals.concat([["F5", [["MÉDIA DO BOLO"]]]]), nf: [["G5", "0.0"]], alvo: "G5", viva: [viva("G5", md(V1, function (l) { return l[1] === "Bolo"; }))],
    conf: [{ a: "G5", v: md(V1, function (l) { return l[1] === "Bolo"; }), fn: "AVERAGEIFS" }] }, A),
  ob({ e: 2, fim: 10, t: "MÉDIA DO NORTE ACIMA DE 10: G5 = média das HORAS do Norte só dos atendimentos com mais de 10 horas (\">10\").", keys: ["=MÉDIASES(", "D5:D10", ";C5:C10;\"Norte\"", ";D5:D10;\">10\")"],
    vals: B.vals.concat([["F5", [["NORTE > 10"]]]]), nf: [["G5", "0.0"]], alvo: "G5", viva: [viva("G5", md(V2, function (l) { return l[1] === "Norte" && l[2] > 10; }))],
    conf: [{ a: "G5", v: md(V2, function (l) { return l[1] === "Norte" && l[2] > 10; }), fn: "AVERAGEIFS", re: />10/ }] }, B),
  ob({ e: 2, fim: 10, t: "TICKET DA BIA: G5 = valor médio das vendas da Bia, com uma casa decimal no formato.", keys: ["?"],
    vals: A.vals.concat([["F5", [["MÉDIA DA BIA"]]]]), alvo: "G5", viva: [viva("G5", md(V1, function (l) { return l[0] === "Bia"; }))],
    conf: [{ a: "G5", v: md(V1, function (l) { return l[0] === "Bia"; }), fn: "AVERAGEIFS", nf: /0[.,]0/ }] }, A),
  // 4 · CRITÉRIO NA CÉLULA
  ob({ e: 3, fim: 10, t: "QUEM ESTÁ EM G4: G5 = SOMASES do VALOR com o vendedor escrito em G4 (aponte a célula, sem aspas). Troque G4 e veja mudar.", keys: ["=SOMASES(", "D5:D10", ";B5:B10;G4)"],
    vals: A.vals.concat([["F4:G4", [["VENDEDOR", "Bia"]]], ["F5", [["TOTAL"]]]]), alvo: "G5", viva: [["G5", "SUMIFS(D5:D10,B5:B10,G4)", "n"]],
    conf: [{ a: "G5", fn: "SUMIFS", re: /,\$?G\$?\d+\)/, ok: function () { return true; } }],
    extra: async function (H, ctx) { var r = H.r("G4:G5"); r.load("values"); await ctx.sync(); var q = r.values[0][0]; return r.values[1][0] === so(V1, function (l) { return u.igual(l[0], q); }); } }, A),
  ob({ e: 3, fim: 10, t: "A PARTIR DE G4: G5 = quantas vendas têm VALOR maior ou igual ao número de G4 (\">=\"&G4).", keys: ["=CONT.SES(", "D5:D10", ";\">=\"&G4)"],
    vals: A.vals.concat([["F4:G4", [["VALOR MÍN.", 20]]], ["F5", [["QUANTAS"]]]]), alvo: "G5", viva: [["G5", "COUNTIFS(D5:D10,\">=\"&G4)", "n"]],
    conf: [{ a: "G5", fn: "COUNTIFS", re: /">="&\$?G\$?\d+/, ok: function () { return true; } }],
    extra: async function (H, ctx) { var r = H.r("G4:G5"); r.load("values"); await ctx.sync(); var m = r.values[0][0]; return typeof m === "number" && r.values[1][0] === nm(V1, function (l) { return l[2] >= m; }); } }, A),
  ob({ e: 3, fim: 10, t: "ABAIXO DO TETO: G5 = soma das HORAS menores que o número em G4 (use a célula no critério, não digite o número).", keys: ["?"],
    vals: B.vals.concat([["F4:G4", [["TETO", 20]]], ["F5", [["ABAIXO DO TETO"]]]]), alvo: "G5", viva: [["G5", "SUMIFS(D5:D10,D5:D10,\"<\"&G4)", "n"]],
    conf: [{ a: "G5", fn: "SUMIFS", re: /"<"&\$?G\$?\d+/, ok: function () { return true; } }],
    extra: async function (H, ctx) { var r = H.r("G4:G5"); r.load("values"); await ctx.sync(); var m = r.values[0][0]; return typeof m === "number" && r.values[1][0] === so(V2, function (l) { return l[2] < m; }); } }, B),
  // 5 · BDSOMA / BDCONTAR
  ob({ e: 4, fim: 10, t: "GRADE: escreva Bia em F5 (embaixo de VENDEDOR) e faça G7 = BDSOMA(B4:D10;\"VALOR\";F4:F5).", keys: ["F5: Bia", "=BDSOMA(", "B4:D10;\"VALOR\"", ";F4:F5)"],
    vals: A.vals.concat([["F4", [["VENDEDOR"]]], ["F7", [["TOTAL"]]]]), grade: "F4:F5", alvo: "G7", viva: [viva("G7", so(V1, function (l) { return l[0] === "Bia"; }))],
    conf: [{ a: "F5", v: "Bia", f: false }, { a: "G7", v: so(V1, function (l) { return l[0] === "Bia"; }), fn: "DSUM" }] }, A),
  ob({ e: 4, fim: 10, t: "CONTAR NA GRADE: F5 = Norte (embaixo de REGIÃO) e G7 = BDCONTAR do campo HORAS com essa grade.", keys: ["F5: Norte", "=BDCONTAR(", "B4:D10;\"HORAS\"", ";F4:F5)"],
    vals: B.vals.concat([["F4", [["REGIÃO"]]], ["F7", [["QUANTOS"]]]]), grade: "F4:F5", alvo: "G7", viva: [viva("G7", nm(V2, function (l) { return l[1] === "Norte"; }))],
    conf: [{ a: "F5", v: "Norte", f: false }, { a: "G7", v: nm(V2, function (l) { return l[1] === "Norte"; }), re: /DCOUNTA?\(/ }] }, B),
  ob({ e: 4, fim: 10, t: "MÉDIA PELA GRADE: monte em F4:F5 a condição VALOR de 20 ou mais e faça G7 = BDMÉDIA do VALOR.", keys: ["?"],
    vals: A.vals.concat([["F7", [["MÉDIA"]]]]), grade: "F4:F5", alvo: "G7", nf: [["G7", "0.0"]], viva: [viva("G7", md(V1, function (l) { return l[2] >= 20; }))],
    conf: [{ a: "F4", v: "VALOR", f: false }, { a: "F5", v: ">=20", f: false }, { a: "G7", v: md(V1, function (l) { return l[2] >= 20; }), fn: "DAVERAGE" }] }, A),
  // 6 · OU NAS LINHAS
  ob({ e: 5, fim: 11, t: "OU: F5 = Ana e F6 = Caio (uma em cada linha) e G8 = BDSOMA do VALOR com a grade F4:F6.", keys: ["F5: Ana", "F6: Caio", "=BDSOMA(", "B4:D10;\"VALOR\";F4:F6)"],
    vals: A.vals.concat([["F4", [["VENDEDOR"]]], ["F8", [["ANA OU CAIO"]]]]), grade: "F4:F6", alvo: "G8", viva: [viva("G8", so(V1, function (l) { return l[0] === "Ana" || l[0] === "Caio"; }))],
    conf: [{ a: "F5:F6", v: [["Ana"], ["Caio"]], f: false }, { a: "G8", v: so(V1, function (l) { return l[0] === "Ana" || l[0] === "Caio"; }), fn: "DSUM", re: /,\$?F\$?\d+:\$?F\$?\d+\)/ }] }, A),
  ob({ e: 5, fim: 11, t: "E NA MESMA LINHA: F5 = Mogi e G5 = Ouro (lado a lado) e G8 = BDSOMA do VALOR com F4:G5.", keys: ["F5: Mogi", "G5: Ouro", "=BDSOMA(", "B4:D10;\"VALOR\";F4:G5)"],
    vals: E.vals.concat([["F4:G4", [["CIDADE", "PLANO"]]], ["F8", [["MOGI E OURO"]]]]), grade: "F4:G5", alvo: "G8", viva: [viva("G8", so(CL, function (l) { return l[0] === "Mogi" && l[1] === "Ouro"; }))],
    conf: [{ a: "F5:G5", v: [["Mogi", "Ouro"]], f: false }, { a: "G8", v: so(CL, function (l) { return l[0] === "Mogi" && l[1] === "Ouro"; }), fn: "DSUM" }] }, E),
  ob({ e: 5, fim: 11, t: "OU ENTRE COLUNAS: grade F4:G6 com CIDADE e PLANO. Some o VALOR de quem é de Poá OU tem plano Ouro (em G8, sem contar ninguém duas vezes).", keys: ["?"],
    vals: E.vals.concat([["F4:G4", [["CIDADE", "PLANO"]]], ["F8", [["POÁ OU OURO"]]]]), grade: "F4:G6", alvo: "G8", viva: [viva("G8", so(CL, function (l) { return l[0] === "Poá" || l[1] === "Ouro"; }))],
    conf: [{ a: "G8", v: so(CL, function (l) { return l[0] === "Poá" || l[1] === "Ouro"; }), fn: "DSUM" },
      { a: "F5:G6", f: false, ok: function (r) { var v = r.values, t = function (x) { return u.semAcento(String(x)).replace(/^=/, ""); };
        return (t(v[0][0]) === "poa" && v[0][1] === "" && v[1][0] === "" && t(v[1][1]) === "ouro") || (t(v[1][0]) === "poa" && v[1][1] === "" && v[0][0] === "" && t(v[0][1]) === "ouro"); } }] }, E),
  // 7 · TEXTO EXATO / BDEXTRAIR
  ob({ e: 6, fim: 10, t: "SÓ A ANA: na grade, Ana pega a Anabela. Escreva em F5 =\"=Ana\" (texto exato) e faça G7 = BDSOMA do VALOR.", keys: ["F5: =\"=Ana\"", "=BDSOMA(", "B4:D10;\"VALOR\";F4:F5)"],
    vals: C.vals.concat([["F4", [["VENDEDOR"]]], ["F7", [["SÓ A ANA"]]]]), grade: "F4:F5", alvo: "G7", viva: [viva("G7", so(V3, function (l) { return l[0] === "Ana"; }))],
    conf: [{ a: "F5", v: "=Ana", f: false }, { a: "G7", v: so(V3, function (l) { return l[0] === "Ana"; }), fn: "DSUM" }] }, C),
  ob({ e: 6, fim: 10, t: "BDEXTRAIR: F5 = texto exato da peça P-20 (=\"=P-20\") e G7 = BDEXTRAIR(B4:D10;\"PEÇA\";F4:F5). Sem o =, viria P-20 e P-200 e daria #NÚM!.", keys: ["F5: =\"=P-20\"", "=BDEXTRAIR(", "B4:D10;\"PEÇA\";F4:F5)"],
    vals: D.vals.concat([["F4", [["CÓDIGO"]]], ["F7", [["PEÇA"]]]]), grade: "F4:F5", alvo: "G7", viva: [["G7", "\"Porca\"", "t"]],
    conf: [{ a: "F5", v: "=P-20", f: false }, { a: "G7", v: "Porca", fn: "DGET" }] }, D),
  ob({ e: 6, fim: 10, t: "QUEM TEM 300: monte a grade em F4:F5 e traga em G7, com BDEXTRAIR, a PEÇA que tem ESTOQUE igual a 300.", keys: ["?"],
    vals: D.vals.concat([["F7", [["PEÇA"]]]]), grade: "F4:F5", alvo: "G7", viva: [["G7", "\"Prego\"", "t"]],
    conf: [{ a: "F4", v: "ESTOQUE", f: false }, { a: "F5", f: false, ok: function (r) { var x = r.values[0][0]; return x === 300 || /^=?300$/.test(String(x).replace(/\s/g, "")); } }, { a: "G7", v: "Prego", fn: "DGET" }] }, D),
  // 8 · SUBTOTAL E FILTRO AVANÇADO
  ob({ e: 7, fim: 10, t: "SUBTOTAL: G5 = SUBTOTAL(9;D5:D10), a soma que o Subtotal e a linha de total usam (ela ignora outros SUBTOTAIS).", keys: ["=SUBTOTAL(", "9;", "D5:D10)"],
    vals: A.vals.concat([["F5", [["TOTAL"]]]]), alvo: "G5", viva: [viva("G5", soma(col(V1, 2)))],
    conf: [{ a: "G5", v: soma(col(V1, 2)), fn: "SUBTOTAL", re: /SUBTOTAL\((9|109),/ }] }, A),
  ob({ e: 7, fim: 14, t: "FILTRO AVANÇADO: Dados › Avançado. Intervalo B4:D10, critérios F4:F5 (Ouro), copiar para F8:H8. Só os clientes Ouro aparecem embaixo do cabeçalho.", keys: ["Dados", "Avançado", "Copiar para outro local", "F4:F5", "F8:H8"],
    vals: E.vals.concat([["F4:F5", [["PLANO"], ["Ouro"]]], ["F8:H8", [CAB4]]]), grade: "F4:F5", alvo: "F9:H11",
    conf: [{ a: "F9:H11", v: onde(CL, function (l) { return l[1] === "Ouro"; }), f: false }, nada("F12:H13")] }, E),
  { e: 7, fim: 18, t: "SUBTOTAL POR SETOR: classifique pelo SETOR e use Dados › Subtotal (a cada alteração em SETOR, Soma, em MINUTOS).", keys: ["?"],
    cab: ["B4:C4", ["SETOR", "MINUTOS"]], vals: [["B5:C11", ST]], grade: "B4:C11",
    monta: async function (H, ctx) { try { H.r("5:19").ungroup("ByRows"); await ctx.sync(); } catch (e) { } },
    confere: async function (H, ctx) { var r = H.r("B5:C17"); r.load("formulas,values"); await ctx.sync(); var s = subtot(r.formulas, r.values, 0, 1); return s.ok && s.grupos === 3 && Math.abs(s.total - soma(col(ST, 1))) < 1e-6; } }
];
if (PALCO.teste) PALCO.teste.pista16 = { OBST: OBST, subtot: subtot, V1: V1, V2: V2, V3: V3, CD: CD, CL: CL, ST: ST };

return {
  cod: 16, obst: OBST,
  estacoes: ["SOMASES", "CONT.SES", "MÉDIASES", "CRITÉRIO NA CÉLULA", "BDSOMA E BDCONTAR", "OU NAS LINHAS", "TEXTO EXATO E BDEXTRAIR", "SUBTOTAL E FILTRO"],
  emo: ["➕", "🔢", "⚖️", "🎯", "🗂️", "🔀", "🔒", "📑"],
  regra: "Cada obstáculo pede a função da estação. As luzes acendem verde quando a sua fórmula dá o resultado certo; nas grades, a conferência também olha o critério que você escreveu.",
  aviso: { ic: "🔭", t: "Desafio: O CÉU SOB ENCOMENDA", d: "No Observatório da Serra, a astrônoma Iara recebe pedidos de visitantes: quantas estrelas, qual brilho, quais constelações. Você escreve as consultas e a cúpula acende o céu que elas encontram, noite após noite.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Céu sob Encomenda (🎧 use fone)." }
};
