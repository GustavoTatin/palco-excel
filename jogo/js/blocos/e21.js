/* Bloco 21 · E21 Consultas que se refazem. As lutas acontecem no editor de consultas: marcar, mandar e ver a receita crescer. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa;
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, registra } = CA1.KIT;
  const sob = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return [...S]; }, LOJ = ["Sul", "Norte", "Leste", "Centro"], CID = ["Suzano", "Mogi", "Poá", "Itu", "Santos"], TUDO = "Ctrl+Alt+F5", vir = (v) => v.toFixed(2).replace(".", ",");
  /* o editor já aberto: colunas, linhas e o que está marcado */
  const ed = (nome, cols, linhas, x) => { x = x || {}; return { abas: [{ nome: "ORIGEM", cel: {}, tom: {} }], soEditor: 1, apoio: x.apoio, rec: { nome, cols, linhas, tipos: x.tipos, marca: x.marca || [], passos: x.passos } }; };
  const mq = (...c) => ({ marcaQ: c }), R = (o) => ({ rec: o }), cabe = (def, ideal, mais) => { const M = Me.nova(def); let c = M.rec ? M.rec.T.cols.length : 5, l = M.rec ? M.rec.T.linhas.length : 5; ideal.forEach((p) => { Me.faz(M, p); if (M.rec) { c = Math.max(c, M.rec.T.cols.length); l = Math.max(l, M.rec.T.linhas.length); } }); return { cols: Math.max(3, c), linhas: Math.max(5, l + 1 + (mais || 0)) }; };
  const faz = (r, def, ideal, erradas, x) => pede(def, ideal, Object.assign({ baralho: mistura(r, ideal.concat(erradas)) }, def.rec ? cabe(def, ideal) : { cols: 6, linhas: 7 }, x));
  const ve = (r, def, ideal, certa, outras, x) => { const O = [String(certa)]; outras.map(String).forEach((o) => { if (!O.includes(o) && O.length < 3) O.push(o); }); for (let k = 1; O.length < 3; k++) if (/^\d+$/.test(O[0]) && !O.includes(String(+O[0] + k))) O.push(String(+O[0] + k)); return veja(def, ideal, mistura(r, O), String(certa), Object.assign({}, def.rec ? cabe(def, ideal) : { cols: 6, linhas: 7 }, x)); };
  /* origem e resultado lado a lado, como tabelas */
  const duas = (cab, L, x) => { const cel = {}, tom = {}; cab.forEach((t, j) => { cel["BCD"[j] + 2] = t; L.forEach((l, i) => { cel["BCD"[j] + (3 + i)] = l[j]; }); }); return Object.assign({ abas: [{ nome: "Planilha1", cel, tom, tabelas: [{ nome: "Estoque", em: "B2:" + "BCD"[cab.length - 1] + (2 + L.length) }], largas: { A: .3, B: 1, C: .9, D: .35, E: 1, F: .9 } }], cursor: "B3" }, x); };
  const baguca = (r, s) => um(r, [s.toLowerCase(), s.toUpperCase(), s]), folga = (r, s) => um(r, [" " + s, s + " ", "  " + s, s]), sujos = (r, L) => { const S = L.map((s) => folga(r, baguca(r, s))); S[0] = " " + L[0].toLowerCase(); return S; };

  registra({
    trazQ(r, f) {
      const G = nomes(r, 3, FEIRA), d = duas(["ITEM", "QTD"], G.map((g) => [g, ent(r, 5, 90)])); d.abas[0].tabelas[0].nome = "Pedidos";
      if (f.forma === "escolha") return ve(r, d, [R("abre"), R("carrega"), { vaiAba: "Planilha1" }], "Continua igual", ["Foi apagada", "Virou o resultado"], { fica: ["B3", G[0]], nAbas: 2, cols: 5, linhas: 6 });
      if (f.aqui) return faz(r, d, [R("abre"), R({ carrega: { em: "E2" } })], [R("carrega"), R({ carrega: "conexao" })]);
      return faz(r, d, [R("abre"), R("carrega")], [TUDO, R({ carrega: "conexao" })], { cols: 5, linhas: 6 });
    },
    refazQ(r, f) {
      const G = nomes(r, 4, FEIRA), V = G.map(() => ent(r, 5, 90)), k = ent(r, 0, 2), n = V[k] + ent(r, 3, 40), d = duas(["ITEM", "QTD"], G.slice(0, 3).map((g, i) => [g, V[i]]), { cons: [{ nome: "Estoque", em: "E2", saida: 0 }] }), T = { X: G[k], A: V[k], N: n };
      if (f.forma === "escolha") {
        if (f.dedo) return ve(r, d, [poe(n, "F" + (3 + k)), TUDO], V[k], [n, 0], { fica: ["F" + (3 + k), V[k]], troca: T });
        if (f.longe) return ve(r, d, [poe(G[3], "B7"), TUDO], "Não vem", ["Vem no fim da lista", "Dá erro"], { fica: ["E5", G[2]], troca: { X: G[3] }, linhas: 8 });
        return ve(r, d, [poe(n, "C" + (3 + k))], V[k], [n, V[k] + n], { fica: ["F" + (3 + k), V[k]], troca: T });
      }
      if (f.erro) { const z = (k + 1) % 3; return faz(r, d, [poe(n, "C" + (3 + k)), TUDO], [poe(n, "F" + (3 + k)), poe(n, "C" + (3 + z))], { troca: T }); }
      d.antes = [poe(n, "C" + (3 + k)), { nova: [G[3], V[3]] }]; return faz(r, d, [TUDO], [poe(n, "F" + (3 + k)), poe(G[3], "E6"), R("abre")], { troca: { X: G[3] } });
    },
    colsQ(r, f) {
      const G = nomes(r, 3, f.gente ? GENTE : FEIRA), X = f.gente ? ["NOME", "TEL", "CIDADE", "IDADE"] : ["PEDIDO", "ITEM", "OBS", "R$"], val = { PEDIDO: (i) => i + 1, ITEM: (i) => G[i], OBS: () => um(r, ["x", "ok", ""]), "R$": () => ent(r, 5, 90), NOME: (i) => G[i], TEL: () => ent(r, 2000, 9999), CIDADE: () => um(r, CID), IDADE: () => ent(r, 16, 60) }, L = [0, 1, 2].map((i) => X.map((c) => val[c](i))), d = (m) => ed("Vendas", X, L, { marca: m });
      if (f.forma === "escolha") { const m = nomes(r, 2, X).sort((a, b) => X.indexOf(a) - X.indexOf(b)); if (f.so1) { const q = nomes(r, 1, X)[0]; return ve(r, d([q]), [R("outras")], 1, [3, 4], { nCol: 1, troca: { A: q } }); } return ve(r, d(m), [R("remove")], X.filter((c) => !m.includes(c)).join(" e "), [m.join(" e "), X.slice(0, 3).join(", ") === "" ? "" : "Nenhuma"], { nCol: 2, troca: { A: m[0], B: m[1] } }); }
      if (f.uma) { const q = f.gente ? "TEL" : "OBS"; return faz(r, d([]), [mq(q), R("remove")], [R("outras"), mq(um(r, X.filter((c) => c !== q)))], { troca: { X: q } }); }
      if (f.ordem) { const a = f.gente ? "CIDADE" : "R$", b = f.gente ? "NOME" : "ITEM"; return faz(r, d([]), [mq(a, b), R("outras")], [mq(b, a), R("remove")], { troca: { A: a, B: b } }); }
      const [a, b] = f.gente ? ["NOME", "CIDADE"] : ["ITEM", "R$"], [c, e] = X.filter((q) => q !== a && q !== b); return faz(r, d([]), [mq(a, b), R("outras")], [R("remove"), mq(a, um(r, [c, e]))], { troca: { A: a, B: b } });
    },
    tipoQ(r, f) {
      const T = (c, t) => R({ tipo: { [c]: t } }), G = nomes(r, 3, GENTE);
      if (f.forma === "escolha") { if (f.inteiro) { const v = ent(r, 5, 8), t = v + "," + um(r, [6, 7, 8, 9]); return ve(r, ed("Notas", ["NOME", "NOTA"], [[G[0], t]]), [T("NOTA", "inteiro")], v + 1, [t, v], { fica: ["B2", v + 1], troca: { V: t } }); } const w = um(r, ["a combinar", "não sei", "ver depois"]); return ve(r, ed("Itens", ["ITEM", "R$"], [[nomes(r, 1, FEIRA)[0], w], [nomes(r, 1, FEIRA)[0], vir(ent(r, 200, 900) / 100)]]), [T("R$", "decimal")], "Error", ["0", w], { fica: ["B2", "Error"], troca: { W: w } }); }
      if (f.data) return faz(r, ed("Viagens", ["DESTINO", "SAÍDA", "KM"], nomes(r, 3, CID).map((c) => [c, String(ent(r, 1, 28)).padStart(2, "0") + "/0" + ent(r, 1, 9) + "/2027", String(ent(r, 20, 400))])), [T("SAÍDA", "data"), T("KM", "inteiro")], [T("SAÍDA", "inteiro"), T("KM", "data")]);
      return faz(r, ed("Fretes", ["CIDADE", "KM", "R$"], nomes(r, 3, CID).map((c) => [c, String(ent(r, 20, 400)), ent(r, 11, 60) + "," + um(r, ["90", "75", "80"])])), [T("KM", "inteiro"), T("R$", "decimal")], [T("R$", "inteiro"), T("KM", "data")]);
    },
    limpaQ(r, f) {
      const G = nomes(r, 3, ["Ana Souza", "Rui Lima", "Bia Reis", "Gil Melo", "Eva Cruz"]);
      if (f.forma === "escolha") { const s = G[0].split(" "), t = " " + s[0].toLowerCase() + " " + s[1].toUpperCase() + " "; return f.cada ? ve(r, ed("Cadastro", ["CLIENTE"], [[t.trim()]], { marca: ["CLIENTE"] }), [R("cada")], G[0], [t.trim(), G[0].toUpperCase()], { fica: ["A2", G[0]], troca: { X: t.trim() } }) : ve(r, ed("Cadastro", ["CLIENTE"], [[t]], { marca: ["CLIENTE"] }), [R("apara")], t.trim(), [G[0], G[0].toUpperCase()], { fica: ["A2", t.trim()] }); }
      if (f.troca) { const de = "S. Paulo", por = "São Paulo", L = mistura(r, [de, por, " " + de]); L[0] === por && L.reverse(); return faz(r, ed("Clientes", ["NOME", "CIDADE"], L.map((c, i) => [G[i], c]), { marca: ["CIDADE"] }), [R("apara"), R({ substitui: { em: "CIDADE", de, por } })], [R({ substitui: { em: "CIDADE", de: por, por: de } }), R("maiusculas")]); }
      if (f.duas) { const P2 = nomes(r, 3, FEIRA); return faz(r, ed("Pedidos", ["CLIENTE", "PRODUTO"], G.map((g, i) => [i ? folga(r, g) : g + " ", i === 1 ? " " + P2[i] : folga(r, P2[i])])), [mq("CLIENTE", "PRODUTO"), R("apara")], [mq("CLIENTE"), R("cada")]); }
      const S = sujos(r, G); return faz(r, ed("Cadastro", ["CLIENTE", "R$"], S.map((s) => [s, ent(r, 10, 90)]), { marca: ["CLIENTE"] }), [R("apara"), R("cada")], [R("maiusculas"), R("duplicatas")]);
    },
    passaQ(r, f) {
      const F = (em, o) => R({ filtra: Object.assign({ em }, o) });
      if (f.nota) { const G = nomes(r, 4, GENTE), V = mistura(r, [6, ent(r, 7, 10), ent(r, 7, 10), ent(r, 1, 5)]), d = ed("Turma", ["ALUNO", "NOTA"], G.map((g, i) => [g, V[i]])); if (f.forma === "escolha") return ve(r, d, [F("NOTA", { crit: ">6" })], 2, [3, 4], { nLin: 2 }); return faz(r, d, [F("NOTA", { crit: ">=6" })], [F("NOTA", { crit: ">6" }), F("NOTA", { crit: "<6" }), F("NOTA", { crit: "<=6" })]); }
      const S = mistura(r, ["PAGO", "PAGO", "CANCELADO", f.letra ? "Cancelado" : "CANCELADO"]), V = sob(r, 4, 5, 90), d = ed("Extrato", ["PEDIDO", "STATUS", "R$"], S.map((s, i) => [i + 1, s, V[i]]));
      if (f.forma === "escolha") return ve(r, d, [F("STATUS", { tira: "CANCELADO" })], 3, [2, 1], { nLin: 3 });
      if (f.dois) { const A2 = nomes(r, 3, ["luz", "água", "porta", "rede"]), Q = mistura(r, [["teste", ent(r, 21, 60)], [A2[0], ent(r, 5, 19)], [A2[1], ent(r, 21, 60)], [A2[2], ent(r, 21, 60)]]); return faz(r, ed("Fila", ["ASSUNTO", "MIN"], Q), [F("ASSUNTO", { tira: "teste" }), F("MIN", { crit: ">20" })], [F("ASSUNTO", { so: "teste" }), F("MIN", { crit: "<20" })]); }
      return faz(r, d, [F("STATUS", { tira: "CANCELADO" })], [F("STATUS", { so: "CANCELADO" }), F("STATUS", { tira: "PAGO" }), F("R$", { crit: ">50" })]);
    },
    repeteQ(r, f) {
      const G = nomes(r, 2, GENTE), h = () => ent(r, 6, 9) + "h", a = [G[0], "seg", h()], b = [G[1], "seg", h()], c = [G[0], "ter", h()], C = ["NOME", "DIA", "ENTRADA"];
      if (f.forma === "escolha") { const L = mistura(r, [a, a, b, c]); return ve(r, ed("Ponto", C, L, { marca: f.tudo ? C : ["NOME"] }), [R("duplicatas")], f.tudo ? 3 : 2, [f.tudo ? 2 : 3, 4], { nLin: f.tudo ? 3 : 2 }); }
      if (f.vazia) { const L = mistura(r, [a, a, b, c]).concat([["", "", ""]]); L.splice(ent(r, 1, 2), 0, L.pop()); return faz(r, ed("Malote", C, L, { marca: C }), [R("vazias"), R("duplicatas")], [mq("NOME"), R("remove")]); }
      return faz(r, ed("Ponto", C, mistura(r, [a, a, b, c])), [mq("tudo"), R("duplicatas")].map((p) => p.marcaQ ? { marcaQ: "tudo" } : p), [mq("NOME"), R("vazias")]);
    },
    cortaQ(r, f) {
      const D = (em, por) => R({ divide: { em, por } }), N = (o) => R({ renomeia: o }), L = nomes(r, 3, LOJ), C = nomes(r, 3, CID);
      if (f.forma === "escolha") return f.quantas ? ve(r, ed("Datas", ["ENTREGA"], [[String(ent(r, 10, 28)) + "/0" + ent(r, 1, 9) + "/2027"]]), [D("ENTREGA", "/")], 3, [2, 1], { nCol: 3 }) : ve(r, ed("Lojas", ["LOJA"], [[L[0] + " - " + C[0]]]), [D("LOJA", "-")], "Com um espaço na frente", ["Sem espaço nenhum", "Fica vazia"], { fica: ["B2", " " + C[0]], troca: { C: C[0] } });
      if (f.uf) return faz(r, ed("Clientes", ["NOME", "LOCAL"], nomes(r, 3, GENTE).map((g, i) => [g, C[i] + "/" + um(r, ["SP", "RJ", "MG"])])), [D("LOCAL", "/"), N({ "LOCAL.1": "CIDADE", "LOCAL.2": "UF" })], [D("NOME", "/"), N({ "LOCAL.1": "UF", "LOCAL.2": "CIDADE" })]);
      return faz(r, ed("Lojas", ["LOJA", "R$"], L.map((l, i) => [l + " - " + C[i], ent(r, 20, 90)])), [D("LOJA", " - "), N({ "LOJA.1": "LOJA", "LOJA.2": "CIDADE" })], [D("LOJA", "-"), N({ "LOJA.1": "CIDADE", "LOJA.2": "LOJA" })], { cols: 4 });
    },
    contaQ(r, f) {
      const N = (nome, x) => R({ nova: { nome, f: x } }), G = nomes(r, 3, FEIRA), Q = G.map(() => ent(r, 2, 12)), V = G.map(() => ent(r, 3, 30));
      if (f.forma === "escolha") return f.texto ? ve(r, ed("Itens", ["ITEM", "QTD", "PREÇO"], [[G[0], Q[0], String(V[0])], [G[1], Q[1], String(V[1])]]), [N("TOTAL", "=[QTD]*[PREÇO]")], "Error", [Q[0] * V[0], 0], { fica: ["D2", "Error"] }) : ve(r, ed("Fretes", ["CIDADE", "KG", "R$ KG"], [[um(r, CID), Q[0], V[0]]]), [N("FRETE", "=[KG]*[R$ KG]")], Q[0] * V[0], [Q[0] + V[0], V[0]], { fica: ["D2", Q[0] * V[0]] });
      if (f.tipo) return faz(r, ed("Caixas", ["ITEM", "QTD", "PREÇO"], G.map((g, i) => [g, Q[i], V[i] + ",50"])), [R({ tipo: { "PREÇO": "decimal" } }), N("TOTAL", "=[QTD]*[PREÇO]")], [R({ tipo: { ITEM: "decimal" } }), N("TOTAL", "=[QTD]/[PREÇO]")]);
      return faz(r, ed("Itens", ["ITEM", "QTD", "PREÇO"], G.map((g, i) => [g, Q[i], V[i]])), [N("TOTAL", "=[QTD]*[PREÇO]")], [N("TOTAL", "=[QTD]+[PREÇO]"), N("TOTAL", "=[PREÇO]/[QTD]"), N("TOTAL", "=[QTD]&[PREÇO]")]);
    },
    decideQ(r, f) {
      const S = (o, se) => R({ condicional: Object.assign({}, o, { se }) }), A = { nome: "TIPO", em: "QTD", entao: "ATACADO", senao: "VAREJO" }, B = { nome: "AVISO", em: "FALTAS", entao: "LIGAR", senao: "OK" }, G = nomes(r, 4, f.falta ? GENTE : FEIRA);
      if (f.forma === "escolha") return ve(r, ed("Pedidos", ["ITEM", "QTD"], [[G[0], 10]]), [S(A, f.mais ? ">10" : ">=10")], f.mais ? "VAREJO" : "ATACADO", [f.mais ? "ATACADO" : "VAREJO", "Error"], { fica: ["C2", f.mais ? "VAREJO" : "ATACADO"] });
      const V = mistura(r, f.falta ? [5, ent(r, 6, 12), ent(r, 0, 4), ent(r, 6, 12)] : [10, ent(r, 11, 40), ent(r, 1, 9), ent(r, 1, 9)]);
      if (f.falta && f.tipo) return faz(r, ed("Alunos", ["ALUNO", "FALTAS"], G.slice(0, 4).map((g, i) => [g, String(V[i])])), [R({ tipo: { FALTAS: "inteiro" } }), S(B, ">5")], [R({ tipo: { ALUNO: "inteiro" } }), S(B, ">=5")]);
      return f.falta ? faz(r, ed("Alunos", ["ALUNO", "FALTAS"], G.map((g, i) => [g, V[i]])), [S(B, ">5")], [S(B, ">=5"), S(B, "<5"), S(B, "=5")]) : faz(r, ed("Pedidos", ["ITEM", "QTD"], G.map((g, i) => [g, V[i]])), [S(A, ">=10")], [S(A, ">10"), S(A, "<10"), S(A, "=10")]);
    },
    grupoQ(r, f) {
      const Gp = (por, op, de) => R({ agrupa: { por, nome: op === "contar" ? "QUANTOS" : "TOTAL", op, de } }), L = nomes(r, 2, LOJ), W = nomes(r, 3, GENTE), V = sob(r, 5, 5, 60);
      if (f.chama) return faz(r, ed("Chamados", ["TÉCNICO", "MIN"], mistura(r, [0, 0, 1, 1, 0]).map((k, i) => [W[k], V[i]])), [Gp("TÉCNICO", "contar")], [Gp("TÉCNICO", "soma", "MIN"), Gp("TÉCNICO", "max", "MIN"), Gp("MIN", "contar")]);
      if (f.suja) { const l = [L[0], L[0].toLowerCase(), L[1], L[1].toUpperCase()]; return faz(r, ed("Caixas", ["LOJA", "R$"], mistura(r, l).map((x, i) => [x, V[i]]), { marca: ["LOJA"] }), [R("cada"), Gp("LOJA", "soma", "R$")], [R("apara"), Gp("LOJA", "contar")]); }
      const Q = mistura(r, [0, 0, 1, 1, 0]).map((k, i) => [L[k], W[i % 3], V[i]]), d = ed("Vendas", ["LOJA", "QUEM", "R$"], Q);
      if (f.forma === "escolha") { if (f.valor) { const s = Q.filter((q) => q[0] === Q[0][0]); return ve(r, d, [Gp("LOJA", "soma", "R$")], s.reduce((a, q) => a + q[2], 0), [s.length, Q[0][2]], { fica: ["B2", s.reduce((a, q) => a + q[2], 0)], troca: { L: Q[0][0] } }); } return ve(r, d, [Gp("LOJA", "soma", "R$")], 2, [5, 3], { nLin: 2 }); }
      return faz(r, d, [Gp("LOJA", "soma", "R$")], [Gp("QUEM", "soma", "R$"), Gp("LOJA", "contar"), Gp("LOJA", "max", "R$")]);
    },
    empeQ(r, f) {
      const N = (o) => R({ renomeia: o }), L = nomes(r, 2, LOJ), Ms = ["JAN", "FEV", "MAR"], x = f.prova ? ["ALUNO", "P1", "P2"] : ["LOJA"].concat(Ms.slice(0, f.tres ? 3 : 2)), Q = (f.prova ? nomes(r, 2, GENTE) : L).map((l) => [l].concat(x.slice(1).map(() => f.prova ? ent(r, 3, 10) : ent(r, 20, 90)))), fixa = x[0], d = (m) => ed(f.prova ? "Provas" : "Meses", x, Q, { marca: m });
      if (f.forma === "escolha") { if (f.falta) Q[1][2] = ""; const n = 2 * (x.length - 1) - (f.falta ? 1 : 0); return ve(r, d([fixa]), [R("linhas")], n, [2, f.falta ? n + 1 : x.length, x.length + 2], { nLin: n, troca: { M: x.length - 1 } }); }
      if (f.nomes) { const a = f.prova ? "PROVA" : "MÊS", b = f.prova ? "NOTA" : "R$"; return faz(r, d([fixa]), [R("linhas"), N({ Atributo: a, Valor: b })], [N({ Atributo: b, Valor: a }), R("remove")], { troca: { A: a, B: b } }); }
      return faz(r, d([]), [mq(fixa), R("linhas")], [mq(...x.slice(1)), R("outras")], { troca: { F: fixa } });
    },
    empilhaQ(r, f) {
      const G = nomes(r, 5, FEIRA), cab = ["ITEM", f.nome ? "VENDA" : "QTD"], cabB = ["ITEM", f.nome ? "VALOR" : "QTD"], n = f.nome ? 2 : ent(r, 2, 3), A = G.slice(0, n).map((g) => [g, ent(r, 5, 60)]), B = G.slice(n, n + 2).map((g) => [g, ent(r, 5, 60)]), d = ed("LojaA", cab, A, { apoio: { LojaB: { cols: cabB, linhas: B } } }), AC = R({ acrescenta: { com: "LojaB" } }), ME = R({ mescla: { com: "LojaB", por: "ITEM" } });
      if (f.forma === "escolha") return f.nome ? ve(r, d, [AC], 3, [2, 4], { nCol: 3 }) : ve(r, d, [AC], n + 2, [n, 2, n + 3], { nLin: n + 2, troca: { A: n } });
      if (f.nome) return faz(r, d, [R({ renomeia: { VENDA: "VALOR" } }), AC], [R({ renomeia: { ITEM: "VALOR" } }), ME]);
      return faz(r, d, [AC], [ME, R("duplicatas"), R({ filtra: { em: "QTD", crit: ">30" } })]);
    },
    buscaQ(r, f) {
      const G = nomes(r, 4, FEIRA), V = sob(r, 4, 3, 60), Pr = { cols: ["ITEM", "PREÇO"], linhas: [0, 1, 2].map((i) => [G[i], V[i]]) }, L = mistura(r, [G[0], G[1], G[0]]);
      if (f.sala) { const S = nomes(r, 3, ["12", "15", "21", "30"]).map(Number), d = ed("Aulas", ["CURSO", "SALA"], nomes(r, 3, ["Solda", "Torno", "Excel", "Moda"]).map((c, i) => [c, S[i % 2]]), { apoio: { Salas: { cols: ["NÚMERO", "PRÉDIO"], linhas: S.map((s, i) => [s, "ABC"[i]]) } } }); return faz(r, d, [R({ mescla: { com: "Salas", por: "SALA", com_por: "NÚMERO" } }), R({ expande: { em: "Salas", campos: ["PRÉDIO"] } })], [R({ acrescenta: { com: "Salas" } }), R({ expande: { em: "Salas", campos: ["NÚMERO"] } })]); }
      const abre = (c) => R({ expande: { em: "Preços", campos: [c] } }), MP = R({ mescla: { com: "Preços", por: "ITEM" } });
      if (f.forma === "escolha") { if (f.sem) { const d = ed("Pedidos", ["ITEM", "QTD"], [[G[3], ent(r, 1, 9)], [G[0], ent(r, 1, 9)]], { apoio: { Preços: Pr } }); return ve(r, d, [MP, abre("PREÇO")], "Vazio", ["0", "O preço de " + G[0]], { fica: ["C3", V[0]], nLin: 2, troca: { X: G[3] } }); } const d = ed("Pedidos", ["ITEM", "QTD"], L.map((g) => [g, ent(r, 1, 9)]), { apoio: { Preços: Pr } }); return ve(r, d, [MP], "Table", [V[G.indexOf(L[0])], "Error"], { fica: ["C2", "Table"] }); }
      const d = ed("Pedidos", ["ITEM", "QTD"], L.map((g) => [g, ent(r, 1, 9)]), { apoio: { Preços: Pr } }); return faz(r, d, [MP, abre("PREÇO")], [R({ acrescenta: { com: "Preços" } }), abre("ITEM")]);
    }
  });

  CA1.BLOCOS.push({
    id: "E21", encontro: 21, nome: "Consultas que se refazem", titulo: "Cozinha das Consultas",
    comandos: {
      trazQ: { nome: "Trazer a tabela por uma consulta", licao: "e21-carregar", teclas: "Dados › Da Tabela", golpe: ["Balde", "chuva", "Fechar e Carregar"], bicho: "gosma", vilao: "Gosma do Copia e Cola", outros: [["repeteco", "Repeteco da Segunda-feira"]],
        faz: "Lê a tabela no editor e devolve o resultado.", onde: "Relatório que se repete toda semana.", dica: "Primeiro abra a tabela no editor. Depois escolha onde o resultado vai ficar.", porque: "A consulta lê a tabela e não mexe nela. Só Fechar e Carregar põe o resultado na planilha: a conexão guarda a receita sem mostrar nada." },
      refazQ: { nome: "Chegou dado novo? Atualizar", licao: "e21-atualizar", teclas: "Ctrl + Alt + F5", golpe: ["Fole", "raio", "Atualizar Tudo"], bicho: "fantasma", vilao: "Fantasma de Ontem", outros: [["gosma", "Gosma Atrasada"]],
        faz: "Refaz a receita com o que há na origem.", onde: "Pedidos novos, preço corrigido.", dica: "Conserte na origem. No resultado, só atualize.", porque: "O resultado não muda sozinho, e é refeito a cada atualização. O que você digita nele se perde." },
      colsQ: { nome: "Ficar só com as colunas certas", licao: "e21-outras", teclas: "Remover Outras Colunas", golpe: ["Foice", "corte", "Remover Colunas"], bicho: "centolinha", vilao: "Centolinha das Colunas", outros: [["oca", "Boca Oca do Rascunho"]],
        faz: "Guarda as colunas marcadas, ou tira as marcadas.", onde: "Sistema que manda colunas demais.", dica: "Marcou as que ficam ou as que saem?", porque: "Remover Colunas tira as marcadas. Remover Outras Colunas guarda as marcadas, na ordem em que você marcou." },
      tipoQ: { nome: "Texto que devia ser número", licao: "e21-tipos", teclas: "ícone ABC › tipo", golpe: ["Balança", "raio", "Tipo de Dados"], bicho: "trocaletra", vilao: "Trocaletra dos Tipos", outros: [["ogro", "Ogro que Não Soma"]],
        faz: "Diz se a coluna é texto, inteiro, decimal ou data.", onde: "Arquivo de sistema, com tudo em texto.", dica: "Há vírgula no número? Então é decimal.", porque: "Número Inteiro arredonda e perde os centavos. O que não vira o tipo escolhido aparece como Error." },
      limpaQ: { nome: "Nomes todos do mesmo jeito", licao: "e21-limpar", teclas: "Transformar › Formatar", golpe: ["Escova", "chuva", "Aparar"], bicho: "risquinho", vilao: "Risquinho dos Espaços", outros: [["trocaletra", "Trocaletra dos Nomes"]],
        faz: "Tira espaços das pontas e acerta as maiúsculas.", onde: "Cadastro digitado por muita gente.", dica: "O ponto laranja é um espaço que sobra. E as maiúsculas?", porque: "Aparar cuida só dos espaços das pontas. A maiúscula é outro passo, e cada um vale para as colunas marcadas." },
      passaQ: { nome: "Deixar passar só o que vale", licao: "e21-filtrar", teclas: "seta do título", golpe: ["Peneira", "corte", "Filtro"], bicho: "guarda", vilao: "Guarda dos Cancelados", outros: [["centolinha", "Centolinha dos Testes"]],
        faz: "Tira as linhas do resultado, de verdade.", onde: "Pedido cancelado, dado de teste.", dica: "Quem está bem no limite, entra ou sai?", porque: "Na consulta a linha sai, não fica escondida. Maior que 6 deixa o 6 de fora. E o editor separa CANCELADO de Cancelado." },
      repeteQ: { nome: "Tirar o que veio repetido", licao: "e21-duplicatas", teclas: "Ctrl + A, Remover Duplicatas", golpe: ["Espelho", "raio", "Remover Duplicatas"], bicho: "repeteco", vilao: "Repeteco do Ponto", outros: [["fantasma", "Fantasma em Branco"]],
        faz: "Guarda a primeira e tira as iguais.", onde: "Arquivo mandado duas vezes.", dica: "O que você marca é o que ele compara.", porque: "Com só NOME marcado, some quem veio em dias diferentes. Linha repetida se acha com todas as colunas marcadas." },
      cortaQ: { nome: "Separar uma coluna em duas", licao: "e21-dividir", teclas: "Dividir › Por Delimitador", golpe: ["Machado", "corte", "Dividir Coluna"], bicho: "placa", vilao: "Placa Dupla", outros: [["risquinho", "Risquinho do Traço"]],
        faz: "Corta a coluna onde está o sinal.", onde: "Loja e cidade juntas, cidade e estado.", dica: "O sinal entra inteiro, com os espaços.", porque: "Cortar só no traço deixa um espaço na frente do segundo pedaço. Depois, dê nomes que digam o que é." },
      contaQ: { nome: "Uma coluna calculada na receita", licao: "e21-conta", teclas: "Coluna Personalizada", golpe: ["Ábaco", "chuva", "Coluna Personalizada"], bicho: "ogro", vilao: "Ogro da Conta", outros: [["meio", "Meio-a-Meio dos Colchetes"]],
        faz: "Cria uma coluna com uma conta.", onde: "Total, frete, comissão.", dica: "As colunas da conta são números?", porque: "O nome da coluna vai entre colchetes, e a conta vale para toda linha. Com texto no meio, dá Error: troque o tipo antes." },
      decideQ: { nome: "Uma coluna que decide", licao: "e21-condicional", teclas: "Coluna Condicional", golpe: ["Alavanca", "raio", "Coluna Condicional"], bicho: "bruxa", vilao: "Bruxa do Atacado", outros: [["guarda", "Guarda das Faltas"]],
        faz: "É um SE montado em caixinhas.", onde: "Atacado ou varejo, ligar ou não.", dica: "Leia a frase com o número do limite.", porque: "10 ou mais inclui o 10. Mais de 5 não inclui o 5." },
      grupoQ: { nome: "Uma linha por grupo", licao: "e21-agrupar", teclas: "Agrupar Por", golpe: ["Laço", "chuva", "Agrupar Por"], bicho: "torre", vilao: "Torre dos Pedidos", outros: [["repeteco", "Repeteco das Lojas"]],
        faz: "Junta as linhas iguais e faz uma conta.", onde: "Total por loja, chamados por técnico.", dica: "Uma linha para cada o quê? E que conta?", porque: "O que se repete vai em Agrupar por. Soma responde quanto, contar responde quantos. Sul e sul são grupos diferentes." },
      empeQ: { nome: "Pôr os meses em pé", licao: "e21-em-pe", teclas: "Transformar Outras Colunas em Linhas", golpe: ["Guindaste", "corte", "Em Linhas"], bicho: "meio", vilao: "Meio-a-Meio dos Meses", outros: [["torre", "Torre Deitada"]],
        faz: "Desce as colunas: cada uma vira linhas.", onde: "Um mês por coluna, uma prova por coluna.", dica: "Marque a coluna que fica, não as que descem.", porque: "Com a coluna que fica marcada, o mês novo também desce sozinho. Célula vazia não vira linha." },
      empilhaQ: { nome: "Empilhar duas listas", licao: "e21-acrescentar", teclas: "Acrescentar Consultas", golpe: ["Pilha", "raio", "Acrescentar"], bicho: "senta", vilao: "Rato das Duas Lojas", outros: [["placa", "Placa do Título Trocado"]],
        faz: "Põe uma lista embaixo da outra.", onde: "Cada loja manda a sua lista.", dica: "Mais linhas ou mais colunas? E os títulos são iguais?", porque: "Acrescentar põe embaixo, e Mesclar põe ao lado. Título diferente vira outra coluna, com metade vazia." },
      buscaQ: { nome: "Buscar a coluna que falta", licao: "e21-mesclar", teclas: "Mesclar Consultas", golpe: ["Ponte", "chuva", "Mesclar"], bicho: "oca", vilao: "Boca Oca do Preço", outros: [["bruxa", "Bruxa das Setinhas"]],
        faz: "Casa duas consultas por uma coluna.", onde: "Preço em outra tabela, sala e prédio.", dica: "Falta uma coluna ou faltam linhas? Depois, abra só o que falta.", porque: "Mesclar cria uma coluna Table, que guarda as linhas que casaram. As setinhas abrem só o que você marcar." }
    },
    situacoes: {
      trazQ: [
        { id: "21a1", tipo: "trazQ", forma: "fazer", cfg: {}, cena: ["O relatório se repete toda semana. A tabela se chama Pedidos."], pergunta: "Leve a tabela para um relatório ligado a ela." },
        { id: "21a2", tipo: "trazQ", forma: "escolha", cfg: {}, cena: ["A tabela passou pelo editor e foi carregada em outra aba."], pergunta: "O que houve com a tabela original?" },
        { id: "21a3", tipo: "trazQ", forma: "fazer", cfg: { aqui: 1 }, cena: ["Quero o resultado nesta mesma aba, começando em E2."], pergunta: "Traga a tabela por uma consulta." },
        { id: "21a4", forma: "situacao", roteiro: "e21-sit-relatorio" }
      ],
      refazQ: [
        { id: "21b1", tipo: "refazQ", forma: "fazer", cfg: {}, cena: ["À esquerda está a origem, à direita o resultado. {X} entrou na origem, e uma QTD mudou."], pergunta: "Deixe o resultado em dia." },
        { id: "21b2", tipo: "refazQ", forma: "escolha", cfg: {}, cena: ["Na origem, a QTD de {X} passa de {A} para {N}. Ninguém atualizou ainda."], pergunta: "Quanto o resultado mostra para {X}?" },
        { id: "21b3", tipo: "refazQ", forma: "fazer", cfg: { erro: 1 }, cena: ["A QTD de {X} está errada: o certo é {N}."], pergunta: "Conserte de um jeito que não se perca." },
        { id: "21b4", tipo: "refazQ", forma: "escolha", cfg: { dedo: 1 }, cena: ["Alguém digita {N} direto no resultado, no lugar de {A}. Depois, Atualizar Tudo."], pergunta: "Quanto aparece?" },
        { id: "21b5", tipo: "refazQ", forma: "escolha", cfg: { longe: 1 }, cena: ["{X} foi digitado na linha 7, com a linha 6 vazia no meio. Depois, Atualizar Tudo."], pergunta: "{X} vem para o resultado?" }
      ],
      colsQ: [
        { id: "21c1", tipo: "colsQ", forma: "fazer", cfg: {}, cena: ["O sistema manda colunas demais."], pergunta: "Fique só com {A} e {B}." },
        { id: "21c2", tipo: "colsQ", forma: "escolha", cfg: {}, cena: ["Estão marcadas {A} e {B}. Alguém escolhe Remover Colunas."], pergunta: "O que fica?" },
        { id: "21c3", tipo: "colsQ", forma: "fazer", cfg: { uma: 1 }, cena: ["Só {X} não serve para nada."], pergunta: "Tire só essa coluna." },
        { id: "21c4", tipo: "colsQ", forma: "escolha", cfg: { so1: 1 }, cena: ["Só {A} está marcada. Alguém escolhe Remover Outras Colunas."], pergunta: "Quantas colunas ficam?" },
        { id: "21c5", tipo: "colsQ", forma: "fazer", cfg: { gente: 1, ordem: 1 }, cena: ["A ordem em que você marca é a ordem em que elas ficam."], pergunta: "Fique com {A} e {B}, com {A} na frente." }
      ],
      tipoQ: [
        { id: "21d1", tipo: "tipoQ", forma: "fazer", cfg: {}, cena: ["Tudo chegou como texto: o ícone diz ABC."], pergunta: "Dê o tipo certo a KM e R$." },
        { id: "21d2", tipo: "tipoQ", forma: "escolha", cfg: {}, cena: ["R$ vira Número Decimal, mas a primeira linha diz “{W}”."], pergunta: "O que aparece nessa linha?" },
        { id: "21d3", tipo: "tipoQ", forma: "fazer", cfg: { data: 1 }, cena: ["Quero filtrar por mês e somar os KM."], pergunta: "Dê o tipo certo a SAÍDA e KM." },
        { id: "21d4", tipo: "tipoQ", forma: "escolha", cfg: { inteiro: 1 }, cena: ["A NOTA é {V}. Alguém escolhe Número Inteiro."], pergunta: "Quanto aparece?" },
        { id: "21d5", forma: "situacao", roteiro: "e21-sit-planilha-loja" }
      ],
      limpaQ: [
        { id: "21e1", tipo: "limpaQ", forma: "fazer", cfg: {}, cena: ["CLIENTE está marcada. O ponto laranja é um espaço que sobra."], pergunta: "Deixe os nomes como Ana Souza." },
        { id: "21e2", tipo: "limpaQ", forma: "escolha", cfg: {}, cena: ["CLIENTE está marcada. Alguém escolhe só Aparar."], pergunta: "Como o nome fica?" },
        { id: "21e3", tipo: "limpaQ", forma: "fazer", cfg: { troca: 1 }, cena: ["S. Paulo e São Paulo são a mesma cidade. CIDADE está marcada."], pergunta: "Deixe tudo São Paulo, sem espaço sobrando." },
        { id: "21e4", tipo: "limpaQ", forma: "escolha", cfg: { cada: 1 }, cena: ["O nome é {X}. Alguém escolhe Cada Palavra em Maiúscula."], pergunta: "Como fica?" },
        { id: "21e5", tipo: "limpaQ", forma: "fazer", cfg: { duas: 1 }, cena: ["Sobram espaços em duas colunas."], pergunta: "Limpe as duas de uma vez." }
      ],
      passaQ: [
        { id: "21f1", tipo: "passaQ", forma: "fazer", cfg: {}, cena: ["Pedido cancelado não entra na conta."], pergunta: "Tire os cancelados." },
        { id: "21f2", tipo: "passaQ", forma: "escolha", cfg: { nota: 1 }, cena: ["Passa quem tem NOTA maior que 6. Alguém tirou 6 certinho."], pergunta: "Quantos ficam na lista?" },
        { id: "21f3", tipo: "passaQ", forma: "fazer", cfg: { nota: 1 }, cena: ["Passa quem tirou 6 ou mais."], pergunta: "Deixe só quem passou." },
        { id: "21f4", tipo: "passaQ", forma: "escolha", cfg: { letra: 1 }, cena: ["Desmarcaram CANCELADO. Uma linha está escrita Cancelado."], pergunta: "Quantas linhas ficam?" },
        { id: "21f5", tipo: "passaQ", forma: "fazer", cfg: { dois: 1 }, cena: ["Não quero os testes, nem os de até 20 minutos."], pergunta: "Deixe só o que vale." },
        { id: "21f6", forma: "situacao", roteiro: "e21-sit-validos" }
      ],
      repeteQ: [
        { id: "21g1", tipo: "repeteQ", forma: "fazer", cfg: {}, cena: ["Alguém bateu o ponto duas vezes no mesmo dia e hora."], pergunta: "Tire só a linha repetida." },
        { id: "21g2", tipo: "repeteQ", forma: "escolha", cfg: {}, cena: ["Só NOME está marcada. Alguém escolhe Remover Duplicatas."], pergunta: "Quantas linhas ficam?" },
        { id: "21g3", tipo: "repeteQ", forma: "fazer", cfg: { vazia: 1 }, cena: ["Todas as colunas estão marcadas. Há uma linha vazia e uma repetida."], pergunta: "Tire as duas." },
        { id: "21g4", tipo: "repeteQ", forma: "escolha", cfg: { tudo: 1 }, cena: ["Todas as colunas estão marcadas. Alguém escolhe Remover Duplicatas."], pergunta: "Quantas linhas ficam?" }
      ],
      cortaQ: [
        { id: "21h1", tipo: "cortaQ", forma: "fazer", cfg: {}, cena: ["LOJA traz a loja e a cidade: espaço, traço, espaço."], pergunta: "Separe, e dê os nomes LOJA e CIDADE." },
        { id: "21h2", tipo: "cortaQ", forma: "escolha", cfg: {}, cena: ["Alguém corta só no traço, sem os espaços."], pergunta: "Como fica a cidade, {C}?" },
        { id: "21h3", tipo: "cortaQ", forma: "fazer", cfg: { uf: 1 }, cena: ["LOCAL traz a cidade e o estado, com uma barra no meio."], pergunta: "Separe em CIDADE e UF." },
        { id: "21h4", tipo: "cortaQ", forma: "escolha", cfg: { quantas: 1 }, cena: ["A ENTREGA tem duas barras, e o corte é em cada barra."], pergunta: "Quantas colunas ela vira?" }
      ],
      contaQ: [
        { id: "21i1", tipo: "contaQ", forma: "fazer", cfg: {}, cena: ["TOTAL é a quantidade vezes o preço."], pergunta: "Crie a coluna TOTAL." },
        { id: "21i2", tipo: "contaQ", forma: "escolha", cfg: {}, cena: ["A coluna nova é FRETE: =[KG]*[R$ KG]."], pergunta: "Quanto dá?" },
        { id: "21i3", tipo: "contaQ", forma: "fazer", cfg: { tipo: 1 }, cena: ["Olhe o ícone de PREÇO: ABC. TOTAL é QTD vezes PREÇO."], pergunta: "Crie TOTAL sem dar Error." },
        { id: "21i4", tipo: "contaQ", forma: "escolha", cfg: { texto: 1 }, cena: ["PREÇO ainda é texto. A coluna nova é =[QTD]*[PREÇO]."], pergunta: "O que aparece em TOTAL?" },
        { id: "21i5", forma: "situacao", roteiro: "e21-sit-comissao" }
      ],
      decideQ: [
        { id: "21j1", tipo: "decideQ", forma: "fazer", cfg: {}, cena: ["10 ou mais é ATACADO. O resto é VAREJO."], pergunta: "Crie a coluna TIPO." },
        { id: "21j2", tipo: "decideQ", forma: "escolha", cfg: { mais: 1 }, cena: ["Se QTD é maior que 10, ATACADO. Senão, VAREJO. A QTD é 10."], pergunta: "O que aparece?" },
        { id: "21j3", tipo: "decideQ", forma: "fazer", cfg: { falta: 1 }, cena: ["Mais de 5 faltas é LIGAR. O resto é OK."], pergunta: "Crie a coluna AVISO." },
        { id: "21j4", tipo: "decideQ", forma: "escolha", cfg: {}, cena: ["Se QTD é maior ou igual a 10, ATACADO. Senão, VAREJO. A QTD é 10."], pergunta: "O que aparece?" },
        { id: "21j5", tipo: "decideQ", forma: "fazer", cfg: { falta: 1, tipo: 1 }, cena: ["FALTAS chegou como texto. Mais de 5 é LIGAR, o resto é OK."], pergunta: "Prepare e crie a coluna AVISO." }
      ],
      grupoQ: [
        { id: "21k1", tipo: "grupoQ", forma: "fazer", cfg: {}, cena: ["O chefe quer uma linha por loja."], pergunta: "Quanto cada LOJA vendeu ao todo?" },
        { id: "21k2", tipo: "grupoQ", forma: "escolha", cfg: {}, cena: ["São 5 vendas. Vou agrupar por LOJA, com a soma de R$."], pergunta: "Quantas linhas sobram?" },
        { id: "21k3", tipo: "grupoQ", forma: "fazer", cfg: { chama: 1 }, cena: ["Cada linha é um chamado."], pergunta: "Quantos chamados cada TÉCNICO atendeu?" },
        { id: "21k4", tipo: "grupoQ", forma: "escolha", cfg: { valor: 1 }, cena: ["Agrupo por LOJA, com a soma de R$."], pergunta: "Quanto aparece para {L}?" },
        { id: "21k5", tipo: "grupoQ", forma: "fazer", cfg: { suja: 1 }, cena: ["A mesma loja aparece com maiúsculas diferentes. LOJA está marcada."], pergunta: "Quero o total, com uma linha por loja." },
        { id: "21k6", forma: "situacao", roteiro: "e21-sit-fechamento" }
      ],
      empeQ: [
        { id: "21l1", tipo: "empeQ", forma: "fazer", cfg: {}, cena: ["Cada mês é uma coluna, e mês novo chega sempre."], pergunta: "Ponha os meses em pé." },
        { id: "21l2", tipo: "empeQ", forma: "escolha", cfg: { tres: 1 }, cena: ["São 2 lojas e {M} meses. LOJA está marcada, e as outras descem."], pergunta: "Quantas linhas aparecem?" },
        { id: "21l3", tipo: "empeQ", forma: "fazer", cfg: { nomes: 1 }, cena: ["LOJA está marcada. Os nomes que vêm são Atributo e Valor."], pergunta: "Ponha em pé, com os nomes {A} e {B}." },
        { id: "21l4", tipo: "empeQ", forma: "escolha", cfg: { falta: 1 }, cena: ["São 2 lojas e {M} meses, com uma célula vazia. As outras colunas descem."], pergunta: "Quantas linhas aparecem?" },
        { id: "21l5", tipo: "empeQ", forma: "fazer", cfg: { prova: 1 }, cena: ["Quero filtrar por prova."], pergunta: "Uma linha para cada aluno e prova." }
      ],
      empilhaQ: [
        { id: "21m1", tipo: "empilhaQ", forma: "fazer", cfg: {}, cena: ["LojaB é outra consulta, com as mesmas colunas."], pergunta: "Junte as duas numa lista só." },
        { id: "21m2", tipo: "empilhaQ", forma: "escolha", cfg: {}, cena: ["LojaA tem {A} linhas, e LojaB tem 2. Vou usar Acrescentar Consultas."], pergunta: "Quantas linhas ficam?" },
        { id: "21m3", tipo: "empilhaQ", forma: "fazer", cfg: { nome: 1 }, cena: ["Em LojaB a coluna se chama VALOR. Aqui é VENDA."], pergunta: "Junte sem deixar coluna pela metade." },
        { id: "21m4", tipo: "empilhaQ", forma: "escolha", cfg: { nome: 1 }, cena: ["Aqui as colunas são ITEM e VENDA. Em LojaB, ITEM e VALOR. Vou acrescentar assim mesmo."], pergunta: "Quantas colunas ficam?" },
        { id: "21m5", forma: "situacao", roteiro: "e21-sit-duas-turmas" }
      ],
      buscaQ: [
        { id: "21n1", tipo: "buscaQ", forma: "fazer", cfg: {}, cena: ["A consulta Preços tem ITEM e PREÇO."], pergunta: "Traga o PREÇO de cada pedido." },
        { id: "21n2", tipo: "buscaQ", forma: "escolha", cfg: {}, cena: ["Acabei de mesclar com Preços. Ainda não abri as setinhas."], pergunta: "O que há na coluna nova?" },
        { id: "21n3", tipo: "buscaQ", forma: "fazer", cfg: { sala: 1 }, cena: ["A consulta Salas tem NÚMERO e PRÉDIO. Aqui, o número se chama SALA."], pergunta: "Traga o PRÉDIO de cada curso." },
        { id: "21n4", tipo: "buscaQ", forma: "escolha", cfg: { sem: 1 }, cena: ["{X} não existe na consulta Preços. Mesclo e abro só PREÇO."], pergunta: "O que aparece no preço de {X}?" },
        { id: "21n5", forma: "situacao", roteiro: "e21-sit-preco-faltava" }
      ]
    },
    fases: [
      { nome: "Porta da Cozinha", parte: "A receita", reg: 0, lugar: 3, novos: ["trazQ", "refazQ"], bichos: ["gosma", "fantasma", "repeteco"], lutas: [["trazQ", "21a1", 0], ["trazQ", "21a2", 1], ["refazQ", "21b2", 0], ["refazQ", "21b1", 1], ["trazQ", "21a4", 1], ["filtroFn", "*", 2], ["refazQ", "21b4", 1]], chefe: { nome: "Fantasma de Ontem", bicho: "fantasma", rodadas: [["trazQ", "21a3"], ["refazQ", "21b3"], ["refazQ", "21b5"]] } },
      { nome: "Bancada das Colunas", parte: "Arrumar as colunas", reg: 0, lugar: 6, novos: ["colsQ", "tipoQ"], bichos: ["centolinha", "trocaletra", "ogro"], lutas: [["colsQ", "21c2", 0], ["colsQ", "21c1", 1], ["tipoQ", "21d1", 0], ["tipoQ", "21d2", 1], ["colsQ", "21c4", 1], ["viraNumero", "*", 2], ["tipoQ", "21d4", 1]], chefe: { nome: "Trocaletra dos Tipos", bicho: "trocaletra", rodadas: [["colsQ", "21c3"], ["tipoQ", "21d3"], ["colsQ", "21c5"], ["tipoQ", "21d5"]] } },
      { nome: "Pia da Limpeza", parte: "Limpar e filtrar", reg: 1, lugar: 7, novos: ["limpaQ", "passaQ"], bichos: ["risquinho", "guarda", "trocaletra"], lutas: [["limpaQ", "21e2", 0], ["limpaQ", "21e1", 1], ["passaQ", "21f1", 0], ["passaQ", "21f2", 1], ["limpaQ", "21e4", 1], ["cerquinha", "*", 2], ["passaQ", "21f4", 1]], chefe: { nome: "Risquinho dos Espaços", bicho: "risquinho", rodadas: [["limpaQ", "21e5"], ["passaQ", "21f3"], ["limpaQ", "21e3"], ["passaQ", "21f5"]] } },
      { nome: "Tábua de Corte", parte: "Arrumar as linhas", reg: 1, lugar: 4, novos: ["repeteQ", "cortaQ"], bichos: ["repeteco", "placa", "fantasma"], lutas: [["repeteQ", "21g2", 0], ["repeteQ", "21g1", 1], ["cortaQ", "21h2", 0], ["cortaQ", "21h1", 1], ["repeteQ", "21g4", 1], ["unicoFn", "*", 2], ["cortaQ", "21h4", 1]], chefe: { nome: "Repeteco do Ponto", bicho: "repeteco", rodadas: [["repeteQ", "21g3"], ["cortaQ", "21h3"], ["passaQ", "21f6"]] } },
      { nome: "Forno das Contas", parte: "Criar colunas", reg: 2, lugar: 5, novos: ["contaQ", "decideQ"], bichos: ["ogro", "bruxa", "meio"], lutas: [["contaQ", "21i2", 0], ["contaQ", "21i1", 1], ["decideQ", "21j2", 0], ["decideQ", "21j1", 1], ["contaQ", "21i4", 1], ["somarProd", "*", 2], ["decideQ", "21j4", 1]], chefe: { nome: "Bruxa do Atacado", bicho: "bruxa", rodadas: [["contaQ", "21i3"], ["decideQ", "21j3"], ["contaQ", "21i5"], ["decideQ", "21j5"]] } },
      { nome: "Prateleira em Pé", parte: "Criar e resumir", reg: 2, lugar: 8, novos: ["grupoQ", "empeQ"], bichos: ["torre", "meio", "repeteco"], lutas: [["grupoQ", "21k2", 0], ["grupoQ", "21k1", 1], ["empeQ", "21l2", 0], ["empeQ", "21l1", 1], ["grupoQ", "21k4", 1], ["cruzaIC", "*", 2], ["empeQ", "21l4", 1]], chefe: { nome: "Torre dos Pedidos", bicho: "torre", rodadas: [["grupoQ", "21k3"], ["empeQ", "21l3"], ["grupoQ", "21k5"], ["empeQ", "21l5"]] } },
      { nome: "Mesa das Duas Tabelas", parte: "Juntar tabelas", reg: 2, lugar: 9, novos: ["empilhaQ", "buscaQ"], bichos: ["senta", "oca", "placa"], lutas: [["empilhaQ", "21m2", 0], ["empilhaQ", "21m1", 1], ["buscaQ", "21n2", 0], ["buscaQ", "21n1", 1], ["empilhaQ", "21m4", 1], ["letFn", "*", 2], ["buscaQ", "21n4", 1]], chefe: { nome: "Rato das Duas Lojas", bicho: "senta", rodadas: [["empilhaQ", "21m3"], ["buscaQ", "21n3"], ["grupoQ", "21k6"], ["buscaQ", "21n5"]] } },
      { nome: "O Banquete dos Dados", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["gosma", "centolinha", "ogro", "torre"], semNome: true, lutas: [["refazQ", "*", 2], ["colsQ", "*", 2], ["procxFaixa", "*", 2], ["limpaQ", "*", 2], ["contaQ", "*", 2]], chefe: { nome: "Senhor da Cozinha", bicho: "senhor", rodadas: [["tipoQ", "*"], ["passaQ", "*"], ["decideQ", "*"], ["empeQ", "*"], ["buscaQ", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
