// PALCO EXCEL · Encontro 10 · DESAFIO A VOLTA AO MUNDO EM 80 DIAS (versão pelo link)
// Arquétipo: VIAGEM CONTRA O RELÓGIO (cadeia causal). A aba FITA E10 é a fita da viagem: 10 carimbos (Londres → … → Londres).
// Cada carimbo é uma fórmula que empurra o seguinte. A prova é A TRAVESSIA: o Viajante zarpa, o Detetive dá 3 golpes em portos
// À FRENTE do navio, e a fita tem que se mexer só dali para a frente, na medida certa (o passado não muda). O navio do painel
// DESENHA o que as fórmulas dizem; número digitado vira navio de papel. Não há célula de resposta, ENTREGAR nem giro do tempo.
// Excel não guarda datas antes de 1900: a viagem corre num ANO-ESPELHO (1912, 1940, 1968, 1996, 2024 ou 2052, mesmo calendário
// de 1872) e a fita usa o formato dd/mm/"1872" hh:mm (o valor é o espelho; a aparência, 1872).
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
var COLS = ["D", "E", "F", "G", "H", "I", "J", "K", "L", "M"]; // porto 0..9
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function eErro(v) { return typeof v === "string" && /^#/.test(v) && v.length > 2; }
function eForm(f) { return typeof f === "string" && f.charAt(0) === "="; }
function perto(a, b, tol) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= (tol || 2e-6); }
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function serial(a, m, d) { return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
function dataDe(x) { var d = new Date(Date.UTC(1899, 11, 30) + Math.floor(x + 1e-9) * 86400000); return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear(), d.getUTCDay() + 1]; }
function segDe(x) { var s = Math.round((x - Math.floor(x + 1e-9)) * 86400); return s >= 86400 ? 0 : s; }
function mod1(x) { return x - Math.floor(x); }
var SEMANA = ["", "domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
var MESN = ["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
function hhmm(x) { var s = segDe(x); return String(Math.floor(s / 3600)).padStart(2, "0") + ":" + String(Math.floor(s % 3600 / 60)).padStart(2, "0"); }
function quando(x, esp) { if (typeof x !== "number") return String(x); var d = dataDe(x); return SEMANA[d[3]] + ", " + d[0] + "/" + MESN[d[1]] + "/" + (d[2] === esp ? 1872 : d[2]) + " " + hhmm(x); }
function durTxt(x) { if (typeof x !== "number") return String(x); var neg = x < 0, m = Math.round(Math.abs(x) * 1440); return (neg ? "−" : "") + Math.floor(m / 1440) + "d " + Math.floor(m % 1440 / 60) + "h" + String(m % 60).padStart(2, "0"); }

// ---------------------------------------------------------------- o mundo
var ABA = "FITA E10";
var ESPELHOS = [1912, 1940, 1968, 1996, 2024, 2052]; // mesmo calendário de 1872 (bissexto, 1º/jan segunda)
var PORTOS = [
  { n: "LONDRES", ic: "🎩", lon: -0.1, lat: 51.5 }, { n: "SUEZ", ic: "🏜️", lon: 32.5, lat: 30 }, { n: "BOMBAIM", ic: "🛕", lon: 72.8, lat: 19 },
  { n: "CALCUTÁ", ic: "🐘", lon: 88.4, lat: 22.6 }, { n: "HONG KONG", ic: "🏮", lon: 114.2, lat: 22.3 }, { n: "YOKOHAMA", ic: "🗻", lon: 139.6, lat: 35.4 },
  { n: "SÃO FRANCISCO", ic: "🌉", lon: -122.4, lat: 37.8 }, { n: "NOVA YORK", ic: "🗽", lon: -74, lat: 40.7 }, { n: "LIVERPOOL", ic: "⚓", lon: -3, lat: 53.4 },
  { n: "LONDRES · CLUBE", ic: "🕰️", lon: -0.1, lat: 51.5 }];
var MEIO = ["", "⛴️ vapor", "⛴️ vapor", "🚂 trem", "⛴️ vapor", "⛵ escuna", "⛴️ vapor", "🚂 trem", "⛴️ vapor", "🚂 trem"]; // meio que CHEGA ao porto i
var MAR = ["", "Mediterrâneo", "Mar Vermelho", "Índia", "Golfo de Bengala", "Mar da China", "Pacífico", "Grandes Planícies", "Atlântico", "Inglaterra"];
// plano do jornal (dia, mês): o que o Viajante prometeu no clube
var PLANO = [[2, 10], [9, 10], [22, 10], [25, 10], [7, 11], [13, 11], [5, 12], [12, 12], [21, 12], [21, 12]];
var TRECHOS = ["Bombaim → Kholby", "🐘 Kholby → Allahabad", "Allahabad → Benares", "Benares → Calcutá",
  "S. Francisco → Sacramento", "Sacramento → Ogden", "Ogden → Laramie", "Laramie → Ft. Kearney", "🛷 Ft. Kearney → Omaha", "Omaha → Nova York"];
// linhas da fita
var L = { ESP: "D4", PRAZO: "F4", PRECO: "H4", BOLSA: "J4", NOME: 6, MEIO: 7, F1: 9, DIA: 10, MES: 11, HORA: 12, PLANO: 13,
  F2: 15, DIAS: 16, HORAS: 17, ESCALA: 18, CHEG: 19, PART: 20, F3: 22, TNOME: 23, SAI: 24, CHEGA: 25, DUR: 26, TREM: 27,
  F4: 29, TD: 30, TM: 31, TA: 32, TH: 33, TMI: 34, F5: 36, ATR: 37, FRETE: 38, F6: 40, SEM: 41, F7: 43, DIARIO: 44, FREAL: 45, FDIA: 46,
  SG: 48, SGR: 49, SGV: 50, FIM: 51 };
var NF_DT = 'dd/mm/"1872" hh:mm', NF_H = "hh:mm", NF_DUR = "[h]:mm";

// estado de dados D = { esp, plano:[{d,m,min}], leg:[{d,h}] (1..9), esc:[min] (1..8), tr:[{s,c}] (10 trechos, minutos do dia), preco }
function ePlano(D, i) { return serial(D.esp, D.plano[i].m, D.plano[i].d) + D.plano[i].min / 1440; }
function durTrecho(t) { return mod1((t.c - t.s) / 1440); }
// a verdade: o que a fita TEM que dizer na fase k (regras acumuladas)
function verdade(k, D) {
  var P = serie(10, function (i) { return ePlano(D, i); }), ch = [null], pa = [P[0]], du = [null], trd = D.tr.map(durTrecho), sun = [0];
  var tot3 = trd.slice(0, 4).reduce(function (s, x) { return s + x; }, 0), tot7 = trd.slice(4).reduce(function (s, x) { return s + x; }, 0);
  for (var i = 1; i <= 9; i++) {
    du[i] = k >= 3 && i === 3 ? tot3 : k >= 3 && i === 7 ? tot7 : D.leg[i].d + D.leg[i].h / 24;
    ch[i] = pa[i - 1] + du[i];
    if (i <= 8) { sun[i] = k >= 6 && dataDe(ch[i])[3] === 1 ? 1 : 0; pa[i] = ch[i] + D.esc[i] / 1440 + sun[i]; }
  }
  var prazo = P[0] + 80;
  return { P: P, ch: ch, pa: pa, du: du, trd: trd, tot3: tot3, tot7: tot7, prazo: prazo, sun: sun, final: ch[9],
    diario: ch.map(function (x, i) { return i === 0 ? pa[0] : x + (i >= 6 ? 1 : 0); }) };
}
// nenhum horário a menos de 3 min da meia-noite (DIA/HORA/DIA.DA.SEMANA sem ambiguidade de vírgula)
function limpo(V) {
  function ok(x) { var s = segDe(x); return s > 180 && s < 86400 - 180; }
  for (var i = 1; i <= 9; i++) { if (!ok(V.ch[i])) return false; if (i <= 8 && !ok(V.pa[i])) return false; }
  return V.diario.every(ok);
}
function cidadeGen(U, tent) {
  var g = Sorte("VOLTA|" + U + "|" + tent), D = { esp: g.um(ESPELHOS), plano: [], leg: [null], esc: [null], tr: [], preco: g.ent(6, 9) };
  PLANO.forEach(function (p, i) { D.plano.push({ d: p[0], m: p[1], min: i === 0 || i === 9 ? 20 * 60 + 45 : g.ent(24, 88) * 15 }); });
  for (var i = 1; i <= 8; i++) D.esc.push(i === 8 ? g.ent(12, 36) * 5 : g.ent(24, 144) * 5);
  var P = serie(10, function (i) { return ePlano(D, i); }), pa = P[0], prazo = P[0] + 80;
  var leg9h = g.ent(5, 7), m8 = g.ent(50, 62);
  for (var i2 = 1; i2 <= 9; i2++) {
    var alvo = i2 === 9 ? pa + leg9h / 24 : i2 === 8 ? prazo - m8 / 24 - leg9h / 24 - D.esc[8] / 1440 : P[i2] - g.ent(-12, 48) / 24;
    if (i2 === 9) { D.leg.push({ d: 0, h: leg9h }); break; }
    var dur = alvo - pa; if (dur < 1) return null;
    var d = Math.floor(dur), h = Math.round((dur - d) * 24); if (h >= 24) { d++; h = 0; }
    D.leg.push({ d: d, h: h }); pa = pa + d + h / 24 + D.esc[i2] / 1440;
  }
  // trechos: Índia (4) e América (6); pelo menos 2 viram a meia-noite e 1 é diurno em cada linha
  function linha(n, tot) {
    for (var t = 0; t < 200; t++) {
      var ds = serie(n, function () { return g.ent(7 * 12, 22 * 12) * 5; }), s = ds.reduce(function (a, b) { return a + b; }, 0);
      if (Math.abs(s - tot) > 8 * 60) continue;
      var tr = ds.map(function (dd) { var sai = g.ent(0, 287) * 5; return { s: sai, c: (sai + dd) % 1440 }; });
      var noite = tr.filter(function (x) { return x.c < x.s; }).length, dia = tr.filter(function (x) { return x.c > x.s; }).length;
      if (noite >= 2 && dia >= 1 && tr.every(function (x) { return x.c !== x.s; })) return tr;
    }
    return null;
  }
  var ind = linha(4, (D.leg[3].d + D.leg[3].h / 24) * 1440), ame = linha(6, g.ent(100, 128) * 60);
  if (!ind || !ame) return null;
  D.tr = ind.concat(ame);
  // regras do sorteio
  var V2 = verdade(2, D), V3 = verdade(3, D), V6 = verdade(6, D);
  if (!limpo(V2) || !limpo(V3) || !limpo(V6)) return null;
  if (V2.final > V2.prazo - 30 / 24 || V3.final > V3.prazo - 30 / 24 || V6.final > V6.prazo - 28 / 24) return null;
  if (V3.final < V3.prazo - 4) return null;
  var nSun = V6.sun.filter(function (x) { return x; }).length; if (nSun < 1 || nSun > 2) return null;
  // DATA(1872…) e DATA(ano;dia;mês) têm que dar outro valor (dia > 12 em algum porto)
  if (!D.plano.some(function (p) { return p.d > 12; })) return null;
  return D;
}
function mundo(U) { for (var t = 0; t < 400; t++) { var D = cidadeGen(U, t); if (D) return D; } throw new Error("sorteio sem mundo válido"); }

// ---------------------------------------------------------------- os golpes do Detetive
// cada golpe: { tipo, p (porto à frente do navio), txt, ap(D, k) → muda D }
var FALA = {
  jornal: function (p) { return "📰 O jornal publicou uma correção do plano em " + PORTOS[p].n + "."; },
  espelho: function () { return "📖 O Secretário trocou o livro de apostas: o ANO-ESPELHO mudou (o calendário continua o de 1872)."; },
  tempestade: function (p) { return "⛈️ Tempestade no " + MAR[p] + ": a viagem até " + PORTOS[p].n + " vai demorar mais."; },
  cais: function (p) { return "🧳 O Detetive prendeu as malas no cais de " + PORTOS[p].n + ": a escala ficou maior."; },
  trecho: function (p) { return (p === 3 ? "🐘 O elefante empacou: um trecho do trem da Índia" : "🦬 Uma manada de bisões na linha: um trecho do trem da América") + " chega mais tarde."; },
  preco: function () { return "💷 O Detetive subornou o Capitão: o PREÇO por hora subiu."; },
  domingo: function (p) { return "🌬️ O vento mudou no caminho de " + PORTOS[p].n + ": a chegada escorregou de dia… que dia da semana ela cai agora?"; },
  prisao: function () { return "👮 O Detetive prendeu o Viajante em LIVERPOOL! Horas na cadeia da alfândega até o engano ser desfeito."; },
  revela: function () { return "📓 O Viajante leu o diário e disse: \"Perdi a aposta.\" O Criado olhou a fita…"; }
};
var ROTEIRO = [null, ["jornal", "espelho", "jornal"], ["tempestade", "cais", "tempestade"], ["trecho3", "tempestade", "trecho7"], ["tempestade", "espelho", "cais"],
  ["preco", "tempestade", "jornal"], ["domingo", "domingo", "cais"], ["tempestade8", "prisao", "revela"]];
function golpes(U, k, n, D0) {
  var g = Sorte("GOLPE|" + U + "|" + k + "|" + n), D = copia(D0), out = [], ult = 0;
  function porto(min, max) { var lo = Math.max(min, ult + 1); if (lo > max) lo = max; var p = g.ent(lo, Math.max(lo, Math.min(max, lo + 3))); ult = p; return p; }
  for (var j = 0; j < 3; j++) {
    var tipo = ROTEIRO[k][j], feito = null;
    for (var tent = 0; tent < 40 && !feito; tent++) {
      if (tent === 20 && tipo === "domingo") tipo = "cais";
      var E = copia(D), p, t = tipo;
      if (tipo === "jornal") { p = porto(1, 8); if (g.r() < 0.5) E.plano[p].d += g.ent(1, 2); else E.plano[p].min = (E.plano[p].min + g.ent(4, 12) * 15) % 1440; }
      else if (tipo === "espelho") { p = porto(2, 8); var o = ESPELHOS.filter(function (y) { return y !== E.esp; }); E.esp = g.um(o); }
      else if (tipo === "tempestade") { p = k === 3 ? porto(4, 6) : porto(1, 9); if (p === 3 && k >= 3) p = 4; if (p === 7 && k >= 3) p = 8; ult = Math.max(ult, p); E.leg[p].h += g.ent(5, 30); }
      else if (tipo === "tempestade8") { t = "tempestade"; p = 8; var V0 = verdade(7, E), folga = (V0.prazo - V0.final) * 24; E.leg[8].h += Math.max(1, Math.min(g.ent(3, 9), Math.floor(folga - 27))); }
      else if (tipo === "cais") { p = porto(1, 8); E.esc[p] += g.ent(6, tent > 10 ? 24 : 96) * 5; }
      else if (tipo === "trecho3" || tipo === "trecho7") {
        t = "trecho"; p = tipo === "trecho3" ? 3 : 7; ult = p; var ids = tipo === "trecho3" ? [0, 1, 2, 3] : [4, 5, 6, 7, 8, 9];
        var dias = ids.filter(function (i) { return E.tr[i].c > E.tr[i].s; }), q = dias.length ? g.um(dias) : g.um(ids), tr = E.tr[q];
        var falta = 1440 - tr.c; tr.c = (tr.c + Math.max(5, Math.min(g.ent(36, 120) * 5, falta + g.ent(6, 48) * 5))) % 1440;
        if (tr.c === tr.s) tr.c = (tr.c + 5) % 1440;
      }
      else if (tipo === "preco") { p = porto(1, 6); E.preco += g.ent(1, 3); }
      else if (tipo === "domingo") {
        // um porto à frente: o vento (contra ou a favor) faz a chegada cair num domingo (ou sair dele), sem estourar o prazo
        var V = verdade(6, E), cands = [], pp, dh;
        for (pp = Math.max(1, ult + 1); pp <= (j === 0 ? 4 : 8); pp++) if (pp !== 3 && pp !== 7) cands.push(pp);
        g.emb(cands); var achou = null;
        for (var ci = 0; ci < cands.length && !achou; ci++) {
          pp = cands[ci]; var dom = dataDe(V.ch[pp])[3] === 1;
          for (var m = 1; m <= 96 && !achou; m++) { dh = (m % 2 ? 1 : -1) * Math.ceil(m / 2);
            var x = V.ch[pp] + dh / 24, w = dataDe(x)[3]; if (!(dom ? w !== 1 : w === 1) || segDe(x) < 3600 || segDe(x) > 82800) continue;
            var tot = E.leg[pp].d * 24 + E.leg[pp].h + dh; if (tot < 12) continue;
            var E2 = copia(E); E2.leg[pp] = { d: Math.floor(tot / 24), h: tot % 24 }; var V2 = verdade(6, E2);
            if (V2.final <= V2.prazo - 1 / 48 && limpo(V2)) achou = [pp, E2]; }
        }
        if (!achou) continue; p = achou[0]; ult = p; E = achou[1];
      }
      else if (tipo === "prisao") {
        p = 8; var V7 = verdade(7, E), x = g.ent(1425, 1438); // faltam de verdade, em minutos
        var alvo = V7.prazo - x / 1440, novaEsc = (alvo - E.leg[9].d - E.leg[9].h / 24 - V7.ch[8] - V7.sun[8]) * 1440;
        if (novaEsc <= E.esc[8] + 60) continue; E.esc[8] = Math.round(novaEsc);
      }
      else if (tipo === "revela") { p = 9; }
      var VV = verdade(k, E);
      if (!limpo(VV)) continue;
      if (k < 7 && VV.final > VV.prazo - 1 / 48) continue;
      if (tipo === "prisao" && Math.round((VV.prazo - VV.final) * 1440) >= 1440) continue;
      feito = { tipo: t, p: p, txt: FALA[t](p), D: E };
    }
    if (!feito) feito = { tipo: "revela", p: Math.min(9, ult + 1), txt: "🔎 O Detetive rondou o porto, mas não achou o que estragar.", D: copia(D) };
    D = feito.D; out.push(feito);
  }
  return out;
}

// ---------------------------------------------------------------- as 7 fases: células, verdade e o porquê
var FASES = [null,
  { nome: "O PLANO DO JORNAL", ic: "📰", cor: "#7A4B2A", regra: "Toda data da viagem nasce com DATA($ESPELHO;mês;dia) e soma a hora do jornal." },
  { nome: "A CORRIDA", ic: "⛴️", cor: "#1F618D", regra: "Chegada = partida anterior + DIAS + HORAS/24; partida = chegada + escala." },
  { nome: "OS TRILHOS", ic: "🚂", cor: "#784212", regra: "Cada trecho de trem dura MOD(chega − sai; 1), e o trem é a soma dos trechos." },
  { nome: "O TELEGRAMA", ic: "📨", cor: "#117864", regra: "O Criado desmonta cada chegada em DIA, MÊS, ANO, HORA e MINUTO (o ano de verdade é 1872)." },
  { nome: "O VAPOR DE ALUGUEL", ic: "💷", cor: "#7D6608", regra: "Minutos = tempo × 1440; libras = tempo × 24 × $PREÇO." },
  { nome: "O DOMINGO NO PORTO", ic: "📅", cor: "#6C3483", regra: "Se a chegada cair num domingo (DIA.DA.SEMANA = 1), a partida espera mais 1 dia; o diário mostra o nome com dddd." },
  { nome: "A LINHA DE DATA", ic: "🌐", cor: "#A93226", regra: "Inverta: FALTAM = ($PRAZO − momento) × 1440, na fita e no diário do Viajante. A linha de data devolve um dia." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];

function cad(cl, r, rot, esp, x) { return Object.assign({ a: COLS[cl] + r, cl: cl, r: r, rot: rot, esp: esp }, x || {}); }
// lista de peças da fase k (o que o PALCO lê e julga) com o valor esperado
function pecas(k, D) {
  var V = verdade(k, D), out = [], i;
  function cadeia() {
    for (i = 1; i <= 9; i++) out.push(cad(i, L.CHEG, "⚓ chegada · " + PORTOS[i].n, V.ch[i], { tipo: "cheg" }));
    for (i = 1; i <= 8; i++) out.push(cad(i, L.PART, "🚩 partida · " + PORTOS[i].n, V.pa[i], { tipo: "part" }));
  }
  if (k === 1) for (i = 0; i <= 9; i++) out.push(cad(i, L.PLANO, "📰 plano · " + PORTOS[i].n, V.P[i], { tipo: "plano", fn: ["DATE"] }));
  if (k >= 2) cadeia();
  if (k === 3) { for (i = 0; i < 10; i++) out.push(cad(i, L.DUR, "⏱️ " + TRECHOS[i], V.trd[i], { tipo: "dur", fn: ["MOD"] }));
    out.push(cad(3, L.TREM, "🚂 trem da Índia", V.tot3, { tipo: "trem" })); out.push(cad(7, L.TREM, "🚂 trem da América", V.tot7, { tipo: "trem" })); }
  if (k === 4) for (i = 1; i <= 9; i++) { var d = dataDe(V.ch[i]), s = segDe(V.ch[i]);
    out.push(cad(i, L.TD, "📨 DIA · " + PORTOS[i].n, d[0], { tipo: "td", fn: ["DAY"] })); out.push(cad(i, L.TM, "📨 MÊS · " + PORTOS[i].n, d[1], { tipo: "tm", fn: ["MONTH"] }));
    out.push(cad(i, L.TA, "📨 ANO · " + PORTOS[i].n, 1872, { tipo: "ta", fn: ["YEAR"], espelho: d[2] }));
    out.push(cad(i, L.TH, "📨 HORA · " + PORTOS[i].n, Math.floor(s / 3600), { tipo: "th", fn: ["HOUR"] })); out.push(cad(i, L.TMI, "📨 MINUTO · " + PORTOS[i].n, Math.floor(s % 3600 / 60), { tipo: "tmi", fn: ["MINUTE"] })); }
  if (k === 5) for (i = 1; i <= 9; i++) {
    out.push(cad(i, L.ATR, "⏱️ atraso · " + PORTOS[i].n, (V.ch[i] - V.P[i]) * 1440, { tipo: "atr", tol: 0.02 }));
    out.push(cad(i, L.FRETE, "💷 frete · " + PORTOS[i].n, (V.ch[i] - V.pa[i - 1]) * 24 * D.preco, { tipo: "frete", tol: 0.02, viagem: V.ch[i] - V.pa[i - 1] })); }
  if (k === 6) for (i = 1; i <= 9; i++) out.push(cad(i, L.SEM, "📅 dia da semana · " + PORTOS[i].n, V.ch[i], { tipo: "sem", nf: true }));
  if (k === 7) for (i = 1; i <= 9; i++) {
    out.push(cad(i, L.FREAL, "⏳ faltam de verdade · " + PORTOS[i].n, (V.prazo - V.ch[i]) * 1440, { tipo: "freal", tol: 0.02 }));
    out.push(cad(i, L.FDIA, "📓 faltam no diário · " + PORTOS[i].n, (V.prazo - V.diario[i]) * 1440, { tipo: "fdia", tol: 0.02 })); }
  return out;
}
function norm(f) { return String(f || "").toUpperCase().replace(/\$/g, "").replace(/\s/g, ""); }
function temFn(f, n) { return new RegExp("(^|[^A-Z.])" + n + "\\(").test(String(f).toUpperCase()); }
function refA(f, a) { return new RegExp("(^|[^A-Z0-9])" + a + "(?![0-9])").test(norm(f)); }
// por que a peça está errada (null = certa)
function porque(k, pc, v, f, nf, D) {
  var V = verdade(k, D), i = pc.cl;
  if (v === "" || v == null) return ["vazio", "vazia: falta a fórmula"];
  if (eErro(v)) return ["erro", v + ": " + (v === "#VALUE!" || v === "#VALOR!" ? "a conta pegou um texto (🚂 o guia mudou: use a soma dos trechos)" : "a fórmula quebrou")];
  if (!eForm(f)) return ["papel", "número digitado: é um navio de papel, não acompanha a viagem"];
  if (typeof v !== "number") return ["torto", "isso é texto, não é número"];
  // estrutura da cadeia
  if (pc.tipo === "cheg") { var ant = (k >= 3 && (i === 3 || i === 7)) ? COLS[i] + L.TREM : COLS[i - 1] + L.PART;
    if (!refA(f, COLS[i - 1] + L.PART)) return ["torto", "não olha a PARTIDA de " + PORTOS[i - 1].n + " (" + COLS[i - 1] + L.PART + "): o elo da cadeia está solto"];
    if (k >= 3 && (i === 3 || i === 7) && !refA(f, ant)) return ["torto", "o trem agora é a SOMA dos trechos (" + ant + "), não DIAS e HORAS"]; }
  if (pc.tipo === "part" && !refA(f, COLS[i] + L.CHEG)) return ["torto", "não sai da CHEGADA de " + PORTOS[i].n + " (" + COLS[i] + L.CHEG + ")"];
  if (pc.tipo === "part" && k >= 6 && !temFn(f, "WEEKDAY")) return ["torto", "sem DIA.DA.SEMANA: o domingo do cais não entra na partida"];
  if (pc.fn && !pc.fn.every(function (n) { return temFn(f, n); })) return ["torto", "use " + pc.fn.map(function (n) { return { DATE: "DATA", MOD: "MOD", DAY: "DIA", MONTH: "MÊS", YEAR: "ANO", HOUR: "HORA", MINUTE: "MINUTO" }[n]; }).join(", ")];
  if (pc.tipo === "plano" && dataDe(v)[2] > 3000) return ["torto", "DATA(1872;…) virou o ano " + dataDe(v)[2] + " sem avisar (o Excel soma 1900 a ano menor que 1900). A fita mostra \"1872\", mas a partida cairia numa " + SEMANA[dataDe(v)[3]] + ": use o ESPELHO ($D$4)"];
  if (pc.tipo === "plano" && !refA(f, "D4")) return ["torto", "o ano não vem do ESPELHO ($D$4): quando o Clube trocar o livro, esta data fica para trás"];
  if (pc.tipo === "sem" && !/d{4}/i.test(String(nf || ""))) return ["torto", "o valor está certo, mas a aparência não: Ctrl+1 › Personalizado › dddd"];
  var tol = pc.tol || 2e-6;
  if (perto(v, pc.esp, tol)) return null;
  // erros típicos
  var dd = dataDe(v);
  if (pc.tipo === "plano") {
    var p = D.plano[i];
    if (dd[2] > 3000) return ["torto", "DATA(1872;…) virou o ano " + dd[2] + " sem avisar (o Excel soma 1900 a ano menor que 1900). E o dia da semana muda: use o ESPELHO"];
    if (perto(v, serial(D.esp, p.d, p.m) + p.min / 1440)) return ["torto", "mês e dia trocados: a DATA corrigiu sozinha e foi parar em " + quando(v, D.esp)];
    if (perto(v, serial(D.esp, p.m, p.d))) return ["torto", "faltou somar a HORA do jornal"];
  }
  if (pc.tipo === "cheg") { var sem24 = V.pa[i - 1] + D.leg[i].d + D.leg[i].h;
    if (i !== 3 && i !== 7 || k < 3) if (perto(v, sem24)) return ["torto", "+HORAS sem /24: " + D.leg[i].h + " horas viraram " + D.leg[i].h + " DIAS (o número que parece hora e é dia)"];
    if (perto(v, V.P[i], 1e-5)) return ["torto", "é a data do PLANO do jornal, não a chegada de verdade"]; }
  if (pc.tipo === "part" && perto(v, V.ch[i] + D.esc[i] / 1440 / 24)) return ["torto", "a ESCALA já é hora (hh:mm): não divida por 24"];
  if (pc.tipo === "part" && k >= 6 && V.sun[i] && perto(v, V.ch[i] + D.esc[i] / 1440)) return ["torto", "chegou num DOMINGO e saiu no mesmo dia: compare o NÚMERO de DIA.DA.SEMANA com 1 (a aparência \"domingo\" é só formato)"];
  if (pc.tipo === "part" && k >= 6 && dataDe(V.ch[i])[3] === 7 && perto(v, V.ch[i] + D.esc[i] / 1440 + 1)) return ["torto", "esperou num SÁBADO: DIA.DA.SEMANA conta o domingo como 1"];
  if (pc.tipo === "dur") { var t = D.tr[i], br = (t.c - t.s) / 1440;
    if (perto(v, br)) return ["torto", "chega − sai deu negativo: o trem virou a meia-noite e saiu \"de madrugada no dia errado\". Use MOD(…;1)"];
    if (perto(v, br + 1)) return ["torto", "+1 em todos: este trecho é de dia, não vira a meia-noite"];
    if (perto(v, Math.abs(br))) return ["torto", "ABS não vira a meia-noite: dá a hora que faltava, não a que passou"]; }
  if (pc.tipo === "ta" && v === pc.espelho) return ["torto", "ANO devolve o ano do ESPELHO (" + pc.espelho + "), não 1872: desconte o espelho e some 1872"];
  if (pc.tipo === "td" && v === dataDe(V.ch[i])[1]) return ["torto", "isso é o MÊS, não o DIA"];
  if (pc.tipo === "atr" && perto(v, pc.esp / 24, 0.02)) return ["torto", "×60 dá horas×60… o dia tem 1440 minutos: × 1440"];
  if (pc.tipo === "atr" && perto(v, -pc.esp, 0.02)) return ["torto", "sinal trocado: atraso = CHEGADA − PLANO"];
  if (pc.tipo === "frete") { if (perto(v, pc.viagem * D.preco, 0.02)) return ["torto", "faltou × 24: o tempo está em DIAS, o preço é por HORA (24 vezes mais barato!)"];
    if (perto(v, 0, 0.02)) return ["torto", "o PREÇO andou ao copiar: trave com $H$4"];
    if (!refA(f, "H4")) return ["torto", "o PREÇO foi digitado dentro da fórmula: o Capitão mudou o preço (H4) e o frete não viu. Use $H$4"]; }
  if (pc.tipo === "freal" || pc.tipo === "fdia") { if (perto(v, -pc.esp, 0.02)) return ["torto", "sinal trocado: FALTAM = PRAZO − momento"];
    if (perto(v, pc.esp / 1440, 0.02)) return ["torto", "faltou × 1440: o resultado está em dias"];
    if (pc.tipo === "fdia" && perto(v, (V.prazo - V.ch[i]) * 1440, 0.02)) return ["torto", "esta linha é a do DIÁRIO (linha " + L.DIARIO + "), não a da fita"]; }
  var unid = { plano: "d", cheg: "d", part: "d", dur: "h", trem: "h", sem: "d" }[pc.tipo];
  var mostra = function (x) { return unid === "d" ? quando(x, D.esp) : unid === "h" ? durTxt(x) : (Math.round(x * 100) / 100).toLocaleString("pt-BR"); };
  return ["torto", "a viagem diz " + mostra(pc.esp) + ", a fita diz " + mostra(v)];
}
function diaExtenso(t, v) { var d = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000).getUTCDay(), x = String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  return x === ["domingo", "segunda-feira", "terca-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sabado"][d] || x === ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][d]; }
function julga(k, D, VV, FF, NF, TT) {
  return pecas(k, D).map(function (pc) {
    var r = pc.r - 1, c = 3 + pc.cl, v = VV[r][c], f = FF[r][c], nf = NF ? NF[r][c] : "";
    if (pc.tipo === "sem" && TT && typeof v === "number" && diaExtenso(TT[r][c], v)) nf = "dddd"; // o Excel em português pode devolver o formato localizado: vale o nome do dia que a célula mostra
    var q = porque(k, pc, v, f, nf, D); return Object.assign({}, pc, { v: v, f: f, st: q ? q[0] : "ok", why: q ? q[1] : "" });
  });
}
// solução (fórmulas em inglês, como o Office.js grava)
function solucao(k) {
  var s = [], i, c;
  if (k === 1) for (i = 0; i <= 9; i++) { c = COLS[i]; s.push([c + L.PLANO, "=DATE($D$4," + c + L.MES + "," + c + L.DIA + ")+" + c + L.HORA]); }
  function cheg(kk) { for (i = 1; i <= 9; i++) { c = COLS[i]; s.push([c + L.CHEG, kk >= 3 && (i === 3 || i === 7) ? "=" + COLS[i - 1] + L.PART + "+" + c + L.TREM : "=" + COLS[i - 1] + L.PART + "+" + c + L.DIAS + "+" + c + L.HORAS + "/24"]); } }
  function part(kk) { for (i = 1; i <= 8; i++) { c = COLS[i]; s.push([c + L.PART, "=" + c + L.CHEG + "+" + c + L.ESCALA + (kk >= 6 ? "+IF(WEEKDAY(" + c + L.CHEG + ")=1,1,0)" : "")]); } }
  if (k === 2) { cheg(2); part(2); }
  if (k === 3) { for (i = 0; i < 10; i++) { c = COLS[i]; s.push([c + L.DUR, "=MOD(" + c + L.CHEGA + "-" + c + L.SAI + ",1)"]); }
    s.push(["G" + L.TREM, "=SUM(D" + L.DUR + ":G" + L.DUR + ")"]); s.push(["K" + L.TREM, "=SUM(H" + L.DUR + ":M" + L.DUR + ")"]); cheg(3); }
  if (k === 4) for (i = 1; i <= 9; i++) { c = COLS[i]; var x = c + L.CHEG;
    s.push([c + L.TD, "=DAY(" + x + ")"]); s.push([c + L.TM, "=MONTH(" + x + ")"]); s.push([c + L.TA, "=YEAR(" + x + ")-$D$4+1872"]); s.push([c + L.TH, "=HOUR(" + x + ")"]); s.push([c + L.TMI, "=MINUTE(" + x + ")"]); }
  if (k === 5) for (i = 1; i <= 9; i++) { c = COLS[i]; s.push([c + L.ATR, "=(" + c + L.CHEG + "-" + c + L.PLANO + ")*1440"]); s.push([c + L.FRETE, "=(" + c + L.CHEG + "-" + COLS[i - 1] + L.PART + ")*24*$H$4"]); }
  if (k === 6) { for (i = 1; i <= 9; i++) { c = COLS[i]; s.push([c + L.SEM, "=" + c + L.CHEG]); } part(6); }
  if (k === 7) for (i = 1; i <= 9; i++) { c = COLS[i]; s.push([c + L.FREAL, "=($F$4-" + c + L.CHEG + ")*1440"]); s.push([c + L.FDIA, "=($F$4-" + c + L.DIARIO + ")*1440"]); }
  return s;
}
function ptBR(f) {
  var t = { DATE: "DATA", MOD: "MOD", SUM: "SOMA", DAY: "DIA", MONTH: "MÊS", YEAR: "ANO", HOUR: "HORA", MINUTE: "MINUTO", IF: "SE", WEEKDAY: "DIA.DA.SEMANA", NOW: "AGORA" };
  return f.replace(/[A-Z]+(?=\()/g, function (n) { return t[n] || n; }).replace(/,/g, ";");
}
if (PALCO.teste) PALCO.teste.volta = { mundo: mundo, verdade: verdade, golpes: golpes, pecas: pecas, julga: julga, porque: porque, solucao: solucao, L: L, COLS: COLS,
  dataDe: dataDe, serial: serial, ESPELHOS: ESPELHOS, ptBR: ptBR, limpo: limpo, ABA: ABA, NF_DT: NF_DT };

// ---------------------------------------------------------------- pistas e exemplos
var PISTAS = [null,
  "Criado: \"Escreva =DATA(1872;10;2) numa célula vazia e olhe a barra de fórmulas e o dia da semana. Em que ano o patrão zarparia? E se o Clube trocar o livro, de onde a sua fórmula tira o ano?\"",
  "Criado: \"Se a data é um número de DIAS, quanto vale uma hora? Somar 14 é somar 14 o quê? E a escala já está em hh:mm: ela já é fração do dia?\"",
  "Criado: \"O trem sai às 22h e chega às 6h. Quanto dá 6 − 22? O que o MOD(…;1) faz com o negativo? E um trecho que sai às 8h e chega às 17h, também ganha um dia a mais?\"",
  "Criado: \"A fita mostra 1872, mas o que aparece na barra de fórmulas? Se ANO() devolve o ano do espelho, quanto falta tirar e pôr de volta?\"",
  "Capitão: \"Um dia tem quantas horas? E quantos minutos? Se o tempo está em dias e eu cobro por hora, por quanto você multiplica antes do preço? E quando a fórmula anda para o lado, o PREÇO anda junto?\"",
  "Criado: \"O número de domingo é 1 ou 7? A célula que MOSTRA \"domingo\" guarda um texto ou uma data? Compare o número, não a aparência.\"",
  "Criado: \"O diário do patrão conta amanheceres. Indo para o leste, cada fuso adianta o sol… Quanto FALTA de verdade em Londres? Prazo menos momento: em que ordem?\""];
var EXEMPLO = [null,
  ["O Criado já carimbou LONDRES (D" + L.PLANO + "). O ano vem do ESPELHO, travado com $.", "=DATA($D$4;D" + L.MES + ";D" + L.DIA + ")+D" + L.HORA, "Copie para E" + L.PLANO + ":M" + L.PLANO + " (alça ou Ctrl+R). A fita mostra 1872; a barra de fórmulas mostra o espelho."],
  ["A primeira etapa: de LONDRES (partida em D" + L.PART + ") até SUEZ.", "chegada E" + L.CHEG + ": =D" + L.PART + "+E" + L.DIAS + "+E" + L.HORAS + "/24\npartida E" + L.PART + ": =E" + L.CHEG + "+E" + L.ESCALA, "Cada chegada olha a PARTIDA do porto anterior; cada partida olha a CHEGADA do mesmo porto. Selecione E" + L.CHEG + ":M" + L.CHEG + " e Ctrl+R."],
  ["O guia do trem só traz o relógio: sai e chega.", "D" + L.DUR + ": =MOD(D" + L.CHEGA + "-D" + L.SAI + ";1)\nG" + L.TREM + ": =SOMA(D" + L.DUR + ":G" + L.DUR + ")\nG" + L.CHEG + ": =F" + L.PART + "+G" + L.TREM, "O guia apagou DIAS e HORAS do trem (🚂): Calcutá e Nova York passam a chegar pela soma dos trechos."],
  ["O telegrama de SUEZ.", "E" + L.TD + ": =DIA(E" + L.CHEG + ")\nE" + L.TA + ": =ANO(E" + L.CHEG + ")-$D$4+1872", "Escreva as 5 do porto de SUEZ e arraste as 5 até a coluna M."],
  ["SUEZ: o atraso em relação ao jornal e o frete do vapor.", "E" + L.ATR + ": =(E" + L.CHEG + "-E" + L.PLANO + ")*1440\nE" + L.FRETE + ": =(E" + L.CHEG + "-D" + L.PART + ")*24*$H$4", "Negativo = adiantado. O PREÇO (H4) e a BOLSA (J4) ficam no cabeçalho."],
  ["SUEZ: o nome do dia e a regra do domingo.", "E" + L.SEM + ": =E" + L.CHEG + "   (Ctrl+1 › Personalizado › dddd)\nE" + L.PART + ": =E" + L.CHEG + "+E" + L.ESCALA + "+SE(DIA.DA.SEMANA(E" + L.CHEG + ")=1;1;0)", "Reescreva as 8 partidas. A alfândega não abre no domingo."],
  ["SUEZ: quanto faltava, na fita e no diário.", "E" + L.FREAL + ": =($F$4-E" + L.CHEG + ")*1440\nE" + L.FDIA + ": =($F$4-E" + L.DIARIO + ")*1440", "O diário (linha " + L.DIARIO + ") é do Viajante: ele conta amanheceres e nunca acertou a data."]];

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso) {
  if (!SOM) return; var a = au(); if (!a) return;
  try { var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (atraso || 0); o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02); } catch (e) {}
}
function apito() { tom(196, 0.9, 0.06, "sawtooth"); tom(247, 0.9, 0.04, "sawtooth"); tom(196, 0.5, 0.05, "sawtooth", 1.0); }
function trovao() { var a = au(); if (!SOM || !a) return; try { var n = a.sampleRate * 1.2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "lowpass"; f.frequency.value = 400; g.gain.value = 0.25; s.buffer = b; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); } catch (e) {} }
function morse(txt) { var t = 0; String(txt).split("").forEach(function (ch) { if (ch === ".") { tom(700, 0.06, 0.04, "sine", t); t += 0.12; } else if (ch === "-") { tom(700, 0.18, 0.04, "sine", t); t += 0.24; } else t += 0.18; }); }
function bigben() { [330, 415, 370, 247].forEach(function (f, i) { tom(f, 0.7, 0.05, "triangle", i * 0.55); }); }
function ploc() { tom(660, 0.08, 0.04, "sine"); tom(990, 0.1, 0.03, "sine", 0.05); }
var CSS = ".vm-cv{width:100%;max-width:340px;display:block;margin:4px auto;border-radius:12px;background:#0E2A3A}" +
  ".vm-balao{background:#FBF3E4;color:#2C1A0E;border-left:5px solid #7A4B2A;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}" +
  ".vm-balao.cr{background:#EAF2F8;border-color:#1F618D}.vm-balao.dt{background:#FDEDEC;border-color:#922B21}.vm-balao.ok{background:#E9F7EF;border-color:#1E8449}" +
  ".vm-ex{background:#1B2631;color:#F9E79F;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".vm-info{text-align:center;font-size:12px;color:#D7BDA0;font-weight:600}.vm-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.vm-ctl button{padding:6px 8px;font-size:12px}" +
  ".vm-ctl button.zarpar{background:#1E8449;color:#fff;font-weight:700}.vm-ctl button[disabled]{opacity:.45}" +
  ".vm-lista{font-size:12px;margin-top:6px}.vm-lista div{display:flex;gap:6px;padding:3px 0;border-bottom:1px solid #EEE}.vm-lista b{min-width:150px}.vm-lista small{display:block;color:#922B21}" +
  ".vm-diario{font-size:12px;color:#2C1A0E;background:#FDFEFE;border:1px dashed #A04000;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("volta10css")) { var s = document.createElement("style"); s.id = "volta10css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
// continentes (contornos aproximados, lon/lat) para o mapa-múndi em pontos
var TERRA = [
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 58], [20, 60], [30, 70], [60, 70], [100, 75], [140, 72], [170, 66], [160, 58], [142, 46], [135, 35], [122, 30], [120, 22], [108, 18], [104, 10], [100, 14], [98, 8], [93, 20], [88, 22], [80, 15], [77, 8], [72, 20], [66, 25], [57, 25], [52, 13], [44, 12], [35, 28], [32, 31], [20, 31], [12, 33], [10, 37], [0, 37]],
  [[-17, 15], [-10, 6], [8, 4], [10, -2], [13, -12], [18, -34], [28, -33], [40, -15], [51, 12], [43, 12], [35, 28], [32, 31], [20, 31], [10, 37], [-6, 36]],
  [[-165, 65], [-140, 70], [-95, 72], [-75, 62], [-60, 52], [-66, 44], [-76, 35], [-81, 25], [-90, 29], [-97, 20], [-88, 15], [-80, 8], [-92, 15], [-106, 22], [-117, 32], [-124, 41], [-124, 48], [-135, 58], [-150, 60]],
  [[-80, 8], [-75, -15], [-71, -40], [-68, -55], [-58, -38], [-40, -22], [-35, -7], [-50, 0], [-62, 10]],
  [[-5, 50], [1, 51], [0, 53], [-3, 56], [-5, 58], [-6, 55], [-3, 53], [-5, 51]], [[130, 31], [135, 34], [140, 36], [142, 40], [140, 42], [138, 37], [132, 34]],
  [[114, -22], [130, -12], [142, -11], [153, -28], [147, -38], [135, -35], [115, -34]]];

return function voltaAoMundo(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_volta10_" + U, D0 = mundo(U);
  var st = { inicio: 0, fase: {}, bonus: null, montada: false, som: true, n: {}, aberta: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu) return 0; var p = Math.round(VALOR[k] * Math.max(0.5, 1 - 0.1 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }

  // ============================================================ EXCEL
  async function existe() { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); return !w.isNullObject; }); }
  // escreve os DADOS da fase k (o que o PALCO controla): espelho, preço, jornal, viagem, escalas, trechos, diário
  async function escreveDados(k, D) {
    var V = verdade(Math.max(k, 2), D);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      ws.getRange(L.ESP).values = [[D.esp]]; ws.getRange(L.PRECO).values = [[D.preco]];
      ws.getRange("D" + L.DIA + ":M" + L.HORA).values = [D.plano.map(function (p) { return p.d; }), D.plano.map(function (p) { return p.m; }), D.plano.map(function (p) { return p.min / 1440; })];
      var dias = [""], hrs = [""], escs = [""];
      for (var i = 1; i <= 9; i++) { var tr = k >= 3 && (i === 3 || i === 7); dias.push(tr ? "🚂" : D.leg[i].d); hrs.push(tr ? "🚂" : D.leg[i].h); escs.push(i <= 8 ? D.esc[i] / 1440 : ""); }
      ws.getRange("D" + L.DIAS + ":M" + L.ESCALA).values = [dias, hrs, escs];
      ws.getRange("D" + L.SAI + ":M" + L.CHEGA).values = [D.tr.map(function (t) { return t.s / 1440; }), D.tr.map(function (t) { return t.c / 1440; })];
      ws.getRange("D" + L.DIARIO + ":M" + L.DIARIO).values = [k >= 7 ? verdade(7, D).diario : serie(10, function () { return ""; })];
      await ctx.sync();
    });
  }
  async function le() {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), r = ws.getRange("A1:M" + L.FIM); r.load("values,formulas,numberFormat,text"); await ctx.sync();
      return { V: r.values, F: r.formulas, NF: r.numberFormat, T: r.text };
    });
  }
  async function escreveSol(k) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      solucao(k).forEach(function (x) { ws.getRange(x[0]).formulas = [[x[1]]]; });
      if (k === 6) ws.getRange("E" + L.SEM + ":M" + L.SEM).numberFormat = [serie(9, function () { return "dddd"; })];
      await ctx.sync();
    });
  }
  async function irPara(a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a).select(); } await ctx.sync(); }).catch(function () {}); }
  var ALVO = [null, "E" + L.PLANO, "E" + L.CHEG, "D" + L.DUR, "E" + L.TD, "E" + L.ATR, "E" + L.SEM, "E" + L.FREAL];

  async function monta() {
    await PALCO.aba(ABA);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      function g(a) { return ws.getRange(a); }
      function pin(a, fill, cor, b, tam) { var r = g(a); if (fill) r.format.fill.color = fill; if (cor) r.format.font.color = cor; if (b) r.format.font.bold = true; if (tam) r.format.font.size = tam; return r; }
      function txt(a, t) { g(a).values = [[t]]; }
      function linha10(r) { return "D" + r + ":M" + r; }
      function nf(r, f, de) { g((de || "D") + r + ":M" + r).numberFormat = [serie(de === "E" ? 9 : 10, function () { return f; })]; }
      ws.showGridlines = false; try { ws.tabColor = "#7A4B2A"; } catch (e) {}
      g("A:A").format.columnWidth = 8; g("B:B").format.columnWidth = 190; g("C:C").format.columnWidth = 8; g("D:M").format.columnWidth = 96;
      g("A1:M" + L.FIM).format.font.name = "Georgia"; g("A1:M" + L.FIM).format.font.size = 10; g("A1:M" + L.FIM).format.verticalAlignment = "Center"; g("D1:M" + L.FIM).format.horizontalAlignment = "Center";
      pin("A1:M7", "#2C1A0E", "#F5E6C8");
      txt("B1", "🌍 A VOLTA AO MUNDO EM 80 DIAS · A FITA DA VIAGEM"); pin("B1", null, "#F4D03F", true, 15); g("1:1").format.rowHeight = 26; g("B1:B5").format.horizontalAlignment = "Left";
      txt("B2", "👤 " + U + " · o Viajante apostou que volta ao Clube antes das 20h45 do 80º dia."); g("B2").format.font.italic = true;
      txt("B3", "Cada carimbo é uma fórmula que empurra o seguinte. Toda hora da fita é a do relógio do Criado (hora de Londres)."); pin("B3", null, "#D7BDA0", false, 9);
      txt("B5", "Número digitado = navio de papel: não acompanha os golpes do Detetive."); pin("B5", null, "#D7BDA0", false, 9);
      [["D3", "📖 ANO-ESPELHO"], ["F3", "⏱️ PRAZO (80º dia, 20h45)"], ["H3", "💷 PREÇO (£ por hora)"], ["J3", "💰 BOLSA (£)"], ["L3", "o Excel não guarda 1872"]].forEach(function (x) { txt(x[0], x[1]); pin(x[0], null, "#F5CBA7", true, 8); });
      pin(L.ESP, "#FCF3CF", "#7D6608", true, 12); pin(L.PRAZO, "#FCF3CF", "#7D6608", true, 10); pin(L.PRECO, "#FCF3CF", "#7D6608", true, 12); pin(L.BOLSA, "#FCF3CF", "#7D6608", true, 12);
      g(L.PRAZO).formulas = [["=D" + L.PART + "+80"]]; g(L.PRAZO).numberFormat = [[NF_DT]]; g(L.BOLSA).values = [[20000]]; g(L.BOLSA).numberFormat = [["#,##0"]];
      txt("L4", "(o calendário de 1872 se repete nele)"); pin("L4", null, "#D7BDA0", false, 8);
      // carimbos dos portos
      g(linha10(L.NOME)).values = [PORTOS.map(function (p) { return p.ic + " " + p.n; })]; pin(linha10(L.NOME), "#F5E6C8", "#4A2C17", true, 9); g(linha10(L.NOME)).format.wrapText = true; g(L.NOME + ":" + L.NOME).format.rowHeight = 30;
      g(linha10(L.MEIO)).values = [MEIO.map(function (m, i) { return i ? "← " + m : "partida"; })]; pin(linha10(L.MEIO), null, "#D7BDA0", false, 8);
      txt("B" + L.NOME, "PORTO (carimbo)"); txt("B" + L.MEIO, "como chega");
      for (var k = 1; k <= 7; k++) {
        var tr = L["F" + k], F = FASES[k];
        pin("B" + tr + ":M" + tr, F.cor, "#FFFFFF", true, 11); g(tr + ":" + tr).format.rowHeight = 22; g("B" + tr).format.horizontalAlignment = "Left";
        txt("B" + tr, F.ic + " FASE " + k + " · " + F.nome + "  —  " + F.regra); g("B" + tr).format.font.size = 10;
      }
      function rot(r, t, dado) { txt("B" + r, t); pin("B" + r, dado ? "#F2F3F4" : "#FEF9E7", dado ? "#566573" : "#4A2C17", !dado, 9); g("B" + r).format.horizontalAlignment = "Left"; }
      function dado(a) { pin(a, "#F8F9F9", "#566573"); }
      function aluno(a) { pin(a, "#FFFFFF", "#1B2631", true); var bb = g(a).format.borders; ["EdgeLeft", "EdgeRight", "EdgeTop", "EdgeBottom"].forEach(function (s) { try { var x = bb.getItem(s); x.style = "Continuous"; x.color = "#B9770E"; } catch (e) {} }); }
      // fase 1
      rot(L.DIA, "dia (jornal)", 1); rot(L.MES, "mês (jornal)", 1); rot(L.HORA, "hora (jornal)", 1); rot(L.PLANO, "📰 PLANO = DATA($D$4;mês;dia)+hora");
      dado("D" + L.DIA + ":M" + L.HORA); nf(L.HORA, NF_H); aluno(linha10(L.PLANO)); nf(L.PLANO, NF_DT);
      // fase 2
      rot(L.DIAS, "DIAS de viagem (até este porto)", 1); rot(L.HORAS, "HORAS de viagem (número)", 1); rot(L.ESCALA, "ESCALA no porto (hh:mm)", 1);
      rot(L.CHEG, "⚓ CHEGADA = partida anterior + DIAS + HORAS/24"); rot(L.PART, "🚩 PARTIDA = chegada + escala");
      dado("D" + L.DIAS + ":M" + L.ESCALA); nf(L.ESCALA, NF_H); aluno("E" + L.CHEG + ":M" + L.CHEG); aluno("E" + L.PART + ":L" + L.PART); nf(L.CHEG, NF_DT); nf(L.PART, NF_DT);
      g("D" + L.PART).formulas = [["=D" + L.PLANO]]; pin("D" + L.PART, "#FCF3CF", "#7D6608", true); txt("D" + L.CHEG, "—"); txt("M" + L.PART, "🏁"); txt("D" + L.DIAS, "—"); txt("D" + L.HORAS, "—"); txt("D" + L.ESCALA, "—"); txt("M" + L.ESCALA, "—");
      // fase 3
      rot(L.TNOME, "trecho do guia do trem (Índia D:G · América H:M)", 1); rot(L.SAI, "sai (relógio do guia)", 1); rot(L.CHEGA, "chega (relógio do guia)", 1);
      rot(L.DUR, "⏱️ DURAÇÃO = MOD(chega − sai; 1)"); rot(L.TREM, "🚂 TREM = SOMA dos trechos (em G e K)");
      g(linha10(L.TNOME)).values = [TRECHOS]; pin("D" + L.TNOME + ":G" + L.TNOME, "#FAE5D3", "#784212", true, 8); pin("H" + L.TNOME + ":M" + L.TNOME, "#E8DAEF", "#4A235A", true, 8); g(linha10(L.TNOME)).format.wrapText = true; g(L.TNOME + ":" + L.TNOME).format.rowHeight = 28;
      dado("D" + L.SAI + ":M" + L.CHEGA); nf(L.SAI, NF_H); nf(L.CHEGA, NF_H); aluno(linha10(L.DUR)); nf(L.DUR, NF_DUR);
      pin(linha10(L.TREM), "#EAECEE"); aluno("G" + L.TREM); aluno("K" + L.TREM); nf(L.TREM, NF_DUR);
      // fase 4
      [[L.TD, "📨 DIA"], [L.TM, "📨 MÊS"], [L.TA, "📨 ANO (de verdade: 1872)"], [L.TH, "📨 HORA"], [L.TMI, "📨 MINUTO"]].forEach(function (x) { rot(x[0], x[1]); aluno("E" + x[0] + ":M" + x[0]); nf(x[0], "0", "E"); });
      // fase 5
      rot(L.ATR, "⏱️ ATRASO x jornal (minutos)"); rot(L.FRETE, "💷 FRETE da viagem até aqui (£)");
      aluno("E" + L.ATR + ":M" + L.ATR); nf(L.ATR, "#,##0;-#,##0", "E"); aluno("E" + L.FRETE + ":M" + L.FRETE); nf(L.FRETE, "£ #,##0.00", "E");
      // fase 6
      rot(L.SEM, "📅 DIA DA SEMANA da chegada (=chegada, formato dddd)"); aluno("E" + L.SEM + ":M" + L.SEM); nf(L.SEM, NF_DT, "E");
      // fase 7
      rot(L.DIARIO, "📓 DIÁRIO DO VIAJANTE (ele conta amanheceres)", 1); dado(linha10(L.DIARIO)); nf(L.DIARIO, NF_DT);
      rot(L.FREAL, "⏳ FALTAM de verdade (minutos)"); rot(L.FDIA, "⏳ FALTAM segundo o diário (minutos)");
      aluno("E" + L.FREAL + ":M" + L.FREAL); aluno("E" + L.FDIA + ":M" + L.FDIA); nf(L.FREAL, "#,##0;-#,##0", "E"); nf(L.FDIA, "#,##0;-#,##0", "E");
      // segredo
      pin("B" + L.SG + ":M" + L.SG, "#145A32", "#FFFFFF", true, 11); txt("B" + L.SG, "🌍 SEGREDO · A VOLTA AO MUNDO DE HOJE (abre depois da fase 7)"); g("B" + L.SG).format.horizontalAlignment = "Left";
      [["D" + L.SGR, "PARTIDA HOJE"], ["F" + L.SGR, "CHEGADA HOJE"], ["H" + L.SGR, "CARIMBO DA APOSTA"]].forEach(function (x) { txt(x[0], x[1]); pin(x[0], null, "#145A32", true, 8); });
      ["D", "F", "H"].forEach(function (cc) { aluno(cc + L.SGV); g(cc + L.SGV).numberFormat = [[NF_DT]]; });
      g("A" + L.SGV + ":M" + L.SGV).format.rowHeight = 20;
      try { ws.freezePanes.freezeAt(g("A1:C" + L.MEIO)); } catch (e) { try { ws.freezePanes.freezeRows(L.MEIO); } catch (e2) {} }
      g("D" + L.PLANO).formulas = [["=DATE($D$4,D" + L.MES + ",D" + L.DIA + ")+D" + L.HORA]];
      ws.activate(); g("E" + L.PLANO).select();
      await ctx.sync();
    });
    st.montada = true; salva();
  }
  async function garante() { if (!st.montada || !(await existe())) { await monta(); for (var k = 1; k <= 7; k++) if (feita(k)) await escreveSol(k); } }

  // ============================================================ DESENHO (canvas)
  var W = 340, H = 300, MAPA_H = 176;
  function xy(lon, lat) { return [((lon + 180) / 360) * W, 14 + ((80 - lat) / 140) * (MAPA_H - 20)]; }
  function dentro(p, poly) { var x = p[0], y = p[1], s = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) s = !s; } return s; }
  var PONTOS = null;
  function pontosTerra() { if (PONTOS) return PONTOS; PONTOS = []; for (var lon = -178; lon < 180; lon += 5) for (var lat = -55; lat < 78; lat += 5) if (TERRA.some(function (p) { return dentro([lon, lat], p); })) PONTOS.push(xy(lon, lat)); return PONTOS; }
  // posição do navio no instante t, a partir de uma cadeia (ch/pa) — o que a FITA diz
  function onde(t, ch, pa) {
    if (typeof pa[0] !== "number" || t <= pa[0]) return { i: 0, f: 0, porto: true };
    for (var i = 1; i <= 9; i++) {
      var a = pa[i - 1], b = ch[i];
      if (typeof a !== "number" || typeof b !== "number") return { i: i - 1, f: 0, porto: true, quebra: true };
      if (b < a) return { i: i - 1, f: 0, porto: true, paradoxo: i };
      if (t < b) return { i: i, f: (t - a) / (b - a) };
      if (i === 9 || typeof pa[i] !== "number" || t < pa[i]) return { i: i, f: 1, porto: true };
    }
    return { i: 9, f: 1, porto: true };
  }
  function ponto(i, f) { // entre o porto i-1 e i (f 0..1), com a volta no Pacífico
    var a = PORTOS[Math.max(0, i - 1)], b = PORTOS[i], la = a.lon, lb = b.lon;
    if (i === 6) lb += 360; // Yokohama → São Francisco pelo leste (atravessa a linha de data)
    var lon = la + (lb - la) * f, lat = a.lat + (b.lat - a.lat) * f; if (lon > 180) lon -= 360;
    return xy(lon, lat - Math.sin(Math.PI * f) * 4);
  }
  function cena(cx, o) {
    cx.clearRect(0, 0, W, H);
    var gr = cx.createLinearGradient(0, 0, 0, MAPA_H); gr.addColorStop(0, "#123A52"); gr.addColorStop(1, "#0E2A3A"); cx.fillStyle = gr; cx.fillRect(0, 0, W, MAPA_H);
    cx.fillStyle = "#C9A66B"; pontosTerra().forEach(function (p) { cx.fillRect(p[0] - 1.6, p[1] - 1.6, 3.2, 3.2); });
    // linha de data (as bordas do mapa)
    cx.strokeStyle = o.linha ? "#F1C40F" : "rgba(241,196,15,.35)"; cx.setLineDash([3, 3]); cx.lineWidth = o.linha ? 2 : 1;
    cx.beginPath(); cx.moveTo(1, 10); cx.lineTo(1, MAPA_H - 4); cx.moveTo(W - 1, 10); cx.lineTo(W - 1, MAPA_H - 4); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = "rgba(241,196,15,.8)"; cx.font = "8px Georgia"; cx.fillText("linha de data", W - 52, 10);
    // rota (o plano do jornal, pontilhado) e o trecho percorrido
    cx.strokeStyle = "rgba(255,255,255,.25)"; cx.lineWidth = 1; cx.setLineDash([2, 3]);
    for (var i = 1; i <= 9; i++) { cx.beginPath(); for (var s = 0; s <= 20; s++) { var p = ponto(i, s / 20); if (s && i === 6 && Math.abs(p[0] - ponto(i, (s - 1) / 20)[0]) > W / 2) cx.moveTo(p[0], p[1]); else if (s) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]); } cx.stroke(); }
    cx.setLineDash([]);
    // portos (cor pelo estado das peças do porto)
    PORTOS.forEach(function (p, i) { if (i === 9) return; var q = xy(p.lon, p.lat), s = o.cor && o.cor[i];
      cx.fillStyle = s === "ok" ? "#2ECC71" : s === "torto" ? "#E74C3C" : s === "papel" ? "#F5F5F5" : s === "erro" ? "#111" : s === "vazio" ? "#7F8C8D" : "#F4D03F";
      cx.beginPath(); cx.arc(q[0], q[1], i === 0 ? 4.5 : 3.5, 0, 7); cx.fill(); cx.strokeStyle = "#2C1A0E"; cx.lineWidth = 1; cx.stroke();
      if (o.rip && o.rip[i]) { cx.strokeStyle = "rgba(241,196,15," + o.rip[i] + ")"; cx.lineWidth = 2; cx.beginPath(); cx.arc(q[0], q[1], 6 + (1 - o.rip[i]) * 10, 0, 7); cx.stroke(); }
    });
    // o navio (o que a fita diz) e o navio de papel
    function barco(w, fant) { if (!w) return; var q = ponto(w.i, w.f), ic = w.porto ? (w.i === 9 ? "🎩" : "⚓") : MEIO[w.i].split(" ")[0];
      cx.save(); cx.globalAlpha = fant ? 0.55 : 1; cx.font = (fant ? 15 : 17) + "px serif"; cx.textAlign = "center"; cx.fillText(fant ? "📄" : ic, q[0], q[1] - 4); cx.restore();
      if (o.fumaca && !fant && !w.porto) { cx.fillStyle = "rgba(220,220,220,.5)"; for (var s2 = 1; s2 <= 3; s2++) { cx.beginPath(); cx.arc(q[0] - 6 * s2, q[1] - 12 - 2 * s2, 2 + s2, 0, 7); cx.fill(); } } }
    barco(o.navio); barco(o.papel, true);
    if (o.raio) { cx.fillStyle = "rgba(255,255,255," + o.raio + ")"; cx.fillRect(0, 0, W, MAPA_H); cx.font = "22px serif"; cx.fillText("⚡", o.raioX || W / 2, 40); }
    // relógio do Clube e o dia da viagem
    var ccx = W - 28, ccy = MAPA_H + 30; cx.fillStyle = "#F5E6C8"; cx.beginPath(); cx.arc(ccx, ccy, 22, 0, 7); cx.fill(); cx.strokeStyle = "#4A2C17"; cx.lineWidth = 2; cx.stroke();
    var fr = typeof o.t === "number" ? mod1(o.t) : 20.75 / 24, hh = fr * 24, mm = (hh % 1) * 60;
    function ponteiro(ang, len, lw) { cx.lineWidth = lw; cx.beginPath(); cx.moveTo(ccx, ccy); cx.lineTo(ccx + Math.sin(ang) * len, ccy - Math.cos(ang) * len); cx.stroke(); }
    ponteiro((hh % 12) / 12 * 2 * Math.PI, 11, 2.5); ponteiro(mm / 60 * 2 * Math.PI, 17, 1.5);
    cx.fillStyle = "#F5E6C8"; cx.font = "bold 11px Georgia"; cx.textAlign = "left";
    cx.fillText(o.titulo || "", 6, MAPA_H + 14);
    cx.font = "10px Georgia"; cx.fillStyle = "#D7BDA0"; cx.fillText(o.sub || "", 6, MAPA_H + 27);
    // a fita de 80 dias
    var x0 = 6, y0 = MAPA_H + 34, lado = 12.6, cols = 20;
    for (var d = 0; d < 80; d++) {
      var col = "#3B2A1E", di = o.dias && o.dias[d];
      if (di === "mar") col = "#2E86C1"; else if (di === "trem") col = "#A04000"; else if (di === "porto") col = "#F4D03F"; else if (di === "clube") col = "#27AE60"; else if (di === "papel") col = "#ECF0F1"; else if (di === "erro") col = "#E74C3C";
      cx.fillStyle = col; cx.fillRect(x0 + (d % cols) * (lado + 0.9), y0 + Math.floor(d / cols) * (lado + 0.9), lado, lado);
    }
    if (o.dia81) { cx.fillStyle = "#F5B7B1"; cx.fillRect(x0 + 20 * (lado + 0.9) - 2, y0 + 3 * (lado + 0.9), 4, lado); }
    cx.fillStyle = "#D7BDA0"; cx.font = "9px Georgia"; cx.fillText("80 dias: 🟦 mar · 🟫 trem · 🟨 porto · 🟩 Clube", 6, H - 2);
  }
  // a fita de 80 dias pinta onde o Viajante estava ao meio-dia de cada dia
  function diasDe(ch, pa, t0) {
    return serie(80, function (d) {
      var t = pa[0] - mod1(pa[0]) + d + 1.5; if (typeof pa[0] !== "number") return "";
      var w = onde(t, ch, pa); if (w.quebra || w.paradoxo) return "erro";
      if (w.i === 9 && w.f >= 1) return "clube"; if (w.porto) return "porto"; return /trem/.test(MEIO[w.i]) ? "trem" : "mar";
    });
  }
  function cadeiaDe(VV) { // o que a fita do aluno diz (chegadas e partidas)
    var ch = [null], pa = [VV[L.PART - 1][3]];
    for (var i = 1; i <= 9; i++) { ch.push(VV[L.CHEG - 1][3 + i]); if (i <= 8) pa.push(VV[L.PART - 1][3 + i]); }
    return { ch: ch, pa: pa };
  }
  function cadeiaPlano(VV) { var P = serie(10, function (i) { return VV[L.PLANO - 1][3 + i]; }), ch = [null].concat(P.slice(1)), pa = P.slice(0, 9); return { ch: ch, pa: pa }; }

  // ============================================================ MAPA DO DESAFIO
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("A VOLTA AO MUNDO <span>EM 80 DIAS</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🌍 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Londres · Reform Club · 2 de outubro de 1872, 20h45</div><div class="vm-balao" id="maq"></div>' +
        '<ol class="passos"><li>A aba ' + ABA + " é a fita da viagem: 10 carimbos, de LONDRES a LONDRES. Cada fase acrescenta uma linha.</li>" +
        "<li>Cada carimbo é uma fórmula que olha o carimbo anterior. A rota é fixa: você calcula QUANDO.</li>" +
        "<li>O Excel não guarda datas antes de 1900. A viagem corre no ANO-ESPELHO (D4), que tem o mesmo calendário de 1872; a fita só MOSTRA 1872.</li>" +
        "<li>Fase certa → ⚓ ZARPAR: o Detetive dá 3 golpes em portos à frente do navio. A fita tem que mudar dali para a frente, e nada para trás. Número digitado vira navio de papel.</li>" +
        "<li>7 fases. Pista −10. Cada travessia que naufraga tira 10%. Medalhas: 🥉 150 · 🥈 260 · 🥇 350.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.venceu && x.falhas ? " · naufrágios " + x.falhas : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #145A32"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🌍" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · A VOLTA AO MUNDO DE HOJE</b><small>vale ' + BONUS + ' pts · depois da fase 7 · e se o Viajante partisse AGORA?</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) segredo(); else if (feita(k)) fala1(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Viajante: \"Aposto vinte mil libras que dou a volta ao mundo em 80 dias. Saio hoje, às 20h45, e estarei neste salão no dia 21 de dezembro, às 20h45. O meu criado leva a fita da viagem. Cada minuto está calculado.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 18); })(); }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }
  function fala1(k) { // fase já feita: não se volta no tempo
    nova(); R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="vm-balao cr">Criado: "Essa parte da viagem já ficou para trás, patrão. A fita continua viva: as fases seguintes usam o que o senhor escreveu aqui."</div><div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (exemplo resolvido)
  var BRIEF = [null,
    "Secretário do Clube: \"Antes de zarpar, o plano. O jornal publicou o dia e a hora em que o senhor promete estar em cada porto. Escreva as datas no livro… mas cuidado: o nosso livro de contas não conhece anos antes de 1900.\"",
    "Capitão: \"Plano é promessa. A viagem de verdade é uma corrente: só se chega a Suez depois de sair de Londres, e só se sai de Suez depois de chegar. Me dê DIAS e HORAS e eu levo o senhor.\"",
    "Criado: \"Na Índia e na América o guia do trem só traz o relógio: sai 22:10, chega 06:35. Às vezes o trem passa da meia-noite. E na Índia, patrão… um trecho é de elefante.\"",
    "Criado: \"O Clube quer notícias de cada porto, por telégrafo: dia, mês, ano, hora e minuto, um número em cada campo. E o ano tem que ser 1872, não o do espelho!\"",
    "Capitão: \"Navio fretado cobra por HORA. A sua bolsa tem £20.000. E o jornal quer saber quantos MINUTOS o senhor está adiantado ou atrasado em cada porto.\"",
    "Criado: \"Má notícia: a alfândega não abre aos domingos. Chegou num domingo, só sai um dia depois. E o patrão quer ver no diário o NOME do dia.\"",
    "Detetive: \"Desta vez é o fim, senhor Viajante.\" Criado: \"Patrão, o seu diário diz que é sábado, 21… mas a fita diz outra coisa. Quanto FALTA, de verdade?\""];
  function briefing(k) {
    nova(); var ex = EXEMPLO[k], quem = { 1: "", 2: "", 3: "cr", 4: "cr", 5: "", 6: "cr", 7: "dt" }[k];
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + FASES[k].cor + '"><div class="vm-balao ' + quem + '">' + esc(BRIEF[k]) + "</div>" +
      '<div class="tarefa">' + esc(FASES[k].regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido</div><div class="vm-ex">📜 ' + esc(ex[0]) + "\n✍️ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<ol class="passos"><li>Linha(s) da fase ' + k + " na aba " + ABA + ": as células de borda dourada são suas.</li>" +
      "<li>⌨️ Escreva uma vez e espalhe (alça, Ctrl+R para a direita). F4 trava o que não pode andar.</li>" +
      "<li>Tudo certo → ⚓ ZARPAR. Não mexa durante a travessia: a fita tem que se ajustar sozinha aos golpes.</li></ol>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🌍 ABRIR A FITA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); cais(k); };
  }

  // ============================================================ O CAIS (construir) e A TRAVESSIA (provar)
  async function cais(k) {
    var minha = nova(), x = F_(k);
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="msg">Abrindo a fita…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(); await escreveDados(k, D0); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a fita: ' + esc(e.message) + "</div>"; return; }
    if (st.aberta < k) { st.aberta = k; salva(); }
    await irPara(ALVO[k]);
    if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🌍 ' + pontos() + " pts</div><div class=\"relogio\" id=\"rel\">" + relogioTxt() + "</div></div>" +
      '<canvas class="vm-cv" id="cv" width="' + W + '" height="' + H + '"></canvas><div class="vm-info" id="inf"></div>' +
      '<div class="vm-balao cr" id="bal">A fita está aberta. Escreva as fórmulas nas células de borda dourada.</div>' +
      '<div class="vm-ctl"><button class="zarpar" id="bZ" disabled>⚓ ZARPAR</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 FITA</button><button class="sec" id="bP">💡 PISTA −' + PISTA + '</button><button class="sec" id="bPu">⏭️ PULAR</button><button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="vm-lista" id="lst"></div><div class="vm-diario" id="dia" style="display:none"></div>';
    PALCO.ligaSair();
    var cv = document.getElementById("cv"), cx = cv.getContext("2d"), J = null, lido = null, viajando = false, tudoOk = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "vm-balao " + (q || ""); b.textContent = t; } }
    function diario(t) { var d = document.getElementById("dia"); if (!d) return; d.style.display = "block"; d.textContent = t + "\n" + d.textContent; }
    function lista() {
      var el = document.getElementById("lst"); if (!el || !J) return;
      var erros = J.filter(function (p) { return p.st !== "ok"; }), ok = J.length - erros.length;
      el.innerHTML = "<div><b>✅ " + ok + " de " + J.length + " carimbos certos</b></div>" + erros.slice(0, 8).map(function (p) {
        return "<div><b>" + { torto: "🔴", papel: "📄", erro: "⚫", vazio: "⬜" }[p.st] + " " + p.a + "</b><span>" + esc(p.rot) + "<small>" + esc(p.why) + "</small></span></div>"; }).join("") + (erros.length > 8 ? "<div>… e mais " + (erros.length - 8) + "</div>" : "");
    }
    function corPortos() { var c2 = {}; (J || []).forEach(function (p) { var i = p.cl; if (p.st !== "ok") c2[i] = c2[i] && c2[i] !== "ok" ? c2[i] : p.st; else if (!c2[i]) c2[i] = "ok"; }); return c2; }
    function desenhaParado() {
      if (!lido) return; var cad = k === 1 ? cadeiaPlano(lido.V) : cadeiaDe(lido.V), V = verdade(k, D0);
      cena(cx, { navio: { i: 0, f: 0, porto: true }, cor: corPortos(), dias: diasDe(cad.ch, cad.pa), t: V.P[0], titulo: k === 1 ? "📰 o plano do jornal" : "⚓ Londres, " + quando(V.pa[0], D0.esp),
        sub: tudoOk ? "tudo pronto: ⚓ ZARPAR" : "a fita ainda não fecha" });
    }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(ALVO[k]); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica) { x.dica = true; salva(); } fala(PISTAS[k], "cr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    bPu.onclick = async function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (viajando) return; await escreveSol(k); x.pulou = true; salva(); fala("O Criado completou a fase " + k + " por você (vale 0). As fórmulas estão na fita.", "cr"); setTimeout(mapa, 1600); };
    document.getElementById("bZ").onclick = function () { if (tudoOk && !viajando) travessia(); };
    async function confere() {
      if (viajando) return;
      try { lido = await le(); } catch (e) { return; }
      J = julga(k, D0, lido.V, lido.F, lido.NF, lido.T); tudoOk = J.every(function (p) { return p.st === "ok"; });
      var bz = document.getElementById("bZ"); if (bz) bz.disabled = !tudoOk;
      var inf = document.getElementById("inf"); if (inf) inf.textContent = "📖 espelho " + D0.esp + " · 💷 £" + D0.preco + "/h · fase " + k + (tudoOk ? " · ✅ pronta para zarpar" : "");
      lista(); desenhaParado();
    }
    PALCO.vigia(confere, 1200); confere();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);

    // ---------------------------------------------------- A TRAVESSIA
    async function travessia() {
      viajando = true; var n = (st.n[k] || 0) + 1; st.n[k] = n; salva();
      var G = golpes(U, k, n, D0), D = copia(D0), Vt = verdade(k, D), t0 = Vt.pa[0], tFim = Vt.final + 0.3, falhou = null;
      ["bZ", "bPu", "bP"].forEach(function (id) { var b = document.getElementById(id); if (b) b.disabled = true; });
      document.getElementById("dia").textContent = ""; diario("⚓ Zarpou de Londres: " + quando(t0, D.esp) + ". Mãos fora do teclado!");
      fala("⚓ ZARPOU! Tire as mãos do teclado: o Detetive vai atacar à frente do navio.", "ok"); apito();
      var cad = cadeiaDe(lido.V); if (k === 1) cad = cadeiaPlano(lido.V);
      var rip = {}, t = t0, alvoG = 0, VEL = (tFim - t0) / 22; // dias de viagem por segundo de tela
      function gatilho(gp) { var V = verdade(k, D); return gp.tipo === "revela" ? V.final + 0.05 : gp.tipo === "prisao" ? V.ch[8] - 0.01 : gp.p >= 1 && typeof V.pa[gp.p - 1] === "number" ? V.pa[gp.p - 1] + 0.02 : t; }
      var ultimo = performance.now();
      while (vivo(minha)) {
        var agora = performance.now(), dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora; t += VEL * dt;
        Object.keys(rip).forEach(function (i) { rip[i] = Math.max(0, rip[i] - dt * 0.6); });
        if (alvoG < 3 && t >= gatilho(G[alvoG])) {
          var gp = G[alvoG]; alvoG++;
          fala("⚡ " + gp.txt, "dt"); diario("⚡ " + gp.txt); if (gp.tipo === "tempestade" || gp.tipo === "domingo") trovao(); else tom(220, 0.3, 0.05, "square");
          for (var f = 6; f >= 0; f--) { cena(cx, { navio: onde(t, cad.ch, cad.pa), cor: corPortos(), raio: f / 10, raioX: xy(PORTOS[Math.min(gp.p, 8)].lon, 0)[0], dias: diasDe(cad.ch, cad.pa), t: t, titulo: "⚡ golpe do Detetive", sub: PORTOS[Math.min(gp.p, 9)].n }); await dorme(60); }
          var antes = lido;
          D = gp.D; await escreveDados(k, D); await dorme(1500); if (!vivo(minha)) return;
          lido = await le(); J = julga(k, D, lido.V, lido.F, lido.NF, lido.T);
          var ruins = J.filter(function (p) { return p.st !== "ok"; });
          // o passado não muda: os carimbos antes do golpe têm que ficar iguais
          var mudou = antes && gp.tipo !== "espelho" && gp.tipo !== "preco" && gp.tipo !== "jornal" ? J.filter(function (p) { return p.tipo === "cheg" && p.cl < gp.p && !perto(antes.V[p.r - 1][3 + p.cl], p.v); }) : [];
          if (ruins.length || mudou.length) { falhou = { gp: gp, p: ruins[0] || mudou[0], passado: !ruins.length }; break; }
          cad = k === 1 ? cadeiaPlano(lido.V) : cadeiaDe(lido.V);
          J.forEach(function (p) { if (p.cl >= gp.p) rip[p.cl] = 1; }); ploc();
          diario("✅ a fita se ajustou de " + PORTOS[Math.min(gp.p, 9)].n + " em diante" + (k >= 2 ? ": chegada a Londres " + quando(verdade(k, D).final, D.esp) : "") + ".");
          if (k === 4) morse(".-.. --- -. -.. .-. . ...");
          fala("✅ A fita acompanhou o golpe. O navio segue.", "ok");
          tFim = verdade(k, D).final + 0.3; VEL = Math.max(VEL, (tFim - t) / 14);
        }
        var w = onde(t, cad.ch, cad.pa), Vd = verdade(k, D);
        cena(cx, { navio: w, cor: corPortos(), rip: rip, fumaca: true, dias: diasDe(cad.ch, cad.pa), t: t, linha: w.i === 6 && !w.porto,
          titulo: (w.porto ? "⚓ " + PORTOS[w.i].n : MEIO[w.i] + " · " + MAR[w.i]), sub: quando(t, D.esp) + " · dia " + Math.max(1, Math.ceil(t - Math.floor(t0) - 0.854)) + " de 80" });
        if (t >= tFim && alvoG >= 3) break;
        await dorme(30);
      }
      if (!vivo(minha)) return;
      viajando = false; ["bZ", "bPu", "bP"].forEach(function (id) { var b = document.getElementById(id); if (b) b.disabled = false; });
      if (falhou) {
        x.falhas = (x.falhas || 0) + 1; salva();
        var pc = falhou.p, Vd2 = verdade(k, D), real = cadeiaDe(lido.V);
        var porto = pc.cl, papel = typeof pc.v === "number" && /cheg|part|plano/.test(pc.tipo) ? onde(pc.v, real.ch, real.pa) : null;
        cena(cx, { navio: onde(pc.esp, verdade(k, D).ch, verdade(k, D).pa), papel: papel || { i: porto, f: 1, porto: true }, cor: corPortos(), dias: diasDe(real.ch, real.pa), t: pc.esp,
          titulo: "📄 NAVIO DE PAPEL em " + PORTOS[porto].n, sub: "a fita não acompanhou o golpe" });
        tom(150, 0.6, 0.06, "sawtooth");
        var porq = falhou.passado ? "o golpe era à frente, mas a sua fita mudou o PASSADO (" + pc.a + ")" : pc.a + " · " + pc.why;
        fala("📄 Naufrágio! " + porq + "\nConserte e zarpe de novo: o Detetive vai preparar outros golpes.", "dt");
        diario("📄 " + porq);
        await escreveDados(k, D0); tudoOk = false; var bz0 = document.getElementById("bZ"); if (bz0) bz0.disabled = true; lista(); return;
      }
      // chegou: venceu a fase
      x.venceu = true; if (resta() < 0) x.meia = true; salva();
      var Vf = verdade(k, D), sobra = Math.round((Vf.prazo - Vf.final) * 1440);
      bigben();
      if (k === 7) {
        cena(cx, { navio: { i: 9, f: 1, porto: true }, cor: corPortos(), dias: diasDe(cadeiaDe(lido.V).ch, cadeiaDe(lido.V).pa), dia81: true, t: Vf.prazo - 3 / 86400, titulo: "🕰️ 20:44:57 · o Viajante entra no Clube!", sub: "o diário contava 81 amanheceres; a fita, 80 dias" });
        fala("🎩 \"Aqui estou, senhores.\" O diário dizia " + (sobra - 1440) + " min (perdido!). A fita dizia +" + sobra + " min: indo para o leste, o Viajante ganhou um dia na linha de data. APOSTA GANHA!", "ok");
      } else {
        cena(cx, { navio: { i: 9, f: 1, porto: true }, cor: corPortos(), dias: diasDe(cadeiaDe(lido.V).ch, cadeiaDe(lido.V).pa), t: Vf.final, titulo: "🎩 Clube: " + quando(Vf.final, D.esp), sub: k >= 2 ? (sobra >= 0 ? "folga de " + durTxt(sobra / 1440) : "atrasado " + durTxt(-sobra / 1440)) : "o plano aguentou os 3 golpes" });
        fala("🎩 Fase " + k + " vencida! A fita aguentou os 3 golpes do Detetive. (+" + ptsF(k) + " pts)", "ok");
      }
      diario("🏁 " + FASES[k].nome + ": +" + ptsF(k) + " pts");
      await escreveDados(Math.min(k + 1, 7), D0);
      var bz = document.getElementById("bZ"); if (bz) { bz.disabled = false; bz.textContent = k < 7 ? "▶ FASE " + (k + 1) : "🌍 SEGREDO"; bz.onclick = function () { if (k < 7) briefing(k + 1); else segredo(); }; }
      PALCO.paraTudo(); PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    }
  }

  // ============================================================ SEGREDO: A VOLTA AO MUNDO DE HOJE
  async function segredo() {
    var minha = nova();
    R.innerHTML = PALCO.topo("SEGREDO · <span>A VOLTA DE HOJE</span>") + '<div class="msg">Abrindo a fita…</div>';
    try { await garante(); } catch (e) { return; }
    await irPara("D" + L.SGV); if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("SEGREDO · <span>A VOLTA DE HOJE</span>") +
      '<div class="caixa entra" style="border-left:6px solid #145A32"><div class="vm-balao ok">Secretário: "Uma nova aposta, hoje, em ' + new Date().toLocaleDateString("pt-BR") + '. Se o senhor partisse AGORA, com a mesma fita, quando estaria de volta? E assine o livro com a hora da aposta, que não muda mais."</div>' +
      '<div class="tarefa">D' + L.SGV + " = AGORA() · F" + L.SGV + " = D" + L.SGV + " + a duração da viagem da fita ($M$" + L.CHEG + " − $D$" + L.PART + ") · H" + L.SGV + " = CARIMBO (Ctrl+; espaço Ctrl+Shift+:)</div>" +
      '<div class="msg">Desconfie: as três células vêm com o formato da fita. Hoje não é 1872. O que elas mostram? Conserte a aparência (Ctrl+1).</div>' +
      '<canvas class="vm-cv" id="cv" width="' + W + '" height="' + H + '"></canvas><div class="vm-lista" id="lst"></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btF9">🔄 RECALCULAR (F9)</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    var cx = document.getElementById("cv").getContext("2d"), primeiro = null, deu = false;
    document.getElementById("btF9").onclick = function () { Excel.run(async function (ctx) { ctx.workbook.application.calculate("Recalculate"); await ctx.sync(); }).catch(function () {}); };
    async function confere() {
      if (deu) return; var l; try { l = await le(); } catch (e) { return; }
      var r = L.SGV - 1, vD = l.V[r][3], vF = l.V[r][5], vH = l.V[r][7], fD = l.F[r][3], fF = l.F[r][5], fH = l.F[r][7], nD = l.NF[r][3], nF = l.NF[r][5], nH = l.NF[r][7];
      var d0 = new Date(), agora = serial(d0.getFullYear(), d0.getMonth() + 1, d0.getDate()) + (d0.getHours() * 3600 + d0.getMinutes() * 60 + d0.getSeconds()) / 86400;
      var dur = l.V[L.CHEG - 1][12] - l.V[L.PART - 1][3];
      function anoOk(nf) { return !/1872/.test(String(nf)) && /(y{2,4}|a{2,4})/i.test(String(nf)); }
      var it = [
        ["D" + L.SGV + " · PARTIDA HOJE", eForm(fD) && temFn(fD, "NOW") && perto(vD, agora, 0.01), "=AGORA()"],
        ["F" + L.SGV + " · CHEGADA HOJE", eForm(fF) && refA(fF, "D" + L.SGV) && perto(vF, vD + dur, 1e-5), "=D" + L.SGV + "+($M$" + L.CHEG + "-$D$" + L.PART + ")"],
        ["H" + L.SGV + " · CARIMBO", !eForm(fH) && typeof vH === "number" && Math.abs(vH - agora) < 1 && mod1(vH) > 0, "valor fixo: Ctrl+; espaço Ctrl+Shift+:"],
        ["a aparência (ano de verdade)", anoOk(nD) && anoOk(nF) && anoOk(nH), "Ctrl+1 › dd/mm/aaaa hh:mm"]];
      var ok = it.every(function (x) { return x[1]; });
      var el = document.getElementById("lst"); if (el) el.innerHTML = it.map(function (x) { return "<div><b>" + (x[1] ? "✅" : "⬜") + " " + x[0] + "</b><span><small style=\"color:#566573\">" + esc(x[2]) + "</small></span></div>"; }).join("");
      var t = typeof vD === "number" ? vD : agora;
      if (typeof vD === "number" && primeiro == null) primeiro = vD;
      cena(cx, { navio: { i: 0, f: 0, porto: true }, t: t, titulo: "🌍 partida hoje: " + (typeof vD === "number" ? quando(vD, -1) : "—"),
        sub: typeof vD === "number" && primeiro != null && vD !== primeiro ? "o AGORA andou sozinho: +" + Math.round((vD - primeiro) * 86400) + " s" : "AGORA muda a cada recálculo; o carimbo, nunca" });
      if (ok) { deu = true; st.bonus = BONUS; salva(); bigben();
        var b = document.createElement("div"); b.className = "vm-balao ok"; b.textContent = "🌍 SEGREDO DO ENCONTRO: AGORA() anda sozinho (por isso a aposta se carimba), e o formato \"1872\" mentiria sobre hoje. +" + BONUS + " pts";
        R.querySelector(".caixa").appendChild(b); }
    }
    PALCO.vigia(confere, 1500); confere();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DA VIAGEM</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🌍") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Viajante dos 80 Dias." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: qual número parecia hora e era dia?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "volta", modo: "link", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
