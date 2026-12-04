// PALCO EXCEL · Encontro 06 · Referências e vínculos
// Etapas: Cadeado Relâmpago (rodada 1) · Para onde a fórmula olha? (10 mágicas) · Cadeado Relâmpago (rodada 2) · Pista Ninja · TORRE VIVA · Reflexão
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function topoEtapa(t, rel) { return PALCO.topo(t) + (rel ? '<div class="topo"><div class="sub" style="margin:0" id="subt"></div><div class="relogio" id="rel">00:00.0</div></div>' : ""); }
function relogio(t0) { return PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100); }
function eFormula(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function perto(v, e) { return typeof e === "number" ? typeof v === "number" && Math.abs(v - e) < 1e-6 : semAcento(v) === semAcento(e); }
var CSS6 = ".kmini{display:inline-block;min-width:20px;padding:1px 6px;margin:1px;border-radius:4px;background:#F3E9D2;color:#1B1B1B;font:700 11px Consolas,monospace;box-shadow:0 2px 0 #8C7B66}" +
  ".cad{font:700 15px Consolas,monospace;color:#F3E9D2}.cad b{color:#FFD447}";
function injeta() { if (!document.getElementById("e06css")) { var s = document.createElement("style"); s.id = "e06css"; s.textContent = CSS6; document.head.appendChild(s); } }
// fórmula normalizada para comparar (sem espaços, maiúsculas, ; vira ,)
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase(); }
function iguaisF(f, alvo) { // aceita a ordem trocada num produto simples (A*B = B*A)
  var a = norm(f), b = norm(alvo);
  if (a === b) return true;
  if (/^=[^()]*\*[^()]*$/.test(a) && /^=[^()]*\*[^()]*$/.test(b)) return a.slice(1).split("*").sort().join("*") === b.slice(1).split("*").sort().join("*");
  return false;
}

// ======================================================================= AQUECIMENTO · CADEADO RELÂMPAGO
// Cada linha pede uma referência em palavras; o aluno escreve a fórmula com clique + F4, outra aba, nome e SOMA.
var AQ = "AQUECIMENTO E06", DADOS = "DADOS E06";
var CADEADOS = [
  [ // rodada 1 (teclas à vista)
    { p: "H3 com cadeado nos dois ($ na coluna e na linha)", f: "=$H$3", k: ["=", "clique H3", "F4", "Enter"] },
    { p: "H3 com só a LINHA presa", f: "=H$3", k: ["=", "clique H3", "F4", "F4", "Enter"] },
    { p: "H3 com só a COLUNA presa", f: "=$H3", k: ["=", "clique H3", "F4", "F4", "F4"] },
    { p: "H4 (solto) vezes H3 (travado)", f: "=H4*$H$3", k: ["=", "H4", "*", "H3", "F4"] },
    { p: "G5 com a coluna presa, vezes H2 com a linha presa", f: "=$G5*H$2", k: ["=", "G5", "F4 ×3", "*", "H2", "F4 ×2"] },
    { p: "B3 da aba DADOS E06", f: "='DADOS E06'!B3", k: ["=", "guia DADOS E06", "clique B3", "Enter"] },
    { p: "B4 da aba DADOS E06, travado", f: "='DADOS E06'!$B$4", k: ["=", "guia DADOS E06", "B4", "F4", "Enter"] },
    { p: "a célula que se chama FRETE", f: "=FRETE", k: ["=", "FRETE", "Enter"] },
    { p: "H4 vezes FRETE", f: "=H4*FRETE", k: ["=", "H4", "*", "FRETE"] },
    { p: "SOMA de H3 até H8, travada", f: "=SUM($H$3:$H$8)", k: ["Alt", "=", "H3:H8", "F4", "Enter"] },
    { p: "SOMA de B3 até B6 da aba DADOS E06", f: "=SUM('DADOS E06'!B3:B6)", k: ["=SOMA(", "guia DADOS E06", "B3:B6", ")"] },
    { p: "B3 da aba DADOS E06 vezes H3 travado", f: "='DADOS E06'!B3*$H$3", k: ["=", "DADOS E06 › B3", "*", "H3", "F4"] }],
  [ // rodada 2: gêmeas, sem cola
    { p: "H5 com cadeado nos dois", f: "=$H$5" }, { p: "H5 com só a LINHA presa", f: "=H$5" }, { p: "H5 com só a COLUNA presa", f: "=$H5" },
    { p: "H6 (solto) vezes H5 (travado)", f: "=H6*$H$5" }, { p: "G7 com a coluna presa, vezes H2 com a linha presa", f: "=$G7*H$2" },
    { p: "B6 da aba DADOS E06", f: "='DADOS E06'!B6" }, { p: "B7 da aba DADOS E06, travado", f: "='DADOS E06'!$B$7" },
    { p: "a célula que se chama DESCONTO", f: "=DESCONTO" }, { p: "H5 vezes DESCONTO", f: "=H5*DESCONTO" },
    { p: "SOMA de H4 até H7, travada", f: "=SUM($H$4:$H$7)" }, { p: "SOMA de B4 até B7 da aba DADOS E06", f: "=SUM('DADOS E06'!B4:B7)" },
    { p: "B5 da aba DADOS E06 vezes H4 travado", f: "='DADOS E06'!B5*$H$4" }]];
async function montaDados() {
  await PALCO.aba(DADOS);
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(DADOS); ws.showGridlines = false;
    ws.getRange("B1").values = [["📦 DADOS E06 · outra aba, para buscar com referência"]]; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#0B6E6E";
    ws.getRange("A3:B11").values = [["PEÇA A", 12], ["PEÇA B", 7.5], ["PEÇA C", 30], ["PEÇA D", 4], ["PEÇA E", 18], ["PEÇA F", 9], ["", ""], ["FRETE", 25], ["DESCONTO", 0.1]];
    ws.getRange("B3:B11").format.fill.color = "#E1F1F1"; ws.getRange("A:A").format.columnWidth = 90; ws.getRange("B:B").format.columnWidth = 80;
    await ctx.sync();
    var a = ctx.workbook.names.getItemOrNullObject("FRETE"), b = ctx.workbook.names.getItemOrNullObject("DESCONTO"); await ctx.sync();
    if (!a.isNullObject) a.delete(); if (!b.isNullObject) b.delete(); await ctx.sync();
    ctx.workbook.names.add("FRETE", ws.getRange("B10")); ctx.workbook.names.add("DESCONTO", ws.getRange("B11"));
    await ctx.sync();
  });
}
function rodada(c, id, n) {
  injeta();
  var CR1 = "palco_r1e06_" + PALCO.S.usuario, t1 = null, L = CADEADOS[n - 1];
  try { t1 = +localStorage.getItem(CR1) || null; } catch (e) {}
  t1 = t1 || +(PALCO.S.prog[c + "/aquec1"] || {}).tempo_s || null;
  var regra = n === 1 ? "Cada pedido vira uma FÓRMULA na coluna D da aba AQUECIMENTO E06: clique na célula, use F4 para o cadeado, clique na outra aba quando precisar."
    : "Pedidos gêmeos, agora sem cola. Quantas vezes mais rápido você ficou?";
  R.innerHTML = topoEtapa("CADEADO <span>RELÂMPAGO " + n + "</span>", true) +
    '<div class="caixa entra"><div class="etiq">Rodada ' + n + (n === 2 && t1 ? " · sua rodada 1: " + fmt(t1 * 1000) : "") + '</div><div class="tarefa" style="font-size:15px">' + esc(regra) + "</div>" +
    '<div class="dica" style="margin-top:4px">F4 gira o cadeado: H3 → $H$3 → H$3 → $H3 → H3. Clique na célula em vez de digitar: o Excel escreve o endereço (e as aspas da outra aba) para você.</div>' +
    '<div id="lista" style="margin-top:8px"></div><div class="estrelas" id="est"></div></div>' +
    '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btP" style="display:none">PARAR</button><button class="sec" id="btV">VOLTAR</button></div>' +
    '<div class="msg" id="m">As abas AQUECIMENTO E06 e DADOS E06 serão criadas (e os nomes FRETE e DESCONTO).</div>';
  PALCO.ligaSair();
  document.getElementById("lista").innerHTML = L.map(function (d, i) {
    return '<div style="display:flex;gap:8px;align-items:center;margin:6px 0;border-top:1px solid rgba(255,255,255,.07);padding-top:5px"><b id="ok' + i + '" style="width:18px">⬜</b>' +
      '<span style="width:20px;font-size:11px;opacity:.7">' + (i + 1) + '</span><span style="flex:1;font-size:13px">' + esc(d.p) + "</span>" +
      '<span style="text-align:right">' + (n === 1 ? d.k.map(function (x) { return '<span class="kmini">' + esc(x) + "</span>"; }).join("") : '<span class="kmini">?</span>') + "</span></div>";
  }).join("");
  document.getElementById("btV").onclick = PALCO.voltar;
  var t0 = 0, acabou = false, ult = 0;
  async function fim(completo, certos) {
    if (acabou) return; acabou = true; PALCO.paraTudo();
    var tempo = (performance.now() - t0) / 1000, est = 1;
    if (n === 2 && t1 && completo) { var x = t1 / tempo; est = x >= 2.5 ? 3 : x >= 1.6 ? 2 : 1; }
    if (n === 1 && completo) est = tempo < 240 ? 3 : tempo < 420 ? 2 : 1;
    PALCO.som("fim");
    var m = document.getElementById("m"); m.className = "msg ok";
    m.textContent = (completo ? "Completo em " + fmt(tempo * 1000) + "." : "Parado com " + certos + " de 12.") + " Gravando...";
    document.getElementById("btP").style.display = "none";
    var ok = await PALCO.registra(c, id, { concluida: true, estrelas: est, tempo_s: Math.round(tempo * 10) / 10, detalhes: { completo: completo, certos: certos } });
    m.textContent = m.textContent.replace("Gravando...", ok ? "Gravado! ⭐ " + est : "Guardado para enviar depois.");
    if (n === 1) { try { localStorage.setItem(CR1, String(tempo)); } catch (e) {} }
    var cx = R.querySelector(".caixa");
    if (cx) cx.insertAdjacentHTML("beforeend", '<div class="placar entra" style="margin-top:12px">' +
      (n === 2 ? '<div><b>' + (t1 ? fmt(t1 * 1000) : "--") + '</b><small>RODADA 1 · COM COLA</small></div><div><b>' + fmt(tempo * 1000) + '</b><small>RODADA 2 · DE CABEÇA</small></div><div><b>' +
        (t1 ? (t1 / tempo).toFixed(1).replace(".", ",") + "×" : "?") + '</b><small>MAIS RÁPIDO</small></div>'
      : '<div><b>' + fmt(tempo * 1000) + '</b><small>SEU TEMPO</small></div><div><b>' + certos + '/12</b><small>REFERÊNCIAS</small></div><div><b>' + "⭐".repeat(est) + '</b><small>ESTRELAS</small></div>') + "</div>");
  }
  document.getElementById("btC").onclick = async function () {
    try {
      await montaDados();
      await PALCO.aba(AQ);
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(AQ); ws.showGridlines = false;
        ws.getRange("B2").values = [["🔒 CADEADO RELÂMPAGO · rodada " + n]]; ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
        var cab = ws.getRange("B4:E4"); cab.values = [["Nº", "O PEDIDO", "SUA FÓRMULA ✍️", "STATUS"]]; cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true;
        ws.getRange("B5:C16").values = L.map(function (d, i) { return [i + 1, d.p]; });
        ws.getRange("D5:D16").format.fill.color = "#FFF6D6"; ws.getRange("D5:D16").format.font.bold = true;
        ws.getRange("B:B").format.columnWidth = 26; ws.getRange("C:C").format.columnWidth = 300; ws.getRange("D:D").format.columnWidth = 150; ws.getRange("E:E").format.columnWidth = 60; ws.getRange("F:F").format.columnWidth = 14;
        ws.getRange("G2:H8").values = [["", 2], ["", 10], ["", 4], [5, 3], ["", 8], [6, 1], ["", 12]];
        ws.getRange("G1:H1").values = [["G", "H"]]; ws.getRange("G1:H1").format.font.color = "#9C5700"; ws.getRange("G1:H1").format.font.bold = true;
        ws.getRange("G2:H8").format.fill.color = "#E8EEF6"; ws.getRange("G:H").format.columnWidth = 50; ws.getRange("G2:H8").format.horizontalAlignment = "Center";
        ws.getRange("5:16").format.rowHeight = 22; ws.getRange("B5:E16").format.verticalAlignment = "Center";
        var g = ws.getRange("B4:E16"); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
        ws.getRange("D5").select();
        await ctx.sync();
      });
    } catch (e) { var m0 = document.getElementById("m"); m0.className = "msg erro"; m0.textContent = "Erro no Excel: " + e.message; return; }
    document.getElementById("btC").style.display = "none"; document.getElementById("btP").style.display = "";
    document.getElementById("m").textContent = "Valendo! Cada referência certa ganha ✅. Os números de apoio estão em G2:H8 e na aba DADOS E06.";
    t0 = performance.now(); relogio(t0);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(AQ), r = ws.getRange("D5:D16").load("formulas,values"); await ctx.sync();
        var tot = 0, st = [];
        L.forEach(function (d, i) {
          var f = r.formulas[i][0], ok = eFormula(f) && iguaisF(f, d.f) && typeof r.values[i][0] === "number"; if (ok) tot++;
          st.push([ok ? "✅" : (f !== "" && !eFormula(f) ? "sem =" : f !== "" ? "✖" : "")]);
          var el = document.getElementById("ok" + i); if (el) el.textContent = ok ? "✅" : "⬜";
        });
        ws.getRange("E5:E16").values = st; await ctx.sync();
        ult = tot; if (tot === 12) fim(true, 12);
      });
    }, 700);
  };
  document.getElementById("btP").onclick = function () { fim(false, ult); };
}

// ======================================================================= PARA ONDE A FÓRMULA OLHA? (10 mágicas)
async function lerF(W, ctx, a) { var r = W.getRange(a).load("formulas,values,text"); await ctx.sync(); return r; }
function todasF(r) { return r.formulas.every(function (l) { return l.every(eFormula); }); }
function bate(r, fn) { return r.values.every(function (l, i) { return l.every(function (v, j) { return perto(v, fn(i, j)); }); }); }
function col(v) { return v.map(function (x) { return [x]; }); }
var VEND = [["Ana", 1200], ["Bia", 3400], ["Caio", 950], ["Davi", 2100], ["Eva", 4800], ["Gil", 1600]];
var FN = [320, 410, 275, 500, 190, 360], FS = [210, 150, 330, 280, 260, 175];
var MES = [[100, 120, 90], [80, 60, 70], [150, 130, 160], [40, 55, 35], [200, 210, 190], [75, 85, 95]], AJ = [5, 3, 8, 2, 6, 4];
var DOL = 5.4, USD = [10, 25, 99.9, 4, 150, 60];
async function abaDados(nome, monta) { // cria (ou zera) uma aba de apoio sem sair da COMANDO
  await Excel.run(async function (ctx) {
    var v = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync();
    var ws = v.isNullObject ? ctx.workbook.worksheets.add(nome) : v; if (!v.isNullObject) ws.getRange().clear();
    ws.showGridlines = false; monta(ws); await ctx.sync();
  });
}
var MAGICAS = [
  { fim: 10, t: "O ENDEREÇO QUE ANDA", antes: [["B", "C", "D", "…"], ["100", "?", "?", "?"]], depois: [["B", "C", "D", "…"], ["100", "110", "120", "…"]],
    ops: ["Digitou 110, 120, 130… à mão", "Uma fórmula que olha para o vizinho, arrastada", "Copiou o valor de cima"], certa: 1,
    keys: ["=B5+10", "arrastar a alça →"], passos: ["Em C5: =B5+10. Para o Excel, B5 quer dizer \"a célula logo à minha esquerda\".", "Arraste a alça até H5: em D5 virou =C5+10, em E5 =D5+10… o endereço ANDA junto com a fórmula.", "Para baixo é igual: em B6 escreva =B5*2 e arraste até B10 (=B6*2, =B7*2…)."],
    tarefa: "C5:H5: cada célula = a da esquerda + 10. B6:B10: cada célula = a de cima × 2.",
    monta: function (ws) { ws.getRange("B4:H4").values = [["INÍCIO", "+10", "+10", "+10", "+10", "+10", "+10"]]; ws.getRange("B5").values = [[100]]; ws.getRange("B5").format.fill.color = "#E1F1F1"; },
    confere: async function (W, ctx) { var a = await lerF(W, ctx, "C5:H5"), b = await lerF(W, ctx, "B6:B10"); return todasF(a) && todasF(b) && bate(a, function (i, j) { return 110 + 10 * j; }) && bate(b, function (i) { return 100 * Math.pow(2, i + 1); }); } },
  { fim: 10, t: "O CADEADO $", antes: [["VENDA", "COMISSÃO", "", "TAXA"], ["1200", "60", "", "5%"], ["3400", "0 ?!", "", ""]], depois: [["VENDA", "COMISSÃO"], ["1200", "60"], ["3400", "170"]],
    ops: ["A taxa mudou sozinha", "A fórmula arrastada levou a TAXA junto; o $ trava", "Precisava de uma função"], certa: 1,
    keys: ["=C5*F5", "F4", "→ $F$5", "arrastar ↓"], passos: ["Em D5: =C5*F5 dá certo. Arraste: D6 vira =C6*F6, e F6 está vazia (zero!).", "Volte em D5, aperte F2, ponha o cursor no F5 e aperte F4: =C5*$F$5. O $ é um cadeado.", "Arraste de novo: =C6*$F$5, =C7*$F$5… a venda anda, a taxa fica presa."],
    tarefa: "COMISSÃO em D5:D10 = VENDA × TAXA (a taxa fica só em F5).",
    monta: function (ws) { ws.getRange("B4:D4").values = [["VENDEDOR", "VENDA", "COMISSÃO"]]; ws.getRange("B5:C10").values = VEND; ws.getRange("F4:F5").values = [["TAXA"], [0.05]]; ws.getRange("F5").numberFormat = [["0%"]]; ws.getRange("F5").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D10"); return todasF(r) && bate(r, function (i) { return VEND[i][1] * 0.05; }); } },
  { fim: 5, t: "O F4 QUE GIRA", antes: [["", "", "", ""], ["B5", "B5", "B5", "B5"]], depois: [["", "", "", ""], ["$B$5", "B$5", "$B5", "B5"]],
    ops: ["Digitou os cifrões um por um", "Clicou na célula e apertou F4 uma, duas, três vezes", "Mudou o formato da célula"], certa: 1,
    keys: ["=", "B5", "F4", "F4", "F4", "F4"], passos: ["Digite = e clique em B5. Aperte F4: $B$5 (trava coluna e linha).", "F4 de novo: B$5 (só a linha presa). De novo: $B5 (só a coluna). De novo: B5 (solta).", "Regra: o $ trava o que vem logo depois dele. $ antes da letra = coluna presa; $ antes do número = linha presa."],
    tarefa: "Em D5, E5, F5 e G5 escreva, nessa ordem: =$B$5, =B$5, =$B5 e =B5 (use F4).",
    monta: function (ws) { ws.getRange("B4:G4").values = [["VALOR", "", "TUDO PRESO", "LINHA PRESA", "COLUNA PRESA", "SOLTO"]]; ws.getRange("B5").values = [[42]]; ws.getRange("D5:G5").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:G5"), off = W.off, alvo = ["=$B$" + (5 + off), "=B$" + (5 + off), "=$B" + (5 + off), "=B" + (5 + off)]; return r.formulas[0].every(function (f, j) { return norm(f) === norm(alvo[j]); }); } },
  { fim: 13, t: "A TABUADA (referência mista)", antes: [["×", "1", "2", "3"], ["1", "1", "?", "?"], ["2", "?", "?", "?"]], depois: [["×", "1", "2", "3"], ["1", "1", "2", "3"], ["2", "2", "4", "6"]],
    ops: ["81 fórmulas, uma por célula", "UMA fórmula com $ só na coluna B e só na linha 4, copiada para tudo", "Tudo com $B$4"], certa: 1,
    keys: ["=$B5*C$4", "copiar", "colar em C5:K13"], passos: ["Os números da esquerda estão na coluna B; os de cima, na linha 4.", "Em C5: =$B5*C$4. O $B prende a coluna dos números da esquerda; o $4 prende a linha dos de cima.", "Copie C5 e cole em C5:K13 (ou arraste para o lado e depois para baixo): uma fórmula faz a tabuada inteira."],
    tarefa: "Faça a tabuada de 1 a 9 em C5:K13 com UMA fórmula copiada.",
    monta: function (ws) { var cab = [["×"]].concat([[1, 2, 3, 4, 5, 6, 7, 8, 9]]); ws.getRange("B4").values = [["×"]]; ws.getRange("C4:K4").values = [[1, 2, 3, 4, 5, 6, 7, 8, 9]]; ws.getRange("B5:B13").values = col([1, 2, 3, 4, 5, 6, 7, 8, 9]); ws.getRange("C4:K4").format.fill.color = "#E8EEF6"; ws.getRange("B5:B13").format.fill.color = "#E8EEF6"; void cab; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "C5:K13"); return todasF(r) && bate(r, function (i, j) { return (i + 1) * (j + 1); }); } },
  { fim: 10, t: "A OUTRA ABA", antes: [["", "NORTE", "SUL", "TOTAL"], ["Jan", "320", "210", "?"]], depois: [["TOTAL"], ["='FILIAL NORTE'!C5+'FILIAL SUL'!C5"]],
    ops: ["Copiou os números das duas abas", "= · clicou na guia, clicou na célula · + · outra guia · Enter", "Juntou as abas numa só"], certa: 1,
    keys: ["=", "guia FILIAL NORTE", "C5", "+", "guia FILIAL SUL", "C5", "Enter"], passos: ["Digite = e clique na guia FILIAL NORTE, depois em C5 de lá: aparece ='FILIAL NORTE'!C5 (com aspas, porque o nome tem espaço).", "Digite +, clique na guia FILIAL SUL, em C5, e Enter: você volta sozinho para esta aba.", "Arraste para baixo: a referência a outra aba também anda (C6, C7…). Renomeie uma filial depois: a fórmula se corrige sozinha."],
    tarefa: "Em D5:D10, TOTAL = venda da FILIAL NORTE + venda da FILIAL SUL (mesma linha, coluna C de cada aba).",
    prepara: async function (off) { await abaDados("FILIAL NORTE", function (ws) { ws.getRange("C" + (4 + off)).values = [["VENDAS NORTE"]]; ws.getRange("C" + (5 + off) + ":C" + (10 + off)).values = col(FN); }); await abaDados("FILIAL SUL", function (ws) { ws.getRange("C" + (4 + off)).values = [["VENDAS SUL"]]; ws.getRange("C" + (5 + off) + ":C" + (10 + off)).values = col(FS); }); },
    monta: function (ws) { ws.getRange("B4:D4").values = [["MÊS", "", "TOTAL"]]; ws.getRange("B5:B10").values = col(["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"]); },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D10"); return todasF(r) && r.formulas.every(function (l) { return /FILIAL NORTE/i.test(l[0]) && /FILIAL SUL/i.test(l[0]); }) && bate(r, function (i) { return FN[i] + FS[i]; }); } },
  { fim: 10, t: "A SOMA EM 3D", antes: [["TRIMESTRE"], ["=JAN!C5+FEV!C5+MAR!C5"]], depois: [["TRIMESTRE"], ["=SOMA(JAN:MAR!C5)"]],
    ops: ["Somou aba por aba", "=SOMA( · guia JAN · Shift+guia MAR · C5 · Enter", "Copiou tudo para uma aba só"], certa: 1,
    keys: ["=SOMA(", "guia JAN", "Shift+guia MAR", "C5", ")"], passos: ["Digite =SOMA( e clique na guia JAN; segure Shift e clique na guia MAR; clique em C5; Enter: =SOMA(JAN:MAR!C5).", "A soma pega TODAS as abas entre JAN e MAR, na ordem das guias. Desça a fórmula.", "Agora arraste a guia AJUSTE para o meio (entre JAN e MAR): ela entra sozinha na soma. Fora do bloco, sai."],
    tarefa: "Em C5:C10, a soma 3D de JAN até MAR. Depois arraste a guia AJUSTE para entre JAN e MAR.",
    prepara: async function (off) {
      await abaDados("JAN", function (ws) { ws.getRange("C" + (5 + off) + ":C" + (10 + off)).values = col(MES.map(function (x) { return x[0]; })); });
      await abaDados("FEV", function (ws) { ws.getRange("C" + (5 + off) + ":C" + (10 + off)).values = col(MES.map(function (x) { return x[1]; })); });
      await abaDados("MAR", function (ws) { ws.getRange("C" + (5 + off) + ":C" + (10 + off)).values = col(MES.map(function (x) { return x[2]; })); });
      await abaDados("AJUSTE", function (ws) { ws.getRange("C" + (5 + off) + ":C" + (10 + off)).values = col(AJ); ws.tabColor = "#C0392B"; });
      await Excel.run(async function (ctx) { // JAN, FEV, MAR em sequência e AJUSTE fora do bloco, no fim
        var ws = ctx.workbook.worksheets; ws.load("items/name"); await ctx.sync(); var n = ws.items.length;
        for (var i = 0, nomes = ["JAN", "FEV", "MAR", "AJUSTE"]; i < nomes.length; i++) { ws.getItem(nomes[i]).position = n - 1; await ctx.sync(); }
        ws.getItem("COMANDO E06").activate(); await ctx.sync(); });
    },
    monta: function (ws) { ws.getRange("B4:C4").values = [["LINHA", "TRIMESTRE (JAN:MAR)"]]; ws.getRange("B5:B10").values = col(["Peça 1", "Peça 2", "Peça 3", "Peça 4", "Peça 5", "Peça 6"]); },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "C5:C10"); return todasF(r) && r.formulas.every(function (l) { return /JAN:MAR!/i.test(l[0]); }) && bate(r, function (i) { return MES[i][0] + MES[i][1] + MES[i][2] + AJ[i]; }); } },
  { fim: 10, t: "O NOME QUE SE LÊ", antes: [["US$", "R$"], ["10", "=C5*$F$5"]], depois: [["US$", "R$"], ["10", "=C5*DOLAR"]],
    ops: ["Trocou o $F$5 por um texto", "Deu o nome DOLAR à célula F5 pela Caixa de Nome", "Criou uma aba chamada DOLAR"], certa: 1,
    keys: ["clique F5", "Caixa de Nome", "DOLAR", "Enter"], passos: ["Clique em F5. Na Caixa de Nome (à esquerda da barra de fórmulas, onde aparece F5), digite DOLAR e Enter.", "Em D5: =C5*DOLAR. Arraste para baixo: o nome não anda (é um cadeado que se lê).", "Ctrl+F3 abre o Gerenciador de Nomes: lá você vê, edita (para onde o nome aponta) e apaga nomes."],
    tarefa: "Dê o nome DOLAR à célula F5 e calcule R$ em D5:D10 = US$ × DOLAR.",
    prepara: async function () { await Excel.run(async function (ctx) { var x = ctx.workbook.names.getItemOrNullObject("DOLAR"); await ctx.sync(); if (!x.isNullObject) { x.delete(); await ctx.sync(); } }); },
    monta: function (ws) { ws.getRange("B4:D4").values = [["ITEM", "US$", "R$"]]; ws.getRange("B5:C10").values = USD.map(function (x, i) { return ["Peça " + (i + 1), x]; }); ws.getRange("F4:F5").values = [["COTAÇÃO"], [DOL]]; ws.getRange("F5").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D10"), nm = ctx.workbook.names.getItemOrNullObject("DOLAR"); nm.load("formula"); await ctx.sync(); if (nm.isNullObject) return false;
      return /\$F\$/.test(String(nm.formula).toUpperCase()) && todasF(r) && r.formulas.every(function (l) { return /DOLAR/i.test(l[0]); }) && bate(r, function (i) { return USD[i] * DOL; }); } },
  { fim: 6, t: "O VÍNCULO COM OUTRO ARQUIVO", antes: [["PREÇO DO FORNECEDOR"], ["(está em outro arquivo)"]], depois: [["PREÇO DO FORNECEDOR"], ["=[FORNECEDOR.xlsx]Planilha1!$A$1"]],
    ops: ["Digitou o número que viu no outro arquivo", "Copiou no outro arquivo e usou Colar Especial › Colar Vínculo", "Moveu a aba para esta pasta"], certa: 1,
    keys: ["Ctrl+N", "1500", "Ctrl+B", "Ctrl+C", "Colar Vínculo"], passos: ["Crie uma pasta nova (Ctrl+N), digite 1500 em A1 e salve como FORNECEDOR.xlsx (Ctrl+B).", "Copie A1 (Ctrl+C), volte para esta pasta, clique em D5 e use Página Inicial › Colar › Colar Vínculo: =[FORNECEDOR.xlsx]Planilha1!$A$1.", "Mude o 1500 no FORNECEDOR: o D5 acompanha. Dados › Editar Links mostra os arquivos ligados: Atualizar, Alterar Fonte, Quebrar Vínculo."],
    tarefa: "Em D5, um VÍNCULO com A1 do arquivo FORNECEDOR.xlsx (que você cria, com 1500 em A1).",
    monta: function (ws) { ws.getRange("B4:D4").values = [["", "", "PREÇO DO FORNECEDOR"]]; ws.getRange("D5").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5"); return eFormula(r.formulas[0][0]) && /\[[^\]]*\.xls[xmb]?\]/i.test(r.formulas[0][0]) && perto(r.values[0][0], 1500); } },
  { fim: 10, t: "O DETETIVE Ctrl+[", antes: [["TOTAL"], ["1080 ?!"]], depois: [["TOTAL"], ["1180"]],
    ops: ["Digitou o total certo por cima", "Ctrl+[ de célula em célula até achar o número errado", "Apagou tudo e refez"], certa: 1,
    keys: ["D5", "Ctrl", "["], passos: ["Clique em D5 e aperte Ctrl+[: o Excel pula para as células de onde D5 puxa.", "Repita Ctrl+[ até chegar num número digitado. Fórmulas › Rastrear Precedentes desenha as setas azuis (e Remover Setas apaga).", "Corrija o número que está diferente da NOTA. Rastrear Dependentes faz o caminho contrário: quem usa esta célula?"],
    tarefa: "O TOTAL em D5 está errado. Ache com Ctrl+[ o número digitado errado (a NOTA diz o certo) e corrija SÓ ele.",
    monta: function (ws) { var o = ws.off; ws.getRange("B4:D4").values = [["", "", "TOTAL"]]; ws.getRange("D5").formulas = [[desloca("=F7+F8", o)]];
      ws.getRange("F7").formulas = [[desloca("=H9*2", o)]]; ws.getRange("F8").formulas = [[desloca("=H10+100", o)]]; ws.getRange("H9").values = [[390]]; ws.getRange("H10").values = [[200]];
      ws.getRange("B9").values = [["NOTA: um dos números digitados está errado; o certo é 440."]]; ws.getRange("B9").format.font.color = "#A0442F"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5"), a = await lerF(W, ctx, "F7:F8"), h = await lerF(W, ctx, "H9:H10"); return eFormula(r.formulas[0][0]) && todasF(a) && perto(r.values[0][0], 1180) && perto(h.values[0][0], 440) && perto(h.values[1][0], 200); } },
  { fim: 10, t: "O #REF! E O RECORTAR", antes: [["QTD", "PREÇO", "TOTAL"], ["(B:C)", "", "=B5*C5"]], depois: [["TOTAL", "", "QTD", "PREÇO"], ["=F5*G5", "", "(F:G)", ""]],
    ops: ["Copiou para F:G e apagou o original", "Recortou (Ctrl+X) e colou em F5: as fórmulas acompanham", "Excluiu as colunas B e C"], certa: 1,
    keys: ["B5:C8", "Ctrl+X", "F5", "Ctrl+V"], passos: ["Experimente: selecione C5:C8, botão direito › Excluir › Deslocar para a esquerda: o TOTAL vira #REF! (a célula que ele usava sumiu). Ctrl+Z.", "Agora selecione B5:C8, Ctrl+X, clique em F5 e Ctrl+V: os TOTAIS continuam certos e passam a olhar para F e G.", "Recortar leva as ligações junto. Copiar e depois apagar o original deixa #REF!."],
    tarefa: "Leve a tabela B5:C8 para F5:G8 com Ctrl+X e Ctrl+V. Os TOTAIS em D5:D8 têm que continuar certos.",
    monta: function (ws) { ws.getRange("B4:D4").values = [["QTD", "PREÇO", "TOTAL"]]; ws.getRange("B5:C8").values = [[4, 2.5], [10, 1.2], [3, 9], [7, 4]]; ws.getRange("D5:D8").formulasR1C1 = [["=RC[-2]*RC[-1]"], ["=RC[-2]*RC[-1]"], ["=RC[-2]*RC[-1]"], ["=RC[-2]*RC[-1]"]]; ws.getRange("F4:G4").values = [["(destino)", ""]]; },
    confere: async function (W, ctx) { var d = await lerF(W, ctx, "D5:D8"), b = await lerF(W, ctx, "B5:C8"), fg = await lerF(W, ctx, "F5:G8"), T = [10, 12, 27, 28];
      return todasF(d) && d.formulas.every(function (l) { return /F\d/.test(l[0].toUpperCase()) && /G\d/.test(l[0].toUpperCase()); }) && bate(d, function (i) { return T[i]; }) && b.values.every(function (l) { return l.every(function (v) { return v === ""; }); }) && perto(fg.values[0][0], 4); } }
];

// desloca endereços A1 ("B5:C16", "$F$5", "5:5") para o bloco da mágica atual
function desloca(a, off) {
  return String(a).replace(/(\$?[A-Z]{1,2}\$?)(\d+)/g, function (m, c, l) { return c + (+l + off); }).replace(/^(\d+):(\d+)$/, function (m, x, y) { return (+x + off) + ":" + (+y + off); });
}
function bloco(ws, off) { return { off: off, getRange: function (a) { return ws.getRange(desloca(a, off)); } }; }
// desloca os endereços citados nos textos; F2, F3 e F4 soltos são teclas; A1 do arquivo novo e nomes de arquivo não mudam
function dTxt(t, off) {
  return String(t).replace(/(^|[^A-Za-z0-9_\[])(\$?)([B-K])(\$?)(\d+)\b/g, function (m, pre, d1, c, d2, l, pos, s) {
    if (c === "F" && !d1 && !d2 && (l === "2" || l === "3" || l === "4") && s.charAt(pos + m.length) !== ":" && pre !== ":") return m;
    return pre + d1 + c + d2 + (+l + off);
  });
}

function comando(c) {
  injeta();
  var ABA = "COMANDO E06", k = 0, est = 0, t0 = performance.now(), acertou = false, tSua = 0;
  var prox = 4, off = 0, criada = false;
  function offDe(M) { return prox + M.passos.length; }
  function mostra() {
    PALCO.paraTudo(); relogio(t0);
    var M = MAGICAS[k];
    R.innerHTML = topoEtapa("PARA ONDE A FÓRMULA <span>OLHA?</span>", true) +
      '<div class="trilha">' + MAGICAS.map(function (x, i) { return '<i class="' + (i < k ? "feito" : i === k ? "atual" : "") + '"></i>'; }).join("") + "</div>" +
      '<div class="caixa obst entra"><div class="etiq">Mágica ' + (k + 1) + " de " + MAGICAS.length + '</div><div class="tarefa">' + esc(M.t) + "</div>" +
      '<div class="antesdepois"><div><small>ANTES</small>' + PALCO.tabelaHTML(M.antes, true) + '</div><div class="seta">➜</div><div><small>DEPOIS</small>' + PALCO.tabelaHTML(M.depois, true) + "</div></div>" +
      '<div id="zona"><div class="dica">Como foi feito? Escolha antes de ver o truque:</div><div class="opcoes">' +
      M.ops.map(function (o, i) { return '<button class="sec op" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div></div>" +
      '<div class="estrelas" id="est"></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button class="sec" id="btPula">PULAR ▶</button></div>';
    PALCO.ligaSair();
    document.getElementById("subt").textContent = "⭐ " + est + " de " + MAGICAS.length * 3;
    document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btPula").onclick = avanca;
    R.querySelectorAll(".op").forEach(function (b) {
      b.onclick = function () {
        acertou = +b.dataset.i === M.certa;
        R.querySelectorAll(".op").forEach(function (x) { x.disabled = true; if (+x.dataset.i === M.certa) x.classList.add("certo"); });
        if (!acertou) b.classList.add("errado");
        PALCO.som(acertou ? "ok" : "erro"); revela(M);
      };
    });
  }
  function revela(M) {
    var z = document.getElementById("zona");
    z.insertAdjacentHTML("beforeend", '<div class="entra" style="margin-top:12px"><div class="etiq">' + (acertou ? "Acertou! É truque:" : "Era truque:") + '</div>' +
      '<div class="teclas" id="tec"></div><ol class="passos">' + M.passos.map(function (p) { return "<li>" + esc(dTxt(p, offDe(M))) + "</li>"; }).join("") + "</ol>" +
      '<div class="linha"><button id="btSua">SUA VEZ ▶ fazer na planilha</button></div></div>');
    PALCO.teclas(document.getElementById("tec"), M.keys, 0);
    document.getElementById("btSua").onclick = function () { suaVez(M); };
  }
  async function suaVez(M) {
    try {
      if (!criada) { await PALCO.aba(ABA); criada = true; prox = 4; }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (v.isNullObject) { ctx.workbook.worksheets.add(ABA); prox = 4; await ctx.sync(); } });
      off = offDe(M);
      if (M.prepara) await M.prepara(off);
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA); ws.activate();
        if (prox === 4) { var t = ws.getRange("B2"); t.values = [["PARA ONDE A FÓRMULA OLHA? · seu resumo de referências"]]; t.format.font.bold = true; t.format.font.size = 16; t.format.font.color = "#A0442F"; ws.getRange("B:K").format.columnWidth = 80; }
        var base = prox, P = M.passos.length;
        var tit = ws.getRange("B" + base + ":K" + base); tit.values = [["MÁGICA " + (k + 1) + " · " + M.t, "", "", "", "", "", "", "", "", ""]];
        tit.format.fill.color = "#001838"; tit.format.font.color = "#FFFFFF"; tit.format.font.bold = true;
        ws.getRange("B" + (base + 1)).values = [["TAREFA: " + dTxt(M.tarefa, off)]]; ws.getRange("B" + (base + 1)).format.font.color = "#A0442F"; ws.getRange("B" + (base + 1)).format.font.bold = true;
        ws.getRange("B" + (base + 2)).values = [["TECLAS: " + M.keys.join(" + ")]]; ws.getRange("B" + (base + 2)).format.font.italic = true;
        ws.getRange("B" + (base + 3) + ":B" + (base + 2 + P)).values = M.passos.map(function (p, i) { return [(i + 1) + ". " + dTxt(p, off)]; });
        ws.getRange("B" + (base + 3) + ":B" + (base + 2 + P)).format.font.color = "#4F6228";
        M.base = base; M.off = off;
        var W = bloco(ws, off); M.monta.call(M, W);
        var cab = W.getRange("B4:K4"); cab.format.font.bold = true; cab.format.fill.color = "#E8EEF6";
        prox = M.fim + off + 3;
        W.getRange("B5").select();
        await ctx.sync();
      });
    } catch (e) { var z0 = document.getElementById("zona"); if (z0) z0.insertAdjacentHTML("beforeend", '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"); return; }
    var z = document.getElementById("zona");
    z.innerHTML = '<div class="etiq">Sua vez</div><div class="tarefa" style="font-size:16px">' + esc(dTxt(M.tarefa, off)) + '</div><div class="teclas" id="tec"></div>' +
      '<div class="dica">Na aba COMANDO E06, o bloco da mágica ' + (k + 1) + ' foi montado embaixo dos anteriores, com o passo a passo. Faça lá; eu confiro sozinho. No fim, a aba vira o seu resumo de referências.</div>';
    PALCO.teclas(document.getElementById("tec"), M.keys, 1);
    tSua = performance.now();
    var feito = false;
    PALCO.vigia(async function () {
      if (feito) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA);
        if (await M.confere.call(M, bloco(ws, off), ctx)) {
          feito = true;
          var tt = ws.getRange("B" + M.base + ":K" + M.base); tt.format.fill.color = "#2E9E5B"; ws.getRange("K" + M.base).values = [["✔ FEITO"]];
          await ctx.sync();
          var e = 1 + (acertou ? 1 : 0) + (performance.now() - tSua < 90000 ? 1 : 0);
          est += e; PALCO.som("ok"); PALCO.celebra(document.getElementById("est"), "⭐".repeat(e), 900);
          setTimeout(avanca, 1100);
        }
      });
    }, 900);
  }
  async function fim() {
    PALCO.paraTudo(); PALCO.som("fim"); apagaPonto();
    var tempo = (performance.now() - t0) / 1000;
    R.innerHTML = PALCO.topo("MÁGICAS <span>REVELADAS</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + fmt(tempo * 1000) +
      '</b><small>TEMPO</small></div><div><b>' + est + "/" + MAGICAS.length * 3 + '</b><small>ESTRELAS</small></div><div><b>10/10</b><small>MÁGICAS</small></div></div>' +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    var ok = await PALCO.registra(c, "comando", { concluida: true, estrelas: est, tempo_s: Math.round(tempo), detalhes: {} });
    document.getElementById("m").textContent = (ok ? "Gravado! Agora a rodada 2 do Cadeado Relâmpago está liberada." : "Guardado para enviar depois.") + " Sua aba COMANDO E06 virou um resumo das referências: salve a pasta para consultar depois.";
  }
  var CH = "palco_cmd6_" + PALCO.S.usuario;
  function salvaPonto() { try { localStorage.setItem(CH, JSON.stringify({ k: k, est: est, prox: prox })); } catch (e) {} }
  function apagaPonto() { try { localStorage.removeItem(CH); } catch (e) {} }
  function avanca() { k++; salvaPonto(); if (k < MAGICAS.length) mostra(); else fim(); }
  var ck = null; try { ck = JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) {}
  if (ck && ck.k > 0 && ck.k < MAGICAS.length) {
    R.innerHTML = PALCO.topo("PARA ONDE A FÓRMULA <span>OLHA?</span>") + '<div class="caixa entra"><div class="etiq">Você parou na mágica ' + (ck.k + 1) + ' de ' + MAGICAS.length + '</div>' +
      '<div class="tarefa" style="font-size:16px">⭐ ' + ck.est + ' estrelas até aqui. Quer continuar de onde parou?</div>' +
      '<div class="dica" style="margin-top:8px">Continuar mantém a aba COMANDO E06 com os blocos já feitos. Recomeçar apaga a aba e volta para a mágica 1.</div>' +
      '<div class="linha"><button id="btCont">CONTINUAR ▶</button><button class="sec" id="btZero">RECOMEÇAR</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btCont").onclick = function () { k = ck.k; est = ck.est; prox = ck.prox; criada = true; mostra(); };
    document.getElementById("btZero").onclick = function () { apagaPonto(); mostra(); };
  } else mostra();
}

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Explique com as suas palavras: o que acontece com =B5 quando a fórmula é copiada uma célula para baixo? E com =$B$5? E com =$B5?",
    "Na TORRE VIVA, qual fio quase derrubou o prédio (corredor, disjuntor, fachada, andar copiado, prumada 3D, companhia ou vistoria)? Como você percebeu pelo desenho das lâmpadas?",
    "Quando vale a pena dar um NOME a uma célula em vez de usar $?", "Recortar ou copiar: o que cada um faz com as fórmulas que apontavam para a célula? Quando aparece o #REF!?"];
  var h = PALCO.topo("REFLEXÃO") + '<div class="caixa entra">';
  perg.forEach(function (p, i) { h += "<label>" + esc(p) + '</label><textarea id="r' + i + '"></textarea>'; });
  h += '<div class="linha"><button id="btOk">ENVIAR</button><button class="sec" id="btV">VOLTAR</button></div><div id="m" class="msg" style="display:none"></div></div>';
  R.innerHTML = h; PALCO.ligaSair();
  document.getElementById("btV").onclick = PALCO.voltar;
  document.getElementById("btOk").onclick = async function () {
    var resp = perg.map(function (p, i) { return document.getElementById("r" + i).value.trim(); });
    var m = document.getElementById("m"); m.style.display = "";
    if (resp.some(function (x) { return x.length < 5; })) { m.className = "msg erro"; m.textContent = "Responda todas as perguntas com pelo menos uma frase."; return; }
    m.className = "msg"; m.textContent = "Enviando...";
    var ok = await PALCO.registra(c, "reflexao", { concluida: true, estrelas: 0, tempo_s: 0, detalhes: { respostas: resp } });
    m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Reflexão enviada. Bom trabalho hoje!" : "Guardada para enviar depois.";
    setTimeout(PALCO.voltar, 1300);
  };
}

// partes grandes em arquivos próprios, carregadas só quando o aluno entra nelas
var extras = {};
function extra(arq, titulo) {
  return function (c) {
    if (extras[arq]) { extras[arq](c); return; }
    R.innerHTML = PALCO.topo(titulo) + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/" + arq + "?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { extras[arq] = new Function("PALCO", js)(PALCO); extras[arq](c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

if (PALCO.teste) PALCO.teste.e06 = { CADEADOS: CADEADOS, iguaisF: iguaisF, norm: norm, MAGICAS: MAGICAS, dTxt: dTxt, desloca: desloca };

PALCO.modulos[6] = {
  etapas: [
    { id: "aquec1", ic: "🔒", t: "Aquecimento · Cadeado Relâmpago (rodada 1)", d: "12 referências com clique e F4, outra aba e nome, com as teclas à vista", min: 15, abrir: function (c) { rodada(c, "aquec1", 1); } },
    { id: "comando", ic: "🧭", t: "Para onde a fórmula olha?", d: "10 mágicas: adivinhe, veja o truque e faça você", min: 35, abrir: comando },
    { id: "aquec2", ic: "🔥", t: "Cadeado Relâmpago (rodada 2)", d: "12 referências gêmeas, agora sem cola", min: 5, abrir: function (c) { rodada(c, "aquec2", 2); } },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Referências", d: "24 obstáculos, 3 por tipo de referência", min: 45, abrir: extra("e06_pista.js", "PISTA <span>NINJA</span>") },
    { id: "desafio", ic: "🏢", t: "Desafio TORRE VIVA", d: "7 fases · ligue o Edifício Aurora com referências e resista aos eventos do Seu Jair", min: 70, abrir: extra("e06_torre.js", "TORRE <span>VIVA</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
