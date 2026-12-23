/* Bloco 12 · E12 Gráficos. A tabela fica à esquerda (A:C) e o gráfico ao lado; quando a pergunta é ler o gráfico, os números ficam na aba DADOS. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, um1, pede, veja, GENTE, FEIRA, LOJA, registra } = CA1.KIT, G = () => CA1.grafico;
  const MES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"], TIME = ["Azul", "Verde", "Preto", "Rosa", "Ouro"], LUG = "C1:F8", LUG3 = "D1:F8", AF1 = "Alt+F1";
  /* números bem separados: o desenho não pode deixar dúvida */
  const soltos = (r, n, a, b, passo) => { for (;;) { const S = []; for (let t = 0; t < 60 && S.length < n; t++) { const v = ent(r, a, b); if (S.every((x) => Math.abs(x - v) >= passo)) S.push(v); } if (S.length === n) return S; } };
  /* tabela a partir de A1; g: gráficos já prontos */
  const tabela = (cab, L, g, o) => { const cel = {}, tom = {}; cab.forEach((t, j) => { const c = "ABCDEF"[j]; cel[c + 1] = t; tom[c + 1] = "cab"; L.forEach((q, i) => { if (q[j] === "") return; cel[c + (i + 2)] = q[j]; tom[c + (i + 2)] = "cheia"; }); }); const def = Object.assign({ abas: [{ nome: "GRÁFICO", cel, tom, graficos: g || null }], cursor: "A1", lugar: cab.length > 2 ? LUG3 : LUG }, o); return def; };
  const tab = tabela;
  /* a tabela vai para outra aba, e só o gráfico fica à vista */
  const soGraf = (cab, L, g) => { const def = tab(cab, L), D = def.abas[0]; D.nome = "DADOS"; const f = (x) => "DADOS!" + x; def.abas = [{ nome: "GRÁFICO", cel: {}, tom: {}, graficos: [Object.assign({}, g, { lugar: "A1:F8", rotulosEm: g.rotulosEm && f(g.rotulosEm), series: g.series.map((s) => Object.assign({}, s, { em: f(s.em), nomeEm: s.nomeEm && f(s.nomeEm) }, s.xEm ? { xEm: f(s.xEm) } : {})) })] }, D]; def.cursor = "A1"; return def; };
  const serie = (c, n) => ({ nomeEm: c + 1, em: c + "2:" + c + (n + 1) }), graf = (tipo, n, cols, o) => Object.assign({ id: "g1", tipo, lugar: cols.length > 1 ? LUG3 : LUG, rotulosEm: "A2:A" + (n + 1), series: cols.map((c) => serie(c, n)) }, o);
  const INS = (t) => ({ inserir: t }), MOSTRA = { ajG: { rotulosDados: true }, nome: "Botão +, Rótulos de Dados" }, SEL = (t) => ({ juntas: t.split(" + "), nome: "Selecionar " + t.replace(" + ", " + Ctrl ") }), ZERO = { ajG: { minimo: 0 }, nome: "Mínimo do eixo: 0" }, INVERSO = { ajG: { inverso: true }, nome: "Eixo: ordem inversa" };
  const V = (v, id) => ({ poe: String(v), no: id });

  /* o gráfico precisa de altura: a planilha mostra sempre oito linhas, ou nove quando ele fica embaixo da tabela */
  const comAltura = (T) => { for (const t in T) { const f0 = T[t]; T[t] = (r, f) => { const p = f0(r, f); if (t !== "miniG") p.linhas = p.def.lugar === "A4:F9" ? 9 : 8; return p; }; } registra(T); };
  comAltura({
    grafRapido(r, f) {
      const n = f.n || 4, T = nomes(r, n, f.time ? TIME : GENTE), Q = soltos(r, n, 5, 60, 7), t = um(r, ["GOLS", "VENDAS", "PONTOS", "LIVROS"]), def = tab([f.time ? "TIME" : "NOME", t], T.map((g, i) => [g, Q[i]])), tudo = "A1:B" + (n + 1);
      if (f.forma === "escolha") {
        if (f.solto) { def.selecao = "B2:B" + (n + 1); return veja(def, [AF1], mistura(r, ["1, 2, 3, 4", "Os nomes", "Nada"]), "1, 2, 3, 4", { cols: 6, veG: { rotulos: ["1", "2", "3", "4"] } }); }
        if (f.vivo) { const k = Q.indexOf(Math.min(...Q)); def.abas[0].graficos = [graf("colunas", n, ["B"])]; const R = "A coluna de " + T[k] + " cresce"; return veja(def, [V(90, "B" + (k + 2))], mistura(r, [R, "Nada, o gráfico é uma foto", "O gráfico some"]), R, { cols: 6, veG: { serie: [0, k, 90] }, troca: { X: T[k], V: Q[k] } }); }
        const maior = f.menor ? Math.min(...Q) : Math.max(...Q), k = Q.indexOf(maior); return veja(soGraf(["NOME", t], T.map((g, i) => [g, Q[i]]), graf("colunas", n, ["B"])), [MOSTRA], mistura(r, [T[k]].concat(mistura(r, T.filter((x) => x !== T[k])).slice(0, 2))), T[k], { cols: 6, extremo: [f.menor ? "min" : "max", 0], troca: { T: t } });
      }
      const s = SEL(tudo); def.cursor = "F1"; return pede(def, [s, AF1], { cols: 6, baralho: mistura(r, [s, SEL("B2:B" + (n + 1)), AF1, "Ctrl+F1"]), troca: { T: t } });
    },
    soColunas(r, f) {
      const T = nomes(r, 3, GENTE), A = soltos(r, 3, 6, 20, 3), B = soltos(r, 3, 2, 12, 2), tot = (L) => L.reduce((x, y) => x + y, 0), c2 = um(r, ["FALTAS", "CHUTES", "PASSES"]), def = tab(["NOME", c2, "GOLS", "TOTAL"].slice(0, 3), T.map((g, i) => [g, A[i], B[i]]).concat([["TOTAL", tot(A), tot(B)]]));
      if (f.forma === "escolha") {
        if (f.torto) { def.abas[0].graficos = [graf("colunas", 4, ["C"], { lugar: LUG3 })]; const R = "O TOTAL"; return veja(def, [{ fonteG: "A1:A4 + C1:C4" }], mistura(r, [R, "O gol de " + T[0], "Uma cor"]), R, { cols: 6, veG: { rotulos: T } }); }
        def.selecao = "A1:C5"; const R = "Ficam baixinhas"; return veja(def, [AF1], mistura(r, [R, "Ficam mais altas", "Somem"]), R, { cols: 6, veG: { rotulos: T.concat(["TOTAL"]) } });
      }
      const certo = f.meio ? "A1:B4" : "A1:A4 + C1:C4", ruim = f.meio ? "A1:B5" : "A1:A5 + C1:C5", s = SEL(certo); def.cursor = "F1"; return pede(def, [s, AF1], { cols: 6, baralho: mistura(r, [s, SEL(ruim), SEL(f.meio ? "A1:C4" : "A1:C4"), AF1]), troca: { Q: f.meio ? c2 : "GOLS" } });
    },
    linhasG(r, f) {
      const n = f.n || 4, k0 = ent(r, 0, 2), M = MES.slice(k0, k0 + n);
      if (f.duas) { const p = ent(r, 1, 2), a0 = ent(r, 10, 14), A = M.map((_, i) => a0 + i * 7), B = M.map((_, i) => a0 + 7 * p + 5 - i * 2), pass = M[A.findIndex((v, i) => v > B[i])]; return veja(soGraf(["MÊS", "Ana", "Rui"], M.map((m, i) => [m, A[i], B[i]]), graf("linhas", n, ["B", "C"], { titulo: "GOLS" })), [MOSTRA], mistura(r, [pass].concat(mistura(r, M.filter((m) => m !== pass)).slice(0, 2))), pass, { cols: 6, passa: 1 }); }
      if (f.forma === "escolha") { const p = ent(r, 1, 2), base = ent(r, 30, 45), L = M.map((_, i) => i <= p ? base - i * 9 : base - p * 9 + (i - p) * 8), R = M[p]; return veja(soGraf(["MÊS", "LUZ"], M.map((m, i) => [m, L[i]]), graf("linhas", n, ["B"])), [MOSTRA], mistura(r, [R].concat(mistura(r, M.filter((m) => m !== R)).slice(0, 2))), R, { cols: 6, extremo: ["min", 0] }); }
      const L = M.map((_, i) => 20 + i * ent(r, 4, 7) + ent(r, 0, 3)); if (f.troca) { const def = tab(["MÊS", f.nome || "ALUNOS"], M.map((m, i) => [m, L[i]]), [graf("pizza", n, ["B"])]); const p = { tipoG: "linhas" }; return pede(def, [p], { cols: 6, baralho: mistura(r, [p, { tipoG: "rosca" }, { tipoG: "dispersao" }, MOSTRA]) }); }
      const def = tab(["MÊS", "ALUNOS"], M.map((m, i) => [m, L[i]]), null, { selecao: "A1:B" + (n + 1) }), p = INS("linhas"); return pede(def, [p], { cols: 6, baralho: mistura(r, [p, INS("pizza"), INS("dispersao"), INS("rosca")]) });
    },
    pizzaG(r, f) {
      const P = nomes(r, 3, ["Casa", "Comida", "Lazer", "Roupa", "Escola"]);
      if (f.forma === "escolha") {
        if (f.total) { const L = [ent(r, 5, 9) * 10, ent(r, 3, 6) * 10, ent(r, 1, 3) * 10], s = L[0] + L[1] + L[2], def = tab(["GASTO", "R$"], P.map((p, i) => [p, L[i]]).concat([["TOTAL", s]]), null, { selecao: "A1:B5" }); return veja(def, [INS("pizza")], mistura(r, ["Metade da pizza", "Um quarto", "A pizza inteira"]), "Metade da pizza", { cols: 6, fatia: [3, .5] }); }
        const k = ent(r, 0, 2), L = P.map((_, i) => i === k ? 50 : 0), o = [0, 1, 2].filter((i) => i !== k); L[o[0]] = um(r, [15, 20]); L[o[1]] = 50 - L[o[0]]; if (f.menor) { const m = o[0]; return veja(soGraf(["GASTO", "R$"], P.map((p, i) => [p, L[i]]), graf("pizza", 3, ["B"])), [MOSTRA], mistura(r, P), P[m], { cols: 6, extremo: ["min", 0] }); }
        return veja(soGraf(["GASTO", "R$"], P.map((p, i) => [p, L[i]]), graf("pizza", 3, ["B"])), [MOSTRA], mistura(r, P), P[k], { cols: 6, extremo: ["max", 0] });
      }
      const L = soltos(r, 3, 10, 60, 8), s = L[0] + L[1] + L[2]; if (f.sel) { const def = tab(["GASTO", "R$"], P.map((p, i) => [p, L[i]]).concat([["TOTAL", s]])), a = SEL("A1:B4"), b = INS("pizza"); def.cursor = "F1"; return pede(def, [a, b], { cols: 6, baralho: mistura(r, [a, SEL("A1:B5"), b, INS("linhas")]) }); }
      const def = tab(["VEM DE", "ALUNOS"], ["Ônibus", "A pé", "Carro"].map((p, i) => [p, L[i]]), null, { selecao: "A1:B4" }), p = INS("pizza"); return pede(def, [p], { cols: 6, baralho: mistura(r, [p, INS("linhas"), INS("dispersao"), INS("area")]) });
    },
    barrasG(r, f) {
      const T = nomes(r, 4, ["Escola do Vale", "Forja do Norte", "Mercado Velho", "Casa da Ponte", "Horta do Rei"]), L = soltos(r, 4, 10, 60, 8).sort((a, b) => b - a), D = T.map((t, i) => [t, L[i]]), tab = (a, b, c, d) => { const x = tabela(a, b, c, d); x.abas[0].largas = { A: 1.9 }; return x; };
      if (f.forma === "escolha") return f.arruma ? veja(tab(["LUGAR", "VENDA"], D, [graf("barras", 4, ["B"], { inverso: true })]), [{ ajG: { inverso: false }, nome: "Eixo: ordem normal" }], mistura(r, ["Vai para baixo", "Fica no alto", "Some"]), "Vai para baixo", { cols: 6, troca: { X: T[0] }, veG: { inverso: false } }) : veja(tab(["LUGAR", "VENDA"], D, null, { selecao: "A1:B5" }), [INS("barras")], mistura(r, [T[3], T[0], T[1]]), T[3], { cols: 6, veG: { rotulos: T } });
      if (f.inv) return pede(tab(["LUGAR", "VENDA"], D, [graf("barras", 4, ["B"])]), [INVERSO], { cols: 6, baralho: mistura(r, [INVERSO, { tipoG: "colunas" }, MOSTRA, { tipoG: "pizza" }]), troca: { X: T[0] } });
      const p = { tipoG: "barras" }; return pede(tab(["LUGAR", "VENDA"], D, [graf("colunas", 4, ["B"])]), [p], { cols: 6, baralho: mistura(r, [p, { tipoG: "linhas" }, MOSTRA, { tipoG: "area" }]) });
    },
    dispersaoG(r, f) {
      const T = nomes(r, 5, GENTE), X = mistura(r, [1, 2, 3, 4, 5]);
      if (f.forma === "escolha") {
        if (f.eixo) { const def = tab(["HORAS", "NOTA"], X.map((x) => [x, Math.min(10, x + ent(r, 3, 5))]), null, { selecao: "A1:B6" }); return veja(def, [INS("dispersao")], mistura(r, ["HORAS", "NOTA", "1, 2, 3, 4, 5"]), "HORAS", { cols: 6, veG: { xEm: "A2:A6" } }); }
        const jeito = um(r, ["sobe", "desce", "nada"]), Y = X.map((x) => jeito === "sobe" ? x * 8 + ent(r, 0, 5) : jeito === "desce" ? 48 - x * 8 + ent(r, 0, 5) : { 1: 30, 2: 8, 3: 38, 4: 10, 5: 29 }[x] + ent(r, 0, 4)), OP = { sobe: "Sobem juntas", desce: "Uma sobe, a outra desce", nada: "Uma não puxa a outra" }; return veja(soGraf(["TREINO", "GOLS"], X.map((x, i) => [x, Y[i]]), { id: "g1", tipo: "dispersao", titulo: "", series: [{ nomeEm: "B1", em: "B2:B6", xEm: "A2:A6" }] }), [{ ajG: { titulo: "Treino e gols" }, nome: "Olhe os pontos" }], mistura(r, Object.values(OP)), OP[jeito], { cols: 6, corre: jeito });
      }
      const Y = X.map((x) => x * 2 + ent(r, 0, 2)); if (f.nomes) { const def = tab(["ALUNO", "HORAS", "NOTA"], T.map((t, i) => [t, X[i], Y[i]])), a = SEL("B1:C6"), b = INS("dispersao"); def.cursor = "F1"; return pede(def, [a, b], { cols: 6, baralho: mistura(r, [a, SEL("A1:C6"), b, INS("linhas")]) }); }
      const def = tab(["CALOR", "VENDAS"], X.map((x) => [20 + x * 2, x * 9 + ent(r, 0, 6)]), null, { selecao: "A1:B6" }), p = INS("dispersao"); return pede(def, [p], { cols: 6, baralho: mistura(r, [p, INS("pizza"), INS("area"), INS("rosca")]) });
    },
    empilhaG(r, f) {
      const n = 3, M = MES.slice(0, n), k = ent(r, 0, 2), S = [44, 52, 60].map((v) => v + ent(r, 0, 3)), ord = mistura(r, [0, 1, 2]), tot = []; ord.forEach((z, i) => { tot[z] = S[i]; }); const A = tot.map((t, i) => Math.round(t * [.7, .35, .5][i])), B = tot.map((t, i) => t - A[i]), D = M.map((m, i) => [m, A[i], B[i]]), def = tab(["MÊS", "LOJA", "SITE"], D, [graf("colunas", n, ["B", "C"], { titulo: "VENDAS" })]);
      if (f.forma === "escolha") { const m = tot.indexOf(Math.max(...tot)); if (f.serve) { const R = "Comparar LOJA com SITE"; return veja(def, [{ tipoG: "colunasEmpilhadas" }], mistura(r, [R, "Ver o total do mês", "Ver partes de um todo"]), R, { cols: 6, veG: { tipo: "colunasEmpilhadas" } }); } return veja(soGraf(["MÊS", "LOJA", "SITE"], D, graf("colunasEmpilhadas", n, ["B", "C"], { titulo: "VENDAS" })), [{ ajG: { titulo: "Total de " + M[m] + ": " + tot[m] }, nome: "Some as duas cores" }], M.slice(), M[m], { cols: 6, somaMax: 1 }); }
      if (f.area) { const L = M.concat(["Abr"]).map((m, i) => [m, 10 + i * ent(r, 6, 9)]), p = INS("area"); return pede(tab(["MÊS", "CHUVA"], L, null, { selecao: "A1:B5" }), [p], { cols: 6, baralho: mistura(r, [p, INS("pizza"), INS("dispersao"), INS("rosca")]) }); }
      const p = { tipoG: "colunasEmpilhadas" }; return pede(def, [p], { cols: 6, baralho: mistura(r, [p, { tipoG: "pizza" }, { alternaG: 1 }, MOSTRA]) });
    },
    alternaS(r, f) {
      const T = nomes(r, 2, f.ano ? ["Suzano", "Mogi", "Poá"] : TIME), c = f.ano ? ["2024", "2025", "2026"] : ["CHUTES", "FALTAS", "GOLS"], L = [soltos(r, 3, 4, 20, 3), soltos(r, 3, 4, 20, 3)], def = tab([f.ano ? "CIDADE" : "TIME"].concat(c), T.map((t, i) => [t].concat(L[i]))); def.lugar = "A4:F9";
      const col = { id: "g1", tipo: "colunas", lugar: "A4:F9", titulo: f.ano ? "ALUNOS" : "JOGO", rotulosEm: "A2:A3", series: ["B", "C", "D"].map((x) => ({ nomeEm: x + 1, em: x + "2:" + x + 3 })) }, lin = Object.assign({}, col, { rotulosEm: "B1:D1", series: [2, 3].map((i) => ({ nomeEm: "A" + i, em: "B" + i + ":D" + i })) }), g = f.vira ? lin : col; def.abas[0].graficos = [g];
      const nT = T.join(" e "), nC = c.join(", "); if (f.forma === "escolha") return veja(def, [{ alternaG: 1 }], mistura(r, [f.vira ? nC : nT, f.vira ? nT : nC, "Nada"]), f.vira ? nC : nT, { cols: 6, veG: { nomes: f.vira ? c : T } });
      const p = { alternaG: 1 }; return pede(def, [p], { cols: 6, baralho: mistura(r, [p, { tipoG: "barras" }, { tiraG: f.vira ? T[0] : c[0] }, MOSTRA]) });
    },
    dadosG(r, f) {
      const X = [10, 20, 30, 40], Y = soltos(r, 4, 45, 95, 6).sort((a, b) => a - b), def = tab(["MIN", "PÚBLICO"], X.map((x, i) => [x, Y[i]])), dois = { id: "g1", tipo: "linhas", lugar: LUG, titulo: "PÚBLICO", series: [serie("A", 4), serie("B", 4)] };
      if (f.pizza) { const P = nomes(r, 3, FEIRA), L = soltos(r, 3, 10, 50, 7), d = tab(["ITEM", "VENDA"], P.map((p, i) => [p, L[i]]).concat([["TOTAL", L[0] + L[1] + L[2]]]), [graf("pizza", 4, ["B"], { titulo: "VENDA" })]), p = { fonteG: "A1:B4" }; return pede(d, [p], { cols: 6, baralho: mistura(r, [p, { fonteG: "A1:B3" }, { tipoG: "rosca" }, { tipoG: "barras" }]) }); }
      if (f.falta) { const P = nomes(r, 4, LOJA.slice()), L = soltos(r, 4, 10, 50, 7), d = tab(["LOJA", "VENDA"], P.map((p, i) => [p, L[i]]), [graf("colunas", 3, ["B"], { titulo: "VENDA" })]), p = { fonteG: "A1:B5" }; return pede(d, [p], { cols: 6, baralho: mistura(r, [p, { fonteG: "A2:B4" }, { tipoG: "barras" }, MOSTRA]), troca: { X: P[3] } }); }
      if (f.forma === "escolha") { if (f.um) { def.abas[0].graficos = [Object.assign({}, dois, { series: [dois.series[1]] })]; return veja(def, [{ ajG: { rotulosEm: "A2:A5" }, nome: "Editar rótulos: A2:A5" }], mistura(r, ["10, 20, 30, 40", "1, 2, 3, 4", "Os públicos"]), "10, 20, 30, 40", { cols: 6, veG: { rotulos: ["10", "20", "30", "40"] } }); } def.selecao = "A1:B5"; return veja(def, [INS("linhas")], mistura(r, ["Vira uma linha a mais", "Vai para o eixo", "Fica de fora"]), "Vira uma linha a mais", { cols: 6, veG: { nomes: ["MIN", "PÚBLICO"] } }); }
      def.abas[0].graficos = [dois]; const a = { tiraG: "MIN" }, b = { ajG: { rotulosEm: "A2:A5" }, nome: "Rótulos do eixo: A2:A5" }; return pede(def, [a, b], { cols: 6, baralho: mistura(r, [a, { tiraG: "PÚBLICO" }, b, { ajG: { rotulosEm: "B2:B5" }, nome: "Rótulos do eixo: B2:B5" }]) });
    },
    tituloG(r, f) {
      const T = nomes(r, 2, TIME), L = [ent(r, 1, 4), ent(r, 5, 8)], s = L[0] + L[1], n = ent(r, 1, 2), def = tab(["TIME", "GOLS"], T.map((t, i) => [t, L[i]])), A = def.abas[0], tx = (v) => "GOLS: " + v; A.cel.A7 = '="GOLS: "&SUM(B2:B3)'; A.tom.A7 = "cheia"; def.lugar = LUG; const g = graf("colunas", 2, ["B"], { titulo: "Título do Gráfico" });
      if (f.forma === "escolha") { const liga = !!f.liga; A.graficos = [Object.assign({}, g, liga ? { tituloDe: "A7" } : { titulo: tx(s) })]; if (liga) delete A.graficos[0].titulo; const v = L[0] + n; return veja(def, [V(v, "B2")], mistura(r, [tx(s), tx(s + n), tx(s + n + 1)]), liga ? tx(s + n) : tx(s), { cols: 6, veG: { titulo: liga ? tx(s + n) : tx(s) }, troca: { X: T[0], A: L[0], B: v } }); }
      A.graficos = [f.val ? Object.assign({}, g, { titulo: "GOLS" }) : g]; const LIG = { ajG: { titulo: undefined, tituloDe: "A7" }, nome: "Título: = e clicar em A7" }; if (f.val) return pede(def, [MOSTRA], { cols: 6, baralho: mistura(r, [MOSTRA, { ajG: { gradeEixo: false }, nome: "Botão +, tirar Grade" }, { tipoG: "linhas" }, LIG]) });
      return pede(def, [LIG], { cols: 6, baralho: mistura(r, [LIG, { ajG: { titulo: tx(s) }, nome: "Digitar " + tx(s) }, { ajG: { titulo: "=A7" }, nome: "Digitar =A7 no título" }, MOSTRA]) });
    },
    eixoG(r, f) {
      const T = nomes(r, 2, ["Ana", "Davi", "Rosa", "Beto", "Lia"]), a = um(r, [96, 97]), b = a + ent(r, 2, 3), m = 95, def = tab(["NOME", "VENDAS"], [[T[0], a], [T[1], b]]), g = graf("colunas", 2, ["B"], { minimo: m });
      if (f.forma === "escolha") { if (f.dif) { const R = b - a + " vendas"; return veja(soGraf(["NOME", "VENDAS"], [[T[0], a], [T[1], b]], g), [ZERO], mistura(r, [R, "O dobro", "O triplo"]), R, { cols: 6, difere: b - a, troca: { X: T[1], Y: T[0] } }); } def.abas[0].graficos = [g]; return veja(def, [ZERO], mistura(r, ["Ficam quase iguais", "Ficam mais diferentes", "Somem"]), "Ficam quase iguais", { cols: 6, veG: { minimo: 0 } }); }
      if (f.dois) { const N = nomes(r, 3, GENTE), L = [99, 97, 96], d = tab(["NOME", "VENDAS"], N.map((t, i) => [t, L[i] - ent(r, 0, 0)]), [graf("barras", 3, ["B"], { minimo: 95 })]); return pede(d, [ZERO, INVERSO], { cols: 6, baralho: mistura(r, [ZERO, INVERSO, { ajG: { maximo: 200 }, nome: "Máximo do eixo: 200" }, MOSTRA]), troca: { X: N[0] } }); }
      def.abas[0].graficos = [g]; return pede(def, [ZERO], { cols: 6, baralho: mistura(r, [ZERO, { ajG: { maximo: 200 }, nome: "Máximo do eixo: 200" }, { ajG: { minimo: 90 }, nome: "Mínimo do eixo: 90" }, MOSTRA]) });
    },
    miniG(r, f) {
      const T = nomes(r, 3, GENTE), sobe = ent(r, 0, 2), D = T.map((t, i) => { const a = ent(r, 10, 20), d = i === sobe ? 1 : -1; return [t, a + (d < 0 ? 14 : 0), a + 7, a + (d < 0 ? 0 : 14)]; }), def = tab(["NOME", "JAN", "FEV", "MAR"], D), A = def.abas[0]; A.cel.E1 = "CAMINHO"; A.tom.E1 = "cab"; ["E2", "E3", "E4"].forEach((k) => { A.tom[k] = "destino"; }); def.cursor = "E2"; const mi = (tipo, de) => ({ miniG: { em: "E2:E4", de, tipo } }), pronto = { E2: { de: "B2:D2", tipo: "linha" }, E3: { de: "B3:D3", tipo: "linha" }, E4: { de: "B4:D4", tipo: "linha" } };
      if (f.forma === "escolha") { A.minis = pronto; if (f.apaga) { def.cursor = "E2"; return veja(def, [V(D[0][1] + 30, "D2")], mistura(r, ["A linhazinha muda", "Nada", "Ela some"]), "A linhazinha muda", { cols: 5, fica: ["D2", D[0][1] + 30], troca: { X: T[0], V: D[0][1] + 30 } }); } A.cel = Object.assign({}, A.cel); return veja(def, [{ em: "E" + (sobe + 2), nome: "Olhe a linha que sobe" }], mistura(r, T), T[sobe], { cols: 5, sobeMini: sobe }); }
      if (f.coluna) { const p = mi("coluna", "B2:D4"); return pede(def, [p], { cols: 5, baralho: mistura(r, [p, mi("linha", "B2:D4"), mi("coluna", "B2:D3"), mi("coluna", "A2:D4")]) }); }
      const p = mi("linha", "B2:D4"); return pede(def, [p], { cols: 5, baralho: mistura(r, [p, mi("linha", "A2:D4"), mi("linha", "B2:D3"), mi("coluna", "B2:D4")]) });
    }
  });

  CA1.BLOCOS.push({
    id: "E12", encontro: 12, nome: "Gráficos", titulo: "Galeria dos Gráficos",
    comandos: {
      grafRapido: { nome: "Gráfico em um segundo: Alt + F1", licao: "e12-alt-f1", teclas: "Alt + F1", golpe: ["Quadro", "raio", "Alt + F1"], bicho: "risquinho", vilao: "Risquinho sem Nome", outros: [["placa", "Placa em Branco"]],
        faz: "Desenha as colunas da tabela selecionada.", onde: "Ver de relance quem vendeu mais.", dica: "Primeiro selecione a tabela, com o cabeçalho e os nomes.", porque: "O gráfico só sabe o que você selecionou. Sem os nomes, ele escreve 1, 2, 3. E ele muda sozinho quando a célula muda." },
      soColunas: { nome: "Só as colunas que interessam", licao: "e12-pular", teclas: "Ctrl + arrastar", golpe: ["Recorte", "corte", "Seleção com Ctrl"], bicho: "guarda", vilao: "Guarda do TOTAL", outros: [["gosma", "Gosma de Colunas"]],
        faz: "Seleciona os nomes e só a coluna que responde à pergunta.", onde: "Tabela com muitas colunas e linha de TOTAL.", dica: "O TOTAL é muito maior que os outros. Ele deve entrar?", porque: "Com o TOTAL dentro, as outras colunas ficam baixinhas. Os dois pedaços começam e terminam na mesma linha." },
      linhasG: { nome: "Linhas: o que mudou no tempo", licao: "e12-linhas", teclas: "Inserir, Linhas", golpe: ["Trilha", "raio", "Linhas"], bicho: "centolinha", vilao: "Centolinha do Tempo", outros: [["repeteco", "Repeteco dos Meses"]],
        faz: "Mostra o caminho de um número ao longo do tempo.", onde: "Conta de luz, temperatura e alunos por mês.", dica: "A pergunta fala de tempo. Que desenho mostra um caminho?", porque: "Mês, dia ou hora pedem linhas. Pizza não mostra se subiu ou caiu." },
      pizzaG: { nome: "Pizza: as partes de um todo", licao: "e12-pizza", teclas: "Inserir, Pizza", golpe: ["Fatia", "corte", "Pizza"], bicho: "ogro", vilao: "Ogro da Pizza", outros: [["oca", "Boca Oca Faminta"]],
        faz: "Mostra que parte do todo cada um ocupa.", onde: "Gastos do mês e meio de transporte da turma.", dica: "As partes juntas formam o todo. O TOTAL não é uma parte.", porque: "O TOTAL é igual à soma das partes, então ele sempre rouba metade da pizza." },
      barrasG: { nome: "Barras: nomes compridos e ranking", licao: "e12-barras", teclas: "Inserir, Barras", golpe: ["Degraus", "chuva", "Barras"], bicho: "torre", vilao: "Torre dos Nomes Tortos", outros: [["placa", "Placa Comprida"]],
        faz: "Deita as colunas e deixa ler os nomes inteiros.", onde: "Ranking de lojas, escolas e produtos.", dica: "Em barras, o Excel começa a desenhar por baixo.", porque: "A primeira linha da tabela fica embaixo. Para o 1º ficar no alto, o eixo dos nomes vai em ordem inversa." },
      dispersaoG: { nome: "Dispersão: uma coisa puxa a outra?", licao: "e12-dispersao", teclas: "Inserir, Dispersão", golpe: ["Estrelas", "chuva", "Dispersão"], bicho: "fantasma", vilao: "Fantasma dos Pontos", outros: [["bruxa", "Bruxa das Medidas"]],
        faz: "Põe um ponto para cada caso, com duas medidas.", onde: "Horas de estudo e nota, calor e sorvete.", dica: "São duas medidas de cada um. Só as colunas de números entram.", porque: "Se os pontos sobem juntos, uma medida acompanha a outra. A coluna da esquerda vai para o eixo deitado." },
      empilhaG: { nome: "Empilhar para ver o total", licao: "e12-empilhar", teclas: "Alterar tipo, Empilhadas", golpe: ["Torre", "corte", "Empilhadas"], bicho: "senta", vilao: "Senta-em-Cima da Pilha", outros: [["meio", "Meio-a-Meio das Cores"]],
        faz: "Põe uma série em cima da outra e mostra a soma.", onde: "Loja mais site, turno mais turno.", dica: "Quer comparar as partes ou ver a soma delas?", porque: "Lado a lado compara as partes. Uma em cima da outra mostra o total." },
      alternaS: { nome: "Trocar quem ganha as cores", licao: "e12-alternar", teclas: "Alternar Linha/Coluna", golpe: ["Espelho", "raio", "Alternar"], bicho: "trocaletra", vilao: "Trocaletra da Legenda", outros: [["risquinho", "Risquinho Virado"]],
        faz: "Troca o que está na legenda pelo que está no eixo.", onde: "Uma cor por time, ou uma cor por ano.", dica: "A legenda mostra as cores. O que está nela agora?", porque: "Série é o que tem cor e aparece na legenda. Alternar passa os nomes do eixo para a legenda." },
      dadosG: { nome: "Mudar os dados sem refazer", licao: "e12-dados", teclas: "Selecionar Dados", golpe: ["Agulha", "corte", "Selecionar Dados"], bicho: "gosma", vilao: "Gosma da Linha a Mais", outros: [["guarda", "Guarda do TOTAL"]],
        faz: "Tira, põe ou troca o que o gráfico mostra.", onde: "Loja nova na tabela, coluna que entrou sem querer.", dica: "O que está sobrando ou faltando no desenho?", porque: "Selecionar Dados conserta só o que está errado e guarda título e cores. Apagar joga tudo fora." },
      tituloG: { nome: "Título e números no gráfico", licao: "e12-titulo", teclas: "Título: = e a célula", golpe: ["Letreiro", "raio", "Título"], bicho: "placa", vilao: "Placa Título do Gráfico", outros: [["oca", "Boca Oca sem Título"]],
        faz: "Mostra os valores e liga o título a uma célula.", onde: "Placar, meta do mês e relatório que se atualiza.", dica: "Um título digitado fica parado. Um título ligado acompanha a célula.", porque: "Com = na barra de fórmulas e um clique na célula, o título lê a célula. O digitado fica velho." },
      eixoG: { nome: "O gráfico que mente", licao: "e12-eixo", teclas: "Eixo: mínimo 0", golpe: ["Verdade", "corte", "Mínimo 0"], bicho: "senhor", vilao: "Senhor do Eixo Cortado", outros: [["bruxa", "Bruxa do Exagero"]],
        faz: "Faz o eixo começar em 0 e mostra a diferença de verdade.", onde: "Anúncio, notícia e relatório que exagera.", dica: "Antes de olhar as colunas, leia o primeiro número do eixo.", porque: "Quando o eixo não começa em 0, uma diferença pequena parece enorme. Em colunas e barras, ponha mínimo 0." },
      miniG: { nome: "Gráfico dentro da célula", licao: "e12-mini", teclas: "Inserir, Minigráficos", golpe: ["Faísca", "chuva", "Minigráfico"], bicho: "diabrete", vilao: "Diabrete Miudinho", outros: [["centolinha", "Centolinha Miúda"]],
        faz: "Desenha uma linhazinha em cada linha da tabela.", onde: "Vinte vendedores, seis meses cada um.", dica: "Três células pedem três linhas de dados, sem os nomes.", porque: "Os dados são só os números, uma linha para cada célula. Linha mostra o caminho; coluna compara os tamanhos." }
    },
    situacoes: {
      grafRapido: [
        { id: "12a1", tipo: "grafRapido", forma: "fazer", cfg: {}, cena: ["Números soltos não mostram quem ganhou."], pergunta: "Faça um gráfico de colunas de {T}, com os nomes." },
        { id: "12a2", tipo: "grafRapido", forma: "escolha", cfg: { solto: 1 }, cena: ["Só os números estão selecionados. Você aperta Alt + F1."], pergunta: "O que aparece embaixo das colunas?", dica: "O gráfico só conhece o que foi selecionado. Os nomes foram?" },
        { id: "12a3", tipo: "grafRapido", forma: "escolha", cfg: { le: 1 }, cena: ["Os números estão em outra aba. Olhe o gráfico."], pergunta: "Quem tem mais {T}?", dica: "Procure a coluna mais alta e leia o nome embaixo dela." },
        { id: "12a4", tipo: "grafRapido", forma: "escolha", cfg: { vivo: 1 }, cena: ["O gráfico já existe. Você troca o {V} de {X} por 90."], pergunta: "O que acontece com o gráfico?", dica: "O gráfico lê as células o tempo todo." },
        { id: "12a5", tipo: "grafRapido", forma: "escolha", cfg: { le: 1, menor: 1 }, cena: ["Os números estão em outra aba. Olhe o gráfico."], pergunta: "Quem tem menos {T}?", dica: "Procure a coluna mais baixa e leia o nome embaixo dela." },
        { id: "12a6", tipo: "grafRapido", forma: "fazer", cfg: { time: 1, n: 5 }, cena: ["São cinco times, e o jornal quer um desenho."], pergunta: "Mostre {T} de cada time em colunas." }
      ],
      soColunas: [
        { id: "12b1", tipo: "soColunas", forma: "fazer", cfg: {}, cena: ["A tabela tem duas colunas de números e uma linha de TOTAL."], pergunta: "Mostre só {Q} de cada um." },
        { id: "12b2", tipo: "soColunas", forma: "escolha", cfg: {}, cena: ["A tabela inteira está selecionada, com o TOTAL. Você aperta Alt + F1."], pergunta: "O que acontece com as colunas das pessoas?" },
        { id: "12b3", tipo: "soColunas", forma: "fazer", cfg: { meio: 1 }, cena: ["Agora a pergunta é outra."], pergunta: "Mostre só {Q} de cada um, sem o TOTAL." },
        { id: "12b4", tipo: "soColunas", forma: "escolha", cfg: { torto: 1 }, cena: ["Uma coluna do gráfico esmaga as outras três."], pergunta: "O que precisa sair da seleção?", dica: "Qual delas não é uma pessoa?" },
        { id: "12b5", forma: "situacao", roteiro: "e12-sit-vendedor" }
      ],
      linhasG: [
        { id: "12c1", tipo: "linhasG", forma: "fazer", cfg: {}, cena: ["O número de alunos subiu ou caiu ao longo dos meses?"], pergunta: "Crie o gráfico que mostra o caminho." },
        { id: "12c2", tipo: "linhasG", forma: "escolha", cfg: {}, cena: ["A conta de luz, mês a mês. Olhe o gráfico."], pergunta: "Em que mês ela foi mais baixa?", dica: "Ache o ponto mais baixo da linha." },
        { id: "12c3", tipo: "linhasG", forma: "fazer", cfg: { troca: 1 }, cena: ["Fizeram uma pizza com os meses. Ninguém sabe se subiu."], pergunta: "Mostre como o número mudou no tempo." },
        { id: "12c4", tipo: "linhasG", forma: "escolha", cfg: { duas: 1 }, cena: ["Duas pessoas, mês a mês. Olhe as cores na legenda."], pergunta: "Em que mês Ana passou Rui?", dica: "Procure o primeiro mês em que a linha da Ana está por cima." },
        { id: "12c5", forma: "situacao", roteiro: "e12-sit-seguidores" }
      ],
      pizzaG: [
        { id: "12d1", tipo: "pizzaG", forma: "fazer", cfg: {}, cena: ["Que parte da turma vem de ônibus?"], pergunta: "Crie o gráfico que mostra as partes." },
        { id: "12d2", tipo: "pizzaG", forma: "escolha", cfg: {}, cena: ["Os gastos do mês. Olhe o gráfico."], pergunta: "Que gasto ocupa metade?", dica: "Metade é um corte reto, de lado a lado." },
        { id: "12d3", tipo: "pizzaG", forma: "escolha", cfg: { total: 1 }, cena: ["A linha TOTAL também está selecionada. Você insere uma pizza."], pergunta: "Que tamanho tem a fatia do TOTAL?", dica: "O TOTAL é igual a todas as outras fatias juntas." },
        { id: "12d4", tipo: "pizzaG", forma: "fazer", cfg: { sel: 1 }, cena: ["A tabela tem três gastos e o TOTAL."], pergunta: "Mostre a parte de cada gasto." },
        { id: "12d5", tipo: "pizzaG", forma: "escolha", cfg: { menor: 1 }, cena: ["Os gastos do mês. Olhe o gráfico."], pergunta: "Qual é o menor gasto?", dica: "Fatia menor, gasto menor. A cor está na legenda." }
      ],
      barrasG: [
        { id: "12e1", tipo: "barrasG", forma: "fazer", cfg: {}, cena: ["Em colunas, os nomes compridos saem tortos e cortados."], pergunta: "Mude o tipo para ler os nomes inteiros." },
        { id: "12e2", tipo: "barrasG", forma: "escolha", cfg: {}, cena: ["A tabela vai do maior para o menor. Você insere um gráfico de barras."], pergunta: "Quem aparece no alto?" },
        { id: "12e3", tipo: "barrasG", forma: "fazer", cfg: { inv: 1 }, cena: ["{X} é o 1º, mas está embaixo."], pergunta: "Ponha o 1º no alto." },
        { id: "12e4", tipo: "barrasG", forma: "escolha", cfg: { arruma: 1 }, cena: ["O eixo está em ordem inversa, e {X} está no alto. Você desliga essa opção."], pergunta: "O que acontece com {X}?" }
      ],
      dispersaoG: [
        { id: "12f1", tipo: "dispersaoG", forma: "fazer", cfg: {}, cena: ["Em dia mais quente se vende mais sorvete?"], pergunta: "Crie o gráfico que compara as duas medidas." },
        { id: "12f2", tipo: "dispersaoG", forma: "escolha", cfg: {}, cena: ["Treino no eixo deitado, gols no eixo em pé."], pergunta: "O que os pontos mostram?", dica: "Vá da esquerda para a direita. Os pontos sobem, descem ou ficam espalhados?" },
        { id: "12f3", tipo: "dispersaoG", forma: "fazer", cfg: { nomes: 1 }, cena: ["Quem estuda mais tira nota maior? A tabela tem nomes também."], pergunta: "Compare HORAS com NOTA." },
        { id: "12f4", tipo: "dispersaoG", forma: "escolha", cfg: { eixo: 1 }, cena: ["As duas colunas estão selecionadas. Você insere uma dispersão."], pergunta: "O que vai para o eixo deitado?", dica: "O Excel usa a coluna da esquerda." },
        { id: "12f5", forma: "situacao", roteiro: "e12-sit-sorvete" }
      ],
      empilhaG: [
        { id: "12g1", tipo: "empilhaG", forma: "fazer", cfg: {}, cena: ["LOJA mais SITE: em que mês o total foi maior? Lado a lado não dá para ver."], pergunta: "Ponha uma cor em cima da outra." },
        { id: "12g2", tipo: "empilhaG", forma: "escolha", cfg: {}, cena: ["As duas vendas estão empilhadas. Olhe o gráfico."], pergunta: "Em que mês o total foi maior?", dica: "Olhe só a altura da pilha inteira." },
        { id: "12g3", tipo: "empilhaG", forma: "fazer", cfg: { area: 1 }, cena: ["A chuva foi se acumulando no ano."], pergunta: "Mostre esse volume crescendo." },
        { id: "12g4", tipo: "empilhaG", forma: "escolha", cfg: { serve: 1 }, cena: ["Estas colunas estão lado a lado."], pergunta: "Assim, o que fica fácil de ver?", dica: "Cada par de colunas fica encostado. O que você compara?" }
      ],
      alternaS: [
        { id: "12h1", tipo: "alternaS", forma: "fazer", cfg: {}, cena: ["O gráfico tem uma cor para CHUTES, FALTAS e GOLS."], pergunta: "Deixe uma cor por time." },
        { id: "12h2", tipo: "alternaS", forma: "escolha", cfg: {}, cena: ["Você vai clicar em Alternar Linha/Coluna."], pergunta: "O que vai para a legenda?", dica: "O que está no eixo sobe para a legenda, e vice-versa." },
        { id: "12h3", tipo: "alternaS", forma: "fazer", cfg: { ano: 1, vira: 1 }, cena: ["As cores são as cidades."], pergunta: "Faça a legenda mostrar os anos." },
        { id: "12h4", forma: "situacao", roteiro: "e12-sit-vinheta" }
      ],
      dadosG: [
        { id: "12i1", tipo: "dadosG", forma: "fazer", cfg: {}, cena: ["O minuto virou uma linha, e embaixo está 1, 2, 3, 4."], pergunta: "Deixe só o PÚBLICO, com os minutos no eixo." },
        { id: "12i2", tipo: "dadosG", forma: "escolha", cfg: {}, cena: ["A coluna MIN também é número. Você insere um gráfico de linhas."], pergunta: "O que acontece com a coluna MIN?" },
        { id: "12i3", tipo: "dadosG", forma: "fazer", cfg: { pizza: 1 }, cena: ["O TOTAL está comendo metade da pizza."], pergunta: "Conserte sem apagar o gráfico." },
        { id: "12i4", tipo: "dadosG", forma: "fazer", cfg: { falta: 1 }, cena: ["{X} entrou na tabela depois, e não está no gráfico."], pergunta: "Ponha {X} no gráfico." },
        { id: "12i5", tipo: "dadosG", forma: "escolha", cfg: { um: 1 }, cena: ["O eixo mostra 1, 2, 3, 4. Você edita os rótulos e aponta A2:A5."], pergunta: "O que aparece no eixo?" }
      ],
      tituloG: [
        { id: "12j1", tipo: "tituloG", forma: "fazer", cfg: {}, cena: ["O placar muda toda hora. A7 já tem o texto certo."], pergunta: "Faça o título acompanhar A7." },
        { id: "12j2", tipo: "tituloG", forma: "escolha", cfg: { liga: 1 }, cena: ["O título está ligado a A7. {X} passa de {A} para {B} gols."], pergunta: "O que o título mostra?" },
        { id: "12j3", tipo: "tituloG", forma: "escolha", cfg: {}, cena: ["O título foi digitado à mão. {X} passa de {A} para {B} gols."], pergunta: "O que o título mostra?", dica: "Texto digitado não lê célula nenhuma." },
        { id: "12j4", tipo: "tituloG", forma: "fazer", cfg: { val: 1 }, cena: ["Ninguém quer adivinhar a altura das colunas."], pergunta: "Mostre o número em cima de cada coluna." }
      ],
      eixoG: [
        { id: "12k1", tipo: "eixoG", forma: "fazer", cfg: {}, cena: ["Um parece vender muito mais que o outro. O eixo começa em 95."], pergunta: "Deixe o gráfico honesto." },
        { id: "12k2", tipo: "eixoG", forma: "escolha", cfg: { dif: 1 }, cena: ["Leia os números do eixo, e não só o tamanho."], pergunta: "Quanto {X} vendeu a mais que {Y}?", dica: "O eixo não começa em 0. Leia o topo de cada coluna." },
        { id: "12k3", tipo: "eixoG", forma: "escolha", cfg: {}, cena: ["O eixo começa em 95. Você muda o mínimo para 0."], pergunta: "O que acontece com as duas colunas?" },
        { id: "12k4", tipo: "eixoG", forma: "fazer", cfg: { dois: 1 }, cena: ["Este ranking tem dois problemas: o eixo começa em 95, e {X}, o 1º, está embaixo."], pergunta: "Conserte os dois." },
        { id: "12k5", forma: "situacao", roteiro: "e12-sit-rival" }
      ],
      miniG: [
        { id: "12l1", tipo: "miniG", forma: "fazer", cfg: {}, cena: ["Três pessoas, três meses. O CAMINHO vai em E2:E4."], pergunta: "Mostre em linha para onde cada um foi." },
        { id: "12l2", tipo: "miniG", forma: "escolha", cfg: {}, cena: ["Olhe só a coluna CAMINHO."], pergunta: "Quem subiu?" , dica: "A linhazinha da pessoa certa termina mais alta do que começou." },
        { id: "12l3", tipo: "miniG", forma: "fazer", cfg: { coluna: 1 }, cena: ["Agora a ideia é comparar o tamanho de cada mês."], pergunta: "Ponha coluninhas em E2:E4." },
        { id: "12l4", tipo: "miniG", forma: "escolha", cfg: { apaga: 1 }, cena: ["Você troca o MAR de {X} por {V}."], pergunta: "O que acontece em E2?", dica: "O minigráfico também lê as células." }
      ]
    },
    fases: [
      { nome: "Ateliê do Risquinho", parte: "O gráfico certo nascer", reg: 0, lugar: 2, novos: ["grafRapido", "soColunas"], bichos: ["risquinho", "guarda", "placa"], lutas: [["grafRapido", "12a1", 0], ["grafRapido", "12a2", 1], ["soColunas", "12b1", 0], ["soColunas", "12b2", 1], ["grafRapido", "12a3", 1], ["procv", "*", 2], ["grafRapido", "12a4", 1]], chefe: { nome: "Guarda do TOTAL", bicho: "guarda", rodadas: [["soColunas", "12b3"], ["grafRapido", "12a6"], ["soColunas", "12b5"]] } },
      { nome: "Trilha do Tempo", parte: "Escolher o tipo", reg: 0, lugar: 7, novos: ["linhasG", "pizzaG"], bichos: ["centolinha", "ogro", "repeteco"], lutas: [["linhasG", "12c1", 0], ["linhasG", "12c2", 1], ["pizzaG", "12d1", 0], ["pizzaG", "12d2", 1], ["linhasG", "12c3", 1], ["soValido", "*", 2], ["pizzaG", "12d3", 1]], chefe: { nome: "Ogro da Pizza", bicho: "ogro", rodadas: [["linhasG", "12c4"], ["pizzaG", "12d4"], ["linhasG", "12c5"]] } },
      { nome: "Ladeira dos Nomes", parte: "Escolher o tipo", reg: 1, lugar: 9, novos: ["barrasG", "dispersaoG"], bichos: ["torre", "fantasma", "bruxa"], lutas: [["barrasG", "12e1", 0], ["barrasG", "12e2", 1], ["dispersaoG", "12f1", 0], ["dispersaoG", "12f2", 1], ["barrasG", "12e3", 1], ["semana", "*", 2], ["dispersaoG", "12f4", 1]], chefe: { nome: "Fantasma dos Pontos", bicho: "fantasma", rodadas: [["dispersaoG", "12f3"], ["barrasG", "*"], ["dispersaoG", "12f5"]] } },
      { nome: "Pilha das Cores", parte: "Escolher e virar", reg: 1, lugar: 4, novos: ["empilhaG", "alternaS"], bichos: ["senta", "trocaletra", "meio"], lutas: [["empilhaG", "12g1", 0], ["empilhaG", "12g2", 1], ["alternaS", "12h1", 0], ["alternaS", "12h2", 1], ["empilhaG", "12g4", 1], ["linhasG", "*", 2], ["empilhaG", "12g3", 1]], chefe: { nome: "Trocaletra da Legenda", bicho: "trocaletra", rodadas: [["alternaS", "12h3"], ["empilhaG", "*"], ["alternaS", "12h4"]] } },
      { nome: "Oficina de Consertos", parte: "Consertar", reg: 2, lugar: 5, novos: ["dadosG", "tituloG"], bichos: ["gosma", "placa", "oca"], lutas: [["dadosG", "12i1", 0], ["dadosG", "12i2", 1], ["tituloG", "12j1", 0], ["tituloG", "12j2", 1], ["dadosG", "12i4", 1], ["somaSe", "*", 2], ["tituloG", "12j3", 1]], chefe: { nome: "Placa Título do Gráfico", bicho: "placa", rodadas: [["dadosG", "12i3"], ["tituloG", "12j4"], ["dadosG", "12i5"]] } },
      { nome: "Espelho Mentiroso", parte: "Consertar", reg: 3, lugar: 8, novos: ["eixoG", "miniG"], bichos: ["senhor", "diabrete", "bruxa"], lutas: [["eixoG", "12k1", 0], ["eixoG", "12k2", 1], ["miniG", "12l1", 0], ["miniG", "12l2", 1], ["eixoG", "12k3", 1], ["pizzaG", "*", 2], ["miniG", "12l4", 1]], chefe: { nome: "Senhor do Eixo Cortado", bicho: "senhor", rodadas: [["eixoG", "12k4"], ["miniG", "12l3"], ["eixoG", "12k5"]] } },
      { nome: "A Grande Galeria", parte: "Tudo junto", reg: 3, lugar: 2, novos: [], bichos: ["bruxa", "ogro", "trocaletra", "centolinha"], semNome: true, lutas: [["soColunas", "*", 2], ["linhasG", "*", 2], ["procx", "*", 2], ["dispersaoG", "*", 2], ["alternaS", "*", 2]], chefe: { nome: "Bruxa Retratista", bicho: "bruxa", rodadas: [["pizzaG", "*"], ["barrasG", "*"], ["dadosG", "*"], ["eixoG", "*"], ["tituloG", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
