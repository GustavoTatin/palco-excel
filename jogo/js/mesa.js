/* Cavaleiro A1: a mini planilha das lutas, sem nada de tela.
   Usa o mesmo motor do app do PALCO (pasta motor/), então Ctrl+seta, região atual, última célula usada, alça e mover
   se comportam como no Excel. A tela (folhinha.js), os problemas e os testes usam estas mesmas funções. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco;
  const SETA = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] };
  const NOME = { ArrowDown: "↓", ArrowUp: "↑", ArrowRight: "→", ArrowLeft: "←", PageDown: "Page Down", PageUp: "Page Up", Space: "Espaço", Menos: "-", Mais: "+", Igual: "=", Aspa: "'", Colchete: "[", Escape: "Esc" };
  const nomeTecla = (t) => t.split("+").map((x) => NOME[x] || x).join(" + ");
  const end = (r, c) => P.colLetra(c + 1) + (r + 1);
  function lerEnd(t) { const m = /^\$?([A-Z]{1,3})\$?(\d{1,7})$/.exec(String(t).trim().toUpperCase()); if (!m) return null; const c = P.colNum(m[1]) - 1, r = +m[2] - 1; return r >= 0 && r < P.MAXR && c < P.MAXC ? [r, c] : null; }
  function lerFaixa(t) { const [a, b] = String(t).split(":"), p = lerEnd(a), q = lerEnd(b || a); return p && q ? { r1: Math.min(p[0], q[0]), c1: Math.min(p[1], q[1]), r2: Math.max(p[0], q[0]), c2: Math.max(p[1], q[1]) } : null; }
  /* o que o Gerenciador de Nomes guarda: endereço fica como está, LAMBDA vem escrita em português */
  const refDe = (t) => "=" + (/^LAMBDA/.test(t) ? P.ptParaEn("=" + t).replace(/^=/, "") : t);
  const faixa = (s) => end(s.r1, s.c1) + (s.r1 === s.r2 && s.c1 === s.c2 ? "" : ":" + end(s.r2, s.c2));

  /* abas: [{nome, cel:{A1:valor}, tom:{A1:"trilha"}}] */
  function novaMesa(def) {
    P.HOJE = def.hoje || 46378; /* no jogo, como nos roteiros, hoje é 22/12/2026 */ const p = new P.Pasta(), M = { nomeT: def.nomeT, lugarS: def.lugarS, lugarC: def.lugarC, papel: def.papel ? 1 : 0, lugarP: def.lugarP, lugar: def.lugar, hoje: P.HOJE, pasta: p, abas: [], i: def.aba || 0, linhas: def.linhas || 8, toques: 0, lerF: !!def.lerF, st: { media: 1, contagem: 1, soma: 1 }, hist: [] };
    def.abas.forEach((d, k) => { const a = k ? p.novaAba(d.nome) : p.abas[0]; a.nome = d.nome; a.cfs = (d.cfs || []).map((z) => { const q = lerFaixa(z.em), o = Object.assign({ r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2 }, z); delete o.em; return o; }); a.valids = (d.valids || []).map((z) => { const q = lerFaixa(z.em), o = Object.assign({ r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2 }, z); delete o.em; return o; }); for (const id in d.cel) { const q = lerEnd(id); const v = d.cel[id]; a.escreveValor(q[0], q[1], v); if (typeof v === "string" && v[0] === "'") a.garante(q[0], q[1]).v = v.slice(1); } for (const fx in d.nf || {}) { const q = lerFaixa(fx); for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) a.garante(r, c).nf = d.nf[fx]; } M.abas.push({ a, ctl: d.ctl || null, pag: d.pagina || null, notas: d.notas || null, links: d.links || null, larga: d.largas, gr: d.graficos || null, minis: d.minis || null, nome: d.nome, tom: Object.assign({}, d.tom), sel: d.cursor ? ((q) => ({ r1: q[0], c1: q[1], r2: q[0], c2: q[1], ar: q[0], ac: q[1], pr: q[0], pc: q[1] }))(lerEnd(d.cursor)) : { r1: 0, c1: 0, r2: 0, c2: 0, ar: 0, ac: 0, pr: 0, pc: 0 }, estreita: (d.estreitas || []).reduce((o, l) => { o[P.colNum(l) - 1] = 1; return o; }, {}) }); for (const fx in d.fmt || {}) { const q = lerFaixa(fx); for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) { const x = a.garante(r, c); x.fmt = Object.assign({}, x.fmt, d.fmt[fx]); } } (d.mesclas || []).forEach((m) => { const q = lerFaixa(m); a.mesclas.push({ r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2 }); }); });
    if (def.some) { (def.some.linhas || []).forEach((i) => { M.abas[0].a.linOculta[i] = true; }); (def.some.colunas || []).forEach((i) => { M.abas[0].a.colOculta[i] = true; }); }
    def.abas.forEach((d, i) => { if (d.tabelas) CA1.tabelas.poeTabelas(M, M.abas[i], d.tabelas); if (d.segm) M.abas[i].segm = d.segm; if (d.protegida) p.abas[i].protegida = true; (d.livres || []).forEach((f) => { const q = lerFaixa(f); for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) p.abas[i].garante(r, c).livre = 1; }); }); if (def.pastaProt) M.pastaProt = 1; for (const n in def.nomes || {}) p.defineNome(n, refDe(def.nomes[n]), null); p.marcaSujo(); p.garante(); def.abas.forEach((d, i) => { if (d.din) CA1.dinamica.nasce(M, M.abas[i], d.din); }); if (def.rec || def.cons || def.apoio) CA1.receita.monta(M, def); if (def.macros) { M.macros = def.macros.map((z) => Object.assign({}, z)); } if (def.alerta) M.alerta = def.alerta; if (def.ia) M.ia = def.ia; if (def.cens) M.cen = def.cens.map((c) => Object.assign({}, c)); if (def.antes) { if (def.cursor) por(M, ...lerEnd(def.cursor)); def.antes.forEach((q) => faz(M, q)); }
    if (def.cursor) por(M, ...lerEnd(def.cursor)); return M;
  }
  const at = (M) => M.abas[M.i], sel = (M) => at(M).sel;
  function por(M, r, c) { at(M).sel = { r1: r, c1: c, r2: r, c2: c, ar: r, ac: c, pr: r, pc: c }; }
  function estica(M, r, c) { const s = sel(M); at(M).sel = { ar: s.ar, ac: s.ac, pr: r, pc: c, r1: Math.min(s.ar, r), r2: Math.max(s.ar, r), c1: Math.min(s.ac, c), c2: Math.max(s.ac, c) }; }
  const lim = (v, m) => Math.max(0, Math.min(m - 1, v));

  /* uma tecla, com Ctrl e Shift junto: "Ctrl+Shift+ArrowDown". Devolve true se a planilha entendeu */
  function tecla(M, t) {
    const ps = t.split("+"), k = ps.pop(), ctrl = ps.includes("Ctrl"), sh = ps.includes("Shift"), a = at(M).a, s = sel(M);
    const de = sh ? [s.pr, s.pc] : [s.ar, s.ac], vai = (r, c) => { r = lim(r, P.MAXR); c = lim(c, P.MAXC); if (sh) estica(M, r, c); else por(M, r, c); return true; };
    if (SETA[k]) { const [dr, dc] = SETA[k]; if (ctrl) { const q = a.pula(de[0], de[1], dr, dc); return vai(q[0], q[1]); } return vai(de[0] + dr, de[1] + dc); }
    if (k === "Home") return ctrl ? vai(0, 0) : vai(de[0], 0);
    if (k === "End") { if (!ctrl) return false; const u = a.usado(); return vai(u.r2, u.c2); }
    if (k === "PageDown" || k === "PageUp") { const d = k === "PageDown" ? 1 : -1; if (ctrl) { const n = M.i + d; if (n < 0 || n >= M.abas.length) return false; M.i = n; return true; } return vai(de[0] + d * M.linhas, de[1]); }
    if (ctrl && k === "T") { const q = a.regiao(s.ar, s.ac); at(M).sel = { r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2, ar: s.ar, ac: s.ac, pr: q.r2, pc: q.c2 }; return true; }
    return false;
  }
  /* F5 e Caixa de Nome */
  function irPara(M, t) { const q = lerFaixa(t); if (!q) return false; at(M).sel = { r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2, ar: q.r1, ac: q.c1, pr: q.r2, pc: q.c2 }; return true; }
  /* Ctrl+L: a partir do cursor, linha por linha, dá a volta no fim */
  function acha(M, t) { const a = at(M).a, s = sel(M), L = []; a.m.forEach((x, k) => { if (norm(x.v === null || x.v === undefined ? "" : x.v).includes(norm(t))) L.push([Math.floor(k / 20000), k % 20000]); }); if (!L.length) return false; L.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const d = L.find((q) => q[0] > s.ar || (q[0] === s.ar && q[1] > s.ac)) || L[0]; por(M, d[0], d[1]); return true; }
  /* o mouse: pegar pela borda move (com Ctrl copia), pela alça preenche, pelo meio seleciona */
  function arrasta(M, modo, r, c, ctrl) {
    const a = at(M).a, s = sel(M);
    if (modo === "meio") { estica(M, r, c); return true; }
    if (modo === "borda") { const dr = r - s.ar, dc = c - s.ac; if (!dr && !dc) return false; const n = { r1: s.r1 + dr, c1: s.c1 + dc, r2: s.r2 + dr, c2: s.c2 + dc }; if (n.r1 < 0 || n.c1 < 0) return false;
      const V = []; for (let i = s.r1; i <= s.r2; i++) for (let j = s.c1; j <= s.c2; j++) V.push([i + dr, j + dc, a.valor(i, j)]);
      if (!ctrl) for (let i = s.r1; i <= s.r2; i++) for (let j = s.c1; j <= s.c2; j++) a.escreveValor(i, j, null); V.forEach((v) => a.escreveValor(...v));
      at(M).sel = Object.assign(n, { ar: n.r1, ac: n.c1, pr: n.r2, pc: n.c2 }); a.pasta.marcaSujo(); return true; }
    if (modo === "alca") { const vert = Math.max(r - s.r2, s.r1 - r) >= Math.max(c - s.c2, s.c1 - c), rr = vert ? r : s.r2, cc = vert ? s.c2 : c; if (rr >= s.r1 && rr <= s.r2 && cc >= s.c1 && cc <= s.c2) return false;
      a.preenche(s.r1, s.c1, s.r2, s.c2, rr, cc); a.pasta.marcaSujo(); at(M).sel = { r1: Math.min(s.r1, rr), r2: Math.max(s.r2, rr), c1: Math.min(s.c1, cc), c2: Math.max(s.c2, cc), ar: s.ar, ac: s.ac, pr: Math.max(s.r2, rr), pc: Math.max(s.c2, cc) }; return true; }
    return false;
  }
  function barra(M) {
    const a = at(M).a, s = sel(M), u = a.usado(); let n = 0, k = 0, soma = 0, mi = Infinity, ma = -Infinity;
    for (const q of [s].concat(s.outras || [])) for (let r = q.r1; r <= Math.min(q.r2, u.r2); r++) for (let c = q.c1; c <= Math.min(q.c2, u.c2); c++) { const v = a.valor(r, c); if (v === null || v === undefined || v === "") continue; n++; if (typeof v === "number") { k++; soma += v; mi = Math.min(mi, v); ma = Math.max(ma, v); } }
    return { n, k, soma, media: k ? soma / k : null, min: k ? mi : null, max: k ? ma : null, uma: s.r1 === s.r2 && s.c1 === s.c2 && !s.outras };
  }
  /* um passo de qualquer tipo, escrito como dado: "Ctrl+End", {ir:"AZ417"}, {pega:"alca", ate:"B9"}, {em:"B4"} */
  function faz(M, p) {
    if (CA1.mesa.extra) { const x = CA1.mesa.extra(M, p); if (x !== undefined) return x; }
    if (typeof p === "string") return tecla(M, p); if (p.ir) return irPara(M, p.ir); if (p.em) { const q = lerFaixa(p.em); at(M).sel = { r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2, ar: q.r1, ac: q.c1, pr: q.r2, pc: q.c2 }; return true; }
    if (p.pega) { const q = lerEnd(p.ate); return arrasta(M, p.pega, q[0], q[1], p.ctrl); } if (p.acha) return acha(M, p.acha); if (p.liga) { M.st[p.liga] = 1; return true; } if (p.digita !== undefined) return true; return false;
  }
  const mostraPasso = (p) => typeof p === "string" ? nomeTecla(p) : CA1.mesa.mostraExtra && CA1.mesa.mostraExtra(p) ? CA1.mesa.mostraExtra(p) : p.ir ? "F5, " + p.ir + ", Enter" : p.acha ? "Ctrl + L, " + p.acha : p.em ? "Clique em " + p.em : p.pega ? (p.pega === "alca" ? "Puxar pela alça" : p.pega === "borda" ? (p.ctrl ? "Ctrl + arrastar pela borda" : "Arrastar pela borda") : "Selecionar até " + p.ate) : p.liga ? "Ligar " + { max: "Máximo", min: "Mínimo", contnum: "Contagem Numérica" }[p.liga] : "Responda " + p.digita;
  /* chegou? */
  const norm = (v) => String(v).trim().toUpperCase().replace(/\./g, "").replace(/\s+/g, " ");
  function chegou(M, alvo, resp) {
    const s = sel(M);
    if (alvo.aba !== undefined && M.i !== alvo.aba) return false;
    if (alvo.estado) return !M.edita && CA1.mesa.estado(M) === alvo.estado;
    if (alvo.areas) return !M.edita && CA1.mesa.areas(M) === alvo.areas;
    if (alvo.cursor) { const q = lerEnd(alvo.cursor); return s.ar === q[0] && s.ac === q[1] && s.r1 === s.r2 && s.c1 === s.c2; }
    if (alvo.sel) return faixa(s) === alvo.sel;
    if (alvo.mundo) { const a = at(M).a; return Object.keys(alvo.mundo).every((id) => { const q = lerEnd(id), v = a.valor(q[0], q[1]), w = alvo.mundo[id]; return w === "" ? v === null || v === undefined || v === "" : norm(v) === norm(w); }); }
    if (alvo.digita !== undefined) return resp !== undefined && resp !== null && norm(resp) === norm(alvo.digita);
    return false;
  }
  /* menor caminho só com teclas: usado para montar e conferir os problemas */
  function busca(M, ini, teclas, max) {
    const vis = new Map([[ini.join(), []]]); let fila = [ini]; const a = at(M).a, u0 = a.usado(); a.usado = () => u0; // a planilha não muda durante a busca
    for (let n = 0; n < max; n++) { const prox = []; for (const q of fila) if (q[0] <= u0.r2 + 1 && q[1] <= u0.c2 + 1) for (const t of teclas) {
      const [dr, dc] = SETA[t.replace("Ctrl+", "")] || [0, 0]; let r; if (t.startsWith("Ctrl+Arrow")) r = a.pula(q[0], q[1], dr, dc); else if (SETA[t]) r = [Math.max(0, q[0] + dr), Math.max(0, q[1] + dc)]; else if (t === "Ctrl+End") { const u = a.usado(); r = [u.r2, u.c2]; } else if (t === "Ctrl+Home") r = [0, 0]; else continue;
      const k = r.join(); if (!vis.has(k)) { vis.set(k, vis.get(q.join()).concat(t)); prox.push(r); } } fila = prox; } delete a.usado; return vis;
  }
  Object.assign(CA1, { mesa: { nova: novaMesa, refDe, tecla, irPara, acha, arrasta, barra, faz, chegou, busca, at, sel, por, estica, end, lerEnd, lerFaixa, faixa, nomeTecla, mostraPasso, norm, SETA } });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
