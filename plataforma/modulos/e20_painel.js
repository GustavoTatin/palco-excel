// PALCO EXCEL · Encontro 20 · DESAFIO: O PAINEL DA RODOVIÁRIA (versão pelo link)
// Arquétipo: LETREIRO ELÁSTICO / PAINEL DE PARTIDAS. O aluno não busca endereço (E19), não limpa dados (E18) nem monta cronograma (E17):
// ele PROGRAMA UM LETREIRO com UMA fórmula só. A fórmula derrama o painel inteiro e, quando a grade do dia muda, o letreiro tem que
// CRESCER, ENCOLHER e SE REORDENAR sozinho. O PALCO troca a grade (partidas entram e saem, horários e vagas mudam, a empresa e a hora
// do painel mudam) e lê o que derramou: o tamanho e cada linha.
// Frase do jogo: o aluno programa os letreiros da Rodoviária Alto Tietê para que mostrem as partidas certas depois de cada troca de grade,
// e só consegue se usar SEQUÊNCIA, CLASSIFICAR, CLASSIFICARPOR, FILTRO, ÚNICO com o despejo #, EMPILHARV, LET e LAMBDA do jeito certo.
// Prova de esforço: o PALCO não confere célula de resposta. Em 10 rodadas por fase ele troca a grade (a Tabela muda de tamanho) e lê o
// derramamento. Valor digitado, intervalo fixo ou fórmula copiada célula a célula ficam do tamanho velho e caem na primeira rodada.
// Armadilhas: intervalo em minutos sem dividir por 1440, intervalo fixo que não cresce com a grade, ordem trocada (−1), ordenar pela
// coluna errada, FILTRO sem o "se vazio" (#CALC!), OU no lugar de E, > no lugar de >=, ÚNICO sem ordem, contagem com intervalo fixo
// no lugar do E8#, taxa multiplicada pelo km, juntar sem ordenar.
// Segredo: DOIS TERMINAIS, UM PAINEL (CLASSIFICAR(EMPILHARV(TerminalNorte;TerminalSul);3)).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); o letreiro que o passageiro lê (significado); uma linha
// "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de rodar (competência); a pista e cada ✗ fazem PERGUNTA,
// apontam a rodada, o tamanho e a primeira linha que o letreiro mostrou e o que a grade pedia (regulação).
// SENAI SP · capacidades técnicas: SEQUÊNCIA, CLASSIFICAR, CLASSIFICARPOR, FILTRO (E com *, se vazio), ÚNICO, referência de despejo (#),
// EMPILHARV, LET, LAMBDA com nome, Tabelas e referência estruturada.
// Socioemocionais: pensamento sistêmico (uma regra que serve para qualquer tamanho), atenção a detalhes, antecipação de casos-limite
// (dia sem partida, partida no minuto exato), autonomia.
// Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e19_robo.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) {
  if (nome === "#") return /E8#|ANCHORARRAY\(E8\)/.test(norm(f));
  return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f));
}
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }
function colv(v) { return v.map(function (x) { return [x]; }); }
function hm(h, m) { return (h * 60 + m) / 1440; }
function hora(x) { if (typeof x !== "number") return String(x); var m = Math.round(x * 1440); return String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
function reais(x) { return typeof x === "number" ? "R$ " + x.toFixed(2).replace(".", ",") : String(x); }
function alfa(v) { return v.slice().sort(function (a, b) { return a.localeCompare(b, "pt-BR", { sensitivity: "base" }); }); }
function unicos(v) { var o = []; v.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
function ordena(T, j, dir) { return T.map(function (l, i) { return [l, i]; }).sort(function (a, b) { var x = a[0][j], y = b[0][j]; var c = typeof x === "number" ? x - y : String(x).localeCompare(String(y), "pt-BR", { sensitivity: "base" }); return (dir || 1) * c || a[1] - b[1]; }).map(function (p) { return p[0]; }); }

// ---------------------------------------------------------------- a rodoviária
var KMD = { "Santos": 90, "Campinas": 140, "Sorocaba": 130, "Taubaté": 110, "Bertioga": 75, "Ubatuba": 190, "Jundiaí": 100, "Guarujá": 95,
  "Atibaia": 85, "Caraguatatuba": 150, "São José dos Campos": 70, "Itu": 125, "Peruíbe": 160, "Registro": 230, "Bragança Paulista": 105, "Piracicaba": 205 };
var DESTS = Object.keys(KMD);
var EMPS = ["Expresso Tietê", "Litoral Sul", "Rápido Paulista", "Serra Verde"], AUSENTES = ["Viação Cometa", "Expresso Brasil", "Águia Branca"];
var CABT = ["DESTINO", "EMPRESA", "HORÁRIO", "PLATAFORMA", "VAGAS", "KM"];
var ABAS = [null, "PAINEL 1 SAÍDAS", "PAINEL 2 HORÁRIO", "PAINEL 3 VAGAS", "PAINEL 4 EMPRESA", "PAINEL 5 AGORA", "PAINEL 6 DESTINOS", "PAINEL 7 BILHETE", "PAINEL 8 SEGREDO"];
var TABS = [null, null, ["Grade2"], ["Grade3"], ["Grade4"], ["Grade5"], ["Grade6"], ["Grade7"], ["TerminalNorte", "TerminalSul"]];
var TCOL = ["L", "S"]; // a 1ª tabela começa em L7; a 2ª (segredo) em S7
var CTL = [null, [["QUANTAS SAÍDAS", "qtd"], ["1ª SAÍDA", "ini", "hh:mm"], ["INTERVALO (min)", "int"]], [], [], [["EMPRESA DO PAINEL", "emp"]], [["AGORA", "agora", "hh:mm"]], [],
  [["TARIFA POR km", "tar", "0.00"], ["TAXA DE EMBARQUE", "tx", "0.00"]], []];
var SAIF = [null, false, false, false, false, false, true, true, false]; // fases com uma 2ª fórmula em F8
var NROD = 10;

// slots de horário (05:00 a 23:30, de 5 em 5 min), plataformas 1–12, vagas 0–44 (todas diferentes numa grade)
function partidas(g, n, dests, emps, horas, vagas) {
  var hs = horas || g.emb(serie(223, function (i) { return 300 + 5 * i; })).slice(0, n).map(function (m) { return m / 1440; });
  var vs = vagas || g.emb(serie(45, function (i) { return i; })).slice(0, n);
  return serie(n, function (i) { var d = g.um(dests || DESTS); return [d, g.um(emps || EMPS), hs[i], g.ent(1, 12), vs[i], KMD[d]]; });
}
function gera(k, g, esp) {
  var e = {};
  if (k === 1) {
    e.qtd = g.ent(5, 14); e.int = g.um([10, 12, 15, 20, 25, 30, 40]); e.ini = hm(g.ent(5, 7), g.um([0, 10, 15, 20, 30, 40, 45])); return e;
  }
  if (k === 2 || k === 3) { e.rows = partidas(g, g.ent(6, 16)); return e; }
  if (k === 4) {
    e.rows = partidas(g, g.ent(6, 16));
    var presentes = unicos(e.rows.map(function (l) { return l[1]; }));
    e.emp = esp === "vazio" ? g.um(AUSENTES) : g.um(presentes); return e;
  }
  if (k === 5) {
    var n = g.ent(8, 16); e.rows = partidas(g, n);
    if (esp === "vazio") { e.agora = Math.max.apply(null, e.rows.map(function (l) { return l[2]; })) + 10 / 1440; return e; }
    var comVaga = e.rows.filter(function (l) { return l[4] > 0; });
    e.agora = g.um(comVaga.length ? comVaga : e.rows)[2]; // a partida do minuto exato tem vaga: pega quem usa > no lugar de >=
    // garante um ônibus LOTADO depois da hora (pega quem esqueceu a condição das vagas) e um com vaga ANTES da hora (pega quem esqueceu o horário)
    var depois = e.rows.filter(function (l) { return l[2] > e.agora; }), antes = e.rows.filter(function (l) { return l[2] < e.agora; });
    if (depois.length && !depois.some(function (l) { return l[4] === 0; })) { var z = e.rows.filter(function (l) { return l[4] === 0; })[0]; if (z) z[4] = depois[0][4]; depois[0][4] = 0; }
    if (antes.length && !antes.some(function (l) { return l[4] > 0; })) antes[0][4] = 44;
    return e;
  }
  if (k === 6) { var ds = g.emb(DESTS.slice()).slice(0, g.ent(4, 8)); e.rows = partidas(g, g.ent(8, 16), ds); return e; }
  if (k === 7) { e.rows = partidas(g, g.ent(6, 14)); e.tar = g.um([0.25, 0.28, 0.3, 0.32, 0.35, 0.38, 0.4, 0.42]); e.tx = g.um([3.5, 4, 4.5, 5, 5.5, 6, 6.5]); return e; }
  var nN = g.ent(4, 10), nS = g.ent(4, 10), hs = g.emb(serie(223, function (i) { return 300 + 5 * i; })).slice(0, nN + nS).map(function (m) { return m / 1440; });
  var vs = g.emb(serie(45, function (i) { return i; })).slice(0, nN + nS);
  e.rows = partidas(g, nN, null, null, hs.slice(0, nN), vs.slice(0, nN)); e.rows2 = partidas(g, nS, null, null, hs.slice(nN), vs.slice(nN)); return e;
}
// o letreiro certo (TXT = qualquer aviso escrito, sem erro)
function calc(k, e, m) {
  var R0 = e.rows;
  if (k === 1) return { E: serie(e.qtd, function (i) { return [m === "min" ? e.ini + i * e.int : m === "pula" ? e.ini + (i + 1) * e.int / 1440 : e.ini + i * e.int / 1440]; }) };
  if (k === 2) return { E: m === "desc" ? ordena(R0, 2, -1) : m === "col1" ? ordena(R0, 0) : m === "orig" ? R0 : ordena(R0, 2) };
  if (k === 3) return { E: m === "asc" ? colv(ordena(R0, 4).map(function (l) { return l[0]; })) : m === "alfa" ? colv(alfa(R0.map(function (l) { return l[0]; }))) : colv(ordena(R0, 4, -1).map(function (l) { return l[0]; })) };
  if (k === 4) { var f4 = R0.filter(function (l) { return l[1] === e.emp; }); return { E: f4.length ? f4 : "TXT" }; }
  if (k === 5) {
    var f5 = R0.filter(function (l) { return m === "ou" ? l[2] >= e.agora || l[4] > 0 : m === "soHora" ? l[2] >= e.agora : m === "soVaga" ? l[4] > 0 : m === "maior" ? l[2] > e.agora && l[4] > 0 : l[2] >= e.agora && l[4] > 0; });
    return { E: f5.length ? f5 : "TXT" };
  }
  if (k === 6) {
    var u = m === "semOrdem" ? unicos(R0.map(function (l) { return l[0]; })) : alfa(unicos(R0.map(function (l) { return l[0]; })));
    return { E: colv(u), F: colv(u.map(function (d) { return R0.filter(function (l) { return l[0] === d; }).length; })) };
  }
  if (k === 7) {
    var p = R0.map(function (l) { return m === "semTaxa" ? l[5] * e.tar : m === "taxaKm" ? l[5] * (e.tar + e.tx) : l[5] * e.tar + e.tx; });
    return { E: colv(p), F: [[p.reduce(function (s, x, i) { return s + x * R0[i][4]; }, 0)]] };
  }
  return { E: m === "semOrdem" ? R0.concat(e.rows2) : m === "soNorte" ? ordena(R0, 2) : ordena(R0.concat(e.rows2), 2) };
}
var MODS = [null, ["min", "pula"], ["desc", "col1", "orig"], ["asc", "alfa"], [], ["ou", "soHora", "soVaga", "maior"], ["semOrdem"], ["semTaxa", "taxaKm"], ["semOrdem", "soNorte"]];
function tolK(k, q) { return k === 7 ? (q === "F" ? 0.05 : 0.005) : 1e-6; }
function igualV(a, b, tol) { return typeof b === "number" ? typeof a === "number" && Math.abs(a - b) <= tol : a === b; }
function bate(V, E, tol) {
  if (E === "TXT") return !!V && V.length === 1 && V[0].length === 1 && typeof V[0][0] === "string" && V[0][0].trim() !== "" && !eErro(V[0][0]);
  if (!V || V.length !== E.length) return false;
  return E.every(function (l, i) { return V[i] && V[i].length === l.length && l.every(function (x, j) { return igualV(V[i][j], x, tol); }); });
}
function mesmoLetreiro(k, A, B) { return bate(A.E === "TXT" ? [["x"]] : A.E, B.E, tolK(k, "E")) && (!B.F || bate(A.F, B.F, tolK(k, "F"))); }
// a rodada só serve se cada armadilha mostra outro letreiro (e o caso-limite aparece onde a fase pede)
function rodadaBoa(k, e, esp) {
  var mods = MODS[k];
  if (k === 5 && esp.E !== "TXT" && !e.rows.some(function (l) { return l[2] === e.agora && l[4] > 0; })) return false;
  return mods.every(function (m) { return !mesmoLetreiro(k, calc(k, e, m), esp); });
}
function umaRodada(k, g, tipo) {
  for (var t = 0; t < 400; t++) {
    var e = gera(k, g, tipo), esp = calc(k, e, null);
    if (tipo === "vazio" || rodadaBoa(k, e, esp)) { e.esp = esp; return e; }
  }
  throw new Error("rodada impossível na fase " + k);
}
var TXT = [null, "a gerência mudou a quantidade de saídas, a 1ª saída e o intervalo", "a grade do dia foi trocada (partidas entraram e saíram)", "as vagas foram vendidas e a grade mudou",
  "a grade mudou e o letreiro agora é de outra empresa", "o relógio andou e a grade mudou", "a grade do dia foi trocada", "a tarifa, a taxa e a grade mudaram", "os dois terminais trocaram a grade"];
function rodadas(k, g) {
  var n = k === 8 ? 8 : NROD, L = [], vazias = k === 4 ? [2, 6, 9] : k === 5 ? [7] : [];
  for (var i = 0; i < n; i++) { var e = umaRodada(k, g, vazias.indexOf(i) >= 0 ? "vazio" : null); e.txt = TXT[k]; L.push(e); }
  return L;
}
function mundo(U) { var f = [null]; for (var k = 1; k <= 8; k++) { f[k] = umaRodada(k, Sorte("PAINEL|" + U + "|base|" + k)); f[k].txt = TXT[k]; } return { f: f }; }
// o que o PALCO escreve a cada rodada: os controles (C8 em diante) e a(s) tabela(s)
function controles(k, e) { return CTL[k].map(function (c, i) { return ["C" + (8 + i), e[c[1]]]; }); }
function tabelas(k, e) { return (TABS[k] || []).map(function (nome, q) { return { nome: nome, c0: TCOL[q], rows: q ? e.rows2 : e.rows }; }); }

// ---------------------------------------------------------------- o juiz
// ✅ certo · ⚠️ a fórmula deu erro · 🚌 o letreiro mostrou a partida errada (ou o tamanho errado)
function temErro(V) { return !!V && V.some(function (l) { return l.some(eErro); }); }
function status(e, r) {
  if (!r || !r.E) return "erro";
  if (bate(r.E, e.esp.E, tolK(r.k, "E")) && (!e.esp.F || bate(r.F, e.esp.F, tolK(r.k, "F")))) return "certo";
  return temErro(r.E) || temErro(r.F) ? "erro" : "errado";
}
function placar(X) { var p = { certo: 0, erro: 0, errado: 0 }; X.ev.forEach(function (e, i) { p[status(e, X.res[i])]++; }); return p; }
var FICHA = [null,
  [["formula", "O letreiro é UMA fórmula em E8", 1], ["usa", "Usa SEQUÊNCIA", 1], ["noite", "As 10 grades novas saíram certas, do tamanho certo", 1], ["cita", "Nada de número escrito: a fórmula usa C8, C9 e C10", 0]],
  [["formula", "O letreiro é UMA fórmula em E8", 1], ["usa", "Usa CLASSIFICAR", 1], ["noite", "As 10 grades trocadas apareceram inteiras e em ordem de horário", 1], ["tabela", "Usa a Tabela Grade2 (cresce sozinha), não um intervalo fixo", 0]],
  [["formula", "O letreiro é UMA fórmula em E8", 1], ["usa", "Usa CLASSIFICARPOR", 1], ["noite", "As 10 grades trocadas saíram com o mais vazio em cima", 1], ["tabela", "Usa as colunas da Tabela pelo nome (Grade3[DESTINO], Grade3[VAGAS])", 0]],
  [["formula", "O letreiro é UMA fórmula em E8", 1], ["usa", "Usa FILTRO", 1], ["noite", "As 10 grades certas, inclusive os dias sem partida da empresa", 1], ["tabela", "Usa a Tabela Grade4 e a empresa de C8", 0], ["vazio", "O FILTRO tem o aviso de vazio (3º argumento)", 0]],
  [["formula", "O letreiro é UMA fórmula em E8", 1], ["usa", "Usa FILTRO", 1], ["noite", "As 10 grades certas, com a partida do minuto exato e o dia sem nenhuma", 1], ["tabela", "Usa a Tabela Grade5 e a hora de C8", 0], ["e", "As duas condições vêm multiplicadas (*)", 0]],
  [["formula", "E8 e F8 são fórmulas", 1], ["usa", "E8 usa ÚNICO e CLASSIFICAR; F8 usa CONT.SE com o despejo E8#", 1], ["noite", "As 10 grades: destinos em ordem e a contagem do tamanho da lista", 1], ["tabela", "Usa a coluna Grade6[DESTINO] pelo nome", 0]],
  [["formula", "E8 e F8 são fórmulas", 1], ["nome", "O nome PASSAGEM existe e é uma LAMBDA", 1], ["usa", "E8 usa PASSAGEM; F8 usa LET", 1], ["noite", "As 10 grades: passagens e receita certas com a tarifa e a taxa do dia", 1], ["reusa", "F8 reaproveita o despejo E8# (não refaz a conta)", 0]],
  [["formula", "O letreiro é UMA fórmula em E8", 1], ["usa", "Usa EMPILHARV e CLASSIFICAR", 1], ["noite", "As 8 trocas de grade nos dois terminais saíram num painel só, em ordem de horário", 1]]];
var USA = [null, { E: [["SEQUENCE"]] }, { E: [["SORT", "SORTBY"]] }, { E: [["SORTBY"]] }, { E: [["FILTER"]] }, { E: [["FILTER"]] },
  { E: [["UNIQUE"], ["SORT", "SORTBY"]], F: [["COUNTIF", "COUNTIFS"], ["#"]] }, { E: [["PASSAGEM"]], F: [["LET"]] }, { E: [["VSTACK"], ["SORT", "SORTBY"]] }];
var USAQ = [null,
  "Que função cria uma lista de números (ou horários) do tamanho que você pedir?",
  "Que função devolve a tabela inteira já ORDENADA, sem mexer na original?",
  "Você quer mostrar o DESTINO, mas ordenar pelas VAGAS. Que função ordena uma lista usando outra coluna?",
  "Que função devolve só as linhas em que uma condição é verdadeira?",
  "Que função devolve só as linhas certas? E como se juntam duas condições que precisam valer ao mesmo tempo?",
  "Que função tira as repetições de uma lista? E como a contagem de F8 acompanha o tamanho da lista de E8?",
  "A passagem é calculada pela SUA função, PASSAGEM. E a receita de F8: com que função você dá nome às partes da conta?",
  "Que função põe uma tabela embaixo da outra? E qual ordena o resultado?"];
var DICAS = [null,
  { min: "Os horários pularam DIAS em vez de minutos. No Excel, 1 é um dia inteiro: um minuto é 1/1440. O passo é C10/1440.",
    pula: "O letreiro começou um intervalo depois da 1ª saída. O 3º argumento da SEQUÊNCIA é o INÍCIO: é a própria C9.",
    tamanho: "A gerência mudou a quantidade de saídas e o letreiro ficou do tamanho velho. O 1º argumento da SEQUÊNCIA é a C8.",
    gen: "=SEQUÊNCIA(C8;1;C9;C10/1440): C8 linhas, 1 coluna, começando em C9, de C10 em C10 minutos." },
  { desc: "O letreiro ficou de trás para a frente: a última partida em cima. Sem o −1 a ordem é crescente, a mais cedo primeiro.",
    col1: "O letreiro ficou em ordem alfabética de destino. O 2º argumento é a COLUNA de ordenação: o HORÁRIO é a 3ª coluna da tabela.",
    orig: "O letreiro mostrou a grade na ordem em que chegou. Falta ordenar: =CLASSIFICAR(Grade2;3).",
    fixo: "A grade cresceu (ou encolheu) e o letreiro ficou do tamanho velho: a fórmula usa um intervalo fixo. Use o NOME da Tabela: Grade2. Ela cresce sozinha.",
    gen: "=CLASSIFICAR(Grade2;3): a Tabela inteira, ordenada pela 3ª coluna (HORÁRIO)." },
  { asc: "O ônibus mais CHEIO ficou em cima. O passageiro quer o mais vazio primeiro: −1 no fim, do maior para o menor.",
    alfa: "O letreiro saiu em ordem alfabética: a ordenação foi pelo próprio destino. O critério é a coluna das VAGAS.",
    fixo: "A grade mudou de tamanho e o letreiro não acompanhou: use as colunas da Tabela, Grade3[DESTINO] e Grade3[VAGAS].",
    gen: "=CLASSIFICARPOR(Grade3[DESTINO];Grade3[VAGAS];-1): mostra o destino, ordena pelas vagas, do maior para o menor." },
  { vazio: "Num dia em que a empresa não tinha partida, o letreiro mostrou #CALC!. O 3º argumento do FILTRO é o aviso: ;\"SEM PARTIDAS\".",
    fixo: "A grade mudou de tamanho e o letreiro não acompanhou: filtre a Tabela inteira, Grade4, com a coluna Grade4[EMPRESA].",
    gen: "=FILTRO(Grade4;Grade4[EMPRESA]=C8;\"SEM PARTIDAS\"): só as linhas da empresa de C8, com o aviso para o dia sem nenhuma." },
  { ou: "Apareceram partidas que já saíram ou que estão lotadas: as condições foram somadas (OU). Para valerem JUNTAS, multiplique: (…)*(…).",
    soHora: "Apareceram ônibus LOTADOS no letreiro. Falta a 2ª condição: Grade5[VAGAS]>0.",
    soVaga: "Apareceram partidas que JÁ SAÍRAM. Falta a condição do horário: Grade5[HORÁRIO]>=C8.",
    maior: "Sumiu do letreiro a partida do minuto exato. Às 10:15, o ônibus das 10:15 ainda está na plataforma: use >= e não >.",
    vazio: "No fim do dia, sem nenhuma partida, o letreiro mostrou #CALC!. Ponha o aviso no 3º argumento: ;\"NENHUMA\".",
    fixo: "A grade mudou de tamanho e o letreiro não acompanhou: filtre a Tabela Grade5 inteira.",
    gen: "=FILTRO(Grade5;(Grade5[HORÁRIO]>=C8)*(Grade5[VAGAS]>0);\"NENHUMA\")." },
  { semOrdem: "Os destinos saíram na ordem em que apareceram na grade. Ponha o ÚNICO dentro de um CLASSIFICAR.",
    conta: "A coluna F ficou de outro tamanho que a lista de E: a contagem usa um intervalo fixo. Use o despejo inteiro: CONT.SE(Grade6[DESTINO];E8#).",
    fixo: "A grade mudou de tamanho e a lista não acompanhou: use a coluna da Tabela, Grade6[DESTINO].",
    gen: "E8 =CLASSIFICAR(ÚNICO(Grade6[DESTINO])) e F8 =CONT.SE(Grade6[DESTINO];E8#)." },
  { semTaxa: "As passagens saíram sem a taxa de embarque. A LAMBDA é km*tarifa+taxa.",
    taxaKm: "As passagens saíram caras demais: a taxa foi multiplicada pelo km. Ela é somada UMA vez: km*tarifa+taxa.",
    nome: "O letreiro mostrou #NOME?: o nome PASSAGEM não existe. Ctrl+F3 › Novo › PASSAGEM › =LAMBDA(km;tarifa;taxa;km*tarifa+taxa).",
    fixo: "A grade mudou de tamanho e as passagens não acompanharam: use a coluna da Tabela, Grade7[KM].",
    gen: "E8 =PASSAGEM(Grade7[KM];C8;C9) e F8 =LET(p;E8#;v;Grade7[VAGAS];SOMARPRODUTO(p;v))." },
  { semOrdem: "Os dois terminais apareceram um embaixo do outro, mas fora de ordem: CLASSIFICAR por fora, pela 3ª coluna.",
    soNorte: "Só o Terminal Norte apareceu no painel. O EMPILHARV junta os dois: EMPILHARV(TerminalNorte;TerminalSul).",
    fixo: "Os terminais mudaram de tamanho e o painel não acompanhou: use os nomes das Tabelas.",
    gen: "=CLASSIFICAR(EMPILHARV(TerminalNorte;TerminalSul);3)." }];
function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function usaOk(k, q, f) { return USA[k][q].every(function (alt) { return alt.some(function (n) { return temFn(f, n); }); }); }
function citaTab(k, f) { return (TABS[k] || []).every(function (t) { return norm(f).indexOf(t.toUpperCase()) >= 0; }); }
function desejavel(k, id, L) {
  var fE = norm(L.fE), fF = norm(L.fF);
  if (id === "cita") return ["C8", "C9", "C10"].every(function (c) { return new RegExp("(^|[^A-Z0-9])\\$?C\\$?" + c.slice(1) + "(?![0-9])").test(fE); });
  if (id === "tabela") return citaTab(k, L.fE) && (k !== 4 && k !== 5 || /(^|[^A-Z0-9])\$?C\$?8(?![0-9])/.test(fE)) && (k !== 3 || /\[DESTINO\]/.test(fE) && /\[VAGAS\]/.test(fE)) && (k !== 6 || /\[DESTINO\]/.test(fE));
  if (id === "vazio") return /FILTER\(.*,.*,.+\)$/.test(fE) && (fE.match(/,/g) || []).length >= 2;
  if (id === "e") return /\)\*\(/.test(fE);
  if (id === "reusa") return temFn(L.fF, "#");
  return false;
}
function quem(k) { return FASES[k].quem; }
function linhaTxt(k, l) { if (!l) return "nada"; return l.map(function (x, j) { return fv(k, j, x); }).join(" · "); }
function fv(k, j, x) {
  if (eErro(x)) return x;
  if (typeof x === "number" && ((k === 1 && j === 0) || ((k === 2 || k === 4 || k === 5 || k === 8) && j === 2))) return hora(x);
  if (typeof x === "number" && k === 7) return reais(x);
  return String(x === "" ? "(vazio)" : x);
}
function julga(k, X) {
  var L = X.pre, res = {}, Q = quem(k);
  var semF = !eF(L.fE) ? "E8" : SAIF[k] && !eF(L.fF) ? "F8" : null;
  res.formula = !semF ? [true] : [false, Q + ": \"" + semF + " " + (String((semF === "E8" ? L.fE : L.fF) || "") === "" ? "está vazio" : "não tem fórmula") +
    ". O letreiro é UMA fórmula que derrama o painel inteiro. Escreva SÓ em " + semF + " e aperte Enter.\""];
  if (k === 7) res.nome = L.nome && temFn(L.nome, "LAMBDA") ? [true] : [false, Q + ": \"" + (L.nome ? "O nome PASSAGEM existe, mas não é uma LAMBDA." : "Não achei o nome PASSAGEM.") + " " + DICAS[7].nome + "\""];
  var bad = !usaOk(k, "E", L.fE) ? "E8" : SAIF[k] && !usaOk(k, "F", L.fF) ? "F8" : null;
  res.usa = !bad ? [true] : [false, Q + ": \"" + bad + " não usa o que a fase pede. " + USAQ[k] + "\""];
  FICHA[k].forEach(function (x) { if (!x[2]) res[x[0]] = [desejavel(k, x[0], L)]; });
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && status(e, X.res[i]) !== "certo") i0 = i; });
    res.noite = i0 < 0 ? [true] : [false, porque(k, L, X.ev[i0], X.res[i0], i0)];
  }
  return ficha(k, res);
}
function tamanho(V) { return V ? V.length : 0; }
function porque(k, L, e, r, i) {
  var esp = e.esp, V = r && r.E, tag = null, q = "E";
  if (SAIF[k] && r && r.E && bate(r.E, esp.E, tolK(k, "E"))) { V = r.F; q = "F"; }
  var Esp = q === "E" ? esp.E : esp.F;
  var errs = [].concat.apply([], (V || [])).filter(eErro).join(" ");
  if (!V) tag = "leitura";
  else if (/SPILL|DESPEJ/i.test(errs)) tag = "despejo";
  else if (/CALC/i.test(errs) && (k === 4 || k === 5)) tag = "vazio";
  else if (/NAME|NOME/i.test(errs) && k === 7) tag = "nome";
  if (!tag && k === 6 && q === "F" && tamanho(V) !== tamanho(Esp)) tag = "conta";
  if (!tag && V && Esp !== "TXT") MODS[k].forEach(function (m) { if (!tag) { var M = calc(k, e, m); var alvo = q === "E" ? M.E : M.F; if (bate(V, alvo, tolK(k, q))) tag = m; } });
  if (!tag && V && Esp !== "TXT" && tamanho(V) !== tamanho(Esp)) tag = k === 1 ? "tamanho" : (TABS[k] && !citaTab(k, q === "E" ? L.fE : L.fF) ? "fixo" : "tamanho");
  var dica = DICAS[k][tag] || (tag === "despejo" ? "Apareceu #DESPEJAR!: tem alguma coisa escrita no caminho do letreiro (abaixo ou ao lado de " + q + "8). Apague o que estiver lá." :
    tag === "tamanho" ? "O letreiro ficou com " + tamanho(V) + " linhas e a grade pedia " + tamanho(Esp) + ". Uma fórmula só, que olha a grade inteira, cresce e encolhe sozinha." : DICAS[k].gen);
  var mostrou = !V ? "nada (o PALCO não conseguiu ler o letreiro" + (r && r.err ? ": " + r.err : "") + ")" : tamanho(V) + (tamanho(V) === 1 ? " linha" : " linhas") + " (a 1ª: " + linhaTxt(k, V[0]) + ")";
  var pedia = Esp === "TXT" ? "um AVISO escrito (não há nenhuma partida)" : tamanho(Esp) + (tamanho(Esp) === 1 ? " linha" : " linhas") + " (a 1ª: " + linhaTxt(k, Esp[0]) + ")";
  return quem(k) + ": \"Rodada " + (i + 1) + " · " + e.txt + ". O letreiro " + q + "8 mostrou " + mostrou + " e a grade pedia " + pedia + ". " + dica + "\"";
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}
// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "AS SAÍDAS EXTRAS", ic: "🔢", cor: "#1B4F72", quem: "Supervisora Joana", regra: "O letreiro é uma lista de horários: C8 saídas, a partir de C9, de C10 em C10 minutos.",
    faz: "Em E8 (só em E8): =SEQUÊNCIA(C8;1;C9;C10/1440).",
    brief: "Oi! Sou a Joana, supervisora da Rodoviária Alto Tietê. Em feriado a gerência põe ônibus extras: diz quantos, a hora do primeiro e o intervalo. Toda vez eu redigito o letreiro inteiro. Quero UMA fórmula que monte os horários sozinha, do tamanho que a gerência pedir.",
    ex: ["5 rondas do vigia a partir das 22:00, de 45 em 45 minutos.", "=SEQUÊNCIA(5;1;\"22:00\";45/1440)", "No Excel, 1 é um dia: 45 minutos é 45/1440. Sem o /1440, cada passo pula 45 DIAS."],
    trab: "No trabalho: escala de horários, numeração de notas, calendário de parcelas, lista de lotes." },
  { nome: "O PAINEL EM ORDEM", ic: "🔤", cor: "#117A65", quem: "Supervisora Joana", regra: "O letreiro é a grade do dia inteira, em ordem de horário: a mais cedo em cima.",
    faz: "Em E8: =CLASSIFICAR(Grade2;3). A grade está na Tabela Grade2 (L7).",
    brief: "As empresas mandam as partidas na ordem que querem, e a grade muda o dia todo: entra ônibus, sai ônibus. O passageiro olha o painel e quer a próxima partida em cima. A grade está numa Tabela, e Tabela cresce sozinha quando entra linha.",
    ex: ["A lista de pedidos da Tabela Pedidos em ordem de data (2ª coluna).", "=CLASSIFICAR(Pedidos;2)", "O nome da Tabela pega a tabela inteira, do tamanho que ela tiver hoje. Um intervalo fixo como L8:Q20 fica curto quando a grade cresce."],
    trab: "No trabalho: relatórios sempre ordenados, ranking que se refaz sozinho, agenda do dia por horário." },
  { nome: "O MAIS VAZIO PRIMEIRO", ic: "↕️", cor: "#6C3483", quem: "Fiscal Rogério", regra: "O letreiro mostra só os destinos, ordenados pelas vagas: o ônibus mais vazio em cima.",
    faz: "Em E8: =CLASSIFICARPOR(Grade3[DESTINO];Grade3[VAGAS];-1).",
    brief: "Sou o Rogério, fiscal de plataforma. Em dia de pico eu preciso mandar os passageiros para o ônibus mais vazio. O letreiro da plataforma só mostra o destino, mas tem que estar ordenado pelas vagas, que mudam a cada passagem vendida.",
    ex: ["Os nomes dos vendedores (Vendas[NOME]) ordenados pelo total vendido (Vendas[TOTAL]), do maior para o menor.", "=CLASSIFICARPOR(Vendas[NOME];Vendas[TOTAL];-1)", "O CLASSIFICARPOR ordena uma lista usando OUTRA coluna, que nem precisa aparecer no resultado."],
    trab: "No trabalho: ranking de vendedores, fila de prioridade, lista de clientes por valor em aberto." },
  { nome: "O LETREIRO DA EMPRESA", ic: "🔎", cor: "#B9770E", quem: "Fiscal Rogério", regra: "O guichê de cada empresa mostra só as partidas dela, e um aviso quando não houver nenhuma.",
    faz: "Em E8: =FILTRO(Grade4;Grade4[EMPRESA]=C8;\"SEM PARTIDAS\").",
    brief: "Cada guichê tem um letreiro com as partidas da sua empresa. O guichê muda de dono durante o dia (o nome da empresa vem em C8). E tem dia em que a empresa não tem partida nenhuma: o letreiro não pode mostrar erro para o passageiro.",
    ex: ["Os pedidos da Tabela Pedidos cujo vendedor é o de B1; se não houver, \"NENHUM\".", "=FILTRO(Pedidos;Pedidos[VENDEDOR]=B1;\"NENHUM\")", "Sem o 3º argumento, um filtro que não acha nada dá #CALC!."],
    trab: "No trabalho: a carteira de um vendedor, as notas de um fornecedor, os chamados de um setor." },
  { nome: "AINDA DÁ TEMPO", ic: "⚖️", cor: "#7D6608", quem: "Supervisora Joana", regra: "O letreiro mostra as partidas a partir da hora de C8 (inclusive) que ainda têm vaga.",
    faz: "Em E8: =FILTRO(Grade5;(Grade5[HORÁRIO]>=C8)*(Grade5[VAGAS]>0);\"NENHUMA\").",
    brief: "O painel principal tem duas regras ao mesmo tempo: não mostra quem já saiu e não mostra ônibus lotado. O relógio anda (C8) e a grade muda. E o ônibus do minuto exato ainda está na plataforma.",
    ex: ["Os pedidos atrasados (prazo antes de hoje) E ainda não entregues.", "=FILTRO(Pedidos;(Pedidos[PRAZO]<HOJE())*(Pedidos[ENTREGUE]=\"não\"))", "Multiplicar = E (as duas têm que valer). Somar = OU (basta uma)."],
    trab: "No trabalho: pendências vencidas e em aberto, estoque baixo de um setor, clientes ativos de uma região." },
  { nome: "OS DESTINOS DO DIA", ic: "🎯", cor: "#922B21", quem: "Fiscal Rogério", regra: "O letreiro lista cada destino uma vez, em ordem alfabética, e ao lado quantas partidas ele tem.",
    faz: "E8: =CLASSIFICAR(ÚNICO(Grade6[DESTINO])). F8: =CONT.SE(Grade6[DESTINO];E8#).",
    brief: "Na entrada da rodoviária fica o letreiro dos destinos do dia, sem repetir, com quantas partidas cada um tem. A lista cresce e encolhe com a grade, e a contagem tem que ter sempre o tamanho da lista.",
    ex: ["Cada cliente uma vez e quantos pedidos ele fez, com a lista em A2.", "A2 =CLASSIFICAR(ÚNICO(Pedidos[CLIENTE])) · B2 =CONT.SE(Pedidos[CLIENTE];A2#)", "A2# é a lista inteira que derramou de A2, do tamanho que ela tiver agora."],
    trab: "No trabalho: resumo por cliente, por produto, por setor, que se refaz sozinho quando entram dados." },
  { nome: "A BILHETERIA", ic: "🎫", cor: "#1F618D", quem: "Supervisora Joana", regra: "A passagem é a SUA função PASSAGEM(km; tarifa; taxa); a receita do dia é a soma de passagem × vagas.",
    faz: "Crie o nome PASSAGEM (Ctrl+F3) com =LAMBDA(km;tarifa;taxa;km*tarifa+taxa). E8: =PASSAGEM(Grade7[KM];C8;C9). F8: =LET(p;E8#;v;Grade7[VAGAS];SOMARPRODUTO(p;v)).",
    brief: "A ANTT muda a tarifa por km e a taxa de embarque de tempos em tempos. Hoje a conta da passagem está copiada em dez planilhas, e cada mudança vira uma caça ao erro. Quero UMA regra com nome, PASSAGEM, e a receita prevista se todas as vagas forem vendidas.",
    ex: ["A função FRETE(peso; preço por kg; taxa) e o frete de uma lista de pesos.", "Nome FRETE = LAMBDA(peso;kg;taxa;peso*kg+taxa) · =FRETE(Cargas[PESO];B1;B2)", "A regra mora no Gerenciador de Nomes. Corrigiu lá, todas as fórmulas que usam FRETE mudam juntas."],
    trab: "No trabalho: a sua própria função de comissão, de imposto, de frete, de nota, usada por toda a equipe." },
  { nome: "DOIS TERMINAIS, UM PAINEL", ic: "🧱", cor: "#B7950B", quem: "Supervisora Joana", regra: "O painel junta as partidas dos dois terminais (Norte e Sul) e mostra tudo em ordem de horário.",
    faz: "Na aba PAINEL 8 SEGREDO: E8 = CLASSIFICAR(EMPILHARV(TerminalNorte;TerminalSul);3).",
    brief: "Segredo da rodoviária: a obra terminou e agora são dois terminais, cada um com a sua grade e a sua Tabela. O passageiro quer UM painel só, com tudo em ordem de horário.",
    ex: ["As vendas das lojas A e B (Tabelas LojaA e LojaB) numa lista só, por data.", "=CLASSIFICAR(EMPILHARV(LojaA;LojaB);1)", "As tabelas precisam ter as mesmas colunas, na mesma ordem."],
    trab: "No trabalho: juntar as planilhas de duas filiais, de dois meses, de duas equipes, num relatório só." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Joana: \"Se a 1ª saída é 06:00 e o intervalo é 20 min, qual é a 2ª? Na sua fórmula, quanto vale um passo: 20 minutos ou 20 dias?\"",
  "Joana: \"Quando entra uma partida nova, ela entra na Tabela. A sua fórmula olha a Tabela inteira ou só até uma linha fixa?\"",
  "Rogério: \"Qual coluna o letreiro MOSTRA e qual coluna ORDENA? E o mais vazio fica em cima ou embaixo?\"",
  "Rogério: \"E se a empresa de C8 não tiver nenhuma partida hoje? O que o passageiro vê no letreiro?\"",
  "Joana: \"Às 10:15, o ônibus das 10:15 aparece? E um ônibus lotado das 11:00?\"",
  "Rogério: \"Se amanhã tiver 3 destinos a mais, a coluna F cresce junto? O que quer dizer o # depois de E8?\"",
  "Joana: \"Para Santos (90 km), com tarifa 0,30 e taxa 5,00, quanto dá a passagem? A taxa entra uma vez ou por km?\"",
  "Joana: \"Qual terminal aparece primeiro no seu painel? Ele está em ordem de horário?\""];

if (PALCO.teste) PALCO.teste.painel = { PISTAS: PISTAS, mundo: mundo, rodadas: rodadas, umaRodada: umaRodada, gera: gera, calc: calc, julga: julga, resumo: resumo, status: status, placar: placar,
  controles: controles, tabelas: tabelas, desejavel: desejavel, Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABAS: ABAS, TABS: TABS, MODS: MODS, DICAS: DICAS, VALOR: VALOR, TOTAL: TOTAL,
  temFn: temFn, usaOk: usaOk, bate: bate, porque: porque, SAIF: SAIF, CTL: CTL, hora: hora };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function aviso() { tom(659, 0.22, 0.04, "sine"); tom(523, 0.22, 0.04, "sine", 0.24); tom(784, 0.3, 0.04, "sine", 0.48); }
function flap() { for (var i = 0; i < 5; i++) tom(1800 + 300 * (i % 2), 0.02, 0.02, "square", i * 0.03); }
function erra() { tom(330, 0.25, 0.04, "sawtooth"); tom(247, 0.3, 0.04, "sawtooth", 0.22); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".pn-rodo{position:relative;background:linear-gradient(180deg,#0B1A2A,#14283D);border:3px solid #F5B041;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".pn-ests{display:flex;justify-content:space-between}.pn-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#1B2631;border:2px solid #566573;font-size:16px;line-height:1.1;color:#fff;transition:all .4s}" +
  ".pn-est small{display:block;font-size:9px;color:#D5D8DC;font-weight:700}.pn-est.ok{background:#7E5109;border-color:#F5B041}.pn-est.pul{opacity:.45}.pn-est.atual{border-color:#F5B041;box-shadow:0 0 0 2px #F5B041}" +
  ".pn-rota{display:grid;gap:3px;margin-top:8px}.pn-pt{height:28px;border-radius:6px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;transition:all .35s}" +
  ".pn-pt.vem{animation:pnPisca .5s linear infinite}.pn-pt.certo{background:rgba(245,176,65,.45)}.pn-pt.erro{background:rgba(160,160,160,.4);animation:pnTreme .35s 3}.pn-pt.errado{background:rgba(203,67,53,.5);animation:pnTreme .35s 3}" +
  "@keyframes pnPisca{50%{opacity:.35}}@keyframes pnTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".pn-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.pn-plac span{background:rgba(0,0,0,.35);border-radius:6px;padding:2px 6px}" +
  ".pn-board{background:#111;border:4px solid #2C3E50;border-radius:8px;padding:6px;margin:6px 0;font-family:Consolas,'Courier New',monospace;color:#F5B041;font-size:12px;min-height:40px}" +
  ".pn-board .tt{display:flex;justify-content:space-between;color:#FAD7A0;font-size:10px;letter-spacing:1px;border-bottom:1px solid #333;padding-bottom:3px;margin-bottom:3px}" +
  ".pn-board .ln{display:flex;gap:4px;padding:1px 0}.pn-board .ln span{background:#1C1C1C;border-radius:2px;padding:1px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;animation:pnFlip .35s ease-out}" +
  ".pn-board .ln span.c0{flex:0 0 auto}.pn-board .ln span.cx{flex:1}.pn-board .mais{color:#7F8C8D;font-size:10px;text-align:center}.pn-board.ok{border-color:#1E8449}.pn-board.mal{border-color:#922B21}" +
  "@keyframes pnFlip{0%{transform:rotateX(90deg);opacity:.2}100%{transform:rotateX(0);opacity:1}}" +
  ".pn-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.pn-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".pn-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.pn-ficha i{font-style:normal;width:16px}.pn-ficha span{flex:1}.pn-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.pn-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".pn-balao{background:#FEF5E7;color:#1B2631;border-left:5px solid #B9770E;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.pn-balao.pr{background:#FDEDEC;border-color:#922B21}.pn-balao.ok{background:#EAFAF1;border-color:#1E8449}.pn-balao.ar{background:#14283D;color:#FAD7A0;border-color:#F5B041}" +
  ".pn-pauta{background:#F4F6F7;border-left:5px solid #F5B041;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.pn-pauta b{display:block;font-size:11px;color:#B9770E;letter-spacing:.5px}.pn-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".pn-ex{background:#14283D;color:#FAD7A0;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".pn-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.pn-ctl button{padding:6px 8px;font-size:12px}.pn-ctl button.roda{background:#F5B041;color:#1B2631;font-weight:800}.pn-ctl button[disabled]{opacity:.45}" +
  ".pn-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("painel20css")) { var s = document.createElement("style"); s.id = "painel20css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "✅", erro: "⚠️", errado: "🚌" };

return function painel(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_painel20_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, D: null, voltas: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (!st.D) st.D = mundo(U);
  var D = st.D;
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu || k > 7) return 0; var d0 = x.des || [0, 1], p = Math.round(VALOR[k] * (0.8 + 0.2 * d0[0] / Math.max(1, d0[1])) * Math.max(0.5, 1 - 0.05 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }
  function rel() { PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000); }

  // ============================================================ EXCEL: montar o painel de cada fase
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { try { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; } catch (e) {} }); }
  function cabec(ws, a, cor) { var g = ws.getRange(a); g.format.fill.color = cor || "#1B2631"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k, linha2) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:Z1").format.fill.color = "#0B1A2A"; g("B1").values = [["🚏 RODOVIÁRIA ALTO TIETÊ · O PAINEL DE PARTIDAS · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]];
    g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#F5B041"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · " + linha2]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  // escreve uma grade numa Tabela (cria na 1ª vez; depois redimensiona: a Tabela cresce e encolhe e as fórmulas que usam o nome acompanham)
  async function poeTabela(ctx, ws, T) {
    var c0 = T.c0, cI = c0.charCodeAt(0) - 65, c1 = String.fromCharCode(65 + cI + 5), n = Math.max(1, T.rows.length);
    var t = ws.tables.getItemOrNullObject(T.nome); await ctx.sync();
    if (t.isNullObject) {
      ws.getRange(c0 + "7:" + c1 + (7 + n)).values = [CABT].concat(T.rows);
      var nt = ws.tables.add(ws.getRange(c0 + "7:" + c1 + (7 + n)), true); nt.name = T.nome; nt.style = "TableStyleMedium9"; nt.showBandedRows = true;
    } else {
      t.getDataBodyRange().clear("Contents"); await ctx.sync();
      t.resize(ws.getRange(c0 + "7:" + c1 + (7 + n)));
      ws.getRange(c0 + "8:" + c1 + (7 + n)).values = T.rows;
    }
    ws.getRange(String.fromCharCode(65 + cI + 2) + "8:" + String.fromCharCode(65 + cI + 2) + "60").numberFormat = serie(53, function () { return ["hh:mm"]; });
  }
  async function escreveRodada(ctx, ws, k, e) {
    controles(k, e).forEach(function (x) { ws.getRange(x[0]).values = [[x[1]]]; });
    var TT = tabelas(k, e); for (var q = 0; q < TT.length; q++) await poeTabela(ctx, ws, TT[q]);
    await ctx.sync();
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), e0 = D.f[k];
      function g(a) { return ws.getRange(a); }
      topoAba(ws, k, "programador(a) dos letreiros. Escreva a fórmula SÓ na moldura dourada e aperte 🚏 TROCAR A GRADE no PALCO.");
      g("B5").values = [["As células azuis são do PALCO: ele troca a grade (a Tabela " + (TABS[k] ? TABS[k].join(" e a Tabela ") : "não existe nesta fase") + " cresce e encolhe) e os controles a cada rodada. O letreiro é o que DERRAMA da sua fórmula."]];
      g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 120; g("C:C").format.columnWidth = 80; g("D:D").format.columnWidth = 14;
      g("E:J").format.columnWidth = k === 1 || k === 3 || k === 7 ? 96 : 84; g("K:K").format.columnWidth = 18; g("L:Q").format.columnWidth = 78; g("R:R").format.columnWidth = 18; g("S:X").format.columnWidth = 78;
      g("B7:C7").values = [["CONTROLE", "VALOR"]]; cabec(ws, "B7:C7", "#0B1A2A");
      CTL[k].forEach(function (cc, i) { g("B" + (8 + i)).values = [[cc[0]]]; g("B" + (8 + i)).format.font.bold = true; var v = g("C" + (8 + i)); v.format.fill.color = "#EAF2F8"; if (cc[2]) v.numberFormat = [[cc[2]]]; });
      if (!CTL[k].length) { g("B8").values = [["(esta fase não tem controle: só a grade muda)"]]; g("B8").format.font.color = "#7F7F7F"; }
      g("E7").values = [["🚏 LETREIRO · uma fórmula só em E8" + (SAIF[k] ? " (e outra em F8)" : "")]]; g("E7").format.font.bold = true; g("E7").format.font.color = "#B9770E";
      moldura(ws, SAIF[k] ? "E8:F8" : "E8");
      var nfE = k === 1 ? "hh:mm" : k === 7 ? "\"R$ \"0.00" : null; if (nfE) g("E8:E60").numberFormat = serie(53, function () { return [nfE]; });
      if (k === 2 || k === 4 || k === 5 || k === 8) g("G8:G60").numberFormat = serie(53, function () { return ["hh:mm"]; });
      if (k === 7) g("F8").numberFormat = [["\"R$ \"#,##0.00"]];
      (TABS[k] || []).forEach(function (nm, q) { g(TCOL[q] + "6").values = [["📋 Tabela " + nm]]; g(TCOL[q] + "6").format.font.bold = true; g(TCOL[q] + "6").format.font.color = "#1F618D"; });
      await ctx.sync();
      await escreveRodada(ctx, ws, k, e0);
      g("E8").select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || "E8").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler o letreiro e trocar a grade
  async function saida(ctx, ws, a) {
    var c0 = ws.getRange(a); c0.load("values,formulas");
    try { var s = c0.getSpillingToRangeOrNullObject(); s.load("values"); await ctx.sync(); return { f: String(c0.formulas[0][0]), v: s.isNullObject ? c0.values : s.values }; }
    catch (e) { await ctx.sync(); return { f: String(c0.formulas[0][0]), v: c0.values }; }
  }
  async function le(k) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), a = await saida(ctx, ws, "E8"), b = SAIF[k] ? await saida(ctx, ws, "F8") : { f: "", v: null }, nome = null;
      if (k === 7) { var n = ctx.workbook.names.getItemOrNullObject("PASSAGEM"); n.load("formula"); await ctx.sync(); nome = n.isNullObject ? null : String(n.formula || ""); }
      return { fE: a.f, vE: a.v, fF: b.f, vF: b.v, nome: nome };
    });
  }
  async function executa(k, e) {
    var res = { k: k };
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[k]);
        await escreveRodada(ctx, ws, k, e);
        var a = await saida(ctx, ws, "E8"); res.E = a.v;
        if (SAIF[k]) { var b = await saida(ctx, ws, "F8"); res.F = b.v; }
      });
    } catch (er) { res.err = String(er.message || er); }
    return res;
  }

  // ============================================================ painel: a rodoviária, o letreiro e a ficha
  function rodoHTML(k, n) {
    return '<div class="pn-rodo" id="rodo"><div class="pn-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="pn-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="pn-rota" id="rota" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="pn-pt" id="pt' + i + '">·</div>'; }).join("") + '</div><div class="pn-plac" id="plac"></div>' : "") + "</div>";
  }
  // o letreiro no painel: o que derramou da fórmula (até 8 linhas), com o tamanho pedido pela grade
  function letreiroHTML(k, r, esp, s) {
    var V = r && r.E, n = V ? V.length : 0, pedia = esp ? (esp.E === "TXT" ? "aviso" : esp.E.length) : "?";
    var h = '<div class="pn-board ' + (s === "certo" ? "ok" : s ? "mal" : "") + '"><div class="tt"><span>PARTIDAS · ' + (k === 8 ? "SEGREDO" : "FASE " + k) + "</span><span>" + (s ? ICONE[s] + " " : "") + "linhas " + n + " · grade " + pedia + "</span></div>";
    if (!V) return h + '<div class="mais">aguardando a primeira grade…</div></div>';
    V.slice(0, 8).forEach(function (l, i) {
      var cs = l.map(function (x, j) { return '<span class="' + (j ? "cx" : "c0") + '">' + esc(fv(k, j, x)) + "</span>"; });
      if (SAIF[k] && r.F && r.F[i]) cs.push('<span class="c0">' + esc(fv(k, 1, r.F[i][0])) + "</span>");
      h += '<div class="ln">' + cs.join("") + "</div>";
    });
    if (n > 8) h += '<div class="mais">… mais ' + (n - 8) + " linhas</div>";
    return h + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DO LETREIRO") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O PAINEL <span>DA RODOVIÁRIA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🚏 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + rodoHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Rodoviária Alto Tietê · você programa os letreiros</div><div class="pn-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (PAINEL 1 a PAINEL 7). Os controles ficam em C8, o letreiro sai de E8 (moldura dourada) e a grade do dia fica numa Tabela a partir de L7.</li>" +
        "<li>Você escreve UMA fórmula em E8 e aperta 🚏 TROCAR A GRADE. Primeiro a equipe confere se é fórmula e se usa a função da fase.</li>" +
        "<li>O PALCO não confere resposta: ele TROCA A GRADE. Em 10 rodadas muda as partidas (a Tabela cresce e encolhe), os controles e a hora, e lê o que o letreiro derramou. ✅ letreiro certo · ⚠️ a fórmula deu erro · 🚌 o letreiro mostrou partida errada ou do tamanho errado.</li>" +
        "<li>Errou: a equipe diz a rodada, quantas linhas o letreiro mostrou e quantas a grade pedia, e faz uma pergunta (−5% da fase). Pista −10.</li><li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · DOIS TERMINAIS, UM PAINEL</b><small>vale ' + BONUS + " pts · depois da fase 7 · duas Tabelas num letreiro só</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Supervisora Joana: \"Bem-vindo(a) à Rodoviária Alto Tietê. Os nossos letreiros ainda são digitados à mão, e a grade muda o dia inteiro: entra ônibus, sai ônibus, vende passagem. Quero cada letreiro feito com UMA fórmula que cresça, encolha e se reordene sozinha. Eu troco a grade e vejo se o painel aguenta.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="pn-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Esse letreiro já aguentou a grade trocada. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="pn-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="pn-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="pn-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="pn-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🚏 IR PARA O PAINEL</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
  }

  // ============================================================ A SALA DE CONTROLE: escrever a fórmula e 🚏 TROCAR A GRADE
  async function sala(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Ligando o painel…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var nN = seg ? 8 : NROD, botao = "🚏 TROCAR A GRADE";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">🚏 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + rodoHTML(k, nN) +
      '<div id="board">' + letreiroHTML(k, null, null, null) + "</div>" +
      '<div class="pn-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="pn-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="pn-balao" id="bal">Escreva a fórmula SÓ em E8' + (SAIF[k] ? " (e em F8)" : "") + " da aba " + esc(ABAS[k]) + " e aperte " + botao + ".</div>" +
      '<div class="pn-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="pn-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "pn-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function quadro(r, esp, s) { var el = document.getElementById("board"); if (el) el.innerHTML = letreiroHTML(k, r, esp, s); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "pn-pt " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>✅ " + p.certo + "</span><span>⚠️ " + p.erro + "</span><span>🚌 " + p.errado + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Joana deixou esse letreiro para o próximo turno (vale 0). Vamos à próxima fase.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("O painel travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, naGrade) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); erra();
      fala((naGrade ? "🚌 O letreiro mostrou a partida errada.\n" : "🔎 A equipe não ligou o letreiro.\n") + S.falha.why, "pr");
      log((naGrade ? "🚌 nas rodadas · " : "🔎 conferência · ") + "✗ " + S.falha.t);
    }
    function vence(J, txt) {
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino(); mostraFicha(J);
      fala(seg ? "⭐ SEGREDO DA RODOVIÁRIA: EMPILHARV junta tabelas com as mesmas colunas, e o CLASSIFICAR por fora transforma duas grades num painel só. Com Tabelas, entra partida num terminal e o painel inteiro acompanha. +" + BONUS + " pts"
        : "🏆 Fase " + k + " concluída: " + txt + " Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "fase " + k) + " concluída");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ FASE " + (k + 1) : k === 7 ? "⭐ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    async function roda2() {
      fala("🔎 " + Fz.quem + " confere a fórmula…", ""); await dorme(600);
      await Excel.run(async function (ctx) { await escreveRodada(ctx, ctx.workbook.worksheets.getItem(ABAS[k]), k, D.f[k]); });
      var L0 = await le(k), J0 = julga(k, { pre: L0, base: D.f[k] }); if (!vivo(minha)) return; mostraFicha(J0);
      quadro({ E: L0.vE, F: L0.vF }, D.f[k].esp, null);
      if (!resumo(J0).crit) return para(J0, false);
      var EV = rodadas(k, Sorte("PAINEL|" + U + "|" + k + "|" + (st.voltas++))), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); aviso(); fala("📢 " + Fz.quem + ": \"Vou trocar a grade " + EV.length + " vezes. O letreiro tem que acompanhar todas.\"", "ar"); await dorme(1300);
      for (var i = 0; i < EV.length; i++) {
        if (!vivo(minha)) return;
        var e = EV[i]; ponto(i, "vem", "🔄"); flap();
        res[i] = await executa(k, e); await dorme(420);
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); quadro(res[i], e.esp, s); (s === "certo" ? flap : erra)();
        if (s !== "certo") log("✗ rodada " + (i + 1) + ": " + e.txt);
      }
      if (!vivo(minha)) return;
      await Excel.run(async function (ctx) { await escreveRodada(ctx, ctx.workbook.worksheets.getItem(ABAS[k]), k, D.f[k]); }).catch(function () {});
      var J = julga(k, { pre: L0, base: D.f[k], ev: EV, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      vence(J, "✅ " + p.certo + " de " + EV.length + " grades certas.");
    }
    rel();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DO <span>EXPEDIENTE</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🚏") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Mestre(a) dos Letreiros." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Pense: em que rodada o letreiro ficou do tamanho velho ou na ordem errada, e o que na fórmula explicava isso?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "painel", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
