// PALCO EXCEL · Encontro 20 · PISTA NINJA DAS MATRIZES QUE DERRAMAM (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// As partidas ficam em B4:F12 (DESTINO, EMPRESA, HORÁRIO, VAGAS, KM); os controles (empresa, hora, tarifa…) em H5 e I5; a resposta DERRAMA a partir de K5.
// A luz viva compara cada célula derramada com o valor certo (guardado numa coluna de apoio escondida, AH em diante).
// A conferência exige a fórmula SÓ na âncora K5, a função da estação e a área derramada do tamanho exato.
var u = PALCO.motor.u;
function hm(h, m) { return (h * 60 + m) / 1440; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function cl(T, j) { return T.map(function (l) { return l[j]; }); }
function letra(n) { var c = ""; n++; while (n > 0) { var r = (n - 1) % 26; c = String.fromCharCode(65 + r) + c; n = Math.floor((n - 1) / 26); } return c; }
function cel(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a)); var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c - 1]; }
function area(a, E) { var c = cel(a); return a + ":" + letra(c[1] + E[0].length - 1) + (c[0] + E.length - 1); }
function igualV(a, b) { return typeof b === "number" ? typeof a === "number" && Math.abs(a - b) < 1e-6 : a === b; }
function mesmo(V, E) { if (!V || V.length !== E.length) return false; return E.every(function (l, i) { return V[i] && V[i].length === l.length && l.every(function (x, j) { return igualV(V[i][j], x); }); }); }
function ordena(T, j, dir) { return T.map(function (l, i) { return [l, i]; }).sort(function (a, b) { var x = a[0][j], y = b[0][j]; var c = typeof x === "number" ? x - y : String(x).localeCompare(String(y), "pt-BR", { sensitivity: "base" }); return (dir || 1) * c || a[1] - b[1]; }).map(function (p) { return p[0]; }); }
function unicos(v) { var o = []; v.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
function alfa(v) { return v.slice().sort(function (a, b) { return a.localeCompare(b, "pt-BR", { sensitivity: "base" }); }); }
var APOIO = 33;
function vivaSp(H, a, E) {
  var ar = area(a, E), c = cel(a), ab = a.replace(/^([A-Z]+)(\d+)$/, "$$$1$$$2"), ap = letra(APOIO) + c[0];
  H.r(ap + ":" + letra(APOIO + E[0].length - 1) + (c[0] + E.length - 1)).values = E;
  H.r(letra(APOIO) + ":" + letra(APOIO + 7)).columnHidden = true;
  var ok = "IF(ISNUMBER(" + a + "),ROUND(" + a + ",6)=ROUND(" + ap + ",6),EXACT(" + a + "," + ap + "))";
  H.cf(ar, "=AND(ISFORMULA(" + ab + "),IFERROR(" + ok + ",FALSE))", u.OK, 0);
  H.cf(ar, "=AND(" + a + "<>\"\",NOT(IFERROR(AND(ISFORMULA(" + ab + ")," + ok + "),FALSE)))", u.RUIM, 1);
}
async function lerSaida(H, ctx, a) {
  var c = H.r(a); c.load("formulas,values");
  try { var s = c.getSpillingToRangeOrNullObject(); s.load("address,values"); await ctx.sync(); return { f: String(c.formulas[0][0]), v: s.isNullObject ? c.values : s.values }; }
  catch (e) { await ctx.sync(); return { f: String(c.formulas[0][0]), v: c.values }; }
}
async function lePassagem(ctx) { var n = ctx.workbook.names.getItemOrNullObject("PASSAGEM"); n.load("formula"); await ctx.sync(); return n.isNullObject ? null : String(n.formula || ""); }

// as partidas (horários, vagas e km todos diferentes, para as ordenações não empatarem)
var P = [["Santos", "Litoral Sul", hm(9, 30), 12, 90], ["Campinas", "Expresso Tietê", hm(6, 15), 0, 140], ["Sorocaba", "Rápido Paulista", hm(14, 0), 20, 130],
  ["Ubatuba", "Expresso Tietê", hm(7, 45), 5, 190], ["Taubaté", "Litoral Sul", hm(12, 0), 8, 110], ["Bertioga", "Rápido Paulista", hm(18, 20), 2, 75],
  ["Itu", "Litoral Sul", hm(11, 10), 3, 125], ["Jundiaí", "Expresso Tietê", hm(16, 40), 15, 100]];
var DES = cl(P, 0), EMPS = cl(P, 1), KMS = cl(P, 4), CABS = ["DESTINO", "EMPRESA", "HORÁRIO", "VAGAS", "KM"];
var NOV = ["Atibaia", "Guarujá", "Caraguatatuba"], NOV2 = ["Santos", "Atibaia", "Itu"];
function linhas(f) { return P.filter(f); }
function cols(T, js) { return T.map(function (l) { return js.map(function (j) { return l[j]; }); }); }
// um obstáculo: a resposta derrama de K5; ctl = controles em H4:I5; nfK = formatos da área de resposta; opc.fns/re/extra = o que a fórmula precisa ter
function ob(e, t, keys, E, fns, re, ctl, opc) {
  opc = opc || {};
  var vals = [["B5:F12", P]].concat(ctl ? [[ctl[0], ctl[1]]] : []);
  return { e: e, fim: Math.max(12, 4 + E.length), t: t, keys: keys, cab: ["B4:F4", CABS], vals: vals, nf: [["D5:D12", "hh:mm"]].concat(opc.nf || []), alvo: area("K5", E), foco: "K5",
    monta: async function (H) { if (ctl) H.r(ctl[2] || "H5:I5").format.fill.color = "#EAF2F8"; vivaSp(H, "K5", E); if (opc.monta) await opc.monta(H); },
    confere: async function (H, ctx) {
      var x = await lerSaida(H, ctx, "K5");
      if (!u.eF(x.f) || ![].concat(fns || []).every(function (n) { return u.temFn(x.f, n); })) return false;
      if (re && !new RegExp(u.desloca(re, H.off)).test(u.norm(x.f))) return false;
      if (!mesmo(x.v, E)) return false;
      return opc.extra ? !!(await opc.extra(H, ctx)) : true;
    } };
}
var KNF = function (c) { return [["K5:" + c + "20", "hh:mm"]]; };
var HORARIOS = serie(6, function (i) { return hm(6, 0) + i * 25 / 1440; });
var ESTP = linhas(function (l) { return l[1] === "Expresso Tietê" && l[3] > 0; });
var DEP = hm(12, 0), FUT = linhas(function (l) { return l[2] >= DEP && l[3] > 0; });
var EMPU = alfa(unicos(EMPS)), VAGEMP = EMPU.map(function (x) { return P.filter(function (l) { return l[1] === x; }).reduce(function (s, l) { return s + l[3]; }, 0); });
var TAR = 0.3, TX = 5.5, PREC = KMS.map(function (k) { return k * TAR + TX; });
function media(v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; }

var OBST = [
  // 1 · SEQUÊNCIA
  ob(0, "NUMERAR: K5 = SEQUÊNCIA(12), os números de 1 a 12 numa fórmula só.", ["=SEQUÊNCIA(", "12)"], col(serie(12, function (i) { return i + 1; })), "SEQUENCE"),
  ob(0, "DE 10 EM 10: K5 = as plataformas 10, 20, 30, 40 e 50 (SEQUÊNCIA com início 10 e passo 10).", ["=SEQUÊNCIA(", "5;1;", "10;10)"], col([10, 20, 30, 40, 50]), "SEQUENCE"),
  ob(0, "A GRADE DE SAÍDAS: K5 = 6 horários a partir da 1ª saída (H5), de tantos em tantos minutos (I5).", ["?"], col(HORARIOS), "SEQUENCE", "^(?=.*H5)(?=.*I5)",
    ["H4:I5", [["1ª SAÍDA", "INTERVALO (min)"], [hm(6, 0), 25]]], { nf: [["H5", "hh:mm"]].concat(KNF("K")) }),
  // 2 · CLASSIFICAR
  ob(1, "A-Z: K5 = CLASSIFICAR(B5:B12), os destinos em ordem alfabética.", ["=CLASSIFICAR(", "B5:B12)"], col(alfa(DES)), "SORT"),
  ob(1, "O PAINEL POR HORÁRIO: K5 = a tabela B5:F12 inteira ordenada pela 3ª coluna (o horário).", ["=CLASSIFICAR(", "B5:F12;", "3)"], ordena(P, 2), "SORT", null, null, { nf: [["M5:M12", "hh:mm"]] }),
  ob(1, "MAIS VAGAS EM CIMA: K5 = a tabela inteira, das MAIS vagas para as menos.", ["?"], ordena(P, 3, -1), "SORT", null, null, { nf: [["M5:M12", "hh:mm"]] }),
  // 3 · CLASSIFICARPOR
  ob(2, "DO MAIS PERTO: K5 = CLASSIFICARPOR(B5:B12;F5:F12), os destinos do mais perto ao mais longe.", ["=CLASSIFICARPOR(", "B5:B12;", "F5:F12)"], col(cl(ordena(P, 4), 0)), "SORTBY"),
  ob(2, "O ÚLTIMO A SAIR EM CIMA: K5 = os destinos ordenados pelo horário, do mais tarde para o mais cedo.", ["=CLASSIFICARPOR(", "B5:B12;", "D5:D12;", "-1)"], col(cl(ordena(P, 2, -1), 0)), "SORTBY"),
  ob(2, "POR EMPRESA E HORÁRIO: K5 = destino, empresa e horário (B5:D12) ordenados pela EMPRESA e, dentro dela, pelo HORÁRIO.", ["?"],
    cols(P.map(function (l, i) { return [l, i]; }).sort(function (a, b) { return a[0][1].localeCompare(b[0][1], "pt-BR", { sensitivity: "base" }) || a[0][2] - b[0][2]; }).map(function (x) { return x[0]; }), [0, 1, 2]), "SORTBY", null, null, { nf: [["M5:M12", "hh:mm"]] }),
  // 4 · FILTRO
  ob(3, "SÓ A LITORAL: K5 = FILTRO(B5:B12;C5:C12=\"Litoral Sul\"), os destinos da Litoral Sul.", ["=FILTRO(", "B5:B12;", "C5:C12=\"Litoral Sul\")"], col(cl(linhas(function (l) { return l[1] === "Litoral Sul"; }), 0)), "FILTER"),
  ob(3, "A EMPRESA ESCOLHIDA: K5 = as partidas (B5:F12) da empresa escrita em H5.", ["=FILTRO(", "B5:F12;", "C5:C12=H5)"], linhas(function (l) { return l[1] === "Rápido Paulista"; }), "FILTER", null,
    ["H4:H5", [["EMPRESA"], ["Rápido Paulista"]], "H5"], { nf: [["M5:M12", "hh:mm"]] }),
  ob(3, "SEM PARTIDAS: K5 = as partidas da empresa de H5; se não houver nenhuma, a fórmula mostra SEM PARTIDAS.", ["?"], [["SEM PARTIDAS"]], "FILTER", null,
    ["H4:H5", [["EMPRESA"], ["Viação Cometa"]], "H5"]),
  // 5 · FILTRO COM DUAS CONDIÇÕES
  ob(4, "E (MULTIPLICA): K5 = os destinos da Expresso Tietê que AINDA têm vaga: (C5:C12=\"Expresso Tietê\")*(E5:E12>0).", ["=FILTRO(", "B5:B12;", "(C5:C12=\"Expresso Tietê\")", "*(E5:E12>0))"], col(cl(ESTP, 0)), "FILTER", "\\*"),
  ob(4, "OU (SOMA): K5 = os destinos a menos de 100 km OU com mais de 15 vagas.", ["=FILTRO(", "B5:B12;", "(F5:F12<100)", "+(E5:E12>15))"], col(cl(linhas(function (l) { return l[4] < 100 || l[3] > 15; }), 0)), "FILTER", "\\+"),
  ob(4, "AINDA DÁ TEMPO: K5 = destino, empresa e horário (B5:D12) das partidas a partir da hora em H5 que têm vaga; se nenhuma, NENHUMA.", ["?"], cols(FUT, [0, 1, 2]), "FILTER", "\\*",
    ["H4:H5", [["AGORA"], [DEP]], "H5"], { nf: [["H5", "hh:mm"], ["M5:M12", "hh:mm"]] }),
  // 6 · ÚNICO E O DESPEJO #
  ob(5, "AS EMPRESAS: K5 = ÚNICO(C5:C12), cada empresa uma vez.", ["=ÚNICO(", "C5:C12)"], col(unicos(EMPS)), "UNIQUE"),
  ob(5, "EM ORDEM: K5 = as empresas sem repetir e em ordem alfabética.", ["=CLASSIFICAR(", "ÚNICO(", "C5:C12))"], col(EMPU), ["SORT", "UNIQUE"]),
  Object.assign(ob(5, "VAGAS POR EMPRESA: H5 já tem as empresas. K5 = SOMASE das vagas para CADA empresa da lista, usando o despejo H5#.", ["?"], col(VAGEMP), "SUMIF", "H5#|ANCHORARRAY\\(H5\\)",
    ["H4", [["EMPRESAS"]], "H5:H7"]), { forms: [["H5", "=SORT(UNIQUE(C5:C12))"]] }),
  // 7 · EMPILHARV
  ob(6, "JUNTAR: K5 = EMPILHARV(B5:B12;H5:H7), as partidas do dia e as linhas novas numa lista.", ["=EMPILHARV(", "B5:B12;", "H5:H7)"], col(DES.concat(NOV)), "VSTACK", null, ["H4:H7", [["NOVAS"]].concat(col(NOV)), "H5:H7"]),
  ob(6, "JUNTAR E ORDENAR: K5 = a lista B5:B12 com as novas H5:H7, tudo em ordem alfabética.", ["=CLASSIFICAR(", "EMPILHARV(", "B5:B12;H5:H7))"], col(alfa(DES.concat(NOV))), ["SORT", "VSTACK"], null, ["H4:H7", [["NOVAS"]].concat(col(NOV)), "H5:H7"]),
  ob(6, "JUNTAR SEM REPETIR: K5 = os destinos de B5:B12 com os de H5:H7, cada um uma vez só.", ["?"], col(unicos(DES.concat(NOV2))), ["UNIQUE", "VSTACK"], null, ["H4:H7", [["OUTRA LISTA"]].concat(col(NOV2)), "H5:H7"]),
  // 8 · LET E LAMBDA
  ob(7, "LET: K5 = LET(t;H5;F5:F12*t), o custo de cada viagem com a tarifa por km de H5 chamada de t.", ["=LET(", "t;H5;", "F5:F12*t)"], col(KMS.map(function (k) { return k * TAR; })), "LET", null,
    ["H4:H5", [["TARIFA/km"], [TAR]], "H5"], { nf: [["H5", "0.00"]] }),
  ob(7, "LET COM DOIS NOMES: K5 = a passagem MÉDIA: dentro do LET, preco = km × tarifa (H5) + taxa (I5), e o resultado é MÉDIA(preco).", ["=LET(", "preco;F5:F12*H5+I5;", "MÉDIA(preco))"], [[media(PREC)]], ["LET", "AVERAGE"], null,
    ["H4:I5", [["TARIFA/km", "TAXA"], [TAR, TX]]], { nf: [["H5:I5", "0.00"]] }),
  ob(7, "A SUA FUNÇÃO: K5 = PASSAGEM(F5:F12;H5;I5). Crie o nome PASSAGEM com Ctrl+F3: =LAMBDA(km;tarifa;taxa;km*tarifa+taxa).", ["?"], col(PREC), [], "PASSAGEM\\(",
    ["H4:I5", [["TARIFA/km", "TAXA"], [TAR, TX]]], { nf: [["H5:I5", "0.00"]], extra: async function (H, ctx) { var f = await lePassagem(ctx); return !!f && u.temFn(f, "LAMBDA"); } })
];
if (PALCO.teste) PALCO.teste.pista20 = { OBST: OBST, P: P };

return {
  cod: 20, obst: OBST,
  estacoes: ["SEQUÊNCIA", "CLASSIFICAR", "CLASSIFICARPOR", "FILTRO", "FILTRO COM DUAS CONDIÇÕES", "ÚNICO E O DESPEJO #", "EMPILHARV", "LET E LAMBDA"],
  emo: ["🔢", "🔤", "↕️", "🔎", "⚖️", "🎯", "🧱", "🧩"],
  regra: "Escreva a fórmula SÓ em K5: o resultado derrama sozinho. As luzes acendem verde quando cada célula derramada está certa. Valor digitado não vale, e #DESPEJAR! quer dizer que tem algo no caminho.",
  aviso: { ic: "🚏", t: "Desafio: O PAINEL DA RODOVIÁRIA", d: "Na Rodoviária Alto Tietê, cada letreiro é UMA fórmula. O PALCO troca a grade do dia a cada rodada, e o letreiro tem que crescer, encolher e se reordenar sozinho.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Painel da Rodoviária (🎧 use fone)." }
};
