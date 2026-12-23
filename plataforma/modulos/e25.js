// PALCO EXCEL · Encontro 25 · Macros e VBA (motor comum: motor.js)
// Etapas: Primeiro Feitiço (aquecimento, uma rodada só) · O livro de feitiços (10 comandos) · Pista Ninja · Reflexão · Desafio O APRENDIZ DE FEITICEIRO (e25_torre.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Formato do aquecimento: UMA aba que a turma vai enfeitiçando: salvar como .xlsm, gravar, rodar de novo, editar no VBA, referências relativas, F8,
// Range/Value, CurrentRegion, End(xlDown), For…Next com If, botão de macro e For Each.
// Comandos novos: guia Desenvolvedor, Segurança de Macro, salvar .xlsm, Gravar Macro (nome, atalho Ctrl+Shift+letra, Esta pasta de trabalho), Parar Gravação,
// Usar Referências Relativas, Alt+F8 (Executar), Alt+F11 (Editor do VBA), F8 (passo a passo), Range, Cells, Value, Offset, CurrentRegion, End(xlDown),
// variáveis (Dim), If…Then…Else, For…Next, For Each, Interior.Color, Botão (Controle de Formulário) com Atribuir Macro.
// Como o PALCO confere: o Office.js não roda nem lê VBA. O PALCO confere o EFEITO da macro na planilha (valores, negrito, cores, bordas). No desafio, a prova
// de que foi macro é o RELÓGIO: a sala nova aparece num lugar e tamanho sorteados e tem poucos segundos para ficar pronta.
// A física da aula: a macro é uma receita de passos. Gravada com endereço fixo, ela sempre volta ao mesmo lugar; gravada com referência relativa, ela parte
// da célula ativa; editada no VBA, ela se adapta ao tamanho da sala (CurrentRegion, End) e decide (If) e repete (For).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" && isFinite(v); }
function perto(a, b, tol) { return num(a) && Math.abs(a - b) <= (tol == null ? 1e-9 : tol); }
function mesmoTxt(a, b) { return typeof a === "string" && semAc(a) === semAc(b); }

// ---------------------------------------------------------------- leitura de formatos (usada também pela Pista e pelo desafio: PALCO.torre25)
function rgb(c) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(c || "")); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null; }
function semFundo(c) { var x = rgb(c); return !x || x[0] > 245 && x[1] > 245 && x[2] > 245; }
function vermelho(c) { var x = rgb(c); return !!x && x[0] >= 170 && x[1] <= 110 && x[2] <= 110; }
function amarelo(c) { var x = rgb(c); return !!x && x[0] >= 200 && x[1] >= 180 && x[2] <= 140; }
function verde(c) { var x = rgb(c); return !!x && x[1] >= 120 && x[0] <= 200 && x[2] <= 200 && x[1] > x[0] + 20 && x[1] > x[2] + 20; }
// propriedades célula a célula (cor do fundo, negrito, alinhamento): getCellProperties (ExcelApi 1.9) ou, se não houver, célula por célula
async function props(ctx, rg, linhas, colunas) {
  try {
    var p = rg.getCellProperties({ format: { fill: { color: true }, font: { bold: true }, horizontalAlignment: true } }); await ctx.sync();
    return p.value.map(function (l) { return l.map(function (c) { return { fill: c.format && c.format.fill ? c.format.fill.color : null, bold: c.format && c.format.font ? c.format.font.bold : null, al: c.format ? c.format.horizontalAlignment : null }; }); });
  } catch (e) {
    var L = serie(linhas, function (i) { return serie(colunas, function (j) { var c = rg.getCell(i, j); c.load("format/fill/color,format/font/bold,format/horizontalAlignment"); return c; }); });
    await ctx.sync();
    return L.map(function (l) { return l.map(function (c) { return { fill: c.format.fill.color, bold: c.format.font.bold, al: c.format.horizontalAlignment }; }); });
  }
}
// bordas de um intervalo inteiro: as 4 de fora e as de dentro (cada uma "Continuous", "None" ou null quando misturado)
var LADOS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];
async function bordas(ctx, rg) { var B = LADOS.map(function (l) { var b = rg.format.borders.getItem(l); b.load("style"); return b; }); await ctx.sync(); var o = {}; LADOS.forEach(function (l, i) { o[l] = B[i].style; }); return o; }
function temLinha(s) { return !!s && s !== "None"; }
function xlsm() { try { var u = Office.context.document.url; return u ? /\.xlsm(\?|#|$)/i.test(String(u)) : null; } catch (e) { return null; } }
var TOR25 = { rgb: rgb, semFundo: semFundo, vermelho: vermelho, amarelo: amarelo, verde: verde, props: props, bordas: bordas, temLinha: temLinha, xlsm: xlsm, semAc: semAc, eF: eF, perto: perto, mesmoTxt: mesmoTxt };
PALCO.torre25 = TOR25;

// ======================================================================= AQUECIMENTO · PRIMEIRO FEITIÇO
// O título da torre em H4, a vassoura em H6/I6 (e H8, H10, H12), o inventário do Mestre em K5:M13 (a linha 4 fica vazia: a região atual começa em K5),
// a coluna N (REPOR), a contagem em Q5 e o TOTAL embaixo do inventário (K14). O PALCO acompanha o que aparece: ele não vê a macro, vê o efeito dela.
var INV = [["ITEM", "PRATELEIRA", "QTD"], ["Vassoura", "A1", 12], ["Balde", "A2", 3], ["Caldeirão", "B1", 7], ["Pena", "B2", 2], ["Pergaminho", "C1", 25], ["Varinha", "C2", 4], ["Frasco", "D1", 9], ["Vela", "D2", 1]];
var REPOR = INV.slice(1).map(function (l) { return l[2] < 5; });
var HIST = {}; // o que o PALCO já viu (para "apague e rode de novo")
function viu(id, f, depois) { return function (x, q) { if (HIST[id]) return true; if (depois && !HIST[depois]) return false; try { var r = f(x, q); if (r === "vazio") HIST[id + "v"] = true; else if (r === true && HIST[id + "v"]) HIST[id] = true; } catch (e) {} return !!HIST[id]; }; }
function trava(id, f) { return function (x, q) { if (HIST[id]) return true; var ok = false; try { ok = !!f(x, q); } catch (e) {} if (ok) HIST[id] = true; return !!HIST[id]; }; }
var FMT = {}, LENDO = false; // negrito de H4 e as cores de M5:M12, lidos em segundo plano
function lerFmt() {
  if (LENDO) return; LENDO = true;
  Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(AQ.aba), h = ws.getRange("H4"); h.load("format/font/bold");
    var P = await props(ctx, ws.getRange("M6:M13"), 8, 1); await ctx.sync(); FMT = { h4: h.format.font.bold, m: P.map(function (l) { return l[0].fill; }), ok: true }; })
    .catch(function () {}).then(function () { LENDO = false; });
}
function fmtP(id, f) { return { prep: function () { lerFmt(); return null; }, ok: trava(id, f) }; }
var AQ = {
  cod: 25, aba: "AQUECIMENTO E25", titulo: "PRIMEIRO <span>FEITIÇO</span>", ic: "🪄", t3: 900, t2: 1500, linhas: 24,
  regra1: "Os comandos novos da aula, juntos com o professor: gravar, rodar, editar no VBA e escrever a sua primeira macro. Cada feitiço mexe na planilha, e o PALCO confere o efeito.",
  dica: "Sem a guia Desenvolvedor? Arquivo › Opções › Personalizar Faixa de Opções › marque Desenvolvedor. A macro só fica guardada se a pasta for salva como Pasta de Trabalho Habilitada para Macro (.xlsm).",
  apoio: "O PALCO não lê o código: ele vê o que a macro fez. Pedidos com \"apague e rode\" só ficam ✅ quando ele vê a célula vazia e depois cheia de novo.",
  monta: async function (ws, ctx) {
    HIST = {}; FMT = {};
    function g(a) { return ws.getRange(a); }
    g("H3").values = [["🏰 A TORRE (título em H4)"]]; g("H3").format.font.bold = true; g("H3").format.font.color = "#6C3483";
    g("H5:I5").values = [["🧹 VASSOURA", "DATA"]]; g("H5:I5").format.fill.color = "#4A235A"; g("H5:I5").format.font.color = "#FFFFFF"; g("H5:I5").format.font.bold = true;
    ["H6", "H8", "H10", "H12"].forEach(function (a) { g(a).format.fill.color = "#F5EEF8"; });
    g("K3").values = [["📦 INVENTÁRIO DO MESTRE (K5)"]]; g("K3").format.font.bold = true; g("K3").format.font.color = "#6C3483";
    g("K5:M13").values = INV; g("K5:M5").format.fill.color = "#4A235A"; g("K5:M5").format.font.color = "#FFFFFF"; g("K5:M5").format.font.bold = true;
    g("N5").values = [["REPOR?"]]; g("N5").format.font.bold = true; g("Q4").values = [["QUANTOS ITENS"]]; g("Q4").format.font.bold = true; g("Q5").format.fill.color = "#FFF8E6";
    g("H:H").format.columnWidth = 150; g("I:I").format.columnWidth = 80; g("J:J").format.columnWidth = 20; g("K:K").format.columnWidth = 90; g("L:M").format.columnWidth = 70; g("N:N").format.columnWidth = 70; g("O:P").format.columnWidth = 40; g("Q:Q").format.columnWidth = 100;
    await ctx.sync();
  },
  pedidos: [[
    Q("Arquivo › Salvar Como › Tipo: Pasta de Trabalho Habilitada para Macro (.xlsm). Sem isso, as macros somem quando a pasta fecha. (Veja também Desenvolvedor › Segurança de Macro.)", ["F12", "Tipo", ".xlsm"],
      { fora: "o arquivo", ok: trava("p1", function () { var x = xlsm(); return x === true; }) }),
    Q("Desenvolvedor › Gravar Macro: nome Titulo, atalho Ctrl+Shift+T, Esta pasta de trabalho › OK. Clique em H4, digite TORRE DO MESTRE, Enter, volte a H4 e Ctrl+N. Parar Gravação.", ["Gravar Macro", "Ctrl+Shift+T", "H4", "Ctrl+N", "Parar Gravação"],
      Object.assign(fmtP("p2", function (x) { return mesmoTxt(x.v, "TORRE DO MESTRE") && FMT.h4 === true; }), { a: "H4" })),
    Q("Apague H4 (Delete) e aperte Ctrl+Shift+T: o feitiço refaz tudo sozinho.", ["H4", "Delete", "Ctrl+Shift+T"],
      { a: "H4", ok: viu("p3", function (x) { return String(x.v) === "" ? "vazio" : mesmoTxt(x.v, "TORRE DO MESTRE"); }, "p2") }),
    Q("Alt+F11 abre o Editor do VBA. Em Módulos › Módulo1, na Sub Titulo, troque \"TORRE DO MESTRE\" por \"TORRE DO APRENDIZ\". Alt+F11 volta. Rode de novo (Ctrl+Shift+T).", ["Alt+F11", "Módulo1", "\"TORRE DO APRENDIZ\"", "Ctrl+Shift+T"],
      { a: "H4", ok: trava("p4", function (x) { return mesmoTxt(x.v, "TORRE DO APRENDIZ"); }) }),
    Q("Ligue Desenvolvedor › Usar Referências Relativas. Selecione H6 › Gravar Macro Vassoura (Ctrl+Shift+V). Digite LIMPO, Tab, Ctrl+; (a data de hoje), Enter. Parar Gravação e desligue as Referências Relativas.", ["Usar Referências Relativas", "Gravar Macro", "Ctrl+Shift+V", "LIMPO", "Tab", "Ctrl+;", "Parar"],
      { a: "H6", ok: trava("p5", function (x, q) { return mesmoTxt(x.v, "LIMPO") && num(q("I6").v); }) }),
    Q("Selecione H8 e Ctrl+Shift+V. Depois H10 e Ctrl+Shift+V. A vassoura gravada com referência relativa trabalha onde o cursor está.", ["H8", "Ctrl+Shift+V", "H10", "Ctrl+Shift+V"],
      { a: "H8", ok: trava("p6", function (x, q) { return mesmoTxt(x.v, "LIMPO") && num(q("I8").v) && mesmoTxt(q("H10").v, "LIMPO") && num(q("I10").v); }) }),
    Q("Passo a passo: selecione H12, Alt+F11, clique dentro da Sub Vassoura e aperte F8 várias vezes, olhando a planilha (a linha amarela é o próximo passo).", ["H12", "Alt+F11", "F8", "F8", "F8"],
      { a: "H12", ok: trava("p7", function (x, q) { return mesmoTxt(x.v, "LIMPO") && num(q("I12").v); }) }),
    Q("Sua primeira macro escrita: no Módulo1 digite  Sub Contar()  ·  Range(\"Q5\").Value = Range(\"K5\").CurrentRegion.Rows.Count - 1  ·  End Sub. Com o cursor dentro dela, F5 roda.", ["Alt+F11", "Sub Contar()", "Range(\"Q5\").Value", "CurrentRegion", "F5"],
      { a: "Q5", ok: trava("p8", function (x) { return !eF(x.f) && perto(x.v, 8); }) }),
    Q("Variável e End: Sub Fim() · Dim u As Long · u = Range(\"K5\").End(xlDown).Row · Range(\"K\" & u + 1).Value = \"TOTAL\" · End Sub. Rode com F5.", ["Dim u As Long", "End(xlDown)", "Range(\"K\" & u + 1)", "F5"],
      { a: "K14", ok: trava("p9", function (x) { return mesmoTxt(x.v, "TOTAL"); }) }),
    Q("Repetir e decidir: Sub Repor() · Dim i As Long · For i = 6 To 13 · If Cells(i, 13).Value < 5 Then Cells(i, 14).Value = \"REPOR\" · Next i · End Sub. Rode com F5.", ["For i = 6 To 13", "If … Then", "Cells(i, 14)", "Next i", "F5"],
      { a: "N6", ok: trava("p10", function (x, q) { return REPOR.every(function (r, i) { var v = q("N" + (6 + i)).v; return r ? mesmoTxt(v, "REPOR") : String(v) === ""; }); }) }),
    Q("Botão: Desenvolvedor › Inserir › Botão (Controle de Formulário), desenhe em O6 e Atribuir Macro › Repor. Apague N6:N13 e clique no botão.", ["Inserir", "Botão", "Atribuir Macro: Repor", "N6:N13", "Delete", "clique"],
      { a: "N6", ok: viu("p11", function (x, q) { var vs = serie(8, function (i) { return q("N" + (6 + i)).v; }); if (vs.every(function (v) { return String(v) === ""; })) return "vazio"; return REPOR.every(function (r, i) { return r ? mesmoTxt(vs[i], "REPOR") : String(vs[i]) === ""; }); }, "p10") }),
    Q("For Each e cor: Sub Pintar() · Dim c As Range · For Each c In Range(\"M6:M13\") · If c.Value < 5 Then c.Interior.Color = vbRed · Next c · End Sub. Rode.", ["Dim c As Range", "For Each c In Range(\"M6:M13\")", "c.Interior.Color = vbRed", "Next c"],
      Object.assign(fmtP("p12", function () { return FMT.ok && FMT.m.length === 8 && REPOR.every(function (r, i) { return r ? vermelho(FMT.m[i]) : !vermelho(FMT.m[i]); }); }), { a: "M6" }))]]
};

// ======================================================================= O LIVRO DE FEITIÇOS (10 comandos)
// O PALCO não grava nem roda macro (o Office.js não tem VBA). Na demonstração ele mostra as teclas e o CÓDIGO e faz na planilha o que a macro faria,
// avisando que é uma imitação. Na sua vez, você faz a macro de verdade e o PALCO confere o efeito.
function passo(k, dd, a, ms) { return { k: k, d: dd, a: a, ms: ms || 3200 }; }
function cab(H, a, nomes, cor) { var c = H.r(a); c.values = [nomes]; c.format.fill.color = cor || "#4A235A"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
function lerA(H, ctx, as) { var L = as.map(function (a) { var r = H.r(a); r.load("values,formulas"); return r; }); return ctx.sync().then(function () { return L.map(function (r) { return { v: r.values[0][0], f: String(r.formulas[0][0]), V: r.values }; }); }); }
function codigo(H, linhas, a) { // o código da macro escrito ao lado do bloco (para a turma copiar)
  var c0 = a || "H5"; H.r(c0).getResizedRange(linhas.length - 1, 0).values = linhas.map(function (l) { return [l]; });
  H.r(c0).getResizedRange(linhas.length - 1, 0).format.font.name = "Consolas"; H.r(c0).getResizedRange(linhas.length - 1, 0).format.font.color = "#4A235A";
  var t = H.r(c0).getOffsetRange(-1, 0); t.values = [["📜 o feitiço (código VBA)"]]; t.format.font.bold = true; t.format.font.color = "#6C3483";
}
function dt(H) { return function (s) { return U().dTxt(s, H.off); }; }
var ESTOQUE = [["FRASCO", "QTD"], ["Azul", 14], ["Verde", 6], ["Âmbar", 22], ["Rubi", 3], ["Prata", 9], ["Ouro", 31], ["Cinza", 8], ["Lilás", 12]];
var POCOES = ["Sono", "Riso", "Coragem", "Memória", "Voo", "Calma", "Sorte"];
var MAGICAS = [
  { t: "GRAVAR UMA MACRO", fim: 12, cabPropria: true, foco: "B4", keys: ["Desenvolvedor", "Gravar Macro", "Nome: Cabecalho", "Ctrl+Shift+H", "Parar Gravação"],
    passos: ["Desenvolvedor › Gravar Macro. Nome sem espaço (Cabecalho), atalho com Shift (Ctrl+Shift+H, para não roubar atalhos do Excel), Armazenar em: Esta pasta de trabalho.",
      "A partir daqui TUDO é gravado: selecione B4:F4, Ctrl+N, Preenchimento (qualquer cor), Centralizar.",
      "Desenvolvedor › Parar Gravação. Limpe os formatos de B4:F4 (Página Inicial › Limpar › Limpar Formatos) e aperte Ctrl+Shift+H: o feitiço refaz tudo."],
    tarefa: "Grave a macro Cabecalho (Ctrl+Shift+H) que deixa B4:F4 em negrito, com preenchimento e centralizado. Depois limpe os formatos de B4:F4 e rode a macro.",
    monta: async function (H) { H.r("B4:F4").values = [["POÇÃO", "INGREDIENTE", "QTD", "TEMPO", "MESTRE"]]; H.r("B5:F9").values = serie(5, function (i) { return [POCOES[i], ["Pena", "Raiz", "Orvalho", "Sal", "Mel"][i], 2 + i, 10 * (i + 1), "Mestre"]; }); },
    confere: async function (H, ctx) { var P = await props(ctx, H.r("B4:F4"), 1, 5); return P[0].every(function (c) { return c.bold === true && !semFundo(c.fill) && /center/i.test(String(c.al)); }); },
    demo: [passo(["Gravar Macro", "Cabecalho", "Ctrl+Shift+H"], "Gravar Macro › nome Cabecalho, atalho Ctrl+Shift+H. (O PALCO não grava macros: ele mostra o efeito.)", async function (H) { H.r("B4:F4").select(); }, 3200),
      passo(["Ctrl+N", "Preenchimento", "Centralizar"], "Tudo o que você faz agora vira código: negrito, cor e centralizado.", async function (H) { var r = H.r("B4:F4"); r.format.font.bold = true; r.format.fill.color = "#FFD966"; r.format.horizontalAlignment = "Center"; }, 3200),
      passo(["Parar Gravação", "Alt+F11"], "Parar Gravação. No Editor (Alt+F11) aparece a Sub Cabecalho com cada passo escrito. Rodar = refazer tudo em um piscar.", async function (H) { H.r("B5").select(); }, 3400)] },
  { t: "REFERÊNCIAS RELATIVAS", fim: 14, cabPropria: true, foco: "C6", keys: ["Usar Referências Relativas", "Gravar Macro: Selo", "Ctrl+Shift+S", "APROVADO", "↓"],
    passos: ["Gravada normal, a macro guarda ENDEREÇOS (Range(\"C6\")): roda sempre no mesmo lugar.",
      "Ligue Desenvolvedor › Usar Referências Relativas ANTES de gravar: ela passa a guardar o caminho a partir da célula ativa (ActiveCell.Offset).",
      "Com C6 selecionada: Gravar Macro Selo (Ctrl+Shift+S) › digite APROVADO e Ctrl+Enter (o cursor fica), pinte de verde, aperte ↓. Parar Gravação. Rode Ctrl+Shift+S três vezes: C7, C8, C9."],
    tarefa: "Com Referências Relativas: grave a Selo (Ctrl+Shift+S) que escreve APROVADO na célula ativa, pinta de verde e desce uma célula. Rode até C6:C9 ficarem APROVADO e verdes.",
    monta: async function (H) { cab(H, "B5:C5", ["POÇÃO", "INSPEÇÃO"]); H.r("B6:B9").values = col(POCOES.slice(0, 4)); },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["C6", "C7", "C8", "C9"]), P = await props(ctx, H.r("C6:C9"), 4, 1);
      return L.every(function (x) { return mesmoTxt(x.v, "APROVADO"); }) && P.every(function (l) { return verde(l[0].fill); }); },
    demo: [passo(["Usar Referências Relativas", "Gravar Macro"], "Referências Relativas ligado: a macro anda a partir de onde o cursor está.", async function (H) { H.r("C6").select(); }, 3000),
      passo(["APROVADO", "verde", "Enter"], "APROVADO, verde, Enter: C6 pronto e o cursor em C7.", async function (H) { H.r("C6").values = [["APROVADO"]]; H.r("C6").format.fill.color = "#92D050"; H.r("C7").select(); }, 3000),
      passo(["Ctrl+Shift+S", "Ctrl+Shift+S", "Ctrl+Shift+S"], "Três vezes Ctrl+Shift+S: C7, C8 e C9, cada uma a partir do cursor.", async function (H) { H.r("C7:C9").values = [["APROVADO"], ["APROVADO"], ["APROVADO"]]; H.r("C7:C9").format.fill.color = "#92D050"; H.r("C10").select(); }, 3400)] },
  { t: "SALVAR .XLSM E SEGURANÇA DE MACRO", fim: 9, cabPropria: true, foco: "B5", keys: ["F12", "Tipo: Pasta de Trabalho Habilitada para Macro", ".xlsm", "Segurança de Macro"],
    passos: ["Pasta .xlsx NÃO guarda macro: ao salvar, o Excel avisa e joga o código fora.",
      "F12 (Salvar Como) › Tipo: Pasta de Trabalho Habilitada para Macro (*.xlsm).",
      "Desenvolvedor › Segurança de Macro: o padrão seguro é Desabilitar com notificação (a faixa amarela pergunta). Só habilite macros de arquivos que você conhece."],
    tarefa: "Salve esta pasta como Pasta de Trabalho Habilitada para Macro (.xlsm).",
    monta: async function (H) { H.r("B5").values = [["📁 Esta pasta precisa ser .xlsm para guardar os feitiços."]]; H.r("B5").format.font.bold = true; H.r("B5").format.font.color = "#6C3483"; },
    confere: async function () { return xlsm() !== false; },
    demo: [passo(["F12", "Tipo", ".xlsm"], "F12 › Tipo: Pasta de Trabalho Habilitada para Macro. O ícone do arquivo ganha um ponto de exclamação: tem macro dentro.", async function (H) { H.r("B5").select(); }, 3600),
      passo(["Desenvolvedor", "Segurança de Macro"], "Segurança de Macro: Desabilitar com notificação. Arquivo da internet? Propriedades › Desbloquear antes de abrir.", async function (H) { H.r("B5").select(); }, 3400)] },
  { t: "EDITAR NO VBA (ALT+F11)", fim: 14, cabPropria: true, foco: "C6", keys: ["Alt+F11", "Módulo1", "Sub Selo()", "\"CONFERIDO\"", "vbYellow"],
    passos: ["Alt+F11 abre o Editor do VBA. À esquerda, VBAProject › Módulos › Módulo1: o código de cada macro gravada, de Sub até End Sub.",
      "Na Sub Selo, troque \"APROVADO\" por \"CONFERIDO\" e a cor por vbYellow (Interior.Color = vbYellow). Não precisa salvar: Alt+F11 volta.",
      "Rode a Selo a partir de C6 até C9. Mudar uma palavra no código muda o feitiço inteiro."],
    tarefa: "No VBA, mude a macro Selo para escrever CONFERIDO com fundo amarelo (vbYellow). Rode a partir de C6 até C6:C9 ficarem CONFERIDO e amarelos.",
    monta: async function (H) { cab(H, "B5:C5", ["POÇÃO", "INSPEÇÃO"]); H.r("B6:B9").values = col(POCOES.slice(3, 7)); codigo(H, ["Sub Selo()", "    ActiveCell.Value = \"CONFERIDO\"", "    ActiveCell.Interior.Color = vbYellow", "    ActiveCell.Offset(1, 0).Select", "End Sub"], "E6"); },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["C6", "C7", "C8", "C9"]), P = await props(ctx, H.r("C6:C9"), 4, 1);
      return L.every(function (x) { return mesmoTxt(x.v, "CONFERIDO"); }) && P.every(function (l) { return amarelo(l[0].fill); }); },
    demo: [passo(["Alt+F11", "Módulo1"], "O código da Selo: cada linha é um passo que você gravou.", async function (H) { H.r("E6").select(); }, 3200),
      passo(["\"CONFERIDO\"", "vbYellow", "Ctrl+Shift+S ×4"], "Trocadas duas palavras, o feitiço mudou: CONFERIDO em amarelo.", async function (H) { H.r("C6:C9").values = [["CONFERIDO"], ["CONFERIDO"], ["CONFERIDO"], ["CONFERIDO"]]; H.r("C6:C9").format.fill.color = "#FFFF00"; }, 3400)] },
  { t: "RANGE E VALUE: ESCREVER O PRIMEIRO CÓDIGO", fim: 14, cabPropria: true, foco: "C5", keys: ["Alt+F11", "Inserir › Módulo", "Sub Placa()", "Range(\"E5\").Value", "F5"],
    passos: ["No Editor, Inserir › Módulo (ou use o Módulo1). Escreva a Sub do zero: Sub Placa() e Enter (o End Sub aparece sozinho).",
      "Range(\"E5\").Value = \"TORRE\" escreve na célula. Range(\"E6\").Value = Range(\"C5\").Value * 2 lê uma célula e escreve a conta em outra (o valor, não a fórmula).",
      "Com o cursor dentro da Sub, F5 roda. F8 roda passo a passo (a linha amarela é a próxima)."],
    tarefa: "Escreva a Sub Placa: E5 recebe TORRE e E6 recebe o dobro do valor de C5 (Range(\"E6\").Value = Range(\"C5\").Value * 2). Rode com F5.",
    monta: async function (H) { cab(H, "B4:C4", ["ITEM", "VALOR"]); H.r("B5:C5").values = [["Cristais", 37]]; H.r("D4:E4").values = [["", "RESULTADO"]]; H.r("E4").format.font.bold = true; H.alvo("E5:E6");
      codigo(H, ["Sub Placa()", "    Range(\"" + U().desloca("E5", H.off) + "\").Value = \"TORRE\"", "    Range(\"" + U().desloca("E6", H.off) + "\").Value = Range(\"" + U().desloca("C5", H.off) + "\").Value * 2", "End Sub"], "H6"); },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["E5", "E6"]); return mesmoTxt(L[0].v, "TORRE") && !eF(L[1].f) && perto(L[1].v, 74); },
    demo: [passo(["Sub Placa()", "Range(\"E5\").Value = \"TORRE\""], "Range(\"E5\").Value = \"TORRE\": a macro escreve direto na célula.", async function (H) { H.r("E5").values = [["TORRE"]]; }, 3200),
      passo(["Range(\"E6\").Value = Range(\"C5\").Value * 2", "F5"], "A macro leu C5 (37) e escreveu 74. É um VALOR: se C5 mudar, E6 só muda rodando de novo.", async function (H) { H.r("E6").values = [[74]]; H.r("E6").select(); }, 3400)] },
  { t: "VARIÁVEL E END(XLDOWN)", fim: 18, cabPropria: true, foco: "B4", keys: ["Dim u As Long", "End(xlDown).Row", "Range(\"B\" & u + 1)", "F5"],
    passos: ["Ctrl+↓ no teclado leva ao fim dos dados. No VBA é End(xlDown): Range(\"B4\").End(xlDown).Row dá o número da última linha cheia.",
      "Guarde numa variável: Dim u As Long · u = Range(\"B4\").End(xlDown).Row.",
      "Escreva logo abaixo, montando o endereço com &: Range(\"B\" & u + 1).Value = \"FIM\". Com mais linhas, o FIM desce sozinho."],
    tarefa: "Escreva a Sub Fim: a variável u guarda a última linha da lista B4 (End(xlDown)) e a célula logo abaixo recebe FIM. Rode.",
    monta: async function (H) { cab(H, "B4:C4", ["POÇÃO", "FRASCOS"]); H.r("B5:C11").values = POCOES.map(function (p, i) { return [p, 3 + 2 * i]; });
      codigo(H, ["Sub Fim()", "    Dim u As Long", "    u = Range(\"B" + (4 + H.off) + "\").End(xlDown).Row", "    Range(\"B\" & u + 1).Value = \"FIM\"", "End Sub"], "H6"); },
    confere: async function (H, ctx) { var L = await lerA(H, ctx, ["B12", "B13"]); return mesmoTxt(L[0].v, "FIM") && String(L[1].v) === ""; },
    demo: [passo(["Range(\"B4\").End(xlDown).Row"], "End(xlDown) foi até a última poção (linha 11). u = 11.", async function (H) { H.r("B11").select(); }, 3200),
      passo(["Range(\"B\" & u + 1).Value = \"FIM\""], "E escreveu FIM na linha 12, logo abaixo. Com 20 poções, seria na 25.", async function (H) { H.r("B12").values = [["FIM"]]; H.r("B12").select(); }, 3200)] },
  { t: "CURRENTREGION: A SALA INTEIRA", fim: 16, cabPropria: true, foco: "B4", keys: ["Usar Referências Relativas", "Gravar Macro: Moldura", "Ctrl+T", "Todas as Bordas"],
    passos: ["Ctrl+T dentro de uma tabela seleciona só a REGIÃO ATUAL (o bloco cercado de células vazias). Gravado, vira Selection.CurrentRegion.Select.",
      "Com B4 selecionada, Gravar Macro Moldura (Ctrl+Shift+M): Ctrl+T, Página Inicial › Bordas › Todas as Bordas. Parar.",
      "No código: ActiveCell.CurrentRegion.Borders.LineStyle = xlContinuous. Tabela maior ou menor, a moldura acompanha."],
    tarefa: "Grave ou escreva a Moldura: Todas as Bordas na região atual da célula ativa (Ctrl+T). Rode com B4 selecionada: B4:D11 inteira com bordas, nada além.",
    monta: async function (H) { cab(H, "B4:D4", ["POÇÃO", "FRASCOS", "PRATELEIRA"]); H.r("B5:D11").values = POCOES.map(function (p, i) { return [p, 3 + 2 * i, "P" + (i + 1)]; });
      codigo(H, ["Sub Moldura()", "    ActiveCell.CurrentRegion.Borders.LineStyle = xlContinuous", "End Sub"], "G6"); },
    confere: async function (H, ctx) { var B = await bordas(ctx, H.r("B4:D11")), F = await bordas(ctx, H.r("B13:E13")), G = await bordas(ctx, H.r("F5:F11"));
      return LADOS.every(function (l) { return temLinha(B[l]); }) && !temLinha(F.EdgeTop) && !temLinha(F.InsideVertical) && !temLinha(G.EdgeLeft); },
    demo: [passo(["Ctrl+T"], "Ctrl+T dentro da tabela: só B4:D11, a região atual.", async function (H) { H.r("B4:D11").select(); }, 3000),
      passo(["Bordas", "Todas as Bordas"], "Todas as Bordas na região. A macro gravada assim serve para qualquer tamanho de tabela.", async function (H) { var r = H.r("B4:D11"); LADOS.forEach(function (l) { var b = r.format.borders.getItem(l); b.style = "Continuous"; }); }, 3400)] },
  { t: "IF…THEN…ELSE: A MACRO DECIDE", fim: 14, cabPropria: true, foco: "C5", keys: ["If", "Range(\"C5\").Value > 100", "Then", "Else", "End If"],
    passos: ["If condição Then … Else … End If: a macro escolhe o que fazer olhando a planilha.",
      "Sub Alerta(): If Range(\"C5\").Value > 100 Then Range(\"D5\").Value = \"PERIGO\" Else Range(\"D5\").Value = \"OK\".",
      "Rode com C5 = 130 (PERIGO). Troque C5 por 40 e rode de novo (OK). A mesma macro, duas respostas."],
    tarefa: "Escreva a Sub Alerta (If C5 > 100 → D5 PERIGO, senão OK). Rode com C5 = 130, troque C5 por 40 e rode de novo.",
    monta: async function (H) { cab(H, "B4:D4", ["CALDEIRÃO", "TEMPERATURA", "ALERTA"]); H.r("B5:C5").values = [["Caldeirão 1", 130]]; H.alvo("D5");
      codigo(H, ["Sub Alerta()", "    If Range(\"" + U().desloca("C5", H.off) + "\").Value > 100 Then", "        Range(\"" + U().desloca("D5", H.off) + "\").Value = \"PERIGO\"", "    Else", "        Range(\"" + U().desloca("D5", H.off) + "\").Value = \"OK\"", "    End If", "End Sub"], "F6"); },
    confere: (function () { var visto = {}; return async function (H, ctx) { var L = await lerA(H, ctx, ["C5", "D5"]), k = H.off, c = L[0].v, d = L[1].v;
      if (!num(c) || eF(L[1].f)) return false; var certo = c > 100 ? "PERIGO" : "OK"; if (!mesmoTxt(d, certo)) return false; visto[k] = visto[k] || {}; visto[k][certo] = true; return !!(visto[k].PERIGO && visto[k].OK); }; })(),
    demo: [passo(["F5"], "C5 = 130: a condição é VERDADEIRA, D5 recebe PERIGO.", async function (H) { H.r("D5").values = [["PERIGO"]]; }, 3000),
      passo(["C5: 40", "F5"], "C5 = 40: a condição é FALSA, o Else escreve OK.", async function (H) { H.r("C5").values = [[40]]; H.r("D5").values = [["OK"]]; H.r("D5").select(); }, 3200)],
    desfaz: async function (H) { H.r("C5").values = [[130]]; } },
  { t: "FOR EACH: UMA CÉLULA DE CADA VEZ", fim: 16, cabPropria: true, foco: "C5", keys: ["Dim c As Range", "For Each c In Range(\"C5:C12\")", "If c.Value < 10 Then", "c.Interior.Color = vbRed", "Next c"],
    passos: ["For Each c In <intervalo> … Next c repete o miolo para CADA célula do intervalo, e c é a célula da vez.",
      "Dentro, um If: If c.Value < 10 Then c.Interior.Color = vbRed. Pinta só os frascos acabando.",
      "Formatação condicional faria isso também; a macro serve quando você quer o resultado FIXO, para enviar, imprimir ou registrar."],
    tarefa: "Escreva a Sub Pintar: For Each c em C5:C12, se c < 10 pinte de vermelho (vbRed). Rode: só os frascos abaixo de 10 ficam vermelhos.",
    monta: async function (H) { cab(H, "B4:C4", ESTOQUE[0]); H.r("B5:C12").values = ESTOQUE.slice(1);
      codigo(H, ["Sub Pintar()", "    Dim c As Range", "    For Each c In Range(\"" + U().desloca("C5", H.off) + ":" + U().desloca("C12", H.off) + "\")", "        If c.Value < 10 Then c.Interior.Color = vbRed", "    Next c", "End Sub"], "E6"); },
    confere: async function (H, ctx) { var P = await props(ctx, H.r("C5:C12"), 8, 1); return ESTOQUE.slice(1).every(function (l, i) { return l[1] < 10 ? vermelho(P[i][0].fill) : !vermelho(P[i][0].fill); }); },
    demo: [passo(["For Each c In …", "If c.Value < 10"], "A macro passou por C5, C6, C7… e pintou só os frascos abaixo de 10.", async function (H) { ESTOQUE.slice(1).forEach(function (l, i) { if (l[1] < 10) H.r("C" + (5 + i)).format.fill.color = "#FF0000"; }); H.r("C5").select(); }, 3600)] },
  { t: "FOR…NEXT E O BOTÃO DA MACRO", fim: 18, cabPropria: true, foco: "B4", keys: ["For i = 1 To 10", "Range(\"B4\").Offset(i, 0).Value = i", "Next i", "Inserir › Botão", "Atribuir Macro"],
    passos: ["For i = 1 To 10 … Next i repete 10 vezes, com i valendo 1, 2, 3… 10.",
      "Range(\"B4\").Offset(i, 0) é a célula i linhas abaixo de B4. Sub Numerar(): For i = 1 To 10: Range(\"B4\").Offset(i, 0).Value = i: Next i.",
      "Para quem não sabe atalho: Desenvolvedor › Inserir › Botão (Controle de Formulário) › desenhe › Atribuir Macro › Numerar. Um clique roda."],
    tarefa: "Escreva a Sub Numerar (For i = 1 To 10, B4 deslocada i linhas recebe i), ponha um Botão com Atribuir Macro › Numerar e clique: B5:B14 = 1 a 10.",
    monta: async function (H) { cab(H, "B4:C4", ["Nº", "VASSOURA"]); H.r("C5:C14").values = serie(10, function (i) { return ["Vassoura " + String.fromCharCode(65 + i)]; });
      codigo(H, ["Sub Numerar()", "    Dim i As Long", "    For i = 1 To 10", "        Range(\"B" + (4 + H.off) + "\").Offset(i, 0).Value = i", "    Next i", "End Sub"], "E6"); },
    confere: async function (H, ctx) { var r = H.r("B5:B14"); r.load("values,formulas"); await ctx.sync(); return r.values.every(function (l, i) { return perto(l[0], i + 1) && !eF(r.formulas[i][0]); }); },
    demo: [passo(["For i = 1 To 10", "Offset(i, 0)"], "i = 1 escreve 1 em B5; i = 2, 2 em B6… até 10 em B14.", async function (H) { H.r("B5:B14").values = serie(10, function (i) { return [i + 1]; }); }, 3400),
      passo(["Inserir › Botão", "Atribuir Macro"], "O botão na planilha roda a macro com um clique. (Botão direito › Editar Texto para trocar o nome.)", async function (H) { H.r("E5").select(); }, 3200)] }
];
// os textos dos blocos andam com o bloco (C5 vira C38), mas as TECLAS F5, F8, F11 e F12 (e Alt+F11) não são células: ficam como estão
function dTxt25(t, off) {
  var g = [], s = String(t).replace(/(^|[^A-Za-z0-9_:$])(F(?:1[0-2]|[1-9]))(?![0-9:])/g, function (m, pre, k) { g.push(k); return pre + "\u0003" + (g.length - 1) + "\u0004"; });
  return U().dTxt(s, off).replace(/\u0003(\d+)\u0004/g, function (m, i) { return g[+i]; });
}
var CMD = { cod: 25, dTxt: dTxt25, aba: "COMANDO E25", titulo: "O LIVRO <span>DE FEITIÇOS</span>", resumo: "O LIVRO DE FEITIÇOS · seu resumo de macros: gravar, referências relativas, .xlsm e segurança, Editor do VBA, Range e Value, variável e End(xlDown), CurrentRegion, If, For Each, For…Next e botão", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Qual a diferença entre uma macro gravada com endereço fixo e uma gravada com Referências Relativas? Quando cada uma serve?",
  "Por que uma macro gravada quase sempre precisa ser ajustada no Editor do VBA para servir em tabelas de outro tamanho?",
  "Na Pista Ninja, que feitiço deu mais trabalho? Como você descobriu o que estava errado (F8, olhar a planilha, o código)?",
  "Que tarefa repetitiva do seu trabalho (ou de um trabalho que você imagina) você transformaria em macro? Por onde começaria?"];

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
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>25</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e25 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS, PERG: PERG, TOR25: TOR25, INV: INV, REPOR: REPOR, ESTOQUE: ESTOQUE, POCOES: POCOES,
  setFmt: function (f) { FMT = f; }, HIST: function () { return HIST; }, zera: function () { HIST = {}; } };

PALCO.modulos[25] = {
  etapas: [
    { id: "aquec1", ic: "🪄", t: "Aquecimento · Primeiro Feitiço", d: "12 feitiços numa aba só, feitos junto com o professor e com as teclas à vista: salvar .xlsm, gravar, rodar de novo, editar no VBA, referências relativas, F8, Range e Value, CurrentRegion, End(xlDown), For com If, botão e For Each", min: 25, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "📖", t: "O livro de feitiços", d: "10 comandos: gravar uma macro, referências relativas, salvar .xlsm e segurança, editar no VBA, Range e Value, variável e End(xlDown), CurrentRegion, If, For Each e For…Next com botão", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Feitiços", d: "24 obstáculos em 8 estações: em cada estação você cria um feitiço e depois roda nos blocos novos", min: 40, abrir: usa(function (M, c) { M.pista(c, "e25_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🧹", t: "Desafio: O APRENDIZ DE FEITICEIRO", d: "7 fases + segredo · você ensina as vassouras da torre com macros. A cada sala, o PALCO abre um cômodo novo num lugar e tamanho sorteados e dá poucos segundos: só um feitiço (macro) dá conta. Endereço fixo, tamanho fixo, If ou laço errado e a vassoura que alaga o Livro do Mestre fazem a torre encher de água", min: 70, abrir: extra("e25_torre.js", "O APRENDIZ <span>DE FEITICEIRO</span>") }]
};
