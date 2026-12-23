/* Bloco 5 · E05 Fórmulas e operadores. Mesma receita: a resposta certa é o que o caminho ideal produz no motor.
   def.lerF faz a conferência ler também a fórmula: =6*20 dá o mesmo número que =C3*D3, mas não serve. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, end = Me.end, P = raiz.PlanilhaPalco;
  const { ent, um, mistura, lista, nomes, um1, pede, veja, GENTE } = CA1.KIT, FEIRA = ["Vela", "Corda", "Sino", "Balde", "Sela", "Lança", "Chave", "Manto", "Prego", "Bota"], LOJA = ["Norte", "Sul", "Leste", "Oeste"], MES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"];
  const em = (e, nome) => ({ em: e, nome: nome || "Selecionar " + e }), poe = (v, no) => Object.assign({ poe: v }, no ? { no } : {}), todas = (v) => ({ poe: v, todas: true }), ALCA = { op: "alcaDupla" }, SOMA = "Alt+Igual", VER = "Ctrl+Aspa", nu = (v) => v.toLocaleString("pt-BR", { maximumFractionDigits: 6, useGrouping: false });
  const tres = (r, certa, L) => { const n = +certa, T = L.concat(isNaN(n) ? [] : [n + 1, n + 2, n + 10]).map(String); return mistura(r, [certa].concat(T.filter((x, i) => x !== certa && T.indexOf(x) === i).slice(0, 2))); };
  /* lista com a coluna da resposta vazia, já lendo as fórmulas */
  const folha = (r, cab, L, cur, x) => { const d = lista(r, cab, L), def = Object.assign(um1(d), { cursor: cur, lerF: true }, x); return def; };
  const marca = (def, ids, t) => { ids.forEach((id) => { def.abas[0].tom[id] = t || "destino"; }); return def; };

  const TIPOS = {
    comeca(r, f) {
      const a = ent(r, 6, 12), b = ent(r, 3, 9);
      if (f.forma === "escolha") { const x = ent(r, 40, 180), y = ent(r, 13, 90), q = f.vezes ? "*" : "+", t = x + q + y, s = f.vezes ? x * y : x + y, def = folha(r, ["CONTA", "VALOR"], [["Caixa", ""], ["Baú", ""]], "C3"); if (f.barra) { def.abas[0].cel.C3 = "=" + t; def.cursor = "C4"; return veja(def, [em("C3")], mistura(r, ["A conta =" + t, "Só o número " + s, "O texto " + t]), "A conta =" + t, { formula: ["C3", "=" + t], troca: { S: s } }); } return veja(def, [poe(t)], tres(r, t, [s, "#VALOR!"]), t, { fica: ["C3", t], troca: { T: t } }); }
      if (f.divide) { const n = um(r, [4, 5, 8]), t = n * ent(r, 9, 15); return pede(marca(folha(r, ["PARTILHA", "CADA UM"], [["Moedas", ""]], "C3"), ["C3"]), [poe("=" + t + "/" + n)], { baralho: mistura(r, [poe("=" + t + "/" + n), poe(t + "/" + n), poe("=" + n + "/" + t), poe("=" + t + "*" + n)]), troca: { T: t, N: n } }); }
      return pede(marca(folha(r, ["PEDIDO", "FLECHAS"], [["Feixes", ""]], "C3"), ["C3"]), [poe("=" + a + "*" + b)], { baralho: mistura(r, [poe("=" + a + "*" + b), poe(a + "*" + b), poe("=" + a + "x" + b), poe("=" + a + "+" + b)]), troca: { A: a, B: b } });
    },
    aponta(r, f) {
      const [g] = nomes(r, 1, FEIRA), a = ent(r, 4, 12), b = ent(r, 5, 30);
      if (f.forma === "escolha") { let n = ent(r, 5, 30); if (n === b) n++; const def = folha(r, ["ITEM", "QTD", "PREÇO", "TOTAL"], [[g, a, b, f.fixo ? "=" + a + "*" + b : "=C3*D3"]], "E3"), c = String(a * (f.fixo ? b : n)); return veja(def, [poe(n, "D3")], tres(r, c, [a * n, a * b, a + n]), c, { fica: ["E3", +c], troca: { F: f.fixo ? "=" + a + "*" + b : "=C3*D3", N: n } }); }
      if (f.saldo) { const x = ent(r, 300, 900), y = ent(r, 50, 280); return pede(marca(folha(r, ["COFRE", "TINHA", "GASTOU", "SOBRA"], [["Guilda", x, y, ""]], "E3"), ["E3"]), [poe("=C3-D3")], { baralho: mistura(r, [poe("=C3-D3"), poe("=D3-C3"), poe("=" + x + "-" + y), poe("=C3+D3")]) }); }
      if (f.tresP) { const x = ent(r, 40, 90), y = ent(r, 10, 39), z = ent(r, 5, 30); return pede(marca(folha(r, ["ITEM", "TINHA", "CHEGOU", "SAIU", "SOBRA"], [[g, x, y, z, ""]], "F3"), ["F3"]), [poe("=C3+D3-E3")], { cols: 6, baralho: mistura(r, [poe("=C3+D3-E3"), poe("=C3-D3-E3"), poe("=C3-D3+E3"), poe("=" + x + "+" + y + "-" + z)]) }); }
      return pede(marca(folha(r, ["ITEM", "QTD", "PREÇO", "TOTAL"], [[g, a, b, ""]], "E3"), ["E3"]), [poe("=C3*D3")], { baralho: mistura(r, [poe("=C3*D3"), poe("=" + a + "*" + b), poe(a * b), poe("=C3+D3")]) });
    },
    levar(r, f) {
      const G = nomes(r, 4, FEIRA), L = G.map((g) => [g, ent(r, 3, 12), ent(r, 4, 25), ""]), def = folha(r, ["ITEM", "QTD", "PREÇO", "TOTAL"], L, "E3"); marca(def, ["E3", "E4", "E5", "E6"]); const cel = def.abas[0].cel;
      if (f.forma === "escolha") { if (f.torta) { cel.E3 = "=C4*D4"; return veja(def, [ALCA], tres(r, "0", [L[3][1] * L[3][2], L[2][1] * L[2][2]]), "0", { fica: ["E6", 0], troca: { X: G[3] } }); } cel.E3 = "=C3*D3"; const l = ent(r, 5, 6); return veja(def, [ALCA], mistura(r, ["=C" + l + "*D" + l, "=C3*D3", "=E" + l + "*F" + l]), "=C" + l + "*D" + l, { formula: ["E" + l, "=C" + l + "*D" + l], troca: { L: "E" + l } }); }
      if (f.ctrlD) { cel.E3 = "=C3*D3"; def.selecao = "E3:E6"; return pede(def, ["Ctrl+D"], { baralho: mistura(r, ["Ctrl+D", "Ctrl+R", "Ctrl+C", "Delete"]) }); }
      return pede(def, [poe("=C3*D3"), ALCA], { baralho: mistura(r, [poe("=C3*D3"), poe("=C4*D4"), poe("=" + L[0][1] + "*" + L[0][2]), ALCA]) });
    },
    blocoF(r, f) {
      if (f.lado) { const n = um(r, [2, 5, 10]), G = nomes(r, 3, GENTE), def = folha(r, ["NOME", "SEG", "TER", "QUA"], G.map((g) => [g, ent(r, 5, 40), "", ""]), "D3"); marca(def, ["D3", "E3", "D4", "E4", "D5", "E5"]); def.selecao = "D3:E5"; return pede(def, [todas("=C3+" + n)], { baralho: mistura(r, [todas("=C3+" + n), poe("=C3+" + n), todas("=C4+" + n), todas("=D3+" + n)]), troca: { N: n } }); }
      const G = nomes(r, 4, GENTE), L = G.map((g) => [g, ent(r, 5, 30), ent(r, 31, 60), ""]), def = folha(r, ["NOME", "SEG", "TER", "SOMA"], L, "E3"); marca(def, ["E3", "E4", "E5", "E6"]); def.selecao = "E3:E6";
      if (f.forma === "escolha") { if (f.so) return veja(def, [poe("=C3+D3")], mistura(r, ["Só a primeira", "As quatro", "Nenhuma"]), "Só a primeira", { fica: ["E4", null] }); const l = ent(r, 4, 6); return veja(def, [todas("=C3+D3")], tres(r, String(L[l - 3][1] + L[l - 3][2]), [L[0][1] + L[0][2], L[l - 3][2]]), String(L[l - 3][1] + L[l - 3][2]), { fica: ["E" + l, L[l - 3][1] + L[l - 3][2]], troca: { X: G[l - 3] } }); }
      if (f.escolhe) { def.selecao = undefined; def.cursor = "B2"; const q = em("E3:E6"); return pede(def, [q, todas("=C3+D3")], { baralho: mistura(r, [q, em("D3:E6"), todas("=C3+D3"), poe("=C3+D3")]) }); }
      return pede(def, [todas("=C3+D3")], { baralho: mistura(r, [todas("=C3+D3"), poe("=C3+D3"), todas("=C4+D4"), todas(String(L[0][1] + L[0][2]))]) });
    },
    autossoma(r, f) {
      const G = nomes(r, 4, FEIRA), V = G.map(() => [ent(r, 5, 60), ent(r, 5, 60)]), OUT = ["Alt+Enter", "Ctrl+D", "Ctrl+Shift+!"];
      if (f.linhas) { const def = folha(r, ["ALUNO", "P1", "P2", "SOMA"], nomes(r, 3, GENTE).map((g) => [g, ent(r, 2, 10), ent(r, 2, 10), ""]), "B2"), q = em("E3:E5"); marca(def, ["E3", "E4", "E5"]); return pede(def, [q, SOMA], { baralho: mistura(r, [q, em("E3"), SOMA, "Ctrl+D"]) }); }
      if (f.dois) { const def = folha(r, ["ITEM", "JAN", "FEV"], G.map((g, i) => [g, V[i][0], V[i][1]]).concat([["TOTAL", "", ""]]), "B2"), q = em("C7:D7"); marca(def, ["C7", "D7"]); return pede(def, [q, SOMA], { baralho: mistura(r, [q, em("B7:C7"), SOMA, "Ctrl+R"]) }); }
      const fura = f.forma === "escolha" && !f.qual, k = fura ? 1 : -1, def = folha(r, ["ITEM", "QTD"], G.map((g, i) => [g, i === k ? "" : V[i][0]]).concat([["TOTAL", ""]]), "C7"), s = (L) => L.reduce((x, i) => x + V[i][0], 0); marca(def, ["C7"]);
      if (fura) return veja(def, [SOMA], tres(r, String(s([2, 3])), [s([0, 2, 3]), s([3])]), String(s([2, 3])), { fica: ["C7", s([2, 3])], troca: { X: G[1] } });
      if (f.qual) return veja(def, [SOMA], mistura(r, ["=SOMA(C3:C6)", "=SOMA(C2:C7)", "=SOMA(B3:C6)"]), "=SOMA(C3:C6)", { formula: ["C7", "=SOMA(C3:C6)"] });
      return pede(def, [SOMA], { baralho: mistura(r, [SOMA].concat(OUT)) });
    },
    cruzada(r, f) {
      const nl = f.conta ? ent(r, 2, 3) : 2, M = um(r, [0, 2, 4]), G = nomes(r, nl, LOJA), V = G.map(() => [ent(r, 10, 60), ent(r, 10, 60)]), u = nl + 3, def = folha(r, ["LOJA", MES[M], MES[M + 1], "TOTAL"], G.map((g, i) => [g, V[i][0], V[i][1], ""]).concat([["TOTAL", "", "", ""]]), "C3"), tot = V.reduce((s, v) => s + v[0] + v[1], 0), cel = def.abas[0].cel, bloco = "C3:E" + u, falta = ["C" + u, "D" + u, "E" + u]; for (let i = 3; i < u; i++) falta.push("E" + i); marca(def, falta);
      if (f.forma === "escolha") { def.selecao = bloco; if (f.conta) { const n = nl + 3; return veja(def, [SOMA], tres(r, String(n), [nl + 2, (nl + 1) * 3, 1]), String(n), { formulas: n, troca: { L: nl } }); } def.selecao = undefined; def.cursor = "B2"; return veja(def, [em(bloco), SOMA], tres(r, String(tot), [tot * 2, V[0][0] + V[0][1]]), String(tot), { fica: ["E" + u, tot] }); }
      if (f.dobro) { G.forEach((g, i) => { cel["E" + (3 + i)] = "=SUM(C" + (3 + i) + ":D" + (3 + i) + ")"; }); cel.C5 = "=SUM(C3:C4)"; cel.D5 = "=SUM(D3:D4)"; cel.E5 = "=SUM(C3:D5)"; def.cursor = "E5"; return pede(def, [poe("=SOMA(C5:D5)")], { baralho: mistura(r, [poe("=SOMA(C5:D5)"), poe("=SOMA(C3:E4)"), poe("=SOMA(B5:C5)"), poe("=SOMA(C4:D5)")]), troca: { T: tot * 2 } }); }
      def.cursor = "B2"; const q = em(bloco); return pede(def, [q, SOMA], { baralho: mistura(r, [q, em("C3:D4"), em("C3:D5"), SOMA]) });
    },
    ordemConta(r, f) {
      if (f.forma === "escolha") { const a = ent(r, 2, 9), b = ent(r, 2, 9), c = ent(r, 2, 5), t = f.par ? "=(C3+D3)*E3" : "=C3+D3*E3", v = f.par ? (a + b) * c : a + b * c, def = folha(r, ["CONTA", "A", "B", "C", "DÁ"], [["Baú", a, b, c, ""]], "F3"); return veja(def, [poe(t)], tres(r, String(v), [f.par ? a + b * c : (a + b) * c, a + b + c, a * b * c]), String(v), { cols: 6, fica: ["F3", v], troca: { F: t, A: a, B: b, C: c } }); }
      if (f.desconto) { const p = um(r, [.1, .2, .25, .5]), v = ent(r, 4, 20) * 20, def = folha(r, ["ITEM", "PREÇO", "DESCONTO", "PAGA"], [[um(r, FEIRA), v, p, ""]], "E3"); marca(def, ["E3"]); def.abas[0].nf = { D3: "0%" }; return pede(def, [poe("=C3*(1-D3)")], { baralho: mistura(r, [poe("=C3*(1-D3)"), poe("=C3*1-D3"), poe("=C3-D3"), poe("=C3*D3")]), troca: { P: P.formata(p, "0%"), R: P.formata(1 - p, "0%") } }); }
      const m = ent(r, 5, 9), d = ent(r, 1, 3), L = mistura(r, [m - d, m, m + d]), def = folha(r, ["ALUNO", "P1", "P2", "P3", "MÉDIA"], [[um(r, GENTE), L[0], L[1], L[2], ""]], "F3"); marca(def, ["F3"]); return pede(def, [poe("=(C3+D3+E3)/3")], { cols: 6, baralho: mistura(r, [poe("=(C3+D3+E3)/3"), poe("=C3+D3+E3/3"), poe("=C3+(D3+E3)/3"), poe("=(C3+D3+E3)*3")]) });
    },
    potencia(r, f) {
      if (f.juros) { const v = um(r, [500, 1000, 2000]), t = um(r, [.01, .02, .05]), n = um(r, [6, 10, 12]), def = folha(r, ["COFRE", "GUARDOU", "AO MÊS", "MESES", "VIRA"], [["Guilda", v, t, n, ""]], "F3"); marca(def, ["F3"]); def.abas[0].nf = { D3: "0%", F3: "#,##0.00" }; return pede(def, [poe("=C3*(1+D3)^E3")], { cols: 6, baralho: mistura(r, [poe("=C3*(1+D3)^E3"), poe("=C3*(1+D3)*E3"), poe("=C3*1+D3^E3"), poe("=C3*D3^E3")]), troca: { V: v, T: P.formata(t, "0%"), N: n } }); }
      const L = nomes(r, 3, ["Sala", "Pátio", "Torre", "Forja", "Horta"]).map((g, i) => [g, [ent(r, 3, 4), ent(r, 5, 7), ent(r, 8, 10)][i], ""]); if (f.forma === "escolha") { const n = ent(r, 3, 6), e = f.cubo ? 3 : 2, def = folha(r, ["CAIXA", "LADO", "DÁ"], [["Baú", n, ""]], "D3"), v = Math.pow(n, e); return veja(def, [poe("=C3^" + e)], tres(r, String(v), [n * e, f.cubo ? n * n : n * n * n, n + e]), String(v), { fica: ["D3", v], troca: { N: n, F: "=C3^" + e } }); }
      const e = f.cubo ? 3 : 2, def = folha(r, [f.cubo ? "CAIXA" : "LUGAR", "LADO", f.cubo ? "VOLUME" : "ÁREA"], L, "D3"); marca(def, ["D3", "D4", "D5"]); const c = poe("=C3^" + e); return pede(def, [c, ALCA], { baralho: mistura(r, [c, poe("=C3*" + e), poe("=" + e + "^C3"), ALCA]) });
    },
    juntar(r, f) {
      const N = nomes(r, 3, GENTE.filter((x) => x.length < 6)), S = nomes(r, 3, ["Lima", "Souza", "Rocha", "Prado", "Neves"]);
      if (f.codigo) { const c = um(r, ["SP", "MG", "RJ", "BA"]), n = ent(r, 101, 899), def = folha(r, ["ESTADO", "NÚMERO", "CÓDIGO"], [[c, n, ""], [um(r, ["PR", "SC", "RS"]), ent(r, 101, 899), ""]], "D3"); marca(def, ["D3", "D4"]); const q = poe('=B3&"-"&C3'); return pede(def, [q, ALCA], { baralho: mistura(r, [q, poe("=B3-C3"), poe("=B3&C3"), ALCA]), troca: { X: c + "-" + n } }); }
      if (f.data) { const s = P.serialData(2027, ent(r, 1, 12), ent(r, 1, 28)), def = folha(r, ["AVISO", "DIA", "FRASE"], [["Feira ", s, ""]], "D3"); def.abas[0].nf = { C3: "dd/mm/yyyy" }; return veja(def, [poe("=B3&C3")], mistura(r, ["Feira " + s, "Feira " + P.formata(s, "dd/mm/yyyy"), "#VALOR!"]), "Feira " + s, { fica: ["D3", "Feira " + s], troca: { D: P.formata(s, "dd/mm/yyyy") } }); }
      const def = folha(r, ["NOME", "FAMÍLIA", "CRACHÁ"], N.map((n, i) => [n, S[i], ""]), "D3");
      if (f.forma === "escolha") return veja(def, [poe("=B3&C3")], mistura(r, [N[0] + S[0], N[0] + " " + S[0], "#VALOR!"]), N[0] + S[0], { fica: ["D3", N[0] + S[0]] });
      marca(def, ["D3", "D4", "D5"]); const q = poe('=B3&" "&C3'); return pede(def, [q, ALCA], { baralho: mistura(r, [q, poe("=B3&C3"), poe("=B3+C3"), ALCA]), troca: { X: N[0] + " " + S[0] } });
    },
    cores(r, f) {
      const G = nomes(r, 3, FEIRA), refaz = (a, b, nome) => Object.assign({ refaz: [a, b] }, nome ? { nome } : {});
      if (f.falta) { const m = ent(r, 0, 3), k = ent(r, 0, 2), C = ["C3", "D3", "E3"], fica = C.filter((x, i) => i !== k), V = [ent(r, 20, 60), ent(r, 20, 60), ent(r, 20, 60)], def = folha(r, ["LOJA", MES[m], MES[m + 1], MES[m + 2], "TOTAL"], [[um(r, LOJA)].concat(V, "=" + fica.join("+"))], "F3");
        if (f.forma === "escolha") { def.antes = ["F2"]; return veja(def, ["Escape"], mistura(r, [MES[m], MES[m + 1], MES[m + 2]]), MES[m + k], { cols: 6, solto: C[k] }); }
        const soma = (c) => refaz(fica[1], fica[1] + "+" + c, "Somar também " + c), outra = fica[0]; return pede(def, ["F2", soma(C[k])], { cols: 6, baralho: mistura(r, ["F2", soma(C[k]), soma(outra), refaz(fica[1], C[k])]) }); }
      const L = G.map((g) => [g, ent(r, 3, 12), ent(r, 4, 25), ""]), def = folha(r, ["ITEM", "QTD", "PREÇO", "TOTAL"], L, "E3"), cel = def.abas[0].cel, qt = r() < .5, l = ent(r, 3, 4); [3, 4, 5].forEach((i) => { cel["E" + i] = "=C" + i + "*D" + i; }); cel["E" + l] = qt ? "=C" + (l + 1) + "*D" + l : "=C" + l + "*D" + (l + 1); def.cursor = "E" + l; if (qt ? L[l - 3][1] === L[l - 2][1] : L[l - 3][2] === L[l - 2][2]) throw Error("nada mudou"); const de = (qt ? "C" : "D") + (l + 1), pa = (qt ? "C" : "D") + l, bom = (qt ? "D" : "C") + l;
      if (f.forma === "escolha") return veja(Object.assign(def, { cursor: "E" + l }), ["F2", "Escape"], mistura(r, ["Fecha sem mudar nada", "Apaga a fórmula", "Grava a mudança"]), "Fecha sem mudar nada", { formula: ["E" + l, P.enParaPt(cel["E" + l])] });
      const c = refaz(de, pa); return pede(def, ["F2", c], { baralho: mistura(r, ["F2", c, refaz(bom, bom[0] + (l + 1)), "Delete"]), troca: { X: G[l - 3] } });
    },
    verForm(r, f) {
      const G = nomes(r, 4, FEIRA), L = G.map((g) => [g, ent(r, 3, 12), ent(r, 4, 25), ""]), k = ent(r, 0, 3), l = 3 + k, def = folha(r, ["ITEM", "QTD", "PREÇO", "TOTAL"], L, "E3"), cel = def.abas[0].cel; L.forEach((q, i) => { cel["E" + (3 + i)] = "=C" + (3 + i) + "*D" + (3 + i); });
      if (f.volta) { def.antes = [VER]; return pede(def, [VER], { baralho: mistura(r, [VER, "Delete", "Ctrl+Shift+~", "F2"]) }); }
      cel["E" + l] = L[k][1] * L[k][2];
      if (f.forma === "escolha") { def.antes = [VER]; return veja(def, [em("E" + l)], tres(r, G[k], mistura(r, G.filter((g, i) => i !== k))), G[k], { digitado: "E" + l }); }
      const z = (k + ent(r, 1, 3)) % 4 + 3, F = (i) => poe("=C" + i + "*D" + i, "E" + i); return pede(def, [VER, F(l)], { baralho: mistura(r, [VER, F(l), F(z), poe(L[k][1] * L[k][2] + ent(r, 1, 9), "E" + l)]) });
    },
    erros(r, f) {
      const G = nomes(r, 3, FEIRA), Q = [ent(r, 2, 6), ent(r, 7, 9), ent(r, 10, 12)], C = Q.map((q) => q * ent(r, 3, 12)), def = folha(r, ["ITEM", "VALOR", "CAIXAS", "CADA"], G.map((g, i) => [g, C[i], Q[i], "=C" + (3 + i) + "/D" + (3 + i)]), "E3"), cel = def.abas[0].cel, vaz = f.dois ? ent(r, 0, 1) : ent(r, 0, 2), txt = f.dois ? 2 : ent(r, 0, 2), T = { X: G[vaz], N: Q[vaz], Y: G[txt], M: Q[txt] };
      if (f.forma === "escolha") { const div = r() < .5, i = ent(r, 0, 2); if (div) delete cel["D" + (3 + i)]; else cel["D" + (3 + i)] = Q[i] + " un"; def.cursor = "E" + (3 + i); return veja(def, [em("D" + (3 + i))], mistura(r, ["CAIXAS está vazia", "Há texto em CAIXAS", "A divisão está ao contrário"]), div ? "CAIXAS está vazia" : "Há texto em CAIXAS", { fica: ["E" + (3 + i), div ? "#DIV/0!" : "#VALOR!"], troca: { E: div ? "#DIV/0!" : "#VALOR!" } }); }
      const a = poe(Q[vaz], "D" + (3 + vaz)), b = poe(Q[txt], "D" + (3 + txt));
      if (f.dois) { delete cel["D" + (3 + vaz)]; cel["D" + (3 + txt)] = Q[txt] + " un"; def.cursor = "E" + (3 + vaz); return pede(def, [a, b], { baralho: mistura(r, [a, b, poe(Q[txt] + " caixas", "D" + (3 + txt)), poe(0, "D" + (3 + vaz))]), troca: T }); }
      if (f.texto) { cel["D" + (3 + txt)] = Q[txt] + " un"; def.cursor = "E" + (3 + txt); return pede(def, [b], { baralho: mistura(r, [b, poe(Q[txt] + " caixas", "D" + (3 + txt)), poe(Q[txt], "E" + (3 + txt)), "Delete"]), troca: T }); }
      delete cel["D" + (3 + vaz)]; def.cursor = "E" + (3 + vaz); return pede(def, [a], { baralho: mistura(r, [a, poe(0, "D" + (3 + vaz)), poe(Q[vaz], "E" + (3 + vaz)), "Delete"]), troca: T });
    }
  };
  /* tabela curta, grade curta: sobra tela para a pergunta e para os botões */
  const registra = (T) => { for (const t in T) CA1.TIPOS_PROBLEMA[t] = (r, f) => { const p = T[t](r, f); if (!p.linhas) p.linhas = Math.max(6, Math.min(8, 2 + Math.max(...p.def.abas.map((a) => Math.max(...Object.keys(a.cel).map((id) => Me.lerEnd(id)[0])))) + 1)); return p; }; };
  registra(TIPOS);
  /* a fórmula certa contra as que nascem de erro de verdade; com alça, a certa ainda desce */
  const escreve = (r, def, certa, erradas, x) => { const o = x || {}, q = o.todas ? todas(certa) : poe(certa, o.no), E = erradas.map((v) => typeof v === "object" ? v : o.todas ? todas(v) : poe(v, o.no)).slice(0, o.alca ? 2 : 3); return pede(def, o.alca ? [q, ALCA] : [q], Object.assign({ baralho: mistura(r, [q].concat(E, o.alca ? [ALCA] : [])) }, o.x)); };
  /* "quanto dá?": quem responde é o motor. As erradas vêm de contas erradas de verdade, ou são ditas */
  const calcula = (def, f, id) => { const M = Me.nova(def), q = Me.lerEnd(id || def.cursor); Me.faz(M, typeof f === "object" ? f : poe(f)); M.pasta.garante(); const v = M.abas[0].a.valor(q[0], q[1]); return v && v.e ? v.e : v; };
  const quanto = (r, def, f, L, x) => { const id = (x && x.em) || def.cursor, v = calcula(def, f, id), t = (y) => typeof y === "number" ? nu(Math.round(y * 1e6) / 1e6) : y === true ? "VERDADEIRO" : y === false ? "FALSO" : y === "" ? "Nada, em branco" : String(y), c = t(v); return veja(def, [typeof f === "object" ? f : poe(f)], typeof v === "number" ? tres(r, c.replace(",", "."), L.map((y) => t(y).replace(",", "."))).map((y) => y.replace(".", ",")) : tres(r, c, L.map(t)), c, Object.assign({ fica: [id, v] }, x)); };
  Object.assign(CA1.KIT, { FEIRA, LOJA, MES, em, poe, todas, ALCA, nu, tres, folha, marca, registra, escreve, calcula, quanto });

  CA1.BLOCOS.push({
    id: "E05", encontro: 5, nome: "Fazer a planilha calcular", titulo: "Forja das Fórmulas",
    comandos: {
      comeca: { nome: "Começar com =", licao: "e05-igual", teclas: "=120+35, Enter", golpe: ["Conta", "corte", "="], bicho: "ogro", vilao: "Ogro Sem Igual", outros: [["risquinho", "Risquinho Calado"]],
        faz: "Avisa ao Excel que aquilo é uma conta, e não um texto.", onde: "Qualquer cálculo rápido dentro da planilha.", dica: "O Excel só calcula quando a célula começa com um sinal. Qual?", porque: "Toda conta começa com =. Sem ele, é só texto. Vezes é * e dividido é /." },
      aponta: { nome: "Usar o endereço, não o número", licao: "e05-endereco", teclas: "=C3*D3, Enter", golpe: ["Endereço", "raio", "=C3*D3"], bicho: "senta", vilao: "Senta-em-Cima do Preço", outros: [["gosma", "Gosma do Número Fixo"]],
        faz: "Faz o total acompanhar quando o preço ou a quantidade muda.", onde: "Orçamento que muda toda semana.", dica: "Amanhã o número muda. A conta olha para o número ou para a célula?", porque: "Na fórmula, aponte para a célula. Número copiado para dentro da conta fica velho." },
      levar: { nome: "Uma fórmula para a coluna toda", licao: "e05-levar", teclas: "Duplo clique na alça ou Ctrl + D", golpe: ["Descida", "chuva", "Alça"], bicho: "repeteco", vilao: "Repeteco das Contas", outros: [["torre", "Torrinha das Linhas"]],
        faz: "Escreve a conta uma vez e leva para todas as linhas.", onde: "Lista de pedidos com 200 linhas.", dica: "Escreva só a primeira, olhando para a linha dela. Quem leva o resto?", porque: "O endereço anda junto: uma linha abaixo, C3 vira C4. Por isso a primeira conta precisa olhar para a própria linha." },
      blocoF: { nome: "Fórmula direto no bloco", licao: "e05-ctrl-enter", teclas: "Ctrl + Enter", golpe: ["Bloco", "chuva", "Ctrl + Enter"], bicho: "centolinha", vilao: "Centolinha dos Vazios", outros: [["oca", "Boca Oca do Bloco"]],
        faz: "Preenche todas as células selecionadas com a mesma conta, cada uma na sua linha.", onde: "Tabela com várias colunas de uma vez.", dica: "Enter grava em uma célula. O que grava em todas as selecionadas?", porque: "Escreva para a primeira célula do bloco. Ctrl + Enter grava em todas e ajusta os endereços." },
      autossoma: { nome: "Somar com Alt + =", licao: "e05-autossoma", teclas: "Alt + =", golpe: ["Soma", "corte", "Alt + ="], bicho: "torre", vilao: "Torrinha das Somas", outros: [["fantasma", "Fantasma do Total"]],
        faz: "Escreve a soma inteira com um atalho.", onde: "Total no fim de qualquer lista.", dica: "Pare na célula vazia encostada nos números. Que atalho soma?", porque: "Alt + = soma os números encostados. Se há uma célula vazia no meio, ele para nela." },
      cruzada: { nome: "Totais da linha e da coluna juntos", licao: "e05-soma-cruzada", teclas: "Selecionar com a borda vazia, Alt + =", golpe: ["Cruz", "raio", "Alt + ="], bicho: "meio", vilao: "Meio-a-Meio dos Totais", outros: [["guarda", "Guarda do Canto"]],
        faz: "Faz todos os totais da tabela com um atalho só.", onde: "Vendas por loja e por mês.", dica: "A seleção precisa mostrar onde os totais vão entrar. Que linha e que coluna faltam?", porque: "Selecione os números e mais uma linha e uma coluna vazias. Alt + = preenche todos os totais." },
      ordemConta: { nome: "Mandar na ordem das contas", licao: "e05-parenteses", teclas: "( )", golpe: ["Parênteses", "corte", "( )"], bicho: "trocaletra", vilao: "Trocaletra da Ordem", outros: [["placa", "Placa da Conta Torta"]],
        faz: "Diz ao Excel o que ele deve calcular primeiro.", onde: "Média, desconto e conversão de medida.", dica: "Sem parênteses, vezes e dividido vêm antes de mais e menos. O que você quer primeiro?", porque: "Primeiro os parênteses, depois ^, depois * e /, e por último + e -." },
      potencia: { nome: "Potência com ^", licao: "e05-potencia", teclas: "=C3^2", golpe: ["Potência", "chuva", "^"], bicho: "guarda", vilao: "Guarda ao Quadrado", outros: [["senta", "Senta-em-Cima dos Juros"]],
        faz: "Multiplica o número por ele mesmo quantas vezes você pedir.", onde: "Área, volume e juros mês a mês.", dica: "Ao quadrado é o número vezes ele mesmo, e não vezes 2.", porque: "=C3^2 é C3 vezes C3. =C3^3 é C3 vezes C3 vezes C3." },
      juntar: { nome: "Juntar textos com &", licao: "e05-juntar", teclas: "=B3&\" \"&C3", golpe: ["Laço", "raio", "&"], bicho: "bruxa", vilao: "Bruxa dos Crachás", outros: [["trocaletra", "Trocaletra Grudado"]],
        faz: "Cola nome, código ou frase de várias células em uma.", onde: "Crachá, etiqueta e código de peça.", dica: "O & cola sem espaço. O que falta entre os dois textos?", porque: "& cola um no outro. Espaço, hífen e texto fixo vão entre aspas. Quem soma é o +, e texto não se soma." },
      cores: { nome: "Ver para onde a fórmula olha", licao: "e05-cores", teclas: "F2", golpe: ["Cores", "corte", "F2"], bicho: "fantasma", vilao: "Fantasma do Endereço", outros: [["repeteco", "Repeteco da Linha Errada"]],
        faz: "Pinta cada endereço da fórmula e a célula dele.", onde: "Total que está certo na forma e errado no valor.", dica: "Abra a fórmula com F2 e siga as cores. Alguma está na linha errada?", porque: "Com F2, cada endereço ganha uma cor, e a célula dele também. A célula sem cor não entra na conta." },
      verForm: { nome: "Mostrar todas as fórmulas", licao: "e05-ver-formulas", teclas: "Ctrl + '", golpe: ["Revelar", "chuva", "Ctrl + '"], bicho: "gosma", vilao: "Gosma do Total Digitado", outros: [["bruxa", "Bruxa do Número Falso"]],
        faz: "Mostra as fórmulas no lugar dos resultados.", onde: "Conferir a planilha que outra pessoa fez.", dica: "Na visão de fórmulas, quem aparece só como número?", porque: "Ctrl + ' mostra as fórmulas. Quem continua aparecendo como número foi digitado. O mesmo atalho desliga." },
      erros: { nome: "Ler o erro", licao: "e05-erros", teclas: "#DIV/0! e #VALOR!", golpe: ["Leitura", "raio", "Ler o erro"], bicho: "placa", vilao: "Placa dos Erros", outros: [["ogro", "Ogro da Divisão por Zero"]],
        faz: "Diz qual célula está vazia ou com texto, sem apagar a fórmula.", onde: "Planilha que parou de calcular de uma hora para outra.", dica: "O erro está na fórmula ou na célula que ela olha?", porque: "#DIV/0! é divisão por zero ou por célula vazia. #VALOR! é texto onde devia haver número. Conserte o dado, não a fórmula." }
    },
    situacoes: {
      comeca: [
        { id: "5a1", tipo: "comeca", forma: "fazer", cfg: {}, cena: ["São {A} feixes com {B} flechas cada."], pergunta: "Escreva a conta para o Excel calcular." },
        { id: "5a2", tipo: "comeca", forma: "escolha", cfg: {}, cena: ["Alguém vai digitar {T}, sem o sinal de igual."], pergunta: "O que aparece na célula?" },
        { id: "5a3", tipo: "comeca", forma: "fazer", cfg: { divide: 1 }, cena: ["{T} moedas divididas por {N} cavaleiros."], pergunta: "Escreva a conta de cada um." },
        { id: "5a4", tipo: "comeca", forma: "escolha", cfg: { barra: 1 }, cena: ["A célula mostra {S}, e foi escrita com o sinal de igual."], pergunta: "O que está guardado nela?", dica: "Clique na célula e olhe a barra de cima: lá fica o que foi escrito.", porque: "A célula mostra o resultado. A barra de fórmulas mostra a conta, que continua guardada." },
        { id: "5a5", tipo: "comeca", forma: "escolha", cfg: { vezes: 1 }, cena: ["Na célula foi digitado {T}. A pessoa esperava o resultado."], pergunta: "O que aparece?", dica: "Procure o primeiro sinal do que foi digitado." }
      ],
      aponta: [
        { id: "5b1", tipo: "aponta", forma: "fazer", cfg: {}, cena: ["O preço vai mudar amanhã, e o total precisa mudar junto."], pergunta: "Escreva o TOTAL." },
        { id: "5b2", tipo: "aponta", forma: "escolha", cfg: { fixo: 1 }, cena: ["O TOTAL foi escrito como {F}. Agora o PREÇO passa para {N}."], pergunta: "Quanto o TOTAL mostra?" },
        { id: "5b3", tipo: "aponta", forma: "escolha", cfg: {}, cena: ["O TOTAL foi escrito como {F}. Agora o PREÇO passa para {N}."], pergunta: "Quanto o TOTAL mostra?" },
        { id: "5b4", tipo: "aponta", forma: "fazer", cfg: { saldo: 1 }, cena: ["O cofre muda todo dia."], pergunta: "Escreva quanto sobra." },
        { id: "5b5", tipo: "aponta", forma: "fazer", cfg: { tresP: 1 }, cena: ["Tinha um tanto, chegou mais, e saiu uma parte."], pergunta: "Escreva quanto sobra no estoque.", dica: "O que chega soma. O que sai diminui." },
        { id: "5b6", forma: "situacao", roteiro: "e05-sit-troco" },
        { id: "5b7", forma: "situacao", roteiro: "e05-sit-racha" }
      ],
      levar: [
        { id: "5c1", tipo: "levar", forma: "fazer", cfg: {}, cena: ["Quatro linhas, a mesma conta."], pergunta: "Calcule os quatro totais com uma fórmula só." },
        { id: "5c2", tipo: "levar", forma: "escolha", cfg: {}, cena: ["Em E3 está =C3*D3. Ela vai descer pela alça."], pergunta: "Que conta chega em {L}?" },
        { id: "5c3", tipo: "levar", forma: "fazer", cfg: { ctrlD: 1 }, cena: ["A primeira conta já está pronta, e a coluna está selecionada."], pergunta: "Leve a conta para baixo.", dica: "Que atalho copia a de cima para baixo?", porque: "Ctrl + D copia a primeira da seleção para baixo. Ctrl + R copia para a direita." },
        { id: "5c4", tipo: "levar", forma: "escolha", cfg: { torta: 1 }, cena: ["A conta de E3 olha para a linha de baixo, e vai descer assim."], pergunta: "Quanto vai dar em {X}, a última?", dica: "Se a primeira olha uma linha abaixo, para onde olha a última?" },
        { id: "5c5", forma: "situacao", roteiro: "e05-sit-planilha-loja" }
      ],
      blocoF: [
        { id: "5d1", tipo: "blocoF", forma: "fazer", cfg: {}, cena: ["A coluna SOMA já está selecionada, com E3 branca."], pergunta: "Preencha as quatro de uma vez." },
        { id: "5d2", tipo: "blocoF", forma: "fazer", cfg: { lado: 1 }, cena: ["Cada célula é a da esquerda mais {N}. O bloco já está selecionado."], pergunta: "Preencha o bloco inteiro.", dica: "Escreva para a primeira do bloco. Qual é a célula à esquerda dela?" },
        { id: "5d3", tipo: "blocoF", forma: "escolha", cfg: { so: 1 }, cena: ["As quatro estão selecionadas. Alguém escreve =C3+D3 e aperta só Enter."], pergunta: "Quais células ganham a conta?" },
        { id: "5d4", tipo: "blocoF", forma: "escolha", cfg: {}, cena: ["As quatro estão selecionadas. Entra =C3+D3 com Ctrl + Enter."], pergunta: "Quanto dá na linha de {X}?", dica: "Em cada linha, a conta olha para a própria linha." },
        { id: "5d5", tipo: "blocoF", forma: "fazer", cfg: { escolhe: 1 }, cena: ["SEG e TER já têm números, que não podem sumir."], pergunta: "Preencha a coluna SOMA de uma vez.", dica: "Selecione só as células vazias, e grave em todas." }
      ],
      autossoma: [
        { id: "5e1", tipo: "autossoma", forma: "fazer", cfg: {}, cena: ["O cursor já está embaixo dos números."], pergunta: "Some tudo com um atalho." },
        { id: "5e2", tipo: "autossoma", forma: "fazer", cfg: { dois: 1 }, cena: ["Os dois meses precisam de total."], pergunta: "Faça os dois totais de uma vez.", dica: "Selecione as duas células do TOTAL antes do atalho." },
        { id: "5e3", tipo: "autossoma", forma: "escolha", cfg: {}, cena: ["A QTD de {X} está vazia, e alguém vai usar Alt + = no TOTAL."], pergunta: "Quanto vai dar o TOTAL?", dica: "Ele sobe somando até encontrar o quê?" },
        { id: "5e4", tipo: "autossoma", forma: "fazer", cfg: { linhas: 1 }, cena: ["Cada aluno tem P1 e P2."], pergunta: "Some as notas dos três alunos.", dica: "O atalho também soma para o lado. Selecione as três células vazias." },
        { id: "5e5", tipo: "autossoma", forma: "escolha", cfg: { qual: 1 }, cena: ["O cursor está em C7. Alt + = vai escrever a fórmula sozinho."], pergunta: "Que fórmula ele escreve?", dica: "Do primeiro número até o último, sem o título e sem a própria célula." }
      ],
      cruzada: [
        { id: "5f1", tipo: "cruzada", forma: "fazer", cfg: {}, cena: ["Faltam os totais das lojas, dos meses e o do canto."], pergunta: "Preencha todos os totais com um atalho." },
        { id: "5f2", tipo: "cruzada", forma: "escolha", cfg: { conta: 1 }, cena: ["São {L} lojas e 2 meses, com a borda vazia selecionada. Entra Alt + =."], pergunta: "Quantas somas são escritas?", dica: "Uma por loja, uma por mês e uma no canto." },
        { id: "5f3", tipo: "cruzada", forma: "escolha", cfg: {}, cena: ["A tabela vai ser selecionada com a borda vazia, e entra Alt + =."], pergunta: "Quanto dá o canto?", dica: "O canto soma os números uma vez só." },
        { id: "5f4", tipo: "cruzada", forma: "fazer", cfg: { dobro: 1 }, cena: ["O canto deu {T}, o dobro do certo: ele somou os números junto com os totais."], pergunta: "Conserte a fórmula do canto.", dica: "O canto soma só os totais dos meses.", porque: "O canto deve somar só os totais da linha, C5 e D5. Números e totais juntos contam tudo duas vezes." }
      ],
      ordemConta: [
        { id: "5g1", tipo: "ordemConta", forma: "fazer", cfg: {}, cena: ["A média é a soma das três notas, dividida por 3."], pergunta: "Escreva a MÉDIA." },
        { id: "5g2", tipo: "ordemConta", forma: "escolha", cfg: {}, cena: ["A é {A}, B é {B} e C é {C}. A conta é {F}."], pergunta: "Quanto dá?" },
        { id: "5g3", tipo: "ordemConta", forma: "escolha", cfg: { par: 1 }, cena: ["A é {A}, B é {B} e C é {C}. A conta é {F}."], pergunta: "Quanto dá?" },
        { id: "5g4", tipo: "ordemConta", forma: "fazer", cfg: { desconto: 1 }, cena: ["Com {P} de desconto, o cliente paga {R} do preço."], pergunta: "Escreva quanto ele paga.", dica: "1 é o preço inteiro. Tire o desconto antes de multiplicar." },
        { id: "5g5", forma: "situacao", roteiro: "e05-sit-media-pesos" }
      ],
      potencia: [
        { id: "5h1", tipo: "potencia", forma: "fazer", cfg: {}, cena: ["São lugares quadrados. A área é lado vezes lado."], pergunta: "Calcule as três áreas com uma fórmula só." },
        { id: "5h2", tipo: "potencia", forma: "escolha", cfg: { cubo: 1 }, cena: ["O LADO é {N}, e a conta é {F}."], pergunta: "Quanto dá?", dica: "O número depois do ^ diz quantas vezes o lado entra na multiplicação." },
        { id: "5h3", tipo: "potencia", forma: "escolha", cfg: {}, cena: ["O LADO é {N}, e a conta é {F}."], pergunta: "Quanto dá?" },
        { id: "5h4", tipo: "potencia", forma: "fazer", cfg: { cubo: 1 }, cena: ["São caixas iguais nos três lados."], pergunta: "Calcule os três volumes com uma fórmula só.", dica: "Volume é lado vezes lado vezes lado." },
        { id: "5h5", tipo: "potencia", forma: "fazer", cfg: { juros: 1 }, cena: ["{V} moedas crescem {T} ao mês, por {N} meses seguidos."], pergunta: "Escreva quanto vira.", dica: "Todo mês multiplica por 1 mais a taxa. Quantas vezes seguidas?", porque: "Cada mês multiplica por 1 mais a taxa. Repetir a multiplicação é potência, e não vezes o número de meses." }
      ],
      juntar: [
        { id: "5i1", tipo: "juntar", forma: "fazer", cfg: {}, cena: ["O crachá precisa mostrar {X}."], pergunta: "Monte os três crachás." },
        { id: "5i2", tipo: "juntar", forma: "escolha", cfg: {}, cena: ["No CRACHÁ vai entrar =B3&C3."], pergunta: "O que aparece?" },
        { id: "5i3", tipo: "juntar", forma: "fazer", cfg: { codigo: 1 }, cena: ["O código precisa ficar assim: {X}."], pergunta: "Monte os dois códigos.", dica: "O hífen é texto. Onde vai texto fixo na fórmula?" },
        { id: "5i4", tipo: "juntar", forma: "escolha", cfg: { data: 1 }, cena: ["O DIA mostra {D}, e a FRASE vai ser =B3&C3."], pergunta: "O que aparece na FRASE?", dica: "O & junta o que está guardado, ou o que está na tela?", porque: "O & junta o valor guardado. Data é guardada como número de dias, e o formato não vai junto." },
        { id: "5i5", forma: "situacao", roteiro: "e05-sit-sala" }
      ],
      cores: [
        { id: "5j1", tipo: "cores", forma: "fazer", cfg: {}, cena: ["O TOTAL de {X} não bate com QTD vezes PREÇO."], pergunta: "Abra a fórmula e troque o endereço errado." },
        { id: "5j2", tipo: "cores", forma: "escolha", cfg: { falta: 1 }, cena: ["O TOTAL está baixo. A fórmula está aberta com F2."], pergunta: "Que mês ficou de fora?", dica: "Procure o mês sem cor." },
        { id: "5j3", tipo: "cores", forma: "fazer", cfg: { falta: 1 }, cena: ["O TOTAL deveria somar os três meses, e está baixo."], pergunta: "Abra a fórmula e conserte.", dica: "Abra com F2. Que mês ficou sem cor?" },
        { id: "5j4", tipo: "cores", forma: "escolha", cfg: {}, cena: ["Alguém abriu a fórmula só para olhar, e vai apertar Esc."], pergunta: "O que o Esc faz?", dica: "Esc é a saída de emergência.", porque: "Esc fecha a fórmula do jeito que ela estava. Clicar em outra célula com a fórmula aberta troca o endereço." }
      ],
      verForm: [
        { id: "5k1", tipo: "verForm", forma: "fazer", cfg: {}, cena: ["Um dos totais foi digitado à mão, e todos parecem iguais."], pergunta: "Mostre as fórmulas e troque o total digitado." },
        { id: "5k2", tipo: "verForm", forma: "escolha", cfg: {}, cena: ["As fórmulas estão à mostra."], pergunta: "Que item tem o total digitado à mão?" },
        { id: "5k3", tipo: "verForm", forma: "fazer", cfg: { volta: 1 }, cena: ["As colunas ficaram largas, e no TOTAL só aparecem fórmulas."], pergunta: "Volte a ver os resultados.", dica: "O mesmo atalho liga e desliga." },
        { id: "5k4", forma: "situacao", roteiro: "e05-sit-vistoria" }
      ],
      erros: [
        { id: "5l1", tipo: "erros", forma: "fazer", cfg: {}, cena: ["{X} deu #DIV/0!. São {N} caixas."], pergunta: "Conserte sem mexer na fórmula." },
        { id: "5l2", tipo: "erros", forma: "escolha", cfg: {}, cena: ["Uma linha da coluna CADA mostra {E}."], pergunta: "Qual é a causa?", dica: "Olhe a célula que a fórmula usa, na mesma linha." },
        { id: "5l3", tipo: "erros", forma: "fazer", cfg: { texto: 1 }, cena: ["{Y} deu #VALOR!. São {M} caixas."], pergunta: "Conserte sem mexer na fórmula." },
        { id: "5l4", tipo: "erros", forma: "fazer", cfg: { dois: 1 }, cena: ["{X} tem {N} caixas, e {Y} tem {M}."], pergunta: "Conserte os dois erros." },
        { id: "5l5", forma: "situacao", roteiro: "e05-sit-tres-erros" }
      ]
    },
    fases: [
      { nome: "Banca das Contas", parte: "Fazer contas", reg: 0, lugar: 4, novos: ["comeca", "aponta"], bichos: ["ogro", "senta", "risquinho"], lutas: [["comeca", "5a1", 0], ["comeca", "5a2", 1], ["aponta", "5b1", 0], ["aponta", "5b2", 1], ["comeca", "5a3", 1], ["aponta", "5b4", 1], ["moeda", "*", 2]], chefe: { nome: "Senta-em-Cima do Preço", bicho: "senta", rodadas: [["comeca", "5a4"], ["aponta", "5b3"], ["aponta", "5b5"], ["aponta", "5b6"]] } },
      { nome: "Esteira das Fórmulas", parte: "Escrever uma vez", reg: 1, lugar: 6, novos: ["levar", "blocoF"], bichos: ["repeteco", "centolinha", "torre"], lutas: [["levar", "5c1", 0], ["levar", "5c2", 1], ["blocoF", "5d1", 0], ["blocoF", "5d3", 1], ["levar", "5c3", 1], ["alcaDupla", "*", 2], ["blocoF", "5d2", 1]], chefe: { nome: "Repeteco das Contas", bicho: "repeteco", rodadas: [["levar", "5c4"], ["blocoF", "5d5"], ["levar", "5c5"]] } },
      { nome: "Cofre das Somas", parte: "Escrever uma vez", reg: 2, lugar: 9, novos: ["autossoma", "cruzada"], bichos: ["torre", "meio", "fantasma"], lutas: [["autossoma", "5e1", 0], ["autossoma", "5e5", 1], ["cruzada", "5f1", 0], ["autossoma", "5e2", 1], ["cruzada", "5f3", 1], ["contaCola", "*", 2], ["autossoma", "5e3", 2]], chefe: { nome: "Torrinha das Somas", bicho: "torre", rodadas: [["cruzada", "5f2"], ["autossoma", "5e4"], ["cruzada", "5f4"]] } },
      { nome: "Forja das Potências", parte: "Montar certo", reg: 3, lugar: 7, novos: ["ordemConta", "potencia"], bichos: ["trocaletra", "guarda", "placa"], lutas: [["ordemConta", "5g1", 0], ["ordemConta", "5g2", 1], ["potencia", "5h1", 0], ["potencia", "5h2", 1], ["ordemConta", "5g3", 1], ["porcento", "*", 2], ["potencia", "5h4", 1]], chefe: { nome: "Trocaletra da Ordem", bicho: "trocaletra", rodadas: [["ordemConta", "5g4"], ["potencia", "5h5"], ["ordemConta", "5g5"]] } },
      { nome: "Salão dos Crachás", parte: "Juntar e enxergar", reg: 1, lugar: 8, novos: ["juntar", "cores"], bichos: ["bruxa", "fantasma", "repeteco"], lutas: [["juntar", "5i1", 0], ["juntar", "5i2", 1], ["cores", "5j1", 0], ["cores", "5j2", 1], ["juntar", "5i3", 1], ["data", "*", 2], ["cores", "5j4", 1]], chefe: { nome: "Bruxa dos Crachás", bicho: "bruxa", rodadas: [["juntar", "5i4"], ["cores", "5j3"], ["juntar", "5i5"]] } },
      { nome: "Sala da Vistoria", parte: "Achar o erro", reg: 2, lugar: 5, novos: ["verForm", "erros"], bichos: ["gosma", "placa", "ogro"], lutas: [["verForm", "5k1", 0], ["erros", "5l1", 0], ["erros", "5l2", 1], ["verForm", "5k2", 1], ["erros", "5l3", 1], ["geral", "*", 2], ["verForm", "5k3", 1]], chefe: { nome: "Placa dos Erros", bicho: "placa", rodadas: [["erros", "5l4"], ["verForm", "5k4"], ["erros", "5l5"]] } },
      { nome: "O Ogro da Conta Errada", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["torre", "bruxa", "guarda", "gosma"], semNome: true, lutas: [["levar", "*", 2], ["autossoma", "*", 2], ["classifica", "*", 2], ["juntar", "*", 2], ["potencia", "*", 2]], chefe: { nome: "Ogro da Conta Errada", bicho: "ogro", rodadas: [["aponta", "*"], ["ordemConta", "*"], ["cores", "*"], ["cruzada", "*"], ["erros", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
