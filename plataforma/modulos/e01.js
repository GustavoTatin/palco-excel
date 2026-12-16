// PALCO EXCEL · Encontro 01 · Ambiente do Excel e navegação (motor comum: motor.js)
// Etapas: Diagnóstico · Navegação Relâmpago (aquecimento, uma rodada só) · Navegar sem procurar (10 mágicas) · Pista Ninja · Reflexão · Desafio CAÇA AO TESOURO (e01_tesouro.js).
// Formato revisado em 16/12/2026, igual ao das aulas revisadas (E08, E13 a E15): o aquecimento demonstra os comandos NOVOS da aula junto com a turma, sem rodada 2,
// e o desafio fecha a aula (as duas corridas mouse × teclado viraram os pedidos 1 e 2 do aquecimento).
// O PALCO lê onde está o cursor (célula ativa e seleção): a navegação é conferida sozinha, sem célula de resposta.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }

// ------------------------------------------------------------------ utilidades de navegação (também usadas pela pista)
function sep(a) { a = String(a); var i = a.lastIndexOf("!"); return { aba: a.slice(0, i).replace(/^'(.*)'$/, "$1").replace(/''/g, "'"), end: a.slice(i + 1).replace(/\$/g, "") }; }
async function onde(ctx) {
  var c = ctx.workbook.getActiveCell(); c.load("address");
  var s = null; try { s = ctx.workbook.getSelectedRange(); s.load("address"); } catch (e) { s = null; }
  try { await ctx.sync(); } catch (e) { s = null; await ctx.sync(); }
  var x = sep(c.address), y = s ? sep(s.address) : x;
  return { aba: x.aba, cel: x.end, sel: y.end };
}
function linCol(a) { var m = /^([A-Z]+)(\d+)$/.exec(String(a)); if (!m) return [0, 0]; var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function letra(c) { var s = ""; while (c > 0) { var r = (c - 1) % 26; s = String.fromCharCode(65 + r) + s; c = Math.floor((c - 1) / 26); } return s; }
async function ultima(ws, ctx) { var u = ws.getUsedRange(false).getLastCell(), v = ws.getUsedRange(true).getLastCell(); u.load("address"); v.load("address"); await ctx.sync(); return [sep(u.address).end, sep(v.address).end]; }
// confere: o cursor chegou à célula alvo (endereço do bloco, deslocado com ele)
function chega(aba, alvo) { return async function (H, ctx) { var o = await onde(ctx); return o.aba === aba && o.cel === U().desloca(alvo, H.off); }; }
// confere: a seleção é exatamente o intervalo
function seleciona(aba, alvo) { return async function (H, ctx) { var o = await onde(ctx); return o.aba === aba && o.sel === U().desloca(alvo, H.off); }; }
// confere: Ctrl+End (visitar a última célula) e depois Ctrl+Home
function idaVolta(aba, casa) {
  return async function (H, ctx) {
    var o = await onde(ctx); if (o.aba !== aba) return false;
    if ((await ultima(H.ws, ctx)).indexOf(o.cel) >= 0) this._viu = true;
    return !!this._viu && [].concat(casa).indexOf(o.cel) >= 0;
  };
}
// valor DIGITADO (não fórmula) numa célula do bloco
function digitou(a, v) { return async function (H, ctx) { var r = H.r(a); r.load("values,formulas"); await ctx.sync(); return !U().eF(r.formulas[0][0]) && U().igual(r.values[0][0], typeof v === "function" ? v(H) : v); }; }
// sorteio com semente (mesmo aluno, mesmos números)
function semente(t) { var h = 2166136261; t = String(t); for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function inteiro(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
function col(v) { return v.map(function (x) { return [x]; }); }
function trecho(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
// garante uma aba de apoio ao lado da aba de trabalho (depois = +1, antes = 0)
async function abaApoio(ctx, nome, perto, lado) {
  var v = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync();
  var ws = v.isNullObject ? ctx.workbook.worksheets.add(nome) : v;
  var p = ctx.workbook.worksheets.getItem(perto); p.load("position"); ws.load("position"); await ctx.sync();
  var antes = ws.position < p.position, alvo = lado === "antes" ? (antes ? p.position - 1 : p.position) : (antes ? p.position : p.position + 1);
  if (ws.position !== alvo) { ws.position = alvo; await ctx.sync(); }
  return ws;
}
PALCO.e01 = { onde: onde, chega: chega, seleciona: seleciona, idaVolta: idaVolta, digitou: digitou, ultima: ultima, linCol: linCol, letra: letra, sep: sep,
  semente: semente, rng: rng, inteiro: inteiro, col: col, trecho: trecho, abaApoio: abaApoio };

var CSS = ".kmini{display:inline-block;padding:1px 6px;margin:1px;border-radius:4px;background:#F3E9D2;color:#1B1B1B;font:700 11px Consolas,monospace;box-shadow:0 2px 0 #8C7B66}" +
  ".e1diag{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;font-size:12px}.e1diag .b{display:flex;gap:3px}" +
  ".e1diag button{flex:0;min-width:30px;padding:5px 7px;font-size:11px;background:var(--azul)}.e1diag button.on{background:var(--ouro);color:#1B1B1B}";
function injeta() { if (!document.getElementById("e01css")) { var s = document.createElement("style"); s.id = "e01css"; s.textContent = CSS; document.head.appendChild(s); } }

// ======================================================================= DIAGNÓSTICO
var BAS = ["Abrir, salvar e navegar entre planilhas e pastas de trabalho", "Selecionar, inserir, excluir e ocultar linhas e colunas", "Preencher séries (números, datas, meses, dias da semana)",
  "Classificar, filtrar e remover duplicatas", "Formatar células: fonte, cores, bordas e alinhamento", "Formatos de número: moeda, porcentagem, data e personalizado",
  "Formatação condicional (realce, barras de dados, ícones)", "Fórmulas com + - * / ^ e cálculo de porcentagem", "Referência relativa, absoluta ($) e mista",
  "SOMA, MÉDIA, MÍNIMO, MÁXIMO, MAIOR e MENOR", "SOMASE e CONT.SE", "SE e SE com dois níveis", "Funções de data e hora: HOJE, AGORA, DIA, MÊS, ANO", "PROCV e PROCH",
  "Gráficos de colunas, linhas e pizza; minigráficos", "Configurar página, imprimir e salvar em PDF", "Atalhos de teclado para trabalhar sem o mouse"];
var AVA = ["Tabelas (Inserir Tabela) e nomes de intervalos", "SOMASES, CONT.SES, MÉDIASES e SOMARPRODUTO", "E, OU, SEERRO e SE com vários níveis",
  "Funções de texto: ESQUERDA, DIREITA, EXT.TEXTO, CONCATENAR", "Dias úteis e diferenças de datas: DIATRABALHO, DATADIF", "ÍNDICE, CORRESP e DESLOC",
  "PROCX e matrizes dinâmicas (ÚNICO, FILTRO, CLASSIFICAR)", "Funções financeiras: PGTO, NPER, VP, VF, TAXA", "Filtro avançado e Subtotal", "Validação de dados e proteção de planilha",
  "Controles de formulário (caixa de combinação, botões)", "Atingir Meta, Cenários, Tabela de Dados e Solver", "Tabelas e gráficos dinâmicos (segmentação, linha do tempo)",
  "Importar dados de texto, CSV e internet", "Gravar macros e ler o código no VBA"];
var NIV = ["Nunca vi", "Já vi, mas não sei fazer", "Faço com ajuda", "Faço sozinho"];
function diagnostico(c) {
  injeta();
  var resp = BAS.concat(AVA).map(function () { return null; });
  function bloco(tit, lista, ini) {
    return '<div class="etiq" style="margin-top:12px">' + tit + '</div><div class="e1diag">' + lista.map(function (t, i) {
      return "<span>" + (i + 1) + ". " + esc(t) + '</span><span class="b">' + NIV.map(function (n, k) { return '<button data-i="' + (ini + i) + '" data-k="' + k + '" title="' + esc(n) + '">' + k + "</button>"; }).join("") + "</span>";
    }).join("") + "</div>";
  }
  R.innerHTML = PALCO.topo("MEU PONTO <span>DE PARTIDA</span>") + '<div class="caixa entra"><div class="tarefa" style="font-size:15px">Para cada item, marque o quanto você já domina. Seja sincero: isto não vale nota.</div>' +
    '<div class="dica" style="margin-top:6px">0 = ' + NIV[0] + " · 1 = " + NIV[1] + " · 2 = " + NIV[2] + " · 3 = " + NIV[3] + ". Você refaz este diagnóstico nos Encontros 13 e 27 para enxergar a sua evolução.</div>" +
    bloco("Excel Básico", BAS, 0) + bloco("Excel Avançado", AVA, BAS.length) +
    '<div class="placar" style="margin-top:14px"><div><b id="pB">—</b><small>BÁSICO</small></div><div><b id="pA">—</b><small>AVANÇADO</small></div><div><b id="pN">0/' + resp.length + '</b><small>RESPONDIDOS</small></div></div>' +
    '<div class="linha"><button id="btOk">ENVIAR</button><button class="sec" id="btV">VOLTAR</button></div><div class="msg" id="m" style="display:none"></div></div>';
  PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
  function pct(a, b) { var v = resp.slice(a, b).filter(function (x) { return x != null; }); return v.length ? Math.round(v.reduce(function (s, x) { return s + x; }, 0) / (3 * v.length) * 100) : null; }
  function placar() {
    var b = pct(0, BAS.length), a = pct(BAS.length, resp.length);
    document.getElementById("pB").textContent = b == null ? "—" : b + "%"; document.getElementById("pA").textContent = a == null ? "—" : a + "%";
    document.getElementById("pN").textContent = resp.filter(function (x) { return x != null; }).length + "/" + resp.length;
  }
  R.querySelectorAll(".e1diag button").forEach(function (b) {
    b.onclick = function () { var i = +b.dataset.i; resp[i] = +b.dataset.k; R.querySelectorAll('.e1diag button[data-i="' + i + '"]').forEach(function (x) { x.classList.toggle("on", x === b); }); placar(); };
  });
  document.getElementById("btOk").onclick = async function () {
    var m = document.getElementById("m"); m.style.display = "";
    if (resp.some(function (x) { return x == null; })) { m.className = "msg erro"; m.textContent = "Marque todos os itens (0 também é resposta)."; return; }
    m.className = "msg"; m.textContent = "Enviando...";
    var ok = await PALCO.registra(c, "diagnostico", { concluida: true, estrelas: 0, tempo_s: 0, detalhes: { respostas: resp, basico: pct(0, BAS.length), avancado: pct(BAS.length, resp.length) } });
    m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Ponto de partida registrado: Básico " + pct(0, BAS.length) + "% · Avançado " + pct(BAS.length, resp.length) + "%. Agora, o aquecimento!" : "Guardado para enviar depois.";
    setTimeout(PALCO.voltar, 1800);
  };
}

// ======================================================================= AQUECIMENTO · NAVEGAÇÃO RELÂMPAGO (os comandos NOVOS da E01, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista (padrão pedido pelo professor em 12/12/2026). Substitui as duas corridas (mouse × teclado) de antes.
// Na aba: 2.000 peças em H4:H2004 (⚑ no fim), o almoxarifado (região) em J4:L16, os dias e o MOVA-ME na coluna N, a ★ em R20 e a palavra em AZ300.
// A senha fica na aba ARMÁRIO E01, logo depois. O PALCO confere a célula ativa e a seleção: pedido de cursor cumprido fica ✅ (o cursor segue andando),
// e o 2 e o 4 só valem depois do 1 e do 3 (o cursor já passa por H4 e A1 antes).
var AQ_ABA = "AQUECIMENTO E01", AQ_ARM = "ARMÁRIO E01", AQ_FIM = 2004, AQ_SENHA = 3958, AQ_FEITO = {};
var ALMOX = [["Parafuso", 120, 0.35], ["Porca", 85, 0.2], ["Arruela", 230, 0.1], ["Broca", 45, 12.9], ["Rebite", 310, 0.15], ["Lixa", 60, 2.4],
  ["Fita isolante", 95, 6.5], ["Abraçadeira", 150, 0.8], ["Bucha", 75, 0.25], ["Prego", 200, 0.05], ["Serra", 40, 18.7], ["Luva", 180, 4.9]];
var AQ_SOMA = ALMOX.reduce(function (s, x) { return s + x[1]; }, 0); // 1.590
function cursor(ctx) { if (!ctx._palcoC01) { var c = ctx.workbook.getActiveCell(); c.load("address"); ctx._palcoC01 = c; } return ctx._palcoC01; }
function selecao(ctx) { if (!ctx._palcoS01) { var s = ctx.workbook.getSelectedRange(); s.load("address"); ctx._palcoS01 = s; } return ctx._palcoS01; }
function fins(ctx, ws) { if (!ctx._palcoU01) { var u = ws.getUsedRange(false).getLastCell(), v = ws.getUsedRange(true).getLastCell(); u.load("address"); v.load("address"); ctx._palcoU01 = [u, v]; } return ctx._palcoU01; }
// pedido de cursor: { cel } = célula ativa, { sel } = seleção exata, { fim: true } = a última célula usada; depois = o pedido que tem que vir antes
function NAV(id, o, depois) {
  return { fora: "o cursor", prep: function (ctx, ws) { return { c: cursor(ctx), s: o.sel ? selecao(ctx) : null, u: o.fim ? fins(ctx, ws) : null }; },
    ok: function (x, q, h) {
      if (AQ_FEITO[id]) return true;
      if (depois && !AQ_FEITO[depois]) return false;
      var a = sep(h.c.address); if (a.aba !== AQ_ABA) return false;
      var bom = o.cel ? a.end === o.cel : o.sel ? sep(h.s.address).end === o.sel : h.u.some(function (u) { return sep(u.address).end === a.end; });
      if (bom) AQ_FEITO[id] = true;
      return bom;
    } };
}
// valor DIGITADO na célula do pedido (fórmula não vale)
function DIG(v) { return { ok: function (x) { return !U().eF(x.f) && (typeof v === "string" ? sa(x.v) === sa(v) : U().igual(x.v, v)); } }; }
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\$/g, "").trim().toLowerCase(); }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
var AQ = {
  cod: 1, aba: AQ_ABA, titulo: "NAVEGAÇÃO <span>RELÂMPAGO</span>", ic: "⌨️", t3: 300, t2: 480, linhas: 30,
  regra1: "Os comandos novos da aula, juntos com o professor: 2.000 peças que o mouse levaria minutos para rolar, uma palavra longe, uma senha em outra aba e o almoxarifado para a barra de status. O PALCO vê onde está o seu cursor.",
  dica: "Ctrl + seta salta até a borda dos dados. Ctrl+End e Ctrl+Home vão aos extremos. F5 (ou a Caixa de Nome) leva a um endereço. Ctrl+Page Down troca de aba. A barra de status soma o que está selecionado.",
  apoio: "Faça na ordem: o pedido de cursor ganha ✅ quando o cursor chega lá.",
  monta: async function (ws, ctx) {
    AQ_FEITO = {};
    ws.getRange("H2").values = [["📦 2.000 PEÇAS (pedidos 1 a 4)"]]; ws.getRange("H4").values = [["PEÇAS"]];
    ws.getRange("H5:H" + (AQ_FIM - 1)).values = trecho(AQ_FIM - 5, function (i) { return [10 + (i * 37) % 990]; });
    ws.getRange("H" + AQ_FIM).values = [["⚑"]]; ws.getRange("H" + AQ_FIM).format.fill.color = "#F0B84A"; ws.getRange("H" + AQ_FIM).format.font.bold = true;
    ws.getRange("J2").values = [["🧰 ALMOXARIFADO (pedidos 8 a 10)"]];
    ws.getRange("J4:L16").values = [["ITEM", "QTD", "VALOR"]].concat(ALMOX); ws.getRange("L5:L16").numberFormat = ALMOX.map(function () { return ["0.00"]; });
    ws.getRange("N2").values = [["✋ ALÇA E PONTEIRO (11 e 12)"]]; ws.getRange("N4").values = [["DIA"]]; ws.getRange("N5").values = [["Seg"]];
    ws.getRange("O11").values = [["◄ até aqui (Dom)"]]; ws.getRange("N5:N11").format.fill.color = "#E8EEF6";
    ws.getRange("N14").values = [["MOVA-ME"]]; ws.getRange("N14").format.fill.color = "#FFE14D"; ws.getRange("P13").values = [["DESTINO"]]; ws.getRange("P14").format.fill.color = "#C6EFCE";
    ws.getRange("R20").values = [["★"]]; ws.getRange("R20").format.font.color = "#A0442F"; ws.getRange("R20").format.font.bold = true;
    ws.getRange("AZ300").values = [["TOPÁZIO"]]; ws.getRange("AZ300").format.fill.color = "#F0B84A"; ws.getRange("AZ300").format.font.bold = true;
    ["H2", "J2", "N2"].forEach(function (a) { ws.getRange(a).format.font.bold = true; ws.getRange(a).format.font.color = "#A0442F"; });
    ["H4", "J4:L4", "N4"].forEach(function (a) { ws.getRange(a).format.fill.color = "#001838"; ws.getRange(a).format.font.color = "#FFFFFF"; ws.getRange(a).format.font.bold = true; });
    ws.getRange("H:H").format.columnWidth = 60; ws.getRange("J:J").format.columnWidth = 90; ws.getRange("K:L").format.columnWidth = 52; ws.getRange("N:N").format.columnWidth = 70;
    var b = await abaApoio(ctx, AQ_ARM, AQ_ABA, "depois");
    b.getRange("B2").values = [["🧰 ARMÁRIO · a senha é"]]; b.getRange("B3").values = [[AQ_SENHA]];
    b.getRange("B2").format.font.bold = true; b.getRange("B3").format.font.size = 28; b.getRange("B3").format.font.bold = true; b.getRange("B3").format.font.color = "#A0442F";
    b.getRange("B5").values = [["Agora volte: Ctrl+Page Up."]]; b.getRange("B5").format.font.italic = true;
    ws.activate(); await ctx.sync();
  },
  pedidos: [[
    Q("Clique em H5 (a primeira peça) e chegue à ⚑ no fim das 2.000 peças com um toque", ["H5", "Ctrl+↓"], NAV(1, { cel: "H" + AQ_FIM })),
    Q("Volte ao topo da lista (o cabeçalho PEÇAS, em H4)", ["Ctrl+↑"], NAV(2, { cel: "H4" }, 1)),
    Q("Vá ao fim real da aba (a última célula usada; ela pode estar vazia)", ["Ctrl+End"], NAV(3, { fim: true })),
    Q("De lá, volte para A1", ["Ctrl+Home"], NAV(4, { cel: "A1" }, 3)),
    Q("Vá a AZ300 com a tecla F5, leia a palavra, volte (F5, D9) e DIGITE a palavra na sua célula", ["F5", "AZ300", "Enter", "F5", "D9", "Enter"], DIG("TOPÁZIO")),
    Q("Ache a ★ (à direita, abaixo do almoxarifado), clique nela e DIGITE na sua célula o endereço que a Caixa de Nome mostra", ["clicar na ★", "ler a Caixa de Nome"], DIG("R20")),
    Q("A aba ARMÁRIO E01, logo depois desta, guarda uma senha: vá, leia, volte e DIGITE na sua célula", ["Ctrl+Page Down", "Ctrl+Page Up"], DIG(AQ_SENHA)),
    Q("Clique em K5 e selecione a QTD inteira, até o último número", ["K5", "Ctrl+Shift+↓"], NAV(8, { sel: "K5:K16" })),
    Q("Leia a SOMA da QTD na barra de status e DIGITE na sua célula", ["selecionar K5:K16", "Soma no rodapé"], DIG(AQ_SOMA)),
    Q("Com o cursor dentro do almoxarifado, selecione a tabela toda de uma vez (região atual)", ["Ctrl+T", "ou", "Ctrl+Shift+Espaço"], NAV(10, { sel: "J4:L16" })),
    Q("Arraste a alça de N5 (Seg) até N11: a coluna vira Seg, Ter, Qua, Qui, Sex, Sáb, Dom", ["N5", "🖱️ alça ✚", "arrastar ↓"],
      { fora: "N5:N11", ok: function (x, q) { var v = q("N5:N11").v; return ["seg", "ter", "qua", "qui", "sex", "sab", "dom"].every(function (d, i) { return sa(v[i][0]) === d; }); } }),
    Q("Leve MOVA-ME (N14) até o DESTINO verde (P14) arrastando pela borda", ["🖱️ borda ✥", "arrastar"],
      { fora: "P14", ok: function (x, q) { return sa(q("P14").v) === "mova-me" && sa(q("N14").v) === ""; } })]]
};

// ======================================================================= COMANDO · NAVEGAR SEM PROCURAR (10 mágicas)
var ABA = "COMANDO E01";
var SOMA7 = [37, 52, 18, 44, 61, 25, 39, 70, 13, 48, 56, 22];
var M8 = [120, 85, 230, "—", 145, 310, 95, 60, "falta", 275, 180, 40, 205, 160, 90];
var NOMES5 = ["Ana", "Bia", "Caio", "Davi", "Eva", "Gil", "Heitor", "Íris", "Júlio", "Lia", "Mário", "Nina", "Otto", "Paula", "Rui"];
var ALVO5 = 117;
var MAGICAS = [
  { fim: 58, t: "O SALTO (Ctrl + seta)", antes: [["CURSOR", "COMO"], ["topo da lista", "?"]], depois: [["CURSOR", "COMO"], ["⚑ no fim", "5 toques"]],
    ops: ["Rolou com a rodinha do mouse e clicou", "Ctrl+↓ salta de borda em borda do bloco de dados", "Apertou ↓ cinquenta vezes"], certa: 1,
    keys: ["Ctrl", "↓"],
    passos: ["Ctrl + seta para sempre na fronteira entre cheio e vazio: no fim do trecho cheio ou no começo do próximo.", "Com o cursor no topo da TRILHA, toque Ctrl+↓ e observe onde ele para. Antes de cada toque, pense: onde está a próxima fronteira?", "Ctrl+↑ faz o caminho de volta. As 4 direções funcionam igual."],
    tarefa: "Chegue à ⚑ no fim da TRILHA (coluna B) só com Ctrl+↓. O PALCO vê onde o seu cursor está.",
    cab: ["B4:B4", ["TRILHA"]], foco: "B5",
    vals: [["B5:B24", col(trecho(20, function (i) { return 10 + (i * 7) % 90; }))], ["B28:B40", col(trecho(13, function (i) { return 15 + (i * 11) % 80; }))], ["B45:B58", col(trecho(13, function (i) { return 20 + (i * 13) % 70; }).concat(["⚑"]))]],
    monta: async function (H) { H.r("B58").format.fill.color = "#F0B84A"; H.r("B58").format.font.bold = true; },
    confere: chega(ABA, "B58") },
  { fim: 22, t: "VIRAR A ESQUINA (→ e ↓)", antes: [["CURSOR", "COMO"], ["B5", "?"]], depois: [["CURSOR", "COMO"], ["⚑ em K", "Ctrl+→ e Ctrl+↓"]],
    ops: ["Clicou direto na ⚑", "Ctrl+→ até o fim da linha e Ctrl+↓ até o fim da coluna", "Tab, Tab, Tab..."], certa: 1,
    keys: ["Ctrl", "→", "·", "Ctrl", "↓"],
    passos: ["Ctrl+→ anda pela linha de borda em borda: para no fim de cada trecho e no começo do próximo.", "Quando chegar à coluna K, troque de direção: Ctrl+↓ desce pela coluna até a ⚑.", "Conte os toques. Quem conta os toques está lendo a planilha, não procurando."],
    tarefa: "Saindo de B5, chegue à ⚑ da coluna K (lá embaixo) com Ctrl+→ e Ctrl+↓.",
    foco: "B5", vals: [["B5:D5", [[1, 2, 3]]], ["F5:H5", [[4, 5, 6]]], ["J5", [[7]]], ["K5:K12", col([8, 9, 10, 11, 12, 13, 14, 15])], ["K16:K22", col([16, 17, 18, 19, 20, 21, "⚑"])]],
    monta: async function (H) { H.r("B5:K5").format.fill.color = "#E8EEF6"; H.r("K5:K22").format.fill.color = "#E8EEF6"; H.r("K22").format.fill.color = "#F0B84A"; H.r("K22").format.font.bold = true; },
    confere: chega(ABA, "K22") },
  { fim: 12, t: "OS EXTREMOS (Ctrl+End e Ctrl+Home)", antes: [["ONDE", "ATALHO"], ["fim real", "?"], ["começo", "?"]], depois: [["ONDE", "ATALHO"], ["fim real", "Ctrl+End"], ["A1", "Ctrl+Home"]],
    ops: ["Rolou até não ter mais nada", "Ctrl+End vai à última célula usada; Ctrl+Home volta para A1", "Ctrl+↓ na coluna A"], certa: 1,
    keys: ["Ctrl", "End", "·", "Ctrl", "Home"],
    passos: ["Ctrl+End leva à última célula usada da aba: o cruzamento da última linha com a última coluna que têm alguma coisa. É o tamanho real da planilha.", "Ctrl+Home leva para A1, de qualquer lugar.", "Repare: a última célula pode estar vazia. Ela é o canto do retângulo usado, não o último número."],
    tarefa: "Aperte Ctrl+End (vá ao fim real desta aba) e, de lá, Ctrl+Home (volte para A1).",
    cab: ["B4:F4", ["DATA", "TURNO", "OPERADOR", "PEÇAS", "MÁQUINA"]], foco: "D8",
    vals: [["B5:F12", trecho(8, function (i) { return ["Dia " + (i + 1), ["A", "B", "C"][i % 3], NOMES5[i], 200 + i * 17, ["Torno 1", "Torno 2", "Fresa", "Retífica"][i % 4]]; })]],
    monta: async function () { this._viu = false; },
    confere: idaVolta(ABA, "A1") },
  { fim: 7, t: "IR PARA (tecla F5)", antes: [["O BAÚ ESTÁ EM", "PALAVRA"], ["lá longe", "?"]], depois: [["O BAÚ ESTÁ EM", "PALAVRA"], ["lá longe", "ESMERALDA"]],
    ops: ["Rolou para a direita e para baixo procurando", "Tecla F5 (ou a Caixa de Nome), digitou o endereço e Enter", "Usou Ctrl+End"], certa: 1,
    keys: ["F5", "endereço", "Enter"],
    passos: ["Quando você sabe o endereço, não procura: vai direto. Aperte a tecla F5, digite o endereço e Enter.", "A Caixa de Nome (à esquerda da barra de fórmulas) faz o mesmo: clique nela, digite o endereço e Enter.", "Para voltar, use de novo a tecla F5 e o endereço da resposta, ou Ctrl+Backspace (volta a tela para a célula ativa)."],
    tarefa: "Leia em C5 onde o baú está. Vá até lá com a tecla F5, descubra a palavra e DIGITE em C6.",
    vals: [["B5:B6", [["O BAÚ ESTÁ EM:"], ["PALAVRA DO BAÚ:"]]]], alvo: "C6", foco: "C6",
    monta: async function (H) {
      var far = "AZ" + H.linha(300); H.r("C5").values = [[far]]; H.r("C5").format.font.bold = true; H.r("C5").format.font.color = "#A0442F";
      var b = H.ws.getRange(far); b.values = [["ESMERALDA"]]; b.format.fill.color = "#F0B84A"; b.format.font.bold = true;
      H.r("B5:B6").format.font.bold = true;
    },
    confere: digitou("C6", "ESMERALDA") },
  { fim: 156, t: "PÁGINA A PÁGINA (Page Down)", antes: [["LISTA", "PINTADO"], ["150 nomes", "linha ?"]], depois: [["LISTA", "PINTADO"], ["150 nomes", "linha achada ✔"]],
    ops: ["Arrastou a barra de rolagem", "Page Down folheia uma tela inteira por vez, olhando os dados", "Ctrl+↓ até o fim"], certa: 1,
    keys: ["Page Down", "Page Down", "…", "Page Up"],
    passos: ["Page Down desce uma tela inteira; Page Up sobe. É o jeito de LER uma lista, tela por tela.", "Alt+Page Down e Alt+Page Up andam uma tela para a direita e para a esquerda, em tabelas largas.", "Para CHEGAR a um lugar conhecido, Ctrl+seta e a tecla F5 são mais rápidos. Page Down é para olhar."],
    tarefa: "Folheie a lista com Page Down até achar o nome pintado de amarelo. Em que LINHA da planilha ele está? Volte com Page Up e DIGITE o número em E5.",
    cab: ["B4:C4", ["Nº", "NOME"]], alvo: "E5", foco: "B5",
    vals: [["B5:C154", trecho(150, function (i) { return [i + 1, NOMES5[(i * 7) % 15] + " " + (i + 1)]; })]],
    monta: async function (H) { H.r("C" + (5 + ALVO5)).format.fill.color = "#FFE14D"; H.r("C" + (5 + ALVO5)).format.font.bold = true; H.r("D5").values = [["LINHA →"]]; },
    confere: digitou("E5", function (H) { return H.linha(5 + ALVO5); }) },
  { fim: 6, t: "TROCAR DE ABA (Ctrl+Page Down)", antes: [["ABA", "SENHA"], ["BAÚ", "?"]], depois: [["ABA", "SENHA"], ["BAÚ", "4721"]],
    ops: ["Clicou no nome da aba lá embaixo", "Ctrl+Page Down vai para a próxima aba; Ctrl+Page Up volta", "Ctrl+Tab"], certa: 1,
    keys: ["Ctrl", "Page Down", "·", "Ctrl", "Page Up"],
    passos: ["Ctrl+Page Down vai para a aba seguinte; Ctrl+Page Up volta para a anterior. Segurando Ctrl, você pode tocar várias vezes.", "Com o teclado você não precisa procurar o nome da aba lá embaixo.", "Cada aba é uma planilha da mesma pasta de trabalho (o arquivo)."],
    tarefa: "A aba logo depois desta (BAÚ) guarda uma senha. Vá com Ctrl+Page Down, leia, volte com Ctrl+Page Up e DIGITE a senha em C5.",
    vals: [["B5", [["SENHA DO BAÚ:"]]]], alvo: "C5", foco: "C5",
    monta: async function (H, ctx) {
      var b = await abaApoio(ctx, "BAÚ", ABA, "depois");
      b.getRange("B2").values = [["🧰 BAÚ · a senha é"]]; b.getRange("B3").values = [[4721]];
      b.getRange("B2").format.font.bold = true; b.getRange("B3").format.font.size = 28; b.getRange("B3").format.font.bold = true; b.getRange("B3").format.font.color = "#A0442F";
      b.getRange("B5").values = [["Agora volte: Ctrl+Page Up."]]; b.getRange("B5").format.font.italic = true;
      H.r("B5").format.font.bold = true; H.ws.activate(); await ctx.sync();
    },
    confere: digitou("C5", 4721) },
  { fim: 16, t: "SOMA SEM FÓRMULA (barra de status)", antes: [["PEÇAS", "SOMA"], ["12 números", "?"]], depois: [["PEÇAS", "SOMA"], ["12 números", "485"]],
    ops: ["Somou na calculadora", "Selecionou as células e leu a Soma na barra de status", "Escreveu =SOMA"], certa: 1,
    keys: ["selecionar", "olhar a barra de status"],
    passos: ["Selecione células com números: a barra de status (rodapé do Excel) mostra Média, Contagem e Soma na hora, sem nenhuma fórmula.", "Selecione clicando na primeira e Shift+clique na última (ou Shift+setas). Leia a Soma no rodapé.", "Cuidado com o cabeçalho: se ele entrar na seleção, a Contagem aumenta 1."],
    tarefa: "Selecione as PEÇAS (B5 até B16), leia a SOMA na barra de status e DIGITE o número em E5 (sem fórmula).",
    cab: ["B4:B4", ["PEÇAS"]], vals: [["B5:B16", col(SOMA7)], ["D5", [["SOMA →"]]]], alvo: "E5", foco: "B5",
    confere: digitou("E5", 485) },
  { fim: 19, t: "BOTÃO DIREITO NA BARRA (Máximo e Contagem)", antes: [["VALORES", "MÁXIMO", "SÓ NÚMEROS"], ["15 células", "?", "?"]], depois: [["VALORES", "MÁXIMO", "SÓ NÚMEROS"], ["15 células", "310", "13"]],
    ops: ["Procurou o maior com os olhos", "Botão direito na barra de status: ligou Máximo e Contagem Numérica", "Classificou a coluna"], certa: 1,
    keys: ["botão direito na barra", "✔ Máximo", "✔ Contagem Numérica"],
    passos: ["Clique com o botão direito na barra de status: aparece a lista do que ela pode mostrar. Ligue Mínimo, Máximo e Contagem Numérica.", "Contagem conta as células PREENCHIDAS (números e textos). Contagem Numérica conta só os números.", "Selecione C5:C19 e leia: o Máximo e a Contagem Numérica. Os traços e o texto \"falta\" não são números."],
    tarefa: "Selecione os VALORES (C5:C19). DIGITE o MÁXIMO em F5 e a CONTAGEM NUMÉRICA (só números) em F6.",
    cab: ["C4:C4", ["VALORES"]], vals: [["C5:C19", col(M8)], ["E5:E6", [["MÁXIMO →"], ["SÓ NÚMEROS →"]]]], alvo: ["F5", "F6"], foco: "C5",
    confere: async function (H, ctx) { return (await digitou("F5", 310)(H, ctx)) && (await digitou("F6", 13)(H, ctx)); } },
  { fim: 12, t: "OS PONTEIROS (mover e copiar)", antes: [["MOVA-ME", "", "DESTINO"], ["COPIE-ME", "", "CÓPIA"]], depois: [["", "", "MOVA-ME"], ["COPIE-ME", "", "COPIE-ME"]],
    ops: ["Recortou e colou com o menu", "Arrastou pela BORDA (seta de 4 pontas); com Ctrl, a seta ganha um + e copia", "Digitou de novo no destino"], certa: 1,
    keys: ["🖱️ borda ✥", "arrastar", "·", "Ctrl", "🖱️ arrastar"],
    passos: ["O formato do ponteiro diz o que o mouse vai fazer: cruz branca grossa seleciona; seta de 4 pontas (na BORDA da célula) move; com Ctrl aparece um + e copia; cruz preta fina (na alça) preenche.", "Aponte para a borda da célula amarela MOVA-ME até ver a seta de 4 pontas e arraste até a célula verde.", "Para copiar, faça o mesmo com a célula COPIE-ME segurando Ctrl: o original fica e a cópia aparece no destino."],
    tarefa: "Leve MOVA-ME (B5) até o DESTINO verde (F8) arrastando pela borda, e COPIE (com Ctrl) a célula COPIE-ME (B10) para a célula verde F12.",
    vals: [["B5", [["MOVA-ME"]]], ["B10", [["COPIE-ME"]]]], foco: "B5",
    monta: async function (H) { H.r("B5").format.fill.color = "#FFE14D"; H.r("B10").format.fill.color = "#FFE14D"; H.r("F8").format.fill.color = "#C6EFCE"; H.r("F12").format.fill.color = "#C6EFCE";
      H.r("E8").values = [["DESTINO →"]]; H.r("E12").values = [["CÓPIA →"]]; },
    conf: [{ a: "F8", v: "MOVA-ME", f: false }, { a: "B5", v: "", f: false }, { a: "B10", v: "COPIE-ME", f: false }, { a: "F12", v: "COPIE-ME", f: false }] },
  { fim: 12, t: "A ALÇA DE PREENCHIMENTO", antes: [["DIA"], ["Seg"], ["?"], ["?"]], depois: [["DIA"], ["Seg"], ["Ter"], ["… Dom"]],
    ops: ["Digitou os sete dias", "Arrastou a alça (quadradinho do canto) para baixo: o Excel continua a sequência", "Copiou e colou Seg seis vezes"], certa: 1,
    keys: ["🖱️ alça ✚", "arrastar ↓"],
    passos: ["A alça é o quadradinho no canto inferior direito da célula selecionada. Em cima dela o ponteiro vira uma cruz preta fina.", "Arraste a alça de \"Seg\" para baixo até a linha marcada: o Excel conhece a sequência dos dias e continua sozinho.", "Funciona com meses, números em sequência e datas. Vamos aprofundar no Encontro 03."],
    tarefa: "Arraste a alça de B5 (Seg) para baixo até B11 (◄ até aqui): a coluna tem que mostrar Seg, Ter, Qua, Qui, Sex, Sáb, Dom.",
    cab: ["B4:B4", ["DIA"]], vals: [["B5", [["Seg"]]], ["C11", [["◄ até aqui (Dom)"]]]], foco: "B5",
    monta: async function (H) { H.r("B5:B11").format.fill.color = "#E8EEF6"; },
    conf: [{ a: "B5:B11", v: function (i) { return ["seg", "ter", "qua", "qui", "sex", "sab", "dom"][i]; }, f: false }] }
];

// ------------------------------------------------------------------ MODO FANTASMA: o PALCO faz cada comando na planilha real, desfaz e passa a vez
function S(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
var DEMOS = [
  [S([], "O cursor começa no topo da TRILHA, em B5.", vai("B5"), 1200), S(["Ctrl", "↓"], "1º toque: para no FIM do trecho cheio (B24).", vai("B24")),
   S(["Ctrl", "↓"], "2º toque: pula o vazio e para no COMEÇO do próximo trecho (B28).", vai("B28")), S(["Ctrl", "↓"], "3º toque: fim desse trecho (B40).", vai("B40")),
   S(["Ctrl", "↓"], "4º toque: começo do último trecho (B45).", vai("B45")), S(["Ctrl", "↓"], "5º toque: chegou à ⚑. Cinco toques, nenhuma rolagem.", vai("B58"), 1800)],
  [S([], "Começo em B5, na ponta da linha.", vai("B5"), 1100), S(["Ctrl", "→"], "Fim do 1º trecho da linha (D5).", vai("D5"), 1100), S(["Ctrl", "→"], "Começo do próximo (F5).", vai("F5"), 1000),
   S(["Ctrl", "→"], "Fim dele (H5).", vai("H5"), 1000), S(["Ctrl", "→"], "Pula o vazio até J5...", vai("J5"), 900), S(["Ctrl", "→"], "...e chega à coluna K.", vai("K5"), 1100),
   S(["Ctrl", "↓"], "Vira a esquina: desce até o fim do trecho (K12).", vai("K12"), 1000), S(["Ctrl", "↓"], "Começo do próximo (K16).", vai("K16"), 1000), S(["Ctrl", "↓"], "⚑ em K22.", vai("K22"), 1700)],
  [S([], "O cursor está no meio da tabela.", vai("D8"), 1100), S(["Ctrl", "End"], "Ctrl+End: a última célula usada da aba, o canto do retângulo usado.", async function (H) { H.ws.getUsedRange(false).getLastCell().select(); }, 2000),
   S(["Ctrl", "Home"], "Ctrl+Home: de qualquer lugar, direto para A1.", async function (H) { H.ws.getRange("A1").select(); }, 1800)],
  [S(["F5"], "A tecla F5 abre a caixa Ir para.", vai("C6"), 1500),
   S(["endereço", "Enter"], "Digita o endereço e Enter: o cursor vai direto, sem rolar. (Aqui, um baú de treino.)", async function (H) { var d = H.ws.getRange("AZ" + H.linha(10)); d.values = [["RUBI"]]; d.format.fill.color = "#F0B84A"; d.select(); }, 2200),
   S(["F5", "endereço", "Enter"], "Para voltar, a tecla F5 de novo, com o endereço da resposta.", vai("C6"), 1500)],
  [S([], "Topo da lista de 150 nomes.", vai("C5"), 1000), S(["Page Down"], "Uma tela inteira para baixo...", vai("C35")), S(["Page Down"], "...e mais uma. Os olhos leem enquanto desce.", vai("C65")),
   S(["Page Down"], "Page Down é para LER a lista, tela por tela.", vai("C95")), S(["Page Up"], "Page Up sobe uma tela.", vai("C65"), 1600)],
  [S([], "A senha está na aba seguinte.", vai("C5"), 1000),
   S(["Ctrl", "Page Down"], "Ctrl+Page Down: próxima aba. (Senha de treino 0000.)", async function (H, ctx) { var b = ctx.workbook.worksheets.getItem("BAÚ"); b.getRange("B3").values = [["0000"]]; b.activate(); b.getRange("B3").select(); }, 2000),
   S(["Ctrl", "Page Up"], "Ctrl+Page Up: volta para a aba anterior.", async function (H) { H.ws.activate(); H.r("C5").select(); }, 1300),
   S(["0000", "Enter"], "Digita a senha na célula da resposta.", async function (H) { H.r("C5").values = [["0000"]]; }, 1600)],
  [S([], "Começa na primeira peça.", vai("B5"), 1000), S(["Shift", "↓"], "Shift + setas vai pintando a seleção...", vai("B5:B6"), 900), S(["Shift", "↓"], "", vai("B5:B7"), 700),
   S(["Shift", "↓"], "Olhe o rodapé do Excel: Soma 151, Média e Contagem destas 4, sem nenhuma fórmula.", vai("B5:B8"), 2600)],
  [S([], "Seleciona os primeiros valores.", vai("C5:C9"), 1600), S(["botão direito na barra"], "Botão direito na barra de status abre a lista: marque Máximo e Contagem Numérica.", vai("C5:C9"), 2400),
   S([], "Repare: a Contagem conta o texto \"—\"; a Contagem Numérica não.", vai("C5:C9"), 2200)],
  [S(["borda ✥"], "Na BORDA da célula amarela o ponteiro vira seta de 4 pontas...", vai("B5"), 1500),
   S(["arrastar"], "...arrasta, e o conteúdo MUDA de lugar.", async function (H) { H.r("F8").values = [["MOVA-ME"]]; H.r("B5").clear(); H.r("F8").select(); }, 1700),
   S(["Ctrl", "borda", "arrastar"], "Com Ctrl, aparece um + na seta: o original fica e nasce uma CÓPIA.", async function (H) { H.r("F12").copyFrom(H.r("B10")); H.r("F12").select(); }, 2000)],
  [S(["alça ✚"], "O quadradinho no canto da célula é a alça: o ponteiro vira cruz preta fina.", vai("B5"), 1600),
   S(["arrastar ↓"], "Arrasta para baixo: o Excel conhece a sequência e continua sozinho.", async function (H) { H.r("B5").autoFill(H.r("B5:B11"), "FillDefault"); H.r("B5:B11").select(); }, 2200)]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 1, aba: ABA, titulo: "NAVEGAR <span>SEM PROCURAR</span>", resumo: "NAVEGAR SEM PROCURAR · seu resumo de navegação", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Qual atalho de hoje mais economizou o seu tempo? Por quê?",
  "No aquecimento, um toque atravessou 2.000 peças. Quanto tempo você levaria rolando com o mouse? O que muda no jeito de pensar o caminho?",
  "Quando o Ctrl+↓ não parou onde você esperava, o que havia na planilha naquele ponto?",
  "Onde, no seu trabalho ou na sua vida, aparece uma lista grande? Como você andaria nela agora?"];

// motor comum, carregado uma vez quando o aluno abre a primeira etapa que o usa
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>01</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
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
if (PALCO.teste) PALCO.teste.e01 = { CMD: CMD };

PALCO.modulos[1] = {
  etapas: [
    { id: "diagnostico", ic: "🧭", t: "Diagnóstico · meu ponto de partida", d: "32 itens de Excel: marque o quanto você já domina (não vale nota)", min: 10, abrir: diagnostico },
    { id: "aquec1", ic: "⌨️", t: "Aquecimento · Navegação Relâmpago", d: "12 pedidos com os comandos novos da aula (Ctrl+setas, extremos, tecla F5, abas, barra de status, região, alça e ponteiro), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🧭", t: "Navegar sem procurar", d: "10 mágicas: Ctrl+setas, extremos, tecla F5, Page Down, abas, barra de status, ponteiros e alça", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · navegação", d: "24 obstáculos, 3 por estação (o almoxarifado)", min: 45, abrir: usa(function (M, c) { M.pista(c, "e01_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🏴‍☠️", t: "Desafio CAÇA AO TESOURO", d: "5 níveis + 3 bônus · o mapa do pirata Barba-Ruiva, 1.600 linhas para explorar sem mouse", min: 60, abrir: extra("e01_tesouro.js", "CAÇA AO <span>TESOURO</span>") }]
};
