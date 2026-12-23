// PALCO no celular · cálculo das fórmulas: operadores, matrizes dinâmicas (despejo), LET/LAMBDA e a biblioteca de funções.
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco = G.PlanilhaPalco || {};
  var E = P.E, XErr = P.XErr;

  // ------------------------------------------------------------------ tipos
  function Ref(aba, r1, c1, r2, c2) { this.aba = aba; this.r1 = r1; this.c1 = c1; this.r2 = r2; this.c2 = c2; }
  Ref.prototype.lin = function () { return this.r2 - this.r1 + 1; };
  Ref.prototype.col = function () { return this.c2 - this.c1 + 1; };
  function Lam(params, corpo, ctx, nativa) { this.params = params; this.corpo = corpo; this.ctx = ctx; this.nativa = nativa; }
  function Ref3(refs) { this.refs = refs; } // referência 3D (JAN:MAR!B5)
  P.Ref = Ref; P.Lam = Lam; P.Ref3 = Ref3;
  function ehErr(x) { return x instanceof XErr; }
  function ehMat(x) { return Array.isArray(x); }
  function Falha(e) { this.e = e; } // erro que interrompe a função
  function falha(e) { throw new Falha(e); }

  // ------------------------------------------------------------------ leitura de referências
  // matriz de valores de uma Ref (corta colunas/linhas inteiras no que está usado)
  function mat(x) {
    if (x instanceof Ref) {
      var u = x.aba.usado(), r2 = Math.min(x.r2, u.r2), c2 = Math.min(x.c2, u.c2);
      if (x.r2 - x.r1 < 2000) r2 = x.r2; if (x.c2 - x.c1 < 200) c2 = x.c2;
      var M = [];
      for (var r = x.r1; r <= Math.max(r2, x.r1); r++) { var L = []; for (var c = x.c1; c <= Math.max(c2, x.c1); c++) L.push(x.aba.valor(r, c)); M.push(L); }
      return M;
    }
    if (ehMat(x)) return x;
    return [[x]];
  }
  // valor único (primeira célula; referência de uma célula)
  function um(x) {
    if (x instanceof Ref3) return P.E.VAL;
    if (x instanceof Ref) { if (x.r1 === x.r2 && x.c1 === x.c2) return x.aba.valor(x.r1, x.c1); return x.aba.valor(x.r1, x.c1); }
    if (ehMat(x)) return x[0][0];
    if (x instanceof Lam) return E.CALC;
    return x;
  }
  function tamanho(x) { if (x instanceof Ref) return [x.lin(), x.col()]; if (ehMat(x)) return [x.length, x[0].length]; return [1, 1]; }
  function multi(x) { var t = tamanho(x); return t[0] * t[1] > 1; }
  function plano(x) { var M = mat(x), o = []; M.forEach(function (L) { L.forEach(function (v) { o.push(v); }); }); return o; }
  P.mat = mat; P.um = um;

  // ------------------------------------------------------------------ conversões
  function num(v) {
    if (typeof v === "number") return v;
    if (v === null || v === undefined || v === "") return 0;
    if (typeof v === "boolean") return v ? 1 : 0;
    if (ehErr(v)) falha(v);
    if (typeof v === "string") { var d = P.leDigitado(v); if (typeof d.v === "number") return d.v; falha(E.VAL); }
    falha(E.VAL);
  }
  function txt(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "string") return v;
    if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
    if (typeof v === "number") return P.geral(v);
    if (ehErr(v)) falha(v);
    return String(v);
  }
  function bool(v) {
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    if (v === null || v === "") return false;
    if (ehErr(v)) falha(v);
    if (typeof v === "string") { if (/^(VERDADEIRO|TRUE)$/i.test(v)) return true; if (/^(FALSO|FALSE)$/i.test(v)) return false; falha(E.VAL); }
    return !!v;
  }
  function int(v) { return Math.trunc(num(v)); }
  P.num = num; P.txt = txt;

  // comparação do Excel: número < texto < lógico; texto sem diferenciar maiúsculas
  function tipoOrd(v) { return typeof v === "number" ? 0 : typeof v === "string" ? 1 : typeof v === "boolean" ? 2 : 3; }
  function compara(a, b) {
    if (a === null || a === undefined) a = typeof b === "string" ? "" : typeof b === "boolean" ? false : 0;
    if (b === null || b === undefined) b = typeof a === "string" ? "" : typeof a === "boolean" ? false : 0;
    var ta = tipoOrd(a), tb = tipoOrd(b);
    if (ta !== tb) return ta < tb ? -1 : 1;
    if (ta === 1) { var x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
    if (ta === 2) return a === b ? 0 : a ? 1 : -1;
    var d = a - b; return Math.abs(d) < 1e-12 * Math.max(1, Math.abs(a), Math.abs(b)) ? 0 : d < 0 ? -1 : 1;
  }
  P.compara = compara;

  // aplica fn elemento a elemento (com expansão de linha/coluna, como o Excel)
  function difunde(args, fn) {
    var tams = args.map(tamanho), L = 1, C = 1;
    if (!tams.some(function (t) { return t[0] * t[1] > 1; })) return protege(function () { return fn.apply(null, args.map(um)); });
    tams.forEach(function (t) { L = Math.max(L, t[0]); C = Math.max(C, t[1]); });
    var M = args.map(mat), out = [];
    for (var i = 0; i < L; i++) { var lin = []; for (var j = 0; j < C; j++) {
      var vs = [], ruim = false;
      for (var k = 0; k < M.length; k++) { var m = M[k], t = tams[k]; var ii = t[0] === 1 ? 0 : i, jj = t[1] === 1 ? 0 : j; if (ii >= m.length || jj >= m[0].length) { ruim = true; break; } vs.push(m[ii][jj]); }
      lin.push(ruim ? E.NA : protege(function () { return fn.apply(null, vs); })); } out.push(lin); }
    return out;
  }
  function protege(f) { try { var r = f(); return r === undefined ? 0 : r; } catch (e) { if (e instanceof Falha) return e.e; throw e; } }

  // ------------------------------------------------------------------ operadores
  function opBin(o, a, b) {
    return difunde([a, b], function (x, y) {
      if (ehErr(x)) return x; if (ehErr(y)) return y;
      switch (o) {
        case "+": return num(x) + num(y);
        case "-": return num(x) - num(y);
        case "*": return num(x) * num(y);
        case "/": var d = num(y); if (d === 0) return E.DIV; return num(x) / d;
        case "^": var r = Math.pow(num(x), num(y)); return isFinite(r) && !isNaN(r) ? r : E.NUM;
        case "&": return txt(x) + txt(y);
        case "=": return compara(x, y) === 0;
        case "<>": return compara(x, y) !== 0;
        case "<": return compara(x, y) < 0;
        case ">": return compara(x, y) > 0;
        case "<=": return compara(x, y) <= 0;
        case ">=": return compara(x, y) >= 0;
      }
      return E.VAL;
    });
  }

  // ------------------------------------------------------------------ avaliação
  function avalia(n, ctx) {
    switch (n.t) {
      case "num": return n.v;
      case "str": return n.v;
      case "bool": return n.v;
      case "err": return P.erro(n.v);
      case "vazio": return null;
      case "par": return avalia(n.a, ctx);
      case "arr": return n.v.map(function (l) { return l.slice(); });
      case "neg": return difunde([avalia(n.a, ctx)], function (x) { if (ehErr(x)) return x; return -num(x); });
      case "pct": return difunde([avalia(n.a, ctx)], function (x) { if (ehErr(x)) return x; return num(x) / 100; });
      case "impl": var iv = avalia(n.a, ctx); return implicita(iv, ctx);
      case "op": return opBin(n.o, avalia(n.a, ctx), avalia(n.b, ctx));
      case "ref":
        if (n.aba && n.aba.indexOf(":") > 0 && !ctx.pasta.aba(n.aba)) { var ns = n.aba.split(":"), i1 = ctx.pasta.abas.indexOf(ctx.pasta.aba(ns[0])), i2 = ctx.pasta.abas.indexOf(ctx.pasta.aba(ns[1])); if (i1 < 0 || i2 < 0) return E.REF;
          var L3 = []; for (var q = Math.min(i1, i2); q <= Math.max(i1, i2); q++) L3.push(new Ref(ctx.pasta.abas[q], n.r1, n.c1, n.r2, n.c2)); return new Ref3(L3); }
        var aba = n.aba ? ctx.pasta.aba(n.aba) : ctx.aba; if (!aba) return E.REF; return new Ref(aba, n.r1, n.c1, n.r2, n.c2);
      case "range": var a = avalia(n.a, ctx), b = avalia(n.b, ctx);
        // 'LOJA A:LOJA C'!C5:C10: o intervalo vale em cada aba do grupo (soma 3D)
        if (a instanceof Ref3 && b instanceof Ref) return new Ref3(a.refs.map(function (x) { return new Ref(x.aba, Math.min(x.r1, b.r1), Math.min(x.c1, b.c1), Math.max(x.r2, b.r2), Math.max(x.c2, b.c2)); }));
        if (!(a instanceof Ref) || !(b instanceof Ref)) return ehErr(a) ? a : ehErr(b) ? b : E.VAL;
        return new Ref(a.aba, Math.min(a.r1, b.r1), Math.min(a.c1, b.c1), Math.max(a.r2, b.r2), Math.max(a.c2, b.c2));
      case "spill": var s = avalia(n.a, ctx); if (!(s instanceof Ref)) return E.REF; var ext = s.aba.despejo(s.r1, s.c1); if (!ext) return E.REF; return new Ref(s.aba, s.r1, s.c1, s.r1 + ext[0] - 1, s.c1 + ext[1] - 1);
      case "nome": return nome(n, ctx);
      case "sref": return estruturada(n, ctx);
      case "fn": return chama(n.n, n.args, ctx);
      case "call":
        var f = n.f.t === "fn" ? chama(n.f.n, n.f.args, ctx) : avalia(n.f, ctx);
        if (f instanceof Lam) return aplica(f, n.args.map(function (x) { return avalia(x, ctx); }), ctx);
        return ehErr(f) ? f : E.VAL;
    }
    return E.VAL;
  }
  function implicita(v, ctx) {
    if (v instanceof Ref) { if (v.r1 === v.r2 && v.c1 === v.c2) return v.aba.valor(v.r1, v.c1);
      if (v.c1 === v.c2 && ctx.r >= v.r1 && ctx.r <= v.r2) return v.aba.valor(ctx.r, v.c1);
      if (v.r1 === v.r2 && ctx.c >= v.c1 && ctx.c <= v.c2) return v.aba.valor(v.r1, ctx.c); return E.VAL; }
    if (ehMat(v)) return v[0][0];
    return v;
  }
  function nome(n, ctx) {
    var k = n.n.toUpperCase();
    for (var v = ctx.vars; v; v = v.pai) if (Object.prototype.hasOwnProperty.call(v.m, k)) return v.m[k];
    var def = ctx.pasta.nomeDef(n.n, n.aba ? ctx.pasta.aba(n.aba) : ctx.aba);
    if (def) {
      if (def.ref) return def.ref();
      if (def.f !== undefined) {
        if (String(def.f).charAt(0) !== "=") { var d = P.leDigitado(def.f); return d.v; }
        try { return avalia(def.arvore || (def.arvore = P.parse(def.f)), { pasta: ctx.pasta, aba: def.aba || ctx.aba, r: 0, c: 0, vars: null }); } catch (e) { return E.NOME; }
      }
      return def.v;
    }
    var tab = ctx.pasta.tabela(n.n); if (tab) return tab.ref("dados");
    if (FN[k] || FN[P.EN[k]]) return new Lam(null, null, ctx, FN[k] ? k : P.EN[k]);
    return E.NOME;
  }
  function estruturada(n, ctx) {
    var tab = n.tab ? ctx.pasta.tabela(n.tab) : ctx.pasta.tabelaEm(ctx.aba, ctx.r, ctx.c);
    if (!tab) return E.REF;
    var spec = n.spec.slice(1, -1), partes = [], m, re = /\[([^\]]*)\]/g;
    if (spec.indexOf("[") < 0) partes = [spec]; else while ((m = re.exec(spec))) partes.push(m[1]);
    var area = "dados", cols = [], linha = false;
    partes.forEach(function (p) {
      p = p.trim(); if (!p) return;
      if (p.charAt(0) === "@") { linha = true; p = p.slice(1).trim(); if (!p) return; }
      if (/^#(All|Tudo)$/i.test(p)) area = "tudo"; else if (/^#(Data|Dados)$/i.test(p)) area = "dados"; else if (/^#(Headers|Cabeçalhos)$/i.test(p)) area = "cab"; else if (/^#(Totals|Totais)$/i.test(p)) area = "tot"; else if (/^#(This Row|Esta Linha)$/i.test(p)) linha = true;
      else cols.push(p.replace(/^'|'$/g, ""));
    });
    var R = tab.ref(area), abaT = R.aba;
    if (cols.length) { var i1 = tab.colIdx(cols[0]), i2 = tab.colIdx(cols[cols.length - 1]); if (i1 < 0 || i2 < 0) return E.REF; R = new Ref(abaT, R.r1, R.c1 + Math.min(i1, i2), R.r2, R.c1 + Math.max(i1, i2)); }
    if (linha) { if (ctx.r < R.r1 || ctx.r > R.r2) return E.VAL; R = new Ref(abaT, ctx.r, R.c1, ctx.r, R.c2); }
    return R;
  }
  function aplica(lam, vals, ctx) {
    if (lam.nativa) { var f = FN[lam.nativa]; try { return f.fn(vals, ctx, null); } catch (e) { if (e instanceof Falha) return e.e; throw e; } }
    if (vals.length > lam.params.length) return E.VAL;
    var m = {}; lam.params.forEach(function (p, i) { m[p] = i < vals.length ? vals[i] : false; });
    return avalia(lam.corpo, { pasta: lam.ctx.pasta, aba: lam.ctx.aba, r: lam.ctx.r, c: lam.ctx.c, vars: { m: m, pai: lam.ctx.vars } });
  }
  function chama(nomeF, args, ctx) {
    var k = nomeF.toUpperCase(); k = P.EN[k] || k;
    var F = FN[k];
    if (!F) {
      // nome que guarda uma LAMBDA
      var v = nome({ n: nomeF }, ctx);
      if (v instanceof Lam) return aplica(v, args.map(function (a) { return avalia(a, ctx); }), ctx);
      return E.NOME;
    }
    try {
      if (F.preguica) return F.fn(args, ctx);
      var vals = args.map(function (a) { return avalia(a, ctx); });
      return F.fn(vals, ctx, args);
    } catch (e) { if (e instanceof Falha) return e.e; throw e; }
  }
  P.avalia = avalia; P.aplica = aplica;

  // ------------------------------------------------------------------ biblioteca
  var FN = {}; P.FN = FN;
  function def(nomes, fn, opt) { nomes.split(" ").forEach(function (n) { FN[n] = Object.assign({ fn: fn }, opt || {}); }); }
  // função de valores únicos que se espalha sobre matrizes
  function esc(nomes, f) { def(nomes, function (a) { return difunde(a, function () { var xs = [].slice.call(arguments); for (var i = 0; i < xs.length; i++) if (ehErr(xs[i]) && !f.aceitaErro) return xs[i]; return f.apply(null, xs); }); }); }
  function opc(v, pad) { return v === undefined || v === null ? pad : v; }

  // números de uma lista de argumentos (direto: converte; em intervalo: só números)
  function abre3d(args) { var o = []; args.forEach(function (a) { if (a instanceof Ref3) a.refs.forEach(function (r) { o.push(r); }); else o.push(a); }); return o; }
  function nums(args, opt) {
    var o = []; opt = opt || {}; args = abre3d(args);
    args.forEach(function (a) {
      if (a instanceof Ref || ehMat(a)) {
        var M = mat(a), aba = a instanceof Ref ? a.aba : null;
        M.forEach(function (L, i) { L.forEach(function (v, j) {
          if (opt.subtot && aba) { var cel = aba.cel(a.r1 + i, a.c1 + j); if (cel && cel.f && /SUBTOTAL\(|AGGREGATE\(/i.test(cel.f)) return; if (opt.oculta && aba.linOculta[a.r1 + i]) return; }
          if (ehErr(v)) falha(v);
          if (typeof v === "number") o.push(v);
          else if (opt.a && typeof v === "boolean") o.push(v ? 1 : 0);
          else if (opt.a && typeof v === "string") o.push(0);
        }); });
      } else if (a !== null && a !== undefined) { if (ehErr(a)) falha(a); if (typeof a === "string" && opt.a) o.push(0); else o.push(num(a)); }
      else if (opt.vazioZero) o.push(0);
    });
    return o;
  }
  function somaL(v) { return v.reduce(function (s, x) { return s + x; }, 0); }

  def("SUM", function (a) { return somaL(nums(a)); });
  def("AVERAGE", function (a) { var v = nums(a); if (!v.length) return E.DIV; return somaL(v) / v.length; });
  def("AVERAGEA", function (a) { var v = nums(a, { a: true }); if (!v.length) return E.DIV; return somaL(v) / v.length; });
  def("MIN", function (a) { var v = nums(a); return v.length ? Math.min.apply(null, v) : 0; });
  def("MAX", function (a) { var v = nums(a); return v.length ? Math.max.apply(null, v) : 0; });
  def("MINA", function (a) { var v = nums(a, { a: true }); return v.length ? Math.min.apply(null, v) : 0; });
  def("MAXA", function (a) { var v = nums(a, { a: true }); return v.length ? Math.max.apply(null, v) : 0; });
  def("PRODUCT", function (a) { var v = nums(a); return v.length ? v.reduce(function (s, x) { return s * x; }, 1) : 0; });
  def("SUMSQ", function (a) { return somaL(nums(a).map(function (x) { return x * x; })); });
  def("COUNT", function (a) { var n = 0; abre3d(a).forEach(function (x) { if (x instanceof Ref || ehMat(x)) plano(x).forEach(function (v) { if (typeof v === "number") n++; }); else if (typeof x === "number" || typeof x === "boolean" || (typeof x === "string" && typeof P.leDigitado(x).v === "number")) n++; }); return n; });
  def("COUNTA", function (a) { var n = 0; abre3d(a).forEach(function (x) { if (x instanceof Ref || ehMat(x)) plano(x).forEach(function (v) { if (v !== null && v !== undefined) n++; /* "" vindo de fórmula conta, como no Excel */ }); else if (x !== null) n++; }); return n; });
  def("COUNTBLANK", function (a) { return plano(a[0]).filter(function (v) { return v === null || v === undefined || v === ""; }).length; });
  def("MEDIAN", function (a) { var v = nums(a).sort(function (x, y) { return x - y; }); if (!v.length) return E.NUM; var m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; });
  def("MODE MODE.SNGL", function (a) { var v = nums(a), c = {}, best = null, bn = 1; v.forEach(function (x) { c[x] = (c[x] || 0) + 1; if (c[x] > bn) { bn = c[x]; best = x; } }); return best === null ? E.NA : best; });
  def("LARGE", function (a) { var v = nums([a[0]]).sort(function (x, y) { return y - x; }); return difunde([a[1]], function (k) { k = int(k); return k < 1 || k > v.length ? E.NUM : v[k - 1]; }); });
  def("SMALL", function (a) { var v = nums([a[0]]).sort(function (x, y) { return x - y; }); return difunde([a[1]], function (k) { k = int(k); return k < 1 || k > v.length ? E.NUM : v[k - 1]; }); });
  def("RANK.EQ RANK", function (a) { var v = nums([a[1]]), asc = a[2] !== undefined && a[2] !== null && num(um(a[2])) !== 0;
    return difunde([a[0]], function (x) { x = num(x); if (v.indexOf(x) < 0 && !v.some(function (y) { return Math.abs(y - x) < 1e-12; })) return E.NA; return 1 + v.filter(function (y) { return asc ? y < x : y > x; }).length; }); });
  function desv(v, amostra) { var n = v.length; if (n < (amostra ? 2 : 1)) return E.DIV; var m = somaL(v) / n; return somaL(v.map(function (x) { return (x - m) * (x - m); })) / (n - (amostra ? 1 : 0)); }
  def("STDEV STDEV.S", function (a) { var r = desv(nums(a), true); return ehErr(r) ? r : Math.sqrt(r); });
  def("STDEV.P", function (a) { var r = desv(nums(a), false); return ehErr(r) ? r : Math.sqrt(r); });
  def("VAR VAR.S", function (a) { return desv(nums(a), true); });
  def("VAR.P", function (a) { return desv(nums(a), false); });
  def("TRIMMEAN", function (a) { var v = nums([a[0]]).sort(function (x, y) { return x - y; }), p = num(um(a[1])); if (p < 0 || p >= 1) return E.NUM; var k = Math.floor(v.length * p / 2); v = v.slice(k, v.length - k); return v.length ? somaL(v) / v.length : E.DIV; });
  function percentil(v, p) { v = v.slice().sort(function (x, y) { return x - y; }); var n = v.length; if (!n || p < 0 || p > 1) return E.NUM; var h = (n - 1) * p, l = Math.floor(h); return v[l] + (h - l) * ((v[l + 1] !== undefined ? v[l + 1] : v[l]) - v[l]); }
  def("PERCENTILE PERCENTILE.INC", function (a) { return percentil(nums([a[0]]), num(um(a[1]))); });
  def("QUARTILE QUARTILE.INC", function (a) { return percentil(nums([a[0]]), int(um(a[1])) / 4); });

  // matemática
  esc("ABS", function (x) { return Math.abs(num(x)); });
  esc("INT", function (x) { return Math.floor(num(x)); });
  esc("TRUNC", function (x, d) { d = int(opc(d, 0)); var f = Math.pow(10, d); return Math.trunc(num(x) * f) / f; });
  function arr(x, d, modo) { x = num(x); d = int(opc(d, 0)); var f = Math.pow(10, d), y = Math.abs(x) * f, e = 1e-9;
    y = modo === 0 ? Math.round(y + e) : modo > 0 ? Math.ceil(y - e) : Math.floor(y + e); var r = Math.sign(x) * y / f; return Math.round(r * 1e12) / 1e12 === 0 ? 0 : parseFloat(r.toPrecision(15)); }
  esc("ROUND", function (x, d) { return arr(x, d, 0); });
  esc("ROUNDUP", function (x, d) { return arr(x, d, 1); });
  esc("ROUNDDOWN", function (x, d) { return arr(x, d, -1); });
  esc("MOD", function (a, b) { a = num(a); b = num(b); if (b === 0) return E.DIV; var r = a - b * Math.floor(a / b); return Math.abs(r) < 1e-12 ? 0 : parseFloat(r.toPrecision(14)); });
  esc("QUOTIENT", function (a, b) { b = num(b); if (b === 0) return E.DIV; return Math.trunc(num(a) / b); });
  esc("SQRT", function (x) { x = num(x); return x < 0 ? E.NUM : Math.sqrt(x); });
  esc("POWER", function (a, b) { var r = Math.pow(num(a), num(b)); return isFinite(r) ? r : E.NUM; });
  esc("EXP", function (x) { return Math.exp(num(x)); });
  esc("LN", function (x) { x = num(x); return x <= 0 ? E.NUM : Math.log(x); });
  esc("LOG10", function (x) { x = num(x); return x <= 0 ? E.NUM : Math.log10(x); });
  esc("LOG", function (x, b) { x = num(x); b = num(opc(b, 10)); return x <= 0 || b <= 0 ? E.NUM : Math.log(x) / Math.log(b); });
  esc("SIGN", function (x) { return Math.sign(num(x)); });
  esc("EVEN", function (x) { x = num(x); var s = x < 0 ? -1 : 1, y = Math.ceil(Math.abs(x)); return s * (y % 2 ? y + 1 : y); });
  esc("ODD", function (x) { x = num(x); var s = x < 0 ? -1 : 1, y = Math.ceil(Math.abs(x)); if (y === 0) y = 1; return s * (y % 2 ? y : y + 1); });
  esc("CEILING CEILING.MATH", function (x, s) { x = num(x); s = num(opc(s, 1)); if (s === 0) return 0; return Math.ceil(x / s - 1e-12) * s; });
  esc("FLOOR FLOOR.MATH", function (x, s) { x = num(x); s = num(opc(s, 1)); if (s === 0) return E.DIV; return Math.floor(x / s + 1e-12) * s; });
  esc("MROUND", function (x, m) { x = num(x); m = num(m); if (m === 0) return 0; if (x * m < 0) return E.NUM; return Math.round(x / m + 1e-12) * m; });
  esc("FACT", function (x) { x = int(x); if (x < 0) return E.NUM; var r = 1; for (var i = 2; i <= x; i++) r *= i; return r; });
  esc("COMBIN", function (n, k) { n = int(n); k = int(k); if (k > n || k < 0) return E.NUM; var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); });
  def("GCD", function (a) { var v = nums(a).map(Math.trunc); function g(x, y) { return y ? g(y, x % y) : x; } return v.reduce(g, 0); });
  def("LCM", function (a) { var v = nums(a).map(Math.trunc); function g(x, y) { return y ? g(y, x % y) : x; } return v.reduce(function (s, x) { return s && x ? s * x / g(s, x) : 0; }, 1); });
  def("PI", function () { return Math.PI; });
  def("RAND", function () { return Math.random(); }, { volatil: true });
  esc("RANDBETWEEN", function (a, b) { a = Math.ceil(num(a)); b = Math.floor(num(b)); if (b < a) return E.NUM; return a + Math.floor(Math.random() * (b - a + 1)); });
  FN.RANDBETWEEN.volatil = true;
  esc("ROMAN", function (x) { x = int(x); if (x < 0 || x > 3999) return E.VAL; var v = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1], s = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"], o = ""; v.forEach(function (n, i) { while (x >= n) { o += s[i]; x -= n; } }); return o; });
  def("SUMPRODUCT", function (a) {
    var M = a.map(mat), L = M[0].length, C = M[0][0].length;
    if (M.some(function (m) { return m.length !== L || m[0].length !== C; })) return E.VAL;
    var s = 0; for (var i = 0; i < L; i++) for (var j = 0; j < C; j++) { var p = 1; for (var k = 0; k < M.length; k++) { var v = M[k][i][j]; if (ehErr(v)) return v; p *= typeof v === "number" ? v : typeof v === "boolean" && M.length === 1 ? 0 : 0; } s += p; }
    return s;
  });

  // lógica
  def("IF", function (args, ctx) {
    var c = avalia(args[0], ctx);
    if (multi(c)) { var tv = args[1] ? avalia(args[1], ctx) : true, fv = args[2] ? avalia(args[2], ctx) : false;
      return difunde([c, tv, fv], function (x, t, f) { if (ehErr(x)) return x; return bool(x) ? t : f; }); }
    c = um(c); if (ehErr(c)) return c;
    if (bool(c)) return args[1] ? vazioZero(avalia(args[1], ctx)) : true;
    return args.length > 2 ? vazioZero(avalia(args[2], ctx)) : false;
  }, { preguica: true });
  function vazioZero(v) { return v === null ? 0 : v; }
  def("IFS", function (args, ctx) { for (var i = 0; i + 1 < args.length; i += 2) { var c = um(avalia(args[i], ctx)); if (ehErr(c)) return c; if (bool(c)) return vazioZero(avalia(args[i + 1], ctx)); } return E.NA; }, { preguica: true });
  def("IFERROR", function (args, ctx) { var v = protege(function () { return avalia(args[0], ctx); }); if (ehMat(v) || v instanceof Ref && multi(v)) { var alt = avalia(args[1], ctx); return difunde([v, alt], function (x, y) { return ehErr(x) ? y : x; }); } v = v instanceof Ref ? um(v) : v; return ehErr(v) ? vazioZero(avalia(args[1], ctx)) : v; }, { preguica: true });
  def("IFNA", function (args, ctx) { var v = protege(function () { return avalia(args[0], ctx); }); if (ehMat(v) || v instanceof Ref && multi(v)) { var alt = avalia(args[1], ctx); return difunde([v, alt], function (x, y) { return x === E.NA || (x && x.e === "#N/D") ? y : x; }); } v = v instanceof Ref ? um(v) : v; return v && v.e === "#N/D" ? vazioZero(avalia(args[1], ctx)) : v; }, { preguica: true });
  def("AND", function (a) { var r = true, viu = false; a.forEach(function (x) { (x instanceof Ref || ehMat(x) ? plano(x).filter(function (v) { return typeof v !== "string" && v !== null; }) : [x]).forEach(function (v) { if (ehErr(v)) falha(v); viu = true; if (!bool(v)) r = false; }); }); return viu ? r : E.VAL; });
  def("OR", function (a) { var r = false, viu = false; a.forEach(function (x) { (x instanceof Ref || ehMat(x) ? plano(x).filter(function (v) { return typeof v !== "string" && v !== null; }) : [x]).forEach(function (v) { if (ehErr(v)) falha(v); viu = true; if (bool(v)) r = true; }); }); return viu ? r : E.VAL; });
  def("XOR", function (a) { var r = false; a.forEach(function (x) { plano(x).forEach(function (v) { if (ehErr(v)) falha(v); if (typeof v !== "string" && v !== null && bool(v)) r = !r; }); }); return r; });
  esc("NOT", function (x) { return !bool(x); });
  def("TRUE", function () { return true; }); def("FALSE", function () { return false; });
  def("SWITCH", function (args, ctx) { var x = um(avalia(args[0], ctx)); if (ehErr(x)) return x;
    for (var i = 1; i + 1 < args.length; i += 2) { var v = um(avalia(args[i], ctx)); if (compara(x, v) === 0 && tipoOrd(x) === tipoOrd(v)) return vazioZero(avalia(args[i + 1], ctx)); }
    return args.length % 2 === 0 ? vazioZero(avalia(args[args.length - 1], ctx)) : E.NA; }, { preguica: true });
  def("CHOOSE", function (a) { return escolhe(a); });
  function escolhe(a) { var i = a[0]; if (multi(i)) return difunde([i], function (k) { k = int(k); return k < 1 || k >= a.length ? E.VAL : um(a[k]); }); i = int(um(i)); if (i < 1 || i >= a.length) return E.VAL; return a[i]; }

  // informação
  esc("ISNUMBER", function (x) { return typeof x === "number"; }); FN.ISNUMBER.fn = function (a) { return difunde([a[0]], function (x) { return typeof x === "number"; }); };
  FN.ISTEXT = { fn: function (a) { return difunde([a[0]], function (x) { return typeof x === "string"; }); } };
  FN.ISNONTEXT = { fn: function (a) { return difunde([a[0]], function (x) { return typeof x !== "string"; }); } };
  FN.ISLOGICAL = { fn: function (a) { return difunde([a[0]], function (x) { return typeof x === "boolean"; }); } };
  FN.ISERROR = { fn: function (a) { return difunde([a[0]], function (x) { return ehErr(x); }); } };
  FN.ISERR = { fn: function (a) { return difunde([a[0]], function (x) { return ehErr(x) && x.e !== "#N/D"; }); } };
  FN.ISNA = { fn: function (a) { return difunde([a[0]], function (x) { return ehErr(x) && x.e === "#N/D"; }); } };
  FN.ISBLANK = { fn: function (a) { var x = a[0]; if (x instanceof Ref) { var M = []; for (var r = x.r1; r <= x.r2; r++) { var L = []; for (var c = x.c1; c <= x.c2; c++) L.push(x.aba.vazia(r, c)); M.push(L); } return M.length === 1 && M[0].length === 1 ? M[0][0] : M; } return x === null; } };
  FN.ISFORMULA = { fn: function (a) { var x = a[0]; if (!(x instanceof Ref)) return E.VAL; var c = x.aba.cel(x.r1, x.c1); return !!(c && c.f); } };
  FN.ISREF = { fn: function (a) { return a[0] instanceof Ref; } };
  esc("ISEVEN", function (x) { return Math.trunc(num(x)) % 2 === 0; });
  esc("ISODD", function (x) { return Math.abs(Math.trunc(num(x)) % 2) === 1; });
  def("NA", function () { return E.NA; });
  FN.N = { fn: function (a) { var x = um(a[0]); return typeof x === "number" ? x : typeof x === "boolean" ? (x ? 1 : 0) : ehErr(x) ? x : 0; } };
  FN.TYPE = { fn: function (a) { var x = a[0]; if (multi(x)) return 64; x = um(x); return typeof x === "number" || x === null ? 1 : typeof x === "string" ? 2 : typeof x === "boolean" ? 4 : ehErr(x) ? 16 : 1; } };
  FN["ERROR.TYPE"] = { fn: function (a) { var x = um(a[0]); if (!ehErr(x)) return E.NA; return { "#NULO!": 1, "#DIV/0!": 2, "#VALOR!": 3, "#REF!": 4, "#NOME?": 5, "#NÚM!": 6, "#N/D": 7, "#DESPEJAR!": 9, "#CALC!": 14 }[x.e] || 8; } };
  FN.FORMULATEXT = { fn: function (a) { var x = a[0]; if (!(x instanceof Ref)) return E.NA; var c = x.aba.cel(x.r1, x.c1); return c && c.f ? P.enParaPt(c.f) : E.NA; } };
  FN.SHEET = { fn: function (a, ctx) { var ab = a[0] instanceof Ref ? a[0].aba : a.length ? ctx.pasta.aba(txt(um(a[0]))) : ctx.aba; return ab ? ctx.pasta.abas.indexOf(ab) + 1 : E.NA; } };
  FN.CELL = { fn: function (a, ctx) { var t = txt(um(a[0])).toLowerCase(), x = a[1] instanceof Ref ? a[1] : new Ref(ctx.aba, ctx.r, ctx.c, ctx.r, ctx.c);
    if (/^(address|endereço)$/.test(t)) return "$" + P.colLetra(x.c1 + 1) + "$" + (x.r1 + 1); if (/^(row|lin)$/.test(t)) return x.r1 + 1; if (/^(col)$/.test(t)) return x.c1 + 1;
    if (/^(contents|conteúdo)$/.test(t)) return x.aba.valor(x.r1, x.c1); if (/^(filename|nomearquivo)$/.test(t)) return "[PALCO.xlsx]" + x.aba.nome; return E.VAL; } };

  // texto
  esc("LEFT", function (t, n) { n = int(opc(n, 1)); if (n < 0) return E.VAL; return txt(t).slice(0, n); });
  esc("RIGHT", function (t, n) { n = int(opc(n, 1)); if (n < 0) return E.VAL; t = txt(t); return n === 0 ? "" : t.slice(-n); });
  esc("MID", function (t, i, n) { i = int(i); n = int(n); if (i < 1 || n < 0) return E.VAL; return txt(t).substr(i - 1, n); });
  esc("LEN", function (t) { return txt(t).length; });
  esc("UPPER", function (t) { return txt(t).toUpperCase(); });
  esc("LOWER", function (t) { return txt(t).toLowerCase(); });
  esc("PROPER", function (t) { return txt(t).toLowerCase().replace(/(^|[^a-zà-ÿ])([a-zà-ÿ])/g, function (m, a, b) { return a + b.toUpperCase(); }); });
  esc("TRIM", function (t) { return txt(t).replace(/ +/g, " ").trim(); });
  esc("CLEAN", function (t) { return txt(t).replace(/[\x00-\x1F]/g, ""); });
  esc("REPT", function (t, n) { n = int(n); return n < 0 ? E.VAL : txt(t).repeat(n); });
  esc("EXACT", function (a, b) { return txt(a) === txt(b); });
  esc("CHAR", function (n) { n = int(n); return n < 1 || n > 255 ? E.VAL : String.fromCharCode(n === 10 ? 10 : n); });
  esc("CODE", function (t) { t = txt(t); return t ? t.charCodeAt(0) : E.VAL; });
  esc("FIND", function (a, t, i) { i = int(opc(i, 1)); t = txt(t); var p = t.indexOf(txt(a), i - 1); return p < 0 || i < 1 ? E.VAL : p + 1; });
  esc("SEARCH", function (a, t, i) { i = int(opc(i, 1)); t = txt(t); var re = new RegExp("^" + curinga(txt(a)), "i"); for (var p = i - 1; p < t.length; p++) if (re.test(t.slice(p))) return p + 1; return E.VAL; });
  esc("SUBSTITUTE", function (t, a, b, n) { t = txt(t); a = txt(a); b = txt(b); if (!a) return t; if (n === undefined || n === null) return t.split(a).join(b);
    n = int(n); var k = 0, p = -1; for (;;) { p = t.indexOf(a, p + 1); if (p < 0) return t; if (++k === n) return t.slice(0, p) + b + t.slice(p + a.length); } });
  esc("REPLACE", function (t, i, n, novo) { t = txt(t); i = int(i); n = int(n); return t.slice(0, i - 1) + txt(novo) + t.slice(i - 1 + n); });
  esc("VALUE", function (t) { if (typeof t === "number") return t; var d = P.leDigitado(txt(t).trim()); return typeof d.v === "number" ? d.v : E.VAL; });
  esc("NUMBERVALUE", function (t, d, g) { t = txt(t); d = opc(d, ","); g = opc(g, "."); t = t.split(txt(g)).join("").replace(txt(d), "."); var n = parseFloat(t); return isNaN(n) ? E.VAL : n; });
  esc("TEXT", function (v, f) { if (typeof v === "string") { var d = P.leDigitado(v); if (typeof d.v === "number") v = d.v; } var fm = txt(f); fm = /y/i.test(fm) && !/a/.test(fm) ? fm : P.nfDeLocal(fm); return P.formata(v, fm); });
  esc("FIXED", function (v, d, sem) { d = int(opc(d, 2)); return P.formata(arr(v, d, 0), (sem && bool(sem) ? "0" : "#,##0") + (d > 0 ? "." + "0".repeat(d) : "")); });
  esc("DOLLAR", function (v, d) { d = int(opc(d, 2)); return P.formata(num(v), '"R$" #,##0' + (d > 0 ? "." + "0".repeat(d) : "")); });
  def("CONCATENATE", function (a) { return difunde(a, function () { return [].slice.call(arguments).map(function (x) { if (ehErr(x)) falha(x); return txt(x); }).join(""); }); });
  def("CONCAT", function (a) { var s = ""; a.forEach(function (x) { plano(x).forEach(function (v) { if (ehErr(v)) falha(v); s += txt(v); }); }); return s; });
  def("TEXTJOIN", function (a) { var d = txt(um(a[0])), ign = bool(um(a[1])), L = []; a.slice(2).forEach(function (x) { plano(x).forEach(function (v) { if (ehErr(v)) falha(v); var t = txt(v); if (!(ign && t === "")) L.push(t); }); }); return L.join(d); });
  function achaDelim(t, d, n, mc) { var tt = mc ? t.toLowerCase() : t, dd = mc ? d.toLowerCase() : d, ps = [], p = -1; for (;;) { p = tt.indexOf(dd, p + 1); if (p < 0) break; ps.push(p); if (!dd.length) break; } if (n < 0) { var k = ps.length + n; return k >= 0 ? ps[k] : -1; } return n - 1 < ps.length ? ps[n - 1] : -1; }
  esc("TEXTBEFORE", function (t, d, n, mc, fimM, nao) { t = txt(t); d = txt(d); n = int(opc(n, 1)); if (n === 0) return E.VAL; var p = achaDelim(t, d, n, mc && num(mc) === 1); if (p < 0) { if (fimM && bool(fimM)) return n > 0 ? t : ""; return nao !== undefined && nao !== null ? nao : E.NA; } return t.slice(0, p); });
  esc("TEXTAFTER", function (t, d, n, mc, fimM, nao) { t = txt(t); d = txt(d); n = int(opc(n, 1)); if (n === 0) return E.VAL; var p = achaDelim(t, d, n, mc && num(mc) === 1); if (p < 0) { if (fimM && bool(fimM)) return n > 0 ? "" : t; return nao !== undefined && nao !== null ? nao : E.NA; } return t.slice(p + d.length); });
  def("TEXTSPLIT", function (a) { var t = txt(um(a[0])), dc = a[1] === null || a[1] === undefined ? null : plano(a[1]).map(txt), dl = a[2] === null || a[2] === undefined ? null : plano(a[2]).map(txt), ign = a[3] !== undefined && a[3] !== null && bool(um(a[3]));
    function corta(s, ds) { if (!ds) return [s]; var re = new RegExp(ds.map(function (d) { return d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|")); var p = s.split(re); return ign ? p.filter(function (x) { return x !== ""; }) : p; }
    var linhas = corta(t, dl).map(function (l) { return corta(l, dc); }), C = Math.max.apply(null, linhas.map(function (l) { return l.length; }));
    return linhas.map(function (l) { while (l.length < C) l.push(E.NA); return l; }); });
  function rx(p, mc) { try { return new RegExp(txt(p), mc && num(mc) === 1 ? "gi" : "g"); } catch (e) { falha(E.VAL); } }
  esc("REGEXTEST", function (t, p, mc) { var r = rx(p, mc); return r.test(txt(t)); });
  esc("REGEXREPLACE", function (t, p, s, n, mc) { var r = rx(p, mc); n = int(opc(n, 0)); var k = 0; return txt(t).replace(r, function () { k++; var args = arguments; if (n && k !== n) return args[0]; return txt(s).replace(/\$(\d)/g, function (m, i) { return args[+i] || ""; }); }); });
  def("REGEXEXTRACT", function (a) { var t = txt(um(a[0])), r = rx(um(a[1]), a[3] !== undefined ? um(a[3]) : 0), modo = int(opc(um(a[2]), 0)), m;
    if (modo === 0) { m = r.exec(t); return m ? m[0] : E.NA; }
    if (modo === 1) { var L = []; while ((m = r.exec(t))) { L.push([m[0]]); if (!m[0].length) r.lastIndex++; } return L.length ? (L.length === 1 ? L[0][0] : L.map(function (x) { return x; }).reduce(function (o, x) { o[0].push(x[0]); return o; }, [[]])) : E.NA; }
    m = r.exec(t); if (!m) return E.NA; return [m.slice(1).map(function (x) { return x === undefined ? "" : x; })]; });

  // datas e horas
  function dataPartes(s) { return P.dataDeSerial(num(s)); }
  esc("DATE", function (a, m, d) { a = int(a); m = int(m); d = int(d); if (a < 1900) a += 1900; var r = Math.round((Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); return r < 0 ? E.NUM : r; });
  esc("DAY", function (s) { return dataPartes(s).d; });
  esc("MONTH", function (s) { return dataPartes(s).m; });
  esc("YEAR", function (s) { return dataPartes(s).a; });
  esc("HOUR", function (s) { s = num(s); return Math.floor(Math.round((s - Math.floor(s)) * 86400) / 3600) % 24; });
  esc("MINUTE", function (s) { s = num(s); return Math.floor(Math.round((s - Math.floor(s)) * 86400) / 60) % 60; });
  esc("SECOND", function (s) { s = num(s); return Math.round((s - Math.floor(s)) * 86400) % 60; });
  esc("TIME", function (h, m, s) { var t = (int(h) * 3600 + int(m) * 60 + int(s)) / 86400; return t - Math.floor(t); });
  function hoje() { var d = new Date(); return P.serialData(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  def("TODAY", function () { return hoje(); }, { volatil: true });
  def("NOW", function () { var d = new Date(); return hoje() + (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) / 86400; }, { volatil: true });
  esc("WEEKDAY", function (s, t) { var w = dataPartes(s).sem; t = int(opc(t, 1)); if (t === 1 || t === 17) return w + 1; if (t === 2 || t === 11) return (w + 6) % 7 + 1; if (t === 3) return (w + 6) % 7; if (t >= 12 && t <= 16) return (w - (t - 10) + 7) % 7 + 1; return E.NUM; });
  esc("WEEKNUM", function (s, t) { s = Math.floor(num(s)); t = int(opc(t, 1)); var D = P.dataDeSerial(s), jan1 = P.serialData(D.a, 1, 1), w1 = P.dataDeSerial(jan1).sem, ini = t === 2 || t === 11 ? 1 : 0;
    if (t === 21) return isoSemana(s); var off = (w1 - ini + 7) % 7; return Math.floor((s - jan1 + off) / 7) + 1; });
  function isoSemana(s) { var D = P.dataDeSerial(s), w = (D.sem + 6) % 7, qui = s - w + 3, Q = P.dataDeSerial(qui), j1 = P.serialData(Q.a, 1, 1); return Math.floor((qui - j1) / 7) + 1; }
  esc("ISOWEEKNUM", function (s) { return isoSemana(Math.floor(num(s))); });
  function addMes(s, n) { var D = dataPartes(s), m = D.m - 1 + n, a = D.a + Math.floor(m / 12); m = ((m % 12) + 12) % 12; var ult = new Date(Date.UTC(a, m + 1, 0)).getUTCDate(); return P.serialData(a, m + 1, Math.min(D.d, ult)); }
  esc("EDATE", function (s, n) { return addMes(s, int(n)); });
  esc("EOMONTH", function (s, n) { var D = dataPartes(s), m = D.m - 1 + int(n), a = D.a + Math.floor(m / 12); m = ((m % 12) + 12) % 12; return P.serialData(a, m + 2, 0) ; });
  FN.EOMONTH.fn = (function (f) { return function (a) { return difunde(a, function (s, n) { if (ehErr(s)) return s; var D = dataPartes(s), m = D.m - 1 + int(n), y = D.a + Math.floor(m / 12); m = ((m % 12) + 12) % 12; return Math.round((Date.UTC(y, m + 1, 0) - Date.UTC(1899, 11, 30)) / 86400000); }); }; })();
  esc("DAYS", function (f, i) { return Math.floor(num(f)) - Math.floor(num(i)); });
  esc("DAYS360", function (i, f, eu) { var A = dataPartes(i), B = dataPartes(f), d1 = A.d, d2 = B.d; if (eu && bool(eu)) { if (d1 === 31) d1 = 30; if (d2 === 31) d2 = 30; } else { if (d1 === 31 || (A.m === 2 && d1 >= 28 && new Date(Date.UTC(A.a, 2, 0)).getUTCDate() === d1)) d1 = 30; if (d2 === 31 && d1 >= 30) d2 = 30; } return (B.a - A.a) * 360 + (B.m - A.m) * 30 + d2 - d1; });
  esc("DATEDIF", function (i, f, u) { i = Math.floor(num(i)); f = Math.floor(num(f)); if (i > f) return E.NUM; var A = P.dataDeSerial(i), B = P.dataDeSerial(f); u = txt(u).toUpperCase();
    var meses = (B.a - A.a) * 12 + B.m - A.m - (B.d < A.d ? 1 : 0);
    if (u === "D") return f - i; if (u === "M") return meses; if (u === "Y") return Math.floor(meses / 12); if (u === "YM") return meses % 12;
    if (u === "MD") { var d = B.d - A.d; if (d < 0) d += new Date(Date.UTC(B.a, B.m - 1, 0)).getUTCDate(); return d; }
    if (u === "YD") { var ini = P.serialData(B.a, A.m, A.d); if (ini > f) ini = P.serialData(B.a - 1, A.m, A.d); return f - ini; }
    return E.NUM; });
  esc("DATEVALUE", function (t) { var d = P.leDigitado(txt(t)); return typeof d.v === "number" ? Math.floor(d.v) : E.VAL; });
  esc("TIMEVALUE", function (t) { var d = P.leDigitado(txt(t)); return typeof d.v === "number" ? d.v - Math.floor(d.v) : E.VAL; });
  esc("YEARFRAC", function (i, f, b) { i = num(i); f = num(f); if (i > f) { var x = i; i = f; f = x; } b = int(opc(b, 0)); if (b === 1) return (f - i) / 365.25; if (b === 2) return (f - i) / 360; if (b === 3) return (f - i) / 365; var A = P.dataDeSerial(i), B = P.dataDeSerial(f), d1 = Math.min(A.d, 30), d2 = B.d === 31 && d1 === 30 ? 30 : B.d; return ((B.a - A.a) * 360 + (B.m - A.m) * 30 + d2 - d1) / 360; });
  // dias úteis
  function fimDeSemana(w) {
    if (w === undefined || w === null) return [0, 6];
    if (typeof w === "string" && /^[01]{7}$/.test(w)) { var o = []; for (var i = 0; i < 7; i++) if (w.charAt(i) === "1") o.push((i + 1) % 7); return o; }
    var n = int(w), T = { 1: [6, 0], 2: [0, 1], 3: [1, 2], 4: [2, 3], 5: [3, 4], 6: [4, 5], 7: [5, 6], 11: [0], 12: [1], 13: [2], 14: [3], 15: [4], 16: [5], 17: [6] };
    if (!T[n]) falha(E.NUM); return T[n];
  }
  function feriados(x) { if (x === undefined || x === null) return {}; var o = {}; plano(x).forEach(function (v) { if (typeof v === "number") o[Math.floor(v)] = 1; }); return o; }
  function util(s, fs, fer) { return fs.indexOf(P.dataDeSerial(s).sem) < 0 && !fer[s]; }
  function diaTrab(a, intl) {
    var fs = intl ? fimDeSemana(um(a[2])) : [0, 6], fer = feriados(intl ? a[3] : a[2]);
    return difunde([a[0], a[1]], function (s, n) { s = Math.floor(num(s)); n = int(n); var passo = n < 0 ? -1 : 1, d = s; while (n !== 0) { d += passo; if (util(d, fs, fer)) n -= passo; } return d; });
  }
  def("WORKDAY", function (a) { return diaTrab(a, false); });
  def("WORKDAY.INTL", function (a) { return diaTrab(a, true); });
  function diasUteis(a, intl) {
    var fs = intl ? fimDeSemana(um(a[2])) : [0, 6], fer = feriados(intl ? a[3] : a[2]);
    return difunde([a[0], a[1]], function (i, f) { i = Math.floor(num(i)); f = Math.floor(num(f)); var s = 1; if (i > f) { var x = i; i = f; f = x; s = -1; } var n = 0; for (var d = i; d <= f; d++) if (util(d, fs, fer)) n++; return s * n; });
  }
  def("NETWORKDAYS", function (a) { return diasUteis(a, false); });
  def("NETWORKDAYS.INTL", function (a) { return diasUteis(a, true); });

  // finanças
  function fv(r, n, p, pv, t) { if (r === 0) return -(pv + p * n); var q = Math.pow(1 + r, n); return -(pv * q + p * (1 + r * t) * (q - 1) / r); }
  function pmt(r, n, pv, f, t) { if (r === 0) return -(pv + f) / n; var q = Math.pow(1 + r, n); return -(r * (pv * q + f)) / ((1 + r * t) * (q - 1)); }
  esc("PMT", function (r, n, pv, f, t) { return pmt(num(r), num(n), num(pv), num(opc(f, 0)), num(opc(t, 0))); });
  esc("FV", function (r, n, p, pv, t) { return fv(num(r), num(n), num(p), num(opc(pv, 0)), num(opc(t, 0))); });
  esc("PV", function (r, n, p, f, t) { r = num(r); n = num(n); p = num(p); f = num(opc(f, 0)); t = num(opc(t, 0)); if (r === 0) return -(f + p * n); var q = Math.pow(1 + r, n); return -(f + p * (1 + r * t) * (q - 1) / r) / q; });
  esc("NPER", function (r, p, pv, f, t) { r = num(r); p = num(p); pv = num(pv); f = num(opc(f, 0)); t = num(opc(t, 0)); if (r === 0) return p === 0 ? E.NUM : -(pv + f) / p; var a = p * (1 + r * t) - f * r, b = pv * r + p * (1 + r * t); if (a / b <= 0) return E.NUM; return Math.log(a / b) / Math.log(1 + r); });
  esc("RATE", function (n, p, pv, f, t, g) { n = num(n); p = num(p); pv = num(pv); f = num(opc(f, 0)); t = num(opc(t, 0)); if (Math.abs(p * n + pv + f) < 1e-9 * Math.max(1, Math.abs(pv))) return 0; /* juro zero */ var r = num(opc(g, 0.1));
    for (var i = 0; i < 200; i++) { var y = fv(r, n, p, pv, t) - f, h = 1e-7, d = (fv(r + h, n, p, pv, t) - f - y) / h; if (!isFinite(d) || d === 0) break; var nr = r - y / d; if (Math.abs(nr - r) < 1e-12) { r = nr; return r; } r = nr; }
    return Math.abs(fv(r, n, p, pv, t) - f) < 1e-6 ? r : E.NUM; });
  function ipmt(r, per, n, pv, f, t) { var p = pmt(r, n, pv, f, t); if (per === 1 && t === 1) return 0; var saldo = fv(r, per - 1, p, pv, t); var i = saldo * r; if (t === 1) i = (fv(r, per - 2, p, pv, t)) * r; return i; }
  esc("IPMT", function (r, per, n, pv, f, t) { r = num(r); per = num(per); n = num(n); pv = num(pv); f = num(opc(f, 0)); t = num(opc(t, 0)); if (per < 1 || per > n) return E.NUM; return ipmt(r, per, n, pv, f, t); });
  esc("PPMT", function (r, per, n, pv, f, t) { r = num(r); per = num(per); n = num(n); pv = num(pv); f = num(opc(f, 0)); t = num(opc(t, 0)); if (per < 1 || per > n) return E.NUM; return pmt(r, n, pv, f, t) - ipmt(r, per, n, pv, f, t); });
  def("NPV", function (a) { var r = num(um(a[0])), v = nums(a.slice(1)), s = 0; v.forEach(function (x, i) { s += x / Math.pow(1 + r, i + 1); }); return s; });
  def("IRR", function (a) { var v = nums([a[0]]), r = num(opc(um(a[1]), 0.1)); function f(x) { return v.reduce(function (s, c, i) { return s + c / Math.pow(1 + x, i); }, 0); }
    for (var i = 0; i < 300; i++) { var y = f(r), d = (f(r + 1e-7) - y) / 1e-7; if (!d) break; var nr = r - y / d; if (Math.abs(nr - r) < 1e-12) return nr; r = nr; } return Math.abs(f(r)) < 1e-6 ? r : E.NUM; });
  esc("SLN", function (c, s, v) { return (num(c) - num(s)) / num(v); });

  // critérios (CONT.SE, SOMASE...)
  function curinga(t) { var o = ""; for (var i = 0; i < t.length; i++) { var c = t.charAt(i); if (c === "~" && i + 1 < t.length) { o += t.charAt(++i).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); continue; } o += c === "*" ? "[\\s\\S]*" : c === "?" ? "[\\s\\S]" : c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); } return o; }
  function criterio(c) {
    if (ehErr(c)) return function (v) { return ehErr(v) && v.e === c.e; };
    if (typeof c === "number" || typeof c === "boolean") return function (v) { if (typeof v === "string") { var d = P.leDigitado(v); return typeof c === "number" && typeof d.v === "number" && d.v === c; } return v === c || (typeof v === "number" && typeof c === "number" && Math.abs(v - c) < 1e-12); };
    if (c === null || c === undefined) return function (v) { return v === null || v === "" || v === 0 && false; };
    var s = String(c), m = /^(<=|>=|<>|<|>|=)?([\s\S]*)$/.exec(s), op = m[1] || "", rest = m[2];
    if (op === "" && rest === "") return function (v) { return v === null || v === ""; };
    if (op === "=" && rest === "") return function (v) { return v === null || v === ""; };
    if (op === "<>" && rest === "") return function (v) { return v !== null && v !== ""; };
    var d = P.leDigitado(rest), alvoNum = typeof d.v === "number" ? d.v : null, alvoBool = typeof d.v === "boolean" ? d.v : null;
    if (op === "" || op === "=" || op === "<>") {
      var eq;
      if (alvoNum !== null) eq = function (v) { return typeof v === "number" ? Math.abs(v - alvoNum) < 1e-12 : typeof v === "string" && P.leDigitado(v).v === alvoNum; };
      else if (alvoBool !== null) eq = function (v) { return v === alvoBool; };
      else if (ehErr(d.v)) eq = function (v) { return ehErr(v) && v.e === d.v.e; };
      else { var re = new RegExp("^" + curinga(rest) + "$", "i"); eq = function (v) { return typeof v === "string" && re.test(v); }; }
      return op === "<>" ? function (v) { return !eq(v); } : eq;
    }
    if (alvoNum !== null) return function (v) { if (typeof v !== "number") return false; var k = compara(v, alvoNum); return op === "<" ? k < 0 : op === ">" ? k > 0 : op === "<=" ? k <= 0 : k >= 0; };
    return function (v) { if (typeof v !== "string") return false; var k = compara(v, rest); return op === "<" ? k < 0 : op === ">" ? k > 0 : op === "<=" ? k <= 0 : k >= 0; };
  }
  P.criterio = criterio;
  // na grade de critérios (BDSOMA e família), texto sem sinal quer dizer "começa com": Ana pega Anabela; =Ana é exato
  function criterioGrade(c) {
    if (typeof c !== "string" || /^(<|>|=)/.test(c) || c === "") return criterio(c);
    var d = P.leDigitado(c);
    if (typeof d.v === "number" || typeof d.v === "boolean" || ehErr(d.v)) return criterio(c);
    var re = new RegExp("^" + curinga(c), "i");
    return function (v) { return typeof v === "string" && re.test(v); };
  }
  // pares (intervalo, critério) → máscara de linhas/colunas
  function mascara(pares) {
    var M0 = mat(pares[0][0]), L = M0.length, C = M0[0].length, ok = [];
    for (var i = 0; i < L; i++) { ok.push([]); for (var j = 0; j < C; j++) ok[i].push(true); }
    pares.forEach(function (p) { var M = mat(p[0]); if (M.length !== L || M[0].length !== C) falha(E.VAL); var f = criterio(p[1]); for (var i = 0; i < L; i++) for (var j = 0; j < C; j++) if (ok[i][j] && !f(M[i][j])) ok[i][j] = false; });
    return ok;
  }
  function alvoDe(ref, L, C) { if (ref instanceof Ref) return mat(new Ref(ref.aba, ref.r1, ref.c1, ref.r1 + L - 1, ref.c1 + C - 1)); return mat(ref); }
  function seBase(a, como, comSoma) {
    // critério pode ser matriz → resultado espalhado
    var crit = a[1];
    return difunde([crit], function (c) {
      var ok = mascara([[a[0], c]]), L = ok.length, C = ok[0].length, V = comSoma && a[2] !== undefined && a[2] !== null ? alvoDe(a[2], L, C) : mat(a[0]), v = [];
      for (var i = 0; i < L; i++) for (var j = 0; j < C; j++) if (ok[i][j]) { var x = V[i] && V[i][j]; if (ehErr(x)) return x; v.push(x); }
      return como(v);
    });
  }
  function soNum(v) { return v.filter(function (x) { return typeof x === "number"; }); }
  def("COUNTIF", function (a) { return difunde([a[1]], function (c) { var ok = mascara([[a[0], c]]), n = 0; ok.forEach(function (l) { l.forEach(function (x) { if (x) n++; }); }); return n; }); });
  def("SUMIF", function (a) { return seBase(a, function (v) { return somaL(soNum(v)); }, true); });
  def("AVERAGEIF", function (a) { return seBase(a, function (v) { v = soNum(v); return v.length ? somaL(v) / v.length : E.DIV; }, true); });
  function sesBase(alvo, pares, como) {
    var crits = pares.map(function (p) { return p[1]; });
    return difunde(crits, function () { var cs = [].slice.call(arguments); var ok = mascara(pares.map(function (p, i) { return [p[0], cs[i]]; })), L = ok.length, C = ok[0].length, V = alvo ? alvoDe(alvo, L, C) : null, v = [], n = 0;
      for (var i = 0; i < L; i++) for (var j = 0; j < C; j++) if (ok[i][j]) { n++; if (V) { var x = V[i][j]; if (ehErr(x)) return x; v.push(x); } }
      return como(v, n); });
  }
  function pares(a, ini) { var o = []; for (var i = ini; i + 1 < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; }
  def("COUNTIFS", function (a) { return sesBase(null, pares(a, 0), function (v, n) { return n; }); });
  def("SUMIFS", function (a) { return sesBase(a[0], pares(a, 1), function (v) { return somaL(soNum(v)); }); });
  def("AVERAGEIFS", function (a) { return sesBase(a[0], pares(a, 1), function (v) { v = soNum(v); return v.length ? somaL(v) / v.length : E.DIV; }); });
  def("MAXIFS", function (a) { return sesBase(a[0], pares(a, 1), function (v) { v = soNum(v); return v.length ? Math.max.apply(null, v) : 0; }); });
  def("MINIFS", function (a) { return sesBase(a[0], pares(a, 1), function (v) { v = soNum(v); return v.length ? Math.min.apply(null, v) : 0; }); });

  // funções de banco de dados (BDSOMA...)
  function bd(a, como) {
    var B = mat(a[0]), cab = B[0].map(function (x) { return txt(x).toLowerCase(); }), campo = um(a[1]), ci;
    if (typeof campo === "number") ci = campo - 1; else ci = cab.indexOf(txt(campo).toLowerCase());
    if (campo !== null && campo !== undefined && (ci < 0 || ci >= cab.length)) return E.VAL;
    var K = mat(a[2]), kc = K[0].map(function (x) { return txt(x).toLowerCase(); }), v = [];
    for (var i = 1; i < B.length; i++) {
      var passa = K.length < 2;
      for (var r = 1; r < K.length && !passa; r++) {
        var linhaOk = true, temAlgo = false;
        for (var c = 0; c < kc.length; c++) { var cv = K[r][c]; if (cv === null || cv === "") continue; temAlgo = true; var col = cab.indexOf(kc[c]); if (col < 0) { linhaOk = false; break; } if (!criterioGrade(cv)(B[i][col])) { linhaOk = false; break; } }
        if (linhaOk) passa = true; if (!temAlgo) passa = true;
      }
      if (passa) v.push(ci === undefined ? null : B[i][ci]);
    }
    return como(v);
  }
  def("DSUM", function (a) { return bd(a, function (v) { return somaL(soNum(v)); }); });
  def("DAVERAGE", function (a) { return bd(a, function (v) { v = soNum(v); return v.length ? somaL(v) / v.length : E.DIV; }); });
  def("DCOUNT", function (a) { return bd(a, function (v) { return soNum(v).length; }); });
  def("DCOUNTA", function (a) { return bd(a, function (v) { return v.filter(function (x) { return x !== null && x !== ""; }).length; }); });
  def("DMAX", function (a) { return bd(a, function (v) { v = soNum(v); return v.length ? Math.max.apply(null, v) : 0; }); });
  def("DMIN", function (a) { return bd(a, function (v) { v = soNum(v); return v.length ? Math.min.apply(null, v) : 0; }); });
  def("DPRODUCT", function (a) { return bd(a, function (v) { return soNum(v).reduce(function (s, x) { return s * x; }, 1); }); });
  def("DGET", function (a) { return bd(a, function (v) { return v.length === 0 ? E.VAL : v.length > 1 ? E.NUM : v[0]; }); });

  def("SUBTOTAL", function (a) {
    var f = int(um(a[0])), oculta = f > 100, k = f % 100, v = nums(a.slice(1), { subtot: true, oculta: oculta });
    var cont = 0; if (k === 3) { a.slice(1).forEach(function (r) { if (r instanceof Ref) mat(r).forEach(function (L, i) { L.forEach(function (x, j) { var cel = r.aba.cel(r.r1 + i, r.c1 + j); if (cel && cel.f && /SUBTOTAL\(/i.test(cel.f)) return; if (oculta && r.aba.linOculta[r.r1 + i]) return; if (x !== null && x !== "") cont++; }); }); }); }
    switch (k) { case 1: return v.length ? somaL(v) / v.length : E.DIV; case 2: return v.length; case 3: return cont; case 4: return v.length ? Math.max.apply(null, v) : 0; case 5: return v.length ? Math.min.apply(null, v) : 0;
      case 6: return v.reduce(function (s, x) { return s * x; }, 1); case 7: var d = desv(v, true); return ehErr(d) ? d : Math.sqrt(d); case 8: var d2 = desv(v, false); return ehErr(d2) ? d2 : Math.sqrt(d2); case 9: return somaL(v); case 10: return desv(v, true); case 11: return desv(v, false); }
    return E.VAL;
  });
  def("AGGREGATE", function (a) { var f = int(um(a[0])); var L = []; plano(a[2]).forEach(function (x) { if (typeof x === "number") L.push(x); });
    switch (f) { case 1: return L.length ? somaL(L) / L.length : E.DIV; case 2: return L.length; case 4: return L.length ? Math.max.apply(null, L) : 0; case 5: return L.length ? Math.min.apply(null, L) : 0; case 9: return somaL(L); case 14: L.sort(function (x, y) { return y - x; }); return L[int(um(a[3])) - 1] === undefined ? E.NUM : L[int(um(a[3])) - 1]; case 15: L.sort(function (x, y) { return x - y; }); return L[int(um(a[3])) - 1] === undefined ? E.NUM : L[int(um(a[3])) - 1]; }
    return E.VAL; });

  // procura e referência
  function iguais(a, b) { return compara(a, b) === 0 && tipoOrd(a === null ? 0 : a) === tipoOrd(b === null ? 0 : b); }
  function achaExato(lista, x, curingas) {
    if (curingas && typeof x === "string" && /[*?~]/.test(x)) { var re = new RegExp("^" + curinga(x) + "$", "i"); for (var i = 0; i < lista.length; i++) if (typeof lista[i] === "string" && re.test(lista[i])) return i; return -1; }
    for (var k = 0; k < lista.length; k++) if (iguais(lista[k], x)) return k; return -1;
  }
  function achaAprox(lista, x, desc) { // última posição <= x (ordem crescente)
    var r = -1; for (var i = 0; i < lista.length; i++) { var v = lista[i]; if (v === null || tipoOrd(v) !== tipoOrd(x)) continue; var k = compara(v, x); if (desc ? k >= 0 : k <= 0) r = i; else if (!desc) break; } return r;
  }
  def("VLOOKUP", function (a) { var T = mat(a[1]), col = int(um(a[2])), aprox = a[3] === undefined || a[3] === null ? true : bool(um(a[3]));
    if (col < 1 || col > T[0].length) return E.REF; var L = T.map(function (l) { return l[0]; });
    return difunde([a[0]], function (x) { if (ehErr(x)) return x; var i = aprox ? achaAprox(L, x) : achaExato(L, x, true); return i < 0 ? E.NA : vazioZero(T[i][col - 1]); }); });
  def("HLOOKUP", function (a) { var T = mat(a[1]), lin = int(um(a[2])), aprox = a[3] === undefined || a[3] === null ? true : bool(um(a[3]));
    if (lin < 1 || lin > T.length) return E.REF; var L = T[0];
    return difunde([a[0]], function (x) { if (ehErr(x)) return x; var i = aprox ? achaAprox(L, x) : achaExato(L, x, true); return i < 0 ? E.NA : vazioZero(T[lin - 1][i]); }); });
  def("LOOKUP", function (a) { var T = mat(a[1]), vert = T.length >= T[0].length, L = vert ? T.map(function (l) { return l[0]; }) : T[0], R = a[2] !== undefined ? plano(a[2]) : (vert ? T.map(function (l) { return l[l.length - 1]; }) : T[T.length - 1]);
    return difunde([a[0]], function (x) { var i = achaAprox(L, x); return i < 0 ? E.NA : R[i]; }); });
  def("MATCH", function (a) { var L = plano(a[1]), tipo = a[2] === undefined || a[2] === null ? 1 : int(um(a[2]));
    return difunde([a[0]], function (x) { if (ehErr(x)) return x; var i = tipo === 0 ? achaExato(L, x, true) : tipo > 0 ? achaAprox(L, x) : achaAprox(L, x, true); return i < 0 ? E.NA : i + 1; }); });
  function xbusca(L, x, modo, busca) {
    var idx = L.map(function (v, i) { return i; }); if (busca === -1) idx.reverse();
    if (modo === 2) { var re = new RegExp("^" + curinga(txt(x)) + "$", "i"); for (var k = 0; k < idx.length; k++) if (typeof L[idx[k]] === "string" && re.test(L[idx[k]])) return idx[k]; return -1; }
    for (var j = 0; j < idx.length; j++) if (iguais(L[idx[j]], x)) return idx[j];
    if (modo === -1 || modo === 1) { var best = -1; for (var q = 0; q < L.length; q++) { var v = L[q]; if (v === null || tipoOrd(v) !== tipoOrd(x)) continue; var c = compara(v, x); if (modo === -1 && c < 0 && (best < 0 || compara(v, L[best]) > 0)) best = q; if (modo === 1 && c > 0 && (best < 0 || compara(v, L[best]) < 0)) best = q; } return best; }
    return -1;
  }
  def("XLOOKUP", function (a, ctx, nos) {
    var L = plano(a[1]), R = mat(a[2]), vert = tamanho(a[1])[1] === 1, modo = int(opc(um(a[4]), 0)), busca = int(opc(um(a[5]), 1)), nao = a[3];
    var semNao = !nos || !nos[3] || nos[3].t === "vazio";
    function res(i) { if (i < 0) return semNao ? E.NA : nao; if (vert) { if (R[0].length === 1) return vazioZero(R[i][0]); return [R[i].slice()]; } if (R.length === 1) return vazioZero(R[0][i]); return R.map(function (l) { return [l[i]]; }); }
    if (multi(a[0])) return difunde([a[0]], function (x) { var r = res(xbusca(L, x, modo, busca)); return ehMat(r) ? r[0][0] : r; });
    var x = um(a[0]); if (ehErr(x)) return x; return res(xbusca(L, x, modo, busca));
  });
  def("XMATCH", function (a) { var L = plano(a[1]), modo = int(opc(um(a[2]), 0)), busca = int(opc(um(a[3]), 1)); return difunde([a[0]], function (x) { var i = xbusca(L, x, modo, busca); return i < 0 ? E.NA : i + 1; }); });
  def("INDEX", function (a) {
    var x = a[0], l = a[1] === undefined || a[1] === null ? 0 : int(um(a[1])), c = a[2] === undefined || a[2] === null ? 0 : int(um(a[2]));
    var t = tamanho(x);
    if ((a[2] === undefined || a[2] === null) && (t[0] === 1 || t[1] === 1) && a.length < 3) { if (t[0] === 1) { c = l; l = 1; } else c = 1; }
    if (l < 0 || c < 0 || l > t[0] || c > t[1]) return E.REF;
    if (x instanceof Ref) { var r1 = l ? x.r1 + l - 1 : x.r1, r2 = l ? r1 : x.r2, c1 = c ? x.c1 + c - 1 : x.c1, c2 = c ? c1 : x.c2; return new Ref(x.aba, r1, c1, r2, c2); }
    var M = mat(x); if (l && c) return M[l - 1][c - 1]; if (l) return [M[l - 1].slice()]; return M.map(function (r) { return [r[c - 1]]; });
  });
  def("OFFSET", function (a) { var x = a[0]; if (!(x instanceof Ref)) return E.VAL; var dl = int(um(a[1])), dc = int(um(a[2])), al = a[3] === undefined || a[3] === null ? x.lin() : int(um(a[3])), lg = a[4] === undefined || a[4] === null ? x.col() : int(um(a[4]));
    if (al < 1 || lg < 1 || x.r1 + dl < 0 || x.c1 + dc < 0) return E.REF; return new Ref(x.aba, x.r1 + dl, x.c1 + dc, x.r1 + dl + al - 1, x.c1 + dc + lg - 1); });
  def("INDIRECT", function (a, ctx) { var t = txt(um(a[0])).trim(), r1c1 = a[1] !== undefined && a[1] !== null && !bool(um(a[1]));
    try { if (r1c1) t = P.deR1C1("=" + t, ctx.r, ctx.c).slice(1); var n = P.parse(t); var v = avalia(n, ctx); return v instanceof Ref ? v : E.REF; } catch (e) { return E.REF; } });
  def("ROW", function (a, ctx) { var x = a[0]; if (!x) return ctx.r + 1; if (!(x instanceof Ref)) return E.VAL; if (x.r1 === x.r2) return x.r1 + 1; var o = []; for (var r = x.r1; r <= Math.min(x.r2, x.aba.usado().r2); r++) o.push([r + 1]); return o; });
  def("COLUMN", function (a, ctx) { var x = a[0]; if (!x) return ctx.c + 1; if (!(x instanceof Ref)) return E.VAL; if (x.c1 === x.c2) return x.c1 + 1; var o = []; for (var c = x.c1; c <= x.c2; c++) o.push(c + 1); return [o]; });
  def("ROWS", function (a) { return tamanho(a[0])[0]; });
  def("COLUMNS", function (a) { return tamanho(a[0])[1]; });
  esc("ADDRESS", function (l, c, t, a1, aba) { l = int(l); c = int(c); t = int(opc(t, 1)); var s = (t === 1 || t === 3 ? "$" : "") + P.colLetra(c) + (t === 1 || t === 2 ? "$" : "") + l; return (aba ? txt(aba) + "!" : "") + s; });
  def("TRANSPOSE", function (a) { var M = mat(a[0]); return M[0].map(function (x, j) { return M.map(function (l) { return l[j]; }); }); });
  def("HYPERLINK", function (a) { return a.length > 1 ? um(a[1]) : um(a[0]); });
  def("GETPIVOTDATA", function (a, ctx) { return ctx.pasta.dadoDinamica ? ctx.pasta.dadoDinamica(a) : E.REF; });

  // matrizes dinâmicas
  def("SEQUENCE", function (a) { var L = int(um(a[0])), C = int(opc(um(a[1]), 1)), i0 = num(opc(um(a[2]), 1)), p = num(opc(um(a[3]), 1)); if (L < 1 || C < 1) return E.CALC; var o = []; for (var i = 0; i < L; i++) { var l = []; for (var j = 0; j < C; j++) l.push(i0 + (i * C + j) * p); o.push(l); } return o; });
  def("RANDARRAY", function (a) { var L = int(opc(um(a[0]), 1)), C = int(opc(um(a[1]), 1)), mi = num(opc(um(a[2]), 0)), ma = num(opc(um(a[3]), 1)), inteiro = a[4] && bool(um(a[4])), o = []; for (var i = 0; i < L; i++) { var l = []; for (var j = 0; j < C; j++) l.push(inteiro ? mi + Math.floor(Math.random() * (ma - mi + 1)) : mi + Math.random() * (ma - mi)); o.push(l); } return o; }, { volatil: true });
  function linhasIguais(x, y) { if (x.length !== y.length) return false; for (var i = 0; i < x.length; i++) if (!iguais(x[i], y[i])) return false; return true; }
  def("UNIQUE", function (a) { var M = mat(a[0]), porCol = a[1] !== undefined && a[1] !== null && bool(um(a[1])), uma = a[2] !== undefined && a[2] !== null && bool(um(a[2]));
    if (porCol) M = M[0].map(function (x, j) { return M.map(function (l) { return l[j]; }); });
    var L = M.map(function (l) { return l.map(function (v) { return v === null ? 0 : v; }); }), out = [];
    L.forEach(function (l, i) { var n = L.filter(function (o) { return linhasIguais(o, l); }).length; if (uma ? n === 1 : !out.some(function (o) { return linhasIguais(o, l); })) out.push(l); });
    if (!out.length) return E.CALC;
    if (porCol) out = out[0].map(function (x, j) { return out.map(function (l) { return l[j]; }); });
    return out; });
  function ordena(M, chaves) { var idx = M.map(function (l, i) { return i; }); idx.sort(function (x, y) { for (var k = 0; k < chaves.length; k++) { var c = compara(chaves[k].v[x], chaves[k].v[y]); if (c) return c * chaves[k].o; } return x - y; }); return idx; }
  def("SORT", function (a) { var M = mat(a[0]).map(function (l) { return l.map(vazioZero); }), porCol = a[3] !== undefined && a[3] !== null && bool(um(a[3])), I = plano(opc(a[1], 1)), O = plano(opc(a[2], 1));
    if (porCol) M = M[0].map(function (x, j) { return M.map(function (l) { return l[j]; }); });
    var ch = I.map(function (i, k) { i = int(i); if (i < 1 || i > M[0].length) falha(E.VAL); var o = num(O[k] !== undefined ? O[k] : O[0]); return { v: M.map(function (l) { return l[i - 1]; }), o: o < 0 ? -1 : 1 }; });
    var out = ordena(M, ch).map(function (i) { return M[i]; });
    if (porCol) out = out[0].map(function (x, j) { return out.map(function (l) { return l[j]; }); });
    return out; });
  def("SORTBY", function (a) { var M = mat(a[0]).map(function (l) { return l.map(vazioZero); }), ch = [];
    for (var i = 1; i < a.length; i += 2) { var v = plano(a[i]); if (v.length !== M.length) return E.VAL; ch.push({ v: v, o: a[i + 1] !== undefined && a[i + 1] !== null && num(um(a[i + 1])) < 0 ? -1 : 1 }); }
    return ordena(M, ch).map(function (k) { return M[k]; }); });
  def("FILTER", function (a, ctx, nos) { var M = mat(a[0]), K = mat(a[1]), out = [];
    if (K.length === M.length && K[0].length === 1) { M.forEach(function (l, i) { var k = K[i][0]; if (ehErr(k)) falha(k); if (bool(k)) out.push(l.map(vazioZero)); }); }
    else if (K.length === 1 && K[0].length === M[0].length) { var cols = []; K[0].forEach(function (k, j) { if (ehErr(k)) falha(k); if (bool(k)) cols.push(j); }); if (cols.length) out = M.map(function (l) { return cols.map(function (j) { return vazioZero(l[j]); }); }); }
    else return E.VAL;
    if (!out.length) { if (nos && nos[2] && nos[2].t !== "vazio") return a[2]; return E.CALC; }
    return out; });
  function pad(M, L, C) { return M.map(function (l) { var x = l.slice(); while (x.length < C) x.push(E.NA); return x; }); }
  def("VSTACK", function (a) { var Ms = a.map(function (x) { return mat(x).map(function (l) { return l.map(vazioZero); }); }), C = Math.max.apply(null, Ms.map(function (m) { return m[0].length; })), o = []; Ms.forEach(function (m) { pad(m, 0, C).forEach(function (l) { o.push(l); }); }); return o; });
  def("HSTACK", function (a) { var Ms = a.map(function (x) { return mat(x).map(function (l) { return l.map(vazioZero); }); }), L = Math.max.apply(null, Ms.map(function (m) { return m.length; })), o = [];
    for (var i = 0; i < L; i++) { var l = []; Ms.forEach(function (m) { var src = m[i] || m[0].map(function () { return E.NA; }); if (!m[i] && m.length === 1) src = m[0]; l = l.concat(m[i] ? m[i] : (m.length === 1 ? m[0] : m[0].map(function () { return E.NA; }))); }); o.push(l); } return o; });
  def("CHOOSECOLS", function (a) { var M = mat(a[0]), C = M[0].length, cs = []; a.slice(1).forEach(function (x) { plano(x).forEach(function (v) { v = int(v); if (!v || Math.abs(v) > C) falha(E.VAL); cs.push(v > 0 ? v - 1 : C + v); }); }); return M.map(function (l) { return cs.map(function (j) { return vazioZero(l[j]); }); }); });
  def("CHOOSEROWS", function (a) { var M = mat(a[0]), L = M.length, rs = []; a.slice(1).forEach(function (x) { plano(x).forEach(function (v) { v = int(v); if (!v || Math.abs(v) > L) falha(E.VAL); rs.push(v > 0 ? v - 1 : L + v); }); }); return rs.map(function (i) { return M[i].map(vazioZero); }); });
  def("TAKE", function (a) { var M = mat(a[0]).map(function (l) { return l.map(vazioZero); }), l = a[1] === undefined || a[1] === null ? M.length : int(um(a[1])), c = a[2] === undefined || a[2] === null ? M[0].length : int(um(a[2]));
    if (!l || !c) return E.CALC; M = l > 0 ? M.slice(0, l) : M.slice(l); return M.map(function (r) { return c > 0 ? r.slice(0, c) : r.slice(c); }); });
  def("DROP", function (a) { var M = mat(a[0]).map(function (l) { return l.map(vazioZero); }), l = int(opc(um(a[1]), 0)), c = int(opc(um(a[2]), 0));
    M = l >= 0 ? M.slice(l) : M.slice(0, M.length + l); M = M.map(function (r) { return c >= 0 ? r.slice(c) : r.slice(0, r.length + c); }); return M.length && M[0].length ? M : E.CALC; });
  def("TOCOL", function (a) { var M = mat(a[0]), ign = int(opc(um(a[1]), 0)), porCol = a[2] && bool(um(a[2])), o = [];
    if (porCol) M = M[0].map(function (x, j) { return M.map(function (l) { return l[j]; }); });
    M.forEach(function (l) { l.forEach(function (v) { if ((ign === 1 || ign === 3) && (v === null || v === "")) return; if ((ign === 2 || ign === 3) && ehErr(v)) return; o.push([vazioZero(v)]); }); }); return o.length ? o : E.CALC; });
  def("TOROW", function (a) { var c = FN.TOCOL.fn(a); return ehMat(c) ? [c.map(function (l) { return l[0]; })] : c; });
  def("WRAPROWS", function (a) { var v = plano(a[0]), n = int(um(a[1])), o = []; for (var i = 0; i < v.length; i += n) { var l = v.slice(i, i + n); while (l.length < n) l.push(a[2] !== undefined ? um(a[2]) : E.NA); o.push(l); } return o; });
  def("WRAPCOLS", function (a) { var w = FN.WRAPROWS.fn(a); return w[0].map(function (x, j) { return w.map(function (l) { return l[j]; }); }); });
  def("EXPAND", function (a) { var M = mat(a[0]), L = a[1] === null || a[1] === undefined ? M.length : int(um(a[1])), C = a[2] === null || a[2] === undefined ? M[0].length : int(um(a[2])), pv = a[3] !== undefined ? um(a[3]) : E.NA, o = [];
    for (var i = 0; i < L; i++) { var l = []; for (var j = 0; j < C; j++) l.push(M[i] && j < M[i].length ? vazioZero(M[i][j]) : pv); o.push(l); } return o; });
  def("FREQUENCY", function (a) { var d = nums([a[0]]), b = nums([a[1]]).sort(function (x, y) { return x - y; }), o = b.map(function () { return [0]; }); o.push([0]); d.forEach(function (x) { var i = 0; while (i < b.length && x > b[i]) i++; o[i][0]++; }); return o; });

  // LET e LAMBDA
  def("LET", function (args, ctx) {
    var vars = { m: {}, pai: ctx.vars }, c2 = { pasta: ctx.pasta, aba: ctx.aba, r: ctx.r, c: ctx.c, vars: vars };
    for (var i = 0; i + 1 < args.length; i += 2) { if (args[i].t !== "nome") return E.VAL; vars.m[args[i].n.toUpperCase()] = avalia(args[i + 1], c2); }
    return avalia(args[args.length - 1], c2);
  }, { preguica: true });
  def("LAMBDA", function (args, ctx) {
    var ps = args.slice(0, -1).map(function (x) { if (x.t !== "nome") falha(E.VAL); return x.n.toUpperCase(); });
    return new Lam(ps, args[args.length - 1], ctx);
  }, { preguica: true });
  function lam(x) { if (!(x instanceof Lam)) falha(E.VAL); return x; }
  def("MAP", function (a, ctx) { var f = lam(a[a.length - 1]), Ms = a.slice(0, -1).map(mat); return Ms[0].map(function (l, i) { return l.map(function (v, j) { return um(aplica(f, Ms.map(function (m) { return m[i] ? m[i][j] : E.NA; }), ctx)); }); }); });
  def("REDUCE", function (a, ctx) { var acc = a[0] === undefined ? 0 : um(a[0]), f = lam(a[2]); plano(a[1]).forEach(function (v) { acc = um(aplica(f, [acc, v], ctx)); }); return acc; });
  def("SCAN", function (a, ctx) { var acc = a[0] === undefined ? 0 : um(a[0]), f = lam(a[2]), M = mat(a[1]); return M.map(function (l) { return l.map(function (v) { acc = um(aplica(f, [acc, v], ctx)); return acc; }); }); });
  def("BYROW", function (a, ctx) { var f = lam(a[1]); return mat(a[0]).map(function (l) { return [um(aplica(f, [[l]], ctx))]; }); });
  def("BYCOL", function (a, ctx) { var f = lam(a[1]), M = mat(a[0]); return [M[0].map(function (x, j) { return um(aplica(f, [M.map(function (l) { return [l[j]]; })], ctx)); })]; });
  def("MAKEARRAY", function (a, ctx) { var L = int(um(a[0])), C = int(um(a[1])), f = lam(a[2]), o = []; for (var i = 1; i <= L; i++) { var l = []; for (var j = 1; j <= C; j++) l.push(um(aplica(f, [i, j], ctx))); o.push(l); } return o; });
  def("GROUPBY", function (a, ctx) {
    var K = mat(a[0]), V = mat(a[1]), f = a[2], cab = int(opc(um(a[3]), 0)), tot = a[4] === undefined || a[4] === null ? 1 : int(um(a[4])), ord = a[5] === undefined || a[5] === null ? 1 : int(um(a[5]));
    var ini = cab === 1 || cab === 3 ? 1 : 0, grupos = [], mapa = {};
    for (var i = ini; i < K.length; i++) { var ch = K[i].map(function (x) { return txt(vazioZero(x)).toLowerCase(); }).join("\u0001"); if (!mapa[ch]) { mapa[ch] = { k: K[i].map(vazioZero), v: [] }; grupos.push(mapa[ch]); } mapa[ch].v.push(V[i]); }
    function agr(linhas) { var cols = linhas[0].map(function (x, j) { var col = linhas.map(function (l) { return [l[j]]; }); return um(aplica(lam(f), [col], ctx)); }); return cols; }
    grupos.forEach(function (g) { g.r = agr(g.v); });
    var col = Math.abs(ord); grupos.sort(function (x, y) { var vx = col <= x.k.length ? x.k[col - 1] : x.r[col - 1 - x.k.length], vy = col <= y.k.length ? y.k[col - 1] : y.r[col - 1 - y.k.length]; return compara(vx, vy) * (ord < 0 ? -1 : 1); });
    var out = grupos.map(function (g) { return g.k.concat(g.r); });
    if (tot) { var todas = []; grupos.forEach(function (g) { g.v.forEach(function (l) { todas.push(l); }); }); var t = agr(todas), lt = ["Total"]; while (lt.length < K[0].length) lt.push(""); out.push(lt.concat(t)); }
    if (cab === 3) { var h = K[0].map(vazioZero).concat(V[0].map(vazioZero)); out.unshift(h); }
    return out;
  });

  P.ehErr = ehErr; P.bool = bool;
})(typeof window !== "undefined" ? window : globalThis);
