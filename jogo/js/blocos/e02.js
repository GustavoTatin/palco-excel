/* Bloco 2 · E02 Mexer na planilha sem estragar. Conteúdo (comandos, situações, fases) e os sorteios das planilhas deste bloco.
   Fonte: PALCO, encontro E02, roteiro do método em roteiros/e02.js. A resposta certa nunca é escrita à mão:
   o caminho ideal roda no motor e o resultado vira o pedido. Assim qualquer outro caminho que chegue lá também vale. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, end = Me.end;
  const ent = (r, a, b) => a + Math.floor(r() * (b - a + 1)), um = (r, L) => L[Math.floor(r() * L.length)];
  const mistura = (r, L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const COISA = ["Lança", "Elmo", "Escudo", "Corda", "Tocha", "Flecha", "Bota", "Sino", "Vela", "Chave", "Manto", "Balde", "Prego", "Sela", "Arco", "Pena"], GENTE = ["Alda", "Bento", "Caio", "Dora", "Elis", "Fábio", "Gil", "Hugo", "Iara", "Joel", "Lia", "Mauro", "Nina", "Otto", "Pilar", "Rute", "Saulo", "Tina", "Vera", "Zeca"];
  /* lista com título na linha 2 e dados a partir da 3, como as do PALCO */
  function lista(r, cab, L, o) { o = Object.assign({ l: 1, c: 1 }, o); const cel = {}, tom = {}; cab.forEach((t, j) => { cel[end(o.l, o.c + j)] = t; tom[end(o.l, o.c + j)] = "cab"; }); L.forEach((q, i) => q.forEach((v, j) => { if (v !== "" && v !== null) cel[end(o.l + 1 + i, o.c + j)] = v; tom[end(o.l + 1 + i, o.c + j)] = "cheia"; })); return { cel, tom, l: o.l + 1, c: o.c }; }
  const nomes = (r, n, B) => mistura(r, B || COISA).slice(0, n), ordem = (r, n) => nomes(r, n, GENTE).sort((a, b) => a.localeCompare(b, "pt"));
  const mesa = (def) => { const M = Me.nova(def); if (def.selecao) Me.faz(M, { em: def.selecao }); return M; };
  /* roda o caminho certo e guarda como ficou */
  function pede(def, ideal, x) { const M = mesa(def), e0 = Me.estado(M); ideal.forEach((q) => { if (Me.faz(M, q) === false) throw Error("passo sem efeito: " + JSON.stringify(q)); }); const e = Me.estado(M); x = x || {}; if (!x.areas && e === e0) throw Error("nada mudou"); return Object.assign({ def, ideal, alvo: x.areas ? { areas: Me.areas(M) } : { estado: e }, toques: ideal.length, cols: 5 }, x); }
  const um1 = (d) => ({ abas: [{ nome: "Planilha1", cel: d.cel, tom: d.tom }] });
  const SB = "Shift+Space", CB = "Ctrl+Space", MENOS = "Ctrl+Menos", MAIS = "Ctrl+Shift+Mais", CONGELA = { op: "congelar" }, GRADE = { op: "grade" }, REEX = { op: "reexibir" }, ENCAIXA = { op: "encaixa" }, COPIA = { op: "copiaAba" }, FORA = { op: "excluiAba" }, NOME = { op: "nome", nome: "Dar nome à aba" };
  const qtd = (r) => ent(r, 2, 60);
  const veja = (def, ideal, opcoes, certa, x) => Object.assign({ def, ideal, opcoes, certa, cols: 5 }, x);

  CA1.KIT = { ent, um, mistura, lista, nomes, ordem, um1, pede, veja, COISA, GENTE }; /* os próximos blocos usam as mesmas peças */
  Object.assign(CA1.TIPOS_PROBLEMA, {
    /* excluir linha */
    foraLinha(r, f) {
      const n = 5, G = ordem(r, n), k = ent(r, 1, f.duas ? 2 : 3), d = lista(r, ["NOME", "SETOR", "DIAS"], G.map((g) => [g, um(r, ["Ponte", "Torre", "Forja", "Horta"]), ent(r, 3, 28)])), def = um1(d), L = d.l + k; def.cursor = end(L, d.c);
      if (f.duas) { d.cel[end(L, 1)] = "teste"; d.cel[end(L + 1, 1)] = "teste"; for (const y of [L, L + 1]) { delete d.cel[end(y, 2)]; delete d.cel[end(y, 3)]; } }
      const T = { NOME: G[k], LINHA: L + 1 };
      if (f.forma === "prever") { const v = G[k + 1]; return { def, ideal: [SB, MENOS], prever: end(L, d.c), mostra: ["Shift + Espaço", "Ctrl + -"], troca: { ALVO: v, LINHA: L + 1 }, chega: v, apostou: "Você apostou em {ID}, e " + v + " subiu para " + end(L, d.c) + ".", cols: 5 }; }
      if (f.forma === "viu") { const V = um(r, [[["Delete"], "Delete: esvaziou as células"], [[SB, MENOS], "Ctrl + -: tirou a linha"], [[SB, MAIS], "Ctrl + Shift + +: pôs uma linha"]]); if (V[0][0] === "Delete") { def.selecao = end(L, 1) + ":" + end(L, 3); } return veja(def, V[0], ["Delete: esvaziou as células", "Ctrl + -: tirou a linha", "Ctrl + Shift + +: pôs uma linha"], V[1]); }
      return pede(def, f.duas ? [SB, "Shift+ArrowDown", MENOS] : [SB, MENOS], { baralho: mistura(r, f.duas ? [SB, "Shift+ArrowDown", MENOS, "Delete"] : [SB, CB, MENOS, "Delete"]), troca: T });
    },
    novaLinha(r, f) {
      const G = ordem(r, 6), k = ent(r, 1, 3), falta = G[k + 1], tem = G.filter((g) => g !== falta), d = lista(r, ["NOME", "DIAS"], tem.map((g) => [g, ent(r, 3, 28)])), def = um1(d), antes = d.l + k, depois = antes + 1, T = { FALTA: falta, A: tem[k], B: tem[k + 1] };
      def.cursor = end(d.l - 1, 1);
      if (f.forma === "prever") { def.cursor = end(depois, 1); return { def, ideal: [SB, MAIS], prever: end(depois + 1, 1), mostra: ["Shift + Espaço", "Ctrl + Shift + +"], troca: T, chega: T.B, apostou: "Você apostou em {ID}, e " + T.B + " desceu para " + end(depois + 1, 1) + ".", cols: 5 }; }
      if (f.varias) { def.cursor = end(depois, 1); return pede(def, [SB, "Shift+ArrowDown", MAIS], { baralho: mistura(r, [SB, "Shift+ArrowDown", MAIS, "Delete"]), troca: T }); }
      return pede(def, [{ em: end(depois, 1) }, SB, MAIS], { baralho: [{ em: end(antes, 1) }, { em: end(depois, 1) }, SB, MAIS], troca: T });
    },
    colunas(r, f) {
      const G = nomes(r, 5), vazia = !!f.vazia, H = f.nova ? ["ITEM", "QTD", "LOCAL"] : ["ITEM", vazia ? "" : "OBS", "QTD"], d = lista(r, H, G.map((g) => f.nova ? [g, qtd(r), um(r, ["Torre", "Forja", "Ponte"])] : [g, vazia ? "" : um(r, ["ok", "ver", "?"]), qtd(r)])), def = um1(d);
      if (f.nova) { def.cursor = end(d.l, 0); return pede(def, [{ em: end(d.l, 2) }, CB, MAIS], { baralho: [{ em: end(d.l, 1) }, { em: end(d.l, 2) }, CB, MAIS] }); }
      def.cursor = end(d.l + ent(r, 0, 3), 2); if (f.forma === "prever") return { def, ideal: [CB, MENOS], prever: end(1, 2), chega: "QTD", mostra: ["Ctrl + Espaço", "Ctrl + -"], apostou: "Você apostou em {ID}, e o título QTD foi para " + end(1, 2) + ".", cols: 5 };
      return pede(def, [CB, MENOS], { baralho: mistura(r, [SB, CB, MENOS, "Delete"]) });
    },
    esconde(r, f) {
      const G = nomes(r, 5), col = f.oque !== "linha", d = lista(r, ["ITEM", "CUSTO", f.duas ? "LUCRO" : "PREÇO", "QTD"], G.map((g) => [g, ent(r, 5, 40), ent(r, 41, 90), qtd(r)])), def = um1(d), k = ent(r, 1, 3); def.cursor = col ? end(d.l + ent(r, 0, 2), 2) : end(d.l + k, 1);
      if (f.forma === "viu") { const V = um(r, [[["Ctrl+0"], "A coluna foi ocultada"], [[CB, MENOS], "A coluna foi excluída"], [["Delete"], "O conteúdo foi apagado"]]); if (V[0][0] === "Delete") def.selecao = end(1, 2) + ":" + end(6, 2); return veja(def, V[0], ["A coluna foi ocultada", "A coluna foi excluída", "O conteúdo foi apagado"], V[1]); }
      if (f.forma === "escolha") { const L = [1, 2, 3].map(() => ent(r, 10, 60)), s = L[0] + L[1] + L[2], c = {}, t = {}; ["ITEM", "QTD"].forEach((h, j) => { c[end(1, 1 + j)] = h; t[end(1, 1 + j)] = "cab"; }); G.slice(0, 3).forEach((g, i) => { c[end(2 + i, 1)] = g; c[end(2 + i, 2)] = L[i]; t[end(2 + i, 1)] = t[end(2 + i, 2)] = "cheia"; }); c.B7 = "Total"; c.D7 = "=SUM(C3:C5)"; t.D7 = "destaque"; return veja({ abas: [{ nome: "Planilha1", cel: c, tom: t }], cursor: "C3" }, ["Ctrl+0"], ["Continua " + s, "Vira 0", "Dá erro"], "Continua " + s, { troca: { S: s }, fica: ["D7", s] }); }
      if (f.duas) return pede(def, ["Shift+ArrowRight", "Ctrl+0"], { baralho: mistura(r, ["Shift+ArrowRight", "Ctrl+0", "Ctrl+9", "Delete"]) });
      return pede(def, [col ? "Ctrl+0" : "Ctrl+9"], { baralho: mistura(r, ["Ctrl+0", "Ctrl+9", MENOS, "Delete"]), troca: { ITEM: G[k] } });
    },
    mostra(r, f) {
      const G = nomes(r, 6), d = lista(r, ["ITEM", "QTD", "LOCAL"], G.map((g) => [g, qtd(r), um(r, ["Torre", "Forja", "Ponte"])])), a = ent(r, 1, 2), n = ent(r, 1, 2), def = um1(d); const some = f.col ? { colunas: [2] } : { linhas: n > 1 ? [d.l + a, d.l + a + 1] : [d.l + a] }; def.some = some;
      if (f.col) { def.cursor = "A1"; const fx = (x, y) => ({ faixa: x + ":" + y, nome: "Selecionar de " + x + " a " + y }); return pede(def, [fx("B", "D"), REEX], { baralho: mistura(r, [fx("B", "D"), fx("D", "E"), REEX, MAIS]) }); }
      const x = d.l + a, y = d.l + a + n + 1; def.cursor = "A1"; if (f.forma === "escolha") { const s = n > 1 ? (x + 1) + " e " + (x + 2) : String(x + 1), e1 = n > 1 ? x + " e " + (x + 1) : String(x), e2 = n > 1 ? (x + 2) + " e " + (x + 3) : String(x + 2); return veja(def, [{ faixa: x + ":" + y }, REEX], mistura(r, ["Linhas " + s, "Linhas " + e1, "Linhas " + e2].map((t) => n > 1 ? t : t.replace("Linhas", "Linha"))), (n > 1 ? "Linhas " : "Linha ") + s); }
      const fx = (p, q) => ({ faixa: p + ":" + q, nome: "Selecionar linhas " + p + " a " + q }); return pede(def, [fx(x, y), REEX], { baralho: mistura(r, [fx(x, y), fx(y, y + 1), REEX, MAIS]) });
    },
    congela(r, f) {
      const n = 60, H = f.canto ? ["NOME", "JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL"] : ["ITEM", "QTD", "LOCAL"], l = f.canto ? 0 : ent(r, 0, 2), c = 0, L = []; for (let i = 0; i < n; i++) L.push(f.canto ? [um(r, GENTE)].concat(H.slice(1).map(() => ent(r, 10, 99))) : [um(r, COISA), qtd(r), um(r, ["Torre", "Forja", "Ponte"])]); const d = lista(r, H, L, { l, c }), def = um1(d); for (const k in d.tom) if (d.tom[k] === "cheia") delete d.tom[k]; if (l) d.cel.A1 = "Estoque"; def.cursor = end(l + 5, 2);
      const em = (y, x) => ({ em: end(y, x) });
      if (f.forma === "escolha") { const y = ent(r, 1, 2), x = ent(r, 1, 2), id = end(y, x), lin = (k) => k === 1 ? "a linha 1" : "as linhas 1 a " + k, col = (k) => k === 1 ? "a coluna A" : "as colunas A a " + end(0, k - 1)[0], fr = (p, q) => { const t = lin(p) + " e " + col(q); return t[0].toUpperCase() + t.slice(1); }; def.cursor = id; return veja(def, [CONGELA, "PageDown"], mistura(r, [fr(y, x), fr(y + 1, x + 1), "Só a célula " + id]), fr(y, x), { troca: { ID: id } }); }
      if (f.canto) return pede(def, [em(1, 1), CONGELA], { baralho: mistura(r, [em(1, 1), em(1, 0), em(0, 1), CONGELA]), prova: ["PageDown", "Ctrl+ArrowRight"] });
      return pede(def, [em(l + 1, 0), CONGELA], { baralho: mistura(r, [em(l + 1, 0), em(l, 0), CONGELA, GRADE]), prova: ["PageDown", "PageDown"] });
    },
    grade(r, f) {
      const c = { B2: "AVISO", B3: um(r, ["Torneio", "Banquete", "Feira"]), C3: um(r, ["10h", "14h", "18h"]), B4: um(r, ["Ensaio", "Reunião", "Ronda"]), C4: "20h" }, def = { abas: [{ nome: "Mural", cel: c, tom: { B2: "cab", C2: "cab" } }], cursor: "B3" };
      if (f.forma === "viu") { const V = um(r, [[[GRADE], "As linhas de grade sumiram"], [["Ctrl+9"], "Uma linha foi ocultada"], [["Delete"], "Um texto foi apagado"]]); return veja(def, V[0], ["As linhas de grade sumiram", "Uma linha foi ocultada", "Um texto foi apagado"], V[1]); }
      return pede(def, [GRADE], { baralho: mistura(r, [GRADE, "Ctrl+9", "Delete", CONGELA]) });
    },
    f2(r, f) {
      const P = um(r, [["Estrada Velh", "a", "Estrada Velha"], ["Ponte do Ri", "o", "Ponte do Rio"], ["Torre Nort", "e", "Torre Norte"], ["Rei Arthu", "r", "Rei Arthur"], ["Feira da Vil", "a", "Feira da Vila"]]), d = lista(r, ["LUGAR"], [[um(r, ["Moinho", "Capela"])], [P[0]], [um(r, ["Celeiro", "Forja"])]]), def = um1(d); def.cursor = end(d.l + 1, 1);
      if (f.forma === "escolha") return veja(def, [{ txt: P[1] }, "Enter"], mistura(r, ["Só " + P[1], P[2], P[0]]), "Só " + P[1], { fica: [def.cursor, P[1]], troca: { LETRA: P[1], VELHO: P[0] } });
      if (f.errada) { const e = um(r, ["s", "x", "y"].filter((x) => x !== P[1])); d.cel[def.cursor] = P[0] + e; return pede(def, ["F2", "Backspace", { txt: P[1] }, "Enter"], { baralho: mistura(r, ["F2", "Backspace", { txt: P[1] }, "Enter"]), troca: { CERTO: P[2], VELHO: P[0] + e } }); }
      return pede(def, ["F2", { txt: P[1] }, "Enter"], { baralho: mistura(r, ["F2", { txt: P[1] }, "Enter", "Delete"]), troca: { CERTO: P[2], VELHO: P[0] } });
    },
    duasLinhas(r, f) {
      const [a, b] = um(r, [["Peso", "kg"], ["Preço", "R$"], ["Altura", "cm"], ["Tempo", "min"]]), c = { B2: "ITEM", B3: "Lança", B4: "Elmo", C3: ent(r, 2, 40), C4: ent(r, 2, 40) }, t = { B2: "cab", C2: "cab", D2: "cab" }, def = { abas: [{ nome: "Planilha1", cel: c, tom: t }], cursor: "C2" }, T = { A: a, B: b };
      if (f.forma === "viu") { c.C3 = c.C4 = undefined; delete c.C3; delete c.C4; const V = um(r, [[[{ txt: a }, "Alt+Enter", { txt: b }, "Enter"], "Alt + Enter"], [[{ txt: a }, "Enter", { txt: b }, "Enter"], "Enter"]]); return veja(def, V[0], ["Enter", "Alt + Enter", "Ctrl + Enter"], V[1], { troca: T }); }
      if (f.jaTem) { c.C2 = a; return pede(def, ["F2", "Alt+Enter", { txt: b }, "Enter"], { baralho: mistura(r, ["F2", "Alt+Enter", { txt: b }, "Enter"]), troca: T }); }
      return pede(def, [{ txt: a }, "Alt+Enter", { txt: b }, "Enter"], { baralho: mistura(r, [{ txt: a }, "Alt+Enter", { txt: b }, "Enter"]), troca: T });
    },
    separadas(r, f) {
      const G = nomes(r, 6), V = G.map(() => ent(r, 5, 48)), d = lista(r, ["ITEM", "QTD"], G.map((g, i) => [g, V[i]])), def = um1(d), i = ent(r, 0, 1), j = i + ent(r, 2, 3), A = end(d.l + i, 2), B = end(d.l + j, 2), T = { X: G[i], Y: G[j] }; d.tom[A] = d.tom[B] = "pintada"; def.cursor = A;
      if (f.forma === "digita") { let tudo = 0; for (let k = i; k <= j; k++) tudo += V[k]; const s = V[i] + V[j], L = []; [s, tudo, V[j], s + ent(r, 1, 9), tudo - V[i]].forEach((v) => { if (L.length < 4 && !L.includes(v)) L.push(v); }); return { def, ideal: [{ ctrl: B }, { digita: s }], alvo: { digita: s }, ops: mistura(r, L).map(String), toques: 5, cols: 5, baralho: mistura(r, [{ ctrl: B }, { em: B }, "Shift+ArrowDown", "Ctrl+Shift+ArrowDown"]), troca: T, armadilha: { v: tudo, porque: "Shift pega também o que está no meio. Com Ctrl + clique entram só as células que você escolheu." } }; }
      if (f.tres) { const cc = end(d.l + 5, 2); const jj = 2 + i, bb = end(d.l + jj, 2); d.tom[B] = "cheia"; d.tom[bb] = d.tom[cc] = "pintada"; return pede(def, [{ ctrl: bb }, { ctrl: cc }], { areas: 1, baralho: mistura(r, [{ ctrl: bb }, { ctrl: cc }, { em: cc }, "Shift+ArrowDown"]), troca: T }); }
      return pede(def, [{ ctrl: B }], { areas: 1, baralho: mistura(r, [{ ctrl: B }, { em: B }, "Shift+ArrowDown", "Ctrl+Shift+ArrowDown"]), troca: T });
    },
    varias(r, f) {
      const n = f.sep ? 5 : ent(r, 4, 5), G = nomes(r, n), txt = um(r, ["OK", "Sim", "Pago"]), d = lista(r, ["ITEM", "SITUAÇÃO"], G.map((g) => [g, ""])), def = um1(d), T = { TXT: txt, N: n }; def.cursor = end(d.l, 2);
      if (f.forma === "escolha") { def.selecao = end(d.l, 2) + ":" + end(d.l + n - 1, 2); return veja(def, [{ txt }, "Enter"], ["Só uma", "As " + n, "Nenhuma"], "Só uma", { conta: [txt, 1], troca: T }); }
      if (f.sep) { const B = end(d.l + ent(r, 2, 4), 2); d.tom[end(d.l, 2)] = d.tom[B] = "pintada"; return pede(def, [{ ctrl: B }, { txt }, "Ctrl+Enter"], { baralho: mistura(r, [{ ctrl: B }, { txt }, "Ctrl+Enter", "Enter"]), troca: T }); }
      def.selecao = end(d.l, 2) + ":" + end(d.l + n - 1, 2); return pede(def, [{ txt }, "Ctrl+Enter"], { baralho: mistura(r, [{ txt }, "Ctrl+Enter", "Enter", "F2"]), troca: T });
    },
    ateFim(r, f) {
      const n = f.forma === "prever" ? 4 : ent(r, 40, 180), L = []; for (let i = 0; i < n; i++) L.push([um(r, COISA), qtd(r), um(r, ["Torre", "Forja", "Ponte"])]); const d = lista(r, ["ITEM", "QTD", "LOCAL"], L, { l: 1, c: 0 }), def = um1(d); if (n > 10) for (const k in d.tom) if (d.tom[k] === "cheia") delete d.tom[k];
      if (f.forma === "prever") { const x = 4, y = ent(r, 2, 4); d.cel[end(y, x)] = "nota"; d.tom[end(y, x)] = "destaque"; def.cursor = "A2"; const p = end(d.l + n - 1, x); return { def, ideal: ["Ctrl+Shift+End"], prever: p, mostra: ["Ctrl + Shift + End"], apostou: "Você apostou em {ID}, e a seleção foi até " + p + ".", cols: 6 }; }
      if (f.apaga) { const k = ent(r, 2, 4); def.cursor = end(d.l + k, 0); return pede(def, ["Ctrl+Shift+End", "Delete"], { baralho: mistura(r, ["Ctrl+Shift+End", "Ctrl+End", "Ctrl+Shift+ArrowDown", "Delete"]), troca: { LINHA: d.l + k + 1 } }); }
      def.cursor = "A2"; return pede(def, ["Ctrl+Shift+End"], { areas: 1, baralho: mistura(r, ["Ctrl+Shift+End", "Ctrl+End", "Ctrl+Shift+ArrowDown", "Ctrl+Shift+ArrowRight"]) });
    },
    trocar(r, f) {
      const [de, por] = um(r, [["Susano", "Suzano"], ["Piza", "Pizza"], ["Ajuda", "Apoio"], ["Vila", "Bairro"]]), out = nomes(r, 6), D = [[de + " A", out[0]], [out[1], de + " B"], [de + " C", out[2]], [out[3], out[4]], [de + " D", de + " E"]], d = lista(r, ["ANTIGO", "NOVO"], D), def = um1(d), T = { DE: de, POR: por }; def.cursor = "A1";
      if (f.forma === "escolha") { const [a, b, x, y] = um(r, [["lt", "litro", "volta", "volitroa"], ["un", "unidade", "junto", "junidadeto"], ["cx", "caixa", "excxo", "excaixao"], ["sp", "São Paulo", "espada", "eSão Pauloada"]].slice(0, 2).concat([["pc", "peça", "opcao", "opeçaao"]])), c = { B2: "Texto", B3: "2 " + a, B4: x, B5: "5 " + a }, t = { B2: "cab" }; return veja({ abas: [{ nome: "Planilha1", cel: c, tom: t }], cursor: "A1" }, [{ troca: [a, b] }], mistura(r, ["Vira " + y, "Continua " + x, "Vira " + b]), "Vira " + y, { fica: ["B4", y], troca: { DE: a, POR: b, X: x } }); }
      const trocas = mistura(r, [[de, por], [por, de], [de, "Ok"]]);
      if (f.so) { const q = { em: "C3:C7", nome: "Selecionar a coluna NOVO" }; return pede(def, [q, { troca: [de, por] }], { trocas, baralho: mistura(r, [q, "Ctrl+U", "Delete", "F2"]), troca: T }); }
      return pede(def, [{ troca: [de, por] }], { trocas, baralho: mistura(r, ["Ctrl+U", "F2", "Delete", "Ctrl+X"]), troca: T });
    },
    encaixa(r, f) {
      const D = ["Seg", "Ter", "Qua", "Qui", "Sex"], n = 5, A = nomes(r, n, GENTE), i = ent(r, 0, 1), p = f.sobe ? 0 : ent(r, 3, 4), L = D.map((x, k) => [x, A[k]]), X = L.splice(f.sobe ? 3 + i : p, 1)[0]; let de, para, def, d;
      /* a linha X está fora de ordem e precisa voltar para o lugar dela */
      if (f.sobe) { const G = nomes(r, 5, GENTE); d = lista(r, ["VEZ", "NOME"], G.map((g, k) => [k + 1 + "º", g])); de = d.l + 3; para = d.l; d.tom[end(de, 2)] = "pintada"; def = um1(d); def.selecao = end(de, 2); def.cursor = end(de, 2); const T = { X: G[3], Y: G[0] };
        if (f.forma === "prever") return { def, ideal: ["Ctrl+X", { em: end(para, 2) }, ENCAIXA], prever: end(para + 1, 2), mostra: ["Ctrl + X", "Clique em " + end(para, 2), "Inserir Recortadas"], troca: T, chega: T.Y, apostou: "Você apostou em {ID}, e " + T.Y + " desceu para " + end(para + 1, 2) + ".", cols: 5 };
        return pede(def, ["Ctrl+X", { em: end(para, 2) }, ENCAIXA], { baralho: mistura(r, ["Ctrl+X", { em: end(para, 2) }, ENCAIXA, "Ctrl+V"]), troca: T }); }
      L.splice(0, 0, X); d = lista(r, ["DIA", "QUEM"], L); de = d.l; para = d.l + D.indexOf(X[0]) + 1; def = um1(d); def.selecao = end(de, 1) + ":" + end(de, 2); def.cursor = end(de, 1); d.tom[end(de, 1)] = d.tom[end(de, 2)] = "pintada"; const T = { X: X[0] }; return pede(def, ["Ctrl+X", { em: end(para, 1) }, ENCAIXA], { baralho: mistura(r, ["Ctrl+X", { em: end(para, 1) }, ENCAIXA, "Ctrl+V"]), troca: T });
    },
    novaAba(r, f) {
      const n = um(r, ["GASTOS", "ESTOQUE", "TURMA", "PREÇOS"]), c = { B2: "ITEM", C2: "QTD", B3: "Vela", C3: qtd(r) }, t = { B2: "cab", C2: "cab" }, def = { abas: [{ nome: "VENDAS", cel: c, tom: t }], cursor: "B2" };
      if (f.forma === "escolha") { const ok = um(r, ["Maio 2026", "Estoque-1", "Notas de Ana", "Lista_2"]), ruim = mistura(r, ["Maio/2026", "Estoque: 1", "Notas?", "Lista*2", "[Contas]"]).slice(0, 2); return veja(def, ["Shift+F11", { renomeia: ok }], mistura(r, [ok].concat(ruim)), ok); }
      return pede(def, ["Shift+F11", { renomeia: n }], { nomes: mistura(r, [n, n + "/26", "VENDAS"]), baralho: mistura(r, ["Shift+F11", NOME, "Ctrl+PageDown", MAIS]), troca: { NOVO: n } });
    },
    copiaAba(r, f) {
      const M = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"], i = ent(r, 0, 4), c = { B2: "CONTA", C2: "R$", B3: "Vela", C3: qtd(r), B4: "Pão", C4: qtd(r) }, t = { B2: "cab", C2: "cab" }, abas = [{ nome: M[i], cel: c, tom: t }], def = { abas, cursor: "B2" }, T = { MES: M[i], NOVO: M[i + 1] };
      if (f.forma === "viu") { abas.push({ nome: "TOTAL", cel: { B2: "ANO", B3: 2026 }, tom: { B2: "cab" } }); const V = um(r, [[[COPIA], "A aba foi copiada"], [[{ moveAba: 1 }], "A aba mudou de lugar"], [["Shift+F11"], "Nasceu uma aba vazia"]]); return veja(def, V[0], ["A aba foi copiada", "A aba mudou de lugar", "Nasceu uma aba vazia"], V[1]); }
      if (f.move) { abas.push({ nome: M[i + 1], cel: { B2: "CONTA" }, tom: {} }, { nome: "TOTAL", cel: { B2: "ANO", B3: 2026 }, tom: { B2: "cab" } }); def.aba = 2; def.cursor = "B2"; const m = { moveAba: 0, nome: "Arrastar a aba para o começo" }; return pede(def, [m], { baralho: mistura(r, [m, COPIA, FORA, "Shift+F11"]), troca: T }); }
      return pede(def, [COPIA, { renomeia: M[i + 1] }], { nomes: mistura(r, [M[i + 1], M[i], M[i + 1] + "?"]), baralho: mistura(r, [COPIA, NOME, "Shift+F11", "Ctrl+PageDown"]), troca: T });
    },
    foraAba(r, f) {
      const cheia = { B2: "CONTA", C2: "R$", B3: "Vela", C3: qtd(r) }, t = { B2: "cab", C2: "cab" }; if (f.forma === "escolha") return veja({ abas: [{ nome: "RESUMO", cel: { B2: "TOTAL", C2: "=DADOS!C3" }, tom: { B2: "cab", C2: "destaque" } }, { nome: "DADOS", cel: cheia, tom: t }], cursor: "C2" }, [{ vaiAba: "DADOS" }, FORA], ["Vira #REF!", "Continua " + cheia.C3, "Fica vazio"], "Vira #REF!");
      const v = ent(r, 0, 1), P = [{ nome: "Planilha2", cel: v ? cheia : {}, tom: v ? t : {} }, { nome: "Planilha3", cel: v ? {} : cheia, tom: v ? {} : t }], vazia = v ? "Planilha3" : "Planilha2", def = { abas: [{ nome: "VENDAS", cel: { B2: "ITEM", B3: "Sino", C2: "QTD", C3: qtd(r) }, tom: t }].concat(P), cursor: "B2" }; const q = pede(def, [{ vaiAba: vazia }, FORA], { baralho: [{ vaiAba: "Planilha2" }, { vaiAba: "Planilha3" }, FORA, "Delete"] }); q.toques = 3; return q;
    }
  });

  CA1.BLOCOS.push({
    id: "E02", encontro: 2, nome: "Mexer sem estragar", titulo: "Muralha das Linhas",
    comandos: {
      foraLinha: { nome: "Excluir uma linha", licao: "e02-excluir-linha", teclas: "Shift + Espaço, Ctrl + -", golpe: ["Excluir linha", "corte"], bicho: "oca", vilao: "Boca Oca da Muralha", outros: [["centolinha", "Centolinha Furada"]],
        faz: "Tira a linha inteira, e as de baixo sobem.", onde: "Tirar um cadastro sem deixar buraco na lista.", dica: "Você quer esvaziar as células ou tirar a linha do lugar?", porque: "Delete esvazia as células e deixa o buraco. Para a linha sair, selecione a linha inteira com Shift + Espaço e use Ctrl + -." },
      novaLinha: { nome: "Inserir linhas", licao: "e02-inserir-linha", teclas: "Shift + Espaço, Ctrl + Shift + +", golpe: ["Inserir linha", "corte"], bicho: "centolinha", vilao: "Centolinha Partida", outros: [["oca", "Boca Oca do Degrau"]],
        faz: "Abre linhas novas acima da linha selecionada.", onde: "Encaixar um nome que faltou, na ordem certa.", dica: "A linha nova entra acima da selecionada. Em que linha você precisa estar?", porque: "A linha nova entra acima da linha selecionada, e as outras descem. Selecionou duas, entram duas." },
      colunas: { nome: "Inserir e excluir colunas", licao: "e02-coluna", teclas: "Ctrl + Espaço, Ctrl + - ou +", golpe: ["Coluna", "corte"], bicho: "oca", vilao: "Boca Oca do Vão", outros: [["centolinha", "Centolinha Partida"], ["senta", "Senta-em-Cima da Coluna"]],
        faz: "Ctrl + Espaço pega a coluna inteira. Depois é só excluir ou inserir.", onde: "Tirar uma coluna vazia que corta a tabela no meio.", dica: "Shift + Espaço pega a linha. E a coluna?", porque: "Ctrl + Espaço seleciona a coluna. Ctrl + - tira, e Ctrl + Shift + + põe uma nova à esquerda dela." },
      esconde: { nome: "Ocultar linhas e colunas", licao: "e02-ocultar", teclas: "Ctrl + 9 e Ctrl + 0", golpe: ["Ocultar", "raio"], bicho: "fantasma", vilao: "Espaço-Fantasma", outros: [["gosma", "Gosma Cadê"]],
        faz: "Some com a linha ou a coluna da tela, sem apagar nada.", onde: "Mostrar a planilha sem a coluna de custo.", dica: "O dado precisa continuar lá, só fora da vista. É linha ou coluna?", porque: "Ctrl + 9 oculta a linha, Ctrl + 0 oculta a coluna. Os dados continuam lá, e as fórmulas continuam contando com eles." },
      mostra: { nome: "Reexibir o que está oculto", licao: "e02-reexibir", teclas: "Selecione os vizinhos, Reexibir", golpe: ["Reexibir", "raio"], bicho: "fantasma", vilao: "Espaço-Fantasma", outros: [["guarda", "Guarda-Segredo"]],
        faz: "Traz de volta linhas e colunas ocultas.", onde: "Descobrir por que o total não bate com o que aparece.", dica: "Olhe os números das linhas ou as letras das colunas: onde falta um?", porque: "O oculto mora entre dois vizinhos visíveis. Selecione os dois, do de antes ao de depois, e peça Reexibir." },
      congela: { nome: "Congelar o cabeçalho", licao: "e02-congelar", teclas: "Exibir, Congelar Painéis", golpe: ["Congelar", "chuva"], bicho: "gosma", vilao: "Gosma Cadê", outros: [["fantasma", "Fantasma do Título"]],
        faz: "Prende os títulos enquanto o resto rola.", onde: "Ler a linha 300 e ainda saber o que é cada coluna.", dica: "Fica preso o que está acima e à esquerda da célula. Onde o cursor precisa estar?", porque: "Congelar prende tudo que está acima e à esquerda da célula ativa. Pare uma linha abaixo do título." },
      grade: { nome: "Esconder as linhas de grade", licao: "e02-grade", teclas: "Exibir, Linhas de Grade", golpe: ["Grade", "raio"], bicho: "risquinho", vilao: "Risquinho", outros: [["fantasma", "Espaço-Fantasma"]],
        faz: "Tira da tela os riscos cinzas entre as células.", onde: "Deixar um aviso limpo para mostrar no telão.", dica: "Os riscos são da tela, não do texto. Que opção muda só a tela?", porque: "Linha de grade é só da tela, e liga ou desliga no menu Exibir. Nada do conteúdo muda." },
      f2: { nome: "Corrigir sem redigitar", licao: "e02-f2", teclas: "F2", golpe: ["F2", "corte"], bicho: "trocaletra", vilao: "Trocaletra", outros: [["ogro", "Ogro Aperto"]],
        faz: "Abre a célula com o cursor no fim do texto.", onde: "Consertar uma letra num endereço comprido.", dica: "Se você digitar direto, o que acontece com o que já está escrito?", porque: "Digitar direto substitui tudo. F2 abre a célula e deixa consertar só o pedaço errado." },
      duasLinhas: { nome: "Duas linhas na mesma célula", licao: "e02-alt-enter", teclas: "Alt + Enter", golpe: ["Alt + Enter", "corte"], bicho: "ogro", vilao: "Ogro Aperto", outros: [["trocaletra", "Trocaletra"]],
        faz: "Pula linha dentro da própria célula.", onde: "Um título estreito com o nome em cima e a medida embaixo.", dica: "Enter sai da célula. Que tecla junto com ele mantém você dentro?", porque: "Enter confirma e vai para a célula de baixo. Alt + Enter pula linha sem sair da célula." },
      separadas: { nome: "Selecionar células separadas", licao: "e02-ctrl-clique", teclas: "Ctrl + clique", golpe: ["Ctrl + clique", "raio"], bicho: "meio", vilao: "Meio-a-Meio", outros: [["risquinho", "Risquinho Saltador"]],
        faz: "Soma uma célula à seleção, sem perder as anteriores.", onde: "Somar só três compras soltas de uma lista.", dica: "Shift pega tudo no meio. E para pular o meio?", porque: "Segure Ctrl e clique: cada célula entra na seleção sem perder as outras. Clicar sem Ctrl começa de novo." },
      varias: { nome: "Escrever em várias de uma vez", licao: "e02-ctrl-enter", teclas: "Ctrl + Enter", golpe: ["Ctrl + Enter", "chuva"], bicho: "repeteco", vilao: "Repeteco", outros: [["meio", "Meio-a-Meio"]],
        faz: "Grava o mesmo texto em todas as células selecionadas.", onde: "Marcar OK em vários itens com uma digitação.", dica: "Enter grava em uma só. E para gravar em todas as selecionadas?", porque: "Com várias células selecionadas, Enter grava só na ativa. Ctrl + Enter grava em todas." },
      ateFim: { nome: "Selecionar até o fim", licao: "e02-ate-o-fim", teclas: "Ctrl + Shift + End", golpe: ["Até o fim", "chuva"], bicho: "centolinha", vilao: "Centolinha sem Fim", outros: [["guarda", "Guarda do Fim"]],
        faz: "Seleciona do cursor até a última célula usada.", onde: "Limpar tudo que sobrou abaixo da parte boa da lista.", dica: "Ctrl + End leva até o fim. O que faz ele ir selecionando?", porque: "Ctrl + End vai à última célula usada. Com Shift junto, ele vai selecionando no caminho." },
      trocar: { nome: "Trocar tudo de uma vez", licao: "e02-substituir", teclas: "Ctrl + U", golpe: ["Substituir", "chuva"], bicho: "trocaletra", vilao: "Trocaletra", outros: [["repeteco", "Repeteco do Erro"]],
        faz: "Acha um texto e troca em todas as células de uma vez.", onde: "Corrigir o mesmo erro em cem endereços.", dica: "O mesmo erro está em muitas células. O que procura e já troca?", porque: "Ctrl + U procura o texto e troca em todas as células. Com uma área selecionada, a troca fica só nela." },
      encaixa: { nome: "Mudar de lugar sem apagar", licao: "e02-recortadas", teclas: "Ctrl + X, Inserir Recortadas", golpe: ["Encaixar", "corte"], bicho: "senta", vilao: "Senta-em-Cima", outros: [["centolinha", "Centolinha Fora de Ordem"]],
        faz: "Encaixa o que foi recortado e empurra os vizinhos.", onde: "Subir um cliente na fila sem apagar ninguém.", dica: "Colar escreve por cima de quem está lá. O que abre espaço antes?", porque: "Colar apaga quem estava no lugar. Inserir Recortadas empurra as outras e fecha o buraco de onde a linha saiu." },
      novaAba: { nome: "Criar e nomear abas", licao: "e02-nova-aba", teclas: "Shift + F11, duplo clique no nome", golpe: ["Nova aba", "raio", "Shift + F11"], bicho: "guarda", vilao: "Guarda-Abas", outros: [["gosma", "Gosma sem Nome"]],
        faz: "Cria uma aba vazia e dá um nome a ela.", onde: "Separar gastos e vendas no mesmo arquivo.", dica: "Primeiro a aba precisa existir. O que cria e o que dá nome?", porque: "Shift + F11 cria a aba. Duplo clique no nome muda o nome, que não aceita barra, dois-pontos, ?, *, [ nem ]." },
      copiaAba: { nome: "Copiar e mudar abas", licao: "e02-copiar-aba", teclas: "Ctrl + arrastar a aba", golpe: ["Copiar aba", "raio"], bicho: "guarda", vilao: "Guarda-Abas Gêmeo", outros: [["fantasma", "Fantasma da Cópia"]],
        faz: "Copia a aba inteira, com títulos e dados.", onde: "Começar o mês novo a partir do anterior.", dica: "Arrastar só muda de lugar. Que tecla faz nascer uma cópia?", porque: "Arrastar a aba muda a ordem. Com Ctrl, nasce uma cópia com (2) no nome." },
      foraAba: { nome: "Excluir uma aba", licao: "e02-excluir-aba", teclas: "Botão direito na aba, Excluir", golpe: ["Excluir aba", "corte"], bicho: "guarda", vilao: "Guarda-Abas Teimoso", outros: [["oca", "Boca Oca Vazia"]],
        faz: "Tira a aba do arquivo, sem volta.", onde: "Limpar abas vazias antes de enviar o arquivo.", dica: "Excluir aba não tem Ctrl + Z. O que olhar antes?", porque: "Excluir aba não tem volta. Abra e olhe o conteúdo, e veja se alguma fórmula usa essa aba." }
    },
    situacoes: {
      foraLinha: [
        { id: "2a1", tipo: "foraLinha", forma: "fazer", cfg: {}, cena: ["{NOME} saiu da guarda.", "{NOME} foi embora, e a lista não pode ficar com buraco."], pergunta: "Tire a linha de {NOME}, sem deixar buraco." },
        { id: "2a2", tipo: "foraLinha", forma: "prever", cfg: {}, cena: ["A linha {LINHA} vai ser excluída."], pergunta: "Em que célula {ALVO} vai parar?" },
        { id: "2a3", tipo: "foraLinha", forma: "viu", cfg: {}, cena: ["Alguém mexeu na lista. Repare no que mudou."], pergunta: "O que foi usado?", dica: "Sobrou um buraco, a lista fechou ou abriu espaço?" },
        { id: "2a4", tipo: "foraLinha", forma: "fazer", cfg: { duas: 1 }, cena: ["Duas linhas de teste ficaram no meio da lista."], pergunta: "Tire as duas linhas de uma vez.", dica: "Com a linha selecionada, o que estende a seleção para a de baixo?", porque: "Shift + Espaço pega a linha, Shift + ↓ pega também a de baixo, e Ctrl + - tira as duas." }
      ],
      novaLinha: [
        { id: "2b1", tipo: "novaLinha", forma: "fazer", cfg: {}, cena: ["{FALTA} entrou para a guarda.", "A lista está em ordem alfabética, e falta {FALTA}."], pergunta: "Abra uma linha para {FALTA}, entre {A} e {B}." },
        { id: "2b2", tipo: "novaLinha", forma: "prever", cfg: {}, cena: ["O cursor está em {B}, e uma linha nova vai entrar."], pergunta: "Em que célula {B} vai parar?" },
        { id: "2b3", tipo: "novaLinha", forma: "fazer", cfg: { varias: 1 }, cena: ["Faltam duas pessoas entre {A} e {B}. O cursor está em {B}."], pergunta: "Abra duas linhas de uma vez.", dica: "Quantas linhas selecionadas fazem entrar duas?", porque: "Entram tantas linhas quantas estiverem selecionadas. Selecione duas e insira uma vez só." },
        { id: "2b4", forma: "situacao", roteiro: "e02-sit-lista-suja" }
      ],
      colunas: [
        { id: "2c1", tipo: "colunas", forma: "fazer", cfg: {}, cena: ["A coluna OBS não serve mais para nada."], pergunta: "Tire a coluna OBS, sem deixar buraco." },
        { id: "2c2", tipo: "colunas", forma: "fazer", cfg: { nova: 1 }, cena: ["Falta a coluna PESO, entre ITEM e QTD."], pergunta: "Abra uma coluna vazia entre ITEM e QTD.", dica: "A coluna nova entra à esquerda da selecionada. Qual coluna selecionar?" },
        { id: "2c3", tipo: "colunas", forma: "prever", cfg: {}, cena: ["A coluna C vai ser excluída."], pergunta: "Onde o título QTD vai parar?" },
        { id: "2c4", forma: "situacao", roteiro: "e02-sit-faixa-vazia" }
      ],
      esconde: [
        { id: "2d1", tipo: "esconde", forma: "fazer", cfg: {}, cena: ["O comprador não pode ver o CUSTO, mas você ainda precisa dele."], pergunta: "Suma com a coluna CUSTO, sem apagar." },
        { id: "2d2", tipo: "esconde", forma: "fazer", cfg: { oque: "linha" }, cena: ["{ITEM} não entra na apresentação de hoje, mas volta amanhã."], pergunta: "Suma com a linha de {ITEM}, sem apagar." },
        { id: "2d3", tipo: "esconde", forma: "viu", cfg: {}, cena: ["Olhe bem as letras das colunas."], pergunta: "O que aconteceu com a coluna C?", dica: "Depois da mudança, a letra C ainda aparece? E o vizinho mudou de letra?", porque: "Coluna oculta: a letra some e a vizinha continua com a letra dela. Coluna excluída: a vizinha passa a se chamar C." },
        { id: "2d4", tipo: "esconde", forma: "fazer", cfg: { duas: 1 }, cena: ["CUSTO e LUCRO são só para os donos."], pergunta: "Suma com as duas colunas, sem apagar.", dica: "Como pegar também a coluna do lado antes de ocultar?" },
        { id: "2d5", tipo: "esconde", forma: "escolha", cfg: {}, cena: ["O total em D7 soma a coluna C, que vai ser ocultada."], pergunta: "O que acontece com o total?", porque: "Ocultar mexe só com a vista. Os números continuam lá, e a soma continua a mesma." }
      ],
      mostra: [
        { id: "2e1", tipo: "mostra", forma: "fazer", cfg: {}, cena: ["A lista pula um número de linha. Tem item escondido.", "Alguém escondeu um pedaço da lista."], pergunta: "Faça as linhas ocultas voltarem." },
        { id: "2e2", tipo: "mostra", forma: "fazer", cfg: { col: 1 }, cena: ["Depois da coluna B vem direto a D."], pergunta: "Faça a coluna oculta voltar." },
        { id: "2e3", tipo: "mostra", forma: "escolha", cfg: {}, cena: ["Os números na lateral contam a história."], pergunta: "O que está oculto aqui?" },
        { id: "2e4", forma: "situacao", roteiro: "e02-sit-nao-bate" }
      ],
      congela: [
        { id: "2f1", tipo: "congela", forma: "fazer", cfg: {}, cena: ["São 60 linhas. Quando você desce, os títulos somem."], pergunta: "Prenda os títulos no alto da tela." },
        { id: "2f2", tipo: "congela", forma: "fazer", cfg: { canto: 1 }, cena: ["A tabela é comprida e larga. Os meses e os nomes somem ao rolar."], pergunta: "Prenda a linha dos meses e a coluna dos nomes." },
        { id: "2f3", tipo: "congela", forma: "escolha", cfg: {}, cena: ["O cursor está em {ID}, e os painéis vão ser congelados."], pergunta: "O que fica preso?" },
        { id: "2f4", forma: "situacao", roteiro: "e02-sit-apresentar" }
      ],
      grade: [
        { id: "2g1", tipo: "grade", forma: "fazer", cfg: {}, cena: ["Este aviso vai para o telão, limpo, sem os riscos cinzas."], pergunta: "Tire os riscos sem mexer no texto." },
        { id: "2g2", tipo: "grade", forma: "viu", cfg: {}, cena: ["Repare no fundo da planilha, não só no texto."], pergunta: "O que mudou?", dica: "Os riscos entre as células, os números das linhas ou um texto?" }
      ],
      f2: [
        { id: "2h1", tipo: "f2", forma: "fazer", cfg: {}, cena: ["Faltou a última letra em {VELHO}."], pergunta: "Deixe escrito {CERTO}." },
        { id: "2h2", tipo: "f2", forma: "fazer", cfg: { errada: 1 }, cena: ["A última letra de {VELHO} está errada."], pergunta: "Corrija para {CERTO}.", dica: "Entre na célula, apague a letra errada e só então escreva a certa.", porque: "F2 abre a célula com o cursor no fim. Backspace apaga a última letra, e Enter confirma." },
        { id: "2h3", tipo: "f2", forma: "escolha", cfg: {}, cena: ["A célula tem {VELHO}. Sem F2, alguém digita {LETRA} e aperta Enter."], pergunta: "O que fica na célula?" }
      ],
      duasLinhas: [
        { id: "2i1", tipo: "duasLinhas", forma: "fazer", cfg: {}, cena: ["O título precisa caber numa coluna estreita."], pergunta: "Escreva {A} em cima e {B} embaixo, na mesma célula." },
        { id: "2i2", tipo: "duasLinhas", forma: "fazer", cfg: { jaTem: 1 }, cena: ["A célula já tem {A}."], pergunta: "Ponha {B} embaixo de {A}, na mesma célula.", dica: "Primeiro é preciso entrar na célula sem perder {A}.", porque: "F2 entra na célula sem apagar. Alt + Enter pula linha lá dentro, e Enter confirma." },
        { id: "2i3", tipo: "duasLinhas", forma: "viu", cfg: {}, cena: ["Alguém escreveu {A} e depois {B}."], pergunta: "Que tecla foi usada entre um e outro?" }
      ],
      separadas: [
        { id: "2j1", tipo: "separadas", forma: "fazer", cfg: {}, cena: ["O cursor já está na primeira célula pintada."], pergunta: "Selecione as duas pintadas, e só elas." },
        { id: "2j2", tipo: "separadas", forma: "digita", cfg: {}, cena: ["Interessa só a soma das duas pintadas."], pergunta: "Quanto dá {X} mais {Y}?", dica: "Selecione só as duas e olhe a barra embaixo. O que não pode entrar na conta?" },
        { id: "2j3", tipo: "separadas", forma: "fazer", cfg: { tres: 1 }, cena: ["Agora são três, espalhadas pela coluna."], pergunta: "Selecione as três pintadas, e só elas." }
      ],
      varias: [
        { id: "2k1", tipo: "varias", forma: "fazer", cfg: {}, cena: ["As {N} células já estão selecionadas."], pergunta: "Escreva {TXT} em todas, de uma vez." },
        { id: "2k2", tipo: "varias", forma: "fazer", cfg: { sep: 1 }, cena: ["Só os dois itens pintados foram conferidos."], pergunta: "Escreva {TXT} nas duas, e só nelas.", dica: "Primeiro selecione as duas. Depois, escreva uma vez só." },
        { id: "2k3", tipo: "varias", forma: "escolha", cfg: {}, cena: ["Há {N} células selecionadas. Alguém digita {TXT} e aperta Enter."], pergunta: "Quantas células mudam?" },
        { id: "2k4", forma: "situacao", roteiro: "e02-sit-conferencia" }
      ],
      ateFim: [
        { id: "2l1", tipo: "ateFim", forma: "fazer", cfg: {}, cena: ["A lista tem dezenas de linhas, e você está no começo dela."], pergunta: "Selecione tudo, do título até o fim." },
        { id: "2l2", tipo: "ateFim", forma: "fazer", cfg: { apaga: 1 }, cena: ["Da linha {LINHA} para baixo é tudo rascunho."], pergunta: "Apague tudo da linha {LINHA} até o fim." },
        { id: "2l3", tipo: "ateFim", forma: "prever", cfg: {}, cena: ["Há uma nota solta fora da lista."], pergunta: "Até que célula vai a seleção?", porque: "Ctrl + Shift + End vai até a última célula usada da aba. A nota solta estica a seleção até a coluna dela." }
      ],
      trocar: [
        { id: "2m1", tipo: "trocar", forma: "fazer", cfg: {}, cena: ["{DE} aparece em várias células, e o certo é {POR}."], pergunta: "Troque {DE} por {POR} em todas." },
        { id: "2m2", tipo: "trocar", forma: "fazer", cfg: { so: 1 }, cena: ["A coluna ANTIGO tem de ficar como está."], pergunta: "Troque {DE} por {POR} só na coluna NOVO.", dica: "O que limita a troca a uma parte da planilha?" },
        { id: "2m3", tipo: "trocar", forma: "escolha", cfg: {}, cena: ["Alguém vai trocar {DE} por {POR} na planilha toda."], pergunta: "O que acontece com a palavra {X}?", porque: "O Excel troca o pedaço de texto onde quer que ele apareça, até no meio de outra palavra." },
        { id: "2m4", forma: "situacao", roteiro: "e02-sit-nome-errado" }
      ],
      encaixa: [
        { id: "2n1", tipo: "encaixa", forma: "fazer", cfg: {}, cena: ["{X} ficou no alto da lista, fora da ordem da semana."], pergunta: "Leve {X} para o lugar certo, sem apagar ninguém." },
        { id: "2n2", tipo: "encaixa", forma: "fazer", cfg: { sobe: 1 }, cena: ["{X} tem prioridade e passa para a primeira vez."], pergunta: "Ponha {X} no lugar de {Y}, e {Y} desce." },
        { id: "2n3", tipo: "encaixa", forma: "prever", cfg: { sobe: 1 }, cena: ["{X} vai ser encaixado na primeira vez."], pergunta: "Em que célula {Y} vai parar?" },
        { id: "2n4", forma: "situacao", roteiro: "e02-sit-prioridade" }
      ],
      novaAba: [
        { id: "2o1", tipo: "novaAba", forma: "fazer", cfg: {}, cena: ["Este arquivo só tem a aba VENDAS."], pergunta: "Crie uma aba vazia chamada {NOVO}." },
        { id: "2o2", tipo: "novaAba", forma: "escolha", cfg: {}, cena: ["O Excel recusou dois destes nomes de aba."], pergunta: "Qual nome ele aceita?", dica: "Olhe os sinais: barra, dois-pontos, interrogação e asterisco não passam.", porque: "Nome de aba não aceita barra, dois-pontos, interrogação, asterisco nem colchetes. Espaço, traço e número podem." }
      ],
      copiaAba: [
        { id: "2p1", tipo: "copiaAba", forma: "fazer", cfg: {}, cena: ["{NOVO} vai ter as mesmas contas de {MES}."], pergunta: "Faça a aba {NOVO} a partir de {MES}." },
        { id: "2p2", tipo: "copiaAba", forma: "viu", cfg: {}, cena: ["Olhe as abas, embaixo da planilha."], pergunta: "O que aconteceu?", dica: "Quantas abas havia antes, e em que ordem?", porque: "Cópia nasce com (2) no nome. Aba movida só troca de posição. Aba nova vem vazia, com nome Planilha." },
        { id: "2p3", tipo: "copiaAba", forma: "fazer", cfg: { move: 1 }, cena: ["TOTAL ficou por último, e o chefe só abre a primeira aba."], pergunta: "Ponha TOTAL na frente das outras.", dica: "Você quer outra TOTAL ou a mesma em outro lugar?", porque: "Sem Ctrl, arrastar só muda a aba de lugar. Com Ctrl nasceria uma cópia." },
        { id: "2p4", forma: "situacao", roteiro: "e02-sit-mes-novo" }
      ],
      foraAba: [
        { id: "2q1", tipo: "foraAba", forma: "fazer", cfg: {}, cena: ["Uma das duas últimas abas está vazia. A outra tem contas."], pergunta: "Exclua só a aba vazia." },
        { id: "2q2", tipo: "foraAba", forma: "escolha", cfg: {}, cena: ["A célula C2 busca um número na aba DADOS, que vai ser excluída."], pergunta: "O que acontece com C2?", dica: "Se a aba sumir, de onde a fórmula tira o número?", porque: "A fórmula perde a célula que usava e mostra #REF!. Antes de excluir, veja quem usa a aba." },
        { id: "2q3", forma: "situacao", roteiro: "e02-sit-faxina" }
      ]
    },
    /* mesma receita do bloco 1: aprende, pratica, mistura com o que já sabe (também do bloco 1) e enfrenta o chefe */
    fases: [
      { nome: "Muralha Furada", parte: "Pôr e tirar", reg: 2, lugar: 7, novos: ["foraLinha", "novaLinha"], bichos: ["oca", "centolinha", "senta"], lutas: [["foraLinha", "2a1", 0], ["foraLinha", "2a2", 1], ["novaLinha", "2b1", 0], ["foraLinha", "2a3", 2], ["novaLinha", "2b2", 1], ["salto", "*", 2], ["novaLinha", "2b1", 2]], chefe: { nome: "Boca Oca da Muralha", bicho: "oca", rodadas: [["foraLinha", "2a4"], ["novaLinha", "2b3"], ["novaLinha", "2b4"]] } },
      { nome: "Vila das Colunas", parte: "Pôr e tirar", reg: 1, lugar: 1, novos: ["colunas", "encaixa"], bichos: ["senta", "centolinha", "oca"], lutas: [["colunas", "2c1", 0], ["colunas", "2c3", 1], ["encaixa", "2n1", 0], ["colunas", "2c2", 2], ["encaixa", "2n3", 1], ["regiao", "*", 2], ["encaixa", "2n2", 2]], chefe: { nome: "Senta-em-Cima", bicho: "senta", rodadas: [["colunas", "2c4"], ["encaixa", "2n4"], ["foraLinha", "*"]] } },
      { nome: "Neblina do Sumiço", parte: "Ver melhor", reg: 0, lugar: 4, novos: ["esconde", "mostra"], bichos: ["fantasma", "gosma", "meio"], lutas: [["esconde", "2d1", 0], ["esconde", "2d2", 1], ["mostra", "2e1", 0], ["esconde", "2d3", 2], ["mostra", "2e3", 1], ["mostra", "2e2", 2], ["barra", "*", 2]], chefe: { nome: "Espaço-Fantasma", bicho: "fantasma", rodadas: [["esconde", "2d4"], ["esconde", "2d5"], ["mostra", "2e4"]] } },
      { nome: "Torre do Vigia", parte: "Ver melhor", reg: 1, lugar: 5, novos: ["congela", "grade"], bichos: ["gosma", "risquinho", "fantasma"], lutas: [["congela", "2f1", 0], ["grade", "2g1", 0], ["congela", "2f3", 1], ["grade", "2g2", 2], ["mostra", "*", 2], ["congela", "2f1", 2]], chefe: { nome: "Gosma Cadê", bicho: "gosma", rodadas: [["congela", "2f2"], ["esconde", "*"], ["congela", "2f4"]] } },
      { nome: "Forja das Letras", parte: "Mexer rápido", reg: 2, lugar: 8, novos: ["f2", "duasLinhas", "trocar"], bichos: ["trocaletra", "ogro", "risquinho"], lutas: [["f2", "2h1", 0], ["f2", "2h3", 1], ["duasLinhas", "2i1", 0], ["trocar", "2m1", 0], ["f2", "2h2", 2], ["duasLinhas", "2i3", 2], ["trocar", "2m3", 1], ["localizar", "*", 2]], chefe: { nome: "Trocaletra-Mor", bicho: "trocaletra", rodadas: [["duasLinhas", "2i2"], ["trocar", "2m2"], ["trocar", "2m4"]] } },
      { nome: "Salão dos Selos", parte: "Mexer rápido", reg: 3, lugar: 2, novos: ["separadas", "varias", "ateFim"], bichos: ["repeteco", "meio", "centolinha"], lutas: [["separadas", "2j1", 0], ["separadas", "2j2", 1], ["varias", "2k1", 0], ["ateFim", "2l1", 0], ["varias", "2k3", 1], ["ateFim", "2l3", 1], ["selecao", "*", 2], ["separadas", "2j3", 2]], chefe: { nome: "Repeteco-Mor", bicho: "repeteco", rodadas: [["varias", "2k2"], ["ateFim", "2l2"], ["varias", "2k4"]] } },
      { nome: "Arquivo das Abas", parte: "Cuidar das abas", reg: 1, lugar: 6, novos: ["novaAba", "copiaAba", "foraAba"], bichos: ["guarda", "gosma", "oca"], lutas: [["novaAba", "2o1", 0], ["novaAba", "2o2", 1], ["copiaAba", "2p1", 0], ["foraAba", "2q1", 0], ["copiaAba", "2p2", 2], ["foraAba", "2q2", 1], ["abas", "*", 2], ["copiaAba", "2p3", 2]], chefe: { nome: "Guarda-Abas Mor", bicho: "guarda", rodadas: [["copiaAba", "2p4"], ["novaAba", "2o1"], ["foraAba", "2q3"]] } },
      { nome: "A Torre Torta", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["fantasma", "trocaletra", "repeteco", "guarda"], semNome: true, lutas: [["foraLinha", "*", 2], ["esconde", "*", 2], ["extremos", "*", 2], ["f2", "*", 2], ["alca", "*", 2]], chefe: { nome: "Torre Torta", bicho: "torre", rodadas: [["encaixa", "*"], ["congela", "*"], ["trocar", "*"], ["varias", "*"], ["copiaAba", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
