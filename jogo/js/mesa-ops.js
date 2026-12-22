/* Cavaleiro A1: as operações que mudam a planilha (linhas, colunas, ver, escrever, abas), somadas à mesa.js.
   Cada uma é um passo escrito como dado, igual às teclas: "Ctrl+Menos", {txt:"OK"}, {ctrl:"B6"}, {op:"congelar"}, {troca:["RH","Pessoas"]}.
   Devolve false quando o Excel também não faria nada, e deixa em M.aviso o motivo. Bloco novo com comando novo entra aqui. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1, Me = CA1.mesa, P = raiz.PlanilhaPalco, { at, sel, por, end, lerEnd, lerFaixa } = Me, K = 20000;
  const nao = (M, t) => { M.aviso = t; return false; };
  const caixas = (M) => { const s = sel(M); return [{ r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2 }].concat(s.outras || []); };
  const linhaToda = (s) => s.c1 === 0 && s.c2 === P.MAXC - 1, colunaToda = (s) => s.r1 === 0 && s.r2 === P.MAXR - 1;
  const cheio = (v) => v !== null && v !== undefined && v !== "";
  /* as cores das células andam junto quando entra ou sai linha */
  function andaTom(A, eixo, ini, n) { const T = {}; for (const id in A.tom) { const q = lerEnd(id), k = eixo === "lin" ? 0 : 1; if (n < 0 && q[k] >= ini && q[k] < ini - n) continue; if (n > 0 ? q[k] >= ini : q[k] >= ini - n) q[k] += n; T[end(q[0], q[1])] = A.tom[id]; } A.tom = T; }
  function estrutura(M, n) { const s = sel(M), A = at(M), lin = linhaToda(s), col = colunaToda(s); if (lin === col) return nao(M, "Selecione antes a linha ou a coluna inteira."); if (s.outras) return nao(M, "Uma área por vez."); const eixo = lin ? "lin" : "col", ini = lin ? s.r1 : s.c1, q = (lin ? s.r2 : s.c2) - ini + 1; if (n > 0) A.a.insere(eixo, ini, q); else A.a.exclui(eixo, ini, q); andaTom(A, eixo, ini, n * q); M.clip = null; A.a.pasta.marcaSujo(); return true; }
  function limpa(M) { const a = at(M).a; let t = false; caixas(M).forEach((s) => a.m.forEach((x, k) => { const r = Math.floor(k / K), c = k % K; if (r >= s.r1 && r <= s.r2 && c >= s.c1 && c <= s.c2 && (x.f || cheio(x.v))) { x.v = null; x.f = null; x.ast = null; x.gen = 0; t = true; } })); a.pasta.marcaSujo(); return t || nao(M, "Não havia nada para apagar aqui."); }
  function oculta(M, eixo, v) { const a = at(M).a; let t = false; caixas(M).forEach((s) => { const o = eixo === "lin" ? a.linOculta : a.colOculta, u = eixo === "lin" ? [s.r1, s.r2] : [s.c1, s.c2]; if (v) { if (u[1] - u[0] > 400) return; for (let i = u[0]; i <= u[1]; i++) if (!o[i]) { o[i] = true; t = true; } } else Object.keys(o).forEach((i) => { if (o[i] && +i >= u[0] && +i <= u[1]) { delete o[i]; t = true; } }); }); return t; }
  /* ---- escrever: M.edita é a célula aberta */
  const abre = (M, t) => { M.edita = { t }; return true; };
  function grava(M, todas) { const a = at(M).a, s = sel(M), v = M.edita.t; M.edita = null; if (!todas) { a.escreveValor(s.ar, s.ac, v); a.pasta.marcaSujo(); return; } caixas(M).forEach((q) => { for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) a.escreveValor(r, c, v); }); a.pasta.marcaSujo(); }
  function desce(M) { const s = sel(M); if (s.r1 === s.r2 && s.c1 === s.c2 && !s.outras) { por(M, s.ar + 1, s.ac); return; } const L = []; (s.outras || []).concat([s]).forEach((q) => { for (let c = q.c1; c <= q.c2; c++) for (let r = q.r1; r <= q.r2; r++) L.push([r, c]); }); const i = L.findIndex((q) => q[0] === s.ar && q[1] === s.ac), n = L[(i + 1) % L.length]; at(M).sel = Object.assign({}, s, { ar: n[0], ac: n[1], pr: n[0], pc: n[1] }); }
  /* ---- recortar e encaixar: empurra as vizinhas e fecha o lugar de onde saiu */
  function encaixa(M) {
    const c = M.clip, a = at(M).a, s = sel(M); if (!c || !c.corta) return nao(M, "Antes é preciso recortar com Ctrl + X."); if (c.a !== a) return nao(M, "Aqui, encaixe na mesma aba.");
    const q = c.q, deLado = s.r1 === q.r1 && s.c1 !== q.c1, vert = !deLado, T = vert ? s.r1 : s.c1, i1 = vert ? q.r1 : q.c1, i2 = vert ? q.r2 : q.c2; if (T >= i1 && T <= i2 + 1) return nao(M, "Escolha outro lugar para encaixar."); const u = a.usado(), f = Math.max(vert ? u.r2 : u.c2, T, i2), pega = (i, j) => vert ? a.valor(i, j) : a.valor(j, i), poe = (i, j, v) => vert ? a.escreveValor(i, j, v) : a.escreveValor(j, i, v), j1 = vert ? q.c1 : q.r1, j2 = vert ? Math.min(q.c2, Math.max(u.c2, q.c1)) : q.r2;
    const ord = []; for (let i = Math.min(i1, T); i <= f; i++) if (i < i1 || i > i2) { if (i === T) for (let k = i1; k <= i2; k++) ord.push(k); ord.push(i); } if (T > f) for (let k = i1; k <= i2; k++) ord.push(k);
    for (let j = j1; j <= j2; j++) { const V = ord.map((i) => pega(i, j)); V.forEach((v, n) => poe(Math.min(i1, T) + n, j, v)); } const novo = Math.min(i1, T) + ord.indexOf(i1), n = { r1: vert ? novo : q.r1, r2: vert ? novo + i2 - i1 : q.r2, c1: vert ? q.c1 : novo, c2: vert ? q.c2 : novo + i2 - i1 }; at(M).sel = Object.assign(n, { ar: n.r1, ac: n.c1, pr: n.r1, pc: n.c1 }); M.clip = null; a.pasta.marcaSujo(); return true;
  }
  function cola(M) { const c = M.clip; if (!c) return nao(M, "Não há nada copiado."); const a = at(M).a, s = sel(M), q = c.q, V = []; for (let r = q.r1; r <= q.r2; r++) for (let j = q.c1; j <= Math.min(q.c2, q.c1 + 60); j++) V.push([r - q.r1, j - q.c1, c.a.valor(r, j)]); if (c.corta) { V.forEach((v) => c.a.escreveValor(q.r1 + v[0], q.c1 + v[1], null)); M.clip = null; } V.forEach((v) => a.escreveValor(s.r1 + v[0], s.c1 + v[1], v[2])); at(M).sel = { r1: s.r1, c1: s.c1, r2: s.r1 + q.r2 - q.r1, c2: s.c1 + q.c2 - q.c1, ar: s.r1, ac: s.c1, pr: s.r1, pc: s.c1 }; a.pasta.marcaSujo(); return true; }
  /* ---- abas */
  const selN = () => ({ r1: 0, c1: 0, r2: 0, c2: 0, ar: 0, ac: 0, pr: 0, pc: 0 }), existe = (M, n) => M.abas.some((x) => x.nome.toLowerCase() === String(n).toLowerCase());
  const livre = (M, base, f) => { let i = f; const n = () => base.includes("#") ? base.replace("#", i) : base; while (existe(M, n())) i++; return n(); };
  function ordena(M) { M.pasta.abas = M.abas.map((x) => x.a); }
  function poeAba(M, nome, pos) { const a = M.pasta.novaAba(nome); M.abas.splice(pos, 0, { a, nome, tom: {}, sel: selN() }); ordena(M); return M.abas[pos]; }
  function copiaAba(M) { const O = at(M), N = poeAba(M, livre(M, O.nome.replace(/ \(\d+\)$/, "") + " (#)", 2), M.i + 1); O.a.m.forEach((x, k) => { const r = Math.floor(k / K), c = k % K; if (x.f) N.a.escreveFormula(r, c, x.f); else N.a.escreveValor(r, c, x.v); }); N.a.linOculta = Object.assign({}, O.a.linOculta); N.a.colOculta = Object.assign({}, O.a.colOculta); N.a.congela = Object.assign({}, O.a.congela); N.a.grade = O.a.grade; N.tom = Object.assign({}, O.tom); N.sel = Object.assign({}, O.sel); N.vis = O.vis && O.vis.slice(); M.i++; M.pasta.marcaSujo(); return true; }
  function renomeia(M, n, i) { const x = M.abas[i === undefined ? M.i : i]; if (existe(M, n) && x.nome !== n) return nao(M, "Já existe uma aba com esse nome."); if (/[\\/?*\[\]:]/.test(n)) return nao(M, "O nome da aba não aceita : / \\ ? * [ ]."); if (x.nome === n) return false; const velho = x.nome; M.pasta.abas.forEach((a) => a.m.forEach((c) => { if (c.f && c.f.includes(velho)) { c.f = c.f.split(velho + "!").join(n + "!"); c.ast = null; } })); x.nome = x.a.nome = n; M.pasta.marcaSujo(); return true; }
  function excluiAba(M, i) { if (M.abas.length < 2) return nao(M, "A pasta precisa de pelo menos uma aba."); const k = i === undefined ? M.i : i, x = M.abas.splice(k, 1)[0]; M.pasta.removeAba(x.a); ordena(M); if (M.i > k || M.i >= M.abas.length) M.i--; M.pasta.marcaSujo(); return true; }
  function troca(M, de, por_) { const a = at(M).a, s = sel(M), uma = s.r1 === s.r2 && s.c1 === s.c2 && !s.outras, C = caixas(M), re = new RegExp(String(de).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"); let n = 0; a.m.forEach((x, k) => { const r = Math.floor(k / K), c = k % K; if (x.f || !cheio(x.v)) return; if (!uma && !C.some((q) => r >= q.r1 && r <= q.r2 && c >= q.c1 && c <= q.c2)) return; const t = String(x.v), t2 = t.replace(re, por_); if (t2 !== t) { a.escreveValor(r, c, t2); n++; } }); a.pasta.marcaSujo(); M.trocas = n; return n > 0 || nao(M, "O Excel não achou nada para trocar."); }

  function extra(M, p) {
    const s = sel(M), A = at(M), a = A.a; M.aviso = "";
    if (typeof p === "string") {
      if (M.edita) { /* célula aberta: só valem as teclas de quem está escrevendo */
        if (p === "Enter") { grava(M); desce(M); return true; } if (p === "Ctrl+Enter") { grava(M, true); return true; } if (p === "Alt+Enter") { M.edita.t += "\n"; return true; } if (p === "Escape") { M.edita = null; return true; }
        if (p === "Backspace") { if (!M.edita.t) return false; M.edita.t = M.edita.t.slice(0, -1); return true; } if (p === "Delete") return nao(M, "O cursor está no fim do texto. Delete apaga o que vem depois dele."); return nao(M, "A célula está aberta. Termine de escrever antes.");
      }
      switch (p) {
        case "Shift+Space": case "Ctrl+Space": { const l = p[0] === "S"; if (s.outras) return nao(M, "Uma área por vez."); if (l ? linhaToda(s) : colunaToda(s)) return false; A.sel = Object.assign({}, s, l ? { c1: 0, c2: P.MAXC - 1 } : { r1: 0, r2: P.MAXR - 1 }, { pr: s.ar, pc: s.ac }); return true; }
        case "Ctrl+Menos": return estrutura(M, -1);
        case "Ctrl+Shift+Mais": return M.clip && M.clip.corta ? encaixa(M) : estrutura(M, 1);
        case "Delete": return limpa(M);
        case "Ctrl+9": return oculta(M, "lin", true); case "Ctrl+0": return oculta(M, "col", true);
        case "F2": { const v = a.valor(s.ar, s.ac); return abre(M, cheio(v) ? String(v) : ""); }
        case "Enter": desce(M); return true; case "Ctrl+Enter": case "Alt+Enter": return nao(M, "Sem nada escrito, este comando não faz nada.");
        case "Backspace": return abre(M, "");
        case "Ctrl+X": case "Ctrl+C": if (s.outras) return nao(M, "Uma área por vez."); M.clip = { a, q: { r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2 }, corta: p === "Ctrl+X" }; return true;
        case "Ctrl+V": return cola(M);
        case "Shift+F11": poeAba(M, livre(M, "Planilha#", 1), M.i); return true;
      }
      if (/^Shift\+Arrow(Up|Down)$/.test(p) && linhaToda(s)) { const r = Math.max(0, s.pr + (p.endsWith("Down") ? 1 : -1)); A.sel = { ar: s.ar, ac: s.ac, pr: r, pc: s.ac, r1: Math.min(s.ar, r), r2: Math.max(s.ar, r), c1: 0, c2: P.MAXC - 1 }; return true; }
      if (/^Shift\+Arrow(Left|Right)$/.test(p) && colunaToda(s)) { const c = Math.max(0, s.pc + (p.endsWith("Right") ? 1 : -1)); A.sel = { ar: s.ar, ac: s.ac, pr: s.ar, pc: c, c1: Math.min(s.ac, c), c2: Math.max(s.ac, c), r1: 0, r2: P.MAXR - 1 }; return true; }
      return undefined;
    }
    if (p.txt !== undefined) { if (M.edita) M.edita.t += p.txt; else abre(M, String(p.txt)); return true; }
    if (M.edita && (p.op || p.troca || p.ctrl || p.renomeia)) return nao(M, "A célula está aberta. Termine de escrever antes.");
    if (M.edita && p.em) { grava(M); return undefined; }
    if (p.faixa) { const [x, y] = p.faixa.split(":"), l = /^\d/.test(x); A.sel = l ? { r1: x - 1, r2: y - 1, c1: 0, c2: P.MAXC - 1, ar: x - 1, ac: 0, pr: x - 1, pc: 0 } : { r1: 0, r2: P.MAXR - 1, c1: P.colNum(x) - 1, c2: P.colNum(y) - 1, ar: 0, ac: P.colNum(x) - 1, pr: 0, pc: P.colNum(x) - 1 }; return true; }
    if (p.ctrl && typeof p.ctrl === "string") { const q = lerFaixa(p.ctrl), L = caixas(M); if (L.some((x) => x.r1 === q.r1 && x.c1 === q.c1 && x.r2 === q.r2 && x.c2 === q.c2)) return false; A.sel = Object.assign({}, q, { ar: q.r1, ac: q.c1, pr: q.r2, pc: q.c2, outras: L.reverse() }); return true; }
    if (p.troca) return troca(M, p.troca[0], p.troca[1]);
    if (p.renomeia) return renomeia(M, p.renomeia);
    if (p.vaiAba) { const i = M.abas.findIndex((x) => x.nome === p.vaiAba); if (i < 0 || i === M.i) return false; M.i = i; return true; }
    if (p.moveAba !== undefined) { const x = M.abas.splice(M.i, 1)[0]; M.abas.splice(p.moveAba, 0, x); const mudou = M.i !== p.moveAba; M.i = p.moveAba; ordena(M); return mudou; }
    switch (p.op) {
      case "reexibir": { const l = oculta(M, "lin", false), c = oculta(M, "col", false); return l || c || nao(M, "Não há nada oculto dentro da seleção."); }
      case "congelar": { const g = a.congela; if (g.l || g.c) { a.congela = { l: 0, c: 0 }; return true; } a.congela = { l: s.ar, c: s.ac }; if (A.vis) A.vis = [Math.max(A.vis[0], s.ar), Math.max(A.vis[1], s.ac)]; return s.ar + s.ac > 0 || nao(M, "Em A1 não há nada acima nem à esquerda."); }
      case "grade": a.grade = !a.grade; return true;
      case "encaixa": return encaixa(M);
      case "copiaAba": return copiaAba(M);
      case "excluiAba": return excluiAba(M);
    }
    return undefined;
  }
  const NOMES = { reexibir: "Botão direito, Reexibir", congelar: "Congelar Painéis", grade: "Linhas de Grade", encaixa: "Inserir Recortadas", copiaAba: "Ctrl + arrastar a aba", excluiAba: "Botão direito, Excluir aba" };
  function mostra(p) { if (typeof p === "string") return null; if (p.nome) return p.nome; if (p.faixa) return "Selecionar " + p.faixa; if (p.txt !== undefined) return "Digite " + p.txt; if (typeof p.ctrl === "string") return "Ctrl + clique em " + p.ctrl; if (p.troca) return "Ctrl + U, " + p.troca[0] + " por " + p.troca[1]; if (p.renomeia) return "Nomear " + p.renomeia; if (p.vaiAba) return "Aba " + p.vaiAba; if (p.moveAba !== undefined) return "Arrastar a aba"; if (p.op) return NOMES[p.op]; return null; }

  /* ---- retrato da pasta, para comparar com o pedido (o que está nas células, oculto, congelado, grade, nomes e ordem) */
  function estado(M) { M.pasta.garante(); return JSON.stringify(M.abas.map((x) => { const L = []; x.a.m.forEach((q, k) => { const r = Math.floor(k / K), c = k % K, v = x.a.valor(r, c); if (cheio(v)) L.push([k, typeof v === "object" ? "#" : v]); }); const o = (z) => Object.keys(z).filter((i) => z[i]).map(Number).sort((i, j) => i - j); return [x.nome, L.sort((p, q) => p[0] - q[0]), o(x.a.linOculta), o(x.a.colOculta), x.a.congela.l, x.a.congela.c, x.a.grade]; })); }
  const areas = (M) => caixas(M).map((q) => Me.faixa(q)).sort().join();
  const marca = (M) => estado(M) + "|" + M.i + "|" + areas(M) + "|" + end(sel(M).ar, sel(M).ac) + "|" + (M.edita ? "e" + M.edita.t : "") + "|" + (M.clip ? JSON.stringify(M.clip.q) + M.clip.corta : "");
  /* ---- foto e volta: a mesa inteira, com abas criadas ou excluídas */
  function foto(M) { return { i: M.i, edita: M.edita && { t: M.edita.t }, clip: M.clip, st: Object.assign({}, M.st), abas: M.abas.map((x) => { const m = new Map(); x.a.m.forEach((c, k) => m.set(k, Object.assign({}, c, { ast: undefined, res: undefined, gen: 0 }))); return { x, a: x.a, m, nome: x.nome, tom: Object.assign({}, x.tom), sel: x.sel, vis: x.vis && x.vis.slice(), lo: Object.assign({}, x.a.linOculta), co: Object.assign({}, x.a.colOculta), cg: Object.assign({}, x.a.congela), grade: x.a.grade }; }) }; }
  function volta(M, f) { M.i = f.i; M.edita = f.edita && { t: f.edita.t }; M.clip = f.clip; M.st = Object.assign({}, f.st); M.abas = f.abas.map((q) => { const m = new Map(); q.m.forEach((c, k) => m.set(k, Object.assign({}, c))); q.a.m = m; q.a.nome = q.nome; q.a.linOculta = Object.assign({}, q.lo); q.a.colOculta = Object.assign({}, q.co); q.a.congela = Object.assign({}, q.cg); q.a.grade = q.grade; return Object.assign(q.x, { nome: q.nome, tom: Object.assign({}, q.tom), sel: q.sel, vis: q.vis && q.vis.slice() }); }); ordena(M); M.pasta.marcaSujo(); M.pasta.garante(); }
  Object.assign(Me, { extra, mostraExtra: mostra, estado, areas, marca, foto, volta, caixas, andaTom, poeAba, excluiAba, renomeia, ordena, linhaToda, colunaToda });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
