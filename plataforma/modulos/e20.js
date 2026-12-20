// PALCO EXCEL · Encontro 20 · Matrizes dinâmicas, LET e LAMBDA (motor comum: motor.js)
// Etapas: Despejo Relâmpago (aquecimento, uma rodada só) · A bilheteria elástica (10 comandos) · Pista Ninja · Reflexão · Desafio O PAINEL DA RODOVIÁRIA (e20_painel.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Formato escolhido para o aquecimento: cada pedido é UMA fórmula que despeja o resultado numa coluna própria (L a R), para a turma ver o derramamento acontecer.
// Comandos novos: SEQUÊNCIA, CLASSIFICAR, CLASSIFICARPOR, FILTRO (uma e duas condições, com o "se vazio"), ÚNICO, a referência de despejo (E5#),
// EMPILHARV, LET e LAMBDA com nome (Gerenciador de Nomes).
// Fórmulas pela API vão em inglês com vírgula (SEQUENCE, SORT, SORTBY, FILTER, UNIQUE, VSTACK, LET, LAMBDA); o Excel do aluno mostra os nomes em português.
// A física da aula: UMA fórmula, o resultado inteiro. Ela DERRAMA nas células de baixo e do lado, e cresce ou encolhe sozinha quando os dados mudam.
// Conferência das fórmulas que derramam: a célula-âncora tem a fórmula e a área derramada (getSpillingToRangeOrNullObject) tem o tamanho e os valores certos.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function hm(h, m) { return (h * 60 + m) / 1440; }
function igualV(a, b) { return typeof b === "number" ? typeof a === "number" && Math.abs(a - b) < 1e-6 : a === b; }
function mesmo(V, E) {
  if (!V || V.length !== E.length) return false;
  return E.every(function (l, i) { return V[i] && V[i].length === l.length && l.every(function (x, j) { return igualV(V[i][j], x); }); });
}
function col(v) { return v.map(function (x) { return [x]; }); }
function cl(T, j) { return T.map(function (l) { return l[j]; }); }
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function letra(n) { var c = ""; n++; while (n > 0) { var r = (n - 1) % 26; c = String.fromCharCode(65 + r) + c; n = Math.floor((n - 1) / 26); } return c; }
function cel(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a)); var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c - 1]; }
function area(a, E) { var c = cel(a); return a + ":" + letra(c[1] + E[0].length - 1) + (c[0] + E.length - 1); }
function despejo(a) { var x = a.replace(/\$/g, ""); return new RegExp(x + "#|ANCHORARRAY\\(" + x + "\\)"); }
function ordena(T, j, dir) { return T.map(function (l, i) { return [l, i]; }).sort(function (a, b) { var x = a[0][j], y = b[0][j]; var c = typeof x === "number" ? x - y : String(x).localeCompare(String(y), "pt-BR", { sensitivity: "base" }); return (dir || 1) * c || a[1] - b[1]; }).map(function (p) { return p[0]; }); }
function unicos(v) { var o = []; v.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }

// ======================================================================= AQUECIMENTO · DESPEJO RELÂMPAGO (os comandos NOVOS da E20, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista. Linhas do dia em H4:J12, linhas novas em H14:H17; cada fórmula que derrama tem a sua coluna (L a R).
var LIN = [["Santos", "Litoral Sul", 12], ["Campinas", "Expresso Tietê", 0], ["Santos", "Expresso Tietê", 5], ["Sorocaba", "Litoral Sul", 20],
  ["Campinas", "Litoral Sul", 8], ["Taubaté", "Expresso Tietê", 3], ["Santos", "Litoral Sul", 1], ["Bertioga", "Expresso Tietê", 15]];
var NOVAS = ["Ubatuba", "Itu", "Atibaia"];
// pedido que DERRAMA: a âncora tem a fórmula com as funções; a área derramada tem exatamente o tamanho e os valores esperados
function dq(a, E, fns, re) {
  var ar = area(a, E);
  return { a: a, prep: function (ctx, ws) { var s = ws.getRange(a).getSpillingToRangeOrNullObject(); s.load("address"); return s; },
    ok: function (x, q, h) {
      var u = U(); if (!u.eF(x.f) || ![].concat(fns).every(function (n) { return u.temFn(x.f, n); }) || (re && !re.test(u.norm(x.f)))) return false;
      if (E.length > 1 || E[0].length > 1) { if (!h || h.isNullObject || String(h.address).split("!").pop().replace(/\$/g, "") !== ar) return false; }
      return mesmo(q(ar).v, E);
    } };
}
function d1(v, fns, re) { return { ok: function (x) { var u = U(); return u.eF(x.f) && igualV(x.v, v) && [].concat(fns).every(function (n) { return u.temFn(x.f, n); }) && (!re || re.test(u.norm(x.f))); } }; }
var DEST = cl(LIN, 0), EMP = cl(LIN, 1), VAG = cl(LIN, 2);
var AQ = {
  cod: 20, aba: "AQUECIMENTO E20", titulo: "DESPEJO <span>RELÂMPAGO</span>", ic: "🌊", t3: 300, t2: 480, linhas: 26,
  regra1: "Os comandos novos da aula, juntos com o professor: SEQUÊNCIA, CLASSIFICAR, CLASSIFICARPOR, FILTRO (com uma e duas condições), ÚNICO, o despejo Q5#, EMPILHARV, LET e LAMBDA. As linhas do dia estão em H4:J12.",
  dica: "Escreva a fórmula SÓ na primeira célula e aperte Enter: o resultado DERRAMA sozinho para baixo. Se aparecer #DESPEJAR!, tem alguma coisa no caminho.",
  apoio: "Cada fórmula que derrama tem a sua coluna (L a R). Os textos e números são conferidos exatos.",
  monta: async function (ws, ctx) {
    function g(a) { return ws.getRange(a); }
    function cab(a, cor) { var c = g(a); c.format.fill.color = cor; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
    g("H3").values = [["🚌 LINHAS DO DIA"]]; g("H3").format.font.bold = true; g("H3").format.font.color = "#1B4F72";
    g("H4:J12").values = [["DESTINO", "EMPRESA", "VAGAS"]].concat(LIN); cab("H4:J4", "#1B4F72");
    g("H14:H17").values = [["LINHAS NOVAS"]].concat(col(NOVAS)); cab("H14", "#7D6608");
    g("L3").values = [["🌊 AQUI O RESULTADO DERRAMA (uma fórmula só, na linha 5)"]]; g("L3").format.font.bold = true; g("L3").format.font.color = "#117A65";
    g("L4:R4").values = [["1 · SEQ", "2 · CLASS", "3 · CLASS.POR", "4 · FILTRO", "5 · FILTRO 2", "6 · ÚNICO", "8 · EMPILHA"]]; cab("L4:R4", "#117A65");
    var m = g("L5:R5"); m.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideVertical"].forEach(function (b) { var x = m.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; });
    g("H:H").format.columnWidth = 70; g("I:I").format.columnWidth = 96; g("J:J").format.columnWidth = 46; g("K:K").format.columnWidth = 14; g("L:R").format.columnWidth = 74;
    await ctx.sync();
  },
  pedidos: [[
    Q("L5: numere as 8 linhas de 1 a 8 com UMA fórmula (SEQUÊNCIA). Escreva só em L5.", ["=SEQUÊNCIA(", "8)"], dq("L5", col(serie(8, function (i) { return i + 1; })), "SEQUENCE")),
    Q("M5: os destinos de H5:H12 em ordem alfabética (CLASSIFICAR).", ["=CLASSIFICAR(", "H5:H12)"], dq("M5", col(ordena(col(DEST), 0).map(function (l) { return l[0]; })), "SORT")),
    Q("N5: os destinos ordenados pelas VAGAS, da maior para a menor (CLASSIFICARPOR com −1).", ["=CLASSIFICARPOR(", "H5:H12;J5:J12;", "-1)"], dq("N5", col(ordena(LIN, 2, -1).map(function (l) { return l[0]; })), "SORTBY")),
    Q("O5: só os destinos da Litoral Sul (FILTRO).", ["=FILTRO(", "H5:H12;", "I5:I12=\"Litoral Sul\")"], dq("O5", col(LIN.filter(function (l) { return l[1] === "Litoral Sul"; }).map(function (l) { return l[0]; })), "FILTER")),
    Q("P5: os destinos da Expresso Tietê COM 5 vagas ou mais: duas condições multiplicadas (*).", ["=FILTRO(", "H5:H12;", "(I5:I12=\"Expresso Tietê\")", "*(J5:J12>=5))"], dq("P5", col(LIN.filter(function (l) { return l[1] === "Expresso Tietê" && l[2] >= 5; }).map(function (l) { return l[0]; })), "FILTER", /\*/)),
    Q("Q5: cada destino uma vez só (ÚNICO).", ["=ÚNICO(", "H5:H12)"], dq("Q5", col(unicos(DEST)), "UNIQUE")),
    Q("Quantos destinos a lista da Q5 tem? Use o despejo inteiro: Q5# (cresce junto com a lista).", ["=CONT.VALORES(", "Q5#)"], d1(unicos(DEST).length, "COUNTA", despejo("Q5"))),
    Q("R5: as linhas do dia e, embaixo, as LINHAS NOVAS (H15:H17), numa lista só (EMPILHARV).", ["=EMPILHARV(", "H5:H12;", "H15:H17)"], dq("R5", col(DEST.concat(NOVAS)), "VSTACK")),
    Q("A média de vagas por linha, dando NOME às partes com LET: t = a soma, n = a contagem, e o resultado t/n.", ["=LET(", "t;SOMA(J5:J12);", "n;CONT.VALORES(J5:J12);", "t/n)"], d1(soma(VAG) / VAG.length, "LET")),
    Q("Crie uma função na hora com LAMBDA e use em J6: v = 0 vira \"LOTADO\", senão \"TEM VAGA\".", ["=LAMBDA(", "v;SE(v=0;\"LOTADO\";\"TEM VAGA\"))", "(J6)"], d1(VAG[1] === 0 ? "LOTADO" : "TEM VAGA", "LAMBDA"))]]
};

// ======================================================================= A BILHETERIA ELÁSTICA (10 comandos)
// Ferramentas dos blocos que derramam: a fórmula entra SÓ na âncora; a luz viva compara cada célula da área com o valor esperado (CHOOSE na regra).
// O valor esperado fica numa coluna de apoio escondida (AH em diante), na mesma linha: a regra compara cada célula com a sua vizinha de apoio.
// (Uma regra com a lista inteira estouraria o limite de 255 caracteres da formatação condicional.)
var APOIO = 33; // coluna AH
function vivaSp(H, a, E) {
  var ar = area(a, E), c = cel(a), ab = a.replace(/^([A-Z]+)(\d+)$/, "$$$1$$$2"), ap = letra(APOIO) + c[0];
  H.r(ap + ":" + letra(APOIO + E[0].length - 1) + (c[0] + E.length - 1)).values = E;
  H.r(letra(APOIO) + ":" + letra(APOIO + 7)).columnHidden = true;
  var ok = "IF(ISNUMBER(" + a + "),ROUND(" + a + ",6)=ROUND(" + ap + ",6),EXACT(" + a + "," + ap + "))";
  H.cf(ar, "=AND(ISFORMULA(" + ab + "),IFERROR(" + ok + ",FALSE))", U().OK, 0);
  H.cf(ar, "=AND(" + a + "<>\"\",NOT(IFERROR(AND(ISFORMULA(" + ab + ")," + ok + "),FALSE)))", U().RUIM, 1);
}
// lê a âncora e a área derramada (ou um bloco, se o Excel não tiver a leitura do derramamento)
async function lerSaida(H, ctx, a) {
  var c = H.r(a); c.load("formulas,values");
  try { var s = c.getSpillingToRangeOrNullObject(); s.load("address,values"); await ctx.sync(); return { f: String(c.formulas[0][0]), v: s.isNullObject ? c.values : s.values, spill: !s.isNullObject }; }
  catch (e) { await ctx.sync(); return { f: String(c.formulas[0][0]), v: c.values, spill: false }; }
}
// conferência de um bloco que derrama: fórmula na âncora, funções, regex (endereços deslocados com o bloco) e valores
function confSp(a, E, fns, reTxt, extra) {
  return async function (H, ctx) {
    var u = U(), x = await lerSaida(H, ctx, a);
    if (!u.eF(x.f) || ![].concat(fns || []).every(function (n) { return u.temFn(x.f, n); })) return false;
    if (reTxt && !new RegExp(u.desloca(reTxt, H.off)).test(u.norm(x.f))) return false;
    if (!mesmo(x.v, E)) return false;
    return extra ? !!(await extra(H, ctx)) : true;
  };
}
function escreve(a, f) { return async function (H) { H.r(a).formulas = [[U().desloca(f, H.off)]]; H.r(a).select(); }; }
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 2600 }; }

var TAB = [["Santos", "Litoral Sul", hm(9, 30), 12], ["Campinas", "Expresso Tietê", hm(6, 15), 0], ["Sorocaba", "Rápido Paulista", hm(14, 0), 20], ["Santos", "Expresso Tietê", hm(7, 45), 5],
  ["Taubaté", "Litoral Sul", hm(12, 0), 8], ["Bertioga", "Rápido Paulista", hm(18, 20), 2], ["Campinas", "Litoral Sul", hm(11, 10), 3], ["Ubatuba", "Expresso Tietê", hm(16, 40), 15]];
var CABT = ["DESTINO", "EMPRESA", "HORÁRIO", "VAGAS"], NFT = [["D5:D12", "hh:mm"]];
var POLT = serie(10, function (i) { return serie(4, function (j) { return i * 4 + j + 1; }); });
var E2 = ordena(TAB, 2), E3 = col(ordena(TAB, 3, -1).map(function (l) { return l[0]; }));
var E4 = TAB.filter(function (l) { return l[1] === "Litoral Sul"; }), AGORA = hm(11, 10), E5 = TAB.filter(function (l) { return l[2] >= AGORA && l[3] > 0; });
var UN = unicos(cl(TAB, 0)).sort(function (a, b) { return a.localeCompare(b, "pt-BR", { sensitivity: "base" }); }), E6 = col(UN);
var E7 = col(UN.map(function (d) { return TAB.filter(function (l) { return l[0] === d; }).length; }));
var NORTE = [["Santos", hm(8, 0)], ["Campinas", hm(9, 15)], ["Itu", hm(10, 30)], ["Jundiaí", hm(13, 45)], ["Atibaia", hm(17, 0)]];
var SUL = [["Bertioga", hm(7, 20)], ["Guarujá", hm(11, 50)], ["Ubatuba", hm(15, 10)], ["Caraguatatuba", hm(19, 30)]], E8 = NORTE.concat(SUL);
var KM = [["Santos", 90], ["Campinas", 140], ["Sorocaba", 130], ["Taubaté", 110], ["Bertioga", 75], ["Ubatuba", 190], ["Jundiaí", 100], ["Itu", 125]];
var E9 = col(KM.map(function (l) { return l[1] * 0.35 + 4.5; })), E10 = col(KM.map(function (l) { return l[1] * 0.4 + 5; }));
async function lePassagem(ctx) {
  var n = ctx.workbook.names.getItemOrNullObject("PASSAGEM"); n.load("formula"); await ctx.sync();
  if (n.isNullObject) return null; return String(n.formula || "");
}

var MAGICAS = [
  { fim: 14, t: "SEQUÊNCIA: NÚMEROS QUE SE ESPALHAM", keys: ["=SEQUÊNCIA(", "10;4)"], foco: "B5",
    passos: ["SEQUÊNCIA(linhas; colunas; início; passo) cria uma lista de números. Você escreve SÓ em B5 e o resultado DERRAMA nas células vizinhas.",
      "=SEQUÊNCIA(10;4) desenha o mapa do ônibus: 10 fileiras de 4 poltronas, de 1 a 40. Uma fórmula, 40 células.",
      "Clique em C7: a fórmula aparece apagada (cinza) na barra. Só a âncora B5 tem a fórmula; o resto é o derramamento. Apagar C7 não funciona."],
    tarefa: "B5 = o mapa de poltronas do ônibus: 10 fileiras de 4, numeradas de 1 a 40 (SEQUÊNCIA, escrita só em B5).",
    cab: ["B4:E4", ["JANELA", "CORREDOR", "CORREDOR", "JANELA"]], alvo: "B5:E14", monta: async function (H) { vivaSp(H, "B5", POLT); },
    confere: confSp("B5", POLT, "SEQUENCE"),
    demo: [passo(["=SEQUÊNCIA(", "10;4)"], "Em B5: uma fórmula só, e as 40 poltronas aparecem numeradas.", escreve("B5", "=SEQUENCE(10,4)"), 3000),
      passo(["=SEQUÊNCIA(", "10;4;", "101)"], "Trocando o início para 101, o mapa inteiro muda de uma vez: 101 a 140.", escreve("B5", "=SEQUENCE(10,4,101)"), 3000)] },
  { fim: 12, t: "CLASSIFICAR: O PAINEL EM ORDEM", keys: ["=CLASSIFICAR(", "B5:E12;", "3)"],
    passos: ["CLASSIFICAR(matriz; coluna; ordem) devolve a tabela ORDENADA, sem mexer na original. A original continua do jeito que chegou.",
      "=CLASSIFICAR(B5:E12;3) ordena pela 3ª coluna da matriz, o HORÁRIO. Com −1 no fim, fica do maior para o menor.",
      "A coluna é contada DENTRO da matriz: a 3ª coluna de B5:E12 é a D, não a C da planilha."],
    tarefa: "G5 = o painel de partidas em ordem de HORÁRIO (CLASSIFICAR a tabela B5:E12 pela 3ª coluna).",
    cab: ["B4:J4", CABT.concat(["", "PAINEL · DESTINO", "EMPRESA", "HORÁRIO", "VAGAS"])], vals: [["B5:E12", TAB]], nf: NFT.concat([["I5:I12", "hh:mm"]]), alvo: "G5:J12", foco: "G5",
    monta: async function (H) { vivaSp(H, "G5", E2); }, confere: confSp("G5", E2, "SORT"),
    demo: [passo(["=CLASSIFICAR(", "B5:E12;", "3)"], "Em G5: a tabela inteira saiu ordenada pelo horário. A original ficou igual.", escreve("G5", "=SORT(B5:E12,3)"), 3200),
      passo(["D6", "05:00"], "Mudei o horário de Campinas para 05:00 na tabela original: o painel se reordenou sozinho.", async function (H) { H.r("D6").values = [[hm(5, 0)]]; H.r("D6").select(); }, 3000)] },
  { fim: 12, t: "CLASSIFICARPOR: ORDENAR POR OUTRA COLUNA", keys: ["=CLASSIFICARPOR(", "B5:B12;", "E5:E12;", "-1)"],
    passos: ["CLASSIFICARPOR(o que mostrar; por qual coluna ordenar; ordem) ordena uma lista usando OUTRA coluna como critério, que nem precisa aparecer.",
      "=CLASSIFICARPOR(B5:B12;E5:E12;-1): mostra só os DESTINOS, ordenados pelas VAGAS, da maior para a menor.",
      "Dá para pôr mais critérios: ;C5:C12;1 no fim desempata pela empresa. As duas listas têm que ter o mesmo tamanho."],
    tarefa: "G5 = os DESTINOS (B5:B12) ordenados pelas VAGAS (E5:E12), da maior para a menor (CLASSIFICARPOR com −1).",
    cab: ["B4:G4", CABT.concat(["", "MAIS VAGAS PRIMEIRO"])], vals: [["B5:E12", TAB]], nf: NFT, alvo: "G5:G12", foco: "G5",
    monta: async function (H) { vivaSp(H, "G5", E3); }, confere: confSp("G5", E3, "SORTBY"),
    demo: [passo(["=CLASSIFICARPOR(", "B5:B12;", "E5:E12;", "-1)"], "Em G5: Sorocaba (20 vagas) primeiro, Campinas (lotado) por último. A coluna das vagas nem aparece.", escreve("G5", "=SORTBY(B5:B12,E5:E12,-1)"), 3400)] },
  { fim: 12, t: "FILTRO: SÓ O QUE INTERESSA", keys: ["=FILTRO(", "B5:E12;", "C5:C12=G5;", "\"SEM PARTIDAS\")"],
    passos: ["FILTRO(matriz; condição; se vazio) devolve só as linhas em que a condição é VERDADEIRA, na ordem original.",
      "=FILTRO(B5:E12;C5:C12=G5;\"SEM PARTIDAS\"): só as partidas da empresa escrita em G5. Troque G5 e o filtro muda.",
      "O 3º argumento é o que aparece se NADA passar. Sem ele, uma empresa sem partidas dá #CALC!."],
    tarefa: "I5 = as partidas da empresa escrita em G5 (FILTRO da tabela B5:E12 com o \"SEM PARTIDAS\" no fim).",
    cab: ["B4:L4", CABT.concat(["", "EMPRESA", "", "DESTINO", "EMPRESA", "HORÁRIO", "VAGAS"])], vals: [["B5:E12", TAB], ["G5", [["Litoral Sul"]]]], nf: NFT.concat([["K5:K12", "hh:mm"]]), alvo: "I5:L12", foco: "I5",
    monta: async function (H) { H.r("G5").format.fill.color = "#EAF2F8"; vivaSp(H, "I5", E4); }, confere: confSp("I5", E4, "FILTER", ",\"[^\"]+\"\\)$"),
    demo: [passo(["=FILTRO(", "B5:E12;", "C5:C12=G5;", "\"SEM PARTIDAS\")"], "Em I5: as 3 partidas da Litoral Sul, na ordem da tabela.", escreve("I5", "=FILTER(B5:E12,C5:C12=G5,\"SEM PARTIDAS\")"), 3200),
      passo(["G5", "Viação Cometa"], "Uma empresa que não tem partida hoje: aparece SEM PARTIDAS, e não um erro.", async function (H) { H.r("G5").values = [["Viação Cometa"]]; H.r("G5").select(); }, 3000)] },
  { fim: 12, t: "FILTRO COM DUAS CONDIÇÕES", keys: ["=FILTRO(", "B5:E12;", "(D5:D12>=G5)", "*(E5:E12>0);", "\"NENHUMA\")"],
    passos: ["Duas condições ao mesmo tempo (E): multiplique as duas, cada uma entre parênteses. Só passa a linha em que as duas são verdadeiras.",
      "=FILTRO(B5:E12;(D5:D12>=G5)*(E5:E12>0);\"NENHUMA\"): as partidas a partir da hora em G5 que ainda têm vaga.",
      "Para OU, some: (condição 1)+(condição 2). E cuidado com o >=: a partida das 11:10 ainda está no painel às 11:10."],
    tarefa: "I5 = as partidas a partir do horário de G5 (>=) que ainda têm vaga (>0): FILTRO com as duas condições multiplicadas.",
    cab: ["B4:L4", CABT.concat(["", "AGORA", "", "DESTINO", "EMPRESA", "HORÁRIO", "VAGAS"])], vals: [["B5:E12", TAB], ["G5", [[AGORA]]]], nf: NFT.concat([["G5", "hh:mm"], ["K5:K12", "hh:mm"]]), alvo: "I5:L12", foco: "I5",
    monta: async function (H) { H.r("G5").format.fill.color = "#EAF2F8"; vivaSp(H, "I5", E5); }, confere: confSp("I5", E5, "FILTER", "\\*"),
    demo: [passo(["=FILTRO(", "B5:E12;", "(D5:D12>=G5)", "*(E5:E12>0);", "\"NENHUMA\")"], "Em I5: a partir das 11:10 e com vaga. A de Campinas às 11:10 entrou por causa do >=.", escreve("I5", "=FILTER(B5:E12,(D5:D12>=G5)*(E5:E12>0),\"NENHUMA\")"), 3600)] },
  { fim: 12, t: "ÚNICO: CADA UM UMA VEZ", keys: ["=CLASSIFICAR(", "ÚNICO(", "B5:B12))"],
    passos: ["ÚNICO(lista) tira as repetições: Santos aparece duas vezes na tabela e uma vez só no resultado.",
      "Uma função pode ir dentro da outra: =CLASSIFICAR(ÚNICO(B5:B12)) dá os destinos sem repetir e em ordem alfabética.",
      "ÚNICO(lista;;VERDADEIRO) faz o contrário: devolve só o que aparece UMA vez."],
    tarefa: "G5 = a lista dos DESTINOS do dia, cada um uma vez, em ordem alfabética (CLASSIFICAR com ÚNICO dentro).",
    cab: ["B4:G4", CABT.concat(["", "DESTINOS DO DIA"])], vals: [["B5:E12", TAB]], nf: NFT, alvo: "G5:G10", foco: "G5",
    monta: async function (H) { vivaSp(H, "G5", E6); }, confere: confSp("G5", E6, ["UNIQUE", "SORT"]),
    demo: [passo(["=ÚNICO(", "B5:B12)"], "Em G5: cada destino uma vez, na ordem em que aparece.", escreve("G5", "=UNIQUE(B5:B12)"), 2800),
      passo(["=CLASSIFICAR(", "ÚNICO(", "B5:B12))"], "Com CLASSIFICAR por fora, a lista fica em ordem alfabética.", escreve("G5", "=SORT(UNIQUE(B5:B12))"), 3000)] },
  { fim: 12, t: "O DESPEJO INTEIRO: G5#", keys: ["=CONT.SE(", "B5:B12;", "G5#)"],
    passos: ["G5# (o jogo da velha) quer dizer \"todo o resultado que derramou a partir de G5\", do tamanho que ele tiver agora.",
      "=CONT.SE(B5:B12;G5#) conta cada destino da lista G5 de uma vez, e também derrama: uma contagem para cada destino.",
      "Se a lista crescer, o G5# cresce junto. Um intervalo fixo como G5:G10 ficaria curto ou sobrando."],
    tarefa: "H5 = quantas partidas tem cada destino da lista de G5: CONT.SE da coluna B com o despejo G5#.",
    cab: ["B4:H4", CABT.concat(["", "DESTINO", "PARTIDAS"])], vals: [["B5:E12", TAB]], forms: [["G5", "=SORT(UNIQUE(B5:B12))"]], nf: NFT, alvo: "H5:H10", foco: "H5",
    monta: async function (H) { vivaSp(H, "H5", E7); }, confere: confSp("H5", E7, "COUNTIF", "G5#|ANCHORARRAY\\(G5\\)"),
    demo: [passo(["=CONT.SE(", "B5:B12;", "G5#)"], "Em H5: uma contagem para cada destino de G5. Santos e Campinas têm 2.", escreve("H5", "=COUNTIF(B5:B12,G5#)"), 3200)] },
  { fim: 13, t: "EMPILHARV: DOIS TERMINAIS NUMA LISTA", keys: ["=EMPILHARV(", "B5:C9;", "E5:F8)"],
    passos: ["EMPILHARV(matriz1; matriz2; …) põe uma matriz embaixo da outra: as partidas do Terminal Norte e, logo abaixo, as do Terminal Sul.",
      "=EMPILHARV(B5:C9;E5:F8): 5 linhas + 4 linhas = 9 linhas, com 2 colunas cada.",
      "Pode ir dentro de outra: =CLASSIFICAR(EMPILHARV(B5:C9;E5:F8);2) junta os dois terminais e ordena pelo horário."],
    tarefa: "H5 = as partidas do Terminal Norte (B5:C9) e, embaixo, as do Terminal Sul (E5:F8), numa lista só (EMPILHARV).",
    cab: ["B4:I4", ["NORTE", "HORÁRIO", "", "SUL", "HORÁRIO", "", "DESTINO", "HORÁRIO"]], vals: [["B5:C9", NORTE], ["E5:F8", SUL]], nf: [["C5:C9", "hh:mm"], ["F5:F8", "hh:mm"], ["I5:I13", "hh:mm"]], alvo: "H5:I13", foco: "H5",
    monta: async function (H) { vivaSp(H, "H5", E8); }, confere: confSp("H5", E8, "VSTACK"),
    demo: [passo(["=EMPILHARV(", "B5:C9;", "E5:F8)"], "Em H5: as 5 do Norte e, embaixo, as 4 do Sul.", escreve("H5", "=VSTACK(B5:C9,E5:F8)"), 3000),
      passo(["=CLASSIFICAR(", "EMPILHARV(B5:C9;E5:F8);", "2)"], "Com CLASSIFICAR por fora, os dois terminais viram um painel só, em ordem de horário.", escreve("H5", "=SORT(VSTACK(B5:C9,E5:F8),2)"), 3200)] },
  { fim: 12, t: "LET: DAR NOME ÀS PARTES", keys: ["=LET(", "km;C5:C12;", "tarifa;E5;", "taxa;F5;", "km*tarifa+taxa)"],
    passos: ["LET(nome1; valor1; nome2; valor2; …; cálculo) dá NOME às partes da conta. O último argumento é o resultado.",
      "=LET(km;C5:C12;tarifa;E5;taxa;F5;km*tarifa+taxa): a passagem de cada destino. Dá para ler a fórmula como uma frase.",
      "Cada parte é calculada UMA vez e reaproveitada pelo nome. Nas fórmulas compridas, isso deixa tudo mais rápido e fácil de corrigir."],
    tarefa: "H5 = o preço da passagem de cada destino: km × tarifa por km + taxa de embarque, com LET (km, tarifa e taxa com nome).",
    cab: ["B4:H4", ["DESTINO", "KM", "", "TARIFA/km", "TAXA", "", "PASSAGEM"]], vals: [["B5:C12", KM], ["E5:F5", [[0.35, 4.5]]]], nf: [["E5:F5", "0.00"], ["H5:H12", "\"R$ \"0.00"]], alvo: "H5:H12", foco: "H5",
    monta: async function (H) { H.r("E5:F5").format.fill.color = "#EAF2F8"; vivaSp(H, "H5", E9); }, confere: confSp("H5", E9, "LET"),
    demo: [passo(["=LET(", "km;C5:C12;", "tarifa;E5;", "taxa;F5;", "km*tarifa+taxa)"], "Em H5: as 8 passagens. Santos: 90 × 0,35 + 4,50 = R$ 36,00.", escreve("H5", "=LET(km,C5:C12,tarifa,E5,taxa,F5,km*tarifa+taxa)"), 3600)] },
  { fim: 12, t: "LAMBDA: A SUA PRÓPRIA FUNÇÃO", keys: ["Ctrl+F3", "Novo", "Nome: PASSAGEM", "=LAMBDA(", "km;tarifa;taxa;", "km*tarifa+taxa)", "·", "=PASSAGEM(", "C5:C12;E5;F5)"],
    passos: ["LAMBDA cria uma função sua. Ctrl+F3 abre o Gerenciador de Nomes › Novo. Nome: PASSAGEM. Refere-se a: =LAMBDA(km;tarifa;taxa;km*tarifa+taxa).",
      "Agora PASSAGEM existe na pasta toda, igual a SOMA: =PASSAGEM(C5:C12;E5;F5). Os nomes antes do último argumento são as entradas.",
      "Se a regra da passagem mudar, você corrige UMA vez no Gerenciador de Nomes e todas as fórmulas que usam PASSAGEM mudam juntas."],
    tarefa: "Crie o nome PASSAGEM com LAMBDA (Ctrl+F3) e escreva em H5 =PASSAGEM(C5:C12;E5;F5): a passagem de cada destino.",
    cab: ["B4:H4", ["DESTINO", "KM", "", "TARIFA/km", "TAXA", "", "PASSAGEM"]], vals: [["B5:C12", KM], ["E5:F5", [[0.4, 5]]]], nf: [["E5:F5", "0.00"], ["H5:H12", "\"R$ \"0.00"]], alvo: "H5:H12", foco: "H5",
    monta: async function (H) { H.r("E5:F5").format.fill.color = "#EAF2F8"; vivaSp(H, "H5", E10); },
    desfaz: async function (H, ctx) { var n = ctx.workbook.names.getItemOrNullObject("PASSAGEM"); n.load("comment"); await ctx.sync(); if (!n.isNullObject && n.comment === "PALCO demo") { n.delete(); await ctx.sync(); } },
    confere: confSp("H5", E10, [], "PASSAGEM\\(", async function (H, ctx) { var f = await lePassagem(ctx); return !!f && U().temFn(f, "LAMBDA"); }),
    demo: [passo(["Ctrl+F3", "Novo", "PASSAGEM", "=LAMBDA(km;tarifa;taxa;km*tarifa+taxa)"], "Criei o nome PASSAGEM no Gerenciador de Nomes. Ele guarda a regra, não um intervalo.", async function (H, ctx) {
        var n = ctx.workbook.names.getItemOrNullObject("PASSAGEM"); await ctx.sync(); if (!n.isNullObject) { n.delete(); await ctx.sync(); }
        ctx.workbook.names.add("PASSAGEM", "=LAMBDA(km,tarifa,taxa,km*tarifa+taxa)", "PALCO demo"); }, 3400),
      passo(["=PASSAGEM(", "C5:C12;E5;F5)"], "Em H5: a função nova trabalha como qualquer outra, e derrama as 8 passagens.", escreve("H5", "=PASSAGEM(C5:C12,E5,F5)"), 3200)] }
];
var CMD = { cod: 20, aba: "COMANDO E20", titulo: "A BILHETERIA <span>ELÁSTICA</span>", resumo: "A BILHETERIA ELÁSTICA · seu resumo de SEQUÊNCIA, CLASSIFICAR, CLASSIFICARPOR, FILTRO (uma e duas condições), ÚNICO, o despejo G5#, EMPILHARV, LET e LAMBDA", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["O que muda quando UMA fórmula derrama o resultado inteiro, em vez de você copiar uma fórmula em cada célula?",
  "Para que serve o 3º argumento do FILTRO? O que aconteceria sem ele num dia sem partidas?",
  "Na Pista Ninja, que fórmula deu #DESPEJAR! ou o resultado do tamanho errado? O que você mudou?",
  "Que conta do seu trabalho (ou de um trabalho que você imagina) você transformaria numa LAMBDA com nome?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>20</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e20 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, LIN: LIN, TAB: TAB, area: area, mesmo: mesmo, vivaSp: vivaSp, confSp: confSp, ordena: ordena };

PALCO.modulos[20] = {
  etapas: [
    { id: "aquec1", ic: "🌊", t: "Aquecimento · Despejo Relâmpago", d: "10 pedidos com os comandos novos da aula (SEQUÊNCIA, CLASSIFICAR, CLASSIFICARPOR, FILTRO com uma e duas condições, ÚNICO, o despejo Q5#, EMPILHARV, LET e LAMBDA), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🎫", t: "A bilheteria elástica", d: "10 comandos: SEQUÊNCIA, CLASSIFICAR, CLASSIFICARPOR, FILTRO, FILTRO com duas condições, ÚNICO, o despejo G5#, EMPILHARV, LET e LAMBDA com nome", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Matrizes que derramam", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e20_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚏", t: "Desafio: O PAINEL DA RODOVIÁRIA", d: "7 fases + segredo · você programa os letreiros da Rodoviária Alto Tietê com UMA fórmula cada, e o PALCO troca a grade do dia a cada rodada: o letreiro tem que crescer, encolher e se reordenar sozinho. Se a fórmula travar no tamanho ou na ordem, o painel mostra a partida errada", min: 70, abrir: extra("e20_painel.js", "O PAINEL <span>DA RODOVIÁRIA</span>") }]
};
