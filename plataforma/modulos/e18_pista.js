// PALCO EXCEL · Encontro 18 · PISTA NINJA DE TEXTOS E LIMPEZA (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// As luzes vivas comparam LETRA POR LETRA (EXATO), porque o "=" do Excel ignora maiúsculas; a conferência exige a função da estação.
// O cadastro sujo fica em B4:E9 (NOME, CÓDIGO, E-MAIL, TELEFONE); a resposta vai em G5 (ou G5:G9).
var u = PALCO.motor.u;
function arrumar(s) { return String(s).replace(/ {2,}/g, " ").replace(/^ | $/g, ""); }
function pri(s) { var o = "", ant = false; for (var ch of String(s)) { var l = /\p{L}/u.test(ch); o += l ? (ant ? ch.toLowerCase() : ch.toUpperCase()) : ch; ant = l; } return o; }
function mai(s) { return String(s).toUpperCase(); }
function esq(s, n) { return String(s).slice(0, n); }
function dir(s, n) { return n <= 0 ? "" : String(s).slice(-n); }
function ext(s, i, n) { return String(s).substr(i - 1, n); }
function loc(a, s) { return String(s).toLowerCase().indexOf(String(a).toLowerCase()) + 1; }
function antes(s, d) { return String(s).slice(0, String(s).indexOf(d)); }
function depois(s, d) { var i = String(s).indexOf(d); return String(s).slice(i + d.length); }
function subst(s, a, b) { return String(s).split(a).join(b); }
function soDig(s) { return subst(subst(subst(subst(s, "-", ""), "(", ""), ")", ""), " ", ""); }

var CAD = [["  ana   paula SOUZA ", "SP-2027-00451", "Ana.Souza@Prumo.com.br", "(11) 4747-1234"],
  ["JOÃO  pedro   lima", "MG-2026-01287", "joao_lima@gmail.com", "11 98765-4321"],
  [" maria   DA conceição", "RJ-2027-00093", "maria.c@senai.br", "(21) 3333-0000"],
  ["carlos   EDUARDO  reis ", "PR-2025-10420", "Carlos.Reis@Yahoo.com.br", "(41) 99876-5432"],
  ["  BEATRIZ  nunes", "BA-2028-00007", "bia.nunes@outlook.com", "71 3210-9876"]];
function cl(j) { return CAD.map(function (l) { return l[j]; }); }
var NOME = cl(0), COD = cl(1), MAIL = cl(2), FONE = cl(3);
var BASE = { cab: ["B4:E4", ["NOME", "CÓDIGO", "E-MAIL", "TELEFONE"]], vals: [["B5:E9", CAD]] };
// conferência exata: v = valor certo (G5) ou função (i) para G5:G9
function cx(a, v, fn, re) {
  return { a: a, fn: fn, re: re, ok: function (r) { return r.values.every(function (l, i) { var e = typeof v === "function" ? v(i) : v; return typeof e === "number" ? typeof l[0] === "number" && Math.abs(l[0] - e) < 1e-6 : l[0] === e; }); } };
}
function ob(o) { var b = { cab: BASE.cab, vals: BASE.vals.concat(o.alvo.indexOf(":") > 0 ? [["G4", [[o.rotulo]]]] : [["F5", [[o.rotulo]]]]) }; return Object.assign(b, o); }
function um(e, t, keys, rot, v, expr, fn, tipo, re) { return ob({ e: e, fim: 10, t: t, keys: keys, alvo: "G5", rotulo: rot, viva: [["G5", expr, tipo || "x"]], conf: [cx("G5", v, fn, re)] }); }
function todos(e, t, keys, rot, vf, expr, fn, tipo, re) { return ob({ e: e, fim: 10, t: t, keys: keys, alvo: "G5:G9", rotulo: rot, viva: [["G5:G9", expr, tipo || "x"]], conf: [cx("G5:G9", vf, fn, re)] }); }
function q(s) { return '"' + s + '"'; }

var OBST = [
  // 1 · LIMPAR
  um(0, "NOME LIMPO: G5 = o nome de B5 sem os espaços que sobram (ARRUMAR).", ["=ARRUMAR(", "B5)"], "LIMPO", arrumar(NOME[0]), "TRIM(B5)", "TRIM"),
  um(0, "NOME CERTO: G5 = o nome de B6 limpo e com as iniciais maiúsculas.", ["=PRI.MAIÚSCULA(", "ARRUMAR(", "B6))"], "NOME CERTO", pri(arrumar(NOME[1])), "PROPER(TRIM(B6))", ["PROPER", "TRIM"]),
  todos(0, "ETIQUETAS: G5:G9 = cada nome limpo e todo em MAIÚSCULAS, numa fórmula só copiada para baixo.", ["?"], "ETIQUETA", function (i) { return mai(arrumar(NOME[i])); }, "UPPER(TRIM(B5))", ["UPPER", "TRIM"]),
  // 2 · ESQUERDA E DIREITA
  um(1, "UF: G5 = os 2 primeiros caracteres do código de C5.", ["=ESQUERDA(", "C5;2)"], "UF", esq(COD[0], 2), "LEFT(C5,2)", "LEFT"),
  um(1, "NÚMERO: G5 = os 5 últimos caracteres do código de C7, com os zeros.", ["=DIREITA(", "C7;…)"], "NÚMERO", dir(COD[2], 5), "RIGHT(C7,5)", "RIGHT"),
  todos(1, "TODAS AS UFs: G5:G9 = a UF de cada código.", ["?"], "UF", function (i) { return esq(COD[i], 2); }, "LEFT(C5,2)", "LEFT"),
  // 3 · EXT.TEXTO
  um(2, "ANO: G5 = EXT.TEXTO(C5;4;4), o ano do código (4 caracteres a partir do 4º).", ["=EXT.TEXTO(", "C5;4;4)"], "ANO", ext(COD[0], 4, 4), "MID(C5,4,4)", "MID"),
  um(2, "MEIO DO CÓDIGO: G5 = o pedaço entre os dois hífens do código de C8 (sem os hífens).", ["=EXT.TEXTO(", "C8;…)"], "ANO", ext(COD[3], 4, 4), "MID(C8,4,4)", "MID"),
  todos(2, "TODOS OS ANOS: G5:G9 = o ano de cada código, como texto.", ["?"], "ANO", function (i) { return ext(COD[i], 4, 4); }, "MID(C5,4,4)", "MID"),
  // 4 · LOCALIZAR E NÚM.CARACT
  um(3, "O ARROBA: G5 = LOCALIZAR(\"@\";D5), a posição do @ no e-mail.", ["=LOCALIZAR(", "\"@\";D5)"], "POSIÇÃO DO @", loc("@", MAIL[0]), "SEARCH(\"@\",D5)", "SEARCH", "n"),
  um(3, "TAMANHO: G5 = quantos caracteres tem o e-mail de D6 (NÚM.CARACT).", ["=NÚM.CARACT(", "D6)"], "TAMANHO", MAIL[1].length, "LEN(D6)", "LEN", "n"),
  um(3, "USUÁRIO SEM ATALHO: G5 = tudo antes do @ do e-mail de D7, com ESQUERDA e LOCALIZAR.", ["?"], "USUÁRIO", esq(MAIL[2], loc("@", MAIL[2]) - 1), "LEFT(D7,SEARCH(\"@\",D7)-1)", ["LEFT", "SEARCH"]),
  // 5 · TEXTOANTES E TEXTODEPOIS
  um(4, "DOMÍNIO: G5 = TEXTODEPOIS(D5;\"@\").", ["=TEXTODEPOIS(", "D5;\"@\")"], "DOMÍNIO", depois(MAIL[0], "@"), "TEXTAFTER(D5,\"@\")", "TEXTAFTER"),
  um(4, "USUÁRIO: G5 = tudo antes do @ do e-mail de D8.", ["=TEXTOANTES(", "D8;…)"], "USUÁRIO", antes(MAIL[3], "@"), "TEXTBEFORE(D8,\"@\")", "TEXTBEFORE"),
  todos(4, "TODOS OS DOMÍNIOS EM MINÚSCULAS: G5:G9 = o domínio de cada e-mail, todo em minúsculas (MINÚSCULA por fora).", ["?"], "DOMÍNIO", function (i) { return depois(MAIL[i], "@").toLowerCase(); }, "LOWER(TEXTAFTER(D5,\"@\"))", ["LOWER", "TEXTAFTER"]),
  // 6 · SUBSTITUIR
  um(5, "SEM HÍFEN: G5 = SUBSTITUIR(E5;\"-\";\"\").", ["=SUBSTITUIR(", "E5;\"-\";\"\")"], "SEM HÍFEN", subst(FONE[0], "-", ""), "SUBSTITUTE(E5,\"-\",\"\")", "SUBSTITUTE"),
  um(5, "SEM PARÊNTESES: G5 = o telefone de E7 sem o \"(\" e sem o \")\" (um SUBSTITUIR dentro do outro).", ["=SUBSTITUIR(SUBSTITUIR(", "E7;\"(\";\"\");…)"], "SEM ( )", subst(subst(FONE[2], "(", ""), ")", ""), "SUBSTITUTE(SUBSTITUTE(E7,\"(\",\"\"),\")\",\"\")", "SUBSTITUTE"),
  todos(5, "SÓ DÍGITOS: G5:G9 = cada telefone só com os dígitos (sem parênteses, espaço e hífen).", ["?"], "SÓ DÍGITOS", function (i) { return soDig(FONE[i]); }, "SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(E5,\"-\",\"\"),\"(\",\"\"),\")\",\"\"),\" \",\"\")", "SUBSTITUTE"),
  // 7 · JUNTAR
  um(6, "UF-NÚMERO: G5 = a UF, um hífen e o número do código de C5: ESQUERDA(C5;2)&\"-\"&DIREITA(C5;5).", ["=ESQUERDA(C5;2)", "&\"-\"&", "DIREITA(C5;5)"], "ETIQUETA", esq(COD[0], 2) + "-" + dir(COD[0], 5), "LEFT(C5,2)&\"-\"&RIGHT(C5,5)", ["LEFT", "RIGHT"], "x", /&/),
  um(6, "CONTATO: G5 = o e-mail de D6 e o telefone de E6 separados por \" | \" com UNIRTEXTO.", ["=UNIRTEXTO(", q(" | ") + ";VERDADEIRO;", "D6:E6)"], "CONTATO", MAIL[1] + " | " + FONE[1], "TEXTJOIN(\" | \",TRUE,D6:E6)", "TEXTJOIN"),
  todos(6, "ETIQUETA COMPLETA: G5:G9 = a UF, um espaço e o nome limpo em MAIÚSCULAS (ex.: SP ANA PAULA SOUZA).", ["?"], "ETIQUETA", function (i) { return esq(COD[i], 2) + " " + mai(arrumar(NOME[i])); }, "LEFT(C5,2)&\" \"&UPPER(TRIM(B5))", ["UPPER", "TRIM"]),
  // 8 · VALOR E TEXTO
  um(7, "NÚMERO DE VERDADE: G5 = VALOR(DIREITA(C5;5)), o número do pedido como NÚMERO.", ["=VALOR(", "DIREITA(C5;5))"], "Nº (NÚMERO)", +dir(COD[0], 5), "VALUE(RIGHT(C5,5))", "VALUE", "n"),
  um(7, "O PRÓXIMO PEDIDO: G5 = o número de C6 mais 1, de volta com 5 dígitos: TEXTO(…;\"00000\").", ["=TEXTO(", "VALOR(DIREITA(C6;5))+1", ";\"00000\")"], "PRÓXIMO", String(+dir(COD[1], 5) + 1).padStart(5, "0"), "TEXT(VALUE(RIGHT(C6,5))+1,\"00000\")", "TEXT", "x", /"00000"/),
  todos(7, "OS NÚMEROS: G5:G9 = o número de cada pedido como NÚMERO (para poder somar).", ["?"], "Nº (NÚMERO)", function (i) { return +dir(COD[i], 5); }, "VALUE(RIGHT(C5,5))", "VALUE", "n")
];
if (PALCO.teste) PALCO.teste.pista18 = { OBST: OBST, CAD: CAD };

return {
  cod: 18, obst: OBST,
  estacoes: ["LIMPAR", "ESQUERDA E DIREITA", "EXT.TEXTO", "LOCALIZAR", "ANTES E DEPOIS", "SUBSTITUIR", "JUNTAR", "VALOR E TEXTO"],
  emo: ["🧽", "✂️", "🔪", "🔎", "✉️", "🔁", "🔗", "🔢"],
  regra: "Cada obstáculo pede a função da estação. As luzes acendem verde quando o texto sai IGUAL, letra por letra (maiúscula e espaço contam). Texto digitado não vale: o PALCO exige a fórmula.",
  aviso: { ic: "📦", t: "Desafio: A TRIAGEM DA MADRUGADA", d: "No centro de triagem do Expresso Andorinha, os caminhões chegam de madrugada com etiquetas escritas de todo jeito. Você monta a esteira que limpa cada carga, e o PALCO despeja as cargas da noite: o pacote limpo vai para o caminhão certo, o sujo cai no rejeito.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio A Triagem da Madrugada (🎧 use fone)." }
};
