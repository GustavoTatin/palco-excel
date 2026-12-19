// PALCO EXCEL · Encontro 01 · Desafio CAÇA AO TESOURO (o mapa do pirata Barba-Ruiva)
// Conteúdo do desafio original da E01 (pasta DESAFIOS\Autorais), agora com mapa sorteado por aluno, conferência ao vivo e espelho no painel.
// 5 níveis × 10 jogos + 3 bônus. Mapa na aba MAPA E01; respostas na coluna verde da aba CASO E01 (Ctrl+Page Up / Down entre as duas).
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt, N = PALCO.e01;
var CASO = "CASO E01", MAPA = "MAPA E01", DURACAO = 50 * 60; // 50 min no relógio + 10 de leitura = os 60 min da etapa
var PONTOS = [4, 4, 6, 6, 8], PBONUS = 20, CUSTO_PISTA = 2;
var NIVEIS = [
  { nome: "AS TRILHAS", dif: "Fácil", at: "Ctrl+↓", alvo: "Coluna", regra: "Nas colunas A, C, E, G... do MAPA há trilhas de números com buracos no meio. Partindo da linha 1, desça com Ctrl+↓ (cada toque salta para o fim do trecho ou para o começo do próximo). Qual é o ÚLTIMO número da coluna indicada?",
    papagaio: "Quando o Ctrl+↓ para, você está no fim de um trecho ou no começo do próximo? Como ter certeza de que chegou ao fim da trilha de verdade, e não só de um pedaço?" },
  { nome: "A NEBLINA", dif: "Fácil", at: "F5", alvo: "Célula", regra: "No canto de baixo do MAPA há uma neblina: um bloco cinza-azulado com 3.200 números. Procurar rolando é perda de tempo. Use Ir para (tecla F5) ou a Caixa de Nome: digite o endereço e Enter. Qual é o número da célula indicada?",
    papagaio: "Você já sabe o endereço. Precisa procurar? Onde fica o lugar em que se digita um endereço para ir direto?" },
  { nome: "AS ILHAS DE AREIA", dif: "Médio", at: "Ctrl+Shift+setas", alvo: "Canto da ilha", regra: "Entre as colunas X e AX há ilhas de areia: blocos retangulares de números, sem buracos. Vá ao canto de cima à esquerda (F5) e selecione a ilha com Ctrl+Shift+→ e depois Ctrl+Shift+↓. A barra de status mostra a SOMA. Qual é a soma da ilha?",
    papagaio: "Depois do Ctrl+Shift+→ a seleção tem uma linha só. Que tecla estende a seleção para baixo sem perder a largura? E a Soma aparece onde?" },
  { nome: "AS PALAVRAS PERDIDAS", dif: "Médio", at: "Ctrl+L", alvo: "Palavra", regra: "Palavras de pirata se perderam no meio do mapa; cada uma aparece uma única vez na aba MAPA E01. Com o MAPA aberto, use Localizar (Ctrl+L), digite a palavra e Localizar próxima. A Caixa de Nome mostra o endereço. Em qual LINHA está a palavra?",
    papagaio: "O Localizar leva o cursor até a palavra. Em que parte da janela o Excel mostra o endereço da célula ativa? A linha é a letra ou o número?" },
  { nome: "AS ILHAS VERDES", dif: "Difícil", at: "Ctrl+T", alvo: "Canto da ilha", regra: "As ilhas verdes têm buracos: células vazias no meio. Ctrl+Shift+setas param no caminho. Clique em qualquer célula da ilha e selecione a região atual com Ctrl+T (ou Ctrl+Shift+Barra de espaço). A barra mostra a Contagem. Quantas células PREENCHIDAS tem a ilha?",
    papagaio: "Por que o Ctrl+Shift+↓ parou no meio da ilha? Existe um atalho que seleciona tudo o que está grudado na célula ativa, com buracos e tudo?" }];
var BONUS = [
  "Quantas células do MAPA contêm EXATAMENTE a palavra OURO? Cuidado: TESOURO e OUROS não valem. Dica: Ctrl+L > Opções > Coincidir conteúdo da célula inteira > Localizar tudo.",
  "Qual é a LINHA da última célula usada do MAPA? Dica: Ctrl+End.",
  "Qual é o MAIOR número da neblina (BA1201:BH1600)? Dica: botão direito na barra de status e ligue o Máximo."];
var PALAVRAS = ["ÂNCORA", "PAPAGAIO", "BÚSSOLA", "CANHÃO", "GAIVOTA", "LUNETA", "TIMÃO", "MASTRO", "CORAL", "POLVO", "SEREIA", "GALEÃO", "CORSÁRIO", "ESCORBUTO", "MAREJADA"];

// ------------------------------------------------------------------ o mundo (sorteado por aluno)
function mundo(usuario) {
  var r = N.rng(N.semente(usuario + "|tesouro1")), nr = function (a, b) { return N.inteiro(r, a, b); };
  var M = {}, W = { cels: M, ilhas: [], jogos: [[], [], [], [], []], bonus: [] };
  function put(l, c, v) { M[l + "," + c] = v; }
  function get(l, c) { return M[l + "," + c]; }
  // trilhas: colunas A, C, ..., U
  var trilhas = [];
  for (var k = 0; k < 11; k++) {
    var c = 1 + 2 * k, l = 1, fim = nr(700, 860), ult = null;
    while (l <= fim) { var t = nr(5, 34); for (var i = 0; i < t && l <= fim; i++, l++) { ult = nr(10, 99); put(l, c, ult); } l += nr(4, 38); }
    trilhas.push([N.letra(c), ult]);
  }
  // neblina BA1201:BH1600
  var maxN = 0, topo = nr(930, 998);
  for (var l2 = 1201; l2 <= 1600; l2++) for (var c2 = 53; c2 <= 60; c2++) { var v = nr(100, topo); put(l2, c2, v); if (v > maxN) maxN = v; }
  // ilhas (X..AX = colunas 24..50, linhas 1..1180), 11 de areia e 11 verdes, com margem de 2 células
  var ocup = {};
  function livre(l, c, h, w) { for (var i = l - 2; i < l + h + 2; i++) for (var j = c - 2; j < c + w + 2; j++) if (ocup[i + "," + j]) return false; return true; }
  function marca(l, c, h, w) { for (var i = l; i < l + h; i++) for (var j = c; j < c + w; j++) ocup[i + "," + j] = 1; }
  for (var n = 0; n < 22; n++) {
    var verde = n % 2 === 1, h, w, l3, c3, tent = 0;
    do { h = nr(6, 40); w = nr(3, 7); l3 = nr(1, 1180 - h); c3 = nr(24, 51 - w); tent++; } while (!livre(l3, c3, h, w) && tent < 5000);
    marca(l3, c3, h, w);
    var somaI = 0, cheias = 0;
    for (var i2 = 0; i2 < h; i2++) for (var j2 = 0; j2 < w; j2++) {
      var buraco = verde && i2 > 0 && i2 < h - 1 && j2 > 0 && j2 < w - 1 && r() < 0.22;
      if (buraco) continue;
      var x = verde ? nr(1, 9) : nr(1, 99); put(l3 + i2, c3 + j2, x); somaI += x; cheias++;
    }
    W.ilhas.push({ verde: verde, l: l3, c: c3, h: h, w: w, canto: N.letra(c3) + l3, soma: somaI, cheias: cheias });
  }
  // palavras únicas e iscas de OURO (colunas W..AX = 23..50, longe das ilhas e umas das outras)
  function pontoLivre() {
    for (var t = 0; t < 20000; t++) {
      var l = nr(2, 1600), c = nr(23, 50); if (!livre(l, c, 1, 1)) continue;
      marca(l, c, 1, 1); return [l, c];
    }
    return null;
  }
  var pal = [], ouro = 0;
  PALAVRAS.slice(0, 11).forEach(function (p) { var q = pontoLivre(); put(q[0], q[1], p); pal.push([p, q[0]]); });
  var iscas = [["OURO", nr(34, 46)], ["TESOURO", nr(14, 20)], ["OUROS", nr(10, 15)]];
  iscas.forEach(function (x) { for (var i = 0; i < x[1]; i++) { var q = pontoLivre(); if (q) { put(q[0], q[1], x[0]); if (x[0] === "OURO") ouro++; } } });
  // fim do mapa
  var fimL = nr(1612, 1694); put(fimL, 62, "FIM DO MAPA");
  W.fimL = fimL;
  // jogos (o primeiro de cada nível vira EXEMPLO)
  W.jogos[0] = trilhas.map(function (t) { return { alvo: t[0], resp: t[1] }; });
  var neb = []; for (var i3 = 0; i3 < 11; i3++) { var l4 = nr(1201, 1600), c4 = nr(53, 60); neb.push({ alvo: N.letra(c4) + l4, resp: get(l4, c4) }); }
  W.jogos[1] = neb;
  W.jogos[2] = W.ilhas.filter(function (x) { return !x.verde; }).map(function (x) { return { alvo: x.canto, resp: x.soma }; });
  W.jogos[3] = pal.map(function (p) { return { alvo: p[0], resp: p[1] }; });
  W.jogos[4] = W.ilhas.filter(function (x) { return x.verde; }).map(function (x) { return { alvo: x.canto, resp: x.cheias }; });
  W.bonus = [ouro, fimL, maxN];
  var LARG = [20, 20, 200, 20, 20];
  W.dicas = W.jogos.map(function (J, n) { return J.slice(1, 4).map(function (j) { var lo = Math.max(0, j.resp - nr(1, LARG[n] - 1)); return [lo, lo + LARG[n]]; }); });
  return W;
}

// ------------------------------------------------------------------ montagem das abas
// aba CASO: cada nível é um cartão (cabeçalho, regra, exemplo e dicas) com os 10 jogos na horizontal: ALVO, RESPOSTA (verde) e ✔/✖
var COLS = ["C", "D", "E", "F", "G", "H", "I", "J", "K", "L"], TOPO = 6, PASSO = 8;
function layout() { // { n, j, linha (da resposta), col }; o status fica na linha de baixo
  var L = [];
  NIVEIS.forEach(function (Nv, n) { var r = TOPO + n * PASSO; for (var j = 1; j <= 10; j++) L.push({ n: n, j: j, linha: r + 4, col: COLS[j - 1] }); });
  var rb = TOPO + 5 * PASSO + 1; for (var b = 0; b < 3; b++) L.push({ n: 5, j: b + 1, linha: rb + b * 2, col: "K" });
  return L;
}
var LAY = layout();
function bordas(rg, cor) { ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { try { var x = rg.format.borders.getItem(b); x.style = "Continuous"; x.color = cor || "#C9D3E0"; } catch (e) {} }); }
async function monta(W, aviso) {
  await Excel.run(async function (ctx) {
    var wb = ctx.workbook.worksheets;
    for (var nome of [MAPA, CASO]) { var v = wb.getItemOrNullObject(nome); await ctx.sync(); if (!v.isNullObject) { v.delete(); await ctx.sync(); } }
    var cs = wb.add(CASO), mp = wb.add(MAPA); await ctx.sync();
    // ---------------- MAPA
    aviso("Desenhando o mapa (1/3)...");
    var ULT = W.fimL, LIN = [];
    for (var l = 1; l <= ULT; l++) { var row = []; for (var c = 1; c <= 62; c++) { var v2 = W.cels[l + "," + c]; row.push(v2 == null ? "" : v2); } LIN.push(row); }
    for (var a = 0; a < LIN.length; a += 400) { mp.getRange("A" + (a + 1) + ":BJ" + Math.min(ULT, a + 400)).values = LIN.slice(a, a + 400); await ctx.sync(); aviso("Desenhando o mapa (" + Math.min(100, Math.round((a + 400) / ULT * 100)) + "%)..."); }
    mp.getRange("A:BJ").format.columnWidth = 34; mp.getRange("A1:BJ" + ULT).format.horizontalAlignment = "Center"; mp.getRange("A1:BJ" + ULT).format.font.size = 9;
    var cf = mp.getRange("A1:U1000").conditionalFormats.add(Excel.ConditionalFormatType.custom);
    cf.custom.rule.formula = "=AND(ISNUMBER(A1),MOD(COLUMN(),2)=1)"; cf.custom.format.fill.color = "#BDD7EE"; cf.custom.format.font.color = "#1F4E79";
    var cw = mp.getRange("W1:AX1600").conditionalFormats.add(Excel.ConditionalFormatType.custom);
    cw.custom.rule.formula = "=ISTEXT(W1)"; cw.custom.format.font.color = "#7A1F2B"; cw.custom.format.font.bold = true;
    W.ilhas.forEach(function (x) { mp.getRange(N.letra(x.c) + x.l + ":" + N.letra(x.c + x.w - 1) + (x.l + x.h - 1)).format.fill.color = x.verde ? "#E2EFDA" : "#FCE4B6"; });
    mp.getRange("BA1201:BH1600").format.fill.color = "#D9E1F2";
    var fimC = mp.getRange("BJ" + ULT); fimC.format.font.bold = true; fimC.format.fill.color = "#7A1F2B"; fimC.format.font.color = "#FFFFFF";
    await ctx.sync();
    // ---------------- CASO (cartões por nível)
    aviso("Escrevendo o caso (2/3)...");
    cs.showGridlines = false; cs.tabColor = "#7A1F2B";
    cs.getRange("A:A").format.columnWidth = 12; cs.getRange("B:B").format.columnWidth = 92; cs.getRange("C:L").format.columnWidth = 66; cs.getRange("M:M").format.columnWidth = 12;
    var t = cs.getRange("B1:L1"); t.merge(); t.getCell(0, 0).values = [["🏴‍☠️  CAÇA AO TESOURO  ·  o mapa do pirata Barba-Ruiva"]];
    var tb = cs.getRange("B1:L3"); tb.format.fill.color = "#14202E"; t.format.font.size = 20; t.format.font.bold = true; t.format.font.color = "#D9A441"; t.format.rowHeight = 38; t.format.verticalAlignment = "Center";
    var hi = cs.getRange("B2:L2"); hi.merge(); hi.getCell(0, 0).values = [["Mais de 1.600 linhas de trilhas, ilhas, palavras perdidas e neblina na aba MAPA E01. Navegue como um capitão: só com o teclado. O mouse afunda o navio."]];
    hi.format.font.color = "#F3E9D2"; hi.format.wrapText = true; hi.format.rowHeight = 32; hi.format.verticalAlignment = "Center";
    var co = cs.getRange("B3:L3"); co.merge(); co.getCell(0, 0).values = [["⌨  Ctrl+Page Down → MAPA   ·   Ctrl+Page Up → volta aqui   ·   digite só números inteiros na linha verde   ·   ✔ certo   ✖ tente de novo"]];
    co.format.font.color = "#9FE3D2"; co.format.font.size = 10; co.format.rowHeight = 22; co.format.verticalAlignment = "Center";
    var COR = ["#1F4E79", "#4A5D7E", "#B5651D", "#7A1F2B", "#4F6228"], CLARO = ["#DCE8F4", "#E3E8F0", "#F8E9D8", "#F4E1E4", "#E6EDDA"], ICO = ["⚓", "🌫", "🏝", "🔎", "🌴"];
    NIVEIS.forEach(function (Nv, n) {
      var r = TOPO + n * PASSO, ex = W.jogos[n][0];
      var h = cs.getRange("B" + r + ":L" + r); h.format.fill.color = COR[n]; h.format.font.color = "#FFFFFF"; h.format.font.bold = true; h.format.rowHeight = 26; h.format.verticalAlignment = "Center";
      var h1 = cs.getRange("B" + r + ":I" + r); h1.merge(); h1.getCell(0, 0).values = [[ICO[n] + "  NÍVEL " + (n + 1) + " · " + Nv.nome]]; h1.format.font.size = 13;
      var h2 = cs.getRange("J" + r + ":L" + r); h2.merge(); h2.getCell(0, 0).values = [[Nv.dif + " · " + Nv.at + " · " + PONTOS[n] + " pts"]]; h2.format.horizontalAlignment = "Right"; h2.format.font.size = 10;
      var rg = cs.getRange("B" + (r + 1) + ":L" + (r + 1)); rg.merge(); rg.getCell(0, 0).values = [[Nv.regra]]; rg.format.wrapText = true; rg.format.rowHeight = 46; rg.format.verticalAlignment = "Center"; rg.format.fill.color = CLARO[n]; rg.format.font.size = 10;
      var e1 = cs.getRange("B" + (r + 2) + ":F" + (r + 2)); e1.merge();
      e1.getCell(0, 0).values = [["★ Exemplo: " + (n === 0 ? "coluna " + ex.alvo + " → último número " + ex.resp : n === 1 ? ex.alvo + " → " + ex.resp : n === 2 ? "ilha em " + ex.alvo + " → soma " + ex.resp : n === 3 ? ex.alvo + " → linha " + ex.resp : "ilha em " + ex.alvo + " → " + ex.resp + " preenchidas")]];
      e1.format.font.bold = true; e1.format.font.color = "#4F6228"; e1.format.font.size = 10;
      var d1 = cs.getRange("G" + (r + 2) + ":L" + (r + 2)); d1.merge();
      d1.getCell(0, 0).values = [["Dicas: " + W.dicas[n].map(function (d, i) { return "J" + (i + 1) + " " + d[0] + "–" + d[1]; }).join("  ·  ")]]; d1.format.font.italic = true; d1.format.font.color = "#7F7F7F"; d1.format.font.size = 9; d1.format.horizontalAlignment = "Right";
      cs.getRange("B" + (r + 2) + ":L" + (r + 2)).format.rowHeight = 20; cs.getRange("B" + (r + 2) + ":L" + (r + 2)).format.verticalAlignment = "Center";
      var lb = cs.getRange("B" + (r + 3) + ":B" + (r + 5)); lb.values = [[Nv.alvo.toUpperCase()], ["RESPOSTA ✍"], [""]]; lb.format.font.bold = true; lb.format.font.size = 9; lb.format.font.color = COR[n];
      var al = cs.getRange("C" + (r + 3) + ":L" + (r + 3)); al.values = [W.jogos[n].slice(1).map(function (x) { return x.alvo; })];
      al.format.fill.color = CLARO[n]; al.format.font.bold = true; al.format.font.color = COR[n];
      var rs = cs.getRange("C" + (r + 4) + ":L" + (r + 4)); rs.format.fill.color = "#C6EFCE"; rs.format.font.bold = true; rs.format.font.size = 12; rs.format.rowHeight = 24;
      cs.getRange("C" + (r + 5) + ":L" + (r + 5)).format.font.size = 11;
      cs.getRange("C" + (r + 3) + ":L" + (r + 5)).format.horizontalAlignment = "Center"; cs.getRange("B" + (r + 3) + ":L" + (r + 5)).format.verticalAlignment = "Center";
      ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideVertical"].forEach(function (b) { var x = cs.getRange("C" + (r + 3) + ":L" + (r + 4)).format.borders.getItem(b); x.style = "Continuous"; x.color = "#FFFFFF"; x.weight = "Thick"; });
      var cx = cs.getRange("B" + r + ":L" + (r + 5)); ["EdgeLeft", "EdgeRight", "EdgeBottom"].forEach(function (b) { var x = cx.format.borders.getItem(b); x.style = "Continuous"; x.color = COR[n]; });
    });
    var rb = TOPO + 5 * PASSO, bh = cs.getRange("B" + rb + ":L" + rb); bh.merge(); bh.getCell(0, 0).values = [["☠  SEGREDO DO MAPA · 3 bônus · " + PBONUS + " pontos cada · respondem a qualquer momento"]];
    bh.format.fill.color = "#D9A441"; bh.format.font.color = "#14202E"; bh.format.font.bold = true; bh.format.font.size = 13; bh.format.rowHeight = 26; bh.format.verticalAlignment = "Center";
    BONUS.forEach(function (q, i) {
      var r = rb + 1 + i * 2;
      cs.getRange("B" + r).values = [["BÔNUS " + (i + 1)]]; cs.getRange("B" + r).format.font.bold = true; cs.getRange("B" + r).format.font.color = "#8A5F10";
      var qq = cs.getRange("C" + r + ":J" + r); qq.merge(); qq.getCell(0, 0).values = [[q]]; qq.format.wrapText = true; qq.format.font.size = 10;
      cs.getRange("B" + r + ":L" + r).format.rowHeight = 44; cs.getRange("B" + r + ":L" + r).format.verticalAlignment = "Center"; cs.getRange("B" + r + ":L" + r).format.fill.color = "#FFF6DE";
      var a = cs.getRange("K" + r); a.format.fill.color = "#C6EFCE"; a.format.font.bold = true; a.format.font.size = 12; a.format.horizontalAlignment = "Center";
      ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = a.format.borders.getItem(b); x.style = "Continuous"; x.color = "#FFFFFF"; x.weight = "Thick"; });
      cs.getRange("L" + r).format.horizontalAlignment = "Center";
    });
    hi.format.fill.color = "#14202E"; co.format.fill.color = "#14202E";
    try { cs.freezePanes.freezeRows(3); } catch (e) {}
    cs.activate(); cs.getRange(LAY[0].col + LAY[0].linha).select();
    aviso("Pronto (3/3).");
    await ctx.sync();
  });
}

// ------------------------------------------------------------------ painel
var CSS = ".tz-mapa{width:100%;display:block;border-radius:12px;background:radial-gradient(ellipse at 50% 40%,#1F5C7A,#0B2A3C);border:2px solid #8C6239}" +
  ".tz-ilha{transition:fill .6s}.tz-niv{display:grid;grid-template-columns:auto 1fr auto auto;gap:4px 8px;align-items:center;font-size:12px;margin-top:10px}" +
  ".tz-niv .b{height:8px;border-radius:4px;background:var(--azul);overflow:hidden}.tz-niv .b i{display:block;height:100%;background:linear-gradient(90deg,#B8733A,#F0B84A);transition:width .5s}" +
  ".tz-niv button{flex:0;padding:3px 7px;font-size:11px;min-width:0}.tz-med{font-size:13px;text-align:center;margin-top:8px}.tz-pap{font-size:12px;border-left:4px solid #6DBE5C;padding:6px 8px;margin-top:8px;background:rgba(109,190,92,.12)}";
function injeta() { if (!document.getElementById("tzcss")) { var s = document.createElement("style"); s.id = "tzcss"; s.textContent = CSS; document.head.appendChild(s); } }
var ILHAS_SVG = [[52, 112, "1"], [118, 58, "2"], [186, 118, "3"], [246, 62, "4"], [300, 128, "5"]];
function mapaSVG() {
  var caminho = "M30 140 " + ILHAS_SVG.map(function (p) { return "L" + p[0] + " " + p[1]; }).join(" ") + " L338 40";
  return '<svg class="tz-mapa" viewBox="0 0 360 170" aria-label="Mapa do tesouro">' +
    '<path d="' + caminho + '" fill="none" stroke="#F3E9D2" stroke-width="2" stroke-dasharray="4 6" opacity=".45"/>' +
    '<path id="tzRota" d="' + caminho + '" fill="none" stroke="#F0B84A" stroke-width="3" stroke-dasharray="4 6" pathLength="100" style="stroke-dashoffset:0;clip-path:inset(0 100% 0 0);transition:clip-path 1s"/>' +
    ILHAS_SVG.map(function (p, i) {
      return '<g><ellipse class="tz-ilha" id="tzI' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" rx="26" ry="15" fill="#6B5A3E" stroke="#1B1B1B" stroke-width="2"/>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#F3E9D2">' + p[2] + "</text>" +
        '<text id="tzT' + i + '" x="' + p[0] + '" y="' + (p[1] + 30) + '" text-anchor="middle" font-size="10" fill="#F3E9D2">0/10</text></g>';
    }).join("") +
    '<g id="tzBau" opacity=".35"><rect x="322" y="26" width="30" height="20" rx="3" fill="#8C6239" stroke="#1B1B1B" stroke-width="2"/><rect x="322" y="20" width="30" height="9" rx="4" fill="#A9743F" stroke="#1B1B1B" stroke-width="2"/>' +
    '<circle cx="337" cy="33" r="3" fill="#F0B84A"/><text id="tzTB" x="337" y="62" text-anchor="middle" font-size="10" fill="#F3E9D2">☠ 0/3</text></g>' +
    '<text x="12" y="160" font-size="11" fill="#F3E9D2" opacity=".7">⚓ partida</text></svg>';
}
function medalha(st) {
  var c = st.niv.map(function (x) { return x === 10; });
  if (c[0] && c[1] && c[2] && c[3] && c[4] && st.bon === 3) return [3, "🥇 Ouro · Excelente"];
  if (c[0] && c[1] && c[2] && c[3]) return [2, "🥈 Prata · Desejável"];
  if (c[0] && c[1]) return [1, "🥉 Bronze · Crítica cumprida"];
  return [0, "Latão · complete os níveis 1 e 2 (meta crítica)"];
}

// ------------------------------------------------------------------ arsenal: os atalhos da caça, animados numa mini planilha
// Cada demonstração repete o atalho do nível na mini planilha: o cursor, a seleção e a barra de status fazem o que o Excel faz.
var AR_CSS = ".ar-palco{background:radial-gradient(ellipse at 50% 30%,#1F5C7A,#0B2A3C);border:2px solid #8C6239;border-radius:14px;padding:12px;position:relative;overflow:hidden}" +
  ".ar-vid{width:100%;border-radius:10px;display:block;margin-bottom:10px;background:#000}" +
  ".ar-cab{display:flex;align-items:center;gap:8px;margin-bottom:8px}.ar-num{background:#F0B84A;color:#1B1B1B;font-weight:800;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;flex:0 0 26px}" +
  ".ar-tit{font-weight:800;color:#F3E9D2;letter-spacing:1px}.ar-sub{font-size:12px;color:#F3E9D2;opacity:.85;min-height:32px;margin-bottom:8px}" +
  ".ar-nome{display:flex;gap:6px;align-items:center;font:12px Consolas,monospace;margin-bottom:6px}.ar-nome b{background:#F3E9D2;color:#1B1B1B;padding:2px 8px;border-radius:4px;min-width:54px;text-align:center;transition:background .3s}" +
  ".ar-nome b.pisca{background:#F0B84A}.ar-f5{background:#F3E9D2;color:#1B1B1B;border-radius:6px;padding:2px 8px;font:12px Consolas,monospace;opacity:0;transition:opacity .3s}.ar-f5.v{opacity:1}" +
  ".ar-grade{display:grid;gap:2px;background:rgba(243,233,210,.12);padding:2px;border-radius:6px;position:relative}" +
  ".ar-c{height:20px;border-radius:2px;background:rgba(11,42,60,.75);font:10px Consolas,monospace;color:#F3E9D2;display:flex;align-items:center;justify-content:center;transition:background .35s,box-shadow .35s}" +
  ".ar-c.ch{background:#6B5A3E}.ar-c.vd{background:#3E7A3A}.ar-c.sel{background:rgba(46,158,91,.75);box-shadow:inset 0 0 0 1px #8FE3A8}.ar-c.cur{box-shadow:inset 0 0 0 3px #F0B84A,0 0 10px #F0B84A;z-index:2}" +
  ".ar-c.alvo{animation:arAlvo 1s infinite alternate}@keyframes arAlvo{to{background:#B8733A}}" +
  ".ar-st{display:flex;gap:10px;justify-content:flex-end;font:11px Consolas,monospace;color:#F3E9D2;background:rgba(0,0,0,.35);border-radius:4px;padding:4px 8px;margin-top:6px;min-height:15px}" +
  ".ar-st span{opacity:0;transition:opacity .4s}.ar-st span.v{opacity:1;color:#F0B84A}" +
  ".ar-keys{display:flex;gap:6px;justify-content:center;align-items:center;margin-top:10px;min-height:40px}" +
  ".ar-k{background:linear-gradient(#FFF8E7,#E9DCC0);color:#1B1B1B;border-radius:7px;padding:6px 12px;font-weight:800;font-size:15px;box-shadow:0 4px 0 #8C6239;transition:transform .12s,box-shadow .12s,background .12s;min-width:22px;text-align:center}" +
  ".ar-k.dn{transform:translateY(4px);box-shadow:0 0 0 #8C6239;background:#F0B84A}.ar-mais{color:#F3E9D2;font-weight:800}" +
  ".ar-pts{display:flex;gap:6px;justify-content:center;margin-top:10px}.ar-pts i{width:9px;height:9px;border-radius:50%;background:rgba(243,233,210,.3);cursor:pointer}.ar-pts i.on{background:#F0B84A}" +
  ".ar-lupa{position:absolute;font-size:22px;transition:left .5s,top .5s;pointer-events:none;z-index:3}";

var AR_C = 6, AR_L = 10;
function arCel(l, c) { return l * AR_C + c; }
function arBloco(l1, c1, l2, c2, tipo, buracos) {
  var o = {}; for (var l = l1; l <= l2; l++) for (var c = c1; c <= c2; c++) o[arCel(l, c)] = tipo;
  (buracos || []).forEach(function (p) { delete o[arCel(p[0], p[1])]; }); return o;
}
function arJunta() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
function arEnd(l, c) { return String.fromCharCode(65 + c) + (l + 1); }

// passo: { k: teclas apertadas, cur: [l,c], sel: [l1,c1,l2,c2], f5: "E9", st: true, lupa: [l,c], txt: legenda, ms }
var ARSENAL = [
  { tit: "AS TRILHAS · Ctrl+↓", sub: "Cada toque salta até a borda do trecho. Tem buraco? O próximo toque pula para o começo do trecho seguinte.",
    cel: arJunta(arBloco(0, 1, 2, 1, "ch"), arBloco(5, 1, 7, 1, "ch"), arBloco(9, 1, 9, 1, "ch")),
    passos: [{ cur: [0, 1] }, { k: ["Ctrl", "↓"], cur: [2, 1], txt: "Fim do trecho." }, { k: ["Ctrl", "↓"], cur: [5, 1], txt: "Começo do próximo trecho." },
      { k: ["Ctrl", "↓"], cur: [7, 1], txt: "Fim de novo." }, { k: ["Ctrl", "↓"], cur: [9, 1], txt: "O último número da trilha!" }] },
  { tit: "A NEBLINA · tecla F5", sub: "Sabe o endereço? Não procure. F5 (ou a Caixa de Nome), digite o endereço e Enter: o cursor vai direto.",
    cel: arBloco(4, 0, 9, 5, "nb"),
    passos: [{ cur: [0, 0] }, { k: ["F5"], cur: [0, 0], f5: "E9", txt: "Ir para: E9" }, { k: ["Enter"], cur: [8, 4], alvo: [8, 4], txt: "Chegou, sem rolar." }] },
  { tit: "AS ILHAS DE AREIA · Ctrl+Shift+setas", sub: "Do canto da ilha, Ctrl+Shift+→ estende até a borda; Ctrl+Shift+↓ desce até o fim. A barra de status faz a conta.",
    cel: arBloco(2, 1, 6, 4, "ch"),
    passos: [{ cur: [2, 1] }, { k: ["Ctrl", "Shift", "→"], cur: [2, 1], sel: [2, 1, 2, 4], txt: "A primeira linha da ilha." },
      { k: ["Ctrl", "Shift", "↓"], cur: [2, 1], sel: [2, 1, 6, 4], st: true, txt: "A ilha inteira. Olhe a barra de status!" }] },
  { tit: "AS PALAVRAS PERDIDAS · Ctrl+L", sub: "Localizar: digite a palavra e Localizar próxima. A Caixa de Nome mostra o endereço.",
    cel: arJunta(arBloco(0, 0, 9, 5, "lt")), letras: true,
    passos: [{ cur: [0, 0] }, { k: ["Ctrl", "L"], cur: [0, 0], f5: "LUNETA", lupa: [0, 0], txt: "Localizar: LUNETA" },
      { k: ["Enter"], cur: [6, 3], lupa: [6, 3], alvo: [6, 3], txt: "Achou: linha 7." }] },
  { tit: "AS ILHAS VERDES · Ctrl+T", sub: "Ilha com buracos: Ctrl+Shift+↓ para no buraco. Ctrl+T seleciona a região atual inteira, com buracos e tudo.",
    cel: arBloco(1, 1, 7, 4, "vd", [[3, 2], [5, 3], [2, 4]]),
    passos: [{ cur: [1, 2] }, { k: ["Ctrl", "Shift", "↓"], cur: [1, 2], sel: [1, 2, 2, 2], txt: "Parou no buraco." },
      { k: ["Ctrl", "T"], cur: [1, 2], sel: [1, 1, 7, 4], st: true, txt: "A ilha toda de uma vez (ou Ctrl+Shift+Barra de espaço)." }] },
  { tit: "BÔNUS · Ctrl+End", sub: "Ctrl+End leva à última célula usada da planilha. Ctrl+Home volta para A1.",
    cel: arJunta(arBloco(0, 0, 3, 2, "ch"), arBloco(6, 3, 9, 5, "vd")),
    passos: [{ cur: [0, 0] }, { k: ["Ctrl", "End"], cur: [9, 5], txt: "A última célula usada." }, { k: ["Ctrl", "Home"], cur: [0, 0], txt: "De volta ao A1." }] }];
var AR_LETRAS = "ÂNCORA MASTRO CORAL POLVO TIMÃO GAIVOTA SEREIA CANHÃO".split(" ");

function arsenal(volta) {
  if (!document.getElementById("arcss")) { var s = document.createElement("style"); s.id = "arcss"; s.textContent = AR_CSS; document.head.appendChild(s); }
  PALCO.paraTudo();
  var i = 0, p = 0, vivo = true, tm = null;
  R.innerHTML = PALCO.topo("O MAPA DOS <span>ATALHOS</span>") +
    '<div class="caixa entra"><video class="ar-vid" id="arVid" src="https://gustavotatin.github.io/palco-excel/plataforma/cenas/e01-tesouro.mp4" poster="https://gustavotatin.github.io/palco-excel/plataforma/cenas/e01-tesouro.jpg" controls playsinline preload="metadata"></video>' +
    '<div class="ar-palco"><div class="ar-cab"><div class="ar-num" id="arN">1</div><div class="ar-tit" id="arT"></div></div>' +
    '<div class="ar-sub" id="arS"></div><div class="ar-nome">Caixa de Nome <b id="arNome">A1</b><span class="ar-f5" id="arF5"></span></div>' +
    '<div class="ar-grade" id="arG" style="grid-template-columns:repeat(' + AR_C + ',1fr)"></div>' +
    '<div class="ar-st" id="arSt"><span>Média: 55</span><span>Contagem: 20</span><span>Soma: 1.100</span></div>' +
    '<div class="ar-keys" id="arK"></div><div class="ar-pts" id="arP">' + ARSENAL.map(function (_, j) { return '<i data-i="' + j + '"></i>'; }).join("") + "</div></div>" +
    '<div class="dica" style="margin-top:8px">Cada ilha do desafio pede um destes atalhos. Toque nas bolinhas para rever um deles.</div></div>' +
    '<div class="linha"><button class="sec" id="arV">VOLTAR</button></div>';
  var vid = document.getElementById("arVid"); vid.onerror = function () { vid.style.display = "none"; };
  var G = document.getElementById("arG"), cels = [];
  for (var k = 0; k < AR_C * AR_L; k++) { var d = document.createElement("div"); d.className = "ar-c"; G.appendChild(d); cels.push(d); }
  var lupa = document.createElement("div"); lupa.className = "ar-lupa"; lupa.textContent = "🔍"; G.appendChild(lupa);
  function sai() { vivo = false; clearTimeout(tm); }
  document.getElementById("arV").onclick = function () { sai(); vid.pause(); volta(); };
  PALCO.ligaSair();
  document.getElementById("arP").onclick = function (e) { var j = e.target.dataset.i; if (j == null) return; clearTimeout(tm); i = +j; p = 0; cena(); };

  function cena() {
    var A = ARSENAL[i];
    document.getElementById("arN").textContent = i < 5 ? i + 1 : "☠";
    document.getElementById("arT").textContent = A.tit; document.getElementById("arS").textContent = A.sub;
    document.querySelectorAll("#arP i").forEach(function (x, j) { x.classList.toggle("on", j === i); });
    var n = 0;
    cels.forEach(function (c, k) {
      var t = A.cel[k]; c.className = "ar-c" + (t === "ch" || t === "nb" ? " ch" : t === "vd" ? " vd" : ""); c.textContent = "";
      if (t === "ch" || t === "vd") c.textContent = 10 + ((k * 37) % 90);
      if (t === "nb") { c.textContent = 100 + ((k * 53) % 899); c.style.opacity = ".55"; } else c.style.opacity = "";
      if (t === "lt") c.textContent = (k === arCel(6, 3)) ? "LUNETA" : AR_LETRAS[(k * 7) % AR_LETRAS.length].slice(0, 4);
      if (t === "lt") c.style.fontSize = k === arCel(6, 3) ? "9px" : "8px"; else c.style.fontSize = "";
    });
    passo();
  }
  function passo() {
    if (!vivo || !document.getElementById("arG")) return;
    var A = ARSENAL[i], P = A.passos[p], K = document.getElementById("arK");
    K.innerHTML = (P.k || []).map(function (t, j) { return (j ? '<span class="ar-mais">+</span>' : "") + '<div class="ar-k">' + t + "</div>"; }).join("");
    var ks = K.querySelectorAll(".ar-k");
    setTimeout(function () { ks.forEach(function (x) { x.classList.add("dn"); }); }, 250);
    setTimeout(function () {
      ks.forEach(function (x) { x.classList.remove("dn"); });
      cels.forEach(function (c) { c.classList.remove("cur", "sel", "alvo"); });
      if (P.sel) for (var l = P.sel[0]; l <= P.sel[2]; l++) for (var c = P.sel[1]; c <= P.sel[3]; c++) cels[arCel(l, c)].classList.add("sel");
      if (P.alvo) cels[arCel(P.alvo[0], P.alvo[1])].classList.add("alvo");
      cels[arCel(P.cur[0], P.cur[1])].classList.add("cur");
      var nome = document.getElementById("arNome");
      nome.textContent = arEnd(P.cur[0], P.cur[1]);
      nome.classList.add("pisca"); setTimeout(function () { nome.classList.remove("pisca"); }, 400);
      var f5 = document.getElementById("arF5"); f5.textContent = P.f5 ? (A.letras ? "🔍 " : "Ir para: ") + P.f5 : ""; f5.classList.toggle("v", !!P.f5);
      document.querySelectorAll("#arSt span").forEach(function (x) { x.classList.toggle("v", !!P.st); });
      lupa.style.display = P.lupa ? "" : "none";
      if (P.lupa) { var ref = cels[arCel(P.lupa[0], P.lupa[1])]; lupa.style.left = (ref.offsetLeft + ref.offsetWidth - 14) + "px"; lupa.style.top = (ref.offsetTop - 12) + "px"; }
      if (P.txt) document.getElementById("arS").textContent = P.txt;
    }, 450);
    tm = setTimeout(function () {
      p++;
      if (p >= A.passos.length) { p = 0; i = (i + 1) % ARSENAL.length; tm = setTimeout(cena, 900); return; }
      passo();
    }, P.ms || 1700);
  }
  cena();
}

return function (c) {
  injeta();
  var U = PALCO.S.usuario, W = mundo(U), CH = "palco_tesouro1_" + U, st = null, acabou = false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function le() { try { return JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) { return null; } }
  async function existe() { var ok = false; try { await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(CASO); await ctx.sync(); ok = !v.isNullObject; }); } catch (e) {} return ok; }

  async function abertura() {
    var ant = le(), tem = ant && !ant.fim && await existe();
    R.innerHTML = PALCO.topo("CAÇA AO <span>TESOURO</span>") + '<div class="caixa entra">' + mapaSVG() +
      '<div class="tarefa" style="font-size:16px;margin-top:10px">O pirata Barba-Ruiva escondeu um tesouro numa planilha de mais de 1.600 linhas. Use tudo o que viu hoje para encontrá-lo.</div>' +
      '<ol class="passos"><li><b>Mouse em repouso.</b> Ele só pode ser usado para digitar a resposta, se você quiser.</li>' +
      "<li>O PALCO cria duas abas: <b>CASO E01</b> (as perguntas e a coluna verde de respostas) e <b>MAPA E01</b> (o mapa, sorteado só para você).</li>" +
      "<li>Cada nível treina um atalho. Leia o exemplo, resolva os 10 jogos e digite só o número. ✔ ou ✖ aparece na hora.</li>" +
      "<li>Você tem " + (DURACAO / 60) + " minutos. O 🦜 papagaio faz uma pergunta que ajuda a pensar, e custa " + CUSTO_PISTA + " pontos.</li></ol>" +
      '<div class="etiq" style="margin-top:10px">Metas</div><div class="dica">🥉 Crítica: níveis 1 e 2 completos (Ctrl+setas e tecla F5) · 🥈 Desejável: níveis 3 e 4 (barra de status e Localizar) · 🥇 Excelente: nível 5 e os 3 bônus (região atual e Ctrl+End).</div>' +
      '<div class="linha"><button class="sec" id="btMapa">🗺️ VER O MAPA DOS ATALHOS</button></div>' + '<div class="linha">' + (tem ? '<button id="btCont">CONTINUAR A CAÇA ▶</button><button class="sec" id="btNovo">RECOMEÇAR</button>' : '<button id="btNovo">ZARPAR ▶</button>') + "</div>" +
      '<div class="msg" id="m" style="display:none"></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btMapa").onclick = function () { arsenal(abertura); };
    if (tem) document.getElementById("btCont").onclick = function () { st = ant; jogo(); };
    document.getElementById("btNovo").onclick = async function () {
      var m = document.getElementById("m"); m.style.display = ""; this.disabled = true;
      try { await monta(W, function (t) { m.textContent = t; }); }
      catch (e) { m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; this.disabled = false; return; }
      st = { t0: Date.now(), extra: 0, pap: [], niv: [0, 0, 0, 0, 0], bon: 0, pontos: 0, fim: false }; salva(); jogo();
    };
  }

  function jogo() {
    PALCO.paraTudo(); acabou = false;
    R.innerHTML = PALCO.topo("CAÇA AO <span>TESOURO</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="subt">⭐ 0 pontos</div><div class="relogio" id="rel">' + (DURACAO / 60) + ':00</div></div>' +
      '<div class="caixa entra" style="position:relative">' + mapaSVG() +
      '<div class="tz-niv" id="niv">' + NIVEIS.map(function (Nv, n) {
        return "<span>" + (n + 1) + ". " + esc(Nv.nome) + '</span><span class="b"><i id="tzB' + n + '" style="width:0"></i></span><span id="tzN' + n + '">0/10</span><button class="sec" data-p="' + n + '" title="Pergunta do papagaio (−' + CUSTO_PISTA + ' pontos)">🦜</button>';
      }).join("") + "</div>" +
      '<div id="pap"></div><div class="tz-med" id="med"></div><div class="estrelas" id="est"></div></div>' +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">ENCERRAR A CAÇA</button></div><div class="msg" id="m">Respostas na coluna verde da aba ' + CASO + ". O mapa está na aba " + MAPA + ".</div>";
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btFim").onclick = function () { fim(false); };
    PALCO.ligaZerar(function () { st.t0 = Date.now(); st.extra = 0; salva(); }, DURACAO / 60);
    R.querySelectorAll("[data-p]").forEach(function (b) {
      b.onclick = function () {
        var n = +b.dataset.p;
        if (st.pap.indexOf(n) < 0) { st.pap.push(n); salva(); PALCO.som("erro"); }
        document.getElementById("pap").innerHTML = '<div class="tz-pap entra">🦜 <b>Nível ' + (n + 1) + ":</b> " + esc(NIVEIS[n].papagaio) + "</div>";
      };
    });
    var ult = {};
    PALCO.vigia(async function () {
      var resta = DURACAO - (Date.now() - st.t0) / 1000, el = document.getElementById("rel");
      if (el) el.textContent = resta > 0 ? String(Math.floor(resta / 60)).padStart(2, "0") + ":" + String(Math.floor(resta % 60)).padStart(2, "0") : "00:00";
      if (resta <= 0 && !acabou) fim(true);
    }, 500);
    PALCO.vigia(async function () {
      if (acabou) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(CASO), b = LAY[LAY.length - 1].linha + 1;
        var rg = ws.getRange("A1:L" + b); rg.load("values,formulas"); await ctx.sync();
        var niv = [0, 0, 0, 0, 0], bon = 0, pts = 0, novos = [];
        LAY.forEach(function (x) {
          var c = x.col.charCodeAt(0) - 65, v = rg.values[x.linha - 1][c], f = String(rg.formulas[x.linha - 1][c]), certo = x.n < 5 ? W.jogos[x.n][x.j].resp : W.bonus[x.j - 1], s = "";
          if (v !== "" && v != null) {
            if (f.charAt(0) === "=") s = "✖ só nº";
            else if (Number(String(v).replace(/\./g, "").replace(",", ".")) === certo) { s = "✔"; if (x.n < 5) { niv[x.n]++; pts += PONTOS[x.n]; } else { bon++; pts += PBONUS; } }
            else s = "✖";
          }
          var onde = x.n < 5 ? x.col + (x.linha + 1) : "L" + x.linha;
          if (ult[onde] !== s) { ult[onde] = s; novos.push([onde, s]); }
        });
        novos.forEach(function (p) { var cel = ws.getRange(p[0]); cel.values = [[p[1]]]; cel.format.font.color = p[1] === "✔" ? "#2E9E5B" : "#BC1F36"; cel.format.font.bold = true; });
        if (novos.length) await ctx.sync();
        var antes = st.pontos;
        st.niv = niv; st.bon = bon; st.pontos = Math.max(0, pts - CUSTO_PISTA * st.pap.length); salva();
        if (st.pontos > antes) PALCO.som("ok");
        desenha();
        if (niv.every(function (x) { return x === 10; }) && bon === 3) fim(false);
      });
    }, 1000);
    desenha();
  }
  function desenha() {
    var feitos = 0;
    st.niv.forEach(function (x, n) {
      var b = document.getElementById("tzB" + n); if (!b) return;
      b.style.width = x * 10 + "%"; document.getElementById("tzN" + n).textContent = x + "/10"; document.getElementById("tzT" + n).textContent = x + "/10";
      document.getElementById("tzI" + n).setAttribute("fill", x === 10 ? "#F0B84A" : x ? "#A9743F" : "#6B5A3E");
      if (x === 10) feitos++;
    });
    var rota = document.getElementById("tzRota"); if (rota) rota.style.clipPath = "inset(0 " + (100 - feitos * 18) + "% 0 0)";
    var bau = document.getElementById("tzBau"); if (bau) bau.setAttribute("opacity", st.bon === 3 ? "1" : ".35");
    var tb = document.getElementById("tzTB"); if (tb) tb.textContent = "☠ " + st.bon + "/3";
    var md = medalha(st), s = document.getElementById("subt"); if (s) s.textContent = "⭐ " + st.pontos + " pontos";
    var me = document.getElementById("med"); if (me) me.textContent = md[1];
  }
  async function fim(tempoAcabou) {
    if (acabou) return; acabou = true; PALCO.paraTudo(); st.fim = true; salva();
    var md = medalha(st), tempo = Math.min(DURACAO, Math.round((Date.now() - st.t0) / 1000)), feitos = st.niv.reduce(function (a, b) { return a + b; }, 0);
    PALCO.som("fim");
    R.innerHTML = PALCO.topo("CAÇA AO <span>TESOURO</span>") + '<div class="caixa entra">' + mapaSVG() +
      '<div class="tarefa" style="text-align:center;margin-top:10px">' + (tempoAcabou ? "⌛ O tempo acabou!" : st.bon === 3 && feitos === 50 ? "🏴‍☠️ TESOURO ENCONTRADO!" : "⚓ Fim da caça") + "</div>" +
      '<div class="placar" style="margin-top:10px"><div><b>' + st.pontos + '</b><small>PONTOS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div><div><b>' + feitos + "/50 · ☠" + st.bon + '</b><small>JOGOS · BÔNUS</small></div></div>' +
      '<div class="tz-med" style="font-size:16px">' + md[1] + "</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    desenha();
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: md[0], tempo_s: tempo,
      detalhes: { desafio: "tesouro", modo: "link", pontos: Math.round(st.pontos / 340 * 200), pontos_jogo: st.pontos, niveis: st.niv, bonus: st.bon, papagaio: st.pap } });
    document.getElementById("m").textContent = ok ? "Gravado! " + md[1] + ". Encontro 01 concluído!" : "Guardado para enviar depois.";
  }
  if (PALCO.teste) PALCO.teste.tesouro = { mundo: mundo, LAY: LAY };
  abertura();
};
