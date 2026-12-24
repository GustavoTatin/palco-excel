/* Bloco 26 · E26 A IA ajuda, você confere. O balão traz a resposta da IA, e ela às vezes está errada: a luta é provar e consertar. Depois, padrões de texto, caixas e scripts. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco, Me = CA1.mesa;
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, ALCA, registra, escreve, quanto, calcula, folhaL, uma } = CA1.KIT;
  const T5 = { cols: 5, linhas: 7 }, T6 = { cols: 6, linhas: 7 }, em = (id) => ({ em: id }), sob = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return [...S]; }, VER = "Ctrl+Aspa";
  /* tabela em B2 e, depois de uma coluna estreita, a resposta */
  const lado = (r, cab, L, titulo, larg) => { const c0 = "ABCDEFG"[cab.length + 2], d = folhaL(r, cab, L, c0 + "3", Object.assign({ B: 1.1, C: 1, D: 1, ["ABCDEFG"[cab.length + 1]]: .25, [c0]: 1.3 }, larg)), A = d.abas[0]; A.cel[c0 + 2] = titulo; A.tom[c0 + 2] = "cab"; A.tom[c0 + 3] = "destino"; return d; };
  /* a última coluna da tabela é a que se preenche */
  const coluna = (r, cab, L, larg) => { const c = "ABCDEFG"[cab.length], d = folhaL(r, cab, L, c + "3", larg || {}); L.forEach((_, i) => { d.abas[0].tom[c + (3 + i)] = "destino"; }); return d; };
  const poeF = (d, o) => { for (const k in o) { d.abas[0].cel[k] = P.ptParaEn(o[k]); d.abas[0].tom[k] = "cheia"; } return d; }, bar = (r, S, ou, x) => Object.assign({ baralho: mistura(r, S.concat(ou)) }, x);
  const troca3 = (r, certa, L) => mistura(r, [certa].concat([...new Set(L)].filter((x) => x !== certa).slice(0, 2)));

  /* o que a IA costuma responder, e a mesma conta no Excel em português */
  const IAS = (r) => { const k = ent(r, 2, 6) * 5, FN = [["SUMIF", "SOMASE", "CONT.SE"], ["COUNTIF", "CONT.SE", "SOMASE"], ["AVERAGEIF", "MÉDIASE", "SOMASE"]].map(([e, p, o]) => ({ e, p, outros: [o, p === "MÉDIASE" ? "MÉDIA" : "MÉDIASE"], en: "=" + e + '(C3:C6,">' + k + '")', pt: "=" + p + '(C3:C6;">' + k + '")', v: "=" + p + '(C3:C6,">' + k + '")', i: "=" + e + '(C3:C6;">' + k + '")', x: "=" + o + '(C3:C6;">' + k + '")' })); return FN.concat([{ e: "IF", p: "SE", outros: ["E", "SEERRO"], en: "=IF(C3>=" + k + ",C3*0.9,C3)", pt: "=SE(C3>=" + k + ";C3*0,9;C3)", v: "=SE(C3>=" + k + ",C3*0.9,C3)", i: "=IF(C3>=" + k + ";C3*0,9;C3)", x: "=SE(C3>=" + k + ";C3*0.9;C3)" }, { e: "ROUND", p: "ARRED", outros: ["INT", "MÉDIA"], en: "=ROUND(C3/7,1)", pt: "=ARRED(C3/7;1)", v: "=ARRED(C3/7,1)", i: "=ROUND(C3/7;1)", x: "=ARRED(C3/7.1)" }, { e: "IFERROR", p: "SEERRO", outros: ["SE", "ARRED"], en: "=IFERROR(C3/C4,0)", pt: "=SEERRO(C3/C4;0)", v: "=SEERRO(C3/C4,0)", i: "=IFERROR(C3/C4;0)", x: "=SE(C3/C4,0)" }]); };
  const lista4 = (r) => { const N = nomes(r, 4, FEIRA), V = sob(r, 4, 11, 60); return N.map((n, i) => [n, V[i]]); };
  /* regra, a fórmula da IA (que falha bem no limite) e a certa */
  const REGRAS = [{ n: "COMPRA", s: "GANHA", q: (k) => "A partir de R$ " + k + ", ganha BRINDE.", L: [50, 80, 100], ia: ">", ok: ">=", a: "BRINDE", b: "NADA" }, { n: "IDADE", s: "FILA", q: (k) => "Com " + k + " anos ou mais, fila RÁPIDA.", L: [60, 65], ia: ">", ok: ">=", a: "RÁPIDA", b: "COMUM" }, { n: "QUILOS", s: "FRETE", q: (k) => "Até " + k + " kg, o frete é GRÁTIS.", L: [10, 20, 30], ia: "<", ok: "<=", a: "GRÁTIS", b: "PAGO" }], SE = (c, op, k, a, b) => '=SE(' + c + op + k + ';"' + a + '";"' + b + '")';
  const DIV = [["KM", "LITROS", "KM POR LITRO"], ["GASTO", "PESSOAS", "CADA UM"], ["PONTOS", "JOGOS", "MÉDIA"]];
  /* padrões: um texto certo, um com sobra e um torto */
  const PAD = (r) => { const n = (k) => String(ent(r, Math.pow(10, k - 1), Math.pow(10, k) - 1)), l = () => um(r, ["BRA", "RIO", "SOL", "MAR"]); return [{ n: "CÓDIGO", q: "PED, hífen e 4 algarismos", p: "^PED-\\d{4}$", curto: "^PED-\\d$", ok: "PED-" + n(4), sobra: "PED-" + n(5), torto: "PED " + n(4) }, { n: "CEP", q: "5 algarismos, hífen e 3 algarismos", p: "^\\d{5}-\\d{3}$", curto: "^\\d{3}-\\d{5}$", ok: n(5) + "-" + n(3), sobra: n(5) + "-" + n(3) + "0", torto: n(5) + n(3) }, { n: "PLACA", q: "3 letras, 1 algarismo, 1 letra e 2 algarismos", p: "^[A-Z]{3}\\d[A-Z]\\d{2}$", curto: "^[A-Z]{3}\\d{4}$", ok: l() + n(1) + "E" + n(2), sobra: l() + n(1) + "E" + n(2) + "X", torto: l() + n(1) + "EE" + n(1) }, { n: "HORA", q: "2 algarismos, dois-pontos e 2 algarismos", p: "^\\d{2}:\\d{2}$", curto: "^\\d:\\d$", ok: "1" + n(1) + ":" + n(2), sobra: "1" + n(1) + ":" + n(2) + "h", torto: "1" + n(1) + "h" + n(2) }]; };
  const RX = (f, c, p, x) => "=" + f + "(" + c + ';"' + p + '"' + (x === undefined ? "" : ";" + x) + ")";
  /* tarefas com caixas em C */
  const caixas = (r, v, cab, o) => { const N = nomes(r, 3, ["Varrer", "Lavar", "Pintar", "Lixar", "Regar", "Podar"]), cel = { B2: "TAREFA", C2: "FEITO" }, tom = { B2: "cab", C2: "cab" }; N.forEach((n, i) => { cel["B" + (3 + i)] = n; tom["B" + (3 + i)] = "cheia"; if (v) cel["C" + (3 + i)] = v[i]; }); if (cab) { cel.E2 = cab; tom.E2 = "cab"; tom.E3 = "destino"; } return Object.assign({ N, abas: [{ nome: "Planilha1", cel, tom, fmt: v ? { "C3:C5": { caixa: true } } : {}, largas: { A: .3, B: 1.1, C: 1, D: .3, E: 1.1 } }], cursor: "C3" }, o); };
  const script = (nome, ops) => ({ nome, linguagem: "script", codigo: ["Sub x()"].concat(ops.map((l) => '  Range("B2:C2")' + l), "End Sub") });

  /* a fórmula de cada pergunta de prever aparece no texto: {F} */
  const comF = (T) => { for (const t in T) { const g = T[t]; T[t] = (r, f) => { const p = g(r, f), q = p.ideal && p.ideal[0]; if (q && typeof q.poe === "string" && q.poe[0] === "=" && !(p.troca && p.troca.F)) p.troca = Object.assign({ F: q.poe }, p.troca); return p; }; } registra(T); };
  comF({
    traduzI(r, f) {
      const X = um(r, f.cola ? IAS(r).filter((x) => /[A-Z]\d+,|,(?!\d)/.test(x.en.replace(/"[^"]*"/g, "T"))) : IAS(r)), d = lado(r, ["ITEM", "QTD"], lista4(r), "RESPOSTA"); d.ia = X.en;
      if (f.forma === "escolha") {
        if (f.cola) { const s = r() < .5; if (s) { const m = um(r, ["MAX", "MIN", "SUM"]); d.ia = "=" + m + "(C3:C6)"; return quanto(r, d, d.ia, [calcula(d, "=" + { MAX: "MÁXIMO", MIN: "MÍNIMO", SUM: "SOMA" }[m] + "(C3:C6)"), "O Excel recusa"], T5); } const R = "O Excel recusa"; return veja(d, [], mistura(r, [R, "Traduz sozinho e calcula", "Mostra 0"]), R, Object.assign({ recusa: poe(X.en) }, T5)); }
        return veja(d, [poe(X.pt)], troca3(r, X.p, X.outros), X.p, Object.assign({ fica: ["E3", calcula(d, X.pt)], troca: { E: X.e } }, T5));
      }
      return escreve(r, d, X.pt, [X.v, X.i, X.x], { x: T5 });
    },
    analisaI(r, f) {
      const LJ = nomes(r, 2, ["Sul", "Norte", "Leste", "Oeste"]), Q = mistura(r, [LJ[0], LJ[0], LJ[0], LJ[1]]), V = sob(r, 4, 5, 40), L = Q.map((q, i) => [q, V[i]]), S = '=SOMASE(B3:B6;"' + LJ[0] + '";C3:C6)', tot = L.reduce((s, q) => s + (q[0] === LJ[0] ? q[1] : 0), 0);
      if (f.forma === "escolha") { const d = lado(r, ["LOJA", "R$"], L, "CONFERI"), certo = r() < .4, e = tot + um(r, [-10, 10, L.find((q) => q[0] === LJ[1])[1]]), diz = certo ? tot : e, ot = certo ? [tot + 10, tot - 10] : [tot - 5, tot + 5]; d.ia = LJ[0] + " vendeu R$ " + diz + "."; const C = certo ? "Está certo" : "Errou: são " + tot, O = ["Está certo", "Errou: são " + (certo ? ot[0] : tot), "Errou: são " + ot[1]]; return veja(d, [poe(S)], mistura(r, O), C, Object.assign({ ve: ["E3", String(tot)], troca: { L: LJ[0] } }, T5)); }
      if (f.confere) { const d = lado(r, ["LOJA", "R$"], L, "CONFERI"); d.ia = LJ[0] + " vendeu R$ " + (tot + um(r, [0, 0, 10])) + "."; return uma(r, () => ({ def: d, F: [S, "=SOMA(C3:C6)", '=CONT.SE(B3:B6;"' + LJ[0] + '")', '=SOMASE(B3:B6;"' + LJ[1] + '";C3:C6)'], troca: { L: LJ[0] } }), T5); }
      const d = folhaL(r, ["LOJA", "R$"], L, "E6", {}), i = um(r, ["B4", "C4", "C5", "B5"]), S2 = [em(i), { analisa: 1 }, { ideia: 1 }]; return pede(d, S2, bar(r, S2, [em("E4")], T5));
    },
    fronteiraI(r, f) {
      const X = um(r, REGRAS), k = um(r, X.L), v = X.ia === ">" ? k + 30 : k - 5, d = (x) => poeF(folhaL(r, [X.n, X.s], [[x, ""]], "B3", { B: 1.1, C: 1.2 }), { C3: SE("B3", X.ia, k, X.a, X.b) }), T = { Q: X.q(k), K: k, N: X.n, F: SE("B3", X.ia, k, X.a, X.b) };
      if (f.forma === "escolha") return quanto(r, d(v), poe(k, "B3"), [X.a, X.b, "#VALOR!"], Object.assign({ em: "C3", troca: T }, T5));
      if (f.conserta) { const e = d(k); e.cursor = "C3"; return escreve(r, e, SE("B3", X.ok, k, X.a, X.b), [SE("B3", X.ia, X.ia === ">" ? k + 1 : k - 1, X.a, X.b), SE("B3", X.ok, k, X.b, X.a), SE("B3", X.ia, k, X.a, X.b)], { x: Object.assign({ troca: T }, T5) }); }
      const S = [poe(k)]; return pede(d(v), S, bar(r, S, [poe(X.ia === ">" ? k + 1 : k - 1), poe(X.ia === ">" ? k - 1 : k + 1), poe(k * 2)], Object.assign({ troca: T }, T5)));
    },
    vazioI(r, f) {
      const X = um(r, DIV), b = ent(r, 2, 9), a = b * ent(r, 3, 12), dv = (l) => coluna(r, X, l, { D: 1.4 });
      if (f.forma === "escolha") {
        if (f.esconde) { const p = ent(r, 3, 20), q = ent(r, 2, 9), d = coluna(r, ["QTD", "PREÇO", "TOTAL"], [[q, p + " reais", ""]], { C: 1.1 }); return quanto(r, d, "=SEERRO(B3*C3;0)", [q * p, "#VALOR!"], Object.assign({ troca: { P: p } }, T5)); }
        const vz = r() < .5, mau = r() < .5, d = folhaL(r, ["ALUNO", "NOTA", "SITUAÇÃO"], [[um(r, GENTE), vz ? "" : 0, ""]], "D3", { D: 1.4 }); d.abas[0].tom.C3 = "cheia"; d.abas[0].tom.D3 = "destino"; return quanto(r, d, '=SE(C3=' + (mau ? "0" : '""') + ';"SEM NOTA";SE(C3>=6;"PASSOU";"FICOU"))', ["SEM NOTA", "FICOU", "PASSOU"], Object.assign({ troca: { O: vz ? "está vazia" : "é zero" } }, T5));
      }
      if (f.conserta) return escreve(r, dv(mistura(r, [[a, b, ""], [a + b, 0, ""], [a * 2, "", ""]])), "=SE(C3>0;B3/C3;0)", ['=SE(C3="";0;B3/C3)', "=SE(B3>0;B3/C3;0)"], { alca: 1, x: T5 });
      const d = poeF(dv([[a, b, ""]]), { D3: '=SE(C3="";0;B3/C3)' }); d.cursor = "C3"; const S = [poe(0)]; return pede(d, S, bar(r, S, ["Delete", poe(1), poe(b * 10)], Object.assign({ troca: { N: X[1] } }, T5)));
    },
    segundaI(r, f) {
      const k = um(r, [50, 100, 200]);
      if (f.minha) { const V = mistura(r, [k, k + ent(r, 1, 9) * 10, k - ent(r, 1, 4) * 10]), d = coluna(r, ["COMPRA", "IA", "MINHA"], V.map((v) => [v, v > k ? v * .9 : v, ""])); return escreve(r, d, "=SE(B3>=" + k + ";B3*0,9;B3)", ["=C3", "=SE(B3>" + k + ";B3*0,9;B3)"], { alca: 1, x: Object.assign({ troca: { K: k } }, T5) }); }
      const A = sob(r, 4, 11, 60), n = f.anula ? 2 : ent(r, 1, 3), I = mistura(r, [0, 1, 2, 3]).slice(0, n), D = A.slice(), g = ent(r, 1, 5); I.forEach((i, j) => { D[i] += j % 2 ? -g : g; }); const d = lado(r, ["IA", "MINHA"], A.map((v, i) => [v, D[i]]), "DIFERENTES", { B: .9, C: 1, E: 1.4 }), C = "=SOMARPRODUTO(--(B3:B6<>C3:C6))", SS = "=SOMA(B3:B6)-SOMA(C3:C6)";
      if (f.anula) { d.abas[0].cel.E2 = "SOMAS"; return veja(d, [poe(SS)], mistura(r, ["Não: 2 linhas discordam", "Não: 1 linha discorda", "Sim, todas batem"]), "Não: 2 linhas discordam", Object.assign({ fica: ["E3", 0] }, T5)); }
      if (f.forma === "escolha") return quanto(r, d, C, [n - 1, n + 1, 4], T5);
      return uma(r, () => { const e = mistura(r, [0, 1, 2, 3]), B = A.slice(); B[e[0]] += g; B[e[1]] -= g; return { def: lado(r, ["IA", "MINHA"], A.map((v, i) => [v, B[i]]), "DIFERENTES", { B: .9, C: 1, E: 1.4 }), F: [C, SS, "=B3=C3", "=CONT.NÚM(B3:C6)"] }; }, T5);
    },
    lerI(r, f) {
      const X = um(r, [["COMPRA", "FRETE", 200, 0, 15, (k, t) => "Frete de R$ " + t + ". A partir de R$ " + k + ", é grátis."], ["HORAS", "TAXA", 24, 5, 30, (k, t) => "Taxa de R$ " + t + ". A partir de " + k + " horas, cai para R$ 5."]]), [n, s, k, a, b, q] = X, m = ent(r, Math.round(k * .3), k - 5), boa = "=SE(B3>=" + k + ";" + a + ";" + b + ")", ruim = "=SE(OU(B3=" + m + ";B3>=" + k + ");" + a + ";" + b + ")", v = m - ent(r, 1, 4), d = () => poeF(folhaL(r, [n, s], [[v, ""]], "C3", { B: 1, C: 1 }), { C3: ruim }), T = { Q: q(k, b), M: m };
      if (f.digitado) { const V = mistura(r, [ent(r, 6, 20), ent(r, 6, 20), 4, 3]); while (V[0] < 5) V.push(V.shift()); const j = V.lastIndexOf(3), N = nomes(r, 4, FEIRA), e = folhaL(r, ["ITEM", "TEM", "COMPRAR"], N.map((x, i) => [x, V[i], ""]), "D3", { D: 1.2 }); V.forEach((x, i) => { e.abas[0].tom["D" + (3 + i)] = "cheia"; e.abas[0].cel["D" + (3 + i)] = i === j ? "NÃO" : "=IF(C" + (3 + i) + '<5,"SIM","NÃO")'; }); const S = [em("D" + (3 + j)), "Ctrl+D"], o = j === 3 ? 2 : j + 1; return pede(e, S, bar(r, S, [em("D" + (3 + o)), "Delete"], Object.assign({ lerF: true }, T5))); }
      if (f.forma === "escolha") { const D = d(); return veja(D, [VER], mistura(r, ["O " + m, "O " + k, "O " + b]), "O " + m, Object.assign({ fica: ["B3", v], troca: T }, { cols: 4, linhas: 6 })); }
      if (f.prova) { const D = d(), S = [poe(m)]; D.cursor = "B3"; D.abas[0].cel.C3 = P.ptParaEn(ruim); return pede(D, S, bar(r, S, [poe(k), poe(k - 1), poe(m + 1)], Object.assign({ troca: Object.assign({ F: ruim }, T) }, T5))); }
      const D = d(), S = [VER, poe(boa)]; D.lerF = true; return pede(D, S, bar(r, S, [poe("=SE(B3>=" + k + ";" + b + ";" + a + ")"), "Ctrl+N"], Object.assign({ troca: T }, { cols: 4, linhas: 6 })));
    },
    testeX(r, f) {
      const X = um(r, PAD(r)), L = mistura(r, [X.ok, X.sobra, X.torto]), d = coluna(r, [X.n, "CERTO?"], L.map((t) => [t, ""]), { B: 1.4, C: 1.4 }), T = { Q: X.q, N: X.n }, solto = X.p.replace(/[\^$]/g, "");
      if (f.forma === "escolha") { const S = [poe(RX("REGEXTEST", "B3", f.solto ? solto : X.p)), ALCA]; if (f.solto) return veja(d, S, mistura(r, ["Dois", "Só um", "Nenhum"]), "Dois", Object.assign({ fica: ["C" + (3 + L.indexOf(X.sobra)), true], troca: T }, T5)); return veja(d, S, L, X.ok, Object.assign({ fica: ["C" + (3 + L.indexOf(X.ok)), true], troca: T }, T5)); }
      return escreve(r, d, RX("REGEXTEST", "B3", X.p), [RX("REGEXTEST", "B3", solto), RX("REGEXTEST", "B3", X.curto)], { alca: 1, x: Object.assign({ troca: T }, T5) });
    },
    tiraX(r, f) {
      const num = () => ent(r, 1001, 9899), W = { B: 2.4, C: 1.2, D: .3 }, FR = ["Pedido PED-# chegou", "Cliente quer PED-#", "PED-# com defeito", "Trocar PED-# hoje"], G = um(r, [["CÓDIGO", "PED-\\d+", ["PED-\\d", "\\d+"], (t) => t], ["NÚMERO", "\\d+", ["\\d", "\\D+"], (t) => t], ["E-MAIL", "[\\w.]+@[\\w.]+", ["\\w+@\\w+", "@[\\w.]+"], 0]]), EM = nomes(r, 3, GENTE).map((g) => um(r, ["Escreva a ", "E-mail: ", "Falar com "]) + g.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") + "." + um(r, ["lima", "reis", "cruz"]) + "@" + um(r, ["sol.com", "lua.org"]));
      if (f.forma === "escolha") { const a = ent(r, 12, 98), b = ent(r, 101, 989), d = coluna(r, ["RECADO", "TIREI"], [[um(r, ["Sala " + a + ", ramal " + b, "Box " + a + " até " + b, "Lote " + a + " com " + b]), ""]], W); return quanto(r, d, RX("REGEXEXTRACT", "B3", "\\d+"), [String(b), a + " " + b], { cols: 4, linhas: 6 }); }
      if (f.falta) { const L = mistura(r, FR).slice(0, 2).map((t) => [t.replace("#", num()), ""]); L.push([um(r, ["Ligar amanhã cedo", "Sem número na nota"]), ""]); const g = RX("REGEXEXTRACT", "B3", "PED-\\d+"); return escreve(r, coluna(r, ["RECADO", "CÓDIGO"], L, W), "=SENÃODISP(" + g.slice(1) + ';"sem código")', [g, '=SENÃODISP(B3;"sem código")'], { alca: 1, x: { cols: 4, linhas: 7 } }); }
      const L = G[3] ? mistura(r, FR).slice(0, 3).map((t) => [t.replace("#", num()), ""]) : EM.map((t) => [t, ""]); return escreve(r, coluna(r, ["RECADO", G[0]], L, G[3] ? W : { B: 2.2, C: 1.6, D: .2 }), RX("REGEXEXTRACT", "B3", G[1]), G[2].map((p) => RX("REGEXEXTRACT", "B3", p)), { alca: 1, x: { cols: 4, linhas: 7, troca: { N: { "CÓDIGO": "o código, como PED-1042", "NÚMERO": "o número inteiro", "E-MAIL": "o e-mail inteiro" }[G[0]] } } });
    },
    trocaX(r, f) {
      const tel = () => "(1" + ent(r, 1, 9) + ") " + ent(r, 2001, 4999) + "-" + ent(r, 1001, 9999), W = { B: 1.7, C: 1.6 }, F = (p, x) => RX("REGEXREPLACE", "B3", p, x);
      if (f.forma === "escolha") { const a = ent(r, 12, 98), l = um(r, ["AB", "KM", "RT"]), t = l + "-" + a, mi = r() < .5, d = coluna(r, ["TEXTO", "FICOU"], [[t, ""]], W); return quanto(r, d, mi ? F("\\d", '""') : F("\\D", '""'), [String(a), l + "-", l], Object.assign({ troca: { P: mi ? "\\d" : "\\D" } }, T5)); }
      if (f.espaco) { const N = nomes(r, 3, GENTE), L = N.map((n) => [n + " ".repeat(ent(r, 2, 4)) + um(r, ["Lima", "Reis", "Cruz", "Dias"]), ""]); return escreve(r, coluna(r, ["NOME", "LIMPO"], L, W), F(" +", '" "'), [F(" +", '""'), '=SUBSTITUIR(B3;" ";"")'], { alca: 1, x: T5 }); }
      if (f.esconde) return escreve(r, coluna(r, ["TELEFONE", "ESCONDIDO"], [0, 0, 0].map(() => [tel(), ""]), W), F("\\d", '"*"'), [F("\\D", '"*"'), F("\\d+", '"*"')], { alca: 1, x: T5 });
      return escreve(r, coluna(r, ["TELEFONE", "SÓ NÚMEROS"], [0, 0, 0].map(() => [tel(), ""]), W), F("\\D", '""'), [F("\\d", '""'), '=SUBSTITUIR(B3;"-";"")'], { alca: 1, x: T5 });
    },
    agrupaI(r, f) {
      const X = um(r, [["LOJA", ["Sul", "Norte", "Leste"]], ["TURMA", ["1A", "1B", "1C"]], ["SETOR", ["Copa", "Solda", "Horta"]]]), G = nomes(r, 2, X[1]).sort(), Q = mistura(r, [G[0], G[0], G[1], G[1]]), V = sob(r, 4, 5, 40), txt = f.conta, OB = ["luz", "porta", "pia", "mesa", "piso"], base = () => { const d = folhaL(r, [X[0], txt ? "PROBLEMA" : "R$"], Q.map((q, i) => [q, txt ? um(r, OB) : V[i]]), "E3", { B: 1, C: txt ? 1.3 : .8, D: .25, E: 1, F: 1 }), A = d.abas[0]; A.cel.E2 = X[0]; A.tom.E2 = A.tom.F2 = "cab"; A.cel.F2 = f.media ? "MÉDIA" : txt ? "QUANTOS" : "SOMA"; A.tom.E3 = "destino"; return d; }, A = (a, b, c) => "=AGRUPARPOR(" + a + ";" + b + ";" + c + ")", B = "B3:B6", C = "C3:C6";
      if (f.forma === "escolha") { if (f.trava) { const d = base(); d.abas[0].cel.E4 = "obs"; d.abas[0].tom.E4 = "cheia"; return quanto(r, d, A(B, C, "SOMA"), [G[0], 0], T6); } const d = base(), i = ent(r, 0, 3), n = 50 + ent(r, 1, 9) * 10, t = V.reduce((x, y) => x + y, 0); d.abas[0].cel.E3 = P.ptParaEn(A(B, C, "SOMA")); delete d.abas[0].tom.E3; d.cursor = "C" + (3 + i); return quanto(r, d, poe(n), [t, t + n], Object.assign({ em: "F5", troca: { V: V[i], N: n, T: t } }, T6)); }
      const fn = txt ? "CONT.VALORES" : f.media ? "MÉDIA" : "SOMA", d = base(), q = poe(A(B, C, fn)), ou = txt ? [poe(A(B, C, "CONT.NÚM")), poe(A(C, B, fn)), poe("=ÚNICO(B3:B6)")] : [poe(A(C, B, fn)), poe(A(B, C, f.media ? "SOMA" : "MÉDIA")), poe("=ÚNICO(B3:B6)")]; return pede(d, [q], bar(r, [q], ou, T6));
    },
    caixaI(r, f) {
      const VF = "VERDADEIRO";
      if (f.forma === "escolha") { if (f.apaga) { const d = caixas(r, [true, true, false]); return veja(d, ["Delete"], mistura(r, ["Fica, mas desmarcada", "A caixa some", "Continua marcada"]), "Fica, mas desmarcada", Object.assign({ fica: ["C3", false] }, T5)); } const on = r() < .5, d = caixas(r, [on, false, true]); return veja(d, ["Space"], mistura(r, [VF, "FALSO", "X"]), on ? "FALSO" : VF, Object.assign({ fica: ["C3", !on], troca: { A: on ? "marcada" : "desmarcada" } }, T5)); }
      if (f.conta) { const n = ent(r, 1, 2), d = caixas(r, mistura(r, [true, n > 1, false]), "FEITAS", { cursor: "E3" }), S = [poe("=CONT.SE(C3:C5;" + VF + ")")]; return pede(d, S, bar(r, S, [poe('=CONT.SE(C3:C5;"X")'), poe("=CONT.VALORES(C3:C5)"), poe("=CONT.SE(C3:C5;FALSO)+3")], T5)); }
      if (f.soma) { const N = nomes(r, 3, FEIRA), V = sob(r, 3, 5, 60), M = mistura(r, [true, true, false]), cel = { B2: "ITEM", C2: "R$", D2: "LEVAR", F2: "TOTAL" }, tom = { B2: "cab", C2: "cab", D2: "cab", F2: "cab", F3: "destino" }; N.forEach((n, i) => { cel["B" + (3 + i)] = n; cel["C" + (3 + i)] = V[i]; cel["D" + (3 + i)] = M[i]; tom["B" + (3 + i)] = tom["C" + (3 + i)] = "cheia"; }); const d = { abas: [{ nome: "Planilha1", cel, tom, fmt: { "D3:D5": { caixa: true } }, largas: { A: .25, D: 1, E: .25 } }], cursor: "F3" }; return uma(r, () => ({ def: d, F: ["=SOMASE(D3:D5;" + VF + ";C3:C5)", "=SOMA(C3:C5)", "=CONT.SE(D3:D5;" + VF + ")", "=SOMASE(D3:D5;FALSO;C3:C5)"] }), T6); }
      const d = caixas(r, null, null, { selecao: "C3:C5" }), i = ent(r, 1, 2), S = [{ caixinha: 1 }, em("C" + (3 + i)), "Space"]; ["C3", "C4", "C5"].forEach((c) => { d.abas[0].tom[c] = "destino"; }); return pede(d, S, bar(r, S, [em("C" + (6 - i))], Object.assign({ troca: { X: d.N[i] } }, T5)));
    },
    scriptI(r, f) {
      const EF = [["negrito", ".Font.Bold = True"], ["fundo amarelo", ".Interior.Color = vbYellow"], ["itálico", ".Font.Italic = True"], ["fundo verde", ".Interior.Color = vbGreen"]], C = um(r, [["ITEM", "R$"], ["NOME", "NOTA"], ["DIA", "HORA"]]), ab = (n) => ({ nome: n, cel: { B2: C[0], C2: C[1], B3: um(r, C[0] === "ITEM" ? FEIRA : C[0] === "DIA" ? ["Seg", "Ter", "Qua"] : GENTE), C3: C[0] === "DIA" ? ent(r, 8, 18) + "h" : ent(r, 2, 10) }, tom: { B2: "cab", C2: "cab", B3: "cheia", C3: "cheia" }, largas: { A: .3 } }), [d1, d2] = um(r, [["HOJE", "ONTEM"], ["SALA 1", "SALA 2"], ["CARRO 1", "CARRO 2"]]), PO = { cols: 5, linhas: 5 };
      if (f.forma === "escolha") { if (f.arquivo) return veja({ abas: [ab(d1)], cursor: "B2", macros: [script("Titulo", [EF[0][1]])] }, [{ arq: "xlsx" }], mistura(r, ["Continua na minha conta", "Some do arquivo", "Vira uma macro"]), "Continua na minha conta", Object.assign({ fica: ["B2", C[0]] }, PO)); const E = mistura(r, EF); while (/fundo/.test(E[0][0]) && /fundo/.test(E[1][0])) E.push(E.splice(1, 1)[0]); return veja({ abas: [ab(d1)], cursor: "B2", macros: [script("Titulo", [E[0][1]])] }, [{ executa: "Titulo" }], mistura(r, E.slice(0, 3).map((e) => e[0][0].toUpperCase() + e[0].slice(1))), E[0][0][0].toUpperCase() + E[0][0].slice(1), Object.assign({ fica: ["B2", C[0]] }, PO)); }
      if (f.outra) { const S = [{ vaiAba: d2 }, { executa: "Titulo" }]; return pede({ abas: [ab(d1), ab(d2)], cursor: "B2", macros: [script("Titulo", [EF[0][1]])] }, S, bar(r, S, [{ op: "copiaAba" }, "Ctrl+N"], Object.assign({ troca: { A: d2 } }, PO))); }
      if (f.qual) { const E = mistura(r, EF).slice(0, 2), i = ent(r, 0, 1), S = [{ executa: "Um" }, { executa: "Dois" }]; return pede({ abas: [ab(d1)], cursor: "B2", macros: [script("Um", [E[0][1]]), script("Dois", [E[1][1]])] }, [S[i]], bar(r, S, ["Ctrl+N", "Ctrl+I"], Object.assign({ troca: { Q: E[i][0] } }, PO))); }
      const S = [{ gravaS: "Titulo" }, "Ctrl+N", { para: 1, nome: "Parar" }]; return pede({ abas: [ab(d1)], cursor: "B2", selecao: "B2:C2" }, S, bar(r, S, [{ grava: { nome: "Titulo" }, nome: "Gravar Macro (VBA)" }], PO));
    }
  });

  CA1.BLOCOS.push({
    id: "E26", encontro: 26, nome: "A IA ajuda, você confere", titulo: "Torre do Oráculo",
    comandos: {
      traduzI: { nome: "A fórmula da IA, em português", licao: "e26-traduzir", teclas: "IF → SE   , → ;", golpe: ["Tradução", "corte", "SE"], bicho: "trocaletra", vilao: "Trocaletra Estrangeiro", outros: [["bruxa", "Bruxa das Vírgulas"]],
        faz: "Passa a resposta da IA para o seu Excel.", onde: "Toda fórmula que vem da IA em inglês.", dica: "São três trocas: o nome, a vírgula e o ponto.", porque: "Nome em português. A vírgula entre as partes vira ponto e vírgula, e o ponto decimal vira vírgula." },
      analisaI: { nome: "Analisar Dados", licao: "e26-analisar", teclas: "Página Inicial › Analisar Dados", golpe: ["Lente", "raio", "Analisar"], bicho: "fantasma", vilao: "Fantasma do Palpite", outros: [["trocaletra", "Trocaletra do Resumo"]],
        faz: "A IA do Excel sugere resumos prontos.", onde: "Quando você não sabe por onde começar.", dica: "O cursor está dentro dos dados? E a conta bate?", porque: "Ela olha a tabela em volta do cursor. Antes de usar o número, confira com uma conta sua." },
      fronteiraI: { nome: "Testar bem no limite", licao: "e26-fronteira", teclas: "49,99   50   50,01", golpe: ["Marco", "corte", "no limite"], bicho: "guarda", vilao: "Guarda da Fronteira", outros: [["fantasma", "Fantasma do Quase"]],
        faz: "Acha o valor que derruba a fórmula.", onde: "Desconto, idade, peso, nota de corte.", dica: "Leia o número da regra. Ele entra ou fica de fora?", porque: "O erro mora no limite: > no lugar de >=. Longe dele, a fórmula errada acerta." },
      vazioI: { nome: "Vazio, zero e negativo", licao: "e26-vazio-zero", teclas: "Delete   0   -1", golpe: ["Abismo", "raio", "C3>0"], bicho: "oca", vilao: "Boca Oca do Zero", outros: [["guarda", "Guarda do Vazio"]],
        faz: "Testa os valores que ninguém lembra.", onde: "Antes de entregar qualquer divisão.", dica: "Vazio e zero são a mesma coisa para esta fórmula?", porque: "Dividir por zero dá #DIV/0!. C3>0 cobre o vazio, o zero e o negativo. SEERRO esconde até o erro que você precisava ver." },
      segundaI: { nome: "Fazer de outro jeito e comparar", licao: "e26-segunda", teclas: "=SOMARPRODUTO(--(…<>…))", golpe: ["Espelho", "chuva", "<>"], bicho: "repeteco", vilao: "Repeteco do Espelho", outros: [["oca", "Boca Oca das Somas"]],
        faz: "Conta quantas linhas discordam.", onde: "Trezentas linhas calculadas pela IA.", dica: "Compare linha por linha, e não os totais.", porque: "A sua conta precisa de outro caminho, sem copiar o dela. Somas iguais podem esconder dois erros que se anulam." },
      lerI: { nome: "Ler a fórmula por dentro", licao: "e26-ler", teclas: "Ctrl + '", golpe: ["Lanterna", "raio", "Ctrl + '"], bicho: "bruxa", vilao: "Bruxa do Número Estranho", outros: [["repeteco", "Repeteco Escondido"]],
        faz: "Mostra as fórmulas no lugar dos números.", onde: "Quando ela passa em todos os testes.", dica: "Todo número da fórmula está na regra?", porque: "Um número que ninguém pediu é uma exceção escondida. E um valor digitado no meio das fórmulas não muda mais." },
      testeX: { nome: "Está no formato?", licao: "e26-regextest", teclas: "=REGEXTEST(", golpe: ["Molde", "corte", "REGEXTEST"], bicho: "centolinha", vilao: "Centolinha dos Códigos", outros: [["bruxa", "Bruxa da Sobra"]],
        faz: "Diz se o texto segue o desenho.", onde: "CEP, placa, código de pedido.", dica: "Conte as peças, uma por uma. Sobrou ou faltou alguma?", porque: "\\d é um algarismo, e {4} são quatro. ^ marca o começo e $ marca o fim: sem eles, a sobra passa." },
      tiraX: { nome: "Tirar o pedaço da frase", licao: "e26-regexextract", teclas: "=REGEXEXTRACT(", golpe: ["Pinça", "corte", "REGEXEXTRACT"], bicho: "risquinho", vilao: "Risquinho no Meio da Frase", outros: [["centolinha", "Centolinha do Recado"]],
        faz: "Acha o pedaço, esteja onde estiver.", onde: "Código dentro de recado, e-mail em texto.", dica: "Quantos algarismos ele pega: um, ou todos?", porque: "\\d pega um só, e \\d+ pega todos os seguidos. Ela traz o primeiro que achar. Se não houver, dá #N/D." },
      trocaX: { nome: "Limpar por padrão", licao: "e26-regexreplace", teclas: "=REGEXREPLACE(", golpe: ["Esponja", "chuva", "REGEXREPLACE"], bicho: "gosma", vilao: "Gosma dos Parênteses", outros: [["risquinho", "Risquinho dos Espaços"]],
        faz: "Troca tudo o que segue o desenho.", onde: "Telefone, CPF, espaços a mais.", dica: "d minúsculo ou D maiúsculo? Um é o contrário do outro.", porque: "\\d é algarismo, e \\D é tudo o que não é. Trocar por \"\" apaga." },
      agrupaI: { nome: "Um resumo numa fórmula", licao: "e26-agruparpor", teclas: "=AGRUPARPOR(…;…;SOMA)", golpe: ["Celeiro", "chuva", "AGRUPARPOR"], bicho: "torre", vilao: "Torre do Total Velho", outros: [["gosma", "Gosma dos Grupos"]],
        faz: "Agrupa, resume e se refaz sozinho.", onde: "Total por loja sem apertar Atualizar.", dica: "O que agrupa, o que resume, e a função.", porque: "Primeiro o que agrupa. A função vai sem parênteses. Texto se conta com CONT.VALORES, e não com CONT.NÚM." },
      caixaI: { nome: "Caixas de marcar nas células", licao: "e26-caixinhas", teclas: "Inserir › Caixa de Seleção", golpe: ["Carimbo", "corte", "Espaço"], bicho: "senta", vilao: "Rato da Lista", outros: [["torre", "Torre das Tarefas"]],
        faz: "Marca e desmarca com a barra de espaço.", onde: "Lista de tarefas, presença, conferência.", dica: "A caixa guarda um valor. Qual?", porque: "Marcada é VERDADEIRO, e desmarcada é FALSO. É isso que CONT.SE e SOMASE procuram." },
      scriptI: { nome: "Gravar sem VBA", licao: "e26-script", teclas: "Automatizar › Gravar Ações", golpe: ["Gravador", "raio", "Automatizar"], bicho: "ogro", vilao: "Ogro do .xlsm Proibido", outros: [["senta", "Rato da Conta"]],
        faz: "Grava ações que ficam na sua conta.", onde: "Excel da internet, ou .xlsm bloqueado.", dica: "Leia o que vem depois de set.", porque: "O script não mora no arquivo, e sim na sua conta. Por isso ele serve em qualquer planilha sua." }
    },
    situacoes: {
      traduzI: [
        { id: "26a1", tipo: "traduzI", forma: "fazer", cfg: {}, cena: ["Aqui está a resposta da IA. O seu Excel é em português."], pergunta: "Escreva a fórmula do jeito que ele entende." },
        { id: "26a2", tipo: "traduzI", forma: "escolha", cfg: {}, cena: ["A IA usou {E}."], pergunta: "Que função é essa no Excel em português?" },
        { id: "26a3", tipo: "traduzI", forma: "escolha", cfg: { cola: 1 }, cena: ["Vou colar em E3 a resposta da IA, sem mudar nada."], pergunta: "O que acontece?" },
        { id: "26a4", forma: "situacao", roteiro: "e26-sit-pedir" }
      ],
      analisaI: [
        { id: "26b1", tipo: "analisaI", forma: "fazer", cfg: {}, cena: ["O cursor está numa célula vazia."], pergunta: "Peça uma ideia à IA do Excel e insira a que ela der." },
        { id: "26b2", tipo: "analisaI", forma: "escolha", cfg: {}, cena: ["Some só as linhas de {L}."], pergunta: "O número da IA está certo?" },
        { id: "26b3", tipo: "analisaI", forma: "fazer", cfg: { confere: 1 }, cena: ["A IA deu o total de {L}."], pergunta: "Faça a conta que confere esse número." }
      ],
      fronteiraI: [
        { id: "26c1", tipo: "fronteiraI", forma: "fazer", cfg: {}, cena: ["{Q} A fórmula da IA erra num valor só."], pergunta: "Escreva em {N} o valor que derruba a fórmula." },
        { id: "26c2", tipo: "fronteiraI", forma: "escolha", cfg: {}, cena: ["Em C3 está {F}. Vou escrever {K} em B3."], pergunta: "O que C3 mostra?" },
        { id: "26c3", tipo: "fronteiraI", forma: "fazer", cfg: { conserta: 1 }, cena: ["{Q} Com {K}, a fórmula da IA erra."], pergunta: "Conserte a fórmula." },
        { id: "26c4", forma: "situacao", roteiro: "e26-sit-aprovar" }
      ],
      vazioI: [
        { id: "26d1", tipo: "vazioI", forma: "fazer", cfg: {}, cena: ["A fórmula de D3 cuida de {N} vazio. E dos outros valores?"], pergunta: "Mexa em C3 e faça aparecer um erro." },
        { id: "26d2", tipo: "vazioI", forma: "escolha", cfg: {}, cena: ["A NOTA {O}. Em D3 vai {F}"], pergunta: "O que D3 mostra?" },
        { id: "26d3", tipo: "vazioI", forma: "fazer", cfg: { conserta: 1 }, cena: ["Há um zero e um vazio. Nos dois casos, o resultado tem que ser 0."], pergunta: "Escreva a fórmula e leve até o fim." },
        { id: "26d4", tipo: "vazioI", forma: "escolha", cfg: { esconde: 1 }, cena: ["O preço foi digitado com a palavra junto: {P} reais. Em D3 vai {F}"], pergunta: "O que o TOTAL mostra?" }
      ],
      segundaI: [
        { id: "26e1", tipo: "segundaI", forma: "fazer", cfg: {}, cena: ["De um lado a conta da IA, do outro a sua."], pergunta: "Conte quantas linhas são diferentes." },
        { id: "26e2", tipo: "segundaI", forma: "escolha", cfg: {}, cena: ["Em E3 vai {F}"], pergunta: "Quanto dá?" },
        { id: "26e3", tipo: "segundaI", forma: "fazer", cfg: { minha: 1 }, cena: ["A partir de R$ {K}, 10% de desconto. A IA já fez a dela."], pergunta: "Faça a sua conta, sem olhar a da IA." },
        { id: "26e4", tipo: "segundaI", forma: "escolha", cfg: { anula: 1 }, cena: ["Em E3 está {F}, e deu 0."], pergunta: "As duas colunas batem?" }
      ],
      lerI: [
        { id: "26f1", tipo: "lerI", forma: "fazer", cfg: {}, cena: ["{Q}"], pergunta: "Veja a fórmula por dentro e deixe só o que está na regra." },
        { id: "26f2", tipo: "lerI", forma: "escolha", cfg: {}, cena: ["{Q} Aqui dentro está a fórmula da IA."], pergunta: "Que número não está na regra?" },
        { id: "26f3", tipo: "lerI", forma: "fazer", cfg: { prova: 1 }, cena: ["{Q} A fórmula da IA é {F}"], pergunta: "Escreva em B3 um valor que prove o erro." },
        { id: "26f4", tipo: "lerI", forma: "fazer", cfg: { digitado: 1 }, cena: ["Tem menos de 5, tem que comprar. Uma das respostas foi digitada, e está errada."], pergunta: "Ache essa célula e traga a fórmula de cima." }
      ],
      testeX: [
        { id: "26g1", tipo: "testeX", forma: "fazer", cfg: {}, cena: ["{N}: {Q}. Nada pode sobrar."], pergunta: "Escreva o teste e leve até o fim." },
        { id: "26g2", tipo: "testeX", forma: "escolha", cfg: {}, cena: ["O teste é {F}"], pergunta: "Qual destes passa no teste?" },
        { id: "26g3", tipo: "testeX", forma: "escolha", cfg: { solto: 1 }, cena: ["Era para ter {Q}, mas o teste ficou {F}"], pergunta: "Quantos dão VERDADEIRO?" },
        { id: "26g4", forma: "situacao", roteiro: "e26-sit-cadastro" }
      ],
      tiraX: [
        { id: "26h1", tipo: "tiraX", forma: "fazer", cfg: {}, cena: ["Está no meio da frase, cada hora num lugar."], pergunta: "Tire só {N}." },
        { id: "26h2", tipo: "tiraX", forma: "escolha", cfg: {}, cena: ["Em C3 vai {F}. A frase tem dois números."], pergunta: "O que ela traz?" },
        { id: "26h3", tipo: "tiraX", forma: "fazer", cfg: { falta: 1 }, cena: ["Um dos recados não tem código."], pergunta: "Tire o código e, quando não houver, avise." }
      ],
      trocaX: [
        { id: "26i1", tipo: "trocaX", forma: "fazer", cfg: {}, cena: ["O sistema novo só aceita algarismos."], pergunta: "Limpe a coluna inteira." },
        { id: "26i2", tipo: "trocaX", forma: "escolha", cfg: {}, cena: ["Em C3 vai {F}"], pergunta: "O que sobra?" },
        { id: "26i3", tipo: "trocaX", forma: "fazer", cfg: { espaco: 1 }, cena: ["Há espaços demais entre o nome e o sobrenome."], pergunta: "Deixe um espaço só." },
        { id: "26i4", tipo: "trocaX", forma: "fazer", cfg: { esconde: 1 }, cena: ["A lista vai para o mural, e ninguém pode ler os números."], pergunta: "Ponha um * no lugar de cada algarismo." }
      ],
      agrupaI: [
        { id: "26j1", tipo: "agrupaI", forma: "fazer", cfg: {}, cena: ["O resumo tem que se refazer sozinho."], pergunta: "Mostre a soma de cada grupo, numa fórmula." },
        { id: "26j2", tipo: "agrupaI", forma: "escolha", cfg: {}, cena: ["O total é {T}. Vou trocar o {V} por {N}, sem atualizar nada."], pergunta: "Quanto o Total mostra?" },
        { id: "26j3", tipo: "agrupaI", forma: "fazer", cfg: { conta: 1 }, cena: ["PROBLEMA é texto. Cada linha é um chamado."], pergunta: "Conte os chamados de cada grupo." },
        { id: "26j4", tipo: "agrupaI", forma: "fazer", cfg: { media: 1 }, cena: ["Aqui interessa a média, e não a soma."], pergunta: "Mostre a média de cada grupo, numa fórmula." },
        { id: "26j5", tipo: "agrupaI", forma: "escolha", cfg: { trava: 1 }, cena: ["Em E3 vai {F}, mas há uma palavra em E4."], pergunta: "O que E3 mostra?" },
        { id: "26j6", forma: "situacao", roteiro: "e26-sit-sozinho" }
      ],
      caixaI: [
        { id: "26k1", tipo: "caixaI", forma: "fazer", cfg: {}, cena: ["C3 a C5 já estão selecionadas. Só {X} está pronto."], pergunta: "Ponha as caixas e marque a certa." },
        { id: "26k2", tipo: "caixaI", forma: "escolha", cfg: {}, cena: ["A caixa de C3 está {A}. Vou apertar Espaço."], pergunta: "Que valor a célula guarda agora?" },
        { id: "26k3", tipo: "caixaI", forma: "fazer", cfg: { conta: 1 }, cena: ["Cada caixa marcada é uma tarefa feita."], pergunta: "Conte as tarefas feitas." },
        { id: "26k4", tipo: "caixaI", forma: "fazer", cfg: { soma: 1 }, cena: ["Só vai na mala o que está marcado em LEVAR."], pergunta: "Some o R$ do que vai." },
        { id: "26k5", tipo: "caixaI", forma: "escolha", cfg: { apaga: 1 }, cena: ["A caixa de C3 está marcada. Vou apertar Delete uma vez."], pergunta: "O que acontece com ela?" }
      ],
      scriptI: [
        { id: "26l1", tipo: "scriptI", forma: "fazer", cfg: {}, cena: ["O Excel é o da internet: ali não há VBA."], pergunta: "Grave o negrito do cabeçalho." },
        { id: "26l2", tipo: "scriptI", forma: "escolha", cfg: {}, cena: ["Vou apertar Executar."], pergunta: "Como o cabeçalho fica?" },
        { id: "26l3", tipo: "scriptI", forma: "fazer", cfg: { outra: 1 }, cena: ["O script já está na sua conta."], pergunta: "Use na aba {A}." },
        { id: "26l4", tipo: "scriptI", forma: "escolha", cfg: { arquivo: 1 }, cena: ["Vou salvar como .xlsx, que não guarda macro."], pergunta: "O que acontece com o script?" },
        { id: "26l5", tipo: "scriptI", forma: "fazer", cfg: { qual: 1 }, cena: ["Há dois scripts. Leia o que cada um faz."], pergunta: "Ponha {Q} no cabeçalho." }
      ]
    },
    fases: [
      { nome: "Porta do Oráculo", parte: "Trazer a resposta", reg: 0, lugar: 5, novos: ["traduzI", "analisaI"], bichos: ["trocaletra", "fantasma", "bruxa"], lutas: [["traduzI", "26a2", 0], ["traduzI", "26a1", 1], ["analisaI", "26b2", 0], ["analisaI", "26b1", 1], ["traduzI", "26a3", 1], ["seM", "*", 2], ["analisaI", "26b3", 1]], chefe: { nome: "Trocaletra Estrangeiro", bicho: "trocaletra", rodadas: [["traduzI", "26a4"], ["traduzI", "26a1"], ["analisaI", "*"]] } },
      { nome: "Beira do Limite", parte: "Tentar derrubar", reg: 0, lugar: 9, novos: ["fronteiraI", "vazioI"], bichos: ["guarda", "oca", "fantasma"], lutas: [["fronteiraI", "26c2", 0], ["fronteiraI", "26c1", 1], ["vazioI", "26d2", 0], ["vazioI", "26d1", 1], ["traduzI", "*", 2], ["editarM", "*", 2], ["vazioI", "26d4", 1]], chefe: { nome: "Guarda da Fronteira", bicho: "guarda", rodadas: [["fronteiraI", "26c3"], ["vazioI", "26d3"], ["fronteiraI", "26c4"]] } },
      { nome: "Sala dos Espelhos", parte: "Tentar derrubar", reg: 1, lugar: 3, novos: ["segundaI", "lerI"], bichos: ["repeteco", "bruxa", "oca"], lutas: [["segundaI", "26e2", 0], ["segundaI", "26e1", 1], ["lerI", "26f2", 0], ["lerI", "26f1", 1], ["fronteiraI", "*", 2], ["ultimaM", "*", 2], ["segundaI", "26e4", 1]], chefe: { nome: "Bruxa do Número Estranho", bicho: "bruxa", rodadas: [["segundaI", "26e3"], ["lerI", "26f3"], ["lerI", "26f4"]] } },
      { nome: "Crivo das Letras", parte: "O desenho do texto", reg: 1, lugar: 7, novos: ["testeX", "tiraX"], bichos: ["centolinha", "risquinho", "bruxa"], lutas: [["testeX", "26g2", 0], ["testeX", "26g1", 1], ["tiraX", "26h2", 0], ["tiraX", "26h1", 1], ["testeX", "26g3", 1], ["vazioI", "*", 2], ["cadaM", "*", 2]], chefe: { nome: "Centolinha dos Códigos", bicho: "centolinha", rodadas: [["testeX", "26g4"], ["tiraX", "26h3"], ["testeX", "26g1"]] } },
      { nome: "Tanque da Limpeza", parte: "Resumir e repetir", reg: 2, lugar: 4, novos: ["trocaX", "agrupaI"], bichos: ["gosma", "torre", "risquinho"], lutas: [["trocaX", "26i2", 0], ["trocaX", "26i1", 1], ["agrupaI", "26j2", 0], ["agrupaI", "26j1", 1], ["trocaX", "26i4", 1], ["segundaI", "*", 2], ["agrupaI", "26j5", 1]], chefe: { nome: "Torre do Total Velho", bicho: "torre", rodadas: [["trocaX", "26i3"], ["agrupaI", "26j3"], ["agrupaI", "26j4"], ["agrupaI", "26j6"]] } },
      { nome: "Mural das Tarefas", parte: "Resumir e repetir", reg: 2, lugar: 6, novos: ["caixaI", "scriptI"], bichos: ["senta", "ogro", "torre"], lutas: [["caixaI", "26k2", 0], ["caixaI", "26k1", 1], ["scriptI", "26l2", 0], ["scriptI", "26l1", 1], ["caixaI", "26k5", 1], ["tiraX", "*", 2], ["scriptI", "26l4", 1]], chefe: { nome: "Ogro do .xlsm Proibido", bicho: "ogro", rodadas: [["caixaI", "26k3"], ["scriptI", "26l3"], ["caixaI", "26k4"], ["scriptI", "26l5"]] } },
      { nome: "O Grande Oráculo", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["trocaletra", "guarda", "gosma", "ogro"], semNome: true, lutas: [["traduzI", "*", 2], ["fronteiraI", "*", 2], ["paraM", "*", 2], ["trocaX", "*", 2], ["lerI", "*", 2]], chefe: { nome: "Senhor das Respostas Prontas", bicho: "senhor", rodadas: [["vazioI", "*"], ["segundaI", "*"], ["testeX", "*"], ["agrupaI", "*"], ["scriptI", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
