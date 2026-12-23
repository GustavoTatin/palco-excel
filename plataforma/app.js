// PALCO EXCEL · núcleo da plataforma do curso Excel Completo (Prof. Gustavo Tatin Vlatkovic)
// Login, mapa do curso, carregamento dos módulos de cada encontro, destrave das etapas e gravação do progresso.
(function () {
  var API = "https://script.google.com/macros/s/AKfycbwxTpi01kn0F1HxbXeQBGO3S0alflDA9Rm-qo7KLeyiPh_9W78xmdslQiVI_IkbH1j3/exec";
  var BASE = "https://gustavotatin.github.io/palco-excel/plataforma/";
  var R = document.getElementById("app");
  var S = { token: null, usuario: null, prog: {} };
  try { var s0 = JSON.parse(localStorage.getItem("palco_sessao") || "null"); if (s0) { S.token = s0.token; S.usuario = s0.usuario; } } catch (e) {}

  var CURSO = [ // títulos do plano de 27 encontros (dez/2026); encontro com mod fica ativo no mapa
    { n: 1, t: "Ambiente do Excel e navegação", mod: "e01.js", et: 7 }, { n: 2, t: "Seleção, edição e estrutura da planilha", mod: "e02.js", et: 6 }, { n: 3, t: "Preenchimento, colar especial, classificação e filtro", mod: "e03.js", et: 6 },
    { n: 4, t: "Formatação de células e formatos numéricos", mod: "e04.js", et: 6 }, { n: 5, t: "Fórmulas e operadores", mod: "e05.js", et: 6 }, { n: 6, t: "Referências, vínculos e nomes", mod: "e06.js", et: 5 },
    { n: 7, t: "Funções matemáticas e estatísticas", mod: "e07.js", et: 6 }, { n: 8, t: "Operadores lógicos, SE e SE aninhado", mod: "e08.js", et: 5 }, { n: 9, t: "SOMASE, CONT.SE, MÉDIASE e formatação condicional", mod: "e09.js", et: 5 },
    { n: 10, t: "Datas e horas", mod: "e10.js", et: 5 }, { n: 11, t: "PROCV, PROCH, PROCX e validação de dados", mod: "e11.js", et: 5 }, { n: 12, t: "Gráficos e minigráficos", mod: "e12.js", et: 6 },
    { n: 13, t: "Impressão e Estreia do Básico" }, { n: 14, t: "Tabelas, nomes, validação e proteção" }, { n: 15, t: "Lógica avançada, erros e auditoria" },
    { n: 16, t: "SOMASES, funções BD, Filtro Avançado e Subtotal" }, { n: 17, t: "Datas avançadas e dias úteis" }, { n: 18, t: "Texto, limpeza de dados e Preenchimento Relâmpago" },
    { n: 19, t: "Pesquisa e referência" }, { n: 20, t: "Matrizes dinâmicas, LET e LAMBDA" }, { n: 21, t: "Power Query: importar, tratar e atualizar" },
    { n: 22, t: "Funções financeiras e análise de hipóteses" }, { n: 23, t: "Tabelas e gráficos dinâmicos" }, { n: 24, t: "Painel: controles de formulário e gráficos avançados" },
    { n: 25, t: "Macros e VBA" }, { n: 26, t: "IA no Excel e automação moderna" }, { n: 27, t: "Grande Final" }];
  Object.assign(CURSO[0], { et: 6 }); // E01: diagnóstico, aquecimento de uma rodada só (sem as duas corridas), comandos, Pista, reflexão e desafio
  Object.assign(CURSO[11], { et: 5 }); // E12: aquecimento de uma rodada só (sem a rodada 2), comandos, Pista, reflexão e desafio
  Object.assign(CURSO[12], { mod: "e13.js", et: 5 }); // E13: aquecimento, comandos, Pista, reflexão e desafio (5 etapas que contam)
  Object.assign(CURSO[13], { mod: "e14.js", et: 5 }); // E14: aquecimento, comandos, Pista, reflexão e desafio (5 etapas que contam)
  Object.assign(CURSO[14], { mod: "e15.js", et: 5 }); // E15: aquecimento, comandos, Pista, reflexão e desafio O Voo de Teste
  Object.assign(CURSO[15], { mod: "e16.js", et: 5 }); // E16: aquecimento, comandos, Pista, reflexão e desafio O Céu sob Encomenda
  Object.assign(CURSO[16], { mod: "e17.js", et: 5 }); // E17: aquecimento, comandos, Pista, reflexão e desafio A Obra no Calendário
  Object.assign(CURSO[17], { mod: "e18.js", et: 5 }); // E18: aquecimento, comandos, Pista, reflexão e desafio A Triagem da Madrugada
  Object.assign(CURSO[18], { mod: "e19.js", et: 5 }); // E19: aquecimento, comandos, Pista, reflexão e desafio O Robô do Armazém
  Object.assign(CURSO[19], { mod: "e20.js", et: 5 }); // E20: aquecimento, comandos, Pista, reflexão e desafio O Painel da Rodoviária
  Object.assign(CURSO[20], { mod: "e21.js", et: 5 }); // E21: aquecimento, comandos, Pista, reflexão e desafio O Malote das Lojas
  Object.assign(CURSO[21], { mod: "e22.js", et: 5 }); // E22: aquecimento, comandos, Pista, reflexão e desafio O Balcão da Cooperativa
  Object.assign(CURSO[22], { mod: "e23.js", et: 5 }); // E23: aquecimento, comandos, Pista, reflexão e desafio A Rota dos Food Trucks
  Object.assign(CURSO[23], { mod: "e24.js", et: 5 }); // E24: aquecimento, comandos, Pista, reflexão e desafio O Simulador de Voo
  Object.assign(CURSO[24], { mod: "e25.js", et: 5 }); // E25: aquecimento, comandos, Pista, reflexão e desafio O Aprendiz de Feiticeiro (macros: a pasta precisa ser .xlsm)
  Object.assign(CURSO[25], { mod: "e26.js", et: 5 }); // E26: aquecimento, comandos, Pista, reflexão e desafio O Laboratório de Crash Test
  Object.assign(CURSO[26], { mod: "e27.js", et: 5 }); // E27 (Grande Final): aquecimento, comandos, Pista, reflexão e desafio O Pódio das Profissões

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
  // tela do professor (só aparece para as contas livres; os dados exigem a senha do professor no servidor de notas)
  async function abreProfessor() {
    paraTudo();
    try {
      if (!PALCO.professor) { var js = await fetch(BASE + "professor.js?v=" + Date.now()).then(function (r) { return r.text(); }); new Function("PALCO", js)(PALCO); }
      PALCO.professor.abrir();
    } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui abrir a tela do professor: ' + esc(e.message) + "</div>"; }
  }
  // página com os guias completos de resolução (traz o gabarito; fica no site do PALCO em guias/, aberta sem login, decisão do professor 19/12/2026)
  var GUIAS_URL = "https://gustavotatin.github.io/palco-excel/guias/index.html";  // site do PALCO, abre sem login (19/12/2026)
  var GUIAS_SO_PROFESSOR = false;  // true: botão só nas contas livres (professor); false: aparece para todos (decisão do professor, 16/12/2026)
  function abreGuias() {
    try { if (window.Office && Office.context && Office.context.ui && Office.context.ui.openBrowserWindow) { Office.context.ui.openBrowserWindow(GUIAS_URL); return; } } catch (e) {}
    window.open(GUIAS_URL, "_blank", "noopener");
  }
  // aviso de insígnia nova (aparece por alguns segundos, leva ao camarim)
  function avisaInsignia(aula, etapa) {
    var t = document.createElement("div"); t.className = "brinde"; t.setAttribute("role", "status");
    t.innerHTML = '<i class="med">🏅</i><div class="tx"><b>Insígnia nova!</b><span>' + esc(aula) + ' · toque para ver no seu perfil</span></div><button class="x" aria-label="Fechar">✕</button><i class="t"></i>';
    function fecha() { t.classList.add("sai"); setTimeout(function () { t.remove(); }, 300); }
    t.onclick = function (e) { if (e.target.classList.contains("x")) { fecha(); return; } t.remove(); abreCamarim(); };
    document.querySelectorAll(".brinde").forEach(function (x) { x.remove(); });
    document.body.appendChild(t); setTimeout(fecha, 6500);
  }

  // teclas animadas; nivel 0 = todas visíveis, 1 = só a primeira, 2 = nenhuma
  // "·" separa dois atalhos em sequência (vira →) e "ou" separa alternativas; nenhum dos dois é tecla
  function teclas(el, lista, nivel) {
    el.innerHTML = "";
    var SEP = { "·": "→", "ou": "ou" }, ant = null;
    (lista || []).forEach(function (k, i) {
      if (SEP[k]) { var s = document.createElement("span"); s.className = "mais sep"; s.textContent = SEP[k]; s.style.cssText = "margin:0 6px;opacity:.8"; el.appendChild(s); ant = k; return; }
      if (i > 0 && !SEP[ant]) { var m = document.createElement("span"); m.className = "mais"; m.textContent = "+"; el.appendChild(m); }
      ant = k;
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
  function ligaZerar(aoZerar, min) {
    var rel = document.getElementById("rel"); if (!rel || document.getElementById("btZerar")) return;
    var b = document.createElement("button"); b.id = "btZerar"; b.className = "sec"; b.title = "Professor: zerar o relógio do desafio";
    b.textContent = "⟲"; b.style.cssText = "margin-left:6px;padding:2px 8px;font-size:13px;min-width:0";
    rel.parentNode.insertBefore(b, rel.nextSibling);
    b.onclick = function () { pedeSenhaProf(rel.closest(".topo") || rel.parentNode, "zerar relógio", "O relógio volta para " + (min || 60) + " minutos. Pontos e fases já feitos continuam.", aoZerar); };
  }

  // contas com acesso livre a todas as etapas (professor / testes)
  var LIVRES = ["zruela", "zeruela"];
  function livre() { return LIVRES.indexOf(String(S.usuario || "").normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase()) >= 0; }

  var PALCO = window.PALCO = {
    R: R, S: S, esc: esc, fmt: fmt, som: som, topo: topo, ligaSair: ligaSair, registra: registra, vigia: vigia, paraTudo: paraTudo,
    api: api, CURSO: CURSO, telaMapa: function () { telaMapa(); }, guardaAvatar: guardaAvatar, abreCamarim: abreCamarim, BASE: BASE,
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
    // o motor comum vem antes do encontro: assim qualquer etapa pode ser a primeira da sessão (o aquecimento do E02 dependia de uma mágica aberta antes)
    if (!PALCO.motor) { try { var mt = await fetch(BASE + "modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); }); if (!PALCO.motor) new Function("PALCO", mt)(PALCO); } catch (e) {} }
    if (PALCO.modulos[a.n]) return PALCO.modulos[a.n];
    var js = await fetch(BASE + "modulos/" + a.mod + "?v=" + Date.now()).then(function (r) { return r.text(); });
    new Function("PALCO", js)(PALCO);
    return PALCO.modulos[a.n];
  }
  // MAPA 3D (07/12/2026): carrossel com as cenas do desafio de cada encontro (vídeos originais em cenas/)
  var DESAFIO = { 1: "Caça ao Tesouro", 2: "Maratona de Manipulação", 3: "Tesselas", 4: "O Baile de Máscaras", 5: "Refloresta: o Drone Colibri", 6: "Torre Viva", 7: "O Relógio da Estação", 8: "A Orquestra de uma Planilha Só", 9: "O Mapa da Água", 10: "A Volta ao Mundo em 80 Dias", 11: "O Laboratório de Cores", 12: "A Final ao Vivo", 13: "A Fábrica de Bicicletas", 14: "O Porto Blindado", 15: "O Voo de Teste", 16: "O Céu sob Encomenda", 17: "A Obra no Calendário", 18: "A Triagem da Madrugada", 19: "O Robô do Armazém", 20: "O Painel da Rodoviária", 21: "O Malote das Lojas", 22: "O Balcão da Cooperativa", 23: "A Rota dos Food Trucks", 24: "O Simulador de Voo", 25: "O Aprendiz de Feiticeiro", 26: "O Laboratório de Crash Test", 27: "O Pódio das Profissões" };
  var TEMA = {}; // desafios com tema definido, ainda em produção (os do E13 ao E27 já estão no ar, em DESAFIO)
  var CENA = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]; // encontros com maquete em cenas/ (anim, giro e capa); os demais mostram o cartão lacrado
  var SO_CAPA = [20, 22, 23, 25, 26, 27]; // maquetes que por enquanto só têm a capa (eNN.jpg); tirar o número daqui quando entrarem o -anim.mp4 e o -giro.mp4
  var GLIFO = ["↖", "▭", "▽", "0,00", "=", "$", "Σ", "SE", "≥", "D/M", "PROC", "▁▃▅", "PDF", "▦", "#N/D", "BD", "DU", "Aa", "⌖", "{ }", "PQ", "%", "⟲", "◐", "VBA", "fx", "★"];
  var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js", THREE = null;
  function feitasDe(a) {
    var c = cod(a.n), f = 0;
    Object.keys(S.prog).forEach(function (k) { if (k.indexOf(c + "/") === 0 && S.prog[k].concluida) f++; });
    return Math.min(f, a.et || f);
  }
  async function telaMapa() {
    paraTudo();
    var ativos = CURSO.filter(function (a) { return a.mod; });
    var foco = ativos.filter(function (a) { return feitasDe(a) < a.et; })[0] || ativos[ativos.length - 1];
    var alvo = foco.n - 1;
    R.innerHTML = topo('PALCO <span>EXCEL</span>') +
      '<div class="m3d"><div class="m3d-palco"><canvas id="m3dc" aria-label="Encontros do curso"></canvas>' +
      '<button class="m3d-nav esq" id="m3dAnt" aria-label="Encontro anterior"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>' +
      '<button class="m3d-nav dir" id="m3dProx" aria-label="Próximo encontro"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button></div>' +
      '<div class="m3d-trilho" id="m3dTr"></div><div class="m3d-mod"><span>Básico · E01–E13</span><span>Avançado · E14–E27</span></div>' +
      '<div class="m3d-info" aria-live="polite"><span class="m3d-num" id="m3dNum"></span><b class="m3d-tit" id="m3dTit"></b><span class="m3d-des" id="m3dDes"></span>' +
      '<div class="m3d-est"><div class="m3d-med"><i id="m3dMed"></i></div><small id="m3dEtp"></small>' +
      '<button class="m3d-bt" id="m3dBt"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg><span>Continuar</span></button></div></div>' +
      '<div class="m3d-dica"><kbd>←</kbd><kbd>→</kbd> para trocar de encontro · arraste a maquete para girar</div></div>';
    ligaSair();
    if (livre() || !GUIAS_SO_PROFESSOR) {
      var lp = document.createElement("div"); lp.id = "linhaProf";
      lp.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin:0 0 10px";
      var bot = function (id, txt, dica, acao) {
        var b = document.createElement("button"); b.className = "sec"; b.id = id; b.textContent = txt; b.title = dica;
        b.style.cssText = "flex:none;padding:7px 12px;font-size:12px"; b.onclick = acao; lp.appendChild(b);
      };
      if (livre()) bot("btProf", "PROFESSOR · NOTAS", "Desempenho da turma e notas", abreProfessor);
      bot("btGuias", livre() ? "PROFESSOR · GUIAS" : "GUIAS", "Abre a página com os guias completos de resolução dos encontros", abreGuias);
      R.querySelector(".topo").insertAdjacentElement("afterend", lp);
    }
    var $ = function (id) { return document.getElementById(id); };
    var tr = $("m3dTr");
    CURSO.forEach(function (a, i) {
      if (i === 13) { var sp = document.createElement("span"); sp.className = "sep"; tr.appendChild(sp); }
      var b = document.createElement("button"); b.setAttribute("aria-label", cod(a.n) + " · " + a.t);
      if (a.mod) b.className = feitasDe(a) >= a.et ? "ok" : feitasDe(a) > 0 ? "and" : "";
      b.onclick = function () { ir(i); }; tr.appendChild(b);
    });
    function ficha(i) {
      var a = CURSO[i], f = a.mod ? feitasDe(a) : 0;
      tr.querySelectorAll("button").forEach(function (b, k) { b.classList.toggle("sel", k === i); });
      var info = R.querySelector(".m3d-info"); info.classList.remove("troca"); void info.offsetWidth; info.classList.add("troca");
      $("m3dNum").textContent = cod(a.n) + (a.n <= 13 ? " · Básico" : " · Avançado");
      $("m3dTit").textContent = a.t;
      $("m3dDes").textContent = DESAFIO[a.n] ? "Desafio · " + DESAFIO[a.n] : TEMA[a.n] ? "Desafio · " + TEMA[a.n] + " (em produção)" : (a.n <= 2 ? "Feito em sala" : "Desafio em produção");
      $("m3dDes").className = "m3d-des" + (DESAFIO[a.n] ? "" : " off");
      $("m3dMed").style.width = (a.mod ? Math.round(f / a.et * 100) : 0) + "%";
      $("m3dEtp").textContent = a.mod ? f + " de " + a.et + " etapas" : (a.n <= 2 ? "em sala" : "em breve");
      var bt = $("m3dBt"); bt.disabled = !a.mod; bt.querySelector("span").textContent = !a.mod ? "Em breve" : f >= a.et ? "Rever" : f ? "Continuar" : "Começar";
    }
    function ir(i) { i = Math.max(0, Math.min(CURSO.length - 1, i)); if (i === alvo) return; alvo = i; ficha(i); }
    $("m3dAnt").onclick = function () { ir(alvo - 1); }; $("m3dProx").onclick = function () { ir(alvo + 1); };
    $("m3dBt").onclick = function () { if (CURSO[alvo].mod) telaAula(CURSO[alvo].n); };
    function tecla(e) { if (e.key === "ArrowRight") ir(alvo + 1); if (e.key === "ArrowLeft") ir(alvo - 1); }
    addEventListener("keydown", tecla);
    ficha(alvo);
    var vivo = true, parar = [function () { removeEventListener("keydown", tecla); }];
    vigias.push(function () { vivo = false; parar.forEach(function (f) { try { f(); } catch (e) {} }); });
    try { if (!THREE) THREE = await import(THREE_URL); } catch (e) { R.querySelector(".m3d-palco").innerHTML = '<div class="msg erro">Não consegui carregar o 3D: ' + esc(e.message) + "</div>"; return; }
    if (!vivo) return;
    var T = THREE, cv = $("m3dc"), GL = new T.WebGLRenderer({ canvas: cv, antialias: true });
    GL.setPixelRatio(Math.min(devicePixelRatio, 2)); GL.outputColorSpace = T.SRGBColorSpace;
    var cena = new T.Scene(); cena.background = new T.Color(0x0E1114);
    var cam = new T.PerspectiveCamera(32, 1, .1, 60), Wc = 1.5, Hc = 1.5, geo = new T.PlaneGeometry(Wc, Hc);
    var mk = document.createElement("canvas"); mk.width = 512; mk.height = 512; var mg = mk.getContext("2d");
    mg.fillStyle = "#000"; mg.fillRect(0, 0, 512, 512); mg.fillStyle = "#fff"; mg.beginPath(); mg.roundRect(0, 0, 512, 512, 26); mg.fill();
    var mascara = new T.CanvasTexture(mk);
    function lacrado(i) {
      var c = document.createElement("canvas"); c.width = 720; c.height = 720; var g = c.getContext("2d"), sala = i < 2 && !CURSO[i].mod;
      var gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, "#1B2128"); gr.addColorStop(1, "#111519"); g.fillStyle = gr; g.fillRect(0, 0, 720, 720);
      g.strokeStyle = "rgba(230,236,242,.05)"; g.lineWidth = 2;
      for (var x = 0; x <= 720; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 720); g.stroke(); }
      for (var y = 0; y <= 720; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(720, y); g.stroke(); }
      var s = GLIFO[i]; g.fillStyle = sala ? "#C9D3DB" : "#7C8994"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "600 " + (s.length > 3 ? 120 : s.length > 2 ? 150 : 190) + "px Consolas, monospace"; g.fillText(s, 360, 320);
      g.font = "500 30px Segoe UI, sans-serif"; g.fillStyle = "rgba(238,242,245,.45)"; g.fillText(sala ? "Feito em sala" : DESAFIO[i + 1] ? DESAFIO[i + 1] : "Desafio em produção", 360, 520);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    function novoVideo(src, loop) {
      var v = document.createElement("video"); v.muted = true; v.loop = loop; v.playsInline = true; v.preload = loop ? "metadata" : "none"; v.crossOrigin = "anonymous";
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.src = src; return v;
    }
    var cartoes = CURSO.map(function (a, i) {
      var g = new T.Group(), tex, video = null, poster = null;
      if ((DESAFIO[a.n] || TEMA[a.n]) && CENA.indexOf(a.n) >= 0) { // maquete animada também para os desafios ainda em produção
        var base = BASE + "cenas/" + cod(a.n).toLowerCase();
        var giro = null, gtex = null;
        if (SO_CAPA.indexOf(a.n) < 0) {
          video = novoVideo(base + "-anim.mp4", true); tex = new T.VideoTexture(video); tex.colorSpace = T.SRGBColorSpace;
          giro = novoVideo(base + "-giro.mp4", false); gtex = new T.VideoTexture(giro); gtex.colorSpace = T.SRGBColorSpace;
          giro.addEventListener("seeked", function () { gtex.needsUpdate = true; });
        }
        var img = new Image(); img.crossOrigin = "anonymous"; poster = new T.Texture(img); poster.colorSpace = T.SRGBColorSpace;
        img.onload = function () { poster.needsUpdate = true; }; img.src = base + ".jpg";
      } else tex = lacrado(i);
      var mat = new T.MeshBasicMaterial({ map: poster || tex, alphaMap: mascara, transparent: true });
      var tela = new T.Mesh(geo, mat); tela.position.y = Hc / 2 + .12; g.add(tela);
      var ref = new T.Mesh(geo, new T.MeshBasicMaterial({ map: mat.map, alphaMap: mascara, transparent: true, opacity: .16 })); ref.scale.y = -1; ref.position.y = -Hc / 2 + .1; g.add(ref);
      g.userData = { mat: mat, ref: ref, video: video, vtex: video ? tex : null, poster: poster, giro: video ? giro : null, gtex: video ? gtex : null }; cena.add(g); return g;
    });
    var chao = new T.Mesh(new T.PlaneGeometry(200, 6), new T.MeshBasicMaterial({ color: 0x0E1114, transparent: true, opacity: .72 }));
    chao.rotation.x = -Math.PI / 2; chao.position.set(0, .11, 1.2); cena.add(chao);
    var tocando = -1;
    function usa(c, t) { c.userData.mat.map = t; c.userData.ref.material.map = t; c.userData.mat.needsUpdate = c.userData.ref.material.needsUpdate = true; }
    function tocar(i) {
      if (tocando === i) return;
      var ant = cartoes[tocando]; if (ant && ant.userData.video) { ant.userData.video.pause(); usa(ant, ant.userData.poster); }
      tocando = i; var c = cartoes[i];
      if (c && c.userData.video) c.userData.video.play().then(function () { if (tocando === i) usa(c, c.userData.vtex); }).catch(function () {});
    }
    var pos = alvo, arr = null, px = 0, py = 0;
    function tam() { var p = cv.parentElement, w = p.clientWidth, h = p.clientHeight; GL.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 520 ? 38 : 30; cam.updateProjectionMatrix(); }
    addEventListener("resize", tam); tam();
    // arrastar a maquete em foco gira (vídeo de 360°); arrastar fora dela troca de encontro
    var girando = null, voltaT = 0;
    function noCentro(e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; return x > .25 && x < .75; }
    function gira(c, frac) {
      var v = c.userData.giro; if (!v || !v.duration || v.seeking) return;
      var t = ((frac % 1) + 1) % 1 * (v.duration - .05); v.currentTime = t;
    }
    cv.addEventListener("pointerdown", function (e) {
      cv.setPointerCapture(e.pointerId); cv.classList.add("arrasta");
      var c = cartoes[alvo];
      if (noCentro(e) && c.userData.giro && Math.abs(pos - alvo) < .05) {
        var v = c.userData.giro; if (v.preload === "none") { v.preload = "auto"; v.load(); }
        girando = { x: e.clientX, f0: c.userData.frac || 0, moveu: false, c: c };
      } else arr = { x: e.clientX, p: pos };
    });
    cv.addEventListener("pointermove", function (e) {
      var r = cv.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
      if (girando) {
        var dx = (e.clientX - girando.x) / r.width; if (Math.abs(dx) > .01 && !girando.moveu) {
          girando.moveu = true; var c = girando.c; if (c.userData.video) c.userData.video.pause(); usa(c, c.userData.gtex);
        }
        if (girando.moveu) { girando.c.userData.frac = girando.f0 - dx * .9; gira(girando.c, girando.c.userData.frac); }
      } else if (arr) pos = Math.max(0, Math.min(CURSO.length - 1, arr.p - (e.clientX - arr.x) / r.width * 3));
    });
    cv.addEventListener("pointerup", function () {
      cv.classList.remove("arrasta");
      if (girando) { var g = girando; girando = null; if (!g.moveu) { if (CURSO[alvo].mod) telaAula(CURSO[alvo].n); } else voltaT = performance.now() + 2500; return; }
      if (!arr) return; var k = Math.round(pos), moveu = Math.abs(pos - arr.p); arr = null;
      if (moveu < .05) { if (CURSO[alvo].mod) telaAula(CURSO[alvo].n); return; }
      if (k !== alvo) { alvo = k; ficha(k); }
    });
    var wAc = 0, wT = 0;
    cv.addEventListener("wheel", function (e) {
      e.preventDefault(); wAc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; var t = performance.now();
      if (Math.abs(wAc) > 60 && t - wT > 400) { ir(alvo + Math.sign(wAc)); wAc = 0; wT = t; }
    }, { passive: false });
    var rel = new T.Clock();
    GL.setAnimationLoop(function () {
      var dt = Math.min(rel.getDelta(), .05);
      if (!arr) pos += (alvo - pos) * Math.min(1, dt * 2.4);
      cam.position.set(px * .2, 1.05 - py * .15, cv.clientWidth < 520 ? 3.9 : 4.3); cam.lookAt(0, .86, 0);
      cartoes.forEach(function (g, i) {
        var d = i - pos, ad = Math.abs(d); g.visible = ad < 4; if (!g.visible) return;
        var sd = Math.sign(d) * Math.min(ad, 1);
        g.position.set(sd * 1.35 + (d - sd) * .9, 0, -Math.min(ad, 1) * 1.1 - Math.max(0, ad - 1) * .35);
        g.rotation.y = -sd * .62 + (i === alvo && !girando ? px * .1 : 0);
        var k = 1 - Math.min(ad, 1) * .45; g.userData.mat.color.setScalar(k); g.userData.ref.material.color.setScalar(k);
      });
      if (voltaT && performance.now() > voltaT && !girando) { voltaT = 0; var cv0 = cartoes[alvo]; if (cv0.userData.video) cv0.userData.video.play().then(function () { usa(cv0, cv0.userData.vtex); }).catch(function () {}); }
      if (Math.abs(pos - alvo) < .03) { if (!voltaT && !girando) tocar(alvo); } else if (tocando !== -1 && Math.abs(pos - tocando) > .5) { voltaT = 0; tocar(-1); }
      GL.render(cena, cam);
    });
    parar.push(function () {
      GL.setAnimationLoop(null); removeEventListener("resize", tam);
      cartoes.forEach(function (c) { [c.userData.video, c.userData.giro].forEach(function (v) { if (v) { v.pause(); v.removeAttribute("src"); v.load(); } }); });
      GL.dispose();
    });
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
