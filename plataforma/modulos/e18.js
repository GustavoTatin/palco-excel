// PALCO EXCEL · Encontro 18 · Texto, limpeza de dados e Preenchimento Relâmpago (motor comum: motor.js)
// Etapas: Faxina Relâmpago (aquecimento, uma rodada só) · A lavanderia de dados (10 comandos) · Pista Ninja · Reflexão · Desafio A TRIAGEM DA MADRUGADA (e18_triagem.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Fórmulas pela API vão em inglês com vírgula (TRIM, PROPER, UPPER, LOWER, LEFT, RIGHT, MID, LEN, SEARCH, TEXTBEFORE, TEXTAFTER, SUBSTITUTE, TEXTJOIN, TEXT, VALUE);
// o Excel do aluno mostra ARRUMAR, PRI.MAIÚSCULA, MAIÚSCULA, MINÚSCULA, ESQUERDA, DIREITA, EXT.TEXTO, NÚM.CARACT, LOCALIZAR, TEXTOANTES, TEXTODEPOIS,
// SUBSTITUIR, UNIRTEXTO, TEXTO e VALOR. O Preenchimento Relâmpago (Ctrl+E) devolve VALORES, não fórmulas: serve para uma limpeza só.
// A física da aula: texto é uma fila de caracteres numerados (o 1º é o 1). Cortar = dizer de onde e quantos; a posição de um separador
// (espaço, @, hífen) sai do LOCALIZAR. Atenção: o "=" do Excel ignora maiúsculas, por isso a conferência aqui é EXATA (letra por letra).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }

// ----------------------------------------------------------------------- as funções de texto (mesma regra do Excel)
function arrumar(s) { return String(s).replace(/ {2,}/g, " ").replace(/^ | $/g, ""); }
function pri(s) { var o = "", ant = false; for (var ch of String(s)) { var l = /\p{L}/u.test(ch); o += l ? (ant ? ch.toLowerCase() : ch.toUpperCase()) : ch; ant = l; } return o; }
function mai(s) { return String(s).toUpperCase(); }
function minu(s) { return String(s).toLowerCase(); }
function esq(s, n) { return String(s).slice(0, n); }
function dir(s, n) { return n <= 0 ? "" : String(s).slice(-n); }
function ext(s, i, n) { return String(s).substr(i - 1, n); }
function loc(a, s) { return String(s).toLowerCase().indexOf(String(a).toLowerCase()) + 1; }
function antes(s, d) { var i = String(s).indexOf(d); return String(s).slice(0, i); }
function depois(s, d) { var i = String(s).indexOf(d); return String(s).slice(i + d.length); }
function subst(s, a, b) { return String(s).split(a).join(b); }
function zeros(n, k) { return String(Math.round(n)).padStart(k, "0"); }
function exato(v) { return function (x) { var u = U(); return typeof v === "number" ? typeof x.v === "number" && Math.abs(x.v - v) < 1e-6 : x.v === v; }; }
function fx(v, fns, re) {
  return { ok: function (x) { var u = U(); return u.eF(x.f) && exato(v)(x) && [].concat(fns || []).every(function (n) { return u.temFn(x.f, n); }) && (!re || re.test(u.norm(x.f))); } };
}

// ======================================================================= AQUECIMENTO · FAXINA RELÂMPAGO (os comandos NOVOS da E18, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista. O cadastro sujo fica em H4:K7 (NOME, CÓDIGO, E-MAIL, TELEFONE).
var CAD = [["  ana   paula SOUZA ", "SP-2027-00451", "Ana.Souza@Prumo.com.br", "(11) 4747-1234"],
  ["JOÃO  pedro   lima", "MG-2026-01287", "joao_lima@gmail.com", "11 98765-4321"],
  [" maria   DA conceição", "RJ-2027-00093", "maria.c@senai.br", "(21) 3333-0000"]];
var AQ = {
  cod: 18, aba: "AQUECIMENTO E18", titulo: "FAXINA <span>RELÂMPAGO</span>", ic: "🧽", t3: 300, t2: 480, linhas: 20,
  regra1: "Os comandos novos da aula, juntos com o professor: ARRUMAR, PRI.MAIÚSCULA, MAIÚSCULA, ESQUERDA, DIREITA, EXT.TEXTO, LOCALIZAR, TEXTODEPOIS, SUBSTITUIR e o & que junta textos. O cadastro sujo está em H4:K7.",
  dica: "Texto é uma fila de caracteres: o 1º é o 1. ESQUERDA(texto;quantos), DIREITA(texto;quantos), EXT.TEXTO(texto;de onde;quantos). O & cola pedaços: =A1&\"-\"&B1.",
  apoio: "A conferência é letra por letra: maiúscula, minúscula e espaço contam.",
  monta: async function (ws, ctx) {
    function g(a) { return ws.getRange(a); }
    g("H3").values = [["🧺 O CADASTRO SUJO"]]; g("H3").format.font.bold = true; g("H3").format.font.color = "#1F618D";
    g("H4:K4").values = [["NOME", "CÓDIGO", "E-MAIL", "TELEFONE"]]; var c = g("H4:K4"); c.format.fill.color = "#1F618D"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true;
    g("H5:K7").values = CAD; g("H5:K7").format.fill.color = "#EAF2F8";
    g("H:H").format.columnWidth = 130; g("I:I").format.columnWidth = 90; g("J:J").format.columnWidth = 150; g("K:K").format.columnWidth = 100; g("G:G").format.columnWidth = 14;
    await ctx.sync();
  },
  pedidos: [[
    Q("Tire os espaços que sobram do nome de H5 (ARRUMAR deixa um espaço só entre as palavras)", ["=ARRUMAR(", "H5)"], fx(arrumar(CAD[0][0]), "TRIM")),
    Q("O nome de H5 limpo E com as iniciais maiúsculas: PRI.MAIÚSCULA por fora do ARRUMAR", ["=PRI.MAIÚSCULA(", "ARRUMAR(H5))"], fx(pri(arrumar(CAD[0][0])), ["PROPER", "TRIM"])),
    Q("O nome de H6 limpo e todo em MAIÚSCULAS", ["=MAIÚSCULA(", "ARRUMAR(H6))"], fx(mai(arrumar(CAD[1][0])), ["UPPER", "TRIM"])),
    Q("A UF do código de I5: os 2 primeiros caracteres (ESQUERDA)", ["=ESQUERDA(", "I5;2)"], fx(esq(CAD[0][1], 2), "LEFT")),
    Q("O número do pedido de I5: os 5 últimos caracteres, com os zeros (DIREITA)", ["=DIREITA(", "I5;5)"], fx(dir(CAD[0][1], 5), "RIGHT")),
    Q("O ano do código de I6: 4 caracteres a partir do 4º (EXT.TEXTO)", ["=EXT.TEXTO(", "I6;4;4)"], fx(ext(CAD[1][1], 4, 4), "MID")),
    Q("Em que posição está o @ do e-mail de J5? (LOCALIZAR devolve o número da posição)", ["=LOCALIZAR(", "\"@\";J5)"], fx(loc("@", CAD[0][2]), "SEARCH")),
    Q("O domínio do e-mail de J6: tudo DEPOIS do @ (TEXTODEPOIS)", ["=TEXTODEPOIS(", "J6;\"@\")"], fx(depois(CAD[1][2], "@"), "TEXTAFTER")),
    Q("O telefone de K6 sem o hífen: SUBSTITUIR o \"-\" por \"\" (nada)", ["=SUBSTITUIR(", "K6;\"-\";\"\")"], fx(subst(CAD[1][3], "-", ""), "SUBSTITUTE")),
    Q("Junte a UF e o número de I7 com um hífen no meio: ESQUERDA & \"-\" & DIREITA", ["=ESQUERDA(I7;2)", "&\"-\"&", "DIREITA(I7;5)"], fx(esq(CAD[2][1], 2) + "-" + dir(CAD[2][1], 5), ["LEFT", "RIGHT"], /&"-"&/))]]
};

// ======================================================================= A LAVANDERIA DE DADOS (10 comandos)
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 2400 }; }
function um(k, dd, chave, ms) { return passo(k, dd, async function (H, ctx, Mg) { U().escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, dd, chaves, ms) { return passo(k, dd, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); U().escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
function moldura(lista) { return async function (H) { lista.forEach(function (a) { var c = H.r(a); c.format.fill.color = "#1F618D"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }); }; }
function col(v) { return v.map(function (x) { return [x]; }); }
function txt(v) { return v.map(function (x) { return ["'" + x]; }); } // apóstrofo: o Excel guarda como TEXTO (zeros e espaços ficam)
// conferência exata célula a célula: vf(i, j) dá o valor certo (texto letra por letra; número com tolerância)
function cx(a, vf, fn, re, f) {
  return { a: a, fn: fn, re: re, f: f, ok: function (r) { return r.values.every(function (l, i) { return l.every(function (x, j) { var e = vf(i, j); return typeof e === "number" ? typeof x === "number" && Math.abs(x - e) < 1e-6 : x === e; }); }); } };
}
function ap(v, f) { return function (i) { return f(v[i], i); }; }

var S1 = ["  Ana  Souza", "Bruno   Lima  ", " Carla Mendes ", "Diego    Rocha", "  Elisa   Matos  ", "Fábio Nunes", "Gabi    Prado ", "   Hugo  Alves"];
var S2 = ["ana   SOUZA", "  bRUNO lima", "CARLA  mendes ", "diego da rocha", " elisa MATOS", "FÁBIO   nunes", "gabriela  de  prado", "hugo ALVES  "];
var S3 = ["SP-2027-00451", "MG-2026-01287", "RJ-2027-00093", "PR-2025-10420", "BA-2027-00007", "RS-2028-03310", "SP-2026-77012", "MG-2027-00630"];
var S4 = ["Ana Souza", "Bruno Lima", "Carla Mendes", "Diego da Rocha", "Elisa Matos", "Fábio Nunes", "Gabriela de Prado", "Hugo Alves"];
var S5 = ["Ana Paula Souza", "Bruno Lima", "Carla Mendes Reis", "Diego da Rocha", "Elisa Matos", "Fábio Nunes Filho", "Gabriela Prado", "Hugo Alves"];
var S6 = ["ana.souza@prumo.com.br", "bruno_lima@gmail.com", "carla.m@senai.br", "diego.rocha@yahoo.com.br", "elisa@matos.com", "fabio.n@outlook.com", "gabi.prado@gmail.com", "hugo.alves@senai.br"];
var S7 = ["(11) 98765-4321", "(21) 3333-0000", "(31) 99876-5432", "(11) 4747-1234", "(71) 98111-2222", "(51) 3210-9876", "(11) 4002-8922", "(41) 99999-0001"];
var S8 = [["Ana", "Souza", "SP"], ["Bruno", "Lima", "MG"], ["Carla", "Mendes", ""], ["Diego", "Rocha", "RJ"], ["Elisa", "Matos", "PR"], ["Fábio", "Nunes", ""], ["Gabi", "Prado", "BA"], ["Hugo", "Alves", "RS"]];
var S9 = [" 0042 ", "17", "0305", " 8 ", "1200", "  066", "0009 ", "731"];
var S10 = ["Souza, Ana", "Lima, Bruno", "Mendes, Carla", "Rocha, Diego", "Matos, Elisa", "Nunes, Fábio", "Prado, Gabi", "Alves, Hugo"];
function inverte(s) { var p = s.split(", "); return p[1] + " " + p[0]; }
function soDig(s) { return subst(subst(subst(subst(s, "-", ""), "(", ""), ")", ""), " ", ""); }

var MAGICAS = [
  { fim: 12, t: "ARRUMAR: OS ESPAÇOS QUE SOBRAM", keys: ["=ARRUMAR(", "B5)", "Ctrl+D"],
    passos: ["Cadastro que veio de formulário vem sujo: espaço antes, espaço depois, dois espaços no meio. A olho nu ninguém vê, mas o PROCV erra e o filtro separa \"Ana\" de \" Ana\".",
      "=ARRUMAR(B5) tira os espaços do começo e do fim e deixa UM espaço só entre as palavras.",
      "Para conferir, =NÚM.CARACT(B5) conta os caracteres: o nome sujo tem mais do que o limpo."],
    tarefa: "C5:C12 = cada nome de B5:B12 sem os espaços que sobram (ARRUMAR, copiado para baixo).",
    cab: ["B4:C4", ["NOME (SUJO)", "NOME LIMPO"]], vals: [["B5:B12", col(S1)]], alvo: "C5:C12",
    viva: [["C5:C12", "TRIM(B5)", "x"]],
    conf: [cx("C5:C12", ap(S1, arrumar), "TRIM")],
    sol: { "C5:C12": "=TRIM(B5)" } },
  { fim: 12, t: "PRI.MAIÚSCULA E MAIÚSCULA", keys: ["=PRI.MAIÚSCULA(", "ARRUMAR(B5))", "·", "=MAIÚSCULA(", "ARRUMAR(B5))"],
    passos: ["Três funções mudam as letras: MAIÚSCULA (TUDO GRANDE), MINÚSCULA (tudo pequeno) e PRI.MAIÚSCULA (A Primeira De Cada Palavra).",
      "Uma função vai DENTRO da outra: =PRI.MAIÚSCULA(ARRUMAR(B5)) primeiro limpa os espaços e depois arruma as letras.",
      "A PRI.MAIÚSCULA não conhece gramática: \"diego da rocha\" vira \"Diego Da Rocha\". Ela só olha onde a palavra começa."],
    tarefa: "C5:C12 = o nome limpo com as iniciais maiúsculas e D5:D12 = o nome limpo TODO em maiúsculas (a função por fora do ARRUMAR).",
    cab: ["B4:D4", ["NOME (SUJO)", "NOME CERTO", "PARA A ETIQUETA"]], vals: [["B5:B12", col(S2)]], alvo: "C5:D12",
    viva: [["C5:C12", "PROPER(TRIM(B5))", "x"], ["D5:D12", "UPPER(TRIM(B5))", "x"]],
    conf: [cx("C5:C12", ap(S2, function (s) { return pri(arrumar(s)); }), ["PROPER", "TRIM"]), cx("D5:D12", ap(S2, function (s) { return mai(arrumar(s)); }), ["UPPER", "TRIM"])],
    sol: { "C5:C12": "=PROPER(TRIM(B5))", "D5:D12": "=UPPER(TRIM(B5))" } },
  { fim: 12, t: "ESQUERDA, EXT.TEXTO E DIREITA", keys: ["=ESQUERDA(", "B5;2)", "·", "=EXT.TEXTO(", "B5;4;4)", "·", "=DIREITA(", "B5;5)"],
    passos: ["O código SP-2027-00451 tem tamanho fixo: a UF são os 2 primeiros caracteres, o ano começa no 4º e o número são os 5 últimos.",
      "=ESQUERDA(B5;2) pega do começo. =DIREITA(B5;5) pega do fim. =EXT.TEXTO(B5;4;4) pega do MEIO: de onde começa (4º) e quantos (4).",
      "O que sai é TEXTO: \"00451\" mantém os zeros. Conte o hífen: ele também é um caractere."],
    tarefa: "C5:C12 = a UF, D5:D12 = o ANO e E5:E12 = o NÚMERO de cada código de B5:B12.",
    cab: ["B4:E4", ["CÓDIGO", "UF", "ANO", "NÚMERO"]], vals: [["B5:B12", col(S3)]], alvo: "C5:E12",
    viva: [["C5:C12", "LEFT(B5,2)", "x"], ["D5:D12", "MID(B5,4,4)", "x"], ["E5:E12", "RIGHT(B5,5)", "x"]],
    conf: [cx("C5:C12", ap(S3, function (s) { return esq(s, 2); }), "LEFT"), cx("D5:D12", ap(S3, function (s) { return ext(s, 4, 4); }), "MID"), cx("E5:E12", ap(S3, function (s) { return dir(s, 5); }), "RIGHT")],
    sol: { "C5:C12": "=LEFT(B5,2)", "D5:D12": "=MID(B5,4,4)", "E5:E12": "=RIGHT(B5,5)" } },
  { fim: 12, t: "LOCALIZAR: ONDE ESTÁ O ESPAÇO", keys: ["=LOCALIZAR(", "\" \";B5)", "·", "=ESQUERDA(", "B5;C5-1)"],
    passos: ["Nome não tem tamanho fixo: \"Ana\" tem 3 letras e \"Gabriela\" tem 8. ESQUERDA(B5;5) erra quase todos.",
      "=LOCALIZAR(\" \";B5) devolve a POSIÇÃO do primeiro espaço. Em \"Ana Souza\" dá 4.",
      "O primeiro nome é tudo antes do espaço: =ESQUERDA(B5;C5-1). Sem o −1, o espaço vem junto."],
    tarefa: "C5:C12 = a posição do primeiro espaço de cada nome e D5:D12 = o PRIMEIRO NOME (ESQUERDA até antes do espaço).",
    cab: ["B4:D4", ["NOME", "POSIÇÃO DO ESPAÇO", "PRIMEIRO NOME"]], vals: [["B5:B12", col(S4)]], alvo: "C5:D12",
    viva: [["C5:C12", "SEARCH(\" \",B5)", "n"], ["D5:D12", "LEFT(B5,SEARCH(\" \",B5)-1)", "x"]],
    conf: [cx("C5:C12", ap(S4, function (s) { return loc(" ", s); }), "SEARCH"), cx("D5:D12", ap(S4, function (s) { return esq(s, loc(" ", s) - 1); }), "LEFT")],
    sol: { "C5:C12": "=SEARCH(\" \",B5)", "D5:D12": "=LEFT(B5,C5-1)" } },
  { fim: 12, t: "NÚM.CARACT: O QUE VEM DEPOIS", keys: ["=NÚM.CARACT(", "B5)", "·", "=DIREITA(", "B5;C5-LOCALIZAR(\" \";B5))"],
    passos: ["=NÚM.CARACT(B5) conta os caracteres do texto, espaços incluídos. \"Ana Paula Souza\" tem 15.",
      "Tudo DEPOIS do primeiro espaço = o total menos a posição do espaço: =DIREITA(B5;C5-LOCALIZAR(\" \";B5)).",
      "Repare: com três palavras sai \"Paula Souza\". A conta não sabe quantas palavras há, ela só corta no primeiro espaço."],
    tarefa: "C5:C12 = o tamanho de cada nome (NÚM.CARACT) e D5:D12 = tudo o que vem DEPOIS do primeiro espaço.",
    cab: ["B4:D4", ["NOME", "TAMANHO", "DEPOIS DO 1º ESPAÇO"]], vals: [["B5:B12", col(S5)]], alvo: "C5:D12",
    viva: [["C5:C12", "LEN(B5)", "n"], ["D5:D12", "RIGHT(B5,LEN(B5)-SEARCH(\" \",B5))", "x"]],
    conf: [cx("C5:C12", ap(S5, function (s) { return s.length; }), "LEN"), cx("D5:D12", ap(S5, function (s) { return dir(s, s.length - loc(" ", s)); }), ["RIGHT", "SEARCH"])],
    sol: { "C5:C12": "=LEN(B5)", "D5:D12": "=RIGHT(B5,C5-SEARCH(\" \",B5))" } },
  { fim: 12, t: "TEXTOANTES E TEXTODEPOIS", keys: ["=TEXTOANTES(", "B5;\"@\")", "·", "=TEXTODEPOIS(", "B5;\"@\")"],
    passos: ["O Excel novo tem um atalho para o que você fez com LOCALIZAR: =TEXTOANTES(B5;\"@\") é tudo antes do @.",
      "=TEXTODEPOIS(B5;\"@\") é tudo depois: o domínio do e-mail. O separador vai entre aspas.",
      "Se o separador aparece mais de uma vez, as duas usam o PRIMEIRO. O ponto de \"ana.souza\" não atrapalha porque o corte é no @."],
    tarefa: "C5:C12 = o USUÁRIO (antes do @) e D5:D12 = o DOMÍNIO (depois do @) de cada e-mail.",
    cab: ["B4:D4", ["E-MAIL", "USUÁRIO", "DOMÍNIO"]], vals: [["B5:B12", col(S6)]], alvo: "C5:D12",
    viva: [["C5:C12", "TEXTBEFORE(B5,\"@\")", "x"], ["D5:D12", "TEXTAFTER(B5,\"@\")", "x"]],
    conf: [cx("C5:C12", ap(S6, function (s) { return antes(s, "@"); }), "TEXTBEFORE"), cx("D5:D12", ap(S6, function (s) { return depois(s, "@"); }), "TEXTAFTER")],
    sol: { "C5:C12": "=TEXTBEFORE(B5,\"@\")", "D5:D12": "=TEXTAFTER(B5,\"@\")" } },
  { fim: 12, t: "SUBSTITUIR: TROCAR E APAGAR", keys: ["=SUBSTITUIR(", "B5;\"-\";\"\")", "·", "=SUBSTITUIR(SUBSTITUIR(SUBSTITUIR(", "C5;\"(\";\"\");\")\";\"\");\" \";\"\")"],
    passos: ["=SUBSTITUIR(B5;\"-\";\"\") troca TODO hífen por nada (\"\" = texto vazio). Serve para trocar também: SUBSTITUIR(B5;\"-\";\".\").",
      "Para apagar vários caracteres, um SUBSTITUIR vai dentro do outro: o de dentro tira o \"(\", o do meio tira o \")\" e o de fora tira o espaço.",
      "Monte de dentro para fora e feche um parêntese de cada vez. O resultado é texto: o telefone fica só com os números, sem parênteses, espaço e hífen."],
    tarefa: "C5:C12 = o telefone sem o hífen e D5:D12 = só os dígitos (sem parênteses e sem espaço, um SUBSTITUIR dentro do outro sobre C5).",
    cab: ["B4:D4", ["TELEFONE", "SEM HÍFEN", "SÓ DÍGITOS"]], vals: [["B5:B12", col(S7)]], alvo: "C5:D12",
    viva: [["C5:C12", "SUBSTITUTE(B5,\"-\",\"\")", "x"], ["D5:D12", "SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(B5,\"-\",\"\"),\"(\",\"\"),\")\",\"\"),\" \",\"\")", "x"]],
    conf: [cx("C5:C12", ap(S7, function (s) { return subst(s, "-", ""); }), "SUBSTITUTE"), cx("D5:D12", ap(S7, soDig), "SUBSTITUTE")],
    sol: { "C5:C12": "=SUBSTITUTE(B5,\"-\",\"\")", "D5:D12": "=SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(C5,\"(\",\"\"),\")\",\"\"),\" \",\"\")" } },
  { fim: 12, t: "JUNTAR: O & E O UNIRTEXTO", keys: ["=B5", "&\" \"&", "C5", "·", "=UNIRTEXTO(", "\" - \";VERDADEIRO;B5:D5)"],
    passos: ["O & cola textos: =B5&\" \"&C5 junta o nome, um espaço e o sobrenome. O espaço é um texto também, entre aspas.",
      "=UNIRTEXTO(\" - \";VERDADEIRO;B5:D5) junta um intervalo inteiro com o separador que você escolher.",
      "O VERDADEIRO manda pular as células vazias: onde não há UF, não sobra um \" - \" pendurado no fim."],
    tarefa: "E5:E12 = NOME e SOBRENOME com um espaço (o &) e F5:F12 = NOME, SOBRENOME e UF separados por \" - \" (UNIRTEXTO, pulando os vazios).",
    cab: ["B4:F4", ["NOME", "SOBRENOME", "UF", "NOME COMPLETO", "FICHA"]], vals: [["B5:D12", S8]], alvo: "E5:F12",
    viva: [["E5:E12", "B5&\" \"&C5", "x"], ["F5:F12", "TEXTJOIN(\" - \",TRUE,B5:D5)", "x"]],
    conf: [cx("E5:E12", ap(S8, function (l) { return l[0] + " " + l[1]; }), null, /&/), cx("F5:F12", ap(S8, function (l) { return l.filter(function (x) { return x; }).join(" - "); }), "TEXTJOIN")],
    sol: { "E5:E12": "=B5&\" \"&C5", "F5:F12": "=TEXTJOIN(\" - \",TRUE,B5:D5)" } },
  { fim: 12, t: "VALOR E TEXTO: NÚMERO DE VERDADE", keys: ["=VALOR(", "B5)", "·", "=TEXTO(", "C5;\"00000\")"],
    passos: ["Os números de B vieram como TEXTO (alinhados à esquerda, com o triângulo verde). A SOMA ignora texto: a coluna B soma 0.",
      "=VALOR(B5) transforma o texto em número de verdade (espaços nas pontas não atrapalham). Agora ele soma.",
      "O caminho de volta: =TEXTO(C5;\"00000\") vira texto com 5 dígitos e zeros na frente, como num código de pedido."],
    tarefa: "C5:C12 = cada quantidade como NÚMERO (VALOR) e D5:D12 = esse número como código de 5 dígitos (TEXTO com \"00000\").",
    cab: ["B4:D4", ["QUANTIDADE (TEXTO)", "NÚMERO", "CÓDIGO"]], vals: [["B5:B12", txt(S9)]], alvo: "C5:D12",
    viva: [["C5:C12", "VALUE(B5)", "n"], ["D5:D12", "TEXT(VALUE(B5),\"00000\")", "x"]],
    conf: [cx("C5:C12", ap(S9, function (s) { return +arrumar(s); }), "VALUE"), cx("D5:D12", ap(S9, function (s) { return zeros(+arrumar(s), 5); }), "TEXT", /"00000"/)],
    sol: { "C5:C12": "=VALUE(B5)", "D5:D12": "=TEXT(C5,\"00000\")" } },
  { fim: 12, t: "PREENCHIMENTO RELÂMPAGO (Ctrl+E)", keys: ["C5", "Ana Souza", "Enter", "Ctrl+E"],
    passos: ["Às vezes é mais rápido MOSTRAR do que escrever fórmula. Em C5, digite como você quer o primeiro: Ana Souza.",
      "Na célula de baixo, aperte Ctrl+E (Dados › Preenchimento Relâmpago). O Excel descobre o padrão e preenche a coluna.",
      "O que ele escreve são VALORES, não fórmulas: se o cadastro mudar, nada se atualiza. Para limpeza de uma vez só, é perfeito. Para um sistema, use fórmula."],
    tarefa: "C5:C12 = cada nome de B5:B12 na ordem NOME SOBRENOME, sem a vírgula: digite o primeiro e use o Ctrl+E.",
    cab: ["B4:C4", ["SOBRENOME, NOME", "NOME SOBRENOME"]], vals: [["B5:B12", col(S10)]], alvo: "C5:C12",
    conf: [cx("C5:C12", ap(S10, inverte), null, null, "valor")],
    sol: {} }
];
// o Ctrl+E escreve valores: a demonstração digita o primeiro e depois "relampeia" o resto
async function relampago(H, ctx, Mg, so1) { var v = col(S10.map(inverte)); if (so1) { H.r("C5").values = [v[0]]; H.r("C5").select(); } else { H.r("C5:C12").values = v; H.r("C12").select(); } }
var DEMOS = [
  [um(["=ARRUMAR(", "B5)"], "Em C5: \"  Ana  Souza\" vira \"Ana Souza\". Os dois espaços da frente e o duplo do meio sumiram.", "C5:C12", 2800),
    tudo(["Ctrl", "D"], "Copiado: todos os nomes com um espaço só entre as palavras.")],
  [um(["=PRI.MAIÚSCULA(", "ARRUMAR(B5))"], "Em C5: \"ana   SOUZA\" vira \"Ana Souza\". O ARRUMAR age primeiro, por dentro.", "C5:C12", 3000),
    tudo(["=MAIÚSCULA(", "ARRUMAR(B5))"], "Em D a versão da etiqueta, toda em maiúsculas. Veja \"Diego Da Rocha\": a PRI.MAIÚSCULA não sabe que \"da\" é minúsculo.")],
  [um(["=ESQUERDA(", "B5;2)"], "Em C5: SP. Os dois primeiros caracteres.", "C5:C12", 2400),
    tudo(["=EXT.TEXTO(", "B5;4;4)", "·", "=DIREITA(", "B5;5)"], "O ano saiu do meio (a partir do 4º, 4 caracteres) e o número do fim, com os zeros: 00451.")],
  [um(["=LOCALIZAR(", "\" \";B5)"], "Em C5: o espaço de \"Ana Souza\" está na posição 4.", "C5:C12", 2600),
    tudo(["=ESQUERDA(", "B5;C5-1)"], "Em D o primeiro nome: ESQUERDA até a posição do espaço menos 1. Serve para Ana e para Gabriela.")],
  [um(["=NÚM.CARACT(", "B5)"], "Em C5: \"Ana Paula Souza\" tem 15 caracteres, espaços incluídos.", "C5:C12", 2600),
    tudo(["=DIREITA(", "B5;C5-LOCALIZAR(\" \";B5))"], "Em D tudo depois do primeiro espaço: 15 − 4 = 11 caracteres do fim, \"Paula Souza\".")],
  [um(["=TEXTOANTES(", "B5;\"@\")"], "Em C5: ana.souza. Tudo antes do @, sem precisar do LOCALIZAR.", "C5:C12", 2600),
    tudo(["=TEXTODEPOIS(", "B5;\"@\")"], "Em D o domínio: prumo.com.br, gmail.com, senai.br…")],
  [um(["=SUBSTITUIR(", "B5;\"-\";\"\")"], "Em C5: (11) 987654321. Todo hífen virou nada.", "C5:C12", 2600),
    tudo(["=SUBSTITUIR(SUBSTITUIR(SUBSTITUIR(", "C5;\"(\";\"\");\")\";\"\");\" \";\"\")"], "Em D, três SUBSTITUIR um dentro do outro: 11987654321, só dígitos.")],
  [um(["=B5", "&\" \"&", "C5"], "Em E5: Ana Souza. O espaço entre aspas fica no meio.", "E5:E12", 2600),
    tudo(["=UNIRTEXTO(", "\" - \";VERDADEIRO;B5:D5)"], "Em F a ficha: \"Ana - Souza - SP\". Onde a UF está vazia, sai \"Carla - Mendes\" sem o traço sobrando.")],
  [um(["=VALOR(", "B5)"], "Em C5: o texto \" 0042 \" virou o número 42, alinhado à direita.", "C5:C12", 2600),
    tudo(["=TEXTO(", "C5;\"00000\")"], "Em D o caminho de volta: 42 vira \"00042\", texto com 5 dígitos.")],
  [passo(["C5", "Ana Souza", "Enter"], "Em C5 o exemplo, digitado: Ana Souza. O Excel ainda não sabe o que você quer.", async function (H, ctx, Mg) { await relampago(H, ctx, Mg, true); }, 2600),
    passo(["Ctrl", "E"], "Ctrl+E: o Excel entendeu o padrão (o que vem depois da vírgula, espaço, o que vem antes) e preencheu tudo. São valores digitados, não fórmulas.", async function (H, ctx, Mg) { await relampago(H, ctx, Mg, false); }, 2800)]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 18, aba: "COMANDO E18", titulo: "A LAVANDERIA <span>DE DADOS</span>", resumo: "A LAVANDERIA DE DADOS · seu resumo de ARRUMAR, maiúsculas, ESQUERDA, DIREITA, EXT.TEXTO, LOCALIZAR, TEXTOANTES, SUBSTITUIR, &, VALOR, TEXTO e Ctrl+E", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Por que ESQUERDA(nome;5) funciona para um nome e erra para outro? O que o LOCALIZAR resolve?",
  "Quando você usaria o Preenchimento Relâmpago (Ctrl+E) e quando usaria uma fórmula para limpar os dados?",
  "Na Pista Ninja, que texto sujo deu mais trabalho para limpar? O que havia de diferente nele?",
  "No seu trabalho (ou num trabalho que você imagina), que cadastro chegaria sujo e que limpeza você faria primeiro?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E14 ao E17)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>18</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e18 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, CAD: CAD, txt: { arrumar: arrumar, pri: pri, mai: mai, minu: minu, esq: esq, dir: dir, ext: ext, loc: loc, antes: antes, depois: depois, subst: subst, zeros: zeros } };

PALCO.modulos[18] = {
  etapas: [
    { id: "aquec1", ic: "🧽", t: "Aquecimento · Faxina Relâmpago", d: "10 pedidos com os comandos novos da aula (ARRUMAR, PRI.MAIÚSCULA, MAIÚSCULA, ESQUERDA, DIREITA, EXT.TEXTO, LOCALIZAR, TEXTODEPOIS, SUBSTITUIR e o &), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🧼", t: "A lavanderia de dados", d: "10 comandos: ARRUMAR, PRI.MAIÚSCULA e MAIÚSCULA, ESQUERDA/EXT.TEXTO/DIREITA, LOCALIZAR, NÚM.CARACT, TEXTOANTES e TEXTODEPOIS, SUBSTITUIR, o & e o UNIRTEXTO, VALOR e TEXTO, e o Preenchimento Relâmpago (Ctrl+E)", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Textos e limpeza", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e18_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "📦", t: "Desafio: A TRIAGEM DA MADRUGADA", d: "7 fases + segredo · você monta a esteira de triagem do Expresso Andorinha e o PALCO despeja as cargas da noite: nomes sujos, códigos, e-mails e telefones de todo jeito. Se a esteira não limpar sozinha cada carga nova, o pacote cai no rejeito", min: 70, abrir: extra("e18_triagem.js", "A TRIAGEM <span>DA MADRUGADA</span>") }]
};
