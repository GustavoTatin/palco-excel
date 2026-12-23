/* Bloco 11 · E11 Buscas e validação. A tabela de consulta fica à direita (E:F) ou embaixo, sempre à vista. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, em, poe, nu, ALCA, folha, marca, registra, escreve, quanto } = CA1.KIT;
  const ids = (c, a, b) => { const L = []; for (let i = a; i <= b; i++) L.push(c + i); return L; }, SEIS = { cols: 6 };
  const variados = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return mistura(r, [...S]); };
  /* pedidos em B e C, tabela em E e F */
  const duas = (r, cab, L, cab2, T, cur) => { const def = folha(r, cab, L, cur || "C3"), A = def.abas[0]; ["E", "F"].forEach((c, j) => { A.cel[c + 2] = cab2[j]; A.tom[c + 2] = "cab"; T.forEach((q, i) => { A.cel[c + (3 + i)] = q[j]; A.tom[c + (3 + i)] = "cheia"; }); }); return marca(def, ids("C", 3, 2 + L.length)); };
  const V = (o, t, n, m) => "=PROCV(" + o + ";" + t + ";" + n + ";" + (m || "FALSO") + ")", X = (o, a, b, q) => "=PROCX(" + o + ";" + a + ";" + b + (q === undefined ? "" : ";" + q) + ")";
  const pecas = (r, n) => { const N = nomes(r, n, FEIRA), L = um(r, ["P", "K", "M"]), C = variados(r, n, 10, 99); return N.map((g, i) => [L + C[i], g]); }, LISTA = (f, n) => ({ valida: { tipo: "lista", fonte: "=" + f }, nome: n || "Lista, fonte " + f }), ENTRE = (tipo, a, b, nome) => ({ valida: { tipo, op: "entre", f1: a, f2: b }, nome }), DA = (t) => ({ escolhe: t, nome: "Alt + ↓, " + t });
  const SETOR = ["Forja", "Cozinha", "Estábulo", "Arsenal", "Torre"], CID = ["Suzano", "Mogi", "Poá", "Arujá", "Santos"];

  registra({
    procv(r, f) {
      const T = pecas(r, 4), k = ent(r, 1, 3), [cod, nome] = T[k];
      if (f.tres) { const P3 = T.map((q) => [q[0], q[1], ent(r, 3, 60)]), def = folha(r, ["CÓDIGO"], [[cod]], "B6"), A = def.abas[0]; ["D", "E", "F"].forEach((c, j) => { A.cel[c + 2] = ["CÓDIGO", "PEÇA", "PREÇO"][j]; A.tom[c + 2] = "cab"; P3.forEach((q, i) => { A.cel[c + (3 + i)] = q[j]; A.tom[c + (3 + i)] = "cheia"; }); }); A.cel.B5 = "PREÇO"; A.tom.B5 = "cab"; marca(def, ["B6"]); return escreve(r, def, V("B3", "D3:F6", 3), [V("B3", "D3:F6", 2), V("D3:F6", "B3", 3), V("B3", "F3:F6", 1)], { x: { cols: 6, troca: { C: cod } } }); }
      const def = duas(r, ["CÓDIGO", "PEÇA"], [[f.falta ? "Z9" : cod, ""]], ["CÓDIGO", "PEÇA"], T);
      if (f.forma === "escolha") return quanto(r, def, V("B3", "E3:F6", 2), f.falta ? ["0", T[3][1]] : [T[0][1], cod], { cols: 6, troca: { C: cod } });
      return escreve(r, def, V("B3", "E3:F6", 2), [V("B3", "E3:F6", 1), V("E3:F6", "B3", 2), V("B3", "F3:F6", 2)], { x: { cols: 6, troca: { C: cod } } });
    },
    procvTrava(r, f) {
      const T = pecas(r, 4).map((q) => [q[0], ent(r, 3, 60)]), P = [T[2][0], T[3][0], T[0][0]];
      if (f.aba) { const def = folha(r, ["CÓDIGO", "PREÇO"], P.map((c) => [c, ""]), "C3"), B = folha(r, ["CÓDIGO", "PREÇO"], T, "B2").abas[0]; marca(def, ids("C", 3, 5)); B.nome = "TABELA"; def.abas[0].nome = "PEDIDO"; def.abas.push(B); return escreve(r, def, V("B3", "TABELA!$B$3:$C$6", 2), [V("B3", "TABELA!B3:C6", 2), V("B3", "$B$3:$C$6", 2)], { alca: 1 }); }
      const def = duas(r, ["CÓDIGO", "PREÇO"], P.map((c) => [c, ""]), ["CÓDIGO", "PREÇO"], T);
      if (f.forma === "escolha") return veja(def, [poe(V("B3", "E3:F6", 2)), ALCA], mistura(r, [String(T[0][1]), "#N/D", "0"]), "#N/D", { cols: 6, fica: ["C5", "#N/D"], troca: { C: P[2] } });
      return escreve(r, def, V("B3", "$E$3:$F$6", 2), [V("B3", "E3:F6", 2), V("$B$3", "$E$3:$F$6", 2)], { alca: 1, x: SEIS });
    },
    faixas(r, f) {
      const nota = [[0, "D"], [5, "C"], [7, "B"], [9, "A"]], kg = [[0, 10], [1, 18], [5, 30], [10, 55]], t = "$E$3:$F$6";
      if (f.forma === "escolha") { const v = f.borda ? um(r, [1, 5, 10]) : um(r, [ent(r, 2, 4) + .5, ent(r, 6, 9) + .5, .5, 12.5]), def = duas(r, ["QUILOS", "FRETE"], [[v, ""]], ["DE", "FRETE"], kg); return f.exato ? quanto(r, def, V("B3", "E3:F6", 2), ["0", "30"], { cols: 6, troca: { V: nu(v) } }) : quanto(r, def, V("B3", "E3:F6", 2, "VERDADEIRO"), kg.map((q) => q[1]).filter((x) => x !== kg.filter((q) => q[0] <= v).pop()[1]).sort((a, b) => Math.abs(a - 20) - Math.abs(b - 20)), { cols: 6, troca: { V: nu(v) } }); }
      const N = mistura(r, [um(r, [5, 7, 9]), ent(r, 1, 4) + .5, ent(r, 7, 8) + .5, 10]); return escreve(r, duas(r, ["NOTA", "CONCEITO"], N.map((v) => [v, ""]), ["DE", "CONC."], nota), V("B3", t, 2, "VERDADEIRO"), [V("B3", t, 2), V("B3", "E3:F6", 2, "VERDADEIRO")], { alca: 1, x: SEIS });
    },
    procH(r, f) {
      const T = ["P", "M", "G", "GG"], V0 = variados(r, 4, 20, 80), n = f.varios ? 3 : 1, Q = mistura(r, T).slice(0, n), H = (o, t, l, z) => "=" + (z || "PROCH") + "(" + o + ";" + t + ";" + l + ";FALSO)"; const def = folha(r, ["TAM."].concat(T), [["PREÇO"].concat(V0)], "C6"), A = def.abas[0]; A.cel.B5 = "PEDIDO"; A.cel.C5 = "PREÇO"; A.tom.B5 = A.tom.C5 = "cab"; Q.forEach((q, i) => { A.cel["B" + (6 + i)] = q; A.tom["B" + (6 + i)] = "cheia"; }); marca(def, ids("C", 6, 5 + n));
      if (f.forma === "escolha") return f.fora ? quanto(r, def, H("B6", "C2:F3", 3), ["#N/D", String(V0[T.indexOf(Q[0])])], { cols: 6 }) : quanto(r, def, H("B6", "C2:F3", 2), [V0[(T.indexOf(Q[0]) + 1) % 4], V0[(T.indexOf(Q[0]) + 2) % 4]], { cols: 6, troca: { T: Q[0] } });
      return f.varios ? escreve(r, def, H("B6", "$C$2:$F$3", 2), [H("B6", "C2:F3", 2), H("B6", "$C$2:$F$3", 2, "PROCV")], { alca: 1, x: SEIS }) : escreve(r, def, H("B6", "C2:F3", 2), [H("B6", "C2:F3", 2, "PROCV"), H("B6", "C2:F3", 1), H("C2:F3", "B6", 2)], { x: Object.assign({ troca: { T: Q[0] } }, SEIS) });
    },
    procx(r, f) {
      const T = pecas(r, 4).map((q) => [q[1], q[0]]), P = mistura(r, T).slice(0, f.varios ? 3 : 1), def = duas(r, ["CÓDIGO", "PEÇA"], P.map((q) => [q[1], ""]), ["PEÇA", "CÓDIGO"], T);
      if (f.forma === "escolha") return f.v ? quanto(r, def, V("B3", "E3:F6", 1), [P[0][0], "#REF!"], SEIS) : quanto(r, def, X("B3", "F3:F6", "E3:E6"), [T.find((q) => q !== P[0])[0], P[0][1]], SEIS);
      return f.varios ? escreve(r, def, X("B3", "$F$3:$F$6", "$E$3:$E$6"), [X("B3", "$E$3:$E$6", "$F$3:$F$6"), X("B3", "F3:F6", "E3:E6")], { alca: 1, x: SEIS }) : escreve(r, def, X("B3", "F3:F6", "E3:E6"), [X("B3", "E3:E6", "F3:F6"), V("B3", "E3:F6", 1), X("F3:F6", "B3", "E3:E6")], { x: SEIS });
    },
    naoAchou(r, f) {
      const a = "$E$3:$E$6", b = "$F$3:$F$6", T = nomes(r, 5, GENTE).map((g) => [g, ent(r, 101, 399)]), fora = T.pop()[0], P = mistura(r, [fora, T[0][0], T[2][0]]);
      if (f.preco) { const Q = pecas(r, 4).map((q) => [q[0], ent(r, 3, 60)]); return escreve(r, duas(r, ["CÓDIGO", "PREÇO"], mistura(r, [Q[1][0], "Z9", Q[3][0]]).map((c) => [c, ""]), ["CÓDIGO", "PREÇO"], Q), X("B3", a, b, 0), [X("B3", a, b, '"-"'), X("B3", a, b)], { alca: 1, x: SEIS }); }
      if (f.forma === "escolha") { const def = duas(r, ["NOME", "RAMAL"], [[f.acha ? T[1][0] : fora, ""]], ["NOME", "RAMAL"], T); return quanto(r, def, X("B3", "E3:E6", "F3:F6", f.sem ? undefined : '"sem ramal"'), f.sem ? ["0", String(T[3][1])] : f.acha ? [T[2][1], T[0][1]] : ["#N/D", String(T[3][1])], { cols: 6, troca: { X: f.acha ? T[1][0] : fora } }); }
      return escreve(r, duas(r, ["NOME", "RAMAL"], P.map((g) => [g, ""]), ["NOME", "RAMAL"], T), X("B3", a, b, '"sem ramal"'), [X("B3", a, b), X("B3", b, a, '"sem ramal"')], { alca: 1, x: SEIS });
    },
    variasCol(r, f) {
      const G = nomes(r, 3, GENTE), N = variados(r, 3, 4, 10), C = variados(r, 3, 10, 60), k = ent(r, 1, 2), def = folha(r, ["CRACHÁ", "NOME", "NOTA"], [[C[k], "", ""]], "C3"), A = def.abas[0]; ["CRACHÁ", "NOME", "NOTA"].forEach((t, j) => { const c = "BCD"[j]; A.cel[c + 5] = t; A.tom[c + 5] = "cab"; G.forEach((g, i) => { A.cel[c + (6 + i)] = [C[i], g, N[i]][j]; A.tom[c + (6 + i)] = "cheia"; }); }); marca(def, ["C3", "D3"]);
      const certa = X("B3", "B6:B8", "C6:D8"); if (f.cheio) { A.cel.D3 = "?"; return quanto(r, def, certa, [G[k], "#N/D"]); }
      if (f.forma === "escolha") return f.so ? quanto(r, def, X("B3", "B6:B8", "C6:C8"), [N[k], G[k]], { em: "D3" }) : quanto(r, def, certa, [N[(k + 1) % 3], N[0]], { em: "D3" });
      return escreve(r, def, certa, [X("B3", "B6:B8", "C6:C8"), X("B3", "B6:B8", "B6:D8"), X("B3", "C6:D8", "B6:B8")], { x: { troca: { C: C[k] } } });
    },
    listaVal(r, f) {
      const S = nomes(r, 3, SETOR), G = nomes(r, 3, GENTE), def = duas(r, ["NOME", "SETOR"], G.map((g) => [g, ""]), ["SETORES", ""], S.map((s) => [s, ""])), A = def.abas[0]; ids("F", 2, 5).forEach((k) => { delete A.cel[k]; delete A.tom[k]; });
      if (f.forma === "escolha" || f.usa) { A.valids = [{ em: "C3:C5", tipo: "lista", fonte: "=E3:E5" }]; if (f.usa) { const o = S[1]; return pede(def, [DA(o)], { baralho: mistura(r, [DA(o), DA(S[0]), poe(o.slice(0, 3)), poe(o + " 1")]), troca: { X: G[0], S: o } }); } const t = S[0].slice(0, 4), R = "O Excel recusa"; return veja(def, [DA(S[0])], mistura(r, [R, "Entra " + t, "Vira " + S[0]]), R, { recusa: poe(t), troca: { T: t } }); }
      def.selecao = "C3:C5"; const L = LISTA("E3:E5"); return pede(def, [L], { baralho: mistura(r, [L, LISTA("B3:B5"), ENTRE("inteiro", 1, 3, "Número inteiro, 1 a 3"), { fmt: { fundo: "amarelo" }, nome: "Pintar de amarelo" }]) });
    },
    soValido(r, f) {
      const G = nomes(r, 3, GENTE);
      if (f.data) { const def = folha(r, ["VISITA", "DIA"], G.map((g) => [g, ""]), "C3", { selecao: "C3:C5" }), D = (a, b, n) => ENTRE("data", a, b, n), L = D("01/01/2027", "31/12/2027", "Data, só em 2027"); marca(def, ids("C", 3, 5)); return pede(def, [L], { baralho: mistura(r, [L, D("01/01/2026", "31/12/2027", "Data, de 2026 a 2027"), { nf: "yyyy", nome: "Formato só do ano" }, ENTRE("inteiro", 2027, 2027, "Número inteiro, 2027")]) }); }
      if (f.turma) { const n = um(r, [25, 30, 40]), def = folha(r, ["TURMA", "ALUNOS"], ["A", "B", "C"].map((g) => [g, ""]), "C3", { selecao: "C3:C5" }), L = ENTRE("inteiro", 1, n, "Número inteiro, 1 a " + n); marca(def, ids("C", 3, 5)); return pede(def, [L], { baralho: mistura(r, [L, ENTRE("decimal", 1, n, "Decimal, 1 a " + n), ENTRE("inteiro", 0, n, "Número inteiro, 0 a " + n), { nf: "0", nome: "Formato sem casas" }]), troca: { N: n } }); }
      const def = folha(r, ["ALUNO", "NOTA"], G.map((g) => [g, ""]), "C3"), A = def.abas[0], M = "A nota vai de 0 a 10.", regra = ENTRE("decimal", 0, 10, "Decimal, 0 a 10"); marca(def, ids("C", 3, 5));
      if (f.velho) { const v = um(r, [70, 85, 700]); A.cel.C4 = v; def.selecao = "C3:C5"; return veja(def, [regra], mistura(r, ["Continua " + v, "Some da célula", "Vira 10"]), "Continua " + v, { fica: ["C4", v], troca: { V: v, X: G[1] } }); }
      if (f.forma === "escolha") { const v = um(r, [70, 85, 700, 11]); A.valids = [{ em: "C3:C5", tipo: "decimal", op: "entre", f1: 0, f2: 10, msg: M }]; const R = "O Excel recusa"; return veja(def, [poe(7)], mistura(r, [R, "Entra " + v, "Entra 10"]), R, { recusa: poe(v), troca: { V: v } }); }
      def.selecao = "C3:C5"; return pede(def, [regra], { baralho: mistura(r, [regra, ENTRE("inteiro", 0, 10, "Número inteiro, 0 a 10"), ENTRE("decimal", 0, 100, "Decimal, 0 a 100"), { nf: "0.0", nome: "Formato com uma casa" }]) });
    },
    consulta(r, f) {
      const C = nomes(r, 4, CID).map((c) => [c, ent(r, 8, 60)]), def = duas(r, ["CIDADE", "FRETE"], [["", ""]], ["CIDADE", "FRETE"], C), A = def.abas[0], L = LISTA("E3:E6"), F = X("B3", "E3:E6", "F3:F6", '""'); def.cursor = "B3"; A.tom.B3 = "destino";
      if (f.forma === "escolha") { A.valids = [{ em: "B3", tipo: "lista", fonte: "=E3:E6" }]; const k = ent(r, 1, 3); if (f.vazio) { def.cursor = "C3"; return quanto(r, def, F, ["#N/D", "0"], SEIS); } A.cel.C3 = '=XLOOKUP(B3,E3:E6,F3:F6,"")'; return quanto(r, def, DA(C[k][0]), [C[0][1], C[(k + 1) % 4][1]], { cols: 6, em: "C3", troca: { X: C[k][0] } }); }
      const p = poe(F, "C3"); return pede(def, [L, p], { cols: 6, baralho: mistura(r, [L, LISTA("F3:F6"), p, poe(X("B3", "F3:F6", "E3:E6", '""'), "C3")]) });
    }
  });

  CA1.BLOCOS.push({
    id: "E11", encontro: 11, nome: "Achar na tabela", titulo: "Biblioteca das Buscas",
    comandos: {
      procv: { nome: "Achar pelo código: PROCV", licao: "e11-procv", teclas: "=PROCV(B3;E3:F6;2;FALSO)", golpe: ["Busca", "raio", "PROCV"], bicho: "trocaletra", vilao: "Trocaletra dos Códigos", outros: [["placa", "Placa Sem Nome"]],
        faz: "Procura o código na tabela e traz o que está ao lado dele.", onde: "Nome da peça, preço do produto, ramal do crachá.", dica: "O que procurar, a tabela, o número da coluna, FALSO.", porque: "PROCV procura na primeira coluna da tabela e anda até a coluna pedida. FALSO é busca exata. Se não achar, dá #N/D." },
      procvTrava: { nome: "PROCV que desce sem quebrar", licao: "e11-procv-trava", teclas: "=PROCV(B3;$E$3:$F$6;2;FALSO)", golpe: ["Âncora", "corte", "$ na tabela"], bicho: "torre", vilao: "Torrinha do #N/D", outros: [["repeteco", "Repeteco dos Pedidos"]],
        faz: "Mantém a tabela parada enquanto a fórmula desce.", onde: "Lista de pedidos inteira de uma vez.", dica: "Ao descer, o código anda e a tabela fica.", porque: "Sem $, a tabela desce junto e perde as primeiras linhas. Trave a tabela e deixe o código solto." },
      faixas: { nome: "Achar a faixa: PROCV com VERDADEIRO", licao: "e11-faixas", teclas: "=PROCV(B3;$E$3:$F$6;2;VERDADEIRO)", golpe: ["Degraus", "chuva", "VERDADEIRO"], bicho: "guarda", vilao: "Guarda das Faixas", outros: [["ogro", "Ogro do Frete"]],
        faz: "Acha em que faixa o número cai.", onde: "Frete por peso, conceito por nota, imposto por salário.", dica: "O número não está escrito na tabela. Precisa da faixa, e não do valor exato.", porque: "VERDADEIRO para no maior começo de faixa que não passa do valor. A tabela precisa estar em ordem crescente." },
      procH: { nome: "Tabela deitada: PROCH", licao: "e11-proch", teclas: "=PROCH(B6;C2:F3;2;FALSO)", golpe: ["Mergulho", "corte", "PROCH"], bicho: "centolinha", vilao: "Centolinha Deitada", outros: [["meio", "Meio-a-Meio da Linha"]],
        faz: "Procura na primeira linha e desce até a resposta.", onde: "Preço por tamanho e meta por mês.", dica: "Os nomes estão em uma linha ou em uma coluna?", porque: "PROCV olha para o lado, e PROCH olha para baixo. O número é o da linha. Linha que não existe dá #REF!." },
      procx: { nome: "Buscar para qualquer lado: PROCX", licao: "e11-procx", teclas: "=PROCX(B3;F3:F6;E3:E6)", golpe: ["Farol", "raio", "PROCX"], bicho: "bruxa", vilao: "Bruxa do Lado Errado", outros: [["fantasma", "Fantasma da Esquerda"]],
        faz: "Busca mesmo quando a resposta está à esquerda.", onde: "Achar o nome pelo e-mail ou pela matrícula.", dica: "O que procurar, onde procurar, o que devolver.", porque: "PROCX recebe as duas colunas separadas, então a ordem delas não importa. E já é exato." },
      naoAchou: { nome: "Responder quando não acha", licao: "e11-nao-achou", teclas: "=PROCX(...;\"sem ramal\")", golpe: ["Resposta pronta", "corte", "4º pedaço"], bicho: "fantasma", vilao: "Fantasma do #N/D", outros: [["oca", "Boca Oca do Cadastro"]],
        faz: "Mostra uma frase no lugar do #N/D.", onde: "Consulta que o cliente vê.", dica: "O PROCX aceita um quarto pedaço, no fim: o que dizer quando não achar.", porque: "O 4º pedaço só aparece quando a busca falha. Se a coluna vai ser somada, use 0." },
      variasCol: { nome: "Uma busca, várias colunas", licao: "e11-procx-varias", teclas: "=PROCX(B3;B6:B8;C6:D8)", golpe: ["Leque", "chuva", "PROCX largo"], bicho: "gosma", vilao: "Gosma da Ficha", outros: [["centolinha", "Centolinha da Ficha"]],
        faz: "Preenche a ficha inteira com uma fórmula só.", onde: "Ficha de aluno e cadastro de cliente.", dica: "Quantas colunas você quer de volta? Todas elas entram no último pedaço.", porque: "Devolver duas colunas enche duas células para a direita. Elas precisam estar vazias." },
      listaVal: { nome: "Lista para escolher", licao: "e11-lista", teclas: "Validação de Dados, Lista", golpe: ["Cardápio", "raio", "Lista"], bicho: "placa", vilao: "Placa Mal Escrita", outros: [["trocaletra", "Trocaletra dos Setores"]],
        faz: "A célula só aceita o que está na lista.", onde: "Setor, tamanho e situação do pedido.", dica: "A fonte é onde estão as opções certas. Alt + ↓ abre a lista.", porque: "Com a lista, todos escrevem do mesmo jeito. O que não está na fonte é recusado." },
      soValido: { nome: "Só número ou data que pode", licao: "e11-limites", teclas: "Validação de Dados, entre", golpe: ["Fiscal", "corte", "Validação"], bicho: "guarda", vilao: "Guarda do Setecentos", outros: [["gosma", "Gosma da Nota Errada"]],
        faz: "Recusa número ou data fora do limite na hora de digitar.", onde: "Nota de 0 a 10 e data de visita.", dica: "Aceita pedaço de número? Se aceita, é Decimal. Se não, é Número inteiro.", porque: "Formato só muda a aparência. Validação recusa na digitação, mas não apaga o que já estava errado." },
      consulta: { nome: "Escolher e ver o resultado", licao: "e11-consulta", teclas: "Lista + PROCX", golpe: ["Balcão", "chuva", "Lista + PROCX"], bicho: "ogro", vilao: "Ogro do Balcão", outros: [["senta", "Senta-em-Cima da Fila"]],
        faz: "Escolhe na lista e a resposta aparece.", onde: "Balcão de atendimento e consulta de preço.", dica: "A lista e a busca olham para a mesma coluna.", porque: "Lista na entrada e PROCX na resposta. O \"\" no fim deixa em branco enquanto ninguém escolhe." }
    },
    situacoes: {
      procv: [
        { id: "11a1", tipo: "procv", forma: "fazer", cfg: {}, cena: ["O pedido só traz o código {C}. A tabela está ao lado."], pergunta: "Traga o nome da PEÇA." },
        { id: "11a2", tipo: "procv", forma: "escolha", cfg: {}, cena: ["Em C3 vai entrar =PROCV(B3;E3:F6;2;FALSO)."], pergunta: "O que aparece?" },
        { id: "11a3", tipo: "procv", forma: "fazer", cfg: { tres: 1 }, cena: ["Agora a tabela tem três colunas."], pergunta: "Traga o PREÇO do código {C}.", dica: "Conte as colunas da tabela, a partir da primeira dela." },
        { id: "11a4", tipo: "procv", forma: "escolha", cfg: { falta: 1 }, cena: ["O código Z9 não existe na tabela. Vai entrar =PROCV(B3;E3:F6;2;FALSO)."], pergunta: "O que aparece?", dica: "FALSO pede busca exata. O que o Excel diz quando não acha?" }
      ],
      procvTrava: [
        { id: "11b1", tipo: "procvTrava", forma: "fazer", cfg: {}, cena: ["São três pedidos e uma tabela só."], pergunta: "Traga o PREÇO de todos." },
        { id: "11b2", tipo: "procvTrava", forma: "escolha", cfg: {}, cena: ["Alguém desceu =PROCV(B3;E3:F6;2;FALSO). {C} está na primeira linha da tabela."], pergunta: "O que aparece em C5?", dica: "Em C5 a tabela já virou E5:F8. {C} ainda está nela?" },
        { id: "11b3", tipo: "procvTrava", forma: "fazer", cfg: { aba: 1 }, cena: ["Os preços estão em outra aba: TABELA, de B3 até C6."], pergunta: "Traga o PREÇO de todos." },
        { id: "11b4", forma: "situacao", roteiro: "e11-sit-orcamento" }
      ],
      faixas: [
        { id: "11c1", tipo: "faixas", forma: "fazer", cfg: {}, cena: ["A tabela diz a partir de que nota vale cada conceito."], pergunta: "Dê o CONCEITO de cada nota." },
        { id: "11c2", tipo: "faixas", forma: "escolha", cfg: {}, cena: ["São {V} quilos. Vai entrar =PROCV(B3;E3:F6;2;VERDADEIRO)."], pergunta: "Quanto é o frete?", dica: "Desça a coluna DE até o último número que não passa do peso." },
        { id: "11c3", tipo: "faixas", forma: "escolha", cfg: { exato: 1 }, cena: ["São {V} quilos. Alguém usou FALSO: =PROCV(B3;E3:F6;2;FALSO)."], pergunta: "O que aparece?", dica: "FALSO procura {V} escrito na tabela. Ele está lá?" },
        { id: "11c4", tipo: "faixas", forma: "escolha", cfg: { borda: 1 }, cena: ["São {V} quilos em ponto. Vai entrar =PROCV(B3;E3:F6;2;VERDADEIRO)."], pergunta: "Quanto é o frete?", dica: "O começo da faixa já faz parte dela." },
        { id: "11c5", forma: "situacao", roteiro: "e11-sit-imposto" }
      ],
      procH: [
        { id: "11d1", tipo: "procH", forma: "fazer", cfg: {}, cena: ["Os tamanhos estão em uma linha, e os preços logo embaixo."], pergunta: "Traga o preço do tamanho {T}." },
        { id: "11d2", tipo: "procH", forma: "escolha", cfg: {}, cena: ["Em C6 vai entrar =PROCH(B6;C2:F3;2;FALSO)."], pergunta: "Quanto dá?" },
        { id: "11d3", tipo: "procH", forma: "fazer", cfg: { varios: 1 }, cena: ["Agora são três pedidos."], pergunta: "Traga o preço de todos.", dica: "Tabela deitada pede PROCH. E ela não pode descer junto." },
        { id: "11d4", tipo: "procH", forma: "escolha", cfg: { fora: 1 }, cena: ["A tabela C2:F3 tem duas linhas. Vai entrar =PROCH(B6;C2:F3;3;FALSO)."], pergunta: "O que aparece?", dica: "Você pediu a linha 3 de uma tabela de duas linhas." }
      ],
      procx: [
        { id: "11e1", tipo: "procx", forma: "fazer", cfg: {}, cena: ["Na tabela, a PEÇA está à esquerda do CÓDIGO."], pergunta: "Traga o nome da PEÇA." },
        { id: "11e2", tipo: "procx", forma: "escolha", cfg: { v: 1 }, cena: ["O CÓDIGO está na segunda coluna. Vai entrar =PROCV(B3;E3:F6;1;FALSO)."], pergunta: "O que aparece?", dica: "PROCV só procura na primeira coluna da tabela. O código está nela?" },
        { id: "11e3", tipo: "procx", forma: "fazer", cfg: { varios: 1 }, cena: ["São três códigos, e a PEÇA está à esquerda."], pergunta: "Traga a PEÇA de todos.", dica: "Procure nos códigos, devolva as peças, e trave as duas colunas." },
        { id: "11e4", tipo: "procx", forma: "escolha", cfg: {}, cena: ["Em C3 vai entrar =PROCX(B3;F3:F6;E3:E6)."], pergunta: "O que aparece?" }
      ],
      naoAchou: [
        { id: "11f1", tipo: "naoAchou", forma: "fazer", cfg: {}, cena: ["Um deles ainda não tem ramal."], pergunta: "Traga o RAMAL, ou escreva sem ramal." },
        { id: "11f2", tipo: "naoAchou", forma: "escolha", cfg: { sem: 1 }, cena: ["{X} não está na tabela. Vai entrar =PROCX(B3;E3:E6;F3:F6)."], pergunta: "O que aparece?", dica: "Ninguém disse o que responder quando não achar." },
        { id: "11f3", tipo: "naoAchou", forma: "fazer", cfg: { preco: 1 }, cena: ["Um código não existe, e a coluna PREÇO vai ser somada."], pergunta: "Traga o PREÇO, ou um valor que não atrapalhe a soma." },
        { id: "11f4", tipo: "naoAchou", forma: "escolha", cfg: { acha: 1 }, cena: ["{X} está na tabela. Vai entrar =PROCX(B3;E3:E6;F3:F6;\"sem ramal\")."], pergunta: "O que aparece?", dica: "O quarto pedaço só é usado quando a busca falha." },
        { id: "11f5", forma: "situacao", roteiro: "e11-sit-esquerda" }
      ],
      variasCol: [
        { id: "11g1", tipo: "variasCol", forma: "fazer", cfg: {}, cena: ["A ficha pede NOME e NOTA do crachá {C}."], pergunta: "Preencha as duas com uma fórmula só, em C3." },
        { id: "11g2", tipo: "variasCol", forma: "escolha", cfg: {}, cena: ["Em C3 vai entrar =PROCX(B3;B6:B8;C6:D8)."], pergunta: "O que aparece em D3?", dica: "O último pedaço tem duas colunas: uma cai em C3 e a outra em D3." },
        { id: "11g3", tipo: "variasCol", forma: "escolha", cfg: { cheio: 1 }, cena: ["Alguém deixou um ? em D3. Em C3 vai entrar =PROCX(B3;B6:B8;C6:D8)."], pergunta: "O que aparece em C3?", dica: "A resposta precisa de duas células vazias." },
        { id: "11g4", tipo: "variasCol", forma: "escolha", cfg: { so: 1 }, cena: ["Em C3 vai entrar =PROCX(B3;B6:B8;C6:C8), só com a coluna do nome."], pergunta: "O que aparece em D3?", dica: "Quantas colunas foram pedidas de volta?" }
      ],
      listaVal: [
        { id: "11h1", tipo: "listaVal", forma: "fazer", cfg: {}, cena: ["Cada um escreve o setor de um jeito. As células do SETOR estão selecionadas."], pergunta: "Faça todos escolherem entre os três setores." },
        { id: "11h2", tipo: "listaVal", forma: "escolha", cfg: {}, cena: ["O SETOR tem lista de validação. Alguém digita {T}."], pergunta: "O que acontece?" },
        { id: "11h3", tipo: "listaVal", forma: "fazer", cfg: { usa: 1 }, cena: ["A lista já existe. {X} trabalha em {S}."], pergunta: "Preencha o SETOR de {X}." }
      ],
      soValido: [
        { id: "11i1", tipo: "soValido", forma: "fazer", cfg: {}, cena: ["A nota vai de 0 a 10 e pode ter meia nota. As células estão selecionadas."], pergunta: "Não deixe entrar outra coisa." },
        { id: "11i2", tipo: "soValido", forma: "escolha", cfg: {}, cena: ["A coluna só aceita de 0 a 10. Alguém digita {V}."], pergunta: "O que acontece?" },
        { id: "11i3", tipo: "soValido", forma: "fazer", cfg: { turma: 1 }, cena: ["Toda turma tem de 1 a {N} alunos, e não existe meio aluno."], pergunta: "Crie a validação certa." },
        { id: "11i4", tipo: "soValido", forma: "escolha", cfg: { velho: 1 }, cena: ["{X} já tem {V} escrito. Agora você cria a validação de 0 a 10."], pergunta: "O que acontece com o {V}?", dica: "A validação olha o que se digita. O {V} já estava lá." },
        { id: "11i5", tipo: "soValido", forma: "fazer", cfg: { data: 1 }, cena: ["As visitas são só em 2027."], pergunta: "Recuse qualquer outra data." },
        { id: "11i6", forma: "situacao", roteiro: "e11-sit-cadastro" }
      ],
      consulta: [
        { id: "11j1", tipo: "consulta", forma: "fazer", cfg: {}, cena: ["Em B3 se escolhe a cidade. Em C3 aparece o frete."], pergunta: "Monte a consulta: primeiro a lista, depois a busca." },
        { id: "11j2", tipo: "consulta", forma: "escolha", cfg: {}, cena: ["B3 tem a lista e C3 tem o PROCX. Você escolhe {X}."], pergunta: "Quanto aparece em C3?" },
        { id: "11j3", tipo: "consulta", forma: "escolha", cfg: { vazio: 1 }, cena: ["Ninguém escolheu ainda. Vai entrar =PROCX(B3;E3:E6;F3:F6;\"\")."], pergunta: "O que aparece?", dica: "B3 está vazia, então a busca falha. O que o quarto pedaço manda mostrar?" },
        { id: "11j4", forma: "situacao", roteiro: "e11-sit-balcao" }
      ]
    },
    fases: [
      { nome: "Corredor dos Códigos", parte: "Achar na tabela", reg: 0, lugar: 6, novos: ["procv", "procvTrava"], bichos: ["trocaletra", "torre", "placa"], lutas: [["procv", "11a1", 0], ["procv", "11a2", 1], ["procvTrava", "11b1", 0], ["procvTrava", "11b2", 1], ["procv", "11a4", 1], ["absoluta", "*", 2], ["procv", "11a3", 1]], chefe: { nome: "Torrinha do #N/D", bicho: "torre", rodadas: [["procvTrava", "11b3"], ["procv", "*"], ["procvTrava", "11b4"]] } },
      { nome: "Escada das Faixas", parte: "Achar na tabela", reg: 1, lugar: 9, novos: ["faixas", "procH"], bichos: ["guarda", "centolinha", "ogro"], lutas: [["faixas", "11c1", 0], ["faixas", "11c2", 1], ["procH", "11d1", 0], ["procH", "11d2", 1], ["faixas", "11c3", 1], ["aninhado", "*", 2], ["procH", "11d4", 1]], chefe: { nome: "Guarda das Faixas", bicho: "guarda", rodadas: [["faixas", "11c4"], ["procH", "11d3"], ["faixas", "11c5"]] } },
      { nome: "Farol da Biblioteca", parte: "Achar em qualquer lado", reg: 1, lugar: 3, novos: ["procx", "naoAchou"], bichos: ["bruxa", "fantasma", "oca"], lutas: [["procx", "11e1", 0], ["procx", "11e2", 1], ["naoAchou", "11f1", 0], ["naoAchou", "11f2", 1], ["procx", "11e4", 1], ["somaSe", "*", 2], ["naoAchou", "11f4", 1]], chefe: { nome: "Bruxa do Lado Errado", bicho: "bruxa", rodadas: [["procx", "11e3"], ["naoAchou", "11f3"], ["naoAchou", "11f5"]] } },
      { nome: "Secretaria do Castelo", parte: "Entrada sem erro", reg: 2, lugar: 1, novos: ["variasCol", "listaVal"], bichos: ["gosma", "placa", "trocaletra"], lutas: [["variasCol", "11g1", 0], ["variasCol", "11g2", 1], ["listaVal", "11h1", 0], ["listaVal", "11h2", 1], ["variasCol", "11g3", 1], ["unico", "*", 2], ["listaVal", "11h3", 1]], chefe: { nome: "Placa Mal Escrita", bicho: "placa", rodadas: [["variasCol", "11g4"], ["listaVal", "*"], ["variasCol", "*"]] } },
      { nome: "Balcão do Reino", parte: "Entrada sem erro", reg: 3, lugar: 5, novos: ["soValido", "consulta"], bichos: ["guarda", "ogro", "gosma"], lutas: [["soValido", "11i1", 0], ["soValido", "11i2", 1], ["consulta", "11j1", 0], ["consulta", "11j2", 1], ["soValido", "11i4", 1], ["fronteira", "*", 2], ["consulta", "11j3", 1]], chefe: { nome: "Ogro do Balcão", bicho: "ogro", rodadas: [["soValido", "11i3"], ["consulta", "11j4"], ["soValido", "11i5"], ["soValido", "11i6"]] } },
      { nome: "O Bibliotecário-Mor", parte: "Tudo junto", reg: 3, lugar: 6, novos: [], bichos: ["bruxa", "torre", "fantasma", "centolinha"], semNome: true, lutas: [["procv", "*", 2], ["faixas", "*", 2], ["desmonta", "*", 2], ["naoAchou", "*", 2], ["soValido", "*", 2]], chefe: { nome: "Bruxa Bibliotecária", bicho: "bruxa", rodadas: [["procvTrava", "*"], ["procH", "*"], ["procx", "*"], ["listaVal", "*"], ["consulta", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
