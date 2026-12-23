/* Bloco 15 · E15 Lógica, erros e investigação. Toda lista tem os quatro casos (as duas sim, só uma, só a outra, nenhuma) e alguém no limite. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, poe, ALCA, marca, registra, escreve, quanto } = CA1.KIT;
  /* a coluna A fica estreita: o espaço vai para os textos */
  const folha = (r, cab, L, cur, x) => { const d = CA1.KIT.folha(r, cab, L, cur, x); d.abas[0].largas = { A: .4 }; return d; };
  const VER = "Ctrl+Aspa", ids = (c, n) => Array.from({ length: n }, (_, i) => c + (3 + i)), VF = (v) => v ? "VERDADEIRO" : "FALSO";
  const col = (r, cab, L, c, cur) => marca(folha(r, cab, L, cur || c + "3"), ids(c, L.length));
  const leva = (r, def, certa, erradas, x) => escreve(r, def, certa, erradas, { alca: 1, x });
  /* quatro linhas: as duas sim, só a primeira, só a segunda, nenhuma */
  const casos = (r, a1, a0, b1, b0) => mistura(r, [[a1(), b1()], [a1(), b0()], [a0(), b1()], [a0(), b0()]]);
  const soltos = (r, n, a, b) => { const S = new Set(); while (S.size < n) S.add(ent(r, a, b)); return mistura(r, [...S]); };
  const uma = (r, cab, L, f, alts, x) => { const def = folha(r, cab, [L.concat("")], "BCDEF"[L.length] + "3"); return quanto(r, def, f, alts, x); };

  registra({
    juntaE(r, f) {
      const G = nomes(r, 4, GENTE);
      if (f.faixa) { const V = mistura(r, [100, 110, ent(r, 101, 109), um(r, [ent(r, 80, 99), ent(r, 111, 130)])]), def = col(r, ["LOTE", "PESO", "BOM?"], V.map((v, i) => ["L" + (i + 1), v, ""]), "D"); return leva(r, def, "=E(C3>=100;C3<=110)", ["=100<=C3<=110", "=OU(C3>=100;C3<=110)"]); }
      if (f.forma === "escolha") {
        const n = ent(r, 5, 9), k = ent(r, 1, 6); if (f.aspas) return uma(r, ["VOO", "TANQUE", "PORTA"], ["V" + ent(r, 10, 99), ent(r, 31, 60), "FECHADA"], "=E(C3>=30;D3=FECHADA)", ["VERDADEIRO", "FALSO"]);
        if (f.quem) { const L = casos(r, () => ent(r, 7, 10), () => ent(r, 3, 6), () => ent(r, 0, 3), () => ent(r, 4, 9)), i = L.findIndex((q) => q[0] >= 7 && q[1] <= 3), def = col(r, ["ALUNO", "NOTA", "FALTAS", "PASSA?"], L.map((q, j) => [G[j], q[0], q[1], ""]), "E"), o = [0, 1, 2, 3].filter((j) => j !== i); return veja(def, [poe("=E(C3>=7;D3<=3)"), ALCA], mistura(r, [G[i], G[o[0]], G[o[1]]]), G[i], { fica: ["E" + (3 + i), true] }); }
        const v = n >= 7 && k <= 3; return uma(r, ["ALUNO", "NOTA", "FALTAS"], [G[0], n, k], "=E(C3>=7;D3<=3)", [VF(!v), "#VALOR!"], { troca: { A: n, B: k } });
      }
      const L = casos(r, () => ent(r, 31, 90), () => ent(r, 5, 29), () => "FECHADA", () => "ABERTA"); L.find((q) => q[0] > 30 && q[1] === "FECHADA")[0] = 30;
      return leva(r, col(r, ["VOO", "TANQUE", "PORTA", "SAI?"], L.map((q, i) => ["V" + (i + 1), q[0], q[1], ""]), "E"), '=E(C3>=30;D3="FECHADA")', ['=OU(C3>=30;D3="FECHADA")', '=E(C3>30;D3="FECHADA")']);
    },
    juntaOu(r, f) {
      const G = nomes(r, 4, GENTE), P = () => "ALAGADA", S = () => "SECA";
      if (f.forma === "escolha") {
        if (f.quantos) { const L = casos(r, () => ent(r, 26, 60), () => ent(r, 5, 24), P, S), def = col(r, ["PISTA", "VENTO", "CHÃO", "PERIGO"], L.map((q, i) => ["P" + (i + 1), q[0], q[1], ""]), "E"), i = L.findIndex((q) => q[0] <= 25 && q[1] === "SECA"); return veja(def, [poe('=OU(C3>25;D3="ALAGADA")'), ALCA], mistura(r, ["1", "3", "4"]), "3", { fica: ["E" + (3 + i), false] }); }
        const v = um(r, [25, ent(r, 10, 24), ent(r, 26, 50)]), a = um(r, ["ALAGADA", "SECA"]), z = v > 25 || a === "ALAGADA"; return uma(r, ["PISTA", "VENTO", "CHÃO"], ["Norte", v, a], '=OU(C3>25;D3="ALAGADA")', [VF(!z), "#NOME?"], { troca: { A: v, B: a } });
      }
      if (f.troca) { const T = nomes(r, 4, FEIRA), L = casos(r, () => -ent(r, 1, 4), () => um(r, [0, 3, 6]), () => "vencida", () => "ok"); L.find((q) => q[0] >= 0 && q[1] === "ok")[0] = 0; return leva(r, col(r, ["ITEM", "TEM", "MÍNIMO", "VALIDADE", "TROCA?"], L.map((q, i) => { const m = ent(r, 6, 20); return [T[i], m + q[0], m, q[1], ""]; }), "F"), '=OU(C3<D3;E3="vencida")', ['=OU(C3>D3;E3="vencida")', '=E(C3<D3;E3="vencida")'], { cols: 6 }); }
      const L = casos(r, () => ent(r, 201, 400), () => ent(r, 40, 199), () => "VIP", () => "comum"); L.find((q) => q[0] <= 200 && q[1] === "comum")[0] = 200;
      return leva(r, col(r, ["CLIENTE", "COMPRA", "TIPO", "BRINDE?"], L.map((q, i) => [G[i], q[0], q[1], ""]), "E"), '=OU(C3>200;D3="VIP")', ['=E(C3>200;D3="VIP")', '=OU(C3>=200;D3="VIP")']);
    },
    viraNao(r, f) {
      const G = nomes(r, 4, GENTE), S = mistura(r, ["PAGO", "PAGO", "ABERTO", um(r, ["ATRASADO", "EM ANÁLISE"])]);
      if (f.forma === "escolha") { const s = um(r, ["PAGO", "ABERTO"]); return uma(r, ["NOME", "SITUAÇÃO"], [G[0], s], f.duplo ? '=NÃO(C3<>"PAGO")' : '=NÃO(C3="PAGO")', [VF(f.duplo ? s !== "PAGO" : s === "PAGO"), "#VALOR!"], { troca: { S: s } }); }
      if (f.vazio) return leva(r, col(r, ["NOME", "RECADO", "TEM?"], mistura(r, ["ligar", "", "pagar", ""]).map((q, i) => [G[i], q, ""]), "D"), '=NÃO(C3="")', ['=NÃO(C3=" ")', '=C3=""']);
      if (f.nem) return leva(r, col(r, ["NOME", "CONTA", "ATRASO", "LIBERA?"], casos(r, () => "ok", () => "travada", () => "não", () => "sim").map((q, i) => [G[i], q[0], q[1], ""]), "E"), '=NÃO(OU(C3="travada";D3="sim"))', ['=NÃO(E(C3="travada";D3="sim"))', '=OU(C3="travada";D3="sim")']);
      return leva(r, col(r, ["NOME", "SITUAÇÃO", "COBRAR?"], S.map((q, i) => [G[i], q, ""]), "D"), '=NÃO(C3="PAGO")', ['=NÃO(C3<>"PAGO")', "=NÃO(C3=PAGO)"]);
    },
    seJunta(r, f) {
      const G = nomes(r, 4, GENTE);
      if (f.folga) { const D = mistura(r, ["sábado", "domingo", um(r, ["segunda", "quarta"]), um(r, ["terça", "sexta"])]), F = (q) => "=SE(" + q + ';"FOLGA";"TRABALHO")'; return leva(r, col(r, ["NOME", "DIA", "ESCALA"], D.map((d, i) => [G[i], d, ""]), "D"), F('OU(C3="sábado";C3="domingo")'), [F('E(C3="sábado";C3="domingo")'), F('OU(C3<>"sábado";C3<>"domingo")')]); }
      if (f.forma === "escolha") { if (f.frete) { const v = um(r, [100, ent(r, 101, 300), ent(r, 30, 99)]), s = um(r, ["SP", "RJ"]), z = v >= 100 && s === "SP" ? 0 : 15; return uma(r, ["NOME", "COMPRA", "ESTADO"], [G[0], v, s], '=SE(E(C3>=100;D3="SP");0;15)', [15 - z, z + 85], { troca: { A: v, B: s } }); } const t = ent(r, 5, 29), F = '=SE(E(C3>=30;D3="FECHADA");"DECOLAR";"AGUARDAR")'; return uma(r, ["VOO", "TANQUE", "PORTA"], ["V" + ent(r, 10, 99), t, "FECHADA"], F, ["DECOLAR", "FALSO"], { troca: { A: t } }); }
      if (f.frete) { const L = casos(r, () => ent(r, 101, 300), () => ent(r, 30, 99), () => "SP", () => um(r, ["RJ", "MG"])); L.find((q) => q[0] > 100 && q[1] === "SP")[0] = 100; const F = (q) => "=SE(" + q + ";0;15)"; return leva(r, col(r, ["NOME", "COMPRA", "ESTADO", "FRETE"], L.map((q, i) => [G[i], q[0], q[1], ""]), "E"), F('E(C3>=100;D3="SP")'), [F('OU(C3>=100;D3="SP")'), F('E(C3>100;D3="SP")')]); }
      const L = casos(r, () => ent(r, 30, 90), () => ent(r, 5, 29), () => "FECHADA", () => "ABERTA"), F = (q, a, b) => "=SE(" + q + '(C3>=30;D3="FECHADA");"' + a + '";"' + b + '")'; return leva(r, col(r, ["VOO", "TANQUE", "PORTA", "ORDEM"], L.map((q, i) => ["V" + (i + 1), q[0], q[1], ""]), "E"), F("E", "DECOLAR", "ESPERAR"), [F("OU", "DECOLAR", "ESPERAR"), F("E", "ESPERAR", "DECOLAR")]);
    },
    soUm(r, f) {
      const G = nomes(r, 4, GENTE), X = () => "x", N = () => "", H = () => "0" + ent(r, 6, 9) + "h", L = casos(r, X, N, X, N);
      if (f.ponto) return leva(r, col(r, ["NOME", "ENTROU", "SAIU", "ERRO?"], casos(r, H, N, () => ent(r, 16, 19) + "h", N).map((q, i) => [G[i], q[0], q[1], ""]), "E"), '=XOU(C3="";D3="")', ['=OU(C3="";D3="")', '=E(C3="";D3="")']);
      if (f.forma === "escolha") { if (f.quantos) { const def = col(r, ["PEDIDO", "PIX", "CARTÃO", "CERTO?"], L.map((q, i) => ["P" + (i + 1), q[0], q[1], ""]), "E"), i = L.findIndex((q) => q[0] && q[1]); return veja(def, [poe('=XOU(C3="x";D3="x")'), ALCA], mistura(r, ["1", "2", "3"]), "2", { fica: ["E" + (3 + i), false] }); } return uma(r, ["VOO", "MOTOR 1", "MOTOR 2"], ["V" + ent(r, 10, 99), "falha", "falha"], '=XOU(C3="falha";D3="falha")', ["VERDADEIRO", "2"]); }
      return leva(r, col(r, ["PEDIDO", "PIX", "CARTÃO", "CERTO?"], L.map((q, i) => ["P" + (i + 1), q[0], q[1], ""]), "E"), '=XOU(C3="x";D3="x")', ['=OU(C3="x";D3="x")', '=E(C3="x";D3="x")']);
    },
    filaSes(r, f) {
      const G = nomes(r, 4, GENTE), ABC = '=SES(C3>=9;"A";C3>=7;"B";VERDADEIRO;"C")';
      if (f.forma === "escolha") { if (f.resto) { const n = ent(r, 2, 6); return uma(r, ["ALUNO", "NOTA"], [G[0], n], '=SES(C3>=9;"A";C3>=7;"B")', ["B", "FALSO"], { troca: { A: n } }); } const n = ent(r, 76, 99); return uma(r, ["TANQUE", "NÍVEL"], ["T" + ent(r, 1, 9), n], '=SES(C3>0;"BAIXO";C3>=50;"BOM";C3>=75;"CHEIO")', ["CHEIO", "BOM"], { troca: { A: n } }); }
      if (f.comissao) { const V = mistura(r, [5000, 3000, ent(r, 31, 49) * 100, ent(r, 5, 29) * 100]), T = (a) => "=SES(" + a + ")"; const dc = col(r, ["NOME", "VENDA", "GANHA"], V.map((v, i) => [G[i], v, ""]), "D"); dc.abas[0].nf = { "D3:D6": "0%" }; return leva(r, dc, T("C3>=5000;10%;C3>=3000;7%;VERDADEIRO;0%"), [T("C3>=3000;7%;C3>=5000;10%;VERDADEIRO;0%"), T("C3>5000;10%;C3>3000;7%;VERDADEIRO;0%")]); }
      const V = mistura(r, [9, 7, um(r, [8, 10]), ent(r, 2, 6)]); return leva(r, col(r, ["ALUNO", "NOTA", "LETRA"], V.map((v, i) => [G[i], v, ""]), "D"), ABC, ['=SES(C3>=7;"B";C3>=9;"A";VERDADEIRO;"C")', '=SES(C3>=9;"A";C3>=7;"B")']);
    },
    porCodigo(r, f) {
      const G = nomes(r, 4, GENTE), P = (a) => "=PARÂMETRO(C3;" + a + ")";
      if (f.dia) { const D = mistura(r, [1, 7, ent(r, 2, 4), ent(r, 5, 6)]); return leva(r, col(r, ["NOME", "DIA", "TIPO"], D.map((d, i) => [G[i], d, ""]), "D"), P('1;"domingo";7;"sábado";"dia útil"'), [P('"1";"domingo";"7";"sábado";"dia útil"'), P('1;"domingo";7;"sábado"')]); }
      if (f.forma === "escolha") { const T = '"TI";"Tecnologia";"RH";"Pessoas"'; if (f.resto) { const x = um(r, ["XX", "FIN", "ADM"]); return uma(r, ["NOME", "SETOR"], [G[0], x], P(T), ["Pessoas", "FALSO"], { troca: { X: x } }); } const x = um(r, ["TI", "RH", "FIN"]), v = { TI: "Tecnologia", RH: "Pessoas", FIN: "Outro" }[x]; return uma(r, ["NOME", "SETOR"], [G[0], x], P(T + ';"Outro"'), ["Tecnologia", "Pessoas", "Outro"].filter((y) => y !== v), { troca: { X: x } }); }
      const C = mistura(r, ["GRU", "CGH", um(r, ["VCP", "SDU"]), "GRU"]); return leva(r, col(r, ["NOME", "VOO", "CIDADE"], C.map((c, i) => [G[i], c, ""]), "D"), P('"GRU";"Guarulhos";"CGH";"São Paulo";"Outra"'), [P('"GRU";"São Paulo";"CGH";"Guarulhos";"Outra"'), P('"GRU";"Guarulhos";"CGH";"São Paulo"')]);
    },
    avisaErro(r, f) {
      const T = nomes(r, 4, FEIRA), K = [2, 4, 5], bom = () => { const q = um(r, K); return [q * ent(r, 3, 12), q]; };
      if (f.forma === "escolha") {
        if (f.esconde) { const V = soltos(r, 3, 5, 40), def = marca(folha(r, ["ITEM", "VALOR"], V.map((v, i) => [T[i], v]).concat([["TOTAL", ""]]), "C6"), ["C6"]); return quanto(r, def, "=SEERRO(SOM(C3:C5);0)", ["#NOME?", V[0] + V[1] + V[2]]); }
        if (f.quantos) { const L = mistura(r, [bom(), bom(), [ent(r, 10, 90), 0], [ent(r, 10, 90), "sem"]]), def = col(r, ["ITEM", "TOTAL", "QTD", "PREÇO"], L.map((q, i) => [T[i], q[0], q[1], ""]), "E"), i = L.findIndex((q) => q[1] === "sem"); return veja(def, [poe('=SEERRO(C3/D3;"sem venda")'), ALCA], mistura(r, ["1", "2", "4"]), "2", { fica: ["E" + (3 + i), "sem venda"] }); }
        const [a, b] = bom(); return uma(r, ["ITEM", "TOTAL", "QTD"], [T[0], a, b], '=SEERRO(C3/D3;"sem venda")', ["sem venda", 0], { troca: { A: a, B: b } });
      }
      if (f.meta) { const L = mistura(r, [bom(), bom(), [ent(r, 3, 20), 0]]), def = col(r, ["EQUIPE", "FEITO", "META", "PARTE"], L.map((q, i) => [T[i], q[0], q[1], ""]), "E"); return leva(r, def, "=SEERRO(C3/D3;0)", ['=SEERRO(C3/D3;"")', "=SEERRO(D3/C3;0)"]); }
      const L = mistura(r, [bom(), bom(), [0, 0], [ent(r, 10, 90), "sem"]]); return leva(r, col(r, ["ITEM", "TOTAL", "QTD", "PREÇO"], L.map((q, i) => [T[i], q[0], q[1], ""]), "E"), '=SEERRO(C3/D3;"sem venda")', ['=SE(D3=0;"sem venda";C3/D3)', '=SEERRO(D3/C3;"sem venda")']);
    },
    soNaoAchou(r, f) {
      const C = soltos(r, 3, 11, 99).map((n) => "B" + n), V = soltos(r, 3, 5, 60), ruim = f.quebra ? ent(r, 0, 2) : -1, cod = f.quebra ? C[ruim] : f.fora ? "Z" + ent(r, 11, 99) : um(r, C), q = ent(r, 2, 6), total = !!f.total;
      const cel = { A1: "CÓDIGO", A2: cod, D1: "CÓD", E1: "PREÇO", B1: total ? "QTD" : "PREÇO" }, tom = { A1: "cab", B1: "cab", D1: "cab", E1: "cab", A2: "cheia", B2: total ? "cheia" : "destino" }; if (total) { cel.B2 = q; cel.C1 = "TOTAL"; tom.C1 = "cab"; tom.C2 = "destino"; }
      C.forEach((c, i) => { cel["D" + (i + 2)] = c; cel["E" + (i + 2)] = i === ruim ? "=1/0" : V[i]; tom["D" + (i + 2)] = tom["E" + (i + 2)] = "cheia"; });
      const alvo = total ? "C2" : "B2", def = { abas: [{ nome: "PREÇOS", cel, tom }], cursor: alvo, lerF: true }, B = "PROCV(A2;D2:E4;2;FALSO)", N = (fn, a) => "=" + fn + "(" + B + ";" + a + ")", o = { cols: 5, troca: { X: cod, Q: q } };
      if (f.forma === "escolha") return quanto(r, def, N(f.se ? "SEERRO" : "SENÃODISP", '"NÃO TEM"'), ["NÃO TEM", f.quebra ? "#DIV/0!" : "#N/D", "0"], Object.assign({ em: alvo }, o));
      if (total) return escreve(r, def, "=B2*SENÃODISP(" + B + ";0)", ["=B2*SENÃODISP(" + B + ';"-")', "=B2*SENÃODISP(PROCV(A2;D2:E4;1;FALSO);0)", "=B2*" + B], { x: o });
      return escreve(r, def, N("SENÃODISP", '"NÃO TEM"'), f.quebra ? [N("SEERRO", '"NÃO TEM"'), "=SENÃODISP(PROCV(A2;D2:E4;1;FALSO);\"NÃO TEM\")", "=SENÃODISP(PROCV(A2;D2:D4;1;FALSO);0)"] : ["=" + B, "=SENÃODISP(PROCV(A2;D2:E4;3;FALSO);\"NÃO TEM\")", '=SENÃODISP("NÃO TEM";' + B + ")"], { x: o });
    },
    achaDigitado(r, f) {
      const T = nomes(r, 4, FEIRA), Q = soltos(r, 4, 2, 9), V = soltos(r, 4, 3, 12), i = ent(r, 0, 3), men = !!f.menos, A = (l) => men ? "C" + l + "-D" + l : "C" + l + "*D" + l, val = (k) => men ? Q[k] * 10 - V[k] : Q[k] * V[k];
      const L = T.map((t, k) => [t, men ? Q[k] * 10 : Q[k], V[k], k === i ? f.linha ? "=C" + (3 + k) + (men ? "-D" : "*D") + (k ? 2 + k : 4) : val(k) + ent(r, 1, 9) : "=" + A(3 + k)]), def = folha(r, men ? ["ITEM", "ENTROU", "SAIU", "SALDO"] : ["ITEM", "QTD", "PREÇO", "TOTAL"], L, "B2"), c = "E" + (3 + i), outros = [0, 1, 2, 3].filter((k) => k !== i), F = (k) => poe("=" + A(3 + k), "E" + (3 + k)); ids("E", 4).forEach((x) => { def.abas[0].tom[x] = "cheia"; });
      if (f.forma === "escolha") return veja(def, [VER], mistura(r, [c, "E" + (3 + outros[0]), "E" + (3 + outros[1])]), c, f.linha ? {} : { semF: c });
      return pede(def, [VER, F(i)], { baralho: mistura(r, [VER, F(i), F(outros[0]), poe(val(i), c)]) });
    },
    passoConta(r, f) {
      const a = ent(r, 2, 5) * 2, b = ent(r, 2, 5) * 2 + 2, g = nomes(r, 1, GENTE)[0], P = (F, p, x) => veja(folha(r, ["ALUNO", "PROVA 1", "PROVA 2", "MÉDIA"], [[g, a, b, ""]], "E3"), [poe(F)], mistura(r, [p, x, "Tudo junto"]), p, { primeira: [F, p, x] });
      if (f.forma === "escolha") { if (f.par) return P("=(C3+D3)/2", "C3+D3", "D3/2"); if (f.valor) return uma(r, ["ALUNO", "PROVA 1", "PROVA 2"], [g, a, b], "=C3+D3/2", [(a + b) / 2, a / 2 + b], { troca: { A: a, B: b } }); return P("=C3+D3/2", "D3/2", "C3+D3"); }
      if (f.desconto) { const v = ent(r, 2, 9) * 100, d = um(r, [.1, .2]), def = marca(folha(r, ["ITEM", "PREÇO", "DESCONTO", "FICA"], [[nomes(r, 1, FEIRA)[0], v, d, ""]], "E3"), ["E3"]); def.abas[0].nf = { D3: "0%" }; return escreve(r, def, "=C3*(1-D3)", ["=C3*1-D3", "=(C3*1)-D3", "=C3-D3"], { x: { troca: { P: Math.round(d * 100) + "%" } } }); }
      if (f.tanque) { const x = ent(r, 3, 9) * 10, y = ent(r, 3, 9) * 10, k = um(r, [.8, .9, 2]); return escreve(r, marca(folha(r, ["TANQUE 1", "TANQUE 2", "KG/L", "PESO"], [[x, y, k, ""]], "E3"), ["E3"]), "=(B3+C3)*D3", ["=B3+C3*D3", "=B3+(C3*D3)", "=B3*D3+C3"]); }
      return escreve(r, marca(folha(r, ["ALUNO", "PROVA 1", "PROVA 2", "MÉDIA"], [[g, a, b, ""]], "E3"), ["E3"]), "=(C3+D3)/2", ["=C3+D3/2", "=C3+(D3/2)", "=(C3/2)+D3"]);
    },
    semVolta(r, f) {
      const T = nomes(r, 3, FEIRA), V = soltos(r, 3, 5, 60), cima = !!f.cima;
      if (f.qual) { const def = marca(folha(r, ["ITEM", "PREÇO", "QTD", "TOTAL"], [[T[0], V[0], ent(r, 2, 9), ""]], "E3"), ["E3"]), c = "=C3*E3"; return veja(def, [{ poe: c, circ: 1 }], mistura(r, [c, "=C3*D3", "=D3*C3"]), c, { gira: "E3" }); }
      const def = cima ? folha(r, ["TOTAL", ""], T.map((t, i) => [t, V[i]]), "C2") : folha(r, ["ITEM", "VALOR"], T.map((t, i) => [t, V[i]]).concat([["TOTAL", ""]]), "C6"), id = def.cursor; if (cima) def.abas[0].tom.C2 = "destino"; marca(def, [id]);
      if (f.forma === "escolha") { const s = V[0] + V[1] + V[2]; return veja(def, [{ poe: cima ? "=SOMA(C2:C5)" : "=SOMA(C3:C6)", circ: 1 }], mistura(r, ["Avisa e mostra 0", "Mostra " + s, "Mostra " + s * 2]), "Avisa e mostra 0", { gira: id, fica: [id, 0], troca: { F: id } }); }
      return escreve(r, def, "=SOMA(C3:C5)", cima ? ["=SOMA(C2:C5)", "=SOMA(C:C)", "=SOMA(C4:C5)"] : ["=SOMA(C3:C6)", "=SOMA(C3:C4)", "=SOMA(C:C)"]);
    }
  });

  CA1.BLOCOS.push({
    id: "E15", encontro: 15, nome: "Lógica e erros", titulo: "Torre de Controle",
    comandos: {
      juntaE: { nome: "E: tudo precisa ser verdade", licao: "e15-e", teclas: "=E(…;…)", golpe: ["Tenaz", "corte", "E"], bicho: "guarda", vilao: "Guarda das Duas Chaves", outros: [["placa", "Placa Meio Aberta"]],
        faz: "Só dá VERDADEIRO quando todas as perguntas dão sim.", onde: "Aprovado com nota e presença, avião pronto para sair.", dica: "Uma falha derruba tudo. Olhe quem está bem no limite.", porque: "E pede todas. O Excel não entende 100<=C3<=110: cada lado é uma pergunta. Texto vai entre aspas." },
      juntaOu: { nome: "OU: uma já basta", licao: "e15-ou", teclas: "=OU(…;…)", golpe: ["Forquilha", "raio", "OU"], bicho: "meio", vilao: "Meio-a-Meio do Perigo", outros: [["ogro", "Ogro do Vento Forte"]],
        faz: "Dá VERDADEIRO quando pelo menos uma dá sim.", onde: "Alerta de perigo, brinde, troca de peça.", dica: "Se só uma acontecer, já conta?", porque: "OU só dá FALSO quando todas são falsas." },
      viraNao: { nome: "NÃO: virar a resposta", licao: "e15-nao", teclas: "=NÃO(…)", golpe: ["Espelho", "chuva", "NÃO"], bicho: "fantasma", vilao: "Fantasma do Avesso", outros: [["trocaletra", "Trocaletra do Contrário"]],
        faz: "Troca VERDADEIRO por FALSO, e FALSO por VERDADEIRO.", onde: "Quem ainda não pagou, quem tem recado.", dica: "Primeiro ache a pergunta. Depois vire a resposta.", porque: "NÃO junto com <> vira duas vezes e volta ao começo. Use um ou outro." },
      seJunta: { nome: "Decidir com E e OU dentro do SE", licao: "e15-se-com-e", teclas: "=SE(E(…);…;…)", golpe: ["Veredito", "corte", "SE com E"], bicho: "torre", vilao: "Torre dos Dois Portões", outros: [["bruxa", "Bruxa da Escala"]],
        faz: "Junta as perguntas e escolhe a resposta.", onde: "Frete grátis, escala de folga, liberação.", dica: "Primeiro decida entre E e OU. Depois veja que resposta vem antes.", porque: "O E fica no lugar da pergunta. A primeira resposta é para o sim, e a segunda para o não." },
      soUm: { nome: "XOU: só um dos dois", licao: "e15-xou", teclas: "=XOU(…;…)", golpe: ["Gangorra", "raio", "XOU"], bicho: "oca", vilao: "Boca Oca dos Dois Motores", outros: [["meio", "Meio-a-Meio do Ponto"]],
        faz: "Dá VERDADEIRO quando só uma das duas dá sim.", onde: "Marcar uma forma de pagar, ponto incompleto.", dica: "Com os dois marcados, deve dar sim ou não?", porque: "OU aceita os dois juntos. XOU recusa os dois e recusa nenhum." },
      filaSes: { nome: "SES: faixas em fila", licao: "e15-ses", teclas: "=SES(…)", golpe: ["Escada", "chuva", "SES"], bicho: "centolinha", vilao: "Centolinha das Faixas", outros: [["ogro", "Ogro do Primeiro Teste"]],
        faz: "Testa em ordem e para no primeiro sim.", onde: "Conceito da nota, comissão por venda.", dica: "Quem passa no teste difícil também passa no fácil. Qual vem antes?", porque: "Vá do maior para o menor e termine com VERDADEIRO. Sem ele, quem sobra dá #N/D." },
      porCodigo: { nome: "PARÂMETRO: cada código, uma resposta", licao: "e15-parametro", teclas: "=PARÂMETRO(…)", golpe: ["Carimbo", "corte", "PARÂMETRO"], bicho: "trocaletra", vilao: "Trocaletra das Siglas", outros: [["placa", "Placa do Código"]],
        faz: "Compara com cada código e devolve a resposta dele.", onde: "Sigla do setor, dia da semana, cupom.", dica: "Os pares vêm em ordem: código, resposta. O último, sozinho, é o resto.", porque: "PARÂMETRO só compara igualdade. Número vai sem aspas, e o que sobra precisa de uma resposta no fim." },
      avisaErro: { nome: "SEERRO: um aviso no lugar do erro", licao: "e15-seerro", teclas: "=SEERRO(…;…)", golpe: ["Curativo", "raio", "SEERRO"], bicho: "gosma", vilao: "Gosma do Erro à Vista", outros: [["fantasma", "Fantasma do Erro Escondido"]],
        faz: "Mostra o que você quiser quando a conta dá erro.", onde: "Relatório com item sem venda.", dica: "A conta certa continua aparecendo. Só o erro é trocado.", porque: "SEERRO troca qualquer erro. Até o de fórmula mal escrita: confira a conta antes de pôr." },
      soNaoAchou: { nome: "SENÃODISP: só quando não achou", licao: "e15-senaodisp", teclas: "=SENÃODISP(…;…)", golpe: ["Lupa", "corte", "SENÃODISP"], bicho: "bruxa", vilao: "Bruxa do Código Perdido", outros: [["oca", "Boca Oca da Busca"]],
        faz: "Troca só o #N/D. Os outros erros continuam à vista.", onde: "Busca de preço, lista de embarque.", dica: "Não achar é normal. Conta quebrada precisa aparecer.", porque: "SEERRO esconderia também o defeito da tabela. SENÃODISP só troca o não encontrado." },
      achaDigitado: { nome: "Achar o número digitado", licao: "e15-digitado", teclas: "Ctrl + '", golpe: ["Lanterna", "chuva", "Ctrl + '"], bicho: "repeteco", vilao: "Repeteco do Intruso", outros: [["risquinho", "Risquinho da Linha Errada"]],
        faz: "Mostra as fórmulas. Quem destoa aparece na hora.", onde: "Planilha de outra pessoa que não bate.", dica: "Todas as linhas deveriam ter a mesma conta. Refaça uma de cabeça.", porque: "Número digitado por cima não acompanha a conta. Escreva de novo a fórmula daquela linha." },
      passoConta: { nome: "Ver a conta passo a passo", licao: "e15-avaliar", teclas: "Avaliar Fórmula", golpe: ["Ampulheta", "corte", "Avaliar"], bicho: "risquinho", vilao: "Risquinho da Ordem", outros: [["torre", "Torre dos Parênteses"]],
        faz: "Mostra o que o Excel calcula primeiro.", onde: "Média, desconto, peso total.", dica: "Vezes e dividir vêm antes de mais e menos.", porque: "Só os parênteses mudam a ordem. Ponha dentro deles o que deve ser feito primeiro." },
      semVolta: { nome: "A conta que soma a si mesma", licao: "e15-circular", teclas: "Referência circular", golpe: ["Quebra-anel", "raio", "Circular"], bicho: "senhor", vilao: "Senhor do Círculo", outros: [["repeteco", "Repeteco que se Soma"]],
        faz: "Tira a célula do total de dentro da própria soma.", onde: "Total no fim ou em cima da coluna.", dica: "Em que célula a fórmula mora? Ela está dentro do intervalo?", porque: "Se o total entra na própria soma, o Excel avisa e mostra 0." }
    },
    situacoes: {
      juntaE: [
        { id: "15a1", tipo: "juntaE", forma: "fazer", cfg: {}, cena: ["O avião só sai com 30 ou mais no tanque e porta FECHADA."], pergunta: "Quem pode sair? Preencha a coluna." },
        { id: "15a2", tipo: "juntaE", forma: "escolha", cfg: {}, cena: ["Nota {A}, faltas {B}. Em E3 vai entrar =E(C3>=7;D3<=3)."], pergunta: "O que aparece?" },
        { id: "15a3", tipo: "juntaE", forma: "escolha", cfg: { quem: 1 }, cena: ["Passa quem tem nota 7 ou mais e no máximo 3 faltas."], pergunta: "Quem fica com VERDADEIRO?" },
        { id: "15a4", tipo: "juntaE", forma: "fazer", cfg: { faixa: 1 }, cena: ["O lote é bom se pesa entre 100 e 110, contando os dois."], pergunta: "Preencha a coluna." },
        { id: "15a5", tipo: "juntaE", forma: "escolha", cfg: { aspas: 1 }, cena: ["Alguém escreveu =E(C3>=30;D3=FECHADA)."], pergunta: "O que aparece?", dica: "FECHADA está sem aspas." }
      ],
      juntaOu: [
        { id: "15b1", tipo: "juntaOu", forma: "fazer", cfg: {}, cena: ["Ganha brinde quem compra mais de 200 ou é VIP."], pergunta: "Preencha a coluna." },
        { id: "15b2", tipo: "juntaOu", forma: "escolha", cfg: {}, cena: ["Vento {A}, chão {B}. Em E3 vai entrar =OU(C3>25;D3=\"ALAGADA\")."], pergunta: "O que aparece?" },
        { id: "15b3", tipo: "juntaOu", forma: "escolha", cfg: { quantos: 1 }, cena: ["É perigo se o vento passa de 25 ou se o chão está ALAGADA."], pergunta: "Quantas pistas estão em perigo?" },
        { id: "15b4", tipo: "juntaOu", forma: "fazer", cfg: { troca: 1 }, cena: ["Troque quando TEM é menor que o MÍNIMO ou a validade está vencida."], pergunta: "Preencha a coluna." }
      ],
      viraNao: [
        { id: "15c1", tipo: "viraNao", forma: "fazer", cfg: {}, cena: ["Quem não pagou pode estar aberto, atrasado ou em análise."], pergunta: "Marque VERDADEIRO em todos os que não pagaram." },
        { id: "15c2", tipo: "viraNao", forma: "escolha", cfg: {}, cena: ["A situação é {S}. Em D3 vai entrar =NÃO(C3=\"PAGO\")."], pergunta: "O que aparece?" },
        { id: "15c3", tipo: "viraNao", forma: "fazer", cfg: { vazio: 1 }, cena: ["TEM? é VERDADEIRO quando o RECADO não está vazio."], pergunta: "Preencha a coluna." },
        { id: "15c4", tipo: "viraNao", forma: "escolha", cfg: { duplo: 1 }, cena: ["A situação é {S}. Alguém escreveu =NÃO(C3<>\"PAGO\")."], pergunta: "O que aparece?", dica: "O <> já é um não. O NÃO vira de novo." },
        { id: "15c5", tipo: "viraNao", forma: "fazer", cfg: { nem: 1 }, cena: ["Só libera quem não está com a conta travada nem com atraso."], pergunta: "Preencha a coluna." }
      ],
      seJunta: [
        { id: "15d1", tipo: "seJunta", forma: "fazer", cfg: {}, cena: ["DECOLAR só com 30 ou mais no tanque e porta FECHADA. Se não, ESPERAR."], pergunta: "Escreva a ordem de cada voo." },
        { id: "15d2", tipo: "seJunta", forma: "escolha", cfg: {}, cena: ["DECOLAR exige 30 no tanque e porta FECHADA. Se não, AGUARDAR. O tanque tem {A}."], pergunta: "O que aparece?" },
        { id: "15d3", tipo: "seJunta", forma: "fazer", cfg: { folga: 1 }, cena: ["FOLGA no sábado ou no domingo. Nos outros dias, TRABALHO."], pergunta: "Preencha a escala." },
        { id: "15d4", tipo: "seJunta", forma: "escolha", cfg: { frete: 1 }, cena: ["Frete 0 para compra de 100 ou mais em SP. Se não, 15. Aqui: {A} em {B}."], pergunta: "Quanto é o frete?" },
        { id: "15d5", tipo: "seJunta", forma: "fazer", cfg: { frete: 1 }, cena: ["Frete 0 para compra de 100 ou mais em SP. Se não, 15."], pergunta: "Preencha o frete." },
        { id: "15d6", forma: "situacao", roteiro: "e15-sit-portao" },
        { id: "15d7", forma: "situacao", roteiro: "e15-sit-arremeter" }
      ],
      soUm: [
        { id: "15e1", tipo: "soUm", forma: "fazer", cfg: {}, cena: ["O pedido está certo quando só uma forma de pagar foi marcada."], pergunta: "Preencha a coluna." },
        { id: "15e2", tipo: "soUm", forma: "escolha", cfg: {}, cena: ["Os dois motores falham. Em E3 vai entrar =XOU(C3=\"falha\";D3=\"falha\")."], pergunta: "O que aparece?" },
        { id: "15e3", tipo: "soUm", forma: "escolha", cfg: { quantos: 1 }, cena: ["Está certo quem marcou só uma forma de pagar."], pergunta: "Quantos pedidos estão certos?" },
        { id: "15e4", tipo: "soUm", forma: "fazer", cfg: { ponto: 1 }, cena: ["Há erro quando falta só um dos dois horários. Sem nenhum, a pessoa faltou."], pergunta: "Preencha a coluna." }
      ],
      filaSes: [
        { id: "15f1", tipo: "filaSes", forma: "fazer", cfg: {}, cena: ["9 ou mais: A. 7 ou mais: B. O resto: C."], pergunta: "Dê a letra de cada um." },
        { id: "15f2", tipo: "filaSes", forma: "escolha", cfg: {}, cena: ["O nível é {A}. A fórmula testa C3>0 BAIXO, depois C3>=50 BOM, depois C3>=75 CHEIO."], pergunta: "O que aparece?", dica: "SES para no primeiro sim." },
        { id: "15f3", tipo: "filaSes", forma: "escolha", cfg: { resto: 1 }, cena: ["A nota é {A}, e a fórmula é =SES(C3>=9;\"A\";C3>=7;\"B\")."], pergunta: "O que aparece?" },
        { id: "15f4", tipo: "filaSes", forma: "fazer", cfg: { comissao: 1 }, cena: ["5000 ou mais: 10%. 3000 ou mais: 7%. O resto: 0%."], pergunta: "Quanto cada um ganha?" },
        { id: "15f5", forma: "situacao", roteiro: "e15-sit-idade" }
      ],
      porCodigo: [
        { id: "15g1", tipo: "porCodigo", forma: "fazer", cfg: {}, cena: ["GRU é Guarulhos, e CGH é São Paulo. O resto é Outra."], pergunta: "Escreva a cidade de cada voo." },
        { id: "15g2", tipo: "porCodigo", forma: "escolha", cfg: {}, cena: ["TI é Tecnologia, RH é Pessoas, e o resto é Outro. O setor é {X}."], pergunta: "O que aparece?" },
        { id: "15g3", tipo: "porCodigo", forma: "escolha", cfg: { resto: 1 }, cena: ["A fórmula só conhece TI e RH, e nada diz sobre o resto. O setor é {X}."], pergunta: "O que aparece?" },
        { id: "15g4", tipo: "porCodigo", forma: "fazer", cfg: { dia: 1 }, cena: ["1 é domingo, e 7 é sábado. O resto é dia útil."], pergunta: "Preencha a coluna TIPO." },
        { id: "15g5", forma: "situacao", roteiro: "e15-sit-qual" }
      ],
      avisaErro: [
        { id: "15h1", tipo: "avisaErro", forma: "fazer", cfg: {}, cena: ["PREÇO é TOTAL dividido por QTD. Há QTD 0 e até texto."], pergunta: "Onde der erro, mostre: sem venda." },
        { id: "15h2", tipo: "avisaErro", forma: "escolha", cfg: {}, cena: ["TOTAL {A}, QTD {B}. Em E3 vai entrar =SEERRO(C3/D3;\"sem venda\")."], pergunta: "O que aparece?" },
        { id: "15h3", tipo: "avisaErro", forma: "escolha", cfg: { quantos: 1 }, cena: ["PREÇO é TOTAL dividido por QTD, com SEERRO e o aviso sem venda."], pergunta: "Quantas linhas mostram o aviso?" },
        { id: "15h4", tipo: "avisaErro", forma: "fazer", cfg: { meta: 1 }, cena: ["Que parte da META foi feita? Quem não tem meta entra na média como 0."], pergunta: "Preencha a coluna PARTE." },
        { id: "15h5", tipo: "avisaErro", forma: "escolha", cfg: { esconde: 1 }, cena: ["Alguém escreveu SOM no lugar de SOMA: =SEERRO(SOM(C3:C5);0)."], pergunta: "O que aparece?", dica: "Sozinho, SOM daria #NOME?. E dentro do SEERRO?" },
        { id: "15h6", forma: "situacao", roteiro: "e15-sit-consumo" }
      ],
      soNaoAchou: [
        { id: "15i1", tipo: "soNaoAchou", forma: "fazer", cfg: { fora: 1 }, cena: ["Pode ser que o código não exista na tabela."], pergunta: "Busque o preço de {X}. Se não achar, mostre NÃO TEM." },
        { id: "15i2", tipo: "soNaoAchou", forma: "escolha", cfg: { quebra: 1 }, cena: ["{X} está na tabela, mas o preço dele deu erro. A busca está dentro de SENÃODISP."], pergunta: "O que aparece?" },
        { id: "15i3", tipo: "soNaoAchou", forma: "escolha", cfg: { quebra: 1, se: 1 }, cena: ["{X} está na tabela, mas o preço dele deu erro. A busca está dentro de SEERRO."], pergunta: "O que aparece?", dica: "SEERRO troca qualquer erro, até o da tabela." },
        { id: "15i4", tipo: "soNaoAchou", forma: "fazer", cfg: { quebra: 1 }, cena: ["Se o código não existir, mostre NÃO TEM. Se a tabela tiver defeito, ele deve aparecer."], pergunta: "Busque o preço de {X}." },
        { id: "15i5", tipo: "soNaoAchou", forma: "fazer", cfg: { total: 1, fora: 1 }, cena: ["TOTAL é QTD vezes o preço. Código fora da tabela vale 0."], pergunta: "Calcule o TOTAL." }
      ],
      achaDigitado: [
        { id: "15j1", tipo: "achaDigitado", forma: "fazer", cfg: {}, cena: ["TOTAL é QTD vezes PREÇO, mas alguém digitou por cima de uma conta."], pergunta: "Mostre as fórmulas e conserte a célula." },
        { id: "15j2", tipo: "achaDigitado", forma: "escolha", cfg: {}, cena: ["TOTAL é QTD vezes PREÇO. Uma célula foi digitada, e não calculada."], pergunta: "Qual é ela?", dica: "Refaça as contas de cabeça: qual não bate?" },
        { id: "15j3", tipo: "achaDigitado", forma: "fazer", cfg: { menos: 1, linha: 1 }, cena: ["SALDO é ENTROU menos SAIU. Uma linha usa o número da linha errada."], pergunta: "Mostre as fórmulas e conserte a célula." },
        { id: "15j4", tipo: "achaDigitado", forma: "escolha", cfg: { menos: 1 }, cena: ["SALDO é ENTROU menos SAIU. Uma célula foi digitada, e não calculada."], pergunta: "Qual é ela?", dica: "Refaça as contas de cabeça: qual não bate?" },
        { id: "15j5", forma: "situacao", roteiro: "e15-sit-caixa-preta" }
      ],
      passoConta: [
        { id: "15k1", tipo: "passoConta", forma: "fazer", cfg: {}, cena: ["A média é a soma das duas provas, dividida por 2."], pergunta: "Escreva a conta na ordem certa." },
        { id: "15k2", tipo: "passoConta", forma: "escolha", cfg: {}, cena: ["Em Avaliar Fórmula, =C3+D3/2 mostra um pedaço sublinhado."], pergunta: "O que o Excel faz primeiro?" },
        { id: "15k3", tipo: "passoConta", forma: "escolha", cfg: { valor: 1 }, cena: ["As provas são {A} e {B}. Alguém escreveu =C3+D3/2."], pergunta: "Quanto aparece?" },
        { id: "15k4", tipo: "passoConta", forma: "fazer", cfg: { desconto: 1 }, cena: ["O preço tem {P} de desconto."], pergunta: "Quanto o cliente paga?" },
        { id: "15k5", tipo: "passoConta", forma: "fazer", cfg: { tanque: 1 }, cena: ["Some os dois tanques e só depois multiplique por KG/L."], pergunta: "Calcule o PESO." },
        { id: "15k6", tipo: "passoConta", forma: "escolha", cfg: { par: 1 }, cena: ["Em Avaliar Fórmula, =(C3+D3)/2 mostra um pedaço sublinhado."], pergunta: "O que o Excel faz primeiro?" }
      ],
      semVolta: [
        { id: "15l1", tipo: "semVolta", forma: "fazer", cfg: {}, cena: ["O TOTAL dava referência circular e mostrava 0."], pergunta: "Escreva o TOTAL do jeito certo." },
        { id: "15l2", tipo: "semVolta", forma: "escolha", cfg: {}, cena: ["O TOTAL fica em C6. Alguém escreve =SOMA(C3:C6)."], pergunta: "O que o Excel faz?" },
        { id: "15l3", tipo: "semVolta", forma: "fazer", cfg: { cima: 1 }, cena: ["Aqui o TOTAL fica em cima, em C2."], pergunta: "Some todos, sem somar o próprio total." },
        { id: "15l4", tipo: "semVolta", forma: "escolha", cfg: { qual: 1 }, cena: ["O TOTAL vai em E3."], pergunta: "Qual destas fórmulas, em E3, gira em círculo?" }
      ]
    },
    fases: [
      { nome: "Pista das Duas Chaves", parte: "Juntar perguntas", reg: 0, lugar: 2, novos: ["juntaE", "juntaOu"], bichos: ["guarda", "meio", "placa"], lutas: [["juntaE", "15a1", 0], ["juntaE", "15a2", 1], ["juntaOu", "15b1", 0], ["juntaOu", "15b2", 1], ["juntaE", "15a3", 1], ["fronteira", "*", 2], ["juntaOu", "15b3", 1]], chefe: { nome: "Guarda das Duas Chaves", bicho: "guarda", rodadas: [["juntaE", "15a4"], ["juntaOu", "15b4"], ["juntaE", "15a5"]] } },
      { nome: "Poço dos Contrários", parte: "Juntar perguntas", reg: 0, lugar: 7, novos: ["viraNao", "soUm"], bichos: ["fantasma", "oca", "trocaletra"], lutas: [["viraNao", "15c1", 0], ["viraNao", "15c2", 1], ["soUm", "15e1", 0], ["soUm", "15e2", 1], ["viraNao", "15c4", 1], ["nomeGer", "*", 2], ["soUm", "15e3", 1]], chefe: { nome: "Fantasma do Avesso", bicho: "fantasma", rodadas: [["viraNao", "15c5"], ["soUm", "15e4"], ["viraNao", "15c3"]] } },
      { nome: "Sala do Veredito", parte: "Muitas respostas", reg: 1, lugar: 9, novos: ["seJunta", "filaSes"], bichos: ["torre", "centolinha", "bruxa"], lutas: [["seJunta", "15d1", 0], ["seJunta", "15d2", 1], ["filaSes", "15f1", 0], ["filaSes", "15f2", 1], ["seJunta", "15d4", 1], ["aninhado", "*", 2], ["filaSes", "15f3", 1]], chefe: { nome: "Torre dos Dois Portões", bicho: "torre", rodadas: [["seJunta", "15d3"], ["filaSes", "15f4"], ["seJunta", "15d6"]] } },
      { nome: "Enfermaria dos Erros", parte: "Muitas respostas", reg: 1, lugar: 5, novos: ["porCodigo", "avisaErro"], bichos: ["gosma", "trocaletra", "fantasma"], lutas: [["porCodigo", "15g1", 0], ["porCodigo", "15g2", 1], ["avisaErro", "15h1", 0], ["avisaErro", "15h2", 1], ["porCodigo", "15g3", 1], ["naoAchou", "*", 2], ["avisaErro", "15h3", 1]], chefe: { nome: "Gosma do Erro à Vista", bicho: "gosma", rodadas: [["porCodigo", "15g4"], ["avisaErro", "15h4"], ["porCodigo", "15g5"], ["avisaErro", "15h5"]] } },
      { nome: "Cripta do Detetive", parte: "Investigar", reg: 2, lugar: 6, novos: ["soNaoAchou", "achaDigitado"], bichos: ["bruxa", "repeteco", "risquinho"], lutas: [["soNaoAchou", "15i1", 0], ["soNaoAchou", "15i2", 1], ["achaDigitado", "15j1", 0], ["achaDigitado", "15j2", 1], ["soNaoAchou", "15i3", 1], ["colCalc", "*", 2], ["achaDigitado", "15j4", 1]], chefe: { nome: "Bruxa do Código Perdido", bicho: "bruxa", rodadas: [["soNaoAchou", "15i4"], ["achaDigitado", "15j3"], ["soNaoAchou", "15i5"]] } },
      { nome: "Observatório do Anel", parte: "Investigar", reg: 2, lugar: 8, novos: ["passoConta", "semVolta"], bichos: ["risquinho", "senhor", "torre"], lutas: [["passoConta", "15k2", 0], ["passoConta", "15k1", 1], ["semVolta", "15l1", 0], ["semVolta", "15l2", 1], ["passoConta", "15k3", 1], ["protegeP", "*", 2], ["semVolta", "15l4", 1]], chefe: { nome: "Senhor do Círculo", bicho: "senhor", rodadas: [["passoConta", "15k4"], ["semVolta", "15l3"], ["passoConta", "15k5"], ["achaDigitado", "15j5"]] } },
      { nome: "A Torre de Controle", parte: "Tudo junto", reg: 3, lugar: 1, novos: [], bichos: ["guarda", "gosma", "centolinha", "bruxa"], semNome: true, lutas: [["seJunta", "*", 2], ["avisaErro", "*", 2], ["listaDep", "*", 2], ["soUm", "*", 2], ["passoConta", "*", 2]], chefe: { nome: "Senhor da Torre", bicho: "senhor", rodadas: [["juntaE", "*"], ["filaSes", "*"], ["soNaoAchou", "*"], ["achaDigitado", "*"], ["semVolta", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
