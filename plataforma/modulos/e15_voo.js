// PALCO EXCEL · Encontro 15 · DESAFIO: O VOO DE TESTE (versão pelo link)
// Arquétipo: HANGAR DE REPARO / VOO DE TESTE (o aluno audita e conserta o sistema que outra pessoa deixou quebrado; o PALCO voa com ele).
// Nenhum desafio anterior entregou ao aluno um sistema PRONTO E ERRADO para auditar: aqui o computador de bordo do Andorinha (Aeroclube
// Serra Azul) foi deixado pelo Seu Dirceu, o mecânico antigo, cheio de fórmulas com defeito. Cada fase é um sistema do avião.
// Frase do jogo: o aluno audita e conserta o computador de bordo para que o Andorinha cumpra o voo de teste inteiro sem pane,
// e só consegue se usar E, OU, NÃO, SES, PARÂMETRO, SEERRO, SENÃODISP e as ferramentas de auditoria do jeito certo.
// Prova de esforço: o PALCO não confere célula de resposta. Ele VOA: em cada momento escreve os sensores (e às vezes a torre revisa o
// manual), lê o painel e desenha o voo (✈️ voou certo, 💥 pane: o painel deu erro, ⚠️ o painel mandou a decisão errada). Valor digitado
// e limite digitado dentro da fórmula caem no primeiro momento em que o sensor ou o manual muda.
// Armadilhas: OU no lugar de E (e o contrário), a fronteira (> ou >=), a pista MOLHADA esquecida (NÃO), SES fora de ordem e sem o
// VERDADEIRO final (#N/D), PARÂMETRO com par cruzado e sem padrão, SE(C8=0) que não pega o texto FALHA, SEERRO que esconde a balança
// queimada (o certo é SENÃODISP), precedência, referência errada, referência circular e número digitado no meio da cadeia.
// Segredo: OS DOIS MOTORES (XOU: acende com UM motor parado, apaga com os dois).
//
// Mediação (Feuerstein): meta do voo em 1 frase (intencionalidade); o avião, a pilota e os passageiros que dependem do painel
// (significado); uma linha "no trabalho" por voo (transcendência); exemplo resolvido + ficha visível antes de decolar (competência);
// a pista e cada ✗ fazem PERGUNTA e apontam o momento do voo em que o painel falhou (regulação).
// SENAI SP · capacidades técnicas: funções lógicas E, OU, NÃO, XOU; SE combinado; SES; PARÂMETRO; SEERRO; SENÃODISP com PROCX;
// auditoria de fórmulas (Mostrar Fórmulas, Rastrear Precedentes, Avaliar Fórmula, referência circular).
// Socioemocionais: atenção a detalhes, pensamento crítico (desconfiar do que parece certo), responsabilidade com a segurança de outros,
// autonomia e resolução de problemas.
// Critérios de avaliação: CRÍTICOS (o voo só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada voo.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e14_porto.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome + "\\(").test(norm(f)); }
function eqN(a, b) { return typeof a === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }
function num(x) { return typeof x === "number" ? x : x === "" || x == null ? 0 : NaN; } // célula vazia vale 0 na conta
function cel(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a)); var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
// referências A1 da fórmula (fora das aspas), como retângulos [l1, c1, l2, c2]
function refs(f) {
  var out = [];
  norm(f).split('"').forEach(function (p, i) {
    if (i % 2) return;
    p.replace(/(^|[^A-Z0-9_.$])(\$?[A-Z]{1,3}\$?\d+)(:\$?[A-Z]{1,3}\$?\d+)?(?![A-Z0-9_(])/g, function (m, pre, a, b) {
      var x = cel(a), y = b ? cel(b.slice(1)) : x; out.push([Math.min(x[0], y[0]), Math.min(x[1], y[1]), Math.max(x[0], y[0]), Math.max(x[1], y[1])]); return m; });
  });
  return out;
}
function cita(f, a) { var c = cel(a); return refs(f).some(function (r) { return c[0] >= r[0] && c[0] <= r[2] && c[1] >= r[1] && c[1] <= r[3]; }); }
var ERRO = "#ERRO"; // esperado: o painel tem que MOSTRAR um erro (a balança queimada)
function fv(v) { // valor como o aluno lê
  if (v === ERRO) return "um erro (a balança queimou)";
  if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
  if (typeof v === "number") return String(Math.round(v * 100) / 100).replace(".", ",");
  return v === "" || v == null ? "(vazio)" : String(v);
}

// ---------------------------------------------------------------- o avião
var ABAS = [null, "VOO 1 CHECKLIST", "VOO 2 TEMPESTADE", "VOO 3 MOSTRADOR", "VOO 4 RADIO", "VOO 5 SENSORES", "VOO 6 MANIFESTO", "VOO 7 CAIXA-PRETA", "VOO 8 MOTORES"];
var CODS = ["SBGR", "SBSP", "SBKP", "SBSJ"], FORA = ["SBRF", "SBPA", "SBCT", "SBBR", "SBCF", "SBSV", "SBFL"];
// sensores (C7…), manual da torre (E7:F…) e painel do Dirceu (I7…). Nos voos 4 e 6 os rótulos do manual vêm do sorteio (códigos e malas).
var GEO = [null,
  { s: ["PORTA", "CINTOS", "COMBUSTÍVEL (%)", "FREIO DE MÃO"], m: ["COMBUSTÍVEL MÍNIMO (%)"], p: ["TUDO PRONTO?", "DECISÃO"] },
  { s: ["VENTO (nós)", "VISIBILIDADE (km)", "PISTA", "RAIOS"], m: ["VENTO MÁXIMO (nós)", "VISIBILIDADE MÍNIMA (km)"], p: ["PERIGO?", "DECISÃO"] },
  { s: ["COMBUSTÍVEL (%)"], m: ["CHEIO a partir de (%)", "BOM a partir de (%)", "BAIXO a partir de (%)"], p: ["MOSTRADOR"] },
  { s: ["DESTINO (código)"], m: null, mt: ["DESTINO", "FREQUÊNCIA (MHz)"], p: ["FREQUÊNCIA (MHz)"] },
  { s: ["DISTÂNCIA (km)", "TEMPO (h)", "COMBUSTÍVEL USADO (L)"], m: [], p: ["VELOCIDADE (km/h)", "CONSUMO (L/h)"] },
  { s: ["MALA ESCANEADA"], m: null, mt: ["MALA", "PESO (kg)"], p: ["PESO A BORDO (kg)"] },
  { s: ["COMBUSTÍVEL PRINCIPAL (L)", "COMBUSTÍVEL RESERVA (L)", "PASSAGEIROS", "CARGA (kg)"], m: ["DENSIDADE (kg/L)", "PESO POR PESSOA (kg)", "PESO VAZIO (kg)", "PESO MÁXIMO (kg)"],
    p: ["COMBUSTÍVEL (kg)", "PESSOAS (kg)", "PESO TOTAL (kg)", "MARGEM (kg)", "DECISÃO"] },
  { s: ["MOTOR ESQUERDO", "MOTOR DIREITO"], m: [], p: ["SÓ UM FALHOU?"] }];
function geo(k, D) { var G = GEO[k]; return { s: G.s, m: G.m || D.f[k].ml, mt: G.mt || ["MANUAL DA TORRE", "VALOR"], p: G.p }; }

// o que o painel CERTO mostra, dados os sensores s e o manual m
var ESP = [null,
  function (s, m) { var ok = s[0] === "FECHADA" && s[1] === "AFIVELADOS" && s[2] >= m[0] && s[3] === "SOLTO"; return [ok, ok ? "DECOLAR" : "AGUARDAR"]; },
  function (s, m) { var p = s[0] > m[0] || s[1] < m[1] || s[2] !== "SECA" || s[3] === "SIM"; return [p, p ? "ARREMETER" : "POUSAR"]; },
  function (s, m) { var v = s[0]; return [v >= m[0] ? "CHEIO" : v >= m[1] ? "BOM" : v >= m[2] ? "BAIXO" : v > 0 ? "RESERVA" : "PANE SECA"]; },
  function (s, m, D) { var i = D.f[4].ml.indexOf(s[0]); return [i >= 0 ? m[i] : "SEM CONTATO"]; },
  function (s) { function d(a, b) { var x = num(a), y = num(b); return isNaN(x) || isNaN(y) || y === 0 ? "SENSOR" : x / y; } return [d(s[0], s[1]), d(s[2], s[1])]; },
  function (s, m, D, b) { var i = D.f[6].ml.indexOf(s[0]); return [i < 0 ? "NÃO EMBARCADO" : b === i ? ERRO : m[i]]; },
  function (s, m) { var c = (s[0] + s[1]) * m[0], p = s[2] * m[1], t = m[2] + c + p + s[3], g = m[3] - t; return [c, p, t, g, g >= 0 ? "LIBERADO" : "PESADO DEMAIS"]; },
  function (s) { return [(s[0] === "FALHA") !== (s[1] === "FALHA")]; }];

// o painel que o Seu Dirceu deixou (texto sem = é valor digitado)
var CERTO7 = ["=(C7+C8)*F7", "=C9*F8", "=F9+I7+I8+C10", "=F10-I9", "=IF(I10>=0,\"LIBERADO\",\"PESADO DEMAIS\")"];
var BUG7 = { P: [0, "=C7+C8*F7"], R: [1, "=C9*F9"], C: [2, "=SUM(F9,I7:I10)"], V: [3, null] };
function dirceu(k, D) {
  var F = D.f[k];
  if (k === 1) return ["=OR(C7=\"FECHADA\",C8=\"AFIVELADOS\",C9>=F7,C10=\"SOLTO\")", "DECOLAR"];
  if (k === 2) return ["=AND(C7>F7,C8<F8,C9=\"ALAGADA\",C10=\"SIM\")", "=IF(I7,\"POUSAR\",\"ARREMETER\")"];
  if (k === 3) return ["=IFS(C7>=F9,\"BAIXO\",C7>=F8,\"BOM\",C7>=F7,\"CHEIO\",C7>0,\"RESERVA\")"];
  if (k === 4) return ["=SWITCH(C7,\"" + F.ml[0] + "\",F7,\"" + F.ml[1] + "\",F9,\"" + F.ml[2] + "\",F8,\"" + F.ml[3] + "\",F10)"];
  if (k === 5) return ["=C7/C8", "=C9/C8"];
  if (k === 6) return ["=XLOOKUP(C7,E7:E16,F7:F16)"];
  if (k === 7) { var L = CERTO7.slice(); F.bugs.forEach(function (b) { var x = BUG7[b]; L[x[0]] = x[1] == null ? Math.round(ESP[7](F.s, F.m)[3] * 100) / 100 : x[1]; }); return L; }
  return ["=OR(C7=\"FALHA\",C8=\"FALHA\")"];
}

// o mundo de cada aluno (fixo pela semente): limites do manual, códigos, malas e os defeitos da caixa-preta
function mundo(U) {
  var g = Sorte("VOO|" + U), f = [null];
  f[1] = { m: [g.um([25, 30, 35, 40, 45])], s: ["FECHADA", "AFIVELADOS", 80, "SOLTO"] };
  f[2] = { m: [g.um([20, 25, 30]), g.um([3, 4, 5])], s: [8, 9, "SECA", "NÃO"] };
  f[3] = { m: [g.um([70, 75, 80]), g.um([45, 50, 55]), g.um([20, 25, 30])], s: [64] };
  var fr = []; while (fr.length < 4) { var x = g.ent(1180, 1359) / 10; if (fr.indexOf(x) < 0) fr.push(x); }
  var ml = g.emb(CODS.slice()); f[4] = { ml: ml, m: fr, s: [ml[0]] };
  f[5] = { m: [], s: [300, 1.5, 48] };
  var cs = []; while (cs.length < 10) { var c = "BG-" + g.ent(100, 999); if (cs.indexOf(c) < 0) cs.push(c); }
  f[6] = { ml: cs, m: serie(10, function () { return g.ent(8, 32); }), s: [cs[0]] };
  var vz = g.ent(120, 150) * 10;
  f[7] = { m: [0.72, g.um([75, 78, 80, 82, 85]), vz, vz + g.ent(80, 100) * 10], s: [180, 40, 2, 60], bugs: g.emb(["P", "R", "C", "V"]).slice(0, 3) };
  f[8] = { m: [], s: ["OK", "OK"] };
  return { f: f };
}

// ---------------------------------------------------------------- o voo de teste: momentos (sensores, revisão do manual, balança queimada)
// cada momento: { s: sensores, m: {índice: novo valor do manual} | null, b: mala queimada (voo 6) ou -1, tag, esp, txt }
function onda(k, D, g) {
  var F = D.f[k], M = F.m.slice(), L = [];
  function ev(s, tag, mm, b) { L.push({ s: s, m: mm || null, tag: tag, b: b == null ? -1 : b }); }
  function troca(s, i, v) { s = s.slice(); s[i] = v; return s; }
  var txt = "";
  if (k === 1) {
    var mn = M[0], bom = function (lim) { return ["FECHADA", "AFIVELADOS", g.ent(lim + 8, 98), "SOLTO"]; };
    ev(bom(mn), "ok");
    g.emb([[bom(mn), "ok"], [troca(bom(mn), 0, "ABERTA"), "falha"], [troca(bom(mn), 1, "SOLTOS"), "falha"], [troca(bom(mn), 3, "PUXADO"), "falha"],
      [troca(bom(mn), 2, mn), "borda"], [troca(bom(mn), 2, mn - g.ent(1, 4)), "baixo"], [troca(troca(bom(mn), 0, "ABERTA"), 3, "PUXADO"), "falha"]]).forEach(function (x) { ev(x[0], x[1]); });
    var nv = mn + 10; ev(troca(bom(mn), 2, mn + 5), "manual", { 0: nv }); ev(troca(bom(nv), 2, nv), "borda"); ev(bom(nv), "ok"); ev(troca(troca(bom(nv), 1, "SOLTOS"), 3, "PUXADO"), "falha");
    txt = "✈️ Comandante Rosa: \"Checklist na mão. Vou abrir a porta, soltar cinto, puxar freio… e a torre pode mudar o combustível mínimo no meio do caminho.\"";
  }
  if (k === 2) {
    var vm = M[0], vi = M[1], calmo = function (lim) { return [g.ent(4, lim - 3), g.ent(vi + 2, 10), "SECA", "NÃO"]; };
    ev(calmo(vm), "ok");
    g.emb([[calmo(vm), "ok"], [troca(calmo(vm), 0, vm + g.ent(1, 8)), "perigo"], [troca(calmo(vm), 0, vm), "bordaV"], [troca(calmo(vm), 1, vi - 1), "perigo"],
      [troca(calmo(vm), 1, vi), "bordaVis"], [troca(calmo(vm), 2, "MOLHADA"), "molhada"], [troca(calmo(vm), 2, "ALAGADA"), "perigo"], [troca(calmo(vm), 3, "SIM"), "perigo"]]).forEach(function (x) { ev(x[0], x[1]); });
    var nm = vm - 5; ev(troca(calmo(vm), 0, vm - 2), "manual", { 0: nm }); ev(calmo(nm), "ok"); ev(troca(calmo(nm), 2, "MOLHADA"), "molhada");
    txt = "⛈️ Comandante Rosa: \"Frente fria chegando. Vento, neblina, pista molhada, raio… se aparecer UM perigo, eu arremeto.\"";
  }
  if (k === 3) {
    var a = M[0], b = M[1], c = M[2];
    ev([100], "ok");
    g.emb([[a, "borda"], [b, "borda"], [c, "borda"], [g.ent(a + 1, 99), "ok"], [g.ent(b + 1, a - 1), "ok"], [g.ent(c + 1, b - 1), "ok"], [c - 1, "ok"], [0, "zero"]]).forEach(function (x) { ev([x[0]], x[1]); });
    ev([b], "manual", { 1: b + 5 }); ev([b + 5], "borda"); ev([g.ent(1, c - 1)], "ok");
    txt = "⛽ Comandante Rosa: \"Vou gastar o tanque do cheio até a pane seca. E a torre vai mexer numa faixa do mostrador.\"";
  }
  if (k === 4) {
    var ml = F.ml, fo = g.emb(FORA.slice()), j = g.ent(0, 3), novo;
    ev([ml[0]], "ok");
    g.emb([ml[1], ml[2], ml[3], fo[0], fo[1], ml[0], ml[2], fo[2]]).forEach(function (x) { ev([x], ml.indexOf(x) < 0 ? "desc" : "ok"); });
    do { novo = g.ent(1180, 1359) / 10; } while (M.indexOf(novo) >= 0);
    var mm = {}; mm[j] = novo; ev([ml[j]], "manual", mm); ev([fo[3]], "desc"); ev([ml[(j + 1) % 4]], "ok");
    txt = "📻 Comandante Rosa: \"Vou chamar várias torres, até umas que não estão no manual. E a ANAC trocou uma frequência hoje.\"";
  }
  if (k === 5) {
    var nr = function () { return [g.ent(90, 420), g.um([0.5, 0.75, 1, 1.25, 1.5, 2, 2.5]), g.ent(20, 90)]; };
    ev(nr(), "ok");
    g.emb([[nr(), "ok"], [nr(), "ok"], [troca(nr(), 1, 0), "zero"], [troca(nr(), 1, "FALHA"), "texto"], [troca(nr(), 1, ""), "vazio"], [troca(nr(), 0, "FALHA"), "texto"],
      [troca(nr(), 2, "FALHA"), "texto"], [nr(), "ok"]]).forEach(function (x) { ev(x[0], x[1]); });
    ev(nr(), "ok"); ev(troca(nr(), 1, 0), "zero"); ev(nr(), "ok");
    txt = "📡 Comandante Rosa: \"Esses sensores são velhos. Às vezes mandam zero, às vezes a palavra FALHA, às vezes nada.\"";
  }
  if (k === 6) {
    var cs = F.ml, idx = g.emb(serie(10, function (i) { return i; })), fora = [];
    while (fora.length < 4) { var cc = "BG-" + g.ent(100, 999); if (cs.indexOf(cc) < 0 && fora.indexOf(cc) < 0) fora.push(cc); }
    ev([cs[idx[0]]], "ok");
    g.emb([[[cs[idx[1]]], "ok"], [[cs[idx[2]]], "ok"], [[cs[idx[3]]], "ok"], [[fora[0]], "desc"], [[fora[1]], "desc"], [[fora[2]], "desc"],
      [[cs[idx[4]]], "queimou", idx[4]], [[cs[idx[5]]], "queimou", idx[5]]]).forEach(function (x) { ev(x[0], x[1], null, x[2]); });
    var jj = idx[6], mm6 = {}; mm6[jj] = M[jj] + g.ent(2, 6); ev([cs[jj]], "manual", mm6); ev([fora[3]], "desc"); ev([cs[idx[7]]], "ok");
    txt = "🧳 Comandante Rosa: \"Embarque aberto. Vem mala que não está no manifesto… e a balança velha às vezes queima.\"";
  }
  if (k === 7) {
    var carga = function (m, s, pesado) { // carga que deixa o avião leve (ou pesado demais) com o manual m
      var livre = m[3] - (m[2] + (s[0] + s[1]) * m[0] + s[2] * m[1]);
      return pesado ? Math.max(20, Math.ceil(livre) + g.ent(10, 80)) : Math.max(0, Math.min(g.ent(20, 150), Math.floor(livre) - g.ent(5, 40)));
    };
    var voo = function (m, pesado) { var s = [g.ent(100, 250), g.ent(20, 60), g.ent(1, 4), 0]; s[3] = carga(m, s, pesado); return s; };
    ev(voo(M, false), "ok");
    g.emb([false, false, false, false, true, true, true, false]).forEach(function (p) { ev(voo(M, p), p ? "pesado" : "ok"); });
    var M2 = M.slice(); M2[1] = M[1] + 5; M2[3] = M[3] - 60;
    ev(voo(M2, false), "manual", { 1: M2[1], 3: M2[3] }); ev(voo(M2, true), "pesado"); ev(voo(M2, false), "ok");
    txt = "📦 Comandante Rosa: \"Vamos carregar e descarregar o Andorinha várias vezes. E a torre mandou um manual novo no meio do teste.\"";
  }
  if (k === 8) {
    g.emb([["OK", "OK"], ["FALHA", "OK"], ["OK", "FALHA"], ["FALHA", "FALHA"], ["OK", "OK"], ["FALHA", "OK"], ["OK", "FALHA"], ["FALHA", "FALHA"]]).forEach(function (s) { ev(s, "ok"); });
    txt = "🛠️ Comandante Rosa: \"Teste dos motores no chão: vou desligar um, o outro, os dois.\"";
  }
  // o primeiro momento reescreve o manual inteiro (o voo sempre começa do manual oficial)
  L[0].m = {}; F.m.forEach(function (v, i) { L[0].m[i] = v; });
  var G = geo(k, D);
  L.forEach(function (e, i) {
    Object.keys(e.m || {}).forEach(function (j) { M[+j] = e.m[j]; });
    e.esp = ESP[k](e.s, M, D, e.b);
    e.txt = (k === 6 ? "escaneou a mala " + e.s[0] + (e.b >= 0 ? " (a balança dessa mala QUEIMOU: o peso virou erro)" : "")
      : G.s.map(function (l, j) { return l + " " + fv(e.s[j]); }).join(" · ")) +
      (i > 0 && e.m ? " · a torre revisou o manual: " + Object.keys(e.m).map(function (j) { return G.m[+j] + " = " + fv(e.m[j]); }).join(", ") : "");
  });
  return { txt: txt, ev: L };
}

// ---------------------------------------------------------------- o juiz
function confere1(v, x) {
  if (x === ERRO) return eErro(v);
  if (typeof x === "number") return eqN(v, x);
  if (typeof x === "boolean") return v === x;
  return typeof v === "string" && !eErro(v) && sa(v) === sa(x);
}
// ✈️ voou certo · 💥 pane (o painel deu erro) · ⚠️ o painel mandou a coisa errada
function status(e, r) {
  if (!r || !r.v) return "pane";
  if (e.esp.every(function (x, j) { return confere1(r.v[j], x); })) return "voou";
  return r.v.some(function (v, j) { return eErro(v) && e.esp[j] !== ERRO; }) ? "pane" : "errado";
}
function placar(X) { var p = { voou: 0, pane: 0, errado: 0 }; X.ev.forEach(function (e, i) { p[status(e, X.res[i])]++; }); return p; }

var FICHA = [null,
  [["formula", "TUDO PRONTO? e DECISÃO são fórmulas (nada digitado)", 1], ["usa", "TUDO PRONTO? usa a função E", 1], ["voo", "Os 12 momentos do voo saíram certos", 1],
    ["reuso", "A DECISÃO usa a resposta de I7 (=SE(I7;…))", 0]],
  [["formula", "PERIGO? e DECISÃO são fórmulas", 1], ["usa", "PERIGO? usa a função OU", 1], ["voo", "Os 12 momentos do voo saíram certos", 1],
    ["nao", "A pista entra com NÃO(C9=\"SECA\")", 0], ["reuso", "A DECISÃO usa a resposta de I7", 0]],
  [["formula", "O MOSTRADOR é fórmula", 1], ["usa", "O MOSTRADOR usa SES (nada de SE dentro de SE)", 1], ["voo", "Os 12 momentos do voo saíram certos, do tanque cheio à pane seca", 1],
    ["verdadeiro", "O SES termina com VERDADEIRO (o \"senão\")", 0]],
  [["formula", "A FREQUÊNCIA é fórmula", 1], ["usa", "A FREQUÊNCIA usa PARÂMETRO", 1], ["voo", "Os 12 chamados de rádio saíram certos (e quem não está no manual dá SEM CONTATO)", 1],
    ["semerro", "SEM CONTATO é o último argumento do PARÂMETRO (sem SEERRO por fora)", 0]],
  [["formula", "VELOCIDADE e CONSUMO são fórmulas", 1], ["usa", "VELOCIDADE e CONSUMO usam SEERRO", 1], ["voo", "Os 12 momentos saíram certos: conta quando o sensor é bom, SENSOR quando ele falha", 1],
    ["formato", "VELOCIDADE e CONSUMO com 1 casa decimal", 0]],
  [["formula", "PESO A BORDO é fórmula", 1], ["usa", "PESO A BORDO usa SENÃODISP", 1], ["voo", "As 12 malas saíram certas, e a balança queimada APARECE como erro", 1],
    ["procx", "A busca é um PROCX", 0]],
  [["formula", "As 5 células do painel são fórmulas (nenhum número digitado)", 1], ["circ", "Nenhuma fórmula cita a si mesma (sem referência circular)", 1],
    ["voo", "Os 12 carregamentos saíram certos, mesmo com o manual novo", 1], ["reuso", "PESO TOTAL e DECISÃO reaproveitam I7, I8 e I10", 0]],
  [["formula", "SÓ UM FALHOU? é fórmula", 1], ["usa", "SÓ UM FALHOU? usa a função XOU", 1], ["voo", "Os 8 testes de motor saíram certos", 1]]];
var USA = [null, ["AND"], ["OR"], ["IFS"], ["SWITCH"], ["IFERROR", "IFERROR"], ["IFNA"], null, ["XOR"]];
var USAQ = [null,
  "Para decolar, TODAS as condições têm que estar boas. Qual função só dá VERDADEIRO quando todas são verdadeiras? É ela que o I7 tem que usar.",
  "Um perigo só já manda arremeter. Qual função acende com UMA condição verdadeira? É ela que o I7 tem que usar.",
  "São cinco faixas. Em vez de SE dentro de SE, qual função testa as faixas em fila, uma depois da outra?",
  "Um código, uma frequência. Qual função escolhe o valor olhando o código, sem SE dentro de SE?",
  "As DUAS contas (I7 e I8) precisam de proteção contra sensor queimado. Qual função troca o erro por um aviso?",
  "O PROCX sozinho mostra #N/D quando a mala não está no manifesto. E o SEERRO esconde erro demais. Qual função cala só o #N/D?",
  null,
  "Qual função acende quando exatamente UMA das condições é verdadeira, e apaga quando são as duas?"];
var DICAS = [null,
  { falha: "Com OU, uma condição boa já basta para dar VERDADEIRO. Para decolar, TODAS têm que estar boas. A fórmula pede todas?",
    borda: "O manual diz \"no mínimo\". Com exatamente o mínimo, pode decolar: > ou >=?", baixo: "Abaixo do mínimo não decola. A comparação do combustível está olhando o mínimo do manual?",
    manual: "O manual mudou no meio do voo. A sua fórmula olha o manual (F7) ou um número digitado dentro dela?",
    gen: "Leia em voz alta: decola se a porta está fechada E os cintos afivelados E o combustível no mínimo E o freio solto. A fórmula diz isso?" },
  { perigo: "UM perigo já manda arremeter. Com E, o painel só vê perigo quando tudo dá errado junto. A fórmula acende com uma condição só?",
    molhada: "Pista MOLHADA também não é SECA. Em vez de listar as pistas ruins, pergunte o contrário: NÃO(pista = SECA).",
    bordaV: "Vento IGUAL ao máximo ainda pode. Perigo é PASSAR do máximo: > ou >=?", bordaVis: "Visibilidade igual à mínima ainda pode. Perigo é ficar ABAIXO: < ou <=?",
    manual: "A torre baixou o vento máximo no meio do voo. A sua fórmula olha o manual (F7) ou um número digitado?",
    gen: "Voo calmo e o painel viu perigo, ou mandou o contrário. Perigo → ARREMETER; sem perigo → POUSAR. A DECISÃO está na ordem certa?" },
  { borda: "Exatamente no limite conta como a faixa de cima (\"a partir de\"). As comparações usam >=?",
    zero: "Com 0% nenhuma condição do SES é verdadeira e o Excel devolve #N/D. Que condição SEMPRE verdadeira fecha o SES?",
    manual: "A torre mudou uma faixa no meio do voo. O SES olha o manual (F7, F8, F9) ou números digitados?",
    gen: "O SES para no PRIMEIRO VERDADEIRO. As faixas estão do maior para o menor (CHEIO, BOM, BAIXO, RESERVA)?" },
  { desc: "Código fora do manual: o PARÂMETRO sem o último argumento devolve #N/D. O que vai no fim, sozinho, para \"nenhum dos anteriores\"?",
    manual: "A ANAC trocou uma frequência. O PARÂMETRO devolve a célula do manual (F7…F10) ou um número digitado?",
    gen: "Confira os pares: cada código tem que vir seguido da frequência DELE. Algum par ficou cruzado?" },
  { zero: "Tempo zero dá #DIV/0!. SEERRO(conta;\"SENSOR\") troca o erro pelo aviso.",
    texto: "O sensor mandou o texto FALHA. Dividir texto dá #VALOR!. Um SE(C8=0;…) não pega esse erro; o SEERRO pega qualquer um.",
    vazio: "Sensor vazio vale zero na divisão: #DIV/0!. Quem troca esse erro pelo aviso SENSOR?",
    gen: "Voo normal: VELOCIDADE = distância ÷ tempo e CONSUMO = litros ÷ tempo. Cada conta está na célula certa?" },
  { desc: "Mala fora do manifesto: o PROCX devolve #N/D. Qual função troca SÓ esse erro por NÃO EMBARCADO?",
    queimou: "A balança dessa mala queimou e o peso virou erro. O painel tem que MOSTRAR o erro, não dizer que a mala não embarcou. O SEERRO esconde todo erro; qual cala só o #N/D?",
    manual: "A mala foi repesada. A busca devolve o peso do manifesto (F7:F16) ou um número digitado?",
    gen: "A mala está no manifesto. O PROCX procura o código em E7:E16 e devolve o peso de F7:F16?" },
  null,
  { gen: "Só um motor parado: um sim, o outro não. O OU também acende quando os DOIS falham. Qual função acende com UM só?" }];
var DICA7 = ["Some os dois tanques ANTES de multiplicar pela densidade. Fórmulas › Avaliar Fórmula mostra a ordem que o Excel segue.",
  "Clique em I8 › Fórmulas › Rastrear Precedentes. A seta sai do PESO POR PESSOA ou de outra célula do manual?",
  "O PESO TOTAL soma o avião vazio, o combustível (I7), as pessoas (I8) e a CARGA. Rastrear Precedentes mostra quem ficou de fora.",
  "MARGEM = peso máximo − peso total. Ctrl+` (Mostrar Fórmulas): I10 aparece como conta ou como número?",
  "Margem zero ou positiva libera; negativa é PESADO DEMAIS. A DECISÃO olha a MARGEM?"];

function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function desejavel(k, id, F, L) {
  var I7 = function (f) { return cita(f, "I7"); };
  if (id === "reuso") return k === 7 ? cita(F[2], "I7") && cita(F[2], "I8") && cita(F[4], "I10") : I7(F[1]);
  if (id === "nao") return temFn(F[0], "NOT");
  if (id === "verdadeiro") return /,TRUE,"[^"]*"\)$/.test(norm(F[0]));
  if (id === "semerro") return !temFn(F[0], "IFERROR") && !temFn(F[0], "IFNA");
  if (id === "formato") return (L.nf || []).length === 2 && L.nf.every(function (n) { return /0[.,]0(?!0)/.test(String(n)); });
  if (id === "procx") return temFn(F[0], "XLOOKUP");
  return false;
}
// L = { f: fórmulas do painel, v: valores, nf: formatos } lido antes do voo. X = { pre: L, ev, res } (sem ev: só a inspeção).
function julga(k, D, X) {
  var L = X.pre, F = L.f, G = geo(k, D), res = {}, V = "Inspetora Vera";
  var j0 = -1; F.forEach(function (f, j) { if (j0 < 0 && !eF(f)) j0 = j; });
  res.formula = j0 < 0 ? [true] : [false, V + ": \"" + G.p[j0] + " (I" + (7 + j0) + ") " + (String(F[j0]) === "" ? "está vazio" : "tem " + fv(L.v[j0]) + " digitado") +
    ". No próximo momento do voo os sensores mudam e ele continua dizendo a mesma coisa. Quem responde ao voo é uma FÓRMULA.\""];
  if (USA[k]) res.usa = USA[k].every(function (n, j) { return temFn(F[j], n); }) ? [true] : [false, V + ": \"" + USAQ[k] + "\""];
  if (k === 7) {
    var c = -1; F.forEach(function (f, j) { if (c < 0 && eF(f) && cita(f, "I" + (7 + j))) c = j; });
    res.circ = c < 0 ? [true] : [false, V + ": \"" + G.p[c] + " (I" + (7 + c) + ") cita a própria célula: referência circular. O Excel avisa em Fórmulas › Verificação de Erros › Referências Circulares. De quais células o " + G.p[c] + " precisa de verdade?\""];
  }
  FICHA[k].forEach(function (x) { if (!x[2]) res[x[0]] = [desejavel(k, x[0], F, L)]; });
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && status(e, X.res[i]) !== "voou") i0 = i; });
    res.voo = i0 < 0 ? [true] : [false, porque(k, D, X.ev[i0], X.res[i0], i0)];
  }
  return ficha(k, res);
}
function porque(k, D, e, r, i) {
  var G = geo(k, D), j = 0;
  if (r && r.v) { for (j = 0; j < e.esp.length; j++) if (!confere1(r.v[j], e.esp[j])) break; }
  if (j >= e.esp.length) j = 0;
  var got = r && r.v ? fv(r.v[j]) : "nada (o PALCO não conseguiu ler o painel" + (r && r.err ? ": " + r.err : "") + ")";
  var dica = k === 7 ? DICA7[j] : DICAS[k][e.tag] || DICAS[k].gen;
  return FASES[k].quem + ": \"Momento " + (i + 1) + " · " + e.txt + ". O painel " + G.p[j] + " (I" + (7 + j) + ") mostrou " + got + " e o certo era " + fv(e.esp[j]) + ". " + dica + "\"";
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}

// ---------------------------------------------------------------- os voos
var FASES = [null,
  { nome: "O CHECKLIST", ic: "✅", cor: "#1F618D", quem: "Comandante Rosa", regra: "Só decola com TUDO pronto: porta, cintos, combustível e freio.",
    faz: "Conserte o painel I7:I8: TUDO PRONTO? com a função E (use o mínimo do manual, F7) e DECISÃO = SE(I7;\"DECOLAR\";\"AGUARDAR\").",
    brief: "Sou a Comandante Rosa e hoje é o voo de teste do Andorinha. O Seu Dirceu se aposentou e deixou o computador de bordo assim: o painel diz DECOLAR até com a porta aberta. Eu não saio do chão com esse painel.",
    ex: ["Um caixa só libera a venda com cartão aprovado E nota emitida, em B5 e C5.", "=E(B5=\"APROVADO\";C5=\"EMITIDA\") e, ao lado, =SE(D5;\"LIBERAR\";\"ESPERAR\").", "Com OU, bastava UMA das duas para liberar. O E só dá VERDADEIRO com todas verdadeiras."],
    trab: "No trabalho: liberar pedido, aprovar crédito, admitir funcionário. Tudo que só anda com TODOS os requisitos é um E." },
  { nome: "A TEMPESTADE", ic: "⛈️", cor: "#4A235A", quem: "Comandante Rosa", regra: "UM perigo já manda arremeter.",
    faz: "Conserte I7:I8: PERIGO? com OU (vento acima do máximo, visibilidade abaixo da mínima, pista que NÃO é SECA, raios) e DECISÃO: ARREMETER ou POUSAR.",
    brief: "Tempo fechando. O painel do Dirceu só vê perigo quando venta, tem neblina, a pista está alagada E caem raios, tudo junto. Até lá eu já caí. E a DECISÃO dele está ao contrário.",
    ex: ["Um alarme de estoque: dispara se faltar peça OU o prazo vencer.", "=OU(B5<C5;D5<HOJE()). Para a pista: NÃO(B7=\"SECA\") pega MOLHADA e ALAGADA de uma vez.", "Vento IGUAL ao máximo ainda pode. Perigo é passar: >, não >=."],
    trab: "No trabalho: alerta de risco, bloqueio de cliente, aviso de manutenção. Basta um motivo para acender, e isso é um OU." },
  { nome: "O MOSTRADOR", ic: "⛽", cor: "#B9770E", quem: "Mecânica Tânia", regra: "Cinco faixas, testadas da maior para a menor, e um senão no fim.",
    faz: "Conserte I7 com SES: CHEIO, BOM, BAIXO (limites do manual em F7:F9), RESERVA (acima de 0) e PANE SECA (VERDADEIRO no fim).",
    brief: "Sou a Tânia, da manutenção. O mostrador de combustível do Dirceu diz BAIXO com o tanque cheio e, quando zera, mostra #N/D. Imagina a Rosa lendo isso a 3 mil pés.",
    ex: ["Conceito de prova: 9 ou mais A, 7 ou mais B, 5 ou mais C, senão D.", "=SES(B5>=9;\"A\";B5>=7;\"B\";B5>=5;\"C\";VERDADEIRO;\"D\").", "O SES para no PRIMEIRO verdadeiro: começando por >=5, todo mundo vira C."],
    trab: "No trabalho: faixa de comissão, classificação de cliente, nível de estoque. Várias faixas em fila são um SES." },
  { nome: "O RÁDIO", ic: "📻", cor: "#117864", quem: "Controlador Davi", regra: "Cada destino tem a sua frequência; quem não está no manual é SEM CONTATO.",
    faz: "Conserte I7 com PARÂMETRO: cada código (E7:E10) com a frequência dele (F7:F10) e, no fim, \"SEM CONTATO\".",
    brief: "Aqui é o Davi, da torre. O rádio do Dirceu troca duas frequências entre si e, quando a Rosa chama uma torre que não está no manual, mostra #N/D. Ela fica falando sozinha.",
    ex: ["Uma loja: o código do setor vira o nome do gerente.", "=PARÂMETRO(B5;\"ELE\";\"Ana\";\"MOV\";\"Caio\";\"NENHUM\"). Os pares andam juntos: código, resposta.", "Sem o último argumento, código desconhecido dá #N/D."],
    trab: "No trabalho: código de produto vira categoria, sigla vira departamento, DDD vira estado. Um valor para cada código é um PARÂMETRO." },
  { nome: "OS SENSORES QUE QUEIMAM", ic: "📡", cor: "#943126", quem: "Mecânica Tânia", regra: "Sensor ruim vira o aviso SENSOR, nunca um erro no painel.",
    faz: "Conserte I7 (VELOCIDADE = C7/C8) e I8 (CONSUMO = C9/C8) com SEERRO: se a conta der erro, mostre \"SENSOR\".",
    brief: "Os sensores do Andorinha são velhos: o do tempo às vezes manda zero, às vezes a palavra FALHA, às vezes nada. O painel do Dirceu enche de #DIV/0! e #VALOR!, e a Rosa não sabe se é pane de verdade.",
    ex: ["Preço médio = total ÷ quantidade, e a quantidade pode ser zero.", "=SEERRO(B5/C5;\"SEM VENDAS\").", "SE(C5=0;…) pega o zero, mas não pega o texto. O SEERRO pega qualquer erro."],
    trab: "No trabalho: médias, percentuais e taxas com dado faltando. O relatório mostra um aviso, não um #DIV/0!." },
  { nome: "O MANIFESTO", ic: "🧳", cor: "#1A5276", quem: "Inspetora Vera", regra: "Mala fora do manifesto: NÃO EMBARCADO. Balança queimada: o erro tem que aparecer.",
    faz: "Conserte I7: =SENÃODISP(PROCX(C7;E7:E16;F7:F16);\"NÃO EMBARCADO\"). Só o #N/D vira aviso; o resto dos erros aparece.",
    brief: "Sou a Vera, da fiscalização. O painel do Dirceu dá #N/D quando passa mala que não está no manifesto. E não adianta esconder TODO erro: se a balança queimar, eu PRECISO ver.",
    ex: ["O preço de um produto na tabela, por código.", "=SENÃODISP(PROCX(B5;H5:H40;I5:I40);\"SEM CADASTRO\").", "SEERRO no lugar de SENÃODISP esconde até a fórmula quebrada da tabela: o problema some da sua frente."],
    trab: "No trabalho: busca de preço, de cliente, de funcionário. Não achou é uma coisa; a tabela com erro é outra, e precisa aparecer." },
  { nome: "A CAIXA-PRETA", ic: "📦", cor: "#212F3C", quem: "Inspetora Vera", regra: "Audite a cadeia inteira: cada fórmula olha as células certas, na ordem certa.",
    faz: "Audite I7:I11 com Ctrl+`, Rastrear Precedentes e Avaliar Fórmula. O Dirceu deixou TRÊS defeitos diferentes na cadeia do peso e balanceamento.",
    brief: "Esta é a conta que decide se o Andorinha sai do chão com segurança: combustível, pessoas, peso total, margem. O Dirceu deixou três defeitos escondidos. Nada dá erro na tela; o perigo é justamente esse.",
    ex: ["Uma nota fiscal: subtotal, desconto, total.", "Ctrl+` mostra todas as fórmulas de uma vez. Fórmulas › Rastrear Precedentes desenha setas. Avaliar Fórmula mostra a conta passo a passo.", "Número digitado no meio da cadeia, célula errada, parêntese faltando e fórmula que cita a si mesma não dão #ERRO: dão resultado errado."],
    trab: "No trabalho: a planilha herdada de outra pessoa. Antes de confiar, audite: de onde vem cada número?" },
  { nome: "OS DOIS MOTORES", ic: "🛠️", cor: "#145A32", quem: "Mecânica Tânia", regra: "SÓ UM FALHOU? acende com um motor parado e apaga com os dois.",
    faz: "Na aba VOO 8 MOTORES, conserte I7 com XOU: =XOU(C7=\"FALHA\";C8=\"FALHA\").",
    brief: "Segredo da manutenção: o Andorinha tem dois motores. Com UM parado, a Rosa pousa no aeroporto mais perto. Com os DOIS parados, é outro procedimento. O painel do Dirceu acende igual nos dois casos.",
    ex: ["Um sorteio: ganha quem acertou só UM dos dois números.", "=XOU(B5=\"ACERTOU\";C5=\"ACERTOU\").", "O OU acende com um ou com os dois; o XOU acende só com UM (número ímpar de verdadeiros)."],
    trab: "No trabalho: conferência dupla (só um assinou), turnos (só uma das equipes faltou). Exatamente um é XOU." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Rosa: \"Abra a porta (escreva ABERTA em C7). O painel ainda diz DECOLAR? Qual função deixa passar com UMA condição boa, e qual exige todas?\"",
  "Rosa: \"Escreva MOLHADA em C9. O painel vê perigo? E se o vento ficar EXATAMENTE no máximo, deve ver?\"",
  "Tânia: \"Escreva 100 em C7 e leia o mostrador. Depois escreva 0. Em que ordem o SES faz as perguntas, e o que ele responde quando nenhuma é verdadeira?\"",
  "Davi: \"Escreva SBRF em C7. O que o PARÂMETRO responde para um código que não está na lista? E cada código está ao lado da frequência DELE?\"",
  "Tânia: \"Escreva 0 em C8. Depois escreva FALHA. A sua proteção pega os dois casos, nas DUAS células?\"",
  "Vera: \"Escaneie uma mala que não existe (BG-000). Agora troque o peso de uma mala do manifesto por =1/0. O painel tem que esconder os dois erros, ou só um?\"",
  "Vera: \"Ctrl+` mostra as fórmulas. Clique em cada célula do painel e use Rastrear Precedentes: alguma seta vem de lugar estranho? Alguma célula não tem seta nenhuma?\"",
  "Tânia: \"Escreva FALHA nos DOIS motores. O OU acende. Deveria acender o SÓ UM FALHOU?\""];

if (PALCO.teste) PALCO.teste.voo = { mundo: mundo, onda: onda, julga: julga, resumo: resumo, placar: placar, status: status, Sorte: Sorte, FICHA: FICHA, FASES: FASES,
  ABAS: ABAS, GEO: GEO, ESP: ESP, dirceu: dirceu, geo: geo, CERTO7: CERTO7, VALOR: VALOR, TOTAL: TOTAL, ERRO: ERRO, refs: refs, cita: cita, eErro: eErro };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function motor() { tom(110, 0.9, 0.05, "sawtooth", 0, 220); }
function voa() { tom(523, 0.12, 0.04, "triangle"); tom(784, 0.18, 0.04, "triangle", 0.1); }
function pane() { tom(200, 0.5, 0.05, "square", 0, 90); }
function alarme() { tom(880, 0.2, 0.04, "square"); tom(660, 0.2, 0.04, "square", 0.22); tom(880, 0.2, 0.04, "square", 0.44); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".vt-ceu{position:relative;background:linear-gradient(#5DADE2,#D6EAF8 70%,#A9CCE3);border:2px solid #1B4F72;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".vt-ests{display:flex;justify-content:space-between}.vt-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#FDFEFE;border:2px solid #AAB7B8;font-size:16px;line-height:1.1;transition:all .4s}" +
  ".vt-est small{display:block;font-size:9px;color:#566573;font-weight:700}.vt-est.ok{background:#D5F5E3;border-color:#1E8449}.vt-est.pul{background:#EAECEE;opacity:.6}.vt-est.atual{border-color:#D9A441;box-shadow:0 0 0 2px #D9A441}" +
  ".vt-rota{display:grid;gap:3px;margin-top:8px}.vt-pt{height:30px;border-radius:6px;background:rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center;font-size:17px;transition:all .35s}" +
  ".vt-pt.vem{animation:vtSobe 1s ease-in-out infinite}.vt-pt.voou{background:#D5F5E3}.vt-pt.pane{background:#FADBD8;animation:vtTreme .35s 3}.vt-pt.errado{background:#FCF3CF;animation:vtTreme .35s 3}" +
  "@keyframes vtSobe{50%{transform:translateY(-4px) rotate(-6deg)}}@keyframes vtTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".vt-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.vt-plac span{background:rgba(0,0,0,.3);border-radius:6px;padding:2px 6px}" +
  ".vt-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.vt-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".vt-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.vt-ficha i{font-style:normal;width:16px}.vt-ficha span{flex:1}.vt-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.vt-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".vt-balao{background:#EAF2F8;color:#1B2631;border-left:5px solid #1F618D;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.vt-balao.pr{background:#FDEDEC;border-color:#922B21}.vt-balao.ok{background:#E9F7EF;border-color:#1E8449}.vt-balao.ar{background:#1B4F72;color:#D6EAF8;border-color:#5DADE2}" +
  ".vt-pauta{background:#FEF9E7;border-left:5px solid #B7950B;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.vt-pauta b{display:block;font-size:11px;color:#7D6608;letter-spacing:.5px}.vt-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".vt-ex{background:#1B2631;color:#F9E79F;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".vt-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.vt-ctl button{padding:6px 8px;font-size:12px}.vt-ctl button.roda{background:#1E8449;color:#fff;font-weight:800}.vt-ctl button[disabled]{opacity:.45}" +
  ".vt-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("voo15css")) { var s = document.createElement("style"); s.id = "voo15css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { voou: "✈️", pane: "💥", errado: "⚠️" };

return function voo(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_voo15_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, D: null, voos: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (!st.D) st.D = mundo(U);
  var D = st.D;
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu || k > 7) return 0; var d = x.des || [0, 1], p = Math.round(VALOR[k] * (0.8 + 0.2 * d[0] / Math.max(1, d[1])) * Math.max(0.5, 1 - 0.05 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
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

  // ============================================================ EXCEL: montar a aba de cada voo (sensores, manual da torre, painel do Dirceu)
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; }); }
  function cabec(ws, a, cor) { var g = ws.getRange(a); g.format.fill.color = cor || "#2C3E50"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  function col(v) { return v.map(function (x) { return [x]; }); }
  function tam(k) { var G = geo(k, D); return { s: G.s.length, m: G.m.length, p: G.p.length }; }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), F = D.f[k], Fz = FASES[k], G = geo(k, D), n = tam(k);
      function g(a) { return ws.getRange(a); }
      ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 150; g("C:C").format.columnWidth = 100; g("D:D").format.columnWidth = 18;
      g("E:E").format.columnWidth = 160; g("F:F").format.columnWidth = 90; g("G:G").format.columnWidth = 18; g("H:H").format.columnWidth = 140; g("I:I").format.columnWidth = 150;
      g("A1:L1").format.fill.color = "#17202A"; g("B1").values = [["✈️ ANDORINHA · AEROCLUBE SERRA AZUL · VOO " + k + " · " + Fz.ic + " " + Fz.nome]]; g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#F7DC6F"; g("1:1").format.rowHeight = 26;
      g("B2").values = [["👤 " + U + " · mecânico(a) de voo. Conserte o painel na moldura dourada e aperte ✈️ DECOLAR no PALCO."]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
      g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
      g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
      g("B5").values = [["Os sensores (C) quem mexe é o voo; o manual (F) é da torre; o painel (I) é do Seu Dirceu: audite e conserte. Teste à vontade escrevendo nos sensores."]]; g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("B6:C6").values = [["SENSOR", "LEITURA"]]; cabec(ws, "B6:C6", "#1B4F72");
      g("B7:B" + (6 + n.s)).values = col(G.s); g("B7:B" + (6 + n.s)).format.font.bold = true; g("C7:C" + (6 + n.s)).values = col(F.s); g("C7:C" + (6 + n.s)).format.horizontalAlignment = "Center";
      if (n.m) { g("E6:F6").values = [G.mt]; cabec(ws, "E6:F6", "#7D6608"); g("E7:F" + (6 + n.m)).values = G.m.map(function (l, i) { return [l, F.m[i]]; }); g("E7:E" + (6 + n.m)).format.font.bold = true; g("F7:F" + (6 + n.m)).format.horizontalAlignment = "Center"; }
      if (k === 4) g("F7:F10").numberFormat = serie(4, function () { return ["0.0"]; });
      if (k === 7) g("F7").numberFormat = [["0.00"]];
      g("H6:I6").values = [["PAINEL (Seu Dirceu)", "SAÍDA"]]; cabec(ws, "H6:I6", "#78281F");
      g("H7:H" + (6 + n.p)).values = col(G.p); g("H7:H" + (6 + n.p)).format.font.bold = true;
      g("I7:I" + (6 + n.p)).formulas = col(dirceu(k, D)); g("I7:I" + (6 + n.p)).format.horizontalAlignment = "Center"; g("I7:I" + (6 + n.p)).format.font.bold = true;
      moldura(ws, "I7:I" + (6 + n.p));
      g("I7").select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || "I7").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler o painel (vira o L do juiz)
  async function le(k) {
    return Excel.run(async function (ctx) {
      var n = tam(k), p = ctx.workbook.worksheets.getItem(ABAS[k]).getRange("I7:I" + (6 + n.p)); p.load("values,formulas,numberFormat"); await ctx.sync();
      return { f: p.formulas.map(function (l) { return String(l[0]); }), v: p.values.map(function (l) { return l[0]; }), nf: p.numberFormat.map(function (l) { return String(l[0]); }) };
    });
  }
  // um momento do voo (cada um no seu Excel.run: um erro não derruba os outros)
  async function executa(k, e) {
    var r = { ok: false };
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[k]), n = tam(k);
        Object.keys(e.m || {}).forEach(function (j) { ws.getRange("F" + (7 + +j)).values = [[e.m[j]]]; });
        if (e.b >= 0) ws.getRange("F" + (7 + e.b)).formulas = [["=1/0"]];
        ws.getRange("C7:C" + (6 + n.s)).values = col(e.s);
        await ctx.sync();
        var p = ws.getRange("I7:I" + (6 + n.p)); p.load("values"); await ctx.sync();
        r.v = p.values.map(function (l) { return l[0]; }); r.ok = true;
        if (e.b >= 0) { ws.getRange("F" + (7 + e.b)).values = [[e.peso]]; await ctx.sync(); } // a balança volta a funcionar
      });
    } catch (er) { r.err = String(er.message || er); }
    return r;
  }

  // ============================================================ painel: o céu e a ficha
  function ceuHTML(k, n) {
    return '<div class="vt-ceu" id="ceu"><div class="vt-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="vt-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (k ? '<div class="vt-rota" id="rota" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="vt-pt" id="pt' + i + '">·</div>'; }).join("") + '</div><div class="vt-plac" id="plac"></div>' : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DO VOO") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O VOO <span>DE TESTE</span>") +
      '<div class="topo"><div class="sub" style="margin:0">✈️ ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + ceuHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Aeroclube Serra Azul · você é o(a) mecânico(a) de voo</div><div class="vt-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada voo tem a sua aba (VOO 1 a VOO 7). Os sensores ficam em C, o manual da torre em F e o painel do Seu Dirceu em I, na moldura dourada.</li>" +
        "<li>O painel do Dirceu está com defeito. Você audita, conserta e aperta ✈️ DECOLAR. A Inspetora Vera confere primeiro se o painel é fórmula e usa a função do voo.</li>" +
        "<li>O PALCO não confere resposta: ele VOA. Em 12 momentos, mexe nos sensores (e a torre às vezes revisa o manual) e lê o painel. ✈️ certo · 💥 pane (o painel deu erro) · ⚠️ decisão errada.</li>" +
        "<li>Falhou: a tripulação diz em que momento o painel errou e faz uma pergunta (−5% do voo). Pista −10.</li><li>7 voos + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Voo fechado depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>VOO ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🛠️" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · OS DOIS MOTORES</b><small>vale ' + BONUS + " pts · depois do voo 7 · um motor parado não é o mesmo que dois</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Comandante Rosa: \"O Seu Dirceu se aposentou e deixou o computador de bordo do Andorinha cheio de defeitos: decola com a porta aberta, pousa na tempestade, mostra BAIXO com o tanque cheio. Hoje é o voo de teste. Conserte cada sistema e eu voo com ele: se o painel errar, a gente descobre no ar.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "VOO " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="vt-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Esse sistema já voou e o painel aguentou. A ficha ficou assim:" : "Esse voo foi pulado.") + '"</div>' +
      (x.ficha ? '<div class="vt-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "VOO " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="vt-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="vt-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="vt-ficha">' + fichaHTML(k, null, "A FICHA DESTE VOO") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🔧 IR PARA O HANGAR</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); oficina(k); };
  }

  // ============================================================ O HANGAR: consertar e ✈️ DECOLAR
  async function oficina(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "VOO " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo o hangar…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar o hangar: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var nM = seg ? 8 : 12;
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">✈️ ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + ceuHTML(k, nM) +
      '<div class="vt-pauta"><b>' + (seg ? "SEGREDO" : "VOO " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="vt-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="vt-balao" id="bal">Conserte o painel na aba ' + esc(ABAS[k]) + ' e aperte ✈️ DECOLAR.</div>' +
      '<div class="vt-ctl"><button class="roda" id="bR">✈️ DECOLAR</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="vt-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "vt-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var d = document.getElementById("log"); if (!d) return; d.style.display = "block"; d.textContent = t + "\n" + d.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "vt-pt " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>✈️ " + p.voou + "</span><span>💥 " + p.pane + "</span><span>⚠️ " + p.errado + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Comandante Rosa adiou esse sistema (vale 0). Vamos ao próximo.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("O hangar travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, noAr) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); alarme();
      fala((noAr ? "🛬 A Rosa voltou para o hangar.\n" : "🔎 A Inspetora Vera não liberou a decolagem.\n") + S.falha.why, "pr");
      log((noAr ? "🛬 no voo · " : "🔎 inspeção · ") + "✗ " + S.falha.t);
    }
    async function roda2() {
      fala("🔎 A Inspetora Vera confere o painel…", ""); await dorme(600);
      var L0 = await le(k), J0 = julga(k, D, { pre: L0 }); if (!vivo(minha)) return; mostraFicha(J0);
      if (!resumo(J0).crit) return para(J0, false);
      var O = onda(k, D, Sorte("VOO|" + U + "|" + k + "|" + (st.voos++))), res = [], p = { voou: 0, pane: 0, errado: 0 };
      O.ev.forEach(function (e) { if (e.b >= 0) e.peso = D.f[k].m[e.b]; }); // a balança queimada volta ao peso oficial depois do momento
      salva(); motor(); fala(O.txt, "ar"); log(O.txt); await dorme(1300);
      for (var i = 0; i < O.ev.length; i++) {
        if (!vivo(minha)) return;
        var e = O.ev[i]; ponto(i, "vem", "🛩️");
        res[i] = await executa(k, e); await dorme(420);
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); (s === "voou" ? voa : s === "pane" ? pane : alarme)();
        if (s !== "voou") log("✗ momento " + (i + 1) + ": " + e.txt);
      }
      if (!vivo(minha)) return;
      var J = julga(k, D, { pre: L0, ev: O.ev, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino();
      fala(seg ? "🛠️ SEGREDO DO ENCONTRO: o OU acende com um OU com os dois; o XOU acende só com UM (com os dois verdadeiros, apaga). +" + BONUS + " pts"
        : "🏆 Voo " + k + " concluído: ✈️ " + p.voou + " de " + O.ev.length + " momentos certos. Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "voo " + k) + " concluído");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ VOO " + (k + 1) : k === 7 ? "🛠️ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    rel();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DO <span>VOO DE TESTE</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "✈️") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>VOOS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Mecânico(a) de Voo." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: que defeito do Seu Dirceu foi o mais difícil de achar, e qual ferramenta mostrou ele?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "voo", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
