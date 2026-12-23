// PALCO EXCEL · Encontro 01 · Ambiente do Excel e navegação (motor comum: motor.js)
// Etapas: Diagnóstico · Aquecimento (chegar e procurar) · Comandos (selecionar e usar) · Pista Ninja · Reflexão · Desafio CAÇA AO TESOURO (e01_tesouro.js).
// Desde 22/12/2026 o aquecimento e os comandos usam o treino.js: ver, fazer junto, fazer sozinho e decidir.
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

// ======================================================================= OS COMANDOS DA AULA (treino.js + roteiros/e01.json)
// Método novo (22/12/2026), no lugar da Navegação Relâmpago (12 pedidos) e das 10 mágicas: em cada comando o aluno VÊ na planilha, FAZ JUNTO com a ajuda sumindo
// e FAZ SOZINHO em outra planilha; no fim do bloco, uma situação em que ele ESCOLHE o comando. São 14 comandos em 4 blocos, do simples ao complexo, sem segunda rodada.
// As etapas continuam "aquec1" (até 3 estrelas) e "comando" (até 30): a nota da turma conta etapas, e o XP usa as estrelas.
// O roteiro é o mesmo do app do celular; aqui ficam só os textos que no computador precisam ser outros.
var AJUSTES = {
  "e01-rodape-mais": { junto: { passos: {
    1: { ajuda: "tudo", pede: "Ligue o Máximo e a Contagem Numérica no rodapé. Qual foi a maior venda?", teclas: [["botão direito no rodapé"], ["marcar Máximo e Contagem Numérica"], ["escrever em C13"]] } } } },
  "e01-sit-reuniao": { passos: { 1: { pede: "Leia o Máximo no rodapé do Excel. Qual foi a maior venda?" } } }
};
var TREINO = {
  aquec1: { cod: 1, etapa: "aquec1", roteiro: "e01.json", blocos: ["andar", "procurar"], titulo: "CHEGAR <span>E PROCURAR</span>", maximo: 3, proxima: "a segunda parte dos comandos", ajustes: AJUSTES },
  comando: { cod: 1, etapa: "comando", roteiro: "e01.json", blocos: ["selecionar", "usar"], titulo: "SELECIONAR <span>E USAR</span>", maximo: 30, proxima: "a Pista Ninja", ajustes: AJUSTES }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>01</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

var PERG = ["Qual atalho de hoje mais economizou o seu tempo? Por quê?",
  "No treino, três toques atravessaram 2.000 linhas. Quanto tempo você levaria rolando com o mouse? O que muda no jeito de pensar o caminho?",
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
PALCO.modulos[1] = {
  etapas: [
    { id: "diagnostico", ic: "🧭", t: "Diagnóstico · meu ponto de partida", d: "32 itens de Excel: marque o quanto você já domina (não vale nota)", min: 10, abrir: diagnostico },
    { id: "aquec1", ic: "⌨️", t: "Aquecimento · Chegar e procurar", d: "7 comandos novos, junto com o professor: endereço, Ctrl+seta, Ctrl+End, F5, Page Down, trocar de aba e Localizar. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("aquec1") },
    { id: "comando", ic: "🧭", t: "Comandos · Selecionar e usar", d: "7 comandos novos: Shift+seta, Ctrl+Shift+seta, Ctrl+T, soma no rodapé, máximo, mover e copiar, alça. No fim, você escolhe qual usar", min: 30, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · navegação", d: "24 obstáculos, 3 por estação (o almoxarifado)", min: 45, abrir: usa(function (M, c) { M.pista(c, "e01_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🏴‍☠️", t: "Desafio CAÇA AO TESOURO", d: "5 níveis + 3 bônus · o mapa do pirata Barba-Ruiva, 1.600 linhas para explorar sem mouse", min: 60, abrir: extra("e01_tesouro.js", "CAÇA AO <span>TESOURO</span>") }]
};
