// PALCO EXCEL · Encontro 06 · DESAFIO TORRE VIVA (versão pelo link)
// Arquétipo: CONSTRUÇÃO POSTA À PROVA. O aluno dá vida ao Edifício Aurora puxando fios que são referências
// (corredores, medidores, fachada, andares, prumada 3D, companhia em outro arquivo) e o prédio só passa pelos eventos
// do zelador Seu Jair e da vistoria se cada fio estiver preso do jeito certo. Não existe célula de resposta:
// o PALCO lê o prédio inteiro e pinta cada lâmpada (amarelo = certo, vermelho = fio trocado, roxo = fio falso, preto = cortado).
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}

// ---------------------------------------------------------------- endereços
var LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function colL(c) { var s = ""; while (c > 0) { var m = (c - 1) % 26; s = LETRAS[m] + s; c = Math.floor((c - 1) / 26); } return s; }
function A(r, c) { return colL(c) + r; }
function rc(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a).toUpperCase()); if (!m) return null; var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function q(nome) { return "'" + String(nome).replace(/'/g, "''") + "'"; }
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toUpperCase(); }

// ---------------------------------------------------------------- o mundo
var ABA = { central: "CENTRAL", terreo: "TÉRREO", cob: "COBERTURA", fach: "FACHADA" };
function nomeAndar(n) { return "ANDAR " + n; }
function numAndar(nome) { var m = /^ANDAR\s+(\d+)/i.exec(String(nome).trim()); return m ? +m[1] : 0; }
var NANDARES = 5, MAXANDARES = 9, FANTASMA = 13;
var ARQ = { companhia: { nome: "COMPANHIA.xlsx", aba: "REDE", B3: 220 }, gerador: { nome: "GERADOR.xlsx", aba: "REDE", B3: 214 },
  projeto: { nome: "PROJETO.xlsx", aba: "DADOS", B8: 2.5, B9: 1, B10: 1800 } };
var NF = { v: '0.0" V"', w: '#,##0" W"', mor: '0" 👤"', pct: "0%", d: '0" ⏻"' };
var PAINEL = [ // quadro do andar (linha, rótulo); a coluna C guarda o valor
  [3, "⚡ ENTRADA (V)"], [4, "PERDA POR TRECHO (V)"], [5, "CONSUMO POR MORADOR (W)"], [6, "DISJUNTOR (1 liga · 0 desliga)"], [7, "DISJUNTOR NOVO"],
  [8, "QUEDA NA PRUMADA (V)"], [9, "MORADORES DO ANDAR"], [10, "CONSUMO DO ANDAR (W)"], [11, "SAÍDA P/ O ANDAR DE CIMA (V)"]];

// planta do andar: a mesma em todos os andares (os andares 2 em diante são cópias da guia do ANDAR 1)
function planta(U) {
  var g = Sorte("TORRE|" + U), nu = g.um([3, 4]), nr = g.um([3, 4]), esp = g.r() < 0.5;
  var P = { U: nu, R: nr, esp: esp, NR: 5, F: 6 };
  P.GE = 8 + 3 * nu - 2; P.EC = P.GE + 2; P.GR = 7 + 2 * (nr - 1); P.SR = P.GR + 2; P.DR = P.SR + 4;
  P.aptos = [];
  for (var r = 0; r < nr; r++) for (var u = 0; u < nu; u++) P.aptos.push({ mor: [7 + 2 * r, 8 + 3 * u], med: [7 + 2 * r, 9 + 3 * u], nome: "APTO " + (r + 1) + "0" + (u + 1) });
  function lin(row, c0, c1) { var v = [], d = c1 >= c0 ? 1 : -1; for (var c = c0; c !== c1 + d; c += d) v.push([row, c]); return v; }
  function col(cc, r0, r1) { var v = [], d = r1 >= r0 ? 1 : -1; for (var x = r0; x !== r1 + d; x += d) v.push([x, cc]); return v; }
  var L = P.F, D = P.EC, S = P.SR;
  if (!esp) P.alas = [{ nome: "NORTE", caixa: [5, L], seg: [lin(5, L + 1, D), col(D, 6, S - 1)], dir: ["→ para a direita", "↓ para baixo"] },
    { nome: "SUL", caixa: [S, D], seg: [lin(S, D - 1, L), col(L, S - 1, 6)], dir: ["← para a esquerda", "↑ para cima"] }];
  else P.alas = [{ nome: "NORTE", caixa: [5, D], seg: [lin(5, D - 1, L), col(L, 6, S - 1)], dir: ["← para a esquerda", "↓ para baixo"] },
    { nome: "SUL", caixa: [S, L], seg: [lin(S, L + 1, D), col(D, S - 1, 6)], dir: ["→ para a direita", "↑ para cima"] }];
  P.alas.forEach(function (a) { a.trechos = a.seg[0].concat(a.seg[1]); });
  P.ntrechos = P.alas.reduce(function (s, a) { return s + a.trechos.length; }, 0);
  P.E = g.um([218, 220, 222, 225, 227, 230]); P.P = g.um([1, 1.5, 2]); P.C = g.um([80, 100, 120, 150]); P.Q = g.um([1, 1.5, 2, 2.5]);
  P.mor = P.aptos.map(function () { return g.ent(1, 5); });
  P.terreo = { E: g.um([219, 221, 223, 226, 229]), Q: g.um([1, 1.5, 2]), sag: g.um([1200, 1500, 1800, 2100]) };
  P.cob = { mor: g.um([1, 2, 3]), maq: g.um([2800, 3200, 3600, 4000]) };
  P.morCols = []; P.medCols = [];
  for (u = 0; u < nu; u++) { P.morCols.push(colL(8 + 3 * u) + "7:" + colL(8 + 3 * u) + P.GR); P.medCols.push(colL(9 + 3 * u) + "7:" + colL(9 + 3 * u) + P.GR); }
  P.dec = { caixa: [P.DR, L], trechos: [[P.DR, L + 1], [P.DR, L + 2], [P.DR, L + 3]], mor: [P.DR, L + 5], med: [P.DR, L + 6] };
  P.maxR = P.DR + 2; P.maxC = D + 1;
  return P;
}

// fachada: 3 lados do prédio, cada um com UMA fórmula mista copiada pelas janelas
function fachada(U) {
  var g = Sorte("FACH|" + U), HF = g.um([8, 9, 10]), WF = g.um([6, 7, 8]), WL = g.um([4, 5]), WB = g.um([4, 5]);
  var F = { HF: HF, L0: 8, escTop: 6, escBot: 8 + HF + 1 };
  F.frente = { nome: "FRENTE (leste)", occ: 3, w0: 4, w1: 3 + WF, esc: 6 };
  var l0 = F.frente.w1 + 3;
  F.lateral = { nome: "LATERAL (norte)", w0: l0, w1: l0 + WL - 1, occ: l0 + WL, esc: F.escBot };
  var b0 = F.lateral.occ + 3;
  F.fundos = { nome: "FUNDOS (oeste)", occ: b0, w0: b0 + 1, w1: b0 + WB, esc: 6, cort: [3, b0 + 2] };
  F.lados = [F.frente, F.lateral, F.fundos];
  F.maxC = F.fundos.w1 + 1; F.maxR = F.escBot + 1;
  return F;
}
var HORAS = [6, 9, 12, 15, 18, 21, 0];
var ESC_BASE = [ // escuridão de cada lado por hora (leste, norte, oeste)
  { 6: 0.4, 9: 0.1, 12: 0.2, 15: 0.4, 18: 0.8, 19: 0.9, 21: 1, 0: 1 }, { 6: 0.6, 9: 0.3, 12: 0.1, 15: 0.3, 18: 0.7, 19: 0.9, 21: 1, 0: 1 },
  { 6: 0.8, 9: 0.5, 12: 0.3, 15: 0.1, 18: 0.4, 19: 0.8, 21: 1, 0: 1 }];
var OCC = { 6: [0.75, 1], 9: [0.25, 0.5], 12: [0, 0.5], 15: [0, 0.25], 18: [0.5, 0.75], 19: [0.5, 1], 21: [0.75, 1], 0: [0.25, 0.75] };
var CORT = { 6: 0.5, 9: 1, 12: 1, 15: 1, 18: 0.75, 19: 0.75, 21: 0.5, 0: 0.25 };
function r2(x) { return Math.round(x * 100) / 100; }
// valores do dia numa hora: ocupação por andar e escuridão por coluna, para os 3 lados
function diaHora(FA, semente, h) {
  var g = Sorte(semente + "|" + h), d = { h: h, lados: [] };
  FA.lados.forEach(function (L, i) {
    var occ = [], esc = [], o = OCC[h];
    for (var r = 0; r < FA.HF; r++) occ.push(o[0] + 0.25 * g.ent(0, Math.round((o[1] - o[0]) / 0.25)));
    for (var c = L.w0; c <= L.w1; c++) esc.push(Math.max(0, Math.min(1, r2(ESC_BASE[i][h] + 0.1 * g.ent(-1, 1)))));
    d.lados.push({ occ: occ, esc: esc });
  });
  d.cort = CORT[h];
  return d;
}

// ---------------------------------------------------------------- leitura (o que o PALCO lê da pasta)
// L = { abas: [{ nome, id, pos, visivel, v: [[...]], f: [[...]] }], nomes: [{ nome, formula }] }
function aba(L, nome) { var n = semAcento(nome); return L.abas.filter(function (a) { return semAcento(a.nome) === n; })[0] || null; }
function abaId(L, id) { return L.abas.filter(function (a) { return a.id === id; })[0] || null; }
function pega(a, r, c) {
  if (!a) return { v: "", f: "" };
  var lv = a.v[r - 1], lf = a.f && a.f[r - 1], v = lv ? lv[c - 1] : "", f = lf ? lf[c - 1] : "";
  return { v: v === undefined || v === null ? "" : v, f: f === undefined || f === null ? "" : f };
}
function num(x) { return typeof x === "number" && isFinite(x) ? x : NaN; }
function eForm(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function eErro(v) { return typeof v === "string" && /^#(REF|VALUE|VALOR|DIV|N\/A|NAME|NOME|NUM|NULL|NULO|CONNECT|SPILL|CALC|BUSY|GETTING)/i.test(v); }
// constante numérica do quadro (fórmula também vale, desde que dê número: é o caso dos vínculos com outro arquivo)
function k(a, r, c) { return num(pega(a, r, c).v); }
function estadoDe(v, f, esp) {
  if (eErro(v)) return "erro";
  var fs = String(f == null ? "" : f);
  if (fs === "" && (v === "" || v == null)) return "vazio";
  if (!eForm(fs)) return "falso";
  if (typeof v !== "number" || !isFinite(esp) || Math.abs(v - esp) > 1e-6) return "errado";
  return "ok";
}
function somaFaixa(a, faixa) { // soma de um intervalo de uma aba, como o SOMA do Excel (texto e vazio não contam; erro contamina)
  var p = faixa.split(":"), x = rc(p[0]), y = rc(p[1] || p[0]), s = 0;
  for (var r = x[0]; r <= y[0]; r++) for (var c = x[1]; c <= y[1]; c++) { var v = pega(a, r, c).v; if (eErro(v)) return NaN; if (typeof v === "number") s += v; }
  return s;
}

// posição de um papel numa aba depois das exclusões de célula (deslocamento para cima)
function ajusta(pos, desl) { var r = pos[0], c = pos[1]; (desl || []).forEach(function (d) { if (c === d[1] && r > d[0]) r--; }); return [r, c]; }

// ---------------------------------------------------------------- o juiz: estado de cada lâmpada
// fase: escopo do que conta; st: { disjNovo, desl: { idDaAba: [[linha, coluna], ...] } }
// qual disjuntor vale: o novo (C7) só depois da missão E se C7 tiver número; senão o velho (C6).
// (o estado fica salvo no navegador: numa pasta nova o C7 ainda é "—" e não pode apagar os medidores)
function disjAtivo(a, st) { return st && st.disjNovo && isFinite(k(a, 7, 3)) ? 7 : 6; }
function julgaAndar(P, a, Etrue, op, st, out) {
  var desl = (st.desl || {})[a.id], perda = k(a, 4, 3);
  P.alas.forEach(function (ala, ia) {
    ala.trechos.forEach(function (t, i) {
      var p = ajusta(t, desl), x = pega(a, p[0], p[1]), esp = Etrue - (i + 1) * perda;
      out.push({ aba: a.nome, id: a.id, r: p[0], c: p[1], tipo: "trecho", ala: ia, i: i, st: estadoDe(x.v, x.f, esp), esp: esp, v: x.v, f: x.f });
    });
  });
  if (op.aptos) {
    var cons = k(a, 5, 3), dj = k(a, disjAtivo(a, st), 3);
    P.aptos.forEach(function (ap, j) {
      var pm = ajusta(ap.mor, desl), pd = ajusta(ap.med, desl), m = pega(a, pm[0], pm[1]), x = pega(a, pd[0], pd[1]);
      var mor = eForm(m.f) ? NaN : num(m.v), esp = mor * cons * dj;
      out.push({ aba: a.nome, id: a.id, r: pd[0], c: pd[1], tipo: "medidor", j: j, st: estadoDe(x.v, x.f, esp), esp: esp, v: x.v, f: x.f });
    });
  }
}
function andaresDoPredio(L) { // ordem das guias entre TÉRREO e COBERTURA
  var T = aba(L, ABA.terreo), Cb = aba(L, ABA.cob), ab = L.abas.slice().sort(function (x, y) { return x.pos - y.pos; });
  var dentro = [], fora = [], intrusas = [], fantasma = null;
  ab.forEach(function (a) {
    var n = numAndar(a.nome);
    var entre = T && a.pos > T.pos && (!Cb || a.pos < Cb.pos);
    if (n === FANTASMA) { fantasma = a; return; }
    if (n) { if (entre) dentro.push(a); else fora.push(a); }
    else if (entre) intrusas.push(a);
  });
  return { T: T, Cb: Cb, dentro: dentro, fora: fora, intrusas: intrusas, fantasma: fantasma };
}
function julga(P, FA, CE, L, fase, st) {
  st = st || {};
  var out = [], msgs = [], andares = [], integro = true, B = null;
  if (fase === 3) { julgaFachada(FA, aba(L, ABA.fach), out); return resumo(out, msgs, andares, integro); }
  if (fase <= 2) {
    var a1 = aba(L, nomeAndar(1));
    if (!a1) { msgs.push("A aba ANDAR 1 sumiu: use ↺ REMONTAR."); return resumo(out, msgs, andares, false); }
    julgaAndar(P, a1, k(a1, 3, 3), { aptos: fase === 2 }, st, out);
    andares.push({ nome: a1.nome, k: 1, ok: true });
    return resumo(out, msgs, andares, integro);
  }
  B = andaresDoPredio(L);
  if (!B.T) { msgs.push("A aba TÉRREO sumiu."); return resumo(out, msgs, andares, false); }
  var Et = k(B.T, 3, 3) - k(B.T, 8, 3); // SAÍDA do térreo, calculada pelos valores do quadro
  B.dentro.forEach(function (a, i) {
    var kk = i + 1, nn = numAndar(a.nome), x = pega(a, 3, 3);
    var ent = { aba: a.nome, id: a.id, r: 3, c: 3, tipo: "entrada", k: kk, st: estadoDe(x.v, x.f, Et), esp: Et, v: x.v, f: x.f };
    out.push(ent);
    if (nn !== kk) { integro = false; msgs.push("A guia " + a.nome + " está no " + kk + "º andar do prédio: arraste para o lugar certo."); }
    julgaAndar(P, a, Et, { aptos: true }, st, out);
    andares.push({ nome: a.nome, id: a.id, k: kk, num: nn });
    Et = Et - k(a, 8, 3);
  });
  B.fora.forEach(function (a) { integro = false; msgs.push("A guia " + a.nome + " está fora do prédio (fora do bloco TÉRREO…COBERTURA)."); });
  if (fase >= 5) B.intrusas.forEach(function (a) { integro = false; msgs.push("A guia " + a.nome + " está no meio do prédio (entre TÉRREO e COBERTURA): arraste para fora do bloco."); });
  if (fase === 4 && B.dentro.length < NANDARES) { integro = false; msgs.push("O prédio tem " + B.dentro.length + " de " + NANDARES + " andares."); }
  if (fase >= 5) {
    if (!B.Cb) { integro = false; msgs.push("A aba COBERTURA sumiu."); }
    var Ce = aba(L, ABA.central);
    if (Ce && B.Cb) CE.forEach(function (t) {
      var s = 0, ok = true;
      L.abas.forEach(function (a) { if (a.pos >= B.T.pos && a.pos <= B.Cb.pos) { var x = somaFaixa(a, t.alvo); if (isNaN(x)) ok = false; else s += x; } });
      var y = pega(Ce, t.r, 3);
      out.push({ aba: Ce.nome, id: Ce.id, r: t.r, c: 3, tipo: "total", t: t, st: estadoDe(y.v, y.f, ok ? s : NaN), esp: ok ? s : NaN, v: y.v, f: y.f });
    });
  }
  return resumo(out, msgs, andares, integro, B);
}
function julgaFachada(FA, a, out) {
  if (!a) return;
  FA.lados.forEach(function (L, li) {
    var cort = li === 2 ? k(a, FA.fundos.cort[0], FA.fundos.cort[1]) : 1;
    for (var r = 0; r < FA.HF; r++) for (var c = L.w0; c <= L.w1; c++) {
      var row = FA.L0 + r, occ = k(a, row, L.occ), es = k(a, L.esc, c), x = pega(a, row, c), esp = occ * es * cort;
      out.push({ aba: a.nome, id: a.id, r: row, c: c, tipo: "janela", lado: li, st: estadoDe(x.v, x.f, esp), esp: esp, v: x.v, f: x.f });
    }
  });
}
function resumo(out, msgs, andares, integro, B) {
  var n = { ok: 0, errado: 0, falso: 0, erro: 0, vazio: 0 };
  out.forEach(function (l) { n[l.st]++; });
  return { lamps: out, n: n, total: out.length, msgs: msgs, andares: andares, integro: integro, B: B, tudo: integro && out.length > 0 && n.ok === out.length };
}

// ---------------------------------------------------------------- a CENTRAL (fase 5): totais 3D
function centralDe(P) {
  var med1 = colL(P.aptos[0].med[1]), morU = colL(8 + 3 * (P.U - 1));
  return [{ r: 4, rot: "CONSUMO TOTAL DO PRÉDIO (W)", alvo: "C10", nf: NF.w },
    { r: 5, rot: "MORADORES NO PRÉDIO", alvo: "C9", nf: NF.mor },
    { r: 6, rot: "CONSUMO DOS APARTAMENTOS DE FINAL 1, EM TODOS OS ANDARES (W)", alvo: med1 + "7:" + med1 + P.GR, nf: NF.w },
    { r: 7, rot: "MORADORES DOS APARTAMENTOS DE FINAL " + P.U + ", EM TODOS OS ANDARES", alvo: morU + "7:" + morU + P.GR, nf: NF.mor }];
}

// ---------------------------------------------------------------- a construtora (solução de referência, usada no PULAR e nos testes)
function solucao(P, FA, CE, fase, L) {
  var ops = [];
  function andarOps(nome) {
    P.alas.forEach(function (ala) {
      var ant = ala.caixa;
      ala.trechos.forEach(function (t) { ops.push({ op: "f", aba: nome, end: A(t[0], t[1]), f: "=" + A(ant[0], ant[1]) + "-$C$4" }); ant = t; });
    });
    if (fase >= 2) P.aptos.forEach(function (ap) { ops.push({ op: "f", aba: nome, end: A(ap.med[0], ap.med[1]), f: "=" + A(ap.mor[0], ap.mor[1]) + "*$C$5*$C$7" }); });
  }
  if (fase === 1 || fase === 2) andarOps(nomeAndar(1));
  if (fase === 2) { ops.push({ op: "set", aba: nomeAndar(1), end: "C7", v: 1 }); ops.push({ op: "set", aba: nomeAndar(1), end: "C6", v: 0 }); }
  if (fase === 3) FA.lados.forEach(function (Ld, li) {
    for (var r = 0; r < FA.HF; r++) for (var c = Ld.w0; c <= Ld.w1; c++) {
      var row = FA.L0 + r, f = "=$" + colL(Ld.occ) + row + "*" + colL(c) + "$" + Ld.esc + (li === 2 ? "*$" + colL(FA.fundos.cort[1]) + "$" + FA.fundos.cort[0] : "");
      ops.push({ op: "f", aba: ABA.fach, end: A(row, c), f: f });
    }
  });
  if (fase === 4) {
    var B = andaresDoPredio(L), ult = B.dentro.length ? B.dentro[B.dentro.length - 1].nome : nomeAndar(1);
    for (var n = B.dentro.length + 1; n <= NANDARES; n++) { ops.push({ op: "copy", aba: ult, novo: nomeAndar(n), depoisDe: ult }); ult = nomeAndar(n); }
    ops.push({ op: "entradas" }); // liga a ENTRADA de cada andar na SAÍDA do de baixo (resolvido na hora, com os nomes atuais)
  }
  if (fase === 5) CE.forEach(function (t) { ops.push({ op: "f", aba: ABA.central, end: "C" + t.r, f: "=SUM(" + ABA.terreo + ":" + ABA.cob + "!" + t.alvo + ")" }); }); // 3D sem aspas: é como o Excel escreve quando o nome não tem espaço
  if (fase === 6) { ops.push({ op: "set", aba: ABA.terreo, end: "C3", v: ARQ.gerador.B3 }); ops.push({ op: "set", aba: ABA.terreo, end: "C8", v: ARQ.projeto.B8 });
    ops.push({ op: "set", aba: ABA.terreo, end: "C9", v: ARQ.projeto.B9 }); ops.push({ op: "set", aba: ABA.terreo, end: "C10", v: ARQ.projeto.B10 }); }
  return ops;
}
// ENTRADA de cada andar = SAÍDA do andar de baixo (com os nomes atuais das guias)
function opsEntradas(L) {
  var B = andaresDoPredio(L), ops = [], baixo = ABA.terreo;
  B.dentro.forEach(function (a) { ops.push({ op: "f", aba: a.nome, end: "C3", f: "=" + q(baixo) + "!C11" }); baixo = a.nome; });
  return ops;
}

// ---------------------------------------------------------------- testes de cada fase (eventos do Seu Jair)
// cada passo: { fala, anim, ops (ou função da leitura que devolve ops), missao }; depois de cada passo o prédio é julgado inteiro
function outro(g, v, lista) { var x; do { x = g.um(lista); } while (x === v && lista.length > 1); return x; }
function roteiro(fase, P, FA, U, n, L, st) {
  var g = Sorte("T|" + U + "|" + fase + "|" + n), s = [], a1 = nomeAndar(1);
  if (fase === 1) {
    var e1 = outro(g, P.E, [210, 214, 217, 223, 226, 231, 233]), e2 = outro(g, e1, [212, 216, 219, 224, 228, 234]);
    s.push({ fala: "A companhia baixou a tensão do prédio para " + e1 + " V. Quero ver o corredor acompanhar!", anim: "raio", ops: [{ op: "set", aba: a1, end: "C3", v: e1 }] });
    s.push({ fala: "Voltou a subir: " + e2 + " V. Fio de verdade acompanha; fio pintado fica parado.", anim: "raio", ops: [{ op: "set", aba: a1, end: "C3", v: e2 }] });
  }
  if (fase === 2) {
    var p2 = outro(g, k(aba(L, a1), 4, 3), [0.5, 1, 1.5, 2, 2.5]), c2 = outro(g, k(aba(L, a1), 5, 3), [60, 80, 100, 120, 150, 180]);
    s.push({ fala: "Troquei a fiação do corredor: agora cada trecho perde " + String(p2).replace(".", ",") + " V.", anim: "raio", ops: [{ op: "set", aba: a1, end: "C4", v: p2 }] });
    s.push({ fala: "Chegou a conta: cada morador gasta " + c2 + " W.", anim: "jair", ops: [{ op: "set", aba: a1, end: "C5", v: c2 }] });
    var novo = disjAtivo(aba(L, a1), st) === 7, dj = novo ? "C7" : "C6";
    s.push({ fala: "Vou desligar o disjuntor. Apartamento que continuar aceso tem fio falso!", anim: "raio", ops: [{ op: "set", aba: a1, end: dj, v: 0 }] });
    s.push({ fala: "Liguei de novo.", anim: "raio", ops: [{ op: "set", aba: a1, end: dj, v: 1 }] });
    if (!novo) s.push({ missao: "disjuntor", tempo: 90, fala: "DISJUNTOR NOVO! Instalei o novo em C7. Em 90 s o velho (C6) vai ficar desligado PARA SEMPRE. Religue os medidores no novo.",
      antes: [{ op: "set", aba: a1, end: "C7", v: 1 }, { op: "rot", aba: a1, end: "B7", v: "DISJUNTOR NOVO ⚡" }],
      depois: [{ op: "set", aba: a1, end: "C6", v: 0 }, { op: "rot", aba: a1, end: "B6", v: "DISJUNTOR VELHO · DESLIGADO" }], marca: "disjNovo" });
    s.push({ fala: "Teste do disjuntor novo: desliguei.", anim: "raio", ops: [{ op: "set", aba: a1, end: "C7", v: 0 }] });
    s.push({ fala: "E liguei.", anim: "raio", ops: [{ op: "set", aba: a1, end: "C7", v: 1 }] });
  }
  if (fase === 3) {
    var sem = "DIA|" + U + "|" + n;
    HORAS.forEach(function (h) { s.push({ fala: (h === 0 ? "Meia-noite" : h + "h") + (h >= 18 || h === 0 ? ": a noite cai sobre o Aurora." : ": o sol anda pela fachada."), anim: "sol", hora: h, ops: opsDia(FA, diaHora(FA, sem, h)) }); });
  }
  if (fase === 4) {
    var e4 = outro(g, k(aba(L, ABA.terreo), 3, 3), [216, 218, 221, 224, 227, 232]);
    s.push({ fala: "A ENTRADA GERAL do TÉRREO mudou para " + e4 + " V. O prédio inteiro tem que acompanhar, andar por andar.", anim: "raio", ops: [{ op: "set", aba: ABA.terreo, end: "C3", v: e4 }] });
    s.push({ fala: "O 3º andar virou academia. Vou trocar o nome da guia!", anim: "jair", renomeia: 3, ops: function (L2) { var B = andaresDoPredio(L2), a = B.dentro[2]; return a ? [{ op: "rename", aba: a.nome, novo: nomeAndar(3) + " - ACADEMIA" }] : []; } });
    var kd = g.ent(1, NANDARES);
    s.push({ fala: "Vou desligar o disjuntor do " + kd + "º andar. Só ele pode apagar!", anim: "raio", ops: function (L2) { var a = andaresDoPredio(L2).dentro[kd - 1]; return a ? [{ op: "set", aba: a.nome, end: "C7", v: 0 }] : []; } });
    s.push({ fala: "Religuei.", anim: "raio", ops: function (L2) { var a = andaresDoPredio(L2).dentro[kd - 1]; return a ? [{ op: "set", aba: a.nome, end: "C7", v: 1 }] : []; } });
    var q4 = outro(g, k(aba(L, ABA.terreo), 8, 3), [0.5, 1, 1.5, 2, 2.5, 3]);
    s.push({ fala: "A QUEDA NA PRUMADA do TÉRREO agora é " + String(q4).replace(".", ",") + " V.", anim: "raio", ops: [{ op: "set", aba: ABA.terreo, end: "C8", v: q4 }] });
  }
  if (fase === 5) {
    var ka = g.ent(1, NANDARES), ja = g.ent(0, P.aptos.length - 1), mv = g.ent(1, 6);
    s.push({ fala: "Mudou gente no prédio: o " + P.aptos[ja].nome + " do " + ka + "º andar agora tem " + mv + " moradores.", anim: "jair",
      ops: function (L2) { var a = andaresDoPredio(L2).dentro[ka - 1]; return a ? [{ op: "set", aba: a.nome, end: A(P.aptos[ja].mor[0], P.aptos[ja].mor[1]), v: mv }] : []; } });
    s.push({ fala: "GUINDASTE! A construtora vai erguer um andar novo em cima do último.", anim: "guindaste", ops: opsGuindaste });
    s.push({ missao: "cobertura", tempo: 60, fala: "Ops… arrastei a guia da COBERTURA para o meio do prédio. Arrume a ordem das guias em 60 s!",
      antes: function (L2) { var B = andaresDoPredio(L2), d = B.dentro; return d.length >= 2 ? [{ op: "move", aba: ABA.cob, antesDe: d[d.length - 2].nome }] : []; } });
  }
  if (fase === 6) {
    var x6 = g.um([224, 226, 228, 232]);
    s.push({ missao: "ligar", tempo: 300, fala: "Hora de ligar o prédio na COMPANHIA e no PROJETO. Colar Vínculo: TÉRREO!C3 ← COMPANHIA REDE!B3 e TÉRREO!C8:C10 ← PROJETO DADOS!B8:B10." });
    s.push({ missao: "reajuste", tempo: 180, valor: x6, fala: "A companhia reajustou a tensão para " + x6 + " V. No arquivo COMPANHIA.xlsx, troque REDE!B3 para " + x6 + " e salve: o prédio tem que acompanhar." });
    s.push({ missao: "gerador", tempo: 180, fala: "FALTA DE ENERGIA na companhia! Troque a fonte para o GERADOR: Dados › Editar Links › Alterar Fonte › GERADOR.xlsx." });
    s.push({ missao: "entrega", tempo: 150, fala: "O PROJETO foi entregue e o arquiteto vai apagar o arquivo. Quebre SÓ o vínculo com o PROJETO (os valores ficam). A energia continua ligada no gerador." });
  }
  if (fase === 7) {
    var B7 = andaresDoPredio(L), kd7 = g.ent(2, Math.max(2, B7.dentro.length)), al = g.ent(0, 1), cx = P.alas[al].caixa;
    s.push({ missao: "demolicao", tempo: 120, andar: kd7, ala: al, fala: "DEMOLIÇÃO! A parede da CAIXA DA ALA " + P.alas[al].nome + " do " + kd7 + "º andar (célula " + A(cx[0], cx[1]) + ") vai ser arrancada em 120 s. Quem depende dela morre junto. Salve a ligação!",
      antes: function (L2) { var a = andaresDoPredio(L2).dentro[kd7 - 1]; return a ? [{ op: "alvo", aba: a.nome, end: A(cx[0], cx[1]) }] : []; },
      depois: function (L2) { var a = andaresDoPredio(L2).dentro[kd7 - 1]; return a ? [{ op: "del", aba: a.nome, id: a.id, end: A(cx[0], cx[1]) }] : []; } });
    s.push({ missao: "apagao", tempo: 180, fala: "APAGÃO MISTERIOSO! Alguém mexeu em dois fios do prédio. Ache de onde vem o erro (Ctrl+[ ou Rastrear Precedentes) e conserte em 180 s.",
      antes: function (L2) { return sabotagem(P, g, L2, st); } });
    var q7 = g.um([1, 1.5, 2, 2.5, 3]), kd2 = g.ent(1, NANDARES);
    s.push({ fala: "Inspetora Kátia: vou conferir. QUEDA do TÉRREO em " + String(q7).replace(".", ",") + " V.", anim: "raio", ops: [{ op: "set", aba: ABA.terreo, end: "C8", v: q7 }] });
    s.push({ fala: "Disjuntor do " + kd2 + "º andar: desligado…", anim: "raio", ops: function (L2) { var a = andaresDoPredio(L2).dentro[kd2 - 1]; return a ? [{ op: "set", aba: a.nome, end: "C7", v: 0 }] : []; } });
    s.push({ fala: "…e ligado.", anim: "raio", ops: function (L2) { var a = andaresDoPredio(L2).dentro[kd2 - 1]; return a ? [{ op: "set", aba: a.nome, end: "C7", v: 1 }] : []; } });
    s.push({ fala: "E o guindaste ergue mais um andar.", anim: "guindaste", ops: opsGuindaste });
    s.push({ fala: "Último: o 2º andar vai ganhar nome de salão de festas.", anim: "jair", ops: function (L2) { var a = andaresDoPredio(L2).dentro[1]; return a ? [{ op: "rename", aba: a.nome, novo: nomeAndar(2) + " - FESTAS" }] : []; } });
  }
  return s;
}
function opsDia(FA, d) {
  var ops = [{ op: "set", aba: ABA.fach, end: "C3", v: d.h === 0 ? "00h" : d.h + "h" }];
  FA.lados.forEach(function (L, i) {
    for (var r = 0; r < FA.HF; r++) ops.push({ op: "set", aba: ABA.fach, end: A(FA.L0 + r, L.occ), v: d.lados[i].occ[r] });
    for (var c = L.w0; c <= L.w1; c++) ops.push({ op: "set", aba: ABA.fach, end: A(L.esc, c), v: d.lados[i].esc[c - L.w0] });
  });
  ops.push({ op: "set", aba: ABA.fach, end: A(FA.fundos.cort[0], FA.fundos.cort[1]), v: d.cort });
  return ops;
}
function opsGuindaste(L) {
  var B = andaresDoPredio(L), d = B.dentro;
  if (!d.length || d.length >= MAXANDARES) return [];
  var ult = d[d.length - 1], novo = nomeAndar(d.length + 1);
  if (aba(L, novo)) novo = nomeAndar(d.length + 1) + " - NOVO";
  return [{ op: "copy", aba: ult.nome, novo: novo, depoisDe: ult.nome }, { op: "f", aba: novo, end: "C3", f: "=" + q(ult.nome) + "!C11" }];
}
// duas sabotagens: a ENTRADA de um andar puxando do andar errado e um trecho que pula um vizinho
function sabotagem(P, g, L, st) {
  var d = andaresDoPredio(L).dentro, ops = [];
  if (d.length >= 3) { var k1 = g.ent(3, d.length), a = d[k1 - 1]; ops.push({ op: "f", aba: a.nome, end: "C3", f: "=" + q(d[k1 - 3].nome) + "!C11", sab: true }); }
  var k2 = g.ent(1, Math.min(2, d.length)), b = d[k2 - 1], ala = P.alas[g.ent(0, 1)], i = g.ent(3, ala.trechos.length - 2);
  if (b) {
    var desl = (st.desl || {})[b.id], t = ajusta(ala.trechos[i], desl), t2 = ajusta(ala.trechos[i - 2], desl);
    ops.push({ op: "f", aba: b.nome, end: A(t[0], t[1]), f: "=" + A(t2[0], t2[1]) + "-$C$4", sab: true });
  }
  return ops;
}

// ---------------------------------------------------------------- missões: condição de vitória (lida da pasta)
function arqRe(nome) { return new RegExp("\\[" + nome.split(".")[0] + "[^\\]]*\\.xls[xmb]?\\]", "i"); }
function aponta(f, alvo, nomes) { // a fórmula usa a célula alvo (C7) diretamente ou por um nome que aponta para ela?
  var fs = String(f || "").toUpperCase(), x = alvo.toUpperCase();
  var re = new RegExp("(^|[^A-Z0-9_!$])\\$?" + x.replace(/\d+/, "") + "\\$?" + x.replace(/[A-Z]+/, "") + "(?![0-9])");
  if (re.test(fs.replace(/'[^']*'!\$?[A-Z]+\$?\d+/g, ""))) return true;
  return (nomes || []).some(function (nm) { return new RegExp("\\$" + x.replace(/\d+/, "") + "\\$" + x.replace(/[A-Z]+/, "") + "$").test(String(nm.formula || "").toUpperCase()) && new RegExp("(^|[^A-Z0-9_])" + nm.nome.toUpperCase() + "([^A-Z0-9_(]|$)").test(fs); });
}
function condMissao(m, L, J) {
  var T = aba(L, ABA.terreo), c3 = pega(T, 3, 3), c8 = pega(T, 8, 3), c9 = pega(T, 9, 3), c10 = pega(T, 10, 3);
  var proj = [c8, c9, c10], pv = [ARQ.projeto.B8, ARQ.projeto.B9, ARQ.projeto.B10];
  function lig(x, re) { return eForm(x.f) && re.test(String(x.f)); }
  if (m.missao === "ligar") {
    var a = lig(c3, arqRe(ARQ.companhia.nome)) && num(c3.v) === ARQ.companhia.B3, b = proj.every(function (x, i) { return lig(x, arqRe(ARQ.projeto.nome)) && Math.abs(num(x.v) - pv[i]) < 1e-9; });
    return { ok: a && b, msg: (a ? "✅ COMPANHIA ligada" : "⬜ TÉRREO!C3 ainda não tem vínculo com COMPANHIA.xlsx") + " · " + (b ? "✅ PROJETO ligado" : "⬜ TÉRREO!C8:C10 ainda sem vínculo com PROJETO.xlsx") };
  }
  if (m.missao === "reajuste") { var ok = lig(c3, arqRe(ARQ.companhia.nome)) && num(c3.v) === m.valor; return { ok: ok, msg: ok ? "✅ reajuste chegou: " + m.valor + " V" : "⬜ TÉRREO!C3 mostra " + c3.v + " (esperado " + m.valor + " V vindo da COMPANHIA)" }; }
  if (m.missao === "gerador") { var og = lig(c3, arqRe(ARQ.gerador.nome)) && num(c3.v) === ARQ.gerador.B3; return { ok: og, msg: og ? "✅ prédio no gerador" : "⬜ TÉRREO!C3 ainda não puxa do GERADOR.xlsx" }; }
  if (m.missao === "entrega") {
    var cq = proj.every(function (x, i) { return !eForm(x.f) && Math.abs(num(x.v) - pv[i]) < 1e-9; }), gg = lig(c3, arqRe(ARQ.gerador.nome));
    return { ok: cq && gg, msg: (cq ? "✅ PROJETO quebrado (valores mantidos)" : "⬜ TÉRREO!C8:C10 ainda são vínculos") + " · " + (gg ? "✅ energia no gerador" : "⚠️ o vínculo com o GERADOR sumiu!") };
  }
  if (m.missao === "cobertura") { return { ok: J.integro, msg: J.integro ? "✅ ordem das guias certa" : "⬜ " + (J.msgs[0] || "ordem das guias") }; }
  if (m.missao === "disjuntor") {
    var a1 = aba(L, nomeAndar(1)), n = 0;
    J.lamps.forEach(function (l) { if (l.tipo === "medidor" && aponta(l.f, "C7", L.nomes)) n++; });
    return { ok: false, parcial: n, msg: "🔌 " + n + " medidores já puxam do disjuntor novo" };
  }
  if (m.missao === "apagao") return { ok: J.tudo, msg: J.tudo ? "✅ prédio aceso de novo" : "⬜ ainda há lâmpadas apagadas" };
  return { ok: true, msg: "" };
}

// ---------------------------------------------------------------- pontuação
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, PLAQ = 5, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS + PLAQ; // 425
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
function pontosFase(fase, x) { // x = { venceu, falhas, pulou, missoes: { nome: { ok, falhas } } }
  if (!x) return 0;
  if (fase === 7) { var s = 0; ["demolicao", "apagao", "habite"].forEach(function (m) { var y = (x.missoes || {})[m]; if (y && y.ok) s += Math.round(25 * Math.max(0.5, 1 - 0.1 * (y.falhas || 0))); }); return s; }
  if (!x.venceu || x.pulou) return 0;
  return Math.round(VALOR[fase] * Math.max(0.5, 1 - 0.1 * (x.falhas || 0)));
}

// ---------------------------------------------------------------- montagem das abas (listas de operações: o PALCO e os testes usam as mesmas)
// op: set (valor) · f (fórmula) · st (estilo: fill, cor, b, sz, nf, al, it) · w (largura de colunas) · h (altura de linhas) · borda
var COR = { parede: "#3A3F44", vazio: "#2C3E50", caixa: "#E67E22", quadro: "#0B2545", ouro: "#FFD447", mor: "#F3E9D2", jan: "#1B2631", ceu: "#0B1D33" };
function cab(ops, aba, titulo, sub) {
  ops.push({ op: "grade", aba: aba });
  ops.push({ op: "set", aba: aba, end: "B1", v: titulo }, { op: "st", aba: aba, end: "B1", b: 1, sz: 16, cor: "#0B2545" }, { op: "h", aba: aba, lin: "1:1", px: 30 });
  if (sub) ops.push({ op: "set", aba: aba, end: "B2", v: sub }, { op: "st", aba: aba, end: "B2", it: 1, cor: "#5D6D7E", sz: 9 });
}
function quadro(ops, aba, vals, nf) { // painel B3:C11
  PAINEL.forEach(function (p, i) {
    ops.push({ op: "set", aba: aba, end: "B" + p[0], v: p[1] });
    var v = vals[i];
    if (typeof v === "string" && v.charAt(0) === "=") ops.push({ op: "f", aba: aba, end: "C" + p[0], f: v }); else ops.push({ op: "set", aba: aba, end: "C" + p[0], v: v });
    if (nf[i]) ops.push({ op: "st", aba: aba, end: "C" + p[0], nf: nf[i] });
  });
  ops.push({ op: "st", aba: aba, end: "B3:C11", fill: COR.quadro, cor: "#FFFFFF" }, { op: "st", aba: aba, end: "C3:C11", cor: COR.ouro, b: 1, al: "Center" },
    { op: "st", aba: aba, end: "B9:C11", it: 1 }, { op: "borda", aba: aba, end: "B3:C11", cor: "#1F4E79" }, { op: "h", aba: aba, lin: "3:11", px: 22 });
}
function opsAndar(P, nome) {
  var ops = [], ult = colL(P.maxC);
  cab(ops, nome, "🏢 TORRE VIVA · EDIFÍCIO AURORA · " + nome, "Quadro do andar à esquerda · corredores e apartamentos à direita · 💡 amarelo = fio certo · 🔴 trocado · 🟣 falso (número digitado) · ⚫ cortado");
  ops.push({ op: "w", aba: nome, col: "A:A", px: 10 }, { op: "w", aba: nome, col: "B:B", px: 190 }, { op: "w", aba: nome, col: "C:C", px: 74 }, { op: "w", aba: nome, col: "D:E", px: 12 },
    { op: "w", aba: nome, col: "F:" + ult, px: 46 }, { op: "h", aba: nome, lin: "5:" + P.SR, px: 24 }, { op: "st", aba: nome, end: "F3:" + ult + P.maxR, al: "Center", sz: 9 });
  quadro(ops, nome, [P.E, P.P, P.C, 1, "—", P.Q, "=SUM(" + P.morCols.join(",") + ")", "=SUM(" + P.medCols.join(",") + ")", "=C3-C8"], [NF.v, NF.v, NF.w, "0", "0", NF.v, NF.mor, NF.w, NF.v]);
  ops.push({ op: "st", aba: nome, end: "B7:C7", cor: "#5D6D7E" });
  ops.push({ op: "st", aba: nome, end: A(5, P.F) + ":" + A(P.SR, P.EC), fill: COR.parede });
  P.alas.forEach(function (ala) {
    ops.push({ op: "f", aba: nome, end: A(ala.caixa[0], ala.caixa[1]), f: "=$C$3" }, { op: "st", aba: nome, end: A(ala.caixa[0], ala.caixa[1]), fill: COR.caixa, cor: "#FFFFFF", b: 1, nf: '"⚡"0' });
    ala.trechos.forEach(function (t) { ops.push({ op: "st", aba: nome, end: A(t[0], t[1]), fill: COR.vazio, cor: "#BDC3C7", nf: NF.v }); });
  });
  P.aptos.forEach(function (ap, j) {
    ops.push({ op: "set", aba: nome, end: A(ap.mor[0], ap.mor[1]), v: P.mor[j] }, { op: "st", aba: nome, end: A(ap.mor[0], ap.mor[1]), fill: COR.mor, cor: "#5B4636", nf: NF.mor },
      { op: "st", aba: nome, end: A(ap.med[0], ap.med[1]), fill: COR.vazio, cor: "#BDC3C7", nf: NF.w },
      { op: "set", aba: nome, end: A(ap.mor[0] - 1, ap.mor[1]), v: ap.nome.replace("APTO ", "") }, { op: "st", aba: nome, end: A(ap.mor[0] - 1, ap.mor[1]), cor: "#AEB6BF", sz: 8 });
  });
  ops.push({ op: "set", aba: nome, end: "B" + (P.DR - 1), v: "🏠 DECORADO · exemplo pronto: clique e aperte F2" }, { op: "st", aba: nome, end: "B" + (P.DR - 1), b: 1, cor: "#B9770E" });
  var d = P.dec;
  ops.push({ op: "f", aba: nome, end: A(d.caixa[0], d.caixa[1]), f: "=$C$3" }, { op: "st", aba: nome, end: A(d.caixa[0], d.caixa[1]), fill: COR.caixa, cor: "#FFFFFF", b: 1, nf: '"⚡"0' });
  d.trechos.forEach(function (t, i) { var ant = i ? d.trechos[i - 1] : d.caixa; ops.push({ op: "f", aba: nome, end: A(t[0], t[1]), f: "=" + A(ant[0], ant[1]) + "-" + P.P }, { op: "st", aba: nome, end: A(t[0], t[1]), fill: COR.ouro, nf: NF.v }); });
  ops.push({ op: "set", aba: nome, end: A(d.mor[0], d.mor[1]), v: 3 }, { op: "st", aba: nome, end: A(d.mor[0], d.mor[1]), fill: COR.mor, nf: NF.mor },
    { op: "set", aba: nome, end: "B" + P.DR, v: "cada trecho = vizinho anterior − perda" }, { op: "st", aba: nome, end: "B" + P.DR, it: 1, cor: "#5D6D7E" });
  return ops;
}
function opsDecorado2(P, nome) { // na fase 2 o decorado passa a usar o quadro (com $)
  var d = P.dec, ops = [];
  d.trechos.forEach(function (t, i) { var ant = i ? d.trechos[i - 1] : d.caixa; ops.push({ op: "f", aba: nome, end: A(t[0], t[1]), f: "=" + A(ant[0], ant[1]) + "-$C$4" }); });
  ops.push({ op: "f", aba: nome, end: A(d.med[0], d.med[1]), f: "=" + A(d.mor[0], d.mor[1]) + "*$C$5*$C$6" }, { op: "st", aba: nome, end: A(d.med[0], d.med[1]), fill: COR.ouro, nf: NF.w },
    { op: "set", aba: nome, end: "B" + P.DR, v: "trecho = anterior − $C$4 · medidor = moradores × $C$5 × $C$6" });
  return ops;
}
function opsTerreo(P) {
  var ops = [], n = ABA.terreo, ult = colL(P.maxC);
  cab(ops, n, "🏢 TORRE VIVA · TÉRREO · portaria e quadro geral", "A SAÍDA do térreo (C11) alimenta o ANDAR 1. Cada andar puxa a SAÍDA do andar de baixo.");
  ops.push({ op: "w", aba: n, col: "A:A", px: 10 }, { op: "w", aba: n, col: "B:B", px: 190 }, { op: "w", aba: n, col: "C:C", px: 74 }, { op: "w", aba: n, col: "D:E", px: 12 }, { op: "w", aba: n, col: "F:" + ult, px: 46 });
  quadro(ops, n, [P.terreo.E, "—", "—", "—", "—", P.terreo.Q, 0, P.terreo.sag, "=C3-C8"], [NF.v, 0, 0, 0, 0, NF.v, NF.mor, NF.w, NF.v]);
  ops.push({ op: "set", aba: n, end: "B9", v: "MORADORES NO TÉRREO" }, { op: "set", aba: n, end: "B10", v: "CONSUMO DO SAGUÃO (W)" }, { op: "set", aba: n, end: "B3", v: "⚡ ENTRADA GERAL (V)" },
    { op: "st", aba: n, end: A(5, P.F) + ":" + A(P.SR, P.EC), fill: "#D7CCC8" }, { op: "set", aba: n, end: A(5, P.F), v: "🚪 PORTARIA" }, { op: "st", aba: n, end: A(5, P.F), b: 1, cor: "#4E342E" });
  return ops;
}
function opsCobertura(P) {
  var ops = [], n = ABA.cob, ult = colL(P.maxC);
  cab(ops, n, "🏢 TORRE VIVA · COBERTURA · caixa d'água e casa de máquinas", "TÉRREO e COBERTURA são as abas-limite do prédio: o que estiver entre as duas guias é prédio.");
  ops.push({ op: "w", aba: n, col: "A:A", px: 10 }, { op: "w", aba: n, col: "B:B", px: 190 }, { op: "w", aba: n, col: "C:C", px: 74 }, { op: "w", aba: n, col: "D:E", px: 12 }, { op: "w", aba: n, col: "F:" + ult, px: 46 });
  quadro(ops, n, ["—", "—", "—", "—", "—", "—", P.cob.mor, P.cob.maq, "—"], [0, 0, 0, 0, 0, 0, NF.mor, NF.w, 0]);
  ops.push({ op: "set", aba: n, end: "B9", v: "MORADORES (zelador)" }, { op: "set", aba: n, end: "B10", v: "CONSUMO DAS MÁQUINAS (W)" },
    { op: "st", aba: n, end: A(5, P.F) + ":" + A(P.SR, P.EC), fill: "#AED6F1" }, { op: "set", aba: n, end: A(5, P.F), v: "💧 CAIXA D'ÁGUA · ⚙️ ELEVADORES" }, { op: "st", aba: n, end: A(5, P.F), b: 1, cor: "#1B4F72", al: "Left" });
  return ops;
}
function opsCentral(P, CE) {
  var ops = [], n = ABA.central;
  cab(ops, n, "🎛️ TORRE VIVA · CENTRAL DO PRÉDIO", "Os totais do prédio inteiro: uma fórmula 3D em cada célula amarela.");
  ops.push({ op: "w", aba: n, col: "A:A", px: 10 }, { op: "w", aba: n, col: "B:B", px: 430 }, { op: "w", aba: n, col: "C:C", px: 110 }, { op: "w", aba: n, col: "D:D", px: 300 });
  CE.forEach(function (t) {
    ops.push({ op: "set", aba: n, end: "B" + t.r, v: t.rot }, { op: "st", aba: n, end: "B" + t.r, fill: COR.quadro, cor: "#FFFFFF", b: 1 }, { op: "st", aba: n, end: "C" + t.r, fill: COR.vazio, cor: "#BDC3C7", nf: t.nf, al: "Center" },
      { op: "set", aba: n, end: "D" + t.r, v: "soma " + t.alvo + " de TÉRREO até COBERTURA" }, { op: "st", aba: n, end: "D" + t.r, it: 1, cor: "#5D6D7E" });
  });
  ops.push({ op: "h", aba: n, lin: "4:7", px: 26 }, { op: "set", aba: n, end: "B9", v: "🧮 =SOMA( · clique na guia TÉRREO · Shift+clique na guia COBERTURA · clique na célula (ou arraste o intervalo) · Enter" },
    { op: "st", aba: n, end: "B9", it: 1, cor: "#B9770E" });
  return ops;
}
function opsFachada(FA, d) {
  var ops = [], n = ABA.fach;
  cab(ops, n, "🌆 TORRE VIVA · FACHADA", "Cada janela = OCUPAÇÃO do andar × ESCURIDÃO daquele lado (nos fundos, × CORTINAS). Uma fórmula por lado, copiada para as janelas.");
  ops.push({ op: "w", aba: n, col: "A:A", px: 10 }, { op: "w", aba: n, col: "B:B", px: 46 }, { op: "w", aba: n, col: "C:" + colL(FA.maxC + 1), px: 44 },
    { op: "h", aba: n, lin: FA.L0 + ":" + (FA.L0 + FA.HF - 1), px: 24 }, { op: "st", aba: n, end: "B3:" + colL(FA.maxC + 1) + (FA.maxR + 8), al: "Center", sz: 9 },
    { op: "set", aba: n, end: "B3", v: "🕖" }, { op: "set", aba: n, end: "C3", v: d.h + "h" }, { op: "st", aba: n, end: "C3", b: 1, sz: 12, cor: "#B9770E" });
  for (var r = 0; r < FA.HF; r++) ops.push({ op: "set", aba: n, end: A(FA.L0 + r, 2), v: (FA.HF - r) + "º" });
  ops.push({ op: "st", aba: n, end: "B" + FA.L0 + ":B" + (FA.L0 + FA.HF - 1), b: 1, cor: "#5D6D7E" });
  FA.lados.forEach(function (L, i) {
    var ultR = FA.L0 + FA.HF - 1;
    ops.push({ op: "set", aba: n, end: A(4, L.w0), v: L.nome }, { op: "st", aba: n, end: A(4, L.w0), b: 1, cor: "#0B2545", al: "Left" },
      { op: "set", aba: n, end: A(FA.L0 - 1, L.occ), v: "OCUP." }, { op: "st", aba: n, end: A(FA.L0 - 1, L.occ), sz: 7, cor: "#2471A3", b: 1 },
      { op: "set", aba: n, end: A(L.esc, i === 1 ? L.w0 - 1 : L.occ), v: "ESC." }, { op: "st", aba: n, end: A(L.esc, i === 1 ? L.w0 - 1 : L.occ), sz: 7, cor: "#5D6D7E", b: 1 },
      { op: "st", aba: n, end: A(FA.L0, L.w0) + ":" + A(ultR, L.w1), fill: COR.jan, cor: "#566573", nf: NF.pct },
      { op: "st", aba: n, end: A(FA.L0, L.occ) + ":" + A(ultR, L.occ), fill: "#D6EAF8", cor: "#1B4F72", nf: NF.pct },
      { op: "st", aba: n, end: A(L.esc, L.w0) + ":" + A(L.esc, L.w1), fill: "#D5D8DC", cor: "#1C2833", nf: NF.pct },
      { op: "borda", aba: n, end: A(FA.L0, L.w0) + ":" + A(ultR, L.w1), cor: "#0B2545" });
  });
  ops.push({ op: "set", aba: n, end: A(3, FA.fundos.cort[1] - 1), v: "CORTINAS →" }, { op: "st", aba: n, end: A(3, FA.fundos.cort[1] - 1), sz: 7, b: 1, cor: "#6C3483" },
    { op: "st", aba: n, end: A(FA.fundos.cort[0], FA.fundos.cort[1]), fill: "#E8DAEF", cor: "#4A235A", nf: NF.pct, b: 1 });
  // decorado: uma minifachada pronta
  var r0 = FA.maxR + 3;
  ops.push({ op: "set", aba: n, end: "B" + r0, v: "🏠 DECORADO" }, { op: "st", aba: n, end: "B" + r0, b: 1, cor: "#B9770E", al: "Left" },
    { op: "set", aba: n, end: A(r0 + 1, 4), v: 0.5 }, { op: "set", aba: n, end: A(r0 + 1, 5), v: 1 }, { op: "set", aba: n, end: A(r0 + 2, 3), v: 1 }, { op: "set", aba: n, end: A(r0 + 3, 3), v: 0.5 },
    { op: "f", aba: n, end: A(r0 + 2, 4), f: "=$C" + (r0 + 2) + "*D$" + (r0 + 1) }, { op: "f", aba: n, end: A(r0 + 2, 5), f: "=$C" + (r0 + 2) + "*E$" + (r0 + 1) },
    { op: "f", aba: n, end: A(r0 + 3, 4), f: "=$C" + (r0 + 3) + "*D$" + (r0 + 1) }, { op: "f", aba: n, end: A(r0 + 3, 5), f: "=$C" + (r0 + 3) + "*E$" + (r0 + 1) },
    { op: "st", aba: n, end: A(r0 + 1, 3) + ":" + A(r0 + 3, 5), nf: NF.pct }, { op: "st", aba: n, end: A(r0 + 2, 4) + ":" + A(r0 + 3, 5), fill: COR.ouro },
    { op: "set", aba: n, end: A(r0 + 1, 7), v: "D" + (r0 + 2) + ": =$C" + (r0 + 2) + "*D$" + (r0 + 1) + " · o $ trava o que NÃO pode andar" }, { op: "st", aba: n, end: A(r0 + 1, 7), it: 1, cor: "#5D6D7E", al: "Left" });
  return ops.concat(opsDia(FA, d));
}
function opsFantasma(P, depoisDe) {
  var n = nomeAndar(FANTASMA), ops = [{ op: "add", aba: n, depoisDe: depoisDe }];
  ops.push({ op: "set", aba: n, end: "B1", v: "🕳️ ANDAR 13 · ninguém mora aqui… mas tem um gato puxando energia" });
  quadro(ops, n, ["—", "—", "—", "—", "—", "—", 0, 2400, "—"], [0, 0, 0, 0, 0, 0, NF.mor, NF.w, 0]);
  ops.push({ op: "oculta", aba: n });
  return ops;
}

// estilo de cada lâmpada (o PALCO só repinta quando o estado muda)
function corLamp(l) {
  if (l.st === "ok") {
    if (l.tipo === "janela") { var t = Math.max(0, Math.min(1, num(l.v))), a = [27, 38, 49], b = [255, 212, 71], m = a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); });
      return { fill: "#" + m.map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").toUpperCase(), cor: t > 0.5 ? "#3D2C00" : "#F4D03F" }; }
    return { fill: COR.ouro, cor: "#3D2C00" };
  }
  return { errado: { fill: "#C0392B", cor: "#FFFFFF" }, falso: { fill: "#6C3483", cor: "#FFFFFF" }, erro: { fill: "#111111", cor: "#FF5252" }, vazio: { fill: l.tipo === "janela" ? COR.jan : COR.vazio, cor: "#BDC3C7" } }[l.st];
}

if (PALCO.teste) PALCO.teste.torre = { planta: planta, fachada: fachada, centralDe: centralDe, diaHora: diaHora, HORAS: HORAS, julga: julga, estadoDe: estadoDe,
  andaresDoPredio: andaresDoPredio, solucao: solucao, opsEntradas: opsEntradas, roteiro: roteiro, opsDia: opsDia, condMissao: condMissao, aponta: aponta,
  pontosFase: pontosFase, VALOR: VALOR, TOTAL: TOTAL, ARQ: ARQ, A: A, rc: rc, colL: colL, q: q, ajusta: ajusta, Sorte: Sorte, NANDARES: NANDARES, PAINEL: PAINEL, numAndar: numAndar,
  opsAndar: opsAndar, opsDecorado2: opsDecorado2, opsTerreo: opsTerreo, opsCobertura: opsCobertura, opsCentral: opsCentral, opsFachada: opsFachada, opsFantasma: opsFantasma,
  opsGuindaste: opsGuindaste, sabotagem: sabotagem, corLamp: corLamp, ABA: ABA, nomeAndar: nomeAndar };

// ================================================================ INTERFACE
var FASES = [null,
  { nome: "O CORREDOR", ic: "💡", cor: "#B9770E", regra: "referência relativa", aba: nomeAndar(1),
    dica: "Olhe a primeira lâmpada vermelha e a que veio antes dela. Cada trecho pega a tensão de quem? Ao arrastar, o endereço anda junto. Na curva do corredor, quem é o vizinho anterior? Comece o segmento novo com uma fórmula nova." },
  { nome: "O DISJUNTOR", ic: "🔌", cor: "#1F6F8B", regra: "referência absoluta ($), F4 e nome", aba: nomeAndar(1),
    dica: "Clique num medidor longe do primeiro e aperte F2: as cores mostram de onde ele puxa. O endereço do quadro andou junto com a cópia? F4 trava ($C$5). Um nome (Caixa de Nome, à esquerda da barra de fórmulas) é um cadeado que se lê, e o Ctrl+F3 muda para onde ele aponta." },
  { nome: "A FACHADA", ic: "🌆", cor: "#6C3483", regra: "referência mista ($A1 e A$1)", aba: ABA.fach,
    dica: "Só a primeira coluna de janelas acendeu? Então o endereço que devia ficar preso numa coluna andou para o lado. Só a primeira linha? Foi a linha. Ponha $ só na parte que não pode andar: a OCUPAÇÃO fica numa coluna; a ESCURIDÃO fica numa linha. F4 gira: $C8 → C8 … até achar." },
  { nome: "OS ANDARES", ic: "🏗️", cor: "#117A65", regra: "referência a outra aba", aba: nomeAndar(1),
    dica: "A cópia da guia leva as ligações de dentro da aba, mas a ligação com OUTRA aba continua olhando para a mesma aba de antes. Em cada andar, a ENTRADA (C3) olha para a SAÍDA (C11) do andar de baixo: digite =, clique na guia do andar de baixo, clique em C11, Enter. As aspas aparecem sozinhas por causa do espaço no nome." },
  { nome: "A PRUMADA", ic: "🧱", cor: "#922B21", regra: "referência 3D", aba: ABA.central,
    dica: "=SOMA( · clique na guia TÉRREO · segure Shift e clique na guia COBERTURA · clique na célula (ou arraste o intervalo) · Enter. Andar novo entre as duas guias entra sozinho; guia que sai do bloco sai da conta." },
  { nome: "A COMPANHIA", ic: "🔗", cor: "#283747", regra: "vínculo com outro arquivo", aba: ABA.terreo,
    dica: "Abra o arquivo baixado (Habilitar Edição), copie a célula (Ctrl+C), volte para a sua pasta, clique no destino e use Página Inicial › Colar › Colar Vínculo. Para trocar de arquivo ou quebrar: Dados › Editar Links (ou Links da Pasta de Trabalho)." },
  { nome: "A VISTORIA", ic: "🧯", cor: "#7A1F2B", regra: "#REF!, recortar × copiar e auditoria (inversão)", aba: nomeAndar(1),
    dica: "Comece por uma lâmpada vermelha e ande para trás com Ctrl+[ (vai para a célula de onde ela puxa). Antes da demolição, Fórmulas › Rastrear Dependentes mostra quem morre junto. Recortar (Ctrl+X) leva as ligações para o lugar novo; copiar (Ctrl+C) deixa todo mundo apontando para a célula que vai sumir." }];

var CSS = ".tv-canvas{width:100%;max-width:320px;display:block;margin:4px auto;border-radius:10px;background:#0B1D33}" +
  ".tv-cont{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center;font-size:10px;margin-top:6px}.tv-cont div{background:var(--navy);border-radius:6px;padding:4px}.tv-cont b{display:block;font-size:15px}" +
  ".tv-balao{position:relative;background:#F3E9D2;color:#1B1B1B;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:600;margin:8px 0 4px 34px;min-height:38px}" +
  ".tv-balao:before{content:'🧹';position:absolute;left:-34px;top:2px;font-size:26px}.tv-balao.k:before{content:'👩‍🚒'}.tv-balao.d:before{content:'👷‍♀️'}" +
  ".tv-cd{width:70px;height:70px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 22px Consolas,monospace;color:#FFD447;margin:4px auto}" +
  ".tv-diario{font:11px Consolas,monospace;max-height:110px;overflow:auto;background:#06121f;border:1px solid #1F4E79;border-radius:8px;padding:6px;color:#AED6F1}" +
  ".tv-diario div{border-bottom:1px dashed #1F3A5F;padding:2px 0}.tv-fio{font:12px Consolas,monospace;background:#06121f;border-radius:8px;padding:6px 8px;margin-top:6px;min-height:20px}" +
  ".tv-ok{color:#58D68D}.tv-ruim{color:#FF7675}.tv-passos{display:flex;gap:3px;margin:6px 0}.tv-passos i{flex:1;height:7px;border-radius:3px;background:#2E4A6B}.tv-passos i.f{background:#2E9E5B}.tv-passos i.a{background:#D9A441;animation:pisca 1s infinite}.tv-passos i.x{background:#BC1F36}" +
  "@keyframes tvtreme{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}.tv-treme{animation:tvtreme .25s 3}" +
  ".tv-maq{white-space:pre-wrap}.tv-lig{font-size:12px;line-height:1.6}.tv-lig a{color:#FFD447}";
function injetaCSS() { if (!document.getElementById("torre6css")) { var s = document.createElement("style"); s.id = "torre6css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function nb(x, d) { return typeof x === "number" ? x.toLocaleString("pt-BR", { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d }) : String(x); }
function dims(end) { var p = String(end).split(":"), a = rc(p[0]), b = rc(p[1] || p[0]); return [b[0] - a[0] + 1, b[1] - a[1] + 1]; }
function mat(end, v) { var d = dims(end), m = []; for (var i = 0; i < d[0]; i++) { var l = []; for (var j = 0; j < d[1]; j++) l.push(v); m.push(l); } return m; }
var URL_ARQ = "https://gustavotatin.github.io/palco-excel/plataforma/arquivos/";
var VBA_PRONTO = false; // o .xlsm da Torre Viva ainda não foi publicado: o cartão avisa "em breve"

return function torre(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_torre6_" + U, P = planta(U), FA = fachada(U), CE = centralDe(P);
  var st = { inicio: 0, fase: {}, disjNovo: false, desl: {}, plaq: false, bonus: null, fantasma: false, vba: null, montada: {} };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, falhas: 0, dica: false, pulou: false, tent: 0, missoes: {}, meia: false }); }
  function ptsF(k) { var x = st.fase[k]; if (!x) return 0; var p = pontosFase(k, x); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return s + (st.plaq ? PLAQ : 0) + (st.bonus || 0); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }

  // ============================================================ EXCEL: executar operações e ler o prédio
  async function executa(ops) {
    ops = ops || [];
    var i = 0;
    while (i < ops.length) {
      await Excel.run(async function (ctx) {
        var wb = ctx.workbook, n = 0;
        function W(nome) { return wb.worksheets.getItem(nome); }
        for (; i < ops.length; i++) {
          var o = ops[i];
          if (o.op === "entradas") { i++; await ctx.sync(); var Lx = await le(); ops = ops.slice(0, i).concat(opsEntradas(Lx), ops.slice(i)); return; }
          if (o.op === "set" || o.op === "rot") W(o.aba).getRange(o.end).values = [[o.v]];
          else if (o.op === "f") W(o.aba).getRange(o.end).formulas = [[o.f]];
          else if (o.op === "st") {
            var g = W(o.aba).getRange(o.end), fm = g.format;
            if (o.fill) fm.fill.color = o.fill; if (o.cor) fm.font.color = o.cor; if (o.b) fm.font.bold = true; if (o.it) fm.font.italic = true;
            if (o.sz) fm.font.size = o.sz; if (o.al) fm.horizontalAlignment = o.al; if (o.nf) g.numberFormat = mat(o.end, o.nf);
          }
          else if (o.op === "w") W(o.aba).getRange(o.col).format.columnWidth = o.px * 0.75;
          else if (o.op === "h") W(o.aba).getRange(o.lin).format.rowHeight = o.px * 0.75;
          else if (o.op === "borda") { var gb = W(o.aba).getRange(o.end); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { try { var x = gb.format.borders.getItem(b); x.style = "Continuous"; x.color = o.cor; } catch (e) {} }); }
          else if (o.op === "alvo") { var ga = W(o.aba).getRange(o.end); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = ga.format.borders.getItem(b); x.style = "Dash"; x.color = "#FF0000"; x.weight = "Thick"; }); }
          else if (o.op === "grade") { W(o.aba).showGridlines = false; }
          else if (o.op === "copy") { // a cópia herda as exclusões de célula da aba de origem
            var src = W(o.aba); src.load("id"); var nw = src.copy("After", W(o.depoisDe)); await ctx.sync(); nw.name = o.novo; nw.load("id"); await ctx.sync();
            if (st.desl[src.id]) { st.desl[nw.id] = st.desl[src.id].slice(); salva(); }
          }
          else if (o.op === "rename") { W(o.aba).name = o.novo; await ctx.sync(); }
          else if (o.op === "move") {
            var ws = W(o.aba), al = W(o.antesDe || o.depoisDe); ws.load("position"); al.load("position"); await ctx.sync();
            var alvo = o.antesDe ? (ws.position < al.position ? al.position - 1 : al.position) : (ws.position < al.position ? al.position : al.position + 1);
            ws.position = alvo; await ctx.sync();
          }
          else if (o.op === "del") {
            var wd = W(o.aba); wd.load("id"); await ctx.sync();
            wd.getRange(o.end).delete("Up"); await ctx.sync();
            var p = rc(o.end); (st.desl[wd.id] = st.desl[wd.id] || []).push(p); salva();
          }
          else if (o.op === "add") { var na = wb.worksheets.add(o.aba); await ctx.sync(); var dep = W(o.depoisDe); dep.load("position"); na.load("position"); await ctx.sync(); na.position = dep.position + 1; await ctx.sync(); }
          else if (o.op === "oculta") { W(o.aba).visibility = "Hidden"; await ctx.sync(); }
          if (++n % 400 === 0) await ctx.sync();
        }
        await ctx.sync();
      });
    }
  }
  // ---- foto do prédio (fase 7): guardada quando a vistoria começa com tudo aceso; restaurada quando ela reprova
  function fotoDe(L) {
    return { desl: JSON.parse(JSON.stringify(st.desl || {})), abas: L.abas.map(function (a) { return { id: a.id, nome: a.nome, pos: a.pos, f: a.f }; }) };
  }
  async function restaura() {
    var F7 = st.foto7; if (!F7) return;
    await insiste(async function () {
      await Excel.run(async function (ctx) {
        var wss = ctx.workbook.worksheets; wss.load("items/name,items/id"); await ctx.sync();
        var ids = {}; F7.abas.forEach(function (a) { ids[a.id] = a; });
        var vivas = {}; wss.items.forEach(function (w) { vivas[w.id] = true; });
        var abas7 = F7.abas.filter(function (a) { return vivas[a.id]; }); // aba que o aluno apagou não tem como voltar
        // 1) abas do prédio criadas durante a vistoria (guindaste) saem
        wss.items.forEach(function (w) { if (!ids[w.id] && eDoPredio(w.name)) { w.delete(); delete st.desl[w.id]; } });
        await ctx.sync();
        // 2) células demolidas voltam (inserir empurrando para baixo desfaz o "excluir puxando para cima")
        abas7.forEach(function (a) {
          var agora = (st.desl || {})[a.id] || [], antes = (F7.desl || {})[a.id] || [], w = wss.getItem(a.id);
          for (var i = agora.length - 1; i >= antes.length; i--) {
            var end = A(agora[i][0], agora[i][1]), g = w.getRange(end); g.insert("Down");
            var c = w.getRange(end); c.format.fill.color = COR.caixa; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; c.numberFormat = [['"⚡"0']];
            ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { try { c.format.borders.getItem(b).style = "None"; } catch (e) {} });
          }
        });
        await ctx.sync();
        abas7.forEach(function (a) { st.desl[a.id] = ((F7.desl || {})[a.id] || []).slice(); }); salva(); // se o Excel falhar depois daqui, não insere de novo
        // 3) nomes das guias (primeiro um nome provisório, para não colidir), 4) ordem, 5) fórmulas
        abas7.forEach(function (a, i) { var w = wss.getItem(a.id); w.name = "tv_tmp_" + i; });
        await ctx.sync();
        abas7.forEach(function (a) { wss.getItem(a.id).name = a.nome; });
        await ctx.sync();
        abas7.slice().sort(function (x, y) { return x.pos - y.pos; }).forEach(function (a) { wss.getItem(a.id).position = a.pos; });
        await ctx.sync();
        abas7.forEach(function (a) { if (a.f && a.f.length) wss.getItem(a.id).getRange("A1:" + A(a.f.length, a.f[0].length)).formulas = a.f; });
        await ctx.sync();
      });
    });
    st.desl = JSON.parse(JSON.stringify(F7.desl || {})); salva(); tinta = {};
  }
  function resolve(x, L) { return typeof x === "function" ? x(L) : (x || []); }
  async function novaAba(nome, antesDe, depoisDe) { // cria a aba no lugar certo (se já existir, apaga antes)
    await Excel.run(async function (ctx) {
      var v = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync();
      if (!v.isNullObject) { v.delete(); await ctx.sync(); }
      var ws = ctx.workbook.worksheets.add(nome); await ctx.sync();
      var ref = antesDe || depoisDe ? ctx.workbook.worksheets.getItemOrNullObject(antesDe || depoisDe) : null;
      if (ref) { await ctx.sync(); if (!ref.isNullObject) { ref.load("position"); ws.load("position"); await ctx.sync(); ws.position = antesDe ? (ws.position < ref.position ? ref.position - 1 : ref.position) : (ws.position < ref.position ? ref.position : ref.position + 1); } }
      ws.activate(); await ctx.sync();
    });
  }
  function eDoPredio(nome) { var n = semAcento(nome); return n === semAcento(ABA.central) || n === semAcento(ABA.terreo) || n === semAcento(ABA.cob) || n === semAcento(ABA.fach) || !!numAndar(nome); }
  // prazo para uma chamada ao Excel (enquanto o aluno está editando uma célula, o Excel segura as chamadas)
  function comPrazo(pr, ms) { return Promise.race([pr, new Promise(function (_, rej) { setTimeout(function () { rej(new Error("Excel ocupado")); }, ms); })]); }
  async function leSeguro() { for (var t = 0; t < 40; t++) { try { return await comPrazo(le(), 5000); } catch (e) { await dorme(800); } } return le(); }
  async function insiste(fn) { for (var t = 0; t < 40; t++) { try { return await fn(); } catch (e) { await dorme(800); } } return fn(); }
  async function le() {
    return Excel.run(async function (ctx) {
      var wss = ctx.workbook.worksheets; wss.load("items/name,items/id,items/position,items/visibility");
      var nm = ctx.workbook.names; nm.load("items/name,items/formula");
      var at = ctx.workbook.getActiveCell(); at.load("address");
      await ctx.sync();
      var abas = [], rgs = [];
      wss.items.forEach(function (w) {
        if (!eDoPredio(w.name)) return;
        var n = semAcento(w.name), fx = n === semAcento(ABA.fach) ? "A1:" + A(FA.maxR + 6, FA.maxC + 1) : n === semAcento(ABA.central) ? "A1:D10" : "A1:" + A(P.maxR, P.maxC);
        var r = w.getRange(fx); r.load("values,formulas"); rgs.push(r);
        abas.push({ nome: w.name, id: w.id, pos: w.position, visivel: w.visibility === "Visible" });
      });
      await ctx.sync();
      abas.forEach(function (a, i) { a.v = rgs[i].values; a.f = rgs[i].formulas; });
      var ad = String(at.address || ""), m = /^(?:'((?:[^']|'')+)'|([^!]+))!(.+)$/.exec(ad);
      return { abas: abas, nomes: nm.items.map(function (x) { return { nome: x.name, formula: x.formula }; }),
        ativa: m ? { aba: (m[1] || m[2]).replace(/''/g, "'"), end: m[3].replace(/\$/g, "").split(":")[0] } : null };
    });
  }

  // ============================================================ PINTOR (só o que mudou)
  var tinta = {};
  async function pinta(J, forca) {
    var mud = [];
    J.lamps.forEach(function (l) { var cor = corLamp(l), k = l.id + "!" + A(l.r, l.c), s = cor.fill + cor.cor; if (forca || tinta[k] !== s) { tinta[k] = s; mud.push([l, cor]); } });
    if (!mud.length) return;
    await Excel.run(async function (ctx) {
      mud.forEach(function (x) { var g = ctx.workbook.worksheets.getItem(x[0].id).getRange(A(x[0].r, x[0].c)); g.format.fill.color = x[1].fill; g.format.font.color = x[1].cor; });
      await ctx.sync();
    }).catch(function () {});
  }

  // ============================================================ ANIMAÇÕES NA PLANILHA (formas do Office.js)
  var fxN = 0;
  function TIPO(n) { var m = { ellipse: "Ellipse", lightningBolt: "LightningBolt", irregularSeal1: "IrregularSeal1", star5: "Star5", roundRectangle: "RoundRectangle", rectangle: "Rectangle", sun: "Sun", moon: "Moon" }; return (Excel.GeometricShapeType && Excel.GeometricShapeType[n]) || m[n]; }
  async function anima(nome, fn) { try { await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(nome); await fn(ws, ctx); }); } catch (e) { /* sem formas nesta versão: o jogo segue */ } }
  function forma(ws, tipo, x, y, w, h, cor) { var s = ws.shapes.addGeometricShape(TIPO(tipo)); s.name = "tvfx_" + (++fxN); s.left = x - w / 2; s.top = y - h / 2; s.width = w; s.height = h; if (cor) s.fill.setSolidColor(cor); else s.fill.clear(); return s; }
  function poe(s, x, y, w, h) { s.left = x - w / 2; s.top = y - h / 2; s.width = w; s.height = h; }
  async function pos(ws, ctx, ends) { var rs = ends.map(function (e) { var r = ws.getRange(e); r.load("left,top,width,height"); return r; }); await ctx.sync(); return rs.map(function (r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; }); }
  async function limpaFx(nome, pref) { await anima(nome, async function (ws, ctx) { var sh = ws.shapes.load("items/name"); await ctx.sync(); sh.items.forEach(function (s) { if (s.name.indexOf(pref || "tvfx_") === 0) s.delete(); }); await ctx.sync(); }); }
  async function texto(ws, ctx, txt, x, y, w, h, fundo, cor, tam) {
    var s = ws.shapes.addTextBox(txt); s.name = "tvfx_" + (++fxN); s.left = x; s.top = y; s.width = w; s.height = h;
    s.fill.setSolidColor(fundo || "#0B2545"); try { s.lineFormat.visible = false; } catch (e) {}
    try { s.textFrame.textRange.font.color = cor || "#FFFFFF"; s.textFrame.textRange.font.size = tam || 12; s.textFrame.textRange.font.bold = true; s.textFrame.horizontalAlignment = "Center"; s.textFrame.verticalAlignment = "Middle"; } catch (e) {}
    return s;
  }
  async function raio(nome, end) {
    await anima(nome, async function (ws, ctx) {
      var p = (await pos(ws, ctx, [end]))[0], s = forma(ws, "lightningBolt", p.x + p.w, p.y, 10, 10, "#FFD447"); s.lineFormat.color = "#E67E22";
      for (var f = 1; f <= 6; f++) { poe(s, p.x + p.w, p.y, 10 + f * 5, 10 + f * 7); await ctx.sync(); await dorme(30); }
      for (f = 1; f <= 4; f++) { s.fill.transparency = f / 5; await ctx.sync(); await dorme(40); }
      s.delete(); await ctx.sync();
    });
  }
  async function jair(nome, fala, quem) {
    await anima(nome, async function (ws, ctx) {
      var p = (await pos(ws, ctx, ["F3"]))[0], s = await texto(ws, ctx, (quem === "k" ? "👩‍🚒 Inspetora Kátia: " : "🧹 Seu Jair: ") + fala, p.l + 400, p.t - 4, 380, 40, "#F3E9D2", "#1B1B1B", 10);
      for (var f = 1; f <= 8; f++) { s.left = p.l + 400 - f * 50; await ctx.sync(); await dorme(25); }
      await dorme(2200); s.delete(); await ctx.sync();
    });
  }
  async function corrente(nome) { // uma bolinha de luz corre pelos corredores
    await anima(nome, async function (ws, ctx) {
      var sts = [], ps = [];
      for (var a = 0; a < P.alas.length; a++) { var ends = [P.alas[a].caixa].concat(P.alas[a].trechos).map(function (t) { return A(t[0], t[1]); }); ps.push(await pos(ws, ctx, ends)); sts.push(forma(ws, "ellipse", ps[a][0].x, ps[a][0].y, 12, 12, "#FFFFFF")); }
      sts.forEach(function (s) { s.lineFormat.color = "#FFD447"; s.lineFormat.weight = 2; });
      var n = Math.max(ps[0].length, ps[1].length);
      for (var i = 0; i < n; i += 2) { sts.forEach(function (s, j) { var q2 = ps[j][Math.min(i, ps[j].length - 1)]; poe(s, q2.x, q2.y, 12, 12); }); await ctx.sync(); await dorme(18); }
      sts.forEach(function (s) { s.delete(); }); await ctx.sync();
    });
  }
  async function solLua(h) {
    await limpaFx(ABA.fach, "tvsol_");
    await anima(ABA.fach, async function (ws, ctx) {
      var a = (await pos(ws, ctx, [A(2, FA.frente.w0), A(2, FA.fundos.w1)])), t = h === 0 ? 1 : Math.max(0, Math.min(1, (h - 6) / 15)), noite = h >= 18 || h === 0;
      var x = a[0].x + (a[1].x - a[0].x) * t, y = a[0].y + 8 - Math.sin(Math.PI * Math.min(1, t)) * 10;
      var s = forma(ws, noite ? "moon" : "sun", x, y, 26, 26, noite ? "#D5D8DC" : "#FFD447"); s.name = "tvsol_1"; s.lineFormat.color = noite ? "#85929E" : "#E67E22";
      if (noite) for (var i = 0; i < 7; i++) { var e = forma(ws, "star5", a[0].x + (a[1].x - a[0].x) * Math.random(), a[0].y + Math.random() * 12, 9, 9, "#FFFFFF"); e.name = "tvsol_e" + i; e.lineFormat.visible = false; }
      await ctx.sync();
    });
  }
  async function guindaste() {
    await anima(ABA.central, async function (ws, ctx) {
      var p = (await pos(ws, ctx, ["D4", "D7"])), x = p[0].x + 40, y0 = p[1].t + 40, y1 = p[0].t;
      var torreC = forma(ws, "rectangle", x, (y0 + y1) / 2, 8, y0 - y1 + 30, "#F39C12"), lanca = forma(ws, "rectangle", x + 50, y1 - 10, 120, 6, "#F39C12"), laje = forma(ws, "rectangle", x + 95, y0, 70, 14, "#7F8C8D");
      [torreC, lanca, laje].forEach(function (s) { s.lineFormat.color = "#1B1B1B"; });
      for (var f = 1; f <= 14; f++) { poe(laje, x + 95, y0 - (y0 - y1 - 10) * f / 14, 70, 14); await ctx.sync(); await dorme(40); }
      var b = await texto(ws, ctx, "🏗️ ANDAR NOVO ERGUIDO", x - 20, y1 + 20, 220, 30, "#117A65", "#FFFFFF", 12); await ctx.sync(); await dorme(900);
      [torreC, lanca, laje, b].forEach(function (s) { s.delete(); }); await ctx.sync();
    });
  }
  async function bola(nome, end) { // bola de demolição
    await anima(nome, async function (ws, ctx) {
      var p = (await pos(ws, ctx, [end]))[0], cabo = ws.shapes.addLine(p.x + 120, p.t - 80, p.x + 120, p.y, "Straight"); cabo.name = "tvfx_" + (++fxN); cabo.lineFormat.color = "#1B1B1B"; cabo.lineFormat.weight = 2;
      var b = forma(ws, "ellipse", p.x + 120, p.y, 26, 26, "#2C3E50");
      for (var f = 1; f <= 8; f++) { var x = p.x + 120 - 120 * f / 8; cabo.delete(); cabo = ws.shapes.addLine(p.x + 120, p.t - 80, x, p.y, "Straight"); cabo.name = "tvfx_" + (++fxN); cabo.lineFormat.color = "#1B1B1B"; cabo.lineFormat.weight = 2; poe(b, x, p.y, 26, 26); await ctx.sync(); await dorme(35); }
      var ex = forma(ws, "irregularSeal1", p.x, p.y, 10, 10, "#FF7A00"); ex.lineFormat.color = "#FFD447";
      for (f = 1; f <= 6; f++) { poe(ex, p.x, p.y, 10 + f * 9, 10 + f * 9); await ctx.sync(); await dorme(30); }
      [cabo, b, ex].forEach(function (s) { s.delete(); }); await ctx.sync();
    });
  }
  async function faixa(nome, txt, cor) {
    await anima(nome, async function (ws, ctx) {
      var p = (await pos(ws, ctx, ["F6"]))[0], s = await texto(ws, ctx, txt, p.l, p.t, 520, 46, cor || "#2E9E5B", "#FFFFFF", 18);
      s.fill.transparency = 0.9; for (var f = 1; f <= 6; f++) { s.fill.transparency = 0.9 - f * 0.15; await ctx.sync(); await dorme(30); }
      await dorme(1200); s.delete(); await ctx.sync();
    });
  }
  async function fogos(nome) {
    await anima(nome, async function (ws, ctx) {
      var p = (await pos(ws, ctx, ["F5", A(P.SR, P.EC)])), cores = ["#FFD447", "#58D68D", "#FF6B6B", "#7FD1FF", "#F39C12", "#FFFFFF"], v = [];
      for (var o = 0; o < 3; o++) { for (var i = 0; i < 7; i++) { var s = forma(ws, "star5", p[0].x + Math.random() * (p[1].x - p[0].x), p[0].y + Math.random() * (p[1].y - p[0].y), 14 + Math.random() * 18, 14 + Math.random() * 18, cores[(i + o) % 6]); s.lineFormat.visible = false; v.push(s); } await ctx.sync(); await dorme(250); }
      v.forEach(function (s) { s.delete(); }); await ctx.sync();
    });
  }
  async function carimbo() {
    await anima(nomeAndar(1), async function (ws, ctx) {
      var p = (await pos(ws, ctx, ["H7"]))[0], s = await texto(ws, ctx, "✔ HABITE-SE\nEdifício Aurora", p.l, p.t, 260, 80, "#FFFFFF", "#C0392B", 22);
      try { s.lineFormat.visible = true; s.lineFormat.color = "#C0392B"; s.lineFormat.weight = 4; } catch (e) {}
      for (var f = 1; f <= 6; f++) { s.rotation = -3 * f; await ctx.sync(); await dorme(40); }
    });
  }
  async function plaquinha(nome, txt) {
    await anima(nome, async function (ws, ctx) {
      var p = (await pos(ws, ctx, ["D7"]))[0], s = forma(ws, "roundRectangle", p.x + 40, p.y, 90, 22, "#D4AC0D"); s.name = "tvplaq_1"; s.lineFormat.color = "#7D6608";
      try { s.textFrame.textRange.text = "🏷️ " + txt; s.textFrame.textRange.font.size = 9; s.textFrame.textRange.font.bold = true; s.textFrame.textRange.font.color = "#1B1B1B"; } catch (e) {}
      await ctx.sync();
    });
  }
  // fio vivo: linha da célula selecionada até a célula de onde ela puxa
  var ultFio = "", fioLimpas = {};
  function refsDe(f) { var s = String(f || "").replace(/"[^"]*"/g, "").replace(/'[^']*'!\$?[A-Z]+\$?\d+(:\$?[A-Z]+\$?\d+)?/gi, "").replace(/[A-Z0-9_.À-ɏ]+!\$?[A-Z]+\$?\d+(:\$?[A-Z]+\$?\d+)?/gi, ""), m, v = [], re = /(^|[^A-Z0-9_$])\$?([A-Z]{1,3})\$?(\d+)(?![0-9(])/gi; while ((m = re.exec(s))) v.push((m[2] + m[3]).toUpperCase()); return v; }
  function esperadoDe(l) {
    if (l.tipo === "trecho") { var ala = P.alas[l.ala], d = st.desl[l.id], t = l.i ? ajusta(ala.trechos[l.i - 1], d) : null; return t ? A(t[0], t[1]) : null; }
    if (l.tipo === "medidor") { var pm = ajusta(P.aptos[l.j].mor, st.desl[l.id]); return A(pm[0], pm[1]); }
    if (l.tipo === "janela") { var Ld = FA.lados[l.lado]; return A(l.r, Ld.occ); }
    return null;
  }
  async function fioVivo(L, J, out) {
    var at = L.ativa; if (!at) return;
    var l = J.lamps.filter(function (x) { return semAcento(x.aba) === semAcento(at.aba) && A(x.r, x.c) === at.end; })[0];
    var chave = at.aba + "!" + at.end + "|" + (l ? l.f : "");
    if (chave === ultFio) return; ultFio = chave;
    // apaga setas de versões antigas que tenham ficado na aba (uma vez por aba)
    if (!fioLimpas[at.aba]) { fioLimpas[at.aba] = true; try { await limpaFx(at.aba, "tvfio_"); } catch (e) {} }
    if (!l) { out("Selecione uma lâmpada (trecho, medidor, janela) para ver de onde ela puxa."); return; }
    if (!eForm(l.f)) { out(l.st === "falso" ? "🟣 " + at.end + " tem um NÚMERO digitado: fio pintado, não está ligado em nada." : "⬜ " + at.end + " ainda sem fio."); return; }
    var refs = refsDe(l.f), esp = esperadoDe(l), alvo = refs[0];
    var ok = esp ? refs.indexOf(esp) >= 0 : l.st === "ok";
    out((ok ? "✔ " : "✖ ") + at.end + " puxa de " + (refs.length ? refs.join(", ") : "outra aba ou nome") + (esp ? (ok ? " (o vizinho certo)" : " · deveria puxar de " + esp + (l.tipo === "trecho" ? " (o trecho anterior)" : l.tipo === "medidor" ? " (os moradores ao lado)" : "")) : "") + (l.st === "ok" ? " · 💡 aceso" : " · " + l.st), ok);
    // sem setas na planilha (atrapalhavam): o caminho do fio fica só no texto do painel
  }

  // ============================================================ O PRÉDIO EM CORTE (painel)
  var fx = { flash: 0, jair: -1, guindaste: 0, treme: 0 };
  function desenha(cv, E, minha) {
    var ctx = cv.getContext("2d"), W = cv.width = 320, H = cv.height = 340, t0 = performance.now();
    function quadro() {
      if (!vivo(minha) || !document.body.contains(cv)) return;
      var t = (performance.now() - t0) / 1000, L = E.L, J = E.J;
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0B1D33"); g.addColorStop(1, "#1F3A5F"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#145A32"; ctx.fillRect(0, H - 18, W, 18);
      var dx = fx.treme > 0 ? Math.sin(t * 60) * 3 : 0; if (fx.treme > 0) fx.treme--;
      if (!J) { setTimeout(quadro, 150); return; }
      if (E.fase === 3) { desenhaFachada(ctx, J, W, H, t); }
      else {
        var por = {}; J.lamps.forEach(function (l) { var x = por[l.id] || (por[l.id] = { ok: 0, errado: 0, falso: 0, erro: 0, vazio: 0, n: 0 }); x[l.st]++; x.n++; });
        var lista = [];
        if (E.fase <= 2) { lista.push({ nome: "TÉRREO", tipo: "obra" }); var a1 = aba(L, nomeAndar(1)); lista.push({ nome: nomeAndar(1), s: a1 ? por[a1.id] : null }); for (var o = 2; o <= NANDARES; o++) lista.push({ nome: nomeAndar(o), tipo: "obra" }); }
        else if (J.B) {
          lista.push({ nome: "TÉRREO", tipo: "terreo" });
          J.B.dentro.forEach(function (a) { lista.push({ nome: a.nome, s: por[a.id] }); });
          if (E.fase === 4) for (var o2 = J.B.dentro.length + 1; o2 <= NANDARES; o2++) lista.push({ nome: nomeAndar(o2), tipo: "obra" });
          if (J.B.fantasma && st.fantasma && st.bonus == null && J.B.Cb && J.B.fantasma.pos > J.B.T.pos && J.B.fantasma.pos < J.B.Cb.pos) lista.push({ nome: "ANDAR 13?", tipo: "fantasma" });
          if (J.B.Cb) lista.push({ nome: "COBERTURA", tipo: "cob" });
        }
        var n = lista.length, fh = Math.min(34, (H - 60) / Math.max(1, n)), x0 = 70 + dx, w = 180, base = H - 18;
        lista.forEach(function (f, i) {
          var y = base - (i + 1) * fh;
          ctx.fillStyle = f.tipo === "obra" ? "rgba(127,140,141,.25)" : f.tipo === "terreo" ? "#5D4037" : f.tipo === "cob" ? "#1B4F72" : f.tipo === "fantasma" ? "rgba(155,89,182," + (0.3 + 0.2 * Math.sin(t * 4)) + ")" : "#34495E";
          ctx.fillRect(x0, y, w, fh - 3);
          if (f.tipo === "obra") { ctx.strokeStyle = "#7F8C8D"; ctx.setLineDash([4, 3]); ctx.strokeRect(x0, y, w, fh - 3); ctx.setLineDash([]); }
          ctx.fillStyle = "#D5D8DC"; ctx.font = "9px Segoe UI"; ctx.textAlign = "right"; ctx.fillText(f.nome.slice(0, 14), x0 - 4, y + fh / 2 + 3);
          if (f.s) { // janelas: amarelo = ok, vermelho = trocado, roxo = falso, preto = cortado
            var nj = 10, ord = []; ["ok", "errado", "falso", "erro"].forEach(function (k2) { for (var q2 = 0; q2 < Math.round(f.s[k2] / f.s.n * nj); q2++) ord.push(k2); });
            for (var j = 0; j < nj; j++) { var k3 = ord[j] || "vazio"; ctx.fillStyle = { ok: "#FFD447", errado: "#E74C3C", falso: "#9B59B6", erro: "#000000", vazio: "#1C2833" }[k3]; if (k3 === "ok" && Math.random() < 0.02) ctx.fillStyle = "#FFF5CC"; ctx.fillRect(x0 + 6 + j * 17, y + 5, 11, fh - 13); }
          }
          if (f.tipo === "cob") { ctx.fillStyle = "#AED6F1"; ctx.fillRect(x0 + w - 40, y - 12, 30, 12); }
          if (fx.jair === i) { ctx.font = "16px Segoe UI Emoji"; ctx.textAlign = "left"; ctx.fillText("🧹", x0 + w + 6, y + fh / 2 + 5); }
        });
        // prumada com a corrente subindo
        var aceso = J.n.ok / Math.max(1, J.total);
        ctx.strokeStyle = "#F39C12"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + w + 2, base); ctx.lineTo(x0 + w + 2, base - n * fh); ctx.stroke();
        for (var d = 0; d < 6; d++) { var yy = base - ((t * 40 + d * 22) % (n * fh)); ctx.fillStyle = aceso > 0.99 ? "#FFD447" : "rgba(255,212,71,.25)"; ctx.beginPath(); ctx.arc(x0 + w + 2, yy, 2.5, 0, 7); ctx.fill(); }
        // elevador
        var ey = base - fh * (1 + (Math.sin(t * 0.7) + 1) / 2 * Math.max(0, n - 2)); ctx.fillStyle = "#BDC3C7"; ctx.fillRect(x0 - 2 - 12, ey - fh + 4, 10, fh - 7);
        (J.B && J.B.fora || []).forEach(function (a, i) { ctx.save(); ctx.translate(W - 50, 40 + i * 30); ctx.rotate(-0.25); ctx.fillStyle = "rgba(231,76,60,.6)"; ctx.fillRect(0, 0, 44, 18); ctx.fillStyle = "#fff"; ctx.font = "8px Segoe UI"; ctx.textAlign = "left"; ctx.fillText(a.nome.slice(0, 10) + " ?", 2, 12); ctx.restore(); });
        if (fx.guindaste > 0) { fx.guindaste--; ctx.strokeStyle = "#F39C12"; ctx.lineWidth = 3; var top = base - n * fh - 10; ctx.beginPath(); ctx.moveTo(x0 + w + 30, base); ctx.lineTo(x0 + w + 30, top - 30); ctx.lineTo(x0 + 20, top - 30); ctx.stroke(); ctx.fillStyle = "#7F8C8D"; var ly = top - 30 + (fx.guindaste % 40); ctx.fillRect(x0 + 40, ly, 60, 8); }
      }
      if (fx.flash > 0) { ctx.fillStyle = "rgba(255,255,255," + fx.flash / 10 + ")"; ctx.fillRect(0, 0, W, H); fx.flash--; }
      setTimeout(quadro, 90);
    }
    quadro();
  }
  function desenhaFachada(ctx, J, W, H, t) {
    var jan = J.lamps.filter(function (l) { return l.tipo === "janela" && l.lado === 0; });
    var cols = FA.frente.w1 - FA.frente.w0 + 1, cw = Math.min(24, 220 / cols), ch = Math.min(24, (H - 70) / FA.HF), x0 = (W - cols * cw) / 2, y0 = H - 18 - FA.HF * ch;
    ctx.fillStyle = "#2C3E50"; ctx.fillRect(x0 - 6, y0 - 6, cols * cw + 12, FA.HF * ch + 6);
    jan.forEach(function (l) { var i = l.r - FA.L0, j = l.c - FA.frente.w0, c2 = corLamp(l); ctx.fillStyle = c2.fill; ctx.fillRect(x0 + j * cw + 2, y0 + i * ch + 2, cw - 4, ch - 4); });
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("TORRE <span>VIVA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🏢 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Edifício Aurora · em obra</div><div class="tarefa tv-maq" id="maq" style="font-size:15px"></div>' +
        '<ol class="passos"><li>A planilha é o prédio. Cada fio é uma referência: você liga corredores, medidores, janelas, andares, a prumada e a companhia.</li>' +
        "<li>As lâmpadas reagem na hora: 💡 amarelo = fio certo · 🔴 trocado · 🟣 falso (número digitado) · ⚫ cortado (#REF!).</li>" +
        "<li>Quando tudo acende, o Seu Jair testa: muda a tensão, desliga disjuntor, renomeia andar, chama o guindaste… Só o prédio bem referenciado continua aceso.</li>" +
        "<li>7 fases, uma regra nova em cada. Pista −10. Cada teste que falha tira 10% da fase. Medalhas: 🥉 150 · 🥈 260 · 🥇 350.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + F.regra + (x.falhas ? " · " + x.falhas + " teste(s) com avaria" : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(5);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #6C3483"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🕳️" : "🔒") + '</div><div class="tx"><b>BÔNUS · O ANDAR 13</b><small>vale ' + BONUS + ' pts · depois da fase 5</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "★") + "</div></div>" +
      '<div class="etapa atual" data-k="9" style="border-left:6px solid #1F6F8B"><div class="ic">🎮</div><div class="tx"><b>VERSÃO VBA (arquivo .xlsm)</b><small>' + (VBA_PRONTO ? '' : 'em breve · ') + 'o mesmo prédio em macros, com os arquivos da companhia de verdade</small></div><div class="estado">' + (st.vba ? st.vba.pontos : VBA_PRONTO ? "▶" : "em breve") + "</div></div>" +
      '</div>' + (st.inicio ? '<div class="linha"><button class="sec" id="btZ">⏱️ RESETAR O TEMPO</button></div>' : "") +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    var bz = document.getElementById("btZ");
    if (bz) bz.onclick = function () { if (!bz.dataset.ok) { bz.dataset.ok = 1; bz.textContent = "⏱️ CONFIRMAR: VOLTAR A 60:00?"; return; } st.inicio = Date.now(); salva(); mapa(); };
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) bonus(); else if (k === 9) vba(); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var txt = "Engenheira Dandara: \"O Edifício Aurora está de pé, mas apagado. Cada fio que você puxar é uma referência. Fio bem preso acende; fio solto, trocado ou pintado não aguenta o Seu Jair.\"", i = 0; (function escreve() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = txt.slice(0, ++i); if (i < txt.length) setTimeout(escreve, 16); })(); }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ PREPARAR AS ABAS DE CADA FASE
  async function existe(nome) { return Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync(); return !v.isNullObject; }); }
  async function prepara(k, refaz) {
    var a1 = nomeAndar(1);
    if (refaz || !(await existe(a1))) {
      await novaAba(a1); tinta = {}; await executa(opsAndar(P, a1)); st.disjNovo = false; st.desl = {};
      if (k >= 2 && !refaz) { await executa(solucao(P, FA, CE, 1, null)); }
      if (k >= 3 && !refaz) { await executa(opsDecorado2(P, a1)); await executa(solucao(P, FA, CE, 2, null)); st.disjNovo = true; salva(); }
      st.montada = {}; salva();
    }
    if (k === 2 && !st.montada[2]) { await executa(opsDecorado2(P, a1)); st.montada[2] = true; salva(); }
    if (k === 3 && (refaz || !(await existe(ABA.fach)))) { await novaAba(ABA.fach, null, a1); await executa(opsFachada(FA, diaHora(FA, "DIA0|" + U, 19))); }
    if (k >= 4 && !(await existe(ABA.terreo))) { await novaAba(ABA.terreo, a1); await executa(opsTerreo(P)); }
    if (k >= 5) {
      var L = await le(), B = andaresDoPredio(L);
      if (B.dentro.length < NANDARES) { await executa(solucao(P, FA, CE, 4, L)); L = await le(); B = andaresDoPredio(L); }
      if (!B.Cb) { await novaAba(ABA.cob, null, B.dentro[B.dentro.length - 1].nome); await executa(opsCobertura(P)); }
      if (await existe(ABA.fach)) await executa([{ op: "move", aba: ABA.fach, depoisDe: ABA.cob }]);
      if (!(await existe(ABA.central))) { await novaAba(ABA.central, ABA.terreo); await executa(opsCentral(P, CE)); }
    }
    if (k >= 6) { var L6 = await le(); if (!aba(L6, ABA.central) || !pega(aba(L6, ABA.central), 4, 3).f) await executa(solucao(P, FA, CE, 5, L6)); }
    await irPara(FASES[k].aba);
  }
  async function irPara(nome, end) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(end || "C3").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ BRIEFING
  function exemploDe(k) {
    var dr = P.DR, a0 = P.alas[0];
    if (k === 1) return ["DECORADO (linha " + dr + "): a CAIXA ⚡ em F" + dr + " vale a ENTRADA; o 1º trecho G" + dr + " é =F" + dr + "−" + nb(P.P) + "; o 2º é =G" + dr + "−" + nb(P.P) + "; o 3º é =H" + dr + "−" + nb(P.P) + ".",
      "Escreva o 1º trecho de um segmento e ARRASTE pela alça (ou copie e cole): a fórmula copiada continua olhando para o vizinho anterior.",
      "Ala " + a0.nome + ": sai da CAIXA em " + A(a0.caixa[0], a0.caixa[1]) + ", vai " + a0.dir[0] + " e depois " + a0.dir[1] + ". Ala " + P.alas[1].nome + ": sai de " + A(P.alas[1].caixa[0], P.alas[1].caixa[1]) + ", vai " + P.alas[1].dir[0] + " e depois " + P.alas[1].dir[1] + ".",
      "Na curva, o vizinho anterior muda de lado: o segmento novo começa com uma fórmula nova."];
    if (k === 2) return ["DECORADO: trecho =F" + dr + "−$C$4 · medidor =K" + dr + "*$C$5*$C$6.",
      "1) Troque o −" + nb(P.P) + " dos corredores pela PERDA do quadro ($C$4) e arraste de novo. 2) Medidor = moradores (à esquerda) × CONSUMO ($C$5) × DISJUNTOR ($C$6).",
      "F4 põe e gira o $: C5 → $C$5 → C$5 → $C5 → C5. Copie o medidor (Ctrl+C), segure Ctrl, clique nos outros medidores e Ctrl+V.",
      "No teste o Seu Jair troca o disjuntor. Quem deu um NOME ao disjuntor (Caixa de Nome) muda tudo de uma vez no Ctrl+F3 (e ganha a plaquinha, +5)."];
    if (k === 3) return ["Cada janela = OCUPAÇÃO do andar × ESCURIDÃO do lado (nos FUNDOS, × CORTINAS).",
      "DECORADO (embaixo da fachada): D" + (FA.maxR + 5) + " = $C" + (FA.maxR + 5) + "*D$" + (FA.maxR + 4) + ". O $C trava a coluna da ocupação; o $" + (FA.maxR + 4) + " trava a linha da escuridão.",
      "Uma fórmula no canto de cada lado, copiada para todas as janelas. Atenção: na LATERAL a ocupação fica à DIREITA e a escuridão EMBAIXO.",
      "No teste o dia passa (06h → 00h) e os números mudam: só a fórmula com o $ no lugar certo acompanha."];
    if (k === 4) return ["Crie os andares 2 a 5 copiando a guia: segure Ctrl e arraste a guia ANDAR 1 para a direita (ou botão direito › Mover ou Copiar › Criar uma cópia). Renomeie (duplo clique na guia): ANDAR 2, ANDAR 3…",
      "Ligue cada ENTRADA (C3) na SAÍDA (C11) do andar de baixo: =, clique na guia de baixo, clique em C11, Enter → ='ANDAR 1'!C11. O ANDAR 1 puxa do TÉRREO.",
      "As aspas aparecem sozinhas porque o nome tem espaço. O prédio é desenhado na ORDEM DAS GUIAS."];
    if (k === 5) return ["Na CENTRAL, 4 totais do prédio inteiro, cada um com UMA fórmula 3D.", "=SOMA( → clique na guia TÉRREO → Shift+clique na guia COBERTURA → clique em C10 → Enter: =SOMA(TÉRREO:COBERTURA!C10).",
      "Para os apartamentos de final 1, arraste o intervalo " + centralDe(P)[2].alvo + " depois do Shift+clique.", "TÉRREO e COBERTURA são as abas-limite: tudo o que estiver ENTRE as duas guias entra na conta (até aba oculta!)."];
    if (k === 6) return ["Baixe os três arquivos (abaixo) e abra no Excel (clique em Habilitar Edição).", "TÉRREO!C3 ← COMPANHIA.xlsx REDE!B3 · TÉRREO!C8:C10 ← PROJETO.xlsx DADOS!B8:B10 (Colar Vínculo).",
      "A fórmula fica assim: =[COMPANHIA.xlsx]REDE!$B$3. Com o arquivo fechado, aparece o caminho inteiro.", "As missões chegam uma por vez: reajuste, falta de energia (Alterar Fonte) e entrega (Quebrar Vínculo)."];
    return ["A inspetora Kátia vem com três missões: DEMOLIÇÃO, APAGÃO MISTERIOSO e HABITE-SE.", "Rastrear Dependentes (Fórmulas) mostra com setas quem depende de uma célula. Ctrl+[ vai para a célula de onde a fórmula puxa.",
      "Recortar e colar (Ctrl+X, Ctrl+V) leva a célula e as ligações junto. Copiar deixa todo mundo apontando para a célula velha.", "Se a célula de que alguém depende for excluída, o Excel escreve #REF! no lugar do endereço."];
  }
  function briefing(k) {
    var minha = nova(), F = FASES[k], x = F_(k);
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    var ex = exemploDe(k);
    var h = PALCO.topo("FASE " + k + " · <span>" + esc(F.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">' + esc(F.regra) + " · vale " + VALOR[k] + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + F.cor + '"><div class="tv-balao d tv-maq" id="maq"></div>' +
      '<div class="dica" style="margin-top:8px"><b>EXEMPLO RESOLVIDO</b><br>' + ex.map(esc).join("<br>") + "</div>" +
      '<div class="dica" id="dz" style="margin-top:8px;display:' + (x.dica ? "" : "none") + '">💡 ' + esc(F.dica) + "</div>" +
      (k === 6 ? '<div class="tv-lig" style="margin-top:8px">📥 <a href="' + URL_ARQ + 'COMPANHIA.xlsx" target="_blank">COMPANHIA.xlsx</a> · <a href="' + URL_ARQ + 'GERADOR.xlsx" target="_blank">GERADOR.xlsx</a> · <a href="' + URL_ARQ + 'PROJETO.xlsx" target="_blank">PROJETO.xlsx</a><br><small>Salve os três na mesma pasta. Se o Excel abrir em Modo de Exibição Protegido, clique em Habilitar Edição.</small></div>' : "") +
      '</div><div class="linha"><button id="btGo">🔨 ' + (k >= 6 ? "COMEÇAR AS MISSÕES" : "IR PARA A OBRA") + '</button></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btD"' + (x.dica ? " disabled" : "") + ">💡 PISTA (−" + PISTA + ' pts)</button><button class="sec" id="btP">⏭ PULAR</button></div>' +
      '<div class="linha"><button class="sec" id="btRc">🏗️ RECONSTRUIR O PRÉDIO</button></div>' +
      '<div class="msg" id="m" style="display:none"></div>';
    R.innerHTML = h; PALCO.ligaSair();
    var falas = ["", "O ANDAR 1 está sem luz nos corredores. A força sai da CAIXA ⚡ de cada ala, e cada trecho de corredor perde " + nb(P.P) + " V em relação ao trecho anterior. Ligue as duas alas inteiras: escreva poucos fios e copie.",
      "Agora o quadro manda: PERDA (C4), CONSUMO POR MORADOR (C5) e DISJUNTOR (C6). Os corredores passam a usar a PERDA do quadro, e cada apartamento ganha um medidor. Fio que sai do lugar quando é copiado não serve.",
      "A fachada acende janela por janela. Cada lado do prédio tem a sua coluna de OCUPAÇÃO e a sua linha de ESCURIDÃO. Uma fórmula por lado, copiada: o $ só onde não pode andar.",
      "O prédio vai crescer: o TÉRREO já está pronto. Faça os andares 2 a 5 copiando a guia do ANDAR 1 e ligue cada andar no andar de baixo. Quero ver a energia subindo andar por andar.",
      "A CENTRAL precisa dos totais do prédio inteiro. Um andar de cada vez dá trabalho e quebra quando o prédio cresce. Use a soma 3D, de TÉRREO até COBERTURA.",
      "O prédio vai ser ligado na COMPANHIA de energia, que está em OUTRO ARQUIVO, e os dados do PROJETO também. Vínculo de verdade acompanha o arquivo de origem.",
      "Vistoria final da Inspetora Kátia! Agora o prédio quebra primeiro e você descobre por quê. Demolição, apagão misterioso e o teste do Habite-se."][k];
    var mq = document.getElementById("maq"), i = 0; (function escreve() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = "Engenheira Dandara: " + falas.slice(0, ++i); if (i < falas.length) setTimeout(escreve, 12); })();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btD").onclick = function () { x.dica = true; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btP").onclick = function () { pular(k); };
    document.getElementById("btRc").onclick = function () { reconstruir(k); };
    document.getElementById("btGo").onclick = async function () {
      var b = this; b.disabled = true; var m = document.getElementById("m"); m.style.display = ""; m.className = "msg"; m.textContent = "Montando a obra na planilha...";
      try { await prepara(k); } catch (e) { m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; b.disabled = false; return; }
      if (vivo(minha)) montagem(k);
    };
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }
  // apaga todas as abas do prédio e monta de novo no ponto de partida da fase k (fases anteriores feitas pela construtora)
  async function reconstruir(k) {
    if (!confirm("Apagar o prédio inteiro e construir de novo do jeito que a fase " + k + " começa? O que você fez nas abas do prédio será perdido (os pontos ficam).")) return;
    var minha = nova(); R.innerHTML = PALCO.topo("A CONSTRUTORA <span>RECONSTRÓI</span>") + '<div class="msg" id="m">Demolindo o prédio antigo...</div>';
    var m = function (t, cls) { var el = document.getElementById("m"); if (el) { el.textContent = t; el.className = "msg " + (cls || ""); } };
    try {
      await insiste(async function () {
        await Excel.run(async function (ctx) {
          var wss = ctx.workbook.worksheets; wss.load("items/name"); await ctx.sync();
          var velhas = wss.items.filter(function (w) { return eDoPredio(w.name); });
          if (velhas.length === wss.items.length) { wss.add("TV_OBRA"); await ctx.sync(); } // o Excel não deixa a pasta sem nenhuma aba
          velhas.forEach(function (w) { w.delete(); }); await ctx.sync();
        });
      });
      st.disjNovo = false; st.desl = {}; st.montada = {}; st.foto7 = null; tinta = {}; ultFio = ""; fioLimpas = {}; salva();
      m("Erguendo o prédio da fase " + k + "...");
      await prepara(k);
      if (k >= 4 && !(await existe(ABA.fach))) { await novaAba(ABA.fach, null, ABA.cob); await executa(opsFachada(FA, diaHora(FA, "DIA0|" + U, 19))); await executa(solucao(P, FA, CE, 3, null)); }
      if (k >= 7) await executa(solucao(P, FA, CE, 6, await le()));
      await Excel.run(async function (ctx) { var t = ctx.workbook.worksheets.getItemOrNullObject("TV_OBRA"); await ctx.sync(); if (!t.isNullObject) { t.delete(); await ctx.sync(); } }).catch(function () {});
      await irPara(FASES[k].aba);
    } catch (e) { m("Erro no Excel: " + e.message, "erro"); return; }
    if (vivo(minha)) { if (k === 6) briefing(k); else montagem(k); }
  }
  async function pular(k) {
    if (!confirm("A construtora termina a fase " + k + " para você (0 ponto nesta fase). Continuar?")) return;
    var minha = nova(); R.innerHTML = PALCO.topo("A CONSTRUTORA <span>TRABALHA</span>") + '<div class="msg">Ligando os fios da fase ' + k + "...</div>";
    try {
      await prepara(k);
      if (k === 2) { await executa(opsDecorado2(P, nomeAndar(1))); st.disjNovo = true; }
      if (k <= 5) await executa(solucao(P, FA, CE, k, await le()));
      if (k === 7) { var x7 = F_(7); ["demolicao", "apagao", "habite"].forEach(function (g) { x7.missoes[g] = x7.missoes[g] || { ok: false, falhas: 0 }; }); }
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var x = F_(k); x.pulou = true; salva(); if (vivo(minha)) mapa();
  }

  // ============================================================ MONTAGEM (lâmpadas ao vivo)
  function cont(J) { return '<div class="tv-cont"><div><b>' + J.n.ok + '</b>💡 acesas</div><div><b>' + J.n.errado + '</b>🔴 trocadas</div><div><b>' + J.n.falso + '</b>🟣 falsas</div><div><b>' + J.n.erro + '</b>⚫ cortadas</div><div><b>' + J.n.vazio + "</b>⬜ sem fio</div></div>"; }
  function montagem(k) {
    var minha = nova(), F = FASES[k], x = F_(k), E = { fase: k, L: null, J: null };
    if (k === 6) { teste(k); return; } // fase 7 tem oficina: o prédio só vai para a vistoria (de novo) todo aceso
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(F.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="sub">' + esc(F.regra) + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa lado" style="border-left:6px solid ' + F.cor + '"><canvas class="tv-canvas" id="cv"></canvas><div id="ct"></div><div class="tv-fio" id="fio">Selecione uma lâmpada para ver de onde ela puxa.</div>' +
      '<div class="msg" id="ms">Lendo o prédio...</div><div class="dica" id="dz" style="margin-top:6px;display:' + (x.dica ? "" : "none") + '">💡 ' + esc(F.dica) + "</div></div>" +
      '<div class="linha"><button id="btT" disabled>' + (k === 7 ? "🧯 CHAMAR A VISTORIA" : "⚡ LIGAR E TESTAR") + '</button></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btIr">📍 IR PARA A ABA</button><button class="sec" id="btD"' + (x.dica ? " disabled" : "") + ">💡 PISTA (−" + PISTA + ")</button></div>" +
      '<div class="linha"><button class="sec" id="btRc">🏗️ RECONSTRUIR O PRÉDIO</button></div>' +
      '<div class="linha"><button class="sec" id="btB">📖 BRIEFING</button>' + (k <= 3 ? '<button class="sec" id="btR">↺ REMONTAR ' + (k === 3 ? "A FACHADA" : "O ANDAR 1") + "</button>" : k === 7 && st.foto7 ? '<button class="sec" id="btR">↺ RESTAURAR O PRÉDIO</button>' : "") + "</div>";
    PALCO.ligaSair();
    desenha(document.getElementById("cv"), E, minha);
    document.getElementById("btM").onclick = mapa; document.getElementById("btB").onclick = function () { briefing(k); };
    document.getElementById("btIr").onclick = function () { irPara(F.aba); };
    document.getElementById("btD").onclick = function () { x.dica = true; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btRc").onclick = function () { reconstruir(k); };
    var br = document.getElementById("btR"); if (br) br.onclick = async function () {
      if (k === 7) { if (!confirm("Voltar o prédio inteiro para como estava antes da vistoria?")) return; this.disabled = true; try { await restaura(); } catch (e) {} montagem(k); return; }
      if (!confirm("Apagar e montar de novo? Os fios desta aba serão perdidos.")) return; this.disabled = true; await prepara(k, true); montagem(k); };
    document.getElementById("btT").onclick = function () { teste(k); };
    var ocupado = false;
    PALCO.vigia(async function () {
      if (ocupado || !vivo(minha)) return; ocupado = true;
      try {
        var L = await le(); if (!vivo(minha)) return;
        var J = julga(P, FA, CE, L, k, st); E.L = L; E.J = J;
        await pinta(J);
        document.getElementById("ct").innerHTML = cont(J);
        var ms = document.getElementById("ms");
        ms.className = "msg " + (J.tudo ? "ok" : ""); ms.textContent = J.tudo ? (k === 7 ? "Tudo aceso! Aperte 🧯 CHAMAR A VISTORIA: a Inspetora Kátia vai pôr o prédio à prova." : "Tudo aceso! Aperte ⚡ LIGAR E TESTAR: o Seu Jair vai pôr o prédio à prova.") : (J.msgs[0] || "Faltam " + (J.total - J.n.ok) + " de " + J.total + " lâmpadas.");
        document.getElementById("btT").disabled = !J.tudo;
        await fioVivo(L, J, function (t, ok) { var el = document.getElementById("fio"); if (el) { el.textContent = t; el.className = "tv-fio " + (ok === true ? "tv-ok" : ok === false ? "tv-ruim" : ""); } });
      } catch (e) { var m2 = document.getElementById("ms"); if (m2) { m2.className = "msg erro"; m2.textContent = "Erro ao ler o prédio: " + e.message; } }
      ocupado = false;
    }, 1100);
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ TESTE (eventos e missões)
  async function teste(k) {
    var minha = nova(), F = FASES[k], x = F_(k), E = { fase: k, L: null, J: null }, diario = [];
    x.tent++; salva();
    var L = await le(), passos = roteiro(k, P, FA, U, x.tent, L, st);
    if (k === 7) passos.forEach(function (p, i) { p.grupo = p.missao === "demolicao" ? "demolicao" : p.missao === "apagao" ? "apagao" : "habite"; });
    if (k === 6) passos.forEach(function (p) { p.grupo = p.missao; });
    R.innerHTML = PALCO.topo((k >= 6 ? "MISSÕES · " : "TESTE · ") + "<span>FASE " + k + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="sub">' + esc(F.nome) + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="tv-passos">' + passos.map(function (p, i) { return '<i id="ps' + i + '"></i>'; }).join("") + "</div>" +
      '<div class="caixa lado" style="border-left:6px solid ' + F.cor + '"><div class="tv-balao" id="bal">…</div><canvas class="tv-canvas" id="cv"></canvas><div id="ct"></div>' +
      '<div id="mis" style="display:none"><div class="tv-cd" id="cd">--</div><div class="msg" id="mm"></div><div class="tv-fio" id="fio"></div><div class="linha"><button id="btOk">✔ PRONTO</button></div></div>' +
      '<div class="tv-diario" id="dia"></div></div><div class="linha" id="lnFim"><button class="sec" id="btA">◄ PARAR O TESTE</button></div>';
    PALCO.ligaSair();
    desenha(document.getElementById("cv"), E, minha);
    var parou = false; document.getElementById("btA").onclick = function () { parou = true; montagemOuMapa(); };
    function montagemOuMapa() { if (k === 6) mapa(); else montagem(k); }
    function anota(t) { diario.unshift(t); var d = document.getElementById("dia"); if (d) d.innerHTML = diario.slice(0, 30).map(function (s) { return "<div>" + esc(s) + "</div>"; }).join(""); }
    function fala(t, quem) { var b = document.getElementById("bal"); if (b) { b.className = "tv-balao " + (quem || ""); b.textContent = t; } }
    function marca(i, cls) { var el = document.getElementById("ps" + i); if (el) el.className = cls; }
    async function julgaAgora() { await dorme(450); var L2 = await leSeguro(); var J2 = julga(P, FA, CE, L2, k >= 6 ? 5 : k, st); E.L = L2; E.J = J2; await pinta(J2); var ct = document.getElementById("ct"); if (ct) ct.innerHTML = cont(J2); return { L: L2, J: J2 }; }
    async function animacao(p, L2) {
      var alvo = F.aba;
      if (p.anim === "raio") { fx.flash = 6; var end = (p.ops && p.ops[0] && p.ops[0].end) || "C3"; await raio(p.ops && p.ops[0] ? p.ops[0].aba : alvo, end); }
      if (p.anim === "jair") await jair(alvo, p.fala);
      if (p.anim === "guindaste") { fx.guindaste = 60; await guindaste(); }
      if (p.anim === "sol") await solLua(p.hora);
    }
    fala("Preparando o teste...");
    var r0 = await julgaAgora();
    // prédio quebrado não vai para o teste: um evento novo em cima de um defeito velho só destrói mais
    if (k !== 6 && !r0.J.tudo) { fala("Ainda há lâmpadas apagadas: volte para a montagem."); await dorme(1500); montagem(k); return; }
    if (k === 7) { st.foto7 = fotoDe(r0.L); salva(); }
    if (k <= 5) { anota("⚡ Corrente ligada."); await corrente(k === 3 ? ABA.fach : nomeAndar(1)); }
    for (var i = 0; i < passos.length; i++) {
      if (parou || !vivo(minha)) return;
      var p = passos[i];
      if (p.grupo && x.missoes[p.grupo] && x.missoes[p.grupo].ok) { marca(i, "f"); continue; }
      marca(i, "a");
      var L2 = await leSeguro();
      fala((k === 7 && !p.missao ? "Inspetora Kátia: " : "") + p.fala, k === 7 && !p.missao ? "k" : "");
      anota((p.missao ? "🎯 " : "🧹 ") + p.fala.slice(0, 80));
      if (p.missao) {
        var ok = await missao(k, p, minha, E, anota);
        if (!vivo(minha) || parou) return;
        if (!ok) { marca(i, "x"); return falhou(k, p, "a missão não foi cumprida"); }
      } else {
        await animacao(p, L2);
        var ops = resolve(p.ops, L2);
        try { await executa(ops); } catch (e) { anota("erro: " + e.message); }
        if (p.renomeia) { var La = await le(), Ba = andaresDoPredio(La), a4 = Ba.dentro[3]; if (a4) anota("📝 ANDAR 4!C3 agora é " + String(pega(a4, 3, 3).f) + " (a fórmula se corrigiu sozinha)."); }
      }
      var r = await julgaAgora();
      if (!vivo(minha) || parou) return;
      if (!r.J.tudo) { marca(i, "x"); return falhou(k, p, r.J); }
      marca(i, "f"); PALCO.som("ok");
      if (k === 7 && p.grupo !== (passos[i + 1] || {}).grupo) { var g7 = x.missoes[p.grupo] || (x.missoes[p.grupo] = { ok: false, falhas: 0 }); g7.ok = true; salva(); anota("✅ missão " + p.grupo + " cumprida"); }
      if (k === 6) { var g6 = x.missoes[p.grupo] || (x.missoes[p.grupo] = { ok: false, falhas: 0 }); g6.ok = true; salva(); }
      await dorme(500);
    }
    venceu(k);
  }
  async function missao(k, p, minha, E, anota) {
    var box = document.getElementById("mis"); box.style.display = "";
    await insiste(async function () { var L0 = await le(); await executa(resolve(p.antes, L0)); });
    if (p.missao === "demolicao") { var Ld = await le(), ad = andaresDoPredio(Ld).dentro[p.andar - 1]; if (ad) await irPara(ad.nome, A(P.alas[p.ala].caixa[0], P.alas[p.ala].caixa[1])); }
    if (p.missao === "disjuntor") await irPara(nomeAndar(1), "C7");
    if (p.missao === "cobertura") await irPara(ABA.cob);
    if (p.missao === "ligar" || p.missao === "reajuste" || p.missao === "gerador" || p.missao === "entrega") await irPara(ABA.terreo, "C3");
    var auto = ["ligar", "reajuste", "gerador", "entrega", "cobertura", "apagao"].indexOf(p.missao) >= 0, fim = Date.now() + p.tempo * 1000, pronto = false, venceu = false;
    document.getElementById("btOk").onclick = function () { pronto = true; };
    document.getElementById("btOk").style.display = auto ? "none" : "";
    // o relógio da missão anda sozinho: não depende da leitura do Excel (que fica parada enquanto o aluno edita uma célula)
    function pintaCd() { var rest = Math.ceil((fim - Date.now()) / 1000), cd = document.getElementById("cd"); if (cd) { cd.textContent = Math.max(0, rest); cd.style.background = "conic-gradient(#C0392B " + Math.max(0, rest / p.tempo) * 360 + "deg, #1F3A5F 0)"; } }
    pintaCd(); var tique = setInterval(function () { if (!vivo(minha)) { clearInterval(tique); return; } pintaCd(); }, 250);
    while (vivo(minha)) {
      try {
        var L = await comPrazo(le(), 5000), J = julga(P, FA, CE, L, k === 6 || k === 7 ? 5 : k, st); E.L = L; E.J = J;
        var c2 = condMissao(p, L, J), mm = document.getElementById("mm"); if (mm) { mm.textContent = c2.msg; mm.className = "msg " + (c2.ok ? "ok" : ""); }
        var ct = document.getElementById("ct"); if (ct) ct.innerHTML = cont(J);
        if (auto && c2.ok) { venceu = true; break; }
        try { await comPrazo(pinta(J), 5000); } catch (e1) {}
        try { await comPrazo(fioVivo(L, J, function (t, ok) { var el = document.getElementById("fio"); if (el) { el.textContent = t; el.className = "tv-fio " + (ok === true ? "tv-ok" : ok === false ? "tv-ruim" : ""); } }), 5000); } catch (e2) {}
      } catch (e) { var mx = document.getElementById("mm"); if (mx) { mx.className = "msg"; mx.textContent = "⏳ Termine a edição da célula (Enter ou Esc): o relógio continua correndo."; } }
      if (pronto || Date.now() >= fim) { venceu = !auto; break; }
      await dorme(900);
    }
    clearInterval(tique);
    if (!vivo(minha)) return false;
    if (p.missao === "demolicao") { var Lb = await le(), ab2 = andaresDoPredio(Lb).dentro[p.andar - 1]; if (ab2) await bola(ab2.nome, A(P.alas[p.ala].caixa[0], P.alas[p.ala].caixa[1])); }
    await insiste(async function () { var L3 = await le(); await executa(resolve(p.depois, L3)); });
    if (p.marca) { st[p.marca] = true; salva(); }
    box.style.display = "none"; try { await comPrazo(limpaFx(nomeAndar(1), "tvfio_"), 5000); } catch (e3) {}
    if (venceu) anota("✔ " + (auto ? "missão cumprida" : "tempo da missão encerrado"));
    return venceu;
  }
  async function falhou(k, p, J) {
    var x = F_(k), g = p.grupo && (x.missoes[p.grupo] || (x.missoes[p.grupo] = { ok: false, falhas: 0 }));
    if (k === 7 || k === 6) { if (g) g.falhas++; } else x.falhas++;
    if (k === 6) x.falhas = Object.keys(x.missoes).reduce(function (s, m) { return s + (x.missoes[m].falhas || 0); }, 0);
    salva(); PALCO.som("erro"); fx.treme = 12;
    if (k === 7 && st.foto7) { var bx = document.getElementById("bal"); if (bx) bx.textContent = "A vistoria reprovou. Desfazendo o estrago: o prédio volta a como estava antes da vistoria..."; try { await restaura(); } catch (e) {} }
    var b = document.getElementById("bal"); if (b) { b.className = "tv-balao"; b.textContent = "Opa! O prédio não aguentou: " + (typeof J === "string" ? J : (J.n.errado + J.n.falso + J.n.erro + J.n.vazio) + " lâmpada(s) caíram") + (k === 7 && st.foto7 ? ". O prédio voltou a como estava antes da vistoria. Tente de novo (missões novas)." : ". As vermelhas, roxas e pretas mostram onde. Conserte e teste de novo (dados novos)."); }
    var mis = document.getElementById("mis"); if (mis) mis.style.display = "none";
    var lin = document.getElementById("lnFim"); if (lin) lin.innerHTML = '<button id="btV2">🔧 ' + (k === 6 || (k === 7 && st.foto7) ? "TENTAR DE NOVO" : "CONSERTAR") + '</button><button class="sec" id="btMp">◄ MAPA</button>';
    var bv = document.getElementById("btV2"); if (bv) bv.onclick = function () { k === 6 ? teste(k) : montagem(k); };
    var bm = document.getElementById("btMp"); if (bm) bm.onclick = mapa;
  }
  async function venceu(k) {
    var x = F_(k), F = FASES[k];
    if (k !== 7 || ["demolicao", "apagao", "habite"].every(function (g) { return x.missoes[g] && x.missoes[g].ok; })) { x.venceu = true; x.meia = resta() <= 0; }
    if (k === 2) { // plaquinha: o disjuntor novo tem nome e os medidores usam o nome
      var L = await le(), a1 = aba(L, nomeAndar(1)), nm = (L.nomes || []).filter(function (n) { var f = String(n.formula).toUpperCase(); return /\$C\$7$/.test(f) && /ANDAR 1/.test(f); })[0];
      if (nm && a1 && P.aptos.every(function (ap) { return new RegExp("(^|[^A-Z0-9_.])" + nm.nome.replace(/\./g, "\\.") + "([^A-Z0-9_.(]|$)", "i").test(String(pega(a1, ap.med[0], ap.med[1]).f)); })) { st.plaq = true; await plaquinha(nomeAndar(1), nm.nome); }
    }
    salva(); PALCO.som("fim");
    var alvo = k === 3 ? ABA.fach : k === 5 ? ABA.central : nomeAndar(1);
    if (k === 7 && x.venceu) { await carimbo(); await fogos(nomeAndar(1)); } else { await faixa(alvo, "✨ FASE " + k + " · " + F.nome + " · O PRÉDIO AGUENTOU!"); if (k !== 5) await fogos(alvo === ABA.fach ? nomeAndar(1) : alvo); }
    var p = ptsF(k);
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>VENCIDA</span>") + '<div class="caixa entra"><div style="font-size:50px;text-align:center">' + (k === 7 ? "🏆" : F.ic) + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + VALOR[k] + '</b><small>PONTOS DA FASE</small></div><div><b>' + pontos() + '</b><small>TOTAL</small></div><div><b>' + (x.falhas || 0) + '</b><small>TESTES COM AVARIA</small></div></div>' +
      '<div class="msg ok">' + (k === 7 ? (x.venceu ? "HABITE-SE! O Edifício Aurora passou na vistoria." : "Missão cumprida. Faltam missões da vistoria.") : "O prédio aguentou todos os eventos do Seu Jair.") + (k === 2 && st.plaq ? " 🏷️ Plaquinha no disjuntor: +" + PLAQ + "." : "") + "</div>" +
      '<div class="linha"><button id="btN">' + (k < 7 ? "▶ FASE " + (k + 1) : "🏁 ENCERRAR") + '</button><button class="sec" id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btN").onclick = function () { if (k < 7) briefing(k + 1); else encerra(); };
  }

  // ============================================================ BÔNUS · O ANDAR 13
  async function bonus() {
    var minha = nova();
    R.innerHTML = PALCO.topo("BÔNUS · <span>O ANDAR 13</span>") + '<div class="msg">Conferindo o prédio...</div>';
    try {
      var L = await le(), B = andaresDoPredio(L);
      if (!B.T || !B.Cb) { R.innerHTML += '<div class="msg erro">O prédio precisa estar pronto até a fase 5 (TÉRREO, andares e COBERTURA).</div><div class="linha"><button class="sec" id="btM">◄ MAPA</button></div>'; document.getElementById("btM").onclick = mapa; return; }
      if (!st.fantasma && st.bonus == null) { await executa(opsFantasma(P, B.dentro[Math.min(1, B.dentro.length - 1)].nome)); st.fantasma = true; salva(); }
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    R.innerHTML = PALCO.topo("BÔNUS · <span>O ANDAR 13</span>") +
      '<div class="caixa entra"><div class="tv-balao k">Inspetora Kátia: "Este prédio não tem 13º andar… ou tem? A conta de luz da CENTRAL veio 2.400 W acima do que os andares que eu vejo consomem. Tem um gato de energia escondido no meio do prédio."</div>' +
      '<ol class="passos"><li>Confira na CENTRAL: o CONSUMO TOTAL é maior que a soma dos andares que você vê?</li><li>A soma 3D pega TODAS as abas entre TÉRREO e COBERTURA… inclusive as que não aparecem.</li><li>Ache o andar escondido e tire-o do prédio (excluir a guia ou arrastar para depois da COBERTURA).</li></ol>' +
      '<div class="msg" id="mb">Procurando o gato...</div></div><div class="linha"><button class="sec" id="btM">◄ MAPA</button></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    PALCO.vigia(async function () {
      if (!vivo(minha) || st.bonus != null) return;
      var L2 = await le(), B2 = andaresDoPredio(L2), f = B2.fantasma, dentro = f && B2.T && B2.Cb && f.pos > B2.T.pos && f.pos < B2.Cb.pos, mb = document.getElementById("mb");
      if (mb) mb.textContent = !f ? "O andar fantasma sumiu do prédio!" : dentro ? (f.visivel ? "Achou! A guia " + f.nome + " está visível… mas continua ENTRE TÉRREO e COBERTURA, dentro da soma." : "O gato continua escondido.") : "O andar fantasma saiu do bloco TÉRREO…COBERTURA!";
      if (!dentro) { st.bonus = BONUS; salva(); PALCO.som("fim"); if (mb) { mb.className = "msg ok"; mb.textContent = "🕳️ Gato desligado! A conta voltou ao normal. +" + BONUS + " pontos."; } await faixa(ABA.central, "🕳️ O ANDAR 13 SAIU DO PRÉDIO · +" + BONUS); }
    }, 1200);
  }

  // ============================================================ VERSÃO VBA: baixar e registrar
  function hashVBA(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 1000003; return "TRR-" + h; }
  function vba() {
    nova();
    if (!VBA_PRONTO) { R.innerHTML = PALCO.topo("VERSÃO <span>VBA</span>") + '<div class="caixa lado"><div class="tarefa" style="font-size:14px">🎮 A Torre Viva em macros (.xlsm) chega em breve: o mesmo prédio, com a COMPANHIA, o GERADOR e o PROJETO criados de verdade na pasta pela macro.</div><div class="msg">Por enquanto, jogue pelo link: os pontos valem do mesmo jeito.</div><div class="linha"><button class="sec" id="btM">◄ MAPA</button></div></div>'; PALCO.ligaSair(); document.getElementById("btM").onclick = mapa; return; }
    var url = URL_ARQ + "E06_Torre_Viva_VBA.xlsm";
    R.innerHTML = PALCO.topo("VERSÃO <span>VBA</span>") +
      '<div class="caixa lado"><div class="tarefa" style="font-size:14px">A mesma Torre Viva, feita em macros. Na fase 6 a própria macro cria COMPANHIA.xlsx, GERADOR.xlsx e PROJETO.xlsx na pasta do arquivo, muda a companhia de verdade e até "desliga" o arquivo dela: o Editar Links fica de verdade. O arquivo também turbina o aquecimento, as mágicas e a Pista com efeitos (se você abrir o PALCO dentro dele).</div>' +
      '<ol class="passos"><li><a href="' + url + '" target="_blank" style="color:#FFD447">📥 Baixar E06_Torre_Viva_VBA.xlsm</a> e salvar numa pasta só para ele (a macro cria arquivos ao lado).</li>' +
      "<li>Clique com o botão direito no arquivo › Propriedades › marque <b>Desbloquear</b> › OK. (Sem isso, o Excel bloqueia as macros de arquivos da internet.)</li>" +
      "<li>Abra o arquivo, clique em <b>Habilitar Conteúdo</b> e use os botões da aba INÍCIO.</li>" +
      "<li>Ao terminar, abra o PALCO dentro desse arquivo e aperte REGISTRAR abaixo.</li></ol>" +
      '<div class="msg" id="msV">' + (st.vba ? "Registrado: " + st.vba.pontos + " pontos no VBA." : "Nada registrado ainda.") + "</div>" +
      '<div class="linha"><button id="btReg">📥 REGISTRAR PONTOS DO VBA</button><button class="sec" id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btReg").onclick = async function () {
      var ms = document.getElementById("msV");
      try {
        var d = await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject("_TORRE"); await ctx.sync(); if (w.isNullObject) return null; var r = w.getRange("A1:A4").load("values"); await ctx.sync(); return r.values.map(function (l) { return l[0]; }); });
        if (!d) { ms.className = "msg erro"; ms.textContent = "Não achei o placar do VBA. Abra o PALCO dentro do arquivo E06_Torre_Viva_VBA.xlsm (depois de jogar)."; return; }
        var usu = String(d[0]), pts = +d[1], fs = +d[2], cod = String(d[3]);
        if (cod !== hashVBA(usu + "|" + pts + "|" + fs + "|AURORA2026")) { ms.className = "msg erro"; ms.textContent = "O código de conferência do placar não bate (o placar foi editado?)."; return; }
        st.vba = { usuario: usu, pontos: pts, fases: fs }; salva();
        var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: medalha(Math.max(pts, pontos()))[2], tempo_s: 0, detalhes: { desafio: "torre", modo: "vba", usuario_vba: usu, pontos_vba: pts, fases_vba: fs, pontos_link: pontos() } });
        ms.className = "msg ok"; ms.textContent = "✅ " + pts + " pontos do VBA (" + fs + " fases) " + (ok ? "registrados." : "guardados para enviar depois.");
      } catch (e) { ms.className = "msg erro"; ms.textContent = "Erro: " + e.message; }
    };
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    nova();
    var p = pontos(), m = medalha(Math.max(p, st.vba ? st.vba.pontos : 0)), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DA OBRA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🏢") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: qual fio quase derrubou o prédio?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "torre", modo: "link", pontos: p, fases: st.fase, plaquinha: st.plaq, bonus: st.bonus, vba: st.vba } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
