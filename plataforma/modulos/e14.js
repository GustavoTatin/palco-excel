// PALCO EXCEL · Encontro 14 · Tabelas, nomes, validação e proteção (motor comum: motor.js)
// Etapas: Tabela de verdade · Nomes e defesas · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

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

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e14.json
var TREINO = {
  aquec1: { cod: 14, etapa: "aquec1", roteiro: "e14.json", blocos: ["tabela"], titulo: "TABELA DE <span>VERDADE</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 14, etapa: "comando", roteiro: "e14.json", blocos: ["nomes", "defesa"], titulo: "NOMES E <span>DEFESAS</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>14</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[14] = {
  etapas: [
    { id: "aquec1", ic: "⚓", t: "Aquecimento · Tabela de verdade", d: "4 comandos novos, junto com o professor: criar a tabela, coluna calculada, linha de totais e segmentação. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "🛡️", t: "Comandos · Nomes e defesas", d: "7 comandos novos: criar e consertar nomes, lista que cresce, lista que depende de outra, regra própria, trancar células e abas. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Tabelas e defesas", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e14_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "⚓", t: "Desafio: O PORTO BLINDADO", d: "7 marés · você blinda a alfândega do Porto de Santa Brisa com tabelas, nomes, listas, regras e proteção. A cada maré o PALCO manda navios de verdade e contrabandistas: quem é legítimo atraca, quem é contrabando tem que ser barrado", min: 70, abrir: extra("e14_porto.js", "O PORTO <span>BLINDADO</span>") }]
};
