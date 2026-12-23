/* Bloco 19 · E19 Buscas avançadas e endereços. Uma tabela à esquerda, a pergunta à direita. A fórmula errada sempre dá outra resposta em pelo menos uma linha à vista. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco;
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, registra, quanto, folhaL, leva, uma, qualF } = CA1.KIT, marca = CA1.KIT.marca;
  const seg = (n, k) => Array.from({ length: n }, (_, i) => i + (k || 0)), LET = "ABCDEFG", sob = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return [...S]; };
  /* tabela em B2, e ao lado, na coluna c, os pedidos com a última coluna para responder */
  const lado = (r, cab, L, c, cab2, R, larg) => {
    const c0 = LET.indexOf(c), z = c0 + cab2.length - 1, d = folhaL(r, cab, L, LET[z] + "3", Object.assign({ B: 1.1, C: 1, [LET[c0 - 1]]: .3 }, larg)), A = d.abas[0];
    cab2.forEach((t, j) => { A.cel[LET[c0 + j] + 2] = t; A.tom[LET[c0 + j] + 2] = "cab"; R.forEach((l, i) => { const id = LET[c0 + j] + (3 + i); if (j < cab2.length - 1) { A.cel[id] = l[j]; A.tom[id] = "cheia"; } }); });
    return marca(d, R.map((_, i) => LET[z] + (3 + i)));
  };
  const COD = (r, n) => sob(r, n, 11, 99).map((v) => um(r, ["K", "L", "M", "T"]) + v), MES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"], DIA = ["SEG", "TER", "QUA", "QUI", "SEX"], PC = ["pino", "mola", "rebite", "porca", "bucha", "eixo"], A3 = (i, a, b) => "$" + a + "$3:$" + b + "$" + i, SEIS = { cols: 6 }, CINCO = { cols: 5 };
  /* quem pede o quê, sem repetir e nunca na ordem da lista */
  const pedidos = (r, L, n) => { let Q; do Q = nomes(r, n, L); while (Q.every((q, i) => q === L[i])); return Q; };

  registra({
    corresp(r, f) {
      const G = nomes(r, 4, GENTE), C = (a, b, z) => "=CORRESP(" + a + ";" + b + (z === undefined ? ";0" : z) + ")";
      if (f.deitada) { const M = nomes(r, 4, MES); return uma(r, () => { const d = folhaL(r, ["", ...nomes(r, 4, MES)], [["CUSTO", ...sob(r, 4, 11, 99)]], "C6", { B: 1.1 }), A = d.abas[0], m = A.cel[um(r, ["D2", "E2", "F2"])]; delete A.cel.B2; Object.assign(A.cel, { B5: "MÊS", C5: "POSIÇÃO", B6: m }); Object.assign(A.tom, { B5: "cab", C5: "cab", B6: "cheia", C6: "destino" }); return { def: d, F: [C("B6", "C2:F2"), C("B6", "B2:F2"), C("B6", "C3:F3"), "=ÍNDICE(C2:F2;B6)"], troca: { M: m } }; }, SEIS); }
      if (f.forma === "escolha") {
        const k = ent(r, 1, 3), fora = GENTE.find((g) => !G.includes(g)), q = f.fora ? fora : G[k], d = lado(r, ["FILA"], G.map((g) => [g]), "D", ["QUEM", "POSIÇÃO"], [[q]]);
        return quanto(r, d, C("D3", "B3:B6"), f.fora ? [0, 4] : [k + 3, k], Object.assign({ troca: { N: q } }, CINCO));
      }
      if (f.junta) { const N = nomes(r, 4, PC), d = lado(r, ["PEÇA"], N.map((g) => [g]), "D", ["PEÇA", "GAVETA"], pedidos(r, N, 3).map((q) => [q])); return leva(r, () => ({ livre: 1, def: d, F: [C("D3", "$B$3:$B$6"), C("D3", "$B$2:$B$6"), C("$D$3", "$B$3:$B$6")] }), CINCO); }
      const d = lado(r, ["FILA"], G.map((g) => [g]), "D", ["QUEM", "POSIÇÃO"], pedidos(r, G, 3).map((q) => [q]));
      return leva(r, () => ({ livre: 1, def: d, F: [C("D3", "$B$3:$B$6"), C("D3", "B3:B6"), C("$B$3:$B$6", "D3")] }), CINCO);
    },
    indice(r, f) {
      const G = nomes(r, 4, GENTE), I = (a, b) => "=ÍNDICE(" + a + ";" + b + ")";
      if (f.ultimo) return uma(r, () => { const L = nomes(r, ent(r, 3, 5), PC), d = lado(r, ["PEDIDO"], L.map((g) => [g]), "D", ["ÚLTIMO"], [[]], { D: 1.1 }); return { def: d, F: [I("B3:B10", "CONT.VALORES(B3:B10)"), "=CONT.VALORES(B3:B10)", I("B3:B10", "1"), I("B3:B10", "8")] }; }, CINCO);
      if (f.forma === "escolha") { const n = f.fora ? ent(r, 5, 7) : ent(r, 2, 3), d = lado(r, ["FILA"], G.map((g) => [g]), "D", ["Nº", "QUEM"], [[n]]); return f.fora ? quanto(r, d, I("B3:B6", "D3"), [G[3], 0], Object.assign({ troca: { N: n } }, CINCO)) : qualF(r, () => ({ def: d, F: [I("B3:B6", "D3"), I("B2:B6", "D3"), I("B4:B6", "D3")], troca: { N: n } }), CINCO); }
      if (f.varios) { const Q = pedidos(r, [1, 2, 3, 4], 3), d = lado(r, ["TIME"], G.map((g) => [g]), "D", ["Nº", "QUEM"], Q.map((q) => [q])); return leva(r, () => ({ livre: 1, def: d, F: [I("$B$3:$B$6", "D3"), I("B3:B6", "D3"), I("$B$2:$B$6", "D3")] }), CINCO); }
      return uma(r, () => { const n = ent(r, 2, 4); return { def: lado(r, ["FILA"], G.map((g) => [g]), "D", ["Nº", "QUEM"], [[n]]), F: [I("B3:B6", "D3"), I("B2:B6", "D3"), I("B4:B7", "D3"), "=CORRESP(D3;B3:B6;0)"], troca: { N: n } }; }, CINCO);
    },
    duplaIC(r, f) {
      const G = nomes(r, 4, PC), K = COD(r, 4), D = (b, c, l) => "=ÍNDICE(" + b + ";CORRESP(E3;" + c + ";0))";
      if (f.maior || f.menor) return uma(r, () => { const N = nomes(r, 4, f.menor ? FEIRA : GENTE), V = sob(r, 4, 11, 99), F = f.menor ? "MÍNIMO" : "MÁXIMO", d = lado(r, f.menor ? ["ITEM", "R$"] : ["NOME", "PONTOS"], N.map((g, i) => [g, V[i]]), "E", ["QUEM"], [[]], { E: 1.2 }); if (f.menor) d.abas[0].cel.E2 = "ITEM"; return { def: d, F: ["=ÍNDICE(B3:B6;CORRESP(" + F + "(C3:C6);C3:C6;0))", "=" + F + "(C3:C6)", "=CORRESP(" + F + "(C3:C6);C3:C6;0)", "=ÍNDICE(B3:B6;" + F + "(C3:C6))"] }; }, CINCO);
      if (f.forma === "escolha") {
        const k = ent(r, 1, 2), d = lado(r, ["CÓD", "PEÇA"], G.map((g, i) => [K[i], g]), "E", ["PEÇA", f.passo ? "POSIÇÃO" : "CÓD"], [[G[k]]]);
        if (f.passo) return quanto(r, d, "=CORRESP(E3;C3:C6;0)", [K[k], k + 3], Object.assign({ troca: { N: G[k] } }, SEIS));
        return qualF(r, () => ({ def: d, F: f.torta ? [D("B3:B6", "C2:C6"), D("B3:B6", "C3:C6"), "=CORRESP(E3;C3:C6;0)"] : [D("B3:B6", "C3:C6"), D("B2:B6", "C3:C6"), "=CORRESP(E3;C3:C6;0)"], troca: { N: G[k] } }), SEIS);
      }
      const d = lado(r, ["CÓD", "PEÇA"], G.map((g, i) => [K[i], g]), "E", ["PEÇA", "CÓD"], pedidos(r, G, 3).map((q) => [q])), b = A3(6, "B", "B"), c = A3(6, "C", "C");
      return leva(r, () => ({ livre: 1, def: d, F: [D(b, c), D(b, "$C$2:$C$6"), "=CORRESP(E3;" + c + ";0)"] }), SEIS);
    },
    cruzaIC(r, f) {
      const km = f.km, LN = km ? nomes(r, 3, ["Itu", "Mogi", "Poá", "Santos"]) : f.cam ? ["azul", "preto", "cinza"] : ["A", "B", "C"], CN = km ? nomes(r, 3, ["Rio", "Natal", "Bauru", "Belém"]) : f.cam ? ["P", "M", "G"] : nomes(r, 3, DIA), rot = km ? ["DE", "PARA", "KM"] : f.cam ? ["COR", "TAM", "QTD"] : ["TURNO", "DIA", "PEÇAS"];
      const base = (V, i, j) => { const d = folhaL(r, ["", ...CN], LN.map((l, a) => [l, ...V.slice(a * 3, a * 3 + 3)]), "D8", { B: 1.1 }), A = d.abas[0]; delete A.cel.B2; LN.forEach((_, a) => { A.tom["B" + (3 + a)] = "cab"; }); rot.forEach((t, k) => { A.cel["BCD"[k] + 7] = t; A.tom["BCD"[k] + 7] = "cab"; }); A.cel.B8 = LN[i]; A.cel.C8 = CN[j]; A.tom.B8 = A.tom.C8 = "cheia"; A.tom.D8 = "destino"; return d; };
      const X = (m, a, b) => "=ÍNDICE(" + m + ";" + a + ";" + b + ")", L = "CORRESP(B8;B3:B5;0)", C = "CORRESP(C8;C2:E2;0)", O = { cols: 5, linhas: 8 };
      if (f.forma === "escolha") return qualF(r, () => { const a = ent(r, 1, 3), b = a % 3 + 1, d = base(sob(r, 9, 11, 99), ent(r, 0, 2), ent(r, 0, 2)); ["B7", "C7", "B8", "C8"].forEach((id) => { delete d.abas[0].cel[id]; delete d.abas[0].tom[id]; }); return { def: d, F: [X("C3:E5", a, b), X("C3:E5", b, a), X("B2:E5", a, b)], troca: { L: a, C: b } }; }, O);
      if (f.muda) { const V = sob(r, 9, 11, 99), [i, i2] = nomes(r, 2, [0, 1, 2]), [j, j2] = nomes(r, 2, [0, 1, 2]), d = base(V, i, j); d.abas[0].cel.D8 = "=INDEX(C3:E5,MATCH(B8,B3:B5,0),MATCH(C8,C2:E2,0))"; delete d.abas[0].tom.D8; d.cursor = "B8"; const a = poe(LN[i2], "B8"), b = poe(CN[j2], "C8"); return pede(d, [a, b], Object.assign({ baralho: mistura(r, [a, b, poe(V[i2 * 3 + j2], "D8"), poe(CN[j2], "C2")]), troca: { L: LN[i2], C: CN[j2] } }, O)); }
      return uma(r, () => { const i = ent(r, 0, 2), j = ent(r, 0, 2); return { def: base(sob(r, 9, 11, 99), i, j), F: [X("C3:E5", L, C), X("C3:E5", C, L), X("B2:E5", L, C), X("C3:E5", "B8", "C8")], troca: { L: LN[i], C: CN[j] } }; }, O);
    },
    procxFaixa(r, f) {
      const X = (m, t) => "=PROCX(E3;" + (t ? "$B$3:$B$5;$C$3:$C$5" : "B3:B5;C3:C5") + (m === "" ? "" : ";;" + m) + ")", ate = !f.partir, B = ate ? [10, 30, 60].map((v) => v + um(r, [0, 5])) : [0, 100 * ent(r, 1, 2), 100 * ent(r, 4, 6)], V = ate ? [12, 20, 35].map((v) => v + ent(r, 0, 5)) : [0, 5, 10].map((v) => v + (v ? ent(r, 0, 3) : 0));
      const cab = ate ? ["ATÉ KM", "FRETE"] : ["A PARTIR DE", "DESC. %"], c2 = ate ? ["KM", "FRETE"] : ["COMPRA", "DESC. %"], LG = ate ? {} : { B: 1.7, C: 1.1, E: 1.1, F: 1.1 };
      if (f.forma === "escolha") {
        const q = f.passou ? B[2] + ent(r, 5, 40) : f.bem ? B[1] : ent(r, B[0] + 1, B[1] - 1), d = lado(r, cab, B.map((b, i) => [b, V[i]]), "E", c2, [[q]], LG), o = Object.assign({ troca: { N: q } }, SEIS);
        return f.passou ? quanto(r, d, X("1"), [V[2], 0], o) : quanto(r, d, X(f.menos ? "-1" : "1"), f.bem ? [V[0], V[2]] : [V[f.menos ? 1 : 0], "#N/D"], o);
      }
      const Q = ate ? [ent(r, 1, B[0] - 1), ent(r, B[0] + 1, B[1] - 1), ent(r, B[1] + 1, B[2] - 1)] : [ent(r, 10, B[1] - 1), ent(r, B[1] + 1, B[2] - 1), ent(r, B[2] + 1, B[2] + 300)];
      const d = lado(r, cab, B.map((b, i) => [b, V[i]]), "E", c2, mistura(r, Q).map((q) => [q]), LG); return leva(r, () => ({ livre: 1, def: d, F: ate ? [X("1", 1), X("-1", 1), X("", 1)] : [X("-1", 1), X("1", 1), X("", 1)] }), SEIS);
    },
    procxFim(r, f) {
      const X = (z, t) => "=PROCX(E3;" + (t ? "$B$3:$B$7;$C$3:$C$7" : "B3:B7;C3:C7") + z + ")", loja = f.preco, N = loja ? nomes(r, 2, ["Sul", "Norte", "Leste"]) : nomes(r, 2, PC), O = () => { let L; do L = mistura(r, [N[0], N[0], N[0], N[1], N[1]]); while (L[4] === L[3]); return L; };
      const cab = loja ? ["LOJA", "R$"] : ["PEÇA", "LOTE"], c2 = loja ? ["LOJA", "ATUAL"] : ["PEÇA", "ÚLTIMO"], val = () => loja ? sob(r, 5, 11, 99) : sob(r, 5, 1, 9).sort((a, b) => a - b).map((v) => "L" + v);
      const monta = (R) => { const L = O(), V = val(); return lado(r, cab, L.map((g, i) => [g, V[i]]), "E", c2, R(L).map((q) => [q])); }, ULT = (t) => t ? "=ÍNDICE($C$3:$C$7;CONT.VALORES($C$3:$C$7))" : "=ÍNDICE(C3:C7;CONT.VALORES(C3:C7))";
      const G = (t, fim) => fim ? [X(";;0;-1", t), X("", t), ULT(t)] : [X("", t), X(";;0;-1", t), ULT(t)];
      if (f.forma === "escolha") return qualF(r, () => ({ def: monta((L) => [L[3]]), F: G(0, f.fim) }), SEIS);
      if (loja) return uma(r, () => ({ def: monta((L) => [L[3]]), F: G(0, 1).concat("=MÁXIMO(C3:C7)") }), SEIS);
      return leva(r, () => ({ def: monta((L) => [L[3], L[4]]), F: G(1, 1) }), SEIS);
    },
    procxCuringa(r, f) {
      const X = (q, m, t) => "=PROCX(" + q + ";" + (t ? "$B$3:$B$5;$C$3:$C$5" : "B3:B5;C3:C5") + (m ? ";;2" : "") + ")", DOIS = '"*"&E3&"*"', LG = { B: 2, C: .8 };
      const desc = [["Bucha", "nylon"], ["Pino", "aço"], ["Mola", "inox"], ["Porca", "latão"], ["Anel", "cobre"]];
      if (f.dois) { const d = nomes(r, 1, GENTE)[0], S = nomes(r, 3, ["Lima", "Melo", "Reis", "Cruz", "Dias"]), F = sob(r, 3, 201, 899), g = nomes(r, 1, GENTE.filter((x) => x !== d))[0], L = mistura(r, [1, 2]).concat(0).map((i) => i ? [d + " " + S[i], F[i]] : [g + " " + S[0], F[0]]), D = lado(r, ["NOME", "RAMAL"], mistura(r, [L[2], L[0]]).concat([L[1]]), "E", ["PEDAÇO", "RAMAL"], [[d]], LG); return quanto(r, D, X(DOIS, 1), [L[1][1], "#N/D"], Object.assign({ troca: { N: d } }, SEIS)); }
      if (f.comeco) return uma(r, () => { const p = um(r, ["MT", "SX", "KR"]), o = um(r, ["AB", "ZT", "QL"]), n = sob(r, 3, 11, 99), V = sob(r, 3, 101, 899), d = lado(r, ["CÓDIGO", "PREÇO"], [[o + n[0] + p, V[0]], [p + n[1] + o, V[1]], [o + n[2], V[2]]], "E", ["COMEÇO", "PREÇO"], [[p]], { B: 1.4 }); return { def: d, F: [X('E3&"*"', 1), X(DOIS, 1), X("E3", 1), '=CORRESP(E3&"*";B3:B5;0)'], troca: { P: p } }; }, SEIS);
      const T = nomes(r, 3, desc), nome = T.map(([a, b]) => a + " de " + b + " " + ent(r, 3, 12)), K = sob(r, 3, 101, 899);
      if (f.forma === "escolha") { const k = ent(r, 0, 2), d = lado(r, ["PEÇA", "CÓD"], nome.map((n, i) => [n, K[i]]), "E", ["PEDAÇO", "CÓD"], [[T[k][1]]], LG); return quanto(r, d, X(DOIS, 0), [K[k], 0], Object.assign({ troca: { N: T[k][1] } }, SEIS)); }
      const Q = pedidos(r, T.map((t) => t[1]), 2);
      if (f.pos) { const d = lado(r, ["PEÇA", "CÓD"], nome.map((n, i) => [n, K[i]]), "E", ["PEDAÇO", "POSIÇÃO"], Q.map((q) => [q]), LG); return leva(r, () => ({ livre: 1, def: d, F: ["=CORRESP(" + DOIS + ";$B$3:$B$5;0)", "=CORRESP(E3;$B$3:$B$5;0)", X(DOIS, 1, 1)] }), SEIS); }
      const d = lado(r, ["PEÇA", "CÓD"], nome.map((n, i) => [n, K[i]]), "E", ["PEDAÇO", "CÓD"], Q.map((q) => [q]), LG); return leva(r, () => ({ livre: 1, def: d, F: [X(DOIS, 1, 1), X('"*E3*"', 1, 1), X(DOIS, 0, 1)] }), SEIS);
    },
    desloc(r, f) {
      const D = (...a) => "DESLOC(" + a.join(";") + ")", O = { cols: 6 };
      if (f.ultimos) return uma(r, () => { const n = ent(r, 5, 6), V = sob(r, n, 2, 40), d = lado(r, ["DIA", "PEÇAS"], V.map((v, i) => [i + 1, v]), "E", ["3 ÚLTIMOS"], [[]], { B: .8, E: 1.4 }); return { def: d, F: ["=SOMA(" + D("C3", "CONT.NÚM(C3:C10)-3", 0, 3, 1) + ")", "=SOMA(" + D("C3", 0, 0, 3, 1) + ")", "=SOMA(" + D("C3", 1, 0, 3, 1) + ")", "=SOMA(" + D("C3", "CONT.NÚM(C3:C10)", 0, 3, 1) + ")"] }; }, CINCO);
      if (f.bloco) return qualF(r, () => { const V = sob(r, 5, 2, 30), a = ent(r, 1, 2), d = lado(r, ["DIA", "PEÇAS"], V.map((v, i) => [i + 1, v]), "E", ["SOMA"], [[]], { B: .8 }); return { def: d, F: ["=SOMA(" + D("C3", a, 0, 2, 1) + ")", "=SOMA(" + D("C3", 0, 0, 2, 1) + ")", "=SOMA(" + D("C3", a - 1, 0, 3, 1) + ")"], troca: { A: a } }; }, CINCO);
      const T = nomes(r, 9, ["pá", "vela", "corda", "arco", "luva", "bota", "elmo", "sino", "mapa", "saco", "fole"]), base = () => { const d = folhaL(r, ["1", "2", "3"], seg(3).map((i) => T.slice(i * 3, i * 3 + 3)), "F3", { B: 1, C: 1, D: 1, E: .3 }), A = d.abas[0]; ["B2", "C2", "D2"].forEach((id, i) => { A.cel[id] = "P" + (i + 1); }); A.cel.F2 = "PEGOU"; A.tom.F2 = "cab"; A.tom.F3 = "destino"; return d; };
      if (f.fora) { const n = ent(r, 3, 6); return quanto(r, base(), "=" + D("B3", -n, 0), ["P1", T[0]], Object.assign({ troca: { N: n } }, O)); }
      const a = ent(r, 0, 2), b = a === 1 ? um(r, [0, 2]) : a ? um(r, [0, 1]) : um(r, [1, 2]), alvo = T[a * 3 + b], F = ["=" + D("B3", a, b), "=" + D("B3", b, a), "=" + D("B3", a + 1, b + 1), "=" + D("B3", a + 1, b)];
      if (f.forma === "escolha") return qualF(r, () => ({ def: base(), F, troca: { A: a, B: b } }), O);
      return uma(r, () => ({ def: base(), F, troca: { X: alvo } }), O);
    },
    indireto(r, f) {
      const N = nomes(r, 2, ["SUL", "NORTE", "LESTE", "OESTE"]), V = [sob(r, 3, 2, 20), sob(r, 3, 21, 60)], F = f.maior ? "MÁXIMO" : "SOMA", soma = (L) => L.reduce((a, b) => a + b, 0);
      const base = (Q, rot) => { const d = lado(r, N, seg(3).map((i) => [V[0][i], V[1][i]]), "E", ["ONDE", rot || "TOTAL"], Q.map((q) => [q])); d.nomes = { [N[0]]: "Planilha1!$B$3:$B$5", [N[1]]: "Planilha1!$C$3:$C$5" }; return d; };
      if (f.endereco) return uma(r, () => { const e = um(r, ["B4", "B5", "C4", "C5"]); return { def: base([e], "VALOR"), F: ["=INDIRETO(E3)", "=E3", "=SOMA(E3)", "=CORRESP(E3;B3:B5;0)"], troca: { E: e } }; }, SEIS);
      if (f.forma === "escolha") {
        const k = ent(r, 0, 1);
        if (f.muda) { const d = base([N[k]]); d.abas[0].cel.F3 = "=SUM(INDIRECT(E3))"; d.cursor = "E3"; return quanto(r, d, poe(N[1 - k], "E3"), [soma(V[k]), 0], Object.assign({ em: "F3", troca: { A: N[k], B: N[1 - k] } }, SEIS)); }
        if (f.erro) { const w = N[k] + "X"; return quanto(r, base([w]), "=SOMA(INDIRETO(E3))", [0, soma(V[k])], Object.assign({ troca: { W: w } }, SEIS)); }
        return quanto(r, base([N[k]]), "=SOMA(E3)", [soma(V[k]), "#REF!"], Object.assign({ troca: { A: N[k] } }, SEIS));
      }
      return leva(r, () => ({ livre: 1, def: base(mistura(r, N), f.maior ? "MAIOR" : "TOTAL"), F: ["=" + F + "(INDIRETO(E3))", "=" + F + "(E3)", "=" + F + '(INDIRETO("E3"))'] }), SEIS);
    },
    escolher(r, f) {
      const E = (n, L) => "=ESCOLHER(" + n + ";" + L.join(";") + ")", tx = (L) => L.map((s) => '"' + s + '"'), gira = (L) => L.slice(1).concat(L[0]);
      if (f.siglas) { const S = tx(["D", "S", "T", "Q", "Q", "S", "S"]); return leva(r, () => { const L = sob(r, 3, 0, 27).map((d) => P.serialData(2027, 3, 1) + d), d = marca(folhaL(r, ["DATA", "DIA"], L.map((v) => [v, ""]), "C3", { B: 1.2 }), ["C3", "C4", "C5"]); d.abas[0].nf = { "B3:B5": "dd/mm/yyyy" }; return { def: d, F: [E("DIA.DA.SEMANA(B3)", S), E("DIA.DA.SEMANA(B3)", gira(S)), "=DIA.DA.SEMANA(B3)"] }; }, CINCO); }
      if (f.bonus) return leva(r, () => { const V = seg(3).map(() => ent(r, 10, 40) * 100), d = marca(folhaL(r, ["NÍVEL", "SALÁRIO", "BÔNUS"], mistura(r, [1, 2, 3]).map((n, i) => [n, V[i], ""]), "D3", {}), ["D3", "D4", "D5"]), p = ["10%", "20%", "30%"]; return { def: d, F: ["=C3*" + E("B3", p).slice(1), "=" + E("B3", p).slice(1), "=C3*B3"] }; }, CINCO);
      const T = f.sinal ? ["verde", "amarelo", "vermelho"] : ["Manhã", "Tarde", "Noite"], rot = f.sinal ? ["SINAL", "COR"] : ["TURNO", "NOME"];
      if (f.forma === "escolha") { const n = f.fora ? ent(r, 4, 6) : ent(r, 1, 3), d = folhaL(r, rot, [[n, ""]], "C3", { C: 1.3 }); return quanto(r, d, E("B3", tx(T)), f.fora ? [T[2], T[0]] : T.filter((t, i) => i !== n - 1), Object.assign({ troca: { N: n } }, CINCO)); }
      return leva(r, () => ({ def: marca(folhaL(r, rot, mistura(r, [1, 2, 3]).map((n) => [n, ""]), "C3", { C: 1.4 }), ["C3", "C4", "C5"]), F: [E("B3", tx(T)), E("B3", tx(T.slice().reverse())), E("B3", tx(gira(T)))] }), CINCO);
    }
  });

  CA1.BLOCOS.push({
    id: "E19", encontro: 19, nome: "Buscas e endereços", titulo: "Grande Arquivo do Reino",
    comandos: {
      corresp: { nome: "Em que lugar da lista está", licao: "e19-corresp", teclas: "=CORRESP(…;0)", golpe: ["Bússola", "raio", "CORRESP"], bicho: "guarda", vilao: "Guarda da Fila", outros: [["repeteco", "Repeteco da Posição"]],
        faz: "Diz em que posição da lista está o que você procura.", onde: "Vaga, gaveta, lugar na fila.", dica: "Conte a partir da primeira linha da lista, não da planilha.", porque: "A lista começa na primeira linha de dados e fica travada com $. O 0 no fim quer dizer igual." },
      indice: { nome: "O que há nessa posição", licao: "e19-indice", teclas: "=ÍNDICE(…;…)", golpe: ["Índice", "corte", "ÍNDICE"], bicho: "placa", vilao: "Placa dos Números", outros: [["guarda", "Guarda do Terceiro"]],
        faz: "Vai até a posição que você disser e traz o que está lá.", onde: "O 3º da lista, o último pedido.", dica: "Onde a lista começa? O cabeçalho não conta.", porque: "ÍNDICE recebe a lista e o número. Se a lista começa no cabeçalho, tudo sai uma linha para cima." },
      duplaIC: { nome: "ÍNDICE com CORRESP", licao: "e19-dupla", teclas: "ÍNDICE(…;CORRESP(…))", golpe: ["Dupla", "chuva", "ÍNDICE + CORRESP"], bicho: "meio", vilao: "Meio-a-Meio das Colunas", outros: [["placa", "Placa do Código"]],
        faz: "A CORRESP acha a linha, e o ÍNDICE vai até ela.", onde: "Buscar para a esquerda, em qualquer Excel.", dica: "Primeiro pergunte a posição, depois peça o dado.", porque: "As duas listas precisam começar e acabar nas mesmas linhas. Senão, vem o dado do vizinho." },
      cruzaIC: { nome: "Linha e coluna ao mesmo tempo", licao: "e19-cruzamento", teclas: "ÍNDICE(…;linha;coluna)", golpe: ["Cruzamento", "raio", "ÍNDICE"], bicho: "torre", vilao: "Torre dos Turnos", outros: [["centolinha", "Centolinha do Mapa"]],
        faz: "Pega o número onde uma linha cruza com uma coluna.", onde: "Turno e dia, cor e tamanho, de e para.", dica: "Linha primeiro, coluna depois.", porque: "O miolo não leva os títulos. A primeira CORRESP acha a linha, e a segunda acha a coluna." },
      procxFaixa: { nome: "A próxima faixa para cima", licao: "e19-faixa", teclas: "PROCX(…;;1)", golpe: ["Degrau", "corte", "PROCX"], bicho: "ogro", vilao: "Ogro do Frete", outros: [["gosma", "Gosma dos Descontos"]],
        faz: "Acha a faixa certa quando o número não está na tabela.", onde: "Frete até tantos km, desconto a partir de.", dica: "A tabela diz até, ou diz a partir de?", porque: "Até: o próximo maior, modo 1. A partir de: o próximo menor, modo -1. Sem modo, só vale o igual." },
      procxFim: { nome: "O último, e não o primeiro", licao: "e19-ultimo", teclas: "PROCX(…;;0;-1)", golpe: ["Retorno", "raio", "PROCX"], bicho: "repeteco", vilao: "Repeteco dos Lotes", outros: [["fantasma", "Fantasma do Preço Velho"]],
        faz: "Procura de baixo para cima e traz o mais novo.", onde: "Último lote, preço atual.", dica: "O novo entra embaixo. Por onde a busca começa?", porque: "O PROCX comum para no primeiro. Com 0 e -1 no fim, começa pelo último. O último da lista toda pode ser de outro item." },
      procxCuringa: { nome: "Achar por um pedaço da palavra", licao: "e19-curinga", teclas: "\"*\"&E3&\"*\"", golpe: ["Estrela", "chuva", "PROCX"], bicho: "bruxa", vilao: "Bruxa dos Pedaços", outros: [["oca", "Boca Oca do Nome"]],
        faz: "Procura quem tem aquele pedaço no nome.", onde: "Só disseram nylon, só sei o primeiro nome.", dica: "O asterisco vale por qualquer texto, mas precisa do modo 2.", porque: "Sem o modo 2 o PROCX procura um asterisco de verdade. O endereço fica fora das aspas: \"*\"&E3&\"*\"." },
      desloc: { nome: "Andar a partir de uma célula", licao: "e19-desloc", teclas: "=DESLOC(…;desce;anda)", golpe: ["Passos", "corte", "DESLOC"], bicho: "centolinha", vilao: "Centolinha Andarilha", outros: [["trocaletra", "Trocaletra dos Passos"]],
        faz: "Sai de uma célula, desce, anda e pega um bloco.", onde: "Os 3 últimos dias, sempre.", dica: "0 é ficar parado. Primeiro desce, depois anda.", porque: "DESLOC conta passos, e não linhas: na primeira linha o robô já está. Os dois últimos números são altura e largura." },
      indireto: { nome: "O endereço escrito numa célula", licao: "e19-indireto", teclas: "=INDIRETO(…)", golpe: ["Espelho", "raio", "INDIRETO"], bicho: "fantasma", vilao: "Fantasma do Galpão", outros: [["bruxa", "Bruxa do Nome Escrito"]],
        faz: "Lê o texto da célula e vai até o lugar que ele diz.", onde: "Escolher o galpão ou o mês pelo nome.", dica: "A célula tem uma palavra. Quer a palavra, ou o lugar que ela diz?", porque: "Sem INDIRETO, o Excel soma uma palavra, e dá 0. Com aspas em \"E3\", ele olha para a própria E3." },
      escolher: { nome: "O número escolhe a resposta", licao: "e19-escolher", teclas: "=ESCOLHER(…)", golpe: ["Alavanca", "chuva", "ESCOLHER"], bicho: "trocaletra", vilao: "Trocaletra dos Turnos", outros: [["ogro", "Ogro das Opções"]],
        faz: "O 1 traz a primeira opção, o 2 a segunda.", onde: "Turno, cor do sinal, sigla do dia.", dica: "A ordem das opções é a ordem dos números.", porque: "ESCOLHER conta as opções a partir do 1. Número maior que a lista dá #VALOR!." }
    },
    situacoes: {
      corresp: [
        { id: "19a1", tipo: "corresp", forma: "fazer", cfg: {}, cena: ["A lista é uma fila."], pergunta: "Em que posição está cada um?" },
        { id: "19a2", tipo: "corresp", forma: "escolha", cfg: {}, cena: ["Em E3 vai =CORRESP(D3;B3:B6;0). D3 tem {N}."], pergunta: "Quanto dá?", dica: "A posição é dentro da lista, não o número da linha." },
        { id: "19a3", tipo: "corresp", forma: "fazer", cfg: { deitada: 1 }, cena: ["Agora a lista está deitada, de C2 a F2."], pergunta: "Em que posição está {M}?" },
        { id: "19a4", tipo: "corresp", forma: "escolha", cfg: { fora: 1 }, cena: ["{N} não está na lista. Em E3 vai =CORRESP(D3;B3:B6;0)."], pergunta: "O que aparece?" },
        { id: "19a5", tipo: "corresp", forma: "fazer", cfg: { junta: 1 }, cena: ["As gavetas seguem a ordem da lista: a primeira peça na gaveta 1."], pergunta: "Em que gaveta está cada peça?" },
        { id: "19a6", forma: "situacao", roteiro: "e19-sit-vaga" }
      ],
      indice: [
        { id: "19b1", tipo: "indice", forma: "fazer", cfg: {}, cena: ["D3 diz a posição: {N}."], pergunta: "Traga quem está nela." },
        { id: "19b2", tipo: "indice", forma: "escolha", cfg: {}, cena: ["Em E3 vai =ÍNDICE(B3:B6;D3). D3 tem {N}."], pergunta: "Quem aparece?" },
        { id: "19b3", tipo: "indice", forma: "escolha", cfg: { fora: 1 }, cena: ["A lista tem 4 nomes. D3 pede o {N}º, com =ÍNDICE(B3:B6;D3)."], pergunta: "O que aparece?" },
        { id: "19b4", tipo: "indice", forma: "fazer", cfg: { ultimo: 1 }, cena: ["Todo dia entra um pedido embaixo."], pergunta: "Mostre sempre o último pedido." },
        { id: "19b5", tipo: "indice", forma: "fazer", cfg: { varios: 1 }, cena: ["O sorteio deu três números do time."], pergunta: "Quem é cada um?" }
      ],
      duplaIC: [
        { id: "19c1", tipo: "duplaIC", forma: "fazer", cfg: {}, cena: ["O CÓD está à esquerda da PEÇA, e PROCV não olha para trás."], pergunta: "Traga o CÓD de cada peça." },
        { id: "19c2", tipo: "duplaIC", forma: "escolha", cfg: { passo: 1 }, cena: ["Passo 1: em F3 vai =CORRESP(E3;C3:C6;0). E3 tem {N}."], pergunta: "Quanto dá?" },
        { id: "19c3", tipo: "duplaIC", forma: "escolha", cfg: {}, cena: ["E3 tem {N}. Em F3 vai =ÍNDICE(B3:B6;CORRESP(E3;C3:C6;0))."], pergunta: "O que aparece?" },
        { id: "19c4", tipo: "duplaIC", forma: "fazer", cfg: { maior: 1 }, cena: ["Quero o nome, e não os pontos."], pergunta: "Quem fez mais pontos?" },
        { id: "19c5", tipo: "duplaIC", forma: "escolha", cfg: { torta: 1 }, cena: ["Uma lista começa na linha 3 e a outra na 2: =ÍNDICE(B3:B6;CORRESP(E3;C2:C6;0)). E3 tem {N}."], pergunta: "O que aparece?" },
        { id: "19c6", tipo: "duplaIC", forma: "fazer", cfg: { menor: 1 }, cena: ["Os preços mudam toda semana."], pergunta: "Mostre o nome do item mais barato." },
        { id: "19c7", forma: "situacao", roteiro: "e19-sit-mais-caro" }
      ],
      cruzaIC: [
        { id: "19d1", tipo: "cruzaIC", forma: "fazer", cfg: {}, cena: ["O turno é {L}, e o dia é {C}."], pergunta: "Traga as PEÇAS do cruzamento." },
        { id: "19d2", tipo: "cruzaIC", forma: "escolha", cfg: {}, cena: ["Em D8 vai =ÍNDICE(C3:E5;{L};{C})."], pergunta: "Que número aparece?", dica: "O miolo começa em C3. Linha primeiro." },
        { id: "19d3", tipo: "cruzaIC", forma: "fazer", cfg: { muda: 1 }, cena: ["A fórmula já está em D8."], pergunta: "Agora pergunte pelo turno {L}, {C}." },
        { id: "19d4", tipo: "cruzaIC", forma: "fazer", cfg: { cam: 1 }, cena: ["São camisas por cor e tamanho. O pedido é {L}, {C}."], pergunta: "Quantas há?" },
        { id: "19d5", tipo: "cruzaIC", forma: "fazer", cfg: { km: 1 }, cena: ["A tabela dá os km entre as cidades."], pergunta: "Quantos km de {L} até {C}?" }
      ],
      procxFaixa: [
        { id: "19e1", tipo: "procxFaixa", forma: "fazer", cfg: {}, cena: ["A tabela diz ATÉ. O número da viagem não está nela."], pergunta: "Qual é o FRETE de cada uma?" },
        { id: "19e2", tipo: "procxFaixa", forma: "escolha", cfg: {}, cena: ["São {N} km. A busca usa o modo 1, o próximo maior."], pergunta: "Que FRETE aparece?" },
        { id: "19e3", tipo: "procxFaixa", forma: "fazer", cfg: { partir: 1 }, cena: ["Agora a tabela diz A PARTIR DE."], pergunta: "Qual é o desconto de cada compra?" },
        { id: "19e4", tipo: "procxFaixa", forma: "escolha", cfg: { passou: 1 }, cena: ["São {N} km, mais que a última faixa. O modo é 1."], pergunta: "O que aparece?" },
        { id: "19e5", tipo: "procxFaixa", forma: "escolha", cfg: { bem: 1 }, cena: ["São {N} km, um número que está na tabela. O modo é 1."], pergunta: "Que FRETE aparece?" },
        { id: "19e6", tipo: "procxFaixa", forma: "escolha", cfg: { partir: 1, menos: 1 }, cena: ["A compra é de {N}. O modo é -1, o próximo menor."], pergunta: "Que desconto aparece?" }
      ],
      procxFim: [
        { id: "19f1", tipo: "procxFim", forma: "fazer", cfg: {}, cena: ["Lote novo entra embaixo."], pergunta: "Qual é o último LOTE de cada peça?" },
        { id: "19f2", tipo: "procxFim", forma: "escolha", cfg: {}, cena: ["Em F3 vai =PROCX(E3;B3:B7;C3:C7), sem mais nada."], pergunta: "Que LOTE aparece?" },
        { id: "19f3", tipo: "procxFim", forma: "escolha", cfg: { fim: 1 }, cena: ["Em F3 vai =PROCX(E3;B3:B7;C3:C7;;0;-1)."], pergunta: "Que LOTE aparece?" },
        { id: "19f4", tipo: "procxFim", forma: "fazer", cfg: { preco: 1 }, cena: ["O preço atual é o último lançado da loja."], pergunta: "Traga o preço ATUAL." },
        { id: "19f5", forma: "situacao", roteiro: "e19-sit-robo" }
      ],
      procxCuringa: [
        { id: "19g1", tipo: "procxCuringa", forma: "fazer", cfg: {}, cena: ["Só disseram um pedaço do nome da peça."], pergunta: "Ache o CÓD de cada uma." },
        { id: "19g2", tipo: "procxCuringa", forma: "escolha", cfg: {}, cena: ["Em F3 vai =PROCX(\"*\"&E3&\"*\";B3:B5;C3:C5), sem o modo 2."], pergunta: "O que aparece?" },
        { id: "19g3", tipo: "procxCuringa", forma: "escolha", cfg: { dois: 1 }, cena: ["Há duas pessoas com {N}. A busca usa os asteriscos e o modo 2."], pergunta: "Que RAMAL aparece?" },
        { id: "19g4", tipo: "procxCuringa", forma: "fazer", cfg: { comeco: 1 }, cena: ["O código que quero começa com {P}. Outro tem {P} no fim."], pergunta: "Traga o PREÇO do que começa com {P}." },
        { id: "19g5", tipo: "procxCuringa", forma: "fazer", cfg: { pos: 1 }, cena: ["Aqui quero a posição, e não o código."], pergunta: "Em que posição está cada pedaço?" }
      ],
      desloc: [
        { id: "19h1", tipo: "desloc", forma: "fazer", cfg: {}, cena: ["O robô está em B3."], pergunta: "Faça ele pegar: {X}." },
        { id: "19h2", tipo: "desloc", forma: "escolha", cfg: {}, cena: ["Em F3 vai =DESLOC(B3;{A};{B})."], pergunta: "O que ele pega?", dica: "Primeiro desce, depois anda." },
        { id: "19h3", tipo: "desloc", forma: "fazer", cfg: { ultimos: 1 }, cena: ["Amanhã entra outro dia embaixo."], pergunta: "Some sempre os 3 últimos." },
        { id: "19h4", tipo: "desloc", forma: "escolha", cfg: { fora: 1 }, cena: ["Em F3 vai =DESLOC(B3;-{N};0): sobe {N} linhas."], pergunta: "O que aparece?" },
        { id: "19h5", tipo: "desloc", forma: "escolha", cfg: { bloco: 1 }, cena: ["Em E3 vai =SOMA(DESLOC(C3;{A};0;2;1)). O bloco tem 2 de altura."], pergunta: "Quanto dá?" },
        { id: "19h6", forma: "situacao", roteiro: "e19-sit-ultimos" }
      ],
      indireto: [
        { id: "19i1", tipo: "indireto", forma: "fazer", cfg: {}, cena: ["Cada galpão é um intervalo com nome. ONDE diz qual."], pergunta: "Some o galpão de cada linha." },
        { id: "19i2", tipo: "indireto", forma: "escolha", cfg: {}, cena: ["E3 tem a palavra {A}. Em F3 vai =SOMA(E3)."], pergunta: "Quanto dá?" },
        { id: "19i3", tipo: "indireto", forma: "escolha", cfg: { muda: 1 }, cena: ["F3 tem =SOMA(INDIRETO(E3)). Troco {A} por {B} em E3."], pergunta: "O que F3 mostra?" },
        { id: "19i4", tipo: "indireto", forma: "fazer", cfg: { endereco: 1 }, cena: ["E3 diz o endereço: {E}."], pergunta: "Traga o que está nesse endereço." },
        { id: "19i5", tipo: "indireto", forma: "escolha", cfg: { erro: 1 }, cena: ["E3 tem {W}, e nenhum intervalo tem esse nome. Em F3 vai =SOMA(INDIRETO(E3))."], pergunta: "O que aparece?" },
        { id: "19i6", tipo: "indireto", forma: "fazer", cfg: { maior: 1 }, cena: ["Os galpões têm nome, e ONDE diz qual."], pergunta: "Qual é o MAIOR valor de cada um?" },
        { id: "19i7", forma: "situacao", roteiro: "e19-sit-galpao" }
      ],
      escolher: [
        { id: "19j1", tipo: "escolher", forma: "fazer", cfg: {}, cena: ["1 é Manhã, 2 é Tarde, 3 é Noite."], pergunta: "Escreva o NOME de cada turno." },
        { id: "19j2", tipo: "escolher", forma: "escolha", cfg: { sinal: 1 }, cena: ["Em C3 vai =ESCOLHER(B3;\"verde\";\"amarelo\";\"vermelho\"). B3 tem {N}."], pergunta: "O que aparece?" },
        { id: "19j3", tipo: "escolher", forma: "escolha", cfg: { fora: 1 }, cena: ["São 3 opções, e B3 tem {N}. A fórmula é =ESCOLHER(B3;\"Manhã\";\"Tarde\";\"Noite\")."], pergunta: "O que aparece?" },
        { id: "19j4", tipo: "escolher", forma: "fazer", cfg: { siglas: 1 }, cena: ["DIA.DA.SEMANA dá 1 no domingo e 7 no sábado."], pergunta: "Escreva a sigla de cada dia." },
        { id: "19j5", tipo: "escolher", forma: "fazer", cfg: { bonus: 1 }, cena: ["Nível 1 ganha 10%, nível 2 ganha 20%, nível 3 ganha 30%."], pergunta: "Calcule o BÔNUS sobre o salário." }
      ]
    },
    fases: [
      { nome: "Fila do Arquivo", parte: "Posição", reg: 0, lugar: 9, novos: ["corresp", "indice"], bichos: ["guarda", "placa", "repeteco"], lutas: [["corresp", "19a2", 0], ["corresp", "19a1", 1], ["indice", "19b2", 0], ["indice", "19b1", 1], ["corresp", "19a4", 1], ["pedacos", "*", 2], ["indice", "19b3", 1]], chefe: { nome: "Guarda da Fila", bicho: "guarda", rodadas: [["corresp", "19a3"], ["indice", "19b4"], ["corresp", "19a5"], ["indice", "19b5"]] } },
      { nome: "Ponte das Duas Chaves", parte: "Posição", reg: 0, lugar: 4, novos: ["duplaIC", "cruzaIC"], bichos: ["meio", "torre", "placa"], lutas: [["duplaIC", "19c2", 0], ["duplaIC", "19c1", 1], ["cruzaIC", "19d2", 0], ["cruzaIC", "19d1", 1], ["duplaIC", "19c3", 1], ["arrumar", "*", 2], ["cruzaIC", "19d3", 1]], chefe: { nome: "Torre dos Turnos", bicho: "torre", rodadas: [["duplaIC", "19c4"], ["cruzaIC", "19d5"], ["duplaIC", "19c7"], ["cruzaIC", "19d4"]] } },
      { nome: "Doca dos Fretes", parte: "PROCX a fundo", reg: 1, lugar: 6, novos: ["procxFaixa", "procxFim"], bichos: ["ogro", "repeteco", "gosma"], lutas: [["procxFaixa", "19e2", 0], ["procxFaixa", "19e1", 1], ["procxFim", "19f2", 0], ["procxFim", "19f1", 1], ["procxFaixa", "19e4", 1], ["viraNumero", "*", 2], ["procxFim", "19f3", 1]], chefe: { nome: "Ogro do Frete", bicho: "ogro", rodadas: [["procxFaixa", "19e3"], ["procxFim", "19f4"], ["procxFaixa", "19e6"], ["procxFim", "19f5"]] } },
      { nome: "Trilha dos Asteriscos", parte: "Montar o endereço", reg: 1, lugar: 7, novos: ["procxCuringa", "desloc"], bichos: ["bruxa", "centolinha", "trocaletra"], lutas: [["procxCuringa", "19g1", 0], ["procxCuringa", "19g2", 1], ["desloc", "19h2", 0], ["desloc", "19h1", 1], ["procxCuringa", "19g3", 1], ["diaTrab", "*", 2], ["desloc", "19h4", 1]], chefe: { nome: "Bruxa dos Pedaços", bicho: "bruxa", rodadas: [["procxCuringa", "19g4"], ["desloc", "19h3"], ["procxCuringa", "19g5"], ["desloc", "19h6"]] } },
      { nome: "Galpão dos Espelhos", parte: "Montar o endereço", reg: 2, lugar: 8, novos: ["indireto", "escolher"], bichos: ["fantasma", "trocaletra", "bruxa"], lutas: [["indireto", "19i2", 0], ["indireto", "19i1", 1], ["escolher", "19j2", 0], ["escolher", "19j1", 1], ["indireto", "19i3", 1], ["textoFmt", "*", 2], ["escolher", "19j3", 1]], chefe: { nome: "Fantasma do Galpão", bicho: "fantasma", rodadas: [["indireto", "19i4"], ["escolher", "19j4"], ["indireto", "19i6"], ["escolher", "19j5"]] } },
      { nome: "O Arquivo Real", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["guarda", "torre", "ogro", "bruxa"], semNome: true, lutas: [["corresp", "*", 2], ["procxFaixa", "*", 2], ["achaEspaco", "*", 2], ["escolher", "*", 2], ["desloc", "*", 2]], chefe: { nome: "Senhor do Arquivo", bicho: "senhor", rodadas: [["duplaIC", "*"], ["procxFim", "*"], ["indireto", "*"], ["procxCuringa", "*"], ["cruzaIC", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
