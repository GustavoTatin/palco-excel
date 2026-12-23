/* Bloco 10 · E10 Datas e horas. No jogo hoje é sempre 22/12/2026, como nos roteiros (P.HOJE). */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, P = raiz.PlanilhaPalco;
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, em, poe, nu, ALCA, folha, marca, registra, escreve, quanto, calcula } = CA1.KIT;
  const ids = (c, a, b) => { const L = []; for (let i = a; i <= b; i++) L.push(c + i); return L; }, HOJE = 46378, DMA = "dd/mm/yyyy", HM = "hh:mm", D = (a, m, d) => P.serialData(a, m, d), dt = (v) => P.formata(v, DMA), hm = (v) => P.formata(v, HM), H = (h, m) => (h * 60 + (m || 0)) / 1440;
  const vest = (def, nf) => { def.abas[0].nf = Object.assign({}, def.abas[0].nf, nf); return def; }, col = (r, cab, L, c, nf) => vest(marca(folha(r, cab, L, c + "3"), ids(c, 3, 2 + L.length)), nf);
  /* lista de três colunas e, ao lado, o número que mora em F3 */
  const comF = (r, cab, L, rot, val, nf) => { const def = folha(r, cab.concat("", rot), L.map((q, i) => q.concat("", i ? "" : val)), "D3"), A = def.abas[0], n = L.length; ["E2"].concat(ids("E", 3, 2 + n), ids("F", 4, 2 + n)).forEach((id) => { delete A.tom[id]; delete A.cel[id]; }); return vest(marca(def, ids("D", 3, 2 + n)), nf); };
  /* "o que aparece?" com o formato da célula: o texto certo também sai do motor */
  const mostra = (r, def, f, L, x) => { const o = Object.assign({}, x), id = o.em || def.cursor, nf = o.nf; delete o.nf; if (nf) vest(def, { [id]: nf }); const v = calcula(def, f, id), t = v === null || typeof v === "string" ? String(v) : P.formata(v + (nf === DMA && v > 0 && v < 60 ? 1 : 0), nf || "General"), S = [...new Set(L.filter((y) => y !== t))].slice(0, 2); return veja(def, [typeof f === "object" ? f : poe(f)], mistura(r, [t].concat(S)), t, Object.assign({ ve: [id, t] }, o)); };
  const OBRA = ["Ponte", "Torre", "Muro", "Poço", "Portão"], AMANHA = { passaDia: 1, nome: "Abrir amanhã" };

  registra({
    dataMenos(r, f) {
      if (f.forma === "escolha") { const m = um(r, [1, 2, 4, 6, 8, 9, 11]), a = D(2026, m, ent(r, 20, 27)), n = ent(r, 9, 25), g = um(r, OBRA); if (f.cara) { const k = ent(r, 5, 28), b = D(2026, 5, 2), d3 = vest(folha(r, ["OBRA", "INÍCIO", "FIM", "DIAS"], [[g, b, b + k, ""]], "E3"), { "C3:D3": DMA }); return mostra(r, d3, "=D3-C3", [dt(b + k), (k < 10 ? "0" : "") + k + "/01/2026"], { nf: DMA, troca: { N: k } }); } const def = vest(folha(r, ["OBRA", "INÍCIO", "FIM", "DIAS"], [[g, a, a + n, ""]], "E3"), { "C3:D3": DMA }); return quanto(r, def, "=D3-C3", [n + 1, n - 1, 30], { troca: { A: dt(a), B: dt(a + n) } }); }
      const L = nomes(r, 3, OBRA).map((g) => { const a = D(2026, ent(r, 1, 11), ent(r, 1, 28)); return [g, a, a + ent(r, 8, 90), ""]; });
      if (f.geral) { L.forEach((q, i) => { q[3] = "=D" + (3 + i) + "-C" + (3 + i); q[2] = q[1] + ent(r, 5, 28); }); const def = vest(folha(r, ["OBRA", "INÍCIO", "FIM", "DIAS"], L, "E3", { selecao: "E3:E5" }), { "C3:E5": DMA }), G = { nf: "General", nome: "Geral" }; return pede(def, [G], { baralho: mistura(r, [G, { nf: "0%", nome: "Porcentagem" }, { nf: "dddd", nome: "Dia da semana" }, { nf: "hh:mm", nome: "Hora" }]) }); }
      return escreve(r, col(r, ["OBRA", "INÍCIO", "FIM", "DIAS"], L, "E", { "C3:D5": DMA }), "=D3-C3", ["=C3-D3", "=D3+C3"], { alca: 1 });
    },
    somaDias(r, f) {
      const G = nomes(r, 3, FEIRA), nf = { "C3:D5": DMA };
      if (f.forma === "escolha") { const y = f.ano ? D(2026, 12, ent(r, 26, 30)) : D(um(r, [2026, 2027]), 2, ent(r, 24, 27)), n = ent(r, 6, 12), def = vest(folha(r, ["ITEM", "COMPRA", "VENCE"], [[G[0], y, ""]], "D3"), { C3: DMA }), z = P.dataDeSerial(y), dois = (v) => (v < 10 ? "0" : "") + v; return mostra(r, def, "=C3+" + n, [dt(y + n + (f.ano ? 1 : 2)), f.ano ? dois(z.d + n - 31) + "/01/2026" : dois(z.d + n) + "/02/" + z.a, dt(y + n - 1)], { nf: DMA, troca: { A: dt(y), N: n } }); }
      if (f.antes) { const n = um(r, [10, 15, 20]), L = nomes(r, 3, ["Torneio", "Festa", "Feira", "Baile"]).map((g) => [g, D(2027, ent(r, 1, 12), ent(r, 1, 28)), ""]); return escreve(r, col(r, ["EVENTO", "DIA", "CONVITE"], L, "D", nf), "=C3-" + n, ["=C3+" + n, "=" + n + "-C3"], { alca: 1, x: { troca: { N: n } } }); }
      return escreve(r, comF(r, ["ITEM", "COMPRA", "VENCE"], G.map((g) => [g, D(2026, ent(r, 1, 11), ent(r, 1, 28)), ""]), "PRAZO", um(r, [30, 45, 60, 90]), nf), "=C3+$F$3", ["=C3+F3", "=C3-$F$3"], { alca: 1, x: { cols: 6 } });
    },
    hojeMuda(r, f) {
      if (f.carimbo) { const G = nomes(r, 3, ["Caixa 1", "Caixa 2", "Caixa 3", "Caixa 4"]), def = vest(folha(r, ["CAIXA", "CHEGOU"], [[G[0], HOJE - ent(r, 3, 20)], [G[1], ""], [G[2], ""]], "C4"), { "C3:C5": DMA }); def.abas[0].tom.C4 = "destino"; return pede(def, ["Ctrl+;"], { baralho: mistura(r, ["Ctrl+;", poe("=HOJE()"), "Ctrl+D", poe("=C3+1")]), troca: { X: G[1] } }); }
      if (f.forma === "escolha") { if (f.falta) { const n = ent(r, 5, 40), def = vest(folha(r, ["PROVA", "DIA", "FALTAM"], [[um(r, ["Arco", "Lança", "Canto"]), HOJE + n, "=C3-TODAY()"]], "D3"), { C3: DMA }); return quanto(r, def, AMANHA, [n, n + 1], { troca: { N: n } }); } const def = vest(folha(r, ["TIPO", "DIA"], [["Fórmula", "=TODAY()"], ["Carimbo", HOJE]], "C3"), { "C3:C4": DMA }), c = f.carim; return mostra(r, def, AMANHA, [dt(HOJE), dt(HOJE + 1), dt(HOJE - 1)], { em: c ? "C4" : "C3", nf: DMA, troca: { Q: c ? "C4, com o carimbo de Ctrl + ;" : "C3, com =HOJE()" } }); }
      return escreve(r, col(r, ["PROVA", "DIA", "FALTAM"], nomes(r, 3, ["Arco", "Lança", "Canto", "Escudo"]).map((g) => [g, HOJE + ent(r, 4, 70), ""]), "D", { "C3:C5": DMA }), "=C3-HOJE()", ["=HOJE()-C3", "=C3-" + HOJE], { alca: 1 });
    },
    desmonta(r, f) {
      const G = nomes(r, 4, GENTE), nasce = (m) => D(ent(r, 1985, 2009), m || ent(r, 1, 12), ent(r, 13, 28));
      if (f.turno) { const T = mistura(r, [H(12), H(ent(r, 6, 11), um(r, [0, 15, 30])), H(ent(r, 13, 20), um(r, [0, 15, 30])), H(ent(r, 7, 18), 45)]), F = (a, b, c) => "=SE(" + c + '<12;"' + a + '";"' + b + '")'; return escreve(r, col(r, ["NOME", "ENTROU", "TURNO"], G.map((g, i) => [g, T[i], ""]), "D", { "C3:C6": HM }), F("MANHÃ", "TARDE", "HORA(C3)"), [F("MANHÃ", "TARDE", "C3"), F("TARDE", "MANHÃ", "HORA(C3)")], { alca: 1 }); }
      if (f.conta) { const m = ent(r, 2, 11), M = ["", "", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro"][m], o = [m, m, m === 5 ? 6 : 5, um(r, [m, 12])], L = mistura(r, o).map((x, i) => [G[i], nasce(x), "=MONTH(C" + (3 + i) + ")"]), def = comF(r, ["NOME", "NASCEU", "MÊS"], L, "TOTAL", "", { "C3:C6": DMA }); ids("D", 3, 6).forEach((k) => { def.abas[0].tom[k] = "cheia"; }); def.cursor = "F3"; def.abas[0].tom.F3 = "destino"; const F = (a, b) => "=CONT.SE(" + a + ";" + b + ")"; return escreve(r, def, F("D3:D6", m), [F("D3:D6", '"' + M + '"'), F("C3:C6", m), "=SOMA(D3:D6)"], { x: { cols: 6, troca: { M } } }); }
      if (f.forma === "escolha") { if (f.hora) { const h = ent(r, 8, 21), m = um(r, [40, 45, 55]), def = vest(folha(r, ["NOME", "SAIU", "HORA"], [[G[0], H(h, m), ""]], "D3"), { C3: HM }); return quanto(r, def, "=HORA(C3)", [h + 1, m], { troca: { T: hm(H(h, m)) } }); } const v = nasce(), z = P.dataDeSerial(v), q = um(r, [["DIA", z.d, [z.m, z.a]], ["MÊS", z.m, [z.d, z.a]], ["ANO", z.a, [z.d, z.m]]]), def = vest(folha(r, ["NOME", "NASCEU", "DÁ"], [[G[0], v, ""]], "D3"), { C3: DMA }); return quanto(r, def, "=" + q[0] + "(C3)", q[2], { troca: { A: dt(v), F: "=" + q[0] + "(C3)" } }); }
      return escreve(r, col(r, ["NOME", "NASCEU", "MÊS"], G.map((g) => [g, nasce(), ""]), "D", { "C3:C6": DMA }), "=MÊS(C3)", ["=DIA(C3)", "=ANO(C3)"], { alca: 1 });
    },
    montaData(r, f) {
      const G = nomes(r, 3, GENTE), Q = (a, m, d) => "=DATA(" + a + ";" + m + ";" + d + ")", A = "ANO(C3)", M = "MÊS(C3)", d = "DIA(C3)", dia = (a) => D(a || um(r, [2025, 2026]), ent(r, 2, 12), ent(r, 13, 28));
      if (f.forma === "escolha") { const a = um(r, [2026, 2027]), n = um(r, [13, 14]), g = ent(r, 1, 12), def = vest(folha(r, ["DIA", "MÊS", "ANO", "DATA"], [[g, n, a, ""]], "E3"), {}); const z = (v) => (v < 10 ? "0" : "") + v; return mostra(r, def, "=DATA(D3;C3;B3)", ["#NÚM!", z(g) + "/12/" + a, z(g) + "/" + z(n - 12) + "/" + a], { nf: DMA, troca: { M: n, A: a } }); }
      if (f.primeiro) return escreve(r, col(r, ["QUEM", "COMPRA", "MÊS DE"], G.map((g) => [g, dia(), ""]), "D", { "C3:D5": DMA }), Q(A, M, 1), [Q(A, 1, d), Q(A, 1, M)], { alca: 1 });
      if (f.ano) return escreve(r, col(r, ["QUEM", "INÍCIO", "1 ANO"], G.map((g) => [g, dia(), ""]), "D", { "C3:D5": DMA }), Q(A + "+1", M, d), [Q(A, M + "+1", d), "=C3+1"], { alca: 1 });
      return escreve(r, col(r, ["DIA", "MÊS", "ANO", "DATA"], [1, 2, 3].map(() => [ent(r, 13, 28), ent(r, 1, 12), um(r, [2024, 2025, 2026]), ""]), "E", { "E3:E5": DMA }), "=DATA(D3;C3;B3)", ["=DATA(B3;C3;D3)", "=B3+C3+D3"], { alca: 1 });
    },
    semana(r, f) {
      const dom = 46376 + 7 * ent(r, 0, 9), S = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], X = (e, c, a, b) => "=SE(DIA.DA.SEMANA(" + e + ")" + c + ';"' + a + '";"' + b + '")', nf = { "C3:C5": DMA }, T = ["Feira", "Prova", "Treino", "Baile"];
      if (f.forma === "escolha") { const k = ent(r, 0, 6), n = k + 1, def = vest(folha(r, ["EVENTO", "DIA", "Nº"], [[um(r, T), dom + k, ""]], "D3"), { C3: DMA }); return f.dois ? quanto(r, def, "=DIA.DA.SEMANA(C3;2)", [n, k === 0 ? 0 : 7], { troca: { A: dt(dom + k), S: S[k] } }) : quanto(r, def, "=DIA.DA.SEMANA(C3)", [k || 7, n === 7 ? 6 : n + 1], { troca: { A: dt(dom + k), S: S[k] } }); }
      const K = mistura(r, f.fim ? [0, 6, ent(r, 1, 5)] : [0, 6, ent(r, 1, 5)]), L = nomes(r, 3, T).map((g, i) => [g, dom + K[i] + 7 * i, ""]);
      if (f.nome) { L.forEach((q, i) => { q[2] = "=C" + (3 + i); }); const def = vest(folha(r, ["EVENTO", "DIA", "CAI EM"], L, "D3", { selecao: "D3:D5" }), { "C3:D5": DMA }), G = { nf: "dddd", nome: "Personalizado: dddd" }; ids("D", 3, 5).forEach((k) => { def.abas[0].tom[k] = "destino"; }); return pede(def, [G], { baralho: mistura(r, [G, { nf: "mmmm", nome: "Personalizado: mmmm" }, { nf: "General", nome: "Geral" }, { nf: "dd", nome: "Personalizado: dd" }]) }); }
      return f.fim ? escreve(r, col(r, ["EVENTO", "DIA", "FOLGA?"], L, "D", nf), X("C3;2", ">5", "SIM", ""), [X("C3", ">5", "SIM", ""), X("C3;2", ">=5", "SIM", "")], { alca: 1 }) : escreve(r, col(r, ["EVENTO", "DIA", "LOJA"], L, "D", nf), X("C3", "=1", "FECHA", "ABRE"), [X("C3", "=7", "FECHA", "ABRE"), X("C3;2", "=1", "FECHA", "ABRE")], { alca: 1 });
    },
    vezes24(r, f) {
      const G = nomes(r, 3, GENTE), t = () => H(ent(r, 1, 8), um(r, [0, 30]));
      if (f.forma === "escolha") { if (f.geral) { const h = um(r, [6, 12, 18]), def = vest(folha(r, ["HORA", "POR DENTRO"], [[H(h), "=B3"]], "C3"), { "B3:C3": HM }); return mostra(r, def, { nf: "General", nome: "Geral" }, [String(h), "0," + h], { troca: { H: hm(H(h)) } }); } const h = ent(r, 1, 8), def = vest(folha(r, ["QUEM", "TEMPO", "HORAS"], [[G[0], H(h, 30), ""]], "D3"), { C3: HM }); return quanto(r, def, "=C3*24", [h + .3, h * 100 + 30], { troca: { T: hm(H(h, 30)) } }); }
      if (f.minuto) return escreve(r, col(r, ["LIGAÇÃO", "TEMPO", "MINUTOS"], [1, 2, 3].map((i) => ["nº " + i, H(ent(r, 0, 2), ent(r, 5, 55)), ""]), "D", { "C3:C5": HM }), "=C3*1440", ["=C3*60", "=C3*24"], { alca: 1 });
      return escreve(r, comF(r, ["QUEM", "TEMPO", "RECEBE"], G.map((g) => [g, t(), ""]), "HORA", um(r, [10, 12, 15, 20]), { "C3:C5": HM }), "=C3*24*$F$3", ["=C3*$F$3", "=C3/24*$F$3"], { alca: 1, x: { cols: 6 } });
    },
    viraNoite(r, f) {
      const G = nomes(r, 3, GENTE), noite = () => [H(ent(r, 20, 23), um(r, [0, 30])), H(ent(r, 4, 7), um(r, [0, 30]))], dia = () => [H(ent(r, 7, 9)), H(ent(r, 14, 18), um(r, [0, 30]))], cab = ["GUARDA", "ENTROU", "SAIU", "TEMPO"], n1 = noite();
      if (f.forma === "escolha") { const def = vest(folha(r, cab, [[G[0], n1[0], n1[1], ""]], "E3"), { "C3:D3": HM }), v = n1[1] - n1[0] + 1, o = { nf: HM, troca: { A: hm(n1[0]), B: hm(n1[1]) } }; return f.sem ? mostra(r, def, "=D3-C3", [hm(v), "-" + hm(1 - v)], o) : mostra(r, def, "=MOD(D3-C3;1)", ["########", hm(1 - v), hm(n1[1])], o); }
      if (f.chega) { const L = [1, 2, 3].map((i) => ["nº " + i, H(ent(r, i === 2 ? 21 : 6, i === 2 ? 23 : 14), um(r, [0, 30])), H(ent(r, 4, 7), um(r, [0, 30])), ""]); return escreve(r, col(r, ["CARROÇA", "SAI", "VIAGEM", "CHEGA"], mistura(r, L), "E", { "C3:E5": HM }), "=MOD(C3+D3;1)", ["=C3-D3", "=MOD(D3-C3;1)"], { alca: 1 }); }
      return escreve(r, col(r, cab, mistura(r, [n1, dia(), noite()]).map((t, i) => [G[i], t[0], t[1], ""]), "E", { "C3:E5": HM }), "=MOD(D3-C3;1)", ["=D3-C3", "=C3-D3"], { alca: 1 });
    }
  });

  CA1.BLOCOS.push({
    id: "E10", encontro: 10, nome: "Contar o tempo", titulo: "Relógio do Reino",
    comandos: {
      dataMenos: { nome: "Data menos data", licao: "e10-data-numero", teclas: "=D3-C3", golpe: ["Calendário", "corte", "Data - data"], bicho: "ogro", vilao: "Ogro do Calendário", outros: [["risquinho", "Risquinho dos Dias"]],
        faz: "Conta os dias entre duas datas, pulando mês e ano sem errar.", onde: "Duração de obra e tempo de atraso.", dica: "A data mais nova menos a mais antiga.", porque: "Por dentro, data é um número de dias. Por isso ela subtrai. Se aparecer 07/01/1900, mude o formato para Geral." },
      somaDias: { nome: "Somar dias a uma data", licao: "e10-somar-dias", teclas: "=C3+45", golpe: ["Prazo", "raio", "Data + dias"], bicho: "torre", vilao: "Torrinha dos Prazos", outros: [["guarda", "Guarda do Vencimento"]],
        faz: "Acha a data do vencimento, mesmo virando o mês ou o ano.", onde: "Validade, boleto e entrega.", dica: "Data mais um número de dias dá outra data.", porque: "O Excel sabe quantos dias tem cada mês. Some para ir adiante e tire para voltar." },
      hojeMuda: { nome: "Hoje: HOJE e Ctrl + ;", licao: "e10-hoje", teclas: "=HOJE(), Ctrl + ;", golpe: ["Agora", "chuva", "HOJE"], bicho: "fantasma", vilao: "Fantasma de Amanhã", outros: [["trocaletra", "Trocaletra do Carimbo"]],
        faz: "Põe a data de hoje, viva ou carimbada.", onde: "Contar quantos dias faltam e registrar uma chegada.", dica: "A data deve mudar amanhã ou ficar parada para sempre?", porque: "HOJE() muda todo dia: serve para contar prazo. Ctrl + ; carimba e fica: serve para registrar." },
      desmonta: { nome: "Tirar dia, mês, ano e hora", licao: "e10-desmontar", teclas: "=DIA, =MÊS, =ANO, =HORA", golpe: ["Fatiar", "corte", "MÊS"], bicho: "centolinha", vilao: "Centolinha dos Pedaços", outros: [["bruxa", "Bruxa dos Aniversários"]],
        faz: "Tira só o pedaço da data que interessa.", onde: "Aniversariantes do mês e turno de entrada.", dica: "Que pedaço você quer: o dia, o mês, o ano ou a hora?", porque: "Cada função tira um número. Março é 3, e não \"março\". HORA não arredonda." },
      montaData: { nome: "Montar uma data: DATA", licao: "e10-montar", teclas: "=DATA(ano;mês;dia)", golpe: ["Montagem", "raio", "DATA"], bicho: "bruxa", vilao: "Bruxa do Mês Treze", outros: [["meio", "Meio-a-Meio da Data"]],
        faz: "Junta ano, mês e dia em uma data de verdade.", onde: "Primeiro dia do mês e aniversário de contrato.", dica: "A ordem é ano; mês; dia, ao contrário do que se escreve.", porque: "DATA(ano;mês;dia). Se o mês passa de 12, vai para o ano seguinte." },
      semana: { nome: "Que dia da semana é", licao: "e10-dia-semana", teclas: "=DIA.DA.SEMANA(C3)", golpe: ["Domingo", "corte", "DIA.DA.SEMANA"], bicho: "placa", vilao: "Placa do Domingo", outros: [["repeteco", "Repeteco da Semana"]],
        faz: "Descobre em que dia da semana cai cada data.", onde: "Folga, plantão e prazo que cai no domingo.", dica: "Sem o ;2, a contagem começa no domingo: domingo é 1.", porque: "DIA.DA.SEMANA(data) dá 1 no domingo e 7 no sábado. Com ;2, segunda é 1 e domingo é 7." },
      vezes24: { nome: "Horas em número: vezes 24", licao: "e10-hora-fracao", teclas: "=C3*24", golpe: ["Dia cheio", "chuva", "* 24"], bicho: "senta", vilao: "Senta-em-Cima da Hora", outros: [["ogro", "Ogro do Salário Pequeno"]],
        faz: "Transforma 02:30 em 2,5 para poder multiplicar.", onde: "Pagamento por hora e conta de telefone.", dica: "O dia inteiro vale 1. Quantas horas cabem nele?", porque: "Hora é um pedaço do dia: 12:00 é 0,5. Vezes 24 dá horas, e vezes 1440 dá minutos." },
      viraNoite: { nome: "Turno que passa da meia-noite", licao: "e10-meia-noite", teclas: "=MOD(D3-C3;1)", golpe: ["Meia-noite", "raio", "MOD ;1"], bicho: "gosma", vilao: "Gosma da Meia-Noite", outros: [["oca", "Boca Oca do Turno"]],
        faz: "Conta certo o turno que começa em um dia e acaba no outro.", onde: "Vigia, ônibus da noite e horas de sono.", dica: "Hora negativa não aparece. O que faz o relógio dar a volta?", porque: "Saída menos entrada fica negativo quando passa da meia-noite. MOD(...;1) dá a volta e acha a duração." }
    },
    situacoes: {
      dataMenos: [
        { id: "10a1", tipo: "dataMenos", forma: "fazer", cfg: {}, cena: ["Cada obra tem INÍCIO e FIM."], pergunta: "Calcule quantos DIAS cada obra durou." },
        { id: "10a2", tipo: "dataMenos", forma: "escolha", cfg: {}, cena: ["De {A} até {B}, virando o mês. Vai entrar =D3-C3."], pergunta: "Quanto dá?", dica: "Conte até o fim do mês e depois some os dias do mês seguinte." },
        { id: "10a3", tipo: "dataMenos", forma: "escolha", cfg: { cara: 1 }, cena: ["A obra durou {N} dias, mas a célula DIAS está com formato de data."], pergunta: "O que aparece em E3?", dica: "O dia 1 do Excel é 01/01/1900." },
        { id: "10a4", tipo: "dataMenos", forma: "fazer", cfg: { geral: 1 }, cena: ["DIAS já está calculado, mas aparece como data de 1900."], pergunta: "Faça aparecer a quantidade de dias." }
      ],
      somaDias: [
        { id: "10b1", tipo: "somaDias", forma: "fazer", cfg: {}, cena: ["O PRAZO, em dias, está em F3 e vale para todos."], pergunta: "Calcule quando cada um vence." },
        { id: "10b2", tipo: "somaDias", forma: "escolha", cfg: {}, cena: ["A compra foi em {A}. Vai entrar =C3+{N}."], pergunta: "Que data aparece?", dica: "Fevereiro de 2026 e de 2027 tem 28 dias." },
        { id: "10b3", tipo: "somaDias", forma: "fazer", cfg: { antes: 1 }, cena: ["O convite sai {N} dias antes do evento."], pergunta: "Calcule o dia do CONVITE." },
        { id: "10b4", tipo: "somaDias", forma: "escolha", cfg: { ano: 1 }, cena: ["A compra foi em {A}. Vai entrar =C3+{N}."], pergunta: "Que data aparece?", dica: "Dezembro tem 31 dias. E o ano?" },
        { id: "10b5", forma: "situacao", roteiro: "e10-sit-biblioteca" }
      ],
      hojeMuda: [
        { id: "10c1", tipo: "hojeMuda", forma: "fazer", cfg: {}, cena: ["Hoje é 22/12/2026. A conta precisa valer amanhã também."], pergunta: "Calcule quantos dias FALTAM." },
        { id: "10c2", tipo: "hojeMuda", forma: "fazer", cfg: { carimbo: 1 }, cena: ["A {X} acabou de chegar. O registro não pode mudar nunca mais."], pergunta: "Registre a data em C4." },
        { id: "10c3", tipo: "hojeMuda", forma: "escolha", cfg: {}, cena: ["Hoje é 22/12/2026. Você abre o arquivo amanhã."], pergunta: "O que mostra {Q}?" },
        { id: "10c4", tipo: "hojeMuda", forma: "escolha", cfg: { falta: 1 }, cena: ["Hoje D3 mostra {N}, com =C3-HOJE(). Você abre o arquivo amanhã."], pergunta: "Quanto D3 mostra?" },
        { id: "10c5", tipo: "hojeMuda", forma: "escolha", cfg: { carim: 1 }, cena: ["Hoje é 22/12/2026. Você abre o arquivo amanhã."], pergunta: "O que mostra {Q}?" }
      ],
      desmonta: [
        { id: "10d1", tipo: "desmonta", forma: "fazer", cfg: {}, cena: ["Para agrupar por mês, a data inteira não serve."], pergunta: "Tire o MÊS de cada um." },
        { id: "10d2", tipo: "desmonta", forma: "escolha", cfg: {}, cena: ["A data é {A}. Vai entrar {F}."], pergunta: "Quanto dá?" },
        { id: "10d3", tipo: "desmonta", forma: "fazer", cfg: { conta: 1 }, cena: ["A coluna MÊS já foi tirada das datas."], pergunta: "Conte quem nasceu em {M}.", dica: "A coluna MÊS tem números, e não nomes." },
        { id: "10d4", tipo: "desmonta", forma: "fazer", cfg: { turno: 1 }, cena: ["Entrou antes do meio-dia, MANHÃ. Do meio-dia em diante, TARDE."], pergunta: "Escreva o TURNO.", dica: "A hora inteira é um pedaço do dia, menor que 1. Tire só o número da hora." },
        { id: "10d5", tipo: "desmonta", forma: "escolha", cfg: { hora: 1 }, cena: ["Saiu às {T}. Vai entrar =HORA(C3)."], pergunta: "Quanto dá?", dica: "HORA lê só o que vem antes dos dois pontos." }
      ],
      montaData: [
        { id: "10e1", tipo: "montaData", forma: "fazer", cfg: {}, cena: ["Dia, mês e ano vieram separados."], pergunta: "Monte a DATA." },
        { id: "10e2", tipo: "montaData", forma: "escolha", cfg: {}, cena: ["O mês veio como {M}, no ano {A}. Vai entrar =DATA(D3;C3;B3)."], pergunta: "O que aparece?", dica: "O ano tem 12 meses. O que passa disso vai para onde?" },
        { id: "10e3", tipo: "montaData", forma: "fazer", cfg: { primeiro: 1 }, cena: ["O relatório precisa do dia 1 do mês de cada compra."], pergunta: "Escreva o primeiro dia do mês." },
        { id: "10e4", tipo: "montaData", forma: "fazer", cfg: { ano: 1 }, cena: ["Cada contrato completa um ano no mesmo dia e no mesmo mês."], pergunta: "Ache essa data." },
        { id: "10e5", forma: "situacao", roteiro: "e10-sit-garantia" }
      ],
      semana: [
        { id: "10f1", tipo: "semana", forma: "fazer", cfg: {}, cena: ["No domingo a loja FECHA. Nos outros dias, ABRE."], pergunta: "Preencha a coluna LOJA." },
        { id: "10f2", tipo: "semana", forma: "escolha", cfg: {}, cena: ["{A} cai em {S}. Vai entrar =DIA.DA.SEMANA(C3)."], pergunta: "Que número aparece?" },
        { id: "10f3", tipo: "semana", forma: "fazer", cfg: { fim: 1 }, cena: ["Sábado e domingo são folga. Nos outros dias, a célula fica limpa."], pergunta: "Marque SIM nas folgas.", dica: "Com ;2, segunda é 1, sábado é 6 e domingo é 7." },
        { id: "10f4", tipo: "semana", forma: "fazer", cfg: { nome: 1 }, cena: ["CAI EM copia a data ao lado e está selecionada."], pergunta: "Mostre o nome do dia da semana.", dica: "d é dia, m é mês. Quatro letras mostram o nome inteiro.", porque: "O formato dddd mostra o nome do dia, e mmmm mostra o nome do mês. O valor continua sendo a data." },
        { id: "10f5", tipo: "semana", forma: "escolha", cfg: { dois: 1 }, cena: ["{A} cai em {S}. Vai entrar =DIA.DA.SEMANA(C3;2)."], pergunta: "Que número aparece?", dica: "Com ;2, a semana começa na segunda, que vale 1." }
      ],
      vezes24: [
        { id: "10g1", tipo: "vezes24", forma: "fazer", cfg: {}, cena: ["F3 tem o valor de uma HORA de trabalho."], pergunta: "Calcule quanto cada um RECEBE." },
        { id: "10g2", tipo: "vezes24", forma: "escolha", cfg: { geral: 1 }, cena: ["C3 mostra {H}. Você muda o formato para Geral."], pergunta: "Que número aparece?", dica: "O dia inteiro vale 1. Que parte do dia já passou?" },
        { id: "10g3", tipo: "vezes24", forma: "fazer", cfg: { minuto: 1 }, cena: ["A operadora cobra por minuto."], pergunta: "Calcule os MINUTOS de cada ligação.", dica: "Quantos minutos tem um dia inteiro? 24 vezes 60." },
        { id: "10g4", tipo: "vezes24", forma: "escolha", cfg: {}, cena: ["O tempo é {T}. Vai entrar =C3*24."], pergunta: "Quanto dá?", dica: "30 minutos são que parte de uma hora?" }
      ],
      viraNoite: [
        { id: "10h1", tipo: "viraNoite", forma: "fazer", cfg: {}, cena: ["Alguns guardas entram em um dia e saem no outro."], pergunta: "Calcule o TEMPO de cada turno." },
        { id: "10h2", tipo: "viraNoite", forma: "escolha", cfg: { sem: 1 }, cena: ["Entrou às {A} e saiu às {B}. Vai entrar =D3-C3."], pergunta: "O que aparece?", dica: "A saída é um número menor que a entrada. E hora negativa aparece?" },
        { id: "10h3", tipo: "viraNoite", forma: "fazer", cfg: { chega: 1 }, cena: ["Cada carroça tem a hora em que SAI e o tempo de VIAGEM."], pergunta: "Calcule a que horas cada uma CHEGA.", dica: "Chegada é saída mais viagem. O MOD tira o dia que sobrar." },
        { id: "10h4", tipo: "viraNoite", forma: "escolha", cfg: {}, cena: ["Entrou às {A} e saiu às {B}. Vai entrar =MOD(D3-C3;1)."], pergunta: "O que aparece?", dica: "Conte até a meia-noite e depois da meia-noite." },
        { id: "10h5", forma: "situacao", roteiro: "e10-sit-folha" }
      ]
    },
    fases: [
      { nome: "Pátio do Calendário", parte: "O tempo é número", reg: 0, lugar: 0, novos: ["dataMenos", "somaDias"], bichos: ["ogro", "torre", "risquinho"], lutas: [["dataMenos", "10a1", 0], ["dataMenos", "10a2", 1], ["somaDias", "10b1", 0], ["somaDias", "10b2", 1], ["dataMenos", "10a3", 1], ["somaSe", "*", 2], ["somaDias", "10b4", 1]], chefe: { nome: "Ogro do Calendário", bicho: "ogro", rodadas: [["dataMenos", "10a4"], ["somaDias", "10b3"], ["dataMenos", "*"]] } },
      { nome: "Portão do Dia Seguinte", parte: "O tempo é número", reg: 1, lugar: 9, novos: ["hojeMuda", "desmonta"], bichos: ["fantasma", "centolinha", "bruxa"], lutas: [["hojeMuda", "10c1", 0], ["hojeMuda", "10c3", 1], ["desmonta", "10d1", 0], ["desmonta", "10d2", 1], ["hojeMuda", "10c5", 1], ["contaSe", "*", 2], ["desmonta", "10d5", 1]], chefe: { nome: "Fantasma de Amanhã", bicho: "fantasma", rodadas: [["hojeMuda", "10c2"], ["desmonta", "10d3"], ["hojeMuda", "10c4"], ["somaDias", "10b5"]] } },
      { nome: "Oficina das Datas", parte: "Desmontar e montar", reg: 1, lugar: 1, novos: ["montaData", "semana"], bichos: ["bruxa", "placa", "meio"], lutas: [["montaData", "10e1", 0], ["montaData", "10e2", 1], ["semana", "10f1", 0], ["semana", "10f2", 1], ["montaData", "10e3", 1], ["escolheSe", "*", 2], ["semana", "10f5", 1]], chefe: { nome: "Bruxa do Mês Treze", bicho: "bruxa", rodadas: [["semana", "10f4"], ["montaData", "10e4"], ["semana", "10f3"], ["montaData", "10e5"]] } },
      { nome: "Torre da Meia-Noite", parte: "Contas com horas", reg: 2, lugar: 3, novos: ["vezes24", "viraNoite"], bichos: ["senta", "gosma", "oca"], lutas: [["vezes24", "10g1", 0], ["vezes24", "10g2", 1], ["viraNoite", "10h1", 0], ["viraNoite", "10h2", 1], ["vezes24", "10g4", 1], ["resto", "*", 2], ["viraNoite", "10h4", 1]], chefe: { nome: "Gosma da Meia-Noite", bicho: "gosma", rodadas: [["vezes24", "10g3"], ["viraNoite", "10h3"], ["desmonta", "10d4"], ["viraNoite", "10h5"]] } },
      { nome: "O Senhor das Horas", parte: "Tudo junto", reg: 3, lugar: 4, novos: [], bichos: ["ogro", "fantasma", "placa", "senta"], semNome: true, lutas: [["dataMenos", "*", 2], ["desmonta", "*", 2], ["limiteCel", "*", 2], ["semana", "*", 2], ["vezes24", "*", 2]], chefe: { nome: "Placa das Horas", bicho: "placa", rodadas: [["somaDias", "*"], ["hojeMuda", "*"], ["montaData", "*"], ["viraNoite", "*"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
