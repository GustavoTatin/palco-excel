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
    if ($("folha").hidden) empilha("folha");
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
    teclado: function () { return painel.dataset.modo === "oculto" && $("folha").hidden; },
    aoEditar: function (sim) { document.body.classList.toggle("editando", sim); if (sim) { if (painel.dataset.modo !== "oculto") poeModo("oculto"); empilha("edita"); } montaTeclas(); setTimeout(function () { grade.tamanho(); grade.seguir && grade.seguir(); }, 60); },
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

  // ================================================================== JEITO DE TOQUE (Android)
  // A tela tem três modos para o PALCO: "pagina" (mapa, menu do encontro, diagnóstico, reflexão: o PALCO ocupa a tela),
  // "oculto" (a planilha ocupa a tela e a missão do momento fica num cartão embaixo) e "folha" (o PALCO inteiro sobe por cima, como folha).
  var R = $("app"), painel = $("painel"), missao = $("missao"), acoes = $("acoes"), teclas = $("teclas"), mod = grade.mod;
  var tecladoAberto = false;
  function poeModo(m) {
    if (painel.dataset.modo === m) return;
    painel.dataset.modo = m; document.body.dataset.modo = m;
    if (m === "folha") empilha("folha");
    setTimeout(function () { grade.tamanho(); }, 30);
    atualizaMissao();
  }

  // ------------------------------------------------------------------ teclas: nome da tecla → tecla de verdade
  var NOMES_TECLA = { "↓": "ArrowDown", "↑": "ArrowUp", "←": "ArrowLeft", "→": "ArrowRight", "SETA PARA BAIXO": "ArrowDown", "SETA PARA CIMA": "ArrowUp",
    "HOME": "Home", "END": "End", "PAGE DOWN": "PageDown", "PAGEDOWN": "PageDown", "PGDN": "PageDown", "PAGE UP": "PageUp", "PAGEUP": "PageUp", "PGUP": "PageUp",
    "ENTER": "Enter", "TAB": "Tab", "ESC": "Escape", "ESPAÇO": " ", "BARRA DE ESPAÇO": " ", "SPACE": " ", "DELETE": "Delete", "DEL": "Delete", "BACKSPACE": "Backspace" };
  // "Ctrl+Shift+↓" → { ctrl, shift, alt, k }; null quando não é tecla (ex.: "clicar na ★")
  function leCombo(t) {
    t = String(t || "").trim(); if (!t || /(^|\+)\s*\?\s*($|\+)/.test(t)) return null; // "?" = tecla escondida de propósito (o aluno lembra qual é)
    var partes = t.split(/\s*\+\s*(?=.)/), o = { ctrl: false, shift: false, alt: false, k: null, rot: t };
    for (var i = 0; i < partes.length; i++) {
      var p = partes[i].trim(), P2 = p.toUpperCase();
      if (P2 === "CTRL") { o.ctrl = true; continue; } if (P2 === "SHIFT") { o.shift = true; continue; } if (P2 === "ALT") { o.alt = true; continue; }
      if (i !== partes.length - 1) return null;
      if (NOMES_TECLA[P2]) o.k = NOMES_TECLA[P2];
      else if (/^F([1-9]|1[0-2])$/.test(P2)) o.k = P2;
      else if (p.length === 1) o.k = p;
      else return null;
    }
    return o.k ? o : null;
  }
  // aperta a combinação como o teclado faria (o PALCO enxerga igual)
  function aperta(o) {
    var alvo = document.activeElement;
    if (alvo && alvo !== document.body && /INPUT|TEXTAREA/.test(alvo.tagName) && !alvo.classList.contains("pl-ed") && !alvo.classList.contains("pl-form") && !o.ctrl && !o.alt) {
      if (o.k === "Enter") { alvo.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); var f = alvo.form || alvo.closest(".folha"); var ok = $("folhaBts") && $("folhaBts").querySelector("button"); if (ok && !$("folha").hidden) ok.click(); return; }
    }
    if (grade.editando && !o.ctrl && !o.alt && o.k.length === 1) { grade.insereTexto(o.k); return; }
    if (!grade.tecla(o.k, o.ctrl, o.shift, o.alt)) cmd.atalho(o.k, o.ctrl, o.shift, o.alt);
  }
  function mostraCombo(rot) { var d = $("comboToast"); if (!d) { d = document.createElement("div"); d.id = "comboToast"; d.className = "combo-toast"; document.body.appendChild(d); } d.innerHTML = rot.split(/\s*\+\s*/).map(function (x) { return "<kbd>" + esc(x) + "</kbd>"; }).join("<i>+</i>"); d.classList.remove("vai"); void d.offsetWidth; d.classList.add("vai"); }
  // texto de um chip que não é tecla, mas é endereço ("H5", "AZ300"): numa caixa de diálogo aberta, digita; senão seleciona a célula
  function enderecoOuTexto(t) {
    var inp = !$("folha").hidden && $("folhaCorpo").querySelector("input");
    if (inp) { inp.value = t; inp.focus(); return true; }
    return false;
  }

  // ------------------------------------------------------------------ cartão da missão (o que o PALCO pede agora)
  // visível dentro do PALCO (o painel pode estar guardado: por isso não dá para usar offsetParent)
  function visivel(el) { for (var x = el; x && x !== R; x = x.parentElement) { if (x.hidden || x.style.display === "none" || getComputedStyle(x).display === "none" || getComputedStyle(x).visibility === "hidden") return false; } return !!el; }
  function lerMissao() {
    var m = { etq: "", txt: "", chips: [], bts: [], ops: [], msg: "", feitos: null, total: null };
    var h1 = R.querySelector(".topo h1"); m.etq = h1 ? h1.textContent.replace(/\s+/g, " ").trim() : "";
    var lista = R.querySelector("#lista");
    if (lista) { // aquecimento: os pedidos, um de cada vez
      var itens = Array.prototype.slice.call(lista.children), feitos = 0, atual = null;
      itens.forEach(function (d) { var ok = d.querySelector("b[id^=ok]"); var f = ok && /✅|✔/.test(ok.textContent); if (f) feitos++; else if (!atual) atual = d; });
      m.feitos = feitos; m.total = itens.length;
      if (atual) { var sp = atual.querySelectorAll("span"); m.num = (sp[0] && sp[0].textContent) || ""; m.txt = sp[1] ? sp[1].textContent : atual.textContent;
        Array.prototype.forEach.call(atual.querySelectorAll(".kmini"), function (k) { m.chips.push(k.textContent.trim()); }); }
      else if (itens.length) m.txt = "Todos os pedidos feitos!";
    } else {
      var cx = R.querySelector(".caixa.obst") || R.querySelector(".caixa");
      if (cx) {
        var et = cx.querySelector(".etiq"), ta = cx.querySelectorAll(".tarefa");
        m.sub = et ? et.textContent.trim() : "";
        m.txt = ta.length ? ta[ta.length - 1].textContent.trim() : "";
        if (ta.length > 1) m.titulo = ta[0].textContent.trim();
        var leg = cx.querySelector("#leg"); if (leg && visivel(leg)) { m.leg = leg.textContent.trim(); if (!m.titulo) m.titulo = m.txt; }
        var tec = cx.querySelector(".teclas"), cur = [];
        if (tec) Array.prototype.forEach.call(tec.children, function (k) {
          if (k.classList.contains("sep")) { if (cur.length) m.chips.push(cur.join("+")); cur = []; m.chips.push(k.textContent.trim() === "ou" ? "ou" : "→"); return; }
          if (k.classList.contains("mais")) return;
          cur.push(k.textContent.trim());
        });
        if (cur.length) m.chips.push(cur.join("+"));
        Array.prototype.forEach.call(cx.querySelectorAll(".opcoes .op"), function (b) { if (visivel(b)) m.ops.push(b); });
      }
    }
    var msg = R.querySelector(".msg"); if (msg && visivel(msg) && msg.textContent.trim()) m.msg = msg.textContent.trim().slice(0, 160);
    // botões de ação do PALCO (os que levam o trabalho adiante)
    var vistos = {};
    Array.prototype.forEach.call(R.querySelectorAll("button"), function (b) {
      if (!visivel(b) || b.disabled || vistos[b.textContent]) return;
      if (b.closest(".opcoes") || b.closest(".m3d") || b.closest(".trilha") || b.closest("#lista")) return;
      var t = b.textContent.trim(); if (!t || /^(VOLTAR|◄ ?MAPA DO CURSO|sair)$/i.test(t)) return;
      vistos[t] = 1; m.bts.push(b);
    });
    var rel = R.querySelector(".relogio, #rel, .tempo"); if (rel && visivel(rel)) m.tempo = rel.textContent.trim();
    return m;
  }
  var agMissao = 0;
  function atualizaMissao() { if (agMissao) return; agMissao = requestAnimationFrame(function () { agMissao = 0; try { desenhaMissao(); } catch (e) {} }); }
  function desenhaMissao() {
    var modo = painel.dataset.modo; missao.hidden = modo !== "oculto" || !!grade.editando;
    if (missao.hidden) return;
    var m = lerMissao();
    var h = '<div class="m-cab"><span class="m-etq">' + esc(m.etq || "PALCO") + (m.total ? " · " + m.feitos + " de " + m.total : "") + (m.sub ? " · " + esc(m.sub) : "") + "</span>" +
      '<span class="m-tempo"></span><button class="m-abre" data-a="abre" aria-label="Ver o PALCO inteiro">▲ Ver tudo</button></div>';
    if (m.titulo) h += '<div class="m-tit">' + esc(m.titulo) + "</div>";
    h += '<div class="m-txt">' + (m.num ? '<span class="m-num">' + esc(m.num) + "</span>" : "") + esc(m.leg || m.txt || "Toque em Ver tudo para ver o que o PALCO pede.") + "</div>";
    if (m.chips.length) h += '<div class="m-chips">' + m.chips.map(function (c, i) {
      if (c === "→" || c === "ou") return '<span class="m-sep">' + esc(c) + "</span>";
      var o = leCombo(c), end = !o && /^\$?[A-Z]{1,3}\$?\d+(:\$?[A-Z]{1,3}\$?\d+)?$/i.test(c);
      return '<button class="m-chip' + (o ? " tecla" : end ? " end" : " dica") + '" data-i="' + i + '"' + (o || end ? "" : " disabled") + ">" + esc(c === "?" ? "?" : c).replace(/\+/g, '<i>+</i>') + "</button>"; }).join("") + "</div>";
    if (m.chips.some(function (c) { return /\?/.test(c); }) && !tecladoAberto) h += '<div class="m-dica">A tecla escondida é com você: abra o <button class="m-tec" data-a="teclado">⌨ Teclado</button> e aperte a combinação.</div>';
    if (m.ops.length) h += '<div class="m-ops">' + m.ops.map(function (b, i) { return '<button data-op="' + i + '">' + esc(b.textContent.trim()) + "</button>"; }).join("") + "</div>";
    if (m.msg) h += '<div class="m-msg">' + esc(m.msg) + "</div>";
    if (m.bts.length) h += '<div class="m-bts">' + m.bts.slice(0, 3).map(function (b, i) { return '<button data-b="' + i + '" class="' + (b.classList.contains("sec") ? "sec" : "") + '">' + esc(b.textContent.trim()) + "</button>"; }).join("") + "</div>";
    if (missao._h !== h) { missao._h = h; missao.innerHTML = h; }
    missao._m = m; var tp = missao.querySelector(".m-tempo"); if (tp) tp.textContent = m.tempo || "";
    setTimeout(function () { grade.tamanho(); }, 0);
  }
  missao.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var m = missao._m || {};
    if (b.dataset.a === "abre") { poeModo("folha"); return; }
    if (b.dataset.a === "teclado") { abreTeclado(true); atualizaMissao(); return; }
    if (b.dataset.op != null) { var op = m.ops[+b.dataset.op]; if (op) op.click(); return; }
    if (b.dataset.b != null) { var bt = m.bts[+b.dataset.b]; if (bt) bt.click(); return; }
    if (b.dataset.i != null) { var c = m.chips[+b.dataset.i], o = leCombo(c); b.classList.add("apertou"); setTimeout(function () { b.classList.remove("apertou"); }, 300);
      if (o) { mostraCombo(c); aperta(o); } else if (!enderecoOuTexto(c)) ui.aviso("Toque na célula " + c + " na planilha (ou escreva " + c + " na Caixa de Nome, lá em cima à esquerda).", "dica"); }
  });
  // o PALCO redesenha a tela: decide o modo e refaz o cartão
  var temPlanilha = false;
  function decideModo() {
    var h1 = R.querySelector(".topo h1"), titulo = h1 ? h1.textContent.replace(/\s+/g, " ").trim() : "PALCO";
    $("pegaTxt").textContent = titulo.slice(0, 40); $("tTit").textContent = titulo; $("tSup").textContent = ENC ? "ENCONTRO " + String(ENC).padStart(2, "0") : "PALCO EXCEL";
    var pagina = R.querySelector(".m3d, .etapas, #u, textarea, .diag, .camarim") || !R.querySelector(".caixa, #lista");
    var usa = R.querySelector("#lista, .caixa.obst, #fan, .fan");
    if (pagina && !usa) { temPlanilha = false; poeModo("pagina"); }
    else if (painel.dataset.modo === "pagina" && temPlanilha) poeModo("oculto");
    atualizaMissao();
  }
  // o PALCO mexeu na planilha: ela aparece (o cartão leva a missão)
  function palcoMexeu() { if (grade.editando) return; temPlanilha = true; var usa = R.querySelector("#lista, .caixa, #fan"); if (usa && painel.dataset.modo === "pagina") poeModo("oculto"); else if (painel.dataset.modo === "folha" && R.querySelector("#fan.ao-vivo")) poeModo("oculto"); atualizaMissao(); }
  new MutationObserver(function () { decideModo(); }).observe(R, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["style", "class", "disabled"] });
  $("pega").onclick = function () { poeModo(temPlanilha || R.querySelector("#lista, .caixa.obst") ? "oculto" : "pagina"); };

  // ------------------------------------------------------------------ barra de ações (embaixo, como no Excel do celular)
  var ACOES = [["✎", "Editar", function () { grade.edita(false); }], ["ƒx", "Função", function () { ui.inserirFuncao(); }], ["⧉", "Copiar", function () { cmd.copiar(); }],
    ["📋", "Colar", function () { cmd.colar("tudo"); }], ["⌨", "Teclado", function () { abreTeclado(!tecladoAberto); }], ["☰", "Comandos", function () { abreComandos(); }]];
  acoes.innerHTML = ACOES.map(function (a, i) { return '<button data-i="' + i + '" id="ac' + i + '"><span>' + a[0] + "</span><small>" + a[1] + "</small></button>"; }).join("");
  acoes.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) ACOES[+b.dataset.i][2](); });

  // ------------------------------------------------------------------ teclado do Excel (atalhos são conteúdo do curso: aqui eles são teclas de verdade)
  var TECLAS = [["Ctrl", "ctrl"], ["Shift", "shift"], ["Alt", "alt"], ["Esc", "Escape"], ["Tab", "Tab"], ["Enter", "Enter"], ["F2", "F2"], ["F4", "F4"], ["F5", "F5"], ["F9", "F9"],
    ["Home", "Home"], ["End", "End"], ["PgUp", "PageUp"], ["PgDn", "PageDown"], ["↑", "ArrowUp"], ["←", "ArrowLeft"], ["↓", "ArrowDown"], ["→", "ArrowRight"], ["Del", "Delete"], ["Espaço", " "]];
  var FORM = [["=", "="], [";", ";"], ["(", "("], [")", ")"], [":", ":"], ["$", "$"], ['"', '"'], ["F4", "F4"], ["&", "&"], ["<", "<"], [">", ">"], ["*", "*"], ["/", "/"], ["+", "+"], ["-", "-"], ["%", "%"], ["ƒx", "fx"], ["←", "ArrowLeft"], ["→", "ArrowRight"]];
  var ATALHOS = [["C", "Copiar"], ["X", "Recortar"], ["V", "Colar"], ["Z", "Desfazer"], ["Y", "Refazer"], ["N", "Negrito"], ["I", "Itálico"], ["S", "Sublinhado"], ["1", "Formatar Células"], ["D", "Preencher Abaixo"], ["R", "Preencher à Direita"], ["L", "Localizar"], ["U", "Substituir"], ["T", "Selecionar Tudo"],
    ["E", "Preench. Relâmpago"], [";", "Data de hoje"], ["'", "Copiar de cima"], ["[", "Precedentes"], ["9", "Ocultar linha"], ["0", "Ocultar coluna"], ["-", "Excluir"], ["+", "Inserir"], ["F3", "Gerenciador de Nomes"]];
  function montaTeclas() {
    teclas.classList.toggle("form", !!grade.editando); teclas.classList.toggle("grande", !grade.editando && tecladoAberto);
    teclas.hidden = !grade.editando && !tecladoAberto; acoes.hidden = !!grade.editando;
    var L = grade.editando ? FORM : TECLAS, h = "";
    if (grade.editando) h = L.map(function (t) { return '<button class="tk form" data-k="' + esc(t[1]) + '">' + esc(t[0]) + "</button>"; }).join("") + '<button class="tk ok" data-k="Enter">✔</button><button class="tk no" data-k="Escape">✕</button>';
    else {
      var pre = (mod.ctrl ? "Ctrl+" : "") + (mod.shift ? "Shift+" : "") + (mod.alt ? "Alt+" : "");
      h = '<div class="tk-cab"><b>' + (pre ? "Segurando " + esc(pre.slice(0, -1).replace(/\+/g, " + ")) + ": agora toque a outra tecla" : "Teclado do Excel: toque Ctrl, Shift ou Alt e depois a tecla, como no computador") + '</b><button class="tk-x" data-k="fechar" aria-label="Fechar o teclado">✕</button></div>' +
        '<div class="tk-grade">' + L.map(function (t) { var m = /^(ctrl|shift|alt)$/.test(t[1]); return '<button class="tk' + (m ? " mod" + (mod[t[1]] ? " on" : "") : "") + '" data-k="' + esc(t[1]) + '">' + esc(t[0]) + "</button>"; }).join("") + "</div>";
      if (mod.ctrl) h += '<div class="tk-at">' + (mod.shift ? [["L", "Filtro"], ["$", "Moeda"], ["%", "Porcentagem"], ["F3", "Criar nomes"], ["↓", "Selecionar até o fim ↓"], ["→", "Selecionar até o fim →"], ["End", "Selecionar até o fim"]] : ATALHOS).map(function (x) { return '<button data-k="' + esc(x[0] === "↓" ? "ArrowDown" : x[0] === "→" ? "ArrowRight" : x[0]) + '"><b>' + esc(pre + x[0]) + "</b>" + esc(x[1]) + "</button>"; }).join("") + "</div>";
    }
    teclas.innerHTML = h;
    setTimeout(function () { grade.tamanho(); }, 0);
  }
  function abreTeclado(sim) { tecladoAberto = sim; missao._h = null; atualizaMissao(); if (!sim) { mod.ctrl = mod.shift = mod.alt = false; } else empilha("teclado"); $("ac4").classList.toggle("on", sim); montaTeclas(); }
  teclas.addEventListener("pointerdown", function (e) {
    var b = e.target.closest("button"); if (!b || !b.dataset.k) return; e.preventDefault();
    var k = b.dataset.k;
    if (k === "fechar") { abreTeclado(false); return; }
    if (/^(ctrl|shift|alt)$/.test(k)) { mod[k] = !mod[k]; montaTeclas(); return; }
    if (k === "fx") { ui.inserirFuncao(); return; }
    if (grade.editando && k.length === 1) { grade.insereTexto(k); return; }
    var rot = (mod.ctrl ? "Ctrl+" : "") + (mod.shift ? "Shift+" : "") + (mod.alt ? "Alt+" : "") + (b.textContent.replace(/^Ctrl\+(Shift\+)?/, "") || k);
    if (mod.ctrl || mod.alt) mostraCombo(rot);
    aperta({ k: k, ctrl: mod.ctrl, shift: mod.shift, alt: mod.alt });
    if (mod.ctrl || mod.alt || mod.shift) { mod.ctrl = mod.alt = mod.shift = false; montaTeclas(); }
  });
  montaTeclas();

  // ------------------------------------------------------------------ comandos (no lugar da Fita: uma lista com busca, como o menu do Excel do celular)
  var recentes = le("palco_movel_recentes", []);
  function abreComandos() {
    var F = P.FITA(cmd), todos = [];
    F.forEach(function (g) { g.itens.forEach(function (it) { todos.push({ g: g.aba, ic: it[0], nome: it[1], at: it[2], fn: it[3] }); }); });
    var c = ui.folha("Comandos", '<input id="cmB" class="cm-busca" placeholder="Procure um comando (ex.: classificar, negrito, filtro)" autocomplete="off"><div id="cmL" class="cm-lista"></div>', null);
    function lista(q) {
      var sem = function (s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }, Q = sem(q || ""), h = "", ult = null;
      var L = Q ? todos.filter(function (x) { return sem(x.nome + " " + x.g + " " + (x.at || "")).indexOf(Q) >= 0; }) : todos;
      if (!Q && recentes.length) { var R2 = recentes.map(function (n) { return todos.filter(function (x) { return x.nome === n; })[0]; }).filter(Boolean); if (R2.length) L = R2.map(function (x) { return Object.assign({}, x, { g: "Usados por último" }); }).concat(L); }
      L.forEach(function (x, i) { if (x.g !== ult) { h += '<div class="cm-g">' + esc(x.g) + "</div>"; ult = x.g; } h += '<button data-n="' + esc(x.nome) + '"><span class="cm-ic">' + esc(x.ic) + "</span><b>" + esc(x.nome) + "</b>" + (x.at ? "<kbd>" + esc(x.at) + "</kbd>" : "") + "</button>"; });
      c.querySelector("#cmL").innerHTML = h || '<p class="cm-vazio">Nenhum comando com esse nome.</p>';
    }
    c.querySelector("#cmB").oninput = function () { lista(this.value); }; lista("");
    c.querySelector("#cmL").addEventListener("click", function (e) { var b = e.target.closest("button[data-n]"); if (!b) return; var x = todos.filter(function (y) { return y.nome === b.dataset.n; })[0]; if (!x) return;
      recentes = [x.nome].concat(recentes.filter(function (n) { return n !== x.nome; })).slice(0, 5); grava("palco_movel_recentes", recentes); ui.fechaFolha(); x.fn(); });
  }

  // ------------------------------------------------------------------ topo: voltar, desfazer, refazer, menu
  $("btDesfaz").onclick = function () { if (grade.editando) grade.cancela(); if (pasta.ctrlZ()) cmd.depois(); };
  $("btRefaz").onclick = function () { if (pasta.ctrlY()) cmd.depois(); };
  $("btMenu").onclick = function () {
    ui.menuLista("PALCO", [["Comandos", abreComandos], ["Teclado do Excel", function () { abreTeclado(true); }], [painel.dataset.modo === "oculto" ? "Ver o PALCO inteiro" : "Ver a planilha", function () { poeModo(painel.dataset.modo === "oculto" ? "folha" : "oculto"); }],
      ["Mostrar fórmulas", function () { cmd.mostrarFormulas(); }], ["Como usar no celular", ajudaToque], ["Mapa do curso", function () { vaiMapa(); }]]);
  };
  function ajudaToque() {
    ui.folha("Como usar no celular", '<div class="ajuda-toque">' +
      "<p><b>Tocar</b> numa célula seleciona. <b>Tocar de novo</b> (ou Editar) começa a escrever.</p>" +
      "<p><b>Arrastar a bolinha verde</b> do canto aumenta a seleção. O <b>+</b> ao lado preenche (a alça).</p>" +
      "<p><b>Segurar o dedo</b> numa célula abre o menu (copiar, colar, inserir, formatar).</p>" +
      "<p>As <b>teclas do cartão</b> (como Ctrl + ↓) são teclas de verdade: tocar nelas aperta a combinação, como no computador. Decore o nome: no laboratório você usa as mesmas.</p>" +
      "<p><b>Teclado</b> abre todas as teclas do Excel. <b>Comandos</b> procura qualquer comando da Fita pelo nome.</p>" +
      "<p>Com um teclado físico (Bluetooth ou cabo), os atalhos funcionam direto.</p></div>", [["Entendi"]]);
  }
  function vaiMapa() { var b = Array.prototype.slice.call(R.querySelectorAll("button")).filter(function (x) { return /MAPA DO CURSO/i.test(x.textContent); })[0]; if (b) { b.click(); return; } var v = R.querySelector("#btV"); if (v) v.click(); }

  // ------------------------------------------------------------------ botão voltar do Android (e a seta do topo)
  var pilha = [];
  function empilha(c) { pilha.push(c); try { history.pushState({ palco: pilha.length }, ""); } catch (e) {} }
  function voltar() {
    if (!$("folha").hidden) { ui.fechaFolha(); return true; }
    if (grade.editando) { grade.cancela(); return true; }
    if (painel.dataset.modo === "folha") { poeModo("oculto"); return true; }
    if (tecladoAberto) { abreTeclado(false); return true; }
    var v = R.querySelector("#btV"); if (v && visivel(v)) { v.click(); return true; }
    var b = Array.prototype.slice.call(R.querySelectorAll("button")).filter(function (x) { return /VOLTAR|MAPA DO CURSO/i.test(x.textContent) && visivel(x); })[0]; if (b) { b.click(); return true; }
    return false; // no mapa: o Android sai do app
  }
  $("btVoltar").onclick = function () { voltar(); };
  window.addEventListener("popstate", function () { pilha.pop(); if (voltar()) { try { history.pushState({ palco: 1 }, ""); } catch (e) {} } else history.back(); });
  try { history.pushState({ palco: 1 }, ""); } catch (e) {}

  // ------------------------------------------------------------------ teclado virtual do Android: a tela encolhe acima dele e a célula fica à vista
  if (window.visualViewport) {
    var vv = window.visualViewport;
    var ajusta = function () { document.documentElement.style.setProperty("--alt", vv.height + "px"); document.body.classList.toggle("tec-aberto", window.innerHeight - vv.height > 120); setTimeout(function () { grade.tamanho(); if (grade.editando && grade.seguir) grade.seguir(); }, 50); };
    vv.addEventListener("resize", ajusta); ajusta();
  }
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
  pasta.ouvintes.push(function (o) { if (o === "excel" || o === "abas" || o === "ativa") { palcoMexeu(); if (o === "abas" || o === "ativa") grade.guias(); grade.extensao(); grade.desenhaLogo(); } });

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
    fetch(ORIGEM + "plataforma/app.css").then(function (r) { return r.text(); }).then(function (css) { var st = document.createElement("style"); st.textContent = escopo(css) + "\n#app{padding:12px 14px;font-size:15px}\n#app>.topo:first-child h1{display:none}\n#app .kmini,#app .tecla{font-size:14px}\n@media (max-width:640px){#app #lista>div{flex-wrap:wrap}#app #lista>div>span:last-child{flex:1 1 100%;text-align:left!important;padding-left:46px}#app .m3d{margin:0 -14px}#app .m3d-palco{height:min(48vh,420px);min-height:220px;margin-top:-64px}#app #linhaProf{position:relative;z-index:2}#app .m3d-dica{display:none}}"; document.head.insertBefore(st, document.head.querySelector('link[rel=stylesheet]')); })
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
