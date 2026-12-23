/* Bloco 8 · E08 SE e lógica de decisão. Em toda lista há alguém exatamente no limite: é ali que o sinal errado aparece. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, veja, GENTE, FEIRA, poe, nu, ALCA, folha, marca, registra, escreve, quanto } = CA1.KIT;
  const ids = (c, a, b) => { const L = []; for (let i = a; i <= b; i++) L.push(c + i); return L; };
  const variados = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return mistura(r, [...S]); };
  /* n valores, com um no limite, um acima e um abaixo */
  const emVolta = (r, n, lim, a, b) => { const S = new Set([lim, ent(r, lim + 1, b), ent(r, a, lim - 1)]); while (S.size < n) S.add(ent(r, a, b)); return mistura(r, [...S]); };
  /* lista de três colunas e, ao lado, a regra que mora em F3 */
  const regra = (r, cab, L, rot, val) => { const def = folha(r, cab.concat("", rot), L.map((q, i) => q.concat("", i ? "" : val)), "D3"), A = def.abas[0], n = L.length; ["E2"].concat(ids("E", 3, 2 + n), ids("F", 4, 2 + n)).forEach((id) => { delete A.tom[id]; delete A.cel[id]; }); return marca(def, ids("D", 3, 2 + n)); };
  const col = (r, cab, L, c, cur) => marca(folha(r, cab, L, cur || c + "3"), ids(c, 3, 2 + L.length));
  const VF = ["VERDADEIRO", "FALSO"], outro = (v) => v ? "FALSO" : "VERDADEIRO";

  registra({
    compara(r, f) {
      const G = nomes(r, 4, f.falta ? FEIRA : GENTE), L = G.map((g, i) => { const m = ent(r, 8, 20) * 10, s = i === 0 ? 1 : i === 1 ? -1 : um(r, [1, -1]); return [g, m + s * ent(r, 1, 6) * 10, m, ""]; });
      if (f.forma === "escolha") { const [g, a, m] = um(r, L), def = folha(r, ["NOME", "VENDEU", "META", "PASSOU?"], [[g, f.texto ? m + 30 : a, f.texto ? "'" + m : m, ""]], "E3"); return f.texto ? quanto(r, def, "=C3>D3", ["VERDADEIRO", "30"], { troca: { X: g, A: m + 30, B: m } }) : quanto(r, def, f.menor ? "=C3<D3" : "=C3>D3", [outro(f.menor ? a < m : a > m), String(Math.abs(a - m))], { troca: { A: a, B: m } }); }
      return f.falta ? escreve(r, col(r, ["ITEM", "TEM", "MÍNIMO", "FALTA?"], mistura(r, L), "E"), "=C3<D3", ["=C3>D3", "=C3-D3"], { alca: 1 }) : escreve(r, col(r, ["NOME", "VENDEU", "META", "PASSOU?"], mistura(r, L), "E"), "=C3>D3", ["=C3<D3", "=C3-D3"], { alca: 1 });
    },
    confere(r, f) {
      if (f.forma === "escolha") { const g = um(r, FEIRA), def = folha(r, ["PEDIDO", "CHEGOU", "IGUAL?"], [[g, f.espaco ? g + " " : g.toUpperCase(), ""]], "D3"); return quanto(r, def, f.dif ? "=B3<>C3" : "=B3=C3", [f.espaco ? !!0 !== !f.dif : !!f.dif, "#VALOR!"], { troca: { A: g, B: g.toUpperCase() } }); }
      if (f.portao) { const E = mistura(r, ["fechado", "aberto", "fechado", um(r, ["aberto", "meio aberto"])]); return escreve(r, col(r, ["PORTÃO", "ESTADO", "AVISO"], mistura(r, ["Norte", "Sul", "Leste", "Oeste"]).map((g, i) => [g, E[i], ""]), "D"), '=C3<>"fechado"', ["=C3<>fechado", '=C3="fechado"'], { alca: 1 }); }
      const D = mistura(r, [0, 0, ent(r, 1, 4), -ent(r, 1, 4)]); return escreve(r, col(r, ["ITEM", "PEDIDO", "CHEGOU", "ERRADO?"], nomes(r, 4, FEIRA).map((g, i) => { const q = ent(r, 8, 40); return [g, q, q + D[i], ""]; }), "E"), "=C3<>D3", ["=C3=D3", "=C3>D3"], { alca: 1 });
    },
    fronteira(r, f) {
      const G = nomes(r, 4, GENTE);
      if (f.sinal) { const n = um(r, [10, 12, 16, 18, 60]), [t, s] = um(r, [["no mínimo " + n + " anos", ">="], ["no máximo " + n + " anos", "<="], ["mais de " + n + " anos", ">"], ["menos de " + n + " anos", "<"], [n + " anos ou mais", ">="], ["até " + n + " anos", "<="]]), par = { ">=": [">", "<="], "<=": ["<", ">="], ">": [">=", "<"], "<": ["<=", ">"] }[s], op = (x) => "=C3" + x + n, def = folha(r, ["NOME", "IDADE", "ENTRA?"], [[G[0], n, ""]], "D3"); return veja(def, [poe(op(s))], mistura(r, [s].concat(par).map(op)), op(s), { formula: ["D3", op(s)], fica: ["D3", s.length === 2], troca: { T: t } }); }
      if (f.forma === "escolha") { const V = emVolta(r, 4, 7, 3, 10), i = V.indexOf(7), a = V.findIndex((v) => v > 7), b = V.findIndex((v) => v < 7), def = col(r, ["ALUNO", "NOTA", "PASSOU?"], G.map((g, k) => [g, V[k], ""]), "D"); return veja(def, [poe("=C3>7"), ALCA], mistura(r, [G[i], G[a], G[b]]), G[i], { fica: ["D" + (3 + i), false] }); }
      if (f.mala) { const V = emVolta(r, 4, 23, 12, 32); return escreve(r, col(r, ["DONO", "QUILOS", "EMBARCA?"], G.map((g, k) => [g, V[k], ""]), "D"), "=C3<=23", ["=C3<23", "=C3>=23"], { alca: 1 }); }
      const V = emVolta(r, 4, 7, 3, 10); return escreve(r, col(r, ["ALUNO", "NOTA", "PASSOU?"], G.map((g, k) => [g, V[k], ""]), "D"), "=C3>=7", ["=C3>7", "=C3<=7"], { alca: 1 });
    },
    escolheSe(r, f) {
      const G = nomes(r, 4, GENTE);
      if (f.forma === "escolha") { const v = ent(r, 3, 10), def = folha(r, ["ALUNO", "NOTA", "SAIU"], [[G[0], v, ""]], "D3"), F = f.nua ? "=SE(C3>=7;PASSOU;VOLTA)" : '=SE(C3>=7;"PASSOU";"VOLTA")'; return quanto(r, def, F, f.nua ? [v >= 7 ? "PASSOU" : "VOLTA", "VERDADEIRO"] : [v >= 7 ? "VOLTA" : "PASSOU", v >= 7 ? "VERDADEIRO" : "FALSO"], { troca: { V: v, F } }); }
      if (f.falta) { const L = nomes(r, 4, FEIRA).map((g, i) => { const m = ent(r, 5, 20); return [g, i === 0 ? m : i === 1 ? m - ent(r, 1, 4) : m + um(r, [-3, 2, 5, 8]), m, ""]; }); return escreve(r, col(r, ["ITEM", "TEM", "MÍNIMO", "AVISO"], mistura(r, L), "E"), '=SE(C3<D3;"REPOR";"OK")', ['=SE(C3<D3;"OK";"REPOR")', "=SE(C3<D3;REPOR;OK)"], { alca: 1 }); }
      const V = emVolta(r, 4, 12, 6, 18); return escreve(r, col(r, ["AULA", "HORA", "TURNO"], mistura(r, ["Arco", "Lança", "Canto", "Mapa"]).map((g, i) => [g, V[i], ""]), "D"), '=SE(C3<12;"MANHÃ";"TARDE")', ['=SE(C3<12;"TARDE";"MANHÃ")', "=SE(C3<12;MANHÃ;TARDE)"], { alca: 1 });
    },
    limite(r, f) {
      const G = nomes(r, 4, GENTE), m = ent(r, 5, 9) * 10;
      if (f.peso) { const V = emVolta(r, 4, m, 20, 120), F = (s, e) => "=SE(C3" + s + e + ';"SOBE";"ESPERA")'; return escreve(r, regra(r, ["CARGA", "QUILOS", "VAI?"], nomes(r, 4, FEIRA).map((g, i) => [g, V[i], ""]), "LIMITE", m), F("<=", "$F$3"), [F("<=", "F3"), F("<", "$F$3")], { alca: 1, x: { cols: 6 } }); }
      const V = emVolta(r, 4, m, 20, 120), F = (e) => "=SE(C3>=" + e + ';"SIM";"NÃO")', def = regra(r, ["NOME", "VENDEU", "BATEU"], G.map((g, i) => [g, V[i], ""]), "META", m), cel = def.abas[0].cel;
      if (f.solta) { cel.D3 = '=IF(C3>=F3,"SIM","NÃO")'; const l = ent(r, 4, 6); return veja(def, [ALCA], mistura(r, ["F3", "F" + l, "F" + (l + 1)]).map((x) => "Célula " + x), "Célula F" + l, { cols: 6, formula: ["D" + l, "=SE(C" + l + ">=F" + l + ';"SIM";"NÃO")'], troca: { L: l } }); }
      if (f.forma === "escolha") { for (let i = 3; i < 7; i++) cel["D" + i] = "=IF(C" + i + '>=$F$3,"SIM","NÃO")'; let k = ent(r, 0, 3), n = V[k]; if (n === m) { k = (k + 1) % 4; n = V[k]; } const q = V.filter((v) => v >= n).length; def.cursor = "F3"; return veja(def, [poe(n)], mistura(r, [...new Set([q, V.filter((v) => v >= m).length, q === 4 ? 3 : q + 1, q - 1, q === 4 ? 2 : 4])].slice(0, 3).map(String)), String(q), { cols: 6, contaSim: q, fica: ["D" + (3 + k), "SIM"], troca: { N: n } }); }
      return escreve(r, def, F("$F$3"), [F("F3"), F(m)], { alca: 1, x: { cols: 6 } });
    },
    seConta(r, f) {
      const G = nomes(r, 4, GENTE);
      if (f.extra) { const F = '=SE(C3>8;(C3-8)*20;0)'; if (f.forma === "escolha") { const h = f.justo ? ent(r, 5, 8) : ent(r, 9, 12), def = folha(r, ["QUEM", "HORAS", "EXTRA"], [[G[0], h, ""]], "D3"); return quanto(r, def, F, h > 8 ? [h * 20, 0] : [h * 20, (8 - h) * 20 || 20], { troca: { V: h } }); } const V = emVolta(r, 4, 8, 5, 12); return escreve(r, col(r, ["QUEM", "HORAS", "EXTRA"], G.map((g, i) => [g, V[i], ""]), "D"), F, ["=SE(C3>8;C3*20;0)", "=SE(C3>8;C3-8*20;0)"], { alca: 1 }); }
      if (f.premio) { const m = ent(r, 3, 8) * 100, V = emVolta(r, 4, m / 20, 5, 60).map((v) => v * 20); return escreve(r, regra(r, ["NOME", "VENDEU", "PRÊMIO"], G.map((g, i) => [g, V[i], ""]), "META", m), "=SE(C3>=$F$3;C3*5%;0)", ['=SE(C3>=$F$3;"C3*5%";0)', "=SE(C3>=$F$3;0;C3*5%)"], { alca: 1, x: { cols: 6 } }); }
      const F = "=SE(C3>=200;C3*0,9;C3)"; if (f.forma === "escolha") { const v = um(r, [60, 80, 100, 150, 200, 200, 300, 400]), def = folha(r, ["CLIENTE", "COMPRA", "PAGA"], [[G[0], v, ""]], "D3"); return quanto(r, def, F, v >= 200 ? [v, v * .1] : [v * .9, 0], { troca: { V: v } }); }
      const V = emVolta(r, 4, 20, 5, 40).map((v) => v * 10); return escreve(r, col(r, ["CLIENTE", "COMPRA", "PAGA"], G.map((g, i) => [g, V[i], ""]), "D"), F, ['=SE(C3>=200;"C3*0,9";C3)', "=SE(C3>200;C3*0,9;C3)"], { alca: 1 });
    },
    quieto(r, f) {
      const G = nomes(r, 4, FEIRA), k = ent(r, 1, 3), Q = G.map((g, i) => i === k ? "" : ent(r, 2, 9)), L = G.map((g, i) => [g, Q[i], ent(r, 2, 15), ""]), D = ["SEG", "TER", "QUA", "QUI"];
      if (f.negativo) { if (f.forma === "escolha") { const v = ent(r, 2, 30), def = folha(r, ["DIA", "GRAUS", "AVISO"], [[um(r, D), v, ""]], "D3"); return quanto(r, def, '=SE(C3<0;"GELO")', ["", "GELO"], { troca: { V: v } }); } const V = mistura(r, [-ent(r, 1, 9), ent(r, 1, 20), 0, um(r, [-3, -5, 8, 12])]); return escreve(r, col(r, ["DIA", "GRAUS", "AVISO"], D.map((g, i) => [g, V[i], ""]), "D"), '=SE(C3<0;"GELO";"")', ['=SE(C3<0;"GELO")', '=SE(C3<0;"";"GELO")'], { alca: 1 }); }
      const F = '=SE(C3="";"";C3*D3)';
      if (f.conta) { const def = regra(r, ["NOME", "GOLS", "PONTOS"], nomes(r, 4, GENTE).map((g, i) => [g, i === k ? 0 : i === (k + 1) % 4 ? 0 : ent(r, 1, 4), '=IF(C' + (3 + i) + '>0,C' + (3 + i) + '*10,"")']), "TOTAL", ""); def.cursor = "F3"; marca(def, ["F3"]); return quanto(r, def, "=CONT.VALORES(D3:D6)", [2, 0], { cols: 6 }); }
      if (f.forma === "escolha") { L[k][3] = ""; const def = folha(r, ["ITEM", "QTD", "PREÇO", "TOTAL"], L, "E" + (3 + k)); return quanto(r, def, F.replace(/3/g, String(3 + k)), ["0", "#VALOR!"], { troca: { X: G[k], F: F.replace(/3/g, String(3 + k)) } }); }
      return escreve(r, col(r, ["ITEM", "QTD", "PREÇO", "TOTAL"], L, "E"), F, ['=SE(C3="";C3*D3;"")', '=SE(C3="";0;C3*D3)'], { alca: 1 });
    },
    aninhado(r, f) {
      const G = nomes(r, 5, GENTE), F = '=SE(C3>=9;"OURO";SE(C3>=7;"PRATA";"BRONZE"))', X = '=SE(C3>=7;"PRATA";SE(C3>=9;"OURO";"BRONZE"))';
      if (f.frete) { const F2 = "=SE(C3<=1;10;SE(C3<=5;25;40))", v = um(r, [1, 1, 5, 5, ent(r, 2, 4), ent(r, 6, 12)]), def = folha(r, ["CAIXA", "QUILOS", "FRETE"], [[um(r, FEIRA), v, ""]], "D3"); return quanto(r, def, F2, [10, 25, 40].filter((x) => x !== (v <= 1 ? 10 : v <= 5 ? 25 : 40)), { troca: { V: v } }); }
      if (f.forma === "escolha") { const v = ent(r, 9, 10), def = folha(r, ["NOME", "NOTA", "MEDALHA"], [[G[0], v, ""]], "D3"); return quanto(r, def, X, ["OURO", "BRONZE"], { troca: { V: v, X: G[0] } }); }
      if (f.idade) { const V = mistura(r, [ent(r, 5, 11), 12, um(r, [13, 15, 17]), ent(r, 18, 60), ent(r, 30, 80)]); return escreve(r, col(r, ["NOME", "IDADE", "GRUPO"], G.map((g, i) => [g, V[i], ""]), "D"), '=SE(C3<=12;"CRIANÇA";SE(C3<=17;"JOVEM";"ADULTO"))', ['=SE(C3<=17;"JOVEM";SE(C3<=12;"CRIANÇA";"ADULTO"))', '=SE(C3<12;"CRIANÇA";SE(C3<17;"JOVEM";"ADULTO"))'], { alca: 1 }); }
      const V = mistura(r, [9, 10, 7, 8, ent(r, 3, 6)]); return escreve(r, col(r, ["NOME", "NOTA", "MEDALHA"], G.map((g, i) => [g, V[i], ""]), "D"), F, [X, '=SE(C3>9;"OURO";SE(C3>7;"PRATA";"BRONZE"))'], { alca: 1 });
    },
    valeUm(r, f) {
      const G = nomes(r, 4, GENTE);
      if (f.jogo) { const F = "=(C3>D3)*3+(C3=D3)*1", T = ["Norte", "Sul", "Leste", "Oeste"]; if (f.forma === "escolha") { const a = ent(r, 0, 4), s = um(r, [-1, 0, 0, 1]), b = s ? Math.max(0, a - s * ent(r, 1, 2)) : a, def = folha(r, ["TIME", "FEZ", "LEVOU", "PONTOS"], [[um(r, T), a, b, ""]], "E3"); return quanto(r, def, F, [0, 1, 3, 4], { troca: { A: a, B: b } }); } const L = mistura(r, [[2, 1], [1, 1], [0, 2], um(r, [[3, 0], [2, 2]])]); return escreve(r, col(r, ["TIME", "FEZ", "LEVOU", "PONTOS"], T.map((g, i) => [g, L[i][0], L[i][1], ""]), "E"), F, ["=(C3>=D3)*3", "=(C3>D3)*1+(C3=D3)*3"], { alca: 1 }); }
      const V = emVolta(r, 4, 7, 3, 10), q = V.filter((v) => v >= 7).length;
      if (f.soma) { const def = regra(r, ["ALUNO", "NOTA", "PASSOU"], G.map((g, i) => [g, V[i], "=C" + (3 + i) + ">=7"]), "TOTAL", ""); def.cursor = "F3"; marca(def, ["F3"]); return quanto(r, def, "=SOMA(D3:D6)", [q, 4], { cols: 6, troca: { Q: q } }); }
      if (f.forma === "escolha") { const v = ent(r, 4, 10), def = folha(r, ["ALUNO", "NOTA", "VALE"], [[G[0], v, ""]], "D3"); return f.nua ? quanto(r, def, "=C3>=7*1", [v >= 7 ? "1" : "0", outro(v >= 7)], { troca: { V: v } }) : quanto(r, def, "=(C3>=7)*1", [v >= 7 ? 0 : 1, v], { troca: { V: v } }); }
      return escreve(r, col(r, ["ALUNO", "NOTA", "VALE"], G.map((g, i) => [g, V[i], ""]), "D"), "=(C3>=7)*1", ["=C3>=7*1", "=(C3>=7)"], { alca: 1 });
    },
    fraseSe(r, f) {
      if (f.conta) { const C = nomes(r, 3, ["Luz", "Água", "Lenha", "Pão"]), V = mistura(r, [-ent(r, 2, 9) * 5, ent(r, 2, 9) * 5, um(r, [-1, 1]) * ent(r, 10, 19) * 5]), F = (a, b, z) => '=B3&SE(C3<0;": ' + a + ' ";": ' + b + ' ")&' + z; if (f.forma === "escolha") { const v = -ent(r, 2, 19) * 5, def = folha(r, ["CONTA", "SALDO", "FRASE"], [[C[0], v, ""]], "D3"); return quanto(r, def, F("faltam", "sobram", "C3"), [C[0] + ": faltam " + -v, C[0] + ": sobram " + -v], { cols: 6, troca: { V: v } }); } return escreve(r, col(r, ["CONTA", "SALDO", "FRASE"], C.map((g, i) => [g, V[i], ""]), "D"), F("faltam", "sobram", "ABS(C3)"), [F("faltam", "sobram", "C3"), F("sobram", "faltam", "ABS(C3)")], { alca: 1 }); }
      const g = um(r, GENTE); if (f.forma === "escolha") { const s = um(r, ["SIM", "SIM", "NÃO"]), def = folha(r, ["NOME", "VEM?", "FRASE"], [[g, s, ""]], "D3"); return quanto(r, def, '=B3&SE(C3="sim";" vem";" não vem")', [g + (s === "SIM" ? " não vem" : " vem"), g + (s === "SIM" ? "vem" : "não vem")], { troca: { X: g, S: s } }); }
      const V = emVolta(r, 3, 30, 12, 45), F = (a, b) => '=B3&SE(C3>=30;"' + a + '";"' + b + '")'; return escreve(r, col(r, ["SALA", "GENTE", "PLACA"], mistura(r, ["Azul", "Verde", "Prata"]).map((n, i) => [n, V[i], ""]), "D"), F(" lotada", " livre"), [F("lotada", "livre"), F(" livre", " lotada")], { alca: 1 });
    }
  });

  CA1.BLOCOS.push({
    id: "E08", encontro: 8, nome: "Fazer a planilha decidir", titulo: "Tribunal do Reino",
    comandos: {
      compara: { nome: "Perguntar com > e <", licao: "e08-comparar", teclas: "=C3>D3, Enter", golpe: ["Pergunta", "corte", ">"], bicho: "guarda", vilao: "Guarda do Sim e Não", outros: [["torre", "Torrinha da Meta"]],
        faz: "Pergunta e recebe VERDADEIRO ou FALSO.", onde: "Quem bateu a meta e o que está acabando.", dica: "Leia a fórmula em voz alta, da esquerda para a direita.", porque: "A boca do sinal abre para o lado maior. A resposta é sempre VERDADEIRO ou FALSO." },
      confere: { nome: "Igual e diferente: = e <>", licao: "e08-diferente", teclas: "=C3<>D3", golpe: ["Espelho", "raio", "<>"], bicho: "meio", vilao: "Meio-a-Meio Desigual", outros: [["repeteco", "Repeteco Quase Igual"]],
        faz: "Compara duas listas sem cansar o olho.", onde: "Nota fiscal contra o que chegou.", dica: "<> quer dizer diferente. Texto vai entre aspas.", porque: "= pergunta se são iguais e <> pergunta se são diferentes. Maiúscula não importa, mas espaço a mais importa." },
      fronteira: { nome: "O valor da fronteira", licao: "e08-fronteira", teclas: ">= e <=", golpe: ["Fronteira", "corte", ">="], bicho: "placa", vilao: "Placa da Fronteira", outros: [["guarda", "Guarda do Quase Lá"]],
        faz: "Decide se quem está bem no limite entra ou fica de fora.", onde: "Nota mínima, idade mínima e peso da mala.", dica: "E quem tem exatamente o valor do limite, entra?", porque: "Ou mais, até, no mínimo e no máximo incluem o limite: use >= ou <=." },
      escolheSe: { nome: "Escolher a resposta: SE", licao: "e08-se", teclas: "=SE(pergunta;sim;não)", golpe: ["Decisão", "raio", "SE"], bicho: "bruxa", vilao: "Bruxa do Talvez", outros: [["trocaletra", "Trocaletra Sem Aspas"]],
        faz: "Troca o VERDADEIRO e o FALSO pelas palavras que você quiser.", onde: "Boletim, aviso de estoque e turno.", dica: "Primeiro a pergunta, depois a resposta do sim, por último a do não.", porque: "=SE(pergunta;sim;não). Texto vai entre aspas: sem elas aparece #NOME?." },
      limite: { nome: "A regra em uma célula", licao: "e08-limite", teclas: "=SE(C3>=$F$3;\"SIM\";\"NÃO\")", golpe: ["Decreto", "chuva", "$F$3"], bicho: "ogro", vilao: "Ogro que Muda a Regra", outros: [["placa", "Placa do Limite Solto"]],
        faz: "Muda a regra em um lugar só, e a coluna inteira obedece.", onde: "Meta do mês e nota mínima.", dica: "A regra pode mudar. A fórmula olha para o número ou para F3? E ela vai descer.", porque: "A regra mora em uma célula, e a fórmula aponta para ela travada com $." },
      seConta: { nome: "SE que faz conta", licao: "e08-se-conta", teclas: "=SE(C3>=200;C3*0,9;C3)", golpe: ["Balança", "corte", "SE"], bicho: "senta", vilao: "Senta-em-Cima do Desconto", outros: [["ogro", "Ogro da Hora Extra"]],
        faz: "Faz uma conta para quem passa e outra para quem não passa.", onde: "Desconto, prêmio de venda e hora extra.", dica: "Conta vai sem aspas. Entre aspas ela vira texto.", porque: "As respostas do SE podem ser contas. Só texto usa aspas." },
      quieto: { nome: "Ficar quieto: \"\"", licao: "e08-vazio", teclas: "\"\"", golpe: ["Silêncio", "raio", "\"\""], bicho: "fantasma", vilao: "Fantasma dos Zeros", outros: [["oca", "Boca Oca do Silêncio"]],
        faz: "Deixa a célula limpa enquanto não há o que mostrar.", onde: "Pedido com linhas ainda sem quantidade.", dica: "Aspas sem nada dentro mostram uma célula em branco.", porque: "\"\" mostra a célula em branco. Sem a resposta do não, o SE escreve FALSO." },
      aninhado: { nome: "SE dentro de SE", licao: "e08-aninhado", teclas: "=SE(...;...;SE(...))", golpe: ["Escada", "chuva", "SE + SE"], bicho: "torre", vilao: "Torrinha das Três Medalhas", outros: [["centolinha", "Centolinha das Faixas"]],
        faz: "Escolhe entre três respostas ou mais.", onde: "Medalha, faixa de idade e tabela de frete.", dica: "Quem para na primeira pergunta não chega à segunda. Qual vem antes?", porque: "Com >=, comece pela faixa mais alta. Com <=, comece pela mais baixa." },
      valeUm: { nome: "VERDADEIRO vale 1", licao: "e08-vale-um", teclas: "=(C3>=7)*1", golpe: ["Placar", "chuva", "* 1"], bicho: "risquinho", vilao: "Risquinho do Placar", outros: [["gosma", "Gosma do Verdadeiro"]],
        faz: "Transforma a resposta em ponto, e ponto se soma.", onde: "Contar aprovados e montar tabela de jogos.", dica: "Primeiro a pergunta, dentro dos parênteses. Depois a conta.", porque: "Em conta, VERDADEIRO vale 1 e FALSO vale 0. A pergunta vai entre parênteses." },
      fraseSe: { nome: "Frase que muda: SE com &", licao: "e08-texto-junto", teclas: "=B3&SE(C3>=30;\" lotada\";\" livre\")", golpe: ["Arauto", "raio", "& SE"], bicho: "trocaletra", vilao: "Trocaletra do Arauto", outros: [["bruxa", "Bruxa da Frase Grudada"]],
        faz: "Monta a frase pronta, com o nome e a resposta.", onde: "Placa de sala e aviso de saldo.", dica: "O & cola sem espaço. Onde está o espaço?", porque: "O & cola o nome na resposta. O espaço vai dentro das aspas, antes da palavra." }
    },
    situacoes: {
      compara: [
        { id: "8a1", tipo: "compara", forma: "fazer", cfg: {}, cena: ["PASSOU? responde VERDADEIRO para quem vendeu mais que a META."], pergunta: "Escreva a pergunta." },
        { id: "8a2", tipo: "compara", forma: "escolha", cfg: { menor: 1 }, cena: ["VENDEU é {A} e META é {B}. Em E3 vai entrar =C3<D3."], pergunta: "O que aparece?" },
        { id: "8a3", tipo: "compara", forma: "fazer", cfg: { falta: 1 }, cena: ["FALTA? responde VERDADEIRO para o item abaixo do MÍNIMO."], pergunta: "Escreva a pergunta." },
        { id: "8a4", tipo: "compara", forma: "escolha", cfg: { texto: 1 }, cena: ["A META está encostada na esquerda: foi guardada como texto. Vai entrar =C3>D3."], pergunta: "O que aparece?", dica: "Número contra texto não é uma comparação de verdade.", porque: "Para o Excel, qualquer texto é maior que qualquer número. Por isso {A} > \"{B}\" dá FALSO: converta a META em número." },
        { id: "8a5", tipo: "compara", forma: "escolha", cfg: {}, cena: ["VENDEU é {A} e META é {B}. Em E3 vai entrar =C3>D3."], pergunta: "O que aparece?" }
      ],
      confere: [
        { id: "8b1", tipo: "confere", forma: "fazer", cfg: {}, cena: ["Um item pode ter vindo a mais ou a menos."], pergunta: "Mostre VERDADEIRO onde a entrega veio errada." },
        { id: "8b2", tipo: "confere", forma: "escolha", cfg: {}, cena: ["Um lado diz {A} e o outro diz {B}. Vai entrar =B3=C3."], pergunta: "O que aparece?", dica: "Maiúscula e minúscula contam como iguais?" },
        { id: "8b3", tipo: "confere", forma: "fazer", cfg: { portao: 1 }, cena: ["O aviso acende em todo portão que não está fechado."], pergunta: "Escreva a pergunta do AVISO." },
        { id: "8b4", tipo: "confere", forma: "escolha", cfg: { espaco: 1 }, cena: ["C3 tem um espaço no fim, que não se vê. Vai entrar =B3=C3."], pergunta: "O que aparece?", dica: "O espaço também é uma letra para o Excel." },
        { id: "8b5", forma: "situacao", roteiro: "e08-sit-conferencia" }
      ],
      fronteira: [
        { id: "8c1", tipo: "fronteira", forma: "fazer", cfg: {}, cena: ["Passa quem tirou 7 ou mais."], pergunta: "Escreva a pergunta." },
        { id: "8c2", tipo: "fronteira", forma: "escolha", cfg: {}, cena: ["Passa com 7 ou mais, mas alguém escreveu =C3>7 e desceu."], pergunta: "Quem vai ser injustiçado?", dica: "Procure quem está exatamente no limite." },
        { id: "8c3", tipo: "fronteira", forma: "fazer", cfg: { mala: 1 }, cena: ["Embarca mala de até 23 quilos."], pergunta: "Escreva a pergunta." },
        { id: "8c4", tipo: "fronteira", forma: "escolha", cfg: { sinal: 1 }, cena: ["Regra da torre: só entra quem tem {T}."], pergunta: "Qual fórmula obedece à regra?" }
      ],
      escolheSe: [
        { id: "8d1", tipo: "escolheSe", forma: "fazer", cfg: {}, cena: ["Antes das 12 é MANHÃ. Das 12 em diante é TARDE."], pergunta: "Escreva o TURNO de cada aula." },
        { id: "8d2", tipo: "escolheSe", forma: "escolha", cfg: {}, cena: ["A nota é {V}. Vai entrar {F}."], pergunta: "O que aparece?" },
        { id: "8d3", tipo: "escolheSe", forma: "fazer", cfg: { falta: 1 }, cena: ["Abaixo do MÍNIMO, o aviso diz REPOR. Senão, diz OK."], pergunta: "Escreva o AVISO." },
        { id: "8d4", tipo: "escolheSe", forma: "escolha", cfg: { nua: 1 }, cena: ["A nota é {V}. Vai entrar {F}, sem aspas."], pergunta: "O que aparece?", dica: "Sem aspas, o Excel procura um nome que não existe." }
      ],
      limite: [
        { id: "8e1", tipo: "limite", forma: "fazer", cfg: {}, cena: ["A META está em F3 e muda todo mês. Quem chega a ela já bateu."], pergunta: "Escreva SIM ou NÃO." },
        { id: "8e2", tipo: "limite", forma: "escolha", cfg: {}, cena: ["Todas as fórmulas olham para $F$3. A META vira {N}, e chegar a ela já vale."], pergunta: "Quantos ficam com SIM?", dica: "Refaça a pergunta em cada linha, agora com {N}." },
        { id: "8e3", tipo: "limite", forma: "fazer", cfg: { peso: 1 }, cena: ["O elevador leva no máximo o que está em F3."], pergunta: "Escreva SOBE ou ESPERA." },
        { id: "8e4", tipo: "limite", forma: "escolha", cfg: { solta: 1 }, cena: ["D3 olha para F3, sem cifrão, e vai descer."], pergunta: "Em D{L}, para onde ela vai olhar?", dica: "Endereço solto anda junto com a fórmula." },
        { id: "8e5", forma: "situacao", roteiro: "e08-sit-boletim" }
      ],
      seConta: [
        { id: "8f1", tipo: "seConta", forma: "fazer", cfg: {}, cena: ["Compra a partir de 200 tem 10% de desconto. As outras pagam cheio."], pergunta: "Calcule quanto cada um PAGA." },
        { id: "8f2", tipo: "seConta", forma: "escolha", cfg: {}, cena: ["A compra é {V}. Vai entrar =SE(C3>=200;C3*0,9;C3)."], pergunta: "Quanto paga?", dica: "Primeiro responda: {V} chega a 200?" },
        { id: "8f3", tipo: "seConta", forma: "fazer", cfg: { premio: 1 }, cena: ["Quem chega à META de F3 ganha 5% da venda. Os outros, 0."], pergunta: "Calcule o PRÊMIO." },
        { id: "8f4", tipo: "seConta", forma: "escolha", cfg: { extra: 1 }, cena: ["Foram {V} horas. Vai entrar =SE(C3>8;(C3-8)*20;0)."], pergunta: "Quanto recebe de extra?", dica: "Só as horas que passam de 8 contam." },
        { id: "8f5", tipo: "seConta", forma: "fazer", cfg: { extra: 1 }, cena: ["Só as horas que passam de 8 valem 20 cada."], pergunta: "Calcule a hora EXTRA." },
        { id: "8f6", tipo: "seConta", forma: "escolha", cfg: { extra: 1, justo: 1 }, cena: ["Foram {V} horas. Vai entrar =SE(C3>8;(C3-8)*20;0)."], pergunta: "Quanto recebe de extra?", dica: "A pergunta é se passou de 8. Passou?" },
        { id: "8f7", forma: "situacao", roteiro: "e08-sit-frete" }
      ],
      quieto: [
        { id: "8g1", tipo: "quieto", forma: "fazer", cfg: {}, cena: ["Um item ainda está sem QTD. O TOTAL dele deve ficar limpo."], pergunta: "Escreva o TOTAL." },
        { id: "8g2", tipo: "quieto", forma: "escolha", cfg: {}, cena: ["{X} está sem QTD. Vai entrar {F}."], pergunta: "O que aparece?" },
        { id: "8g3", tipo: "quieto", forma: "fazer", cfg: { negativo: 1 }, cena: ["Abaixo de zero, o aviso diz GELO. Nos outros dias, nada."], pergunta: "Escreva o AVISO." },
        { id: "8g4", tipo: "quieto", forma: "escolha", cfg: { negativo: 1 }, cena: ["Faz {V} graus. Vai entrar =SE(C3<0;\"GELO\"), sem a resposta do não."], pergunta: "O que aparece?", dica: "Ninguém disse o que escrever no não. O que sobra é a resposta da pergunta." },
        { id: "8g5", tipo: "quieto", forma: "escolha", cfg: { conta: 1 }, cena: ["PONTOS tem fórmula nas quatro linhas, e duas mostram \"\". Vai entrar =CONT.VALORES(D3:D6)."], pergunta: "Quanto dá?", dica: "Parece vazia, mas tem uma fórmula lá dentro.", porque: "Célula com fórmula nunca está vazia, mesmo mostrando \"\". Para contar só os números, use CONT.NÚM." },
        { id: "8g6", forma: "situacao", roteiro: "e08-sit-painel" }
      ],
      aninhado: [
        { id: "8h1", tipo: "aninhado", forma: "fazer", cfg: {}, cena: ["9 ou mais é OURO. 7 ou mais é PRATA. Abaixo é BRONZE."], pergunta: "Escreva a MEDALHA." },
        { id: "8h2", tipo: "aninhado", forma: "escolha", cfg: {}, cena: ["{X} tirou {V}. A fórmula pergunta primeiro se é >=7, que dá PRATA, e depois se é >=9."], pergunta: "Que medalha aparece?", dica: "Ela para na primeira pergunta que dá sim." },
        { id: "8h3", tipo: "aninhado", forma: "fazer", cfg: { idade: 1 }, cena: ["Até 12 é CRIANÇA. Até 17 é JOVEM. Depois é ADULTO."], pergunta: "Escreva o GRUPO." },
        { id: "8h4", tipo: "aninhado", forma: "escolha", cfg: { frete: 1 }, cena: ["A caixa pesa {V}. Vai entrar =SE(C3<=1;10;SE(C3<=5;25;40))."], pergunta: "Quanto é o frete?" },
        { id: "8h5", forma: "situacao", roteiro: "e08-sit-conceito" }
      ],
      valeUm: [
        { id: "8i1", tipo: "valeUm", forma: "fazer", cfg: {}, cena: ["Quem tirou 7 ou mais vale 1. Os outros valem 0."], pergunta: "Escreva quanto cada um VALE." },
        { id: "8i2", tipo: "valeUm", forma: "escolha", cfg: { jogo: 1 }, cena: ["Fez {A} e levou {B}. Vai entrar =(C3>D3)*3+(C3=D3)*1."], pergunta: "Quantos pontos?" },
        { id: "8i3", tipo: "valeUm", forma: "fazer", cfg: { jogo: 1 }, cena: ["Vitória vale 3, empate vale 1 e derrota vale 0."], pergunta: "Calcule os PONTOS." },
        { id: "8i4", tipo: "valeUm", forma: "escolha", cfg: { nua: 1 }, cena: ["A nota é {V}. Vai entrar =C3>=7*1, sem parênteses."], pergunta: "O que aparece?", dica: "Sem parênteses, a multiplicação vem antes: 7 vezes 1." },
        { id: "8i5", tipo: "valeUm", forma: "escolha", cfg: { soma: 1 }, cena: ["PASSOU mostra VERDADEIRO ou FALSO, sem virar número. Vai entrar =SOMA(D3:D6)."], pergunta: "Quanto dá?", dica: "SOMA só enxerga números na lista. VERDADEIRO sozinho é número?", porque: "SOMA pula VERDADEIRO e FALSO que estão nas células. Multiplicar por 1 é o que os transforma em número." },
        { id: "8i6", tipo: "valeUm", forma: "escolha", cfg: {}, cena: ["A nota é {V}. Vai entrar =(C3>=7)*1."], pergunta: "O que aparece?" }
      ],
      fraseSe: [
        { id: "8j1", tipo: "fraseSe", forma: "fazer", cfg: {}, cena: ["Com 30 ou mais, a placa diz lotada. Senão, livre. O nome da sala vem antes."], pergunta: "Escreva a PLACA." },
        { id: "8j2", tipo: "fraseSe", forma: "escolha", cfg: {}, cena: ["{X} escreveu {S}. Vai entrar =B3&SE(C3=\"sim\";\" vem\";\" não vem\")."], pergunta: "Que frase aparece?", dica: "Maiúscula conta como igual. E o espaço está dentro das aspas." },
        { id: "8j3", tipo: "fraseSe", forma: "fazer", cfg: { conta: 1 }, cena: ["Saldo negativo falta, positivo sobra. O número aparece sem o sinal."], pergunta: "Escreva a FRASE." },
        { id: "8j4", tipo: "fraseSe", forma: "escolha", cfg: { conta: 1 }, cena: ["O saldo é {V}. A frase usa: faltam se C3<0, sobram se não, e termina em &C3."], pergunta: "Que frase aparece?", dica: "O número vai como está na célula, com o sinal.", porque: "&C3 cola o número com o sinal de menos. ABS(C3) tira o sinal antes de colar." }
      ]
    },
    fases: [
      { nome: "Ponte do Sim e Não", parte: "Perguntar", reg: 0, lugar: 2, novos: ["compara", "confere"], bichos: ["guarda", "meio", "torre"], lutas: [["compara", "8a1", 0], ["compara", "8a2", 1], ["confere", "8b1", 0], ["confere", "8b2", 1], ["compara", "8a3", 1], ["maxmin", "*", 2], ["confere", "8b4", 1]], chefe: { nome: "Meio-a-Meio Desigual", bicho: "meio", rodadas: [["confere", "8b3"], ["compara", "8a4"], ["confere", "8b5"]] } },
      { nome: "Alfândega do Limite", parte: "Perguntar", reg: 1, lugar: 8, novos: ["fronteira", "escolheSe"], bichos: ["placa", "bruxa", "guarda"], lutas: [["fronteira", "8c1", 0], ["fronteira", "8c2", 1], ["escolheSe", "8d1", 0], ["escolheSe", "8d2", 1], ["fronteira", "8c4", 1], ["media", "*", 2], ["escolheSe", "8d4", 1]], chefe: { nome: "Bruxa do Talvez", bicho: "bruxa", rodadas: [["fronteira", "8c3"], ["escolheSe", "8d3"], ["fronteira", "*"]] } },
      { nome: "Sala do Decreto", parte: "Decidir", reg: 1, lugar: 6, novos: ["limite", "seConta"], bichos: ["ogro", "senta", "placa"], lutas: [["limite", "8e1", 0], ["limite", "8e2", 1], ["seConta", "8f1", 0], ["seConta", "8f2", 1], ["limite", "8e4", 1], ["porcento", "*", 2], ["seConta", "8f4", 1]], chefe: { nome: "Ogro que Muda a Regra", bicho: "ogro", rodadas: [["limite", "8e3"], ["seConta", "8f5"], ["limite", "8e5"], ["seConta", "8f7"]] } },
      { nome: "Biblioteca do Silêncio", parte: "Decidir", reg: 2, lugar: 1, novos: ["quieto", "aninhado"], bichos: ["fantasma", "torre", "oca"], lutas: [["quieto", "8g1", 0], ["quieto", "8g2", 1], ["aninhado", "8h1", 0], ["aninhado", "8h2", 1], ["quieto", "8g4", 1], ["contagens", "*", 2], ["aninhado", "8h4", 1]], chefe: { nome: "Torrinha das Três Medalhas", bicho: "torre", rodadas: [["quieto", "8g3"], ["aninhado", "8h3"], ["quieto", "8g5"], ["aninhado", "8h5"]] } },
      { nome: "Arena do Placar", parte: "Várias respostas", reg: 3, lugar: 5, novos: ["valeUm", "fraseSe"], bichos: ["risquinho", "trocaletra", "gosma"], lutas: [["valeUm", "8i1", 0], ["valeUm", "8i2", 1], ["fraseSe", "8j1", 0], ["fraseSe", "8j2", 1], ["valeUm", "8i4", 1], ["distancia", "*", 2], ["fraseSe", "8j4", 1]], chefe: { nome: "Trocaletra do Arauto", bicho: "trocaletra", rodadas: [["valeUm", "8i3"], ["fraseSe", "8j3"], ["valeUm", "8i5"], ["quieto", "8g6"]] } },
      { nome: "O Trono do Juiz", parte: "Tudo junto", reg: 3, lugar: 3, novos: [], bichos: ["bruxa", "guarda", "senta", "placa"], semNome: true, lutas: [["fronteira", "*", 2], ["seConta", "*", 2], ["ordem", "*", 2], ["escolheSe", "*", 2], ["confere", "*", 2]], chefe: { nome: "Guarda Juiz", bicho: "guarda", rodadas: [["limite", "*"], ["quieto", "*"], ["aninhado", "*"], ["valeUm", "*"], ["fraseSe", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
