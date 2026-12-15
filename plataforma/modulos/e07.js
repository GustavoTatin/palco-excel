// PALCO EXCEL · Encontro 07 · Funções matemáticas e estatísticas
// Etapas: Estação Relâmpago (aquecimento) · A função certa (10 mágicas) · Revisão Relâmpago (porcentagem e formatos) · Pista Ninja · O RELÓGIO DA ESTAÇÃO · Reflexão
// (o marco 1 de velocidade abre a aula fora do PALCO, pelo arquivo do Desafio de Velocidade)
// Aquecimento novo em 12/12/2026 (pedido do professor, padrão da E13/E14): o professor demonstra as funções NOVAS da aula junto com a turma, uma rodada só, teclas à vista.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function topoEtapa(t, rel) { return PALCO.topo(t) + (rel ? '<div class="topo"><div class="sub" style="margin:0" id="subt"></div><div class="relogio" id="rel">00:00.0</div></div>' : ""); }
function relogio(t0) { return PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100); }
function eFormula(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function perto(v, e) { return typeof e === "number" ? typeof v === "number" && Math.abs(v - e) < 1e-6 : semAcento(v) === semAcento(e); }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XL(FN|WS)\./g, ""); } // o Excel pode gravar funções novas como _xlfn.SEQUENCE: o prefixo não conta
function umaFn(f, nomes) { return [].concat(nomes).some(function (n) { return temFn(f, n); }); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
var CSS7 = ".kmini{display:inline-block;min-width:20px;padding:1px 6px;margin:1px;border-radius:4px;background:#F3E9D2;color:#1B1B1B;font:700 11px Consolas,monospace;box-shadow:0 2px 0 #8C7B66}";
function injeta() { if (!document.getElementById("e07css")) { var s = document.createElement("style"); s.id = "e07css"; s.textContent = CSS7; document.head.appendChild(s); } }
function ePct(nf) { return /%/.test(String(nf)); }
function eContabil(nf) { return /\*/.test(String(nf)); }

// ======================================================================= AQUECIMENTO · ESTAÇÃO RELÂMPAGO (as funções NOVAS da E07, demonstradas junto com o professor)
// Uma rodada só (motor.js, M.rodada), com as teclas à vista, antes dos 10 comandos. Dados do quadro de partidas em G2:H12.
function fx(v, fns) { return function (c) { return eFormula(c.f) && perto(c.v, v) && [].concat(fns).every(function (n) { return temFn(c.f, n); }); }; }
var AQ1 = {
  cod: 7, aba: "ESTAÇÃO E07", titulo: "ESTAÇÃO <span>RELÂMPAGO</span>", ic: "🚂", t3: 300, t2: 480,
  regra1: "As funções novas da aula, juntos com o professor: cada pedido vira uma FÓRMULA na coluna D da aba ESTAÇÃO E07. O quadro de partidas está em G2:H12.",
  dica: "Digite = e o começo do nome (=MÉ, =MAI, =CONT…), desça com a seta e aperte Tab para aceitar a sugestão. Os argumentos vão entre parênteses, separados por ponto e vírgula.",
  apoio: "O quadro de partidas está em G2:H12.",
  monta: async function (ws) {
    ws.getRange("G2:H12").values = [["QUADRO", "MINUTOS"], ["ATRASO TREM A", 4], ["ATRASO TREM B", 12], ["ATRASO TREM C", 0], ["ATRASO TREM D", 7], ["ATRASO TREM E", 25], ["ATRASO TREM F", "cancelado"],
      ["", ""], ["PASSAGEIROS", 130], ["LUGARES POR VAGÃO", 40], ["VIAGEM (min)", 135]];
    ws.getRange("G2:H2").format.fill.color = "#001838"; ws.getRange("G2:H2").format.font.color = "#FFFFFF"; ws.getRange("G2:H2").format.font.bold = true;
    ws.getRange("G3:H12").format.fill.color = "#E8EEF6"; ws.getRange("G3:G12").format.font.bold = true; ws.getRange("G:G").format.columnWidth = 120; ws.getRange("H:H").format.columnWidth = 70;
    ws.getRange("G9:H9").format.fill.clear();
  },
  pedidos: [[
    { p: "SOMA de todos os atrasos (H3:H8), aceitando a sugestão com Tab", k: ["=SO", "Tab", "H3:H8", ")"], ok: fx(48, "SUM") },
    { p: "O atraso TÍPICO: a MED dos atrasos", k: ["=MED(", "H3:H8", ")"], ok: fx(7, "MEDIAN") },
    { p: "O pior atraso (MÁXIMO)", k: ["=MÁXIMO(", "H3:H8", ")"], ok: fx(25, "MAX") },
    { p: "O 2º pior atraso (MAIOR com k = 2)", k: ["=MAIOR(", "H3:H8", ";", "2", ")"], ok: fx(12, "LARGE") },
    { p: "Quantos trens têm atraso em número (CONT.NÚM)", k: ["=CONT.NÚM(", "H3:H8", ")"], ok: fx(5, "COUNT") },
    { p: "Quantos trens estão no quadro, cancelado também (CONT.VALORES)", k: ["=CONT.VALORES(", "H3:H8", ")"], ok: fx(6, "COUNTA") },
    { p: "A MÉDIA dos atrasos arredondada sem casas (ARRED)", k: ["=ARRED(", "MÉDIA(H3:H8)", ";", "0", ")"], ok: fx(10, ["ROUND", "AVERAGE"]) },
    { p: "Vagões para levar todos os PASSAGEIROS: H10 ÷ H11 arredondado PARA CIMA", k: ["=ARREDONDAR.PARA.CIMA(", "H10/H11", ";", "0", ")"], ok: fx(4, "ROUNDUP") },
    { p: "Diferença sem sinal entre o atraso do TREM A e o do TREM D (ABS)", k: ["=ABS(", "H3-H6", ")"], ok: fx(3, "ABS") },
    { p: "Posição do TREM B no ranking dos atrasos, do maior para o menor (ORDEM.EQ)", k: ["=ORDEM.EQ(", "H4", ";", "H3:H8", ";", "0", ")"], ok: fx(2, "RANK.EQ") },
    { p: "Horas inteiras da VIAGEM: INT de H12 ÷ 60", k: ["=INT(", "H12/60", ")"], ok: fx(2, "INT") },
    { p: "Minutos que sobram da VIAGEM: MOD de H12 por 60", k: ["=MOD(", "H12", ";", "60", ")"], ok: fx(15, "MOD") }]]
};

// ======================================================================= REVISÃO RELÂMPAGO (porcentagem e formatos)
var AQ = "AQUECIMENTO E07";
var REV = [
  { p: "Parte da VENDA A no TOTAL (H4 ÷ H7), em formato %", ok: function (v, f, nf) { return eFormula(f) && perto(v, 0.3) && ePct(nf); } },
  { p: "Parte da VENDA B no TOTAL, com o TOTAL travado ($H$7)", ok: function (v, f) { return eFormula(f) && perto(v, 0.5) && /\$H\$7/.test(norm(f)); } },
  { p: "PREÇO com AUMENTO da TAXA: PREÇO × (1 + TAXA)", ok: function (v, f) { return eFormula(f) && perto(v, 92); } },
  { p: "PREÇO com DESCONTO da TAXA: PREÇO × (1 − TAXA)", ok: function (v, f) { return eFormula(f) && perto(v, 68); } },
  { p: "Só o valor do aumento (PREÇO × TAXA)", ok: function (v, f) { return eFormula(f) && perto(v, 12); } },
  { p: "VARIAÇÃO % de ANTES para DEPOIS: (DEPOIS − ANTES) ÷ ANTES, em %", ok: function (v, f, nf) { return eFormula(f) && perto(v, 0.2) && ePct(nf); } },
  { p: "Digite 1500 e aplique o formato CONTÁBIL", ok: function (v, f, nf) { return perto(v, 1500) && eContabil(nf); } },
  { p: "Digite 0,75 e aplique o formato FRAÇÃO", ok: function (v, f, nf) { return perto(v, 0.75) && /\//.test(String(nf)); } },
  { p: "Digite 1234567 e aplique o formato CIENTÍFICO", ok: function (v, f, nf) { return perto(v, 1234567) && /E\+/i.test(String(nf)); } },
  { p: "Formate como TEXTO e só depois digite 007", ok: function (v, f, nf) { return String(v) === "007" && String(nf) === "@"; } }];
function revisao(c) {
  injeta();
  var t1 = null; try { t1 = +(PALCO.S.prog[c + "/aquec2"] || {}).tempo_s || null; } catch (e) {}
  R.innerHTML = topoEtapa("REVISÃO <span>RELÂMPAGO</span>", true) +
    '<div class="caixa entra"><div class="etiq">10 pedidos · porcentagem e formatos (o que ficou da E04 e da E05)</div><div class="tarefa" style="font-size:15px">Cada pedido vai na coluna D da aba AQUECIMENTO E07. Os números de apoio estão em G4:H11.</div>' +
    '<div class="dica" style="margin-top:4px"><span class="kmini">Ctrl+Shift+%</span> porcentagem · <span class="kmini">Ctrl+1</span> Formatar Células (Contábil, Fração, Científico, Texto) · <span class="kmini">F4</span> trava · porcentagem é conta: 15% = 0,15</div>' +
    '<div id="lista" style="margin-top:8px"></div></div>' +
    '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btP" style="display:none">PARAR</button><button class="sec" id="btV">VOLTAR</button></div>' +
    '<div class="msg" id="m">A aba AQUECIMENTO E07 será criada.</div>';
  PALCO.ligaSair();
  document.getElementById("lista").innerHTML = REV.map(function (d, i) {
    return '<div style="display:flex;gap:8px;align-items:center;margin:5px 0;border-top:1px solid rgba(255,255,255,.07);padding-top:4px"><b id="ok' + i + '" style="width:18px">⬜</b>' +
      '<span style="width:20px;font-size:11px;opacity:.7">' + (i + 1) + '</span><span style="flex:1;font-size:13px">' + esc(d.p) + "</span></div>";
  }).join("");
  document.getElementById("btV").onclick = PALCO.voltar;
  var t0 = 0, acabou = false, ult = 0;
  async function fim(completo, certos) {
    if (acabou) return; acabou = true; PALCO.paraTudo();
    var tempo = (performance.now() - t0) / 1000, est = !completo ? 1 : tempo < 180 ? 3 : tempo < 300 ? 2 : 1;
    PALCO.som("fim");
    var m = document.getElementById("m"); m.className = "msg ok"; m.textContent = (completo ? "Completo em " + fmt(tempo * 1000) + "." : "Parado com " + certos + " de 10.") + " Gravando...";
    document.getElementById("btP").style.display = "none";
    var ok = await PALCO.registra(c, "aquec2", { concluida: true, estrelas: est, tempo_s: Math.round(tempo * 10) / 10, detalhes: { completo: completo, certos: certos } });
    m.textContent = m.textContent.replace("Gravando...", ok ? "Gravado! ⭐ " + est : "Guardado para enviar depois.");
    var cx = R.querySelector(".caixa");
    if (cx) cx.insertAdjacentHTML("beforeend", '<div class="placar entra" style="margin-top:12px"><div><b>' + fmt(tempo * 1000) + '</b><small>SEU TEMPO</small></div><div><b>' + certos + '/10</b><small>PEDIDOS</small></div><div><b>' + "⭐".repeat(est) + '</b><small>ESTRELAS</small></div>' + (t1 ? '<div><b>' + fmt(t1 * 1000) + '</b><small>VEZ ANTERIOR</small></div>' : "") + "</div>");
  }
  document.getElementById("btC").onclick = async function () {
    try {
      await PALCO.aba(AQ);
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(AQ); ws.showGridlines = false;
        ws.getRange("B2").values = [["⚡ REVISÃO RELÂMPAGO · porcentagem e formatos"]]; ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
        var cab = ws.getRange("B4:E4"); cab.values = [["Nº", "O PEDIDO", "SUA RESPOSTA ✍️", "STATUS"]]; cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true;
        ws.getRange("B5:C14").values = REV.map(function (d, i) { return [i + 1, d.p]; });
        ws.getRange("D5:D14").format.fill.color = "#FFF6D6"; ws.getRange("D5:D14").format.font.bold = true;
        ws.getRange("B:B").format.columnWidth = 26; ws.getRange("C:C").format.columnWidth = 330; ws.getRange("D:D").format.columnWidth = 110; ws.getRange("E:E").format.columnWidth = 50; ws.getRange("F:F").format.columnWidth = 14;
        ws.getRange("G4:H11").values = [["VENDA A", 300], ["VENDA B", 500], ["VENDA C", 200], ["TOTAL", ""], ["PREÇO", 80], ["TAXA", 0.15], ["ANTES", 250], ["DEPOIS", 300]];
        ws.getRange("H7").formulas = [["=SUM(H4:H6)"]]; ws.getRange("H9").numberFormat = [["0%"]];
        ws.getRange("G4:G11").format.font.bold = true; ws.getRange("G4:H11").format.fill.color = "#E8EEF6"; ws.getRange("G:G").format.columnWidth = 70; ws.getRange("H:H").format.columnWidth = 60;
        ws.getRange("G3:H3").values = [["G", "H"]]; ws.getRange("G3:H3").format.font.color = "#9C5700"; ws.getRange("G3:H3").format.font.bold = true;
        ws.getRange("5:14").format.rowHeight = 22; ws.getRange("B5:E14").format.verticalAlignment = "Center";
        var g = ws.getRange("B4:E14"); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
        ws.getRange("D5").select();
        await ctx.sync();
      });
    } catch (e) { var m0 = document.getElementById("m"); m0.className = "msg erro"; m0.textContent = "Erro no Excel: " + e.message; return; }
    document.getElementById("btC").style.display = "none"; document.getElementById("btP").style.display = "";
    document.getElementById("m").textContent = "Valendo! Cada pedido certo ganha ✅.";
    t0 = performance.now(); relogio(t0);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(AQ), r = ws.getRange("D5:D14").load("formulas,values,numberFormat"); await ctx.sync();
        var tot = 0, stt = [];
        REV.forEach(function (d, i) { var ok = d.ok(r.values[i][0], r.formulas[i][0], r.numberFormat[i][0]); if (ok) tot++; stt.push([ok ? "✅" : r.formulas[i][0] !== "" ? "✖" : ""]); var el = document.getElementById("ok" + i); if (el) el.textContent = ok ? "✅" : "⬜"; });
        ws.getRange("E5:E14").values = stt; await ctx.sync();
        ult = tot; if (tot === 10) fim(true, 10);
      });
    }, 800);
  };
  document.getElementById("btP").onclick = function () { fim(false, ult); };
}

// ======================================================================= A FUNÇÃO CERTA (10 mágicas)
async function lerF(W, ctx, a) { var r = W.getRange(a).load("formulas,values,text"); await ctx.sync(); return r; }
function todasF(r) { return r.formulas.every(function (l) { return l.every(eFormula); }); }
function bate(r, fn) { return r.values.every(function (l, i) { return l.every(function (v, j) { return perto(v, fn(i, j)); }); }); }
function col(v) { return v.map(function (x) { return [x]; }); }
function comFn(r, nome) { return r.formulas.every(function (l) { return l.every(function (f) { return temFn(f, nome); }); }); }
var NUM6 = [12, 7, 30, 5, 18, 8];
var SAL = [["Ana", 2100], ["Bruno", 1980], ["Carla", 2250], ["Davi", 2050], ["Edu", 1890], ["Dono", 19500]];
var PTS8 = [["Águias", 87], ["Leões", 95], ["Tubarões", 72], ["Falcões", 91], ["Lobos", 64], ["Ursos", 81], ["Panteras", 90], ["Corujas", 58]];
var CHAM = [8.5, "faltou", 7, "", 9.5, 0, "faltou", 6, "", 10];
var TEMP = [18, 23.5, 20, 14, 26, 21];
var RANK6 = [["Ana", 88], ["Bia", 95], ["Caio", 88], ["Davi", 70], ["Eva", 95], ["Gil", 60]];
var MINS = [135, 59, 600, 1000];
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
var MAGICAS = [
  { fim: 10, t: "A ANATOMIA DA FUNÇÃO", antes: [["VALORES", "", "TOTAL", "MÉDIA"], ["12 · 7 · 30…", "", "?", "?"]], depois: [["TOTAL", "MÉDIA"], ["=SOMA(C5:C10)", "=MÉDIA(C5:C10)"]],
    ops: ["Somou de cabeça e digitou", "Funções: NOME(argumentos), com Tab para aceitar a sugestão", "Copiou o total de outra planilha"], certa: 1,
    keys: ["=MÉ", "Tab", "C5:C10", ")", "Enter"], passos: ["Toda função é NOME(argumentos): =SOMA(C5:C10). Os argumentos ficam entre parênteses, separados por ponto e vírgula.", "Digite =MÉ: aparece a lista (MÉDIA, MED…). Desça com a seta e aperte Tab para aceitar. Ctrl+Shift+A escreve o nome dos argumentos para você.",
      "Shift+F3 abre a caixa Inserir Função: procure por palavra (\"média\") e leia a ajuda de cada argumento. O Alt+= (SOMA automática) veio na E05."],
    tarefa: "Em D5 a SOMA e em D6 a MÉDIA de C5:C10 (use o Tab para aceitar a sugestão).",
    monta: function (ws) { ws.getRange("B4:C4").values = [["", "VALORES"]]; ws.getRange("C5:C10").values = col(NUM6); ws.getRange("E5:E6").values = [["← SOMA"], ["← MÉDIA"]]; ws.getRange("D5:D6").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D6"); return todasF(r) && temFn(r.formulas[0][0], "SUM") && temFn(r.formulas[1][0], "AVERAGE") && perto(r.values[0][0], 80) && perto(r.values[1][0], 80 / 6); } },
  { fim: 10, t: "A MÉDIA QUE MENTE", antes: [["SALÁRIOS", "", "TÍPICO"], ["2.100 … 19.500 (o dono)", "", "4.962 ?!"]], depois: [["MÉDIA", "MED"], ["4.961,67", "2.075"]],
    ops: ["A média: ela usa todos os salários", "A MED (mediana): o valor do meio não liga para um salário absurdo", "O MÁXIMO"], certa: 1,
    keys: ["=MED(", "C5:C10", ")"], passos: ["=MÉDIA soma tudo e divide: um salário enorme (o do dono) puxa a média para cima de todo mundo.", "=MED ordena os valores e pega o do MEIO (com quantidade par, a média dos dois do meio). Um valor absurdo não mexe nela.",
      "Regra de bolso: dado com valor fora da curva (erro, exceção, dono) → MED. Dado comportado → MÉDIA."],
    tarefa: "D5 = MÉDIA dos salários; D6 = MED dos salários. O salário típico da equipe é o da MED.",
    monta: function (ws) { ws.getRange("B4:C4").values = [["NOME", "SALÁRIO"]]; ws.getRange("B5:C10").values = SAL; ws.getRange("E5:E6").values = [["← MÉDIA"], ["← MED (típico)"]]; ws.getRange("D5:D6").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D6"); return todasF(r) && perto(r.values[0][0], 29770 / 6) && perto(r.values[1][0], 2075) && temFn(r.formulas[1][0], "MEDIAN"); } },
  { fim: 12, t: "O PÓDIO", antes: [["EQUIPE", "PONTOS"], ["8 equipes", "…"]], depois: [["1º", "2º", "3º", "último"], ["95", "91", "90", "58"]],
    ops: ["Classificou a tabela e copiou", "MÁXIMO e MÍNIMO para as pontas; MAIOR(lista;k) e MENOR(lista;k) para o k-ésimo", "Olhou e digitou"], certa: 1,
    keys: ["=MAIOR(", "C5:C12", ";", "2", ")"], passos: ["=MÁXIMO(C5:C12) é o 1º lugar; =MÍNIMO(C5:C12) é o último.", "=MAIOR(C5:C12;2) é o 2º maior; =MAIOR(C5:C12;3), o 3º. =MENOR(C5:C12;2) é o penúltimo.", "A tabela não precisa estar em ordem, e muda sozinha se os pontos mudarem."],
    tarefa: "F5 = 1º (MÁXIMO) · F6 = 2º (MAIOR k=2) · F7 = 3º · F8 = último (MÍNIMO) · F9 = penúltimo (MENOR k=2).",
    monta: function (ws) { ws.getRange("B4:C4").values = [["EQUIPE", "PONTOS"]]; ws.getRange("B5:C12").values = PTS8; ws.getRange("E4:F4").values = [["PÓDIO", "PONTOS"]]; ws.getRange("E5:E9").values = [["1º"], ["2º"], ["3º"], ["último"], ["penúltimo"]]; ws.getRange("F5:F9").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "F5:F9"), E = [95, 91, 90, 58, 64]; // cada posição sai de MÁXIMO, MAIOR, MÍNIMO ou MENOR (MAIOR k=7 para o penúltimo também vale), não de =95 digitado
      return todasF(r) && bate(r, function (i) { return E[i]; }) && r.formulas.every(function (l) { return umaFn(l[0], ["MAX", "LARGE", "MIN", "SMALL"]); }); } },
  { fim: 14, t: "AS TRÊS CONTAGENS", antes: [["CHAMADA"], ["8,5 · faltou · 7 · (vazio) · 0 …"]], depois: [["NOTAS", "LANÇADOS", "FALTA LANÇAR"], ["6", "8", "2"]],
    ops: ["Contou com o dedo", "CONT.NÚM conta números; CONT.VALORES conta tudo que não é vazio; CONTAR.VAZIO conta os vazios", "Usou SOMA"], certa: 1,
    keys: ["=CONT.NÚM(", "C5:C14", ")"], passos: ["=CONT.NÚM(C5:C14) conta só NÚMEROS (o 0 é número e conta!).", "=CONT.VALORES(C5:C14) conta tudo que não está vazio: números e textos (\"faltou\").", "=CONTAR.VAZIO(C5:C14) conta as células vazias. Zero não é vazio."],
    tarefa: "F5 = quantos têm nota (CONT.NÚM) · F6 = quantos foram lançados (CONT.VALORES) · F7 = quantos faltam lançar (CONTAR.VAZIO).",
    monta: function (ws) { ws.getRange("B4:C4").values = [["ALUNO", "NOTA"]]; ws.getRange("B5:C14").values = CHAM.map(function (x, i) { return ["Aluno " + (i + 1), x]; }); ws.getRange("E5:E7").values = [["com nota"], ["lançados"], ["falta lançar"]]; ws.getRange("F5:F7").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "F5:F7"); return todasF(r) && bate(r, function (i) { return [6, 8, 2][i]; }) && temFn(r.formulas[0][0], "COUNT") && temFn(r.formulas[1][0], "COUNTA") && temFn(r.formulas[2][0], "COUNTBLANK"); } },
  { fim: 8, t: "ARREDONDAR NÃO É FORMATAR", antes: [["PREÇO", "", "PREÇO"], ["1,00", "", "1,00"], ["1,00", "", "1,00"], ["1,00", "", "1,00"], ["3,01 ?!", "", ""]], depois: [["ARRED", "SOMA"], ["1,00 · 1,00 · 1,00", "3,00"]],
    ops: ["Formatou com 2 casas", "ARRED muda o VALOR; o formato só muda a APARÊNCIA (o Valor x Aparência da E04)", "Digitou 1 por cima"], certa: 1,
    keys: ["=ARRED(", "C5", ";", "2", ")"], passos: ["Os preços valem 1,004 mas estão formatados com 2 casas: aparecem 1,00 e a soma aparece 3,01. O formato engana.", "=ARRED(C5;2) muda o VALOR para 1,00 de verdade. A soma dos arredondados fecha: 3,00.",
      "ARRED(x;0) vai para o inteiro mais perto; ARRED(x;−1) arredonda para dezenas."],
    tarefa: "D5:D7 = ARRED(preço; 2). D8 = SOMA(D5:D7): agora a conta fecha.",
    monta: function (ws) { ws.getRange("B4:D4").values = [["ITEM", "PREÇO", "ARREDONDADO"]]; ws.getRange("B5:C7").values = [["Bala", 1.004], ["Chiclete", 1.004], ["Pirulito", 1.004]]; ws.getRange("B8").values = [["SOMA"]]; ws.getRange("C8").formulas = [[desloca("=SUM(C5:C7)", ws.off)]];
      ws.getRange("C5:C8").numberFormat = [["0.00"], ["0.00"], ["0.00"], ["0.00"]]; ws.getRange("D5:D8").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D8"); return todasF(r) && bate(r, function (i) { return i < 3 ? 1 : 3; }) && r.formulas.slice(0, 3).every(function (l) { return temFn(l[0], "ROUND"); }); } },
  { fim: 8, t: "PARA CIMA, PARA BAIXO E O INT", antes: [["87 alunos ÷ 40", "100 peças ÷ 12", "−2,5"], ["2,175 ônibus?!", "8,33 caixas?!", "?"]], depois: [["ÔNIBUS", "CAIXAS", "INT", "P.BAIXO"], ["3", "8", "−3", "−2"]],
    ops: ["ARRED em tudo", "ARREDONDAR.PARA.CIMA quando faltar não pode; PARA.BAIXO quando só vale o completo; INT vai sempre para baixo", "Apagou as casas"], certa: 1,
    keys: ["=ARREDONDAR.PARA.CIMA(", "C5/40", ";", "0", ")"], passos: ["Ônibus: 87 ÷ 40 = 2,175, mas ninguém fica para trás: =ARREDONDAR.PARA.CIMA(87/40;0) = 3.", "Caixas COMPLETAS: =ARREDONDAR.PARA.BAIXO(100/12;0) = 8 (as 4 peças que sobram não fecham caixa).",
      "INT vai sempre para BAIXO na reta: INT(−2,5) = −3. ARREDONDAR.PARA.BAIXO vai em direção ao ZERO: −2. Com positivos, os dois dão igual."],
    tarefa: "D5 = ônibus para C5 alunos (40 por ônibus) · D6 = caixas completas com C6 peças (12 por caixa) · D7 = INT(C7) · D8 = ARREDONDAR.PARA.BAIXO(C8;0).",
    monta: function (ws) { ws.getRange("B4:D4").values = [["", "DADO", "RESPOSTA"]]; ws.getRange("B5:C8").values = [["alunos", 87], ["peças", 100], ["número", -2.5], ["número", -2.5]]; ws.getRange("D5:D8").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D8"); return todasF(r) && bate(r, function (i) { return [3, 8, -3, -2][i]; }); } },
  { fim: 10, t: "A DISTÂNCIA SEM SINAL", antes: [["TEMP.", "ALVO 20"], ["18", "−2 ?"], ["23,5", "3,5"]], depois: [["DISTÂNCIA"], ["2"], ["3,5"]],
    ops: ["Apagou o sinal de menos", "ABS devolve o valor sem sinal: a distância", "Multiplicou por −1"], certa: 1,
    keys: ["=ABS(", "C5", "−", "F5", "F4", ")"], passos: ["18 − 20 = −2: a conta tem sinal, a distância não.", "=ABS(C5−$F$5) devolve 2. Copiada para baixo, cada linha mede a sua distância do alvo.", "ABS serve para erro de previsão, diferença de medidas, quão longe da meta."],
    tarefa: "D5:D10 = distância de cada temperatura até o ALVO em F5 (travado), sem sinal.",
    monta: function (ws) { ws.getRange("B4:D4").values = [["DIA", "TEMP. (°C)", "DISTÂNCIA"]]; ws.getRange("B5:C10").values = TEMP.map(function (x, i) { return ["dia " + (i + 1), x]; }); ws.getRange("F4:F5").values = [["ALVO"], [20]]; ws.getRange("F5").format.fill.color = "#E1F1F1"; ws.getRange("D5:D10").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D10"), alvo = new RegExp("(^|[^A-Z$])\\$?F\\$" + (5 + (W.off || 0)) + "(?!\\d)"); // o ALVO travado (F$5 ou $F$5), não o 20 digitado
      return todasF(r) && bate(r, function (i) { return Math.abs(TEMP[i] - 20); }) && comFn(r, "ABS") && r.formulas.every(function (l) { return alvo.test(norm(l[0])); }); } },
  { fim: 10, t: "O EMPATE", antes: [["NOME", "PONTOS", "POSIÇÃO"], ["Bia", "95", "?"], ["Eva", "95", "?"]], depois: [["POSIÇÃO"], ["1"], ["1"], ["3 (o 2º some)"]],
    ops: ["Numerou de 1 a 6", "ORDEM.EQ dá a posição; empatados dividem a posição e a seguinte é pulada", "Classificou e copiou"], certa: 1,
    keys: ["=ORDEM.EQ(", "C5", ";", "C5:C10", "F4", ";", "0", ")"], passos: ["=ORDEM.EQ(C5;$C$5:$C$10;0): a posição de C5 na lista. O 0 diz \"do maior para o menor\" (1 seria do menor para o maior).", "A lista fica presa com $ para poder copiar para baixo.",
      "Empate: Bia e Eva fazem 95 e as duas ficam em 1º. Ninguém fica em 2º: o próximo é o 3º."],
    tarefa: "D5:D10 = posição de cada um no ranking (mais pontos = 1º), com UMA fórmula copiada.",
    monta: function (ws) { ws.getRange("B4:D4").values = [["NOME", "PONTOS", "POSIÇÃO"]]; ws.getRange("B5:C10").values = RANK6; ws.getRange("D5:D10").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:D10"); return todasF(r) && bate(r, function (i) { return 1 + RANK6.filter(function (x) { return x[1] > RANK6[i][1]; }).length; }) && comFn(r, "RANK.EQ"); } },
  { fim: 8, t: "O CICLO (MOD e INT)", antes: [["MINUTOS", "HORAS", "MIN"], ["135", "?", "?"]], depois: [["MINUTOS", "HORAS", "MIN"], ["135", "2", "15"]],
    ops: ["Dividiu por 60 e arredondou", "INT dá as voltas inteiras; MOD dá o que sobra", "Fez de cabeça"], certa: 1,
    keys: ["=INT(", "C5/60", ")", "·", "=MOD(", "C5", ";", "60", ")"], passos: ["135 minutos = 2 horas inteiras e 15 de sobra. =INT(C5/60) dá 2.", "=MOD(C5;60) dá o RESTO da divisão: 15. Depois de 59, o MOD volta a 0: é o relógio.",
      "MOD aparece em todo ciclo: dia da semana (MOD por 7), par ou ímpar (MOD por 2), rodízio, turnos."],
    tarefa: "D5:D8 = horas inteiras (INT) e E5:E8 = minutos que sobram (MOD) de cada tempo em C.",
    monta: function (ws) { ws.getRange("B4:E4").values = [["TAREFA", "MINUTOS", "HORAS", "MIN"]]; ws.getRange("B5:C8").values = MINS.map(function (x, i) { return ["tarefa " + (i + 1), x]; }); ws.getRange("D5:E8").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var r = await lerF(W, ctx, "D5:E8"); return todasF(r) && bate(r, function (i, j) { return j ? MINS[i] % 60 : Math.floor(MINS[i] / 60); }); } },
  { fim: 14, t: "DERRAMA E SORTEIA", antes: [["1 a 10", "", "DADO"], ["(10 células vazias)", "", "?"]], depois: [["=SEQUÊNCIA(10)", "", "DADO"], ["1, 2, 3 … 10 derramados", "", "4 (F9: outro)"]],
    ops: ["Digitou 1 a 10 e arrastou", "SEQUÊNCIA escreve a lista inteira de uma vez (derrama); ALEATÓRIOENTRE sorteia", "Copiou de outra aba"], certa: 1,
    keys: ["=SEQUÊNCIA(", "10", ")", "·", "=ALEATÓRIOENTRE(", "1;6", ")", "F9"], passos: ["Em C5: =SEQUÊNCIA(10). A fórmula fica só em C5, mas os números DERRAMAM até C14 (borda azul). Se algo estiver no caminho, aparece #DESPEJAR!.",
      "=SEQUÊNCIA(linhas;colunas;início;passo): =SEQUÊNCIA(5;2;0;10) faz 5 linhas e 2 colunas começando em 0, de 10 em 10.",
      "Em E5: =ALEATÓRIOENTRE(1;6) é um dado. Ele sorteia de novo a CADA cálculo (aperte F9). Por isso não serve para guardar um valor."],
    tarefa: "C5 = SEQUÊNCIA de 1 a 10 (derramando até C14) · E5 = um dado de 1 a 6 (ALEATÓRIOENTRE).",
    monta: function (ws) { ws.getRange("B4:E4").values = [["", "SEQUÊNCIA", "", "DADO"]]; ws.getRange("C5").format.fill.color = "#FFF6D6"; ws.getRange("E5").format.fill.color = "#FFF6D6"; },
    confere: async function (W, ctx) { var a = await lerF(W, ctx, "C5:C14"), b = await lerF(W, ctx, "E5");
      return temFn(a.formulas[0][0], "SEQUENCE") && bate(a, function (i) { return i + 1; }) && temFn(b.formulas[0][0], "RANDBETWEEN") && typeof b.values[0][0] === "number" && b.values[0][0] >= 1 && b.values[0][0] <= 6; } }
];
// desloca endereços A1 ("B5:C16", "$F$5", "5:5") para o bloco da mágica atual
function desloca(a, off) {
  return String(a).replace(/(\$?[A-Z]{1,2}\$?)(\d+)/g, function (m, c, l) { return c + (+l + off); }).replace(/^(\d+):(\d+)$/, function (m, x, y) { return (+x + off) + ":" + (+y + off); });
}
function bloco(ws, off) { return { off: off, getRange: function (a) { return ws.getRange(desloca(a, off)); } }; }
// desloca os endereços citados nos textos; F2, F3, F4 e F9 soltos são teclas
function dTxt(t, off) {
  return String(t).replace(/(^|[^A-Za-z0-9_\[])(\$?)([B-K])(\$?)(\d+)\b/g, function (m, pre, d1, c, d2, l, pos, s) {
    if (l.charAt(0) === "0") return m; // "E05" é o encontro 5, não a célula E5
    if (c === "F" && !d1 && !d2 && (l === "2" || l === "3" || l === "4" || l === "9") && s.charAt(pos + m.length) !== ":" && pre !== ":" && !/^\s*=/.test(s.slice(pos + m.length))) return m; // "F9 = penúltimo" é célula
    return pre + d1 + c + d2 + (+l + off);
  });
}

// ------------------------------------------------------------------ MODO FANTASMA (motor.js): o PALCO faz cada comando na planilha real, desfaz e passa a vez
function S(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
function poe(a, v, sel) { return async function (H) { H.r(a).values = v; H.r(sel || a).select(); }; }
function forma(a, f, sel) { return async function (H) { H.r(a).formulas = f.map(function (l) { return l.map(function (x) { return typeof x === "string" && x.charAt(0) === "=" ? PALCO.motor.u.desloca(x, H.off) : x; }); }); H.r(sel || a).select(); }; }
// as mágicas deste encontro passam a usar o motor: o bloco chega com o desloca daqui
function noMotor(lista, demos) {
  lista.forEach(function (m, i) {
    var mo = m.monta, co = m.confere; m.demo = demos[i];
    m.monta = async function (H) { mo.call(m, bloco(H.ws, H.off)); };
    m.confere = function (H, ctx) { return co.call(m, bloco(H.ws, H.off), ctx); };
  });
}
// carrega o motor.js uma vez e chama f(motor, c)
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>07</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
var comando = usa(function (M, c) { M.comando(c, CMD); });
function linhas(n, f) { return Array.from({ length: n }, function (x, i) { return f(i); }); }
var DEMOS = [
  [S(["=MÉ", "Tab"], "Digita =MÉ: aparece a lista. Seta até MÉDIA e Tab aceita a sugestão.", vai("D6"), 2200),
   S(["C5:C10", ")", "Enter"], "Seleciona os valores, fecha o parêntese, Enter. Em D5, do mesmo jeito, a SOMA.", forma("D5:D6", [["=SUM(C5:C10)"], ["=AVERAGE(C5:C10)"]], "D6"), 2600)],
  [S(["=MÉDIA("], "D5 = MÉDIA: o salário do dono puxa todo mundo para cima.", forma("D5", [["=AVERAGE(C5:C10)"]]), 2200),
   S(["=MED(", "C5:C10", ")"], "D6 = MED: o valor do meio. Esse é o salário típico da equipe.", forma("D6", [["=MEDIAN(C5:C10)"]]), 2600)],
  [S(["=MÁXIMO("], "F5 = MÁXIMO: o 1º lugar.", forma("F5", [["=MAX(C5:C12)"]]), 1800),
   S(["=MAIOR(", "C5:C12", ";", "2", ")"], "F6 e F7 = MAIOR com k = 2 e k = 3: o 2º e o 3º.", forma("F6:F7", [["=LARGE(C5:C12,2)"], ["=LARGE(C5:C12,3)"]], "F7"), 2400),
   S(["=MÍNIMO(", "·", "=MENOR("], "F8 = MÍNIMO (último) e F9 = MENOR com k = 2 (penúltimo).", forma("F8:F9", [["=MIN(C5:C12)"], ["=SMALL(C5:C12,2)"]], "F9"), 2400)],
  [S(["=CONT.NÚM(", "C5:C14", ")"], "CONT.NÚM conta só os números: quem tem nota.", forma("F5", [["=COUNT(C5:C14)"]]), 2000),
   S(["=CONT.VALORES("], "CONT.VALORES conta tudo que não está vazio: \"faltou\" também conta.", forma("F6", [["=COUNTA(C5:C14)"]]), 2200),
   S(["=CONTAR.VAZIO("], "CONTAR.VAZIO conta os vazios: quem falta lançar.", forma("F7", [["=COUNTBLANK(C5:C14)"]]), 2200)],
  [S(["=ARRED(", "C5", ";", "2", ")"], "D5:D7 = ARRED(preço; 2): o número muda de verdade, não só a aparência.", forma("D5:D7", linhas(3, function (i) { return ["=ROUND(C" + (5 + i) + ",2)"]; }), "D7"), 2600),
   S(["=SOMA("], "D8 = SOMA dos arredondados: agora a conta fecha.", forma("D8", [["=SUM(D5:D7)"]]), 2200)],
  [S(["=ARREDONDAR.PARA.CIMA(", "C5/40", ";", "0", ")"], "Ônibus: 87 ÷ 40 para CIMA = 3. Ninguém fica para trás.", forma("D5", [["=ROUNDUP(C5/40,0)"]]), 2400),
   S(["=ARREDONDAR.PARA.BAIXO("], "Caixas completas: 100 ÷ 12 para BAIXO = 8.", forma("D6", [["=ROUNDDOWN(C6/12,0)"]]), 2200),
   S(["=INT(", "·", "=ARREDONDAR.PARA.BAIXO("], "Com negativo eles brigam: INT(−2,5) = −3; PARA.BAIXO(−2,5; 0) = −2.", forma("D7:D8", [["=INT(C7)"], ["=ROUNDDOWN(C8,0)"]], "D8"), 2600)],
  [S(["=ABS(", "C5", "−", "F5", "F4", ")"], "=ABS(C5−$F$5): a distância até o alvo, sem sinal. F4 trava o alvo.", forma("D5", [["=ABS(C5-$F$5)"]]), 2400),
   S(["arrastar ↓"], "Desce: cada dia mede a sua distância até o mesmo alvo.", forma("D5:D10", linhas(6, function (i) { return ["=ABS(C" + (5 + i) + "-$F$5)"]; }), "D10"), 2200)],
  [S(["=ORDEM.EQ(", "C5", ";", "C5:C10", "F4", ";", "0", ")"], "=ORDEM.EQ(C5; $C$5:$C$10; 0): a posição de C5 na lista travada, do maior para o menor.", forma("D5", [["=RANK.EQ(C5,$C$5:$C$10,0)"]]), 2800),
   S(["arrastar ↓"], "Desce: quem empata divide a posição, e a seguinte pula.", forma("D5:D10", linhas(6, function (i) { return ["=RANK.EQ(C" + (5 + i) + ",$C$5:$C$10,0)"]; }), "D10"), 2400)],
  [S(["=INT(", "C5/60", ")"], "Horas inteiras: =INT(C5/60).", forma("D5:D8", linhas(4, function (i) { return ["=INT(C" + (5 + i) + "/60)"]; }), "D5:D8"), 2200),
   S(["=MOD(", "C5", ";", "60", ")"], "Minutos que sobram: =MOD(C5;60), o resto da divisão por 60.", forma("E5:E8", linhas(4, function (i) { return ["=MOD(C" + (5 + i) + ",60)"]; }), "E5:E8"), 2400)],
  [S(["=SEQUÊNCIA(", "10", ")"], "Em C5: =SEQUÊNCIA(10). Uma fórmula só derrama de 1 a 10 para baixo.", forma("C5", [["=SEQUENCE(10)"]], "C5:C14"), 2600),
   S(["=ALEATÓRIOENTRE(", "1;6", ")", "F9"], "Em E5: =ALEATÓRIOENTRE(1;6), um dado. F9 sorteia de novo.", forma("E5", [["=RANDBETWEEN(1,6)"]]), 2600)]
];
noMotor(MAGICAS, DEMOS);
var CMD = { cod: 7, aba: "COMANDO E07", titulo: "A FUNÇÃO <span>CERTA</span>", resumo: "A FUNÇÃO CERTA · seu resumo de funções matemáticas e estatísticas", magicas: MAGICAS, proxima: "a Revisão Relâmpago", dTxt: dTxt };

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Explique com as suas palavras quando usar MÉDIA e quando usar MED. Dê um exemplo da sua vida ou do trabalho.",
    "No RELÓGIO DA ESTAÇÃO, qual peça quase deixou a torre errada (palhetas, sino, catraca, corda, calendário, lua, telégrafo, carrossel ou contagem)? Como você percebeu olhando a máquina?",
    "Qual a diferença entre ARREDONDAR o valor e FORMATAR com menos casas? Quando isso muda o resultado de uma conta?",
    "Para que serve o MOD? Cite dois ciclos do dia a dia que ele resolve."];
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

if (PALCO.teste) PALCO.teste.e07 = { AQ1: AQ1, REV: REV, MAGICAS: MAGICAS, dTxt: dTxt, desloca: desloca, temFn: temFn };

PALCO.modulos[7] = {
  etapas: [
    { id: "aquec1", ic: "🚂", t: "Aquecimento · Estação Relâmpago", d: "12 pedidos com as funções novas da aula, feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ1, "aquec1", 1); }) },
    { id: "comando", ic: "🧮", t: "A função certa", d: "10 mágicas: o PALCO faz na sua planilha, desfaz e você repete", min: 35, abrir: comando },
    { id: "aquec2", ic: "⚡", t: "Revisão Relâmpago", d: "porcentagem como conta e os formatos Contábil, Fração, Científico e Texto", min: 5, abrir: revisao },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Funções", d: "24 obstáculos, 3 por estação", min: 45, abrir: extra("e07_pista.js", "PISTA <span>NINJA</span>") },
    { id: "desafio", ic: "🕰️", t: "Desafio O RELÓGIO DA ESTAÇÃO", d: "7 fases · monte as peças do relógio centenário e gire o tempo até a meia-noite da festa", min: 70, abrir: extra("e07_relogio.js", "O RELÓGIO <span>DA ESTAÇÃO</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
