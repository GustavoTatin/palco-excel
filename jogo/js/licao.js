/* Cavaleiro A1: Campo de Treino. Toca um roteiro "palco-roteiro/1" (o mesmo arquivo do PALCO e do app): arriscar, ver, fazer junto, sozinho e guardar a regra.
   Nada anda por tempo: cada passo espera o toque da pessoa. */
(function () {
  "use strict";
  const CA1 = window.CA1, Me = CA1.mesa, P = window.PlanilhaPalco, esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PAPEL = { cabecalho: "cab", chegada: "bandeira", alvo: "destino", destaque: "destaque", resposta: "pintada" };
  const teclas = (L) => (L || []).map((t) => t.map((k) => "<kbd>" + esc(k) + "</kbd>").join("<u>+</u>")).join("<s></s>");
  /* planilha do roteiro -> mesa do jogo */
  function mesaDe(pl) {
    const j = Me.lerFaixa(pl.janela), abas = pl.abas.map((a) => { const cel = Object.assign({}, a.celulas), tom = {}; (a.faixas || []).forEach((f) => { const q = Me.lerFaixa(f.em); let n = 0; for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++, n++) cel[Me.end(r, c)] = f.valores ? f.valores[r - q.r1][c - q.c1] : f.conta.inicio + n * f.conta.passo % f.conta.modulo; }); for (const k in cel) if (cel[k] === "⚑") cel[k] = "Fim"; for (const id in a.papeis || {}) { const q = Me.lerFaixa(id); for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) tom[Me.end(r, c)] = PAPEL[a.papeis[id]] || ""; } return { nome: a.nome, cel, tom }; });
    const M = Me.nova({ abas, aba: Math.max(0, pl.abas.findIndex((a) => a.nome === pl.aba)), cursor: pl.cursor, linhas: j.r2 - j.r1 + 1 }); if (pl.selecao) seleciona(M, pl.selecao); return { M, vista: [j.r1, j.c1], cols: Math.max(4, j.c2 - j.c1 + 1), linhas: Math.max(6, j.r2 - j.r1 + 1) };
  }
  function seleciona(M, fx) { const q = Me.lerFaixa(fx), s = Me.sel(M), dentro = s.ar >= q.r1 && s.ar <= q.r2 && s.ac >= q.c1 && s.ac <= q.c2, ar = dentro ? s.ar : q.r1, ac = dentro ? s.ac : q.c1; Me.at(M).sel = { r1: q.r1, c1: q.c1, r2: q.r2, c2: q.c2, ar, ac, pr: ar === q.r2 ? q.r1 : q.r2, pc: ac === q.c2 ? q.c1 : q.c2 }; }
  function aplica(M, faz, gr) {
    for (const f of faz || []) { const a = () => Me.at(M).a;
      if (f.aba) { M.i = M.abas.findIndex((x) => x.nome === f.aba); if (f.cursor) Me.por(M, ...Me.lerEnd(f.cursor)); } else if (f.cursor) Me.por(M, ...Me.lerEnd(f.cursor));
      if (f.selecao) seleciona(M, f.selecao);
      if (f.escreve) { const q = Me.lerEnd(f.escreve.em); a().escreveValor(q[0], q[1], f.escreve.valor); Me.por(M, ...q); }
      for (const op of ["move", "copia"]) if (f[op]) { const d = Me.lerEnd(f[op].de), q = Me.lerEnd(f[op].para); a().escreveValor(q[0], q[1], a().valor(...d)); if (op === "move") a().escreveValor(d[0], d[1], null); Me.por(M, ...q); }
      if (f.preenche) { const d = Me.lerFaixa(f.preenche.de), t = Me.lerFaixa(f.preenche.ate); a().preenche(d.r1, d.c1, d.r2, d.c2, t.r2, t.c2, f.preenche.copiar); Me.por(M, d.r1, d.c1); seleciona(M, f.preenche.ate); }
      if (f.rodape && gr) { const m = { maximo: "max", minimo: "min", numeros: "contnum", soma: "soma", media: "media", contagem: "contagem" }; Object.keys(f.rodape).forEach((k) => { if (m[k]) M.st[m[k]] = 1; }); gr.st.classList.add("acesa"); }
    }
    M.abas.forEach((x) => x.a.pasta.marcaSujo());
  }

  function licao(casa, R, o) {
    o = Object.assign({ som: () => {}, fim: () => {} }, o); let etapa = 0, gr = null, Mx = null, erros = 0; const ETAPAS = ["Ver", "Fazer junto", "Sozinho", "Guardar"];
    const base = (i, meio) => { casa.innerHTML = '<header class="licT"><div><small>Campo de Treino</small><h2>' + esc(R.nome) + '</h2></div><button class="fecha" aria-label="Sair do treino">✕</button></header><ol class="etapas">' + ETAPAS.map((n, k) => '<li class="' + (k < i ? "foi" : k === i ? "on" : "") + '">' + n + "</li>").join("") + '</ol><div class="licC">' + meio + "</div>"; casa.querySelector(".fecha").onclick = () => o.sair && o.sair(); casa.scrollTop = 0; return casa.querySelector(".licC"); };
    const cara = (e) => { const k = casa.querySelector(".falaL canvas"); if (k && o.cara) o.cara(k, e); };
    /* as teclas acendem uma a uma, e só depois a planilha anda */
    const aperta = (alvo, L, f) => { if (o.calmo || !L || !L.length) { f(); return; } const T = L[0]; const pinta = (n) => { const p = alvo.querySelector(".dizL"); p.className = "dizL aperta"; p.innerHTML = T.map((k, i) => "<kbd class='" + (i <= n ? "on" : "") + "'>" + esc(k) + "</kbd>").join("<u>+</u>"); }; let i = 0; const vai = () => { pinta(i); o.som("toque"); if (++i < T.length) setTimeout(vai, 300); else setTimeout(f, 330); }; vai(); };
    const poeGrade = (alvo, pl) => { cara("feliz"); Mx = mesaDe(pl); gr = CA1.criarGrade(Mx.M, { cols: Mx.cols, linhas: Mx.linhas, calmo: o.calmo, vista: Mx.vista }); if (Mx.linhas > 10) gr.raiz.classList.add("fina"); gr.trava(true); const v = alvo.querySelector(".gradeL"); v.innerHTML = ""; v.append(gr.raiz); };
    const janelas = (faz, alvo) => { const v = alvo.querySelector(".janL"); if (v) v.remove(); const f = (faz || []).find((x) => x.janela); if (!f) return; const j = document.createElement("div"); j.className = "janL"; j.innerHTML = "<b>" + ({ irpara: "Ir para", localizar: "Localizar", barra: "Barra de status" }[f.janela.tipo] || "") + "</b><span>" + esc(f.janela.texto || "") + "</span>"; alvo.querySelector(".gradeL").append(j); };
    const age = (faz, alvo) => { aplica(Mx.M, faz, gr); janelas(faz, alvo); const r = (faz || []).find((x) => x.rola); let d = gr.segue(); if (r) { const q = Me.lerEnd(r.rola); gr.vai(q[0], gr.vis[Mx.M.i][1]); d = 0; } return d; };
    const botoes = (alvo, L, f, cls) => { const d = alvo.querySelector(".botL"); d.innerHTML = ""; d.className = "botL " + (cls || ""); L.forEach((x) => { const b = document.createElement("button"); b.className = "op"; b.innerHTML = x.teclas && x.teclas.length && /[+→←↑↓]|^F\d|Page|Home|End/.test(x.rotulo) && x.teclas.map((t) => t.join(" + ")).join(", ") === x.rotulo ? teclas(x.teclas) : esc(x.rotulo); b.onclick = () => f(x, b); d.append(b); }); };
    const diz = (alvo, t, ok) => { const p = alvo.querySelector(".dizL"); p.className = "dizL" + (ok === true ? " bom" : ok === false ? " ops2" : ""); p.innerHTML = t; };
    const seguir = (alvo, t, f) => { const d = alvo.querySelector(".botL"); d.innerHTML = '<button class="bt ouro">' + t + "</button>"; d.className = "botL um"; d.firstChild.onclick = f; };
    const molde = (pede) => '<div class="falaL"><canvas width="150" height="150"></canvas><p class="pedeL">' + pede + '</p></div><div class="gradeL"></div><p class="dizL"></p><div class="botL"></div>';

    /* 1. arriscar e ver */
    function ver() {
      etapa = 0; const V = R.ver, c = base(0, '<p class="probL">' + esc(R.problema) + "</p>" + molde(esc(V.prever.pergunta))); poeGrade(c, V.planilha); c.querySelector(".dizL").textContent = "Arrisque antes de ver. Errar aqui não custa nada.";
      botoes(c, V.prever.escolhas, (x, b) => { cara(x.certa ? "piscando" : "uau"); o.som(x.certa ? "certo" : "toque"); b.classList.add(x.certa ? "certa" : "errada"); diz(c, esc(x.diz), x.certa); c.querySelector(".probL").hidden = true; let i = 0; const passo = () => { const p = V.passos[i++]; cara("determinado"); c.querySelector(".pedeL").innerHTML = teclas(p.teclas); c.querySelector(".botL").innerHTML = ""; aperta(c, p.teclas, () => { o.som("casa", i); const d = age(p.faz, c); setTimeout(() => { diz(c, esc(p.diz)); cara("feliz"); seguir(c, i < V.passos.length ? "Próximo" : "Agora eu faço junto", i < V.passos.length ? passo : junto); }, d); }); }; seguir(c, "Ver acontecer", passo); });
    }
    /* 2 e 3. praticar: a escolha errada também acontece, e a planilha volta */
    function pratica(Q, i, depois) {
      const c = base(i, molde(esc(Q.pede))); poeGrade(c, Q.planilha); let k = 0, aj = 0; const P0 = c.querySelector(".pedeL");
      const passo = () => { const p = Q.passos[k], volta = Mx.M.abas.map((a) => a.sel), vi = Mx.M.i, foto = Mx.M.pasta.foto(Mx.M.abas.map((a) => a.a)); let livre = true; P0.innerHTML = (Q.passos.length > 1 ? "<em>" + (k + 1) + " de " + Q.passos.length + "</em> " : "") + esc(p.pede); if (p.ajuda === "tudo") diz(c, "Use " + teclas(p.teclas)); else if (p.ajuda === "meia" && p.teclas && p.teclas[0].length > 1) diz(c, "Começa com <kbd>" + esc(p.teclas[0][0]) + "</kbd>. E depois?"); else if (!k || i === 1) diz(c, k ? c.querySelector(".dizL").innerHTML : "");
        botoes(c, p.toque.escolhas, (x, b) => { if (!livre) return; livre = false; c.querySelectorAll(".botL .op").forEach((q) => { q.disabled = true; }); cara("determinado"); const certoT = x.teclas && /^(Ctrl|Shift|F\d|Page|Home|End|[←↑→↓])/.test(x.teclas[0][0]) ? x.teclas : null; aperta(c, certoT, () => { b.classList.add(x.certa ? "certa" : "errada"); const d = age(x.faz, c);
          setTimeout(() => { o.som(x.certa ? "certo" : "errado"); cara(x.certa ? "comemorando" : "uau"); diz(c, esc(x.diz), x.certa); if (x.certa) { k++; if (k < Q.passos.length) seguir(c, "Próximo", passo); else seguir(c, i === 1 ? "Agora eu, sozinho" : "Guardar a regra", depois); } else { erros++; seguir(c, "Voltar e tentar", () => { Mx.M.pasta.volta(foto); Mx.M.i = vi; Mx.M.abas.forEach((a, n) => { a.sel = volta[n]; }); janelas(null, c); gr.segue(true); cara("feliz"); passo(); }); } }, d + 60); }); });
        if (Q.ajudas) { const a = document.createElement("button"); a.className = "bt quieto2 dicaB"; a.textContent = aj ? "Mais ajuda" : "Me ajuda"; a.onclick = () => { diz(c, esc(Q.ajudas[Math.min(1, aj++)])); a.textContent = "Mais ajuda"; if (aj > 1) a.remove(); }; if (aj < 2) c.querySelector(".botL").append(a); } }; passo();
    }
    const junto = () => { etapa = 1; pratica(R.junto, 1, sozinho); }, sozinho = () => { etapa = 2; pratica(R.sozinho, 2, guardar); };
    /* 4. a regra, onde fica no Excel e o tropeço mais comum */
    function guardar() {
      etapa = 3; const A = R.atalho || {}, c = base(3, '<p class="regraL">' + esc(R.regra) + '</p><dl class="fichaL"><dt>No teclado</dt><dd>' + teclas(A.teclas) + (A.variacoes ? '<span class="var">' + A.variacoes.map((v) => "<span>" + teclas(v) + "</span>").join("") + "</span>" : "") + "</dd>" + (A.menu ? "<dt>No menu</dt><dd>" + esc(A.menu) + "</dd>" : "") + (A.mouse ? "<dt>No mouse</dt><dd>" + esc(A.mouse) + "</dd>" : "") + "<dt>Se der errado</dt><dd>" + esc(R.erro.acontece) + " " + esc(R.erro.porque) + " <b>" + esc(R.erro.conserta) + "</b></dd><dt>Serve para</dt><dd>" + esc(R.serve) + '</dd></dl><div class="botL um"><button class="bt ouro">' + (o.botao || "Terminar o treino") + '</button></div><button class="linkP">Ver de novo</button>'); o.som("nivel"); c.querySelector(".bt").onclick = () => o.fim({ erros }); c.querySelector(".linkP").onclick = ver;
    }
    ver(); return { etapa: () => etapa };
  }
  Object.assign(CA1, { licao, mesaDoRoteiro: mesaDe, aplicaRoteiro: aplica });
})();
