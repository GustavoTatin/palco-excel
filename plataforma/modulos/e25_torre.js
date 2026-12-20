// PALCO EXCEL · Encontro 25 · DESAFIO: O APRENDIZ DE FEITICEIRO (versão pelo link, com as macros do aluno na própria pasta .xlsm)
// Inspirado no poema de Goethe (1797): o aprendiz encanta as vassouras e não sabe pará-las. Sem imagens de filmes.
// Arquétipo: FEITIÇO (ENSINAR PELA DEMONSTRAÇÃO). O aluno não pilota (E24), não monta simulador (E22) nem relatório (E23): ele ENSINA a vassoura
// (grava e ajusta uma macro) e depois só dá a ordem. O PALCO abre as salas da torre, uma de cada vez, num lugar e num tamanho sorteados, e conta poucos
// segundos. A resposta aparece como a sala: limpa e arrumada, ou alagada.
// Frase do jogo: o aluno ensina as vassouras encantadas a arrumar cada sala da torre do Mestre, e só consegue se gravar a macro com a referência certa
// (absoluta ou relativa) e ajustar o código (CurrentRegion, End, If, For Each, Do While, as abas) para que o feitiço funcione em salas novas.
// Prova de esforço: o RELÓGIO. A sala nova aparece com a célula de partida já selecionada e tem 5 a 8 segundos: arrumar à mão não dá tempo; macro com
// endereço fixo, tamanho fixo ou sem a condição deixa a sala errada. O PALCO não lê o código: lê o efeito (valores, negrito, cores, bordas).
// Armadilhas: gravar sem Referências Relativas (a vassoura volta ao lugar da gravação), AutoSoma gravada com tamanho fixo, bordas de tamanho fixo,
// If sem o limite da sala, laço que para no primeiro vazio, feitiço que alaga o Livro do Mestre (laço em todas as abas sem olhar o nome).
// Segredo: O FEITIÇO QUE TRABALHA SOZINHO (Worksheet_Change: a água que cai na sala vira SECO na hora, sem atalho).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); o Mestre que volta e quer a torre em ordem (significado); uma linha
// "no trabalho" por fase (transcendência); o feitiço resolvido (o código) + ficha antes de abrir a sala (competência); a pista e cada sala alagada fazem
// PERGUNTA e mostram o que a vassoura fez e o que devia fazer (regulação).
// SENAI SP · capacidades técnicas: gravar macro, referências relativas, salvar .xlsm, Editor do VBA, Range/Cells/Offset, CurrentRegion, End(xlDown),
// variável, If, For Each, Do While, laço nas abas, evento Worksheet_Change. Socioemocionais: pensamento algorítmico, atenção a detalhes,
// responsabilidade (uma macro errada estraga dados de verdade), autonomia para depurar (F8). Critérios de avaliação: CRÍTICOS e DESEJÁVEIS na ficha.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt, T = PALCO.torre25;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function L_(c) { var s = ""; while (c > 0) { var m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; }
function A(r, c) { return L_(c) + r; }
function AR(r1, c1, r2, c2) { return A(r1, c1) + ":" + A(r2, c2); }
var semAc = T.semAc;
function igualTxt(a, b) { return typeof a === "string" && semAc(a) === semAc(b); }
function vazio(v) { return v === "" || v == null; }

// ---------------------------------------------------------------- a torre
var ABAS = [null, "SALA 1 PERGAMINHO", "SALA 2 VASSOURA", "SALA 3 SALÃO", "SALA 4 BALDE", "SALA 5 CALDEIRÕES", "SALA 6 PRATELEIRAS", "SALA 7 ENCHENTE", "SALA 8 SEGREDO"];
var LIVRO = "LIVRO DO MESTRE", ALAG = "ALAGADA ";
var ATALHO = [null, "Ctrl+Shift+P", "Ctrl+Shift+R", "Ctrl+Shift+G", "Ctrl+Shift+B", "Ctrl+Shift+E", "Ctrl+Shift+Y", "Ctrl+Shift+A", "(nenhum: trabalha sozinho)"];
var LIMITE = [null, 5, 5, 5, 6, 6, 6, 8, 2.5], NSALAS = [null, 6, 6, 6, 6, 6, 6, 4, 8];
var TITULOS = ["POÇÃO", "INGREDIENTE", "QTD", "PREÇO", "TEMPO", "MESTRE", "LOTE", "COR", "FRASCO", "DATA"];
var POCOES = ["Sono", "Riso", "Coragem", "Memória", "Voo", "Calma", "Sorte", "Fogo", "Gelo", "Eco", "Sombra", "Brilho", "Vento", "Raiz", "Névoa"];
var PALAVRAS = ["PEDRA", "VELA", "LIVRO", "PENA", "SAL", "MEL", "CHAVE", "CORDA", "SINO", "MAPA"];
// uma sala sorteada (por aluno, fase, tentativa e número da sala)
function sala(k, U, tent, i) {
  var g = Sorte("TORRE25|" + U + "|" + k + "|" + tent + "|" + i), s = { k: k };
  if (k === 1) { s.r = 8; s.c = 2; s.h = 22; s.w = 6; s.tit = g.emb(TITULOS.slice()).slice(0, 6); s.dados = serie(22, function (a) { return serie(6, function (b) { return b === 0 ? g.um(POCOES) : b === 3 ? g.ent(100, 99999) / 10 : g.ent(1, 99); }); }); s.anc = "A1"; }
  else if (k === 2) { s.h = g.ent(4, 9); s.w = 4; s.r = g.ent(6, 30); s.c = g.ent(2, 12); s.tit = g.emb(TITULOS.slice()).slice(0, 4); s.dados = serie(s.h, function () { return serie(4, function () { return g.ent(1, 99); }); }); s.anc = A(s.r, s.c); }
  else if (k === 3) { s.h = g.ent(4, 25); s.w = g.ent(3, 7); s.r = g.ent(6, 20); s.c = g.ent(2, 10); s.tit = g.emb(TITULOS.slice()).slice(0, s.w); s.dados = serie(s.h, function () { return serie(s.w, function () { return g.ent(1, 999); }); }); s.anc = A(s.r, s.c); }
  else if (k === 4) { s.h = g.ent(4, 30); s.r = g.ent(6, 14); s.c = g.ent(2, 12); s.vals = serie(s.h, function () { return g.ent(1, 80) + (g.r() < 0.3 ? 0.5 : 0); }); s.anc = A(s.r, s.c + 1); }
  else if (k === 5) { s.h = g.ent(6, 30); s.r = g.ent(6, 12); s.c = g.ent(2, 11); s.lim = g.ent(6, 14) * 10; s.vals = serie(s.h, function () { var v = g.ent(s.lim / 10 - 5, s.lim / 10 + 5) * 10 + g.ent(0, 9); return v; }); var ig = g.ent(0, s.h - 1), ac = (ig + g.ent(1, s.h - 1)) % s.h; s.vals[ig] = s.lim; s.vals[ac] = s.lim + g.ent(1, 40); s.anc = A(s.r, s.c + 1); } // sempre um igual ao limite (fica sem cor) e um acima
  else if (k === 6) { s.r = g.ent(6, 12); s.c = g.ent(2, 12); var gr = [], n = 0, q = g.ent(3, 6); for (var a = 0; a < q; a++) { var t = a === 0 ? g.ent(2, 7) : g.ent(1, 7); gr.push([POCOES[(a * 3 + g.ent(0, 2)) % POCOES.length] + " " + (a + 1), t]); n += t; }
    s.grupos = gr; s.L = []; gr.forEach(function (x) { for (var b = 0; b < x[1]; b++) s.L.push([b === 0 ? x[0] : "", x[0], g.ent(5, 95)]); }); s.h = s.L.length; s.anc = A(s.r, s.c); }
  else if (k === 7) { s.m = g.ent(2, 5); s.abas = serie(s.m, function (a) { var cel = []; for (var r = 2; r <= 15; r++) for (var c = 2; c <= 11; c++) if (g.r() < 0.28) cel.push([r, c, g.r() < 0.45 ? "ÁGUA" : g.um(PALAVRAS)]); return cel; }); s.anc = "A1"; }
  else { s.r = g.ent(6, 15); s.c = g.ent(2, 11); s.anc = A(s.r, s.c); }
  return s;
}
// o livro do Mestre (a água dele é tinta: não pode sumir)
var LIVRO_L = [["FEITIÇO", "INGREDIENTE"], ["Chuva de verão", "ÁGUA"], ["Ponte de gelo", "ÁGUA"], ["Vela eterna", "CERA"], ["Rio que sobe", "ÁGUA"], ["Pedra que flutua", "PENA"], ["Poço sem fundo", "ÁGUA"]];

// ---------------------------------------------------------------- o que a sala TEM que ficar (conferido pelo efeito)
// q = leitura da sala: { V: valores, P: propriedades célula a célula, NF: formatos de número, B: bordas, extra }
var NF_OK = /#,##0\.00|#.##0,00/;
function julgaSala(s, q) {
  var k = s.k, d = [];
  if (k === 1) {
    var cab = q.P[0], okCab = cab.every(function (x) { return x.bold === true && !T.semFundo(x.fill) && /center/i.test(String(x.al)); }), okNf = q.NF.every(function (l) { return NF_OK.test(String(l[0])); });
    if (!okCab) d.push("o cabeçalho B8:G8 não ficou todo em negrito, com fundo e centralizado");
    if (!okNf) d.push("a coluna E9:E30 não ficou com o formato #.##0,00");
    return { ok: okCab && okNf, d: d };
  }
  if (k === 2) {
    var h = q.P[0].slice(0, 4), okH = h.every(function (x) { return x.bold === true && !T.semFundo(x.fill); }), okL = igualTxt(q.V[0][4], "LIMPO"), okF = vazio(q.V[0][5]);
    if (!okH) d.push("o cabeçalho da sala (4 células a partir da selecionada) não ficou em negrito com fundo");
    if (!okL) d.push("faltou LIMPO logo depois do cabeçalho (" + A(s.r, s.c + 4) + ")" + (q.extra && q.extra.limpoEm ? "; a vassoura escreveu LIMPO em " + q.extra.limpoEm : ""));
    if (!okF) d.push("a vassoura mexeu além da sala");
    return { ok: okH && okL && okF, d: d };
  }
  if (k === 3) {
    var B = q.B, lados = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal"].concat(s.w > 1 ? ["InsideVertical"] : []);
    var okB = lados.every(function (l) { return T.temLinha(B.sala[l]); }), okN = q.P[0].every(function (x) { return x.bold === true; }), okFora = !T.temLinha(B.baixo.EdgeTop) && !T.temLinha(B.baixo.InsideVertical) && !T.temLinha(B.lado.EdgeLeft) && !T.temLinha(B.lado.InsideHorizontal);
    if (!okB) d.push("a moldura não cobriu a sala inteira (" + AR(s.r, s.c, s.r + s.h, s.c + s.w - 1) + ")");
    if (!okN) d.push("a 1ª linha da sala não ficou em negrito");
    if (!okFora) d.push("tem borda fora da sala: a moldura tem tamanho fixo?");
    return { ok: okB && okN && okFora, d: d };
  }
  if (k === 4) {
    var soma = s.vals.reduce(function (a, b) { return a + b; }, 0), rot = q.V[0][0], tot = q.V[0][1], okR = igualTxt(rot, "TOTAL"), okT = typeof tot === "number" && Math.abs(tot - soma) < 1e-6, okBx = vazio(q.V[1][1]) && vazio(q.V[1][0]);
    if (!okR) d.push("faltou TOTAL em " + A(s.r + s.h + 1, s.c));
    if (!okT) d.push("o total em " + A(s.r + s.h + 1, s.c + 1) + " devia ser " + soma + (typeof tot === "number" ? " e deu " + tot : ""));
    if (!okBx) d.push("a vassoura escreveu abaixo da linha do total");
    if (q.extra && q.extra.totalEm) d.push("apareceu um TOTAL em " + q.extra.totalEm + ": a soma tem tamanho fixo?");
    return { ok: okR && okT && okBx, d: d };
  }
  if (k === 5) {
    var erros = 0; s.vals.forEach(function (v, i) { var vm = T.vermelho(q.P[i][0].fill); if ((v > s.lim) !== vm) erros++; });
    if (erros) d.push(erros + " caldeirão(ões) com a cor errada (vermelho só ACIMA de " + s.lim + "; igual ao limite não)");
    return { ok: erros === 0, d: d };
  }
  if (k === 6) {
    var errados = 0; s.L.forEach(function (l, i) { if (!igualTxt(q.V[i][0], l[1])) errados++; });
    if (errados) d.push(errados + " prateleira(s) sem o setor de cima");
    if (!vazio(q.V[s.h][0])) d.push("a vassoura escreveu depois do fim da sala");
    return { ok: errados === 0 && vazio(q.V[s.h][0]), d: d };
  }
  if (k === 7) {
    var agua = 0, outras = 0, livro = q.extra.livroOk;
    s.abas.forEach(function (cel, a) { var V = q.extra.abas[a]; cel.forEach(function (x) { var v = V[x[0] - 1][x[1] - 1]; if (x[2] === "ÁGUA") { if (igualTxt(v, "ÁGUA")) agua++; } else if (!igualTxt(v, x[2])) outras++; }); });
    if (agua) d.push("ainda tem " + agua + " ÁGUA nas abas ALAGADA");
    if (outras) d.push(outras + " palavra(s) que não eram ÁGUA sumiram");
    if (!livro) d.push("o feitiço alagou o " + LIVRO + ": a água dele é tinta (olhe o nome da aba antes de limpar)");
    return { ok: !agua && !outras && livro, d: d };
  }
  return { ok: false, d: d };
}

// ---------------------------------------------------------------- ficha
var FICHA = [null,
  [["salas", "As 6 salas prontas no tempo (só macro consegue)", 1], ["exato", "Cabeçalho em negrito, com fundo e centralizado; coluna E com #.##0,00", 1], ["xlsm", "Pasta salva como .xlsm", 0], ["rapido", "Todas as salas em menos de 2 s", 0]],
  [["salas", "As 6 salas prontas no tempo", 1], ["rel", "Referência relativa: a vassoura parte da célula ativa", 1], ["xlsm", "Pasta salva como .xlsm", 0], ["rapido", "Todas as salas em menos de 2 s", 0]],
  [["salas", "As 6 salas prontas no tempo", 1], ["reg", "CurrentRegion: a moldura acompanha o tamanho da sala", 1], ["xlsm", "Pasta salva como .xlsm", 0], ["rapido", "Todas as salas em menos de 2 s", 0]],
  [["salas", "Os 6 baldes no tempo", 1], ["end", "End(xlDown): o total desce com a sala e soma tudo", 1], ["xlsm", "Pasta salva como .xlsm", 0], ["rapido", "Todos em menos de 2 s", 0]],
  [["salas", "As 6 salas de caldeirões no tempo", 1], ["if", "For Each + If com o limite da própria sala", 1], ["xlsm", "Pasta salva como .xlsm", 0], ["rapido", "Todas em menos de 2 s", 0]],
  [["salas", "As 6 prateleiras no tempo", 1], ["loop", "Do While até o fim da sala, nada além", 1], ["xlsm", "Pasta salva como .xlsm", 0], ["rapido", "Todas em menos de 2 s", 0]],
  [["salas", "As 4 enchentes secas no tempo", 1], ["abas", "For Each nas abas ALAGADA; o Livro do Mestre intacto", 1], ["xlsm", "Pasta salva como .xlsm", 0], ["rapido", "Todas em menos de 3 s", 0]],
  [["salas", "As 8 gotas viraram SECO sozinhas", 1], ["evento", "Worksheet_Change na aba SALA 8, sem atalho", 1], ["xlsm", "Pasta salva como .xlsm", 0]]];
var CRIT_DO = [null, "exato", "rel", "reg", "end", "if", "loop", "abas", "evento"];

// ---------------------------------------------------------------- as fases (mediação)
var COD = [null,
  ["Sub Pergaminho()   ' Ctrl+Shift+P (gravada)", "    Range(\"B8:G8\").Font.Bold = True", "    Range(\"B8:G8\").Interior.Color = RGB(255, 217, 102)", "    Range(\"B8:G8\").HorizontalAlignment = xlCenter", "    Range(\"E9:E30\").NumberFormat = \"#,##0.00\"", "End Sub"],
  ["Sub Varrer()   ' Ctrl+Shift+R (gravada com Usar Referências Relativas)", "    ActiveCell.Resize(1, 4).Font.Bold = True", "    ActiveCell.Resize(1, 4).Interior.Color = RGB(255, 217, 102)", "    ActiveCell.Offset(0, 4).Value = \"LIMPO\"", "End Sub"],
  ["Sub Salao()   ' Ctrl+Shift+G", "    With ActiveCell.CurrentRegion", "        .Borders.LineStyle = xlContinuous", "        .Rows(1).Font.Bold = True", "    End With", "End Sub"],
  ["Sub Balde()   ' Ctrl+Shift+B", "    Dim u As Long", "    u = ActiveCell.End(xlDown).Row", "    Cells(u + 1, ActiveCell.Column).Value = _", "        WorksheetFunction.Sum(Range(ActiveCell.Offset(1, 0), Cells(u, ActiveCell.Column)))", "    Cells(u + 1, ActiveCell.Column - 1).Value = \"TOTAL\"", "End Sub"],
  ["Sub Escolhe()   ' Ctrl+Shift+E", "    Dim c As Range, lim As Double", "    lim = ActiveCell.Offset(0, 2).Value", "    For Each c In Range(ActiveCell.Offset(1, 0), ActiveCell.End(xlDown))", "        If c.Value > lim Then c.Interior.Color = vbRed", "    Next c", "End Sub"],
  ["Sub Prateleiras()   ' Ctrl+Shift+Y", "    Dim c As Range", "    Set c = ActiveCell.Offset(1, 0)", "    Do While c.Offset(0, 1).Value <> \"\"", "        If c.Value = \"\" Then c.Value = c.Offset(-1, 0).Value", "        Set c = c.Offset(1, 0)", "    Loop", "End Sub"],
  ["Sub Enchente()   ' Ctrl+Shift+A", "    Dim ws As Worksheet, c As Range", "    For Each ws In ThisWorkbook.Worksheets", "        If ws.Name Like \"ALAGADA*\" Then", "            For Each c In ws.UsedRange", "                If c.Value = \"ÁGUA\" Then c.ClearContents", "            Next c", "        End If", "    Next ws", "End Sub"],
  ["' no código da ABA SALA 8 (botão direito na guia › Exibir Código), não num Módulo", "Private Sub Worksheet_Change(ByVal Target As Range)", "    Dim c As Range", "    Application.EnableEvents = False", "    For Each c In Target", "        If c.Value = \"ÁGUA\" Then c.Value = \"SECO\"", "    Next c", "    Application.EnableEvents = True", "End Sub"]];
var FASES = [null,
  { nome: "O PERGAMINHO", ic: "📜", cor: "#6C3483", quem: "O Mestre", regra: "A sala é sempre a mesma: o cabeçalho B8:G8 em negrito, com fundo e centralizado, e a coluna E9:E30 com #.##0,00. Grave a macro e dê o atalho Ctrl+Shift+P.",
    brief: "Aprendiz! Vou sair e deixo a torre com você. Todo dia chega o mesmo pergaminho de pedidos, sempre no mesmo lugar, e alguém tem que arrumar o cabeçalho e os preços. Não perca tempo: ensine uma vassoura a fazer isso. Grave o feitiço uma vez e depois é só chamar.",
    ex: ["Uma lista que chega sempre em A1:D20, com o cabeçalho em A1:D1.", "Gravar Macro (Ctrl+Shift+K) › selecione A1:D1, Ctrl+N, cor, centralizar › C2:C20 Ctrl+Shift+1 › Parar", "Quando a sala é SEMPRE no mesmo lugar, a gravação normal (endereço fixo) é a certa. A vassoura refaz em um piscar."],
    trab: "No trabalho: o relatório que o sistema exporta sempre no mesmo formato e que você arruma toda manhã." },
  { nome: "A VASSOURA RELATIVA", ic: "🧹", cor: "#1F618D", quem: "O Mestre", regra: "Cada sala aparece num lugar diferente, com a 1ª célula do cabeçalho selecionada: as 4 células do cabeçalho em negrito com fundo e LIMPO logo depois delas. Atalho Ctrl+Shift+R.",
    brief: "As salas da torre mudam de lugar! Uma vassoura que só sabe ir até B8 varre o corredor errado. Ensine-a a partir de onde ela está: a célula que eu deixo selecionada é a porta da sala.",
    ex: ["Uma etiqueta que deve ir a qualquer cabeçalho de 3 células.", "Usar Referências Relativas › Gravar (Ctrl+Shift+K) › Shift+→ ×2, Ctrl+N › → ×3, digite OK › Parar", "Com Referências Relativas ligadas, o gravador escreve ActiveCell.Offset(…): o caminho a partir do cursor, e não o endereço."],
    trab: "No trabalho: formatar cada bloco de um relatório que vem com tamanhos e posições diferentes." },
  { nome: "O SALÃO", ic: "🏛️", cor: "#117A65", quem: "O Mestre", regra: "Salas de tamanho sorteado (até 7 colunas e 25 linhas): todas as bordas na sala inteira e a 1ª linha em negrito, nada fora dela. A porta (canto de cima) vem selecionada. Atalho Ctrl+Shift+G.",
    brief: "Agora o salão de banquete, que cada noite tem outro tamanho. Vassoura que contorna sempre 5 × 5 deixa sobra ou risca a parede. Ela tem que enxergar a sala inteira, seja qual for.",
    ex: ["Bordas em qualquer tabela a partir de uma célula dela.", "Gravar › Ctrl+A (seleciona a região) › Todas as Bordas › Parar   ·   ou: ActiveCell.CurrentRegion.Borders.LineStyle = xlContinuous", "Ctrl+A dentro dos dados seleciona a REGIÃO ATUAL. Gravado, vira CurrentRegion: o tamanho de hoje, não o da gravação."],
    trab: "No trabalho: a planilha de pedidos do dia, que nunca tem o mesmo número de linhas." },
  { nome: "O BALDE", ic: "🪣", cor: "#B9770E", quem: "O Mestre", regra: "Salas de 4 a 30 caldeirões (ITEM e LITROS). Com o cabeçalho LITROS selecionado: logo abaixo do último, TOTAL na coluna ITEM e a soma de todos os litros na coluna LITROS. Atalho Ctrl+Shift+B.",
    brief: "Os baldes! Cada sala tem um número diferente de caldeirões, e eu quero saber quantos litros tem em cada uma. Cuidado: a AutoSoma gravada guarda o tamanho da sala da gravação (=SOMA(L[-12]C:L[-1]C)). Na sala de 30, ela soma só 12.",
    ex: ["Total embaixo de uma coluna de tamanho variável.", "u = ActiveCell.End(xlDown).Row · Cells(u + 1, ActiveCell.Column).Value = WorksheetFunction.Sum(…)", "End(xlDown) é o Ctrl+↓ do VBA: acha a última linha de HOJE. A variável u guarda esse número."],
    trab: "No trabalho: fechar o total de um extrato, de uma nota ou de um lote, qualquer que seja o tamanho." },
  { nome: "OS CALDEIRÕES", ic: "🔥", cor: "#922B21", quem: "O Mestre", regra: "Salas com FRASCO e TEMPERATURA e o LIMITE da sala 2 colunas à direita do cabeçalho TEMPERATURA (que vem selecionado): só as temperaturas ACIMA do limite ficam vermelhas. Atalho Ctrl+Shift+E.",
    brief: "Os caldeirões ferveram! Cada sala tem o seu limite, escrito ao lado do cabeçalho. A vassoura tem que olhar um por um e marcar só os que passaram. Igual ao limite ainda está bom.",
    ex: ["Marcar notas abaixo da média escrita ao lado do cabeçalho.", "For Each c In Range(ActiveCell.Offset(1, 0), ActiveCell.End(xlDown)) · If c.Value < lim Then c.Interior.Color = vbRed · Next c", "For Each passa por cada célula; o If decide. O limite vem da planilha (lim), e não escrito no código."],
    trab: "No trabalho: destacar atrasos, estoques baixos ou medições fora da tolerância, e mandar o arquivo pronto." },
  { nome: "AS PRATELEIRAS", ic: "🧩", cor: "#4F6228", quem: "O Mestre", regra: "Salas com SETOR (só escrito na 1ª prateleira de cada setor) e VALOR. Com SETOR selecionado: cada vazio recebe o setor de cima, até acabar o VALOR. Atalho Ctrl+Shift+Y.",
    brief: "O inventário veio do jeito preguiçoso: o setor só aparece na primeira linha, e as de baixo ficam vazias. Para filtrar e somar, cada prateleira precisa do seu setor. A vassoura desce até acabar a sala e não passa disso.",
    ex: ["Preencher os vazios de uma coluna com o valor de cima.", "Set c = ActiveCell.Offset(1, 0) · Do While c.Offset(0, 1).Value <> \"\" · If c.Value = \"\" Then c.Value = c.Offset(-1, 0).Value · Set c = c.Offset(1, 0) · Loop", "Do While repete enquanto a condição for verdadeira: aqui, enquanto a coluna do lado tiver dado."],
    trab: "No trabalho: arrumar relatórios exportados com células mescladas ou agrupadas, antes de usar filtro e tabela dinâmica." },
  { nome: "A ENCHENTE", ic: "🌊", cor: "#1B4F72", quem: "O Mestre", regra: "Abas ALAGADA 1, ALAGADA 2… cheias de ÁGUA no meio de outras palavras. Um atalho (Ctrl+Shift+A, na aba SALA 7) tira a ÁGUA de todas as abas ALAGADA. O LIVRO DO MESTRE também tem ÁGUA, e ela fica.",
    brief: "Socorro, aprendiz! As vassouras não param de trazer água e a torre está alagando, andar por andar. Um feitiço só tem que secar TODAS as salas alagadas de uma vez. Mas não toque no meu livro: lá, ÁGUA é ingrediente.",
    ex: ["Apagar a palavra RASCUNHO de todas as abas que começam com MÊS.", "For Each ws In ThisWorkbook.Worksheets · If ws.Name Like \"MÊS*\" Then … For Each c In ws.UsedRange … Next ws", "For Each ws passa pelas abas. O If com Like escolhe só as abas certas: sem ele, o feitiço estraga o que não devia."],
    trab: "No trabalho: atualizar ou limpar as 12 abas de meses de uma vez, sem tocar na aba de resumo." },
  { nome: "O FEITIÇO QUE TRABALHA SOZINHO", ic: "✨", cor: "#7D6608", quem: "O Mestre", regra: "Segredo: na aba SALA 8, toda ÁGUA que cair (o PALCO escreve) vira SECO na hora, sem atalho. O feitiço fica no código da própria aba: Worksheet_Change.",
    brief: "O segredo dos mestres: o feitiço que não precisa de ordem. Ele mora na própria sala e reage a cada mudança. Cuidado com o feitiço que dispara a si mesmo: desligue os eventos enquanto ele trabalha.",
    ex: ["Toda vez que alguém digitar na aba, a data da mudança vai para a coluna ao lado.", "Private Sub Worksheet_Change(ByVal Target As Range) · Application.EnableEvents = False · Target.Offset(0, 1).Value = Now · Application.EnableEvents = True · End Sub", "O código fica na ABA (botão direito na guia › Exibir Código), não num Módulo. EnableEvents = False evita que a mudança feita pela macro dispare a macro de novo."],
    trab: "No trabalho: registrar quem e quando mudou um valor, validar na hora, padronizar o que é digitado." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Mestre: \"Você aperta Ctrl+Shift+P e nada acontece? Em Alt+F8 › Opções, qual atalho está na macro? E ela está nesta pasta (.xlsm)?\"",
  "Mestre: \"Onde a vassoura escreveu LIMPO? Se foi sempre no mesmo lugar, o que estava desligado quando você gravou?\"",
  "Mestre: \"Na sala grande, a moldura chegou até o fim? Na pequena, sobrou borda? O que o Ctrl+A seleciona dentro da sala?\"",
  "Mestre: \"Na sala de 30 caldeirões, quantos o seu total somou? Onde o código guarda o tamanho: numa conta fixa ou no End(xlDown)?\"",
  "Mestre: \"O limite de cada sala é o mesmo? De onde o seu feitiço tira o limite? E o caldeirão igual ao limite deve ficar vermelho?\"",
  "Mestre: \"Onde o seu laço para: no primeiro vazio do SETOR ou no fim do VALOR? Qual coluna diz que a sala acabou?\"",
  "Mestre: \"O feitiço passou por todas as abas ALAGADA? E pelo meu livro? O que no código decide em qual aba ele mexe?\"",
  "Mestre: \"O feitiço está no código da aba SALA 8 ou num Módulo? E os eventos estão ligados (Application.EnableEvents = True)?\""];

// ---------------------------------------------------------------- EXCEL: abrir a sala e ler o que a vassoura fez (fora do painel: o teste usa também)
// abre a sala: limpa o que havia e escreve a sala nova; a célula de partida fica selecionada
async function abre(k, s) {
  if (k === 7) { await alagadas(s); return; }
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(ABAS[k]); ws.activate();
    var area = ws.getRange("A5:AB60"); area.clear(); await ctx.sync();
    function g(a) { return ws.getRange(a); }
    if (k === 1) { g(AR(8, 2, 8, 7)).values = [s.tit]; g(AR(9, 2, 30, 7)).values = s.dados; }
    else if (k === 2 || k === 3) { g(AR(s.r, s.c, s.r, s.c + s.w - 1)).values = [s.tit]; g(AR(s.r + 1, s.c, s.r + s.h, s.c + s.w - 1)).values = s.dados; }
    else if (k === 4) { g(AR(s.r, s.c, s.r, s.c + 1)).values = [["ITEM", "LITROS"]]; g(AR(s.r + 1, s.c, s.r + s.h, s.c + 1)).values = s.vals.map(function (v, i) { return ["Caldeirão " + (i + 1), v]; }); }
    else if (k === 5) { g(AR(s.r, s.c, s.r, s.c + 3)).values = [["FRASCO", "TEMPERATURA", "LIMITE ▶", s.lim]]; g(A(s.r, s.c + 3)).format.fill.color = "#FDEBD0"; g(AR(s.r + 1, s.c, s.r + s.h, s.c + 1)).values = s.vals.map(function (v, i) { return ["Frasco " + (i + 1), v]; }); }
    else if (k === 6) { g(AR(s.r, s.c, s.r, s.c + 1)).values = [["SETOR", "VALOR"]]; g(AR(s.r + 1, s.c, s.r + s.h, s.c + 1)).values = s.L.map(function (l) { return [l[0], l[2]]; }); }
    g(s.anc).select();
    await ctx.sync();
  });
}
async function alagadas(s) {
  await Excel.run(async function (ctx) {
    var W = ctx.workbook.worksheets; W.load("items/name"); await ctx.sync();
    W.items.forEach(function (w) { if (w.name.indexOf(ALAG) === 0) w.delete(); }); await ctx.sync();
    s.abas.forEach(function (cel, a) { var w = ctx.workbook.worksheets.add(ALAG + (a + 1)); try { w.tabColor = "#5DADE2"; } catch (e) {} cel.forEach(function (x) { w.getRange(A(x[0], x[1])).values = [[x[2]]]; }); });
    await ctx.sync();
    var ws = ctx.workbook.worksheets.getItem(ABAS[7]); ws.activate(); ws.getRange("A1").select(); await ctx.sync();
  });
}
// lê o que a vassoura fez (só o que a fase precisa)
async function leSala(k, s) {
  return Excel.run(async function (ctx) {
    var q = { extra: {} };
    if (k === 7) {
      var ab = [];
      for (var a = 0; a < s.abas.length; a++) { var w = ctx.workbook.worksheets.getItemOrNullObject(ALAG + (a + 1)); await ctx.sync(); if (w.isNullObject) { ab.push(serie(15, function () { return serie(11, function () { return ""; }); })); continue; } var r = w.getRange("A1:K15"); r.load("values"); await ctx.sync(); ab.push(r.values); }
      var L = ctx.workbook.worksheets.getItemOrNullObject(LIVRO); await ctx.sync(); var ok = false;
      if (!L.isNullObject) { var rl = L.getRange("B2:C8"); rl.load("values"); await ctx.sync(); ok = LIVRO_L.every(function (l, i) { return l[0] === rl.values[i][0] && igualTxt(rl.values[i][1], l[1]); }); }
      q.extra.abas = ab; q.extra.livroOk = ok; return q;
    }
    var ws = ctx.workbook.worksheets.getItem(ABAS[k]);
    if (k === 1) { q.P = await T.props(ctx, ws.getRange("B8:G8"), 1, 6); var nf = ws.getRange("E9:E30"); nf.load("numberFormat"); await ctx.sync(); q.NF = nf.numberFormat; }
    else if (k === 2) { q.P = await T.props(ctx, ws.getRange(AR(s.r, s.c, s.r, s.c + 5)), 1, 6); var v2 = ws.getRange(AR(s.r, s.c, s.r, s.c + 5)); v2.load("values"); var u2 = ws.getRange("A5:AB60"); u2.load("values"); await ctx.sync(); q.V = v2.values;
      var onde = null; u2.values.forEach(function (l, i) { l.forEach(function (v, j) { if (!onde && igualTxt(v, "LIMPO") && !(i + 5 === s.r && j + 1 === s.c + 4)) onde = A(i + 5, j + 1); }); }); q.extra.limpoEm = onde; }
    else if (k === 3) { q.P = await T.props(ctx, ws.getRange(AR(s.r, s.c, s.r, s.c + s.w - 1)), 1, s.w);
      q.B = { sala: await T.bordas(ctx, ws.getRange(AR(s.r, s.c, s.r + s.h, s.c + s.w - 1))), baixo: await T.bordas(ctx, ws.getRange(AR(s.r + s.h + 2, s.c, s.r + s.h + 2, s.c + s.w + 1))), lado: await T.bordas(ctx, ws.getRange(AR(s.r, s.c + s.w + 1, s.r + s.h, s.c + s.w + 1))) }; }
    else if (k === 4) { var v4 = ws.getRange(AR(s.r + s.h + 1, s.c, s.r + s.h + 2, s.c + 1)); v4.load("values"); var u4 = ws.getRange("A5:AB60"); u4.load("values"); await ctx.sync(); q.V = v4.values;
      var t4 = null; u4.values.forEach(function (l, i) { l.forEach(function (v, j) { if (!t4 && igualTxt(v, "TOTAL") && !(i + 5 === s.r + s.h + 1 && j + 1 === s.c)) t4 = A(i + 5, j + 1); }); }); q.extra.totalEm = t4; }
    else if (k === 5) { q.P = await T.props(ctx, ws.getRange(AR(s.r + 1, s.c + 1, s.r + s.h, s.c + 1)), s.h, 1); }
    else if (k === 6) { var v6 = ws.getRange(AR(s.r + 1, s.c, s.r + s.h + 1, s.c)); v6.load("values"); await ctx.sync(); q.V = v6.values; }
    return q;
  });
}

if (PALCO.teste) PALCO.teste.torre = { abre: abre, leSala: leSala, FASES: FASES, ABAS: ABAS, sala: sala, julgaSala: julgaSala, FICHA: FICHA, VALOR: VALOR, TOTAL: TOTAL, LIMITE: LIMITE, NSALAS: NSALAS, COD: COD, LIVRO_L: LIVRO_L, Sorte: Sorte, A: A, AR: AR, PISTAS: PISTAS };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return;
  try { var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain(); o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05); } catch (e) {}
}
function tic() { tom(1200, 0.05, 0.03, "square"); }
function magia() { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tom(f, 0.18, 0.04, "triangle", i * 0.06); }); }
function agua() { tom(300, 0.5, 0.05, "sine", 0, 120); tom(220, 0.6, 0.04, "sine", 0.2, 90); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".tr-torre{position:relative;background:linear-gradient(180deg,#1B1030,#2C1A4D);border:3px solid #8E44AD;border-radius:14px;padding:8px;margin:6px 0;overflow:hidden;min-height:60px}" +
  ".tr-ests{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-bottom:6px;position:relative;z-index:2}.tr-est{background:#241535;border:1px solid #5B2C6F;border-radius:6px;text-align:center;font-size:16px;padding:2px 0;opacity:.75}" +
  ".tr-est small{display:block;font-size:9px;color:#D7BDE2}.tr-est.ok{background:#1E5631;border-color:#33C481;opacity:1}.tr-est.pul{opacity:.4}.tr-est.atual{outline:2px solid #F7DC6F;opacity:1}" +
  ".tr-salas{display:grid;gap:4px;margin:6px 0;position:relative;z-index:2}.tr-s{text-align:center;font-size:18px;background:#241535;border-radius:6px;padding:4px 0;border:1px solid #5B2C6F}.tr-s.vez{outline:2px solid #F7DC6F;animation:trP .6s infinite alternate}.tr-s.ok{background:#1E5631}.tr-s.mal{background:#1B4F72}" +
  "@keyframes trP{from{transform:scale(1)}to{transform:scale(1.08)}}" +
  ".tr-agua{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,rgba(93,173,226,.55),rgba(27,79,114,.85));transition:height .8s;z-index:1}" +
  ".tr-conta{text-align:center;font:700 34px Consolas,monospace;color:#F7DC6F;min-height:44px;position:relative;z-index:2}.tr-conta small{display:block;font-size:11px;color:#D7BDE2;font-weight:400}" +
  ".tr-mestre{background:#241535;border-left:5px solid #BB8FCE;color:#F5EEF8;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:14px;min-height:22px}.tr-mestre.mal{background:#12324A;border-color:#5DADE2;color:#D6EAF8}.tr-mestre.pr{background:#2C2A10;border-color:#F7DC6F;color:#FFF5CC}" +
  ".tr-ctl{display:flex;gap:6px;flex-wrap:wrap}.tr-ctl .roda{flex:1;min-width:150px;font-size:16px}" +
  ".tr-ficha{background:#0B0E11;border:1px solid #2A313A;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:12px}.tr-ficha .tt{display:block;color:#D9A441;margin-bottom:4px;letter-spacing:1px}" +
  ".tr-ficha div{display:flex;gap:6px;align-items:center;margin:2px 0}.tr-ficha span{flex:1}.tr-ficha em{font-style:normal;font-size:9px;color:#E74C3C;border:1px solid #E74C3C;border-radius:8px;padding:0 5px}.tr-ficha em.d{color:#9FB3C8;border-color:#9FB3C8}" +
  ".tr-cod{white-space:pre;overflow:auto;background:#0B0E11;border:1px dashed #8E44AD;border-radius:8px;padding:8px;font:12px Consolas,monospace;color:#E8DAEF;margin:6px 0}" +
  ".tr-pauta{background:#0B0E11;border-radius:8px;padding:6px 10px;margin:6px 0;font-size:13px}.tr-pauta b{display:block;color:#D9A441;font-size:11px;letter-spacing:1px}" +
  ".tr-log{white-space:pre-wrap;font:11px Consolas,monospace;color:#D7BDE2;background:#05090E;border-radius:8px;padding:6px;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("torre25css")) { var s = document.createElement("style"); s.id = "torre25css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

return function torre(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_torre25_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, agua: 0, xlsmAviso: false };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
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

  // ============================================================ EXCEL: a torre
  function topoAba(ws, k) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = true; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:Z1").format.fill.color = "#1B1030"; g("B1").values = [["🧹 O APRENDIZ DE FEITICEIRO · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome + " · atalho " + ATALHO[k]]];
    g("B1").format.font.size = 14; g("B1").format.font.bold = true; g("B1").format.font.color = "#D7BDE2"; g("1:1").format.rowHeight = 24;
    g("B2").values = [["👤 " + U + " · a sala aparece aqui; a célula de partida vem selecionada. Não mexa nela antes da vassoura."]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#7F7F7F";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true; g("B3").format.font.color = "#6C3483";
  }
  async function existe(nome) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync(); return !w.isNullObject; }); }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABAS[k]); topoAba(ws, k); ws.getRange("A:A").format.columnWidth = 12; ws.getRange("B:Q").format.columnWidth = 64; ws.getRange("A1").select(); await ctx.sync(); });
    if (k === 7) await livro();
    st.abas[k] = true; salva();
  }
  async function livro() { // cria o LIVRO DO MESTRE (se não existir) e devolve se está intacto
    return Excel.run(async function (ctx) {
      var w = ctx.workbook.worksheets.getItemOrNullObject(LIVRO); await ctx.sync();
      if (w.isNullObject) { w = ctx.workbook.worksheets.add(LIVRO); w.getRange("B2:C8").values = LIVRO_L; w.getRange("B2:C2").format.font.bold = true; w.getRange("B:C").format.columnWidth = 120; try { w.tabColor = "#4A235A"; } catch (e) {} await ctx.sync(); }
      var r = w.getRange("B2:C8"); r.load("values"); await ctx.sync();
      return LIVRO_L.every(function (l, i) { return l[0] === r.values[i][0] && igualTxt(r.values[i][1], l[1]); });
    });
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(ABAS[k]))) await monta(k); }
  async function irPara(k) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange("A1").select(); } await ctx.sync(); }).catch(function () {}); }
  // ============================================================ painel
  function torreHTML(k, n) {
    return '<div class="tr-torre" id="tor"><div class="tr-agua" id="agua" style="height:' + Math.min(80, st.agua * 8) + '%"></div><div class="tr-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="tr-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="tr-conta" id="conta">🧹<small>a vassoura espera</small></div><div class="tr-salas" id="salas" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="tr-s" id="s' + i + '">🚪</div>'; }).join("") + "</div>" : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DO FEITIÇO") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }
  function monFicha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r == null ? null : !!r }; }); }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O APRENDIZ <span>DE FEITICEIRO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🧹 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + torreHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">A torre do Mestre · você ensina as vassouras com macros</div><div class="tr-mestre" id="maq"></div>' +
        "<ol class=\"passos\"><li>A pasta precisa ser .xlsm e as macros precisam estar habilitadas (faixa amarela › Habilitar Conteúdo).</li>" +
        "<li>Cada fase tem a sua aba (SALA 1 a SALA 7) e o seu atalho. Primeiro você ensina a vassoura: grava a macro ou escreve o código (o feitiço resolvido está no briefing).</li>" +
        "<li>Aperte 🧹 ABRIR AS SALAS: o PALCO abre uma sala de cada vez, num lugar e tamanho sorteados, com a célula de partida já selecionada. Quando aparecer VASSOURA!, aperte o atalho. São poucos segundos: à mão não dá.</li>" +
        "<li>A sala certa ganha ✨. A errada alaga 🌊: o Mestre diz o que a vassoura fez e o que devia fazer, e faz uma pergunta (−5% da fase). Pista −10.</li>" +
        "<li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + " · " + ATALHO[k] + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O FEITIÇO QUE TRABALHA SOZINHO</b><small>vale ' + BONUS + " pts · depois da fase 7 · a água que cai vira SECO sem ninguém apertar nada</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "O Mestre: \"Aprendiz, vou viajar. A torre tem sete salas e cada uma pede uma arrumação. Você não vai dar conta com as mãos: ensine as vassouras. Mas cuidado: vassoura mal ensinada não para, e a água sobe.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="tr-mestre">' + esc(FASES[k].quem) + ': "' + (x.venceu || (k === 8 && st.bonus != null) ? "Essa sala já está encantada. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="tr-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra + exemplo resolvido + o feitiço + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="tr-mestre">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="tr-cod">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="etiq">O feitiço desta sala (copie no Editor do VBA ou grave do seu jeito)</div><div class="tr-cod">' + esc(COD[k].join("\n")) + "</div>" +
      '<div class="tr-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🏰 IR PARA A SALA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); salaUI(k); };
  }

  // ============================================================ A SALA: ensinar a vassoura e 🧹 ABRIR AS SALAS
  async function salaUI(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo a sala…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var nN = NSALAS[k], botao = seg ? "💧 SOLTAR A ÁGUA" : "🧹 ABRIR AS SALAS";
    var xl = T.xlsm(), avisoX = xl === false ? " ⚠️ Esta pasta NÃO é .xlsm: salve como Pasta de Trabalho Habilitada para Macro (F12), senão os feitiços somem ao fechar." : "";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">🧹 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + torreHTML(k, nN) +
      '<div class="tr-mestre" id="bal">' + esc((seg ? "Ponha o Worksheet_Change no código da aba SALA 8 e aperte " : "Ensine a vassoura (atalho " + ATALHO[k] + ") e aperte ") + botao + "." + avisoX) + "</div>" +
      '<div class="tr-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + " · " + esc(ATALHO[k]) + "</b>" + esc(Fz.regra) + "</div>" +
      '<div class="tr-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="tr-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bC">📜 FEITIÇO</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="tr-cod" id="cod" style="display:none">' + esc(COD[k].join("\n")) + '</div><div class="tr-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false, abortar = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "tr-mestre " + (q || ""); b.textContent = t; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function conta(t, sub) { var el = document.getElementById("conta"); if (el) el.innerHTML = esc(t) + "<small>" + esc(sub || "") + "</small>"; }
    function porta(i, cls, ic) { var n = document.getElementById("s" + i); if (n) { n.className = "tr-s " + (cls || ""); n.textContent = ic; } }
    function nivel() { var a = document.getElementById("agua"); if (a) a.style.height = Math.min(80, st.agua * 8) + "%"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bC").onclick = function () { var el = document.getElementById("cod"); el.style.display = el.style.display === "none" ? "block" : "none"; };
    document.getElementById("bM").onclick = function () { abortar = true; mapa(); };
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("O Mestre fechou essa sala por hoje (vale 0). Vamos à próxima.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu || (seg && st.bonus != null)) return; ocupado = true; abortar = false; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { if (seg) await gotas(); else await salas(); } catch (e) { fala("A torre tremeu: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu && !(seg && st.bonus != null)) b.disabled = false;
    }
    function fecha(res, tempos) {
      res.xlsm = T.xlsm() !== false; if (FICHA[k].some(function (f) { return f[0] === "rapido"; })) res.rapido = tempos.every(function (t) { return t < (k === 7 ? 3 : 2); });
      var J = monFicha(k, res), ds = J.filter(function (z) { return !z.crit; });
      x.ficha = J; x.des = [ds.filter(function (z) { return z.ok; }).length, ds.length];
      if (seg) st.bonus = Math.round(BONUS * (0.8 + 0.2 * x.des[0] / Math.max(1, x.des[1]))); else { x.venceu = true; if (resta() <= 0) x.meia = true; }
      salva(); var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); sino();
      fala("✨ A torre brilha! " + (seg ? "O feitiço que trabalha sozinho: +" + st.bonus + " pts." : "Fase " + k + " concluída: " + ptsF(k) + " pts.") + " Desejáveis: " + x.des[0] + "/" + x.des[1] + ".", "");
      setTimeout(function () { if (document.getElementById("bal")) mapa(); }, 3200);
    }
    function falhou(i, d, res) {
      if (!seg) x.falhas = (x.falhas || 0) + 1; st.agua = Math.min(10, (st.agua || 0) + 1);
      res.salas = false; x.ficha = monFicha(k, res); salva(); var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, x.ficha); agua(); nivel();
      fala("🌊 Sala " + (i + 1) + " alagou: " + (d.length ? d.join("; ") : "a vassoura não fez nada no tempo") + ". " + PISTAS[k].replace(/^[^:]+: /, "Pergunta: ") + (seg ? "" : " (−5% na fase)"), "mal");
    }
    // ---------------- fases 1 a 7: uma sala de cada vez, com o relógio
    async function salas() {
      var tent = x.tent || 0; x.tent = tent + 1; salva(); var res = {}, tempos = [];
      serie(nN, function (i) { porta(i, "", "🚪"); });
      for (var i = 0; i < nN; i++) {
        if (abortar || !document.getElementById("bal")) return;
        var s = sala(k, U, tent, i); porta(i, "vez", "🚪");
        conta("…", "abrindo a sala " + (i + 1)); await abre(k, s);
        for (var n = 3; n >= 1; n--) { conta(String(n), "prepare o atalho " + ATALHO[k]); tic(); await dorme(450); if (abortar) return; }
        conta("🧹 VASSOURA!", ATALHO[k] + " agora"); fala("🧹 Sala " + (i + 1) + "/" + nN + ": VASSOURA! (" + ATALHO[k] + ")", "");
        var t0 = Date.now(), lim = LIMITE[k] * 1000, r = null, q = null;
        while (true) {
          if (abortar || !document.getElementById("bal")) return;
          q = await leSala(k, s); r = julgaSala(s, q); var dt = Date.now() - t0;
          if (r.ok) { tempos.push(dt / 1000); break; }
          if (dt > lim) break;
          conta(((lim - dt) / 1000).toFixed(1) + " s", "a vassoura trabalha"); await dorme(150);
        }
        if (!r.ok) { porta(i, "mal", "🌊"); log("✗ sala " + (i + 1) + ": " + r.d.join("; ")); res[CRIT_DO[k]] = false; return falhou(i, r.d, res); }
        porta(i, "ok", "✨"); magia(); conta("✨ " + tempos[i].toFixed(1) + " s", "sala " + (i + 1) + " encantada"); log("✨ sala " + (i + 1) + " em " + tempos[i].toFixed(1) + " s");
        await dorme(900);
      }
      res.salas = true; res[CRIT_DO[k]] = true; fecha(res, tempos);
    }
    // ---------------- segredo: o PALCO solta gotas de ÁGUA e confere se viram SECO sozinhas
    async function gotas() {
      var tent = x.tent || 0; x.tent = tent + 1; salva(); var res = {}, tempos = [], modo = "palco";
      serie(nN, function (i) { porta(i, "", "💧"); });
      await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABAS[8]); ws.activate(); ws.getRange("A5:AB60").clear(); ws.getRange("A1").select(); await ctx.sync(); });
      for (var i = 0; i < nN; i++) {
        if (abortar || !document.getElementById("bal")) return;
        var s = sala(8, U, tent, i); porta(i, "vez", "💧");
        if (modo === "palco") {
          conta("💧", "a gota cai em " + s.anc);
          await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem(ABAS[8]).getRange(s.anc).values = [["ÁGUA"]]; await ctx.sync(); });
        } else {
          conta("✍️ " + s.anc, "digite ÁGUA na célula amarela");
          await Excel.run(async function (ctx) { var c0 = ctx.workbook.worksheets.getItem(ABAS[8]).getRange(s.anc); c0.format.fill.color = "#FFF2CC"; c0.select(); await ctx.sync(); });
          fala("✍️ Digite ÁGUA em " + s.anc + " e aperte Enter: o feitiço tem que transformar em SECO sozinho.", "pr");
        }
        var t0 = Date.now(), lim = (modo === "palco" ? LIMITE[8] : 30) * 1000, ok = false, v = null;
        while (Date.now() - t0 <= lim) {
          if (abortar || !document.getElementById("bal")) return;
          v = await Excel.run(async function (ctx) { var c0 = ctx.workbook.worksheets.getItem(ABAS[8]).getRange(s.anc); c0.load("values"); await ctx.sync(); return c0.values[0][0]; });
          if (igualTxt(v, "SECO")) { ok = true; break; }
          await dorme(150);
        }
        if (!ok && modo === "palco" && i === 0 && igualTxt(v, "ÁGUA")) {
          // o Excel deste computador pode não avisar o VBA quando quem escreve é o PALCO: a prova passa a ser você digitar
          modo = "voce"; fala("A gota do PALCO não acordou o feitiço. Em alguns Excel o evento só dispara quando uma PESSOA digita. Agora é você: digite ÁGUA na célula amarela.", "pr");
          await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem(ABAS[8]).getRange(s.anc).clear(); await ctx.sync(); }); i--; continue;
        }
        if (!ok) { porta(i, "mal", "🌊"); res.evento = false; return falhou(i, [igualTxt(v, "ÁGUA") ? "a ÁGUA em " + s.anc + " ficou lá: o Worksheet_Change não reagiu (está no código da ABA SALA 8? os eventos estão ligados?)" : "em " + s.anc + " ficou \"" + v + "\" e não SECO"], res); }
        tempos.push((Date.now() - t0) / 1000); porta(i, "ok", "✨"); magia(); conta("✨ SECO", "gota " + (i + 1)); await dorme(600);
      }
      res.salas = true; res.evento = true; fecha(res, tempos);
    }
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("O APRENDIZ <span>DE FEITICEIRO</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + p + "</b><small>PONTOS</small></div><div><b>" + m[1] + "</b><small>MEDALHA</small></div><div><b>" + venc + "/7</b><small>FASES</small></div></div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btM">◄ MAPA</button><button class="sec" id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa; document.getElementById("btV").onclick = PALCO.voltar;
    var ok2 = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "torre", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok2 ? "Gravado! " + m[1] + (st.bonus != null ? " · Segredo do feitiço sozinho aberto." : "") : "Guardado para enviar depois.";
  }
  mapa();
};
