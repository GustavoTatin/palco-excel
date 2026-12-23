/* Bloco 9 · E09 Critérios, resumos e formatação condicional. A regra de cor é a do motor: ela repinta sozinha quando o número muda. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, em, poe, nu, ALCA, folha, marca, registra, escreve, quanto } = CA1.KIT;
  const ids = (c, a, b) => { const L = []; for (let i = a; i <= b; i++) L.push(c + i); return L; }, soma = (V) => V.reduce((a, b) => a + b, 0);
  const variados = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return mistura(r, [...S]); };
  const LUG = ["Norte", "Sul", "Leste", "Oeste"], VERM = { fundo: "vermelho", cor: "vermelho" }, VERD = { fundo: "verde", cor: "verde" };
  const regra = (op, v, fmt) => ({ regra: { tipo: "valor", op, f1: v, fmt: fmt || VERM }, nome: ({ menor: "É Menor do que ", maior: "É Maior do que ", igual: "É Igual a " })[op] + v }), BARRAS = { regra: { tipo: "barra" }, nome: "Barras de Dados" }, ICONES = { regra: { tipo: "icones", icones: ["alto", "medio", "baixo"] }, nome: "Conjuntos de Ícones" }, LIMPA = { limpaRegras: true, nome: "Limpar Regras" }, PINTA = { fmt: VERM, nome: "Pintar de vermelho" };
  /* lista à esquerda e a caixa da resposta ao lado dela: { E2: rótulo, E3: valor... }, com o cursor onde entra a fórmula */
  const lado = (r, cab, L, caixa, cur) => { const def = folha(r, cab, L, cur), A = def.abas[0]; for (const k in caixa) { A.cel[k] = caixa[k]; if (/^[A-Z]2$|^[A-Z]5$/.test(k)) A.tom[k] = "cab"; } A.tom[cur] = "destino"; return def; };
  /* n linhas entre k grupos; o primeiro grupo aparece de 2 a n-1 vezes */
  const grupos = (r, n, G) => { const q = ent(r, 2, n - 2), L = Array(q).fill(G[0]); while (L.length < n) L.push(G[1 + (L.length - q) % (G.length - 1)]); return mistura(r, L); };
  const F = (nome, onde, crit, usa) => "=" + nome + "(" + onde + ";" + crit + (usa ? ";" + usa : "") + ")", B = "B3:B7", C = "C3:C7", D = "D3:D7";

  registra({
    contaSe(r, f) {
      const G = nomes(r, 3, LUG), g = G[0], X = grupos(r, 5, G), V = variados(r, 5, 5, 60).map((v) => v * 10), q = X.filter((x) => x === g).length;
      if (f.falta) { const def = lado(r, ["ALUNO", "HOJE"], nomes(r, 5, GENTE).map((n, i) => [n, mistura(r, ["F", "P"])[0] && (i < 1 ? "F" : i < 2 ? "P" : um(r, ["P", "F", "P"]))]), { E2: "FALTAS" }, "E3"); return escreve(r, def, F("CONT.SE", C, '"F"'), [F("CONT.SE", C, "F"), "=CONTAR.VAZIO(C3:C7)", "=CONT.VALORES(C3:C7)"]); }
      if (f.forma === "escolha") { const i = X.indexOf(g), Y = X.slice(); Y[i] = f.espaco ? g + " " : g.toLowerCase(); const def = lado(r, ["REGIÃO", "VENDA"], Y.map((x, k) => [x, V[k]]), { E2: "QUANTAS" }, "E3"); return quanto(r, def, F("CONT.SE", B, '"' + g + '"'), f.espaco ? [q, 0] : [q - 1, 5], { troca: { G: g, L: 3 + i } }); }
      return escreve(r, lado(r, ["REGIÃO", "VENDA"], X.map((x, k) => [x, V[k]]), { E2: "QUANTAS" }, "E3"), F("CONT.SE", B, '"' + g + '"'), [F("CONT.SE", C, '"' + g + '"'), F("CONT.SE", B, g), "=CONT.VALORES(B3:B7)"], { x: { troca: { G: g } } });
    },
    contaSinal(r, f) {
      if (f.entre) { const V = mistura(r, [20, 30, ent(r, 21, 29), ent(r, 31, 38), ent(r, 8, 19)]), P2 = (a, b) => F("CONT.SE", C, '"' + a + '"') + "-" + F("CONT.SE", C, '"' + b + '"').slice(1); return escreve(r, lado(r, ["DIA", "GRAUS"], V.map((v, i) => [["SEG", "TER", "QUA", "QUI", "SEX"][i], v]), { E2: "DIAS" }, "E3"), P2(">=20", ">30"), [P2(">=20", ">=30"), P2(">20", ">30"), P2("<=30", ">=20")]); }
      const lim = f.nota ? 6 : 100, V = mistura(r, f.nota ? [6, ent(r, 7, 10), ent(r, 2, 5), ent(r, 1, 5), ent(r, 6, 10)] : [100, 100 + ent(r, 1, 9) * 10, 100 - ent(r, 1, 8) * 10, ent(r, 11, 20) * 10, ent(r, 2, 20) * 10]), def = lado(r, f.nota ? ["ALUNO", "NOTA"] : ["DIA", "VENDA"], (f.nota ? nomes(r, 5, GENTE) : ["SEG", "TER", "QUA", "QUI", "SEX"]).map((g, i) => [g, V[i]]), { E2: "QUANTAS" }, "E3"), t = (s) => F("CONT.SE", C, '"' + s + lim + '"');
      if (f.forma === "escolha") { const n = V.filter((v) => v >= lim).length; return quanto(r, def, t(">="), [V.filter((v) => v > lim).length, 5 - n], { troca: { F: t(">=") } }); }
      return f.nota ? escreve(r, def, t("<"), [t("<="), t(">"), F("CONT.SE", B, '"<6"')]) : escreve(r, def, t(">"), [t(">="), t("<"), F("CONT.SE", B, '">100"')]);
    },
    curinga(r, f) {
      const n = (a, b) => ent(r, a, b);
      if (f.azul) { const X = mistura(r, ["Manto azul", "Vela azul fina", "Azul claro", "Bota preta", "Sino verde"]); return escreve(r, lado(r, ["PRODUTO", "QTD"], X.map((x) => [x, n(2, 30)]), { E2: "AZUIS" }, "E3"), F("CONT.SE", B, '"*azul*"'), [F("CONT.SE", B, '"azul*"'), F("CONT.SE", B, '"*azul"'), F("CONT.SE", B, '"azul"')]); }
      if (f.placa) { const q = n(2, 3), X = mistura(r, [...variados(r, q, 10, 99).map((v) => "AB" + um(r, ["C", "D", "K"]) + "-" + v), ...variados(r, 5 - q, 10, 99).map((v) => um(r, ["XY", "MN"]) + "A-" + v)]), def = lado(r, ["PLACA", "BOX"], X.map((x, i) => [x, i + 1]), { E2: "QUANTAS" }, "E3"); return quanto(r, def, F("CONT.SE", B, '"AB?"'), [q, 5]); }
      const q = n(2, 3), X = mistura(r, [...variados(r, q, 36, 46).map((v) => "CAM-" + v), ...variados(r, 5 - q, 40, 49).map((v) => "BOT-" + v)]), def = lado(r, ["CÓDIGO", "QTD"], X.map((x) => [x, n(2, 40)]), { E2: "QUANTOS" }, "E3");
      if (f.forma === "escolha") { X[X.findIndex((x) => x[0] === "B")] = "BOT-4"; X.forEach((x, i) => { def.abas[0].cel["B" + (3 + i)] = x; }); return quanto(r, def, F("CONT.SE", B, '"BOT-4?"'), [5 - q, q + 1, 5]); }
      return escreve(r, def, F("CONT.SE", B, '"CAM*"'), [F("CONT.SE", B, '"CAM"'), F("CONT.SE", B, '"CAM?"'), F("CONT.SE", B, '"*CAM"')]);
    },
    somaSe(r, f) {
      const G = nomes(r, 3, LUG), g = G[0], X = grupos(r, 5, G), V = variados(r, 5, 3, 40).map((v) => v * 10), I = nomes(r, 2, FEIRA), Y = grupos(r, 5, [I[0], I[1]]), certa = F("SOMASE", B, '"' + g + '"', C), def = lado(r, ["REGIÃO", "VENDA"], X.map((x, i) => [x, V[i]]), { E2: "SOMA" }, "E3"), s = soma(V.filter((v, i) => X[i] === g));
      if (f.tres) return escreve(r, lado(r, ["REGIÃO", "ITEM", "VENDA"], X.map((x, i) => [x, Y[i], V[i]]), { F2: "SOMA" }, "F3"), F("SOMASE", C, '"' + I[0] + '"', D), [F("SOMASE", B, '"' + I[0] + '"', D), F("SOMASE", C, '"' + I[0] + '"', B), F("SOMASE", D, '"' + I[0] + '"', C)], { x: { cols: 6, troca: { G: I[0] } } });
      if (f.forma === "escolha") { if (f.torto) { while (X[4] === g) { X.unshift(X.pop()); } const d2 = lado(r, ["REGIÃO", "VENDA"], X.map((x, i) => [x, V[i]]), { E2: "SOMA" }, "E3"); return quanto(r, d2, F("SOMASE", B, '"' + g + '"', "C4:C8"), [soma(V.filter((v, i) => X[i] === g)), soma(V)], { troca: { G: g } }); } return quanto(r, def, certa, [soma(V), X.filter((x) => x === g).length], { troca: { G: g } }); }
      return escreve(r, def, certa, [F("SOMASE", C, '"' + g + '"', B), F("CONT.SE", B, '"' + g + '"'), "=SOMA(C3:C7)"], { x: { troca: { G: g } } });
    },
    resumo(r, f) {
      const G = f.conta ? nomes(r, 3, ["doce", "salgado", "bebida", "fruta"]) : nomes(r, 3, GENTE), X = mistura(r, [G[0], G[1], G[2], G[0], G[1], um(r, G)]), V = variados(r, 6, 3, 40).map((v) => v * 10), P = f.conta ? nomes(r, 6, ["Bolo", "Suco", "Torta", "Pastel", "Uva", "Café", "Pudim"]) : null;
      const cx = { E2: f.conta ? "TIPO" : "QUEM", F2: "TOTAL", E3: G[0], E4: G[1], E5: G[2] }, def = lado(r, f.conta ? ["PRATO", "TIPO"] : ["QUEM", "VENDA"], X.map((x, i) => f.conta ? [P[i], x] : [x, V[i]]), cx, "F3"); ["E3", "E4", "E5"].forEach((k) => { def.abas[0].tom[k] = "cheia"; }); marca(def, ["F3", "F4", "F5"]);
      const S = (b, e, c) => F("SOMASE", b, e, c), certa = S("$B$3:$B$8", "E3", "$C$3:$C$8");
      if (f.conta) { const k = (o, e) => F("CONT.SE", o, e); return escreve(r, def, k("$C$3:$C$8", "E3"), [k("C3:C8", "E3"), k("$C$3:$C$8", '"' + G[0] + '"')], { alca: 1, x: { cols: 6 } }); }
      if (f.forma === "escolha") { const T = (n) => soma(V.filter((v, i) => X[i] === G[n])); if (f.muda) { [0, 1, 2].forEach((n) => { def.abas[0].cel["F" + (3 + n)] = "=SUMIF($B$3:$B$8,E" + (3 + n) + ",$C$3:$C$8)"; }); const i = ent(r, 0, 5), n = V[i] + ent(r, 2, 9) * 10, k = G.indexOf(X[i]); return quanto(r, def, poe(n, "C" + (3 + i)), [T(k), n, T(k) + n], { em: "F" + (3 + k), cols: 6, troca: { X: X[i], A: V[i], N: n } }); }
        while (X[0] !== G[2] && X[1] !== G[2]) { X.push(X.shift()); V.push(V.shift()); } X.forEach((x, i) => { def.abas[0].cel["B" + (3 + i)] = x; def.abas[0].cel["C" + (3 + i)] = V[i]; }); const cheio = T(2), v = soma(V.filter((w, i) => X[i] === G[2] && i >= 2)); return veja(def, [poe(S("B3:B8", "E3", "C3:C8")), ALCA], mistura(r, [...new Set([v, cheio, v === 0 ? cheio + V[5] : 0])].map(String)), String(v), { cols: 6, fica: ["F5", v], troca: { X: G[2], T: cheio } }); }
      return escreve(r, def, certa, [S("B3:B8", "E3", "C3:C8"), S("$B$3:$B$8", "$E$3", "$C$3:$C$8")], { alca: 1, x: { cols: 6 } });
    },
    limiteCel(r, f) {
      const m = ent(r, 4, 9) * 10, V = mistura(r, [m, m + ent(r, 1, 6) * 10, m + ent(r, 7, 12) * 5 + 40, m - ent(r, 1, 3) * 10, ent(r, 1, 12) * 10]), def = lado(r, ["PEDIDO", "VALOR"], V.map((v, i) => ["nº " + (i + 1), v]), { E2: "LIMITE", E3: m, E5: f.soma ? "SOMA" : "QUANTOS" }, "E6"), t = (s, e) => F(f.soma ? "SOMASE" : "CONT.SE", C, e ? '"' + s + 'E3"' : '"' + s + '"&E3');
      if (f.forma === "escolha") { const n = (x) => V.filter((v) => v > x).length; if (f.muda) { def.abas[0].cel.E6 = '=COUNTIF(C3:C7,">"&E3)'; const y = V.slice().sort((a, b) => a - b)[um(r, [0, 2, 3])]; if (y === m) return mudaLimite(r, def, V, m); return quanto(r, def, poe(y, "E3"), [n(m), V.filter((v) => v >= y).length], { em: "E6", troca: { N: y } }); } return quanto(r, def, t(">", 1), [n(m), 5]); }
      return f.soma ? escreve(r, def, t(">="), [t(">"), t(">=", 1), F("CONT.SE", C, '">="&E3')]) : escreve(r, def, t(">"), [t(">", 1), t(">="), F("CONT.SE", C, "E3")]);
    },
    mediaSe(r, f) {
      if (f.aberto) { const V = mistura(r, [0, um(r, [0, 30]), 40, 60, 80]), M = (x) => F("MÉDIASE", C, '"' + x + '"'); return escreve(r, lado(r, ["DIA", "VENDA"], ["SEG", "TER", "QUA", "QUI", "SEX"].map((g, i) => [g, V[i]]), { E2: "MÉDIA" }, "E3"), M(">0"), ["=MÉDIA(C3:C7)", M("0"), '=SOMASE(C3:C7;">0")/5']); }
      const q = ent(r, 2, 3), A = variados(r, q, 4, 10); while (soma(A) % q) A[0]--; const O = variados(r, 5 - q, 3, 10), L = mistura(r, A.map((v) => ["A", v]).concat(O.map((v) => ["B", v]))), def = lado(r, ["TURMA", "NOTA"], L, { E2: "MÉDIA" }, "E3"), t = (x) => F("MÉDIASE", B, '"' + x + '"', C);
      if (f.forma === "escolha") return f.nada ? quanto(r, def, t("C"), ["0", nu(Math.round(soma(L.map((x) => x[1])) / 5 * 10) / 10)]) : quanto(r, def, t("A"), [Math.round(soma(L.map((x) => x[1])) / 5 * 100) / 100, soma(A)]);
      return escreve(r, def, t("A"), [F("SOMASE", B, '"A"', C), "=MÉDIA(C3:C7)", F("MÉDIASE", C, '"A"', B)]);
    },
    unico(r, f) {
      const G = nomes(r, 3, ["Suzano", "Mogi", "Poá", "Arujá", "Santos"]), X = mistura(r, [G[0], G[1], G[2], G[0], um(r, G), um(r, G)]), V = variados(r, 6, 2, 30).map((v) => v * 10), U = X.filter((x, i) => X.indexOf(x) === i), cx = f.tot ? { E2: "CIDADE", F2: "TOTAL" } : { E2: "CIDADES" }, cur = f.tot ? "F3" : "E3", def = lado(r, ["CIDADE", "VENDA"], X.map((x, i) => [x, V[i]]), cx, cur), cel = def.abas[0].cel; const R = "B3:B8";
      if (f.tot) { cel.E3 = "=UNIQUE(B3:B8)"; return escreve(r, def, "=SOMASE(B3:B8;E3#;C3:C8)", ["=SOMASE(B3:B8;E3;C3:C8)", "=SOMASE(E3#;B3:B8;C3:C8)", "=SOMA(C3:C8)"], { x: { cols: 6 } }); }
      if (f.cheio) { cel["E" + um(r, [4, 5])] = "nota"; return quanto(r, def, "=ÚNICO(B3:B8)", [U[0], "#VALOR!"]); }
      if (f.forma === "escolha") return veja(def, [poe("=ÚNICO(B3:B8)")], ["1", "3", "6"], "3", { fica: ["E5", U[2]] });
      return f.ordem ? escreve(r, def, "=CLASSIFICAR(ÚNICO(B3:B8))", ["=ÚNICO(B3:B8)", "=CLASSIFICAR(B3:B8)", "=CLASSIFICAR(ÚNICO(C3:C8))"]) : escreve(r, def, "=ÚNICO(B3:B8)", ["=CLASSIFICAR(B3:B8)", "=B3:B8", "=CONT.VALORES(" + R + ")"]);
    },
    realce(r, f) {
      const G = nomes(r, 5, f.venda ? FEIRA : GENTE), V = f.venda ? variados(r, 5, 5, 45).map((v) => v * 10) : mistura(r, [6, ...variados(r, 2, 1, 5), ...variados(r, 2, 7, 10)]), def = folha(r, f.venda ? ["ITEM", "VENDA"] : ["ALUNO", "NOTA"], G.map((g, i) => [g, V[i]]), "B2"), A = def.abas[0]; ids("C", 3, 7).forEach((k) => { delete A.tom[k]; }); const q = em(C);
      if (f.limpa) { A.cfs = [Object.assign({ em: C }, regra("menor", 200).regra)]; def.selecao = C; const n = 250, a = regra("maior", n, VERD); return pede(def, [LIMPA, a], { baralho: mistura(r, [LIMPA, a, regra("menor", n, VERD), { fmt: { fundo: "branco", cor: "" }, nome: "Pintar de branco" }]) }); }
      if (f.forma === "escolha") { const i = V.findIndex((v) => v < 6), n = f.fica ? 6 : ent(r, 7, 10); A.cfs = [Object.assign({ em: C }, regra("menor", 6).regra)]; if (f.mao) { A.cfs = []; A.fmt = {}; V.forEach((v, k) => { if (v < 6) A.fmt["C" + (3 + k)] = VERM; }); } return veja(def, [poe(n, "C" + (3 + i))], mistura(r, ["Continua vermelha", "Perde o vermelho", "Vira verde"]), f.mao ? "Continua vermelha" : "Perde o vermelho", { pinta: ["C" + (3 + i), null], troca: { X: G[i], A: V[i], N: n } }); }
      const a = regra("menor", 6); if (f.duas) return pede(def, [q, a], { baralho: mistura(r, [q, em("B3:C7"), a, regra("maior", 6)]) });
      def.selecao = C; return pede(def, [a], { baralho: mistura(r, [a, regra("maior", 6), regra("igual", 6), PINTA]) });
    },
    barras(r, f) {
      const pct = f.meta, G = nomes(r, 4, pct ? GENTE : ["Suzano", "Mogi", "Poá", "Arujá", "Santos"]), V = pct ? mistura(r, [um(r, [.95, 1, 1.1]), um(r, [.65, .7, .75]), um(r, [.3, .35, .4]), um(r, [.9, 1.05])]) : variados(r, 4, 5, 40).map((v) => v * 10), L = G.map((g, i) => [g, V[i]]), lim = f.total ? L.concat([["TOTAL", soma(V)]]) : L, def = folha(r, pct ? ["QUEM", "META"] : ["CIDADE", "VENDA"], lim, "B2"), A = def.abas[0], u = 2 + lim.length; ids("C", 3, u).forEach((k) => { delete A.tom[k]; }); if (pct) A.nf = { "C3:C6": "0%" };
      if (f.total) { if (f.forma === "escolha") { def.selecao = "C3:C7"; const g = mistura(r, G); return veja(def, [BARRAS], mistura(r, ["TOTAL", G[V.indexOf(Math.max(...V))], G[V.indexOf(Math.min(...V))]]), "TOTAL", { pinta: ["C7", 1], troca: { X: g[0] } }); } const q = em("C3:C6"); return pede(def, [q, BARRAS], { baralho: mistura(r, [q, em("C3:C7"), BARRAS, ICONES]) }); }
      if (f.forma === "escolha") { const m = um(r, [200, 400]), [w, t] = um(r, [[.25, "Um quarto"], [.5, "A metade"]]), W = mistura(r, [m, m * w, m * .75, m * (w === .5 ? .25 : .5)]); W.forEach((v, i) => { A.cel["C" + (3 + i)] = v; }); const i = W.indexOf(m * w); def.selecao = "C3:C6"; return veja(def, [BARRAS], mistura(r, [w === .5 ? "Um quarto" : "A metade", t, "Igual"]), t, { pinta: ["C" + (3 + i), w], troca: { X: G[i], N: m * w, Y: G[W.indexOf(m)], M: m } }); }
      def.selecao = "C3:C6"; const I = pct ? ICONES : BARRAS; return pede(def, [I], { baralho: mistura(r, [BARRAS, ICONES, pct ? { regra: { tipo: "valor", op: "maior", f1: 1, fmt: VERD }, nome: "É Maior do que 100%" } : regra("maior", 200, VERD), PINTA]) });
    }
  });
  /* o limite novo precisa ser outro: usa o maior valor da lista */
  function mudaLimite(r, def, V) { const y = Math.max(...V) - 5; return quanto(r, def, poe(y, "E3"), [0, 2], { em: "E6", troca: { N: y } }); }

  CA1.BLOCOS.push({
    id: "E09", encontro: 9, nome: "Resumir só o que interessa", titulo: "Feira dos Critérios",
    comandos: {
      contaSe: { nome: "Contar só alguns: CONT.SE", licao: "e09-cont-se", teclas: "=CONT.SE(B3:B7;\"Norte\")", golpe: ["Conta certa", "chuva", "CONT.SE"], bicho: "oca", vilao: "Boca Oca da Contagem", outros: [["repeteco", "Repeteco das Regiões"]],
        faz: "Conta só as linhas que têm o que você procura.", onde: "Quantas vendas são do Norte, quantas faltas na semana.", dica: "Primeiro onde olhar, depois o que procurar. Texto vai entre aspas.", porque: "=CONT.SE(onde olhar;o que procurar). Maiúscula não importa. Espaço sobrando importa." },
      contaSinal: { nome: "Contar acima de um valor", licao: "e09-operador", teclas: "=CONT.SE(C3:C7;\">100\")", golpe: ["Peneira", "corte", "\">100\""], bicho: "guarda", vilao: "Guarda da Peneira", outros: [["placa", "Placa do Cem em Ponto"]],
        faz: "Conta quem passou, ou não chegou, a um número.", onde: "Notas abaixo de 6 e vendas acima de 100.", dica: "O sinal e o número vão juntos, dentro das aspas.", porque: "O critério é um texto só: \">100\". Quem está bem no limite só entra com o igual." },
      curinga: { nome: "Só um pedaço do texto: * e ?", licao: "e09-curinga", teclas: "\"CAM*\", \"TEN-4?\"", golpe: ["Coringa", "raio", "*"], bicho: "bruxa", vilao: "Bruxa dos Coringas", outros: [["trocaletra", "Trocaletra dos Códigos"]],
        faz: "Acha pelo começo, pelo fim ou pelo meio do texto.", onde: "Códigos de produto e nomes parecidos.", dica: "O asterisco vale qualquer coisa. O ? vale uma letra só.", porque: "\"CAM*\" é começa com CAM. \"*azul*\" é tem azul em qualquer lugar. Cada ? vale exatamente uma letra." },
      somaSe: { nome: "Somar só uma parte: SOMASE", licao: "e09-somase", teclas: "=SOMASE(B3:B7;\"Norte\";C3:C7)", golpe: ["Soma certeira", "corte", "SOMASE"], bicho: "senta", vilao: "Senta-em-Cima da Soma", outros: [["ogro", "Ogro do Total Geral"]],
        faz: "Soma só as linhas do grupo que você escolher.", onde: "Quanto uma região vendeu, quanto foi gasto no mercado.", dica: "Onde olhar, o que procurar, o que somar. Nessa ordem.", porque: "=SOMASE(onde olhar;o que procurar;o que somar). Os dois intervalos começam na mesma linha." },
      resumo: { nome: "Resumo com uma fórmula", licao: "e09-criterio-celula", teclas: "=SOMASE($B$3:$B$8;E3;$C$3:$C$8)", golpe: ["Resumo", "chuva", "$ + E3"], bicho: "torre", vilao: "Torrinha dos Totais", outros: [["meio", "Meio-a-Meio do Resumo"]],
        faz: "Escreve a fórmula uma vez e desce para todos os nomes.", onde: "Total por vendedor, por região, por tipo.", dica: "Ao descer, o que fica parado e o que anda?", porque: "A lista fica travada com $. O nome procurado fica solto, para virar o próximo ao descer." },
      limiteCel: { nome: "Critério com célula: \">\"&E3", licao: "e09-limite-celula", teclas: "\">\"&E3", golpe: ["Laço", "raio", "& E3"], bicho: "ogro", vilao: "Ogro que Muda o Limite", outros: [["guarda", "Guarda das Aspas"]],
        faz: "Usa um limite que mora em uma célula e pode mudar.", onde: "Meta da semana e idade mínima.", dica: "O sinal fica entre aspas, e a célula fica fora delas.", porque: "\">\"&E3 cola o sinal no valor da célula. Dentro das aspas, E3 é só um texto." },
      mediaSe: { nome: "Média de um grupo: MÉDIASE", licao: "e09-mediase", teclas: "=MÉDIASE(B3:B7;\"A\";C3:C7)", golpe: ["Equilíbrio", "corte", "MÉDIASE"], bicho: "meio", vilao: "Meio-a-Meio das Turmas", outros: [["senta", "Senta-em-Cima da Turma"]],
        faz: "Tira a média só de um grupo.", onde: "Média de cada turma, sem misturar.", dica: "É a mesma ordem do SOMASE: onde olhar, o que procurar, o que usar.", porque: "MÉDIASE soma só o grupo e divide só pelo grupo. Se ninguém serve, dá #DIV/0!." },
      unico: { nome: "Lista sem repetir: ÚNICO", licao: "e09-unico", teclas: "=CLASSIFICAR(ÚNICO(B3:B8))", golpe: ["Sem eco", "chuva", "ÚNICO"], bicho: "repeteco", vilao: "Repeteco das Cidades", outros: [["gosma", "Gosma que Despeja"]],
        faz: "Monta a lista de nomes sozinha, cada um uma vez.", onde: "Resumo que ganha cidade nova sem ninguém mexer.", dica: "ÚNICO tira os repetidos. CLASSIFICAR em volta põe em ordem.", porque: "Uma fórmula só enche várias células. E3# quer dizer a lista inteira que nasceu em E3." },
      realce: { nome: "Pintar pela regra", licao: "e09-realce", teclas: "Formatação Condicional, É Menor do que", golpe: ["Tinta viva", "corte", "Regra de cor"], bicho: "gosma", vilao: "Gosma da Cor Parada", outros: [["fantasma", "Fantasma da Regra Velha"]],
        faz: "Pinta sozinha quem cumpre a regra, e tira a cor de quem deixa de cumprir.", onde: "Notas baixas e estoque acabando.", dica: "A cor precisa mudar quando o número mudar. Quem faz isso, a mão ou a regra?", porque: "Cor à mão fica parada. A regra olha o número e repinta sozinha." },
      barras: { nome: "Barras e ícones", licao: "e09-barras", teclas: "Barras de Dados, Conjuntos de Ícones", golpe: ["Régua", "raio", "Barras"], bicho: "risquinho", vilao: "Risquinho das Barras", outros: [["torre", "Torrinha do Total"]],
        faz: "Mostra quem é maior sem ninguém ler os números.", onde: "Comparar cidades e acompanhar metas.", dica: "Comparar tamanho pede barra. Bom, médio e ruim pede ícone.", porque: "A maior barra é a do maior número da seleção. Por isso o total fica de fora." }
    },
    situacoes: {
      contaSe: [
        { id: "9a1", tipo: "contaSe", forma: "fazer", cfg: {}, cena: ["Cada linha é uma venda."], pergunta: "Conte quantas vendas são do {G}." },
        { id: "9a2", tipo: "contaSe", forma: "escolha", cfg: {}, cena: ["Na linha {L}, {G} está em minúscula. Vai entrar =CONT.SE(B3:B7;\"{G}\")."], pergunta: "Quanto dá?", dica: "Para o Excel, maiúscula e minúscula são iguais." },
        { id: "9a3", tipo: "contaSe", forma: "fazer", cfg: { falta: 1 }, cena: ["P é presente e F é falta."], pergunta: "Conte as faltas de hoje." },
        { id: "9a4", tipo: "contaSe", forma: "escolha", cfg: { espaco: 1 }, cena: ["Na linha {L}, {G} tem um espaço no fim. Vai entrar =CONT.SE(B3:B7;\"{G}\")."], pergunta: "Quanto dá?", dica: "O espaço conta como letra. Essa linha é igual ao que você procura?" }
      ],
      contaSinal: [
        { id: "9b1", tipo: "contaSinal", forma: "fazer", cfg: {}, cena: ["O chefe quer saber dos dias que passaram de 100."], pergunta: "Conte quantos foram." },
        { id: "9b2", tipo: "contaSinal", forma: "escolha", cfg: {}, cena: ["Um dia vendeu 100 em ponto. Vai entrar {F}."], pergunta: "Quanto dá?" },
        { id: "9b3", tipo: "contaSinal", forma: "fazer", cfg: { nota: 1 }, cena: ["Recupera quem ficou abaixo de 6. Quem tirou 6 passou."], pergunta: "Conte quantos recuperam." },
        { id: "9b4", tipo: "contaSinal", forma: "fazer", cfg: { entre: 1 }, cena: ["Dia bom vai de 20 a 30 graus, contando o 20 e o 30."], pergunta: "Conte os dias bons.", dica: "Pegue todos a partir de 20 e tire só quem passou de 30." },
        { id: "9b5", forma: "situacao", roteiro: "e09-sit-estoque" }
      ],
      curinga: [
        { id: "9c1", tipo: "curinga", forma: "fazer", cfg: {}, cena: ["CAM é camisa. O número é o tamanho."], pergunta: "Conte todos os códigos de camisa." },
        { id: "9c2", tipo: "curinga", forma: "escolha", cfg: {}, cena: ["Vai entrar =CONT.SE(B3:B7;\"BOT-4?\")."], pergunta: "Quanto dá?", dica: "Depois do 4 precisa haver exatamente uma letra ou número." },
        { id: "9c3", tipo: "curinga", forma: "fazer", cfg: { azul: 1 }, cena: ["A palavra azul pode estar no começo, no meio ou no fim."], pergunta: "Conte os produtos que têm azul." },
        { id: "9c4", tipo: "curinga", forma: "escolha", cfg: { placa: 1 }, cena: ["Todas as placas têm seis letras e números. Vai entrar =CONT.SE(B3:B7;\"AB?\")."], pergunta: "Quanto dá?", dica: "AB? tem só três letras. Alguma placa tem três?" }
      ],
      somaSe: [
        { id: "9d1", tipo: "somaSe", forma: "fazer", cfg: {}, cena: ["Cada linha é uma venda."], pergunta: "Some quanto o {G} vendeu." },
        { id: "9d2", tipo: "somaSe", forma: "escolha", cfg: {}, cena: ["Vai entrar =SOMASE(B3:B7;\"{G}\";C3:C7)."], pergunta: "Quanto dá?" },
        { id: "9d3", tipo: "somaSe", forma: "fazer", cfg: { tres: 1 }, cena: ["Agora a região não importa. Interessa o ITEM."], pergunta: "Some quanto vendeu de {G}." },
        { id: "9d4", tipo: "somaSe", forma: "escolha", cfg: { torto: 1 }, cena: ["Vai entrar =SOMASE(B3:B7;\"{G}\";C4:C8). Olhe onde cada intervalo começa."], pergunta: "Quanto dá?", dica: "A soma está uma linha abaixo: cada {G} pega a venda da linha seguinte." }
      ],
      resumo: [
        { id: "9e1", tipo: "resumo", forma: "fazer", cfg: {}, cena: ["O resumo tem um nome por linha."], pergunta: "Some a venda de cada um com uma fórmula só." },
        { id: "9e2", tipo: "resumo", forma: "escolha", cfg: {}, cena: ["O certo para {X} é {T}. Mas alguém desceu =SOMASE(B3:B8;E3;C3:C8), sem cifrão."], pergunta: "Quanto aparece para {X}?", dica: "Em F5 a lista já começa na linha 5. Que vendas de {X} ficaram para trás?" },
        { id: "9e3", tipo: "resumo", forma: "fazer", cfg: { conta: 1 }, cena: ["Agora é quantos pratos, e não quanto."], pergunta: "Conte os pratos de cada tipo." },
        { id: "9e4", tipo: "resumo", forma: "escolha", cfg: { muda: 1 }, cena: ["Uma venda de {X} era {A} e foi corrigida para {N}."], pergunta: "Quanto fica o total de {X}?" },
        { id: "9e5", forma: "situacao", roteiro: "e09-sit-resumo" }
      ],
      limiteCel: [
        { id: "9f1", tipo: "limiteCel", forma: "fazer", cfg: {}, cena: ["O LIMITE está em E3 e muda toda semana."], pergunta: "Conte os pedidos que passam do limite." },
        { id: "9f2", tipo: "limiteCel", forma: "escolha", cfg: {}, cena: ["Alguém pôs a célula dentro das aspas: =CONT.SE(C3:C7;\">E3\")."], pergunta: "Quanto dá?", dica: "Dentro das aspas, E3 é só um texto. Algum valor é maior que esse texto?" },
        { id: "9f3", tipo: "limiteCel", forma: "fazer", cfg: { soma: 1 }, cena: ["Pedido a partir do LIMITE de E3 ganha entrega."], pergunta: "Some o valor desses pedidos." },
        { id: "9f4", tipo: "limiteCel", forma: "escolha", cfg: { muda: 1 }, cena: ["E6 conta quem passa do limite, com \">\"&E3. O LIMITE vira {N}."], pergunta: "Quanto E6 mostra?" }
      ],
      mediaSe: [
        { id: "9g1", tipo: "mediaSe", forma: "fazer", cfg: {}, cena: ["As turmas A e B estão misturadas."], pergunta: "Tire a média da turma A." },
        { id: "9g2", tipo: "mediaSe", forma: "escolha", cfg: {}, cena: ["Vai entrar =MÉDIASE(B3:B7;\"A\";C3:C7)."], pergunta: "Quanto dá?", dica: "Some só as notas da turma A e divida por quantas são." },
        { id: "9g3", tipo: "mediaSe", forma: "fazer", cfg: { aberto: 1 }, cena: ["Nos dias com zero, a loja fechou."], pergunta: "Tire a média dos dias abertos.", dica: "Dia aberto vendeu mais que zero. O critério pode olhar a própria VENDA." },
        { id: "9g4", tipo: "mediaSe", forma: "escolha", cfg: { nada: 1 }, cena: ["Não há turma C. Vai entrar =MÉDIASE(B3:B7;\"C\";C3:C7)."], pergunta: "O que aparece?", dica: "A média divide pela quantidade. Quantos alunos da turma C há?" },
        { id: "9g5", forma: "situacao", roteiro: "e09-sit-tipico" }
      ],
      unico: [
        { id: "9h1", tipo: "unico", forma: "fazer", cfg: {}, cena: ["As cidades se repetem."], pergunta: "Liste cada cidade uma vez." },
        { id: "9h2", tipo: "unico", forma: "escolha", cfg: {}, cena: ["São 6 linhas e 3 cidades. Em E3 vai entrar =ÚNICO(B3:B8)."], pergunta: "Quantas células se enchem?" },
        { id: "9h3", tipo: "unico", forma: "fazer", cfg: { ordem: 1 }, cena: ["Agora a lista precisa vir em ordem alfabética."], pergunta: "Liste as cidades, sem repetir e em ordem." },
        { id: "9h4", tipo: "unico", forma: "fazer", cfg: { tot: 1 }, cena: ["E3 já tem o ÚNICO, e a lista pode crescer."], pergunta: "Some todas as cidades com uma fórmula só.", dica: "E3 é a primeira célula. E3# é a lista inteira." },
        { id: "9h5", tipo: "unico", forma: "escolha", cfg: { cheio: 1 }, cena: ["Há uma nota escrita no caminho. Em E3 vai entrar =ÚNICO(B3:B8)."], pergunta: "O que aparece em E3?", dica: "A lista precisa de células livres para baixo." },
        { id: "9h6", forma: "situacao", roteiro: "e09-sit-resumo-vivo" }
      ],
      realce: [
        { id: "9i1", tipo: "realce", forma: "fazer", cfg: {}, cena: ["As notas estão selecionadas e ainda vão mudar."], pergunta: "Faça as notas abaixo de 6 ficarem vermelhas sozinhas." },
        { id: "9i2", tipo: "realce", forma: "escolha", cfg: {}, cena: ["A regra É Menor do que 6 está ligada. {X} recupera e vai de {A} para {N}."], pergunta: "E a cor de {X}?" },
        { id: "9i3", tipo: "realce", forma: "fazer", cfg: { duas: 1 }, cena: ["Nada está selecionado ainda."], pergunta: "Destaque as notas abaixo de 6.", dica: "A regra olha a seleção. Só as notas interessam, sem os nomes." },
        { id: "9i4", tipo: "realce", forma: "escolha", cfg: { mao: 1 }, cena: ["Alguém pintou as notas baixas à mão. {X} vai de {A} para {N}."], pergunta: "E a cor de {X}?", dica: "Não há regra nenhuma aqui. Quem tiraria a cor?" },
        { id: "9i5", tipo: "realce", forma: "fazer", cfg: { limpa: 1, venda: 1 }, cena: ["Uma regra velha pinta as vendas baixas."], pergunta: "Tire a regra velha e destaque quem passou de 250.", dica: "Cor de regra não sai com pintura. Primeiro limpe a regra." },
        { id: "9i6", tipo: "realce", forma: "escolha", cfg: { fica: 1 }, cena: ["Regra ligada: É Menor do que 6. {X} vai de {A} para {N}, em ponto."], pergunta: "E a cor de {X}?", dica: "6 é menor do que 6?" },
        { id: "9i7", forma: "situacao", roteiro: "e09-sit-painel-vivo" }
      ],
      barras: [
        { id: "9j1", tipo: "barras", forma: "fazer", cfg: {}, cena: ["As vendas estão selecionadas."], pergunta: "Mostre de relance qual cidade vendeu mais." },
        { id: "9j2", tipo: "barras", forma: "escolha", cfg: {}, cena: ["{Y} vendeu {M}, o maior valor. {X} vendeu {N}. Entram as Barras de Dados."], pergunta: "Que tamanho tem a barra de {X}?" },
        { id: "9j3", tipo: "barras", forma: "fazer", cfg: { meta: 1 }, cena: ["O chefe só quer saber se vai bem, mais ou menos ou mal."], pergunta: "Mostre as três faixas." },
        { id: "9j4", tipo: "barras", forma: "escolha", cfg: { total: 1 }, cena: ["O TOTAL entrou na seleção. Entram as Barras de Dados."], pergunta: "Quem fica com a barra inteira?", dica: "A barra cheia é do maior número selecionado." },
        { id: "9j5", tipo: "barras", forma: "fazer", cfg: { total: 1 }, cena: ["A última linha é o TOTAL."], pergunta: "Compare as cidades com barras." }
      ]
    },
    fases: [
      { nome: "Banca das Contagens", parte: "Contar com critério", reg: 0, lugar: 5, novos: ["contaSe", "contaSinal"], bichos: ["oca", "guarda", "repeteco"], lutas: [["contaSe", "9a1", 0], ["contaSe", "9a2", 1], ["contaSinal", "9b1", 0], ["contaSinal", "9b2", 1], ["contaSe", "9a3", 1], ["contagens", "*", 2], ["contaSinal", "9b3", 1]], chefe: { nome: "Guarda da Peneira", bicho: "guarda", rodadas: [["contaSe", "9a4"], ["contaSinal", "9b4"], ["contaSe", "*"]] } },
      { nome: "Tenda dos Coringas", parte: "Contar com critério", reg: 1, lugar: 8, novos: ["curinga", "somaSe"], bichos: ["bruxa", "senta", "trocaletra"], lutas: [["curinga", "9c1", 0], ["curinga", "9c2", 1], ["somaSe", "9d1", 0], ["somaSe", "9d2", 1], ["curinga", "9c4", 1], ["fronteira", "*", 2], ["somaSe", "9d3", 1]], chefe: { nome: "Bruxa dos Coringas", bicho: "bruxa", rodadas: [["curinga", "9c3"], ["somaSe", "9d4"], ["contaSinal", "9b5"]] } },
      { nome: "Cartório dos Totais", parte: "Somar com critério", reg: 1, lugar: 6, novos: ["resumo", "limiteCel"], bichos: ["torre", "ogro", "meio"], lutas: [["resumo", "9e1", 0], ["resumo", "9e2", 1], ["limiteCel", "9f1", 0], ["limiteCel", "9f2", 1], ["resumo", "9e4", 1], ["absoluta", "*", 2], ["limiteCel", "9f4", 1]], chefe: { nome: "Torrinha dos Totais", bicho: "torre", rodadas: [["resumo", "9e3"], ["limiteCel", "9f3"], ["resumo", "9e5"]] } },
      { nome: "Praça das Turmas", parte: "Somar com critério", reg: 2, lugar: 0, novos: ["mediaSe", "unico"], bichos: ["meio", "repeteco", "gosma"], lutas: [["mediaSe", "9g1", 0], ["mediaSe", "9g2", 1], ["unico", "9h1", 0], ["unico", "9h2", 1], ["mediaSe", "9g4", 1], ["escolheSe", "*", 2], ["unico", "9h5", 1]], chefe: { nome: "Repeteco das Cidades", bicho: "repeteco", rodadas: [["mediaSe", "9g3"], ["unico", "9h3"], ["mediaSe", "9g5"], ["unico", "9h4"]] } },
      { nome: "Ateliê da Tinta Viva", parte: "Deixar a regra pintar", reg: 3, lugar: 7, novos: ["realce", "barras"], bichos: ["gosma", "risquinho", "fantasma"], lutas: [["realce", "9i1", 0], ["realce", "9i2", 1], ["barras", "9j1", 0], ["barras", "9j2", 1], ["realce", "9i4", 1], ["limite", "*", 2], ["barras", "9j4", 1]], chefe: { nome: "Gosma da Cor Parada", bicho: "gosma", rodadas: [["realce", "9i3"], ["barras", "9j3"], ["realce", "9i5"], ["barras", "9j5"], ["realce", "9i7"]] } },
      { nome: "O Grande Resumo", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["oca", "bruxa", "torre", "ogro"], semNome: true, lutas: [["contaSe", "*", 2], ["limiteCel", "*", 2], ["seConta", "*", 2], ["mediaSe", "*", 2], ["realce", "*", 2]], chefe: { nome: "Ogro do Total Geral", bicho: "ogro", rodadas: [["somaSe", "*"], ["contaSinal", "*"], ["resumo", "*"], ["unico", "*"], ["barras", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
