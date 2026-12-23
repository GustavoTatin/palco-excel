/* Bloco 20 · E20 Fórmulas que derramam. A fórmula vai em uma célula só e enche as vizinhas; o sorteio compara a lista inteira, e não só a primeira célula. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco, Me = CA1.mesa;
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, ALCA, registra, escreve, quanto, folhaL, marca } = CA1.KIT;
  const LET = "ABCDEFG", SEIS = { cols: 6 }, CINCO = { cols: 5 }, sob = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return [...S]; }, CID = ["Itu", "Mogi", "Poá", "Santos", "Bauru", "Jundiaí"], F = (n, ...a) => n + "(" + a.join(";") + ")", ig = (t) => "=" + t;
  /* tudo o que a fórmula mostra na planilha, com o que ela derramou */
  const tudo = (def, p) => { const M = Me.nova(def); Me.faz(M, typeof p === "object" ? p : poe(p)); M.pasta.garante(); const a = M.abas[0].a, L = []; for (let i = 0; i < 12; i++) for (let c = 0; c < 8; c++) { const v = a.valor(i, c); L.push(v && v.e ? v.e : v); } return JSON.stringify(L); };
  const acha = (gera) => { let u; for (let i = 0; i < 120; i++) { u = gera(); const V = u.F.map((f) => tudo(u.def, f)); if (new Set(V).size === V.length) return u; } throw Error("sem sorteio bom: " + u.F[0]); };
  const uma = (r, gera, x) => { const u = acha(gera); return escreve(r, u.def, u.F[0], u.F.slice(1), { x: Object.assign(u.troca ? { troca: u.troca } : {}, x) }); };
  /* tabela em B2 e, depois de uma coluna estreita, o lugar da resposta (com cabeçalhos) */
  const lado = (r, cab, L, cab2, larg) => { const c0 = cab.length + 2, d = folhaL(r, cab, L, LET[c0] + "3", Object.assign({ B: 1, C: 1, D: 1, [LET[c0 - 1]]: .3 }, larg)), A = d.abas[0]; cab2.forEach((t, j) => { const l = LET[c0 + j]; if (t) { A.cel[l + 2] = t; A.tom[l + 2] = "cab"; } }); A.tom[LET[c0] + 3] = "destino"; return d; };
  const poeCel = (d, o, tom) => { Object.assign(d.abas[0].cel, o); if (tom) for (const k in o) d.abas[0].tom[k] = tom; return d; }, lista = (r, L, n) => { let Q; do Q = Array.from({ length: n }, () => um(r, L)); while (new Set(Q).size !== L.length || Q[n - 1] === Q[n - 2]); return Q; };

  registra({
    derrama(r, f) {
      const l = ent(r, 2, 4), c = l === 2 ? ent(r, 3, 4) : l === 3 ? um(r, [2, 4]) : ent(r, 2, 3), S = (...a) => ig(F("SEQUÊNCIA", ...a)), vazia = (cur) => { const d = folhaL(r, [f.hora ? "SAÍDAS" : "LUGARES"], [[""]], cur || "B3", { B: 1, C: 1 }); d.abas[0].tom.B3 = "destino"; return d; }, O = { cols: 5, linhas: 7 };
      if (f.hora) return uma(r, () => { const h = ent(r, 5, 9), m = um(r, [15, 20, 30, 45]), d = vazia(); d.abas[0].nf = { "B3:E6": "hh:mm" }; return { def: d, F: [S(4, 1, h + "/24", m + "/1440"), S(4, 1, h, m), S(4, 1, h + "/24", m), S(1, 4, h + "/24", m + "/1440")], troca: { H: String(h).padStart(2, "0") + ":00", M: m } }; }, O);
      if (f.trava) { const d = vazia(), id = um(r, ["C4", "B4", "C5"]); d.abas[0].cel = { B2: "LUGARES", B3: "=SEQUENCE(3,2)", [id]: "x" }; d.abas[0].tom = { B2: "cab", B3: "cheia", [id]: "cheia" }; d.cursor = id; return pede(d, ["Delete"], Object.assign({ baralho: mistura(r, ["Delete", poe(5), "Ctrl+D", poe("=SEQUÊNCIA(3;2)")]), troca: { C: id } }, O)); }
      if (f.forma === "escolha") {
        if (f.caminho) { const d = vazia(); poeCel(d, { [um(r, ["C4", "B4", "C3"])]: "x" }, "cheia"); return quanto(r, d, S(3, 2), [1, 6], O); }
        const d = vazia(); return veja(d, [poe(S(l, c))], mistura(r, [l * c + " células", l + c + " células", l + " células"]), l * c + " células", Object.assign({ fica: [LET[c] + (2 + l), l * c], troca: { L: l, C: c } }, O));
      }
      return uma(r, () => ({ def: vazia(), F: [S(l, c), S(c, l), S(l * c), S(l, c, 0)], troca: { L: l, C: c, N: l * c } }), O);
    },
    classifFn(r, f) {
      const C = (...a) => ig(F("CLASSIFICAR", "B3:C6", ...a)), km = f.km, monta = () => { const N = nomes(r, 4, km ? CID : GENTE), V = sob(r, 4, 11, 99); return lado(r, km ? ["CIDADE", "KM"] : ["NOME", "PONTOS"], N.map((g, i) => [g, V[i]]), km ? ["CIDADE", "KM"] : ["RANKING", "PONTOS"]); };
      if (f.forma === "escolha") {
        if (f.fora) return quanto(r, monta(), C(3), [0, "#DESPEJAR!"], SEIS);
        if (f.muda) { const d = monta(), A = d.abas[0], T = [3, 4, 5, 6].map((i) => [A.cel["B" + i], A.cel["C" + i], i]).sort((a, b) => b[1] - a[1]), alvo = T[ent(r, 1, 3)], n = T[0][1] + ent(r, 1, 9); poeCel(d, { E3: "=SORT(B3:C6,2,-1)" }); delete A.tom.E3; d.cursor = "C" + alvo[2]; return quanto(r, d, poe(n, "C" + alvo[2]), [T[0][0], T.find((t) => t !== alvo && t !== T[0])[0]], Object.assign({ em: "E3", troca: { X: alvo[0], N: n } }, SEIS)); }
        const d = monta(), L = [3, 4, 5, 6].map((i) => d.abas[0].cel["B" + i]), certo = L.slice().sort((a, b) => a.localeCompare(b, "pt"))[0]; return quanto(r, d, C(), L.filter((x) => x !== certo).slice(0, 2), SEIS);
      }
      return uma(r, () => ({ def: monta(), F: km ? [C(2), C(2, -1), C(), C(3)] : [C(2, -1), C(2), C(), C(3, -1)] }), SEIS);
    },
    classifPor(r, f) {
      const C = (...a) => ig(F("CLASSIFICARPOR", ...a)), B = "B3:B6", K = "C3:C6", D = "D3:D6";
      if (f.turma) return uma(r, () => { const N = nomes(r, 4, GENTE), V = sob(r, 4, 3, 10), T = mistura(r, ["1A", "1A", "1B", "1B"]); return { def: lado(r, ["NOME", "TURMA", "NOTA"], N.map((g, i) => [g, T[i], V[i]]), ["EM ORDEM"], { B: .9, C: .9, D: .8, F: 1.2, G: .4 }), F: [C(B, K, 1, D, -1), C(B, D, -1, K, 1), C(B, K, 1, D, 1), ig("CLASSIFICAR(B3:B6)")] }; }, { cols: 7 });
      const monta = () => { const N = nomes(r, 4, f.vagas ? ["Azul", "Verde", "Rosa", "Prata", "Ouro"] : CID), V = sob(r, 4, 2, 60); return lado(r, f.vagas ? ["LINHA", "VAGAS"] : ["CIDADE", "KM"], N.map((g, i) => [g, V[i]]), ["EM ORDEM"], { E: 1.2 }); };
      if (f.forma === "escolha") { if (f.torta) return quanto(r, monta(), C(B, "C3:C5"), [0, "#N/D"], CINCO); const d = monta(), T = [3, 4, 5, 6].map((i) => [d.abas[0].cel["B" + i], d.abas[0].cel["C" + i]]).sort((a, b) => a[1] - b[1]); return quanto(r, d, C(B, K, -1), [T[0][0], T[1][0]], CINCO); }
      return uma(r, () => ({ def: monta(), F: f.vagas ? [C(B, K, -1), C(B, K), C(K, B, -1), ig("CLASSIFICAR(B3:C6;2;-1)")] : [C(B, K), C(B, K, -1), ig("CLASSIFICAR(B3:B6)"), C(K, B)] }), CINCO);
    },
    filtroFn(r, f) {
      const X = (...a) => ig(F("FILTRO", ...a));
      if (f.faltas) return uma(r, () => { const N = nomes(r, 4, GENTE), V = mistura(r, [5, ent(r, 6, 9), ent(r, 6, 9), ent(r, 0, 4)]); return { def: lado(r, ["ALUNO", "FALTAS"], N.map((g, i) => [g, V[i]]), ["ALUNO", "FALTAS"]), F: [X("B3:C6", "C3:C6>5", '"ninguém"'), X("B3:B6", "C3:C6>5", '"ninguém"'), X("B3:C6", "C3:C6>=5", '"ninguém"'), X("B3:C6", "C3:C6<5", '"ninguém"')] }; }, SEIS);
      const EMP = nomes(r, 2, ["Sol", "Lua", "Mar", "Rio"]), fora = ["Sol", "Lua", "Mar", "Rio"].find((e) => !EMP.includes(e)), N = nomes(r, 4, CID), Q = mistura(r, [EMP[0], EMP[0], EMP[1], EMP[1]]);
      if (f.vazio) return uma(r, () => { const G = nomes(r, 4, ["eixo", "mola", "pino", "porca", "bucha"]); return { def: lado(r, ["PEÇA", "ESTADO"], G.map((g) => [g, um(r, ["em dia", "pronta"])]), ["EM ATRASO"], { C: 1.1, E: 1.3 }), F: [X("B3:B6", 'C3:C6="atraso"', '"nenhuma"'), X("B3:B6", 'C3:C6="atraso"'), X("B3:B6", 'C3:C6<>"atraso"', '"nenhuma"'), ig('SE(C3="atraso";B3;"")')] }; }, CINCO);
      const base = (e) => { const d = folhaL(r, ["DESTINO", "EMPRESA"], N.map((g, i) => [g, Q[i]]), "F3", { B: 1.1, C: 1.1, D: .3 }); poeCel(d, { E2: "EMPRESA", F2: "DESTINOS" }, "cab"); poeCel(d, { E3: e }, "cheia"); d.abas[0].tom.F3 = "destino"; return d; }, pri = (e) => N[Q.indexOf(e)];
      if (f.forma === "escolha") {
        if (f.nada) return quanto(r, base(fora), X("B3:B6", "C3:C6=E3"), [0, "Nada, em branco"], Object.assign({ troca: { E: fora } }, SEIS));
        const d = base(EMP[0]); poeCel(d, { F3: "=FILTER(B3:B6,C3:C6=E3)" }); delete d.abas[0].tom.F3; d.cursor = "E3"; return quanto(r, d, poe(EMP[1], "E3"), [pri(EMP[0]), EMP[1]], Object.assign({ em: "F3", troca: { E: EMP[0], N: EMP[1] } }, SEIS));
      }
      return uma(r, () => ({ def: base(EMP[0]), F: [X("B3:B6", "C3:C6=E3"), X("C3:C6", "B3:B6=E3"), X("B3:C6", "C3:C6=E3"), X("B3:B6", "E3")], troca: { E: EMP[0] } }), SEIS);
    },
    filtroEOu(r, f) {
      const X = (c) => ig("FILTRO(B3:B6;" + c + ")"), S7 = { cols: 7 }, LG = { B: .9, C: .9, D: .8, F: 1.1, G: .4 };
      if (f.forma === "escolha") { const a = f.ou ? 1 : ent(r, 0, 1), v = f.ou ? ent(r, 1, 9) : a ? 0 : ent(r, 1, 9), e = a ? "Sol" : "Lua", d = lado(r, ["EMPRESA", "VAGAS"], [[e, v]], ["CONTA"], {}); return quanto(r, d, f.ou ? '=(B3="Sol")+(C3>0)' : '=(B3="Sol")*(C3>0)', f.ou ? [1, 0] : [1, 2], Object.assign({ troca: { E: e, V: v } }, CINCO)); }
      if (f.ou) return uma(r, () => { const N = nomes(r, 4, GENTE), L = mistura(r, [[ent(r, 1, 4), ent(r, 0, 5)], [ent(r, 6, 10), ent(r, 7, 12)], [ent(r, 1, 4), ent(r, 7, 12)], [ent(r, 6, 10), ent(r, 0, 5)]]); return { def: lado(r, ["ALUNO", "NOTA", "FALTAS"], N.map((g, i) => [g, ...L[i]]), ["EM RISCO"], LG), F: [X("(C3:C6<5)+(D3:D6>6)"), X("(C3:C6<5)*(D3:D6>6)"), X("C3:C6<5"), X("D3:D6>6")] }; }, S7);
      return uma(r, () => { const N = nomes(r, 4, CID), L = mistura(r, [["Sol", ent(r, 1, 9)], ["Sol", 0], ["Lua", ent(r, 1, 9)], ["Lua", 0]]); return { def: lado(r, ["DESTINO", "EMPRESA", "VAGAS"], N.map((g, i) => [g, ...L[i]]), ["SERVE"], LG), F: [X('(C3:C6="Sol")*(D3:D6>0)'), X('(C3:C6="Sol")+(D3:D6>0)'), X('C3:C6="Sol"'), X('E(C3:C6="Sol";D3:D6>0)')] }; }, S7);
    },
    unicoFn(r, f) {
      const G = nomes(r, 3, GENTE), L = lista(r, G, 5), U = "ÚNICO(B3:B7)", O = { cols: 5 }, base = (t) => lado(r, ["CLIENTE"], L.map((g) => [g]), [t], { B: 1.1, D: 1.3 });
      if (f.forma === "escolha") { const d = base("QUANTOS"); if (f.novo) { const n = nomes(r, 1, GENTE.filter((g) => !G.includes(g)))[0], i = L.findIndex((g, k) => L.indexOf(g) !== k || L.lastIndexOf(g) !== k); poeCel(d, { D3: "=COUNTA(UNIQUE(B3:B7))" }); delete d.abas[0].tom.D3; d.cursor = "B" + (3 + i); return quanto(r, d, poe(n, "B" + (3 + i)), [3, 5], Object.assign({ em: "D3", troca: { A: L[i], N: n, C: "B" + (3 + i) } }, O)); } return quanto(r, d, ig(F("CONT.VALORES", U)), [5, 2], O); }
      return uma(r, () => { const Q = lista(r, nomes(r, 3, GENTE), 5); return { def: lado(r, ["CLIENTE"], Q.map((g) => [g]), [f.conta ? "QUANTOS" : "SEM REPETIR"], { B: 1.1, D: 1.4 }), F: f.conta ? [ig(F("CONT.VALORES", U)), "=CONT.VALORES(B3:B7)", ig(U), ig("CLASSIFICAR(" + U + ")")] : f.ordem ? [ig(F("CLASSIFICAR", U)), ig(U), "=CLASSIFICAR(B3:B7)", ig(F("CONT.VALORES", U))] : [ig(U), "=CLASSIFICAR(B3:B7)", "=B3:B7", ig(F("CONT.VALORES", U))] }; }, O);
    },
    cerquinha(r, f) {
      const G = nomes(r, 3, f.loja ? ["Sul", "Norte", "Leste", "Oeste"] : GENTE), L = lista(r, G, 5); while (L.filter((g) => g === L[0]).length === 3) L.reverse(), L[0] === L[4] && L.splice(0, 5, ...lista(r, G, 5));
      if (f.loja) return uma(r, () => { const d = folhaL(r, ["LOJA", "R$"], L.map((g) => [g, ent(r, 5, 60)]), "F3", { B: 1, C: .8, D: .3 }); poeCel(d, { E2: "LISTA", F2: "TOTAL" }, "cab"); poeCel(d, { E3: "=UNIQUE(B3:B7)" }, "cheia"); d.abas[0].tom.F3 = "destino"; const S = (...a) => ig(F("SOMASE", ...a)); return { def: d, F: [S("B3:B7", "E3#", "C3:C7"), S("B3:B7", "E3", "C3:C7"), S("E3#", "B3:B7", "C3:C7"), "=SOMA(C3:C7)"] }; }, SEIS);
      const d = folhaL(r, ["CLIENTE"], L.map((g) => [g]), "E3", { B: 1.1, C: .3 }); poeCel(d, { D2: "LISTA", E2: f.forma === "escolha" ? "TIPOS" : "VEZES" }, "cab"); poeCel(d, { D3: "=UNIQUE(B3:B7)" }, "cheia"); d.abas[0].tom.E3 = "destino";
      if (f.forma === "escolha") return quanto(r, d, f.erro ? "=CONT.VALORES(B3#)" : f.uma ? "=CONT.VALORES(D3)" : "=CONT.VALORES(D3#)", f.erro ? [5, 1] : f.uma ? [3, 5] : [1, 5], CINCO);
      const C = (a, b) => ig(F("CONT.SE", a, b)); return uma(r, () => ({ def: d, F: [C("B3:B7", "D3#"), C("B3:B7", "D3"), C("D3#", "B3:B7"), "=CONT.VALORES(D3#)"] }), CINCO);
    },
    empilharV(r, f) {
      if (f.tabela) return uma(r, () => { const N = nomes(r, 4, CID), V = sob(r, 4, 11, 99), d = folhaL(r, ["NORTE", "KM"], N.slice(0, 2).map((g, i) => [g, V[i]]), "E3", { B: 1, C: .8, D: .3 }); poeCel(d, { B6: "SUL", C6: "KM", E2: "CIDADE", F2: "KM" }, "cab"); poeCel(d, { B7: N[2], C7: V[2], B8: N[3], C8: V[3] }, "cheia"); d.abas[0].tom.E3 = "destino"; const J = "EMPILHARV(B3:C4;B7:C8)"; return { def: d, F: [ig("CLASSIFICAR(" + J + ";2)"), ig(J), ig("CLASSIFICAR(" + J + ")"), ig("CLASSIFICAR(B3:C8;2)")] }; }, { cols: 6, linhas: 8 });
      const base = (rep) => { const N = nomes(r, 5, GENTE), A = N.slice(0, 3), B = rep ? mistura(r, [N[3], A[ent(r, 0, 2)]]) : N.slice(3, 5), d = lado(r, ["SÁBADO", "DOMINGO"], [0, 1, 2].map((i) => [A[i], B[i] || ""]), ["TODOS"], { B: 1, C: 1.1, E: 1.1 }); ["C5"].forEach((k) => { delete d.abas[0].cel[k]; }); return d; }, J = "EMPILHARV(B3:B5;C3:C4)";
      if (f.forma === "escolha") return quanto(r, base(0), ig(F("CONT.VALORES", J)), [3, 2], CINCO);
      return uma(r, () => ({ def: base(f.sem || f.ordem), F: f.ordem ? [ig("CLASSIFICAR(ÚNICO(" + J + "))"), ig("CLASSIFICAR(" + J + ")"), ig("ÚNICO(" + J + ")"), ig(J)] : f.sem ? [ig("ÚNICO(" + J + ")"), ig(J), "=ÚNICO(B3:B5)", "=ÚNICO(B3:C5)"] : [ig(J), "=EMPILHARH(B3:B5;C3:C4)", '=B3:B5&C3:C5', "=EMPILHARV(C3:C4;B3:B5)"] }), CINCO);
    },
    somarProd(r, f) {
      const S = "SOMARPRODUTO";
      if (f.peso) return uma(r, () => { const V = sob(r, 3, 4, 10), W = sob(r, 3, 1, 5), d = lado(r, ["PROVA", "NOTA", "PESO"], V.map((v, i) => ["P" + (i + 1), v, W[i]]), ["MÉDIA"], { B: .8, C: .8, D: .8, F: 1, G: .4 }); d.abas[0].nf = { F3: "0.0" }; return { def: d, F: ["=" + S + "(C3:C5;D3:D5)/SOMA(D3:D5)", "=MÉDIA(C3:C5)", "=" + S + "(C3:C5;D3:D5)/3", "=" + S + "(C3:C5;D3:D5)"] }; }, { cols: 7 });
      if (f.forma === "escolha") { const q = sob(r, 2, 2, 5), p = sob(r, 2, 6, 9), d = lado(r, ["QTD", "PREÇO"], q.map((v, i) => [v, p[i]]), ["TOTAL"]); return f.torta ? quanto(r, d, "=" + S + "(B3:B4;C3:C5)", [q[0] * p[0] + q[1] * p[1], "#N/D"], CINCO) : quanto(r, d, "=" + S + "(B3:B4;C3:C4)", [(q[0] + q[1]) * (p[0] + p[1]), q[0] + q[1] + p[0] + p[1]], CINCO); }
      return uma(r, () => { const G = nomes(r, 4, f.folha ? ["Pintor", "Pedreiro", "Mestre", "Vigia", "Ajudante"] : FEIRA); return { def: lado(r, f.folha ? ["CARGO", "HORAS", "R$/H"] : ["ITEM", "QTD", "PREÇO"], G.map((g) => [g, ent(r, 2, 12), ent(r, 5, 30)]), ["TOTAL"], { B: 1.1, C: .8, D: .8, F: 1, G: .4 }), F: ["=" + S + "(C3:C6;D3:D6)", "=SOMA(C3:C6)*SOMA(D3:D6)", "=SOMA(C3:D6)", "=C3*D3"] }; }, { cols: 7 });
    },
    letFn(r, f) {
      const L = (...a) => ig(F("LET", ...a));
      if (f.forma === "escolha") { const k = ent(r, 2, 9), v = ent(r, 3, 9), t = ent(r, 1, 9), d = lado(r, ["KM", "R$/KM", "TAXA"], [[k, v, t]], ["CONTA"], { G: .4 }); if (f.erro) return quanto(r, d, L("p", "B3*C3", "preco+D3"), [k * v + t, 0], { cols: 7 }); return quanto(r, d, f.dobro ? L("p", "B3*C3+D3", "p*2") : L("p", "B3*C3", "p+D3"), f.dobro ? [k * v + t, k * v * 2 + t] : [k * v, k + v + t], { cols: 7 }); }
      if (f.desc) return uma(r, () => { const p = ent(r, 4, 30) * 20, t = um(r, [.05, .1, .2, .25]), d = lado(r, ["PREÇO", "TAXA"], [[p, t]], ["PAGAR"]); d.abas[0].nf = { C3: "0%" }; return { def: d, F: [L("d", "B3*C3", "B3-d"), L("d", "C3", "B3-d"), L("d", "B3*C3", "d"), L("d", "B3*C3", "B3+d")] }; }, CINCO);
      return uma(r, () => { const d = lado(r, ["LARGURA", "ALTURA"], [[ent(r, 3, 9), ent(r, 2, 4) * 6]], ["LATAS"], { B: 1.2, C: 1.1 }); return { def: d, F: [L("area", "B3*C3", "area/6"), L("area", "B3+C3", "area/6"), L("area", "B3*C3", "area"), L("area/6", "B3*C3", "area")] }; }, CINCO);
    },
    lambdaFn(r, f) {
      if (f.cria) { const d = marca(folhaL(r, ["GRAUS C", "GRAUS F"], [[ent(r, 5, 40), ""]], "C3", { B: 1.2, C: 1.3 }), ["C3"]); const a = { defNome: ["FAHR", "LAMBDA(g;g*1,8+32)"] }, b = { defNome: ["FAHR", "LAMBDA(g;g+32)"] }, u = poe("=FAHR(B3)"); return pede(d, [a, u], Object.assign({ baralho: mistura(r, [a, b, u, poe("=FAHR(B3;1,8)")]) }, CINCO)); }
      if (f.forma === "escolha") {
        const k = ent(r, 5, 30), t = ent(r, 2, 9), R = (m) => "LAMBDA(km;taxa;km*" + m + "+taxa)", d = lado(r, ["KM", "TAXA"], [[k, t]], ["PASSAGEM"], { E: 1.3 });
        if (f.solta) { const e = lado(r, ["N"], [[k]], ["DOBRO"], { D: 1.1 }); return quanto(r, e, "=LAMBDA(x;x*2)", [k * 2, "#NOME?"], CINCO); }
        d.nomes = { PASSAGEM: R(2) }; if (f.muda) { poeCel(d, { E3: "=PASSAGEM(B3,C3)" }); delete d.abas[0].tom.E3; return quanto(r, d, { defNome: ["PASSAGEM", R(3)] }, [k * 2 + t, "#NOME?"], Object.assign({ em: "E3" }, CINCO)); }
        return quanto(r, d, "=PASSAGEM(B3;C3)", [k * 2, k + t], CINCO);
      }
      const V = nomes(r, 3, FEIRA), d = marca(folhaL(r, ["ITEM", "PREÇO", "DOBRO"], V.map((g) => [g, ent(r, 3, 60), ""]), "D3", {}), ["D3", "D4", "D5"]); d.nomes = { DOBRAR: "LAMBDA(x;x*2)" }; return escreve(r, d, "=DOBRAR(C3)", ["=DOBRAR(C3;2)", "=DOBRAR*C3"], { alca: 1, x: CINCO });
    }
  });

  CA1.BLOCOS.push({
    id: "E20", encontro: 20, nome: "Fórmulas que derramam", titulo: "Cachoeira das Fórmulas",
    comandos: {
      derrama: { nome: "Uma fórmula, muitas células", licao: "e20-derrama", teclas: "=SEQUÊNCIA(…)", golpe: ["Cascata", "chuva", "SEQUÊNCIA"], bicho: "gosma", vilao: "Gosma do Despejo", outros: [["oca", "Boca Oca dos Lugares"]],
        faz: "Escreve em uma célula e enche as vizinhas.", onde: "Mapa de lugares, horários, numeração.", dica: "Linhas primeiro, colunas depois.", porque: "Só a primeira célula tem a fórmula. As outras precisam estar vazias, ou sai #DESPEJAR!." },
      classifFn: { nome: "A lista em ordem, sem mexer nela", licao: "e20-classificar", teclas: "=CLASSIFICAR(…)", golpe: ["Escada", "corte", "CLASSIFICAR"], bicho: "torre", vilao: "Torre do Ranking", outros: [["guarda", "Guarda da Ordem"]],
        faz: "Mostra a tabela em ordem, em outro lugar.", onde: "Ranking, painel de partidas.", dica: "A coluna se conta dentro da tabela. E o maior, vem em cima ou embaixo?", porque: "1 sobe e -1 desce. Sem dizer nada, ordena pela primeira coluna. A tabela original não muda." },
      classifPor: { nome: "Ordenar por outra coluna", licao: "e20-classificarpor", teclas: "=CLASSIFICARPOR(…)", golpe: ["Batuta", "raio", "CLASSIFICARPOR"], bicho: "meio", vilao: "Meio-a-Meio das Vagas", outros: [["torre", "Torre dos Nomes"]],
        faz: "Mostra uma coluna na ordem de outra.", onde: "Só os nomes, do maior para o menor.", dica: "Primeiro o que mostrar, depois por qual ordenar.", porque: "As duas colunas têm o mesmo tamanho. Com dois critérios, o primeiro manda, e o segundo desempata." },
      filtroFn: { nome: "FILTRO: só as linhas que interessam", licao: "e20-filtro", teclas: "=FILTRO(…;…)", golpe: ["Peneira", "chuva", "FILTRO"], bicho: "centolinha", vilao: "Centolinha Sem Filtro", outros: [["gosma", "Gosma das Linhas"]],
        faz: "Mostra só as linhas que passam na condição.", onde: "Peças em atraso, alunos com faltas.", dica: "O que mostrar, a condição, e o que dizer se não houver nada.", porque: "Primeiro vem o que aparece, depois a condição. Sem o terceiro pedaço, uma lista vazia dá #CALC!." },
      filtroEOu: { nome: "FILTRO com E e com OU", licao: "e20-duas-condicoes", teclas: "(…)*(…)  e  (…)+(…)", golpe: ["Tenaz", "raio", "FILTRO"], bicho: "bruxa", vilao: "Bruxa das Duas Condições", outros: [["centolinha", "Centolinha do Ou"]],
        faz: "Junta duas condições dentro do FILTRO.", onde: "Da empresa e com vaga, nota baixa ou faltas.", dica: "Precisa das duas, ou basta uma?", porque: "VERDADEIRO vale 1 e FALSO vale 0. Vezes exige as duas, e mais aceita qualquer uma. E( ) dá uma resposta só para a lista toda." },
      unicoFn: { nome: "Cada um uma vez só", licao: "e20-unico", teclas: "=ÚNICO(…)", golpe: ["Selo", "corte", "ÚNICO"], bicho: "repeteco", vilao: "Repeteco dos Clientes", outros: [["fantasma", "Fantasma da Lista"]],
        faz: "Tira as repetições da lista.", onde: "Clientes, setores, professores.", dica: "Quer a lista, a lista em ordem, ou só a quantidade?", porque: "ÚNICO mantém a ordem em que aparecem. Em volta dele, CLASSIFICAR ordena e CONT.VALORES conta." },
      cerquinha: { nome: "Usar a lista inteira: D3#", licao: "e20-jogo-da-velha", teclas: "D3#", golpe: ["Cerca", "chuva", "D3#"], bicho: "guarda", vilao: "Guarda da Lista", outros: [["repeteco", "Repeteco da Contagem"]],
        faz: "Aponta para tudo o que nasceu em D3.", onde: "Contagem ao lado de uma lista que cresce.", dica: "D3 é uma célula. D3# é a lista inteira.", porque: "Com D3#, uma fórmula só responde a lista toda, e cresce com ela. O # só vale onde há uma fórmula que derrama." },
      empilharV: { nome: "Uma lista embaixo da outra", licao: "e20-empilhar", teclas: "=EMPILHARV(…)", golpe: ["Pilha", "raio", "EMPILHARV"], bicho: "ogro", vilao: "Ogro das Duas Listas", outros: [["meio", "Meio-a-Meio dos Turnos"]],
        faz: "Junta listas, uma embaixo da outra.", onde: "Duas turmas, dois terminais, dois dias.", dica: "Primeiro junta, depois tira repetidos, depois ordena.", porque: "O V é de vertical, e o H põe lado a lado. A função de dentro trabalha antes da de fora." },
      somarProd: { nome: "Multiplicar e somar de uma vez", licao: "e20-somarproduto", teclas: "=SOMARPRODUTO(…)", golpe: ["Moinho", "corte", "SOMARPRODUTO"], bicho: "senta", vilao: "Rato da Coluna Extra", outros: [["ogro", "Ogro do Total"]],
        faz: "Multiplica cada par e soma tudo.", onde: "Quantidade vezes preço, média com peso.", dica: "Multiplique linha por linha antes de somar.", porque: "Somar antes de multiplicar mistura os itens. As colunas precisam ter o mesmo tamanho." },
      letFn: { nome: "Dar nome às partes da conta", licao: "e20-let", teclas: "=LET(nome;valor;conta)", golpe: ["Pena", "raio", "LET"], bicho: "trocaletra", vilao: "Trocaletra do LET", outros: [["bruxa", "Bruxa da Conta Repetida"]],
        faz: "Guarda uma conta em um nome e usa o nome.", onde: "Fórmula longa que repete a mesma conta.", dica: "Nome, valor, e por último a conta final.", porque: "O último pedaço é a resposta. O nome tem de ser igual nas duas vezes, senão dá #NOME?." },
      lambdaFn: { nome: "Criar a sua própria função", licao: "e20-lambda", teclas: "Ctrl + F3, LAMBDA", golpe: ["Forja", "chuva", "LAMBDA"], bicho: "placa", vilao: "Placa Sem Função", outros: [["trocaletra", "Trocaletra das Entradas"]],
        faz: "Cria uma função com o nome que você quiser.", onde: "Conta que se repete em muitas planilhas.", dica: "Quantas entradas a função pede?", porque: "A conta mora no Gerenciador de Nomes, e muda em um lugar só. Na célula, você dá só as entradas. LAMBDA solta na célula dá #CALC!." }
    },
    situacoes: {
      derrama: [
        { id: "20a1", tipo: "derrama", forma: "fazer", cfg: {}, cena: ["São {L} filas de {C} lugares."], pergunta: "Numere de 1 a {N} com uma fórmula só." },
        { id: "20a2", tipo: "derrama", forma: "escolha", cfg: {}, cena: ["Em B3 vai =SEQUÊNCIA({L};{C})."], pergunta: "Quantas células se enchem?" },
        { id: "20a3", tipo: "derrama", forma: "escolha", cfg: { caminho: 1 }, cena: ["Em B3 vai =SEQUÊNCIA(3;2), mas há um x no caminho."], pergunta: "O que aparece em B3?" },
        { id: "20a4", tipo: "derrama", forma: "fazer", cfg: { trava: 1 }, cena: ["B3 mostra #DESPEJAR!. Há um x em {C}."], pergunta: "Faça a lista voltar." },
        { id: "20a5", tipo: "derrama", forma: "fazer", cfg: { hora: 1 }, cena: ["São 4 saídas, uma embaixo da outra: a primeira às {H}, depois a cada {M} minutos."], pergunta: "Preencha com uma fórmula só.", dica: "Hora é pedaço do dia: divida por 24. Minuto se divide por 1440." }
      ],
      classifFn: [
        { id: "20b1", tipo: "classifFn", forma: "fazer", cfg: {}, cena: ["No ranking, quem tem mais pontos fica em cima."], pergunta: "Monte sem mexer na tabela." },
        { id: "20b2", tipo: "classifFn", forma: "escolha", cfg: {}, cena: ["Em E3 vai =CLASSIFICAR(B3:C6), sem mais nada."], pergunta: "Quem fica em cima?" },
        { id: "20b3", tipo: "classifFn", forma: "escolha", cfg: { muda: 1 }, cena: ["O ranking é uma fórmula. {X} passou a ter {N} pontos."], pergunta: "Quem fica em cima agora?" },
        { id: "20b4", tipo: "classifFn", forma: "fazer", cfg: { km: 1 }, cena: ["Cidade e KM juntos."], pergunta: "Da mais perto para a mais longe." },
        { id: "20b5", tipo: "classifFn", forma: "escolha", cfg: { fora: 1 }, cena: ["Em E3 vai =CLASSIFICAR(B3:C6;3). A tabela tem 2 colunas."], pergunta: "O que aparece?" },
        { id: "20b6", forma: "situacao", roteiro: "e20-sit-painel" }
      ],
      classifPor: [
        { id: "20c1", tipo: "classifPor", forma: "fazer", cfg: { vagas: 1 }, cena: ["Mostre só a LINHA, sem as vagas."], pergunta: "Da que tem mais vagas para a que tem menos." },
        { id: "20c2", tipo: "classifPor", forma: "escolha", cfg: {}, cena: ["Em E3 vai =CLASSIFICARPOR(B3:B6;C3:C6;-1)."], pergunta: "Que cidade fica em cima?" },
        { id: "20c3", tipo: "classifPor", forma: "fazer", cfg: { turma: 1 }, cena: ["Primeiro por TURMA. Dentro dela, a maior NOTA em cima."], pergunta: "Liste os nomes." },
        { id: "20c4", tipo: "classifPor", forma: "escolha", cfg: { torta: 1 }, cena: ["As colunas têm tamanhos diferentes: =CLASSIFICARPOR(B3:B6;C3:C5)."], pergunta: "O que aparece?" },
        { id: "20c5", tipo: "classifPor", forma: "fazer", cfg: {}, cena: ["Quero só os nomes das cidades."], pergunta: "Da mais perto para a mais longe." }
      ],
      filtroFn: [
        { id: "20d1", tipo: "filtroFn", forma: "fazer", cfg: {}, cena: ["A empresa está escrita em E3: {E}."], pergunta: "Liste só os DESTINOS dela." },
        { id: "20d2", tipo: "filtroFn", forma: "escolha", cfg: { nada: 1 }, cena: ["{E} não está na tabela. Em F3 vai =FILTRO(B3:B6;C3:C6=E3)."], pergunta: "O que aparece?" },
        { id: "20d3", tipo: "filtroFn", forma: "fazer", cfg: { vazio: 1 }, cena: ["Hoje não há nenhuma peça em atraso, e não pode dar erro."], pergunta: "Liste as peças em atraso." },
        { id: "20d4", tipo: "filtroFn", forma: "escolha", cfg: { troca: 1 }, cena: ["F3 tem um FILTRO que olha para E3. Troco {E} por {N}."], pergunta: "O que aparece em F3?" },
        { id: "20d5", tipo: "filtroFn", forma: "fazer", cfg: { faltas: 1 }, cena: ["Mostre ALUNO e FALTAS."], pergunta: "Só quem tem mais de 5." }
      ],
      filtroEOu: [
        { id: "20e1", tipo: "filtroEOu", forma: "fazer", cfg: {}, cena: ["O destino precisa ser da Sol e ter vaga."], pergunta: "Liste os que servem." },
        { id: "20e2", tipo: "filtroEOu", forma: "escolha", cfg: {}, cena: ["A empresa é {E}, com vagas: {V}. A conta é (empresa = Sol) * (vagas > 0)."], pergunta: "Quanto dá?", dica: "Verdadeiro vale 1, falso vale 0." },
        { id: "20e3", tipo: "filtroEOu", forma: "fazer", cfg: { ou: 1 }, cena: ["Em risco: nota menor que 5, ou mais de 6 faltas."], pergunta: "Liste quem está em risco." },
        { id: "20e4", tipo: "filtroEOu", forma: "escolha", cfg: { ou: 1 }, cena: ["A empresa é {E}, com vagas: {V}. A conta é (empresa = Sol) + (vagas > 0)."], pergunta: "Quanto dá?" },
        { id: "20e5", forma: "situacao", roteiro: "e20-sit-ainda-da" }
      ],
      unicoFn: [
        { id: "20f1", tipo: "unicoFn", forma: "fazer", cfg: {}, cena: ["Os clientes se repetem na lista."], pergunta: "Liste cada um uma vez só." },
        { id: "20f2", tipo: "unicoFn", forma: "escolha", cfg: {}, cena: ["Em D3 vai =CONT.VALORES(ÚNICO(B3:B7))."], pergunta: "Quanto dá?" },
        { id: "20f3", tipo: "unicoFn", forma: "fazer", cfg: { ordem: 1 }, cena: ["Cada um uma vez, e em ordem alfabética."], pergunta: "Monte a lista." },
        { id: "20f4", tipo: "unicoFn", forma: "escolha", cfg: { novo: 1 }, cena: ["D3 conta os clientes diferentes. Troco {A} por {N} em {C}."], pergunta: "Quanto D3 mostra?" },
        { id: "20f5", tipo: "unicoFn", forma: "fazer", cfg: { conta: 1 }, cena: ["Não quero a lista, só a quantidade."], pergunta: "Quantos clientes diferentes há?" }
      ],
      cerquinha: [
        { id: "20g1", tipo: "cerquinha", forma: "fazer", cfg: {}, cena: ["A LISTA nasce em D3 e pode crescer."], pergunta: "Conte as VEZES de todos, com uma fórmula só." },
        { id: "20g2", tipo: "cerquinha", forma: "escolha", cfg: {}, cena: ["A LISTA nasce em D3. Em E3 vai =CONT.VALORES(D3#)."], pergunta: "Quanto dá?" },
        { id: "20g3", tipo: "cerquinha", forma: "fazer", cfg: { loja: 1 }, cena: ["A LISTA de lojas nasce em E3."], pergunta: "Some o R$ de cada uma, com uma fórmula só." },
        { id: "20g4", tipo: "cerquinha", forma: "escolha", cfg: { uma: 1 }, cena: ["A LISTA nasce em D3. Em E3 vai =CONT.VALORES(D3), sem o #."], pergunta: "Quanto dá?" },
        { id: "20g5", tipo: "cerquinha", forma: "escolha", cfg: { erro: 1 }, cena: ["B3 é um nome digitado. Em E3 vai =CONT.VALORES(B3#)."], pergunta: "O que aparece?" }
      ],
      empilharV: [
        { id: "20h1", tipo: "empilharV", forma: "fazer", cfg: {}, cena: ["Primeiro os do sábado, depois os do domingo."], pergunta: "Faça uma lista só, para baixo." },
        { id: "20h2", tipo: "empilharV", forma: "escolha", cfg: {}, cena: ["O sábado tem 3 pessoas, e o domingo tem 2. Em E3 vai =CONT.VALORES(EMPILHARV(B3:B5;C3:C4))."], pergunta: "Quanto dá?" },
        { id: "20h3", tipo: "empilharV", forma: "fazer", cfg: { sem: 1 }, cena: ["Alguém trabalha nos dois dias."], pergunta: "Junte sem repetir ninguém." },
        { id: "20h4", tipo: "empilharV", forma: "fazer", cfg: { tabela: 1 }, cena: ["São duas tabelas, NORTE e SUL."], pergunta: "Junte da mais perto para a mais longe." },
        { id: "20h5", tipo: "empilharV", forma: "fazer", cfg: { ordem: 1 }, cena: ["Sem repetir, e em ordem alfabética."], pergunta: "Junte os dois dias." },
        { id: "20h6", forma: "situacao", roteiro: "e20-sit-festa" }
      ],
      somarProd: [
        { id: "20i1", tipo: "somarProd", forma: "fazer", cfg: {}, cena: ["Quantidade vezes preço em cada linha, sem coluna extra."], pergunta: "Qual é o TOTAL da compra?" },
        { id: "20i2", tipo: "somarProd", forma: "escolha", cfg: {}, cena: ["Em E3 vai =SOMARPRODUTO(B3:B4;C3:C4)."], pergunta: "Quanto dá?" },
        { id: "20i3", tipo: "somarProd", forma: "fazer", cfg: { folha: 1 }, cena: ["Cada cargo tem suas horas e seu valor por hora."], pergunta: "Quanto custa a folha inteira?" },
        { id: "20i4", tipo: "somarProd", forma: "escolha", cfg: { torta: 1 }, cena: ["Uma coluna vai até a linha 4, a outra até a 5: =SOMARPRODUTO(B3:B4;C3:C5)."], pergunta: "O que aparece?" },
        { id: "20i5", tipo: "somarProd", forma: "fazer", cfg: { peso: 1 }, cena: ["Prova com peso maior vale mais."], pergunta: "Calcule a média com peso." },
        { id: "20i6", forma: "situacao", roteiro: "e20-sit-bilheteria" }
      ],
      letFn: [
        { id: "20j1", tipo: "letFn", forma: "fazer", cfg: {}, cena: ["area é largura vezes altura. Uma lata pinta 6 metros quadrados."], pergunta: "Quantas LATAS?" },
        { id: "20j2", tipo: "letFn", forma: "escolha", cfg: {}, cena: ["Em F3 vai =LET(p;B3*C3;p+D3)."], pergunta: "Quanto dá?" },
        { id: "20j3", tipo: "letFn", forma: "fazer", cfg: { desc: 1 }, cena: ["Chame de d o desconto em reais. PAGAR é o preço menos d."], pergunta: "Escreva a fórmula." },
        { id: "20j4", tipo: "letFn", forma: "escolha", cfg: { erro: 1 }, cena: ["O nome é p, mas a conta usa preco: =LET(p;B3*C3;preco+D3)."], pergunta: "O que aparece?" },
        { id: "20j5", tipo: "letFn", forma: "escolha", cfg: { dobro: 1 }, cena: ["Ida e volta. Em F3 vai =LET(p;B3*C3+D3;p*2)."], pergunta: "Quanto dá?" }
      ],
      lambdaFn: [
        { id: "20k1", tipo: "lambdaFn", forma: "fazer", cfg: {}, cena: ["A função DOBRAR já existe: =LAMBDA(x;x*2)."], pergunta: "Use em todos os preços." },
        { id: "20k2", tipo: "lambdaFn", forma: "escolha", cfg: {}, cena: ["PASSAGEM é =LAMBDA(km;taxa;km*2+taxa). Em E3 vai =PASSAGEM(B3;C3)."], pergunta: "Quanto dá?" },
        { id: "20k3", tipo: "lambdaFn", forma: "fazer", cfg: { cria: 1 }, cena: ["Graus F são os graus C vezes 1,8, mais 32."], pergunta: "Crie a função FAHR e use em C3." },
        { id: "20k4", tipo: "lambdaFn", forma: "escolha", cfg: { muda: 1 }, cena: ["PASSAGEM era km*2+taxa. No Gerenciador de Nomes, vira km*3+taxa."], pergunta: "O que E3 mostra agora?" },
        { id: "20k5", tipo: "lambdaFn", forma: "escolha", cfg: { solta: 1 }, cena: ["Direto na célula vai =LAMBDA(x;x*2), sem dar nenhum valor."], pergunta: "O que aparece?" }
      ]
    },
    fases: [
      { nome: "Nascente dos Lugares", parte: "Pôr em ordem", reg: 0, lugar: 4, novos: ["derrama", "classifFn"], bichos: ["gosma", "torre", "oca"], lutas: [["derrama", "20a2", 0], ["derrama", "20a1", 1], ["classifFn", "20b2", 0], ["classifFn", "20b1", 1], ["derrama", "20a3", 1], ["corresp", "*", 2], ["classifFn", "20b3", 1]], chefe: { nome: "Gosma do Despejo", bicho: "gosma", rodadas: [["derrama", "20a4"], ["classifFn", "20b4"], ["derrama", "20a5"], ["classifFn", "20b6"]] } },
      { nome: "Peneira do Porto", parte: "Escolher linhas", reg: 0, lugar: 6, novos: ["classifPor", "filtroFn"], bichos: ["meio", "centolinha", "torre"], lutas: [["classifPor", "20c2", 0], ["classifPor", "20c1", 1], ["filtroFn", "20d1", 0], ["filtroFn", "20d4", 1], ["classifPor", "20c4", 1], ["arrumar", "*", 2], ["filtroFn", "20d2", 1]], chefe: { nome: "Centolinha Sem Filtro", bicho: "centolinha", rodadas: [["classifPor", "20c5"], ["filtroFn", "20d3"], ["classifPor", "20c3"], ["filtroFn", "20d5"]] } },
      { nome: "Lago das Condições", parte: "Escolher linhas", reg: 1, lugar: 7, novos: ["filtroEOu", "unicoFn"], bichos: ["bruxa", "repeteco", "centolinha"], lutas: [["filtroEOu", "20e2", 0], ["filtroEOu", "20e1", 1], ["unicoFn", "20f1", 0], ["unicoFn", "20f2", 1], ["filtroEOu", "20e4", 1], ["duplaIC", "*", 2], ["unicoFn", "20f4", 1]], chefe: { nome: "Bruxa das Duas Condições", bicho: "bruxa", rodadas: [["filtroEOu", "20e3"], ["unicoFn", "20f3"], ["filtroEOu", "20e5"], ["unicoFn", "20f5"]] } },
      { nome: "Represa das Listas", parte: "Juntar", reg: 1, lugar: 9, novos: ["cerquinha", "empilharV"], bichos: ["guarda", "ogro", "meio"], lutas: [["cerquinha", "20g2", 0], ["cerquinha", "20g1", 1], ["empilharV", "20h1", 0], ["empilharV", "20h2", 1], ["cerquinha", "20g4", 1], ["procxFim", "*", 2], ["empilharV", "20h3", 1]], chefe: { nome: "Ogro das Duas Listas", bicho: "ogro", rodadas: [["cerquinha", "20g3"], ["empilharV", "20h4"], ["cerquinha", "20g5"], ["empilharV", "20h6"]] } },
      { nome: "Moinho dos Pares", parte: "Contas com nome", reg: 2, lugar: 5, novos: ["somarProd", "letFn"], bichos: ["senta", "trocaletra", "ogro"], lutas: [["somarProd", "20i2", 0], ["somarProd", "20i1", 1], ["letFn", "20j2", 0], ["letFn", "20j1", 1], ["somarProd", "20i4", 1], ["escolher", "*", 2], ["letFn", "20j4", 1]], chefe: { nome: "Trocaletra do LET", bicho: "trocaletra", rodadas: [["somarProd", "20i3"], ["letFn", "20j3"], ["somarProd", "20i5"], ["letFn", "20j5"]] } },
      { nome: "Forja das Funções", parte: "Contas com nome", reg: 2, lugar: 8, novos: ["lambdaFn"], bichos: ["placa", "trocaletra", "bruxa"], lutas: [["lambdaFn", "20k2", 0], ["lambdaFn", "20k1", 1], ["empilharV", "20h5", 1], ["lambdaFn", "20k4", 1], ["pedacos", "*", 2]], chefe: { nome: "Placa Sem Função", bicho: "placa", rodadas: [["lambdaFn", "20k3"], ["letFn", "*"], ["lambdaFn", "20k5"]] } },
      { nome: "A Grande Cachoeira", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["gosma", "torre", "bruxa", "ogro"], semNome: true, lutas: [["classifFn", "*", 2], ["filtroFn", "*", 2], ["seteDig", "*", 2], ["cerquinha", "*", 2], ["somarProd", "*", 2]], chefe: { nome: "Senhor da Cachoeira", bicho: "senhor", rodadas: [["derrama", "*"], ["classifPor", "*"], ["unicoFn", "*"], ["empilharV", "*"], ["filtroEOu", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
