/* Cavaleiro A1: a mini planilha na tela. Grade, teclas e o duelo (um problema do começo ao fim).
   Toda regra de planilha vem de mesa.js (motor do PALCO); aqui só se desenha e se escuta o dedo. */
(function () {
  "use strict";
  const CA1 = window.CA1, Me = CA1.mesa, P = window.PlanilhaPalco, esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v) => typeof v === "number" ? v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : v;
  const SETA = { ArrowUp: "M12 20V5M5.5 11.5L12 5l6.5 6.5", ArrowDown: "M12 4v15M5.5 12.5L12 19l6.5-6.5", ArrowLeft: "M20 12H5M11.5 5.5L5 12l6.5 6.5", ArrowRight: "M4 12h15M12.5 5.5L19 12l-6.5 6.5" };
  const DESENHO = { bandeira: '<svg class="mk" viewBox="0 0 24 24"><path d="M6 22V3l13 5-13 5"/></svg>', bau: '<svg class="mk" viewBox="0 0 24 24"><path d="M3 11c0-4 3-6 5-6h8c2 0 5 2 5 6v8H3zM3 12h18M10.500 10.500h3V15h-3z"/></svg>' };

  /* ---------- a grade ---------- */
  function criarGrade(M, o) {
    o = Object.assign({ cols: 6, linhas: M.linhas }, o); M.linhas = o.linhas; const raiz = el("div", "mini"), nome = el("b", "cxNome"), g = el("div", "gr"), guias = el("div", "guias"), st = el("div", "stt"), cur = el("div", "curs"), fant = el("div", "fant"), etiq = el("span", "etiq"); fant.hidden = etiq.hidden = true;
    const topo = el("div", "barraN"); topo.append(nome, el("span", "fxv")); raiz.append(topo, g, guias, st); g.style.setProperty("--c", o.cols); g.style.setProperty("--l", o.linhas); const vis = M.abas.map(() => [0, 0]); let anima = 0, marca = {}, visor = null;
    function desenha(r0, c0) {
      const A = Me.at(M), a = A.a, s = A.sel, v = r0 === undefined ? vis[M.i] : [r0, c0]; let h = "<i class='cto'></i>"; for (let j = 0; j < o.cols; j++) h += '<i class="ch' + (v[1] + j >= s.c1 && v[1] + j <= s.c2 ? " on" : "") + '">' + P.colLetra(v[1] + j + 1) + "</i>";
      for (let i = 0; i < o.linhas; i++) { const r = v[0] + i; h += '<i class="lh' + (r >= s.r1 && r <= s.r2 ? " on" : "") + (r >= 99999 ? " longa" : "") + '">' + (r < P.MAXR ? (r + 1).toLocaleString("pt-BR").replace(/\./g, r >= 9999 ? "." : "") : "") + "</i>";
        for (let j = 0; j < o.cols; j++) { const c = v[1] + j, id = Me.end(r, c), x = r < P.MAXR && c < P.MAXC ? a.valor(r, c) : "", t = A.tom[id], dentro = r >= s.r1 && r <= s.r2 && c >= s.c1 && c <= s.c2, uma = s.r1 === s.r2 && s.c1 === s.c2; h += '<span class="ce' + (t ? " t-" + t : "") + (typeof x === "number" ? " n" : "") + (dentro && !uma && !(r === s.ar && c === s.ac) ? " sl" : "") + (marca[id] ? " " + marca[id] : "") + (typeof x === "string" && x.length > 7 && j < o.cols - 1 && a.vazia(r, c + 1) ? " vaza" : "") + '" data-c="' + id + '">' + (DESENHO[t] || "") + (x === null || x === undefined ? "" : esc(num(x))) + "</span>"; } }
      g.innerHTML = h; g.append(cur, fant, etiq); quadroSel(cur, s, v); nome.textContent = s.r1 === s.r2 && s.c1 === s.c2 ? Me.end(s.ar, s.ac) : (s.r2 - s.r1 + 1) + "L × " + (s.c2 - s.c1 + 1) + "C"; const val = a.valor(s.ar, s.ac); topo.lastChild.textContent = val === null || val === undefined ? "" : num(val);
      guias.hidden = M.abas.length < 2; guias.innerHTML = M.abas.map((q, i) => '<span class="' + (i === M.i ? "on" : "") + '">' + esc(q.nome) + "</span>").join(""); status();
    }
    function quadroSel(e, s, v) { const x1 = Math.max(s.c1 - v[1], 0), x2 = Math.min(s.c2 - v[1], o.cols - 1), y1 = Math.max(s.r1 - v[0], 0), y2 = Math.min(s.r2 - v[0], o.linhas - 1); if (x2 < x1 || y2 < y1) { e.style.display = "none"; return; } e.style.display = ""; e.style.left = "calc(var(--lh) + (100% - var(--lh)) / var(--c) * " + x1 + ")"; e.style.width = "calc((100% - var(--lh)) / var(--c) * " + (x2 - x1 + 1) + ")"; e.style.top = "calc(var(--ch) + var(--al) * " + y1 + ")"; e.style.height = "calc(var(--al) * " + (y2 - y1 + 1) + ")"; e.classList.toggle("abreB", s.r2 - v[0] > o.linhas - 1); e.classList.toggle("abreD", s.c2 - v[1] > o.cols - 1); }
    function status() { const b = Me.barra(M), L = []; if (!b.uma) { if (b.k && M.st.media) L.push(["Média", b.media]); if (b.n > 1 && M.st.contagem) L.push(["Contagem", b.n]); if (b.k && M.st.contnum) L.push(["Cont. Numérica", b.k]); if (b.k && M.st.min) L.push(["Mín.", b.min]); if (b.k && M.st.max) L.push(["Máx.", b.max]); if (b.k && M.st.soma) L.push(["Soma", b.soma]); } st.innerHTML = L.length ? L.map(([n, v]) => "<span>" + n + ": <b>" + num(v) + "</b></span>").join("") : "<span>Pronto</span>"; }
    /* a tela acompanha o cursor; salto longo passa voando pelas linhas */
    function segue(rapido) {
      const s = Me.sel(M), v = vis[M.i], de = v.slice(), alvo = v.slice(), ar = s.pr, ac = s.pc; if (ar < v[0]) alvo[0] = Math.max(0, ar - 1); else if (ar > v[0] + o.linhas - 1) alvo[0] = Math.min(P.MAXR - o.linhas, ar - o.linhas + (ar - v[0] > o.linhas ? 3 : 1)); if (ac < v[1]) alvo[1] = Math.max(0, ac - 1); else if (ac > v[1] + o.cols - 1) alvo[1] = Math.min(P.MAXC - o.cols, ac - o.cols + (ac - v[1] > o.cols ? 3 : 1));
      vis[M.i] = alvo; cancelAnimationFrame(anima); if (rapido || o.calmo || (alvo[0] === de[0] && alvo[1] === de[1])) { desenha(); return 0; }
      const t0 = performance.now(), d = 340; const passo = (t) => { const k = cl((t - t0) / d, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; if (k >= 1) { desenha(); return; } desenha(Math.round(de[0] + (alvo[0] - de[0]) * e), Math.round(de[1] + (alvo[1] - de[1]) * e)); anima = requestAnimationFrame(passo); }; anima = requestAnimationFrame(passo); return d;
    }
    const celEm = (x, y) => { const b = g.getBoundingClientRect(), cs = getComputedStyle(g), lh = parseFloat(cs.getPropertyValue("--lh")) || 34, ch = parseFloat(cs.getPropertyValue("--ch")) || 22, al = (b.height - ch) / o.linhas, cw = (b.width - lh) / o.cols, v = vis[M.i]; return { r: v[0] + cl(Math.floor((y - b.top - ch) / al), 0, o.linhas - 1), c: v[1] + cl(Math.floor((x - b.left - lh) / cw), 0, o.cols - 1), px: x - b.left, py: y - b.top, cw, al, lh, ch }; };
    /* dedo na grade: só responde onde a pergunta pede uma célula */
    g.addEventListener("click", (e) => { if (raiz.dataset.trava) return; const q = celEm(e.clientX, e.clientY); if (o.toca) o.toca(Me.end(q.r, q.c)); else if (o.preso) o.preso(); });
    /* o ponteiro arrastando: a moldura anda até o destino, com o nome do gesto */
    function arraste(q, fim) { const s = Me.sel(M), d = Me.lerEnd(q.ate), dest = q.pega === "borda" ? { r1: d[0], c1: d[1], r2: d[0] + s.r2 - s.r1, c2: d[1] + s.c2 - s.c1 } : { r1: Math.min(s.r1, d[0]), c1: Math.min(s.c1, d[1]), r2: Math.max(s.r2, d[0]), c2: Math.max(s.c2, d[1]) }; if (o.calmo) { fim(); return; } fant.hidden = etiq.hidden = false; etiq.textContent = q.pega === "alca" ? "✚ alça" : q.pega === "borda" ? (q.ctrl ? "✥+ cópia" : "✥ borda") : "seleção"; fant.style.transition = "none"; quadroSel(fant, s, vis[M.i]); const p = () => { etiq.style.left = "calc(" + (fant.style.left || "0px") + " + 8px)"; etiq.style.top = "calc(" + (fant.style.top || "0px") + " - 24px)"; }; p(); void fant.offsetWidth; fant.style.transition = ""; requestAnimationFrame(() => { quadroSel(fant, dest, vis[M.i]); p(); }); setTimeout(() => { fant.hidden = etiq.hidden = true; fim(); }, 620); }
    if (o.vista) vis[M.i] = o.vista.slice(); segue(true);
    return { raiz, g, st, arraste, desenha, segue, marca: (id, c) => { if (id === null) marca = {}; else marca[id] = c; desenha(); }, trava: (v) => { if (v) raiz.dataset.trava = 1; else delete raiz.dataset.trava; raiz.classList.toggle("travada", !!v); }, vai: (r, c) => { vis[M.i] = [r, c]; desenha(); }, troca: (m) => { M = m; m.linhas = o.linhas; for (let i = 0; i < vis.length; i++) vis[i] = [0, 0]; marca = {}; segue(true); }, vis };
  }

  /* ---------- os botões de comando: um toque, uma ação inteira ---------- */
  const TEC = { ArrowDown: "↓", ArrowUp: "↑", ArrowRight: "→", ArrowLeft: "←", PageDown: "Page Down", PageUp: "Page Up" }, S = JSON.stringify;
  const kbd = (t) => t.split("+").map((k) => "<kbd>" + (TEC[k] || k) + "</kbd>").join("<u>+</u>");
  const ICO = { borda: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M12 3l-2.500 2.500M12 3l2.500 2.500M12 21l-2.500-2.500M12 21l2.500-2.500M3 12l2.500-2.500M3 12l2.500 2.500M21 12l-2.500-2.500M21 12l-2.500 2.500"/></svg>', alca: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke-width="3.200"/></svg>', meio: '<svg viewBox="0 0 24 24"><path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/></svg>' };
  const rotuloBt = (q) => typeof q === "string" ? kbd(q) : q.pega ? ICO[q.pega] + "<span>" + esc(Me.mostraPasso(q)) + "</span>" : esc(Me.mostraPasso(q));
  function criarBotoes(L, aoUsar) {
    const cruz = L.length === 4 && L.every((q) => /^Ctrl\+Arrow/.test(q)), raiz = el("div", "bots" + (cruz ? " cruz" : "")), B = new Map();
    L.forEach((q) => { const b = el("button", "cmd", rotuloBt(q)); b.dataset.q = S(q); if (cruz) b.dataset.d = q.slice(10); b.setAttribute("aria-label", Me.mostraPasso(q)); b.onclick = () => { if (!raiz.dataset.trava) aoUsar(q); }; B.set(S(q), b); raiz.append(b); });
    /* no computador, o teclado de verdade também vale para os comandos da luta */
    const real = (e) => { if (!raiz.isConnected) { removeEventListener("keydown", real, true); return; } if (raiz.dataset.trava || e.repeat || /^(Control|Shift|Alt)$/.test(e.key)) return; const t = (e.ctrlKey ? "Ctrl+" : "") + (e.shiftKey ? "Shift+" : "") + (e.key.length === 1 ? e.key.toUpperCase() : e.key), b = B.get(S(t)); if (b) { e.preventDefault(); b.classList.add("ap"); setTimeout(() => b.classList.remove("ap"), 130); aoUsar(t); } }; addEventListener("keydown", real, true);
    return { raiz, acende: (q) => { B.forEach((b) => b.classList.remove("acesa")); if (!q) return; const b = B.get(S(typeof q === "string" ? q : q.ir ? "F5" : q.acha ? "Ctrl+L" : q)); if (b) b.classList.add("acesa"); }, trava: (v) => { if (v) raiz.dataset.trava = 1; else delete raiz.dataset.trava; raiz.classList.toggle("travada", !!v); } };
  }

  /* ---------- o duelo: um problema, do escudo ao golpe ---------- */
  function duelo(casa, p, o) {
    o = Object.assign({ som: () => {}, carga: () => {} }, o); if (p.forma === "situacao") return situacao(casa, p, o);
    const novaM = () => { const M = Me.nova(p.def); if (p.def.selecao) Me.faz(M, { em: p.def.selecao }); return M; }, mouse = p.tipo === "ponteiro" || p.tipo === "alca", ler = p.tipo === "endereco" && p.forma === "digita", mostraPulo = /prever|qual|escolha/.test(p.forma);
    const t0 = performance.now(); let tD = 0; const marca = () => { tD = performance.now() - t0; }, avisa = (ok) => { if (o.decidiu) o.decidiu(ok, tD); };
    let M = novaM(), gr, bt = null, fimJa = false, ajudas = 0, voltas = 1, gasto = 0, resp = null, ocupado = 0; const usados = [], hist = [];
    casa.innerHTML = ""; const cab = el("div", "quem"), cena = el("p", "cenaTxt", esc(p.cena)), perg = el("h3", "perg", esc(p.pergunta)), aju = el("p", "dicaG"), corpo = el("div", "campo"), baixo = el("div", "baixo"), volta = el("div", "volta"); aju.hidden = volta.hidden = true;
    cab.innerHTML = "<span>" + (o.titulo || "") + '</span><span class="tqs" aria-live="polite"></span>'; casa.append(cab, cena, perg, aju, corpo, baixo); const acoes = el("div", "acoesD"), btA = el("button", "bt quieto2", "Me ajuda"), btV = el("button", "bt quieto2", "Voltar 1 toque"); btV.hidden = true; acoes.append(btA, btV); casa.append(acoes, volta);
    const pin = cab.lastChild, conta = p.toques && !ler, resta = () => p.toques - gasto, pips = () => { pin.innerHTML = !conta ? "" : p.alvo.digita !== undefined ? "" : Array.from({ length: p.toques }, (_, i) => '<i class="' + (i < gasto ? "foi" : "") + '"></i>').join("") + " <em>" + (p.toques === 1 ? "1 toque" : p.toques + " toques") + "</em>"; };
    const mostraDica = (t) => { aju.hidden = false; aju.textContent = t; };
    gr = criarGrade(M, { calmo: o.calmo, linhas: mouse ? 6 : 8, cols: mouse ? 4 : 6, toca: p.forma === "prever" ? preve : null, preso: () => { if (!fimJa && !mostraPulo && !ler) mostraDica("Aqui o mouse não vale. Escolha o comando nos botões."); } });
    if (mouse) gr.raiz.classList.add("gg"); const aVista = () => { if (ler) { const s = Me.sel(M); gr.vai(Math.max(0, s.ar - 2), Math.max(0, s.ac - 2)); } }; aVista(); corpo.append(gr.raiz); pips();
    const opcoes = (L, f, cls) => { const d = el("div", "ops " + cls); L.forEach((t) => { const b = el("button", "op", /^(Ctrl|Page|[↑↓←→])/.test(t) ? kbd(t.replace(/ \+ /g, "+")) : esc(t)); b.dataset.r = t; b.onclick = () => { if (!fimJa && !ocupado) f(t); }; d.append(b); }); return d; };
    if (p.forma === "prever") baixo.append(p.tocou ? el("p", "respT", "Toque direto na planilha") : el("div", "seqT", p.mostra.map((t) => kbd(t.replace(/ \+ /g, "+"))).join("<s></s>")));
    else if (p.forma === "qual") { gr.marca(p.de, "rastroDe"); gr.marca(p.para, "rastroAte"); baixo.append(opcoes(p.opcoes.map(Me.nomeTecla), (t) => decide(t === Me.nomeTecla(p.certa), t), "duas")); }
    else if (p.forma === "escolha") baixo.append(opcoes(p.opcoes, (t) => decide(t === p.certa, t), "longas"));
    else { if (p.baralho.length) { bt = criarBotoes(p.baralho, usa); baixo.append(bt.raiz); } if (p.alvo.digita !== undefined) { resp = opcoes(p.ops.map((v) => p.tipo !== "endereco" && /^\d+$/.test(v) ? num(+v) : v), (t) => decide(Me.chegou(M, p.alvo, t), t), "quatro"); if (!ler) { resp.classList.add("espera"); baixo.append(el("p", "respT", "Sua resposta")); } baixo.append(resp); } }
    btA.onclick = ajuda; btV.onclick = () => { if (fimJa || !hist.length || !voltas) return; voltas--; const h = hist.pop(); M.i = h.i; M.abas.forEach((a, i) => { a.sel = h.s[i]; }); gasto--; usados.pop(); btV.hidden = true; const ac = acoes.querySelector(".terra"); if (ac) ac.remove(); o.som("toque"); gr.segue(); pips(); luz(); };
    if (p.apoio === 1 && p.dica) mostraDica(p.dica); luz();

    function proximo() { /* o próximo passo do caminho, a partir de onde a pessoa está */
      const s = Me.sel(M), k = usados.length; if (S(usados) === S(p.ideal.slice(0, k))) return p.ideal[k];
      if (p.alvo && p.alvo.cursor && bt) { const T = p.baralho.filter((q) => typeof q === "string" && /Arrow|^Ctrl\+(End|Home)$/.test(q)), V = Me.busca(M, [s.ar, s.ac], T, Math.min(4, Math.max(1, resta()))), c = V.get(Me.lerEnd(p.alvo.cursor).join()); return c && c[0]; }
      if (p.alvo && p.alvo.digita !== undefined) { const f = p.ideal.filter((q) => q.digita === undefined), falta = f.find((q) => f.filter((x) => S(x) === S(q)).length > usados.filter((x) => S(x) === S(q)).length); return falta || p.ideal[p.ideal.length - 1]; } return undefined;
    }
    function luz() { if (fimJa) return; const q = p.apoio === 0 || ajudas >= 2 ? proximo() : null; if (bt) bt.acende(q && q.digita === undefined ? q : null); if (resp) resp.classList.toggle("acesa", !!(q && q.digita !== undefined)); }
    function ajuda() { if (fimJa) return; ajudas++; o.som("toque"); if (ajudas === 1 && p.apoio !== 1) { mostraDica(p.dica); btA.textContent = "Mostra o passo"; if (!bt) btA.hidden = true; return; } ajudas = Math.max(2, ajudas); const q = bt && proximo(); mostraDica(!bt ? p.dica : q ? (q.digita !== undefined ? "Agora leia a resposta na planilha." : "Próximo passo: " + Me.mostraPasso(q) + ".") : "Daqui não dá mais para chegar com os toques que sobraram."); luz(); }
    function usa(q) {
      if (fimJa || ocupado) return; if (q === "F5") { janela("Ir para", p.irs || [Me.end(9, 1), Me.end(24, 2), "A1", Me.end(49, 3)], (v) => anda({ ir: v })); return; } if (q === "Ctrl+L") { janela("Localizar", p.achas || ["Pão", "Corda", "Sino", "Mel"], (v) => anda({ acha: v })); return; }
      const j = corpo.querySelector(".jan"); if (j) j.remove(); if (q.liga) { if (M.st[q.liga]) return; M.st[q.liga] = 1; usados.push(q); o.som("casa", 2); gr.desenha(); gr.st.classList.remove("brilha"); void gr.st.offsetWidth; gr.st.classList.add("brilha"); luz(); if (Me.barra(M).uma) mostraDica("A barra só mostra contas quando há várias células selecionadas."); return; }
      if (q.pega) { ocupado = 1; o.som("toque"); gr.arraste(q, () => { ocupado = 0; anda(q); }); return; } anda(q);
    }
    function anda(q) {
      marca();      if (conta && resta() <= 0) return; const antes = { i: M.i, s: M.abas.map((a) => a.sel) }, s0 = Me.sel(M), ok = Me.faz(M, q), s1 = Me.sel(M); if (!ok || (!q.pega && antes.i === M.i && Me.faixa(s0) === Me.faixa(s1) && s0.ar === s1.ar)) { o.som("tique"); gr.raiz.classList.remove("nega"); void gr.raiz.offsetWidth; gr.raiz.classList.add("nega"); return; }
      hist.push(antes); usados.push(q); gasto++; o.som("casa", gasto); o.carga(gasto / Math.max(1, p.toques)); const d = gr.segue(); pips(); btV.hidden = !(voltas && conta && p.alvo.digita === undefined && !mouse); if (resp) resp.classList.remove("espera"); luz(); confere(d);
    }
    function confere(d) {
      if (p.alvo.digita !== undefined) return; if (Me.chegou(M, p.alvo)) { avisa(true); acaba(true, "", d); return; } if (resta() > 0) return;
      if (voltas && !mouse) { ocupado = 1; setTimeout(() => { ocupado = 0; if (fimJa) return; mostraDica("Os toques acabaram e o alvo ficou longe. Dá para voltar um toque, uma vez."); const ac = el("button", "bt terra", "Aceitar o golpe"); ac.onclick = () => { ac.remove(); avisa(false); acaba(false, "Os toques acabaram."); }; const v = acoes.querySelector(".terra"); if (v) v.remove(); acoes.append(ac); }, d + 60); } else { avisa(false); acaba(false, mouse ? "Não ficou como o pedido." : "Os toques acabaram.", d + 500); }
    }
    /* a janela do Excel, com as opções prontas: ninguém precisa digitar */
    function janela(tit, L, f) { const v = corpo.querySelector(".jan"); if (v) { v.remove(); return; } const j = el("div", "jan", "<b>" + tit + "</b>"); j.append(opcoes(L, (t) => { j.remove(); f(t); }, "duas")); const x = el("button", "fx", "Fechar"); x.onclick = () => j.remove(); j.append(x); corpo.append(j); }
    function decide(ok, t) { fimJa = true; marca(); avisa(ok); casa.querySelectorAll(".baixo .op").forEach((b) => { b.disabled = true; const v = b.dataset.r, certa = p.forma === "qual" ? v === Me.nomeTecla(p.certa) : p.forma === "escolha" ? v === p.certa : Me.norm(v) === Me.norm(p.alvo.digita); if (certa && (ok || mostraPulo)) b.classList.add("certa"); else if (v === t) b.classList.add("errada"); });
      if (ok) { if (mostraPulo) anima(() => acaba(true)); else acaba(true); } else { const arm = p.armadilha && Me.norm(p.armadilha.v) === Me.norm(t); acaba(false, "Quase.", 0, arm ? p.armadilha.porque : null); } }
    function preve(id) { if (fimJa) return; fimJa = true; const ok = id === p.prever; marca(); avisa(ok); gr.marca(id, "aposta"); o.som("toque"); anima(() => { gr.marca(p.prever, "certa"); if (!ok) gr.marca(id, "errada"); acaba(ok, p.tocou ? "Você tocou em " + id + ", e o recado dizia " + p.prever + "." : "Você apostou em " + id + ", e o cursor parou em " + p.prever + "."); }); }
    /* a solução andando sozinha, um passo por vez */
    function anima(fim, doInicio) {
      if (doInicio) { M = novaM(); gr.troca(M); aVista(); } gr.trava(true); const L = p.ideal, leg = el("div", "legenda"); corpo.append(leg); let i = 0, n = 0;
      const vai = () => { if (!corpo.isConnected) return; if (i >= L.length) { setTimeout(() => { if (!doInicio) leg.remove(); if (fim) fim(); }, 350); return; } const q = L[i++]; let rep = 1; if (typeof q === "string" && L.length > 6) while (L[i] === q) { i++; rep++; } if (q.digita !== undefined) { leg.textContent = "Resposta: " + num(q.digita); vai(); return; } leg.innerHTML = (typeof q === "string" ? kbd(q) : esc(Me.mostraPasso(q))) + (rep > 1 ? " " + rep + " vezes" : ""); const faz = () => { for (let k = 0; k < rep; k++) Me.faz(M, q); if (!doInicio) o.som("casa", ++n); const d = gr.segue(); if (!d) gr.desenha(); setTimeout(vai, d + (o.calmo ? 300 : 640)); }; if (q.pega) gr.arraste(q, faz); else setTimeout(faz, 260); }; setTimeout(vai, doInicio ? 450 : 200);
    }
    function acaba(ok, motivo, d, porque) {
      fimJa = true; if (bt) { bt.trava(true); bt.acende(null); } gr.trava(true); acoes.hidden = true; aju.hidden = true; const j = corpo.querySelector(".jan"); if (j) j.remove(); const R = { ok, ajuda: ajudas > 0, mestre: ok && !ajudas && voltas === 1 && (!p.par || gasto <= p.par), gasto, ms: tD };
      if (ok) { setTimeout(() => { if (p.alvo && p.alvo.cursor) gr.marca(p.alvo.cursor, "certa"); casa.classList.add("feito"); o.som("certo"); }, d || 0); setTimeout(() => { casa.classList.remove("feito"); o.fim(R); }, (d || 0) + 620); return; }
      setTimeout(() => { o.som("errado"); if (o.errou) o.errou(R); baixo.hidden = true; volta.hidden = false; volta.innerHTML = "<p><strong>" + esc(motivo || "Quase.") + "</strong> " + esc(porque || p.porque) + '</p><button class="bt verde">Entendi</button>'; const b = volta.querySelector("button"); b.onclick = (e) => { e.stopPropagation(); b.disabled = true; o.fim(R); }; if (p.forma !== "prever") anima(null, true); if (o.rola) o.rola(); }, (d || 0) + 380);
    }
    return { p, usa, decide, preve, mesa: () => M, ajuda };
  }

  /* ---------- situação do método (a mesma do PALCO e do app): decidir e executar ---------- */
  function situacao(casa, p, o) {
    const t0 = performance.now(); let ms = 0; const avisa = (ok) => { ms = performance.now() - t0; if (o.decidiu) o.decidiu(ok, ms); };
    const Q = p.situ, X = CA1.mesaDoRoteiro(Q.planilha), M = X.M; let k = -1, fimJa = false; X.linhas = Math.min(9, X.linhas); casa.innerHTML = ""; const cab = el("div", "quem", "<span>" + (o.titulo || "") + "</span><span class='tqs'></span>"), cena = el("p", "cenaTxt", esc(Q.pede)), perg = el("h3", "perg", esc(Q.decidir.pergunta)), corpo = el("div", "campo"), baixo = el("div", "baixo"), volta = el("div", "volta"); volta.hidden = true; casa.append(cab, cena, perg, corpo, baixo, volta);
    const c0 = Me.sel(M), v0 = [Math.max(0, Math.min(X.vista[0], c0.ar), c0.ar - X.linhas + 3), X.vista[1]], gr = criarGrade(M, { cols: X.cols, linhas: X.linhas, calmo: o.calmo, vista: v0 }); gr.trava(true); corpo.append(gr.raiz);
    const age = (faz) => { CA1.aplicaRoteiro(M, faz, gr); return gr.segue(); }, botoes = (L, f) => { baixo.innerHTML = ""; const d = el("div", "ops duas"); L.forEach((x) => { const ks = x.teclas && x.teclas[0], b = el("button", "op", ks && x.rotulo.replace(/\s/g, "") === ks.join("+").replace(/\s/g, "") ? ks.map((q) => "<kbd>" + esc(q) + "</kbd>").join("<u>+</u>") : esc(x.rotulo)); b.dataset.r = x.rotulo; b.onclick = () => { if (!fimJa && !b.disabled) f(x, b); }; d.append(b); }); baixo.append(d); };
    const erra = (x) => { fimJa = true; avisa(false); setTimeout(() => { o.som("errado"); if (o.errou) o.errou(); baixo.hidden = true; volta.hidden = false; volta.innerHTML = "<p><strong>Quase.</strong> " + esc(x.diz) + '</p><button class="bt verde">Entendi</button>'; volta.querySelector("button").onclick = (e) => { e.stopPropagation(); e.target.disabled = true; o.fim({ ok: false, ajuda: false, mestre: false, ms }); }; if (o.rola) o.rola(); }, age(x.faz) + 420); };
    const passo = () => { k++; if (k >= Q.passos.length) { fimJa = true; casa.classList.add("feito"); setTimeout(() => { casa.classList.remove("feito"); o.fim({ ok: true, ajuda: false, mestre: true, ms }); }, 700); return; } const q = Q.passos[k]; perg.textContent = q.pede || Q.pede; const E = q.toque.escolhas, vai = (x, b) => { if (b) b.classList.add(x.certa ? "certa" : "errada"); baixo.querySelectorAll(".op").forEach((z) => { z.disabled = true; }); if (!x.certa) { erra(x); return; } if (k === Q.passos.length - 1) avisa(true); o.som("casa", k + 2); o.carga((k + 1) / Q.passos.length); cena.textContent = x.diz; setTimeout(passo, age(x.faz) + 900); }; if (E.length === 1) { baixo.innerHTML = ""; setTimeout(() => vai(E[0]), 350); } else botoes(E, vai); };
    botoes(Q.decidir.escolhas, (x, b) => { b.classList.add(x.certa ? "certa" : "errada"); baixo.querySelectorAll(".op").forEach((z) => { z.disabled = true; }); if (!x.certa) { erra(x); return; } o.som("certo"); cena.textContent = x.diz || Q.pede; setTimeout(passo, 700); });
    return { p, situ: Q };
  }
  Object.assign(CA1, { criarGrade, criarBotoes, duelo, kbdDe: kbd, num2: num });
})();
