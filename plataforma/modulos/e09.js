// PALCO EXCEL · Encontro 09 · SOMASE, CONT.SE, MÉDIASE e formatação condicional (motor comum: motor.js)
// Etapas: Estilo Relâmpago 1 · Critério é tudo (10 mágicas) · Estilo Relâmpago 2 · Pista Ninja · Reflexão · Desafio (em breve)
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function fx(v, fns, re) { return function (c) { var u = U(); return u.eF(c.f) && u.igual(c.v, v) && [].concat(fns || []).every(function (n) { return u.temFn(c.f, n); }) && (!re || re.test(u.norm(c.f))); }; }

// ======================================================================= AQUECIMENTO · ESTILO RELÂMPAGO (SE da E08 + estilos, recuo, Limpar Formatos, abas agrupadas)
var LOJAS = ["LOJA 1 E09", "LOJA 2 E09", "LOJA 3 E09"];
function estilo(nomes) { // o Office.js devolve o nome interno (Good, Bad, Heading1...); aceitamos também o nome em português
  return { prep: function (ctx, ws, a) { var r = ws.getRange(a); r.load("style"); return r; },
    ok: function (c, q, h) { var s = U().semAcento(h.style).replace(/\s/g, ""); return nomes.indexOf(s) >= 0; } };
}
function recuo(txt, n) { return { prep: function (ctx, ws, a) { var r = ws.getRange(a); r.format.load("indentLevel"); return r; }, ok: function (c, q, h) { return U().igual(c.v, txt) && h.format.indentLevel === n; } }; }
function limpo(v) {
  return { prep: function (ctx, ws, a) { var r = ws.getRange(a); r.format.fill.load("color"); r.format.font.load("bold,color"); return r; },
    ok: function (c, q, h) { var f = String(h.format.fill.color || "").toUpperCase(); return U().igual(c.v, v) && (f === "" || f === "#FFFFFF") && !h.format.font.bold && /^#0{6}$/.test(String(h.format.font.color)); } };
}
function nasLojas(a, carrega, teste) { // confere o mesmo intervalo nas três abas agrupadas
  return { fora: "abas LOJA 1 a 3",
    prep: function (ctx) { return LOJAS.map(function (n) { var r = ctx.workbook.worksheets.getItemOrNullObject(n).getRange(a); carrega(r); return r; }); },
    ok: function (c, q, h) { return h.every(function (r) { try { return teste(r); } catch (e) { return false; } }); } };
}
function P(p, k, x) { x = x || {}; x.p = p; x.k = k; return x; }
function comPrep(d, a) { var p = d.prep; d.a = a; d.prep = p.length >= 3 ? function (ctx, ws) { return p(ctx, ws, a); } : p; return d; }
var AQ = {
  cod: 9, aba: "AQUECIMENTO E09", titulo: "ESTILO <span>RELÂMPAGO</span>", ic: "🎨",
  regra1: "Pedidos 1 a 4: fórmulas na coluna D (dados em G2:H7). Pedidos 5 a 9: formatação na própria célula D. Pedidos 10 a 12: nas abas LOJA 1, 2 e 3, agrupadas.",
  regra2: "Pedidos gêmeos, agora sem cola. Quantas vezes mais rápido você ficou?",
  dica: "Estilos de Célula ficam em Página Inicial › Estilos. Para agrupar abas, segure Ctrl e clique nas guias LOJA 1, 2 e 3; para desagrupar, clique numa guia de fora do grupo.",
  apoio: "Dados em G2:H7; as abas LOJA 1 a 3 foram criadas.",
  monta: async function (ws, ctx, n) {
    ws.getRange("G2:H7").values = [["ITEM", "VALOR"], ["NOTA", 8], ["LIMITE", 7], ["NOME", "Bia"], ["IDADE", 17], ["PONTOS", 9.5]];
    ws.getRange("G2:H2").format.fill.color = "#001838"; ws.getRange("G2:H2").format.font.color = "#FFFFFF"; ws.getRange("G2:H2").format.font.bold = true;
    ws.getRange("G3:H7").format.fill.color = "#E8EEF6"; ws.getRange("G3:G7").format.font.bold = true; ws.getRange("G:H").format.columnWidth = 70;
    var enf = ws.getRange("D13"); enf.values = [[n === 1 ? 2026 : 99]]; enf.format.fill.color = "#C00000"; enf.format.font.color = "#FFFF00"; enf.format.font.bold = true;
    for (var i = 0; i < LOJAS.length; i++) { var v = ctx.workbook.worksheets.getItemOrNullObject(LOJAS[i]); await ctx.sync(); if (!v.isNullObject) { v.delete(); await ctx.sync(); } }
    LOJAS.forEach(function (nome, i) { var l = ctx.workbook.worksheets.add(nome); l.getRange("B2:D5").values = [["PRODUTO", "QTD", "PREÇO"], ["Caneta", 10 + i, 2], ["Caderno", 4 + i, 15], ["Pasta", 2 + i, 8]]; });
    ws.activate();
  },
  pedidos: [[
    P("SE a NOTA (H3) for maior ou igual ao LIMITE (H4), \"PASSOU\"; senão, \"NÃO\"", ["=SE(", "H3>=H4", ";\"PASSOU\";\"NÃO\")"], { ok: fx("PASSOU", "IF") }),
    P("A IDADE (H6) é maior ou igual a 18?", ["=", "H6", ">=", "18"], { ok: fx(false, [], />=/) }),
    P("SE IDADE ≥ 18, \"ADULTO\"; senão SE IDADE ≥ 12, \"JOVEM\"; senão \"CRIANÇA\"", ["=SE(", "H6>=18", ";\"ADULTO\";SE(", "H6>=12", ";\"JOVEM\";\"CRIANÇA\"))"], { ok: fx("JOVEM", [], /IF\(.*IF\(/) }),
    P("(NOTA ≥ LIMITE) × 1: VERDADEIRO vira 1", ["=(", "H3>=H4", ")*1"], { ok: fx(1) }),
    comPrep(P("Estilo de célula BOM nesta célula (D9)", ["Página Inicial", "Estilos de Célula", "Bom"], estilo(["good", "bom"])), "D9"),
    comPrep(P("Estilo INCORRETO (o vermelho, ao lado do Bom) em D10", ["Estilos de Célula", "Incorreto"], estilo(["bad", "incorreto", "ruim"])), "D10"),
    comPrep(P("Estilo TÍTULO 1 em D11", ["Estilos de Célula", "Título 1"], estilo(["heading1", "titulo1"])), "D11"),
    comPrep(P("Digite Total em D12 e dê RECUO 2 (Aumentar Recuo duas vezes)", ["Total", "Enter", "Aumentar Recuo", "Aumentar Recuo"], recuo("Total", 2)), "D12"),
    comPrep(P("D13 veio enfeitada: LIMPAR FORMATOS sem apagar o 2026", ["Página Inicial", "Limpar", "Limpar Formatos"], limpo(2026)), "D13"),
    P("Agrupe LOJA 1, 2 e 3 (Ctrl+clique nas guias) e deixe B2:D2 em NEGRITO nas três", ["Ctrl+clique nas guias", "B2:D2", "Ctrl+N"], nasLojas("B2:D2", function (r) { r.format.font.load("bold"); }, function (r) { return r.format.font.bold === true; })),
    P("Ainda agrupadas: B2:D2 com uma cor de preenchimento nas três", ["Página Inicial", "Cor de Preenchimento"], nasLojas("B2:D2", function (r) { r.format.fill.load("color"); }, function (r) { var f = String(r.format.fill.color || "").toUpperCase(); return f !== "" && f !== "#FFFFFF"; })),
    P("Ainda agrupadas: digite TOTAL em E2 (vai para as três)", ["E2", "TOTAL", "Enter"], nasLojas("E2", function (r) { r.load("values"); }, function (r) { return U().igual(r.values[0][0], "TOTAL"); }))], [
    P("SE a IDADE (H6) for maior ou igual a 16, \"VOTA\"; senão, \"NÃO VOTA\"", null, { ok: fx("VOTA", "IF") }),
    P("Os PONTOS (H7) são maiores que 9?", null, { ok: fx(true, [], />/) }),
    P("SE PONTOS ≥ 9, \"OURO\"; senão SE PONTOS ≥ 7, \"PRATA\"; senão \"BRONZE\"", null, { ok: fx("OURO", [], /IF\(.*IF\(/) }),
    P("(IDADE ≥ 18) × 1", null, { ok: fx(0) }),
    comPrep(P("Estilo NEUTRO em D9", null, estilo(["neutral", "neutro"])), "D9"),
    comPrep(P("Estilo ENTRADA em D10", null, estilo(["input", "entrada"])), "D10"),
    comPrep(P("Estilo TÍTULO 2 em D11", null, estilo(["heading2", "titulo2"])), "D11"),
    comPrep(P("Digite Subtotal em D12 e dê RECUO 1", null, recuo("Subtotal", 1)), "D12"),
    comPrep(P("D13 veio enfeitada: LIMPAR FORMATOS sem apagar o 99", null, limpo(99)), "D13"),
    P("Agrupe LOJA 1, 2 e 3 e deixe B3:D3 em ITÁLICO nas três", null, nasLojas("B3:D3", function (r) { r.format.font.load("italic"); }, function (r) { return r.format.font.italic === true; })),
    P("Ainda agrupadas: B2:D2 com fonte VERMELHA (qualquer tom) nas três", null, nasLojas("B2:D2", function (r) { r.format.font.load("color"); }, function (r) { var c = String(r.format.font.color || "").toUpperCase(); return /^#[89A-F][0-9A-F][0-6][0-9A-F][0-6][0-9A-F]$/.test(c); })),
    P("Ainda agrupadas: digite MÉDIA em E3 (vai para as três)", null, nasLojas("E3", function (r) { r.load("values"); }, function (r) { return U().igual(r.values[0][0], "MÉDIA"); }))]]
};

// ======================================================================= CRITÉRIO É TUDO (10 mágicas)
var V9 = [["Norte", "Camiseta", 120], ["Sul", "Boné", 45], ["Norte", "Boné", 50], ["Leste", "Camiseta", 130], ["Sul", "Camiseta", 110], ["Norte", "Tênis", 300],
  ["Leste", "Boné", 40], ["Sul", "Tênis", 280], ["Norte", "Camiseta", 125], ["Leste", "Tênis", 320], ["Sul", "Boné", 55], ["Norte", "Meia", 20]];
var CAB9 = ["B4:D4", ["REGIÃO", "PRODUTO", "VALOR"]];
var SKU = [["CAM-P", 10], ["CAM-M", 14], ["BON-U", 8], ["CAM-G", 6], ["TEN-40", 3], ["TEN-42", 5], ["MEI-U", 20], ["TEN-38", 2]];
var PCT = V9.map(function (x) { return [x[2] / 100]; });
function escalaErrada(H) { var cf = H.r("D5:D16").conditionalFormats.add(Excel.ConditionalFormatType.colorScale);
  cf.colorScale.criteria = { minimum: { formula: null, type: Excel.ConditionalFormatColorCriterionType.lowestValue, color: "#F8696B" }, maximum: { formula: null, type: Excel.ConditionalFormatColorCriterionType.highestValue, color: "#63BE7B" } }; }
var MAGICAS = [
  { fim: 16, t: "CONTAR O QUE IMPORTA (CONT.SE)", antes: [["REGIÃO", "VALOR"], ["Norte", "120"], ["Sul", "45"]], depois: [["CONTAR", "QUANTOS"], ["Norte", "5"], ["Sul", "4"]],
    ops: ["Filtrou e contou as linhas na barra de status", "=CONT.SE(onde procurar; o que contar)", "Usou CONT.VALORES na coluna toda"], certa: 1,
    keys: ["=CONT.SE(", "B5:B16", ";", "\"Norte\"", ")"],
    passos: ["CONT.SE conta quantas células atendem a um critério: =CONT.SE(B5:B16;\"Norte\") conta as vendas do Norte.", "Selecione o intervalo com o mouse ou com Ctrl+Shift+↓ a partir de B5. Texto do critério vai entre aspas.", "Maiúscula não importa: \"norte\" também conta. Mas um espaço sobrando (\"Norte \") já faz a célula ficar de fora."],
    tarefa: "G5 = quantas vendas do Norte; G6 = quantas do Sul (CONT.SE).",
    cab: CAB9, vals: [["B5:D16", V9], ["F5:F6", [["Norte"], ["Sul"]]]], alvo: "G5:G6",
    conf: [{ a: "G5:G6", v: [[5], [4]], fn: "COUNTIF" }], sol: { "G5": "=COUNTIF(B5:B16,\"Norte\")", "G6": "=COUNTIF(B5:B16,\"Sul\")" } },
  { fim: 16, t: "SOMAR SÓ UMA PARTE (SOMASE)", antes: [["REGIÃO", "VALOR"], ["Norte", "120"], ["Sul", "45"]], depois: [["SOMAR", "TOTAL"], ["Norte", "615"], ["Camiseta", "485"]],
    ops: ["Somou com a calculadora só as linhas certas", "=SOMASE(onde está o critério; critério; o que somar)", "Classificou e usou Alt+= em pedaços"], certa: 1,
    keys: ["=SOMASE(", "B5:B16", ";\"Norte\";", "D5:D16", ")"],
    passos: ["SOMASE soma só as linhas que passam no critério: =SOMASE(B5:B16;\"Norte\";D5:D16) soma os valores do Norte.", "O critério pode estar em qualquer coluna: =SOMASE(C5:C16;\"Camiseta\";D5:D16) soma por produto.", "Os dois intervalos precisam ter o mesmo tamanho (5 a 16 e 5 a 16), senão a soma sai torta."],
    tarefa: "G5 = soma dos valores do Norte; G6 = soma dos valores de Camiseta (SOMASE).",
    cab: CAB9, vals: [["B5:D16", V9], ["F5:F6", [["Norte"], ["Camiseta"]]]], alvo: "G5:G6",
    conf: [{ a: "G5:G6", v: [[615], [485]], fn: "SUMIF" }], sol: { "G5": "=SUMIF(B5:B16,\"Norte\",D5:D16)", "G6": "=SUMIF(C5:C16,\"Camiseta\",D5:D16)" } },
  { fim: 16, t: "O CRITÉRIO NA CÉLULA", antes: [["REGIÃO", "TOTAL"], ["Norte", "?"], ["Sul", "?"]], depois: [["REGIÃO", "TOTAL"], ["Norte", "615"], ["Sul", "490"]],
    ops: ["Um SOMASE com \"Norte\", outro com \"Sul\"...", "SOMASE apontando para F5, com os intervalos travados ($)", "Copiou sem $ e corrigiu à mão"], certa: 1,
    keys: ["=SOMASE(", "B5:B16", "F4", ";", "F5", ";", "D5:D16", "F4", ")"],
    passos: ["Em vez de escrever \"Norte\" na fórmula, aponte para a célula com o nome: =SOMASE($B$5:$B$16;F5;$D$5:$D$16).", "Trave os dois intervalos com F4 e deixe F5 solto: ao copiar até G7, o critério desce (F6, F7) e os dados ficam parados.", "Sem o $, o intervalo desce junto e as últimas linhas da tabela ficam de fora do resumo."],
    tarefa: "G5:G7 = total de cada região escrita em F5:F7 (SOMASE com o critério na célula e os intervalos travados).",
    cab: CAB9, vals: [["B5:D16", V9], ["F5:F7", [["Norte"], ["Sul"], ["Leste"]]]], alvo: "G5:G7",
    conf: [{ a: "G5:G7", v: [[615], [490], [490]], fn: "SUMIF", re: /\$B\$\d+:\$B\$\d+.*\$D\$\d+:\$D\$\d+/ }], sol: { "G5:G7": "=SUMIF($B$5:$B$16,F5,$D$5:$D$16)" } },
  { fim: 16, t: "MAIOR QUE... NO CRITÉRIO", antes: [["VALOR"], ["120"], ["45"]], depois: [["ACIMA DE 100", ""], ["quantos", "7"], ["soma", "1.385"]],
    ops: ["Contou de olho os maiores que 100", "O operador vai no critério, entre aspas: \">100\"", "Usou um SE em cada linha e somou"], certa: 1,
    keys: ["=CONT.SE(", "D5:D16", ";\">100\")", "·", "=SOMASE(", "D5:D16", ";\">100\")"],
    passos: ["O critério também pode ser uma comparação, sempre entre aspas: =CONT.SE(D5:D16;\">100\") conta os valores acima de 100.", "Sem o terceiro argumento, o SOMASE soma o próprio intervalo do critério: =SOMASE(D5:D16;\">100\").", "Os operadores são os da E08: \">\", \"<\", \">=\", \"<=\" e \"<>\" (diferente)."],
    tarefa: "G5 = quantos valores acima de 100; G6 = soma dos valores acima de 100.",
    cab: CAB9, vals: [["B5:D16", V9], ["F5:F6", [["quantos > 100"], ["soma > 100"]]]], alvo: "G5:G6",
    conf: [{ a: "G5", v: 7, fn: "COUNTIF" }, { a: "G6", v: 1385, fn: "SUMIF" }], sol: { "G5": "=COUNTIF(D5:D16,\">100\")", "G6": "=SUMIF(D5:D16,\">100\")" } },
  { fim: 16, t: "O CRITÉRIO MONTADO COM &", antes: [["LIMITE", "200"], ["quantos", "?"], ["soma", "?"]], depois: [["LIMITE", "200"], ["quantos", "3"], ["soma", "900"]],
    ops: ["Escreveu \">G4\" entre aspas", "\">\"&G4: o operador entre aspas, a célula fora", "Trocou o número dentro da fórmula a cada mudança"], certa: 1,
    keys: ["=CONT.SE(", "D5:D16", ";", "\">\"", "&", "G4", ")"],
    passos: ["Para o critério acompanhar uma célula, cole o operador com a célula: =CONT.SE(D5:D16;\">\"&G4).", "Faça o mesmo no SOMASE: =SOMASE(D5:D16;\">\"&G4). Depois troque o LIMITE em G4 e veja os dois mudarem.", "Armadilha: \">G4\" (tudo entre aspas) procura o texto G4 e devolve 0."],
    tarefa: "G5 = quantos valores acima do LIMITE de G4; G6 = soma deles (critério \">\"&G4).",
    cab: CAB9, vals: [["B5:D16", V9], ["F4:G4", [["LIMITE", 200]]], ["F5:F6", [["quantos"], ["soma"]]]], alvo: "G5:G6",
    conf: [{ a: "G5", v: 3, fn: "COUNTIF", re: /&/ }, { a: "G6", v: 900, fn: "SUMIF", re: /&/ }], sol: { "G5": "=COUNTIF(D5:D16,\">\"&G4)", "G6": "=SUMIF(D5:D16,\">\"&G4)" } },
  { fim: 16, t: "MÉDIASE", antes: [["REGIÃO", "MÉDIA"], ["Norte", "?"], ["Leste", "?"]], depois: [["REGIÃO", "MÉDIA"], ["Norte", "123"], ["Leste", "163,33"]],
    ops: ["SOMASE dividido por 12", "=MÉDIASE(critério; F5; valores), com os intervalos travados", "MÉDIA da coluna inteira"], certa: 1,
    keys: ["=MÉDIASE(", "B5:B16", "F4", ";", "F5", ";", "D5:D16", "F4", ")"],
    passos: ["MÉDIASE tem a mesma forma do SOMASE e devolve a média só das linhas do critério: =MÉDIASE($B$5:$B$16;F5;$D$5:$D$16).", "Trave os intervalos com F4 e copie até G7: cada região ganha a sua média.", "Dividir o SOMASE por 12 erra: cada região tem uma quantidade diferente de vendas."],
    tarefa: "G5:G7 = média dos valores de cada região de F5:F7 (MÉDIASE, intervalos travados).",
    cab: CAB9, vals: [["B5:D16", V9], ["F5:F7", [["Norte"], ["Sul"], ["Leste"]]]], alvo: "G5:G7",
    conf: [{ a: "G5:G7", v: [[123], [122.5], [490 / 3]], fn: "AVERAGEIF" }], sol: { "G5:G7": "=AVERAGEIF($B$5:$B$16,F5,$D$5:$D$16)" } },
  { fim: 12, t: "CURINGAS * E ?", antes: [["CÓDIGO", "QTD"], ["CAM-P", "10"], ["TEN-40", "3"]], depois: [["CRITÉRIO", "RESULTADO"], ["CAM*", "3"], ["TEN-4?", "2"]],
    ops: ["Contou cada tamanho separado e somou", "* vale qualquer pedaço; ? vale uma letra só", "Usou Localizar para achar os códigos"], certa: 1,
    keys: ["=CONT.SE(", "B5:B12", ";\"CAM*\")", "·", "\"TEN-4?\""],
    passos: ["O asterisco vale qualquer quantidade de caracteres: =CONT.SE(B5:B12;\"CAM*\") conta todos os códigos que começam com CAM.", "Funciona no SOMASE também: =SOMASE(B5:B12;\"TEN*\";C5:C12) soma a quantidade de todos os tênis.", "A interrogação vale exatamente um caractere: \"TEN-4?\" pega TEN-40 e TEN-42, mas não TEN-38."],
    tarefa: "G5 = quantos códigos começam com CAM; G6 = soma da QTD dos TEN; G7 = quantos são TEN-4? (curinga ?).",
    cab: ["B4:C4", ["CÓDIGO", "QTD"]], vals: [["B5:C12", SKU], ["F5:F7", [["CAM* (quantos)"], ["TEN* (soma)"], ["TEN-4? (quantos)"]]]], alvo: "G5:G7",
    conf: [{ a: "G5", v: 3, fn: "COUNTIF", re: /\*/ }, { a: "G6", v: 10, fn: "SUMIF", re: /\*/ }, { a: "G7", v: 2, fn: "COUNTIF", re: /\?/ }],
    sol: { "G5": "=COUNTIF(B5:B12,\"CAM*\")", "G6": "=SUMIF(B5:B12,\"TEN*\",C5:C12)", "G7": "=COUNTIF(B5:B12,\"TEN-4?\")" } },
  { fim: 16, t: "A LISTA SE ESCREVE SOZINHA", antes: [["REGIÃO"], ["Norte"], ["Sul"], ["Norte"]], depois: [["LISTA", "TOTAL"], ["Leste", "490"], ["Norte", "615"]], semLO: true,
    ops: ["Copiou a coluna e Removeu Duplicatas", "=CLASSIFICAR(ÚNICO(B5:B16)) derrama a lista; F5# pega a lista inteira", "Digitou as regiões em ordem"], certa: 1,
    keys: ["=CLASSIFICAR(", "ÚNICO(", "B5:B16", "))", "·", "=SOMASE(", "B5:B16;", "F5#", ";D5:D16)"],
    passos: ["=ÚNICO(B5:B16) devolve cada região uma vez só e derrama para baixo; CLASSIFICAR em volta coloca em ordem alfabética.", "Em G5, =SOMASE(B5:B16;F5#;D5:D16): o # depois de F5 significa \"a lista inteira que derramou\", e os totais derramam junto.", "Se houver qualquer coisa no caminho da lista aparece #DESPEJAR!: apague o que está embaixo e a lista volta."],
    tarefa: "F5 = lista das regiões sem repetir, em ordem (CLASSIFICAR + ÚNICO); G5 = SOMASE de cada região da lista (use F5#).",
    cab: CAB9, vals: [["B5:D16", V9]], alvo: ["F5", "G5"],
    conf: [{ a: "F5", fn: ["UNIQUE", "SORT"] }, { a: "F5:F7", f: false, v: [["Leste"], ["Norte"], ["Sul"]] }, { a: "G5", fn: "SUMIF" }, { a: "G5:G7", f: false, v: [[490], [615], [490]] }] },
  { fim: 16, t: "PINTAR PELA REGRA", antes: [["VALOR"], ["300 (verde?)"], ["40 (vermelho?)"]], depois: [["VALOR"], ["300 em destaque"], ["40 normal"]], semLO: true,
    ops: ["Pintou à mão os maiores que 200", "Limpar Regras e Realçar Regras › É Maior do que 200", "Usou Classificar para juntar os maiores"], certa: 1,
    keys: ["Formatação Condicional", "Limpar Regras", "Realçar Regras", "É Maior do que", "200"],
    passos: ["A coluna D veio com uma regra errada (escala de cores). Selecione D5:D16 › Formatação Condicional › Limpar Regras › Limpar Regras das Células Selecionadas.", "Com D5:D16 ainda selecionado: Formatação Condicional › Realçar Regras das Células › É Maior do que › 200 › escolha uma cor.", "Pintar à mão não acompanha os dados. A regra repinta sozinha quando um valor muda. Gerenciar Regras mostra todas as regras da aba."],
    tarefa: "Em D5:D16: limpe a regra errada e realce os valores MAIORES QUE 200 (Realçar Regras das Células).",
    cab: CAB9, vals: [["B5:D16", V9]], monta: function (H) { escalaErrada(H); },
    extra: async function (H, ctx) { var t = await U().regrasCF(H, ctx, "D5:D16"); return t.indexOf("colorscale") < 0 && (t.indexOf("cellvalue") >= 0 || t.indexOf("custom") >= 0); } },
  { fim: 16, t: "BARRAS, CORES E ÍCONES", antes: [["VALOR", "% DA META"], ["300", "300%"], ["40", "40%"]], depois: [["VALOR", "% DA META"], ["▇▇▇ 300", "▲ 300%"], ["▏ 40", "▼ 40%"]], semLO: true,
    ops: ["Desenhou barras com o caractere |", "Barras de Dados em D e Conjunto de Ícones em E", "Inseriu um gráfico de barras"], certa: 1,
    keys: ["D5:D16", "Formatação Condicional", "Barras de Dados", "·", "E5:E16", "Conjunto de Ícones"],
    passos: ["Barras de Dados desenham uma barra dentro de cada célula, do tamanho do valor: bom para comparar tamanhos de uma olhada.", "Conjunto de Ícones separa em faixas (setas, sinais, estrelas): bom para dizer \"bom, médio, ruim\" sem ler número.", "Escalas de Cor pintam do menor ao maior. As três ficam em Formatação Condicional e se ajustam sozinhas quando os dados mudam."],
    tarefa: "Barras de Dados em D5:D16 e Conjunto de Ícones em E5:E16 (% da meta).",
    cab: ["B4:E4", ["REGIÃO", "PRODUTO", "VALOR", "% DA META"]], vals: [["B5:D16", V9], ["E5:E16", PCT]], nf: [["E5:E16", "0%"]],
    extra: async function (H, ctx) { var d = await U().regrasCF(H, ctx, "D5:D16"), e = await U().regrasCF(H, ctx, "E5:E16"); return d.indexOf("databar") >= 0 && e.indexOf("iconset") >= 0; } }
];
// ------------------------------------------------------------------ MODO FANTASMA: o PALCO faz cada comando na planilha real, desfaz e passa a vez
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
// gabarito (sol) na planilha: um = só a 1ª célula; tudo = a faixa inteira, copiada como a alça
function um(k, d, chave, ms) { return passo(k, d, async function (H, ctx, Mg) { PALCO.motor.u.escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, d, chaves, ms) { return passo(k, d, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); PALCO.motor.u.escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
var DEMOS = [
  [um(["=CONT.SE(", "B5:B16", ";", "\"Norte\"", ")"], "=CONT.SE(onde procurar; o que contar): quantas vendas são do Norte.", "G5"),
   tudo(["Enter"], "Em G6, o mesmo com \"Sul\".")],
  [um(["=SOMASE(", "B5:B16", ";\"Norte\";", "D5:D16", ")"], "=SOMASE(onde está o critério; critério; o que somar): só os valores do Norte.", "G5", 2800),
   tudo(["Enter"], "Em G6, o critério está em outra coluna: só as Camisetas.", ["G6"])],
  [um(["=SOMASE(", "B5:B16", "F4", ";", "F5", ";", "D5:D16", "F4", ")"], "O critério aponta para F5, e os dois intervalos ficam travados com F4.", "G5:G7", 2800),
   tudo(["Ctrl", "D"], "Desce até G7: o critério anda (F6, F7) e os dados ficam parados.")],
  [tudo(["=CONT.SE(", "D5:D16", ";\">100\")"], "O operador vai no critério, entre aspas: \">100\" conta os valores acima de 100.", ["G5"], 2600),
   tudo(["=SOMASE(", "D5:D16", ";\">100\")"], "Sem o terceiro argumento, o SOMASE soma o próprio intervalo.", ["G6"])],
  [tudo(["=CONT.SE(", "D5:D16", ";", "\">\"", "&", "G4", ")"], "\">\"&G4: o operador entre aspas, a célula fora. O critério acompanha o LIMITE.", ["G5"], 2800),
   tudo(["=SOMASE("], "O mesmo no SOMASE. Troque o LIMITE em G4 e veja os dois mudarem.", ["G6"])],
  [um(["=MÉDIASE(", "B5:B16", "F4", ";", "F5", ";", "D5:D16", "F4", ")"], "MÉDIASE tem a forma do SOMASE e devolve a média só das linhas do critério.", "G5:G7", 2800),
   tudo(["Ctrl", "D"], "Desce até G7: cada região com a sua média.")],
  [tudo(["=CONT.SE(", "B5:B12", ";\"CAM*\")"], "O * vale qualquer pedaço: CAM* pega todo código que começa com CAM.", ["G5"], 2600),
   tudo(["=SOMASE(", "\"TEN*\""], "No SOMASE também: TEN* soma a QTD de todos os tênis.", ["G6"]),
   tudo(["\"TEN-4?\""], "O ? vale UMA letra só: TEN-4? pega TEN-40 e TEN-42.", ["G7"])],
  [passo(["=CLASSIFICAR(", "ÚNICO(", "B5:B16", "))"], "=CLASSIFICAR(ÚNICO(B5:B16)): cada região uma vez, em ordem, derramando para baixo.", async function (H) { H.r("F5").formulas = [[PALCO.motor.u.desloca("=SORT(UNIQUE(B5:B16))", H.off)]]; H.r("F5").select(); }, 2800),
   passo(["=SOMASE(", "B5:B16;", "F5#", ";D5:D16)"], "Em G5, F5# é a lista inteira que derramou: os totais derramam junto.", async function (H) { H.r("G5").formulas = [[PALCO.motor.u.desloca("=SUMIF(B5:B16,F5#,D5:D16)", H.off)]]; H.r("G5").select(); }, 2800)],
  [passo(["Formatação Condicional", "Limpar Regras"], "Seleciona D5:D16 › Formatação Condicional › Limpar Regras: a escala de cores errada sai.", async function (H) { H.r("D5:D16").conditionalFormats.clearAll(); H.r("D5:D16").select(); }, 2400),
   passo(["Realçar Regras", "É Maior do que", "200"], "Realçar Regras das Células › É Maior do que › 200: a regra pinta sozinha e repinta quando o valor muda.", async function (H) {
     var cf = H.r("D5:D16").conditionalFormats.add(Excel.ConditionalFormatType.cellValue);
     cf.cellValue.format.fill.color = "#C6EFCE"; cf.cellValue.format.font.color = "#006100"; cf.cellValue.rule = { formula1: "200", operator: "GreaterThan" }; }, 2800)],
  [passo(["D5:D16", "Formatação Condicional", "Barras de Dados"], "VALOR › Barras de Dados: uma barra do tamanho de cada valor.", async function (H) { var cf = H.r("D5:D16").conditionalFormats.add(Excel.ConditionalFormatType.dataBar); cf.dataBar.positiveFormat.fillColor = "#1F3A5F"; H.r("D5:D16").select(); }, 2600),
   passo(["E5:E16", "Conjunto de Ícones"], "% DA META › Conjunto de Ícones: setas de bom, médio e ruim, sem ler número.", async function (H) { var cf = H.r("E5:E16").conditionalFormats.add(Excel.ConditionalFormatType.iconSet); cf.iconSet.style = "ThreeArrows"; H.r("E5:E16").select(); }, 2600)]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 9, aba: "COMANDO E09", titulo: "CRITÉRIO <span>É TUDO</span>", resumo: "CRITÉRIO É TUDO · seu resumo de SOMASE, CONT.SE, MÉDIASE e formatação condicional", magicas: MAGICAS, proxima: "o Estilo Relâmpago (rodada 2)" };

var PERG = ["Quando usar CONT.SE e quando usar SOMASE? Dê um exemplo de cada no seu dia a dia ou no trabalho.",
  "Por que é melhor deixar o critério numa célula (ou montado com &) do que escrito dentro da fórmula?",
  "Que formatação condicional (realce, barras, cores ou ícones) você usaria para mostrar um problema a um chefe? Por quê?",
  "O que o ÚNICO + CLASSIFICAR resolveu hoje que antes você faria à mão?"];

function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>09</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
// desafio em arquivo próprio, carregado só quando o aluno entra nele
var extras = {};
function extra(arq, titulo) {
  return function (c) {
    if (extras[arq]) { extras[arq](c); return; }
    R.innerHTML = PALCO.topo(titulo) + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/" + arq + "?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { extras[arq] = new Function("PALCO", js)(PALCO); extras[arq](c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e09 = { AQ: AQ, CMD: CMD };

PALCO.modulos[9] = {
  etapas: [
    { id: "aquec1", ic: "🎨", t: "Aquecimento · Estilo Relâmpago (rodada 1)", d: "SE da E08, estilos de célula, recuo, Limpar Formatos e abas agrupadas, com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🔎", t: "Critério é tudo", d: "10 mágicas: CONT.SE, SOMASE, MÉDIASE, curingas, ÚNICO e formatação condicional", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "aquec2", ic: "🔥", t: "Estilo Relâmpago (rodada 2)", d: "12 pedidos gêmeos, agora sem cola", min: 5, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec2", 2); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Critérios e cores", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e09_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "💧", t: "Desafio O MAPA DA ÁGUA", d: "7 camadas · desenhe o mapa de Nova Lagoa com CONT.SE, SOMASE, MÉDIASE, critério na célula, & e curingas, e a formatação condicional que se repinta sozinha", min: 70, abrir: extra("e09_mapa.js", "O MAPA <span>DA ÁGUA</span>") }]
};
