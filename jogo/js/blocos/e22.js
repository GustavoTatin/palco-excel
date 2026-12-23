/* Bloco 22 · E22 O dinheiro no tempo. O aluno não calcula juro de cabeça: lê a ficha, põe cada dado no lugar e estranha a resposta quando ela não faz sentido. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco;
  const { ent, um, mistura, nomes, pede, veja, GENTE, poe, registra, escreve, quanto, calcula, acha, marca } = CA1.KIT;
  const RS = '"R$" #,##0.00', PC = "0.0%", PC2 = "0.00%", CINCO = { cols: 5, linhas: 7 }, G = (n, ...a) => "=" + n + "(" + a.join(";") + ")", fo = (v, nf) => typeof v === "number" ? P.formata(v, nf) : String(v), sob = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return [...S]; };
  /* ficha: rótulo em B, dado em C a partir da linha 2; as respostas ficam em E3 e E5, com título em cima */
  const ficha = (L, R, nfR) => { const cel = {}, tom = {}, nf = {}; L.forEach(([t, v, f], i) => { const l = 2 + i; cel["B" + l] = t; cel["C" + l] = v; tom["B" + l] = "cab"; tom["C" + l] = "cheia"; if (f) nf["C" + l] = f; }); R.forEach((t, i) => { cel["E" + (2 + 2 * i)] = t; tom["E" + (2 + 2 * i)] = "cab"; tom["E" + (3 + 2 * i)] = "destino"; nf["E" + (3 + 2 * i)] = lst(nfR)[i] || lst(nfR)[0]; }); return { abas: [{ nome: "Planilha1", cel, tom, nf, largas: { A: .3, B: 1.35, C: 1.25, D: .3, E: 1.5 } }], cursor: "E3", lerF: true }; }, lst = (x) => [].concat(x);
  const uma = (r, gera, x) => { const u = acha(gera); return escreve(r, u.def, u.F[0], u.F.slice(1), { x: Object.assign(u.troca ? { troca: u.troca } : {}, CINCO, x) }); };
  /* "quanto aparece?": tudo escrito como a célula escreve */
  const qual = (r, gera, x) => { const u = acha(gera), id = u.def.cursor, nf = u.def.abas[0].nf[id], V = u.F.map((f) => fo(calcula(u.def, f, id), nf)); if (new Set(V).size < 3) throw Error("textos iguais"); const n = V[0]; return veja(u.def, [poe(u.F[0])], mistura(r, V.slice(0, 3)), n, Object.assign(/^#/.test(n) ? { fica: [id, n] } : { ve: [id, n] }, { troca: u.troca || {} }, CINCO, x)); };
  /* "mais ou menos que…?": a fórmula fica na tela e a conta de cabeça é a isca */
  const lado = (r, def, f, meta, txt, x) => { const v = calcula(def, f), nf = def.abas[0].nf[def.cursor], T = fo(meta, nf), O = ["Mais que " + T, "Exatamente " + T, "Menos que " + T], c = Math.abs(v - meta) < 1e-6 ? O[1] : v > meta ? O[0] : O[2]; return veja(def, [poe(f)], O, c, Object.assign({ ve: [def.cursor, fo(v, nf)] }, CINCO, x)); };
  const COISAS = ["Celular", "Moto", "Geladeira", "TV", "Forno", "Bicicleta"], taxa = (r) => um(r, [.01, .015, .02, .025, .03]), valor = (r) => ent(r, 6, 60) * 100, TX = "TAXA MÊS", TA = "TAXA ANO";

  registra({
    pgtoF(r, f) {
      const c = um(r, COISAS), V = valor(r), t = taxa(r), n = um(r, [10, 12, 18, 24]), d = (R) => ficha([["VALOR", V, RS], [TX, t, PC], ["PARCELAS", n]], R || ["PARCELA"], RS), T = { X: c, N: n };
      if (f.ordem) return uma(r, () => { const L = mistura(r, [["VALOR", V, RS], [TX, t, PC], ["PARCELAS", n]]), id = (k) => "C" + (2 + L.findIndex((l) => l[0] === k)), [v, x, p] = [id("VALOR"), id(TX), id("PARCELAS")]; return { def: ficha(L, ["PARCELA"], RS), F: [G("PGTO", x, p, "-" + v), G("PGTO", v, x, "-" + p), G("PGTO", p, x, "-" + v), G("PGTO", x, p, v)], troca: T }; });
      if (f.forma === "escolha") return f.mais ? lado(r, d(), "=PGTO(C3;C4;-C2)", V / n, 0, { troca: Object.assign(T, { V: fo(V, RS) }) }) : qual(r, () => ({ def: d(), F: ["=PGTO(C3;C4;C2)", "=PGTO(C3;C4;-C2)", "=C2/C4"], troca: T }));
      if (f.dois) { const a = poe("=PGTO(C3;C4;-C2)", "E3"), b = poe("=E3*C4", "E5"); return pede(d(["PARCELA", "TOTAL"]), [a, b], Object.assign({ baralho: mistura(r, [a, b, poe("=PGTO(C4;C3;-C2)", "E3"), poe("=C2*C4", "E5")]), troca: T }, CINCO)); }
      return uma(r, () => ({ def: d(), F: ["=PGTO(C3;C4;-C2)", "=PGTO(C4;C3;-C2)", "=PGTO(C3;C4;C2)", "=C2/C4"], troca: T }));
    },
    unidadeF(r, f) {
      const V = ent(r, 10, 90) * 1000, ta = um(r, [.12, .18, .24, .09]), a = ent(r, 2, 6), P4 = (x, p) => "=PGTO(C3" + x + ";C4" + p + ";-C2)";
      if (f.forma === "escolha") return f.taxa ? qual(r, () => ({ def: ficha([["VALOR", V, RS], [TA, ta, PC], ["ANOS", a]], ["AO MÊS"], PC2), F: ["=C3/12", "=C3", "=C3*12"], troca: { T: fo(ta, "0%") } })) : quanto(r, ficha([["VALOR", V, RS], [TA, ta, PC], ["ANOS", a]], ["PARCELAS"], "General"), "=C4*12", [a, 12], Object.assign({ troca: { A: a } }, CINCO));
      const L = [["VALOR", V, RS], [f.mes ? TX : TA, f.mes ? um(r, [.01, .015, .02]) : ta, PC], [f.meses ? "PARCELAS" : "ANOS", f.meses ? um(r, [10, 18, 24, 36]) : a]], x = f.mes ? "" : "/12", p = f.meses ? "" : "*12", todas = [P4("/12", "*12"), P4("/12", ""), P4("", "*12"), P4("", "")], F0 = P4(x, p); return uma(r, () => ({ def: ficha(L, ["POR MÊS"], RS), F: [F0].concat(todas.filter((z) => z !== F0)) }));
    },
    partesF(r, f) {
      const V = ent(r, 6, 40) * 100, t = taxa(r), n = um(r, [10, 12, 24]), d = (R) => ficha([["VALOR", V, RS], [TX, t, PC], ["PARCELAS", n]], R, RS), I = (k) => "=IPGTO(C3;" + k + ";C4;-C2)";
      if (f.forma === "escolha") { if (f.fora) return qual(r, () => ({ def: d(["JURO"]), F: [I(n + 1), I(1), I("C4")], troca: { K: n + 1, N: n } })); if (f.cai) { const def = d(["JURO"]), v = calcula(def, I("C4")), O = ["Menos que o da 1ª", "O mesmo da 1ª", "Mais que o da 1ª"]; return veja(def, [poe(I("C4"))], O, O[0], Object.assign({ ve: ["E3", fo(v, RS)], troca: { A: fo(calcula(def, I(1)), RS) } }, CINCO)); } return qual(r, () => ({ def: d(["JURO"]), F: [I(1), "=PGTO(C3;C4;-C2)", I("C4")], troca: { T: fo(t, PC), V: fo(V, RS) } })); }
      if (f.fim) return uma(r, () => ({ def: d(["JURO"]), F: [I("C4"), I(1), "=PPGTO(C3;C4;C4;-C2)", "=PGTO(C3;C4;-C2)"], troca: { N: n } }));
      const a = poe(I(1), "E3"), b = poe("=PPGTO(C3;1;C4;-C2)", "E5"); return pede(d(["JURO", "ABATE"]), [a, b], Object.assign({ baralho: mistura(r, [a, b, poe("=IPGTO(C3;C4;1;-C2)", "E3"), poe("=PGTO(C3;C4;-C2)", "E5")]) }, CINCO));
    },
    vpF(r, f) {
      const p = ent(r, 2, 12) * 50, t = f.ano ? um(r, [.12, .18, .24]) : taxa(r), n = f.ano ? ent(r, 2, 5) : um(r, [12, 18, 24, 36]), d = ficha([["CABE", p, RS], [f.ano ? TA : TX, t, PC], [f.ano ? "ANOS" : "PARCELAS", n]], ["FINANCIA"], RS), T = { P: fo(p, RS), N: n };
      if (f.forma === "escolha") return f.menos ? lado(r, d, "=VP(C3;C4;-C2)", p * n, 0, { troca: T }) : qual(r, () => ({ def: d, F: ["=VP(C3;C4;C2)", "=VP(C3;C4;-C2)", "=C2*C4"] }));
      return uma(r, () => ({ def: d, F: f.ano ? ["=VP(C3/12;C4*12;-C2)", "=VP(C3;C4;-C2)", "=VP(C3/12;C4;-C2)", "=VP(C3;C4*12;-C2)"] : ["=VP(C3;C4;-C2)", "=PGTO(C3;C4;-C2)", "=VP(C3;C4;C2)", "=VP(C4;C3;-C2)"], troca: T }));
    },
    vfF(r, f) {
      const p = ent(r, 2, 10) * 50, t = um(r, [.005, .008, .01]), n = um(r, [12, 24, 36, 60]), ja = ent(r, 5, 40) * 100, L = [["DEPÓSITO", p, RS], [TX, t, PC], ["MESES", n]].concat(f.ja ? [["JÁ TEM", ja, RS]] : []), d = ficha(L, ["NO FIM"], RS), T = { P: fo(p, RS), N: n };
      if (f.forma === "escolha") return f.mais ? lado(r, d, "=VF(C3;C4;-C2)", p * n, 0, { troca: T }) : qual(r, () => ({ def: d, F: ["=VF(C3;C4;C2)", "=VF(C3;C4;-C2)", "=C2*C4"], troca: T }));
      return uma(r, () => ({ def: d, F: f.ja ? ["=VF(C3;C4;-C2;-C5)", "=VF(C3;C4;-C2;C5)", "=VF(C3;C4;-C2)", "=VF(C3;C4;-C2)+C5"] : f.comeco ? ["=VF(C3;C4;-C2;0;1)", "=VF(C3;C4;-C2;1)", "=VF(C3;C4;-C2)", "=VF(C3;C4;-C2;1;0)*2"] : ["=VF(C3;C4;-C2)", "=VP(C3;C4;-C2)", "=PGTO(C3;C4;-C2)", "=VF(C3;C4;C2)"], troca: T }));
    },
    nperF(r, f) {
      const D = ent(r, 20, 90) * 100, t = um(r, [.02, .025, .03]), p = Math.round(D / ent(r, 9, 20) / 10) * 10 + 20, d = (R, q) => ficha([["DÍVIDA", D, RS], ["PAGA", q || p, RS], [TX, t, PC]], R, "0.00"), NP = "NPER(C4;-C3;C2)", CI = "ARREDONDAR.PARA.CIMA";
      if (f.forma === "escolha") { if (f.nunca) { const q = Math.floor(D * t / 10) * 10 - 10; return qual(r, () => ({ def: d(["MESES"], Math.max(10, q)), F: ["=" + NP, "=C2/C3", "=C3/C2"], troca: { J: fo(D * t, RS), Q: fo(Math.max(10, q), RS) } })); } const def = d(["MESES"]), v = calcula(def, "=" + NP); def.abas[0].nf.E3 = "0"; if (v % 1 < .02) return this.nperF(r, f); const c = Math.ceil(v); return veja(def, [poe("=" + CI + "(" + NP + ";0)")], mistura(r, [c, c - 1, c + 1].map(String)), String(c), Object.assign({ ve: ["E3", String(c)], troca: { V: fo(v, "0.00") } }, CINCO)); }
      if (f.aviso) { const ruim = r() < .5, q = ruim ? Math.max(10, Math.floor(D * t / 10) * 10 - 10) : p; return uma(r, () => { const x = d(["MESES"], q); x.abas[0].nf.E3 = "0"; return { def: x, F: ['=SEERRO(' + CI + "(" + NP + ';0);"NUNCA")', '=SEERRO(C2/C3;"NUNCA")', "=" + CI + "(" + NP + ";0)", '=SEERRO("NUNCA";' + NP + ")"].filter((z, i) => ruim || i !== 2).concat(ruim ? [] : ['=SEERRO(NPER(C4;C3;C2);"NUNCA")']) }; }); }
      if (f.dois) { let D2 = d(["CONTA", "MESES"]), v = calcula(D2, "=" + NP); if (v % 1 > .45 || v % 1 < .03) return this.nperF(r, f); D2.abas[0].nf.E5 = "0"; const a = poe("=" + NP, "E3"), b = poe("=" + CI + "(E3;0)", "E5"); return pede(D2, [a, b], Object.assign({ baralho: mistura(r, [a, b, poe("=NPER(C4;C3;C2)", "E3"), poe("=ARRED(E3;0)", "E5")]) }, CINCO)); }
      return uma(r, () => ({ def: d(["MESES"]), F: ["=" + NP, "=NPER(C4;C3;C2)", "=C2/C3", "=NPER(C4;-C2;C3)"] }));
    },
    taxaF(r, f) {
      const c = um(r, COISAS), V = ent(r, 8, 40) * 100, n = um(r, [6, 10, 12]), t = um(r, [.018, .025, .032, .04]), p = f.justo ? V / n : Math.ceil(V * t / (1 - Math.pow(1 + t, -n))), d = ficha([["À VISTA", V, RS], ["PARCELA", p, RS], ["VEZES", n]], ["JURO MÊS"], PC2), T = { X: c, V: fo(V, RS), P: fo(p, RS), N: n };
      if (f.ordem) return uma(r, () => { const L = mistura(r, [["À VISTA", V, RS], ["PARCELA", p, RS], ["VEZES", n]]), id = (k) => "C" + (2 + L.findIndex((l) => l[0] === k)), [v, x, m] = [id("À VISTA"), id("PARCELA"), id("VEZES")]; return { def: ficha(L, ["JURO MÊS"], PC2), F: [G("TAXA", m, "-" + x, v), G("TAXA", m, x, v), "=(" + x + "*" + m + "-" + v + ")/" + v, "=(" + x + "*" + m + "-" + v + ")/" + v + "/" + m], troca: T }; });
      if (f.forma === "escolha") return f.sinal ? qual(r, () => ({ def: d, F: ["=TAXA(C4;C3;C2)", "=TAXA(C4;-C3;C2)", "=(C3*C4-C2)/C2"] })) : f.zero ? qual(r, () => { const v = ent(r, 6, 30) * 100 * 6, x = ficha([["À VISTA", v, RS], ["PARCELA", v / 12, RS], ["VEZES", 12]], ["JURO MÊS"], PC2); return { def: x, F: ["=TAXA(C4;-C3;C2)", "=C3/C2", "=1/C2*C3/C4*2"], troca: { V: fo(v, RS), P: fo(v / 12, RS) } }; }) : lado(r, d, "=TAXA(C4;-C3;C2)", (p * n - V) / V / n, 0, { troca: T });
      return uma(r, () => ({ def: d, F: ["=TAXA(C4;-C3;C2)", "=TAXA(C4;C3;C2)", "=(C3*C4-C2)/C2", "=(C3*C4-C2)/C2/C4"], troca: T }));
    },
    anualF(r, f) {
      const t = um(r, [.02, .03, .05, .08, .1, .12]);
      if (f.divida) return uma(r, () => { const V = ent(r, 2, 20) * 100; return { def: ficha([["DÍVIDA", V, RS], [TX, t, PC]], ["EM 1 ANO"], RS), F: ["=C2*(1+C3)^12", "=C2*(1+C3*12)", "=C2*C3^12", "=C2*(1+C3)*12"], troca: { V: fo(V, RS) } }; });
      const d = ficha([[TX, t, PC]], ["AO ANO"], PC2);
      if (f.forma === "escolha") { if (f.dois) { const x = um(r, [.1, .2, .5]), e = ficha([[TX, x, "0%"]], ["2 MESES"], "0%"); return qual(r, () => ({ def: e, F: ["=(1+C2)^2-1", "=C2*2", "=C2^2"], troca: { T: fo(x, "0%"), D: fo(100 * x, RS) } })); } return lado(r, d, "=(1+C2)^12-1", t * 12, 0, { troca: { T: fo(t, "0%") } }); }
      return uma(r, () => ({ def: d, F: ["=(1+C2)^12-1", "=C2*12", "=(1+C2)*12-1", "=(1+C2)^12"], troca: { T: fo(t, "0%") } }));
    },
    vplF(r, f) {
      const k = f.quatro ? 4 : 3, V = ent(r, 5, 20) * 1000, m = um(r, [.1, .12, .15]), fat = (1 - Math.pow(1 + m, -k)) / m, bom = f.bom === undefined ? r() < .5 : f.bom, base = V / fat * (bom ? 1.12 : .93), R = Array.from({ length: k }, (_, i) => Math.round(base * (1 + (i - (k - 1) / 2) * .1) / 100) * 100), d = fluxo([-V].concat(R), m, "VPL", RS), fim = "C" + (3 + k), F0 = "=VPL(E3;C4:" + fim + ")+C3", T = { M: fo(m, "0%"), V: fo(V, RS) };
      if (f.forma === "escolha") { const v = calcula(d, F0), O = ["Compensa", "Não compensa", "Fica empatado"]; if (f.soma) return qual(r, () => ({ def: d, F: ["=VPL(E3;C4:" + fim + ")", F0, "=SOMA(C3:" + fim + ")"], troca: T })); return veja(d, [poe(F0)], O, v > 0 ? O[0] : O[1], Object.assign({ ve: ["F3", fo(v, RS)], troca: Object.assign(T, { R: fo(v, RS) }) }, { cols: 6, linhas: 8 })); }
      return uma(r, () => ({ def: d, F: [F0, "=VPL(E3;C3:" + fim + ")", "=SOMA(C3:" + fim + ")", "=VPL(E3;C4:" + fim + ")"], troca: T }), { cols: 6, linhas: 8 });
    },
    tirF(r, f) {
      const V = ent(r, 5, 20) * 1000, k = f.um ? 1 : ent(r, 3, 4), g = um(r, [.1, .2, .25, .5]), R = f.um ? [V * (1 + g)] : Array.from({ length: k }, () => Math.round(V / k * (1.15 + r() * .5) / 100) * 100), fim = "C" + (3 + k), I = (a) => "=TIR(" + a + ")";
      if (f.sinal) { const d = fluxo([V].concat(R), .12, "TIR", PC2); return qual(r, () => ({ def: d, F: [I("C3:" + fim), "=" + "C4/C3", "=E3"] })); }
      const d = fluxo([-V].concat(R), f.um ? 0 : um(r, [.1, .12, .15]), "TIR", PC2);
      if (f.forma === "escolha") { if (f.um) { delete d.abas[0].cel.E2; delete d.abas[0].cel.E3; delete d.abas[0].tom.E2; delete d.abas[0].tom.E3; return qual(r, () => ({ def: d, F: [I("C3:C4"), "=C4/-C3", "=(C4+C3)/C4"], troca: { V: fo(V, RS), W: fo(R[0], RS) } })); } const v = calcula(d, I("C3:" + fim)); let m = d.abas[0].cel.E3; if (Math.abs(v - m) < .01) m = d.abas[0].cel.E3 = .3; const O = ["Compensa", "Não compensa", "Fica empatado"]; return veja(d, [poe(I("C3:" + fim))], O, v > m ? O[0] : O[1], { ve: ["F3", fo(v, PC2)], cols: 6, linhas: 8, troca: { T: fo(v, PC2), M: fo(m, "0%") } }); }
      return uma(r, () => ({ def: d, F: [I("C3:" + fim), I("C4:" + fim), "=VPL(E3;C4:" + fim + ")+C3", "=SOMA(C3:" + fim + ")"] }), { cols: 6, linhas: 8 });
    },
    metaF(r, f) {
      const A = (em, v, muda, nome) => ({ atinge: { em, valor: v, muda }, nome });
      if (f.nota) { const a = ent(r, 4, 7), b = ent(r, 4, 7), al = 6, d = ficha([["PROVA 1", a], ["PROVA 2", b], ["PROVA 3", 0]], ["MÉDIA"], "0.0"); d.abas[0].cel.E3 = "=AVERAGE(C2:C4)"; delete d.abas[0].tom.E3; return pede(d, [A("E3", al, "C4")], Object.assign({ baralho: mistura(r, [A("E3", al, "C4"), A("E3", al, "C2"), poe(al, "E3"), A("C4", al, "E3")]), troca: { N: al } }, CINCO)); }
      if (f.lucro) { const q = ent(r, 20, 60), c = ent(r, 4, 15) * q, d = ficha([["PREÇO", ent(r, 20, 60), RS], ["QTD", q], ["CUSTO", c, RS]], ["LUCRO"], RS); d.abas[0].cel.E3 = "=C2*C3-C4"; delete d.abas[0].tom.E3; return pede(d, [A("E3", 0, "C2")], Object.assign({ baralho: mistura(r, [A("E3", 0, "C2"), A("E3", 0, "C4"), A("C2", 0, "E3"), poe(0, "E3")]) }, CINCO)); }
      const t = taxa(r), n = um(r, [12, 24, 36]), V = ent(r, 10, 60) * 1000, p = Math.round(V * t / (1 - Math.pow(1 + t, -n)) / 100) * 100 - 200, d = ficha([["VALOR", V, RS], [TX, t, PC], ["PARCELAS", n]], ["PARCELA"], RS), T = { P: fo(p, RS) }; d.abas[0].cel.E3 = "=PMT(C3,C4,-C2)"; delete d.abas[0].tom.E3;
      if (f.forma === "escolha") { if (f.form) return veja(d, [A("E3", p, "C2")], mistura(r, ["Continua sendo a fórmula", "Vira o número digitado", "Fica vazia"]), "Continua sendo a fórmula", Object.assign({ formula: ["E3", "=PGTO(C3;C4;-C2)"], troca: T }, CINCO)); d.abas[0].cel.C2 = "=" + V / 10 + "*10"; return veja(d, [{ em: "C2" }], mistura(r, ["Reclama: C2 tem fórmula", "Muda C2 do mesmo jeito", "Muda E3 para o valor"]), "Reclama: C2 tem fórmula", Object.assign({ recusa: A("E3", p, "C2"), troca: T }, CINCO)); }
      return pede(d, [A("E3", p, "C2")], Object.assign({ baralho: mistura(r, [A("E3", p, "C2"), A("C2", p, "E3"), A("E3", p, "C3"), poe(p, "E3")]), troca: T }, CINCO));
    },
    tabelaF(r, f) {
      const TD = (em, linha, coluna) => ({ tabDados: Object.assign({ em }, linha && { linha }, coluna && { coluna }) });
      if (f.um) { const t = taxa(r), V = ent(r, 10, 60) * 100, d = ficha([["VALOR", V, RS], [TX, t, PC], ["PARCELAS", 12]], [], RS), A = d.abas[0]; Object.assign(A.cel, { E2: "VEZES", F2: "=PMT(C3,C4,-C2)", E3: 6, E4: 12, E5: 24 }); Object.assign(A.tom, { E2: "cab", F2: "cheia", E3: "cheia", E4: "cheia", E5: "cheia", F3: "destino", F4: "destino", F5: "destino" }); A.nf["F2:F5"] = RS; A.nf.E3 = "0"; A.largas = { A: .3, B: 1.3, C: 1.2, D: .3, E: .9, F: 1.3 }; d.selecao = "E2:F5"; d.cursor = "E2"; return pede(d, [TD("E2:F5", 0, "C4")], { baralho: mistura(r, [TD("E2:F5", 0, "C4"), TD("E2:F5", 0, "C3"), TD("E2:F5", "C4"), TD("E2:F5", 0, "C2")]), cols: 6, linhas: 7 }); }
      const p = sob(r, 3, 2, 12).sort((a, b) => a - b), q = sob(r, 3, 15, 60).sort((a, b) => a - b), cel = { B2: "PREÇO", C2: p[0], B3: "QTD", C3: q[0], B5: "=C2*C3" }, tom = { B2: "cab", B3: "cab", C2: "cheia", C3: "cheia", B5: "cheia" }; p.forEach((v, i) => { cel["CDE"[i] + 5] = v; tom["CDE"[i] + 5] = "cab"; }); q.forEach((v, i) => { cel["B" + (6 + i)] = v; tom["B" + (6 + i)] = "cab"; "CDE".split("").forEach((c) => { tom[c + (6 + i)] = "destino"; }); }); const d = { abas: [{ nome: "Planilha1", cel, tom, largas: { A: .3 } }], cursor: "B5", selecao: "B5:E8", lerF: true }, O = { cols: 5, linhas: 8 };
      if (f.forma === "escolha") { const i = ent(r, 0, 2), j = ent(r, 0, 2); if (f.torta) { return veja(d, [TD("B5:E8", "C2", "C3")], mistura(r, ["De B5 a E8", "De C6 a E8", "De B6 a E8"]), "De B5 a E8", Object.assign({ fica: ["C6", p[0] * q[0]] }, O)); } const v = p[i] * q[j], id = "CDE"[i] + (6 + j), ou = [...new Set([p[(i + 1) % 3] * q[j], p[i] * q[(j + 1) % 3], p[i] + q[j]])].filter((z) => z !== v).slice(0, 2); return veja(d, [TD("B5:E8", "C2", "C3")], mistura(r, [v].concat(ou).map(String)), String(v), Object.assign({ fica: [id, v], troca: { X: id, P: p[i], Q: q[j] } }, O)); }
      return pede(d, [TD("B5:E8", "C2", "C3")], Object.assign({ baralho: mistura(r, [TD("B5:E8", "C2", "C3"), TD("B5:E8", "C3", "C2"), TD("B5:E8", "C2"), TD("B5:E8", 0, "C3")]) }, O));
    },
    cenarioF(r, f) {
      const s = ent(r, 22, 40) * 100, al = ent(r, 7, 11) * 100, s2 = s - ent(r, 2, 5) * 100, a2 = al + ent(r, 1, 3) * 100, s3 = s + ent(r, 2, 6) * 100, d = ficha([["SALÁRIO", s, RS], ["ALUGUEL", al, RS]], ["SOBRA"], RS), T = { S: s2, A: a2, B: fo(s - al, RS), C: fo(s2 - a2, RS) }; d.abas[0].cel.E3 = "=C2-C3"; delete d.abas[0].tom.E3; const AP = { cenario: { nome: "APERTO", valores: { C2: s2, C3: a2 } } }, FO = { cenario: { nome: "FOLGA", valores: { C2: s3, C3: al } } };
      if (f.forma === "escolha") { if (f.mostra) { d.cens = [AP.cenario]; return veja(d, [{ mostraCen: "APERTO" }], mistura(r, [fo(s2 - a2, RS), fo(s - al, RS), fo(s2 - al, RS)]), fo(s2 - a2, RS), Object.assign({ ve: ["E3", fo(s2 - a2, RS)], troca: T }, CINCO)); } if (f.perde) { d.cens = [AP.cenario]; return veja(d, [{ mostraCen: "APERTO" }], mistura(r, ["Somem: C2 e C3 mudam mesmo", "Continuam nas células", "Vão para outra aba"]), "Somem: C2 e C3 mudam mesmo", Object.assign({ fica: ["C2", s2], troca: T }, CINCO)); } return veja(d, [AP], mistura(r, [fo(s - al, RS), fo(s2 - a2, RS), fo(s2 - al, RS)]), fo(s - al, RS), Object.assign({ ve: ["E3", fo(s - al, RS)], troca: T }, CINCO)); }
      if (f.resumo) { d.cens = [AP.cenario]; return pede(d, [FO, { resumoCen: "E3" }], Object.assign({ baralho: mistura(r, [FO, { resumoCen: "E3" }, { mostraCen: "APERTO" }, { resumoCen: "C2" }]), troca: { S: s3, A: al } }, CINCO)); }
      return pede(d, [AP, { mostraCen: "APERTO" }], Object.assign({ baralho: mistura(r, [AP, { mostraCen: "APERTO" }, { resumoCen: "E3" }, { cenario: { nome: "APERTO", valores: { E3: s2 - a2 } } }]), troca: T }, CINCO));
    }
  });
  function fluxo(L, m, rot, nf) { const cel = { B2: "ANO", C2: "FLUXO", E2: "MÍNIMO", F2: rot, E3: m }, tom = { B2: "cab", C2: "cab", E2: "cab", F2: "cab", E3: "cheia", F3: "destino" }; L.forEach((v, i) => { cel["B" + (3 + i)] = i; cel["C" + (3 + i)] = v; tom["B" + (3 + i)] = tom["C" + (3 + i)] = "cheia"; }); return { abas: [{ nome: "Planilha1", cel, tom, nf: { ["C3:C" + (2 + L.length)]: '#,##0', E3: "0%", F3: nf }, largas: { A: .3, B: .6, C: 1.1, D: .3, E: 1, F: 1.45 } }], cursor: "F3", lerF: true }; }

  CA1.BLOCOS.push({
    id: "E22", encontro: 22, nome: "O dinheiro no tempo", titulo: "Cofre do Tempo",
    comandos: {
      pgtoF: { nome: "PGTO: quanto fica por mês", licao: "e22-pgto", teclas: "=PGTO(…)", golpe: ["Moeda", "chuva", "PGTO"], bicho: "ogro", vilao: "Ogro da Parcela", outros: [["gosma", "Gosma do Carnê"]],
        faz: "Calcula a parcela, com o juro dentro.", onde: "Celular, moto, geladeira em várias vezes.", dica: "Taxa, parcelas, valor. E o valor é o que você deve.", porque: "O sinal de menos no valor faz a parcela sair positiva. Dividir o valor pelas parcelas esquece o juro." },
      unidadeF: { nome: "Ao ano ou ao mês?", licao: "e22-unidade", teclas: "C3/12 e C4*12", golpe: ["Ampulheta", "raio", "/12"], bicho: "meio", vilao: "Meio-a-Meio do Ano", outros: [["ogro", "Ogro das Unidades"]],
        faz: "Deixa taxa e prazo na mesma unidade.", onde: "Banco que diz ao ano, parcela que é por mês.", dica: "Leia o título de cada dado. O que está em ano?", porque: "Taxa ao ano se divide por 12, e anos se multiplicam por 12. O que já está em mês fica como está." },
      partesF: { nome: "Quanto da parcela é juro", licao: "e22-partes", teclas: "IPGTO e PPGTO", golpe: ["Faca", "corte", "IPGTO"], bicho: "bruxa", vilao: "Bruxa dos Juros", outros: [["meio", "Meio-a-Meio da Parcela"]],
        faz: "Separa o juro do que abate a dívida.", onde: "Saber quanto da dívida já caiu.", dica: "O segundo pedaço diz qual parcela.", porque: "IPGTO é o juro, PPGTO é o que abate. No começo a dívida é grande, e o juro também." },
      vpF: { nome: "VP: quanto cabe no bolso", licao: "e22-vp", teclas: "=VP(…)", golpe: ["Bolsa", "chuva", "VP"], bicho: "gosma", vilao: "Gosma do Bolso", outros: [["bruxa", "Bruxa do Financiamento"]],
        faz: "Da parcela que cabe, chega ao valor de hoje.", onde: "Que carro dá para financiar.", dica: "Você tem a parcela e procura o valor.", porque: "VP é o PGTO de trás para a frente. Dá menos que a soma das parcelas, porque parte delas é juro." },
      vfF: { nome: "VF: quanto vou ter", licao: "e22-vf", teclas: "=VF(…)", golpe: ["Semente", "raio", "VF"], bicho: "fantasma", vilao: "Fantasma da Poupança", outros: [["gosma", "Gosma do Cofrinho"]],
        faz: "Soma os depósitos e o juro que rendem.", onde: "Guardar todo mês para uma viagem.", dica: "Tudo o que sai do seu bolso leva menos.", porque: "O quarto pedaço é o que já tem, e o quinto diz se deposita no começo do mês. Ponha 0 para pular o quarto." },
      nperF: { nome: "NPER: em quantos meses", licao: "e22-nper", teclas: "=NPER(…)", golpe: ["Calendário", "corte", "NPER"], bicho: "centolinha", vilao: "Centolinha dos Meses", outros: [["fantasma", "Fantasma da Dívida"]],
        faz: "Diz em quantos pagamentos a dívida acaba.", onde: "Cartão, empréstimo, meta de guardar.", dica: "Não existe meia parcela. E o pagamento cobre o juro?", porque: "Arredonde para cima: a última parcela é menor, mas existe. Se o pagamento não cobre o juro, a dívida nunca acaba e dá #NÚM!." },
      taxaF: { nome: "TAXA: o juro escondido", licao: "e22-taxa", teclas: "=TAXA(…)", golpe: ["Lanterna", "raio", "TAXA"], bicho: "guarda", vilao: "Guarda do Sem Juros", outros: [["centolinha", "Centolinha do Anúncio"]],
        faz: "Descobre o juro de uma compra parcelada.", onde: "Anúncio que diz sem juros.", dica: "Parcela e preço à vista têm sinais contrários.", porque: "A taxa é maior que a conta de cabeça, porque a dívida vai caindo. Com os dois sinais iguais, dá #NÚM!." },
      anualF: { nome: "Do mês para o ano, de verdade", licao: "e22-equivalente", teclas: "=(1+taxa)^12-1", golpe: ["Espiral", "chuva", "^12"], bicho: "repeteco", vilao: "Repeteco dos 12 Meses", outros: [["guarda", "Guarda do Cartão"]],
        faz: "Acha a taxa do ano a partir da do mês.", onde: "Cartão, cheque especial.", dica: "O segundo mês cobra juro sobre o juro do primeiro.", porque: "Multiplicar por 12 esquece o juro sobre juro. O ^12 repete a conta doze vezes, e o -1 tira a dívida e deixa só a taxa." },
      vplF: { nome: "VPL: trazer o futuro para hoje", licao: "e22-vpl", teclas: "=VPL(…)+ano 0", golpe: ["Ponte", "corte", "VPL"], bicho: "torre", vilao: "Torre dos Três Anos", outros: [["repeteco", "Repeteco do Futuro"]],
        faz: "Diz se um projeto compensa, em dinheiro de hoje.", onde: "Forno novo, curso, máquina.", dica: "O ano 0 já está em dinheiro de hoje.", porque: "O ano 0 fica fora da função e se soma depois. Positivo compensa. A soma simples trata o dinheiro de daqui a três anos como se fosse de hoje." },
      tirF: { nome: "TIR: quanto o projeto rende", licao: "e22-tir", teclas: "=TIR(…)", golpe: ["Termômetro", "raio", "TIR"], bicho: "placa", vilao: "Placa do Rendimento", outros: [["torre", "Torre do Sócio"]],
        faz: "Diz quanto por cento o projeto rende por ano.", onde: "Comparar um projeto com o mínimo do dono.", dica: "O gasto entra junto, com sinal de menos.", porque: "TIR maior que o mínimo compensa. Sem nenhum valor negativo não há gasto, e dá #NÚM!." },
      metaF: { nome: "Atingir Meta: da resposta para trás", licao: "e22-meta", teclas: "Dados › Atingir Meta", golpe: ["Alvo", "corte", "Atingir Meta"], bicho: "oca", vilao: "Boca Oca do Tenta de Novo", outros: [["placa", "Placa da Meta"]],
        faz: "Você diz o resultado, e ele acha a entrada.", onde: "Parcela de 800, média 6, lucro zero.", dica: "Onde está a fórmula, quanto quero, o que pode mudar.", porque: "A primeira célula tem a fórmula, e a última tem um número digitado. Escrever por cima da fórmula só esconde a conta." },
      tabelaF: { nome: "Tabela de Dados: todas de uma vez", licao: "e22-tabela-dados", teclas: "Dados › Tabela de Dados", golpe: ["Tabuleiro", "chuva", "Tabela de Dados"], bicho: "trocaletra", vilao: "Trocaletra do Quadro", outros: [["oca", "Boca Oca das Casas"]],
        faz: "Refaz a mesma conta para cada linha e coluna.", onde: "3 taxas e 3 prazos, 9 parcelas.", dica: "Linha é o que está em cima. Coluna é o que está ao lado.", porque: "O canto tem a fórmula, e o quadro se marca inteiro. Trocar linha e coluna põe os preços no lugar das quantidades." },
      cenarioF: { nome: "Cenários com nome", licao: "e22-cenarios", teclas: "Gerenciador de Cenários", golpe: ["Máscara", "raio", "Cenários"], bicho: "senta", vilao: "Rato do E Se", outros: [["trocaletra", "Trocaletra dos Cenários"]],
        faz: "Guarda várias células de uma vez, com um nome.", onde: "Salário cai e aluguel sobe.", dica: "Guardar não muda nada. Mostrar muda.", porque: "O cenário guarda as células digitadas, e não a da fórmula. Mostrar troca os números de verdade: guarde os de hoje antes." }
    },
    situacoes: {
      pgtoF: [
        { id: "22a1", tipo: "pgtoF", forma: "fazer", cfg: {}, cena: ["{X} em {N} vezes, com juros."], pergunta: "De quanto é a PARCELA?" },
        { id: "22a2", tipo: "pgtoF", forma: "escolha", cfg: { mais: 1 }, cena: ["{X} de {V} em {N} vezes, com juros. A fórmula é =PGTO(C3;C4;-C2)."], pergunta: "A parcela dá quanto?" },
        { id: "22a3", tipo: "pgtoF", forma: "fazer", cfg: { ordem: 1 }, cena: ["{X}: leia a ficha, porque a ordem mudou."], pergunta: "De quanto é a PARCELA?" },
        { id: "22a4", tipo: "pgtoF", forma: "escolha", cfg: {}, cena: ["Em E3 vai =PGTO(C3;C4;C2), sem o sinal de menos."], pergunta: "O que aparece?" },
        { id: "22a5", tipo: "pgtoF", forma: "fazer", cfg: { dois: 1 }, cena: ["{X} em {N} vezes, com juros."], pergunta: "Calcule a PARCELA e o TOTAL que se paga." },
        { id: "22a6", forma: "situacao", roteiro: "e22-sit-loja" }
      ],
      unidadeF: [
        { id: "22b1", tipo: "unidadeF", forma: "fazer", cfg: {}, cena: ["O banco fala em anos, e a parcela é por mês."], pergunta: "Quanto fica POR MÊS?" },
        { id: "22b2", tipo: "unidadeF", forma: "escolha", cfg: {}, cena: ["São {A} anos, com uma parcela por mês."], pergunta: "Quantas parcelas são?" },
        { id: "22b3", tipo: "unidadeF", forma: "fazer", cfg: { meses: 1 }, cena: ["Olhe os títulos: um está em ano, o outro não."], pergunta: "Quanto fica POR MÊS?" },
        { id: "22b4", tipo: "unidadeF", forma: "escolha", cfg: { taxa: 1 }, cena: ["A taxa é {T} ao ano, e a fórmula precisa dela ao mês."], pergunta: "Que taxa entra no PGTO?" },
        { id: "22b5", tipo: "unidadeF", forma: "fazer", cfg: { mes: 1 }, cena: ["A taxa já é ao mês. E o prazo?"], pergunta: "Quanto fica POR MÊS?" }
      ],
      partesF: [
        { id: "22c1", tipo: "partesF", forma: "fazer", cfg: {}, cena: ["É a 1ª parcela."], pergunta: "Quanto dela é JURO, e quanto ela ABATE?" },
        { id: "22c2", tipo: "partesF", forma: "escolha", cfg: {}, cena: ["No 1º mês, a dívida é de {V}, e o juro é de {T}."], pergunta: "Quanto dá =IPGTO(C3;1;C4;-C2)?", dica: "No 1º mês a dívida ainda está inteira." },
        { id: "22c3", tipo: "partesF", forma: "fazer", cfg: { fim: 1 }, cena: ["São {N} parcelas."], pergunta: "Quanto de JURO há na última?" },
        { id: "22c4", tipo: "partesF", forma: "escolha", cfg: { cai: 1 }, cena: ["O juro da 1ª parcela é {A}. Agora olho a última."], pergunta: "O juro da última é…" },
        { id: "22c5", tipo: "partesF", forma: "escolha", cfg: { fora: 1 }, cena: ["São {N} parcelas, e a fórmula pede o juro da {K}ª."], pergunta: "O que aparece?" }
      ],
      vpF: [
        { id: "22d1", tipo: "vpF", forma: "fazer", cfg: {}, cena: ["Cabem {P} por mês, em {N} parcelas."], pergunta: "Que valor dá para financiar?" },
        { id: "22d2", tipo: "vpF", forma: "escolha", cfg: { menos: 1 }, cena: ["Cabem {P} por mês, em {N} parcelas, com juros."], pergunta: "Dá para financiar quanto?" },
        { id: "22d3", tipo: "vpF", forma: "fazer", cfg: { ano: 1 }, cena: ["O que cabe é por mês. Repare na taxa e no prazo."], pergunta: "Que valor dá para financiar?" },
        { id: "22d4", tipo: "vpF", forma: "escolha", cfg: {}, cena: ["Em E3 vai =VP(C3;C4;C2), sem o sinal de menos."], pergunta: "O que aparece?" },
        { id: "22d5", forma: "situacao", roteiro: "e22-sit-premio" }
      ],
      vfF: [
        { id: "22e1", tipo: "vfF", forma: "fazer", cfg: {}, cena: ["Guardo {P} por mês, durante {N} meses."], pergunta: "Quanto vou ter NO FIM?" },
        { id: "22e2", tipo: "vfF", forma: "escolha", cfg: { mais: 1 }, cena: ["Guardo {P} por mês, durante {N} meses, e o dinheiro rende."], pergunta: "No fim, vou ter quanto?" },
        { id: "22e3", tipo: "vfF", forma: "fazer", cfg: { ja: 1 }, cena: ["Já tenho um dinheiro guardado, e continuo depositando."], pergunta: "Quanto vou ter NO FIM, com tudo?" },
        { id: "22e4", tipo: "vfF", forma: "escolha", cfg: {}, cena: ["Em E3 vai =VF(C3;C4;C2), sem o sinal de menos."], pergunta: "O que aparece?" },
        { id: "22e5", tipo: "vfF", forma: "fazer", cfg: { comeco: 1 }, cena: ["O depósito cai no dia 1, no começo do mês. Não tenho nada guardado."], pergunta: "Quanto vou ter NO FIM?" }
      ],
      nperF: [
        { id: "22f1", tipo: "nperF", forma: "fazer", cfg: {}, cena: ["Há uma dívida, e um valor que se paga por mês."], pergunta: "Em quantos MESES ela acaba?" },
        { id: "22f2", tipo: "nperF", forma: "escolha", cfg: {}, cena: ["NPER deu {V}."], pergunta: "Em quantos meses a dívida acaba?" },
        { id: "22f3", tipo: "nperF", forma: "fazer", cfg: { dois: 1 }, cena: ["Primeiro a CONTA, depois os MESES inteiros."], pergunta: "Em quantos meses acaba?" },
        { id: "22f4", tipo: "nperF", forma: "escolha", cfg: { nunca: 1 }, cena: ["O juro do mês é de {J}, e a pessoa paga {Q}. A fórmula é =NPER(C4;-C3;C2)."], pergunta: "O que aparece?" },
        { id: "22f5", tipo: "nperF", forma: "fazer", cfg: { aviso: 1 }, cena: ["Se a dívida nunca acabar, quero ler NUNCA."], pergunta: "Em quantos MESES inteiros acaba?" },
        { id: "22f6", forma: "situacao", roteiro: "e22-sit-qual-funcao" }
      ],
      taxaF: [
        { id: "22g1", tipo: "taxaF", forma: "fazer", cfg: {}, cena: ["{X}: {V} à vista, ou {N} vezes de {P}."], pergunta: "Que juro há por mês?" },
        { id: "22g2", tipo: "taxaF", forma: "escolha", cfg: { zero: 1 }, cena: ["{V} à vista, ou 12 vezes de {P}. Vezes 12, dá o mesmo valor."], pergunta: "Que juro aparece?" },
        { id: "22g3", tipo: "taxaF", forma: "fazer", cfg: { ordem: 1 }, cena: ["{X}: a ficha está em outra ordem."], pergunta: "Que juro há por mês?" },
        { id: "22g4", tipo: "taxaF", forma: "escolha", cfg: { sinal: 1 }, cena: ["Em E3 vai =TAXA(C4;C3;C2), com os dois sinais iguais."], pergunta: "O que aparece?" },
        { id: "22g5", tipo: "taxaF", forma: "escolha", cfg: { mais: 1 }, cena: ["De cabeça, dividi o que se paga a mais pelas {N} parcelas. A fórmula é =TAXA(C4;-C3;C2)."], pergunta: "O juro de verdade é…" }
      ],
      anualF: [
        { id: "22h1", tipo: "anualF", forma: "fazer", cfg: {}, cena: ["O cartão cobra {T} ao mês."], pergunta: "Quanto é AO ANO, de verdade?" },
        { id: "22h2", tipo: "anualF", forma: "escolha", cfg: {}, cena: ["São {T} ao mês. A fórmula é =(1+C2)^12-1."], pergunta: "Ao ano, dá quanto?" },
        { id: "22h3", tipo: "anualF", forma: "fazer", cfg: { divida: 1 }, cena: ["Devo {V} e não pago nada por 12 meses."], pergunta: "Quanto devo EM 1 ANO?" },
        { id: "22h4", tipo: "anualF", forma: "escolha", cfg: { dois: 1 }, cena: ["São {T} ao mês. Quem deve R$ 100,00 deve {D} a mais no 1º mês, e o 2º cobra sobre tudo."], pergunta: "Em 2 meses, o juro é de quanto?" }
      ],
      vplF: [
        { id: "22i1", tipo: "vplF", forma: "fazer", cfg: {}, cena: ["Gasto {V} hoje e recebo por 3 anos. O mínimo é {M} ao ano."], pergunta: "Calcule o VPL." },
        { id: "22i2", tipo: "vplF", forma: "escolha", cfg: {}, cena: ["Com o mínimo de {M} ao ano, o VPL deu {R}."], pergunta: "E aí, compensa?" },
        { id: "22i3", tipo: "vplF", forma: "fazer", cfg: { quatro: 1 }, cena: ["Gasto {V} hoje e recebo por 4 anos. O mínimo é {M}."], pergunta: "Calcule o VPL." },
        { id: "22i4", tipo: "vplF", forma: "escolha", cfg: { soma: 1 }, cena: ["Em F3 vai =VPL(E3;C4:C6), sem somar o ano 0."], pergunta: "O que aparece?", dica: "Sem o gasto, só sobra o que se recebe, em dinheiro de hoje." }
      ],
      tirF: [
        { id: "22j1", tipo: "tirF", forma: "fazer", cfg: {}, cena: ["O sócio quer a resposta em porcentagem."], pergunta: "Quanto o projeto rende por ano?" },
        { id: "22j2", tipo: "tirF", forma: "escolha", cfg: { um: 1 }, cena: ["Gasto {V} hoje e recebo {W} daqui a 1 ano."], pergunta: "Quanto dá a TIR?" },
        { id: "22j3", tipo: "tirF", forma: "escolha", cfg: {}, cena: ["A TIR deu {T}. O mínimo que o dono aceita é {M}."], pergunta: "Compensa?" },
        { id: "22j4", tipo: "tirF", forma: "escolha", cfg: { sinal: 1 }, cena: ["O gasto do ano 0 foi digitado sem o sinal de menos."], pergunta: "O que a TIR mostra?" },
        { id: "22j5", forma: "situacao", roteiro: "e22-sit-duas-maquinas" }
      ],
      metaF: [
        { id: "22k1", tipo: "metaF", forma: "fazer", cfg: {}, cena: ["A parcela precisa ser de {P}. O que muda é o VALOR financiado."], pergunta: "Peça ao Excel para achar o VALOR." },
        { id: "22k2", tipo: "metaF", forma: "escolha", cfg: { form: 1 }, cena: ["O Atingir Meta achou a parcela de {P}, mudando C2."], pergunta: "O que há em E3 agora?" },
        { id: "22k3", tipo: "metaF", forma: "fazer", cfg: { nota: 1 }, cena: ["Falta a PROVA 3. Quero fechar com média {N}."], pergunta: "Quanto preciso tirar?" },
        { id: "22k4", tipo: "metaF", forma: "escolha", cfg: { recusa: 1 }, cena: ["Peço ao Atingir Meta para mudar C2, mas C2 tem uma fórmula."], pergunta: "O que o Excel faz?" },
        { id: "22k5", tipo: "metaF", forma: "fazer", cfg: { lucro: 1 }, cena: ["Quero o PREÇO que não dá lucro nem prejuízo."], pergunta: "Peça ao Excel para achar o PREÇO." },
        { id: "22k6", forma: "situacao", roteiro: "e22-sit-nota" }
      ],
      tabelaF: [
        { id: "22l1", tipo: "tabelaF", forma: "fazer", cfg: {}, cena: ["Os preços estão em cima, as quantidades ao lado. B5 tem a fórmula."], pergunta: "Encha o quadro marcado." },
        { id: "22l2", tipo: "tabelaF", forma: "escolha", cfg: {}, cena: ["O quadro usa preço vezes quantidade. {X} fica no preço {P} e na quantidade {Q}."], pergunta: "Quanto {X} mostra?" },
        { id: "22l3", tipo: "tabelaF", forma: "fazer", cfg: { um: 1 }, cena: ["Só há um lado: as VEZES, na coluna E. F2 tem a fórmula."], pergunta: "Mostre a parcela de cada uma." },
        { id: "22l4", tipo: "tabelaF", forma: "escolha", cfg: { torta: 1 }, cena: ["Vou abrir a Tabela de Dados."], pergunta: "O que preciso marcar antes?" }
      ],
      cenarioF: [
        { id: "22m1", tipo: "cenarioF", forma: "fazer", cfg: {}, cena: ["APERTO é salário {S} e aluguel {A}."], pergunta: "Guarde APERTO e ponha na tela." },
        { id: "22m2", tipo: "cenarioF", forma: "escolha", cfg: {}, cena: ["A SOBRA é {B}. Acabei de guardar o cenário APERTO, com {S} e {A}."], pergunta: "Quanto E3 mostra agora?" },
        { id: "22m3", tipo: "cenarioF", forma: "escolha", cfg: { mostra: 1 }, cena: ["APERTO guarda salário {S} e aluguel {A}. Escolho Mostrar."], pergunta: "Quanto E3 mostra?" },
        { id: "22m4", tipo: "cenarioF", forma: "fazer", cfg: { resumo: 1 }, cena: ["APERTO já está guardado. FOLGA é salário {S} e aluguel {A}."], pergunta: "Guarde FOLGA e compare os dois." },
        { id: "22m5", tipo: "cenarioF", forma: "escolha", cfg: { perde: 1 }, cena: ["Escolho Mostrar APERTO, sem ter guardado os números de hoje."], pergunta: "O que houve com os números de hoje?" }
      ]
    },
    fases: [
      { nome: "Balcão das Parcelas", parte: "A parcela", reg: 0, lugar: 3, novos: ["pgtoF", "unidadeF"], bichos: ["ogro", "meio", "gosma"], lutas: [["pgtoF", "22a2", 0], ["pgtoF", "22a1", 1], ["unidadeF", "22b2", 0], ["unidadeF", "22b1", 1], ["pgtoF", "22a4", 1], ["classifFn", "*", 2], ["unidadeF", "22b4", 1]], chefe: { nome: "Ogro da Parcela", bicho: "ogro", rodadas: [["pgtoF", "22a3"], ["unidadeF", "22b3"], ["pgtoF", "22a5"], ["pgtoF", "22a6"]] } },
      { nome: "Sala do Juro", parte: "A parcela", reg: 0, lugar: 7, novos: ["partesF", "vpF"], bichos: ["bruxa", "gosma", "meio"], lutas: [["partesF", "22c2", 0], ["partesF", "22c1", 1], ["vpF", "22d2", 0], ["vpF", "22d1", 1], ["partesF", "22c4", 1], ["unidadeF", "22b5", 1], ["vpF", "22d4", 1]], chefe: { nome: "Bruxa dos Juros", bicho: "bruxa", rodadas: [["partesF", "22c3"], ["vpF", "22d3"], ["partesF", "22c5"], ["vpF", "22d5"]] } },
      { nome: "Torre da Poupança", parte: "Quanto e quando", reg: 1, lugar: 9, novos: ["vfF", "nperF"], bichos: ["fantasma", "centolinha", "gosma"], lutas: [["vfF", "22e2", 0], ["vfF", "22e1", 1], ["nperF", "22f2", 0], ["nperF", "22f1", 1], ["vfF", "22e4", 1], ["colsQ", "*", 2], ["nperF", "22f4", 1]], chefe: { nome: "Centolinha dos Meses", bicho: "centolinha", rodadas: [["vfF", "22e3"], ["nperF", "22f3"], ["vfF", "22e5"], ["nperF", "22f5"]] } },
      { nome: "Beco do Sem Juros", parte: "A que juro", reg: 1, lugar: 6, novos: ["taxaF", "anualF"], bichos: ["guarda", "repeteco", "centolinha"], lutas: [["taxaF", "22g2", 0], ["taxaF", "22g1", 1], ["anualF", "22h4", 0], ["anualF", "22h1", 1], ["taxaF", "22g4", 1], ["letFn", "*", 2], ["anualF", "22h2", 1]], chefe: { nome: "Guarda do Sem Juros", bicho: "guarda", rodadas: [["taxaF", "22g3"], ["anualF", "22h3"], ["taxaF", "22g5"], ["nperF", "22f6"]] } },
      { nome: "Ponte dos Três Anos", parte: "Vale a pena?", reg: 2, lugar: 4, novos: ["vplF", "tirF"], bichos: ["torre", "placa", "repeteco"], lutas: [["vplF", "22i2", 0], ["vplF", "22i1", 1], ["tirF", "22j2", 0], ["tirF", "22j1", 1], ["vplF", "22i4", 1], ["procxFaixa", "*", 2], ["tirF", "22j3", 1]], chefe: { nome: "Torre dos Três Anos", bicho: "torre", rodadas: [["vplF", "22i3"], ["tirF", "22j4"], ["tirF", "22j5"]] } },
      { nome: "Salão do E Se", parte: "E se…?", reg: 2, lugar: 5, novos: ["metaF", "tabelaF"], bichos: ["oca", "trocaletra", "placa"], lutas: [["metaF", "22k1", 0], ["metaF", "22k2", 1], ["tabelaF", "22l2", 0], ["tabelaF", "22l1", 1], ["metaF", "22k4", 1], ["grupoQ", "*", 2], ["tabelaF", "22l4", 1]], chefe: { nome: "Boca Oca do Tenta de Novo", bicho: "oca", rodadas: [["metaF", "22k3"], ["tabelaF", "22l3"], ["metaF", "22k5"], ["metaF", "22k6"]] } },
      { nome: "Teatro dos Cenários", parte: "E se…?", reg: 2, lugar: 8, novos: ["cenarioF"], bichos: ["senta", "trocaletra", "oca"], lutas: [["cenarioF", "22m2", 0], ["cenarioF", "22m1", 1], ["anualF", "*", 2], ["cenarioF", "22m3", 1], ["cenarioF", "22m5", 1]], chefe: { nome: "Rato do E Se", bicho: "senta", rodadas: [["cenarioF", "22m4"], ["metaF", "*"], ["tabelaF", "*"]] } },
      { nome: "O Grande Cofre", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["ogro", "bruxa", "guarda", "torre"], semNome: true, lutas: [["pgtoF", "*", 2], ["nperF", "*", 2], ["tipoQ", "*", 2], ["taxaF", "*", 2], ["vplF", "*", 2]], chefe: { nome: "Senhor do Cofre", bicho: "senhor", rodadas: [["unidadeF", "*"], ["vfF", "*"], ["partesF", "*"], ["metaF", "*"], ["cenarioF", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
