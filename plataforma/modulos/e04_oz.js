// PALCO EXCEL · Encontro 04 · DESAFIO A ESTRADA DE TIJOLOS AMARELOS (formato de competição, ao vivo)
// Arquétipo: LABIRINTO / FUGA (inspirado em OZ e no Labirinto de Tubos). O aluno PINTA de AMARELO o caminho da casa 🏠
// até a Cidade das Esmeraldas 💎. Cada terra de Oz esconde o mapa com um truque de FORMATAÇÃO (valor x aparência):
// névoa (;;;), papoulas com decimais escondidos, portas cujo formato mente, relógio que só mostra ####, tijolos falsos (texto).
// A plataforma lê o preenchimento das células, confere se a estrada é válida e se é a MAIS CURTA. Sorteio por aluno.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var rnd = Math.random;
function ent(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function dec(a, b, d) { var p = Math.pow(10, d); return Math.round((a + rnd() * (b - a)) * p) / p; }
function emb(v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; }
var D4 = [[0, 1], [1, 0], [0, -1], [-1, 0]];
var LET = "CDEFGHIJKLMNOPQRSTUVWXYZ".split(""); // coluna da grade: C em diante
function end(r, c) { return LET[c] + r; }

// ---------------------------------------------------------------- o mundo: grade de células
// cada célula: { t: "parede" | "chao" | "papoula" | "falso" | "porta", aberta/mente: porta e o seu formato, v: valor, f: formato, cor: preenchimento, fonte }
function grade(R_, C_, tipo) { var g = []; for (var r = 0; r < R_; r++) { g.push([]); for (var c = 0; c < C_; c++) g[r].push({ t: tipo }); } return g; }
function labirinto(R_, C_, laços) { // labirinto perfeito por busca em profundidade + alguns laços para existir mais de um caminho
  var g = grade(R_, C_, "parede"), pilha = [[1, 1]]; g[1][1].t = "chao";
  while (pilha.length) {
    var p = pilha[pilha.length - 1], viz = emb(D4.slice()).map(function (d) { return [p[0] + 2 * d[0], p[1] + 2 * d[1], d]; })
      .filter(function (q) { return q[0] > 0 && q[1] > 0 && q[0] < R_ - 1 && q[1] < C_ - 1 && g[q[0]][q[1]].t === "parede"; });
    if (!viz.length) { pilha.pop(); continue; }
    var q = viz[0]; g[p[0] + q[2][0]][p[1] + q[2][1]].t = "chao"; g[q[0]][q[1]].t = "chao"; pilha.push([q[0], q[1]]);
  }
  for (var r = 1; r < R_ - 1; r++) for (var c = 1; c < C_ - 1; c++) {
    if (g[r][c].t !== "parede" || rnd() > laços) continue;
    if ((g[r - 1][c].t === "chao" && g[r + 1][c].t === "chao" && g[r][c - 1].t === "parede" && g[r][c + 1].t === "parede") ||
        (g[r][c - 1].t === "chao" && g[r][c + 1].t === "chao" && g[r - 1][c].t === "parede" && g[r + 1][c].t === "parede")) g[r][c].t = "chao";
  }
  return g;
}
function M_(g, S, E, extra) { var m = { g: g, R: g.length, C: g[0].length, S: S, E: E }; for (var k in extra) m[k] = extra[k]; return m; }
function livre(M, r, c) { var x = M.g[r][c]; return x.t !== "parede" && x.t !== "papoula" && x.t !== "falso" && !(x.t === "porta" && !x.aberta); }

// menor caminho (BFS); relógio: só pode ir para hora MAIOR
function menor(M, sem) {
  var ini = { r: M.S[0], c: M.S[1], k: 0 }, vis = {}, fila = [[ini, 0]], key = function (s) { return s.r + "," + s.c + "," + s.k; };
  vis[key(ini)] = 1;
  while (fila.length) {
    var it = fila.shift(), s = it[0];
    if (s.r === M.E[0] && s.c === M.E[1]) return it[1];
    for (var i = 0; i < 4; i++) {
      var r = s.r + D4[i][0], c = s.c + D4[i][1];
      if (r < 0 || c < 0 || r >= M.R || c >= M.C || !livre(M, r, c)) continue;
      var x = M.g[r][c], k = s.k;
      if (M.horas && hora(M, r, c) <= hora(M, s.r, s.c)) continue;
      var n = { r: r, c: c, k: k }; if (vis[key(n)]) continue; vis[key(n)] = 1; fila.push([n, it[1] + 1]);
    }
  }
  return -1;
}
function hora(M, r, c) { if (r === M.S[0] && c === M.S[1]) return -1; if (r === M.E[0] && c === M.E[1]) return 99; return M.g[r][c].h; }
function caminhoBFS(M) { // devolve as células de um menor caminho ignorando portas (para posicionar armadilhas)
  var prev = {}, fila = [M.S], vis = {}; vis[M.S] = 1;
  while (fila.length) { var p = fila.shift(); if (p[0] === M.E[0] && p[1] === M.E[1]) break;
    D4.forEach(function (d) { var r = p[0] + d[0], c = p[1] + d[1]; if (r < 0 || c < 0 || r >= M.R || c >= M.C || vis[[r, c]] || !livre(M, r, c)) return; vis[[r, c]] = 1; prev[[r, c]] = p; fila.push([r, c]); }); }
  var out = [], q = M.E; while (q && !(q[0] === M.S[0] && q[1] === M.S[1])) { out.unshift(q); q = prev[q]; } return out.slice(0, -1);
}

// ---------------------------------------------------------------- as terras de Oz (cada uma: gerar + vestir com formatação)
var CHAO = "#F3E9D2", PAREDE = "#3B5323", NEVOA = "#9AA5B1";
function vestirVisivel(M) { M.g.forEach(function (l) { l.forEach(function (x) { x.cor = x.t === "parede" ? PAREDE : CHAO; x.v = ""; x.f = "General"; }); }); }
var TERRAS = {
  munchkin: function () { var g = labirinto(11, 15, 0.18), M = M_(g, [1, 1], [9, 13]); vestirVisivel(M); return M; },
  floresta: function () { var g = labirinto(11, 15, 0.18), M = M_(g, [1, 1], [9, 13]);
    g.forEach(function (l) { l.forEach(function (x) { x.cor = NEVOA; x.v = x.t === "parede" ? 1 : 0; x.f = ";;;"; }); }); return M; },
  papoulas: function () {
    for (;;) {
      var g = grade(9, 15, "chao"), M = M_(g, [4, 0], [4, 14]);
      g.forEach(function (l, r) { l.forEach(function (x, c) { if (rnd() < 0.42) { x.t = "papoula"; x.v = dec(101, 160, 1); } else x.v = dec(20, 95, 1); }); });
      g[4][0].t = g[4][14].t = "chao";
      var curto = menor(M); if (curto < 0) continue;
      // armadilhas: no caminho mais curto, chão seguro que APARECE como 100 (99,5 a 99,9) ...
      var cam = caminhoBFS(M); emb(cam.slice()).slice(0, 4).forEach(function (p) { g[p[0]][p[1]].v = dec(99.5, 99.9, 1); });
      // ... e papoulas de verdade que também aparecem como 100 (100,0 a 100,4)
      g.forEach(function (l) { l.forEach(function (x) { if (x.t === "papoula" && rnd() < 0.25) x.v = dec(100, 100.4, 1); }); });
      g.forEach(function (l) { l.forEach(function (x) { x.cor = "#FFFFFF"; x.f = "0"; x.fonte = "#7A1F2B"; }); });
      return M;
    } },
  castelo: function () {
    for (;;) {
      var g = labirinto(11, 15, 0.22), M = M_(g, [1, 1], [9, 13]), cam = caminhoBFS(M); if (cam.length < 12) continue;
      var noCam = {}; cam.forEach(function (q) { noCam[q] = 1; });
      // portas no caminho mais curto: abertas, mas metade MENTE e mostra cadeado fechado
      emb(cam.slice()).slice(0, 4).forEach(function (q, i) { var x = g[q[0]][q[1]]; x.t = "porta"; x.aberta = true; x.mente = i % 2 === 0; });
      // portas fora do caminho: fechadas, e algumas MENTEM mostrando cadeado aberto (atalhos falsos)
      var resto = []; g.forEach(function (l, r) { l.forEach(function (x, c) { if (x.t === "chao" && !noCam[[r, c]] && !(r === 1 && c === 1) && !(r === 9 && c === 13)) resto.push([r, c]); }); });
      emb(resto).slice(0, 8).forEach(function (q, i) { var x = g[q[0]][q[1]]; x.t = "porta"; x.aberta = rnd() < 0.4; x.mente = rnd() < 0.6; });
      if (menor(M) < 0) continue;
      vestirVisivel(M);
      g.forEach(function (l) { l.forEach(function (x) { if (x.t === "porta") { x.v = x.aberta ? 1 : 0; x.f = x.mente ? '[=1]"🔒";"🔓"' : '[=1]"🔓";"🔒"'; x.cor = "#EAD9F2"; } }); });
      return M;
    } },
  relogio: function () {
    for (;;) {
      var g = grade(9, 13, "chao"), M = M_(g, [4, 0], [4, 12], { horas: true });
      g.forEach(function (l) { l.forEach(function (x) { x.h = ent(0, 23); }); });
      // garante uma escada de horas crescentes: caminho aleatório da casa até a esmeralda
      var cam = [[4, 1]], r = 4, c = 1;
      while (c < 11) { if (rnd() < 0.35) { var nr = r + (rnd() < 0.5 ? -1 : 1); if (nr >= 0 && nr < 9) { r = nr; cam.push([r, c]); continue; } } c++; cam.push([r, c]); }
      while (r !== 4) { r += r < 4 ? 1 : -1; cam.push([r, 11]); }
      var vis = {}, simples = cam.every(function (q) { if (vis[q]) return false; vis[q] = 1; return true; });
      if (!simples || cam.length > 22) continue;
      var hs = emb(Array.from({ length: 22 }, function (x, i) { return i + 1; })).slice(0, cam.length).sort(function (a, b) { return a - b; });
      cam.forEach(function (q, i) { g[q[0]][q[1]].h = hs[i]; });
      var d = menor(M); if (d < 0) continue;
      g.forEach(function (l) { l.forEach(function (x) { x.v = x.h / 24; x.f = "hh:mm"; x.cor = "#FFF8E6"; x.fonte = "#1F3A5F"; }); });
      return M;
    } },
  falsos: function () {
    for (;;) {
      var g = labirinto(11, 15, 0.25), M = M_(g, [1, 1], [9, 13]), cam = caminhoBFS(M);
      emb(cam.slice()).slice(0, 3).forEach(function (p) { g[p[0]][p[1]].t = "falso"; });
      g.forEach(function (l) { l.forEach(function (x) { if (x.t !== "parede" && rnd() < 0.12) x.t = "falso"; }); });
      g[1][1].t = g[9][13].t = "chao";
      if (menor(M) < 0) continue;
      vestirVisivel(M);
      g.forEach(function (l) { l.forEach(function (x) { if (x.t === "chao") x.v = ent(1, 9); if (x.t === "falso") { x.v = String(ent(1, 9)); x.f = "@"; } x.alinha = "Center"; }); });
      return M;
    } },
  esmeralda: function () {
    for (;;) {
      var g = labirinto(13, 17, 0.22), M = M_(g, [1, 1], [11, 15]);
      g.forEach(function (l) { l.forEach(function (x) { if (x.t === "chao" && rnd() < 0.18) x.t = "papoula"; }); });
      g[1][1].t = g[11][15].t = "chao";
      var cam = caminhoBFS(M); if (cam.length < 10 || menor(M) < 0) continue;
      var pt = cam[Math.floor(cam.length * 0.6)]; g[pt[0]][pt[1]].t = "porta"; g[pt[0]][pt[1]].aberta = true; g[pt[0]][pt[1]].mente = true;
      g.forEach(function (l, r) { l.forEach(function (x, c) { if (x.t === "chao" && rnd() < 0.06) { x.t = "porta"; x.aberta = false; x.mente = rnd() < 0.7; } }); });
      g[1][1].t = g[11][15].t = "chao";
      if (menor(M) < 0) { continue; }
      emb(caminhoBFS(M).filter(function (p) { return g[p[0]][p[1]].t === "chao"; })).slice(0, 3).forEach(function (p) { g[p[0]][p[1]].v = dec(99.5, 99.9, 1); });
      g.forEach(function (l) { l.forEach(function (x) {
        if (x.t === "parede") x.v = "#"; else if (x.t === "papoula") x.v = rnd() < 0.3 ? dec(100, 100.4, 1) : dec(101, 150, 1);
        else if (x.t === "porta") x.v = x.aberta ? 1 : 0; else if (x.v == null) x.v = dec(20, 95, 1);
        x.f = x.t === "porta" ? (x.mente ? '[=1]"🔒";"🔓"' : '[=1]"🔓";"🔒"') : ";;;"; x.cor = "#CFE8D5"; x.fonte = "#1B1B1B"; }); });
      return M;
    } }
};
var NIVEIS = [null,
  { nome: "A TERRA DOS MUNCHKINS", terra: "munchkin", np: 2, pts: 4, cor: "#2E9E5B",
    txt: "Pinte de AMARELO a estrada de tijolos da casa 🏠 até a esmeralda 💎. Só pelo chão claro, nunca pelas árvores. Vale mais a estrada MAIS CURTA.",
    dica: "Qualquer amarelo serve. Conte os passos antes de pintar: existe um atalho?" },
  { nome: "A FLORESTA DA NÉVOA", terra: "floresta", np: 2, pts: 5, cor: "#5B6B7A",
    txt: "A névoa cobriu tudo: o mapa ainda está aí, mas um FORMATO esconde cada valor. Árvore vale 1, chão vale 0.",
    dica: "Se o valor existe mas não aparece, o problema é a aparência. Que atalho devolve uma célula ao formato Geral?" },
  { nome: "O CAMPO DE PAPOULAS", terra: "papoulas", np: 2, pts: 6, cor: "#A0442F",
    txt: "Papoula é toda célula com perfume de 100 ou mais: quem pisa dorme para sempre. O campo mostra os números SEM casas decimais.",
    dica: "Um 100 que você VÊ é 100 de verdade? Mostre uma casa decimal antes de decidir onde pisar." },
  { nome: "O CASTELO DA BRUXA", terra: "castelo", np: 2, pts: 7, cor: "#5B2C83",
    txt: "As portas mostram 🔓 ou 🔒, mas a bruxa enfeitiçou alguns FORMATOS: há portas que mentem. A verdade está no VALOR: 1 = aberta, 0 = fechada.",
    dica: "O que a célula MOSTRA e o que ela GUARDA são a mesma coisa? Onde você vê o valor de verdade de uma célula?" },
  { nome: "A PONTE DO HOMEM DE LATA", terra: "relogio", np: 2, pts: 8, cor: "#1F3A5F",
    txt: "Cada tijolo guarda uma HORA. O Homem de Lata enferruja se voltar no tempo: cada passo precisa ir para uma hora MAIOR que a do tijolo anterior. A coluna estreita só mostra ####.",
    dica: "Qual formato mostra só a hora (sem os minutos) e cabe na coluna? Depois, procure uma escada de horas crescentes." },
  { nome: "OS TIJOLOS FALSOS", terra: "falsos", np: 2, pts: 9, cor: "#B5651D",
    txt: "Alguns tijolos são de mentira: parecem número, mas são TEXTO. Pise só nos números de verdade. A bruxa centralizou tudo para ninguém perceber.",
    dica: "Sem alinhamento, para que lado o Excel encosta um número? E um texto? Tem mais alguma marquinha no canto da célula?" },
  { nome: "A CIDADE DAS ESMERALDAS", terra: "esmeralda", np: 1, pts: 12, cor: "#0B6E6E",
    txt: "A última muralha: tudo escondido. # é muro, perfume de 100 ou mais é papoula, e as portas podem mentir (1 = aberta). Revele, pense e pinte.",
    dica: "Revele os valores primeiro. Depois resolva um perigo de cada vez: muros, papoulas (com decimais!) e portas." }];
var TOTAL = NIVEIS.reduce(function (s, n) { return s + (n ? n.pts * n.np : 0); }, 0); // 90
var MEDALHAS = [[75, "🥇 OURO", 3], [55, "🥈 PRATA", 2], [30, "🥉 BRONZE", 1]];
var DURACAO = 60 * 60;
function amarelo(c) { var m = /^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/i.exec(String(c || "")); if (!m) return false; var r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16); return r > 200 && g > 170 && b < 140; }

// confere a estrada pintada: precisa ser UMA linha da casa até a esmeralda, sem passar por perigo, respeitando chaves e horas
function confere(M, pint) {
  var S = M.S, E = M.E, P = {}, n = 0;
  pint.forEach(function (l, r) { l.forEach(function (on, c) { if (on || (r === S[0] && c === S[1]) || (r === E[0] && c === E[1])) { P[r + "," + c] = 1; n++; } }); });
  if (n <= 2) return { ok: false, passos: 0, msg: "Pinte de amarelo os tijolos entre 🏠 e 💎." };
  var viz = function (r, c) { return D4.map(function (d) { return [r + d[0], c + d[1]]; }).filter(function (q) { return P[q[0] + "," + q[1]]; }); };
  for (var key in P) { var rc = key.split(",").map(Number), x = M.g[rc[0]][rc[1]];
    if (x.t === "parede") return { ok: false, msg: "Tem tijolo pintado em cima de um muro/árvore (" + end(M.g0 + rc[0], rc[1]) + ")." };
    if (x.t === "papoula") return { ok: false, msg: "A estrada passa por uma papoula (" + end(M.g0 + rc[0], rc[1]) + ")... zzz." };
    if (x.t === "porta" && !x.aberta) return { ok: false, msg: "A porta em " + end(M.g0 + rc[0], rc[1]) + " está FECHADA de verdade (valor 0), mesmo que pareça aberta." };
    if (x.t === "falso") return { ok: false, msg: "Tijolo falso em " + end(M.g0 + rc[0], rc[1]) + ": ele parece número, mas é texto." };
    var g = viz(rc[0], rc[1]).length, ponta = (rc[0] === S[0] && rc[1] === S[1]) || (rc[0] === E[0] && rc[1] === E[1]);
    if (ponta ? g !== 1 : g !== 2) return { ok: false, msg: g > 2 ? "A estrada se divide em " + end(M.g0 + rc[0], rc[1]) + ": deixe uma linha só." : "A estrada está interrompida perto de " + end(M.g0 + rc[0], rc[1]) + "." };
  }
  var cur = S, ant = null, k = 0, passos = 0;
  while (!(cur[0] === E[0] && cur[1] === E[1])) {
    var prox = viz(cur[0], cur[1]).filter(function (q) { return !ant || q[0] !== ant[0] || q[1] !== ant[1]; })[0];
    if (!prox) return { ok: false, msg: "A estrada não chega até 💎." };
    var y = M.g[prox[0]][prox[1]];
    if (M.horas && hora(M, prox[0], prox[1]) <= hora(M, cur[0], cur[1])) return { ok: false, msg: "Em " + end(M.g0 + prox[0], prox[1]) + " a hora não aumenta: o Homem de Lata enferrujou." };
    ant = cur; cur = prox; passos++;
    if (passos > 400) break;
  }
  if (passos + 1 !== n) return { ok: false, msg: "Sobrou tijolo pintado fora da estrada." };
  return { ok: true, passos: passos };
}

return function oz(c) {
  var U = PALCO.S.usuario, CH = "palco_oz_" + U, st = { inicio: 0, res: {}, dicas: {} };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = s0; } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }

  rnd = gerador(semente("OZ|" + U));
  var MUNDO = [null];
  for (var k = 1; k <= 7; k++) {
    var lista = [], lin = 5;
    for (var i = 0; i < NIVEIS[k].np; i++) { var M = TERRAS[NIVEIS[k].terra](); M.curto = menor(M); M.base = lin; M.g0 = lin + 3; lin += M.R + 6; lista.push(M); }
    MUNDO.push(lista);
  }
  function pts() { return Object.keys(st.res).reduce(function (s, x) { return s + st.res[x]; }, 0); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feitos(k) { return MUNDO[k].filter(function (M, i) { return st.res[k + "-" + i] != null; }).length; }
  function aberto(k) { return k === 1 || feitos(k - 1) > 0 || !!(PALCO.livre && PALCO.livre()); }

  // ============================================================ MAPA DE OZ
  function mapa() {
    PALCO.paraTudo();
    var p = pts(), m = medalha(p);
    var h = PALCO.topo("A ESTRADA <span>DE TIJOLOS AMARELOS</span>") +
      '<div class="topo"><div class="sub" style="margin:0">💎 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.round(p / TOTAL * 100) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Um tornado te jogou em Oz</div><div class="tarefa" style="font-size:15px">Para voltar para casa, você precisa chegar à Cidade das Esmeraldas. ' +
        "Em cada terra de Oz, PINTE DE AMARELO a estrada de tijolos da casa 🏠 até a esmeralda 💎. Mas cada terra esconde o mapa com um truque de formatação.</div>" +
        '<ol class="passos"><li>A estrada é uma linha só, sem bifurcação. Estrada válida vale 60% dos pontos; a MAIS CURTA vale 100%.</li>' +
        "<li>Nunca altere os valores: só a aparência (e o amarelo da estrada).</li><li>Medalhas: 🥉 30 · 🥈 55 · 🥇 75 pontos. Você tem 60 minutos.</li><li>Cada aluno recebe um Oz diferente.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var N = NIVEIS[k], f = feitos(k), ab = aberto(k);
      h += '<div class="etapa ' + (f === N.np ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + N.cor + '"><div class="ic">' + (f === N.np ? "✅" : ab ? "🧭" : "🔒") + "</div>" +
        '<div class="tx"><b>' + k + " · " + N.nome + "</b><small>" + N.np + " mapa" + (N.np > 1 ? "s" : "") + " · até " + N.pts + " pts cada</small></div><div class=\"estado\">" + f + "/" + N.np + "</div></div>";
    }
    h += '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { terra(+el.dataset.k); }; });
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ MONTA A ABA DA TERRA
  function faixa(M) { return LET[0] + M.g0 + ":" + LET[M.C - 1] + (M.g0 + M.R - 1); }
  async function monta(k) {
    var nome = "OZ " + k, N = NIVEIS[k];
    await PALCO.aba(nome);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(nome);
      ws.showGridlines = false;
      ws.getRange("A:B").format.columnWidth = 14; ws.getRange("C:S").format.columnWidth = 22;
      ws.getRange("B1:Z3").format.fill.color = "#0B3D2E";
      ws.getRange("C1").values = [["💎 A ESTRADA DE TIJOLOS AMARELOS · " + k + " · " + N.nome]]; ws.getRange("C1").format.font.size = 16; ws.getRange("C1").format.font.bold = true; ws.getRange("C1").format.font.color = "#FFD966";
      ws.getRange("1:1").format.rowHeight = 28;
      ws.getRange("C2").values = [[N.txt]]; ws.getRange("C2").format.font.color = "#F3E9D2";
      ws.getRange("C3").values = [["Pinte a estrada com Cor de Preenchimento AMARELA. Não altere valores. 🏠 = início · 💎 = fim."]]; ws.getRange("C3").format.font.color = "#9FD3B5"; ws.getRange("C3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      MUNDO[k].forEach(function (M, i) {
        var ban = ws.getRange("B" + M.base + ":Z" + M.base);
        ban.values = [["🧭 MAPA " + (i + 1) + " · " + N.nome].concat(Array(24).fill(""))];
        ban.format.fill.color = N.cor; ban.format.font.color = "#FFFFFF"; ban.format.font.bold = true; ban.format.rowHeight = 22;
        var rg = ws.getRange(faixa(M));
        rg.numberFormat = M.g.map(function (l, r) { return l.map(function (x, c) { return ((r === M.S[0] && c === M.S[1]) || (r === M.E[0] && c === M.E[1])) ? "General" : (x.f || "General"); }); });
        rg.values = M.g.map(function (l, r) { return l.map(function (x, c) { return (r === M.S[0] && c === M.S[1]) ? "🏠" : (r === M.E[0] && c === M.E[1]) ? "💎" : (x.v == null ? "" : x.v); }); });
        rg.format.font.size = 8; rg.format.horizontalAlignment = "Center"; rg.format.verticalAlignment = "Center"; rg.format.font.name = "Segoe UI";
        ws.getRange(M.g0 + ":" + (M.g0 + M.R - 1)).format.rowHeight = 20;
        M.g.forEach(function (l, r) { l.forEach(function (x, c) {
          var cel = ws.getRange(LET[c] + (M.g0 + r));
          cel.format.fill.color = x.cor || CHAO; if (x.fonte) cel.format.font.color = x.fonte;
          if (x.alinha) cel.format.horizontalAlignment = x.alinha;
        }); });
        var S = ws.getRange(LET[M.S[1]] + (M.g0 + M.S[0])), E = ws.getRange(LET[M.E[1]] + (M.g0 + M.E[0]));
        S.format.fill.color = "#FFFFFF"; E.format.fill.color = "#FFFFFF"; S.format.font.size = 11; E.format.font.size = 11;
        var b = rg.format.borders;
        ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (q) { var x = b.getItem(q); x.style = "Continuous"; x.color = "#1B1B1B"; x.weight = "Thick"; });
        ["InsideHorizontal", "InsideVertical"].forEach(function (q) { var x = b.getItem(q); x.style = "Continuous"; x.color = "#D8CCB0"; });
      });
      ws.getRange("C" + MUNDO[k][0].base).select();
      await ctx.sync();
    });
  }

  // ============================================================ TELA DA TERRA (estrada ao vivo)
  function desenha(cv, M, pint, visivel) {
    var x = cv.getContext("2d"), s = Math.floor(cv.width / M.C);
    cv.height = s * M.R; x.fillStyle = "#0B3D2E"; x.fillRect(0, 0, cv.width, cv.height);
    for (var r = 0; r < M.R; r++) for (var c = 0; c < M.C; c++) {
      var g = M.g[r][c], cor = "#24493B";
      if (visivel && g.t === "parede") cor = "#14281F"; else if (visivel) cor = "#E9DFC6";
      if (pint[r] && pint[r][c]) cor = "#FFD24A";
      x.fillStyle = cor; x.fillRect(c * s + 1, r * s + 1, s - 2, s - 2);
    }
    x.font = (s - 2) + "px Segoe UI Emoji"; x.textBaseline = "top";
    x.fillText("🏠", M.S[1] * s, M.S[0] * s); x.fillText("💎", M.E[1] * s, M.E[0] * s);
  }
  async function terra(k) {
    PALCO.paraTudo();
    var N = NIVEIS[k], visivel = k === 1 || k === 4 || k === 6;
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo(k + " · <span>" + esc(N.nome) + "</span>") + '<div class="msg">Abrindo o mapa na aba OZ ' + k + "...</div>";
    try {
      var existe = await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("OZ " + k); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; });
      if (!existe) await monta(k);
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var h = PALCO.topo(k + " · <span>" + esc(N.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">até ' + N.pts + ' pts por mapa</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + N.cor + '"><div class="tarefa" style="font-size:14px">' + esc(N.txt) + "</div>" +
      '<div class="dica" id="dz" style="margin-top:8px;display:' + (st.dicas[k] ? "" : "none") + '">💡 ' + esc(N.dica) + "</div></div>";
    MUNDO[k].forEach(function (M, i) {
      var key = k + "-" + i, ok = st.res[key] != null;
      h += '<div class="caixa" style="position:relative"><div class="etiq">Mapa ' + (i + 1) + (ok ? " · ✅ +" + st.res[key] + " pts" : "") + "</div>" +
        '<canvas id="cv' + i + '" width="300" style="width:100%;max-width:340px;border-radius:6px;display:block;margin:6px 0"></canvas>' +
        '<div class="msg" id="ms' + i + '">Pinte a estrada na planilha...</div>' +
        (ok ? "" : '<div class="linha"><button id="bt' + i + '" disabled>ENTREGAR ESTA ESTRADA</button></div>') +
        '<div class="linha" style="margin-top:6px"><button class="sec" id="go' + i + '">IR AO MAPA NA PLANILHA</button></div><div class="estrelas" id="es' + i + '"></div></div>';
    });
    h += '<div class="linha"><button class="sec" id="btM">◄ OZ</button><button class="sec" id="btD"' + (st.dicas[k] ? " disabled" : "") + '>💡 PISTA (−1 pt)</button><button class="sec" id="btR">↺ REMONTAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btD").onclick = function () { st.dicas[k] = 1; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btR").onclick = async function () { this.disabled = true; await monta(k); terra(k); };
    var ult = MUNDO[k].map(function () { return null; });
    MUNDO[k].forEach(function (M, i) {
      document.getElementById("go" + i).onclick = function () { Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem("OZ " + k); ws.activate(); ws.getRange("C" + M.base).select(); await ctx.sync(); }); };
      var bt = document.getElementById("bt" + i); if (!bt) return;
      bt.onclick = function () {
        var res = ult[i]; if (!res || !res.ok) return;
        var curto = res.passos === M.curto, p = Math.round(N.pts * (curto ? 1 : 0.6)) - (st.dicas[k] ? 1 : 0);
        if (resta() <= 0) p = Math.ceil(p / 2); p = Math.max(1, p);
        st.res[k + "-" + i] = p; salva(); PALCO.som("fim");
        PALCO.celebra(document.getElementById("es" + i), (curto ? "💎 " : "🧱 ") + "+" + p, 1300);
        Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem("OZ " + k), ban = ws.getRange("B" + M.base + ":Z" + M.base);
          ban.format.fill.color = "#2E9E5B"; ws.getRange("B" + M.base).values = [["✅ MAPA " + (i + 1) + " · estrada de " + res.passos + " passos" + (curto ? " (a mais curta!)" : "") + " · +" + p + " pts"]]; await ctx.sync(); }).catch(function () {});
        setTimeout(function () { terra(k); }, 1400);
      };
    });
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("OZ " + k);
        var ps = MUNDO[k].map(function (M) { return ws.getRange(faixa(M)).getCellProperties({ format: { fill: { color: true } } }); });
        await ctx.sync();
        ps.forEach(function (p, i) {
          var M = MUNDO[k][i], pint = p.value.map(function (l) { return l.map(function (x) { return amarelo(x.format.fill.color); }); });
          var cv = document.getElementById("cv" + i); if (cv) desenha(cv, M, pint, visivel);
          var res = confere(M, pint); ult[i] = res;
          var ms = document.getElementById("ms" + i), bt = document.getElementById("bt" + i);
          if (ms) { if (res.ok) { ms.className = "msg ok"; ms.textContent = "Estrada válida: " + res.passos + " passos. " + (res.passos === M.curto ? "É a mais curta! 💎" : "Existe uma estrada mais curta (vale 60% se entregar assim)."); }
            else { ms.className = "msg"; ms.textContent = res.msg; } }
          if (bt) bt.disabled = !res.ok;
        });
      });
    }, 1500);
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    PALCO.paraTudo();
    var p = pts(), m = medalha(p), n = Object.keys(st.res).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("DE VOLTA <span>PARA CASA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🏠") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + n + '/13</b><small>MAPAS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (30 - p) + " pontos para o bronze.") + " Na reflexão: em que terra a APARÊNCIA quase te fez pisar errado?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR A OZ</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "layout", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "oz", pontos: p, mapas: st.res, dicas: Object.keys(st.dicas) } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
