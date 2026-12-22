// PALCO no celular · comandos do Excel: atalhos, faixa de teclas, Fita (Página Inicial, Inserir, Fórmulas, Dados, Revisão, Exibir),
// menu do botão direito e as janelas (Formatar Células, Colar Especial, Classificar, Filtro, Formatação Condicional, Validação, Nomes, Localizar).
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco, esc = function (t) { return P.esc(t); };

  function Comandos(grade, ui) { this.g = grade; this.ui = ui; this.pasta = grade.pasta; }
  P.Comandos = Comandos;
  var C = Comandos.prototype;
  C.aba = function () { return this.pasta.ativa; };
  C.sel = function () { return this.aba().sel; };
  // intervalo da seleção recortado ao que existe (linhas/colunas inteiras)
  C.selUsada = function () { var a = this.aba(), s = a.sel, u = a.usado(true); return { r1: s.r1, c1: s.c1, r2: s.r2 >= P.MAXR - 1 ? Math.max(u.r2, s.r1) : s.r2, c2: s.c2 >= P.MAXC - 1 ? Math.max(u.c2, s.c1) : s.c2 }; };
  C.cadaCel = function (fn) { var s = this.selUsada(); for (var r = s.r1; r <= s.r2; r++) for (var c = s.c1; c <= s.c2; c++) fn(r, c); };
  C.feito = function (fn, nome) { var r = this.g.acao(fn, nome || "comando"); var a = this.aba(), s = a.sel; P.disparaMudanca(a, P.endA1(s.r1, s.c1, s.r2, s.c2)); return r; };
  C.fmt = function (chave, v, alterna) {
    var a = this.aba(), s = this.sel(), atual = a.fmt(s.ar, s.ac)[chave], self = this;
    if (alterna) v = !atual;
    this.feito(function () { self.cadaCel(function (r, c) { a.poeFmt(r, c, chave, v); }); });
  };
  C.nf = function (nf) { var a = this.aba(), self = this; this.feito(function () { self.cadaCel(function (r, c) { a.garante(r, c).nf = nf === "General" ? undefined : nf; }); }); };
  C.casas = function (d) {
    var a = this.aba(), s = this.sel(), nf = a.formato(s.ar, s.ac), v = a.valor(s.ar, s.ac);
    if (/^General$/i.test(nf)) { var t = typeof v === "number" ? P.geral(v) : "0", dec = (t.split(",")[1] || "").length; nf = dec ? "0." + "0".repeat(dec) : "0"; }
    var m = /0(\.(0*))?/.exec(nf), atual = m && m[2] ? m[2].length : 0, novo = Math.max(0, atual + d);
    nf = nf.replace(/0(\.0*)?/, "0" + (novo ? "." + "0".repeat(novo) : ""));
    this.nf(nf);
  };
  // ---------------- copiar / colar
  C.copiar = function (recorte) { var a = this.aba(), s = this.selUsada(); this.g.copiado = { aba: a, r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2, recorte: !!recorte, dados: a.copia(s.r1, s.c1, s.r2, s.c2) }; this.g.desenhaLogo(); this.ui.aviso(recorte ? "Recortado. Escolha o destino e cole." : "Copiado. Escolha o destino e cole.", "dica");
    try { var txt = this.g.copiado.dados.cel.map(function (l) { return l.map(function (x) { return x.val === null || x.val === undefined ? "" : P.txt(x.val); }).join("\t"); }).join("\n"); if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () {}); } catch (e) {} };
  C.colar = function (modo, op, pula) {
    var cp = this.g.copiado, a = this.aba(), s = this.sel(), self = this;
    if (!cp) { this.ui.aviso("Copie (Ctrl+C) ou recorte (Ctrl+X) algo antes de colar."); return; }
    this.feito(function () {
      if (cp.recorte) { cp.aba.move(cp.r1, cp.c1, cp.r2, cp.c2, a, s.ar, s.ac); self.g.copiado = null; }
      else {
        var L = cp.r2 - cp.r1 + 1, Cc = cp.c2 - cp.c1 + 1, multi = (s.r2 - s.r1 + 1) % L === 0 && (s.c2 - s.c1 + 1) % Cc === 0 && (s.r2 > s.r1 || s.c2 > s.c1) && modo !== "transpor";
        if (multi) { for (var r = s.r1; r <= s.r2; r += L) for (var c = s.c1; c <= s.c2; c += Cc) a.cola(cp.dados, r, c, modo, op, pula); }
        else a.cola(cp.dados, s.ar, s.ac, modo, op, pula);
        var tr = modo === "transpor"; a.sel = { r1: s.ar, c1: s.ac, r2: s.ar + (tr ? Cc : L) - 1, c2: s.ac + (tr ? L : Cc) - 1, ar: s.ar, ac: s.ac };
      }
    }, "colar");
  };
  C.colarEspecial = function () {
    var self = this;
    this.ui.folha("Colar Especial", '<div class="pe"><fieldset><legend>Colar</legend>' + [["tudo", "Tudo"], ["formulas", "Fórmulas"], ["valores", "Valores"], ["formatos", "Formatos"]].map(function (o, i) { return '<label><input type="radio" name="pe" value="' + o[0] + '"' + (i ? "" : " checked") + "> " + o[1] + "</label>"; }).join("") + "</fieldset>" +
      '<fieldset><legend>Operação</legend>' + [["", "Nenhuma"], ["soma", "Adição"], ["sub", "Subtração"], ["mult", "Multiplicação"], ["div", "Divisão"]].map(function (o, i) { return '<label><input type="radio" name="op" value="' + o[0] + '"' + (i ? "" : " checked") + "> " + o[1] + "</label>"; }).join("") + "</fieldset>" +
      '<label class="ck"><input type="checkbox" id="peVaz"> Ignorar em branco</label><label class="ck"><input type="checkbox" id="peTr"> Transpor</label></div>',
      [["OK", function (f) { var m = f.querySelector('input[name=pe]:checked').value, op = f.querySelector('input[name=op]:checked').value; if (f.querySelector("#peTr").checked) m = "transpor"; self.colar(m, op || null, f.querySelector("#peVaz").checked); }], ["Cancelar"]]);
  };
  // ---------------- preencher, limpar, inserir, excluir
  C.preencherAbaixo = function () { var a = this.aba(), s = this.selUsada(); if (s.r1 === s.r2) { if (s.r1 === 0) return; this.feito(function () { a.cola(a.copia(s.r1 - 1, s.c1, s.r1 - 1, s.c2), s.r1, s.c1, "tudo"); }); return; } this.feito(function () { a.preenche(s.r1, s.c1, s.r1, s.c2, s.r2, s.c2, true); }); };
  C.preencherDireita = function () { var a = this.aba(), s = this.selUsada(); if (s.c1 === s.c2) { if (s.c1 === 0) return; this.feito(function () { a.cola(a.copia(s.r1, s.c1 - 1, s.r2, s.c1 - 1), s.r1, s.c1, "tudo"); }); return; } this.feito(function () { a.preenche(s.r1, s.c1, s.r2, s.c1, s.r2, s.c2, true); }); };
  C.limpar = function (oque) { var a = this.aba(), s = this.selUsada(); this.feito(function () { a.limpa(s.r1, s.c1, s.r2, s.c2, oque); if (oque === "tudo") a.valids = a.valids.filter(function (v) { return v.r2 < s.r1 || v.r1 > s.r2 || v.c2 < s.c1 || v.c1 > s.c2; }); }); };
  C.inserir = function (oque) {
    var a = this.aba(), s = this.sel(), self = this;
    var lin = s.c1 === 0 && s.c2 >= P.MAXC - 1, col = s.r1 === 0 && s.r2 >= P.MAXR - 1;
    if (!oque && !lin && !col) { this.ui.escolha("Inserir", [["Deslocar células para baixo", "baixo"], ["Deslocar células para a direita", "dir"], ["Linha inteira", "lin"], ["Coluna inteira", "col"]], function (o) { self.inserir(o); }); return; }
    if (lin || oque === "lin") this.feito(function () { a.insere("lin", s.r1, s.r2 - s.r1 + 1 > 1000 ? 1 : s.r2 - s.r1 + 1); });
    else if (col || oque === "col") this.feito(function () { a.insere("col", s.c1, s.c2 - s.c1 + 1 > 300 ? 1 : s.c2 - s.c1 + 1); });
    else this.feito(function () { var R = P.planilhaDe(a).getRange(P.endA1(s.r1, s.c1, s.r2, s.c2)); R.insert(oque === "dir" ? "Right" : "Down"); });
  };
  C.excluir = function (oque) {
    var a = this.aba(), s = this.sel(), self = this;
    var lin = s.c1 === 0 && s.c2 >= P.MAXC - 1, col = s.r1 === 0 && s.r2 >= P.MAXR - 1;
    if (!oque && !lin && !col) { this.ui.escolha("Excluir", [["Deslocar células para cima", "cima"], ["Deslocar células para a esquerda", "esq"], ["Linha inteira", "lin"], ["Coluna inteira", "col"]], function (o) { self.excluir(o); }); return; }
    if (lin || oque === "lin") this.feito(function () { a.exclui("lin", s.r1, Math.min(s.r2 - s.r1 + 1, 5000)); });
    else if (col || oque === "col") this.feito(function () { a.exclui("col", s.c1, Math.min(s.c2 - s.c1 + 1, 300)); });
    else this.feito(function () { var R = P.planilhaDe(a).getRange(P.endA1(s.r1, s.c1, s.r2, s.c2)); R["delete"](oque === "esq" ? "Left" : "Up"); });
  };
  C.ocultar = function (eixo, mostra) { var a = this.aba(), s = this.sel(); this.feito(function () { if (eixo === "lin") { for (var r = s.r1; r <= Math.min(s.r2, s.r1 + 5000); r++) { if (mostra) delete a.linOculta[r]; else a.linOculta[r] = true; } if (mostra && s.r1 > 0) for (var q = s.r1 - 1; q <= s.r2 + 1; q++) delete a.linOculta[q]; }
    else { for (var c = s.c1; c <= Math.min(s.c2, s.c1 + 300); c++) { if (mostra) delete a.colOculta[c]; else a.colOculta[c] = true; } if (mostra) for (var q2 = Math.max(0, s.c1 - 1); q2 <= s.c2 + 1; q2++) delete a.colOculta[q2]; } }); };
  C.mesclar = function () { var a = this.aba(), s = this.selUsada(); var m = a.mesclaEm(s.r1, s.c1); this.feito(function () { if (m && m.r1 === s.r1 && m.c1 === s.c1) { a.desmescla(s.r1, s.c1, s.r2, s.c2); return; } a.mescla(s.r1, s.c1, s.r2, s.c2); a.poeFmt(s.r1, s.c1, "ha", "Center"); }); };
  C.autoSoma = function (fn) {
    var a = this.aba(), s = this.sel(), self = this; fn = fn || "SOMA";
    if (s.r1 !== s.r2 || s.c1 !== s.c2) { this.feito(function () { for (var c = s.c1; c <= s.c2; c++) { var r2 = s.r2 + 1; if (!a.temConteudo(s.r2, c) && s.r2 > s.r1) r2 = s.r2; a.digita(r2, c, "=" + fn + "(" + P.colLetra(c + 1) + (s.r1 + 1) + ":" + P.colLetra(c + 1) + (Math.min(r2 - 1, s.r2) + 1) + ")"); } }); return; }
    // acha o bloco acima (ou à esquerda)
    var r = s.ar - 1; while (r >= 0 && typeof a.valor(r, s.ac) === "number") r--;
    var ref;
    if (r < s.ar - 1) ref = P.colLetra(s.ac + 1) + (r + 2) + ":" + P.colLetra(s.ac + 1) + s.ar;
    else { var c = s.ac - 1; while (c >= 0 && typeof a.valor(s.ar, c) === "number") c--; if (c < s.ac - 1) ref = P.colLetra(c + 2) + (s.ar + 1) + ":" + P.colLetra(s.ac) + (s.ar + 1); }
    this.g.edita(true, "=" + fn + "(" + (ref || "") + ")");
    if (ref) { var e = this.g.campo(); var p = e.value.length - 1; try { e.setSelectionRange(1 + fn.length + 1, p); } catch (x) {} }
  };
  C.dataHoje = function (hora) { var d = new Date(), self = this; var t = hora ? String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") : String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear(); this.g.edita(true, t); };
  C.copiaDeCima = function () { var a = this.aba(), s = this.sel(); if (s.ar === 0) return; var x = a.cel(s.ar - 1, s.ac); this.g.edita(true, x && x.f ? P.enParaPt(x.f) : a.textoEdicao(s.ar - 1, s.ac)); };
  C.selecionarTudo = function () { var a = this.aba(), s = a.sel; var R = a.regiao(s.ar, s.ac); if (!a.vazia(s.ar, s.ac) && !(s.r1 === R.r1 && s.r2 === R.r2 && s.c1 === R.c1 && s.c2 === R.c2)) a.sel = Object.assign({}, R, { ar: s.ar, ac: s.ac }); else a.sel = { r1: 0, c1: 0, r2: P.MAXR - 1, c2: P.MAXC - 1, ar: s.ar, ac: s.ac }; this.g.desenhaLogo(); this.g.avisaSel(); };
  C.precedentes = function () { var a = this.aba(), s = a.sel, x = a.cel(s.ar, s.ac); if (!x || !x.f) { this.ui.aviso("A célula ativa não tem fórmula."); return; }
    var T = P.fichas(x.f.slice(1), "en"), refs = T.filter(function (t) { return t.t === "ref" && t.k === "cel"; }); if (!refs.length) { this.ui.aviso("A fórmula não aponta para outras células."); return; }
    var r1 = Infinity, c1 = Infinity, r2 = -1, c2 = -1; refs.forEach(function (t) { r1 = Math.min(r1, t.r - 1); c1 = Math.min(c1, t.c - 1); r2 = Math.max(r2, t.r - 1); c2 = Math.max(c2, t.c - 1); });
    a.sel = { r1: refs[0].r - 1, c1: refs[0].c - 1, r2: refs[0].r - 1, c2: refs[0].c - 1, ar: refs[0].r - 1, ac: refs[0].c - 1 }; if (refs.length > 1) a.sel = { r1: r1, c1: c1, r2: r2, c2: c2, ar: refs[0].r - 1, ac: refs[0].c - 1 }; this.g.seguir(); this.g.avisaSel(); };
  C.mostrarFormulas = function () { this.g.mostraFormulas = !this.g.mostraFormulas; this.ui.aviso(this.g.mostraFormulas ? "Mostrando as fórmulas (Ctrl+')." : "Mostrando os resultados."); this.g.desenhaLogo(); };

  // ---------------- classificar e filtrar
  C.classificar = function (desc) {
    var a = this.aba(), s = this.sel(), R = s.r1 === s.r2 && s.c1 === s.c2 ? a.regiao(s.ar, s.ac) : this.selUsada();
    var cab = R.r2 > R.r1 && typeof a.valor(R.r1, s.ac) === "string" && typeof a.valor(R.r1 + 1, s.ac) !== "string" || (R.r2 > R.r1 && /^[A-ZÀ-Ú ]+$/.test(P.txt(a.valor(R.r1, s.ac) || "")) && a.fmt(R.r1, s.ac).neg);
    if (!cab && R.r2 > R.r1) { var t0 = a.valor(R.r1, R.c1), t1 = a.valor(R.r1 + 1, R.c1); cab = typeof t0 === "string" && a.fmt(R.r1, R.c1).neg; }
    this.feito(function () { a.classifica(cab ? R.r1 + 1 : R.r1, R.c1, R.r2, R.c2, [{ c: s.ac, desc: !!desc }]); });
  };
  C.classificarDialogo = function () {
    var a = this.aba(), s = this.sel(), R = s.r1 === s.r2 && s.c1 === s.c2 ? a.regiao(s.ar, s.ac) : this.selUsada(), self = this;
    var cols = []; for (var c = R.c1; c <= R.c2; c++) cols.push([c, P.txt(a.valor(R.r1, c) || "Coluna " + P.colLetra(c + 1))]);
    function linha(i) { return '<div class="cl-lin"><span>' + (i ? "E depois por" : "Classificar por") + '</span><select class="clc">' + cols.map(function (x) { return '<option value="' + x[0] + '">' + esc(x[1]) + "</option>"; }).join("") + '</select><select class="clo"><option value="0">A a Z / menor para maior</option><option value="1">Z a A / maior para menor</option></select></div>'; }
    var f = this.ui.folha("Classificar", '<label class="ck"><input type="checkbox" id="clCab" checked> Meus dados contêm cabeçalhos</label><div id="clNiveis">' + linha(0) + '</div><button class="sec" id="clMais">+ Adicionar Nível</button>',
      [["OK", function (f) { var cab = f.querySelector("#clCab").checked, ch = Array.prototype.map.call(f.querySelectorAll(".cl-lin"), function (l) { return { c: +l.querySelector(".clc").value, desc: l.querySelector(".clo").value === "1" }; });
        self.feito(function () { a.classifica(cab ? R.r1 + 1 : R.r1, R.c1, R.r2, R.c2, ch); }); }], ["Cancelar"]]);
    f.querySelector("#clMais").onclick = function () { var n = f.querySelectorAll(".cl-lin").length; f.querySelector("#clNiveis").insertAdjacentHTML("beforeend", linha(n)); };
  };
  C.filtro = function () {
    var a = this.aba(), s = this.sel();
    if (a.filtro) { this.feito(function () { for (var r = a.filtro.r1; r <= a.filtro.r2; r++) delete a.linOculta[r]; a.filtro = null; }); return; }
    var R = s.r1 === s.r2 && s.c1 === s.c2 ? a.regiao(s.ar, s.ac) : this.selUsada();
    this.feito(function () { a.filtro = { r1: R.r1, c1: R.c1, r2: R.r2, c2: R.c2, crit: {} }; });
  };
  C.menuFiltro = function (c, tab) {
    var a = this.aba(), self = this, F = tab ? { r1: tab.r1, c1: tab.c1, r2: tab.fimDados(), c2: tab.c2, crit: tab.crit || (tab.crit = {}) } : a.filtro; if (!F) return;
    var vals = {}, vazias = false; for (var r = F.r1 + 1; r <= F.r2; r++) { var v = a.valor(r, c); if (v === null || v === "") vazias = true; else vals[a.texto(r, c)] = typeof v === "number" ? v : P.txt(v); }
    var lista = Object.keys(vals).sort(function (x, y) { return P.compara(vals[x], vals[y]); }); if (vazias) lista.push("(Vazias)");
    var cr = F.crit[c] || {}, marcados = cr.valores || lista;
    var f = this.ui.folha("Filtro · " + esc(P.txt(a.valor(F.r1, c) || "")),
      '<div class="fl-ord"><button class="sec" data-o="0">Classificar de A a Z</button><button class="sec" data-o="1">Classificar de Z a A</button></div>' +
      '<input id="flBusca" placeholder="Pesquisar">' + '<label class="ck"><input type="checkbox" id="flTodos"' + (marcados.length === lista.length ? " checked" : "") + "> (Selecionar Tudo)</label>" +
      '<div class="fl-lista">' + lista.map(function (t) { return '<label class="ck"><input type="checkbox" value="' + esc(t) + '"' + (marcados.indexOf(t) >= 0 ? " checked" : "") + "> " + esc(t) + "</label>"; }).join("") + "</div>" +
      '<details><summary>Filtros de número e texto</summary><select id="flOp"><option value="">(nenhum)</option><option value="=">É igual a</option><option value="<>">É diferente de</option><option value=">">É maior do que</option><option value=">=">É maior ou igual a</option><option value="<">É menor do que</option><option value="<=">É menor ou igual a</option><option value="*">Contém</option><option value="ini">Começa com</option></select><input id="flV" placeholder="valor"></details>',
      [["OK", function (f) { var op = f.querySelector("#flOp").value, v = f.querySelector("#flV").value, ck = Array.prototype.filter.call(f.querySelectorAll(".fl-lista input"), function (x) { return x.checked; }).map(function (x) { return x.value; });
        self.feito(function () { if (!a.filtro && !tab) return; var alvo = tab ? null : a.filtro;
          var crit = op ? (op === "*" ? { op: "=", v1: "*" + v + "*" } : op === "ini" ? { op: "=", v1: v + "*" } : { op: op, v1: v }) : ck.length === lista.length ? null : { valores: ck };
          if (tab) { if (!a.filtro || a.filtro.r1 !== tab.r1) a.filtro = { r1: tab.r1, c1: tab.c1, r2: tab.fimDados(), c2: tab.c2, crit: {}, daTabela: true }; alvo = a.filtro; }
          if (crit) alvo.crit[c] = crit; else delete alvo.crit[c]; a.aplicaFiltro(); }); }],
       ["Limpar filtro", function () { self.feito(function () { if (a.filtro) { delete a.filtro.crit[c]; a.aplicaFiltro(); } }); }], ["Cancelar"]]);
    f.querySelector("#flTodos").onchange = function () { var on = this.checked; Array.prototype.forEach.call(f.querySelectorAll(".fl-lista input"), function (x) { x.checked = on; }); };
    f.querySelector("#flBusca").oninput = function () { var q = this.value.toLowerCase(); Array.prototype.forEach.call(f.querySelectorAll(".fl-lista label"), function (l) { var on = l.textContent.toLowerCase().indexOf(q) >= 0; l.style.display = on ? "" : "none"; l.querySelector("input").checked = on; }); };
    Array.prototype.forEach.call(f.querySelectorAll(".fl-ord button"), function (b) { b.onclick = function () { self.ui.fechaFolha(); self.feito(function () { a.classifica(F.r1 + 1, F.c1, F.r2, F.c2, [{ c: c, desc: b.dataset.o === "1" }]); }); }; });
  };
  // ---------------- localizar e substituir
  C.localizar = function (substituir) {
    var a = this.aba(), self = this;
    var f = this.ui.folha(substituir ? "Localizar e Substituir" : "Localizar", '<label>Localizar</label><input id="lcA">' + (substituir ? '<label>Substituir por</label><input id="lcB">' : "") + '<label class="ck"><input type="checkbox" id="lcInt"> Coincidir conteúdo da célula inteira</label><div class="msg" id="lcM" style="display:none"></div>',
      (substituir ? [["Substituir tudo", function (f) { var A = f.querySelector("#lcA").value, B = f.querySelector("#lcB").value, n = 0, inteira = f.querySelector("#lcInt").checked; if (!A) return false;
        var s = self.sel(), toda = s.r1 === s.r2 && s.c1 === s.c2, u = a.usado(), R = toda ? { r1: 0, c1: 0, r2: u.r2, c2: u.c2 } : self.selUsada();
        self.feito(function () { for (var r = R.r1; r <= R.r2; r++) for (var c = R.c1; c <= R.c2; c++) { var x = a.cel(r, c); if (!x || (x.v === null && !x.f)) continue; var t = x.f ? P.enParaPt(x.f) : a.textoEdicao(r, c);
          var re = new RegExp(inteira ? "^" + A.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$" : A.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"); if (re.test(t)) { a.digita(r, c, t.replace(re, B)); n++; } } });
        self.ui.aviso(n ? "Tudo pronto. Fizemos " + n + " substituições." : "Não encontramos nada para substituir.", n ? "ok" : ""); }]] : []).concat([["Localizar próxima", function (f) { var A = f.querySelector("#lcA").value.toLowerCase(), inteira = f.querySelector("#lcInt").checked; if (!A) return false;
        var s = self.sel(), u = a.usado(), ini = s.ar * 20000 + s.ac;
        var achados = []; for (var r = 0; r <= u.r2; r++) for (var c = 0; c <= u.c2; c++) { var t = a.texto(r, c).toLowerCase(), x = a.cel(r, c); var tf = x && x.f ? P.enParaPt(x.f).toLowerCase() : ""; if (inteira ? t === A : (t.indexOf(A) >= 0 || tf.indexOf(A) >= 0)) achados.push([r, c]); }
        var m = f.querySelector("#lcM"); m.style.display = "";
        if (!achados.length) { m.textContent = "Não encontramos o que você está procurando."; return false; }
        var prox = achados.filter(function (p) { return p[0] * 20000 + p[1] > ini; })[0] || achados[0]; a.sel = { r1: prox[0], c1: prox[1], r2: prox[0], c2: prox[1], ar: prox[0], ac: prox[1] }; self.g.seguir(); self.g.avisaSel();
        m.textContent = achados.length + " célula(s) encontrada(s). Ativa: " + P.colLetra(prox[1] + 1) + (prox[0] + 1) + "."; return false; }], ["Fechar"]]));
    setTimeout(function () { var i = f.querySelector("#lcA"); if (i) i.focus(); }, 50);
  };
  C.irPara = function () { var self = this; this.ui.pergunta("Ir para", "Referência (ex.: AZ300, Planilha2!B5 ou um nome)", "", function (t) { if (t) self.g.irPara(t); }); };

  // ---------------- Formatar Células (Ctrl+1)
  var CATS = [["Geral", "General"], ["Número", "0.00"], ["Moeda", '"R$" #,##0.00'], ["Contábil", '_-"R$"* #,##0.00_-;-"R$"* #,##0.00_-;_-"R$"* "-"??_-;_-@_-'], ["Data", "dd/mm/yyyy"], ["Hora", "hh:mm:ss"], ["Porcentagem", "0.00%"], ["Fração", "# ?/?"], ["Científico", "0.00E+00"], ["Texto", "@"], ["Especial", "00000-000"], ["Personalizado", null]];
  var EXEMPLOS = { "Data": ["dd/mm/yyyy", "d/m/yy", "dd/mmm", "dd/mmm/yy", "d \"de\" mmmm \"de\" yyyy", "dddd, d \"de\" mmmm \"de\" yyyy", "mmm/yy", "dd/mm/yyyy hh:mm"], "Hora": ["hh:mm", "hh:mm:ss", "h:mm AM/PM", "[h]:mm:ss", "mm:ss"], "Especial": ["00000-000", "000.000.000-00", "(00) 0000-0000", "(00) 00000-0000"],
    "Personalizado": ["General", "0", "0.00", "#,##0", "#,##0.00", "#,##0.00;[Red]-#,##0.00", "0%", "0.00%", "0.00E+00", "# ?/?", "dd/mm/yyyy", "hh:mm", "[h]:mm", "@", '"R$" #,##0.00', "00000-000", "0,0", '#,##0 "kg"', '[Blue]#,##0;[Red]-#,##0;0'] };
  C.formatarCelulas = function (aba0) {
    var a = this.aba(), s = this.sel(), self = this, x = a.cel(s.ar, s.ac), f0 = a.fmt(s.ar, s.ac), nf0 = a.formato(s.ar, s.ac), v0 = a.valor(s.ar, s.ac);
    var catIni = /^General$/i.test(nf0) ? "Geral" : nf0 === "@" ? "Texto" : /%/.test(nf0) ? "Porcentagem" : /E\+/.test(nf0) ? "Científico" : /\?\/\?/.test(nf0) ? "Fração" : /_-.*\*/.test(nf0) ? "Contábil" : /R\$/.test(nf0) ? "Moeda" : /[dy]/.test(nf0.replace(/"[^"]*"/g, "")) ? "Data" : /h|s/.test(nf0.replace(/"[^"]*"/g, "")) ? "Hora" : /^0+-0+$|^\(00\)/.test(nf0) ? "Especial" : /^[#0,.]+$/.test(nf0) ? "Número" : "Personalizado";
    var html = '<div class="fc-abas">' + ["Número", "Alinhamento", "Fonte", "Borda", "Preenchimento", "Proteção"].map(function (t, i) { return '<button class="fc-aba" data-t="' + i + '">' + t + "</button>"; }).join("") + "</div>" +
      '<div class="fc-pag" data-p="0"><div class="fc-num"><div class="fc-cats">' + CATS.map(function (c) { return '<button class="fc-cat' + (c[0] === catIni ? " on" : "") + '" data-c="' + c[0] + '">' + c[0] + "</button>"; }).join("") + '</div><div class="fc-det"><div class="fc-ex">Exemplo: <b id="fcEx"></b></div><div id="fcOpc"></div><label>Tipo (código do formato)</label><input id="fcTipo" value="' + esc(P.nfLocal(nf0)) + '"><div class="fc-lista" id="fcLista"></div></div></div></div>' +
      '<div class="fc-pag" data-p="1" hidden><label>Horizontal</label><select id="fcHa">' + [["General", "Geral"], ["Left", "Esquerda"], ["Center", "Centro"], ["Right", "Direita"], ["CenterAcrossSelection", "Centralizar seleção"]].map(function (o) { return '<option value="' + o[0] + '"' + ((f0.ha || "General") === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + '</select><label>Vertical</label><select id="fcVa">' + [["Top", "Superior"], ["Center", "Centro"], ["Bottom", "Inferior"]].map(function (o) { return '<option value="' + o[0] + '"' + ((f0.va || "Bottom") === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + '</select><label>Recuo</label><input id="fcRec" type="number" min="0" max="15" value="' + (f0.recuo || 0) + '"><label class="ck"><input type="checkbox" id="fcQuebra"' + (f0.quebra ? " checked" : "") + '> Quebrar texto automaticamente</label><label class="ck"><input type="checkbox" id="fcMescla"> Mesclar células</label></div>' +
      '<div class="fc-pag" data-p="2" hidden><label>Fonte</label><select id="fcFonte">' + ["Calibri", "Arial", "Times New Roman", "Courier New", "Georgia", "Verdana"].map(function (n) { return "<option" + ((f0.fonte || "Calibri") === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + '</select><label>Tamanho</label><input id="fcTam" type="number" min="6" max="72" value="' + (f0.tam || 11) + '"><label class="ck"><input type="checkbox" id="fcNeg"' + (f0.neg ? " checked" : "") + '> Negrito</label><label class="ck"><input type="checkbox" id="fcIt"' + (f0.ital ? " checked" : "") + '> Itálico</label><label class="ck"><input type="checkbox" id="fcSub"' + (f0.sub && f0.sub !== "None" ? " checked" : "") + '> Sublinhado</label><label class="ck"><input type="checkbox" id="fcTach"' + (f0.tach ? " checked" : "") + '> Tachado</label><label>Cor</label><input id="fcCor" type="color" value="' + (f0.cor || "#000000") + '"></div>' +
      '<div class="fc-pag" data-p="3" hidden><div class="fc-bordas">' + [["nenhuma", "Nenhuma"], ["contorno", "Contorno"], ["interna", "Interna"], ["todas", "Todas"], ["baixo", "Inferior"], ["dupla", "Inferior dupla"], ["grossa", "Contorno espesso"]].map(function (b) { return '<button class="sec fc-b" data-b="' + b[0] + '">' + b[1] + "</button>"; }).join("") + '</div><label>Cor da linha</label><input id="fcBcor" type="color" value="#000000"></div>' +
      '<div class="fc-pag" data-p="4" hidden><div class="fc-cores">' + ["", "#FFFFFF", "#F2F2F2", "#D9D9D9", "#FFF2CC", "#FFE699", "#FFC000", "#FCE4D6", "#F8CBAD", "#ED7D31", "#E2EFDA", "#C6E0B4", "#70AD47", "#DDEBF7", "#BDD7EE", "#4472C4", "#002060", "#C00000", "#7030A0", "#000000"].map(function (c) { return '<button class="fc-cor' + ((f0.fill || "") === c ? " on" : "") + '" data-c="' + c + '" style="background:' + (c || "linear-gradient(135deg,#fff 45%,#d33 50%,#fff 55%)") + '" aria-label="' + (c || "Sem cor") + '"></button>'; }).join("") + '</div><label>Outra cor</label><input id="fcFill" type="color" value="' + (f0.fill || "#FFFFFF") + '"></div>' +
      '<div class="fc-pag" data-p="5" hidden><label class="ck"><input type="checkbox" id="fcTrav"' + (f0.travada !== false ? " checked" : "") + '> Bloqueadas</label><label class="ck"><input type="checkbox" id="fcOcul"' + (f0.ocultaF ? " checked" : "") + '> Ocultas</label><p class="dica">Bloquear células ou ocultar fórmulas só tem efeito depois de proteger a planilha (Revisão › Proteger Planilha).</p></div>';
    var borda = null, fill = undefined;
    var f = this.ui.folha("Formatar Células", html, [["OK", function (f) {
      var nf = P.nfDeLocal(f.querySelector("#fcTipo").value || "Geral");
      self.feito(function () {
        self.cadaCel(function (r, c) { var y = a.garante(r, c); y.nf = /^General$/i.test(nf) ? undefined : nf;
          a.poeFmt(r, c, "ha", f.querySelector("#fcHa").value === "General" ? null : f.querySelector("#fcHa").value); a.poeFmt(r, c, "va", f.querySelector("#fcVa").value === "Bottom" ? null : f.querySelector("#fcVa").value);
          a.poeFmt(r, c, "recuo", +f.querySelector("#fcRec").value || null); a.poeFmt(r, c, "quebra", f.querySelector("#fcQuebra").checked || null);
          a.poeFmt(r, c, "fonte", f.querySelector("#fcFonte").value === "Calibri" ? null : f.querySelector("#fcFonte").value); a.poeFmt(r, c, "tam", +f.querySelector("#fcTam").value === 11 ? null : +f.querySelector("#fcTam").value);
          a.poeFmt(r, c, "neg", f.querySelector("#fcNeg").checked || null); a.poeFmt(r, c, "ital", f.querySelector("#fcIt").checked || null); a.poeFmt(r, c, "sub", f.querySelector("#fcSub").checked ? "Single" : null); a.poeFmt(r, c, "tach", f.querySelector("#fcTach").checked || null);
          var cor = f.querySelector("#fcCor").value.toUpperCase(); a.poeFmt(r, c, "cor", cor === "#000000" ? null : cor);
          if (fill !== undefined) a.poeFmt(r, c, "fill", fill || null);
          a.poeFmt(r, c, "travada", f.querySelector("#fcTrav").checked ? null : false); a.poeFmt(r, c, "ocultaF", f.querySelector("#fcOcul").checked || null); });
        if (borda) self.bordas(borda, f.querySelector("#fcBcor").value, true);
        if (f.querySelector("#fcMescla").checked) { var s2 = self.selUsada(); a.mescla(s2.r1, s2.c1, s2.r2, s2.c2); }
      });
    }], ["Cancelar"]]);
    function mostraPag(i) { Array.prototype.forEach.call(f.querySelectorAll(".fc-pag"), function (p) { p.hidden = +p.dataset.p !== i; }); Array.prototype.forEach.call(f.querySelectorAll(".fc-aba"), function (b) { b.classList.toggle("on", +b.dataset.t === i); }); }
    Array.prototype.forEach.call(f.querySelectorAll(".fc-aba"), function (b) { b.onclick = function () { mostraPag(+b.dataset.t); }; });
    mostraPag(aba0 || 0);
    var tipo = f.querySelector("#fcTipo"), ex = f.querySelector("#fcEx"), lista = f.querySelector("#fcLista"), opc = f.querySelector("#fcOpc");
    function exemplo() { try { ex.textContent = P.formata(typeof v0 === "number" ? v0 : v0 === null ? 1234.5 : v0, P.nfDeLocal(tipo.value || "Geral")) || " "; } catch (e) { ex.textContent = "?"; } }
    function cat(nome) {
      Array.prototype.forEach.call(f.querySelectorAll(".fc-cat"), function (b) { b.classList.toggle("on", b.dataset.c === nome); });
      var c = CATS.filter(function (x) { return x[0] === nome; })[0];
      opc.innerHTML = nome === "Número" ? '<label>Casas decimais</label><input id="fcDec" type="number" min="0" max="10" value="2"><label class="ck"><input type="checkbox" id="fcMil"> Usar separador de 1000 (.)</label>' : nome === "Moeda" || nome === "Contábil" || nome === "Porcentagem" ? '<label>Casas decimais</label><input id="fcDec" type="number" min="0" max="10" value="2">' : "";
      var ls = EXEMPLOS[nome] || []; lista.innerHTML = ls.map(function (t) { return '<button class="fc-it" data-t="' + esc(P.nfLocal(t)) + '">' + esc(P.nfLocal(t)) + "</button>"; }).join("");
      Array.prototype.forEach.call(lista.querySelectorAll(".fc-it"), function (b) { b.onclick = function () { tipo.value = b.dataset.t; exemplo(); }; });
      if (c && c[1] && nome !== catIni) tipo.value = P.nfLocal(c[1]);
      var dec = opc.querySelector("#fcDec"), mil = opc.querySelector("#fcMil");
      function remonta() { var d = +dec.value, z = d ? "." + "0".repeat(d) : ""; var nf = nome === "Número" ? (mil && mil.checked ? "#,##0" : "0") + z : nome === "Moeda" ? '"R$" #,##0' + z : nome === "Porcentagem" ? "0" + z + "%" : '_-"R$"* #,##0' + z + '_-;-"R$"* #,##0' + z + '_-;_-"R$"* "-"??_-;_-@_-'; tipo.value = P.nfLocal(nf); exemplo(); }
      if (dec) { dec.oninput = remonta; if (mil) mil.onchange = remonta; }
      exemplo();
    }
    Array.prototype.forEach.call(f.querySelectorAll(".fc-cat"), function (b) { b.onclick = function () { catIni = ""; cat(b.dataset.c); }; });
    tipo.oninput = exemplo; cat(catIni);
    Array.prototype.forEach.call(f.querySelectorAll(".fc-b"), function (b) { b.onclick = function () { borda = b.dataset.b; Array.prototype.forEach.call(f.querySelectorAll(".fc-b"), function (x) { x.classList.toggle("on", x === b); }); }; });
    Array.prototype.forEach.call(f.querySelectorAll(".fc-cor"), function (b) { b.onclick = function () { fill = b.dataset.c; Array.prototype.forEach.call(f.querySelectorAll(".fc-cor"), function (x) { x.classList.toggle("on", x === b); }); }; });
    f.querySelector("#fcFill").oninput = function () { fill = this.value.toUpperCase(); };
  };
  C.bordas = function (tipo, cor, dentro) {
    var a = this.aba(), s = this.selUsada(), self = this; cor = (cor || "#000000").toUpperCase();
    function faz() {
      var R = P.planilhaDe(a).getRange(P.endA1(s.r1, s.c1, s.r2, s.c2)), B = R.format.borders;
      var tudo = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];
      if (tipo === "nenhuma") { for (var r = s.r1; r <= s.r2; r++) for (var c = s.c1; c <= s.c2; c++) a.poeFmt(r, c, "bordas", null); return; }
      var lados = tipo === "contorno" || tipo === "grossa" ? tudo.slice(0, 4) : tipo === "interna" ? tudo.slice(4) : tipo === "baixo" || tipo === "dupla" ? ["EdgeBottom"] : tudo;
      lados.forEach(function (n) { var b = B.getItem(n); b.style = tipo === "dupla" ? "Double" : "Continuous"; b.color = cor; b.weight = tipo === "grossa" ? "Thick" : "Thin"; });
    }
    if (dentro) faz(); else this.feito(faz);
  };
  // ---------------- formatação condicional
  C.cfDialogo = function (tipo) {
    var a = this.aba(), self = this, s = this.selUsada();
    var cores = '<label>Formatar com</label><select id="cfCor"><option value="#FFC7CE|#9C0006">Preenchimento vermelho claro e texto vermelho escuro</option><option value="#FFEB9C|#9C5700">Preenchimento amarelo e texto amarelo escuro</option><option value="#C6EFCE|#006100">Preenchimento verde e texto verde escuro</option><option value="#FFC7CE|">Preenchimento vermelho claro</option><option value="|#C00000">Texto vermelho</option></select>';
    function fmtDe(f) { var p = f.querySelector("#cfCor").value.split("|"); var o = {}; if (p[0]) o.fill = p[0]; if (p[1]) o.cor = p[1]; return o; }
    function cria(reg) { self.feito(function () { a.cfs.push(Object.assign({ r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2 }, reg)); }); }
    var T = {
      maior: ["É Maior do que", "maior"], menor: ["É Menor do que", "menor"], igual: ["É Igual a", "igual"], entre: ["Está Entre", "entre"]
    };
    if (T[tipo]) { this.ui.folha(T[tipo][0], '<label>Formatar células que são ' + T[tipo][0].toLowerCase() + ":</label><input id=\"cfA\">" + (tipo === "entre" ? '<label>e</label><input id="cfB">' : "") + cores,
      [["OK", function (f) { var A = f.querySelector("#cfA").value, B = f.querySelector("#cfB") && f.querySelector("#cfB").value; cria({ tipo: "valor", op: T[tipo][1], f1: A.charAt(0) === "=" ? P.ptParaEn(A) : A, f2: B && B.charAt(0) === "=" ? P.ptParaEn(B) : B, fmt: fmtDe(f), officeTipo: "CellValue", opOffice: { maior: "GreaterThan", menor: "LessThan", igual: "EqualTo", entre: "Between" }[tipo] }); }], ["Cancelar"]]); return; }
    if (tipo === "texto") { this.ui.folha("Texto que Contém", '<label>Formatar células que contêm o texto:</label><input id="cfA">' + cores, [["OK", function (f) { cria({ tipo: "texto", op: "contem", texto: f.querySelector("#cfA").value, fmt: fmtDe(f), officeTipo: "TextComparison" }); }], ["Cancelar"]]); return; }
    if (tipo === "dup") { this.ui.folha("Valores Duplicados", '<label>Formatar células que contêm:</label><select id="cfD"><option value="dup">Duplicados</option><option value="unico">Exclusivos</option></select>' + cores, [["OK", function (f) { cria({ tipo: "dup", dup: f.querySelector("#cfD").value, fmt: fmtDe(f), officeTipo: "PresetCriteria", criterio: f.querySelector("#cfD").value === "dup" ? "DuplicateValues" : "UniqueValues" }); }], ["Cancelar"]]); return; }
    if (tipo === "topo" || tipo === "baixo") { this.ui.folha(tipo === "topo" ? "10 Primeiros Itens" : "10 Últimos Itens", '<label>Formatar as células que se classificam como ' + (tipo === "topo" ? "superiores" : "inferiores") + ':</label><input id="cfN" type="number" value="10" min="1">' + cores, [["OK", function (f) { cria({ tipo: "topo", n: +f.querySelector("#cfN").value || 10, baixo: tipo === "baixo", fmt: fmtDe(f), officeTipo: "TopBottom", tipoTopo: tipo === "topo" ? "TopItems" : "BottomItems" }); }], ["Cancelar"]]); return; }
    if (tipo === "media") { this.ui.escolha("Acima ou abaixo da média", [["Acima da Média", "acima"], ["Abaixo da Média", "abaixo"]], function (m) { cria({ tipo: "media", media: m, fmt: { fill: "#FFC7CE", cor: "#9C0006" }, officeTipo: "PresetCriteria", criterio: m === "acima" ? "AboveAverage" : "BelowAverage" }); }); return; }
    if (tipo === "barra") { this.ui.escolha("Barras de Dados", [["Azul", "#638EC6"], ["Verde", "#63C384"], ["Vermelha", "#FF555A"], ["Laranja", "#FFB628"], ["Roxa", "#D6007B"]], function (c) { cria({ tipo: "barra", cor: c, officeTipo: "DataBar" }); }); return; }
    if (tipo === "escala") { this.ui.escolha("Escalas de Cor", [["Verde - Amarelo - Vermelho", "#63BE7B,#FFEB84,#F8696B"], ["Vermelho - Amarelo - Verde", "#F8696B,#FFEB84,#63BE7B"], ["Verde - Branco", "#FFFFFF,#63BE7B"], ["Branco - Vermelho", "#FFFFFF,#F8696B"]], function (c) { cria({ tipo: "escala", cores: c.split(","), officeTipo: "ColorScale" }); }); return; }
    if (tipo === "icones") { this.ui.escolha("Conjuntos de Ícones", [["3 Setas (coloridas)", "setas"], ["3 Sinais de Trânsito", "sinais"], ["3 Estrelas", "estrelas"]], function (c) { cria({ tipo: "icones", icones: c === "setas" ? ["▲", "▶", "▼"] : c === "estrelas" ? ["★", "⯪", "☆"] : ["●", "●", "●"], officeTipo: "IconSet", estiloIcone: c === "setas" ? "ThreeArrows" : c === "estrelas" ? "ThreeStars" : "ThreeTrafficLights1" }); }); return; }
    if (tipo === "formula") { this.ui.folha("Nova Regra de Formatação", '<p class="dica">Usar uma fórmula para determinar quais células devem ser formatadas. Escreva a fórmula para a primeira célula da seleção (' + P.colLetra(s.c1 + 1) + (s.r1 + 1) + ").</p><label>Formatar valores em que esta fórmula é verdadeira:</label><input id=\"cfF\" value=\"=\">" + cores,
      [["OK", function (f) { var t = f.querySelector("#cfF").value; try { P.parse(P.ptParaEn(t)); } catch (e) { self.ui.aviso("Há um problema com esta fórmula."); return false; } cria({ tipo: "formula", formula: P.ptParaEn(t), fmt: fmtDe(f), officeTipo: "Custom" }); }], ["Cancelar"]]); return; }
    if (tipo === "limpar") { this.feito(function () { a.cfs = a.cfs.filter(function (f) { return f.r2 < s.r1 || f.r1 > s.r2 || f.c2 < s.c1 || f.c1 > s.c2; }); }); return; }
    if (tipo === "limparTudo") { this.feito(function () { a.cfs = []; }); return; }
  };
  C.menuCF = function () { var self = this; this.ui.menuLista("Formatação Condicional", [
    ["Realçar Regras das Células › É Maior do que...", function () { self.cfDialogo("maior"); }], ["Realçar Regras das Células › É Menor do que...", function () { self.cfDialogo("menor"); }], ["Realçar Regras das Células › Está Entre...", function () { self.cfDialogo("entre"); }],
    ["Realçar Regras das Células › É Igual a...", function () { self.cfDialogo("igual"); }], ["Realçar Regras das Células › Texto que Contém...", function () { self.cfDialogo("texto"); }], ["Realçar Regras das Células › Valores Duplicados...", function () { self.cfDialogo("dup"); }],
    ["Regras de Primeiros/Últimos › 10 Primeiros Itens...", function () { self.cfDialogo("topo"); }], ["Regras de Primeiros/Últimos › 10 Últimos Itens...", function () { self.cfDialogo("baixo"); }], ["Regras de Primeiros/Últimos › Acima/Abaixo da Média...", function () { self.cfDialogo("media"); }],
    ["Barras de Dados", function () { self.cfDialogo("barra"); }], ["Escalas de Cor", function () { self.cfDialogo("escala"); }], ["Conjuntos de Ícones", function () { self.cfDialogo("icones"); }],
    ["Nova Regra... (usar uma fórmula)", function () { self.cfDialogo("formula"); }], ["Limpar Regras das Células Selecionadas", function () { self.cfDialogo("limpar"); }], ["Limpar Regras da Planilha Inteira", function () { self.cfDialogo("limparTudo"); }]]); };
  // ---------------- validação de dados
  C.validacao = function () {
    var a = this.aba(), s = this.selUsada(), self = this, V = a.validacaoEm(s.r1, s.c1) || {};
    var tipos = [["qualquer", "Qualquer valor"], ["inteiro", "Número inteiro"], ["decimal", "Decimal"], ["lista", "Lista"], ["data", "Data"], ["hora", "Hora"], ["tamanho", "Comprimento do texto"], ["personalizado", "Personalizado"]];
    var ops = [["entre", "está entre"], ["fora", "não está entre"], ["igual", "é igual a"], ["diferente", "é diferente de"], ["maior", "é maior do que"], ["menor", "é menor do que"], ["maiorIgual", "é maior ou igual a"], ["menorIgual", "é menor ou igual a"]];
    var f = this.ui.folha("Validação de Dados", '<label>Permitir</label><select id="vdT">' + tipos.map(function (t) { return '<option value="' + t[0] + '"' + ((V.tipo || "qualquer") === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select>" +
      '<div id="vdOp"><label>Dados</label><select id="vdO">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + ((V.op || "entre") === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + '</select></div><label id="vdL1">Mínimo</label><input id="vd1" value="' + esc(V.tipo === "lista" ? (V.fonte ? P.enParaPt(V.fonte) : (V.lista || []).join(";")) : (V.f1 && String(V.f1).charAt(0) === "=" ? P.enParaPt(V.f1) : V.f1 || "")) + '"><div id="vdB"><label>Máximo</label><input id="vd2" value="' + esc(V.f2 || "") + '"></div>' +
      '<details><summary>Mensagem de entrada e Alerta de erro</summary><label>Título da mensagem de entrada</label><input id="vdPt"><label>Mensagem de entrada</label><input id="vdPm"><label>Estilo do alerta</label><select id="vdEs"><option value="Stop">Parar</option><option value="Warning">Aviso</option><option value="Information">Informações</option></select><label>Título do alerta</label><input id="vdEt"><label>Mensagem de erro</label><input id="vdEm"></details>',
      [["OK", function (f) { var t = f.querySelector("#vdT").value, v1 = f.querySelector("#vd1").value, v2 = f.querySelector("#vd2").value, op = f.querySelector("#vdO").value;
        self.feito(function () { a.valids = a.valids.filter(function (v) { return !(v.r1 >= s.r1 && v.r2 <= s.r2 && v.c1 >= s.c1 && v.c2 <= s.c2); });
          if (t === "qualquer") return;
          var reg = { r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2, tipo: t, op: op };
          if (t === "lista") { if (v1.charAt(0) === "=") reg.fonte = P.ptParaEn(v1); else reg.lista = v1.split(";").map(function (x) { return x.trim(); }).filter(Boolean); reg.seta = true; }
          else if (t === "personalizado") reg.f1 = P.ptParaEn(v1.charAt(0) === "=" ? v1 : "=" + v1);
          else { reg.f1 = v1.charAt(0) === "=" ? P.ptParaEn(v1) : v1; reg.f2 = v2.charAt(0) === "=" ? P.ptParaEn(v2) : v2; reg.opOffice = { entre: "Between", fora: "NotBetween", igual: "EqualTo", diferente: "NotEqualTo", maior: "GreaterThan", menor: "LessThan", maiorIgual: "GreaterThanOrEqualTo", menorIgual: "LessThanOrEqualTo" }[op]; }
          var pt = f.querySelector("#vdPt").value, pm = f.querySelector("#vdPm").value; if (pt || pm) reg.aviso = { showPrompt: true, title: pt, message: pm };
          reg.alerta = { showAlert: true, style: f.querySelector("#vdEs").value, title: f.querySelector("#vdEt").value, message: f.querySelector("#vdEm").value };
          a.valids.push(reg); }); }], ["Limpar tudo", function () { self.feito(function () { a.valids = a.valids.filter(function (v) { return v.r2 < s.r1 || v.r1 > s.r2 || v.c2 < s.c1 || v.c1 > s.c2; }); }); }], ["Cancelar"]]);
    function ajusta() { var t = f.querySelector("#vdT").value, op = f.querySelector("#vdO").value; f.querySelector("#vdOp").style.display = /inteiro|decimal|data|hora|tamanho/.test(t) ? "" : "none";
      f.querySelector("#vdL1").textContent = t === "lista" ? "Fonte (separe com ; ou use =A1:A5)" : t === "personalizado" ? "Fórmula" : /entre|fora/.test(op) ? "Mínimo" : "Valor";
      f.querySelector("#vd1").parentNode && (f.querySelector("#vd1").style.display = t === "qualquer" ? "none" : ""); f.querySelector("#vdL1").style.display = t === "qualquer" ? "none" : "";
      f.querySelector("#vdB").style.display = /inteiro|decimal|data|hora|tamanho/.test(t) && /entre|fora/.test(op) ? "" : "none"; }
    f.querySelector("#vdT").onchange = ajusta; f.querySelector("#vdO").onchange = ajusta; ajusta();
  };
  // ---------------- nomes, tabela, gráfico, proteção, congelar
  C.gerenciadorNomes = function () {
    var p = this.pasta, self = this, a = this.aba();
    var lista = Object.keys(p.nomes).map(function (k) { return p.nomes[k]; });
    var f = this.ui.folha("Gerenciador de Nomes", (lista.length ? '<div class="gn">' + lista.map(function (d, i) { var v = ""; try { var r = P.avalia(P.parse(d.f), { pasta: p, aba: a, r: 0, c: 0, vars: null }); v = r instanceof P.Ref ? P.txt(P.um(r)) : P.txt(P.um(r)); } catch (e) {}
      return '<div class="gn-l"><b>' + esc(d.nome) + "</b><small>" + esc(P.enParaPt(d.f)) + (d.aba ? " · escopo " + esc(d.aba.nome) : "") + '</small><button class="sec" data-i="' + i + '">Excluir</button></div>'; }).join("") + "</div>" : '<p class="dica">Ainda não há nomes. Selecione as células e digite o nome na Caixa de Nome, ou use Novo.</p>') +
      '<details><summary>Novo nome</summary><label>Nome</label><input id="gnN"><label>Refere-se a</label><input id="gnR" value="=' + esc(nomeAbaRef(a) + "!" + absSel(a.sel)) + '"></details>',
      [["Criar", function (f) { var n = f.querySelector("#gnN").value.trim(), r = f.querySelector("#gnR").value.trim(); if (!n) return; if (!/^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*$/.test(n) || /^[A-Za-z]{1,3}\d+$/.test(n)) { self.ui.aviso("O nome inserido não é válido."); return false; } self.feito(function () { p.defineNome(n, P.ptParaEn(r.charAt(0) === "=" ? r : "=" + r)); }); }], ["Fechar"]]);
    Array.prototype.forEach.call(f.querySelectorAll(".gn-l button"), function (b) { b.onclick = function () { var d = lista[+b.dataset.i]; self.feito(function () { Object.keys(p.nomes).forEach(function (k) { if (p.nomes[k] === d) delete p.nomes[k]; }); }); b.parentNode.remove(); }; });
  };
  function absSel(s) { return "$" + P.colLetra(s.c1 + 1) + "$" + (s.r1 + 1) + (s.r1 !== s.r2 || s.c1 !== s.c2 ? ":$" + P.colLetra(Math.min(s.c2, 16383) + 1) + "$" + (Math.min(s.r2, 1048575) + 1) : ""); }
  function nomeAbaRef(a) { return /^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*$/.test(a.nome) && !/^[A-Za-z]{1,3}\d+$/.test(a.nome) ? a.nome : "'" + a.nome.replace(/'/g, "''") + "'"; }
  C.criarDaSelecao = function () {
    var a = this.aba(), s = this.selUsada(), p = this.pasta, self = this;
    this.ui.folha("Criar Nomes a partir da Seleção", '<p class="dica">Criar nomes a partir dos valores na:</p><label class="ck"><input type="checkbox" id="cnL" checked> Linha superior</label><label class="ck"><input type="checkbox" id="cnE"> Coluna esquerda</label>',
      [["OK", function (f) { var sup = f.querySelector("#cnL").checked, esq = f.querySelector("#cnE").checked, n = 0;
        self.feito(function () {
          if (sup) for (var c = s.c1 + (esq ? 1 : 0); c <= s.c2; c++) { var nm = limpaNome(a.valor(s.r1, c)); if (!nm) continue; p.defineNome(nm, "=" + nomeAbaRef(a) + "!" + absSel({ r1: s.r1 + 1, c1: c, r2: s.r2, c2: c })); n++; }
          if (esq) for (var r = s.r1 + (sup ? 1 : 0); r <= s.r2; r++) { var nm2 = limpaNome(a.valor(r, s.c1)); if (!nm2) continue; p.defineNome(nm2, "=" + nomeAbaRef(a) + "!" + absSel({ r1: r, c1: s.c1 + 1, r2: r, c2: s.c2 })); n++; }
        }); self.ui.aviso(n + " nome(s) criado(s).", "ok"); }], ["Cancelar"]]);
  };
  function limpaNome(v) { var t = P.txt(v || "").trim().replace(/\s+/g, "_").replace(/[^A-Za-zÀ-ÿ0-9_.]/g, ""); if (!t) return ""; if (/^\d/.test(t)) t = "_" + t; return t; }
  C.criarTabela = function () {
    var a = this.aba(), s = this.sel(), self = this, R = s.r1 === s.r2 && s.c1 === s.c2 ? a.regiao(s.ar, s.ac) : this.selUsada();
    if (this.pasta.tabelaEm(a, s.ar, s.ac)) { this.ui.aviso("A seleção já está numa tabela."); return; }
    this.ui.folha("Criar Tabela", '<label>Onde estão os dados da tabela?</label><input id="ctR" value="=' + absSel(R) + '"><label class="ck"><input type="checkbox" id="ctC" checked> Minha tabela tem cabeçalhos</label>',
      [["OK", function (f) { var x = P.ptParaEn(f.querySelector("#ctR").value), ref = P.avalia(P.parse(x.charAt(0) === "=" ? x : "=" + x), { pasta: self.pasta, aba: a, r: 0, c: 0, vars: null });
        if (!(ref instanceof P.Ref)) { self.ui.aviso("Referência inválida."); return false; }
        self.feito(function () { var t = self.pasta.novaTabela(a, ref.r1, ref.c1, ref.r2, ref.c2, f.querySelector("#ctC").checked); self.g.op.tabelaAtiva = t; }); self.ui.aviso("Tabela criada. Dê um nome a ela em Design da Tabela (aba Tabela na Fita).", "ok"); }], ["Cancelar"]]);
  };
  C.designTabela = function () {
    var a = this.aba(), s = this.sel(), t = this.pasta.tabelaEm(a, s.ar, s.ac), self = this;
    if (!t) { this.ui.aviso("Clique dentro de uma tabela."); return; }
    var f = this.ui.folha("Design da Tabela", '<label>Nome da Tabela</label><input id="dtN" value="' + esc(t.nome) + '"><label class="ck"><input type="checkbox" id="dtT"' + (t.totais ? " checked" : "") + '> Linha de Totais</label><label class="ck"><input type="checkbox" id="dtL"' + (t.listras ? " checked" : "") + '> Linhas em Tiras</label><label class="ck"><input type="checkbox" id="dtF"' + (t.filtro ? " checked" : "") + '> Botão de Filtro</label><label>Estilo</label><select id="dtE">' + ["TableStyleMedium2", "TableStyleMedium3", "TableStyleMedium4", "TableStyleMedium6", "TableStyleLight1", "TableStyleDark1"].map(function (e) { return "<option" + (t.estilo === e ? " selected" : "") + ">" + e + "</option>"; }).join("") + '</select><button class="sec" id="dtConv">Converter em Intervalo</button>',
      [["OK", function (f) { var n = f.querySelector("#dtN").value.trim(); if (!/^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*$/.test(n)) { self.ui.aviso("Nome de tabela inválido."); return false; }
        self.feito(function () { var ob = P.planilhaDe(a).tables.getItem(t.nome); if (n !== t.nome) ob.name = n; t.poeTotais(f.querySelector("#dtT").checked); t.listras = f.querySelector("#dtL").checked; t.filtro = f.querySelector("#dtF").checked; t.estilo = f.querySelector("#dtE").value; }); }], ["Fechar"]]);
    f.querySelector("#dtConv").onclick = function () { self.ui.fechaFolha(); self.feito(function () { self.pasta.tabelas.splice(self.pasta.tabelas.indexOf(t), 1); }); };
  };
  C.inserirGrafico = function (tipo) {
    var a = this.aba(), s = this.sel(), self = this, R = s.r1 === s.r2 && s.c1 === s.c2 ? a.regiao(s.ar, s.ac) : this.selUsada();
    if (a.vazia(R.r1, R.c1) && R.r1 === R.r2) { this.ui.aviso("Selecione os dados do gráfico antes."); return; }
    function cria(t) { self.feito(function () { var g = P.planilhaDe(a).charts.add(t, P.planilhaDe(a).getRange(P.endA1(R.r1, R.c1, R.r2, R.c2)), "Auto"); var x = P.planilhaDe(a).getRange(P.endA1(R.r1, R.c2 + 2, R.r1, R.c2 + 2)); g.top = x.top; g.left = x.left; }); }
    if (tipo) { cria(tipo); return; }
    this.ui.escolha("Inserir Gráfico", [["Colunas Agrupadas", "ColumnClustered"], ["Colunas Empilhadas", "ColumnStacked"], ["Barras Agrupadas", "BarClustered"], ["Linhas com Marcadores", "LineMarkers"], ["Pizza", "Pie"], ["Rosca", "Doughnut"], ["Área", "Area"], ["Dispersão (X Y)", "XYScatter"], ["Cascata", "Waterfall"]], cria);
  };
  C.editarGrafico = function (g) {
    var a = this.aba(), self = this;
    var f = this.ui.folha("Elementos do Gráfico", '<label>Título do Gráfico</label><input id="egT" value="' + esc(g.titulo.texto) + '"><label class="ck"><input type="checkbox" id="egR"' + (g.rotulos ? " checked" : "") + '> Rótulos de Dados</label><label class="ck"><input type="checkbox" id="egL"' + (g.legenda.visivel ? " checked" : "") + '> Legenda</label>' +
      '<label>Tipo</label><select id="egTi">' + [["ColumnClustered", "Colunas"], ["ColumnStacked", "Colunas empilhadas"], ["BarClustered", "Barras"], ["LineMarkers", "Linhas"], ["Pie", "Pizza"], ["Doughnut", "Rosca"], ["Area", "Área"], ["XYScatter", "Dispersão"], ["Waterfall", "Cascata"]].map(function (o) { return '<option value="' + o[0] + '"' + (g.tipo === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + '</select>' +
      '<label>Eixo vertical: mínimo</label><input id="egMin" type="number" value="' + (g.eixo.valor && g.eixo.valor.minimum != null ? g.eixo.valor.minimum : "") + '"><label>Título do eixo vertical</label><input id="egEv" value="' + esc((g.eixo.valor || {}).titulo || "") + '"><label class="ck"><input type="checkbox" id="egLin"' + (g.porLinhas ? " checked" : "") + '> Alternar Linha/Coluna</label><button class="sec" id="egDel">Excluir gráfico</button>',
      [["OK", function (f) { self.feito(function () { var ch = P.planilhaDe(a).charts.getItem(g.nome); ch.title.text = f.querySelector("#egT").value; ch.dataLabels.showValue = f.querySelector("#egR").checked; g.rotulos = f.querySelector("#egR").checked; ch.legend.visible = f.querySelector("#egL").checked; ch.chartType = f.querySelector("#egTi").value;
        var mn = f.querySelector("#egMin").value; ch.axes.valueAxis.minimum = mn === "" ? null : +mn; ch.axes.valueAxis.title.text = f.querySelector("#egEv").value; g.porLinhas = f.querySelector("#egLin").checked; }); }], ["Fechar"]]);
    f.querySelector("#egDel").onclick = function () { self.ui.fechaFolha(); self.feito(function () { a.graficos.splice(a.graficos.indexOf(g), 1); }); };
  };
  C.proteger = function () {
    var a = this.aba(), self = this;
    if (a.protegida) { var exige = a.protecao && a.protecao.senha; if (!exige) { this.feito(function () { a.protegida = false; }); this.ui.aviso("Planilha desprotegida.", "ok"); return; }
      this.ui.pergunta("Desproteger Planilha", "Senha", "", function (s) { if (s !== a.protecao.senha) { self.ui.aviso("A senha fornecida não está correta."); return; } self.g._liberaProtecao = true; self.feito(function () { a.protegida = false; }); self.g._liberaProtecao = false; }, true); return; }
    this.ui.folha("Proteger Planilha", '<label>Senha para desproteger a planilha (opcional)</label><input id="ppS" type="password" autocomplete="new-password"><p class="dica">Só as células com Bloqueadas desmarcado (Formatar Células › Proteção) continuam editáveis.</p>',
      [["OK", function (f) { var s = f.querySelector("#ppS").value; self.feito(function () { a.protegida = true; a.protecao = { opcoes: {}, senha: s || null }; }); self.ui.aviso("Planilha protegida.", "ok"); }], ["Cancelar"]]);
  };
  C.congelar = function (modo) { var a = this.aba(), s = a.sel; this.feito(function () { a.congela = modo === "lin" ? { l: 1, c: 0 } : modo === "col" ? { l: 0, c: 1 } : modo === "nada" || (a.congela.l || a.congela.c) ? { l: 0, c: 0 } : { l: s.ar, c: s.ac }; }); this.g.el.rola.scrollTop = 0; this.g.el.rola.scrollLeft = 0; };
  C.larguraColuna = function () { var a = this.aba(), s = a.sel, self = this; this.ui.pergunta("Largura da Coluna", "Largura (em caracteres)", String(Math.round(a.largura(s.ac) / 7)), function (v) { var n = parseFloat(String(v).replace(",", ".")); if (isNaN(n)) return; self.feito(function () { for (var c = s.c1; c <= Math.min(s.c2, s.c1 + 300); c++) a.larg[c] = Math.round(n * 7 + 5); }); }); };
  C.alturaLinha = function () { var a = this.aba(), s = a.sel, self = this; this.ui.pergunta("Altura da Linha", "Altura (em pontos)", String(Math.round(a.altura(s.ar) * .75)), function (v) { var n = parseFloat(String(v).replace(",", ".")); if (isNaN(n)) return; self.feito(function () { for (var r = s.r1; r <= Math.min(s.r2, s.r1 + 2000); r++) a.alt[r] = Math.round(n / .75); }); }); };
  C.autoAjuste = function () { var a = this.aba(), s = this.selUsada(); this.feito(function () { for (var c = s.c1; c <= Math.min(s.c2, s.c1 + 200); c++) P.autoAjusta(a, c); }); };
  C.pincel = function () { var a = this.aba(), s = this.selUsada(), self = this; var dados = a.copia(s.r1, s.c1, s.r2, s.c2); this.ui.aviso("Pincel: toque nas células que vão receber o formato.", "dica"); this.g.op.depoisToque = function () { var t = self.sel(); self.feito(function () { a.cola(dados, t.ar, t.ac, "formatos"); }); }; };
  C.removerDuplicatas = function () { var a = this.aba(), s = this.sel(), self = this, R = s.r1 === s.r2 && s.c1 === s.c2 ? a.regiao(s.ar, s.ac) : this.selUsada();
    var cols = []; for (var c = R.c1; c <= R.c2; c++) cols.push(c);
    this.ui.folha("Remover Duplicatas", '<label class="ck"><input type="checkbox" id="rdC" checked> Meus dados contêm cabeçalhos</label>' + cols.map(function (c) { return '<label class="ck"><input type="checkbox" class="rdc" value="' + c + '" checked> ' + esc(P.txt(a.valor(R.r1, c) || "Coluna " + P.colLetra(c + 1))) + "</label>"; }).join(""),
      [["OK", function (f) { var ks = Array.prototype.filter.call(f.querySelectorAll(".rdc"), function (x) { return x.checked; }).map(function (x) { return +x.value - R.c1; }); var res; self.feito(function () { res = P.planilhaDe(a).getRange(P.endA1(R.r1, R.c1, R.r2, R.c2)).removeDuplicates(ks, f.querySelector("#rdC").checked); }); if (res) self.ui.aviso(res.removed + " valores duplicados encontrados e removidos; " + res.uniqueRemaining + " valores exclusivos permanecem.", "ok"); }], ["Cancelar"]]); };
  C.textoParaColunas = function () { var a = this.aba(), s = this.selUsada(), self = this;
    this.ui.folha("Converter Texto em Colunas", '<label>Delimitador</label><select id="tcD"><option value=";">Ponto e vírgula</option><option value=",">Vírgula</option><option value=" ">Espaço</option><option value="\t">Tabulação</option><option value="-">Hífen</option><option value="/">Barra</option></select>',
      [["Concluir", function (f) { var d = f.querySelector("#tcD").value; self.feito(function () { for (var r = s.r1; r <= s.r2; r++) { var t = P.txt(a.valor(r, s.c1) || ""); if (!t) continue; t.split(d).forEach(function (p, j) { a.digita(r, s.c1 + j, p.trim()); }); } }); }], ["Cancelar"]]); };
  C.preenchimentoRelampago = function () {
    // Ctrl+E: aprende com os exemplos digitados na coluna e completa (padrões simples: pedaço por separador, maiúsculas, juntar colunas)
    var a = this.aba(), s = a.sel, c = s.ac, self = this, R = a.regiao(s.ar, c - 1 >= 0 ? c - 1 : c), ex = [];
    for (var r = R.r1; r <= R.r2; r++) if (a.temConteudo(r, c)) ex.push(r);
    if (!ex.length) { this.ui.aviso("Digite um ou dois exemplos na coluna e depois use Ctrl+E."); return; }
    var fontes = function (r) { var o = []; for (var j = R.c1; j <= R.c2; j++) if (j !== c) o.push(P.txt(a.valor(r, j) || "")); return o; };
    var regras = [];
    function cand(src) { var L = []; src.forEach(function (t, j) { L.push(function (x) { return x[j]; }); L.push(function (x) { return x[j].toUpperCase(); }); L.push(function (x) { return x[j].toLowerCase(); }); L.push(function (x) { return x[j].replace(/\b\w/g, function (m) { return m.toUpperCase(); }); });
      [" ", "-", "@", ".", ",", "/", "_", ";"].forEach(function (d) { for (var k = 0; k < 5; k++) { L.push((function (k, d) { return function (x) { var p = x[j].split(d); return p.length > k ? p[k] : null; }; })(k, d)); L.push((function (k, d) { return function (x) { var p = x[j].split(d); return p.length > k ? p[p.length - 1 - k] : null; }; })(k, d)); } });
      L.push(function (x) { return x[j].charAt(0); }); L.push(function (x) { return (x[j].match(/\d+/g) || []).join(""); }); });
      if (src.length > 1) { [" ", "", "-", ", ", "."].forEach(function (d) { L.push(function (x) { return x[0] + d + x[1]; }); L.push(function (x) { return x[1] + d + x[0]; }); L.push(function (x) { return x[0].charAt(0) + d + x[1]; }); }); }
      return L; }
    var C2 = cand(fontes(ex[0]));
    var boa = C2.filter(function (f) { return ex.every(function (r) { try { return f(fontes(r)) === P.txt(a.valor(r, c)); } catch (e) { return false; } }); })[0];
    if (!boa) { this.ui.aviso("O Preenchimento Relâmpago não reconheceu um padrão. Digite mais um exemplo."); return; }
    this.feito(function () { for (var r = R.r1; r <= R.r2; r++) { if (a.temConteudo(r, c)) continue; var src = fontes(r); if (src.every(function (x) { return !x; })) continue; var v = boa(src); if (v !== null && v !== undefined) a.escreveValor(r, c, v); } });
  };

  // ------------------------------------------------------------------ atalhos de teclado (os do Excel em português)
  C.atalho = function (k, ctrl, shift, alt) {
    var self = this, K = k.length === 1 ? k.toUpperCase() : k;
    var mapa = {
      "C": [ctrl && !shift && !alt, function () { self.copiar(); }], "X": [ctrl && !shift, function () { self.copiar(true); }], "V": [ctrl && !shift && !alt, function () { self.colar("tudo"); }],
      "Z": [ctrl && !shift, function () { if (self.pasta.ctrlZ()) self.depois(); }], "Y": [ctrl && !shift, function () { if (self.pasta.ctrlY()) self.depois(); }],
      "N": [ctrl && !shift, function () { self.fmt("neg", null, true); }], "I": [ctrl && !shift, function () { self.fmt("ital", null, true); }], "S": [ctrl && !shift, function () { var a = self.aba(), s = a.sel, u = a.fmt(s.ar, s.ac).sub; self.fmt("sub", u && u !== "None" ? null : "Single"); }],
      "5": [ctrl && !shift, function () { self.fmt("tach", null, true); }], "1": [ctrl && !shift, function () { self.formatarCelulas(); }], "D": [ctrl && !shift, function () { self.preencherAbaixo(); }], "R": [ctrl && !shift, function () { self.preencherDireita(); }],
      "L": [ctrl, function () { if (shift) self.filtro(); else self.localizar(false); }], "U": [ctrl && !shift, function () { self.localizar(true); }], "T": [ctrl && !shift, function () { if (alt) self.criarTabela(); else self.selecionarTudo(); }],
      "E": [ctrl && !shift, function () { self.preenchimentoRelampago(); }], "K": [ctrl && !shift, function () { self.ui.aviso("Hiperlink: em Inserir › Link na Fita."); }],
      ";": [ctrl && !shift, function () { self.dataHoje(false); }], ":": [ctrl && shift, function () { self.dataHoje(true); }], "'": [ctrl && !shift, function () { self.copiaDeCima(); }], "[": [ctrl, function () { self.precedentes(); }],
      "9": [ctrl && !shift, function () { self.ocultar("lin"); }], "0": [ctrl && !shift, function () { self.ocultar("col"); }], "-": [ctrl && !shift, function () { self.excluir(); }], "+": [ctrl, function () { self.inserir(); }],
      "$": [ctrl && shift, function () { self.nf('"R$" #,##0.00'); }], "%": [ctrl && shift, function () { self.nf("0%"); }], "!": [ctrl && shift, function () { self.nf("#,##0.00"); }], "#": [ctrl && shift, function () { self.nf("dd/mmm/yy"); }], "@": [ctrl && shift, function () { self.nf("hh:mm AM/PM"); }], "~": [ctrl && shift, function () { self.nf("General"); }],
      "F3": [ctrl, function () { if (shift) self.criarDaSelecao(); else self.gerenciadorNomes(); }], "F4": [!ctrl, function () { self.ui.aviso("A tecla F4 trava ($) a referência enquanto você digita uma fórmula."); }], "F5": [true, function () { self.irPara(); }],
      "F1": [alt, function () { self.inserirGrafico("ColumnClustered"); }], "F11": [alt, function () { self.ui.aviso("O editor de VBA (Alt+F11) só existe no Excel do computador."); }], "=": [alt, function () { self.autoSoma(); }], "F9": [true, function () { self.pasta.recalcula(); self.g.desenhaLogo(); }]
    };
    if (ctrl && alt && K === "V") { this.colarEspecial(); return true; }
    if (ctrl && alt && K === "M") { this.anotacao("com"); return true; }
    if (shift && !ctrl && !alt && K === "F2") { this.anotacao("nota"); return true; }
    if (ctrl && shift && K === "V") { this.colar("valores"); return true; }
    if (ctrl && shift && K === "U") { this.ui.aviso("Ctrl+Shift+U expande a barra de fórmulas no Excel do computador."); return true; }
    if (shift && K === "F2") { this.ui.aviso("Comentários e anotações (Shift+F2) ficam para o Excel do computador."); return true; }
    var m = mapa[K]; if (m && m[0]) { m[1](); return true; }
    return false;
  };
  C.depois = function () { this.g.extensao(); this.g.guias(); this.g.desenhaLogo(); };

  // ------------------------------------------------------------------ a Fita (barra de comandos com abas, como no Excel)
  P.FITA = function (cmd) {
    var c = cmd;
    return [
      { aba: "Página Inicial", itens: [
        ["✂", "Recortar", "Ctrl+X", function () { c.copiar(true); }], ["⧉", "Copiar", "Ctrl+C", function () { c.copiar(); }], ["📋", "Colar", "Ctrl+V", function () { c.colar("tudo"); }], ["📋…", "Colar Especial", "Ctrl+Alt+V", function () { c.colarEspecial(); }], ["🖌", "Pincel", "", function () { c.pincel(); }],
        ["N", "Negrito", "Ctrl+N", function () { c.fmt("neg", null, true); }, "neg"], ["I", "Itálico", "Ctrl+I", function () { c.fmt("ital", null, true); }, "ita"], ["S", "Sublinhado", "Ctrl+S", function () { var a = c.aba(), s = a.sel, u = a.fmt(s.ar, s.ac).sub; c.fmt("sub", u && u !== "None" ? null : "Single"); }, "sub"],
        ["A▴", "Aumentar Fonte", "", function () { var a = c.aba(), s = a.sel; c.fmt("tam", Math.min(72, (a.fmt(s.ar, s.ac).tam || 11) + 1)); }], ["A▾", "Diminuir Fonte", "", function () { var a = c.aba(), s = a.sel; c.fmt("tam", Math.max(6, (a.fmt(s.ar, s.ac).tam || 11) - 1)); }],
        ["🪣", "Cor de Preenchimento", "", function () { c.ui.cores("Cor de Preenchimento", function (x) { c.fmt("fill", x || null); }); }], ["A", "Cor da Fonte", "", function () { c.ui.cores("Cor da Fonte", function (x) { c.fmt("cor", x || null); }); }, "corf"],
        ["▦", "Bordas", "", function () { c.ui.escolha("Bordas", [["Todas as Bordas", "todas"], ["Bordas Externas", "contorno"], ["Borda Inferior", "baixo"], ["Borda Inferior Dupla", "dupla"], ["Borda Superior Espessa", "grossa"], ["Sem Borda", "nenhuma"]], function (t) { c.bordas(t); }); }],
        ["⇤", "Alinhar à Esquerda", "", function () { c.fmt("ha", "Left"); }], ["≡", "Centralizar", "", function () { c.fmt("ha", "Center"); }], ["⇥", "Alinhar à Direita", "", function () { c.fmt("ha", "Right"); }],
        ["↵", "Quebrar Texto", "", function () { c.fmt("quebra", null, true); }], ["⊞", "Mesclar e Centralizar", "", function () { c.mesclar(); }],
        ["R$", "Moeda", "Ctrl+Shift+$", function () { c.nf('"R$" #,##0.00'); }], ["%", "Porcentagem", "Ctrl+Shift+%", function () { c.nf("0%"); }], ["000", "Separador de Milhares", "", function () { c.nf("#,##0.00"); }], [",0→", "Aumentar Casas Decimais", "", function () { c.casas(1); }], ["←,0", "Diminuir Casas Decimais", "", function () { c.casas(-1); }],
        ["123", "Formato de Número", "Ctrl+1", function () { c.formatarCelulas(0); }], ["⚑", "Formatação Condicional", "", function () { c.menuCF(); }], ["▤", "Formatar como Tabela", "Ctrl+Alt+T", function () { c.criarTabela(); }],
        ["⊕", "Inserir", "Ctrl+Shift++", function () { c.inserir(); }], ["⊖", "Excluir", "Ctrl+-", function () { c.excluir(); }], ["↔", "Largura da Coluna", "", function () { c.larguraColuna(); }], ["⇕", "Altura da Linha", "", function () { c.alturaLinha(); }], ["↔✓", "AutoAjuste da Coluna", "", function () { c.autoAjuste(); }],
        ["Σ", "AutoSoma", "Alt+=", function () { c.autoSoma(); }], ["⬇", "Preencher Abaixo", "Ctrl+D", function () { c.preencherAbaixo(); }], ["➡", "Preencher à Direita", "Ctrl+R", function () { c.preencherDireita(); }], ["⌫", "Limpar", "", function () { c.ui.escolha("Limpar", [["Limpar Tudo", "tudo"], ["Limpar Formatos", "formatos"], ["Limpar Conteúdo", "conteudo"]], function (o) { c.limpar(o); }); }],
        ["⇅", "Classificar e Filtrar", "", function () { c.ui.escolha("Classificar e Filtrar", [["Classificar de A a Z", "az"], ["Classificar de Z a A", "za"], ["Personalizar Classificação...", "dlg"], ["Filtro (Ctrl+Shift+L)", "f"]], function (o) { if (o === "az") c.classificar(false); else if (o === "za") c.classificar(true); else if (o === "dlg") c.classificarDialogo(); else c.filtro(); }); }],
        ["🔍", "Localizar", "Ctrl+L", function () { c.localizar(false); }], ["⇄", "Substituir", "Ctrl+U", function () { c.localizar(true); }], ["⌖", "Ir para", "F5", function () { c.irPara(); }]] },
      { aba: "Inserir", itens: [["▤", "Tabela", "Ctrl+Alt+T", function () { c.criarTabela(); }], ["📊", "Gráfico de Colunas", "Alt+F1", function () { c.inserirGrafico("ColumnClustered"); }], ["📈", "Gráfico de Linhas", "", function () { c.inserirGrafico("LineMarkers"); }], ["◔", "Gráfico de Pizza", "", function () { c.inserirGrafico("Pie"); }], ["▭", "Barras", "", function () { c.inserirGrafico("BarClustered"); }], ["∴", "Dispersão", "", function () { c.inserirGrafico("XYScatter"); }], ["📊…", "Outros Gráficos", "", function () { c.inserirGrafico(); }],
        ["⊕", "Linhas na Planilha", "", function () { c.inserir("lin"); }], ["⊕|", "Colunas na Planilha", "", function () { c.inserir("col"); }], ["🗒", "Nova Planilha", "Shift+F11", function () { c.g.acao(function () { var a = c.pasta.novaAba(); c.g.vaiAba(a); }); }], ["T", "Caixa de Texto", "", function () { c.ui.pergunta("Caixa de Texto", "Texto", "", function (t) { if (t) c.feito(function () { P.planilhaDe(c.aba()).shapes.addTextBox(t); }); }); }]] },
      { aba: "Fórmulas", itens: [["ƒx", "Inserir Função", "Shift+F3", function () { c.ui.inserirFuncao(); }], ["Σ", "AutoSoma", "Alt+=", function () { c.autoSoma(); }], ["x̄", "Média", "", function () { c.autoSoma("MÉDIA"); }], ["#", "Contar Números", "", function () { c.autoSoma("CONT.NÚM"); }], ["▲", "Máx", "", function () { c.autoSoma("MÁXIMO"); }], ["▼", "Mín", "", function () { c.autoSoma("MÍNIMO"); }],
        ["🏷", "Gerenciador de Nomes", "Ctrl+F3", function () { c.gerenciadorNomes(); }], ["🏷+", "Criar a partir da Seleção", "Ctrl+Shift+F3", function () { c.criarDaSelecao(); }], ["⤶", "Rastrear Precedentes", "Ctrl+[", function () { c.precedentes(); }], ["ƒ", "Mostrar Fórmulas", "Ctrl+'", function () { c.mostrarFormulas(); }], ["⟳", "Calcular Agora", "F9", function () { c.pasta.recalcula(); c.g.desenhaLogo(); }]] },
      { aba: "Dados", itens: [["A→Z", "Classificar de A a Z", "", function () { c.classificar(false); }], ["Z→A", "Classificar de Z a A", "", function () { c.classificar(true); }], ["⇅", "Classificar...", "", function () { c.classificarDialogo(); }], ["⏷", "Filtro", "Ctrl+Shift+L", function () { c.filtro(); }], ["🎯", "Atingir Meta", "", function () { c.atingirMeta(); }], ["▦", "Tabela de Dados", "", function () { c.tabelaDados(); }], ["🗂", "Gerenciador de Cenários", "", function () { c.cenarios(); }],
        ["✓", "Validação de Dados", "", function () { c.validacao(); }], ["⇶", "Remover Duplicatas", "", function () { c.removerDuplicatas(); }], ["⫼", "Texto para Colunas", "", function () { c.textoParaColunas(); }], ["⚡", "Preenchimento Relâmpago", "Ctrl+E", function () { c.preenchimentoRelampago(); }]] },
      { aba: "Desenvolvedor", itens: [["⇔", "Barra de Rolagem", "", function () { c.g.controles.inserir("rolagem"); }], ["⇕", "Botão de Rotação", "", function () { c.g.controles.inserir("rotacao"); }], ["☑", "Caixa de Seleção", "", function () { c.g.controles.inserir("caixa"); }],
        ["◉", "Botão de Opção", "", function () { c.g.controles.inserir("opcao"); }], ["⬚", "Caixa de Grupo", "", function () { c.g.controles.inserir("grupo"); }], ["▾", "Caixa de Combinação", "", function () { c.g.controles.inserir("combinacao"); }], ["☰", "Caixa de Listagem", "", function () { c.g.controles.inserir("listagem"); }],
        ["⚙", "Macros e VBA", "Alt+F11", function () { c.ui.aviso("Macros (VBA) e o Editor do Visual Basic só existem no Excel do computador. Aqui você estuda o código e o que ele faria; para gravar e rodar, use o Excel do laboratório."); }]] },
      { aba: "Revisão", itens: [["🛡", "Proteger Pasta de Trabalho (Estrutura)", "", function () { c.protegerPasta(); }], ["💬", "Novo Comentário", "Ctrl+Alt+M", function () { c.anotacao("com"); }], ["🗒", "Nova Nota", "Shift+F2", function () { c.anotacao("nota"); }], ["🗑", "Excluir Comentário ou Nota", "", function () { c.apagaAnotacao(); }], ["🔒", "Proteger / Desproteger Planilha", "", function () { c.proteger(); }], ["🔓", "Desbloquear células (Proteção)", "Ctrl+1", function () { c.formatarCelulas(5); }]] },
      { aba: "Exibir", itens: [["❄", "Congelar Painéis", "", function () { c.congelar(); }], ["❄1", "Congelar Linha Superior", "", function () { c.congelar("lin"); }], ["❄A", "Congelar Primeira Coluna", "", function () { c.congelar("col"); }], ["#", "Linhas de Grade", "", function () { c.feito(function () { c.aba().grade = !c.aba().grade; }); }],
        ["🔍+", "Zoom +", "", function () { c.g.poeZoom(c.g.zoom * 1.15); }], ["🔍−", "Zoom −", "", function () { c.g.poeZoom(c.g.zoom / 1.15); }], ["100%", "Zoom 100%", "", function () { c.g.poeZoom(1); }],
        ["⊘", "Ocultar Linhas", "Ctrl+9", function () { c.ocultar("lin"); }], ["⊘|", "Ocultar Colunas", "Ctrl+0", function () { c.ocultar("col"); }], ["◎", "Reexibir Linhas", "", function () { c.ocultar("lin", true); }], ["◎|", "Reexibir Colunas", "", function () { c.ocultar("col", true); }]] }
    ];
  };
  // menu do botão direito (toque longo)
  // ------------------------------------------------------------------ Teste de Hipóteses (Dados)
  C.endCel = function (t) { var p = P.leEndereco(String(t || "").trim(), this.aba()); return p; };
  // Atingir Meta: muda a célula variável até a fórmula chegar ao valor (método da secante, com bissecção de reserva)
  C.atingirMeta = function () {
    var self = this, a = this.aba(), s = a.sel, ini = P.endA1(s.ar, s.ac, s.ar, s.ac);
    this.ui.folha("Atingir Meta", '<label>Definir célula</label><input id="amD" value="' + ini + '"><label>Para valor</label><input id="amV" inputmode="decimal"><label>Alternando célula</label><input id="amA">',
      [["OK", function (f) {
        var d, al, alvo = P.leDigitado(f.querySelector("#amV").value).v;
        try { d = self.endCel(f.querySelector("#amD").value); al = self.endCel(f.querySelector("#amA").value); } catch (e) { self.ui.aviso("Referência inválida."); return false; }
        var ad = d.aba, aa = al.aba, xd = ad.cel(d.r1, d.c1), xa = aa.cel(al.r1, al.c1);
        if (!xd || !xd.f) { self.ui.aviso("A célula definida deve conter uma fórmula."); return false; }
        if (xa && xa.f) { self.ui.aviso("A célula variável deve conter um valor, não uma fórmula."); return false; }
        if (typeof alvo !== "number") { self.ui.aviso("Digite um número em Para valor."); return false; }
        var orig = xa ? xa.v : null, res = null;
        function F(x) { aa.escreveValor(al.r1, al.c1, x); self.pasta.garante(); var v = ad.valor(d.r1, d.c1); return typeof v === "number" ? v - alvo : NaN; }
        var x0 = typeof orig === "number" ? orig : 0, x1 = x0 === 0 ? 1 : x0 * 1.1, f0 = F(x0), f1 = F(x1);
        for (var i = 0; i < 100 && isFinite(f1); i++) {
          if (Math.abs(f1) < 1e-7) { res = x1; break; }
          var x2 = f1 === f0 ? x1 + 1 : x1 - f1 * (x1 - x0) / (f1 - f0); x0 = x1; f0 = f1; x1 = x2; f1 = F(x1);
        }
        if (res === null && isFinite(f1) && Math.abs(f1) < 1e-4) res = x1;
        aa.escreveValor(al.r1, al.c1, orig); self.pasta.garante();
        if (res === null) { self.ui.aviso("Atingir Meta com a célula " + P.endA1(d.r1, d.c1, d.r1, d.c1) + ": não encontrou uma solução."); return; }
        self.feito(function () { aa.escreveValor(al.r1, al.c1, res); }, "Atingir Meta");
        self.ui.aviso("Atingir Meta com a célula " + P.endA1(d.r1, d.c1, d.r1, d.c1) + ": encontrou uma solução. Valor de destino: " + P.formata(alvo, "General") + ".");
      }], ["Cancelar"]]);
    setTimeout(function () { var i = document.getElementById("amV"); if (i) i.focus(); }, 80);
  };
  // Tabela de Dados: a fórmula do canto, com a entrada da linha trocada pelo cabeçalho de cima e a da coluna pelo da esquerda
  C.tabelaDados = function () {
    var self = this, a = this.aba(), s = this.selUsada();
    if (s.r2 - s.r1 < 1 || s.c2 - s.c1 < 1) { this.ui.aviso("Selecione a tabela inteira: a fórmula no canto de cima à esquerda, os valores de entrada na primeira linha e na primeira coluna."); return; }
    this.ui.folha("Tabela de Dados", '<label>Célula de entrada da linha</label><input id="tdL"><label>Célula de entrada da coluna</label><input id="tdC">', [["OK", function (f) {
      var tl = f.querySelector("#tdL").value.trim(), tc = f.querySelector("#tdC").value.trim(), L = null, K = null;
      try { if (tl) L = self.endCel(tl); if (tc) K = self.endCel(tc); } catch (e) { self.ui.aviso("Referência de entrada inválida."); return false; }
      if (!L && !K) { self.ui.aviso("Informe pelo menos uma célula de entrada."); return false; }
      var canto = a.cel(s.r1, s.c1);
      if (!canto || !canto.f) { self.ui.aviso("Ponha a fórmula no canto de cima à esquerda da seleção (" + P.endA1(s.r1, s.c1, s.r1, s.c1) + ")."); return false; }
      function troca(f, alvo, nova) { if (!alvo) return f; var re = new RegExp("(^|[^A-Z0-9_!$])\\$?" + P.endA1(alvo.r1, alvo.c1, alvo.r1, alvo.c1).replace(/([A-Z]+)(\d+)/, "$1\\$?$2") + "(?![0-9A-Z(])", "g"); return f.replace(re, function (m0, p1) { return p1 + nova; }); }
      self.feito(function () {
        for (var r = s.r1 + 1; r <= s.r2; r++) for (var c = s.c1 + 1; c <= s.c2; c++) {
          var f = canto.f; f = troca(f, L, P.endA1(s.r1, c, s.r1, c).replace(/(\d+)$/, "$$$1")); f = troca(f, K, "$" + P.endA1(r, s.c1, r, s.c1));
          if (!L) f = f; a.escreveFormula(r, c, f);
        }
      }, "Tabela de Dados");
      self.ui.aviso("Tabela de Dados pronta. No Excel do computador cada célula mostraria {=TABELA(" + (tl || "") + ";" + (tc || "") + ")}; aqui o app escreve a conta equivalente em cada célula.");
    }], ["Cancelar"]]);
  };
  // Gerenciador de Cenários: guarda conjuntos de valores, mostra um de cada vez e monta a aba Resumo do cenário
  C.cenarios = function () {
    var self = this, a = this.aba(); a.cenarios = a.cenarios || [];
    function lista() { return a.cenarios.length ? a.cenarios.map(function (c, i) { return '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="radio" name="cen" value="' + i + '"' + (i === 0 ? " checked" : "") + '> <b>' + P.esc(c.nome) + "</b> · " + P.esc(c.cels.join(";")) + "</label>"; }).join("") : '<p style="opacity:.7">Nenhum cenário definido. Escolha Adicionar.</p>'; }
    function escolhido(f) { var r = f.querySelector("input[name=cen]:checked"); return r ? a.cenarios[+r.value] : null; }
    this.ui.folha("Gerenciador de Cenários", '<div id="cnL">' + lista() + "</div>", [
      ["Adicionar", function () { self.cenarioNovo(); return false; }],
      ["Mostrar", function (f) { var c = escolhido(f); if (!c) return false; self.feito(function () { c.cels.forEach(function (e, i) { var p = self.endCel(e); p.aba.escreveValor(p.r1, p.c1, c.vals[i]); }); }, "Mostrar cenário"); }],
      ["Resumo", function () { self.cenarioResumo(); return false; }],
      ["Excluir", function (f) { var c = escolhido(f); if (c) a.cenarios.splice(a.cenarios.indexOf(c), 1); f.querySelector("#cnL").innerHTML = lista(); return false; }],
      ["Fechar"]]);
  };
  C.cenarioNovo = function () {
    var self = this, a = this.aba(), s = a.sel, sug = P.endA1(s.r1, s.c1, s.r2, s.c2);
    this.ui.folha("Adicionar Cenário", '<label>Nome do cenário</label><input id="cnN"><label>Células variáveis (ex.: C6;C7 ou C6:C7)</label><input id="cnC" value="' + sug + '"><label>Valores, na mesma ordem, separados por ;</label><input id="cnV">', [["OK", function (f) {
      var nome = f.querySelector("#cnN").value.trim(), cels = [], vals;
      if (!nome) { self.ui.aviso("Dê um nome ao cenário."); return false; }
      try { f.querySelector("#cnC").value.split(";").forEach(function (t) { var p = self.endCel(t); for (var r = p.r1; r <= p.r2; r++) for (var c = p.c1; c <= p.c2; c++) cels.push((p.aba !== a ? p.aba.nome + "!" : "") + P.endA1(r, c, r, c)); }); } catch (e) { self.ui.aviso("Células variáveis inválidas."); return false; }
      var tv = f.querySelector("#cnV").value.trim();
      vals = tv ? tv.split(";").map(function (x) { var d = P.leDigitado(x.trim()); return d.v; }) : cels.map(function (e) { var p = self.endCel(e); return p.aba.valor(p.r1, p.c1); });
      if (vals.length !== cels.length) { self.ui.aviso("Informe um valor para cada célula variável (" + cels.length + ")."); return false; }
      a.cenarios = (a.cenarios || []).filter(function (c) { return c.nome !== nome; }).concat([{ nome: nome, cels: cels, vals: vals }]);
      setTimeout(function () { self.cenarios(); }, 0);
    }], ["Cancelar", function () { setTimeout(function () { self.cenarios(); }, 0); }]]);
  };
  C.cenarioResumo = function () {
    var self = this, a = this.aba(), L = a.cenarios || [];
    if (!L.length) { this.ui.aviso("Defina pelo menos um cenário antes do Resumo."); return; }
    this.ui.folha("Resumo do Cenário", '<label>Células de resultado</label><input id="crR" value="' + P.endA1(a.sel.r1, a.sel.c1, a.sel.r2, a.sel.c2) + '">', [["OK", function (f) {
      var res = [], pasta = self.pasta;
      try { f.querySelector("#crR").value.split(";").forEach(function (t) { if (!t.trim()) return; var p = self.endCel(t); for (var r = p.r1; r <= p.r2; r++) for (var c = p.c1; c <= p.c2; c++) res.push({ aba: p.aba, r: r, c: c }); }); } catch (e) { self.ui.aviso("Células de resultado inválidas."); return false; }
      var cels = L[0].cels, orig = cels.map(function (e) { var p = self.endCel(e); return p.aba.valor(p.r1, p.c1); });
      var col = [["Resumo do cenário", ""], ["", "Valores atuais:"]].map(function (l) { return l.concat(L.map(function (c, i) { return i === 0 && l[0] ? "" : (l[0] ? "" : c.nome); })); });
      var linhas = [["Células variáveis:", ""].concat(L.map(function () { return ""; }))];
      cels.forEach(function (e, i) { linhas.push(["$" + e.replace(/([A-Z]+)(\d+)/, "$1$$$2"), orig[i]].concat(L.map(function (c) { return c.vals[i]; }))); });
      linhas.push(["Células de resultado:", ""].concat(L.map(function () { return ""; })));
      var resultados = L.map(function (c) { c.cels.forEach(function (e, i) { var p = self.endCel(e); p.aba.escreveValor(p.r1, p.c1, c.vals[i]); }); pasta.garante(); return res.map(function (q) { return q.aba.valor(q.r, q.c); }); });
      cels.forEach(function (e, i) { var p = self.endCel(e); p.aba.escreveValor(p.r1, p.c1, orig[i]); }); pasta.garante();
      var atuais = res.map(function (q) { return q.aba.valor(q.r, q.c); });
      res.forEach(function (q, j) { linhas.push(["$" + P.endA1(q.r, q.c, q.r, q.c).replace(/([A-Z]+)(\d+)/, "$1$$$2"), atuais[j]].concat(resultados.map(function (v) { return v[j]; }))); });
      var nome = "Resumo do cenário", k = 2; while (pasta.aba(nome)) nome = "Resumo do cenário " + (k++);
      self.feito(function () {
        var nova = pasta.novaAba ? pasta.novaAba(nome) : pasta.adiciona(nome);
        var T = col.concat(linhas);
        T.forEach(function (l, r) { l.forEach(function (v, c) { if (v !== "" && v !== null && v !== undefined) nova.escreveValor(r + 1, c + 1, v); }); });
        var fonte = cels.map(function (e) { var p = self.endCel(e); return p.aba.formato(p.r1, p.c1); }).concat(res.map(function (q) { return q.aba.formato(q.r, q.c); }));
        fonte.forEach(function (nf, i) { var r = i < cels.length ? 4 + i : 5 + i; if (nf && nf !== "General") for (var c = 2; c <= 2 + L.length; c++) nova.garante(r, c).nf = nf; });
        nova.largura && (nova.larg[1] = 150);
        nova.poeFmt(1, 1, "neg", true); pasta.ativar(nova);
      }, "Resumo do cenário");
      pasta.muda("abas");
    }], ["Cancelar"]]);
  };

  C.protegerPasta = function () {
    var self = this, pasta = this.pasta;
    if (pasta.protegida) { if (pasta.senhaPasta) { this.ui.pergunta("Desproteger Pasta de Trabalho", "Senha", "", function (t) { if (t !== pasta.senhaPasta) { self.ui.aviso("A senha fornecida não está correta."); return; } pasta.protegida = false; pasta.senhaPasta = null; self.ui.aviso("Estrutura da pasta desprotegida."); }, true); return; }
      pasta.protegida = false; this.ui.aviso("Estrutura da pasta desprotegida."); return; }
    this.ui.pergunta("Proteger Estrutura e Janelas", "Senha (opcional; no laboratório, deixe em branco)", "", function (t) { pasta.protegida = true; pasta.senhaPasta = t || null; self.ui.aviso("Estrutura protegida: as abas não podem ser inseridas, excluídas, renomeadas, movidas nem ocultadas."); }, true);
  };
  // comentário (conversa, Ctrl+Alt+M) e nota (lembrete amarelo, Shift+F2)
  C.anotacao = function (tipo) {
    var self = this, a = this.aba(), s = a.sel, x = a.cel(s.ar, s.ac), atual = x && x[tipo] ? x[tipo].texto : "";
    this.ui.pergunta(tipo === "com" ? (atual ? "Editar Comentário" : "Novo Comentário") : (atual ? "Editar Nota" : "Nova Nota"), "Texto em " + P.endA1(s.ar, s.ac, s.ar, s.ac), atual, function (t) {
      self.feito(function () { var c = a.garante(s.ar, s.ac); if (t) c[tipo] = { texto: t }; else delete c[tipo]; }); self.g.desenhaLogo(); });
  };
  C.apagaAnotacao = function () { var a = this.aba(), s = this.selUsada(); this.feito(function () { for (var r = s.r1; r <= s.r2; r++) for (var c = s.c1; c <= s.c2; c++) { var x = a.cel(r, c); if (x) { delete x.com; delete x.nota; } } }); this.g.desenhaLogo(); };
  P.MENU_CEL = function (c) {
    return [["Recortar", function () { c.copiar(true); }], ["Copiar", function () { c.copiar(); }], ["Colar", function () { c.colar("tudo"); }], ["Colar Especial...", function () { c.colarEspecial(); }], ["Colar Valores", function () { c.colar("valores"); }],
      ["Inserir...", function () { c.inserir(); }], ["Excluir...", function () { c.excluir(); }], ["Limpar Conteúdo", function () { c.limpar("conteudo"); }], ["Classificar", function () { c.classificarDialogo(); }], ["Filtrar", function () { c.filtro(); }],
      ["Formatar Células...", function () { c.formatarCelulas(); }], ["Definir Nome...", function () { c.gerenciadorNomes(); }], ["Novo Comentário", function () { c.anotacao("com"); }], ["Nova Nota", function () { c.anotacao("nota"); }], ["Ocultar", function () { var s = c.sel(); c.ocultar(s.c1 === 0 && s.c2 >= P.MAXC - 1 ? "lin" : "col"); }], ["Reexibir", function () { var s = c.sel(); c.ocultar(s.c1 === 0 && s.c2 >= P.MAXC - 1 ? "lin" : "col", true); }]];
  };
})(window);
