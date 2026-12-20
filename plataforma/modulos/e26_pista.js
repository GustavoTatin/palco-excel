// PALCO EXCEL · Encontro 26 · PISTA NINJA DA IA E DO REGEX (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// Cada bloco começa em B4: os dados ficam em B e C, o aluno trabalha em D (e E). O PALCO confere fórmula + resultado (nada de valor digitado,
// a não ser nos bonecos da fronteira e nas caixas de seleção, que SÃO valores).
// sol = a resposta (só para o guia do professor).
var u = PALCO.motor.u, T = PALCO.oficina26;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function cab(H, a, nomes, cor) { var c = H.r(a); c.values = [nomes]; c.format.fill.color = cor; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
async function ler(H, ctx, a) { var r = H.r(a); r.load("values,formulas"); await ctx.sync(); return { v: r.values, f: r.formulas }; }
function ult(n) { return 4 + n; }
// coluna D calculada a partir dos dados (fórmula com a função fn e os valores esperados)
function colD(e, t, keys, cabs, dados, esp, fn, sol, opc) {
  opc = opc || {}; var n = dados.length, larg = dados[0].length, L = String.fromCharCode(66 + larg); // coluna da resposta
  return { e: e, fim: Math.max(9, ult(n) + 1), t: t, keys: keys, sol: sol, foco: L + "5",
    monta: async function (H) { cab(H, "B4:" + L + "4", cabs, u.COR[e]); H.r("B5:" + String.fromCharCode(65 + larg) + ult(n)).values = dados; if (opc.texto) H.r("B5:B" + ult(n)).numberFormat = col(dados.map(function () { return "@"; })); H.alvo(L + "5:" + L + ult(n)); },
    confere: async function (H, ctx) { var o = await ler(H, ctx, L + "5:" + L + ult(n)); return T.colOk(o, esp, fn) && (!opc.semC || o.f.every(function (l) { return !T.citaCol(l[0], opc.semC); })); } };
}
// AGRUPARPOR em E5, conferido no despejo
function grupo(e, t, keys, dados, pares, sol) {
  var n = dados.length;
  return { e: e, fim: Math.max(ult(n), 12), t: t, keys: keys, sol: sol, foco: "E5",
    monta: async function (H) { cab(H, "B4:C4", dados[0], u.COR[e]); H.r("B5:C" + (3 + n)).values = dados.slice(1); H.r("E4").values = [["RESUMO (E5)"]]; H.r("E4").format.font.bold = true; },
    confere: async function (H, ctx) { var o = await ler(H, ctx, "E5:F12"); return T.eF(o.f[0][0]) && u.temFn(o.f[0][0], "GROUPBY") && T.noDespejo(o.v, pares); } };
}
// bonecos da fronteira em B5:B7 (a IA já está em C5:C7)
function fronteira(e, t, keys, req, ia, bon, sol) {
  return { e: e, fim: 9, t: t, keys: keys, sol: sol, foco: "B5",
    monta: async function (H) { H.r("B3").values = [["Requisito: " + req]]; H.r("B3").format.font.italic = true; cab(H, "B4:C4", ["BONECO ✍️", "🤖 IA"], u.COR[e]); H.r("B5:B7").format.fill.color = "#FFF2CC";
      H.r("C5:C7").formulas = serie(3, function (i) { return [ia.replace(/#/g, u.desloca("B" + (5 + i), H.off))]; }); },
    confere: async function (H, ctx) { var o = await ler(H, ctx, "B5:B7"), xs = o.v.map(function (l) { return l[0]; }).sort(function (a, b) { return a - b; });
      return o.f.every(function (l) { return !T.eF(l[0]); }) && bon.every(function (b, i) { return T.perto(xs[i], b); }); } };
}
// 2ª solução em D5:D(n) + contador de divergências em E5
function confere2(e, t, keys, req, ia, xs, spec, div, sol) {
  var n = xs.length;
  return { e: e, fim: Math.max(9, ult(n) + 1), t: t, keys: keys, sol: sol, foco: "D5",
    monta: async function (H) { H.r("B3").values = [["Requisito: " + req]]; H.r("B3").format.font.italic = true; cab(H, "B4:E4", ["ENTRADA", "🤖 IA", "2ª SOLUÇÃO ✍️", "DIVERGÊNCIAS ✍️"], u.COR[e]);
      H.r("B5:B" + ult(n)).values = col(xs); H.r("C5:C" + ult(n)).formulas = serie(n, function (i) { return [ia.replace(/#/g, u.desloca("B" + (5 + i), H.off))]; }); H.alvo("D5:D" + ult(n)); },
    confere: async function (H, ctx) { var o = await ler(H, ctx, "D5:D" + ult(n)), c = await ler(H, ctx, "E5");
      return T.colOk(o, xs.map(spec)) && o.f.every(function (l) { return !T.citaCol(l[0], "C"); }) && T.eF(c.f[0][0]) && T.perto(c.v[0][0], div); } };
}
// caixas de seleção em D5:D(n) marcadas pela regra + contagem em E5
function caixas(e, t, keys, cabs, dados, marca, sol) {
  var n = dados.length;
  return { e: e, fim: Math.max(9, ult(n) + 1), t: t, keys: keys, sol: sol, foco: "D5",
    monta: async function (H) { cab(H, "B4:E4", cabs.concat(["☑️", "MARCADAS ✍️"]), u.COR[e]); H.r("B5:C" + ult(n)).values = dados; },
    confere: async function (H, ctx) { var o = await ler(H, ctx, "D5:D" + ult(n)), c = await ler(H, ctx, "E5"), k = 0;
      var ok = o.v.every(function (l, i) { var m = marca(dados[i]); if (m) k++; return l[0] === m && !T.eF(o.f[i][0]); });
      return ok && T.eF(c.f[0][0]) && T.perto(c.v[0][0], k); } };
}
var IDADES = [[ "Ana", 17], ["Bia", 18], ["Caio", 34], ["Davi", 12], ["Eva", 18]];
var TOT = [["Loja A", 900, 30], ["Loja B", 450, 0], ["Loja C", 1200, 40], ["Loja D", 0, 0], ["Loja E", 300, 12]];
var CEPS = ["08673-010", "08673010", "1234-567", "40020-000", "ABCDE-FGH", "57000-0001"];
var PLACAS = ["ABC1D23", "abc1d23", "AB1CD23", "RIO2A18", "ABC-1D23", "XYZ9Z99"];
var CODS = ["PED-0427", "PED-12AB", "ped-0001", "PED-9999", "PED-04271", "XPED-1234"];
var FRASES = ["Pedido PED-0427 saiu", "PED-1180 aguardando", "Troca do PED-0033 aprovada", "Cliente cobra o PED-7721"];
var MAILS = ["Escreva para bia.rocha@fic.com.br", "suporte_ti@empresa.net responde", "Copiar caio.m@escola.org e mais ninguém"];
var LOTES = ["Lote 45 chegou", "Chegaram 120 caixas", "Faltam 7 peças no lote", "Total de 3050 itens"];
var FONES = ["(11) 98765-4321", "(19) 3456-7890", "+55 (21) 97777-0000"];
var CPFS = ["111.444.777-35", "222.333.444-05", "999.888.777-66"];
var NOMES = ["Ana   Souza", "Bia  Rocha   Lima", "Caio    Mendes"];
var VENDAS = [["REGIÃO", "VALOR"], ["Sul", 300], ["Norte", 120], ["Sul", 450], ["Leste", 80], ["Norte", 260], ["Sul", 50], ["Leste", 400], ["Norte", 70]];
var NOTAS2 = [["TURMA", "NOTA"], ["A", 8], ["B", 6], ["A", 9], ["C", 5], ["B", 8], ["C", 7], ["A", 7], ["B", 4]];
var CHAMADOS = [["SETOR", "CHAMADO"], ["TI", "C-101"], ["RH", "C-102"], ["TI", "C-103"], ["Compras", "C-104"], ["TI", "C-105"], ["RH", "C-106"]];
function agrupa(D, f) { var o = {}; D.slice(1).forEach(function (l) { (o[l[0]] = o[l[0]] || []).push(l[1]); }); return Object.keys(o).map(function (k) { return [k, f(o[k])]; }); }
var OBST = [
  colD(0, "TRADUÇÃO: a IA respondeu =IF(C5>=18,\"ADULTO\",\"MENOR\"). Em D5:D9, a mesma fórmula no Excel em português.", ["=SE(", ";", "\"ADULTO\"", "Ctrl+D"],
    ["NOME", "IDADE", "FAIXA ✍️"], IDADES, IDADES.map(function (l) { return l[1] >= 18 ? "ADULTO" : "MENOR"; }), "IF", "D5 =SE(C5>=18;\"ADULTO\";\"MENOR\") e Ctrl+D"),
  colD(0, "TRADUÇÃO 2: a IA respondeu =IFERROR(C5/D5,0) para o preço médio (total ÷ itens; sem itens, 0). Em E5:E9, em português.", ["?"],
    ["LOJA", "TOTAL", "ITENS", "MÉDIO ✍️"], TOT, TOT.map(function (l) { return l[2] ? l[1] / l[2] : 0; }), "IFERROR", "E5 =SEERRO(C5/D5;0) e Ctrl+D"),
  { e: 0, fim: 13, t: "TRADUÇÃO 3: a IA respondeu =SUMIFS(C5:C12,B5:B12,\"Norte\",C5:C12,\">100\"). Em E5, em português.", keys: ["?"], sol: "E5 =SOMASES(C5:C12;B5:B12;\"Norte\";C5:C12;\">100\") = 380", foco: "E5",
    monta: async function (H) { cab(H, "B4:C4", VENDAS[0], u.COR[0]); H.r("B5:C12").values = VENDAS.slice(1); H.r("E4").values = [["NORTE > 100 ✍️"]]; H.r("E4").format.font.bold = true; H.alvo("E5"); },
    confere: async function (H, ctx) { var o = await ler(H, ctx, "E5"); return T.eF(o.f[0][0]) && u.temFn(o.f[0][0], "SUMIFS") && T.perto(o.v[0][0], 380); } },
  fronteira(1, "FRONTEIRA: requisito \"desconto a partir de R$ 200\". A IA está em C5:C7. Em B5:B7 os três bonecos: um centavo abaixo, o limite exato e um centavo acima.", ["199,99", "200", "200,01"],
    "desconto a partir de R$ 200 (inclusive)", "=IF(#>200,\"DESCONTO\",\"\")", [199.99, 200, 200.01], "B5:B7 = 199,99 · 200 · 200,01 (no 200 a IA erra)"),
  fronteira(1, "FRONTEIRA 2: requisito \"aposentadoria aos 65 anos ou mais\" (idade em anos inteiros). Em B5:B7 os bonecos da fronteira.", ["?"],
    "APOSENTA com 65 anos ou mais", "=IF(#>65,\"APOSENTA\",\"TRABALHA\")", [64, 65, 66], "B5:B7 = 64 · 65 · 66"),
  fronteira(1, "FRONTEIRA 3: requisito \"aprovado com nota 7,0 ou mais\" (notas com uma casa). Em B5:B7 os bonecos da fronteira.", ["?"],
    "APROVADO com 7,0 ou mais", "=IF(#>7,\"APROVADO\",\"REPROVADO\")", [6.9, 7, 7.1], "B5:B7 = 6,9 · 7 · 7,1"),
  confere2(2, "CONFERÊNCIA: requisito \"dobro do valor menos 10\". A IA está em C. Em D5:D9 a sua 2ª solução (sem citar C) e em E5 o número de divergências.", ["=B5*2-10", "Ctrl+D", "=SOMARPRODUTO(--(C5:C9<>D5:D9))"],
    "dobro do valor menos 10", "=#*2-10", [5, 12, 0, 40, 7.5], function (x) { return 2 * x - 10; }, 0, "D5 =(B5-5)*2 e Ctrl+D; E5 =SOMARPRODUTO(--(C5:C9<>D5:D9)) = 0"),
  confere2(2, "CONFERÊNCIA 2: requisito \"MEIA para menores de 12\". Em D5:D9 a sua 2ª solução e em E5 as divergências com a IA.", ["?"],
    "MEIA para menores de 12 anos; senão INTEIRA", "=IF(#<=12,\"MEIA\",\"INTEIRA\")", [8, 12, 13, 30, 11], function (x) { return x < 12 ? "MEIA" : "INTEIRA"; }, 1, "D5 =SE(B5<12;\"MEIA\";\"INTEIRA\") e Ctrl+D; E5 = 1 (o 12)"),
  confere2(2, "CONFERÊNCIA 3: requisito \"frete 0 a partir de 100; senão 9,90\". 2ª solução em D5:D10 e divergências em E5.", ["?"],
    "frete 0 a partir de R$ 100; abaixo, R$ 9,90", "=IF(#>100,0,9.9)", [50, 100, 150, 100, 99.99, 300], function (x) { return x >= 100 ? 0 : 9.9; }, 2, "D5 =SE(B5>=100;0;9,9) e Ctrl+D; E5 = 2 (os dois 100)"),
  colD(3, "REGEXTEST: em C5:C10, VERDADEIRO só para CEP no formato 00000-000 (nada antes nem depois).", ["=REGEXTEST(B5;\"^\\d{5}-\\d{3}$\")", "Ctrl+D"],
    ["CEP", "VÁLIDO? ✍️"], col(CEPS), CEPS.map(function (c) { return /^\d{5}-\d{3}$/.test(c); }), "REGEXTEST", "C5 =REGEXTEST(B5;\"^\\d{5}-\\d{3}$\")", { texto: true }),
  colD(3, "REGEXTEST 2: em C5:C10, VERDADEIRO só para placa Mercosul (3 letras MAIÚSCULAS, algarismo, letra MAIÚSCULA, 2 algarismos).", ["?"],
    ["PLACA", "VÁLIDA? ✍️"], col(PLACAS), PLACAS.map(function (c) { return /^[A-Z]{3}\d[A-Z]\d{2}$/.test(c); }), "REGEXTEST", "C5 =REGEXTEST(B5;\"^[A-Z]{3}\\d[A-Z]\\d{2}$\")", { texto: true }),
  colD(3, "REGEXTEST 3: em C5:C10, VERDADEIRO só para código PED- seguido de exatamente 4 algarismos, em maiúsculas.", ["?"],
    ["CÓDIGO", "VÁLIDO? ✍️"], col(CODS), CODS.map(function (c) { return /^PED-\d{4}$/.test(c); }), "REGEXTEST", "C5 =REGEXTEST(B5;\"^PED-\\d{4}$\")", { texto: true }),
  colD(4, "REGEXEXTRACT: em C5:C8, só o código do pedido (PED- e 4 algarismos) de cada frase.", ["=REGEXEXTRACT(B5;\"PED-\\d{4}\")", "Ctrl+D"],
    ["FRASE", "PEDIDO ✍️"], col(FRASES), FRASES.map(function (f) { return /PED-\d{4}/.exec(f)[0]; }), "REGEXEXTRACT", "C5 =REGEXEXTRACT(B5;\"PED-\\d{4}\")"),
  colD(4, "REGEXEXTRACT 2: em C5:C7, só o e-mail de cada frase.", ["?"],
    ["FRASE", "E-MAIL ✍️"], col(MAILS), MAILS.map(function (f) { return /[\w.]+@[\w.]+/.exec(f)[0]; }), "REGEXEXTRACT", "C5 =REGEXEXTRACT(B5;\"[\\w.]+@[\\w.]+\")"),
  colD(4, "REGEXEXTRACT 3: em C5:C8, o primeiro número de cada frase (como texto).", ["?"],
    ["FRASE", "NÚMERO ✍️"], col(LOTES), LOTES.map(function (f) { return /\d+/.exec(f)[0]; }), "REGEXEXTRACT", "C5 =REGEXEXTRACT(B5;\"\\d+\")"),
  colD(5, "REGEXREPLACE: em C5:C7, só os algarismos de cada telefone.", ["=REGEXREPLACE(B5;\"\\D\";\"\")", "Ctrl+D"],
    ["TELEFONE", "SÓ DÍGITOS ✍️"], col(FONES), FONES.map(function (f) { return f.replace(/\D/g, ""); }), "REGEXREPLACE", "C5 =REGEXREPLACE(B5;\"\\D\";\"\")"),
  colD(5, "REGEXREPLACE 2: em C5:C7, os CPFs fictícios só com os dígitos.", ["?"],
    ["CPF", "SÓ DÍGITOS ✍️"], col(CPFS), CPFS.map(function (f) { return f.replace(/\D/g, ""); }), "REGEXREPLACE", "C5 =REGEXREPLACE(B5;\"\\D\";\"\")"),
  colD(5, "REGEXREPLACE 3: em C5:C7, os nomes com um espaço só entre as palavras (troque \" +\", um ou mais espaços, por \" \").", ["?"],
    ["NOME", "ARRUMADO ✍️"], col(NOMES), NOMES.map(function (f) { return f.replace(/ +/g, " "); }), "REGEXREPLACE", "C5 =REGEXREPLACE(B5;\" +\";\" \")"),
  grupo(6, "AGRUPARPOR: em E5, o total de VALOR por REGIÃO (uma fórmula só).", ["=AGRUPARPOR(B5:B12;C5:C12;SOMA)"], VENDAS, agrupa(VENDAS, function (v) { return v.reduce(function (s, x) { return s + x; }, 0); }), "E5 =AGRUPARPOR(B5:B12;C5:C12;SOMA)"),
  grupo(6, "AGRUPARPOR 2: em E5, a MÉDIA das notas por TURMA.", ["?"], NOTAS2, agrupa(NOTAS2, function (v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; }), "E5 =AGRUPARPOR(B5:B12;C5:C12;MÉDIA)"),
  grupo(6, "AGRUPARPOR 3: em E5, quantos chamados cada SETOR abriu (CONT.VALORES).", ["?"], CHAMADOS, agrupa(CHAMADOS, function (v) { return v.length; }), "E5 =AGRUPARPOR(B5:B10;C5:C10;CONT.VALORES)"),
  caixas(7, "CAIXAS: em D5:D9 caixas de seleção (Inserir › Caixa de Seleção), marcadas só nas notas 7 ou mais; em E5 a contagem das marcadas.", ["D5:D9", "Inserir", "Caixa de Seleção", "Espaço", "=CONT.SE(D5:D9;VERDADEIRO)"],
    ["ALUNO", "NOTA"], [["Ana", 8], ["Bia", 6.5], ["Caio", 7], ["Davi", 9], ["Eva", 5]], function (l) { return l[1] >= 7; }, "D5, D7 e D8 marcadas; E5 =CONT.SE(D5:D9;VERDADEIRO) = 3"),
  caixas(7, "CAIXAS 2: em D5:D10 caixas de seleção, marcadas só onde o STATUS é OK; em E5 a contagem.", ["?"],
    ["TESTE", "STATUS"], [["Fronteira", "OK"], ["Vazio", "FALHOU"], ["Zero", "OK"], ["Texto", "OK"], ["Teto", "FALHOU"], ["Ramo", "OK"]], function (l) { return l[1] === "OK"; }, "D5, D7, D8 e D10 marcadas; E5 = 4"),
  caixas(7, "CAIXAS 3: em D5:D9 caixas de seleção, marcadas só nos protótipos com divergência 0; em E5 a contagem das marcadas.", ["?"],
    ["PROTÓTIPO", "DIVERGÊNCIAS"], [["P1", 0], ["P2", 3], ["P3", 0], ["P4", 1], ["P5", 0]], function (l) { return l[1] === 0; }, "D5, D7 e D9 marcadas; E5 = 3")
];
if (PALCO.teste) PALCO.teste.pista26 = { OBST: OBST };

return {
  cod: 26, obst: OBST,
  estacoes: ["TRADUÇÃO", "FRONTEIRA", "CONFERÊNCIA", "REGEXTEST", "REGEXEXTRACT", "REGEXREPLACE", "AGRUPARPOR", "CAIXAS DE SELEÇÃO"],
  emo: ["🌎", "🧱", "⚖️", "✅", "✂️", "🧽", "📊", "☑️"],
  regra: "Cada bloco começa em B4. Escreva as fórmulas no Excel em português, na coluna indicada. Nas fronteiras, os bonecos são valores digitados; nas caixas, use Inserir › Caixa de Seleção. Nada de copiar a coluna da IA na sua 2ª solução.",
  aviso: { ic: "🚗", t: "Desafio: O LABORATÓRIO DE CRASH TEST", d: "Uma IA projeta os carros (fórmulas); você traduz, monta o boneco que faz o carro bater, escreve a sua 2ª solução, conserta e caça mutantes. O PALCO solta a bateria antes de aceitar cada decisão.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Laboratório de Crash Test (🎧 use fone)." }
};
