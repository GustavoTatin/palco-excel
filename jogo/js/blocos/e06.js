/* Bloco 6 · E06 Referências relativas, absolutas e mistas. A resposta certa é o que o caminho ideal produz no motor, e a conferência lê também a fórmula. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, lista, nomes, um1, pede, veja, GENTE, FEIRA, LOJA, MES, em, poe, todas, ALCA, nu, tres, folha, marca, registra, escreve } = CA1.KIT;
  const leva = (fx, nome) => ({ leva: fx, nome: nome || "Arrastar até " + fx.split(":")[1] }), dias = ["SEG", "TER", "QUA", "QUI"], FIO = "Ctrl+Colchete", FECHA = "Ctrl+Menos";
  const outra = (def, nome, cab, L, x) => { const d = lista(null, cab, L); def.abas.push(Object.assign({ nome, cel: d.cel, tom: d.tom }, x)); return def; }, chama = (def, n) => { def.abas[0].nome = n; return def; };
  const ids = (c, a, b) => { const L = []; for (let i = a; i <= b; i++) L.push(c + i); return L; };

  /* quadro de 3 por 3: borda em cima (linha 2) e à esquerda (coluna B), miolo C3:E5 */
  const quadro = (r, cima, lado, x) => { const cel = {}, tom = {}; ["C", "D", "E"].forEach((c, i) => { cel[c + 2] = cima[i]; tom[c + 2] = "cab"; }); [3, 4, 5].forEach((l, i) => { cel["B" + l] = lado[i]; tom["B" + l] = "cheia"; ["C", "D", "E"].forEach((c) => { tom[c + l] = "destino"; }); }); return Object.assign({ abas: [{ nome: "Planilha1", cel, tom }], cursor: "C3", selecao: "C3:E5", lerF: true }, x); };

  registra({
    relativa(r, f) {
      if (f.saldo) { const s = ent(r, 100, 400), def = folha(r, ["DIA", "MOVE", "SALDO"], [["início", "", s]].concat(dias.slice(0, 3).map((d) => [d, um(r, [-1, 1]) * ent(r, 10, 60), ""])), "D4"); marca(def, ids("D", 4, 6)); return escreve(r, def, "=D3+C4", ["=D3+C3", "=C3+C4"], { alca: 1 }); }
      if (f.fora) { const v = ent(r, 5, 40), def = folha(r, ["VALOR", "DOBRO"], [[v, "=B3*2"]], "C3"); return veja(def, ["Ctrl+C", em("A3"), "Ctrl+V"], mistura(r, ["#REF!", String(v * 2), "0"]), "#REF!", { fica: ["A3", "#REF!"] }); }
      const a = um(r, [50, 100, 200]), p = um(r, [5, 10, 20]), m = um(r, [0, 1, 2]), def = folha(r, ["LOJA", MES[m], MES[m + 1], MES[m + 2], MES[m + 3]], [[um(r, LOJA), a, "", "", ""]], "D3"), T = { P: p };
      if (f.forma === "escolha") { def.abas[0].cel.D3 = "=C3+" + p; const c = um(r, ["E", "F"]), viz = c === "E" ? "D" : "E", certa = "=" + viz + "3+" + p; return veja(def, [leva("D3:F3")], mistura(r, [certa, "=C3+" + p, "=C" + (c === "E" ? 4 : 5) + "+" + p]), certa, { cols: 6, formula: [c + "3", certa], troca: { P: p, X: c + "3" } }); }
      marca(def, ["D3", "E3", "F3"]); return pede(def, [poe("=C3+" + p), leva("D3:F3")], { cols: 6, baralho: mistura(r, [poe("=C3+" + p), poe("=C2+" + p), poe(a + p), leva("D3:F3")]), troca: T });
    },
    doisLados(r, f) {
      const X = () => [ent(r, 1, 6), ent(r, 1, 6), ent(r, 1, 6)], def = quadro(r, X(), X());
      if (f.vezes) { const n = um(r, [2, 3, 5]), d2 = folha(r, ["DIA", "ANA", "BIA", "CAIO"], dias.map((d, i) => [d].concat(i ? ["", "", ""] : [ent(r, 1, 9), ent(r, 1, 9), ent(r, 1, 9)])), "C4", { selecao: "C4:E6" }); ["C", "D", "E"].forEach((c) => marca(d2, ids(c, 4, 6))); return escreve(r, d2, "=C3*" + n, ["=B4*" + n, "=C4*" + n, "=B3*" + n], { todas: 1, x: { troca: { N: n } } }); }
      if (f.forma === "escolha") { const A = def.abas[0].cel; if (f.chega) { const c = um(r, [["D4", "=C4+D3"], ["E5", "=D5+E4"], ["D5", "=C5+D4"]]); return veja(def, [todas("=B3+C2")], mistura(r, [c[1], "=B3+C2", c[1].slice(1).split("+").reverse().map((q) => q[0] + (+q[1] + 1)).join("+").replace(/^/, "=")]), c[1], { formula: c, troca: { X: c[0] } }); } const v = A.B3 + A.C2 + A.D2; return veja(def, [todas("=B3+C2")], tres(r, String(v), [A.B3 + A.D2, A.C2 + A.D2, A.B3 + A.C2]), String(v), { fica: ["D3", v] }); }
      return escreve(r, def, "=B3+C2", ["=B3+C3", "=B2+C2", poe("=B3+C2")], { todas: 1 });
    },
    absoluta(r, f) {
      if (f.parte) { const V = [ent(r, 2, 9) * 10, ent(r, 2, 9) * 10, ent(r, 2, 9) * 10], def = folha(r, ["LOJA", "VENDEU", "PARTE"], nomes(r, 3, LOJA).map((g, i) => [g, V[i], ""]).concat([["TOTAL", "=SUM(C3:C5)", ""]]), "D3"); marca(def, ids("D", 3, 5)); def.abas[0].nf = { "D3:D6": "0%" }; return escreve(r, def, "=C3/$C$6", ["=C3/C6", "=$C$3/C6"], { alca: 1 }); }
      const t = um(r, [2, 3, 5, 10]), N = nomes(r, 3, GENTE), V = N.map(() => ent(r, 4, 40)), def = folha(r, ["NOME", "HORAS", "GANHA", "", "VALOR"], N.map((n, i) => [n, V[i], "", "", i ? "" : t]), "D3"); ["E2", "E3", "E4", "E5", "F4", "F5"].forEach((id) => { delete def.abas[0].tom[id]; delete def.abas[0].cel[id]; }); marca(def, ids("D", 3, 5));
      if (f.forma === "escolha") { const cel = def.abas[0].cel; if (f.chega) { cel.D3 = "=C3*$F$3"; const l = ent(r, 4, 5); return veja(def, [ALCA], mistura(r, ["=C" + l + "*$F$3", "=C" + l + "*$F$" + l, "=C3*$F$3"]), "=C" + l + "*$F$3", { cols: 6, formula: ["D" + l, "=C" + l + "*$F$3"], troca: { X: "D" + l } }); } cel.D3 = "=C3*F3"; const i = ent(r, 1, 2); return veja(def, [ALCA], tres(r, "0", [V[i] * t, V[0] * t]), "0", { cols: 6, fica: ["D" + (3 + i), 0], troca: { X: N[i] } }); }
      return escreve(r, def, "=C3*$F$3", ["=C3*F3", "=$C$3*F3"], { alca: 1, x: { cols: 6 } });
    },
    giraF4(r, f) {
      const v = ent(r, 5, 60), G = nomes(r, 2, FEIRA), def = folha(r, ["ITEM", "PREÇO", "CÓPIA"], [[G[0], v, "=C3"], [G[1], ent(r, 5, 60), ""]], "D3"), F4 = ["=C3", "=$C$3", "=C$3", "=$C3"], T = { V: v };
      if (f.forma === "escolha") {
        if (f.conta) { const n = ent(r, 1, 3), t = (k) => k + (k > 1 ? " vezes" : " vez"); return veja(def, ["F2"].concat(Array(n).fill("F4"), "Enter"), [t(1), t(2), t(3)], t(n), { formula: ["D3", F4[n]], troca: { X: F4[n] } }); }
        if (f.fechada) return veja(def, [em("D4")], mistura(r, ["Repete a última ação", "Põe os cifrões", "Apaga a fórmula"]), "Repete a última ação");
        const n = ent(r, 1, 3); def.abas[0].cel.D3 = F4[n]; return veja(def, [em("D3")], mistura(r, ["Só a coluna C", "Só a linha 3", "A coluna e a linha"]), ["", "A coluna e a linha", "Só a linha 3", "Só a coluna C"][n], { formula: ["D3", F4[n]], troca: { X: F4[n] } });
      }
      const n = f.n || 1; return pede(def, ["F2"].concat(Array(n).fill("F4"), "Enter"), { baralho: mistura(r, ["F2", "F4", "Enter", "Escape"]), troca: T });
    },
    mista(r, f) {
      if (f.desconto) { const D = mistura(r, [.1, .2, .25, .5]).slice(0, 3).sort(), P = [ent(r, 2, 9) * 20, ent(r, 2, 9) * 20, ent(r, 2, 9) * 20], def = quadro(r, D, P); def.abas[0].cel.B2 = "PREÇO"; def.abas[0].tom.B2 = "cab"; def.abas[0].nf = { "C2:E2": "0%" }; return escreve(r, def, "=$B3*(1-C$2)", ["=$B$3*(1-C$2)", "=B3*(1-C2)", "=B$3*(1-$C2)"], { todas: 1 }); }
      const Q = um(r, [[1, 2, 3], [2, 5, 10], [3, 6, 12]]), P = [ent(r, 2, 5), ent(r, 6, 9), ent(r, 10, 15)], def = quadro(r, Q, P); def.abas[0].cel.B2 = "PREÇO"; def.abas[0].tom.B2 = "cab";
      if (f.forma === "escolha") { if (f.quem) { const l = r() < .5; return veja(def, [todas("=$B3*C$2")], mistura(r, l ? ["$B3", "B$3", "$B$3"] : ["C$2", "$C2", "$C$2"]), l ? "$B3" : "C$2", { formula: ["C3", "=$B3*C$2"], troca: { X: l ? "do PREÇO" : "da quantidade", M: l ? "O PREÇO está na coluna B: pode descer, mas não pode sair dela" : "A quantidade está na linha 2: pode ir para o lado, mas não pode sair dela" } }); } const c = um(r, ["D", "E"]), l = ent(r, 4, 5), certa = "=$B" + l + "*" + c + "$2"; return veja(def, [todas("=$B3*C$2")], mistura(r, [certa, "=$B3*C$2", "=" + (c === "D" ? "C" : "D") + l + "*" + c + (l - 1)]), certa, { formula: [c + l, certa], troca: { X: c + l } }); }
      return escreve(r, def, "=$B3*C$2", ["=B3*C2", "=B$3*$C2", "=$B$3*$C$2"], { todas: 1 });
    },
    outraAba(r, f) {
      const G = nomes(r, 3, FEIRA), Q = G.map(() => ent(r, 2, 9)), P = G.map(() => ent(r, 3, 20));
      if (f.duas) { const L = nomes(r, 3, LOJA), def = chama(folha(r, ["LOJA", "ANO"], L.map((g) => [g, ""]), "C3"), "ANO"); marca(def, ids("C", 3, 5)); ["VERÃO", "INVERNO"].forEach((n) => outra(def, n, ["LOJA", "VENDEU"], L.map((g) => [g, ent(r, 10, 90)]))); return escreve(r, def, "=VERÃO!C3+INVERNO!C3", ["=VERÃO!C3*2", "=INVERNO!C3"], { alca: 1 }); }
      const def = chama(folha(r, ["ITEM", "QTD", "TOTAL"], G.map((g, i) => [g, Q[i], ""]), "D3"), "PEDIDO"); outra(def, "TABELA", ["ITEM", "PREÇO"], G.map((g, i) => [g, P[i]]));
      if (f.forma === "escolha") { if (f.le) { def.abas[0].cel.D3 = "=C3*TABELA!C3"; return veja(def, [em("D3")], mistura(r, ["C3 da aba TABELA", "C3 desta aba", "A coluna TABELA"]), "C3 da aba TABELA", { formula: ["D3", "=C3*TABELA!C3"] }); } def.abas[0].cel.D3 = "=C3*TABELA!C3"; const n = P[0] + ent(r, 1, 6), c = String(Q[0] * n); return veja(def, [{ vaiAba: "TABELA" }, poe(n, "C3"), { vaiAba: "PEDIDO" }], tres(r, c, [Q[0] * P[0], n]), c, { fica: ["D3", +c], troca: { X: G[0], P: P[0], N: n } }); }
      marca(def, ids("D", 3, 5)); return escreve(r, def, "=C3*TABELA!C3", ["=C3*C3", "=C3*" + P[0]], { alca: 1 });
    },
    soma3d(r, f) {
      const m = um(r, [0, 3]), M = MES.slice(m, m + 3), L = nomes(r, 2, LOJA), def = chama(folha(r, ["LOJA", "TOTAL"], f.tudo ? [["TODAS", ""]] : L.map((g) => [g, ""]), "C3"), "TOTAL"), V = M.map(() => [ent(r, 10, 60), ent(r, 10, 60)]), fx = M[0] + ":" + M[2]; marca(def, f.tudo ? ["C3"] : ["C3", "C4"]);
      M.forEach((n, i) => { if (f.forma === "escolha" && i === 2) outra(def, "AJUSTE", ["LOJA", "VENDEU"], [[L[0], 100], [L[1], 100]]); outra(def, n, ["LOJA", "VENDEU"], [[L[0], V[i][0]], [L[1], V[i][1]]]); });
      if (f.forma === "escolha") { const s = V[0][0] + V[1][0] + V[2][0], cel = def.abas[0].cel, A = def.abas; cel.C3 = "=SUM(" + fx + "!C3)"; if (f.fora) { A.push(A.splice(3, 1)[0]); return veja(def, [{ vaiAba: "AJUSTE" }, { vaiAba: "TOTAL" }], tres(r, String(s), [s + 100, 100]), String(s), { fica: ["C3", s], troca: { F: fx } }); } A.push(A.splice(3, 1)[0]); return veja(def, [{ vaiAba: "AJUSTE" }, { moveAba: 2 }, { vaiAba: "TOTAL" }], tres(r, String(s + 100), [s, 100]), String(s + 100), { fica: ["C3", s + 100], troca: { A: M[0], B: M[1], S: s } }); }
      if (f.tudo) return escreve(r, def, "=SOMA(" + fx + "!C3:C4)", ["=SOMA(" + fx + "!C3)", "=SOMA(" + M[0] + "!C3:C4)", "=" + M[0] + "!C3+" + M[2] + "!C4"]);
      return escreve(r, def, "=SOMA(" + fx + "!C3)", ["=SOMA(" + M[0] + "!C3:C4)", "=" + M[0] + "!C3+" + M[2] + "!C3"], { alca: 1 });
    },
    nomeia(r, f) {
      const G = nomes(r, 3, FEIRA), V = G.map(() => ent(r, 10, 90));
      if (f.da || f.erro) { const def = folha(r, ["ITEM", "VENDEU"], G.map((g, i) => [g, V[i]]).concat([["TOTAL", ""]]), "C6"); if (f.erro) { def.nomes = { VENDAS: "Planilha1!$C$3:$C$5" }; return veja(def, [poe("=SOMA(VENDA)")], mistura(r, ["#NOME?", String(V[0] + V[1] + V[2]), "0"]), "#NOME?", { fica: ["C6", "#NOME?"] }); } def.cursor = "B2"; const q = em("C3:C5"), n = { nomeia: "VENDAS" }; return pede(def, [q, n], { baralho: mistura(r, [q, em("C2:C6"), n, poe("VENDAS")]) }); }
      if (f.forma === "escolha") { const [a, b, c] = um(r, [["META_ANO", "META ANO", "2027META"], ["TAXA_FIXA", "TAXA FIXA", "10TAXA"], ["PRECO_KG", "PRECO KG", "1KG"]]), def = folha(r, ["ITEM", "VALOR"], [[G[0], V[0]]], "C3"); return veja(def, [{ nomeia: a }], mistura(r, [a, b, c]), a, { nomeRuim: [b, c] }); }
      const t = um(r, [.05, .1, .2]), def = folha(r, ["ITEM", "PREÇO", "IMPOSTO", "", "TAXA"], G.map((g, i) => [g, V[i] * 10, "", "", i ? "" : t]), "D3", { nomes: { TAXA: "Planilha1!$F$3" } }); ["E2", "E3", "E4", "E5", "F4", "F5"].forEach((id) => { delete def.abas[0].tom[id]; delete def.abas[0].cel[id]; }); marca(def, ids("D", 3, 5)); def.abas[0].nf = { F3: "0%" }; return escreve(r, def, "=C3*TAXA", ['=C3*"TAXA"', "=C3*F3"], { alca: 1, x: { cols: 6 } });
    },
    vinculo(r, f) {
      const [q, arq] = um(r, [["Dólar", "BANCO"], ["Café", "FEIRA"], ["Ferro", "FORJA"]]), v = ent(r, 5, 30), k = ent(r, 2, 9), nome = "[" + arq + ".xlsx]Plan1", T = { X: q, A: arq, V: v };
      const def = chama(folha(r, f.total ? ["ITEM", "QTD", "TOTAL"] : ["ITEM", "PREÇO"], [f.total ? [q, k, ""] : [q, ""]], f.total ? "D3" : "C3"), "PEDIDO"), ref = "='" + nome + "'!$B$1"; def.abas.push({ nome, cel: { A1: q, B1: v }, tom: { A1: "cheia", B1: "cheia" } });
      if (f.forma === "escolha") { def.abas[0].cel.C3 = f.valor ? v : ref; if (f.le) return veja(def, [em("C3")], mistura(r, ["O nome do arquivo", "O nome da aba", "A célula travada"]), "O nome do arquivo", { formula: ["C3", ref], troca: Object.assign(T, { F: ref }) }); const n = v + ent(r, 1, 9), c = String(f.valor ? v : n); return veja(def, [{ vaiAba: nome }, poe(n, "B1"), { vaiAba: "PEDIDO" }], tres(r, c, [f.valor ? n : v, v + n]), c, { fica: ["C3", +c], troca: Object.assign(T, { N: n }) }); }
      if (f.total) { marca(def, ["D3"]); return escreve(r, def, "=C3*'" + nome + "'!$B$1", ["=C3*B1", "=C3*" + v, "='" + nome + "'!$B$1"], { x: { troca: T } }); }
      marca(def, ["C3"]); def.aba = 1; def.abas[0].cursor = "C3"; def.cursor = "B1"; const L = [{ vaiAba: "PEDIDO", nome: "Ir para o PEDIDO" }, { cola: "vinculo" }]; return pede(def, ["Ctrl+C"].concat(L), { baralho: mistura(r, ["Ctrl+C", { cola: "valores" }].concat(L)), troca: T });
    },
    seguirFio(r, f) {
      const G = nomes(r, 3, FEIRA), Q = G.map(() => ent(r, 2, 9)), P = G.map(() => ent(r, 3, 15)), k = ent(r, 0, 2), l = 3 + k, def = folha(r, ["ITEM", "QTD", "PREÇO", "SOMA"], G.map((g, i) => [g, Q[i], P[i], "=C" + (3 + i) + "*D" + (3 + i)]).concat([["TOTAL", "", "", "=SUM(E3:E5)"]]), "E6"), cel = def.abas[0].cel;
      if (f.forma === "escolha") { if (f.dado) { def.cursor = "C" + l; return veja(def, [em("C" + l)], mistura(r, ["Nada: aqui não há fórmula", "Vai para o TOTAL", "Apaga o número"]), "Nada: aqui não há fórmula", { troca: { X: G[k] } }); } if (f.total) return veja(def, [FIO], mistura(r, ["E3 a E5", "C3 a D5", "B6"]), "E3 a E5", { formula: ["E6", "=SOMA(E3:E5)"] }); def.cursor = "E" + l; return veja(def, [FIO], mistura(r, ["C" + l + " e D" + l, "E3 a E5", "B" + l]), "C" + l + " e D" + l, { formula: ["E" + l, "=C" + l + "*D" + l], troca: { X: "E" + l } }); }
      if (f.ir) { def.cursor = "E" + l; return pede(def, [FIO], { areas: true, baralho: mistura(r, [FIO, "F2", "Ctrl+T", "Ctrl+Home"]), troca: { X: "E" + l } }); }
      cel["C" + l] = Q[k] * 10; const z = (k + 1) % 3; return escreve(r, def, Q[k], [poe(Q[k] * P[k], "E" + l), poe(Q.reduce((s, q, i) => s + q * P[i], 0), "E6"), poe(Q[k], "C" + (3 + z))], { no: "C" + l, x: { troca: { X: G[k], N: Q[k], M: Q[k] * 10 } } });
    },
    recortar(r, f) {
      const G = nomes(r, 2, FEIRA), Q = G.map(() => ent(r, 2, 9)), P = G.map(() => ent(r, 3, 15));
      if (f.velho) { const N = P.map((p) => p + ent(r, 1, 5)), def = folha(r, ["ITEM", "QTD", "VELHO", "TOTAL", "NOVO"], G.map((g, i) => [g, Q[i], P[i], "=C" + (3 + i) + "*D" + (3 + i), N[i]]), "E3"), q = { faixa: "D:D", nome: "Selecionar a coluna D" }; const certa = poe("=C3*F3"); return pede(def, [certa, ALCA, q, FECHA], { cols: 6, baralho: mistura(r, [certa, ALCA, q, FECHA]) }); }
      const def = folha(r, ["ITEM", "QTD", "PREÇO", "TOTAL"], [[G[0], Q[0], P[0], "=C3*D3"]], "D3"); if (f.forma === "escolha") { if (f.exclui) { def.cursor = "D2"; return veja(def, [{ faixa: "D:D" }, FECHA], mistura(r, ["#REF!", String(Q[0] * P[0]), "0"]), "#REF!", { fica: ["D3", "#REF!"] }); } return veja(def, ["Ctrl+X", em("D6"), "Ctrl+V"], mistura(r, ["=C3*D6", "=C3*D3", "=C6*D6"]), "=C3*D6", { formula: ["E3", "=C3*D6"], fica: ["E3", Q[0] * P[0]] }); }
      const t = um(r, [.05, .1, .2]), d2 = folha(r, ["ITEM", "PREÇO", "IMPOSTO", "TAXA"], G.map((g, i) => [g, P[i] * 10, "=C" + (3 + i) + "*$E$3", i ? "" : t]), "E3"); delete d2.abas[0].tom.E4; delete d2.abas[0].cel.E4; d2.abas[0].nf = { E3: "0%" }; marca(d2, ["C6"]); const q = em("C6", "Clicar em C6"); return pede(d2, ["Ctrl+X", q, "Ctrl+V"], { baralho: mistura(r, ["Ctrl+X", "Ctrl+C", q, "Ctrl+V"]) });
    }
  });

  CA1.BLOCOS.push({
    id: "E06", encontro: 6, nome: "Travar e soltar endereços", titulo: "Muralha dos Cadeados",
    comandos: {
      relativa: { nome: "O endereço que anda", licao: "e06-relativa", teclas: "Arrastar a alça", golpe: ["Passo", "corte", "Alça"], bicho: "repeteco", vilao: "Repeteco Andarilho", outros: [["risquinho", "Risquinho do Saldo"]],
        faz: "Usa a mesma conta em cada linha ou coluna, sempre olhando a vizinha.", onde: "Extrato e saldo de cada dia.", dica: "O endereço diz a posição vista daqui: a de cima, a da esquerda. Qual você quer?", porque: "Sem $, o endereço anda junto com a fórmula. Uma coluna para o lado, C3 vira D3." },
      doisLados: { nome: "Olhar para o lado e para cima", licao: "e06-dois-lados", teclas: "=B3+C2, Ctrl + Enter", golpe: ["Quadro", "chuva", "Ctrl + Enter"], bicho: "meio", vilao: "Meio-a-Meio dos Vizinhos", outros: [["torre", "Torrinha do Quadro"]],
        faz: "Preenche um quadro inteiro com uma fórmula que anda para os dois lados.", onde: "Quadro de metas que cresce por mês e por loja.", dica: "Escreva para C3, a primeira do bloco. Quem está à esquerda dela, e quem está em cima?", porque: "A mesma fórmula anda para o lado e para baixo ao mesmo tempo. Ela nunca pode olhar para a própria célula." },
      absoluta: { nome: "Travar uma célula com $", licao: "e06-absoluta", teclas: "$F$3", golpe: ["Cadeado", "raio", "$F$3"], bicho: "fantasma", vilao: "Fantasma da Taxa Fujona", outros: [["ogro", "Ogro do Zero"]],
        faz: "Prende uma célula para a fórmula descer sem perder ela.", onde: "Taxa, cotação ou total que fica em um lugar só.", dica: "A fórmula vai descer. Que célula precisa ficar parada?", porque: "$F$3 não anda. Sem o $, a linha de baixo olha para F4, que está vazia." },
      giraF4: { nome: "Girar o cadeado com F4", licao: "e06-f4", teclas: "F2, F4, Enter", golpe: ["Giro", "corte", "F4"], bicho: "guarda", vilao: "Guarda do Cadeado", outros: [["placa", "Placa do Cifrão"]],
        faz: "Põe e tira o $ sem digitar.", onde: "Fórmula pronta que esqueceu o cadeado.", dica: "Abra a fórmula antes. Cada F4 muda o cadeado: tudo, só a linha, só a coluna, solto.", porque: "1 vez trava tudo, 2 vezes só a linha, 3 vezes só a coluna, 4 vezes solta. O $ trava o que vem logo depois dele." },
      mista: { nome: "Tabuada com uma fórmula só", licao: "e06-mista", teclas: "=$B3*C$2, Ctrl + Enter", golpe: ["Tabuada", "chuva", "$B3*C$2"], bicho: "torre", vilao: "Torrinha da Tabuada", outros: [["centolinha", "Centolinha dos Cruzamentos"]],
        faz: "Cruza uma coluna com uma linha com uma fórmula só.", onde: "Preço por quantidade, prazo ou desconto.", dica: "Quem está na coluna B não pode sair dela. Quem está na linha 2 não pode sair dela.", porque: "Quem está na coluna prende a letra: $B3. Quem está na linha prende o número: C$2." },
      outraAba: { nome: "Usar dados de outra aba", licao: "e06-outra-aba", teclas: "=TABELA!C3", golpe: ["Ponte", "raio", "TABELA!C3"], bicho: "bruxa", vilao: "Bruxa da Outra Aba", outros: [["senta", "Senta-em-Cima da Tabela"]],
        faz: "Busca o número na outra aba e acompanha quando ele muda lá.", onde: "Pedido que usa a tabela de preços.", dica: "O PREÇO não está aqui. Em que aba ele está, e em que célula?", porque: "TABELA!C3 é a célula C3 da aba TABELA. Sem o nome da aba, a fórmula olha para esta aqui." },
      soma3d: { nome: "Somar várias abas de uma vez", licao: "e06-soma-3d", teclas: "=SOMA(JAN:MAR!C3)", golpe: ["Camadas", "chuva", "JAN:MAR!C3"], bicho: "centolinha", vilao: "Centolinha das Abas", outros: [["repeteco", "Repeteco dos Meses"]],
        faz: "Soma a mesma célula de todas as abas entre duas pontas.", onde: "Uma aba por mês e o total do ano.", dica: "Da primeira aba até a última: que sinal quer dizer até?", porque: "JAN:MAR pega todas as abas que estão entre JAN e MAR, com as duas pontas." },
      nomeia: { nome: "Dar nome a uma célula", licao: "e06-nome", teclas: "Caixa de Nome, TAXA, Enter", golpe: ["Batismo", "raio", "TAXA"], bicho: "trocaletra", vilao: "Trocaletra Sem Nome", outros: [["fantasma", "Fantasma Anônimo"]],
        faz: "Troca $F$3 por um nome que qualquer um entende.", onde: "Taxa e meta usadas em muitas fórmulas.", dica: "O nome entra na fórmula sem aspas, escrito igual.", porque: "O nome já vem com cadeado e não anda. Entre aspas ele vira só um texto. Escrito errado, dá #NOME?." },
      vinculo: { nome: "Ligar a outro arquivo", licao: "e06-vinculo", teclas: "Ctrl + C, Colar Vínculo", golpe: ["Corrente", "raio", "Colar Vínculo"], bicho: "gosma", vilao: "Gosma do Outro Arquivo", outros: [["bruxa", "Bruxa dos Colchetes"]],
        faz: "Traz o número de outro arquivo e continua ligado a ele.", onde: "Tabela de preços que é de outro setor.", dica: "Colar Valores traz o número de hoje. O que traz a ligação?", porque: "Colar Vínculo escreve uma fórmula que olha para o outro arquivo. Entre colchetes fica o nome dele." },
      seguirFio: { nome: "Seguir o fio até o dado", licao: "e06-seguir-fio", teclas: "Ctrl + [", golpe: ["Fio", "corte", "Ctrl + ["], bicho: "placa", vilao: "Placa do Caminho Errado", outros: [["gosma", "Gosma do Dado Errado"]],
        faz: "Leva da fórmula até as células que alimentam ela.", onde: "Total errado que só soma outras fórmulas.", dica: "O TOTAL só soma. O erro está no número que alguém digitou.", porque: "Ctrl + [ vai às células que a fórmula usa. Conserte o dado digitado, e as fórmulas se refazem sozinhas." },
      recortar: { nome: "Mudar de lugar sem quebrar", licao: "e06-recortar", teclas: "Ctrl + X, Ctrl + V", golpe: ["Mudança", "corte", "Ctrl + X"], bicho: "oca", vilao: "Boca Oca do #REF!", outros: [["guarda", "Guarda da Coluna Velha"]],
        faz: "Muda a célula de lugar e leva as fórmulas junto.", onde: "Arrumar a planilha que já está em uso.", dica: "Copiar deixa a ligação no lugar antigo. O que leva a ligação junto?", porque: "Recortar leva a ligação junto. Excluir a célula corta a ligação, e a fórmula vira #REF!." }
    },
    situacoes: {
      relativa: [
        { id: "6a1", tipo: "relativa", forma: "fazer", cfg: { saldo: 1 }, cena: ["O saldo de cada dia é o de cima mais o movimento do dia."], pergunta: "Calcule os três saldos com uma fórmula só." },
        { id: "6a2", tipo: "relativa", forma: "escolha", cfg: {}, cena: ["Em D3 está =C3+{P}. Ela vai ser arrastada para a direita."], pergunta: "Que conta chega em {X}?" },
        { id: "6a3", tipo: "relativa", forma: "fazer", cfg: {}, cena: ["Cada mês é o anterior mais {P}."], pergunta: "Preencha os três meses que faltam.", dica: "Escreva o primeiro mês olhando para o da esquerda, e leve para o lado." },
        { id: "6a4", tipo: "relativa", forma: "escolha", cfg: { fora: 1 }, cena: ["C3 tem =B3*2. Alguém vai copiar C3 e colar em A3."], pergunta: "O que aparece em A3?", dica: "A fórmula olha uma coluna para a esquerda. O que existe à esquerda da coluna A?", porque: "O endereço andou para fora da planilha. Quando não existe célula ali, aparece #REF!." },
        { id: "6a5", forma: "situacao", roteiro: "e06-sit-extrato" }
      ],
      doisLados: [
        { id: "6b1", tipo: "doisLados", forma: "fazer", cfg: {}, cena: ["Cada célula é a da esquerda mais a de cima. O quadro já está selecionado."], pergunta: "Preencha o quadro inteiro." },
        { id: "6b2", tipo: "doisLados", forma: "escolha", cfg: {}, cena: ["O quadro vai receber =B3+C2 com Ctrl + Enter."], pergunta: "Quanto dá em D3?", dica: "Primeiro calcule C3. Depois D3 usa C3 e D2." },
        { id: "6b3", tipo: "doisLados", forma: "escolha", cfg: { chega: 1 }, cena: ["O quadro vai receber =B3+C2 com Ctrl + Enter."], pergunta: "Que conta chega em {X}?" },
        { id: "6b4", tipo: "doisLados", forma: "fazer", cfg: { vezes: 1 }, cena: ["Cada dia é o de cima vezes {N}, em cada coluna. O bloco já está selecionado."], pergunta: "Preencha o bloco inteiro.", dica: "Escreva para C4. Quem está logo em cima dela?" }
      ],
      absoluta: [
        { id: "6c1", tipo: "absoluta", forma: "fazer", cfg: {}, cena: ["O VALOR da hora está em um lugar só, F3."], pergunta: "Calcule quanto cada um ganha." },
        { id: "6c2", tipo: "absoluta", forma: "escolha", cfg: {}, cena: ["Em D3 está =C3*F3, sem cadeado. Ela vai descer."], pergunta: "Quanto vai dar em {X}?" },
        { id: "6c3", tipo: "absoluta", forma: "escolha", cfg: { chega: 1 }, cena: ["Em D3 está =C3*$F$3. Ela vai descer."], pergunta: "Que conta chega em {X}?" },
        { id: "6c4", tipo: "absoluta", forma: "fazer", cfg: { parte: 1 }, cena: ["A PARTE é o que a loja vendeu dividido pelo TOTAL."], pergunta: "Calcule a parte de cada loja.", dica: "O TOTAL é um só. O que acontece com ele quando a fórmula desce?", porque: "O TOTAL está só em C6. Sem o $, a segunda loja divide por C7, que está vazia, e dá erro." },
        { id: "6c5", forma: "situacao", roteiro: "e06-sit-orcamento" }
      ],
      giraF4: [
        { id: "6d1", tipo: "giraF4", forma: "fazer", cfg: {}, cena: ["D3 olha para C3, e o endereço está solto."], pergunta: "Trave tudo: a coluna e a linha." },
        { id: "6d2", tipo: "giraF4", forma: "escolha", cfg: { conta: 1 }, cena: ["A fórmula está aberta em =C3. Ela precisa virar {X}."], pergunta: "Quantas vezes apertar F4?" },
        { id: "6d3", tipo: "giraF4", forma: "fazer", cfg: { n: 2 }, cena: ["D3 olha para C3, e o endereço está solto."], pergunta: "Trave só a linha: C$3." },
        { id: "6d4", tipo: "giraF4", forma: "escolha", cfg: {}, cena: ["A fórmula é {X}."], pergunta: "O que está travado?", dica: "O $ trava o que vem logo depois dele: a letra ou o número." },
        { id: "6d5", tipo: "giraF4", forma: "escolha", cfg: { fechada: 1 }, cena: ["D3 está só selecionada, com a fórmula fechada. Alguém aperta F4."], pergunta: "O que o F4 faz?", dica: "Você já usou F4 fora da fórmula, para pintar outra linha.", porque: "Com a fórmula fechada, F4 repete a última ação. Para pôr cifrão, abra antes com F2." }
      ],
      mista: [
        { id: "6e1", tipo: "mista", forma: "fazer", cfg: {}, cena: ["Os preços estão na coluna B, e as quantidades, na linha 2."], pergunta: "Preencha a tabela inteira com uma fórmula." },
        { id: "6e2", tipo: "mista", forma: "escolha", cfg: { quem: 1 }, cena: ["{M}."], pergunta: "Como fica o endereço {X}?" },
        { id: "6e3", tipo: "mista", forma: "escolha", cfg: {}, cena: ["A tabela vai receber =$B3*C$2 com Ctrl + Enter."], pergunta: "Que conta chega em {X}?" },
        { id: "6e4", tipo: "mista", forma: "fazer", cfg: { desconto: 1 }, cena: ["Cada preço da coluna B, com cada desconto da linha 2."], pergunta: "Preencha a tabela de preços com desconto." },
        { id: "6e5", forma: "situacao", roteiro: "e06-sit-juros" }
      ],
      outraAba: [
        { id: "6f1", tipo: "outraAba", forma: "fazer", cfg: {}, cena: ["O PREÇO está na aba TABELA, na mesma ordem."], pergunta: "Calcule o TOTAL de cada item." },
        { id: "6f2", tipo: "outraAba", forma: "escolha", cfg: {}, cena: ["O TOTAL de {X} usa TABELA!C3. Lá, o preço vai de {P} para {N}."], pergunta: "Quanto o TOTAL mostra depois?" },
        { id: "6f3", tipo: "outraAba", forma: "escolha", cfg: { le: 1 }, cena: ["Na fórmula de D3 está escrito TABELA!C3."], pergunta: "Que célula é essa?" },
        { id: "6f4", tipo: "outraAba", forma: "fazer", cfg: { duas: 1 }, cena: ["As abas VERÃO e INVERNO têm as mesmas lojas, nos mesmos lugares."], pergunta: "Calcule o ANO de cada loja.", dica: "O ANO junta as duas abas, na mesma célula." }
      ],
      soma3d: [
        { id: "6g1", tipo: "soma3d", forma: "fazer", cfg: {}, cena: ["São três abas iguais, uma por mês."], pergunta: "Some os três meses de cada loja." },
        { id: "6g2", tipo: "soma3d", forma: "escolha", cfg: {}, cena: ["A soma vai de {A} até a última aba e dá {S}. Alguém arrasta AJUSTE, que vale 100, para depois de {A}."], pergunta: "Quanto dá a soma agora?", dica: "Ela soma toda aba que estiver entre as pontas." },
        { id: "6g3", tipo: "soma3d", forma: "escolha", cfg: { fora: 1 }, cena: ["O TOTAL é =SOMA({F}!C3). A aba AJUSTE vem depois da última."], pergunta: "Quanto dá o TOTAL de C3?", dica: "Veja as abas. A AJUSTE está entre as pontas?" },
        { id: "6g4", tipo: "soma3d", forma: "fazer", cfg: { tudo: 1 }, cena: ["Cada aba tem duas lojas, em C3 e C4."], pergunta: "Some tudo: as três abas e as duas lojas.", dica: "Junte as duas ideias: de uma aba até a outra, e de C3 até C4." },
        { id: "6g5", forma: "situacao", roteiro: "e06-sit-consolidar" }
      ],
      nomeia: [
        { id: "6h1", tipo: "nomeia", forma: "fazer", cfg: {}, cena: ["F3 já se chama TAXA."], pergunta: "Calcule o IMPOSTO usando o nome." },
        { id: "6h2", tipo: "nomeia", forma: "fazer", cfg: { da: 1 }, cena: ["As vendas vão entrar em muitas fórmulas."], pergunta: "Dê o nome VENDAS só aos três números.", dica: "Primeiro selecione o que vai ganhar o nome, sem o título e sem o total." },
        { id: "6h3", tipo: "nomeia", forma: "escolha", cfg: {}, cena: ["A célula C3 vai ganhar um nome."], pergunta: "Qual destes nomes o Excel aceita?", dica: "Nome não tem espaço, e não começa com número.", porque: "Nome não aceita espaço nem começa com número. No lugar do espaço, use o traço de baixo." },
        { id: "6h4", tipo: "nomeia", forma: "escolha", cfg: { erro: 1 }, cena: ["C3 a C5 se chamam VENDAS. No TOTAL vai entrar =SOMA(VENDA)."], pergunta: "O que aparece?", dica: "Compare o nome da fórmula com o nome da lista, letra por letra." },
        { id: "6h5", forma: "situacao", roteiro: "e06-sit-legivel" }
      ],
      vinculo: [
        { id: "6i1", tipo: "vinculo", forma: "fazer", cfg: {}, cena: ["Você está no arquivo {A}, e o preço de {X} está selecionado."], pergunta: "Leve o preço ao PEDIDO, de um jeito que se atualize." },
        { id: "6i2", tipo: "vinculo", forma: "escolha", cfg: {}, cena: ["O preço veio de {A} com Colar Vínculo. Lá, ele muda de {V} para {N}."], pergunta: "Quanto aparece no PEDIDO?" },
        { id: "6i3", tipo: "vinculo", forma: "escolha", cfg: { valor: 1 }, cena: ["O preço veio de {A} com Colar Valores. Lá, ele muda de {V} para {N}."], pergunta: "Quanto aparece no PEDIDO?" },
        { id: "6i4", tipo: "vinculo", forma: "escolha", cfg: { le: 1 }, cena: ["Em C3 está {F}"], pergunta: "O que está entre colchetes?" },
        { id: "6i5", tipo: "vinculo", forma: "fazer", cfg: { total: 1 }, cena: ["O preço de {X} está em B1 do arquivo {A}."], pergunta: "Calcule o TOTAL.", dica: "B1 sem o nome do arquivo é a B1 daqui." }
      ],
      seguirFio: [
        { id: "6j1", tipo: "seguirFio", forma: "fazer", cfg: { ir: 1 }, cena: ["{X} tem uma fórmula, e você quer ver de onde ela tira os números."], pergunta: "Vá até as células que ela usa." },
        { id: "6j2", tipo: "seguirFio", forma: "escolha", cfg: {}, cena: ["O cursor está em {X}. Entra Ctrl + [."], pergunta: "Que células ficam selecionadas?", dica: "Leia a fórmula na barra de cima." },
        { id: "6j3", tipo: "seguirFio", forma: "fazer", cfg: {}, cena: ["O TOTAL está alto demais. A nota diz {N} de {X}, e alguém digitou {M}."], pergunta: "Conserte só o dado errado." },
        { id: "6j4", tipo: "seguirFio", forma: "escolha", cfg: { dado: 1 }, cena: ["O cursor está na QTD de {X}, um número digitado. Entra Ctrl + [."], pergunta: "O que acontece?", dica: "O atalho segue a fórmula. Há fórmula aqui?" },
        { id: "6j5", tipo: "seguirFio", forma: "escolha", cfg: { total: 1 }, cena: ["O cursor está no TOTAL. Entra Ctrl + [."], pergunta: "Que células ficam selecionadas?", dica: "O TOTAL soma o quê? Leia a barra de cima." },
        { id: "6j6", forma: "situacao", roteiro: "e06-sit-total-estranho" }
      ],
      recortar: [
        { id: "6k1", tipo: "recortar", forma: "fazer", cfg: {}, cena: ["A TAXA vai mudar de E3 para C6. O IMPOSTO não pode quebrar."], pergunta: "Mude a TAXA de lugar." },
        { id: "6k2", tipo: "recortar", forma: "escolha", cfg: { exclui: 1 }, cena: ["Alguém vai excluir a coluna do PREÇO, que o TOTAL usa."], pergunta: "O que o TOTAL mostra depois?" },
        { id: "6k3", tipo: "recortar", forma: "escolha", cfg: {}, cena: ["O PREÇO vai ser recortado de D3 e colado em D6. O TOTAL é =C3*D3."], pergunta: "Como fica a fórmula do TOTAL?", dica: "Recortar leva a ligação junto." },
        { id: "6k4", tipo: "recortar", forma: "fazer", cfg: { velho: 1 }, cena: ["A coluna VELHO vai sair, e o TOTAL precisa usar o NOVO."], pergunta: "Refaça o TOTAL e depois exclua a coluna D.", dica: "Primeiro solte o TOTAL da coluna velha. Só depois exclua." },
        { id: "6k5", forma: "situacao", roteiro: "e06-sit-arrumar" }
      ]
    },
    fases: [
      { nome: "Estrada dos Vizinhos", parte: "O endereço anda", reg: 0, lugar: 6, novos: ["relativa", "doisLados"], bichos: ["repeteco", "meio", "risquinho"], lutas: [["relativa", "6a1", 0], ["relativa", "6a2", 1], ["doisLados", "6b1", 0], ["relativa", "6a3", 1], ["doisLados", "6b2", 1], ["levar", "*", 2], ["relativa", "6a4", 1]], chefe: { nome: "Repeteco Andarilho", bicho: "repeteco", rodadas: [["doisLados", "6b3"], ["doisLados", "6b4"], ["relativa", "6a5"]] } },
      { nome: "Portão do Cadeado", parte: "Travar com $", reg: 1, lugar: 9, novos: ["absoluta", "giraF4"], bichos: ["fantasma", "guarda", "ogro"], lutas: [["absoluta", "6c1", 0], ["absoluta", "6c2", 1], ["giraF4", "6d1", 0], ["giraF4", "6d2", 1], ["absoluta", "6c3", 1], ["aponta", "*", 2], ["giraF4", "6d4", 1]], chefe: { nome: "Guarda do Cadeado", bicho: "guarda", rodadas: [["giraF4", "6d3"], ["absoluta", "6c4"], ["giraF4", "6d5"], ["absoluta", "6c5"]] } },
      { nome: "Torre da Tabuada", parte: "Travar com $", reg: 2, lugar: 8, novos: ["mista", "nomeia"], bichos: ["torre", "trocaletra", "centolinha"], lutas: [["mista", "6e1", 0], ["mista", "6e2", 1], ["nomeia", "6h1", 0], ["nomeia", "6h3", 1], ["mista", "6e3", 1], ["blocoF", "*", 2], ["nomeia", "6h4", 1]], chefe: { nome: "Torrinha da Tabuada", bicho: "torre", rodadas: [["nomeia", "6h2"], ["mista", "6e4"], ["nomeia", "6h5"], ["mista", "6e5"]] } },
      { nome: "Ponte das Abas", parte: "Buscar em outro lugar", reg: 1, lugar: 2, novos: ["outraAba", "soma3d", "vinculo"], bichos: ["bruxa", "centolinha", "gosma"], lutas: [["outraAba", "6f1", 0], ["outraAba", "6f2", 1], ["soma3d", "6g1", 0], ["vinculo", "6i1", 0], ["soma3d", "6g3", 1], ["vinculo", "6i2", 1], ["outraAba", "6f3", 1], ["autossoma", "*", 2]], chefe: { nome: "Bruxa da Outra Aba", bicho: "bruxa", rodadas: [["outraAba", "6f4"], ["soma3d", "6g2"], ["vinculo", "6i5"], ["soma3d", "6g5"]] } },
      { nome: "Labirinto do Fio", parte: "Não quebrar", reg: 2, lugar: 5, novos: ["seguirFio", "recortar"], bichos: ["placa", "oca", "gosma"], lutas: [["seguirFio", "6j1", 0], ["seguirFio", "6j2", 1], ["recortar", "6k1", 0], ["recortar", "6k2", 1], ["seguirFio", "6j3", 1], ["erros", "*", 2], ["recortar", "6k3", 1]], chefe: { nome: "Boca Oca do #REF!", bicho: "oca", rodadas: [["seguirFio", "6j5"], ["recortar", "6k4"], ["seguirFio", "6j6"], ["recortar", "6k5"]] } },
      { nome: "O Guarda da Muralha", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["torre", "fantasma", "bruxa", "placa"], semNome: true, lutas: [["relativa", "*", 2], ["nomeia", "*", 2], ["ordemConta", "*", 2], ["vinculo", "*", 2], ["cores", "*", 2]], chefe: { nome: "Guarda da Muralha", bicho: "guarda", rodadas: [["absoluta", "*"], ["mista", "*"], ["soma3d", "*"], ["seguirFio", "*"], ["recortar", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
