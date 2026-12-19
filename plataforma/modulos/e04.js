// PALCO EXCEL · Encontro 04 · Formatação de células e formatos numéricos
// Etapas: Dedo Rápido (rodada 1) · Valor x Aparência (10 mágicas) · Dedo Rápido (rodada 2) · Pista Ninja · Reproduza o Layout · Reflexão
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function num(v) { return typeof v === "number" ? v : (v === "" || v == null ? NaN : Number(String(v).replace(",", "."))); }
function topoEtapa(t, rel) {
  return PALCO.topo(t) + (rel ? '<div class="topo"><div class="sub" style="margin:0" id="subt"></div><div class="relogio" id="rel">00:00.0</div></div>' : "");
}
function relogio(t0) { return PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100); }

// ======================================================================= AQUECIMENTO · DEDO RÁPIDO
// 12 células para formatar; o painel confere cada uma ao vivo (formato, fonte, preenchimento, quebra de texto)
function sp(t) { return String(t == null ? "" : t).replace(/\s/g, " "); }
var DEDO = [
  ["Deixe em NEGRITO", "NEGRITO", ["Ctrl", "N"], function (x) { return x.f.bold === true; }],
  ["Deixe em ITÁLICO", "ITÁLICO", ["Ctrl", "I"], function (x) { return x.f.italic === true; }],
  ["SUBLINHE", "SUBLINHADO", ["Ctrl", "S"], function (x) { return x.f.underline && x.f.underline !== "None"; }],
  ["TACHE (risco no meio)", "TACHADO", ["Ctrl", "5"], function (x) { return x.f.strikethrough === true; }],
  ["Mostre em MOEDA", 1234.5, ["Ctrl", "Shift", "$"], function (x) { return /R\$/.test(x.t); }],
  ["Mostre em PORCENTAGEM", 0.25, ["Ctrl", "Shift", "%"], function (x) { return /25\s?%/.test(x.t); }],
  ["Mostre como DATA", 46357, ["Ctrl", "Shift", "#"], function (x) { return /[\/\-]/.test(x.t) && x.t.indexOf("46357") < 0; }],
  ["Separador de MILHAR", 1234567, ["Ctrl", "Shift", "!"], function (x) { return /1\.234\.567/.test(x.t); }],
  ["Mostre como HORA", 0.75, ["Ctrl", "Shift", "@"], function (x) { return /18:00|6:00/.test(x.t); }],
  ["Volte para GERAL (virou data por engano)", 45000, ["Ctrl", "Shift", "~"], function (x) { return sp(x.t).trim() === "45000"; }],
  ["QUEBRE o texto em várias linhas", "Este texto é comprido demais para caber na célula", ["Página Inicial", "Quebrar Texto"], function (x) { return x.w === true; }],
  ["PINTE o fundo (qualquer cor)", "PINTE-ME", ["Página Inicial", "Cor de Preenchimento"], function (x) { return x.fill && String(x.fill).toUpperCase() !== "#FFFFFF"; }]];
function rodada(c, id, n) {
  var CR1 = "palco_r1e04_" + PALCO.S.usuario, t1 = null;
  try { t1 = +localStorage.getItem(CR1) || null; } catch (e) {}
  t1 = t1 || +(PALCO.S.prog[c + "/aquec1"] || {}).tempo_s || null;
  var regra = n === 1 ? "Formate as 12 células da coluna D. As teclas estão no painel: decore enquanto faz!" : "Agora sem cola: as teclas sumiram. Quantas vezes mais rápido você ficou?";
  R.innerHTML = topoEtapa("DEDO <span>RÁPIDO " + n + "</span>", true) +
    '<div class="caixa entra"><div class="etiq">Rodada ' + n + (n === 2 && t1 ? " · sua rodada 1: " + fmt(t1 * 1000) : "") + '</div><div class="tarefa" style="font-size:15px">' + esc(regra) + "</div>" +
    '<div id="lista" style="margin-top:8px"></div><div class="estrelas" id="est"></div></div>' +
    '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btP" style="display:none">PARAR</button><button class="sec" id="btV">VOLTAR</button></div>' +
    '<div class="msg" id="m">A aba AQUECIMENTO E04 será criada com as 12 células.</div>';
  PALCO.ligaSair();
  document.getElementById("lista").innerHTML = DEDO.map(function (d, i) {
    return '<div style="display:flex;gap:8px;align-items:center;font-size:12px;margin:4px 0"><b id="ok' + i + '" style="width:18px">⬜</b><span style="flex:1">' + (i + 1) + ". " + esc(d[0]) +
      '</span><span style="color:var(--ouro);font-weight:700">' + (n === 1 ? esc(d[2].join(" + ")) : "? + ?") + "</span></div>";
  }).join("");
  document.getElementById("btV").onclick = PALCO.voltar;
  var t0 = 0, acabou = false, ult = 0;
  async function fim(completo, certos) {
    if (acabou) return; acabou = true; PALCO.paraTudo();
    var tempo = (performance.now() - t0) / 1000, est = 1;
    if (n === 2 && t1 && completo) { var x = t1 / tempo; est = x >= 3 ? 3 : x >= 1.8 ? 2 : 1; }
    if (n === 1 && completo) est = tempo < 150 ? 3 : tempo < 300 ? 2 : 1;
    PALCO.som("fim");
    var m = document.getElementById("m"); m.className = "msg ok";
    m.textContent = (completo ? "Completo em " + fmt(tempo * 1000) + "." : "Parado com " + certos + " de 12.") + " Gravando...";
    document.getElementById("btP").style.display = "none";
    var ok = await PALCO.registra(c, id, { concluida: true, estrelas: est, tempo_s: Math.round(tempo * 10) / 10, detalhes: { completo: completo, certos: certos } });
    m.textContent = m.textContent.replace("Gravando...", ok ? "Gravado! ⭐ " + est : "Guardado para enviar depois.");
    if (n === 1) { try { localStorage.setItem(CR1, String(tempo)); } catch (e) {} }
    var cx = R.querySelector(".caixa");
    if (cx) cx.insertAdjacentHTML("beforeend", '<div class="placar entra" style="margin-top:12px">' +
      (n === 2 ? '<div><b>' + (t1 ? fmt(t1 * 1000) : "--") + '</b><small>RODADA 1 · COM COLA</small></div><div><b>' + fmt(tempo * 1000) + '</b><small>RODADA 2 · DE CABEÇA</small></div><div><b>' +
        (t1 ? (t1 / tempo).toFixed(1).replace(".", ",") + "×" : "?") + '</b><small>MAIS RÁPIDO</small></div>'
      : '<div><b>' + fmt(tempo * 1000) + '</b><small>SEU TEMPO</small></div><div><b>' + certos + '/12</b><small>CÉLULAS</small></div><div><b>' + "⭐".repeat(est) + '</b><small>ESTRELAS</small></div>') + "</div>");
  }
  document.getElementById("btC").onclick = async function () {
    try {
      await PALCO.aba("AQUECIMENTO E04");
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("AQUECIMENTO E04");
        ws.showGridlines = false;
        ws.getRange("B2").values = [["⚡ DEDO RÁPIDO · rodada " + n]]; ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
        var cab = ws.getRange("B4:D4"); cab.values = [["Nº", "ORDEM", "FORMATE ESTA CÉLULA"]];
        cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true;
        ws.getRange("B5:C16").values = DEDO.map(function (d, i) { return [i + 1, d[0]]; });
        ws.getRange("D5:D16").values = DEDO.map(function (d) { return [d[1]]; });
        ws.getRange("D14").numberFormat = [["dd/mm/yyyy"]];
        ws.getRange("B:B").format.columnWidth = 30; ws.getRange("C:C").format.columnWidth = 260; ws.getRange("D:D").format.columnWidth = 170;
        ws.getRange("5:16").format.rowHeight = 22; ws.getRange("C5:D16").format.verticalAlignment = "Center";
        var g = ws.getRange("B4:D16");
        ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
        ws.getRange("D5").select();
        await ctx.sync();
      });
    } catch (e) { var m0 = document.getElementById("m"); m0.className = "msg erro"; m0.textContent = "Erro no Excel: " + e.message; return; }
    document.getElementById("btC").style.display = "none"; document.getElementById("btP").style.display = "";
    document.getElementById("m").textContent = "Valendo! Cada célula certa ganha ✅.";
    t0 = performance.now(); relogio(t0);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("AQUECIMENTO E04"), cs = [];
        for (var i = 0; i < 12; i++) {
          var r = ws.getRange("D" + (5 + i)); r.load("text"); r.format.load("wrapText"); r.format.font.load("bold,italic,underline,strikethrough"); r.format.fill.load("color");
          cs.push(r);
        }
        await ctx.sync();
        var tot = 0;
        cs.forEach(function (r, i) {
          var x = { t: sp(r.text[0][0]), f: r.format.font, w: r.format.wrapText, fill: r.format.fill.color }, ok = !!DEDO[i][3](x);
          if (ok) tot++;
          var el = document.getElementById("ok" + i); if (el) el.textContent = ok ? "✅" : "⬜";
        });
        ult = tot;
        if (tot === 12) fim(true, 12);
      });
    }, 700);
  };
  document.getElementById("btP").onclick = function () { fim(false, ult); };
}

// ======================================================================= MÁGICA OU TRUQUE?
var NOMES = ["Ana", "Bruno", "Caio", "Duda", "Edu", "Fábio", "Gabi", "Hugo", "Iara", "João", "Kaique", "Lara", "Mário", "Nina", "Otávio", "Paula", "Quésia",
  "Rafa", "Sofia", "Téo", "Ugo", "Vivi", "Wesley", "Xande", "Yara", "Zeca", "Alice", "Bento", "Cecília", "Davi"];
function lerRange(ws, end) { return ws.getRange(end).load("values,formulas"); }
// lê texto exibido + valores + formatos de um intervalo (para conferir APARÊNCIA sem mexer no VALOR)
async function lerT(W, ctx, a) { var r = W.getRange(a).load("text,values,numberFormat"); await ctx.sync(); return r; }
function textos(r) { return r.text.map(function (l) { return sp(l[0]).trim(); }); }
function numeros(r) { return r.values.every(function (l) { return typeof l[0] === "number"; }); }
var MAGICAS = [
  { fim: 10, t: "O PREÇO QUE GANHOU CIFRÃO", antes: [["PREÇO"], ["1234,5"], ["89,9"]], depois: [["PREÇO"], ["R$ 1.234,50"], ["R$ 89,90"]],
    ops: ["Digitou R$ na frente de cada um", "Formato Moeda (Ctrl+Shift+$)", "Fórmula com o texto R$"], certa: 1,
    keys: ["Ctrl", "Shift", "$"], passos: ["Selecione C5:C10.", "Ctrl+Shift+$ (ou Página Inicial > Formato de Número > Moeda).", "Clique numa célula: a barra de fórmulas continua mostrando o número puro. Mudou a APARÊNCIA, não o VALOR."],
    tarefa: "Mostre os PREÇOS (C5:C10) em Moeda, sem digitar R$.",
    monta: function (ws) { ws.getRange("B4:C4").values = [["PEÇA", "PREÇO"]]; ws.getRange("B5:C10").values = [["Rolamento", 1234.5], ["Retentor", 89.9], ["Correia", 45], ["Graxa", 193.14], ["Filtro", 146.46], ["Mangueira", 2430]]; },
    confere: async function (W, ctx) { var r = await lerT(W, ctx, "C5:C10"); return numeros(r) && textos(r).every(function (t) { return /R\$/.test(t); }); } },
  { fim: 10, t: "O DESCONTO COM UMA CASA", antes: [["DESCONTO"], ["0,1234"]], depois: [["DESCONTO"], ["12,3%"]],
    ops: ["Multiplicou por 100 e digitou %", "Porcentagem + Aumentar Casas Decimais", "Arredondou com fórmula"], certa: 1,
    keys: ["Ctrl", "Shift", "%", "Aumentar Casas Decimais"], passos: ["Selecione C5:C10 e aperte Ctrl+Shift+% (vira 12%).", "Página Inicial > Aumentar Casas Decimais uma vez (vira 12,3%).", "O valor guardado continua 0,1234: o formato só ARREDONDA o que você vê."],
    tarefa: "Mostre os DESCONTOS (C5:C10) em porcentagem com UMA casa decimal.",
    monta: function (ws) { ws.getRange("B4:C4").values = [["CLIENTE", "DESCONTO"]]; ws.getRange("B5:C10").values = [["Ana", 0.1234], ["Bruno", 0.05], ["Caio", 0.0875], ["Duda", 0.2], ["Edu", 0.1567], ["Gabi", 0.0333]]; },
    confere: async function (W, ctx) { var r = await lerT(W, ctx, "C5:C10"); return numeros(r) && textos(r).every(function (t) { return /^\d+,\d\s?%$/.test(t); }); } },
  { fim: 9, t: "A DATA QUE FICOU POR EXTENSO", antes: [["ENTREGA"], ["30/11/2026"]], depois: [["ENTREGA"], ["segunda-feira, 30 de novembro de 2026"]],
    ops: ["Digitou o texto inteiro", "Formato de Número > Data Completa", "Função TEXTO"], certa: 1,
    keys: ["Formato de Número", "Data Completa"], passos: ["Selecione C5:C9.", "Página Inicial > caixa Formato de Número > Data Completa.", "Coluna estreita mostra ####: dê duplo clique na divisa da coluna para autoajustar."],
    tarefa: "Mostre as datas de ENTREGA (C5:C9) por extenso (Data Completa).",
    monta: function (ws) { ws.getRange("B4:C4").values = [["PEDIDO", "ENTREGA"]]; ws.getRange("B5:C9").values = [[101, 46356], [102, 46360], [103, 46367], [104, 46371], [105, 46380]]; ws.getRange("C5:C9").numberFormat = Array(5).fill(["dd/mm/yyyy"]); },
    confere: async function (W, ctx) { var r = await lerT(W, ctx, "C5:C9"); return numeros(r) && textos(r).every(function (t) { return / de /.test(t); }); } },
  { fim: 9, t: "O CEP QUE RECUPEROU O ZERO", antes: [["CEP"], ["8674000"]], depois: [["CEP"], ["08674-000"]],
    ops: ["Digitou como texto com apóstrofo", "Formato Personalizado 00000-000", "Formato Especial de telefone"], certa: 1,
    keys: ["Ctrl", "1", "Personalizado", "00000-000"], passos: ["Selecione C5:C9 e abra Ctrl+1 > Número.", "Categoria Personalizado. Em Tipo, digite 00000-000 > OK.", "Cada 0 do formato é um algarismo OBRIGATÓRIO: se faltar, o Excel completa com zero."],
    tarefa: "Mostre os CEPs (C5:C9) no padrão 00000-000.",
    ceps: [8674000, 1310100, 6455000, 13087530, 8780911],
    monta: function (ws) { ws.getRange("B4:C4").values = [["FORNECEDOR", "CEP"]]; ws.getRange("B5:C9").values = this.ceps.map(function (x, i) { return ["Fornecedor " + (i + 1), x]; }); },
    confere: async function (W, ctx) { var r = await lerT(W, ctx, "C5:C9"), C = this.ceps; return numeros(r) && textos(r).every(function (t, i) { var s = String(C[i]).padStart(8, "0"); return t === s.slice(0, 5) + "-" + s.slice(5); }); } },
  { fim: 10, t: "O SALDO QUE FICOU VERMELHO", antes: [["SALDO"], ["-350"], ["120"]], depois: [["SALDO"], ["-350,00 (vermelho)"], ["120,00"]],
    ops: ["Pintou a fonte de cada negativo", "Formato Número com negativos em vermelho", "Formatação condicional"], certa: 1,
    keys: ["Ctrl", "1", "Número", "-1.234,10 vermelho"], passos: ["Selecione C5:C10 e abra Ctrl+1 > Número > categoria Número.", "Marque Usar separador de 1000 e escolha, em Números negativos, o vermelho.", "Se amanhã o saldo mudar de sinal, a cor muda sozinha: a regra está no FORMATO."],
    tarefa: "Faça os SALDOS (C5:C10) negativos aparecerem em vermelho, pelo formato de número.",
    monta: function (ws) { ws.getRange("B4:C4").values = [["CONTA", "SALDO"]]; ws.getRange("B5:C10").values = [["Caixa", -350], ["Banco", 120], ["Cartão", -1890.5], ["Poupança", 5400], ["Fornecedor", -75], ["Cliente", 980]]; },
    confere: async function (W, ctx) { var r = W.getRange("C5:C10").load("numberFormat,numberFormatLocal"); await ctx.sync();
      return r.numberFormat.every(function (l, i) { return /\[(Red|Vermelho)\]/i.test(l[0] + " " + r.numberFormatLocal[i][0]); }); } },
  { fim: 10, t: "O PESO QUE GANHOU UNIDADE", antes: [["PESO"], ["2,5"]], depois: [["PESO"], ["2,5 kg"]],
    ops: ["Digitou kg em cada célula", "Formato Personalizado 0,0\" kg\"", "Concatenou com &"], certa: 1,
    keys: ["Ctrl", "1", "Personalizado", "0,0\" kg\""], passos: ["Selecione C5:C10 > Ctrl+1 > Personalizado.", "Em Tipo, digite 0,0\" kg\" (o texto vai entre aspas).", "Digitar \"2,5 kg\" vira TEXTO e não soma mais. O formato mostra kg e o número continua número."],
    tarefa: "Mostre os PESOS (C5:C10) com \" kg\" no final, sem perder o número.",
    monta: function (ws) { ws.getRange("B4:C4").values = [["CAIXA", "PESO"]]; ws.getRange("B5:C10").values = [["A1", 2.5], ["A2", 12], ["A3", 0.8], ["B1", 7.25], ["B2", 30], ["B3", 1.4]]; },
    confere: async function (W, ctx) { var r = await lerT(W, ctx, "C5:C10"); return numeros(r) && textos(r).every(function (t) { return /\d\s?kg$/i.test(t); }); } },
  { fim: 8, t: "O TÍTULO NO MEIO SEM MESCLAR", antes: [["RELATÓRIO", "", "", ""]], depois: [["", "RELATÓRIO (no meio)", "", ""]],
    ops: ["Mesclar e Centralizar", "Centralizar na Seleção (Ctrl+1 > Alinhamento)", "Espaços antes do texto"], certa: 1,
    keys: ["Ctrl", "1", "Alinhamento", "Centralizar na seleção"], passos: ["Selecione B4:F4 (o título está em B4).", "Ctrl+1 > Alinhamento > Horizontal: Centralizar na seleção > OK.", "Fica igual ao Mesclar, mas não quebra Classificar, Copiar nem a seleção de colunas."],
    tarefa: "Centralize o título de B4 sobre B4:F4 SEM mesclar células.",
    monta: function (ws) { ws.getRange("B4").values = [["RELATÓRIO DE PRODUÇÃO · DEZEMBRO"]]; ws.getRange("B4").format.font.bold = true; ws.getRange("B4").format.font.size = 14;
      ws.getRange("B5:F8").values = [["LINHA", "SEG", "TER", "QUA", "QUI"], ["L1", 120, 135, 128, 140], ["L2", 98, 102, 110, 95], ["L3", 150, 149, 155, 160]]; },
    confere: async function (W, ctx) { var r = W.getRange("B4:F4"); r.format.load("horizontalAlignment"); var m = W.getRange("B4").getMergedAreasOrNullObject(); m.load("address"); await ctx.sync();
      return r.format.horizontalAlignment === "CenterAcrossSelection" && m.isNullObject; } },
  { fim: 6, t: "O CABEÇALHO QUE COUBE", antes: [["Quantidade produzida no turno"]], depois: [["Quantidade", "produzida no", "turno"]],
    ops: ["Apertou Enter no meio do texto", "Quebrar Texto Automaticamente", "Diminuiu a fonte até caber"], certa: 1,
    keys: ["Página Inicial", "Quebrar Texto"], passos: ["Selecione B4:E4.", "Página Inicial > Quebrar Texto Automaticamente.", "A linha cresce e o texto se ajusta à largura da coluna. (Alt+Enter força a quebra num ponto exato.)"],
    tarefa: "Faça os cabeçalhos compridos (B4:E4) caberem em várias linhas.",
    monta: function (ws) { ws.getRange("B4:E4").values = [["Quantidade produzida no turno", "Peças refugadas na inspeção", "Tempo de máquina parada", "Responsável pela linha"]];
      ws.getRange("B4:E4").format.font.bold = true; ws.getRange("B5:E6").values = [[1200, 14, "00:35", "Lia"], [980, 22, "01:10", "Ravi"]]; },
    confere: async function (W, ctx) { var r = W.getRange("B4:E4"); r.format.load("wrapText"); await ctx.sync(); return r.format.wrapText === true; } },
  { fim: 8, t: "O FORMATO QUE FOI COPIADO", antes: [["NOME (azul)", "", "CÓDIGO (sem formato)"]], depois: [["NOME (azul)", "", "CÓDIGO (azul)"]],
    ops: ["Formatou tudo de novo", "Pincel de Formatação", "Copiar e colar tudo"], certa: 1,
    keys: ["Pincel de Formatação", "Arrastar"], passos: ["Clique no cabeçalho azul B4:D4 (selecione as 3 células).", "Página Inicial > Pincel de Formatação (o cursor vira pincel).", "Passe por F4:H4. Duplo clique no Pincel deixa ele ligado para várias áreas; Esc desliga."],
    tarefa: "Copie só a FORMATAÇÃO do cabeçalho B4:D4 para F4:H4 com o Pincel.",
    monta: function (ws) { var c = ws.getRange("B4:D4"); c.values = [["NOME", "SETOR", "TURNO"]]; c.format.fill.color = "#1F3A5F"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; c.format.horizontalAlignment = "Center";
      ws.getRange("B5:D8").values = [["Lia", "TI", "M"], ["Ravi", "RH", "T"], ["Bia", "TI", "N"], ["Caio", "Vendas", "M"]];
      ws.getRange("F4:H4").values = [["CÓDIGO", "PEÇA", "LOTE"]]; ws.getRange("F5:H8").values = [[101, "Eixo", "A"], [102, "Polia", "B"], [103, "Mola", "A"], [104, "Pino", "C"]]; },
    confere: async function (W, ctx) { var cs = ["F4", "G4", "H4"].map(function (a) { var x = W.getRange(a); x.format.fill.load("color"); x.format.font.load("bold"); return x; }); await ctx.sync();
      return cs.every(function (x) { return String(x.format.fill.color).toUpperCase() === "#1F3A5F" && x.format.font.bold; }); } },
  { fim: 9, t: "A TABELA QUE GANHOU GRADE", antes: [["ITEM", "QTD"], ["Eixo", "4"]], depois: [["ITEM", "QTD"], ["Eixo", "4"], ["(com todas as bordas)", ""]],
    ops: ["Desenhou linha por linha com a borracha", "Bordas > Todas as Bordas", "Linhas de grade da impressão"], certa: 1,
    keys: ["Página Inicial", "Bordas", "Todas as Bordas"], passos: ["Selecione B4:D9 (a tabela inteira).", "Página Inicial > seta de Bordas > Todas as Bordas.", "As linhas de grade cinza NÃO saem na impressão; bordas saem."],
    tarefa: "Coloque TODAS as bordas na tabela B4:D9.",
    monta: function (ws) { ws.getRange("B4:D9").values = [["ITEM", "QTD", "LOCAL"], ["Eixo", 4, "A1"], ["Polia", 2, "A2"], ["Mola", 12, "B1"], ["Pino", 30, "B2"], ["Trava", 8, "C1"]]; ws.getRange("B4:D4").format.font.bold = true; },
    confere: async function (W, ctx) { var r = W.getRange("B4:D9"), bs = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].map(function (b) { var x = r.format.borders.getItem(b); x.load("style"); return x; });
      await ctx.sync(); return bs.every(function (x) { return x.style && x.style !== "None"; }); } }
];

// desloca endereços A1 ("B5:C16", "5:5") para o bloco da mágica atual
function desloca(a, off) {
  return String(a).replace(/([A-Z]+)(\d+)/g, function (m, col, lin) { return col + (+lin + off); })
    .replace(/^(\d+):(\d+)$/, function (m, x, y) { return (+x + off) + ":" + (+y + off); });
}
function bloco(ws, off) { return { getRange: function (a) { return ws.getRange(desloca(a, off)); } }; }
// desloca os endereços citados nos textos (B5:B24, E5...); a coluna F fica de fora por causa da tecla F5
function dTxt(t, off) { return String(t).replace(/\b([B-H])(\d+)\b/g, function (m, c, l) { return c + (+l + off); }); }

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
function nf(a, n, f) { return async function (H) { H.r(a).numberFormat = Array.from({ length: n }, function () { return [f]; }); H.r(a).select(); }; }
var DEMOS = [
  [S([], "Seleciona os preços.", vai("C5:C10"), 1100),
   S(["Ctrl", "Shift", "$"], "Ctrl+Shift+$: formato Moeda. O R$ é só aparência; a barra de fórmulas continua com o número puro.", nf("C5:C10", 6, "R$ #,##0.00"), 2400)],
  [S(["Ctrl", "Shift", "%"], "Seleciona os descontos e Ctrl+Shift+%: 0,1234 vira 12%.", nf("C5:C10", 6, "0%"), 1800),
   S(["Aumentar Casas Decimais"], "Aumentar Casas Decimais uma vez: 12,3%. O valor guardado continua 0,1234.", nf("C5:C10", 6, "0.0%"), 2200)],
  [S([], "Seleciona as datas de entrega.", vai("C5:C9"), 1100),
   S(["Formato de Número", "Data Completa"], "Caixa Formato de Número > Data Completa: a mesma data, por extenso.", async function (H) { H.r("C5:C9").numberFormat = Array.from({ length: 5 }, function () { return ['[$-416]dddd, d "de" mmmm "de" yyyy']; }); H.r("C:C").format.autofitColumns(); H.r("C5:C9").select(); }, 2400)],
  [S(["Ctrl", "1", "Personalizado"], "Seleciona os CEPs e Ctrl+1 > Número > Personalizado.", vai("C5:C9"), 1500),
   S(["00000-000"], "Tipo 00000-000: cada 0 é um algarismo obrigatório. O zero da frente voltou.", nf("C5:C9", 5, "00000-000"), 2400)],
  [S(["Ctrl", "1", "Número"], "Seleciona os saldos e Ctrl+1 > Número.", vai("C5:C10"), 1500),
   S(["-1.234,10 vermelho"], "Separador de 1000 e negativos em vermelho. Se o sinal mudar, a cor muda sozinha.", nf("C5:C10", 6, "#,##0.00;[Red]-#,##0.00"), 2400)],
  [S(["Ctrl", "1", "Personalizado"], "Seleciona os pesos e Ctrl+1 > Personalizado.", vai("C5:C10"), 1500),
   S(["0,0\" kg\""], "Tipo 0,0\" kg\": o texto vai entre aspas. Aparece kg e o número continua número.", nf("C5:C10", 6, '0.0" kg"'), 2400)],
  [S([], "Seleciona B4:F4 (o título está em B4).", vai("B4:F4"), 1300),
   S(["Ctrl", "1", "Alinhamento", "Centralizar na seleção"], "Ctrl+1 > Alinhamento > Centralizar na seleção: no meio, sem mesclar nada.", async function (H) { H.r("B4:F4").format.horizontalAlignment = "CenterAcrossSelection"; }, 2400)],
  [S([], "Seleciona os cabeçalhos compridos.", vai("B4:E4"), 1100),
   S(["Página Inicial", "Quebrar Texto"], "Quebrar Texto Automaticamente: a linha cresce e o texto cabe na coluna.", async function (H) { H.r("B4:E4").format.wrapText = true; H.r("B4:E4").format.autofitRows(); }, 2400)],
  [S([], "Seleciona o cabeçalho azul B4:D4.", vai("B4:D4"), 1200),
   S(["Pincel de Formatação", "Arrastar"], "Pincel de Formatação e passa por F4:H4: só a formatação foi junto, os textos ficaram.", async function (H) { var d = H.r("F4:H4"); d.copyFrom(H.r("B4:D4"), "Formats"); d.select(); }, 2400)],
  [S([], "Seleciona a tabela inteira.", vai("B4:D9"), 1100),
   S(["Página Inicial", "Bordas", "Todas as Bordas"], "Bordas > Todas as Bordas: diferente das linhas de grade, essas saem na impressão.", async function (H) { var r = H.r("B4:D9"); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = r.format.borders.getItem(b); x.style = "Continuous"; x.color = "#000000"; }); }, 2400)]
];
noMotor(MAGICAS, DEMOS);
MAGICAS[8].cabPropria = true; // o cabeçalho azul é o modelo do Pincel: o motor não pinta por cima
var CMD = { cod: 4, aba: "COMANDO E04", titulo: "VALOR <span>x APARÊNCIA</span>", resumo: "VALOR x APARÊNCIA · seu resumo de formatação", magicas: MAGICAS, proxima: "a rodada 2 do Dedo Rápido", dTxt: dTxt };

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Qual a diferença entre o VALOR de uma célula e a APARÊNCIA dela? Dê um exemplo de hoje.", "Em que momento um formato te enganou (ou poderia enganar alguém)?",
    "No Baile de Máscaras, qual máscara quase te enganou? Como você percebeu que a aparência mentia?", "Qual formatação você quer treinar mais?"];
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

// partes grandes em arquivos próprios, carregadas só quando o aluno entra nelas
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

PALCO.modulos[4] = {
  etapas: [
    { id: "aquec1", ic: "⚡", t: "Aquecimento · Dedo Rápido (rodada 1)", d: "12 formatos contra o relógio, com cola", min: 15, abrir: function (c) { rodada(c, "aquec1", 1); } },
    { id: "comando", ic: "🎭", t: "Valor x Aparência", d: "10 mágicas: o PALCO faz na sua planilha, desfaz e você repete", min: 35, abrir: comando },
    { id: "aquec2", ic: "🔥", t: "Dedo Rápido (rodada 2)", d: "Os mesmos 12, agora de cabeça", min: 5, abrir: function (c) { rodada(c, "aquec2", 2); } },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Formatação", d: "24 obstáculos, 3 por comando", min: 45, abrir: extra("e04_pista.js", "PISTA <span>NINJA</span>") },
    { id: "layout", ic: "🕵️", t: "Desafio O BAILE DE MÁSCARAS", d: "7 noites · 70 dossiês · descubra quem mente usando os formatos como lentes", min: 70, abrir: extra("e04_baile.js", "O BAILE <span>DE MÁSCARAS</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
