// PALCO EXCEL · Encontro 05 · DESAFIO O PLACAR APAGOU (formato de competição, ao vivo)
// Arquétipo: TORNEIO / ESPORTE com regras oficiais. Taça Aurora de Provas Combinadas: um raio queimou o placar
// e a árbitra-chefe Zélia Baliza só tem as súmulas de papel e a Tabela Oficial do decatlo (World Athletics):
// corridas P = A·(B − T)^C · saltos e lançamentos P = A·(M − B)^C. O aluno remonta o placar com FÓRMULAS.
// 7 níveis (uma regra nova por nível) × 12 jogos (10 atletas nos níveis 6 e 7) + exemplos + bônus. Sorteio por aluno.
// Prova de domínio: TESTE DE CARGA. Ao entregar, o PALCO troca as marcas 3 vezes e confere se a coluna recalcula certo.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (um placar por aluno)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var rnd = Math.random;
function ent(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function um(v) { return v[Math.floor(rnd() * v.length)]; }
function emb(v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; }
function r2(x) { return Math.round(x * 100) / 100; }

// ---------------------------------------------------------------- a Tabela Oficial (coeficientes reais da World Athletics)
var PROVAS = {
  P100: { nome: "100 m rasos", curto: "100 m", ic: "🏃", A: 25.4347, B: 18, C: 1.81, tipo: "corrida", un: "segundos", ajuste: 0.24 },
  DIST: { nome: "Salto em distância", curto: "Distância", ic: "🦘", A: 0.14354, B: 220, C: 1.4, tipo: "campo", un: "centímetros" },
  PESO: { nome: "Arremesso do peso", curto: "Peso", ic: "⚫", A: 51.39, B: 1.5, C: 1.05, tipo: "campo", un: "metros" },
  ALT: { nome: "Salto em altura", curto: "Altura", ic: "🤸", A: 0.8465, B: 75, C: 1.42, tipo: "campo", un: "centímetros" },
  P400: { nome: "400 m", curto: "400 m", ic: "🏟️", A: 1.53775, B: 82, C: 1.81, tipo: "corrida", un: "segundos", ajuste: 0.14 },
  B110: { nome: "110 m com barreiras", curto: "110 m barr.", ic: "🚧", A: 5.74352, B: 28.5, C: 1.92, tipo: "corrida", un: "segundos", ajuste: 0.24 },
  DISCO: { nome: "Lançamento do disco", curto: "Disco", ic: "🥏", A: 12.91, B: 4, C: 1.1, tipo: "campo", un: "metros" },
  VARA: { nome: "Salto com vara", curto: "Vara", ic: "🎋", A: 0.2797, B: 100, C: 1.35, tipo: "campo", un: "centímetros" },
  DARDO: { nome: "Lançamento do dardo", curto: "Dardo", ic: "🎯", A: 10.14, B: 7, C: 1.08, tipo: "campo", un: "metros" },
  P1500: { nome: "1500 m", curto: "1500 m", ic: "🏁", A: 0.03768, B: 480, C: 1.85, tipo: "corrida", un: "segundos" }
};
var ORDEM = ["P100", "DIST", "PESO", "ALT", "P400", "B110", "DISCO", "VARA", "DARDO", "P1500"];
var DIA1 = ["P100", "DIST", "PESO", "ALT", "P400"];
// "nat" = a marca na unidade da TABELA (s, cm nos saltos, m nos lançamentos)
function pontos(p, nat, F) {
  var P = PROVAS[p];
  if (P.tipo === "corrida") return P.A * Math.pow(P.B - (nat + (F ? P.ajuste : 0)), P.C);
  return P.A * Math.pow(nat - P.B, P.C);
}
function marca(p, manual) {
  switch (p) {
    case "P100": return manual ? ent(103, 119) / 10 : ent(1020, 1220) / 100;
    case "B110": return manual ? ent(138, 169) / 10 : ent(1380, 1690) / 100;
    case "P400": return manual ? ent(470, 560) / 10 : ent(4700, 5600) / 100;
    case "P1500": return ent(24500, 31500) / 100;
    case "DIST": return ent(610, 795);
    case "ALT": return ent(180, 224);
    case "VARA": return ent(80, 110) * 5;
    case "PESO": return ent(1250, 1700) / 100;
    case "DISCO": return ent(3800, 5400) / 100;
    default: return ent(5000, 7200) / 100; // DARDO
  }
}
// como a súmula GRAVA a marca: s = segundos · m = metros (saltos) · cm = centímetros (trena a laser) · hora = fração do dia
function celula(grav, nat) {
  if (grav === "hora") return nat / 86400;
  if (grav === "m") return nat / 100;
  if (grav === "cm") return Math.round(nat * 100);
  return nat;
}
var NF = { s: '0.00" s"', s1: '0.0" s"', m: '0.00" m"', cm: '0" cm"', hora: "m:ss.00", pts: "#,##0.00", flag: '"⏱️ manual";;"📡 eletrônico"' };
function nfDe(grav, manual) { return grav === "s" ? (manual ? NF.s1 : NF.s) : NF[grav]; }
function vg(x, c) { return x.toFixed(c).replace(".", ","); }
function txTempo(seg) { var m = Math.floor(seg / 60), s = seg - m * 60; if (+s.toFixed(2) >= 60) { m++; s = 0; } return m + ":" + (s < 10 ? "0" : "") + vg(s, 2); }
function txMarca(grav, nat, manual) {
  if (grav === "hora") return txTempo(nat);
  if (grav === "m") return vg(nat / 100, 2) + " m";
  if (grav === "cm") return Math.round(nat * 100) + " cm";
  return vg(nat, manual ? 1 : 2) + " s";
}
function nb(x) { return x % 1 ? txPts(x) : x.toLocaleString("pt-BR"); }
function txPts(x) { return x.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
var GRAV6 = { P100: "s", DIST: "m", PESO: "cm", ALT: "m", P400: "s", B110: "s", DISCO: "cm", VARA: "m", DARDO: "cm", P1500: "hora" };

// ---------------------------------------------------------------- os 7 níveis
var NIVEIS = [null,
  { nome: "100 M RASOS", cor: "#1F3A5F", pts: 2, tipo: "marca", provas: ["P100"], grav: { P100: "s" }, nj: 12,
    txt: "Primeira súmula: o 100 m rasos, com o tempo de cada atleta em segundos. Calcule os PONTOS de cada um com a fórmula da Tabela Oficial. Na corrida, quanto menor o tempo, mais pontos.",
    dica: "Na conta 25,4347 × (18 − 10,85)^1,81, o que o Excel faz primeiro: a potência, a multiplicação ou a subtração? Se você escrever sem parênteses, que número vai ser elevado a 1,81? Compare com a linha-exemplo: ela fica verde quando a fórmula está certa." },
  { nome: "OS SALTOS", cor: "#0B6E6E", pts: 2, tipo: "marca", provas: ["DIST", "ALT", "VARA"], grav: { DIST: "m", ALT: "m", VARA: "m" }, nj: 12,
    txt: "Súmula dos saltos (distância, altura e vara), anotados em METROS. A Tabela Oficial dos saltos usa CENTÍMETROS. Nos saltos, quanto maior a marca, mais pontos. Cada prova tem os seus coeficientes.",
    dica: "7,42 m são quantos centímetros? No salto, quem pula mais ganha mais: então a conta é marca − B ou B − marca? Apareceu #NÚM!? A potência recebeu um número negativo. E como fazer três provas diferentes na mesma coluna? Classificar a súmula por PROVA ajuda a fazer um bloco de cada vez (selecione a súmula inteira, do Nº até OFICIAL / SITUAÇÃO)." },
  { nome: "OS ARREMESSOS", cor: "#A0442F", pts: 3, tipo: "marca", provas: ["PESO", "DISCO", "DARDO"], grav: { PESO: "cm", DISCO: "cm", DARDO: "cm" }, nj: 12,
    txt: "A trena a laser do estádio grava os lançamentos (peso, disco e dardo) em CENTÍMETROS. A Tabela Oficial dos lançamentos usa METROS. Quanto maior a marca, mais pontos.",
    dica: "1534 cm são quantos metros? Desconfie do hábito do nível anterior: aqui a conversão é ao contrário. Onde a divisão precisa ficar para acontecer ANTES da subtração (e antes da potência)?" },
  { nome: "A PISTA", cor: "#5B2C83", pts: 3, tipo: "marca", provas: ["P1500", "P400"], grav: { P1500: "hora", P400: "s" }, nj: 12,
    txt: "Súmula do 400 m e do 1500 m. O cronômetro do 400 m anota segundos; o do 1500 m grava o tempo como HORA (minutos:segundos,centésimos). A Tabela usa SEGUNDOS nas duas provas.",
    dica: "Mude uma marca do 1500 m para Geral (Ctrl+Shift+~). Que número aquele 4:21,35 guarda de verdade? Ele é uma fração de quê? Um dia tem quantos segundos? E o 400 m: ele também está guardado como hora? (Desfaça com Ctrl+Z depois de olhar.)" },
  { nome: "O CRONÔMETRO MANUAL", cor: "#7A1F2B", pts: 3, tipo: "marca", provas: ["P100", "B110", "P400"], grav: { P100: "s", B110: "s", P400: "s" }, nj: 12, flag: true,
    txt: "Metade das provas foi cronometrada à mão (⏱️), e a mão demora a apertar o botão. Regra oficial: o tempo MANUAL ganha 0,24 s no 100 m e no 110 m com barreiras, e 0,14 s no 400 m, antes de entrar na tabela. O 📡 eletrônico entra como está.",
    dica: "Mude a coluna CRONÔMETRO para Geral. Quanto vale ⏱️? E 📡? Quanto é 0,24 × 1? E 0,24 × 0? Um número que vale 1 ou 0 liga e desliga uma parte da conta. O ajuste entra no tempo ANTES de subtrair de B. (Também dá para classificar por prova e por cronômetro e fazer seis blocos.)" },
  { nome: "O DECATLO INTEIRO", cor: "#4F6228", pts: 4, tipo: "total", provas: ORDEM, grav: GRAV6, nj: 10,
    txt: "As 10 súmulas chegaram juntas: cada linha é um atleta com as 10 marcas, gravadas como nos níveis anteriores (100 m, 400 m e 110 m em segundos; saltos em metros; lançamentos em cm; 1500 m como hora). O TOTAL é a soma dos pontos das 10 provas. Monte o placar final e descubra o pódio.",
    dica: "Você já tem uma fórmula para cada prova (níveis 1 a 4). Use a ÁREA DE CÁLCULO: uma coluna de pontos por prova, com uma fórmula que desce, e depois Alt+= no TOTAL. Olhe a unidade de cada coluna antes de escrever. Classificar pelo TOTAL mostra o pódio." },
  { nome: "A ÚLTIMA VOLTA", cor: "#2B2B2B", pts: 4, tipo: "inverso", provas: ["P1500"], grav: { P1500: "hora" }, nj: 10,
    txt: "Bateria final do Grupo B: falta só o 1500 m. Cada atleta já tem o total das 9 provas e uma META. Que TEMPO ele precisa fazer no 1500 m para chegar exatamente à meta? Responda com um tempo: a coluna já está no formato m:ss,00.",
    dica: "Desfaça a fórmula de trás para frente: pontos = A × (B − T)^C. Quantos pontos faltam? Divida por A. Para desfazer a potência C, eleve a 1/C (com parênteses: ^(1/C) não é ^1/C). Então T = B − isso. O T sai em segundos: como ele volta a ser hora?" }];
var BONUS = { nome: "O PÓDIO DO 1º DIA", cor: "#B8860B", pts: 15, erro: 3,
  txt: "Use os 10 atletas do nível 6. Se o decatlo acabasse no fim do 1º dia (100 m, distância, peso, altura e 400 m), quem venceria e por quantos pontos de vantagem sobre o 2º colocado do dia?" };
var PISTA = 2, DURACAO = 60 * 60;
var TOTAL = NIVEIS.reduce(function (s, n) { return s + (n ? n.pts * n.nj : 0); }, 0) + BONUS.pts; // 251
var MEDALHAS = [[165, "🥇 OURO", 3], [110, "🥈 PRATA", 2], [55, "🥉 BRONZE", 1]];

var ATLETAS = ["Caíque Ventura · BRA", "Jonas Lindqvist · SWE", "Pierre Malet · FRA", "Kenji Arata · JPN", "Mateo Ibarra · ARG", "Tomás Reis · POR", "Lukas Brenner · GER",
  "Amadou Diallo · SEN", "Ethan Cole · USA", "Ivan Petrov · BUL", "Rafael Quintana · MEX", "Noah van Dijk · NED", "Aleksi Virtanen · FIN", "Diego Salvatierra · CHI",
  "Oliver Grant · GBR", "Marco Benedetti · ITA", "Kwame Mensah · GHA", "Samir Haddad · MAR", "Liam Byrne · IRL", "Tiago Moura · BRA", "Hugo Lacerda · BRA",
  "Felipe Arantes · BRA", "Jakub Novák · CZE", "Mikkel Sørensen · DEN", "Andrés Paredes · COL", "Yuto Mori · JPN", "Lars Eriksen · NOR", "Emre Yıldız · TUR",
  "Lucas Ferraz · BRA", "Bruno Kalil · BRA", "Nicolás Ortega · URU", "Matías Duarte · PAR"];

// ---------------------------------------------------------------- o verificador: o que cada jogo deve dar
function esperado(k, J) {
  var N = NIVEIS[k];
  if (N.tipo === "marca") return pontos(J.p, J.nat, J.F);
  if (N.tipo === "total") return ORDEM.reduce(function (s, p) { return s + pontos(p, J.nats[p]); }, 0);
  return (480 - Math.pow((J.meta - J.parcial) / 0.03768, 1 / 1.85)) / 86400; // tempo como hora
}
function confere(k, v, e) {
  if (typeof v !== "number" || !isFinite(v)) return false;
  return NIVEIS[k].tipo === "inverso" ? Math.abs(v - e) * 86400 < 0.01 : Math.abs(v - e) < 0.01;
}
function txResp(k, x) { return NIVEIS[k].tipo === "inverso" ? txTempo(x * 86400) : txPts(x); }
// marcas novas para o teste de carga (mesma prova, mesmo cronômetro)
function sorteia(k, J) {
  var N = NIVEIS[k];
  if (N.tipo === "marca") return { nat: marca(J.p, J.F) };
  if (N.tipo === "total") { var o = {}; ORDEM.forEach(function (p) { o[p] = marca(p); }); return { nats: o }; }
  var parcial = ent(690000, 790000) / 100; return { parcial: parcial, meta: Math.round(parcial + ent(560, 880)) };
}
// a marca nova nunca dá a mesma resposta da antiga (senão um número digitado passaria no teste)
function novaMarca(k, J) {
  if (J.nat == null && J.nats == null && J.parcial == null) return sorteia(k, J);
  var e0 = esperado(k, J);
  for (var t = 0; t < 60; t++) { var n = sorteia(k, J); if (!confere(k, esperado(k, Object.assign({}, J, n)), e0) && Math.abs(esperado(k, Object.assign({}, J, n)) - e0) > (NIVEIS[k].tipo === "inverso" ? 1 / 86400 : 1)) return n; }
  return sorteia(k, J);
}
// valores que vão para as células de entrada de um jogo
function entradas(k, J) {
  var N = NIVEIS[k];
  if (N.tipo === "marca") return [celula(N.grav[J.p], J.nat)];
  if (N.tipo === "total") return ORDEM.map(function (p) { return celula(GRAV6[p], J.nats[p]); });
  return [J.parcial, J.meta];
}

// ---------------------------------------------------------------- gerador de um nível
function nivelMarca(k) {
  var N = NIVEIS[k], ex = [], js = [], usados = {};
  function unico(p, F) { for (var t = 0; t < 200; t++) { var x = marca(p, F); if (!usados[p + "|" + x]) { usados[p + "|" + x] = 1; return x; } } return marca(p, F); }
  N.provas.forEach(function (p, i) { var F = N.flag ? (i !== 1 ? 1 : 0) : 0; ex.push({ id: "EX" + (i + 1), p: p, F: F, nat: unico(p, F) }); });
  var por = N.nj / N.provas.length;
  N.provas.forEach(function (p) { for (var i = 0; i < por; i++) { var F = N.flag ? (i % 2) : 0; js.push({ p: p, F: F, nat: unico(p, F) }); } });
  emb(js); js.forEach(function (J, i) { J.id = i + 1; });
  var nomes = emb(ATLETAS.slice());
  ex.concat(js).forEach(function (J, i) { J.atleta = nomes[i % nomes.length]; });
  return { ex: ex, js: js };
}
function atletaTotal() { var o = {}; ORDEM.forEach(function (p) { o[p] = marca(p); }); return { nats: o }; }
function nivelTotal() {
  for (var t = 0; t < 2000; t++) {
    var todos = []; for (var i = 0; i < 11; i++) todos.push(atletaTotal());
    var js = todos.slice(1), tot = js.map(function (J) { return esperado(6, J); }), d1 = js.map(function (J) { return DIA1.reduce(function (s, p) { return s + pontos(p, J.nats[p]); }, 0); });
    var ord = tot.map(function (x, i) { return i; }).sort(function (a, b) { return tot[b] - tot[a]; });
    var o1 = d1.map(function (x, i) { return i; }).sort(function (a, b) { return d1[b] - d1[a]; });
    var ok = true; for (i = 1; i < ord.length; i++) if (tot[ord[i - 1]] - tot[ord[i]] < 1) ok = false;
    if (!ok || o1[0] === ord[0] || d1[o1[0]] - d1[o1[1]] < 3) continue;
    var nomes = emb(ATLETAS.slice());
    todos.forEach(function (J, j) { J.atleta = nomes[j]; });
    todos[0].id = "EX1"; js.forEach(function (J, j) { J.id = j + 1; });
    return { ex: [todos[0]], js: js, dia1: { venc: o1[0] + 1, vant: d1[o1[0]] - d1[o1[1]] } };
  }
  throw new Error("nível 6 impossível");
}
function nivelInverso() {
  var nomes = emb(ATLETAS.slice()), ex = [], js = [];
  for (var i = 0; i < 11; i++) { var J = sorteia(7, {}); J.atleta = nomes[i]; if (i === 0) { J.id = "EX1"; ex.push(J); } else { J.id = i; js.push(J); } }
  return { ex: ex, js: js };
}
function gerarMundo(U) {
  rnd = gerador(semente("PLACAR|" + U));
  var M = [null];
  for (var k = 1; k <= 5; k++) M.push(nivelMarca(k));
  M.push(nivelTotal());
  M.push(nivelInverso());
  rnd = Math.random; // o teste de carga usa marcas que ninguém conhece
  return M;
}

// ---------------------------------------------------------------- layout de cada aba
var LC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function colL(i) { return i < 26 ? LC[i] : LC[Math.floor(i / 26) - 1] + LC[i % 26]; }
function cols(k) {
  var N = NIVEIS[k];
  if (N.tipo === "marca") return N.flag ? { ins: ["E"], flag: "F", resp: "G", conf: "H", ult: "H" } : { ins: ["E"], resp: "F", conf: "G", ult: "G" };
  if (N.tipo === "total") return { ins: "DEFGHIJKLM".split(""), area: "OPQRSTUVWX".split(""), resp: "Y", conf: "Z", ult: "Z" };
  return { ins: ["D", "E"], resp: "F", conf: "G", ult: "G" };
}
function lay(k, M) {
  var n = NIVEIS[k].provas.length, ex = 8 + n, su = ex + 6, H = su + 1, d0 = H + 1;
  var nEx = M[k].ex.length;
  return { tab: 5, ex: ex, su: su, H: H, d0: d0, j0: d0 + nEx, d1: d0 + nEx + NIVEIS[k].nj - 1 };
}
function aba(k) { return "PLACAR " + k; }
// assinatura de um jogo: fórmulas da linha (sem a coluna que o PALCO escreve) + o valor da resposta
function assina(k, linhaF, v) { var ci = LC.indexOf(cols(k).conf) - 1; return linhaF.filter(function (x, i) { return i !== ci; }).join("¦") + "¦" + v; }

// ---------------------------------------------------------------- exemplo resolvido (em palavras, sem a fórmula pronta)
function exemploTexto(k, M) {
  var N = NIVEIS[k], E = M[k].ex[0];
  if (N.tipo === "marca") {
    var P = PROVAS[E.p], g = N.grav[E.p], mostra = txMarca(g, E.nat, E.F), pts = pontos(E.p, E.nat, E.F);
    var L = ["EXEMPLO · " + E.atleta + " · " + P.ic + " " + P.nome + " · a súmula mostra " + mostra + (E.F ? " no ⏱️ cronômetro manual" : "")];
    if (P.tipo === "corrida") {
      var T = E.nat + (E.F ? P.ajuste : 0);
      L.push("Corrida: quanto menor o tempo, mais pontos." + (g === "hora" ? " " + mostra + " = " + Math.floor(E.nat / 60) + " min e " + vg(E.nat % 60, 2) + " s = " + vg(E.nat, 2) + " segundos." : "") +
        (E.F ? " Tempo manual: " + vg(E.nat, 1) + " + " + vg(P.ajuste, 2) + " = " + vg(T, 2) + " s." : ""));
      L.push("1) " + vg(P.B, P.B % 1 ? 1 : 0) + " − " + vg(T, 2) + " = " + vg(P.B - T, 2) + "   2) " + vg(P.B - T, 2) + " elevado a " + String(P.C).replace(".", ",") + " = " + txPts(Math.pow(P.B - T, P.C)) +
        "   3) " + String(P.A).replace(".", ",") + " × " + txPts(Math.pow(P.B - T, P.C)) + " = " + txPts(pts) + " pontos");
    } else {
      var un = P.un === "centímetros" ? vg(E.nat, 0) + " cm" : vg(E.nat, 2) + " m";
      L.push("Campo: quanto maior a marca, mais pontos. A tabela desta prova usa " + P.un + ": " + mostra + " = " + un + ".");
      var dif = r2(E.nat - P.B);
      L.push("1) " + un.replace(/ (cm|m)$/, "") + " − " + String(P.B).replace(".", ",") + " = " + nb(dif) + "   2) " + nb(dif) + " elevado a " + String(P.C).replace(".", ",") + " = " +
        txPts(Math.pow(E.nat - P.B, P.C)) + "   3) " + String(P.A).replace(".", ",") + " × " + txPts(Math.pow(E.nat - P.B, P.C)) + " = " + txPts(pts) + " pontos");
    }
    L.push(M[k].ex.length > 1 ? "As outras linhas-exemplo (lilás) mostram só os pontos oficiais. Sua fórmula fica VERDE nelas quando está certa." : "A linha-exemplo (lilás) da súmula fica VERDE quando a sua fórmula está certa.");
    return L;
  }
  if (N.tipo === "total") {
    var parts = ORDEM.map(function (p) { return PROVAS[p].curto + " " + txPts(pontos(p, E.nats[p])); });
    return ["EXEMPLO · " + E.atleta + " · os pontos oficiais de cada prova:", parts.slice(0, 5).join(" · "), parts.slice(5).join(" · "),
      "TOTAL = " + txPts(esperado(6, E)) + " pontos. Calcule as 10 provas na ÁREA DE CÁLCULO e o TOTAL na coluna dourada."];
  }
  var falta = E.meta - E.parcial, T = 480 - Math.pow(falta / 0.03768, 1 / 1.85);
  return ["EXEMPLO · " + E.atleta + " tem " + txPts(E.parcial) + " pontos nas 9 provas e a meta é " + txPts(E.meta) + ".",
    "Faltam " + txPts(falta) + " pontos, e eles precisam vir do 1500 m. Que tempo dá exatamente esses pontos?",
    "Resposta: " + txTempo(T) + "  (confira: 0,03768 × (480 − " + vg(T, 2) + ")^1,85 = " + txPts(0.03768 * Math.pow(480 - T, 1.85)) + ").",
    "Aqui a pergunta é ao contrário: a fórmula da tabela dá pontos a partir do tempo; você precisa do tempo a partir dos pontos."];
}

if (PALCO.teste) PALCO.teste.placar = { gerarMundo: gerarMundo, NIVEIS: NIVEIS, PROVAS: PROVAS, ORDEM: ORDEM, DIA1: DIA1, GRAV6: GRAV6, pontos: pontos, celula: celula, marca: marca,
  esperado: esperado, confere: confere, novaMarca: novaMarca, entradas: entradas, cols: cols, lay: lay, txMarca: txMarca, txTempo: txTempo, exemploTexto: exemploTexto, TOTAL: TOTAL,
  setRnd: function (f) { rnd = f; } };

// ================================================================ INTERFACE
var CSS = ".led{background:#050A07;border:2px solid #1B3B24;border-radius:10px;padding:10px 12px;font-family:Consolas,'Courier New',monospace;color:#FFC233;text-shadow:0 0 6px rgba(255,194,51,.55)}" +
  ".led b{color:#7CFF6B;text-shadow:0 0 6px rgba(124,255,107,.6)}.led .gr{font-size:26px;font-weight:800;letter-spacing:1px}.led small{color:#8FB89A;text-shadow:none;font-size:11px}" +
  ".podio{display:flex;gap:6px;align-items:flex-end;margin-top:10px}.podio div{flex:1;text-align:center;border-radius:8px 8px 0 0;padding:6px 4px;font-size:11px;background:#0B2A4A}" +
  ".podio .p1{min-height:86px;border-top:4px solid #E8C766}.podio .p2{min-height:68px;border-top:4px solid #C9D3E0}.podio .p3{min-height:56px;border-top:4px solid #C08457}.podio b{display:block;font-size:13px;color:#E8C766}" +
  ".bola{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800}";
function injetaCSS() { if (!document.getElementById("placar5css")) { var s = document.createElement("style"); s.id = "placar5css"; s.textContent = CSS; document.head.appendChild(s); } }

return function placar(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_placar5_" + U;
  var st = { inicio: 0, res: {}, err: {}, arq: {}, ult: {}, ultMsg: {}, dicas: {}, bonus: null, bErr: 0, bUlt: "" };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  var MUNDO = gerarMundo(U);
  function nDicas() { return Object.keys(st.dicas).length; }
  function pts() { return Object.keys(st.res).reduce(function (s, x) { return s + st.res[x]; }, 0) + (st.bonus || 0) - PISTA * nDicas(); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function fechado(k, j) { return st.res[k + "-" + j] != null; }
  function feitos(k) { var n = 0; for (var j = 1; j <= NIVEIS[k].nj; j++) if (fechado(k, j)) n++; return n; }
  function aberto(k) { return k === 1 || feitos(k - 1) > 0 || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0; // carimbo da tela atual: um redesenho atrasado só acontece se o aluno ainda estiver nela
  function depois(fn, ms) { var t = tela; setTimeout(function () { if (t === tela) fn(); }, ms); }

  // ============================================================ MAPA DOS NÍVEIS
  function mapa() {
    PALCO.paraTudo(); tela++;
    var p = pts(), m = medalha(p);
    var h = PALCO.topo("O PLACAR <span>APAGOU</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🏟️ ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Taça Aurora de Provas Combinadas · Estádio Aurora</div><div class="tarefa" style="font-size:15px">Um raio queimou o computador do placar uma hora antes da cerimônia de medalhas. ' +
        "A árbitra-chefe <b>Zélia Baliza</b> só tem as súmulas de papel e a Tabela Oficial do decatlo. Remonte o placar com FÓRMULAS: é você quem decide o pódio.</div>" +
        '<ol class="passos"><li>Em cada nível, escreva na coluna dourada uma fórmula e desça para todos os jogos. As linhas-exemplo (lilás) ficam verdes quando a fórmula está certa.</li>' +
        "<li>Ao ENTREGAR, o placar faz o TESTE DE CARGA: troca as marcas 3 vezes e confere se a sua fórmula acompanha. Número digitado não passa.</li>" +
        "<li>Jogo reprovado custa 1 ponto daquele jogo; a pista custa 2. Ninguém diz qual fórmula usar: a Tabela Oficial e a regra bastam.</li>" +
        "<li>Medalhas: 🥉 55 · 🥈 110 · 🥇 165 pontos. Você tem 60 minutos. Cada aluno recebe atletas e marcas diferentes.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var N = NIVEIS[k], f = feitos(k), ab = aberto(k);
      h += '<div class="etapa ' + (f === N.nj ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + N.cor + '"><div class="ic">' + (f === N.nj ? "✅" : ab ? N.provas.map(function (x) { return PROVAS[x].ic; }).slice(0, 1).join("") : "🔒") + "</div>" +
        '<div class="tx"><b>NÍVEL ' + k + " · " + N.nome + "</b><small>" + N.nj + " jogos · " + N.pts + " pts cada" + (st.dicas[k] ? " · pista usada" : "") + '</small></div><div class="estado">' + f + "/" + N.nj + "</div></div>";
    }
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : "atual") + '" data-k="8" style="border-left:6px solid ' + BONUS.cor + '"><div class="ic">' + (st.bonus != null ? "✅" : "🏆") + '</div><div class="tx"><b>BÔNUS · ' + BONUS.nome +
      "</b><small>vale " + BONUS.pts + ' pts · usa os atletas do nível 6</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "★") + "</div></div>";
    h += '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) bonus(); else nivel(k); }; });
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ MONTA A ABA DO NÍVEL
  function borda(rg, cor, peso, quais) { (quais || ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"]).forEach(function (x) { var b = rg.format.borders.getItem(x); b.style = "Continuous"; b.color = cor; if (peso) b.weight = peso; }); }
  function cf(ws, end, formula, fill, font) {
    var f = ws.getRange(end).conditionalFormats.add(Excel.ConditionalFormatType.custom);
    f.custom.rule.formula = formula; if (fill) f.custom.format.fill.color = fill; if (font) { f.custom.format.font.color = font; f.custom.format.font.bold = true; }
    return f;
  }
  function linhaDados(k, J) {
    var N = NIVEIS[k], C = cols(k);
    if (N.tipo === "marca") { var P = PROVAS[J.p], l = [J.id, J.atleta, P.ic + " " + P.nome, celula(N.grav[J.p], J.nat)]; if (N.flag) l.push(J.F); return l; }
    return [J.id, J.atleta].concat(entradas(k, J));
  }
  function formatosLinha(k, J) {
    var N = NIVEIS[k];
    if (N.tipo === "marca") { var l = ["General", "General", "General", nfDe(N.grav[J.p], J.F)]; if (N.flag) l.push(NF.flag); return l; }
    if (N.tipo === "total") return ["General", "General"].concat(ORDEM.map(function (p) { return nfDe(GRAV6[p]); }));
    return ["General", "General", NF.pts, NF.pts];
  }
  function cabecalho(k) {
    var N = NIVEIS[k];
    if (N.tipo === "marca") return ["Nº", "ATLETA", "PROVA", "MARCA"].concat(N.flag ? ["CRONÔMETRO"] : []).concat(["PONTOS ✍️", "OFICIAL / SITUAÇÃO"]);
    if (N.tipo === "total") return ["Nº", "ATLETA"].concat(ORDEM.map(function (p) { return PROVAS[p].ic + " " + PROVAS[p].curto; })).concat([""]).concat(ORDEM.map(function (p) { return "PTS " + PROVAS[p].curto; })).concat(["TOTAL ✍️", "OFICIAL / SITUAÇÃO"]);
    return ["Nº", "ATLETA", "9 PROVAS (pts)", "META (pts)", "TEMPO NO 1500 m ✍️", "OFICIAL / SITUAÇÃO"];
  }
  async function monta(k) {
    var nome = aba(k), N = NIVEIS[k], W = MUNDO[k], C = cols(k), L = lay(k, MUNDO), ult = C.ult, ci = LC.indexOf(ult);
    await PALCO.aba(nome);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(nome);
      ws.showGridlines = false;
      var larg = N.tipo === "marca" ? (N.flag ? [10, 40, 200, 200, 90, 120, 120, 270] : [10, 40, 200, 200, 100, 120, 270])
        : N.tipo === "total" ? [10, 34, 170].concat(Array(10).fill(72)).concat([10]).concat(Array(10).fill(70)).concat([96, 230]) : [10, 34, 200, 120, 110, 150, 270];
      larg.forEach(function (w, i) { ws.getRange(LC[i] + ":" + LC[i]).format.columnWidth = w; });
      var tudo = ws.getRange("A:" + ult); tudo.format.font.name = "Segoe UI"; tudo.format.font.size = 10; tudo.format.verticalAlignment = "Center";
      // ---- título (placar do estádio)
      ws.getRange("B1:" + ult + "3").format.fill.color = "#07140C";
      ws.getRange("B1").values = [["🏟️ O PLACAR APAGOU · NÍVEL " + k + " · " + N.nome]]; ws.getRange("B1").format.font.size = 17; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#FFC233";
      ws.getRange("1:1").format.rowHeight = 30; ws.getRange("2:2").format.rowHeight = 20;
      ws.getRange("B2").values = [[N.txt]]; ws.getRange("B2").format.font.color = "#E7F5E9";
      ws.getRange("B3").values = [["🧮 Ferramentas: = + − * / ^ ( ) · F2 · alça / Ctrl+D / Ctrl+Enter · Alt+= · Ctrl+' · Classificar · Ctrl+Shift+~ (Geral) · Ctrl+1"]];
      ws.getRange("B3").format.font.color = "#8FD19E"; ws.getRange("B3").format.font.italic = true; ws.getRange("B3").format.font.size = 9;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      // ---- Tabela Oficial
      var t0 = L.tab, tb = ws.getRange("B" + t0 + ":H" + t0);
      tb.values = [["📋 TABELA OFICIAL DE PONTUAÇÃO (World Athletics · decatlo)", "", "", "", "", "", ""]]; tb.format.fill.color = "#0B1F33"; tb.format.font.color = "#FFC233"; tb.format.font.bold = true;
      var th = ws.getRange("B" + (t0 + 1) + ":H" + (t0 + 1));
      th.values = [["PROVA", "A", "B", "C", "UNIDADE DA TABELA", "FÓRMULA", N.flag ? "SE ⏱️ MANUAL" : ""]]; th.format.fill.color = "#DCE8F5"; th.format.font.bold = true; th.format.horizontalAlignment = "Center";
      var tr = ws.getRange("B" + (t0 + 2) + ":H" + (t0 + 1 + N.provas.length));
      tr.values = N.provas.map(function (p) { var P = PROVAS[p]; return [P.ic + " " + P.nome, P.A, P.B, P.C, P.un, P.tipo === "corrida" ? "A × (B − T)^C" : "A × (M − B)^C", N.flag ? "+ " + vg(P.ajuste, 2) + " s" : ""]; });
      tr.numberFormat = N.provas.map(function () { return ["General", "General", "General", "General", "General", "General", "General"]; });
      borda(ws.getRange("B" + (t0 + 1) + ":H" + (t0 + 1 + N.provas.length)), "#A9BCD0");
      ws.getRange("C" + (t0 + 2) + ":H" + (t0 + 1 + N.provas.length)).format.horizontalAlignment = "Center";
      // ---- exemplo resolvido (em palavras)
      var eb = ws.getRange("B" + L.ex + ":" + ult + L.ex); eb.values = [["🔎 EXEMPLO RESOLVIDO"].concat(Array(ci - 1).fill(""))]; eb.format.fill.color = "#4A2A5E"; eb.format.font.color = "#FFFFFF"; eb.format.font.bold = true;
      var et = exemploTexto(k, MUNDO), er = ws.getRange("B" + (L.ex + 1) + ":B" + (L.ex + 4));
      er.values = [0, 1, 2, 3].map(function (i) { return [et[i] || ""]; });
      er.format.font.italic = true; er.format.font.color = "#4A2A5E"; ws.getRange("B" + (L.ex + 1)).format.font.bold = true;
      ws.getRange("B" + (L.ex + 1) + ":" + ult + (L.ex + 4)).format.fill.color = "#F6F0FA";
      // ---- súmula
      var sb = ws.getRange("B" + L.su + ":" + ult + L.su); sb.values = [["📝 SÚMULA · NÍVEL " + k].concat(Array(ci - 1).fill(""))]; sb.format.fill.color = N.cor; sb.format.font.color = "#FFFFFF"; sb.format.font.bold = true; sb.format.font.size = 12;
      ws.getRange(L.su + ":" + L.su).format.rowHeight = 22;
      var hd = ws.getRange("B" + L.H + ":" + ult + L.H); hd.values = [cabecalho(k)];
      hd.format.fill.color = "#07140C"; hd.format.font.color = "#FFC233"; hd.format.font.bold = true; hd.format.horizontalAlignment = "Center"; hd.format.wrapText = true;
      ws.getRange(L.H + ":" + L.H).format.rowHeight = N.tipo === "total" ? 32 : 22;
      var todos = W.ex.concat(W.js), entCol = LC[LC.indexOf("B") + linhaDados(k, todos[0]).length - 1];
      var dr = ws.getRange("B" + L.d0 + ":" + entCol + L.d1);
      dr.numberFormat = todos.map(function (J) { return formatosLinha(k, J); });
      dr.values = todos.map(function (J) { return linhaDados(k, J); });
      ws.getRange("B" + L.d0 + ":" + ult + L.d1).format.rowHeight = 20;
      ws.getRange("B" + L.d0 + ":B" + L.d1).format.horizontalAlignment = "Center"; ws.getRange("B" + L.d0 + ":B" + L.d1).format.font.bold = true;
      ws.getRange(C.ins[0] + L.d0 + ":" + entCol + L.d1).format.horizontalAlignment = "Center";
      ws.getRange(C.ins[0] + L.d0 + ":" + entCol + L.d1).format.font.size = 11;
      // exemplos em lilás, jogos em zebra
      ws.getRange("B" + L.d0 + ":" + ult + (L.j0 - 1)).format.fill.color = "#EFE6F6";
      for (var i = L.j0; i <= L.d1; i++) ws.getRange("B" + i + ":" + ult + i).format.fill.color = (i - L.j0) % 2 ? "#FFFFFF" : "#F1F7F2";
      borda(ws.getRange("B" + L.H + ":" + ult + L.d1), "#C9D6CC");
      borda(ws.getRange("B" + (L.j0 - 1) + ":" + ult + (L.j0 - 1)), "#4A2A5E", "Medium", ["EdgeBottom"]);
      // coluna de resposta (dourada) e área de cálculo
      var rc = ws.getRange(C.resp + L.d0 + ":" + C.resp + L.d1);
      rc.format.fill.color = "#FFF3C4"; rc.format.font.bold = true; rc.format.font.size = 11; rc.format.horizontalAlignment = "Center";
      rc.numberFormat = todos.map(function () { return [N.tipo === "inverso" ? NF.hora : NF.pts]; });
      borda(rc, "#D9A441", "Medium", ["EdgeLeft", "EdgeRight"]);
      if (C.area) {
        var ar = ws.getRange(C.area[0] + L.d0 + ":" + C.area[9] + L.d1); ar.format.fill.color = "#FFFBEA"; ar.numberFormat = todos.map(function () { return Array(10).fill(NF.pts); });
        var at = ws.getRange(C.area[0] + (L.H - 1)); at.values = [["ÁREA DE CÁLCULO · pontos de cada prova (suas fórmulas)"]]; at.format.font.bold = true; at.format.font.color = "#B5651D";
      }
      // oficial dos exemplos
      var of = ws.getRange(C.conf + L.d0 + ":" + C.conf + (L.j0 - 1));
      of.values = W.ex.map(function (J) { return [esperado(k, J)]; }); of.numberFormat = W.ex.map(function () { return [N.tipo === "inverso" ? NF.hora : NF.pts]; });
      of.format.font.bold = true; of.format.font.color = "#4A2A5E"; of.format.horizontalAlignment = "Center";
      ws.getRange(C.conf + L.j0 + ":" + C.conf + L.d1).format.font.size = 9;
      // planilha viva: exemplo verde/vermelho, erros em vermelho, barras nos pontos
      var a1 = C.resp + L.d0, o1 = C.conf + L.d0, tol = N.tipo === "inverso" ? "ABS(" + a1 + "-" + o1 + ")*86400<0.01" : "ABS(" + a1 + "-" + o1 + ")<0.01";
      cf(ws, C.resp + L.d0 + ":" + C.resp + L.d1, "=AND(ISNUMBER(" + a1 + "),ISNUMBER(" + o1 + ")," + tol + ")", "#9BE3B0", "#0F5132");
      cf(ws, C.resp + L.d0 + ":" + C.resp + L.d1, "=AND(ISNUMBER(" + a1 + "),ISNUMBER(" + o1 + "),NOT(" + tol + "))", "#F6B7C0", "#9C0006");
      cf(ws, C.resp + L.d0 + ":" + C.resp + L.d1, "=ISERROR(" + a1 + ")", "#F6B7C0", "#9C0006");
      if (C.area) cf(ws, C.area[0] + L.d0 + ":" + C.area[9] + L.d1, "=ISERROR(" + C.area[0] + L.d0 + ")", "#F6B7C0", "#9C0006");
      if (N.tipo !== "inverso") { var db = ws.getRange(C.resp + L.j0 + ":" + C.resp + L.d1).conditionalFormats.add(Excel.ConditionalFormatType.dataBar); db.dataBar.positiveFormat.fillColor = "#7CC68A"; db.dataBar.positiveFormat.gradientFill = true; }
      ws.getRange(C.resp + L.d0).select();
      await ctx.sync();
    });
    await pintaSituacao(k);
  }

  // escreve a situação de cada jogo e pinta o jogo aprovado de verde
  function situacao(k, j) {
    var key = k + "-" + j;
    if (st.arq[key]) return ["🗄️ arquivado: errou demais (0 pt)", "#D9D9D9"];
    if (st.res[key] != null) return ["✅ +" + st.res[key] + " · aprovado no teste de carga", "#C9EFD6"];
    if (st.err[key]) return ["✖ " + st.ultMsg[key] + " · −" + st.err[key], "#F6D5DA"];
    return ["", null];
  }
  async function pintaSituacao(k) {
    var C = cols(k), L = lay(k, MUNDO);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(aba(k)), ids = ws.getRange("B" + L.d0 + ":B" + L.d1).load("values");
      await ctx.sync();
      ids.values.forEach(function (l, i) {
        var j = +l[0]; if (!(j >= 1 && j <= NIVEIS[k].nj)) return;
        var s = situacao(k, j), r = L.d0 + i;
        ws.getRange(C.conf + r).values = [[s[0]]];
        ws.getRange(C.conf + r).format.font.color = st.res[k + "-" + j] != null && !st.arq[k + "-" + j] ? "#0F5132" : "#9C0006";
        if (s[1]) ws.getRange("B" + r + ":" + C.conf + r).format.fill.color = s[1];
      });
      await ctx.sync();
    }).catch(function () {});
  }

  // ============================================================ TELA DO NÍVEL (placar do estádio ao vivo)
  async function nivel(k) {
    PALCO.paraTudo(); tela++;
    var N = NIVEIS[k], W = MUNDO[k], C = cols(k), L = lay(k, MUNDO), porId = {};
    W.ex.concat(W.js).forEach(function (J) { porId[J.id] = J; });
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("NÍVEL <span>" + k + "</span>") + '<div class="msg">Abrindo a súmula na aba ' + aba(k) + "...</div>";
    try {
      var existe = await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(aba(k)); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; });
      if (!existe) await monta(k);
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var h = PALCO.topo("NÍVEL " + k + " · <span>" + esc(N.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="sub">' + N.pts + " pts por jogo · " + feitos(k) + "/" + N.nj + ' aprovados</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + N.cor + '"><div class="tarefa" style="font-size:14px">' + esc(N.txt) + "</div>" +
      '<div class="dica" id="dz" style="margin-top:8px;display:' + (st.dicas[k] ? "" : "none") + '">💡 ' + esc(N.dica) + "</div></div>" +
      '<div class="caixa"><div class="etiq">📟 Placar do estádio · ao vivo</div><div id="pontos" style="display:flex;gap:5px;flex-wrap:wrap;margin:8px 0"></div>' +
      '<div class="led" id="led">Clique numa linha da súmula para ver o jogo aqui.</div><div id="podio"></div><div class="dica" id="sensor" style="margin-top:8px"></div><div class="estrelas" id="es"></div></div>' +
      '<div class="linha"><button id="btE">⚖️ ENTREGAR · TESTE DE CARGA</button></div><div class="msg" id="msE" style="display:none"></div>' +
      '<div class="linha"><button class="sec" id="btT">📋 TABELA</button><button class="sec" id="btEx">🔎 EXEMPLO</button><button class="sec" id="btS">📝 SÚMULA</button></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ NÍVEIS</button><button class="sec" id="btD"' + (st.dicas[k] ? " disabled" : "") + ">💡 PISTA (−" + PISTA + ' pts)</button><button class="sec" id="btR">↺ REMONTAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    function vai(end) { Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(aba(k)); ws.activate(); ws.getRange(end).select(); await ctx.sync(); }).catch(function () {}); }
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { vai("B" + (L.tab + 2)); };
    document.getElementById("btEx").onclick = function () { vai("B" + (L.ex + 1)); };
    document.getElementById("btS").onclick = function () { vai(C.resp + L.d0); };
    document.getElementById("btD").onclick = function () { st.dicas[k] = 1; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btR").onclick = async function () { this.disabled = true; this.textContent = "remontando..."; await monta(k); nivel(k); };
    var vivo = { linhas: [], ativo: null, exOk: {}, exTem: {} }, avisado = false;
    document.getElementById("btE").onclick = function () {
      var ruins = W.ex.filter(function (J) { return !vivo.exOk[J.id]; });
      if (ruins.length && !avisado) {
        avisado = true; this.textContent = "⚖️ ENTREGAR MESMO ASSIM";
        var m = document.getElementById("msE"); m.style.display = ""; m.className = "msg";
        m.textContent = "⚠ " + ruins.length + " linha(s)-exemplo ainda não está(ão) verde(s). Os exemplos são a sua conferência de graça: confira antes de entregar, porque cada jogo reprovado custa 1 ponto.";
        return;
      }
      entregar(k, this);
    };
    function bolas() {
      var p = document.getElementById("pontos"); if (!p) return;
      var cel = {}; vivo.linhas.forEach(function (l) { cel[l.id] = l; });
      var hh = "";
      for (var j = 1; j <= N.nj; j++) {
        var key = k + "-" + j, l = cel[j] || {}, sig = l.sig;
        var cor = st.arq[key] ? "#555" : st.res[key] != null ? "#2E9E5B" : st.err[key] && sig === st.ult[key] ? "#BC1F36" : l.formula ? "#D9A441" : "#2E4A6B";
        hh += '<span class="bola" title="Jogo ' + j + '" style="background:' + cor + ";" + (vivo.ativo && vivo.ativo.id === j ? "outline:2px solid #fff;" : "") + '">' + j + "</span>";
      }
      p.innerHTML = hh;
    }
    function ledHTML(l) {
      if (!l) return "Clique numa linha da súmula para ver o jogo aqui.";
      var J = porId[l.id]; if (!J) return "…";
      var resp = l.respTxt || "—", topo = (typeof l.id === "string" ? "EXEMPLO" : "JOGO " + l.id) + " · " + esc(J.atleta);
      if (N.tipo === "marca") { var P = PROVAS[J.p]; return "<small>" + topo + "</small><div>" + P.ic + " " + esc(P.nome) + " · <b>" + esc(l.ins[0]) + "</b>" + (N.flag ? " · " + esc(l.flag || "") : "") + '</div><div class="gr">' + esc(resp) + " <small>pts</small></div>"; }
      if (N.tipo === "total") return "<small>" + topo + '</small><div class="gr">' + esc(resp) + " <small>pts no total</small></div><small>" + l.area.map(function (x, i) { return PROVAS[ORDEM[i]].ic + " " + esc(x || "·"); }).join(" &nbsp;") + "</small>";
      return "<small>" + topo + "</small><div>9 provas <b>" + esc(l.ins[0]) + "</b> · meta <b>" + esc(l.ins[1]) + '</b></div><div class="gr">🏁 ' + esc(resp) + "</div>";
    }
    function podioHTML() {
      var js = vivo.linhas.filter(function (l) { return typeof l.id === "number" && typeof l.resp === "number" && isFinite(l.resp); });
      if (!js.length) return '<div class="dica" style="margin-top:8px">O pódio aparece quando as fórmulas começarem a calcular.</div>';
      if (N.tipo === "inverso") {
        js.sort(function (a, b) { return a.resp - b.resp; });
        return '<div class="dica" style="margin-top:8px">⏱️ Quem precisa correr mais rápido: ' + js.slice(0, 3).map(function (l) { return esc(porId[l.id].atleta.split(" · ")[0]) + " <b>" + esc(l.respTxt) + "</b>"; }).join(" · ") + "</div>";
      }
      js.sort(function (a, b) { return b.resp - a.resp; });
      var t3 = js.slice(0, 3), ord = [t3[1], t3[0], t3[2]], cls = ["p2", "p1", "p3"], med = ["🥈", "🥇", "🥉"];
      var hp = '<div class="podio">' + ord.map(function (l, i) {
        if (!l) return '<div class="' + cls[i] + '"></div>';
        var J = porId[l.id]; return '<div class="' + cls[i] + '">' + med[i] + "<b>" + esc(l.respTxt) + "</b>" + esc(J.atleta.split(" · ")[0]) + (N.tipo === "marca" ? "<br>" + PROVAS[J.p].ic + " " + esc(l.ins[0]) : "") + "</div>";
      }).join("") + "</div>";
      if (N.tipo === "total") hp += '<div class="dica" style="margin-top:6px">' + js.map(function (l, i) { return (i + 1) + "º " + esc(porId[l.id].atleta.split(" · ")[0]) + " " + esc(l.respTxt); }).join(" · ") + "</div>";
      return hp;
    }
    function sensor() {
      var avisos = [], erros = 0;
      vivo.linhas.forEach(function (l) { if (/^#/.test(String(l.respTxt))) erros++; (l.area || []).forEach(function (x) { if (/^#/.test(String(x))) erros++; }); });
      var js = vivo.linhas.filter(function (l) { return typeof l.resp === "number" && isFinite(l.resp); });
      if (N.tipo === "marca") {
        N.provas.forEach(function (p) {
          var P = PROVAS[p], g = js.filter(function (l) { return porId[l.id].p === p; });
          var ef = function (l) { var J = porId[l.id]; return P.tipo === "corrida" ? -(J.nat + (J.F ? P.ajuste : 0)) : J.nat; };
          g.sort(function (a, b) { return ef(b) - ef(a); });
          for (var i = 1; i < g.length; i++) if (g[i].resp > g[i - 1].resp + 1e-9) {
            avisos.push("⚠ " + P.ic + " " + (N.flag ? (porId[g[i].id].F ? "⏱️" : "📡") : "") + g[i].ins[0] + " fez MAIS pontos que " + (N.flag ? (porId[g[i - 1].id].F ? "⏱️" : "📡") : "") + g[i - 1].ins[0] + ". Uma marca pior pode valer mais?"); break; }
        });
      } else if (N.tipo === "inverso") {
        js.sort(function (a, b) { var A = porId[a.id], B = porId[b.id]; return (B.meta - B.parcial) - (A.meta - A.parcial); });
        for (var i = 1; i < js.length; i++) if (js[i].resp < js[i - 1].resp - 1e-12) { avisos.push("⚠ Quem precisa de MENOS pontos está precisando correr mais rápido. Faz sentido?"); break; }
      }
      var s = document.getElementById("sensor"); if (!s) return;
      s.innerHTML = (erros ? "🚨 " + erros + " célula(s) com erro (#NÚM!, #VALOR!, #DIV/0!). Clique nela e leia o erro: o que ele quer dizer?<br>" : "") + avisos.map(esc).join("<br>") ||
        "🔎 Sensor de coerência: nada estranho até agora (ele não diz se está certo, só se faz sentido).";
    }
    function desenha() {
      bolas();
      var led = document.getElementById("led"); if (led) led.innerHTML = ledHTML(vivo.ativo);
      var pd = document.getElementById("podio"); if (pd) pd.innerHTML = podioHTML();
      sensor();
    }
    desenha();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(aba(k));
        var rg = ws.getRange("B" + L.d0 + ":" + C.conf + L.d1).load("values,text"), fm = ws.getRange("B" + L.d0 + ":" + colL(LC.indexOf(C.conf) + 12) + L.d1).load("formulas");
        var cel = ctx.workbook.getActiveCell().load("rowIndex"), at = ctx.workbook.worksheets.getActiveWorksheet().load("name");
        await ctx.sync();
        var ri = LC.indexOf(C.resp) - 1, ii = C.ins.map(function (x) { return LC.indexOf(x) - 1; });
        vivo.linhas = rg.values.map(function (l, i) {
          var id = typeof l[0] === "number" ? l[0] : String(l[0]).trim(), f = String(fm.formulas[i][ri]);
          return { id: id, resp: l[ri], respTxt: String(rg.text[i][ri]).trim(), formula: f.charAt(0) === "=", sig: assina(k, fm.formulas[i], l[ri]),
            ins: ii.map(function (x) { return String(rg.text[i][x]).trim(); }), flag: C.flag ? String(rg.text[i][LC.indexOf(C.flag) - 1]).trim() : "",
            area: C.area ? C.area.map(function (x) { return String(rg.text[i][LC.indexOf(x) - 1]).trim(); }) : null };
        });
        vivo.exOk = {}; vivo.linhas.forEach(function (l) { var J = porId[l.id]; if (J && typeof l.id === "string") vivo.exOk[l.id] = confere(k, l.resp, esperado(k, J)); });
        if (at.name === aba(k)) { var r = cel.rowIndex + 1; if (r >= L.d0 && r <= L.d1) vivo.ativo = vivo.linhas[r - L.d0]; }
        desenha();
      });
    }, 1300);

    // ============================================================ ENTREGAR (teste de carga)
    async function entregar(k, bt) {
      var msE = document.getElementById("msE"); bt.disabled = true; avisado = false; bt.textContent = "⏳ testando...";
      try {
        var res = await Excel.run(async function (ctx) {
          var ws = ctx.workbook.worksheets.getItem(aba(k)), ri = LC.indexOf(C.resp) - 1;
          var rg = ws.getRange("B" + L.d0 + ":" + C.conf + L.d1).load("values,text"), fm = ws.getRange("B" + L.d0 + ":" + colL(LC.indexOf(C.conf) + 12) + L.d1).load("formulas");
          var inR = ws.getRange(C.ins[0] + L.d0 + ":" + C.ins[C.ins.length - 1] + L.d1).load("values");
          await ctx.sync();
          var orig = inR.values.map(function (l) { return l.slice(); }); // cópia: as marcas originais voltam no fim
          var linhas = rg.values.map(function (l, i) { return { r: L.d0 + i, j: +l[0], v: l[ri], txt: String(rg.text[i][ri]), f: String(fm.formulas[i][ri]), sig: assina(k, fm.formulas[i], l[ri]) }; })
            .filter(function (x) { return x.j >= 1 && x.j <= N.nj; });
          var cand = linhas.filter(function (x) { var key = k + "-" + x.j; return st.res[key] == null && !(x.f === "" && x.v === "") && st.ult[key] !== x.sig; });
          if (!cand.length) return { novos: 0 };
          var out = {};
          cand.forEach(function (x) {
            var J = porId[x.j], o = { ok: true, msg: "" };
            if (x.f.charAt(0) !== "=") { o.ok = false; o.msg = "não é fórmula (número digitado)"; }
            else if (/^#/.test(x.txt.trim())) { o.ok = false; o.msg = "a célula mostra " + x.txt.trim(); }
            else if (!confere(k, x.v, esperado(k, J))) { o.ok = false; o.msg = "a fórmula erra já na marca da súmula"; }
            out[x.j] = o;
          });
          // teste de carga: 3 rodadas de marcas novas em TODOS os jogos (os resolvidos também; tudo volta no fim)
          for (var t = 0; t < 3; t++) {
            var novos = {};
            linhas.forEach(function (x) { var J = porId[x.j], n = Object.assign({}, J, novaMarca(k, J)); novos[x.j] = n; ws.getRange(C.ins[0] + x.r + ":" + C.ins[C.ins.length - 1] + x.r).values = [entradas(k, n)]; });
            try { ctx.workbook.application.calculate(Excel.CalculationType.recalculate); } catch (e) {}
            var lido = ws.getRange(C.resp + L.d0 + ":" + C.resp + L.d1).load("values");
            await ctx.sync();
            linhas.forEach(function (x) { var o = out[x.j]; if (!o || !o.ok) return; if (!confere(k, lido.values[x.r - L.d0][0], esperado(k, novos[x.j]))) { o.ok = false; o.msg = "acertou a marca da súmula, mas não acompanhou a marca nova (tem número digitado no caminho?)"; } });
          }
          orig.forEach(function (v, i) { ws.getRange(C.ins[0] + (L.d0 + i) + ":" + C.ins[C.ins.length - 1] + (L.d0 + i)).values = [v]; });
          try { ctx.workbook.application.calculate(Excel.CalculationType.recalculate); } catch (e) {}
          await ctx.sync();
          return { novos: cand.length, out: out, sig: cand.reduce(function (o, x) { o[x.j] = x.sig; return o; }, {}) };
        });
        var certos = 0, ganhos = 0, errados = 0;
        if (res.novos) Object.keys(res.out).forEach(function (j) {
          var key = k + "-" + j, o = res.out[j]; st.ult[key] = res.sig[j];
          if (o.ok) { var p = Math.max(0, N.pts - (st.err[key] || 0)); if (resta() <= 0) p = Math.ceil(p / 2); st.res[key] = p; certos++; ganhos += p; }
          else { st.err[key] = (st.err[key] || 0) + 1; errados++; st.ultMsg[key] = o.msg; if (st.err[key] >= N.pts) { st.res[key] = 0; st.arq[key] = 1; } }
        });
        salva();
        await pintaSituacao(k);
        msE.style.display = "";
        if (!res.novos) { msE.className = "msg"; msE.textContent = "Nada novo para testar. Escreva (ou mude) as fórmulas da coluna dourada: só os jogos que mudaram entram no teste de carga."; }
        else {
          msE.className = "msg " + (errados ? "erro" : "ok");
          msE.textContent = (certos ? "✅ " + certos + " jogo(s) aprovados no teste de carga (+" + ganhos + " pts). " : "") + (errados ? "✖ " + errados + " jogo(s) reprovados: veja a coluna SITUAÇÃO. Cada reprovação custou 1 ponto daquele jogo." : "");
          PALCO.som(errados && !certos ? "erro" : "fim");
          if (certos) PALCO.celebra(document.getElementById("es"), "🏟️ +" + ganhos, 1300);
          var sb = document.getElementById("sub"); if (sb) sb.textContent = N.pts + " pts por jogo · " + feitos(k) + "/" + N.nj + " aprovados";
        }
        if (feitos(k) === N.nj) depois(function () { nivel(k); }, 1500);
      } catch (e) { msE.style.display = ""; msE.className = "msg erro"; msE.textContent = "Erro no teste de carga: " + e.message; }
      bt.disabled = false; bt.textContent = "⚖️ ENTREGAR · TESTE DE CARGA";
    }
  }

  // ============================================================ BÔNUS: O PÓDIO DO 1º DIA
  async function bonus() {
    PALCO.paraTudo(); tela++;
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("BÔNUS · <span>PÓDIO DO 1º DIA</span>") + '<div class="msg">Abrindo a súmula do nível 6...</div>';
    try {
      var existe = await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(aba(6)); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; });
      if (!existe) await monta(6);
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var D = MUNDO[6].dia1, feito = st.bonus != null;
    var h = PALCO.topo("BÔNUS · <span>PÓDIO DO 1º DIA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">vale ' + BONUS.pts + " pts · erro −" + BONUS.erro + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + BONUS.cor + ';position:relative"><div class="tarefa" style="font-size:14px">' + esc(BONUS.txt) + "</div>" +
      '<div class="dica" style="margin-top:6px">Os dados estão na aba PLACAR 6. Responda o Nº do vencedor do 1º dia e a vantagem dele em pontos (inteiros, sem casas).</div>' +
      (feito ? '<div class="msg ok">✅ Resolvido: o nº ' + D.venc + " venceria o 1º dia por " + Math.floor(D.vant) + " pontos (+" + st.bonus + " pts).</div>"
        : '<div class="linha"><input id="inN" inputmode="numeric" maxlength="2" placeholder="Nº" style="flex:0 0 80px"><input id="inV" inputmode="numeric" maxlength="4" placeholder="vantagem (pontos)" style="flex:1"><button id="btB" style="flex:0 0 110px">CONFERIR</button></div><div class="msg" id="msB" style="display:none"></div>') +
      '<div class="estrelas" id="esB"></div></div><div class="linha"><button class="sec" id="btM">◄ NÍVEIS</button><button class="sec" id="btN6">📝 ABRIR PLACAR 6</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btN6").onclick = function () { nivel(6); };
    var bt = document.getElementById("btB");
    if (bt) bt.onclick = function () {
      var ms = document.getElementById("msB"), n = parseInt(document.getElementById("inN").value, 10), v = parseFloat(String(document.getElementById("inV").value).replace(".", "").replace(",", "."));
      ms.style.display = "";
      var sig = n + "|" + v;
      if (isNaN(n) || isNaN(v) || sig === st.bUlt) { ms.className = "msg"; ms.textContent = "Preencha o Nº e a vantagem (uma resposta nova)."; return; }
      st.bUlt = sig;
      if (n === D.venc && Math.abs(v - D.vant) < 1) { var p = Math.max(0, BONUS.pts - BONUS.erro * st.bErr); if (resta() <= 0) p = Math.ceil(p / 2); st.bonus = p; salva(); PALCO.som("fim"); PALCO.celebra(document.getElementById("esB"), "🏆 +" + p, 1300); depois(bonus, 1400); }
      else { st.bErr++; salva(); ms.className = "msg erro"; ms.textContent = (n === D.venc ? "O atleta está certo, a vantagem não" : "Não é esse atleta") + " (−" + BONUS.erro + "). Quais são as 5 provas do 1º dia? E o 2º colocado do dia é o mesmo do placar final?"; PALCO.som("erro"); }
    };
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    PALCO.paraTudo(); tela++;
    var p = pts(), m = medalha(p), n = Object.keys(st.res).filter(function (x) { return !st.arq[x]; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    var nj = NIVEIS.reduce(function (s, x) { return s + (x ? x.nj : 0); }, 0);
    R.innerHTML = PALCO.topo("FIM <span>DA TAÇA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🏟️") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + n + "/" + nj + '</b><small>JOGOS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (55 - p) + " pontos para o bronze.") + " Na reflexão: qual armadilha quase te pegou, e como você percebeu?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO PLACAR</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "placar", pontos: p, jogos: st.res, erros: st.err, dicas: Object.keys(st.dicas), bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
