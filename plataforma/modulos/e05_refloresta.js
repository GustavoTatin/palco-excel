// PALCO EXCEL · Encontro 05 · Desafio REFLORESTA: O DRONE COLIBRI
// Arquétipo: CRESCIMENTO POR CÓPIA. O aluno escreve a regra da espécie numa muda e espalha
// a fórmula pela clareira (alça, Ctrl+D, Ctrl+Enter). O PALCO pinta cada muda ao vivo e a CHUVA
// (troca da umidade) prova que a floresta é feita de fórmulas. Sem célula de resposta.
// Especificação: desafio-e05-refloresta.md (projeto). Carregado por e05.js (etapa "desafio").
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ------------------------------------------------------------ sorteio
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}

// ------------------------------------------------------------ endereços
function colL(n) { var s = ""; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
function ad(r, c) { return colL(c) + r; }
function faixa(r1, c1, r2, c2) { return ad(r1, c1) + ":" + ad(r2, c2); }
// R1C1 (relativo ou absoluto) -> A1, a partir da célula (r, c)
function deR1C1(f, r, c) {
  return String(f).replace(/R(\[-?\d+\]|\d+)?C(\[-?\d+\]|\d+)?/g, function (m, a, b) {
    function p(x, base) { if (x == null) return base; if (x.charAt(0) === "[") return base + parseInt(x.slice(1), 10); return parseInt(x, 10); }
    return ad(p(a, r), p(b, c));
  });
}
function eFormula(f) { return typeof f === "string" && f.charAt(0) === "="; }
function temRef(f) { f = String(f == null ? "" : f); return f.charAt(0) === "=" && /\$?[A-Z]{1,3}\$?\d+/.test(f.replace(/"[^"]*"/g, "")); }
function mesmaF(a, b) { return String(a || "").replace(/\s|\$/g, "").toUpperCase() === String(b || "").replace(/\s|\$/g, "").toUpperCase(); }
function perto(a, b) { return typeof a === "number" && typeof b === "number" && isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); }

// ------------------------------------------------------------ regras das mudas (o que cada célula deve valer)
// tipos: soma (ref + arg) · mul (ref × arg) · div (ref ÷ arg) · la (esquerda + acima) · med ((esq + acima) ÷ 2)
// cat (ref & arg) · pref (arg & ref) · pot (ref ^ arg) · sum (soma das refs) · razao (ref1 ÷ ref2) · dado (número fixo)
function calc(cel, V) {
  var x = cel.refs.map(function (d) { var l = V[cel.r + d[0] - 1]; return l ? l[cel.c + d[1] - 1] : ""; });
  var num = x.every(function (v) { return typeof v === "number"; });
  switch (cel.k) {
    case "soma": return num ? x[0] + cel.arg : NaN;
    case "mul": return num ? x[0] * cel.arg : NaN;
    case "div": return num ? x[0] / cel.arg : NaN;
    case "la": return num ? x[0] + x[1] : NaN;
    case "med": return num ? (x[0] + x[1]) / 2 : NaN;
    case "cat": return String(x[0]) + cel.arg;
    case "pref": return cel.arg + String(x[0]);
    case "pot": return num ? Math.pow(x[0], cel.arg) : NaN;
    case "sum": return x.reduce(function (s, v) { return s + (typeof v === "number" ? v : 0); }, 0);
    case "razao": return num && x[1] !== 0 ? x[0] / x[1] : NaN;
    case "dado": return cel.esp;
  }
  return NaN;
}
// estado de uma muda: vazia · ok · errada · plastico · erro (e "alta" para ####)
function julgaCel(cel, f, v, tipo, txt, V) {
  if (cel.k === "dado") {
    if (v === "" || v == null) return "vazia";
    if (tipo === "Error") return "erro";
    return perto(v, cel.esp) ? "ok" : "errada";
  }
  if (f === "" || f == null) return "vazia";
  if (tipo === "Error") return "erro";
  if (!temRef(f)) return "plastico";
  if (cel.exige && !cel.exige.test(String(f))) return "errada";
  var e = calc(cel, V);
  var ok = typeof e === "string" ? v === e : perto(v, e);
  if (!ok) return "errada";
  if (cel.largo && /^#+$/.test(String(txt || "").trim())) return "alta";
  return "ok";
}

// ------------------------------------------------------------ as 7 fases
var FASES = [null,
  { nome: "SEMEAR", ic: "🌱", cor: "#6DBE5C", regra: "Cada muda = a muda da ESQUERDA + o número da placa.",
    exemplo: "Na fileira EXEMPLO, a muda E6 tem =D6+2. Escreva a primeira muda, aperte Enter e arraste a ALÇA (o quadradinho do canto) até o fim da fileira.",
    teclas: ["= e clique à esquerda", "+3 e Enter", "alça →"], cmd: "= · + e − · clicar na célula · alça", min: 7,
    pista: "A muda da esquerda já existe. Em vez de digitar o número dela, CLIQUE nela depois do =. Depois de uma muda certa, a alça leva a regra para as outras: cada cópia olha para a SUA esquerda." },
  { nome: "A ENCOSTA", ic: "⛰️", cor: "#4C9A6A", regra: "Cada degrau = o degrau de CIMA × ou ÷ o número da placa.",
    exemplo: "Na coluna EXEMPLO, C9 tem =C8*2. Escreva o primeiro degrau, selecione do primeiro até o fim da coluna e aperte Ctrl+D.",
    teclas: ["= e clique em cima", "*2 e Enter", "selecionar a coluna", "Ctrl", "D"], cmd: "* e / · Ctrl+D", min: 7,
    pista: "O × do Excel é * e o ÷ é /. Ctrl+D copia a PRIMEIRA célula da seleção para baixo: selecione do degrau que tem a fórmula até o último degrau vazio." },
  { nome: "A CLAREIRA", ic: "🌳", cor: "#2E8B3E", regra: "Cada muda = a muda da ESQUERDA + a muda de CIMA.",
    exemplo: "Na clareira EXEMPLO, cada muda tem =esquerda+acima. Selecione a clareira inteira (só o solo marrom), escreva a fórmula da primeira e aperte Ctrl+Enter: ela vai para todas de uma vez.",
    teclas: ["selecionar a clareira", "=esquerda+acima", "Ctrl", "Enter"], cmd: "Ctrl+Enter num bloco", min: 9,
    pista: "Com a clareira selecionada, a célula branca (a ativa) é a primeira. A fórmula que você escreve é para ELA: quem está à esquerda dela? E acima? O Ctrl+Enter ajusta o endereço para cada muda." },
  { nome: "A NÉVOA", ic: "🌫️", cor: "#7A8FA6", regra: "Cada muda = a MÉDIA da muda da esquerda e da muda de cima.",
    exemplo: "Na clareira EXEMPLO: =(esquerda+acima)/2. Sem parênteses, o Excel divide antes de somar e a clareira pega fogo. As clareiras do VIZINHO já estão plantadas errado: F2 mostra as cores, conserte e espalhe de novo.",
    teclas: ["F2", "=(esquerda+acima)/2", "Ctrl", "Enter"], cmd: "parênteses · F2", min: 12,
    pista: "Teste numa célula vazia: =2+4/2 dá 4, não 3. O Excel faz ( ) → ^ → * e / → + e −. O que precisa ficar junto ANTES de dividir? No vizinho, aperte F2: a caixa colorida está em volta da muda certa?" },
  { nome: "O CIPÓ E A COPA", ic: "🌿", cor: "#8A6D3B", regra: "& cola o VALOR guardado; ^ eleva: copa = tronco^2 e raiz = copa^(1/2).",
    exemplo: "No cipó EXEMPLO, E6 tem =D6&\"~\" (o texto vai entre aspas). Nas placas da trilha, a placa mostra 007, mas o & cola o que está GUARDADO.",
    teclas: ["=esquerda&\"~\"", "alça", "=acima^(1/2)"], cmd: "& · ^", min: 11,
    pista: "Clique numa placa 007 e olhe a barra de fórmulas: o que está guardado? É isso que o & cola. Na raiz, =D30^1/2 faz a potência 1 e depois divide por 2: a fração do expoente precisa de parênteses." },
  { nome: "A COLHEITA", ic: "🧺", cor: "#C98A2B", regra: "Some cada clareira com Alt+= e troque as mudas de PLÁSTICO (número digitado) por fórmula.",
    exemplo: "Na clareira EXEMPLO, os TOTAIS já têm =SOMA. Selecione as mudas + a linha e a coluna vazias de TOTAL (sem a umidade azul) e aperte Alt+=. Ctrl+' mostra o que cada célula guarda: muda de plástico aparece como número.",
    teclas: ["Ctrl", "'", "selecionar mudas + borda", "Alt", "="], cmd: "Alt+= · Ctrl+'", min: 9, chuvaManual: true,
    pista: "Ctrl+' de novo volta ao normal. Muda viva mostra =C7+D6; muda de plástico mostra só o número, igual ao resultado. A chuva desmascara o plástico, mas aí ele não vale mais ponto: ache antes." },
  { nome: "A TEMPESTADE", ic: "⛈️", cor: "#5B2C83", regra: "Leia o erro antes de mexer: conserte o DADO ou a LARGURA, não a fórmula. A clareira final junta tudo.",
    exemplo: "#DIV/0! = dividiu por vazio (o bilhete da Tainá diz quantas mudas faltam). #VALOR! = conta com texto (\"12 un\"). #### = o número não cabe (duplo clique na divisa da coluna). Final: =esquerda+acima e Alt+=.",
    teclas: ["ler o erro", "Ctrl", "U", "duplo clique na divisa", "Alt", "="], cmd: "#DIV/0! · #VALOR! · #### · tudo", min: 9,
    pista: "Não apague a fórmula da rega: ela está certa. #DIV/0!: quem é o divisor? Está vazio. #VALOR!: o Excel não faz conta com \"12 un\" (Ctrl+U troca \" un\" por nada). ####: alargue a coluna." }];

var PTS = [0, 2, 2, 3, 3, 3, 3, 3], RAIO = 1, VITORIA = 10, SEM_FOGO = 5, PISTA = 5, PLAST = 2, BONUS = 20, BONUS_ERRO = 5, DURACAO = 60 * 60;
var ABA = function (k) { return "SERRA " + k + " E05"; };
var SOLO = 6; // primeira linha dos itens

// ---------- geradores de cada fase: devolvem { itens, ops } (funções puras, usadas pelo PALCO e pelos testes)
// op: { a: endereço, v: valores } | { a, f: fórmulas R1C1 } | { a, nf } | { a, cor, fonte, neg, tam } | { col, larg } | { lin, alt }
function base(k, ops) {
  var F = FASES[k];
  ops.push({ col: "A:A", larg: 10 }, { col: "B:B", larg: 74 }, { col: "C:AE", larg: 40 });
  ops.push({ a: "B1", v: [["🌎 SERRA VERDE · FASE " + k + " · " + F.nome]] }, { a: "B1", tam: 16, neg: true, fonte: "#1F4D1A" });
  ops.push({ a: "B2", v: [["📜 REGRA: " + F.regra]] }, { a: "B2", neg: true, fonte: "#5B3A1A" });
  ops.push({ a: "B3", v: [["✍️ " + F.exemplo]] }, { a: "B3", fonte: "#444444" });
  ops.push({ a: "B4", v: [["💧 umidade · 🪧 placa · marrom = solo para plantar · verde = muda viva · laranja = queimada (regra errada) · cinza = plástico (número digitado) · preto = erro"]] }, { a: "B4", fonte: "#777777", tam: 9 });
}
var C_AGUA = "#9CCBE6", C_PLACA = "#8C6239", C_SOLO = "#C8B08A", C_ROT = "#EFE6D2";
function semear(ops, r, c, v, nf) { ops.push({ a: ad(r, c), v: [[v]] }, { a: ad(r, c), cor: C_AGUA, fonte: "#0B3D5C", neg: true }); if (nf) ops.push({ a: ad(r, c), nf: [[nf]] }); }
function placa(ops, r, c, t) { ops.push({ a: ad(r, c), v: [[t]] }, { a: ad(r, c), cor: C_PLACA, fonte: "#FFFFFF", neg: true }); }
function rotulo(ops, r, c, t, cor) { ops.push({ a: ad(r, c), v: [[t]] }, { a: ad(r, c), fonte: cor || "#2E8B3E", neg: true, tam: 9 }); }
function preF(ops, r, c, f) { ops.push({ a: ad(r, c), f: [[f]] }); }

// semente da chuva: a disposição (regras, tamanhos) vem de S1; os valores de umidade vêm de S2 (muda a cada chuva)
function gera(k, usuario, chuva) {
  var S1 = Sorte("REFLORESTA|" + usuario + "|" + k), S2 = Sorte("REFLORESTA|" + usuario + "|" + k + "|chuva" + (chuva || 0)), ops = [], itens = [];
  base(k, ops);
  function item(o) { o.id = itens.length; o.cel = o.cel || []; itens.push(o); return o; }
  function linhaF(it, r, c0, n, k2, arg, refs, pre) { for (var j = 0; j < n; j++) { it.cel.push({ r: r, c: c0 + j, k: k2, arg: arg, refs: refs }); if (pre) preF(ops, r, c0 + j, pre); } }
  if (k === 1) {
    var regras1 = [["+", 2]], cand = [["+", 1], ["+", 2], ["+", 3], ["+", 4], ["+", 5], ["-", 1], ["-", 2], ["-", 3]];
    for (var i = 1; i <= 12; i++) regras1.push(S1.um(cand));
    regras1.forEach(function (g, i) {
      var r = SOLO + 2 * i, d = g[0] === "+" ? g[1] : -g[1];
      var sem = i === 0 ? 1 : d > 0 ? S2.ent(0, 20) : 10 * g[1] + S2.ent(5, 30);
      placa(ops, r, 2, "🪧 " + (d > 0 ? "+" : "−") + g[1]); semear(ops, r, 3, sem);
      var it = item({ nome: i === 0 ? "Exemplo" : "Fileira " + i, ex: i === 0, lotes: 2, pts: PTS[1], sementes: [{ r: r, c: 3, kind: d > 0 ? "mais" : "menos", g: g[1] }] });
      linhaF(it, r, 4, 10, "soma", d, [[0, -1]], i === 0 ? "=RC[-1]+" + g[1] : null);
      if (i === 0) rotulo(ops, r, 14, "← EXEMPLO: clique em E6 e aperte F2");
    });
  }
  if (k === 2) {
    var cand2 = [["*", 2], ["*", 2], ["/", 2], ["/", 2], ["*", 3]], regras2 = [["*", 2]];
    for (var i2 = 1; i2 <= 12; i2++) regras2.push(S1.um(cand2));
    regras2.forEach(function (g, j) {
      var c = 3 + 2 * j, sem = j === 0 ? 1 : g[0] === "/" ? 256 * S2.ent(1, 5) : g[1] === 3 ? S2.ent(1, 2) : S2.ent(1, 5);
      placa(ops, 6, c, (g[0] === "*" ? "×" : "÷") + g[1]); semear(ops, 7, c, sem);
      var it = item({ nome: j === 0 ? "Exemplo" : "Encosta " + j, ex: j === 0, lotes: 2, pts: PTS[2], sementes: [{ r: 7, c: c, kind: g[0] === "/" ? "div" : "mul" + g[1] }] });
      for (var r = 8; r <= 15; r++) { it.cel.push({ r: r, c: c, k: g[0] === "*" ? "mul" : "div", arg: g[1], refs: [[-1, 0]] }); if (j === 0) preF(ops, r, c, "=R[-1]C*2"); }
      if (j === 0) rotulo(ops, 16, c, "↑ EXEMPLO");
    });
    ops.push({ col: "D:D", larg: 12 }, { col: "F:F", larg: 12 }, { col: "H:H", larg: 12 }, { col: "J:J", larg: 12 }, { col: "L:L", larg: 12 }, { col: "N:N", larg: 12 }, { col: "P:P", larg: 12 }, { col: "R:R", larg: 12 }, { col: "T:T", larg: 12 }, { col: "V:V", larg: 12 }, { col: "X:X", larg: 12 }, { col: "Z:Z", larg: 12 });
  }
  function slot(s) { return { r0: SOLO + 10 * Math.floor(s / 3), c0: 2 + 10 * (s % 3) }; }
  function bloco(s, h, w, nome, ex, rotTxt, regra, pre, smin, smax) {
    var o = slot(s), it = item({ nome: nome, ex: ex, lotes: 2, pts: PTS[k], sementes: [], r0: o.r0, c0: o.c0, h: h, w: w });
    ops.push({ a: ad(o.r0, o.c0), v: [[rotTxt]] }, { a: ad(o.r0, o.c0), cor: C_PLACA, fonte: "#FFFFFF", neg: true, tam: 9 });
    for (var j = 1; j <= w; j++) { semear(ops, o.r0, o.c0 + j, S2.ent(smin, smax)); it.sementes.push({ r: o.r0, c: o.c0 + j, kind: "borda", a: smin, b: smax }); }
    for (var i = 1; i <= h; i++) { semear(ops, o.r0 + i, o.c0, S2.ent(smin, smax)); it.sementes.push({ r: o.r0 + i, c: o.c0, kind: "borda", a: smin, b: smax }); }
    for (i = 1; i <= h; i++) for (j = 1; j <= w; j++) { it.cel.push({ r: o.r0 + i, c: o.c0 + j, k: regra, refs: [[0, -1], [-1, 0]] }); if (pre) preF(ops, o.r0 + i, o.c0 + j, pre); }
    return it;
  }
  var TAM = [[4, 5], [5, 5], [5, 6], [6, 6], [4, 7], [6, 7], [5, 7], [6, 5], [4, 6], [5, 4]];
  if (k === 3) {
    bloco(0, 4, 5, "Exemplo", true, "EXEMPLO", "la", "=RC[-1]+R[-1]C", 1, 3);
    S1.emb(TAM.slice()).forEach(function (t, i) { bloco(i + 1, t[0], t[1], "Clareira " + (i + 1), false, "🌳 " + (i + 1), "la", null, 1, 3); });
  }
  if (k === 4) {
    bloco(0, 4, 5, "Exemplo", true, "EXEMPLO", "med", "=(RC[-1]+R[-1]C)/2", 0, 20);
    var t4 = S1.emb(TAM.slice());
    for (var i4 = 1; i4 <= 7; i4++) bloco(i4, t4[i4 - 1][0], Math.min(6, t4[i4 - 1][1]), "Clareira " + i4, false, "🌳 " + i4, "med", null, 0, 20);
    var ERR = S1.emb(["=RC[-1]+R[-1]C/2", "=RC[-1]+R[-1]C/2", "=(RC[-1]+R[-1]C[-1])/2", "=(RC[-1]+R[-1]C)+2"]);
    for (var v4 = 0; v4 < 4; v4++) { var b4 = bloco(8 + v4, 4, 5, "Vizinho " + (v4 + 1), false, "🔥 VIZ " + (v4 + 1), "med", ERR[v4], 0, 20); b4.conserto = ERR[v4]; }
  }
  if (k === 5) {
    var r5 = SOLO, FOLHAS = ["~", "*", "o", "+", "-", "="];
    var sem5 = ["🌿", "🌱", "🍀"][(chuva || 0) % 3];
    function cipo(nome, ex, ch) {
      placa(ops, r5, 2, '🪧 &"' + ch + '"'); semear(ops, r5, 3, sem5);
      var it = item({ nome: nome, ex: ex, lotes: 2, pts: PTS[5], sementes: [{ r: r5, c: 3, kind: "cipo" }] });
      linhaF(it, r5, 4, 8, "cat", ch, [[0, -1]], ex ? '=RC[-1]&"' + ch + '"' : null);
      if (ex) rotulo(ops, r5, 12, "← EXEMPLO");
      r5 += 2;
    }
    cipo("Exemplo", true, "~");
    S1.emb(FOLHAS.slice()).forEach(function (ch, i) { cipo("Cipó " + (i + 1), false, ch); });
    for (var p5 = 1; p5 <= 2; p5++) {
      rotulo(ops, r5, 2, "🚩 trilha", "#8C6239");
      var itp = item({ nome: "Trilha " + p5, ex: false, lotes: 2, pts: PTS[5], sementes: [] });
      for (var j5 = 0; j5 < 8; j5++) { semear(ops, r5, 4 + j5, S2.ent(1, 99), "000"); itp.sementes.push({ r: r5, c: 4 + j5, kind: "trilha" }); }
      placa(ops, r5 + 1, 2, '🪧 "T"&');
      linhaF(itp, r5 + 1, 4, 8, "pref", "T", [[-1, 0]], null);
      r5 += 3;
    }
    for (var q5 = 1; q5 <= 4; q5++) {
      rotulo(ops, r5, 2, "🌲 tronco", "#8C6239");
      var itc = item({ nome: "Copa " + q5, ex: false, lotes: 4, pts: PTS[5], sementes: [] });
      for (var j6 = 0; j6 < 8; j6++) { semear(ops, r5, 4 + j6, S2.ent(2, 15)); itc.sementes.push({ r: r5, c: 4 + j6, kind: "tronco" }); }
      placa(ops, r5 + 1, 2, "🪧 copa ^2"); placa(ops, r5 + 2, 2, "🪧 raiz ^(1/2)");
      for (j6 = 0; j6 < 8; j6++) {
        itc.cel.push({ r: r5 + 1, c: 4 + j6, k: "pot", arg: 2, refs: [[-1, 0]], exige: /\^/ });
        itc.cel.push({ r: r5 + 2, c: 4 + j6, k: "pot", arg: 0.5, refs: [[-1, 0]], exige: /\^/ });
      }
      r5 += 4;
    }
  }
  if (k === 6) {
    var plast = [];
    function colheita(s, h, w, nome, ex, rot) {
      var it = bloco(s, h, w, nome, ex, rot, "la", "=RC[-1]+R[-1]C", 1, 3), o = slot(s);
      it.cel.forEach(function (c) { c.pre = "=RC[-1]+R[-1]C"; }); it.pts = 0; it.lotes = 0; // a clareira já vem plantada: os pontos são da colheita e do plástico
      var tot = item({ nome: "Total " + nome, ex: ex, lotes: 2, pts: PTS[6], sementes: [], totalDe: it.id });
      rotulo(ops, o.r0, o.c0 + w + 1, "TOTAL", "#C98A2B"); rotulo(ops, o.r0 + h + 1, o.c0, "TOTAL", "#C98A2B");
      for (var i = 1; i <= h; i++) {
        var rr = []; for (var j = 1; j <= w; j++) rr.push([0, -j]);
        tot.cel.push({ r: o.r0 + i, c: o.c0 + w + 1, k: "sum", refs: rr, exige: /SUM\(/i });
        if (ex) preF(ops, o.r0 + i, o.c0 + w + 1, "=SUM(RC[-" + w + "]:RC[-1])");
      }
      for (j = 1; j <= w + 1; j++) {
        var cc = []; for (i = 1; i <= h; i++) cc.push([-i, 0]);
        tot.cel.push({ r: o.r0 + h + 1, c: o.c0 + j, k: "sum", refs: cc, exige: /SUM\(/i });
        if (ex) preF(ops, o.r0 + h + 1, o.c0 + j, "=SUM(R[-" + h + "]C:R[-1]C)");
      }
      ops.push({ a: faixa(o.r0 + 1, o.c0 + w + 1, o.r0 + h, o.c0 + w + 1), cor: "#F6E3B4" }, { a: faixa(o.r0 + h + 1, o.c0 + 1, o.r0 + h + 1, o.c0 + w + 1), cor: "#F6E3B4" });
      return it;
    }
    colheita(0, 4, 4, "Exemplo", true, "EXEMPLO");
    var T6 = S1.emb([[4, 5], [5, 5], [5, 6], [4, 6], [5, 4], [4, 4]]);
    T6.forEach(function (t, i) {
      var it = colheita(i + 1, t[0], t[1], "Clareira " + (i + 1), false, "🧺 " + (i + 1));
      var alvo = it.cel[S1.ent(0, it.cel.length - 1)];
      alvo.plast = true; plast.push(alvo);
    });
    // o plástico: número digitado igual ao valor de agora (o PALCO escreve depois de calcular a clareira)
    ops.push({ plastico: true });
    plast.forEach(function (c) { var pi = item({ nome: "Plástico " + ad(c.r, c.c), ex: false, lotes: 0, pts: PLAST, sementes: [], plastDe: c, cel: [] }); });
  }
  if (k === 7) {
    var r7 = SOLO;
    function rega(nome, tipo) {
      var it = item({ nome: nome, ex: false, lotes: 0, pts: PTS[7], sementes: [] });
      var mud = [], falta = [], n = 4;
      for (var j = 0; j < n; j++) mud.push(S1.ent(2, 8));
      var q = S1.ent(1, 2), idx = S1.emb([0, 1, 2, 3]).slice(0, q).sort();
      rotulo(ops, r7, 2, "💧 água (L)", "#0B3D5C"); rotulo(ops, r7 + 1, 2, "🌱 mudas", "#2E8B3E"); rotulo(ops, r7 + 2, 2, "🚿 rega por muda", "#5B3A1A");
      for (j = 0; j < n; j++) {
        var c = 4 + j;
        semear(ops, r7, c, mud[j] * S2.ent(3, 12)); it.sementes.push({ r: r7, c: c, kind: "agua", m: mud[j] });
        if (idx.indexOf(j) >= 0) {
          if (tipo === "seca") falta.push(ad(r7 + 1, c) + " = " + mud[j]);
          else ops.push({ a: ad(r7 + 1, c), v: [[mud[j] + " un"]] });
          it.cel.push({ r: r7 + 1, c: c, k: "dado", esp: mud[j], refs: [] });
        } else ops.push({ a: ad(r7 + 1, c), v: [[mud[j]]] });
        preF(ops, r7 + 2, c, "=R[-2]C/R[-1]C");
        it.cel.push({ r: r7 + 2, c: c, k: "razao", refs: [[-2, 0], [-1, 0]], pre: "=R[-2]C/R[-1]C" });
      }
      ops.push({ a: faixa(r7 + 1, 4, r7 + 1, 7), cor: C_ROT });
      if (tipo === "seca") rotulo(ops, r7 + 1, 9, "📝 Tainá: " + falta.join(" · "), "#5B3A1A");
      r7 += 4;
    }
    rega("Seca 1", "seca"); rega("Seca 2", "seca"); rega("Seca 3", "seca");
    rega("Pedra 1", "pedra"); rega("Pedra 2", "pedra"); rega("Pedra 3", "pedra");
    rotulo(ops, r7, 2, "🌲 árvore alta", "#8C6239");
    [[4, "Árvore alta 1"], [8, "Árvore alta 2"]].forEach(function (x) {
      var it = item({ nome: x[1], ex: false, lotes: 0, pts: PTS[7], sementes: [] });
      semear(ops, r7, x[0], S2.ent(11, 49)); it.sementes.push({ r: r7, c: x[0], kind: "tronco7" });
      preF(ops, r7, x[0] + 1, "=RC[-1]*100000"); ops.push({ a: ad(r7, x[0] + 1), nf: [["#,##0"]] });
      it.cel.push({ r: r7, c: x[0] + 1, k: "mul", arg: 100000, refs: [[0, -1]], largo: true, pre: "=RC[-1]*100000" });
    });
    r7 += 2;
    var o7 = { r0: r7, c0: 2 }, h7 = 5, w7 = 6;
    var fin = item({ nome: "Clareira final", ex: false, lotes: 2, pts: PTS[7], sementes: [] });
    ops.push({ a: ad(o7.r0, o7.c0), v: [["⭐ FINAL"]] }, { a: ad(o7.r0, o7.c0), cor: C_PLACA, fonte: "#FFFFFF", neg: true, tam: 9 });
    for (var j7 = 1; j7 <= w7; j7++) { semear(ops, o7.r0, o7.c0 + j7, S2.ent(1, 3)); fin.sementes.push({ r: o7.r0, c: o7.c0 + j7, kind: "borda", a: 1, b: 3 }); }
    for (var i7 = 1; i7 <= h7; i7++) { semear(ops, o7.r0 + i7, o7.c0, S2.ent(1, 3)); fin.sementes.push({ r: o7.r0 + i7, c: o7.c0, kind: "borda", a: 1, b: 3 }); }
    for (i7 = 1; i7 <= h7; i7++) for (j7 = 1; j7 <= w7; j7++) fin.cel.push({ r: o7.r0 + i7, c: o7.c0 + j7, k: "la", refs: [[0, -1], [-1, 0]] });
    var tot7 = item({ nome: "Colheita final", ex: false, lotes: 2, pts: PTS[7], sementes: [] });
    rotulo(ops, o7.r0, o7.c0 + w7 + 1, "TOTAL", "#C98A2B"); rotulo(ops, o7.r0 + h7 + 1, o7.c0, "TOTAL", "#C98A2B");
    for (i7 = 1; i7 <= h7; i7++) { var rr7 = []; for (j7 = 1; j7 <= w7; j7++) rr7.push([0, -j7]); tot7.cel.push({ r: o7.r0 + i7, c: o7.c0 + w7 + 1, k: "sum", refs: rr7, exige: /SUM\(/i }); }
    for (j7 = 1; j7 <= w7 + 1; j7++) { var cc7 = []; for (i7 = 1; i7 <= h7; i7++) cc7.push([-i7, 0]); tot7.cel.push({ r: o7.r0 + h7 + 1, c: o7.c0 + j7, k: "sum", refs: cc7, exige: /SUM\(/i }); }
    ops.push({ a: faixa(o7.r0 + 1, o7.c0 + w7 + 1, o7.r0 + h7, o7.c0 + w7 + 1), cor: "#F6E3B4" }, { a: faixa(o7.r0 + h7 + 1, o7.c0 + 1, o7.r0 + h7 + 1, o7.c0 + w7 + 1), cor: "#F6E3B4" });
  }
  // solo marrom em todas as células-alvo vazias (as pré-escritas também começam marrons; o PALCO pinta depois)
  itens.forEach(function (it) { it.cel.forEach(function (c) { ops.push({ a: ad(c.r, c.c), cor: C_SOLO }); }); });
  // as fórmulas pré-escritas (exemplos, vizinhos e regas) ficam guardadas na célula, para saber se o aluno mexeu
  ops.forEach(function (o) { if (o.f) { itens.forEach(function (it) { it.cel.forEach(function (c) { if (ad(c.r, c.c) === o.a && c.pre == null) c.pre = o.f[0][0]; }); }); } });
  return { itens: itens, ops: ops };
}
// novos valores de umidade (chuva): só as sementes, com a mesma regra de sorteio
function chuvaOps(k, usuario, chuva) {
  var G = gera(k, usuario, chuva), out = [];
  G.ops.forEach(function (o) { if (o.v && o.v.length === 1 && o.v[0].length === 1) {
    var ehSemente = G.itens.some(function (it) { return it.sementes.some(function (s) { return ad(s.r, s.c) === o.a; }); });
    if (ehSemente) out.push({ a: o.a, v: o.v });
  } });
  return out;
}
function maxFase(k) {
  var G = gera(k, "max", 0), s = VITORIA + SEM_FOGO;
  G.itens.forEach(function (it) { if (!it.ex) s += it.pts + (it.lotes ? RAIO : 0); });
  return s;
}
var MAX = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return k ? maxFase(k) : 0; });
var TOTAL = MAX.reduce(function (s, x) { return s + x; }, 0) + BONUS;
var MEDALHAS = [[330, "🥇 OURO", 3], [230, "🥈 PRATA", 2], [130, "🥉 BRONZE", 1]];

// julga a fase inteira a partir de uma leitura da planilha (F = fórmulas A1, V = valores, T = tipos, X = textos; tudo a partir de A1)
function julgaFase(G, F, V, T, X) {
  var res = G.itens.map(function (it) {
    var st = it.cel.map(function (c) {
      var l = c.r - 1, j = c.c - 1, f = (F[l] || [])[j], v = (V[l] || [])[j], t = (T[l] || [])[j], x = (X && X[l] || [])[j];
      var e = julgaCel(c, f, v, t, x, V);
      return { c: c, e: e, f: f, v: v, mexeu: c.k === "dado" ? true : !(c.pre != null && mesmaF(f, deR1C1(c.pre, c.r, c.c))) };
    });
    return { it: it, st: st, ok: st.every(function (s) { return s.e === "ok"; }) };
  });
  res.forEach(function (r) { if (r.it.plastDe) { var c = r.it.plastDe, f = (F[c.r - 1] || [])[c.c - 1]; r.ok = temRef(f); r.st = []; } });
  return res;
}
if (PALCO.teste) PALCO.teste.refloresta = { FASES: FASES, gera: gera, chuvaOps: chuvaOps, julgaFase: julgaFase, julgaCel: julgaCel, calc: calc, deR1C1: deR1C1, MAX: MAX, TOTAL: TOTAL, MEDALHAS: MEDALHAS, PTS: PTS, colL: colL };

// ============================================================ interface
var CSS = ".rf-mini{display:flex;flex-wrap:wrap;gap:8px;padding:8px;background:#2B2116;border-radius:10px;position:relative;overflow:hidden;min-height:60px}" +
  ".rf-it{display:inline-grid;gap:1px;padding:3px;border-radius:5px;background:#3B2D1C;position:relative}.rf-it.ok{box-shadow:0 0 0 2px #6DBE5C}.rf-it .rt{position:absolute;top:-4px;right:-4px;font-size:10px}" +
  ".rf-c{width:9px;height:9px;border-radius:2px;background:#C8B08A}.rf-c.ok0{background:#B7E1A1}.rf-c.ok1{background:#6DBE5C}.rf-c.ok2{background:#2E8B3E}.rf-c.errada{background:#E8603C;animation:rfFogo .5s infinite alternate}" +
  ".rf-c.plastico{background:#BDBDBD}.rf-c.erro,.rf-c.alta{background:#111}.rf-c.brota{animation:rfBrota .5s ease-out}" +
  "@keyframes rfBrota{0%{transform:scale(.1)}70%{transform:scale(1.5)}100%{transform:scale(1)}}@keyframes rfFogo{from{filter:brightness(1)}to{filter:brightness(1.5)}}" +
  ".rf-chuva{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(105deg,rgba(156,203,230,.0) 0 6px,rgba(156,203,230,.55) 6px 7px);background-size:40px 40px;animation:rfChove .35s linear infinite;opacity:0;transition:opacity .4s}" +
  ".rf-chuva.on{opacity:1}@keyframes rfChove{to{background-position:-14px 40px}}" +
  ".rf-drone{position:absolute;top:4px;left:-30px;font-size:20px;transition:left 1.4s ease-in-out,top 1.4s ease-in-out;pointer-events:none}" +
  ".rf-balao{background:#F3E9D2;color:#2B2116;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.35;position:relative}.rf-balao b{color:#1F4D1A}" +
  ".rf-cont{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center;margin-top:8px}.rf-cont div{background:var(--navy);border-radius:8px;padding:6px}.rf-cont b{display:block;font-size:18px;color:var(--ouro)}.rf-cont small{font-size:10px;opacity:.8}";
function injetaCSS() { if (!document.getElementById("rf5css")) { var s = document.createElement("style"); s.id = "rf5css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var COR = { vazia: [C_SOLO, C_SOLO], errada: ["#E8603C", "#FFFFFF"], plastico: ["#BDBDBD", "#555555"], erro: ["#1B1B1B", "#FFFFFF"], alta: ["#1B1B1B", "#FFFFFF"],
  ok0: ["#B7E1A1", "#1F4D1A"], ok1: ["#6DBE5C", "#10300C"], ok2: ["#2E8B3E", "#FFFFFF"] };
var LEIT = "A1:AE52";

return function refloresta(c) {
  injetaCSS();
  var U = (PALCO.S && PALCO.S.usuario) || "anon", CH = "palco_reflor5_" + U, tela = 0;
  var st = { inicio: 0, fase: {}, bonus: null, bonusErros: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function FZ(k) { return st.fase[k] || (st.fase[k] = { itens: {}, venceu: false, pulou: false, fogo: false, dica: false, chuva: 0, montada: false, bonusF: 0 }); }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function vale(x) { return resta() > 0 ? x : Math.ceil(x / 2); }
  function ptsF(k) { var x = st.fase[k]; if (!x) return 0; var s = 0; Object.keys(x.itens).forEach(function (i) { s += x.itens[i]; }); return Math.max(0, s + (x.bonusF || 0) - (x.dica ? PISTA : 0)); }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) s += ptsF(k); return s + (st.bonus || 0); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado (vale metade)"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(t) { return t === tela; }
  function put(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }

  // ---------------------------------------------------- escrita na planilha
  async function aplica(ws, ops, ctx) {
    ops.forEach(function (o) {
      if (o.col) ws.getRange(o.col).format.columnWidth = o.larg;
      else if (o.lin) ws.getRange(o.lin).format.rowHeight = o.alt;
      else if (o.v) ws.getRange(o.a).values = o.v;
      else if (o.f) ws.getRange(o.a).formulasR1C1 = o.f;
      else if (o.nf) ws.getRange(o.a).numberFormat = o.nf;
      else if (o.a && (o.cor || o.fonte || o.neg || o.tam)) {
        var g = ws.getRange(o.a);
        if (o.cor) g.format.fill.color = o.cor;
        if (o.fonte) g.format.font.color = o.fonte;
        if (o.neg) g.format.font.bold = true;
        if (o.tam) g.format.font.size = o.tam;
      }
    });
    await ctx.sync();
  }
  async function monta(k) {
    var G = gera(k, U, FZ(k).chuva);
    await PALCO.aba(ABA(k));
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA(k));
      ws.getRange("A1:AE60").format.rowHeight = 20;
      ws.getRange("C5:AE60").format.horizontalAlignment = "Center";
      ws.getRange("A1:AE60").format.font.name = "Calibri";
      await aplica(ws, G.ops.filter(function (o) { return !o.plastico; }), ctx);
      try { ws.showGridlines = false; } catch (e) {}
      if (k === 6) { // muda de plástico: troca a fórmula pelo número que ela mostra agora
        var it = G.itens.filter(function (i) { return i.plastDe; });
        var rgs = it.map(function (i) { var g = ws.getRange(ad(i.plastDe.r, i.plastDe.c)); g.load("values"); return g; });
        await ctx.sync();
        rgs.forEach(function (g) { g.values = [[g.values[0][0]]]; });
        await ctx.sync();
      }
      try { var tb = ws.shapes.addTextBox("🐦 Colibri"); tb.name = "COLIBRI5"; tb.left = 2; tb.top = 2; tb.width = 70; tb.height = 22; await ctx.sync(); } catch (e) {}
      ws.getRange("B6").select();
      await ctx.sync();
    });
    FZ(k).montada = true; salva();
  }
  async function abaExiste(nome) {
    var ex = false;
    await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync(); if (!w.isNullObject) { ex = true; w.activate(); await ctx.sync(); } });
    return ex;
  }
  async function le(k) {
    var out = null;
    await Excel.run(async function (ctx) {
      var g = ctx.workbook.worksheets.getItem(ABA(k)).getRange(LEIT);
      g.load("formulas,values,valueTypes,text"); await ctx.sync();
      out = { F: g.formulas, V: g.values, T: g.valueTypes, X: g.text };
    });
    return out;
  }
  async function pinta(k, lista) {
    if (!lista.length) return;
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA(k));
      lista.forEach(function (p) { var g = ws.getRange(p[0]); g.format.fill.color = p[1][0]; g.format.font.color = p[1][1]; });
      await ctx.sync();
    });
  }
  async function voaColibri(k, it) {
    var c0 = it.cel[0]; if (!c0) return;
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA(k)), g = ws.getRange(ad(c0.r, c0.c)); g.load("left,top"); await ctx.sync();
        var s = ws.shapes.getItem("COLIBRI5"); s.left = g.left + 4; s.top = Math.max(0, g.top - 22); await ctx.sync();
      });
    } catch (e) {}
  }

  // ---------------------------------------------------- telas
  function mapa() {
    nova(); var p = pontos(), m = medalha(p);
    var h = PALCO.topo("REFLORESTA <span>O DRONE COLIBRI</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🌳 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Serra Verde · um ano depois do incêndio</div><div class="rf-balao" id="maq"></div>' +
        '<ol class="passos"><li>Cada fase é uma aba SERRA. O solo marrom espera mudas: cada muda é uma FÓRMULA escrita uma vez e espalhada com alça, Ctrl+D, Ctrl+Enter ou Alt+=.</li>' +
        "<li>A planilha reage na hora: verde = muda viva · laranja = queimada (regra errada) · cinza = plástico (número digitado) · preto = erro.</li>" +
        "<li>Clareira pronta de uma vez só (atalho) = ⚡ +1. Com tudo verde, vem a 🌧️ CHUVA: a umidade muda e só fórmula acompanha.</li>" +
        "<li>7 fases, uma regra nova em cada, com exemplo resolvido na aba. Pista 💡 −" + PISTA + ". Fase sem nenhuma queimada: +" + SEM_FOGO + ". 60 minutos (depois vale metade). Medalhas: 🥉 " + MEDALHAS[2][0] + " · 🥈 " + MEDALHAS[1][0] + " · 🥇 " + MEDALHAS[0][0] + ".</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.cmd) + " · ~" + F.min + ' min</small></div><div class="estado">' + ptsF(k) + "/" + MAX[k] + "</div></div>";
    }
    var bAb = !!(st.fase[3] && st.fase[3].venceu);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #C98A2B"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🐦" : "🔒") + '</div><div class="tx"><b>SEGREDO DO ENCONTRO · O CENSO DO COLIBRI</b><small>vale ' + BONUS + " pts · depois da fase 3 · comparar sem fazer conta</small></div><div class=\"estado\">" + (st.bonus != null ? st.bonus : "☆") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) bonus(); else fase(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Tainá, guarda-parque: \"O fogo levou a Serra Verde. O drone Colibri espalha as mudas, mas só se você ensinar a REGRA de cada espécie numa fórmula. Muda de plástico não cresce com a chuva.\"", i = 0, t0 = tela; (function escreveTx() { if (!vivo(t0) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 18); })(); }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  async function fase(k) {
    var minha = nova(), F = FASES[k], x = FZ(k);
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("FASE " + k + " <span>" + F.nome + "</span>") + '<div class="msg">Preparando a aba ' + ABA(k) + "...</div>";
    try { if (!x.montada || !(await abaExiste(ABA(k)))) await monta(k); }
    catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    if (!vivo(minha)) return;
    var G = gera(k, U, x.chuva);
    var h = PALCO.topo("FASE " + k + " <span>" + F.nome + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">' + F.ic + " " + esc(F.cmd) + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + F.cor + '"><div class="rf-balao"><b>REGRA:</b> ' + esc(F.regra) + '<br><small>' + esc(F.exemplo) + "</small></div>" +
      '<div class="teclas" id="tk" style="margin-top:8px"></div>' +
      '<div class="rf-cont"><div><b id="cOk">0</b><small>CLAREIRAS</small></div><div><b id="cRaio">0</b><small>⚡ DE UMA VEZ</small></div><div><b id="cPts">' + ptsF(k) + '</b><small>PONTOS</small></div><div><b id="cFogo">' + (x.fogo ? "🔥" : "✨") + "</b><small>" + (x.fogo ? "QUEIMOU" : "SEM QUEIMADA") + "</small></div></div></div>" +
      '<div class="rf-mini" id="mini"><div class="rf-drone" id="dr">🐦</div><div class="rf-chuva" id="chv"></div></div>' +
      '<div class="msg" id="ms">Lendo a serra...</div><div class="dica" id="dz" style="margin-top:6px;display:' + (x.dica ? "" : "none") + '">💡 ' + esc(F.pista) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btD">💡 PISTA (−' + PISTA + ')</button>' +
      (F.chuvaManual ? '<button class="sec" id="btC">🌧️ CHAMAR A CHUVA</button>' : "") + '<button class="sec" id="btP">⏭️ PULAR</button><button id="btN" style="display:none">PRÓXIMA ▶</button></div>';
    R.innerHTML = h; PALCO.ligaSair(); PALCO.teclas(document.getElementById("tk"), F.teclas, 0);
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btD").onclick = function () { if (!x.dica) { x.dica = true; salva(); } document.getElementById("dz").style.display = ""; put("cPts", ptsF(k)); };
    document.getElementById("btP").onclick = function () { if (!x.venceu) { x.pulou = true; salva(); } if (k < 7) fase(k + 1); else mapa(); };
    document.getElementById("btN").onclick = function () { if (k < 7) fase(k + 1); else mapa(); };
    var btC = document.getElementById("btC");
    // mini-mapa (espelho ao vivo)
    var mini = document.getElementById("mini"), quad = {};
    G.itens.forEach(function (it) {
      if (!it.cel.length) return;
      var rs = it.cel.map(function (c) { return c.r; }), cs = it.cel.map(function (c) { return c.c; });
      var r1 = Math.min.apply(null, rs), c1 = Math.min.apply(null, cs), nc = Math.max.apply(null, cs) - c1 + 1;
      var d = document.createElement("div"); d.className = "rf-it"; d.id = "it" + it.id; d.title = it.nome; d.style.gridTemplateColumns = "repeat(" + nc + ",9px)";
      it.cel.forEach(function (c) { var q = document.createElement("i"); q.className = "rf-c"; q.style.gridRow = String(c.r - r1 + 1); q.style.gridColumn = String(c.c - c1 + 1); d.appendChild(q); quad[ad(c.r, c.c)] = q; });
      var t = document.createElement("span"); t.className = "rt"; t.id = "rt" + it.id; d.appendChild(t);
      mini.appendChild(d);
    });
    var pintado = {}, visto = {}, rodada = 0, chovendo = false;
    function sombra(it, s, todos) {
      var vals = todos.filter(function (z) { return z.e === "ok"; }).map(function (z) { return typeof z.v === "number" ? z.v : String(z.v).length; });
      if (!vals.length) return "ok1";
      var v = typeof s.v === "number" ? s.v : String(s.v).length, abaixo = vals.filter(function (z) { return z < v; }).length;
      if (vals.every(function (z) { return z === v; })) return "ok1";
      return "ok" + Math.min(2, Math.floor(abaixo / vals.length * 3)); // pela posição: um terço de cada tom
    }
    async function ciclo() {
      if (!vivo(minha) || chovendo) return;
      var L = await le(k); if (!vivo(minha)) return;
      rodada++;
      var res = julgaFase(G, L.F, L.V, L.T, L.X), lista = [], prob = null, nOk = 0, nIt = 0, nRaio = 0, vazias = 0, plastVis = 0;
      res.forEach(function (r) {
        var it = r.it;
        if (it.plastDe) {
          var achou = r.ok;
          if (achou && x.itens[it.id] == null && !x.revelado) { x.itens[it.id] = vale(it.pts); PALCO.som("ok"); salva(); }
          return;
        }
        // lotes: em que leitura cada muda mudou pela primeira vez
        r.st.forEach(function (s) {
          var a = ad(s.c.r, s.c.c), mudou = s.c.k === "dado" ? s.e === "ok" : (s.f && s.mexeu);
          if (mudou && visto[a] == null) visto[a] = rodada === 1 ? 0 : rodada;
          // a pintura
          var e = s.e, chave = e === "ok" ? sombra(it, s, r.st) : e;
          if (k === 6 && e === "plastico" && s.c.plast && !x.revelado && perto(s.v, calc(s.c, L.V))) chave = sombra(it, s, r.st);
          if (pintado[a] !== chave) {
            lista.push([a, COR[chave]]);
            var q = quad[a]; if (q) { q.className = "rf-c " + chave + (chave.indexOf("ok") === 0 && pintado[a] !== undefined ? " brota" : ""); }
            if (s.mexeu && (e === "errada" || e === "erro" || (e === "plastico" && !(k === 6 && s.c.plast))) && !it.ex && rodada > 1) x.fogo = true;
            pintado[a] = chave;
          }
          if (e === "vazia") vazias++;
          if (e === "plastico" && !(k === 6 && s.c.plast && !x.revelado)) plastVis++;
          if (!prob && e !== "ok" && !(k === 6 && e === "plastico" && s.c.plast && !x.revelado)) prob = [a, e];
        });
        if (!it.ex) nIt++;
        var feito = r.ok || (k === 6 && r.st.every(function (s) { return s.e === "ok" || (s.e === "plastico" && s.c.plast && !x.revelado); }));
        if (feito && !it.ex) nOk++;
        var raio = false;
        if (r.ok && !it.ex && x.itens[it.id] == null) {
          var lotes = {}; r.st.forEach(function (s) { var a = ad(s.c.r, s.c.c); if (visto[a] != null) lotes[visto[a]] = 1; });
          var nl = Object.keys(lotes), ini = nl.indexOf("0") >= 0;
          raio = it.lotes > 0 && !ini && nl.length > 0 && nl.length <= it.lotes;
          x.itens[it.id] = vale(it.pts + (raio ? RAIO : 0)); if (raio) x["raio" + it.id] = 1; salva();
          PALCO.som("ok"); if (raio) { voaColibri(k, it); voaPainel(it.id); }
        }
        if (x["raio" + it.id]) nRaio++;
        var rt = document.getElementById("rt" + it.id); if (rt) rt.textContent = r.ok ? (x["raio" + it.id] ? "⚡" : "✔") : "";
        var di = document.getElementById("it" + it.id); if (di) di.className = "rf-it" + (r.ok ? " ok" : "");
      });
      if (x.fogo) { var cf = document.getElementById("cFogo"); if (cf && cf.textContent !== "🔥") { cf.textContent = "🔥"; cf.nextSibling.textContent = "QUEIMOU"; } }
      put("cOk", nOk + "/" + nIt);
      put("cRaio", nRaio);
      put("cPts", ptsF(k));
      var ms = document.getElementById("ms") || {};
      var NOME = { vazia: "🟫 solo esperando muda", errada: "🔥 muda queimada: a fórmula não segue a regra (F2 mostra para onde ela olha)", plastico: "🥤 muda de plástico: número digitado, sem fórmula", erro: "⚫ erro: leia o que ele diz antes de mexer", alta: "⚫ #### a árvore não cabe: alargue a coluna" };
      if (x.venceu) ms.textContent = "✅ Fase vencida! A chuva passou e a floresta cresceu sozinha.";
      else if (prob) ms.textContent = (prob[1] === "vazia" ? "Faltam " + vazias + " mudas. Próxima: " + prob[0] : prob[0] + " · " + NOME[prob[1]]) + (plastVis ? " · 🥤 plástico à vista: " + plastVis : "");
      else ms.textContent = k === 6 && !x.revelado ? "Tudo parece verde. Achou TODO o plástico (Ctrl+')? Então chame a chuva." : "Tudo verde! Chamando a chuva...";
      await pinta(k, lista);
      var tudo = nOk === nIt;
      if (btC) btC.disabled = !(tudo && !x.venceu);
      if (tudo && !x.venceu && !FASES[k].chuvaManual) await chuva();
    }
    async function chuva() {
      if (chovendo || !vivo(minha)) return;
      chovendo = true; var cv = document.getElementById("chv"); if (cv) cv.classList.add("on");
      put("ms", "🌧️ A chuva chegou: a umidade está mudando...");
      x.chuva = (x.chuva || 0) + 1; salva();
      var ops = chuvaOps(k, U, x.chuva);
      await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA(k)); await aplica(ws, ops.map(function (o) { return o; }), ctx);
        ops.forEach(function (o) { ws.getRange(o.a).format.fill.color = "#4FA3D1"; }); await ctx.sync(); });
      await dorme(1200);
      await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA(k)); ops.forEach(function (o) { ws.getRange(o.a).format.fill.color = C_AGUA; }); await ctx.sync(); });
      G = gera(k, U, x.chuva);
      var L = await le(k), res = julgaFase(G, L.F, L.V, L.T, L.X);
      var falhou = res.filter(function (r) { return !r.it.plastDe && !r.ok; });
      if (k === 6) {
        res.forEach(function (r) { if (r.it.plastDe && !r.ok && x.itens[r.it.id] == null) x.itens[r.it.id] = 0; });
        x.revelado = true;
      }
      if (cv) cv.classList.remove("on");
      chovendo = false;
      if (!falhou.length) {
        x.venceu = true; x.bonusF = vale(VITORIA + (x.fogo ? 0 : SEM_FOGO)); salva();
        PALCO.som("fim"); PALCO.celebra(document.querySelector(".caixa"), "🌳🌳🌳", 1500);
        put("ms", "✅ A floresta acompanhou a chuva! +" + x.bonusF + (x.fogo ? "" : " (com " + SEM_FOGO + " de fase sem queimada)"));
        var bn = document.getElementById("btN"); if (bn) bn.style.display = ""; if (btC) btC.style.display = "none";
      } else {
        x.fogo = true; salva(); PALCO.som("erro");
        put("ms", "🌧️ A chuva mostrou " + falhou.length + " clareira(s) que não acompanharam (" + falhou.slice(0, 3).map(function (r) { return r.it.nome; }).join(", ") + "). Conserte: a próxima chuva vem quando tudo ficar verde.");
      }
      pintado = {};
    }
    if (btC) btC.onclick = function () { chuva().then(function () { if (vivo(minha)) ciclo(); }); };
    function voaPainel(id) {
      var dr = document.getElementById("dr"), alvo = document.getElementById("it" + id); if (!dr || !alvo) return;
      dr.style.left = (alvo.offsetLeft + 4) + "px"; dr.style.top = Math.max(0, alvo.offsetTop - 14) + "px";
    }
    if (x.venceu) document.getElementById("btN").style.display = "";
    await ciclo().catch(function () {});
    PALCO.vigia(ciclo, 900);
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ---------------------------------------------------- bônus: o Censo do Colibri
  async function bonus() {
    var minha = nova();
    R.innerHTML = PALCO.topo("O CENSO <span>DO COLIBRI</span>") + '<div class="msg">Sobrevoando a fase 3...</div>';
    var G = gera(3, U, FZ(3).chuva), L;
    try { L = await le(3); } catch (e) { R.innerHTML += '<div class="msg erro">Abra a fase 3 primeiro (a aba ' + ABA(3) + " não foi encontrada).</div>"; return; }
    if (!vivo(minha)) return;
    var cl = G.itens.filter(function (it) { return !it.ex; }).map(function (it) {
      var mx = -Infinity; it.cel.forEach(function (c) { var v = L.V[c.r - 1][c.c - 1]; if (typeof v === "number" && v > mx) mx = v; }); return { nome: it.nome, mx: mx };
    });
    var maior = Math.max.apply(null, cl.map(function (z) { return z.mx; }));
    var h = PALCO.topo("O CENSO <span>DO COLIBRI</span>") + '<div class="caixa entra" style="border-left:6px solid #C98A2B"><div class="rf-balao">O Colibri precisa achar a <b>muda mais alta</b> (o maior número) da fase 3 para fazer o ninho. ' +
      "Ele não sabe fazer conta: só sabe OLHAR. Compare as clareiras na aba " + ABA(3) + ". Onde fica a muda mais alta de cada clareira? Vale " + BONUS + ", e cada palpite errado tira " + BONUS_ERRO + ".</div>" +
      '<div class="opcoes" id="op">' + cl.map(function (z, i) { return '<button data-i="' + i + '">' + esc(z.nome) + "</button>"; }).join("") + "</div>" +
      '<div class="msg" id="m">' + (st.bonus != null ? "✅ Já respondido: +" + st.bonus : "Escolha a clareira.") + '</div><div class="linha"><button class="sec" id="btM">◄ MAPA</button></div></div>';
    R.innerHTML = h; PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    R.querySelectorAll("#op button").forEach(function (b) {
      b.onclick = function () {
        if (st.bonus != null) return;
        var z = cl[+b.dataset.i];
        if (z.mx === maior) { st.bonus = Math.max(0, vale(BONUS) - st.bonusErros * BONUS_ERRO); b.className = "certo"; PALCO.som("ok"); put("m", "✅ Isso! A muda mais alta de cada clareira fica sempre no canto de baixo à direita: ela soma o caminho todo. +" + st.bonus); }
        else { st.bonusErros++; b.className = "errado"; b.disabled = true; PALCO.som("erro"); put("m", "Não é essa. Dica do Colibri: em cada clareira, onde moram os números maiores?"); }
        salva();
      };
    });
  }

  // ---------------------------------------------------- fim
  async function encerra() {
    nova(); var p = pontos(), m = medalha(p), tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    var venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length;
    R.innerHTML = PALCO.topo("A SERRA <span>REFLORESTADA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🌱") + "</div>" +
      '<div class="placar"><div><b>' + p + "</b><small>PONTOS</small></div><div><b>" + venc + "/7</b><small>FASES</small></div><div><b>" + fmt(tempo * 1000).slice(0, 5) + "</b><small>TEMPO</small></div></div>" +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (MEDALHAS[2][0] - p) + " pontos para o bronze.") + " Na reflexão: em qual fase o atalho fez mais diferença?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "refloresta", modo: "link", pontos: p, fases: venc, bonus: st.bonus } });
    var el = document.getElementById("m"); if (el) el.textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
