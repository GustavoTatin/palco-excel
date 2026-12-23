/* Bloco 25 · E25 Macros. O código fica embaixo da planilha e roda de verdade (js/macro.js). Primeiro grava, depois lê, e só então completa a linha que falta. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco, Me = CA1.mesa;
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, registra } = CA1.KIT;
  const T5 = { cols: 5, linhas: 7 }, RODA = { roda: true, nome: "Rodar" }, FURO = "  ▢", br = (v, nf) => typeof v === "number" ? P.formata(v, nf || "General") : String(v), LI = (t) => ({ linha: t }), K = (l) => "Ctrl+Shift+" + l;
  const mac = (nome, L, o) => Object.assign({ nome, codigo: ["Sub " + nome + "()"].concat(L.map((l) => l === FURO ? l : "  " + l), "End Sub") }, o);
  /* folha pequena: linhas de texto e número a partir de B2 */
  const folha = (L, macros, o) => { o = o || {}; const cel = {}, tom = {}; L.forEach((l, i) => l.forEach((v, j) => { if (v === null || v === undefined || v === "") return; const id = "BCDE"[j] + (2 + i); cel[id] = v; tom[id] = o.tom ? o.tom(i, j) : i ? "cheia" : "cab"; })); (o.dest || []).forEach((id) => { tom[id] = "destino"; }); return Object.assign({ abas: [Object.assign({ nome: "Planilha1", cel, tom, largas: { A: .3 } }, o.aba)], cursor: o.cursor || "B2", macros }, o.def); };
  const rot = (i, j) => j ? "cheia" : "cab"; /* rótulo à esquerda, valor à direita */
  const nova = (def, S) => { const M = Me.nova(JSON.parse(JSON.stringify(def))); if (def.selecao) Me.faz(M, { em: def.selecao }); (S || []).forEach((p) => Me.faz(M, p)); M.pasta.garante(); return M; };
  const valor = (M, id) => { const q = Me.lerEnd(id), v = Me.at(M).a.valor(q[0], q[1]), k = Me.at(M).a.cel(q[0], q[1]); return { v: v && v.e ? v.e : v, t: v === null || v === undefined || v === "" ? "" : v.e ? v.e : br(v, k && k.nf) }; };
  /* só a planilha, sem o código: duas linhas diferentes que dão o mesmo resultado não servem de par */
  const folhas = (M) => { const c = M.macros, g = M.gravando, r = M.relativa; M.macros = []; M.gravando = M.relativa = null; const e = Me.estado(M) + Me.areas(M); M.macros = c; M.gravando = g; M.relativa = r; return e; };
  const tenta = (f) => { for (let i = 0; i < 60; i++) { try { return f(); } catch (e) { if (!/iguais/.test(e.message)) throw e; } } throw Error("sorteio não fechou"); };
  const completa = (r, def, certa, erradas, x, fim) => { fim = fim || RODA; const ok = folhas(nova(def, [LI(certa), fim])); if (ok === folhas(nova(def))) throw Error("iguais"); erradas.forEach((l) => { if (folhas(nova(def, [LI(l), fim])) === ok) throw Error("iguais"); }); const S = [LI(certa), fim]; return pede(def, S, Object.assign({ baralho: mistura(r, S.concat(erradas.map(LI))) }, T5, x)); };
  const olha = (r, def, S, id, ou, x) => { const M = nova(def, S), v = valor(M, id), O = [...new Set([v.t || "Nada"].concat(ou.map((z) => typeof z === "number" ? br(z) : z)))]; if (O.length < 3) throw Error("iguais"); return veja(def, S, mistura(r, O.slice(0, 3)), O[0], Object.assign(typeof v.v === "number" ? { ve: [id, v.t] } : { fica: [id, v.t ? v.v : null] }, T5, x)); };
  const bar = (r, S, ou, x) => Object.assign({ baralho: mistura(r, S.concat(ou)) }, T5, x);
  const itens = (r, n) => nomes(r, n, FEIRA).map((t) => [t, ent(r, 6, 60)]), LISTA = ["ITEM", "QTD"];

  registra({
    gravarM(r, f) {
      const C = um(r, [["NOME", "NOTA", "FALTAS"], ["ITEM", "QTD", "R$"], ["DIA", "HORA", "SALA"]]), G = nomes(r, 3, GENTE), L = [C].concat(G.map((g) => [g, ent(r, 4, 10), ent(r, 0, 9)])), EF = [["negrito", ".Font.Bold = True"], ["amarelo", ".Interior.Color = vbYellow"], ["itálico", ".Font.Italic = True"], ["centro", ".HorizontalAlignment = xlCenter"]], q = 'Range("B2:D2")';
      if (f.forma === "escolha") { if (f.nome) { const R = "Recusa o nome"; return veja(folha(L, [], { def: { selecao: "B2:D2" } }), [], mistura(r, [R, "Grava como Meu_titulo", "Grava só como Meu"]), R, Object.assign({ recusa: { grava: { nome: "Meu titulo" } } }, T5)); } const E = mistura(r, EF).slice(0, 3), t = (a, b) => a[0][0].toUpperCase() + a[0].slice(1) + " e " + b[0], def = folha(L, [mac("Titulo", [q + E[0][1], q + E[1][1]], { atalho: K("E") })]); return veja(def, [K("E")], mistura(r, [t(E[0], E[1]), t(E[0], E[2]), t(E[2], E[1])]), t(E[0], E[1]), Object.assign({ fica: ["B2", C[0]] }, T5)); }
      if (f.atalho) { const E = mistura(r, EF).slice(0, 2), ms = [mac("Um", [q + E[0][1]], { atalho: K("A") }), mac("Dois", [q + E[1][1]], { atalho: K("B") })], i = ent(r, 0, 1), S = [K("AB"[i])]; return pede(folha(L, ms), S, bar(r, S, [K("AB"[1 - i]), "Ctrl+A", "Ctrl+B"], { troca: { Q: { negrito: "negrito", amarelo: "fundo amarelo", "itálico": "itálico", centro: "o texto no centro" }[E[i][0]] } })); }
      const S = [{ grava: { nome: "Titulo", atalho: K("E") } }, "Ctrl+N", { para: 1 }]; return pede(folha(L, [], { def: { selecao: "B2:D2" } }), S, bar(r, S, [{ grava: { nome: "Meu titulo", atalho: K("E") } }]));
    },
    relativaM(r, f) {
      const pal = um(r, ["OK", "FEITO", "VISTO"]), IT = nomes(r, 4, um(r, [GENTE, FEIRA])), L = [["NOME", "SITUAÇÃO"]].concat(IT.map((t) => [t, ""])), cs = ["C3", "C4", "C5", "C6"], ab = mac("Fixa", ['Range("C3").Value = "' + pal + '"'], { atalho: K("A") }), re = mac("Solta", ['ActiveCell.Value = "' + pal + '"'], { atalho: K("B") }), i = ent(r, 1, 3);
      if (f.forma === "escolha") { const rel = r() < .5, def = folha(L, [rel ? re : ab], { cursor: cs[i], dest: cs }), a = rel ? K("B") : K("A"), alvo = rel ? cs[i] : "C3", ou = [rel ? "C3" : cs[i], cs.find((c) => c !== "C3" && c !== cs[i])]; return veja(def, [a], mistura(r, [alvo].concat(ou)), alvo, Object.assign({ fica: [alvo, pal], troca: { P: pal, X: cs[i], K: "Ctrl + Shift + " + (rel ? "B" : "A") } }, T5)); }
      if (f.tres) { const m = mac("Carimbo", ['ActiveCell.Value = "' + pal + '"', "ActiveCell.Offset(1, 0).Select"], { atalho: K("K") }), S = [K("K"), K("K"), K("K")]; return pede(folha(L.slice(0, 4), [m], { cursor: "C3", dest: cs.slice(0, 3) }), S, Object.assign({ baralho: mistura(r, [K("K"), "Delete", "ArrowDown", "Ctrl+K"]), troca: { P: pal } }, T5)); }
      if (f.qual) { const S = [K("B")]; return pede(folha(L, [ab, re], { cursor: cs[i], dest: [cs[i]] }), S, bar(r, S, [K("A"), "Ctrl+B", "Delete"], { troca: { P: pal, X: cs[i] } })); }
      const S = [{ relativa: 1 }, { grava: { nome: "Carimbo", atalho: K("K") } }, Object.assign(poe(pal), { nome: "Escrever " + pal })]; return pede(folha(L, [], { cursor: "C3", dest: cs }), S, bar(r, S, [{ para: 1 }], { troca: { P: pal } }));
    },
    xlsmM(r, f) {
      const L = [LISTA].concat(itens(r, 3)), m = mac("Moeda", ['Range("C3:C5").NumberFormat = "0.00"'], { atalho: K("M") }), SV = (t) => ({ arq: t });
      if (f.forma === "escolha") return veja(folha(L, [m]), [SV("xlsx")], mistura(r, ["Abre sem a macro", "Abre com a macro", "Não abre mais"]), "Abre sem a macro", Object.assign({ fica: ["B2", "ITEM"] }, T5));
      if (f.aviso) { const S = [SV("nao"), SV("xlsm")]; return pede(folha(L, [m], { def: { alerta: "O Projeto VB não pode ser salvo neste tipo de arquivo. Salvar sem ele?" } }), S, bar(r, S, [SV("sim"), SV("xlsx")])); }
      const S = [SV("xlsm")]; return pede(folha(L, [m]), S, bar(r, S, [SV("xlsx"), SV("pdf"), SV("csv")]));
    },
    botaoM(r, f) {
      const X = um(r, [["CASA", "FORA"], ["AZUL", "VERDE"], ["ENTROU", "SAIU"]]), v = [ent(r, 1, 9), ent(r, 1, 9)], mm = X.map((n, i) => mac(n[0] + n.slice(1).toLowerCase(), ['Range("C' + (2 + i) + '").Value = Range("C' + (2 + i) + '") + 1'])), B = (i, id, lugar) => ({ id: id || "c1", tipo: "botao", rotulo: "+1 " + X[i], macro: mm[i].nome, lugar: lugar || "E2:E3" }), LL = X.map((n, i) => [n, v[i]]), O = { tom: rot }, U = (id, t) => ({ usa: { id }, nome: t || "Clicar no botão" });
      if (f.forma === "escolha") { if (f.limpa) { const T = [LISTA].concat(itens(r, 3)), W = [["B3:B5", "Os itens", "B3"], ["C3:C5", "As quantidades", "C3"], ["B3:C5", "Os itens e as quantidades", "B3"]], w = um(r, W), def = folha(T, [mac("Limpar", ['Range("' + w[0] + '").ClearContents'])]); def.abas[0].ctl = [{ id: "c1", tipo: "botao", rotulo: "LIMPAR", macro: "Limpar", lugar: "E2:E3" }]; return veja(def, [U("c1")], mistura(r, W.map((z) => z[1])), w[1], Object.assign({ fica: [w[2], null] }, T5)); } const n = ent(r, 2, 4), i = ent(r, 0, 1), k = um(r, [1, 2, 5]), m = mac("Soma", ['Range("C2").Value = Range("C2") + ' + k]), def = folha([[X[0], v[0]]], [m], O); def.abas[0].ctl = [{ id: "c1", tipo: "botao", rotulo: "SOMAR", macro: "Soma", lugar: "E2:E3" }]; void i; return olha(r, def, Array(n).fill(U("c1")), "C2", [v[0] + k, v[0] + n * k + k, n * k, v[0] + n + 7], { troca: { N: n, V: v[0], X: X[0] } }); }
      const i = ent(r, 0, 1); if (f.dois) { const def = folha(LL, mm, O); def.abas[0].ctl = [Object.assign(B(0, "c1", "E2:E3"), { rotulo: "BOTÃO A" }), Object.assign(B(1, "c2", "E5:E6"), { rotulo: "BOTÃO B" })]; const S = [U("c" + (i + 1), "Clicar no BOTÃO " + "AB"[i])]; return pede(def, S, bar(r, S, [U("c" + (2 - i), "Clicar no BOTÃO " + "BA"[i]), poe(1, "C" + (2 + i)), "Delete"], { troca: { X: X[i] } })); }
      const c = (j) => ({ ctl: B(j), nome: "Botão ligado a " + mm[j].nome }), S = [c(i), U("c1")]; return pede(folha(LL, mm, O), S, bar(r, S, [c(1 - i), "Delete"], { troca: { X: X[i] } }));
    },
    editarM(r, f) {
      const X = um(r, [["PENDENTE", "PAGO"], ["LIVRE", "OCUPADA"], ["OK", "CONFERIDO"]]), CR = [["vbRed", "vermelho"], ["vbGreen", "verde"], ["vbYellow", "amarelo"]], [c1, c2] = mistura(r, CR), IT = nomes(r, 5, FEIRA), L = [["ITEM", "SITUAÇÃO"]].concat(IT.map((t) => [t, ""])), cs = ["C3", "C4", "C5", "C6", "C7"], MX = (a, b) => ({ mexe: [a, b] }), as = (t) => '"' + t + '"';
      if (f.forma === "escolha") { const w = um(r, [[1, 0], [2, 0], [0, 1], [3, 0], [1, 1]]), z = (a, b) => "CD"[b] + (3 + a), alvo = z(w[0], w[1]), ou = [z(w[1] ? 1 : 0, w[1] ? 0 : 1), z(w[0] + 1, w[1]), "C3"].filter((q) => q !== alvo), def = folha(L, [mac("Pula", ["ActiveCell.Offset(" + w.join(", ") + ").Value = " + as("AQUI")])], { cursor: "C3" }); return veja(def, [RODA], mistura(r, [alvo].concat([...new Set(ou)].slice(0, 2))), alvo, Object.assign({ fica: [alvo, "AQUI"], troca: { W: w.join(", ") } }, T5)); }
      if (f.pula) { const m = mac("Carimbo", ["ActiveCell.Value = " + as(X[1]), "ActiveCell.Offset(1, 0).Select"], { atalho: K("K") }), S = [MX("(1, 0)", "(2, 0)"), { roda: true, vezes: 2, nome: "Rodar 2 vezes" }]; return pede(folha(L, [m], { cursor: "C3", dest: ["C3", "C5"] }), S, bar(r, S, [MX("(1, 0)", "(0, 2)"), MX("(1, 0)", "(2, 2)")], { troca: { P: X[1] } })); }
      const m = mac("Marca", ["ActiveCell.Value = " + as(X[0]), "ActiveCell.Interior.Color = " + c1[0]], { atalho: K("K") }), S = [MX(as(X[0]), as(X[1])), MX(c1[0], c2[0])]; return pede(folha(L, [m], { cursor: "C3", dest: cs }), S, bar(r, S, [MX(as(X[0]), X[1]), MX(c1[0], c2[1])], { troca: { A: X[0], B: X[1], C: c2[1] } }));
    },
    rangeM(r, f) {
      return tenta(() => {
        const X = um(r, [["LARGURA", "ALTURA", "ÁREA", "*"], ["PREÇO", "QTD", "TOTAL", "*"], ["TINHA", "SAIU", "SOBROU", "-"]]), a = ent(r, 12, 30), b = ent(r, 2, 9), R = (c) => 'Range("' + c + '")', O = { tom: rot, dest: ["C4"] }, LL = [[X[0], a], [X[1], b], [X[2], ""]], conta = R("C4") + ".Value = " + R("C2") + " " + X[3] + " " + R("C3");
        if (f.junta) { const C = um(r, [["CÓDIGO", "COR", "ETIQUETA", "azul"], ["SALA", "TURNO", "PLACA", "noite"], ["RUA", "CASA", "ENDEREÇO", "B"]]); return completa(r, folha([[C[0], a], [C[1], C[3]], [C[2], ""]], [mac("Junta", [FURO])], O), R("C4") + " = " + R("C2") + ' & "-" & ' + R("C3"), [R("C4") + " = " + R("C2") + " - " + R("C3"), R("C4") + " = " + R("C2") + " & " + R("C3")], { troca: { A: C[0], B: C[1], C: C[2], V: a + "-" + C[3] } }); }
        if (f.forma === "escolha") { if (f.velho) { const n = b + ent(r, 1, 5), def = folha(LL, [mac("Conta", [conta])], O), v1 = X[3] === "*" ? a * b : a - b, v2 = X[3] === "*" ? a * n : a - n; return olha(r, def, [RODA, poe(n, "C3")], "C4", [v2, v1 + n, 0], { troca: { V: v1, B: X[1], N: n, C: X[2] } }); } const k = um(r, [2, 3, 10]), def = folha([[X[0], a], [X[1], b], ["RESULTADO", ""]], [mac("Conta", [R("C4") + " = " + R("C2") + " + " + R("C3"), R("C4") + " = " + R("C4") + " * " + k])], O); return olha(r, def, [RODA], "C4", [a + b, a + b * k, a * k], {}); }
        return completa(r, folha(LL, [mac("Conta", [FURO])], O), conta, [R("C2") + ".Value = " + R("C4") + " " + X[3] + " " + R("C3"), R("C4") + ".Value = " + R("C2") + " + " + R("C3")], { troca: { A: X[0], B: X[1], C: X[2], S: X[3] === "*" ? "vezes" : "menos" } });
      });
    },
    ultimaM(r, f) {
      return tenta(() => {
        const n = ent(r, 3, 4), L = [LISTA].concat(itens(r, n)), U = 'u = Range("B2").End(xlDown).Row', fx = n === 3 ? 5 : 6;
        if (f.forma === "escolha") { if (f.buraco) { const LL = L.slice(); while (LL.length < 5) LL.push([um(r, ["Escudo", "Anel"]), ent(r, 5, 50)]); const k = ent(r, 2, 3); LL[k] = ["", LL[k][1]]; const def = folha(LL, [mac("Acha", [U, 'Range("E2").Value = u'])], { dest: ["E2"] }); return olha(r, def, [RODA], "E2", [6, k + 2, k], { troca: { L: k + 2 } }); } const def = folha(L, [mac("Acha", [U, 'Range("E2").Value = u'])], { dest: ["E2"] }); return olha(r, def, [RODA], "E2", [n, n + 1, n + 3], {}); }
        if (f.soma) return completa(r, folha(L, [mac("Soma", [U, FURO, 'Range("C" & u + 1).Value = s'])]), 's = WorksheetFunction.Sum(Range("C3:C" & u))', ['s = WorksheetFunction.Sum(Range("C3:C' + (fx === 6 ? 5 : 4) + '"))', 's = WorksheetFunction.Sum(Range("C2:C" & u - 1))'], {});
        return completa(r, folha(L, [mac("Fim", [U, FURO])]), 'Range("B" & u + 1).Value = "TOTAL"', ['Range("B' + (n === 3 ? 5 : 5) + '").Value = "TOTAL"', 'Range("B" & u).Value = "TOTAL"'], {});
      });
    },
    regiaoM(r, f) {
      return tenta(() => {
        const n = ent(r, 3, 4), L = [LISTA].concat(itens(r, n)), RG = "ActiveCell.CurrentRegion";
        if (f.forma === "escolha") { const cola = r() < .5, k = cola ? 3 : 2, LL = [LISTA].concat(itens(r, k)); if (!cola) LL.push(["", ""]); LL.push(["Conferido hoje", ""]); return veja(folha(LL, [mac("Moldura", [RG + ".Borders.LineStyle = xlContinuous"])], { cursor: "B3" }), [RODA], mistura(r, ["Pega", "Não pega", "Pega só a frase"]), cola ? "Pega" : "Não pega", Object.assign({ fica: ["B" + (cola ? 6 : 6), "Conferido hoje"] }, T5)); }
        if (f.linha) return completa(r, folha(L, [mac("Titulo", [FURO])], { cursor: "B3" }), RG + ".Rows(1).Font.Bold = True", [RG + ".Columns(1).Font.Bold = True", RG + ".Font.Bold = True"], {});
        return completa(r, folha(L, [mac("Moldura", [FURO])], { cursor: "B3" }), RG + ".Borders.LineStyle = xlContinuous", ['Range("B2:C4").Borders.LineStyle = xlContinuous', "ActiveCell.Borders.LineStyle = xlContinuous"], { troca: { N: n + 1 } });
      });
    },
    seM(r, f) {
      return tenta(() => {
        const X = um(r, [["NOTA", 6, "PASSA", "FICA", "Passa quem tem 6 ou mais"], ["IDADE", 18, "ENTRA", "ESPERA", "Entra quem tem 18 ou mais"], ["PESO", 23, "PAGA", "GRÁTIS", "Paga quem leva 23 quilos ou mais"]]), R = 'Range("C2")', corpo = (h) => [h, '  Range("C3") = "' + X[2] + '"', "Else", '  Range("C3") = "' + X[3] + '"', "End If"], O = { tom: rot, dest: ["C3"] };
        if (f.min) { const a = ent(r, 3, 20), b = a + (r() < .5 ? ent(r, 1, 9) : -ent(r, 1, 2)), def = folha([["TEM", a], ["MÍNIMO", b], ["AVISO", ""]], [mac("Avisa", [FURO, '  Range("C4") = "PEDIR"', "Else", '  Range("C4") = "OK"', "End If"])], { tom: rot, dest: ["C4"] }); return completa(r, def, 'If Range("C2") < Range("C3") Then', ['If Range("C2") > Range("C3") Then', 'If Range("C3") < Range("C2") Then'], {}); }
        if (f.forma === "escolha") { const op = um(r, [">", ">="]), v = um(r, [X[1], X[1], X[1] + 1, X[1] - 1]), def = folha([[X[0], v], ["AVISO", ""]], [mac("Decide", corpo("If " + R + " " + op + " " + X[1] + " Then"))], O); return olha(r, def, [RODA], "C3", [X[2], X[3], "Nada"], { troca: { N: X[0], V: v } }); }
        return completa(r, folha([[X[0], X[1]], ["AVISO", ""]], [mac("Decide", corpo("▢"))], O), "If " + R + " >= " + X[1] + " Then", ["If " + R + " > " + X[1] + " Then", "If " + R + " < " + X[1] + " Then"], { troca: { Q: X[4], N: X[0] } });
      });
    },
    paraM(r, f) {
      return tenta(() => {
        const k = ent(r, 3, 9), n = ent(r, 3, 5), O = (i) => 'Range("B2").Offset(' + i + ")";
        if (f.zebra) { const L = [LISTA].concat(itens(r, 5)); return completa(r, folha(L, [mac("Zebra", ["Set r = ActiveCell.CurrentRegion", FURO, "  r.Rows(i).Interior.Color = RGB(217, 217, 217)", "Next i"])], { cursor: "B2" }), "For i = 2 To r.Rows.Count Step 2", ["For i = 2 To r.Rows.Count", "For i = 1 To r.Rows.Count Step 2"], {}); }
        if (f.forma === "escolha") { if (f.fim) { const a = ent(r, 2, 4), def = folha([["CONTA"]], [mac("Conta", ["For i = 1 To " + n, "  " + O("i, 0") + " = i * " + a, "Next i"])]); return olha(r, def, [RODA], "B" + (2 + n), [n, (n + 1) * a, a], { troca: { N: n } }); } const v = ent(r, 2, 3), lado = r() < .4, def = folha([["VOLTA"]], [mac("Numera", ["For i = 1 To 4", "  " + O(lado ? "0, i" : "i, 0") + " = i", "Next i"])]), alvo = lado ? "BCDEF"[v] + 2 : "B" + (2 + v), ou = [lado ? "B" + (2 + v) : "BCDEF"[v] + 2, lado ? "BCDEF"[v - 1] + 2 : "B" + (1 + v)]; def.abas[0].largas = { A: .3 }; return veja(def, [RODA], mistura(r, [alvo].concat(ou)), alvo, Object.assign({ fica: [alvo, v], troca: { V: v } }, T5)); }
        const def = folha([["TABUADA"]], [mac("Tabuada", ["For i = 1 To 5", "  ▢", "Next i"])], { dest: ["B3", "B4", "B5", "B6", "B7"] }); return completa(r, def, O("i, 0") + ".Value = i * " + k, [O("1, 0") + ".Value = i * " + k, O("0, i") + ".Value = i * " + k], { troca: { K: k } });
      });
    },
    cadaM(r, f) {
      return tenta(() => {
        const X = um(r, [["FALTAS", 5, "mais de 5 faltas", ">"], ["ESTOQUE", 10, "estoque menor que 10", "<"], ["ATRASO", 15, "mais de 15 minutos de atraso", ">"]]), v = Array.from({ length: 4 }, () => ent(r, 1, X[1] * 2)), quem = v.filter((z) => X[3] === ">" ? z > X[1] : z < X[1]).length, G = nomes(r, 4, X[0] === "ESTOQUE" ? FEIRA : GENTE), L = [["NOME", X[0]]].concat(G.map((g, i) => [g, v[i]])), EA = 'For Each c In Range("C3:C6")', op = X[3] === ">" ? "<" : ">", IF = (o) => "If c.Value " + o + " " + X[1] + " Then c.Interior.Color = vbYellow"; if (!quem || quem === 4 || v.includes(X[1])) throw Error("iguais");
        if (f.texto) { const N = nomes(r, 4, GENTE), T = N.map((t, i) => [i === 1 ? "  " + t.toLowerCase() : i === 2 ? t + "  " : t.toLowerCase()]); return completa(r, folha([["NOME"]].concat(T), [mac("Limpa", ['For Each c In Range("B3:B6")', FURO, "Next c"])]), "c.Value = UCase(Trim(c.Value))", ["c.Value = UCase(c.Value)", "c.Value = Trim(c.Value)"], {}); }
        if (f.forma === "escolha") return veja(folha(L, [mac("Pinta", [EA, "  " + IF(X[3]), "Next c"])]), [RODA], mistura(r, [...new Set([quem, 4 - quem, 4, 0, 5])].slice(0, 3).map(String)), String(quem), Object.assign({ fica: ["C3", v[0]] }, T5));
        return completa(r, folha(L, [mac("Pinta", [EA, FURO, "Next c"])]), IF(X[3]), ["c.Interior.Color = vbYellow", IF(op)], { troca: { Q: X[2] } });
      });
    },
    enquantoM(r, f) {
      return tenta(() => {
        const GR = nomes(r, 2, ["Solda", "Torno", "Copa", "Horta"]), N = nomes(r, 4, GENTE), L = [["SETOR", "NOME"], [GR[0], N[0]], ["", N[1]], [GR[1], N[2]], ["", N[3]]], corpo = (w, a) => ['Set c = Range("B3")', w, '  If c.Value = "" Then c.Value = c.Offset(-1, 0).Value', a, "Loop"], W = 'Do While c.Offset(0, 1).Value <> ""', A = "Set c = c.Offset(1, 0)";
        if (f.forma === "escolha") { const k = ent(r, 1, 3), LL = [["NOME", "OK?"]].concat(nomes(r, 4, GENTE).map((g, i) => [i === k ? "" : g, ""])), def = folha(LL, [mac("Marca", ['Set c = Range("B3")', 'Do While c.Value <> ""', '  c.Offset(0, 1).Value = "SIM"', "  " + A, "Loop"])]); return veja(def, [RODA], mistura(r, [...new Set([k, 3, 4, k + 1, 5])].slice(0, 3).map(String)), String(k), Object.assign({ fica: ["C" + (2 + k), "SIM"], troca: { L: 3 + k } }, T5)); }
        if (f.ate) return completa(r, folha(L, [mac("Preenche", corpo("▢", "  " + A))]), W, ['Do While c.Value <> ""', 'Do While c.Offset(0, 1).Value = ""'], {});
        return completa(r, folha(L, [mac("Preenche", corpo(W, FURO))]), A, ["Set c = c.Offset(0, 1)", "Set c = c.Offset(2, 0)"], {});
      });
    },
    abasM(r, f) {
      return tenta(() => {
        const X = um(r, [["MÊS", "ANO"], ["SALA", "LIVRO"], ["LOJA", "RESUMO"]]), v = [ent(r, 10, 40), ent(r, 10, 40), ent(r, 50, 99)], ab = (n, i, t) => ({ nome: n, cel: { B2: t || "GASTO", C2: v[i] }, tom: { B2: "cab", C2: "cheia" }, largas: { A: .3 } }), mk = (L, m) => ({ abas: L, cursor: "B2", macros: [m] }), laco = (l) => mac("Todas", ["For Each ws In Worksheets", l === "▢" ? FURO : "  " + l, "Next ws"]), T = { X: X[0], Y: X[1] }, LK = 'If ws.Name Like "' + X[0] + '*" Then ', Z = 'ws.Range("C2").Value = 0', PO = { cols: 5, linhas: 5 };
        if (f.capa) { const N = 'ws.Range("B2").Font.Bold = True'; return completa(r, mk([ab("CAPA", 2, "RELATÓRIO"), ab("SUL", 0, "SUL"), ab("NORTE", 1, "NORTE")], laco("▢")), 'If ws.Name <> "CAPA" Then ' + N, ['If ws.Name = "CAPA" Then ' + N, N], Object.assign({ troca: T }, PO)); }
        const AB = [ab(X[0] + " 1", 0), ab(X[0] + " 2", 1), ab(X[1], 2)]; if (f.forma === "escolha") { const lk = r() < .6, i = lk ? 2 : ent(r, 1, 2), alvo = AB[i].nome; return olha(r, mk(AB, laco((lk ? LK : "") + Z)), [RODA, { vaiAba: alvo }], "C2", [0, v[i], v[0] + v[1] + v[2]], Object.assign({ troca: { A: alvo, V: v[i] } }, PO)); }
        return completa(r, mk(AB, laco("▢")), LK + Z, [Z, 'If ws.Name = "' + X[0] + '" Then ' + Z], Object.assign({ troca: T }, PO));
      });
    },
    eventoM(r, f) {
      const ev = (l) => ({ nome: "Worksheet_Change", evento: true, codigo: ["Private Sub Worksheet_Change(ByVal Target As Range)", "  Application.EnableEvents = False", l === "▢" ? FURO : "  " + l, "  Application.EnableEvents = True", "End Sub"] }), pl = um(r, ["abc1d23", "xyz9k88", "rua4b56"]), L1 = [["PLACA"], ["BRA2E19"]];
      if (f.data) return tenta(() => { const IT = nomes(r, 3, ["Lixar", "Pintar", "Furar", "Soldar", "Lavar"]), def = folha([["TAREFA", "DESDE"]].concat(IT.slice(0, 2).map((t) => [t, 46360])), [ev("▢")], { cursor: "B3", aba: { nf: { "C3:D6": "dd/mm/yyyy" } } }); return completa(r, def, "Target.Offset(0, 1).Value = Date", ["Target.Offset(1, 0).Value = Date", "ActiveCell.Value = Date"], { troca: { X: IT[2] } }, poe(IT[2], "B3")); });
      if (f.forma === "escolha") { const W = um(r, [["Target.Value = UCase(Target.Value)", pl, pl.toUpperCase(), [pl, "Target"]], ['If Target.Value = "ÁGUA" Then Target.Value = "SECO"', um(r, ["ÁGUA", "FOGO"]), null, ["SECO", "ÁGUA", "FOGO"]]]), def = folha(L1, [ev(W[0])], { cursor: "B4", dest: ["B4"] }); return olha(r, def, [poe(W[1], "B4")], "B4", W[3], { troca: { X: W[1] } }); }
      return tenta(() => completa(r, folha(L1, [ev("▢")], { cursor: "B4", dest: ["B4"] }), "Target.Value = UCase(Target.Value)", ["ActiveCell.Value = UCase(ActiveCell.Value)", "Target.Value = LCase(Target.Value)"], { troca: { X: pl } }, poe(pl, "B4")));
    }
  });

  CA1.BLOCOS.push({
    id: "E25", encontro: 25, nome: "Macros", titulo: "Oficina dos Autômatos",
    comandos: {
      gravarM: { nome: "Gravar uma macro", licao: "e25-gravar", teclas: "Gravar Macro", golpe: ["Gravador", "raio", "Gravar"], bicho: "repeteco", vilao: "Repeteco de Todo Dia", outros: [["senta", "Rato do Relatório"]],
        faz: "Guarda o que você faz, para repetir com um atalho.", onde: "Formatar o mesmo relatório toda manhã.", dica: "Nome sem espaço. E no fim, o gravador precisa parar.", porque: "Entre gravar e parar, cada gesto vira uma linha de código. O atalho com Shift não rouba um do Excel." },
      relativaM: { nome: "A partir de onde estou", licao: "e25-relativa", teclas: "Usar Referências Relativas", golpe: ["Bússola", "corte", "Relativa"], bicho: "trocaletra", vilao: "Trocaletra do Lugar", outros: [["repeteco", "Repeteco do Mesmo Canto"]],
        faz: "A macro age na célula em que você está.", onde: "Carimbar OK em qualquer linha.", dica: "O código diz Range ou ActiveCell?", porque: "Range(\"C3\") é sempre a C3. ActiveCell é a célula em que você está. Ligue a relativa antes de gravar." },
      xlsmM: { nome: "Guardar o arquivo com a macro", licao: "e25-xlsm", teclas: "F12, .xlsm", golpe: ["Cofre", "corte", ".xlsm"], bicho: "guarda", vilao: "Guarda do Arquivo", outros: [["trocaletra", "Trocaletra do .xlsx"]],
        faz: "Salva a planilha e o código juntos.", onde: "Sempre que houver macro no arquivo.", dica: "Que tipo de arquivo guarda código?", porque: ".xlsx joga a macro fora, e .xlsm guarda. No aviso, Sim quer dizer salvar sem ela." },
      botaoM: { nome: "Um botão que roda a macro", licao: "e25-botao", teclas: "Inserir › Botão", golpe: ["Botão", "corte", "Botão"], bicho: "senta", vilao: "Rato dos Botões Mudos", outros: [["guarda", "Guarda do Painel"]],
        faz: "Um clique roda a macro.", onde: "Planilha para quem não conhece atalho.", dica: "Leia a macro. Que célula ela muda?", porque: "O botão só chama a macro que você ligou a ele. O texto dele deve dizer o que acontece." },
      editarM: { nome: "Mudar uma palavra no código", licao: "e25-editar", teclas: "Alt + F11", golpe: ["Cinzel", "corte", "Alt + F11"], bicho: "bruxa", vilao: "Bruxa das Aspas", outros: [["senta", "Rato do Código"]],
        faz: "Troca um pedaço sem gravar tudo de novo.", onde: "Outra palavra, outra cor, outro passo.", dica: "Texto tem aspas. Cor tem nome em inglês.", porque: "Offset(linhas, colunas): o primeiro número desce, e o segundo anda para a direita." },
      rangeM: { nome: "Escrever a primeira macro", licao: "e25-range", teclas: "Range(\"C4\").Value =", golpe: ["Pena", "raio", "Range"], bicho: "gosma", vilao: "Gosma da Conta à Mão", outros: [["bruxa", "Bruxa do Lado Errado"]],
        faz: "Escreve em uma célula o resultado de uma conta.", onde: "Contas que o gravador não faz.", dica: "Quem recebe fica do lado esquerdo.", porque: "O lado esquerdo recebe o que está à direita do sinal de igual. A macro escreve o número, e não a fórmula: se os dados mudam, é preciso rodar de novo." },
      ultimaM: { nome: "Achar a última linha", licao: "e25-ultima", teclas: "End(xlDown).Row", golpe: ["Âncora", "corte", "xlDown"], bicho: "torre", vilao: "Torre que Cresce", outros: [["gosma", "Gosma do Endereço Fixo"]],
        faz: "Descobre onde a lista acaba, hoje.", onde: "Lista que muda de tamanho todo dia.", dica: "u é a última linha cheia. E a primeira vazia?", porque: "End(xlDown) é o Ctrl + ↓. A última cheia é u, e a primeira vazia é u + 1. Ele para na primeira falha." },
      regiaoM: { nome: "A tabela do tamanho que for", licao: "e25-regiao", teclas: "CurrentRegion", golpe: ["Laço", "chuva", "CurrentRegion"], bicho: "meio", vilao: "Meio-a-Meio da Moldura", outros: [["torre", "Torre da Tabela"]],
        faz: "Pega o bloco inteiro em volta da célula.", onde: "Borda, cor, cópia de uma tabela.", dica: "O que está encostado no bloco entra.", porque: "CurrentRegion é o Ctrl + T da planilha. Uma linha vazia separa. Rows(1) é só a primeira linha do bloco." },
      seM: { nome: "A macro que decide", licao: "e25-se", teclas: "If … Then … Else", golpe: ["Balança", "raio", "If"], bicho: "oca", vilao: "Boca Oca da Dúvida", outros: [["meio", "Meio-a-Meio do Limite"]],
        faz: "Segue um caminho ou o outro.", onde: "Avisar, aprovar, pedir mais.", dica: "O número do limite entra ou fica de fora?", porque: ">= inclui o próprio limite, e > não inclui. O que vem depois de Else é o outro caminho." },
      paraM: { nome: "Repetir um número certo de vezes", licao: "e25-conta-vezes", teclas: "For i = 1 To 5", golpe: ["Roda", "chuva", "For"], bicho: "centolinha", vilao: "Centolinha das Voltas", outros: [["oca", "Boca Oca do Contador"]],
        faz: "Repete, e i vale mais um a cada volta.", onde: "Numerar, tabuada, linha sim e linha não.", dica: "Na 3ª volta, i vale 3. Onde o i aparece?", porque: "O i precisa estar no endereço, senão todas as voltas escrevem no mesmo lugar. Step 2 anda de dois em dois." },
      cadaM: { nome: "Passar por cada célula", licao: "e25-cada-celula", teclas: "For Each c In", golpe: ["Lupa", "chuva", "For Each"], bicho: "risquinho", vilao: "Risquinho de Uma em Uma", outros: [["centolinha", "Centolinha da Lista"]],
        faz: "Olha uma célula por vez, até a última.", onde: "Pintar só alguns, limpar nomes.", dica: "O c é a célula da vez. Ela sempre muda, ou só às vezes?", porque: "Sem o If, todas recebem a cor. Trim tira os espaços das pontas, e UCase deixa em maiúsculas." },
      enquantoM: { nome: "Repetir até acabar", licao: "e25-enquanto", teclas: "Do While … Loop", golpe: ["Corrente", "raio", "Do While"], bicho: "fantasma", vilao: "Fantasma sem Fim", outros: [["risquinho", "Risquinho do Vazio"]],
        faz: "Repete enquanto a pergunta for verdade.", onde: "Preencher vazios, lista sem tamanho certo.", dica: "O que faz o laço andar para a próxima linha?", porque: "Sem andar, a pergunta nunca muda e o laço não acaba. A pergunta olha uma coluna que está sempre cheia." },
      abasM: { nome: "Passar por várias abas", licao: "e25-abas", teclas: "For Each ws In Worksheets", golpe: ["Vento", "chuva", "Worksheets"], bicho: "placa", vilao: "Placa das Doze Abas", outros: [["fantasma", "Fantasma do Resumo"]],
        faz: "Faz a mesma coisa em cada aba.", onde: "Doze meses, várias lojas.", dica: "Que aba não pode ser tocada?", porque: "Sem o If, ela mexe em todas, até no resumo. Like com asterisco pega as que começam assim, e <> deixa uma de fora." },
      eventoM: { nome: "A macro que roda sozinha", licao: "e25-evento", teclas: "Worksheet_Change", golpe: ["Sino", "raio", "Change"], bicho: "ogro", vilao: "Ogro do Esquecimento", outros: [["placa", "Placa do Atalho"]],
        faz: "Roda quando alguém muda uma célula.", onde: "Pôr em maiúsculas, anotar a data.", dica: "Quem é a célula que mudou: Target ou ActiveCell?", porque: "Depois do Enter, a célula ativa já é a de baixo. Quem mudou é Target." }
    },
    situacoes: {
      gravarM: [
        { id: "25a1", tipo: "gravarM", forma: "fazer", cfg: {}, cena: ["O cabeçalho já está selecionado."], pergunta: "Grave uma macro que põe negrito." },
        { id: "25a2", tipo: "gravarM", forma: "escolha", cfg: {}, cena: ["Vou apertar Ctrl + Shift + E."], pergunta: "Como o cabeçalho fica?" },
        { id: "25a3", tipo: "gravarM", forma: "escolha", cfg: { nome: 1 }, cena: ["Em Gravar Macro, escrevo o nome Meu titulo, com espaço."], pergunta: "O que o Excel faz?" },
        { id: "25a4", tipo: "gravarM", forma: "fazer", cfg: { atalho: 1 }, cena: ["Há duas macros. Leia o que cada uma faz."], pergunta: "Ponha {Q} no cabeçalho." }
      ],
      relativaM: [
        { id: "25b1", tipo: "relativaM", forma: "fazer", cfg: {}, cena: ["O carimbo {P} tem que servir em qualquer célula. Eu paro o gravador no fim."], pergunta: "Prepare, grave e carimbe." },
        { id: "25b2", tipo: "relativaM", forma: "escolha", cfg: {}, cena: ["O cursor está em {X}. Vou apertar {K}."], pergunta: "Onde aparece {P}?" },
        { id: "25b3", tipo: "relativaM", forma: "fazer", cfg: { qual: 1 }, cena: ["O cursor está em {X}. Uma das macros só sabe ir a um lugar."], pergunta: "Carimbe {P} em {X}." },
        { id: "25b4", tipo: "relativaM", forma: "fazer", cfg: { tres: 1 }, cena: ["Depois de escrever, esta macro já desce uma linha."], pergunta: "Carimbe as três com {P}." }
      ],
      xlsmM: [
        { id: "25c1", tipo: "xlsmM", forma: "escolha", cfg: {}, cena: ["O arquivo tem uma macro. Vou salvar como .xlsx e fechar."], pergunta: "Amanhã, como ele abre?" },
        { id: "25c2", tipo: "xlsmM", forma: "fazer", cfg: {}, cena: ["O colega vai receber o arquivo e precisa rodar a macro."], pergunta: "Salve no tipo certo." },
        { id: "25c3", tipo: "xlsmM", forma: "fazer", cfg: { aviso: 1 }, cena: ["Você mandou salvar como .xlsx, e apareceu um aviso."], pergunta: "Guarde sem perder a macro." },
        { id: "25c4", forma: "situacao", roteiro: "e25-sit-desconhecido" }
      ],
      botaoM: [
        { id: "25d1", tipo: "botaoM", forma: "fazer", cfg: {}, cena: ["Há duas macros prontas, e nenhum botão."], pergunta: "Faça o botão de {X} e marque um ponto." },
        { id: "25d2", tipo: "botaoM", forma: "escolha", cfg: {}, cena: ["{X} está em {V}. Vou clicar {N} vezes no botão."], pergunta: "Quanto fica em C2?" },
        { id: "25d3", tipo: "botaoM", forma: "fazer", cfg: { dois: 1 }, cena: ["Os botões não dizem o que fazem. O BOTÃO A roda a primeira macro, e o BOTÃO B, a segunda."], pergunta: "Marque um ponto para {X}." },
        { id: "25d4", tipo: "botaoM", forma: "escolha", cfg: { limpa: 1 }, cena: ["Vou clicar em LIMPAR."], pergunta: "O que some?" }
      ],
      editarM: [
        { id: "25e1", tipo: "editarM", forma: "fazer", cfg: {}, cena: ["A macro escreve {A}. Agora precisa escrever {B}, em {C}."], pergunta: "Mude só o necessário no código." },
        { id: "25e2", tipo: "editarM", forma: "escolha", cfg: {}, cena: ["O cursor está em C3, e o código diz Offset({W})."], pergunta: "Onde aparece AQUI?" },
        { id: "25e3", tipo: "editarM", forma: "fazer", cfg: { pula: 1 }, cena: ["O carimbo desce uma linha. Agora precisa pular uma: de C3 para C5."], pergunta: "Mude o código e carimbe as duas." }
      ],
      rangeM: [
        { id: "25f1", tipo: "rangeM", forma: "fazer", cfg: {}, cena: ["{C} é {A} {S} {B}, e vai em C4."], pergunta: "Complete a macro e rode." },
        { id: "25f2", tipo: "rangeM", forma: "escolha", cfg: { velho: 1 }, cena: ["Rodei a macro: {C} deu {V}. Depois troquei {B} por {N}, e não rodei de novo."], pergunta: "Quanto C4 mostra?" },
        { id: "25f3", tipo: "rangeM", forma: "fazer", cfg: { junta: 1 }, cena: ["{C} junta {A} e {B}, com um traço no meio: {V}."], pergunta: "Complete a macro e rode." },
        { id: "25f4", tipo: "rangeM", forma: "escolha", cfg: {}, cena: ["A macro roda uma linha de cada vez, de cima para baixo."], pergunta: "Quanto fica em C4?" }
      ],
      ultimaM: [
        { id: "25g1", tipo: "ultimaM", forma: "fazer", cfg: {}, cena: ["A lista muda de tamanho todo dia."], pergunta: "Escreva TOTAL logo abaixo do último item." },
        { id: "25g2", tipo: "ultimaM", forma: "escolha", cfg: {}, cena: ["A macro escreve o valor de u em E2."], pergunta: "Quanto vale u?" },
        { id: "25g3", tipo: "ultimaM", forma: "fazer", cfg: { soma: 1 }, cena: ["A última linha da macro escreve s embaixo da coluna C."], pergunta: "Faça s somar a QTD inteira." },
        { id: "25g4", tipo: "ultimaM", forma: "escolha", cfg: { buraco: 1 }, cena: ["A linha {L} está sem o nome do item."], pergunta: "Quanto vale u?" },
        { id: "25g5", forma: "situacao", roteiro: "e25-sit-cresceu" }
      ],
      regiaoM: [
        { id: "25h1", tipo: "regiaoM", forma: "fazer", cfg: {}, cena: ["Hoje a tabela tem {N} linhas. Amanhã, ninguém sabe."], pergunta: "Ponha bordas na tabela inteira." },
        { id: "25h2", tipo: "regiaoM", forma: "escolha", cfg: {}, cena: ["O cursor está na tabela. Há uma frase embaixo dela."], pergunta: "A moldura pega a frase?" },
        { id: "25h3", tipo: "regiaoM", forma: "fazer", cfg: { linha: 1 }, cena: ["O cursor está no meio da tabela."], pergunta: "Ponha negrito só na linha de títulos." }
      ],
      seM: [
        { id: "25i1", tipo: "seM", forma: "fazer", cfg: {}, cena: ["{Q}. Aqui, {N} está bem no limite."], pergunta: "Complete a macro e rode." },
        { id: "25i2", tipo: "seM", forma: "escolha", cfg: {}, cena: ["{N} é {V}. Vou rodar a macro."], pergunta: "O que aparece em C3?" },
        { id: "25i3", tipo: "seM", forma: "fazer", cfg: { min: 1 }, cena: ["É para PEDIR quando TEM for menor que o MÍNIMO."], pergunta: "Complete a macro e rode." }
      ],
      paraM: [
        { id: "25j1", tipo: "paraM", forma: "fazer", cfg: {}, cena: ["São 5 voltas, uma para cada linha da tabuada do {K}."], pergunta: "Complete a macro e rode." },
        { id: "25j2", tipo: "paraM", forma: "escolha", cfg: {}, cena: ["A cada volta, a macro escreve o valor de i."], pergunta: "Em que célula aparece o {V}?" },
        { id: "25j3", tipo: "paraM", forma: "fazer", cfg: { zebra: 1 }, cena: ["É para pintar uma linha sim e outra não, a partir da 2ª."], pergunta: "Complete a macro e rode." },
        { id: "25j4", tipo: "paraM", forma: "escolha", cfg: { fim: 1 }, cena: ["O laço dá {N} voltas."], pergunta: "Qual é o último número que ela escreve?" },
        { id: "25j5", forma: "situacao", roteiro: "e25-sit-quinta-aba" }
      ],
      cadaM: [
        { id: "25k1", tipo: "cadaM", forma: "fazer", cfg: {}, cena: ["Pinte só quem tem {Q}."], pergunta: "Complete a macro e rode." },
        { id: "25k2", tipo: "cadaM", forma: "escolha", cfg: {}, cena: ["A macro passa por C3, C4, C5 e C6."], pergunta: "Quantas células ficam amarelas?" },
        { id: "25k3", tipo: "cadaM", forma: "fazer", cfg: { texto: 1 }, cena: ["Há nomes em minúsculas e com espaço nas pontas."], pergunta: "Deixe todos em maiúsculas, sem espaço sobrando." },
        { id: "25k4", forma: "situacao", roteiro: "e25-sit-qual-laco" }
      ],
      enquantoM: [
        { id: "25l1", tipo: "enquantoM", forma: "fazer", cfg: {}, cena: ["Cada vazio repete o SETOR de cima. Falta a linha que faz o laço andar."], pergunta: "Complete a macro e rode." },
        { id: "25l2", tipo: "enquantoM", forma: "escolha", cfg: {}, cena: ["O nome da linha {L} está vazio."], pergunta: "Quantos SIM a macro escreve?" },
        { id: "25l3", tipo: "enquantoM", forma: "fazer", cfg: { ate: 1 }, cena: ["Cada vazio repete o SETOR de cima, e NOME está sempre cheio."], pergunta: "Até quando repetir? Complete e rode." }
      ],
      abasM: [
        { id: "25m1", tipo: "abasM", forma: "fazer", cfg: {}, cena: ["É para zerar C2 em cada {X}. A aba {Y} não pode ser tocada."], pergunta: "Complete a macro e rode." },
        { id: "25m2", tipo: "abasM", forma: "escolha", cfg: {}, cena: ["Em {A}, C2 tem {V}. Vou rodar a macro e abrir essa aba."], pergunta: "Quanto C2 mostra em {A}?" },
        { id: "25m3", tipo: "abasM", forma: "fazer", cfg: { capa: 1 }, cena: ["Negrito no B2 de todas as abas, menos na CAPA."], pergunta: "Complete a macro e rode." }
      ],
      eventoM: [
        { id: "25n1", tipo: "eventoM", forma: "fazer", cfg: {}, cena: ["Toda placa digitada deve ficar em maiúsculas, sozinha."], pergunta: "Complete o código e teste com {X}." },
        { id: "25n2", tipo: "eventoM", forma: "escolha", cfg: {}, cena: ["Este código roda quando a aba muda. Vou digitar {X} em B4."], pergunta: "O que B4 mostra depois do Enter?" },
        { id: "25n3", tipo: "eventoM", forma: "fazer", cfg: { data: 1 }, cena: ["Mudou a TAREFA, a data de hoje aparece ao lado."], pergunta: "Complete o código e troque a primeira por {X}." }
      ]
    },
    fases: [
      { nome: "Bancada do Gravador", parte: "Gravar e repetir", reg: 0, lugar: 5, novos: ["gravarM", "relativaM"], bichos: ["repeteco", "trocaletra", "senta"], lutas: [["gravarM", "25a2", 0], ["gravarM", "25a1", 1], ["relativaM", "25b2", 0], ["relativaM", "25b1", 1], ["gravarM", "25a3", 1], ["rolagemC", "*", 2], ["relativaM", "25b3", 1]], chefe: { nome: "Repeteco de Todo Dia", bicho: "repeteco", rodadas: [["gravarM", "25a4"], ["relativaM", "25b4"], ["relativaM", "*"]] } },
      { nome: "Porta do Cofre", parte: "Gravar e repetir", reg: 0, lugar: 3, novos: ["xlsmM", "botaoM"], bichos: ["guarda", "senta", "trocaletra"], lutas: [["xlsmM", "25c1", 0], ["xlsmM", "25c2", 1], ["botaoM", "25d2", 0], ["botaoM", "25d1", 1], ["xlsmM", "25c4", 1], ["cruzaD", "*", 2], ["botaoM", "25d4", 1]], chefe: { nome: "Guarda do Arquivo", bicho: "guarda", rodadas: [["xlsmM", "25c3"], ["botaoM", "25d3"], ["relativaM", "*"]] } },
      { nome: "Mesa do Escriba", parte: "Ler e mudar o código", reg: 1, lugar: 7, novos: ["editarM", "rangeM"], bichos: ["bruxa", "gosma", "senta"], lutas: [["editarM", "25e2", 0], ["editarM", "25e1", 1], ["rangeM", "25f4", 0], ["rangeM", "25f1", 1], ["botaoM", "*", 2], ["opcoesC", "*", 2], ["rangeM", "25f2", 1]], chefe: { nome: "Bruxa das Aspas", bicho: "bruxa", rodadas: [["editarM", "25e3"], ["rangeM", "25f3"], ["editarM", "*"]] } },
      { nome: "Torre que Cresce", parte: "Ler e mudar o código", reg: 1, lugar: 9, novos: ["ultimaM", "regiaoM"], bichos: ["torre", "meio", "gosma"], lutas: [["ultimaM", "25g2", 0], ["ultimaM", "25g1", 1], ["regiaoM", "25h2", 0], ["regiaoM", "25h1", 1], ["ultimaM", "25g4", 1], ["listaC", "*", 2], ["rangeM", "*", 2]], chefe: { nome: "Torre que Cresce", bicho: "torre", rodadas: [["ultimaM", "25g3"], ["regiaoM", "25h3"], ["ultimaM", "25g5"]] } },
      { nome: "Roda das Voltas", parte: "Decidir e repetir", reg: 1, lugar: 6, novos: ["seM", "paraM"], bichos: ["oca", "centolinha", "meio"], lutas: [["seM", "25i2", 0], ["seM", "25i1", 1], ["paraM", "25j2", 0], ["paraM", "25j1", 1], ["ultimaM", "*", 2], ["segueG", "*", 2], ["paraM", "25j4", 1]], chefe: { nome: "Centolinha das Voltas", bicho: "centolinha", rodadas: [["seM", "25i3"], ["paraM", "25j3"], ["paraM", "25j5"]] } },
      { nome: "Corrente sem Fim", parte: "Decidir e repetir", reg: 2, lugar: 8, novos: ["cadaM", "enquantoM"], bichos: ["risquinho", "fantasma", "centolinha"], lutas: [["cadaM", "25k2", 0], ["cadaM", "25k1", 1], ["enquantoM", "25l2", 0], ["enquantoM", "25l1", 1], ["paraM", "*", 2], ["caixaC", "*", 2], ["seM", "*", 2]], chefe: { nome: "Fantasma sem Fim", bicho: "fantasma", rodadas: [["cadaM", "25k3"], ["enquantoM", "25l3"], ["cadaM", "25k4"]] } },
      { nome: "Pátio das Doze Abas", parte: "Decidir e repetir", reg: 2, lugar: 4, novos: ["abasM", "eventoM"], bichos: ["placa", "ogro", "fantasma"], lutas: [["abasM", "25m2", 0], ["abasM", "25m1", 1], ["eventoM", "25n2", 0], ["eventoM", "25n1", 1], ["cadaM", "*", 2], ["mesesD", "*", 2], ["enquantoM", "*", 2]], chefe: { nome: "Ogro do Esquecimento", bicho: "ogro", rodadas: [["abasM", "25m3"], ["eventoM", "25n3"], ["seM", "*"]] } },
      { nome: "O Grande Autômato", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["repeteco", "bruxa", "torre", "ogro"], semNome: true, lutas: [["gravarM", "*", 2], ["rangeM", "*", 2], ["histG", "*", 2], ["ultimaM", "*", 2], ["paraM", "*", 2]], chefe: { nome: "Senhor dos Autômatos", bicho: "senhor", rodadas: [["regiaoM", "*"], ["cadaM", "*"], ["botaoM", "*"], ["enquantoM", "*"], ["eventoM", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
