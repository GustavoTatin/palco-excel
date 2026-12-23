/* Cavaleiro A1: Teste de Hipóteses. Atingir Meta, Tabela de Dados e Cenários, com o motor fazendo cada conta. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, P = raiz.PlanilhaPalco, at = Me.at, nao = (M, t) => { M.aviso = t; return false; }, sujo = (M) => { M.pasta.marcaSujo(); M.pasta.garante(); }, N = (v) => typeof v === "number";
  const cel = (M, id) => { const q = Me.lerEnd(id); return at(M).a.cel(q[0], q[1]); }, val = (M, id) => { const q = Me.lerEnd(id), v = at(M).a.valor(q[0], q[1]); return v; }, poe = (M, id, v) => { const q = Me.lerEnd(id); at(M).a.escreveValor(q[0], q[1], v); }, conta = (M, id, muda, x) => { poe(M, muda, x); sujo(M); return val(M, id); };
  function atinge(M, d) {
    const f = cel(M, d.em), m = cel(M, d.muda); if (!f || !f.f) return nao(M, "A primeira célula precisa ter uma fórmula."); if (m && m.f) return nao(M, "A célula que muda precisa ser um número digitado."); const x0 = +val(M, d.muda) || 0, g = (x) => { const v = conta(M, d.em, d.muda, x); return N(v) ? v - d.valor : NaN; };
    let a = x0, fa = g(a), b = x0 ? x0 * 1.01 : 1, fb = g(b); for (let i = 0; i < 80 && Math.abs(fb) > 1e-10; i++) { if (!isFinite(fb) || !isFinite(fa) || fb === fa) break; const c = b - fb * (b - a) / (fb - fa); a = b; fa = fb; b = c; fb = g(b); }
    if (!isFinite(fb) || Math.abs(fb) > 1e-4) { poe(M, d.muda, x0); sujo(M); return nao(M, "O Excel não achou uma resposta mudando essa célula."); } poe(M, d.muda, Math.round(b * 1e8) / 1e8); sujo(M); return true;
  }
  /* canto com a fórmula; em cima os valores que entram em `linha`, ao lado os que entram em `coluna` */
  function tabDados(M, d) {
    const a = at(M).a, q = Me.lerFaixa(d.em), canto = (r, c) => { const k = a.cel(r, c); return k && k.f; }, lin = d.linha, col = d.coluna, v0 = [lin, col].map((k) => k && val(M, k)); if ([lin, col].some((k) => k && (cel(M, k) || {}).f)) return nao(M, "A célula de entrada precisa ser um número digitado."); const doLado = !lin; if (!(doLado ? canto(q.r1, q.c1 + 1) : canto(q.r1, q.c1))) return nao(M, "Falta a fórmula no canto do quadro. Marque o quadro inteiro.");
    const R = []; for (let r = q.r1 + 1; r <= q.r2; r++) for (let c = q.c1 + 1; c <= q.c2; c++) { if (lin) poe(M, lin, a.valor(q.r1, c)); if (col) poe(M, col, a.valor(r, q.c1)); sujo(M); R.push([r, c, a.valor(...(doLado ? [q.r1, c] : [q.r1, q.c1]))]); if (lin) poe(M, lin, v0[0]); if (col) poe(M, col, v0[1]); }
    R.forEach(([r, c, v]) => a.escreveValor(r, c, v && v.e ? v.e : v)); at(M).td = (at(M).td || []).concat({ em: d.em, linha: lin, coluna: col }); sujo(M); return true;
  }
  const guarda = (M, d) => { if (Object.keys(d.valores).some((k) => (cel(M, k) || {}).f)) return nao(M, "O cenário guarda números digitados, e não fórmulas."); M.cen = (M.cen || []).filter((c) => c.nome !== d.nome).concat({ nome: d.nome, valores: Object.assign({}, d.valores) }); return true; };
  function mostraC(M, n) { const c = (M.cen || []).find((x) => x.nome === n); if (!c) return nao(M, "Esse cenário ainda não foi guardado."); for (const k in c.valores) poe(M, k, c.valores[k]); sujo(M); return true; }
  function resumo(M, em) {
    const L = M.cen || []; if (!L.length) return nao(M, "Guarde um cenário antes do resumo."); if (!(cel(M, em) || {}).f) return nao(M, "O resultado precisa ser uma célula com fórmula."); const A = at(M), ks = [...new Set([].concat(...L.map((c) => Object.keys(c.valores))))], v0 = ks.map((k) => val(M, k)), nf = (k) => (cel(M, k) || {}).nf, T = [ks.concat(em).map((k) => val(M, k))];
    L.forEach((c) => { for (const k in c.valores) poe(M, k, c.valores[k]); sujo(M); T.push(ks.concat(em).map((k) => val(M, k))); ks.forEach((k, i) => poe(M, k, v0[i])); }); sujo(M); const F = ks.concat(em).map(nf), S = Me.poeAba(M, "Resumo do cenário", M.i); S.vis = [0, 0]; S.larga = { A: .3, B: 1.4 }; const s = S.a, tr = (k) => "$" + k.replace(/(\d)/, "$$$1"); ["Resumo do cenário", "Valores atuais:"].concat(L.map((c) => c.nome)).forEach((t, j) => { s.escreveValor(1, 1 + j, t); S.tom[Me.end(1, 1 + j)] = "cab"; });
    ks.concat(em).forEach((k, i) => { s.escreveValor(2 + i, 1, tr(k)); T.forEach((l, j) => { s.escreveValor(2 + i, 2 + j, l[i]); if (F[i]) s.garante(2 + i, 2 + j).nf = F[i]; }); }); M.i = M.abas.indexOf(S); Me.por(M, 1, 1); sujo(M); return true;
  }
  const passo = (M, p) => !p ? undefined : p.atinge ? atinge(M, p.atinge) : p.tabDados ? tabDados(M, p.tabDados) : p.cenario ? guarda(M, p.cenario) : p.mostraCen ? mostraC(M, p.mostraCen) : p.resumoCen ? resumo(M, p.resumoCen) : undefined;
  const br = (v, M, k) => { const x = String(v).replace(".", ","); return x; };
  const mostra = (p) => p.atinge ? "Atingir Meta: " + p.atinge.em + " = " + br(p.atinge.valor) + ", muda " + p.atinge.muda : p.tabDados ? "Tabela de Dados: " + [p.tabDados.linha && "linha " + p.tabDados.linha, p.tabDados.coluna && "coluna " + p.tabDados.coluna].filter(Boolean).join(", ") : p.cenario ? "Guardar " + p.cenario.nome + ": " + Object.keys(p.cenario.valores).map((k) => k + " = " + br(p.cenario.valores[k])).join(", ") : p.mostraCen ? "Mostrar " + p.mostraCen : p.resumoCen ? "Resumo, com " + p.resumoCen : null;
  const estado = (M) => (M.cen || []).length ? [JSON.stringify(M.cen.slice().sort((a, b) => a.nome < b.nome ? -1 : 1))] : [], foto = (M) => ({ cen: (M.cen || []).slice(), td: M.abas.map((x) => [x, x.td]) }), volta = (M, f) => { M.cen = f.cen.slice(); f.td.forEach(([x, t]) => { x.td = t; }); };
  Object.assign(CA1, { hipoteses: { passo, mostra, estado, foto, volta } });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
