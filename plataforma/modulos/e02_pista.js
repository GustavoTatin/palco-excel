// PALCO EXCEL · Encontro 02 · PISTA NINJA DE ESTRUTURA E EDIÇÃO (motor comum: motor.js; utilidades em e02.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. As ordens de serviço da ferramentaria (Reforço) e a Pista de Atalhos 2.
// Tabelas de colunas ficam à direita (a partir da coluna M): excluir/inserir/ocultar coluna não estraga os blocos de cima.
var N = PALCO.e02, u = PALCO.motor.u, ABA = "PISTA NINJA E02";
var r = N.rng(N.semente(PALCO.S.usuario + "|pista2"));
function nr(a, b) { return N.nr(r, a, b); }

var NOMES = ["Torquímetro 40-200 Nm", "Trena 5 m", "Multímetro digital", "Relógio comparador", "Micrômetro 0-25 mm", "Lima chata 10\"", "Serra manual", "Chave de boca 13 mm",
  "Chave de boca 10 mm", "Paquímetro digital 150 mm", "Alicate universal", "Martelo de borracha", "Esquadro 30 cm", "Broca HSS 8 mm"];
var CATS = ["APERTO", "MEDIÇÃO", "ELÉTRICA", "CORTE"], LOCAIS = ["Bancada A", "Bancada B", "Armário 1", "Armário 2", "Painel"], FORN = ["Industrial Beta", "Casa do Torno", "Ferramentas Alfa"];
// tabela da ferramentaria: CÓDIGO, FERRAMENTA, CATEGORIA, QTD, ANO, SITUAÇÃO, OBS (colunas B a H)
function ferr(n, marca) {
  return N.trecho(n, function (i) { return [3001 + i, NOMES[nr(0, NOMES.length - 1)], CATS[nr(0, 3)], nr(2, 40), nr(2019, 2026), marca && marca(i) || "EM USO", ""]; });
}
var CAB = ["CÓDIGO", "FERRAMENTA", "CATEGORIA", "QTD", "ANO", "SITUAÇÃO", "OBS"];
function tab(v, extra) { return Object.assign({ cab: ["B4:H4", CAB], vals: [["B5:H" + (4 + v.length), v]], grade: "B5:H" + (4 + v.length), foco: "B5" }, extra); }
function regs(v) { return N.registros(v); }
function ordem(v) { return regs(v).map(function (x) { return x.l[0]; }); }
function contiguo(v) { return regs(v).every(function (x, i) { return x.i === i; }); }
function igualA(v, T, cods) { var m = {}; regs(v).forEach(function (x) { m[x.l[0]] = x.l; }); return cods.every(function (k) { var t = T[k - 3001]; return m[k] && m[k][1] === t[1] && m[k][3] === t[3]; }); }
function cods(T, f) { return T.filter(f || function () { return true; }).map(function (x) { return x[0]; }); }
async function sel(H, ctx, alvos) { var s = await N.selecoes(ctx); if (s.aba !== ABA) return false; var q = [].concat(alvos).map(function (a) { return u.desloca(a, H.off); }); return s.areas.length === q.length && q.every(function (a) { return s.areas.indexOf(a) >= 0; }); }
// linhas: confere ordem dos códigos, linhas vazias permitidas onde se pede (gap)
async function le(H, ctx, a) { return (await N.bloco(H, ctx, a)).v; }

var T1 = ferr(12), T2 = ferr(12), T3 = ferr(12, function (i) { return [2, 6, 9].indexOf(i) >= 0 ? "DESCARTADO" : ""; }), T4 = ferr(12), T5 = ferr(14, function (i) { return [3, 7, 8, 12].indexOf(i) >= 0 ? "TESTE" : ""; });
var T6 = ferr(12), T7 = ferr(12), T8 = ferr(12), T9 = ferr(12), T10 = ferr(12), T11 = ferr(12);
T4.forEach(function (x, i) { x[6] = i % 3 === 0 ? "ver" : ""; });
T11.forEach(function (x, i) { if (i === 1 || i === 6 || i === 10) x[4] = 2019; else if (x[4] === 2019) x[4] = 2020; });
function colunas(cabs, linhas, extra) { // tabela à direita, a partir de M4
  var fim = 12 + cabs.length, c2 = N.letra(12 + cabs.length);
  return Object.assign({ fim: 4 + linhas.length, vals: [["M4:" + c2 + "4", [cabs]], ["M5:" + c2 + (4 + linhas.length), linhas]], foco: "M4",
    monta: async function (H) { H.ws.getRange("M:Z").columnHidden = false; var c = H.r("M4:" + c2 + "4"); c.format.fill.color = "#4F6228"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; if (extra && extra.mt) await extra.mt(H); } }, extra);
}
var CC = ["CÓDIGO", "FERRAMENTA", "APAGAR", "QUANTIDADE", "LOCAL", "APAGAR ", "FORNECEDOR"];
function linhasC(n) { return N.trecho(n, function (i) { return [3001 + i, NOMES[nr(0, NOMES.length - 1)], "", nr(2, 40), LOCAIS[nr(0, 4)], "", FORN[nr(0, 2)]]; }); }
var C1 = linhasC(10), C2 = linhasC(10).map(function (l) { return [l[0], l[1], l[3], l[4], l[6]]; }), C3 = linhasC(10).map(function (l) { return [l[0], l[1], l[3], l[4], l[6]]; });
async function cabsDir(H, ctx) { var v = await le(H, ctx, "M4:Z14"); return { h: v[0].map(N.txt), v: v }; }
var ERR = [["Planilla", "Planilha"], ["Fórmla", "Fórmula"], ["Celula", "Célula"], ["Atalo", "Atalho"], ["Exel", "Excel"]];
var PREF = N.trecho(30, function (i) { return "XQ-" + (300 + i * 7); });

var OBST = [
  // 1 · SELEÇÃO
  tab(T1, { e: 0, fim: 16, t: "Do D5, selecione a CATEGORIA inteira, de D5 até o último dado, com Ctrl+Shift+↓.", keys: ["Ctrl", "Shift", "↓"], foco: "D5",
    confere: async function (H, ctx) { return sel(H, ctx, "D5:D16"); } }),
  tab(T2, { e: 0, fim: 16, t: "Selecione a LINHA INTEIRA da ferramenta pintada de amarelo.", keys: ["Shift", "Barra de espaços"], foco: "B5",
    monta: async function (H) { H.r("B11:H11").format.fill.color = "#FFE14D"; }, confere: async function (H, ctx) { return sel(H, ctx, "11:11"); } }),
  tab(T1, { e: 0, fim: 16, t: "Selecione a COLUNA INTEIRA da QTD.", keys: ["?"], foco: "E5",
    confere: async function (H, ctx) { var s = await N.selecoes(ctx); return s.aba === ABA && s.areas.length === 1 && s.areas[0] === "E:E"; } }),
  // 2 · DESCONTÍNUA E ATÉ O FIM
  tab(T2, { e: 1, fim: 16, t: "Selecione juntos os NOMES das 3 primeiras (C5:C7) e das 3 últimas ferramentas (C14:C16).", keys: ["selecionar", "Ctrl", "+ selecionar"], foco: "C5",
    confere: async function (H, ctx) { return sel(H, ctx, ["C5:C7", "C14:C16"]); } }),
  tab(T1, { e: 1, fim: 16, t: "Agora três pedaços juntos, pelo teclado: QTD de 3001 a 3003, de 3007 a 3008 e de 3011 a 3012 (Shift + tecla F8 liga o modo Adicionar).", keys: ["Shift", "F8", "Shift", "↓"], foco: "E5",
    confere: async function (H, ctx) { return sel(H, ctx, ["E5:E7", "E11:E12", "E15:E16"]); } }),
  tab(T2, { e: 1, fim: 16, t: "Do D7, selecione até a última célula usada desta aba de uma vez.", keys: ["Ctrl", "Shift", "End"], foco: "D7",
    confere: async function (H, ctx) { var s = await N.selecoes(ctx); if (s.aba !== ABA || s.areas.length !== 1) return false;
      var l = H.ws.getUsedRange(false).getLastCell(); l.load("address"); await ctx.sync(); return s.areas[0] === u.desloca("D7", H.off) + ":" + N.sep(l.address).end; } }),
  // 3 · APAGAR x EXCLUIR LINHAS
  tab(T3, { e: 2, fim: 18, t: "Exclua as linhas inteiras das 3 ferramentas DESCARTADO.", keys: ["Shift", "Barra de espaços", "Ctrl", "-"],
    monta: async function (H) { [7, 11, 14].forEach(function (l) { H.r("B" + l + ":H" + l).format.fill.color = "#FFC7CE"; }); },
    confere: async function (H, ctx) { var v = await le(H, ctx, "B5:H20"), k = cods(T3, function (x) { return x[5] !== "DESCARTADO"; }); return ordem(v).join() === k.join() && contiguo(v) && igualA(v, T3, k); } }),
  tab(T4, { e: 2, fim: 18, t: "APAGUE só o conteúdo das anotações da coluna OBS. As linhas ficam todas no lugar.", keys: ["selecionar", "Delete"], foco: "H5",
    confere: async function (H, ctx) { var v = await le(H, ctx, "B5:H18"); return ordem(v).join() === cods(T4).join() && contiguo(v) && regs(v).every(function (x) { return x.l[6] === ""; }) && igualA(v, T4, cods(T4)); } }),
  tab(T5, { e: 2, fim: 20, t: "Exclua as 4 linhas de TESTE (de baixo para cima, assim os números das de cima não mudam).", keys: ["?"],
    confere: async function (H, ctx) { var v = await le(H, ctx, "B5:H20"), k = cods(T5, function (x) { return x[5] !== "TESTE"; }); return ordem(v).join() === k.join() && contiguo(v) && igualA(v, T5, k); } }),
  // 4 · INSERIR LINHAS
  tab(T6, { e: 3, fim: 18, t: "Insira uma linha vazia acima da ferramenta 3005.", keys: ["Shift", "Barra de espaços", "Ctrl", "Shift", "+"],
    confere: async function (H, ctx) { var v = await le(H, ctx, "B5:H19"), g = regs(v); return ordem(v).join() === cods(T6).join() && g[4].i === 5 && g[3].i === 3 && g[11].i === 12 && igualA(v, T6, cods(T6)); } }),
  tab(T7, { e: 3, fim: 20, t: "Insira 3 linhas vazias de uma vez acima da ferramenta 3009 (selecione 3 linhas inteiras e insira).", keys: ["Shift", "Barra", "Shift", "↓↓", "Ctrl", "Shift", "+"],
    confere: async function (H, ctx) { var v = await le(H, ctx, "B5:H22"), g = regs(v); return ordem(v).join() === cods(T7).join() && g[8].i === 11 && g[7].i === 7 && g[11].i === 14 && igualA(v, T7, cods(T7)); } }),
  tab(T8, { e: 3, fim: 18, t: "Entre a 3010 e a 3011, insira uma linha e cadastre: 3021 · Alicate universal · APERTO · 9 · 2026 · EM USO.", keys: ["?"],
    confere: async function (H, ctx) { var v = await le(H, ctx, "B5:H19"), o = ordem(v), i = o.indexOf(3021), m = regs(v)[i];
      return i === 10 && o[9] === 3010 && o[11] === 3011 && contiguo(v) && m && N.igualT(m.l[1], "Alicate universal") && m.l[3] === 9 && igualA(v, T8, cods(T8)); } }),
  // 5 · COLUNAS (tabela à direita)
  colunas(CC, C1, { e: 4, t: "Na tabela da direita (Ctrl+→ até ela), exclua as 2 colunas APAGAR. As outras não podem sair do lugar umas das outras.", keys: ["Ctrl", "Barra de espaços", "Ctrl", "-"],
    confere: async function (H, ctx) { var x = await cabsDir(H, ctx), h = x.h, q = h.indexOf("QUANTIDADE");
      return h.slice(0, 5).join() === "CÓDIGO,FERRAMENTA,QUANTIDADE,LOCAL,FORNECEDOR" && x.v[1][q] === C1[0][3] && x.v[10][4] === C1[9][6]; } }),
  colunas(["CÓDIGO", "FERRAMENTA", "QUANTIDADE", "LOCAL", "FORNECEDOR"], C2, { e: 4, t: "Insira uma coluna antes de QUANTIDADE com o título MÍNIMO.", keys: ["Ctrl", "Barra de espaços", "Ctrl", "Shift", "+"],
    confere: async function (H, ctx) { var x = await cabsDir(H, ctx), h = x.h, m = h.findIndex(function (t) { return N.igualT(t, "MÍNIMO"); }), q = h.indexOf("QUANTIDADE"); return m >= 0 && q === m + 1 && x.v[1][q] === C2[0][2] && h.indexOf("FORNECEDOR") === 5; } }),
  colunas(["CÓDIGO", "FERRAMENTA", "QUANTIDADE", "LOCAL", "FORNECEDOR"], C3, { e: 4, t: "Oculte a coluna FORNECEDOR e reexiba a coluna LOCAL, que está oculta.", keys: ["?"],
    mt: async function (H) { H.ws.getRange("P:P").columnHidden = true; },
    confere: async function (H, ctx) { var x = await cabsDir(H, ctx), h = x.h, l = h.indexOf("LOCAL"), f = h.indexOf("FORNECEDOR"); if (l < 0 || f < 0) return false;
      return !(await N.colOculta(H.ws, ctx, N.letra(13 + l))) && await N.colOculta(H.ws, ctx, N.letra(13 + f)); } }),
  // 6 · OCULTAR E REEXIBIR LINHAS
  tab(T9, { e: 5, fim: 16, t: "Oculte as 4 linhas amarelas.", keys: ["Shift", "Barra de espaços", "Ctrl", "9"],
    monta: async function (H) { [6, 9, 12, 15].forEach(function (l) { H.r("B" + l + ":H" + l).format.fill.color = "#FFE14D"; }); },
    confere: async function (H, ctx) { var b = await N.bloco(H, ctx, "B5:H16"), h = await N.ocultas(H.ws, ctx, b.l0, b.l0 + 11); return regs(b.v).length === 12 && h.every(function (x, i) { return x === ([1, 4, 7, 10].indexOf(i) >= 0); }); } }),
  tab(T10, { e: 5, fim: 16, t: "Há 3 linhas ocultas nesta tabela (repare no salto dos números). Reexiba todas.", keys: ["selecionar vizinhas", "botão direito", "Reexibir"],
    monta: async function (H) { [7, 8, 13].forEach(function (l) { H.r("B" + l).getEntireRow().rowHidden = true; }); },
    confere: async function (H, ctx) { var b = await N.bloco(H, ctx, "B5:H16"), h = await N.ocultas(H.ws, ctx, b.l0, b.l0 + 11); return regs(b.v).length === 12 && h.every(function (x) { return !x; }); } }),
  tab(T11, { e: 5, fim: 16, t: "Oculte as linhas das ferramentas do ANO 2019 (só elas).", keys: ["?"],
    confere: async function (H, ctx) { var b = await N.bloco(H, ctx, "B5:H16"), h = await N.ocultas(H.ws, ctx, b.l0, b.l0 + 11); return regs(b.v).length === 12 && regs(b.v).every(function (x) { return h[x.i] === (x.l[4] === 2019); }); } }),
  // 7 · EDITAR SEM REDIGITAR
  { e: 6, fim: 9, t: "As palavras de C5:C9 estão erradas. Corrija cada uma com F2 (sem apagar tudo). A coluna E mostra como deve ficar.", keys: ["F2", "setas", "Enter"], foco: "C5",
    vals: [["C4:E4", [["ERRADA", "", "CERTA"]]], ["C5:C9", ERR.map(function (x) { return [x[0]]; })], ["E5:E9", ERR.map(function (x) { return [x[1]]; })]], alvo: "C5:C9",
    conf: [{ a: "C5:C9", f: false, ok: function (x) { return x.values.every(function (l, i) { return N.txt(l[0]) === ERR[i][1]; }); } }] },
  { e: 6, fim: 6, t: "Em C5, escreva SENAI, quebre a linha dentro da célula e escreva SUZANO.", keys: ["SENAI", "Alt", "Enter", "SUZANO"], foco: "C5", alvo: "C5",
    conf: [{ a: "C5", f: false, ok: function (x) { return String(x.values[0][0]).replace(/\r/g, "").toUpperCase() === "SENAI\nSUZANO"; } }] },
  { e: 6, fim: 12, t: "Selecione o bloco amarelo C5:G12, digite 2026 e confirme para TODAS as células de uma vez.", keys: ["?"], foco: "C5", alvo: "C5:G12",
    conf: [{ a: "C5:G12", v: 2026, f: false }] },
  // 8 · SUBSTITUIR E ABAS
  { e: 7, fim: 10, t: "Todos os códigos começam com XQ, que deveria ser FR. Troque todos de uma vez (Localizar e Substituir).", keys: ["Ctrl", "U", "XQ", "Tab", "FR", "Substituir tudo"], foco: "B5",
    vals: [["B5:F10", N.trecho(6, function (i) { return PREF.slice(i * 5, i * 5 + 5); })]], monta: async function (H) { H.r("B5:F10").format.fill.color = "#EEF2E3"; },
    conf: [{ a: "B5:F10", f: false, v: function (i, j) { return PREF[i * 5 + j].replace("XQ", "FR"); } }] },
  { e: 7, fim: 6, t: "O almoxarife quer uma aba chamada INVENTÁRIO nesta pasta. Crie e volte para cá.", keys: ["Shift", "F11", "duplo clique na guia", "INVENTÁRIO", "Enter"],
    vals: [["B5", [["Crie a aba INVENTÁRIO e volte com Ctrl+Page Up/Down."]]]],
    monta: async function (H, ctx) { var a = await N.nomesAbas(ctx); a.forEach(function (n) { if (N.igualT(n, "INVENTÁRIO")) ctx.workbook.worksheets.getItem(n).delete(); }); await ctx.sync(); },
    confere: async function (H, ctx) { return (await N.nomesAbas(ctx)).some(function (n) { return N.igualT(n, "INVENTÁRIO"); }); } },
  { e: 7, fim: 6, t: "Uma aba RASCUNHO apareceu na pasta. Exclua essa aba (botão direito na guia > Excluir). Excluir aba não tem Ctrl+Z!", keys: ["?"],
    vals: [["B5", [["Exclua a aba RASCUNHO. Confira o nome antes de confirmar."]]]],
    monta: async function (H, ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("RASCUNHO"); await ctx.sync(); var w = v.isNullObject ? ctx.workbook.worksheets.add("RASCUNHO") : v; w.getRange("A1").values = [["Rascunho antigo - pode excluir esta aba."]]; H.ws.activate(); await ctx.sync(); },
    confere: async function (H, ctx) { return !(await N.nomesAbas(ctx)).some(function (n) { return n === "RASCUNHO"; }); } }
];
if (PALCO.teste) PALCO.teste.pista2 = { OBST: OBST };

return {
  cod: 2, obst: OBST,
  estacoes: ["SELEÇÃO", "DESCONTÍNUA E ATÉ O FIM", "APAGAR X EXCLUIR LINHAS", "INSERIR LINHAS", "COLUNAS", "OCULTAR E REEXIBIR", "EDITAR SEM REDIGITAR", "SUBSTITUIR E ABAS"],
  emo: ["🖍️", "🧩", "✂️", "➕", "🏛️", "🙈", "✏️", "🗂️"],
  regra: "O PALCO confere pelo CONTEÚDO: se você excluir, inserir ou mover, ele acha as ferramentas onde elas estiverem. Nenhuma pode sumir nem ficar desalinhada.",
  aviso: { ic: "🏃", t: "Desafio MARATONA DE MANIPULAÇÃO", d: "O RH da Suzano Peças tem 20 ordens de serviço para o cadastro de funcionários antes da auditoria. Tudo o que você treinou aqui, contra o relógio.",
    msg: "Próxima parada: a Maratona de Manipulação." }
};
