// PALCO EXCEL · TREINO DE COMANDOS (ver · fazer junto · fazer sozinho · decidir)
// Lê um roteiro (plataforma/roteiros/eNN.json, formato palco-treino/2) e conduz o aluno no Excel de verdade:
//   Ver      o aluno dá um palpite, e o PALCO faz o comando na planilha, um passo por toque (nunca por tempo)
//   Junto    o aluno faz; a ajuda some: tecla inteira, meia tecla, nenhuma
//   Sozinho  outra planilha, sem teclas; duas pistas, só se pedir
//   Decidir  no fim do bloco, uma situação: primeiro escolher o comando, depois executar
// Vale para todos os encontros: o que muda de um para outro está no roteiro, nunca aqui.
// O roteiro usa endereços fixos (B5, C5:C8...), então cada exercício ganha abas próprias, refeitas do zero, com o nome do roteiro + " E06".
// Fórmulas do roteiro vão em inglês (vale em qualquer idioma do Excel). Cada passo traz "c", a lista de condições que a planilha precisa cumprir,
// e "erros", como ela fica quando o aluno erra de um jeito conhecido. O que o Excel não deixa um suplemento ver (macro, controle, Power Query,
// PDF) vem com k:"cego": aí o painel pergunta ao aluno, e diz que está perguntando.
// Este módulo não mexe no motor.js. A etapa continua com o mesmo id e o mesmo máximo de estrelas (cfg.maximo): a nota da turma e o XP não mudam.
//   PALCO.treino(c, { cod, etapa, roteiro, blocos, titulo, maximo, proxima })
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
var RAIZ = "https://gustavotatin.github.io/palco-excel/plataforma/";
var ULT_LIN = 1048576, roteiros = {};

// ------------------------------------------------------------------ endereços e textos
function rc(a) { var m = /^([A-Z]{1,3})(\d+)$/.exec(a), c = 0; if (!m) return [0, 0]; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function letra(c) { var s = ""; while (c > 0) { var r = (c - 1) % 26; s = String.fromCharCode(65 + r) + s; c = Math.floor((c - 1) / 26); } return s; }
function faixa(a) { var p = String(a).split(":"), i = rc(p[0]), f = rc(p[1] || p[0]); return { l1: i[0], c1: i[1], l2: f[0], c2: f[1] }; }
function celulas(a) { var q = faixa(a), L = []; for (var l = q.l1; l <= q.l2; l++) for (var c = q.c1; c <= q.c2; c++) L.push(letra(c) + l); return L; }
function limpaEnd(a) { // "'JAN E01'!$B$5" → { aba, end }
  a = String(a); var i = a.lastIndexOf("!"), end = a.slice(i + 1).replace(/\$/g, "");
  if (/^1:1048576$/.test(end) || /^A:XFD$/.test(end)) end = "A1:XFD1048576";
  return { aba: a.slice(0, Math.max(i, 0)).replace(/^'(.*)'$/, "$1").replace(/''/g, "'"), end: end };
}
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
var ERROS = { "#VALOR!": "#VALUE!", "#NOME?": "#NAME?", "#N/D": "#N/A", "#NÚM!": "#NUM!", "#NULO!": "#NULL!", "#DESPEJAR!": "#SPILL!", "#CÁLC!": "#CALC!", "#DESPEJO!": "#SPILL!" };
var ERROPT = { "#VALUE!": "#VALOR!", "#NAME?": "#NOME?", "#N/A": "#N/D", "#NUM!": "#NÚM!", "#NULL!": "#NULO!", "#SPILL!": "#DESPEJAR!", "#CALC!": "#CÁLC!", "#REF!": "#REF!", "#DIV/0!": "#DIV/0!" };
function eErro(v) { return typeof v === "string" && !!ERROPT[ERROS[v] || v]; }
function igual(a, b) { if (typeof b === "number") return typeof a === "number" && Math.abs(a - b) < 1e-6; if (typeof b === "boolean") return a === b; return sa(ERROS[a] || a) === sa(ERROS[b] || b) || rotuloD(a) !== null && rotuloD(a) === rotuloD(b); }
// rótulos que a tabela dinâmica escreve sozinha, em português ou em inglês
function rotuloD(t) { t = sa(t); var F = { "rotulos de linha": "row labels", "rotulos de coluna": "column labels", "total geral": "grand total", "(tudo)": "(all)" }; if (F[t]) return F[t]; if (/^(row labels|column labels|grand total|\(all\))$/.test(t)) return t;
  var m = /^(soma|sum|media|average|contagem|count|max\.?|maximo|min\.?|minimo) (?:de|of) (.*)$/.exec(t); return m ? { soma: "s", sum: "s", media: "m", average: "m", contagem: "c", count: "c" }[m[1]] || m[1].slice(0, 3) ? ({ soma: "s", sum: "s", media: "m", average: "m", contagem: "c", count: "c" }[m[1]] || m[1].slice(0, 3)) + "|" + m[2] : null : null; }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" ? v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : typeof v === "boolean" ? (v ? "VERDADEIRO" : "FALSO") : ERROPT[v] || String(v); }
// no celular o texto traz os números do rodapé; aqui o rodapé do Excel está à vista, e ler é tarefa do aluno
function semRodape(t) { return String(t).replace(/^(Rodapé: )?(Média|Contagem|Soma|Mínimo|Máximo)\b[^?]*\. (?=[A-ZÀ-Ú][^.?]*\?$)/, "Leia o rodapé do Excel. "); }
function suporta(v) { try { return Office.context.requirements.isSetSupported("ExcelApi", v); } catch (e) { return false; } }
function suportaJanela() { return !!TEM.janela; }
// uma versão pode dizer que tem um recurso e não ter (a planilha do celular diz sim para tudo): na dúvida, experimenta uma vez
var TEM = {};
async function sonda() {
  TEM = {}; var d = false; try { d = Office.context.requirements.isSetSupported("ExcelApiDesktop", "1.1"); } catch (e) {}
  if (d) TEM.janela = await tenta(async function (ctx) { var j = ctx.workbook.application.activeWindow; j.load("showFormulas"); await ctx.sync(); if (typeof j.showFormulas !== "boolean") throw new Error("sem janela"); });
  if (suporta("1.18")) TEM.caixa = await tenta(async function (ctx) { var g = ctx.workbook.getActiveCell(); g.load("control"); await ctx.sync(); if (!("control" in g)) throw new Error("sem caixa"); });
}

// ------------------------------------------------------------------ roteiro
function carrega(cfg) {
  if (roteiros[cfg.roteiro]) return Promise.resolve(roteiros[cfg.roteiro]);
  return fetch(RAIZ + "roteiros/" + cfg.roteiro + "?v=" + Date.now()).then(function (r) { if (!r.ok) throw new Error("roteiro " + r.status); return r.text(); }).then(function (t) { var D = JSON.parse(datas(t)); roteiros[cfg.roteiro] = D; return D; });
}

// ------------------------------------------------------------------ nomes das abas
var SUF = " E01"; // sufixo das abas do treino (muda com o encontro)
function real(n) { return n + SUF; }
function semSuf(n) { return String(n).split(SUF).join(""); }
function provisoria(n) { return /^(Planilha|Plan|Sheet|Folha)\d+$/i.test(n); }
function resumoNome() { return "RESUMO DO TREINO" + SUF; }
var alheias = null, chaveAbas = ""; // abas que já estavam na pasta: o treino nunca apaga nem conta com elas
function daCasa(n) { return n !== resumoNome() && (n.indexOf(SUF) >= 0 || /^~\d+ E\d\d$/.test(n)); }
var nomesA = []; // nomes definidos que o aluno já tinha
function guardaAlheias() { guarda(chaveAbas, { abas: alheias, nomes: nomesA }); }
function anotaAlheias(nomes, definidos) {
  if (!alheias) { var g = pega(chaveAbas); if (g && g.abas) { alheias = g.abas; nomesA = g.nomes || []; } }
  if (!alheias) { alheias = nomes.filter(function (n) { return !daCasa(n); }); nomesA = definidos.map(sa); guardaAlheias(); }
}
function nossa(n) { return daCasa(n) || (n !== resumoNome() && !!alheias && alheias.indexOf(n) < 0); }
// nome de verdade de uma aba do roteiro: com o sufixo, sem ele (o aluno renomeou) ou a "Planilha7" que ele acabou de criar
function acha(nomes, aba) {
  if (nomes.indexOf(real(aba)) >= 0) return real(aba);
  var L = nomes.filter(function (n) { return nossa(n) && (sa(semSuf(n)) === sa(aba) || (provisoria(aba) && provisoria(n))); });
  return L[0] || null;
}
function amigo(t) { var e = new Error(t); e.amigo = t; return e; }

// ------------------------------------------------------------------ aparência: como o roteiro chama e como o Excel guarda
var FUNDO = { amarelo: "#FFFF00", verde: "#92D050", azul: "#9DC3E6", vermelho: "#FFC7CE", laranja: "#FFC000", cinza: "#D9D9D9", roxo: "#CDB5E8" };
var FONTE = { branco: "#FFFFFF", preto: "#000000", vermelho: "#C00000", verde: "#00803C", azul: "#0055A5", amarelo: "#FFD700", laranja: "#E36C09", cinza: "#7F7F7F" };
function corDe(h) { // "#FFF2CC" → "amarelo" (qualquer tom que o aluno escolher serve)
  if (h == null || h === "") return null;
  var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h); if (!m) return null;
  var r = parseInt(m[1], 16) / 255, g = parseInt(m[2], 16) / 255, b = parseInt(m[3], 16) / 255, x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, H = 0;
  if (n > 0.985) return "branco"; if (x < 0.12) return "preto"; if (d < 0.07) return "cinza";
  H = (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  return H < 16 || H >= 335 ? "vermelho" : H < 43 ? "laranja" : H < 70 ? "amarelo" : H < 172 ? "verde" : H < 255 ? "azul" : "roxo";
}
function corServe(h, quer) { var c = corDe(h); return quer === "laranja" ? c === "laranja" : quer === "amarelo" ? c === "amarelo" || /^#FFC000$/i.test(h) : c === quer; }
var LADOS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];
function ladosDe(em) { var q = faixa(em); return LADOS.filter(function (b) { return b === "InsideHorizontal" ? q.l2 > q.l1 : b === "InsideVertical" ? q.c2 > q.c1 : true; }); }
var ALINHA = { centro: "Center", centroSelecao: "CenterAcrossSelection", esquerda: "Left", direita: "Right" };
// põe um estilo do roteiro; "tudo" também tira o que não está nele
function estilo(g, s, tudo, em) {
  var f = g.format;
  [["negrito", "bold"], ["italico", "italic"], ["tachado", "strikethrough"]].forEach(function (p) { if (s[p[0]]) f.font[p[1]] = true; else if (tudo) f.font[p[1]] = false; });
  if (s.sublinhado) f.font.underline = "Single"; else if (tudo) f.font.underline = "None";
  if (s.tamanho) f.font.size = s.tamanho;
  if (s.cor) f.font.color = FONTE[s.cor] || "#000000"; else if (tudo) f.font.color = "#000000";
  if (s.fundo && s.fundo !== "branco") f.fill.color = FUNDO[s.fundo] || "#D9D9D9"; else if (tudo) f.fill.clear();
  if (s.alinha) f.horizontalAlignment = ALINHA[s.alinha] || "General"; else if (tudo) f.horizontalAlignment = "General";
  if (s.quebra) f.wrapText = true; else if (tudo) f.wrapText = false;
  if (s.gira) f.textOrientation = s.gira; else if (tudo) f.textOrientation = 0;
  if (s.borda) ladosDe(em).forEach(function (b) { var x = f.borders.getItem(b); x.style = "Continuous"; x.color = "#000000"; });
  if (s.livre) f.protection.locked = false;
}
var PAPEL = {
  cabecalho: function (g) { g.format.fill.color = "#001838"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; },
  destaque: function (g) { g.format.fill.color = "#FFE14D"; g.format.font.bold = true; },
  chegada: function (g) { g.format.fill.color = "#F0B84A"; g.format.font.bold = true; },
  alvo: function (g) { g.format.fill.color = "#FFF1C9"; g.format.font.bold = true; },
  resposta: function (g) { g.format.fill.color = "#FFF8E6"; g.format.font.bold = true;
    ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; }); }
};

// ------------------------------------------------------------------ planilha: montar
function conta(em, k) { var q = faixa(em), n = 0, V = []; for (var l = q.l1; l <= q.l2; l++) { var ln = []; for (var c = q.c1; c <= q.c2; c++, n++) ln.push(k.inicio + (n * k.passo) % k.modulo); V.push(ln); } return V; }
// datas contadas a partir de hoje: "{hoje#+3}" é o número de série de daqui a 3 dias, {hoje-1} é ontem por extenso
function datas(t) {
  var h = hojeSerial(); function s(n) { var d = new Date((h + (+n || 0) - 25569) * 864e5); return ("0" + d.getUTCDate()).slice(-2) + "/" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "/" + d.getUTCFullYear(); }
  return t.replace(/"\{hoje#([+-]\d+)?\}"/g, function (m, n) { return h + (+n || 0); }).replace(/\{hoje#([+-]\d+)?\}/g, function (m, n) { return h + (+n || 0); }).replace(/\{hoje([+-]\d+)?\}/g, function (m, n) { return s(n); });
}
function hojeSerial() { var d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1899, 11, 30)) / 864e5); }
function preencheAba(ws, a) {
  var larg = {};
  function mede(em, V) { var q = faixa(em); V.forEach(function (ln) { ln.forEach(function (v, j) { var t = String(v == null ? "" : v).replace(/^'/, "").length; larg[q.c1 + j] = Math.max(larg[q.c1 + j] || 0, t); }); }); }
  (a.val || []).forEach(function (x) { var V = x[1] || conta(x[0], x[2]); ws.getRange(x[0]).values = V; mede(x[0], V); });
  (a.f || []).forEach(function (x) { mede(x[0], [[0]]); larg[faixa(x[0]).c1] = Math.max(9, larg[faixa(x[0]).c1]); });
  Object.keys(a.papeis || {}).forEach(function (e) { PAPEL[a.papeis[e]](ws.getRange(e)); });
  (a.fmt || []).forEach(function (f) { f.em.forEach(function (e) { var g = ws.getRange(e), q = faixa(e); if (f.nf) { g.numberFormat = matriz(e, f.nf); for (var c = q.c1; c <= q.c2; c++) larg[c] = Math.max(larg[c] || 0, /m{3}|d{3}/.test(f.nf) ? 30 : 10); } if (f.s) estilo(g, f.s, false, e); }); });
  Object.keys(larg).forEach(function (c) { if (larg[c] > 6 && (a.pad || []).indexOf(letra(+c)) < 0) ws.getRange(letra(+c) + ":" + letra(+c)).format.columnWidth = Math.min(200, larg[c] * 7 + 14); });
  (a.est || []).forEach(function (c) { ws.getRange(c + ":" + c).format.columnWidth = 24; });
}
function matriz(em, v) { return celulas(em).reduce(function (M, x, i) { var q = faixa(em), n = q.c2 - q.c1 + 1; if (i % n === 0) M.push([]); M[M.length - 1].push(v); return M; }, []); }
// monta a planilha de um exercício em abas novas (assim o Ctrl+End não lembra do exercício anterior) e apaga as antigas
async function monta(D, pl, ouve) {
  await destrava();
  await Excel.run(async function (ctx) {
    var W = ctx.workbook.worksheets, TB = ctx.workbook.tables, NM = ctx.workbook.names; W.load("items/name"); NM.load("items/name"); await ctx.sync();
    var nomes = W.items.map(function (w) { return w.name; }), n = 0; anotaAlheias(nomes, NM.items.map(function (x) { return x.name; }));
    // vazias que o aluno criou e abas que o exercício mandou criar (o resto que ele criou por conta própria fica)
    var duv = W.items.filter(function (w) { return !daCasa(w.name) && nossa(w.name); }).map(function (w) { var u = w.getUsedRangeOrNullObject(true), t = w.tables; u.load("address"); t.load("items/name"); return { w: w, u: u, t: t }; });
    if (duv.length) await ctx.sync();
    var velhas = W.items.filter(function (w) { return daCasa(w.name); });
    duv.forEach(function (x) { if (x.u.isNullObject || (D.abas || []).some(function (a) { return sa(a) === sa(semSuf(x.w.name)); }) || x.t.items.some(function (t) { return daConsulta(D, t.name); })) velhas.push(x.w); else { alheias.push(x.w.name); guardaAlheias(); } });
    // nome provisório até as antigas saírem (as abas novas vêm primeiro porque a pasta não pode ficar sem nenhuma)
    var novas = pl.abas.map(function (a) { do n++; while (nomes.indexOf("~" + n + SUF) >= 0); var w = W.add("~" + n + SUF); preencheAba(w, a); return w; });
    var pr = novas[pl.abas.map(function (a) { return a.nome; }).indexOf(pl.aba)];
    pr.activate(); await ctx.sync();
    velhas.forEach(function (w) { w.delete(); }); await ctx.sync();
    novas.forEach(function (w, k) { w.name = real(pl.abas[k].nome); }); await ctx.sync();
    // nomes definidos que sobraram do exercício anterior
    if (D.nomes) {
      NM.load("items/name,items/formula"); await ctx.sync();
      NM.items.forEach(function (x) { if (D.nomes.some(function (y) { return sa(y) === sa(x.name); }) && (/#REF!/.test(x.formula) || String(x.formula).indexOf(SUF) >= 0 || nomesA.indexOf(sa(x.name)) < 0)) x.delete(); }); await ctx.sync();
    }
    var tabs = []; pl.abas.forEach(function (a, i) { (a.tab || []).forEach(function (t) { tabs.push([novas[i], t]); }); });
    if (tabs.length) {
      TB.load("items/name"); await ctx.sync();
      tabs.forEach(function (x) { if (TB.items.some(function (t) { return sa(t.name) === sa(x[1].nome); })) throw amigo("Esta pasta já tem uma tabela chamada " + x[1].nome + ", e o exercício usa esse nome. Abra uma pasta de trabalho nova para treinar."); });
      tabs.forEach(function (x) { poeTabela(x[0], x[1]); }); await ctx.sync();
    }
    if (pl.nomes) { try { pl.nomes.forEach(function (x) { NM.add(x[0], x[1]); }); await ctx.sync(); } catch (e) { throw amigo("Esta pasta já tem um nome igual ao do exercício (" + pl.nomes.map(function (x) { return x[0]; }).join(", ") + "). Abra uma pasta de trabalho nova para treinar."); } }
    var tem = false;
    pl.abas.forEach(function (a, i) { (a.f || []).forEach(function (x) { novas[i].getRange(x[0]).formulas = [[x[1]]]; tem = true; }); });
    if (tem) await ctx.sync();
    for (var i = 0; i < pl.abas.length; i++) await poeResto(ctx, novas[i], pl.abas[i]);
    pr.activate(); pr.getRange("A1").select(); await ctx.sync(); // começa com o alto da planilha à vista
    seleciona(pr, pl.selecao || pl.cursor); await ctx.sync();
    if (ouve) try { // por onde o cursor passou entre uma conferência e outra (Ctrl+End seguido de Ctrl+Home, por exemplo)
      novas.forEach(function (w, k) { w.onSelectionChanged.add(function (ev) { ouve(pl.abas[k].nome, limpaEnd(ev.address).end); return Promise.resolve(); }); });
      await ctx.sync();
    } catch (e) {}
  });
  for (var i = 0; i < pl.abas.length; i++) await poeExtras(real(pl.abas[i].nome), pl.abas[i], pl.abas[i]);
  if (pl.abas.some(function (a) { return a.graf || a.seg || a.din; })) await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItem(real(pl.aba)); w.activate(); seleciona(w, pl.selecao || pl.cursor); await ctx.sync(); });
  for (i = 0; i < pl.abas.length; i++) if (pl.abas[i].prot) await protege(real(pl.abas[i].nome), true);
}
function seleciona(ws, sel) { var L = [].concat(sel); if (L.length > 1 && typeof ws.getRanges === "function") ws.getRanges(L.join(",")).select(); else ws.getRange(L[0]).select(); }
// o aluno pode ter protegido a pasta ou a aba num exercício (sem senha): tira antes de montar o próximo
async function destrava() {
  var trancada = false;
  await Excel.run(async function (ctx) { var p = ctx.workbook.protection; p.load("protected"); await ctx.sync(); if (p.protected) { trancada = true; p.unprotect(); await ctx.sync(); } }).catch(function (e) { if (trancada) throw amigo("A pasta está protegida com senha. Em Revisão › Proteger Pasta de Trabalho, tire a proteção."); });
}
async function protege(nome, sim) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItem(nome); w.protection.load("protected"); await ctx.sync(); if (w.protection.protected === sim) return; if (sim) w.protection.protect({ allowAutoFilter: true, selectionMode: "Normal" }); else w.protection.unprotect(); await ctx.sync(); }); }
function daConsulta(D, n) { return (D.consultas || []).some(function (q) { return sa(n).replace(/(_+\d+)+$/, "") === sa(q); }); }
function poeTabela(ws, t) { var x = ws.tables.add(ws.getRange(t.em), true); x.name = t.nome; if (t.totais) x.showTotals = true; return x; }
async function poeResto(ctx, ws, a) {
  if (a.grade === false) ws.showGridlines = false;
  (a.mesclas || []).forEach(function (m) { ws.getRange(m).merge(false); });
  if (a.congela) congela(ws, a.congela);
  await ctx.sync();
  if (a.filtro) { ws.autoFilter.apply(ws.getRange(a.filtro)); await ctx.sync(); }
  if ((a.lin || []).length) await escondeLinhas(ctx, ws, a.lin, a.filtro || ((a.tab || [])[0] || {}).em, (a.tab || [])[0]);
  (a.col || []).forEach(function (c) { ws.getRange(c + ":" + c).columnHidden = true; });
  await ctx.sync();
}
function congela(ws, e) { ws.freezePanes.unfreeze(); if (!e) return; var p = rc(e); if (p[1] === 1) ws.freezePanes.freezeRows(p[0] - 1); else if (p[0] === 1) ws.freezePanes.freezeColumns(p[1] - 1); else ws.freezePanes.freezeAt(ws.getRange("A1:" + letra(p[1] - 1) + (p[0] - 1))); }
// linhas que o filtro escondeu: acha a coluna que explica o corte e filtra de verdade (o funil aparece); sem coluna, só oculta
async function escondeLinhas(ctx, ws, lin, em, tab) {
  if (em) {
    var q = faixa(em), g = ws.getRange(em); g.load("text"); await ctx.sync();
    var T = g.text.slice(1), some = function (i) { return lin.indexOf(q.l1 + 1 + i) >= 0; }, dentro = lin.every(function (l) { return l > q.l1 && l <= q.l2; });
    for (var c = 0; dentro && c <= q.c2 - q.c1; c++) {
      var fica = {}, sai = {}; T.forEach(function (ln, i) { (some(i) ? sai : fica)[ln[c]] = 1; });
      if (!Object.keys(fica).length || Object.keys(sai).some(function (v) { return fica[v]; })) continue;
      try { var crit = { filterOn: "Values", values: Object.keys(fica) }; if (tab) ws.tables.getItem(tab.nome).columns.getItemAt(c).filter.apply(crit); else ws.autoFilter.apply(g, c, crit); await ctx.sync(); } catch (e) { break; }
      var L = lin.map(function (l) { var r = ws.getRange(l + ":" + l); r.load("rowHidden"); return r; }); await ctx.sync();
      if (L.every(function (r) { return r.rowHidden === true; })) return;
      break;
    }
  }
  lin.forEach(function (l) { ws.getRange(l + ":" + l).rowHidden = true; });
}

// ------------------------------------------------------------------ recursos do Excel que podem faltar numa versão: cada um na sua vez, para um não derrubar o outro
async function tenta(f) { try { await Excel.run(f); return true; } catch (e) { return false; } }
var TIPOG = { colunas: "ColumnClustered", colunasEmpilhadas: "ColumnStacked", barras: "BarClustered", linhas: "LineMarkers", pizza: "Pie", rosca: "Doughnut", dispersao: "XYScatter", area: "Area", combinado: "ColumnClustered", cascata: "Waterfall", funil: "Funnel", arvore: "Treemap", histograma: "Histogram", pareto: "Pareto", radar: "Radar", caixa: "Boxwhisker" };
var INTEIRO = /^(cascata|funil|arvore|histograma|pareto|caixa)$/; // estes o Excel monta do intervalo todo, sem escolher série
function extremos(L) { var q = L.map(faixa), a = q[0]; q.forEach(function (x) { a = { l1: Math.min(a.l1, x.l1), c1: Math.min(a.c1, x.c1), l2: Math.max(a.l2, x.l2), c2: Math.max(a.c2, x.c2) }; }); return letra(a.c1) + a.l1 + ":" + letra(a.c2) + a.l2; }
async function poeGrafico(nome, g) {
  await tenta(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(nome), v = ws.charts.getItemOrNullObject("TREINO " + g.id); await ctx.sync(); if (!v.isNullObject) { v.delete(); await ctx.sync(); }
    var S = g.series, tipo = TIPOG[g.tipo]; if (g.tipo === "area" && g.empilhada) tipo = "AreaStacked";
    var junto = g.rotulosEm && g.tipo !== "combinado" && !(g.rotulos || []).some(function (r) { return typeof r === "number"; }) && S.every(function (s, i) { var r = faixa(g.rotulosEm), q = faixa(s.em); return s.nomeEm && q.l1 === r.l1 && q.l2 === r.l2 && q.c1 === r.c1 + 1 + i && rc(s.nomeEm)[0] === q.l1 - 1; });
    var fonte = extremos([].concat.apply([], S.map(function (s) { return [s.nomeEm || s.em, s.em]; })).concat(g.rotulosEm ? [g.rotulosEm] : [])), simples = INTEIRO.test(g.tipo) || g.dinamica || junto; if (junto) { var o = faixa(fonte); fonte = letra(o.c1) + (o.l1) + ":" + letra(o.c2) + o.l2; }
    if (g.dinamica) fonte = g.dinamica;
    var c = ws.charts.add(tipo, ws.getRange(simples ? fonte : S[0].em), "Columns"); c.name = "TREINO " + g.id;
    var l = g.lugar.split(":"); c.setPosition(l[0], l[1]); await ctx.sync();
    if (!simples) {
      c.series.load("items/name"); await ctx.sync(); c.series.items.slice().reverse().forEach(function (s) { s.delete(); }); await ctx.sync();
      S.forEach(function (s, i) {
        var x = c.series.add(s.nome || "Série " + (i + 1)); x.setValues(ws.getRange(s.em));
        if (s.xEm) x.setXAxisValues(ws.getRange(s.xEm)); else if (g.rotulosEm) x.setXAxisValues(ws.getRange(g.rotulosEm));
        if (g.tipo === "combinado" && i) x.chartType = "LineMarkers"; if ((g.secundario || []).indexOf(s.nome) >= 0) x.axisGroup = "Secondary";
        if (g.rotulosDados) x.hasDataLabels = true;
      });
      await ctx.sync();
    }
    if (simples && g.rotulosDados) { c.series.load("items/name"); await ctx.sync(); c.series.items.forEach(function (s) { s.hasDataLabels = true; }); }
    if (g.titulo) { c.title.visible = true; c.title.text = g.titulo; } else c.title.visible = false;
    c.legend.visible = S.length > 1 || g.tipo === "pizza"; await ctx.sync();
    if (g.minimo != null) c.axes.valueAxis.minimum = g.minimo; if (g.inverso) c.axes.categoryAxis.reversePlotOrder = true;
    await ctx.sync();
    if (g.largura) { var h = c.series.getItemAt(0); h.binOptions.type = "BinWidth"; h.binOptions.width = g.largura; await ctx.sync(); }
  });
}
function regraV(f) { // validação de dados do roteiro → regra do Excel
  if (f.tipo === "lista") return { list: { inCellDropDown: true, source: f.fEn } };
  if (f.tipo === "personalizado") return { custom: { formula: f.fEn } };
  var r = { formula1: f.de, operator: "Between" }; if (f.ate != null) r.formula2 = f.ate; else r.operator = "GreaterThanOrEqualTo";
  var o = {}; o[f.tipo === "inteiro" ? "wholeNumber" : f.tipo === "tamanho" ? "textLength" : f.tipo === "data" ? "date" : "decimal"] = r; return o;
}
var MARGEM = { estreita: [18, 54], normal: [50.4, 54], larga: [72, 72] };
function codPag(t) { return String(t).replace(/&\[Página\]/g, "&P").replace(/&\[Páginas\]/g, "&N").replace(/&\[Data\]/g, "&D").replace(/&\[Arquivo\]/g, "&F").replace(/&\[Guia\]/g, "&A"); }
async function poePagina(nome, p, antes) {
  await tenta(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(nome), L = ws.pageLayout; p = p || {}; antes = antes || {};
    if (p.orientacao || antes.orientacao) L.orientation = p.orientacao === "paisagem" ? "Landscape" : "Portrait";
    if (p.margens || antes.margens) { var m = MARGEM[p.margens] || MARGEM.normal; L.leftMargin = L.rightMargin = m[0]; L.topMargin = L.bottomMargin = m[1]; }
    if (p.centraH || antes.centraH) L.centerHorizontally = !!p.centraH; if (p.centraV || antes.centraV) L.centerVertically = !!p.centraV; if (p.pb || antes.pb) L.blackAndWhite = !!p.pb;
    if (p.largura || p.altura) { var z = {}; if (p.largura) z.horizontalFitToPages = p.largura; if (p.altura) z.verticalFitToPages = p.altura; L.zoom = z; }
    if (p.area) L.setPrintArea(p.area); if (p.titulos) L.setPrintTitleRows(p.titulos.replace(/(\d+)/g, "$$$1"));
    if (p.gradeImprime || antes.gradeImprime) L.printGridlines = !!p.gradeImprime; if (p.titulosImprime || antes.titulosImprime) L.printHeadings = !!p.titulosImprime;
    [["rodape", "Footer"], ["cabecalho", "Header"]].forEach(function (x) { var o = p[x[0]]; if (o) { var h = L.headersFooters.defaultForAllPages; if (o.centro) h["center" + x[1]] = codPag(o.centro); if (o.esq) h["left" + x[1]] = codPag(o.esq); if (o.dir) h["right" + x[1]] = codPag(o.dir); } });
    if (p.quebras || antes.quebras) { ws.horizontalPageBreaks.removePageBreaks(); (p.quebras || []).forEach(function (l) { ws.horizontalPageBreaks.add("A" + l); }); }
    await ctx.sync();
  });
}
// tabela dinâmica: tenta a de verdade; onde não dá, escreve o que ela mostraria
var RESUMO_D = { soma: "Sum", media: "Average", contagem: "Count", max: "Max", min: "Min" };
async function poeDinamica(nome, z, cd, refaz) {
  var deu = false; if (!suporta("1.8")) return false;
  if (refaz) deu = await tenta(async function (ctx) { var v = ctx.workbook.worksheets.getItem(nome).pivotTables.getItemOrNullObject("TREINO " + z.em); v.load("name"); await ctx.sync(); if (v.isNullObject) throw new Error("não há"); v.refresh(); await ctx.sync(); });
  else { await tenta(async function (ctx) { var v = ctx.workbook.worksheets.getItem(nome).pivotTables.getItemOrNullObject("TREINO " + z.em); v.load("name"); await ctx.sync(); if (!v.isNullObject) { v.delete(); await ctx.sync(); } });
  if (!z.grupos && !z.calculados) deu = await tenta(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(nome), id = "TREINO " + z.em;
    var P = ws.pivotTables.add(id, ctx.workbook.tables.getItem(z.tabela), ws.getRange(z.em)); P.load("name"); await ctx.sync(); if (typeof P.name !== "string") throw new Error("sem dinâmica");
    (z.linhas || []).forEach(function (c) { P.rowHierarchies.add(P.hierarchies.getItem(c)); }); (z.colunas || []).forEach(function (c) { P.columnHierarchies.add(P.hierarchies.getItem(c)); }); Object.keys(z.filtros || {}).forEach(function (c) { P.filterHierarchies.add(P.hierarchies.getItem(c)); });
    (z.valores || []).forEach(function (x) { var d = P.dataHierarchies.add(P.hierarchies.getItem(x.campo)); if (x.resumo && RESUMO_D[x.resumo]) d.summarizeBy = RESUMO_D[x.resumo]; if (x.como === "total") d.showAs = { calculation: "PercentOfGrandTotal" }; });
    await ctx.sync();
    for (var c in z.filtros || {}) if (z.filtros[c] != null) { P.filterHierarchies.getItem(c).fields.getItem(c).applyFilter({ manualFilter: { selectedItems: [].concat(z.filtros[c]).map(String) } }); await ctx.sync(); }
  }); }
  // confere se o Excel mostrou o mesmo que o roteiro; diferença (agrupar datas, campo calculado) volta para o desenho simples
  if (deu && cd) await tenta(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(nome), es = Object.keys(cd).filter(function (e) { return cd[e] && typeof cd[e].v === "number"; }), g = es.map(function (e) { var r = ws.getRange(e); r.load("values"); return r; }); await ctx.sync();
    deu = es.every(function (e, i) { return igual(g[i].values[0][0], cd[e].v); });
    if (!deu) { ws.pivotTables.getItem("TREINO " + z.em).delete(); await ctx.sync(); }
  });
  return deu;
}
// o que vem depois das células: condicional, validação, gráfico, segmentação, página. "d" traz só o que mudou; "a" é o estado de antes
async function poeExtras(nome, d, a) {
  var i, A = []; (d.fmt || []).forEach(function (f) { if (f.s && (f.s.nota || f.s.link || f.s.caixa)) f.em.forEach(function (e) { celulas(e).forEach(function (x) { A.push([x, f.s]); }); }); }); if (A.length) await poeAnexos(nome, A);
  if (d.cf) await tenta(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(nome); ws.getRange().conditionalFormats.clearAll();
    d.cf.forEach(function (f) {
      var L = ws.getRange(f.em).conditionalFormats, x;
      if (f.barra) { x = L.add("DataBar"); x.dataBar.positiveFormat.fillColor = "#63A0D8"; }
      else if (f.icones) { x = L.add("IconSet"); x.iconSet.style = "ThreeTrafficLights1"; }
      else if (f.escala) { x = L.add("ColorScale"); x.colorScale.criteria = { minimum: { type: "LowestValue", color: "#F8696B" }, midpoint: { type: "Percentile", formula: "50", color: "#FFEB84" }, maximum: { type: "HighestValue", color: "#63BE7B" } }; }
      else { var q;
        if (f.fEn) { x = L.add("Custom"); x.custom.rule.formula = f.fEn; q = x.custom.format; }
        else { x = L.add("CellValue"); var m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(f.criterio)); x.cellValue.rule = { formula1: "=" + m[2].replace(",", "."), operator: { "<": "LessThan", ">": "GreaterThan", "<=": "LessThanOrEqual", ">=": "GreaterThanOrEqual", "<>": "NotEqualTo" }[m[1]] || "EqualTo" }; q = x.cellValue.format; }
        var s = f.estilo || {}, C = { vermelho: ["#FFC7CE", "#9C0006"], verde: ["#C6EFCE", "#006100"], amarelo: ["#FFEB9C", "#9C5700"] }[s.fundo] || [FUNDO[s.fundo] || "#FFEB9C", FONTE[s.cor] || "#000000"]; q.fill.color = C[0]; q.font.color = C[1]; if (s.negrito) q.font.bold = true; }
    });
    await ctx.sync();
  });
  var V = d.valid || d.val; if (V && (d.valid || !Array.isArray((V[0] || [])))) await tenta(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(nome); V.forEach(function (f) { var v = ws.getRange(f.em).dataValidation; v.clear(); v.rule = regraV(f); }); await ctx.sync(); });
  if (d.din && a === d) for (i = 0; i < d.din.length; i++) if (!(await poeDinamica(nome, d.din[i], d.cd)) && d.cd) await Excel.run(async function (ctx) { poeCelulas(ctx.workbook.worksheets.getItem(nome), d.cd, true); await ctx.sync(); });
  if (d.graf) { if (!d.graf.length) await tenta(async function (ctx) { var L = ctx.workbook.worksheets.getItem(nome).charts; L.load("items/name"); await ctx.sync(); L.items.slice().forEach(function (c) { c.delete(); }); await ctx.sync(); }); for (i = 0; i < d.graf.length; i++) await poeGrafico(nome, d.graf[i]); }
  if (d.pag !== undefined) await poePagina(nome, d.pag, a && a !== d ? a.pag : null);
  if (d.seg) for (i = 0; i < d.seg.length; i++) await (async function (g) { await tenta(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(nome), id = "TREINO " + g.coluna, s = ws.slicers.getItemOrNullObject(id); s.load("name"); await ctx.sync();
    if (s.isNullObject) { s = ws.slicers.add(g.dinamica ? "TREINO " + g.dinamica : g.tabela, g.coluna, ws); s.name = id; s.caption = g.coluna; var r = ws.getRange(g.lugar); r.load("left,top,width"); await ctx.sync(); s.left = r.left; s.top = r.top; s.width = Math.max(110, r.width); s.height = 120; }
    if (g.so) s.selectItems([].concat(g.so)); else s.clearFilters(); await ctx.sync();
  }); })(d.seg[i]);
  if (d.mini) await tenta(async function (ctx) { // o suplemento não cria minigráfico: aqui vai um desenho com letras, só para mostrar a ideia
    var ws = ctx.workbook.worksheets.getItem(nome); for (var k = 0; k < d.mini.length; k++) { var m = d.mini[k], g = ws.getRange(m.de); g.load("values"); await ctx.sync();
      ws.getRange(m.em).values = g.values.map(function (l) { var x = Math.max.apply(null, l), n = Math.min.apply(null, l); return [l.map(function (v) { return "▁▂▃▄▅▆▇█".charAt(x === n ? 3 : Math.round((v - n) / (x - n) * 7)); }).join("")]; }); } await ctx.sync(); });
  if (d.vf !== undefined) await tenta(async function (ctx) { if (!suportaJanela()) return; ctx.workbook.application.activeWindow.showFormulas = !!d.vf; await ctx.sync(); });
}

// ------------------------------------------------------------------ planilha: fazer o que o roteiro diz que acontece; "onde" guarda o estado da vez
var TELA = 30; // linhas por tela no computador (no roteiro, a tela do celular tem 10)
function comeco(pl) { var o = { aba: pl.aba, abas: {} }; pl.abas.forEach(function (a) { o.abas[a.nome] = { tab: a.tab || [], filtro: a.filtro || null, prot: !!a.prot, din: a.din || [], ctrl: a.ctrl || [], mac: a.mac || [], pag: a.pag || null, seg: a.seg || [], mesclas: a.mesclas || [], est: a.est || [] }; }); return o; }
async function faz(pl, lista, onde) {
  for (var i = 0; i < (lista || []).length; i++) { var f = lista[i]; await fazUm(pl, f, onde); }
}
async function fazUm(pl, f, onde) {
  var ab = f.abas, S = function (n) { return onde.abas[n] = onde.abas[n] || { tab: [], filtro: null, prot: false, din: [], ctrl: [], mac: [], pag: null, seg: [], mesclas: [], est: [] }; };
  if (ab && !ab.cria || ab && ab.cria !== "Editor") await Excel.run(async function (ctx) {
    var W = ctx.workbook.worksheets, w;
    if (ab.cria) { w = W.add(real(ab.cria)); if (ab.antes) { var v = W.getItem(real(ab.antes)); v.load("position"); await ctx.sync(); w.position = v.position; } w.activate(); S(ab.cria); }
    if (ab.renomeia) { W.getItem(real(ab.renomeia[0])).name = real(ab.renomeia[1]); onde.abas[ab.renomeia[1]] = onde.abas[ab.renomeia[0]]; if (onde.aba === ab.renomeia[0]) onde.aba = ab.renomeia[1]; }
    if (ab.copia) { v = W.getItem(real(ab.copia[0])); w = ab.antes === undefined ? v.copy("After", v) : ab.antes ? v.copy("Before", W.getItem(real(ab.antes))) : v.copy("End"); await ctx.sync(); w.name = real(ab.copia[1]); w.activate(); onde.abas[ab.copia[1]] = Object.assign({}, S(ab.copia[0])); }
    if (ab.move) { W.load("items/name,items/position"); await ctx.sync(); var N = W.items.filter(function (x) { return nossa(x.name); }), alvo = N[Math.min(ab.move[1], N.length - 1)]; W.getItem(real(ab.move[0])).position = alvo.position; }
    if (ab.exclui) W.getItem(real(ab.exclui)).delete();
    await ctx.sync();
  });
  if (f.insere || f.exclui) await Excel.run(async function (ctx) { var o = f.insere || f.exclui, g = ctx.workbook.worksheets.getItem(real(o.aba)).getRange(o.em), col = /[A-Z]/.test(o.em); if (f.insere) g.insert(col ? "Right" : "Down"); else g.delete(col ? "Left" : "Up"); await ctx.sync(); });
  if (f.dif) {
    var D = f.dif, nomes = Object.keys(D).filter(function (n) { return n.charAt(0) !== "*" && n !== "Editor"; });
    if (D["*nomes"]) await Excel.run(async function (ctx) { D["*nomes"].poe.forEach(function (x) { ctx.workbook.names.add(x[0], x[1]); }); await ctx.sync(); });
    for (var k = 0; k < nomes.length; k++) await poeDif(nomes[k], D[nomes[k]], S(nomes[k]));
  }
  if (f.aba) onde.aba = f.aba;
  if ((f.aba || f.sel || f.rola) && onde.aba !== "Editor") {
    var alvo = [].concat(f.sel || []); if (f.rola) alvo = [esticaTela(pl, onde.aba, f.rola)];
    await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItem(real(onde.aba)); w.activate(); if (alvo.length) seleciona(w, alvo); await ctx.sync(); });
    if (f.rola && suportaJanela()) await tenta(async function (ctx) { var j = ctx.workbook.application.activeWindow; j.scrollRow = rc(alvo[0].split(":")[0])[0]; await ctx.sync(); }); // o Excel novo sabe rolar a janela; nos outros, selecionar a célula já traz a tela
  }
}
async function poeDif(aba, d, s) {
  var nome = real(aba), abre = s.prot, prot = d.prot !== undefined ? d.prot : s.prot, dinOK = false;
  if (abre) await protege(nome, false);
  if (d.din) { var ult = d.din[d.din.length - 1]; if (ult) dinOK = await poeDinamica(nome, ult, d.cd); s.din = d.din; } else if (d.cd && s.din.length) dinOK = await poeDinamica(nome, s.din[s.din.length - 1], d.cd, true);
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(nome), i;
    if (d.mesclas) s.mesclas.forEach(function (m) { ws.getRange(m).unmerge(); });
    if (d.tab) d.tab.forEach(function (t) {
      var v = s.tab.filter(function (x) { return x.nome === t.nome || x.em.split(":")[0] === t.em.split(":")[0]; })[0];
      if (!v) { poeTabela(ws, t); return; } var x = ws.tables.getItem(v.nome); if (v.nome !== t.nome) x.name = t.nome;
      if (v.em !== t.em && !(t.totais && !v.totais)) x.resize(ws.getRange(t.em)); if (!!v.totais !== !!t.totais) x.showTotals = !!t.totais;
    });
    if (d.tab) { s.tab.forEach(function (v) { if (!d.tab.some(function (t) { return x2(t, v); })) ws.tables.getItem(v.nome).convertToRange(); }); s.tab = d.tab; await ctx.sync(); }
    function x2(t, v) { return t.nome === v.nome || t.em.split(":")[0] === v.em.split(":")[0]; }
    if (d.c) poeCelulas(ws, d.c); if (d.cd && !dinOK) poeCelulas(ws, d.cd, true);
    if (d.mesclas) { d.mesclas.forEach(function (m) { ws.getRange(m).merge(false); }); s.mesclas = d.mesclas; }
    if (d.est) { s.est.filter(function (c) { return d.est.indexOf(c) < 0; }).forEach(function (c) { ws.getRange(c + ":" + c).format.autofitColumns(); }); d.est.forEach(function (c) { ws.getRange(c + ":" + c).format.columnWidth = 24; }); s.est = d.est; }
    if (d.congela !== undefined) congela(ws, d.congela); if (d.grade !== undefined) ws.showGridlines = d.grade;
    await ctx.sync();
    if (d.filtro !== undefined) { if (d.filtro) ws.autoFilter.apply(ws.getRange(d.filtro)); else ws.autoFilter.remove(); s.filtro = d.filtro; await ctx.sync(); }
    if (d.col) { ws.getRange("A:Z").columnHidden = false; d.col.forEach(function (c) { ws.getRange(c + ":" + c).columnHidden = true; }); await ctx.sync(); }
  });
  await poeAnexos(nome, anexosDe(d.c)); await poeExtras(nome, d, s); if (d.pag !== undefined) s.pag = d.pag; if (d.seg) s.seg = d.seg;
  if (d.lin) await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(nome), t = s.tab[0], ja = d.lin.map(function (l) { var r = ws.getRange(l + ":" + l); r.load("rowHidden"); return r; }); await ctx.sync();
    if (d.lin.length && ja.every(function (r) { return r.rowHidden === true; }) && d.seg) return; // a segmentação já filtrou
    if (t) { try { ws.tables.getItem(t.nome).clearFilters(); await ctx.sync(); } catch (e) {} } else if (s.filtro) { ws.autoFilter.clearCriteria(); await ctx.sync(); }
    ws.getRange("1:200").rowHidden = false; await ctx.sync();
    if (d.lin.length) { await escondeLinhas(ctx, ws, d.lin, s.filtro || (t && t.em), t); await ctx.sync(); }
  });
  if (d.ctrl) s.ctrl = d.ctrl; if (d.mac) s.mac = d.mac;
  if (prot) await protege(nome, true); s.prot = prot;
}
// células que mudaram, juntando as que descem em seguida; null = ficou vazia
function poeCelulas(ws, c, solto) { // solto: valores sem estilo do roteiro por cima do que já existe
  var L = Object.keys(c).sort(function (a, b) { var x = rc(a), y = rc(b); return x[1] - y[1] || x[0] - y[0]; }), i = 0;
  function tipo(o) { return !o || o.v === null ? "n" : "f" in o ? "f" : "v" in o ? "v" : "-"; }
  while (i < L.length) {
    var j = i, t = tipo(c[L[i]]), a = rc(L[i]); while (j + 1 < L.length && tipo(c[L[j + 1]]) === t && rc(L[j + 1])[1] === a[1] && rc(L[j + 1])[0] === rc(L[j])[0] + 1) j++;
    var g = ws.getRange(L[i] + ":" + L[j]), P = L.slice(i, j + 1);
    if (t === "n") g.clear("Contents"); else if (t === "f") g.formulas = P.map(function (e) { return [c[e].f]; }); else if (t === "v") g.values = P.map(function (e) { return [c[e].v]; });
    i = j + 1;
  }
  var G = {}; L.forEach(function (e) { var o = c[e]; if (!o) return; ["nf", "s"].forEach(function (k) { if (o[k]) { var x = k + JSON.stringify(o[k]); (G[x] = G[x] || { o: o, k: k, L: [] }).L.push(e); } }); });
  Object.keys(G).forEach(function (x) { var g = G[x]; blocos(g.L).forEach(function (em) { if (g.k === "nf") ws.getRange(em).numberFormat = matriz(em, g.o.nf); else estilo(ws.getRange(em), g.o.s, true, em); }); });
}
// endereços soltos → retângulos (coluna por coluna, depois lado a lado)
function blocos(L) {
  var S = L.map(rc).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; }), C = [], R = [], i = 0;
  while (i < S.length) { var j = i; while (j + 1 < S.length && S[j + 1][1] === S[i][1] && S[j + 1][0] === S[j][0] + 1) j++; C.push({ l1: S[i][0], l2: S[j][0], c1: S[i][1], c2: S[i][1] }); i = j + 1; }
  C.forEach(function (q) { var k = R.filter(function (x) { return x.l1 === q.l1 && x.l2 === q.l2 && x.c2 === q.c1 - 1; })[0]; if (k) k.c2 = q.c2; else R.push(q); });
  return R.map(function (q) { return letra(q.c1) + q.l1 + (q.l1 === q.l2 && q.c1 === q.c2 ? "" : ":" + letra(q.c2) + q.l2); });
}
// nota, link e caixa de seleção: em separado, porque nem todo Excel tem
async function poeAnexos(nome, L) {
  for (var i = 0; i < L.length; i++) await (async function (e, s) { await tenta(async function (ctx) {
    var w = ctx.workbook.worksheets.getItem(nome), g = w.getRange(e);
    if (s.nota) { if (suporta("1.18")) w.notes.add(e, s.nota); else ctx.workbook.comments.add("'" + nome + "'!" + e, s.nota); }
    if (s.link) g.hyperlink = { documentReference: "'" + nome + "'!" + s.link };
    if (s.caixa && TEM.caixa) g.control = { type: "Checkbox" };
    await ctx.sync();
  }); })(L[i][0], L[i][1]);
}
function anexosDe(c) { var L = []; Object.keys(c || {}).forEach(function (e) { var s = c[e] && c[e].s; if (s && (s.nota || s.link || s.caixa)) L.push([e, s]); }); return L; }
function esticaTela(pl, aba, end) { // Page Down no computador anda uma tela de verdade, não as 10 linhas do celular
  var p = rc(end), ini = rc(pl.cursor)[0], max = 0;
  pl.abas.forEach(function (a) { if (a.nome === aba) (a.val || []).forEach(function (f) { max = Math.max(max, faixa(f[0]).l2); }); });
  return letra(p[1]) + Math.min(max || 1e6, ini + Math.round((p[0] - ini) / 10) * TELA);
}
// devolve o teclado para a planilha depois de um clique no painel (só nas versões do Excel que sabem fazer isso)
async function foca() {
  try { return await Excel.run(async function (ctx) { if (typeof ctx.workbook.focus !== "function") return false; ctx.workbook.focus(); await ctx.sync(); return true; }); } catch (e) { return false; }
}

// ------------------------------------------------------------------ conferência
// O que o Excel desta versão não conta a um suplemento é "cego": o painel pergunta ao aluno em vez de fingir que viu
var PRECISA = { fmt: "1.9", pint: "1.6", cf: "1.6", valid: "1.8", graf: "1.12", pag: "1.9", nota: "1.11", link: "1.7", seg: "1.10", din: "1.8", prot: "1.2", protP: "1.7", livres: "1.9", filtro: "1.9", congela: "1.7", grade: "1.8", tab: "1.1", larga: "1.2", ocul: "1.2", mescla: "1.13", semMescla: "1.13" };
function cega(c) { return c.k === "cego" || c.k === "xlsm" || c.k === "vf" && !suportaJanela() || c.k === "fmt" && c.p.caixa && !TEM.caixa || !!PRECISA[c.k] && !suporta(PRECISA[c.k]); }
var BASE = { aba: 1, cur: 1, sel: 1, linhas: 1, val: 1, semF: 1, form: 1, fx: 1, abas: 1, temaba: 1, cego: 1, xlsm: 1 }; // o que sai da leitura básica
// p.cego: tem alguma parte que só o aluno sabe se fez; p.vista: a parte que dá para conferir
// prepara o exercício: que células é preciso ler e que passos só o aluno sabe se fez
function prepara(q) {
  var P = { q: q, pl: q.pl, passos: q.passos, c: q.c.filter(function (c) { return !cega(c); }), ler: [], fins: false, prov: null };
  function ver(L) { (L || []).forEach(function (c) {
    if (/^(val|semF|form|fx)$/.test(c.k) && !P.ler.some(function (x) { return x.aba === c.aba && x.em === c.em; })) P.ler.push({ aba: c.aba, em: c.em });
    (c.se || []).forEach(function (x) { if (!P.ler.some(function (y) { return y.aba === c.aba && y.em === x[0]; })) P.ler.push({ aba: c.aba, em: x[0] }); });
    if (c.k === "abas") c.e.forEach(function (n) { if (provisoria(n)) P.prov = n; }); if (c.k === "aba" && provisoria(c.e)) P.prov = c.e;
  }); }
  P.passos.forEach(function (p) { if (p.fim) P.fins = true; ver(p.c); (p.erros || []).forEach(function (e) { ver(e.c); }); p.vista = p.c.filter(function (c) { return !cega(c); }); p.cego = p.vista.length < p.c.length; }); ver(q.c);
  P.abas0 = q.pl.abas.map(function (a) { return a.nome; });
  P.vale = !!q.vale && P.c.length > 0;
  return P;
}
// fotografia da planilha: aba, célula ativa, seleção e as células que interessam; o resto é lido quando alguém pergunta
async function le(P) {
  async function foto(comSel) {
    return Excel.run(async function (ctx) {
      var W = ctx.workbook.worksheets, c = ctx.workbook.getActiveCell(), s = comSel ? (suporta("1.9") ? ctx.workbook.getSelectedRanges() : ctx.workbook.getSelectedRange()) : null;
      W.load("items/name"); c.load("address"); if (s) s.load("address"); await ctx.sync();
      var nomes = W.items.map(function (w) { return w.name; }); if (!acha(nomes, P.pl.aba) && !P.passos.some(function (p) { return p.c.some(function (c) { return c.k === "abas"; }); })) { var e = new Error("sem aba"); e.code = "ItemNotFound"; throw e; }
      var E = { nomes: nomes, v: {}, f: {}, fl: {}, x: {}, fins: [], P: P }, L = [], u = null;
      P.ler.forEach(function (x) { var n = acha(nomes, x.aba); if (!n) return; var g = W.getItem(n).getRange(x.em); g.load("values,formulas,formulasLocal"); L.push([x, g]); });
      if (P.fins) { var w = W.getItem(acha(nomes, P.pl.aba)); u = [w.getUsedRange(false).getLastCell(), w.getUsedRange(true).getLastCell()]; u.forEach(function (x) { x.load("address"); }); }
      await ctx.sync();
      var a = limpaEnd(c.address); E.aba = logica(a.aba, P); E.cel = a.end;
      E.sel = s ? String(s.address).split(/,(?=(?:[^']*'[^']*')*[^']*$)/).map(function (x) { return limpaEnd(x.trim()).end; }) : [a.end];
      L.forEach(function (z) { var k = z[0].aba + "!" + z[0].em; E.v[k] = z[1].values; E.f[k] = z[1].formulas; E.fl[k] = z[1].formulasLocal; });
      if (u) E.fins = u.map(function (x) { return limpaEnd(x.address).end; });
      E.nossas = nomes.filter(nossa).map(function (n) { return provisoria(n) && P.prov ? P.prov : semSuf(n); });
      return E;
    });
  }
  try { return await foto(true); } catch (e) { if (e && e.code === "ItemNotFound") throw e; return foto(false); } // com um gráfico selecionado, por exemplo, não há intervalo
}
function logica(n, P) { return !nossa(n) ? null : provisoria(n) && P.prov ? P.prov : semSuf(n); }
function plano(V) { return [].concat.apply([], V || []); }
function normF(f) { return String(f).split(SUF).join("").replace(/_xlfn\.|_xlws\.|_xlpm\./gi, "").replace(/\s+/g, "").replace(/'/g, "").replace(/\[\[#(ThisRow|EstaLinha)\][,;]\[?([^\[\]]+)\]?\]/gi, "[@$2]").replace(/\[@\[([^\[\]]+)\]\]/g, "[@$1]").toUpperCase(); }
function normC(u) { return String(u).replace(/\s+/g, "").replace(/'/g, "").toUpperCase(); }
function cita(f, u) { var d = /^\$([A-Z]+)\$(\d+)$/.exec(u); return d ? new RegExp("\\$?" + d[1] + "\\$" + d[2] + "(?!\\d)").test(f) : f.indexOf(normC(u)) >= 0; }
function temFn(f, u) { return new RegExp("(^|[^A-ZÀ-Ü0-9_.])" + normC(u).replace(/\./g, "\\.") + "\\(").test(f); }
// fórmula de uma célula: o que falta nela (null = nada)
function faltaNa(en, pt, c) {
  if (!eF(en)) return "formula"; var a = normF(en), b = normF(pt);
  if ((c.usa || []).some(function (u) { return !temFn(a, u[0]) && !temFn(b, u[1]); })) return "usa";
  if ((c.nao || []).some(function (u) { return cita(b, u) || cita(a, u); })) return "nao";
  if ((c.cita || []).some(function (u) { return !cita(b, u) && !cita(a, u); })) return "cita";
  return null;
}
function vale(E, c, fim) {
  var K = c.aba + "!" + c.em, V, F;
  switch (c.k) {
    case "cego": return true;
    case "aba": return E.aba === c.e;
    case "cur": return E.aba === c.aba && (E.cel === c.e || !!fim && E.fins.indexOf(E.cel) >= 0);
    case "linhas": var l = rc(E.cel)[0]; return E.aba === c.aba && l >= c.e[0] && l <= c.e[1];
    case "sel": if (E.aba !== c.aba) return false; var A = E.sel.slice().sort().join(), q = c.e.slice().sort(); return A === q.join() || !!fim && q.length === 1 && E.fins.some(function (f) { return A === q[0].split(":")[0] + ":" + f; });
    case "val": if (frouxo(E, c)) return true; V = plano(E.v[K]); F = plano(E.f[K]); return V.length === c.e.length && V.every(function (v, i) { var e = c.e[i], t = typeof e === "string"; return (c.exato && t ? String(v) === e : igual(v, e) && !(t && eF(F[i]) && String(v).trim() !== v && e.trim() === e)) && !(c.dig && eF(F[i])); });
    case "semF": F = plano(E.f[K]); return F.length > 0 && F.every(function (f) { return !eF(f); });
    case "fx": F = plano(E.f[K]); return F.length > 0 && normF(F[0]) === normF(c.e);
    case "temaba": return E.nossas.map(sa).indexOf(sa(c.e)) >= 0;
    case "abas": return E.nossas.map(sa).join("|") === c.e.map(sa).join("|");
  }
  return false;
}
// intervalo com fórmula que derrama: só a primeira célula tem fórmula, e as outras contam como dela
async function valeForm(E, c) {
  var K = c.aba + "!" + c.em, F = plano(E.f[K]), G = plano(E.fl[K]), sem = [], C = celulas(c.em); if (!F.length) return false;
  for (var i = 0; i < F.length; i++) { if (eF(F[i])) { if (faltaNa(F[i], G[i], c)) return false; } else sem.push(C[i]); }
  if (!sem.length) return true; if (sem.length === F.length || !suporta("1.12")) return false;
  return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItem(acha(E.nomes, c.aba)), L = sem.map(function (e) { var p = w.getRange(e).getSpillParentOrNullObject(); p.load("address"); return p; }); await ctx.sync(); return L.every(function (p) { return !p.isNullObject; }); });
}
async function ok(E, c, fim) {
  if (cega(c)) return true; if (c.k !== "form" && BASE[c.k]) return vale(E, c, fim);
  var ch = JSON.stringify(c); if (ch in E.x) return E.x[ch];
  var r = false; try { r = c.k === "form" ? await valeForm(E, c) : c.k === "vf" || c.k === "protP" || c.k === "nome" || c.k === "pqtab" ? await Excel.run(function (ctx) { return LEITOR[c.k](ctx, null, c, E); }) : acha(E.nomes, c.aba || E.P.pl.aba) ? await Excel.run(function (ctx) { return LEITOR[c.k](ctx, ctx.workbook.worksheets.getItem(acha(E.nomes, c.aba || E.P.pl.aba)), c, E); }) : false; } catch (e) { E.erro = e; r = false; }
  return E.x[ch] = !!r;
}
async function todas(E, L, fim) { for (var i = 0; i < L.length; i++) if (!(await ok(E, L[i], fim))) return false; return true; }
function semEsp(t) { return String(t).replace(/[\s\u00a0]+/g, " ").trim().replace(/,/g, "."); }
var CASA = { colunas: /^(3D)?Column(Clustered|Stacked|$)/, colunasEmpilhadas: /^(3D)?ColumnStacked/, barras: /^(3D)?Bar(Clustered|Stacked)/, linhas: /^(3D)?Line/, pizza: /^(3D)?Pie|^(BarOf|PieOf)/, rosca: /^Doughnut/, dispersao: /^XYScatter/i, area: /^(3D)?Area/, cascata: /^Waterfall/, funil: /^Funnel/, arvore: /^Treemap/, histograma: /^Histogram/, pareto: /^Pareto/, radar: /^Radar/, caixa: /^BoxWhisker/i };
var LEITOR = {
  // Power Query: alguma tabela da pasta (fora as de origem do exercício) é igual ao resultado esperado
  pqtab: async function (ctx, ws, c, E) { var L = await resultados(E); return L.some(function (x) { return (!c.em || x.aba === c.aba && x.em === c.em) && mesmaTabela(x.v, c.t); }); },
  fmt: async function (ctx, ws, c) {
    var p = c.p, R = c.em.map(function (e) { return ws.getRange(e); }), X = [], i;
    if (p.nf) { R.forEach(function (r) { r.load("text,numberFormat,values"); }); await ctx.sync(); if (c.n && R.some(function (r) { return plano(r.values).some(function (v) { return typeof v !== "number"; }); })) return false;
      for (i = 0; i < R.length; i++) { var T = plano(R[i].text), N = plano(R[i].numberFormat); if (!T.every(function (t, k) { return semEsp(t) === semEsp(c.t[i][k]) || /^#+$/.test(t) && N[k] === p.nf; })) return false; if (/\[Red\]/i.test(p.nf) && !N.every(function (n) { return /\[(Red|Vermelho|Cor3|Color3)\]/i.test(n); })) return false; } }
    var K = Object.keys(p).filter(function (k) { return k !== "nf"; }); if (!K.length) return true;
    if (K.some(function (k) { return !/^(gira|borda|caixa)$/.test(k); })) X = R.map(function (r) { return r.getCellProperties({ format: { fill: { color: true }, font: { bold: true, italic: true, strikethrough: true, underline: true, color: true, size: true }, horizontalAlignment: true, wrapText: true, protection: { locked: true } } }); });
    if (p.gira !== undefined) R.forEach(function (r) { r.load("format/textOrientation"); }); if (p.caixa) R.forEach(function (r) { r.load("control"); });
    var B = p.borda ? [].concat.apply([], c.em.map(function (e, j) { return ladosDe(e).map(function (b) { var x = R[j].format.borders.getItem(b); x.load("style"); return x; }); })) : [];
    await ctx.sync();
    if (p.gira !== undefined && !R.every(function (r) { return p.gira ? r.format.textOrientation === p.gira : !r.format.textOrientation; })) return false;
    if (p.caixa && !R.every(function (r) { return r.control && /checkbox/i.test(r.control.type); })) return false;
    if (B.length && !B.every(function (b) { return b.style && b.style !== "None"; })) return false;
    return X.every(function (x) { return plano(x.value).every(function (z) { var f = z.format; return K.every(function (k) { var v = p[k]; switch (k) {
      case "negrito": return !!f.font.bold === !!v; case "italico": return !!f.font.italic === !!v; case "tachado": return !!f.font.strikethrough === !!v; case "sublinhado": return (f.font.underline !== "None" && !!f.font.underline) === !!v;
      case "tamanho": return f.font.size === v; case "quebra": return !!f.wrapText === !!v; case "livre": return !f.protection || f.protection.locked === !v;
      case "alinha": return v ? f.horizontalAlignment === ALINHA[v] : !/^Center/.test(f.horizontalAlignment);
      case "fundo": return !v || v === "branco" ? !f.fill.color || corDe(f.fill.color) === "branco" : corServe(f.fill.color, v);
      case "cor": return v ? corServe(f.font.color, v) : !f.font.color || corDe(f.font.color) === "preto"; }
      return true; }); }); });
  },
  larga: async function (ctx, ws, c) { var g = ws.getRange(c.col + ":" + c.col); g.load("format/columnWidth"); await ctx.sync(); return g.format.columnWidth >= c.n * 4.1; },
  ocul: async function (ctx, ws, c) {
    var L = [], C = []; if (c.lin) for (var l = 1; l <= c.ate; l++) { var r = ws.getRange(l + ":" + l); r.load("rowHidden"); L.push(r); }
    if (c.col) for (var k = 1; k <= rc(c.dir + "1")[1]; k++) { var g = ws.getRange(letra(k) + ":" + letra(k)); g.load("columnHidden"); C.push(g); }
    await ctx.sync(); return L.every(function (r, i) { return (r.rowHidden === true) === (c.lin.indexOf(i + 1) >= 0); }) && C.every(function (g, i) { return (g.columnHidden === true) === (c.col.indexOf(letra(i + 1)) >= 0); });
  },
  congela: async function (ctx, ws, c) {
    var f = ws.freezePanes.getLocationOrNullObject(); f.load("address"); await ctx.sync(); if (f.isNullObject) return !c.e; if (!c.e) return false;
    var e = limpaEnd(f.address).end, p = rc(c.e), m = /^(\d+)(?::(\d+))?$/.exec(e); if (m) return p[1] === 1 && +(m[2] || m[1]) === p[0] - 1;
    m = /^([A-Z]+)(?::([A-Z]+))?$/.exec(e); if (m) return p[0] === 1 && rc((m[2] || m[1]) + "1")[1] === p[1] - 1;
    var q = faixa(e); return q.c2 > 300 ? p[1] === 1 && q.l2 === p[0] - 1 : q.l2 > 9999 ? p[0] === 1 && q.c2 === p[1] - 1 : (q.l2 === p[0] - 1 || p[0] === 1 && q.l2 === 1) && (q.c2 === p[1] - 1 || p[1] === 1 && q.c2 === 1);
  },
  grade: async function (ctx, ws, c) { ws.load("showGridlines"); await ctx.sync(); return ws.showGridlines === c.e; },
  mescla: async function (ctx, ws, c) { var m = ws.getRange(c.e).getMergedAreasOrNullObject(); m.load("address"); await ctx.sync(); return !m.isNullObject && limpaEnd(m.address).end === c.e; },
  semMescla: async function (ctx, ws, c) { var m = ws.getRange(c.em).getMergedAreasOrNullObject(); m.load("address"); await ctx.sync(); return m.isNullObject; },
  filtro: async function (ctx, ws, c) {
    var f = ws.autoFilter.getRangeOrNullObject(); f.load("address"); ws.tables.load("items/name,items/showFilterButton"); await ctx.sync(); if (!f.isNullObject) return limpaEnd(f.address).end === c.e;
    var T = ws.tables.items.filter(function (t) { return t.showFilterButton; }).map(function (t) { var r = t.getRange(); r.load("address"); return r; }); await ctx.sync(); return T.some(function (r) { return limpaEnd(r.address).end === c.e; });
  },
  vf: async function (ctx, ws, c) { var j = ctx.workbook.application.activeWindow; j.load("showFormulas"); await ctx.sync(); return j.showFormulas === c.e; },
  nome: async function (ctx, ws, c) { // na pasta ou só numa aba: os dois servem
    var N = ctx.workbook.names, W = ctx.workbook.worksheets; N.load("items/name,items/formula"); W.load("items/name"); await ctx.sync();
    var L = N.items.slice(), D = W.items.filter(function (w) { return nossa(w.name); }).map(function (w) { w.names.load("items/name,items/formula"); return w.names; }); if (D.length) await ctx.sync(); D.forEach(function (d) { L = L.concat(d.items); });
    return L.some(function (x) { return sa(x.name) === sa(c.n) && !/#REF!/.test(x.formula) && (!c.ref || limpaEnd(String(x.formula).replace(/^=/, "")).end.toUpperCase() === c.ref); });
  },
  tab: async function (ctx, ws, c) { ws.tables.load("items/name"); await ctx.sync(); var L = ws.tables.items.map(function (t) { var r = t.getRange(); r.load("address"); return [t, r]; }); await ctx.sync(); return L.some(function (x) { return limpaEnd(x[1].address).end === c.em && (!c.n || sa(x[0].name) === sa(c.n)); }); },
  cf: async function (ctx, ws, c) { var L = ws.getRange(c.em).conditionalFormats; L.load("items/type"); await ctx.sync(); var T = { barra: /DataBar/i, icone: /IconSet/i, escala: /ColorScale/i }[c.tipo]; return L.items.some(function (x) { return !T || T.test(x.type); }); },
  pint: async function (ctx, ws, c) { // células pintadas de verdade ou por uma regra "é maior/menor que"
    var C = [].concat.apply([], c.em.map(celulas)), G = C.map(function (e) { var g = ws.getRange(e); g.load("values,format/fill/color"); return g; }), L = c.em.map(function (e) { var f = ws.getRange(e).conditionalFormats; f.load("items/type"); return f; }); await ctx.sync();
    var K = [], outra = false; L.forEach(function (f) { f.items.forEach(function (x) { if (/^CellValue/i.test(x.type)) { x.load("cellValueOrNullObject/rule"); x.cellValue.load("rule"); var r = x.getRangeOrNullObject ? x.getRangeOrNullObject() : x.getRange(); r.load("address"); K.push([x, r]); } else outra = true; }); }); await ctx.sync();
    var P = {}; K.forEach(function (x) { var r = x[0].cellValue.rule, a = parseFloat(String(r.formula1).replace(/^=/, "")), b = parseFloat(String(r.formula2).replace(/^=/, "")), o = r.operator, em = x[1].isNullObject ? C : [].concat.apply([], String(x[1].address).split(",").map(function (z) { return celulas(limpaEnd(z).end); }));
      C.forEach(function (e, i) { var v = G[i].values[0][0]; if (em.indexOf(e) < 0 || typeof v !== "number") return; if (o === "LessThan" ? v < a : o === "GreaterThan" ? v > a : /^LessThanOrEqual/.test(o) ? v <= a : /^GreaterThanOrEqual/.test(o) ? v >= a : /^NotEqual/.test(o) ? v !== a : /^Equal/.test(o) ? v === a : o === "Between" ? v >= a && v <= b : false) P[e] = 1; }); });
    if (outra && !K.length) return c.e.length > 0; // regra por fórmula ou por texto: o Excel não conta o resultado dela
    C.forEach(function (e, i) { var h = G[i].format.fill.color; if (h && corDe(h) !== "branco") P[e] = 1; });
    return Object.keys(P).sort().join() === c.e.slice().sort().join();
  },
  valid: async function (ctx, ws, c) {
    function lim(x) { var t = String(x).replace(/^=/, ""), m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t) || (/^(\d{4})-(\d\d)-(\d\d)/.exec(t) || []).slice(0, 4); if (m.length === 4 && m[1].length === 4) return Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 + 25569; if (m.length === 4) { var a = Date.UTC(+m[3], m[2] - 1, +m[1]) / 864e5 + 25569, b = Date.UTC(+m[3], m[1] - 1, +m[2]) / 864e5 + 25569; return c.de === b || c.ate === b ? b : a; } return parseFloat(t.replace(",", ".")); }
    var d = ws.getRange(c.em).dataValidation; d.load("type,rule"); await ctx.sync(); var T = { lista: "List", inteiro: "WholeNumber", decimal: "Decimal", data: "Date", hora: "Time", tamanho: "TextLength", personalizado: "Custom" }[c.tipo]; if (c.tipo && d.type !== T) return false;
    var r = d.rule || {}, k = r.list || r.wholeNumber || r.decimal || r.date || r.textLength || r.custom || {};
    if (c.de != null) { var a = lim(k.formula1), b = lim(k.formula2); if (a !== c.de || c.ate != null && b !== c.ate) return false; }
    var sb = String(k.source || k.formula || ""); if (c.fonte && c.fonte.charAt(0) === "=" && sb.charAt(0) !== "=") return false;
    function nf(t) { return normF(String(t)).replace(/^=/, "").replace(/CONT\.SE\(/g, "COUNTIF(").replace(/CONT\.VALORES\(/g, "COUNTA(").replace(/ÉNÚM\(/g, "ISNUMBER(").replace(/NÚM\.CARACT\(/g, "LEN(").replace(/INDIRETO\(/g, "INDIRECT(").replace(/DESLOC\(/g, "OFFSET(").replace(/;/g, ",").replace(new RegExp("^" + normC(c.aba) + "!"), ""); }
    return !c.fonte || nf(sb) === nf(c.fonte);
  },
  graf: async function (ctx, ws, c) {
    ws.charts.load("items/name,items/chartType"); await ctx.sync(); var L = ws.charts.items.slice();
    for (var i = 0; i < L.length; i++) { try { if (await serveGrafico(ctx, L[i], c)) return true; } catch (e) {} } return false;
  },
  pag: async function (ctx, ws, c) {
    var p = c.p, L = ws.pageLayout, a = null, t = null, q = null, h = L.headersFooters.defaultForAllPages; L.load("orientation,leftMargin,rightMargin,centerHorizontally,centerVertically,blackAndWhite,printGridlines,printHeadings,zoom");
    if (p.area) { a = L.getPrintAreaOrNullObject(); a.load("address"); } if (p.titulos) { t = L.getPrintTitleRowsOrNullObject(); t.load("address"); } if (p.rodape || p.cabecalho) h.load("centerFooter,leftFooter,rightFooter,centerHeader,leftHeader,rightHeader"); if (p.quebras) { q = ws.horizontalPageBreaks; q.load("items"); }
    await ctx.sync(); var B = []; if (q) { B = q.items.map(function (x) { var r = x.getCellAfterBreak(); r.load("address"); return r; }); await ctx.sync(); }
    var z = L.zoom || {};
    return Object.keys(p).every(function (k) { var v = p[k]; switch (k) {
      case "orientacao": return (L.orientation === "Landscape") === (v === "paisagem"); case "margens": return v === "estreita" ? L.leftMargin < 30 && L.rightMargin < 30 : v === "larga" ? L.leftMargin > 65 : L.leftMargin >= 30 && L.leftMargin <= 65;
      case "centraH": return L.centerHorizontally === !!v; case "centraV": return L.centerVertically === !!v; case "pb": return L.blackAndWhite === !!v; case "largura": return z.horizontalFitToPages === v; case "altura": return z.verticalFitToPages === v; case "gradeImprime": return L.printGridlines === !!v; case "titulosImprime": return L.printHeadings === !!v;
      case "area": return !v ? true : !a.isNullObject && limpaEnd(a.address).end === v; case "titulos": return !t.isNullObject && limpaEnd(t.address).end.replace(/^A(\d+):XFD(\d+)$/, "$1:$2").replace(/^(\d+)$/, "$1:$1") === v;
      case "quebras": return B.map(function (r) { return rc(limpaEnd(r.address).end.split(":")[0])[0] || parseInt(limpaEnd(r.address).end, 10); }).sort().join() === v.slice().sort().join();
      case "rodape": case "cabecalho": var s = k === "rodape" ? "Footer" : "Header"; return Object.keys(v).every(function (o) { return normHF(h[{ centro: "center", esq: "left", dir: "right" }[o] + s]) === normHF(codPag(v[o])); }); }
      return true; });
  },
  nota: async function (ctx, ws, c) {
    var r = false;
    if (suporta("1.18")) { var n = ws.notes; n.load("items/content"); await ctx.sync(); var L = n.items.map(function (x) { var g = x.getLocation(); g.load("address"); return g; }); await ctx.sync(); r = L.some(function (g) { return limpaEnd(g.address).end === c.em; }); }
    if (!r) { var m = ws.comments; m.load("items"); await ctx.sync(); var M = m.items.map(function (x) { var g = x.getLocation(); g.load("address"); return g; }); await ctx.sync(); r = M.some(function (g) { return limpaEnd(g.address).end === c.em; }); }
    return r;
  },
  link: async function (ctx, ws, c) { var g = ws.getRange(c.em); g.load("hyperlink,formulas"); await ctx.sync(); var h = g.hyperlink, d = h && (h.documentReference || h.address) || ""; return limpaEnd(d.replace(/^#/, "")).end.toUpperCase() === c.para || /^=HYPERLINK\(/i.test(g.formulas[0][0]) && normF(g.formulas[0][0]).indexOf(c.para) >= 0; },
  prot: async function (ctx, ws, c) { ws.protection.load("protected"); await ctx.sync(); return ws.protection.protected === c.e; },
  protP: async function (ctx) { var p = ctx.workbook.protection; p.load("protected"); await ctx.sync(); return p.protected === true; },
  livres: async function (ctx, ws, c) { var A = c.em.map(function (e) { return ws.getRange(e).getCellProperties({ format: { protection: { locked: true } } }); }), F = c.fora.map(function (e) { return ws.getRange(e).getCellProperties({ format: { protection: { locked: true } } }); }); await ctx.sync(); function todasV(L, v) { return L.every(function (x) { return plano(x.value).every(function (z) { return z.format.protection.locked === v; }); }); } return todasV(A, false) && todasV(F, true); },
  seg: async function (ctx, ws, c) {
    var S = ctx.workbook.slicers; S.load("items/name,items/caption"); await ctx.sync(); var L = S.items.filter(function (s) { return sa(s.caption) === sa(c.coluna) || sa(s.name).replace(/^treino /, "").replace(/ \d+$/, "") === sa(c.coluna); }); if (!L.length) return false; if (!c.so) return true;
    var K = L.map(function (s) { s.slicerItems.load("items/name,items/isSelected"); return s; }); await ctx.sync(); return K.some(function (s) { var x = s.slicerItems.items, m = x.filter(function (i) { return i.isSelected; }).map(function (i) { return sa(i.name); }); return m.length < x.length && m.sort().join("|") === c.so.map(sa).sort().join("|"); });
  },
  din: async function (ctx, ws, c) {
    ws.pivotTables.load("items/name"); await ctx.sync(); var p = c.p;
    for (var i = 0; i < ws.pivotTables.items.length; i++) {
      var T = ws.pivotTables.items[i], r = T.layout.getRange(); r.load("address"); var H = [T.rowHierarchies, T.columnHierarchies, T.dataHierarchies, T.filterHierarchies]; H[0].load("items/name"); H[1].load("items/name"); H[2].load("items/name,items/summarizeBy,items/showAs,items/field/name"); H[3].load("items/name"); await ctx.sync();
      var nm = function (h) { return h.items.map(function (x) { return x.name; }).filter(function (n) { return !/^(Values|Valores|Σ.*)$/i.test(n); }); }, q = faixa(limpaEnd(r.address).end), e = rc(p.em);
      if (p.em && !(e[0] >= q.l1 && e[0] <= q.l2 && e[1] >= q.c1 && e[1] <= q.c2) && letra(q.c1) + q.l1 !== p.em) continue;
      if (p.linhas && nm(H[0]).map(sa).join("|") !== p.linhas.map(sa).join("|")) { if (!p.grupos || nm(H[0]).map(sa).indexOf(sa(p.linhas[0])) < 0) continue; } if (p.colunas && nm(H[1]).map(sa).join("|") !== p.colunas.map(sa).join("|")) continue;
      if (p.filtros && Object.keys(p.filtros).some(function (f) { return nm(H[3]).map(sa).indexOf(sa(f)) < 0; })) continue;
      if (p.valores && !(H[2].items.length === p.valores.length && p.valores.every(function (v, k) { var d = H[2].items[k]; return sa(d.name).indexOf(sa(v.campo)) >= 0 || d.field && sa(d.field.name) === sa(v.campo); }))) continue;
      return true;
    }
    return false;
  }
};
// as tabelas que chegaram à pasta depois que o exercício começou; a leitura vale para a foto toda
function resultados(E) {
  if (!E.res) E.res = Excel.run(async function (ctx) {
    var T = ctx.workbook.tables, org = {}; E.P.pl.abas.forEach(function (a) { (a.tab || []).forEach(function (t) { org[sa(t.nome)] = 1; }); }); T.load("items/name"); await ctx.sync();
    var L = T.items.filter(function (t) { return !org[sa(t.name)]; }).map(function (t) { var g = t.getRange(); g.load("values,address"); return g; }); await ctx.sync();
    return L.map(function (g) { var e = limpaEnd(g.address); return { aba: nossa(e.aba) ? semSuf(e.aba) : null, em: e.end.split(":")[0], v: g.values }; }).filter(function (x) { return x.aba !== null; });
  });
  return E.res;
}
function chaveL(l) { return l.map(function (v) { return v === "" || v == null ? "" : typeof v === "number" ? "n" + Math.round(v * 1e6) / 1e6 : "t" + v; }).join("|"); }
function mesmaTabela(a, b) { if (!a || a.length !== b.length || a[0].length !== b[0].length || a[0].map(String).join("|") !== b[0].map(String).join("|")) return false; return a.slice(1).map(chaveL).sort().join("¦") === b.slice(1).map(chaveL).sort().join("¦"); }
var VOLTA = " Para voltar ao editor, duplo clique na consulta, no painel Consultas e Conexões.";
async function contaPQ(E, c) { // nenhum engano conhecido: diz a primeira diferença
  var L = await resultados(E), x = L[L.length - 1]; if (!x) return null; var t = c.t, H = x.v[0].map(String), G = t[0].map(String);
  if (H.join("|") !== G.join("|")) return "O resultado chegou, mas os títulos precisam ser " + G.join(", ") + "." + VOLTA;
  if (x.v.length !== t.length) return "Vieram " + (x.v.length - 1) + " linhas, e o certo são " + (t.length - 1) + "." + VOLTA;
  for (var j = 0; j < G.length; j++) for (var i = 1; i < t.length; i++) { var a = x.v[i][j], b = t[i][j]; if (typeof b === "number" && typeof a === "string" && a !== "") return G[j] + " chegou como texto. No editor, troque o tipo dela." + VOLTA; }
  return "O resultado chegou, mas ainda não é este. Confira os passos no editor." + VOLTA;
}
function normHF(t) { return String(t || "").replace(/&"[^"]*"|&\d+|&K[0-9A-F]{6}/gi, "").replace(/\s+/g, " ").trim().toUpperCase(); }
function achataEixo(v) { return typeof v === "number" ? String(v) : sa(v); }
async function serveGrafico(ctx, g, c) {
  var S = g.series; S.load("items/name,items/chartType,items/axisGroup"); if (c.titulo) g.title.load("text,visible"); await ctx.sync();
  var T = S.items.map(function (s) { return s.chartType; }), tipo = g.chartType, junta = c.tipo === "combinado";
  if (junta) { if (!(T.some(function (t) { return CASA.linhas.test(t); }) && T.some(function (t) { return CASA.colunas.test(t); }))) return false; } else if (c.tipo && !CASA[c.tipo].test(tipo)) return false;
  if (c.tipo === "colunas" && S.items.length > 1 && /Stacked/.test(tipo)) return false;
  if (c.titulo && (g.title.visible === false || sa(g.title.text) !== sa(c.titulo))) return false;
  if ((c.series || c.rot) && !INTEIRO.test(c.tipo || "")) {
    var disp = CASA.dispersao.test(tipo), V = S.items.map(function (s) { return [s.getDimensionValues(disp ? "YValues" : "Values"), s.getDimensionValues(disp ? "XValues" : "Categories")]; }); await ctx.sync();
    if (c.series) { if (V.length !== c.series.length) return false; if (!c.series.every(function (s, i) { var y = V[i][0].value, x = V[i][1].value; return y.length === s.v.length && s.v.every(function (v, k) { return igual(+y[k], v); }) && (!s.x || !disp || s.x.every(function (v, k) { return igual(+x[k], v); })) && (!s.n || c.series.length < 2 || sa(S.items[i].name) === sa(s.n)); })) return false; }
    if (c.rot && !(V.length && c.rot.length === V[0][1].value.length && c.rot.every(function (r, k) { return achataEixo(V[0][1].value[k]) === achataEixo(r); }))) return false;
  }
  if (c.sec && !S.items.every(function (s) { return (s.axisGroup === "Secondary") === c.sec.map(sa).indexOf(sa(s.name)) >= 0; })) return false;
  if (c.dados) { S.load("items/hasDataLabels"); await ctx.sync(); if (!S.items.some(function (s) { return s.hasDataLabels; })) return false; }
  if (c.minimo != null) { g.axes.valueAxis.load("minimum"); await ctx.sync(); if (!igual(+g.axes.valueAxis.minimum, c.minimo)) return false; }
  if (c.inverso) { g.axes.categoryAxis.load("reversePlotOrder"); await ctx.sync(); if (g.axes.categoryAxis.reversePlotOrder !== true) return false; }
  if (c.largura) { var h = S.getItemAt(0).binOptions; h.load("width"); await ctx.sync(); if (!igual(h.width, c.largura)) return false; }
  return true;
}

// ------------------------------------------------------------------ o que dizer quando a planilha parou num lugar que não é o pedido (null = nada a dizer)
// um erro do roteiro que já "acontece" antes de o aluno mexer não explica nada: fica calado
async function cala(E, P) { P.mudos = []; for (var i = 0; i < P.passos.length; i++) { var L = P.passos[i].erros || []; for (var j = 0; j < L.length; j++) if (await todas(E, L[j].c)) P.mudos.push(L[j]); } }
async function explica(E, P, k) {
  var l = E.cel ? rc(E.cel) : [0, 0], i, j;
  for (i = k; i < P.passos.length; i++) { var L = P.passos[i].erros || []; for (j = 0; j < L.length; j++) if ((i === k || L[j].mexe) && (P.mudos || []).indexOf(L[j]) < 0 && (await todas(E, L[j].c))) return L[j].diz + (L[j].c[0].k === "pqtab" ? VOLTA : ""); }
  if (E.sel.length === 1 && E.sel[0] === E.cel) {
    if (l[0] === ULT_LIN) return "Você chegou à última linha do Excel: não havia mais nada cheio no caminho. Ctrl + ↑ volta.";
    if (l[1] === 16384) return "Você chegou à última coluna do Excel: não havia mais nada cheio no caminho. Ctrl + ← volta.";
  }
  if (P.passos[k] && P.passos[k].lista) { var pq = P.passos[k].c.filter(function (c) { return c.k === "pqtab"; })[0]; if (pq) { var tq = await contaPQ(E, pq).catch(function () { return null; }); if (tq) return tq; } }
  var p = P.passos[k]; if (p && !p.cego) { var t = conserta(E, p.vista, P); if (t) return t; }
  for (i = k + 1; i < P.passos.length; i++) { t = conserta(E, P.passos[i].vista, P, true); if (t) return t; }
  // resultado certo com a seleção fora do lugar
  if (p && !p.cego && p.vista.length > 1) { var falta = []; for (i = 0; i < p.vista.length; i++) if (!(await ok(E, p.vista[i], p.fim))) falta.push(p.vista[i]); if (falta.length === 1 && /^(sel|cur)$/.test(falta[0].k) && p.vista.some(function (c) { return !/^(sel|cur|aba)$/.test(c.k); })) return "O resultado já está certo. Agora deixe " + [].concat(falta[0].e).join(" e ") + " selecionado."; }
  return null;
}
function inicial(P, aba, em) { // o que as células valiam quando a planilha foi montada
  var a = P.pl.abas.filter(function (x) { return x.nome === aba; })[0], r = {}; if (!a) return function () { return ""; };
  (a.val || []).forEach(function (x) { var V = x[1] || conta(x[0], x[2]), q = faixa(x[0]); V.forEach(function (ln, i) { ln.forEach(function (v, j) { r[letra(q.c1 + j) + (q.l1 + i)] = typeof v === "string" ? v.replace(/^'/, "") : v; }); }); });
  Object.keys(a.cd || {}).forEach(function (e) { r[e] = a.cd[e] ? a.cd[e].v : ""; });
  var f = {}; (a.f || []).forEach(function (x) { f[x[0]] = x[1]; });
  return function (e, comF) { return comF ? f[e] : r[e] == null ? "" : r[e]; };
}
function frouxo(E, c) { return !!c.se && c.se.some(function (x) { return !igual(plano(E.v[c.aba + "!" + x[0]])[0], x[1]); }); }
function conserta(E, L, P, depois) {
  var F = L.filter(function (c) { return c.k === "form"; }), i, j;
  for (i = 0; i < F.length; i++) {
    var c = F[i], K = c.aba + "!" + c.em, C = celulas(c.em), en = plano(E.f[K]), pt = plano(E.fl[K]), V = plano(E.v[K]), ini = inicial(P, c.aba), alvo = L.filter(function (x) { return x.k === "val" && x.aba === c.aba && x.em === c.em && !frouxo(E, x); })[0], lig = L.some(function (x) { return x.k === "val" && x.em === c.em && frouxo(E, x); }), feitas = 0, vazias = [];
    for (j = 0; j < C.length; j++) {
      if (!eF(en[j])) { if (en[j] === "" || en[j] === undefined) { vazias.push(C[j]); continue; } if (igual(en[j], ini(C[j]))) continue; return "Em " + C[j] + " há um valor digitado. Comece com = para o Excel fazer a conta."; }
      if (ini(C[j], true) && normF(ini(C[j], true)) === normF(en[j])) continue; feitas++;
      if (eErro(V[j]) && !lig && !(alvo && igual(V[j], alvo.e[j]))) return textoErro(C[j], V[j]);
      var f = faltaNa(en[j], pt[j], c);
      if (f === "usa") return "Em " + C[j] + ", a ideia aqui é usar " + c.usa.map(function (u) { return u[1]; }).join(" e ") + "."; if (f === "nao") return "A fórmula de " + C[j] + " tem " + c.nao.join(" ou ") + ", e isso não devia entrar nela.";
      if (f === "cita") { var fa = c.cita.filter(function (u) { return !cita(normF(pt[j]), u) && !cita(normF(en[j]), u); })[0]; if (/\$/.test(fa) && normF(en[j]).replace(/\$/g, "").indexOf(fa.replace(/\$/g, "")) >= 0) return "Falta o cadeado: em " + C[j] + ", " + fa.replace(/\$/g, "") + " precisa virar " + fa + ". Clique nela dentro da fórmula e aperte F4."; return depois ? null : "A fórmula de " + C[j] + " ainda não usa " + fa + "."; }
      if (alvo && V[j] !== "" && !igual(V[j], alvo.e[j]) && andou(en, j) && igual(V[0], alvo.e[0])) return semCadeado(C, j);
      if (alvo && V[j] !== "" && !igual(V[j], alvo.e[j])) return "Em " + C[j] + " deu " + num(V[j]) + ", e ainda não é isso. Confira a conta.";
    }
    if (feitas && vazias.length) return "Falta levar a fórmula até " + C[C.length - 1] + ".";
  }
  var D = L.filter(function (x) { return x.k === "val" && !x.din && !frouxo(E, x); });
  for (i = 0; i < D.length; i++) {
    c = D[i]; K = c.aba + "!" + c.em; if (F.some(function (x) { return x.em === c.em && x.aba === c.aba; })) continue; C = celulas(c.em); V = plano(E.v[K]); en = plano(E.f[K]); ini = inicial(P, c.aba); if (V.length !== C.length) continue;
    for (j = 0; j < C.length; j++) {
      if (V[j] === "" || igual(V[j], ini(C[j])) || ini(C[j], true)) continue;
      if (igual(V[j], c.e[j])) { if (c.dig && eF(en[j])) return "O valor está certo, mas veio de uma fórmula. Aqui a ideia é ler e digitar o número em " + C[j] + "."; if (c.exato && typeof c.e[j] === "string" && String(V[j]) !== c.e[j]) return "Em " + C[j] + ", confira maiúsculas, acentos e espaços."; continue; }
      if (eErro(V[j])) return textoErro(C[j], V[j]); if (C.length > 8) continue;
      if (eF(en[j]) && andou(en, j) && igual(V[0], c.e[0])) return semCadeado(C, j);
      return eF(en[j]) ? "Em " + C[j] + " deu " + num(V[j]) + ", e ainda não é isso. Confira a conta." : c.e[j] === "" ? null : "Em " + C[j] + " está " + num(V[j]) + ", e ainda não é isso." + (c.dig ? " Confira e digite por cima." : "");
    }
  }
  return null;
}
// a primeira conta está certa e a de baixo não: a lista desceu junto com a fórmula
function andou(en, j) { var re = /(\$?)[A-Z]{1,3}(\$?)\d+:(\$?)[A-Z]{1,3}(\$?)\d+/g, a = j ? String(en[0]).match(re) : null, b = a && String(en[j]).match(re); return !!b && a.length === b.length && a.some(function (x, i) { return x !== b[i] && x.replace(/\d+/g, "").replace(/[A-Z]+/g, "") === b[i].replace(/\d+/g, "").replace(/[A-Z]+/g, ""); }); }
function semCadeado(C, j) { return C[0] + " está certa, mas " + C[j] + " não: a lista andou junto com a fórmula. Trave o intervalo com $ (F4) em " + C[0] + " e copie de novo."; }
function textoErro(e, v) { v = ERROS[v] || v; return "Em " + e + " apareceu " + (ERROPT[v] || v) + ". " + ({ "#NAME?": "O Excel não reconheceu um nome da fórmula: confira a escrita da função e as aspas nos textos.", "#VALUE!": "Entrou texto onde a conta pede número: confira para que células ela aponta.", "#REF!": "A fórmula aponta para uma célula que não existe mais.", "#DIV/0!": "A conta dividiu por zero ou por uma célula vazia.", "#N/A": "O que foi procurado não está na lista: confira o valor e o intervalo.", "#SPILL!": "Não há espaço livre para o resultado: limpe as células vizinhas.", "#NUM!": "O número não serve para esta conta: confira os valores e os sinais.", "#CALC!": "A conta não achou nada para mostrar." }[v] || "Confira a fórmula."); }
PALCO.treinoTeste = { datas: datas, sonda: sonda, cala: cala, prepara: prepara, le: le, ok: ok, todas: todas, explica: explica, monta: monta, faz: faz, comeco: comeco, semRodape: semRodape, suf: function (n) { SUF = " E" + String(n).padStart(2, "0"); }, zera: function () { alheias = null; } };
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
  ".tr-jan span.fx{font-family:Consolas,monospace;font-size:13.5px;word-break:break-all}.tr-jan pre{margin:0;padding:9px 11px;font:12.5px/1.5 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}.tr-jan table{border-collapse:collapse;width:100%;font-size:12px}.tr-jan td,.tr-jan th{border:1px solid #D5D5D5;padding:3px 7px;text-align:left}.tr-jan th{background:#EDEDED;font-weight:600}.tr-ol{margin:14px 0 0;padding:0 0 0 22px;font-size:14px;line-height:1.4}.tr-ol li{margin:0 0 12px;padding-left:3px}.tr-ol .tr-k{margin:7px 0 0;min-height:0;gap:6px}.tr-ol .tr-k b{min-width:34px;height:auto;min-height:34px;font-size:13px;padding:4px 9px}.tr-jan small{color:#5A5A5A;font-weight:400}.tr-jan i.pt{flex:1;height:8px;border-radius:4px;background:#D0D0D0;position:relative;min-width:80px}.tr-jan i.pt s{position:absolute;top:-4px;width:16px;height:16px;margin-left:-8px;border-radius:3px;background:#5B7FA6}" +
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
      if (nivel === "meia") { if (/^(escrever|digitar) /i.test(k)) txt = meiaFormula(k); else if (k.indexOf(" › ") > 0) txt = k.slice(0, k.lastIndexOf(" › ")) + " › ?"; else if (combo.length > 1) { if (i > 0) { txt = "?"; q = true; } } else { var p = k.split(" "); if (p.length > 1) { p[p.length - 1] = "?"; txt = p.join(" "); } else { txt = "?"; q = true; } } }
      return '<b class="' + (q ? "q" : GESTO.test(k) ? "g" : "") + '">' + esc(txt) + "</b>";
    }).join("<u>+</u>");
  }).join("<u>→</u>");
}
// "escrever =SOMA(C5:C8) em C9" → "escrever =SOMA(…) em C9": o começo ajuda, o resto é com o aluno
function meiaFormula(k) { var m = /^(\S+) (.*?)( em [A-Z]+\d+(?::[A-Z]+\d+)?)?$/.exec(k), f = /^=([A-ZÀ-Ú0-9.]+)\(/.exec(m[2]); return m[1] + " " + (f ? "=" + f[1] + "(…)" : m[2].charAt(0) === "=" ? "= …" : "?") + (m[3] || ""); }
var JANELAS = { celula: "Dentro da célula", barra: "Barra de fórmulas", substituir: "Localizar e substituir", recorte: "Recortado, esperando para colar", aba: "Guia da planilha", duplicatas: "Remover Duplicatas", classificar: "Classificar", formatar: "Formatar Células", cores: "Cada cor é uma célula da conta", alerta: "Microsoft Excel", erro: "Microsoft Excel", avaliar: "Avaliar Fórmula", menu: "Menu", previa: "Imprimir", status: "Personalizar barra de status", salvar: "Salvar como", macro: "Macro", nome: "Caixa de nome", validacao: "Validação de Dados" };
function janelaHTML(j) {
  if (!j) return "";
  if (j.tipo === "irpara") return '<div class="tr-jan"><h4>Ir para</h4><div>Referência: <span class="cp">' + esc(j.texto) + '</span><span class="bt">OK</span></div></div>';
  if (j.tipo === "localizar") return '<div class="tr-jan"><h4>Localizar e substituir</h4><div>Localizar: <span class="cp">' + esc(j.texto) + '</span><span class="bt">Localizar próxima</span></div></div>';
  if (j.tipo === "status") return '<div class="tr-jan"><h4>Personalizar barra de status</h4>' + String(j.texto).split(", ").map(function (t) { return "<div>✓ " + esc(t) + "</div>"; }).join("") + "</div>";
  return '<div class="tr-jan"><h4>' + esc(JANELAS[j.tipo] || "No Excel") + "</h4>" + String(j.texto).split(" · ").map(function (t) { return '<div><span class="cp' + (/^(barra|celula|cores|avaliar)$/.test(j.tipo) ? " fx" : "") + '">' + esc(t) + "</span></div>"; }).join("") + "</div>";
}
// o que o suplemento não consegue pôr na planilha é desenhado no painel: controle de formulário, código de macro, editor do Power Query
function controleHTML(c) {
  var v = c.valor === true ? "VERDADEIRO" : c.valor === false ? "FALSO" : c.valor === "" || c.valor == null ? "—" : c.valor, h = "", p = c.max > c.min ? Math.round((+c.valor - c.min) / (c.max - c.min) * 100) || 0 : 0;
  if (c.tipo === "rolagem") h = '<span class="bt">◀</span><i class="pt"><s style="left:' + p + '%"></s></i><span class="bt">▶</span>'; else if (c.tipo === "rotacao") h = '<b>' + esc(v) + '</b><span class="bt">▲</span><span class="bt">▼</span>';
  else if (c.tipo === "caixa") h = (c.valor ? "☑ " : "☐ ") + esc(c.rotulo || ""); else if (c.tipo === "opcoes") h = (c.opcoes || []).map(function (o, i) { return (c.valor === i + 1 ? "◉ " : "○ ") + esc(o); }).join(" &nbsp; "); else if (c.tipo === "combinacao") h = '<span class="cp">' + esc((c.itens || [])[c.valor - 1] || "") + '</span><span class="bt">▾</span>'; else h = '<span class="bt">' + esc(c.rotulo || "Botão") + "</span>";
  return '<div class="tr-jan"><h4>' + ({ rolagem: "Barra de rolagem", rotacao: "Botão de rotação", caixa: "Caixa de seleção", opcoes: "Botões de opção", combinacao: "Caixa de combinação", botao: "Botão" }[c.tipo] || "Controle") + "</h4><div>" + h + "</div>" + (c.vinculo ? "<div><small>Célula vinculada: " + esc(c.vinculo) + (c.tipo === "rolagem" || c.tipo === "rotacao" ? " · de " + c.min + " a " + c.max : "") + "</small></div>" : "") + "</div>";
}
function codigoHTML(m) { return '<div class="tr-jan"><h4>' + (m.linguagem === "script" ? "Script" : m.evento ? "Código da aba" : "Módulo do VBA") + (m.atalho ? " · " + esc(m.atalho) : "") + "</h4><pre>" + esc(m.codigo.join("\n")) + "</pre></div>"; }
function editorHTML(e) { var L = e.linhas || []; return '<div class="tr-jan"><h4>Editor do Power Query · ' + esc(e.consulta || "") + '</h4><div style="display:block;overflow-x:auto"><table>' + L.map(function (l, i) { return "<tr>" + l.map(function (v, j) { return i ? "<td>" + esc(v) + "</td>" : "<th>" + ({ inteiro: "123 ", decimal: "1.2 ", texto: "ABC ", data: "📅 ", porcento: "% " }[(e.tipos || [])[j]] || "") + esc(v) + "</th>"; }).join("") + "</tr>"; }).join("") + "</table></div>" + ((e.etapas || []).length ? "<div><small>Etapas: " + esc(e.etapas.join(" → ")) + "</small></div>" : "") + "</div>"; }
// passos feitos de uma vez no editor do Power Query (com ele aberto, o PALCO fica parado)
function listaHTML(L, sem) { return '<ol class="tr-ol">' + L.map(function (p) { var h = sem ? "" : teclasHTML(p.teclas, p.ajuda || "tudo"); return "<li><span>" + esc(p.pede) + "</span>" + (h ? '<div class="tr-k">' + h + "</div>" : "") + "</li>"; }).join("") + '</ol><p class="tr-leg">Leia antes de começar: com o editor aberto, este painel espera por você.</p>'; }
function visualHTML(onde, ed) { var h = ""; if (ed) return editorHTML(ed); Object.keys(onde.abas).forEach(function (n) { var a = onde.abas[n]; h += (a.ctrl || []).map(controleHTML).join("") + (a.mac || []).map(codigoHTML).join(""); }); return h; }
var NOMEROD = { media: "Média", contagem: "Contagem", numeros: "Contagem Numérica", minimo: "Mínimo", maximo: "Máximo", soma: "Soma" };
function rodapeHTML(r) { if (!r) return ""; return '<div class="tr-jan rod"><div>' + Object.keys(NOMEROD).filter(function (k) { return r[k] != null; }).map(function (k) { return "<span>" + NOMEROD[k] + ": <b>" + num(r[k]) + "</b></span>"; }).join("") + '</div></div><p class="tr-leg">É o rodapé do Excel, embaixo da planilha, à direita.</p>'; }
function $(id) { return document.getElementById(id); }
function guarda(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function pega(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }

// ======================================================================= A ETAPA
PALCO.treino = function (c, cfg) {
  injeta(); SUF = " E" + String(cfg.cod).padStart(2, "0"); alheias = null; chaveAbas = "palco_treino_abas" + SUF.trim();
  R.innerHTML = PALCO.topo(cfg.titulo) + '<div class="msg">Carregando o treino...</div>';
  sonda().then(function () { return carrega(cfg); }).then(function (D) { treino(c, cfg, D); }).catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar o treino: ' + esc(e.message) + "</div>"; });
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
      recado(e.amigo ? e.amigo : "O Excel não respondeu agora. Se há uma célula em edição ou uma janela aberta, aperte Esc na planilha e tente de novo. (" + (e.message || e) + ")", "nao");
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
  // o suplemento não põe macro na pasta: copia o código, e o aluno cola
  function copiaCodigo(p, feito) {
    var d = $("trD"), v = $("trVi"); if (d) d.textContent = "Copie aqui e cole no Excel. O PALCO não enxerga macros."; if (v) v.innerHTML = codigoHTML({ codigo: p.copia.split("\n") });
    function bts(txt) { botoes([["trCp", txt, "", function () { var ok = false, a = document.createElement("textarea"); a.value = p.copia; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); if (!ok && navigator.clipboard) navigator.clipboard.writeText(p.copia).catch(function () {}); recado(ok || navigator.clipboard ? "Copiado. Agora cole no Excel com Ctrl + V." : "Selecione o código aqui em cima e aperte Ctrl + C.", "ok"); bts("Copiar de novo"); }], ["trQ0", "Já colei", "sec", feito]]); }
    bts("Copiar o código");
  }
  // depois de um passo, o desenho do controle ou do código acompanha
  function mostraVis(p, onde) { if (p.copia) { $("trVi").innerHTML = visualHTML(onde); return; } if (!p.vis) return; Object.keys(p.vis).forEach(function (n) { Object.assign(onde.abas[n], p.vis[n]); }); var v = $("trVi"); if (v) v.innerHTML = visualHTML(onde); }
  // passo que o Excel não mostra a um suplemento: o aluno faz e conta o que usou
  function cego(p, feito, P) {
    var L = p.escolhas || [{ r: "Já fiz", certa: 1 }], d = $("trD"); if (p.copia) { copiaCodigo(p, feito); return; } if (d) d.textContent = L.length > 1 ? "Este passo o PALCO não enxerga. Faça no Excel e toque no que você usou." : "Este passo o PALCO não enxerga. Faça no Excel e toque no botão.";
    botoes(L.map(function (e, i) { return ["trQ" + i, e.r, "sec", function () { if (e.certa) { feito(); return; } P.trocas = (P.trocas || 0) + 1; PALCO.som("erro"); recado(e.diz || "Ainda não é esse.", "nao"); }]; }));
  }

  // ---------------------------------------------------------------- 1 · VER
  function ver() {
    var o = IT[k].o, V = o.ver, Q = V.prever;
    async function comeca() {
      tela(0, fala("pensativo", Q.pergunta, o.problema) + (V.editor ? editorHTML(V.editor) : visualHTML(comeco(V.pl))), [["trA", Q.escolhas[0].rotulo, "sec"], ["trC", Q.escolhas[1].rotulo, "sec"]]);
      if (!info[o.id]) $("trPl").insertAdjacentHTML("beforebegin", '<a id="trJ" role="button" tabindex="0">Já sei fazer</a>');
      liga("trJ", function () { info[o.id] = { ja: true }; sozinho(); });
      if (!(await comExcel(function () { return monta(D, V.pl); }, comeca))) return;
      ["trA", "trC"].forEach(function (id, i) { var b = $(id); if (!b) return; b.disabled = false; b.onclick = function () {
        var e = Q.escolhas[i]; PALCO.som(e.certa ? "ok" : "erro");
        recado(e.diz, e.certa ? "ok" : "nao");
        botoes([["trS", "Ver na planilha", "", function () { passo(0, comeco(V.pl), V.editor); }]]);
      }; });
    }
    async function passo(i, onde, ed) {
      var p = V.passos[i], J = [], rod = null, ult = i === V.passos.length - 1;
      p.faz.forEach(function (f) {
        if (f.janela) J.push(f.janela); if (f.rodape) rod = f.rodape; if (f.salva) J.push({ tipo: "salvar", texto: (f.salva.nome || "Pasta") + "." + (f.salva.como || "xlsx") }); if (f.roda) J.push({ tipo: "macro", texto: f.roda + " rodou" });
        if (f.editor) ed = f.editor; if (f.vf !== undefined && !suportaJanela()) J.push({ tipo: "menu", texto: f.vf ? "Mostrar Fórmulas ligado" : "Mostrar Fórmulas desligado" });
      });
      if (p.faz.some(function (f) { return f.aba && f.aba !== "Editor"; }) && !p.faz.some(function (f) { return f.editor; })) ed = null;
      tela(0, fala(ult ? "feliz" : "apontando", p.diz, "Passo " + (i + 1) + " de " + V.passos.length) + (p.teclas && p.teclas.length ? '<div class="tr-k">' + teclasHTML(p.teclas, "tudo") + "</div>" : "") + J.map(janelaHTML).join("") + rodapeHTML(rod) + '<div id="trVi"></div>' +
        (ult ? '<div class="tr-g"><b>Leve com você</b>' + esc(o.regra) + "</div>" : ""),
        [["trRe", "Ver de novo", "sec"], ["trN", ult ? "Agora, juntos" : "Próximo passo"]]);
      if (!(await comExcel(function () { return faz(V.pl, p.faz, onde); }, comeca))) return;
      $("trVi").innerHTML = visualHTML(onde, ed);
      $("trRe").disabled = $("trN").disabled = false;
      liga("trRe", async function () { if (await comExcel(function () { return monta(D, V.pl); }, comeca)) passo(0, comeco(V.pl), V.editor); });
      liga("trN", function () { if (ult) junto(); else passo(i + 1, onde, ed); });
      try { $("trN").focus({ preventScroll: true }); } catch (e) {}
    }
    comeca();
  }

  // ---------------------------------------------------------------- prática no teclado: vigia a planilha
  // aoPasso(i) a cada passo cumprido em ordem; aoCego(i, feito) quando chega um passo que só o aluno sabe se fez; aoFim() quando a meta final vale;
  // aoErro(texto); aoParar(i): parou num ponto do caminho. P.dado = passos que ele fez e o PALCO não reconheceu
  async function pratica(P, h) {
    var minha = vez, passou = [], i = 0, ant = "", desde = 0, dito = "", acabou = false, ini = true, ocupado = false, tp = performance.now(), pediu = -1, soc = -1, n = P.passos.length, onde = comeco(P.pl); P.dado = 0;
    if (!(await comExcel(function () { return monta(D, P.pl, function (aba, sel) { passou.push({ aba: aba, cel: sel.split(":")[0], sel: [sel], v: {}, f: {}, fl: {}, x: {}, fins: [], nomes: [], nossas: [], P: P }); }); }, h.refaz))) return false;
    passou = []; dizFoco(P, await foca());
    function falta(q) { for (var x = q; x < n; x++) if (P.passos[x].cego) return true; return false; }
    async function depois(q) { var d = P.passos[q].depois; if (d) await faz(P.pl, d, onde).catch(function () {}); }
    function anda1(q) { i++; tp = performance.now(); ant = ""; dito = ""; tiraSoc(); if (h.aoPasso) h.aoPasso(q); }
    async function visto(q) { try { return await todas(await le(P), P.passos[q].vista, P.passos[q].fim); } catch (e) { return false; } }
    function tiraSoc() { var x = $("trX"); if (x) x.remove(); }
    // o Excel de cada computador tem as suas manias: se o aluno fez e o PALCO não reconheceu, ele segue (e a nota desse item não chega ao máximo)
    function socorro() { if (soc === i || $("trX")) return; soc = i; var q = i; $("trPl").insertAdjacentHTML("beforebegin", '<a id="trX" role="button" tabindex="0">Fiz, e o PALCO não viu</a>'); liga("trX", function () { if (i !== q || acabou) return; P.dado++; recado(""); anda1(q); if (i >= n) { acabou = true; h.aoFim(); } }); }
    var calado = false;
    async function olha() {
      var E;
      try { E = await le(P); } catch (e) { if (e && e.code === "ItemNotFound" && minha === vez) { acabou = true; recado("Não achei a aba do exercício. Toque em Refazer a planilha.", "nao"); } return; }
      if (acabou || minha !== vez) return;
      if (!calado) { calado = true; await cala(E, P); }
      var foi = passou.splice(0), n0 = i;
      for (var x = 0; x < foi.length; x++) { var X = foi[x]; X.fins = E.fins; while (i < n && !P.passos[i].cego && P.passos[i].vista.every(function (c) { return /^(cur|sel|linhas)$/.test(c.k); }) && (X.sel[0] === X.cel || P.passos[i].vista[0].k === "sel") && (await todas(X, P.passos[i].vista, P.passos[i].fim))) i++; }
      while (i < n && !P.passos[i].cego && (await todas(E, P.passos[i].vista, P.passos[i].fim))) { i++; if (P.passos[i - 1].depois) { await depois(i - 1); break; } }
      if (acabou || minha !== vez) return;
      var fimOk = P.vale && !P.dado && !falta(i) && !P.passos.slice(i).some(function (p) { return p.depois; }) && (await todas(E, P.c, P.passos[n - 1].fim)), pronto = fimOk || i >= n && (h.emOrdem || !P.vale || P.dado);
      if (acabou || minha !== vez) return;
      if (pronto) { acabou = true; if (h.emOrdem && h.aoPasso) h.aoPasso(fimOk ? n - 1 : i - 1); h.aoFim(); return; }
      if (i > n0) { dito = ""; tp = performance.now(); tiraSoc(); if (h.aoPasso) h.aoPasso(i - 1); }
      if (i < n && P.passos[i].cego) { if (pediu !== i) { pediu = i; var q = i; h.aoCego(i, async function () { // devolve se o passo valeu
        if (i !== q || acabou) return false; if (P.passos[q].vista.length && !(await visto(q))) { if (minha === vez) recado("Na planilha isso ainda não apareceu. " + P.passos[q].pede, "nao"); return false; } if (i !== q || acabou || minha !== vez) return false;
        anda1(q); if (i >= n && (!P.vale || !P.c.length)) { acabou = true; h.aoFim(); } return true; }); } return; }
      if (performance.now() - tp > 25000 && i < n && (P.passos.some(function (p) { return p.cego; }) || P.passos[i].vista.some(function (c) { return !BASE[c.k]; }))) socorro();
      // só fala quando a planilha fica parada: quem está passando não é interrompido
      var foto = JSON.stringify([E.aba, E.cel, E.sel, E.f, E.nossas]);
      if (foto !== ant) { ant = foto; desde = performance.now(); if (!ini) h.aoMexer(); ini = false; return; }
      if (performance.now() - desde < 1300) return;
      var t = await explica(E, P, i), chave = foto + (t || "") + i;
      if (acabou || minha !== vez || chave === dito) return; dito = chave;
      if (t) h.aoErro(t); else if (i > 0 && h.aoParar && P.passos[i]) h.aoParar(i);
    }
    PALCO.vigia(async function () { if (acabou || ocupado || minha !== vez) return; ocupado = true; try { await olha(); } finally { ocupado = false; } }, 500);
    return true;
  }
  function dizFoco(P, ok) { var d = $("trD"), c = [].concat(P.pl.selecao || P.pl.cursor)[0]; if (d) d.textContent = ok ? "Comece em " + c + ". Se as teclas não responderem, clique nessa célula." : "Clique em " + c + " na planilha para começar."; }

  // ---------------------------------------------------------------- 2 · FAZER JUNTO
  function junto() {
    var J = IT[k].o.junto, P = prepara(J), i = 0, abriu = false, vis = comeco(J.pl);
    tela(1, fala("determinado", semRodape(J.passos[0].pede), J.pede, " ") + '<div class="tr-k" id="trK"></div><div id="trLi"></div><div id="trVi">' + visualHTML(comeco(J.pl)) + "</div>", [], junto);
    function mostra() {
      var p = J.passos[i]; $("trP").textContent = semRodape(p.pede);
      $("trK").innerHTML = p.lista ? "" : teclasHTML(p.teclas, abriu ? "tudo" : p.ajuda); $("trLi").innerHTML = p.lista ? listaHTML(abriu ? p.lista.map(function (x) { return { pede: x.pede, teclas: x.teclas, ajuda: "tudo" }; }) : p.lista) : "";
      botoes((p.lista ? p.lista.every(function (x) { return x.ajuda === "tudo"; }) : p.ajuda === "tudo") || abriu ? [] : [["trH", "Mostrar as teclas", "sec", function () { abriu = true; mostra(); foca(); }]]);
    }
    mostra();
    pratica(P, { emOrdem: true, refaz: junto,
      aoPasso: function (f) { PALCO.som("ok"); recado("✓ " + (J.passos[f].certo || "Isso."), "ok"); mostraVis(J.passos[f], vis); if (f + 1 < J.passos.length) { i = f + 1; abriu = false; $("trD").textContent = ""; mostra(); } },
      aoCego: function (q, feito) { i = q; $("trP").textContent = semRodape(J.passos[q].pede); $("trK").innerHTML = teclasHTML(J.passos[q].teclas, J.passos[q].ajuda === "nenhuma" ? "meia" : J.passos[q].ajuda); cego(J.passos[q], feito, P); },
      aoFim: function () { $("trK").innerHTML = $("trLi").innerHTML = ""; $("trD").textContent = ""; $("trP").textContent = "Pronto! Agora é com você, sem as teclas."; R.querySelector(".tr-f img").src = RAIZ + "celo/joinha.webp"; botoes([["trN", "Fazer sozinho", "", sozinho]]); },
      aoErro: function (t) { recado(t, "nao"); }, aoMexer: function () { var r = $("trR"); if (r && /nao/.test(r.className)) recado(""); } });
  }

  // ---------------------------------------------------------------- 3 · FAZER SOZINHO
  function sozinho() {
    var o = IT[k].o, S = o.sozinho, P = prepara(S), aj = 0, naVez = null, vis = comeco(S.pl), I = info[o.id] = info[o.id] || {};
    delete I.pulou;
    tela(2, fala("determinado", S.pede, null, " ") + '<div class="tr-g" id="trPi" style="display:none"></div>' + '<div id="trVi">' + visualHTML(vis) + "</div>", [], sozinho);
    function pistas() {
      if (naVez) { var g = $("trPi"); g.style.display = ""; g.innerHTML = "<b>Agora</b>" + esc(semRodape(S.passos[naVez[0]].pede)); cego(S.passos[naVez[0]], naVez[1], P); return; }
      if (!S.ajudas) return;
      if (aj) { var q = $("trPi"); q.style.display = ""; q.innerHTML = "<b>" + (aj > 1 ? "O caminho" : "Uma pista") + "</b>" + esc(S.ajudas[aj - 1]); } else $("trPi").style.display = "none";
      if (aj < 2) botoes([["trH", aj ? "Mostrar o caminho" : "Quero uma pista", "sec", function () { aj++; pistas(); foca(); }]]);
      else botoes([["trH", "Ver o comando de novo", "sec", function () { I.reviu = true; ver(); }]]);
    }
    pratica(P, { refaz: sozinho,
      aoCego: function (q, feito) { naVez = [q, feito]; pistas(); },
      aoPasso: function (f) { mostraVis(S.passos[f], vis); if (!naVez) return; naVez = null; recado(""); $("trD").textContent = ""; pistas(); },
      aoFim: function () {
        var n = Math.min(3 - aj, I.reviu || P.dado || P.trocas ? 2 : 3); if (P.dado) I.semVer = P.dado; notas[k] = Math.max(notas[k] || 0, n); I.nota = notas[k]; I.pistas = I.pistas == null ? aj : I.pistas; vis[k] = true; salva();
        PALCO.som("fim"); fecha(n, fraseFinal(S));
      },
      aoErro: function (t) { recado(t, "nao"); }, aoParar: function (i) { recado(semRodape(S.passos[i].pede)); }, aoMexer: function () { recado(""); } }).then(function (ok) { if (ok) pistas(); });
  }
  function fraseFinal(S) { return S.passos[S.passos.length - 1].certo || "Isso!"; }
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
      tela(null, fala("pensativo", Q.pergunta, s.pede) + visualHTML(comeco(s.pl)), [["trA", Q.escolhas[0].rotulo, "sec"], ["trC", Q.escolhas[1].rotulo, "sec"]]);
      if (!(await comExcel(function () { return monta(D, s.pl); }, escolhe))) return;
      ["trA", "trC"].forEach(function (id, i) { var b = $(id); if (!b) return; b.disabled = false; b.onclick = async function () {
        var e = Q.escolhas[i]; if (I.certa == null) { I.certa = !!e.certa; I.escolha = e.rotulo; }
        PALCO.som(e.certa ? "ok" : "erro"); b.classList.add(e.certa ? "certo" : "errado");
        if (e.certa) { executa(e.diz); return; }
        // a escolha errada também acontece na planilha
        if (!(await comExcel(function () { return e.faz && e.faz.length ? faz(s.pl, e.faz, comeco(s.pl)) : Promise.resolve(); }, escolhe))) return;
        recado(e.diz, "nao"); var ve = (e.faz || []).filter(function (f) { return f.editor; }).pop(); if (ve) $("trR").insertAdjacentHTML("beforebegin", editorHTML(ve.editor)); botoes([["trO", "Escolher de novo", "", escolhe]]);
      }; });
    }
    function executa(diz) {
      var P = prepara(s), aj = 0, i = 0, naVez = null, vis = comeco(s.pl);
      tela(null, fala("determinado", s.pede, diz, " ") + '<div class="tr-g" id="trPi" style="display:none"></div>' + '<div id="trVi">' + visualHTML(vis) + "</div>", [], function () { executa(diz); });
      function pistas() {
        var q = $("trPi"), p = s.passos[Math.min(i, s.passos.length - 1)];
        if (naVez) { q.style.display = ""; q.innerHTML = "<b>" + esc(semRodape(p.pede)) + '</b><div class="tr-k" style="margin-top:8px">' + teclasHTML(p.teclas, aj ? "tudo" : "meia") + "</div>"; cego(p, naVez[1], P); return; }
        if (aj) { q.style.display = ""; q.innerHTML = "<b>" + esc(semRodape(p.pede)) + "</b>" + (p.lista ? listaHTML(p.lista.map(function (x) { return { pede: x.pede, teclas: x.teclas, ajuda: "tudo" }; }), aj < 2) : aj > 1 ? '<div class="tr-k" style="margin-top:8px">' + teclasHTML(p.teclas, "tudo") + "</div>" : ""); } else q.style.display = "none";
        botoes(aj < 2 ? [["trH", aj ? "Mostrar as teclas" : "Quero uma pista", "sec", function () { aj++; pistas(); foca(); }]] : []);
      }
      pratica(P, { refaz: function () { executa(diz); },
        aoCego: function (q, feito) { i = q; naVez = [q, feito]; pistas(); },
        aoPasso: function (f) { i = f + 1; mostraVis(s.passos[f], vis); if (naVez) { naVez = null; recado(""); $("trD").textContent = ""; aj = 0; pistas(); } else if (aj) { aj = 0; pistas(); } },
        aoFim: function () { var n = I.certa && !P.dado && !P.trocas ? 2 : 1; if (P.dado) I.semVer = P.dado; notas[k] = Math.max(notas[k] || 0, n); I.nota = notas[k]; vis[k] = true; salva(); PALCO.som("fim"); fechaS(n); },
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
  function atalho(o) { var t = o.atalho || {}, A = [t.teclas].concat(t.variacoes || []).filter(function (L) { return L && L.length; }); if (!A.length) return t.menu || ""; return A.map(function (L) { return L.map(function (x) { return x.join(" + "); }).join(", "); }).join("   ou   "); }
  async function resumo() {
    await destrava();
    var pos = D.comandos.map(function (o) { return o.id; }), ult = 0, NOME = "RESUMO DO TREINO" + SUF;
    IT.forEach(function (x, i) { if (x.cmd && vis[i]) ult = Math.max(ult, pos.indexOf(x.o.id) + 1); });
    var L = D.comandos.slice(0, ult); if (!L.length) return;
    await Excel.run(async function (ctx) {
      var W = ctx.workbook.worksheets, v = W.getItemOrNullObject(NOME); await ctx.sync();
      var ws = v.isNullObject ? W.add(NOME) : v; if (!v.isNullObject) ws.getRange("A1:F40").clear();
      ws.showGridlines = false;
      ws.getRange("B2").values = [["Encontro " + cfg.cod + " · o seu resumo dos comandos"]]; ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
      ws.getRange("B4:E4").values = [["COMANDO", "COMO FAZER", "A REGRA", "ONDE MAIS SERVE"]]; PAPEL.cabecalho(ws.getRange("B4:E4"));
      var g = ws.getRange("B5:E" + (4 + L.length)); g.values = L.map(function (o) { return [o.nome, atalho(o), o.regra, o.serve].map(function (t) { return /^[=+\-@]/.test(t) ? "'" + t : t; }); });
      g.format.wrapText = true; g.format.rowHeight = 38; g.format.verticalAlignment = "Center"; ws.getRange("B5:B" + (4 + L.length)).format.font.bold = true;
      [["A:A", 14], ["B:B", 170], ["C:C", 230], ["D:D", 290], ["E:E", 290]].forEach(function (x) { ws.getRange(x[0]).format.columnWidth = x[1]; });
      ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
      await ctx.sync();
    });
  }
  async function limpa() { // no fim, só o resumo fica na pasta
    await Excel.run(async function (ctx) {
      var W = ctx.workbook.worksheets; W.load("items/name"); var r = W.getItemOrNullObject(resumoNome()); await ctx.sync(); if (r.isNullObject) return;
      r.activate(); r.getRange("A1").select(); W.items.forEach(function (w) { if (daCasa(w.name)) w.delete(); }); await ctx.sync();
      if (D.nomes) { var N = ctx.workbook.names; N.load("items/name,items/formula"); await ctx.sync(); N.items.forEach(function (x) { if (D.nomes.some(function (y) { return sa(y) === sa(x.name); }) && /#REF!/.test(x.formula)) x.delete(); }); await ctx.sync(); }
    });
    guarda(chaveAbas, null); alheias = null;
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
