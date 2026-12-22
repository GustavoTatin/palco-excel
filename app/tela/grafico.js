// PALCO no celular · desenho dos gráficos em SVG (colunas, barras, linhas, pizza, rosca, área, dispersão, cascata, combinação).
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco;
  var CORES = ["#4472C4", "#ED7D31", "#A5A5A5", "#FFC000", "#5B9BD5", "#70AD47", "#264478", "#9E480E", "#636363", "#997300"];
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function num(v) { return P.formata(v, Math.abs(v) >= 1000 ? "#,##0" : Math.abs(v) < 10 && v % 1 ? "0.0" : "General"); }
  function escala(min, max) {
    if (min === max) { max = min + 1; }
    var bruto = (max - min) / 5, mag = Math.pow(10, Math.floor(Math.log10(bruto))), passo = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= bruto; })[0];
    var lo = Math.floor(min / passo) * passo, hi = Math.ceil(max / passo) * passo, t = [];
    for (var v = lo; v <= hi + passo / 2; v += passo) t.push(Math.round(v * 1e9) / 1e9);
    return { lo: lo, hi: hi, t: t };
  }
  P.svgGrafico = function (g, W, H) {
    var S = P.seriesDoGrafico(g), tipo = String(g.tipo || "ColumnClustered"), t = tipo.toLowerCase();
    var cores = function (i) { return (g.cores && g.cores[i]) || CORES[i % CORES.length]; };
    var tit = g.titulo && g.titulo.visivel !== false ? (g.titulo.texto || (S.series.length === 1 && !/pie|doughnut/.test(t) ? S.series[0].nome : "")) : "";
    var o = '<svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" font-family="Segoe UI, Roboto, Arial" font-size="11">';
    o += '<rect x=".5" y=".5" width="' + (W - 1) + '" height="' + (H - 1) + '" fill="#fff" stroke="#BFBFBF"/>';
    var topo = 8; if (tit) { o += '<text x="' + W / 2 + '" y="22" text-anchor="middle" font-size="14" fill="#404040">' + esc(tit) + "</text>"; topo = 32; }
    var leg = g.legenda && g.legenda.visivel !== false && (S.series.length > 1 || /pie|doughnut/.test(t)), base = H - (leg ? 30 : 8);
    var area = { x: 44, y: topo, w: W - 56, h: base - topo - 22 };
    if (/pie|doughnut/.test(t)) {
      var s0 = S.series[0] || { v: [] }, tot = s0.v.reduce(function (a, b) { return a + Math.max(0, b); }, 0) || 1, cx = W / 2, cy = topo + (base - topo) / 2, r = Math.max(10, Math.min(W, base - topo) / 2 - 10), ang = -Math.PI / 2;
      s0.v.forEach(function (v, i) { var a2 = ang + Math.max(0, v) / tot * Math.PI * 2, gr = a2 - ang > Math.PI ? 1 : 0;
        o += '<path d="M' + cx + "," + cy + " L" + (cx + r * Math.cos(ang)) + "," + (cy + r * Math.sin(ang)) + " A" + r + "," + r + " 0 " + gr + " 1 " + (cx + r * Math.cos(a2)) + "," + (cy + r * Math.sin(a2)) + ' Z" fill="' + cores(i) + '" stroke="#fff"/>';
        if (g.rotulos || (g.rotSerie && g.rotSerie[0])) { var m = (ang + a2) / 2, lx = cx + r * .62 * Math.cos(m), ly = cy + r * .62 * Math.sin(m); var txt = g.dl && g.dl.showPercentage ? Math.round(v / tot * 100) + "%" : num(v); o += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" fill="#fff" font-weight="700">' + esc(txt) + "</text>"; }
        ang = a2; });
      if (/doughnut/.test(t)) o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .5 + '" fill="#fff"/>';
      if (leg) o += legenda(S.cat.map(function (c, i) { return { nome: c, cor: cores(i) }; }), W, H);
      return o + "</svg>";
    }
    var barra = /^bar/.test(t), disp = /xyscatter|scatter|bubble/.test(t), linha = /line/.test(t), areaT = /^area/.test(t), empil = /stacked/.test(t), cem = /100/.test(t), cascata = /waterfall/.test(t);
    var todos = []; S.series.forEach(function (s) { s.v.forEach(function (v) { todos.push(v); }); });
    if (empil) { todos = S.cat.map(function (c, i) { return S.series.reduce(function (a, s) { return a + Math.max(0, s.v[i] || 0); }, 0); }); if (cem) todos = [0, 1]; }
    if (cascata && S.series[0]) { var acc = 0, cum = [0]; S.series[0].v.forEach(function (v) { acc += v; cum.push(acc); }); todos = cum; }
    var eV = g.eixo && g.eixo.valor || {}, mn = eV.minimum != null ? eV.minimum : Math.min(0, Math.min.apply(null, todos.concat([0]))), mx = eV.maximum != null ? eV.maximum : Math.max.apply(null, todos.concat([0]));
    var E = escala(mn, mx); if (eV.minimum != null) E.lo = eV.minimum; if (eV.maximum != null) E.hi = eV.maximum;
    function vy(v) { return area.y + area.h - (v - E.lo) / (E.hi - E.lo) * area.h; }
    function vx(v) { return area.x + (v - E.lo) / (E.hi - E.lo) * area.w; }
    // grade e eixo de valores
    E.t.forEach(function (v) { if (v < E.lo - 1e-9 || v > E.hi + 1e-9) return; if (barra) { var x = vx(v); o += '<line x1="' + x + '" x2="' + x + '" y1="' + area.y + '" y2="' + (area.y + area.h) + '" stroke="#E5E5E5"/><text x="' + x + '" y="' + (area.y + area.h + 14) + '" text-anchor="middle" fill="#595959">' + esc(cem ? Math.round(v * 100) + "%" : num(v)) + "</text>"; }
      else { var y = vy(v); o += '<line x1="' + area.x + '" x2="' + (area.x + area.w) + '" y1="' + y + '" y2="' + y + '" stroke="#E5E5E5"/><text x="' + (area.x - 4) + '" y="' + (y + 4) + '" text-anchor="end" fill="#595959">' + esc(cem ? Math.round(v * 100) + "%" : num(v)) + "</text>"; } });
    var n = Math.max(1, S.cat.length), banda = (barra ? area.h : area.w) / n, ns = Math.max(1, S.series.length);
    if (disp) {
      var xs = S.cat.map(function (c) { return parseFloat(String(c).replace(",", ".")); }), ok = xs.every(function (x) { return !isNaN(x); });
      if (!ok) xs = S.cat.map(function (c, i) { return i + 1; });
      var EX = escala(Math.min.apply(null, xs), Math.max.apply(null, xs));
      function px(v) { return area.x + (v - EX.lo) / (EX.hi - EX.lo) * area.w; }
      EX.t.forEach(function (v) { o += '<text x="' + px(v) + '" y="' + (area.y + area.h + 14) + '" text-anchor="middle" fill="#595959">' + esc(num(v)) + "</text>"; });
      S.series.forEach(function (s, k) { s.v.forEach(function (v, i) { o += '<circle cx="' + px(xs[i]) + '" cy="' + vy(v) + '" r="4" fill="' + cores(k) + '"/>'; }); });
      if (g.tendencia && S.series[0]) { var pts = S.series[0].v.map(function (v, i) { return [xs[i], v]; }), m = pts.length, sx = 0, sy = 0, sxy = 0, sxx = 0; pts.forEach(function (p) { sx += p[0]; sy += p[1]; sxy += p[0] * p[1]; sxx += p[0] * p[0]; }); var b = (m * sxy - sx * sy) / (m * sxx - sx * sx || 1), a = (sy - b * sx) / m; o += '<line x1="' + px(EX.lo) + '" y1="' + vy(a + b * EX.lo) + '" x2="' + px(EX.hi) + '" y2="' + vy(a + b * EX.hi) + '" stroke="#555" stroke-dasharray="4 3"/>'; }
    } else {
      // categorias
      S.cat.forEach(function (c, i) { if (barra) o += '<text x="' + (area.x - 4) + '" y="' + (area.y + banda * (i + .5) + 4) + '" text-anchor="end" fill="#595959">' + esc(String(c).slice(0, 12)) + "</text>"; else if (n <= 24 || i % Math.ceil(n / 12) === 0) o += '<text x="' + (area.x + banda * (i + .5)) + '" y="' + (area.y + area.h + 14) + '" text-anchor="middle" fill="#595959">' + esc(String(c).slice(0, Math.max(3, Math.floor(banda / 6)))) + "</text>"; });
      var base0 = barra ? vx(Math.max(E.lo, Math.min(0, E.hi))) : vy(Math.max(E.lo, Math.min(0, E.hi)));
      if (cascata && S.series[0]) { var ac = 0; S.series[0].v.forEach(function (v, i) { var y1 = vy(ac), y2 = vy(ac + v), x = area.x + banda * i + banda * .15; o += '<rect x="' + x + '" y="' + Math.min(y1, y2) + '" width="' + banda * .7 + '" height="' + Math.max(1, Math.abs(y2 - y1)) + '" fill="' + (v >= 0 ? "#5B9BD5" : "#ED7D31") + '"/>'; ac += v; }); }
      else if (linha || areaT) {
        S.series.forEach(function (s, k) { var pts = s.v.map(function (v, i) { return [area.x + banda * (i + .5), vy(v)]; }); var d = pts.map(function (p, i) { return (i ? "L" : "M") + p[0] + "," + p[1]; }).join(" ");
          if (areaT) o += '<path d="' + d + " L" + pts[pts.length - 1][0] + "," + base0 + " L" + pts[0][0] + "," + base0 + ' Z" fill="' + cores(k) + '" opacity=".75"/>';
          else o += '<path d="' + d + '" fill="none" stroke="' + cores(k) + '" stroke-width="2.5"/>' + (/markers/.test(t) ? pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="' + cores(k) + '"/>'; }).join("") : "");
          if (g.rotulos || (g.rotSerie && g.rotSerie[k])) pts.forEach(function (p, i) { o += '<text x="' + p[0] + '" y="' + (p[1] - 6) + '" text-anchor="middle" fill="#404040">' + esc(num(s.v[i])) + "</text>"; }); });
      } else {
        var acum = S.cat.map(function () { return 0; }), totCat = S.cat.map(function (c, i) { return S.series.reduce(function (a, s) { return a + Math.max(0, s.v[i] || 0); }, 0) || 1; });
        S.series.forEach(function (s, k) {
          var tipoS = String((g.tipoSerie && g.tipoSerie[k]) || tipo).toLowerCase();
          if (/line/.test(tipoS) && !/line/.test(t)) { var pts2 = s.v.map(function (v, i) { return [area.x + banda * (i + .5), vy(v)]; }); o += '<path d="' + pts2.map(function (p, i) { return (i ? "L" : "M") + p[0] + "," + p[1]; }).join(" ") + '" fill="none" stroke="' + cores(k) + '" stroke-width="2.5"/>'; return; }
          s.v.forEach(function (v, i) {
            var val = cem ? (v || 0) / totCat[i] : v || 0, larg = empil ? banda * .62 : banda * .78 / ns, off = empil ? banda * .19 : banda * .11 + larg * k;
            var a0 = empil ? acum[i] : 0, a1 = a0 + val; if (empil) acum[i] = a1;
            if (barra) { var x1 = vx(empil ? a0 : Math.min(0, val)), x2 = vx(empil ? a1 : Math.max(0, val)); o += '<rect x="' + Math.min(x1, x2) + '" y="' + (area.y + banda * i + off) + '" width="' + Math.max(1, Math.abs(x2 - x1)) + '" height="' + larg + '" fill="' + cores(k) + '"/>';
              if (g.rotulos || (g.rotSerie && g.rotSerie[k])) o += '<text x="' + (Math.max(x1, x2) + 3) + '" y="' + (area.y + banda * i + off + larg / 2 + 4) + '" fill="#404040">' + esc(num(v)) + "</text>"; }
            else { var y1 = vy(empil ? a0 : Math.min(0, val)), y2 = vy(empil ? a1 : Math.max(0, val)); o += '<rect x="' + (area.x + banda * i + off) + '" y="' + Math.min(y1, y2) + '" width="' + larg + '" height="' + Math.max(1, Math.abs(y2 - y1)) + '" fill="' + cores(k) + '"/>';
              if (g.rotulos || (g.rotSerie && g.rotSerie[k])) o += '<text x="' + (area.x + banda * i + off + larg / 2) + '" y="' + (Math.min(y1, y2) - 3) + '" text-anchor="middle" fill="#404040">' + esc(num(v)) + "</text>"; }
          });
        });
      }
    }
    o += '<line x1="' + area.x + '" x2="' + (area.x + area.w) + '" y1="' + (area.y + area.h) + '" y2="' + (area.y + area.h) + '" stroke="#BFBFBF"/>';
    if (eV.titulo) o += '<text transform="translate(12,' + (area.y + area.h / 2) + ') rotate(-90)" text-anchor="middle" fill="#595959">' + esc(eV.titulo) + "</text>";
    var eC = g.eixo && g.eixo.cat || {}; if (eC.titulo) o += '<text x="' + (area.x + area.w / 2) + '" y="' + (base + (leg ? 2 : -2)) + '" text-anchor="middle" fill="#595959">' + esc(eC.titulo) + "</text>";
    if (leg) o += legenda(S.series.map(function (s, i) { return { nome: s.nome, cor: cores(i) }; }), W, H);
    return o + "</svg>";
  };
  function legenda(L, W, H) {
    var x = 0, itens = L.map(function (l) { var w = 16 + Math.min(14, String(l.nome).length) * 6.2 + 10; var o = { l: l, w: w }; x += w; return o; }), ini = Math.max(6, (W - x) / 2), o = "";
    itens.forEach(function (it) { o += '<rect x="' + ini + '" y="' + (H - 20) + '" width="9" height="9" fill="' + it.l.cor + '"/><text x="' + (ini + 13) + '" y="' + (H - 12) + '" fill="#595959">' + esc(String(it.l.nome).slice(0, 14)) + "</text>"; ini += it.w; });
    return o;
  }
})(window);
