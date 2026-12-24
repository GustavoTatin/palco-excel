// PALCO no celular · o "Excel" que o PALCO enxerga: a mesma API do Office.js (Excel.run, ranges, abas, nomes, tabelas,
// formatação condicional, validação, gráficos...) funcionando em cima da planilha simulada.
// Assim os módulos do PALCO (plataforma/modulos) rodam sem nenhuma mudança.
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco;
  var pasta = null;
  var faltas = {}; // recursos do Excel que o simulado ainda não tem (para o relatório de testes)
  function falta(o) { faltas[o] = (faltas[o] || 0) + 1; }
  P.faltas = faltas;

  function ErroExcel(code, msg) { var e = new Error(msg || code); e.code = code; e.name = "RichApi.Error"; return e; }
  // enumerações do Office.js são textos com a 1ª letra maiúscula (Excel.ChartType.columnClustered === "ColumnClustered")
  function enumerado() { return new Proxy({}, { get: function (o, k) { if (typeof k !== "string") return undefined;
    if (/^xyscatter/.test(k)) return "XYScatter" + k.slice(9); // Excel.ChartType.xyscatterLines === "XYScatterLines"
    if (/^_3d/i.test(k)) return "3D" + k.slice(3);
    return k.charAt(0).toUpperCase() + k.slice(1); } }); }

  // ------------------------------------------------------------------ endereços
  function leEndereco(txt, abaPadrao) {
    var s = String(txt).trim(), aba = abaPadrao, m;
    if ((m = /^'((?:[^']|'')+)'!(.*)$/.exec(s))) { aba = pasta.aba(m[1].replace(/''/g, "'")); s = m[2]; }
    else if ((m = /^([^!]+)!(.*)$/.exec(s))) { aba = pasta.aba(m[1]); s = m[2]; }
    if (!aba) throw ErroExcel("ItemNotFound", "A aba não existe: " + txt);
    s = s.replace(/\$/g, "").toUpperCase();
    var partes = s.split(":"), a = parte(partes[0]), b = partes[1] ? parte(partes[1]) : a;
    if (!a || !b) {
      // nome definido
      var d = pasta.nomeDef(txt, abaPadrao) || pasta.nomeDef(String(txt).replace(/^.*!/, ""), aba);
      if (d) { var r = P.avalia(P.parse(d.f), { pasta: pasta, aba: d.aba || aba, r: 0, c: 0, vars: null }); if (r instanceof P.Ref) return { aba: r.aba, r1: r.r1, c1: r.c1, r2: r.r2, c2: r.c2 }; }
      var t = pasta.tabela(txt); if (t) return { aba: t.aba, r1: t.r1, c1: t.c1, r2: t.r2, c2: t.c2 };
      throw ErroExcel("InvalidArgument", "Endereço inválido: " + txt);
    }
    var r1 = Math.min(a.r1, b.r1), r2 = Math.max(a.r2, b.r2), c1 = Math.min(a.c1, b.c1), c2 = Math.max(a.c2, b.c2);
    return { aba: aba, r1: r1, c1: c1, r2: r2, c2: c2 };
  }
  function parte(p) {
    var m;
    if ((m = /^([A-Z]{1,3})(\d+)$/.exec(p))) return { r1: +m[2] - 1, r2: +m[2] - 1, c1: P.colNum(m[1]) - 1, c2: P.colNum(m[1]) - 1 };
    if ((m = /^([A-Z]{1,3})$/.exec(p))) return { r1: 0, r2: P.MAXR - 1, c1: P.colNum(m[1]) - 1, c2: P.colNum(m[1]) - 1 };
    if ((m = /^(\d+)$/.exec(p))) return { r1: +m[1] - 1, r2: +m[1] - 1, c1: 0, c2: P.MAXC - 1 };
    return null;
  }
  function nomeAbaEnd(aba) { return /^[A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ.]*$/.test(aba.nome) && !/^[A-Za-z]{1,3}\d+$/.test(aba.nome) ? aba.nome : "'" + aba.nome.replace(/'/g, "''") + "'"; }
  function endA1(r1, c1, r2, c2) {
    if (c1 === 0 && c2 === P.MAXC - 1) return (r1 + 1) + ":" + (r2 + 1);
    if (r1 === 0 && r2 === P.MAXR - 1) return P.colLetra(c1 + 1) + ":" + P.colLetra(c2 + 1);
    var a = P.colLetra(c1 + 1) + (r1 + 1); return r1 === r2 && c1 === c2 ? a : a + ":" + P.colLetra(c2 + 1) + (r2 + 1);
  }
  P.endA1 = endA1;

  // ------------------------------------------------------------------ objetos genéricos
  function carregavel(o) {
    o.load = function () { return o; };
    o.toJSON = function () { return {}; };
    o.track = function () { return o; }; o.untrack = function () { return o; };
    return o;
  }
  // objeto de recurso que o simulado não reproduz: aceita tudo e anota a falta
  function vazio(nome) {
    var alvo = function () {}; alvo.__props = {};
    var pr = new Proxy(alvo, {
      get: function (o, k) {
        if (k === "load" || k === "track" || k === "untrack") return function () { return pr; };
        if (k === "isNullObject") return true;
        if (k === "items") return [];
        if (k === "then") return undefined;
        if (k === "toJSON") return function () { return {}; };
        if (typeof k === "symbol") return undefined;
        if (k in o.__props) return o.__props[k];
        falta(nome + "." + k);
        return vazio(nome + "." + k);
      },
      set: function (o, k, v) { o.__props[k] = v; falta(nome + "." + k + "="); return true; },
      apply: function () { falta(nome + "()"); return vazio(nome + "()"); }
    });
    return pr;
  }

  // ------------------------------------------------------------------ Range
  function Range(aba, r1, c1, r2, c2) {
    this._aba = aba; this._r1 = r1; this._c1 = c1; this._r2 = r2; this._c2 = c2;
    carregavel(this);
  }
  function rng(aba, r1, c1, r2, c2) { return new Range(aba, r1, c1, r2, c2); }
  // limita colunas/linhas inteiras ao que existe de verdade ao ler
  function limites(R) {
    var r2 = R._r2, c2 = R._c2;
    if (r2 - R._r1 > 5000 || c2 - R._c1 > 500) { var u = R._aba.usado(true); r2 = Math.min(r2, Math.max(u.r2, R._r1)); c2 = Math.min(c2, Math.max(u.c2, R._c1)); }
    return [r2, c2];
  }
  function matriz(R, fn) { pasta.garante(); var L = limites(R), o = []; for (var r = R._r1; r <= L[0]; r++) { var l = []; for (var c = R._c1; c <= L[1]; c++) l.push(fn(r, c)); o.push(l); } return o; }
  // values/formulas: o Excel trata o texto como se fosse digitado ("'0042" fica texto, "0042" vira 42, "=..." vira fórmula)
  function escreveComoExcel(a, r, c, x) {
    if (typeof x === "string") {
      // apóstrofo na frente: o Excel guarda o resto como TEXTO ('120 continua "120", '=A1 continua "=A1")
      if (x.charAt(0) === "'") { var q = a.garante(r, c); q.v = x.length > 1 ? x.slice(1) : null; q.f = null; q.ast = null; q.gen = 0; q.apos = true; a.pasta.marcaSujo(); return; }
      if (x.charAt(0) === "=" && x.length > 1) { a.escreveFormula(r, c, x); return; }
      if (/^\s*-?\d+\s*$/.test(x) && x.trim().length < 16) { a.escreveValor(r, c, +x.trim()); return; }
    }
    a.escreveValor(r, c, x);
  }
  function escreveMatriz(R, v, fn) {
    var L = limites(R), lin = L[0] - R._r1 + 1, col = L[1] - R._c1 + 1;
    if (!Array.isArray(v)) { for (var r = R._r1; r <= L[0]; r++) for (var c = R._c1; c <= L[1]; c++) fn(r, c, v); return; }
    if (v.length !== lin || (v[0] && v[0].length !== col)) {
      if (v.length === 1 && v[0].length === 1) { for (var r2 = R._r1; r2 <= L[0]; r2++) for (var c2 = R._c1; c2 <= L[1]; c2++) fn(r2, c2, v[0][0]); return; }
      throw ErroExcel("InvalidArgument", "O número de linhas ou colunas da matriz não bate com o intervalo " + endA1(R._r1, R._c1, R._r2, R._c2) + ".");
    }
    for (var i = 0; i < lin; i++) for (var j = 0; j < col; j++) fn(R._r1 + i, R._c1 + j, v[i][j]);
  }
  function valorOffice(v) { if (v === null || v === undefined) return ""; if (v && v.e) return v.e; return v; }
  var RP = Range.prototype;
  function prop(nome, get, set) { Object.defineProperty(RP, nome, { get: get, set: set || function () { falta("Range." + nome + "="); }, configurable: true }); }
  prop("address", function () { return nomeAbaEnd(this._aba) + "!" + endA1(this._r1, this._c1, this._r2, this._c2); });
  prop("addressLocal", function () { return this.address; });
  prop("worksheet", function () { return planilhaDe(this._aba); });
  prop("rowIndex", function () { return this._r1; });
  prop("columnIndex", function () { return this._c1; });
  prop("rowCount", function () { return limites(this)[0] - this._r1 + 1; });
  prop("columnCount", function () { return limites(this)[1] - this._c1 + 1; });
  prop("cellCount", function () { return this.rowCount * this.columnCount; });
  prop("isEntireColumn", function () { return this._r1 === 0 && this._r2 === P.MAXR - 1; });
  prop("isEntireRow", function () { return this._c1 === 0 && this._c2 === P.MAXC - 1; });
  prop("values", function () { var a = this._aba; return matriz(this, function (r, c) { return valorOffice(a.valor(r, c)); }); },
    function (v) { var a = this._aba; escreveMatriz(this, v, function (r, c, x) { escreveComoExcel(a, r, c, x); }); avisa(); });
  prop("formulas", function () { var a = this._aba; return matriz(this, function (r, c) { var x = a.cel(r, c); if (x && x.f) return x.f; if (x && x.v !== null && x.v !== undefined) return valorOffice(x.v); return ""; }); },
    function (v) { var a = this._aba; escreveMatriz(this, v, function (r, c, x) { escreveComoExcel(a, r, c, x); }); avisa(); });
  prop("formulasLocal", function () { var a = this._aba; return matriz(this, function (r, c) { var x = a.cel(r, c); if (x && x.f) return P.enParaPt(x.f); if (x && x.v !== null && x.v !== undefined) return valorOffice(x.v); return ""; }); },
    function (v) { var a = this._aba; escreveMatriz(this, v, function (r, c, x) { if (typeof x === "string" && x.charAt(0) === "=") a.escreveFormula(r, c, P.ptParaEn(x)); else a.digita(r, c, x === null ? "" : String(x)); }); avisa(); });
  prop("formulasR1C1", function () { var a = this._aba; return matriz(this, function (r, c) { var x = a.cel(r, c); if (x && x.f) return P.paraR1C1(x.f, r, c); if (x && x.v !== null && x.v !== undefined) return valorOffice(x.v); return ""; }); },
    function (v) { var a = this._aba; escreveMatriz(this, v, function (r, c, x) { if (typeof x === "string" && x.charAt(0) === "=") a.escreveFormula(r, c, P.deR1C1(x, r, c)); else a.escreveValor(r, c, x); }); avisa(); });
  prop("text", function () { var a = this._aba; return matriz(this, function (r, c) { return a.texto(r, c); }); });
  prop("valueTypes", function () { var a = this._aba; return matriz(this, function (r, c) { var v = a.valor(r, c); return v === null ? "Empty" : typeof v === "number" ? "Double" : typeof v === "boolean" ? "Boolean" : v && v.e ? "Error" : "String"; }); });
  prop("numberFormat", function () { var a = this._aba; return matriz(this, function (r, c) { var x = a.cel(r, c), nf = x && x.nf; if (!nf) { var an = a.ancoraDe(r, c); if (an) { var y = a.cel(an[0], an[1]); nf = y && y.nf; } } return nf || "General"; }); },
    function (v) { var a = this._aba; escreveMatriz(this, v, function (r, c, x) { a.garante(r, c).nf = x === "General" ? undefined : x; }); avisa(); });
  prop("numberFormatLocal", function () { var a = this._aba; return matriz(this, function (r, c) { return P.nfLocal(a.formato(r, c)); }); },
    function (v) { var a = this._aba; escreveMatriz(this, v, function (r, c, x) { a.garante(r, c).nf = P.nfDeLocal(x); }); avisa(); });
  prop("hasSpill", function () { var x = this._aba.cel(this._r1, this._c1); pasta.garante(); return !!(x && x.f && this._aba.despAnc.get(P.chave(this._r1, this._c1))); });
  prop("rowHidden", function () { for (var r = this._r1; r <= Math.min(this._r2, this._r1 + 5000); r++) if (!this._aba.linOculta[r]) return false; return true; },
    function (v) { var L = limites(this); for (var r = this._r1; r <= (this.isEntireRow ? this._r2 : L[0]); r++) { if (v) this._aba.linOculta[r] = true; else delete this._aba.linOculta[r]; } avisa(); });
  prop("columnHidden", function () { for (var c = this._c1; c <= this._c2; c++) if (!this._aba.colOculta[c]) return false; return true; },
    function (v) { for (var c = this._c1; c <= Math.min(this._c2, 300); c++) { if (v) this._aba.colOculta[c] = true; else delete this._aba.colOculta[c]; } avisa(); });
  prop("hidden", function () { return this.rowHidden || this.columnHidden; });
  prop("style", function () { var f = this._aba.fmt(this._r1, this._c1); return f.estilo || "Normal"; }, function (v) { var a = this._aba; varre(this, function (r, c) { a.poeFmt(r, c, "estilo", v); aplicaEstilo(a, r, c, v); }); avisa(); });
  prop("hyperlink", function () { var f = this._aba.fmt(this._r1, this._c1); return f.link || null; }, function (v) { var a = this._aba; a.poeFmt(this._r1, this._c1, "link", v); if (v && v.textToDisplay) a.escreveValor(this._r1, this._c1, v.textToDisplay); avisa(); });
  prop("format", function () { return formatoDe(this); });
  prop("conditionalFormats", function () { return condicionais(this); });
  prop("dataValidation", function () { return validacao(this); });
  prop("sort", function () { var R = this; return carregavel({ apply: function (campos, mc, cab, orient) { ordenaRange(R, campos, cab, orient); } }); });
  prop("isNullObject", function () { return false; });
  prop("height", function () { var h = 0; for (var r = this._r1; r <= Math.min(this._r2, this._r1 + 2000); r++) h += this._aba.altura(r) * 0.75; return h; });
  prop("width", function () { var w = 0; for (var c = this._c1; c <= Math.min(this._c2, this._c1 + 300); c++) w += this._aba.largura(c) * 0.75; return w; });
  prop("top", function () { var h = 0; for (var r = 0; r < this._r1; r++) h += this._aba.altura(r) * 0.75; return h; });
  prop("left", function () { var w = 0; for (var c = 0; c < this._c1; c++) w += this._aba.largura(c) * 0.75; return w; });
  prop("linkedDataTypeState", function () { return "None"; });
  function varre(R, fn) { var L = limites(R); var r2 = R.isEntireRow ? R._r2 : L[0], c2 = R.isEntireColumn ? Math.min(R._c2, L[1]) : L[1]; for (var r = R._r1; r <= Math.min(r2, L[0]); r++) for (var c = R._c1; c <= c2; c++) fn(r, c); }
  RP.getCell = function (i, j) { return rng(this._aba, this._r1 + i, this._c1 + j, this._r1 + i, this._c1 + j); };
  RP.getOffsetRange = function (i, j) { return rng(this._aba, this._r1 + i, this._c1 + j, this._r2 + i, this._c2 + j); };
  RP.getResizedRange = function (i, j) { return rng(this._aba, this._r1, this._c1, this._r2 + i, this._c2 + j); };
  RP.getRow = function (i) { return rng(this._aba, this._r1 + i, this._c1, this._r1 + i, this._c2); };
  RP.getColumn = function (j) { return rng(this._aba, this._r1, this._c1 + j, this._r2, this._c1 + j); };
  RP.getRowsAbove = function (n) { n = n || 1; return rng(this._aba, this._r1 - n, this._c1, this._r1 - 1, this._c2); };
  RP.getRowsBelow = function (n) { n = n || 1; return rng(this._aba, this._r2 + 1, this._c1, this._r2 + n, this._c2); };
  RP.getColumnsBefore = function (n) { n = n || 1; return rng(this._aba, this._r1, this._c1 - n, this._r2, this._c1 - 1); };
  RP.getColumnsAfter = function (n) { n = n || 1; return rng(this._aba, this._r1, this._c2 + 1, this._r2, this._c2 + n); };
  RP.getEntireRow = function () { return rng(this._aba, this._r1, 0, this._r2, P.MAXC - 1); };
  RP.getEntireColumn = function () { return rng(this._aba, 0, this._c1, P.MAXR - 1, this._c2); };
  RP.getLastCell = function () { var L = limites(this); return rng(this._aba, L[0], L[1], L[0], L[1]); };
  RP.getLastRow = function () { var L = limites(this); return rng(this._aba, L[0], this._c1, L[0], L[1]); };
  RP.getLastColumn = function () { var L = limites(this); return rng(this._aba, this._r1, L[1], L[0], L[1]); };
  RP.getAbsoluteResizedRange = function (n, m) { return rng(this._aba, this._r1, this._c1, this._r1 + n - 1, this._c1 + m - 1); };
  RP.getRange = function (a) { var p = leEndereco(a, this._aba); return rng(this._aba, this._r1 + p.r1, this._c1 + p.c1, this._r1 + p.r2, this._c1 + p.c2); };
  RP.getUsedRange = RP.getUsedRangeOrNullObject = function (soValores) { var u = this._aba.usado(!soValores); var r1 = Math.max(u.r1, this._r1), c1 = Math.max(u.c1, this._c1), r2 = Math.min(u.r2, this._r2), c2 = Math.min(u.c2, this._c2); return r2 < r1 || c2 < c1 ? nulo() : rng(this._aba, r1, c1, r2, c2); };
  RP.getIntersection = RP.getIntersectionOrNullObject = function (o) { o = aRange(o, this._aba); var r1 = Math.max(this._r1, o._r1), c1 = Math.max(this._c1, o._c1), r2 = Math.min(this._r2, o._r2), c2 = Math.min(this._c2, o._c2); return r2 < r1 || c2 < c1 ? nulo() : rng(this._aba, r1, c1, r2, c2); };
  RP.getBoundingRect = function (o) { o = aRange(o, this._aba); return rng(this._aba, Math.min(this._r1, o._r1), Math.min(this._c1, o._c1), Math.max(this._r2, o._r2), Math.max(this._c2, o._c2)); };
  RP.getSpillingToRange = RP.getSpillingToRangeOrNullObject = function () { var d = this._aba.despejo(this._r1, this._c1); if (!d) return nulo(); return rng(this._aba, this._r1, this._c1, this._r1 + d[0] - 1, this._c1 + d[1] - 1); };
  RP.getSpillParent = RP.getSpillParentOrNullObject = function () { var a = this._aba.ancoraDe(this._r1, this._c1); if (!a) { var x = this._aba.cel(this._r1, this._c1); return x && x.f ? rng(this._aba, this._r1, this._c1, this._r1, this._c1) : nulo(); } return rng(this._aba, a[0], a[1], a[0], a[1]); };
  RP.getMergedAreasOrNullObject = function () { var a = this._aba, R = this, ms = a.mesclas.filter(function (m) { return !(m.r2 < R._r1 || m.r1 > R._r2 || m.c2 < R._c1 || m.c1 > R._c2); }); if (!ms.length) return nulo(); var m = ms[0]; var o = rng(a, m.r1, m.c1, m.r2, m.c2); o.areaCount = ms.length; o.areas = carregavel({ items: ms.map(function (x) { return rng(a, x.r1, x.c1, x.r2, x.c2); }) }); return o; };
  // propriedades de cada célula (formato da fonte, preenchimento, endereço), como no Office.js
  RP.getCellProperties = function () {
    var a = this._aba, L = limites(this), out = [];
    for (var r = this._r1; r <= L[0]; r++) { var lin = []; for (var c = this._c1; c <= L[1]; c++) { var f = a.fmt(r, c);
      lin.push({ address: nomeAbaEnd(a) + "!" + endA1(r, c, r, c), rowIndex: r, columnIndex: c, hidden: !!(a.linOculta[r] || a.colOculta[c]),
        format: { fill: { color: f.fill || "#FFFFFF" }, font: { bold: !!f.neg, italic: !!f.ital, color: f.cor || "#000000", name: f.fonte || "Calibri", size: f.tam || 11, underline: f.sub || "None", strikethrough: !!f.tach },
          horizontalAlignment: f.ha || "General", verticalAlignment: f.va || "Bottom", wrapText: !!f.quebra, indentLevel: f.recuo || 0, protection: { locked: f.travada !== false, formulaHidden: !!f.oculta } }, style: f.estilo || "Normal" }); }
      out.push(lin); }
    return carregavel({ value: out });
  };
  RP.select = function () { var a = this._aba; pasta.ativar(a); a.sel = { r1: this._r1, c1: this._c1, r2: Math.min(this._r2, P.MAXR - 1), c2: Math.min(this._c2, P.MAXC - 1), ar: this._r1, ac: this._c1 }; pasta.muda("sel"); };
  RP.activate = RP.select;
  RP.calculate = function () { pasta.recalcula(); };
  RP.clear = function (o) { var oque = !o || o === "All" ? "tudo" : o === "Contents" ? "conteudo" : o === "Formats" ? "formatos" : "tudo"; var L = limites(this);
    this._aba.limpa(this._r1, this._c1, Math.max(L[0], this._r1), Math.max(L[1], this._c1), oque);
    if (oque === "tudo") { var R = this; this._aba.valids = this._aba.valids.filter(function (v) { return !(v.r1 >= R._r1 && v.r2 <= R._r2 && v.c1 >= R._c1 && v.c2 <= R._c2); }); }
    if (this.isEntireRow || this.isEntireColumn || (this._r1 === 0 && this._c1 === 0)) { /* limpeza geral */ }
    avisa(); };
  RP.clearOrResetContents = function () { this.clear("Contents"); };
  RP["delete"] = function (sh) { var a = this._aba; if (this.isEntireRow || sh === "Up" && false) {}
    if (this.isEntireRow) a.exclui("lin", this._r1, this._r2 - this._r1 + 1); else if (this.isEntireColumn) a.exclui("col", this._c1, this._c2 - this._c1 + 1);
    else if (sh === "Left") moveCelulas(a, this, "esq"); else moveCelulas(a, this, "cima"); avisa(); };
  RP.insert = function (sh) { var a = this._aba;
    if (this.isEntireRow) a.insere("lin", this._r1, this._r2 - this._r1 + 1); else if (this.isEntireColumn) a.insere("col", this._c1, this._c2 - this._c1 + 1);
    else if (sh === "Right") moveCelulas(a, this, "dir"); else moveCelulas(a, this, "baixo"); avisa(); return this; };
  RP.merge = function (cruzado) { var L = limites(this); this._aba.mescla(this._r1, this._c1, L[0], L[1], cruzado); avisa(); };
  RP.unmerge = function () { this._aba.desmescla(this._r1, this._c1, this._r2, this._c2); avisa(); };
  RP.copyFrom = function (src, tipo, pulaVazias, transpor) {
    src = aRange(src, this._aba); var L = limites(src), o = src._aba.copia(src._r1, src._c1, L[0], L[1]);
    var modo = tipo === "Values" ? "valores" : tipo === "Formulas" ? "formulas" : tipo === "Formats" ? "formatos" : "tudo"; o.transpor = !!transpor;
    this._aba.cola(o, this._r1, this._c1, modo, null, !!pulaVazias); avisa();
  };
  RP.moveTo = function (dest) { dest = aRange(dest, this._aba); var L = limites(this); this._aba.move(this._r1, this._c1, L[0], L[1], dest._aba, dest._r1, dest._c1); avisa(); };
  RP.autoFill = function (dest, tipo) { dest = aRange(dest, this._aba); var L = limites(this); this._aba.preenche(this._r1, this._c1, L[0], L[1], dest._r2 > L[0] ? dest._r2 : dest._r1, dest._c2 > L[1] ? dest._c2 : dest._c1, tipo === "FillCopy"); avisa(); };
  // Substituir tudo (Ctrl+U): troca nos textos e nas fórmulas do intervalo, como o Excel
  RP.replaceAll = function (de, para, crit) {
    crit = crit || {}; var a = this._aba, L = limites(this), n = 0, esc = String(de).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var re = new RegExp(crit.completeMatch ? "^" + esc + "$" : esc, crit.matchCase ? "g" : "gi");
    for (var r = this._r1; r <= L[0]; r++) for (var c = this._c1; c <= L[1]; c++) {
      var x = a.cel(r, c); if (!x) continue;
      if (x.f) { var fp = P.enParaPt(x.f), nf = fp.replace(re, function () { n++; return para; }); if (nf !== fp) a.digita(r, c, nf); continue; }
      if (typeof x.v === "string") { var nv = x.v.replace(re, function () { n++; return para; }); if (nv !== x.v) a.escreveValor(r, c, nv); }
    }
    avisa(); return carregavel({ value: n });
  };
  RP.find = RP.findOrNullObject = function (t, crit) { var a = this._aba, alvo = String(t).toLowerCase(), achou = null, L = limites(this);
    for (var r = this._r1; r <= L[0] && !achou; r++) for (var c = this._c1; c <= L[1]; c++) { var v = P.txt(a.valor(r, c) || "").toLowerCase(); if (crit && crit.completeMatch ? v === alvo : v.indexOf(alvo) >= 0) { achou = rng(a, r, c, r, c); break; } }
    return achou || nulo(); };
  RP.group = function () { falta("Range.group"); }; RP.ungroup = function () { falta("Range.ungroup"); };
  RP.showCard = function () {}; RP.setDirty = function () {};
  RP.getImage = function () { falta("Range.getImage"); return carregavel({ value: "" }); };
  RP.removeDuplicates = function (cols, cab) { var a = this._aba, L = limites(this), ini = cab ? this._r1 + 1 : this._r1, vistos = {}, linhas = [], rem = 0;
    for (var r = ini; r <= L[0]; r++) { var ch = cols.map(function (j) { return P.txt(a.valor(r, this._c1 + j) === null ? "" : a.valor(r, this._c1 + j)).toLowerCase(); }, this).join("\u0001"); if (vistos[ch]) { rem++; continue; } vistos[ch] = 1; linhas.push(a.copia(r, this._c1, r, L[1])); }
    a.limpa(ini, this._c1, L[0], L[1], "conteudo"); var self = this; linhas.forEach(function (o, i) { a.cola(o, ini + i, self._c1, "tudo"); }); avisa(); return carregavel({ removed: rem, uniqueRemaining: linhas.length }); };
  RP.getDirectPrecedents = RP.getDirectDependents = RP.getPrecedents = RP.getDependents = function () { falta("Range.precedentes"); return nulo(); };
  RP.convertToLinkedDataType = function () { falta("Range.convertToLinkedDataType"); };
  function aRange(x, aba) { if (x instanceof Range) return x; if (typeof x === "string") { var p = leEndereco(x, aba); return rng(p.aba, p.r1, p.c1, p.r2, p.c2); } throw ErroExcel("InvalidArgument", "intervalo"); }
  function absEnd(R) { return nomeAbaEnd(R._aba) + "!" + endA1(R._r1, R._c1, R._r2, R._c2).replace(/([A-Z]+)(\d+)/g, "$$$1$$$2").replace(/^([A-Z]+):([A-Z]+)$/, "$$$1:$$$2"); }
  function nulo() { var o = carregavel({ isNullObject: true, address: null, values: null, items: [] }); return o; }
  function moveCelulas(a, R, dir) {
    var L = limites(R), lin = L[0] - R._r1 + 1, col = L[1] - R._c1 + 1, u = a.usado(true);
    if (dir === "baixo" || dir === "cima") { var fimR = Math.max(u.r2, L[0]) + lin + 1, bloco = a.copia(R._r1, R._c1, fimR, L[1]);
      a.limpa(R._r1, R._c1, fimR, L[1], "tudo"); if (dir === "baixo") a.cola(bloco, R._r1 + lin, R._c1, "tudo"); else { bloco.cel = bloco.cel.slice(lin); bloco.r1 += lin; if (bloco.cel.length) a.cola(bloco, R._r1, R._c1, "tudo"); } }
    else { var fimC = Math.max(u.c2, L[1]) + col + 1, b2 = a.copia(R._r1, R._c1, L[0], fimC);
      a.limpa(R._r1, R._c1, L[0], fimC, "tudo"); if (dir === "dir") a.cola(b2, R._r1, R._c1 + col, "tudo"); else { b2.cel = b2.cel.map(function (l) { return l.slice(col); }); b2.c1 += col; if (b2.cel[0].length) a.cola(b2, R._r1, R._c1, "tudo"); } }
  }
  function ordenaRange(R, campos, cab, orient) {
    var a = R._aba, L = limites(R), ini = cab ? R._r1 + 1 : R._r1;
    var ch = (campos || [{ key: 0 }]).map(function (f) { return { c: R._c1 + (f.key || 0), desc: f.ascending === false }; });
    a.classifica(ini, R._c1, L[0], L[1], ch); avisa();
  }
  function aplicaEstilo(a, r, c, nome) {
    var E = { "Good": ["#C6EFCE", "#006100"], "Bom": ["#C6EFCE", "#006100"], "Bad": ["#FFC7CE", "#9C0006"], "Ruim": ["#FFC7CE", "#9C0006"], "Neutral": ["#FFEB9C", "#9C5700"], "Neutro": ["#FFEB9C", "#9C5700"],
      "Title": [null, "#44546A", 18, true], "Título": [null, "#44546A", 18, true], "Heading 1": [null, "#44546A", 15, true], "Título 1": [null, "#44546A", 15, true], "Total": [null, null, null, true], "Note": ["#FFFFCC", null], "Nota": ["#FFFFCC", null],
      "Input": ["#FFCC99", "#3F3F76"], "Entrada": ["#FFCC99", "#3F3F76"], "Output": ["#F2F2F2", "#3F3F3F", null, true], "Saída": ["#F2F2F2", "#3F3F3F", null, true], "Calculation": ["#F2F2F2", "#FA7D00", null, true], "Cálculo": ["#F2F2F2", "#FA7D00", null, true],
      "Currency": "moeda", "Moeda": "moeda", "Percent": "pct", "Porcentagem": "pct", "Comma": "milhar", "Vírgula": "milhar" };
    var e = E[nome]; if (!e) return;
    if (e === "moeda") { a.garante(r, c).nf = '"R$" #,##0.00'; return; } if (e === "pct") { a.garante(r, c).nf = "0%"; return; } if (e === "milhar") { a.garante(r, c).nf = "#,##0.00"; return; }
    if (e[0]) a.poeFmt(r, c, "fill", e[0]); if (e[1]) a.poeFmt(r, c, "cor", e[1]); if (e[2]) a.poeFmt(r, c, "tam", e[2]); if (e[3]) a.poeFmt(r, c, "neg", true);
  }

  // ---------------- formato da célula
  var BORDAS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideVertical", "InsideHorizontal", "DiagonalDown", "DiagonalUp"];
  function formatoDe(R) {
    var a = R._aba;
    function primeiro(ch, pad) { var f = a.fmt(R._r1, R._c1); return f[ch] === undefined ? pad : f[ch]; }
    function poe(ch, v) { varre(R, function (r, c) { a.poeFmt(r, c, ch, v); }); avisa(); }
    var fill = carregavel({ clear: function () { poe("fill", null); } }), font = carregavel({}), prot = carregavel({}), borders, o = carregavel({});
    Object.defineProperty(fill, "color", { get: function () { return primeiro("fill", "#FFFFFF"); }, set: function (v) { poe("fill", v === "" || v === "none" ? null : cor(v)); } });
    Object.defineProperty(fill, "pattern", { get: function () { return primeiro("fill", null) ? "Solid" : "None"; }, set: function () {} });
    Object.defineProperty(fill, "patternColor", { get: function () { return null; }, set: function () {} });
    [["bold", "neg", false], ["italic", "ital", false], ["color", "cor", "#000000"], ["size", "tam", 11], ["name", "fonte", "Calibri"], ["underline", "sub", "None"], ["strikethrough", "tach", false]].forEach(function (p) {
      Object.defineProperty(font, p[0], { get: function () { return primeiro(p[1], p[2]); }, set: function (v) { poe(p[1], p[0] === "color" ? cor(v) : v); } }); });
    Object.defineProperty(prot, "locked", { get: function () { return primeiro("travada", true); }, set: function (v) { poe("travada", v); } });
    Object.defineProperty(prot, "formulaHidden", { get: function () { return primeiro("ocultaF", false); }, set: function (v) { poe("ocultaF", v); } });
    o.fill = fill; o.font = font; o.protection = prot;
    [["horizontalAlignment", "ha", "General"], ["verticalAlignment", "va", "Bottom"], ["wrapText", "quebra", false], ["indentLevel", "recuo", 0], ["textOrientation", "giro", 0], ["shrinkToFit", "reduz", false]].forEach(function (p) {
      Object.defineProperty(o, p[0], { get: function () { return primeiro(p[1], p[2]); }, set: function (v) { poe(p[1], v); } }); });
    Object.defineProperty(o, "columnWidth", { get: function () { return a.largura(R._c1) * 0.75; }, set: function (v) { for (var c = R._c1; c <= Math.min(R._c2, R._c1 + 300); c++) a.larg[c] = Math.round(v / 0.75); avisa(); } });
    Object.defineProperty(o, "rowHeight", { get: function () { return a.altura(R._r1) * 0.75; }, set: function (v) { var L = limites(R); for (var r = R._r1; r <= Math.min(R.isEntireRow ? R._r2 : L[0], R._r1 + 5000); r++) a.alt[r] = Math.round(v / 0.75); avisa(); } });
    o.autofitColumns = function () { var L = limites(R); for (var c = R._c1; c <= Math.min(L[1], R._c1 + 200); c++) { var w = 30; for (var r = (R.isEntireColumn ? 0 : R._r1); r <= Math.min(R.isEntireColumn ? a.usado().r2 : L[0], 3000); r++) { var t = a.texto(r, c); if (t) { var f = a.fmt(r, c); w = Math.max(w, t.length * ((f.tam || 11) * 0.62) * (f.neg ? 1.08 : 1) + 12); } } a.larg[c] = Math.min(Math.round(w), 500); } avisa(); };
    o.autofitRows = function () { avisa(); };
    o.adjustIndent = function () {};
    borders = carregavel({ getItem: function (nome) { var b = carregavel({}); ["style", "color", "weight"].forEach(function (p) { Object.defineProperty(b, p, { get: function () { var bb = (a.fmt(R._r1, R._c1).bordas || {})[nome] || {}; return bb[p] === undefined ? (p === "style" ? "None" : p === "color" ? "#000000" : "Thin") : bb[p]; },
      set: function (v) { varre(R, function (r, c) { var lado = ladoBorda(nome, r, c, R); if (!lado) return; var x = a.garante(r, c); x.fmt = x.fmt || {}; x.fmt.bordas = x.fmt.bordas || {}; x.fmt.bordas[lado] = Object.assign({}, x.fmt.bordas[lado], (function () { var q = {}; q[p] = p === "color" ? cor(v) : v; return q; })()); });
        var t = a.garante(R._r1, R._c1); t.fmt = t.fmt || {}; t.fmt.bordas = t.fmt.bordas || {}; t.fmt.bordas[nome] = t.fmt.bordas[nome] || {}; t.fmt.bordas[nome][p] = v; avisa(); } }); }); return b; } });
    borders.items = BORDAS.map(function (n) { var b = borders.getItem(n); b.sideIndex = n; return b; });
    Object.defineProperty(borders, "color", { set: function (v) { BORDAS.slice(0, 6).forEach(function (n) { borders.getItem(n).color = v; }); }, get: function () { return "#000000"; } });
    Object.defineProperty(borders, "style", { set: function (v) { BORDAS.slice(0, 6).forEach(function (n) { borders.getItem(n).style = v; }); }, get: function () { return "Continuous"; } });
    o.borders = borders;
    return o;
  }
  function ladoBorda(nome, r, c, R) {
    switch (nome) { case "EdgeTop": return r === R._r1 ? "cima" : null; case "EdgeBottom": return r === R._r2 || (R._r2 > 1e6 && false) ? "baixo" : null; case "EdgeLeft": return c === R._c1 ? "esq" : null; case "EdgeRight": return c === R._c2 ? "dir" : null;
      case "InsideHorizontal": return r < R._r2 ? "baixo" : null; case "InsideVertical": return c < R._c2 ? "dir" : null; }
    return null;
  }
  var CORES = { red: "#FF0000", green: "#008000", blue: "#0000FF", yellow: "#FFFF00", white: "#FFFFFF", black: "#000000", orange: "#FFA500", gray: "#808080", grey: "#808080", purple: "#800080", lightgreen: "#90EE90", lightblue: "#ADD8E6", pink: "#FFC0CB" };
  function cor(v) { if (v === null || v === undefined) return null; v = String(v); if (CORES[v.toLowerCase()]) return CORES[v.toLowerCase()]; if (/^#[0-9a-f]{3}$/i.test(v)) return "#" + v.slice(1).split("").map(function (x) { return x + x; }).join("").toUpperCase(); return v.toUpperCase(); }

  // ---------------- formatação condicional
  function condicionais(R) {
    var a = R._aba;
    function regrasAqui() { return a.cfs.filter(function (f) { return !(f.r2 < R._r1 || f.r1 > R._r2 || f.c2 < R._c1 || f.c1 > R._c2); }); }
    var col = carregavel({
      add: function (tipo) { var L = limites(R); var reg = { tipo: "valor", r1: R._r1, c1: R._c1, r2: R.isEntireColumn ? Math.max(L[0], 999) : L[0], c2: L[1], officeTipo: tipo, fmt: {} }; a.cfs.push(reg); avisa(); return cfObj(reg); },
      getCount: function () { return carregavel({ value: regrasAqui().length }); },
      getItemAt: function (i) { return cfObj(regrasAqui()[i]); },
      clearAll: function () { a.cfs = a.cfs.filter(function (f) { return f.r2 < R._r1 || f.r1 > R._r2 || f.c2 < R._c1 || f.c1 > R._c2; }); avisa(); }
    });
    Object.defineProperty(col, "items", { get: function () { return regrasAqui().map(cfObj); } });
    return col;
  }
  function fmtCF(reg) {
    var o = carregavel({}), fill = carregavel({ clear: function () { delete reg.fmt.fill; } }), font = carregavel({});
    Object.defineProperty(fill, "color", { get: function () { return reg.fmt.fill || null; }, set: function (v) { reg.fmt.fill = cor(v); avisa(); } });
    Object.defineProperty(font, "color", { get: function () { return reg.fmt.cor || null; }, set: function (v) { reg.fmt.cor = cor(v); avisa(); } });
    Object.defineProperty(font, "bold", { get: function () { return !!reg.fmt.neg; }, set: function (v) { reg.fmt.neg = v; avisa(); } });
    Object.defineProperty(font, "italic", { get: function () { return !!reg.fmt.ital; }, set: function (v) { reg.fmt.ital = v; avisa(); } });
    Object.defineProperty(font, "strikethrough", { get: function () { return !!reg.fmt.tach; }, set: function (v) { reg.fmt.tach = v; avisa(); } });
    o.fill = fill; o.font = font; o.borders = carregavel({ getItem: function () { return carregavel({}); } });
    Object.defineProperty(o, "numberFormat", { get: function () { return reg.fmt.nf || null; }, set: function (v) { reg.fmt.nf = v; avisa(); } });
    return o;
  }
  var OPS = { GreaterThan: "maior", LessThan: "menor", EqualTo: "igual", NotEqualTo: "diferente", GreaterThanOrEqual: "maiorIgual", LessThanOrEqual: "menorIgual", Between: "entre", NotBetween: "fora" };
  function cfObj(reg) {
    if (!reg) return nulo();
    var t = String(reg.officeTipo || ""), o = carregavel({ "delete": function () { var L = reg._aba; pasta.abas.forEach(function (a) { var i = a.cfs.indexOf(reg); if (i >= 0) a.cfs.splice(i, 1); }); avisa(); }, getRange: function () { var ab = pasta.abas.filter(function (a) { return a.cfs.indexOf(reg) >= 0; })[0]; return rng(ab, reg.r1, reg.c1, reg.r2, reg.c2); }, getRangeOrNullObject: function () { return o.getRange(); } });
    Object.defineProperty(o, "type", { get: function () { return t; } });
    Object.defineProperty(o, "priority", { get: function () { return 0; }, set: function () {} });
    Object.defineProperty(o, "stopIfTrue", { get: function () { return !!reg.para; }, set: function (v) { reg.para = v; } });
    var tl = t.toLowerCase();
    if (tl === "custom") { reg.tipo = "formula"; var rule = carregavel({}); Object.defineProperty(rule, "formula", { get: function () { return reg.formula; }, set: function (v) { reg.formula = P.normalizaEn(v); avisa(); } });
      Object.defineProperty(rule, "formulaLocal", { get: function () { return P.enParaPt(reg.formula); }, set: function (v) { reg.formula = P.ptParaEn(v); avisa(); } }); o.custom = carregavel({ rule: rule, format: fmtCF(reg) }); }
    else if (tl === "cellvalue") { reg.tipo = "valor"; var cv = carregavel({ format: fmtCF(reg) }); Object.defineProperty(cv, "rule", { get: function () { return { formula1: reg.f1, formula2: reg.f2, operator: reg.opOffice || Object.keys(OPS).filter(function (k) { return OPS[k] === reg.op; })[0] }; }, set: function (v) { reg.f1 = v.formula1; reg.f2 = v.formula2; reg.op = OPS[String(v.operator).replace(/To$/, "")] || "maior"; reg.opOffice = v.operator; avisa(); } }); o.cellValue = cv; }
    else if (tl === "containstext" || tl === "textcomparison") { reg.tipo = "texto"; var tc = carregavel({ format: fmtCF(reg) }); Object.defineProperty(tc, "rule", { get: function () { return { text: reg.texto, operator: reg.opTexto || "Contains" }; }, set: function (v) { reg.texto = v.text; reg.opTexto = v.operator; reg.op = /Begins/i.test(v.operator) ? "comeca" : /Ends/i.test(v.operator) ? "termina" : /NotContains/i.test(v.operator) ? "naoContem" : "contem"; avisa(); } }); o.textComparison = tc; }
    else if (tl === "topbottom") { reg.tipo = "topo"; var tb = carregavel({ format: fmtCF(reg) }); Object.defineProperty(tb, "rule", { get: function () { return { rank: reg.n, type: reg.tipoTopo }; }, set: function (v) { reg.n = v.rank; reg.tipoTopo = v.type; reg.baixo = /Bottom/i.test(v.type); reg.pct = /Percent/i.test(v.type); avisa(); } }); o.topBottom = tb; }
    else if (tl === "presetcriteria") { reg.tipo = "dup"; var pc = carregavel({ format: fmtCF(reg) }); Object.defineProperty(pc, "rule", { get: function () { return { criterion: reg.criterio }; }, set: function (v) { reg.criterio = v.criterion; var c = String(v.criterion).toLowerCase();
      if (/duplicate/.test(c)) { reg.tipo = "dup"; reg.dup = "dup"; } else if (/unique/.test(c)) { reg.tipo = "dup"; reg.dup = "unico"; } else if (/aboveaverage/.test(c)) { reg.tipo = "media"; reg.media = "acima"; } else if (/belowaverage/.test(c)) { reg.tipo = "media"; reg.media = "abaixo"; } else if (/^blanks/.test(c)) { reg.tipo = "vazio"; } else if (/nonblanks/.test(c)) { reg.tipo = "vazio"; reg.op = "naoVazio"; } else if (/^errors/.test(c)) reg.tipo = "erro"; avisa(); } }); o.preset = pc; }
    else if (tl === "databar") { reg.tipo = "barra"; o.dataBar = carregavel({ barDirection: "Context", showDataBarOnly: false, positiveFormat: carregavel({ fillColor: "#638EC6", gradientFill: true }), negativeFormat: carregavel({}), lowerBoundRule: {}, upperBoundRule: {}, axisFormat: "Automatic" });
      Object.defineProperty(o.dataBar.positiveFormat, "fillColor", { get: function () { return reg.cor || "#638EC6"; }, set: function (v) { reg.cor = cor(v); avisa(); } }); }
    else if (tl === "colorscale") { reg.tipo = "escala"; var cs = carregavel({}); Object.defineProperty(cs, "criteria", { get: function () { return reg.criterios || {}; }, set: function (v) { reg.criterios = v; var L = [v.minimum, v.midpoint, v.maximum].filter(Boolean).map(function (x) { return cor(x.color); }); if (L.length >= 2) reg.cores = L; avisa(); } }); o.colorScale = cs; }
    else if (tl === "iconset") { reg.tipo = "icones"; var is = carregavel({ reverseIconOrder: false, showIconOnly: false, criteria: [] }); Object.defineProperty(is, "style", { get: function () { return reg.estiloIcone || "ThreeArrows"; }, set: function (v) { reg.estiloIcone = v; var s = String(v);
      reg.icones = /Traffic|Signs|Symbols/i.test(s) ? ["●", "●", "●"] : /Flags/i.test(s) ? ["⚑", "⚑", "⚑"] : /Stars/i.test(s) ? ["★", "⯪", "☆"] : ["▲", "▶", "▼"]; avisa(); } }); o.iconSet = is; reg.icones = ["▲", "▶", "▼"]; }
    else { falta("ConditionalFormat." + t); }
    return o;
  }

  // ---------------- validação de dados
  var TIPOS_V = { list: "lista", wholeNumber: "inteiro", decimal: "decimal", date: "data", time: "hora", textLength: "tamanho", custom: "personalizado" };
  var TIPOS_V_OFF = { lista: "List", inteiro: "WholeNumber", decimal: "Decimal", data: "Date", hora: "Time", tamanho: "TextLength", personalizado: "Custom" };
  function validacao(R) {
    var a = R._aba;
    function regras() { return a.valids.filter(function (v) { return !(v.r2 < R._r1 || v.r1 > R._r2 || v.c2 < R._c1 || v.c1 > R._c2); }); }
    function minha(cria) { var L = limites(R), v = a.valids.filter(function (x) { return x.r1 === R._r1 && x.c1 === R._c1 && x.r2 === (R.isEntireColumn ? Math.max(L[0], 999) : L[0]) && x.c2 === L[1]; })[0];
      if (!v && cria) { v = { r1: R._r1, c1: R._c1, r2: R.isEntireColumn ? Math.max(L[0], 999) : L[0], c2: L[1], tipo: "qualquer" }; a.valids.push(v); } return v; }
    var o = carregavel({ clear: function () { a.valids = a.valids.filter(function (v) { return v.r2 < R._r1 || v.r1 > R._r2 || v.c2 < R._c1 || v.c1 > R._c2; }); avisa(); } });
    Object.defineProperty(o, "type", { get: function () { var rs = regras(); if (!rs.length) return "None"; var t = rs.map(function (v) { return v.tipo; }); if (t.some(function (x) { return x !== t[0]; })) return "Inconsistent"; return TIPOS_V_OFF[t[0]] || "None"; } });
    Object.defineProperty(o, "valid", { get: function () { var ok = true; varre(R, function (r, c) { if (!a.validaDigitado(r, c, a.valor(r, c))) ok = false; }); return ok; } });
    Object.defineProperty(o, "rule", { get: function () { var v = regras()[0]; if (!v) return {}; var q = {}; var k = Object.keys(TIPOS_V).filter(function (x) { return TIPOS_V[x] === v.tipo; })[0];
        if (v.tipo === "lista") q.list = { inCellDropDown: true, source: v.fonte || (v.lista || []).join(",") }; else if (v.tipo === "personalizado") q.custom = { formula: v.f1 }; else if (k) q[k] = { formula1: v.f1, formula2: v.f2, operator: v.opOffice || Object.keys(OPS).filter(function (x) { return OPS[x] === v.op; })[0] || "Between" }; return q; },
      set: function (q) { var v = minha(true); Object.keys(q).forEach(function (k) { var x = q[k]; if (!x) return; v.tipo = TIPOS_V[k] || "qualquer";
        if (k === "list") { var s = x.source; if (s instanceof Range) s = "=" + s.address.replace(/^[^!]*!/, (s._aba === a ? "" : nomeAbaEnd(s._aba) + "!")).replace(/([A-Z]+)(\d+)/g, "$$$1$$$2"); if (typeof s === "string" && s.charAt(0) === "=") { v.fonte = P.normalizaEn(s); v.lista = null; } else { v.lista = String(s).split(/[,;]/).map(function (t) { return t.trim(); }); v.fonte = String(s); } v.seta = x.inCellDropDown !== false; }
        else if (k === "custom") v.f1 = typeof x.formula === "string" && x.formula.charAt(0) === "=" ? P.normalizaEn(x.formula) : x.formula;
        else { v.f1 = x.formula1 instanceof Range ? "=" + x.formula1.address.replace(/^[^!]*!/, "") : x.formula1; v.f2 = x.formula2 instanceof Range ? "=" + x.formula2.address.replace(/^[^!]*!/, "") : x.formula2; v.op = OPS[String(x.operator || "Between").replace(/To$/, "")] || "entre"; v.opOffice = x.operator || "Between"; } }); avisa(); } });
    Object.defineProperty(o, "prompt", { get: function () { var v = regras()[0]; return (v && v.aviso) || { showPrompt: false, title: "", message: "" }; }, set: function (x) { minha(true).aviso = x; } });
    Object.defineProperty(o, "errorAlert", { get: function () { var v = regras()[0]; return (v && v.alerta) || { showAlert: true, style: "Stop", title: "", message: "" }; }, set: function (x) { minha(true).alerta = x; } });
    Object.defineProperty(o, "ignoreBlanks", { get: function () { return true; }, set: function () {} });
    return o;
  }

  // ------------------------------------------------------------------ Worksheet
  var cachePlan = new WeakMap();
  function planilhaDe(aba) { if (!aba) return null; var w = cachePlan.get(aba); if (!w) { w = new Worksheet(aba); cachePlan.set(aba, w); } return w; }
  function Worksheet(aba) { this._aba = aba; carregavel(this); }
  var WP = Worksheet.prototype;
  function wprop(n, g, s) { Object.defineProperty(WP, n, { get: g, set: s || function () { falta("Worksheet." + n + "="); }, configurable: true }); }
  wprop("name", function () { return this._aba.nome; }, function (v) { renomeia(this._aba, v); });
  wprop("id", function () { return this._aba.id; });
  wprop("position", function () { return pasta.abas.indexOf(this._aba); }, function (v) { var i = pasta.abas.indexOf(this._aba); pasta.abas.splice(i, 1); pasta.abas.splice(Math.max(0, Math.min(v, pasta.abas.length)), 0, this._aba); pasta.marcaSujo(); pasta.muda("abas"); });
  wprop("visibility", function () { return this._aba.visivel ? "Visible" : "Hidden"; }, function (v) { this._aba.visivel = v === "Visible"; pasta.muda("abas"); });
  wprop("tabColor", function () { return this._aba.corGuia || ""; }, function (v) { this._aba.corGuia = v ? cor(v) : null; pasta.muda("abas"); });
  wprop("showGridlines", function () { return this._aba.grade; }, function (v) { this._aba.grade = !!v; avisa(); });
  wprop("showHeadings", function () { return this._aba.cabecalhos !== false; }, function (v) { this._aba.cabecalhos = !!v; avisa(); });
  wprop("standardWidth", function () { return this._aba.larguraPadrao * 0.75 / 7; }, function (v) { this._aba.larguraPadrao = Math.round(v * 7 / 0.75); avisa(); });
  wprop("standardHeight", function () { return this._aba.alturaPadrao * 0.75; });
  wprop("isNullObject", function () { return false; });
  wprop("enableCalculation", function () { return true; }, function () {});
  wprop("protection", function () { var a = this._aba, o = carregavel({ protect: function (op, senha) { a.protegida = true; a.protecao = { opcoes: op || {}, senha: senha || null }; avisa(); }, unprotect: function (senha) { if (a.protecao && a.protecao.senha && senha !== a.protecao.senha) throw ErroExcel("InvalidArgument", "Senha incorreta"); a.protegida = false; avisa(); } });
    Object.defineProperty(o, "protected", { get: function () { return a.protegida; } }); Object.defineProperty(o, "options", { get: function () { return (a.protecao && a.protecao.opcoes) || {}; } }); return o; });
  wprop("freezePanes", function () { var a = this._aba; return carregavel({ freezeRows: function (n) { a.congela = { l: n || 0, c: 0 }; avisa(); }, freezeColumns: function (n) { a.congela = { l: 0, c: n || 0 }; avisa(); },
    freezeAt: function (x) { x = aRange(x, a); a.congela = { l: x._r2 + 1, c: x._c2 + 1 }; avisa(); }, unfreeze: function () { a.congela = { l: 0, c: 0 }; avisa(); },
    getLocationOrNullObject: function () { return a.congela.l || a.congela.c ? rng(a, 0, 0, Math.max(0, a.congela.l - 1), Math.max(0, a.congela.c - 1)) : nulo(); } }); });
  wprop("autoFilter", function () { var a = this._aba; var o = carregavel({
    apply: function (R, col, crit) { R = R ? aRange(R, a) : (a.filtro ? rng(a, a.filtro.r1, a.filtro.c1, a.filtro.r2, a.filtro.c2) : null); if (!R) return; var L = limites(R);
      if (!a.filtro || a.filtro.r1 !== R._r1 || a.filtro.c1 !== R._c1) a.filtro = { r1: R._r1, c1: R._c1, r2: L[0], c2: L[1], crit: {} };
      if (col !== undefined && crit) { var c = R._c1 + col, cr = {}; if (crit.filterOn === "Values" || crit.values) cr.valores = (crit.values || []).map(String); else if (crit.criterion1) { var m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(crit.criterion1); cr.op = m[1] || "="; cr.v1 = m[2]; if (crit.criterion2) { var m2 = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(crit.criterion2); cr.op2 = m2[1] || "="; cr.v2 = m2[2]; cr.e = crit.operator === "Or" ? "ou" : "e"; } } a.filtro.crit[c] = cr; }
      a.aplicaFiltro(); avisa(); },
    remove: function () { if (a.filtro) { for (var r = a.filtro.r1; r <= a.filtro.r2; r++) delete a.linOculta[r]; } a.filtro = null; avisa(); },
    clearCriteria: function () { if (a.filtro) { a.filtro.crit = {}; a.aplicaFiltro(); } avisa(); },
    reapply: function () { a.aplicaFiltro(); avisa(); },
    getRange: function () { return a.filtro ? rng(a, a.filtro.r1, a.filtro.c1, a.filtro.r2, a.filtro.c2) : nulo(); }, getRangeOrNullObject: function () { return o.getRange(); } });
    Object.defineProperty(o, "enabled", { get: function () { return !!a.filtro; } }); Object.defineProperty(o, "isDataFiltered", { get: function () { return !!(a.filtro && Object.keys(a.filtro.crit).length); } });
    Object.defineProperty(o, "criteria", { get: function () { return a.filtro ? Object.keys(a.filtro.crit).map(function (c) { var x = a.filtro.crit[c]; return x.valores ? { filterOn: "Values", values: x.valores } : { filterOn: "Custom", criterion1: (x.op || "") + (x.v1 || "") }; }) : []; } });
    return o; });
  wprop("tables", function () { return colecaoTabelas(this._aba); });
  wprop("names", function () { return colecaoNomes(this._aba); });
  wprop("charts", function () { return colecaoGraficos(this._aba); });
  wprop("pivotTables", function () { falta("PivotTables"); return vazio("pivotTables"); });
  wprop("shapes", function () { return colecaoFormas(this._aba); });
  wprop("slicers", function () { falta("Slicers"); return vazio("slicers"); });
  wprop("comments", function () { return colecaoAnot("com", this._aba); });
  wprop("notes", function () { return colecaoAnot("nota", this._aba); });
  wprop("pageLayout", function () { var a = this._aba; a.pagina = a.pagina || {}; return paginaDe(a); });
  wprop("horizontalPageBreaks", function () { var a = this._aba; a.quebras = a.quebras || []; return carregavel({ add: function (R) { a.quebras.push(aRange(R, a)._r1); avisa(); }, removePageBreaks: function () { a.quebras = []; }, getCount: function () { return carregavel({ value: a.quebras.length }); }, get items() { return a.quebras.map(function (r) { return carregavel({ getCellAfterBreak: function () { return rng(a, r, 0, r, 0); }, delete: function () { var i = a.quebras.indexOf(r); if (i >= 0) a.quebras.splice(i, 1); avisa(); } }); }); } }); });
  wprop("verticalPageBreaks", function () { return carregavel({ add: function () {}, removePageBreaks: function () {}, items: [] }); });
  wprop("onChanged", function () { var a = this._aba; return { add: function (h) { a.aoMudar = a.aoMudar || []; a.aoMudar.push(h); return carregavel({ remove: function () { a.aoMudar = a.aoMudar.filter(function (x) { return x !== h; }); } }); } }; });
  wprop("onSelectionChanged", function () { var a = this._aba; return { add: function (h) { a.aoSelecionar = a.aoSelecionar || []; a.aoSelecionar.push(h); return carregavel({ remove: function () {} }); } }; });
  wprop("onCalculated", function () { return { add: function () { return carregavel({ remove: function () {} }); } }; });
  WP.getRange = function (a) { if (a === undefined || a === null || a === "") return rng(this._aba, 0, 0, P.MAXR - 1, P.MAXC - 1); var p = leEndereco(a, this._aba); return rng(p.aba, p.r1, p.c1, p.r2, p.c2); };
  WP.getRangeByIndexes = function (r, c, nr, nc) { return rng(this._aba, r, c, r + nr - 1, c + nc - 1); };
  WP.getCell = function (r, c) { return rng(this._aba, r, c, r, c); };
  WP.getUsedRange = function (so) { var u = this._aba.usado(!so); if (u.vazio) return rng(this._aba, 0, 0, 0, 0); return rng(this._aba, u.r1, u.c1, u.r2, u.c2); };
  WP.getUsedRangeOrNullObject = function (so) { var u = this._aba.usado(!so); return u.vazio ? nulo() : rng(this._aba, u.r1, u.c1, u.r2, u.c2); };
  WP.activate = function () { pasta.ativar(this._aba); };
  WP["delete"] = function () { pasta.removeAba(this._aba); avisa(); };
  WP.calculate = function () { pasta.recalcula(); };
  WP.copy = function (pos, rel) { var n = this._aba.nome + " (2)"; var i = 2; while (pasta.aba(n)) n = this._aba.nome + " (" + (++i) + ")"; var nova = pasta.novaAba(n); var u = this._aba.usado(true); if (!u.vazio) nova.cola(this._aba.copia(0, 0, u.r2, u.c2), 0, 0, "tudo"); nova.larg = Object.assign({}, this._aba.larg); nova.alt = Object.assign({}, this._aba.alt); avisa(); return planilhaDe(nova); };
  WP.replaceAll = function (de, para, crit) { var u = this._aba.usado(true); return u.vazio ? carregavel({ value: 0 }) : rng(this._aba, u.r1, u.c1, u.r2, u.c2).replaceAll(de, para, crit); };
  WP.getRanges = function (ad) { var self = this; return areas(this._aba, String(ad || "").split(/[,;]/).map(function (x) { return self.getRange(x.trim()); })); };
  WP.getNext = WP.getNextOrNullObject = function () { var i = pasta.abas.indexOf(this._aba); return i + 1 < pasta.abas.length ? planilhaDe(pasta.abas[i + 1]) : nulo(); };
  WP.getPrevious = WP.getPreviousOrNullObject = function () { var i = pasta.abas.indexOf(this._aba); return i > 0 ? planilhaDe(pasta.abas[i - 1]) : nulo(); };
  WP.findAll = WP.findAllOrNullObject = function () { falta("Worksheet.findAll"); return nulo(); };
  function renomeia(aba, novo) {
    if (novo === aba.nome) return; if (pasta.aba(novo) && pasta.aba(novo) !== aba) throw ErroExcel("InvalidArgument", "Nome de aba repetido");
    var velho = aba.nome; aba.nome = novo;
    pasta.abas.forEach(function (a) { a.m.forEach(function (x) { if (x.f && x.f.indexOf("!") >= 0) { x.f = trocaAbaNaFormula(x.f, velho, novo); x.ast = null; } }); });
    pasta.marcaSujo(); pasta.muda("abas");
  }
  function trocaAbaNaFormula(f, velho, novo) { var T = P.fichas(f.slice(1), "en"); T.forEach(function (t) { if (t.t === "aba" && t.v.toLowerCase() === velho.toLowerCase()) t.v = novo; }); return "=" + P.escreve(T, "en"); }
  function paginaDe(a) { var pg = a.pagina, o = carregavel({ setPrintArea: function (x) { pg.area = typeof x === "string" ? x : x.address; avisa(); }, setPrintTitleRows: function (x) { pg.titulos = typeof x === "string" ? x : x.address; }, setPrintTitleColumns: function (x) { pg.titulosCol = typeof x === "string" ? x : x.address; },
      getPrintArea: function () { return pg.area ? WP.getRange.call(planilhaDe(a), String(pg.area).replace(/^.*!/, "")) : nulo(); }, getPrintAreaOrNullObject: function () { return o.getPrintArea(); }, getPrintTitleRowsOrNullObject: function () { return pg.titulos ? WP.getRange.call(planilhaDe(a), String(pg.titulos).replace(/^.*!/, "")) : nulo(); },
      headersFooters: carregavel({ defaultForAllPages: carregavel({}) }), zoom: {} });
    ["orientation", "paperSize", "centerHorizontally", "centerVertically", "printGridlines", "printHeadings", "blackAndWhite", "draftMode", "firstPageNumber", "printComments", "printErrors", "printOrder"].forEach(function (k) { Object.defineProperty(o, k, { get: function () { return pg[k] === undefined ? (k === "orientation" ? "Portrait" : k === "paperSize" ? "A4" : false) : pg[k]; }, set: function (v) { pg[k] = v; } }); });
    Object.defineProperty(o, "leftMargin", { get: function () { return pg.m === undefined ? 51 : pg.m; }, set: function (v) { pg.m = v; } });
    ["rightMargin", "topMargin", "bottomMargin", "headerMargin", "footerMargin"].forEach(function (k) { Object.defineProperty(o, k, { get: function () { return pg[k] === undefined ? 54 : pg[k]; }, set: function (v) { pg[k] = v; } }); });
    Object.defineProperty(o, "zoom", { get: function () { return pg.zoom || { scale: 100 }; }, set: function (v) { pg.zoom = v; } });
    o.headersFooters.defaultForAllPages = carregavel({}); ["centerHeader", "leftHeader", "rightHeader", "centerFooter", "leftFooter", "rightFooter"].forEach(function (k) { Object.defineProperty(o.headersFooters.defaultForAllPages, k, { get: function () { return pg[k] || ""; }, set: function (v) { pg[k] = v; } }); });
    return o; }

  // ---------------- coleção de abas
  function colecaoAbas() {
    var o = carregavel({
      getItem: function (n) { var a = pasta.aba(n) || pasta.abas.filter(function (x) { return x.id === n; })[0]; if (!a) throw ErroExcel("ItemNotFound", "A aba '" + n + "' não existe."); return planilhaDe(a); },
      getItemOrNullObject: function (n) { var a = pasta.aba(n); return a ? planilhaDe(a) : nulo(); },
      add: function (n) { var a = pasta.novaAba(n || undefined); avisa(); return planilhaDe(a); },
      getActiveWorksheet: function () { return planilhaDe(pasta.ativa); },
      getCount: function () { return carregavel({ value: pasta.abas.length }); },
      getFirst: function () { return planilhaDe(pasta.abas[0]); }, getLast: function () { return planilhaDe(pasta.abas[pasta.abas.length - 1]); },
      onActivated: { add: function () { return carregavel({ remove: function () {} }); } }, onChanged: { add: function () { return carregavel({ remove: function () {} }); } }
    });
    Object.defineProperty(o, "items", { get: function () { return pasta.abas.map(planilhaDe); } });
    return o;
  }
  // ---------------- nomes
  function itemNome(d) {
    var o = carregavel({ "delete": function () { Object.keys(pasta.nomes).forEach(function (k) { if (pasta.nomes[k] === d) delete pasta.nomes[k]; }); pasta.marcaSujo(); avisa(); },
      getRange: function () { var r = P.avalia(P.parse(d.f), { pasta: pasta, aba: d.aba || pasta.ativa, r: 0, c: 0, vars: null }); if (!(r instanceof P.Ref)) throw ErroExcel("InvalidReference", "O nome não aponta para um intervalo"); return rng(r.aba, r.r1, r.c1, r.r2, r.c2); },
      getRangeOrNullObject: function () { try { return o.getRange(); } catch (e) { return nulo(); } } });
    Object.defineProperty(o, "name", { get: function () { return d.nome; } });
    Object.defineProperty(o, "formula", { get: function () { return d.f; }, set: function (v) { d.f = P.normalizaEn(v); d.arvore = null; pasta.marcaSujo(); } });
    Object.defineProperty(o, "value", { get: function () { return String(d.f).replace(/^=/, ""); } });
    Object.defineProperty(o, "type", { get: function () { return /^=[^!]*![$A-Z0-9:]+$/i.test(d.f) || /^=\$?[A-Z]+\$?\d+/.test(d.f) ? "Range" : typeof P.leDigitado(String(d.f).replace(/^=/, "")).v === "number" ? "Double" : "String"; } });
    Object.defineProperty(o, "scope", { get: function () { return d.aba ? "Worksheet" : "Workbook"; } });
    Object.defineProperty(o, "visible", { get: function () { return true; }, set: function () {} });
    Object.defineProperty(o, "comment", { get: function () { return d.comentario || ""; }, set: function (v) { d.comentario = v; } });
    Object.defineProperty(o, "worksheetOrNullObject", { get: function () { return d.aba ? planilhaDe(d.aba) : nulo(); } });
    return o;
  }
  function colecaoNomes(aba) {
    function lista() { return Object.keys(pasta.nomes).map(function (k) { return pasta.nomes[k]; }).filter(function (d) { return aba ? d.aba === aba : !d.aba; }); }
    var o = carregavel({
      add: function (n, ref, com) { var f = ref instanceof Range ? "=" + absEnd(ref) : String(ref).charAt(0) === "=" ? ref : "=" + ref; var d = pasta.defineNome(n, P.normalizaEn(f), aba || null); d.comentario = com; avisa(); return itemNome(d); },
      addFormulaLocal: function (n, f, com) { return o.add(n, P.ptParaEn(f), com); },
      getItem: function (n) { var d = aba ? pasta.nomes[aba.nome.toUpperCase() + "!" + String(n).toUpperCase()] : pasta.nomes[String(n).toUpperCase()]; if (!d) throw ErroExcel("ItemNotFound", "O nome " + n + " não existe."); return itemNome(d); },
      getItemOrNullObject: function (n) { try { return o.getItem(n); } catch (e) { return nulo(); } },
      getCount: function () { return carregavel({ value: lista().length }); }
    });
    Object.defineProperty(o, "items", { get: function () { return lista().map(itemNome); } });
    return o;
  }
  // ---------------- tabelas
  function objTabela(t) {
    var o = carregavel({
      getRange: function () { return rng(t.aba, t.r1, t.c1, t.r2, t.c2); },
      getDataBodyRange: function () { return rng(t.aba, t.r1 + 1, t.c1, Math.max(t.r1 + 1, t.fimDados()), t.c2); },
      getHeaderRowRange: function () { return rng(t.aba, t.r1, t.c1, t.r1, t.c2); },
      getTotalRowRange: function () { return t.totais ? rng(t.aba, t.r2, t.c1, t.r2, t.c2) : nulo(); },
      "delete": function () { pasta.tabelas.splice(pasta.tabelas.indexOf(t), 1); t.aba.limpa(t.r1, t.c1, t.r2, t.c2, "tudo"); avisa(); },
      convertToRange: function () { pasta.tabelas.splice(pasta.tabelas.indexOf(t), 1); avisa(); return o.getRange(); },
      clearFilters: function () { avisa(); }, reapplyFilters: function () {},
      resize: function (x) { x = aRange(x, t.aba); t.r1 = x._r1; t.c1 = x._c1; t.r2 = x._r2; t.c2 = x._c2; t.atualizaCols(); pasta.marcaSujo(); avisa(); },
      sort: carregavel({ apply: function (campos) { ordenaRange(rng(t.aba, t.r1 + 1, t.c1, t.fimDados(), t.c2), campos, false); } }),
      autoFilter: carregavel({ apply: function () {}, clearCriteria: function () {} })
    });
    Object.defineProperty(o, "name", { get: function () { return t.nome; }, set: function (v) { var velho = t.nome; t.nome = v; pasta.abas.forEach(function (a) { a.m.forEach(function (x) { if (x.f && x.f.indexOf(velho + "[") >= 0) { x.f = x.f.split(velho + "[").join(v + "["); x.ast = null; } }); }); pasta.marcaSujo(); avisa(); } });
    Object.defineProperty(o, "id", { get: function () { return t.nome; } });
    Object.defineProperty(o, "showTotals", { get: function () { return t.totais; }, set: function (v) { t.poeTotais(!!v); avisa(); } });
    Object.defineProperty(o, "showHeaders", { get: function () { return true; }, set: function () {} });
    Object.defineProperty(o, "showBandedRows", { get: function () { return t.listras; }, set: function (v) { t.listras = v; avisa(); } });
    Object.defineProperty(o, "showBandedColumns", { get: function () { return false; }, set: function () {} });
    Object.defineProperty(o, "showFilterButton", { get: function () { return t.filtro; }, set: function (v) { t.filtro = v; avisa(); } });
    Object.defineProperty(o, "highlightFirstColumn", { get: function () { return false; }, set: function () {} });
    Object.defineProperty(o, "highlightLastColumn", { get: function () { return false; }, set: function () {} });
    Object.defineProperty(o, "style", { get: function () { return t.estilo; }, set: function (v) { t.estilo = v; avisa(); } });
    Object.defineProperty(o, "worksheet", { get: function () { return planilhaDe(t.aba); } });
    Object.defineProperty(o, "rows", { get: function () { var rows = carregavel({ add: function (i, vals) { (vals || [null]).forEach(function (l) { t.novaLinha(l); }); pasta.marcaSujo(); avisa(); }, getCount: function () { return carregavel({ value: t.fimDados() - t.r1 }); },
        getItemAt: function (i) { var r = t.r1 + 1 + i; var x = carregavel({ getRange: function () { return rng(t.aba, r, t.c1, r, t.c2); }, "delete": function () { t.aba.exclui("lin", r, 1); avisa(); } }); Object.defineProperty(x, "values", { get: function () { return x.getRange().values; }, set: function (v) { x.getRange().values = v; } }); return x; } });
      Object.defineProperty(rows, "count", { get: function () { return t.fimDados() - t.r1; } }); Object.defineProperty(rows, "items", { get: function () { var L = []; for (var i = 0; i < t.fimDados() - t.r1; i++) L.push(rows.getItemAt(i)); return L; } }); return rows; } });
    Object.defineProperty(o, "columns", { get: function () { function col(i) { var c = t.c1 + i, x = carregavel({ getDataBodyRange: function () { return rng(t.aba, t.r1 + 1, c, Math.max(t.r1 + 1, t.fimDados()), c); }, getRange: function () { return rng(t.aba, t.r1, c, t.r2, c); }, getHeaderRowRange: function () { return rng(t.aba, t.r1, c, t.r1, c); }, getTotalRowRange: function () { return rng(t.aba, t.r2, c, t.r2, c); }, "delete": function () { falta("TableColumn.delete"); } });
        Object.defineProperty(x, "name", { get: function () { return P.txt(t.aba.valor(t.r1, c)); }, set: function (v) { t.aba.escreveValor(t.r1, c, v); t.atualizaCols(); avisa(); } }); Object.defineProperty(x, "index", { get: function () { return i; } });
        Object.defineProperty(x, "values", { get: function () { return x.getRange().values; } }); x.filter = carregavel({ apply: function () {}, clear: function () {}, applyValuesFilter: function () {} }); return x; }
      var cols = carregavel({ getItem: function (n) { var i = typeof n === "number" ? n : t.colIdx(n); if (i < 0) throw ErroExcel("ItemNotFound", "Coluna " + n); return col(i); }, getItemOrNullObject: function (n) { var i = t.colIdx(n); return i < 0 ? nulo() : col(i); }, getItemAt: function (i) { return col(i); },
        add: function (i, vals, nome) { var c = t.c2 + 1; t.c2 = c; t.aba.escreveValor(t.r1, c, nome || ("Coluna" + (c - t.c1 + 1))); if (vals) vals.slice(1).forEach(function (l, k) { var v = l[0]; if (typeof v === "string" && v.charAt(0) === "=") t.aba.escreveFormula(t.r1 + 1 + k, c, v); else t.aba.escreveValor(t.r1 + 1 + k, c, v); }); t.atualizaCols(); pasta.marcaSujo(); avisa(); return col(c - t.c1); }, getCount: function () { return carregavel({ value: t.c2 - t.c1 + 1 }); } });
      Object.defineProperty(cols, "items", { get: function () { var L = []; for (var i = 0; i <= t.c2 - t.c1; i++) L.push(col(i)); return L; } }); Object.defineProperty(cols, "count", { get: function () { return t.c2 - t.c1 + 1; } }); return cols; } });
    return o;
  }
  function colecaoTabelas(aba) {
    function lista() { return pasta.tabelas.filter(function (t) { return !aba || t.aba === aba; }); }
    var o = carregavel({
      add: function (end, cab) { var R = end instanceof Range ? end : aRange(end, aba || pasta.ativa), L = limites(R); var t = pasta.novaTabela(R._aba, R._r1, R._c1, L[0], L[1], cab); avisa(); return objTabela(t); },
      getItem: function (n) { var t = pasta.tabela(n); if (!t || (aba && t.aba !== aba)) throw ErroExcel("ItemNotFound", "A tabela " + n + " não existe."); return objTabela(t); },
      getItemOrNullObject: function (n) { var t = pasta.tabela(n); return t && (!aba || t.aba === aba) ? objTabela(t) : nulo(); },
      getItemAt: function (i) { return objTabela(lista()[i]); },
      getCount: function () { return carregavel({ value: lista().length }); },
      onChanged: { add: function () { return carregavel({ remove: function () {} }); } }
    });
    Object.defineProperty(o, "items", { get: function () { return lista().map(objTabela); } });
    Object.defineProperty(o, "count", { get: function () { return lista().length; } });
    return o;
  }
  // ---------------- gráficos (o simulado desenha um gráfico simples por cima da grade)
  var seqGraf = 1;
  function colecaoGraficos(aba) {
    var o = carregavel({
      add: function (tipo, fonte, porSeries) { fonte = aRange(fonte, aba); var L = limites(fonte);
        var g = { nome: "Gráfico " + seqGraf++, tipo: tipo || "ColumnClustered", fonte: { r1: fonte._r1, c1: fonte._c1, r2: L[0], c2: L[1], aba: fonte._aba }, porLinhas: porSeries === "Rows", titulo: { texto: "", visivel: true }, top: 20, left: 300, width: 360, height: 216, eixo: {}, rotulos: false, legenda: { visivel: true, pos: "Bottom" }, extraSeries: [] };
        aba.graficos.push(g); avisa(); return objGrafico(g, aba); },
      getItem: function (n) { var g = aba.graficos.filter(function (x) { return x.nome === n; })[0]; if (!g) throw ErroExcel("ItemNotFound", "Gráfico " + n); return objGrafico(g, aba); },
      getItemOrNullObject: function (n) { var g = aba.graficos.filter(function (x) { return x.nome === n; })[0]; return g ? objGrafico(g, aba) : nulo(); },
      getItemAt: function (i) { return objGrafico(aba.graficos[i], aba); },
      getCount: function () { return carregavel({ value: aba.graficos.length }); },
      onAdded: { add: function () { return carregavel({ remove: function () {} }); } }
    });
    Object.defineProperty(o, "items", { get: function () { return aba.graficos.map(function (g) { return objGrafico(g, aba); }); } });
    Object.defineProperty(o, "count", { get: function () { return aba.graficos.length; } });
    return o;
  }
  P.seriesDoGrafico = function (g) {
    var F = g.fonte, a = F.aba; pasta.garante();
    var M = []; for (var r = F.r1; r <= F.r2; r++) { var l = []; for (var c = F.c1; c <= F.c2; c++) l.push(a.valor(r, c)); M.push(l); }
    var porLinhas = g.porLinhas, cabL = M.length > 1 && M[0].slice(1).every(function (v) { return typeof v !== "number"; }) && typeof M[0][0] !== "number", cabC = M[0].length > 1 && M.slice(cabL ? 1 : 0).every(function (l) { return typeof l[0] !== "number"; });
    var cat = [], series = [];
    if (!porLinhas) { var ini = cabL ? 1 : 0; for (var i = ini; i < M.length; i++) cat.push(cabC ? P.txt(M[i][0]) : String(i - ini + 1)); for (var j = cabC ? 1 : 0; j < M[0].length; j++) series.push({ nome: cabL ? P.txt(M[0][j]) : "Série" + (series.length + 1), v: M.slice(ini).map(function (l) { return typeof l[j] === "number" ? l[j] : 0; }) }); }
    else { var ini2 = cabC ? 1 : 0; for (var j2 = ini2; j2 < M[0].length; j2++) cat.push(cabL ? P.txt(M[0][j2]) : String(j2 - ini2 + 1)); for (var i2 = cabL ? 1 : 0; i2 < M.length; i2++) series.push({ nome: cabC ? P.txt(M[i2][0]) : "Série" + (series.length + 1), v: M[i2].slice(ini2).map(function (v) { return typeof v === "number" ? v : 0; }) }); }
    series = series.concat(g.extraSeries || []);
    (g.removidas || []).slice().sort(function (x, y) { return y - x; }).forEach(function (k) { series.splice(k, 1); });
    (g.nomesSeries || []).forEach(function (n, k) { if (n && series[k]) series[k].nome = n; });
    return { cat: cat, series: series };
  };
  function objGrafico(g, aba) {
    var o = carregavel({
      setPosition: function (a, b) { a = aRange(a, aba); var ini = a; o.top = ini.top; o.left = ini.left; if (b) { b = aRange(b, aba); g.width = b.left + b.width - ini.left; g.height = b.top + b.height - ini.top; } avisa(); },
      setData: function (R, por) { R = aRange(R, aba); var L = limites(R); g.fonte = { r1: R._r1, c1: R._c1, r2: L[0], c2: L[1], aba: R._aba }; if (por) g.porLinhas = por === "Rows"; g.removidas = []; avisa(); },
      "delete": function () { aba.graficos.splice(aba.graficos.indexOf(g), 1); avisa(); },
      activate: function () {}, getImage: function () { return carregavel({ value: "" }); }
    });
    [["name", "nome"], ["chartType", "tipo"], ["top", "top"], ["left", "left"], ["width", "width"], ["height", "height"], ["style", "estilo"]].forEach(function (p) { Object.defineProperty(o, p[0], { get: function () { return g[p[1]]; }, set: function (v) { g[p[1]] = v; avisa(); } }); });
    Object.defineProperty(o, "worksheet", { get: function () { return planilhaDe(aba); } });
    var titulo = carregavel({ setFormula: function (f) { g.titulo.texto = P.txt(P.um(P.avalia(P.parse(f), { pasta: pasta, aba: aba, r: 0, c: 0, vars: null }))); avisa(); } });
    Object.defineProperty(titulo, "text", { get: function () { return g.titulo.texto; }, set: function (v) { g.titulo.texto = v; avisa(); } });
    Object.defineProperty(titulo, "visible", { get: function () { return g.titulo.visivel; }, set: function (v) { g.titulo.visivel = v; avisa(); } });
    titulo.format = carregavel({ font: carregavel({}) });
    o.title = titulo;
    var leg = carregavel({}); Object.defineProperty(leg, "visible", { get: function () { return g.legenda.visivel; }, set: function (v) { g.legenda.visivel = v; avisa(); } }); Object.defineProperty(leg, "position", { get: function () { return g.legenda.pos; }, set: function (v) { g.legenda.pos = v; avisa(); } }); o.legend = leg;
    var dl = carregavel({}); ["showValue", "showCategoryName", "showPercentage", "showSeriesName"].forEach(function (k) { Object.defineProperty(dl, k, { get: function () { return !!(g.dl && g.dl[k]); }, set: function (v) { g.dl = g.dl || {}; g.dl[k] = v; if (v) g.rotulos = true; avisa(); } }); }); dl.format = carregavel({ font: carregavel({}) }); o.dataLabels = dl;
    function eixo(nome) { g.eixo[nome] = g.eixo[nome] || {}; var e = g.eixo[nome], x = carregavel({}); ["minimum", "maximum", "majorUnit", "displayUnit", "numberFormat", "visible", "logBase", "reversePlotOrder"].forEach(function (k) { Object.defineProperty(x, k, { get: function () { return e[k] === undefined ? (k === "visible" ? true : null) : e[k]; }, set: function (v) { e[k] = v; avisa(); } }); });
      var t = carregavel({}); Object.defineProperty(t, "text", { get: function () { return e.titulo || ""; }, set: function (v) { e.titulo = v; avisa(); } }); Object.defineProperty(t, "visible", { get: function () { return !!e.titulo; }, set: function () {} }); x.title = t; x.format = carregavel({ font: carregavel({}), line: carregavel({}) }); x.majorGridlines = carregavel({ visible: true }); return x; }
    o.axes = carregavel({ valueAxis: eixo("valor"), categoryAxis: eixo("cat"), seriesAxis: eixo("serie"), getItem: function (t, grp) { return eixo(String(t) + (grp === "Secondary" ? "2" : "")); } });
    o.format = carregavel({ fill: carregavel({ setSolidColor: function () {}, clear: function () {} }), font: carregavel({}), border: carregavel({}) });
    o.plotArea = carregavel({ format: carregavel({ fill: carregavel({ setSolidColor: function () {} }) }) });
    o.series = (function () {
      function serie(i) { var s = carregavel({ getDimensionValues: function (dim) { var S = P.seriesDoGrafico(g); var v = /categor/i.test(String(dim)) ? S.cat : (S.series[i] ? S.series[i].v : []); return carregavel({ value: v }); },
          setValues: function (R) { falta("ChartSeries.setValues"); }, setXAxisValues: function () {}, "delete": function () { g.removidas = (g.removidas || []).concat([i]); avisa(); }, setBubbleSizes: function () {} });
        Object.defineProperty(s, "name", { get: function () { var S = P.seriesDoGrafico(g); return S.series[i] ? S.series[i].nome : ""; }, set: function (v) { g.nomesSeries = g.nomesSeries || []; g.nomesSeries[i] = v; avisa(); } });
        Object.defineProperty(s, "hasDataLabels", { get: function () { return !!(g.rotulos || (g.rotSerie && g.rotSerie[i])); }, set: function (v) { g.rotSerie = g.rotSerie || {}; g.rotSerie[i] = v; avisa(); } });
        Object.defineProperty(s, "chartType", { get: function () { return (g.tipoSerie && g.tipoSerie[i]) || g.tipo; }, set: function (v) { g.tipoSerie = g.tipoSerie || {}; g.tipoSerie[i] = v; avisa(); } });
        Object.defineProperty(s, "axisGroup", { get: function () { return (g.grupo && g.grupo[i]) || "Primary"; }, set: function (v) { g.grupo = g.grupo || {}; g.grupo[i] = v; avisa(); } });
        ["gapWidth", "overlap", "smooth", "markerStyle", "explosion", "doughnutHoleSize", "firstSliceAngle", "varyByCategories", "showShadow", "plotOrder"].forEach(function (k) { Object.defineProperty(s, k, { get: function () { return (g.prop && g.prop[i + k]) || 0; }, set: function (v) { g.prop = g.prop || {}; g.prop[i + k] = v; } }); });
        s.format = carregavel({ fill: carregavel({ setSolidColor: function (c) { g.cores = g.cores || {}; g.cores[i] = cor(c); avisa(); }, clear: function () {} }), line: carregavel({}) });
        s.dataLabels = carregavel({}); ["showValue", "showCategoryName", "showPercentage"].forEach(function (k) { Object.defineProperty(s.dataLabels, k, { get: function () { return !!(g.rotSerie && g.rotSerie[i]); }, set: function (v) { if (v) { g.rotSerie = g.rotSerie || {}; g.rotSerie[i] = true; avisa(); } } }); });
        s.points = carregavel({ getItemAt: function () { return carregavel({ format: carregavel({ fill: carregavel({ setSolidColor: function () {} }) }), dataLabel: carregavel({}) }); }, items: [] });
        s.trendlines = carregavel({ add: function () { g.tendencia = true; avisa(); return carregavel({}); }, items: [] });
        return s; }
      var c = carregavel({ getItemAt: function (i) { return serie(i); }, getCount: function () { return carregavel({ value: P.seriesDoGrafico(g).series.length }); },
        add: function (nome, idx) { g.extraSeries = g.extraSeries || []; var nova = { nome: nome || "Série", v: [] }; g.extraSeries.push(nova); avisa(); var i = P.seriesDoGrafico(g).series.length - 1; var s = serie(i); s.setValues = function (R) { R = aRange(R, aba); nova.v = R.values.map(function (l) { return l.map(function (v) { return typeof v === "number" ? v : 0; }); }).reduce(function (a, b) { return a.concat(b); }, []); avisa(); }; return s; } });
      Object.defineProperty(c, "items", { get: function () { return P.seriesDoGrafico(g).series.map(function (x, i) { return serie(i); }); } });
      Object.defineProperty(c, "count", { get: function () { return P.seriesDoGrafico(g).series.length; } });
      return c;
    })();
    return o;
  }
  // formas (caixas de texto): guardadas para desenhar
  function colecaoFormas(aba) {
    aba.formas = aba.formas || [];
    function objForma(f) { var o = carregavel({ "delete": function () { aba.formas.splice(aba.formas.indexOf(f), 1); avisa(); } });
      ["name", "left", "top", "width", "height", "visible"].forEach(function (k) { Object.defineProperty(o, k, { get: function () { return f[k]; }, set: function (v) { f[k] = v; avisa(); } }); });
      o.textFrame = carregavel({ textRange: carregavel({}) }); Object.defineProperty(o.textFrame.textRange, "text", { get: function () { return f.texto || ""; }, set: function (v) { f.texto = v; avisa(); } }); o.textFrame.textRange.font = carregavel({});
      o.fill = carregavel({ setSolidColor: function (c) { f.cor = cor(c); avisa(); }, clear: function () {} }); o.lineFormat = carregavel({}); return o; }
    var o = carregavel({ addTextBox: function (t) { var f = { name: "Caixa " + (aba.formas.length + 1), texto: t, left: 200, top: 40, width: 160, height: 60, visible: true }; aba.formas.push(f); avisa(); return objForma(f); },
      addGeometricShape: function () { var f = { name: "Forma " + (aba.formas.length + 1), texto: "", left: 200, top: 40, width: 120, height: 60, visible: true }; aba.formas.push(f); avisa(); return objForma(f); },
      addImage: function () { falta("Shapes.addImage"); var f = { name: "Imagem", left: 0, top: 0, width: 100, height: 100, visible: true }; aba.formas.push(f); return objForma(f); },
      getItem: function (n) { var f = aba.formas.filter(function (x) { return x.name === n; })[0]; if (!f) throw ErroExcel("ItemNotFound", "Forma " + n); return objForma(f); },
      getItemOrNullObject: function (n) { var f = aba.formas.filter(function (x) { return x.name === n; })[0]; return f ? objForma(f) : nulo(); },
      getCount: function () { return carregavel({ value: aba.formas.length }); } });
    Object.defineProperty(o, "items", { get: function () { return aba.formas.map(objForma); } });
    return o;
  }

  // ------------------------------------------------------------------ Workbook e contexto
  function Workbook() { carregavel(this); }
  Object.defineProperty(Workbook.prototype, "worksheets", { get: function () { return colecaoAbas(); } });
  Object.defineProperty(Workbook.prototype, "names", { get: function () { return colecaoNomes(null); } });
  Object.defineProperty(Workbook.prototype, "tables", { get: function () { return colecaoTabelas(null); } });
  Object.defineProperty(Workbook.prototype, "name", { get: function () { return "PALCO.xlsx"; } });
  Object.defineProperty(Workbook.prototype, "pivotTables", { get: function () { falta("PivotTables"); return vazio("pivotTables"); } });
  Object.defineProperty(Workbook.prototype, "slicers", { get: function () { falta("Slicers"); return vazio("slicers"); } });
  Object.defineProperty(Workbook.prototype, "queries", { get: function () { falta("Queries"); return vazio("queries"); } });
  Object.defineProperty(Workbook.prototype, "dataConnections", { get: function () { return carregavel({ refreshAll: function () {} }); } });
  Object.defineProperty(Workbook.prototype, "styles", { get: function () { return carregavel({ add: function () {}, getItem: function (n) { return carregavel({ name: n }); } }); } });
  Object.defineProperty(Workbook.prototype, "protection", { get: function () { var o = carregavel({ protect: function () { pasta.protegida = true; }, unprotect: function () { pasta.protegida = false; } }); Object.defineProperty(o, "protected", { get: function () { return !!pasta.protegida; } }); return o; } });
  Object.defineProperty(Workbook.prototype, "application", { get: function () { return carregavel({ calculate: function () { pasta.recalcula(); }, calculationMode: "Automatic", suspendScreenUpdatingUntilNextSync: function () {}, suspendApiCalculationUntilNextSync: function () {} }); } });
  Object.defineProperty(Workbook.prototype, "customXmlParts", { get: function () { return vazio("customXmlParts"); } });
  Object.defineProperty(Workbook.prototype, "settings", { get: function () { return vazio("settings"); } });
  Object.defineProperty(Workbook.prototype, "comments", { get: function () { return colecaoAnot("com", null); } });
  Object.defineProperty(Workbook.prototype, "notes", { get: function () { return colecaoAnot("nota", null); } });
  // comentários (Ctrl+Alt+M) e notas (Shift+F2): guardados na própria célula, andam com ela
  function objAnot(tipo, a, r, c) {
    var o = carregavel({ authorName: "Você", authorEmail: "", resolved: false, mentions: [], contentType: "Plain",
      getLocation: function () { return rng(a, r, c, r, c); },
      delete: function () { var x = a.cel(r, c); if (x) delete x[tipo]; avisa(); },
      replies: carregavel({ add: function (t) { var x = a.cel(r, c); if (x && x[tipo]) x[tipo].respostas = (x[tipo].respostas || []).concat([String(t)]); avisa(); }, items: [], getCount: function () { return carregavel({ value: 0 }); } }) });
    Object.defineProperty(o, "content", { get: function () { var x = a.cel(r, c); return x && x[tipo] ? x[tipo].texto : ""; }, set: function (v) { a.garante(r, c)[tipo] = { texto: String(v) }; avisa(); }, enumerable: true });
    return o;
  }
  function colecaoAnot(tipo, aba) {
    function todas() { var L = []; (aba ? [aba] : pasta.abas).forEach(function (a) { a.m.forEach(function (x, kk) { if (x && x[tipo]) L.push(objAnot(tipo, a, Math.floor(kk / 20000), kk % 20000)); }); }); return L; }
    function pega(ad, nulo2) { var R = aRange(ad, aba || pasta.ativa), x = R._aba.cel(R._r1, R._c1); if (!x || !x[tipo]) { if (nulo2) return nulo(); throw ErroExcel("ItemNotFound", "Não há " + (tipo === "com" ? "comentário" : "nota") + " nessa célula"); } return objAnot(tipo, R._aba, R._r1, R._c1); }
    var o = carregavel({
      add: function (ad, texto) { var R = aRange(ad, aba || pasta.ativa); R._aba.garante(R._r1, R._c1)[tipo] = { texto: typeof texto === "object" && texto ? String(texto.message || texto.text || "") : String(texto) }; avisa(); return objAnot(tipo, R._aba, R._r1, R._c1); },
      getItemByCell: function (ad) { return pega(ad); }, getItemByCellOrNullObject: function (ad) { return pega(ad, true); },
      getItem: function (ad) { return pega(ad); }, getItemOrNullObject: function (ad) { return pega(ad, true); },
      getItemAt: function (i) { return todas()[i]; },
      getCount: function () { return carregavel({ value: todas().length }); } });
    Object.defineProperty(o, "items", { get: todas, enumerable: true });
    return o;
  }
  Workbook.prototype.getActiveCell = function () { var a = pasta.ativa, s = a.sel; return rng(a, s.ar, s.ac, s.ar, s.ac); };
  Workbook.prototype.getSelectedRange = function () { var a = pasta.ativa, s = a.sel; return rng(a, s.r1, s.c1, s.r2, s.c2); };
  Workbook.prototype.getSelectedRanges = function () { var a = pasta.ativa, s = a.sel; return areas(a, (s.mais || []).concat([s]).map(function (q) { return rng(a, q.r1, q.c1, q.r2, q.c2); })); };
  // várias áreas de uma vez (seleção descontínua, F5 › Especial)
  function areas(aba, L) {
    var o = carregavel({ areaCount: L.length, areas: carregavel({ items: L, count: L.length }), worksheet: planilhaDe(aba) });
    Object.defineProperty(o, "address", { get: function () { return L.map(function (r) { return r.address; }).join(","); }, enumerable: true });
    Object.defineProperty(o, "addressLocal", { get: function () { return o.address; } });
    o.select = function () { var u = L[L.length - 1]; u.select(); if (L.length > 1) { aba.sel.mais = L.slice(0, -1).map(function (r) { return { r1: r._r1, c1: r._c1, r2: r._r2, c2: r._c2 }; }); pasta.muda("sel"); } };
    o.clear = function (t) { L.forEach(function (r) { r.clear(t); }); };
    o.getEntireRow = function () { return areas(aba, L.map(function (r) { return r.getEntireRow(); })); };
    o.getEntireColumn = function () { return areas(aba, L.map(function (r) { return r.getEntireColumn(); })); };
    function espelho(get) { return new Proxy({}, { get: function (t, k) { var v = get(L[0])[k]; if (v && typeof v === "object") return espelho(function (r) { return get(r)[k]; }); if (typeof v === "function") return function () { var args = arguments; var res; L.forEach(function (r) { res = get(r)[k].apply(get(r), args); }); return res; }; return v; },
      set: function (t, k, v) { L.forEach(function (r) { get(r)[k] = v; }); return true; } }); }
    o.format = espelho(function (r) { return r.format; });
    ["values", "formulas", "numberFormat"].forEach(function (k) { Object.defineProperty(o, k, { set: function (v) { L.forEach(function (r) { r[k] = v; }); } }); });
    return o;
  }
  Workbook.prototype.getActiveChart = Workbook.prototype.getActiveChartOrNullObject = function () { return nulo(); };

  function Contexto() { this.workbook = new Workbook(); this.application = this.workbook.application; this.trackedObjects = { add: function () {}, remove: function () {} }; }
  Contexto.prototype.sync = function () { pasta.garante(); return Promise.resolve(); };

  var pendente = false;
  function avisa() { pasta.marcaSujo(); if (pendente) return; pendente = true; Promise.resolve().then(function () { pendente = false; pasta.muda("excel"); }); }

  var fila = Promise.resolve(), ativos = 0;
  P.instalaExcel = function (p, alvo) {
    pasta = p; alvo = alvo || G;
    var Excel = {
      run: function (a, b) {
        var fn = typeof a === "function" ? a : b;
        // um Excel.run dentro de outro (o acerto da pista grava o placar enquanto confere) roda na hora, como no Excel de verdade;
        // esperar na fila travava: o de fora espera o de dentro, e o de dentro espera o de fora acabar
        function roda() { var ctx = new Contexto(); ativos++; return Promise.resolve().then(function () { return fn(ctx); }).then(function (r) { ativos--; pasta.garante(); return r; }, function (e) { ativos--; throw e; }); }
        if (ativos > 0) return roda();
        var vez = fila.then(roda);
        fila = vez.catch(function () {});
        return vez;
      },
      RequestContext: Contexto,
      createWorkbook: function () { falta("createWorkbook"); return Promise.resolve(); },
      ErrorCodes: { itemNotFound: "ItemNotFound", invalidArgument: "InvalidArgument", generalException: "GeneralException" }
    };
    var ENUMS = ["ConditionalFormatType", "ChartType", "ChartSeriesBy", "ChartSeriesDimension", "ChartAxisGroup", "ChartAxisType", "ChartLegendPosition", "ConditionalFormatColorCriterionType", "ConditionalFormatPresetCriterion", "ConditionalCellValueOperator",
      "ConditionalTextOperator", "ConditionalTopBottomCriterionType", "ConditionalFormatIconRuleType", "IconSet", "ClearApplyTo", "CalculationType", "ShowAsCalculation", "InsertShiftDirection", "DeleteShiftDirection", "AggregationFunction",
      "BorderIndex", "BorderLineStyle", "BorderWeight", "HorizontalAlignment", "VerticalAlignment", "RangeUnderlineStyle", "DataValidationType", "DataValidationOperator", "DataValidationAlertStyle", "SortOrientation", "SortOn", "SortDataOption",
      "FilterOn", "FilterOperator", "DynamicFilterCriteria", "AutoFillType", "RangeCopyType", "SheetVisibility", "PageOrientation", "PaperType", "GeometricShapeType", "SearchDirection", "NamedItemType", "SpecialCellType", "WorksheetPositionType",
      "ChartDataLabelPosition", "ChartMarkerStyle", "ChartTrendlineType", "PivotLayoutType", "PivotFilterType", "SubtotalLocationType", "ProtectionSelectionMode", "CalculationMode", "LabelFilterCondition", "ValueFilterCondition", "DateFilterCondition"];
    ENUMS.forEach(function (n) { Excel[n] = enumerado(); });
    Excel.ConditionalFormatType = { custom: "Custom", dataBar: "DataBar", colorScale: "ColorScale", iconSet: "IconSet", cellValue: "CellValue", presetCriteria: "PresetCriteria", containsText: "ContainsText", topBottom: "TopBottom" };
    Excel.ClearApplyTo = { all: "All", contents: "Contents", formats: "Formats", hyperlinks: "Hyperlinks", removeHyperlinks: "RemoveHyperlinks" };
    alvo.Excel = new Proxy(Excel, { get: function (o, k) { if (k in o) return o[k]; if (typeof k === "string" && /^[A-Z]/.test(k)) { o[k] = enumerado(); return o[k]; } return undefined; } });
    alvo.OfficeExtension = { Error: Error, ErrorCodes: Excel.ErrorCodes, config: {} };
    alvo.Office = alvo.Office || {
      onReady: function (f) { var r = { host: "Excel", platform: "Android" }; if (f) setTimeout(function () { f(r); }, 0); return Promise.resolve(r); },
      context: { ui: { openBrowserWindow: function (u) { try { window.open(u, "_blank", "noopener"); } catch (e) {} }, displayDialogAsync: function () {} }, requirements: { isSetSupported: function () { return true; } }, diagnostics: { platform: "Android" }, document: {} },
      HostType: { Excel: "Excel" }, PlatformType: { Android: "Android" }, EventType: {}
    };
  };
  P.planilhaDe = planilhaDe; P.leEndereco = leEndereco;
  // avisos para o motor (aluno mexeu numa célula)
  P.disparaMudanca = function (aba, end) { (aba.aoMudar || []).forEach(function (h) { try { h({ address: end, changeType: "RangeEdited", source: "Local", worksheetId: aba.id }); } catch (e) {} }); };
})(typeof window !== "undefined" ? window : globalThis);
