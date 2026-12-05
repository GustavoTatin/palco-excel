// PALCO EXCEL · núcleo da plataforma do curso Excel Completo (Prof. Gustavo Tatin Vlatkovic)
// Login, mapa do curso, carregamento dos módulos de cada encontro, destrave das etapas e gravação do progresso.
(function () {
  var API = "https://script.google.com/macros/s/AKfycbwxTpi01kn0F1HxbXeQBGO3S0alflDA9Rm-qo7KLeyiPh_9W78xmdslQiVI_IkbH1j3/exec";
  var BASE = "https://gustavotatin.github.io/palco-excel/plataforma/";
  var R = document.getElementById("app");
  var S = { token: null, usuario: null, prog: {} };
  try { var s0 = JSON.parse(localStorage.getItem("palco_sessao") || "null"); if (s0) { S.token = s0.token; S.usuario = s0.usuario; } } catch (e) {}

  var CURSO = [ // títulos do plano de 27 encontros (dez/2026); encontro com mod fica ativo no mapa
    { n: 1, t: "Ambiente do Excel e navegação" }, { n: 2, t: "Seleção, edição e estrutura da planilha" }, { n: 3, t: "Preenchimento, colar especial, classificação e filtro", mod: "e03.js" },
    { n: 4, t: "Formatação de células e formatos numéricos", mod: "e04.js" }, { n: 5, t: "Fórmulas e operadores", mod: "e05.js" }, { n: 6, t: "Referências, vínculos e nomes", mod: "e06.js" },
    { n: 7, t: "Funções matemáticas e estatísticas", mod: "e07.js" }, { n: 8, t: "Operadores lógicos, SE e SE aninhado" }, { n: 9, t: "SOMASE, CONT.SE, MÉDIASE e formatação condicional" },
    { n: 10, t: "Datas e horas" }, { n: 11, t: "PROCV, PROCH, PROCX e validação de dados" }, { n: 12, t: "Gráficos e minigráficos" },
    { n: 13, t: "Impressão e Estreia do Básico" }, { n: 14, t: "Tabelas, nomes, validação e proteção" }, { n: 15, t: "Lógica avançada, erros e auditoria" },
    { n: 16, t: "SOMASES, funções BD, Filtro Avançado e Subtotal" }, { n: 17, t: "Datas avançadas e dias úteis" }, { n: 18, t: "Texto, limpeza de dados e Preenchimento Relâmpago" },
    { n: 19, t: "Pesquisa e referência" }, { n: 20, t: "Matrizes dinâmicas, LET e LAMBDA" }, { n: 21, t: "Power Query: importar, tratar e atualizar" },
    { n: 22, t: "Funções financeiras e análise de hipóteses" }, { n: 23, t: "Tabelas e gráficos dinâmicos" }, { n: 24, t: "Painel: controles de formulário e gráficos avançados" },
    { n: 25, t: "Macros e VBA" }, { n: 26, t: "IA no Excel e automação moderna" }, { n: 27, t: "Grande Final" }];

  // ------------------------------------------------------------------ utilidades
  function guardaSessao() { try { localStorage.setItem("palco_sessao", JSON.stringify({ token: S.token, usuario: S.usuario })); } catch (e) {} }
  function fila() { try { return JSON.parse(localStorage.getItem("palco_fila") || "[]"); } catch (e) { return []; } }
  function guardaFila(f) { try { localStorage.setItem("palco_fila", JSON.stringify(f)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(ms) { var s = ms / 1000, m = Math.floor(s / 60); return String(m).padStart(2, "0") + ":" + (s % 60).toFixed(1).padStart(4, "0"); }
  function cod(n) { return "E" + String(n).padStart(2, "0"); }
  var audio = null;
  function som(tipo) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var notas = tipo === "fim" ? [523, 659, 784, 1047] : tipo === "erro" ? [220, 180] : [660, 880];
      notas.forEach(function (f, i) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.type = tipo === "erro" ? "sawtooth" : "triangle"; o.frequency.value = f; o.connect(g); g.connect(audio.destination);
        var t = audio.currentTime + i * 0.09; g.gain.setValueAtTime(tipo === "erro" ? 0.08 : 0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        o.start(t); o.stop(t + 0.2);
      });
    } catch (e) {}
  }

  async function api(acao, dados) {
    var corpo = Object.assign({ acao: acao, token: S.token }, dados || {});
    var r = await fetch(API, { method: "POST", body: JSON.stringify(corpo) });
    var j = await r.json();
    if (j && j.sair) sair();
    return j;
  }
  async function enviaFila() {
    var f = fila();
    while (f.length) {
      try { var j = await api("salvar", f[0]); if (!j.ok) break; S.prog = j.progresso; f.shift(); guardaFila(f); } catch (e) { break; }
    }
  }
  async function registra(aula, etapa, dados) {
    var k = aula + "/" + etapa, ant = S.prog[k] || {};
    if (dados.concluida && !ant.concluida) setTimeout(function () { avisaInsignia(aula, etapa); }, 2500);
    S.prog[k] = Object.assign({}, ant, { concluida: !!dados.concluida || !!ant.concluida, estrelas: Math.max(dados.estrelas || 0, ant.estrelas || 0) });
    var f = fila(); f.push(Object.assign({ aula: aula, etapa: etapa }, dados)); guardaFila(f);
    await enviaFila();
    return fila().length === 0;
  }
  function sair() { paraTudo(); S.token = null; S.usuario = null; S.prog = {}; guardaSessao(); telaLogin(); }

  // vigias: conferências periódicas da planilha (param ao trocar de tela)
  var vigias = [];
  function vigia(fn, ms) {
    var vivo = true, ocupado = false;
    var id = setInterval(async function () {
      if (!vivo || ocupado) return; ocupado = true;
      try { await fn(); } catch (e) {} ocupado = false;
    }, ms || 700);
    var parar = function () { vivo = false; clearInterval(id); };
    vigias.push(parar);
    return parar;
  }
  function paraTudo() { vigias.forEach(function (p) { p(); }); vigias = []; }

  function topo(titulo) {
    var av = "";
    if (S.usuario) { var f = avatar(); av = '<a id="lnkPerfil" class="avatar" title="Meu perfil e insígnias"' + (f ? ' style="background-image:url(' + f + ')"' : "") + ">" + (f ? "" : esc(S.usuario.slice(0, 1).toUpperCase())) + "</a>"; }
    return '<div class="topo"><h1>' + titulo + '</h1><div class="quem">' + (S.usuario ? av + '<div><a id="lnkPerfil2">' + esc(S.usuario) + '</a><br><a id="lnkSair">sair</a></div>' : "") + "</div></div>";
  }
  function ligaSair() {
    var a = document.getElementById("lnkSair"); if (a) a.onclick = sair;
    ["lnkPerfil", "lnkPerfil2"].forEach(function (id) { var b = document.getElementById(id); if (b) b.onclick = abreCamarim; });
  }
  function avatar() { try { return localStorage.getItem("palco_avatar_" + S.usuario) || ""; } catch (e) { return ""; } }
  function guardaAvatar(pf) { try { localStorage.setItem("palco_avatar_" + S.usuario, (pf && pf.foto) || ""); } catch (e) {} }
  async function abreCamarim() {
    paraTudo();
    try {
      if (!PALCO.camarim) { var js = await fetch(BASE + "perfil.js?v=" + Date.now()).then(function (r) { return r.text(); }); new Function("PALCO", js)(PALCO); }
      PALCO.camarim.abrir();
    } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui abrir o perfil: ' + esc(e.message) + "</div>"; }
  }
  // aviso de insígnia nova (aparece por alguns segundos, leva ao camarim)
  function avisaInsignia(aula, etapa) {
    var t = document.createElement("button"); t.className = "brinde";
    t.innerHTML = "<b>Insígnia nova</b><span>" + esc(aula) + " · abra seu perfil para ver</span>";
    t.onclick = function () { t.remove(); abreCamarim(); };
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 6500);
  }

  // teclas animadas; nivel 0 = todas visíveis, 1 = só a primeira, 2 = nenhuma
  function teclas(el, lista, nivel) {
    el.innerHTML = "";
    (lista || []).forEach(function (k, i) {
      if (i > 0) { var m = document.createElement("span"); m.className = "mais"; m.textContent = "+"; el.appendChild(m); }
      var d = document.createElement("div"), ve = !nivel || (nivel === 1 && i === 0);
      d.className = "tecla" + (ve ? "" : " oculta"); d.textContent = ve ? k : "?"; d.style.animationDelay = (i * 0.15) + "s";
      el.appendChild(d);
    });
  }
  function celebra(el, txt, ms) {
    if (!el) return;
    el.textContent = txt; el.classList.add("mostra");
    setTimeout(function () { el.classList.remove("mostra"); }, ms || 700);
  }
  function serial(a, m, d) { return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
  function tabelaHTML(dados, cabec) {
    var h = '<table class="mini">';
    dados.forEach(function (ln, i) {
      h += "<tr>" + ln.map(function (v) { return (i === 0 && cabec ? "<th>" : "<td>") + esc(v) + (i === 0 && cabec ? "</th>" : "</td>"); }).join("") + "</tr>";
    });
    return h + "</table>";
  }
  // cria (ou zera) uma aba e a deixa ativa
  async function aba(nome) {
    // apaga a aba antiga (leva junto filtros, linhas ocultas e formatos) e cria de novo
    try { await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync(); if (!v.isNullObject) { v.delete(); await ctx.sync(); } }); } catch (e) {}
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItemOrNullObject(nome);
      await ctx.sync();
      if (ws.isNullObject) ws = ctx.workbook.worksheets.add(nome);
      else ws.getRange().clear();
      ws.activate();
      await ctx.sync();
    });
  }

  // botão do professor para zerar o relógio de 60 min de um desafio (senha guardada só como hash)
  var SENHA_PROF = "13dq4q4";
  function hashProf(t) { var x = 2166136261; t = "PALCO-PROF|" + t; for (var i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); }
  // caixinha de senha do professor, inserida logo depois do elemento "depois"
  function pedeSenhaProf(depois, titulo, texto, aoOk) {
    if (document.getElementById("cxZerar")) return;
    var cx = document.createElement("div"); cx.id = "cxZerar"; cx.className = "caixa";
    cx.innerHTML = '<div class="etiq">Professor · ' + esc(titulo) + '</div><div style="font-size:13px;margin:4px 0 8px">' + esc(texto) + '</div>' +
      '<input id="pzSenha" type="password" placeholder="senha do professor" maxlength="20" style="width:160px"> ' +
      '<button id="pzOk">CONFIRMAR</button> <button id="pzNao" class="sec">cancelar</button><div id="pzMsg" class="msg" style="display:none"></div>';
    depois.parentNode.insertBefore(cx, depois.nextSibling);
    var inp = document.getElementById("pzSenha"); inp.focus();
    function ok() {
      if (hashProf(inp.value) !== SENHA_PROF) { var m = document.getElementById("pzMsg"); m.style.display = ""; m.className = "msg erro"; m.textContent = "Senha errada."; inp.value = ""; inp.focus(); return; }
      cx.remove(); aoOk();
    }
    document.getElementById("pzOk").onclick = ok;
    inp.onkeydown = function (e) { if (e.key === "Enter") ok(); };
    document.getElementById("pzNao").onclick = function () { cx.remove(); };
  }
  function ligaZerar(aoZerar) {
    var rel = document.getElementById("rel"); if (!rel || document.getElementById("btZerar")) return;
    var b = document.createElement("button"); b.id = "btZerar"; b.className = "sec"; b.title = "Professor: zerar o relógio do desafio";
    b.textContent = "⟲"; b.style.cssText = "margin-left:6px;padding:2px 8px;font-size:13px;min-width:0";
    rel.parentNode.insertBefore(b, rel.nextSibling);
    b.onclick = function () { pedeSenhaProf(rel.closest(".topo") || rel.parentNode, "zerar relógio", "O relógio volta para 60 minutos. Pontos e fases já feitos continuam.", aoZerar); };
  }

  // contas com acesso livre a todas as etapas (professor / testes)
  var LIVRES = ["zruela"];
  function livre() { return LIVRES.indexOf(S.usuario) >= 0; }

  var PALCO = window.PALCO = {
    R: R, S: S, esc: esc, fmt: fmt, som: som, topo: topo, ligaSair: ligaSair, registra: registra, vigia: vigia, paraTudo: paraTudo,
    api: api, telaMapa: function () { telaMapa(); }, guardaAvatar: guardaAvatar, abreCamarim: abreCamarim, BASE: BASE,
    teclas: teclas, celebra: celebra, serial: serial, tabelaHTML: tabelaHTML, aba: aba, livre: livre, ligaZerar: ligaZerar, pedeSenhaProf: pedeSenhaProf, modulos: {},
    voltar: function () { paraTudo(); telaAula(aulaAtual); }
  };

  // ------------------------------------------------------------------ LOGIN
  function telaLogin(msg, tipo) {
    R.innerHTML = topo('PALCO <span>EXCEL</span>') +
      '<div class="sub">Excel Completo · Prof. Gustavo Tatin Vlatkovic · SENAI</div>' +
      '<div class="caixa entra"><h2>Entrar</h2>' +
      '<label>USUÁRIO</label><input id="u" autocomplete="username" maxlength="30">' +
      '<label>SENHA</label><input id="p" type="password" autocomplete="current-password" maxlength="40">' +
      '<div class="linha"><button id="btEntrar">ENTRAR</button></div>' +
      '<details style="margin-top:12px"><summary style="cursor:pointer;font-size:12px;color:var(--ouro)">Primeiro acesso? Cadastre-se</summary>' +
      '<label>CÓDIGO DA TURMA (o professor passa)</label><input id="t" maxlength="20">' +
      '<div class="linha"><button class="sec" id="btCad">CADASTRAR</button></div></details>' +
      '<div id="m" class="msg ' + (tipo || "") + '"' + (msg ? "" : ' style="display:none"') + ">" + esc(msg || "") + "</div></div>";
    var m = document.getElementById("m");
    function aviso(t, c) { m.style.display = ""; m.className = "msg " + (c || ""); m.textContent = t; }
    async function vai(acao) {
      var u = document.getElementById("u").value, p = document.getElementById("p").value, t = document.getElementById("t").value;
      if (!u || !p) { aviso("Preencha usuário e senha.", "erro"); return; }
      aviso("Conectando...");
      try {
        var j = await api(acao, { usuario: u, senha: p, turma: t });
        if (!j.ok) { aviso(j.erro || "Não deu certo.", "erro"); return; }
        S.token = j.token; S.usuario = j.usuario; S.prog = j.progresso || {}; guardaSessao();
        await enviaFila();
        telaMapa();
      } catch (e) { aviso("Sem conexão com o servidor da plataforma. Avise o professor. (" + e.message + ")", "erro"); }
    }
    document.getElementById("btEntrar").onclick = function () { vai("entrar"); };
    document.getElementById("btCad").onclick = function () { vai("cadastrar"); };
    document.getElementById("p").onkeydown = function (e) { if (e.key === "Enter") vai("entrar"); };
  }

  // ------------------------------------------------------------------ MAPA
  async function carregaModulo(a) {
    if (PALCO.modulos[a.n]) return PALCO.modulos[a.n];
    var js = await fetch(BASE + "modulos/" + a.mod + "?v=" + Date.now()).then(function (r) { return r.text(); });
    new Function("PALCO", js)(PALCO);
    return PALCO.modulos[a.n];
  }
  function telaMapa() {
    paraTudo();
    var h = topo('PALCO <span>EXCEL</span>') + '<div class="sub">Seu mapa do curso. Cada encontro destrava quando o professor libera.</div>' +
      '<button class="camarim" id="btCamarim"><b>Meu perfil e insígnias</b><span>Veja sua evolução e poste suas conquistas no LinkedIn</span></button><div class="mapa">';
    CURSO.forEach(function (a) {
      var feitas = 0;
      Object.keys(S.prog).forEach(function (k) { if (k.indexOf(cod(a.n) + "/") === 0 && S.prog[k].concluida) feitas++; });
      h += '<div class="aula ' + (a.mod ? "ativa" : "fechada") + '" data-n="' + a.n + '"><b>' + (a.mod ? cod(a.n) : "🔒") + "</b>" + esc(a.t) +
        (a.mod ? "<span>" + feitas + " etapas feitas</span>" : "") + "</div>";
    });
    R.innerHTML = h + "</div>"; ligaSair();
    document.getElementById("btCamarim").onclick = abreCamarim;
    R.querySelectorAll(".aula.ativa").forEach(function (el) { el.onclick = function () { telaAula(+el.dataset.n); }; });
  }

  // ------------------------------------------------------------------ AULA
  var aulaAtual = 3;
  function liberada(c, etapas, i) {
    if (i === 0 || livre()) return true;
    return !!((S.prog[c + "/" + etapas[i - 1].id] || {}).concluida || (S.prog[c + "/" + etapas[i].id] || {}).liberada);
  }
  async function telaAula(n) {
    paraTudo(); aulaAtual = n;
    var a = CURSO.filter(function (x) { return x.n === n; })[0];
    R.innerHTML = topo(cod(n).replace("E", "ENCONTRO <span>") + "</span>") + '<div class="msg">Carregando o encontro...</div>';
    var mod;
    try { mod = await carregaModulo(a); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar o encontro: ' + esc(e.message) + "</div>"; return; }
    var c = cod(n), E = mod.etapas;
    var feitas = E.filter(function (e) { return (S.prog[c + "/" + e.id] || {}).concluida; }).length;
    var total = E.reduce(function (s, e) { return s + (e.min || 0); }, 0);
    var h = topo('ENCONTRO <span>' + String(n).padStart(2, "0") + "</span>") + '<div class="sub">' + esc(a.t) + " · " + Math.floor(total / 60) + "h" +
      (total % 60 ? String(total % 60).padStart(2, "0") : "") + "</div>" +
      '<div class="barra"><i style="width:' + Math.round(feitas / E.length * 100) + '%"></i></div><div class="etapas">';
    E.forEach(function (e, i) {
      var p = S.prog[c + "/" + e.id] || {}, lib = liberada(c, E, i), pronta = !!e.abrir;
      var cls = p.concluida ? "feita" : (lib && pronta ? "atual" : "bloq");
      var est = p.concluida ? "✅ " + (p.estrelas ? p.estrelas + " ⭐" : "feita") : (lib ? (pronta ? "▶ começar" : "em breve") : "🔒");
      h += '<div class="etapa ' + cls + '" data-i="' + i + '"><div class="ic">' + e.ic + '</div><div class="tx"><b>' + esc(e.t) + "</b><small>" + esc(e.d) +
        (e.min ? " · " + e.min + " min" : "") + '</small></div><div class="estado">' + est + "</div></div>";
    });
    h += '</div><div class="linha"><button class="sec" id="btMapa">◄ MAPA DO CURSO</button></div>';
    R.innerHTML = h; ligaSair();
    document.getElementById("btMapa").onclick = telaMapa;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) {
      el.onclick = function () { var e = E[+el.dataset.i]; if (e.abrir) { paraTudo(); e.abrir(c); } };
    });
  }

  // ------------------------------------------------------------------ INÍCIO
  (async function () {
    if (!S.token) { telaLogin(); return; }
    R.innerHTML = topo('PALCO <span>EXCEL</span>') + '<div class="msg">Conectando...</div>';
    try {
      var j = await api("progresso");
      if (j.ok) { S.prog = j.progresso || {}; await enviaFila(); telaMapa(); } else telaLogin(j.erro, "erro");
    } catch (e) { telaLogin("Sem conexão com o servidor da plataforma. (" + e.message + ")", "erro"); }
  })();
})();
