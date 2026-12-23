/* Cavaleiro A1: a grade de critérios (várias células em um gesto), o Filtro Avançado e o Subtotal. As contas BD são do motor. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, P = raiz.PlanilhaPalco, at = Me.at, end = Me.end, nao = (M, t) => { M.aviso = t; return false; }, txt = (v) => String(v === null || v === undefined ? "" : v).toLowerCase();
  const sujo = (M) => { M.pasta.marcaSujo(); M.pasta.garante(); };
  const bloco = (a, q) => { const L = []; for (let r = q.r1; r <= q.r2; r++) { const x = []; for (let c = q.c1; c <= q.c2; c++) x.push(a.valor(r, c)); L.push(x); } return L; };
  /* escreve a pergunta na grade: {E2:"Mogi", F2:"ouro"} */
  function grade(M, g) { const a = at(M).a; for (const id in g) { const q = Me.lerEnd(id), v = g[id]; if (typeof v === "string" && /^=./.test(v)) { let f; try { f = P.ptParaEn(v); P.parse(f); } catch (e) { return nao(M, "O Excel não aceita essa conta escrita assim."); } a.escreveFormula(q[0], q[1], f); } else a.escreveValor(q[0], q[1], v); } sujo(M); return true; }
  /* mesma linha é E, linhas diferentes é OU, linha vazia deixa passar todo mundo */
  function passa(cab, linha, K) { if (K.length < 2) return true; const kc = K[0].map(txt); return K.slice(1).some((q) => q.every((cv, i) => { if (cv === null || cv === "") return true; const c = cab.indexOf(kc[i]); return c >= 0 && P.criterioBD(cv)(linha[c]); })); }
  function avancado(M, d) {
    const a = at(M).a, L = bloco(a, Me.lerFaixa(d.em)), K = bloco(a, Me.lerFaixa(d.grade)), cab = L[0].map(txt), p = Me.lerEnd(d.para), kc = K[0].map(txt); if (kc.some((x) => x && !cab.includes(x)) || !kc.some((x) => x)) return nao(M, "O intervalo de critérios precisa começar pelo título, igual ao da tabela.");
    L.filter((q, i) => !i || passa(cab, q, K)).forEach((q, i) => q.forEach((v, j) => { a.escreveValor(p[0] + i, p[1] + j, v); const A = at(M), id = end(p[0] + i, p[1] + j); if (i) delete A.tom[id]; else A.tom[id] = "cab"; })); Me.por(M, p[0], p[1]); sujo(M); return true;
  }
  /* um total a cada mudança do grupo e o geral no fim; quem está separado ganha dois totais, como no Excel */
  function subtot(M, d) {
    const A = at(M), a = A.a, q = a.regiao(Me.sel(M).ar, Me.sel(M).ac), cg = Me.lerEnd(d.por + "1")[1], cs = Me.lerEnd(d.soma + "1")[1], S = P.colLetra(cs + 1), linhas = bloco(a, { r1: q.r1 + 1, c1: q.c1, r2: q.r2, c2: q.c2 }); if (linhas.some((x) => / Total$|^Total Geral$/.test(x[cg - q.c1]))) return nao(M, "Os totais já estão aí.");
    let r = q.r1 + 1, ini = r; const total = (nome, f) => { for (let c = q.c1; c <= q.c2; c++) { a.escreveValor(r, c, null); A.tom[end(r, c)] = "cab"; } a.escreveValor(r, cg, nome); a.escreveFormula(r, cs, f); r++; };
    linhas.forEach((x, i) => { x.forEach((v, j) => { a.escreveValor(r, q.c1 + j, v); A.tom[end(r, q.c1 + j)] = "cheia"; }); r++; const g = x[cg - q.c1], prox = linhas[i + 1]; if (!prox || txt(prox[cg - q.c1]) !== txt(g)) { total(g + " Total", "=SUBTOTAL(9," + S + (ini + 1) + ":" + S + r + ")"); ini = r; } });
    total("Total Geral", "=SUBTOTAL(9," + S + (q.r1 + 2) + ":" + S + r + ")"); sujo(M); return true;
  }
  function passo(M, p) { return p.grade ? grade(M, p.grade) : p.avancado ? avancado(M, p.avancado) : p.subtot ? subtot(M, p.subtot) : undefined; }
  const mostra = (p) => p.grade ? Object.keys(p.grade).map((k) => p.grade[k] + " em " + k).join(", ") : p.avancado ? "Avançado: critérios " + p.avancado.grade : p.subtot ? "Subtotal: a cada " + p.subtot.por + ", somar " + p.subtot.soma : null;
  Object.assign(CA1, { consultas: { passo, mostra, estado: () => [], foto: () => null, volta: () => {} } });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
