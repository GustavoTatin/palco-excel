// PALCO EXCEL · Encontro 03 · Preenchimento, colar especial, classificação e filtro
// Etapas: Aquecimento (rodada 1) · Mágica ou Truque (10 mágicas) · Aquecimento (rodada 2) · Pista Ninja · TESSELAS · Reflexão
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function num(v) { return typeof v === "number" ? v : (v === "" || v == null ? NaN : Number(String(v).replace(",", "."))); }
function topoEtapa(t, rel) {
  return PALCO.topo(t) + (rel ? '<div class="topo"><div class="sub" style="margin:0" id="subt"></div><div class="relogio" id="rel">00:00.0</div></div>' : "");
}
function relogio(t0) { return PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100); }

// ======================================================================= AQUECIMENTO · HUMANO x ALÇA
function rodada(c, id, n) {
  var regra = n === 1 ? "Proibido: alça, Ctrl+C / Ctrl+V, Ctrl+Enter e Ctrl+D. Digite TUDO, célula por célula."
    : "Agora vale tudo: alça, duplo clique, Preencher > Série, listas, Ctrl+Enter. Seja um ninja!";
  var COLS = [["Nº de 1 a 30", 30], ["MESES (janeiro a dezembro)", 12], ["TURNOS (Manhã, Tarde, Noite × 4)", 12], ["DATAS (01/12/2026 a 15/12/2026)", 15]];
  var CR1 = "palco_r1_" + PALCO.S.usuario, t1 = null;
  try { t1 = +localStorage.getItem(CR1) || null; } catch (e) {}
  t1 = t1 || +(PALCO.S.prog[c + "/aquec1"] || {}).tempo_s || null;
  R.innerHTML = topoEtapa("HUMANO <span>x ALÇA " + n + "</span>", true) +
    '<div class="caixa entra"><div class="etiq">Rodada ' + n + (n === 2 && t1 ? " · sua rodada 1: " + fmt(t1 * 1000) : "") + '</div><div class="tarefa" style="font-size:16px">' + esc(regra) + "</div>" +
    '<div id="cols"></div><div class="estrelas" id="est"></div></div>' +
    '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btP" style="display:none">PARAR (o professor mandou)</button><button class="sec" id="btV">VOLTAR</button></div>' +
    '<div class="msg" id="m">A aba AQUECIMENTO será criada. Preencha as 4 colunas a partir da linha 5.</div>';
  PALCO.ligaSair();
  var cols = document.getElementById("cols");
  cols.innerHTML = COLS.map(function (k, i) {
    return '<div style="margin-top:8px;font-size:12px">' + esc(k[0]) + ' <b id="q' + i + '">0/' + k[1] + '</b></div><div class="barra" style="margin:3px 0"><i id="b' + i + '" style="width:0%"></i></div>';
  }).join("");
  document.getElementById("btV").onclick = PALCO.voltar;
  var t0 = 0, acabou = false;
  async function fim(completo, certos) {
    if (acabou) return; acabou = true; PALCO.paraTudo(); soltaEvento();
    var tempo = (performance.now() - t0) / 1000;
    var est = 1;
    if (n === 2 && t1 && completo) { var x = t1 / tempo; est = x >= 5 ? 3 : x >= 3 ? 2 : 1; }
    if (n === 1 && completo) est = tempo < 480 ? 3 : tempo < 720 ? 2 : 1;
    PALCO.som("fim");
    var m = document.getElementById("m");
    var vezes = n === 2 && t1 ? " Você ficou " + (t1 / tempo).toFixed(1).replace(".", ",") + " vezes mais rápido!" : "";
    m.className = "msg ok"; m.textContent = (completo ? "Completo em " + fmt(tempo * 1000) + "." : "Parado com " + certos + " de 69 itens.") + vezes + " Gravando...";
    document.getElementById("btP").style.display = "none";
    var ok = await PALCO.registra(c, id, { concluida: true, estrelas: est, tempo_s: Math.round(tempo * 10) / 10, detalhes: { completo: completo, certos: certos, bloqueios: bloqueios } });
    m.textContent = m.textContent.replace("Gravando...", ok ? "Gravado! ⭐ " + est : "Guardado para enviar depois.");
    if (n === 1) { try { localStorage.setItem(CR1, String(tempo)); } catch (e) {} }
    var cx = R.querySelector(".caixa");
    if (cx) cx.insertAdjacentHTML("beforeend", '<div class="placar entra" style="margin-top:12px">' +
      (n === 2 ? '<div><b>' + (t1 ? fmt(t1 * 1000) : "--") + '</b><small>RODADA 1 · À MÃO</small></div><div><b>' + fmt(tempo * 1000) + '</b><small>RODADA 2 · NINJA</small></div><div><b>' +
        (t1 ? (t1 / tempo).toFixed(1).replace(".", ",") + "×" : "?") + '</b><small>MAIS RÁPIDO</small></div>'
      : '<div><b>' + fmt(tempo * 1000) + '</b><small>SEU TEMPO</small></div><div><b>' + certos + '/69</b><small>ITENS</small></div><div><b>' + "⭐".repeat(est) + '</b><small>ESTRELAS</small></div>') + "</div>" +
      (n === 2 && !t1 ? '<div class="dica" style="margin-top:8px">Não achei o tempo da rodada 1 neste computador; faça a rodada 1 aqui para comparar.</div>' : ""));
  }
  document.getElementById("btC").onclick = async function () {
    try {
      await PALCO.aba("AQUECIMENTO");
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("AQUECIMENTO");
        ws.getRange("B2").values = [["HUMANO x ALÇA · rodada " + n + " · " + regra]];
        ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.color = "#A0442F";
        var cab = ws.getRange("B4:E4");
        cab.values = [COLS.map(function (k) { return k[0]; })];
        cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true; cab.format.wrapText = true;
        ws.getRange("B:E").format.columnWidth = 150; ws.getRange("4:4").format.rowHeight = 32;
        ws.getRange("E5:E19").numberFormat = Array(15).fill(["dd/mm/yyyy"]);
        ws.getRange("B5").select();
        await ctx.sync();
      });
    } catch (e) { var m0 = document.getElementById("m"); m0.className = "msg erro"; m0.textContent = "Erro no Excel: " + e.message; return; }
    document.getElementById("btC").style.display = "none"; document.getElementById("btP").style.display = "";
    document.getElementById("m").textContent = "Valendo! As barras sobem conforme você acerta.";
    t0 = performance.now(); relogio(t0);
    if (n === 1) await bloqueiaAtalhos();
    var d0 = PALCO.serial(2026, 12, 1);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var r = ctx.workbook.worksheets.getItem("AQUECIMENTO").getRange("B5:E34").load("values"); await ctx.sync();
        var v = r.values, q = [0, 0, 0, 0];
        for (var i = 0; i < 30; i++) {
          if (num(v[i][0]) === i + 1) q[0]++;
          if (i < 12) {
            var mm = semAcento(v[i][1]); if (mm && (mm === semAcento(MESES[i]) || mm === semAcento(MESES[i]).slice(0, 3))) q[1]++;
            if (semAcento(v[i][2]) === ["manha", "tarde", "noite"][i % 3]) q[2]++;
          }
          if (i < 15 && num(v[i][3]) === d0 + i) q[3]++;
        }
        q.forEach(function (x, i) {
          var b = document.getElementById("b" + i); if (b) b.style.width = Math.round(x / COLS[i][1] * 100) + "%";
          var e = document.getElementById("q" + i); if (e) e.textContent = x + "/" + COLS[i][1] + (x === COLS[i][1] ? " ✔" : "");
        });
        var tot = q[0] + q[1] + q[2] + q[3];
        rodada.ultimo = tot;
        if (tot === 69) fim(true, 69);
      });
    }, 600);
  };
  document.getElementById("btP").onclick = function () { fim(false, rodada.ultimo || 0); };

  // RODADA 1: qualquer mudança que pegue mais de uma célula de uma vez (Ctrl+V de várias células, alça, Ctrl+Enter,
  // Ctrl+D, Preencher) é desfeita na hora: o aluno tem que digitar célula por célula.
  var bloqueios = 0, limpando = false, evento = null;
  function aindaNaRodada() { return !acabou && document.getElementById("cols"); }
  async function soltaEvento() { if (!evento) return; var ev = evento; evento = null; try { await Excel.run(ev.context, async function (ctx) { ev.remove(); await ctx.sync(); }); } catch (e) {} }
  async function bloqueiaAtalhos() {
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("AQUECIMENTO");
        evento = ws.onChanged.add(aoMudar);
        await ctx.sync();
      });
    } catch (e) { var m = document.getElementById("m"); if (m) m.textContent += " (Aviso: este Excel não deixa o PALCO vigiar o Ctrl+V; o professor confere.)"; }
  }
  async function aoMudar(ev) {
    if (!aindaNaRodada()) { await soltaEvento(); return; }
    if (limpando || !ev || !ev.address || ev.address.indexOf(":") < 0) return;
    limpando = true;
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("AQUECIMENTO");
        var r = ws.getRange(ev.address).getIntersectionOrNullObject("B5:E34"); await ctx.sync();
        if (r.isNullObject) return;
        r.clear("Contents"); r.clear("Formats");
        ws.getRange("E5:E19").numberFormat = Array(15).fill(["dd/mm/yyyy"]);
        await ctx.sync();
        bloqueios++;
      });
      var m = document.getElementById("m");
      if (m) { m.className = "msg erro"; m.textContent = "🚫 Nada de colar, arrastar a alça, Ctrl+Enter ou Ctrl+D na rodada 1! Apaguei " + ev.address + ". Digite célula por célula. (bloqueios: " + bloqueios + ")"; }
      PALCO.som && PALCO.som("erro");
    } catch (e) {}
    setTimeout(function () { limpando = false; }, 400);
  }
}

// ======================================================================= MÁGICA OU TRUQUE?
var NOMES = ["Ana", "Bruno", "Caio", "Duda", "Edu", "Fábio", "Gabi", "Hugo", "Iara", "João", "Kaique", "Lara", "Mário", "Nina", "Otávio", "Paula", "Quésia",
  "Rafa", "Sofia", "Téo", "Ugo", "Vivi", "Wesley", "Xande", "Yara", "Zeca", "Alice", "Bento", "Cecília", "Davi"];
function lerRange(ws, end) { return ws.getRange(end).load("values,formulas"); }
var MAGICAS = [
  { fim: 34, t: "30 NÚMEROS EM 2 SEGUNDOS", antes: [["Nº", "NOME"], ["1", "Ana"], ["", "Bruno"], ["", "Caio"], ["", "..."]],
    depois: [["Nº", "NOME"], ["1", "Ana"], ["2", "Bruno"], ["3", "Caio"], ["...", "..."], ["30", "Davi"]],
    ops: ["Ele digitou muito rápido", "Alça de preenchimento com duplo clique", "Colou de outro arquivo"], certa: 1,
    keys: ["2 células", "Duplo clique na alça"],
    passos: ["Digite 1 em B5 e 2 em B6.", "Selecione B5:B6.", "Dê DUPLO CLIQUE no quadradinho do canto (a alça): ela desce até onde a coluna vizinha tem dados.", "Outro jeito: Ctrl + arrastar a alça a partir de um único 1."],
    tarefa: "Numere de 1 a 30 a coluna Nº (B5:B34), ao lado dos nomes.",
    monta: function (ws) { ws.getRange("B4:C4").values = [["Nº", "NOME"]]; ws.getRange("B5").values = [[1]]; ws.getRange("C5:C34").values = NOMES.map(function (x) { return [x]; }); },
    confere: async function (ws, ctx) { var r = lerRange(ws, "B5:B34"); await ctx.sync(); return r.values.every(function (l, i) { return num(l[0]) === i + 1; }); } },
  { fim: 24, t: "O CALENDÁRIO QUE PULA O FIM DE SEMANA", antes: [["PLANTÃO"], ["ter 01/12/2026"], [""], [""]],
    depois: [["PLANTÃO"], ["ter 01/12/2026"], ["qua 02/12/2026"], ["qui 03/12/2026"], ["sex 04/12/2026"], ["seg 07/12/2026"], ["..."]],
    ops: ["Preencher > Série > Dia da semana", "Ele apagou sábados e domingos", "Classificar por data"], certa: 0,
    keys: ["Página Inicial", "Preencher", "Série", "Dia da semana"],
    passos: ["Selecione B5:B24 (a 1ª data já está em B5).", "Página Inicial > Preencher > Série.", "Unidade de data: DIA DA SEMANA > OK.", "Atalho: arraste a alça com o botão DIREITO e escolha Preencher dias da semana."],
    tarefa: "Preencha B5:B24 com os próximos dias úteis a partir de 01/12/2026.",
    monta: function (ws) { ws.getRange("B4").values = [["PLANTÃO"]]; ws.getRange("B5").values = [[PALCO.serial(2026, 12, 1)]]; ws.getRange("B5:B24").numberFormat = Array(20).fill(["ddd dd/mm/yyyy"]); },
    confere: async function (ws, ctx) {
      var r = lerRange(ws, "B5:B24"); await ctx.sync();
      var d = PALCO.serial(2026, 12, 1), ok = true;
      r.values.forEach(function (l) { while ([0, 6].indexOf(new Date(Date.UTC(1899, 11, 30) + d * 86400000).getUTCDay()) >= 0) d++; if (num(l[0]) !== d) ok = false; d++; });
      return ok; } },
  { fim: 18, t: "SEG, TER, QUA... ATÉ O FIM", antes: [["DIA"], ["seg"], [""], [""]], depois: [["DIA"], ["seg"], ["ter"], ["qua"], ["..."], ["dom"], ["seg"]],
    ops: ["Ctrl + Enter", "Lista personalizada + alça", "Fórmula DIA.DA.SEMANA"], certa: 1,
    keys: ["Arrastar a alça"],
    passos: ["Digite seg em B5 e arraste a alça até B18.", "O Excel conhece listas: dias, meses e as suas próprias.", "Crie a sua: Arquivo > Opções > Avançado > Editar Listas Personalizadas (ex.: Manhã, Tarde, Noite)."],
    tarefa: "Preencha B5:B18 com os dias da semana a partir de seg (duas semanas).",
    monta: function (ws) { ws.getRange("B4").values = [["DIA"]]; ws.getRange("B5").values = [["seg"]]; },
    confere: async function (ws, ctx) { var r = lerRange(ws, "B5:B18"); await ctx.sync(); var D = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];
      return r.values.every(function (l, i) { return semAcento(l[0]).slice(0, 3) === D[i % 7]; }); } },
  { fim: 13, t: "A TABELA QUE DEITOU", antes: [["DIA", "seg", "ter", "qua", "qui", "sex"], ["ABRE", "9", "9", "10", "9", "13"]],
    depois: [["DIA", "ABRE"], ["seg", "9"], ["ter", "9"], ["qua", "10"], ["qui", "9"], ["sex", "13"]],
    ops: ["Copiou e colou com Transpor", "Digitou de novo", "Classificou da esquerda para a direita"], certa: 0,
    keys: ["Ctrl", "C", "→", "Ctrl", "Alt", "V", "Transpor"],
    passos: ["Selecione B4:G5 e copie (Ctrl+C).", "Clique em B8.", "Ctrl+Alt+V (Colar Especial) > marque TRANSPOR > OK."],
    tarefa: "Cole a tabela de horários EM PÉ a partir de B8 (B8:C13).",
    monta: function (ws) { ws.getRange("B4:G5").values = [["DIA", "seg", "ter", "qua", "qui", "sex"], ["ABRE", 9, 9, 10, 9, 13]]; ws.getRange("B7").values = [["Cole aqui ▼"]]; },
    confere: async function (ws, ctx) { var r = lerRange(ws, "B8:C13"); await ctx.sync();
      var esp = [["DIA", "ABRE"], ["seg", 9], ["ter", 9], ["qua", 10], ["qui", 9], ["sex", 13]];
      return r.values.every(function (l, i) { return String(l[0]) === String(esp[i][0]) && String(l[1]) === String(esp[i][1]); }); } },
  { fim: 12, t: "REAJUSTE DE 10% SEM NENHUMA FÓRMULA", antes: [["PREÇO"], ["120,00"], ["45,50"], ["..."]], depois: [["PREÇO"], ["132,00"], ["50,05"], ["..."]],
    ops: ["Fórmula =B5*1,1 e apagou a original", "Colar Especial > Multiplicar", "Formatação de número"], certa: 1,
    keys: ["Ctrl", "Alt", "V", "Multiplicar"],
    passos: ["Digite 1,1 numa célula vazia (ex.: E5) e copie (Ctrl+C).", "Selecione os preços B5:B12.", "Ctrl+Alt+V > operação MULTIPLICAR > OK.", "Apague o 1,1 depois."],
    tarefa: "Aumente os 8 preços (B5:B12) em 10%, sem fórmula.",
    precos: [120, 45.5, 300, 18.9, 75, 9.99, 250, 60],
    monta: function (ws) { ws.getRange("B4").values = [["PREÇO"]]; ws.getRange("B5:B12").values = this.precos.map(function (p) { return [p]; }); ws.getRange("B5:B12").numberFormat = Array(8).fill(["#,##0.00"]); },
    confere: async function (ws, ctx) { var r = lerRange(ws, "B5:B12"); await ctx.sync(); var P = this.precos;
      return r.values.every(function (l, i) { return Math.abs(num(l[0]) - P[i] * 1.1) < 0.005; }) && r.formulas.every(function (l) { return String(l[0]).charAt(0) !== "="; }); } },
  { fim: 12, t: "O RESULTADO QUE NÃO MUDA MAIS", antes: [["QTD", "PREÇO", "TOTAL"], ["3", "10", "=B5*C5"]], depois: [["QTD", "PREÇO", "TOTAL"], ["3", "10", "30 (valor fixo)"]],
    ops: ["Colar Especial > Valores", "Apagou a fórmula e digitou", "Protegeu a planilha"], certa: 0,
    keys: ["Ctrl", "C", "Ctrl", "Alt", "V", "Valores"],
    passos: ["Selecione D5:D12 (as fórmulas) e copie.", "Sem mudar a seleção: Ctrl+Alt+V > VALORES > OK.", "Clique numa célula: a barra de fórmulas mostra só o número."],
    tarefa: "Congele a coluna TOTAL (D5:D12): troque as fórmulas pelos valores, no mesmo lugar.",
    monta: function (ws) {
      ws.getRange("B4:D4").values = [["QTD", "PREÇO", "TOTAL"]];
      var f = []; for (var i = 0; i < 8; i++) f.push([i + 2, (i + 1) * 5]);
      ws.getRange("B5:C12").values = f; ws.getRange("D5:D12").formulasR1C1 = Array(8).fill(["=RC[-2]*RC[-1]"]); },
    confere: async function (ws, ctx) { var r = lerRange(ws, "D5:D12"); await ctx.sync();
      return r.formulas.every(function (l, i) { return String(l[0]).charAt(0) !== "=" && num(l[0]) === (i + 2) * (i + 1) * 5; }); } },
  { fim: 16, t: "OS BURACOS QUE SE PREENCHERAM", antes: [["SALA", "PEÇA"], ["Egito", "Ânfora"], ["", "Lucerna"], ["Roma", "Busto"], ["", "Moeda"]],
    depois: [["SALA", "PEÇA"], ["Egito", "Ânfora"], ["Egito", "Lucerna"], ["Roma", "Busto"], ["Roma", "Moeda"]],
    ops: ["Copiou e colou um por um", "F5 > Especial > Vazios + Ctrl+Enter", "Filtro"], certa: 1,
    keys: ["F5", "Especial", "Vazios", "=", "↑", "Ctrl", "Enter"],
    passos: ["Selecione B5:B16.", "F5 > Especial > VAZIOS > OK (só os buracos ficam selecionados).", "Digite = e aperte a seta ↑ (aponta para a célula de cima).", "Ctrl+Enter: escreve em todos os buracos de uma vez."],
    tarefa: "Complete a coluna SALA (B5:B16): cada vazio repete a sala de cima.",
    salas: ["Egito", "", "", "Grécia", "", "Roma", "", "", "", "Pérsia", "", ""],
    monta: function (ws) { ws.getRange("B4:C4").values = [["SALA", "PEÇA"]];
      ws.getRange("B5:C16").values = this.salas.map(function (s, i) { return [s, NOMES[i]]; }); },
    confere: async function (ws, ctx) { var r = lerRange(ws, "B5:B16"); await ctx.sync(); var ult = "", S2 = this.salas;
      return r.values.every(function (l, i) { if (S2[i]) ult = S2[i]; return String(l[0]) === ult; }); } },
  { fim: 14, t: "A FILA QUE SE ORGANIZOU SOZINHA", antes: [["NOME", "SETOR", "IDADE"], ["Hugo", "TI", "31"], ["Ana", "RH", "25"], ["Caio", "TI", "40"]],
    depois: [["NOME", "SETOR", "IDADE"], ["Ana", "RH", "25"], ["Caio", "TI", "40"], ["Hugo", "TI", "31"]],
    ops: ["Classificar em dois níveis", "Recortou e colou as linhas", "Filtro"], certa: 0,
    keys: ["Dados", "Classificar", "Adicionar Nível"],
    passos: ["Clique dentro da tabela (não selecione uma coluna só!).", "Dados > Classificar.", "1º nível: SETOR, A a Z. Adicionar Nível: IDADE, do MAIOR para o menor > OK."],
    tarefa: "Classifique a tabela por SETOR (A a Z) e, no mesmo setor, IDADE do maior para o menor.",
    gente: [["Hugo", "TI", 31], ["Ana", "RH", 25], ["Caio", "TI", 40], ["Lara", "Vendas", 22], ["João", "RH", 47], ["Nina", "Vendas", 35],
      ["Téo", "TI", 28], ["Iara", "RH", 33], ["Bento", "Vendas", 51], ["Sofia", "TI", 45]],
    monta: function (ws) { ws.getRange("B4:D4").values = [["NOME", "SETOR", "IDADE"]]; ws.getRange("B5:D14").values = this.gente; },
    confere: async function (ws, ctx) { var r = lerRange(ws, "B5:D14"); await ctx.sync();
      var esp = this.gente.slice().sort(function (a, b) { return a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : b[2] - a[2]; });
      return r.values.every(function (l, i) { return l[0] === esp[i][0] && num(l[2]) === esp[i][2]; }); } },
  { fim: 16, t: "OS REPETIDOS SUMIRAM", antes: [["CÓDIGO", "PEÇA"], ["101", "Ânfora"], ["102", "Busto"], ["101", "Ânfora"]], depois: [["CÓDIGO", "PEÇA"], ["101", "Ânfora"], ["102", "Busto"]],
    ops: ["Remover Duplicatas", "Apagou na mão", "Classificar"], certa: 0,
    keys: ["Dados", "Remover Duplicatas"],
    passos: ["Clique dentro da tabela.", "Dados > Remover Duplicatas.", "Deixe as colunas marcadas > OK. O Excel diz quantos saíram."],
    tarefa: "Deixe cada linha só uma vez na tabela B4:C16.",
    lista: [[101, "Ânfora"], [102, "Busto"], [101, "Ânfora"], [103, "Moeda"], [104, "Vaso"], [102, "Busto"], [105, "Taça"], [106, "Colar"], [104, "Vaso"],
      [107, "Urna"], [108, "Espelho"], [101, "Ânfora"]],
    monta: function (ws) { ws.getRange("B4:C4").values = [["CÓDIGO", "PEÇA"]]; ws.getRange("B5:C16").values = this.lista; },
    confere: async function (ws, ctx) { var r = lerRange(ws, "B5:B16"); await ctx.sync();
      var v = r.values.map(function (l) { return l[0]; }).filter(function (x) { return x !== ""; });
      return v.length === 8 && new Set(v.map(String)).size === 8; } },
  { fim: 16, t: "SÓ O QUE INTERESSA", antes: [["PEÇA", "SALA"], ["Ânfora", "Egito"], ["Busto", "Roma"], ["Máscara", "Egito"]], depois: [["PEÇA", "SALA"], ["Ânfora", "Egito"], ["Máscara", "Egito"]],
    ops: ["Apagou as outras linhas", "Filtro (Ctrl+Shift+L)", "Ocultou as linhas uma por uma"], certa: 1,
    keys: ["Ctrl", "Shift", "L", "Alt", "↓"],
    passos: ["Clique na tabela e aperte Ctrl+Shift+L (liga o filtro).", "No cabeçalho SALA, Alt+↓ abre a lista.", "Desmarque tudo e marque só Egito > OK. Nada foi apagado: só escondido!"],
    tarefa: "Mostre só as peças da sala Egito (as outras ficam escondidas, não apagadas).",
    dados: [["Ânfora", "Egito"], ["Busto", "Roma"], ["Máscara", "Egito"], ["Vaso", "Grécia"], ["Escaravelho", "Egito"], ["Moeda", "Roma"], ["Elmo", "Grécia"],
      ["Urna", "Egito"], ["Taça", "Pérsia"], ["Colar", "Roma"], ["Papiro", "Egito"], ["Espelho", "Grécia"]],
    monta: function (ws) { ws.getRange("B4:C4").values = [["PEÇA", "SALA"]]; ws.getRange("B5:C16").values = this.dados; },
    confere: async function (ws, ctx) {
      var linhas = []; for (var i = 0; i < 12; i++) { var x = ws.getRange((5 + i) + ":" + (5 + i)); x.load("rowHidden"); linhas.push(x); }
      var r = lerRange(ws, "C5:C16"); await ctx.sync();
      return linhas.every(function (x, i) { return x.rowHidden === (r.values[i][0] !== "Egito"); }); } }
];

// desloca endereços A1 ("B5:C16", "5:5") para o bloco da mágica atual
function desloca(a, off) {
  return String(a).replace(/([A-Z]+)(\d+)/g, function (m, col, lin) { return col + (+lin + off); })
    .replace(/^(\d+):(\d+)$/, function (m, x, y) { return (+x + off) + ":" + (+y + off); });
}
function bloco(ws, off) { return { getRange: function (a) { return ws.getRange(desloca(a, off)); } }; }
// desloca os endereços citados nos textos (B5:B24, E5...); a coluna F fica de fora por causa da tecla F5
function dTxt(t, off) { return String(t).replace(/\b([B-EG])(\d+)\b/g, function (m, c, l) { return c + (+l + off); }); }

function comando(c) {
  var k = 0, est = 0, t0 = performance.now(), acertou = false, tSua = 0;
  var prox = 4, off = 0, criada = false; // a aba COMANDO cresce de cima para baixo: um bloco por mágica
  function offDe(M) { return prox + M.passos.length; }
  function mostra() {
    PALCO.paraTudo(); relogio(t0);
    var M = MAGICAS[k];
    R.innerHTML = topoEtapa("MÁGICA <span>OU TRUQUE?</span>", true) +
      '<div class="trilha">' + MAGICAS.map(function (x, i) { return '<i class="' + (i < k ? "feito" : i === k ? "atual" : "") + '"></i>'; }).join("") + "</div>" +
      '<div class="caixa obst entra"><div class="etiq">Mágica ' + (k + 1) + " de " + MAGICAS.length + '</div><div class="tarefa">' + esc(M.t) + "</div>" +
      '<div class="antesdepois"><div><small>ANTES</small>' + PALCO.tabelaHTML(M.antes, true) + '</div><div class="seta">➜</div><div><small>DEPOIS</small>' +
      PALCO.tabelaHTML(M.depois, true) + "</div></div>" +
      '<div id="zona"><div class="dica">Como foi feito? Escolha antes de ver o truque:</div><div class="opcoes">' +
      M.ops.map(function (o, i) { return '<button class="sec op" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div></div>" +
      '<div class="estrelas" id="est"></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button class="sec" id="btPula">PULAR ▶</button></div>';
    PALCO.ligaSair();
    document.getElementById("subt").textContent = "⭐ " + est + " de " + MAGICAS.length * 3;
    document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btPula").onclick = avanca;
    R.querySelectorAll(".op").forEach(function (b) {
      b.onclick = function () {
        acertou = +b.dataset.i === M.certa;
        R.querySelectorAll(".op").forEach(function (x) { x.disabled = true; if (+x.dataset.i === M.certa) x.classList.add("certo"); });
        if (!acertou) b.classList.add("errado");
        PALCO.som(acertou ? "ok" : "erro");
        revela(M);
      };
    });
  }
  function revela(M) {
    var z = document.getElementById("zona");
    z.insertAdjacentHTML("beforeend", '<div class="entra" style="margin-top:12px"><div class="etiq">' + (acertou ? "Acertou! É truque:" : "Era truque:") + '</div>' +
      '<div class="teclas" id="tec"></div><ol class="passos">' + M.passos.map(function (p) { return "<li>" + esc(dTxt(p, offDe(M))) + "</li>"; }).join("") + "</ol>" +
      '<div class="linha"><button id="btSua">SUA VEZ ▶ fazer na planilha</button></div></div>');
    PALCO.teclas(document.getElementById("tec"), M.keys, 0);
    document.getElementById("btSua").onclick = function () { suaVez(M); };
  }
  async function suaVez(M) {
    try {
      if (!criada) { await PALCO.aba("COMANDO"); criada = true; prox = 4; }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("COMANDO"); await ctx.sync(); if (v.isNullObject) { ctx.workbook.worksheets.add("COMANDO"); prox = 4; await ctx.sync(); } });
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("COMANDO");
        ws.activate();
        if (prox === 4) {
          var t = ws.getRange("B2"); t.values = [["MÁGICA OU TRUQUE · seu resumo de comandos"]];
          t.format.font.bold = true; t.format.font.size = 16; t.format.font.color = "#A0442F";
          ws.getRange("B:G").format.columnWidth = 95;
        }
        var base = prox, P = M.passos.length; off = offDe(M);
        var tit = ws.getRange("B" + base + ":G" + base);
        tit.values = [["MÁGICA " + (k + 1) + " · " + M.t, "", "", "", "", ""]];
        tit.format.fill.color = "#001838"; tit.format.font.color = "#FFFFFF"; tit.format.font.bold = true;
        ws.getRange("B" + (base + 1)).values = [["TAREFA: " + dTxt(M.tarefa, off)]];
        ws.getRange("B" + (base + 1)).format.font.color = "#A0442F"; ws.getRange("B" + (base + 1)).format.font.bold = true;
        ws.getRange("B" + (base + 2)).values = [["TECLAS: " + M.keys.join(" + ")]];
        ws.getRange("B" + (base + 2)).format.font.italic = true;
        ws.getRange("B" + (base + 3) + ":B" + (base + 2 + P)).values = M.passos.map(function (p, i) { return [(i + 1) + ". " + dTxt(p, off)]; });
        ws.getRange("B" + (base + 3) + ":B" + (base + 2 + P)).format.font.color = "#4F6228";
        // tabela começa depois de uma linha em branco (para Classificar/Filtro/Remover duplicatas acharem só ela)
        M.base = base;
        var W = bloco(ws, off);
        M.monta(W);
        var cab = W.getRange("B4:G4"); cab.format.font.bold = true;
        prox = M.fim + off + 3;
        W.getRange("B4").select();
        await ctx.sync();
      });
    } catch (e) { alertaErro(e); return; }
    var z = document.getElementById("zona");
    z.innerHTML = '<div class="etiq">Sua vez</div><div class="tarefa" style="font-size:16px">' + esc(dTxt(M.tarefa, off)) + '</div><div class="teclas" id="tec"></div>' +
      '<div class="dica">Na aba COMANDO, o bloco da mágica ' + (k + 1) + ' foi montado embaixo dos anteriores, com o passo a passo. Faça lá; eu confiro sozinho. No fim, a aba vira o seu resumo de comandos.</div>';
    PALCO.teclas(document.getElementById("tec"), M.keys, 1);
    tSua = performance.now();
    var feito = false;
    PALCO.vigia(async function () {
      if (feito) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("COMANDO");
        if (await M.confere.call(M, bloco(ws, off), ctx)) {
          feito = true;
          var tt = ws.getRange("B" + M.base + ":G" + M.base);
          tt.format.fill.color = "#2E9E5B"; ws.getRange("G" + M.base).values = [["✔ FEITO"]];
          await ctx.sync();
          var e = 1 + (acertou ? 1 : 0) + (performance.now() - tSua < 60000 ? 1 : 0);
          est += e; PALCO.som("ok");
          PALCO.celebra(document.getElementById("est"), "⭐".repeat(e), 900);
          setTimeout(avanca, 1100);
        }
      });
    }, 700);
  }
  function alertaErro(e) { var z = document.getElementById("zona"); if (z) z.insertAdjacentHTML("beforeend", '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"); }
  async function fim() {
    PALCO.paraTudo(); PALCO.som("fim"); apagaPonto();
    var tempo = (performance.now() - t0) / 1000;
    R.innerHTML = PALCO.topo("MÁGICAS <span>REVELADAS</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + fmt(tempo * 1000) +
      '</b><small>TEMPO</small></div><div><b>' + est + "/" + MAGICAS.length * 3 + '</b><small>ESTRELAS</small></div><div><b>10/10</b><small>MÁGICAS</small></div></div>' +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    var ok = await PALCO.registra(c, "comando", { concluida: true, estrelas: est, tempo_s: Math.round(tempo), detalhes: {} });
    document.getElementById("m").textContent = (ok ? "Gravado! Agora a rodada 2 do Humano x Alça está liberada." : "Guardado para enviar depois.") + " Sua aba COMANDO virou um resumo dos 10 comandos: salve a pasta para consultar depois.";
  }
  // ponto de parada: quem sai no meio continua de onde parou
  var CH = "palco_cmd_" + PALCO.S.usuario;
  function salvaPonto() { try { localStorage.setItem(CH, JSON.stringify({ k: k, est: est, prox: prox })); } catch (e) {} }
  function apagaPonto() { try { localStorage.removeItem(CH); } catch (e) {} }
  function avanca() { k++; salvaPonto(); if (k < MAGICAS.length) mostra(); else fim(); }
  var ck = null; try { ck = JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) {}
  if (ck && ck.k > 0 && ck.k < MAGICAS.length) {
    R.innerHTML = PALCO.topo("MÁGICA <span>OU TRUQUE?</span>") + '<div class="caixa entra"><div class="etiq">Você parou na mágica ' + (ck.k + 1) + ' de ' + MAGICAS.length + '</div>' +
      '<div class="tarefa" style="font-size:16px">⭐ ' + ck.est + ' estrelas até aqui. Quer continuar de onde parou?</div>' +
      '<div class="dica" style="margin-top:8px">Continuar mantém a aba COMANDO com os blocos já feitos. Recomeçar apaga a aba e volta para a mágica 1.</div>' +
      '<div class="linha"><button id="btCont">CONTINUAR ▶</button><button class="sec" id="btZero">RECOMEÇAR</button></div></div>' +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btCont").onclick = function () { k = ck.k; est = ck.est; prox = ck.prox; criada = true; mostra(); };
    document.getElementById("btZero").onclick = function () { apagaPonto(); mostra(); };
  } else mostra();
}

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Qual comando de hoje você mais vai usar no dia a dia? Por quê?", "Em que momento você precisou PENSAR antes de usar um comando?",
    "Por que a ordem das operações mudou o resultado no TESSELAS?", "O que você ainda quer treinar mais?"];
  var h = PALCO.topo("REFLEXÃO") + '<div class="caixa entra">';
  perg.forEach(function (p, i) { h += "<label>" + esc(p) + '</label><textarea id="r' + i + '"></textarea>'; });
  h += '<div class="linha"><button id="btOk">ENVIAR</button><button class="sec" id="btV">VOLTAR</button></div><div id="m" class="msg" style="display:none"></div></div>';
  R.innerHTML = h; PALCO.ligaSair();
  document.getElementById("btV").onclick = PALCO.voltar;
  document.getElementById("btOk").onclick = async function () {
    var resp = perg.map(function (p, i) { return document.getElementById("r" + i).value.trim(); });
    var m = document.getElementById("m"); m.style.display = "";
    if (resp.some(function (x) { return x.length < 5; })) { m.className = "msg erro"; m.textContent = "Responda todas as perguntas com pelo menos uma frase."; return; }
    m.className = "msg"; m.textContent = "Enviando...";
    var ok = await PALCO.registra(c, "reflexao", { concluida: true, estrelas: 0, tempo_s: 0, detalhes: { respostas: resp } });
    m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Reflexão enviada. Bom trabalho hoje!" : "Guardada para enviar depois.";
    setTimeout(PALCO.voltar, 1300);
  };
}

// a Pista Ninja mora em outro arquivo (e03_pista.js), carregado só quando o aluno entra nela
var pistaFn = null;
function abrePista(c) {
  if (pistaFn) { pistaFn(c); return; }
  R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="msg">Carregando a pista...</div>';
  fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/e03_pista.js?v=" + Date.now()).then(function (r) { return r.text(); })
    .then(function (js) { pistaFn = new Function("PALCO", js)(PALCO); pistaFn(c); })
    .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar a pista: ' + esc(e.message) + "</div>"; });
}

// o Desafio TESSELAS também mora em arquivo próprio (e03_tesselas.js)
var tessFn = null;
function abreTesselas(c) {
  if (tessFn) { tessFn(c); return; }
  R.innerHTML = PALCO.topo("TESSELAS") + '<div class="msg">Abrindo o museu...</div>';
  fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/e03_tesselas.js?v=" + Date.now()).then(function (r) { return r.text(); })
    .then(function (js) { tessFn = new Function("PALCO", js)(PALCO); tessFn(c); })
    .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui abrir o desafio: ' + esc(e.message) + "</div>"; });
}

PALCO.modulos[3] = {
  etapas: [
    { id: "aquec1", ic: "⏱️", t: "Aquecimento · Humano x Alça (rodada 1)", d: "69 itens à mão, contra o relógio", min: 15, abrir: function (c) { rodada(c, "aquec1", 1); } },
    { id: "comando", ic: "🎩", t: "Mágica ou Truque?", d: "10 mágicas: adivinhe, veja o truque e faça você", min: 35, abrir: comando },
    { id: "aquec2", ic: "⚡", t: "Humano x Alça (rodada 2)", d: "A mesma tarefa, agora com os truques", min: 5, abrir: function (c) { rodada(c, "aquec2", 2); } },
    { id: "pista", ic: "🥷", t: "Pista Ninja", d: "24 obstáculos, 3 por comando", min: 45, abrir: abrePista },
    { id: "tesselas", ic: "🧩", t: "Desafio TESSELAS", d: "7 salas do museu para restaurar", min: 70, abrir: abreTesselas },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
