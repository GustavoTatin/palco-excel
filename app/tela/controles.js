// PALCO no celular · controles de formulário (guia Desenvolvedor): barra de rolagem, botão de rotação, caixa de seleção,
// botão de opção, caixa de grupo, caixa de combinação e caixa de listagem.
// Como no Excel, o controle não calcula nada: ele só ESCREVE um número (ou VERDADEIRO/FALSO) na célula vinculada.
// O Office.js não enxerga controles; o PALCO confere a célula vinculada e as fórmulas que a leem, e é isso que este arquivo alimenta.
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco;
  var NOMES = { rolagem: "Barra de Rolagem", rotacao: "Botão de Rotação", caixa: "Caixa de Seleção", opcao: "Botão de Opção", grupo: "Caixa de Grupo", combinacao: "Caixa de Combinação", listagem: "Caixa de Listagem" };
  var TAM = { rolagem: [150, 18], rotacao: [18, 30], caixa: [110, 20], opcao: [110, 20], grupo: [170, 110], combinacao: [130, 20], listagem: [120, 70] };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  P.Controles = function (grade, ui, pasta) {
    var K = {};
    function aba() { return pasta.ativa; }
    function cel(t, a) { if (!t) return null; try { return P.leEndereco(String(t).trim(), a || aba()); } catch (e) { return null; } }
    function lido(g) { var p = cel(g.vinc, g.aba); return p ? p.aba.valor(p.r1, p.c1) : g.valor; }
    function itens(g) { var p = cel(g.entrada, g.aba), L = []; if (!p) return L; for (var r = p.r1; r <= p.r2; r++) for (var c = p.c1; c <= p.c2; c++) L.push(P.txt(p.aba.valor(r, c))); return L; }
    // escreve na célula vinculada como o Excel: o PALCO recebe o evento de mudança
    function escreve(g, v) {
      g.valor = v; var p = cel(g.vinc, g.aba);
      if (p) { grade.acao(function () { p.aba.escreveValor(p.r1, p.c1, v); }, "controle"); pasta.garante(); P.disparaMudanca(p.aba, P.endA1(p.r1, p.c1, p.r1, p.c1)); pasta.muda("excel"); }
      grade.desenhaLogo();
    }
    function num(v, d) { return typeof v === "number" && isFinite(v) ? v : d; }
    function atual(g) { var v = lido(g); return Math.max(g.min, Math.min(g.max, Math.round(num(v, g.min)))); }
    // opções que dividem o mesmo vínculo: as que estão dentro da mesma caixa de grupo (ou todas fora de grupo)
    function grupoDe(g) {
      var a = g.aba, L = a.controles || [];
      var gr = L.filter(function (x) { return x.tipo === "grupo" && g.left >= x.left && g.top >= x.top && g.left < x.left + x.width && g.top < x.top + x.height; })[0] || null;
      return L.filter(function (x) { if (x.tipo !== "opcao") return false; var gx = L.filter(function (y) { return y.tipo === "grupo" && x.left >= y.left && x.top >= y.top && x.left < y.left + y.width && x.top < y.top + y.height; })[0] || null; return gx === gr; });
    }

    // ------------------------------------------------------------------ desenho
    K.html = function (g, W, H) {
      var t = g.tipo, h = "";
      if (t === "rolagem") {
        var v = atual(g), f = g.max > g.min ? (v - g.min) / (g.max - g.min) : 0, hz = W >= H;
        h = '<div class="ct-rol ' + (hz ? "hz" : "vt") + '"><b data-a="-">' + (hz ? "◀" : "▲") + '</b><i data-a="trilho"><u style="' + (hz ? "left" : "top") + ":calc(" + (f * 100) + "% - " + (f * 18) + 'px)"></u></i><b data-a="+">' + (hz ? "▶" : "▼") + "</b></div>";
      } else if (t === "rotacao") {
        h = '<div class="ct-rot"><b data-a="+">▲</b><b data-a="-">▼</b></div>';
      } else if (t === "caixa") {
        var on = lido(g) === true; h = '<label class="ct-cx" data-a="cx"><span class="' + (on ? "on" : "") + '">' + (on ? "✓" : "") + "</span>" + esc(g.texto) + "</label>";
      } else if (t === "opcao") {
        var L = grupoDe(g), i = L.indexOf(g) + 1, sel = num(lido(g), 0) === i;
        h = '<label class="ct-op" data-a="op"><span class="' + (sel ? "on" : "") + '"></span>' + esc(g.texto) + "</label>";
      } else if (t === "grupo") {
        h = '<fieldset class="ct-gr"><legend>' + esc(g.texto) + "</legend></fieldset>";
      } else if (t === "combinacao") {
        var it = itens(g), k = num(lido(g), 0);
        h = '<div class="ct-cb" data-a="cb"><span>' + esc(it[k - 1] || "") + "</span><b>▾</b></div>";
      } else if (t === "listagem") {
        var it2 = itens(g), k2 = num(lido(g), 0);
        h = '<div class="ct-ls">' + it2.map(function (x, j) { return '<div data-a="li" data-i="' + (j + 1) + '" class="' + (j + 1 === k2 ? "on" : "") + '">' + esc(x) + "</div>"; }).join("") + "</div>";
      }
      return '<div class="ct" style="width:' + W + "px;height:" + H + 'px">' + h + '<em class="ct-menu" data-a="menu" title="Formatar Controle">⋮</em></div>';
    };
    K.assinatura = function (g) { return JSON.stringify([g.tipo, g.texto, g.min, g.max, lido(g), g.tipo === "opcao" ? grupoDe(g).length : 0, g.entrada ? itens(g) : 0]); };

    // ------------------------------------------------------------------ toque
    K.liga = function (el, g) {
      var arr = null;
      el.addEventListener("pointerdown", function (e) {
        e.stopPropagation(); var a = e.target.closest("[data-a]"), acao = a ? a.dataset.a : "";
        if (K.movendo === g || acao === "menu") { arr = { x: e.clientX, y: e.clientY, t: g.top, l: g.left, m: false, menu: acao === "menu" }; el.setPointerCapture(e.pointerId); return; }
        if (g.tipo === "rolagem" && acao === "trilho") { var R = a.getBoundingClientRect(), hz = R.width >= R.height, f = hz ? (e.clientX - R.left) / R.width : (e.clientY - R.top) / R.height;
          arr = { rol: true, R: R, hz: hz }; el.setPointerCapture(e.pointerId); escreve(g, Math.round(g.min + Math.max(0, Math.min(1, f)) * (g.max - g.min))); return; }
        if (acao === "+" || acao === "-") { var d = (acao === "+" ? 1 : -1) * g.inc; escreve(g, Math.max(g.min, Math.min(g.max, atual(g) + d))); return; }
        if (acao === "cx") { escreve(g, lido(g) !== true); return; }
        if (acao === "op") { escreve(g, grupoDe(g).indexOf(g) + 1); return; }
        if (acao === "li") { escreve(g, +a.dataset.i); return; }
        if (acao === "cb") { var it = itens(g); if (!it.length) { ui.aviso("Defina o Intervalo de entrada em Formatar Controle (toque em ⋮)."); return; } ui.escolha(NOMES[g.tipo], it.map(function (x, i) { return [x, i + 1]; }), function (i) { escreve(g, i); }); return; }
      });
      el.addEventListener("pointermove", function (e) {
        if (!arr) return;
        if (arr.rol) { var f = arr.hz ? (e.clientX - arr.R.left) / arr.R.width : (e.clientY - arr.R.top) / arr.R.height; var v = Math.round(g.min + Math.max(0, Math.min(1, f)) * (g.max - g.min)); if (v !== atual(g)) escreve(g, v); return; }
        var dx = e.clientX - arr.x, dy = e.clientY - arr.y; if (Math.abs(dx) + Math.abs(dy) > 8) arr.m = true;
        if (arr.m) { g.left = Math.max(0, arr.l + dx * .75 / grade.zoom); g.top = Math.max(0, arr.t + dy * .75 / grade.zoom); grade.desenhaLogo(); }
      });
      el.addEventListener("pointerup", function () { var x = arr; arr = null; if (!x || x.rol) return; if (x.menu && !x.m) K.menu(g); if (K.movendo === g && x.m) { K.movendo = null; grade.objAtivo = null; grade.desenhaLogo(); } });
    };
    K.menu = function (g) {
      ui.menuLista(NOMES[g.tipo], [["Formatar Controle...", function () { K.formatar(g); }], ["Mover (arraste o ⋮)", function () { K.movendo = g; grade.objAtivo = g; grade.desenhaLogo(); ui.aviso("Arraste o ⋮ para levar o controle a outro lugar."); }],
        ["Editar Texto", function () { ui.pergunta("Editar Texto", "Texto", g.texto || "", function (t) { g.texto = t; grade.desenhaLogo(); }); }],
        ["Excluir", function () { var L = g.aba.controles; L.splice(L.indexOf(g), 1); grade.desenhaLogo(); }]]);
    };

    // ------------------------------------------------------------------ inserir e formatar
    K.inserir = function (tipo) {
      var a = aba(), s = a.sel, T = TAM[tipo];
      var g = { ct: true, tipo: tipo, aba: a, id: "ct" + Math.random().toString(36).slice(2, 8), left: grade.xDe ? (grade.xDe(s.ac + 1) - grade.xDe(0)) * .75 / grade.zoom + 6 : 200, top: grade.yDe ? (grade.yDe(s.ar) - grade.yDe(0)) * .75 / grade.zoom : 40,
        width: T[0], height: T[1], min: 0, max: 100, inc: 1, pag: 10, vinc: "", entrada: "", texto: tipo === "caixa" ? "Caixa de Seleção " + ((a.controles || []).length + 1) : tipo === "opcao" ? "Botão de Opção " + ((a.controles || []).length + 1) : tipo === "grupo" ? "Caixa de Grupo " + ((a.controles || []).length + 1) : "" };
      if (tipo === "rolagem") g.max = 100;
      if (tipo === "rotacao") g.max = 30000;
      (a.controles = a.controles || []).push(g); grade.desenhaLogo();
      if (tipo !== "grupo") K.formatar(g, true);
    };
    K.formatar = function (g, novo) {
      var t = g.tipo, h = "";
      if (t === "rolagem" || t === "rotacao") h = '<label>Valor atual</label><input id="fcV" inputmode="numeric" value="' + atual(g) + '"><label>Valor mínimo</label><input id="fcMin" inputmode="numeric" value="' + g.min + '"><label>Valor máximo</label><input id="fcMax" inputmode="numeric" value="' + g.max + '"><label>Alteração incremental</label><input id="fcInc" inputmode="numeric" value="' + g.inc + '">' + (t === "rolagem" ? '<label>Mudança de página</label><input id="fcPag" inputmode="numeric" value="' + g.pag + '">' : "");
      if (t === "combinacao" || t === "listagem") h = '<label>Intervalo de entrada</label><input id="fcEnt" value="' + esc(g.entrada) + '" placeholder="ex.: $H$5:$H$9">';
      if (t === "caixa") h = '<label>Valor</label><select id="fcCx"><option value="0">Não selecionado</option><option value="1"' + (lido(g) === true ? " selected" : "") + ">Selecionado</option></select>";
      h += '<label>Vínculo da célula</label><input id="fcLig" value="' + esc(g.vinc) + '" placeholder="ex.: $C$5">';
      if (t === "opcao") h += '<p class="ct-nota">Botões de opção dentro da mesma Caixa de Grupo dividem o mesmo vínculo: o número escrito é a ordem do botão escolhido (1, 2, 3...).</p>';
      ui.folha("Formatar Controle · " + NOMES[t], h, [["OK", function (f) {
        function n(id, d) { var x = f.querySelector(id); if (!x) return d; var v = P.leDigitado(x.value).v; return typeof v === "number" ? Math.round(v) : d; }
        var lig = f.querySelector("#fcLig").value.trim();
        if (lig && !cel(lig, g.aba)) { ui.aviso("Referência inválida no Vínculo da célula."); return false; }
        g.vinc = lig;
        if (t === "opcao") grupoDe(g).forEach(function (x) { x.vinc = lig; }); // no Excel, as opções do grupo ganham o mesmo vínculo
        if (t === "rolagem" || t === "rotacao") { g.min = n("#fcMin", g.min); g.max = Math.max(g.min, n("#fcMax", g.max)); g.inc = Math.max(1, n("#fcInc", g.inc)); g.pag = n("#fcPag", g.pag); escreve(g, Math.max(g.min, Math.min(g.max, n("#fcV", g.min)))); }
        if (t === "combinacao" || t === "listagem") { var en = f.querySelector("#fcEnt").value.trim(); if (en && !cel(en, g.aba)) { ui.aviso("Referência inválida no Intervalo de entrada."); return false; } g.entrada = en; }
        if (t === "caixa" && lig) escreve(g, f.querySelector("#fcCx").value === "1");
        grade.desenhaLogo();
      }], ["Cancelar", function () { if (novo) { var L = g.aba.controles; L.splice(L.indexOf(g), 1); grade.desenhaLogo(); } }]]);
    };
    K.NOMES = NOMES;
    return K;
  };
})(window);
