// PALCO EXCEL · Encontro 02 · Seleção, edição e estrutura da planilha (motor comum: motor.js; navegação: e01.js)
// Etapas: Pista de Atalhos 1 (rodada 1) · Arrumar sem bagunçar (10 mágicas) · Pista de Atalhos 1 (rodada 2) · Pista Ninja · Maratona de Manipulação · Reflexão
// Estrutura muda endereços (excluir, inserir, mover): a conferência procura pelo CONTEÚDO, não pela posição.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
function U() { return PALCO.motor.u; }

// ------------------------------------------------------------------ utilidades (também usadas pela pista e pela maratona)
function sep(a) { a = String(a).trim(); var i = a.lastIndexOf("!"); return { aba: a.slice(0, i).replace(/^'(.*)'$/, "$1").replace(/''/g, "'"), end: a.slice(i + 1).replace(/\$/g, "") }; }
function linCol(a) { var m = /^([A-Z]+)(\d+)$/.exec(String(a)); if (!m) return [0, 0]; var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function letra(c) { var s = ""; while (c > 0) { var r = (c - 1) % 26; s = String.fromCharCode(65 + r) + s; c = Math.floor((c - 1) / 26); } return s; }
function semente(t) { var h = 2166136261; t = String(t); for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function nr(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
function trecho(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function txt(v) { return String(v == null ? "" : v).trim(); }
function igualT(a, b) { return U().semAcento(a) === U().semAcento(b); }
// seleção atual (uma ou várias áreas) como lista de endereços sem aba e sem $
async function selecoes(ctx) {
  var ra = ctx.workbook.getSelectedRanges(); ra.load("address"); var ac = ctx.workbook.getActiveCell(); ac.load("address"); await ctx.sync();
  return { aba: sep(ac.address).aba, areas: String(ra.address).split(",").map(function (x) { return sep(x).end; }) };
}
// linhas ocultas de um intervalo de linhas absolutas
async function ocultas(ws, ctx, l1, l2) {
  var v = []; for (var l = l1; l <= l2; l++) { var x = ws.getRange(l + ":" + l); x.load("rowHidden"); v.push(x); }
  await ctx.sync(); return v.map(function (x) { return !!x.rowHidden; });
}
async function colOculta(ws, ctx, c) { var x = ws.getRange(c + ":" + c); x.load("columnHidden"); await ctx.sync(); return !!x.columnHidden; }
async function nomesAbas(ctx) { var w = ctx.workbook.worksheets; w.load("items/name,items/position"); await ctx.sync(); return w.items.slice().sort(function (a, b) { return a.position - b.position; }).map(function (x) { return x.name; }); }
// lê um intervalo do bloco: valores e as linhas absolutas
async function bloco(H, ctx, a) { var r = H.r(a); r.load("values,address"); await ctx.sync(); var ini = linCol(sep(r.address).end.split(":")[0])[0]; return { v: r.values, l0: ini }; }
// registros (linhas não vazias) com código numérico na 1ª coluna
function registros(v) { return v.map(function (l, i) { return { i: i, l: l }; }).filter(function (x) { return typeof x.l[0] === "number"; }); }
PALCO.e02 = { sep: sep, linCol: linCol, letra: letra, semente: semente, rng: rng, nr: nr, trecho: trecho, txt: txt, igualT: igualT, selecoes: selecoes, ocultas: ocultas,
  colOculta: colOculta, nomesAbas: nomesAbas, bloco: bloco, registros: registros };

function guarda(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function pega(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
var CSS = ".kmini{display:inline-block;padding:1px 6px;margin:1px;border-radius:4px;background:#F3E9D2;color:#1B1B1B;font:700 11px Consolas,monospace;box-shadow:0 2px 0 #8C7B66}" +
  ".pa-l{display:flex;gap:8px;align-items:center;margin:5px 0;border-top:1px solid rgba(255,255,255,.07);padding-top:5px;font-size:13px}.pa-l b{width:20px}.pa-l span.t{flex:1}";
function injeta() { if (!document.getElementById("e02css")) { var s = document.createElement("style"); s.id = "e02css"; s.textContent = CSS; document.head.appendChild(s); } }

// ======================================================================= AQUECIMENTO · PISTA DE ATALHOS 1 (10 abas, uma por obstáculo)
// cada obstáculo: { nome, tit, instr, keys, monta(ws, r) → dados, ok(ws, ctx, dados) }
function cab(ws, n, O, rod) {
  ws.showGridlines = true;
  ws.getRange("A1").values = [["PISTA DE ATALHOS 1  ·  OBSTÁCULO " + n + " DE 10  ·  rodada " + rod]]; ws.getRange("A1").format.font.color = "#7F7F7F";
  ws.getRange("A2").values = [[O.tit]]; ws.getRange("A2").format.font.bold = true; ws.getRange("A2").format.font.size = 16; ws.getRange("A2").format.font.color = "#A0442F";
  ws.getRange("A3").values = [[O.instr]]; ws.getRange("A3").format.font.bold = true;
  ws.getRange("A5").values = [["PENDENTE"]]; ws.getRange("A5").format.font.bold = true; ws.getRange("A5").format.font.color = "#9C0006";
  ws.getRange("C5").values = [[rod === 1 ? O.keys : "teclas: de cabeça!"]]; ws.getRange("C5").format.font.italic = true;
  ws.getRange("A6").values = [["Terminou? Próximo obstáculo: Ctrl+Page Down ►"]]; ws.getRange("A6").format.font.color = "#4F6228";
}
var PA = [
  { nome: "SALTOS", tit: "SALTOS COM CTRL + SETAS", keys: "Ctrl+→  Ctrl+←  Ctrl+↑  Ctrl+↓",
    instr: "Comece na célula verde INÍCIO (B10). Usando só Ctrl + setas, salte de x em x até a célula vermelha CHEGADA e digite OK nela.",
    monta: function (ws, r) {
      var c1 = nr(r, 6, 10), l2 = nr(r, 18, 30), c3 = c1 + nr(r, 5, 9), l4 = l2 + nr(r, 10, 22), c5 = c3 - nr(r, 3, 4);
      ws.getRange("B10").values = [["INÍCIO"]]; ws.getRange("B10").format.fill.color = "#C6EFCE";
      [[10, c1], [l2, c1], [l2, c3], [l4, c3]].forEach(function (p) { ws.getRange(letra(p[1]) + p[0]).values = [["x"]]; ws.getRange(letra(p[1]) + p[0]).format.fill.color = "#FFF2CC"; });
      var ch = letra(c5) + l4; ws.getRange(ch).values = [["CHEGADA"]]; ws.getRange(ch).format.fill.color = "#FFC7CE"; ws.getRange(ch).format.font.bold = true;
      ws.getRange("B10").select(); return { ch: ch };
    },
    ok: async function (ws, ctx, d) { var x = ws.getRange(d.ch); x.load("values"); await ctx.sync(); return txt(x.values[0][0]).toUpperCase() === "OK"; } },
  { nome: "EXTREMOS", tit: "CTRL+END E CTRL+HOME", keys: "Ctrl+End  Ctrl+Home",
    instr: "Ctrl+End leva à última célula usada da aba. Vá até lá, leia o número, volte ao início com Ctrl+Home e digite o número na célula amarela RESPOSTA (O5).",
    monta: function (ws, r) {
      var n = nr(r, 1000, 9999), far = letra(nr(r, 40, 63)) + nr(r, 300, 450);
      ws.getRange("B10:J30").values = trecho(21, function () { return trecho(9, function () { return nr(r, 1, 99); }); });
      ws.getRange(far).values = [[n]]; ws.getRange("N5").values = [["RESPOSTA ►"]]; ws.getRange("O5").format.fill.color = "#FFF2CC"; return { n: n };
    },
    ok: async function (ws, ctx, d) { var x = ws.getRange("O5"); x.load("values"); await ctx.sync(); return x.values[0][0] === d.n; } },
  { nome: "IR PARA", tit: "IR PARA (F5)", keys: "F5 (Ir para)  ·  a Caixa de Nome também funciona",
    instr: "", // preenchida no monta (endereços sorteados)
    monta: function (ws, r) {
      var cs = [letra(nr(r, 26, 32)) + nr(r, 50, 99), letra(nr(r, 27, 36)) + nr(r, 200, 400), "XFD1", "A1048576"];
      ws.getRange("A3").values = [["Pressione F5, digite o endereço e Enter. Digite OK em cada uma destas células: " + cs.join(", ") + ". Depois volte com Ctrl+Home."]];
      return { cs: cs };
    },
    ok: async function (ws, ctx, d) { var L = d.cs.map(function (a) { var x = ws.getRange(a); x.load("values"); return x; }); await ctx.sync(); return L.every(function (x) { return txt(x.values[0][0]).toUpperCase() === "OK"; }); } },
  { nome: "EXCLUIR COLUNAS", tit: "EXCLUIR COLUNAS", keys: "Ctrl+Barra de espaços (seleciona a coluna)  ·  Ctrl+- (exclui)",
    instr: "Exclua as 3 colunas azuis (APAGAR) sem usar o mouse. As colunas cinza (FICA) não podem sumir. Selecione a coluna inteira e exclua.",
    monta: function (ws, r) {
      var ap = []; while (ap.length < 3) { var c = nr(r, 2, 13); if (ap.indexOf(c) < 0) ap.push(c); }
      for (var c2 = 2; c2 <= 13; c2++) { var a = ap.indexOf(c2) >= 0, g = ws.getRange(letra(c2) + "8:" + letra(c2) + "30"); g.values = trecho(23, function () { return [a ? "APAGAR" : "FICA"]; }); g.format.fill.color = a ? "#BDD7EE" : "#D9D9D9"; }
      return {};
    },
    ok: async function (ws, ctx) { var x = ws.getRange("A8:Z30"); x.load("values"); await ctx.sync(); var f = 0, ap = 0; x.values.forEach(function (l) { l.forEach(function (v) { if (v === "FICA") f++; if (v === "APAGAR") ap++; }); }); // Delete só limparia: as colunas têm de sumir (FICA encostado em B, nada depois de J)
      return ap === 0 && f === 9 * 23 && x.values.every(function (l) { return l[0] === "" && l.slice(1, 10).every(function (v) { return v === "FICA"; }) && l.slice(10).every(function (v) { return v === ""; }); }); } },
  { nome: "EXCLUIR LINHAS", tit: "EXCLUIR LINHAS", keys: "Shift+Barra de espaços (seleciona a linha)  ·  Ctrl+- (exclui)",
    instr: "Exclua as 5 linhas azuis (APAGAR) sem usar o mouse. As linhas cinza (FICA) ficam. Dica: exclua de baixo para cima, assim as linhas de cima não mudam de número.",
    monta: function (ws, r) {
      var ap = []; while (ap.length < 5) { var l = nr(r, 8, 32); if (ap.indexOf(l) < 0) ap.push(l); }
      for (var l2 = 8; l2 <= 32; l2++) { var a = ap.indexOf(l2) >= 0, g = ws.getRange("B" + l2 + ":H" + l2); g.values = [trecho(7, function () { return a ? "APAGAR" : "FICA"; })]; g.format.fill.color = a ? "#BDD7EE" : "#D9D9D9"; }
      return {};
    },
    ok: async function (ws, ctx) { var x = ws.getRange("A8:Z40"); x.load("values"); await ctx.sync(); var f = 0, ap = 0; x.values.forEach(function (l) { l.forEach(function (v) { if (v === "FICA") f++; if (v === "APAGAR") ap++; }); }); // Delete deixaria buracos: as linhas têm de sumir
      return ap === 0 && f === 20 * 7 && x.values.every(function (l, i) { return i < 20 ? l.slice(1, 8).every(function (v) { return v === "FICA"; }) : l.every(function (v) { return v === ""; }); }); } },
  { nome: "INSERIR", tit: "INSERIR LINHA E COLUNA", keys: "Ctrl+Barra de espaços / Shift+Barra de espaços  ·  Ctrl+Shift++ (insere)",
    instr: "Insira uma coluna inteira antes da coluna E e uma linha inteira acima da linha 15. Selecione a coluna/linha inteira primeiro e depois insira.",
    monta: function (ws) { ws.getRange("E8").values = [["▼ INSERIR COLUNA ANTES DESTA"]]; ws.getRange("B15").values = [["► INSERIR LINHA ACIMA DESTA"]]; ws.getRange("E8").format.fill.color = "#FFF2CC"; ws.getRange("B15").format.fill.color = "#FFF2CC"; return {}; },
    ok: async function (ws, ctx) { var x = ws.getRange("B8:F16"); x.load("values"); await ctx.sync(); var v = x.values;
      return v[0][4] === "▼ INSERIR COLUNA ANTES DESTA" && v[0][3] === "" && v[8][0] === "► INSERIR LINHA ACIMA DESTA" && v[7][0] === ""; } },
  { nome: "OCULTAR", tit: "OCULTAR LINHAS", keys: "Shift+Barra de espaços  ·  Ctrl+9 (oculta linhas)  ·  Ctrl+0 (oculta colunas)",
    instr: "Oculte as 8 linhas amarelas (OCULTE) e deixe as brancas (FICA) visíveis. Bônus: oculte as colunas F e G com Ctrl+0 (não vale ponto).",
    monta: function (ws, r) {
      var oc = []; while (oc.length < 8) { var l = nr(r, 8, 40); if (oc.indexOf(l) < 0) oc.push(l); }
      for (var l2 = 8; l2 <= 40; l2++) { var a = oc.indexOf(l2) >= 0; ws.getRange("B" + l2 + ":D" + l2).values = [[a ? "OCULTE" : "FICA", nr(r, 1, 99), a ? 0 : nr(r, 1, 9)]]; if (a) ws.getRange("B" + l2 + ":D" + l2).format.fill.color = "#FFE14D"; }
      return {};
    },
    ok: async function (ws, ctx) { var x = ws.getRange("B8:B40"); x.load("values"); var h = await ocultas(ws, ctx, 8, 40);
      var o = 0, f = 0; for (var i = 0; i < 33; i++) { if (x.values[i][0] === "OCULTE") { if (!h[i]) return false; o++; } if (x.values[i][0] === "FICA") { if (h[i]) return false; f++; } } return o === 8 && f === 25; } },
  { nome: "BARRA DE STATUS", tit: "BARRA DE STATUS", keys: "Ctrl+Shift+→  Ctrl+Shift+↓  ·  F5 para ir até C10",
    instr: "Vá a C10 e selecione o bloco inteiro só com o teclado. Leia na barra de status a Soma, a Contagem e o Máximo (botão direito na barra ativa o Máximo) e digite em L9, L10 e L11.",
    monta: function (ws, r) { var v = trecho(22, function () { return trecho(6, function () { return nr(r, 1, 500); }); }); ws.getRange("C10:H31").values = v; ws.getRange("K9:K11").values = [["SOMA ►"], ["CONTAGEM ►"], ["MÁXIMO ►"]]; ws.getRange("L9:L11").format.fill.color = "#FFF2CC";
      var s = 0, m = 0; v.forEach(function (l) { l.forEach(function (x) { s += x; if (x > m) m = x; }); }); return { s: s, m: m }; },
    ok: async function (ws, ctx, d) { var x = ws.getRange("L9:L11"); x.load("values"); await ctx.sync(); return x.values[0][0] === d.s && x.values[1][0] === 132 && x.values[2][0] === d.m; } },
  { nome: "REGIÃO ATUAL", tit: "REGIÃO ATUAL", keys: "Ctrl+T  ou  Ctrl+Shift+* (asterisco)",
    instr: "O bloco verde tem buracos, então Ctrl+Shift+setas param no meio do caminho. Clique em qualquer célula do bloco, selecione a região atual e digite em L9 a Contagem da barra de status.",
    // o bloco começa na linha 11: K9 não encosta nele, e a região atual não pega a CONTAGEM
    monta: function (ws, r) { var n = 0, v = trecho(26, function (i) { return trecho(8, function (j) { if (i > 0 && i < 25 && j > 0 && j < 7 && r() < 0.25) return ""; n++; return nr(r, 1, 9); }); });
      ws.getRange("C11:J36").values = v; ws.getRange("C11:J36").format.fill.color = "#E2EFDA"; ws.getRange("K9").values = [["CONTAGEM ►"]]; ws.getRange("L9").format.fill.color = "#FFF2CC"; return { n: n }; },
    ok: async function (ws, ctx, d) { var x = ws.getRange("L9"); x.load("values"); await ctx.sync(); return x.values[0][0] === d.n; } },
  { nome: "NOVA ABA", tit: "NOVA ABA", keys: "Shift+F11 (nova planilha)  ·  duplo clique no nome para renomear  ·  Ctrl+Page Up / Down",
    instr: "Crie uma planilha nova e renomeie para RESERVA (duplo clique no nome da guia, digite e Enter). Volte para esta aba com Ctrl+Page Up/Down.",
    monta: function () { return {}; },
    ok: async function (ws, ctx) { return (await nomesAbas(ctx)).some(function (n) { return igualT(n, "RESERVA"); }); } }];
function abaPA(i) { return "PA1-" + String(i + 1).padStart(2, "0") + " " + PA[i].nome; }
function pistaAtalhos(c, id, rod) {
  injeta();
  var CR = "palco_pa1e02_" + PALCO.S.usuario, t1 = pega(CR) || +(PALCO.S.prog[c + "/aquec1"] || {}).tempo_s || null, D = [], feito = [], t0 = 0, acabou = false;
  R.innerHTML = PALCO.topo("PISTA DE <span>ATALHOS 1 · " + rod + "</span>") +
    '<div class="topo"><div class="sub" style="margin:0">' + (rod === 2 && t1 ? "sua rodada 1: " + fmt(t1 * 1000) : "10 abas · 10 obstáculos") + '</div><div class="relogio" id="rel">00:00.0</div></div>' +
    '<div class="caixa entra"><div class="tarefa" style="font-size:15px">' + (rod === 1 ? "Uma pista de obstáculos: cada aba tem uma missão de navegação, seleção ou estrutura. As teclas estão no topo de cada aba." :
      "A mesma pista, com números novos e SEM as teclas na aba. Quantas vezes mais rápido você ficou?") + "</div>" +
    '<div class="dica" style="margin-top:4px">Ctrl+Page Down leva de um obstáculo ao próximo. Travou mais de 1 minuto? Pule e volte depois: o relógio não espera. O PALCO confere sozinho e para o relógio no 10º ✔.</div>' +
    '<div id="lista" style="margin-top:8px">' + PA.map(function (O, i) { return '<div class="pa-l"><b id="ok' + i + '">⬜</b><span class="t">' + (i + 1) + ". " + esc(O.tit) + "</span>" + (rod === 1 ? '<span class="kmini">' + esc(O.keys.split("  ")[0]) + "</span>" : '<span class="kmini">?</span>') + "</div>"; }).join("") + "</div>" +
    '<div class="estrelas" id="est"></div></div>' +
    '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btP" style="display:none">PARAR</button><button class="sec" id="btV">VOLTAR</button></div><div class="msg" id="m">As abas PA1-01 a PA1-10 serão criadas (as antigas são apagadas).</div>';
  PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
  document.getElementById("btC").onclick = async function () {
    var m = document.getElementById("m"), r = rng(semente(PALCO.S.usuario + "|pa1|" + rod)); this.disabled = true; m.textContent = "Montando a pista...";
    try {
      await Excel.run(async function (ctx) {
        var w = ctx.workbook.worksheets; w.load("items/name"); await ctx.sync();
        w.items.forEach(function (s) { if (/^PA1-\d\d /.test(s.name) || igualT(s.name, "RESERVA")) s.delete(); });
        await ctx.sync();
        for (var i = 0; i < PA.length; i++) { var ws = w.add(abaPA(i)); cab(ws, i + 1, PA[i], rod); D[i] = PA[i].monta(ws, r); await ctx.sync(); }
        var p = w.getItem(abaPA(0)); p.activate(); p.getRange("B10").select(); await ctx.sync();
      });
    } catch (e) { m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; this.disabled = false; return; }
    this.style.display = "none"; document.getElementById("btP").style.display = ""; m.textContent = "Valendo! Obstáculo 1 na aba " + abaPA(0) + ".";
    t0 = performance.now();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100);
    PALCO.vigia(async function () {
      if (acabou) return;
      await Excel.run(async function (ctx) {
        for (var i = 0; i < PA.length; i++) {
          if (feito[i]) continue;
          var ws = ctx.workbook.worksheets.getItemOrNullObject(abaPA(i)); await ctx.sync(); if (ws.isNullObject) continue;
          var ok = false; try { ok = await PA[i].ok(ws, ctx, D[i]); } catch (e) {}
          if (ok) { feito[i] = true; ws.getRange("A5").values = [["✔ CONCLUÍDO"]]; ws.getRange("A5").format.font.color = "#006100"; ws.tabColor = "#2E9E5B"; await ctx.sync();
            var el = document.getElementById("ok" + i); if (el) el.textContent = "✅"; PALCO.som("ok"); }
        }
      });
      var n = feito.filter(Boolean).length; if (n === PA.length) fim(true, n);
    }, 1200);
  };
  document.getElementById("btP").onclick = function () { fim(false, feito.filter(Boolean).length); };
  async function fim(completo, n) {
    if (acabou) return; acabou = true; PALCO.paraTudo();
    var s = (performance.now() - t0) / 1000, est = 1;
    if (rod === 1 && completo) est = s < 300 ? 3 : s < 540 ? 2 : 1;
    if (rod === 2 && completo && t1) { var x = t1 / s; est = x >= 2 ? 3 : x >= 1.3 ? 2 : 1; }
    if (rod === 1 && completo) guarda(CR, s);
    PALCO.som("fim"); PALCO.celebra(document.getElementById("est"), "⭐".repeat(est), 1200);
    var m = document.getElementById("m"); m.className = "msg ok"; m.textContent = (completo ? "Pista completa em " + fmt(s * 1000) : "Parado com " + n + " de 10") + ". Gravando...";
    document.getElementById("btP").style.display = "none";
    var ok = await PALCO.registra(c, id, { concluida: true, estrelas: est, tempo_s: Math.round(s * 10) / 10, detalhes: { completo: completo, obstaculos: n } });
    m.textContent = m.textContent.replace("Gravando...", ok ? "Gravado! ⭐ " + est : "Guardado para enviar depois.");
    R.querySelector(".caixa").insertAdjacentHTML("beforeend", '<div class="placar entra" style="margin-top:12px">' + (rod === 2
      ? '<div><b>' + (t1 ? fmt(t1 * 1000) : "--") + '</b><small>RODADA 1</small></div><div><b>' + fmt(s * 1000) + '</b><small>RODADA 2</small></div><div><b>' + (t1 ? (t1 / s).toFixed(1).replace(".", ",") + "×" : "?") + "</b><small>MAIS RÁPIDO</small></div>"
      : '<div><b>' + fmt(s * 1000) + '</b><small>SEU TEMPO</small></div><div><b>' + n + '/10</b><small>OBSTÁCULOS</small></div><div><b>' + "⭐".repeat(est) + "</b><small>ESTRELAS</small></div>") + "</div>" +
      '<div class="dica" style="margin-top:8px">Guarde este tempo: a Pista de Atalhos 1 volta no fim do Básico para você ver o quanto ganhou de velocidade.</div>');
  }
}

// ======================================================================= COMANDO · ARRUMAR SEM BAGUNÇAR (10 mágicas)
var ABA = "COMANDO E02";
var FER = [[3001, "Torquímetro 40-200 Nm", "APERTO", 11, 2020, "EM USO", "conferir"], [3002, "Trena 5 m", "MEDIÇÃO", 27, 2020, "EM USO", ""], [3003, "Multímetro digital", "ELÉTRICA", 8, 2021, "EM USO", "calibrar"],
  [3004, "Relógio comparador", "MEDIÇÃO", 22, 2025, "EM USO", ""], [3005, "Micrômetro 0-25 mm", "MEDIÇÃO", 11, 2019, "EM USO", "ver gaveta"], [3006, "Lima chata 10\"", "CORTE", 3, 2023, "DESCARTADO", ""],
  [3007, "Serra manual", "CORTE", 13, 2023, "EM USO", ""], [3008, "Chave de boca 13 mm", "APERTO", 14, 2022, "EM USO", "trocar"], [3009, "Chave de boca 10 mm", "APERTO", 13, 2024, "EM USO", ""],
  [3010, "Serra manual", "CORTE", 3, 2021, "DESCARTADO", "quebrada"], [3011, "Torquímetro 40-200 Nm", "APERTO", 21, 2025, "EM USO", ""], [3012, "Chave de boca 10 mm", "APERTO", 15, 2019, "EM USO", ""]];
var CAB = ["CÓDIGO", "FERRAMENTA", "CATEGORIA", "QTD", "ANO", "SITUAÇÃO", "OBS"];
function tab(extra) { return Object.assign({ cab: ["B4:H4", CAB], vals: [["B5:H16", FER]], grade: "B5:H16" }, extra); }
function porCod(v) { var m = {}; registros(v).forEach(function (x) { m[x.l[0]] = x; }); return m; }
// todos os registros continuam com os dados da ferramenta (nada desalinhado)
function alinhado(v, cods) { var m = porCod(v); return cods.every(function (k) { var f = FER.filter(function (x) { return x[0] === k; })[0]; return m[k] && m[k].l[1] === f[1] && m[k].l[3] === f[3]; }); }
function ordem(v) { return registros(v).map(function (x) { return x.l[0]; }); }
var MAGICAS = [
  tab({ fim: 16, t: "A TABELA QUE NÃO FOGE (congelar e linhas de grade)", antes: [["ROLAR", "CABEÇALHO"], ["para baixo", "some"]], depois: [["ROLAR", "CABEÇALHO"], ["para baixo", "fica parado"]],
    ops: ["Copiou o cabeçalho a cada 20 linhas", "Exibir > Congelar Painéis com o cursor logo abaixo e à direita do que deve ficar parado", "Diminuiu o zoom"], certa: 1,
    keys: ["clique em C5", "Exibir", "Congelar Painéis", "·", "Exibir", "☐ Linhas de Grade"],
    passos: ["Congelar Painéis trava as linhas ACIMA e as colunas à ESQUERDA da célula ativa. Clique em C5 (abaixo do cabeçalho, à direita do CÓDIGO) e vá em Exibir > Congelar Painéis > Congelar Painéis.", "Role para baixo e para a direita: o cabeçalho e o CÓDIGO ficam parados. Para soltar: Exibir > Congelar Painéis > Descongelar.", "Exibir > Mostrar: desmarque Linhas de Grade para a planilha ficar com cara de relatório. Os dados não mudam."],
    tarefa: "Congele o cabeçalho e a coluna CÓDIGO (cursor em C5 > Exibir > Congelar Painéis) e desmarque as Linhas de Grade desta aba.", foco: "C5",
    confere: async function (H, ctx) { var fz = H.ws.freezePanes.getLocationOrNullObject(); fz.load("address"); H.ws.load("showGridlines"); await ctx.sync();
      if (fz.isNullObject || H.ws.showGridlines) return false; var e = sep(fz.address).end.split(":"), f = linCol(e[e.length - 1]); return f[1] === 2 && f[0] === H.linha(4); } }),
  tab({ fim: 16, t: "SELEÇÃO CONTÍNUA (Ctrl+Shift+setas)", antes: [["SELEÇÃO", "COMO"], ["a tabela toda", "?"]], depois: [["SELEÇÃO", "COMO"], ["a tabela toda", "2 toques"]],
    ops: ["Arrastou o mouse até o fim", "Ctrl+Shift+→ e Ctrl+Shift+↓: o Ctrl+seta do E01 deixando um rastro de seleção", "Shift+↓ segurado até o fim"], certa: 1,
    keys: ["Ctrl", "Shift", "→", "·", "Ctrl", "Shift", "↓"],
    passos: ["Shift+setas amplia a seleção uma célula por vez. Com Ctrl junto, a seleção vai até a borda do bloco.", "Do canto do cabeçalho: Ctrl+Shift+→ pega o cabeçalho inteiro e Ctrl+Shift+↓ estende até a última linha.", "Ctrl+Shift+End seleciona da célula atual até a última célula usada. Olhe a Contagem na barra de status."],
    tarefa: "Do B4, selecione a tabela inteira (cabeçalho e dados) com Ctrl+Shift+→ e Ctrl+Shift+↓.", foco: "B4",
    monta: async function (H) { H.ws.freezePanes.unfreeze(); H.ws.showGridlines = true; },
    confere: async function (H, ctx) { var s = await selecoes(ctx); return s.aba === ABA && s.areas.length === 1 && s.areas[0] === U().desloca("B4:H16", H.off); } }),
  tab({ fim: 16, t: "SELEÇÃO DESCONTÍNUA (Ctrl+clique ou Shift+F8)", antes: [["PEDAÇOS", "JUNTOS?"], ["começo e fim", "?"]], depois: [["PEDAÇOS", "JUNTOS?"], ["começo e fim", "sim, uma seleção"]],
    ops: ["Selecionou um, depois o outro, e somou de cabeça", "Selecionou o 1º pedaço e, segurando Ctrl, o 2º (ou Shift+F8 pelo teclado)", "Selecionou tudo do meio também"], certa: 1,
    keys: ["selecionar", "Ctrl", "+ selecionar", "·", "ou", "Shift", "F8"],
    passos: ["Seleção descontínua junta pedaços separados: selecione o primeiro e, segurando Ctrl, selecione o segundo.", "Pelo teclado: selecione o primeiro pedaço, aperte Shift + tecla F8 (Adicionar à seleção), vá até o segundo e selecione com Shift+setas. Esc encerra o modo.", "A barra de status soma os pedaços juntos: compare o começo e o fim de uma lista sem pegar o meio."],
    tarefa: "Selecione AO MESMO TEMPO a QTD das 3 primeiras ferramentas (E5:E7) e a QTD das 3 últimas (E14:E16).", foco: "E5",
    confere: async function (H, ctx) { var s = await selecoes(ctx), q = [U().desloca("E5:E7", H.off), U().desloca("E14:E16", H.off)];
      return s.aba === ABA && s.areas.length === 2 && q.every(function (a) { return s.areas.indexOf(a) >= 0; }); } }),
  tab({ fim: 17, t: "APAGAR NÃO É EXCLUIR", antes: [["AÇÃO", "A LINHA"], ["Delete", "?"], ["Ctrl+-", "?"]], depois: [["AÇÃO", "A LINHA"], ["Delete", "fica, vazia"], ["Ctrl+-", "sai do lugar"]],
    ops: ["Delete serve para os dois", "Delete APAGA o conteúdo; Ctrl+- EXCLUI a linha (as de baixo sobem)", "Excluiu só as células da situação"], certa: 1,
    keys: ["Delete", "·", "Shift", "Barra de espaços", "Ctrl", "-"],
    passos: ["Apagar (Delete): o conteúdo some e a célula continua no lugar. Excluir (Ctrl+-): a célula, linha ou coluna sai e as vizinhas ocupam o espaço.", "Para excluir uma linha: Shift+Barra de espaços seleciona a linha inteira e Ctrl+- exclui. Com várias, exclua de baixo para cima.", "Regra de ouro: excluir só UMA célula no meio de uma tabela desalinha todo o resto. Na dúvida, exclua a linha inteira."],
    tarefa: "APAGUE (Delete) as anotações da coluna OBS e EXCLUA as linhas inteiras das 2 ferramentas DESCARTADO.", foco: "H5",
    monta: async function (H) { H.r("B10:H10").format.fill.color = "#FFC7CE"; H.r("B14:H14").format.fill.color = "#FFC7CE"; },
    confere: async function (H, ctx) { var b = await bloco(H, ctx, "B5:H18"), v = b.v, o = ordem(v);
      return o.join() === FER.filter(function (x) { return x[5] !== "DESCARTADO"; }).map(function (x) { return x[0]; }).join() && registros(v).every(function (x, i) { return x.i === i && x.l[6] === ""; }) && alinhado(v, o); } }),
  tab({ fim: 18, t: "INSERIR LINHA E CADASTRAR (Ctrl+Shift++)", antes: [["CÓDIGO", "FERRAMENTA"], ["3006", "Lima"], ["3007", "Serra"]], depois: [["CÓDIGO", "FERRAMENTA"], ["3006", "Lima"], ["3020", "Serra copo"], ["3007", "Serra"]],
    ops: ["Digitou no fim da lista e deixou fora de ordem", "Selecionou a linha da 3007 e Ctrl+Shift++: entra uma linha vazia ANTES dela", "Escreveu por cima da 3007"], certa: 1,
    keys: ["Shift", "Barra de espaços", "Ctrl", "Shift", "+", "·", "Tab", "Tab", "…"],
    passos: ["Selecione a linha inteira da 3007 (Shift+Barra de espaços) e aperte Ctrl+Shift++: a linha nova entra ACIMA da selecionada.", "Cadastre andando com Tab (direita) e termine com Enter: o cursor volta ao começo da linha de baixo.", "Inserir abre espaço e empurra; colar por cima substitui. Nenhuma ferramenta pode sumir."],
    tarefa: "Insira uma linha acima da ferramenta 3007 e cadastre: 3020 · Serra copo 32 mm · CORTE · 4 · 2026 · EM USO.", foco: "B11",
    confere: async function (H, ctx) { var v = (await bloco(H, ctx, "B5:H18")).v, o = ordem(v), m = porCod(v), i = o.indexOf(3020);
      return i > 0 && o[i + 1] === 3007 && o[i - 1] === 3006 && o.length === 13 && igualT(m[3020].l[1], "Serra copo 32 mm") && m[3020].l[3] === 4 && alinhado(v, FER.map(function (x) { return x[0]; })); } }),
  tab({ fim: 16, t: "OCULTAR E REEXIBIR LINHAS (Ctrl+9)", antes: [["LINHAS", "NA TELA"], ["2019", "aparecem"], ["3004", "sumida"]], depois: [["LINHAS", "NA TELA"], ["2019", "ocultas"], ["3004", "de volta"]],
    ops: ["Excluiu as linhas de 2019", "Ctrl+9 oculta as linhas selecionadas; para reexibir, selecione as vizinhas > botão direito > Reexibir", "Pintou de branco"], certa: 1,
    keys: ["Ctrl", "clique nas linhas", "Ctrl", "9", "·", "vizinhas", "botão direito", "Reexibir"],
    passos: ["Ocultar não apaga: os dados continuam lá e entram nas contas. Repare no salto dos números das linhas.", "Selecione as linhas (Shift+Barra de espaços; para várias separadas, Ctrl+clique nos números) e Ctrl+9.", "A linha da 3004 já está oculta: selecione as linhas vizinhas (acima e abaixo dela) > botão direito > Reexibir."],
    tarefa: "Oculte as linhas das ferramentas do ANO 2019 e reexiba a linha da 3004, que está oculta.", foco: "B5",
    monta: async function (H) { H.r("B8:B8").getEntireRow().rowHidden = true; },
    confere: async function (H, ctx) { var b = await bloco(H, ctx, "B5:H16"), h = await ocultas(H.ws, ctx, b.l0, b.l0 + 11);
      return registros(b.v).length === 12 && registros(b.v).every(function (x) { return h[x.i] === (x.l[4] === 2019); }); } }),
  { fim: 13, t: "COLUNAS: EXCLUIR, INSERIR E OCULTAR", antes: [["OBS", "PREÇO", "FORNECEDOR"], ["vazia", "?", "aparece"]], depois: [["CUSTO", "PREÇO", ""], ["novo", "", "oculta"]],
    ops: ["Apagou o conteúdo da OBS e deixou a coluna vazia", "Ctrl+Barra de espaços seleciona a coluna; Ctrl+- exclui, Ctrl+Shift++ insere antes e Ctrl+0 oculta", "Arrastou as colunas com o mouse"], certa: 1,
    keys: ["Ctrl", "Barra de espaços", "Ctrl", "-", "·", "Ctrl", "Shift", "+", "·", "Ctrl", "0"],
    passos: ["Ctrl+Barra de espaços seleciona a coluna inteira. Ctrl+- exclui; Ctrl+Shift++ insere uma coluna vazia ANTES da selecionada; Ctrl+0 oculta.", "A tabela desta mágica fica à direita (a partir da coluna M) para não mexer no resumo. Chegue nela com Ctrl+→.", "Se o Ctrl+0 não funcionar no seu Windows, use botão direito no cabeçalho da coluna > Ocultar."],
    tarefa: "Na tabela da direita: exclua a coluna OBS, insira uma coluna antes de PREÇO com o título CUSTO e oculte a coluna FORNECEDOR.",
    vals: [["M4:R4", [["CÓDIGO", "FERRAMENTA", "OBS", "QTD", "FORNECEDOR", "PREÇO"]]], ["M5:R13", FER.slice(0, 9).map(function (x, i) { return [x[0], x[1], "", x[3], ["Industrial Beta", "Casa do Torno", "Ferramentas Alfa"][i % 3], 20 + i * 7]; })]], foco: "M4",
    monta: async function (H) { H.ws.getRange("M:Z").columnHidden = false; var c = H.r("M4:R4"); c.format.fill.color = "#1F3A5F"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; },
    confere: async function (H, ctx) {
      var b = await bloco(H, ctx, "M4:Z13"), h = b.v[0].map(function (x) { return U().semAcento(txt(x)).toUpperCase(); }), i = h.indexOf("CUSTO"), p = h.indexOf("PRECO"), f = h.indexOf("FORNECEDOR"), q = h.indexOf("QTD");
      if (h.indexOf("OBS") >= 0 || i < 0 || p !== i + 1 || f < 0 || q < 0 || b.v[1][q] !== FER[0][3] || b.v[9][p] !== 76) return false;
      return await colOculta(H.ws, ctx, letra(13 + f)); } },
  tab({ fim: 16, t: "MOVER SEM SOBRESCREVER (Ctrl+X)", antes: [["CÓDIGO"], ["3005"], ["3006"], ["…"], ["3012 (no fim)"]], depois: [["CÓDIGO"], ["3005"], ["3012"], ["3006"]],
    ops: ["Copiou a linha, colou por cima e apagou a original", "Ctrl+X na linha inteira e, no destino, botão direito > Inserir Células Recortadas", "Digitou tudo de novo"], certa: 1,
    keys: ["Shift", "Barra de espaços", "Ctrl", "X", "·", "botão direito", "Inserir Células Recortadas"],
    passos: ["Selecione a linha inteira da 3012 e Ctrl+X (recortar).", "Selecione a linha que vai ficar DEPOIS dela (a da 3006), botão direito no número da linha > Inserir Células Recortadas.", "Colar por cima (Ctrl+V) substitui o que estava lá. Inserir Células Recortadas abre espaço e não deixa buraco."],
    tarefa: "A ferramenta 3012 está no fim da lista. Leve a linha dela para logo abaixo da 3005, sem sobrescrever e sem deixar linha vazia.", foco: "B16",
    confere: async function (H, ctx) { var v = (await bloco(H, ctx, "B5:H17")).v; return ordem(v).join() === [3001, 3002, 3003, 3004, 3005, 3012, 3006, 3007, 3008, 3009, 3010, 3011].join() && registros(v).every(function (x, i) { return x.i === i; }) && alinhado(v, ordem(v)); } }),
  { fim: 12, t: "O MESMO VALOR EM TODAS (Ctrl+Enter) E DUAS LINHAS NUMA CÉLULA (Alt+Enter)", antes: [["MÍNIMO", "ETIQUETA"], ["?", "?"]], depois: [["MÍNIMO", "ETIQUETA"], ["5 (em todas)", "Rolamento↵6204"]],
    ops: ["Digitou 5 e copiou e colou oito vezes", "Selecionou tudo, digitou 5 e confirmou com Ctrl+Enter; Alt+Enter quebra a linha dentro da célula", "Arrastou a alça"], certa: 1,
    keys: ["selecionar", "5", "Ctrl", "Enter", "·", "Rolamento", "Alt", "Enter", "6204"],
    passos: ["Selecione C5:C12, digite 5 e confirme com Ctrl+Enter: o valor vai para todas as células selecionadas de uma vez.", "Alt+Enter cria uma nova linha DENTRO da mesma célula: escreva Rolamento, Alt+Enter, 6204 e Enter.", "Enter sozinho confirma e desce; Tab confirma e vai para a direita; Esc desiste da edição."],
    tarefa: "Preencha o MÍNIMO (C5:C12) com 5 de uma vez só e escreva em E5 a etiqueta Rolamento / 6204 em duas linhas na mesma célula.",
    vals: [["B4:C4", [["FERRAMENTA", "MÍNIMO"]]], ["B5:B12", FER.slice(0, 8).map(function (x) { return [x[1]]; })], ["E4", [["ETIQUETA"]]]], alvo: ["C5:C12", "E5"], foco: "C5",
    conf: [{ a: "C5:C12", v: 5, f: false }, { a: "E5", f: false, ok: function (r) { return String(r.values[0][0]).replace(/\r/g, "") === "Rolamento\n6204"; } }] },
  tab({ fim: 16, t: "LOCALIZAR E SUBSTITUIR (Ctrl+U)", antes: [["FERRAMENTA"], ["Chave de boca 13 mm"], ["Chave de boca 10 mm"]], depois: [["FERRAMENTA"], ["Chave combinada 13 mm"], ["Chave combinada 10 mm"]],
    ops: ["F2 em cada uma e corrigiu à mão", "Ctrl+U: Localizar o texto velho, Substituir pelo novo, Substituir tudo", "Apagou e digitou de novo"], certa: 1,
    keys: ["Ctrl", "U", "texto velho", "Tab", "texto novo", "Substituir tudo"],
    passos: ["Ctrl+L localiza; Ctrl+U substitui. Escreva o que procurar, o que pôr no lugar e clique em Substituir tudo: o Excel diz quantas trocou.", "Substituir tudo é poderoso e perigoso: troca em TODA a aba, inclusive pedaços de outras palavras. Troque o trecho mais completo possível.", "Para corrigir um só pedaço de uma célula, F2 entra nela sem apagar: Home e End vão ao início e ao fim do texto."],
    tarefa: "Toda chave do tipo \"de boca\" agora é do tipo \"combinada\". Troque o nome em todas as ferramentas de uma vez só (o nome completo da chave em Localizar).", foco: "B5",
    confere: async function (H, ctx) { var v = (await bloco(H, ctx, "C5:C16")).v.map(function (l) { return txt(l[0]); });
      return v.every(function (x, i) { return x === FER[i][1].replace("Chave de boca", "Chave combinada"); }); } })
];

// ------------------------------------------------------------------ MODO FANTASMA: o PALCO faz cada comando na planilha real, desfaz e passa a vez
function S(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
var DEMOS = [
  [S([], "Clica em C5: logo abaixo do cabeçalho e à direita do CÓDIGO.", vai("C5"), 1300),
   S(["Exibir", "Congelar Painéis"], "Exibir > Congelar Painéis: tudo ACIMA e à ESQUERDA da célula ativa fica parado.", async function (H) { H.ws.freezePanes.freezeAt(H.ws.getRange("A1:B" + H.linha(4))); }, 2000),
   S(["Exibir", "☐ Linhas de Grade"], "Exibir > Mostrar: sem linhas de grade, cara de relatório. Os dados não mudam.", async function (H) { H.ws.showGridlines = false; }, 1800),
   S(["rolar"], "Role a tabela: cabeçalho e CÓDIGO continuam à vista.", vai("H16"), 1800)],
  [S([], "Cursor no canto do cabeçalho (B4).", vai("B4"), 1000), S(["Ctrl", "Shift", "→"], "Ctrl+Shift+→: o cabeçalho inteiro, até a borda.", vai("B4:H4"), 1400),
   S(["Ctrl", "Shift", "↓"], "Ctrl+Shift+↓: estende até a última linha. A tabela toda em 2 toques.", vai("B4:H16"), 2000)],
  [S([], "Primeiro pedaço: a QTD das 3 primeiras.", vai("E5:E7"), 1400),
   S(["Ctrl", "+ selecionar"], "Segurando Ctrl (ou com Shift + tecla F8), o segundo pedaço entra junto, sem pegar o meio.", async function (H) { try { H.ws.getRanges(PALCO.motor.u.desloca("E5:E7", H.off) + "," + PALCO.motor.u.desloca("E14:E16", H.off)).select(); } catch (e) { H.r("E14:E16").select(); } }, 2400)],
  [S([], "As anotações da coluna OBS.", vai("H5:H16"), 1100), S(["Delete"], "Delete APAGA: o conteúdo some, as células ficam no lugar.", async function (H) { H.r("H5:H16").clear("Contents"); }, 1700),
   S(["Shift", "Barra de espaços"], "Linha inteira da 3010 (DESCARTADO).", vai("14:14"), 1200), S(["Ctrl", "-"], "Ctrl+- EXCLUI: a linha sai e as de baixo sobem.", async function (H) { H.r("14:14").delete("Up"); }, 1600),
   S(["Shift", "Barra", "Ctrl", "-"], "Agora a 3006. De baixo para cima, os números de cima não mudam.", async function (H) { H.r("10:10").select(); H.r("10:10").delete("Up"); }, 1800)],
  [S(["Shift", "Barra de espaços"], "Linha inteira da 3007.", vai("11:11"), 1200), S(["Ctrl", "Shift", "+"], "Ctrl+Shift++: entra uma linha vazia ACIMA.", async function (H) { H.r("11:11").insert("Down"); H.r("B11").select(); }, 1600),
   S(["3020", "Tab", "Serra copo 32 mm", "Tab", "…"], "Cadastra andando com Tab.", async function (H) { H.r("B11:G11").values = [[3020, "Serra copo 32 mm", "CORTE", 4, 2026, "EM USO"]]; H.r("G11").select(); }, 2000)],
  [S(["Ctrl", "clique nas linhas"], "Seleciona as linhas de 2019 (3005 e 3012).", vai("9:9"), 1200),
   S(["Ctrl", "9"], "Ctrl+9: ocultas. Repare no salto dos números das linhas.", async function (H) { H.r("9:9").rowHidden = true; H.r("16:16").rowHidden = true; H.r("B5").select(); }, 2000),
   S(["vizinhas", "botão direito", "Reexibir"], "A 3004 estava oculta: seleciona as vizinhas e Reexibir.", async function (H) { H.r("7:9").select(); H.r("8:8").rowHidden = false; }, 2000)],
  [S(["Ctrl", "→"], "A tabela desta aula fica à direita, a partir da coluna M.", vai("M4"), 1200),
   S(["Ctrl", "Barra", "Ctrl", "-"], "Coluna OBS inteira e Ctrl+-: a coluna sai e as outras andam para a esquerda.", async function (H) { H.ws.getRange("O:O").delete("Left"); H.ws.getRange("O:O").select(); }, 1900),
   S(["Ctrl", "Barra", "Ctrl", "Shift", "+"], "Coluna PREÇO e Ctrl+Shift++: entra uma coluna ANTES. Título CUSTO.", async function (H) { H.ws.getRange("Q:Q").insert("Right"); H.r("Q4").values = [["CUSTO"]]; H.r("Q4").select(); }, 2000),
   S(["Ctrl", "0"], "Coluna FORNECEDOR e Ctrl+0: oculta (a letra P some do cabeçalho).", async function (H) { H.ws.getRange("P:P").columnHidden = true; H.r("M4").select(); }, 1900)],
  [S(["Shift", "Barra", "Ctrl", "X"], "Linha inteira da 3012 e Ctrl+X (recortar).", vai("16:16"), 1500),
   S(["botão direito", "Inserir Células Recortadas"], "Na linha da 3006: Inserir Células Recortadas. Abre espaço, não sobrescreve.", async function (H) { H.r("10:10").insert("Down"); H.r("10:10").copyFrom(H.r("17:17")); H.r("17:17").delete("Up"); H.r("10:10").select(); }, 2400)],
  [S(["selecionar"], "Seleciona o MÍNIMO inteiro.", vai("C5:C12"), 1100), S(["5", "Ctrl", "Enter"], "Digita 5 e Ctrl+Enter: vai para todas de uma vez.", async function (H) { H.r("C5:C12").values = [[5], [5], [5], [5], [5], [5], [5], [5]]; }, 1700),
   S(["Rolamento", "Alt", "Enter", "6204"], "Alt+Enter quebra a linha DENTRO da célula.", async function (H) { var c = H.r("E5"); c.values = [["Rolamento\n6204"]]; c.format.wrapText = true; c.select(); }, 2000)],
  [S(["Ctrl", "U"], "Ctrl+U abre Substituir.", vai("C5:C16"), 1300),
   S(["texto velho", "Tab", "texto novo", "Substituir tudo"], "Substituir tudo: o Excel troca em todas as células e diz quantas trocou.", async function (H) { H.r("C5:C16").replaceAll("Chave de boca", "Chave combinada", {}); }, 2400)]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 2, aba: ABA, titulo: "ARRUMAR <span>SEM BAGUNÇAR</span>", resumo: "ARRUMAR SEM BAGUNÇAR · seu resumo de seleção, estrutura e edição", magicas: MAGICAS, proxima: "a Pista de Atalhos 1 (rodada 2)" };

var PERG = ["Qual a diferença entre APAGAR (Delete) e EXCLUIR (Ctrl+-)? Dê um exemplo em que confundir os dois estraga a planilha.",
  "Na Maratona, que ordem você fez primeiro e por quê? Faria em outra sequência agora?",
  "Quando você ocultou uma coluna, os dados sumiram? Como você sabe?",
  "Pense numa planilha do seu trabalho ou da sua vida: o que você congelaria e o que ocultaria para ela ficar mais fácil de ler?"];

function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>02</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
var extras = {};
function extra(arq, titulo) {
  return usa(function (M, c) {
    if (extras[arq]) { extras[arq](c); return; }
    R.innerHTML = PALCO.topo(titulo) + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/" + arq + "?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { extras[arq] = new Function("PALCO", js)(PALCO); extras[arq](c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  });
}
if (PALCO.teste) PALCO.teste.e02 = { CMD: CMD, PA: PA };

PALCO.modulos[2] = {
  etapas: [
    { id: "aquec1", ic: "🏁", t: "Aquecimento · Pista de Atalhos 1 (rodada 1)", d: "10 abas, 10 obstáculos de navegação, seleção e estrutura, com as teclas à vista: o seu primeiro recorde", min: 15, abrir: function (c) { pistaAtalhos(c, "aquec1", 1); } },
    { id: "comando", ic: "🧰", t: "Arrumar sem bagunçar", d: "10 mágicas: congelar, selecionar, apagar x excluir, inserir, ocultar, colunas, mover, Ctrl+Enter, Alt+Enter e substituir", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "aquec2", ic: "🔥", t: "Pista de Atalhos 1 (rodada 2)", d: "a mesma pista com números novos, sem as teclas: quantas vezes mais rápido?", min: 10, abrir: function (c) { pistaAtalhos(c, "aquec2", 2); } },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Estrutura e edição", d: "24 obstáculos, 3 por estação (as ordens da ferramentaria)", min: 45, abrir: usa(function (M, c) { M.pista(c, "e02_pista.js"); }) },
    { id: "desafio", ic: "🏃", t: "Desafio MARATONA DE MANIPULAÇÃO", d: "20 ordens de serviço contra o relógio: o cadastro do RH da Suzano Peças precisa estar pronto antes da auditoria", min: 50, abrir: extra("e02_maratona.js", "MARATONA DE <span>MANIPULAÇÃO</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) }]
};
