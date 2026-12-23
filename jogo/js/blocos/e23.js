/* Bloco 23 · E23 Tabelas dinâmicas. Cada campo é um botão que diz para onde vai. A lista e o resumo ficam na mesma tela; quando se cruzam duas perguntas, o resumo ganha a própria aba. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco, Me = CA1.mesa;
  const { ent, um, mistura, nomes, pede, veja, GENTE, poe, registra } = CA1.KIT;
  const LADO = { cols: 7, linhas: 8 }, RES = { cols: 5, linhas: 8 }, C = (c, a, o) => Object.assign({ campo: [c, a] }, o), CLIQ = (id) => ({ em: id, nome: "Clique em " + id }), ATU = "Ctrl+Alt+F5", br = (v, nf) => typeof v === "number" ? P.formata(v, nf || "General") : String(v);
  /* a: o campo que mais se compara; b: o segundo; v: o que se soma. As perguntas vêm prontas, com as palavras do assunto */
  const DOM = [
    { t: "Vendas", a: "LOJA", A: ["Sul", "Norte", "Leste", "Oeste"], b: "PAGOU", B: ["pix", "cartão"], v: "R$", qa: "Quanto cada LOJA vendeu?", qb: "Quanto entrou por cada jeito de pagar?", so: "só do que se pagou com" },
    { t: "Horas", a: "TÉCNICO", A: GENTE, b: "SETOR", B: ["Solda", "Pintura"], v: "HORAS", qa: "Quantas HORAS cada TÉCNICO fez?", qb: "Quantas HORAS cada SETOR gastou?", so: "só do setor" },
    { t: "Pecas", a: "MÁQUINA", A: ["Torno", "Fresa", "Prensa", "Serra"], b: "TURNO", B: ["dia", "noite"], v: "PEÇAS", qa: "Quantas PEÇAS cada MÁQUINA fez?", qb: "Quantas PEÇAS cada TURNO fez?", so: "só do turno" },
    { t: "Feira", a: "BARRACA", A: ["Bolo", "Pastel", "Caldo", "Suco"], b: "CIDADE", B: ["Poá", "Mogi"], v: "R$", qa: "Quanto cada BARRACA vendeu?", qb: "Quanto se vendeu em cada CIDADE?", so: "só da cidade" }];
  /* n linhas, todos os nomes de a aparecem, e cada b aparece com cada um deles se couber */
  const dados = (r, D, n, na, passo) => { const A = nomes(r, na || 3, D.A), L = []; for (let i = 0; i < n; i++) L.push([A[i % A.length], i < A.length ? um(r, D.B) : null, ent(r, 2, 18) * (passo || 5)]); L.forEach((l, i) => { if (l[1] === null) l[1] = D.B.find((b) => b !== L[i - A.length][1]); }); return { A, L: mistura(r, L) }; };
  const T3 = (L, cab, nf) => { const cel = {}, tom = {}; cab.forEach((t, j) => { cel["BCD"[j] + 2] = t; }); L.forEach((l, i) => l.forEach((v, j) => { if (v !== null && v !== undefined) cel["BCDE"[j] + (3 + i)] = v; })); return { cel, tom, nf: nf || {} }; };
  /* lista em B2:D…, resumo em F2 */
  const lado = (D, L, din, o) => { o = o || {}; const x = T3(L, o.cab || [D.a, D.b, D.v], o.nf), n = L.length + 2; return { abas: [Object.assign({ nome: "Planilha1", largas: o.largas || { A: .22, B: 1.02, C: .9, D: .8, E: .22, F: 1.42, G: 1.25 }, tabelas: o.solta ? undefined : [{ nome: D.t, em: "B2:" + "BCD"[(o.cab || [1, 1, 1]).length - 1] + n }], din: din ? [Object.assign({ em: "F2" }, o.solta ? { origem: "B2:D" + n } : { tabela: D.t }, din)] : undefined }, x)], cursor: o.cursor || "B3" }; };
  /* lista na aba DADOS, resumo em A3 da aba RESUMO */
  const resumo = (D, L, din, o) => { o = o || {}; const x = T3(L, o.cab || [D.a, D.b, D.v], o.nf); return { abas: [Object.assign({ nome: "DADOS", tabelas: [{ nome: D.t, em: "B2:D" + (L.length + 2) }] }, x), { nome: "RESUMO", cel: Object.assign({}, o.cel), tom: o.tom, din: [Object.assign({ em: "A3", tabela: D.t }, din)], largas: o.largas || { A: 1.5 } }], aba: 1, cursor: o.cursor || "A3" }; };
  const depois = (def, S, id) => { const M = Me.nova(JSON.parse(JSON.stringify(def))); (S || []).forEach((p) => Me.faz(M, p)); M.pasta.garante(); const q = Me.lerEnd(id), a = Me.at(M).a, v = a.valor(q[0], q[1]), k = a.cel(q[0], q[1]); return { v: v && v.e ? v.e : v, t: v && v.e ? v.e : br(v, k && k.nf), M }; };
  /* a linha em que um nome aparece no resumo */
  const linha = (def, S, col, nome) => { const M = depois(def, S, "A1").M, a = Me.at(M).a, c = "ABCDEFG".indexOf(col); for (let k = 0; k < 14; k++) if (String(a.valor(k, c)) === String(nome)) return k + 1; throw Error("não achei " + nome); };
  const olha = (r, def, S, id, ou, x) => { const v = depois(def, S, id), O = [...new Set([v.t].concat(ou.map((z) => typeof z === "number" ? br(z) : z)))]; if (O.length < 3) throw Error("iguais"); return veja(def, S, mistura(r, O.slice(0, 3)), v.t, Object.assign({ ve: [id, v.t] }, x)); };
  const tenta = (f) => { for (let i = 0; i < 60; i++) { try { return f(); } catch (e) { if (!/iguais/.test(e.message)) throw e; } } throw Error("sorteio não fechou"); };
  const LIN = (D, c, o) => Object.assign({ linhas: [c || D.a], valores: [{ campo: D.v }] }, o), soma = (L, f) => L.filter(f || (() => 1)).reduce((t, l) => t + l[2], 0);

  registra({
    criaD(r, f) {
      const D = f.D ? DOM[f.D] : um(r, DOM), { A, L } = dados(r, D, 5, 3);
      if (f.texto) { const i = ent(r, 0, 4), ruim = L.map((l, j) => j === i ? [l[0], l[1], "'dez"] : l), def = lado(D, ruim, { linhas: [D.a] }, { cursor: "F2" }); return veja(def, [C(D.v, "valores")], mistura(r, ["Contagem de " + D.v, "Soma de " + D.v, "#VALOR!"]), "Contagem de " + D.v, Object.assign({ fica: ["G2", "Contagem de " + D.v], troca: { V: D.v } }, LADO)); }
      if (f.forma === "escolha") return tenta(() => { const { A, L } = dados(r, D, 5, 3), X = L.find((l) => L.filter((z) => z[0] === l[0]).length === 2)[0], def = lado(D, L), S = [{ din: "F2" }, C(D.a, "linhas"), C(D.v, "valores")], ls = L.filter((l) => l[0] === X); void A; return olha(r, def, S, "G" + linha(def, S, "F", X), [ls[0][2], ls[1][2], 2], Object.assign({ troca: { X, Q: D.qa } }, LADO)); });
      if (f.muda) { const b = r() < .5, de = b ? D.a : D.b, para = b ? D.b : D.a; return pede(lado(D, L, LIN(D, de), { cursor: "F2" }), [C(para, "linhas", { sai: de })], Object.assign({ baralho: mistura(r, [C(para, "linhas", { sai: de }), C(para, "filtros"), C(para, "valores"), { contaD: "contagem" }]), troca: { Q: b ? D.qb : D.qa, D: de } }, LADO)); }
      const b = f.outro, c = b ? D.b : D.a, o = b ? D.a : D.b, S = [{ din: "F2" }, C(c, "linhas"), C(D.v, "valores")]; void A; return pede(lado(D, L), S, Object.assign({ baralho: mistura(r, S.concat(C(o, "linhas"))), troca: { Q: b ? D.qb : D.qa } }, LADO));
    },
    atualD(r, f) {
      const D = um(r, DOM), { A, L } = dados(r, D, 4, 3), i = ent(r, 0, 3), X = L[i][0], v = L[i][2], n = v + ent(r, 3, 9) * 10, id = "D" + (3 + i), def = lado(D, L, LIN(D), { cursor: "F2" }), T = { X, V: v, N: n, B: D.v, C: D.a };
      if (f.erro) { const Y = X + um(r, ["a", "e", "s"]), k = L.findIndex((l) => l[0] !== X), par = L.map((l, j) => j === k ? [Y, l[1], l[2]] : l), d = lado(D, par, LIN(D), { cursor: "F2" }), S = [poe(X, "B" + (3 + k)), ATU]; return pede(d, S, Object.assign({ baralho: mistura(r, S.concat(poe(X, "F" + linha(d, [], "F", Y)), poe(Y, "B" + (3 + i)))), troca: { X, Y } }, LADO)); }
      if (f.nova) { const Y = D.A.find((a) => !A.includes(a)) || "Bia", w = ent(r, 4, 15) * 5, tot = soma(L), d = lado(D, L, LIN(D), { solta: !f.tab, cursor: "B3" }), S = [{ nova: [Y, D.B[0], w] }, ATU], id2 = "G" + linha(d, S, "F", "Total Geral"); return olha(r, d, S, id2, [tot, tot + w, w], Object.assign({ troca: { Y, W: w, T: tot, C: D.a.toLowerCase() } }, LADO)); }
      if (f.forma === "escolha") return tenta(() => { const id2 = "G" + linha(def, [], "F", X), t = depois(def, [], id2).v; return olha(r, def, [poe(n, id)], id2, [t - v + n, n, 0], Object.assign({ troca: T }, LADO)); });
      const g = poe(n, "G" + linha(def, [], "F", X)); if (f.clique) { const S = [poe(n, id), CLIQ("F2"), "Alt+F5"]; return pede(def, S, Object.assign({ baralho: mistura(r, S.concat(g)), troca: T }, LADO)); }
      return pede(def, [poe(n, id), ATU], Object.assign({ baralho: mistura(r, [poe(n, id), ATU, g, { contaD: "max" }]), troca: T }, LADO));
    },
    cruzaD(r, f) {
      const D = um(r, DOM), { A, L } = dados(r, D, 6, 3), CR = { linhas: [D.a], colunas: [D.b], valores: [{ campo: D.v }] }, T = { A: D.a, B: D.b, V: D.v };
      if (f.forma === "escolha") { if (f.vazio) { const k = L.findIndex((l) => l[0] === A[0]), so = L.filter((l) => l[0] !== A[0] || l[1] === L[k][1]), b = D.B.find((x) => x !== L[k][1]), def = resumo(D, so, LIN(D)), S = [C(D.b, "colunas")], col = "BC"[D.B.slice().sort((x, y) => x.localeCompare(y, "pt")).indexOf(b)]; return veja(def, S, mistura(r, ["Fica vazio", "Aparece 0", "Aparece #N/D"]), "Fica vazio", Object.assign({ fica: [col + linha(def, S, "A", A[0]), null], troca: { X: A[0], Y: b } }, RES)); } const tot = soma(L), def = resumo(D, L, CR), S = [{ campo: [D.a, "colunas"], sai: D.b, nome: D.a + " em Colunas" }, C(D.b, "linhas")], M = depois(def, S, "A1"), u = "ABCDEFG"[A.length + 1]; void M; return olha(r, def, S, u + linha(def, S, "A", "Total Geral"), [tot * 2, Math.round(tot / 2), 0], Object.assign({ troca: Object.assign({ N: tot }, T) }, RES)); }
      if (f.um) return pede(resumo(D, L, LIN(D)), [C(D.b, "colunas")], Object.assign({ baralho: mistura(r, [C(D.b, "colunas"), C(D.b, "linhas"), C(D.b, "filtros"), C(D.b, "valores")]), troca: T }, RES));
      const alto = f.vira ? D.a : D.b, pe = f.vira ? D.b : D.a, S = [C(pe, "linhas"), C(alto, "colunas"), C(D.v, "valores")]; return pede(resumo(D, L, {}), S, Object.assign({ baralho: mistura(r, S.concat(C(alto, "filtros"))), troca: { A: pe, B: alto, V: D.v } }, RES));
    },
    filtroD(r, f) {
      const D = um(r, DOM), { A, L } = dados(r, D, 5, 3), b = um(r, D.B), o = D.B.find((x) => x !== b), T = { B: D.b, X: b, S: D.so };
      if (f.preso) { const def = lado(D, L, LIN(D, D.a, { filtros: { [D.b]: [b] } }), { cursor: "F2" }), S = [{ filtraD: [D.b, null] }]; return pede(def, S, Object.assign({ baralho: mistura(r, S.concat(ATU, { filtraD: [D.b, [o]] }, { contaD: "contagem" })), troca: { T: soma(L), P: soma(L, (l) => l[1] === b) } }, LADO)); }
      if (f.forma === "escolha") return tenta(() => { const { L } = dados(r, D, 5, 3), X = L.find((l) => L.filter((z) => z[0] === l[0]).length === 2)[0], ls = L.filter((l) => l[0] === X), def = lado(D, L, LIN(D), { cursor: "F2" }), S = [C(D.b, "filtros"), { filtraD: [D.b, [b]] }]; return olha(r, def, S, "G" + linha(def, S, "F", X), [ls[0][2] + ls[1][2], ls.find((l) => l[1] !== b)[2], 0], Object.assign({ troca: { X, B: b, N: ls[0][2] + ls[1][2], S: D.so } }, LADO)); });
      if (f.dois) { const LJ = ["A", "B", "C"], TP = um(r, [["TIPO", ["bala", "suco", "pão"]], ["SETOR", ["caixa", "copa", "horta"]]]), M = mistura(r, [0, 1, 2, 3, 4].map((i) => [LJ[i % 3], TP[1][(i + (i > 2 ? 1 : 0)) % 3], ent(r, 2, 18) * 5])), DD = { t: "Gastos", a: "LOJA", b: TP[0], v: "R$" }, F = mistura(r, LJ).slice(0, 2).sort(), fora = LJ.find((x) => !F.includes(x)), def = lado(DD, M, LIN(DD, TP[0], { filtros: { LOJA: null } }), { cursor: "F2" }), S = [{ filtraD: ["LOJA", F] }]; return pede(def, S, Object.assign({ baralho: mistura(r, S.concat({ filtraD: ["LOJA", [F[0]]] }, { filtraD: ["LOJA", [fora]] }, { filtraD: ["LOJA", [F[1]]] })), troca: { C: TP[0], F: F.join(" e ") } }, LADO)); }
      void A; const S = [C(D.b, "filtros"), { filtraD: [D.b, [b]] }]; return pede(lado(D, L, LIN(D), { cursor: "F2" }), S, Object.assign({ baralho: mistura(r, S.concat({ filtraD: [D.b, [o]] }, C(D.b, "colunas"))), troca: Object.assign({ Q: D.qa }, T) }, LADO));
    },
    resumoD(r, f) {
      const Q = { media: "a MÉDIA", max: "a MAIOR nota", min: "a MENOR nota", contagem: "QUANTAS notas há" }, D = { t: "Notas", a: "TURMA", b: "ALUNO", v: "NOTA" }, G = nomes(r, 5, GENTE), nt = () => { for (;;) { const a = [ent(r, 5, 9), ent(r, 5, 8), ent(r, 6, 10)], b = [ent(r, 6, 10), ent(r, 6, 10)], sa = a[0] + a[1] + a[2], sb = b[0] + b[1]; if (sa % 3 === 0 && sb % 2 === 0 && sb / 2 > sa / 3) return { a, b, sa, sb }; } }, N = nt(), L = mistura(r, N.a.map((v) => ["A", v]).concat(N.b.map((v) => ["B", v]))).map(([t, v], i) => [t, G[i], v]), def = lado(D, L, LIN(D), { cursor: "F2" });
      if (f.texto) { const g = nomes(r, 5, GENTE).slice(0, 3), Z = [["Poá", 3], ["Mogi", 2]], M = mistura(r, [0, 0, 0, 1, 1]).map((k, i) => [Z[k][0], g[i % 3], ent(r, 2, 9) * 10]), DD = { t: "Viagens", a: "CIDADE", b: "MOTORISTA", v: "R$" }, d = lado(DD, M, { linhas: ["CIDADE"] }, { cursor: "F2", largas: { A: .22, B: .95, C: 1.15, D: .62, E: .22, F: 1.4, G: 1.4 } }); return pede(d, [C("MOTORISTA", "valores")], Object.assign({ baralho: mistura(r, [C("MOTORISTA", "valores"), C("R$", "valores"), C("MOTORISTA", "filtros"), C("MOTORISTA", "colunas")]) }, LADO)); }
      if (f.forma === "escolha") { const k = f.conta ? "contagem" : "media"; return olha(r, def, [{ contaD: k }], f.conta ? "G3" : "G4", f.conta ? [N.sa, N.sa / 3, 5] : [N.sb, 2, N.sb / 2 + 1], Object.assign({ troca: { S: N.sa, B: N.sb } }, LADO)); }
      const k = f.sorteia ? um(r, ["max", "min", "contagem"]) : "media"; return pede(def, [{ contaD: k }], Object.assign({ baralho: mistura(r, ["media", "max", "min", "contagem"].map((x) => ({ contaD: x }))), troca: { Q: Q[k], S: N.sa, B: N.sb } }, LADO));
    },
    fatiaD(r, f) {
      const D = um(r, DOM), T = { V: D.v, A: D.a, B: D.b };
      if (f.cruz) { const W = [[20, 30], [40, 10], [15, 35], [45, 5], [25, 25]], q = mistura(r, W).slice(0, 3), A = nomes(r, 3, D.A), L = mistura(r, [].concat(...A.map((a, i) => D.B.map((b, j) => [a, b, q[i][j] * um(r, [1, 2])])))), def = resumo(D, L, { linhas: [D.a], colunas: [D.b], valores: [{ campo: D.v }] }); if (f.forma === "escolha") return tenta(() => { const id = "B" + ent(r, 5, 7), O = ["linha", "coluna", "total"].map((k) => depois(def, [{ comoD: k }], id).t), alvo = um(r, ["linha", "coluna"]); if (new Set(O).size < 3) throw Error("iguais"); return veja(def, [{ comoD: alvo }], mistura(r, O), O[alvo === "linha" ? 0 : 1], Object.assign({ ve: [id, O[alvo === "linha" ? 0 : 1]], troca: { X: id, K: alvo === "linha" ? "da Linha" : "da Coluna" } }, RES)); }); const l = r() < .5; return pede(def, [{ comoD: l ? "linha" : "coluna" }], Object.assign({ baralho: mistura(r, [{ comoD: "linha" }, { comoD: "coluna" }, { comoD: "total" }, { contaD: "media" }]), troca: { Q: l ? "Em cada " + D.a + ", que parte veio de cada " + D.b + "?" : "Em cada " + D.b + ", que parte veio de cada " + D.a + "?", K: l ? "linha" : "coluna" } }, RES)); }
      const pt = um(r, [[50, 30, 20], [60, 25, 15], [45, 35, 20], [70, 20, 10]]), k = um(r, [1, 2, 3]), A = nomes(r, 3, D.A), vs = mistura(r, pt), L = []; A.forEach((a, i) => { const t = vs[i] * k, p = Math.floor(t * .4); L.push([a, D.B[0], p], [a, D.B[1], t - p]); }); const def = lado(D, mistura(r, L), LIN(D), { cursor: "F2" }), S = [{ comoD: "total" }];
      if (f.forma === "escolha") return tenta(() => { const i = ent(r, 0, 2), id = "G" + linha(def, [], "F", A[i]); return olha(r, def, S, id, [br(vs[i] * k / 100, "0.00%"), "33,33%", "100,00%", br(vs[(i + 1) % 3] / 100, "0.00%")], Object.assign({ troca: { X: A[i], N: vs[i] * k, T: 100 * k } }, LADO)); });
      return pede(def, S, Object.assign({ baralho: mistura(r, S.concat({ comoD: "linha" }, { contaD: "media" }, { contaD: "contagem" })), troca: T }, LADO));
    },
    mesesD(r, f) {
      const D = um(r, [{ t: "Consumo", a: "DIA", v: "KWH", q: "Quanto se gastou de energia" }, { t: "Vendas", a: "DATA", v: "R$", q: "Quanto se vendeu" }, { t: "Obras", a: "DIA", v: "SACOS", q: "Quantos SACOS se usaram" }]), m0 = ent(r, 0, 3), NM = ["jan", "fev", "mar", "abr", "mai", "jun"], dia = (m) => P.serialData(2026, m + 1, ent(r, 1, 27)), ds = [m0, m0, m0 + 1, m0 + 1, m0 + 2].map(dia), L = [...new Set(ds)].sort((a, b) => a - b).map((d) => [d, ent(r, 2, 18) * 5]); if (L.length < 5) return this.mesesD(r, f);
      const mk = (LL) => lado(D, LL, { linhas: [D.a], valores: [{ campo: D.v }] }, { cab: [D.a, D.v], cursor: "F3", nf: { "B3:B7": "dd/mm/yyyy" }, largas: { A: .22, B: 1.2, C: .7, D: .22, E: .22, F: 1.42, G: 1.2 } }), def = mk(L), AG = { agrupaD: "meses" }, T = { Q: D.q, M: NM[m0 + 1] };
      if (f.ruim) { const LL = L.map((l) => l.slice()); LL[4][0] = "'31/02/2026"; const R = "Recusa: há uma data em texto"; return veja(mk(LL), [], mistura(r, [R, "Agrupa e deixa essa de fora", "Põe essa data em fevereiro"]), R, Object.assign({ recusa: AG }, LADO)); }
      if (f.forma === "escolha") { if (f.linhas) return veja(def, [AG], mistura(r, ["3", "5", "12"]), "3", Object.assign({ fica: ["F6", "Total Geral"] }, LADO)); return tenta(() => { const id = "G" + linha(def, [AG], "F", T.M), d = L.slice(2, 4); return olha(r, def, [AG], id, [d[0][1], d[1][1], 2], Object.assign({ troca: T }, LADO)); }); }
      const S = f.conta ? [AG, { contaD: "contagem" }] : [AG]; return pede(def, S, Object.assign({ baralho: mistura(r, S.concat(f.conta ? [{ contaD: "media" }, { contaD: "max" }] : [{ contaD: "contagem" }, C(D.a, "filtros"), { comoD: "total" }])), troca: T }, LADO));
    },
    calculaD(r, f) {
      const X = um(r, [["BARRACA", ["Pastel", "Doce", "Suco"], "VENDA", "CUSTO", "LUCRO"], ["CIDADE", ["Poá", "Mogi", "Suzano"], "RECEBEU", "GASTOU", "SOBRA"], ["LOJA", ["Sul", "Norte", "Leste"], "ENTROU", "SAIU", "FICOU"]]), D = { t: "Caixa", a: X[0], b: X[2], v: X[3] }, [, , e, s, n] = X, A = nomes(r, 2, X[1]), V = um(r, [[100, 60, 200, 140], [200, 150, 100, 40], [80, 20, 160, 120], [120, 60, 80, 60]]), L = [[A[0], V[0] / 2, V[1] / 2], [A[1], V[2], V[3]], [A[0], V[0] / 2, V[1] / 2]], def = lado(D, L, { linhas: [X[0]], valores: [{ campo: e }] }, { cursor: "F2", largas: { A: .22, B: 1.02, C: .95, D: .9, E: .22, F: 1.4, G: 1.3 } }), F = (nm, c) => ({ calcD: [nm, c], so: 1 }), T = { N: n, E: e, S: s };
      if (f.margem) { const M = "MARGEM", ok = F(M, "=(" + e + "-" + s + ")/" + e); if (f.forma === "escolha") { const m1 = (V[0] - V[1]) / V[0], m2 = (V[2] - V[3]) / V[2], S = [ok], id = "G" + linha(def, S, "F", "Total Geral"); return olha(r, def, S, id, [br(m1 + m2, "0.00%"), br((m1 + m2) / 2, "0.00%"), "100,00%"], Object.assign({ troca: T }, LADO)); } return pede(def, [ok], Object.assign({ baralho: mistura(r, [ok, F(M, "=" + e + "-" + s + "/" + e), F(M, "=(" + e + "-" + s + ")/" + s), F(M, "=" + e + "/" + s)]), troca: T }, LADO)); }
      const ok = F(n, "=" + e + "-" + s); if (f.forma === "escolha") return tenta(() => { const i = ent(r, 0, 1), id = "G" + linha(def, [ok], "F", A[i]), v = i ? [V[2], V[3]] : [V[0], V[1]]; return olha(r, def, [ok], id, [v[0], v[0] + v[1], v[1]], Object.assign({ troca: Object.assign({ X: A[i] }, T) }, LADO)); });
      return pede(def, [ok], Object.assign({ baralho: mistura(r, [ok, F(n, "=" + s + "-" + e), F(n, "=" + e + "+" + s), F(n, "=" + e + "/" + s)]), troca: T }, LADO));
    },
    botoesD(r, f) {
      const X = um(r, [{ t: "Feira", a: "BARRACA", A: ["Bolo", "Pastel", "Suco", "Caldo"], b: "TIPO", B: ["doce", "salgado"], v: "R$" }, { t: "Cursos", a: "CURSO", A: ["Solda", "Torno", "Excel", "Desenho"], b: "TURNO", B: ["manhã", "noite"], v: "ALUNOS" }]), ALTO = { cols: 7, linhas: 11 }, A = nomes(r, 4, X.A), tp = mistura(r, [X.B[0], X.B[0], X.B[1], X.B[1]]), L = A.map((a, i) => [a, tp[i], ent(r, 2, 18) * 5]), b = um(r, X.B), o = X.B.find((z) => z !== b), T = { B: X.b, X: b }, mk = (so) => { const d = lado(X, L, LIN(X), { cursor: "F2" }); d.lugarS = "B8:C11"; if (so !== undefined) d.abas[0].segm = [{ tabela: X.t, dinamica: "F2", coluna: X.b, so, lugar: "B8:C11" }]; return d; };
      if (f.dois) { const Y = { t: "Entregas", a: "MOTO", A: ["Ana", "Bia", "Caio", "Duda"], b: "BAIRRO", B: ["Centro", "Jardim", "Vila"], v: "DIAS" }, G = nomes(r, 4, Y.A), M = G.map((g, i) => [g, Y.B[i % 3], ent(r, 1, 9)]), F = mistura(r, Y.B).slice(0, 2).sort(), d = lado(Y, M, LIN(Y), { cursor: "F2" }), S = [{ botao: F }]; d.abas[0].segm = [{ tabela: "Entregas", dinamica: "F2", coluna: "BAIRRO", so: null, lugar: "B8:C12" }]; return pede(d, S, Object.assign({ baralho: mistura(r, S.concat({ botao: [F[0]] }, { botao: [F[1]] }, { botao: [Y.B.find((z) => !F.includes(z))] })), troca: { F: F.join(" e ") } }, { cols: 7, linhas: 12 })); }
      if (f.forma === "escolha") return tenta(() => { const L2 = soma(L, (l) => l[1] === b), S = [{ botao: [b] }], d = mk(null); return olha(r, d, S, "G" + linha(d, S, "F", "Total Geral"), [soma(L), soma(L) - L2, 2], Object.assign({ troca: { X: b, T: soma(L) } }, ALTO)); });
      if (f.limpa) { const S = [{ limpaSeg: 1 }]; return pede(mk([b]), S, Object.assign({ baralho: mistura(r, S.concat({ botao: [o] }, ATU, { contaD: "contagem" })), troca: T }, ALTO)); }
      const S = [{ segmD: X.b }, { botao: [b] }]; return pede(mk(), S, Object.assign({ baralho: mistura(r, S.concat({ botao: [o] }, { segmD: X.v })), troca: T }, ALTO));
    },
    graficoD(r, f) {
      const X = um(r, [{ t: "Vendas", a: "LOJA", A: ["Sul", "Norte", "Leste"], b: "ANO", B: [2025, 2026], v: "R$" }, { t: "Pecas", a: "MÁQUINA", A: ["Torno", "Fresa", "Prensa"], b: "MÊS", B: ["jan", "fev"], v: "PEÇAS" }, { t: "Gastos", a: "TIPO", A: ["luz", "água", "frete"], b: "LOJA", B: ["A", "B"], v: "R$" }]), { A, L } = dados(r, X, 6, 3), G = { grafD: "colunas" }, b = um(r, X.B), o = X.B.find((z) => z !== b), TELA = { cols: 6, linhas: 12 }, mk = (o2, pronto) => { const d = resumo(X, L, LIN(X, X.a, o2), { largas: { A: 1.35, B: 1.25, C: .8, D: .8, E: .8, F: .8 } }); d.lugar = "C5:F12"; if (pronto) d.antes = [G]; return d; }, T = { A: X.a, B: X.b, X: b };
      if (f.muda) { const S = [C(X.b, "linhas", { sai: X.a })]; return pede(mk({}, 1), S, Object.assign({ baralho: mistura(r, S.concat(C(X.b, "filtros"), C(X.b, "valores"), { contaD: "contagem" })), troca: T }, TELA)); }
      const fl = { filtros: { [X.b]: null } }; if (f.forma === "escolha") return tenta(() => { const i = um(r, A), S = [{ filtraD: [X.b, [b]] }], d = mk(fl, 1), ls = L.filter((l) => l[0] === i); if (f.junto) { const id = "B" + linha(d, S, "A", "Total Geral"); return veja(d, S, mistura(r, ["Muda junto", "Continua igual", "Precisa ser refeito"]), "Muda junto", Object.assign({ fica: [id, soma(L, (l) => l[1] === b)], troca: T }, TELA)); } return olha(r, d, S, "B" + linha(d, S, "A", i), [ls[0][2] + ls[1][2], ls.find((l) => l[1] !== b)[2], 0], Object.assign({ troca: { X: i, B: X.b, Y: b } }, TELA)); });
      const S = [G, { filtraD: [X.b, [b]] }]; return pede(mk(fl), S, Object.assign({ baralho: mistura(r, S.concat({ filtraD: [X.b, [o]] }, { contaD: "contagem" })), troca: T }, TELA));
    },
    buscaD(r, f) {
      const X = um(r, [DOM[0], DOM[3], { t: "Horas", a: "NOME", A: GENTE, b: "SETOR", B: ["Solda", "Pintura"], v: "H" }]), I = "INFODADOSTABELADINÂMICA", { A, L } = dados(r, X, 4, 3), q = um(r, A), g = (cp, ...a) => "=" + I + '("' + X.v + '";' + cp + a.map((z) => ";" + z).join("") + ")", s = (t) => '"' + t + '"', curta = (f) => Object.assign(poe(f), { nome: f.replace("=" + I, "…") }), FO = (def, ok, ou, x) => { def.lerF = true; return pede(def, [curta(ok)], Object.assign({ baralho: mistura(r, [ok].concat(ou).map(curta)) }, x)); };
      if (f.dois) { const D6 = dados(r, X, 6, 3), i = um(r, D6.L), d = resumo(X, D6.L, { linhas: [X.a], colunas: [X.b], valores: [{ campo: X.v }] }, { cel: { A1: "RESPOSTA" }, tom: { A1: "cab", B1: "destino" }, cursor: "B1", largas: { A: 1.5 } }), ok = g("A3", s(X.a), s(i[0]), s(X.b), s(i[1])); return FO(d, ok, [g("A3", s(X.a), s(i[0])), g("A3", s(X.b), s(i[1])), g("A3", s(X.a), s(i[1]), s(X.b), s(i[0]))], { cols: 5, linhas: 8, troca: { X: i[0], Y: i[1], A: X.a, B: X.b, V: X.v } }); }
      const d = lado(X, L, LIN(X), { cursor: "C9" }), lq = linha(d, [], "F", q), P9 = { cols: 7, linhas: 9 }; d.abas[0].cel.B9 = q; d.abas[0].tom = { B9: "cheia", C9: "destino" };
      if (f.forma === "escolha") {
        if (f.some) { const dd = lado(X, L, LIN(X, X.a, { filtros: { [X.b]: null } }), { cursor: "C9" }), k = L.findIndex((l) => l[0] === A[2]), b = X.B.find((z) => !L.some((l) => l[0] === A[2] && l[1] === z)), F0 = g("F2", s(X.a), s(A[2])), v = L[k][2]; if (!b || L.filter((l) => l[0] === A[2]).length > 1) return this.buscaD(r, f); dd.abas[0].tom = { C9: "destino" }; const S = [{ poe: F0, no: "C9" }, { filtraD: [X.b, [b]] }]; dd.lerF = true; return veja(dd, S, mistura(r, ["#REF!", "0", String(v)]), "#REF!", Object.assign({ fica: ["C9", "#REF!"], troca: { X: A[2], B: b } }, P9)); }
        return tenta(() => { const { A, L } = dados(r, X, 4, 3), ord = A.slice().sort((x, y) => x.localeCompare(y, "pt")), novo = X.A.filter((z) => !A.includes(z)).find((z) => z.localeCompare(ord[2], "pt") < 0); if (!novo) throw Error("iguais"); const d = lado(X, L, LIN(X), { cursor: "C9" }), alvo = ord[2], id = "G" + linha(d, [], "F", alvo), w = ent(r, 20, 40) * 5, F0 = f.nome ? g("F2", s(X.a), s(alvo)) : "=" + id; d.abas[0].tom = { C9: "destino" }; d.lerF = true; const S = [{ poe: F0, no: "C9" }, CLIQ("B3"), { nova: [novo, X.B[0], w] }, ATU], v = depois(d, [], id).v, fim = depois(d, S, "C9").v; return olha(r, d, S, "C9", [v, fim, w, "#REF!"].concat(L.map((l) => l[2])), Object.assign({ troca: { X: alvo, Y: novo, W: w, V: v, E: id } }, P9)); });
      }
      return FO(d, g("F2", s(X.a), "B9"), [g("F2", s(X.a), '"B9"'), g("F2", "B9"), "=G" + (lq === 5 ? 4 : lq + 1)], Object.assign({ troca: { X: q, A: X.a, V: X.v } }, P9));
    }
  });

  CA1.BLOCOS.push({
    id: "E23", encontro: 23, nome: "Tabelas dinâmicas", titulo: "Salão dos Campos",
    comandos: {
      criaD: { nome: "O total de cada um, arrastando", licao: "e23-criar", teclas: "Tabela Dinâmica", golpe: ["Tapete", "corte", "Tabela Dinâmica"], bicho: "gosma", vilao: "Gosma da Lista Longa", outros: [["repeteco", "Repeteco das Lojas"]],
        faz: "Soma a lista por nome, sem nenhuma fórmula.", onde: "Vendas por loja, horas por técnico.", dica: "Quem você compara vai em Linhas. O que você soma vai em Valores.", porque: "Linhas junta os nomes iguais, e Valores soma os números de cada um. Se um número da lista é texto, aparece Contagem no lugar de Soma." },
      atualD: { nome: "Atualizar o resumo", licao: "e23-atualizar", teclas: "Alt + F5", golpe: ["Espelho", "raio", "Alt + F5"], bicho: "fantasma", vilao: "Fantasma do Número Velho", outros: [["gosma", "Gosma Parada"]],
        faz: "Relê a lista e refaz o resumo.", onde: "Toda vez que a lista muda.", dica: "Onde está o erro: na lista ou no resumo?", porque: "O resumo guarda uma cópia da lista. Conserte na lista e atualize. Se a lista não é uma tabela, a linha nova fica de fora." },
      cruzaD: { nome: "Cruzar duas perguntas", licao: "e23-cruzar", teclas: "Linhas e Colunas", golpe: ["Grade", "corte", "Colunas"], bicho: "meio", vilao: "Meio-a-Meio da Grade", outros: [["fantasma", "Fantasma do Cruzamento"]],
        faz: "Um campo em pé, outro no alto, e o valor no encontro.", onde: "Loja por mês, aluno por matéria.", dica: "Quem fica em pé vai em Linhas. Quem fica no alto vai em Colunas.", porque: "Cada casa da grade responde às duas perguntas. Girar a tabela muda o lado, e não os números." },
      filtroD: { nome: "Olhar só uma parte", licao: "e23-filtrar", teclas: "Filtros", golpe: ["Peneira", "chuva", "Filtros"], bicho: "guarda", vilao: "Guarda da Peneira", outros: [["meio", "Meio-a-Meio Escondido"]],
        faz: "Deixa entrar no resumo só o que você escolher.", onde: "Só o Pix, só uma cidade.", dica: "O campo do filtro fica em cima. O que ele mostra agora?", porque: "O filtro escolhe o que entra na conta. Total baixo sem motivo costuma ser um filtro esquecido: volte para (Tudo)." },
      resumoD: { nome: "Trocar a soma por média", licao: "e23-resumo", teclas: "Configurações do Campo de Valor", golpe: ["Balança", "corte", "Média"], bicho: "torre", vilao: "Torre das Somas", outros: [["guarda", "Guarda das Notas"]],
        faz: "Muda a conta: média, contagem, maior ou menor.", onde: "Notas, preços, número de viagens.", dica: "A pergunta quer o total, a média ou quantos são?", porque: "Número entra somando, e texto entra contando. Somar notas favorece a turma com mais alunos." },
      fatiaD: { nome: "Cada um como parte do todo", licao: "e23-fatia", teclas: "Mostrar Valores Como", golpe: ["Fatia", "chuva", "% do Total"], bicho: "bruxa", vilao: "Bruxa das Fatias", outros: [["torre", "Torre da Porcentagem"]],
        faz: "Mostra cada número como porcentagem.", onde: "Que parte das vendas vem de cada loja.", dica: "Os 100% ficam na linha, na coluna ou na tabela inteira?", porque: "O número por baixo é o mesmo. % da Linha soma 100% de lado, e % da Coluna soma 100% de cima para baixo." },
      mesesD: { nome: "Juntar os dias em meses", licao: "e23-meses", teclas: "Agrupar › Meses", golpe: ["Calendário", "raio", "Agrupar"], bicho: "centolinha", vilao: "Centolinha dos Dias", outros: [["bruxa", "Bruxa das Datas"]],
        faz: "Troca uma linha por dia por uma linha por mês.", onde: "Consumo, vendas, pedidos do ano.", dica: "Todas as datas são datas de verdade?", porque: "Agrupar junta os dias do mesmo mês e soma. Uma data escrita como texto impede o grupo inteiro." },
      calculaD: { nome: "Um campo novo: o lucro", licao: "e23-calculado", teclas: "Campo Calculado", golpe: ["Forja", "corte", "Campo Calculado"], bicho: "placa", vilao: "Placa do Lucro", outros: [["centolinha", "Centolinha da Margem"]],
        faz: "Cria um campo com uma conta entre os outros.", onde: "Lucro, sobra, margem.", dica: "A conta usa os nomes dos campos. Precisa de parênteses?", porque: "A conta é feita com os totais de cada linha do resumo. Por isso, a margem do total não é a soma das margens." },
      botoesD: { nome: "Botões que filtram", licao: "e23-botoes", teclas: "Segmentação de Dados", golpe: ["Painel", "chuva", "Segmentação"], bicho: "senta", vilao: "Rato dos Botões", outros: [["placa", "Placa do Painel"]],
        faz: "Põe botões na planilha, e cada um filtra o resumo.", onde: "Painel para quem não conhece filtro.", dica: "Que campo vira botão? E é um só ou são dois?", porque: "Clicar em um botão desmarca o outro. Para somar dois, segure Ctrl. O funil com X mostra tudo de novo." },
      graficoD: { nome: "Um gráfico que acompanha", licao: "e23-grafico", teclas: "Gráfico Dinâmico", golpe: ["Pincel", "corte", "Gráfico Dinâmico"], bicho: "oca", vilao: "Boca Oca do Gráfico", outros: [["senta", "Rato das Barras"]],
        faz: "Desenha o resumo e muda junto com ele.", onde: "Reunião em que cada um pede um recorte.", dica: "Mexa no resumo, e olhe o gráfico.", porque: "O gráfico lê as células do resumo. Mudou o filtro ou o campo, as barras mudam sozinhas." },
      buscaD: { nome: "Buscar um número pelo nome", licao: "e23-buscar", teclas: "=INFODADOSTABELADINÂMICA(…)", golpe: ["Lupa", "raio", "INFODADOS"], bicho: "trocaletra", vilao: "Trocaletra do Endereço", outros: [["oca", "Boca Oca do Resumo"]],
        faz: "Pega um número do resumo pelo nome, e não pelo lugar.", onde: "Relatório que lê o resumo todo mês.", dica: "Primeiro o valor, depois o canto do resumo, depois os pares: campo e nome.", porque: "Quando entra um nome novo, as linhas descem e =G5 passa a ler outro. Pelo nome, o número é sempre o certo. Se o nome não está à mostra, dá #REF!." }
    },
    situacoes: {
      criaD: [
        { id: "23a1", tipo: "criaD", forma: "fazer", cfg: {}, cena: ["Clique na lista, insira o resumo em F2 e escolha os campos."], pergunta: "{Q}" },
        { id: "23a2", tipo: "criaD", forma: "escolha", cfg: {}, cena: ["{Q} Vou pôr o resumo em F2."], pergunta: "Que número aparece para {X}?" },
        { id: "23a3", tipo: "criaD", forma: "fazer", cfg: { muda: 1 }, cena: ["Este resumo mostra cada {D}. O chefe perguntou outra coisa."], pergunta: "{Q}" },
        { id: "23a4", tipo: "criaD", forma: "escolha", cfg: { texto: 1 }, cena: ["Um número da lista foi escrito com letras. Vou levar {V} para Valores."], pergunta: "Que título aparece?" },
        { id: "23a5", tipo: "criaD", forma: "fazer", cfg: { outro: 1 }, cena: ["A lista tem dois campos de texto. Só um responde."], pergunta: "{Q}" }
      ],
      atualD: [
        { id: "23b1", tipo: "atualD", forma: "fazer", cfg: {}, cena: ["Em {X}, o {V} da lista está errado: são {N}."], pergunta: "Conserte e leve ao resumo." },
        { id: "23b2", tipo: "atualD", forma: "escolha", cfg: {}, cena: ["Na lista, troquei o {V} de {X} por {N}. Não fiz mais nada."], pergunta: "Quanto o resumo mostra para {X}?" },
        { id: "23b3", tipo: "atualD", forma: "fazer", cfg: { clique: 1 }, cena: ["{X} tem {V} na lista, e o certo é {N}. Alt + F5 pede um clique no resumo antes."], pergunta: "Conserte e atualize." },
        { id: "23b4", tipo: "atualD", forma: "escolha", cfg: { nova: 1 }, cena: ["Esta lista não é uma tabela. Escrevi {Y}, com {W}, na linha de baixo, e atualizei."], pergunta: "Quanto dá o Total Geral?" },
        { id: "23b5", tipo: "atualD", forma: "fazer", cfg: { erro: 1 }, cena: ["{X} e {Y} são o mesmo nome. Um deles tem uma letra a mais."], pergunta: "Deixe só {X} no resumo." },
        { id: "23b6", tipo: "atualD", forma: "escolha", cfg: { nova: 1, tab: 1 }, cena: ["Esta lista é uma tabela. Escrevi {Y}, com {W}, na linha de baixo, e atualizei."], pergunta: "Quanto dá o Total Geral?" }
      ],
      cruzaD: [
        { id: "23c1", tipo: "cruzaD", forma: "fazer", cfg: {}, cena: ["Quero {A} em pé, {B} no alto e {V} no meio."], pergunta: "Monte a grade." },
        { id: "23c2", tipo: "cruzaD", forma: "escolha", cfg: {}, cena: ["O total é {N}. Vou girar: {A} no alto e {B} em pé."], pergunta: "Quanto dá o total agora?" },
        { id: "23c3", tipo: "cruzaD", forma: "fazer", cfg: { um: 1 }, cena: ["O resumo já tem {A} em pé."], pergunta: "Abra cada total por {B}, no alto." },
        { id: "23c4", tipo: "cruzaD", forma: "escolha", cfg: { vazio: 1 }, cena: ["Na lista, {X} não tem nada em {Y}. Vou cruzar os dois."], pergunta: "O que aparece nesse encontro?" },
        { id: "23c5", tipo: "cruzaD", forma: "fazer", cfg: { vira: 1 }, cena: ["Agora {B} fica no alto, e {A} fica em pé. Leia com calma."], pergunta: "Monte a grade com {V}." },
        { id: "23c6", forma: "situacao", roteiro: "e23-sit-dona-rita" }
      ],
      filtroD: [
        { id: "23d1", tipo: "filtroD", forma: "fazer", cfg: {}, cena: ["O mesmo resumo, {S} {X}."], pergunta: "Filtre sem mudar as linhas." },
        { id: "23d2", tipo: "filtroD", forma: "escolha", cfg: {}, cena: ["{X} tem {N} no total. Vou filtrar, {S} {B}."], pergunta: "Quanto {X} mostra?" },
        { id: "23d3", tipo: "filtroD", forma: "fazer", cfg: { dois: 1 }, cena: ["O filtro de LOJA está em cima, em (Tudo)."], pergunta: "Some por {C}, só das lojas {F}." },
        { id: "23d4", tipo: "filtroD", forma: "fazer", cfg: { preso: 1 }, cena: ["A lista soma {T}, e o resumo só mostra {P}."], pergunta: "Faça o resumo mostrar tudo." }
      ],
      resumoD: [
        { id: "23e1", tipo: "resumoD", forma: "fazer", cfg: {}, cena: ["A turma A soma {S}, e a B soma {B}. Mas a A tem mais alunos."], pergunta: "Mostre qual turma foi melhor." },
        { id: "23e2", tipo: "resumoD", forma: "escolha", cfg: {}, cena: ["A turma B soma {B}, com 2 notas. Vou trocar Soma por Média."], pergunta: "Quanto a turma B mostra?" },
        { id: "23e3", tipo: "resumoD", forma: "fazer", cfg: { texto: 1 }, cena: ["Cada linha da lista é uma viagem."], pergunta: "Conte as viagens de cada CIDADE.", dica: "Texto em Valores não soma. O que ele faz?" },
        { id: "23e4", tipo: "resumoD", forma: "escolha", cfg: { conta: 1 }, cena: ["A turma A soma {S}. Vou trocar Soma por Contagem."], pergunta: "Quanto a turma A mostra?" },
        { id: "23e5", tipo: "resumoD", forma: "fazer", cfg: { sorteia: 1 }, cena: ["A soma não responde à pergunta."], pergunta: "Mostre {Q} em cada turma." },
        { id: "23e6", forma: "situacao", roteiro: "e23-sit-qual-conta" }
      ],
      fatiaD: [
        { id: "23f1", tipo: "fatiaD", forma: "fazer", cfg: {}, cena: ["O resumo mostra números. O chefe quer porcentagem."], pergunta: "Que parte do total é cada {A}?" },
        { id: "23f2", tipo: "fatiaD", forma: "escolha", cfg: {}, cena: ["{X} tem {N}, e o total é {T}. Vou mostrar como % do Total Geral."], pergunta: "Quanto {X} mostra?" },
        { id: "23f3", tipo: "fatiaD", forma: "fazer", cfg: { cruz: 1 }, cena: ["Cada {K} precisa somar 100%."], pergunta: "{Q}" },
        { id: "23f4", tipo: "fatiaD", forma: "escolha", cfg: { cruz: 1 }, cena: ["Vou mostrar como % do Total {K}."], pergunta: "Quanto {X} mostra?" }
      ],
      mesesD: [
        { id: "23g1", tipo: "mesesD", forma: "fazer", cfg: {}, cena: ["O resumo tem uma linha para cada dia."], pergunta: "{Q} em cada mês?" },
        { id: "23g2", tipo: "mesesD", forma: "escolha", cfg: { linhas: 1 }, cena: ["São 5 dias, em 3 meses. Vou agrupar por meses."], pergunta: "Fora o total, quantas linhas ficam?" },
        { id: "23g3", tipo: "mesesD", forma: "fazer", cfg: { conta: 1 }, cena: ["Agora não quero a soma. Quero saber quantas anotações há."], pergunta: "Conte por mês." },
        { id: "23g4", tipo: "mesesD", forma: "escolha", cfg: { ruim: 1 }, cena: ["Uma data da lista é 31/02/2026, que não existe. Ela ficou como texto."], pergunta: "Ao agrupar por meses, o que o Excel faz?" },
        { id: "23g5", tipo: "mesesD", forma: "escolha", cfg: {}, cena: ["{M} tem dois dias na lista. Vou agrupar por meses."], pergunta: "Quanto {M} mostra?" }
      ],
      calculaD: [
        { id: "23h1", tipo: "calculaD", forma: "fazer", cfg: {}, cena: ["{N} é o que sobra de {E} depois de tirar {S}."], pergunta: "Crie o campo {N}." },
        { id: "23h2", tipo: "calculaD", forma: "escolha", cfg: {}, cena: ["Vou criar {N}, com {E} menos {S}."], pergunta: "Quanto {X} mostra?" },
        { id: "23h3", tipo: "calculaD", forma: "fazer", cfg: { margem: 1 }, cena: ["MARGEM é que parte de {E} sobra, depois de tirar {S}."], pergunta: "Crie o campo MARGEM." },
        { id: "23h4", tipo: "calculaD", forma: "escolha", cfg: { margem: 1 }, cena: ["Vou criar MARGEM. O Total Geral usa a soma de {E} e a soma de {S}."], pergunta: "Quanto o Total Geral mostra?" },
        { id: "23h5", forma: "situacao", roteiro: "e23-sit-margem" }
      ],
      botoesD: [
        { id: "23i1", tipo: "botoesD", forma: "fazer", cfg: {}, cena: ["Quem usa esta planilha não sabe mexer no filtro."], pergunta: "Ponha botões de {B} e mostre só {X}." },
        { id: "23i2", tipo: "botoesD", forma: "escolha", cfg: {}, cena: ["O total é {T}. Vou clicar no botão {X}."], pergunta: "Quanto dá o Total Geral?" },
        { id: "23i3", tipo: "botoesD", forma: "fazer", cfg: { dois: 1 }, cena: ["Um clique marca um botão e desmarca os outros."], pergunta: "Some os dias de {F}, juntos." },
        { id: "23i4", tipo: "botoesD", forma: "fazer", cfg: { limpa: 1 }, cena: ["O resumo só mostra {X}."], pergunta: "Volte a mostrar tudo." },
        { id: "23i5", forma: "situacao", roteiro: "e23-sit-painel" }
      ],
      graficoD: [
        { id: "23j1", tipo: "graficoD", forma: "fazer", cfg: {}, cena: ["O filtro de {B} está em cima, em (Tudo)."], pergunta: "Faça o gráfico e mostre só {B}: {X}." },
        { id: "23j2", tipo: "graficoD", forma: "escolha", cfg: { junto: 1 }, cena: ["Vou escolher só {X} no filtro do resumo."], pergunta: "O que o gráfico faz?" },
        { id: "23j3", tipo: "graficoD", forma: "fazer", cfg: { muda: 1 }, cena: ["O gráfico compara cada {A}. Não faça outro gráfico."], pergunta: "Mude para comparar cada {B}." },
        { id: "23j4", tipo: "graficoD", forma: "escolha", cfg: {}, cena: ["Vou filtrar {B}, só {Y}. Metade da lista sai da conta. {X} tem uma linha de cada."], pergunta: "Até onde vai a coluna de {X}?", dica: "A coluna do gráfico segue o número do resumo." }
      ],
      buscaD: [
        { id: "23k1", tipo: "buscaD", forma: "fazer", cfg: {}, cena: ["Em B9 está {X}, e amanhã pode ser outro. Os três pontos são =INFODADOSTABELADINÂMICA."], pergunta: "Em C9, traga {V} de quem estiver em B9." },
        { id: "23k2", tipo: "buscaD", forma: "escolha", cfg: {}, cena: ["Em C9 pus ={E}, que hoje é {X}: {V}. Aí entrou {Y}, com {W}, e atualizei."], pergunta: "O que C9 mostra agora?", dica: "Os nomes ficam em ordem. Quem mudou de linha?" },
        { id: "23k3", tipo: "buscaD", forma: "escolha", cfg: { nome: 1 }, cena: ["Em C9 busquei {X} pelo nome: {V}. Aí entrou {Y}, com {W}, e atualizei."], pergunta: "O que C9 mostra agora?" },
        { id: "23k4", tipo: "buscaD", forma: "fazer", cfg: { dois: 1 }, cena: ["Quero só o encontro de {X} com {Y}. Os três pontos são =INFODADOSTABELADINÂMICA."], pergunta: "Em B1, busque pelos dois nomes." },
        { id: "23k5", tipo: "buscaD", forma: "escolha", cfg: { some: 1 }, cena: ["Em C9 busquei {X} pelo nome. Depois filtrei só {B}, e {X} saiu do resumo."], pergunta: "O que C9 mostra?" }
      ]
    },
    fases: [
      { nome: "Tapete dos Campos", parte: "Montar", reg: 0, lugar: 2, novos: ["criaD", "atualD"], bichos: ["gosma", "fantasma", "repeteco"], lutas: [["criaD", "23a2", 0], ["criaD", "23a1", 1], ["atualD", "23b2", 0], ["atualD", "23b1", 1], ["criaD", "23a4", 1], ["pgtoF", "*", 2], ["atualD", "23b4", 1]], chefe: { nome: "Gosma da Lista Longa", bicho: "gosma", rodadas: [["criaD", "23a3"], ["atualD", "23b5"], ["criaD", "23a5"], ["atualD", "23b3"]] } },
      { nome: "Pátio da Grade", parte: "Montar", reg: 0, lugar: 6, novos: ["cruzaD", "filtroD"], bichos: ["meio", "guarda", "fantasma"], lutas: [["cruzaD", "23c2", 0], ["cruzaD", "23c3", 1], ["filtroD", "23d2", 0], ["filtroD", "23d1", 1], ["cruzaD", "23c4", 1], ["atualD", "23b6", 1], ["filtroD", "23d3", 1]], chefe: { nome: "Meio-a-Meio da Grade", bicho: "meio", rodadas: [["cruzaD", "23c1"], ["filtroD", "23d4"], ["cruzaD", "23c5"], ["cruzaD", "23c6"]] } },
      { nome: "Torre das Contas", parte: "Escolher a conta", reg: 1, lugar: 9, novos: ["resumoD", "fatiaD"], bichos: ["torre", "bruxa", "guarda"], lutas: [["resumoD", "23e2", 0], ["resumoD", "23e1", 1], ["fatiaD", "23f2", 0], ["fatiaD", "23f1", 1], ["resumoD", "23e4", 1], ["grupoQ", "*", 2], ["fatiaD", "23f4", 1]], chefe: { nome: "Bruxa das Fatias", bicho: "bruxa", rodadas: [["resumoD", "23e3"], ["fatiaD", "23f3"], ["resumoD", "23e5"], ["resumoD", "23e6"]] } },
      { nome: "Trilha dos Meses", parte: "Escolher a conta", reg: 1, lugar: 4, novos: ["mesesD", "calculaD"], bichos: ["centolinha", "placa", "bruxa"], lutas: [["mesesD", "23g2", 0], ["mesesD", "23g1", 1], ["calculaD", "23h2", 0], ["calculaD", "23h1", 1], ["mesesD", "23g4", 1], ["taxaF", "*", 2], ["calculaD", "23h4", 1]], chefe: { nome: "Placa do Lucro", bicho: "placa", rodadas: [["mesesD", "23g3"], ["calculaD", "23h3"], ["mesesD", "23g5"], ["calculaD", "23h5"]] } },
      { nome: "Sala dos Botões", parte: "Fazer render", reg: 2, lugar: 5, novos: ["botoesD", "graficoD"], bichos: ["senta", "oca", "placa"], lutas: [["botoesD", "23i2", 0], ["botoesD", "23i1", 1], ["graficoD", "23j2", 0], ["graficoD", "23j1", 1], ["botoesD", "23i4", 1], ["metaF", "*", 2], ["graficoD", "23j4", 1]], chefe: { nome: "Boca Oca do Gráfico", bicho: "oca", rodadas: [["botoesD", "23i3"], ["graficoD", "23j3"], ["botoesD", "23i5"]] } },
      { nome: "Caça ao Nome", parte: "Fazer render", reg: 2, lugar: 8, novos: ["buscaD"], bichos: ["trocaletra", "oca", "senta"], lutas: [["buscaD", "23k2", 0], ["buscaD", "23k1", 1], ["atualD", "*", 2], ["buscaD", "23k3", 1], ["buscaD", "23k5", 1]], chefe: { nome: "Trocaletra do Endereço", bicho: "trocaletra", rodadas: [["buscaD", "23k4"], ["cruzaD", "*"], ["filtroD", "*"]] } },
      { nome: "O Salão Inteiro", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["gosma", "meio", "torre", "trocaletra"], semNome: true, lutas: [["criaD", "*", 2], ["resumoD", "*", 2], ["vpF", "*", 2], ["calculaD", "*", 2], ["fatiaD", "*", 2]], chefe: { nome: "Senhor do Salão", bicho: "senhor", rodadas: [["cruzaD", "*"], ["mesesD", "*"], ["botoesD", "*"], ["graficoD", "*"], ["buscaD", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
