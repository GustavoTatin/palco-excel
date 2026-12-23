/* Cavaleiro A1: os gráficos. O gráfico guarda só endereços (rótulos e séries), como no Excel; os números saem da planilha na hora de desenhar,
   então mudar a célula muda o desenho. Os campos são os do método: tipo, titulo, tituloDe, rotulosEm, series[{nomeEm,em,xEm}], minimo, maximo, inverso, rotulosDados. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, P = raiz.PlanilhaPalco, end = Me.end, at = Me.at;
  const COR = ["#156082", "#e97132", "#2e9e46", "#8e4bb0", "#0f9ed5", "#c9a200"], nao = (M, t) => { M.aviso = t; return false; };
  const NOME = { colunas: "Colunas", colunasEmpilhadas: "Colunas Empilhadas", linhas: "Linhas", linhasMarcadores: "Linhas", pizza: "Pizza", rosca: "Rosca", barras: "Barras", dispersao: "Dispersão", area: "Área Empilhada" };
  const cheio = (v) => v !== null && v !== undefined && v !== "", fx = (r1, c1, r2, c2) => end(r1, c1) + (r1 === r2 && c1 === c2 ? "" : ":" + end(r2, c2));
  /* ---- ler a planilha ---- */
  function onde(M, A, t) { const k = String(t).lastIndexOf("!"); return k < 0 ? [A.a, Me.lerFaixa(t)] : [M.abas.find((x) => x.nome === t.slice(0, k)).a, Me.lerFaixa(t.slice(k + 1))]; }
  function vals(M, A, t) { const [a, q] = onde(M, A, t), L = []; for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) L.push(a.valor(r, c)); return L; }
  function texto(M, A, t) { const [a, q] = onde(M, A, t), v = a.valor(q.r1, q.c1), k = a.cel(q.r1, q.c1); return !cheio(v) ? "" : v.e ? v.e : typeof v === "number" && k && k.nf ? P.formata(v, k.nf) : typeof v === "number" ? v.toLocaleString("pt-BR", { maximumFractionDigits: 6, useGrouping: false }) : String(v); }
  const celulas = (t) => { const k = t.lastIndexOf("!"), f = k < 0 ? "" : t.slice(0, k + 1), q = Me.lerFaixa(t.slice(k + 1)), L = []; for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) L.push(f + end(r, c)); return L; };
  function resolve(M, A, g) {
    const n0 = (v) => typeof v === "number" ? v : 0; const S = g.series.map((s, i) => { const o = { nome: s.nomeEm ? texto(M, A, s.nomeEm) : s.nome || "Série" + (i + 1), valores: vals(M, A, s.em).map(n0) }; if (g.tipo === "dispersao") o.x = s.xEm ? vals(M, A, s.xEm).map(n0) : o.valores.map((_, k) => k + 1); return o; });
    const R = g.rotulosEm ? celulas(g.rotulosEm).map((c) => texto(M, A, c)) : (S[0] ? S[0].valores : []).map((_, k) => String(k + 1));
    const t = g.tituloDe ? texto(M, A, g.tituloDe) : g.titulo !== undefined ? g.titulo : S.length === 1 && g.series[0].nomeEm ? S[0].nome : "Título do Gráfico"; return Object.assign({}, g, { series: S, rotulos: R, titulo: t });
  }
  /* ---- nascer da seleção, com as regras do Excel ---- */
  function monta(M, tipo, C, lugar) {
    const a = at(M).a; let L = C.map((q) => ({ r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2 })).sort((p, q) => p.c1 - q.c1);
    if (L.length === 1 && L[0].r1 === L[0].r2 && L[0].c1 === L[0].c2) { const q = L[0]; let m = true; const tem = (r1, c1, r2, c2) => { for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (r >= 0 && c >= 0 && cheio(a.valor(r, c))) return true; return false; }; while (m) { m = false; if (tem(q.r1 - 1, q.c1 - 1, q.r1 - 1, q.c2 + 1)) { q.r1--; m = true; } if (tem(q.r2 + 1, q.c1 - 1, q.r2 + 1, q.c2 + 1)) { q.r2++; m = true; } if (tem(q.r1 - 1, q.c1 - 1, q.r2 + 1, q.c1 - 1)) { q.c1--; m = true; } if (tem(q.r1 - 1, q.c2 + 1, q.r2 + 1, q.c2 + 1)) { q.c2++; m = true; } } }
    if (L.some((q) => q.r1 !== L[0].r1 || q.r2 !== L[0].r2)) return nao(M, "Os dois pedaços precisam começar e terminar na mesma linha.");
    const { r1, r2 } = L[0], cols = []; L.forEach((q) => { for (let c = q.c1; c <= q.c2; c++) cols.push(c); }); const txt = (r, c) => typeof a.valor(r, c) === "string" && a.valor(r, c) !== "", num = (r, c) => typeof a.valor(r, c) === "number", R = []; for (let r = r1; r <= r2; r++) R.push(r);
    const cab = cols.length === 1 ? txt(r1, cols[0]) && r2 > r1 : cols.slice(1).every((c) => !num(r1, c)), D = cab ? R.slice(1) : R, rot = cols.length > 1 && D.length && D.every((r) => !num(r, cols[0])), K = rot ? cols.slice(1) : cols;
    if (!D.length || !K.length || !K.some((c) => D.some((r) => num(r, c)))) return nao(M, "Não há números na seleção para desenhar.");
    const d1 = D[0], d2 = D[D.length - 1], g = { id: "g1", tipo, lugar: lugar || M.lugar || "D1:F8", series: [] };
    if (tipo === "dispersao" && !rot && K.length > 1) { g.series = K.slice(1).map((c) => Object.assign({ em: fx(d1, c, d2, c), xEm: fx(d1, K[0], d2, K[0]) }, cab ? { nomeEm: end(r1, c) } : {})); return g; }
    if (D.length >= K.length || L.length > 1 || /pizza|rosca/.test(tipo)) { if (rot) g.rotulosEm = fx(d1, cols[0], d2, cols[0]); g.series = K.map((c) => Object.assign({ em: fx(d1, c, d2, c) }, cab ? { nomeEm: end(r1, c) } : {})); }
    else { if (cab) g.rotulosEm = fx(r1, K[0], r1, K[K.length - 1]); g.series = D.map((r) => Object.assign({ em: fx(r, K[0], r, K[K.length - 1]) }, rot ? { nomeEm: end(r, cols[0]) } : {})); }
    if (/pizza|rosca/.test(tipo)) g.series = g.series.slice(0, 1); return g;
  }
  const poe = (M, g) => { at(M).gr = [g]; return true; }, um = (M) => (at(M).gr || [])[0], muda = (M, o) => { const g = um(M); if (!g) return nao(M, "Ainda não há gráfico para mudar."); const n = Object.assign({}, g, o); for (const k in n) if (n[k] === undefined) delete n[k]; if (chave(n) === chave(g)) return nao(M, "O gráfico já está assim."); return poe(M, n); };
  function cria(M, tipo) { const s = Me.sel(M), g = monta(M, tipo, [s].concat(s.outras || [])); return g ? poe(M, g) : false; }
  function alterna(M) {
    const g = um(M); if (!g) return nao(M, "Ainda não há gráfico para virar."); if (!g.rotulosEm || g.series.some((s) => !s.nomeEm)) return nao(M, "Sem nomes não dá para virar."); const E = g.series.map((s) => celulas(s.em)), R = celulas(g.rotulosEm), N = g.series.map((s) => s.nomeEm), f = (L) => L.length === 1 ? L[0] : L[0] + ":" + L[L.length - 1];
    return muda(M, { rotulosEm: f(N), series: R.map((n, i) => ({ nomeEm: n, em: f(E.map((e) => e[i])) })) });
  }
  function mini(M, p) {
    const e = Me.lerFaixa(p.em), d = Me.lerFaixa(p.de), n = e.r2 - e.r1 + 1; if (d.r2 - d.r1 + 1 !== n) return nao(M, "A referência não é válida: " + n + " células pedem " + n + " linhas de dados."); const A = at(M), a = A.a, m = Object.assign({}, A.minis); for (let i = 0; i < n; i++) m[end(e.r1 + i, e.c1)] = { de: fx(d.r1 + i, d.c1, d.r1 + i, d.c2), tipo: p.tipo }; if (JSON.stringify(m) === JSON.stringify(A.minis || {})) return nao(M, "Os minigráficos já estão assim."); A.minis = m; return true;
  }
  const miniVals = (M, A, id) => { const m = A.minis && A.minis[id]; return !m ? null : { tipo: m.tipo, valores: m.valores || vals(M, A, m.de).map((v) => typeof v === "number" ? v : 0) }; };
  /* ---- passos escritos como dado ---- */
  function passo(M, p) {
    if (p === "Alt+F1") return cria(M, "colunas"); if (p === "Ctrl+F1") return nao(M, "Ctrl + F1 só esconde e mostra a faixa de opções."); if (p === "Alt+F2") return nao(M, "Alt + F2 abre o Salvar Como.");
    if (typeof p === "string") return undefined;
    if (p.inserir) return cria(M, p.inserir); if (p.tipoG) { const g = um(M); return muda(M, Object.assign({ tipo: p.tipoG }, g && /pizza|rosca/.test(p.tipoG) ? { series: g.series.slice(0, 1) } : {})); } if (p.ajG) return muda(M, p.ajG); if (p.alternaG) return alterna(M); if (p.miniG) return mini(M, p.miniG);
    if (p.juntas) { const L = p.juntas.map(Me.lerFaixa), u = L[L.length - 1]; at(M).sel = Object.assign({}, u, { ar: u.r1, ac: u.c1, pr: u.r2, pc: u.c2 }, L.length > 1 ? { outras: L.slice(0, -1) } : {}); return true; }
    if (p.fonteG) { const g = um(M); if (!g) return nao(M, "Ainda não há gráfico para mudar."); const n = monta(M, g.tipo, p.fonteG.split(" + ").map(Me.lerFaixa), g.lugar); return n ? muda(M, { rotulosEm: n.rotulosEm, series: n.series }) : false; }
    if (p.tiraG) { const g = um(M), A = at(M); if (!g) return nao(M, "Ainda não há gráfico para mudar."); const L = g.series.filter((s) => !s.nomeEm || texto(M, A, s.nomeEm) !== p.tiraG); return L.length === g.series.length || !L.length ? nao(M, "Essa série não está no gráfico.") : muda(M, { series: L }); }
    return undefined;
  }
  const mostra = (p) => p.inserir ? "Inserir " + NOME[p.inserir] : p.tipoG ? "Alterar tipo: " + NOME[p.tipoG] : p.alternaG ? "Alternar Linha/Coluna" : p.juntas ? p.juntas.join(" + Ctrl ") : p.fonteG ? "Selecionar Dados: " + p.fonteG : p.tiraG ? "Remover a série " + p.tiraG : p.miniG ? "Minigráfico de " + (p.miniG.tipo === "linha" ? "Linha" : "Coluna") + ", dados " + p.miniG.de : null;
  function chave(g) { return JSON.stringify([g.tipo, g.rotulosEm || "", g.series.map((s) => [s.nomeEm || s.nome || "", s.em, s.xEm || ""]), g.titulo === undefined ? null : g.titulo, g.tituloDe || "", g.minimo === undefined ? 0 : g.minimo, g.maximo === undefined ? null : g.maximo, !!g.inverso, !!g.rotulosDados, g.gradeEixo === false]); }
  const estado = (A) => (A.gr && A.gr.length ? [["G"].concat(A.gr.map(chave))] : []).concat(A.minis && Object.keys(A.minis).length ? [["m", JSON.stringify(Object.keys(A.minis).sort().map((k) => [k, A.minis[k].tipo, A.minis[k].de]))]] : []);

  /* ---------- o desenho, em SVG ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), n1 = (v) => +v.toFixed(1), pt = (v) => v.toLocaleString("pt-BR", { maximumFractionDigits: 2, useGrouping: false }), larg = (t, f) => String(t).length * f * .56;
  const T = (x, y, t, o) => '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o && o.f || 11.5) + '" text-anchor="' + (o && o.a || "middle") + '" font-weight="' + (o && o.w || 700) + '" fill="' + (o && o.c || "#44504a") + '"' + (o && o.g ? ' transform="rotate(' + o.g + " " + n1(x) + " " + n1(y) + ')"' : "") + ">" + esc(t) + "</text>";
  const caixa = (x, y, w, h, c) => '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(Math.max(0, w)) + '" height="' + n1(Math.max(0, h)) + '" fill="' + c + '"/>', fio = (x1, y1, x2, y2, c, w) => '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + (c || "#d9dfdb") + '" stroke-width="' + (w || 1) + '"/>';
  function escala(mi, ma, n) { const d = (ma - mi) || 1, p = Math.pow(10, Math.floor(Math.log10(d / n))), s = [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => d / k <= n + .001) || 10 * p, L = [], topo = Math.ceil(ma / s - 1e-9) * s; for (let v = mi; v <= topo + s * .001; v += s) L.push(+v.toFixed(6)); return { L, topo: L[L.length - 1] }; }
  function svg(g, W, H) {
    const F = 11.5, S = g.series, R = g.rotulos, corta = (t, w) => larg(t, F) <= w ? t : String(t).slice(0, Math.max(1, Math.floor(w / (F * .56)) - 1)) + "…"; let h = caixa(0, 0, W, H, "#fff"), y0 = 4, y1 = H - 5; if (g.titulo !== "") { const f = larg(g.titulo, 13) > W - 10 ? Math.max(9.5, (W - 10) / (String(g.titulo).length * .56)) : 13; h += T(W / 2, 16, g.titulo, { f: n1(f), w: 800, c: "#26322b" }); y0 = 23; }
    const redondo = /pizza|rosca/.test(g.tipo), nomes = redondo ? R : S.length > 1 ? S.map((s) => s.nome) : []; if (nomes.length) { /* legenda embaixo, em quantas linhas couber */ const L = [[]]; let x = 0; nomes.forEach((t, i) => { const w = larg(t, F) + 22; if (x + w > W - 8 && L[L.length - 1].length) { L.push([]); x = 0; } L[L.length - 1].push([t, i, w]); x += w; }); y1 -= L.length * 15; L.forEach((l, k) => { let u = (W - l.reduce((s, q) => s + q[2], 0)) / 2; l.forEach(([t, i, w]) => { const y = y1 + 5 + k * 15; h += caixa(u + 2, y, 10, 10, COR[i % 6]) + T(u + 16, y + 9.5, t, { a: "start" }); u += w; }); }); }
    if (redondo) {
      const V = S[0].valores, tot = V.reduce((a, b) => a + Math.max(0, b), 0) || 1, r = Math.max(10, Math.min(W - 20, y1 - y0 - 4) / 2), cx = W / 2, cy = y0 + (y1 - y0) / 2; let a = -Math.PI / 2; V.forEach((v, i) => { const b = a + v / tot * Math.PI * 2, P1 = [cx + r * Math.cos(a), cy + r * Math.sin(a)], P2 = [cx + r * Math.cos(b), cy + r * Math.sin(b)]; h += v / tot > .9999 ? '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r) + '" fill="' + COR[i % 6] + '"/>' : '<path d="M' + n1(cx) + " " + n1(cy) + "L" + n1(P1[0]) + " " + n1(P1[1]) + "A" + n1(r) + " " + n1(r) + " 0 " + (b - a > Math.PI ? 1 : 0) + " 1 " + n1(P2[0]) + " " + n1(P2[1]) + 'Z" fill="' + COR[i % 6] + '" stroke="#fff" stroke-width="1.500"/>'; if (g.rotulosDados) { const m = (a + b) / 2; h += T(cx + r * .66 * Math.cos(m), cy + r * .66 * Math.sin(m) + 4, pt(v), { c: "#fff", w: 800 }); } a = b; });
      if (g.tipo === "rosca") h += '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r * .52) + '" fill="#fff"/>'; return fecha(h, W, H);
    }
    const pilha = /Empilhadas|area/.test(g.tipo), n = R.length, soma = R.map((_, i) => S.reduce((t, s) => t + (s.valores[i] || 0), 0)), todos = pilha ? soma : S.reduce((L, s) => L.concat(s.valores), []), mi = g.minimo !== undefined ? g.minimo : Math.min(0, ...todos), E = escala(mi, g.maximo !== undefined ? g.maximo : Math.max(mi + 1e-6, ...todos), 4), topo = E.topo;
    if (g.tipo === "barras") {
      const lb = Math.min(W * .56, Math.max(...R.map((t) => larg(t, F))) + 6), x0 = lb + 4, x1 = W - (g.rotulosDados ? 26 : 12), yb = y1 - 15, X = (v) => x0 + (Math.max(mi, Math.min(topo, v)) - mi) / (topo - mi) * (x1 - x0), sl = (yb - y0) / n; E.L.forEach((v) => { h += (g.gradeEixo === false ? "" : fio(X(v), y0, X(v), yb)) + T(X(v), y1 - 3, pt(v)); });
      R.forEach((t, i) => { const k = g.inverso ? i : n - 1 - i, y = y0 + sl * k, e = Math.min(sl * .7, 26) / S.length; h += T(lb, y + sl / 2 + 4, corta(t, lb), { a: "end" }); S.forEach((s, j) => { const yy = y + sl / 2 - e * S.length / 2 + e * j; h += caixa(x0, yy, X(s.valores[i]) - x0, e - 1, COR[j % 6]); if (g.rotulosDados) h += T(X(s.valores[i]) + 3, yy + e / 2 + 4, pt(s.valores[i]), { a: "start" }); }); }); return fecha(h + fio(x0, y0, x0, yb, "#9aa69f"), W, H);
    }
    const lb = Math.max(...E.L.map((v) => larg(pt(v), F))) + 7, x0 = lb + 3, x1 = W - 8;
    if (g.tipo === "dispersao") {
      const yb = y1 - 15, V = S.reduce((L, s) => L.concat(s.x), []), EX = escala(0, Math.max(...V, 1), 5), X = (v) => x0 + v / EX.topo * (x1 - x0 - 4), Y = (v) => yb - (v - mi) / (topo - mi) * (yb - y0 - 4); E.L.forEach((v) => { h += fio(x0, Y(v), x1, Y(v)) + T(lb, Y(v) + 4, pt(v), { a: "end" }); }); EX.L.forEach((v) => { h += fio(X(v), y0, X(v), yb) + T(X(v), y1 - 2, pt(v)); }); h += fio(x0, yb, x1, yb, "#9aa69f") + fio(x0, y0, x0, yb, "#9aa69f");
      S.forEach((s, j) => s.valores.forEach((v, i) => { h += '<circle cx="' + n1(X(s.x[i])) + '" cy="' + n1(Y(v)) + '" r="4.500" fill="' + COR[j % 6] + '" stroke="#fff"/>'; })); return fecha(h, W, H);
    }
    const sl = (x1 - x0) / n, gira = R.some((t) => larg(t, F) > sl + 1), alto = gira ? Math.min(44, Math.max(...R.map((t) => Math.min(larg(t, F), 62))) * .6 + 12) : 15, yb = y1 - alto, y9 = y0 + (g.rotulosDados ? 12 : 3), Y = (v) => yb - (Math.max(mi, Math.min(topo, v)) - mi) / (topo - mi) * (yb - y9); E.L.forEach((v) => { h += (g.gradeEixo === false ? "" : fio(x0, Y(v), x1, Y(v))) + T(lb, Y(v) + 4, pt(v), { a: "end" }); });
    R.forEach((t, i) => { const x = x0 + sl * (i + .5); h += gira ? T(x + 4, yb + 11, corta(t, 62), { a: "end", g: -35 }) : T(x, yb + 12, t); });
    if (g.tipo === "colunas" || g.tipo === "colunasEmpilhadas") R.forEach((_, i) => { const e = Math.min(sl * .72, 44), x = x0 + sl * (i + .5) - e / 2; let b = mi; S.forEach((s, j) => { const v = s.valores[i] || 0; if (pilha) { h += caixa(x, Y(b + v), e, Y(b) - Y(b + v), COR[j % 6]); b += v; } else { const w = e / S.length; h += caixa(x + w * j, Y(v), w - (S.length > 1 ? 1 : 0), yb - Y(v), COR[j % 6]); if (g.rotulosDados) h += T(x + w * (j + .5), Y(v) - 3, pt(v), { w: 800, c: "#26322b" }); } }); });
    else if (g.tipo === "area") { let b = R.map(() => 0); const px = (i) => n1(x0 + (n > 1 ? (x1 - x0) * i / (n - 1) : 0)); S.forEach((s, j) => { const c = b.map((q, i) => q + (s.valores[i] || 0)); h += '<path d="M' + c.map((q, i) => px(i) + " " + n1(Y(q))).join("L") + "L" + b.map((q, i) => px(i) + " " + n1(Y(q))).reverse().join("L") + 'Z" fill="' + COR[j % 6] + '" fill-opacity=".85"/>'; b = c; }); }
    else S.forEach((s, j) => { const p = s.valores.map((v, i) => [x0 + sl * (i + .5), Y(v)]); h += '<path d="M' + p.map((q) => n1(q[0]) + " " + n1(q[1])).join("L") + '" fill="none" stroke="' + COR[j % 6] + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'; p.forEach((q, i) => { h += '<circle cx="' + n1(q[0]) + '" cy="' + n1(q[1]) + '" r="3" fill="' + COR[j % 6] + '"/>'; if (g.rotulosDados) h += T(q[0], q[1] - 6, pt(s.valores[i]), { w: 800, c: "#26322b" }); }); });
    return fecha(h + fio(x0, yb, x1, yb, "#9aa69f"), W, H);
  }
  const fecha = (h, W, H) => '<svg class="grSvg" viewBox="0 0 ' + n1(W) + " " + n1(H) + '" width="' + n1(W) + '" height="' + n1(H) + '" font-family="Celo Sans,sans-serif" aria-hidden="true">' + h + "</svg>";
  function svgMini(m) { const V = m.valores, W = 54, H = 18, mi = Math.min(...V), ma = Math.max(...V), d = ma - mi || 1; if (m.tipo === "linha") { const p = V.map((v, i) => [4 + (W - 8) * i / Math.max(1, V.length - 1), H - 3 - (v - mi) / d * (H - 6)]); return '<svg class="miniG" viewBox="0 0 54 18" width="54" height="18" aria-hidden="true"><path d="M' + p.map((q) => n1(q[0]) + " " + n1(q[1])).join("L") + '" fill="none" stroke="#156082" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/></svg>'; } const w = (W - 6) / V.length, b = Math.min(0, mi); return '<svg class="miniG" viewBox="0 0 54 18" width="54" height="18" aria-hidden="true">' + V.map((v, i) => { const h = Math.max(2, (mi === ma ? 1 : (v - (mi > 0 ? mi * .6 : b)) / (ma - (mi > 0 ? mi * .6 : b))) * (H - 2)); return caixa(3 + w * i + 1, H - 1 - h, w - 2, h, "#156082"); }).join("") + "</svg>"; }
  /* o que o leitor de tela ouve */
  const fala = (g) => "Gráfico de " + NOME[g.tipo] + ": " + g.titulo + ". " + g.series.map((s) => (g.series.length > 1 ? s.nome + ", " : "") + g.rotulos.map((r, i) => r + " " + pt(s.valores[i])).join(", ")).join(". ");
  Object.assign(CA1, { grafico: { resolve, passo, mostra, estado, svg, svgMini, miniVals, fala, NOME, monta } });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
