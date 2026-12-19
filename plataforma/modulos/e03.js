// PALCO EXCEL · Encontro 03 · Preenchimento, colar especial, classificação e filtro
// Etapas: Aquecimento (rodada 1) · Deixe o Excel trabalhar (10 comandos no modo fantasma) · Aquecimento (rodada 2) · Pista Ninja · TESSELAS · Reflexão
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

// ======================================================================= DEIXE O EXCEL TRABALHAR (10 comandos)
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
    keys: ["Ctrl", "C", "·", "Ctrl", "Alt", "V", "Transpor"],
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
    keys: ["Ctrl", "C", "·", "Ctrl", "Alt", "V", "Valores"],
    passos: ["Selecione D5:D12 (as fórmulas) e copie.", "Sem mudar a seleção: Ctrl+Alt+V > VALORES > OK.", "Clique numa célula: a barra de fórmulas mostra só o número."],
    tarefa: "Transforme a coluna TOTAL (D5:D12) em valores: troque as fórmulas pelos resultados, no mesmo lugar.",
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
    confere: async function (ws, ctx) { var r = lerRange(ws, "B5:C16"); await ctx.sync(); // código E peça: remover só da coluna B desalinharia a tabela
      var certo = {}; this.lista.forEach(function (l) { certo[l[0]] = l[1]; });
      var v = r.values.slice(0, 8), resto = r.values.slice(8);
      return v.every(function (l) { return l[0] !== "" && certo[l[0]] === l[1]; }) && new Set(v.map(function (l) { return String(l[0]); })).size === 8 && resto.every(function (l) { return l[0] === "" && l[1] === ""; }); } },
  { fim: 16, t: "SÓ O QUE INTERESSA", antes: [["PEÇA", "SALA"], ["Ânfora", "Egito"], ["Busto", "Roma"], ["Máscara", "Egito"]], depois: [["PEÇA", "SALA"], ["Ânfora", "Egito"], ["Máscara", "Egito"]],
    ops: ["Apagou as outras linhas", "Filtro (Ctrl+Shift+L)", "Ocultou as linhas uma por uma"], certa: 1,
    keys: ["Ctrl", "Shift", "L", "·", "Alt", "↓"],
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

// ------------------------------------------------------------------ MODO FANTASMA (motor.js): o PALCO faz cada comando na planilha real, desfaz e passa a vez
function S(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
function poe(a, v, sel) { return async function (H) { H.r(a).values = v; H.r(sel || a).select(); }; }
function forma(a, f, sel) { return async function (H) { H.r(a).formulas = f.map(function (l) { return l.map(function (x) { return typeof x === "string" && x.charAt(0) === "=" ? PALCO.motor.u.desloca(x, H.off) : x; }); }); H.r(sel || a).select(); }; }
// as mágicas deste encontro passam a usar o motor: o bloco chega com o desloca daqui
function noMotor(lista, demos) {
  lista.forEach(function (m, i) {
    var mo = m.monta, co = m.confere; m.demo = demos[i];
    m.monta = async function (H) { mo.call(m, bloco(H.ws, H.off)); };
    m.confere = function (H, ctx) { return co.call(m, bloco(H.ws, H.off), ctx); };
  });
}
function comando(c) {
  if (PALCO.motor) return PALCO.motor.comando(c, CMD);
  R.innerHTML = PALCO.topo(CMD.titulo) + '<div class="msg">Carregando...</div>';
  fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
    .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.motor.comando(c, CMD); })
    .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
}
function uteis(n) { var v = [], d = PALCO.serial(2026, 12, 1); while (v.length < n) { var w = new Date(Date.UTC(1899, 11, 30) + d * 86400000).getUTCDay(); if (w !== 0 && w !== 6) v.push([d]); d++; } return v; }
var M3 = MAGICAS;
var DEMOS = [
  [S(["2"], "B5 já tem o 1. Digita 2 em B6: agora o Excel entende o passo.", poe("B6", [[2]], "B5:B6"), 1600),
   S(["Duplo clique na alça"], "Duplo clique no quadradinho do canto: a alça desce até onde a coluna NOME tem dados.", poe("B5:B34", Array.from({ length: 30 }, function (x, i) { return [i + 1]; }), "B5:B34"), 2400)],
  [S([], "Seleciona B5:B24, com a primeira data já em B5.", vai("B5:B24"), 1300),
   S(["Página Inicial", "Preencher", "Série"], "Página Inicial > Preencher > Série.", vai("B5:B24"), 1500),
   S(["Dia da semana"], "Unidade de data: DIA DA SEMANA > OK. Sábados e domingos ficam de fora.", poe("B5:B24", uteis(20)), 2400)],
  [S([], "seg em B5.", vai("B5"), 1000),
   S(["Arrastar a alça"], "Arrasta a alça até B18: o Excel conhece a lista dos dias e continua sozinho.", poe("B5:B18", Array.from({ length: 14 }, function (x, i) { return [["seg", "ter", "qua", "qui", "sex", "sáb", "dom"][i % 7]]; })), 2400)],
  [S(["Ctrl", "C"], "Seleciona a tabela deitada B4:G5 e copia.", vai("B4:G5"), 1400),
   S([], "Clica em B8, onde a tabela em pé vai começar.", vai("B8"), 1100),
   S(["Ctrl", "Alt", "V", "Transpor"], "Ctrl+Alt+V > TRANSPOR: linhas viram colunas.", poe("B8:C13", [["DIA", "ABRE"], ["seg", 9], ["ter", 9], ["qua", 10], ["qui", 9], ["sex", 13]]), 2400)],
  [S(["1,1", "Ctrl", "C"], "Digita 1,1 numa célula vazia (E5) e copia.", poe("E5", [[1.1]]), 1500),
   S([], "Seleciona os 8 preços.", vai("B5:B12"), 1100),
   S(["Ctrl", "Alt", "V", "Multiplicar"], "Ctrl+Alt+V > MULTIPLICAR: cada preço foi multiplicado por 1,1. Nenhuma fórmula.", poe("B5:B12", M3[4].precos.map(function (p) { return [Math.round(p * 110) / 100]; })), 2200),
   S(["Delete"], "Apaga o 1,1: ele já fez o serviço.", async function (H) { H.r("E5").clear("Contents"); H.r("B5:B12").select(); }, 1500)],
  [S(["Ctrl", "C"], "Seleciona as fórmulas do TOTAL e copia.", vai("D5:D12"), 1400),
   S(["Ctrl", "Alt", "V", "Valores"], "No mesmo lugar: Ctrl+Alt+V > VALORES. A barra de fórmulas agora mostra só o número.", poe("D5:D12", Array.from({ length: 8 }, function (x, i) { return [(i + 2) * (i + 1) * 5]; }), "D5"), 2400)],
  [S([], "Seleciona a coluna SALA.", vai("B5:B16"), 1100),
   S(["F5", "Especial", "Vazios"], "F5 > Especial > VAZIOS: só os buracos ficam selecionados.", async function (H) { H.ws.getRanges(["B6", "B7", "B9", "B11", "B12", "B13", "B15", "B16"].map(function (a) { return PALCO.motor.u.desloca(a, H.off); }).join(",")).select(); }, 2000),
   S(["=", "↑", "Ctrl", "Enter"], "Digita = e seta ↑, e Ctrl+Enter: cada buraco copia a sala de cima.", async function (H) { [6, 7, 9, 11, 12, 13, 15, 16].forEach(function (l) { H.r("B" + l).formulas = [["=B" + H.linha(l - 1)]]; }); }, 2400)],
  [S([], "Clica dentro da tabela.", vai("B5"), 1000),
   S(["Dados", "Classificar"], "Dados > Classificar: 1º nível SETOR (A a Z); Adicionar Nível: IDADE (do maior para o menor).", async function (H) { H.r("B5:D14").sort.apply([{ key: 1, ascending: true }, { key: 2, ascending: false }]); H.r("B4:D14").select(); }, 2600)],
  [S([], "Clica dentro da tabela.", vai("B5"), 1000),
   S(["Dados", "Remover Duplicatas"], "Dados > Remover Duplicatas > OK: 4 repetidos saíram, 8 ficaram.", async function (H) {
     var u = [], vis = {}; M3[8].lista.forEach(function (l) { if (!vis[l[0]]) { vis[l[0]] = 1; u.push(l); } });
     H.r("B5:C12").values = u; H.r("B13:C16").clear("Contents"); H.r("B4:C12").select(); }, 2600)],
  [S(["Ctrl", "Shift", "L"], "Ctrl+Shift+L: as setinhas do filtro aparecem no cabeçalho.", async function (H) { H.ws.autoFilter.apply(H.r("B4:C16")); H.r("C4").select(); }, 1800),
   S(["Alt", "↓", "Egito"], "Alt+↓ na SALA, só Egito marcado: as outras linhas ficam escondidas, não apagadas.", async function (H) { H.ws.autoFilter.apply(H.r("B4:C16"), 1, { filterOn: "Values", values: ["Egito"] }); }, 2600)]
];
noMotor(MAGICAS, DEMOS);
var CMD = { cod: 3, aba: "COMANDO", titulo: "DEIXE O EXCEL <span>TRABALHAR</span>", resumo: "DEIXE O EXCEL TRABALHAR · seu resumo de comandos", magicas: MAGICAS, proxima: "o Humano x Alça (rodada 2)", dTxt: dTxt };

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
    { id: "comando", ic: "🎩", t: "Deixe o Excel trabalhar", d: "10 mágicas: o PALCO faz na sua planilha, desfaz e você repete (alça, séries, transpor, Colar Especial, vazios, classificar, duplicatas e filtro)", min: 35, abrir: comando },
    { id: "aquec2", ic: "⚡", t: "Humano x Alça (rodada 2)", d: "A mesma tarefa, agora com os truques", min: 5, abrir: function (c) { rodada(c, "aquec2", 2); } },
    { id: "pista", ic: "🥷", t: "Pista Ninja", d: "24 obstáculos, 3 por comando", min: 45, abrir: abrePista },
    { id: "tesselas", ic: "🧩", t: "Desafio TESSELAS", d: "7 salas do museu para restaurar", min: 70, abrir: abreTesselas },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
