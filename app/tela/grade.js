// PALCO no celular · a grade da planilha: desenho em canvas, rolagem nativa (com inércia do Android),
// seleção por toque, alças de seleção e de preenchimento, edição na célula e modo de apontar referências.
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco;
  var CAB_H = 24, CAB_W = 42, FONTE = '"Segoe UI", Roboto, "Noto Sans", Arial, sans-serif';
  var VERDE = "#107C41", SEL_FUNDO = "rgba(16,124,65,.10)";
  var CORES_REF = ["#2F6FD6", "#C0392B", "#7D3C98", "#1E8449", "#B9770E", "#117A8B", "#A93226"];

  function Grade(raiz, pasta, op) {
    var self = this; this.pasta = pasta; this.op = op || {};
    this.raiz = raiz; this.zoom = 1; this.editando = null; this.apontar = null; this.copiado = null;
    raiz.innerHTML =
      '<div class="pl-barra"><input class="pl-nome" aria-label="Caixa de Nome" autocomplete="off" spellcheck="false"><button class="pl-fx" aria-label="Inserir função">ƒx</button>' +
      '<input class="pl-form" aria-label="Barra de fórmulas" autocomplete="off" autocapitalize="off" spellcheck="false"></div>' +
      '<div class="pl-area"><div class="pl-rola"><div class="pl-espaco"></div></div><canvas class="pl-tela"></canvas><div class="pl-sobre"></div>' +
      '<input class="pl-ed" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Editar célula"></div>' +
      '<div class="pl-auto" hidden></div>' +
      '<div class="pl-status"></div>' +
      '<div class="pl-abas"><button class="pl-nova" aria-label="Nova aba">＋</button><div class="pl-guias"></div></div>';
    this.el = {
      nome: raiz.querySelector(".pl-nome"), fx: raiz.querySelector(".pl-fx"), form: raiz.querySelector(".pl-form"), area: raiz.querySelector(".pl-area"),
      rola: raiz.querySelector(".pl-rola"), esp: raiz.querySelector(".pl-espaco"), tela: raiz.querySelector(".pl-tela"), sobre: raiz.querySelector(".pl-sobre"),
      ed: raiz.querySelector(".pl-ed"), auto: raiz.querySelector(".pl-auto"), status: raiz.querySelector(".pl-status"), guias: raiz.querySelector(".pl-guias"), nova: raiz.querySelector(".pl-nova")
    };
    this.ctx = this.el.tela.getContext("2d");
    this.medida = document.createElement("canvas").getContext("2d");
    var pend = false;
    this.desenhaLogo = function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; self.desenha(); }); };
    pasta.ouvintes.push(function (o) { if (o === "abas" || o === "ativa" || o === "tudo") self.guias(); self.desenhaLogo(); if (o === "sel" && !self.editando) self.seguir(); });
    this.el.rola.addEventListener("scroll", function () { self.desenhaLogo(); self.posEditor(); }, { passive: true });
    new ResizeObserver(function () { self.tamanho(); }).observe(this.el.area);
    this.ligaToque(); this.ligaTeclado(); this.ligaBarra();
    this.guias(); this.tamanho();
  }
  P.Grade = Grade;
  var GP = Grade.prototype;
  GP.aba = function () { return this.pasta.ativa; };

  // ------------------------------------------------------------------ medidas
  GP.tamanho = function () {
    var a = this.el.area, w = a.clientWidth, h = a.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.W = w; this.H = h; this.dpr = dpr;
    this.el.tela.width = Math.round(w * dpr); this.el.tela.height = Math.round(h * dpr);
    this.el.tela.style.width = w + "px"; this.el.tela.style.height = h + "px";
    this.extensao(); this.desenha();
  };
  GP.extensao = function () {
    var a = this.aba(), u = a.usado(true), z = this.zoom;
    var lin = Math.max(u.r2 + 60, a.sel.ar + 30, 100), col = Math.max(u.c2 + 12, a.sel.ac + 8, 26);
    (a.graficos || []).forEach(function (g) { lin = Math.max(lin, Math.ceil((g.top + g.height) / 15) + 20); });
    lin = Math.min(lin, P.MAXR); col = Math.min(col, P.MAXC);
    this.nl = lin; this.nc = col;
    this.el.esp.style.width = Math.ceil(CAB_W + xCol(a, col, z)) + "px"; this.el.esp.style.height = Math.ceil(CAB_H + yLin(a, lin, z)) + "px";
  };
  // posição acumulada sem percorrer linha por linha (tamanho padrão + exceções)
  function yLin(a, r, z) { var d = a.alturaPadrao, y = r * d, k; for (k in a.alt) { if (+k < r && !a.linOculta[k]) y += a.alt[k] - d; } for (k in a.linOculta) { if (+k < r && a.linOculta[k]) y -= d; } return y * z; }
  function xCol(a, c, z) { var d = a.larguraPadrao, x = c * d, k; for (k in a.larg) { if (+k < c && !a.colOculta[k]) x += a.larg[k] - d; } for (k in a.colOculta) { if (+k < c && a.colOculta[k]) x -= d; } return x * z; }
  // índice cuja faixa contém a posição p (busca binária)
  function indiceEm(f, p, max) { var lo = 0, hi = max; while (lo < hi) { var m = (lo + hi + 1) >> 1; if (f(m) <= p) lo = m; else hi = m - 1; } return lo; }
  GP.xDe = function (c) { return xCol(this.aba(), c, this.zoom); };
  GP.yDe = function (r) { return yLin(this.aba(), r, this.zoom); };
  // posição na tela (com congelamento)
  GP.telaX = function (c) { var a = this.aba(), fc = a.congela.c, x = this.xDe(c); if (c < fc) return CAB_W + x; return CAB_W + x - this.el.rola.scrollLeft; };
  GP.telaY = function (r) { var a = this.aba(), fl = a.congela.l, y = this.yDe(r); if (r < fl) return CAB_H + y; return CAB_H + y - this.el.rola.scrollTop; };
  // célula sob o ponto (coordenadas da área)
  GP.celEm = function (px, py) {
    var a = this.aba(), z = this.zoom, fl = a.congela.l, fc = a.congela.c;
    var xf = this.xDe(fc), yf = this.yDe(fl), x = px - CAB_W, y = py - CAB_H;
    var xs = x < xf ? x : x + this.el.rola.scrollLeft, ys = y < yf ? y : y + this.el.rola.scrollTop;
    var c = indiceEm(function (i) { return xCol(a, i, z); }, Math.max(0, xs), P.MAXC - 1), r = indiceEm(function (i) { return yLin(a, i, z); }, Math.max(0, ys), P.MAXR - 1);
    return { r: r, c: c, cab: px < CAB_W ? "lin" : py < CAB_H ? "col" : null };
  };

  // ------------------------------------------------------------------ desenho
  GP.desenha = function () {
    var a = this.aba(); if (!a) return;
    this.pasta.garante();
    var ctx = this.ctx, dpr = this.dpr, W = this.W, H = this.H, z = this.zoom;
    if (!W || !H) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
    var sl = this.el.rola.scrollLeft, st = this.el.rola.scrollTop, fl = a.congela.l, fc = a.congela.c;
    var xf = this.xDe(fc), yf = this.yDe(fl);
    // faixas: [r ini, r fim, deslocamento y] e [c ini, c fim, deslocamento x]
    var linhas = this.visiveis("lin", fl, st, H - CAB_H - yf), colunas = this.visiveis("col", fc, sl, W - CAB_W - xf);
    var LZ = [], CZ = [];
    for (var r = 0; r < fl; r++) LZ.push({ i: r, y: CAB_H + this.yDe(r), h: a.altura(r) * z });
    linhas.forEach(function (r) { LZ.push({ i: r, y: CAB_H + yLin(a, r, z) - st, h: a.altura(r) * z }); });
    for (var c = 0; c < fc; c++) CZ.push({ i: c, x: CAB_W + this.xDe(c), w: a.largura(c) * z });
    colunas.forEach(function (c) { CZ.push({ i: c, x: CAB_W + xCol(a, c, z) - sl, w: a.largura(c) * z }); });
    this._LZ = LZ; this._CZ = CZ;
    var self = this;
    // quatro quadrantes: rolável, colunas congeladas, linhas congeladas, canto
    function quadrante(Lq, Cq, cx, cy, cw, ch) { ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.clip(); self.celulas(a, Lq, Cq); ctx.restore(); }
    var Lf = LZ.filter(function (l) { return l.i < fl; }), Ls = LZ.filter(function (l) { return l.i >= fl; }), Cf = CZ.filter(function (q) { return q.i < fc; }), Cs = CZ.filter(function (q) { return q.i >= fc; });
    quadrante(Ls, Cs, CAB_W + xf, CAB_H + yf, W, H);
    if (fc) quadrante(Ls, Cf, CAB_W, CAB_H + yf, xf, H);
    if (fl) quadrante(Lf, Cs, CAB_W + xf, CAB_H, W, yf);
    if (fl && fc) quadrante(Lf, Cf, CAB_W, CAB_H, xf, yf);
    // objetos (gráficos e caixas) por cima
    this.objetos(a, sl, st);
    // seleção
    ctx.save(); ctx.beginPath(); ctx.rect(CAB_W, CAB_H, W, H); ctx.clip();
    this.selecao(a);
    ctx.restore();
    // linhas do congelamento
    ctx.strokeStyle = "#7F7F7F"; ctx.lineWidth = 1;
    if (fl) { ctx.beginPath(); ctx.moveTo(0, CAB_H + yf + .5); ctx.lineTo(W, CAB_H + yf + .5); ctx.stroke(); }
    if (fc) { ctx.beginPath(); ctx.moveTo(CAB_W + xf + .5, 0); ctx.lineTo(CAB_W + xf + .5, H); ctx.stroke(); }
    if (a.cabecalhos !== false) this.cabecalhos(a, LZ, CZ);
    this.barraStatus(); this.barraFormula();
    this.alcas();
  };
  GP.visiveis = function (eixo, ini, rol, espaco) {
    var a = this.aba(), z = this.zoom, lin = eixo === "lin", max = lin ? P.MAXR : P.MAXC;
    var pos = lin ? function (i) { return yLin(a, i, z); } : function (i) { return xCol(a, i, z); }, tam = lin ? function (i) { return a.altura(i) * z; } : function (i) { return a.largura(i) * z; };
    var base = pos(ini), i = Math.max(ini, indiceEm(pos, base + rol, max - 1)), o = [], p = pos(i) - base;
    while (i < max && p < rol + espaco + 2) { o.push(i); p += tam(i); i++; if (o.length > 400) break; }
    return o;
  };
  function fonteDe(f, z) { return (f.ital ? "italic " : "") + (f.neg ? "700 " : "400 ") + Math.round((f.tam || 11) * 1.333 * z) + "px " + (f.fonte && !/calibri/i.test(f.fonte) ? '"' + f.fonte + '", ' : "") + FONTE; }
  GP.celulas = function (a, LZ, CZ) {
    var ctx = this.ctx, z = this.zoom, self = this, pasta = this.pasta;
    var tabs = pasta.tabelas.filter(function (t) { return t.aba === a; });
    // fundo, grade e bordas
    LZ.forEach(function (L) {
      if (!L.h) return;
      CZ.forEach(function (C) {
        if (!C.w) return;
        var r = L.i, c = C.i, x = C.x, y = L.y, w = C.w, h = L.h;
        var m = a.mesclaEm(r, c);
        if (m && (m.r1 !== r || m.c1 !== c)) return;
        if (m) { w = 0; for (var j = m.c1; j <= m.c2; j++) w += a.largura(j) * z; h = 0; for (var i = m.r1; i <= m.r2; i++) h += a.altura(i) * z; }
        var f = a.fmt(r, c), cf = a.cfs.length ? a.cfDe(r, c) : null, fundo = f.fill || null;
        var t = tabs.length ? tabelaEm(tabs, r, c) : null;
        if (t && !fundo) fundo = estiloTabela(t, r, c);
        if (cf && cf.fill) fundo = cf.fill;
        if (fundo) { ctx.fillStyle = fundo; ctx.fillRect(x, y, w, h); }
        if (cf && cf.barra) { var p = Math.max(0, Math.min(1, cf.barra.pct)); var g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, cf.barra.cor); g.addColorStop(1, "#FFFFFF"); ctx.fillStyle = g; ctx.fillRect(x + 2, y + 3, Math.max(0, (w - 4) * p), h - 6); }
        if (a.grade && !fundo) { ctx.strokeStyle = "#E1E1E1"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + w - .5, y); ctx.lineTo(x + w - .5, y + h); ctx.moveTo(x, y + h - .5); ctx.lineTo(x + w, y + h - .5); ctx.stroke(); }
        else if (a.grade && fundo) { ctx.strokeStyle = "rgba(0,0,0,.08)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + w - .5, y); ctx.lineTo(x + w - .5, y + h); ctx.moveTo(x, y + h - .5); ctx.lineTo(x + w, y + h - .5); ctx.stroke(); }
      });
    });
    // texto (com transbordo para a direita quando o vizinho está vazio)
    LZ.forEach(function (L) {
      if (!L.h) return;
      CZ.forEach(function (C, ci) {
        if (!C.w) return;
        var r = L.i, c = C.i, m = a.mesclaEm(r, c);
        if (m && (m.r1 !== r || m.c1 !== c)) return;
        var v = a.valor(r, c); if (v === null || v === "") return;
        var x = C.x, y = L.y, w = C.w, h = L.h;
        if (m) { w = 0; for (var j = m.c1; j <= m.c2; j++) w += a.largura(j) * z; h = 0; for (var i = m.r1; i <= m.r2; i++) h += a.altura(i) * z; }
        var f = a.fmt(r, c), cf = a.cfs.length ? a.cfDe(r, c) : null, txt = a.texto(r, c), nf = a.formato(r, c);
        if (self.mostraFormulas) { var xf = a.cel(r, c); if (xf && xf.f) { txt = P.enParaPt(xf.f); v = txt; cf = null; } }
        if (cf && cf.icone) { ctx.fillStyle = cf.corIcone; ctx.font = Math.round(12 * z) + "px " + FONTE; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(cf.icone, x + 3, y + h / 2); x += 14 * z; w -= 14 * z; }
        ctx.font = fonteDe(Object.assign({}, f, cf && cf.neg ? { neg: true } : {}), z);
        var cor = (cf && cf.cor) || P.corDoFormato(v, nf) || f.cor || "#000000";
        var t = tabs.length ? tabelaEm(tabs, r, c) : null; if (t && r === t.r1 && !f.cor) cor = "#FFFFFF";
        if (f.link && !f.cor) cor = "#0563C1";
        ctx.fillStyle = cor;
        var ha = f.ha || "General", num = typeof v === "number", alin = ha === "Center" || ha === "CenterAcrossSelection" ? "center" : ha === "Right" ? "right" : ha === "Left" ? "left" : num ? "right" : typeof v === "boolean" || (v && v.e) ? "center" : "left";
        var larg = ctx.measureText(txt).width, pad = 3 * z + (f.recuo || 0) * 9 * z;
        if (num && larg > w - 4 && !/^General$/i.test(nf) && !f.quebra) { txt = "#".repeat(Math.max(1, Math.floor((w - 4) / (7 * z)))); larg = ctx.measureText(txt).width; }
        if (num && larg > w - 4 && /^General$/i.test(nf)) { var dig = Math.max(1, Math.floor((w - 6) / (7.4 * z))); var s2 = P.geral(v); if (s2.length > dig) { txt = s2.indexOf(",") > 0 && s2.indexOf(",") < dig ? s2.slice(0, dig) : "#".repeat(dig); larg = ctx.measureText(txt).width; } }
        var limite = w;
        if (!num && alin === "left" && larg > w - pad && !f.quebra && !m) { for (var k = ci + 1; k < CZ.length; k++) { var nc = CZ[k].i; if (a.vazia(r, nc) && !a.mesclaEm(r, nc)) limite += CZ[k].w; else break; if (limite > larg + pad * 2) break; } }
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, limite, h); ctx.clip();
        var va = f.va || "Bottom", ty;
        if (f.quebra) { var linhasT = quebra(ctx, txt, w - pad * 2), lh = Math.round((f.tam || 11) * 1.333 * z * 1.2); var tot = linhasT.length * lh; var y0 = va === "Top" ? y + 2 : va === "Center" ? y + (h - tot) / 2 : y + h - tot - 2;
          ctx.textBaseline = "top"; ctx.textAlign = alin; linhasT.forEach(function (ln, i) { ctx.fillText(ln, alin === "center" ? x + w / 2 : alin === "right" ? x + w - pad : x + pad, y0 + i * lh); }); }
        else {
          ctx.textBaseline = "middle"; ty = va === "Top" ? y + 8 * z : va === "Center" ? y + h / 2 : y + h - 8 * z;
          if (h < 22 * z) ty = y + h / 2 + 1;
          ctx.textAlign = alin;
          var tx = alin === "center" ? x + w / 2 : alin === "right" ? x + w - pad : x + pad;
          ctx.fillText(txt, tx, ty);
          if (f.sub && f.sub !== "None") { var lx = alin === "center" ? tx - larg / 2 : alin === "right" ? tx - larg : tx; ctx.fillRect(lx, ty + 7 * z, larg, Math.max(1, z)); }
          if (f.tach) { var lx2 = alin === "center" ? tx - larg / 2 : alin === "right" ? tx - larg : tx; ctx.fillRect(lx2, ty, larg, Math.max(1, z)); }
        }
        ctx.restore();
      });
    });
    // bordas desenhadas por cima do texto
    LZ.forEach(function (L) { CZ.forEach(function (C) { var b = a.fmt(L.i, C.i).bordas; if (!b) return; var x = C.x, y = L.y, w = C.w, h = L.h;
      [["cima", x, y, x + w, y], ["baixo", x, y + h, x + w, y + h], ["esq", x, y, x, y + h], ["dir", x + w, y, x + w, y + h]].forEach(function (s) { var q = b[s[0]]; if (!q || !q.style || q.style === "None") return;
        ctx.strokeStyle = q.color || "#000"; ctx.lineWidth = q.weight === "Thick" ? 3 : q.weight === "Medium" ? 2 : 1; ctx.setLineDash(q.style === "Dash" ? [4, 3] : q.style === "Dot" ? [1, 2] : []); ctx.beginPath(); ctx.moveTo(s[1] + .5, s[2] + .5); ctx.lineTo(s[3] + .5, s[4] + .5); ctx.stroke(); ctx.setLineDash([]);
        if (q.style === "Double") { ctx.beginPath(); ctx.moveTo(s[1] + 2.5, s[2] + 2.5); ctx.lineTo(s[3] + 2.5, s[4] + 2.5); ctx.stroke(); } }); }); });
    // comentário (canto roxo) e nota (canto vermelho), como no Excel
    LZ.forEach(function (L) { CZ.forEach(function (C) { var x = a.cel(L.i, C.i); if (!x || !(x.com || x.nota)) return; var e = x.nota && !x.com ? 7 : 8; ctx.fillStyle = x.com ? "#7B3FC4" : "#D21F1F"; ctx.beginPath(); ctx.moveTo(C.x + C.w - e, L.y); ctx.lineTo(C.x + C.w, L.y); ctx.lineTo(C.x + C.w, L.y + e); ctx.closePath(); ctx.fill(); }); });
    // botões de filtro e de lista
    var F = a.filtro;
    if (F) LZ.forEach(function (L) { if (L.i !== F.r1) return; CZ.forEach(function (C) { if (C.i < F.c1 || C.i > F.c2) return; botaoFiltro(ctx, C.x + C.w - 18 * z, L.y + 2, 16 * z, L.h - 4, !!F.crit[C.i]); }); });
    tabs.forEach(function (t) { if (!t.filtro) return; LZ.forEach(function (L) { if (L.i !== t.r1) return; CZ.forEach(function (C) { if (C.i < t.c1 || C.i > t.c2) return; botaoFiltro(ctx, C.x + C.w - 18 * z, L.y + 2, 16 * z, L.h - 4, false); }); }); });
  };
  function botaoFiltro(ctx, x, y, w, h, ativo) { ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#A6A6A6"; ctx.lineWidth = 1; ctx.fillRect(x, y, w, h); ctx.strokeRect(x + .5, y + .5, w - 1, h - 1); ctx.fillStyle = "#444"; ctx.beginPath(); var cx = x + w / 2, cy = y + h / 2; ctx.moveTo(cx - 4, cy - 2); ctx.lineTo(cx + 4, cy - 2); ctx.lineTo(cx, cy + 3); ctx.fill(); if (ativo) { ctx.fillStyle = VERDE; ctx.fillRect(x + 2, y + h - 4, w - 4, 2); } }
  function tabelaEm(tabs, r, c) { for (var i = 0; i < tabs.length; i++) { var t = tabs[i]; if (r >= t.r1 && r <= t.r2 && c >= t.c1 && c <= t.c2) return t; } return null; }
  function estiloTabela(t, r, c) {
    var m = /(Light|Medium|Dark)(\d+)/.exec(t.estilo || "TableStyleMedium2") || [0, "Medium", "2"], paleta = ["#4472C4", "#ED7D31", "#A5A5A5", "#FFC000", "#5B9BD5", "#70AD47"];
    var cor = paleta[(+m[2] - 1) % 6] || "#4472C4";
    if (r === t.r1) return cor;
    if (t.totais && r === t.r2) return "#D9E1F2";
    return t.listras && (r - t.r1) % 2 === 1 ? clara(cor) : null;
  }
  function clara(h) { var n = parseInt(h.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; function l(x) { return Math.round(x + (255 - x) * 0.8); } return "rgb(" + l(r) + "," + l(g) + "," + l(b) + ")"; }
  function quebra(ctx, t, w) { var o = []; String(t).split("\n").forEach(function (par) { var ps = par.split(" "), l = ""; ps.forEach(function (p) { var tst = l ? l + " " + p : p; if (ctx.measureText(tst).width > w && l) { o.push(l); l = p; } else l = tst; }); o.push(l); }); return o; }

  GP.cabecalhos = function (a, LZ, CZ) {
    var ctx = this.ctx, W = this.W, H = this.H, s = a.sel, z = this.zoom;
    ctx.fillStyle = "#F3F3F3"; ctx.fillRect(0, 0, W, CAB_H); ctx.fillRect(0, 0, CAB_W, H);
    ctx.font = "400 " + Math.round(12 * Math.max(.85, Math.min(z, 1.2))) + "px " + FONTE; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var todaCol = s.r1 === 0 && s.r2 >= P.MAXR - 1, todaLin = s.c1 === 0 && s.c2 >= P.MAXC - 1;
    CZ.forEach(function (C) { if (!C.w) return; var na = C.i >= s.c1 && C.i <= s.c2; if (na) { ctx.fillStyle = todaCol ? VERDE : "#D2D2D2"; ctx.fillRect(C.x, 0, C.w, CAB_H); }
      ctx.fillStyle = na ? (todaCol ? "#FFFFFF" : VERDE) : "#444"; ctx.fillText(P.colLetra(C.i + 1), C.x + C.w / 2, CAB_H / 2 + 1);
      ctx.fillStyle = "#D4D4D4"; ctx.fillRect(C.x + C.w - 1, 4, 1, CAB_H - 8); if (na) { ctx.fillStyle = VERDE; ctx.fillRect(C.x, CAB_H - 2, C.w, 2); } });
    LZ.forEach(function (L) { if (!L.h) return; var na = L.i >= s.r1 && L.i <= s.r2; if (na) { ctx.fillStyle = todaLin ? VERDE : "#D2D2D2"; ctx.fillRect(0, L.y, CAB_W, L.h); }
      ctx.fillStyle = na ? (todaLin ? "#FFFFFF" : VERDE) : "#444"; ctx.fillText(String(L.i + 1), CAB_W / 2, L.y + L.h / 2 + 1);
      ctx.fillStyle = "#D4D4D4"; ctx.fillRect(4, L.y + L.h - 1, CAB_W - 8, 1); if (na) { ctx.fillStyle = VERDE; ctx.fillRect(CAB_W - 2, L.y, 2, L.h); } });
    // linhas/colunas ocultas: marca dupla
    ctx.fillStyle = "#9A9A9A";
    CZ.forEach(function (C) { if (a.colOculta[C.i + 1]) ctx.fillRect(C.x + C.w - 2, 2, 3, CAB_H - 4); });
    LZ.forEach(function (L) { if (a.linOculta[L.i + 1]) ctx.fillRect(2, L.y + L.h - 2, CAB_W - 4, 3); });
    ctx.fillStyle = "#E6E6E6"; ctx.fillRect(0, 0, CAB_W, CAB_H); ctx.fillStyle = "#B0B0B0"; ctx.beginPath(); ctx.moveTo(CAB_W - 4, CAB_H - 4); ctx.lineTo(CAB_W - 14, CAB_H - 4); ctx.lineTo(CAB_W - 4, CAB_H - 14); ctx.fill();
    ctx.fillStyle = "#C8C8C8"; ctx.fillRect(0, CAB_H - 1, W, 1); ctx.fillRect(CAB_W - 1, 0, 1, H);
  };
  // retângulo de um intervalo na tela
  GP.retangulo = function (r1, c1, r2, c2) {
    var a = this.aba(), z = this.zoom;
    var x1 = this.telaX(c1), y1 = this.telaY(r1), x2 = this.telaX(c2) + a.largura(c2) * z, y2 = this.telaY(r2) + a.altura(r2) * z;
    if (r2 >= P.MAXR - 1) y2 = this.H + 10; if (c2 >= P.MAXC - 1) x2 = this.W + 10;
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  };
  GP.selecao = function (a) {
    var ctx = this.ctx, s = a.sel, R = this.retangulo(s.r1, s.c1, Math.min(s.r2, this.nl + 2000), Math.min(s.c2, this.nc + 200));
    var m = a.mesclaEm(s.ar, s.ac), A = m ? this.retangulo(m.r1, m.c1, m.r2, m.c2) : this.retangulo(s.ar, s.ac, s.ar, s.ac);
    // referências coloridas enquanto edita uma fórmula
    if (this.editando && this.refsCor) this.refsCor.forEach(function (q) { ctx.strokeStyle = q.cor; ctx.lineWidth = 2; ctx.fillStyle = q.cor + "22"; ctx.fillRect(q.x, q.y, q.w, q.h); ctx.strokeRect(q.x + 1, q.y + 1, q.w - 2, q.h - 2); });
    // despejo da célula ativa (borda azul tracejada)
    var d = a.despAnc.get(P.chave(s.ar, s.ac)); if (d) { var Dr = this.retangulo(s.ar, s.ac, s.ar + d[0] - 1, s.ac + d[1] - 1); ctx.strokeStyle = "#4A90E2"; ctx.lineWidth = 1; ctx.setLineDash([3, 2]); ctx.strokeRect(Dr.x + .5, Dr.y + .5, Dr.w - 1, Dr.h - 1); ctx.setLineDash([]); }
    if (s.mais) s.mais.forEach(function (q) { var Q = this.retangulo(q.r1, q.c1, Math.min(q.r2, this.nl + 2000), Math.min(q.c2, this.nc + 200)); ctx.fillStyle = SEL_FUNDO; ctx.fillRect(Q.x, Q.y, Q.w, Q.h); ctx.strokeStyle = VERDE; ctx.lineWidth = 1; ctx.strokeRect(Q.x + .5, Q.y + .5, Q.w - 1, Q.h - 1); }, this);
    if (s.r1 !== s.r2 || s.c1 !== s.c2 || s.mais) { ctx.fillStyle = SEL_FUNDO; ctx.fillRect(R.x, R.y, R.w, R.h); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(A.x + 1, A.y + 1, A.w - 2, A.h - 2); this.redesenhaAtiva(a, A); }
    if (this.copiado && this.copiado.aba === a) { var C = this.retangulo(this.copiado.r1, this.copiado.c1, this.copiado.r2, this.copiado.c2); ctx.strokeStyle = VERDE; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -(Date.now() / 60 % 9); ctx.strokeRect(C.x + 1, C.y + 1, C.w - 2, C.h - 2); ctx.setLineDash([]); var self = this; clearTimeout(this._formiga); this._formiga = setTimeout(function () { self.desenhaLogo(); }, 120); }
    if (this.apontar && this.apontar.r) { var Q = this.retangulo(this.apontar.r.r1, this.apontar.r.c1, this.apontar.r.r2, this.apontar.r.c2); ctx.strokeStyle = this.apontar.cor || "#2F6FD6"; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.strokeRect(Q.x + 1, Q.y + 1, Q.w - 2, Q.h - 2); ctx.setLineDash([]); }
    ctx.strokeStyle = VERDE; ctx.lineWidth = 2; ctx.strokeRect(R.x + 1, R.y + 1, R.w - 2, R.h - 2);
    if (this.preenchendo) { var F = this.preenchendo; var Fr = this.retangulo(F.r1, F.c1, F.r2, F.c2); ctx.strokeStyle = "#555"; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.strokeRect(Fr.x + .5, Fr.y + .5, Fr.w - 1, Fr.h - 1); ctx.setLineDash([]); }
    // alça de preenchimento
    if (!this.editando) { ctx.fillStyle = "#FFFFFF"; ctx.fillRect(R.x + R.w - 5, R.y + R.h - 5, 9, 9); ctx.fillStyle = VERDE; ctx.fillRect(R.x + R.w - 4, R.y + R.h - 4, 7, 7); }
    this._selRet = R;
  };
  GP.redesenhaAtiva = function (a, A) {
    // texto da célula ativa por cima do fundo branco
    var s = a.sel, v = a.valor(s.ar, s.ac); if (v === null || v === "") return;
    var ctx = this.ctx, f = a.fmt(s.ar, s.ac), z = this.zoom, txt = a.texto(s.ar, s.ac), num = typeof v === "number";
    if (f.fill) { ctx.fillStyle = f.fill; ctx.fillRect(A.x + 1, A.y + 1, A.w - 2, A.h - 2); }
    ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
    ctx.font = fonteDe(f, z); ctx.fillStyle = f.cor || "#000"; ctx.textBaseline = "middle";
    var ha = f.ha || "General", alin = ha === "Center" ? "center" : ha === "Right" ? "right" : ha === "Left" ? "left" : num ? "right" : "left";
    ctx.textAlign = alin; ctx.fillText(txt, alin === "center" ? A.x + A.w / 2 : alin === "right" ? A.x + A.w - 3 : A.x + 3, A.y + A.h / 2 + 1);
    ctx.restore();
  };
  GP.objetos = function (a, sl, st) {
    var sobre = this.el.sobre, self = this, z = this.zoom;
    var lista = (a.graficos || []).concat(a.formas || []).concat(a.controles || []);
    var vistos = {};
    lista.forEach(function (g) {
      var id = g.id || (g.id = "obj" + Math.random().toString(36).slice(2, 8)); vistos[id] = 1;
      var el = sobre.querySelector('[data-obj="' + id + '"]');
      if (!el) { el = document.createElement("div"); el.className = "pl-obj"; el.dataset.obj = id; sobre.appendChild(el); self.ligaObjeto(el, g); }
      var x = CAB_W + g.left / 0.75 * z - sl, y = CAB_H + g.top / 0.75 * z - st;
      el.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)"; el.style.width = (g.width / 0.75 * z) + "px"; el.style.height = (g.height / 0.75 * z) + "px";
      if (g.ct && self.controles) { el.classList.add("pl-ct"); var sc = self.controles.assinatura(g) + g.width + "," + g.height + "," + z; if (el._sig !== sc) { el._sig = sc; el.innerHTML = self.controles.html(g, g.width / 0.75 * z, g.height / 0.75 * z); } el.classList.toggle("ativo", self.objAtivo === g); return; }
      var sig = JSON.stringify([g.tipo, g.titulo, g.texto, g.legenda, g.rotulos, g.rotSerie, g.eixo, g.cores, g.width, g.height, z, g.fonte ? P.seriesDoGrafico(g) : null]);
      if (el._sig !== sig) { el._sig = sig; el.innerHTML = g.fonte ? P.svgGrafico(g, g.width / 0.75 * z, g.height / 0.75 * z) : '<div class="pl-caixa" style="background:' + (g.cor || "#FFF") + '">' + esc(g.texto || "") + "</div>"; }
      el.classList.toggle("ativo", self.objAtivo === g);
    });
    Array.prototype.slice.call(sobre.querySelectorAll(".pl-obj")).forEach(function (el) { if (!vistos[el.dataset.obj]) el.remove(); });
  };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  P.esc = esc;

  // ------------------------------------------------------------------ alças (toque): ponta da seleção e preenchimento
  GP.alcas = function () {
    var R = this._selRet; if (!R) return;
    var sobre = this.el.sobre;
    if (!this._alca) { this._alca = document.createElement("div"); this._alca.className = "pl-alca"; sobre.appendChild(this._alca); this._alcaP = document.createElement("div"); this._alcaP.className = "pl-alca pl-alca-p"; sobre.appendChild(this._alcaP); this.ligaAlcas(); }
    var mostra = !this.editando || !!this.apontar;
    this._alca.style.display = mostra ? "" : "none"; this._alcaP.style.display = this.editando ? "none" : "";
    this._alca.style.transform = "translate(" + (R.x + R.w - 6) + "px," + (R.y + R.h - 6) + "px)";
    this._alcaP.style.transform = "translate(" + (R.x + R.w + 18) + "px," + (R.y + R.h - 30) + "px)";
  };
  GP.ligaAlcas = function () {
    var self = this;
    function arrasta(el, modo) {
      el.addEventListener("pointerdown", function (e) {
        e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId);
        var a = self.aba(), s = Object.assign({}, a.sel), base = self.el.area.getBoundingClientRect();
        function mv(ev) {
          var p = self.celEm(ev.clientX - base.left, ev.clientY - base.top); self.rolaBorda(ev.clientX - base.left, ev.clientY - base.top);
          if (modo === "sel") {
            if (self.apontar) { var ap = self.apontar; ap.r = { r1: Math.min(ap.ini.r, p.r), c1: Math.min(ap.ini.c, p.c), r2: Math.max(ap.ini.r, p.r), c2: Math.max(ap.ini.c, p.c) }; self.trocaApontada(); }
            else { a.sel = { r1: Math.min(s.ar, p.r), c1: Math.min(s.ac, p.c), r2: Math.max(s.ar, p.r), c2: Math.max(s.ac, p.c), ar: s.ar, ac: s.ac }; }
          } else {
            // preencher: só cresce na direção dominante
            var dr = p.r > s.r2 ? p.r - s.r2 : p.r < s.r1 ? p.r - s.r1 : 0, dc = p.c > s.c2 ? p.c - s.c2 : p.c < s.c1 ? p.c - s.c1 : 0;
            if (Math.abs(dr) >= Math.abs(dc)) self.preenchendo = { r1: Math.min(s.r1, p.r), c1: s.c1, r2: Math.max(s.r2, p.r), c2: s.c2, rr: p.r, cc: s.c2, vert: true };
            else self.preenchendo = { r1: s.r1, c1: Math.min(s.c1, p.c), r2: s.r2, c2: Math.max(s.c2, p.c), rr: s.r2, cc: p.c, vert: false };
          }
          self.desenhaLogo();
        }
        function fim() {
          el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", fim); el.removeEventListener("pointercancel", fim);
          if (modo === "pre" && self.preenchendo) { var F = self.preenchendo; self.preenchendo = null; if (F.r1 !== s.r1 || F.r2 !== s.r2 || F.c1 !== s.c1 || F.c2 !== s.c2) self.acao(function () { a.preenche(s.r1, s.c1, s.r2, s.c2, F.vert ? F.rr : s.r2, F.vert ? s.c2 : F.cc); a.sel = { r1: F.r1, c1: F.c1, r2: F.r2, c2: F.c2, ar: s.ar, ac: s.ac }; }, "preencher"); }
          self.desenhaLogo(); self.avisaSel();
        }
        el.addEventListener("pointermove", mv); el.addEventListener("pointerup", fim); el.addEventListener("pointercancel", fim);
      });
    }
    arrasta(this._alca, "sel"); arrasta(this._alcaP, "pre");
  };
  GP.rolaBorda = function (x, y) {
    var r = this.el.rola, m = 28;
    if (x > this.W - m) r.scrollLeft += 18; else if (x < CAB_W + m && r.scrollLeft > 0) r.scrollLeft -= 18;
    if (y > this.H - m) r.scrollTop += 18; else if (y < CAB_H + m && r.scrollTop > 0) r.scrollTop -= 18;
  };

  // ------------------------------------------------------------------ toque e mouse na grade
  GP.ligaToque = function () {
    var self = this, rola = this.el.rola, ini = null, longo = null;
    rola.addEventListener("pointerdown", function (e) {
      if (e.button === 2) return;
      var b = self.el.area.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      ini = { x: x, y: y, t: Date.now(), id: e.pointerId, tipo: e.pointerType, moveu: false };
      // mouse: arrastar seleciona direto
      if (e.pointerType === "mouse") { ini.arrasta = true; self.toca(x, y, e.shiftKey, e.ctrlKey || e.metaKey); rola.setPointerCapture(e.pointerId); e.preventDefault(); }
      // borda de coluna no cabeçalho: redimensionar
      var bc = self.bordaCab(x, y); if (bc) { ini.redim = bc; rola.setPointerCapture(e.pointerId); e.preventDefault(); return; }
      clearTimeout(longo); longo = setTimeout(function () { if (ini && !ini.moveu && e.pointerType !== "mouse") { ini.longo = true; self.toca(ini.x, ini.y, false, false, true); self.menu(ini.x, ini.y); } }, 520);
    });
    rola.addEventListener("pointermove", function (e) {
      if (!ini) return;
      var b = self.el.area.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      if (Math.abs(x - ini.x) + Math.abs(y - ini.y) > 8) { ini.moveu = true; clearTimeout(longo); }
      if (ini.redim) { var a = self.aba(), d = ini.redim; if (d.eixo === "col") a.larg[d.i] = Math.max(0, Math.round((d.orig + (x - ini.x)) / self.zoom)); else a.alt[d.i] = Math.max(0, Math.round((d.orig + (y - ini.y)) / self.zoom)); self.extensao(); self.desenhaLogo(); return; }
      if (ini.arrasta) { var p = self.celEm(x, y); self.rolaBorda(x, y); self.estende(p.r, p.c); }
    });
    function solta(e) {
      clearTimeout(longo); if (!ini) return;
      var t = ini; ini = null;
      if (t.redim) { self.desenhaLogo(); self.pasta.muda("estrutura"); return; }
      if (t.arrasta) { self.avisaSel(); return; }
      if (t.moveu || t.longo) return;
      var agora = Date.now(), duplo = self._ultToque && agora - self._ultToque.t < 320 && Math.abs(self._ultToque.x - t.x) < 20 && Math.abs(self._ultToque.y - t.y) < 20;
      self._ultToque = { t: agora, x: t.x, y: t.y };
      self.toca(t.x, t.y, self.mod.shift, self.mod.ctrl, false, duplo);
    }
    rola.addEventListener("pointerup", solta); rola.addEventListener("pointercancel", function () { clearTimeout(longo); ini = null; });
    rola.addEventListener("contextmenu", function (e) { e.preventDefault(); var b = self.el.area.getBoundingClientRect(); self.menu(e.clientX - b.left, e.clientY - b.top); });
    rola.addEventListener("dblclick", function (e) { var b = self.el.area.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, bc = self.bordaCab(x, y); if (bc && bc.eixo === "col") { self.acao(function () { autoAjusta(self.aba(), bc.i); }); return; } var p = self.celEm(x, y); if (!p.cab) self.edita(false); });
    // pinça para zoom
    var dist = null;
    rola.addEventListener("touchstart", function (e) { if (e.touches.length === 2) { dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); self._z0 = self.zoom; } }, { passive: true });
    rola.addEventListener("touchmove", function (e) { if (e.touches.length === 2 && dist) { var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); self.poeZoom(self._z0 * d / dist); } }, { passive: true });
    rola.addEventListener("touchend", function () { dist = null; }, { passive: true });
    this.mod = { ctrl: false, shift: false, alt: false };
  };
  function autoAjusta(a, c) { var w = 30, u = a.usado(); for (var r = 0; r <= u.r2; r++) { var t = a.texto(r, c); if (t) { var f = a.fmt(r, c); w = Math.max(w, t.length * (f.tam || 11) * 0.62 * (f.neg ? 1.08 : 1) + 12); } } a.larg[c] = Math.min(Math.round(w), 500); }
  P.autoAjusta = autoAjusta;
  GP.poeZoom = function (z) { z = Math.max(0.5, Math.min(2.2, z)); if (Math.abs(z - this.zoom) < .01) return; this.zoom = z; this.extensao(); this.desenhaLogo(); this.posEditor(); };
  GP.bordaCab = function (x, y) {
    var a = this.aba();
    if (y < CAB_H && x > CAB_W) { var cs = this._CZ || []; for (var i = 0; i < cs.length; i++) { var C = cs[i]; if (Math.abs(x - (C.x + C.w)) < 7) return { eixo: "col", i: C.i, orig: a.largura(C.i) * this.zoom }; } }
    if (x < CAB_W && y > CAB_H) { var ls = this._LZ || []; for (var j = 0; j < ls.length; j++) { var L = ls[j]; if (Math.abs(y - (L.y + L.h)) < 5) return { eixo: "lin", i: L.i, orig: a.altura(L.i) * this.zoom }; } }
    return null;
  };
  GP.toca = function (x, y, shift, ctrl, longo, duplo) {
    var a = this.aba(), p = this.celEm(x, y);
    // botões de filtro / lista
    if (!p.cab && !this.editando && this.toqueEspecial && this.toqueEspecial(p, x, y)) return;
    // objeto (gráfico) tocado: tratado pelo próprio objeto
    if (this.editando && this.apontar !== null && this.podeApontar()) { this.aponta(p); return; }
    if (this.editando) this.confirma();
    if (p.cab === "col") { var c = p.c; if (shift) a.sel = { r1: 0, c1: Math.min(a.sel.ac, c), r2: P.MAXR - 1, c2: Math.max(a.sel.ac, c), ar: 0, ac: a.sel.ac }; else a.sel = { r1: 0, c1: c, r2: P.MAXR - 1, c2: c, ar: a.sel.r1 === 0 && a.sel.r2 >= P.MAXR - 1 ? a.sel.ar : this.topoVisivel(), ac: c }; this.avisaSel(); this.desenhaLogo(); return; }
    if (p.cab === "lin") { var r = p.r; if (shift) a.sel = { r1: Math.min(a.sel.ar, r), c1: 0, r2: Math.max(a.sel.ar, r), c2: P.MAXC - 1, ar: a.sel.ar, ac: 0 }; else a.sel = { r1: r, c1: 0, r2: r, c2: P.MAXC - 1, ar: r, ac: a.sel.c1 === 0 && a.sel.c2 >= P.MAXC - 1 ? a.sel.ac : 0 }; this.avisaSel(); this.desenhaLogo(); return; }
    var m = a.mesclaEm(p.r, p.c); if (m) { p.r = m.r1; p.c = m.c1; }
    if (shift) { this.estende(p.r, p.c); this.avisaSel(); return; }
    var ja = a.sel.ar === p.r && a.sel.ac === p.c && a.sel.r1 === a.sel.r2 && a.sel.c1 === a.sel.c2;
    var antes = a.sel, mais = (ctrl || this.adicionando) ? (antes.mais || []).concat([{ r1: antes.r1, c1: antes.c1, r2: antes.r2, c2: antes.c2 }]) : null;
    a.sel = { r1: p.r, c1: p.c, r2: m ? m.r2 : p.r, c2: m ? m.c2 : p.c, ar: p.r, ac: p.c };
    if (mais) { a.sel.mais = mais; ja = false; this.avisaSel(); this.desenhaLogo(); return; }
    this.avisaSel(); this.desenhaLogo();
    if ((ja || duplo) && !longo && !this.objAtivo) this.edita(false);
    this.objAtivo = null;
  };
  GP.topoVisivel = function () { var L = (this._LZ || []).filter(function (l) { return l.y >= CAB_H; }); return L.length ? L[0].i : 0; };
  GP.estende = function (r, c) { var a = this.aba(), s = a.sel, mm = s.mais; a.sel = { r1: Math.min(s.ar, r), c1: Math.min(s.ac, c), r2: Math.max(s.ar, r), c2: Math.max(s.ac, c), ar: s.ar, ac: s.ac }; if (mm) a.sel.mais = mm; this.desenhaLogo(); };
  GP.avisaSel = function () { var a = this.aba(); (a.aoSelecionar || []).forEach(function (h) { try { h({ address: P.endA1(a.sel.r1, a.sel.c1, a.sel.r2, a.sel.c2) }); } catch (e) {} }); if (this.op.aoSelecionar) this.op.aoSelecionar(); };
  // rola para mostrar a célula ativa
  GP.seguir = function () {
    var a = this.aba(), s = a.sel, rola = this.el.rola, z = this.zoom, fl = a.congela.l, fc = a.congela.c;
    this.extensao();
    if (s.ar >= fl) { var y = this.yDe(s.ar) - this.yDe(fl), h = a.altura(s.ar) * z, vis = this.H - CAB_H - this.yDe(fl); if (y < rola.scrollTop) rola.scrollTop = y; else if (y + h > rola.scrollTop + vis) rola.scrollTop = y + h - vis + 4; }
    if (s.ac >= fc) { var x = this.xDe(s.ac) - this.xDe(fc), w = a.largura(s.ac) * z, visW = this.W - CAB_W - this.xDe(fc); if (x < rola.scrollLeft) rola.scrollLeft = x; else if (x + w > rola.scrollLeft + visW) rola.scrollLeft = Math.max(0, x + w - visW + 4); }
    this.desenhaLogo();
  };

  // ------------------------------------------------------------------ edição
  GP.edita = function (limpar, txtIni) {
    var a = this.aba(), s = a.sel;
    if (this.op.podeEditar && !this.op.podeEditar(a, s.ar, s.ac)) return;
    var ed = this.el.ed;
    this.editando = { r: s.ar, c: s.ac, orig: a.textoEdicao(s.ar, s.ac) };
    ed.value = limpar ? (txtIni || "") : this.editando.orig;
    ed.style.display = "block"; this.posEditor();
    var f = a.fmt(s.ar, s.ac); ed.style.font = fonteDe(f, this.zoom); ed.style.textAlign = typeof a.valor(s.ar, s.ac) === "number" && !limpar ? "right" : "left";
    ed.focus({ preventScroll: true });
    try { ed.setSelectionRange(ed.value.length, ed.value.length); } catch (e) {}
    this.apontar = null; this.aoDigitar(); this.desenhaLogo();
    if (this.op.aoEditar) this.op.aoEditar(true);
  };
  GP.posEditor = function () {
    if (!this.editando) return;
    var a = this.aba(), e = this.editando, m = a.mesclaEm(e.r, e.c), R = m ? this.retangulo(m.r1, m.c1, m.r2, m.c2) : this.retangulo(e.r, e.c, e.r, e.c), ed = this.el.ed;
    ed.style.transform = "translate(" + R.x + "px," + R.y + "px)"; ed.style.minWidth = R.w + "px"; ed.style.height = R.h + "px";
    ed.style.width = Math.max(R.w, Math.min(this.W - R.x - 4, (ed.value.length + 2) * 8 * this.zoom)) + "px";
  };
  GP.confirma = function (dr, dc) {
    if (!this.editando) return true;
    var a = this.aba(), e = this.editando, t = (this._fonteEdicao === "form" ? this.el.form.value : this.el.ed.value);
    if (t.charAt(0) === "=" ) t = fechaParenteses(t);
    if (t === e.orig && !e.mudou) { this.cancela(); if (dr || dc) this.move(dr || 0, dc || 0); return true; }
    var d = P.leDigitado(t), v = t.charAt(0) === "=" ? null : d.v;
    if (t.charAt(0) !== "=" && !a.validaDigitado(e.r, e.c, v)) { var V = a.validacaoEm(e.r, e.c), al = V.alerta || {}; if (this.op.aviso) this.op.aviso((al.title || "Valor inválido") + ": " + (al.message || "Este valor não corresponde às restrições de validação definidas para esta célula.")); if (!al.style || /stop/i.test(al.style)) return false; }
    if (this.op.podeEditar && !this.op.podeEditar(a, e.r, e.c)) { this.cancela(); return false; }
    var self = this, erro = null;
    this.acao(function () {
      var cel = a.cel(e.r, e.c);
      var multi = e.multi;
      if (multi) { for (var r = a.sel.r1; r <= a.sel.r2; r++) for (var c = a.sel.c1; c <= a.sel.c2; c++) { var tt = t.charAt(0) === "=" ? P.enParaPt(P.copiaFormula(P.ptParaEn(t), r - e.r, c - e.c)) : t; var res = a.digita(r, c, tt); if (res.erro) erro = res.erro; } }
      else { var res2 = a.digita(e.r, e.c, t); if (res2.erro) erro = res2.erro; }
      // tabela: digitar logo abaixo aumenta a tabela
      var tab = self.pasta.tabelas.filter(function (q) { return q.aba === a && !q.totais && e.r === q.r2 + 1 && e.c >= q.c1 && e.c <= q.c2; })[0];
      if (tab && !erro && t !== "") tab.r2++;
      var tab2 = self.pasta.tabelas.filter(function (q) { return q.aba === a && e.c === q.c2 + 1 && e.r >= q.r1 && e.r <= q.r2; })[0];
      if (tab2 && !erro && t !== "" && e.r === tab2.r1) { tab2.c2++; tab2.atualizaCols(); }
      // coluna calculada da tabela: fórmula na 1ª linha de dados desce sozinha
      var tab3 = self.pasta.tabelas.filter(function (q) { return q.aba === a && e.r > q.r1 && e.r <= q.fimDados() && e.c >= q.c1 && e.c <= q.c2; })[0];
      if (tab3 && t.charAt(0) === "=" && !erro) { var vaz = true; for (var r3 = tab3.r1 + 1; r3 <= tab3.fimDados(); r3++) if (r3 !== e.r && a.temConteudo(r3, e.c)) vaz = false; if (vaz) for (var r4 = tab3.r1 + 1; r4 <= tab3.fimDados(); r4++) if (r4 !== e.r) a.escreveFormula(r4, e.c, P.copiaFormula(a.cel(e.r, e.c).f, r4 - e.r, 0)); }
    }, "digitar");
    if (erro) { if (this.op.aviso) this.op.aviso(erro); this.pasta.ctrlZ(); return false; }
    P.disparaMudanca(a, P.endA1(e.r, e.c, e.r, e.c));
    this.cancela();
    if (dr || dc) this.move(dr || 0, dc || 0, false, true);
    return true;
  };
  function fechaParenteses(t) { var n = 0, q = false; for (var i = 0; i < t.length; i++) { var c = t.charAt(i); if (c === '"') q = !q; else if (!q && c === "(") n++; else if (!q && c === ")") n--; } return n > 0 ? t + ")".repeat(n) : t; }
  GP.cancela = function () {
    this.editando = null; this.apontar = null; this.refsCor = null; this._fonteEdicao = null;
    this.el.ed.style.display = "none"; this.el.ed.blur(); this.el.auto.hidden = true;
    if (document.activeElement === this.el.form) this.el.form.blur();
    this.desenhaLogo(); if (this.op.aoEditar) this.op.aoEditar(false);
  };
  // texto da edição atual e onde está o cursor
  GP.campo = function () { return this._fonteEdicao === "form" ? this.el.form : this.el.ed; };
  GP.podeApontar = function () {
    var e = this.campo(), t = e.value, p = e.selectionStart == null ? t.length : e.selectionStart;
    if (t.charAt(0) !== "=") return false;
    if (this.apontar && this.apontar.pos !== undefined) return true;
    var antes = t.slice(0, p).replace(/\s+$/, ""), u = antes.charAt(antes.length - 1);
    return /[=(;:+\-*\/^&<>]/.test(u) || antes === "=";
  };
  // toque numa célula durante a fórmula: insere a referência
  GP.aponta = function (p) {
    var e = this.campo(), a = this.aba(), t = e.value, pos = e.selectionStart == null ? t.length : e.selectionStart;
    var abaEd = this.editando.aba || a;
    var ref = (a !== abaEd ? nomeAbaRef(a) + "!" : "") + P.colLetra(p.c + 1) + (p.r + 1);
    if (this.apontar && this.apontar.ini0 !== undefined) { t = t.slice(0, this.apontar.ini0) + t.slice(this.apontar.fim0); pos = this.apontar.ini0; }
    var novo = t.slice(0, pos) + ref + t.slice(pos);
    e.value = novo; var fim = pos + ref.length; try { e.setSelectionRange(fim, fim); } catch (x) {}
    this.apontar = { ini0: pos, fim0: fim, ini: { r: p.r, c: p.c }, r: { r1: p.r, c1: p.c, r2: p.r, c2: p.c }, pos: fim, cor: CORES_REF[0] };
    this.sincroniza(); this.aoDigitar(true); this.desenhaLogo();
    e.focus({ preventScroll: true });
  };
  GP.trocaApontada = function () {
    var ap = this.apontar, e = this.campo(), t = e.value, R = ap.r, a = this.aba(), abaEd = this.editando.aba || a;
    var ref = (a !== abaEd ? nomeAbaRef(a) + "!" : "") + P.colLetra(R.c1 + 1) + (R.r1 + 1) + (R.r1 !== R.r2 || R.c1 !== R.c2 ? ":" + P.colLetra(R.c2 + 1) + (R.r2 + 1) : "");
    e.value = t.slice(0, ap.ini0) + ref + t.slice(ap.fim0); ap.fim0 = ap.ini0 + ref.length; ap.pos = ap.fim0;
    try { e.setSelectionRange(ap.fim0, ap.fim0); } catch (x) {}
    this.sincroniza(); this.aoDigitar(true);
  };
  function nomeAbaRef(a) { return /^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*$/.test(a.nome) && !/^[A-Za-z]{1,3}\d+$/.test(a.nome) ? a.nome : "'" + a.nome.replace(/'/g, "''") + "'"; }
  GP.sincroniza = function () { var e = this.campo(); if (e === this.el.ed) this.el.form.value = e.value; else this.el.ed.value = e.value; this.posEditor(); };
  // a cada tecla: referências coloridas, lista de funções e dica de argumentos
  GP.aoDigitar = function (doApontar) {
    if (!this.editando) return;
    this.editando.mudou = true;
    if (!doApontar) this.apontar = null;
    var e = this.campo(), t = e.value;
    this.refsCor = null;
    if (t.charAt(0) === "=") {
      var self = this, i = 0, L = [];
      t.replace(/('[^']+'!|[A-Za-zÀ-ÿ_][\wÀ-ÿ.]*!)?\$?([A-Za-z]{1,3})\$?(\d{1,7})(:\$?([A-Za-z]{1,3})\$?(\d{1,7}))?/g, function (m, aba, c1, r1, x, c2, r2, pos) {
        if (/[A-Za-zÀ-ÿ0-9_."]/.test(t.charAt(pos - 1) || "") && !aba) return m;
        var ab = aba ? self.pasta.aba(aba.replace(/!$/, "").replace(/^'|'$/g, "")) : self.editando.aba || self.aba(); if (ab !== self.aba()) return m;
        var R = self.retangulo(+r1 - 1, P.colNum(c1) - 1, (r2 ? +r2 : +r1) - 1, P.colNum(c2 || c1) - 1); R.cor = CORES_REF[i++ % CORES_REF.length]; L.push(R); return m; });
      this.refsCor = L;
    }
    this.autocompleta();
    this.posEditor(); this.desenhaLogo();
    if (this.op.aoDigitarFormula) this.op.aoDigitarFormula(t);
  };
  GP.autocompleta = function () {
    var e = this.campo(), t = e.value, p = e.selectionStart == null ? t.length : e.selectionStart, box = this.el.auto, self = this;
    if (t.charAt(0) !== "=") { box.hidden = true; return; }
    var antes = t.slice(0, p), m = /([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9.]*)$/.exec(antes);
    var dica = P.dicaArgumentos ? P.dicaArgumentos(antes) : null;
    if (m && !/\d$/.test(m[1]) && !/^[A-Z]{1,3}\d/i.test(m[1])) {
      var pre = m[1].toUpperCase(), sem = function (s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
      var nomes = Object.keys(P.EN).filter(function (n) { return sem(n).indexOf(sem(pre)) === 0 && P.FN[P.EN[n]]; }).sort(function (x, y) { return x.length - y.length || (x < y ? -1 : 1); }).slice(0, 8);
      if (nomes.length) {
        box.innerHTML = nomes.map(function (n) { return '<button data-f="' + n + '"><b>' + n + "</b><small>" + esc((P.DESC && P.DESC[P.EN[n]]) || "") + "</small></button>"; }).join("");
        box.hidden = false;
        Array.prototype.forEach.call(box.querySelectorAll("button"), function (b) { b.onpointerdown = function (ev) { ev.preventDefault(); var ini = p - m[1].length, novo = t.slice(0, ini) + b.dataset.f + "(" + t.slice(p); e.value = novo; var q = ini + b.dataset.f.length + 1; try { e.setSelectionRange(q, q); } catch (x) {} self.sincroniza(); self.aoDigitar(); e.focus({ preventScroll: true }); }; });
        return;
      }
    }
    if (dica) { box.innerHTML = '<div class="pl-dica">' + dica + "</div>"; box.hidden = false; return; }
    box.hidden = true;
  };

  // ------------------------------------------------------------------ movimento (setas, Enter, Tab)
  GP.move = function (dr, dc, estende, depoisEnter) {
    var a = this.aba(), s = a.sel;
    if (depoisEnter && (s.r1 !== s.r2 || s.c1 !== s.c2) && !estende) {
      // Enter dentro de uma seleção anda dentro dela
      var r = s.ar + dr, c = s.ac + dc;
      if (r > s.r2) { r = s.r1; c++; } if (c > s.c2) { c = s.c1; r = dr ? r : r + 1; if (r > s.r2) r = s.r1; } if (r < s.r1) r = s.r2; if (c < s.c1) c = s.c2;
      a.sel = Object.assign({}, s, { ar: r, ac: c }); this.seguir(); this.avisaSel(); return;
    }
    if (estende) {
      // a ponta oposta à ativa se mexe
      var pr = s.ar === s.r1 ? s.r2 : s.r1, pc = s.ac === s.c1 ? s.c2 : s.c1; pr = Math.max(0, pr + dr); pc = Math.max(0, pc + dc);
      a.sel = { r1: Math.min(s.ar, pr), r2: Math.max(s.ar, pr), c1: Math.min(s.ac, pc), c2: Math.max(s.ac, pc), ar: s.ar, ac: s.ac };
      this.seguirPonta(pr, pc); this.avisaSel(); return;
    }
    var nr = s.ar + dr, nc = s.ac + dc;
    while (nr > 0 && nr < P.MAXR && a.linOculta[nr] && dr) nr += dr; while (nc > 0 && nc < P.MAXC && a.colOculta[nc] && dc) nc += dc;
    nr = Math.max(0, Math.min(P.MAXR - 1, nr)); nc = Math.max(0, Math.min(P.MAXC - 1, nc));
    var m = a.mesclaEm(nr, nc); if (m) { if (dr > 0 && m.r1 < s.ar + 1 && m.r2 >= s.ar) nr = m.r2 + 1; nr = m.r1 === nr || dr <= 0 ? m.r1 : nr; nc = dc > 0 && m.c1 <= s.ac ? m.c2 + 1 : m.c1; m = a.mesclaEm(nr, nc); }
    var mais = this.adicionando ? (this._addBase || (this._addBase = (s.mais || []).concat([{ r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2 }]))) : null;
    a.sel = { r1: nr, c1: nc, r2: m ? m.r2 : nr, c2: m ? m.c2 : nc, ar: nr, ac: nc };
    if (mais) a.sel.mais = mais;
    this.seguir(); this.avisaSel();
  };
  GP.seguirPonta = function (r, c) { var a = this.aba(), s = a.sel; var x = { ar: s.ar, ac: s.ac }; a.sel.ar = r; a.sel.ac = c; this.seguir(); a.sel.ar = x.ar; a.sel.ac = x.ac; this.desenhaLogo(); };
  GP.pula = function (dr, dc, estende) {
    var a = this.aba(), s = a.sel, deR = estende ? (s.ar === s.r1 ? s.r2 : s.r1) : s.ar, deC = estende ? (s.ac === s.c1 ? s.c2 : s.c1) : s.ac;
    var p = a.pula(deR, deC, dr, dc);
    if (estende) { a.sel = { r1: Math.min(s.ar, p[0]), r2: Math.max(s.ar, p[0]), c1: Math.min(s.ac, p[1]), c2: Math.max(s.ac, p[1]), ar: s.ar, ac: s.ac }; this.seguirPonta(p[0], p[1]); }
    else { a.sel = { r1: p[0], c1: p[1], r2: p[0], c2: p[1], ar: p[0], ac: p[1] }; this.seguir(); }
    this.avisaSel();
  };
  GP.pagina = function (d, lado) {
    var a = this.aba(), s = a.sel, n = 0, acc = 0, alvo = this.H - CAB_H;
    if (lado) { var c = s.ac; while (acc < this.W - CAB_W && c >= 0) { acc += a.largura(c) * this.zoom; c += d; n++; } this.el.rola.scrollLeft += d * (acc); a.sel = { r1: s.ar, c1: Math.max(0, s.ac + d * (n - 1)), r2: s.ar, c2: Math.max(0, s.ac + d * (n - 1)), ar: s.ar, ac: Math.max(0, s.ac + d * (n - 1)) }; }
    else { var r = s.ar; while (acc < alvo && r >= 0) { acc += a.altura(r) * this.zoom; r += d; n++; } var nr = Math.max(0, s.ar + d * (n - 1)); this.el.rola.scrollTop += d * acc; a.sel = { r1: nr, c1: s.ac, r2: nr, c2: s.ac, ar: nr, ac: s.ac }; }
    this.desenhaLogo(); this.avisaSel();
  };
  // ação do aluno (com desfazer)
  GP.acao = function (fn, nome) {
    var a = this.aba();
    if (a.protegida && !this._liberaProtecao && nome !== "selecionar") {
      var s = a.sel, bloqueia = false; for (var r = s.r1; r <= Math.min(s.r2, s.r1 + 500); r++) for (var c = s.c1; c <= Math.min(s.c2, s.c1 + 60); c++) { var f = a.fmt(r, c); if (f.travada !== false) bloqueia = true; }
      if (bloqueia && nome !== "digitar") { if (this.op.aviso) this.op.aviso("A célula ou o gráfico que você está tentando alterar está em uma planilha protegida. Para fazer uma alteração, desproteja a planilha (Revisão › Desproteger Planilha)."); return false; }
    }
    this.pasta.passo();
    try { fn(); } catch (e) { if (this.op.aviso) this.op.aviso(e.message); }
    this.pasta.marcaSujo(); this.pasta.garante(); this.extensao(); this.desenhaLogo();
    if (this.op.aoMudar) this.op.aoMudar(nome);
    return true;
  };

  // ------------------------------------------------------------------ barra de fórmulas, caixa de nome, status e guias
  GP.barraFormula = function () {
    var a = this.aba(), s = a.sel;
    if (document.activeElement !== this.el.nome) {
      var nm = this.nomeDoIntervalo(s);
      this.el.nome.value = nm || (s.r1 === s.r2 && s.c1 === s.c2 ? P.colLetra(s.ac + 1) + (s.ar + 1) : (this.arrastando ? (s.r2 - s.r1 + 1) + "L x " + (s.c2 - s.c1 + 1) + "C" : P.colLetra(s.ac + 1) + (s.ar + 1)));
    }
    if (!this.editando) { var x = a.cel(s.ar, s.ac), oc = a.protegida && x && x.fmt && x.fmt.ocultaF; this.el.form.value = oc ? "" : a.textoEdicao(s.ar, s.ac); var anc = a.ancoraDe(s.ar, s.ac); if (anc && !x) { var y = a.cel(anc[0], anc[1]); this.el.form.value = y && y.f ? P.enParaPt(y.f) : ""; this.el.form.classList.add("fantasma"); } else this.el.form.classList.remove("fantasma"); }
  };
  GP.nomeDoIntervalo = function (s) {
    var a = this.aba(), p = this.pasta, nomes = Object.keys(p.nomes);
    for (var i = 0; i < nomes.length; i++) { var d = p.nomes[nomes[i]]; try { var r = P.avalia(P.parse(d.f), { pasta: p, aba: a, r: 0, c: 0, vars: null }); if (r instanceof P.Ref && r.aba === a && r.r1 === s.r1 && r.c1 === s.c1 && r.r2 === s.r2 && r.c2 === s.c2) return d.nome; } catch (e) {} }
    var t = p.tabelas.filter(function (q) { return q.aba === a && q.r1 === s.r1 && q.c1 === s.c1 && q.r2 === s.r2 && q.c2 === s.c2; })[0];
    return t ? t.nome : null;
  };
  GP.barraStatus = function () {
    var a = this.aba(), s = a.sel, el = this.el.status;
    if (this.editando) { el.innerHTML = '<span class="pl-modo">' + (this.podeApontar() ? "Apontar" : "Editar") + "</span>"; return; }
    var modo = this.adicionando ? "Adicionar à Seleção" : "Pronto";
    if (s.r1 === s.r2 && s.c1 === s.c2 && !s.mais) { el.innerHTML = '<span class="pl-modo">' + modo + '</span>' + (a.protegida ? '<span>🔒 Protegida</span>' : ""); return; }
    var u = a.usado(), n = 0, k = 0, soma = 0, mi = Infinity, ma = -Infinity;
    (s.mais || []).concat([s]).forEach(function (q) { var r2 = Math.min(q.r2, u.r2), c2 = Math.min(q.c2, u.c2);
      for (var r = q.r1; r <= r2; r++) { if (a.linOculta[r]) continue; for (var c = q.c1; c <= c2; c++) { var v = a.valor(r, c); if (v === null || v === "") continue; n++; if (typeof v === "number") { k++; soma += v; mi = Math.min(mi, v); ma = Math.max(ma, v); } } } });
    var nfa = a.formato(s.ar, s.ac), f = function (x) { return P.formata(x, /%|R\$|[dmy]/.test(nfa) ? nfa : "General"); };
    var itens = this.itensStatus || { media: 1, contagem: 1, soma: 1 };
    var h = '<span class="pl-modo">' + modo + '</span>';
    if (k && itens.media) h += "<span>Média: <b>" + esc(f(soma / k)) + "</b></span>";
    if (n > 1 && itens.contagem) h += "<span>Contagem: <b>" + n + "</b></span>";
    if (itens.contnum && k) h += "<span>Contagem Numérica: <b>" + k + "</b></span>";
    if (itens.min && k) h += "<span>Mín.: <b>" + esc(f(mi)) + "</b></span>";
    if (itens.max && k) h += "<span>Máx.: <b>" + esc(f(ma)) + "</b></span>";
    if (k && itens.soma) h += "<span>Soma: <b>" + esc(f(soma)) + "</b></span>";
    el.innerHTML = h;
  };
  GP.guias = function () {
    var self = this, el = this.el.guias, p = this.pasta;
    el.innerHTML = p.abas.map(function (a, i) { return a.visivel === false ? "" : '<button class="pl-guia' + (a === p.ativa ? " ativa" : "") + '" data-i="' + i + '"' + (a.corGuia ? ' style="--cg:' + a.corGuia + '"' : "") + ">" + esc(a.nome) + "</button>"; }).join("");
    Array.prototype.forEach.call(el.querySelectorAll(".pl-guia"), function (b) {
      var t; b.onpointerdown = function () { t = setTimeout(function () { t = null; if (self.op.menuAba) self.op.menuAba(p.abas[+b.dataset.i], b); }, 520); };
      b.onpointerup = function () { if (t) { clearTimeout(t); self.vaiAba(p.abas[+b.dataset.i]); } };
      b.oncontextmenu = function (e) { e.preventDefault(); if (self.op.menuAba) self.op.menuAba(p.abas[+b.dataset.i], b); };
    });
    var at = el.querySelector(".ativa"); if (at && at.scrollIntoView) at.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  GP.vaiAba = function (a) {
    if (this.editando) { if (this.editando.r !== undefined && this.campo().value.charAt(0) === "=") { if (!this.editando.aba) this.editando.aba = this.aba(); this.pasta.ativa = a; this.guias(); this.extensao(); this.desenhaLogo(); return; } this.confirma(); }
    var ant = this.aba(); if (ant) ant._rolagem = [this.el.rola.scrollLeft, this.el.rola.scrollTop];
    this.pasta.ativar(a); this.guias(); this.extensao();
    var rl = a._rolagem || [0, 0]; this.el.rola.scrollLeft = rl[0]; this.el.rola.scrollTop = rl[1];
    this.desenhaLogo(); this.avisaSel();
  };
  GP.ligaBarra = function () {
    var self = this, nome = this.el.nome, form = this.el.form, ed = this.el.ed;
    nome.addEventListener("focus", function () { nome.select(); });
    nome.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return; e.preventDefault();
      var t = nome.value.trim(); if (!t) return; nome.blur();
      if (self.op.irPara) self.op.irPara(t); else self.irPara(t);
    });
    form.addEventListener("focus", function () {
      if (self.editando && self._fonteEdicao === "form") return;
      var a = self.aba(), s = a.sel;
      if (!self.editando) { self.editando = { r: s.ar, c: s.ac, orig: a.textoEdicao(s.ar, s.ac) }; form.value = self.editando.orig; if (self.op.aoEditar) self.op.aoEditar(true); }
      self._fonteEdicao = "form"; ed.style.display = "none"; self.desenhaLogo();
    });
    form.addEventListener("input", function () { self.editando && (self.el.ed.value = form.value); self.aoDigitar(); });
    ed.addEventListener("input", function () { form.value = ed.value; self.aoDigitar(); });
    [form, ed].forEach(function (x) { x.addEventListener("keydown", function (e) { if (self.editando) { self.teclaEdicao(e); e.palcoTratou = true; } }); x.addEventListener("click", function () { self.apontar = null; self.autocompleta(); }); });
    this.el.nova.onclick = function () { if (self.pasta.protegida) { if (self.op.aviso) self.op.aviso("A estrutura da pasta está protegida: não dá para inserir abas. Desproteja em Fita › Revisão › Proteger Pasta de Trabalho."); return; } self.acao(function () { var a = self.pasta.novaAba(); self.vaiAba(a); }, "aba"); };
  };
  GP.irPara = function (t) {
    var p = this.pasta, a = this.aba(), alvo = null;
    try {
      var d = p.nomeDef(t, a) || null;
      var ref = d ? P.avalia(P.parse(d.f), { pasta: p, aba: a, r: 0, c: 0, vars: null }) : null;
      if (!ref) { var tab = p.tabela(t); if (tab) ref = tab.ref("tudo"); }
      if (!ref) ref = P.avalia(P.parse("=" + t.replace(/^=/, "")), { pasta: p, aba: a, r: 0, c: 0, vars: null });
      if (ref instanceof P.Ref) alvo = ref;
    } catch (e) {}
    if (!alvo) {
      // nome novo para a seleção (como no Excel: digitar na Caixa de Nome cria o nome)
      if (/^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*$/.test(t) && !/^[A-Za-z]{1,3}\d+$/.test(t) && !/^(R|C)$/i.test(t)) {
        var s = a.sel, self = this; this.acao(function () { p.defineNome(t, "=" + nomeAbaRef(a) + "!" + "$" + P.colLetra(s.c1 + 1) + "$" + (s.r1 + 1) + (s.r1 !== s.r2 || s.c1 !== s.c2 ? ":$" + P.colLetra(s.c2 + 1) + "$" + (s.r2 + 1) : "")); }, "nome");
        if (this.op.aviso) this.op.aviso("Nome " + t + " criado para " + P.endA1(s.r1, s.c1, s.r2, s.c2) + ".", "ok");
        return;
      }
      if (this.op.aviso) this.op.aviso("Referência inválida: " + t);
      return;
    }
    if (alvo.aba !== a) this.vaiAba(alvo.aba);
    alvo.aba.sel = { r1: alvo.r1, c1: alvo.c1, r2: Math.min(alvo.r2, P.MAXR - 1), c2: Math.min(alvo.c2, P.MAXC - 1), ar: alvo.r1, ac: alvo.c1 };
    this.seguir(); this.avisaSel();
  };
  GP.teclaEdicao = function (e) {
    var k = e.key, self = this;
    if (k === "Enter") { e.preventDefault(); if (e.altKey) { this.insereTexto("\n"); return; } if (e.ctrlKey) { this.editando.multi = true; this.confirma(); return; } if (this.el.auto.querySelector("button") && !this.el.auto.hidden) { this.el.auto.querySelector("button").onpointerdown({ preventDefault: function () {} }); return; } this.confirma(e.shiftKey ? -1 : 1, 0); return; }
    if (k === "Tab") { e.preventDefault(); if (this.el.auto.querySelector("button") && !this.el.auto.hidden) { this.el.auto.querySelector("button").onpointerdown({ preventDefault: function () {} }); return; } this.confirma(0, e.shiftKey ? -1 : 1); return; }
    if (k === "Escape") { e.preventDefault(); this.cancela(); return; }
    if (k === "F4") { e.preventDefault(); this.f4(); return; }
    if ((k === "ArrowDown" || k === "ArrowUp" || k === "ArrowLeft" || k === "ArrowRight") && this.editando && this._fonteEdicao !== "form" && !this.editando.f2) {
      // modo Inserir: as setas confirmam (ou apontam, numa fórmula)
      if (this.podeApontar()) { e.preventDefault(); var ap = this.apontar, a = this.aba(), base = ap ? { r: ap.r.r1, c: ap.r.c1 } : { r: this.editando.r, c: this.editando.c };
        var dr = k === "ArrowDown" ? 1 : k === "ArrowUp" ? -1 : 0, dc = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0; this.aponta({ r: Math.max(0, base.r + dr), c: Math.max(0, base.c + dc) }); return; }
      e.preventDefault(); this.confirma(k === "ArrowDown" ? 1 : k === "ArrowUp" ? -1 : 0, k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0); return; }
    if (k === "F2") { e.preventDefault(); if (this.editando) this.editando.f2 = !this.editando.f2; this.barraStatus(); return; }
    setTimeout(function () { if (self.editando) self.autocompleta(); }, 0);
  };
  GP.insereTexto = function (s) { var e = this.campo(), t = e.value, a = e.selectionStart == null ? t.length : e.selectionStart, b = e.selectionEnd == null ? a : e.selectionEnd; e.value = t.slice(0, a) + s + t.slice(b); try { e.setSelectionRange(a + s.length, a + s.length); } catch (x) {} this.sincroniza(); this.aoDigitar(); e.focus({ preventScroll: true }); };
  GP.f4 = function () { var e = this.campo(), r = P.f4(e.value, e.selectionStart == null ? e.value.length : e.selectionStart); if (!r) return; e.value = r.txt; try { e.setSelectionRange(r.pos, r.pos); } catch (x) {} if (this.apontar) { this.apontar.fim0 = r.pos; } this.sincroniza(); this.aoDigitar(!!this.apontar); };

  // ------------------------------------------------------------------ teclado físico (tablet, Chromebook) e teclas da faixa
  GP.ligaTeclado = function () {
    var self = this;
    document.addEventListener("keydown", function (e) {
      if (self.editando || e.palcoTratou) return;
      var alvo = e.target; if (alvo && (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || alvo.isContentEditable) && alvo !== self.el.ed) return;
      if (!self.raiz.offsetParent || (self.op.teclado && !self.op.teclado())) return;
      var r = self.tecla(e.key, e.ctrlKey || e.metaKey, e.shiftKey, e.altKey);
      if (r) e.preventDefault();
    });
  };
  // devolve true se tratou a tecla (usado pelo teclado físico e pela faixa de teclas do app)
  GP.tecla = function (k, ctrl, shift, alt) {
    var a = this.aba(), s = a.sel, self = this;
    if (this.editando) {
      if (k === "Enter" || k === "Tab" || k === "Escape" || k === "F4" || k === "F2") { this.teclaEdicao({ key: k, ctrlKey: ctrl, shiftKey: shift, altKey: alt, preventDefault: function () {} }); return true; }
      if (/^Arrow/.test(k)) { var e = this.campo(), p = e.selectionStart || 0; if (this.podeApontar() || !this.editando.f2 && this._fonteEdicao !== "form") { this.teclaEdicao({ key: k, preventDefault: function () {} }); } else { p += k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0; try { e.setSelectionRange(Math.max(0, p), Math.max(0, p)); } catch (x) {} } return true; }
      if (k.length === 1) { this.insereTexto(k); return true; }
      return false;
    }
    var cmd = this.op.atalho && this.op.atalho(k, ctrl, shift, alt); if (cmd) return true;
    var dr = k === "ArrowDown" ? 1 : k === "ArrowUp" ? -1 : 0, dc = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0;
    if (dr || dc) { if (ctrl) this.pula(dr, dc, shift); else this.move(dr, dc, shift); return true; }
    if (k === "Enter") { this.move(shift ? -1 : 1, 0, false, true); return true; }
    if (k === "Tab") { this.move(0, shift ? -1 : 1, false, true); return true; }
    if (k === "Home") { if (ctrl) { var fl = a.congela.l, fc = a.congela.c; a.sel = { r1: fl, c1: fc, r2: fl, c2: fc, ar: fl, ac: fc }; this.el.rola.scrollTop = 0; this.el.rola.scrollLeft = 0; } else a.sel = { r1: s.ar, c1: 0, r2: s.ar, c2: 0, ar: s.ar, ac: 0 }; this.seguir(); this.avisaSel(); return true; }
    if (k === "End" && ctrl) { var u = a.usado(true); if (shift) a.sel = { r1: Math.min(s.ar, u.r2), c1: Math.min(s.ac, u.c2), r2: Math.max(s.ar, u.r2), c2: Math.max(s.ac, u.c2), ar: s.ar, ac: s.ac }; else a.sel = { r1: u.r2, c1: u.c2, r2: u.r2, c2: u.c2, ar: u.r2, ac: u.c2 }; this.seguir(); this.avisaSel(); return true; }
    if (k === "PageDown" || k === "PageUp") { if (ctrl) { var vis = this.pasta.abas.filter(function (x) { return x.visivel !== false; }), i = vis.indexOf(a); var nx = vis[i + (k === "PageDown" ? 1 : -1)]; if (nx) this.vaiAba(nx); } else this.pagina(k === "PageDown" ? 1 : -1, alt); return true; }
    if (k === "F2" && !shift) { this.edita(false); return true; }
    if (k === "Delete" || k === "Backspace") { if (k === "Backspace" && !ctrl) { this.edita(true, ""); return true; } this.acao(function () { var r2 = Math.min(s.r2, a.usado().r2), c2 = Math.min(s.c2, a.usado().c2); a.limpa(s.r1, s.c1, r2, c2, "conteudo"); }, "apagar"); P.disparaMudanca(a, P.endA1(s.r1, s.c1, s.r2, s.c2)); return true; }
    if (k === "F8" && shift) { this.adicionando = !this.adicionando; this._addBase = null; this.barraStatus(); return true; }
    if (k === "Escape") { this.copiado = null; if (this.adicionando) { this.adicionando = false; this._addBase = null; this.barraStatus(); } this.desenhaLogo(); return true; }
    if (k === " " && ctrl && !shift) { a.sel = { r1: 0, c1: s.c1, r2: P.MAXR - 1, c2: s.c2, ar: s.ar, ac: s.ac }; this.desenhaLogo(); this.avisaSel(); return true; }
    if (k === " " && shift && !ctrl) { a.sel = { r1: s.r1, c1: 0, r2: s.r2, c2: P.MAXC - 1, ar: s.ar, ac: s.ac }; this.desenhaLogo(); this.avisaSel(); return true; }
    if (k.length === 1 && !ctrl && !alt) { this.edita(true, k); return true; }
    return false;
  };
  P.CAB_W = CAB_W; P.CAB_H = CAB_H;
})(window);
