// PALCO no celular · liga tudo: a planilha simulada, o "Excel" para o PALCO, o próprio PALCO (plataforma/app.js, sem mudanças),
// o modo treino (progresso guardado no celular), o painel arrastável, a faixa de teclas, a Fita e as janelas.
(function () {
  "use strict";
  var P = window.PlanilhaPalco;
  var ORIGEM = "https://gustavotatin.github.io/palco-excel/";
  var raizMeta = (document.querySelector('meta[name="palco-raiz"]') || {}).content || "../";
  var RAIZ = new URL(raizMeta, location.href).href; // pasta que tem plataforma/
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (t) { return P.esc(t); };

  // ------------------------------------------------------------------ pasta, grade, Excel simulado
  var pasta = new P.Pasta();
  P.instalaExcel(pasta, window);
  var ui = {}, grade, cmd;

  // ------------------------------------------------------------------ servidor local (modo treino)
  function chave(u) { return "palco_movel_" + u; }
  function le(k, pad) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : pad; } catch (e) { return pad; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function apiLocal(corpo) {
    var u = (le("palco_sessao", {}) || {}).usuario || corpo.usuario || "aluno";
    switch (corpo.acao) {
      case "entrar": case "cadastrar": u = String(corpo.usuario || "aluno").trim(); return { ok: true, token: "treino", usuario: u, progresso: le(chave(u) + "_prog", {}) };
      case "progresso": return { ok: true, progresso: le(chave(u) + "_prog", {}) };
      case "salvar": var pr = le(chave(u) + "_prog", {}), k = corpo.aula + "/" + corpo.etapa, ant = pr[k] || {};
        pr[k] = { concluida: !!corpo.concluida || !!ant.concluida, estrelas: Math.max(corpo.estrelas || 0, ant.estrelas || 0), tempo_s: corpo.tempo_s, quando: Date.now() };
        grava(chave(u) + "_prog", pr); return { ok: true, progresso: pr };
      case "perfil": return { ok: true, perfil: le(chave(u) + "_perfil", { nome: u }) };
      case "perfil_salvar": grava(chave(u) + "_perfil", Object.assign(le(chave(u) + "_perfil", {}), corpo.perfil || corpo)); return { ok: true };
      case "vitrine": return { ok: true, itens: [] };
    }
    return { ok: true };
  }
  var fetch0 = window.fetch.bind(window);
  window.fetch = function (url, op) {
    var s = String(url && url.url || url);
    if (/script\.google\.com\/macros/.test(s)) { var corpo = {}; try { corpo = JSON.parse(op && op.body || "{}"); } catch (e) {} var r = apiLocal(corpo); return Promise.resolve({ ok: true, json: function () { return Promise.resolve(r); }, text: function () { return Promise.resolve(JSON.stringify(r)); } }); }
    if (s.indexOf(ORIGEM) === 0) {
      var local = RAIZ + s.slice(ORIGEM.length);
      return fetch0(local.split("?")[0], op).then(function (res) {
        if (!/\.(js|css|html)$/.test(local.split("?")[0])) return res;
        return res.text().then(function (t) { var tt = t.split(ORIGEM).join(RAIZ); return { ok: res.ok, status: res.status, text: function () { return Promise.resolve(tt); }, json: function () { return Promise.resolve(JSON.parse(tt)); } }; });
      });
    }
    return fetch0(url, op);
  };
  // abrir links (guias) fora do app
  window.open = (function (o) { return function (u, a, b) { try { return o.call(window, u, a || "_blank", b); } catch (e) { location.href = u; } }; })(window.open);

  // ------------------------------------------------------------------ janelas, menus e avisos
  var acaoFolha = null;
  ui.folha = function (tit, html, botoes) {
    $("folhaTit").textContent = tit; $("folhaCorpo").innerHTML = html; var b = $("folhaBts"); b.innerHTML = "";
    (botoes || [["Fechar"]]).forEach(function (x) { var bt = document.createElement("button"); bt.textContent = x[0]; bt.onclick = function () { var r = x[1] ? x[1]($("folhaCorpo")) : null; if (r !== false) ui.fechaFolha(); }; b.appendChild(bt); });
    b.hidden = !(botoes && botoes.length);
    $("folha").hidden = false; return $("folhaCorpo");
  };
  ui.fechaFolha = function () { $("folha").hidden = true; $("folhaCorpo").innerHTML = ""; };
  $("folhaX").onclick = ui.fechaFolha;
  $("folha").addEventListener("pointerdown", function (e) { if (e.target === $("folha")) ui.fechaFolha(); });
  var tAviso;
  ui.aviso = function (t, tipo) { var a = $("aviso"); a.textContent = t; a.className = "aviso " + (tipo || "erro"); a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(function () { a.hidden = true; }, tipo === "dica" ? 2600 : 4200); };
  $("aviso").onclick = function () { this.hidden = true; };
  ui.escolha = function (tit, opcoes, fn) { var c = ui.folha(tit, '<div class="lista-menu">' + opcoes.map(function (o, i) { return '<button data-i="' + i + '">' + esc(o[0]) + "</button>"; }).join("") + "</div>", null);
    Array.prototype.forEach.call(c.querySelectorAll("button"), function (b) { b.onclick = function () { ui.fechaFolha(); fn(opcoes[+b.dataset.i][1]); }; }); };
  ui.menuLista = function (tit, itens) { var c = ui.folha(tit, '<div class="lista-menu">' + itens.map(function (o, i) { return '<button data-i="' + i + '">' + esc(o[0]) + (o[2] ? "<small>" + esc(o[2]) + "</small>" : "") + "</button>"; }).join("") + "</div>", null);
    Array.prototype.forEach.call(c.querySelectorAll("button"), function (b) { b.onclick = function () { ui.fechaFolha(); itens[+b.dataset.i][1](); }; }); };
  ui.pergunta = function (tit, rot, val, fn, senha) { var c = ui.folha(tit, "<label>" + esc(rot) + '</label><input id="pgV" ' + (senha ? 'type="password" ' : "") + 'value="' + esc(val || "") + '">', [["OK", function (f) { fn(f.querySelector("#pgV").value); }], ["Cancelar"]]);
    var i = c.querySelector("#pgV"); setTimeout(function () { i.focus(); i.select(); }, 60); i.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); var v = i.value; ui.fechaFolha(); fn(v); } }; };
  var PALETA = ["", "#000000", "#FFFFFF", "#C00000", "#FF0000", "#FFC000", "#FFFF00", "#92D050", "#00B050", "#00B0F0", "#0070C0", "#002060", "#7030A0", "#F2F2F2", "#D9D9D9", "#FCE4D6", "#FFF2CC", "#E2EFDA", "#DDEBF7", "#F8CBAD", "#C6E0B4", "#BDD7EE", "#FFE699", "#ED7D31"];
  ui.cores = function (tit, fn) { var c = ui.folha(tit, '<div class="cores-pal">' + PALETA.map(function (x) { return '<button data-c="' + x + '" aria-label="' + (x || "Automática") + '" style="background:' + (x || "linear-gradient(135deg,#fff 45%,#d33 50%,#fff 55%)") + '"></button>'; }).join("") + "</div>", null);
    Array.prototype.forEach.call(c.querySelectorAll("button"), function (b) { b.onclick = function () { ui.fechaFolha(); fn(b.dataset.c); }; }); };
  ui.inserirFuncao = function () {
    var nomes = Object.keys(P.EN).filter(function (n) { return P.FN[P.EN[n]]; }).sort();
    var c = ui.folha("Inserir Função", '<div class="fn-busca"><input id="fnB" placeholder="Procure uma função (ex.: soma, procv, data)"></div><div class="fn-l" id="fnL"></div>', [["Fechar"]]);
    function lista(q) { q = (q || "").toUpperCase(); var sem = function (s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
      c.querySelector("#fnL").innerHTML = nomes.filter(function (n) { return !q || sem(n).indexOf(sem(q)) >= 0 || sem((P.DESC[P.EN[n]] || "").toUpperCase()).indexOf(sem(q)) >= 0; }).slice(0, 80).map(function (n) { return '<button data-f="' + n + '"><b>' + n + "</b><small>" + esc(P.DESC[P.EN[n]] || "") + "</small></button>"; }).join("");
      Array.prototype.forEach.call(c.querySelectorAll("#fnL button"), function (b) { b.onclick = function () { ui.fechaFolha(); grade.edita(true, "=" + b.dataset.f + "("); }; }); }
    c.querySelector("#fnB").oninput = function () { lista(this.value); }; lista("");
  };

  // ------------------------------------------------------------------ a grade
  grade = new P.Grade($("planilha"), pasta, {
    aviso: function (t, tipo) { ui.aviso(t, tipo); },
    teclado: function () { return painel.dataset.tam !== "cheio" && $("folha").hidden; },
    aoEditar: function (sim) { document.body.classList.toggle("editando", sim); if (sim) { painelAntes = painel.dataset.tam; if (painel.dataset.tam !== "mini") poePainel("mini"); montaTeclas(); } else { if (painelAntes && painelAntes !== "mini") poePainel(painelAntes); painelAntes = null; montaTeclas(); } },
    atalho: function (k, ctrl, shift, alt) { return cmd.atalho(k, ctrl, shift, alt); },
    aoSelecionar: function () { mostraDicaValidacao(); if (grade.op.depoisToque) { var f = grade.op.depoisToque; grade.op.depoisToque = null; f(); } },
    menuAba: function (a, el) { menuAba(a); },
    podeEditar: function (a, r, c) { if (a.protegida && a.fmt(r, c).travada !== false) { ui.aviso("A célula que você está tentando alterar está em uma planilha protegida. Para alterá-la, desproteja a planilha (Fita › Revisão)."); return false; } return true; }
  });
  if (window.innerWidth < 600) grade.poeZoom(0.85); // celular em pé: um pouco mais de planilha na tela (pinça para aproximar)
  cmd = new P.Comandos(grade, ui);
  grade.el.fx.onclick = function () { ui.inserirFuncao(); };
  // toque nos botões de filtro, na seta da lista e nos gráficos
  grade.toqueEspecial = function (p, x, y) {
    var a = pasta.ativa, F = a.filtro;
    var noBotao = function (c) { var xr = grade.telaX(c) + a.largura(c) * grade.zoom; return x > xr - 22 * grade.zoom && x <= xr; };
    if (F && p.r === F.r1 && p.c >= F.c1 && p.c <= F.c2 && noBotao(p.c)) { cmd.menuFiltro(p.c); return true; }
    var t = pasta.tabelas.filter(function (q) { return q.aba === a && q.filtro && p.r === q.r1 && p.c >= q.c1 && p.c <= q.c2; })[0];
    if (t && noBotao(p.c)) { cmd.menuFiltro(p.c, t); return true; }
    var V = a.validacaoEm(p.r, p.c);
    if (V && V.tipo === "lista" && V.seta !== false && a.sel.ar === p.r && a.sel.ac === p.c && noBotao(p.c)) { listaValidacao(V, p.r, p.c); return true; }
    return false;
  };
  function listaValidacao(V, r, c) {
    fechaListaVal(); var a = pasta.ativa, ops = a.opcoesLista(V, r, c), R = grade.retangulo(r, c, r, c);
    var d = document.createElement("div"); d.className = "lista-val"; d.style.left = R.x + "px"; d.style.top = (R.y + R.h) + "px"; d.style.minWidth = R.w + "px";
    d.innerHTML = ops.map(function (o) { return '<button data-v="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") || '<button disabled>(lista vazia)</button>';
    grade.el.area.appendChild(d);
    Array.prototype.forEach.call(d.querySelectorAll("button[data-v]"), function (b) { b.onclick = function () { fechaListaVal(); grade.acao(function () { a.digita(r, c, b.dataset.v); }, "digitar"); P.disparaMudanca(a, P.endA1(r, c, r, c)); }; });
    setTimeout(function () { document.addEventListener("pointerdown", fora, true); }, 0);
    function fora(e) { if (!d.contains(e.target)) { fechaListaVal(); document.removeEventListener("pointerdown", fora, true); } }
  }
  function fechaListaVal() { Array.prototype.forEach.call(document.querySelectorAll(".lista-val"), function (x) { x.remove(); }); }
  function mostraDicaValidacao() {
    Array.prototype.forEach.call(document.querySelectorAll(".dica-val"), function (x) { x.remove(); });
    var a = pasta.ativa, s = a.sel, V = a.validacaoEm(s.ar, s.ac), X = a.cel(s.ar, s.ac), R = grade.retangulo(s.ar, s.ac, s.ar, s.ac);
    if (X && (X.com || X.nota)) { var n = document.createElement("div"); n.className = "dica-val dica-nota"; n.style.left = Math.max(4, Math.min(R.x + R.w + 4, grade.el.area.clientWidth - 214)) + "px"; n.style.top = (R.x + R.w + 4 > grade.el.area.clientWidth - 214 ? R.y + R.h + 4 : R.y) + "px"; n.innerHTML = "<b>" + (X.com ? "💬 Comentário" : "🗒 Nota") + "</b>" + esc((X.com || X.nota).texto); grade.el.area.appendChild(n); }
    if (!V) return;
    if (V.tipo === "lista" && V.seta !== false) { var b = document.createElement("div"); b.className = "dica-val"; b.style.cssText = "left:" + (R.x + R.w - 20) + "px;top:" + R.y + "px;width:20px;height:" + R.h + "px;padding:0;text-align:center;line-height:" + R.h + "px;background:#eee"; b.textContent = "▾"; grade.el.area.appendChild(b); }
    if (V.aviso && V.aviso.showPrompt !== false && (V.aviso.title || V.aviso.message)) { var d = document.createElement("div"); d.className = "dica-val"; d.style.left = (R.x + 10) + "px"; d.style.top = (R.y + R.h + 4) + "px"; d.innerHTML = "<b>" + esc(V.aviso.title || "") + "</b><br>" + esc(V.aviso.message || ""); grade.el.area.appendChild(d); }
  }
  grade.el.rola.addEventListener("scroll", function () { Array.prototype.forEach.call(document.querySelectorAll(".dica-val"), function (x) { x.remove(); }); fechaListaVal(); }, { passive: true });
  // gráficos: tocar abre os elementos do gráfico; arrastar move
  grade.controles = P.Controles(grade, ui, pasta);
  grade.ligaObjeto = function (el, g) {
    if (g.ct) { grade.controles.liga(el, g); return; }
    var ini = null;
    el.addEventListener("pointerdown", function (e) { e.stopPropagation(); ini = { x: e.clientX, y: e.clientY, t: g.top, l: g.left, m: false }; el.setPointerCapture(e.pointerId); grade.objAtivo = g; grade.desenhaLogo(); });
    el.addEventListener("pointermove", function (e) { if (!ini) return; var dx = e.clientX - ini.x, dy = e.clientY - ini.y; if (Math.abs(dx) + Math.abs(dy) > 8) ini.m = true; if (ini.m) { g.left = Math.max(0, ini.l + dx * .75 / grade.zoom); g.top = Math.max(0, ini.t + dy * .75 / grade.zoom); grade.desenhaLogo(); } });
    el.addEventListener("pointerup", function () { if (ini && !ini.m && g.fonte) cmd.editarGrafico(g); ini = null; });
  };
  // menu do toque longo
  grade.menu = function () { ui.menuLista("Célula " + P.colLetra(pasta.ativa.sel.ac + 1) + (pasta.ativa.sel.ar + 1), P.MENU_CEL(cmd)); };
  function menuAba(a) {
    if (pasta.protegida) { ui.aviso("A estrutura da pasta está protegida: não dá para inserir, excluir, renomear, mover, ocultar nem reexibir abas. Desproteja em Fita › Revisão › Proteger Pasta de Trabalho."); return; }
    ui.menuLista("Aba " + a.nome, [
      ["Renomear", function () { ui.pergunta("Renomear Aba", "Nome", a.nome, function (n) { n = (n || "").trim(); if (!n || n === a.nome) return; if (/[\\\/?*\[\]:]/.test(n) || n.length > 31) { ui.aviso("Nome de aba inválido."); return; } grade.acao(function () { P.planilhaDe(a).name = n; }); grade.guias(); }); }],
      ["Excluir", function () { if (pasta.abas.length < 2) { ui.aviso("A pasta precisa ter pelo menos uma aba."); return; } grade.acao(function () { pasta.removeAba(a); }); grade.vaiAba(pasta.ativa); }],
      ["Mover para a esquerda", function () { var i = pasta.abas.indexOf(a); if (i > 0) { pasta.abas.splice(i, 1); pasta.abas.splice(i - 1, 0, a); pasta.marcaSujo(); grade.guias(); grade.desenhaLogo(); } }],
      ["Mover para a direita", function () { var i = pasta.abas.indexOf(a); if (i < pasta.abas.length - 1) { pasta.abas.splice(i, 1); pasta.abas.splice(i + 1, 0, a); pasta.marcaSujo(); grade.guias(); grade.desenhaLogo(); } }],
      ["Cor da Guia", function () { ui.cores("Cor da Guia", function (c) { a.corGuia = c || null; grade.guias(); }); }],
      ["Duplicar", function () { grade.acao(function () { P.planilhaDe(a).copy(); }); grade.guias(); }],
      ["Ocultar", function () { if (pasta.abas.filter(function (x) { return x.visivel !== false; }).length < 2) return; a.visivel = false; var v = pasta.abas.filter(function (x) { return x.visivel !== false; })[0]; grade.vaiAba(v); }],
      ["Reexibir abas ocultas", function () { pasta.abas.forEach(function (x) { x.visivel = true; }); grade.guias(); }]]);
  }

  // ------------------------------------------------------------------ faixa de teclas do Excel
  var mod = grade.mod, teclas = $("teclas");
  var TECLAS = [["Ctrl", "ctrl"], ["Shift", "shift"], ["Alt", "alt"], ["|"], ["↑", "ArrowUp"], ["↓", "ArrowDown"], ["←", "ArrowLeft"], ["→", "ArrowRight"], ["Enter", "Enter"], ["Tab", "Tab"], ["Esc", "Escape"], ["|"],
    ["F2", "F2"], ["F4", "F4"], ["F5", "F5"], ["F9", "F9"], ["Home", "Home"], ["End", "End"], ["PgUp", "PageUp"], ["PgDn", "PageDown"], ["Del", "Delete"], ["Espaço", " "]];
  var FORM = [["=", "="], [";", ";"], ["(", "("], [")", ")"], [":", ":"], ["$", "$"], ['"', '"'], ["F4", "F4"], ["&", "&"], ["<", "<"], [">", ">"], ["*", "*"], ["/", "/"], ["+", "+"], ["-", "-"], ["%", "%"], ["ƒx", "fx"], ["←", "ArrowLeft"], ["→", "ArrowRight"], ["Enter ✔", "Enter"], ["Esc ✕", "Escape"]];
  function montaTeclas() {
    var L = grade.editando ? FORM : TECLAS;
    teclas.innerHTML = L.map(function (t) { if (t[0] === "|") return '<span class="tk sep"></span>'; var m = /^(ctrl|shift|alt)$/.test(t[1]); return '<button class="tk' + (m ? " mod" + (mod[t[1]] ? " on" : "") : "") + (grade.editando ? " form" : "") + '" data-k="' + esc(t[1]) + '">' + esc(t[0]) + "</button>"; }).join("");
  }
  teclas.addEventListener("pointerdown", function (e) {
    var b = e.target.closest(".tk"); if (!b || !b.dataset.k) return; e.preventDefault();
    var k = b.dataset.k;
    if (/^(ctrl|shift|alt)$/.test(k)) { mod[k] = !mod[k]; b.classList.toggle("on", mod[k]); if (mod.ctrl) mostraAtalhos(); else escondeAtalhos(); return; }
    if (k === "fx") { ui.inserirFuncao(); return; }
    if (grade.editando && k.length === 1) { grade.insereTexto(k); return; }
    grade.tecla(k, mod.ctrl, mod.shift, mod.alt);
    if (mod.ctrl || mod.alt || mod.shift) { mod.ctrl = mod.alt = mod.shift = false; escondeAtalhos(); montaTeclas(); }
  });
  var ATALHOS = [["C", "Copiar"], ["X", "Recortar"], ["V", "Colar"], ["Z", "Desfazer"], ["Y", "Refazer"], ["N", "Negrito"], ["I", "Itálico"], ["S", "Sublinhado"], ["1", "Formatar Células"], ["D", "Preencher Abaixo"], ["R", "Preencher à Direita"], ["L", "Localizar"], ["U", "Substituir"], ["T", "Selecionar Tudo"],
    ["E", "Preench. Relâmpago"], [";", "Data de hoje"], ["'", "Copiar de cima"], ["[", "Precedentes"], ["9", "Ocultar linha"], ["0", "Ocultar coluna"], ["-", "Excluir"], ["+", "Inserir"], ["F3", "Gerenciador de Nomes"], ["Home", "Início (A1)"], ["End", "Última célula"], ["PageDown", "Próxima aba"], ["PageUp", "Aba anterior"], ["ArrowDown", "Fim do bloco ↓"], ["ArrowRight", "Fim do bloco →"]];
  function mostraAtalhos() {
    escondeAtalhos(); var d = document.createElement("div"); d.className = "atalhos"; d.id = "atalhos";
    var pre = "Ctrl+" + (mod.shift ? "Shift+" : "") + (mod.alt ? "Alt+" : "");
    var L = ATALHOS.slice(); if (mod.shift) L = [["L", "Filtro"], ["$", "Moeda"], ["%", "Porcentagem"], ["!", "Número"], [":", "Hora atual"], ["F3", "Criar nomes"], ["V", "Colar valores"], ["ArrowDown", "Selecionar até o fim ↓"], ["ArrowRight", "Selecionar até o fim →"], ["End", "Selecionar até o fim"], ["~", "Formato Geral"]];
    if (mod.alt) L = [["V", "Colar Especial"], ["T", "Criar Tabela"]];
    d.innerHTML = L.map(function (x) { var nome = { ArrowDown: "↓", ArrowRight: "→", PageDown: "PgDn", PageUp: "PgUp" }[x[0]] || x[0]; return '<button data-k="' + esc(x[0]) + '"><b>' + esc(pre + nome) + "</b>" + esc(x[1]) + "</button>"; }).join("");
    document.body.appendChild(d);
    // fica logo acima da faixa de teclas, sem cobri-la (Ctrl + seta continua ao alcance do dedo)
    var T = teclas.getBoundingClientRect(), topo = $("planilha").getBoundingClientRect().top;
    d.style.position = "fixed"; d.style.bottom = (window.innerHeight - T.top + 4) + "px"; d.style.maxHeight = Math.max(120, T.top - topo - 8) + "px";
    Array.prototype.forEach.call(d.querySelectorAll("button"), function (b) { b.onclick = function () { var k = b.dataset.k; var c = mod.ctrl, s = mod.shift, al = mod.alt; mod.ctrl = mod.shift = mod.alt = false; escondeAtalhos(); montaTeclas(); grade.tecla(k, c, s, al) || cmd.atalho(k, c, s, al); }; });
  }
  function escondeAtalhos() { var d = $("atalhos"); if (d) d.remove(); }
  montaTeclas();
  $("btTeclas").onclick = function () { teclas.classList.toggle("oculto"); this.classList.toggle("on", !teclas.classList.contains("oculto")); };
  $("btTeclas").classList.add("on");
  $("btDesfaz").onclick = function () { if (grade.editando) grade.cancela(); if (pasta.ctrlZ()) cmd.depois(); };
  $("btRefaz").onclick = function () { if (pasta.ctrlY()) cmd.depois(); };

  // ------------------------------------------------------------------ Fita
  var abaFita = 0;
  $("btFita").onclick = function () {
    var F = P.FITA(cmd);
    var c = ui.folha("Fita", '<div class="fita-abas">' + F.map(function (x, i) { return '<button data-a="' + i + '"' + (i === abaFita ? ' class="on"' : "") + ">" + esc(x.aba) + "</button>"; }).join("") + '</div><div class="fita-grade" id="fitaG"></div>', null);
    function mostra(i) { abaFita = i; Array.prototype.forEach.call(c.querySelectorAll(".fita-abas button"), function (b) { b.classList.toggle("on", +b.dataset.a === i); });
      var g = c.querySelector("#fitaG"); g.innerHTML = F[i].itens.map(function (it, j) { return '<button data-j="' + j + '"><span class="' + (it[4] || "") + '">' + esc(it[0]) + "</span><b>" + esc(it[1]) + "</b>" + (it[2] ? "<small>" + esc(it[2]) + "</small>" : "") + "</button>"; }).join("");
      Array.prototype.forEach.call(g.querySelectorAll("button"), function (b) { b.onclick = function () { ui.fechaFolha(); F[i].itens[+b.dataset.j][3](); }; }); }
    Array.prototype.forEach.call(c.querySelectorAll(".fita-abas button"), function (b) { b.onclick = function () { mostra(+b.dataset.a); }; });
    mostra(abaFita);
  };

  // ------------------------------------------------------------------ painel do PALCO (arrastável)
  var painel = $("painel"), painelAntes = null;
  function poePainel(t) { painel.dataset.tam = t; $("btPainel").classList.toggle("on", t !== "mini"); setTimeout(function () { grade.tamanho(); }, 240); }
  $("btPainel").onclick = function () { poePainel(painel.dataset.tam === "mini" ? "meio" : "mini"); };
  (function () {
    var pega = $("pega"), y0 = null, h0 = 0, alt = 0;
    pega.addEventListener("pointerdown", function (e) { y0 = e.clientY; h0 = painel.getBoundingClientRect().height; alt = painel.parentNode.getBoundingClientRect().height; pega.setPointerCapture(e.pointerId); painel.style.transition = "none"; });
    pega.addEventListener("pointermove", function (e) { if (y0 === null) return; var h = Math.max(46, Math.min(alt, h0 - (e.clientY - y0))); painel.dataset.tam = "livre"; painel.style.height = h + "px"; });
    pega.addEventListener("pointerup", function (e) { if (y0 === null) return; var h = painel.getBoundingClientRect().height, moveu = Math.abs(e.clientY - y0) > 6; y0 = null; painel.style.transition = ""; painel.style.height = "";
      if (!moveu) { poePainel(painel.dataset.tam === "mini" || h < 80 ? "meio" : "mini"); return; }
      poePainel(h < alt * .2 ? "mini" : h > alt * .75 ? "cheio" : "meio"); });
  })();
  // o painel acompanha o PALCO: mapa e menu da aula ocupam a tela; quando o PALCO mexe na planilha, a planilha aparece
  var R = $("app");
  new MutationObserver(function () {
    var mapa = R.querySelector(".m3d, .etapas, #u");
    var txt = (R.querySelector(".topo h1") || {}).textContent || "PALCO";
    $("pegaTxt").textContent = txt.replace(/\s+/g, " ").trim().slice(0, 40);
    if (mapa && !painelAntes && painel.dataset.tam !== "cheio") poePainel("cheio");
  }).observe(R, { childList: true, subtree: false });
  // o que só o Excel do computador faz: o app avisa dentro do PALCO, sem mudar o PALCO
  var ENC = 0, NAO = {
    21: "O Power Query (Dados › Obter Dados) só existe no Excel do computador. Aqui você acompanha a demonstração e entende cada passo; para fazer de verdade, use o Excel do laboratório. Toque em PULAR quando terminar.",
    23: "Tabela dinâmica, segmentação de dados e gráfico dinâmico ainda não existem nesta versão do app. Aqui você acompanha a demonstração e a ideia de cada giro; para fazer, use o Excel do laboratório. Toque em PULAR quando terminar.",
    25: "Macros e VBA (gravar, Alt+F11, rodar) só existem no Excel do computador. Aqui você lê o código e o que ele faria; para gravar e rodar, use o Excel do laboratório. Toque em PULAR quando terminar." };
  var NAO_MAGICA = [[/SEGMENTA[ÇC][ÃA]O DE DADOS/, "A segmentação de dados ainda não existe nesta versão do app: acompanhe a demonstração e faça no Excel do laboratório. Toque em PULAR quando terminar."],
    [/OUTRO ARQUIVO/, "No celular o app trabalha com uma pasta só, então o vínculo com outro arquivo fica para o Excel do laboratório. Acompanhe a demonstração e toque em PULAR."],
    [/ANALISAR DADOS/, "Analisar Dados é a IA do Excel do computador (Microsoft 365) e não existe aqui. Acompanhe a demonstração e toque em PULAR."],
    [/SCRIPTS DO OFFICE|GRAVAR A[ÇC][ÕO]ES/, "Os Scripts do Office (Automatizar) só existem no Excel do computador e na web. Acompanhe a demonstração e toque em PULAR."]];
  function avisoMovel() {
    var h1 = R.querySelector(".topo h1"), m = h1 && /ENCONTRO\s*(\d+)/.exec(h1.textContent); if (m) ENC = +m[1];
    if (R.querySelector(".nota-movel")) return;
    var txt = null, alvo = null;
    var t = R.querySelector(".caixa .tarefa"); if (t) { NAO_MAGICA.forEach(function (x) { if (!txt && x[0].test(t.textContent.toUpperCase())) txt = x[1]; }); alvo = t.closest(".caixa"); }
    if (!txt && NAO[ENC] && !R.querySelector(".m3d")) { txt = NAO[ENC]; alvo = R.querySelector(".caixa, .etapas"); }
    if (!txt || !alvo) return;
    var d = document.createElement("div"); d.className = "nota-movel"; d.innerHTML = "<b>📱 No celular</b>" + esc(txt); alvo.parentNode.insertBefore(d, alvo);
  }
  new MutationObserver(function () { try { avisoMovel(); } catch (e) {} }).observe(R, { childList: true, subtree: true });
  var tPainel = null;
  pasta.ouvintes.push(function (o) { if (o === "excel" || o === "abas" || o === "ativa") { if (painel.dataset.tam === "cheio" && !R.querySelector(".m3d, .etapas")) { clearTimeout(tPainel); tPainel = setTimeout(function () { poePainel("meio"); }, 60); } if (o === "abas" || o === "ativa") grade.guias(); grade.extensao(); grade.desenhaLogo(); } });

  // o CSS do PALCO foi feito para a janela inteira do suplemento: aqui ele vale só dentro do painel (#app) e nos avisos de insígnia
  function escopo(css) {
    var i = 0, out = "";
    function sel(lista) {
      return lista.split(",").map(function (x) {
        x = x.trim(); if (!x) return x;
        if (x === ":root" || x.indexOf(".brinde") === 0 || x.indexOf("#app") === 0) return x;
        if (x === "html" || x === "body") return "#app";
        if (x === "*") return "#app, #app *";
        return "#app " + x;
      }).join(", ");
    }
    function bloco(fim) {
      var r = "";
      while (i < css.length) {
        var a = css.indexOf("{", i), f = css.indexOf("}", i);
        if (f >= 0 && (a < 0 || f < a)) { r += css.slice(i, f + 1); i = f + 1; if (fim) return r; continue; }
        if (a < 0) { r += css.slice(i); i = css.length; break; }
        var cab = css.slice(i, a), t = cab.trim(); i = a + 1;
        if (/^@(media|supports)/.test(t)) { r += cab + "{" + bloco(true); continue; }
        if (/^@/.test(t)) { var nv = 1, j = i; while (j < css.length && nv) { if (css[j] === "{") nv++; else if (css[j] === "}") nv--; j++; } r += cab + "{" + css.slice(i, j); i = j; continue; }
        var g = cab.match(/^(\s*)([\s\S]*?)(\s*)$/); r += g[1] + sel(g[2]) + g[3] + "{";
        var e = css.indexOf("}", i); r += css.slice(i, e + 1); i = e + 1;
      }
      return r;
    }
    out = bloco(false); return out;
  }

  // ------------------------------------------------------------------ início
  function comeca(nome) {
    grava("palco_sessao", { token: "treino", usuario: nome });
    $("boas").hidden = true; $("tela").hidden = false;
    grade.tamanho();
    fetch(ORIGEM + "plataforma/app.css").then(function (r) { return r.text(); }).then(function (css) { var st = document.createElement("style"); st.textContent = escopo(css) + "\n#app{padding:12px 14px}\n@media (max-width:640px){#app #lista>div{flex-wrap:wrap}#app #lista>div>span:last-child{flex:1 1 100%;text-align:left!important;padding-left:46px}#app .m3d{margin:0 -14px}#app .m3d-palco{height:min(48vh,420px);min-height:220px;margin-top:-64px}#app #linhaProf{position:relative;z-index:2}#app .m3d-dica{display:none}}"; document.head.insertBefore(st, document.head.querySelector('link[rel=stylesheet]')); })
      .then(function () { return fetch(ORIGEM + "plataforma/app.js").then(function (r) { return r.text(); }); })
      .then(function (js) { js = js.split("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js").join(new URL(RAIZ + "app/vendor/three.module.min.js", location.href).href); new Function(js)(); })
      // o motor comum já carregado desde o início (o aquecimento do E02, aberto antes de qualquer mágica, precisa dele)
      .then(function () { if (window.PALCO && !window.PALCO.motor) return fetch(ORIGEM + "plataforma/modulos/motor.js").then(function (r) { return r.text(); }).then(function (m) { new Function("PALCO", m)(window.PALCO); }); })
      .catch(function (e) { R.innerHTML = '<div class="msg erro">Não consegui carregar o PALCO: ' + esc(e.message) + "</div>"; });
  }
  var sess = le("palco_sessao", null);
  if (sess && sess.usuario) comeca(sess.usuario);
  $("boasForm").onsubmit = function (e) { e.preventDefault(); var n = $("boasNome").value.trim(); if (!n) { $("boasNome").focus(); return; } comeca(n); };
  // app instalável
  if ("serviceWorker" in navigator && location.protocol === "https:" && !/claude|claudeusercontent/.test(location.host)) navigator.serviceWorker.register("sw.js").catch(function () {});
  window.PALCO_MOVEL = { pasta: pasta, grade: grade, cmd: cmd, ui: ui };
})();
