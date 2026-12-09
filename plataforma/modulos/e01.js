// PALCO EXCEL · Encontro 01 · Ambiente do Excel e navegação (motor comum: motor.js)
// Etapas: Diagnóstico · Corrida 1 (mouse) · Raio-X da janela · 10 mágicas de navegação · Corrida 2 (teclado) · Pista Ninja · Caça ao Tesouro · Reflexão
// O PALCO lê onde está o cursor (célula ativa e seleção): a navegação é conferida sozinha, sem célula de resposta.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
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
  ".e1diag button{flex:0;min-width:30px;padding:5px 7px;font-size:11px;background:var(--azul)}.e1diag button.on{background:var(--ouro);color:#1B1B1B}" +
  ".e1win{background:#fff;color:#1B1B1B;border-radius:8px;overflow:hidden;font:11px Segoe UI,Arial;user-select:none;border:2px solid #217346}" +
  ".e1win .p{cursor:pointer;outline:2px dashed transparent;outline-offset:-2px;transition:.15s}.e1win .p:hover{outline-color:#D9A441;background:rgba(217,164,65,.18)}" +
  ".e1win .p.ok{outline-color:#2E9E5B;background:rgba(46,158,91,.2)}.e1win .p.nao{outline-color:#BC1F36;background:rgba(188,31,54,.2)}" +
  ".e1win .r{display:flex;align-items:center;gap:6px;padding:3px 6px}.e1win .tit{background:#217346;color:#fff}.e1win .guias{background:#217346;color:#E8F3EC;gap:9px}" +
  ".e1win .fx{border-bottom:1px solid #D0D0D0}.e1win .nb{border:1px solid #BDBDBD;padding:1px 6px;min-width:44px}.e1win .fb{flex:1;border:1px solid #BDBDBD;padding:1px 6px}" +
  ".e1win table{border-collapse:collapse;width:100%}.e1win td,.e1win th{border:1px solid #E1E1E1;height:15px;font-size:10px;text-align:center}.e1win th{background:#F3F3F3;font-weight:400;color:#555}" +
  ".e1win .at{outline:2px solid #217346;outline-offset:-2px;font-weight:700}.e1win .st{background:#F3F3F3;border-top:1px solid #D0D0D0;justify-content:space-between}" +
  ".e1win .grupos{border-bottom:1px solid #D0D0D0;justify-content:space-around;color:#666;font-size:9px}.e1win .cmds{justify-content:space-around;font-size:13px}" +
  ".e1pergunta{font-size:20px;font-weight:800;color:var(--ouro);margin:8px 0}.e1info{font-size:12px;line-height:1.45;min-height:54px}";
function injeta() { if (!document.getElementById("e01css")) { var s = document.createElement("style"); s.id = "e01css"; s.textContent = CSS; document.head.appendChild(s); } }
function guarda(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function pega(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }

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
    m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Ponto de partida registrado: Básico " + pct(0, BAS.length) + "% · Avançado " + pct(BAS.length, resp.length) + "%. Agora, a corrida!" : "Guardado para enviar depois.";
    setTimeout(PALCO.voltar, 1800);
  };
}

// ======================================================================= CORRIDA MOUSE x TECLADO
var LIN0 = 6, NLIN = 3000, ABA_C = "CORRIDA E01";
function corrida(c, id, n) {
  injeta();
  var CR1 = "palco_cor1e01_" + PALCO.S.usuario, t1 = pega(CR1) || +(PALCO.S.prog[c + "/aquec1"] || {}).tempo_s || null, ULT = LIN0 + NLIN - 1;
  R.innerHTML = PALCO.topo((n === 1 ? "CORRIDA <span>1 · MOUSE</span>" : "CORRIDA <span>2 · TECLADO</span>")) +
    '<div class="topo"><div class="sub" style="margin:0" id="subt">' + (n === 2 && t1 ? "sua corrida 1: " + fmt(t1 * 1000) : "") + '</div><div class="relogio" id="rel">00:00.0</div></div>' +
    '<div class="caixa entra"><div class="etiq">' + (n === 1 ? "Só com o mouse" : "Só com o teclado") + '</div><div class="tarefa" style="font-size:16px">' +
    (n === 1 ? "Uma lista de 3.000 peças. Chegue até a última (a ⚑ CHEGADA) SÓ COM O MOUSE: role e clique nela. Nada de Ctrl, setas ou Page Down."
      : "A mesma corrida, agora só com o teclado: o cursor começa no topo da lista. Um toque leva você até a ⚑.") + "</div>" +
    '<div class="dica" style="margin-top:6px">' + (n === 1 ? "O relógio para sozinho quando o cursor chegar à última peça." : "Dica: Ctrl+↓ salta até a borda do bloco de dados. O relógio para sozinho na chegada.") + "</div>" +
    '<div class="teclas" id="tec"></div><div class="estrelas" id="est"></div></div>' +
    '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btV">VOLTAR</button></div><div class="msg" id="m">A aba ' + ABA_C + " será criada.</div>";
  PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
  PALCO.teclas(document.getElementById("tec"), n === 1 ? ["🖱️ rolar", "🖱️ clicar"] : ["Ctrl", "↓"], n === 1 ? 0 : 1);
  var t0 = 0, acabou = false;
  document.getElementById("btC").onclick = async function () {
    var r = rng(semente(PALCO.S.usuario + "|corrida" + n));
    try {
      await PALCO.aba(ABA_C);
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA_C); ws.showGridlines = false;
        ws.getRange("B2").values = [[(n === 1 ? "🖱️ CORRIDA 1 · SÓ COM O MOUSE" : "⌨️ CORRIDA 2 · SÓ COM O TECLADO")]];
        ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
        ws.getRange("B3").values = [["Chegue à ⚑ CHEGADA, na última peça da lista. O PALCO para o relógio sozinho."]]; ws.getRange("B3").format.font.italic = true;
        var h = ws.getRange("B5:C5"); h.values = [["PEÇAS", ""]]; h.format.fill.color = "#001838"; h.format.font.color = "#FFFFFF"; h.format.font.bold = true;
        ws.getRange("B" + LIN0 + ":B" + ULT).values = trecho(NLIN, function () { return [inteiro(r, 10, 999)]; });
        ws.getRange("B" + LIN0 + ":B" + ULT).format.fill.color = "#E8EEF6";
        var f = ws.getRange("C" + ULT); f.values = [["⚑ CHEGADA"]]; f.format.font.bold = true; f.format.font.color = "#A0442F";
        ws.getRange("B" + ULT).format.fill.color = "#F0B84A";
        ws.getRange("B:B").format.columnWidth = 70; ws.getRange("C:C").format.columnWidth = 90;
        ws.getRange("B" + LIN0).select();
        await ctx.sync();
      });
    } catch (e) { var m0 = document.getElementById("m"); m0.className = "msg erro"; m0.textContent = "Erro no Excel: " + e.message; return; }
    this.style.display = "none";
    document.getElementById("m").textContent = n === 1 ? "Valendo! Mão no mouse." : "Valendo! Mouse em repouso.";
    t0 = performance.now(); acabou = false;
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100);
    PALCO.vigia(async function () {
      if (acabou) return;
      await Excel.run(async function (ctx) {
        var o = await onde(ctx);
        if (o.aba === ABA_C && linCol(o.cel)[0] === ULT) await chegou((performance.now() - t0) / 1000);
      });
    }, 150);
  };
  async function chegou(s) {
    acabou = true; PALCO.paraTudo();
    var m = document.getElementById("m");
    if (n === 1 && s < 4) {
      PALCO.som("erro"); m.className = "msg erro";
      m.textContent = "Chegou em " + fmt(s * 1000) + "? Rápido demais para o mouse: isso foi teclado! Na corrida 1 vale só rolar e clicar. Tente de novo.";
      var b = document.getElementById("btC"); b.style.display = ""; b.textContent = "TENTAR DE NOVO"; return;
    }
    var est = 3;
    if (n === 2) { var x = t1 ? t1 / s : 0; est = !t1 ? (s < 3 ? 3 : s < 8 ? 2 : 1) : x >= 8 ? 3 : x >= 3 ? 2 : 1; }
    PALCO.som("fim"); PALCO.celebra(document.getElementById("est"), "⭐".repeat(est) + " " + fmt(s * 1000), 1200);
    m.className = "msg ok"; m.textContent = "Chegada em " + fmt(s * 1000) + ". Gravando...";
    if (n === 1) guarda(CR1, s);
    var ok = await PALCO.registra(c, id, { concluida: true, estrelas: est, tempo_s: Math.round(s * 10) / 10, detalhes: { corrida: n } });
    m.textContent = m.textContent.replace("Gravando...", ok ? "Gravado! ⭐ " + est : "Guardado para enviar depois.");
    var cx = R.querySelector(".caixa");
    cx.insertAdjacentHTML("beforeend", '<div class="placar entra" style="margin-top:12px">' + (n === 2
      ? '<div><b>' + (t1 ? fmt(t1 * 1000) : "--") + '</b><small>MOUSE</small></div><div><b>' + fmt(s * 1000) + '</b><small>TECLADO</small></div><div><b>' + (t1 ? Math.max(1, Math.round(t1 / s)) + "×" : "?") + '</b><small>MAIS RÁPIDO</small></div>'
      : '<div><b>' + fmt(s * 1000) + '</b><small>SÓ MOUSE</small></div><div><b>3.000</b><small>LINHAS</small></div><div><b>?</b><small>E NO TECLADO?</small></div>') + "</div>" +
      (n === 2 && t1 ? '<div class="msg ok" style="font-size:14px">O teclado foi ' + Math.max(1, Math.round(t1 / s)) + " vezes mais rápido!</div>" : "") +
      '<div class="linha"><button id="btV2">VOLTAR À AULA</button></div>');
    document.getElementById("btV2").onclick = PALCO.voltar;
  }
}

// ======================================================================= RAIO-X DA JANELA (13 partes)
var PARTES = [
  ["Barra de título", "Mostra o nome do arquivo aberto. Os botões à direita minimizam, maximizam e fecham.", "Arquivo sem nome = ainda não foi salvo"],
  ["Barra de Ferramentas de Acesso Rápido", "Atalhos fixos: Salvar, Desfazer, Refazer. Você pode incluir outros.", "Ctrl+B salva · Ctrl+Z desfaz"],
  ["Guias da faixa de opções", "Arquivo, Página Inicial, Inserir, Fórmulas, Dados, Exibir... Cada guia agrupa um tipo de tarefa.", "Alt mostra as letras de cada guia"],
  ["Grupos", "Dentro de cada guia, os comandos ficam reunidos em grupos (Fonte, Alinhamento, Número...).", "A setinha ↘ do grupo abre mais opções"],
  ["Comandos", "Os botões que executam as ações: negrito, alinhar, somar, classificar...", "Ctrl+F1 recolhe/mostra a faixa"],
  ["Caixa de Nome", "Mostra o endereço da célula ativa. Digite um endereço nela e Enter para ir até lá.", "Mesma função do F5"],
  ["Barra de fórmulas", "Mostra o conteúdo real da célula: o número digitado ou a fórmula por trás do resultado.", "F2 edita dentro da célula"],
  ["Cabeçalhos de coluna e de linha", "Letras nomeiam as colunas (A, B, C...) e números nomeiam as linhas. Clicar no cabeçalho seleciona a coluna ou a linha inteira.", "Endereço = coluna + linha (B3)"],
  ["Célula ativa", "A célula com a borda verde: é nela que o que você digita vai parar.", "Setas, Enter e Tab movem a célula ativa"],
  ["Guias de planilha (abas)", "Cada arquivo (pasta de trabalho) pode ter várias planilhas. O ⊕ cria uma nova.", "Ctrl+Page Up / Page Down troca de aba"],
  ["Barra de status", "Mostra o modo (Pronto, Digite, Editar) e, com células selecionadas, Média, Contagem e Soma.", "Botão direito: ativa Mínimo e Máximo"],
  ["Modos de exibição", "Normal (para trabalhar), Layout da Página (como vai imprimir) e Visualização da Quebra de Página.", "Também na guia Exibir"],
  ["Zoom", "Aproxima ou afasta a planilha sem mudar nada nos dados nem na impressão.", "Ctrl + roda do mouse"]];
function janela() {
  var p = function (i, html, st) { return '<span class="p" data-p="' + i + '"' + (st ? ' style="' + st + '"' : "") + ">" + html + "</span>"; };
  var th = function (x) { return '<th class="p" data-p="7">' + x + "</th>"; };
  var g = "<tr><th></th>" + ["A", "B", "C", "D", "E", "F"].map(th).join("") + "</tr>";
  var dados = [["Peças", "", "", "", ""], ["30", "", "", "", ""], ["50", "", "", "", ""], ["40", "", "", "", ""], ["", "", "", "", ""]];
  dados.forEach(function (l, i) { g += "<tr>" + th(i + 1) + "<td></td>" + l.map(function (v, j) { return "<td" + (i === 2 && j === 0 ? ' class="at"' : "") + ">" + v + "</td>"; }).join("") + "</tr>"; });
  return '<div class="e1win">' +
    '<div class="r tit">' + p(1, "💾 ↶ ↷") + p(0, "Controle de Produção.xlsx - Excel &nbsp; — ▢ ✕", "flex:1;text-align:right") + "</div>" +
    '<div class="r guias">' + p(2, "Arquivo &nbsp; Página Inicial &nbsp; Inserir &nbsp; Fórmulas &nbsp; Dados &nbsp; Exibir", "flex:1") + "</div>" +
    '<div class="r cmds">' + p(4, "📋 ✂ &nbsp; <b>N</b> <i>I</i> <u>S</u> &nbsp; ≡ ≡ &nbsp; R$ % &nbsp; Σ ⇅ 🔍", "flex:1;text-align:center") + "</div>" +
    '<div class="r grupos">' + p(3, "Área de Transf. · Fonte · Alinhamento · Número · Edição", "flex:1;text-align:center") + "</div>" +
    '<div class="r fx">' + p(5, "B3 ▾") .replace('class="p"', 'class="p nb"') + "<i>fx</i>" + p(6, "50").replace('class="p"', 'class="p fb"') + "</div>" +
    "<table>" + g.replace('class="at"', 'class="at p" data-p="8"') + "</table>" +
    '<div class="r" style="background:#F3F3F3;border-top:1px solid #D0D0D0">' + p(9, "◄ ► &nbsp; <b>Produção</b> &nbsp; Estoque &nbsp; ⊕") + "</div>" +
    '<div class="r st">' + p(10, "Pronto &nbsp; Média: 40 &nbsp; Contagem: 3 &nbsp; Soma: 120") + p(11, "▦ ▤ ▥") + p(12, "– ──●── + 100%") + "</div></div>";
}
function raiox(c) {
  injeta();
  var ordem = PARTES.map(function (x, i) { return i; }), r = rng(Date.now());
  for (var i = ordem.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = ordem[i]; ordem[i] = ordem[j]; ordem[j] = t; }
  var k = 0, erros = 0, t0 = performance.now(), travado = false;
  R.innerHTML = PALCO.topo("RAIO-X <span>DA JANELA</span>") +
    '<div class="topo"><div class="sub" style="margin:0" id="subt">13 partes · erros: 0</div><div class="relogio" id="rel">00:00.0</div></div>' +
    '<div class="trilha">' + PARTES.map(function (x, i) { return '<i id="tr' + i + '"></i>'; }).join("") + "</div>" +
    '<div class="caixa entra"><div class="etiq">Clique na parte da janela</div><div class="e1pergunta" id="perg"></div>' + janela() +
    '<div class="e1info" id="info" style="margin-top:10px"></div><div class="estrelas" id="est"></div></div>' +
    '<div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
  PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
  PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100);
  function pergunta() { document.getElementById("perg").textContent = "Onde fica: " + PARTES[ordem[k]][0] + "?"; document.getElementById("tr" + k).className = "atual"; }
  R.querySelectorAll(".e1win [data-p]").forEach(function (el) {
    el.onclick = function (ev) {
      ev.stopPropagation(); if (travado || k >= ordem.length) return;
      var alvo = ordem[k], i = +el.dataset.p, info = document.getElementById("info");
      if (i !== alvo) {
        erros++; PALCO.som("erro"); el.classList.add("nao"); setTimeout(function () { el.classList.remove("nao"); }, 600);
        info.innerHTML = "<b>Isso é: " + esc(PARTES[i][0]) + ".</b> " + esc(PARTES[i][1]) + " Procure de novo.";
        document.getElementById("subt").textContent = "13 partes · erros: " + erros; return;
      }
      travado = true; PALCO.som("ok"); el.classList.add("ok");
      info.innerHTML = "<b>✔ " + esc(PARTES[i][0]) + ".</b> " + esc(PARTES[i][1]) + ' <span class="kmini">' + esc(PARTES[i][2]) + "</span>";
      document.getElementById("tr" + k).className = "feito";
      setTimeout(function () { el.classList.remove("ok"); travado = false; k++; if (k < ordem.length) pergunta(); else fim(); }, 1300);
    };
  });
  pergunta();
  async function fim() {
    PALCO.paraTudo();
    var s = (performance.now() - t0) / 1000, est = erros <= 1 ? 3 : erros <= 4 ? 2 : 1;
    PALCO.som("fim"); PALCO.celebra(document.getElementById("est"), "⭐".repeat(est), 1200);
    var info = document.getElementById("info"); info.innerHTML = "Raio-X completo em " + fmt(s * 1000) + " com " + erros + " erro(s). Montando o resumo na aba RAIO-X E01... ";
    try {
      await PALCO.aba("RAIO-X E01");
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("RAIO-X E01"); ws.showGridlines = false;
        ws.getRange("B2").values = [["🩻 RAIO-X DA JANELA DO EXCEL · seu resumo"]]; ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
        var h = ws.getRange("B4:E4"); h.values = [["Nº", "PARTE", "PARA QUE SERVE", "ATALHO / DICA"]]; h.format.fill.color = "#001838"; h.format.font.color = "#FFFFFF"; h.format.font.bold = true;
        ws.getRange("B5:E17").values = PARTES.map(function (x, i) { return [i + 1, x[0], x[1], x[2]]; });
        ws.getRange("B:B").format.columnWidth = 26; ws.getRange("C:C").format.columnWidth = 190; ws.getRange("D:D").format.columnWidth = 420; ws.getRange("E:E").format.columnWidth = 220;
        ws.getRange("D5:D17").format.wrapText = true; ws.getRange("C5:C17").format.font.bold = true; ws.getRange("B5:E17").format.verticalAlignment = "Center";
        ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = ws.getRange("B4:E17").format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
        ws.getRange("B19").values = [["A planilha em números: 1.048.576 linhas · 16.384 colunas (de A até XFD) · 1 célula ativa por vez · endereço = letra da coluna + número da linha."]];
        ws.getRange("B19").format.font.italic = true; ws.getRange("B19").format.font.color = "#4F6228";
        await ctx.sync();
      });
      info.innerHTML += "pronto.";
    } catch (e) { info.innerHTML += "(não consegui escrever no Excel: " + esc(e.message) + ")"; }
    var ok = await PALCO.registra(c, "raiox", { concluida: true, estrelas: est, tempo_s: Math.round(s), detalhes: { erros: erros } });
    info.insertAdjacentHTML("beforeend", '<div class="msg ' + (ok ? "ok" : "") + '">' + (ok ? "Gravado! ⭐ " + est : "Guardado para enviar depois.") + '</div><div class="linha"><button id="btV2">VOLTAR À AULA</button></div>');
    document.getElementById("btV2").onclick = PALCO.voltar;
  }
}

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
var CMD = { cod: 1, aba: ABA, titulo: "NAVEGAR <span>SEM PROCURAR</span>", resumo: "NAVEGAR SEM PROCURAR · seu resumo de navegação", magicas: MAGICAS, proxima: "a Corrida 2 (só teclado)" };

var PERG = ["Qual atalho de hoje mais economizou o seu tempo? Por quê?",
  "Compare as duas corridas. O que mudou na forma como você pensou o caminho até o fim da lista?",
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
if (PALCO.teste) PALCO.teste.e01 = { CMD: CMD, PARTES: PARTES };

PALCO.modulos[1] = {
  etapas: [
    { id: "diagnostico", ic: "🧭", t: "Diagnóstico · meu ponto de partida", d: "32 itens de Excel: marque o quanto você já domina (não vale nota)", min: 10, abrir: diagnostico },
    { id: "aquec1", ic: "🖱️", t: "Corrida 1 · só com o mouse", d: "3.000 linhas até a chegada, rolando e clicando", min: 10, abrir: function (c) { corrida(c, "aquec1", 1); } },
    { id: "raiox", ic: "🩻", t: "Raio-X da janela", d: "13 partes do Excel: ache cada uma e descubra para que serve", min: 15, abrir: raiox },
    { id: "comando", ic: "🧭", t: "Navegar sem procurar", d: "10 mágicas: Ctrl+setas, extremos, tecla F5, Page Down, abas, barra de status, ponteiros e alça", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "aquec2", ic: "⌨️", t: "Corrida 2 · só com o teclado", d: "a mesma corrida, mouse em repouso: quantas vezes mais rápido?", min: 5, abrir: function (c) { corrida(c, "aquec2", 2); } },
    { id: "pista", ic: "🥷", t: "Pista Ninja · navegação", d: "24 obstáculos, 3 por estação (o almoxarifado)", min: 45, abrir: usa(function (M, c) { M.pista(c, "e01_pista.js"); }) },
    { id: "desafio", ic: "🏴‍☠️", t: "Desafio CAÇA AO TESOURO", d: "5 níveis + 3 bônus · o mapa do pirata Barba-Ruiva, 1.600 linhas para explorar sem mouse", min: 50, abrir: extra("e01_tesouro.js", "CAÇA AO <span>TESOURO</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) }]
};
