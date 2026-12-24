// PALCO EXCEL · Encontro 23 · Tabelas e gráficos dinâmicos (motor comum: motor.js)
// Etapas: Montar arrastando · Escolher a conta e usar · Pista Ninja · Desafio · Reflexão
// Como o PALCO confere: ele acha as tabelas dinâmicas da pasta pela ORIGEM (a Tabela do bloco), lê o que está na tela (rótulos de linha e de coluna,
// e os valores) e compara com a conta certa. Não importa onde a dinâmica foi posta (planilha nova ou existente).
// A física da aula: a tabela dinâmica não é uma fórmula, é uma VISTA dos dados. Você arrasta campos e ela se redobra; quando os dados mudam, Atualizar.
var R = PALCO.R, esc = PALCO.esc;

// ---------------------------------------------------------------- leitura das tabelas dinâmicas (usada também pela Pista e pelo desafio: PALCO.pivo23)
var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"], MESEN = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function mesDe(s) {
  var m = /^([a-z]{3})[a-z]*\.?$/.exec(s); if (!m) return null;
  var i = MESES.indexOf(m[1]); if (i < 0) i = MESEN.indexOf(m[1]); if (i < 0) return null;
  var cheio = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro", "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  return s.length <= 4 || cheio.indexOf(s.replace(".", "")) >= 0 ? "m" + String(i + 1).padStart(2, "0") : null;
}
function chave(x) { if (typeof x === "number") return String(Math.round(x * 1e6) / 1e6); var s = semAc(x); return mesDe(s) || s; }
function eTotal(s) { return /^(total geral|grand total|total)$/.test(semAc(s)); }
function vazioRot(s) { return /^\(?(vazio|blank|em branco)\)?$/.test(semAc(s)) || semAc(s) === ""; }
// lê UMA tabela dinâmica: rótulos, campos e o mapa rótulo-da-linha → rótulo-da-coluna → valor
async function lePivo(ctx, pt) {
  var o = { pt: pt, nome: pt.name, M: {}, linhas: [], colunas: [], dados: [], filtros: [], fonte: null, aba: "" };
  pt.load("name"); pt.worksheet.load("name");
  pt.rowHierarchies.load("items/name"); pt.columnHierarchies.load("items/name"); pt.dataHierarchies.load("items/name,summarizeBy"); pt.filterHierarchies.load("items/name");
  await ctx.sync();
  o.nome = pt.name; o.aba = pt.worksheet.name;
  o.linhas = pt.rowHierarchies.items.map(function (h) { return h.name; }); o.colunas = pt.columnHierarchies.items.map(function (h) { return h.name; });
  o.dados = pt.dataHierarchies.items.map(function (h) { return { nome: h.name, por: String(h.summarizeBy || "") }; }); o.filtros = pt.filterHierarchies.items.map(function (h) { return h.name; });
  try {
    var full = pt.layout.getRange(), body = pt.layout.getDataBodyRange();
    full.load("values,rowIndex,columnIndex,address"); body.load("values,rowIndex,columnIndex,rowCount,columnCount"); await ctx.sync();
    var F = full.values, r0 = body.rowIndex - full.rowIndex, c0 = body.columnIndex - full.columnIndex;
    o.end = full.address;
    for (var i = 0; i < body.rowCount; i++) {
      var lab = F[r0 + i] ? F[r0 + i][0] : ""; if (eTotal(lab) || vazioRot(lab) && body.values[i].every(function (x) { return x === "" || x == null; })) continue;
      for (var j = 0; j < body.columnCount; j++) {
        var cl = o.colunas.length ? (F[r0 - 1] ? F[r0 - 1][c0 + j] : "") : o.dados.length > 1 ? o.dados[j] && o.dados[j].nome : "_";
        if (o.colunas.length && (eTotal(cl) || vazioRot(cl))) continue;
        var v = body.values[i][j]; if (v === "" || v == null) continue;
        var kl = chave(lab), kc = o.colunas.length ? chave(cl) : o.dados.length > 1 ? semAc(cl) : "_";
        (o.M[kl] = o.M[kl] || {})[kc] = v;
      }
    }
  } catch (e) { o.erro = String(e.message || e); }
  return o;
}
// as dinâmicas da pasta (de uma origem, se pedir): primeiro as origens de todas, depois lê só as que servem, cada uma num lote próprio
function daFonte(fonte, f) { return f == null || new RegExp("(^|[^A-Za-z0-9_])" + fonte + "($|[^A-Za-z0-9_])", "i").test(f); }
async function lePivos(fonte) {
  var L = [];
  await Excel.run(async function (ctx) {
    var PT = ctx.workbook.pivotTables; PT.load("items/name"); await ctx.sync();
    var fs = PT.items.map(function (pt) { try { return pt.getDataSourceString(); } catch (e) { return null; } });
    try { await ctx.sync(); } catch (e) { fs = fs.map(function () { return null; }); }
    for (var i = 0; i < PT.items.length; i++) {
      var f = fs[i] ? String(fs[i].value || "") : null;
      if (fonte && !daFonte(fonte, f)) continue;
      try { var o = await lePivo(ctx, PT.items[i]); o.fonte = f; L.push(o); } catch (e) {}
    }
  });
  return L;
}
async function atualiza(fonte) {
  await Excel.run(async function (ctx) {
    var PT = ctx.workbook.pivotTables; PT.load("items/name"); await ctx.sync();
    var fs = PT.items.map(function (pt) { try { return pt.getDataSourceString(); } catch (e) { return null; } });
    try { await ctx.sync(); } catch (e) { fs = fs.map(function () { return null; }); }
    PT.items.forEach(function (pt, i) { var f = fs[i] ? String(fs[i].value || "") : null; if (!fonte || daFonte(fonte, f)) pt.refresh(); });
    await ctx.sync();
  });
}
// compara o que a dinâmica mostra (M) com a conta certa (E): os mesmos rótulos e os mesmos valores
function bateMapa(M, E, tol) {
  tol = tol == null ? 0.005 : tol;
  // relatório por mês: os dias abertos embaixo de cada mês (e o ano por cima) não contam, só as linhas dos meses
  var kE = Object.keys(E);
  if (kE.length && kE.every(function (x) { return /^m\d\d$/.test(x); }) && Object.keys(M).some(function (x) { return /^m\d\d$/.test(x); })) {
    var M2 = {}; Object.keys(M).forEach(function (x) { if (/^m\d\d$/.test(x)) M2[x] = M[x]; }); M = M2;
  }
  var a = Object.keys(M).sort(), b = Object.keys(E).sort();
  if (a.length !== b.length || a.some(function (x, i) { return x !== b[i]; })) return false;
  return b.every(function (l) { var cE = E[l], cM = M[l] || {};
    return Object.keys(cE).every(function (c) { return typeof cM[c] === "number" && Math.abs(cM[c] - cE[c]) <= tol; }) &&
      Object.keys(cM).every(function (c) { return c in cE || !cM[c]; }); });
}
// a conta certa: agrupa as linhas por uma coluna (e outra nas colunas) e resume
function agrega(rows, jl, jc, fv, como, filtro) {
  var G = {};
  rows.forEach(function (r) { if (filtro && !filtro(r)) return; var l = chave(typeof jl === "function" ? jl(r) : r[jl]), c = jc == null ? "_" : chave(r[jc]); ((G[l] = G[l] || {})[c] = G[l][c] || []).push(r); });
  var E = {}, tot = 0;
  Object.keys(G).forEach(function (l) { Object.keys(G[l]).forEach(function (c) { var L = G[l][c], v = como === "conta" ? L.length : como === "media" ? L.reduce(function (s, r) { return s + fv(r); }, 0) / L.length : como === "max" ? Math.max.apply(null, L.map(fv)) : como === "razao" ? fv(L) : L.reduce(function (s, r) { return s + fv(r); }, 0); (E[l] = E[l] || {})[c] = v; tot += v; }); });
  if (como === "pct") Object.keys(E).forEach(function (l) { Object.keys(E[l]).forEach(function (c) { E[l][c] = E[l][c] / tot; }); });
  return E;
}
function mesSerial(d) { return new Date(Date.UTC(1899, 11, 30) + d * 86400000).getUTCMonth(); }
var PIVO = { daFonte: daFonte, lePivos: lePivos, lePivo: lePivo, atualiza: atualiza, bateMapa: bateMapa, agrega: agrega, chave: chave, mesSerial: mesSerial, semAc: semAc };
PALCO.pivo23 = PIVO;

var PERG = ["Qual a diferença entre resumir os dados com SOMASE e com uma tabela dinâmica? Quando você usaria cada um?",
  "Por que a dinâmica deve nascer de uma TABELA (e não de um intervalo como H4:O20)? O que acontece quando chega uma venda nova?",
  "Na Pista Ninja, que giro da tabela foi mais difícil: filtro, % do total, agrupar datas ou campo calculado? O que você fez?",
  "Que relatório do seu trabalho (ou de um trabalho que você imagina) viraria uma tabela dinâmica com segmentação e gráfico?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>23</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e23.json
var TREINO = {
  aquec1: { cod: 23, etapa: "aquec1", roteiro: "e23.json", blocos: ["montar"], titulo: "MONTAR <span>ARRASTANDO</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 23, etapa: "comando", roteiro: "e23.json", blocos: ["resumir", "usar"], titulo: "ESCOLHER A CONTA <span>E USAR</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>23</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[23] = {
  etapas: [
    { id: "aquec1", ic: "🎡", t: "Aquecimento · Montar arrastando", d: "4 comandos novos, junto com o professor: o total de cada um, atualizar, cruzar e filtrar. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "🎪", t: "Comandos · Escolher a conta e usar", d: "7 comandos novos: média, parte do todo, dias em meses, campo calculado, segmentação, gráfico dinâmico e buscar um número. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Tabelas dinâmicas", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e23_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚚", t: "Desafio: A ROTA DOS FOOD TRUCKS", d: "7 fases + segredo · você monta UMA tabela dinâmica por relatório da Rota dos Food Trucks, e o PALCO despeja as vendas de cada noite na Tabela e atualiza: barracas, cidades, formas de pagamento e meses novos aparecem. Dinâmica presa a um intervalo, resumo errado ou filtro que deixa entrar o pagamento novo fazem o relatório mentir", min: 70, abrir: extra("e23_rota.js", "A ROTA <span>DOS FOOD TRUCKS</span>") }]
};
