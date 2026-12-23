// PALCO EXCEL · Encontro 13 · Impressão e Estreia do Básico (motor comum: motor.js)
// Etapas: A folha · O que sai e como entregar · Pista Ninja · Desafio · Reflexão
// Configuração de página é da ABA inteira: cada comando confere só a sua propriedade, e a volta da demo desfaz só ela.
// PDF, CSV e Inspecionar Documento não têm API no Office.js: o comando 10 é confirmado pelo aluno (FIZ).
var R = PALCO.R, esc = PALCO.esc;
function S(a, m, d) { return PALCO.serial(a, m, d); }

// ======================================================================= LEITURA DA CONFIGURAÇÃO DE PÁGINA (usada também pela Pista)
function semAba(a) { return String(a || "").split(",").map(function (x) { return x.replace(/^.*!/, "").replace(/\$/g, "").toUpperCase(); }).join(","); }
var IMP = {
  semAba: semAba,
  pagina: async function (H, ctx) {
    var p = H.ws.pageLayout; p.load("orientation,leftMargin,rightMargin,topMargin,bottomMargin,centerHorizontally,centerVertically,zoom,printGridlines,printHeadings,blackAndWhite"); await ctx.sync();
    return { orient: String(p.orientation).toLowerCase(), esq: p.leftMargin, dir: p.rightMargin, cima: p.topMargin, baixo: p.bottomMargin, ch: p.centerHorizontally, cv: p.centerVertically, zoom: p.zoom || {},
      grade: !!p.printGridlines, titulos: !!p.printHeadings, pb: !!p.blackAndWhite };
  },
  area: async function (H, ctx) { var a = H.ws.pageLayout.getPrintAreaOrNullObject(); a.load("address"); await ctx.sync(); return a.isNullObject ? "" : semAba(a.address); },
  titLinhas: async function (H, ctx) { var r = H.ws.pageLayout.getPrintTitleRowsOrNullObject(); r.load("address"); await ctx.sync(); return r.isNullObject ? "" : semAba(r.address); },
  titColunas: async function (H, ctx) { var r = H.ws.pageLayout.getPrintTitleColumnsOrNullObject(); r.load("address"); await ctx.sync(); return r.isNullObject ? "" : semAba(r.address); },
  hf: async function (H, ctx) { var d = H.ws.pageLayout.headersFooters.defaultForAllPages; d.load("leftHeader,centerHeader,rightHeader,leftFooter,centerFooter,rightFooter"); await ctx.sync(); return d; },
  // quebra de página manual logo acima da célula a (endereço do bloco)
  quebra: async function (H, ctx, a) {
    var pb = H.ws.horizontalPageBreaks; pb.load("items"); var alvo = H.r(a); alvo.load("rowIndex"); await ctx.sync();
    var cs = pb.items.map(function (b) { var c = b.getCellAfterBreak(); c.load("rowIndex"); return c; }); await ctx.sync();
    return cs.some(function (c) { return c.rowIndex === alvo.rowIndex; });
  },
  // comentário (Ctrl+Alt+M) ou nota (Shift+F2) na célula; comentario e nota separam os dois
  anotada: async function (H, ctx, a) { return (await IMP.comentario(H, ctx, a)) || (await IMP.nota(H, ctx, a)); },
  comentario: async function (H, ctx, a) {
    var r = H.r(a); r.load("address"); await ctx.sync();
    try { var c = ctx.workbook.comments.getItemByCell(r.address); c.load("content"); await ctx.sync(); return !!c.content; } catch (e) { return false; }
  },
  nota: async function (H, ctx, a) {
    var r = H.r(a); r.load("address"); await ctx.sync();
    try {
      var ns = H.ws.notes; ns.load("items"); await ctx.sync();
      var ls = ns.items.map(function (n) { var l = n.getLocation(); l.load("address"); return l; }); await ctx.sync();
      var alvo = semAba(r.address); return ls.some(function (l) { return semAba(l.address) === alvo; });
    } catch (e) { return false; }
  },
  // destino do hiperlink da célula, sem a aba e sem $ ("" se não houver link para dentro da pasta)
  destino: async function (H, ctx, a) { var r = H.r(a); r.load("hyperlink"); await ctx.sync(); var h = r.hyperlink || {}; return h.documentReference ? semAba(String(h.documentReference).replace(/^#/, "").split(":")[0]) : ""; },
  apagaComentario: async function (H, ctx, a) {
    var r = H.r(a); r.load("address"); await ctx.sync();
    try { ctx.workbook.comments.getItemByCell(r.address).delete(); await ctx.sync(); } catch (e) {}
  },
  link: async function (H, ctx, a) { var r = H.r(a); r.load("hyperlink"); await ctx.sync(); var h = r.hyperlink; return !!(h && (h.documentReference || h.address)); },
  // a produção da Pedal Forte: n linhas de DATA, TURNO, MODELO, QTD, CUSTO UN., TOTAL
  producao: function (n, ini) {
    var MOD = [["Urbana Flex", 410], ["Speed Pro", 1630], ["Trilha X", 930], ["Kids Raio", 230], ["Cargo Max", 1050], ["Kids Flor", 215]], v = [];
    for (var i = 0; i < n; i++) { var m = MOD[(i * 5 + (ini || 0)) % MOD.length], q = 6 + (i * 7 + (ini || 0) * 3) % 19; v.push([S(2026, 12, 1) + Math.floor(i / 3), "ABC".charAt(i % 3), m[0], q, m[1], q * m[1]]); }
    return v;
  }
};
PALCO.e13imp = IMP;

var PERG = ["Antes de imprimir uma tabela larga e comprida, quais ajustes você faz e em que ordem? Por quê?",
  "Qual a diferença entre Congelar Painéis e Imprimir Títulos? E entre comentário e nota?",
  "Na Pista Ninja, que configuração de impressão deu mais trabalho, e como você conferiu que ela ficou certa antes de imprimir?",
  "Olhando o Básico inteiro (E01 a E13): qual comando mais mudou o seu jeito de trabalhar e onde você vai usar primeiro?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E12)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>13</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e13.json
var TREINO = {
  aquec1: { cod: 13, etapa: "aquec1", roteiro: "e13.json", blocos: ["folha"], titulo: "A <span>FOLHA</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 13, etapa: "comando", roteiro: "e13.json", blocos: ["sai", "entrega"], titulo: "O QUE SAI <span>E COMO ENTREGAR</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>13</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[13] = {
  etapas: [
    { id: "aquec1", ic: "🖨️", t: "Aquecimento · A folha", d: "3 comandos novos, junto com o professor: ver antes, deitar a folha, margens e todas as colunas em uma folha. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🖨️", t: "Comandos · O que sai e como entregar", d: "8 comandos novos: área de impressão, cabeçalho em todas as folhas, quebras, número da página, linhas e letras, recado, link e PDF. Ver, fazer junto, fazer sozinho e decidir", min: 30, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Impressão", d: "24 obstáculos em 8 estações de impressão, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e13_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje e o seu Básico inteiro", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚲", t: "Desafio ESTREIA: A FÁBRICA DE BICICLETAS", d: "7 dias de fábrica · monte do zero o controle de produção e vendas da Pedal Forte: cadastro formatado, custo com $, fechamento, sinal do pátio, SOMASE das lojas, balcão com PROCV e o relatório pronto para imprimir. Cada dia passa pelo Turno da Noite", min: 70, abrir: extra("e13_fabrica.js", "A FÁBRICA DE <span>BICICLETAS</span>") }]
};
