/* Bloco 14 · E14 Tabelas, nomes e proteção. A lista começa em A1; quando há tabela, o motor é quem estica, calcula e soma. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, LOJA, em, poe, registra, quanto, nu } = CA1.KIT, CT = "Ctrl+Alt+T", TOT = "Ctrl+Shift+T", SEIS = { cols: 6 };
  const tab = (cab, L, o) => { const cel = {}, tom = {}; cab.forEach((t, j) => { const c = "ABCDEF"[j]; if (t !== "") { cel[c + 1] = t; tom[c + 1] = "cab"; } L.forEach((q, i) => { if (q[j] === "" || q[j] === undefined) return; cel[c + (i + 2)] = q[j]; tom[c + (i + 2)] = "cheia"; }); }); o = o || {}; const A = { nome: "LISTA", cel, tom, largas: o.larg || (o.T ? { A: 1.25 } : null), tabelas: o.T ? [{ nome: o.T, em: "A1:" + "ABCDEF"[cab.length - 1] + (L.length + 1) }] : null }; const def = Object.assign({ abas: [A], cursor: "A1" }, o); delete def.T; delete def.larg; return def; };
  const mais = (def, C, dest) => { const A = def.abas[0]; for (const k in C) A.cel[k] = C[k]; (dest || []).forEach((k) => { A.tom[k] = "destino"; }); return def; };
  const soltos = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return mistura(r, [...S]); };
  const LISTA = (f) => ({ valida: { tipo: "lista", fonte: f }, nome: "Lista, Fonte: " + f }), CLIQ = (id) => ({ em: id, nome: "Clique em " + id }), MARCA = (id) => ({ em: id, nome: "Selecionar " + id });
  const PERS = (f, e) => { const en = raiz.PlanilhaPalco.ptParaEn(f); return { valida: { tipo: "personalizado", f1: en }, nome: f }; };

  registra({
    criaT(r, f) {
      const T = nomes(r, 4, FEIRA), Q = soltos(r, 4, 5, 60), novo = um(r, ["Escudo", "Anel", "Tocha"]), v = ent(r, 5, 40), L = T.slice(0, 3).map((t, i) => [t, Q[i]]), soma = Q[0] + Q[1] + Q[2];
      if (f.forma === "escolha") { const liga = !!f.tabela, def = mais(tab(["PEÇA", "QTD"], L, liga ? { T: "Pecas" } : {}), { D1: "TOTAL", D2: liga ? "=SUM(Pecas[QTD])" : "=SUM(B2:B4)" }); def.abas[0].tom.D1 = "cab"; return quanto(r, def, { nova: [novo, v] }, [liga ? soma : soma + v, Q[0] + Q[1] + v], Object.assign({ em: "D2", troca: { X: novo, V: v } }, SEIS)); }
      if (f.media) { const def = mais(tab(["ALUNO", "NOTA"], nomes(r, 3, GENTE).map((g) => [g, ent(r, 4, 10)]), { T: "Notas" }), { D1: "MÉDIA" }, ["D2"]); def.abas[0].tom.D1 = "cab"; def.cursor = "D2"; def.lerF = true; const p = poe("=MÉDIA(Notas[NOTA])"); return pede(def, [p], Object.assign({ baralho: mistura(r, [p, poe("=MÉDIA(B2:B4)"), poe("=MÉDIA(Notas)"), poe("=SOMA(Notas[NOTA])")]) }, SEIS)); }
      const n = { nova: [novo, v] }, def = tab(["PEÇA", "QTD"], L); if (f.so) return pede(def, [CT], Object.assign({ baralho: mistura(r, [CT, "Ctrl+T", "Ctrl+Shift+L", { fmt: { fundo: "verde" }, nome: "Pintar de verde" }]) }, SEIS));
      return pede(def, [CT, n], Object.assign({ baralho: mistura(r, [CT, "Ctrl+T", n, { nova: [novo, v], pula: 1 }]), troca: { X: novo, V: v } }, SEIS));
    },
    colCalc(r, f) {
      const Q = soltos(r, 3, 2, 9), V = soltos(r, 3, 3, 12), T = nomes(r, 3, FEIRA), C = (t) => ({ calc: t });
      if (f.forma === "escolha") { const def = tab(["PEÇA", "QTD", "PREÇO", "TOTAL"], T.map((t, i) => [t, Q[i], V[i], ""]), { T: "Vendas", lerF: true }); def.cursor = "D2"; if (f.linha) { const D = def.abas[0]; [2, 3, 4].forEach((l) => { D.cel["D" + l] = "=[@QTD]*[@PREÇO]"; }); const q = ent(r, 2, 9), v = ent(r, 3, 12), z = [q * v, q + v, "Nada, em branco"]; return veja(def, [{ nova: ["Anel", q, v] }], mistura(r, z.map(String)), String(q * v), Object.assign({ fica: ["D5", q * v], troca: { Q: q, V: v } }, SEIS)); } const R = "A coluna toda se enche"; return veja(def, [C("=[@QTD]*[@PREÇO]")], mistura(r, [R, "Só D2 é calculada", "Dá #NOME?"]), R, Object.assign({ fica: ["D4", Q[2] * V[2]] }, SEIS)); }
      if (f.se) { const lim = um(r, [10, 15]), def = tab(["PEÇA", "ESTOQUE", "AVISO"], T.map((t, i) => [t, [lim, lim - ent(r, 2, 6), lim + ent(r, 2, 20)][i], ""]), { T: "Itens", lerF: true }), S = (o, a, b) => C('=SE([@ESTOQUE]' + o + lim + ';"' + a + '";"' + b + '")'), p = S("<", "REPOR", "OK"); def.cursor = "C2"; return pede(def, [p], Object.assign({ baralho: mistura(r, [p, S(">", "REPOR", "OK"), S("<", "OK", "REPOR"), S("<=", "REPOR", "OK")]), troca: { N: lim } }, SEIS)); }
      const men = !!f.menos, def = tab(men ? ["CARGA", "BRUTO", "TARA", "LÍQUIDO"] : ["PEÇA", "QTD", "PREÇO", "TOTAL"], T.map((t, i) => [t, men ? Q[i] * 10 : Q[i], V[i], ""]), { T: men ? "Balanca" : "Vendas", lerF: true }); def.cursor = "D2"; const [a, b, o] = men ? ["BRUTO", "TARA", "-"] : ["QTD", "PREÇO", "*"], p = C("=[@" + a + "]" + o + "[@" + b + "]"); return pede(def, [p], Object.assign({ baralho: mistura(r, [p, poe(men ? "=B2-C2" : "=B2*C2"), C("=[@" + b + "]" + (men ? "-" : "+") + "[@" + a + "]"), poe(men ? Q[0] * 10 - V[0] : Q[0] * V[0])]) }, SEIS));
    },
    totaisT(r, f) {
      const T = nomes(r, 3, GENTE), K = soltos(r, 3, 2, 12).map((v) => v * 10), s = K[0] + K[1] + K[2], def = tab(["CARRO", "KM"], T.map((t, i) => [t, K[i]]), { T: "Frota" }), S = (c, x) => ({ totalC: [c, x] });
      if (f.forma === "escolha") { def.antes = [TOT]; def.cursor = "A2"; if (f.filtro) { def.abas[0].segm = [{ tabela: "Frota", coluna: "CARRO", so: null, lugar: "D1:F5" }]; return quanto(r, def, { botao: [T[0]] }, [s, 0], Object.assign({ em: "B5", troca: { X: T[0] } }, SEIS)); } const v = ent(r, 2, 9) * 10; return quanto(r, def, { tabNova: ["Moto", v] }, [s, v], Object.assign({ em: "B6", troca: { V: v } }, SEIS)); }
      if (f.media) return pede(def, [TOT, S("B", "media")], Object.assign({ baralho: mistura(r, [TOT, S("B", "media"), S("B", "cont"), "Ctrl+Shift+L"]) }, SEIS));
      if (f.dois) { def.antes = [TOT]; return pede(def, [S("A", "cont"), S("B", "max")], Object.assign({ baralho: mistura(r, [S("A", "cont"), S("B", "max"), S("B", "cont"), S("A", "soma")]) }, SEIS)); }
      return pede(def, [TOT], Object.assign({ baralho: mistura(r, [TOT, { nova: ["Total", s] }, "Ctrl+Shift+L", CT]) }, SEIS));
    },
    botoesT(r, f) {
      const SIT = nomes(r, 3, ["Aberto", "Atrasado", "Pago", "Enviado"]), T = nomes(r, 5, FEIRA), D = T.map((t, i) => [t, SIT[[0, 1, 2, 0, 1][i]]]), def = tab(["PEDIDO", "SITUAÇÃO"], D, { T: "Pedidos", larg: { A: 1.4, B: 1.75 }, lugarS: "D1:F6" }), G = { segm: "SITUAÇÃO" }, B = (L) => ({ botao: L }), pr = [{ tabela: "Pedidos", coluna: "SITUAÇÃO", so: null, lugar: "D1:F6" }];
      if (f.forma === "escolha") { if (f.quantos) return veja(def, [G], mistura(r, ["2", "3", "5"]), "3", Object.assign({ nBot: 3 }, SEIS)); def.abas[0].segm = pr; const R = "A tabela inteira volta"; def.antes = [B([SIT[0]])]; return veja(def, [{ limpaSeg: 1 }], mistura(r, [R, "O painel é apagado", "As linhas são excluídas"]), R, Object.assign({ semOculta: 1 }, SEIS)); }
      if (f.dois) { def.abas[0].segm = pr; const p = B([SIT[0], SIT[1]].sort((a, b) => a.localeCompare(b, "pt"))); return pede(def, [p], Object.assign({ baralho: mistura(r, [p, B([SIT[1]]), B([SIT[2]]), { limpaSeg: 1 }]), troca: { X: SIT[0], Y: SIT[1] } }, SEIS)); }
      const p = B([SIT[2]]); return pede(def, [G, p], Object.assign({ baralho: mistura(r, [G, { segm: "PEDIDO" }, p, B([SIT[0]])]), troca: { X: SIT[2] } }, SEIS));
    },
    nomeSel(r, f) {
      const [a, b] = um(r, [["TAXA", "FRETE"], ["HORA", "BONUS"], ["DIARIA", "MULTA"]]), va = ent(r, 5, 30), vb = ent(r, 10, 60), q = ent(r, 2, 9), E = { nomesDe: "esquerda" }, C = { nomesDe: "cima" }, base = (o) => { const d = tab(["DADO", "VALOR", "", "QTD", "CONTA"], [[a, va, "", q, ""], [b, vb]], Object.assign({ lerF: true }, o)); d.abas[0].tom.E2 = "destino"; return d; }, F = (t) => poe(t, "E2");
      if (f.cima) { const M = ["JAN", "FEV", "MAR"], d = tab(M, [1, 2, 3].map(() => M.map(() => ent(r, 10, 60))), { selecao: "A1:C4" }); return pede(d, [C], Object.assign({ baralho: mistura(r, [C, E, CT, "Ctrl+Shift+L"]) }, SEIS)); }
      if (f.forma === "escolha") { const d = base({ nomes: { [a]: "LISTA!$B$2", [b]: "LISTA!$B$3" } }); if (f.erro) return quanto(r, d, F("=D2*" + a + "S"), [String(q * va), "0"], Object.assign({ em: "E2", troca: { A: a } }, SEIS)); return quanto(r, d, F("=D2*" + a + "+" + b), [q * (va + vb), q + va + vb], Object.assign({ em: "E2", troca: { A: a, B: b } }, SEIS)); }
      const d = base({ selecao: "A2:B3" }), p = F("=D2*" + a + "+" + b); return pede(d, [E, p], Object.assign({ baralho: mistura(r, [E, C, p, F('=D2*"' + a + '"+' + b)]), troca: { A: a, B: b } }, SEIS));
    },
    nomeGer(r, f) {
      const n = um(r, ["TAXA", "PONTO", "DESCONTO"]), v = ent(r, 5, 20), w = v + ent(r, 2, 9), Q = soltos(r, 2, 2, 9), d = tab(["ANO", "VALOR", "", "QTD", "CONTA"], [[2025, v, "", Q[0], "=D2*" + n], [2026, w, "", Q[1], "=D3*" + n]], { nomes: { [n]: "LISTA!$B$2" }, lerF: true }), R = (id) => ({ refere: [n, id] }); d.cursor = "E2";
      if (f.forma === "escolha") { if (f.quantas) { const x = "As duas"; return veja(d, [R("B3")], mistura(r, [x, "Só E2", "Nenhuma"]), x, Object.assign({ fica: ["E3", Q[1] * w], troca: { N: n } }, SEIS)); } return quanto(r, d, R("B3"), [Q[0] * v, Q[1] * w], Object.assign({ em: "E2", troca: { N: n } }, SEIS)); }
      if (f.erro) { d.nomes = { [n]: "LISTA!$A$1" }; return pede(d, [R("B3")], Object.assign({ baralho: mistura(r, [R("B3"), R("B2"), R("A3"), poe("=D2*" + w, "E2")]), troca: { N: n } }, SEIS)); }
      return pede(d, [R("B3")], Object.assign({ baralho: mistura(r, [R("B3"), R("A3"), poe("=D2*" + w, "E2"), poe(w, "B2")]), troca: { N: n } }, SEIS));
    },
    listaViva(r, f) {
      const T = nomes(r, 3, GENTE), novo = um(r, ["Zeca", "Davi", "Lara"]), n = um(r, ["DONOS", "EQUIPE", "TURMA"]), d = tab(["TAREFA", "DONO"], [["Medir", ""], ["Cortar", ""]]), A = d.abas[0]; A.cel.D1 = "NOME"; T.slice(0, 3).forEach((g, i) => { A.cel["D" + (i + 2)] = g; }); A.tabelas = [{ nome: "Time", em: "D1:D4" }]; const N = { nomeC: [n, "Time[NOME]"] }, F = { nomeC: [n, "LISTA!$D$2:$D$4"] }; ["B2", "B3"].forEach((k) => { A.tom[k] = "destino"; });
      if (f.forma === "escolha") { d.nomes = { [n]: f.fixa ? "LISTA!$D$2:$D$4" : "Time[NOME]" }; A.valids = [{ em: "B2:B3", tipo: "lista", fonte: "=" + n }]; d.cursor = "D2"; const cresce = !f.fixa; return veja(d, [{ nova: [novo] }], mistura(r, ["Aparece na lista", "Não aparece", "Apaga a lista"]), cresce ? "Aparece na lista" : "Não aparece", Object.assign({ naLista: ["B2", novo, cresce], troca: { X: novo, N: n } }, SEIS)); }
      d.selecao = "B2:B3"; if (f.so) { d.nomes = { [n]: "Time[NOME]" }; const p = LISTA("=" + n); return pede(d, [p], Object.assign({ baralho: mistura(r, [p, LISTA(n), LISTA("=Time[NOME]"), LISTA("=A2:A3")]), troca: { N: n } }, SEIS)); }
      const p = LISTA("=" + n); return pede(d, [N, p], Object.assign({ baralho: mistura(r, [N, F, p, LISTA("=D2:D4")]), troca: { N: n } }, SEIS));
    },
    listaDep(r, f) {
      const G = um(r, [["TINTAS", "PREGOS", ["Verde", "Azul"], ["Fino", "Grosso"]], ["FRUTAS", "PEIXES", ["Maçã", "Uva"], ["Atum", "Sardinha"]], ["SP", "RJ", ["Suzano", "Mogi"], ["Niterói", "Macaé"]]]), d = tab(["GRUPO", "ITEM"], [[G[0], ""], [G[1], ""]]), A = d.abas[0]; [G[0], G[1]].forEach((g, j) => { const c = "DE"[j]; A.cel[c + 1] = g; A.tom[c + 1] = "cab"; G[2 + j].forEach((x, i) => { A.cel[c + (i + 2)] = x; A.tom[c + (i + 2)] = "cheia"; }); }); ["B2", "B3"].forEach((k) => { A.tom[k] = "destino"; }); const NM = { [G[0]]: "LISTA!$D$2:$D$3", [G[1]]: "LISTA!$E$2:$E$3" }, I = (t) => ({ valida: { tipo: "lista", fonte: raiz.PlanilhaPalco.ptParaEn(t) }, nome: "Lista, Fonte: " + t });
      if (f.forma === "escolha") { d.nomes = NM; A.valids = [{ em: "B2:B3", tipo: "lista", fonte: "=INDIRECT(A2)" }]; if (f.velho) { A.cel.B2 = G[2][0]; const R = "Continua " + G[2][0]; return veja(d, [poe(G[1], "A2")], mistura(r, [R, "Fica vazio", "Vira " + G[3][0]]), R, Object.assign({ fica: ["B2", G[2][0]], troca: { X: G[1], Y: G[2][0] } }, SEIS)); } d.cursor = "B3"; const R = G[3].join(" e "); return veja(d, [{ escolhe: G[3][0], nome: "Alt + ↓" }], mistura(r, [R, G[2].join(" e "), G[0] + " e " + G[1]]), R, Object.assign({ opLista: ["B3", G[3]], troca: { X: G[1] } }, SEIS)); }
      if (f.nomes) { d.selecao = "D1:E3"; const C = { nomesDe: "cima" }, s = MARCA("B2:B3"), p = I("=INDIRETO(A2)"); return pede(d, [C, s, p], Object.assign({ baralho: mistura(r, [C, { nomesDe: "esquerda" }, s, p]) }, SEIS)); }
      d.nomes = NM; d.selecao = "B2:B3"; const p = I("=INDIRETO(A2)"); return pede(d, [p], Object.assign({ baralho: mistura(r, [p, I("=INDIRETO($A$2)"), I("=A2"), I("=D2:E3")]) }, SEIS));
    },
    regraPropria(r, f) {
      const K = soltos(r, 3, 11, 99).map((v) => um(r, ["A", "B"]) + v), d = tab(["CRACHÁ", "NOME"], K.map((k, i) => [k, nomes(r, 3, GENTE)[i]])), A = d.abas[0], uni = "=CONT.SE($A$2:$A$7;A2)=1"; A.cel.B2 = "Ana"; A.cel.B3 = "Rui"; A.cel.B4 = "Lia";
      if (f.estoque) { const P3 = nomes(r, 3, FEIRA), e = tab(["PEÇA", "TEM", "PEDIDO"], P3.map((p) => [p, ent(r, 5, 30), ""]), { selecao: "C2:C4" }), p = PERS("=C2<=B2"); ["C2", "C3", "C4"].forEach((k) => { e.abas[0].tom[k] = "destino"; }); return pede(e, [p], Object.assign({ baralho: mistura(r, [p, PERS("=C2>B2"), PERS("=$C$2<=$B$2"), PERS("=B2<=C2")]) }, SEIS)); }
      if (f.forma === "escolha") { A.valids = [{ em: "A2:A7", tipo: "personalizado", f1: "=COUNTIF($A$2:$A$7,A2)=1" }]; d.cursor = "A5"; const rep = !f.novo, v = rep ? K[0] : "C" + ent(r, 11, 99), R = rep ? "O Excel recusa" : "Entra normalmente"; return veja(d, rep ? [CLIQ("A2")] : [poe(v, "A5")], mistura(r, ["O Excel recusa", "Entra normalmente", "Apaga o outro"]), R, Object.assign(rep ? { recusa: poe(v, "A5") } : { fica: ["A5", v] }, { linhas: 7, troca: { V: v } }, SEIS)); }
      d.selecao = "A2:A7"; const p = PERS(uni); return pede(d, [p], Object.assign({ baralho: mistura(r, [p, PERS("=CONT.SE(A2:A7;A2)=1"), PERS("=CONT.SE($A$2:$A$7;A2)>1"), PERS("=CONT.SE($A$2:$A$7;$A$2)=1")]), linhas: 7 }, SEIS));
    },
    protegeP(r, f) {
      const T = nomes(r, 3, FEIRA), Q = soltos(r, 3, 2, 9), V = soltos(r, 3, 3, 12), d = tab(["PEÇA", "QTD", "PREÇO", "TOTAL"], T.map((t, i) => [t, Q[i], V[i], "=B" + (i + 2) + "*C" + (i + 2)]), { lerF: true }), A = d.abas[0], S = { destranca: 1 }, P = { protege: 1 };
      if (f.forma === "escolha") { A.protegida = true; const v = ent(r, 10, 40); if (f.livre) { A.livres = ["B2:B4"]; const R = "Muda para " + V[0] * v; return veja(d, [poe(v, "B2")], mistura(r, [R, "O Excel recusa", "Continua " + V[0] * Q[0]]), R, Object.assign({ fica: ["D2", V[0] * v], troca: { V: v } }, SEIS)); } const R = "O Excel recusa"; return veja(d, [CLIQ("B2")], mistura(r, [R, "Entra " + v, "Só avisa e entra"]), R, Object.assign({ recusa: poe(v, "B2"), troca: { V: v } }, SEIS)); }
      if (f.sel) { const s = MARCA("B2:B4"); d.cursor = "F1"; return pede(d, [s, S, P], Object.assign({ baralho: mistura(r, [s, MARCA("D2:D4"), S, P]) }, SEIS)); }
      d.selecao = "B2:C4"; return pede(d, [S, P], Object.assign({ baralho: mistura(r, [S, P, { protegePasta: 1 }, { fmt: { fundo: "amarelo" }, nome: "Pintar de amarelo" }]) }, SEIS));
    },
    protegeA(r, f) {
      const N = nomes(r, 2, ["DADOS", "RESUMO", "TORRE", "NOTAS"]), d = tab(["DIA", "VENDA"], [["Seg", ent(r, 10, 90)], ["Ter", ent(r, 10, 90)]]); d.abas[0].nome = N[0]; d.abas.push({ nome: N[1], cel: { A1: "TOTAL" }, tom: { A1: "cab" } }); const PA = { protegePasta: 1 }, PL = { protege: 1 }, X = { op: "excluiAba", nome: "Excluir a aba" };
      if (f.forma === "escolha") { if (f.pasta) { d.pastaProt = 1; return veja(d, [CLIQ("A2")], mistura(r, ["O Excel não deixa", "A aba é excluída", "Só os números somem"]), "O Excel não deixa", { cols: 5, recusa: X, troca: { X: N[0] } }); } d.abas[0].protegida = true; return veja(d, [X], mistura(r, ["A aba é excluída", "O Excel não deixa", "Só os números somem"]), "A aba é excluída", { cols: 5, nAbas: 1, troca: { X: N[0] } }); }
      const p = f.conta ? PL : PA; if (f.conta) { d.abas[0].cel.B4 = "=SUM(B2:B3)"; d.abas[0].tom.B4 = "cheia"; } return pede(d, [p], { cols: 5, baralho: mistura(r, [PA, PL, { renomeia: N[0] + "2", nome: "Nomear " + N[0] + "2" }, { op: "copiaAba", nome: "Copiar a aba" }]), troca: { X: N[0], Y: N[1] } });
    }
  });

  CA1.BLOCOS.push({
    id: "E14", encontro: 14, nome: "Tabelas e proteção", titulo: "Porto Blindado",
    comandos: {
      criaT: { nome: "Transformar a lista em tabela", licao: "e14-criar", teclas: "Ctrl + Alt + T", golpe: ["Convés", "raio", "Ctrl + Alt + T"], bicho: "repeteco", vilao: "Repeteco da Linha Nova", outros: [["placa", "Placa sem Tabela"]],
        faz: "A lista vira tabela, e linha nova entra sozinha.", onde: "Gastos do mês, estoque, lista de alunos.", dica: "Qual comando faz a lista crescer junto com a soma?", porque: "Tabela estica quando você escreve logo abaixo. Soma de intervalo fixo não acompanha, e linha em branco separa." },
      colCalc: { nome: "Uma fórmula, a coluna inteira", licao: "e14-calculada", teclas: "=[@QTD]*[@PREÇO]", golpe: ["Maré", "chuva", "[@coluna]"], bicho: "trocaletra", vilao: "Trocaletra da Coluna", outros: [["risquinho", "Risquinho do Arroba"]],
        faz: "A conta usa o nome da coluna e desce sozinha.", onde: "Total de cada venda, aviso de estoque.", dica: "[@QTD] quer dizer a QTD desta linha.", porque: "O @ pega só a linha da fórmula. Dentro da tabela, um Enter enche a coluna, e linha nova já nasce calculada." },
      totaisT: { nome: "A linha de totais", licao: "e14-totais", teclas: "Ctrl + Shift + T", golpe: ["Balança", "corte", "Totais"], bicho: "ogro", vilao: "Ogro do Total", outros: [["guarda", "Guarda da Última Linha"]],
        faz: "Liga um total que não atrapalha a próxima linha.", onde: "Quilômetros da frota, notas da turma.", dica: "Cada coluna do total tem a sua setinha.", porque: "O total usa SUBTOTAL: conta só o que está à vista. Tab na última célula abre linha nova antes dele." },
      botoesT: { nome: "Botões para filtrar", licao: "e14-segmentar", teclas: "Segmentação de Dados", golpe: ["Leme", "raio", "Segmentação"], bicho: "meio", vilao: "Meio-a-Meio do Filtro", outros: [["oca", "Boca Oca da Lista"]],
        faz: "Cria um botão para cada valor da coluna.", onde: "Pedidos por situação, peças por setor.", dica: "Um clique escolhe um. Ctrl + clique junta mais um.", porque: "A segmentação filtra a tabela com um toque e deixa à vista o que está escolhido. O funil com X limpa." },
      nomeSel: { nome: "Dar nome às células", licao: "e14-nomear", teclas: "Ctrl + Shift + F3", golpe: ["Batismo", "corte", "Nomes"], bicho: "fantasma", vilao: "Fantasma sem Nome", outros: [["bruxa", "Bruxa dos Endereços"]],
        faz: "Usa os rótulos como nomes das células.", onde: "Taxa, frete, bônus e metas.", dica: "De que lado estão os rótulos: à esquerda ou em cima?", porque: "Com nome, a fórmula se lê como frase. Nome vai sem aspas, e escrito diferente dá #NOME?." },
      nomeGer: { nome: "Consertar um nome", licao: "e14-gerenciar", teclas: "Ctrl + F3", golpe: ["Âncora", "raio", "Gerenciador"], bicho: "torre", vilao: "Torre do Ano Passado", outros: [["trocaletra", "Trocaletra do Nome"]],
        faz: "Muda para onde o nome aponta.", onde: "Taxa que muda todo ano.", dica: "Muitas fórmulas usam o nome. Conserte em um lugar só.", porque: "Ao mudar o Refere-se a, todas as fórmulas que usam o nome mudam juntas." },
      listaViva: { nome: "Uma lista que cresce", licao: "e14-lista-cresce", teclas: "Fonte: =NOME", golpe: ["Rede", "chuva", "Lista viva"], bicho: "centolinha", vilao: "Centolinha da Lista", outros: [["gosma", "Gosma da Fonte"]],
        faz: "Quem entra na tabela aparece na lista.", onde: "Equipe, cidades, produtos.", dica: "A Fonte pede sinal de igual e um nome. O nome aponta para a coluna da tabela.", porque: "A validação não aceita Time[NOME] direto. O nome faz a ponte, e a tabela cresce." },
      listaDep: { nome: "Uma lista que depende da outra", licao: "e14-dependente", teclas: "=INDIRETO(A2)", golpe: ["Corrente", "corte", "INDIRETO"], bicho: "bruxa", vilao: "Bruxa das Duas Listas", outros: [["fantasma", "Fantasma do Grupo"]],
        faz: "O que se escolhe em uma célula muda as opções da outra.", onde: "Estado e cidade, tipo e item.", dica: "Cada linha deve ler o grupo dela. O endereço pode ficar travado?", porque: "INDIRETO lê o texto da célula e abre o grupo com esse nome. Sem $, cada linha lê a sua." },
      regraPropria: { nome: "Inventar a própria regra", licao: "e14-regra-propria", teclas: "Validação, Personalizado", golpe: ["Decreto", "raio", "Personalizado"], bicho: "guarda", vilao: "Guarda do Crachá Repetido", outros: [["repeteco", "Repeteco do Código"]],
        faz: "Aceita só o que deixa a fórmula verdadeira.", onde: "Código único, pedido dentro do estoque.", dica: "A fórmula precisa dar VERDADEIRO para o valor bom.", porque: "O intervalo fica travado e a célula solta. A regra barra o que se digita agora, e não o que já estava lá." },
      protegeP: { nome: "Trancar o que não pode mudar", licao: "e14-proteger", teclas: "Proteger Planilha", golpe: ["Cadeado", "corte", "Proteger"], bicho: "gosma", vilao: "Gosma da Fórmula Apagada", outros: [["ogro", "Ogro que Digita em Tudo"]],
        faz: "Deixa digitar só onde pode.", onde: "Planilha que muita gente usa.", dica: "Toda célula já nasce trancada. O que precisa ser aberto antes?", porque: "Primeiro destranque as células de digitar. Só depois proteja a planilha." },
      protegeA: { nome: "Trancar as abas", licao: "e14-pasta", teclas: "Proteger Pasta de Trabalho", golpe: ["Portão", "chuva", "Pasta"], bicho: "senhor", vilao: "Senhor das Abas", outros: [["torre", "Torre Sem Porta"]],
        faz: "Ninguém exclui, copia nem renomeia aba.", onde: "Arquivo que a equipe toda abre.", dica: "O perigo está nas células ou nas abas?", porque: "Proteger Planilha tranca células. Proteger Pasta de Trabalho tranca as abas." }
    },
    situacoes: {
      criaT: [
        { id: "14a1", tipo: "criaT", forma: "fazer", cfg: {}, cena: ["Esta lista ainda é comum, e vai crescer."], pergunta: "Transforme em tabela e registre {X}, {V}." },
        { id: "14a2", tipo: "criaT", forma: "escolha", cfg: { tabela: 1 }, cena: ["A lista é a tabela Pecas, e D2 tem =SOMA(Pecas[QTD]). Você escreve {X}, {V} logo abaixo."], pergunta: "Quanto D2 mostra?" },
        { id: "14a3", tipo: "criaT", forma: "escolha", cfg: {}, cena: ["A lista é comum, e D2 tem =SOMA(B2:B4). Você escreve {X}, {V} logo abaixo."], pergunta: "Quanto D2 mostra?", dica: "B2:B4 está escrito na fórmula. A linha nova está dentro dele?" },
        { id: "14a4", tipo: "criaT", forma: "fazer", cfg: { media: 1 }, cena: ["A tabela se chama Notas, e vão entrar alunos novos."], pergunta: "Calcule a MÉDIA que acompanhe a turma." },
        { id: "14a5", tipo: "criaT", forma: "fazer", cfg: { so: 1 }, cena: ["Toda linha nova pede cor, borda e conserto na soma."], pergunta: "Transforme a lista em tabela." },
        { id: "14a6", forma: "situacao", roteiro: "e14-sit-gastos" }
      ],
      colCalc: [
        { id: "14b1", tipo: "colCalc", forma: "fazer", cfg: {}, cena: ["A tabela tem QTD e PREÇO, e vão entrar linhas novas."], pergunta: "Calcule o TOTAL com o nome das colunas." },
        { id: "14b2", tipo: "colCalc", forma: "escolha", cfg: {}, cena: ["Você escreve =[@QTD]*[@PREÇO] só em D2 e aperta Enter."], pergunta: "O que acontece?" },
        { id: "14b3", tipo: "colCalc", forma: "escolha", cfg: { linha: 1 }, cena: ["Entra uma linha nova: QTD {Q}, PREÇO {V}."], pergunta: "Quanto aparece no TOTAL dela?" },
        { id: "14b4", tipo: "colCalc", forma: "fazer", cfg: { menos: 1 }, cena: ["LÍQUIDO é BRUTO menos TARA, para todas as cargas."], pergunta: "Calcule com o nome das colunas." },
        { id: "14b5", tipo: "colCalc", forma: "fazer", cfg: { se: 1 }, cena: ["Abaixo de {N} é hora de comprar. {N} ainda está bom."], pergunta: "Escreva REPOR ou OK em cada linha." },
        { id: "14b6", forma: "situacao", roteiro: "e14-sit-comissao" }
      ],
      totaisT: [
        { id: "14c1", tipo: "totaisT", forma: "fazer", cfg: {}, cena: ["Você está dentro da tabela, e ainda vão entrar linhas."], pergunta: "Ligue um total que não atrapalhe." },
        { id: "14c2", tipo: "totaisT", forma: "escolha", cfg: {}, cena: ["O total está ligado. Tab na última célula abre uma linha, e você escreve Moto, {V}."], pergunta: "Quanto mostra o total?" },
        { id: "14c3", tipo: "totaisT", forma: "fazer", cfg: { media: 1 }, cena: ["Agora a pergunta é a média de KM."], pergunta: "Ligue a linha e mostre a média." },
        { id: "14c4", tipo: "totaisT", forma: "escolha", cfg: { filtro: 1 }, cena: ["O total soma o KM. Você filtra só {X}."], pergunta: "Quanto mostra o total?", dica: "A linha de totais só conta o que está à vista." },
        { id: "14c5", tipo: "totaisT", forma: "fazer", cfg: { dois: 1 }, cena: ["A linha de totais já está ligada."], pergunta: "Mostre quantos carros são e o maior KM." }
      ],
      botoesT: [
        { id: "14d1", tipo: "botoesT", forma: "fazer", cfg: {}, cena: ["O colega não sabe usar a setinha do filtro."], pergunta: "Crie botões por SITUAÇÃO e mostre só {X}." },
        { id: "14d2", tipo: "botoesT", forma: "escolha", cfg: { quantos: 1 }, cena: ["Você cria uma segmentação por SITUAÇÃO."], pergunta: "Quantos botões aparecem?", dica: "Um botão para cada valor diferente da coluna." },
        { id: "14d3", tipo: "botoesT", forma: "fazer", cfg: { dois: 1 }, cena: ["Os botões já existem."], pergunta: "Mostre {X} e {Y} ao mesmo tempo." },
        { id: "14d4", tipo: "botoesT", forma: "escolha", cfg: {}, cena: ["Só uma situação está à vista. Você clica no funil com X."], pergunta: "O que acontece?" }
      ],
      nomeSel: [
        { id: "14e1", tipo: "nomeSel", forma: "fazer", cfg: {}, cena: ["Os rótulos e os valores estão selecionados."], pergunta: "Crie os nomes. Depois calcule QTD vezes {A}, mais {B}." },
        { id: "14e2", tipo: "nomeSel", forma: "escolha", cfg: {}, cena: ["{A} e {B} já são nomes. Em E2 vai entrar =D2*{A}+{B}."], pergunta: "Quanto dá?" },
        { id: "14e3", tipo: "nomeSel", forma: "fazer", cfg: { cima: 1 }, cena: ["A tabela está selecionada. Cada mês deve virar um nome."], pergunta: "Crie os nomes de uma vez." },
        { id: "14e4", tipo: "nomeSel", forma: "escolha", cfg: { erro: 1 }, cena: ["O nome é {A}. Alguém escreveu =D2*{A}S."], pergunta: "O que aparece?", dica: "O Excel conhece {A}. Conhece {A}S?" },
        { id: "14e5", forma: "situacao", roteiro: "e14-sit-tarifa" }
      ],
      nomeGer: [
        { id: "14f1", tipo: "nomeGer", forma: "fazer", cfg: {}, cena: ["{N} ainda aponta para o valor de 2025."], pergunta: "Atualize as contas para 2026, em um lugar só." },
        { id: "14f2", tipo: "nomeGer", forma: "escolha", cfg: {}, cena: ["E2 tem =D2*{N}, e {N} aponta para B2. Você muda o nome para B3."], pergunta: "Quanto E2 mostra?" },
        { id: "14f3", tipo: "nomeGer", forma: "escolha", cfg: { quantas: 1 }, cena: ["E2 e E3 usam {N}. Você muda para onde o nome aponta."], pergunta: "Que contas mudam?" },
        { id: "14f4", tipo: "nomeGer", forma: "fazer", cfg: { erro: 1 }, cena: ["As contas dão erro: {N} aponta para o título, em A1."], pergunta: "Aponte para o valor de 2026." }
      ],
      listaViva: [
        { id: "14g1", tipo: "listaViva", forma: "fazer", cfg: {}, cena: ["A equipe é a tabela Time, e pode crescer. O DONO está selecionado."], pergunta: "Crie o nome {N} e use na lista." },
        { id: "14g2", tipo: "listaViva", forma: "escolha", cfg: {}, cena: ["A lista do DONO usa =NOME, e ele aponta para Time[NOME]. {X} entra na equipe."], pergunta: "O que acontece com {X}?" },
        { id: "14g3", tipo: "listaViva", forma: "fazer", cfg: { so: 1 }, cena: ["O nome {N} já existe e acompanha a equipe."], pergunta: "Ponha na lista do DONO." },
        { id: "14g4", tipo: "listaViva", forma: "escolha", cfg: { fixa: 1 }, cena: ["A lista do DONO aponta para D2:D4, fixo. {X} é escrito em D5."], pergunta: "O que acontece com {X}?", dica: "D5 está dentro de D2:D4?" }
      ],
      listaDep: [
        { id: "14h1", tipo: "listaDep", forma: "fazer", cfg: {}, cena: ["Cada grupo já é um nome. O ITEM está selecionado."], pergunta: "Faça cada linha oferecer só os itens do grupo dela." },
        { id: "14h2", tipo: "listaDep", forma: "escolha", cfg: {}, cena: ["A lista do ITEM usa =INDIRETO(A2). A3 diz {X}, e você abre a lista em B3."], pergunta: "O que ela oferece?" },
        { id: "14h3", tipo: "listaDep", forma: "escolha", cfg: { velho: 1 }, cena: ["O ITEM de A2 é {Y}. Você troca o grupo de A2 para {X}."], pergunta: "O que acontece com o ITEM?", dica: "A validação só confere na hora de digitar." },
        { id: "14h4", tipo: "listaDep", forma: "fazer", cfg: { nomes: 1 }, cena: ["Os dois grupos estão selecionados, e ainda não são nomes."], pergunta: "Crie os nomes e depois a lista do ITEM." }
      ],
      regraPropria: [
        { id: "14i1", tipo: "regraPropria", forma: "fazer", cfg: {}, cena: ["Lista e número não barram repetidos. A coluna está selecionada."], pergunta: "Não deixe nenhum CRACHÁ se repetir." },
        { id: "14i2", tipo: "regraPropria", forma: "escolha", cfg: {}, cena: ["A regra é =CONT.SE($A$2:$A$7;A2)=1. Alguém digita {V} em A5."], pergunta: "O que acontece?", dica: "Procure {V} na coluna A." },
        { id: "14i3", tipo: "regraPropria", forma: "fazer", cfg: { estoque: 1 }, cena: ["Ninguém pode pedir mais do que TEM. O PEDIDO está selecionado."], pergunta: "Escolha a regra." },
        { id: "14i4", tipo: "regraPropria", forma: "escolha", cfg: { novo: 1 }, cena: ["A regra é =CONT.SE($A$2:$A$7;A2)=1. Alguém digita {V} em A5."], pergunta: "O que acontece?", dica: "Procure {V} na coluna A." },
        { id: "14i5", forma: "situacao", roteiro: "e14-sit-clone" }
      ],
      protegeP: [
        { id: "14j1", tipo: "protegeP", forma: "fazer", cfg: {}, cena: ["QTD e PREÇO estão selecionados, e podem mudar. O TOTAL, não."], pergunta: "Tranque a fórmula sem travar a digitação." },
        { id: "14j2", tipo: "protegeP", forma: "escolha", cfg: {}, cena: ["Alguém só clicou em Proteger Planilha. Você digita {V} em B2."], pergunta: "O que acontece?", dica: "Ninguém destrancou nada antes." },
        { id: "14j3", tipo: "protegeP", forma: "escolha", cfg: { livre: 1 }, cena: ["A planilha está protegida, mas a QTD foi destrancada. Você digita {V} em B2."], pergunta: "O que acontece com o TOTAL?" },
        { id: "14j4", tipo: "protegeP", forma: "fazer", cfg: { sel: 1 }, cena: ["O operador digita só a QTD."], pergunta: "Deixe só ela aberta e proteja o resto." },
        { id: "14j5", forma: "situacao", roteiro: "e14-sit-balcao" }
      ],
      protegeA: [
        { id: "14k1", tipo: "protegeA", forma: "fazer", cfg: {}, cena: ["Excluir aba não tem Ctrl + Z."], pergunta: "Não deixe ninguém excluir a aba {X}." },
        { id: "14k2", tipo: "protegeA", forma: "escolha", cfg: {}, cena: ["Só a planilha está protegida. Alguém manda excluir a aba {X}."], pergunta: "O que acontece?", dica: "Proteger Planilha tranca células." },
        { id: "14k3", tipo: "protegeA", forma: "fazer", cfg: { conta: 1 }, cena: ["O problema agora é outro: apagaram a fórmula de B4."], pergunta: "Use a tranca certa." },
        { id: "14k4", tipo: "protegeA", forma: "escolha", cfg: { pasta: 1 }, cena: ["A Pasta de Trabalho está protegida. Alguém manda excluir a aba {X}."], pergunta: "O que acontece?" }
      ]
    },
    fases: [
      { nome: "Cais das Tabelas", parte: "Tabela de verdade", reg: 0, lugar: 3, novos: ["criaT", "colCalc"], bichos: ["repeteco", "trocaletra", "placa"], lutas: [["criaT", "14a5", 0], ["criaT", "14a2", 1], ["colCalc", "14b1", 0], ["colCalc", "14b2", 1], ["criaT", "14a3", 1], ["areaP", "*", 2], ["colCalc", "14b3", 1]], chefe: { nome: "Trocaletra da Coluna", bicho: "trocaletra", rodadas: [["criaT", "14a1"], ["colCalc", "14b4"], ["colCalc", "14b6"]] } },
      { nome: "Porão da Balança", parte: "Tabela de verdade", reg: 0, lugar: 5, novos: ["totaisT", "botoesT"], bichos: ["ogro", "meio", "guarda"], lutas: [["totaisT", "14c1", 0], ["totaisT", "14c2", 1], ["botoesT", "14d1", 0], ["botoesT", "14d2", 1], ["totaisT", "14c4", 1], ["somaSe", "*", 2], ["botoesT", "14d3", 1]], chefe: { nome: "Ogro do Total", bicho: "ogro", rodadas: [["totaisT", "14c3"], ["colCalc", "14b5"], ["totaisT", "14c5"]] } },
      { nome: "Capela dos Nomes", parte: "Nomes", reg: 1, lugar: 6, novos: ["nomeSel", "nomeGer"], bichos: ["fantasma", "torre", "bruxa"], lutas: [["nomeSel", "14e1", 0], ["nomeSel", "14e2", 1], ["nomeGer", "14f1", 0], ["nomeGer", "14f2", 1], ["nomeSel", "14e4", 1], ["procvTrava", "*", 2], ["nomeGer", "14f3", 1]], chefe: { nome: "Torre do Ano Passado", bicho: "torre", rodadas: [["nomeSel", "14e3"], ["nomeGer", "14f4"], ["nomeSel", "14e5"]] } },
      { nome: "Rede do Porto", parte: "Defesas", reg: 2, lugar: 4, novos: ["listaViva", "listaDep"], bichos: ["centolinha", "bruxa", "gosma"], lutas: [["listaViva", "14g3", 0], ["listaViva", "14g2", 1], ["listaDep", "14h1", 0], ["listaDep", "14h2", 1], ["listaViva", "14g4", 1], ["listaVal", "*", 2], ["listaDep", "14h3", 1]], chefe: { nome: "Bruxa das Duas Listas", bicho: "bruxa", rodadas: [["listaViva", "14g1"], ["listaDep", "14h4"], ["listaViva", "*"]] } },
      { nome: "Muralha dos Cadeados", parte: "Defesas", reg: 2, lugar: 9, novos: ["regraPropria", "protegeP", "protegeA"], bichos: ["guarda", "gosma", "senhor"], lutas: [["regraPropria", "14i1", 0], ["regraPropria", "14i2", 1], ["protegeP", "14j1", 0], ["protegeP", "14j2", 1], ["protegeA", "14k1", 0], ["protegeA", "14k2", 1], ["protegeP", "14j3", 1], ["quebraP", "*", 2]], chefe: { nome: "Senhor das Abas", bicho: "senhor", rodadas: [["regraPropria", "14i3"], ["protegeP", "14j4"], ["protegeA", "14k3"], ["protegeP", "14j5"]] } },
      { nome: "O Porto Blindado", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["repeteco", "torre", "guarda", "bruxa"], semNome: true, lutas: [["colCalc", "*", 2], ["nomeSel", "*", 2], ["soColunas", "*", 2], ["regraPropria", "*", 2], ["botoesT", "*", 2]], chefe: { nome: "Senhor do Porto", bicho: "senhor", rodadas: [["criaT", "*"], ["totaisT", "*"], ["nomeGer", "*"], ["listaDep", "*"], ["protegeP", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
