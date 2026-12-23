/* Cavaleiro A1: Campo de Treino. Toca um roteiro "palco-roteiro/1" (o mesmo arquivo do PALCO e do app): arriscar, ver, fazer junto, sozinho e guardar a regra.
   Nada anda por tempo: cada passo espera o toque da pessoa. */
(function () {
  "use strict";
  const CA1 = window.CA1, Me = CA1.mesa, P = window.PlanilhaPalco, esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PAPEL = { cabecalho: "cab", chegada: "bandeira", alvo: "destino", destaque: "destaque", resposta: "pintada" };
  /* o botão mostra teclas quando o texto é só teclas, na certa e na errada */
  const TECLA = (() => { const k = "(?:Ctrl|Shift|Alt|Enter|Tab|Esc|Delete|Home|End|Page ?Up|Page ?Down|PgUp|PgDn|Espaço|Barra de espaço|F\\d+|[A-Z0-9→←↑↓+='-])", c = "(?:(?:Ctrl|Shift|Alt)(?: \\+ " + k + ")+|Enter|Tab|Esc|Delete|Home|End|Page ?Up|Page ?Down|F\\d+|[→←↑↓])"; return new RegExp("^" + c + "(?:, " + c + ")*$"); })();
  const teclas = (L) => (L || []).map((t) => t.map((k) => "<kbd>" + CA1.fm(k) + "</kbd>").join("<u>+</u>")).join("<s></s>");
  const rotuloRot = (t) => TECLA.test(t) ? teclas(t.split(", ").map((x) => x.split(/ \+ (?=.)/))) : CA1.fm(t);
  /* a última coluna que os passos escrevem: o resultado não pode cair fora da tela */
  function ultimaCol(o) { let m = 0; if (o && typeof o === "object") for (const k in o) m = Math.max(m, k === "celulas" ? Math.max(0, ...Object.keys(o[k] || {}).filter((id) => /^[A-Z]+\d+$/.test(id)).map((id) => Me.lerEnd(id)[1])) : ultimaCol(o[k])); return m; }
  /* a aparência escrita no roteiro -> a que a grade desenha */
  function roupa(s) { const o = {}; for (const k of ["negrito", "italico", "sublinhado", "tachado", "fundo", "cor", "alinha", "quebra", "gira"]) if (s[k]) o[k] = s[k]; if (s.borda) o.borda = true; if (s.tamanho) o.mini = true; return Object.keys(o).length ? o : null; }
  /* planilha do roteiro -> mesa do jogo */
  function mesaDe(pl, ate) {
    const j = Me.lerFaixa(pl.janela), abas = pl.abas.map((a) => { const cel = Object.assign({}, a.celulas), tom = {}; (a.faixas || []).forEach((f) => { const q = Me.lerFaixa(f.em); let n = 0; for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++, n++) cel[Me.end(r, c)] = f.valores ? f.valores[r - q.r1][c - q.c1] : f.conta.inicio + n * f.conta.passo % f.conta.modulo; }); for (const k in cel) if (cel[k] === "⚑") cel[k] = "Fim"; for (const id in a.papeis || {}) { const q = Me.lerFaixa(id); for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) tom[Me.end(r, c)] = PAPEL[a.papeis[id]] || ""; } const nf = {}, fmt = {}; [].concat(a.formatos || []).forEach((f) => { if (f.nf) nf[f.em] = f.nf; const v = roupa(f); if (v) fmt[f.em] = v; }); for (const id in a.formulas || {}) cel[id] = P.ptParaEn ? P.ptParaEn(a.formulas[id]) : a.formulas[id]; return { nome: a.nome, cel, tom, nf, fmt, mesclas: a.mesclas, estreitas: a.estreitas }; });
    const M = Me.nova({ abas, aba: Math.max(0, pl.abas.findIndex((a) => a.nome === pl.aba)), cursor: pl.cursor, linhas: j.r2 - j.r1 + 1 }); aplicaMuda(M, pl.muda); if (pl.selecao) seleciona(M, pl.selecao); return { M, vista: [j.r1, j.c1], cols: Math.max(4, Math.min(7, Math.max(ate || 0, j.c2) - j.c1 + 1), j.c2 - j.c1 + 1), linhas: Math.max(6, j.r2 - j.r1 + 1) };
  }
  /* "muda" do método: o estado depois da ação, escrito por quem conferiu o roteiro */
  const numLin = (L) => L.reduce((o, v) => { const [a, b] = String(v).split(":"); for (let i = +a; i <= +(b || a); i++) o[i - 1] = true; return o; }, {}), numCol = (L) => L.reduce((o, v) => { const [a, b] = String(v).split(":").map((x) => P.colNum(x)); for (let i = a; i <= (b || a); i++) o[i - 1] = true; return o; }, {});
  function aplicaMuda(M, D, dica) {
    if (!D) return; const at0 = M.abas[M.i];
    if (D.ordem) { D.ordem.forEach((n) => { if (!M.abas.some((x) => x.nome === n)) Me.poeAba(M, n, M.abas.length); }); M.abas.slice().forEach((x) => { if (!D.ordem.includes(x.nome)) Me.excluiAba(M, M.abas.indexOf(x)); }); M.abas.sort((a, b) => D.ordem.indexOf(a.nome) - D.ordem.indexOf(b.nome)); Me.ordena(M); M.i = Math.max(0, M.abas.indexOf(at0)); }
    for (const n in D) { if (n === "ordem") continue; const A = M.abas.find((x) => x.nome === n), d = D[n]; if (!A) continue; for (const id in d.celulas || {}) { const q = Me.lerEnd(id), x = d.celulas[id]; if (x && x.f) A.a.escreveFormula(q[0], q[1], P.ptParaEn ? P.ptParaEn(x.f) : x.f); else A.a.escreveValor(q[0], q[1], x ? x.v : null); const k = A.a.garante(q[0], q[1]); if (x && x.t !== undefined) k.tx = x.t; else delete k.tx; if (x && x.s) k.fmt = roupa(x.s) || undefined; }
      if (d.mesclas) A.a.mesclas = d.mesclas.map(Me.lerFaixa); if (d.estreitas) A.estreita = d.estreitas.reduce((o, l) => { o[P.colNum(l) - 1] = 1; return o; }, {});
      if (d.linhasOcultas) A.a.linOculta = numLin(d.linhasOcultas); if (d.colunasOcultas) A.a.colOculta = numCol(d.colunasOcultas); if (d.congela !== undefined) { const q = d.congela ? Me.lerEnd(d.congela) : [0, 0]; A.a.congela = { l: q[0], c: q[1] }; if (A.vis) A.vis = [Math.max(A.vis[0], q[0]), Math.max(A.vis[1], q[1])]; } if (d.verFormulas !== undefined) A.verF = d.verFormulas; if (d.grade !== undefined) A.a.grade = d.grade; if (d.filtro !== undefined) A.filtro = d.filtro ? { q: Me.lerFaixa(d.filtro), so: (A.filtro && A.filtro.so) || {} } : null; if (A.filtro && d.linhasOcultas) achaFiltro(A, dica); }
    M.pasta.marcaSujo(); M.pasta.garante();
  }
  /* o roteiro diz que linhas somem; a setinha verde vai para a coluna que explica o sumiço */
  function achaFiltro(A, dica) {
    const q = A.filtro.q, a = A.a, L = [], some = []; for (let r = q.r1 + 1; r <= q.r2; r++) (a.linOculta[r] ? some : L).push(r); if (!some.length) { A.filtro.so = {}; return; } let m = -1, k = null;
    for (let c = q.c1; c <= q.c2; c++) { const id = P.colLetra(c + 1), V = L.map((r) => a.valor(r, c)), O = some.map((r) => a.valor(r, c)); if (A.filtro.so[id]) continue; const nu = V.concat(O).every((x) => typeof x === "number"), so = !O.some((x) => V.includes(x)), n = (dica && String(dica).toUpperCase().includes(String(a.valor(q.r1, c)).toUpperCase()) ? 9 : 0) + (so && V.length > 1 && V.every((x) => x === V[0]) ? 3 : nu && (Math.min(...V) > Math.max(...O) || Math.max(...V) < Math.min(...O)) ? 2 : so && V.length === 1 && !nu ? 1 : 0); if (n > m) { m = n; k = id; } }
    if (k) A.filtro.so[k] = 1;
  }
  const faixaE = (fx) => { const m = /^([A-Z]+):([A-Z]+)$/.exec(fx); if (m) return { r1: 0, r2: P.MAXR - 1, c1: P.colNum(m[1]) - 1, c2: P.colNum(m[2]) - 1 }; const l = /^(\d+):(\d+)$/.exec(fx); if (l) return { r1: l[1] - 1, r2: l[2] - 1, c1: 0, c2: P.MAXC - 1 }; return Me.lerFaixa(fx); };
  function seleciona(M, fx) { const q = faixaE(fx), s = Me.sel(M), dentro = s.ar >= q.r1 && s.ar <= q.r2 && s.ac >= q.c1 && s.ac <= q.c2, ar = dentro ? s.ar : q.r1, ac = dentro ? s.ac : q.c1; Me.at(M).sel = { r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2, ar, ac, pr: Me.colunaToda(q) ? ar : ar === q.r2 ? q.r1 : q.r2, pc: Me.linhaToda(q) ? ac : ac === q.c2 ? q.c1 : q.c2 }; }
  function barraDe(M, R, gr) { const m = { maximo: "max", minimo: "min", numeros: "contnum", soma: "soma", media: "media", contagem: "contagem" }; Object.keys(R).forEach((k) => { if (m[k]) M.st[m[k]] = 1; }); gr.st.classList.add("acesa"); }
  /* formato aplicado: o número muda de cara pelo motor, e o "muda" confirma o texto */
  function veste(M, F) { const a = Me.at(M).a, v = roupa(F); [].concat(F.em).forEach((fx) => { const q = faixaE(fx); for (let r = q.r1; r <= Math.min(q.r2, 60); r++) for (let c = q.c1; c <= Math.min(q.c2, 30); c++) { const k = a.garante(r, c); if (F.nf) { k.nf = F.nf === "General" ? undefined : F.nf; delete k.tx; } const n = Object.assign({}, k.fmt, v); for (const z in F) if (F[z] === false) delete n[z]; if (Object.keys(n).length) k.fmt = n; else delete k.fmt; } }); }
  function aplica(M, faz, gr, dica) {
    for (const f of faz || []) { const a = () => Me.at(M).a; M.edita = null;
      for (const op of ["exclui", "insere"]) if (f[op] && (f[op].linhas || f[op].colunas)) { const q = faixaE((f[op].linhas ? (String(f[op].linhas).includes(":") ? f[op].linhas : f[op].linhas + ":" + f[op].linhas) : (f[op].colunas.includes(":") ? f[op].colunas : f[op].colunas + ":" + f[op].colunas))), l = !!f[op].linhas, n = l ? q.r2 - q.r1 + 1 : q.c2 - q.c1 + 1; Me.andaTom(Me.at(M), l ? "lin" : "col", l ? q.r1 : q.c1, op === "exclui" ? -n : n); }
      if (f.abas) { const A = f.abas; if (A.renomeia) Me.renomeia(M, A.renomeia[1], M.abas.findIndex((x) => x.nome === A.renomeia[0])); if (A.copia) { const O = M.abas.find((x) => x.nome === A.copia[0]), N = Me.poeAba(M, A.copia[1], M.abas.indexOf(O) + 1); N.tom = Object.assign({}, O.tom); M.i = M.abas.indexOf(N); } if (A.cria) { M.i = Math.max(0, M.abas.findIndex((x) => x.nome === A.antes)); Me.poeAba(M, A.cria, M.i); } if (A.exclui) { const i = M.abas.findIndex((x) => x.nome === A.exclui); if (i >= 0) Me.excluiAba(M, i); } }
      if (f.formata) veste(M, f.formata);
      aplicaMuda(M, f.muda, dica); if (f.recorta || f.move) M.clip = null; if (f.janela && f.janela.tipo === "recorte" && f.janela.texto) { const q = Me.lerFaixa(f.janela.texto); if (q) M.clip = { a: a(), q, corta: true }; }
      if (f.aba) { M.i = M.abas.findIndex((x) => x.nome === f.aba); if (f.cursor) Me.por(M, ...Me.lerEnd(f.cursor)); } else if (f.cursor) Me.por(M, ...Me.lerEnd(f.cursor));
      if (f.selecao) seleciona(M, f.selecao); if (f.selecoes) { const L = f.selecoes.map(faixaE), vazia = (q) => q.r1 === q.r2 && q.c1 === q.c2 && a().vazia(q.r1, q.c1), k = L.every(vazia) ? 0 : L.length - 1, u = L[k]; /* Ir Para Especial deixa ativa a primeira; Ctrl + clique, a última */ Me.at(M).sel = Object.assign({}, u, { ar: u.r1, ac: u.c1, pr: u.r2, pc: u.c2, outras: L.filter((x) => x !== u) }); } if (f.janela && (f.janela.tipo === "celula" || /^=/.test(f.janela.texto) && (f.janela.tipo === "cores" || f.janela.tipo === "barra" && !(a().cel(Me.sel(M).ar, Me.sel(M).ac) || {}).f))) M.edita = { t: String(f.janela.texto).replace(/\|$/, "") };
      if (f.verFormulas !== undefined) Me.at(M).verF = !!f.verFormulas;
      if (f.muda) { if (f.formula) Me.por(M, ...Me.lerEnd(f.formula.em)); if (f.preenche) seleciona(M, f.preenche.ate); if (f.escreve && f.escreve.em) Me.por(M, ...Me.lerEnd(f.escreve.em)); if (f.rodape && gr) barraDe(M, f.rodape, gr); continue; }
      if (f.apaga) { const q = Me.lerFaixa(typeof f.apaga === "string" ? f.apaga : f.apaga.em); for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) a().escreveValor(r, c, null); }
      if (f.formula) { const q = Me.lerEnd(f.formula.em); a().escreveFormula(q[0], q[1], P.ptParaEn(f.formula.f)); delete a().garante(q[0], q[1]).tx; Me.por(M, ...q); }
      if (f.escreve) { const q = Me.lerEnd(f.escreve.em); a().escreveValor(q[0], q[1], f.escreve.valor); delete a().garante(q[0], q[1]).tx; Me.por(M, ...q); }
      for (const op of ["move", "copia"]) if (f[op]) { const d = Me.lerEnd(f[op].de), q = Me.lerEnd(f[op].para); a().escreveValor(q[0], q[1], a().valor(...d)); if (op === "move") a().escreveValor(d[0], d[1], null); Me.por(M, ...q); }
      if (f.preenche) { const d = Me.lerFaixa(f.preenche.de), t = Me.lerFaixa(f.preenche.ate); a().preenche(d.r1, d.c1, d.r2, d.c2, t.r2, t.c2, f.preenche.copiar); Me.por(M, d.r1, d.c1); seleciona(M, f.preenche.ate); }
      if (f.rodape && gr) barraDe(M, f.rodape, gr);
    }
    M.abas.forEach((x) => x.a.pasta.marcaSujo());
  }

  function licao(casa, R, o) {
    o = Object.assign({ som: () => {}, fim: () => {} }, o); let etapa = 0, gr = null, Mx = null, erros = 0; const ETAPAS = ["Ver", "Fazer junto", "Sozinho", "Guardar"];
    const base = (i, meio) => { casa.innerHTML = '<header class="licT"><div><small>Campo de Treino</small><h2>' + esc(R.nome) + '</h2></div><button class="fecha" aria-label="Sair do treino">✕</button></header><ol class="etapas">' + ETAPAS.map((n, k) => '<li class="' + (k < i ? "foi" : k === i ? "on" : "") + '">' + n + "</li>").join("") + '</ol><div class="licC">' + meio + "</div>"; casa.querySelector(".fecha").onclick = () => o.sair && o.sair(); casa.scrollTop = 0; return casa.querySelector(".licC"); };
    const cara = (e) => { const k = casa.querySelector(".falaL canvas"); if (k && o.cara) o.cara(k, e); };
    /* as teclas acendem uma a uma, e só depois a planilha anda */
    const aperta = (alvo, L, f) => { if (o.calmo || !L || !L.length) { f(); return; } const T = L[0]; const pinta = (n) => { const p = alvo.querySelector(".dizL"); p.className = "dizL aperta"; p.innerHTML = T.map((k, i) => "<kbd class='" + (i <= n ? "on" : "") + "'>" + esc(k) + "</kbd>").join("<u>+</u>"); }; let i = 0; const vai = () => { pinta(i); o.som("toque"); if (++i < T.length) setTimeout(vai, 300); else setTimeout(f, 330); }; vai(); };
    const poeGrade = (alvo, pl, passos) => { cara("feliz"); Mx = mesaDe(pl, ultimaCol(passos)); gr = CA1.criarGrade(Mx.M, { cols: Mx.cols, linhas: Mx.linhas, calmo: o.calmo, vista: Mx.vista }); if (Mx.linhas > 10) gr.raiz.classList.add("fina"); gr.trava(true); const v = alvo.querySelector(".gradeL"); v.innerHTML = ""; v.append(gr.raiz); };
    const janelas = (faz, alvo) => { const v = alvo.querySelector(".janL"); if (v) v.remove(); const f = (faz || []).find((x) => x.janela && !/celula|recorte|aba/.test(x.janela.tipo) && x.janela.texto && !/^=/.test(x.janela.texto) && !(x.janela.tipo === "barra" && /^-?[\d.,]+$/.test(x.janela.texto))); if (!f) return; const j = document.createElement("div"); j.className = "janL"; j.innerHTML = "<b>" + ({ irpara: "Ir para", localizar: "Localizar", substituir: "Substituir", duplicatas: "Remover Duplicatas", classificar: "Classificar", barra: "Barra de status", erro: "Aviso do Excel", formatar: "Formatar Células" }[f.janela.tipo] || "") + "</b><span>" + esc(f.janela.texto || "") + "</span>"; alvo.querySelector(".gradeL").append(j); };
    const age = (faz, alvo) => { aplica(Mx.M, faz, gr, alvo.querySelector(".pedeL").textContent); janelas(faz, alvo); const r = (faz || []).find((x) => x.rola); let d = gr.segue(); if (r) { const q = Me.lerEnd(r.rola); gr.vai(q[0], gr.col()); d = 0; } return d; };
    const botoes = (alvo, L, f, cls) => { const d = alvo.querySelector(".botL"); d.innerHTML = ""; d.className = "botL " + (cls || ""); L.forEach((x) => { const b = document.createElement("button"); b.className = "op"; b.innerHTML = rotuloRot(x.rotulo); b.onclick = () => f(x, b); d.append(b); }); };
    const diz = (alvo, t, ok) => { const p = alvo.querySelector(".dizL"); p.className = "dizL" + (ok === true ? " bom" : ok === false ? " ops2" : ""); p.innerHTML = t; };
    const seguir = (alvo, t, f) => { const d = alvo.querySelector(".botL"); d.innerHTML = '<button class="bt ouro">' + t + "</button>"; d.className = "botL um"; d.firstChild.onclick = f; };
    const molde = (pede) => '<div class="falaL"><canvas width="150" height="150"></canvas><p class="pedeL">' + pede + '</p></div><div class="gradeL"></div><p class="dizL"></p><div class="botL"></div>';

    /* 1. arriscar e ver */
    function ver() {
      etapa = 0; const V = R.ver, c = base(0, '<p class="probL">' + esc(R.problema) + "</p>" + molde(esc(V.prever.pergunta))); poeGrade(c, V.planilha, V); c.querySelector(".dizL").textContent = "Arrisque antes de ver. Errar aqui não custa nada.";
      botoes(c, V.prever.escolhas, (x, b) => { cara(x.certa ? "piscando" : "uau"); o.som(x.certa ? "certo" : "toque"); b.classList.add(x.certa ? "certa" : "errada"); diz(c, esc(x.diz), x.certa); c.querySelector(".probL").hidden = true; let i = 0; const passo = () => { const p = V.passos[i++]; cara("determinado"); c.querySelector(".pedeL").innerHTML = teclas(p.teclas); c.querySelector(".botL").innerHTML = ""; aperta(c, p.teclas, () => { o.som("casa", i); const d = age(p.faz, c); setTimeout(() => { diz(c, esc(p.diz)); cara("feliz"); seguir(c, i < V.passos.length ? "Próximo" : "Agora eu faço junto", i < V.passos.length ? passo : junto); }, d); }); }; seguir(c, "Ver acontecer", passo); });
    }
    /* 2 e 3. praticar: a escolha errada também acontece, e a planilha volta */
    function pratica(Q, i, depois) {
      const c = base(i, molde(esc(Q.pede))); poeGrade(c, Q.planilha, Q); let k = 0, aj = 0; const P0 = c.querySelector(".pedeL");
      const passo = () => { const p = Q.passos[k], foto = Me.foto(Mx.M); let livre = true; P0.innerHTML = (Q.passos.length > 1 ? "<em>" + (k + 1) + " de " + Q.passos.length + "</em> " : "") + esc(p.pede); if (p.ajuda === "tudo") diz(c, "Use " + teclas(p.teclas)); else if (p.ajuda === "meia" && p.teclas && p.teclas[0].length > 1) diz(c, "Começa com <kbd>" + esc(p.teclas[0][0]) + "</kbd>. E depois?"); else if (!k || i === 1) diz(c, k ? c.querySelector(".dizL").innerHTML : "");
        botoes(c, p.toque.escolhas, (x, b) => { if (!livre) return; livre = false; c.querySelectorAll(".botL .op").forEach((q) => { q.disabled = true; }); cara("determinado"); const certoT = x.teclas && /^(Ctrl|Shift|F\d|Page|Home|End|[←↑→↓])/.test(x.teclas[0][0]) ? x.teclas : null; aperta(c, certoT, () => { b.classList.add(x.certa ? "certa" : "errada"); const d = age(x.faz, c);
          setTimeout(() => { o.som(x.certa ? "certo" : "errado"); cara(x.certa ? "comemorando" : "uau"); diz(c, esc(x.diz), x.certa); if (x.certa) { k++; if (k < Q.passos.length) seguir(c, "Próximo", passo); else seguir(c, i === 1 ? "Agora eu, sozinho" : "Guardar a regra", depois); } else { erros++; seguir(c, "Voltar e tentar", () => { Me.volta(Mx.M, foto); janelas(null, c); gr.segue(true); cara("feliz"); passo(); }); } }, d + 60); }); });
        if (Q.ajudas) { const a = document.createElement("button"); a.className = "bt quieto2 dicaB"; a.textContent = aj ? "Mais ajuda" : "Me ajuda"; a.onclick = () => { diz(c, esc(Q.ajudas[Math.min(1, aj++)])); a.textContent = "Mais ajuda"; if (aj > 1) a.remove(); }; if (aj < 2) c.querySelector(".botL").append(a); } }; passo();
    }
    const junto = () => { etapa = 1; pratica(R.junto, 1, sozinho); }, sozinho = () => { etapa = 2; pratica(R.sozinho, 2, guardar); };
    /* 4. a regra, onde fica no Excel e o tropeço mais comum */
    function guardar() {
      etapa = 3; const A = R.atalho || {}, c = base(3, '<p class="regraL">' + esc(R.regra) + '</p><dl class="fichaL"><dt>No teclado</dt><dd>' + teclas(A.teclas) + (A.variacoes ? '<span class="var">' + A.variacoes.map((v) => "<span>" + teclas(v) + "</span>").join("") + "</span>" : "") + "</dd>" + (A.menu ? "<dt>No menu</dt><dd>" + esc(A.menu) + "</dd>" : "") + (A.mouse ? "<dt>No mouse</dt><dd>" + esc(A.mouse) + "</dd>" : "") + "<dt>Se der errado</dt><dd>" + esc(R.erro.acontece) + " " + esc(R.erro.porque) + " <b>" + esc(R.erro.conserta) + "</b></dd><dt>Serve para</dt><dd>" + esc(R.serve) + '</dd></dl><div class="botL um"><button class="bt ouro">' + (o.botao || "Terminar o treino") + '</button></div><button class="linkP">Ver de novo</button>'); o.som("nivel"); c.querySelector(".bt").onclick = () => o.fim({ erros }); c.querySelector(".linkP").onclick = ver;
    }
    ver(); return { etapa: () => etapa };
  }
  Object.assign(CA1, { licao, rotuloRot, ultimaCol, mesaDoRoteiro: mesaDe, aplicaRoteiro: aplica, aplicaMuda });
})();
