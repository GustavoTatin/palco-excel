// PALCO EXCEL · Encontro 14 · Tabelas, nomes, validação e proteção (motor comum: motor.js)
// Etapas: Doca Relâmpago (aquecimento, uma rodada só) · A planilha que se defende (10 comandos) · Pista Ninja · Reflexão · Desafio O PORTO BLINDADO (e14_porto.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Tabela e nome valem para a pasta inteira: os nomes de cada etapa são diferentes (aquecimento, comandos, Pista e desafio não brigam entre si).
// Proteção da planilha: quem confere tira a proteção logo depois (o PALCO precisa escrever o próximo bloco). Por isso o aluno protege SEM senha.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; } // local: o motor só chega quando a etapa abre

// ======================================================================= LEITURA DE TABELAS, NOMES, VALIDAÇÃO E PROTEÇÃO (usada também pela Pista)
function semAba(a) { return String(a || "").split(",").map(function (x) { return x.replace(/^.*!/, "").replace(/\$/g, "").toUpperCase(); }).join(","); }
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
var TB = {
  semAba: semAba, sa: sa,
  // tabelas da aba cujas linhas cruzam o bloco (linhas 4..fim, já deslocadas): [{ t, nome, l1, l2, c1, c2, totais, estilo, primeira }]
  tabelas: async function (H, ctx, fim) {
    var ts = H.ws.tables; ts.load("items/name,items/showTotals,items/style,items/highlightFirstColumn,items/showHeaders"); await ctx.sync();
    var rs = ts.items.map(function (t) { var r = t.getRange(); r.load("rowIndex,rowCount,columnIndex,columnCount"); return r; }); await ctx.sync();
    var a = 4 + H.off, b = (fim || 40) + H.off;
    return ts.items.map(function (t, i) { var r = rs[i]; return { t: t, nome: t.name, l1: r.rowIndex + 1, l2: r.rowIndex + r.rowCount, c1: r.columnIndex, c2: r.columnIndex + r.columnCount - 1,
      totais: t.showTotals, estilo: t.style, primeira: t.highlightFirstColumn, cabs: t.showHeaders }; }).filter(function (x) { return x.l2 >= a && x.l1 <= b; });
  },
  apagaTabelas: async function (H, ctx, fim) {
    try { var ss = H.ws.slicers; ss.load("items/name"); await ctx.sync(); ss.items.forEach(function (s) { s.delete(); }); await ctx.sync(); } catch (e) {}
    var L = await TB.tabelas(H, ctx, fim); L.forEach(function (x) { x.t.delete(); }); await ctx.sync();
  },
  // a primeira tabela do bloco (a que o PALCO montou)
  tabela: async function (H, ctx, fim) { var L = await TB.tabelas(H, ctx, fim); return L[0] || null; },
  // nome da pasta (ou da aba): { formula, end: endereço sem aba e sem $ } ou null
  nome: async function (ctx, n, ws) {
    var x = ctx.workbook.names.getItemOrNullObject(n); x.load("name,formula"); await ctx.sync();
    if (x.isNullObject && ws) { x = ws.names.getItemOrNullObject(n); x.load("name,formula"); await ctx.sync(); }
    if (x.isNullObject) return null;
    var r = x.getRangeOrNullObject(); r.load("address"); var end = "";
    try { await ctx.sync(); end = r.isNullObject ? "" : semAba(r.address); } catch (e) {}
    return { formula: String(x.formula || ""), end: end };
  },
  apagaNome: async function (ctx, n) { var x = ctx.workbook.names.getItemOrNullObject(n); await ctx.sync(); if (!x.isNullObject) { x.delete(); await ctx.sync(); } },
  dv: async function (H, ctx, a) {
    var d = H.r(a).dataValidation; d.load("type,rule,errorAlert"); await ctx.sync();
    var r = d.rule || {}, fonte = "", form = "";
    try { fonte = String((r.list || {}).source || ""); } catch (e) {}
    try { form = String((r.custom || {}).formula || ""); } catch (e) {}
    return { tipo: String(d.type || "").toLowerCase(), fonte: fonte, formula: form, alerta: d.errorAlert || {} };
  },
  // escreve v em a e devolve o veredito da validação do Excel (true = valor aceito pela regra)
  aceita: async function (H, ctx, a, v) { var r = H.r(a); r.values = [[v]]; await ctx.sync(); var d = r.dataValidation; d.load("valid"); await ctx.sync(); return d.valid !== false; },
  travada: async function (H, ctx, a) { var p = H.r(a).format.protection; p.load("locked"); await ctx.sync(); return p.locked; },
  // planilha protegida? Se estiver, confere a proteção e DESPROTEGE (sem senha) para o PALCO seguir montando blocos
  protegida: async function (H, ctx) { var p = H.ws.protection; p.load("protected,options"); await ctx.sync(); return { sim: !!p.protected, op: p.options || {} }; },
  solta: async function (H, ctx) { try { H.ws.protection.unprotect(); await ctx.sync(); } catch (e) {} },
  // o almoxarifado do porto: [CÓDIGO, ITEM, CATEGORIA, QTD, PREÇO]
  itens: function (n, ini) {
    var IT = [["Parafuso sextavado", "FERRAGENS", 1.9], ["Lâmpada LED", "ELÉTRICA", 14.5], ["Tinta epóxi", "PINTURA", 89], ["Cabo flexível", "ELÉTRICA", 6.8], ["Corrente de aço", "FERRAGENS", 42],
      ["Rolo de lã", "PINTURA", 23.9], ["Detergente", "LIMPEZA", 7.5], ["Disjuntor", "ELÉTRICA", 31], ["Cadeado", "FERRAGENS", 38.4], ["Vassoura", "LIMPEZA", 19.9], ["Pincel", "PINTURA", 12.3], ["Luva nitrílica", "LIMPEZA", 4.2]], v = [];
    for (var i = 0; i < n; i++) { var m = IT[(i * 5 + (ini || 0)) % IT.length]; v.push(["AL" + (101 + (i * 7 + (ini || 0) * 3) % 89), m[0], m[1], 4 + (i * 11 + (ini || 0) * 5) % 37, m[2]]); }
    return v;
  }
};
PALCO.e14tab = TB;

// ======================================================================= AQUECIMENTO · DOCA RELÂMPAGO (os comandos NOVOS da E14, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista. A lista da doca fica em H4:K16; os parâmetros para os nomes em N4:O6.
// D5:E16 nascem desbloqueadas: o pedido 12 protege a planilha e o PALCO ainda precisa escrever os ✅ na coluna E.
function tabs(ctx, ws) { if (!ctx._palcoT14) { ctx._palcoT14 = ws.tables; ctx._palcoT14.load("items/name,items/showTotals,items/style,items/highlightFirstColumn"); } return ctx._palcoT14; }
function nomes(ctx) { if (!ctx._palcoN14) { ctx._palcoN14 = ctx.workbook.names; ctx._palcoN14.load("items/name,items/formula"); } return ctx._palcoN14; }
function TT(teste) { return { fora: "a tabela", prep: tabs, ok: function (x, q, h) { return h.items.some(teste); } }; }
function NN(teste) { return { fora: "Fórmulas › Nomes", prep: nomes, ok: function (x, q, h) { return teste(h.items); } }; }
function tem(L, n) { return L.some(function (x) { return sa(x.name) === sa(n); }); }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
var DOCA = [["MSCU1048372", "Atlântico Sul", "Café", 18.4], ["TGHU2290115", "Maré Alta", "Soja", 26.1], ["CBRU7731406", "Atlântico Sul", "Peças", 9.7], ["MSCU5502918", "Brisa Leste", "Algodão", 14.2],
  ["TGHU8812047", "Maré Alta", "Café", 21.5], ["CBRU3307751", "Brisa Leste", "Soja", 27.8], ["MSCU6620193", "Atlântico Sul", "Açúcar", 24.9], ["TGHU1175530", "Maré Alta", "Peças", 7.3],
  ["CBRU4458826", "Brisa Leste", "Café", 19.6], ["MSCU9083114", "Atlântico Sul", "Algodão", 12.8], ["TGHU3364402", "Maré Alta", "Açúcar", 25.4], ["CBRU2219967", "Brisa Leste", "Soja", 28.3]];
var AQ = {
  cod: 14, aba: "AQUECIMENTO E14", titulo: "DOCA <span>RELÂMPAGO</span>", ic: "⚓", t3: 300, t2: 480, linhas: 40,
  regra1: "Os comandos novos da aula, juntos com o professor: a lista da doca (H4:K16) vira uma tabela de verdade, ganha nomes, lista suspensa e, no fim, a planilha fica trancada.",
  dica: "Tabela: Ctrl+Alt+T e a guia Design da Tabela. Nomes: guia Fórmulas (Criar a partir da Seleção, Gerenciador de Nomes). Lista: Dados › Validação de Dados. Proteção: Revisão.",
  apoio: "Faça na ordem: o pedido 12 tranca a planilha.",
  monta: async function (ws, ctx) {
    var cab = ws.getRange("H4:K4");
    ws.getRange("H4:K16").values = [["CONTÊINER", "NAVIO", "CARGA", "PESO"]].concat(DOCA);
    cab.format.font.bold = true; ws.getRange("H:K").format.columnWidth = 92; ws.getRange("K5:K16").numberFormat = DOCA.map(function () { return ["0.0"]; });
    ws.getRange("H3").values = [["⚓ A DOCA DE HOJE (vira tabela no pedido 1)"]]; ws.getRange("H3").format.font.bold = true; ws.getRange("H3").format.font.color = "#A0442F";
    ws.getRange("N4:O6").values = [["PEDAGIO", 38.5], ["DIESEL", 6.2], ["DIARIA", 180]]; ws.getRange("N3").values = [["PARÂMETROS (viram nomes)"]]; ws.getRange("N3").format.font.bold = true;
    ws.getRange("N4:N6").format.font.bold = true; ws.getRange("N:O").format.columnWidth = 80;
    ws.getRange("H2").values = [["✍️ recado do turno (célula que fica liberada)"]]; ws.getRange("H2").format.font.italic = true; ws.getRange("H2").format.font.color = "#7F7F7F";
    ws.getRange("D5:E16").format.protection.locked = false;
    await ctx.sync();
  },
  pedidos: [[
    Q("Transforme a lista H4:K16 em TABELA (com cabeçalhos)", ["H4", "Ctrl+Alt+T", "OK"], TT(function () { return true; })),
    Q("Dê à tabela o nome Doca", ["Design da Tabela", "Nome da Tabela", "Doca"], TT(function (t) { return sa(t.name) === "doca"; })),
    Q("Troque o estilo da tabela (qualquer outro)", ["Design da Tabela", "Estilos de Tabela"], TT(function (t) { return t.style && t.style !== "TableStyleMedium2"; })),
    Q("Ligue a Linha de Totais", ["Ctrl+Shift+T"], TT(function (t) { return t.showTotals === true; })),
    Q("Coluna nova: em L4 escreva TAXA e em L5 =[@PESO]*2 (a coluna se preenche sozinha)", ["L4", "TAXA", "L5", "=[@PESO]*2", "Enter"],
      { a: "L5", ok: function (x, q) { return /\[@?PESO\]/i.test(x.f) && /\[@?PESO\]/i.test(q("L16").f); } }),
    Q("Segmentação de Dados pela coluna NAVIO", ["Inserir", "Segmentação de Dados", "NAVIO"],
      { fora: "a tabela", prep: function (ctx, ws) { var s = ws.slicers; s.load("items/caption,items/name"); return s; }, ok: function (x, q, h) { return h.items.some(function (s) { return /navio/i.test(s.caption + " " + s.name); }); } }),
    Q("Crie os nomes PEDAGIO, DIESEL e DIARIA a partir de N4:O6", ["N4:O6", "Ctrl+Shift+F3", "Coluna esquerda ☑"], NN(function (L) { return tem(L, "PEDAGIO") && tem(L, "DIESEL") && tem(L, "DIARIA"); })),
    Q("Na sua célula: =10*DIESEL (10 litros de diesel)", ["=10*DIESEL", "Enter"], { ok: function (x) { return /DIESEL/i.test(x.f) && Math.abs(x.v - 62) < 1e-6; } }),
    Q("Ctrl+F3 › Novo: o nome NAVIOS para a coluna NAVIO da tabela (=Doca[NAVIO])", ["Ctrl+F3", "Novo", "NAVIOS", "=Doca[NAVIO]"],
      NN(function (L) { return L.some(function (n) { return sa(n.name) === "navios" && /\[NAVIO\]/i.test(n.formula); }); })),
    Q("Na sua célula: lista suspensa com a fonte =NAVIOS", ["Dados", "Validação de Dados", "Lista", "=NAVIOS"],
      { prep: function (ctx, ws) { var d = ws.getRange("D14").dataValidation; d.load("type,rule"); return d; }, ok: function (x, q, d) { return /list/i.test(d.type) && /NAVIOS/i.test(U().fonteLista(d)); } }),
    Q("Desbloqueie a célula H2 do recado (Ctrl+1 › Proteção)", ["H2", "Ctrl+1", "Proteção", "Bloqueada ☐"],
      { fora: "H2", prep: function (ctx, ws) { var p = ws.getRange("H2").format.protection; p.load("locked"); return p; }, ok: function (x, q, p) { return p.locked === false; } }),
    Q("Proteja a planilha, sem senha", ["Revisão", "Proteger Planilha", "OK"],
      { fora: "Revisão", prep: function (ctx, ws) { var p = ws.protection; p.load("protected"); return p; }, ok: function (x, q, p) { return p.protected === true; } })]]
};

// ======================================================================= A PLANILHA QUE SE DEFENDE (10 comandos)
// cada bloco traz o almoxarifado do porto (10 itens) em B4:F14; tabelas, nomes e regras do bloco são desfeitos na volta da demo
var CAB = ["CÓDIGO", "ITEM", "CATEGORIA", "QTD", "PREÇO"];
function bloco(ini, extra) { // dados crus, sem o cabeçalho colorido do motor (a tabela pinta o próprio)
  return { vals: [["B4:F4", [CAB]], ["B5:F14", TB.itens(10, ini)]], nf: [["F5:F14", "\"R$\" #,##0.00"]], fim: 22, foco: "B4", cabPropria: true };
}
function C(o, ini) { return Object.assign(bloco(ini), o); }
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
function viraTabela(a, nome, comTotal) { return async function (H, ctx) { var t = H.ws.tables.add(H.r(a), true); if (nome) t.name = nome; if (comTotal) t.showTotals = true; await ctx.sync(); }; }
function calc(col, f) { return async function (H) { H.r(col).formulas = serie(10, function () { return [f]; }); }; }
var apaga = function (H, ctx) { return TB.apagaTabelas(H, ctx, 24); };
function num(x) { return typeof x === "number" ? x : NaN; }
function perto(a, b) { return Math.abs(num(a) - b) < 1e-6 * Math.max(1, Math.abs(b)); }

var MAGICAS = [
  C({ t: "CTRL+ALT+T E O NOME DA TABELA", keys: ["B4", "Ctrl+Alt+T", "Minha tabela tem cabeçalhos ☑", "Design da Tabela", "Nome da Tabela: Estoque"],
    passos: ["Clique numa célula da lista (B4) e aperte Ctrl+Alt+T. Confira o intervalo e deixe marcado Minha tabela tem cabeçalhos.",
      "A tabela ganha filtro, faixas e um NOME. Design da Tabela › Nome da Tabela: troque Tabela1 por Estoque (sem espaço) e Enter.",
      "Estilos de Tabela trocam as cores; Primeira Coluna e Linhas em Tiras ligam detalhes. Converter em Intervalo desfaz a tabela."],
    tarefa: "Transforme B4:F14 em tabela (com cabeçalhos) e dê a ela o nome Estoque.",
    demo: [passo(["B4", "Ctrl+Alt+T"], "Ctrl+Alt+T: a lista B4:F14 vira tabela, com filtro em cada cabeçalho e faixas.", viraTabela("B4:F14"), 2600),
      passo(["Design da Tabela", "Nome da Tabela", "Estoque"], "Nome da Tabela: Estoque. Agora as fórmulas chamam a tabela pelo nome, não pelo endereço.",
        async function (H, ctx) { var x = await TB.tabela(H, ctx, 24); if (x) x.t.name = "Estoque"; }, 3000)],
    desfaz: apaga,
    confere: async function (H, ctx) { return (await TB.tabelas(H, ctx, 24)).some(function (x) { return sa(x.nome) === "estoque" && x.l1 === 4 + H.off && x.l2 >= 14 + H.off && x.c1 === 1 && x.c2 >= 5; }); } }, 0),
  C({ t: "COLUNA CALCULADA", keys: ["G5", "=[@QTD]*[@PREÇO]", "Enter"], vals: [["B4:G4", [CAB.concat(["TOTAL"])]], ["B5:F14", TB.itens(10, 1)]], nf: [["F5:G14", "\"R$\" #,##0.00"]],
    monta: viraTabela("B4:G14"),
    passos: ["Numa tabela, clique em G5, digite = e clique na QTD da mesma linha: o Excel escreve [@QTD], a QTD DESTA linha.",
      "Complete =[@QTD]*[@PREÇO] e Enter: a fórmula desce sozinha até o fim. É a COLUNA CALCULADA: linha nova já nasce com ela.",
      "Apareceu o raio da AutoCorreção? Deixe como está: Desfazer Coluna Calculada quebra o automático."],
    tarefa: "Na coluna TOTAL (G5), escreva =[@QTD]*[@PREÇO] e aperte Enter: a coluna inteira se preenche.",
    demo: [passo(["G5"], "G5: a primeira célula da coluna TOTAL.", vai("G5"), 1600),
      passo(["=[@QTD]*[@PREÇO]", "Enter"], "=[@QTD]*[@PREÇO] e Enter: a tabela copia a fórmula para todas as linhas.", calc("G5:G14", "=[@QTD]*[@PREÇO]"), 3000)],
    desfaz: apaga,
    confere: async function (H, ctx) {
      var r = H.r("D5:G14"); r.load("values,formulas"); await ctx.sync();
      return r.values.every(function (l, i) { return /\[/.test(String(r.formulas[i][3])) && perto(l[3], l[1] * l[2]); }); // D=CATEGORIA, E=QTD, F=PREÇO, G=TOTAL
    } }, 1),
  C({ t: "LINHA DE TOTAIS", keys: ["Ctrl+Shift+T", "·", "QTD", "▼", "Soma"], vals: [["B4:G4", [CAB.concat(["TOTAL"])]], ["B5:F14", TB.itens(10, 2)]], nf: [["F5:G14", "\"R$\" #,##0.00"]],
    monta: async function (H, ctx) { await viraTabela("B4:G14")(H, ctx); await calc("G5:G14", "=[@QTD]*[@PREÇO]")(H, ctx); },
    passos: ["Clique dentro da tabela e aperte Ctrl+Shift+T (ou Design da Tabela › Linha de Totais): nasce uma linha no fim.",
      "Cada célula da Linha de Totais tem uma setinha: Soma, Média, Contagem, Máximo... Ela usa SUBTOTAL, que respeita o filtro.",
      "Total digitado embaixo da tabela fica para trás quando ela cresce. A Linha de Totais desce junto."],
    tarefa: "Ligue a Linha de Totais (Ctrl+Shift+T) e mostre também a SOMA da coluna QTD.",
    demo: [passo(["Ctrl+Shift+T"], "Ctrl+Shift+T: a Linha de Totais aparece com a soma do TOTAL.", async function (H, ctx) { var x = await TB.tabela(H, ctx, 24); if (x) x.t.showTotals = true; }, 2600),
      passo(["QTD", "▼", "Soma"], "Na Linha de Totais, a setinha da QTD › Soma: =SUBTOTAL(109;[QTD]).", async function (H) { H.r("E15").formulas = [["=SUBTOTAL(109,[QTD])"]]; }, 2800)],
    desfaz: apaga,
    confere: async function (H, ctx) {
      var x = await TB.tabela(H, ctx, 24); if (!x || !x.totais) return false;
      var tr = x.t.getTotalRowRange(), d = H.r("E5:G14"); tr.load("values,formulas"); d.load("values"); await ctx.sync();
      var f = tr.formulas[0], v = tr.values[0], sq = 0, st = 0; d.values.forEach(function (l) { sq += num(l[0]); st += num(l[2]); });
      return /SUBTOTAL/i.test(String(f[3])) && perto(v[3], sq) && /SUBTOTAL/i.test(String(f[5])) && perto(v[5], st);
    } }, 2),
  C({ t: "SEGMENTAÇÃO DE DADOS", keys: ["B4", "Inserir", "Segmentação de Dados", "CATEGORIA ☑", "FERRAGENS"], monta: viraTabela("B4:F14"),
    passos: ["Clique na tabela › Inserir › Segmentação de Dados › marque CATEGORIA › OK. Aparece um painel de botões.",
      "Clique num botão (FERRAGENS): a tabela mostra só aquelas linhas. Ctrl+clique escolhe mais de um; o funil com X limpa o filtro.",
      "É o mesmo filtro do cabeçalho, só que à vista e com um clique: ótimo para quem só consulta a planilha."],
    tarefa: "Insira uma Segmentação de Dados da CATEGORIA e clique em FERRAGENS.",
    demo: [passo(["Inserir", "Segmentação de Dados", "CATEGORIA"], "Segmentação de Dados da CATEGORIA: um botão para cada categoria.", async function (H, ctx) {
        var x = await TB.tabela(H, ctx, 24), c = H.r("H4"); c.load("top,left"); await ctx.sync(); var s = ctx.workbook.slicers.add(x.t, "CATEGORIA", H.ws); s.top = c.top; s.left = c.left + 8; }, 3000),
      passo(["FERRAGENS"], "Um clique em FERRAGENS: a tabela esconde o resto.", async function (H, ctx) { var ss = H.ws.slicers; ss.load("items/name"); await ctx.sync(); if (ss.items[0]) ss.items[0].selectItems(["FERRAGENS"]); }, 3000)],
    desfaz: apaga,
    confere: async function (H, ctx) { var ss = H.ws.slicers; ss.load("items/caption,items/name,items/isFilterCleared"); await ctx.sync(); return ss.items.some(function (s) { return /categ/i.test(s.caption + " " + s.name) && s.isFilterCleared === false; }); } }, 3),
  C({ t: "CRIAR NOMES DA SELEÇÃO", keys: ["B5:C7", "Ctrl+Shift+F3", "Coluna esquerda ☑", "OK"],
    vals: [["B4:C4", [["PARÂMETRO", "VALOR"]]], ["B5:C7", [["FRETE", 35], ["IMPOSTO", 0.12], ["MARGEM", 0.3]]], ["E4", [["Teste: =100*(1+IMPOSTO)+FRETE"]]]], nf: [["C5", "\"R$\" #,##0.00"], ["C6:C7", "0%"]], fim: 9, foco: "B5",
    passos: ["Selecione os rótulos E os valores (B5:C7). Fórmulas › Criar a partir da Seleção (Ctrl+Shift+F3) › Coluna esquerda › OK.",
      "Pronto: C5 se chama FRETE, C6 IMPOSTO, C7 MARGEM. A Caixa de Nome (à esquerda da barra de fórmulas) mostra o nome quando você clica.",
      "Na fórmula, o nome se lê: =100*(1+IMPOSTO)+FRETE. Rótulo com espaço vira sublinhado (VALOR_FRETE)."],
    tarefa: "Crie os nomes FRETE, IMPOSTO e MARGEM a partir de B5:C7 (Ctrl+Shift+F3).",
    demo: [passo(["B5:C7"], "Seleciona rótulos e valores juntos.", vai("B5:C7"), 1600),
      passo(["Ctrl+Shift+F3", "Coluna esquerda"], "Criar a partir da Seleção › Coluna esquerda: três nomes de uma vez.", async function (H, ctx) { ["FRETE", "IMPOSTO", "MARGEM"].forEach(function (n, i) { ctx.workbook.names.add(n, H.r("C" + (5 + i))); }); }, 2800),
      passo(["E5", "=100*(1+IMPOSTO)+FRETE"], "Agora a fórmula se lê: =100*(1+IMPOSTO)+FRETE.", async function (H) { H.r("E5").formulas = [["=100*(1+IMPOSTO)+FRETE"]]; H.r("E5").select(); }, 2800)],
    desfaz: async function (H, ctx) { for (var n of ["FRETE", "IMPOSTO", "MARGEM"]) await TB.apagaNome(ctx, n); },
    confere: async function (H, ctx) {
      var ok = true; for (var i = 0; i < 3; i++) { var x = await TB.nome(ctx, ["FRETE", "IMPOSTO", "MARGEM"][i], H.ws); ok = ok && !!x && x.end === U().desloca("C" + (5 + i), H.off); } return ok;
    } }, 4),
  C({ t: "GERENCIADOR DE NOMES", keys: ["Ctrl+F3", "DESCONTO_LOJA", "Refere-se a", "C5"],
    vals: [["B4:C4", [["PARÂMETRO", "VALOR"]]], ["B5:C6", [["DESCONTO", 0.1], ["taxa antiga (não usar)", 0.35]]], ["E4:G4", [["ITEM", "PREÇO", "COM DESCONTO"]]]],
    nf: [["C5:C6", "0%"], ["F5:G14", "\"R$\" #,##0.00"]], nomes: [["DESCONTO_LOJA", "C6"]], foco: "B5", fim: 15,
    monta: async function (H) { var v = TB.itens(10, 5); H.r("E5:F14").values = v.map(function (l) { return [l[1], l[4]]; }); H.r("G5:G14").formulas = serie(10, function (i) { return ["=F" + (5 + i + H.off) + "*(1-DESCONTO_LOJA)"]; }); },
    passos: ["O nome DESCONTO_LOJA aponta para a taxa antiga: o COM DESCONTO está errado. Ctrl+F3 abre o Gerenciador de Nomes.",
      "Escolha DESCONTO_LOJA › na caixa Refere-se a, clique em C5 (o DESCONTO de 10%) › ✔. Todas as fórmulas que usam o nome se corrigem juntas.",
      "No Gerenciador também se cria (Novo), apaga (Excluir) e filtra nomes com erro. Ctrl+F3 é o painel de controle dos nomes."],
    tarefa: "Pelo Gerenciador de Nomes (Ctrl+F3), faça DESCONTO_LOJA apontar para C5 (o desconto de 10%).",
    demo: [passo(["G5"], "G5 usa DESCONTO_LOJA e dá 35% de desconto: o nome aponta para a célula errada.", vai("G5"), 2400),
      passo(["Ctrl+F3", "Refere-se a", "C5"], "Ctrl+F3 › DESCONTO_LOJA › Refere-se a: C5. A coluna inteira se corrige.", async function (H, ctx) {
        var n = ctx.workbook.names.getItem("DESCONTO_LOJA"); n.formula = "='COMANDO E14'!" + U().desloca("$C$5", H.off); }, 3000)],
    confere: async function (H, ctx) { var x = await TB.nome(ctx, "DESCONTO_LOJA", H.ws); return !!x && x.end === U().desloca("C5", H.off); } }, 5),
  C({ t: "A LISTA QUE CRESCE", keys: ["Ctrl+F3", "Novo", "LISTA_CAT", "=Categorias[CATEGORIA]", "·", "C5:C14", "Validação de Dados", "Lista", "=LISTA_CAT"],
    vals: [["B4:D4", [["PEDIDO", "CATEGORIA", "QTD"]]], ["B5:B14", serie(10, function (i) { return ["P-" + (201 + i)]; })], ["I4:I8", [["CATEGORIA"], ["FERRAGENS"], ["ELÉTRICA"], ["PINTURA"], ["LIMPEZA"]]]],
    monta: viraTabela("I4:I8", "Categorias"), foco: "C5", fim: 16,
    passos: ["A validação não aceita =Categorias[CATEGORIA] direto. O truque é um NOME: Ctrl+F3 › Novo › LISTA_CAT › Refere-se a: =Categorias[CATEGORIA].",
      "Selecione C5:C14 › Dados › Validação de Dados › Permitir: Lista › Fonte: =LISTA_CAT. Na guia Alerta de Erro, estilo Parar com uma mensagem.",
      "Categoria nova digitada embaixo da tabela entra na tabela, e a lista cresce sozinha. Fonte fixa ($I$5:$I$8) não cresce."],
    tarefa: "Crie o nome LISTA_CAT (=Categorias[CATEGORIA]) e use =LISTA_CAT como fonte da lista suspensa em C5:C14.",
    demo: [passo(["Ctrl+F3", "Novo", "LISTA_CAT"], "Ctrl+F3 › Novo: LISTA_CAT = Categorias[CATEGORIA], a coluna da tabela.", async function (H, ctx) { ctx.workbook.names.add("LISTA_CAT", "=Categorias[CATEGORIA]"); }, 2800),
      passo(["C5:C14", "Lista", "=LISTA_CAT"], "C5:C14 › Validação › Lista › =LISTA_CAT: aparece a setinha.", async function (H) { var r = H.r("C5:C14"); r.dataValidation.clear(); r.dataValidation.rule = { list: { inCellDropDown: true, source: "=LISTA_CAT" } }; H.r("C5").select(); }, 2800),
      passo(["I9", "JARDIM"], "Categoria nova na tabela (JARDIM): a lista suspensa já oferece JARDIM.", async function (H, ctx) { var x = await TB.tabelas(H, ctx, 24); x = x.filter(function (y) { return sa(y.nome) === "categorias"; })[0]; if (x) x.t.rows.add(null, [["JARDIM"]]); }, 3000)],
    desfaz: async function (H, ctx) { await TB.apagaNome(ctx, "LISTA_CAT"); await apaga(H, ctx); },
    confere: async function (H, ctx) {
      var d = await TB.dv(H, ctx, "C5:C14"), n = await TB.nome(ctx, "LISTA_CAT", H.ws);
      return /list/.test(d.tipo) && /LISTA_CAT/i.test(d.fonte) && !!n && /\[CATEGORIA\]/i.test(n.formula);
    } }, 6),
  C({ t: "LISTA DEPENDENTE (INDIRETO)", keys: ["C5:C14", "Validação de Dados", "Lista", "=INDIRETO(B5)"],
    vals: [["B4:C4", [["TIPO", "ITEM"]]], ["H4:J8", [["FERRAGENS", "PINTURA", "LIMPEZA"], ["Parafuso", "Tinta", "Vassoura"], ["Cadeado", "Pincel", "Detergente"], ["Corrente", "Rolo", "Luva"], ["Dobradiça", "Lixa", "Balde"]]]],
    nomes: [["FERRAGENS", "H5:H8"], ["PINTURA", "I5:I8"], ["LIMPEZA", "J5:J8"]], foco: "C5", fim: 15,
    monta: async function (H) { var r = H.r("B5:B14"); r.dataValidation.clear(); r.dataValidation.rule = { list: { inCellDropDown: true, source: "=" + U().desloca("$H$4:$J$4", H.off) } }; H.r("H4:J4").format.font.bold = true; },
    passos: ["Cada coluna de H4:J8 já é um nome (FERRAGENS, PINTURA, LIMPEZA): é o Criar a partir da Seleção com Linha superior.",
      "Selecione C5:C14 › Validação › Lista › Fonte: =INDIRETO(B5). INDIRETO lê o TEXTO de B5 (PINTURA) e devolve o intervalo com esse nome.",
      "B5 sem $: cada linha olha o seu próprio TIPO. Com $B$5, a lista da linha 10 continuaria olhando a linha 5."],
    tarefa: "Em C5:C14, crie a lista de ITEM que depende do TIPO da mesma linha: Lista › Fonte: =INDIRETO(B5).",
    demo: [passo(["B5", "PINTURA"], "O TIPO da linha: PINTURA.", async function (H) { H.r("B5").values = [["PINTURA"]]; }, 1800),
      passo(["C5:C14", "Lista", "=INDIRETO(B5)"], "C5:C14 › Lista › =INDIRETO(B5): a setinha de C5 só mostra tintas, pincéis e rolos.", async function (H) { var r = H.r("C5:C14"); r.dataValidation.clear(); r.dataValidation.rule = { list: { inCellDropDown: true, source: "=INDIRECT(" + U().desloca("B5", H.off) + ")" } }; H.r("C5").select(); }, 3200)],
    confere: async function (H, ctx) {
      var d = await TB.dv(H, ctx, "C5:C14"); if (!/list/.test(d.tipo) || !/INDIRE/i.test(d.fonte)) return false;
      var g = H.r("B13:C14"); g.load("values"); await ctx.sync(); var antes = g.values, ok;
      try {
        H.r("B13:B14").values = [["LIMPEZA"], ["PINTURA"]]; await ctx.sync();
        ok = (await TB.aceita(H, ctx, "C13", "Balde")) && (await TB.aceita(H, ctx, "C14", "Rolo")) && !(await TB.aceita(H, ctx, "C14", "Cadeado"));
      } finally { g.values = antes; await ctx.sync(); }
      return ok;
    } }, 7),
  C({ t: "VALIDAÇÃO PERSONALIZADA", keys: ["B5:B16", "Validação de Dados", "Personalizado", "=CONT.SE($B$5:$B$16;B5)=1"], fim: 18, foco: "B5",
    vals: [["B4:D4", [["CÓDIGO", "ITEM", "QTD"]]], ["B5:D12", TB.itens(8, 8).map(function (l) { return [l[0], l[1], l[3]]; })]],
    monta: async function (H) { H.r("B13:B16").format.fill.color = "#FFF8E6"; H.r("E13").values = [["← linhas para códigos novos"]]; H.r("E13").format.font.color = "#B5651D"; },
    passos: ["Lista e número não bastam quando a regra é outra: Validação de Dados › Permitir: Personalizado. A fórmula tem que dar VERDADEIRO para aceitar.",
      "Sem código repetido em B5:B16: =CONT.SE($B$5:$B$16;B5)=1. O intervalo vai travado com $; B5 fica solto e anda linha a linha.",
      "Dados › Validação de Dados › Circular Dados Inválidos marca o que já estava errado ANTES da regra existir."],
    tarefa: "Proíba código repetido em B5:B16: Validação › Personalizado › =CONT.SE($B$5:$B$16;B5)=1 (alerta Parar).",
    demo: [passo(["B5:B16"], "Seleciona a coluna de códigos, com as linhas livres embaixo.", vai("B5:B16"), 1600),
      passo(["Personalizado", "=CONT.SE($B$5:$B$16;B5)=1"], "Personalizado: =CONT.SE($B$5:$B$16;B5)=1. Código que já existe passa a ser recusado.", async function (H) {
        var r = H.r("B5:B16"); r.dataValidation.clear(); r.dataValidation.rule = { custom: { formula: "=COUNTIF(" + U().desloca("$B$5:$B$16", H.off) + "," + U().desloca("B5", H.off) + ")=1" } };
        r.dataValidation.errorAlert = { showAlert: true, style: "Stop", title: "Código repetido", message: "Esse código já está no cadastro." }; }, 3200)],
    confere: async function (H, ctx) {
      var d = await TB.dv(H, ctx, "B5:B16"); if (!/custom/.test(d.tipo)) return false;
      var g = H.r("B5:B16"); g.load("values"); await ctx.sync(); var b16 = g.values[11][0], ok;
      try { ok = !(await TB.aceita(H, ctx, "B16", g.values[0][0])) && (await TB.aceita(H, ctx, "B16", "ZZ999")); }
      finally { H.r("B16").values = [[b16]]; await ctx.sync(); }
      return ok;
    } }, 8),
  C({ t: "PROTEGER A PLANILHA", keys: ["C5:D14", "Ctrl+1", "Proteção", "Bloqueada ☐", "·", "Revisão", "Proteger Planilha"], fim: 16, foco: "C5",
    vals: [["B4:E4", [["ITEM", "QTD", "PREÇO", "TOTAL"]]], ["B5:D14", TB.itens(10, 9).map(function (l) { return [l[1], l[3], l[4]]; })]], nf: [["D5:E14", "\"R$\" #,##0.00"]],
    monta: async function (H) { H.r("E5:E14").formulas = serie(10, function (i) { var l = 5 + i + H.off; return ["=C" + l + "*D" + l]; }); H.r("C5:D14").format.fill.color = "#FFF8E6"; },
    passos: ["Toda célula nasce BLOQUEADA, mas isso só vale com a planilha protegida. Primeiro libere o que pode ser digitado: C5:D14 › Ctrl+1 › Proteção › desmarque Bloqueada.",
      "Revisão › Proteger Planilha › OK (sem senha nesta aula). Agora QTD e PREÇO aceitam digitação; o TOTAL recusa.",
      "Revisão › Desproteger Planilha volta. Proteger Pasta de Trabalho tranca a ESTRUTURA (criar, apagar, renomear abas). O PALCO tira a proteção depois de conferir."],
    tarefa: "Libere só QTD e PREÇO (C5:D14 sem a opção Bloqueada) e proteja a planilha SEM senha.",
    demo: [passo(["C5:D14", "Ctrl+1", "Proteção", "Bloqueada ☐"], "C5:D14 › Ctrl+1 › Proteção › Bloqueada desmarcada: só a entrada fica livre.", async function (H) { H.r("C5:D14").format.protection.locked = false; H.r("C5:D14").select(); }, 3000),
      passo(["Revisão", "Proteger Planilha"], "Revisão › Proteger Planilha: tente apagar um TOTAL agora. O Excel recusa.", async function (H) { H.ws.protection.protect(); H.r("E5").select(); }, 3400),
      passo(["Revisão", "Desproteger Planilha"], "Revisão › Desproteger Planilha: a planilha volta ao normal (é a sua vez de fazer).", async function (H) { H.ws.protection.unprotect(); }, 2400)],
    desfaz: async function (H, ctx) { await TB.solta(H, ctx); },
    confere: async function (H, ctx) {
      var p = await TB.protegida(H, ctx); if (!p.sim) return false;
      var ok = (await TB.travada(H, ctx, "C5:D14")) === false && (await TB.travada(H, ctx, "E5:E14")) === true;
      await TB.solta(H, ctx); // destranca para o PALCO montar o resumo (por isso: sem senha)
      return ok;
    } }, 9)
];
var CMD = { cod: 14, aba: "COMANDO E14", titulo: "A PLANILHA QUE <span>SE DEFENDE</span>", resumo: "A PLANILHA QUE SE DEFENDE · seu resumo de tabelas, nomes, validação e proteção", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Qual a diferença entre uma lista formatada com bordas e uma TABELA de verdade (Ctrl+Alt+T)? O que a tabela faz sozinha quando ganha uma linha nova?",
  "Por que a lista suspensa que usa um NOME ligado à coluna da tabela cresce sozinha, e a que usa $I$5:$I$8 não?",
  "Na Pista Ninja, que defesa (lista, validação ou proteção) deu mais trabalho? Como você conferiu que ela barrava o dado errado e deixava passar o certo?",
  "Onde, no seu trabalho ou estágio, uma planilha deveria se defender de quem digita errado? Que regra você colocaria primeiro?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E13)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>14</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e14 = { CMD: CMD, TB: TB, AQ: AQ };

PALCO.modulos[14] = {
  etapas: [
    { id: "aquec1", ic: "⚓", t: "Aquecimento · Doca Relâmpago", d: "12 pedidos com os comandos novos da aula (tabela, nomes, lista e proteção), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🛡️", t: "A planilha que se defende", d: "10 comandos: Ctrl+Alt+T e nome da tabela, coluna calculada, linha de totais, segmentação, criar nomes, Gerenciador de Nomes, lista que cresce, lista dependente, validação personalizada e proteção", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Tabelas e defesas", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e14_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "⚓", t: "Desafio: O PORTO BLINDADO", d: "7 marés · você blinda a alfândega do Porto de Santa Brisa com tabelas, nomes, listas, regras e proteção. A cada maré o PALCO manda navios de verdade e contrabandistas: quem é legítimo atraca, quem é contrabando tem que ser barrado", min: 70, abrir: extra("e14_porto.js", "O PORTO <span>BLINDADO</span>") }]
};
