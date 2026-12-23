/* Bloco 18 · E18 Textos. Cada sorteio garante que a fórmula errada dá outro texto em pelo menos uma linha à vista. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, ALCA, registra, escreve, quanto, calcula, acha } = CA1.KIT;
  const marca = CA1.KIT.marca, ids = (c, n) => Array.from({ length: n }, (_, i) => c + (3 + i)), SOB = ["Lima", "Melo", "Reis", "Cruz", "Dias", "Rocha"], UF = ["SP", "RJ", "MG", "BA"], esp = (n) => " ".repeat(n);
  const folha = (r, cab, L, cur, larg) => { const d = CA1.KIT.folha(r, cab, L, cur); d.abas[0].largas = Object.assign({ A: .3 }, larg || { B: 1.5, C: 1.2 }); return d; };
  const col = (r, cab, L, c, larg) => marca(folha(r, cab, L, c + "3", larg), ids(c, L.length));
  const leva = (r, gera, x) => { const u = acha(gera); return escreve(r, u.def, u.F[0], u.F.slice(1, 3), { alca: 1, x: Object.assign(u.troca ? { troca: u.troca } : {}, x) }); };
  const uma = (r, gera, x) => { const u = acha(gera); return escreve(r, u.def, u.F[0], u.F.slice(1), { x: Object.assign(u.troca ? { troca: u.troca } : {}, x) }); };
  /* "o que aparece?": as erradas são o que as outras fórmulas dariam */
  const qual = (r, gera, x) => { const u = acha(gera), id = u.def.cursor, v = (f) => { const z = calcula(u.def, f, id); return z && z.e || z; }; return quanto(r, u.def, u.F[0], u.F.slice(1).map(v), Object.assign(u.troca ? { troca: u.troca } : {}, x)); };
  Object.assign(CA1.KIT, { folhaL: folha, leva, uma, qualF: qual });
  const sujo = (r, s) => um(r, [esp(ent(r, 1, 3)) + s, s + esp(ent(r, 1, 3)), esp(ent(r, 1, 2)) + s + esp(ent(r, 1, 2)), s.replace(" ", esp(3))]), cheios = (r, n) => { const G = nomes(r, n, GENTE), S = nomes(r, n, SOB); return G.map((g, i) => g + " " + S[i]); }, desiguais = (r) => { const c = nomes(r, 1, GENTE.filter((g) => g.length === 3))[0], l = nomes(r, 2, GENTE.filter((g) => g.length > 3)); return mistura(r, [c].concat(l)); };

  registra({
    arrumar(r, f) {
      if (f.busca) { const G = nomes(r, 3, FEIRA), V = G.map((_, i) => 5 + i * 7 + ent(r, 0, 6)), i = ent(r, 0, 2), def = folha(r, ["ITEM", "R$"], G.map((g, k) => [g, V[k]]), "F3", { B: 1, D: .3 }), A = def.abas[0]; Object.assign(A.cel, { E2: "PEDIDO", F2: "PREÇO", E3: " " + G[i] }); Object.assign(A.tom, { E2: "cab", F2: "cab", E3: "cheia", F3: "destino" }); return escreve(r, def, "=PROCV(ARRUMAR(E3);B3:C5;2;FALSO)", ["=PROCV(E3;B3:C5;2;FALSO)", "=PROCV(E3;ARRUMAR(B3:C5);2;FALSO)", "=ARRUMAR(E3)"], { x: { cols: 6 } }); }
      const n = nomes(r, 1, GENTE)[0], k = ent(r, 1, 3);
      if (f.forma === "escolha") { if (f.igual) return quanto(r, folha(r, ["LISTA", "BUSCA", "IGUAIS?"], [[n, n + esp(k), ""]], "D3"), "=B3=C3", ["VERDADEIRO", "#N/D"], { troca: { N: n } }); return quanto(r, folha(r, ["CLIENTE", "LETRAS"], [[esp(k) + n + esp(1), ""]], "C3"), f.limpo ? "=NÚM.CARACT(ARRUMAR(B3))" : "=NÚM.CARACT(B3)", f.limpo ? [n.length + k + 1, n.length + 1] : [n.length, n.length + k], { troca: { N: n, K: k } }); }
      return leva(r, () => ({ def: col(r, ["CLIENTE", "LIMPO"], cheios(r, 3).map((s) => [sujo(r, s), ""]), "C", { B: 1.8, C: 1.6 }), F: ["=ARRUMAR(B3)", '=SUBSTITUIR(B3;" ";"")', "=PRI.MAIÚSCULA(B3)"] }));
    },
    letras(r, f) {
      const troca = (s) => um(r, [s.toUpperCase(), s.toLowerCase(), s.replace(/./g, (c, i) => i % 2 ? c.toUpperCase() : c.toLowerCase())]), LG = { B: 1.9, C: 1.6 };
      if (f.forma === "escolha") { const g = nomes(r, 1, GENTE)[0], s = nomes(r, 1, SOB)[0], t = (g + " da " + s).toLowerCase(); return f.da ? quanto(r, folha(r, ["NOME", "CERTO"], [[t, ""]], "C3", LG), "=PRI.MAIÚSCULA(B3)", [g + " da " + s, (g + " da " + s).toUpperCase()], { troca: { N: t } }) : quanto(r, folha(r, ["NOME", "CERTO"], [[(g + " " + s).toUpperCase(), ""]], "C3", LG), "=MINÚSCULA(B3)", [g + " " + s, (g + " " + s).toUpperCase()], { troca: { N: (g + " " + s).toUpperCase() } }); }
      const L = () => cheios(r, 3).map((s, i) => [i ? troca(s) : sujo(r, troca(s)), ""]);
      if (f.cracha) return leva(r, () => ({ def: col(r, ["NOME", "CRACHÁ"], L(), "C", LG), F: ["=MAIÚSCULA(ARRUMAR(B3))", "=MAIÚSCULA(B3)", "=PRI.MAIÚSCULA(ARRUMAR(B3))"] }));
      if (f.email) return leva(r, () => ({ def: col(r, ["CHEGOU", "E-MAIL"], nomes(r, 3, GENTE).map((g) => [sujo(r, troca(g + "@LAR.com")).replace(/  +(?=@)/, ""), ""]), "C", LG), F: ["=MINÚSCULA(ARRUMAR(B3))", "=PRI.MAIÚSCULA(ARRUMAR(B3))", "=MINÚSCULA(B3)"] }));
      return leva(r, () => ({ def: col(r, ["NOME", "CERTO"], L(), "C", LG), F: ["=PRI.MAIÚSCULA(ARRUMAR(B3))", "=PRI.MAIÚSCULA(B3)", "=ARRUMAR(B3)"] }));
    },
    trocaTxt(r, f) {
      const d = (n) => String(ent(r, 10 ** (n - 1), 10 ** n - 1)), pl = () => um(r, ["ABC", "FKL", "QWE", "JTR"]) + "-" + d(2) + "-" + d(2), S1 = (a, b, t) => 'SUBSTITUIR(' + (t || "B3") + ';"' + a + '";"' + b + '")';
      if (f.forma === "escolha") { if (f.caixa) { const w = um(r, ["Arara", "Amora", "Ameixa", "Aranha"]); return qual(r, () => ({ def: folha(r, ["PALAVRA", "FICA"], [[w, ""]], "C3"), F: ["=" + S1("a", "o"), "=SUBSTITUIR(MINÚSCULA(B3);\"a\";\"o\")", '=' + S1("a", "")], troca: { W: w } })); } const p = pl(); return qual(r, () => ({ def: folha(r, ["PLACA", "FICA"], [[p, ""]], "C3"), F: ["=" + S1("-", "."), "=" + S1("-", ""), "=B3"], troca: { W: p } })); }
      if (f.cep) return leva(r, () => ({ def: col(r, ["CEP", "LIMPO"], [1, 2, 3].map(() => [d(2) + "." + d(3) + "-" + d(3), ""]), "C"), F: ["=" + S1(".", "", S1("-", "")), "=" + S1("-.", ""), "=" + S1("-", "")] }));
      if (f.fone) return leva(r, () => ({ def: col(r, ["FONE", "SÓ DÍGITOS"], [1, 2, 3].map(() => ["(11) 9" + d(4), ""]), "C"), F: ["=" + S1(" ", "", S1(")", "", S1("(", ""))), "=" + S1(")", "", S1("(", "")), "=" + S1("()", "")] }));
      return leva(r, () => ({ def: col(r, ["PLACA", "LIMPA"], [1, 2, 3].map(() => [pl(), ""]), "C"), F: ["=" + S1("-", ""), "=" + S1("-", " "), "=" + S1("", "-")] }));
    },
    quantasVezes(r, f) {
      const N = "NÚM.CARACT", sem = (c) => N + '(SUBSTITUIR(B3;"' + c + '";""))';
      if (f.forma === "escolha") { const w = um(r, ["banana", "arara", "batata", "jabuticaba", "abacaxi"]); return qual(r, () => ({ def: folha(r, ["PALAVRA", "QUANTOS"], [[w, ""]], "C3"), F: f.sem ? ["=" + sem("a"), "=" + N + "(B3)-" + sem("a"), "=" + N + "(B3)"] : ["=" + N + "(B3)-" + sem("a"), "=" + sem("a"), "=" + N + "(B3)"], troca: { W: w } })); }
      const it = (k) => nomes(r, k, ["pão", "ovo", "café", "sal", "alho", "mel"]), F0 = (c) => "=" + N + "(B3)-" + sem(c), LG = { B: 2.5, C: 1.25 };
      if (f.palavras) return leva(r, () => ({ def: col(r, ["FRASE", "PALAVRAS"], mistura(r, [2, 3, 4]).map((k) => [it(k).join(" "), ""]), "C", LG), F: [F0(" ") + "+1", F0(" "), "=" + sem(" ")] }));
      return leva(r, () => ({ def: col(r, ["LISTA", "VÍRGULAS"], mistura(r, [2, 3, 4]).map((k) => [it(k).join(", "), ""]), "C", LG), F: [F0(","), "=" + sem(","), "=" + N + "(B3)"] }));
    },
    pedacos(r, f) {
      const cod = () => um(r, UF) + "-" + um(r, [2025, 2026, 2027]) + "-" + ent(r, 101, 999);
      if (f.forma === "escolha") { const c = cod(), E = (a, b) => "=EXT.TEXTO(B3;" + a + ";" + b + ")"; return qual(r, () => ({ def: folha(r, ["CÓDIGO", "PEDAÇO"], [[c, ""]], "C3"), F: f.fim ? ["=DIREITA(B3;3)", "=ESQUERDA(B3;3)", "=DIREITA(B3;4)"] : [E(4, 4), E(3, 4), E(4, 2)], troca: { C: c } })); }
      if (f.mes) return leva(r, () => ({ def: col(r, ["LOTE", "MÊS"], [1, 2, 3].map(() => ["L" + String(ent(r, 1, 12)).padStart(2, "0") + um(r, ["A", "B", "C"]) + ent(r, 11, 99), ""]), "C"), F: ["=EXT.TEXTO(B3;2;2)", "=EXT.TEXTO(B3;1;2)", "=ESQUERDA(B3;2)"] }));
      const c = um(r, ["MT", "SX", "KR"]) + um(r, ["-", "/"]) + ent(r, 1001, 9999), def = folha(r, ["PEÇA", "LINHA", "Nº"], [[c, "", ""]], "C3"); marca(def, ["C3", "D3"]); const a = poe("=ESQUERDA(B3;2)", "C3"), b = poe("=DIREITA(B3;4)", "D3"); return pede(def, [a, b], { baralho: mistura(r, [a, b, poe("=ESQUERDA(B3;3)", "C3"), poe("=DIREITA(B3;3)", "D3")]) });
    },
    achaEspaco(r, f) {
      const med = (n) => ent(r, 10 ** (n - 1), 10 ** n - 1) + "x" + ent(r, 10, 99);
      if (f.forma === "escolha") { const n = nomes(r, 1, GENTE)[0], s = nomes(r, 1, SOB)[0], t = n + " " + s, LO = 'LOCALIZAR(" ";B3)'; return f.corta ? qual(r, () => ({ def: folha(r, ["NOME", "LETRAS"], [[t, ""]], "C3"), F: ['=NÚM.CARACT(ESQUERDA(B3;' + LO + "-1))", '=NÚM.CARACT(ESQUERDA(B3;' + LO + "))", "=NÚM.CARACT(B3)"], troca: { N: t } })) : qual(r, () => ({ def: folha(r, ["NOME", "ESPAÇO"], [[t, ""]], "C3"), F: ["=" + LO, "=" + LO + "-1", "=NÚM.CARACT(B3)"], troca: { N: t } })); }
      if (f.larg) return leva(r, () => ({ def: col(r, ["MEDIDA", "LARGURA"], mistura(r, [1, 2, 3]).map((k) => [med(k + 1), ""]), "C"), F: ['=ESQUERDA(B3;LOCALIZAR("x";B3)-1)', "=ESQUERDA(B3;2)", '=ESQUERDA(B3;LOCALIZAR("x";B3))'] }));
      return leva(r, () => ({ def: col(r, ["NOME", "PRIMEIRO"], desiguais(r).map((g, i) => [g + " " + SOB[i], ""]), "C"), F: ['=ESQUERDA(B3;LOCALIZAR(" ";B3)-1)', "=ESQUERDA(B3;3)", '=ESQUERDA(B3;NÚM.CARACT(B3)-LOCALIZAR(" ";B3))'] }));
    },
    restoTxt(r, f) {
      const R = (c) => '=DIREITA(B3;NÚM.CARACT(B3)-LOCALIZAR("' + c + '";B3))';
      if (f.forma === "escolha") { const n = nomes(r, 1, GENTE)[0], s = nomes(r, 1, SOB)[0]; return qual(r, () => ({ def: folha(r, ["NOME", "SOBRAM"], [[n + " " + s, ""]], "C3"), F: ['=NÚM.CARACT(B3)-LOCALIZAR(" ";B3)', '=LOCALIZAR(" ";B3)', "=NÚM.CARACT(B3)"].concat(n.length + 1 === s.length ? [] : []), troca: { N: n + " " + s } })); }
      if (f.alt) return leva(r, () => ({ def: col(r, ["MEDIDA", "ALTURA"], mistura(r, [1, 2, 3]).map((k) => [ent(r, 10, 99) + "x" + ent(r, 10 ** k, 10 ** (k + 1) - 1), ""]), "C"), F: [R("x"), "=DIREITA(B3;2)", '=DIREITA(B3;LOCALIZAR("x";B3))'] }));
      const S = mistura(r, ["Sá", "Lima", um(r, ["Peixoto", "Barbosa", "Ferraz"])]); return leva(r, () => ({ def: col(r, ["NOME", "SOBRENOME"], nomes(r, 3, GENTE).map((g, i) => [g + " " + S[i], ""]), "C"), F: [R(" "), '=DIREITA(B3;LOCALIZAR(" ";B3))', "=DIREITA(B3;4)"] }));
    },
    antesDepois(r, f) {
      const A = (n, s) => "=TEXTO" + n + '(B3;"' + s + '")', LG = { B: 2, C: 1.4 };
      if (f.forma === "escolha") { const m = nomes(r, 1, GENTE)[0].toLowerCase() + "." + nomes(r, 1, SOB)[0].toLowerCase() + "@lar.com"; return qual(r, () => ({ def: folha(r, ["E-MAIL", "PEDAÇO"], [[m, ""]], "C3", LG), F: f.ponto ? [A("DEPOIS", "."), A("DEPOIS", "@"), A("ANTES", ".")] : [A("ANTES", "@"), A("DEPOIS", "@"), A("ANTES", ".")], troca: { M: m } })); }
      if (f.arq) return leva(r, () => ({ def: col(r, ["ARQUIVO", "NOME"], nomes(r, 3, ["notas", "fotos", "mapa", "recibo", "plano"]).map((n) => [n + um(r, [".pdf", ".xlsx", ".png"]), ""]), "C", LG), F: [A("ANTES", "."), A("DEPOIS", "."), "=ESQUERDA(B3;4)"] }));
      return leva(r, () => ({ def: col(r, ["E-MAIL", "EMPRESA"], nomes(r, 3, GENTE).map((g) => [g.toLowerCase() + "@" + um(r, ["lar.com", "forja.br", "vila.com"]), ""]), "C", LG), F: [A("DEPOIS", "@"), A("ANTES", "@"), A("DEPOIS", ".")] }));
    },
    unirTxt(r, f) {
      const G = nomes(r, 3, GENTE), ST = ["RH", "TI", "ADM"], CI = ["Poá", "Mogi", "Itu"], U = (s, v, z) => '=UNIRTEXTO("' + s + '";' + v + ";" + (z || "B3:D3") + ")", LG = { E: 1.9 };
      if (f.forma === "escolha") { const L = [[G[0], "", um(r, CI), ""]]; return qual(r, () => ({ def: folha(r, ["NOME", "SETOR", "CIDADE", "ETIQUETA"], L, "E3", LG), F: f.e ? ['=B3&"-"&C3&"-"&D3', U("-", "VERDADEIRO"), U("", "VERDADEIRO")] : [U("-", "VERDADEIRO"), U("-", "FALSO"), U("", "VERDADEIRO")], troca: { N: G[0] } })); }
      if (f.dois) return leva(r, () => ({ def: col(r, ["NOME", "SOBRENOME", "INTEIRO"], G.map((g, i) => [g, SOB[(i + ent(r, 0, 3)) % 6], ""]), "D", { C: 1.3, D: 1.5 }), F: ['=B3&" "&C3', "=B3&C3", '=B3+" "+C3'] }));
      const o = ent(r, 0, 2); return leva(r, () => ({ def: col(r, ["NOME", "SETOR", "CIDADE", "ETIQUETA"], G.map((g, i) => [g, i === o ? "" : ST[i], um(r, CI), ""]), "E", LG), F: [U("-", "VERDADEIRO"), U("-", "FALSO"), U("", "VERDADEIRO")] }));
    },
    viraNumero(r, f) {
      const V = [ent(r, 40, 90), ent(r, 100, 200), ent(r, 210, 400)];
      if (f.forma === "escolha") { const def = folha(r, ["PESO"], V.slice(0, 2).map((v) => ["'" + v]).concat([[""]]), "B5"); return quanto(r, def, f.valor ? "=VALOR(B3)+VALOR(B4)" : "=SOMA(B3:B4)", f.valor ? [0, V[0] + "" + V[1]] : [V[0] + V[1], "#VALOR!"], { troca: { A: V[0], B: V[1] } }); }
      if (f.kg) return leva(r, () => ({ def: col(r, ["PESO", "TARA", "LÍQUIDO"], mistura(r, V).map((v) => [v + " kg", ent(r, 2, 30), ""]), "D", { B: 1.2 }), F: ['=VALOR(SUBSTITUIR(B3;" kg";""))-C3', "=B3-C3", '=SUBSTITUIR(B3;" kg";"")&-C3'] }));
      if (f.ped) return leva(r, () => ({ def: col(r, ["PEDIDO", "Nº"], mistura(r, V).map((v) => ["PED-" + v, ""]), "C"), F: ['=VALOR(TEXTODEPOIS(B3;"-"))', "=VALOR(B3)", '=TEXTODEPOIS(B3;"-")'] }));
      return leva(r, () => ({ def: col(r, ["TEXTO", "NÚMERO"], mistura(r, V).map((v) => ["'" + v, ""]), "C"), F: ["=VALOR(B3)", "=ARRUMAR(B3)", '=TEXTO(B3;"0")'] }));
    },
    textoFmt(r, f) {
      const T = (a, m) => "TEXTO(" + a + ';"' + m + '")', K = mistura(r, [ent(r, 2, 9), ent(r, 11, 99), ent(r, 101, 999)]);
      if (f.forma === "escolha") { if (f.junta) { const p = ent(r, 11, 98), g = um(r, ["Sul", "Norte", "Leste"]); const d = folha(r, ["LOJA", "META", "FRASE"], [[g, p / 100, ""]], "D3", { D: 2 }); d.abas[0].nf = { C3: "0%" }; return quanto(r, d, '=B3&" fez "&C3', [g + " fez " + p + "%", g + " fez " + p], { troca: { G: g, P: p + "%" } }); } const n = um(r, K); return qual(r, () => ({ def: folha(r, ["PEDIDO", "CÓDIGO"], [[n, ""]], "C3"), F: ["=" + T("B3", "00000"), "=" + T("B3", "0"), '="00000"&B3'], troca: { N: n } })); }
      if (f.frase) return leva(r, () => { const d = col(r, ["LOJA", "META", "FRASE"], nomes(r, 3, ["Sul", "Norte", "Leste", "Oeste"]).map((g) => [g, ent(r, 11, 98) / 100, ""]), "D", { D: 2 }); d.abas[0].nf = { "C3:C5": "0%" }; return { def: d, F: ['=B3&" fez "&' + T("C3", "0%"), '=B3&" fez "&C3', '=B3&" fez "&C3&"%"'] }; });
      if (f.prox) return leva(r, () => ({ def: col(r, ["ÚLTIMO", "PRÓXIMO"], K.map((k) => [String(k).padStart(5, "0"), ""]), "C"), F: ["=" + T("VALOR(B3)+1", "00000"), "=VALOR(B3)+1", '=B3&"+1"'] }));
      return leva(r, () => ({ def: col(r, ["PEDIDO", "ETIQUETA"], K.map((k) => [k, ""]), "C"), F: ['="PED-"&' + T("B3", "00000"), '="PED-"&B3', '="PED-00000"&B3'] }));
    },
    relampago(r, f) {
      const G = nomes(r, 3, GENTE), S = nomes(r, 3, SOB), LG = { B: 1.7, C: 1.6 }, E = "Ctrl+E";
      if (f.forma === "escolha") { const def = folha(r, ["CADASTRO", "NOME"], G.map((g, i) => [S[i] + ", " + g, i ? "" : g + " " + S[0]]), "C3", LG), n = um(r, ["Beto", "Davi", "Lara"]), R = "Continua " + G[1] + " " + S[1]; def.antes = [E]; return veja(def, [poe(S[1] + ", " + n, "B4")], mistura(r, [R, "Muda para " + n + " " + S[1], "Fica vazio"]), R, { fica: ["C4", G[1] + " " + S[1]], troca: { N: S[1] + ", " + n } }); }
      const caso = f.ano ? ["CÓDIGO", "ANO", [1, 2, 3].map(() => um(r, UF) + "-" + um(r, [2025, 2026, 2027]) + "-" + ent(r, 11, 99)), (s) => +s.split("-")[1], "ANO"] : f.ini ? ["NOME", "INICIAIS", G.map((g, i) => g + " " + S[i]), (s) => s.split(" ").map((p) => p[0]).join(""), G[0]] : ["CADASTRO", "NOME", G.map((g, i) => S[i] + ", " + g), (s) => s.split(", ").reverse().join(" "), "NOME"]; const def = folha(r, caso.slice(0, 2), caso[2].map((s) => [s, ""]), "C3", LG); marca(def, ids("C", 3)); const a = poe(caso[3](caso[2][0])), b = poe(caso[4]); a.nome = "Escrever " + a.poe; b.nome = "Escrever " + b.poe; return pede(def, [a, E], { baralho: mistura(r, [a, b, E, "Ctrl+D"]), troca: { X: a.poe, Y: caso[2][0] } });
    }
  });

  CA1.BLOCOS.push({
    id: "E18", encontro: 18, nome: "Textos e limpeza", titulo: "Tipografia Encantada",
    comandos: {
      arrumar: { nome: "Tirar os espaços que sobram", licao: "e18-arrumar", teclas: "=ARRUMAR(…)", golpe: ["Vassoura", "chuva", "ARRUMAR"], bicho: "fantasma", vilao: "Fantasma do Espaço", outros: [["gosma", "Gosma do Cadastro"]],
        faz: "Tira os espaços das pontas e deixa um só no meio.", onde: "Nome colado de outro lugar, busca que não acha.", dica: "O espaço não se vê, mas conta como letra.", porque: "ARRUMAR guarda um espaço entre as palavras. Trocar espaço por nada cola o nome no sobrenome." },
      letras: { nome: "Maiúsculas no lugar certo", licao: "e18-letras", teclas: "=PRI.MAIÚSCULA(…)", golpe: ["Carimbo", "corte", "PRI.MAIÚSCULA"], bicho: "trocaletra", vilao: "Trocaletra do Cadastro", outros: [["fantasma", "Fantasma das Letras"]],
        faz: "Deixa só a primeira letra de cada palavra maiúscula.", onde: "Certificado, crachá, e-mail.", dica: "Quantos problemas há no texto: letras, espaços ou os dois?", porque: "Trocar as letras não tira os espaços. Uma função vai dentro da outra: primeiro limpa, depois arruma." },
      trocaTxt: { nome: "Trocar e apagar pedaços", licao: "e18-substituir", teclas: "=SUBSTITUIR(…)", golpe: ["Borracha", "raio", "SUBSTITUIR"], bicho: "risquinho", vilao: "Risquinho dos Hífens", outros: [["placa", "Placa Cheia de Traços"]],
        faz: "Troca um pedaço do texto. \"\" apaga.", onde: "CEP, telefone, placa, matrícula.", dica: "Primeiro o que sai, depois o que entra. Cada sinal pede uma troca.", porque: "\"-.\" procura os dois sinais juntos. Para dois sinais, uma troca vai dentro da outra. Maiúscula e minúscula são diferentes." },
      quantasVezes: { nome: "Quantas vezes uma letra aparece", licao: "e18-quantas-vezes", teclas: "NÚM.CARACT − NÚM.CARACT", golpe: ["Ábaco", "corte", "NÚM.CARACT"], bicho: "centolinha", vilao: "Centolinha das Vírgulas", outros: [["meio", "Meio-a-Meio das Palavras"]],
        faz: "Mede o texto inteiro e o texto sem a letra.", onde: "Quantos itens há em uma lista, quantas palavras.", dica: "Se a letra some, de quanto o texto encolhe?", porque: "Inteiro menos sem a letra dá quantas vezes ela aparecia. Palavras são os espaços mais 1." },
      pedacos: { nome: "Pegar do começo, do meio e do fim", licao: "e18-pedacos", teclas: "ESQUERDA, EXT.TEXTO", golpe: ["Tesoura", "raio", "ESQUERDA"], bicho: "placa", vilao: "Placa dos Três Pedaços", outros: [["risquinho", "Risquinho do Código"]],
        faz: "Corta um pedaço de tamanho fixo.", onde: "Código de peça, lote, nota fiscal.", dica: "Conte as posições, com o hífen também.", porque: "EXT.TEXTO pede de onde começa e quantas letras. O hífen ocupa uma posição." },
      achaEspaco: { nome: "Cortar onde está o espaço", licao: "e18-localizar", teclas: "=LOCALIZAR(…)", golpe: ["Farol", "corte", "LOCALIZAR"], bicho: "oca", vilao: "Boca Oca do Primeiro Nome", outros: [["fantasma", "Fantasma da Posição"]],
        faz: "Acha a posição do espaço, para cortar ali.", onde: "Primeiro nome, medida antes do x.", dica: "Cada nome tem um tamanho. Onde está o espaço?", porque: "Número fixo só serve para um tamanho. Posição do espaço menos 1 corta logo antes dele." },
      restoTxt: { nome: "O que vem depois do espaço", licao: "e18-resto", teclas: "DIREITA e NÚM.CARACT", golpe: ["Cauda", "raio", "DIREITA"], bicho: "torre", vilao: "Torre do Sobrenome", outros: [["oca", "Boca Oca do Resto"]],
        faz: "Conta quantas letras sobram à direita.", onde: "Sobrenome, altura depois do x.", dica: "Total de letras menos a posição do espaço.", porque: "A posição conta a partir da esquerda. Para cortar pela direita, use o que sobra." },
      antesDepois: { nome: "Antes e depois de um sinal", licao: "e18-antes-depois", teclas: "=TEXTOANTES(…)", golpe: ["Portão", "corte", "TEXTOANTES"], bicho: "guarda", vilao: "Guarda do Arroba", outros: [["bruxa", "Bruxa dos Dois Pontos"]],
        faz: "Corta antes ou depois de um sinal, em um passo.", onde: "E-mail, nome de arquivo.", dica: "Se o sinal aparece duas vezes, vale o primeiro.", porque: "TEXTOANTES e TEXTODEPOIS param no primeiro sinal. Só existem no Excel mais novo." },
      unirTxt: { nome: "Juntar várias células", licao: "e18-unir", teclas: "=UNIRTEXTO(…)", golpe: ["Corrente", "chuva", "UNIRTEXTO"], bicho: "meio", vilao: "Meio-a-Meio da Etiqueta", outros: [["centolinha", "Centolinha dos Traços"]],
        faz: "Junta um intervalo com um separador.", onde: "Etiqueta, endereço, nome completo.", dica: "Quando falta um pedaço, o separador deve sobrar?", porque: "VERDADEIRO pula os vazios. FALSO e o & deixam o traço sobrando. O sinal + só soma números." },
      viraNumero: { nome: "Texto que deveria ser número", licao: "e18-valor", teclas: "=VALOR(…)", golpe: ["Balança", "raio", "VALOR"], bicho: "ogro", vilao: "Ogro da Soma Zero", outros: [["gosma", "Gosma do kg"]],
        faz: "Transforma texto em número de verdade.", onde: "Relatório importado, peso com kg.", dica: "Número encosta à direita, e texto à esquerda.", porque: "SOMA ignora textos. VALOR converte, mas antes é preciso tirar letras e símbolos." },
      textoFmt: { nome: "Número com a cara que você quer", licao: "e18-texto", teclas: "=TEXTO(…;\"00000\")", golpe: ["Prensa", "corte", "TEXTO"], bicho: "bruxa", vilao: "Bruxa dos Zeros", outros: [["trocaletra", "Trocaletra da Porcentagem"]],
        faz: "Escreve o número com um formato, como texto.", onde: "Código com zeros, frase com porcentagem.", dica: "Ao juntar com &, o formato da célula se perde.", porque: "\"00000\" completa até cinco dígitos. \"0%\" mostra a porcentagem dentro da frase." },
      relampago: { nome: "Mostrar o exemplo e deixar o Excel copiar", licao: "e18-relampago", teclas: "Ctrl + E", golpe: ["Relâmpago", "raio", "Ctrl + E"], bicho: "repeteco", vilao: "Repeteco da Digitação", outros: [["torre", "Torre do Exemplo"]],
        faz: "Descobre o padrão pelo exemplo e completa.", onde: "Limpeza que se faz uma vez só.", dica: "Primeiro um exemplo certo na primeira linha.", porque: "Ctrl + D só repete o mesmo texto. O Ctrl + E escreve valores parados: se a origem mudar, faça de novo." }
    },
    situacoes: {
      arrumar: [
        { id: "18a1", tipo: "arrumar", forma: "fazer", cfg: {}, cena: ["Os nomes vieram com espaços sobrando."], pergunta: "Limpe cada um, sem colar nome e sobrenome." },
        { id: "18a2", tipo: "arrumar", forma: "escolha", cfg: {}, cena: ["B3 tem {N}, com {K} espaço antes e 1 depois. Em C3 vai =NÚM.CARACT(B3)."], pergunta: "Quanto dá?" },
        { id: "18a3", tipo: "arrumar", forma: "escolha", cfg: { igual: 1 }, cena: ["B3 tem {N}. C3 também, mas com espaço no fim."], pergunta: "O que =B3=C3 mostra?" },
        { id: "18a4", tipo: "arrumar", forma: "fazer", cfg: { busca: 1 }, cena: ["O PEDIDO chegou com um espaço na frente."], pergunta: "Ache o preço assim mesmo." },
        { id: "18a5", tipo: "arrumar", forma: "escolha", cfg: { limpo: 1 }, cena: ["B3 tem {N}, com espaços antes e depois. Em C3 vai =NÚM.CARACT(ARRUMAR(B3))."], pergunta: "Quanto dá?" }
      ],
      letras: [
        { id: "18b1", tipo: "letras", forma: "fazer", cfg: {}, cena: ["Os nomes vão para o certificado, como Ana Lima."], pergunta: "Deixe todos certos." },
        { id: "18b2", tipo: "letras", forma: "escolha", cfg: { da: 1 }, cena: ["B3 tem {N}. Em C3 vai =PRI.MAIÚSCULA(B3)."], pergunta: "O que aparece?", dica: "A função não conhece gramática: ela muda toda palavra." },
        { id: "18b3", tipo: "letras", forma: "fazer", cfg: { cracha: 1 }, cena: ["No crachá, o nome vai limpo e todo em maiúsculas."], pergunta: "Preencha a coluna." },
        { id: "18b4", tipo: "letras", forma: "fazer", cfg: { email: 1 }, cena: ["E-mail se escreve em minúsculas e sem espaço sobrando."], pergunta: "Preencha a coluna." },
        { id: "18b5", forma: "situacao", roteiro: "e18-sit-cadastro" }
      ],
      trocaTxt: [
        { id: "18c1", tipo: "trocaTxt", forma: "fazer", cfg: {}, cena: ["O sistema não aceita hífen na placa."], pergunta: "Tire os hífens de cada placa." },
        { id: "18c2", tipo: "trocaTxt", forma: "escolha", cfg: {}, cena: ["A placa é {W}. Em C3 vai =SUBSTITUIR(B3;\"-\";\".\")."], pergunta: "O que aparece?" },
        { id: "18c3", tipo: "trocaTxt", forma: "fazer", cfg: { cep: 1 }, cena: ["O CEP tem um ponto e um hífen."], pergunta: "Deixe só os números." },
        { id: "18c4", tipo: "trocaTxt", forma: "escolha", cfg: { caixa: 1 }, cena: ["A palavra é {W}. Em C3 vai =SUBSTITUIR(B3;\"a\";\"o\")."], pergunta: "O que aparece?", dica: "Para SUBSTITUIR, A e a são letras diferentes." },
        { id: "18c5", tipo: "trocaTxt", forma: "fazer", cfg: { fone: 1 }, cena: ["Saem os dois parênteses e o espaço."], pergunta: "Deixe só os dígitos." },
        { id: "18c6", forma: "situacao", roteiro: "e18-sit-cpf" }
      ],
      quantasVezes: [
        { id: "18d1", tipo: "quantasVezes", forma: "fazer", cfg: {}, cena: ["Contar no olho cansa."], pergunta: "Quantas vírgulas tem cada lista?" },
        { id: "18d2", tipo: "quantasVezes", forma: "escolha", cfg: {}, cena: ["C3 tem o tamanho de {W} menos o tamanho dela sem a letra a."], pergunta: "Quanto dá?" },
        { id: "18d3", tipo: "quantasVezes", forma: "escolha", cfg: { sem: 1 }, cena: ["C3 mede {W} depois de apagar toda letra a."], pergunta: "Quanto dá?" },
        { id: "18d4", tipo: "quantasVezes", forma: "fazer", cfg: { palavras: 1 }, cena: ["Entre uma palavra e outra há um espaço."], pergunta: "Quantas palavras tem cada frase?" }
      ],
      pedacos: [
        { id: "18e1", tipo: "pedacos", forma: "fazer", cfg: {}, cena: ["LINHA são as 2 primeiras letras. Nº são os 4 últimos dígitos."], pergunta: "Preencha os dois." },
        { id: "18e2", tipo: "pedacos", forma: "escolha", cfg: {}, cena: ["O código é {C}. Em C3 vai =EXT.TEXTO(B3;4;4)."], pergunta: "O que aparece?" },
        { id: "18e3", tipo: "pedacos", forma: "fazer", cfg: { mes: 1 }, cena: ["O mês são os dois dígitos depois do L."], pergunta: "Tire o mês de cada lote." },
        { id: "18e4", tipo: "pedacos", forma: "escolha", cfg: { fim: 1 }, cena: ["O código é {C}. Em C3 vai =DIREITA(B3;3)."], pergunta: "O que aparece?" },
        { id: "18e5", forma: "situacao", roteiro: "e18-sit-rastreio" }
      ],
      achaEspaco: [
        { id: "18f1", tipo: "achaEspaco", forma: "fazer", cfg: {}, cena: ["Cada nome tem um tamanho."], pergunta: "Tire só o primeiro nome." },
        { id: "18f2", tipo: "achaEspaco", forma: "escolha", cfg: {}, cena: ["B3 tem {N}. Em C3 vai =LOCALIZAR(\" \";B3)."], pergunta: "Quanto dá?" },
        { id: "18f3", tipo: "achaEspaco", forma: "fazer", cfg: { larg: 1 }, cena: ["LARGURA é o que vem antes do x."], pergunta: "Preencha a coluna." },
        { id: "18f4", tipo: "achaEspaco", forma: "escolha", cfg: { corta: 1 }, cena: ["O corte é ESQUERDA até LOCALIZAR menos 1. O nome é {N}."], pergunta: "Quantas letras saem?" },
        { id: "18f5", forma: "situacao", roteiro: "e18-sit-motorista" }
      ],
      restoTxt: [
        { id: "18g1", tipo: "restoTxt", forma: "fazer", cfg: {}, cena: ["Cada sobrenome tem um tamanho."], pergunta: "Tire só o sobrenome." },
        { id: "18g2", tipo: "restoTxt", forma: "escolha", cfg: {}, cena: ["B3 tem {N}. C3 é o total de letras menos a posição do espaço."], pergunta: "Quanto dá?" },
        { id: "18g3", tipo: "restoTxt", forma: "fazer", cfg: { alt: 1 }, cena: ["ALTURA é o que vem depois do x."], pergunta: "Preencha a coluna." }
      ],
      antesDepois: [
        { id: "18h1", tipo: "antesDepois", forma: "fazer", cfg: {}, cena: ["A empresa vem depois do @."], pergunta: "Preencha a coluna EMPRESA." },
        { id: "18h2", tipo: "antesDepois", forma: "escolha", cfg: {}, cena: ["O e-mail é {M}. Em C3 vai =TEXTOANTES(B3;\"@\")."], pergunta: "O que aparece?" },
        { id: "18h3", tipo: "antesDepois", forma: "escolha", cfg: { ponto: 1 }, cena: ["O e-mail é {M}. Em C3 vai =TEXTODEPOIS(B3;\".\")."], pergunta: "O que aparece?" },
        { id: "18h4", tipo: "antesDepois", forma: "fazer", cfg: { arq: 1 }, cena: ["O final do arquivo começa no ponto."], pergunta: "Deixe só o nome de cada arquivo." }
      ],
      unirTxt: [
        { id: "18i1", tipo: "unirTxt", forma: "fazer", cfg: {}, cena: ["Alguém está sem SETOR, e não pode sobrar traço."], pergunta: "Monte as etiquetas." },
        { id: "18i2", tipo: "unirTxt", forma: "escolha", cfg: {}, cena: ["{N} não tem SETOR. A fórmula é =UNIRTEXTO(\"-\";VERDADEIRO;B3:D3)."], pergunta: "O que aparece?" },
        { id: "18i3", tipo: "unirTxt", forma: "escolha", cfg: { e: 1 }, cena: ["{N} não tem SETOR. A fórmula é =B3&\"-\"&C3&\"-\"&D3."], pergunta: "O que aparece?" },
        { id: "18i4", tipo: "unirTxt", forma: "fazer", cfg: { dois: 1 }, cena: ["São só dois pedaços, com um espaço no meio."], pergunta: "Monte o nome inteiro." },
        { id: "18i5", forma: "situacao", roteiro: "e18-sit-etiqueta" }
      ],
      viraNumero: [
        { id: "18j1", tipo: "viraNumero", forma: "fazer", cfg: {}, cena: ["Os números vieram como texto, encostados à esquerda."], pergunta: "Transforme em números de verdade." },
        { id: "18j2", tipo: "viraNumero", forma: "escolha", cfg: {}, cena: ["{A} e {B} estão guardados como texto. Em B5 vai =SOMA(B3:B4)."], pergunta: "Quanto dá?" },
        { id: "18j3", tipo: "viraNumero", forma: "fazer", cfg: { ped: 1 }, cena: ["O número vem depois do hífen e vai entrar em uma soma."], pergunta: "Tire o Nº, pronto para somar." },
        { id: "18j4", tipo: "viraNumero", forma: "escolha", cfg: { valor: 1 }, cena: ["{A} e {B} estão guardados como texto. Em B5 vai =VALOR(B3)+VALOR(B4)."], pergunta: "Quanto dá?" },
        { id: "18j5", tipo: "viraNumero", forma: "fazer", cfg: { kg: 1 }, cena: ["O PESO chegou escrito com kg."], pergunta: "Calcule o LÍQUIDO: peso menos tara." },
        { id: "18j6", forma: "situacao", roteiro: "e18-sit-balanca" }
      ],
      textoFmt: [
        { id: "18k1", tipo: "textoFmt", forma: "fazer", cfg: {}, cena: ["A etiqueta tem PED- e cinco dígitos, como PED-00451."], pergunta: "Preencha a coluna." },
        { id: "18k2", tipo: "textoFmt", forma: "escolha", cfg: {}, cena: ["O pedido é {N}. Em C3 vai =TEXTO(B3;\"00000\")."], pergunta: "O que aparece?" },
        { id: "18k3", tipo: "textoFmt", forma: "fazer", cfg: { frase: 1 }, cena: ["A frase deve ficar assim: Sul fez 85%."], pergunta: "Escreva a frase de cada loja." },
        { id: "18k4", tipo: "textoFmt", forma: "fazer", cfg: { prox: 1 }, cena: ["O código tem sempre cinco dígitos."], pergunta: "Qual é o próximo de cada um?" },
        { id: "18k5", tipo: "textoFmt", forma: "escolha", cfg: { junta: 1 }, cena: ["C3 mostra {P}. Em D3 vai =B3&\" fez \"&C3."], pergunta: "O que aparece?" }
      ],
      relampago: [
        { id: "18l1", tipo: "relampago", forma: "fazer", cfg: {}, cena: ["É só desta vez, e {Y} deve virar {X}."], pergunta: "Dê o exemplo e deixe o Excel completar." },
        { id: "18l2", tipo: "relampago", forma: "escolha", cfg: {}, cena: ["A coluna C foi feita com Ctrl + E. Agora B4 vira {N}."], pergunta: "O que acontece com C4?" },
        { id: "18l3", tipo: "relampago", forma: "fazer", cfg: { ano: 1 }, cena: ["Só o ano de cada código, sem fórmula."], pergunta: "Dê o exemplo e complete." },
        { id: "18l4", tipo: "relampago", forma: "fazer", cfg: { ini: 1 }, cena: ["Só desta vez, as iniciais: {Y} é {X}."], pergunta: "Dê o exemplo e complete." }
      ]
    },
    fases: [
      { nome: "Sala dos Espaços", parte: "Limpar", reg: 0, lugar: 3, novos: ["arrumar", "letras"], bichos: ["fantasma", "trocaletra", "gosma"], lutas: [["arrumar", "18a1", 0], ["arrumar", "18a2", 1], ["letras", "18b1", 0], ["letras", "18b2", 1], ["arrumar", "18a3", 1], ["procvTrava", "*", 2], ["letras", "18b4", 1]], chefe: { nome: "Trocaletra do Cadastro", bicho: "trocaletra", rodadas: [["arrumar", "18a4"], ["letras", "18b3"], ["letras", "18b5"]] } },
      { nome: "Beco dos Hífens", parte: "Limpar", reg: 0, lugar: 7, novos: ["trocaTxt", "quantasVezes"], bichos: ["risquinho", "centolinha", "placa"], lutas: [["trocaTxt", "18c1", 0], ["trocaTxt", "18c2", 1], ["quantasVezes", "18d2", 0], ["quantasVezes", "18d1", 1], ["trocaTxt", "18c4", 1], ["fimMes", "*", 2], ["quantasVezes", "18d3", 1]], chefe: { nome: "Risquinho dos Hífens", bicho: "risquinho", rodadas: [["trocaTxt", "18c3"], ["quantasVezes", "18d4"], ["trocaTxt", "18c5"]] } },
      { nome: "Mesa das Tesouras", parte: "Cortar", reg: 1, lugar: 6, novos: ["pedacos", "achaEspaco"], bichos: ["placa", "oca", "risquinho"], lutas: [["pedacos", "18e1", 0], ["pedacos", "18e2", 1], ["achaEspaco", "18f2", 0], ["achaEspaco", "18f1", 1], ["pedacos", "18e4", 1], ["porCodigo", "*", 2], ["achaEspaco", "18f4", 1]], chefe: { nome: "Placa dos Três Pedaços", bicho: "placa", rodadas: [["pedacos", "18e3"], ["achaEspaco", "18f3"], ["pedacos", "18e5"], ["achaEspaco", "18f5"]] } },
      { nome: "Portão do Arroba", parte: "Cortar", reg: 1, lugar: 9, novos: ["restoTxt", "antesDepois"], bichos: ["torre", "guarda", "bruxa"], lutas: [["restoTxt", "18g2", 0], ["restoTxt", "18g1", 1], ["antesDepois", "18h1", 0], ["antesDepois", "18h2", 1], ["contaDuas", "*", 2], ["antesDepois", "18h3", 1]], chefe: { nome: "Torre do Sobrenome", bicho: "torre", rodadas: [["restoTxt", "18g3"], ["antesDepois", "18h4"], ["restoTxt", "*"]] } },
      { nome: "Prensa das Etiquetas", parte: "Montar", reg: 2, lugar: 5, novos: ["unirTxt", "viraNumero"], bichos: ["meio", "ogro", "gosma"], lutas: [["unirTxt", "18i1", 0], ["unirTxt", "18i2", 1], ["viraNumero", "18j1", 0], ["viraNumero", "18j2", 1], ["unirTxt", "18i3", 1], ["avisaErro", "*", 2], ["viraNumero", "18j4", 1]], chefe: { nome: "Ogro da Soma Zero", bicho: "ogro", rodadas: [["unirTxt", "18i4"], ["viraNumero", "18j3"], ["unirTxt", "18i5"], ["viraNumero", "18j5"]] } },
      { nome: "Torre do Relâmpago", parte: "Montar", reg: 2, lugar: 8, novos: ["textoFmt", "relampago"], bichos: ["bruxa", "repeteco", "torre"], lutas: [["textoFmt", "18k1", 0], ["textoFmt", "18k2", 1], ["relampago", "18l1", 0], ["relampago", "18l2", 1], ["textoFmt", "18k3", 1], ["achaEspaco", "*", 1], ["relampago", "18l3", 1]], chefe: { nome: "Repeteco da Digitação", bicho: "repeteco", rodadas: [["textoFmt", "18k4"], ["relampago", "18l4"], ["textoFmt", "18k5"]] } },
      { nome: "A Grande Prensa", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["trocaletra", "risquinho", "placa", "bruxa"], semNome: true, lutas: [["quantasVezes", "*", 2], ["antesDepois", "*", 2], ["diaTrab", "*", 2], ["viraNumero", "*", 2], ["relampago", "*", 2]], chefe: { nome: "Senhor das Letras", bicho: "senhor", rodadas: [["letras", "*"], ["trocaTxt", "*"], ["restoTxt", "*"], ["unirTxt", "*"], ["textoFmt", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
