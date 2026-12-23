/* Bloco 17 · E17 Prazos e calendários. As datas saem com o dia da semana ("seg 08/03"), para o aluno conferir contando. Cada sorteio garante que a conta errada dá outra data. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco;
  const { ent, um, mistura, nomes, pede, veja, GENTE, poe, ALCA, registra, escreve, quanto, calcula } = CA1.KIT;
  const D = (a, m, d) => P.serialData(a, m, d), SD = "ddd dd/mm", DMA = "dd/mm/yyyy", SEG = D(2027, 3, 1), sd = (v) => P.formata(v, SD), dt = (v) => P.formata(v, DMA);
  const veste = (def, nf) => { def.abas[0].nf = Object.assign({}, def.abas[0].nf, nf); return def; }, marca = CA1.KIT.marca, ids = (c, n) => Array.from({ length: n }, (_, i) => c + (3 + i));
  const folha = (r, cab, L, cur, nf) => { const d = CA1.KIT.folha(r, cab, L, cur); d.abas[0].largas = { A: .3, B: 1.2 }; return veste(d, nf || {}); };
  /* coluna de resposta c, n linhas; em G, se houver, a lista que fica ao lado (feriados, data de hoje) */
  const col = (r, cab, L, c, nf, lado) => { const d = marca(folha(r, cab, L, c + "3", nf), ids(c, L.length)); if (lado) { const A = d.abas[0]; A.cel.F2 = lado[0]; A.tom.F2 = "cab"; lado.slice(1).forEach((v, i) => { A.cel["F" + (3 + i)] = v; A.tom["F" + (3 + i)] = "cheia"; }); veste(d, { ["F3:F" + (1 + lado.length)]: lado.nf || SD }); } return d; };
  const S = (v) => JSON.stringify(v), acha = (gera) => { let u; for (let i = 0; i < 120; i++) { u = gera(); if (u.livre) return u; const V = u.F.map((f) => S(calcula(u.def, f, u.id || u.def.cursor))); if (new Set(V).size === V.length) return u; } return u; };
  /* escreve a certa contra as erradas, com a alça quando há mais linhas */
  const faz = (r, gera, x, um1) => { const u = acha(gera), o = Object.assign({ cols: 6 }, x, u.troca ? { troca: u.troca } : {}); return um1 ? escreve(r, u.def, u.F[0], u.F.slice(1), { x: o }) : escreve(r, u.def, u.F[0], u.F.slice(1, 3), { alca: 1, x: o }); };
  /* "o que aparece?": a certa e as outras duas viram datas do motor */
  const qual = (r, gera, nf, x) => { const u = acha(gera), id = u.def.cursor, V = u.F.map((f) => { const v = calcula(u.def, f, id); return typeof v === "number" ? P.formata(v, nf || SD) : v && v.e || String(v); }); veste(u.def, { [id]: nf || SD }); return veja(u.def, [poe(u.F[0])], mistura(r, V.slice(0, 3)), V[0], Object.assign({ ve: [id, V[0]], cols: 6, troca: u.troca || {} }, x)); };
  Object.assign(CA1.KIT, { acha });
  const SERV = ["Pintura", "Solda", "Corte", "Montagem", "Lixa"], FEST = ["Torneio", "Baile", "Feira", "Festa"], OBRA = ["Ponte", "Torre", "Muro", "Poço"], T = (n, ...p) => "=" + n + "(" + p.join(";") + ")", DT = "DIATRABALHO", DTT = "DIATRABALHOTOTAL";
  const FOLGAS = [["sábado e domingo", "0000011"], ["segunda e terça", "1100000"], ["domingo e segunda", "1000001"], ["sexta e sábado", "0000110"], ["quarta e quinta", "0011000"]], vira = (t) => t.replace(/./g, (c) => c === "1" ? "0" : "1");

  registra({
    diaTrab(r, f) {
      const G = nomes(r, 3, SERV), ini = () => SEG + ent(r, 0, 15) * 7;
      if (f.geral) { const s = ini(), L = G.map((g, i) => [g, s + i, 2 + i, T("WORKDAY", "C" + (3 + i), "D" + (3 + i)).replace(/;/g, ",")]), d = folha(r, ["SERVIÇO", "INÍCIO", "DIAS", "TERMINA"], L, "E3", { "C3:C5": SD }); d.selecao = "E3:E5"; const N = { nf: SD, nome: "Formato de data" }; return pede(d, [N], { baralho: mistura(r, [N, { nf: "#,##0", nome: "Separador de milhar" }, { nf: "0%", nome: "Porcentagem" }, { nf: "hh:mm", nome: "Hora" }]) }); }
      if (f.forma === "escolha") return qual(r, () => { const n = ent(r, 2, 5), a = ini() + um(r, [3, 4]); return { def: folha(r, ["SERVIÇO", "INÍCIO", "DIAS", "TERMINA"], [[G[0], a, n, ""]], "E3", { C3: SD }), F: [T(DT, "C3", "D3"), "=C3+D3", T(DT, "C3", "D3-1")], troca: { A: sd(a), N: n } }; });
      if (f.fixo) { const n = um(r, [2, 3, 4]); return faz(r, () => ({ def: col(r, ["PEDIDO", "CHEGOU", "RESPONDER"], G.map((g, i) => ["P" + (i + 1), ini() + 2 + i, ""]), "D", { "C3:D5": SD }), F: [T(DT, "C3", n), T(DT, n, "C3"), "=C3+" + n], troca: { N: n } })); }
      return faz(r, () => ({ def: col(r, ["SERVIÇO", "INÍCIO", "DIAS", "TERMINA"], G.map((g) => [g, ini() + ent(r, 1, 4), ent(r, 3, 6), ""]), "E", { "C3:C5": SD, "E3:E5": SD }), F: [T(DT, "C3", "D3"), "=C3+D3", T(DT, "D3", "C3")] }));
    },
    feriados(r, f) {
      const G = nomes(r, 3, OBRA), dois = !!f.dois, n = um(r, [2, 3, 5]), gera = (k) => () => { const s = SEG + ent(r, 0, 12) * 7, h = s + ent(r, 2, 3), h2 = s + (n < 5 ? um(r, [1, 4]) : ent(r, 7, 8)), L = G.slice(0, k).map((g, i) => [g, s + (k > 1 ? i % 2 : 0), ""]), Z = dois ? "$F$3:$F$4" : "$F$3"; const def = col(r, ["OBRA", "INÍCIO", "TERMINA"], L, "D", { ["C3:D" + (2 + k)]: SD }, dois ? ["FERIADOS", Math.min(h, h2), Math.max(h, h2)] : ["FERIADO", h]); return { def, F: [T(DT, "C3", n, Z), T(DT, "C3", n)].concat(f.forma === "escolha" ? [T(DT, "C3", n + 1, Z)] : dois ? [T(DT, "C3", n, "$F$3")] : []), troca: { N: n } }; };
      if (f.forma === "escolha") return f.sem ? qual(r, () => { const u = gera(1)(); u.F = [u.F[1], u.F[0], u.F[2]]; return u; }) : qual(r, gera(1));
      const u = acha(gera(3)), solta = u.F[0].replace(/\$/g, ""); return escreve(r, u.def, u.F[0], [u.F[1], dois ? u.F[2] : solta], { alca: 1, x: { cols: 6, troca: u.troca } });
    },
    corrente(r, f) {
      const N = nomes(r, 3, SERV), s = SEG + ent(r, 0, 12) * 7, d1 = 4, dur = [d1, ent(r, 2, 5), ent(r, 2, 5)], w = (a, b) => "=WORKDAY(" + a + "," + b + ")", cab = ["TAREFA", "DIAS", "INÍCIO", "FIM"], nf = { "D3:E5": SD };
      const L = N.map((g, i) => [g, dur[i], i ? w("E" + (2 + i), 1) : s, w("D" + (3 + i), "C" + (3 + i))]);
      if (f.liga) { const sex = um(r, [3, 4]), d = folha(r, cab, [[N[0], sex, s + 4 - sex, w("D3", "C3")], [N[1], dur[1], "", ""]], "D4", { "D3:E4": SD }), v = (q) => sd(calcula(d, q, "D4")), c = v(T(DT, "E3", 1)); return veja(d, [poe(T(DT, "E3", 1))], mistura(r, [c, v("=E3+1"), v("=E3")]), c, { ve: ["D4", c], troca: { X: N[0], Y: N[1] } }); }
      if (f.forma === "escolha") { const d = folha(r, cab, L, "C3", nf), n = d1 + ent(r, 1, 3), v = (k) => sd(calcula(d, poe(k), "E5")), c = v(n), o = [v(d1), v(n + 1)]; return veja(d, [poe(n)], mistura(r, [c].concat(o)), c, { ve: ["E5", c], cols: 6, troca: { X: N[0], Y: N[2], N: n } }); }
      if (f.feriado) { const h = s + 7, K = L.slice(0, 2); K[1] = [N[1], dur[1], "", ""]; const d = col(r, cab, K, "D", { "D3:E4": SD }, null); d.abas[0].tom.D3 = "cheia"; d.abas[0].tom.E4 = "destino"; d.cursor = "D4"; Object.assign(d.abas[0].cel, { F2: "FERIADO", F3: h }); d.abas[0].tom.F2 = "cab"; d.abas[0].tom.F3 = "cheia"; veste(d, { F3: SD }); const a = poe(T(DT, "E3", 1, "$F$3"), "D4"), b = poe(T(DT, "D4", "C4", "$F$3"), "E4"); return pede(d, [a, b], { cols: 6, baralho: mistura(r, [a, b, poe(T(DT, "E3", 1), "D4"), poe(T(DT, "D3", "C4", "$F$3"), "E4")]) }); }
      const K = L.slice(0, 2); K[1] = [N[1], dur[1], "", ""]; const d = folha(r, cab, K, "D4", { "D3:E4": SD }); d.abas[0].tom.D4 = d.abas[0].tom.E4 = "destino"; const a = poe(T(DT, "E3", 1), "D4"), b = poe(T(DT, "D4", "C4"), "E4"); return pede(d, [a, b], { baralho: mistura(r, [a, b, poe("=E3+1", "D4"), poe(T(DT, "D3", "C4"), "E4")]), troca: { X: N[0], Y: N[1] } });
    },
    paraTras(r, f) {
      const G = nomes(r, 3, FEST), cab = ["FESTA", "ENTREGA", "DIAS", "COMEÇO"], dia = () => SEG + ent(r, 3, 15) * 7 + ent(r, 0, 4);
      if (f.forma === "escolha") return qual(r, () => { const n = ent(r, 3, 6), a = dia(); return { def: folha(r, cab, [[G[0], a, n, ""]], "E3", { C3: SD }), F: [T(DT, "C3", "-D3"), "=C3-D3", T(DT, "C3", "D3")], troca: { A: sd(a), N: n } }; });
      if (f.aviso) return faz(r, () => { const s = SEG + ent(r, 3, 12) * 7; return { def: col(r, ["TURMA", "AULA", "AVISAR"], ["A", "B", "C"].map((g, i) => ["Turma " + g, s + 3 - (i % 2), ""]), "D", { "C3:D5": SD }, ["FERIADO", s + 1]), F: [T(DT, "C3", -2, "$F$3"), T(DT, "C3", -2), T(DT, "C3", 2, "$F$3")] }; });
      return faz(r, () => ({ def: col(r, cab, G.map((g) => [g, dia(), ent(r, 3, 7), ""]), "E", { "C3:C5": SD, "E3:E5": SD }), F: [T(DT, "C3", "-D3"), "=C3-D3", T(DT, "C3", "D3")] }));
    },
    quantosUteis(r, f) {
      const G = nomes(r, 3, OBRA), cab = ["OBRA", "INÍCIO", "FIM", "DIAS"], s = () => SEG + ent(r, 0, 12) * 7;
      if (f.forma === "escolha") { const a = s() + ent(r, 0, 1), b = a + (f.curto ? 3 : 7 + ent(r, 1, 3)), d = folha(r, cab, [[G[0], a, b, ""]], "E3", { "C3:D3": SD }); return quanto(r, d, T(DTT, "C3", "D3"), [b - a, b - a + 1 === calcula(d, T(DTT, "C3", "D3"), "E3") ? b - a - 1 : b - a + 1], { cols: 6, troca: { A: sd(a), B: sd(b) } }); }
      if (f.feriado) return faz(r, () => { const x = s(); return { def: (() => { const d = col(r, cab, G.map((g, i) => [g, x + i, x + 7 + ent(r, 0, 4), ""]), "E", { "C3:D5": SD }); const A = d.abas[0]; A.cel.F2 = "FERIADO"; A.cel.F3 = x + 3; A.tom.F2 = "cab"; A.tom.F3 = "cheia"; return veste(d, { F3: SD }); })(), F: [T(DTT, "C3", "D3", "$F$3"), T(DTT, "C3", "D3"), "=D3-C3"] }; });
      return faz(r, () => ({ def: col(r, cab, G.map((g) => { const a = s() + ent(r, 0, 3); return [g, a, a + ent(r, 8, 16), ""]; }), "E", { "C3:D5": SD }), F: [T(DTT, "C3", "D3"), "=D3-C3", T(DTT, "D3", "C3")] }));
    },
    folgaIntl(r, f) {
      const s = () => SEG + ent(r, 0, 12) * 7, I = DT + ".INTL", TI = DTT + ".INTL";
      if (f.forma === "escolha") return qual(r, () => { const a = s() + 3, n = ent(r, 3, 6), sab = !!f.sabado; return { def: folha(r, ["EQUIPE", "INÍCIO", "DIAS", "TERMINA"], [["Azul", a, n, ""]], "E3", { C3: SD }), F: [T(I, "C3", "D3", sab ? 17 : 11), T(I, "C3", "D3", 1), T(I, "C3", "D3-1", sab ? 17 : 11)], troca: { A: sd(a), N: n, K: sab ? 17 : 11 } }; });
      if (f.cada) return faz(r, () => { const a = s() + 4, K = mistura(r, [11, 17, 1]); if (K[0] === 1) [K[0], K[1]] = [K[1], K[0]]; return { def: col(r, ["EQUIPE", "INÍCIO", "FOLGA", "TERMINA"], ["Azul", "Verde", "Roxa"].map((g, i) => [g, a, K[i], ""]), "E", { "C3:C5": SD, "E3:E5": SD }), F: [T(I, "C3", 2, "D3"), T(DT, "C3", 2, "D3"), T(I, "C3", "D3", 2)] }; });
      if (f.loja) return faz(r, () => { const a = s() + ent(r, 0, 4), b = a + ent(r, 9, 20); return { def: marca(folha(r, ["LOJA", "DE", "ATÉ", "ABRE"], [["Forja", a, b, ""]], "E3", { "C3:D3": SD }), ["E3"]), F: [T(TI, "C3", "D3", 11), T(DTT, "C3", "D3"), "=D3-C3+1", T(TI, "C3", "D3", 1) + "-1"] }; }, null, 1);
      return faz(r, () => { const a = s() + 3; return { def: marca(folha(r, ["EQUIPE", "INÍCIO", "DIAS", "TERMINA"], [["Azul", a, ent(r, 4, 9), ""]], "E3", { C3: SD, E3: SD }), ["E3"]), F: [T(I, "C3", "D3", 11), T(I, "C3", "D3", 1), T(DT, "C3", "D3", 11), T(I, "C3", "D3", 17)] }; }, null, 1);
    },
    seteDig(r, f) {
      const s = SEG + ent(r, 0, 12) * 7, [K, K2, K3] = nomes(r, 3, FOLGAS.map((q) => q[0])).map((n) => FOLGAS.find((q) => q[0] === n)), TI = DTT + ".INTL", q = (t) => '"' + t + '"', Lin = (rot, ate) => marca(folha(r, [rot, "DE", "ATÉ", "DIAS"], [["Março", s, ate, ""]], "E3", { "C3:D3": SD }), ["E3"]);
      if (f.forma === "escolha") { if (f.le) { const M = (x) => x[0][0].toUpperCase() + x[0].slice(1), d = Lin("LOJA", s + 13); d.abas[0].cel.B3 = "Forja"; const F = T(TI, "C3", "D3", q(K[1])); return veja(d, [poe(F)], mistura(r, [M(K), M(K2), M(K3)]), M(K), { cols: 6, fica: ["E3", 10], folga: K, troca: { K: K[1] } }); } const t = um(r, ["1000000", "0001000", "0000001"]), n = 13; return quanto(r, Lin("LOJA", s + n), T(TI, "C3", "D3", q(t)), [10, 2], { cols: 6, troca: { K: t } }); }
      if (f.aula) { const dias = um(r, [["segunda, quarta e sexta", "0101011"], ["terça e quinta", "1010111"]]), k = ent(r, 3, 6), d = marca(folha(r, ["CURSO", "INÍCIO", "FALTAM", "ACABA"], [["Forja", s + (dias[1][0] === "0" ? 0 : 1), k, ""]], "E3", { C3: SD, E3: SD }), ["E3"]), I = DT + ".INTL"; return escreve(r, d, T(I, "C3", "D3", q(dias[1])), [T(I, "C3", "D3", q(vira(dias[1]))), T(I, "C3", "D3", dias[1]), T(DT, "C3", "D3")], { x: { cols: 6, troca: { X: dias[0], N: k } } }); }
      return faz(r, () => { const a = s + ent(r, 0, 4), b = a + ent(r, 8, 18), d = marca(folha(r, ["LOJA", "DE", "ATÉ", "ABRE"], [["Forja", a, b, ""]], "E3", { "C3:D3": SD }), ["E3"]), x = um(r, [["segunda", "1000000"], ["quarta", "0010000"], ["domingo", "0000001"]]); return { def: d, F: [T(TI, "C3", "D3", q(x[1])), T(TI, "C3", "D3", q(vira(x[1]))), T(TI, "C3", "D3", x[1]), T(DTT, "C3", "D3")], troca: { X: x[0] } }; }, null, 1);
    },
    fimMes(r, f) {
      const G = nomes(r, 3, GENTE), dia = () => D(2027, ent(r, 1, 11), ent(r, 3, 27)), F0 = (a) => "FIMMÊS(C3;" + a + ")";
      if (f.forma === "escolha") return qual(r, () => { const m = um(r, [1, 3, 5, 8, 10]), a = D(2027, m, ent(r, 5, 25)); return { def: folha(r, ["NOTA", "COMPRA", "VENCE"], [["N1", a, ""]], "D3", { C3: DMA }), F: ["=" + F0(f.este ? 0 : 1), "=" + F0(f.este ? 1 : 0), "=" + F0(f.este ? 0 : 1) + "+1"], troca: { A: dt(a) } }; }, DMA);
      if (f.primeiro) return faz(r, () => ({ def: col(r, ["NOME", "MATRÍCULA", "COMEÇA"], G.map((g) => [g, dia(), ""]), "D", { "C3:D5": DMA }), F: ["=" + F0(0) + "+1", "=" + F0(1) + "+1", "=" + F0(0)] }));
      return faz(r, () => ({ def: col(r, ["NOTA", "COMPRA", "VENCE"], G.map((g, i) => ["N" + (i + 1), dia(), ""]), "D", { "C3:D5": DMA }), F: ["=" + F0(1), "=" + F0(0), "=C3+30"] }));
    },
    somaMes(r, f) {
      const G = nomes(r, 3, GENTE);
      if (f.forma === "escolha") return f.curto ? qual(r, () => { const m = um(r, [1, 3, 5, 8, 10]), a = D(2027, m, 31), n = m === 1 ? 1 : um(r, m === 3 ? [1, 3] : m === 5 ? [1, 4] : m === 8 ? [1, 3] : [1]); return { def: folha(r, ["PLANO", "INÍCIO", "ACABA"], [[G[0], a, ""]], "D3", { C3: DMA }), F: ["=DATAM(C3;" + n + ")", "=DATAM(C3;" + n + ")+1", "=DATAM(C3;" + n + ")-1"], troca: { A: dt(a), N: n } }; }, DMA) : qual(r, () => { const a = D(2027, ent(r, 1, 5), ent(r, 5, 25)), n = ent(r, 3, 6); return { def: folha(r, ["PLANO", "INÍCIO", "ACABA"], [[G[0], a, ""]], "D3", { C3: DMA }), F: ["=DATAM(C3;" + n + ")", "=C3+" + n * 30, "=C3+" + n], troca: { A: dt(a), N: n } }; }, DMA);
      if (f.antes) { const n = um(r, [2, 3, 4]); return faz(r, () => ({ def: col(r, ["PLANO", "VENCE", "AVISAR"], G.map((g) => [g, D(2027, ent(r, 6, 12), ent(r, 2, 28)), ""]), "D", { "C3:D5": DMA }), F: ["=DATAM(C3;-" + n + ")", "=DATAM(C3;" + n + ")", "=C3-" + n], troca: { N: n } })); }
      return faz(r, () => ({ def: col(r, ["PLANO", "INÍCIO", "MESES", "ACABA"], G.map((g) => [g, D(2027, ent(r, 1, 9), ent(r, 2, 28)), um(r, [6, 12, 18]), ""]), "E", { "C3:C5": DMA, "E3:E5": DMA }), F: ["=DATAM(C3;D3)", "=C3+D3*30", "=C3+D3"] }));
    },
    anosComp(r, f) {
      const G = nomes(r, 3, GENTE), HO = D(2027, 3, 5), F0 = (u) => '=DATADIF(C3;$F$3;"' + u + '")', lado = ["DATA", HO]; lado.nf = DMA; const antes = () => D(2027 - ent(r, 3, 15), ent(r, 4, 12), ent(r, 1, 28)), ja = () => D(2027 - ent(r, 3, 15), um(r, [1, 2]), ent(r, 1, 28));
      if (f.forma === "escolha") { const a = antes(), d = folha(r, ["NOME", "ENTROU", "ATÉ", "TEMPO"], [[G[0], a, HO, ""]], "E3", { "C3:D3": DMA }), z = calcula(d, '=DATADIF(C3;D3;"Y")', "E3"), F = '=DATADIF(C3;D3;"' + (f.sobra ? "YM" : "Y") + '")'; return quanto(r, d, F, f.sobra ? [z * 12 + calcula(d, F, "E3"), z] : [z + 1, z * 12], { cols: 6, troca: { A: dt(a) } }); }
      if (f.sobra) return faz(r, () => ({ def: col(r, ["NOME", "ENTROU", "SOBRAM"], G.map((g) => [g, antes(), ""]), "D", { "C3:C5": DMA }, lado), F: [F0("YM"), F0("M"), F0("Y")] }));
      return faz(r, () => ({ def: col(r, ["NOME", "NASCEU", "IDADE"], mistura(r, [antes(), antes(), ja()]).map((v, i) => [G[i], v, ""]), "D", { "C3:C5": DMA }, lado), F: [F0("Y"), "=ANO($F$3)-ANO(C3)", F0("M")] }));
    },
    semanaIso(r, f) {
      const dia = () => D(2027, ent(r, 1, 11), ent(r, 1, 28)), G = ["E1", "E2", "E3"];
      if (f.forma === "escolha") { const a = f.jan ? D(2027, 1, um(r, [1, 2, 3])) : dia(), d = folha(r, ["ENTREGA", "DIA", "SEMANA"], [["E1", a, ""]], "D3", { C3: DMA }), F = "=NÚMSEMANAISO(C3)", v = calcula(d, F, "D3"), w = calcula(d, "=NÚMSEMANA(C3)", "D3"); return quanto(r, d, F, [w === v ? v + 1 : w, f.jan ? 52 : v - 1], { cols: 6, troca: { A: dt(a) } }); }
      if (f.etiqueta) return faz(r, () => ({ def: col(r, ["ENTREGA", "DIA", "ETIQUETA"], G.map((g) => [g, dia(), ""]), "D", { "C3:C5": DMA }), F: ['="S"&NÚMSEMANAISO(C3)', '="S"+NÚMSEMANAISO(C3)', '="S"&NÚMSEMANA(C3)'] }));
      return faz(r, () => ({ def: col(r, ["ENTREGA", "DIA", "SEMANA"], G.map((g) => [g, dia(), ""]), "D", { "C3:C5": DMA }), F: ["=NÚMSEMANAISO(C3)", "=NÚMSEMANA(C3)", "=DIA.DA.SEMANA(C3)"] }));
    }
  });

  CA1.BLOCOS.push({
    id: "E17", encontro: 17, nome: "Prazos e calendários", titulo: "Relojoaria do Reino",
    comandos: {
      diaTrab: { nome: "Prazo em dias úteis", licao: "e17-diatrabalho", teclas: "=DIATRABALHO(…)", golpe: ["Pêndulo", "corte", "DIATRABALHO"], bicho: "ogro", vilao: "Ogro do Fim de Semana", outros: [["placa", "Placa do Prazo"]],
        faz: "Conta só segunda a sexta, a partir do dia seguinte.", onde: "Prazo de entrega, resposta a cliente.", dica: "Sábado e domingo não contam, e o dia do início também não.", porque: "A data vem primeiro, e os dias depois. Somar com + conta o fim de semana." },
      feriados: { nome: "Pular também os feriados", licao: "e17-feriados", teclas: "DIATRABALHO + lista", golpe: ["Sino", "chuva", "Feriados"], bicho: "fantasma", vilao: "Fantasma do Feriado", outros: [["ogro", "Ogro da Lista Solta"]],
        faz: "O terceiro pedaço é a lista de feriados.", onde: "Obra, recurso, entrega perto de feriado.", dica: "O Excel não sabe os feriados sozinho. Ao descer, a lista pode andar?", porque: "Trave a lista com $. Sem isso, as linhas de baixo leem células vazias e trabalham no feriado." },
      corrente: { nome: "Uma tarefa puxa a outra", licao: "e17-corrente", teclas: "=DIATRABALHO(fim;1)", golpe: ["Engrenagem", "raio", "Corrente"], bicho: "centolinha", vilao: "Centolinha das Tarefas", outros: [["torre", "Torre do Cronograma"]],
        faz: "O início de uma tarefa sai do fim da anterior.", onde: "Cronograma de obra ou de projeto.", dica: "A de cima termina na sexta. Qual é o próximo dia útil?", porque: "Só a primeira data é digitada. O resto é fórmula, e atraso em cima empurra tudo." },
      paraTras: { nome: "Contar para trás", licao: "e17-para-tras", teclas: "=DIATRABALHO(…;-n)", golpe: ["Ampulheta", "corte", "Para trás"], bicho: "repeteco", vilao: "Repeteco do Atraso", outros: [["fantasma", "Fantasma da Véspera"]],
        faz: "Do dia da entrega, acha o dia de começar.", onde: "Festa, prova, entrega marcada.", dica: "O calendário anda para que lado?", porque: "Com sinal de menos nos dias, DIATRABALHO volta e também pula o fim de semana." },
      quantosUteis: { nome: "Quantos dias úteis há no meio", licao: "e17-quantos", teclas: "=DIATRABALHOTOTAL(…)", golpe: ["Ábaco", "raio", "DIATRABALHOTOTAL"], bicho: "meio", vilao: "Meio-a-Meio dos Dias", outros: [["oca", "Boca Oca do Calendário"]],
        faz: "Conta os dias úteis entre duas datas, com as duas dentro.", onde: "Dias trabalhados, duração de obra.", dica: "De segunda a sexta são quantos dias de trabalho?", porque: "Subtrair esquece o primeiro dia e conta o fim de semana. Início vem primeiro, e fim depois." },
      folgaIntl: { nome: "A equipe que trabalha no sábado", licao: "e17-intl", teclas: ".INTL e o código", golpe: ["Escala", "chuva", ".INTL"], bicho: "guarda", vilao: "Guarda do Sábado", outros: [["trocaletra", "Trocaletra do Código"]],
        faz: "O código diz quais dias são de folga.", onde: "Loja, hospital, equipe com escala própria.", dica: "1 é o normal, 11 folga só domingo, 17 só sábado.", porque: "Só a versão .INTL entende o código. Sem .INTL, o Excel acha que o 11 é um feriado." },
      seteDig: { nome: "Folga em qualquer dia", licao: "e17-sete-digitos", teclas: "\"1100000\"", golpe: ["Sete Selos", "corte", "7 dígitos"], bicho: "trocaletra", vilao: "Trocaletra dos Sete Dígitos", outros: [["risquinho", "Risquinho sem Aspas"]],
        faz: "Sete dígitos, de segunda a domingo: 1 folga, 0 trabalha.", onde: "Restaurante, barbearia, curso.", dica: "O primeiro dígito é a segunda-feira. O último é o domingo.", porque: "O 1 marca a folga, e não o trabalho. O texto vai entre aspas." },
      fimMes: { nome: "O último dia do mês", licao: "e17-fimmes", teclas: "=FIMMÊS(…)", golpe: ["Lua Cheia", "raio", "FIMMÊS"], bicho: "oca", vilao: "Boca Oca do Fim do Mês", outros: [["ogro", "Ogro do Dia 31"]],
        faz: "Acha o último dia do mês, com 28, 30 ou 31.", onde: "Boleto, folha de pagamento, início de turma.", dica: "0 é este mês, e 1 é o próximo.", porque: "FIMMÊS sabe quantos dias o mês tem. Somar 1 ao fim do mês dá o dia primeiro." },
      somaMes: { nome: "Somar meses", licao: "e17-datam", teclas: "=DATAM(…)", golpe: ["Calendário", "chuva", "DATAM"], bicho: "bruxa", vilao: "Bruxa dos Meses", outros: [["repeteco", "Repeteco dos 30 Dias"]],
        faz: "Anda meses inteiros e mantém o dia.", onde: "Garantia, contrato, assinatura.", dica: "Nem todo mês tem 30 dias.", porque: "DATAM mantém o dia. Se ele não existe no mês, para no último. Com menos, anda para trás." },
      anosComp: { nome: "Anos e meses completos", licao: "e17-datadif", teclas: "=DATADIF(…)", golpe: ["Velas", "corte", "DATADIF"], bicho: "torre", vilao: "Torre dos Aniversários", outros: [["fantasma", "Fantasma da Idade"]],
        faz: "Conta só anos ou meses que já se completaram.", onde: "Idade, tempo de casa.", dica: "O aniversário deste ano já passou?", porque: "Subtrair os anos ignora o aniversário. \"Y\" dá anos, \"M\" meses ao todo, \"YM\" os meses que sobram." },
      semanaIso: { nome: "A semana do ano", licao: "e17-semana", teclas: "=NÚMSEMANAISO(…)", golpe: ["Roda", "raio", "NÚMSEMANAISO"], bicho: "senhor", vilao: "Senhor das Semanas", outros: [["meio", "Meio-a-Meio da Semana"]],
        faz: "Dá o número da semana que a indústria usa.", onde: "Etiqueta de lote, entrega para fábrica.", dica: "Na ISO, a semana começa na segunda.", porque: "NÚMSEMANA começa no domingo e chama 1º de janeiro de semana 1. A ISO pode deixar esse dia na 53." }
    },
    situacoes: {
      diaTrab: [
        { id: "17a1", tipo: "diaTrab", forma: "fazer", cfg: {}, cena: ["Ninguém trabalha no sábado nem no domingo."], pergunta: "Quando cada serviço termina, em dias úteis?" },
        { id: "17a2", tipo: "diaTrab", forma: "escolha", cfg: {}, cena: ["Começa {A} e leva {N} dias úteis."], pergunta: "Que dia termina?" },
        { id: "17a3", tipo: "diaTrab", forma: "fazer", cfg: { fixo: 1 }, cena: ["Todo pedido tem resposta em {N} dias úteis."], pergunta: "Até quando responder cada um?" },
        { id: "17a4", tipo: "diaTrab", forma: "fazer", cfg: { geral: 1 }, cena: ["A conta está certa, mas aparecem números no lugar das datas."], pergunta: "Faça as datas aparecerem.", dica: "Toda data é um número. Falta o formato.", porque: "O valor está certo. Só o formato da célula é que está em Geral." }
      ],
      feriados: [
        { id: "17b1", tipo: "feriados", forma: "fazer", cfg: {}, cena: ["Cada obra leva {N} dias úteis, e há um feriado em F3."], pergunta: "Quando cada uma termina?" },
        { id: "17b2", tipo: "feriados", forma: "escolha", cfg: {}, cena: ["A obra leva {N} dias úteis, e a fórmula lê o feriado de F3."], pergunta: "Que dia termina?" },
        { id: "17b3", tipo: "feriados", forma: "escolha", cfg: { sem: 1 }, cena: ["Alguém escreveu =DIATRABALHO(C3;{N}) e esqueceu do feriado."], pergunta: "Que data aparece?", dica: "Sem a lista, o Excel só pula sábado e domingo." },
        { id: "17b4", tipo: "feriados", forma: "fazer", cfg: { dois: 1 }, cena: ["Cada obra leva {N} dias úteis. São dois feriados, em F3 e F4."], pergunta: "Quando cada uma termina?" },
        { id: "17b5", forma: "situacao", roteiro: "e17-sit-prazo-final" }
      ],
      corrente: [
        { id: "17c1", tipo: "corrente", forma: "fazer", cfg: {}, cena: ["{Y} só começa no dia útil depois que {X} termina."], pergunta: "Escreva o INÍCIO e o FIM." },
        { id: "17c2", tipo: "corrente", forma: "escolha", cfg: {}, cena: ["Tudo está ligado por fórmulas. {X} vai levar {N} dias, e não 4."], pergunta: "Quando {Y} termina agora?" },
        { id: "17c4", tipo: "corrente", forma: "escolha", cfg: { liga: 1 }, cena: ["Em D4 vai entrar =DIATRABALHO(E3;1). Veja quando {X} termina."], pergunta: "Que dia {Y} começa?" },
        { id: "17c3", tipo: "corrente", forma: "fazer", cfg: { feriado: 1 }, cena: ["A segunda tarefa começa no dia útil seguinte. Há feriado em F3."], pergunta: "Escreva o INÍCIO e o FIM." }
      ],
      paraTras: [
        { id: "17d1", tipo: "paraTras", forma: "fazer", cfg: {}, cena: ["O dia da ENTREGA já está marcado."], pergunta: "Quando começar cada uma, em dias úteis?" },
        { id: "17d2", tipo: "paraTras", forma: "escolha", cfg: {}, cena: ["A entrega é {A}, e são {N} dias úteis de preparo."], pergunta: "Que dia começar?" },
        { id: "17d3", tipo: "paraTras", forma: "fazer", cfg: { aviso: 1 }, cena: ["A turma precisa de aviso 2 dias úteis antes. Há feriado em F3."], pergunta: "Quando avisar cada turma?" },
        { id: "17d4", forma: "situacao", roteiro: "e17-sit-compra" }
      ],
      quantosUteis: [
        { id: "17e1", tipo: "quantosUteis", forma: "fazer", cfg: {}, cena: ["Agora a pergunta é quantos dias, e não que dia."], pergunta: "Quantos dias úteis teve cada obra?" },
        { id: "17e2", tipo: "quantosUteis", forma: "escolha", cfg: { curto: 1 }, cena: ["A obra foi de {A} a {B}."], pergunta: "Quantos dias úteis são?" },
        { id: "17e3", tipo: "quantosUteis", forma: "escolha", cfg: {}, cena: ["A obra foi de {A} a {B}."], pergunta: "Quantos dias úteis são?", dica: "Conte o primeiro dia, e pule o sábado e o domingo." },
        { id: "17e4", tipo: "quantosUteis", forma: "fazer", cfg: { feriado: 1 }, cena: ["Ninguém trabalhou no feriado de F3."], pergunta: "Quantos dias úteis teve cada obra?" }
      ],
      folgaIntl: [
        { id: "17f1", tipo: "folgaIntl", forma: "fazer", cfg: {}, cena: ["A equipe só folga no domingo. O código é 11."], pergunta: "Quando ela termina?" },
        { id: "17f2", tipo: "folgaIntl", forma: "escolha", cfg: {}, cena: ["Começa {A} e leva {N} dias. O código {K} folga só no domingo."], pergunta: "Que dia termina?" },
        { id: "17f3", tipo: "folgaIntl", forma: "fazer", cfg: { cada: 1 }, cena: ["Cada equipe leva 2 dias. A FOLGA de cada uma está em D."], pergunta: "Quando cada uma termina?" },
        { id: "17f4", tipo: "folgaIntl", forma: "escolha", cfg: { sabado: 1 }, cena: ["Começa {A} e leva {N} dias. O código {K} folga só no sábado."], pergunta: "Que dia termina?" },
        { id: "17f5", tipo: "folgaIntl", forma: "fazer", cfg: { loja: 1 }, cena: ["A loja só fecha no domingo."], pergunta: "Quantos dias ela abre nesse período?" }
      ],
      seteDig: [
        { id: "17g1", tipo: "seteDig", forma: "fazer", cfg: {}, cena: ["A loja só fecha na {X}."], pergunta: "Quantos dias ela abre nesse período?" },
        { id: "17g2", tipo: "seteDig", forma: "escolha", cfg: { le: 1 }, cena: ["O texto da folga é \"{K}\"."], pergunta: "Que dias são de folga?" },
        { id: "17g3", tipo: "seteDig", forma: "escolha", cfg: {}, cena: ["O período tem 14 dias, e a folga é \"{K}\"."], pergunta: "Quantos dias de trabalho?" },
        { id: "17g4", tipo: "seteDig", forma: "fazer", cfg: { aula: 1 }, cena: ["Só há aula de {X}, e ainda faltam {N} aulas depois do início."], pergunta: "Quando o curso acaba?" },
        { id: "17g5", forma: "situacao", roteiro: "e17-sit-barbearia" }
      ],
      fimMes: [
        { id: "17h1", tipo: "fimMes", forma: "fazer", cfg: {}, cena: ["Cada nota vence no último dia do mês seguinte ao da compra."], pergunta: "Quando vence cada uma?" },
        { id: "17h2", tipo: "fimMes", forma: "escolha", cfg: {}, cena: ["A compra foi em {A}. Em D3 vai entrar =FIMMÊS(C3;1)."], pergunta: "Que data aparece?" },
        { id: "17h3", tipo: "fimMes", forma: "fazer", cfg: { primeiro: 1 }, cena: ["A turma começa no dia primeiro do mês seguinte à matrícula."], pergunta: "Quando cada um começa?" },
        { id: "17h4", tipo: "fimMes", forma: "escolha", cfg: { este: 1 }, cena: ["A compra foi em {A}. Em D3 vai entrar =FIMMÊS(C3;0)."], pergunta: "Que data aparece?" },
        { id: "17h5", forma: "situacao", roteiro: "e17-sit-pagamento" }
      ],
      somaMes: [
        { id: "17i1", tipo: "somaMes", forma: "fazer", cfg: {}, cena: ["Cada plano dura alguns meses inteiros."], pergunta: "Quando acaba cada um?" },
        { id: "17i2", tipo: "somaMes", forma: "escolha", cfg: {}, cena: ["Começa em {A}. Em D3 vai entrar =DATAM(C3;{N})."], pergunta: "Que data aparece?" },
        { id: "17i3", tipo: "somaMes", forma: "escolha", cfg: { curto: 1 }, cena: ["Começa em {A}. Em D3 vai entrar =DATAM(C3;{N})."], pergunta: "Que data aparece?", dica: "Esse mês tem dia 31?" },
        { id: "17i4", tipo: "somaMes", forma: "fazer", cfg: { antes: 1 }, cena: ["O cliente quer aviso {N} meses antes do vencimento."], pergunta: "Quando avisar cada um?" },
        { id: "17i5", forma: "situacao", roteiro: "e17-sit-garantia" }
      ],
      anosComp: [
        { id: "17j1", tipo: "anosComp", forma: "fazer", cfg: {}, cena: ["Só vale quem já fez aniversário."], pergunta: "Que idade cada um tem na data de F3?" },
        { id: "17j2", tipo: "anosComp", forma: "escolha", cfg: {}, cena: ["Entrou em {A}, e hoje é 05/03/2027. A fórmula usa \"Y\"."], pergunta: "Quantos anos completos?" },
        { id: "17j3", tipo: "anosComp", forma: "escolha", cfg: { sobra: 1 }, cena: ["Entrou em {A}, e hoje é 05/03/2027. A fórmula usa \"YM\"."], pergunta: "Quanto aparece?", dica: "YM esquece os anos e conta só os meses que sobram." },
        { id: "17j4", tipo: "anosComp", forma: "fazer", cfg: { sobra: 1 }, cena: ["Os anos já foram contados à parte."], pergunta: "Quantos meses sobram além dos anos?" }
      ],
      semanaIso: [
        { id: "17k1", tipo: "semanaIso", forma: "fazer", cfg: {}, cena: ["O cliente é uma fábrica e usa a semana ISO."], pergunta: "Em que semana fica cada entrega?" },
        { id: "17k2", tipo: "semanaIso", forma: "escolha", cfg: { jan: 1 }, cena: ["A entrega é em {A}. Em D3 vai entrar =NÚMSEMANAISO(C3)."], pergunta: "Que semana aparece?", dica: "Em 2027, a primeira segunda-feira é dia 4." },
        { id: "17k3", tipo: "semanaIso", forma: "fazer", cfg: { etiqueta: 1 }, cena: ["A etiqueta é a letra S colada na semana ISO, como S12."], pergunta: "Escreva cada etiqueta." }
      ]
    },
    fases: [
      { nome: "Praça do Relógio", parte: "Dias úteis", reg: 0, lugar: 1, novos: ["diaTrab", "feriados"], bichos: ["ogro", "fantasma", "placa"], lutas: [["diaTrab", "17a1", 0], ["diaTrab", "17a2", 1], ["feriados", "17b1", 0], ["feriados", "17b2", 1], ["diaTrab", "17a4", 1], ["somaDias", "*", 2], ["feriados", "17b3", 1]], chefe: { nome: "Fantasma do Feriado", bicho: "fantasma", rodadas: [["diaTrab", "17a3"], ["feriados", "17b4"], ["feriados", "17b5"]] } },
      { nome: "Oficina das Engrenagens", parte: "Dias úteis", reg: 0, lugar: 6, novos: ["corrente", "paraTras"], bichos: ["centolinha", "repeteco", "torre"], lutas: [["corrente", "17c1", 0], ["corrente", "17c2", 1], ["paraTras", "17d1", 0], ["paraTras", "17d2", 1], ["semana", "*", 2], ["corrente", "17c4", 1]], chefe: { nome: "Centolinha das Tarefas", bicho: "centolinha", rodadas: [["corrente", "17c3"], ["paraTras", "17d3"], ["paraTras", "17d4"]] } },
      { nome: "Quartel das Escalas", parte: "Cada equipe, sua folga", reg: 1, lugar: 9, novos: ["quantosUteis", "folgaIntl", "seteDig"], bichos: ["meio", "guarda", "trocaletra"], lutas: [["quantosUteis", "17e1", 0], ["quantosUteis", "17e2", 1], ["folgaIntl", "17f1", 0], ["folgaIntl", "17f2", 1], ["seteDig", "17g2", 0], ["seteDig", "17g1", 1], ["quantosUteis", "17e3", 1], ["somaDuas", "*", 2], ["seteDig", "17g3", 1]], chefe: { nome: "Guarda do Sábado", bicho: "guarda", rodadas: [["quantosUteis", "17e4"], ["folgaIntl", "17f3"], ["seteDig", "17g4"], ["folgaIntl", "17f5"]] } },
      { nome: "Torre das Luas", parte: "Meses, anos e semanas", reg: 2, lugar: 8, novos: ["fimMes", "somaMes"], bichos: ["oca", "bruxa", "ogro"], lutas: [["fimMes", "17h1", 0], ["fimMes", "17h2", 1], ["somaMes", "17i1", 0], ["somaMes", "17i2", 1], ["fimMes", "17h4", 1], ["filaSes", "*", 2], ["somaMes", "17i3", 1]], chefe: { nome: "Bruxa dos Meses", bicho: "bruxa", rodadas: [["fimMes", "17h3"], ["somaMes", "17i4"], ["fimMes", "17h5"], ["somaMes", "17i5"]] } },
      { nome: "Salão dos Aniversários", parte: "Meses, anos e semanas", reg: 2, lugar: 3, novos: ["anosComp", "semanaIso"], bichos: ["torre", "senhor", "meio"], lutas: [["anosComp", "17j1", 0], ["anosComp", "17j2", 1], ["semanaIso", "17k1", 0], ["semanaIso", "17k2", 1], ["anosComp", "17j3", 1], ["bdExato", "*", 2]], chefe: { nome: "Torre dos Aniversários", bicho: "torre", rodadas: [["anosComp", "17j4"], ["semanaIso", "17k3"], ["anosComp", "*"]] } },
      { nome: "O Coração do Relógio", parte: "Tudo junto", reg: 3, lugar: 5, novos: [], bichos: ["ogro", "centolinha", "guarda", "oca"], semNome: true, lutas: [["paraTras", "*", 2], ["seteDig", "*", 2], ["subTot", "*", 2], ["somaMes", "*", 2], ["quantosUteis", "*", 2]], chefe: { nome: "Senhor do Tempo", bicho: "senhor", rodadas: [["feriados", "*"], ["folgaIntl", "*"], ["fimMes", "*"], ["anosComp", "*"], ["corrente", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
