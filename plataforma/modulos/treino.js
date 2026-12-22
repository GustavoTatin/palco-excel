// PALCO EXCEL · TREINO DE COMANDOS (ver · fazer junto · fazer sozinho · decidir)
// Lê um roteiro (plataforma/roteiros/eNN.json, formato palco-roteiro/1) e conduz o aluno no Excel de verdade:
//   Ver      o aluno dá um palpite, e o PALCO faz o comando na planilha, um passo por toque (nunca por tempo)
//   Junto    o aluno faz; a ajuda some: tecla inteira, meia tecla, nenhuma
//   Sozinho  outra planilha, sem teclas; duas pistas, só se pedir
//   Decidir  no fim do bloco, uma situação: primeiro escolher o comando, depois executar
// O roteiro usa endereços fixos (B5, T315...), então cada exercício ganha abas próprias, refeitas do zero, com o nome do roteiro + " E01".
// Este módulo não mexe no motor.js. A etapa continua com o mesmo id e o mesmo máximo de estrelas (cfg.maximo): a nota da turma e o XP não mudam.
//   PALCO.treino(c, { cod, etapa, roteiro, blocos, titulo, maximo, proxima, ajustes })
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
var RAIZ = "https://gustavotatin.github.io/palco-excel/plataforma/";
var ULT_LIN = 1048576, roteiros = {};

// ------------------------------------------------------------------ endereços e textos
function rc(a) { var m = /^([A-Z]{1,3})(\d+)$/.exec(a), c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function letra(c) { var s = ""; while (c > 0) { var r = (c - 1) % 26; s = String.fromCharCode(65 + r) + s; c = Math.floor((c - 1) / 26); } return s; }
function faixa(a) { var p = String(a).split(":"), i = rc(p[0]), f = rc(p[1] || p[0]); return { l1: i[0], c1: i[1], l2: f[0], c2: f[1] }; }
function limpaEnd(a) { // "'JAN E01'!$B$5" → { aba, end }
  a = String(a); var i = a.lastIndexOf("!"), end = a.slice(i + 1).replace(/\$/g, "");
  if (/^1:1048576$/.test(end) || /^A:XFD$/.test(end)) end = "A1:XFD1048576";
  return { aba: a.slice(0, Math.max(i, 0)).replace(/^'(.*)'$/, "$1").replace(/''/g, "'"), end: end };
}
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function igual(a, b) { return typeof b === "number" ? typeof a === "number" && Math.abs(a - b) < 1e-6 : sa(a) === sa(b); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" ? v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : String(v); }
// no celular o texto traz os números do rodapé; aqui o rodapé do Excel está à vista, e ler é tarefa do aluno
function semRodape(t) { return String(t).replace(/^(Rodapé: )?(Média|Contagem|Soma|Mínimo|Máximo)\b[^?]*\. (?=[A-ZÀ-Ú][^.?]*\?$)/, "Leia o rodapé do Excel. "); }

// ------------------------------------------------------------------ roteiro
function carrega(cfg) {
  if (roteiros[cfg.roteiro]) return Promise.resolve(roteiros[cfg.roteiro]);
  return fetch(RAIZ + "roteiros/" + cfg.roteiro + "?v=" + Date.now()).then(function (r) { if (!r.ok) throw new Error("roteiro " + r.status); return r.json(); }).then(function (D) {
    // ajustes do teclado: textos que no computador precisam ser outros (o roteiro é o mesmo do celular)
    D.comandos.concat(D.situacoes).forEach(function (o) {
      var A = (cfg.ajustes || {})[o.id]; if (!A) return;
      Object.keys(A).forEach(function (m) { if (m === "passos") juntaPassos(o.passos, A.passos); else { if (A[m].passos) juntaPassos(o[m].passos, A[m].passos); Object.keys(A[m]).forEach(function (k) { if (k !== "passos") o[m][k] = A[m][k]; }); } });
    });
    roteiros[cfg.roteiro] = D; return D;
  });
}
function juntaPassos(L, A) { Object.keys(A).forEach(function (i) { Object.assign(L[+i], A[i]); }); }
function valorIni(pl, aba, end) { // o que a célula vale quando a planilha é montada
  var a = pl.abas.filter(function (x) { return x.nome === aba; })[0], v = (a.celulas || {})[end]; if (v != null) return v;
  var p = rc(end), r = "";
  (a.faixas || []).forEach(function (f) { var q = faixa(f.em); if (p[0] >= q.l1 && p[0] <= q.l2 && p[1] >= q.c1 && p[1] <= q.c2) r = valoresDe(f)[p[0] - q.l1][p[1] - q.c1]; });
  return r == null ? "" : r;
}
function valoresDe(f) {
  if (f.valores) return f.valores;
  var q = faixa(f.em), n = 0, V = [];
  for (var l = q.l1; l <= q.l2; l++) { var ln = []; for (var c = q.c1; c <= q.c2; c++, n++) ln.push(f.conta.inicio + (n * f.conta.passo) % f.conta.modulo); V.push(ln); }
  return V;
}

// ------------------------------------------------------------------ planilha: montar, fazer, ler
var SUF = " E01"; // sufixo das abas do treino (muda com o encontro)
function real(n) { return n + SUF; }
function vazia(E) { return E == null || E === ""; }
var PAPEL = {
  cabecalho: function (g) { g.format.fill.color = "#001838"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; },
  destaque: function (g) { g.format.fill.color = "#FFE14D"; g.format.font.bold = true; },
  chegada: function (g) { g.format.fill.color = "#F0B84A"; g.format.font.bold = true; },
  alvo: function (g) { g.format.fill.color = "#FFF1C9"; g.format.font.bold = true; },
  resposta: function (g) { g.format.fill.color = "#FFF8E6"; g.format.font.bold = true;
    ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; }); }
};
function preencheAba(ws, a) {
  var larg = {};
  function mede(q, V) { V.forEach(function (ln) { ln.forEach(function (v, j) { var t = String(v == null ? "" : v).length; larg[q.c1 + j] = Math.max(larg[q.c1 + j] || 0, t); }); }); }
  (a.faixas || []).forEach(function (f) { var V = valoresDe(f).map(function (l) { return l.map(function (v) { return v == null ? "" : v; }); }); ws.getRange(f.em).values = V; mede(faixa(f.em), V); });
  Object.keys(a.celulas || {}).forEach(function (e) { var v = a.celulas[e]; if (vazia(v)) return; ws.getRange(e).values = [[v]]; mede(faixa(e), [[v]]); });
  Object.keys(a.papeis || {}).forEach(function (e) { PAPEL[a.papeis[e]](ws.getRange(e)); });
  Object.keys(larg).forEach(function (c) { if (larg[c] > 6) ws.getRange(letra(+c) + ":" + letra(+c)).format.columnWidth = Math.min(200, larg[c] * 7 + 14); });
}
// monta a planilha de um exercício em abas novas (assim o Ctrl+End não lembra do exercício anterior) e apaga as antigas
async function monta(D, pl, ouve) {
  await Excel.run(async function (ctx) {
    var W = ctx.workbook.worksheets; W.load("items/name"); await ctx.sync();
    var nossas = nomesDe(D), velhas = W.items.filter(function (w) { return nossas.indexOf(w.name) >= 0 || /^~\d+ E\d\d$/.test(w.name); }), usados = W.items.map(function (w) { return w.name; }), n = 0;
    // nome provisório até as antigas saírem (as abas novas vêm primeiro porque a pasta não pode ficar sem nenhuma)
    var novas = pl.abas.map(function (a) { do n++; while (usados.indexOf("~" + n + SUF) >= 0); var w = W.add("~" + n + SUF); preencheAba(w, a); return w; });
    var pr = novas[pl.abas.map(function (a) { return a.nome; }).indexOf(pl.aba)];
    pr.activate(); await ctx.sync();
    velhas.forEach(function (w) { w.delete(); }); await ctx.sync();
    novas.forEach(function (w, k) { w.name = real(pl.abas[k].nome); });
    pr.getRange("A1").select(); await ctx.sync(); // começa com o alto da planilha à vista
    pr.getRange(pl.selecao || pl.cursor).select(); await ctx.sync();
    if (ouve) try { // por onde o cursor passou entre uma conferência e outra (Ctrl+End seguido de Ctrl+Home, por exemplo)
      novas.forEach(function (w, k) { w.onSelectionChanged.add(function (ev) { ouve(pl.abas[k].nome, limpaEnd(ev.address).end); return Promise.resolve(); }); });
      await ctx.sync();
    } catch (e) {}
  });
}
function nomesDe(D) { var n = {}; function p(pl) { pl.abas.forEach(function (a) { n[real(a.nome)] = 1; }); } D.comandos.forEach(function (o) { p(o.ver.planilha); p(o.junto.planilha); p(o.sozinho.planilha); }); D.situacoes.forEach(function (s) { p(s.planilha); }); return Object.keys(n); }
// devolve o teclado para a planilha depois de um clique no painel (só nas versões do Excel que sabem fazer isso)
async function foca() {
  try {
    if (!Office.context.requirements.isSetSupported("ExcelApiDesktop", "1.1")) return false;
    return await Excel.run(async function (ctx) { if (typeof ctx.workbook.focus !== "function") return false; ctx.workbook.focus(); await ctx.sync(); return true; });
  } catch (e) { return false; }
}
var TELA = 30; // linhas por tela no computador (no roteiro, a tela do celular tem 10)
// faz na planilha o que o roteiro diz que acontece; "onde" guarda a aba da vez
async function faz(pl, lista, onde) {
  var rola = (lista || []).some(function (f) { return f.rola; });
  await Excel.run(async function (ctx) {
    function ws() { return ctx.workbook.worksheets.getItem(real(onde.aba)); }
    for (var i = 0; i < (lista || []).length; i++) {
      var f = lista[i];
      if (f.aba) { onde.aba = f.aba; ws().activate(); }
      if (f.cursor) ws().getRange(rola ? esticaTela(pl, onde.aba, f.cursor) : f.cursor).select();
      if (f.selecao) ws().getRange(f.selecao).select();
      if (f.escreve) { ws().getRange(f.escreve.em).values = [[f.escreve.valor]]; ws().getRange(f.escreve.em).select(); }
      if (f.copia || f.move) { var m = f.copia || f.move; ws().getRange(m.para).copyFrom(ws().getRange(m.de)); if (f.move) { await ctx.sync(); ws().getRange(m.de).clear(); } ws().getRange(m.para).select(); }
      if (f.preenche) { var p = f.preenche, q = faixa(p.ate), g = ws().getRange(p.ate); g.copyFrom(ws().getRange(p.de), "Formats"); g.values = q.l2 > q.l1 ? p.valores.map(function (v) { return [v]; }) : [p.valores]; g.select(); }
    }
    await ctx.sync();
  });
  if (rola) await rolaAte(pl, lista, onde);
}
function esticaTela(pl, aba, end) { // Page Down no computador anda uma tela de verdade, não as 10 linhas do celular
  var p = rc(end), ini = rc(pl.cursor)[0], max = 0;
  pl.abas.forEach(function (a) { if (a.nome === aba) (a.faixas || []).forEach(function (f) { max = Math.max(max, faixa(f.em).l2); }); });
  return letra(p[1]) + Math.min(max || 1e6, ini + Math.round((p[0] - ini) / 10) * TELA);
}
async function rolaAte(pl, lista, onde) { // o Excel novo sabe rolar a janela; nos outros, selecionar a célula já traz a tela
  var c = lista.filter(function (f) { return f.cursor; })[0]; if (!c) return;
  try {
    if (!Office.context.requirements.isSetSupported("ExcelApiDesktop", "1.1")) return;
    await Excel.run(async function (ctx) { var j = ctx.workbook.application.activeWindow; if (!j) return; j.scrollRow = rc(esticaTela(pl, onde.aba, c.cursor))[0]; await ctx.sync(); });
  } catch (e) {}
}

// ------------------------------------------------------------------ conferência
// prepara o exercício: em que aba cada passo acontece e que células é preciso ler
function prepara(pl, passos, meta) {
  var P = { pl: pl, passos: passos, meta: meta, ler: [], fins: false }, aba = pl.aba;
  function abaNa(m) { if (m.aba) return m.aba; var r = null; (m.todas || []).forEach(function (x) { r = abaNa(x) || r; }); return r; }
  function le(a, e) { if (!P.ler.some(function (x) { return x.aba === a && x.em === e; })) P.ler.push({ aba: a, em: e }); }
  function celulas(m, a) { if (m.todas) m.todas.forEach(function (x) { celulas(x, a); }); if (m.valor) le(m.valor.aba || a, m.valor.em); if (m.valores) le(a, m.valores.em); if (m.vazia) le(a, m.vazia); }
  P.abaP = passos.map(function (p) {
    var antes = aba; aba = abaNa(p.meta) || aba; celulas(p.meta, aba);
    if ((p.teclas || []).some(function (t) { return t.join("+") === "Ctrl+End"; })) { p.fim = true; P.fins = true; }
    (p.toque ? p.toque.escolhas : []).forEach(function (e) { var a = antes; (e.faz || []).forEach(function (f) { if (f.aba) a = f.aba; if (f.escreve) le(a, f.escreve.em); var m = f.move || f.copia; if (m) { le(a, m.de); le(a, m.para); } if (f.preenche) le(a, f.preenche.ate); }); });
    return aba;
  });
  P.abaM = abaNa(meta) || aba; celulas(meta, P.abaM);
  var u = passos[passos.length - 1]; P.metaFim = !!(u && u.fim && u.meta.cursor && u.meta.cursor === meta.cursor);
  return P;
}
// fotografia da planilha: aba, célula ativa, seleção e os valores que interessam
async function le(P) {
  async function foto(comSel) {
    return Excel.run(async function (ctx) {
      var c = ctx.workbook.getActiveCell(); c.load("address");
      var s = comSel ? ctx.workbook.getSelectedRange() : null; if (s) s.load("address");
      ctx.workbook.worksheets.getItem(real(P.pl.aba)).load("name"); // sem a aba do exercício, a leitura falha e o painel avisa
      var V = P.ler.map(function (x) { var g = ctx.workbook.worksheets.getItem(real(x.aba)).getRange(x.em); g.load("values,formulas"); return g; }), u = null;
      if (P.fins) { var w = ctx.workbook.worksheets.getItem(real(P.pl.aba)); u = [w.getUsedRange(false).getLastCell(), w.getUsedRange(true).getLastCell()]; u.forEach(function (x) { x.load("address"); }); }
      await ctx.sync();
      var a = limpaEnd(c.address), E = { aba: a.aba.slice(-SUF.length) === SUF ? a.aba.slice(0, -SUF.length) : null, cel: a.end, sel: s ? limpaEnd(s.address).end : a.end, v: {}, f: {}, fins: u ? u.map(function (x) { return limpaEnd(x.address).end; }) : [] };
      P.ler.forEach(function (x, i) { E.v[x.aba + "!" + x.em] = V[i].values; E.f[x.aba + "!" + x.em] = V[i].formulas; });
      return E;
    });
  }
  try { return await foto(true); } catch (e) { if (e && e.code === "ItemNotFound") throw e; return foto(false); } // seleção com várias áreas não tem um endereço só
}
function val(E, aba, em) { var v = E.v[aba + "!" + em]; return v ? v[0][0] : ""; }
function plano(V) { return [].concat.apply([], V || []); }
function cumpre(E, m, aba, fim) {
  if (m.todas) return m.todas.every(function (x) { return cumpre(E, x, aba, fim); });
  if (m.valor) return igual(val(E, m.valor.aba || aba, m.valor.em), m.valor.e) && !eF((E.f[(m.valor.aba || aba) + "!" + m.valor.em] || [[""]])[0][0]);
  if (m.valores) { var L = plano(E.v[aba + "!" + m.valores.em]); return L.length === m.valores.e.length && L.every(function (v, i) { return igual(v, m.valores.e[i]); }); }
  if (m.vazia) return val(E, aba, m.vazia) === "";
  if (m.aba) return E.aba === m.aba;
  if (E.aba !== aba) return false;
  if (m.cursor) return E.cel === m.cursor || (!!fim && E.fins.indexOf(E.cel) >= 0);
  if (m.selecao) return E.sel === m.selecao;
  if (m.linhas) { var l = rc(E.cel)[0]; return l >= m.linhas[0] && l <= m.linhas[1]; }
  return false;
}
// a planilha ficou como uma das escolhas erradas do roteiro? então a explicação daquele erro serve aqui
function caiu(E, lista, P, aba) {
  if (!lista || !lista.length || lista.some(function (f) { return f.rola; })) return false;
  var serve = false, a = aba;
  function ini(e) { return valorIni(P.pl, a, e); }
  var tudo = lista.every(function (f) {
    if (f.aba) { a = f.aba; if (E.aba !== a) return false; serve = true; }
    if (f.cursor && !f.selecao) { if (E.aba !== a || E.cel !== f.cursor || E.sel !== f.cursor) return false; if (f.cursor !== P.pl.cursor) serve = true; }
    if (f.selecao) { if (E.aba !== a || E.sel !== f.selecao) return false; serve = true; }
    if (f.escreve) { if (!igual(val(E, a, f.escreve.em), f.escreve.valor)) return false; serve = true; }
    if (f.copia) { if (!igual(val(E, a, f.copia.para), ini(f.copia.de)) || val(E, a, f.copia.de) === "") return false; serve = true; }
    if (f.move && vazia(ini(f.move.de))) { if (vazia(ini(f.move.para)) || !igual(val(E, a, f.move.para), ini(f.move.para)) || val(E, a, f.move.de) !== "") return false; serve = true; } // desfez o que tinha feito
    else if (f.move) { var o = ini(f.move.de); if (!igual(val(E, a, f.move.para), o) || val(E, a, f.move.de) !== "") return false; serve = true; }
    if (f.preenche) { var L = plano(E.v[a + "!" + f.preenche.ate]); if (!f.preenche.valores.every(function (v, i) { return igual(L[i], v); })) return false; serve = true; }
    return true;
  });
  return tudo && serve;
}
function mexe(lista) { return (lista || []).some(function (f) { return f.escreve || f.move || f.copia || f.preenche; }); }
// o que dizer quando a planilha parou num lugar que não é o pedido (null = nada a dizer)
function explica(E, P, k) {
  var l = E.cel ? rc(E.cel) : [0, 0];
  for (var i = k; i < P.passos.length; i++) {
    var L = P.passos[i].toque ? P.passos[i].toque.escolhas : [], aba = i ? P.abaP[i - 1] : P.pl.aba;
    for (var j = 0; j < L.length; j++) if (!L[j].certa && (i === k || mexe(L[j].faz)) && caiu(E, L[j].faz, P, aba)) return L[j].diz;
  }
  if (l[0] === ULT_LIN && E.sel === E.cel) return "Você chegou à última linha do Excel: não havia mais nada cheio no caminho. Ctrl + ↑ volta.";
  if (l[1] === 16384 && E.sel === E.cel) return "Você chegou à última coluna do Excel: não havia mais nada cheio no caminho. Ctrl + ← volta.";
  var m = [P.meta].concat(P.meta.todas || []).filter(function (x) { return x.valor; });
  for (i = 0; i < m.length; i++) {
    var ab = m[i].valor.aba || P.abaM, v = val(E, ab, m[i].valor.em), f = (E.f[ab + "!" + m[i].valor.em] || [[""]])[0][0];
    if (v === "" || igual(v, valorIni(P.pl, ab, m[i].valor.em))) continue;
    if (igual(v, m[i].valor.e)) { if (eF(f)) return "O valor está certo, mas veio de uma fórmula. Aqui a ideia é ler e digitar o número em " + m[i].valor.em + "."; continue; }
    return "Em " + m[i].valor.em + " está " + num(v) + ", e ainda não é isso. Confira e digite por cima.";
  }
  return null;
}
PALCO.treinoTeste = { cumpre: cumpre, caiu: caiu, explica: explica, prepara: prepara, semRodape: semRodape, valorIni: valorIni, le: le };

// ------------------------------------------------------------------ desenho do painel
var CSS = ".tr-fio{display:flex;gap:10px;margin:0 0 12px}.tr-fio div{flex:1}.tr-fio small{display:block;font-size:11px;opacity:.75;margin-bottom:5px}.tr-fio .ag small{opacity:1;color:var(--ouro);font-weight:700}" +
  ".tr-fio p{display:flex;gap:3px;margin:0}.tr-fio i{flex:1;height:6px;border-radius:3px;background:var(--azul)}.tr-fio i.feito{background:var(--verde)}.tr-fio i.pulado{background:#7F6A3A}.tr-fio i.atual{background:var(--ouro)}.tr-fio i[data-t]{cursor:pointer}" +
  ".tr-cx{background:var(--navy2);border:1px solid var(--azul);border-radius:14px;padding:16px;position:relative;overflow:hidden}" +
  ".tr-n{font-size:14px;font-weight:700;margin:0 0 8px}.tr-m{display:flex;gap:14px;font-size:12px;margin:0 0 14px;padding:0 0 10px;border-bottom:1px solid var(--azul)}.tr-m span{opacity:.5}.tr-m span.on{opacity:1;color:var(--ouro);font-weight:700}.tr-m span.ok{opacity:.85;color:#6FCF97}.tr-m em{margin-left:auto;font-style:normal;opacity:.7}" +
  ".tr-f{display:flex;gap:12px;align-items:flex-start}.tr-f img{width:66px;height:66px;object-fit:contain;flex:none}.tr-f div{flex:1;min-width:0}" +
  ".tr-p{font-size:18px;font-weight:700;line-height:1.32;margin:0}.tr-s{font-size:13.5px;line-height:1.45;margin:0 0 6px;opacity:.86}.tr-s.dep{margin:8px 0 0}" +
  ".tr-k{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:16px 0 2px;min-height:44px}.tr-k:empty{display:none}.tr-k b{min-width:42px;height:42px;padding:0 11px;border-radius:8px;background:linear-gradient(#F7F1E3,#D8CCB0);color:#1B1B1B;font-weight:800;font-size:15px;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 4px 0 #8C7B66}" +
  ".tr-k b.q{background:var(--azul);color:var(--creme);box-shadow:0 4px 0 #171C22}.tr-k b.g{background:none;color:var(--creme);border:1px dashed var(--ouro);box-shadow:none;font-weight:600;font-size:13.5px;height:auto;min-height:42px;padding:6px 11px}.tr-k u{text-decoration:none;color:var(--ouro);font-weight:800}" +
  ".tr-jan{margin:14px 0 0;background:#F3F3F3;color:#1B1B1B;border-radius:8px;overflow:hidden;font-size:13px;border:1px solid #C9C9C9}.tr-jan h4{margin:0;padding:7px 11px;font-size:12.5px;font-weight:600;background:#fff;border-bottom:1px solid #DDD}.tr-jan div{padding:9px 11px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.tr-jan span.cp{flex:1;min-width:90px;min-height:28px;background:#fff;border:1px solid #9A9A9A;border-radius:3px;padding:4px 7px}.tr-jan span.bt{border:1px solid #9A9A9A;border-radius:4px;background:#fff;padding:4px 10px}" +
  ".tr-jan.rod div{justify-content:flex-end;gap:14px}.tr-jan.rod b{font-weight:700}.tr-leg{font-size:12px;opacity:.75;margin:5px 0 0}" +
  ".tr-r{display:none;margin:14px 0 0;padding:10px 12px;border-radius:9px;font-size:14px;line-height:1.42;background:rgba(255,255,255,.06)}.tr-r.v{display:block}.tr-r.ok{background:rgba(46,158,91,.26)}.tr-r.nao{background:rgba(188,31,54,.3)}" +
  ".tr-b{display:flex;gap:9px;margin:16px 0 0}.tr-b.pilha{flex-direction:column}.tr-b button{letter-spacing:0!important;font-size:14.5px;font-weight:700;padding:13px 12px;border-radius:10px;min-height:46px}.tr-b button.sec{background:var(--azul)}.tr-b button.certo{background:var(--verde);opacity:1}.tr-b button.errado{background:var(--verm);opacity:1}" +
  ".tr-l{display:flex;gap:18px;margin:14px 2px 0;font-size:12.5px}.tr-l a{color:var(--creme);opacity:.72;cursor:pointer;text-decoration:underline;text-underline-offset:3px}.tr-l a:hover,.tr-l a:focus-visible{opacity:1}" +
  ".tr-g{margin:14px 0 0;border-left:3px solid var(--ouro);padding:2px 0 2px 12px;font-size:14px;line-height:1.45}.tr-g+.tr-g{border-color:var(--azul)}.tr-g b{display:block;font-size:12px;color:var(--ouro);margin-bottom:2px}.tr-g+.tr-g b{color:var(--creme);opacity:.75}" +
  ".tr-e{font-size:24px;letter-spacing:3px;margin:10px 0 0}.tr-e s{text-decoration:none;opacity:.22;filter:grayscale(1)}" +
  "@media (prefers-reduced-motion:reduce){.tr-cx *{animation:none!important}}";
function injeta() { if (!document.getElementById("treinocss")) { var s = document.createElement("style"); s.id = "treinocss"; s.textContent = CSS; document.head.appendChild(s); } }
function celo(p) { return '<img src="' + RAIZ + "celo/" + p + '.webp" alt="">'; }
function fala(p, principal, antes, depois) { return '<div class="tr-f">' + celo(p) + "<div>" + (antes ? '<p class="tr-s">' + esc(antes) + "</p>" : "") + '<p class="tr-p" id="trP">' + esc(principal) + "</p>" + (depois ? '<p class="tr-s dep" id="trD">' + esc(depois) + "</p>" : "") + "</div></div>"; }
var GESTO = /^(clique|escrever|arrastar|apontar|botão|marcar|selecionar|ler) ?/i;
// nivel: "tudo" mostra; "meia" esconde o fim de cada combinação; "nenhuma" não mostra nada
function teclasHTML(L, nivel) {
  if (!L || nivel === "nenhuma") return "";
  return L.map(function (combo) {
    return combo.map(function (k, i) {
      var txt = k, q = false;
      if (nivel === "meia") { if (combo.length > 1) { if (i > 0) { txt = "?"; q = true; } } else { var p = k.split(" "); if (p.length > 1) { p[p.length - 1] = "?"; txt = p.join(" "); } else { txt = "?"; q = true; } } }
      return '<b class="' + (q ? "q" : GESTO.test(k) ? "g" : "") + '">' + esc(txt) + "</b>";
    }).join("<u>+</u>");
  }).join("<u>→</u>");
}
function janelaHTML(j) {
  if (!j) return "";
  if (j.tipo === "irpara") return '<div class="tr-jan"><h4>Ir para</h4><div>Referência: <span class="cp">' + esc(j.texto) + '</span><span class="bt">OK</span></div></div>';
  if (j.tipo === "localizar") return '<div class="tr-jan"><h4>Localizar e substituir</h4><div>Localizar: <span class="cp">' + esc(j.texto) + '</span><span class="bt">Localizar próxima</span></div></div>';
  return '<div class="tr-jan"><h4>Personalizar barra de status</h4>' + String(j.texto).split(", ").map(function (t) { return "<div>✓ " + esc(t) + "</div>"; }).join("") + "</div>";
}
var NOMEROD = { media: "Média", contagem: "Contagem", numeros: "Contagem Numérica", minimo: "Mínimo", maximo: "Máximo", soma: "Soma" };
function rodapeHTML(r) { if (!r) return ""; return '<div class="tr-jan rod"><div>' + Object.keys(NOMEROD).filter(function (k) { return r[k] != null; }).map(function (k) { return "<span>" + NOMEROD[k] + ": <b>" + num(r[k]) + "</b></span>"; }).join("") + '</div></div><p class="tr-leg">É o rodapé do Excel, embaixo da planilha, à direita.</p>'; }
function $(id) { return document.getElementById(id); }
function guarda(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function pega(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }

// ======================================================================= A ETAPA
PALCO.treino = function (c, cfg) {
  injeta(); SUF = " E" + String(cfg.cod).padStart(2, "0");
  R.innerHTML = PALCO.topo(cfg.titulo) + '<div class="msg">Carregando o treino...</div>';
  carrega(cfg).then(function (D) { treino(c, cfg, D); }).catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar o treino: ' + esc(e.message) + "</div>"; });
};
function treino(c, cfg, D) {
  // itens na ordem: os comandos do bloco e, no fim, as situações dele
  var BL = cfg.blocos.map(function (id) { return D.blocos.filter(function (b) { return b.id === id; })[0]; }), IT = [];
  BL.forEach(function (b) {
    D.comandos.filter(function (o) { return o.bloco === b.id; }).forEach(function (o, i, L) { IT.push({ o: o, b: b, cmd: true, n: i + 1, de: L.length }); });
    D.situacoes.filter(function (o) { return o.bloco === b.id; }).forEach(function (o, i, L) { IT.push({ o: o, b: b, cmd: false, n: i + 1, de: L.length }); });
  });
  var NC = IT.filter(function (x) { return x.cmd; }).length, NS = IT.length - NC;
  var CH = "palco_treino_" + c + "_" + cfg.etapa + "_" + PALCO.S.usuario;
  var k = 0, notas = [], vis = [], info = {}, seg = 0, t0 = performance.now(), vez = 0;

  // ---------------------------------------------------------------- pontos: comando até 3, situação até 2, e 1 por fechar o treino sem pular
  function pontos() { var s = 0; IT.forEach(function (x, i) { s += notas[i] || 0; }); return s + (completo() ? 1 : 0); }
  function completo() { return IT.every(function (x, i) { return notas[i] != null; }); }
  var TOT = NC * 3 + NS * 2 + 1;
  function estrelas() { var p = pontos(); return cfg.maximo === 3 ? (p >= TOT * 0.8 ? 3 : p >= TOT * 0.5 ? 2 : 1) : Math.min(cfg.maximo, Math.round(p * cfg.maximo / TOT)); }
  function tempo() { return seg + (performance.now() - t0) / 1000; }
  function salva() { guarda(CH, { v: 1, k: k, notas: IT.map(function (x, i) { return notas[i] == null ? null : notas[i]; }), vis: vis, info: info, seg: Math.round(tempo()) }); }

  // ---------------------------------------------------------------- casca comum das telas
  function fio() {
    return '<div class="tr-fio">' + BL.map(function (b) {
      return "<div" + (IT[k].b === b ? ' class="ag"' : "") + "><small>" + esc(b.titulo) + "</small><p>" + IT.map(function (x, i) {
        if (x.b !== b) return "";
        var cl = i === k ? "atual" : notas[i] != null ? "feito" : vis[i] ? "pulado" : "";
        return '<i class="' + cl + '"' + (i !== k && (vis[i] || notas[i] != null) ? ' data-t="' + i + '" title="Voltar: ' + esc(x.cmd ? x.o.nome : "situação " + x.n) + '"' : "") + "></i>";
      }).join("") + "</p></div>";
    }).join("") + "</div>";
  }
  var MOM = ["Ver", "Fazer junto", "Fazer sozinho"];
  function momentos(m) {
    if (m == null) return '<div class="tr-m"><span class="on">Situação</span><em>' + IT[k].n + " de " + IT[k].de + "</em></div>";
    return '<div class="tr-n">' + esc(IT[k].o.nome) + '</div><div class="tr-m">' + MOM.map(function (t, i) { return '<span class="' + (i === m ? "on" : i < m ? "ok" : "") + '">' + (i < m ? "✓ " : "") + t + "</span>"; }).join("") + "</div>";
  }
  // corpo, até 2 botões [[id, texto, classe]] e os atalhos discretos embaixo
  function tela(m, corpo, bots, refaz) {
    PALCO.paraTudo(); vez++;
    var pilha = bots && bots.length > 1 && bots.some(function (b) { return b[1].length > 17; });
    R.innerHTML = PALCO.topo(cfg.titulo) + fio() + '<div class="tr-cx entra">' + momentos(m) + corpo +
      '<div class="tr-r" id="trR" role="status" aria-live="polite"></div>' +
      '<div class="tr-b' + (pilha ? " pilha" : "") + '" id="trB">' + (bots || []).map(function (b) { return '<button id="' + b[0] + '" class="' + (b[2] || "") + '">' + esc(b[1]) + "</button>"; }).join("") + "</div>" +
      '<div class="estrelas" id="est"></div></div>' +
      '<div class="tr-l"><a id="trV" role="button" tabindex="0">Voltar</a>' + (refaz ? '<a id="trF" role="button" tabindex="0">Refazer a planilha</a>' : "") + '<a id="trPl" role="button" tabindex="0">Pular</a></div>';
    PALCO.ligaSair(); scrollTo(0, 0);
    liga("trV", function () { salva(); PALCO.voltar(); }); liga("trPl", pula); if (refaz) liga("trF", refaz);
    R.querySelectorAll(".tr-fio i[data-t]").forEach(function (el) { el.onclick = function () { vis[k] = true; k = +el.dataset.t; var I = info[IT[k].o.id]; if (I) delete I.reviu; salva(); abre(); }; });
  }
  function liga(id, f) { var el = $(id); if (!el) return; el.onclick = f; el.onkeydown = function (e) { if (el.tagName === "A" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); f(); } }; }
  function recado(t, tipo) { var r = $("trR"); if (!r) return; r.textContent = t || ""; r.className = "tr-r" + (t ? " v " + (tipo || "") : ""); }
  function botoes(L) { var b = $("trB"); if (!b) return; b.innerHTML = L.map(function (x) { return '<button id="' + x[0] + '" class="' + (x[2] || "") + '">' + esc(x[1]) + "</button>"; }).join(""); b.className = "tr-b" + (L.length > 1 && L.some(function (x) { return x[1].length > 17; }) ? " pilha" : ""); L.forEach(function (x) { liga(x[0], x[3]); }); }
  // roda uma ação no Excel; se ele recusar (célula em edição, janela aberta), explica e deixa tentar de novo
  async function comExcel(f, denovo) {
    var minha = vez; document.querySelectorAll("#trB button").forEach(function (b) { b.disabled = true; });
    try { await f(); return minha === vez; }
    catch (e) {
      if (minha !== vez) return false;
      recado("O Excel não respondeu agora. Se há uma célula em edição ou uma janela aberta, aperte Esc na planilha e tente de novo. (" + (e.message || e) + ")", "nao");
      botoes([["trT", "Tentar de novo", "", denovo]]); return false;
    }
  }
  function pula() { vis[k] = true; info[IT[k].o.id] = info[IT[k].o.id] || { pulou: true }; avanca(); }
  function avanca() {
    vis[k] = true; var n = -1;
    for (var i = k + 1; i < IT.length && n < 0; i++) if (!vis[i]) n = i;
    for (i = 0; i < IT.length && n < 0; i++) if (!vis[i]) n = i;
    if (n < 0) return fim();
    var mudou = IT[n].b !== IT[k].b; k = n; salva();
    if (mudou) resumo().catch(function () {}).then(abre); else abre();
  }
  function abre() { if (IT[k].cmd) ver(); else situacao(); }

  // ---------------------------------------------------------------- 1 · VER
  function ver() {
    var o = IT[k].o, V = o.ver, Q = V.prever;
    async function comeca() {
      tela(0, fala("pensativo", Q.pergunta, o.problema), [["trA", Q.escolhas[0].rotulo, "sec"], ["trC", Q.escolhas[1].rotulo, "sec"]]);
      if (!info[o.id]) $("trPl").insertAdjacentHTML("beforebegin", '<a id="trJ" role="button" tabindex="0">Já sei fazer</a>');
      liga("trJ", function () { info[o.id] = { ja: true }; sozinho(); });
      if (!(await comExcel(function () { return monta(D, V.planilha); }, comeca))) return;
      ["trA", "trC"].forEach(function (id, i) { var b = $(id); if (!b) return; b.disabled = false; b.onclick = function () {
        var e = Q.escolhas[i]; PALCO.som(e.certa ? "ok" : "erro");
        recado(e.diz, e.certa ? "ok" : "nao");
        botoes([["trS", "Ver na planilha", "", function () { passo(0, { aba: V.planilha.aba }); }]]);
      }; });
    }
    async function passo(i, onde) {
      var p = V.passos[i], jan = null, rod = null, ult = i === V.passos.length - 1;
      p.faz.forEach(function (f) { if (f.janela) jan = f.janela; if (f.rodape) rod = f.rodape; });
      tela(0, fala(ult ? "feliz" : "apontando", p.diz, "Passo " + (i + 1) + " de " + V.passos.length) + (p.teclas ? '<div class="tr-k">' + teclasHTML(p.teclas, "tudo") + "</div>" : "") + janelaHTML(jan) + rodapeHTML(rod) +
        (ult ? '<div class="tr-g"><b>Leve com você</b>' + esc(o.regra) + "</div>" : ""),
        [["trRe", "Ver de novo", "sec"], ["trN", ult ? "Agora, juntos" : "Próximo passo"]]);
      if (!(await comExcel(function () { return faz(V.planilha, p.faz, onde); }, comeca))) return;
      $("trRe").disabled = $("trN").disabled = false;
      liga("trRe", async function () { if (await comExcel(function () { return monta(D, V.planilha); }, comeca)) passo(0, { aba: V.planilha.aba }); });
      liga("trN", function () { if (ult) junto(); else passo(i + 1, onde); });
      try { $("trN").focus({ preventScroll: true }); } catch (e) {}
    }
    comeca();
  }

  // ---------------------------------------------------------------- prática no teclado: vigia a planilha
  // aoPasso(i, passo) a cada passo cumprido em ordem; aoFim() quando a meta final vale; aoErro(texto); aoParar(i): parou num ponto do caminho
  async function pratica(P, h) {
    var minha = vez, passou = [], i = 0, ant = "", desde = 0, dito = "", acabou = false, ini = true;
    if (!(await comExcel(function () { return monta(D, P.pl, function (aba, sel) { passou.push({ aba: aba, cel: sel.split(":")[0], sel: sel, v: {}, f: {}, fins: [] }); }); }, h.refaz))) return false;
    passou = []; dizFoco(P, await foca());
    PALCO.vigia(async function () {
      if (acabou || minha !== vez) return;
      var E;
      try { E = await le(P); } catch (e) { if (e && e.code === "ItemNotFound" && minha === vez) { acabou = true; recado("Não achei a aba do exercício. Toque em Refazer a planilha.", "nao"); } return; }
      if (acabou || minha !== vez) return;
      var foi = passou.splice(0), n0 = i;
      function anda(X, soCursor) { while (i < P.passos.length && (!soCursor || P.passos[i].meta.cursor || P.passos[i].meta.selecao) && cumpre(X, P.passos[i].meta, P.abaP[i], P.passos[i].fim)) i++; }
      foi.forEach(function (X) { X.fins = E.fins; if (!X.sel || X.cel === X.sel || P.passos[i] && P.passos[i].meta.selecao) anda(X, true); });
      anda(E);
      var pronto = h.emOrdem ? i >= P.passos.length : cumpre(E, P.meta, P.abaM, P.metaFim);
      if (pronto) { acabou = true; if (h.emOrdem && i > n0) h.aoPasso(i - 1); h.aoFim(); return; }
      if (i > n0) { dito = ""; if (h.aoPasso) h.aoPasso(i - 1); }
      // só fala quando a planilha fica parada: quem está passando não é interrompido
      var foto = JSON.stringify([E.aba, E.cel, E.sel, E.v]);
      if (foto !== ant) { ant = foto; desde = performance.now(); if (!ini) h.aoMexer(); ini = false; return; }
      if (performance.now() - desde < 1300) return;
      var t = explica(E, P, i), chave = foto + (t || "") + i;
      if (chave === dito) return; dito = chave;
      if (t) h.aoErro(t); else if (i > 0 && h.aoParar && P.passos[i]) h.aoParar(i);
    }, 500);
    return true;
  }
  function dizFoco(P, ok) { var d = $("trD"); if (d) d.textContent = ok ? "Comece em " + P.pl.cursor + ". Se as teclas não responderem, clique nessa célula." : "Clique em " + P.pl.cursor + " na planilha para começar."; }

  // ---------------------------------------------------------------- 2 · FAZER JUNTO
  function junto() {
    var J = IT[k].o.junto, P = prepara(J.planilha, J.passos, J.meta), i = 0, abriu = false;
    tela(1, fala("determinado", semRodape(J.passos[0].pede), J.pede, " ") + '<div class="tr-k" id="trK"></div>', [], junto);
    function mostra() {
      var p = J.passos[i]; $("trP").textContent = semRodape(p.pede);
      $("trK").innerHTML = teclasHTML(p.teclas, abriu ? "tudo" : p.ajuda);
      botoes(p.ajuda === "tudo" || abriu ? [] : [["trH", "Mostrar as teclas", "sec", function () { abriu = true; mostra(); foca(); }]]);
    }
    function certa(q) { var L = J.passos[q].toque ? J.passos[q].toque.escolhas : []; for (var x = 0; x < L.length; x++) if (L[x].certa) return L[x].diz; return "Isso."; }
    mostra();
    pratica(P, { emOrdem: true, refaz: junto,
      aoPasso: function (f) { PALCO.som("ok"); recado("✓ " + certa(f), "ok"); if (f + 1 < J.passos.length) { i = f + 1; abriu = false; $("trD").textContent = ""; mostra(); } },
      aoFim: function () { $("trK").innerHTML = ""; $("trD").textContent = ""; $("trP").textContent = "Pronto! Agora é com você, sem as teclas."; R.querySelector(".tr-f img").src = RAIZ + "celo/joinha.webp"; botoes([["trN", "Fazer sozinho", "", sozinho]]); },
      aoErro: function (t) { recado(t, "nao"); }, aoMexer: function () { var r = $("trR"); if (r && /nao/.test(r.className)) recado(""); } });
  }

  // ---------------------------------------------------------------- 3 · FAZER SOZINHO
  function sozinho() {
    var o = IT[k].o, S = o.sozinho, P = prepara(S.planilha, S.passos, S.meta), aj = 0, I = info[o.id] = info[o.id] || {};
    delete I.pulou;
    tela(2, fala("determinado", S.pede, null, " ") + '<div class="tr-g" id="trPi" style="display:none"></div>', [], sozinho);
    function pistas() {
      if (aj) { var q = $("trPi"); q.style.display = ""; q.innerHTML = "<b>" + (aj > 1 ? "O caminho" : "Uma pista") + "</b>" + esc(S.ajudas[aj - 1]); }
      if (aj < 2) botoes([["trH", aj ? "Mostrar o caminho" : "Quero uma pista", "sec", function () { aj++; pistas(); foca(); }]]);
      else botoes([["trH", "Ver o comando de novo", "sec", function () { I.reviu = true; ver(); }]]);
    }
    pratica(P, { refaz: sozinho,
      aoFim: function () {
        var n = Math.min(3 - aj, I.reviu ? 2 : 3); notas[k] = Math.max(notas[k] || 0, n); I.nota = notas[k]; I.pistas = I.pistas == null ? aj : I.pistas; vis[k] = true; salva();
        PALCO.som("fim"); fecha(n, fraseFinal(S));
      },
      aoErro: function (t) { recado(t, "nao"); }, aoParar: function (i) { recado(semRodape(S.passos[i].pede)); }, aoMexer: function () { recado(""); } }).then(function (ok) { if (ok) pistas(); });
  }
  function fraseFinal(S) { var u = S.passos[S.passos.length - 1], L = u.toque ? u.toque.escolhas : []; for (var x = 0; x < L.length; x++) if (L[x].certa) return L[x].diz; return "Isso!"; }
  function estHTML(n, de) { var h = ""; for (var i = 0; i < de; i++) h += i < n ? "⭐" : "<s>⭐</s>"; return '<div class="tr-e" aria-label="' + n + " de " + de + ' estrelas">' + h + "</div>"; }
  function proxNome() { for (var i = k + 1; i < IT.length; i++) if (!vis[i]) return IT[i].cmd ? "Próximo: " + IT[i].o.nome : "Próximo: uma situação"; return "Continuar"; }
  function fecha(n, frase) {
    var o = IT[k].o;
    tela(3, fala(n === 3 ? "comemorando" : "joinha", frase) + estHTML(n, 3) +
      '<div class="tr-g"><b>Leve com você</b>' + esc(o.regra) + '</div><div class="tr-g"><b>Se der errado</b>' + esc(o.erro.acontece + " " + o.erro.porque + " " + o.erro.conserta) + '</div><div class="tr-g"><b>Onde mais serve</b>' + esc(o.serve) + "</div>",
      [["trN", proxNome()]]);
    $("trPl").remove(); liga("trN", avanca); try { $("trN").focus({ preventScroll: true }); } catch (e) {}
  }

  // ---------------------------------------------------------------- 4 · DECIDIR
  function situacao() {
    var s = IT[k].o, Q = s.decidir, I = info[s.id] = info[s.id] || {}; delete I.pulou;
    async function escolhe() {
      tela(null, fala("pensativo", Q.pergunta, s.pede), [["trA", Q.escolhas[0].rotulo, "sec"], ["trC", Q.escolhas[1].rotulo, "sec"]]);
      if (!(await comExcel(function () { return monta(D, s.planilha); }, escolhe))) return;
      ["trA", "trC"].forEach(function (id, i) { var b = $(id); if (!b) return; b.disabled = false; b.onclick = async function () {
        var e = Q.escolhas[i]; if (I.certa == null) { I.certa = !!e.certa; I.escolha = e.rotulo; }
        PALCO.som(e.certa ? "ok" : "erro"); b.classList.add(e.certa ? "certo" : "errado");
        if (e.certa) { executa(e.diz); return; }
        // a escolha errada também acontece na planilha
        if (!(await comExcel(function () { return e.faz && e.faz.length ? faz(s.planilha, e.faz, { aba: s.planilha.aba }) : Promise.resolve(); }, escolhe))) return;
        recado(e.diz, "nao"); botoes([["trO", "Escolher de novo", "", escolhe]]);
      }; });
    }
    function executa(diz) {
      var P = prepara(s.planilha, s.passos, s.meta), aj = 0, i = 0;
      tela(null, fala("determinado", s.pede, diz, " ") + '<div class="tr-g" id="trPi" style="display:none"></div>', [], function () { executa(diz); });
      function pistas() {
        var q = $("trPi"), p = s.passos[Math.min(i, s.passos.length - 1)];
        if (aj) { q.style.display = ""; q.innerHTML = "<b>" + esc(semRodape(p.pede)) + "</b>" + (aj > 1 ? '<div class="tr-k" style="margin-top:8px">' + teclasHTML(p.teclas, "tudo") + "</div>" : ""); } else q.style.display = "none";
        botoes(aj < 2 ? [["trH", aj ? "Mostrar as teclas" : "Quero uma pista", "sec", function () { aj++; pistas(); foca(); }]] : []);
      }
      pratica(P, { refaz: function () { executa(diz); },
        aoPasso: function (f) { i = f + 1; if (aj) { aj = 0; pistas(); } },
        aoFim: function () { var n = I.certa ? 2 : 1; notas[k] = Math.max(notas[k] || 0, n); I.nota = notas[k]; vis[k] = true; salva(); PALCO.som("fim"); fechaS(n); },
        aoErro: function (t) { recado(t, "nao"); }, aoParar: function (q) { recado(semRodape(s.passos[q].pede)); }, aoMexer: function () { recado(""); } }).then(function (ok) { if (ok) pistas(); });
    }
    function fechaS(n) {
      var usou = D.comandos.filter(function (o) { return s.comandos.indexOf(o.id) >= 0; });
      tela(null, fala(n === 2 ? "comemorando" : "joinha", "Situação resolvida.", null, fraseFinal(s)) + estHTML(n, 2) + (n < 2 ? '<p class="tr-s dep">A segunda estrela vem de acertar a escolha de primeira.</p>' : "") +
        usou.map(function (o) { return '<div class="tr-g"><b>' + esc(o.nome) + "</b>" + esc(o.regra) + "</div>"; }).join(""), [["trN", proxNome()]]);
      $("trPl").remove(); liga("trN", avanca); try { $("trN").focus({ preventScroll: true }); } catch (e) {}
    }
    escolhe();
  }

  // ---------------------------------------------------------------- resumo na pasta do aluno e fim da etapa
  function atalho(o) { var A = [o.atalho.teclas].concat(o.atalho.variacoes || []); return A.map(function (L) { return L.map(function (x) { return x.join(" + "); }).join(", "); }).join("   ou   "); }
  async function resumo() {
    var pos = D.comandos.map(function (o) { return o.id; }), ult = 0, NOME = "RESUMO DO TREINO" + SUF;
    IT.forEach(function (x, i) { if (x.cmd && vis[i]) ult = Math.max(ult, pos.indexOf(x.o.id) + 1); });
    var L = D.comandos.slice(0, ult); if (!L.length) return;
    await Excel.run(async function (ctx) {
      var W = ctx.workbook.worksheets, v = W.getItemOrNullObject(NOME); await ctx.sync();
      var ws = v.isNullObject ? W.add(NOME) : v; if (!v.isNullObject) ws.getRange("A1:F40").clear();
      ws.showGridlines = false;
      ws.getRange("B2").values = [["Encontro " + cfg.cod + " · o seu resumo dos comandos"]]; ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
      ws.getRange("B4:E4").values = [["COMANDO", "COMO FAZER", "A REGRA", "ONDE MAIS SERVE"]]; PAPEL.cabecalho(ws.getRange("B4:E4"));
      var g = ws.getRange("B5:E" + (4 + L.length)); g.values = L.map(function (o) { return [o.nome, atalho(o), o.regra, o.serve]; });
      g.format.wrapText = true; g.format.rowHeight = 38; g.format.verticalAlignment = "Center"; ws.getRange("B5:B" + (4 + L.length)).format.font.bold = true;
      [["A:A", 14], ["B:B", 170], ["C:C", 230], ["D:D", 290], ["E:E", 290]].forEach(function (x) { ws.getRange(x[0]).format.columnWidth = x[1]; });
      ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
      await ctx.sync();
    });
  }
  async function limpa() { // no fim, só o resumo fica na pasta
    await Excel.run(async function (ctx) {
      var W = ctx.workbook.worksheets; W.load("items/name"); await ctx.sync();
      var nossas = nomesDe(D), r = W.getItemOrNullObject("RESUMO DO TREINO" + SUF); await ctx.sync(); if (r.isNullObject) return;
      r.activate(); r.getRange("A1").select(); W.items.forEach(function (w) { if (nossas.indexOf(w.name) >= 0) w.delete(); }); await ctx.sync();
    });
  }
  async function fim() {
    PALCO.paraTudo(); vez++; guarda(CH, null); PALCO.som("fim");
    var t = tempo(), est = pontos() ? estrelas() : cfg.maximo === 3 ? 1 : 0, feitos = IT.filter(function (x, i) { return notas[i] != null; }).length, faltou = IT.filter(function (x, i) { return notas[i] == null && x.cmd; });
    var semAjuda = IT.filter(function (x) { return x.cmd && info[x.o.id] && info[x.o.id].nota === 3; }).length, prim = IT.filter(function (x) { return !x.cmd && info[x.o.id] && info[x.o.id].certa; }).length;
    R.innerHTML = PALCO.topo(cfg.titulo) + '<div class="tr-cx entra">' + fala(feitos === IT.length ? "comemorando" : "joinha", feitos === IT.length ? "Treino completo!" : "Treino encerrado.", null, "Seu resumo está na aba RESUMO DO TREINO" + SUF + ". Salve a pasta para consultar depois.") +
      '<div class="placar" style="margin-top:16px"><div><b>' + semAjuda + "/" + NC + "</b><small>SEM PISTA</small></div><div><b>" + prim + "/" + NS + "</b><small>ESCOLHAS DE PRIMEIRA</small></div><div><b>" + est + "/" + cfg.maximo + "</b><small>ESTRELAS</small></div></div>" +
      (faltou.length ? '<div class="tr-g"><b>Para treinar outra vez</b>' + esc(faltou.map(function (x) { return x.o.nome; }).join(" · ")) + "</div>" : "") +
      '<div class="msg" id="m">Gravando...</div><div class="tr-b"><button id="btV">Voltar à aula</button></div></div>';
    PALCO.ligaSair(); $("btV").onclick = PALCO.voltar;
    var ok = await PALCO.registra(c, cfg.etapa, { concluida: true, estrelas: est, tempo_s: Math.round(t), detalhes: { treino: 1, itens: info } });
    if ($("m")) { $("m").className = "msg " + (ok ? "ok" : "erro"); $("m").textContent = ok ? "Gravado! Agora " + cfg.proxima + " está liberada." : "Guardado para enviar depois."; }
    try { await resumo(); await limpa(); } catch (e) {}
  }

  // ---------------------------------------------------------------- entrada
  function entrada() {
    var ck = pega(CH), volta = ck && ck.v === 1 && ck.vis && ck.vis.some(function (x) { return x; }) && ck.notas.length === IT.length;
    R.innerHTML = PALCO.topo(cfg.titulo) + '<div class="tr-cx entra">' + (volta ? fala("acenando", "Você parou em " + (IT[ck.k].cmd ? IT[ck.k].o.nome : "uma situação") + ".", null, "Quer continuar de onde parou?") :
      fala("acenando", NC + " comandos, um de cada vez.", null, "Você vê o comando na planilha, faz junto e depois faz sozinho. No fim de cada bloco vem uma situação, e quem escolhe o comando é você.") +
      BL.map(function (b) { return '<div class="tr-g" style="border-color:var(--ouro)"><b>' + esc(b.titulo) + "</b>" + esc(b.meta) + "</div>"; }).join("")) +
      '<div class="tr-b">' + (volta ? '<button class="sec" id="trZ">Recomeçar</button><button id="trG">Continuar</button>' : '<button id="trG">Começar</button>') + "</div></div>" +
      '<div class="tr-l"><a id="trV" role="button" tabindex="0">Voltar</a></div>';
    PALCO.ligaSair(); liga("trV", PALCO.voltar);
    liga("trZ", function () { guarda(CH, null); t0 = performance.now(); abre(); });
    liga("trG", function () { t0 = performance.now(); if (volta) { k = ck.k; notas = ck.notas; vis = ck.vis; info = ck.info || {}; seg = ck.seg || 0; } abre(); });
  }
  entrada();
}
