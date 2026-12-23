/* Bloco 7 · E07 Funções básicas e estatísticas. "Quanto dá?" é respondido pelo motor; "escreva" compara a fórmula inteira. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco;
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, LOJA, poe, em, nu, folha, marca, registra, escreve, quanto } = CA1.KIT;
  const ids = (c, a, b) => { const L = []; for (let i = a; i <= b; i++) L.push(c + i); return L; };
  /* lista à esquerda e uma resposta só, em E3 */
  const caixa = (r, cab, L, rot) => { const def = folha(r, cab, L, "E3"), A = def.abas[0]; A.cel.E2 = rot; A.tom.E2 = "cab"; A.tom.E3 = "destino"; return def; };
  /* tira as células que a lista deixou coloridas e vazias */
  const limpa = (def, L) => { L.forEach((id) => { delete def.abas[0].tom[id]; delete def.abas[0].cel[id]; }); return def; };
  const variados = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return mistura(r, [...S]); };
  const notas = (r, n) => { const V = variados(r, n, 3, 10); return V; }, soma = (V) => V.reduce((a, b) => a + b, 0);

  registra({
    media(r, f) {
      if (f.aluno) { const def = folha(r, ["ALUNO", "P1", "P2", "MÉDIA"], nomes(r, 3, GENTE).map((g) => [g, ent(r, 4, 10), ent(r, 4, 10), ""]), "E3"); marca(def, ids("E", 3, 5)); return escreve(r, def, "=MÉDIA(C3:D3)", ["=MÉDIA(C3:C5)", "=SOMA(C3:D3)"], { alca: 1 }); }
      const G = nomes(r, 4, GENTE), V = variados(r, 4, 3, 10); while (soma(V) % 4) V[3]++; const def = caixa(r, ["ALUNO", "NOTA"], G.map((g, i) => [g, V[i]]), "MÉDIA");
      if (f.forma === "escolha") { if (f.sinal) return veja(def, [poe("=MÉDIA(C3;C6)")], mistura(r, ["Só C3 e C6", "De C3 até C6", "C3 dividido por C6"]), "Só C3 e C6", { fica: ["E3", (V[0] + V[3]) / 2] }); const k = ent(r, 1, 2), W = variados(r, 3, 4, 10); while (soma(W) % 3) W[0]++; const U = W.slice(); U.splice(k, 0, f.zero ? 0 : ""); const d2 = caixa(r, ["ALUNO", "NOTA"], G.map((g, i) => [g, U[i]]), "MÉDIA"); return quanto(r, d2, "=MÉDIA(C3:C6)", [f.zero ? soma(W) / 3 : soma(W) / 4, soma(W)], { troca: { X: G[k] } }); }
      return escreve(r, def, "=MÉDIA(C3:C6)", ["=MÉDIA(C3;C6)", "=SOMA(C3:C6)", "=MEDIA(C3:C6)"]);
    },
    tipico(r, f) {
      const G = nomes(r, 5, GENTE), b = ent(r, 18, 24) * 100, V = variados(r, 4, 0, 9).map((v) => b + v * 50), dono = ent(r, 20, 60) * 1000, U = mistura(r, V.concat(dono)), def = caixa(r, ["QUEM", "GANHA"], G.map((g, i) => [g, U[i]]), "TÍPICO"), i = U.indexOf(dono);
      if (f.forma === "escolha") { if (f.sobe) { const n = dono + 30000, S = U.slice().sort((x, y) => x - y); def.abas[0].cel.E3 = "=MEDIAN(C3:C7)"; return veja(def, [poe(n, "C" + (3 + i))], mistura(r, ["Continua " + S[2], "Sobe para " + S[3], "Sobe para " + (S[2] + 6000)]), "Continua " + S[2], { fica: ["E3", S[2]], troca: { X: G[i], N: n } }); } const W = variados(r, 5, 2, 40), S = W.slice().sort((x, y) => x - y); if (W[2] === S[2]) { [W[2], W[4]] = [W[4], W[2]]; } const d2 = caixa(r, ["VOLTA", "TEMPO"], W.map((v, k) => ["nº " + (k + 1), v]), "MED"); return quanto(r, d2, "=MED(C3:C7)", [W[2], S[4], S[0]]); }
      return escreve(r, def, "=MED(C3:C7)", ["=MÉDIA(C3:C7)", "=MÁXIMO(C3:C7)", "=SOMA(C3:C7)"], { x: { troca: { X: G[i] } } });
    },
    maxmin(r, f) {
      const G = nomes(r, 4, f.preco ? FEIRA : ["SEG", "TER", "QUA", "QUI", "SEX"]), V = variados(r, 4, 8, 39);
      if (f.varia) { const def = caixa(r, ["DIA", "GRAUS"], G.map((g, i) => [g, V[i]]), "VARIOU"); return escreve(r, def, "=MÁXIMO(C3:C6)-MÍNIMO(C3:C6)", ["=C3-C6", "=MÍNIMO(C3:C6)-MÁXIMO(C3:C6)", "=MÁXIMO(C3:C6)"]); }
      const mi = f.preco, def = caixa(r, mi ? ["LOJA", "PREÇO"] : ["DIA", "GRAUS"], (mi ? nomes(r, 4, LOJA) : G).map((g, i) => [g, V[i]]), mi ? "MENOR" : "MAIOR");
      if (f.forma === "escolha") { const k = ent(r, 0, 3), n = Math.max(...V) + ent(r, 1, 9); def.abas[0].cel.E3 = "=MAX(C3:C6)"; return quanto(r, def, poe(n, "C" + (3 + k)), [Math.max(...V), V[3] === Math.max(...V) ? V[0] : V[3]], { em: "E3", troca: { X: G[k], N: n } }); }
      return escreve(r, def, mi ? "=MÍNIMO(C3:C6)" : "=MÁXIMO(C3:C6)", [mi ? "=MÁXIMO(C3:C6)" : "=MÍNIMO(C3:C6)", "=MÉDIA(C3:C6)", mi ? "=C3" : "=SOMA(C3:C6)"]);
    },
    lugar(r, f) {
      const G = nomes(r, 5, GENTE), V = variados(r, 5, 40, 99);
      if (f.preco) { const W = variados(r, 5, 10, 60), def = caixa(r, ["LOJA", "PREÇO"], ["Norte", "Sul", "Leste", "Oeste", "Centro"].map((g, i) => [g, W[i]]), "2º MENOR"); return escreve(r, def, "=MENOR(C3:C7;2)", ["=MAIOR(C3:C7;2)", "=MÍNIMO(C3:C7)", "=MENOR(C3:C7;1)"]); }
      if (f.forma === "escolha") { if (f.fora) { const n = ent(r, 7, 9), def = caixa(r, ["NOME", "PONTOS"], G.map((g, i) => [g, V[i]]), "LUGAR"); return quanto(r, def, "=MAIOR(C3:C7;" + n + ")", [String(Math.min(...V)), "0"], { troca: { N: n } }); } const S = V.slice().sort((a, b) => b - a), W = mistura(r, [S[0], S[0], S[2], S[3], S[4]]), def = caixa(r, ["NOME", "PONTOS"], G.map((g, i) => [g, W[i]]), "2º LUGAR"); return quanto(r, def, "=MAIOR(C3:C7;2)", [S[2], S[3]], { troca: { N: S[0] } }); }
      const k = ent(r, 2, 3), def = caixa(r, ["NOME", "PONTOS"], G.map((g, i) => [g, V[i]]), k + "º LUGAR"); return escreve(r, def, "=MAIOR(C3:C7;" + k + ")", ["=MENOR(C3:C7;" + k + ")", "=MÁXIMO(C3:C7)", "=MAIOR(C3:C7;" + (k === 2 ? 3 : 2) + ")"], { x: { troca: { K: k + "º" } } });
    },
    contagens(r, f) {
      const G = nomes(r, 5, GENTE), nv = um(r, [1, 2]), nt = nv === 1 ? 1 : 1, V = mistura(r, variados(r, 5 - nv - nt, 4, 10).concat(Array(nv).fill(""), Array(nt).fill("faltou"))); if (f.zero) { const i = V.findIndex((v) => typeof v === "number"); V[i] = 0; }
      const def = caixa(r, ["ALUNO", "NOTA"], G.map((g, i) => [g, V[i]]), "QUANTOS"), F = { num: "=CONT.NÚM(C3:C7)", tudo: "=CONT.VALORES(C3:C7)", vazio: "=CONTAR.VAZIO(C3:C7)" };
      if (f.forma === "escolha") { const n = V.filter((v) => typeof v === "number").length; return quanto(r, def, F.num, [n + 1, n - 1, 5]); }
      return escreve(r, def, F[f.q], Object.keys(F).filter((k) => k !== f.q).map((k) => F[k]).concat("=SOMA(C3:C7)"));
    },
    parte(r, f) {
      if (f.aumento) { const p = um(r, [.05, .1, .2]), def = limpa(folha(r, ["ITEM", "PREÇO", "NOVO", "", "AUMENTO"], nomes(r, 3, FEIRA).map((g, i) => [g, ent(r, 2, 20) * 20, "", "", i ? "" : p]), "D3"), ["E2", "E3", "E4", "E5", "F4", "F5"]); def.abas[0].nf = { F3: "0%" }; marca(def, ids("D", 3, 5)); return escreve(r, def, "=C3*(1+$F$3)", ["=C3*$F$3", "=C3+$F$3"], { alca: 1, x: { cols: 6 } }); }
      const antes = ent(r, 2, 9) * 100, k = um(r, f.cai ? [-.5, -.2, -.25, -.1] : [.5, .2, .25, .1]), nf = { "E3:E5": "0%" };
      if (f.forma === "escolha") { const d = Math.round(antes * (1 + k)), def = folha(r, ["CONTA", "JAN", "FEV", "MUDOU"], [[um(r, ["Luz", "Água", "Lenha"]), antes, d, ""]], "E3"); def.abas[0].nf = nf; const c = P.formata(k, "0%"), L = [P.formata((d - antes) / d, "0%"), P.formata(d / antes, "0%"), P.formata(-k, "0%")].filter((x, i, T) => x !== c && T.indexOf(x) === i).slice(0, 2); return veja(def, [poe("=(D3-C3)/C3")], mistura(r, [c].concat(L)), c, { ve: ["E3", c], troca: { A: antes, B: d } }); }
      const def = folha(r, ["CONTA", "JAN", "FEV", "MUDOU"], ["Luz", "Água", "Lenha"].map((g) => { const a = ent(r, 2, 9) * 100; return [g, a, Math.round(a * (1 + um(r, [-.5, -.2, .2, .25, .5]))), ""]; }), "E3"); def.abas[0].nf = nf; marca(def, ids("E", 3, 5)); return escreve(r, def, "=(D3-C3)/C3", ["=(D3-C3)/D3", "=D3-C3/C3"], { alca: 1 });
    },
    ordem(r, f) {
      const G = nomes(r, 4, GENTE), V = variados(r, 4, 20, 99), def = folha(r, ["NOME", f.tempo ? "TEMPO" : "PONTOS", "LUGAR"], G.map((g, i) => [g, V[i], ""]), "D3"); marca(def, ids("D", 3, 6));
      if (f.forma === "escolha") { const S = V.slice().sort((a, b) => b - a), k = ent(r, 0, 3), W = [S[0], S[0], S[2], S[3]], O = mistura(r, [0, 1, 2, 3]).map((i) => W[i]), i3 = O.indexOf(S[2]), d2 = folha(r, ["NOME", "PONTOS", "LUGAR"], G.map((g, i) => [g, O[i], ""]), "D" + (3 + i3)); return quanto(r, d2, "=ORDEM.EQ(C" + (3 + i3) + ";$C$3:$C$6)", [2, 1, 4], { troca: { X: G[i3], N: S[2], M: S[0], K: k } }); }
      return f.tempo ? escreve(r, def, "=ORDEM.EQ(C3;$C$3:$C$6;1)", ["=ORDEM.EQ(C3;$C$3:$C$6;0)", "=ORDEM.EQ(C3;C3:C6;1)"], { alca: 1 }) : escreve(r, def, "=ORDEM.EQ(C3;$C$3:$C$6)", ["=ORDEM.EQ(C3;C3:C6)", "=MAIOR($C$3:$C$6;1)"], { alca: 1 });
    },
    arredonda(r, f) {
      if (f.milhar) { const def = folha(r, ["CIDADE", "GENTE", "REDONDO"], nomes(r, 3, ["Suzano", "Mogi", "Poá", "Arujá"]).map((g) => [g, ent(r, 21000, 390000), ""]), "D3"); marca(def, ids("D", 3, 5)); return escreve(r, def, "=ARRED(C3;-3)", ["=ARRED(C3;3)", "=ARRED(C3;0)"], { alca: 1 }); }
      if (f.guarda) { const v = +(ent(r, 2, 9) + um(r, [.333, .667, .125, .875])).toFixed(3), def = folha(r, ["CONTA", "VALOR"], [["Parcela", v]], "C3"), t = P.formata(v, "0.00"); return veja(def, [{ nf: "0.00", nome: "Duas casas" }], mistura(r, [nu(v), t, String(Math.round(v))]), nu(v), { fica: ["C3", v], troca: { T: t } }); }
      if (f.forma === "escolha") { const n = um(r, [0, 1, 2]), v = +(ent(r, 2, 40) + ent(r, 101, 999) / 1000).toFixed(3), def = folha(r, ["CONTA", "VALOR", "ARRED"], [["Parcela", v, ""]], "D3"), z = Math.pow(10, n); return quanto(r, def, "=ARRED(C3;" + n + ")", [Math.floor(v * z) / z, Math.ceil(v * z) / z, v, +v.toFixed(n === 1 ? 2 : 1)], { troca: { V: nu(v), N: n } }); }
      const def = folha(r, ["ALUNO", "NOTA", "FINAL"], nomes(r, 3, GENTE).map((g) => [g, +(ent(r, 4, 9) + ent(r, 11, 98) / 100).toFixed(2), ""]), "D3"); marca(def, ids("D", 3, 5)); return escreve(r, def, "=ARRED(C3;1)", ["=ARRED(C3;0)", "=ARRED(C3;-1)"], { alca: 1 });
    },
    paraCima(r, f) {
      const [q, a, b] = f.caixa ? ["LOTE", "OVOS", "CAIXAS"] : ["TURMA", "GENTE", "BARCOS"], n = f.caixa ? um(r, [6, 12]) : um(r, [20, 30, 40]), C = "ARREDONDAR.PARA.CIMA", B = "ARREDONDAR.PARA.BAIXO", T = { N: n };
      if (f.forma === "escolha") { const k = ent(r, 2, 5), v = f.exato ? n * k : n * k + ent(r, 1, Math.floor(n / 3)), def = folha(r, [q, a, b], [["A", v, ""]], "D3"); return quanto(r, def, "=" + C + "(C3/" + n + ";0)", [f.exato ? k + 1 : k, f.exato ? k - 1 : k + 2], { troca: { V: v, N: n, D: nu(Math.round(v / n * 100) / 100) } }); }
      const def = folha(r, [q, a, b], ["A", "B", "C"].map((g) => [g, n * ent(r, 2, 5) + ent(r, 1, n - 1), ""]), "D3"); marca(def, ids("D", 3, 5)); const m = (x) => "=" + x + "(C3/" + n + ";0)"; return escreve(r, def, m(f.caixa ? B : C), [m("ARRED"), m(f.caixa ? C : B)], { alca: 1, x: { troca: T } });
    },
    distancia(r, f) {
      if (f.previsao) { const def = folha(r, ["DIA", "PREVISTO", "FOI", "ERRO"], ["SEG", "TER", "QUA"].map((g) => { const p = ent(r, 18, 32); return [g, p, p + um(r, [-4, -3, -2, 2, 3, 5]), ""]; }), "E3"); marca(def, ids("E", 3, 5)); return escreve(r, def, "=ABS(D3-C3)", ["=D3-C3", "=-ABS(D3-C3)"], { alca: 1 }); }
      if (f.forma === "escolha") { const a = ent(r, 2, 20), b = a + ent(r, 2, 15), def = folha(r, ["CONTA", "A", "B", "DÁ"], [["Baú", a, b, ""]], "E3"); return quanto(r, def, "=ABS(C3-D3)", [a - b, a + b], { troca: { A: a, B: b } }); }
      const c = ent(r, 30, 80), def = limpa(folha(r, ["QUEM", "CHUTE", "ERROU", "", "CERTO"], nomes(r, 3, GENTE).map((g, i) => [g, c + um(r, [-9, -5, -2, 3, 6, 11]), "", "", i ? "" : c]), "D3"), ["E2", "E3", "E4", "E5", "F4", "F5"]); marca(def, ids("D", 3, 5)); return escreve(r, def, "=ABS(C3-$F$3)", ["=C3-$F$3", "=ABS(C3)-$F$3"], { alca: 1, x: { cols: 6 } });
    },
    resto(r, f) {
      const V = [ent(r, 1, 3), ent(r, 1, 3), ent(r, 1, 3)].map((h) => h * 60 + ent(r, 5, 55));
      if (f.forma === "escolha") { if (f.par) { const n = ent(r, 11, 60), def = folha(r, ["NÚMERO", "RESTO"], [[n, ""]], "C3"); return veja(def, [poe("=MOD(B3;2)")], mistura(r, ["0", "1", "2"]), String(n % 2), { fica: ["C3", n % 2], troca: { N: n } }); } const def = folha(r, ["FILME", "MINUTOS", "SOBRA"], [["A", V[0], ""]], "D3"), h = Math.floor(V[0] / 60); return quanto(r, def, f.inteiro ? "=INT(C3/60)" : "=MOD(C3;60)", f.inteiro ? [Math.round(V[0] / 6) / 10, h + 1, V[0] % 60] : [h, 60 - V[0] % 60], { troca: { V: V[0] } }); }
      const def = folha(r, ["FILME", "MINUTOS", "HORAS", "SOBRAM"], ["A", "B", "C"].map((g, i) => [g, V[i], f.sobra ? "=INT(C" + (3 + i) + "/60)" : "", ""]), f.sobra ? "E3" : "D3"); marca(def, ids(f.sobra ? "E" : "D", 3, 5)); return f.sobra ? escreve(r, def, "=MOD(C3;60)", ["=C3/60", "=MOD(60;C3)"], { alca: 1 }) : escreve(r, def, "=INT(C3/60)", ["=C3/60", "=MOD(C3;60)"], { alca: 1 });
    },
    rodizio(r, f) {
      const n = f.zero ? ent(r, 3, 6) : um(r, [3, 4]);
      if (f.forma === "escolha") { const d = f.zero ? n : ent(r, n + 1, 9), def = folha(r, ["DIA", "EQUIPE"], [[d, ""]], "C3"); return f.zero ? quanto(r, def, "=MOD(B3;" + n + ")", [n, 1], { troca: { N: n, F: "=MOD(" + n + ";" + n + ")" } }) : quanto(r, def, "=MOD(B3-1;" + n + ")+1", [d % n, (d % n) + 1, d], { troca: { N: n, D: d } }); }
      const def = folha(r, ["DIA", "EQUIPE"], [1, 2, 3, 4, 5].map((d) => [d, ""]), "C3"); marca(def, ids("C", 3, 7)); return escreve(r, def, "=MOD(B3-1;" + n + ")+1", ["=MOD(B3;" + n + ")", "=MOD(B3;" + n + ")+1"], { alca: 1, x: { troca: { N: n } } });
    },
    sequencia(r, f) {
      const n = ent(r, 4, 5);
      if (f.forma === "escolha") { const p = um(r, [5, 10, 20]), i = um(r, [0, p]), def = folha(r, ["Nº"], [[""]], "B3"); if (f.cheio) { def.abas[0].cel.B5 = "nota"; return quanto(r, def, "=SEQUÊNCIA(5)", ["1", "5"]); } return quanto(r, def, "=SEQUÊNCIA(5;1;" + i + ";" + p + ")", [i + 5 * p, 5, i + 3 * p], { em: "B7", linhas: 8, troca: { F: "=SEQUÊNCIA(5;1;" + i + ";" + p + ")" } }); }
      if (f.anos) { const a = um(r, [2024, 2026, 2027]), p = um(r, [2, 4]), def = folha(r, ["ANO"], Array(4).fill([""]), "B3"); marca(def, ids("B", 3, 6)); const F = (x) => "=SEQUÊNCIA(" + x + ")"; return escreve(r, def, F("4;1;" + a + ";" + p), [F("4;1;" + p + ";" + a), F("1;4;" + a + ";" + p), F("4;1;" + a)], { x: { troca: { L: [0, 1, 2].map((i) => a + i * p).join(", ") + " e " + (a + 3 * p) } } }); }
      const def = folha(r, ["MESA"], Array(n).fill([""]), "B3"); marca(def, ids("B", 3, 2 + n)); return escreve(r, def, "=SEQUÊNCIA(" + n + ")", ["=SEQUÊNCIA(1;" + n + ")", poe(1), "=SEQUÊNCIA(" + n + ";1;0)"], { x: { troca: { N: n } } });
    }
  });

  CA1.BLOCOS.push({
    id: "E07", encontro: 7, nome: "Perguntar para a lista", titulo: "Observatório dos Números",
    comandos: {
      media: { nome: "MÉDIA", licao: "e07-media", teclas: "=MÉDIA(C3:C6)", golpe: ["Média", "corte", "MÉDIA"], bicho: "senta", vilao: "Senta-em-Cima da Média", outros: [["meio", "Meio-a-Meio Dividido"]],
        faz: "Soma a lista e divide pela quantidade, sozinha.", onde: "Nota do bimestre e gasto por mês.", dica: "O : quer dizer até. O ; separa um do outro.", porque: "MÉDIA(C3:C6) usa tudo de C3 até C6. Célula vazia não conta, e zero conta." },
      tipico: { nome: "O valor típico: MED", licao: "e07-med", teclas: "=MED(C3:C7)", golpe: ["Meio", "raio", "MED"], bicho: "ogro", vilao: "Ogro que Puxa a Média", outros: [["torre", "Torrinha Exagerada"]],
        faz: "Põe em ordem e pega o do meio.", onde: "Salário e aluguel, quando há um valor muito fora.", dica: "Um valor muito fora puxa a média. O do meio não se mexe.", porque: "MED pega o valor do meio da lista em ordem. Um valor muito fora não muda quem está no meio." },
      maxmin: { nome: "MÁXIMO e MÍNIMO", licao: "e07-extremos", teclas: "=MÁXIMO(C3:C6), =MÍNIMO(C3:C6)", golpe: ["Extremo", "chuva", "MÁXIMO"], bicho: "torre", vilao: "Torrinha do Recorde", outros: [["risquinho", "Risquinho do Menor"]],
        faz: "Acha o maior e o menor sem mexer na lista.", onde: "Recorde do mês e preço mais barato.", dica: "Quer o maior ou o menor? A lista não precisa estar em ordem.", porque: "MÁXIMO dá o maior e MÍNIMO dá o menor, em qualquer ordem. A diferença é o maior menos o menor." },
      lugar: { nome: "MAIOR e MENOR", licao: "e07-k", teclas: "=MAIOR(C3:C7;2)", golpe: ["Pódio", "raio", "MAIOR"], bicho: "guarda", vilao: "Guarda do Pódio", outros: [["repeteco", "Repeteco do Empate"]],
        faz: "Dá o 2º, o 3º ou qualquer lugar da lista.", onde: "Segundo menor preço, três melhores vendedores.", dica: "Primeiro a lista, depois o lugar que você quer.", porque: "MAIOR(lista;2) é o 2º maior, e MENOR(lista;2) é o 2º menor. Um lugar que não existe dá #NÚM!." },
      contagens: { nome: "As três contagens", licao: "e07-contar", teclas: "CONT.NÚM, CONT.VALORES, CONTAR.VAZIO", golpe: ["Conta", "chuva", "CONT.NÚM"], bicho: "oca", vilao: "Boca Oca dos Faltosos", outros: [["fantasma", "Fantasma em Branco"]],
        faz: "Conta só números, conta tudo ou conta o que falta.", onde: "Chamada, entrega de trabalho, sensor parado.", dica: "Contar o quê: só número, qualquer coisa escrita, ou célula vazia?", porque: "CONT.NÚM conta números. CONT.VALORES conta tudo o que está escrito. CONTAR.VAZIO conta o que falta." },
      parte: { nome: "Contas com porcentagem", licao: "e07-parte", teclas: "=(D3-C3)/C3", golpe: ["Fatia", "corte", "Variação"], bicho: "bruxa", vilao: "Bruxa da Variação", outros: [["gosma", "Gosma do Aumento"]],
        faz: "Mostra quanto subiu, quanto caiu ou que parte é do total.", onde: "Conta de luz de um mês para o outro.", dica: "Quanto mudou, dividido pelo que era antes.", porque: "Variação é (depois - antes) / antes. Para aumentar, multiplique por 1 mais a taxa." },
      ordem: { nome: "Posição no ranking", licao: "e07-ordem", teclas: "=ORDEM.EQ(C3;$C$3:$C$6)", golpe: ["Ranking", "raio", "ORDEM.EQ"], bicho: "placa", vilao: "Placa do Ranking", outros: [["guarda", "Guarda da Lista Solta"]],
        faz: "Escreve o lugar de cada um sem mudar a lista de lugar.", onde: "Ranking de vendas em ordem alfabética.", dica: "A fórmula vai descer. O valor anda, e a lista precisa ficar parada.", porque: "A lista vai travada com $, senão ela encolhe ao descer. Quem empata fica no mesmo lugar, e o lugar seguinte é pulado." },
      arredonda: { nome: "ARRED", licao: "e07-arred", teclas: "=ARRED(C3;1)", golpe: ["Arredonda", "corte", "ARRED"], bicho: "trocaletra", vilao: "Trocaletra das Casas", outros: [["bruxa", "Bruxa dos Centavos"]],
        faz: "Corta as casas de verdade, e não só na tela.", onde: "Nota final e parcelas que precisam fechar.", dica: "O número depois do ; é quantas casas ficam. Negativo arredonda antes da vírgula.", porque: "O formato só esconde casas. ARRED muda o valor: 1 deixa uma casa, 0 dá inteiro, -3 vai para o milhar." },
      paraCima: { nome: "Sempre para cima ou para baixo", licao: "e07-para-cima", teclas: "ARREDONDAR.PARA.CIMA, ARREDONDAR.PARA.BAIXO", golpe: ["Degrau", "chuva", "PARA.CIMA"], bicho: "centolinha", vilao: "Centolinha da Excursão", outros: [["senta", "Senta-em-Cima da Vaga"]],
        faz: "Decide se a sobra vira mais um ou fica de fora.", onde: "Ônibus da excursão e caixas para fechar.", dica: "Alguém pode ficar de fora? Se não pode, é para cima. Se só vale completo, é para baixo.", porque: "Para cima, qualquer sobra vira mais um. Para baixo, a sobra não conta. Número inteiro não muda." },
      distancia: { nome: "Distância sem sinal: ABS", licao: "e07-abs", teclas: "=ABS(C3-$F$3)", golpe: ["Distância", "raio", "ABS"], bicho: "risquinho", vilao: "Risquinho do Menos", outros: [["meio", "Meio-a-Meio do Erro"]],
        faz: "Mede o tamanho da diferença, para mais ou para menos.", onde: "Erro da previsão e chute mais perto.", dica: "Errar 3 para mais ou para menos é o mesmo tamanho. O que tira o sinal?", porque: "ABS tira o sinal da conta que está dentro dele. A conta inteira precisa ficar entre os parênteses." },
      resto: { nome: "Inteiro e resto: INT e MOD", licao: "e07-mod", teclas: "=INT(C3/60), =MOD(C3;60)", golpe: ["Resto", "corte", "MOD"], bicho: "meio", vilao: "Meio-a-Meio do Resto", outros: [["placa", "Placa das Horas"]],
        faz: "Separa os grupos inteiros do que sobrou.", onde: "Minutos em horas, ovos em dúzias.", dica: "INT dá quantos grupos inteiros cabem. MOD dá quanto sobrou.", porque: "INT(135/60) dá 2 horas inteiras. MOD(135;60) dá os 15 minutos que sobraram." },
      rodizio: { nome: "Rodízio que volta ao 1", licao: "e07-ciclo", teclas: "=MOD(B3-1;3)+1", golpe: ["Volta", "chuva", "MOD + 1"], bicho: "repeteco", vilao: "Repeteco da Escala", outros: [["ogro", "Ogro do Zero no Fim"]],
        faz: "Numera em ciclo: 1, 2, 3 e de novo 1.", onde: "Escala de limpeza e turnos.", dica: "Tire 1 antes e devolva 1 depois, para não aparecer o zero.", porque: "MOD sozinho dá 0 no último da volta. Tirando 1 antes e somando 1 depois, vai de 1 até o fim e volta." },
      sequencia: { nome: "SEQUÊNCIA", licao: "e07-sequencia", teclas: "=SEQUÊNCIA(5)", golpe: ["Cascata", "chuva", "SEQUÊNCIA"], bicho: "gosma", vilao: "Gosma que Transborda", outros: [["centolinha", "Centolinha Numerada"]],
        faz: "Escreve a lista inteira com uma fórmula na primeira célula.", onde: "Numeração que muda de tamanho toda hora.", dica: "Linhas; colunas; começo; de quanto em quanto.", porque: "SEQUÊNCIA(linhas;colunas;começo;passo) se espalha para baixo. Se houver algo no caminho, dá #DESPEJAR!." }
    },
    situacoes: {
      media: [
        { id: "7a1", tipo: "media", forma: "fazer", cfg: {}, cena: ["A turma quer saber a média das quatro notas."], pergunta: "Escreva a MÉDIA." },
        { id: "7a2", tipo: "media", forma: "escolha", cfg: {}, cena: ["{X} está sem nota. Em E3 vai entrar =MÉDIA(C3:C6)."], pergunta: "Quanto dá a média?" },
        { id: "7a3", tipo: "media", forma: "fazer", cfg: { aluno: 1 }, cena: ["Cada aluno tem P1 e P2."], pergunta: "Calcule a média de cada um.", dica: "A média de um aluno usa a linha dele, e não a coluna da turma." },
        { id: "7a4", tipo: "media", forma: "escolha", cfg: { sinal: 1 }, cena: ["Alguém escreveu =MÉDIA(C3;C6), com ponto e vírgula."], pergunta: "Que notas entram na conta?" },
        { id: "7a5", tipo: "media", forma: "escolha", cfg: { zero: 1 }, cena: ["{X} tirou zero. Em E3 vai entrar =MÉDIA(C3:C6)."], pergunta: "Quanto dá a média?", dica: "Zero é nota. Vazio não é." }
      ],
      tipico: [
        { id: "7b1", tipo: "tipico", forma: "fazer", cfg: {}, cena: ["{X} é o dono, e ganha muito mais que os outros."], pergunta: "Mostre o salário típico da oficina." },
        { id: "7b2", tipo: "tipico", forma: "escolha", cfg: {}, cena: ["Os tempos estão fora de ordem. Em E3 vai entrar =MED(C3:C7)."], pergunta: "Quanto dá?", dica: "Ponha os cinco em ordem na cabeça. Quem fica no meio?" },
        { id: "7b3", tipo: "tipico", forma: "escolha", cfg: { sobe: 1 }, cena: ["E3 tem a MED. {X}, que já ganha mais, passa a ganhar {N}."], pergunta: "O que acontece com a MED?" },
        { id: "7b4", forma: "situacao", roteiro: "e07-sit-aluguel" }
      ],
      maxmin: [
        { id: "7c1", tipo: "maxmin", forma: "fazer", cfg: {}, cena: ["Os dias não estão em ordem de calor."], pergunta: "Mostre a temperatura mais alta." },
        { id: "7c2", tipo: "maxmin", forma: "fazer", cfg: { preco: 1 }, cena: ["Quatro lojas vendem a mesma lança."], pergunta: "Mostre o preço mais barato." },
        { id: "7c3", tipo: "maxmin", forma: "escolha", cfg: {}, cena: ["E3 tem o MÁXIMO da lista. Agora {X} passa para {N}."], pergunta: "Quanto E3 mostra?" },
        { id: "7c4", tipo: "maxmin", forma: "fazer", cfg: { varia: 1 }, cena: ["Quanto a temperatura variou na semana, do dia mais frio ao mais quente?"], pergunta: "Escreva a diferença.", dica: "O maior menos o menor. Primeiro e último da lista não servem." },
        { id: "7c5", forma: "situacao", roteiro: "e07-sit-descarta" }
      ],
      lugar: [
        { id: "7d1", tipo: "lugar", forma: "fazer", cfg: {}, cena: ["O campeão todo mundo já sabe."], pergunta: "Mostre os pontos do {K} lugar." },
        { id: "7d2", tipo: "lugar", forma: "escolha", cfg: {}, cena: ["Dois empataram com {N}. Em E3 vai entrar =MAIOR(C3:C7;2)."], pergunta: "Quanto dá?", dica: "O 2º maior é o segundo da fila em ordem. Quem está ali?", porque: "Com empate, o 1º e o 2º maior são o mesmo número. MAIOR conta lugares, e não números diferentes." },
        { id: "7d3", tipo: "lugar", forma: "fazer", cfg: { preco: 1 }, cena: ["A loja mais barata está sem estoque."], pergunta: "Mostre o segundo menor preço." },
        { id: "7d4", tipo: "lugar", forma: "escolha", cfg: { fora: 1 }, cena: ["São cinco nomes. Em E3 vai entrar =MAIOR(C3:C7;{N})."], pergunta: "O que aparece?", dica: "Existe esse lugar em uma lista de cinco?" }
      ],
      contagens: [
        { id: "7e1", tipo: "contagens", forma: "fazer", cfg: { q: "num" }, cena: ["Quem fez a prova tem uma nota em número."], pergunta: "Conte quantos fizeram a prova." },
        { id: "7e2", tipo: "contagens", forma: "fazer", cfg: { q: "vazio" }, cena: ["O professor ainda não lançou algumas linhas."], pergunta: "Conte quantas estão em branco." },
        { id: "7e3", tipo: "contagens", forma: "fazer", cfg: { q: "tudo" }, cena: ["Nota ou falta, tanto faz: a linha já foi lançada."], pergunta: "Conte quantas já foram lançadas." },
        { id: "7e4", tipo: "contagens", forma: "escolha", cfg: { zero: 1 }, cena: ["Alguém tirou zero. Em E3 vai entrar =CONT.NÚM(C3:C7)."], pergunta: "Quanto dá?", dica: "Zero é um número. E faltou, é?" },
        { id: "7e5", forma: "situacao", roteiro: "e07-sit-chamada" }
      ],
      parte: [
        { id: "7f1", tipo: "parte", forma: "fazer", cfg: {}, cena: ["A coluna MUDOU já mostra porcentagem."], pergunta: "Mostre quanto cada conta mudou." },
        { id: "7f2", tipo: "parte", forma: "escolha", cfg: {}, cena: ["A conta foi de {A} para {B}."], pergunta: "Quanto subiu?" },
        { id: "7f3", tipo: "parte", forma: "escolha", cfg: { cai: 1 }, cena: ["A conta foi de {A} para {B}. MUDOU usa (depois - antes) / antes."], pergunta: "O que aparece?", dica: "Diminuiu. O sinal mostra isso, e a divisão é pelo valor de antes." },
        { id: "7f4", tipo: "parte", forma: "fazer", cfg: { aumento: 1 }, cena: ["O AUMENTO está em F3 e vale para todos."], pergunta: "Escreva os preços novos.", dica: "O preço novo é o preço inteiro mais o aumento. E F3 não pode andar." }
      ],
      ordem: [
        { id: "7g1", tipo: "ordem", forma: "fazer", cfg: {}, cena: ["Ganha quem tem mais pontos. A lista não pode mudar de ordem."], pergunta: "Escreva o lugar de cada um." },
        { id: "7g2", tipo: "ordem", forma: "escolha", cfg: {}, cena: ["Dois empataram em 1º, com {M}. {X} vem logo depois, com {N}."], pergunta: "Em que lugar fica {X}?", dica: "Dois estão na frente. Quantos lugares já foram ocupados?" },
        { id: "7g3", tipo: "ordem", forma: "fazer", cfg: { tempo: 1 }, cena: ["É uma corrida: ganha o menor TEMPO."], pergunta: "Escreva o lugar de cada um.", dica: "O último número diz a direção: 1 para o menor ganhar.", porque: "Com 1 no fim, o menor fica em 1º lugar. Com 0, ou sem nada, o maior ganha." },
        { id: "7g4", forma: "situacao", roteiro: "e07-sit-sem-mexer" }
      ],
      arredonda: [
        { id: "7h1", tipo: "arredonda", forma: "fazer", cfg: {}, cena: ["A nota final tem uma casa só, de verdade."], pergunta: "Escreva a nota FINAL." },
        { id: "7h2", tipo: "arredonda", forma: "escolha", cfg: {}, cena: ["VALOR é {V}, e vai entrar =ARRED(C3;{N})."], pergunta: "Quanto dá?" },
        { id: "7h3", tipo: "arredonda", forma: "fazer", cfg: { milhar: 1 }, cena: ["No cartaz, a população vai arredondada para o milhar."], pergunta: "Arredonde para o milhar mais perto." },
        { id: "7h4", tipo: "arredonda", forma: "escolha", cfg: { guarda: 1 }, cena: ["Só com o formato, o valor vai aparecer como {T}."], pergunta: "O que fica guardado na célula?", dica: "Formato esconde ou corta?" }
      ],
      paraCima: [
        { id: "7i1", tipo: "paraCima", forma: "fazer", cfg: {}, cena: ["Cada barco leva {N} pessoas, e ninguém pode ficar."], pergunta: "Calcule quantos barcos cada turma usa." },
        { id: "7i2", tipo: "paraCima", forma: "escolha", cfg: {}, cena: ["São {V} pessoas, {N} por barco: dá {D}. Entra ARREDONDAR.PARA.CIMA."], pergunta: "Quantos barcos?" },
        { id: "7i3", tipo: "paraCima", forma: "fazer", cfg: { caixa: 1 }, cena: ["Só sai caixa cheia, com {N} ovos."], pergunta: "Calcule quantas caixas cada lote fecha." },
        { id: "7i4", tipo: "paraCima", forma: "escolha", cfg: { exato: 1 }, cena: ["São {V} pessoas, {N} por barco. Entra ARREDONDAR.PARA.CIMA."], pergunta: "Quantos barcos?", dica: "A divisão dá exata. Sobra alguém?" },
        { id: "7i5", forma: "situacao", roteiro: "e07-sit-excursao" }
      ],
      distancia: [
        { id: "7j1", tipo: "distancia", forma: "fazer", cfg: {}, cena: ["O número CERTO está em F3."], pergunta: "Mostre por quanto cada um errou, sem sinal." },
        { id: "7j2", tipo: "distancia", forma: "escolha", cfg: {}, cena: ["A é {A} e B é {B}. Em E3 vai entrar =ABS(C3-D3)."], pergunta: "Quanto dá?" },
        { id: "7j3", tipo: "distancia", forma: "fazer", cfg: { previsao: 1 }, cena: ["A previsão errou para mais e para menos."], pergunta: "Mostre o tamanho do erro de cada dia." },
        { id: "7j4", forma: "situacao", roteiro: "e07-sit-mais-perto" }
      ],
      resto: [
        { id: "7k1", tipo: "resto", forma: "fazer", cfg: {}, cena: ["Os filmes estão em minutos."], pergunta: "Calcule as horas inteiras de cada filme." },
        { id: "7k2", tipo: "resto", forma: "escolha", cfg: {}, cena: ["São {V} minutos. Vai entrar =MOD(C3;60)."], pergunta: "Quanto dá?" },
        { id: "7k3", tipo: "resto", forma: "fazer", cfg: { sobra: 1 }, cena: ["As HORAS inteiras já estão prontas."], pergunta: "Calcule os minutos que sobram." },
        { id: "7k4", tipo: "resto", forma: "escolha", cfg: { par: 1 }, cena: ["O número é {N}. Vai entrar =MOD(B3;2)."], pergunta: "Quanto dá?", dica: "Dividindo por 2, número par não deixa sobra.", porque: "MOD por 2 dá 0 no número par e 1 no ímpar." },
        { id: "7k5", tipo: "resto", forma: "escolha", cfg: { inteiro: 1 }, cena: ["São {V} minutos. Vai entrar =INT(C3/60)."], pergunta: "Quanto dá?" },
        { id: "7k6", forma: "situacao", roteiro: "e07-sit-maratona" }
      ],
      rodizio: [
        { id: "7l1", tipo: "rodizio", forma: "fazer", cfg: {}, cena: ["São {N} equipes em rodízio. Depois da {N}, volta para a 1."], pergunta: "Escreva a equipe de cada dia." },
        { id: "7l2", tipo: "rodizio", forma: "escolha", cfg: { zero: 1 }, cena: ["Alguém escreveu só {F}."], pergunta: "Quanto dá?", dica: "Dividindo um número por ele mesmo, sobra quanto?" },
        { id: "7l3", tipo: "rodizio", forma: "escolha", cfg: {}, cena: ["São {N} equipes em rodízio, e a equipe 1 começa no dia 1."], pergunta: "Que equipe limpa no dia {D}?", dica: "Conte nos dedos: chegou na {N}, volta para a 1." },
        { id: "7l4", forma: "situacao", roteiro: "e07-sit-escala" }
      ],
      sequencia: [
        { id: "7m1", tipo: "sequencia", forma: "fazer", cfg: {}, cena: ["São {N} mesas, numeradas para baixo a partir de 1."], pergunta: "Numere todas com uma fórmula." },
        { id: "7m2", tipo: "sequencia", forma: "escolha", cfg: {}, cena: ["Em B3 vai entrar {F}."], pergunta: "Qual é o último número da lista?", dica: "São 5 linhas. O primeiro já está dado: faltam só 4 passos." },
        { id: "7m3", tipo: "sequencia", forma: "fazer", cfg: { anos: 1 }, cena: ["A lista precisa ser {L}."], pergunta: "Escreva os quatro anos com uma fórmula." },
        { id: "7m4", tipo: "sequencia", forma: "escolha", cfg: { cheio: 1 }, cena: ["B5 já tem uma nota escrita. Em B3 vai entrar =SEQUÊNCIA(5)."], pergunta: "O que aparece em B3?", dica: "A lista precisa de cinco células livres para baixo." }
      ]
    },
    fases: [
      { nome: "Mesa da Média", parte: "Resumir uma lista", reg: 0, lugar: 4, novos: ["media", "tipico"], bichos: ["senta", "ogro", "meio"], lutas: [["media", "7a1", 0], ["media", "7a2", 1], ["tipico", "7b1", 0], ["tipico", "7b2", 1], ["media", "7a3", 1], ["autossoma", "*", 2], ["media", "7a4", 1]], chefe: { nome: "Ogro que Puxa a Média", bicho: "ogro", rodadas: [["media", "7a5"], ["tipico", "7b3"], ["tipico", "7b4"]] } },
      { nome: "Pódio do Reino", parte: "Resumir uma lista", reg: 1, lugar: 9, novos: ["maxmin", "lugar"], bichos: ["torre", "guarda", "risquinho"], lutas: [["maxmin", "7c1", 0], ["maxmin", "7c3", 1], ["lugar", "7d1", 0], ["lugar", "7d2", 1], ["maxmin", "7c2", 1], ["absoluta", "*", 2], ["lugar", "7d3", 1]], chefe: { nome: "Guarda do Pódio", bicho: "guarda", rodadas: [["maxmin", "7c4"], ["lugar", "7d4"], ["maxmin", "7c5"]] } },
      { nome: "Sala da Chamada", parte: "Contar e comparar", reg: 1, lugar: 6, novos: ["contagens", "parte", "ordem"], bichos: ["oca", "bruxa", "placa"], lutas: [["contagens", "7e1", 0], ["contagens", "7e2", 1], ["parte", "7f1", 0], ["ordem", "7g1", 0], ["parte", "7f2", 1], ["contagens", "7e3", 1], ["porcento", "*", 2], ["ordem", "7g2", 1]], chefe: { nome: "Boca Oca dos Faltosos", bicho: "oca", rodadas: [["contagens", "7e4"], ["parte", "7f4"], ["ordem", "7g3"], ["contagens", "7e5"]] } },
      { nome: "Oficina das Casas", parte: "Arredondar de verdade", reg: 2, lugar: 1, novos: ["arredonda", "paraCima", "distancia"], bichos: ["trocaletra", "centolinha", "risquinho"], lutas: [["arredonda", "7h1", 0], ["arredonda", "7h2", 1], ["paraCima", "7i1", 0], ["distancia", "7j1", 0], ["paraCima", "7i2", 1], ["arredonda", "7h4", 1], ["milhar", "*", 2], ["distancia", "7j2", 1]], chefe: { nome: "Centolinha da Excursão", bicho: "centolinha", rodadas: [["paraCima", "7i3"], ["arredonda", "7h3"], ["distancia", "7j3"], ["paraCima", "7i5"]] } },
      { nome: "Relógio do Rodízio", parte: "Contas que dão a volta", reg: 3, lugar: 5, novos: ["resto", "rodizio", "sequencia"], bichos: ["meio", "repeteco", "gosma"], lutas: [["resto", "7k1", 0], ["resto", "7k2", 1], ["rodizio", "7l1", 0], ["sequencia", "7m1", 0], ["rodizio", "7l2", 1], ["resto", "7k4", 1], ["relativa", "*", 2], ["sequencia", "7m2", 1]], chefe: { nome: "Repeteco da Escala", bicho: "repeteco", rodadas: [["resto", "7k3"], ["sequencia", "7m3"], ["resto", "7k6"], ["rodizio", "7l4"]] } },
      { nome: "A Torre do Astrônomo", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["bruxa", "guarda", "oca", "placa"], semNome: true, lutas: [["media", "*", 2], ["ordem", "*", 2], ["mista", "*", 2], ["paraCima", "*", 2], ["sequencia", "*", 2]], chefe: { nome: "Torrinha Astrônoma", bicho: "torre", rodadas: [["tipico", "*"], ["lugar", "*"], ["contagens", "*"], ["parte", "*"], ["rodizio", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
