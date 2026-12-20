// PALCO EXCEL · Encontro 24 · DESAFIO: O SIMULADOR DE VOO (versão pelo link)
// Arquétipo: PILOTAGEM POR CONTROLES. O aluno não monta simulador que o PALCO alimenta (E22), não gira relatório (E23) nem programa letreiro (E20):
// ele CONSTRÓI cada instrumento da cabine (controle de formulário + célula vinculada + fórmula ou gráfico) e PILOTA. A torre dá os comandos ao vivo,
// o aluno mexe SÓ no controle, e o instrumento tem que mostrar o que a torre pediu. A resposta aparece como o voo: o avião segue ou cai.
// Frase do jogo: o aluno pilota um avião de simulador comando a comando para cumprir a missão da torre, e só consegue se ligar cada controle de formulário
// à sua célula, transformar o número do controle em leitura com a fórmula certa (escala, deslocamento, SE, ESCOLHER, ÍNDICE) e fazer os gráficos seguirem.
// Prova de esforço: o PALCO lê a CÉLULA VINCULADA e os instrumentos a cada 0,25 s. (1) Leitura digitada ou que não lê o vínculo não acompanha os comandos;
// (2) a TURBULÊNCIA escreve no vínculo sozinha (o controle pula na tela) e o instrumento tem que acompanhar sem o aluno tocar; (3) número digitado no
// vínculo é pego pela SELEÇÃO: o controle muda o vínculo com o cursor longe dele; para digitar, o cursor tem que passar pela célula.
// Armadilhas: barra só dá inteiro (faltou dividir), barra sem o máximo certo (estol acima do teto), controle sem negativo (faltou deslocar), E x OU no
// check-list, opções sem Caixa de Grupo (um grupo só), Caixa de Combinação que escreve a posição (faltou ÍNDICE), lista de intervalo fixo que não cresce,
// gráfico que olha os dados todos (e não a janela), eixo secundário esquecido.
// Segredo: A CAIXA-PRETA (gráfico de cascata do combustível que segue a rota escolhida).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); a torre que precisa do avião no lugar certo (significado); uma linha
// "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de entrar na cabine (competência); a pista e cada ✗ fazem PERGUNTA,
// mostram o comando da torre, o que o instrumento mostrou e o que devia mostrar (regulação).
// SENAI SP · capacidades técnicas: guia Desenvolvedor, Formatar Controle (mínimo, máximo, incremento, vínculo, intervalo de entrada), escala e
// deslocamento por fórmula, SE com E, ESCOLHER, ÍNDICE, nome que acompanha Tabela, janela de dados com ÍNDICE/DESLOC, gráfico de combinação com
// eixo secundário, cascata. Socioemocionais: atenção a detalhes, agilidade com controle sob pressão, responsabilidade (a leitura errada derruba
// o avião), autonomia. Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt, C = PALCO.cabine24;

// ---------------------------------------------------------------- sorteio com semente (como no e22_balcao.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
var eF = C.eF, norm = C.norm, temFn = C.temFn, semAc = C.semAc;
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }
function milhar(x) { return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

// ---------------------------------------------------------------- a cabine: abas, vínculos e instrumentos de cada fase
var ABAS = [null, "CABINE 1 POTÊNCIA", "CABINE 2 ALTÍMETRO", "CABINE 3 COMPENSADOR", "CABINE 4 TREM DE POUSO", "CABINE 5 PILOTO AUTOMÁTICO", "CABINE 6 DESTINO", "CABINE 7 PERFIL DO VOO", "CABINE 8 CAIXA-PRETA"];
var LINKS = [null, ["C8"], ["C8"], ["C8"], ["C8", "C9", "C10"], ["C8", "C9"], ["C8"], ["C8"], ["C8"]];
var ROTL = [null, ["⚡ POTÊNCIA (barra)"], ["🗻 ALTITUDE (barra)"], ["🎚️ COMPENSADOR (rotação)"], ["🛞 TREM DE POUSO", "🪽 FLAPS", "🛑 FREIO AERODINÂMICO"], ["🤖 MODO (grupo 1)", "📻 RÁDIO (grupo 2)"], ["📍 DESTINO (combinação)"], ["🎞️ JANELA: 1º MINUTO (barra)"], ["🗺️ ROTA (combinação)"]];
var INSTR = [null, "E8:E8", "E8:E8", "E8:F8", "E8:F8", "E8:F8", "E8:F8", "E8:G17", "F8:F13"];
var ROTI = [null, ["POTÊNCIA"], ["ALTITUDE (pés)"], ["COMPENSADOR", "NARIZ"], ["POUSO", "ITENS PRONTOS"], ["MODO", "RÁDIO"], ["CIDADE", "KM"], ["MIN", "ALTITUDE", "COMBUSTÍVEL"], ["LITROS"]];
var NFI = [null, ["0%"], ["#,##0"], ["+0;-0;0", "@"], ["@", "0"], ["@", "@"], ["@", "#,##0"], ["0", "#,##0", "#,##0"], ["#,##0"]];
var MODOS = ["MANUAL", "ALTITUDE", "ROTA"], RADIOS = ["VHF 1", "VHF 2"], NOMEI = ["TREM DE POUSO", "FLAPS", "FREIO AERODINÂMICO"];
var POOL = [["Recife", 2235], ["Salvador", 1454], ["Brasília", 1015], ["Manaus", 3971], ["Porto Alegre", 1109], ["Belém", 3250], ["Florianópolis", 705], ["Goiânia", 926],
  ["Fortaleza", 2862], ["Natal", 2780], ["Cuiabá", 1614], ["Vitória", 882], ["Maceió", 2101], ["Campo Grande", 1014], ["São Luís", 2970], ["Foz do Iguaçu", 1078]];
var NROD = 10, TEMPO = 30000, TETO = 82;

// o mundo do aluno: cidades da fase 6, os dois voos da fase 7, as rotas do segredo
function voo7(g) {
  var alt = [], comb = [], a = 0, f = 9000 + g.ent(0, 6) * 250, cruz = 30000 + g.ent(0, 5) * 1000, subida = g.ent(16, 22), descida = g.ent(44, 50);
  for (var m = 1; m <= 60; m++) {
    if (m <= subida) a = Math.round(cruz * m / subida / 100) * 100; else if (m < descida) a = cruz + (m % 7 === 0 ? 500 : 0); else a = Math.max(0, Math.round(cruz * (60 - m) / (60 - descida) / 100) * 100);
    f -= m <= subida ? 70 : m < descida ? 38 : 22; alt.push(a); comb.push(f);
  }
  return { alt: alt, comb: comb };
}
function mundo(U) {
  var g = Sorte("VOO24|" + U + "|mundo"), cid = g.emb(POOL.slice()).slice(0, 10);
  var rotas = g.emb(["Suzano › Recife", "Suzano › Manaus", "Suzano › Curitiba", "Suzano › Salvador", "Suzano › Brasília", "Suzano › Belém", "Suzano › Natal", "Suzano › Cuiabá"]).slice(0, 6)
    .map(function (n) { return [n, g.ent(4, 9) * 50, g.ent(10, 16) * 50, g.ent(30, 90) * 50, g.ent(8, 14) * 50]; });
  return { cid: cid, v1: voo7(Sorte("VOO24|" + U + "|v1")), v2: voo7(Sorte("VOO24|" + U + "|v2")), rotas: rotas };
}
// estado inicial dos vínculos (o PALCO escreve; o controle, quando ligado, mostra esse estado)
var INI = [null, { C8: 0 }, { C8: 0 }, { C8: 10 }, { C8: false, C9: false, C10: false }, { C8: 1, C9: 1 }, { C8: 1 }, { C8: 1 }, { C8: 1 }];

// ---------------------------------------------------------------- os comandos da torre (sorteados por aluno e por tentativa)
// cmd = { tipo: "mov" | "turb" | "fim" | "novas" | "dados" | "comb", alvo: { C8: v, … }, txt }
function gera(k, D, tent, U) {
  var g = Sorte("VOO24|" + U + "|" + k + "|" + tent), L = [], ult = [null, 0, 0, 0, null, null, 1, 1, 1][k], turb = [3, 7]; // ult começa no estado inicial: o 1º comando nunca já está cumprido
  function difere(v) { return v !== ult; }
  if (k === 8) turb = [2, 5];
  var n = k === 8 ? 8 : NROD;
  for (var i = 0; i < n; i++) {
    var c;
    if (k === 1) { var p; do p = g.ent(2, 20) * 5; while (!difere(p)); ult = p;
      c = turb.indexOf(i) >= 0 ? { tipo: "turb", alvo: { C8: p }, txt: "Turbulência! O acelerador escorregou sozinho." } : { tipo: "mov", alvo: { C8: p }, txt: "Potência " + p + "%." }; }
    else if (k === 2) { if (i === 5) { c = { tipo: "fim", alvo: { C8: TETO }, txt: "Teto de serviço! Leve a barra até o FIM (o teto é 41.000 pés)." }; ult = TETO; }
      else { var a; do a = g.ent(4, 80); while (!difere(a)); ult = a;
        c = turb.indexOf(i) >= 0 ? { tipo: "turb", alvo: { C8: a }, txt: "Corrente descendente! O altímetro mudou sozinho." } : { tipo: "mov", alvo: { C8: a }, txt: "Nível " + (a * 5) + ": " + milhar(a * 500) + " pés." }; } }
    else if (k === 3) { var t; do t = g.ent(-10, 10); while (!difere(t)); ult = t;
      c = turb.indexOf(i) >= 0 ? { tipo: "turb", alvo: { C8: t + 10 }, txt: "Rajada de vento! O compensador girou sozinho." } : { tipo: "mov", alvo: { C8: t + 10 }, txt: "Compensador " + (t > 0 ? "+" + t : t === 0 ? "0 (nivelado)" : String(t)).replace("-", "−") + "." }; }
    else if (k === 4) { var s = ult ? ult.slice() : [false, false, false];
      if (turb.indexOf(i) >= 0) { s = [g.r() < 0.5, g.r() < 0.5, g.r() < 0.5]; c = { tipo: "turb", alvo: { C8: s[0], C9: s[1], C10: s[2] }, txt: "Pane elétrica! O painel trocou os interruptores sozinho." }; }
      else { var j = i === 9 || i === 4 ? s.indexOf(false) : g.ent(0, 2); if (j < 0) j = g.ent(0, 2); s[j] = !s[j];
        c = { tipo: "mov", alvo: { C8: s[0], C9: s[1], C10: s[2] }, txt: (s[j] ? ["Baixe o trem de pouso.", "Flaps em posição.", "Arme o freio aerodinâmico."] : ["Recolha o trem de pouso.", "Recolha os flaps.", "Desarme o freio aerodinâmico."])[j] }; }
      ult = s; }
    else if (k === 5) { var e = ult ? ult.slice() : [1, 1];
      if (turb.indexOf(i) >= 0) { e = [g.ent(1, 3), g.ent(1, 2)]; c = { tipo: "turb", alvo: { C8: e[0], C9: e[1] }, txt: "O copiloto mexeu no painel sem avisar!" }; }
      else { var gr = i % 2; if (gr === 0) { var m; do m = g.ent(1, 3); while (m === e[0]); e[0] = m; c = { tipo: "mov", alvo: { C8: e[0], C9: e[1] }, txt: "Piloto automático: modo " + MODOS[m - 1] + "." }; }
        else { e[1] = 3 - e[1]; c = { tipo: "mov", alvo: { C8: e[0], C9: e[1] }, txt: "Troque o rádio para " + RADIOS[e[1] - 1] + "." }; } }
      ult = e; }
    else if (k === 6) { var nC = i >= 4 ? 10 : 8, x; do x = i === 4 ? g.ent(9, 10) : g.ent(1, nC); while (!difere(x)); ult = x;
      c = i === 4 ? { tipo: "novas", alvo: { C8: x }, txt: "Dois aeroportos novos entraram na Tabela! Destino: " + D.cid[x - 1][0] + "." }
        : turb.indexOf(i) >= 0 ? { tipo: "turb", alvo: { C8: x }, txt: "A empresa trocou o destino pelo sistema." } : { tipo: "mov", alvo: { C8: x }, txt: "Destino: " + D.cid[x - 1][0] + "." }; }
    else if (k === 7) { if (i === 5) { c = { tipo: "dados", alvo: { C8: ult }, txt: "A torre carregou o VOO 2 na Tabela Voo: os mesmos minutos, outro voo." }; }
      else { var w; do w = g.ent(1, 51); while (!difere(w)); ult = w;
        c = turb.indexOf(i) >= 0 ? { tipo: "turb", alvo: { C8: w }, txt: "O instrutor puxou a janela para outro trecho." } : { tipo: "mov", alvo: { C8: w }, txt: "Mostre do minuto " + w + " ao " + (w + 9) + "." }; } }
    else { var rr; do rr = g.ent(1, 6); while (!difere(rr)); ult = rr;
      var c9 = g.ent(16, 26) * 500; if (c9 === 9000) c9 = 12500; // o tanque nunca volta a 9.000: tanque digitado não passa
      c = turb.indexOf(i) >= 0 ? { tipo: "comb", alvo: { C8: rr }, c9: c9, txt: "Reabastecimento: o tanque saiu com outro valor (C9) e a rota mudou." } : { tipo: "mov", alvo: { C8: rr }, txt: "Rota " + D.rotas[rr - 1][0] + "." }; }
    L.push(c);
  }
  return L;
}

// ---------------------------------------------------------------- o que cada instrumento TEM que mostrar (dado o vínculo)
function nariz(t) { return t > 0 ? "NARIZ PARA CIMA" : t < 0 ? "NARIZ PARA BAIXO" : "NIVELADO"; }
function esperado(k, lv, D, X) { // X = { voo: 1 | 2, c9 }
  var c8 = lv.C8;
  if (k === 1) return [[c8 / 100]];
  if (k === 2) return [[c8 * 500]];
  if (k === 3) return [[c8 - 10, nariz(c8 - 10)]];
  if (k === 4) { var t = [lv.C8, lv.C9, lv.C10]; return [[t.every(function (x) { return x === true; }) ? "POUSO LIBERADO" : "NÃO POUSE", t.filter(function (x) { return x === true; }).length]]; }
  if (k === 5) return [[MODOS[c8 - 1], RADIOS[lv.C9 - 1]]];
  if (k === 6) return [[D.cid[c8 - 1][0], D.cid[c8 - 1][1]]];
  if (k === 7) { var V = X && X.voo === 2 ? D.v2 : D.v1; return serie(10, function (i) { return [c8 + i, V.alt[c8 + i - 1], V.comb[c8 + i - 1]]; }); }
  var r = D.rotas[c8 - 1], c9 = X && X.c9 ? X.c9 : 9000; return [[c9], [-r[1]], [-r[2]], [-r[3]], [-r[4]], [c9 - r[1] - r[2] - r[3] - r[4]]];
}
function igualV(a, b) { if (typeof b === "number") return typeof a === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); if (typeof b === "boolean") return a === b; return typeof a === "string" && semAc(a) === semAc(b); }
function bateM(V, E) { if (!V || V.length < E.length) return false; for (var i = 0; i < E.length; i++) for (var j = 0; j < E[i].length; j++) if (!igualV(V[i] && V[i][j], E[i][j])) return false; return true; }
function atinge(alvo, lv) { return Object.keys(alvo).every(function (a) { return igualV(lv[a], alvo[a]); }); }

// ---------------------------------------------------------------- o juiz de cada comando (puro: testável fora do Excel)
// r = { lv: {C8: …}, lf: {C8: "fórmula"}, iv: [[…]], sel: "'ABA'!C8:D9" ou null }; t = ms desde o início do comando
function celulas(addr) { // "C8" ou "C8:D10" → teste de pertinência
  var m = /^\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/.exec(addr); if (!m) return function () { return false; };
  function cn(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n; }
  var c1 = cn(m[1]), r1 = +m[2], c2 = m[3] ? cn(m[3]) : c1, r2 = m[4] ? +m[4] : r1;
  return function (a) { var x = /^([A-Z]+)(\d+)$/.exec(a); var c = cn(x[1]), r = +x[2]; return c >= Math.min(c1, c2) && c <= Math.max(c1, c2) && r >= Math.min(r1, r2) && r <= Math.max(r1, r2); };
}
function selContem(sel, aba, a) {
  if (!sel) return false;
  return String(sel).split(",").some(function (p) {
    var i = p.lastIndexOf("!"), ab = i >= 0 ? p.slice(0, i).replace(/^'|'$/g, "").replace(/''/g, "'") : aba, ad = i >= 0 ? p.slice(i + 1) : p;
    if (ab !== aba) return false;
    if (/^\$?[A-Z]+:\$?[A-Z]+$/.test(ad)) { var cc = ad.replace(/\$/g, "").split(":"); return celulas(cc[0] + "1:" + cc[1] + "1048576")(a); }
    if (/^\$?\d+:\$?\d+$/.test(ad)) { var rr = ad.replace(/\$/g, "").split(":"); return celulas("A" + rr[0] + ":XFD" + rr[1])(a); }
    return celulas(ad.replace(/\$/g, ""))(a);
  });
}
function novoJuiz(k, cmd) { return { k: k, cmd: cmd, prev: null, selHit: {}, est: 0, mudou: false, ultV: null, tEst: 0 }; }
function observa(J, r, t) {
  var L = LINKS[J.k], aba = ABAS[J.k];
  if (J.k === 8) L = ["C8"];
  for (var i = 0; i < L.length; i++) if (eF(r.lf[L[i]])) return { fim: "formula", a: L[i] };
  L.forEach(function (a) { if (selContem(r.sel, aba, a)) J.selHit[a] = true; });
  if (J.prev) for (var j = 0; j < L.length; j++) { var a = L[j]; if (!igualV(r.lv[a], J.prev[a]) && !(r.lv[a] == null && J.prev[a] == null)) { if (J.selHit[a]) return { fim: "digitou", a: a }; J.mudou = true; } }
  J.prev = {}; L.forEach(function (a) { J.prev[a] = r.lv[a]; });
  if (J.cmd.tipo === "fim") {
    var v = r.lv.C8;
    if (J.mudou && typeof v === "number" && v >= TETO) { if (v === J.ultV) { if (t - J.tEst >= 1500) return { fim: "julgar" }; } else { J.ultV = v; J.tEst = t; } }
    else { J.ultV = null; }
  } else if (atinge(J.cmd.alvo, r.lv)) { J.est++; if (J.est >= 2) return { fim: "julgar" }; }
  else J.est = 0;
  if (t > TEMPO) return { fim: "tempo" };
  return null;
}
// julga a leitura dos instrumentos depois do comando: certo / erro (#) / errado / estol
function julga(k, r, D, X) {
  var E = esperado(k, r.lv, D, X);
  if (k === 2 && r.lv.C8 > TETO) return { s: "estol", E: E };
  var V = r.iv;
  if (V && V.some(function (l) { return l.some(eErro); })) return { s: "erro", E: E };
  return { s: bateM(V, E) ? "certo" : "errado", E: E };
}

// ---------------------------------------------------------------- ficha (critérios) e conferência antes de decolar
var FICHA = [null,
  [["form", "POTÊNCIA (E8) é fórmula que lê o vínculo C8", 1], ["voo", "Todos os comandos da torre com a leitura certa", 1], ["ctl", "O vínculo mudou só pelo controle (nada digitado)", 1], ["pct", "E8 com formato de porcentagem", 0]],
  [["form", "ALTITUDE (E8) é fórmula que lê o vínculo C8", 1], ["voo", "Todos os comandos da torre com a leitura certa", 1], ["teto", "Barra com máximo 82: o teto não passa de 41.000 pés", 1], ["ctl", "O vínculo mudou só pelo controle", 1], ["mil", "E8 com separador de milhar", 0]],
  [["form", "COMPENSADOR (E8) e NARIZ (F8) são fórmulas; F8 usa SE", 1], ["voo", "Todos os comandos com a leitura certa (inclusive os negativos)", 1], ["ctl", "O vínculo mudou só pelo controle", 1], ["usaE8", "F8 lê o E8 (não repete a conta)", 0]],
  [["form", "POUSO (E8) com SE e E; ITENS (F8) é fórmula", 1], ["voo", "Todos os comandos com a leitura certa", 1], ["ctl", "Cada caixa no seu vínculo, sem digitar", 1], ["contse", "F8 com CONT.SE", 0]],
  [["form", "MODO (E8) e RÁDIO (F8) com ESCOLHER ou ÍNDICE", 1], ["voo", "Os dois grupos independentes: todos os comandos certos", 1], ["ctl", "Os vínculos mudaram só pelos botões", 1], ["esc", "ESCOLHER nas duas leituras", 0]],
  [["form", "CIDADE (E8) e KM (F8) com ÍNDICE", 1], ["voo", "Todos os comandos certos, inclusive as cidades novas", 1], ["ctl", "O vínculo mudou só pela caixa", 1], ["nome", "Um nome definido para a lista (ex.: Cidades = Aeroportos[CIDADE])", 0], ["tab", "ÍNDICE pela coluna da Tabela (Aeroportos[…])", 0]],
  [["form", "A janela E8:G17 é feita de fórmulas (ÍNDICE ou DESLOC)", 1], ["graf", "Gráfico de combinação com eixo secundário que mostra a janela", 1], ["voo", "Todos os comandos e o VOO 2 com a janela e o gráfico certos", 1], ["ctl", "O vínculo mudou só pela barra", 1], ["idx", "ÍNDICE ou DESLOC lendo a Tabela Voo pelo nome", 0]],
  [["form", "F8:F13 são fórmulas: o tanque (C9), as etapas com ÍNDICE e o total", 1], ["graf", "Gráfico de cascata de E7:F13", 1], ["voo", "Todas as rotas com a cascata certa", 1], ["soma", "O total (F13) com SOMA", 0]]];
var USA = [null, [], [], [["E8", []], ["F8", ["IF"]]], [["E8", ["IF", "AND"]], ["F8", []]], [["E8", ["CHOOSE|INDEX"]], ["F8", ["CHOOSE|INDEX"]]], [["E8", ["INDEX"]], ["F8", ["INDEX"]]], [], []];
function usaFn(f, alts) { return alts.every(function (alt) { return alt.split("|").some(function (n) { return temFn(f, n); }); }); }
// confere a montagem antes de decolar (não conta tentativa): devolve null (pode voar) ou o motivo
function preVoo(k, r) {
  var L = k === 8 ? ["C8"] : LINKS[k];
  for (var i = 0; i < L.length; i++) if (eF(r.lf[L[i]])) return "O vínculo " + L[i] + " tem fórmula. Ele é do CONTROLE: apague e ligue o controle a " + L[i] + " (Formatar Controle › Vínculo da célula).";
  var F = r.if;
  if (k <= 6) {
    var n = k <= 2 ? 1 : 2; for (var j = 0; j < n; j++) { var a = ["E8", "F8"][j], f = String(F[0][j] || "");
      if (!eF(f)) return "O instrumento " + a + " (" + ROTI[k][j] + ") não é fórmula. Leitura digitada não acompanha o controle.";
      if (j === 0 && !C.cita(f, "C8") && !(k === 4 && /C(8|9|10)/.test(norm(f))) && !(k === 5 && C.cita(f, "C8"))) return "A leitura E8 não lê o vínculo C8. Quem mexe é o controle, e a fórmula tem que olhar para a célula que ele escreve.";
      var u = (USA[k] || [])[j]; if (u && u[1].length && !usaFn(f, u[1])) return "A leitura " + a + " precisa de " + u[1].map(function (x) { return x.replace("CHOOSE|INDEX", "ESCOLHER (ou ÍNDICE)").replace("CHOOSE", "ESCOLHER").replace("INDEX", "ÍNDICE").replace("IF", "SE").replace("AND", "E"); }).join(" e ") + "."; }
  } else if (k === 7) { for (var x = 0; x < 10; x++) for (var y = 0; y < 3; y++) if (!eF(F[x][y])) return "A janela E8:G17 tem célula sem fórmula (" + "EFG"[y] + (8 + x) + "). Cada célula da janela lê a Tabela Voo pelo número da barra.";
  } else { for (var z = 0; z < 6; z++) if (!eF(F[z][0])) return "A célula F" + (8 + z) + " não é fórmula. A cascata tem que acompanhar a rota e o tanque."; }
  return null;
}
function desejavel(k, id, r, extra) {
  var F = r.if, f8 = String(F[0][0] || ""), g8 = String((F[0][1]) || "");
  if (id === "pct") return /%/.test(String(r.nf[0][0]));
  if (id === "mil") return /#,##0|#.##0/.test(String(r.nf[0][0]));
  if (id === "usaE8") return C.cita(g8, "E8");
  if (id === "contse") return temFn(g8, "COUNTIF");
  if (id === "esc") return temFn(f8, "CHOOSE") && temFn(g8, "CHOOSE");
  if (id === "nome") return !!(extra && extra.nome);
  if (id === "tab") return /AEROPORTOS\[/.test(norm(f8)) && /AEROPORTOS\[/.test(norm(g8));
  if (id === "idx") return F.slice(0, 10).every(function (l) { return l.every(function (f) { return /VOO\[/.test(norm(f)) || !temFn(f, "INDEX") && !temFn(f, "OFFSET"); }); }) && F.slice(0, 10).some(function (l) { return l.some(function (f) { return temFn(f, "INDEX") || temFn(f, "OFFSET"); }); });
  if (id === "soma") return temFn(String(F[5][0] || ""), "SUM");
  return false;
}

// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "A POTÊNCIA", ic: "⚡", cor: "#1B4F72", quem: "Torre Suzano", regra: "Barra de Rolagem (Mín 0, Máx 100) ligada a C8. Em E8, a potência em %: o número da barra dividido por 100.",
    faz: "Barra de Rolagem com Vínculo C8. E8: =C8/100 (formato %).",
    brief: "Aqui é a Torre Suzano, boa tarde! Você vai pilotar o simulador da escola. Antes de decolar, a primeira peça da cabine: o acelerador. A barra escreve um número inteiro; o mostrador da potência tem que dizer a porcentagem. Eu dou o comando, você mexe só na barra.",
    ex: ["Uma barra de 0 a 100 com vínculo B1; o volume em %, em B2.", "B2: =B1/100 (formato %)", "A barra não tem decimal nem %: ela escreve 45. A fórmula transforma 45 em 45%. Mexa sempre no controle, nunca na célula vinculada."],
    trab: "No trabalho: painel de vendas com o percentual de meta escolhido numa barra, simulador de desconto, ajuste de cenário." },
  { nome: "O ALTÍMETRO", ic: "🗻", cor: "#117A65", quem: "Torre Suzano", regra: "Barra de Rolagem ligada a C8 em que cada passo vale 500 pés. O teto do avião é 41.000 pés: a barra não pode passar dele. E8 = a altitude.",
    faz: "Barra com Mínimo 0 e Máximo 82, Vínculo C8. E8: =C8*500.",
    brief: "Agora a altitude. Na aviação a gente fala em NÍVEL: nível 350 são 35.000 pés. Seu altímetro anda de 500 em 500 pés, e o avião tem teto de 41.000 pés. Quando eu pedir o teto, você leva a barra até o fim, e o fim tem que ser o teto.",
    ex: ["Uma barra em que cada passo vale 250 kg e a carga máxima é 12.000 kg.", "Formatar Controle: Máximo 48 (12.000 ÷ 250) · B2: =B1*250", "O máximo da barra é o limite do mundo dividido pelo passo. Barra com o máximo errado deixa o piloto passar do teto."],
    trab: "No trabalho: limite de produção de uma máquina, capacidade de um caminhão, faixa permitida de um parâmetro." },
  { nome: "O COMPENSADOR", ic: "🎚️", cor: "#6C3483", quem: "Instrutora Raquel", regra: "Botão de Rotação ligado a C8. O compensador vai de −10 a +10 e o controle não tem negativo. E8 = a posição; F8 = NARIZ PARA CIMA, NARIZ PARA BAIXO ou NIVELADO.",
    faz: "Rotação Mín 0, Máx 20, Vínculo C8. E8: =C8-10. F8: =SE(E8>0;\"NARIZ PARA CIMA\";SE(E8<0;\"NARIZ PARA BAIXO\";\"NIVELADO\")).",
    brief: "Sou a Raquel, instrutora do simulador. O compensador acerta o nariz do avião: positivo levanta, negativo abaixa. O botão de rotação só conta de 0 para cima, então o truque está na fórmula. E o piloto lê o NARIZ, não o número.",
    ex: ["Temperatura de −20 a +20 com um botão de rotação em B1.", "Rotação 0 a 40 · B2: =B1-20 · B3: =SE(B2>0;\"QUENTE\";SE(B2<0;\"FRIO\";\"ZERO\"))", "Desloque pelo mínimo: com o controle em 0 a leitura dá −20. O SE lê a leitura (B2), não o controle."],
    trab: "No trabalho: ajuste fino de máquina (−/+), variação sobre a meta, fuso horário, calibração." },
  { nome: "O TREM DE POUSO", ic: "🛞", cor: "#B9770E", quem: "Instrutora Raquel", regra: "Três Caixas de Seleção: TREM (C8), FLAPS (C9) e FREIO (C10). E8 = POUSO LIBERADO só com as três marcadas, senão NÃO POUSE; F8 = quantas estão marcadas.",
    faz: "Caixas com Vínculo C8, C9 e C10. E8: =SE(E(C8;C9;C10);\"POUSO LIBERADO\";\"NÃO POUSE\"). F8: =CONT.SE(C8:C10;VERDADEIRO).",
    brief: "Hora de aprender a pousar. Três itens têm que estar prontos ao mesmo tempo: trem de pouso, flaps e freio. A luz de pouso só acende com os três. Já vi aluno usar OU: a luz acendeu com o trem recolhido.",
    ex: ["Duas caixas de seleção (B1 e B2) e o aviso de pronto em B3.", "B3: =SE(E(B1;B2);\"PRONTO\";\"FALTA\") · B4: =CONT.SE(B1:B2;VERDADEIRO)", "Cada caixa precisa do SEU vínculo. A caixa escreve VERDADEIRO ou FALSO, que o SE usa direto."],
    trab: "No trabalho: check-list de segurança, liberação de pedido com vários aprovadores, item obrigatório de um formulário." },
  { nome: "O PILOTO AUTOMÁTICO", ic: "🤖", cor: "#922B21", quem: "Instrutora Raquel", regra: "Dois grupos de Botões de Opção: MODO (MANUAL, ALTITUDE, ROTA) com vínculo C8 e RÁDIO (VHF 1, VHF 2) com vínculo C9. E8 = o modo; F8 = o rádio.",
    faz: "Uma Caixa de Grupo para cada grupo, os botões DENTRO dela. E8: =ESCOLHER(C8;\"MANUAL\";\"ALTITUDE\";\"ROTA\"). F8: =ESCOLHER(C9;\"VHF 1\";\"VHF 2\").",
    brief: "O piloto automático tem três modos, e o rádio tem dois canais. São escolhas separadas: trocar o rádio não pode desligar o piloto automático. Se os botões não estiverem em grupos separados, um aperto mexe nos dois.",
    ex: ["Grupo TAMANHO (P, M, G) em B1 e grupo COR (azul, verde) em B2.", "Duas Caixas de Grupo · B3: =ESCOLHER(B1;\"P\";\"M\";\"G\") · B4: =ESCOLHER(B2;\"AZUL\";\"VERDE\")", "Botões de opção sem Caixa de Grupo formam UM grupo só na aba inteira. Desenhe a caixa primeiro e os botões dentro dela."],
    trab: "No trabalho: escolher turno e setor num formulário, tipo de frete e forma de pagamento, cenário otimista/realista/pessimista." },
  { nome: "O DESTINO", ic: "📍", cor: "#1F618D", quem: "Torre Suzano", regra: "Caixa de Combinação com a lista de cidades da Tabela Aeroportos, vínculo C8. E8 = a cidade; F8 = os KM. No meio do voo entram aeroportos novos na Tabela: eles têm que aparecer na caixa.",
    faz: "Fórmulas › Definir Nome: Cidades = Aeroportos[CIDADE] (o nome DESTINOS já é do comando 6). Caixa: Entrada Cidades, Vínculo C8. E8: =ÍNDICE(Aeroportos[CIDADE];C8). F8: =ÍNDICE(Aeroportos[KM];C8).",
    brief: "Rumo! A empresa abre rotas novas toda semana. A caixa de destinos tem que mostrar os aeroportos novos assim que entrarem na Tabela, sem ninguém mexer no controle. Lembre: a caixa escreve a posição, e não o nome.",
    ex: ["Uma lista de produtos na Tabela Itens e uma caixa de combinação com vínculo B1.", "Definir Nome: Lista = Itens[PRODUTO] · Entrada: Lista · B2: =ÍNDICE(Itens[PRODUTO];B1)", "Intervalo de entrada fixo (H8:H15) não cresce. O nome que aponta para a coluna da Tabela cresce junto com ela, e a caixa também."],
    trab: "No trabalho: escolher cliente, produto ou funcionário de um cadastro que cresce todo dia." },
  { nome: "O PERFIL DO VOO", ic: "🎞️", cor: "#4F6228", quem: "Instrutora Raquel", regra: "Barra (Mín 1, Máx 51) ligada a C8 escolhe o 1º minuto de uma janela de 10. A janela E8:G17 (MIN, ALTITUDE, COMBUSTÍVEL) lê a Tabela Voo. Um gráfico de combinação mostra a janela: altitude em colunas e combustível em linha no eixo secundário.",
    faz: "E8: =ÍNDICE(Voo[MIN];$C$8+LINS($E$8:E8)-1) (e F8 e G8 com ALTITUDE e COMBUSTÍVEL), copiadas até a linha 17. Gráfico de Combinação de F7:G17 com COMBUSTÍVEL no eixo secundário.",
    brief: "O briefing pós-voo! A instrutora quer ver qualquer trecho do voo com uma barra: altitude e combustível juntos, cada um na sua escala. E no meio da aula eu carrego o voo de outra turma na mesma Tabela: o gráfico tem que mudar sozinho.",
    ex: ["Vendas diárias na Tabela Dias (DIA, VENDA) e uma barra em B1 que escolhe o 1º dia de uma janela de 7.", "D2: =ÍNDICE(Dias[VENDA];$B$1+LINS($D$2:D2)-1) copiada 7 linhas · gráfico de D1:D8", "O gráfico olha SÓ a janela. Quem anda é a fórmula, puxada pelo número da barra."],
    trab: "No trabalho: painel de produção com zoom no turno, acompanhamento de estoque por semana, linha do tempo de um projeto." },
  { nome: "A CAIXA-PRETA", ic: "🗺️", cor: "#7D6608", quem: "Torre Suzano", regra: "Segredo: a Caixa de Combinação (vínculo C8) escolhe a rota da Tabela Rotas. F8 = o tanque (C9); F9:F12 = o gasto de cada etapa (negativo, com ÍNDICE); F13 = o que sobra. Um gráfico de CASCATA de E7:F13 mostra o combustível.",
    faz: "F8: =C9 · F9: =-ÍNDICE(Rotas[TÁXI];C8) (e DECOLAGEM, CRUZEIRO, DESCIDA) · F13: =SOMA(F8:F12). Inserir › Cascata de E7:F13 › F13 Definir como total.",
    brief: "Segredo da torre: a caixa-preta de cada rota. A cascata mostra o tanque saindo cheio e cada etapa tirando um pedaço, até o que sobra no pouso. Troque a rota na caixa e a cascata inteira tem que mudar. Às vezes o tanque sai com outro valor.",
    ex: ["Um caixa que começa com B1 e tem 3 saídas que dependem do mês escolhido numa caixa (vínculo B2).", "D2: =B1 · D3:D5: =-ÍNDICE(Saidas[…];B2) · D6: =SOMA(D2:D5) · Inserir › Cascata", "Saída entra negativa (a barra desce). A última barra é o total: Definir como total."],
    trab: "No trabalho: do faturamento ao lucro, ponte de orçamento, explicar a variação de um resultado." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Torre: \"Quando a barra está em 45, quanto mostra o seu E8? E 45 o quê: 45% ou 4.500%? Qual conta transforma um no outro?\"",
  "Torre: \"Com a barra no fim, quanto vale C8? E quantos passos de 500 pés cabem em 41.000? É esse o Máximo do seu controle?\"",
  "Raquel: \"O botão de rotação consegue escrever −3? Então qual número ele escreve quando o compensador está em −3? E o NARIZ olha para qual célula?\"",
  "Raquel: \"Se só o trem estiver baixado, a sua luz acende? Qual função exige TODOS os itens, E ou OU? E cada caixa escreve na SUA célula?\"",
  "Raquel: \"Quando você troca o rádio, o número do MODO muda? Se muda, os botões estão no mesmo grupo. O que separa um grupo do outro?\"",
  "Torre: \"A cidade nova está na Tabela. Ela aparece na lista da caixa? De onde a caixa tira a lista: de um intervalo fixo ou de um nome que cresce?\"",
  "Raquel: \"Seu gráfico olha a Tabela Voo inteira ou só a janela? E o combustível: está no eixo da direita, na escala dele?\"",
  "Torre: \"O gasto de cada etapa entra positivo ou negativo na cascata? E a última barra foi definida como total?\""];

// o gráfico da fase 7 (combinação com eixo secundário que mostra a janela) e o do segredo (cascata que mostra F8:F13)
function grafBom(k, L, E) {
  if (k === 7) {
    var alt = E.map(function (l) { return l[1]; }), comb = E.map(function (l) { return l[2]; });
    return L.some(function (g) { if (!C.eCombinacao(g)) return false; var vs = g.series.map(function (s) { return s.v; });
      if (vs.some(function (v) { return v == null; })) return true;
      return vs.some(function (v) { return C.igualLista(v, alt, 1e-6); }) && vs.some(function (v) { return C.igualLista(v, comb, 1e-6); }); });
  }
  var cas = E.map(function (l) { return l[0]; });
  return L.some(function (g) { if (!(C.eDoTipo(g, "cascata") || C.tipoIlegivel(g))) return false; if (g.semSeries || !g.series.length) return true;
    return g.series.some(function (s) { return s.v == null || C.igualLista(s.v, cas, 1e-6); }); });
}

// ============================================================ painel: a cabine, o instrumento e a ficha
if (PALCO.teste) PALCO.teste.voo = { FASES: FASES, ABAS: ABAS, LINKS: LINKS, INSTR: INSTR, INI: INI, mundo: mundo, gera: gera, esperado: esperado, julga: julga, observa: observa, novoJuiz: novoJuiz,
  selContem: selContem, preVoo: preVoo, desejavel: desejavel, FICHA: FICHA, VALOR: VALOR, TOTAL: TOTAL, Sorte: Sorte, PISTAS: PISTAS, TETO: TETO, TEMPO: TEMPO, nariz: nariz, grafBom: grafBom, MODOS: MODOS, RADIOS: RADIOS };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return;
  try { var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain(); o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05); } catch (e) {}
}
function bip() { tom(1046, 0.09, 0.04, "square"); tom(1318, 0.12, 0.04, "square", 0.11); }
function ok() { tom(660, 0.12, 0.05, "triangle"); tom(880, 0.18, 0.05, "triangle", 0.1); }
function alarme() { [0, 0.25, 0.5].forEach(function (d) { tom(740, 0.18, 0.05, "sawtooth", d, 520); }); }
function motor() { tom(90, 1.2, 0.05, "sawtooth", 0, 160); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".sv-cab{position:relative;background:radial-gradient(ellipse at top,#16283F,#0A1420 70%);border:3px solid #4A6A8A;border-radius:14px;padding:8px;margin:6px 0;overflow:hidden}" +
  ".sv-ests{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-bottom:6px}.sv-est{background:#13202E;border:1px solid #2E4660;border-radius:6px;text-align:center;font-size:16px;padding:2px 0;opacity:.75}" +
  ".sv-est small{display:block;font-size:9px;color:#9FB3C8}.sv-est.ok{background:#1E5631;border-color:#33C481;opacity:1}.sv-est.pul{opacity:.4}.sv-est.atual{outline:2px solid #FFD447;opacity:1}" +
  ".sv-fila{display:grid;gap:3px;margin:6px 0}.sv-pt{text-align:center;font-size:15px;background:#13202E;border-radius:5px;padding:2px 0;border:1px solid #2E4660}.sv-pt.vez{outline:2px solid #FFD447}.sv-pt.ok{background:#1E5631}.sv-pt.mal{background:#7B241C}" +
  ".sv-inst{display:flex;gap:10px;align-items:center;justify-content:center;min-height:118px;background:#05090E;border-radius:10px;border:1px solid #2E4660;padding:8px;color:#BFE9FF;font:700 15px Consolas,monospace;text-align:center}" +
  ".sv-gauge{width:46px;height:104px;border:2px solid #4A6A8A;border-radius:8px;position:relative;overflow:hidden;background:#0C1622}.sv-gauge i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(0deg,#F39C12,#F7DC6F);transition:height .35s}" +
  ".sv-dial{width:104px;height:104px;border-radius:50%;border:3px solid #4A6A8A;position:relative;background:#0C1622}.sv-dial b{position:absolute;left:50%;top:50%;width:4px;height:44px;margin-left:-2px;margin-top:-44px;background:#F7DC6F;transform-origin:50% 100%;transition:transform .45s;border-radius:2px}" +
  ".sv-hor{width:110px;height:104px;border-radius:50%;overflow:hidden;border:3px solid #4A6A8A;position:relative}.sv-hor div{position:absolute;left:-30%;right:-30%;top:-50%;height:100%;background:#3A86C8;transition:transform .45s}.sv-hor div:after{content:'';position:absolute;left:0;right:0;top:100%;height:100%;background:#8B5A2B}" +
  ".sv-hor span{position:absolute;left:28%;right:28%;top:50%;height:3px;background:#FFD447}" +
  ".sv-luz{width:30px;height:30px;border-radius:50%;background:#3A1A1A;border:2px solid #5A3030;display:inline-block;margin:0 4px}.sv-luz.on{background:#33C481;border-color:#B8F5D2;box-shadow:0 0 14px #33C481}" +
  ".sv-big{font-size:20px;color:#FFD447;letter-spacing:1px}.sv-small{font-size:11px;color:#9FB3C8;font-weight:400}" +
  ".sv-bars{display:flex;align-items:flex-end;gap:3px;height:96px}.sv-bars i{display:block;width:13px;background:#5DADE2;border-radius:2px 2px 0 0;transition:height .35s}.sv-bars i.n{background:#E74C3C}.sv-bars i.t{background:#F7DC6F}" +
  ".sv-torre{background:#0E2A1F;border-left:5px solid #33C481;color:#D5F5E3;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:14px;min-height:22px}.sv-torre.mal{background:#3B1212;border-color:#E74C3C;color:#FADBD8}.sv-torre.pr{background:#2C2A10;border-color:#FFD447;color:#FFF5CC}" +
  ".sv-ctl{display:flex;gap:6px;flex-wrap:wrap}.sv-ctl .roda{flex:1;min-width:150px;font-size:16px}" +
  ".sv-ficha{background:#0B0E11;border:1px solid #2A313A;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:12px}.sv-ficha .tt{display:block;color:#D9A441;margin-bottom:4px;letter-spacing:1px}" +
  ".sv-ficha div{display:flex;gap:6px;align-items:center;margin:2px 0}.sv-ficha span{flex:1}.sv-ficha em{font-style:normal;font-size:9px;color:#E74C3C;border:1px solid #E74C3C;border-radius:8px;padding:0 5px}.sv-ficha em.d{color:#9FB3C8;border-color:#9FB3C8}" +
  ".sv-ex{white-space:pre-wrap;background:#0B0E11;border:1px dashed #4A6A8A;border-radius:8px;padding:8px;font:13px Consolas,monospace;color:#BFE9FF;margin:6px 0}" +
  ".sv-pauta{background:#0B0E11;border-radius:8px;padding:6px 10px;margin:6px 0;font-size:13px}.sv-pauta b{display:block;color:#D9A441;font-size:11px;letter-spacing:1px}.sv-pauta small{display:block;color:#F7DC6F;margin-top:4px}" +
  ".sv-log{white-space:pre-wrap;font:11px Consolas,monospace;color:#9FB3C8;background:#05090E;border-radius:8px;padding:6px;max-height:120px;overflow:auto}" +
  ".sv-aviao{position:absolute;right:10px;top:42px;font-size:26px;transition:transform .6s}.sv-aviao.cai{transform:translateY(60px) rotate(70deg);opacity:.4}";
function injetaCSS() { if (!document.getElementById("voo24css")) { var s = document.createElement("style"); s.id = "voo24css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "✈️", erro: "💥", errado: "⚠️", digitou: "✋", tempo: "⏰", formula: "✋", estol: "🪂", graf: "📉" };

return function simulador(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_voo24_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, D: null };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (!st.D) st.D = mundo(U);
  var D = st.D;
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null, tent: 0 }); }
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

  // ============================================================ EXCEL: montar a cabine de cada fase
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { try { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; } catch (e) {} }); }
  function cabec(ws, a, cor) { var g = ws.getRange(a); g.format.fill.color = cor || "#0B2545"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:Z1").format.fill.color = "#0A1420"; g("B1").values = [["✈️ O SIMULADOR DE VOO · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]];
    g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#5DADE2"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · monte o instrumento, aperte 🛫 DECOLAR no PALCO e mexa SÓ nos controles"]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  async function poeTabela(ctx, ws, nome, a, cab, rows, estilo) {
    var t = ws.tables.getItemOrNullObject(nome); await ctx.sync();
    if (!t.isNullObject) { t.delete(); await ctx.sync(); }
    ws.getRange(a).values = [cab].concat(rows);
    var nt = ws.tables.add(ws.getRange(a), true); nt.name = nome; nt.style = estilo || "TableStyleMedium2"; await ctx.sync(); return nt;
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]); function g(a) { return ws.getRange(a); }
      topoAba(ws, k);
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 190; g("C:C").format.columnWidth = 70; g("D:D").format.columnWidth = 14; g("E:G").format.columnWidth = 110;
      g("H:J").format.columnWidth = 60; g("K:K").format.columnWidth = 14;
      g("B7:C7").values = [["CONTROLE (desenhe em H8 em diante)", "VÍNCULO"]]; cabec(ws, "B7:C7", "#0A1420");
      var L = k === 8 ? ["C8"] : LINKS[k];
      L.forEach(function (a, i) { var lin = 8 + i; g("B" + lin).values = [[ROTL[k][i]]]; g("B" + lin).format.font.bold = true; moldura(ws, a); });
      var ini = INI[k]; Object.keys(ini).forEach(function (a) { g(a).values = [[ini[a]]]; });
      // instrumentos
      if (k <= 6) { var nI = k <= 2 ? 1 : 2; g("E7:" + (nI === 1 ? "E7" : "F7")).values = [ROTI[k].slice(0, nI)]; cabec(ws, "E7:" + (nI === 1 ? "E7" : "F7"), "#1F618D"); moldura(ws, nI === 1 ? "E8" : "E8:F8");
        g("E8:" + (nI === 1 ? "E8" : "F8")).numberFormat = [NFI[k].slice(0, nI)]; g("E6").values = [["📟 INSTRUMENTO · sua fórmula em E8" + (nI === 2 ? " e F8" : "")]]; g("E6").format.font.bold = true; g("E6").format.font.color = "#1F618D"; }
      if (k === 6) { await poeTabela(ctx, ws, "Aeroportos", "M7:N15", ["CIDADE", "KM"], D.cid.slice(0, 8), "TableStyleMedium2"); g("M6").values = [["📋 Tabela Aeroportos (o PALCO acrescenta cidades)"]]; g("M6").format.font.bold = true; g("M6").format.font.color = "#1F618D"; g("M:M").format.columnWidth = 110; g("N:N").format.columnWidth = 60; g("N8:N30").numberFormat = serie(23, function () { return ["#,##0"]; }); }
      if (k === 7) { g("E7:G7").values = [ROTI[7]]; cabec(ws, "E7:G7", "#4F6228"); moldura(ws, "E8:G17"); g("E8:G17").numberFormat = serie(10, function () { return NFI[7]; });
        g("E6").values = [["🎞️ A JANELA (E8:G17) e, ao lado, o seu gráfico de combinação"]]; g("E6").format.font.bold = true; g("E6").format.font.color = "#4F6228";
        await poeTabela(ctx, ws, "Voo", "M7:O67", ["MIN", "ALTITUDE", "COMBUSTÍVEL"], serie(60, function (i) { return [i + 1, D.v1.alt[i], D.v1.comb[i]]; }), "TableStyleLight11");
        g("M6").values = [["📋 Tabela Voo (60 minutos)"]]; g("M6").format.font.bold = true; g("M:O").format.columnWidth = 78; g("N8:O67").numberFormat = serie(60, function () { return ["#,##0", "#,##0"]; }); g("H:J").format.columnWidth = 70; }
      if (k === 8) { g("B9").values = [["⛽ TANQUE NA DECOLAGEM (L)"]]; g("B9").format.font.bold = true; g("C9").values = [[9000]]; g("C9").format.fill.color = "#EAF2F8"; g("C9").numberFormat = [["#,##0"]];
        g("E7:F7").values = [["ETAPA", "LITROS"]]; cabec(ws, "E7:F7", "#7D6608"); g("E8:E13").values = [["TANQUE"], ["TÁXI"], ["DECOLAGEM"], ["CRUZEIRO"], ["DESCIDA"], ["NO POUSO"]]; moldura(ws, "F8:F13");
        g("F8:F13").numberFormat = serie(6, function () { return ["#,##0"]; }); g("E6").values = [["🗺️ A CASCATA (F8:F13) e o gráfico de cascata de E7:F13"]]; g("E6").format.font.bold = true; g("E6").format.font.color = "#7D6608";
        await poeTabela(ctx, ws, "Rotas", "M7:Q13", ["ROTA", "TÁXI", "DECOLAGEM", "CRUZEIRO", "DESCIDA"], D.rotas, "TableStyleMedium12"); g("M6").values = [["📋 Tabela Rotas (gasto em litros)"]]; g("M6").format.font.bold = true; g("M:M").format.columnWidth = 130; g("N:Q").format.columnWidth = 74; }
      g("E8").select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || "E8").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler a cabine, escrever turbulência, mudar a Tabela
  async function le(k) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), L = ws.getRange("C8:C10"), I = ws.getRange(INSTR[k]), sel = null;
      L.load("values,formulas"); I.load("values,formulas,numberFormat");
      try { sel = ctx.workbook.getSelectedRange(); sel.load("address"); } catch (e) { sel = null; }
      try { await ctx.sync(); } catch (e) { sel = null; L.load("values,formulas"); I.load("values,formulas,numberFormat"); await ctx.sync(); }
      var lv = { C8: L.values[0][0], C9: L.values[1][0], C10: L.values[2][0] }, lf = { C8: String(L.formulas[0][0]), C9: String(L.formulas[1][0]), C10: String(L.formulas[2][0]) };
      Object.keys(lv).forEach(function (a) { if (lv[a] === "") lv[a] = null; });
      return { lv: lv, lf: lf, iv: I.values, if: I.formulas, nf: I.numberFormat, sel: sel ? sel.address : null };
    });
  }
  async function escreve(k, alvo, c9) {
    await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABAS[k]); Object.keys(alvo).forEach(function (a) { ws.getRange(a).values = [[alvo[a]]]; }); if (c9 != null) ws.getRange("C9").values = [[c9]]; await ctx.sync(); });
  }
  async function tabela6(n) { // as cidades da Tabela Aeroportos (8 ou 10)
    await Excel.run(async function (ctx) { var t = ctx.workbook.tables.getItem("Aeroportos"), b = t.getDataBodyRange(); b.load("rowCount"); await ctx.sync();
      if (b.rowCount < n) { t.rows.add(null, D.cid.slice(b.rowCount, n)); await ctx.sync(); }
      else if (b.rowCount > n) { var ws = ctx.workbook.worksheets.getItem(ABAS[6]); t.resize(ws.getRange("M7:N" + (7 + n))); await ctx.sync(); ws.getRange("M" + (8 + n) + ":N" + (8 + b.rowCount)).clear(); await ctx.sync(); } });
  }
  async function tabela7(qual) { var V = qual === 2 ? D.v2 : D.v1; await Excel.run(async function (ctx) { var t = ctx.workbook.tables.getItem("Voo"); t.getDataBodyRange().values = serie(60, function (i) { return [i + 1, V.alt[i], V.comb[i]]; }); await ctx.sync(); }); }
  async function selNeutra(k) { await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem(ABAS[k]).getRange(k === 7 ? "B12" : "B12").select(); await ctx.sync(); }).catch(function () {}); }
  async function graficosFase(k) { return Excel.run(async function (ctx) { return C.graficos(ctx.workbook.worksheets.getItem(ABAS[k]), ctx, true); }).catch(function () { return []; }); }
  async function nomes() { return Excel.run(async function (ctx) { var N = ctx.workbook.names; N.load("items/name,items/formula"); await ctx.sync(); return N.items.map(function (n) { return { nome: n.name, f: String(n.formula) }; }); }).catch(function () { return []; }); }
  function cabHTML(k, n) {
    return '<div class="sv-cab" id="cab"><div class="sv-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="sv-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="sv-inst" id="inst">' + instHTML(k, null) + '</div><div class="sv-fila" id="fila" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="sv-pt" id="pt' + i + '">·</div>'; }).join("") + "</div>" : "") +
      '<div class="sv-aviao" id="aviao">✈️</div></div>';
  }
  function txt(v) { return v == null || v === "" ? "—" : typeof v === "number" ? (Math.abs(v) >= 1000 ? milhar(v) : String(Math.round(v * 1000) / 1000).replace(".", ",")) : typeof v === "boolean" ? (v ? "VERDADEIRO" : "FALSO") : String(v); }
  function instHTML(k, r) {
    var V = r && r.iv ? r.iv : null, a = V ? V[0][0] : null, b = V && V[0].length > 1 ? V[0][1] : null;
    if (k === 1) { var p = typeof a === "number" ? Math.max(0, Math.min(1, a)) : 0; return '<div class="sv-gauge"><i style="height:' + Math.round(p * 100) + '%"></i></div><div><div class="sv-big">' + (typeof a === "number" ? Math.round(a * 100) + "%" : txt(a)) + '</div><div class="sv-small">POTÊNCIA (E8)</div></div>'; }
    if (k === 2) { var an = typeof a === "number" ? Math.min(1.2, a / 41000) * 300 - 150 : -150; return '<div class="sv-dial"><b style="transform:rotate(' + an + 'deg)"></b></div><div><div class="sv-big">' + txt(a) + ' ft</div><div class="sv-small">ALTITUDE (E8) · teto 41.000</div></div>'; }
    if (k === 3) { var tilt = typeof a === "number" ? Math.max(-12, Math.min(12, a)) * 2.4 : 0; return '<div class="sv-hor"><div style="transform:translateY(' + (tilt * 1.2) + 'px) rotate(' + (-tilt / 3) + 'deg)"></div><span></span></div><div><div class="sv-big">' + txt(a) + '</div><div class="sv-small">' + esc(txt(b)) + "</div></div>"; }
    if (k === 4) { var lv = r ? r.lv : {}; return [0, 1, 2].map(function (i) { return '<div><span class="sv-luz ' + ((lv || {})["C" + (8 + i)] === true ? "on" : "") + '"></span><div class="sv-small">' + NOMEI[i].split(" ")[0] + "</div></div>"; }).join("") + '<div><div class="sv-big">' + esc(txt(a)) + '</div><div class="sv-small">itens prontos: ' + esc(txt(b)) + "</div></div>"; }
    if (k === 5) return '<div><div class="sv-small">MODO</div><div class="sv-big">' + esc(txt(a)) + '</div></div><div><div class="sv-small">RÁDIO</div><div class="sv-big">' + esc(txt(b)) + "</div></div>";
    if (k === 6) return '<div><div class="sv-small">PRÓXIMO DESTINO</div><div class="sv-big">' + esc(txt(a)) + '</div><div class="sv-small">' + esc(txt(b)) + " km</div></div>";
    if (k === 7) { var mx = 1; if (V) V.forEach(function (l) { if (typeof l[1] === "number") mx = Math.max(mx, l[1]); });
      return '<div class="sv-bars">' + serie(10, function (i) { var y = V && typeof V[i][1] === "number" ? V[i][1] : 0; return '<i style="height:' + Math.round(y / mx * 92 + 2) + 'px"></i>'; }).join("") + '</div><div><div class="sv-small">MINUTOS</div><div class="sv-big">' + (V ? txt(V[0][0]) + "–" + txt(V[9][0]) : "—") + "</div></div>"; }
    var base = V ? Math.max.apply(null, V.map(function (l) { return typeof l[0] === "number" ? Math.abs(l[0]) : 0; }).concat([1])) : 1;
    return '<div class="sv-bars">' + serie(6, function (i) { var y = V && typeof V[i][0] === "number" ? V[i][0] : 0; return '<i class="' + (i === 5 ? "t" : y < 0 ? "n" : "") + '" style="height:' + Math.round(Math.abs(y) / base * 92 + 2) + 'px"></i>'; }).join("") + '</div><div><div class="sv-small">NO POUSO</div><div class="sv-big">' + (V ? txt(V[5][0]) : "—") + " L</div></div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DA CABINE") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }
  function monFicha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r == null ? null : !!r }; }); }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O SIMULADOR <span>DE VOO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">✈️ ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + cabHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Simulador da escola de aviação · você monta a cabine e pilota</div><div class="sv-torre" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (CABINE 1 a CABINE 7). O VÍNCULO fica em C8 (e C9, C10) e o INSTRUMENTO sai de E8 (moldura dourada).</li>" +
        "<li>Você desenha o controle de formulário (guia Desenvolvedor), liga ao vínculo e escreve a fórmula do instrumento. Aperte 🛫 DECOLAR: a torre confere a montagem e começa a dar comandos.</li>" +
        "<li>A cada comando, mexa SÓ no controle. O PALCO lê o vínculo e o instrumento: ✈️ certo · ⚠️ a leitura não bate · 💥 erro na fórmula · ✋ o vínculo foi digitado (o cursor passou pela célula) · ⏰ não deu tempo (30 s).</li>" +
        "<li>Turbulência: o PALCO mexe no vínculo sozinho e o instrumento tem que acompanhar sem você tocar. Errou: a torre mostra o comando, o que o instrumento mostrou e o que devia mostrar, e faz uma pergunta (−5% da fase). Pista −10.</li>" +
        "<li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · A CAIXA-PRETA</b><small>vale ' + BONUS + " pts · depois da fase 7 · uma cascata de combustível que segue a rota escolhida</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Torre Suzano: \"Bem-vindo(a) ao simulador! Cada instrumento da cabine você monta: um controle de formulário, a célula que ele escreve e a fórmula que vira leitura. Depois eu dou os comandos e você pilota mexendo só nos controles. Se a leitura não acompanhar, o avião não segue.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="sv-torre">' + esc(FASES[k].quem) + ': "' + (x.venceu || (k === 8 && st.bonus != null) ? "Essa cabine já voou a missão inteira. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="sv-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="sv-torre">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="sv-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="sv-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🛩️ IR PARA A CABINE</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); cabine(k); };
  }

  // ============================================================ A CABINE: montar o instrumento e 🛫 DECOLAR
  async function cabine(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo a cabine…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var nN = seg ? 8 : NROD, botao = "🛫 DECOLAR";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">✈️ ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + cabHTML(k, nN) +
      '<div class="sv-torre" id="bal">Monte o instrumento na aba ' + esc(ABAS[k]) + " e aperte " + botao + ". Durante o voo, mexa SÓ nos controles (deixe o cursor longe do vínculo).</div>" +
      '<div class="sv-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="sv-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="sv-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="sv-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false, abortar = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "sv-torre " + (q || ""); b.textContent = t; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function desenha(r) { var el = document.getElementById("inst"); if (el && r) el.innerHTML = instHTML(k, r); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "sv-pt " + (cls || ""); n.textContent = ic; } }
    function aviao(cai) { var a = document.getElementById("aviao"); if (a) a.className = "sv-aviao" + (cai ? " cai" : ""); }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = function () { abortar = true; mapa(); };
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A torre cancelou essa missão por hoje (vale 0). Vamos à próxima fase.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu || (seg && st.bonus != null)) return; ocupado = true; abortar = false; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await voa(); } catch (e) { fala("O simulador travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    // ---------------- o voo: confere a montagem, depois os comandos da torre um a um
    async function voa() {
      aviao(false); serie(nN, function (i) { ponto(i, "", "·"); });
      var r0 = await le(k), mot = preVoo(k, r0);
      if (mot) { alarme(); fala("🔧 Antes de decolar: " + mot, "mal"); return; }
      var cmds = gera(k, D, x.tent || 0, U), X = { voo: 1, c9: 9000 }, res = { form: true, ctl: true };
      x.tent = (x.tent || 0) + 1; salva();
      // estado inicial do voo: o PALCO põe os vínculos no começo e a Tabela no tamanho certo
      if (k === 6) await tabela6(8);
      if (k === 7) await tabela7(1);
      if (k === 8) await escreve(8, {}, 9000);
      await escreve(k, INI[k]); await selNeutra(k);
      motor(); fala("🛫 Decolando! Mexa só nos controles.", ""); await dorme(1200);
      for (var i = 0; i < cmds.length; i++) {
        if (abortar || !document.getElementById("bal")) return;
        var cmd = cmds[i]; ponto(i, "vez", "🗼"); bip(); fala("🗼 Torre (" + (i + 1) + "/" + cmds.length + "): " + cmd.txt, "");
        var fim = null, r = null;
        if (cmd.tipo === "turb" || cmd.tipo === "comb" || cmd.tipo === "dados") {
          await dorme(900);
          if (cmd.tipo === "dados") { X.voo = 2; await tabela7(2); }
          else { if (cmd.tipo === "comb") X.c9 = cmd.c9; await escreve(k, cmd.alvo, cmd.tipo === "comb" ? cmd.c9 : null); }
          await dorme(800); r = await le(k); fim = { fim: "julgar" };
        } else {
          if (cmd.tipo === "novas") { await tabela6(10); await dorme(400); }
          var J = novoJuiz(k, cmd), t0 = Date.now();
          while (!fim) { if (abortar || !document.getElementById("bal")) return; r = await le(k); desenha(r); fim = observa(J, r, Date.now() - t0); if (!fim) await dorme(250); }
        }
        desenha(r);
        var s, E = esperado(k, r.lv, D, X), det = "";
        if (fim.fim === "julgar") { var jj = julga(k, r, D, X); s = jj.s;
          if (s === "certo" && (k === 7 || k === 8) && i >= (k === 7 ? 1 : 0)) { var G = await graficosFase(k); if (!grafBom(k, G, jj.E)) { s = "graf"; res.graf = false; } else res.graf = true; } }
        else s = fim.fim;
        if (s === "digitou" || s === "formula") res.ctl = false;
        if (s === "estol") res.teto = false;
        ponto(i, s === "certo" ? "ok" : "mal", ICONE[s] || "⚠️");
        if (s !== "certo") { await falha(i, cmd, s, r, E, fim, res); return; }
        ok(); log("✈️ " + (i + 1) + ". " + cmd.txt);
      }
      // missão cumprida
      res.voo = true; if (k === 2) res.teto = true; if (k >= 7 && res.graf == null) res.graf = true;
      var rf = await le(k), extra = k === 6 ? { nome: (await nomes()).some(function (n) { return /AEROPORTOS\[CIDADE\]/.test(norm(n.f)); }) } : null;
      FICHA[k].forEach(function (f) { if (!f[2]) res[f[0]] = desejavel(k, f[0], rf, extra); });
      var J2 = monFicha(k, res), ds = J2.filter(function (z) { return !z.crit; });
      x.ficha = J2; x.des = [ds.filter(function (z) { return z.ok; }).length, ds.length];
      if (seg) st.bonus = Math.round(BONUS * (0.8 + 0.2 * x.des[0] / Math.max(1, x.des[1]))); else { x.venceu = true; if (resta() <= 0) x.meia = true; }
      salva(); mostraFicha(J2); sino();
      fala("🛬 Pouso perfeito! " + (seg ? "Segredo da caixa-preta aberto: +" + st.bonus + " pts." : "Fase " + k + " concluída: " + ptsF(k) + " pts.") + " Desejáveis: " + x.des[0] + "/" + x.des[1] + ".", "");
      setTimeout(function () { if (document.getElementById("bal")) mapa(); }, 3200);
    }
    async function falha(i, cmd, s, r, E, fim, res) {
      if (!seg) x.falhas = (x.falhas || 0) + 1;
      res.voo = false; x.ficha = monFicha(k, res); salva(); mostraFicha(x.ficha); alarme(); aviao(true);
      var mostrou = (r.iv || []).slice(0, k === 7 ? 3 : 6).map(function (l) { return l.map(txt).join(" | "); }).join(" ; "), devia = E.slice(0, k === 7 ? 3 : 6).map(function (l) { return l.map(txt).join(" | "); }).join(" ; ");
      var porque = s === "digitou" ? "O vínculo " + fim.a + " mudou com o cursor em cima dele: isso é digitação. Na cabine, só o CONTROLE escreve no vínculo. Clique fora (o PALCO deixa o cursor em B12) e mexa no controle."
        : s === "formula" ? "O vínculo " + fim.a + " virou fórmula. Ele é do controle: apague a fórmula e ligue o controle de novo."
        : s === "tempo" ? "O comando não foi cumprido em 30 s. " + (k === 6 && cmd.tipo === "novas" ? "A cidade nova apareceu na lista da caixa? Se a entrada da caixa é um intervalo fixo, ela não cresce." : k === 5 ? "Os botões do outro grupo mudaram junto? Sem Caixa de Grupo, os botões viram um grupo só." : "Confira se o controle está ligado ao vínculo certo (Formatar Controle › Vínculo da célula).")
        : s === "estol" ? "A barra passou do teto: C8 = " + r.lv.C8 + " (" + milhar(r.lv.C8 * 500) + " pés). O fim da barra tem que ser 41.000 pés: Máximo 82 no Formatar Controle."
        : s === "graf" ? (k === 7 ? "A janela está certa, mas o gráfico não mostra a janela como combinação com o COMBUSTÍVEL no eixo secundário." : "As células estão certas, mas falta o gráfico de CASCATA de E7:F13 (ou ele não mostra F8:F13).")
        : s === "erro" ? "Um instrumento deu erro (#). Mostrou: " + mostrou + "."
        : "O instrumento mostrou " + mostrou + ", e devia mostrar " + devia + ".";
      fala("💥 Comando " + (i + 1) + " (" + cmd.txt + ") — " + porque + " " + PISTAS[k].replace(/^[^:]+: /, "Pergunta: ") + (seg ? "" : " (−5% na fase)"), "mal");
      log("✗ " + (i + 1) + ". " + cmd.txt + " · vínculo " + JSON.stringify(r.lv) + " · mostrou " + mostrou + " · devia " + devia);
    }
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("O SIMULADOR <span>DE VOO</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + p + "</b><small>PONTOS</small></div><div><b>" + m[1] + "</b><small>MEDALHA</small></div><div><b>" + venc + "/7</b><small>FASES</small></div></div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btM">◄ MAPA</button><button class="sec" id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa; document.getElementById("btV").onclick = PALCO.voltar;
    var ok2 = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "voo", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok2 ? "Gravado! " + m[1] + (st.bonus != null ? " · Segredo da caixa-preta aberto." : "") : "Guardado para enviar depois.";
  }
  mapa();
};
