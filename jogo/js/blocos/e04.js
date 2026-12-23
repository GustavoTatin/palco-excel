/* Bloco 4 · E04 Aparência e formatos. Mesma receita: a resposta certa é o que o caminho ideal produz no motor, e formato nunca muda o valor. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, end = Me.end, P = raiz.PlanilhaPalco;
  const { ent, um, mistura, lista, nomes, um1, pede, veja, GENTE } = CA1.KIT, FEIRA = ["Vela", "Corda", "Sino", "Balde", "Sela", "Lança", "Chave", "Manto", "Prego", "Bota"];
  const faixaC = (c, a, b) => end(a, c) + ":" + end(b, c), em = (e, nome) => ({ em: e, nome: nome || "Selecionar " + e }), op = (n, nome) => nome ? { op: n, nome } : { op: n };
  const nf = (f, nome) => ({ nf: f, nome }), fmt = (o, nome) => ({ fmt: o, nome });
  const REAIS = "Ctrl+Shift+$", PORC = "Ctrl+Shift+%", MIL = "Ctrl+Shift+!", HORA = "Ctrl+Shift+@", GERAL = "Ctrl+Shift+~", MAIS = op("maisCasas"), MENOS = op("menosCasas"), CC = "Ctrl+C", CV = "Ctrl+V";
  const CURTA = nf("dd/mm/yyyy", "Data Abreviada"), LONGA = nf('dddd, d "de" mmmm "de" yyyy', "Data Completa"), VERMELHO = nf("#,##0;[Red]-#,##0", "Formato: negativo em vermelho"), AMARELO = fmt({ fundo: "amarelo" }, "Cor de Preenchimento"), BORDAS = fmt({ borda: true }, "Todas as Bordas"), QUEBRA = fmt({ quebra: true }, "Quebrar Texto"), GIRA = fmt({ gira: 90 }, "Girar para Cima"), FONTE = fmt({ mini: true }, "Diminuir a fonte"), SOLTO = fmt({ alinha: "centroSelecao" }, "Centralizar seleção"), MESCLA = op("mescla"), DESMESCLA = op("desmescla");
  const cola = (t) => ({ cola: t }), nu = (v) => v.toLocaleString("pt-BR", { maximumFractionDigits: 6, useGrouping: false }), reais = (v) => P.formata(v, '"R$" #,##0.00');
  const lisa = (d, cs) => { cs.forEach((c) => { delete d.tom[end(1, c)]; }); return d; }, sorteio = (r, a, b, casas) => +(a + r() * (b - a)).toFixed(casas || 0), outras = (r, certa, L) => mistura(r, [certa].concat(L.filter((x, i, T) => x !== certa && T.indexOf(x) === i).slice(0, 2)));

  Object.assign(CA1.TIPOS_PROBLEMA, {
    destaque(r, f) {
      const G = nomes(r, 4, FEIRA), d = lista(r, ["ITENS", "OBS"], G.map((g, i) => [g, ["2 caixas", "do reino", "", "urgente"][i]])), def = um1(d), y = d.l; lisa(d, [1, 2]); def.selecao = end(1, 1) + ":" + end(1, 2); def.cursor = end(1, 1);
      if (f.forma === "viu") { const W = um(r, [["Ctrl+N", "Negrito"], ["Ctrl+I", "Itálico"], ["Ctrl+S", "Sublinhado"], ["Ctrl+5", "Tachado"]]); return veja(def, [W[0]], outras(r, W[1], mistura(r, ["Negrito", "Itálico", "Sublinhado", "Tachado"])), W[1]); }
      if (f.forma === "escolha") { def.cursor = def.selecao = end(y, 1); return veja(def, ["Ctrl+S"], mistura(r, ["Fica sublinhada", "O arquivo é salvo", "Fica riscada"]), "Fica sublinhada", { troca: { X: G[0] } }); }
      if (f.risca) { const k = ent(r, 0, 3), z = (k + ent(r, 1, 3)) % 4, q = em(end(y + k, 1), "Clicar em " + G[k]); def.cursor = def.selecao = end(1, 1); return pede(def, [q, "Ctrl+5"], { baralho: mistura(r, [q, em(end(y + z, 1), "Clicar em " + G[z]), "Ctrl+5", "Delete"]), troca: { X: G[k] } }); }
      const t = f.obs ? "Ctrl+I" : "Ctrl+N"; if (f.obs) { def.selecao = faixaC(2, y, y + 3); def.cursor = end(y, 2); } return pede(def, [t], { baralho: mistura(r, ["Ctrl+N", "Ctrl+I", "Ctrl+S", "Ctrl+5"]) });
    },
    fundo(r, f) {
      const G = nomes(r, 5, FEIRA), k = ent(r, 0, 4), z = (k + ent(r, 1, 4)) % 5, L = G.map((g, i) => { const m = ent(r, 5, 20); return [g, i === k || (f.f4 && i === z) ? m - ent(r, 1, 4) : m + ent(r, 1, 30), m]; }), d = lista(r, ["PEÇA", "TEM", "MÍNIMO"], L), def = um1(d), y = d.l, lin = (i) => end(y + i, 1) + ":" + end(y + i, 3);
      if (f.bordas) { def.selecao = end(1, 1) + ":" + end(y + 4, 3); def.cursor = end(1, 1); return pede(def, [BORDAS], { baralho: mistura(r, [BORDAS, op("grade"), AMARELO, "Ctrl+S"]) }); }
      if (f.f4) { def.selecao = lin(k); def.cursor = end(y + k, 1); const q = em(lin(z), "Selecionar " + G[z]); return pede(def, [AMARELO, q, "F4"], { baralho: mistura(r, [AMARELO, q, "F4", CC]), troca: { A: G[k], B: G[z] } }); }
      if (f.forma === "escolha") { def.selecao = lin(k); def.cursor = end(y + k, 1); const n = L[k][2] + ent(r, 5, 20); return veja(def, [AMARELO, em(end(y + k, 2)), { txt: String(n) }, "Enter"], mistura(r, ["Continua amarela", "Volta a ficar branca", "Muda de cor"]), "Continua amarela", { fica: [end(y + k, 2), n], troca: { X: G[k], N: n } }); }
      const q = em(lin(k), "Selecionar " + G[k]); def.cursor = end(1, 1); return pede(def, [q, AMARELO], { baralho: mistura(r, [q, em(lin(z), "Selecionar " + G[z]), AMARELO, BORDAS]) });
    },
    pincel(r, f) {
      const M = mistura(r, ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"]), c = {}, t = {}, est = { negrito: true, fundo: um(r, ["azul", "verde", "amarelo"]) }; if (est.fundo === "azul") est.cor = "branco"; [[1, 0], [4, 2]].forEach(([k, m]) => { for (let j = 0; j < 2; j++) { c[end(1, k + j)] = M[m + j]; for (let i = 0; i < 3; i++) { c[end(2 + i, k + j)] = ent(r, 10, 99); t[end(2 + i, k + j)] = "cheia"; } } }); const def = { abas: [{ nome: "Planilha1", cel: c, tom: t, fmt: { "B2:C2": est } }], cursor: "B2", selecao: "B2:C2" }, pin = (x) => ({ pincel: x, nome: "Pincel em " + x }), T = { A: M[0], B: M[2] };
      if (f.forma === "escolha") return veja(def, [pin("E2:F2")], mistura(r, [M[2], M[0], "Fica vazia"]), M[2], { cols: 6, fica: ["E2", M[2]], troca: T });
      if (f.forma === "viu") { const W = um(r, [[[pin("E2:F2")], "Só a aparência"], [[CC, em("E2"), CV], "Texto e aparência"], [[CC, em("E2"), cola("valores")], "Só o texto"]]); return veja(def, W[0], ["Só a aparência", "Só o texto", "Texto e aparência"], W[1], { cols: 6 }); }
      if (f.colar) { const q = em("E2:F2"); return pede(def, [CC, q, cola("formatos")], { cols: 6, baralho: mistura(r, [CC, q, cola("formatos"), CV]), troca: T }); }
      return pede(def, [pin("E2:F2")], { cols: 6, baralho: mistura(r, [pin("E2:F2"), pin("E3:F3"), "Ctrl+N", AMARELO]), troca: T });
    },
    moeda(r, f) {
      const G = nomes(r, 4, FEIRA), V = G.map(() => sorteio(r, 1, 60, um(r, [0, 1, 2]))), d = lista(r, ["ITEM", "QTD", "PREÇO"], G.map((g, i) => [g, ent(r, 2, 40), V[i]])), def = um1(d), y = d.l, fx = faixaC(3, y, y + 3), T = { V: nu(V[0]) }; def.selecao = fx; def.cursor = end(y, 3);
      if (f.texto) { const N = [ent(r, 5, 30), ent(r, 5, 30), ent(r, 5, 30)], k = ent(r, 0, 2), e = lista(r, ["ITEM", "PREÇO"], G.slice(0, 3).map((g, i) => [g, i === k ? "R$ " + N[i] : N[i]]).concat([["TOTAL", ""]])), D = um1(e), tot = N.reduce((a, b) => a + b, 0); D.cursor = end(y + 3, 2); return veja(D, [{ txt: "=SOMA(C3:C5)" }, "Enter"], outras(r, String(tot - N[k]), [String(tot), "0"]), String(tot - N[k]), { fica: [end(y + 3, 2), tot - N[k]], troca: { X: G[k] } }); }
      if (f.forma === "escolha") { def.selecao = def.cursor = end(y, 3); return veja(def, [REAIS], mistura(r, ["O número " + nu(V[0]), "O texto " + reais(V[0]), "Só o R$"]), "O número " + nu(V[0]), { fica: [end(y, 3), V[0]], troca: T }); }
      if (f.escolhe) { const q = em(fx, "Selecionar os preços"), z = em(faixaC(2, y, y + 3), "Selecionar as quantidades"); def.selecao = def.cursor = end(1, 1); return pede(def, [q, REAIS], { baralho: mistura(r, [q, z, REAIS, PORC]) }); }
      return pede(def, [REAIS], { baralho: mistura(r, [REAIS, PORC, MIL, GERAL]) });
    },
    porcento(r, f) {
      const G = nomes(r, 4, FEIRA), casa = f.casa || f.some, V = mistura(r, casa ? [.125, .075, .225, .375, .175, .025] : [.05, .1, .15, .2, .3, .5]).slice(0, 4), d = lista(r, ["ITEM", "DESCONTO"], G.map((g, i) => [g, V[i]])), def = um1(d), y = d.l; def.selecao = faixaC(2, y, y + 3); def.cursor = end(y, 2); const T = { V: nu(V[0]), P: P.formata(V[0], "0.0%") };
      if (f.some) { def.selecao = def.cursor; const c = P.formata(V[0], "0%"); return veja(def, [PORC], outras(r, c, [P.formata(V[0], "0.0%"), nu(V[0]) + "%"]), c, { ve: [def.cursor, c], troca: T }); }
      if (f.forma === "escolha") { const n = um(r, [3, 5, 8, 12, 20]); d.cel[end(y, 2)] = n; def.selecao = def.cursor; return veja(def, [PORC], outras(r, n * 100 + "%", [n + "%", nu(n / 100) + "%"]), n * 100 + "%", { ve: [def.cursor, n * 100 + "%"], troca: { N: n } }); }
      return pede(def, f.casa ? [PORC, MAIS] : [PORC], { baralho: mistura(r, [PORC, MAIS, MENOS, REAIS]), troca: T });
    },
    milhar(r, f) {
      const C = nomes(r, 3, ["Suzano", "Mogi", "Poá", "Arujá", "Itaquá"]), d = lista(r, ["CIDADE", f.casas || f.forma === "escolha" ? "GASTO" : "GENTE"], C.map((c) => [c, f.casas || f.forma === "escolha" ? sorteio(r, 1200, 99000, 3) : ent(r, 12000, 480000)])), def = um1(d), y = d.l; def.selecao = faixaC(2, y, y + 2); def.cursor = end(y, 2);
      if (f.soma) { const a = ent(r, 10, 40), b = ent(r, 10, 40), e = lista(r, ["ITEM", "VALOR"], [["Pão", a + .4], ["Mel", b + .4], ["TOTAL", "=SUM(C3:C4)"]]), D = um1(e), s = String(a + b + 1); D.cel = e.cel; D.abas[0].nf = { "C3:C5": "0.0" }; D.selecao = "C3:C5"; D.cursor = "C3"; return veja(D, [MENOS], outras(r, s, [String(a + b), String(a + b + 2)]), s, { ve: ["C5", s], troca: { A: a, B: b } }); }
      if (f.forma === "escolha") { const v = sorteio(r, 1000, 9000) + um(r, [.678, .891, .567]); d.cel[end(y, 2)] = +v.toFixed(3); D2(def, y); const w = +v.toFixed(3); return veja(def, [MIL, MENOS, MENOS], mistura(r, ["Continua " + nu(w), "Vira " + Math.round(w), "Vira " + Math.floor(w)]), "Continua " + nu(w), { fica: [end(y, 2), w], troca: { V: P.formata(w, "#,##0") } }); }
      return pede(def, f.casas ? [MIL] : [MIL, MENOS, MENOS], { baralho: mistura(r, f.casas ? [MIL, REAIS, PORC, GERAL] : [MIL, MENOS, MAIS, REAIS]) });
    },
    data(r, f) {
      const s0 = P.serialData(2027, ent(r, 1, 12), ent(r, 1, 20)), G = nomes(r, 3, ["Feira", "Torneio", "Colheita", "Reunião", "Festa"]);
      if (f.hora) { const h = mistura(r, [.25, .5, .75, .375, .625]).slice(0, 3), d = lista(r, ["AULA", "HORA"], G.map((g, i) => [g, h[i]])), def = um1(d), y = d.l; def.selecao = faixaC(2, y, y + 2); def.cursor = end(y, 2); if (f.forma === "escolha") { def.selecao = def.cursor; const c = P.formata(h[0], "hh:mm"); return veja(def, [HORA], outras(r, c, mistura(r, ["06:00", "12:00", "18:00", "09:00", "15:00"])), c, { ve: [def.cursor, c], troca: { H: nu(h[0]) } }); } return pede(def, [HORA], { baralho: mistura(r, [HORA, CURTA, PORC, REAIS]) }); }
      const D = [0, ent(r, 1, 4), ent(r, 5, 9)].map((n) => s0 + n), d = lista(r, ["EVENTO", "DIA"], G.map((g, i) => [g, D[i]])), def = um1(d), y = d.l; def.selecao = faixaC(2, y, y + 2); def.cursor = end(y, 2);
      if (f.forma === "escolha") { def.abas[0].nf = { [end(y + 1, 2)]: "dd/mm/yyyy" }; def.selecao = def.cursor = end(y + 1, 2); const c = String(D[1]); return veja(def, [GERAL], outras(r, c, [String(D[0]), String(D[0] + 30), String(D[1] + 1)]), c, { fica: [def.cursor, D[1]], troca: { A: D[0], DA: P.formata(D[0], "dd/mm/yyyy"), DB: P.formata(D[1], "dd/mm/yyyy") } }); }
      if (f.semana) { def.abas[0].nf = { [def.selecao]: "dd/mm/yyyy" }; return pede(def, [LONGA], { cols: 3, baralho: mistura(r, [LONGA, CURTA, HORA, GERAL]) }); }
      return pede(def, [CURTA], { baralho: mistura(r, [CURTA, HORA, REAIS, PORC]) });
    },
    geral(r, f) {
      const G = nomes(r, 4, FEIRA), V = G.map(() => ent(r, 2, 28)), quem = f.porc ? "0%" : "dd/mm/yyyy", d = lista(r, ["ITEM", "QTD", "DESCONTO"], G.map((g, i) => [g, V[i], um(r, [.05, .1, .15, .2])])), def = um1(d), y = d.l, q = faixaC(2, y, y + 3); def.abas[0].nf = { [q]: quem, [faixaC(3, y, y + 3)]: "0%" }; def.selecao = q; def.cursor = end(y, 2); const T = { X: G[0], V: P.formata(V[0] + 1, "dd/mm/yyyy") };
      if (f.forma === "escolha") { const n = ent(r, 3, 27); def.selecao = def.cursor; const c = P.formata(n + 1, "dd/mm/yyyy"); return veja(def, ["Delete", { txt: String(n) }, "Enter"], outras(r, c, [String(n), "Nada"]), c, { fica: [def.cursor, n], troca: { N: n } }); }
      if (f.escolhe) { const a = em(q, "Selecionar QTD"), b = em(faixaC(3, y, y + 3), "Selecionar DESCONTO"); def.selecao = def.cursor = end(1, 1); return pede(def, [a, GERAL], { baralho: mistura(r, [a, b, GERAL, "Delete"]), troca: T }); }
      return pede(def, [GERAL], { baralho: mistura(r, [GERAL, "Delete", CURTA, PORC]), troca: T });
    },
    zeros(r, f) {
      const n = um(r, [4, 5, 6]), Z = (k) => nf("0".repeat(k), "Personalizado: " + "0".repeat(k)), G = nomes(r, 4, GENTE), V = mistura(r, [ent(r, 1, 9), ent(r, 10, 99), ent(r, 100, 999), ent(r, 1000, 9999)]), d = lista(r, ["NOME", f.cep ? "CEP" : "CÓDIGO"], G.map((g, i) => [g, f.cep ? ent(r, 1000000, 9999999) : V[i]])), def = um1(d), y = d.l; def.selecao = faixaC(2, y, y + 3); def.cursor = end(y, 2); const T = { N: n };
      if (f.cep) { const c = nf("00000-000", "Personalizado: 00000-000"); return pede(def, [c], { baralho: mistura(r, [c, nf("00000000", "Personalizado: 00000000"), nf("000-00000", "Personalizado: 000-00000"), nf("0-000", "Personalizado: 0-000")]) }); }
      if (f.forma === "escolha") { const v = f.grande ? ent(r, 10000, 99999) : ent(r, 2, 99), c = f.grande ? String(v) : String(v).padStart(4, "0"); d.cel[end(y, 2)] = v; def.selecao = def.cursor; return veja(def, [Z(4)], outras(r, c, f.grande ? [c.slice(0, 4), c.slice(1)] : [String(v), String(v).padEnd(4, "0")]), c, { ve: [def.cursor, c], fica: [def.cursor, v], troca: { V: v } }); }
      return pede(def, [Z(n)], { baralho: mistura(r, [Z(n), Z(n - 1), Z(n + 1), Z(n - 2)]), troca: T });
    },
    unidade(r, f) {
      const [u, t] = um(r, [["kg", "PESO"], ["cm", "ALTURA"], ["L", "BARRIL"]]), W = u === "kg" ? "cm" : "kg", G = nomes(r, 3, FEIRA), V = G.map(() => sorteio(r, 1, 20, 1) + .1).map((v) => +v.toFixed(1)), F = (c, x) => nf((c ? "0.0" : "0") + '" ' + x + '"', (c ? "0,0" : "0") + '" ' + x + '"'); if (V.every((v) => Number.isInteger(v))) V[0] = +(V[0] + .5).toFixed(1);
      const d = lista(r, ["ITEM", t], G.map((g, i) => [g, V[i]]).concat([["TOTAL", "=SUM(C3:C5)"]])), def = um1(d), y = d.l; def.selecao = faixaC(2, y, y + 3); def.cursor = end(y, 2); const T = { U: u, X: G[0], V: nu(V[0]) };
      if (f.digitou) { const N = [ent(r, 2, 9), ent(r, 2, 9), ent(r, 2, 9)], e = lista(r, ["ITEM", t], G.map((g, i) => [g, N[i]]).concat([["TOTAL", "=SUM(C3:C5)"]])), D = um1(e), s = N[1] + N[2]; D.cursor = "C3"; return veja(D, [{ txt: N[0] + " " + u }, "Enter"], outras(r, String(s), [String(s + N[0]), s + N[0] + " " + u]), String(s), { fica: ["C6", s], troca: { U: u, N: N[0] } }); }
      if (f.forma === "escolha") { def.selecao = def.cursor; return veja(def, [F(1, u)], mistura(r, ["O número " + nu(V[0]), "O texto " + nu(V[0]) + " " + u, "Só " + u]), "O número " + nu(V[0]), { fica: [def.cursor, V[0]], troca: T }); }
      return pede(def, [F(1, u)], { baralho: mistura(r, [F(1, u), F(0, u), F(1, W), { txt: nu(V[0]) + " " + u, nome: "Digitar " + nu(V[0]) + " " + u }]), troca: T });
    },
    negativo(r, f) {
      const G = nomes(r, 5, ["Luz", "Água", "Lenha", "Pão", "Feno", "Ferro", "Sal"]), k = mistura(r, [-1, -1, 1, 1, 1]), S = k.map((s) => s * ent(r, 11, 95));
      if (f.coluna) { const m = ent(r, 40, 80), d = lista(r, ["LOJA", "META", "DIFERENÇA"], ["Norte", "Sul", "Leste", "Oeste", "Centro"].map((g, i) => [g, m, S[i]])), def = um1(d), y = d.l, a = em(faixaC(3, y, y + 4), "Selecionar DIFERENÇA"), b = em(faixaC(2, y, y + 4), "Selecionar META"); def.cursor = end(1, 1); return pede(def, [a, VERMELHO], { baralho: mistura(r, [a, b, VERMELHO, fmt({ cor: "vermelho" }, "Pintar a fonte de vermelho")]) }); }
      const d = lista(r, ["CONTA", "SALDO"], G.map((g, i) => [g, S[i]])), def = um1(d), y = d.l, i = k.indexOf(f.auto ? 1 : -1), id = end(y + i, 2), n = f.auto ? -ent(r, 10, 60) : ent(r, 10, 60), T = { X: G[i], N: n, V: S[i] }, PINTA = fmt({ cor: "vermelho" }, "Pintar a fonte de vermelho"); def.selecao = faixaC(2, y, y + 4); def.cursor = end(y, 2);
      if (f.forma === "escolha") { if (!f.auto) def.selecao = def.cursor = id; return veja(def, [f.auto ? VERMELHO : PINTA, em(id), { txt: String(n) }, "Enter"], mistura(r, ["Fica vermelho", "Fica preto", "Fica sem o sinal"]), "Fica vermelho", { fica: [id, n], troca: T }); }
      return pede(def, [VERMELHO], { baralho: mistura(r, [VERMELHO, PINTA, AMARELO, MIL]) });
    },
    autoajuste(r, f) {
      const G = nomes(r, 4, ["Norte", "Sul", "Leste", "Oeste", "Centro"]), dias = f.data, L = G.map((g) => [g, dias ? P.serialData(2027, ent(r, 1, 12), ent(r, 1, 28)) : ent(r, 100000, 9000000), ent(r, 100000, 900000)]), d = lista(r, ["LOJA", dias ? "DATA" : "TOTAL"].concat(f.duas ? ["META"] : []), f.duas ? L : L.map((q) => q.slice(0, 2))), def = um1(d), y = d.l, A = def.abas[0]; A.nf = { [faixaC(2, y, y + 3)]: dias ? "dd/mm/yyyy" : '"R$" #,##0.00' }; if (f.duas) A.nf[faixaC(3, y, y + 3)] = "#,##0.00"; A.estreitas = f.duas ? ["C", "D"] : ["C"]; def.cursor = end(y, 2); def.selecao = faixaC(2, y, y + 3); const LG = (c) => ({ largura: [c], nome: "Duplo clique na divisa de\u00a0" + c });
      if (f.forma === "escolha") { def.selecao = def.cursor; return veja(def, [LG("C")], mistura(r, ["Continua guardado", "Foi apagado", "Virou erro"]), "Continua guardado", { fica: [def.cursor, L[0][1]] }); }
      if (f.duas) return pede(def, [LG("C"), LG("D")], { baralho: mistura(r, [LG("C"), LG("D"), GERAL, FONTE]) });
      return pede(def, [LG("C")], { baralho: mistura(r, [LG("C"), GERAL, "Delete", FONTE]) });
    },
    quebrar(r, f) {
      const G = nomes(r, 3, GENTE);
      if (f.gira) { const M = nomes(r, 3, ["MATEMÁTICA", "PORTUGUÊS", "DESENHO", "HISTÓRIA", "GEOGRAFIA"]), d = lista(r, ["ALUNO"].concat(M), G.map((g) => [g, ent(r, 5, 10), ent(r, 5, 10), ent(r, 5, 10)]), { l: 3 }), def = um1(d), a = em("C4:E4", "Selecionar as matérias"), b = em("B4:E4", "Selecionar todos os títulos"); def.cursor = "B4"; return pede(def, [a, GIRA], { linhas: 8, baralho: mistura(r, [a, b, GIRA, QUEBRA]) }); }
      const T = um(r, [["QUANTIDADE EM ESTOQUE", "PESO DA CAIXA"], ["NOTA DA PRIMEIRA PROVA", "FALTAS DO MÊS"], ["TOTAL DE PEDIDOS", "DIAS DE ESPERA"]]), d = lista(r, ["NOME"].concat(T), G.map((g) => [g, ent(r, 1, 30), ent(r, 1, 20)]), { l: 3 }), def = um1(d); def.cursor = "C4"; def.selecao = "C4:D4";
      if (f.forma === "viu") { const W = um(r, [[QUEBRA, "Quebrou o texto"], [GIRA, "Girou os títulos"], [FONTE, "Diminuiu a letra"]]); return veja(def, [W[0]], ["Quebrou o texto", "Girou os títulos", "Diminuiu a letra"], W[1]); }
      if (f.forma === "escolha") return veja(def, [QUEBRA], mistura(r, ["A altura da linha", "A largura da coluna", "O tamanho da letra"]), "A altura da linha");
      return pede(def, [QUEBRA], { baralho: mistura(r, [QUEBRA, FONTE, MESCLA, "Delete"]) });
    },
    centralizar(r, f) {
      const t = um(r, ["VENDAS", "TURMA A", "ESTOQUE", "NOTAS"]), G = nomes(r, 4), d = lista(r, ["ITEM", "JAN", "FEV"], G.map((g) => [g, ent(r, 10, 99), ent(r, 10, 99)]), { l: 2 }), def = um1(d); d.cel.B2 = t; def.abas[0].fmt = { B2: { negrito: true } }; def.cursor = "B2"; def.selecao = "B2:D2"; const CENTRO = fmt({ alinha: "centro" }, "Centralizar");
      if (f.solta) { def.abas[0].mesclas = ["B2:D2"]; return pede(def, [DESMESCLA, SOLTO], { baralho: mistura(r, [DESMESCLA, SOLTO, "Delete", CENTRO]), troca: { T: t } }); }
      if (f.forma === "escolha") { def.selecao = "B3:D3"; def.cursor = "B3"; return veja(def, [MESCLA], mistura(r, ["Só ITEM", "Os três textos juntos", "Nenhum texto"]), "Só ITEM", { fica: ["C3", null] }); }
      return pede(def, [SOLTO], { baralho: mistura(r, [SOLTO, MESCLA, CENTRO, QUEBRA]), troca: { T: t } });
    }
  });
  function D2(def, y) { def.selecao = def.cursor = end(y, 2); }

  CA1.BLOCOS.push({
    id: "E04", encontro: 4, nome: "Dar aparência aos dados", titulo: "Ateliê das Aparências",
    comandos: {
      destaque: { nome: "Negrito, itálico, sublinhado e tachado", licao: "e04-destaque", teclas: "Ctrl + N, Ctrl + I, Ctrl + S, Ctrl + 5", golpe: ["Destaque", "corte", "Ctrl + N"], bicho: "trocaletra", vilao: "Trocaletra Desbotado", outros: [["fantasma", "Fantasma Sem Cor"]],
        faz: "Muda a cara do texto para o olho achar o que importa.", onde: "Título de tabela e tarefa já feita numa lista.", dica: "N de negrito, I de itálico, S de sublinhado. E o 5?", porque: "Ctrl + N negrito, Ctrl + I itálico, Ctrl + S sublinhado, Ctrl + 5 tachado. Para salvar é Ctrl + B." },
      fundo: { nome: "Cor de fundo e bordas", licao: "e04-fundo", teclas: "Bordas e Cor de Preenchimento", golpe: ["Pintura", "chuva", "Bordas"], bicho: "gosma", vilao: "Gosma de Tinta", outros: [["risquinho", "Risquinho Apagado"]],
        faz: "Risca a tabela para o papel e pinta o que não pode passar batido.", onde: "Lista de presença impressa.", dica: "Os riscos cinza da tela saem no papel?", porque: "As linhas cinza são só da tela. As bordas são da célula e saem no papel. Cor pintada à mão não acompanha o número." },
      pincel: { nome: "Copiar só a aparência", licao: "e04-pincel", teclas: "Pincel de Formatação", golpe: ["Pincel", "raio", "Pincel"], bicho: "repeteco", vilao: "Repeteco Copião", outros: [["meio", "Meio-a-Meio Pintado"]],
        faz: "Leva a cor, a borda e o formato, e deixa o texto como está.", onde: "Deixar a segunda tabela igual à primeira.", dica: "O texto de lá precisa ficar. O que leva só a roupa?", porque: "O Pincel leva só a aparência. Ctrl + V leva o texto junto e apaga o que estava lá." },
      moeda: { nome: "Mostrar em reais", licao: "e04-moeda", teclas: "Ctrl + Shift + $", golpe: ["Reais", "chuva", "Ctrl + Shift + $"], bicho: "bruxa", vilao: "Bruxa do Troco", outros: [["ogro", "Ogro da Conta"]],
        faz: "Mostra o R$ sem mexer no número.", onde: "Coluna de preços que ainda vai ser somada.", dica: "Digitado ou formatado: em qual dos dois a conta continua?", porque: "Digite só o número: o R$ é aparência. Com R$ digitado, a célula pode virar texto e a soma pula." },
      porcento: { nome: "Porcentagem", licao: "e04-porcento", teclas: "Ctrl + Shift + %", golpe: ["Porcentagem", "raio", "Ctrl + Shift + %"], bicho: "senta", vilao: "Senta-em-Cima do Desconto", outros: [["placa", "Placa do Desconto"]],
        faz: "Mostra 0,125 como 12,5%.", onde: "Descontos, impostos e presença.", dica: "Porcentagem mostra o número vezes 100. Quantas casas faltam?", porque: "0,125 e 12,5% são o mesmo valor. Porcentagem mostra vezes 100, e Aumentar Casas mostra o que ficou escondido." },
      milhar: { nome: "Milhar e casas decimais", licao: "e04-milhar", teclas: "Ctrl + Shift + !", golpe: ["Milhar", "corte", "Ctrl + Shift + !"], bicho: "torre", vilao: "Torrinha dos Milhares", outros: [["centolinha", "Centolinha Sem Ponto"]],
        faz: "Põe o ponto do milhar e escolhe quantas casas aparecem.", onde: "Ler um milhão sem contar algarismo.", dica: "Primeiro separe os milhares. Depois ajuste as casas.", porque: "Ctrl + Shift + ! separa os milhares com duas casas. Diminuir Casas esconde, e a conta continua usando o valor inteiro." },
      data: { nome: "Datas e horas", licao: "e04-data", teclas: "Data Abreviada, Data Completa, Ctrl + Shift + @", golpe: ["Data", "raio", "Data"], bicho: "placa", vilao: "Placa Sem Dia", outros: [["fantasma", "Fantasma da Hora"]],
        faz: "Mostra como data ou hora o número que o Excel guarda.", onde: "Prazo que chegou do sistema como 46357.", dica: "Número grande conta dias. Número entre 0 e 1 é um pedaço do dia.", porque: "Data é um número de dias, e hora é uma parte do dia. O formato só escolhe como mostrar." },
      geral: { nome: "Voltar ao normal", licao: "e04-geral", teclas: "Ctrl + Shift + ~", golpe: ["Geral", "corte", "Ctrl + Shift + ~"], bicho: "meio", vilao: "Meio-a-Meio Disfarçado", outros: [["bruxa", "Bruxa do Disfarce"]],
        faz: "Tira o formato e mostra o que está guardado.", onde: "Digitou 3 e apareceu 03/01/1900.", dica: "O número está certo. O que está errado é a roupa dele.", porque: "Delete tira o conteúdo e deixa o formato. Só Geral tira o formato e mostra o número guardado." },
      zeros: { nome: "Manter os zeros da frente", licao: "e04-zeros", teclas: "Ctrl + 1, Personalizado", golpe: ["Zeros", "chuva", "0000"], bicho: "guarda", vilao: "Guarda dos Códigos", outros: [["oca", "Boca Oca dos Zeros"]],
        faz: "Mostra 0042 e continua guardando o número 42.", onde: "Matrícula, código de peça e CEP.", dica: "Cada 0 do formato é um algarismo que sempre aparece. Quantos são?", porque: "No formato, cada 0 obriga um algarismo. Número maior aparece inteiro, sem corte." },
      unidade: { nome: "Mostrar a unidade junto", licao: "e04-unidade", teclas: "Ctrl + 1, 0\" kg\"", golpe: ["Unidade", "raio", "0\" kg\""], bicho: "senta", vilao: "Senta-em-Cima da Balança", outros: [["gosma", "Gosma da Medida"]],
        faz: "Mostra kg ou cm e deixa a soma funcionando.", onde: "Tabela de pesos e medidas.", dica: "O texto vai na célula ou no formato? E quantas casas o valor tem?", porque: "O texto vai entre aspas no formato, nunca na célula. Digitado, ele vira texto e a soma pula." },
      negativo: { nome: "Negativos em vermelho", licao: "e04-negativo", teclas: "Ctrl + 1, Números negativos", golpe: ["Vermelho", "corte", "Negativos"], bicho: "ogro", vilao: "Ogro do Prejuízo", outros: [["trocaletra", "Trocaletra do Saldo"]],
        faz: "Deixa vermelho só quem está negativo, mesmo quando o valor muda.", onde: "Saldo de contas que muda todo dia.", dica: "Amanhã o saldo muda. Quem troca a cor sozinho?", porque: "Cor pintada à mão fica parada. Cor no formato acompanha o sinal do número." },
      autoajuste: { nome: "Tirar o ##### da célula", licao: "e04-autoajuste", teclas: "Duplo clique na divisa", golpe: ["Espaço", "raio", "Divisa"], bicho: "oca", vilao: "Boca Oca Apertada", outros: [["risquinho", "Risquinho Jogo da Velha"]],
        faz: "Abre a coluna até o número caber.", onde: "Total que cresceu e virou #####.", dica: "##### é erro ou falta de espaço?", porque: "##### é falta de espaço: o número continua lá. Duplo clique na divisa abre a coluna na medida." },
      quebrar: { nome: "Quebrar e girar títulos", licao: "e04-quebrar", teclas: "Quebrar Texto e Orientação", golpe: ["Quebra", "chuva", "Quebrar Texto"], bicho: "centolinha", vilao: "Centolinha Comprida", outros: [["senta", "Senta-em-Cima do Título"]],
        faz: "Faz o título comprido caber em cima de uma coluna estreita.", onde: "Boletim com muitas matérias.", dica: "A coluna pode continuar estreita. Para onde o título cresce?", porque: "Quebrar Texto dobra o título na largura da coluna, e a linha cresce. Girar deixa o título em pé." },
      centralizar: { nome: "Centralizar sem mesclar", licao: "e04-centralizar", teclas: "Ctrl + 1, Centralizar seleção", golpe: ["Centro", "corte", "Centralizar seleção"], bicho: "meio", vilao: "Meio-a-Meio Grudado", outros: [["torre", "Torrinha Grudada"]],
        faz: "Põe o título no meio da tabela e deixa cada célula livre.", onde: "Tabela que ainda vai ser classificada ou filtrada.", dica: "Uma opção gruda as células. A outra só arruma o texto.", porque: "Mesclar junta as células e atrapalha classificar e selecionar. Centralizar seleção dá a mesma cara com as células livres." }
    },
    situacoes: {
      destaque: [
        { id: "4a1", tipo: "destaque", forma: "fazer", cfg: {}, cena: ["O título se perde no meio da lista."], pergunta: "Deixe os títulos em negrito." },
        { id: "4a2", tipo: "destaque", forma: "fazer", cfg: { risca: 1 }, cena: ["{X} já foi comprado, mas precisa continuar na lista."], pergunta: "Risque {X} sem apagar.", dica: "Clique no item certo. Riscar não é apagar.", porque: "Ctrl + 5 passa um risco e deixa o texto lá. Delete apaga." },
        { id: "4a3", tipo: "destaque", forma: "viu", cfg: {}, cena: ["Olhe só os títulos."], pergunta: "O que os títulos ganharam?", dica: "Mais grosso, inclinado, com linha embaixo ou com linha no meio?" },
        { id: "4a4", tipo: "destaque", forma: "escolha", cfg: {}, cena: ["Alguém quer salvar e vai apertar Ctrl + S em {X}."], pergunta: "O que acontece com a célula?", dica: "No Excel em português, S não é de salvar." },
        { id: "4a5", tipo: "destaque", forma: "fazer", cfg: { obs: 1 }, cena: ["As observações precisam parecer um recado à parte."], pergunta: "Deixe as observações em itálico." }
      ],
      fundo: [
        { id: "4b1", tipo: "fundo", forma: "fazer", cfg: { bordas: 1 }, cena: ["A tabela vai ser impressa e pendurada na forja."], pergunta: "Faça as linhas da tabela saírem no papel." },
        { id: "4b2", tipo: "fundo", forma: "fazer", cfg: {}, cena: ["Uma peça tem menos que o mínimo. Ache qual."], pergunta: "Pinte a linha da peça que está faltando.", dica: "Compare TEM com MÍNIMO, linha por linha.", porque: "Só falta a peça em que TEM é menor que MÍNIMO. Selecione a linha dela e pinte." },
        { id: "4b3", tipo: "fundo", forma: "fazer", cfg: { f4: 1 }, cena: ["{A} e {B} estão abaixo do mínimo. {A} já está selecionada."], pergunta: "Pinte as duas.", dica: "Depois de pintar a primeira, que tecla repete a última ação?", porque: "F4 repete a última ação no que estiver selecionado." },
        { id: "4b4", tipo: "fundo", forma: "escolha", cfg: {}, cena: ["{X} foi pintada à mão porque estava em falta. Hoje TEM passa para {N}."], pergunta: "O que acontece com a cor?", dica: "A cor foi pintada à mão. Ela olha o número?" },
        { id: "4b5", forma: "situacao", roteiro: "e04-sit-ficha" }
      ],
      pincel: [
        { id: "4c1", tipo: "pincel", forma: "fazer", cfg: {}, cena: ["O título de {A} está pronto. O de {B} precisa ficar igual, com o próprio texto."], pergunta: "Vista o segundo título." },
        { id: "4c2", tipo: "pincel", forma: "fazer", cfg: { colar: 1 }, cena: ["Desta vez, sem o Pincel: copie e cole do jeito certo."], pergunta: "Leve só a aparência para o segundo título." },
        { id: "4c3", tipo: "pincel", forma: "escolha", cfg: {}, cena: ["O Pincel copiou {A} e vai passar em {B}."], pergunta: "Que texto fica na segunda tabela?" },
        { id: "4c4", tipo: "pincel", forma: "viu", cfg: {}, cena: ["Olhe o texto e a cor do segundo título."], pergunta: "O que foi copiado?", dica: "O texto de lá mudou? E a cor?" },
        { id: "4c5", forma: "situacao", roteiro: "e04-sit-recado" }
      ],
      moeda: [
        { id: "4d1", tipo: "moeda", forma: "fazer", cfg: {}, cena: ["A placa da feira precisa mostrar os preços em reais."], pergunta: "Mostre os preços em reais." },
        { id: "4d2", tipo: "moeda", forma: "fazer", cfg: { escolhe: 1 }, cena: ["Uma coluna é dinheiro, e a outra não."], pergunta: "Ponha em reais só o que é dinheiro." },
        { id: "4d3", tipo: "moeda", forma: "escolha", cfg: {}, cena: ["O preço {V} vai ganhar o formato de reais."], pergunta: "O que fica guardado na célula?" },
        { id: "4d4", tipo: "moeda", forma: "escolha", cfg: { texto: 1 }, cena: ["O preço de {X} foi digitado com R$, e virou texto."], pergunta: "Quanto vai dar o total?", dica: "A soma só enxerga números. Quais são números aqui?" }
      ],
      porcento: [
        { id: "4e1", tipo: "porcento", forma: "fazer", cfg: {}, cena: ["Ninguém entende um desconto escrito {V}."], pergunta: "Mostre os descontos em porcentagem." },
        { id: "4e2", tipo: "porcento", forma: "fazer", cfg: { casa: 1 }, cena: ["{V} precisa aparecer como {P}."], pergunta: "Mostre a porcentagem com uma casa." },
        { id: "4e3", tipo: "porcento", forma: "escolha", cfg: {}, cena: ["A célula guarda {N}, e vai receber o formato de porcentagem."], pergunta: "O que aparece?", dica: "Porcentagem mostra vezes 100.", porque: "Porcentagem mostra vezes 100. Para ver o desconto certo, o número guardado precisa ser menor que 1." },
        { id: "4e4", tipo: "porcento", forma: "escolha", cfg: { some: 1 }, cena: ["{V} vai receber Ctrl + Shift + %, que não mostra casas."], pergunta: "O que aparece?", dica: "Sem casas, o Excel arredonda o que mostra." }
      ],
      milhar: [
        { id: "4f1", tipo: "milhar", forma: "fazer", cfg: { casas: 1 }, cena: ["Os gastos vieram com casas demais e sem ponto."], pergunta: "Separe os milhares, com duas casas.", porque: "Ctrl + Shift + ! põe o ponto do milhar e duas casas num golpe só." },
        { id: "4f2", tipo: "milhar", forma: "fazer", cfg: {}, cena: ["Gente não tem centavos."], pergunta: "Separe os milhares, sem casas decimais." },
        { id: "4f3", tipo: "milhar", forma: "escolha", cfg: {}, cena: ["Sem casas, o número vai aparecer como {V}."], pergunta: "O que acontece com o valor guardado?", dica: "Esconder as casas é o mesmo que apagar?" },
        { id: "4f4", tipo: "milhar", forma: "escolha", cfg: { soma: 1 }, cena: ["{A},4 mais {B},4. Vamos esconder a casa decimal nos três."], pergunta: "Quanto o TOTAL vai mostrar?", dica: "Some os valores guardados e só depois arredonde." },
        { id: "4f5", forma: "situacao", roteiro: "e04-sit-quem-mente" }
      ],
      data: [
        { id: "4g1", tipo: "data", forma: "fazer", cfg: {}, cena: ["Os dias vieram do sistema como números."], pergunta: "Mostre o DIA como data curta." },
        { id: "4g2", tipo: "data", forma: "fazer", cfg: { hora: 1 }, cena: ["As horas vieram como pedaços do dia."], pergunta: "Mostre a HORA como hora." },
        { id: "4g3", tipo: "data", forma: "fazer", cfg: { semana: 1 }, cena: ["Um dos eventos pode ter caído no fim de semana."], pergunta: "Faça aparecer o dia da semana." },
        { id: "4g4", tipo: "data", forma: "escolha", cfg: { hora: 1 }, cena: ["A célula guarda {H}, e vai virar hora."], pergunta: "Que hora aparece?", dica: "O dia inteiro vale 1. Metade do dia são 12 horas." },
        { id: "4g5", tipo: "data", forma: "escolha", cfg: {}, cena: ["{DA} é o número {A}."], pergunta: "Que número é {DB}?", dica: "Cada dia vale 1. Quantos dias depois?" },
        { id: "4g6", forma: "situacao", roteiro: "e04-sit-nota-fiscal" }
      ],
      geral: [
        { id: "4h1", tipo: "geral", forma: "fazer", cfg: {}, cena: ["As quantidades aparecem como datas de 1900."], pergunta: "Mostre os números de verdade." },
        { id: "4h2", tipo: "geral", forma: "fazer", cfg: { escolhe: 1, porc: 1 }, cena: ["Uma das colunas está certa em porcentagem. A outra, não."], pergunta: "Conserte só a coluna errada.", dica: "Quantidade se conta em porcentagem?" },
        { id: "4h3", tipo: "geral", forma: "escolha", cfg: {}, cena: ["A célula tem formato de data. Alguém vai apagar com Delete e digitar {N}."], pergunta: "O que aparece?" }
      ],
      zeros: [
        { id: "4i1", tipo: "zeros", forma: "fazer", cfg: {}, cena: ["O código tem sempre {N} algarismos no crachá."], pergunta: "Mostre todos os códigos com {N} algarismos." },
        { id: "4i2", tipo: "zeros", forma: "fazer", cfg: { cep: 1 }, cena: ["CEP tem 5 algarismos, um hífen e mais 3."], pergunta: "Mostre os números como CEP." },
        { id: "4i3", tipo: "zeros", forma: "escolha", cfg: {}, cena: ["O número {V} vai receber o formato 0000."], pergunta: "O que aparece?" },
        { id: "4i4", tipo: "zeros", forma: "escolha", cfg: { grande: 1 }, cena: ["O número {V} vai receber o formato 0000."], pergunta: "O que aparece?", dica: "O formato pode cortar um pedaço do número?" }
      ],
      unidade: [
        { id: "4j1", tipo: "unidade", forma: "fazer", cfg: {}, cena: ["Precisa aparecer {U}, e o total não pode parar."], pergunta: "Mostre {U} em todos, com uma casa." },
        { id: "4j2", tipo: "unidade", forma: "escolha", cfg: { digitou: 1 }, cena: ["Alguém vai digitar {N} {U} na primeira célula."], pergunta: "Quanto o TOTAL vai dar?", dica: "Com a unidade digitada, a célula ainda é um número?" },
        { id: "4j3", tipo: "unidade", forma: "escolha", cfg: {}, cena: ["O {V} vai ganhar o formato com {U} entre aspas."], pergunta: "O que fica guardado na célula?" },
        { id: "4j4", forma: "situacao", roteiro: "e04-sit-etiqueta" }
      ],
      negativo: [
        { id: "4k1", tipo: "negativo", forma: "fazer", cfg: {}, cena: ["Os saldos mudam todo dia. A cor precisa acompanhar."], pergunta: "Deixe os negativos em vermelho, para sempre." },
        { id: "4k2", tipo: "negativo", forma: "escolha", cfg: {}, cena: ["O saldo de {X} é {V}, e foi pintado de vermelho à mão. Hoje ele vira {N}."], pergunta: "Como o {N} aparece?" },
        { id: "4k3", tipo: "negativo", forma: "escolha", cfg: { auto: 1 }, cena: ["A coluna ganha o formato de negativo em vermelho. Depois, {X} vira {N}."], pergunta: "Como o {N} aparece?" },
        { id: "4k4", tipo: "negativo", forma: "fazer", cfg: { coluna: 1 }, cena: ["Quem ficou abaixo da meta precisa aparecer em vermelho."], pergunta: "Ponha a regra na coluna certa.", dica: "Que coluna fica negativa quando a loja vai mal?", porque: "A DIFERENÇA fica negativa quando a loja não alcança a meta. O formato olha o sinal dela." }
      ],
      autoajuste: [
        { id: "4l1", tipo: "autoajuste", forma: "fazer", cfg: {}, cena: ["O TOTAL cresceu e virou #####."], pergunta: "Faça os totais aparecerem." },
        { id: "4l2", tipo: "autoajuste", forma: "fazer", cfg: { data: 1 }, cena: ["As datas viraram #####."], pergunta: "Faça as datas aparecerem, sem mudar o formato." },
        { id: "4l3", tipo: "autoajuste", forma: "escolha", cfg: {}, cena: ["A célula mostra #####."], pergunta: "O que aconteceu com o número?" },
        { id: "4l4", tipo: "autoajuste", forma: "fazer", cfg: { duas: 1 }, cena: ["Duas colunas estão apertadas."], pergunta: "Abra as duas, sem mexer nos números nem na letra." },
        { id: "4l5", forma: "situacao", roteiro: "e04-sit-tabela-larga" }
      ],
      quebrar: [
        { id: "4m1", tipo: "quebrar", forma: "fazer", cfg: {}, cena: ["Os títulos são compridos, e os números têm dois algarismos."], pergunta: "Faça o título inteiro caber na coluna estreita." },
        { id: "4m2", tipo: "quebrar", forma: "fazer", cfg: { gira: 1 }, cena: ["As matérias têm nome longo e nota curta."], pergunta: "Deixe em pé só as matérias." },
        { id: "4m3", tipo: "quebrar", forma: "escolha", cfg: {}, cena: ["Os dois títulos vão receber Quebrar Texto."], pergunta: "O que cresce?" },
        { id: "4m4", tipo: "quebrar", forma: "viu", cfg: {}, cena: ["Olhe só os títulos."], pergunta: "O que foi feito?" }
      ],
      centralizar: [
        { id: "4n1", tipo: "centralizar", forma: "fazer", cfg: {}, cena: ["A tabela vai ser classificada depois. As células precisam ficar livres."], pergunta: "Ponha {T} no meio das três colunas." },
        { id: "4n2", tipo: "centralizar", forma: "fazer", cfg: { solta: 1 }, cena: ["{T} está mesclado, e o Excel não deixa classificar."], pergunta: "Solte as células e deixe {T} no meio." },
        { id: "4n3", tipo: "centralizar", forma: "escolha", cfg: {}, cena: ["Alguém vai mesclar os três títulos selecionados."], pergunta: "Que texto sobra?", dica: "Três células viram uma. Quantos textos cabem nela?", porque: "Mesclar guarda só o texto da primeira célula. Os outros são apagados." },
        { id: "4n4", forma: "situacao", roteiro: "e04-sit-titulo" }
      ]
    },
    fases: [
      { nome: "Oficina das Tintas", parte: "Dar destaque", reg: 0, lugar: 1, novos: ["destaque", "fundo", "pincel"], bichos: ["trocaletra", "gosma", "repeteco"], lutas: [["destaque", "4a1", 0], ["destaque", "4a3", 1], ["fundo", "4b1", 0], ["fundo", "4b2", 1], ["pincel", "4c1", 0], ["destaque", "4a2", 2], ["pincel", "4c3", 1], ["copiaBaixo", "*", 2]], chefe: { nome: "Gosma de Tinta", bicho: "gosma", rodadas: [["fundo", "4b3"], ["pincel", "4c4"], ["fundo", "4b5"]] } },
      { nome: "Banca do Troco", parte: "Vestir o número", reg: 1, lugar: 6, novos: ["moeda", "porcento", "milhar"], bichos: ["bruxa", "senta", "torre"], lutas: [["moeda", "4d1", 0], ["moeda", "4d3", 1], ["porcento", "4e1", 0], ["milhar", "4f1", 0], ["porcento", "4e3", 1], ["milhar", "4f3", 1], ["contaCola", "*", 2], ["moeda", "4d2", 2]], chefe: { nome: "Bruxa do Troco", bicho: "bruxa", rodadas: [["porcento", "4e2"], ["milhar", "4f2"], ["moeda", "4d4"], ["milhar", "4f5"]] } },
      { nome: "Torre do Relógio", parte: "Vestir o número", reg: 2, lugar: 5, novos: ["data", "geral"], bichos: ["placa", "meio", "fantasma"], lutas: [["data", "4g1", 0], ["geral", "4h1", 0], ["data", "4g2", 1], ["data", "4g4", 1], ["geral", "4h3", 1], ["serie", "*", 2], ["data", "4g5", 2]], chefe: { nome: "Placa Sem Dia", bicho: "placa", rodadas: [["geral", "4h2"], ["data", "4g3"], ["data", "4g6"]] } },
      { nome: "Sala das Máscaras", parte: "Criar o seu formato", reg: 1, lugar: 8, novos: ["zeros", "unidade", "negativo"], bichos: ["guarda", "senta", "ogro"], lutas: [["zeros", "4i1", 0], ["zeros", "4i3", 1], ["unidade", "4j1", 0], ["negativo", "4k1", 0], ["unidade", "4j2", 1], ["negativo", "4k2", 1], ["classifica", "*", 2], ["zeros", "4i4", 2]], chefe: { nome: "Ogro do Prejuízo", bicho: "ogro", rodadas: [["zeros", "4i2"], ["negativo", "4k4"], ["unidade", "4j4"]] } },
      { nome: "Salão Apertado", parte: "Pôr no lugar", reg: 3, lugar: 7, novos: ["autoajuste", "quebrar", "centralizar"], bichos: ["oca", "centolinha", "meio"], lutas: [["autoajuste", "4l1", 0], ["autoajuste", "4l3", 1], ["quebrar", "4m1", 0], ["centralizar", "4n1", 0], ["quebrar", "4m4", 1], ["centralizar", "4n3", 1], ["congela", "*", 2], ["autoajuste", "4l2", 2]], chefe: { nome: "Centolinha Comprida", bicho: "centolinha", rodadas: [["quebrar", "4m2"], ["centralizar", "4n2"], ["autoajuste", "4l5"]] } },
      { nome: "A Bruxa dos Disfarces", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["trocaletra", "placa", "guarda", "torre"], semNome: true, lutas: [["moeda", "*", 2], ["filtro", "*", 2], ["data", "*", 2], ["fundo", "*", 2], ["soValores", "*", 2]], chefe: { nome: "Bruxa dos Disfarces", bicho: "bruxa", rodadas: [["porcento", "*"], ["negativo", "*"], ["zeros", "*"], ["centralizar", "*"], ["geral", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
