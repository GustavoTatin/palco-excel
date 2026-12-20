// PALCO EXCEL · Encontro 24 · PISTA NINJA DOS PAINÉIS (motor comum: motor.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA.
// Estações 1 a 5 (controles): o painel do bloco tem o VÍNCULO em C5 (e C6) e a LEITURA em E5 (e F5). O aluno desenha o controle à direita (coluna G),
// liga ao vínculo, escreve a leitura e deixa o controle na posição pedida. O PALCO confere o número da célula vinculada (que só o controle escreve,
// sem fórmula) e a fórmula da leitura. Estações 6 a 8 (gráficos novos): os dados ficam em B4 e o PALCO confere o tipo do gráfico novo do bloco.
// sol = a resposta (só para o guia do professor).
var u = PALCO.motor.u, C = PALCO.cabine24;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function cita(f, a, H) { return C.cita(f, u.desloca(a, H.off)); }
// obstáculo de controle. vinc = [[rótulo, "C5", alvo]], leit = [["E5", fns, alvo, nf?]] (alvo: número, texto ou lógico)
function ctl(e, t, keys, vinc, leit, sol, opc) {
  opc = opc || {};
  return { e: e, fim: opc.fim || 9, t: t, keys: keys, sol: sol, foco: "E5",
    monta: async function (H) {
      C.painel(H, vinc.map(function (v) { return [v[0], +v[1].slice(1)]; }), u.COR[e]);
      if (opc.dados) { H.r("H4:I4").values = [opc.dados[0]]; H.r("H4:I4").format.font.bold = true; H.r("H5:I" + (4 + opc.dados.length - 1)).values = opc.dados.slice(1); H.r("H5:I" + (4 + opc.dados.length - 1)).format.fill.color = "#F2F4F7";
        H.r("G4").values = [[""]]; H.r("K4").values = [["⬇ controle aqui (K5)"]]; H.r("K4").format.font.color = "#7F7F7F"; H.r("K4").format.font.italic = true; }
      if (leit.length) H.alvo(leit.map(function (l) { return l[0]; }).join(":").replace(/^(\w+):.*:(\w+)$/, "$1:$2"));
      leit.forEach(function (l) { if (l[3]) H.r(l[0]).numberFormat = [[l[3]]]; });
      if (leit.some(function (l) { return l[0] === "F5"; })) { H.r("F4").values = [[opc.f4 || "LEITURA 2"]]; H.r("F4").format.fill.color = u.COR[e]; H.r("F4").format.font.color = "#FFFFFF"; H.r("F4").format.font.bold = true; }
    },
    confere: async function (H, ctx) {
      var as = vinc.map(function (v) { return v[1]; }).concat(leit.map(function (l) { return l[0]; })), L = await C.lerA(H, ctx, as), n = vinc.length;
      for (var i = 0; i < n; i++) { var x = L[i], a = vinc[i][2]; if (C.eF(x.f) || (typeof a === "boolean" ? x.v !== a : !C.perto(x.v, a))) return false; }
      for (var j = 0; j < leit.length; j++) { var y = L[n + j], l = leit[j];
        if (!C.eF(y.f) || !(l[1] || []).every(function (fn) { return C.temFn(y.f, fn); })) return false;
        if (!vinc.some(function (v) { return cita(y.f, v[1], H); })) return false;
        if (typeof l[2] === "string" ? !C.mesmoTxt(y.v, l[2]) : typeof l[2] === "boolean" ? y.v !== l[2] : !C.perto(y.v, l[2], 1e-6)) return false;
        if (l[4] && !l[4].test(y.nf)) return false; }
      return true;
    } };
}
// obstáculo de gráfico: dados em B4 e o tipo do gráfico novo
function graf(e, t, keys, dados, testa, sol, fmt) {
  var n = dados.length, larg = dados[0].length, ult = String.fromCharCode(65 + larg);
  return { e: e, fim: Math.max(18, n + 5), graf: true, limpaGraf: true, t: t, keys: keys, sol: sol, foco: "B5",
    monta: async function (H) { H.r("B4:" + ult + (3 + n)).values = dados; C.cab4(H, dados[0], u.COR[e]); (fmt || []).forEach(function (x) { H.r(x[0] + "5:" + x[0] + (3 + n)).numberFormat = serie(n - 1, function () { return [x[1]]; }); }); },
    confere: async function (H, ctx) { var L = await C.graficos(H.ws, ctx, false); return L.filter(function (g) { return (H.antesGraf || []).indexOf(g.nome) < 0; }).some(testa); } };
}
function tipo(ch) { return function (g) { return C.eDoTipo(g, ch) || C.tipoIlegivel(g); }; }
var PROD = [["ITEM", "PREÇO"], ["Café", 6.5], ["Suco", 9], ["Sanduíche", 18], ["Salada", 22], ["Torta", 12.5], ["Água", 4], ["Wrap", 19.9], ["Pão de queijo", 7]];
var CIDP = [["CIDADE", "KM"], ["Campinas", 98], ["Santos", 77], ["Curitiba", 408], ["Rio de Janeiro", 434], ["Belo Horizonte", 586], ["Vitória", 882], ["Goiânia", 926], ["Londrina", 539]];
var LOJ = [["PRODUTO", "ESTOQUE"], ["Parafuso", 1250], ["Porca", 980], ["Arruela", 1430], ["Rebite", 310], ["Prego", 2200], ["Bucha", 640], ["Mola", 75], ["Pino", 420]];
var OBST = [
  // 1 · BARRA DE ROLAGEM
  ctl(0, "VOLUME DO RÁDIO: Barra de Rolagem (Mín 0, Máx 100, Vínculo C5). E5 = C5/100 em %. Deixe em 35%.", ["Desenvolvedor", "Inserir", "Barra de Rolagem", "Vínculo: C5", "=C5/100", "Ctrl+Shift+5"],
    [["🔊 VOLUME", "C5", 35]], [["E5", [], 0.35, "0%", /%/]], "Barra 0–100 com vínculo C5 na posição 35 · E5 =C5/100 (formato %)"),
  ctl(0, "ALTITUDE: Barra de Rolagem (Mín 0, Máx 80, Vínculo C5): cada passo vale 500 pés. E5 = C5*500. Deixe em 22.500 pés.", ["Barra de Rolagem", "Máx 80", "Vínculo: C5", "=C5*500"],
    [["🗻 ALTITUDE (pés)", "C5", 45]], [["E5", [], 22500, "#,##0"]], "Barra 0–80, vínculo C5 = 45 · E5 =C5*500"),
  ctl(0, "PREÇO DO LITRO: Barra de Rolagem (Mín 400, Máx 900, Vínculo C5). E5 = C5/100 em R$. Deixe em R$ 6,37.", ["?"],
    [["⛽ PREÇO (R$)", "C5", 637]], [["E5", [], 6.37, "#,##0.00"]], "Barra 400–900, vínculo C5 = 637 · E5 =C5/100"),
  // 2 · BOTÃO DE ROTAÇÃO
  ctl(1, "TEMPERATURA: Botão de Rotação (Mín 0, Máx 20, Vínculo C5). O controle não tem negativo: E5 = C5-10. Deixe em −3.", ["Inserir", "Botão de Rotação", "Mín 0 · Máx 20", "Vínculo: C5", "=C5-10"],
    [["🌡️ TEMPERATURA", "C5", 7]], [["E5", [], -3]], "Rotação 0–20, vínculo C5 = 7 · E5 =C5-10"),
  ctl(1, "FUSO HORÁRIO: Botão de Rotação (Mín 0, Máx 24, Vínculo C5). E5 = C5-12. Deixe em −3 (Brasília).", ["Botão de Rotação", "Máx 24", "Vínculo: C5", "=C5-12"],
    [["🕒 FUSO (UTC)", "C5", 9]], [["E5", [], -3]], "Rotação 0–24, vínculo C5 = 9 · E5 =C5-12"),
  ctl(1, "FLAP DE 5 EM 5 GRAUS: Botão de Rotação (Mín 0, Máx 18, Vínculo C5). E5 = C5*5-45 (de −45° a +45°). Deixe em +15°.", ["?"],
    [["🪽 FLAP (graus)", "C5", 12]], [["E5", [], 15]], "Rotação 0–18, vínculo C5 = 12 · E5 =C5*5-45"),
  // 3 · CAIXA DE SELEÇÃO
  ctl(2, "WI-FI A BORDO: Caixa de Seleção (Vínculo C5). E5 = SE(C5;\"LIGADO\";\"DESLIGADO\"). Deixe LIGADO.", ["Inserir", "Caixa de Seleção", "Vínculo: C5", "=SE(C5;\"LIGADO\";\"DESLIGADO\")"],
    [["📶 WI-FI", "C5", true]], [["E5", ["IF"], "LIGADO"]], "Caixa marcada, vínculo C5 = VERDADEIRO · E5 =SE(C5;\"LIGADO\";\"DESLIGADO\")"),
  ctl(2, "BAGAGEM EXTRA: Caixa de Seleção (Vínculo C5). E5 = SE(C5;150;0), a taxa em R$. Deixe marcada.", ["Caixa de Seleção", "Vínculo: C5", "=SE(C5;150;0)"],
    [["🧳 BAGAGEM EXTRA", "C5", true]], [["E5", ["IF"], 150, "#,##0.00"]], "Caixa marcada (C5 = VERDADEIRO) · E5 =SE(C5;150;0)"),
  ctl(2, "CHECK-LIST: Caixas PORTAS (Vínculo C5) e CINTOS (Vínculo C6). E5 = SE(E(C5;C6);\"DECOLAR\";\"ESPERE\"). Marque as duas e depois desmarque CINTOS.", ["?"],
    [["🚪 PORTAS", "C5", true], ["🔒 CINTOS", "C6", false]], [["E5", ["IF", "AND"], "ESPERE"]], "C5 = VERDADEIRO, C6 = FALSO (desmarcada depois de marcada) · E5 =SE(E(C5;C6);\"DECOLAR\";\"ESPERE\")"),
  // 4 · BOTÕES DE OPÇÃO
  ctl(3, "ASSENTO: 3 Botões de Opção (JANELA, MEIO, CORREDOR), todos com Vínculo C5. E5 = ESCOLHER(C5;\"JANELA\";\"MEIO\";\"CORREDOR\"). Marque CORREDOR.", ["Inserir", "Botão de Opção", "Vínculo: C5", "=ESCOLHER(C5;…)"],
    [["💺 ASSENTO", "C5", 3]], [["E5", ["CHOOSE"], "CORREDOR"]], "3º botão marcado (C5 = 3) · E5 =ESCOLHER(C5;\"JANELA\";\"MEIO\";\"CORREDOR\")"),
  ctl(3, "PAGAMENTO: 4 Botões de Opção (PIX, DÉBITO, CRÉDITO, BOLETO), Vínculo C5. E5 = ESCOLHER(C5;0;0;0,05;0,02), a taxa em %. Marque CRÉDITO.", ["Botão de Opção", "Vínculo: C5", "=ESCOLHER(C5;0;0;0,05;0,02)"],
    [["💳 PAGAMENTO", "C5", 3]], [["E5", ["CHOOSE"], 0.05, "0%"]], "3º botão (C5 = 3) · E5 =ESCOLHER(C5;0;0;0,05;0,02)"),
  ctl(3, "DOIS GRUPOS: Caixa de Grupo TURNO com 2 opções (MANHÃ, TARDE) e Vínculo C5; Caixa de Grupo PISTA com 2 opções (NORTE, SUL) e Vínculo C6. E5 = ESCOLHER(C6;\"NORTE\";\"SUL\"). Marque TARDE e SUL.", ["?"],
    [["🌅 TURNO", "C5", 2], ["🛬 PISTA", "C6", 2]], [["E5", ["CHOOSE"], "SUL"]], "Duas Caixas de Grupo (sem elas os 4 botões viram um grupo só): C5 = 2, C6 = 2 · E5 =ESCOLHER(C6;\"NORTE\";\"SUL\")"),
  // 5 · CAIXA DE COMBINAÇÃO
  ctl(4, "CARDÁPIO: Caixa de Combinação (Entrada H5:H12, Vínculo C5). E5 = ÍNDICE(H5:H12;C5). Escolha Torta.", ["Inserir", "Caixa de Combinação", "Entrada: H5:H12", "Vínculo: C5", "=ÍNDICE(H5:H12;C5)"],
    [["🍽️ ITEM", "C5", 5]], [["E5", ["INDEX"], "Torta"]], "Torta = posição 5 · E5 =ÍNDICE(H5:H12;C5)", { dados: PROD }),
  ctl(4, "VIAGEM: Caixa de Combinação (Entrada H5:H12, Vínculo C5). E5 = a cidade e F5 = os KM, as duas com ÍNDICE. Escolha Vitória.", ["Caixa de Combinação", "Vínculo: C5", "=ÍNDICE(H5:H12;C5)", "=ÍNDICE(I5:I12;C5)"],
    [["🧭 DESTINO", "C5", 6]], [["E5", ["INDEX"], "Vitória"], ["F5", ["INDEX"], 882]], "Vitória = posição 6 · E5 =ÍNDICE(H5:H12;C5) · F5 =ÍNDICE(I5:I12;C5)", { dados: CIDP, f4: "KM" }),
  ctl(4, "ALMOXARIFADO: Caixa de LISTAGEM (Desenvolvedor › Inserir › Caixa de Listagem), Entrada H5:H12, Vínculo C5. E5 = o produto e F5 = o estoque. Escolha Mola.", ["?"],
    [["🔩 PRODUTO", "C5", 7]], [["E5", ["INDEX"], "Mola"], ["F5", ["INDEX"], 75]], "Caixa de Listagem, Mola = posição 7 · E5 =ÍNDICE(H5:H12;C5) · F5 =ÍNDICE(I5:I12;C5)", { dados: LOJ, f4: "ESTOQUE" }),
  // 6 · COMBINAÇÃO COM EIXO SECUNDÁRIO
  graf(5, "VENDAS E MARGEM: Gráfico de Combinação de B4:D10, VENDAS em colunas e MARGEM em linha no eixo secundário.", ["B4:D10", "Inserir", "Gráfico de Combinação", "Linha no Eixo Secundário"],
    [["MÊS", "VENDAS", "MARGEM"], ["jan", 42000, 0.18], ["fev", 39500, 0.16], ["mar", 45800, 0.21], ["abr", 47200, 0.22], ["mai", 51000, 0.19], ["jun", 55300, 0.24]], C.eCombinacao, "Inserir › Combinação › Coluna Clusterizada - Linha no Eixo Secundário", [["C", "#,##0"], ["D", "0%"]]),
  graf(5, "CHUVA E TEMPERATURA: Combinação de B4:D16, CHUVA em colunas e TEMPERATURA em linha no eixo secundário.", ["B4:D16", "Gráfico de Combinação", "Eixo Secundário"],
    [["MÊS", "CHUVA (mm)", "TEMPERATURA (°C)"]].concat([["jan", 250, 25], ["fev", 215, 25.4], ["mar", 160, 24.8], ["abr", 75, 22.9], ["mai", 70, 20.6], ["jun", 55, 19.3], ["jul", 45, 18.8], ["ago", 40, 20], ["set", 80, 20.9], ["out", 125, 22.1], ["nov", 145, 23.2], ["dez", 200, 24.4]]),
    C.eCombinacao, "Combinação: CHUVA coluna, TEMPERATURA linha no eixo secundário"),
  graf(5, "VISITAS E CONVERSÃO: Combinação de B4:D11 com as VISITAS em colunas e a CONVERSÃO (em %) em linha no eixo secundário.", ["?"],
    [["SEMANA", "VISITAS", "CONVERSÃO"], ["S1", 1820, 0.021], ["S2", 2105, 0.019], ["S3", 1990, 0.025], ["S4", 2480, 0.028], ["S5", 2760, 0.024], ["S6", 3010, 0.031], ["S7", 2895, 0.029]], C.eCombinacao,
    "Combinação: VISITAS coluna, CONVERSÃO linha no eixo secundário", [["D", "0.0%"]]),
  // 7 · CASCATA, FUNIL E MAPA DE ÁRVORE
  graf(6, "O CAIXA DO MÊS: Gráfico de Cascata de B4:C10 (SALDO FINAL definido como total).", ["B4:C10", "Inserir", "Cascata", "Definir como total"],
    [["ITEM", "R$"], ["SALDO INICIAL", 8000], ["VENDAS", 12500], ["COMPRAS", -6300], ["SALÁRIOS", -5200], ["IMPOSTOS", -1400], ["SALDO FINAL", 7600]], tipo("cascata"), "Inserir › Cascata; na última barra, Definir como total", [["C", "#,##0"]]),
  graf(6, "O FUNIL DE VENDAS: Gráfico de Funil de B4:C9.", ["B4:C9", "Inserir", "Funil"],
    [["ETAPA", "PESSOAS"], ["Viram o anúncio", 5200], ["Clicaram", 1480], ["Pediram orçamento", 410], ["Negociaram", 160], ["Compraram", 72]], tipo("funil"), "Inserir › Funil"),
  graf(6, "O ESTOQUE POR CATEGORIA: Mapa de Árvore de B4:C11.", ["?"],
    [["CATEGORIA", "R$ EM ESTOQUE"], ["Ferramentas", 18400], ["Parafusos", 6200], ["Tintas", 9800], ["Elétrica", 12300], ["Hidráulica", 7400], ["Jardim", 3900], ["EPI", 5100]], tipo("arvore"), "Inserir › Hierarquia › Mapa de Árvore"),
  // 8 · HISTOGRAMA, CAIXA ESTREITA E PARETO
  graf(7, "NOTAS DA TURMA: Histograma de B4:B28.", ["B4:B28", "Inserir", "Gráfico Estatístico", "Histograma"],
    [["NOTA"]].concat([7.5, 6, 8.2, 9, 5.5, 7, 6.8, 8.8, 4.9, 7.3, 9.4, 6.1, 7.7, 8, 5.8, 6.6, 9.1, 7.9, 6.4, 8.5, 7.1, 5.2, 8.3, 7.6].map(function (x) { return [x]; })), function (g) { return C.eDoTipo(g, "histograma") || C.eDoTipo(g, "pareto") || C.tipoIlegivel(g); }, "Inserir › Gráfico Estatístico › Histograma"),
  graf(7, "TEMPO DE ATENDIMENTO: Caixa e Caixa Estreita de B4:C24 (um caixa por TURNO).", ["B4:C24", "Inserir", "Gráfico Estatístico", "Caixa e Caixa Estreita"],
    [["TURNO", "MINUTOS"]].concat(serie(20, function (i) { return [i % 2 ? "Tarde" : "Manhã", [6, 9, 7, 12, 5, 8, 11, 14, 6, 10, 7, 9, 31, 13, 8, 11, 6, 15, 9, 12][i]]; })), tipo("caixa"), "Inserir › Gráfico Estatístico › Caixa e Caixa Estreita"),
  graf(7, "RECLAMAÇÕES: Gráfico de Pareto de B4:C10 (o que resolve 80% dos problemas).", ["?"],
    [["MOTIVO", "RECLAMAÇÕES"], ["Atraso", 148], ["Bagagem", 63], ["Comida", 22], ["Assento", 41], ["Atendimento", 18], ["Wi-Fi", 9]], function (g) { return C.eDoTipo(g, "pareto") || C.eDoTipo(g, "histograma") || C.tipoIlegivel(g); }, "Inserir › Gráfico Estatístico › Pareto")
];
if (PALCO.teste) PALCO.teste.pista24 = { OBST: OBST };

return {
  cod: 24, obst: OBST,
  estacoes: ["BARRA DE ROLAGEM", "BOTÃO DE ROTAÇÃO", "CAIXA DE SELEÇÃO", "BOTÕES DE OPÇÃO", "COMBINAÇÃO E LISTAGEM", "EIXO SECUNDÁRIO", "CASCATA, FUNIL E ÁRVORE", "ESTATÍSTICOS"],
  emo: ["🎚️", "🔃", "☑️", "🔘", "📋", "📊", "🌊", "📶"],
  regra: "Estações 1 a 5: desenhe o controle à direita do bloco, ligue ao VÍNCULO (C5 e C6), escreva a LEITURA em E5 (e F5) e deixe o controle na posição pedida. O vínculo só vale escrito pelo controle (nada de fórmula). Estações 6 a 8: o gráfico do tipo pedido, feito com os dados do bloco.",
  aviso: { ic: "✈️", t: "Desafio: O SIMULADOR DE VOO", d: "Você monta cada instrumento da cabine com controles de formulário e pilota: a torre dá os comandos, você mexe só nos controles e os instrumentos têm que mostrar o que a torre pediu.",
    msg: "Próxima parada: a Reflexão. Depois, o desafio O Simulador de Voo (🎧 use fone)." }
};
