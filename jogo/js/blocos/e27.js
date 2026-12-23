/* Bloco 27 · E27 A apuração final. Junta o curso inteiro: notas sem as pontas, pódio, medalhas, limpeza e telão. A última fase revisa todos os blocos. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco, Me = CA1.mesa;
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, ALCA, registra, quanto, calcula, folhaL } = CA1.KIT;
  const T5 = { cols: 5 }, T6 = { cols: 6 }, T7 = { cols: 7 }, sob = (r, n, a, b, p) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b) * (p || 1)); return [...S]; }, LET = "ABCDEFGH", LOJA = ["Sul", "Norte", "Leste", "Oeste"], UF = ["SP", "RJ", "MG", "BA"], PROVA = ["solda", "torno", "fresa", "robô"];
  const ig = (f, n) => n ? Object.assign(poe(f), { nome: n }) : poe(f), LG = { A: .3 };
  /* tabela em B2 e, depois de uma coluna estreita, os títulos da resposta */
  const lado = (r, cab, L, cab2, larg) => { const c0 = cab.length + 2, d = folhaL(r, cab, L, LET[c0] + "3", Object.assign({ B: 1, C: 1, D: 1, [LET[c0 - 1]]: .25 }, larg)), A = d.abas[0]; cab2.forEach((t, j) => { A.cel[LET[c0 + j] + 2] = t; A.tom[LET[c0 + j] + 2] = "cab"; }); A.tom[LET[c0] + 3] = "destino"; return d; };
  const poeC = (d, o, tom) => { for (const k in o) { d.abas[0].cel[k] = typeof o[k] === "string" && o[k][0] === "=" ? P.ptParaEn(o[k]) : o[k]; d.abas[0].tom[k] = tom || "cheia"; } return d; };
  const fim = (def, S) => { const M = Me.nova(JSON.parse(JSON.stringify(def))); for (const p of S) if (Me.faz(M, p) === false) return "recusa"; return Me.estado(M); };
  /* sorteia até a certa dar um resultado que nenhuma das erradas dá */
  const boa = (r, gera, o) => { o = o || {}; for (let i = 0; i < 150; i++) { const u = gera(), S = u.F.map((f) => typeof f === "string" ? poe(f) : f), z = (q) => o.alca ? [q, ALCA] : [q], E = S.map((q) => fim(u.def, z(q))); if (E.slice(1).includes(E[0])) continue; return pede(u.def, z(S[0]), Object.assign({ baralho: mistura(r, S.slice(0, o.alca ? 3 : 4).concat(o.alca ? [ALCA] : [])) }, u.troca ? { troca: u.troca } : {}, o.x)); } throw Error("sorteio não fechou"); };
  const comF = (T) => { for (const t in T) { const g = T[t]; T[t] = (r, f) => { const p = g(r, f), q = p.ideal && p.ideal[0]; if (q && typeof q.poe === "string" && q.poe[0] === "=" && !(p.troca && p.troca.F)) p.troca = Object.assign({ F: q.poe }, p.troca); return p; }; } registra(T); };
  const NF = (r) => { const G = nomes(r, 2, GENTE); let Q; do Q = mistura(r, [G[0], G[0], G[0], G[1], G[1], G[1], G[1]]); while (Q[0] === Q[6]); return { G, Q, V: sob(r, 7, 10, 20, 5) }; };
  const Z = "C3:C9;B3:B9;E3#", OF = (a, b) => "=" + a + "/" + b, S3 = "(SOMASES(" + Z + ")-MÁXIMOSES(" + Z + ")-MÍNIMOSES(" + Z + "))", S2 = "(SOMASES(" + Z + ")-MÁXIMOSES(" + Z + "))", S1 = "SOMASES(" + Z + ")", N0 = "CONT.SES(B3:B9;E3#)";
  const pares = (r, A, B) => { const a = nomes(r, 2, A), b = nomes(r, 2, B), K = mistura(r, [[a[0], b[0]], [a[0], b[1]], [a[1], b[0]]]); return { a, b, L: mistura(r, [K[0], K[1], K[2], K[0], K[1]]) }; };

  comF({
    maxsesZ(r, f) {
      const loja = um(r, [["LOJA", "VENDA", LOJA], ["ALUNO", "NOTA", GENTE]]), gera = () => { const G = nomes(r, 2, loja[2]), Q = mistura(r, [G[0], G[0], G[1], G[1]]), V = sob(r, 4, 11, 99); return { G, Q, V, L: Q.map((q, i) => [q, V[i]]) }; }, F = (n, a, b, c) => "=" + n + "(" + a + ";" + b + ";" + c + ")";
      if (f.forma === "escolha") { const u = gera(), d = lado(r, [loja[0], loja[1]], u.L, [f.fora ? "MAIOR" : "MAIOR DE " + u.G[0].toUpperCase()], { E: 1.8 }), g = f.fora ? loja[2].find((x) => !u.G.includes(x)) : u.G[0], M = Math.max(...u.V), eu = u.V.filter((v, i) => u.Q[i] === g); return quanto(r, d, F("MÁXIMOSES", "C3:C6", "B3:B6", '"' + g + '"'), f.fora ? [M, "#N/D"] : [Math.max(...u.V.filter((v, i) => u.Q[i] !== g)), Math.min(...eu)], Object.assign({ troca: { G: g } }, T5)); }
      return boa(r, () => { const u = gera(), d = poeC(lado(r, [loja[0], loja[1]], u.L, [loja[0], f.vai ? "DIFERENÇA" : f.menor ? "MENOR" : "MAIOR"], { E: 1, F: 1.3 }), { E3: u.G[0], E4: u.G[1] }); d.cursor = "F3"; d.abas[0].tom.F3 = d.abas[0].tom.F4 = "destino"; const a = "$C$3:$C$6", b = "$B$3:$B$6", X = F("MÁXIMOSES", a, b, "E3"), N = F("MÍNIMOSES", a, b, "E3"); return { def: d, F: f.vai ? [X + "-" + N.slice(1), "=MÁXIMO(" + a + ")-MÍNIMO(" + a + ")", N + "-" + X.slice(1)] : f.menor ? [N, X, F("MÍNIMOSES", "C3:C6", "B3:B6", "E3")] : [X, F("MÁXIMOSES", "C3:C6", "B3:B6", "E3"), F("MÁXIMOSES", b, a, "E3")] }; }, { alca: 1, x: T6 });
    },
    internaZ(r, f) {
      const n = um(r, [4, 5]), I = (g, z) => "=MÉDIA.INTERNA(B3:B" + (2 + n) + ";" + z + ")", V = () => mistura(r, [ent(r, 6, 9) * 5].concat(sob(r, n - 2, 13, 17, 5), [100])), base = (L) => lado(r, ["NOTAS"], L.map((v) => [v]), ["SEM AS PONTAS"], { B: 1, D: 1.9 });
      if (f.forma === "escolha") { if (f.fatia) { const k = um(r, [6, 8, 10]), d = lado(r, ["TEMPOS"], sob(r, 4, 20, 60).map((v) => [v]), ["MÉDIA"], { D: 1.2 }); return veja(d, [poe("=2/" + k)], mistura(r, ["2/" + k, "1/" + k, k + "/2"]), "2/" + k, Object.assign({ ve: ["D3", String(Math.round(2 / k * 1e4) / 1e4).replace(".", ",")], troca: { N: k, F: "-" } }, T5)); } for (let i = 0; i < 90; i++) { const L = V().slice(), d = base(L), m = calcula(d, I(0, "2/" + n)), md = L.reduce((a, b) => a + b, 0) / n; if (m % 1 || md % 1 || m === md) continue; return quanto(r, d, I(0, "2/" + n), [md, 100], Object.assign({ troca: { M: md } }, T5)); } throw Error("sorteio não fechou"); }
      return boa(r, () => ({ def: base(V()), F: [I(0, "2/" + n), I(0, "1/" + n), "=MÉDIA(B3:B" + (2 + n) + ")", "=(MÁXIMO(B3:B" + (2 + n) + ")+MÍNIMO(B3:B" + (2 + n) + "))/2"], troca: { N: n } }), { x: T5 });
    },
    oficialZ(r, f) {
      const base = () => { const u = NF(r), d = poeC(lado(r, ["NOME", "NOTA"], u.Q.map((q, i) => [q, u.V[i]]), ["NOME", "OFICIAL"], { B: .9, C: .8, E: .9, F: 1.1 }), { E3: "=ÚNICO(B3:B9)" }); d.cursor = "F3"; d.abas[0].tom.F3 = "destino"; return { d, u }; }, O9 = { cols: 6, linhas: 9 };
      if (f.forma === "escolha") {
        if (f.poucas) { const g = nomes(r, 1, GENTE)[0], v = sob(r, 2, 12, 20, 5), d = lado(r, ["NOME", "NOTA"], v.map((x) => [g, x]), ["OFICIAL"], { E: 1.2 }), z = "C3:C4;B3:B4;\"" + g + "\""; return quanto(r, d, "=(SOMASES(" + z + ")-MÁXIMOSES(" + z + ")-MÍNIMOSES(" + z + "))/(CONT.SES(B3:B4;\"" + g + "\")-2)", [0, (v[0] + v[1]) / 2], Object.assign({ troca: { G: g, F: "-" } }, T5)); }
        const g = nomes(r, 1, GENTE)[0], v = mistura(r, sob(r, 3, 10, 20, 5)), d = lado(r, ["NOME", "NOTA"], v.map((x) => [g, x]), ["OFICIAL"], { E: 1.2 }), z = "C3:C5;B3:B5;\"" + g + "\"", o = v.slice().sort((a, b) => a - b); return quanto(r, d, "=(SOMASES(" + z + ")-MÁXIMOSES(" + z + ")-MÍNIMOSES(" + z + "))/(CONT.SES(B3:B5;\"" + g + "\")-2)", [o[2], o[0]], Object.assign({ troca: { G: g, F: "-" } }, T5));
      }
      if (f.soma) return boa(r, () => { const { d } = base(); d.abas[0].cel.F2 = "SOMA"; return { def: d, F: [ig("=" + S3.slice(1, -1), "=SOMASES-MÁXIMOSES-MÍNIMOSES"), ig("=" + S1 + "-MÁXIMO(C3:C9)-MÍNIMO(C3:C9)", "=SOMASES-MÁXIMO-MÍNIMO"), ig("=" + S1, "=SOMASES"), ig("=" + S1 + "-CONT.SES(B3:B9;E3#)", "=SOMASES-CONT.SES")] }; }, { x: O9 });
      return boa(r, () => { const { d } = base(); return { def: d, F: [ig(OF(S3, "(" + N0 + "-2)"), "=(SOMASES-MÁXIMOSES-MÍNIMOSES)/(CONT.SES-2)"), ig(OF(S3, N0), "=(SOMASES-MÁXIMOSES-MÍNIMOSES)/CONT.SES"), ig(OF(S1, N0), "=SOMASES/CONT.SES"), ig(OF(S2, "(" + N0 + "-1)"), "=(SOMASES-MÁXIMOSES)/(CONT.SES-1)")] }; }, { x: O9 });
    },
    colunaZ(r, f) {
      const X = um(r, [["PROVA", "NOME", PROVA, GENTE], ["LOJA", "ITEM", LOJA, FEIRA]]), IN = (c) => "ÍNDICE(E3#;;" + c + ")", base = (t) => { const u = pares(r, X[2], X[3]), d = poeC(lado(r, [X[0], X[1]], u.L, [X[0], X[1], t], { B: .95, C: .95, E: .95, F: .95, G: 1.05 }), { E3: "=ÚNICO(B3:C7)" }); d.cursor = "G3"; d.abas[0].tom.G3 = "destino"; return { d, u }; };
      if (f.forma === "escolha") { const { d, u } = base("RESULTADO"); if (f.demais) return quanto(r, d, "=" + IN(3), [0, u.L[0][1]], T7); const c = ent(r, 1, 2); return quanto(r, d, "=" + IN(c), [u.L[0][2 - c], "#REF!"], T7); }
      if (f.conta) return boa(r, () => ({ def: base("VEZES").d, F: ["=CONT.SES(B3:B7;" + IN(1) + ";C3:C7;" + IN(2) + ")", "=CONT.SES(B3:B7;" + IN(2) + ";C3:C7;" + IN(1) + ")", "=CONT.SES(B3:B7;" + IN(1) + ")", "=CONT.VALORES(E3#)"] }), { x: T7 });
      const c = ent(r, 1, 2); return boa(r, () => ({ def: base("SÓ " + X[c - 1]).d, F: ["=" + IN(c), "=" + IN(3 - c), "=ÍNDICE(E3#;" + c + ")", "=E3#"], troca: { C: X[c - 1] } }), { x: T7 });
    },
    ladoZ(r, f) {
      const H = (a, b) => "=EMPILHARH(" + a + ";" + b + ")", base = (cab, L) => { const d = lado(r, cab, L, ["", ""], { B: .95, C: .85, D: .95, F: .95, G: .95 }); return d; }, tit = (d, a, b) => { d.abas[0].cel.F2 = a; d.abas[0].cel.G2 = b; return d; };
      if (f.forma === "escolha") { const N = nomes(r, 3, GENTE), V = sob(r, 3, 5, 60), d = tit(base(["NOME", "UF", "NOTA"], N.map((n, i) => [n, um(r, UF), V[i]])), "NOME", "NOTA"); if (f.torta) return quanto(r, d, H("B3:B5", "D3:D4"), [V[2], 0], Object.assign({ em: "G5" }, T7)); const v = r() < .5; return quanto(r, d, v ? "=EMPILHARV(B3:B5;D3:D5)" : H("B3:B5", "D3:D5"), [N[1], V[0], V[1], "Nada, em branco"].slice(0, 4), Object.assign({ em: "G3" }, T7)); }
      if (f.bonus) return boa(r, () => { const N = nomes(r, 3, GENTE); return { def: tit(base(["NOME", "NOTA", "BÔNUS"], N.map((n) => [n, ent(r, 5, 9), ent(r, 1, 3)])), "NOME", "TOTAL"), F: [H("B3:B5", "C3:C5+D3:D5"), H("B3:B5", "C3:D5"), H("B3:B5", "C3:C5"), H("C3:C5+D3:D5", "B3:B5")] }; }, { x: T7 });
      return boa(r, () => { const N = nomes(r, 3, FEIRA), V = sob(r, 3, 5, 60), inv = f.inverte; return { def: tit(base(["ITEM", "LOJA", "R$"], N.map((n, i) => [n, um(r, LOJA), V[i]])), inv ? "R$" : "ITEM", inv ? "ITEM" : "R$"), F: inv ? [H("D3:D5", "B3:B5"), H("B3:B5", "D3:D5"), "=EMPILHARV(D3:D5;B3:B5)", "=B3:D5"] : [H("B3:B5", "D3:D5"), "=EMPILHARV(B3:B5;D3:D5)", "=B3:D5", H("D3:D5", "B3:B5")], troca: { A: inv ? "o R$ primeiro e o ITEM depois" : "o ITEM e o R$" } }; }, { x: T7 });
    },
    desempZ(r, f) {
      const X = um(r, [["NOTA", "TEMPO", 1, "Maior NOTA primeiro. Empatou, ganha o menor TEMPO.", "menor TEMPO"], ["PONTOS", "SALDO", -1, "Mais PONTOS primeiro. Empatou, ganha o maior SALDO.", "maior SALDO"], ["VENDAS", "FALTAS", 1, "Mais VENDAS primeiro. Empatou, menos FALTAS.", "menos FALTAS"]]), C = (...a) => "=CLASSIFICARPOR(B3:B6;" + a.join(";") + ")", gera = () => { const N = nomes(r, 4, GENTE), a = ent(r, 12, 18) * 5, t = sob(r, 4, 2, 29), L = mistura(r, [[a, t[0]], [a, t[1]], [a + 5, t[2]], [a - 10, t[3]]]); return { L, N, d: lado(r, ["NOME", X[0], X[1]], N.map((n, i) => [n, ...L[i]]), ["EM ORDEM"], { B: .95, C: .95, D: .95, F: 1.4 }) }; }, T = { Q: X[3], K: X[4] };
      if (f.forma === "escolha") { const u = gera(), O = u.N.map((n, i) => [n, ...u.L[i]]).sort((a, b) => b[1] - a[1] || (a[2] - b[2]) * X[2]); return quanto(r, u.d, C("C3:C6", -1, "D3:D6", X[2]), [O[2][0], O[0][0]], Object.assign({ em: "F4", troca: Object.assign({ F: C("C3:C6", -1, "D3:D6", X[2]) }, T) }, T6)); }
      return boa(r, () => ({ def: gera().d, F: [C("C3:C6", -1, "D3:D6", X[2]), C("C3:C6", -1, "D3:D6", -X[2]), C("D3:D6", X[2], "C3:C6", -1), C("C3:C6", 1, "D3:D6", X[2])], troca: T }), { x: T6 });
    },
    pegarZ(r, f) {
      const X = um(r, [["ITEM", "VENDAS", FEIRA], ["NOME", "PONTOS", GENTE]]), k = ent(r, 2, 3), n = 5, R = "B3:C7", gera = () => { const N = nomes(r, n, X[2]), V = sob(r, n, 11, 99); return { N, V, d: lado(r, [X[0], X[1]], N.map((x, i) => [x, V[i]]), [X[0], X[1]]) }; }, O7 = { cols: 6, linhas: 7 }, C = (o) => "CLASSIFICAR(" + R + ";2;" + o + ")", T = { K: k };
      if (f.forma === "escolha") { const u = gera(), top = u.N[u.V.indexOf(Math.max(...u.V))]; if (f.fim) return quanto(r, u.d, "=PEGAR(" + R + ";-2)", [u.N[0], u.N[1], u.N[4]], O7); if (top === u.N[0]) [u.d.abas[0].cel.C3, u.d.abas[0].cel.C4] = [u.V[1], u.V[0]]; const t2 = top === u.N[0] ? u.N[1] : top; return quanto(r, u.d, "=PEGAR(" + R + ";2)", [t2, u.N[2], u.N[4]], O7); }
      return boa(r, () => ({ def: gera().d, F: f.piores ? ["=PEGAR(" + C(1) + ";" + k + ")", "=PEGAR(" + C(-1) + ";" + k + ")", "=PEGAR(" + R + ";-" + k + ")", "=" + C(1)] : ["=PEGAR(" + C(-1) + ";" + k + ")", "=PEGAR(" + R + ";" + k + ")", "=PEGAR(" + C(1) + ";" + k + ")", "=CLASSIFICAR(PEGAR(" + R + ";" + k + ");2;-1)"], troca: T }), { x: O7 });
    },
    colsZ(r, f) {
      const X = um(r, [["NOME", "UF", "NOTA", GENTE, UF], ["ITEM", "LOJA", "TEM", FEIRA, LOJA]]), E = (...a) => "=ESCOLHERCOLS(B3:D6;" + a.join(";") + ")", gera = (a, b) => { const N = nomes(r, 4, X[3]), V = sob(r, 4, 11, 99); return { N, V, d: lado(r, X.slice(0, 3), N.map((x, i) => [x, um(r, X[4]), V[i]]), b ? [a, b] : [a], { B: .95, C: .95, D: .95, F: .95, G: .95 }) }; };
      if (f.forma === "escolha") { const c = f.demais ? 4 : ent(r, 1, 3), u = gera("RESULTADO"), l3 = [u.d.abas[0].cel.B3, u.d.abas[0].cel.C3, u.d.abas[0].cel.D3]; return quanto(r, u.d, E(c), f.demais ? [l3[2], 0] : l3.filter((x, i) => i !== c - 1), T7); }
      if (f.melhores) return boa(r, () => ({ def: gera(X[0], X[2]).d, F: [ig("=ESCOLHERCOLS(PEGAR(CLASSIFICAR(B3:D6;3;-1);2);1;3)", "=ESCOLHERCOLS(PEGAR(CLASSIFICAR(…;3;-1);2);1;3)"), "=ESCOLHERCOLS(PEGAR(B3:D6;2);1;3)", ig("=PEGAR(CLASSIFICAR(B3:D6;3;-1);2)", "=PEGAR(CLASSIFICAR(…;3;-1);2)"), ig("=ESCOLHERCOLS(PEGAR(CLASSIFICAR(B3:D6;3;1);2);1;3)", "=ESCOLHERCOLS(PEGAR(CLASSIFICAR(…;3;1);2);1;3)")], troca: { A: X[0], B: X[2] } }), { x: T7 });
      const inv = r() < .5; return boa(r, () => ({ def: gera(inv ? X[2] : X[0], inv ? X[0] : X[2]).d, F: inv ? [E(3, 1), E(1, 3), E(3, 2), E(4, 2)] : [E(1, 3), E(3, 1), E(1, 2), E(2, 4)], troca: { A: inv ? X[2] : X[0], B: inv ? X[0] : X[2] } }), { x: T7 });
    },
    posicaoZ(r, f) {
      const X = um(r, [["NOME", "PROVA", "NOTA", PROVA, ">"], ["NOME", "TURMA", "TEMPO", ["1A", "1B", "2A"], "<"], ["NOME", "LOJA", "VENDA", LOJA, ">"]]), op = X[4], F = (o) => '=CONT.SES(C$3:C$6;C3;D$3:D$6;"' + o + '"&D3)+1', gera = (vz) => { const N = nomes(r, 4, GENTE), G = nomes(r, 2, X[3]), Q = mistura(r, [G[0], G[0], G[1], G[1]]), V = sob(r, 4, 20, 99); return { N, Q, V, d: folhaL(r, [X[0], X[1], X[2], "POSIÇÃO"], N.map((n, i) => [n, Q[i], V[i], vz ? "" : ""]), "E3", { B: .95, C: .95, D: .95, E: 1.2 }) }; }, dest = (d) => { ["E3", "E4", "E5", "E6"].forEach((k) => { d.abas[0].tom[k] = "destino"; }); return d; }, T = { G: X[1], K: op === ">" ? "a maior " + X[2] : "o menor TEMPO" };
      if (f.forma === "escolha") return (() => { for (let i = 0; i < 90; i++) { const u = gera(), ger = u.V.filter((v) => op === ">" ? v > u.V[0] : v < u.V[0]).length + 1, d = u.d, v = calcula(d, F(op), "E3"); if (ger === v) continue; return quanto(r, d, F(op), [ger, v === 1 ? 2 : 1, 4, 3], Object.assign({ troca: Object.assign({ N: u.N[0] }, T) }, T5)); } throw Error("sorteio não fechou"); })();
      return boa(r, () => ({ def: dest(gera().d), F: [F(op), '=CONT.SE(D$3:D$6;"' + op + '"&D3)+1', F(op === ">" ? "<" : ">")], troca: T }), { alca: 1, x: T5 });
    },
    quadroZ(r, f) {
      const gera = () => { const G = nomes(r, 3, UF), L = mistura(r, [[G[0], 1], [G[0], 1], [G[1], 1], [G[0], 2], [G[1], 2], [G[2], 2]]); return { G, L }; }, C = (p, e) => "=CONT.SES(B3:B8;" + (e || "E3#") + ";C3:C8;" + p + ")", O8 = { cols: 6, linhas: 8 }, M = f.prata ? ["PRATA", 2, 1] : ["OURO", 1, 2], base = (u, t) => { const d = poeC(lado(r, ["UF", "POSIÇÃO"], u.L, ["UF", t], { C: 1.25 }), { E3: "=ÚNICO(B3:B8)" }); d.cursor = "F3"; d.abas[0].tom.F3 = "destino"; return d; };
      if (f.forma === "escolha") { const u = gera(), g = u.L[0][0], n = u.L.filter((l) => l[0] === g && l[1] === 1).length, t = u.L.filter((l) => l[0] === g).length; return quanto(r, base(u, "OURO"), C(1), [t, n + 1, 3], Object.assign({ troca: { G: g } }, O8)); }
      return boa(r, () => ({ def: base(gera(), M[0]), F: [C(M[1]), C(M[2]), "=CONT.SES(B3:B8;E3#)", C(M[1], "E3")], troca: { M: M[0].toLowerCase() + "s", P: M[1] } }), { x: O8 });
    },
    foraZ(r, f) {
      const X = um(r, [["NOME", "FORA", "FICAM", GENTE, "Dois foram desclassificados."], ["CONTA", "PAGAS", "FALTAM", ["Luz", "Água", "Gás", "Internet", "Aluguel"], "Duas contas já foram pagas."], ["NOME", "AVISARAM", "VÊM", GENTE, "Dois avisaram que não vêm."]]), gera = () => { const N = nomes(r, 4, X[3]), O = mistura(r, N).slice(0, 2); return { N, O }; }, base = (u) => { const d = poeC(lado(r, [X[0]], u.N.map((n) => [n]), [X[1]], { B: 1.05, D: 1.25, E: .25, F: 1.1 }), { D3: u.O[0], D4: u.O[1] }); d.abas[0].cel.F2 = X[2]; d.abas[0].tom.F2 = "cab"; d.abas[0].tom.F3 = "destino"; d.cursor = "F3"; return d; }, F = (c) => "=FILTRO(B3:B6;" + c + ")", CS = "CONT.SE(D3:D4;B3:B6)";
      if (f.forma === "escolha") { const u = gera(), d = base(u); if (f.primeiro) { const fi = u.N.filter((n) => !u.O.includes(n)); return quanto(r, d, F(CS + "=0"), [u.O[0], fi[1], u.O[1]], T6); } d.abas[0].cel.F2 = "CONTA"; return quanto(r, d, "=CONT.SE(D3:D4;B3)", [0, 1, 2], Object.assign({ troca: { N: u.N[0] } }, T6)); }
      return boa(r, () => ({ def: base(gera()), F: [F(CS + "=0"), F(CS + "=1"), F("CONT.SE(B3:B6;D3:D4)=0"), "=ÚNICO(B3:B6)"], troca: { Q: X[4], A: X[2] } }), { x: T6 });
    },
    limpaZ(r, f) {
      const C = ["mogi", "suzano", "poá", "santos", "itu"], suja = (t) => um(r, [t, t.toUpperCase(), " " + t, t + " ", t[0].toUpperCase() + t.slice(1)]), W = { B: 1.2, D: 1.5 }, R = "B3:B6", PA = "PRI.MAIÚSCULA(ARRUMAR(" + R + "))";
      if (f.numero) { const V = () => sob(r, 3, 51, 99).map((v) => String(v / 10).replace(".", ",")); if (f.forma === "escolha") { const L = V(), d = lado(r, ["NOTA EM TEXTO"], L.map((v) => [v]), ["SOMA"], { B: 1.6 }), s = Math.round(L.reduce((a, v) => a + +v.replace(",", "."), 0) * 10) / 10; return quanto(r, d, "=SOMA(B3:B5)", [s, "#VALOR!"], T5); } return boa(r, () => ({ def: lado(r, ["NOTA EM TEXTO"], V().map((v) => [v]), ["SOMA"], { B: 1.6 }), F: ["=SOMA(VALOR(B3:B5))", "=SOMA(B3:B5)", "=CONT.VALORES(B3:B5)", "=VALOR(B3:B5)"] }), { x: T5 }); }
      const gera = () => { const G = nomes(r, 2, C), a = G[0], b = G[1]; let L; do L = mistura(r, [suja(a), suja(a), suja(b), suja(b)]); while (new Set(L).size < 4); return L; }, base = (L, t) => lado(r, ["CIDADE"], L.map((x) => [x]), [t], W);
      if (f.forma === "escolha") { const lp = r() < .5; let L; do L = gera(); while (new Set(L.map((x) => x.toLowerCase())).size < 3); const d = base(L, "QUANTAS"), F = "=CONT.VALORES(ÚNICO(" + (lp ? PA : R) + "))"; return quanto(r, d, F, [2, 4, 3, 1], Object.assign({ troca: { F: F } }, T5)); }
      return boa(r, () => ({ def: base(gera(), "CIDADES"), F: ["=ÚNICO(" + PA + ")", "=ÚNICO(" + R + ")", "=" + PA, "=PRI.MAIÚSCULA(ÚNICO(" + R + "))"] }), { x: T5 });
    },
    telaoZ(r, f) {
      const X = um(r, [["PROVA", "NOME", PROVA, GENTE], ["TIPO", "PRATO", ["doce", "salgado"], ["Bolo", "Torta", "Pastel", "Pudim", "Empada", "Pizza"]], ["UF", "NOME", UF, GENTE]]), gera = (i) => { const G = nomes(r, 2, X[2]), N = nomes(r, 4, X[3]), Q = mistura(r, [G[0], G[0], G[1], G[1]]), d = poeC(lado(r, [X[0], X[1]], N.map((n, j) => [Q[j], n]), ["ESCOLHA", X[0]], { B: 1, C: 1, E: 1.2, F: 1 }), { E3: i, F3: G[0], F4: G[1] }), A = d.abas[0]; A.cel.B8 = "NO TELÃO"; A.tom.B8 = "cab"; A.tom.B9 = "destino"; d.cursor = "B9"; A.ctl = [{ id: "c1", tipo: "combinacao", entrada: "F3:F4", vinculo: "E3", lugar: "E6:F7" }]; return { d, G, N, Q }; }, O = { cols: 6, linhas: 10 }, FI = (c) => "=FILTRO(C3:C6;B3:B6=" + c + ")", I = "ÍNDICE(F3:F4;E3)";
      if (f.forma === "escolha") { const i = ent(r, 1, 2), u = gera(i), d = u.d; if (f.direto) { d.abas[0].cel.B8 = "NO TELÃO"; return quanto(r, d, FI("E3"), [u.N[u.Q.indexOf(u.G[i - 1])], u.G[i - 1]], O); } d.abas[0].cel.B9 = P.ptParaEn(FI(I)); delete d.abas[0].tom.B9; const o = u.G[2 - i], q = u.N.filter((n, j) => u.Q[j] === o), v = u.N.filter((n, j) => u.Q[j] !== o); return veja(d, [{ usa: { id: "c1", valor: o }, nome: "Escolher " + o }], mistura(r, [q[0], v[0], q[1]]), q[0], Object.assign({ fica: ["B9", q[0]], troca: { A: u.G[i - 1], B: o } }, O)); }
      if (f.usa) { for (let k = 0; k < 90; k++) { const u = gera(1), d = u.d, S = [poe(FI(I)), { usa: { id: "c1", valor: u.G[1] }, nome: "Escolher " + u.G[1] }], ou = [poe(FI("F3")), poe(FI("E3"))]; if (ou.some((q) => fim(d, [q, S[1]]) === fim(d, S))) continue; return pede(d, S, Object.assign({ baralho: mistura(r, S.concat(ou)), troca: { B: u.G[1] } }, O)); } throw Error("sorteio não fechou"); }
      return boa(r, () => ({ def: gera(2).d, F: [FI(I), FI("E3"), FI("F3"), "=ÍNDICE(C3:C6;E3)"] }), { x: O });
    },
    diarioZ(r, f) {
      const E = mistura(r, ["Média", "Pódio", "Limpeza", "Total", "Quadro"]), CO = mistura(r, ["SOMASE bateu", "2ª fórmula", "testei no limite", "contei à mão"]), base = (n) => { const d = folhaL(r, ["ETAPA", "CONFERI COM"], E.slice(0, n).map((e, i) => [e, CO[i]]), "B3", { B: 1.1, C: 2 }); return d; }, CT = "Ctrl+Alt+T", NT = { nomeT: "tbDiario" }, T4 = { cols: 4, linhas: 7 }, comT = (d, n) => { d.abas[0].tab = undefined; d.antes = [CT, NT]; return d; };
      if (f.forma === "escolha") { if (f.vale) { const d = base(2); d.abas[0].cel.B5 = E[2]; d.abas[0].tom.B5 = "cheia"; d.abas[0].tom.C5 = "destino"; d.cursor = "C5"; return veja(d, [poe(CO[2])], mistura(r, [CO[2][0].toUpperCase() + CO[2].slice(1), "Parecia certo", "A IA garantiu"]), CO[2][0].toUpperCase() + CO[2].slice(1), Object.assign({ fica: ["C5", CO[2]], troca: { E: E[2] } }, T4)); } const d = comT(base(2)); return veja(d, [{ nova: [E[2], CO[2]] }], mistura(r, ["A tabela cresce", "Fica fora da tabela", "Apaga a linha de cima"]), "A tabela cresce", Object.assign({ fica: ["B5", E[2]], troca: { E: E[2] } }, T4)); }
      const n = { nova: [E[2], CO[2]] }; if (f.linha) { const d = comT(base(2)), S = [n]; return pede(d, S, Object.assign({ baralho: mistura(r, [n, { nova: [E[2], "parecia certo"] }, { nova: [E[2], CO[2]], pula: 1 }, { nova: [E[0], CO[0]] }]), troca: { E: E[2] } }, T4)); }
      const S = [CT, NT]; return pede(base(3), S, Object.assign({ baralho: mistura(r, S.concat(["Ctrl+Shift+L", { nomeT: "tb Diario" }])) }, T4));
    }
  });

  CA1.BLOCOS.push({
    id: "E27", encontro: 27, nome: "A apuração final", titulo: "O Grande Torneio",
    comandos: {
      maxsesZ: { nome: "A maior de cada um", licao: "e27-maximoses", teclas: "=MÁXIMOSES(", golpe: ["Pico", "corte", "MÁXIMOSES"], bicho: "torre", vilao: "Torre dos Recordes", outros: [["guarda", "Guarda da Nota"]],
        faz: "Acha a maior, ou a menor, só das linhas que valem.", onde: "Maior venda da loja, menor nota do aluno.", dica: "Primeiro os números. Depois, onde procurar e o quê.", porque: "MÁXIMO olha a lista inteira. MÁXIMOSES olha só as linhas do critério. Se ninguém serve, dá 0." },
      internaZ: { nome: "Média sem as pontas", licao: "e27-interna", teclas: "=MÉDIA.INTERNA(", golpe: ["Balança", "raio", "MÉDIA.INTERNA"], bicho: "bruxa", vilao: "Bruxa Jurada", outros: [["torre", "Torre das Notas Tortas"]],
        faz: "Tira a maior e a menor antes da média.", onde: "Jurados, medidas, tempos.", dica: "Quantas saem ao todo, dividido por quantas são.", porque: "Uma de cada ponta são duas. Em 5 notas, a fatia é 2/5. Com 1/5 não sai nenhuma, porque uma não se divide nas duas pontas." },
      oficialZ: { nome: "A nota oficial numa fórmula", licao: "e27-oficial", teclas: "(SOMASES-MÁXIMOSES-MÍNIMOSES)/(CONT.SES-2)", golpe: ["Martelo do Juiz", "chuva", "nota oficial"], bicho: "guarda", vilao: "Guarda do Regulamento", outros: [["bruxa", "Bruxa da Divisão"]],
        faz: "Responde por todos os nomes de uma vez.", onde: "Cada um com um número diferente de notas.", dica: "Saíram duas notas da soma. E da divisão?", porque: "Tira a maior e a menor da soma, e divide por quantas sobraram: o total menos 2. Com E3#, vale para a lista toda." },
      colunaZ: { nome: "Uma coluna de dentro do resultado", licao: "e27-coluna-do-resultado", teclas: "=ÍNDICE(E3#;;2)", golpe: ["Gaveta", "corte", "E3#;;2"], bicho: "centolinha", vilao: "Centolinha das Duas Colunas", outros: [["guarda", "Guarda do E3#"]],
        faz: "Tira uma coluna inteira de um resultado.", onde: "ÚNICO ou FILTRO que devolveu duas colunas.", dica: "Linha ou coluna? Conte os sinais de ;.", porque: "Entre os dois ; ficaria a linha. Vazio quer dizer todas. Com um ; só, você pede uma linha." },
      ladoZ: { nome: "Colunas lado a lado", licao: "e27-lado", teclas: "=EMPILHARH(", golpe: ["Emenda", "raio", "EMPILHARH"], bicho: "meio", vilao: "Meio-a-Meio das Colunas", outros: [["centolinha", "Centolinha do Meio"]],
        faz: "Junta colunas que não são vizinhas.", onde: "Nome e nota, sem a coluna do meio.", dica: "H põe ao lado, V põe embaixo. E qual vem primeiro?", porque: "A ordem dentro da fórmula é a ordem na tela. As colunas precisam ter o mesmo tamanho, ou sobra #N/D." },
      desempZ: { nome: "Ordenar com desempate", licao: "e27-desempate", teclas: "=CLASSIFICARPOR(…;-1;…;1)", golpe: ["Photochart", "corte", "desempate"], bicho: "placa", vilao: "Placa do Empate", outros: [["meio", "Meio-a-Meio do Segundo Lugar"]],
        faz: "O primeiro critério manda, o segundo desempata.", onde: "Ranking, campeonato, processo seletivo.", dica: "Maior primeiro é -1. E o desempate, quer o maior ou o menor?", porque: "-1 vai do maior para o menor, e 1 do menor para o maior. O segundo par só decide quando o primeiro empata." },
      pegarZ: { nome: "Só os primeiros", licao: "e27-pegar", teclas: "=PEGAR(…;3)", golpe: ["Pódio", "chuva", "PEGAR"], bicho: "ogro", vilao: "Ogro da Lista Comprida", outros: [["placa", "Placa dos Duzentos"]],
        faz: "Corta a lista e mostra só o começo.", onde: "Os 3 melhores, as 2 piores lojas.", dica: "Primeiro ordena ou primeiro corta?", porque: "PEGAR corta de cima, na ordem em que a lista está. Sem ordenar antes, saem os primeiros digitados. Número negativo pega do fim." },
      colsZ: { nome: "Só as colunas certas", licao: "e27-colunas", teclas: "=ESCOLHERCOLS(…;1;3)", golpe: ["Cortina", "raio", "ESCOLHERCOLS"], bicho: "oca", vilao: "Boca Oca das Colunas", outros: [["ogro", "Ogro da Tabela Larga"]],
        faz: "Mostra as colunas que você pedir, na ordem que pedir.", onde: "Telão que só mostra nome e nota.", dica: "Conte as colunas dentro da tabela, a partir do 1.", porque: "A letra da planilha não importa: a primeira coluna da tabela é a 1. Pedir uma que não existe dá #VALOR!." },
      posicaoZ: { nome: "A posição dentro do grupo", licao: "e27-posicao", teclas: "=CONT.SES(…;\">\"&D3)+1", golpe: ["Degrau", "corte", ">&D3"], bicho: "risquinho", vilao: "Risquinho do Ranking", outros: [["oca", "Boca Oca da Prova"]],
        faz: "Diz o lugar de cada um no seu grupo.", onde: "1º de cada loja, de cada turma.", dica: "Quantos do mesmo grupo são melhores? Some 1.", porque: "Quem não tem ninguém melhor conta 0, e mais 1 dá 1º. Em corrida, melhor é menor: o sinal vira <." },
      quadroZ: { nome: "O quadro de medalhas", licao: "e27-quadro", teclas: "=CONT.SES(…;E3#;…;1)", golpe: ["Medalha", "chuva", "ouro"], bicho: "fantasma", vilao: "Fantasma das Medalhas", outros: [["risquinho", "Risquinho do Empate"]],
        faz: "Conta os primeiros lugares de cada um.", onde: "Medalhas, prêmios, primeiros da fila.", dica: "Ouro é a posição 1. E a prata?", porque: "São duas condições na mesma linha: o estado e a posição. Com E3#, uma fórmula responde por todos." },
      foraZ: { nome: "Tirar quem está em outra lista", licao: "e27-fora", teclas: "=FILTRO(…;CONT.SE(…)=0)", golpe: ["Vassoura", "raio", "=0"], bicho: "senta", vilao: "Rato Desclassificado", outros: [["fantasma", "Fantasma dos Dois"]],
        faz: "Mostra só quem não aparece na outra lista.", onde: "Desclassificados, contas pagas, ausentes.", dica: "Quem fica aparece quantas vezes na lista de fora?", porque: "Conte cada nome na lista de fora. Deu 0, ele fica. Trocar as duas listas de lugar muda a pergunta." },
      limpaZ: { nome: "Limpar a coluna inteira", licao: "e27-limpar-coluna", teclas: "=ÚNICO(PRI.MAIÚSCULA(ARRUMAR(…)))", golpe: ["Balde", "chuva", "ARRUMAR"], bicho: "gosma", vilao: "Gosma dos Nomes", outros: [["senta", "Rato do Espaço"]],
        faz: "Arruma a coluna toda numa fórmula.", onde: "Planilha digitada por muita gente.", dica: "Limpar antes ou depois de tirar os repetidos?", porque: "ÚNICO acha que um texto com espaço é outro texto. Limpe primeiro. Número que veio como texto precisa de VALOR, ou SOMA ignora." },
      telaoZ: { nome: "O telão: escolher e mostrar", licao: "e27-telao", teclas: "=FILTRO(…;…=ÍNDICE(F3:F4;E3))", golpe: ["Cortina do Palco", "raio", "ÍNDICE"], bicho: "trocaletra", vilao: "Trocaletra do Telão", outros: [["gosma", "Gosma da Cerimônia"]],
        faz: "A lista escolhe, e o resultado muda junto.", onde: "Cerimônia, cardápio, painel da recepção.", dica: "A lista guarda um número ou um nome?", porque: "O controle escreve a posição, como 2. ÍNDICE transforma o 2 em nome, e FILTRO procura por esse nome." },
      diarioZ: { nome: "O diário: como cheguei aqui", licao: "e27-registro", teclas: "Ctrl + Alt + T", golpe: ["Diário", "corte", "tbDiario"], bicho: "repeteco", vilao: "Repeteco Sem Registro", outros: [["trocaletra", "Trocaletra da Memória"]],
        faz: "Guarda o que foi feito e como foi conferido.", onde: "Quando alguém pergunta de onde saiu o número.", dica: "Que resposta prova que alguém conferiu?", porque: "Uma linha por etapa, com o teste que você fez. Como tabela com nome, ela cresce sozinha. O nome não aceita espaço." }
    },
    situacoes: {
      maxsesZ: [
        { id: "27a1", tipo: "maxsesZ", forma: "fazer", cfg: {}, cena: ["Os nomes estão em E3 e E4."], pergunta: "Ache a maior de cada um." },
        { id: "27a2", tipo: "maxsesZ", forma: "escolha", cfg: {}, cena: ["Em E3 vai {F}"], pergunta: "Quanto dá?" },
        { id: "27a3", tipo: "maxsesZ", forma: "fazer", cfg: { vai: 1 }, cena: ["Quanto vai da menor até a maior de cada um?"], pergunta: "Escreva a diferença dos dois." },
        { id: "27a4", tipo: "maxsesZ", forma: "escolha", cfg: { fora: 1 }, cena: ["{G} não está na lista. Em E3 vai {F}"], pergunta: "O que aparece?" },
        { id: "27a5", tipo: "maxsesZ", forma: "fazer", cfg: { menor: 1 }, cena: ["Os nomes estão em E3 e E4."], pergunta: "Ache a menor de cada um." }
      ],
      internaZ: [
        { id: "27b1", tipo: "internaZ", forma: "fazer", cfg: {}, cena: ["São {N} jurados. Um deu nota de amigo, outro deu nota de bravo."], pergunta: "Faça a média sem a maior e sem a menor." },
        { id: "27b2", tipo: "internaZ", forma: "escolha", cfg: {}, cena: ["A média comum é {M}. Em D3 vai {F}"], pergunta: "Quanto dá?" },
        { id: "27b3", tipo: "internaZ", forma: "escolha", cfg: { fatia: 1 }, cena: ["São {N} tempos ao todo. Quero tirar um de cada ponta."], pergunta: "Que fatia vai em MÉDIA.INTERNA?" },
        { id: "27b4", forma: "situacao", roteiro: "e27-sit-banca" }
      ],
      oficialZ: [
        { id: "27c1", tipo: "oficialZ", forma: "fazer", cfg: {}, cena: ["A nota oficial é a média sem a maior e sem a menor. Nos botões, cada função aparece só pelo nome."], pergunta: "Escreva a nota de todos, de uma vez." },
        { id: "27c2", tipo: "oficialZ", forma: "escolha", cfg: {}, cena: ["{G} tem 3 notas. A oficial tira a maior e a menor, e divide pelo que sobrou."], pergunta: "Qual é a nota oficial?" },
        { id: "27c3", tipo: "oficialZ", forma: "fazer", cfg: { soma: 1 }, cena: ["Antes de dividir: a soma de cada um, sem a maior e sem a menor dele."], pergunta: "Escreva em F3. Cada função aparece só pelo nome." },
        { id: "27c4", tipo: "oficialZ", forma: "escolha", cfg: { poucas: 1 }, cena: ["{G} só tem 2 notas. A oficial divide pelo total de notas menos 2."], pergunta: "O que aparece em E3?" }
      ],
      colunaZ: [
        { id: "27d1", tipo: "colunaZ", forma: "fazer", cfg: {}, cena: ["O resultado de E3 tem duas colunas."], pergunta: "Em G3, traga só a coluna {C}." },
        { id: "27d2", tipo: "colunaZ", forma: "escolha", cfg: {}, cena: ["Em G3 vai {F}"], pergunta: "O que aparece em G3?" },
        { id: "27d3", tipo: "colunaZ", forma: "fazer", cfg: { conta: 1 }, cena: ["Cada par está em E3#, com duas colunas."], pergunta: "Conte quantas vezes cada par aparece na lista." },
        { id: "27d4", tipo: "colunaZ", forma: "escolha", cfg: { demais: 1 }, cena: ["O resultado de E3 tem 2 colunas. Em G3 vai {F}"], pergunta: "O que aparece?" }
      ],
      ladoZ: [
        { id: "27e1", tipo: "ladoZ", forma: "fazer", cfg: {}, cena: ["Quero {A}, sem a coluna do meio."], pergunta: "Escreva a fórmula em F3." },
        { id: "27e2", tipo: "ladoZ", forma: "escolha", cfg: {}, cena: ["Em F3 vai {F}"], pergunta: "O que aparece em G3?" },
        { id: "27e3", tipo: "ladoZ", forma: "fazer", cfg: { bonus: 1 }, cena: ["O TOTAL é a NOTA mais o BÔNUS."], pergunta: "Mostre o nome e o total, lado a lado." },
        { id: "27e4", tipo: "ladoZ", forma: "escolha", cfg: { torta: 1 }, cena: ["Em F3 vai {F}. Repare onde cada coluna termina."], pergunta: "O que aparece em G5?" },
        { id: "27e5", tipo: "ladoZ", forma: "fazer", cfg: { inverte: 1 }, cena: ["Quero {A}."], pergunta: "Escreva a fórmula em F3." }
      ],
      desempZ: [
        { id: "27f1", tipo: "desempZ", forma: "fazer", cfg: {}, cena: ["{Q}"], pergunta: "Mostre os nomes, do 1º ao último." },
        { id: "27f2", tipo: "desempZ", forma: "escolha", cfg: {}, cena: ["{Q}"], pergunta: "Quem fica em 2º lugar?" },
        { id: "27f3", forma: "situacao", roteiro: "e27-sit-vendedores" }
      ],
      pegarZ: [
        { id: "27g1", tipo: "pegarZ", forma: "fazer", cfg: {}, cena: ["O telão só tem lugar para {K}."], pergunta: "Mostre os {K} maiores, em ordem." },
        { id: "27g2", tipo: "pegarZ", forma: "escolha", cfg: {}, cena: ["Em E3 vai {F}, sem ordenar antes."], pergunta: "Quem aparece em E3?" },
        { id: "27g3", tipo: "pegarZ", forma: "fazer", cfg: { piores: 1 }, cena: ["Agora interessa quem ficou para trás."], pergunta: "Mostre os {K} menores, do pior para cima." },
        { id: "27g4", tipo: "pegarZ", forma: "escolha", cfg: { fim: 1 }, cena: ["Em E3 vai {F}, com número negativo."], pergunta: "Quem aparece em E3?" }
      ],
      colsZ: [
        { id: "27h1", tipo: "colsZ", forma: "fazer", cfg: {}, cena: ["Primeiro {A}, depois {B}. A outra coluna não vai para o telão."], pergunta: "Escreva a fórmula em F3." },
        { id: "27h2", tipo: "colsZ", forma: "escolha", cfg: {}, cena: ["Em F3 vai {F}"], pergunta: "O que aparece em F3?" },
        { id: "27h3", tipo: "colsZ", forma: "fazer", cfg: { melhores: 1 }, cena: ["Só {A} e {B}, e só dos 2 maiores."], pergunta: "Escreva numa fórmula só." },
        { id: "27h4", tipo: "colsZ", forma: "escolha", cfg: { demais: 1 }, cena: ["A tabela tem 3 colunas. Em F3 vai {F}"], pergunta: "O que aparece?" }
      ],
      posicaoZ: [
        { id: "27i1", tipo: "posicaoZ", forma: "fazer", cfg: {}, cena: ["Em cada {G}, ganha {K}."], pergunta: "Escreva a posição de cada um dentro da sua {G}." },
        { id: "27i2", tipo: "posicaoZ", forma: "escolha", cfg: {}, cena: ["Em cada {G}, ganha {K}. Conte só quem é da mesma {G}."], pergunta: "Em que posição fica {N}?" },
        { id: "27i3", forma: "situacao", roteiro: "e27-sit-melhor-loja" }
      ],
      quadroZ: [
        { id: "27j1", tipo: "quadroZ", forma: "fazer", cfg: {}, cena: ["Os estados já estão em E3#. Ouro é a posição {P}."], pergunta: "Conte os {M} de todos, numa fórmula." },
        { id: "27j2", tipo: "quadroZ", forma: "escolha", cfg: {}, cena: ["Em F3 vai {F}. A primeira linha é {G}."], pergunta: "Quanto aparece em F3?" },
        { id: "27j3", tipo: "quadroZ", forma: "fazer", cfg: { prata: 1 }, cena: ["Os estados já estão em E3#. Prata é a posição {P}."], pergunta: "Conte as {M} de todos, numa fórmula." }
      ],
      foraZ: [
        { id: "27k1", tipo: "foraZ", forma: "fazer", cfg: {}, cena: ["{Q}"], pergunta: "Preencha a coluna {A} sem apagar ninguém." },
        { id: "27k2", tipo: "foraZ", forma: "escolha", cfg: {}, cena: ["Em F3 vai {F}, que procura {N}."], pergunta: "Quanto dá?" },
        { id: "27k3", tipo: "foraZ", forma: "escolha", cfg: { primeiro: 1 }, cena: ["Em F3 vai {F}"], pergunta: "Quem aparece em F3?" },
        { id: "27k4", forma: "situacao", roteiro: "e27-sit-tudo-junto" }
      ],
      limpaZ: [
        { id: "27l1", tipo: "limpaZ", forma: "fazer", cfg: {}, cena: ["Cada um digitou a cidade de um jeito."], pergunta: "Liste cada cidade uma vez só, já limpa." },
        { id: "27l2", tipo: "limpaZ", forma: "escolha", cfg: {}, cena: ["São duas cidades, com espaços e letras trocadas. Em D3 vai {F}"], pergunta: "Quanto dá?" },
        { id: "27l3", tipo: "limpaZ", forma: "fazer", cfg: { numero: 1 }, cena: ["As notas vieram como texto."], pergunta: "Some as três." },
        { id: "27l4", tipo: "limpaZ", forma: "escolha", cfg: { numero: 1 }, cena: ["As notas vieram como texto. Em D3 vai {F}"], pergunta: "Quanto dá?" }
      ],
      telaoZ: [
        { id: "27m1", tipo: "telaoZ", forma: "fazer", cfg: {}, cena: ["A lista escreve em E3 a posição do que foi escolhido."], pergunta: "Mostre no telão só o grupo escolhido." },
        { id: "27m2", tipo: "telaoZ", forma: "escolha", cfg: {}, cena: ["O telão mostra {A}. Vou escolher {B} na lista."], pergunta: "Quem aparece em B9?" },
        { id: "27m3", tipo: "telaoZ", forma: "fazer", cfg: { usa: 1 }, cena: ["O telão tem que mudar quando a escolha muda."], pergunta: "Escreva a fórmula e chame {B}." },
        { id: "27m4", tipo: "telaoZ", forma: "escolha", cfg: { direto: 1 }, cena: ["E3 guarda um número. Em B9 vai {F}"], pergunta: "O que aparece?" },
        { id: "27m5", forma: "situacao", roteiro: "e27-sit-fechar" }
      ],
      diarioZ: [
        { id: "27n1", tipo: "diarioZ", forma: "fazer", cfg: {}, cena: ["O diário vai crescer uma linha por etapa."], pergunta: "Faça dele uma tabela, com um nome que o Excel aceite." },
        { id: "27n2", tipo: "diarioZ", forma: "escolha", cfg: { vale: 1 }, cena: ["Falta dizer como a etapa {E} foi conferida."], pergunta: "O que vale como conferência?" },
        { id: "27n3", tipo: "diarioZ", forma: "fazer", cfg: { linha: 1 }, cena: ["A etapa {E} ficou pronta, e você a conferiu com um teste."], pergunta: "Registre no diário, dentro da tabela." },
        { id: "27n4", tipo: "diarioZ", forma: "escolha", cfg: {}, cena: ["Vou escrever a etapa {E} logo abaixo da última linha da tabela."], pergunta: "O que acontece?" }
      ]
    },
    fases: [
      { nome: "Mesa dos Jurados", parte: "A nota de cada um", reg: 0, lugar: 5, novos: ["maxsesZ", "internaZ"], bichos: ["torre", "bruxa", "guarda"], lutas: [["maxsesZ", "27a2", 0], ["maxsesZ", "27a1", 1], ["internaZ", "27b2", 0], ["internaZ", "27b1", 1], ["maxsesZ", "27a4", 1], ["fronteiraI", "*", 2], ["internaZ", "27b3", 1]], chefe: { nome: "Bruxa Jurada", bicho: "bruxa", rodadas: [["maxsesZ", "27a3"], ["internaZ", "27b4"], ["maxsesZ", "27a5"]] } },
      { nome: "Tribunal das Notas", parte: "A nota de cada um", reg: 0, lugar: 3, novos: ["oficialZ", "colunaZ"], bichos: ["guarda", "centolinha", "bruxa"], lutas: [["oficialZ", "27c2", 0], ["oficialZ", "27c3", 1], ["colunaZ", "27d2", 0], ["colunaZ", "27d1", 1], ["internaZ", "*", 2], ["segundaI", "*", 2], ["oficialZ", "27c4", 1]], chefe: { nome: "Guarda do Regulamento", bicho: "guarda", rodadas: [["oficialZ", "27c1"], ["colunaZ", "27d3"], ["colunaZ", "27d4"]] } },
      { nome: "Escada do Pódio", parte: "Montar o pódio", reg: 1, lugar: 9, novos: ["ladoZ", "desempZ"], bichos: ["meio", "placa", "centolinha"], lutas: [["ladoZ", "27e2", 0], ["ladoZ", "27e1", 1], ["desempZ", "27f2", 0], ["desempZ", "27f1", 1], ["ladoZ", "27e4", 1], ["agrupaI", "*", 2], ["colunaZ", "*", 2]], chefe: { nome: "Placa do Empate", bicho: "placa", rodadas: [["ladoZ", "27e3"], ["desempZ", "27f3"], ["ladoZ", "27e5"]] } },
      { nome: "Telão dos Três", parte: "Montar o pódio", reg: 1, lugar: 6, novos: ["pegarZ", "colsZ"], bichos: ["ogro", "oca", "placa"], lutas: [["pegarZ", "27g2", 0], ["pegarZ", "27g1", 1], ["colsZ", "27h2", 0], ["colsZ", "27h1", 1], ["pegarZ", "27g4", 1], ["testeX", "*", 2], ["desempZ", "*", 2]], chefe: { nome: "Ogro da Lista Comprida", bicho: "ogro", rodadas: [["pegarZ", "27g3"], ["colsZ", "27h3"], ["colsZ", "27h4"]] } },
      { nome: "Sala das Medalhas", parte: "Dentro de cada grupo", reg: 2, lugar: 7, novos: ["posicaoZ", "quadroZ"], bichos: ["risquinho", "fantasma", "oca"], lutas: [["posicaoZ", "27i2", 0], ["posicaoZ", "27i1", 1], ["quadroZ", "27j2", 0], ["quadroZ", "27j1", 1], ["pegarZ", "*", 2], ["cadaM", "*", 2], ["maxsesZ", "*", 2]], chefe: { nome: "Fantasma das Medalhas", bicho: "fantasma", rodadas: [["posicaoZ", "27i3"], ["quadroZ", "27j3"], ["posicaoZ", "27i1"]] } },
      { nome: "Portão dos Desclassificados", parte: "Dentro de cada grupo", reg: 2, lugar: 8, novos: ["foraZ", "limpaZ"], bichos: ["senta", "gosma", "fantasma"], lutas: [["foraZ", "27k2", 0], ["foraZ", "27k1", 1], ["limpaZ", "27l2", 0], ["limpaZ", "27l1", 1], ["foraZ", "27k3", 1], ["trocaX", "*", 2], ["limpaZ", "27l4", 1]], chefe: { nome: "Gosma dos Nomes", bicho: "gosma", rodadas: [["foraZ", "27k1"], ["limpaZ", "27l3"], ["foraZ", "27k4"]] } },
      { nome: "Noite da Cerimônia", parte: "Entregar pronto", reg: 2, lugar: 4, novos: ["telaoZ", "diarioZ"], bichos: ["trocaletra", "repeteco", "gosma"], lutas: [["telaoZ", "27m2", 0], ["telaoZ", "27m1", 1], ["diarioZ", "27n2", 0], ["diarioZ", "27n1", 1], ["telaoZ", "27m4", 1], ["listaC", "*", 2], ["diarioZ", "27n4", 1]], chefe: { nome: "Trocaletra do Telão", bicho: "trocaletra", rodadas: [["telaoZ", "27m3"], ["diarioZ", "27n3"], ["telaoZ", "27m5"]] } },
      { nome: "O Grande Torneio", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["torre", "guarda", "ogro", "placa"], semNome: true, lutas: [["salto", "*", 2], ["escolheSe", "*", 2], ["corresp", "*", 2], ["cruzaD", "*", 2], ["oficialZ", "*", 2], ["ladoZ", "*", 2]], chefe: { nome: "Senhor do Torneio", bicho: "senhor", rodadas: [["pegarZ", "*"], ["quadroZ", "*"], ["foraZ", "*"], ["telaoZ", "*"], ["desempZ", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
