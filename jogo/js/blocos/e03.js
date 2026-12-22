/* Bloco 3 · E03 Preencher, colar especial e organizar dados. Mesma receita do bloco 2: a resposta certa é o que o caminho ideal produz no motor. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, end = Me.end, P = raiz.PlanilhaPalco;
  const { ent, um, mistura, lista, nomes, um1, pede, veja, COISA, GENTE } = CA1.KIT, SETOR = ["Torre", "Forja", "Horta", "Ponte"];
  const op = (n, nome) => nome ? { op: n, nome } : { op: n }, ALCA = op("alcaDupla"), VAZ = op("vazios"), CIMA = op("igualCima"), LINHA = op("linhaInteira"), CC = "Ctrl+C", CV = "Ctrl+V", CE = "Ctrl+Enter", CD = "Ctrl+D";
  const cola = (t) => ({ cola: t }), em = (e, nome) => nome ? { em: e, nome } : { em: e };
  const faixaC = (c, a, b) => end(a, c) + ":" + end(b, c);

  Object.assign(CA1.TIPOS_PROBLEMA, {
    alcaDupla(r, f) {
      const n = f.forma === "prever" ? 6 : ent(r, 30, 90), p = um(r, [1, 2, 5, 10]), a = f.um ? 1 : p * ent(r, 1, 3), L = []; for (let i = 0; i < n; i++) L.push([i < 2 ? a + i * p : "", um(r, GENTE)]); const d = lista(r, ["SENHA", "NOME"], L), def = um1(d); if (n > 9) for (const k in d.tom) if (d.tom[k] === "cheia") delete d.tom[k]; const y = d.l, T = { A: a, B: a + p };
      if (f.forma === "prever") { const g = ent(r, 3, 4); delete d.cel[end(y + g, 2)]; def.selecao = faixaC(1, y, y + 1); def.cursor = end(y, 1); const alvo = end(y + g - 1, 1); return { def, ideal: [ALCA], prever: alvo, mostra: ["Duplo clique na alça"], cols: 5, troca: T, para: alvo, apostou: "Você apostou em {ID}, e a alça parou em " + alvo + "." }; }
      if (f.escolhe) { def.cursor = end(y - 1, 1); const q = em(faixaC(1, y, y + 1), "Selecionar " + a + " e " + (a + p)); return pede(def, [q, ALCA], { baralho: mistura(r, [q, em(end(y, 1), "Selecionar só o " + a), ALCA, CE]), troca: T }); }
      def.selecao = faixaC(1, y, y + 1); return pede(def, [ALCA], { baralho: mistura(r, [ALCA, { pega: "alca", ate: end(7, 1) }, CE, "Ctrl+Shift+ArrowDown"]), troca: T });
    },
    copiaBaixo(r, f) {
      const n = 5, G = nomes(r, n), v = um(r, ["Suzano", "Mogi", "Poá"]), lado = f.lado;
      if (lado) { const c = { B2: "ITEM", C2: "JAN", D2: "FEV", E2: "MAR", B3: G[0], C3: ent(r, 10, 90), B4: G[1], C4: ent(r, 10, 90) }, t = { B2: "cab", C2: "cab", D2: "cab", E2: "cab" }; ["B3", "B4", "C3", "C4", "D3", "D4", "E3", "E4"].forEach((k) => { t[k] = "cheia"; }); return pede({ abas: [{ nome: "Planilha1", cel: c, tom: t }], cursor: "C3", selecao: "C3:E4" }, ["Ctrl+R"], { baralho: mistura(r, ["Ctrl+R", CD, CE, CV]) }); }
      const d = lista(r, ["ITEM", "CIDADE"], G.map((g, i) => [g, i ? "" : v])), def = um1(d), y = d.l, T = { V: v }; def.cursor = end(y, 2);
      if (f.forma === "escolha") { def.selecao = faixaC(2, y - 1, y + n - 1); return veja(def, [CD], mistura(r, ["CIDADE em todas", v + " em todas", "Nada"]), "CIDADE em todas", { fica: [end(y + 2, 2), "CIDADE"], troca: T }); }
      if (f.escolhe) { def.cursor = end(y - 1, 1); const q = em(faixaC(2, y, y + n - 1), "Selecionar " + faixaC(2, y, y + n - 1)); return pede(def, [q, CD], { baralho: mistura(r, [q, em(faixaC(2, y - 1, y + n - 1), "Selecionar " + faixaC(2, y - 1, y + n - 1)), CD, "Delete"]), troca: T }); }
      def.selecao = faixaC(2, y, y + n - 1); return pede(def, [CD], { baralho: mistura(r, [CD, "Ctrl+R", CE, "Delete"]), troca: T });
    },
    serie(r, f) {
      const n = f.mes ? 5 : 6, nf = f.mes ? "dd/mm/yyyy" : "ddd dd/mm", s0 = f.mes ? P.serialData(2027, ent(r, 1, 8), um(r, [5, 8, 10, 12, 15, 20])) : (() => { let s = P.serialData(2027, ent(r, 1, 11), ent(r, 1, 28)); while (P.dataDeSerial(s).sem !== (f.forma === "escolha" ? 5 : ent(r, 2, 4))) s++; return s; })();
      const c = { B2: f.mes ? "BOLETO" : "AULA", C2: "DATA", C3: s0 }, t = { B2: "cab", C2: "cab" }; for (let i = 0; i < n; i++) { c[end(2 + i, 1)] = i + 1 + "º"; t[end(2 + i, 1)] = t[end(2 + i, 2)] = "cheia"; } const ate = end(1 + n, 2), def = { abas: [{ nome: "Planilha1", cel: c, tom: t, nf: { ["C3:" + ate]: nf } }], cursor: "C3" }, S = (k) => ({ serie: k, ate }), txt = (s) => P.formata(s, nf);
      if (f.forma === "escolha") return veja(def, [S("util")], mistura(r, [txt(s0 + 3), txt(s0 + 1), txt(s0 + 7)]), txt(s0 + 3), { fica: ["C4", s0 + 3], troca: { DIA: txt(s0) } });
      return pede(def, [S(f.mes ? "mes" : "util")], { baralho: mistura(r, [S("dia"), S("util"), S("mes"), S("ano")]), troca: { D: P.dataDeSerial(s0).d } });
    },
    virar(r, f) {
      const G = nomes(r, 3), c = { B2: "ITEM", C2: "QTD" }, t = { B2: "cab", C2: "cab" }, V = G.map(() => ent(r, 5, 95)); G.forEach((g, i) => { c[end(2 + i, 1)] = g; c[end(2 + i, 2)] = V[i]; t[end(2 + i, 1)] = t[end(2 + i, 2)] = "cheia"; }); const def = { abas: [{ nome: "Planilha1", cel: c, tom: t }], cursor: "B2", selecao: "B2:C5" }, ideal = [CC, em("B7"), cola("transpor")];
      if (f.forma === "prever") { const k = ent(r, 0, 2); return { def, ideal, prever: end(6, 2 + k), chega: G[k], mostra: ["Ctrl + C", "Clique em B7", "Transpor"], troca: { X: G[k] }, cols: 5, apostou: "Você apostou em {ID}, e " + G[k] + " foi para " + end(6, 2 + k) + "." }; }
      if (f.forma === "viu") { const W = um(r, [[ideal, "Copiou e virou"], [[CC, em("B7"), CV], "Copiou igual"], [["Ctrl+X", em("B7"), CV], "Mudou de lugar"]]); return veja(def, W[0], ["Copiou e virou", "Copiou igual", "Mudou de lugar"], W[1], { linhas: 10 }); }
      return pede(def, ideal, { baralho: mistura(r, [CC, em("B7"), cola("transpor"), CV]) });
    },
    soValores(r, f) {
      const q = [ent(r, 2, 9), ent(r, 2, 9), ent(r, 2, 9)], p = [ent(r, 3, 12), ent(r, 3, 12), ent(r, 3, 12)], G = nomes(r, 3), c = { B2: "ITEM", C2: "QTD", D2: "PREÇO", E2: "", B7: "Total", C7: "=SUMPRODUCT(C3:C5,D3:D5)", B8: "Hoje" }, t = { B2: "cab", C2: "cab", D2: "cab", C7: "destaque", C8: "destino" }; delete c.E2; G.forEach((g, i) => { c[end(2 + i, 1)] = g; c[end(2 + i, 2)] = q[i]; c[end(2 + i, 3)] = p[i]; }); const tot = q[0] * p[0] + q[1] * p[1] + q[2] * p[2], def = { abas: [{ nome: "Planilha1", cel: c, tom: t }], cursor: "C7" }, ideal = [CC, em("C8"), cola("valores")];
      if (f.forma === "escolha") { const n2 = q[0] + ent(r, 1, 4), novo = tot + (n2 - q[0]) * p[0]; return veja(def, ideal.concat([em("C3"), { txt: String(n2) }, "Enter"]), mistura(r, ["Continua " + tot, "Vira " + novo, "Dá erro"]), "Continua " + tot, { fica: ["C8", tot], troca: { N: n2 } }); }
      return pede(def, ideal, { baralho: mistura(r, [CC, em("C8"), cola("valores"), CV]), troca: { T: tot } });
    },
    contaCola(r, f) {
      const G = nomes(r, 4), S = f.soma, k = S ? um(r, [10, 20, 50]) : um(r, [2, 3, 10]), d = lista(r, ["ITEM", S ? "ESTOQUE" : "PREÇO"], G.map((g) => [g, ent(r, 4, 40)])), y = d.l, def = um1(d), fx = faixaC(2, y, y + 3); d.cel.E2 = S ? "CHEGOU" : "VEZES"; d.tom.E2 = "cab"; d.cel.E3 = k; d.tom.E3 = "destaque"; def.cursor = "E3"; const T = { K: k }, sel = em(fx, "Selecionar " + fx);
      if (f.forma === "escolha") { d.cel.E2 = "SINAL"; d.cel.E3 = -1; const v = d.cel[end(y, 2)]; return veja(def, [CC, sel, cola("mult")], mistura(r, [String(-v), String(v - 1), "-1"]), String(-v), { fica: [end(y, 2), -v], troca: { V: v, ITEM: G[0] } }); }
      const certo = S ? "soma" : "mult", erra = S ? "mult" : "soma"; return pede(def, [CC, sel, cola(certo)], { baralho: mistura(r, [CC, sel, cola(certo), cola(erra)]), troca: T });
    },
    completaVazios(r, f) {
      const S = nomes(r, 2, SETOR), a = ent(r, 2, 3), G = ordemDe(r, 5), L = G.map((g, i) => [i === 0 ? S[0] : i === a ? S[1] : "", g]), d = f.zero ? lista(r, ["DIA", "VENDA"], ["Seg", "Ter", "Qua", "Qui", "Sex"].map((x, i) => [x, i === 1 || i === 1 + a ? "" : ent(r, 20, 99)])) : lista(r, ["SETOR", "NOME"], L), y = d.l, def = um1(d);
      if (f.zero) { def.selecao = faixaC(2, y, y + 4); def.cursor = end(y, 2); return pede(def, [VAZ, { txt: "0" }, CE], { baralho: mistura(r, [VAZ, { txt: "0" }, CIMA, CE]) }); }
      def.selecao = faixaC(1, y, y + 4); def.cursor = end(y, 1); if (f.forma === "escolha") { const k = end(y + 4, 1); return veja(def, [VAZ, CIMA, CE], mistura(r, [S[1], S[0], "Fica vazia"]), S[1], { fica: [k, S[1]], troca: { CEL: k } }); }
      return pede(def, [VAZ, CIMA, CE], { baralho: mistura(r, [VAZ, CIMA, CE, "Enter"]) });
    },
    linhasOcas(r, f) {
      const G = nomes(r, 4), i = ent(r, 1, 2), L = []; G.forEach((g, k) => { L.push([g, ent(r, 3, 60)]); if (k === i - 1 || k === 2) L.push(["", ""]); }); const d = lista(r, ["ITEM", "QTD"], L), y = d.l, def = um1(d);
      if (f.forma === "viu") { L.forEach((q, k) => { if (q[0] && k === 1) { /* nada */ } }); const c2 = {}, t2 = {}, H = nomes(r, 5); c2.B2 = "ITEM"; c2.C2 = "QTD"; t2.B2 = t2.C2 = "cab"; const b = ent(r, 1, 2); H.forEach((g, k) => { c2[end(2 + k, 1)] = g; if (k !== b) c2[end(2 + k, 2)] = (k + 1) * 10; t2[end(2 + k, 1)] = t2[end(2 + k, 2)] = "cheia"; }); const D = { abas: [{ nome: "Planilha1", cel: c2, tom: t2 }], cursor: "C3", selecao: "C3:C7" }, W = um(r, [[[VAZ, LINHA], "Tirou a linha inteira"], [[VAZ, op("sobe")], "Subiu só as células"], [[VAZ, "Ctrl+9"], "Escondeu a linha"]]); return veja(D, W[0], ["Tirou a linha inteira", "Subiu só as células", "Escondeu a linha"], W[1]); }
      def.selecao = faixaC(1, y, y + 5); def.cursor = end(y, 1); return pede(def, [VAZ, LINHA], { baralho: mistura(r, [VAZ, LINHA, "Delete", "Ctrl+9"]) });
    },
    repetidos(r, f) {
      const G = nomes(r, 3, GENTE), ord = um(r, [[0, 1, 0, 2, 1], [0, 1, 1, 2, 0], [0, 0, 1, 2, 1]]), d = lista(r, ["FICHA", "NOME"], ord.map((k, i) => [101 + i, G[k]])), def = um1(d); def.cursor = end(d.l, 1); const so = { dup: ["C"], nome: "Comparar só NOME" }, tudo = { dup: ["B", "C"], nome: "Comparar FICHA e NOME" };
      if (f.forma === "escolha") return veja(def, [{ dup: ["B", "C"], nada: 1, nome: tudo.nome }], mistura(r, ["Ficam as 5", "Ficam 3", "Fica 1"]), "Ficam as 5", { fica: [end(d.l + 4, 1), 105] });
      return pede(def, [so], { baralho: mistura(r, [so, tudo, { classifica: ["C"], nome: "Classificar por NOME" }, "Delete"]) });
    },
    classifica(r, f) {
      const G = nomes(r, 5), V = mistura(r, [12, 27, 35, 48, 63, 71, 86]).slice(0, 5), d = lista(r, ["ITEM", "QTD"], G.map((g, i) => [g, V[i]])), y = d.l, def = um1(d); def.cursor = end(y + 1, 2); const M = { classifica: ["-C"], nome: "QTD, do maior ao menor" }, m = { classifica: ["C"], nome: "QTD, do menor ao maior" }, so = { classifica: [f.menor ? "C" : "-C"], so: 1, nome: "Só a coluna QTD, sem a tabela" }, az = { classifica: ["B"], nome: "ITEM, de A a Z" };
      if (f.forma === "prever") { const X = um(r, G), k = G.slice().sort((a, b) => a.localeCompare(b, "pt")).indexOf(X), p = end(y + k, 1); return { def, ideal: [az], prever: p, chega: X, mostra: ["Classificar ITEM, de A a Z"], troca: { X }, cols: 5, apostou: "Você apostou em {ID}, e " + X + " parou em " + p + "." }; }
      if (f.forma === "viu") { const W = um(r, [[M, "A tabela inteira, por QTD"], [so, "Só os números, os itens não"], [az, "A tabela inteira, por ITEM"]]); return veja(def, [W[0]], ["A tabela inteira, por QTD", "Só os números, os itens não", "A tabela inteira, por ITEM"], W[1]); }
      return pede(def, [f.menor ? m : M], { baralho: mistura(r, [M, m, so, az]) });
    },
    niveis(r, f) {
      const S = nomes(r, 2, SETOR), G = nomes(r, 5, GENTE), V = mistura(r, [15, 22, 38, 41, 57, 66, 79]).slice(0, 5), k = mistura(r, [0, 1, 0, 1, 0]), d = lista(r, ["SETOR", "NOME", "PONTOS"], G.map((g, i) => [S[k[i]], g, V[i]])), y = d.l, def = um1(d); def.cursor = end(y, 1); const A = { classifica: ["B", "-D"], nome: "SETOR, depois PONTOS" }, B = { classifica: ["-D", "B"], nome: "PONTOS, depois SETOR" }, C = { classifica: ["B", "C"], nome: "SETOR, depois NOME" }, D = { classifica: ["C"], nome: "Só NOME" };
      if (f.forma === "prever") { const L = G.map((g, i) => [S[k[i]], g, V[i]]).sort((a, b) => a[0].localeCompare(b[0], "pt") || b[2] - a[2]), i = ent(r, 0, 4), p = end(y + i, 2); return { def, ideal: [A], prever: p, chega: L[i][1], mostra: ["SETOR, depois PONTOS"], troca: { X: L[i][1] }, cols: 5, apostou: "Você apostou em {ID}, e " + L[i][1] + " parou em " + p + "." }; }
      return pede(def, [A], { baralho: mistura(r, [A, B, C, D]) });
    },
    calendario(r, f) {
      const dias = r() < .5, N = dias ? ["Seg", "Ter", "Qua", "Qui", "Sex"] : ["JAN", "FEV", "MAR", "ABR", "MAI"]; let L = mistura(r, N); while (L.join() === N.join()) L = mistura(r, N); const d = lista(r, [dias ? "DIA" : "MÊS", "VENDA"], L.map((x) => [x, ent(r, 10, 99)])), y = d.l, def = um1(d); def.cursor = end(y, 1); const O = { classifica: ["B#"], nome: "Lista Personalizada" }, az = { classifica: ["B"], nome: "De A a Z" }, za = { classifica: ["-B"], nome: "De Z a A" }, v = { classifica: ["-C"], nome: "Maior VENDA antes" };
      if (f.forma === "escolha") { const p = N.slice().sort((a, b) => a.localeCompare(b, "pt"))[0]; return veja(def, [az], mistura(r, [p, N[0], N[4] === p ? N[2] : N[4]].filter((x, i, T) => T.indexOf(x) === i)), p, { fica: [end(y, 1), p] }); }
      return pede(def, [O], { baralho: mistura(r, [O, az, za, v]) });
    },
    filtro(r, f) {
      const S = nomes(r, 3, SETOR), G = nomes(r, 6), k = mistura(r, [0, 0, 1, 1, 2, 2]), d = lista(r, ["ITEM", "SETOR"], G.map((g, i) => [g, S[k[i]]])), y = d.l, def = um1(d), L = "Ctrl+Shift+L", so = (x) => ({ filtra: "C", so: x }); def.cursor = end(y, 1); const T = { S: S[0], B: S[1] };
      if (f.forma === "escolha") { def.antes = [L]; return veja(def, [so(S[0])], ["Continuam lá, escondidas", "Foram apagadas", "Foram para o fim da lista"], "Continuam lá, escondidas", { troca: T, some: 1 }); }
      if (f.limpa) { def.antes = [L, so(S[1])]; const q = op("limpaFiltro"); return pede(def, [q], { baralho: mistura(r, [q, "Ctrl+Shift+Mais", "Delete", so(S[0])]), troca: T }); }
      return pede(def, [L, so(S[0])], { baralho: mistura(r, [L, so(S[0]), so(S[1]), "Delete"]), troca: T });
    },
    regra(r, f) {
      const S = nomes(r, 2, SETOR), G = nomes(r, 6), c = um(r, [30, 40, 50]), V = mistura(r, [c, c - ent(r, 3, 9), c - ent(r, 11, 19), c + ent(r, 2, 9), c + ent(r, 11, 25), c + ent(r, 26, 40)]), k = misturaAte(r, [0, 1, 0, 1, 0, 1], (K) => K.some((x, i) => !x && V[i] < c) && K.some((x, i) => x && V[i] >= c)), d = lista(r, ["ITEM", "SETOR", "QTD"], G.map((g, i) => [g, S[k[i]], V[i]])), y = d.l, def = um1(d), R = (o) => ({ filtra: "D", op2: o, v: c, nome: "QTD " + { ">": "maior que ", ">=": "maior ou igual a ", "<": "menor que ", "<=": "menor ou igual a " }[o] + c }), so = (x) => ({ filtra: "C", so: x, nome: "SETOR " + x }); def.cursor = end(y, 1); def.antes = ["Ctrl+Shift+L"]; const T = { C: c, S: S[0], B: S[1] };
      if (f.forma === "escolha") { const n = V.filter((v, i) => k[i] === 0 && v >= c).length, m = V.filter((v) => v >= c).length, O = [n, m, 3].filter((x, i, Q) => Q.indexOf(x) === i); let z = 0; while (O.length < 3) { if (!O.includes(z)) O.push(z); z++; } return veja(def, [so(S[0]), R(">=")], O.slice().sort((a, b) => a - b).map((x) => x + (x === 1 ? " linha" : " linhas")), n + (n === 1 ? " linha" : " linhas"), { troca: T, vistas: n }); }
      if (f.duas) return pede(def, [so(S[0]), R(">=")], { baralho: mistura(r, [so(S[0]), so(S[1]), R(">="), R("<")]), troca: T });
      const o = f.menos ? "<" : ">="; return pede(def, [R(o)], { baralho: mistura(r, [R(">"), R(">="), R("<"), R("<=")]), troca: T });
    }
  });
  function misturaAte(r, L, serve) { let k; do k = mistura(r, L); while (!serve(k)); return k; }
  function ordemDe(r, n) { return nomes(r, n, GENTE); }

  CA1.BLOCOS.push({
    id: "E03", encontro: 3, nome: "Encher e organizar listas", titulo: "Rio das Listas",
    comandos: {
      alcaDupla: { nome: "Duplo clique na alça", licao: "e03-alca-duplo", teclas: "Duplo clique na alça", golpe: ["Alça", "chuva"], bicho: "centolinha", vilao: "Centolinha sem Fim", outros: [["repeteco", "Repeteco da Fila"]],
        faz: "Enche a coluna até onde a coluna ao lado tem dados.", onde: "Numerar uma lista de 800 nomes num gesto.", dica: "A lista passa da tela. Que gesto desce sozinho até o fim dela?", porque: "Duplo clique na alça desce até onde a coluna do lado tem dados. Duas células selecionadas dizem de quanto em quanto ele conta." },
      copiaBaixo: { nome: "Copiar para baixo ou para o lado", licao: "e03-ctrl-d", teclas: "Ctrl + D e Ctrl + R", golpe: ["Copiar abaixo", "corte"], bicho: "repeteco", vilao: "Repeteco", outros: [["meio", "Meio-a-Meio Copião"]],
        faz: "Repete a primeira célula da seleção em todas as outras.", onde: "Pôr a mesma cidade em vinte linhas.", dica: "A primeira da seleção é a que se repete. Ela é a célula certa?", porque: "Ctrl + D copia a primeira linha da seleção para baixo. Ctrl + R copia a primeira coluna para a direita." },
      serie: { nome: "Série de dias e meses", licao: "e03-serie", teclas: "Botão direito na alça, Série", golpe: ["Série", "raio", "Série"], bicho: "placa", vilao: "Placa do Calendário", outros: [["fantasma", "Fantasma do Domingo"]],
        faz: "Enche com datas, pulando fim de semana ou de mês em mês.", onde: "Montar o calendário das aulas do mês.", dica: "As datas andam de quanto em quanto? Fim de semana conta?", porque: "Dias da Semana pula sábado e domingo. Preencher Meses mantém o dia e troca o mês." },
      virar: { nome: "Virar a tabela", licao: "e03-transpor", teclas: "Ctrl + C, Transpor", golpe: ["Transpor", "corte", "Transpor"], bicho: "meio", vilao: "Meio-a-Meio Virado", outros: [["bruxa", "Bruxa Volta-e-Meia"]],
        faz: "Cola com as linhas virando colunas e as colunas virando linhas.", onde: "Pôr em pé uma tabela que veio deitada.", dica: "Depois de copiar, que tipo de colar troca linha por coluna?", porque: "Copie, vá para uma área livre e cole com Transpor. Ctrl + V cola do mesmo jeito que estava." },
      soValores: { nome: "Colar só os valores", licao: "e03-so-valores", teclas: "Ctrl + C, Colar Valores", golpe: ["Só valores", "raio", "Valores"], bicho: "fantasma", vilao: "Fantasma da Fórmula", outros: [["trocaletra", "Trocaletra da Conta"]],
        faz: "Leva o número pronto e deixa a fórmula para trás.", onde: "Guardar o fechamento de hoje antes de mudar os dados.", dica: "O número precisa parar de mudar. O que o Ctrl + V leva junto?", porque: "Ctrl + V leva a fórmula, que continua recalculando. Colar Valores leva só o número, e ele não muda mais." },
      contaCola: { nome: "Fazer conta ao colar", licao: "e03-operacao", teclas: "Ctrl + C, Colar com operação", golpe: ["Conta ao colar", "chuva", "Colar Especial"], bicho: "bruxa", vilao: "Bruxa Volta-e-Meia", outros: [["senta", "Senta-em-Cima da Conta"]],
        faz: "Soma, multiplica ou divide a lista toda pelo número copiado.", onde: "Subir todos os preços sem criar outra coluna.", dica: "Cada número da lista vai somar ou multiplicar pelo que foi copiado?", porque: "Copie o número, selecione a lista e cole com a operação. Cada célula faz a conta com o número copiado, no próprio lugar." },
      completaVazios: { nome: "Completar os vazios", licao: "e03-vazios", teclas: "F5, Especial, Em branco", golpe: ["Em branco", "chuva", "Em branco"], bicho: "oca", vilao: "Boca Oca", outros: [["gosma", "Gosma dos Buracos"]],
        faz: "Seleciona só as células vazias, para encher todas de uma vez.", onde: "Repetir o setor em cada linha de um relatório.", dica: "Primeiro pegue só as vazias. O que cada uma deve receber?", porque: "Especial, Em branco pega só as vazias. Com = ↑ cada uma copia a de cima, e Ctrl + Enter grava em todas." },
      linhasOcas: { nome: "Tirar as linhas vazias", licao: "e03-linhas-vazias", teclas: "Em branco, Ctrl + -", golpe: ["Linhas vazias", "corte", "Ctrl + -"], bicho: "oca", vilao: "Boca Oca Faminta", outros: [["centolinha", "Centolinha Furada"]],
        faz: "Acha as linhas vazias e tira todas juntas.", onde: "Limpar um arquivo que veio do sistema.", dica: "Depois de pegar os vazios, o que tira a linha toda do lugar?", porque: "Especial, Em branco pega os vazios, e Ctrl + - com Linha inteira tira as linhas. Delete não faz nada no que já está vazio." },
      repetidos: { nome: "Remover repetidos", licao: "e03-duplicatas", teclas: "Dados, Remover Duplicatas", golpe: ["Duplicatas", "corte", "Remover Duplicatas"], bicho: "repeteco", vilao: "Repeteco Gêmeo", outros: [["meio", "Meio-a-Meio Gêmeo"]],
        faz: "Deixa cada um uma vez só, comparando as colunas que você marcar.", onde: "Uma lista de convidados feita de três planilhas.", dica: "O que diz que duas linhas são da mesma pessoa?", porque: "Só conta como repetida a linha igual em todas as colunas marcadas. Marque só as que identificam: a ficha muda, o nome não." },
      classifica: { nome: "Classificar por uma coluna", licao: "e03-classificar", teclas: "Dados, Classificar", golpe: ["Classificar", "raio", "Classificar"], bicho: "trocaletra", vilao: "Trocaletra Bagunceiro", outros: [["placa", "Placa Fora de Ordem"]],
        faz: "Põe a tabela em ordem, com cada linha inteira junta.", onde: "Ver quem vendeu mais.", dica: "Qual coluna manda na ordem? E as outras vão junto?", porque: "A tabela inteira precisa andar junta. Classificar uma coluna sozinha deixa cada nome com o valor de outro." },
      niveis: { nome: "Classificar com dois níveis", licao: "e03-dois-niveis", teclas: "Classificar, Adicionar Nível", golpe: ["Dois níveis", "raio", "Dois níveis"], bicho: "torre", vilao: "Torrinha dos Níveis", outros: [["trocaletra", "Trocaletra Empatado"]],
        faz: "A primeira coluna manda, e a segunda decide os empates.", onde: "O melhor de cada loja, loja por loja.", dica: "O que precisa ficar junto? Essa coluna vem primeiro.", porque: "O primeiro nível agrupa. O segundo só decide a ordem dentro de cada grupo." },
      calendario: { nome: "Ordem do calendário", licao: "e03-lista-propria", teclas: "Classificar, Lista Personalizada", golpe: ["Calendário", "raio", "Lista Personalizada"], bicho: "placa", vilao: "Placa dos Meses", outros: [["ogro", "Ogro da Semana"]],
        faz: "Classifica meses e dias pela ordem do calendário.", onde: "JAN antes de FEV, e não ABR em primeiro.", dica: "De A a Z, qual viria primeiro?", porque: "De A a Z põe ABR antes de JAN. A Lista Personalizada conhece a ordem dos meses e dos dias." },
      filtro: { nome: "Filtrar", licao: "e03-filtro", teclas: "Ctrl + Shift + L", golpe: ["Filtro", "chuva"], bicho: "gosma", vilao: "Gosma Peneira", outros: [["risquinho", "Risquinho da Rede"]],
        faz: "Mostra só as linhas que interessam e esconde o resto.", onde: "Ver só os pedidos de uma loja.", dica: "Nada pode sumir do arquivo. O que só esconde?", porque: "O filtro esconde as outras linhas sem apagar. Ligue com Ctrl + Shift + L, escolha na setinha, e limpe para ver tudo de novo." },
      regra: { nome: "Filtrar por regra", licao: "e03-filtro-regra", teclas: "Filtros de Número", golpe: ["Filtro por regra", "chuva"], bicho: "risquinho", vilao: "Risquinho da Rede", outros: [["gosma", "Gosma Peneira"]],
        faz: "Filtra por maior, menor ou igual, e em mais de uma coluna.", onde: "Pedidos atrasados acima de 500 reais.", dica: "O próprio número entra ou fica de fora?", porque: "Maior que deixa o próprio número de fora. Maior ou igual inclui. Com duas colunas, só aparece quem cumpre as duas." }
    },
    situacoes: {
      alcaDupla: [
        { id: "3a1", tipo: "alcaDupla", forma: "fazer", cfg: {}, cena: ["A lista tem dezenas de nomes. As duas primeiras senhas já estão selecionadas."], pergunta: "Complete a coluna SENHA até o fim da lista." },
        { id: "3a2", tipo: "alcaDupla", forma: "fazer", cfg: { escolhe: 1 }, cena: ["As senhas vão {A}, {B} e assim por diante."], pergunta: "Complete a sequência até o último nome.", dica: "Uma célula sozinha não diz de quanto em quanto. Quantas selecionar?" },
        { id: "3a3", tipo: "alcaDupla", forma: "prever", cfg: {}, cena: ["Falta um nome no meio da lista ao lado."], pergunta: "Até que célula a alça vai descer?", dica: "A alça segue a coluna ao lado. Onde ela acaba?", porque: "O duplo clique para no primeiro vazio da coluna ao lado." },
        { id: "3a4", forma: "situacao", roteiro: "e03-sit-conta-longa" }
      ],
      copiaBaixo: [
        { id: "3b1", tipo: "copiaBaixo", forma: "fazer", cfg: {}, cena: ["Todos os itens são de {V}. As células já estão selecionadas."], pergunta: "Repita {V} em todas." },
        { id: "3b2", tipo: "copiaBaixo", forma: "fazer", cfg: { escolhe: 1 }, cena: ["Todos os itens são de {V}. Cuidado com o título."], pergunta: "Repita {V} até o último item." },
        { id: "3b3", tipo: "copiaBaixo", forma: "escolha", cfg: {}, cena: ["O título foi selecionado junto, e alguém vai apertar Ctrl + D."], pergunta: "O que fica na coluna?" },
        { id: "3b4", tipo: "copiaBaixo", forma: "fazer", cfg: { lado: 1 }, cena: ["FEV e MAR vão repetir os números de JAN."], pergunta: "Copie JAN para as duas colunas da direita.", dica: "Ctrl + D copia para baixo. E para a direita?" }
      ],
      serie: [
        { id: "3c1", tipo: "serie", forma: "fazer", cfg: {}, cena: ["As aulas são em dias seguidos, sem sábado nem domingo."], pergunta: "Preencha as datas das aulas." },
        { id: "3c2", tipo: "serie", forma: "fazer", cfg: { mes: 1 }, cena: ["O boleto vence todo dia {D}."], pergunta: "Preencha os vencimentos dos próximos meses." },
        { id: "3c3", tipo: "serie", forma: "escolha", cfg: {}, cena: ["A primeira aula é {DIA}, e a série é Dias da Semana."], pergunta: "Quando é a segunda aula?" },
        { id: "3c4", forma: "situacao", roteiro: "e03-sit-agenda" }
      ],
      virar: [
        { id: "3d1", tipo: "virar", forma: "fazer", cfg: {}, cena: ["A tabela está em pé, e o cartaz pede deitada."], pergunta: "Refaça a tabela deitada, a partir de B7." },
        { id: "3d2", tipo: "virar", forma: "prever", cfg: {}, cena: ["A tabela selecionada vai ser virada, a partir de B7."], pergunta: "Em que célula {X} vai parar?", dica: "Os títulos viram a primeira coluna. O primeiro item vem logo ao lado." },
        { id: "3d3", tipo: "virar", forma: "viu", cfg: {}, cena: ["Compare a tabela de cima com a de baixo."], pergunta: "O que foi feito?", dica: "A de cima continua lá? A de baixo tem o mesmo formato?" }
      ],
      soValores: [
        { id: "3e1", tipo: "soValores", forma: "fazer", cfg: {}, cena: ["O total de hoje é {T}. Amanhã as quantidades mudam."], pergunta: "Guarde em C8 o total de hoje, sem fórmula." },
        { id: "3e2", tipo: "soValores", forma: "escolha", cfg: {}, cena: ["C7 foi colado em C8 só com valores. Depois, C3 muda para {N}."], pergunta: "O que acontece com C8?" },
        { id: "3e3", forma: "situacao", roteiro: "e03-sit-fechamento" }
      ],
      contaCola: [
        { id: "3f1", tipo: "contaCola", forma: "fazer", cfg: {}, cena: ["Todos os preços vão ficar {K} vezes maiores."], pergunta: "Atualize os preços no próprio lugar." },
        { id: "3f2", tipo: "contaCola", forma: "fazer", cfg: { soma: 1 }, cena: ["Chegaram {K} de cada item."], pergunta: "Atualize o ESTOQUE no próprio lugar." },
        { id: "3f3", tipo: "contaCola", forma: "escolha", cfg: {}, cena: ["O -1 vai ser copiado e colado com Multiplicação na coluna C."], pergunta: "{ITEM} tem {V}. Com quanto fica?" },
        { id: "3f4", forma: "situacao", roteiro: "e03-sit-sinal" }
      ],
      completaVazios: [
        { id: "3g1", tipo: "completaVazios", forma: "fazer", cfg: {}, cena: ["O setor só aparece na primeira pessoa de cada grupo."], pergunta: "Repita o setor em todas as linhas." },
        { id: "3g2", tipo: "completaVazios", forma: "fazer", cfg: { zero: 1 }, cena: ["Os vazios são dias sem venda."], pergunta: "Ponha 0 nos vazios, sem tocar nas vendas.", dica: "Dia sem venda recebe a venda do dia anterior ou zero?", porque: "Especial, Em branco pega só as vazias. Escreva 0 e use Ctrl + Enter: as vendas continuam como estavam." },
        { id: "3g3", tipo: "completaVazios", forma: "escolha", cfg: {}, cena: ["Os vazios da coluna SETOR vão receber = ↑ com Ctrl + Enter."], pergunta: "O que aparece em {CEL}?", dica: "Suba a partir dela: qual é o primeiro setor escrito?" }
      ],
      linhasOcas: [
        { id: "3h1", tipo: "linhasOcas", forma: "fazer", cfg: {}, cena: ["O arquivo do sistema veio com linhas vazias no meio."], pergunta: "Tire as linhas vazias, todas de uma vez." },
        { id: "3h2", tipo: "linhasOcas", forma: "viu", cfg: {}, cena: ["Um item estava sem quantidade. Repare nos pares."], pergunta: "O que foi feito?", dica: "Cada item ficou com a sua quantidade? E os números das linhas?", porque: "Linha inteira tira o item junto. Deslocar para cima sobe só as células, e cada item fica com o número de outro." },
        { id: "3h3", forma: "situacao", roteiro: "e03-sit-relatorio" }
      ],
      repetidos: [
        { id: "3i1", tipo: "repetidos", forma: "fazer", cfg: {}, cena: ["Cada pessoa entrou mais de uma vez, com fichas diferentes."], pergunta: "Deixe cada nome uma vez só." },
        { id: "3i2", tipo: "repetidos", forma: "escolha", cfg: {}, cena: ["Remover Duplicatas vai comparar FICHA e NOME juntas."], pergunta: "Quantas linhas ficam?" },
        { id: "3i3", forma: "situacao", roteiro: "e03-sit-clientes-unicos" },
        { id: "3i4", forma: "situacao", roteiro: "e03-sit-tiras" }
      ],
      classifica: [
        { id: "3j1", tipo: "classifica", forma: "fazer", cfg: {}, cena: ["O rei quer ver primeiro o que tem mais."], pergunta: "Ponha a maior QTD no alto da tabela." },
        { id: "3j2", tipo: "classifica", forma: "fazer", cfg: { menor: 1 }, cena: ["É preciso repor primeiro o que está acabando."], pergunta: "Ponha a menor QTD no alto da tabela." },
        { id: "3j3", tipo: "classifica", forma: "prever", cfg: {}, cena: ["A tabela vai ser classificada por ITEM, de A a Z."], pergunta: "Em que célula {X} vai parar?", dica: "Quantos itens vêm antes dele no alfabeto?" },
        { id: "3j4", tipo: "classifica", forma: "viu", cfg: {}, cena: ["Escolha um item e veja se ele levou a quantidade junto."], pergunta: "O que foi classificado?" }
      ],
      niveis: [
        { id: "3k1", tipo: "niveis", forma: "fazer", cfg: {}, cena: ["Cada setor tem o seu campeão."], pergunta: "Deixe os setores juntos e, em cada um, o maior primeiro." },
        { id: "3k2", tipo: "niveis", forma: "prever", cfg: {}, cena: ["A ordem é SETOR de A a Z e, dentro dele, mais PONTOS antes."], pergunta: "Em que célula {X} vai parar?" },
        { id: "3k3", forma: "situacao", roteiro: "e03-sit-maior-de-cada" }
      ],
      calendario: [
        { id: "3l1", tipo: "calendario", forma: "fazer", cfg: {}, cena: ["A tabela está fora da ordem do calendário."], pergunta: "Ponha na ordem do calendário." },
        { id: "3l2", tipo: "calendario", forma: "escolha", cfg: {}, cena: ["Alguém vai classificar a primeira coluna de A a Z."], pergunta: "Quem fica em primeiro?" }
      ],
      filtro: [
        { id: "3m1", tipo: "filtro", forma: "fazer", cfg: {}, cena: ["O guarda só quer ver os itens de {S}.", "Hoje só interessa {S}, mas o resto não pode sumir."], pergunta: "Mostre só {S}, sem apagar nada." },
        { id: "3m2", tipo: "filtro", forma: "escolha", cfg: {}, cena: ["O filtro vai mostrar só {S}."], pergunta: "O que acontece com as outras linhas?", dica: "Depois do filtro, os números das linhas pulam. O que isso diz?" },
        { id: "3m3", tipo: "filtro", forma: "fazer", cfg: { limpa: 1 }, cena: ["Parece que faltam itens, mas a setinha de SETOR está verde."], pergunta: "Faça todas as linhas voltarem.", dica: "Setinha verde quer dizer filtro ligado. O que traz tudo de volta?" }
      ],
      regra: [
        { id: "3n1", tipo: "regra", forma: "fazer", cfg: {}, cena: ["Entram os itens com {C} ou mais. O filtro já está ligado."], pergunta: "Mostre só quem tem {C} ou mais." },
        { id: "3n2", tipo: "regra", forma: "fazer", cfg: { menos: 1 }, cena: ["Vai faltar o que tem menos de {C}. Quem tem {C} está seguro."], pergunta: "Mostre só quem tem menos de {C}." },
        { id: "3n3", tipo: "regra", forma: "fazer", cfg: { duas: 1 }, cena: ["Interessa só {S}, e só o que tem {C} ou mais."], pergunta: "Mostre só quem cumpre as duas regras." },
        { id: "3n4", tipo: "regra", forma: "escolha", cfg: {}, cena: ["Dois filtros juntos: SETOR {S} e QTD maior ou igual a {C}."], pergunta: "Quantos itens aparecem?" },
        { id: "3n5", forma: "situacao", roteiro: "e03-sit-so-ver" }
      ]
    },
    fases: [
      { nome: "Escadaria da Fila", parte: "Encher colunas", reg: 0, lugar: 4, novos: ["alcaDupla", "copiaBaixo", "serie"], bichos: ["centolinha", "repeteco", "placa"], lutas: [["alcaDupla", "3a1", 0], ["copiaBaixo", "3b1", 0], ["serie", "3c1", 0], ["alcaDupla", "3a3", 1], ["copiaBaixo", "3b3", 1], ["serie", "3c3", 1], ["varias", "*", 2], ["alcaDupla", "3a2", 2]], chefe: { nome: "Placa do Calendário", bicho: "placa", rodadas: [["serie", "3c2"], ["copiaBaixo", "3b2"], ["serie", "3c4"]] } },
      { nome: "Casa dos Espelhos", parte: "Colar do jeito certo", reg: 1, lugar: 8, novos: ["virar", "soValores", "contaCola"], bichos: ["meio", "fantasma", "bruxa"], lutas: [["virar", "3d1", 0], ["virar", "3d2", 1], ["soValores", "3e1", 0], ["contaCola", "3f1", 0], ["virar", "3d3", 2], ["soValores", "3e2", 1], ["encaixa", "*", 2], ["contaCola", "3f3", 2]], chefe: { nome: "Bruxa Volta-e-Meia", bicho: "bruxa", rodadas: [["contaCola", "3f2"], ["soValores", "3e3"], ["contaCola", "3f4"]] } },
      { nome: "Caverna dos Buracos", parte: "Consertar listas", reg: 2, lugar: 7, novos: ["completaVazios", "linhasOcas", "repetidos"], bichos: ["oca", "gosma", "repeteco"], lutas: [["completaVazios", "3g1", 0], ["linhasOcas", "3h1", 0], ["repetidos", "3i1", 0], ["completaVazios", "3g3", 1], ["linhasOcas", "3h2", 1], ["repetidos", "3i2", 1], ["foraLinha", "*", 2], ["repetidos", "3i3", 2]], chefe: { nome: "Boca Oca Faminta", bicho: "oca", rodadas: [["completaVazios", "3g2"], ["linhasOcas", "3h3"], ["repetidos", "3i4"]] } },
      { nome: "Torneio da Ordem", parte: "Organizar", reg: 1, lugar: 2, novos: ["classifica", "niveis", "calendario"], bichos: ["trocaletra", "placa", "senta"], lutas: [["classifica", "3j1", 0], ["classifica", "3j3", 1], ["niveis", "3k1", 0], ["classifica", "3j4", 2], ["calendario", "3l2", 1], ["calendario", "3l1", 2], ["trocar", "*", 2], ["classifica", "3j2", 2]], chefe: { nome: "Trocaletra Bagunceiro", bicho: "trocaletra", rodadas: [["niveis", "3k2"], ["calendario", "3l1"], ["niveis", "3k3"]] } },
      { nome: "Rio da Peneira", parte: "Organizar", reg: 0, lugar: 5, novos: ["filtro", "regra"], bichos: ["gosma", "risquinho", "fantasma"], lutas: [["filtro", "3m1", 0], ["filtro", "3m2", 1], ["regra", "3n1", 0], ["filtro", "3m3", 2], ["regra", "3n2", 2], ["mostra", "*", 2], ["regra", "3n4", 1]], chefe: { nome: "Gosma Peneira", bicho: "gosma", rodadas: [["filtro", "3m1"], ["regra", "3n3"], ["regra", "3n5"]] } },
      { nome: "O Dragão do Arquivo", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["repeteco", "oca", "trocaletra", "risquinho"], semNome: true, lutas: [["copiaBaixo", "*", 2], ["classifica", "*", 2], ["ateFim", "*", 2], ["contaCola", "*", 2], ["congela", "*", 2]], chefe: { nome: "Dragão do Arquivo", bicho: "dragao", rodadas: [["repetidos", "*"], ["virar", "*"], ["completaVazios", "*"], ["niveis", "*"], ["regra", "*"]] } }
    ]
  });
  void COISA; if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
