/* Bloco 16 · E16 Análise de dados. A lista fica em A:C, a grade de critérios em E:F e a resposta logo abaixo dela. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, ALCA, registra, escreve, quanto } = CA1.KIT;
  const soltos = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return mistura(r, [...S]); };
  /* somas parciais todas diferentes: nenhuma conta errada acerta por acaso */
  const valores = (r, n, pot) => { for (;;) { const V = soltos(r, n, 2, 60).map((v) => v * (pot || 1)), S = new Set(); let ok = true; for (let m = 1; m < 1 << n; m++) { let s = 0; for (let i = 0; i < n; i++) if (m >> i & 1) s += V[i]; if (S.has(s)) { ok = false; break; } S.add(s); } if (ok) return V; } };
  const mesa = (cab, L, G, cur, o) => { const cel = {}, tom = {}; const bota = (k, v, t) => { cel[k] = v; tom[k] = t; }; cab.forEach((t, j) => { bota("ABC"[j] + "1", t, "cab"); L.forEach((q, i) => bota("ABC"[j] + (i + 2), q[j], "cheia")); }); for (const k in G || {}) { cel[k] = G[k]; tom[k] = /1$/.test(k) || typeof G[k] === "string" && G[k] === G[k].toUpperCase() && !/^[<>=\d]/.test(G[k]) && /^[EF][4-9]$/.test(k) ? "cab" : "cheia"; } if (cur) { delete cel[cur]; tom[cur] = "destino"; } return Object.assign({ abas: [{ nome: "LISTA", cel, tom, largas: { D: .4 } }], cursor: cur || "A1", lerF: true }, o); };
  /* cinco linhas: duas com as duas condições, uma só com a primeira, uma só com a segunda, uma sem nenhuma */
  const cruza = (r, a, a2, b, b2, V) => mistura(r, [[a, b], [a, b], [a, b2], [a2, b], [a2, b2]]).map((q, i) => [q[0], q[1], V[i]]);
  const CID = ["Mogi", "Poá", "Suzano", "Itu"], S6 = { cols: 6 }, G = (g, nome) => Object.assign({ grade: g }, nome ? { nome } : {});
  const duas = (r, L) => { const x = nomes(r, 2, L); return x; };

  registra({
    somaDuas(r, f) {
      const [a, a2] = duas(r, GENTE), [b, b2] = duas(r, ["bolo", "suco", "torta", "café"]), V = valores(r, 5), L = cruza(r, a, a2, b, b2, V), T = { troca: { A: a, B: b } }, F = (...p) => "=SOMASES(" + p.join(";") + ")";
      if (f.cada) { const g = nomes(r, 2, GENTE), m = um(r, ["jan", "fev"]), m2 = m === "jan" ? "fev" : "jan", K = cruza(r, g[0], g[1], m, m2, V), def = mesa(["NOME", "MÊS", "R$"], K, { E1: "NOME", F1: "VENDEU", E2: g[0], E3: g[1] }, "F2"); def.abas[0].tom.F3 = "destino"; const c = F("$C$2:$C$6", "$A$2:$A$6", "E2", "$B$2:$B$6", '"' + m + '"'); return pede(def, [poe(c), ALCA], Object.assign({ baralho: mistura(r, [poe(c), ALCA, poe(F("C2:C6", "A2:A6", "E2", "B2:B6", '"' + m + '"')), poe(F("$C$2:$C$6", "$A$2:$A$6", "E2"))]), troca: { M: m } }, S6)); }
      const def = mesa(["NOME", "ITEM", "R$"], L, { E1: "TOTAL" }, "E2"), c = F("C2:C6", "A2:A6", '"' + a + '"', "B2:B6", '"' + b + '"');
      if (f.quantas) return veja(def, [poe(c)], mistura(r, ["2", "3", "4"]), "2", Object.assign({ fica: ["E2", L.filter((q) => q[0] === a && q[1] === b).reduce((s, q) => s + q[2], 0)] }, T, S6));
      if (f.forma === "escolha") return quanto(r, def, c, [L.filter((q) => q[0] === a).reduce((s, q) => s + q[2], 0), L.filter((q) => q[1] === b).reduce((s, q) => s + q[2], 0)], Object.assign(T, S6));
      return escreve(r, def, c, [F("C2:C6", "A2:A6", '"' + a + '"'), F("A2:A6", "C2:C6", '"' + a + '"', "B2:B6", '"' + b + '"'), '=CONT.SES(A2:A6;"' + a + '";B2:B6;"' + b + '")'], { x: Object.assign(T, S6) });
    },
    contaDuas(r, f) {
      const [a, a2] = duas(r, GENTE), [c, c2] = duas(r, CID), V = valores(r, 5), T = { A: a, C: c };
      if (f.media) { const W = valores(r, 5, 2), L = cruza(r, c, c2, "ouro", "prata", W), F = (n, ...p) => "=" + n + "(" + p.join(";") + ")"; return escreve(r, mesa(["CIDADE", "PLANO", "R$"], L, { E1: "MÉDIA" }, "E2"), F("MÉDIASES", "C2:C6", "A2:A6", '"' + c + '"', "B2:B6", '"ouro"'), [F("SOMASES", "C2:C6", "A2:A6", '"' + c + '"', "B2:B6", '"ouro"'), F("MÉDIASES", "C2:C6", "A2:A6", '"' + c + '"'), F("CONT.SES", "A2:A6", '"' + c + '"', "B2:B6", '"ouro"')], { x: Object.assign({ troca: T }, S6) }); }
      const n = um(r, [20, 30, 40]), K = mistura(r, [[a, n], [a, n + ent(r, 1, 20)], [a, n + ent(r, 1, 20)], [a, n - ent(r, 1, 9)], [a2, n + ent(r, 1, 20)]]).map((q, i) => [q[0], um(r, CID), q[1]]);
      if (f.minimo) { const def = mesa(["NOME", "CIDADE", "R$"], K, { E1: "MÍNIMO", F1: "QUANTOS", E2: n }, "F2"), F = (x) => '=CONT.SES(A2:A6;"' + a + '";C2:C6;' + x + ")"; return escreve(r, def, F('">="&E2'), [F('">=E2"'), F('">"&E2'), '=CONT.SES(C2:C6;">="&E2)'], { x: Object.assign({ troca: T }, S6) }); }
      const def = mesa(["NOME", "CIDADE", "R$"], K, { E1: "QUANTOS" }, "E2");
      if (f.forma === "escolha") return quanto(r, def, '=CONT.SES(A2:A6;"' + a + '";C2:C6;">' + n + '")', [3, 4], Object.assign({ troca: { A: a, N: n } }, S6));
      const L = cruza(r, c, c2, "ouro", "prata", V), F = (...p) => "=CONT.SES(" + p.join(";") + ")"; return escreve(r, mesa(["CIDADE", "PLANO", "R$"], L, { E1: "QUANTOS" }, "E2"), F("A2:A6", '"' + c + '"', "B2:B6", '"ouro"'), [F("A2:A6", '"' + c + '"'), F("B2:B6", '"ouro"'), '=SOMASES(C2:C6;A2:A6;"' + c + '";B2:B6;"ouro")'], { x: Object.assign({ troca: T }, S6) });
    },
    bdSoma(r, f) {
      const [c, c2] = duas(r, CID), V = valores(r, 5), F = (t, k, g) => "=BDSOMA(" + t + ';"' + k + '";' + g + ")";
      if (f.dupla) { const L = cruza(r, c, c2, "ouro", "prata", V), def = mesa(["CIDADE", "PLANO", "R$"], L, { E1: "CIDADE", F1: "PLANO", E4: "TOTAL" }, "E5"), g = G({ E2: c, F2: "ouro" }, c + " em E2, ouro em F2"), e = G({ E2: c + " ouro" }, c + " ouro em E2"), p = poe(F("A1:C6", "R$", "E1:F2")); return pede(def, [g, p], Object.assign({ baralho: mistura(r, [g, e, p, poe(F("A2:C6", "R$", "E1:F2"))]), troca: { C: c } }, S6)); }
      if (f.maior) { const N = nomes(r, 5, GENTE), k = 5, Q = mistura(r, [5, 6 + ent(r, 0, 2), 9 + ent(r, 0, 3), 1 + ent(r, 0, 1), 3]), def = mesa(["ALUNO", "FALTAS"], N.map((n, i) => [n, Q[i]]), { E1: "FALTAS", E4: "TOTAL" }, "E5"), g = G({ E2: ">" + k }), p = poe(F("A1:B6", "FALTAS", "E1:E2")); return pede(def, [g, p], Object.assign({ baralho: mistura(r, [g, G({ E2: k }), p, poe(F("A1:B6", "ALUNO", "E1:E2"))]) }, S6)); }
      const L = cruza(r, c, c2, "ouro", "prata", V), def = mesa(["CIDADE", "PLANO", "R$"], L, { E1: "CIDADE", E2: c, E4: "TOTAL" }, "E5"), s = (x) => L.filter((q) => q[0] === x).reduce((t, q) => t + q[2], 0);
      if (f.forma === "escolha") { def.abas[0].cel.E5 = '=DSUM(A1:C6,"R$",E1:E' + (f.vazia ? 3 : 2) + ")"; def.abas[0].tom.E5 = "cheia"; if (f.vazia) { delete def.abas[0].cel.E5; def.abas[0].tom.E5 = "destino"; return quanto(r, def, F("A1:C6", "R$", "E1:E3"), [s(c), s(c2)], S6); } def.cursor = "E2"; return quanto(r, def, G({ E2: c2 }), [s(c), s(c) + s(c2)], Object.assign({ em: "E5", troca: { A: c, B: c2 } }, S6)); }
      return escreve(r, def, F("A1:C6", "R$", "E1:E2"), [F("A2:C6", "R$", "E1:E2"), F("A1:C6", "R$", "E2:E2"), F("A1:C6", "CIDADE", "E1:E2")], { x: S6 });
    },
    bdFamilia(r, f) {
      const [c, c2] = duas(r, CID), N = nomes(r, 5, GENTE), V = valores(r, 5, 2), onde = mistura(r, [c, c, c, c2, c2]), L = N.map((n, i) => [n, onde[i], V[i]]), maior = V.indexOf(Math.max(...V)); if (L[maior][1] === c) { const j = onde.indexOf(c2); [L[maior][1], L[j][1]] = [c2, c]; }
      const def = (t) => mesa(["CLIENTE", "CIDADE", "R$"], L, { E1: "CIDADE", E2: c, E4: t }, "E5"), F = (n, k) => "=" + n + '(A1:C6;"' + k + '";E1:E2)', T = Object.assign({ troca: { C: c } }, S6);
      if (f.forma === "escolha") return f.texto ? quanto(r, def("QUANTOS"), F("BDCONTAR", "CLIENTE"), [3, 5], T) : quanto(r, def("QUANTOS"), F("BDCONTARA", "CLIENTE"), [0, 5], T);
      if (f.maior) return escreve(r, def("MAIOR"), F("BDMÁX", "R$"), [F("BDMÍN", "R$"), "=MÁXIMO(C2:C6)", F("BDSOMA", "R$")], { x: T });
      if (f.media) return escreve(r, def("MÉDIA"), F("BDMÉDIA", "R$"), ["=MÉDIA(C2:C6)", F("BDSOMA", "R$"), F("BDMÉDIA", "CLIENTE")], { x: T });
      return escreve(r, def("QUANTOS"), F("BDCONTARA", "CLIENTE"), [F("BDCONTAR", "CLIENTE"), F("BDSOMA", "R$"), "=CONT.VALORES(A2:A6)"], { x: T });
    },
    bdOu(r, f) {
      const V = valores(r, 5), F = (n, k, g) => "=" + n + '(A1:C6;"' + k + '";' + g + ")";
      if (f.cores) { const K = nomes(r, 3, ["azul", "verde", "roxo", "preto"]), L = mistura(r, [K[0], K[0], K[1], K[2], K[2]]).map((x, i) => ["P" + (i + 1), x, V[i]]), def = mesa(["PEÇA", "COR", "QTD"], L, { E1: "COR", E5: "TOTAL" }, "E6"), g = G({ E2: K[0], E3: K[1] }), p = poe(F("BDSOMA", "QTD", "E1:E3")); return pede(def, [g, p], Object.assign({ baralho: mistura(r, [g, G({ E2: K[0] + " " + K[1] }), p, poe(F("BDSOMA", "QTD", "E1:E2"))]), troca: { A: K[0], B: K[1] } }, S6)); }
      const N = nomes(r, 5, GENTE), L = mistura(r, [["ouro", ent(r, 6, 9)], ["ouro", ent(r, 1, 4)], ["prata", 5], ["prata", ent(r, 1, 4)], ["prata", ent(r, 1, 4)]]).map((q, i) => [N[i], q[0], q[1]]), def = mesa(["NOME", "PLANO", "ANOS"], L, { E1: "PLANO", F1: "ANOS", E5: "QUANTOS" }, "E6"), A = def.abas[0];
      if (f.forma === "escolha") { A.cel.E2 = "ouro"; A.cel["F" + (f.junto ? 2 : 3)] = ">=5"; ["E2", "F2", "E3", "F3"].forEach((k) => { if (A.cel[k]) A.tom[k] = "cheia"; }); return quanto(r, def, F("BDCONTARA", "NOME", f.junto ? "E1:F2" : "E1:F3"), [f.junto ? 3 : 1, 5], S6); }
      const g = G({ E2: "ouro", F3: ">=5" }), p = poe(F("BDCONTARA", "NOME", "E1:F3")); return pede(def, [g, p], Object.assign({ baralho: mistura(r, [g, G({ E2: "ouro", F2: ">=5" }), p, poe(F("BDCONTARA", "NOME", "E1:F4"))]) }, S6));
    },
    bdExato(r, f) {
      const [a, b] = um(r, [["Ana", "Anabela"], ["Eva", "Evaldo"], ["Rui", "Ruivo"], ["Lia", "Liana"]]), o = nomes(r, 1, ["Hugo", "Gil", "Vera"])[0], [x, y, z, w] = soltos(r, 4, 10, 90).sort((p, q) => q - p), L = mistura(r, [[b, x], [o, y], [a, z], [a, w]]), def = mesa(["NOME", "R$"], L, { E1: "NOME", E4: "MAIOR" }, "E5"), A = def.abas[0], F = '=BDMÁX(A1:B5;"R$";E1:E2)', T = Object.assign({ troca: { A: a, B: b } }, S6), certo = '="=' + a + '"';
      if (f.forma === "escolha") { A.cel.E2 = f.exato ? '="=' + a + '"' : a; A.tom.E2 = "cheia"; return quanto(r, def, F, [f.exato ? x : z, w], T); }
      A.cel.E5 = '=DMAX(A1:B5,"R$",E1:E2)'; A.tom.E5 = "cheia"; A.tom.E2 = "destino"; def.cursor = "E2";
      if (f.conta) { A.cel.E4 = "QUANTOS"; delete A.cel.E5; A.tom.E5 = "destino"; const g = G({ E2: certo }, certo + " em E2"), p = poe('=BDCONTARA(A1:B5;"NOME";E1:E2)', "E5"); return pede(def, [g, p], Object.assign({ baralho: mistura(r, [g, G({ E2: a }), p, poe('=BDCONTAR(A1:B5;"NOME";E1:E2)', "E5")]) }, T)); }
      return escreve(r, def, certo, [a, "=" + a, a + "*"], { x: T });
    },
    bdUm(r, f) {
      const k = ent(r, 10, 60), C = ["P-" + k, "P-" + k + um(r, ["0", "5", "A"]), "P-" + (k + ent(r, 1, 9)), "P-" + (k + ent(r, 11, 30))], N = nomes(r, 4, FEIRA), L = mistura(r, C.map((c, i) => [c, N[i]])), def = mesa(["CÓDIGO", "PEÇA"], L, { E1: "CÓDIGO", E4: "PEÇA" }, "E5"), A = def.abas[0], F = (c) => '=BDEXTRAIR(A1:B5;"' + c + '";E1:E2)', certo = L.find((q) => q[0] === C[0])[1], T = Object.assign({ troca: { K: C[0], Z: "Z-" + k } }, S6);
      if (f.forma === "escolha") { A.cel.E2 = f.nada ? "Z-" + k : f.exato ? '="=' + C[0] + '"' : C[0]; A.tom.E2 = "cheia"; return quanto(r, def, F("PEÇA"), f.nada ? ["#NÚM!", "0"] : f.exato ? ["#NÚM!", "#VALOR!"] : [certo, "#VALOR!"], T); }
      if (f.estoque) { const Q = mistura(r, [ent(r, 200, 400), ent(r, 101, 199), ent(r, 100, 180), ent(r, 10, 90)]), d2 = mesa(["PEÇA", "TEM"], N.map((n, i) => [n, Q[i]]), { E1: "TEM", E4: "PEÇA" }, "E5"), g = G({ E2: ">=200" }), p = poe(F("PEÇA")); return pede(d2, [g, p], Object.assign({ baralho: mistura(r, [g, G({ E2: ">=100" }), p, poe(F("TEM"))]) }, S6)); }
      const g = G({ E2: '="=' + C[0] + '"' }), p = poe(F("PEÇA")); return pede(def, [g, p], Object.assign({ baralho: mistura(r, [g, G({ E2: C[0] }), p, poe(F("CÓDIGO"))]) }, T));
    },
    filtroAv(r, f) {
      const [c, c2] = duas(r, CID), N = nomes(r, 4, GENTE), V = soltos(r, 4, 5, 90), S = mistura(r, ["ATRASADO", "ATRASADO", "ok", "ok"]), Av = (g) => ({ avancado: { em: "A1:C5", grade: g, para: "A7" }, nome: "Avançado: critérios " + g + ", copiar para A7" }), O = { cols: 6, linhas: 10 };
      if (f.ou) { const L = mistura(r, [["ouro", c], ["ouro", c2], ["prata", c], ["prata", c2]]).map((q, i) => [N[i], q[0], q[1]]), def = mesa(["NOME", "PLANO", "CIDADE"], L, { E1: "PLANO", F1: "CIDADE", E2: "ouro", F3: c }), p = Av("E1:F3"); return pede(def, [p], Object.assign({ baralho: mistura(r, [p, Av("E1:F2"), Av("E1:E2"), Av("F1:F3")]), troca: { C: c } }, O)); }
      const L = N.map((n, i) => [n, S[i], V[i]]), def = mesa(["NOME", "SITUAÇÃO", "R$"], L, { E1: "SITUAÇÃO", E2: "ATRASADO" }), i = S.indexOf("ATRASADO"), p = Av("E1:E2"); def.abas[0].largas = { D: .3, B: 1.45, E: 1.45, C: .8, F: .7 };
      if (f.forma === "escolha") { if (f.quantas) return veja(def, [p], mistura(r, ["1", "2", "4"]), "2", Object.assign({ fica: ["A9", N[S.lastIndexOf("ATRASADO")]] }, O)); def.antes = [p]; const v = ent(r, 100, 900), R = "Continua " + V[i]; return veja(def, [poe(v, "C" + (i + 2))], mistura(r, [R, "Muda para " + v, "A cópia some"]), R, Object.assign({ fica: ["C8", V[i]], troca: { N: N[i], V: v } }, O)); }
      if (f.maior) { const k = 20, Q = mistura(r, [20, ent(r, 21, 60), ent(r, 21, 60), ent(r, 2, 19)]), d2 = mesa(["PEÇA", "COR", "QTD"], nomes(r, 4, FEIRA).map((t, j) => [t, um(r, ["azul", "verde"]), Q[j]]), { E1: "QTD" }), g = G({ E2: ">" + k }); d2.abas[0].tom.E2 = "destino"; return pede(d2, [g, p], Object.assign({ baralho: mistura(r, [g, G({ E2: k }), p, Av("E2:E2")]) }, O)); }
      return pede(def, [p], Object.assign({ baralho: mistura(r, [p, Av("E2:E2"), "Ctrl+Shift+L", { classifica: ["B"], nome: "Classificar por SITUAÇÃO" }]) }, O));
    },
    subTot(r, f) {
      const [a, b] = duas(r, ["Norte", "Sul", "Leste", "Oeste"]), V = valores(r, 4), ordem = f.pronta ? [a, a, b, b] : [a, b, a, b], L = ordem.map((x, i) => [x, "seg ter qua qui".split(" ")[i], V[i]]), def = mesa(["LOJA", "DIA", "R$"], f.pronta ? L.sort((p, q) => p[0].localeCompare(q[0])) : L, null, null), O = { cols: 5, linhas: 9 }, s = V.reduce((x, y) => x + y, 0); def.cursor = "A2";
      const St = (p, c) => ({ subtot: { por: p, soma: c }, nome: "Subtotal: a cada " + { A: "LOJA", B: "DIA" }[p] + ", somar " + { B: "DIA", C: "R$" }[c] }), k = { classifica: ["A"], nome: "Classificar por LOJA" }, k2 = { classifica: ["C"], nome: "Classificar por R$" };
      if (f.forma === "escolha") {
        if (f.dobro) { def.antes = [St("A", "C")]; const x = f.sub ? "=SUBTOTAL(9;C2:C7)" : "=SOMA(C2:C7)"; def.abas[0].cel.E1 = "CONFERE"; def.abas[0].tom.E1 = "cab"; def.abas[0].tom.E2 = "destino"; return quanto(r, def, poe(x, "E2"), [f.sub ? s * 2 : s, s * 3], Object.assign({ em: "E2" }, O)); }
        return veja(def, [St("A", "C")], mistura(r, ["1", "2", "3"]), "2", Object.assign({ fica: ["A3", a + " Total"], troca: { A: a } }, O));
      }
      if (f.pronta) return pede(def, [St("A", "C")], Object.assign({ baralho: mistura(r, [St("A", "C"), St("A", "B"), St("B", "C"), poe("=SOMA(C2:C5)", "C6")]) }, O));
      return pede(def, [k, St("A", "C")], Object.assign({ baralho: mistura(r, [k, k2, St("A", "C"), St("B", "C")]) }, O));
    }
  });

  CA1.BLOCOS.push({
    id: "E16", encontro: 16, nome: "Análise de dados", titulo: "Biblioteca Submersa",
    comandos: {
      somaDuas: { nome: "SOMASES: somar com duas condições", licao: "e16-somases", teclas: "=SOMASES(…)", golpe: ["Tridente", "corte", "SOMASES"], bicho: "ogro", vilao: "Ogro das Duas Condições", outros: [["meio", "Meio-a-Meio da Venda"]],
        faz: "Soma só as linhas que passam em todas as condições.", onde: "Vendas de uma pessoa em um mês.", dica: "Primeiro o que somar. Depois os pares: onde procurar, o quê.", porque: "SOMASES exige todas as condições na mesma linha. Os intervalos começam e terminam juntos." },
      contaDuas: { nome: "CONT.SES e MÉDIASES", licao: "e16-contses", teclas: "=CONT.SES(…)", golpe: ["Arpão", "raio", "CONT.SES"], bicho: "centolinha", vilao: "Centolinha dos Pedidos", outros: [["guarda", "Guarda do Mínimo"]],
        faz: "Conta, ou tira a média, com várias condições.", onde: "Quantos clientes ouro, tempo médio de cada um.", dica: "Contar só pede os pares. Média precisa também dos números.", porque: "Para usar um limite que está em uma célula, junte com &: \">=\"&E2. Entre aspas, E2 é só texto." },
      bdSoma: { nome: "BDSOMA: a pergunta numa grade", licao: "e16-bdsoma", teclas: "=BDSOMA(…)", golpe: ["Mapa", "chuva", "BDSOMA"], bicho: "placa", vilao: "Placa da Pergunta", outros: [["fantasma", "Fantasma da Linha Vazia"]],
        faz: "Lê a pergunta escrita em uma grade e soma.", onde: "Relatório em que a pergunta muda toda hora.", dica: "A tabela entra com o título. A grade também.", porque: "O título da grade precisa ser igual ao da tabela. Linha vazia na grade deixa passar todo mundo." },
      bdFamilia: { nome: "A família BD: contar, média, maior", licao: "e16-bdcontar", teclas: "=BDCONTAR(…)", golpe: ["Cardume", "corte", "BD"], bicho: "oca", vilao: "Boca Oca dos Textos", outros: [["ogro", "Ogro do Maior Valor"]],
        faz: "Responde outras perguntas com a mesma grade.", onde: "Quantidade, média e maior compra de um grupo.", dica: "O que você vai contar é número ou texto?", porque: "BDCONTAR só conta números. Para nomes, use BDCONTARA. As outras têm os mesmos três pedaços." },
      bdOu: { nome: "OU: uma linha para cada jeito", licao: "e16-ou-linhas", teclas: "Grade com 2 linhas", golpe: ["Forcado", "raio", "OU na grade"], bicho: "meio", vilao: "Meio-a-Meio da Grade", outros: [["torre", "Torre das Linhas"]],
        faz: "Separa em linhas o que pode ser um ou outro.", onde: "Clientes ouro ou antigos, peças azuis ou verdes.", dica: "Na mesma linha é E. Em linhas diferentes é OU.", porque: "Cada linha da grade é um jeito de passar. Pare na última linha escrita." },
      bdExato: { nome: "Só a Ana, sem a Anabela", licao: "e16-exato", teclas: "=\"=Ana\"", golpe: ["Agulha", "corte", "=\"=Ana\""], bicho: "trocaletra", vilao: "Trocaletra da Anabela", outros: [["bruxa", "Bruxa dos Quase Iguais"]],
        faz: "Pede o texto exato na grade.", onde: "Nomes e códigos parecidos.", dica: "Na grade, Ana quer dizer: começa com Ana.", porque: "A célula precisa mostrar =Ana. Escreva =\"=Ana\", porque =Ana sozinho vira fórmula e dá #NOME?." },
      bdUm: { nome: "BDEXTRAIR: um registro só", licao: "e16-bdextrair", teclas: "=BDEXTRAIR(…)", golpe: ["Pinça", "raio", "BDEXTRAIR"], bicho: "bruxa", vilao: "Bruxa do Registro Único", outros: [["trocaletra", "Trocaletra do Código"]],
        faz: "Traz o único registro que passa na grade.", onde: "Peça de um código, professor de uma sala.", dica: "Quantas linhas passam na grade: nenhuma, uma ou mais?", porque: "Nenhuma linha dá #VALOR!. Mais de uma dá #NÚM!. O erro avisa que a pergunta está errada ou larga." },
      filtroAv: { nome: "Filtro Avançado: copiar o resultado", licao: "e16-avancado", teclas: "Dados, Avançado", golpe: ["Rede", "chuva", "Avançado"], bicho: "gosma", vilao: "Gosma da Lista do Chefe", outros: [["repeteco", "Repeteco da Cópia"]],
        faz: "Copia para outro lugar só as linhas que passam.", onde: "Lista de atrasados para entregar.", dica: "Os critérios começam no título e vão até a última linha escrita.", porque: "O filtro avançado lê a mesma grade. O resultado é uma cópia parada: mudou a lista, rode de novo." },
      subTot: { nome: "Um total embaixo de cada grupo", licao: "e16-subtotal", teclas: "Dados, Subtotal", golpe: ["Âncora", "corte", "Subtotal"], bicho: "torre", vilao: "Torre dos Grupos", outros: [["senhor", "Senhor do Total Geral"]],
        faz: "Põe um total a cada mudança de grupo e o geral no fim.", onde: "Vendas por loja, horas por turma.", dica: "O total sai a cada mudança. Os iguais estão juntos?", porque: "Classifique antes, senão o mesmo grupo ganha dois totais. SUBTOTAL ignora os outros subtotais, e SOMA conta em dobro." }
    },
    situacoes: {
      somaDuas: [
        { id: "16a1", tipo: "somaDuas", forma: "fazer", cfg: {}, cena: ["O que somar vem primeiro. Depois, os pares."], pergunta: "Quanto {A} vendeu de {B}?" },
        { id: "16a2", tipo: "somaDuas", forma: "escolha", cfg: {}, cena: ["A fórmula soma R$ quando NOME é {A} e ITEM é {B}."], pergunta: "Quanto dá?" },
        { id: "16a3", tipo: "somaDuas", forma: "fazer", cfg: { cada: 1 }, cena: ["Escreva uma vez e leve para o outro nome."], pergunta: "Quanto cada um vendeu em {M}?" },
        { id: "16a4", tipo: "somaDuas", forma: "escolha", cfg: { quantas: 1 }, cena: ["A fórmula soma R$ quando NOME é {A} e ITEM é {B}."], pergunta: "Quantas linhas entram na soma?" },
        { id: "16a5", forma: "situacao", roteiro: "e16-sit-feira" }
      ],
      contaDuas: [
        { id: "16b1", tipo: "contaDuas", forma: "fazer", cfg: {}, cena: ["O chefe quer saber quantos, e não quanto."], pergunta: "Quantos clientes ouro são de {C}?" },
        { id: "16b2", tipo: "contaDuas", forma: "escolha", cfg: {}, cena: ["Em E2 vai entrar uma conta de quem é {A} e tem R$ maior que {N}."], pergunta: "Quantas linhas passam?", dica: "Maior que {N}: o {N} exato não entra." },
        { id: "16b3", tipo: "contaDuas", forma: "fazer", cfg: { media: 1 }, cena: ["Agora a pergunta é quanto cada um gasta, em média."], pergunta: "Qual é a média dos clientes ouro de {C}?" },
        { id: "16b4", tipo: "contaDuas", forma: "fazer", cfg: { minimo: 1 }, cena: ["O MÍNIMO está em E2 e pode mudar."], pergunta: "Quantas linhas de {A} chegam ao mínimo?" }
      ],
      bdSoma: [
        { id: "16c1", tipo: "bdSoma", forma: "fazer", cfg: {}, cena: ["A pergunta já está escrita na grade, em E1:E2."], pergunta: "Some o R$ do que a grade pede." },
        { id: "16c2", tipo: "bdSoma", forma: "escolha", cfg: {}, cena: ["O TOTAL lê a grade E1:E2. Você troca {A} por {B} em E2."], pergunta: "Quanto E5 mostra?" },
        { id: "16c3", tipo: "bdSoma", forma: "fazer", cfg: { dupla: 1 }, cena: ["A grade ainda está vazia."], pergunta: "Some o R$ dos clientes ouro de {C}." },
        { id: "16c4", tipo: "bdSoma", forma: "escolha", cfg: { vazia: 1 }, cena: ["A grade vai até E3, mas E3 está vazia."], pergunta: "Quanto dá =BDSOMA(A1:C6;\"R$\";E1:E3)?", dica: "Linha vazia na grade quer dizer: qualquer um passa." },
        { id: "16c5", tipo: "bdSoma", forma: "fazer", cfg: { maior: 1 }, cena: ["Quem tem 5 faltas ainda não entra."], pergunta: "Some as FALTAS de quem tem mais de 5." }
      ],
      bdFamilia: [
        { id: "16d1", tipo: "bdFamilia", forma: "fazer", cfg: {}, cena: ["A grade pede {C}. CLIENTE é texto."], pergunta: "Conte quantos clientes são." },
        { id: "16d2", tipo: "bdFamilia", forma: "escolha", cfg: { texto: 1 }, cena: ["A grade pede {C}. Alguém usa BDCONTAR na coluna CLIENTE."], pergunta: "Quanto dá?" },
        { id: "16d3", tipo: "bdFamilia", forma: "fazer", cfg: { maior: 1 }, cena: ["A grade pede {C}."], pergunta: "Qual foi a maior compra desse grupo?" },
        { id: "16d4", tipo: "bdFamilia", forma: "escolha", cfg: {}, cena: ["A grade pede {C}. Alguém usa BDCONTARA na coluna CLIENTE."], pergunta: "Quanto dá?" },
        { id: "16d5", tipo: "bdFamilia", forma: "fazer", cfg: { media: 1 }, cena: ["A grade pede {C}."], pergunta: "Qual é a compra média desse grupo?" }
      ],
      bdOu: [
        { id: "16e1", tipo: "bdOu", forma: "fazer", cfg: { cores: 1 }, cena: ["Serve uma cor ou a outra."], pergunta: "Some a QTD das peças {A} ou {B}." },
        { id: "16e2", tipo: "bdOu", forma: "escolha", cfg: { junto: 1 }, cena: ["ouro e >=5 estão na mesma linha da grade."], pergunta: "Quantas pessoas passam?" },
        { id: "16e3", tipo: "bdOu", forma: "escolha", cfg: {}, cena: ["ouro está na linha 2 da grade, e >=5 está na linha 3."], pergunta: "Quantas pessoas passam?" },
        { id: "16e4", tipo: "bdOu", forma: "fazer", cfg: {}, cena: ["Ganha presente quem é ouro ou tem 5 anos ou mais."], pergunta: "Monte a grade e conte quantos são." },
        { id: "16e5", forma: "situacao", roteiro: "e16-sit-leao" }
      ],
      bdExato: [
        { id: "16f1", tipo: "bdExato", forma: "fazer", cfg: {}, cena: ["A fórmula do MAIOR já está pronta e lê E2."], pergunta: "O que escrever em E2 para valer só {A}, sem {B}?" },
        { id: "16f2", tipo: "bdExato", forma: "escolha", cfg: {}, cena: ["Na grade está escrito {A}, sem mais nada."], pergunta: "Qual é o MAIOR que o BDMÁX traz?" },
        { id: "16f3", tipo: "bdExato", forma: "escolha", cfg: { exato: 1 }, cena: ["Na grade está escrito =\"={A}\", e a célula mostra ={A}."], pergunta: "Qual é o MAIOR que o BDMÁX traz?" },
        { id: "16f4", tipo: "bdExato", forma: "fazer", cfg: { conta: 1 }, cena: ["{B} não entra na conta."], pergunta: "Quantas linhas são só de {A}?" },
        { id: "16f5", forma: "situacao", roteiro: "e16-sit-mesma-letra" }
      ],
      bdUm: [
        { id: "16g1", tipo: "bdUm", forma: "fazer", cfg: {}, cena: ["Há códigos que começam igual."], pergunta: "Traga a PEÇA do código {K}." },
        { id: "16g2", tipo: "bdUm", forma: "escolha", cfg: {}, cena: ["Na grade está escrito só {K}."], pergunta: "O que o BDEXTRAIR mostra?", dica: "Quantos códigos começam com {K}?" },
        { id: "16g3", tipo: "bdUm", forma: "escolha", cfg: { nada: 1 }, cena: ["Na grade está escrito {Z}."], pergunta: "O que o BDEXTRAIR mostra?" },
        { id: "16g4", tipo: "bdUm", forma: "fazer", cfg: { estoque: 1 }, cena: ["Só uma peça tem tudo isso em estoque."], pergunta: "Que peça tem 200 ou mais?" }
      ],
      filtroAv: [
        { id: "16h1", tipo: "filtroAv", forma: "fazer", cfg: {}, cena: ["O chefe quer uma lista separada, sem mexer na sua."], pergunta: "Copie só os atrasados para A7." },
        { id: "16h2", tipo: "filtroAv", forma: "escolha", cfg: {}, cena: ["Os atrasados já foram copiados. Você muda o R$ de {N} para {V} na lista."], pergunta: "O que acontece na cópia?" },
        { id: "16h3", tipo: "filtroAv", forma: "fazer", cfg: { maior: 1 }, cena: ["A grade ainda está vazia. 20 não entra."], pergunta: "Copie para A7 o que tem QTD maior que 20." },
        { id: "16h4", tipo: "filtroAv", forma: "escolha", cfg: { quantas: 1 }, cena: ["O Filtro Avançado vai copiar a lista para A7, com a grade E1:E2."], pergunta: "Quantas pessoas vão para a cópia?" },
        { id: "16h5", tipo: "filtroAv", forma: "fazer", cfg: { ou: 1 }, cena: ["A grade já diz: ouro ou de {C}."], pergunta: "Copie para A7 com os critérios certos." },
        { id: "16h6", forma: "situacao", roteiro: "e16-sit-carta" }
      ],
      subTot: [
        { id: "16i1", tipo: "subTot", forma: "fazer", cfg: {}, cena: ["As lojas estão misturadas."], pergunta: "Mostre o total de R$ de cada LOJA." },
        { id: "16i2", tipo: "subTot", forma: "escolha", cfg: {}, cena: ["As lojas estão misturadas, e você já clica em Subtotal, a cada LOJA."], pergunta: "Quantos totais de {A} saem?" },
        { id: "16i3", tipo: "subTot", forma: "fazer", cfg: { pronta: 1 }, cena: ["A tabela já está em ordem de LOJA."], pergunta: "Ponha o total de R$ a cada LOJA." },
        { id: "16i4", tipo: "subTot", forma: "escolha", cfg: { pronta: 1, dobro: 1 }, cena: ["Os subtotais já estão na tabela. Alguém confere com =SOMA(C2:C7)."], pergunta: "Quanto dá?", dica: "SOMA conta as vendas e conta os subtotais outra vez." },
        { id: "16i5", tipo: "subTot", forma: "escolha", cfg: { pronta: 1, dobro: 1, sub: 1 }, cena: ["Os subtotais já estão na tabela. Alguém confere com =SUBTOTAL(9;C2:C7)."], pergunta: "Quanto dá?" }
      ]
    },
    fases: [
      { nome: "Praia das Duas Condições", parte: "Vários critérios", reg: 0, lugar: 4, novos: ["somaDuas", "contaDuas"], bichos: ["ogro", "centolinha", "meio"], lutas: [["somaDuas", "16a1", 0], ["somaDuas", "16a4", 1], ["contaDuas", "16b1", 0], ["contaDuas", "16b2", 1], ["somaDuas", "16a2", 1], ["juntaE", "*", 2], ["contaDuas", "16b3", 1]], chefe: { nome: "Ogro das Duas Condições", bicho: "ogro", rodadas: [["somaDuas", "16a3"], ["contaDuas", "16b4"], ["somaDuas", "16a5"]] } },
      { nome: "Recife das Perguntas", parte: "Perguntas numa grade", reg: 1, lugar: 7, novos: ["bdSoma", "bdFamilia"], bichos: ["placa", "oca", "fantasma"], lutas: [["bdSoma", "16c1", 0], ["bdSoma", "16c2", 1], ["bdFamilia", "16d1", 0], ["bdFamilia", "16d2", 1], ["bdSoma", "16c4", 1], ["avisaErro", "*", 2], ["bdFamilia", "16d3", 1]], chefe: { nome: "Placa da Pergunta", bicho: "placa", rodadas: [["bdSoma", "16c3"], ["bdFamilia", "16d5"], ["bdSoma", "16c5"]] } },
      { nome: "Galeria dos Quase Iguais", parte: "Perguntas numa grade", reg: 1, lugar: 6, novos: ["bdOu", "bdExato"], bichos: ["meio", "trocaletra", "torre"], lutas: [["bdOu", "16e1", 0], ["bdOu", "16e2", 1], ["bdExato", "16f2", 0], ["bdExato", "16f1", 1], ["bdOu", "16e3", 1], ["filaSes", "*", 2], ["bdExato", "16f3", 1]], chefe: { nome: "Trocaletra da Anabela", bicho: "trocaletra", rodadas: [["bdOu", "16e4"], ["bdExato", "16f4"], ["bdOu", "16e5"], ["bdExato", "16f5"]] } },
      { nome: "Porão das Listas", parte: "Listas e totais prontos", reg: 2, lugar: 5, novos: ["bdUm", "filtroAv", "subTot"], bichos: ["bruxa", "gosma", "torre"], lutas: [["bdUm", "16g1", 0], ["bdUm", "16g2", 1], ["filtroAv", "16h1", 0], ["filtroAv", "16h2", 1], ["subTot", "16i2", 0], ["subTot", "16i1", 1], ["bdUm", "16g3", 1], ["totaisT", "*", 2], ["subTot", "16i4", 1]], chefe: { nome: "Torre dos Grupos", bicho: "torre", rodadas: [["bdUm", "16g4"], ["filtroAv", "16h5"], ["subTot", "16i3"], ["filtroAv", "16h6"]] } },
      { nome: "A Biblioteca Submersa", parte: "Tudo junto", reg: 3, lugar: 8, novos: [], bichos: ["ogro", "bruxa", "placa", "gosma"], semNome: true, lutas: [["contaDuas", "*", 2], ["bdFamilia", "*", 2], ["soNaoAchou", "*", 2], ["bdExato", "*", 2], ["filtroAv", "*", 2]], chefe: { nome: "Senhor das Profundezas", bicho: "senhor", rodadas: [["somaDuas", "*"], ["bdOu", "*"], ["bdUm", "*"], ["filtroAv", "16h3"], ["subTot", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
