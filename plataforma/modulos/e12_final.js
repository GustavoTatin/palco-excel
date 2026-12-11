// PALCO EXCEL · Encontro 12 · DESAFIO A FINAL AO VIVO (versão pelo link)
// Arquétipo: TRANSMISSÃO (direção de arte da TV). A aba TRANSMISSÃO E12 é a ilha de edição da final de futsal TUBARÕES × CARCARÁS.
// O Narrador pede, o aluno CONSTRÓI o gráfico e aperta 🎬 CORTA. O PALCO julga o que o gráfico DESENHA (tipo, séries, valores,
// categorias), põe a imagem do gráfico do aluno no telão e sai um LANCE: a súmula muda e o desenho tem que mudar junto.
// Gráfico de valores colados, imagem ou série digitada congela no telão. Não há célula de resposta nem ENTREGAR.
// Fase 7 inverte: o Canal Rival põe no ar gráficos que mentem e o aluno conserta no ar, sem apagar. Segredo: título ligado ao placar.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function letra(n) { var s = ""; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; } // 0 → A
function r1(x) { return Math.round(x * 10) / 10; }

// ---------------------------------------------------------------- o mundo
var ABA = "TRANSMISSÃO E12";
var TUB = ["Faísca", "Muralha", "Bolota", "Ligeiro", "Canhão", "Tatu", "Pimenta"], CAR = ["Tornado", "Xerife", "Pipoca", "Foguete", "Mágico", "Coruja", "Zangão"];
var SOBRE = ["Andrade", "Barbosa", "Carvalho", "Domingues", "Esteves", "Figueira", "Gusmão", "Hipólito", "Lacerda", "Monteiro"];
var CLUBE = ["Tubarões do Tietê", "Carcarás da Serra", "Leões do Vale", "Garças do Porto", "Onças do Alto", "Corujas da Mata"];
var JOGADA = ["Contra-ataque", "Bola parada", "Chute de longe", "Jogada individual", "Tiro livre"];
var ESTAT = ["CHUTES", "FALTAS", "ESCANTEIOS", "DEFESAS", "CARTÕES"];
var COL0 = 1; // as tabelas começam na coluna B
var LETREIRO = "H3", PLACAR_T = "C3", PLACAR_C = "E3";

// tabela = { cab:[...], lin:[[rótulo, v1, v2...]], total:bool, nf:[formato por coluna de dado], r0 (linha do cabeçalho, preenchida pelo layout) }
// pedido = { t (pergunta), q (o que selecionar), tab, cols:[colunas de dado 1..], por:"col"|"lin" (o que é série), x (dispersão: coluna do X), rival }
function mundo(U) {
  var g = Sorte("FINAL|" + U), D = { f: [null], seg: null };
  function nomes8(n) { var a = g.emb(TUB.slice()).slice(0, Math.ceil(n / 2)).map(function (x) { return x + " (TUB)"; }), b = g.emb(CAR.slice()).slice(0, Math.floor(n / 2)).map(function (x) { return x + " (CAR)"; }); return g.emb(a.concat(b)); }
  // FASE 1 · colunas
  var n1 = nomes8(8), t1 = { cab: ["JOGADOR", "CHUTES", "GOLS", "FALTAS", "DESARMES", "PASSES", "KM"], total: true, nf: [0, 0, 0, 0, 0, 1],
    lin: n1.map(function (n) { return [n, g.ent(2, 14), g.ent(0, 4), g.ent(0, 6), g.ent(1, 9), g.ent(15, 60), r1(g.ent(21, 48) / 10)]; }) };
  var o1 = [1].concat(g.emb([2, 3, 4, 5, 6]));
  D.f[1] = { tabs: [t1], ped: o1.map(function (c) { return { tab: 0, cols: [c], por: "col" }; }) };
  // FASE 2 · linhas (o minuto é número: a armadilha)
  var posse = 50 + g.ent(-6, 6), ct = 0, cc = 0, ft = 0, fc = 0, tor = g.ent(70, 80);
  var t2 = { cab: ["MIN", "POSSE TUB (%)", "TORCIDA (dB)", "CHUTES TUB", "CHUTES CAR", "FALTAS TUB", "FALTAS CAR"], nf: [0, 0, 0, 0, 0, 0, 0],
    lin: serie(8, function (i) { posse = Math.max(30, Math.min(70, posse + g.ent(-7, 7))); tor = Math.max(65, Math.min(110, tor + g.ent(-5, 8))); ct += g.ent(0, 4); cc += g.ent(0, 4); ft += g.ent(0, 2); fc += g.ent(0, 2); return [5 * (i + 1), posse, tor, ct, cc, ft, fc]; }) };
  var o2 = [[1]].concat(g.emb([[2], [3, 4], [5, 6], [4]]));
  D.f[2] = { tabs: [t2], ped: o2.map(function (c) { return { tab: 0, cols: c, por: "col" }; }) };
  // FASE 3 · pizza (sem o TOTAL)
  var t3 = { cab: ["JOGADA", "GOLS TUB", "GOLS CAR", "CHUTES TUB", "CHUTES CAR"], total: true, nf: [0, 0, 0, 0, 0],
    lin: JOGADA.map(function (j) { return [j, g.ent(1, 9), g.ent(1, 9), g.ent(8, 30), g.ent(8, 30)]; }) };
  var pt = g.ent(40, 60), t3b = { cab: ["TIME", "POSSE (%)"], nf: [0], lin: [["TUBARÕES", pt], ["CARCARÁS", 100 - pt]], posse: true };
  var o3 = [{ tab: 0, cols: [1], por: "col" }].concat(g.emb([{ tab: 0, cols: [2], por: "col" }, { tab: 0, cols: [3], por: "col" }, { tab: 0, cols: [4], por: "col" }, { tab: 1, cols: [1], por: "col" }]));
  D.f[3] = { tabs: [t3, t3b], ped: o3 };
  // FASE 4 · barras (ranking em ordem; gols com folga de 2 para os lances não trocarem a ordem)
  var gols = 30 + g.ent(0, 6), sob = g.emb(SOBRE.slice()), apel = g.emb(TUB.concat(CAR));
  var t4 = { cab: ["ARTILHEIRO", "GOLS", "ASSIST.", "CHUTES NO GOL", "JOGOS"], nf: [0, 0, 0, 0, 0],
    lin: serie(8, function (i) { if (i) gols -= g.ent(2, 4); return [apel[i] + " " + sob[i] + " · " + g.um(CLUBE), gols, g.ent(2, 15), gols + g.ent(10, 40), g.ent(8, 12)]; }) };
  var o4 = [1].concat(g.emb([2, 3, 4]));
  D.f[4] = { tabs: [t4], ped: o4.map(function (c) { return { tab: 0, cols: [c], por: "col" }; }) };
  // FASE 5 · séries (Alternar Linha/Coluna)
  function est() { return [g.ent(6, 20), g.ent(3, 14), g.ent(1, 9), g.ent(2, 12), g.ent(0, 4)]; }
  var t5 = { cab: ["TIME"].concat(ESTAT), nf: [0, 0, 0, 0, 0], lin: [["TUBARÕES"].concat(est()), ["CARCARÁS"].concat(est())] };
  var t5b = { cab: ["TEMPO"].concat(ESTAT), nf: [0, 0, 0, 0, 0], lin: [["1º TEMPO"].concat(est()), ["2º TEMPO"].concat(est())] };
  var o5 = [{ tab: 0, cols: [1, 2, 3, 4, 5], por: "lin" }].concat(g.emb([{ tab: 0, cols: [1, 2, 3, 4, 5], por: "col" }, { tab: 1, cols: [1, 2, 3, 4, 5], por: "lin" }, { tab: 1, cols: [1, 2, 3, 4, 5], por: "col" }, { tab: 0, cols: [1, 4], por: "lin" }]));
  D.f[5] = { tabs: [t5, t5b], ped: o5 };
  // FASE 6 · dispersão
  var n6 = nomes8(10), t6 = { cab: ["JOGADOR", "CHUTES", "GOLS", "KM", "PASSES", "VELOC. (km/h)"], nf: [0, 0, 1, 0, 1],
    lin: n6.map(function () { var ch = g.ent(3, 16), km = r1(g.ent(20, 48) / 10); return [0, ch, Math.max(0, Math.round(ch / 4) + g.ent(-1, 1)), km, Math.round(km * 11) + g.ent(-5, 5), r1(g.ent(220, 320) / 10)]; }) };
  t6.lin.forEach(function (l, i) { l[0] = n6[i]; });
  var o6 = [{ x: 1, y: 2 }].concat(g.emb([{ x: 3, y: 4 }, { x: 4, y: 2 }, { x: 5, y: 1 }]));
  D.f[6] = { tabs: [t6], ped: o6.map(function (p) { return { tab: 0, cols: [p.y], x: p.x, por: "col" }; }) };
  // FASE 7 · o Canal Rival (5 gráficos que mentem)
  var r1t = { cab: ["JOGADOR", "PASSES CERTOS (%)"], nf: [0], lin: nomes8(5).map(function (n) { return [n, g.ent(86, 97)]; }) };
  var r2t = { cab: ["JOGADA", "GOLS CAR"], total: true, nf: [0], lin: JOGADA.map(function (j) { return [j, g.ent(1, 9)]; }) };
  var gg = 28 + g.ent(0, 5), sb = g.emb(SOBRE.slice()), ap = g.emb(TUB.concat(CAR));
  var r3t = { cab: ["ARTILHEIRO", "GOLS"], nf: [0], lin: serie(6, function (i) { if (i) gg -= g.ent(2, 3); return [ap[i] + " " + sb[i] + " · " + g.um(CLUBE), gg]; }) };
  var pc = 50 + g.ent(-5, 5), r4t = { cab: ["MIN", "POSSE CAR (%)"], nf: [0], lin: serie(8, function (i) { pc = Math.max(30, Math.min(70, pc + g.ent(-6, 6))); return [5 * (i + 1), pc]; }) };
  var r5t = { cab: ["TIME", "CHUTES", "FALTAS", "ESCANTEIOS", "DEFESAS"], nf: [0, 0, 0, 0], lin: [["TUBARÕES", g.ent(12, 20), g.ent(8, 14), g.ent(4, 9), g.ent(6, 12)], ["CARCARÁS", g.ent(12, 20), g.ent(8, 14), g.ent(4, 9), g.ent(6, 12)]] };
  D.f[7] = { tabs: [r1t, r2t, r3t, r4t, r5t], ped: [
    { tab: 0, cols: [1], por: "col", rival: 1 }, { tab: 1, cols: [1], por: "col", rival: 2 }, { tab: 2, cols: [1], por: "col", rival: 3 },
    { tab: 3, cols: [1], por: "col", rival: 4 }, { tab: 4, cols: [1, 2, 3, 4], por: "lin", rival: 5 }] };
  // SEGREDO · gols por tempo (o placar do topo soma esta tabela)
  var a = g.ent(0, 2), b = g.ent(0, 2), c2 = g.ent(0, 2), d2 = g.ent(0, 2);
  if (a + c2 === b + d2) c2++;
  D.seg = { tabs: [{ cab: ["TEMPO", "TUBARÕES", "CARCARÁS"], nf: [0, 0], lin: [["1º TEMPO", a, b], ["2º TEMPO", c2, d2]] }], ped: [{ tab: 0, cols: [1, 2], por: "col" }] };
  layout(D);
  return D;
}

// linhas da aba: cada fase é um bloco (faixa + regra + tabelas), com no mínimo 16 linhas para a galeria de gráficos
var TOPO = 5;
function layout(D) {
  var r = TOPO + 2;
  function bloco(F) {
    F.r = r; var q = r + 2;
    F.tabs.forEach(function (t) { t.r0 = q; q += 1 + t.lin.length + (t.total ? 1 : 0) + 1; });
    r = Math.max(q, F.r + 16) + 1;
  }
  for (var k = 1; k <= 7; k++) bloco(D.f[k]);
  bloco(D.seg);
  D.fim = r;
}
// endereço da célula de dado (linha i da tabela, coluna j: 0 = rótulo)
function cel(t, i, j) { return letra(COL0 + j) + (t.r0 + 1 + i); }
function faixa(t, j) { return letra(COL0 + j) + (t.r0 + 1) + ":" + letra(COL0 + j) + (t.r0 + t.lin.length); }

// ---------------------------------------------------------------- o que o gráfico TEM que desenhar
// E = { tipo, series:[{nome, v:[...]}], cats:[...] } ou, na dispersão, { xs, ys }
function esperado(k, p, D) {
  var F = k === 8 ? D.seg : D.f[k], t = F.tabs[p.tab];
  if (p.x != null) return { xs: t.lin.map(function (l) { return l[p.x]; }), ys: t.lin.map(function (l) { return l[p.cols[0]]; }), nx: t.cab[p.x], ny: t.cab[p.cols[0]] };
  if (p.por === "col") return { series: p.cols.map(function (c) { return { nome: t.cab[c], v: t.lin.map(function (l) { return l[c]; }) }; }), cats: t.lin.map(function (l) { return l[0]; }) };
  return { series: t.lin.map(function (l) { return { nome: l[0], v: p.cols.map(function (c) { return l[c]; }) }; }), cats: p.cols.map(function (c) { return t.cab[c]; }) };
}
var TIPO = [null,
  { re: /^Column/i, nome: "COLUNAS" }, { re: /^Line/i, nome: "LINHAS" }, { re: /^(Pie|Doughnut)/i, nome: "PIZZA" }, { re: /^Bar/i, nome: "BARRAS" },
  { re: /^(Column|Bar)/i, nome: "COLUNAS" }, { re: /^XYScatter/i, nome: "DISPERSÃO (X Y)" }, null, { re: /^Column/i, nome: "COLUNAS" }];
var RIVAL_TIPO = [null, /^Column/i, /^(Pie|Doughnut)/i, /^Bar/i, /^Line/i, /^Column/i];
function familia(tipo) { tipo = String(tipo || ""); return /^XY/i.test(tipo) ? "dispersão" : /^Bar/i.test(tipo) ? "barras" : /^Column/i.test(tipo) ? "colunas" : /^Line/i.test(tipo) ? "linhas" : /^(Pie|Doughnut)/i.test(tipo) ? "pizza" : /^Area/i.test(tipo) ? "área" : "outro (" + tipo + ")"; }

// a pergunta do Narrador e o que selecionar
function pergunta(k, p, D) {
  var F = k === 8 ? D.seg : D.f[k], t = F.tabs[p.tab], c = p.cols.map(function (j) { return t.cab[j]; });
  if (k === 1) return { t: "Quem tem mais " + c[0] + " na final? Quero ver jogador por jogador!", q: t.cab[0] + " + " + c[0] + (p.cols[0] > 1 ? "  (Ctrl para pular colunas)" : "") };
  if (k === 2) return { t: c.length > 1 ? "Como " + c[0] + " e " + c[1] + " andaram durante o jogo? Os dois juntos, minuto a minuto!" : "Como " + c[0] + " mudou durante o jogo?", q: "minuto no eixo de baixo · série(s): " + c.join(" e ") };
  if (k === 3) return { t: t.posse ? "De quem foi a bola no jogo? Mostra a fatia de cada time!" : "Que fatia dos " + c[0] + " veio de cada jogada?", q: t.cab[0] + " + " + c[0] + " · sem o TOTAL" };
  if (k === 4) return { t: "O ranking de " + c[0] + " do torneio. O 1º lá no alto, com o nome inteiro!", q: t.cab[0] + " + " + c[0] + " · o 1º da tabela no topo" };
  if (k === 5) { var oq = p.tab === 0 ? "time" : "tempo"; return p.por === "lin" ? { t: (p.cols.length < 5 ? c.join(" e ") + ": " : "") + "compare os " + (p.tab === 0 ? "dois times" : "dois tempos") + " em cada estatística. Uma cor por " + oq + "!", q: "séries = " + t.lin.map(function (l) { return l[0]; }).join(" e ") + (p.cols.length < 5 ? " · só " + c.join(" e ") : "") } :
    { t: "Agora vira: uma cor por ESTATÍSTICA, um grupo por " + oq + "!", q: "séries = as 5 estatísticas · grupos = " + t.lin.map(function (l) { return l[0]; }).join(" e ") }; }
  if (k === 6) return { t: "Quem tem mais " + t.cab[p.x] + " também tem mais " + c[0] + "?", q: "X = " + t.cab[p.x] + " · Y = " + c[0] + (p.x > p.cols[0] ? "  (o X está à direita: Selecionar Dados › Editar)" : "") };
  if (k === 7) return { t: ["", "O rival diz que o passe é uma diferença enorme… eixo começando lá em cima?", "A pizza do rival tem uma fatia de metade do bolo. Que fatia é essa?", "O ranking do rival está de cabeça para baixo, e o eixo… onde começa?", "O gráfico de posse do rival tem DUAS linhas. Mas só há uma posse!", "O rival comparou estatísticas, mas o narrador quer TIME contra TIME. E o eixo?"][p.rival], q: "conserte o RIVAL " + p.rival + " sem apagar" };
  return { t: "", q: "" };
}

// ---------------------------------------------------------------- o juiz (puro): I = o que o gráfico desenha
// I = { nome, tipo, s:[{nome, v:[...], c:[...]}], rev, min, titulo, rot }
function num(x) { return typeof x === "number" ? x : x === "" || x == null ? NaN : Number(String(x).replace(",", ".")); }
function iguais(a, b) { if (!a || !b || a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (!(Math.abs(num(a[i]) - num(b[i])) < 1e-6)) return false; return true; }
function mesmoTxt(a, b) { if (!a || !b || a.length !== b.length) return false; for (var i = 0; i < a.length; i++) { var x = a[i], y = b[i]; if (typeof y === "number" ? !(Math.abs(num(x) - y) < 1e-6) : String(x).trim() !== String(y).trim()) return false; } return true; }
function semNome(n) { return /^(s[ée]rie|series)\s*\d+$/i.test(String(n || "").trim()); }
function julga(k, p, I, D) {
  var E = esperado(k, p, D), F = k === 8 ? D.seg : D.f[k], t = F.tabs[p.tab];
  if (!I) return { ok: false, why: k === 7 ? "O RIVAL " + p.rival + " sumiu da aba. O rival quer o MESMO gráfico consertado: apagar não vale (Ctrl+Z traz de volta)." : "Não achei gráfico novo na aba. Selecione os dados e aperte Alt+F1." };
  var tipo = String(I.tipo || ""), fam = familia(tipo);
  if (k === 7) { if (!RIVAL_TIPO[p.rival].test(tipo)) return { ok: false, why: "O rival fez " + familia(["", "Column", "Pie", "Bar", "Line", "Column"][p.rival]) + " e você trocou para " + fam + ". O defeito não é o tipo: o que está mentindo?" }; }
  else if (!TIPO[k].re.test(tipo)) {
    var w = { 1: "O narrador quer COMPARAR quantidades. Que tipo de gráfico põe uma coluna ao lado da outra?", 2: "A pergunta é sobre o TEMPO. Que desenho deixa o olho seguir a subida e a descida, minuto a minuto?", 3: "A pergunta é sobre PARTES de um todo. Que gráfico mostra fatias que somam 100%?", 4: "Nomes compridos e ranking. Que gráfico deita as barras para o nome caber inteiro?", 5: "Comparação entre grupos: colunas (ou barras) agrupadas.", 6: "Uma medida CONTRA a outra: cada jogador é um ponto. Que gráfico tem número nos dois eixos?", 8: "A vinheta é de colunas." }[k];
    return { ok: false, why: "Você pôs " + fam + " no telão. " + w };
  }
  var s = I.s || [];
  if (p.x != null) { // dispersão
    if (s.length !== 1) return { ok: false, why: "O telão mostra " + s.length + " séries de pontos. Na dispersão só há UMA: X = " + E.nx + ", Y = " + E.ny + ". Selecionou o nome do jogador junto? Ou uma coluna a mais?" };
    var a = s[0];
    if (iguais(a.c, E.ys) && iguais(a.v, E.xs)) return { ok: false, why: "Os eixos estão trocados: " + E.ny + " ficou deitado e " + E.nx + " em pé. O Excel usa a coluna da ESQUERDA como X. Como dizer a ele qual é o X? (Selecionar Dados › Editar)" };
    if (!iguais(a.c, E.xs)) return { ok: false, why: "O eixo X (deitado) não é " + E.nx + ". Quais valores o eixo de baixo está mostrando? (Selecionar Dados › Editar › Valores do X)" };
    if (!iguais(a.v, E.ys)) return { ok: false, why: "O eixo Y (em pé) não é " + E.ny + ". Confira a série em Selecionar Dados." };
    return { ok: true };
  }
  if (k === 4 || (k === 7 && p.rival === 3)) { if (I.rev !== true) return { ok: false, why: "Olhe o telão: quem está no topo? As barras desenham de BAIXO para cima, e o 1º da tabela ficou embaixo. No eixo dos nomes (Ctrl+1), qual opção inverte a ordem?" }; }
  // séries
  var Es = E.series;
  if (s.length !== Es.length) {
    var temMin = s.some(function (x) { return iguais(x.v, t.lin.map(function (l) { return l[0]; })); });
    if (temMin) return { ok: false, why: "Uma das linhas do telão é o próprio MINUTO (5, 10, 15…). O minuto é tempo: ele mora no eixo de baixo. Como avisar o Excel? (canto do cabeçalho vazio, ou Selecionar Dados)" };
    if (k === 5 || (k === 7 && p.rival === 5)) return { ok: false, why: "O telão tem " + s.length + " cores, e o narrador pediu " + Es.length + " (uma por " + (p.por === "lin" ? t.cab[0].toLowerCase() : "estatística") + "). Que botão troca o que é série com o que é categoria?" };
    return { ok: false, why: "O telão tem " + s.length + " séries e o pedido tem " + Es.length + " (" + Es.map(function (x) { return x.nome; }).join(", ") + "). Pegou uma coluna a mais? Ou faltou uma?" };
  }
  for (var i = 0; i < Es.length; i++) {
    var e = Es[i], cand = s.filter(function (x) { return iguais(x.v, e.v); }), m = cand.filter(function (x) { return String(x.nome).trim() === String(e.nome).trim(); })[0] || cand[0];
    if (!m) {
      var cTot = s.some(function (x) { return x.v.length === e.v.length + 1; });
      if (cTot) return { ok: false, why: (k === 3 || k === 7 ? "Tem uma fatia enorme no telão: metade do bolo. " : "Tem uma coluna gigante no fim do telão. ") + "De onde ela vem? A linha TOTAL entrou na seleção. O total não é uma parte: é a soma das partes." };
      var outra = null; t.cab.forEach(function (h, j) { if (j && s.some(function (x) { return iguais(x.v, t.lin.map(function (l) { return l[j]; })); })) outra = h; });
      if (outra && outra !== e.nome) return { ok: false, why: "O telão mostra " + outra + ", e o narrador pediu " + e.nome + ". Com Ctrl, dá para selecionar colunas que não são vizinhas." };
      if (k === 5 || (k === 7 && p.rival === 5)) return { ok: false, why: "As cores do telão não são " + Es.map(function (x) { return x.nome; }).join(" e ") + ". O que é série e o que é categoria? (Design do Gráfico › Alternar Linha/Coluna)" };
      return { ok: false, why: "Os números da série " + e.nome + " não batem com a súmula. O gráfico pegou as linhas certas?" };
    }
    if (semNome(m.nome)) return { ok: false, why: "A legenda do telão diz \"" + m.nome + "\". O telespectador não sabe o que é isso. O que ficou fora da seleção? (o cabeçalho)" };
    if (String(m.nome).trim() !== String(e.nome).trim()) return { ok: false, why: "A série " + e.nome + " aparece com o nome \"" + m.nome + "\". De onde veio esse nome?" };
  }
  var cats = s[0].c;
  if (cats && !mesmoTxt(cats, E.cats)) return { ok: false, why: "O eixo de baixo do telão não mostra " + (E.cats.length <= 5 ? E.cats.join(", ") : t.cab[0]) + ". Que rótulos o eixo está usando? (Selecionar Dados › Rótulos do Eixo Horizontal)" };
  if (k === 7 && /^(Column|Bar)/i.test(tipo) && I.min != null && I.min > 0) return { ok: false, why: "O eixo do valor começa em " + I.min + ". Uma diferença pequena parece enorme. Onde o eixo de colunas e barras tem que começar? (Ctrl+1 no eixo › Limites › Mínimo)" };
  if (k === 8) {
    if (!I.rot) return { ok: false, why: "Falta o número em cima de cada coluna: botão + › Rótulos de Dados." };
    if (String(I.titulo || "").trim() !== String(D.letreiro || "").trim()) return { ok: false, why: "O título da vinheta tem que ser o letreiro de " + LETREIRO + " (" + (D.letreiro || "") + "), e LIGADO a ele: clique no título, digite = na barra de fórmulas e clique em " + LETREIRO + "." };
  }
  return { ok: true };
}

// ---------------------------------------------------------------- o lance (puro): muda D e devolve as células escritas
function lance(k, p, D, g) {
  var F = k === 8 ? D.seg : D.f[k], t = F.tabs[p.tab], ed = [], txt;
  var cols = p.x != null ? [p.x, p.cols[0]] : p.cols, j = g.um(cols), i = g.ent(0, t.lin.length - 1), nome = t.cab[j];
  if (k === 2 || k === 8 || (k === 7 && p.rival === 4)) i = t.lin.length - 1; // acumulados: o lance é no último minuto
  if (t.posse) { var d0 = g.um([-4, -3, 3, 4]); t.lin[0][1] += d0; t.lin[1][1] -= d0; ed.push([cel(t, 0, 1), t.lin[0][1]], [cel(t, 1, 1), t.lin[1][1]]);
    return { ed: ed, txt: "⚽ Virou o jogo na posse: " + t.lin[0][1] + "% × " + t.lin[1][1] + "%" }; }
  var v0 = t.lin[i][j], d = /KM|VELOC/.test(nome) ? 0.3 : /POSSE|%/.test(nome) ? g.um([-3, 3]) : /TORCIDA/.test(nome) ? 4 : g.ent(1, 2);
  if (k === 4 || k === 8 || (k === 7 && p.rival === 3)) d = 1;
  var v1 = r1(v0 + d); if (/%/.test(nome)) v1 = Math.max(1, Math.min(99, v1));
  t.lin[i][j] = v1; ed.push([cel(t, i, j), v1]);
  if (k === 8) { txt = "⚽ GOOOOL no apito final! " + t.lin[i][0] + ": " + nome + " " + v0 + " → " + v1; return { ed: ed, txt: txt }; }
  txt = (/GOL/.test(nome) ? "⚽ GOOOL! " : /CHUTE/.test(nome) ? "🥅 Chute! " : /FALTA/.test(nome) ? "🟨 Falta! " : /TORCIDA/.test(nome) ? "📣 A torcida explode! " : /POSSE/.test(nome) ? "🔄 Troca a posse! " : "📈 Lance! ") + t.lin[i][0] + " · " + nome + ": " + v0 + " → " + v1;
  return { ed: ed, txt: txt };
}
function placarDe(D) { var l = D.seg.tabs[0].lin; return [l[0][1] + l[1][1], l[0][2] + l[1][2]]; }
function letreiroDe(D) { var p = placarDe(D); return "TUBARÕES " + p[0] + " × " + p[1] + " CARCARÁS"; }

// ---------------------------------------------------------------- as fases
var FASES = [null,
  { nome: "O PRIMEIRO REPLAY", ic: "📊", cor: "#1F618D", regra: "Comparar quantidades → COLUNAS: os nomes + a coluna pedida (Ctrl pula colunas), com o cabeçalho, e Alt+F1." },
  { nome: "MINUTO A MINUTO", ic: "📈", cor: "#117A65", regra: "Mudou com o tempo → LINHAS, com o minuto no eixo de baixo (e não como mais uma linha)." },
  { nome: "A FATIA DE CADA UM", ic: "🥧", cor: "#B9770E", regra: "Partes de um todo → PIZZA (ou rosca), sem a linha do TOTAL." },
  { nome: "O RANKING", ic: "🏆", cor: "#6C3483", regra: "Ranking com nomes longos → BARRAS, com o 1º no topo (eixo dos nomes › Categorias em ordem inversa)." },
  { nome: "TIME CONTRA TIME", ic: "🆚", cor: "#A93226", regra: "Cada cor é uma série: Alternar Linha/Coluna até as séries serem o que o narrador pediu." },
  { nome: "MEDIDA CONTRA MEDIDA", ic: "🎯", cor: "#2E4053", regra: "Uma medida contra a outra → DISPERSÃO (X Y), com o X certo no eixo deitado." },
  { nome: "O CANAL RIVAL", ic: "📡", cor: "#943126", regra: "Conserte no ar, sem apagar, o gráfico que mente: colunas e barras começam no 0." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Produtora: \"Clique no primeiro nome, segure Shift até o último. Agora segure Ctrl e selecione a coluna pedida, do cabeçalho até a última linha antes do TOTAL. Alt+F1.\"",
  "Produtora: \"Se o canto de cima (MIN) estiver escrito, o Excel acha que o minuto é dado. Experimente: Selecionar Dados › tire a série MIN › Rótulos do Eixo Horizontal › Editar › os minutos.\"",
  "Produtora: \"A pizza tem que somar as partes, não as partes + o total. Pare a seleção na linha de cima do TOTAL.\"",
  "Produtora: \"Clique nos nomes do gráfico (eixo vertical) › Ctrl+1 › Opções de Eixo › marque Categorias em ordem inversa.\"",
  "Produtora: \"Conte as cores que o narrador pediu. Se o telão tiver outra quantidade: Design do Gráfico › Alternar Linha/Coluna.\"",
  "Produtora: \"Selecione só as duas colunas de número. Se o X estiver à direita: Selecionar Dados › a série › Editar › Valores do X = a coluna do X; Valores do Y = a outra.\"",
  "Produtora: \"Clique no eixo dos números › Ctrl+1 › Limites › Mínimo = 0. Para a pizza e a posse: Selecionar Dados. Para as barras: Categorias em ordem inversa. Para os times: Alternar Linha/Coluna.\""];
var EXEMPLO = [null,
  ["Narrador: \"Quem deu mais CHUTES?\"", "Selecione B (JOGADOR) e C (CHUTES), do cabeçalho até o último jogador, sem o TOTAL → Alt+F1 → 🎬 CORTA.", "Para FALTAS: selecione a coluna dos nomes, segure Ctrl e selecione a coluna FALTAS. Uma série só, com o nome no cabeçalho."],
  ["Narrador: \"Como a POSSE mudou no jogo?\"", "MIN + POSSE → Alt+F1 → Design do Gráfico › Alterar Tipo › Linhas. O telão mostra DUAS linhas? Uma delas é o minuto!", "Conserto: Selecionar Dados › desmarque/remova MIN › Rótulos do Eixo Horizontal › Editar › os minutos. (Ou deixe o canto MIN vazio antes de criar.)"],
  ["Narrador: \"De onde vieram os GOLS TUB?\"", "JOGADA + GOLS TUB, das 5 jogadas, SEM a linha TOTAL → Inserir › Pizza.", "Com o TOTAL junto, ele vira uma fatia de 50%: o total não é uma parte."],
  ["Narrador: \"O ranking de GOLS!\"", "ARTILHEIRO + GOLS → Inserir › Barras Agrupadas → clique nos nomes › Ctrl+1 › Categorias em ordem inversa.", "Sem isso, o artilheiro (1º da tabela) aparece embaixo: o Excel desenha de baixo para cima."],
  ["Narrador: \"Uma cor por time!\"", "Selecione a tabela inteira (TIME…CARTÕES) → Alt+F1. Conte as cores: 2 (TUBARÕES e CARCARÁS)? Então está pronto.", "\"Uma cor por estatística\": o mesmo gráfico + Design do Gráfico › Alternar Linha/Coluna (5 cores)."],
  ["Narrador: \"Quem chuta mais faz mais gols?\"", "Selecione CHUTES e GOLS (só os números, com o cabeçalho) → Inserir › Dispersão. X = CHUTES (deitado), Y = GOLS (em pé).", "Se o X pedido estiver à DIREITA do Y, o Excel erra: Selecionar Dados › Editar › troque Valores do X e do Y."],
  ["Canal Rival: \"Muralha passa 3 vezes melhor que o Tornado!\"", "Clique no RIVAL 1 › eixo dos números › Ctrl+1 › Limites › Mínimo: 0. (Redefinir não basta: com valores tão próximos, o Excel corta o eixo sozinho.)", "Não apague e refaça: o rival tem que ver o MESMO gráfico consertado, ao vivo."]];

if (PALCO.teste) PALCO.teste.final = { mundo: mundo, esperado: esperado, julga: julga, lance: lance, pergunta: pergunta, placarDe: placarDe, letreiroDe: letreiroDe, cel: cel, faixa: faixa, letra: letra, Sorte: Sorte, FASES: FASES, ABA: ABA, LETREIRO: LETREIRO };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso) {
  var a = au(); if (!SOM || !a) return;
  try { var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (atraso || 0); o.type = tipo || "sine"; o.frequency.value = f; g.gain.setValueAtTime(vol || 0.05, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05); } catch (e) {}
}
function ruido(dur, vol) { var a = au(); if (!SOM || !a) return; try { var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = a.createBufferSource(), g = a.createGain(); g.gain.value = vol || 0.05; s.buffer = b; s.connect(g); g.connect(a.destination); s.start(); } catch (e) {} }
function apito() { tom(2100, 0.25, 0.04, "square"); tom(2300, 0.35, 0.04, "square", 0.3); }
function vinheta() { [523, 659, 784, 1047].forEach(function (f, i) { tom(f, 0.25, 0.05, "triangle", i * 0.12); }); }
function chiado() { ruido(0.7, 0.06); }
function torcida() { ruido(1.4, 0.035); tom(330, 0.5, 0.03, "sawtooth", 0.1); }
var CSS = ".fv-tv{position:relative;background:#0B1320;border:6px solid #1C2833;border-radius:12px;aspect-ratio:16/9;max-width:360px;margin:6px auto;overflow:hidden;display:flex;align-items:center;justify-content:center}" +
  ".fv-tv img{width:100%;height:100%;object-fit:contain;background:#fff}.fv-tv .vazio{color:#5D6D7E;font-size:13px;text-align:center;padding:10px}" +
  ".fv-tv .aovivo{position:absolute;top:6px;left:6px;background:#C0392B;color:#fff;font-size:11px;font-weight:800;padding:2px 7px;border-radius:4px;display:none}.fv-tv.no .aovivo{display:block;animation:fvPis 1s infinite}" +
  ".fv-tv .gc{position:absolute;left:0;right:0;bottom:0;background:rgba(11,19,32,.88);color:#F7DC6F;font-size:12px;font-weight:700;padding:4px 8px;display:none}.fv-tv.gc-on .gc{display:block}" +
  ".fv-tv .placa{position:absolute;top:6px;right:6px;background:#F7DC6F;color:#0B1320;font-size:11px;font-weight:800;padding:2px 6px;border-radius:4px}" +
  ".fv-tv.chiado::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.18) 0 2px,rgba(0,0,0,.35) 2px 4px);animation:fvChi .15s steps(2) infinite}" +
  "@keyframes fvPis{50%{opacity:.35}}@keyframes fvChi{50%{transform:translateY(2px)}}" +
  ".fv-pauta{background:#FEF9E7;border-left:5px solid #B7950B;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.fv-pauta b{display:block;font-size:11px;color:#7D6608;letter-spacing:.5px}.fv-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".fv-balao{background:#EAF2F8;color:#1B2631;border-left:5px solid #1F618D;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.fv-balao.pr{background:#FDEDEC;border-color:#922B21}.fv-balao.ok{background:#E9F7EF;border-color:#1E8449}" +
  ".fv-ex{background:#1B2631;color:#F9E79F;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".fv-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.fv-ctl button{padding:6px 8px;font-size:12px}.fv-ctl button.corta{background:#C0392B;color:#fff;font-weight:800}.fv-ctl button[disabled]{opacity:.45}" +
  ".fv-aud{height:8px;border-radius:4px;background:#D5D8DC;overflow:hidden;margin:4px 0}.fv-aud i{display:block;height:100%;background:linear-gradient(90deg,#F1C40F,#E74C3C);transition:width .6s}" +
  ".fv-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}" +
  ".fv-pedidos{display:flex;gap:3px;justify-content:center;margin:4px 0}.fv-pedidos span{width:22px;height:22px;border-radius:5px;background:#D5D8DC;font-size:12px;display:flex;align-items:center;justify-content:center}.fv-pedidos span.f{background:#27AE60;color:#fff}.fv-pedidos span.a{background:#C0392B;color:#fff}";
function injetaCSS() { if (!document.getElementById("final12css")) { var s = document.createElement("style"); s.id = "final12css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

return function finalAoVivo(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_final12_" + U, D0 = mundo(U);
  var st = { inicio: 0, fase: {}, bonus: null, montada: false, som: true, D: null, lances: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (!st.D) st.D = copia(D0); var D = st.D;
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, n: 0 }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu) return 0; var p = Math.round(VALOR[k] * Math.max(0.5, 1 - 0.05 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  function sorteLance() { return Sorte("LANCE|" + U + "|" + (st.lances++)); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }
  function rel() { PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000); }

  // ============================================================ EXCEL
  async function existe() { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); return !w.isNullObject; }); }
  function escreveTab(ws, t, F) {
    var vals = [t.cab].concat(t.lin.map(function (l) { return l.slice(); }));
    ws.getRange(letra(COL0) + t.r0 + ":" + letra(COL0 + t.cab.length - 1) + (t.r0 + t.lin.length)).values = vals;
    if (t.total) {
      var rt = t.r0 + t.lin.length + 1, lt = ["TOTAL"];
      for (var j = 1; j < t.cab.length; j++) lt.push("=SUM(" + faixa(t, j) + ")");
      ws.getRange(letra(COL0) + rt + ":" + letra(COL0 + t.cab.length - 1) + rt).formulas = [lt];
    }
  }
  async function escreveDados(F) { await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA); F.tabs.forEach(function (t) { escreveTab(ws, t, F); }); await ctx.sync(); }); }
  async function monta() {
    await PALCO.aba(ABA);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      function g(a) { return ws.getRange(a); }
      function pin(a, fill, cor, b, tam) { var r = g(a); if (fill) r.format.fill.color = fill; if (cor) r.format.font.color = cor; if (b) r.format.font.bold = true; if (tam) r.format.font.size = tam; return r; }
      function txt(a, t) { g(a).values = [[t]]; }
      ws.showGridlines = false; try { ws.tabColor = "#C0392B"; } catch (e) {}
      g("A:A").format.columnWidth = 8; g("B:B").format.columnWidth = 200; g("C:H").format.columnWidth = 74; g("I:I").format.columnWidth = 12;
      g("A1:H" + D.fim).format.font.name = "Segoe UI"; g("A1:H" + D.fim).format.font.size = 10; g("C1:H" + D.fim).format.horizontalAlignment = "Center";
      pin("A1:Z4", "#0B1320", "#EAECEE");
      txt("B1", "📺 A FINAL AO VIVO · ILHA DE EDIÇÃO"); pin("B1", null, "#F7DC6F", true, 15); g("1:1").format.rowHeight = 26;
      txt("B2", "👤 " + U + " · diretor(a) de arte da transmissão. O narrador pede, você monta o gráfico e grita 🎬 CORTA no PALCO."); g("B2").format.font.italic = true;
      txt("B3", "🦈 PLACAR DA FINAL"); pin("B3", null, "#F7DC6F", true, 12);
      var sg = D.seg.tabs[0];
      g(PLACAR_T).formulas = [["=SUM(" + faixa(sg, 1) + ")"]]; txt("D3", "×"); g(PLACAR_C).formulas = [["=SUM(" + faixa(sg, 2) + ")"]];
      pin("C3:E3", "#1C2833", "#FFFFFF", true, 16); txt("F3", "CARCARÁS 🦅"); pin("F3", null, "#F7DC6F", true, 11);
      g(LETREIRO).formulas = [['="TUBARÕES "&' + PLACAR_T + '&" × "&' + PLACAR_C + '&" CARCARÁS"']]; pin(LETREIRO, "#F7DC6F", "#0B1320", true, 10);
      txt("B4", "Os gráficos aprovados vão para a galeria de cada fase, à direita (coluna J em diante). Gráfico de valores colados congela no telão."); pin("B4", null, "#AAB7B8", false, 9);
      function faixaFase(F, tit, cor, regra) {
        pin("B" + F.r + ":H" + F.r, cor, "#FFFFFF", true, 11); txt("B" + F.r, tit); g(F.r + ":" + F.r).format.rowHeight = 22;
        txt("B" + (F.r + 1), regra); pin("B" + (F.r + 1), null, "#566573", false, 9); g("B" + (F.r + 1)).format.font.italic = true;
        F.tabs.forEach(function (t) {
          var w = t.cab.length - 1, rr = t.r0 + t.lin.length + (t.total ? 1 : 0);
          pin(letra(COL0) + t.r0 + ":" + letra(COL0 + w) + t.r0, "#1C2833", "#FFFFFF", true, 9);
          pin(letra(COL0) + (t.r0 + 1) + ":" + letra(COL0 + w) + rr, "#F4F6F7", "#1B2631");
          t.nf.forEach(function (n, j) { if (n) g(faixa(t, j + 1)).numberFormat = serie(t.lin.length, function () { return ["0.0"]; }); });
          if (t.total) pin(letra(COL0) + rr + ":" + letra(COL0 + w) + rr, "#D5D8DC", "#7B241C", true);
        });
      }
      for (var k = 1; k <= 7; k++) faixaFase(D.f[k], FASES[k].ic + " FASE " + k + " · " + FASES[k].nome, FASES[k].cor, FASES[k].regra);
      faixaFase(D.seg, "🎬 SEGREDO · A VINHETA DO PLACAR (abre depois da fase 7)", "#145A32", "Os gols por tempo. O placar do topo soma esta tabela.");
      try { ws.freezePanes.freezeRows(4); } catch (e) {}
      await ctx.sync();
    });
    for (var k = 1; k <= 7; k++) await escreveDados(D.f[k]);
    await escreveDados(D.seg);
    st.montada = true; salva();
  }
  async function garante() { if (!st.montada || !(await existe())) await monta(); }
  async function irPara(a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a).select(); } await ctx.sync(); }).catch(function () {}); }
  function galeria(F, n) { var c0 = 9 + 6 * (n - 1); return [letra(c0) + F.r, letra(c0 + 5) + (F.r + 13)]; }
  // os 5 gráficos do Canal Rival (criados uma vez, com o defeito)
  async function montaRivais() {
    var F = D.f[7];
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), ch = ws.charts; ch.load("items/name"); await ctx.sync();
      var tem = ch.items.map(function (x) { return x.name; });
      function faz(n, tipo, rg, por, tit, ajusta) {
        if (tem.indexOf("RIVAL" + n) >= 0) return;
        var t = F.tabs[n - 1], g = ws.charts.add(tipo, ws.getRange(rg), por); g.name = "RIVAL" + n;
        var rr = t.r0 + Math.max(t.lin.length + 1, 9); g.setPosition(ws.getRange("J" + t.r0), ws.getRange("O" + rr));
        g.title.text = "CANAL RIVAL · " + tit; ajusta && ajusta(g, t);
      }
      var t1 = F.tabs[0], t2 = F.tabs[1], t3 = F.tabs[2], t4 = F.tabs[3], t5 = F.tabs[4];
      function rg(t, extra) { return letra(COL0) + t.r0 + ":" + letra(COL0 + t.cab.length - 1) + (t.r0 + t.lin.length + (extra || 0)); }
      var mn1 = Math.min.apply(null, t1.lin.map(function (l) { return l[1]; })) - 1, mx3 = t3.lin[t3.lin.length - 1][1] - 1;
      faz(1, Excel.ChartType.columnClustered, rg(t1), Excel.ChartSeriesBy.columns, t1.lin[0][0].split(" ")[0] + " não erra passe!", function (g) { g.axes.valueAxis.minimum = mn1; });
      faz(2, Excel.ChartType.pie, rg(t2, 1), Excel.ChartSeriesBy.columns, "metade dos gols é de uma jogada só!");
      faz(3, Excel.ChartType.barClustered, rg(t3), Excel.ChartSeriesBy.columns, "o artilheiro é o último?", function (g) { g.axes.valueAxis.minimum = mx3; });
      faz(4, Excel.ChartType.line, rg(t4), Excel.ChartSeriesBy.columns, "a posse disparou!");
      faz(5, Excel.ChartType.columnClustered, rg(t5), Excel.ChartSeriesBy.columns, "Carcarás dominam tudo!", function (g) { g.axes.valueAxis.minimum = Math.min(t5.lin[0][4], t5.lin[1][4]) - 2; });
      await ctx.sync();
    });
  }
  // o gráfico a julgar: o RIVALn (fase 7) ou o mais novo da aba que ainda não foi ao ar
  async function achaGrafico(ctx, ws, k, p) {
    var ch = ws.charts; ch.load("items/name"); await ctx.sync();
    if (k === 7) { var r = ch.items.filter(function (x) { return x.name === "RIVAL" + p.rival; })[0]; return r || null; }
    var novos = ch.items.filter(function (x) { return !/^(NOAR_|RIVAL|VINHETA)/.test(x.name); });
    return novos.length ? novos[novos.length - 1] : null;
  }
  async function leGrafico(k, p, comImagem) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), g = await achaGrafico(ctx, ws, k, p);
      if (!g) return null;
      var xy = p.x != null;
      g.load("name,chartType"); g.title.load("text"); var s = g.series; s.load("items/name,items/hasDataLabels"); await ctx.sync();
      var I = { nome: g.name, tipo: g.chartType, titulo: g.title.text, s: [], rot: s.items.some(function (x) { return x.hasDataLabels; }) };
      var dv = s.items.map(function (it) {
        var v, cc;
        try { v = it.getDimensionValues(xy ? "YValues" : "Values"); } catch (e) { v = it.getDimensionValues("Values"); }
        try { cc = it.getDimensionValues(xy ? "XValues" : "Categories"); } catch (e) { cc = null; }
        return [it, v, cc];
      });
      try { await ctx.sync(); } catch (e) { // dimensão não aceita: tenta Values/Categories (na dispersão, Categories = X)
        dv = s.items.map(function (it) { return [it, it.getDimensionValues("Values"), it.getDimensionValues("Categories")]; });
        try { await ctx.sync(); } catch (e2) { dv = s.items.map(function (it) { return [it, it.getDimensionValues("Values"), null]; }); await ctx.sync(); } }
      I.s = dv.map(function (x) { return { nome: x[0].name, v: x[1].value, c: x[2] ? x[2].value : null }; });
      if (/^(Column|Bar|Line)/i.test(String(g.chartType))) {
        try { var va = g.axes.valueAxis, ca = g.axes.categoryAxis; va.load("minimum"); ca.load("reversePlotOrder"); await ctx.sync(); I.min = va.minimum; I.rev = ca.reversePlotOrder; } catch (e) {}
      }
      if (comImagem) { try { var im = g.getImage(560, 315); await ctx.sync(); I.img = im.value; } catch (e) { I.img = null; } }
      return I;
    });
  }
  async function escreveLance(ed) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      ed.forEach(function (x) { ws.getRange(x[0]).values = [[x[1]]]; });
      try { ctx.workbook.application.calculate("Recalculate"); } catch (e) {}
      await ctx.sync();
    });
  }
  async function aoAr(nome, k, n) { // vai para a galeria da fase
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), g = ws.charts.getItemOrNullObject(nome); await ctx.sync(); if (g.isNullObject) return;
      if (k !== 7) { var F = k === 8 ? D.seg : D.f[k], pos = galeria(F, n); g.name = (k === 8 ? "VINHETA" : "NOAR_F" + k + "_" + n) + "_" + Date.now().toString(36); g.setPosition(ws.getRange(pos[0]), ws.getRange(pos[1])); }
      await ctx.sync();
    }).catch(function () {});
  }

  // ============================================================ MAPA DO DESAFIO
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("A FINAL <span>AO VIVO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">📺 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Ginásio da cidade · final do Torneio · TUBARÕES × CARCARÁS</div><div class="fv-balao" id="maq"></div>' +
        '<ol class="passos"><li>A aba ' + ABA + " é a ilha de edição: a súmula do jogo, um bloco por fase.</li>" +
        "<li>O Narrador pede; você monta o gráfico na aba e aperta 🎬 CORTA. O telão do PALCO mostra o SEU gráfico.</li>" +
        "<li>No ar, sai um lance: a súmula muda e o telão tem que mudar junto. Gráfico de valores colados congela.</li>" +
        "<li>Corte errado = chiado no telão e a Produtora pergunta por quê (−5% da fase).</li>" +
        "<li>7 fases. Pista −10. Medalhas: 🥉 150 · 🥈 260 · 🥇 350.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k], N = D.f[k].ped.length;
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + " · " + (x.n || 0) + "/" + N + " no ar" + (x.falhas ? " · chiados " + x.falhas : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #145A32"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🎬" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · A VINHETA DO PLACAR</b><small>vale ' + BONUS + ' pts · depois da fase 7 · um gráfico que se escreve sozinho</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) segredo(); else if (feita(k)) fala1(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Narrador: \"Boa noite, torcida! Começa a FINAL: Tubarões contra Carcarás! E hoje a direção de arte é sua: eu pergunto, você põe o gráfico no telão. Mas atenção: o jogo não para. Se o gráfico não acompanhar o lance, o Brasil inteiro vê!\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 16); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fala1(k) {
    nova(); R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="fv-balao">Produtora: "Esse bloco já foi ao ar. Os gráficos dele estão na galeria da fase, na aba ' + esc(ABA) + '."</div><div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (exemplo resolvido)
  var BRIEF = [null,
    "Narrador: \"Primeiro replay da noite! Quero comparar os jogadores, um por um.\" Produtora: \"Comparar quantidades é com colunas. E o atalho mais rápido da TV é o Alt+F1.\"",
    "Narrador: \"Como o jogo foi mudando?\" Produtora: \"Tempo pede linha. Mas cuidado com a coluna MIN: ela é número, e o Excel adora achar que número é dado.\"",
    "Narrador: \"Vamos às fatias!\" Produtora: \"Pizza é parte de um todo. A súmula tem uma linha TOTAL logo embaixo… e ela não é uma parte.\"",
    "Narrador: \"O ranking da artilharia!\" Produtora: \"Nome comprido deita: barras. Mas repare quem fica no topo quando o gráfico nasce.\"",
    "Narrador: \"Time contra time!\" Produtora: \"Cada COR do gráfico é uma série. O Excel escolhe sozinho o que vira cor; quem manda é o pedido do narrador.\"",
    "Narrador: \"Quem corre mais, faz mais?\" Produtora: \"Uma medida contra a outra: dispersão. Cada jogador vira um ponto. E o Excel sempre acha que o X é a coluna da esquerda.\"",
    "Canal Rival: \"Aqui quem manda na audiência somos nós!\" Produtora: \"Eles estão mentindo com gráfico, ao vivo. Conserte os 5 no ar. Não apague: o público precisa ver o MESMO gráfico ficar honesto.\""];
  function briefing(k) {
    nova(); var ex = EXEMPLO[k];
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + FASES[k].cor + '"><div class="fv-balao' + (k === 7 ? " pr" : "") + '">' + esc(BRIEF[k]) + "</div>" +
      '<div class="tarefa">' + esc(FASES[k].regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido</div><div class="fv-ex">📣 ' + esc(ex[0]) + "\n🎬 " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<ol class="passos"><li>Bloco da fase ' + k + " na aba " + ABA + " (" + D.f[k].ped.length + " pedidos).</li>" +
      "<li>Monte o gráfico na aba e aperte 🎬 CORTA. Um gráfico por pedido" + (k === 7 ? " (aqui: o RIVAL da vez, consertado)" : "") + ".</li>" +
      "<li>No ar, não mexa: sai um lance e o telão tem que acompanhar sozinho.</li></ol>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">📺 ENTRAR NA ILHA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); ilha(k); };
  }

  // ============================================================ A ILHA DE EDIÇÃO (construir) e O CORTE (provar)
  async function ilha(k) {
    var minha = nova(), x = F_(k), F = D.f[k], N = F.ped.length;
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="msg">Ligando as câmeras…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(); await escreveDados(F); if (k === 7) await montaRivais(); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a ilha: ' + esc(e.message) + "</div>"; return; }
    await irPara("B" + F.r);
    if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">📺 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="fv-tv" id="tv"><span class="aovivo">● AO VIVO</span><span class="placa" id="plc"></span><div class="vazio" id="tvv">TELÃO<br>aguardando o seu corte</div><img id="img" style="display:none" alt="gráfico no telão"><div class="gc" id="gc"></div></div>' +
      '<div class="fv-aud"><i id="aud" style="width:0%"></i></div><div class="fv-pedidos" id="peds"></div>' +
      '<div class="fv-pauta" id="pauta"></div><div class="fv-balao" id="bal">Monte o gráfico na aba ' + esc(ABA) + ' e aperte 🎬 CORTA.</div>' +
      '<div class="fv-ctl"><button class="corta" id="bC">🎬 CORTA</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 SÚMULA</button><button class="sec" id="bP">💡 PISTA −' + PISTA + '</button><button class="sec" id="bPu">⏭️ PULAR</button><button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="fv-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "fv-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var d = document.getElementById("log"); if (!d) return; d.style.display = "block"; d.textContent = t + "\n" + d.textContent; }
    function tv(cls, img, gc) {
      var el = document.getElementById("tv"); if (!el) return; el.className = "fv-tv " + (cls || "");
      var im = document.getElementById("img"), vz = document.getElementById("tvv");
      if (img) { im.src = "data:image/png;base64," + img; im.style.display = "block"; vz.style.display = "none"; } else if (img === false) { im.style.display = "none"; vz.style.display = "block"; }
      if (gc != null) { document.getElementById("gc").textContent = gc; if (gc) el.className += " gc-on"; }
      var pl = placarDe(D); document.getElementById("plc").textContent = "TUB " + pl[0] + " × " + pl[1] + " CAR";
    }
    function pauta() {
      var n = x.n || 0, el = document.getElementById("pauta"), pd = document.getElementById("peds");
      if (pd) pd.innerHTML = F.ped.map(function (q, i) { return '<span class="' + (i < n ? "f" : i === n ? "a" : "") + '">' + (i < n ? "✓" : i + 1) + "</span>"; }).join("");
      var au2 = document.getElementById("aud"); if (au2) au2.style.width = Math.round(n / N * 100) + "%";
      if (!el) return;
      if (n >= N) { el.innerHTML = "<b>BLOCO ENCERRADO</b>Todos os pedidos foram ao ar."; return; }
      var q = pergunta(k, F.ped[n], D);
      el.innerHTML = "<b>PEDIDO " + (n + 1) + " DE " + N + (k === 7 ? " · RIVAL " + F.ped[n].rival : "") + "</b>📣 " + esc((k === 7 ? "Produtora: " : "Narrador: ") + "\"" + q.t + "\"") + "<small>🎯 " + esc(q.q) + "</small>";
    }
    tv("", false, ""); pauta();
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara("B" + F.r); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("O Comentarista segurou a transmissão por você (vale 0). Vamos ao próximo bloco.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bC").onclick = corta;
    async function corta() {
      if (ocupado || (x.n || 0) >= N) return; ocupado = true; var bc = document.getElementById("bC"); if (bc) bc.disabled = true;
      try { await corta2(); } catch (e) { fala("A ilha travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; bc = document.getElementById("bC"); if (bc) bc.disabled = (x.n || 0) >= N && !x.venceu;
    }
    async function corta2() {
      var n = x.n || 0, p = F.ped[n], I = await leGrafico(k, p, true);
      if (!vivo(minha)) return;
      var J = julga(k, p, I, D);
      if (!J.ok) {
        x.falhas = (x.falhas || 0) + 1; salva(); chiado(); tv("chiado", I && I.img ? I.img : null, "SINAL PERDIDO");
        fala("Produtora: \"" + J.why + "\"", "pr"); log("📡 chiado no pedido " + (n + 1) + ": " + J.why);
        setTimeout(function () { if (vivo(minha)) tv(""); }, 1400); return;
      }
      // AO VIVO: o lance
      vinheta(); tv("no", I.img, "📺 NO AR · " + pergunta(k, p, D).t);
      fala("🔴 No ar! Não mexa: o jogo continua…", "ok");
      await dorme(1500); if (!vivo(minha)) return;
      var L = lance(k, p, D, sorteLance()); salva();
      apito(); if (/GOOOL/.test(L.txt)) torcida();
      tv("no", null, L.txt); fala("Narrador: \"" + L.txt + "\"", "");
      await escreveLance(L.ed); await dorme(1100); if (!vivo(minha)) return;
      var I2 = await leGrafico(k, p, true); if (!vivo(minha)) return;
      var J2 = julga(k, p, I2, D);
      if (!J2.ok) {
        x.falhas = (x.falhas || 0) + 1; salva(); chiado(); tv("chiado", I.img, "❄️ O TELÃO CONGELOU");
        fala("Produtora: \"O lance aconteceu e o telão não mudou. O gráfico está ligado à súmula ou a números copiados? " + (J2.why && !/Não achei/.test(J2.why) ? "(" + J2.why + ")" : "") + "\"", "pr");
        log("❄️ congelou no pedido " + (n + 1) + " depois de: " + L.txt); setTimeout(function () { if (vivo(minha)) tv(""); }, 1600); return;
      }
      tv("no", I2.img, "✅ O telão acompanhou: " + L.txt);
      await aoAr(I2.nome, k, n + 1);
      x.n = n + 1; salva(); log("✅ pedido " + (n + 1) + " no ar");
      if (x.n >= N) return fim();
      fala("✅ Audiência subindo! Próximo pedido.", "ok"); pauta();
    }
    function fim() {
      x.venceu = true; x.meia = resta() < 0; salva(); torcida(); pauta();
      fala("🏆 Bloco " + k + " no ar sem perder o sinal! (+" + ptsF(k) + " pts)", "ok");
      var bc = document.getElementById("bC"); if (bc) { bc.disabled = false; bc.textContent = k < 7 ? "▶ FASE " + (k + 1) : "🎬 SEGREDO"; bc.onclick = function () { if (k < 7) briefing(k + 1); else segredo(); }; }
    }
    rel();
  }

  // ============================================================ SEGREDO: A VINHETA DO PLACAR
  async function segredo() {
    var minha = nova(), p = D.seg.ped[0];
    R.innerHTML = PALCO.topo("SEGREDO · <span>A VINHETA</span>") + '<div class="msg">Ligando as câmeras…</div>';
    try { await garante(); await escreveDados(D.seg); } catch (e) { return; }
    await irPara("B" + D.seg.r); if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("SEGREDO · <span>A VINHETA</span>") +
      '<div class="caixa entra" style="border-left:6px solid #145A32"><div class="fv-balao ok">Narrador: "Últimos segundos! Quero a vinheta do placar: os gols de cada time por tempo, com o número em cima de cada coluna e o PLACAR no título. E se sair mais um gol, o título muda sozinho, hein!"</div>' +
      '<div class="tarefa">Colunas com a tabela do bloco SEGREDO (uma cor por time) · Rótulos de Dados · título LIGADO a ' + LETREIRO + ' (clique no título, digite = na barra de fórmulas, clique em ' + LETREIRO + ', Enter)</div>' +
      '<div class="fv-tv" id="tv"><span class="aovivo">● AO VIVO</span><div class="vazio" id="tvv">VINHETA</div><img id="img" style="display:none" alt="vinheta"><div class="gc" id="gc"></div></div>' +
      '<div class="fv-balao" id="bal">Monte a vinheta e aperte 🎬 CORTA.</div>' +
      '<div class="fv-ctl"><button class="corta" id="bC">🎬 CORTA</button><button class="sec" id="bM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("bM").onclick = mapa;
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "fv-balao " + (q || ""); b.textContent = t; } }
    function mostra(img, gc, cls) { var el = document.getElementById("tv"); if (!el) return; el.className = "fv-tv " + (cls || "") + (gc ? " gc-on" : ""); if (img) { var im = document.getElementById("img"); im.src = "data:image/png;base64," + img; im.style.display = "block"; document.getElementById("tvv").style.display = "none"; } document.getElementById("gc").textContent = gc || ""; }
    document.getElementById("bC").onclick = async function () {
      if (ocupado || st.bonus != null) return; ocupado = true;
      try {
        D.letreiro = letreiroDe(D);
        var I = await leGrafico(8, p, true), J = julga(8, p, I, D);
        if (!J.ok) { chiado(); mostra(I && I.img, "SINAL PERDIDO", "chiado"); fala("Produtora: \"" + J.why + "\"", "pr"); ocupado = false; return; }
        vinheta(); mostra(I.img, "📺 " + D.letreiro, "no"); fala("🔴 No ar… e o juiz ainda não apitou!", "ok"); await dorme(1500);
        var L = lance(8, p, D, sorteLance()); salva(); D.letreiro = letreiroDe(D);
        await escreveLance(L.ed); torcida(); mostra(null, L.txt, "no"); await dorme(1200);
        var I2 = await leGrafico(8, p, true), J2 = julga(8, p, I2, D);
        if (!vivo(minha)) return;
        if (!J2.ok) { chiado(); mostra(I2 && I2.img, "❄️ O TÍTULO NÃO MUDOU", "chiado"); fala("Produtora: \"Saiu gol e a vinheta ficou com o placar velho. O título foi DIGITADO ou LIGADO à célula " + LETREIRO + "? (" + J2.why + ")\"", "pr"); ocupado = false; return; }
        apito(); setTimeout(apito, 500); mostra(I2.img, "🏁 FIM DE JOGO · " + D.letreiro, "no");
        await aoAr(I2.nome, 8, 1);
        st.bonus = BONUS; salva();
        fala("🎬 SEGREDO DO ENCONTRO: um título ligado a uma célula (=" + LETREIRO + ") se reescreve sozinho, como um placar de TV. +" + BONUS + " pts", "ok");
      } catch (e) { fala("A ilha travou: " + e.message, "pr"); }
      ocupado = false;
    };
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DE JOGO</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "📺") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Diretor da Transmissão." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: qual gráfico do rival enganava mais, e por quê?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "final", modo: "link", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
