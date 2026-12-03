// PALCO EXCEL · Encontro 05 · Fórmulas e operadores
// Etapas: Conta Relâmpago (rodada 1) · O que o Excel calcula? (10 mágicas) · Conta Relâmpago (rodada 2) · Pista Ninja · BATALHA NAVAL DO SONAR · Reflexão
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function topoEtapa(t, rel) {
  return PALCO.topo(t) + (rel ? '<div class="topo"><div class="sub" style="margin:0" id="subt"></div><div class="relogio" id="rel">00:00.0</div></div>' : "");
}
function relogio(t0) { return PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100); }
function eFormula(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function perto(v, e) { return typeof e === "number" ? typeof v === "number" && Math.abs(v - e) < 1e-6 : semAcento(v) === semAcento(e); }
var CSS5 = ".fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 3px;line-height:1.15}.fr span:first-child{border-bottom:2px solid currentColor;padding:0 3px}" +
  ".mat{font-family:'Cambria Math',Cambria,Georgia,serif;font-size:19px;font-weight:700;color:#F3E9D2}.mat sup{font-size:12px}.raiz{border-top:2px solid currentColor;padding:0 2px}" +
  ".kmini{display:inline-block;min-width:20px;padding:1px 6px;margin:1px;border-radius:4px;background:#F3E9D2;color:#1B1B1B;font:700 11px Consolas,monospace;box-shadow:0 2px 0 #8C7B66}";
function injeta() { if (!document.getElementById("e05css")) { var s = document.createElement("style"); s.id = "e05css"; s.textContent = CSS5; document.head.appendChild(s); } }

// ======================================================================= AQUECIMENTO · CONTA RELÂMPAGO
// A conta aparece em notação de caderno; o aluno escreve a FÓRMULA na planilha. Só vale fórmula, com os números da conta.
function fr(a, b) { return '<span class="fr"><span>' + a + "</span><span>" + b + "</span></span>"; }
var CONTAS = [
  [ // rodada 1 (com as teclas)
    { m: "1234 + 5678", lin: "1234 + 5678", n: ["1234", "5678"], v: 6912, k: ["=", "1234", "+", "5678", "Enter"] },
    { m: "37 × 48", lin: "37 × 48", n: ["37", "48"], v: 1776, k: ["=", "37", "*", "48", "Enter"] },
    { m: "1000 ÷ 8", lin: "1000 ÷ 8", n: ["1000", "8"], v: 125, k: ["=", "1000", "/", "8", "Enter"] },
    { m: "2<sup>10</sup>", lin: "2 elevado a 10", n: ["2", "10"], v: 1024, k: ["=", "2", "^", "10", "Enter"] },
    { m: "15% de 240", lin: "15% de 240", n: ["15", "240"], v: 36, k: ["=", "240", "*", "15", "%"] },
    { m: fr("12 + 8", "5 − 3"), lin: "(12 + 8) ÷ (5 − 3)", n: ["12", "8", "5", "3"], v: 10, k: ["=", "(12+8)", "/", "(5-3)"] },
    { m: "3 × 4<sup>2</sup>", lin: "3 × 4²", n: ["3", "4", "2"], v: 48, k: ["=", "3", "*", "4", "^", "2"] },
    { m: "(3 × 4)<sup>2</sup>", lin: "(3 × 4)²", n: ["3", "4", "2"], v: 144, k: ["=", "(3*4)", "^", "2"] },
    { m: "média = " + fr("7 + 8 + 9", "3"), lin: "média de 7, 8 e 9", n: ["7", "8", "9", "3"], v: 8, k: ["=", "(7+8+9)", "/", "3"] },
    { m: "√<span class=\"raiz\">144</span>", lin: "raiz quadrada de 144", n: ["144"], v: 12, k: ["=", "144", "^", "(1/2)"] },
    { m: "SÃO ⊕ PAULO", lin: "junte SÃO, um espaço e PAULO", n: [], v: "SÃO PAULO", txt: true, k: ["=", "\"SÃO\"", "&", "\" \"", "&", "\"PAULO\""] },
    { m: "100 − 2 × (3 + 4)<sup>2</sup>", lin: "100 − 2 × (3 + 4)²", n: ["100", "2", "3", "4"], v: 2, k: ["=", "100", "-", "2", "*", "(3+4)", "^", "2"] }],
  [ // rodada 2: contas gêmeas (mesma estrutura, números novos), sem as teclas
    { m: "4321 + 8765", lin: "4321 + 8765", n: ["4321", "8765"], v: 13086 },
    { m: "56 × 29", lin: "56 × 29", n: ["56", "29"], v: 1624 },
    { m: "2000 ÷ 16", lin: "2000 ÷ 16", n: ["2000", "16"], v: 125 },
    { m: "3<sup>5</sup>", lin: "3 elevado a 5", n: ["3", "5"], v: 243 },
    { m: "25% de 480", lin: "25% de 480", n: ["25", "480"], v: 120 },
    { m: fr("15 + 9", "7 − 3"), lin: "(15 + 9) ÷ (7 − 3)", n: ["15", "9", "7", "3"], v: 6 },
    { m: "2 × 5<sup>3</sup>", lin: "2 × 5³", n: ["2", "5", "3"], v: 250 },
    { m: "(2 × 5)<sup>3</sup>", lin: "(2 × 5)³", n: ["2", "5", "3"], v: 1000 },
    { m: "média = " + fr("6 + 9 + 12", "3"), lin: "média de 6, 9 e 12", n: ["6", "9", "12", "3"], v: 9 },
    { m: "√<span class=\"raiz\">225</span>", lin: "raiz quadrada de 225", n: ["225"], v: 15 },
    { m: "BOA ⊕ SORTE", lin: "junte BOA, um espaço e SORTE", n: [], v: "BOA SORTE", txt: true },
    { m: "200 − 3 × (2 + 5)<sup>2</sup>", lin: "200 − 3 × (2 + 5)²", n: ["200", "3", "2", "5"], v: 53 }]];
// a conta vale se: é fórmula, tem operador, tem todos os números da conta e o resultado bate
function contaOk(C, f, v) {
  f = String(f == null ? "" : f);
  if (!eFormula(f)) return false;
  var corpo = f.slice(1);
  if (!/[+\-*\/^&%]|SQRT\(/i.test(corpo)) return false;
  if (C.txt) return /&/.test(corpo) && perto(v, C.v);
  if (!C.n.every(function (x) { return corpo.indexOf(x) >= 0; })) return false;
  return perto(v, C.v);
}
function rodada(c, id, n) {
  injeta();
  var CR1 = "palco_r1e05_" + PALCO.S.usuario, t1 = null, L = CONTAS[n - 1];
  try { t1 = +localStorage.getItem(CR1) || null; } catch (e) {}
  t1 = t1 || +(PALCO.S.prog[c + "/aquec1"] || {}).tempo_s || null;
  var regra = n === 1 ? "Cada conta do caderno vira uma FÓRMULA na coluna D da aba AQUECIMENTO E05. As teclas estão aqui: decore enquanto faz!"
    : "Contas gêmeas, agora sem cola. Quantas vezes mais rápido você ficou?";
  R.innerHTML = topoEtapa("CONTA <span>RELÂMPAGO " + n + "</span>", true) +
    '<div class="caixa entra"><div class="etiq">Rodada ' + n + (n === 2 && t1 ? " · sua rodada 1: " + fmt(t1 * 1000) : "") + '</div><div class="tarefa" style="font-size:15px">' + esc(regra) + "</div>" +
    '<div class="dica" style="margin-top:4px">Só vale fórmula: comece com =, use os números da conta e os operadores. Digitar o resultado não conta.</div>' +
    '<div id="lista" style="margin-top:8px"></div><div class="estrelas" id="est"></div></div>' +
    '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btP" style="display:none">PARAR</button><button class="sec" id="btV">VOLTAR</button></div>' +
    '<div class="msg" id="m">A aba AQUECIMENTO E05 será criada com as 12 contas.</div>';
  PALCO.ligaSair();
  document.getElementById("lista").innerHTML = L.map(function (d, i) {
    return '<div style="display:flex;gap:8px;align-items:center;margin:6px 0;border-top:1px solid rgba(255,255,255,.07);padding-top:5px"><b id="ok' + i + '" style="width:18px">⬜</b>' +
      '<span style="width:20px;font-size:11px;opacity:.7">' + (i + 1) + '</span><span class="mat" style="flex:1">' + d.m + "</span>" +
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
      : '<div><b>' + fmt(tempo * 1000) + '</b><small>SEU TEMPO</small></div><div><b>' + certos + '/12</b><small>CONTAS</small></div><div><b>' + "⭐".repeat(est) + '</b><small>ESTRELAS</small></div>') + "</div>");
  }
  document.getElementById("btC").onclick = async function () {
    try {
      await PALCO.aba("AQUECIMENTO E05");
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("AQUECIMENTO E05");
        ws.showGridlines = false;
        ws.getRange("B2").values = [["⚡ CONTA RELÂMPAGO · rodada " + n]]; ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
        var cab = ws.getRange("B4:E4"); cab.values = [["Nº", "A CONTA DO CADERNO", "SUA FÓRMULA ✍️", "STATUS"]];
        cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true;
        ws.getRange("C5:C16").numberFormat = L.map(function () { return ["@"]; });
        ws.getRange("B5:C16").values = L.map(function (d, i) { return [i + 1, d.lin]; });
        ws.getRange("D5:D16").format.fill.color = "#FFF6D6"; ws.getRange("D5:D16").format.font.bold = true; ws.getRange("D5:D16").format.font.size = 12;
        ws.getRange("B:B").format.columnWidth = 30; ws.getRange("C:C").format.columnWidth = 230; ws.getRange("D:D").format.columnWidth = 150; ws.getRange("E:E").format.columnWidth = 70;
        ws.getRange("5:16").format.rowHeight = 22; ws.getRange("B5:E16").format.verticalAlignment = "Center"; ws.getRange("C5:C16").format.font.size = 12;
        var g = ws.getRange("B4:E16");
        ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
        ws.getRange("D5").select();
        await ctx.sync();
      });
    } catch (e) { var m0 = document.getElementById("m"); m0.className = "msg erro"; m0.textContent = "Erro no Excel: " + e.message; return; }
    document.getElementById("btC").style.display = "none"; document.getElementById("btP").style.display = "";
    document.getElementById("m").textContent = "Valendo! Cada fórmula certa ganha ✅.";
    t0 = performance.now(); relogio(t0);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("AQUECIMENTO E05"), r = ws.getRange("D5:D16").load("formulas,values");
        await ctx.sync();
        var tot = 0, st = [];
        L.forEach(function (d, i) {
          var ok = contaOk(d, r.formulas[i][0], r.values[i][0]); if (ok) tot++;
          st.push([ok ? "✅" : (r.formulas[i][0] !== "" && !eFormula(r.formulas[i][0]) ? "sem =" : "")]);
          var el = document.getElementById("ok" + i); if (el) el.textContent = ok ? "✅" : "⬜";
        });
        ws.getRange("E5:E16").values = st;
        await ctx.sync();
        ult = tot;
        if (tot === 12) fim(true, 12);
      });
    }, 700);
  };
  document.getElementById("btP").onclick = function () { fim(false, ult); };
}

// ======================================================================= O QUE O EXCEL CALCULA? (10 mágicas)
async function lerF(W, ctx, a) { var r = W.getRange(a).load("formulas,values,text"); await ctx.sync(); return r; }
function todasF(r) { return r.formulas.every(function (l) { return l.every(eFormula); }); }
function bate(r, fn) { return r.values.every(function (l, i) { return l.every(function (v, j) { return perto(v, fn(i, j)); }); }); }
var ITENS = [["Parafuso", 40, 0.35], ["Porca", 25, 0.2], ["Arruela", 60, 0.1], ["Rebite", 15, 1.25], ["Bucha", 8, 2.5], ["Mola", 12, 3.75]];
var MAGICAS = [
  { fim: 10, t: "A CONTA QUE FICOU TEXTO", antes: [["CONTA"], ["120+35"]], depois: [["CONTA"], ["155"]],
    ops: ["Apertou Enter com mais força", "Começou com o sinal de = (igual)", "Mudou o formato para Número"], certa: 1,
    keys: ["=", "120", "+", "35", "Enter"], passos: ["Clique em C5 e digite =120+35. Enter.", "A célula mostra 155, e a barra de fórmulas continua mostrando =120+35. Sem o =, o Excel acha que é texto.", "Faça o mesmo de C6 a C10, com as contas da coluna B."],
    tarefa: "Em C5:C10, escreva cada conta da coluna B como FÓRMULA (começando com =).", v: [155, 29, 450, 999, 18, 1000],
    monta: function (ws) { ws.getRange("B4:C4").values = [["CONTA (texto)", "FÓRMULA"]]; ws.getRange("B5:B10").numberFormat = [["@"], ["@"], ["@"], ["@"], ["@"], ["@"]];
      ws.getRange("B5:B10").values = [["120+35"], ["48-19"], ["250+75+125"], ["1000-1"], ["3+4+5+6"], ["999+1"]]; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "C5:C10"), V = this.v; return todasF(r) && bate(r, function (i) { return V[i]; }); } },
  { fim: 10, t: "O CARRINHO QUE SE SOMA SOZINHO", antes: [["QTD", "PREÇO", "TOTAL"], ["40", "0,35", "?"]], depois: [["QTD", "PREÇO", "TOTAL"], ["40", "0,35", "14"]],
    ops: ["Fez a conta na calculadora e digitou 14", "=C5*D5, clicando nas células", "Digitou =40*0,35"], certa: 1,
    keys: ["=", "clique na QTD", "*", "clique no PREÇO", "Enter"], passos: ["Em E5, digite = e CLIQUE em C5 (a QTD): o endereço entra na fórmula.", "Digite * e clique em D5 (o PREÇO). Enter.", "Mude uma QTD: o TOTAL muda sozinho. Com o endereço, a fórmula usa o valor que estiver na célula; com o número digitado, não."],
    tarefa: "Calcule o TOTAL (E5:E10) = QTD × PREÇO usando os ENDEREÇOS das células.",
    monta: function (ws) { ws.getRange("B4:E4").values = [["ITEM", "QTD", "PREÇO", "TOTAL"]]; ws.getRange("B5:D10").values = ITENS; ws.getRange("D5:D10").numberFormat = ITENS.map(function () { return ['"R$" #,##0.00']; }); },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "E5:E10");
      return r.formulas.every(function (l) { return eFormula(l[0]) && (String(l[0]).match(/\$?[A-Z]+\$?\d+/g) || []).length >= 2; }) && bate(r, function (i) { return ITENS[i][1] * ITENS[i][2]; }); } },
  { fim: 10, t: "O QUADRADO E O CUBO", antes: [["LADO", "ÁREA", "VOLUME"], ["3", "?", "?"]], depois: [["LADO", "ÁREA", "VOLUME"], ["3", "9", "27"]],
    ops: ["Digitou 9 e 27", "Potência com ^: =C5^2 e =C5^3", "Usou o ² do teclado"], certa: 1,
    keys: ["=", "C5", "^", "2", "Enter"], passos: ["Em D5: =C5^2. No teclado ABNT2, o ^ fica na tecla do ~ com Shift; aperte e depois a próxima tecla.", "Em E5: =C5^3. Desça as duas até a linha 10.", "Potência com fração também vale: =144^(1/2) é a raiz quadrada (dá 12)."],
    tarefa: "Calcule a ÁREA (D5:D10 = lado²) e o VOLUME (E5:E10 = lado³) com o ^.", lados: [3, 5, 1.5, 10, 12, 0.5],
    monta: function (ws) { ws.getRange("B4:E4").values = [["PEÇA", "LADO (cm)", "ÁREA (cm²)", "VOLUME (cm³)"]]; ws.getRange("B5:C10").values = this.lados.map(function (x, i) { return ["Cubo " + (i + 1), x]; }); },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:E10"), Lx = this.lados;
      return r.formulas.every(function (l) { return l.every(function (f) { return eFormula(f) && /\^/.test(f); }); }) && bate(r, function (i, j) { return Math.pow(Lx[i], j + 2); }); } },
  { fim: 10, t: "O & QUE COLA TEXTO", antes: [["NOME", "SOBRENOME", "COMPLETO"], ["Ana", "Lima", "?"]], depois: [["NOME", "SOBRENOME", "COMPLETO"], ["Ana", "Lima", "Ana Lima"]],
    ops: ["Copiou e colou os dois pedaços", "=B5&\" \"&C5", "Mesclou as células"], certa: 1,
    keys: ["=", "B5", "&", "\" \"", "&", "C5"], passos: ["Em D5: =B5&\" \"&C5. O \" \" é um espaço entre aspas.", "Texto fixo vai sempre entre aspas: =\"Sr. \"&C5 dá Sr. Lima.", "O & junta o VALOR guardado, não a aparência: uma data 30/11/2026 vira 46356 (lembra da E04?)."],
    tarefa: "Monte o NOME COMPLETO em D5:D10: nome, um espaço, sobrenome.", p: [["Ana", "Lima"], ["Bruno", "Sá"], ["Caio", "Nunes"], ["Duda", "Prado"], ["Edu", "Rocha"], ["Gabi", "Leal"]],
    monta: function (ws) { ws.getRange("B4:D4").values = [["NOME", "SOBRENOME", "COMPLETO"]]; ws.getRange("B5:C10").values = this.p; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D10"), P = this.p; return r.formulas.every(function (l) { return eFormula(l[0]) && /&/.test(l[0]); }) && bate(r, function (i) { return P[i][0] + " " + P[i][1]; }); } },
  { fim: 10, t: "A MÉDIA QUE MENTIA", antes: [["N1", "N2", "N3", "MÉDIA"], ["6", "8", "10", "17,33"]], depois: [["N1", "N2", "N3", "MÉDIA"], ["6", "8", "10", "8"]],
    ops: ["O Excel errou a conta", "Faltaram parênteses: a divisão vem antes da soma", "Precisa de uma função"], certa: 1,
    keys: ["F2", "(", "...", ")", "/3", "Enter"], passos: ["Ordem do Excel: ( ) → ^ → * e / → + e − → &.", "=C5+D5+E5/3 divide só a última nota por 3. Conserte para =(C5+D5+E5)/3 e desça.", "Curiosidade: =-3^2 dá 9, porque o Excel aplica o sinal de menos antes da potência. Para dar −9: =-(3^2)."],
    tarefa: "As MÉDIAS (F5:F10) estão erradas. Conserte as fórmulas.", n: [[6, 8, 10], [7, 7, 4], [9, 5, 10], [3, 8, 7], [10, 10, 7], [5, 6, 4]],
    monta: function (ws) { ws.getRange("B4:F4").values = [["ALUNO", "N1", "N2", "N3", "MÉDIA"]]; ws.getRange("B5:E10").values = this.n.map(function (x, i) { return [["Ana", "Bia", "Caio", "Davi", "Eva", "Gil"][i]].concat(x); });
      ws.getRange("F5:F10").formulasR1C1 = this.n.map(function () { return ["=RC[-3]+RC[-2]+RC[-1]/3"]; }); },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "F5:F10"), Nn = this.n; return r.formulas.every(function (l) { return eFormula(l[0]) && /\(/.test(l[0]); }) && bate(r, function (i) { return (Nn[i][0] + Nn[i][1] + Nn[i][2]) / 3; }); } },
  { fim: 10, t: "AS CORES DA FÓRMULA", antes: [["JAN", "FEV", "MAR", "TRIM."], ["10", "20", "30", "30"]], depois: [["JAN", "FEV", "MAR", "TRIM."], ["10", "20", "30", "60"]],
    ops: ["Apagou e digitou o total certo", "F2: as cores mostram que falta o MAR", "Ctrl+Z até voltar"], certa: 1,
    keys: ["F2", "ver as cores", "corrigir", "Enter"], passos: ["Clique no primeiro TRIM. e aperte F2: cada endereço da fórmula ganha uma cor, e a mesma cor aparece em volta da célula.", "A fórmula soma só JAN e FEV: falta a caixa colorida do MAR. Conserte para somar os três meses e desça.", "Com o cursor em cima de um endereço, F4 coloca cifrões nele ($ antes da coluna e da linha). Só olhe: é o assunto do Encontro 06."],
    tarefa: "Os totais do trimestre (coluna TRIM.) esqueceram um mês. Use F2 e conserte as 6 linhas.", v: [[10, 20, 30], [12, 8, 15], [30, 25, 40], [7, 9, 11], [50, 45, 60], [18, 22, 20]],
    monta: function (ws) { ws.getRange("B4:F4").values = [["SETOR", "JAN", "FEV", "MAR", "TRIM."]]; ws.getRange("B5:E10").values = this.v.map(function (x, i) { return [["Corte", "Solda", "Pintura", "Montagem", "Expedição", "Estoque"][i]].concat(x); });
      ws.getRange("F5:F10").formulasR1C1 = this.v.map(function () { return ["=RC[-3]+RC[-2]"]; }); },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "F5:F10"), V = this.v; return todasF(r) && bate(r, function (i) { return V[i][0] + V[i][1] + V[i][2]; }); } },
  { fim: 34, t: "A FÓRMULA QUE DESCE", antes: [["QTD", "PREÇO", "TOTAL"], ["2", "5", "=B5*C5"], ["3", "4", "?"], ["...", "...", "?"]], depois: [["QTD", "PREÇO", "TOTAL"], ["2", "5", "10"], ["3", "4", "12"], ["...", "...", "(30 linhas)"]],
    ops: ["Digitou a fórmula em cada linha", "Duplo clique na alça (ou Ctrl+D / Ctrl+Enter)", "Copiou o resultado de cima"], certa: 1,
    keys: ["Duplo clique", "na alça"], passos: ["A fórmula de D5 já existe: =B5*C5.", "Clique em D5 e dê DUPLO CLIQUE no quadradinho do canto (a alça): a fórmula desce até o fim da tabela.", "Outros jeitos: selecione D5:D34 e Ctrl+D; ou selecione D5:D34, digite a fórmula e Ctrl+Enter. Clique em D20: virou =B20*C20, porque o endereço anda junto."],
    tarefa: "Leve a fórmula de D5 para D5:D34 de uma vez só.",
    monta: function (ws) { ws.getRange("B4:D4").values = [["QTD", "PREÇO", "TOTAL"]]; var d = []; for (var i = 0; i < 30; i++) d.push([(i * 7) % 13 + 1, (i * 5) % 9 + 2]); this.d = d;
      ws.getRange("B5:C34").values = d; ws.getRange("D5").formulasR1C1 = [["=RC[-2]*RC[-1]"]]; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D34"), D = this.d; return todasF(r) && bate(r, function (i) { return D[i][0] * D[i][1]; }); } },
  { fim: 12, t: "O TOTAL FALSO", antes: [["QTD", "PREÇO", "TOTAL"], ["4", "3", "12"]], depois: [["QTD", "PREÇO", "TOTAL"], ["4", "3", "=B5*C5"]],
    ops: ["Conferiu um por um na calculadora", "Ctrl+' mostra as fórmulas: os falsos aparecem como número", "Pintou os totais de amarelo"], certa: 1,
    keys: ["Ctrl", "'"], passos: ["Aperte Ctrl+' (a tecla ao lado do 1): a planilha mostra as FÓRMULAS no lugar dos resultados.", "Os totais que aparecem como número foram digitados à mão: se a QTD mudar, eles não mudam.", "Troque os falsos por fórmula e aperte Ctrl+' de novo para voltar ao normal."],
    tarefa: "Três TOTAIS em D5:D12 são falsos (digitados à mão). Ache com Ctrl+' e troque por fórmula.", falsos: [1, 4, 6],
    d: [[4, 3], [6, 12], [10, 7], [3, 25], [8, 9], [15, 4], [2, 33], [11, 6]],
    monta: function (ws) { var F = this.falsos, D = this.d; ws.getRange("B4:D4").values = [["QTD", "PREÇO", "TOTAL"]]; ws.getRange("B5:C12").values = D;
      D.forEach(function (x, i) { var c = ws.getRange("D" + (5 + i)); if (F.indexOf(i) >= 0) c.values = [[x[0] * x[1]]]; else c.formulasR1C1 = [["=RC[-2]*RC[-1]"]]; }); },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D12"), D = this.d; return todasF(r) && bate(r, function (i) { return D[i][0] * D[i][1]; }); } },
  { fim: 11, t: "A SOMA RELÂMPAGO", antes: [["JAN", "FEV", "MAR", "TOTAL"], ["10", "20", "30", "?"], ["?", "?", "?", "?"]], depois: [["JAN", "FEV", "MAR", "TOTAL"], ["10", "20", "30", "60"], ["(somas)", "", "", ""]],
    ops: ["Somou célula por célula com +", "Alt+= com a tabela selecionada (linha e coluna vazias junto)", "Usou a calculadora"], certa: 1,
    keys: ["Selecionar", "Alt", "="], passos: ["Selecione C5:F11: os números, mais a coluna TOTAL e a linha TOTAL, que estão vazias.", "Aperte Alt+= (Autossoma): o Excel escreve =SOMA(...) em todas as células vazias da borda de uma vez.", "Clique num total e veja =SOMA(C5:E5): é a primeira função do curso, e ela chegou sozinha."],
    tarefa: "Preencha a coluna TOTAL e a linha TOTAL da tabela com Alt+=.", v: [[10, 20, 30], [12, 8, 15], [30, 25, 40], [7, 9, 11], [50, 45, 60], [18, 22, 20]],
    monta: function (ws) { ws.getRange("B4:F4").values = [["LINHA", "JAN", "FEV", "MAR", "TOTAL"]]; ws.getRange("B5:E10").values = this.v.map(function (x, i) { return ["L" + (i + 1)].concat(x); });
      ws.getRange("B11").values = [["TOTAL"]]; ws.getRange("B11:F11").format.font.bold = true; },
    confere: async function (W, ctx) { var a = await lerF(W, ctx, "F5:F10"), b = await lerF(W, ctx, "C11:F11"), V = this.v;
      var soma = function (f) { return eFormula(f) && /SUM\(/i.test(f); };
      var col = V.map(function (x) { return x[0] + x[1] + x[2]; }), lin = [0, 1, 2].map(function (j) { return V.reduce(function (s, x) { return s + x[j]; }, 0); });
      lin.push(col.reduce(function (s, x) { return s + x; }, 0));
      return a.formulas.every(function (l) { return soma(l[0]); }) && b.formulas[0].every(soma) && bate(a, function (i) { return col[i]; }) && bate(b, function (i, j) { return lin[j]; }); } },
  { fim: 10, t: "OS TRÊS ERROS", antes: [["TOTAL", "QTD", "UNIT."], ["600", "", "#DIV/0!"], ["900", "10 un", "#VALOR!"], ["1234567", "2", "####"]], depois: [["TOTAL", "QTD", "UNIT."], ["600", "12", "50"], ["900", "10", "90"], ["1234567", "2", "617.283,50"]],
    ops: ["Apagou as fórmulas que davam erro", "Leu cada erro e consertou o DADO e a LARGURA, não a fórmula", "Escondeu a coluna"], certa: 1,
    keys: ["ler o erro", "consertar o dado", "duplo clique na divisa"], passos: ["#DIV/0! = divisão por zero: a QTD está vazia. A coluna NOTA diz quanto é: digite.", "#VALOR! = conta com texto: \"10 un\" não é número. Deixe só o número.", "#### = o número não cabe: dê duplo clique na divisa da coluna (no cabeçalho, à direita do E). Nenhuma fórmula precisou mudar."],
    tarefa: "Faça o PREÇO UNIT. (E5:E10) mostrar números: conserte os DADOS e a largura, sem mexer nas fórmulas.",
    monta: function (ws) { ws.getRange("B4:F4").values = [["PRODUTO", "TOTAL (R$)", "QTD", "PREÇO UNIT.", "NOTA"]];
      ws.getRange("B5:F10").values = [["Parafuso", 600, "", "", "QTD não digitada: 12"], ["Porca", 900, "10 un", "", ""], ["Arruela", 1234567, 2, "", ""], ["Rebite", 450, 9, "", ""], ["Bucha", 98765, 5, "", ""], ["Mola", 360, 8, "", ""]];
      ws.getRange("E5:E10").formulasR1C1 = [["=RC[-2]/RC[-1]"], ["=RC[-2]/RC[-1]"], ["=RC[-2]/RC[-1]"], ["=RC[-2]/RC[-1]"], ["=RC[-2]/RC[-1]"], ["=RC[-2]/RC[-1]"]];
      ws.getRange("E5:E10").numberFormat = [["#,##0.00"], ["#,##0.00"], ["#,##0.00"], ["#,##0.00"], ["#,##0.00"], ["#,##0.00"]]; ws.getRange("E5:E10").format.font.size = 22; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "E5:E10");
      return todasF(r) && r.values.every(function (l) { return typeof l[0] === "number"; }) && r.text.every(function (l) { return !/#/.test(String(l[0])); }); } }
];

// desloca endereços A1 ("B5:C16", "5:5") para o bloco da mágica atual
function desloca(a, off) {
  return String(a).replace(/([A-Z]+)(\d+)/g, function (m, col, lin) { return col + (+lin + off); })
    .replace(/^(\d+):(\d+)$/, function (m, x, y) { return (+x + off) + ":" + (+y + off); });
}
function bloco(ws, off) { return { getRange: function (a) { return ws.getRange(desloca(a, off)); } }; }
// desloca os endereços citados nos textos; F2 e F4 soltos são teclas, não células
function dTxt(t, off) {
  return String(t).replace(/\b([B-H])(\d+)\b/g, function (m, c, l, pos, s) {
    if (c === "F" && (l === "2" || l === "4") && s.charAt(pos - 1) !== ":" && !/^:\$?[A-Z]/.test(s.slice(pos + m.length))) return m;
    return c + (+l + off);
  });
}

function comando(c) {
  injeta();
  var k = 0, est = 0, t0 = performance.now(), acertou = false, tSua = 0;
  var prox = 4, off = 0, criada = false;
  function offDe(M) { return prox + M.passos.length; }
  function mostra() {
    PALCO.paraTudo(); relogio(t0);
    var M = MAGICAS[k];
    R.innerHTML = topoEtapa("O QUE O EXCEL <span>CALCULA?</span>", true) +
      '<div class="trilha">' + MAGICAS.map(function (x, i) { return '<i class="' + (i < k ? "feito" : i === k ? "atual" : "") + '"></i>'; }).join("") + "</div>" +
      '<div class="caixa obst entra"><div class="etiq">Mágica ' + (k + 1) + " de " + MAGICAS.length + '</div><div class="tarefa">' + esc(M.t) + "</div>" +
      '<div class="antesdepois"><div><small>ANTES</small>' + PALCO.tabelaHTML(M.antes, true) + '</div><div class="seta">➜</div><div><small>DEPOIS</small>' +
      PALCO.tabelaHTML(M.depois, true) + "</div></div>" +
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
        PALCO.som(acertou ? "ok" : "erro");
        revela(M);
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
      if (!criada) { await PALCO.aba("COMANDO E05"); criada = true; prox = 4; }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("COMANDO E05"); await ctx.sync(); if (v.isNullObject) { ctx.workbook.worksheets.add("COMANDO E05"); prox = 4; await ctx.sync(); } });
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("COMANDO E05");
        ws.activate();
        if (prox === 4) {
          var t = ws.getRange("B2"); t.values = [["O QUE O EXCEL CALCULA? · seu resumo de fórmulas"]];
          t.format.font.bold = true; t.format.font.size = 16; t.format.font.color = "#A0442F";
          ws.getRange("B:G").format.columnWidth = 95;
        }
        var base = prox, P = M.passos.length; off = offDe(M);
        var tit = ws.getRange("B" + base + ":G" + base);
        tit.values = [["MÁGICA " + (k + 1) + " · " + M.t, "", "", "", "", ""]];
        tit.format.fill.color = "#001838"; tit.format.font.color = "#FFFFFF"; tit.format.font.bold = true;
        ws.getRange("B" + (base + 1)).values = [["TAREFA: " + dTxt(M.tarefa, off)]];
        ws.getRange("B" + (base + 1)).format.font.color = "#A0442F"; ws.getRange("B" + (base + 1)).format.font.bold = true;
        ws.getRange("B" + (base + 2)).values = [["TECLAS: " + M.keys.join(" + ")]];
        ws.getRange("B" + (base + 2)).format.font.italic = true;
        ws.getRange("B" + (base + 3) + ":B" + (base + 2 + P)).values = M.passos.map(function (p, i) { return [(i + 1) + ". " + dTxt(p, off)]; });
        ws.getRange("B" + (base + 3) + ":B" + (base + 2 + P)).format.font.color = "#4F6228";
        M.base = base;
        var W = bloco(ws, off);
        M.monta(W);
        var cab = W.getRange("B4:G4"); cab.format.font.bold = true; cab.format.fill.color = "#E8EEF6";
        prox = M.fim + off + 3;
        W.getRange("B4").select();
        await ctx.sync();
      });
    } catch (e) { alertaErro(e); return; }
    var z = document.getElementById("zona");
    z.innerHTML = '<div class="etiq">Sua vez</div><div class="tarefa" style="font-size:16px">' + esc(dTxt(M.tarefa, off)) + '</div><div class="teclas" id="tec"></div>' +
      '<div class="dica">Na aba COMANDO E05, o bloco da mágica ' + (k + 1) + ' foi montado embaixo dos anteriores, com o passo a passo. Faça lá; eu confiro sozinho. No fim, a aba vira o seu resumo de fórmulas.</div>';
    PALCO.teclas(document.getElementById("tec"), M.keys, 1);
    tSua = performance.now();
    var feito = false;
    PALCO.vigia(async function () {
      if (feito) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("COMANDO E05");
        if (await M.confere.call(M, bloco(ws, off), ctx)) {
          feito = true;
          var tt = ws.getRange("B" + M.base + ":G" + M.base);
          tt.format.fill.color = "#2E9E5B"; ws.getRange("G" + M.base).values = [["✔ FEITO"]];
          await ctx.sync();
          var e = 1 + (acertou ? 1 : 0) + (performance.now() - tSua < 60000 ? 1 : 0);
          est += e; PALCO.som("ok");
          PALCO.celebra(document.getElementById("est"), "⭐".repeat(e), 900);
          setTimeout(avanca, 1100);
        }
      });
    }, 800);
  }
  function alertaErro(e) { var z = document.getElementById("zona"); if (z) z.insertAdjacentHTML("beforeend", '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"); }
  async function fim() {
    PALCO.paraTudo(); PALCO.som("fim"); apagaPonto();
    var tempo = (performance.now() - t0) / 1000;
    R.innerHTML = PALCO.topo("MÁGICAS <span>REVELADAS</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + fmt(tempo * 1000) +
      '</b><small>TEMPO</small></div><div><b>' + est + "/" + MAGICAS.length * 3 + '</b><small>ESTRELAS</small></div><div><b>10/10</b><small>MÁGICAS</small></div></div>' +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    var ok = await PALCO.registra(c, "comando", { concluida: true, estrelas: est, tempo_s: Math.round(tempo), detalhes: {} });
    document.getElementById("m").textContent = (ok ? "Gravado! Agora a rodada 2 da Conta Relâmpago está liberada." : "Guardado para enviar depois.") + " Sua aba COMANDO E05 virou um resumo das fórmulas: salve a pasta para consultar depois.";
  }
  var CH = "palco_cmd5_" + PALCO.S.usuario;
  function salvaPonto() { try { localStorage.setItem(CH, JSON.stringify({ k: k, est: est, prox: prox })); } catch (e) {} }
  function apagaPonto() { try { localStorage.removeItem(CH); } catch (e) {} }
  function avanca() { k++; salvaPonto(); if (k < MAGICAS.length) mostra(); else fim(); }
  var ck = null; try { ck = JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) {}
  if (ck && ck.k > 0 && ck.k < MAGICAS.length) {
    R.innerHTML = PALCO.topo("O QUE O EXCEL <span>CALCULA?</span>") + '<div class="caixa entra"><div class="etiq">Você parou na mágica ' + (ck.k + 1) + ' de ' + MAGICAS.length + '</div>' +
      '<div class="tarefa" style="font-size:16px">⭐ ' + ck.est + ' estrelas até aqui. Quer continuar de onde parou?</div>' +
      '<div class="dica" style="margin-top:8px">Continuar mantém a aba COMANDO com os blocos já feitos. Recomeçar apaga a aba e volta para a mágica 1.</div>' +
      '<div class="linha"><button id="btCont">CONTINUAR ▶</button><button class="sec" id="btZero">RECOMEÇAR</button></div></div>' +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btCont").onclick = function () { k = ck.k; est = ck.est; prox = ck.prox; criada = true; mostra(); };
    document.getElementById("btZero").onclick = function () { apagaPonto(); mostra(); };
  } else mostra();
}

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Qual a diferença entre digitar um número e escrever uma fórmula? Por que o placar só aceitou fórmulas?", "Em que momento os parênteses mudaram o resultado hoje?",
    "Na BATALHA NAVAL, qual leitura do sonar quase te enganou (ida e volta do som, seta que é número, bússola com sinal escondido, nós, o & do código, o contra-ataque ao contrário)? Como você percebeu?", "Qual atalho de hoje você mais vai usar, e para quê?"];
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

if (PALCO.teste) PALCO.teste.e05 = { CONTAS: CONTAS, contaOk: contaOk, MAGICAS: MAGICAS, dTxt: dTxt };

PALCO.modulos[5] = {
  etapas: [
    { id: "aquec1", ic: "⚡", t: "Aquecimento · Conta Relâmpago (rodada 1)", d: "12 contas do caderno viram fórmula, com as teclas à vista", min: 15, abrir: function (c) { rodada(c, "aquec1", 1); } },
    { id: "comando", ic: "🧮", t: "O que o Excel calcula?", d: "10 mágicas: adivinhe, veja o truque e faça você", min: 35, abrir: comando },
    { id: "aquec2", ic: "🔥", t: "Conta Relâmpago (rodada 2)", d: "12 contas gêmeas, agora sem cola", min: 5, abrir: function (c) { rodada(c, "aquec2", 2); } },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Fórmulas", d: "24 obstáculos, 3 por comando", min: 45, abrir: extra("e05_pista.js", "PISTA <span>NINJA</span>") },
    { id: "desafio", ic: "🌊", t: "Desafio BATALHA NAVAL DO SONAR", d: "7 rodadas · duelo por turnos contra o Almirante Névoa · pelo link ou em VBA", min: 70, abrir: extra("e05_sonar.js", "BATALHA NAVAL <span>DO SONAR</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
