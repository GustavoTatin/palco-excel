// PALCO EXCEL · Encontro 25 · PISTA NINJA DOS FEITIÇOS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// Em cada estação o 1º obstáculo ensina o feitiço (o código fica escrito à direita do bloco, na coluna I) e os outros dois pedem para RODAR o mesmo
// feitiço num bloco novo, de outro tamanho ou em outro lugar. O PALCO deixa selecionada a célula de onde a vassoura parte e confere o EFEITO.
// A agilidade vale: o feitiço pronto roda com o atalho em 1 segundo (⭐⭐⭐ abaixo de 30 s).
// Atalhos desta Pista (não repetem os do aquecimento e do livro, a não ser a Moldura, que é a mesma): Q, W, M, J, Z, L, D, U, todos com Ctrl+Shift.
// sol = o feitiço (só para o guia do professor).
var u = PALCO.motor.u, T = PALCO.torre25;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function col(v) { return v.map(function (x) { return [x]; }); }
function letra(n) { return String.fromCharCode(64 + n); } // 2 → B
function cn(c) { return c.charCodeAt(0) - 64; }
function codigo(H, linhas, a) {
  var c0 = a || "I5", r = H.r(c0).getResizedRange(linhas.length - 1, 0); r.values = linhas.map(function (l) { return [l]; }); r.format.font.name = "Consolas"; r.format.font.color = "#4A235A";
  var t = H.r(c0).getOffsetRange(-1, 0); t.values = [["📜 o feitiço (Alt+F11 › Módulo)"]]; t.format.font.bold = true; t.format.font.color = "#6C3483";
}
async function ler(H, ctx, a) { var r = H.r(a); r.load("values,formulas"); await ctx.sync(); return r; }
var CODIGO = {
  carimbo: ["Sub Carimbo()   ' Ctrl+Shift+Q", "    ActiveCell.Value = \"OK\"", "    ActiveCell.Font.Bold = True", "    ActiveCell.Offset(1, 0).Select", "End Sub"],
  faixa: ["Sub Faixa()   ' Ctrl+Shift+W", "    With ActiveCell.Resize(1, 5)", "        .Font.Bold = True", "        .Interior.Color = RGB(255, 217, 102)", "    End With", "End Sub"],
  moldura: ["Sub Moldura()   ' Ctrl+Shift+M", "    ActiveCell.CurrentRegion.Borders.LineStyle = xlContinuous", "End Sub"],
  total: ["Sub Total()   ' Ctrl+Shift+J", "    Dim u As Long", "    u = ActiveCell.End(xlDown).Row", "    Cells(u + 1, ActiveCell.Column).Value = _", "        WorksheetFunction.Sum(Range(ActiveCell.Offset(1, 0), Cells(u, ActiveCell.Column)))", "    Cells(u + 1, ActiveCell.Column - 1).Value = \"TOTAL\"", "End Sub"],
  zebra: ["Sub Zebra()   ' Ctrl+Shift+Z", "    Dim i As Long, r As Range", "    Set r = ActiveCell.CurrentRegion", "    For i = 2 To r.Rows.Count Step 2", "        r.Rows(i).Interior.Color = RGB(217, 217, 217)", "    Next i", "End Sub"],
  alerta: ["Sub Alerta()   ' Ctrl+Shift+L", "    Dim c As Range, lim As Double", "    lim = ActiveCell.Offset(0, 2).Value", "    For Each c In Range(ActiveCell.Offset(1, 0), ActiveCell.End(xlDown))", "        If c.Value > lim Then c.Interior.Color = vbRed", "    Next c", "End Sub"],
  vazios: ["Sub Vazios()   ' Ctrl+Shift+D", "    Dim c As Range", "    Set c = ActiveCell.Offset(1, 0)", "    Do While c.Offset(0, 1).Value <> \"\"", "        If c.Value = \"\" Then c.Value = c.Offset(-1, 0).Value", "        Set c = c.Offset(1, 0)", "    Loop", "End Sub"],
  maiusc: ["Sub Maiusculas()   ' Ctrl+Shift+U", "    Dim c As Range", "    For Each c In Range(ActiveCell.Offset(1, 0), ActiveCell.End(xlDown))", "        c.Value = UCase(Trim(c.Value))", "    Next c", "End Sub"]
};
function ob(e, t, keys, sol, monta, confere, opc) { return Object.assign({ e: e, fim: 14, t: t, keys: keys, sol: sol, foco: "B5", monta: monta, confere: confere }, opc || {}); }
// ---------------- 1 · CARIMBO: OK em negrito e desce
function carimbo(e, t, keys, c0, n, nomes, mostra) {
  return ob(e, t, keys, "Carimbo (Ctrl+Shift+Q) rodado " + n + " vezes a partir de " + c0,
    async function (H) { var c = cn(c0[0]), L = letra(c - 1); H.r(L + "4:" + c0[0] + "4").values = [["NOME", "CONFERIDO?"].slice(2 - (c - cn(L)) - 1)]; H.r(L + "5:" + L + (4 + nomes.length)).values = col(nomes); H.r(L + "4:" + c0[0] + "4").format.font.bold = true; if (mostra) codigo(H, CODIGO.carimbo); },
    async function (H, ctx) { var r = H.r(c0 + ":" + c0[0] + (+c0.slice(1) + n)), x; r.load("values"); var P = await T.props(ctx, H.r(c0 + ":" + c0[0] + (+c0.slice(1) + n - 1)), n, 1); await ctx.sync();
      for (var i = 0; i < n; i++) if (!T.mesmoTxt(r.values[i][0], "OK") || P[i][0].bold !== true) return false; return String(r.values[n][0]) === ""; }, { foco: c0 });
}
// ---------------- 2 · FAIXA: 5 células a partir da ativa em negrito com fundo
function faixa(e, t, keys, c0, titulos, mostra) {
  var c = cn(c0[0]), ult = letra(c + 4), seg = letra(c + 5);
  return ob(e, t, keys, "Faixa (Ctrl+Shift+W) com " + c0 + " selecionada",
    async function (H) { H.r(c0 + ":" + ult + "4").values = [titulos]; H.r(c0[0] + "5:" + ult + "7").values = serie(3, function (i) { return titulos.map(function (x, j) { return (i + 1) * (j + 2); }); }); H.r(seg + "4").values = [["(fora)"]]; H.r(seg + "4").format.font.color = "#BFBFBF"; if (mostra) codigo(H, CODIGO.faixa, "K5"); },
    async function (H, ctx) { var P = await T.props(ctx, H.r(c0 + ":" + seg + "4"), 1, 6); return P[0].slice(0, 5).every(function (x) { return x.bold === true && !T.semFundo(x.fill); }) && P[0][5].bold !== true && T.semFundo(P[0][5].fill); }, { foco: c0 });
}
// ---------------- 3 · MOLDURA: bordas na região atual, nada além
function moldura(e, t, keys, lin, colunas, mostra) {
  var ult = letra(1 + colunas), fimL = 4 + lin;
  return ob(e, t, keys, "Moldura (Ctrl+Shift+M) com B4 selecionada: bordas em B4:" + ult + fimL,
    async function (H) { H.r("B4:" + ult + "4").values = [serie(colunas, function (j) { return ["ITEM", "QTD", "PREÇO", "LOCAL", "DONO", "COR"][j]; })]; H.r("B4:" + ult + "4").format.font.bold = true;
      H.r("B5:" + ult + fimL).values = serie(lin, function (i) { return serie(colunas, function (j) { return j === 0 ? "Item " + (i + 1) : (i + 1) * (j + 3) % 97 + j; }); }); if (mostra) codigo(H, CODIGO.moldura, "I5"); },
    async function (H, ctx) { var B = await T.bordas(ctx, H.r("B4:" + ult + fimL)), F = await T.bordas(ctx, H.r("B" + (fimL + 2) + ":" + letra(3 + colunas) + (fimL + 2))), G = await T.bordas(ctx, H.r(letra(3 + colunas) + "5:" + letra(3 + colunas) + fimL));
      var lados = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].concat(lin >= 1 ? ["InsideHorizontal"] : []).concat(colunas > 1 ? ["InsideVertical"] : []);
      return lados.every(function (l) { return T.temLinha(B[l]); }) && !T.temLinha(F.EdgeTop) && !T.temLinha(F.InsideVertical) && !T.temLinha(G.EdgeLeft); }, { foco: "B4", fim: fimL + 3 });
}
// ---------------- 4 · TOTAL: rótulo e soma embaixo da coluna ativa
function total(e, t, keys, vals, mostra) {
  var n = vals.length, s = vals.reduce(function (a, b) { return a + b; }, 0), fimL = 5 + n;
  return ob(e, t, keys, "Total (Ctrl+Shift+J) com C4 selecionada: B" + fimL + " = TOTAL e C" + fimL + " = " + s,
    async function (H) { H.r("B4:C4").values = [["CALDEIRÃO", "LITROS"]]; H.r("B4:C4").format.font.bold = true; H.r("B5:C" + (4 + n)).values = vals.map(function (v, i) { return ["Caldeirão " + (i + 1), v]; }); if (mostra) codigo(H, CODIGO.total, "I5"); },
    async function (H, ctx) { var r = await ler(H, ctx, "B" + fimL + ":C" + (fimL + 1)); return T.mesmoTxt(r.values[0][0], "TOTAL") && T.perto(r.values[0][1], s, 1e-6) && String(r.values[1][1]) === ""; }, { foco: "C4", fim: fimL + 2 });
}
// ---------------- 5 · ZEBRA: linhas pares da região (o cabeçalho é a 1ª) em cinza
function zebra(e, t, keys, lin, mostra) {
  var fimL = 4 + lin;
  return ob(e, t, keys, "Zebra (Ctrl+Shift+Z) com B4 selecionada",
    async function (H) { H.r("B4:D4").values = [["POÇÃO", "FRASCOS", "PRATELEIRA"]]; H.r("B4:D4").format.font.bold = true; H.r("B5:D" + fimL).values = serie(lin, function (i) { return ["Poção " + (i + 1), 2 + (i * 7) % 19, "P" + (1 + i % 4)]; }); if (mostra) codigo(H, CODIGO.zebra, "I5"); },
    async function (H, ctx) { var P = await T.props(ctx, H.r("B4:D" + fimL), lin + 1, 3), F = await T.props(ctx, H.r("B" + (fimL + 1) + ":D" + (fimL + 1)), 1, 3);
      for (var i = 0; i <= lin; i++) { var par = (i + 1) % 2 === 0; if (!P[i].every(function (x) { return par ? !T.semFundo(x.fill) : T.semFundo(x.fill); })) return false; } return F[0].every(function (x) { return T.semFundo(x.fill); }); }, { foco: "B4", fim: fimL + 2 });
}
// ---------------- 6 · ALERTA: acima do limite (2 colunas à direita do cabeçalho) fica vermelho
function alerta(e, t, keys, vals, lim, mostra) {
  var n = vals.length, fimL = 4 + n;
  return ob(e, t, keys, "Alerta (Ctrl+Shift+L) com C4 selecionada: vermelho onde passa de " + lim,
    async function (H) { H.r("B4:E4").values = [["CALDEIRÃO", "TEMPERATURA", "LIMITE", lim]]; H.r("B4:D4").format.font.bold = true; H.r("E4").format.fill.color = "#FDEBD0"; H.r("B5:C" + fimL).values = vals.map(function (v, i) { return ["C" + (i + 1), v]; }); if (mostra) codigo(H, CODIGO.alerta, "I5"); },
    async function (H, ctx) { var P = await T.props(ctx, H.r("C5:C" + fimL), n, 1); return vals.every(function (v, i) { return v > lim ? T.vermelho(P[i][0].fill) : !T.vermelho(P[i][0].fill); }); }, { foco: "C4", fim: fimL + 2 });
}
// ---------------- 7 · VAZIOS: cada vazio recebe o valor de cima
function vazios(e, t, keys, grupos, mostra) {
  var L = []; grupos.forEach(function (g) { for (var i = 0; i < g[1]; i++) L.push([i === 0 ? g[0] : "", g[0], 10 + L.length * 3]); });
  var n = L.length, fimL = 4 + n;
  return ob(e, t, keys, "Vazios (Ctrl+Shift+D) com B4 selecionada",
    async function (H) { H.r("B4:C4").values = [["SETOR", "VALOR"]]; H.r("B4:C4").format.font.bold = true; H.r("B5:C" + fimL).values = L.map(function (l) { return [l[0], l[2]]; }); if (mostra) codigo(H, CODIGO.vazios, "I5"); },
    async function (H, ctx) { var r = await ler(H, ctx, "B5:B" + (fimL + 1)); return L.every(function (l, i) { return T.mesmoTxt(r.values[i][0], l[1]); }) && String(r.values[n][0]) === ""; }, { foco: "B4", fim: fimL + 2 });
}
// ---------------- 8 · MAIÚSCULAS: UCase(Trim()) na coluna abaixo da ativa
function maiusc(e, t, keys, nomes, mostra) {
  var n = nomes.length, fimL = 4 + n;
  return ob(e, t, keys, "Maiusculas (Ctrl+Shift+U) com B4 selecionada",
    async function (H) { H.r("B4:C4").values = [["CLIENTE", "CIDADE"]]; H.r("B4:C4").format.font.bold = true; H.r("B5:C" + fimL).values = nomes.map(function (x, i) { return [x, ["suzano", "mogi", "poá"][i % 3]]; }); if (mostra) codigo(H, CODIGO.maiusc, "I5"); },
    async function (H, ctx) { var r = await ler(H, ctx, "B5:C" + fimL); return nomes.every(function (x, i) { return r.values[i][0] === x.trim().toUpperCase() && r.values[i][1] === ["suzano", "mogi", "poá"][i % 3]; }); }, { foco: "B4", fim: fimL + 2 });
}
var OBST = [
  carimbo(0, "CARIMBO: grave com Usar Referências Relativas a macro Carimbo (Ctrl+Shift+Q): OK em negrito na célula ativa e o cursor desce uma. Rode até C5:C7 = OK.", ["Usar Referências Relativas", "Gravar Macro", "Ctrl+Shift+Q", "OK", "Ctrl+N", "↓", "Parar"], "C5", 3, ["Ana", "Bia", "Caio"], true),
  carimbo(0, "CARIMBO DE NOVO: C5:C9 = OK (rode a Carimbo 5 vezes).", ["Ctrl+Shift+Q", "×5"], "C5", 5, ["Davi", "Edu", "Fábio", "Gil", "Hugo"]),
  carimbo(0, "CARIMBO EM OUTRA COLUNA: D5:D8 = OK.", ["?"], "D5", 4, ["Iara", "Juca", "Kel", "Lia"]),
  faixa(1, "FAIXA: grave ou escreva a Faixa (Ctrl+Shift+W): a célula ativa e as 4 à direita em negrito com fundo colorido. Rode em B4 (a 6ª célula fica como está).", ["Usar Referências Relativas", "Gravar Macro", "Ctrl+Shift+W", "Shift+→ ×4", "Ctrl+N", "Cor"], "B4", ["JAN", "FEV", "MAR", "ABR", "MAI"], true),
  faixa(1, "FAIXA EM C4: rode a Faixa a partir de C4.", ["C4", "Ctrl+Shift+W"], "C4", ["SEG", "TER", "QUA", "QUI", "SEX"]),
  faixa(1, "FAIXA EM D4.", ["?"], "D4", ["T1", "T2", "T3", "T4", "TOTAL"]),
  moldura(2, "MOLDURA: rode a Moldura do livro (Ctrl+Shift+M; se não tiver, o código está em I5): bordas só na região atual de B4.", ["B4", "Ctrl+Shift+M"], 5, 3, true),
  moldura(2, "MOLDURA NA TABELA MAIOR: B4 com 5 colunas e 8 linhas.", ["Ctrl+Shift+M"], 8, 5),
  moldura(2, "MOLDURA NA TABELA COMPRIDA.", ["?"], 12, 2),
  total(3, "TOTAL: escreva a Total (código em I5) e dê o atalho Ctrl+Shift+J (Alt+F8 › Opções). Com C4 selecionada: TOTAL e a soma logo abaixo da última linha.", ["Alt+F11", "Sub Total()", "End(xlDown)", "Alt+F8", "Opções", "Ctrl+Shift+J"], [12, 30, 7, 18], true),
  total(3, "TOTAL COM 9 CALDEIRÕES.", ["C4", "Ctrl+Shift+J"], [5, 9, 14, 3, 22, 8, 11, 6, 17]),
  total(3, "TOTAL COM 6 CALDEIRÕES.", ["?"], [40, 25, 33, 18, 27, 51]),
  zebra(4, "ZEBRA: escreva a Zebra (código em I5, Ctrl+Shift+Z): pinta de cinza as linhas pares da tabela (o cabeçalho é a 1ª). Rode com B4 selecionada.", ["Alt+F11", "For i = 2 To … Step 2", "Interior.Color", "Ctrl+Shift+Z"], 6, true),
  zebra(4, "ZEBRA EM 9 POÇÕES.", ["B4", "Ctrl+Shift+Z"], 9),
  zebra(4, "ZEBRA EM 12 POÇÕES.", ["?"], 12),
  alerta(5, "ALERTA: escreva a Alerta (código em I5, Ctrl+Shift+L). Com C4 selecionada, pinta de vermelho as temperaturas acima do LIMITE (E4).", ["Alt+F11", "For Each c In …", "If c.Value > lim", "vbRed", "Ctrl+Shift+L"], [80, 120, 95, 140, 60, 101], 100, true),
  alerta(5, "ALERTA COM LIMITE 70.", ["C4", "Ctrl+Shift+L"], [55, 72, 90, 70, 68, 81, 40, 99], 70),
  alerta(5, "ALERTA COM LIMITE 150.", ["?"], [149, 151, 160, 80, 150, 200, 10], 150),
  vazios(6, "VAZIOS: escreva a Vazios (código em I5, Ctrl+Shift+D). Com B4 selecionada, cada SETOR vazio recebe o setor de cima, até acabar o VALOR.", ["Alt+F11", "Do While", "If c.Value = \"\"", "Loop", "Ctrl+Shift+D"], [["Norte", 3], ["Sul", 2], ["Leste", 3]], true),
  vazios(6, "VAZIOS COM 4 SETORES.", ["B4", "Ctrl+Shift+D"], [["Caldeiras", 2], ["Poções", 4], ["Ervas", 1], ["Vassouras", 3]]),
  vazios(6, "VAZIOS COM 2 SETORES LONGOS.", ["?"], [["Torre", 6], ["Porão", 5]]),
  maiusc(7, "MAIÚSCULAS: escreva a Maiusculas (código em I5, Ctrl+Shift+U). Com B4 selecionada, os nomes abaixo ficam em MAIÚSCULAS e sem espaços sobrando.", ["Alt+F11", "For Each c In …", "UCase(Trim(c.Value))", "Ctrl+Shift+U"], [" ana silva", "bruno  ", "carla souza", " davi"], true),
  maiusc(7, "MAIÚSCULAS EM 6 CLIENTES.", ["B4", "Ctrl+Shift+U"], ["elisa", " fabio lima", "gabi ", "heitor", "isis rocha ", " joão"]),
  maiusc(7, "MAIÚSCULAS EM 8 CLIENTES.", ["?"], ["karen", "leo ", " mara", "nina costa", "otto", " paula reis", "quim", "rita "])
];
if (PALCO.teste) PALCO.teste.pista25 = { OBST: OBST, CODIGO: CODIGO };

return {
  cod: 25, obst: OBST,
  estacoes: ["CARIMBO", "FAIXA", "MOLDURA", "TOTAL", "ZEBRA", "ALERTA", "VAZIOS", "MAIÚSCULAS"],
  emo: ["🔖", "🎗️", "🖼️", "🪣", "🦓", "🚨", "🧩", "🔠"],
  regra: "O PALCO deixa selecionada a célula de onde o feitiço parte. No 1º obstáculo de cada estação, crie a macro (o código fica em I5 ou K5); nos outros dois, só rode o mesmo feitiço com o atalho. O PALCO confere o efeito: nada a mais, nada a menos.",
  aviso: { ic: "🧹", t: "Desafio: O APRENDIZ DE FEITICEIRO", d: "Você ensina as vassouras da torre com macros. A cada sala o PALCO abre um cômodo novo num lugar e tamanho sorteados e dá poucos segundos: só o feitiço dá conta.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Aprendiz de Feiticeiro (🎧 use fone)." }
};
