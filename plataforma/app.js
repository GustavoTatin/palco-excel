// PALCO EXCEL · plataforma do curso Excel Completo (Prof. Gustavo Tatin Vlatkovic)
// Carregada pelo snippet do Script Lab. Login, mapa do curso, etapas que destravam e progresso gravado na planilha Google.
(function () {
  var API = "https://script.google.com/macros/s/AKfycbwxTpi01kn0F1HxbXeQBGO3S0alflDA9Rm-qo7KLeyiPh_9W78xmdslQiVI_IkbH1j3/exec";
  var R = document.getElementById("app");
  var S = { token: null, usuario: null, prog: {} };
  try { var s0 = JSON.parse(localStorage.getItem("palco_sessao") || "null"); if (s0) { S.token = s0.token; S.usuario = s0.usuario; } } catch (e) {}

  function guardaSessao() { try { localStorage.setItem("palco_sessao", JSON.stringify({ token: S.token, usuario: S.usuario })); } catch (e) {} }
  function fila() { try { return JSON.parse(localStorage.getItem("palco_fila") || "[]"); } catch (e) { return []; } }
  function guardaFila(f) { try { localStorage.setItem("palco_fila", JSON.stringify(f)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(ms) { var s = ms / 1000, m = Math.floor(s / 60); return String(m).padStart(2, "0") + ":" + (s % 60).toFixed(1).padStart(4, "0"); }

  async function api(acao, dados) {
    var corpo = Object.assign({ acao: acao, token: S.token }, dados || {});
    var r = await fetch(API, { method: "POST", body: JSON.stringify(corpo) });
    var j = await r.json();
    if (j && j.sair) { sair(); }
    return j;
  }

  async function enviaFila() {
    var f = fila();
    while (f.length) {
      try { var j = await api("salvar", f[0]); if (!j.ok) break; S.prog = j.progresso; f.shift(); guardaFila(f); } catch (e) { break; }
    }
  }

  async function registra(aula, etapa, dados) {
    var item = Object.assign({ aula: aula, etapa: etapa }, dados);
    var k = aula + "/" + etapa;
    S.prog[k] = Object.assign({}, S.prog[k] || {}, { concluida: !!dados.concluida || (S.prog[k] && S.prog[k].concluida), estrelas: dados.estrelas });
    var f = fila(); f.push(item); guardaFila(f);
    await enviaFila();
    return fila().length === 0;
  }

  function sair() { S.token = null; S.usuario = null; S.prog = {}; guardaSessao(); telaLogin(); }

  function topo(titulo) {
    return '<div class="topo"><h1>' + titulo + '</h1><div class="quem">' + (S.usuario ? "👤 " + esc(S.usuario) + '<br><a id="lnkSair">sair</a>' : "") + "</div></div>";
  }
  function ligaSair() { var a = document.getElementById("lnkSair"); if (a) a.onclick = sair; }

  // ================================================================== LOGIN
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

  // ================================================================== MAPA DO CURSO
  var AULAS = ["Ambiente e navegação", "Seleção, edição e estrutura", "Preenchimento, colar especial, classificação e filtro",
    "Formatação de células", "Fórmulas e operadores", "Referências e vínculos", "Funções matemáticas e estatísticas",
    "SE e operadores lógicos", "SOMASE, CONT.SE e formatação condicional", "Datas e horas", "PROCV, PROCH e validação",
    "Gráficos e minigráficos"];
  var ATIVAS = { 3: true };

  function telaMapa() {
    var h = topo('PALCO <span>EXCEL</span>') + '<div class="sub">Seu mapa do curso. Cada encontro destrava quando o professor libera.</div><div class="mapa">';
    AULAS.forEach(function (t, i) {
      var n = i + 1, at = ATIVAS[n];
      var feitas = at ? ETAPAS.filter(function (e) { return (S.prog["E03/" + e.id] || {}).concluida; }).length : 0;
      h += '<div class="aula ' + (at ? "ativa" : "fechada") + '" data-n="' + n + '"><b>' + (at ? "E" + String(n).padStart(2, "0") : "🔒") + "</b>" + esc(t) +
        (at ? "<span>" + feitas + "/" + ETAPAS.length + " etapas</span>" : "") + "</div>";
    });
    h += "</div>";
    R.innerHTML = h; ligaSair();
    R.querySelectorAll(".aula.ativa").forEach(function (el) { el.onclick = telaAula; });
  }

  // ================================================================== AULA 3
  var ETAPAS = [
    { id: "aquecimento", ic: "⏱️", t: "Aquecimento · Humano x Alça", d: "Em construção (botão de teste)", tipo: "teste" },
    { id: "comando", ic: "🎩", t: "Comando · Mágica ou Truque?", d: "Em construção (botão de teste)", tipo: "teste" },
    { id: "pista", ic: "🥷", t: "Pista Ninja", d: "15 obstáculos de navegação pelo teclado", tipo: "pista" },
    { id: "tesselas", ic: "🧩", t: "Desafio TESSELAS", d: "Em construção", tipo: "breve" },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", tipo: "reflexao" }];

  function liberada(i) {
    if (i === 0) return true;
    var k = "E03/" + ETAPAS[i].id;
    return !!((S.prog["E03/" + ETAPAS[i - 1].id] || {}).concluida || (S.prog[k] || {}).liberada);
  }

  function telaAula() {
    var feitas = ETAPAS.filter(function (e) { return (S.prog["E03/" + e.id] || {}).concluida; }).length;
    var h = topo('ENCONTRO <span>03</span>') + '<div class="sub">Preenchimento, colar especial, classificação e filtro</div>' +
      '<div class="barra"><i style="width:' + Math.round(feitas / ETAPAS.length * 100) + '%"></i></div><div class="etapas">';
    ETAPAS.forEach(function (e, i) {
      var p = S.prog["E03/" + e.id] || {}, lib = liberada(i);
      var cls = p.concluida ? "feita" : (lib && e.tipo !== "breve" ? "atual" : "bloq");
      var est = p.concluida ? "✅ " + (p.estrelas ? p.estrelas + " ⭐" : "feita") : (lib ? (e.tipo === "breve" ? "em breve" : "▶ começar") : "🔒");
      h += '<div class="etapa ' + cls + '" data-i="' + i + '"><div class="ic">' + e.ic + '</div><div class="tx"><b>' + esc(e.t) + "</b><small>" + esc(e.d) +
        '</small></div><div class="estado">' + est + "</div></div>";
    });
    h += '</div><div class="linha"><button class="sec" id="btMapa">◄ MAPA DO CURSO</button></div>';
    R.innerHTML = h; ligaSair();
    document.getElementById("btMapa").onclick = telaMapa;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) {
      el.onclick = function () { var e = ETAPAS[+el.dataset.i]; if (e.tipo === "pista") telaPista(); else if (e.tipo === "reflexao") telaReflexao(); else if (e.tipo === "teste") telaTeste(e); };
    });
  }

  function telaTeste(e) {
    R.innerHTML = topo(esc(e.t)) + '<div class="caixa entra"><p>Esta etapa ainda está em construção. O botão abaixo marca como concluída, só para testarmos o destrave e a gravação na planilha.</p>' +
      '<div class="linha"><button id="btOk">MARCAR COMO CONCLUÍDA (TESTE)</button><button class="sec" id="btV">VOLTAR</button></div><div id="m" class="msg" style="display:none"></div></div>';
    ligaSair();
    document.getElementById("btV").onclick = telaAula;
    document.getElementById("btOk").onclick = async function () {
      var m = document.getElementById("m"); m.style.display = ""; m.textContent = "Gravando...";
      var ok = await registra("E03", e.id, { concluida: true, estrelas: 0, tempo_s: 0, detalhes: { teste: true } });
      m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Gravado na planilha!" : "Sem conexão: ficou guardado e será enviado depois.";
      setTimeout(telaAula, 900);
    };
  }

  function telaReflexao() {
    var perg = ["Qual comando de hoje você mais vai usar no dia a dia? Por quê?", "Em que momento você precisou PENSAR antes de usar um comando?", "O que você ainda quer treinar mais?"];
    var h = topo('REFLEXÃO') + '<div class="caixa entra">';
    perg.forEach(function (p, i) { h += "<label>" + esc(p) + '</label><textarea id="r' + i + '"></textarea>'; });
    h += '<div class="linha"><button id="btOk">ENVIAR</button><button class="sec" id="btV">VOLTAR</button></div><div id="m" class="msg" style="display:none"></div></div>';
    R.innerHTML = h; ligaSair();
    document.getElementById("btV").onclick = telaAula;
    document.getElementById("btOk").onclick = async function () {
      var resp = perg.map(function (p, i) { return document.getElementById("r" + i).value.trim(); });
      var m = document.getElementById("m"); m.style.display = "";
      if (resp.some(function (x) { return x.length < 5; })) { m.className = "msg erro"; m.textContent = "Responda as três perguntas com pelo menos uma frase."; return; }
      m.className = "msg"; m.textContent = "Enviando...";
      var ok = await registra("E03", "reflexao", { concluida: true, estrelas: 0, tempo_s: 0, detalhes: { respostas: resp } });
      m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Reflexão enviada. Bom trabalho hoje!" : "Sem conexão: ficou guardada e será enviada depois.";
      setTimeout(telaAula, 1200);
    };
  }

  // ================================================================== PISTA NINJA (navegação)
  var OBST = [
    { g: "Ctrl + Home e Ctrl + End", t: "Vá para a célula A1", k: ["Ctrl", "Home"], alvo: "A1" },
    { g: "Ctrl + Home e Ctrl + End", t: "Vá para a última célula da tabela (canto inferior direito)", k: ["Ctrl", "End"], alvo: "I204" },
    { g: "Ctrl + Home e Ctrl + End", t: "Volte para a célula A1", k: ["Ctrl", "Home"], alvo: "A1" },
    { g: "Ctrl + setas", t: "Clique em B5 e desça até a última linha da coluna TOMBO", k: ["Ctrl", "↓"], alvo: "B204" },
    { g: "Ctrl + setas", t: "Agora vá até a última coluna desta linha", k: ["Ctrl", "→"], alvo: "I204" },
    { g: "Ctrl + setas", t: "Suba até o cabeçalho desta coluna", k: ["Ctrl", "↑"], alvo: "I4" },
    { g: "Ctrl + Shift + setas", t: "Selecione a coluna STATUS, do cabeçalho até o fim", k: ["Ctrl", "Shift", "↓"], alvo: "I4:I204" },
    { g: "Ctrl + Shift + setas", t: "Clique em I4 e selecione o cabeçalho inteiro (até TOMBO)", k: ["Ctrl", "Shift", "←"], alvo: "B4:I4" },
    { g: "Ctrl + Shift + setas", t: "Selecione a tabela inteira", k: ["Ctrl", "A"], alvo: "B4:I204" },
    { g: "Ir para", t: "Vá para a célula F150", k: ["Ctrl", "G"], alvo: "F150" },
    { g: "Ir para", t: "Vá para a célula H77", k: ["F5"], alvo: "H77" },
    { g: "Ir para", t: "Vá para a célula C190", k: ["Ctrl", "G"], alvo: "C190" },
    { g: "Linhas e colunas inteiras", t: "Selecione a linha inteira desta célula", k: ["Shift", "Espaço"], alvo: "190:190" },
    { g: "Linhas e colunas inteiras", t: "Clique em D10 e selecione a coluna D inteira", k: ["Ctrl", "Espaço"], alvo: "D:D" },
    { g: "Final", t: "Volte para A1 e cruze a linha de chegada!", k: ["Ctrl", "Home"], alvo: "A1" }];
  var NIVEL = ["com dica", "meia dica", "sem dica"];
  var P = { atual: -1, t0: 0, tObst: 0, tempos: [], timer: null, rodando: false, ligado: false, corAntes: null, audio: null };

  function norm(a) { a = String(a || ""); if (a.indexOf("!") >= 0) a = a.split("!").pop(); return a.split("$").join("").replace(/'/g, "").toUpperCase(); }
  function som(tipo) {
    try {
      P.audio = P.audio || new (window.AudioContext || window.webkitAudioContext)();
      (tipo === "fim" ? [523, 659, 784, 1047] : [660, 880]).forEach(function (f, i) {
        var o = P.audio.createOscillator(), g = P.audio.createGain();
        o.type = "triangle"; o.frequency.value = f; o.connect(g); g.connect(P.audio.destination);
        var t = P.audio.currentTime + i * 0.09; g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        o.start(t); o.stop(t + 0.2);
      });
    } catch (e) {}
  }

  function telaPista() {
    P.rodando = false; clearInterval(P.timer);
    var tr = OBST.map(function () { return "<i></i>"; }).join("");
    R.innerHTML = topo('PISTA <span>NINJA</span>') +
      '<div class="topo"><div class="sub" style="margin:0">Use só o teclado na planilha.</div><div class="relogio" id="rel">00:00.0</div></div>' +
      '<div class="trilha" id="tr">' + tr + '</div>' +
      '<div class="caixa obst"><div class="etiq" id="etq">Prepare-se</div><div class="tarefa" id="tar">Clique em COMEÇAR. A aba PISTA será criada com o inventário da reserva técnica.</div>' +
      '<div class="teclas" id="tec"></div><div class="dica" id="dic"></div><div class="estrelas" id="est"></div></div>' +
      '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btV">VOLTAR</button></div><div id="m" class="msg" style="display:none"></div>';
    ligaSair();
    document.getElementById("btV").onclick = function () { P.rodando = false; clearInterval(P.timer); telaAula(); };
    document.getElementById("btC").onclick = comecar;
  }

  async function comecar() {
    try {
      await prepararAba();
      document.getElementById("btC").style.display = "none";
      P.rodando = true; P.t0 = performance.now(); P.atual = -1; P.tempos = [];
      clearInterval(P.timer);
      P.timer = setInterval(function () { var el = document.getElementById("rel"); if (P.rodando && el) el.textContent = fmt(performance.now() - P.t0); }, 100);
      proximo();
    } catch (e) { var m = document.getElementById("m"); m.style.display = ""; m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; }
  }

  async function prepararAba() {
    var salas = ["Egito", "Grécia", "Roma", "Pérsia"], mats = ["Cerâmica", "Bronze", "Ouro", "Mármore"];
    var pecas = ["Ânfora", "Lucerna", "Estátua", "Moeda", "Vaso", "Mosaico", "Fíbula", "Busto", "Taça", "Colar", "Espelho", "Urna"];
    var st = ["Exposto", "Reserva", "Restauro", "Empréstimo"];
    var dados = [["TOMBO", "PEÇA", "SALA", "MATERIAL", "ANO", "VALOR", "PESO (g)", "STATUS"]];
    for (var i = 0; i < 200; i++) dados.push([1001 + i, pecas[i % 12], salas[(i * 7) % 4], mats[(i * 3) % 4], -500 + ((i * 37) % 900), 500 + ((i * 7919) % 99000), 50 + ((i * 131) % 9000), st[(i * 5) % 4]]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItemOrNullObject("PISTA");
      await ctx.sync();
      if (ws.isNullObject) ws = ctx.workbook.worksheets.add("PISTA");
      ws.getRange("A1:J210").clear();
      ws.getRange("B2").values = [["RESERVA TÉCNICA · inventário (vale só o teclado!)"]];
      ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 14; ws.getRange("B2").format.font.color = "#A0442F";
      ws.getRange("B4:I204").values = dados;
      var cab = ws.getRange("B4:I4"); cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true;
      ws.getRange("B4:I204").format.horizontalAlignment = "Center";
      ws.getRange("G5:G204").numberFormat = [["#,##0"]];
      ws.getRange("B:I").format.columnWidth = 70;
      ws.activate();
      ws.getRange("E100").select();
      if (!P.ligado) { ws.onSelectionChanged.add(aoSelecionar); P.ligado = true; }
      await ctx.sync();
    });
  }

  // destaca o alvo e devolve a cor original depois (corrige o cabeçalho que sumia)
  async function marcarAlvo(alvo, ligar) {
    if (!alvo || alvo.indexOf(":") >= 0) return;
    await Excel.run(async function (ctx) {
      var r = ctx.workbook.worksheets.getItem("PISTA").getRange(alvo);
      if (ligar) {
        r.format.fill.load("color"); r.format.font.load("color,bold"); await ctx.sync();
        P.corAntes = { fill: r.format.fill.color, font: r.format.font.color, bold: r.format.font.bold };
        r.format.fill.color = "#FFE08A"; r.format.font.color = "#1B1B1B"; r.format.font.bold = true;
      } else if (P.corAntes) {
        if (!P.corAntes.fill || P.corAntes.fill === "#FFFFFF") r.format.fill.clear(); else r.format.fill.color = P.corAntes.fill;
        r.format.font.color = P.corAntes.font || "#000000"; r.format.font.bold = !!P.corAntes.bold;
      }
      await ctx.sync();
    });
  }

  function proximo() {
    P.atual++;
    document.querySelectorAll("#tr i").forEach(function (el, i) { el.className = i < P.atual ? "feito" : (i === P.atual ? "atual" : ""); });
    if (P.atual >= OBST.length) { terminar(); return; }
    var o = OBST[P.atual], nivel = P.atual === OBST.length - 1 ? 0 : P.atual % 3;
    document.getElementById("etq").textContent = "Obstáculo " + (P.atual + 1) + " de " + OBST.length + " · " + o.g + " · " + NIVEL[nivel];
    var tf = document.getElementById("tar"); tf.textContent = o.t; tf.classList.remove("entra"); void tf.offsetWidth; tf.classList.add("entra");
    var tk = document.getElementById("tec"); tk.innerHTML = "";
    o.k.forEach(function (k, i) {
      if (i > 0) { var m = document.createElement("span"); m.className = "mais"; m.textContent = "+"; tk.appendChild(m); }
      var d = document.createElement("div"), ve = nivel === 0 || (nivel === 1 && i === 0);
      d.className = "tecla" + (ve ? "" : " oculta"); d.textContent = ve ? k : "?"; d.style.animationDelay = (i * 0.15) + "s"; tk.appendChild(d);
    });
    document.getElementById("dic").textContent = nivel === 2 ? "Agora sem dica: você já sabe!" : (nivel === 1 ? "Meia dica: qual é a outra tecla?" : "Aperte as teclas juntas, na ordem.");
    P.tObst = performance.now();
    marcarAlvo(o.alvo, true).catch(function () {});
  }

  async function aoSelecionar(ev) {
    if (!P.rodando || P.atual < 0 || P.atual >= OBST.length) return;
    var o = OBST[P.atual];
    if (norm(ev.address) !== norm(o.alvo)) return;
    var dt = performance.now() - P.tObst; P.tempos.push(dt);
    marcarAlvo(o.alvo, false).catch(function () {});
    var e = document.getElementById("est"); if (!e) return;
    e.textContent = dt < 4000 ? "⭐⭐⭐" : dt < 8000 ? "⭐⭐" : "⭐"; e.classList.add("mostra");
    som("ok");
    setTimeout(function () { e.classList.remove("mostra"); proximo(); }, 650);
  }

  async function terminar() {
    P.rodando = false; clearInterval(P.timer); som("fim");
    var total = performance.now() - P.t0;
    var estrelas = P.tempos.reduce(function (s, dt) { return s + (dt < 4000 ? 3 : dt < 8000 ? 2 : 1); }, 0);
    var pior = 0; P.tempos.forEach(function (t, i) { if (t > P.tempos[pior]) pior = i; });
    R.innerHTML = topo('PISTA <span>CONCLUÍDA</span>') +
      '<div class="caixa entra"><div class="placar"><div><b>' + fmt(total) + '</b><small>TEMPO</small></div><div><b>' + estrelas + "/" + OBST.length * 3 +
      '</b><small>ESTRELAS</small></div><div><b>' + (total / OBST.length / 1000).toFixed(1) + 's</b><small>MÉDIA/OBST.</small></div></div>' +
      '<div class="msg">Obstáculo mais lento: ' + (pior + 1) + " (" + esc(OBST[pior].g) + ", " + (P.tempos[pior] / 1000).toFixed(1) + " s). Treine esse atalho!</div>" +
      '<div id="m" class="msg">Gravando seu resultado...</div>' +
      '<div class="linha"><button id="btDeNovo">JOGAR DE NOVO</button><button class="sec" id="btV">VOLTAR À AULA</button></div></div>';
    ligaSair();
    document.getElementById("btDeNovo").onclick = telaPista;
    document.getElementById("btV").onclick = telaAula;
    var ok = await registra("E03", "pista", { concluida: true, estrelas: estrelas, tempo_s: Math.round(total / 100) / 10,
      detalhes: { tempos_s: P.tempos.map(function (t) { return Math.round(t / 100) / 10; }) } });
    var m = document.getElementById("m");
    if (m) { m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Resultado gravado! A próxima etapa foi liberada." : "Sem conexão: o resultado ficou guardado e será enviado depois."; }
  }

  // ================================================================== INÍCIO
  (async function () {
    if (!S.token) { telaLogin(); return; }
    R.innerHTML = topo('PALCO <span>EXCEL</span>') + '<div class="msg">Conectando...</div>';
    try {
      var j = await api("progresso");
      if (j.ok) { S.prog = j.progresso || {}; await enviaFila(); telaMapa(); } else telaLogin(j.erro, "erro");
    } catch (e) { telaLogin("Sem conexão com o servidor da plataforma. (" + e.message + ")", "erro"); }
  })();
})();
