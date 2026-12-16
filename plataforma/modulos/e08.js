// PALCO EXCEL · Encontro 08 · Operadores lógicos, SE e SE aninhado (motor comum: motor.js)
// Etapas: Decisão Relâmpago (aquecimento, uma rodada só) · O Excel decide (10 mágicas) · Pista Ninja · Reflexão · Desafio A ORQUESTRA DE UMA PLANILHA SÓ (e08_orquestra.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026 (aplicado à E08 em 15/12/2026): ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function col(v) { return v.map(function (x) { return [x]; }); }
function fx(v, fns, re) { return function (c) { var u = U(); return u.eF(c.f) && u.igual(c.v, v) && [].concat(fns || []).every(function (n) { return u.temFn(c.f, n); }) && (!re || re.test(u.norm(c.f))); }; }
var NOMES = ["Ana", "Bia", "Caio", "Davi", "Eva", "Gil"];
function linhas(v) { return v.map(function (x, i) { return [NOMES[i], x]; }); }

// ======================================================================= AQUECIMENTO · DECISÃO RELÂMPAGO (os comandos NOVOS da E08, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista, antes das 10 mágicas (sem revisão da E07 e sem rodada 2: o professor pediu em 15/12/2026, padrão da E13/E14/E15).
// Os pedidos seguem a ordem das mágicas: comparação, <>, a fronteira > x >=, SE, SE com $, SE com conta, SE com "", SE dentro de SE, VERDADEIRO = 1 e maiúscula/&.
// Os dados ficam em H4:I13 (a resposta de cada pedido vai na coluna D).
var AQ = {
  cod: 8, aba: "AQUECIMENTO E08", titulo: "DECISÃO <span>RELÂMPAGO</span>", ic: "🎯", t3: 300, t2: 480, linhas: 20,
  regra1: "Os comandos novos da aula, juntos com o professor: comparações, SE, \"\", SE dentro de SE e VERDADEIRO = 1. Cada pedido vira uma FÓRMULA na coluna D; os dados estão em H4:I13.",
  dica: "Comparação é pergunta de sim ou não (VERDADEIRO ou FALSO). No SE, o ; separa a pergunta, o que fazer se SIM e o que fazer se NÃO. Texto vai entre aspas.",
  apoio: "Os dados estão em H4:I13. O pedido 7 TEM que ficar vazio: é de propósito.",
  monta: async function (ws, ctx) {
    ws.getRange("H3").values = [["🚦 O QUE O EXCEL VAI JULGAR"]]; ws.getRange("H3").format.font.bold = true; ws.getRange("H3").format.font.color = "#A0442F";
    ws.getRange("H4:I13").values = [["ITEM", "VALOR"], ["NOTA", 7], ["MÍNIMA", 6], ["VENDA", 1200], ["META", 1000], ["COMPRA", 350], ["VENDAS", 0], ["PONTOS", 8], ["RESPOSTA", "Sim"], ["NOME", "Bia"]];
    ws.getRange("H4:I4").format.fill.color = "#001838"; ws.getRange("H4:I4").format.font.color = "#FFFFFF"; ws.getRange("H4:I4").format.font.bold = true;
    ws.getRange("H5:I13").format.fill.color = "#E8EEF6"; ws.getRange("H5:H13").format.font.bold = true;
    ws.getRange("H:H").format.columnWidth = 80; ws.getRange("I:I").format.columnWidth = 70; ws.getRange("G:G").format.columnWidth = 14;
    await ctx.sync();
  },
  pedidos: [[
    { p: "A VENDA bateu a META? (uma comparação responde VERDADEIRO ou FALSO)", k: ["=", "I7", ">=", "I8"], ok: fx(true, [], /^=(?!.*IF\().*(>=|<=)/) },
    { p: "A VENDA é DIFERENTE da META?", k: ["=", "I7", "<>", "I8"], ok: fx(true, [], /<>/) },
    { p: "A NOTA é MAIOR que 7? (sem o igual: 7 não é maior que 7)", k: ["=", "I5", ">", "7"], ok: fx(false, [], /\$?I\$?5>7(?![0-9.,])|7<\$?I\$?5/) },
    { p: "SE a NOTA for 7 ou mais, \"APROVADO\"; senão, \"RECUPERAÇÃO\"", k: ["=SE(", "I5>=7", ";", "\"APROVADO\"", ";", "\"RECUPERAÇÃO\"", ")"], ok: fx("APROVADO", "IF", />=|<=/) },
    { p: "SE a NOTA for maior ou igual à MÍNIMA travada ($I$6), \"PASSA\"; senão, \"NÃO PASSA\"", k: ["=SE(", "I5>=", "I6", "F4", ";\"PASSA\";\"NÃO PASSA\")"], ok: fx("PASSA", "IF", /\$I\$6/) },
    { p: "SE com conta: a COMPRA a partir de 200 paga COMPRA × 0,9; abaixo disso, a própria COMPRA", k: ["=SE(", "I9>=200", ";", "I9*0,9", ";", "I9", ")"], ok: fx(315, "IF") },
    { p: "O SE que se cala: VENDAS maior que 0 dá VENDAS × 50; senão, vazio (\"\")", k: ["=SE(", "I10>0", ";", "I10*50", ";", "\"\"", ")"], ok: fx("", "IF", /""/) },
    { p: "SE dentro de SE: PONTOS 9 ou mais \"OURO\"; 7 ou mais \"PRATA\"; senão \"BRONZE\"", k: ["=SE(", "I11>=9", ";\"OURO\";", "SE(", "I11>=7", ";\"PRATA\";\"BRONZE\"))"], ok: fx("PRATA", "IF", /IF\(.*IF\(/) },
    { p: "VERDADEIRO vale 1: (VENDA >= META) vezes 1", k: ["=(", "I7>=I8", ")*1"], ok: fx(1, [], /^=(?!.*IF\().*[<>=]/) },
    { p: "Quantos testes deram VERDADEIRO? (NOTA >= MÍNIMA) + (VENDA >= META)", k: ["=(", "I5>=I6", ")+(", "I7>=I8", ")"], ok: fx(2, [], /^=(?!.*IF\().*[<>=].*\+.*[<>=]/) },
    { p: "Maiúscula não muda nada: a RESPOSTA (Sim) é igual a \"sim\"?", k: ["=", "I12", "=", "\"sim\""], ok: fx(true, [], /="SIM"|"SIM"=/) },
    { p: "SE a RESPOSTA for \"sim\", o NOME & \" confirmada\"; senão, o NOME & \" fora da lista\"", k: ["=SE(", "I12=\"sim\"", ";", "I13&\" confirmada\"", ";", "I13&\" fora da lista\"", ")"], ok: fx("Bia confirmada", "IF", /&/) }]]
};

// ======================================================================= O EXCEL DECIDE (10 mágicas)
var V8 = [["Ana", 1200, 1000], ["Bia", 950, 1000], ["Caio", 1000, 1000], ["Davi", 1500, 1200], ["Eva", 800, 900], ["Gil", 1300, 1300]];
var P2 = [[5, 5], [3, 8], [10, 2]];
var N3 = [7, 6.9, 8, 7, 10, 5], N4 = [8, 5.5, 7, 9, 6.9, 7.5], N5 = [6, 5.5, 7, 4, 6.5, 8], N6 = [150, 200, 350, 199.9, 500, 80], N7 = [3, 0, 5, "", 2, 0], N8 = [9.5, 7, 6.5, 9, 8.2, 3];
var R10 = ["SIM", "não", "Sim", "sim", "NÃO", "talvez"];
var MAGICAS = [
  { fim: 10, t: "A PERGUNTA DE SIM OU NÃO", antes: [["VENDA", "META", "BATEU?"], ["1.200", "1.000", "?"], ["950", "1.000", "?"]], depois: [["VENDA", "META", "BATEU?"], ["1.200", "1.000", "VERDADEIRO"], ["950", "1.000", "FALSO"]],
    ops: ["Olhou linha por linha e digitou VERDADEIRO", "Uma comparação: =C5>=D5 responde sozinha", "Pintou de verde quem bateu"], certa: 1,
    keys: ["=", "C5", ">=", "D5", "Enter", "Ctrl+D"],
    passos: ["Toda comparação é uma pergunta de sim ou não: =C5>=D5 responde VERDADEIRO (bateu a meta) ou FALSO.", "Escreva em E5, aperte Enter, selecione E5:E10 e use Ctrl+D para descer a pergunta para todos.", "Você não digita VERDADEIRO nem FALSO: quem responde é o Excel, e a resposta muda sozinha quando a venda muda."],
    tarefa: "E5:E10 = a VENDA bateu a META? (=C5>=D5, copiado para baixo)",
    cab: ["B4:E4", ["VENDEDOR", "VENDA", "META", "BATEU A META?"]], vals: [["B5:D10", V8]], alvo: "E5:E10",
    conf: [{ a: "E5:E10", v: function (i) { return V8[i][1] >= V8[i][2]; }, re: />=/ }], sol: { "E5:E10": "=C5>=D5" } },
  { fim: 7, t: "OS SEIS OPERADORES", antes: [["A", "B", "A<>B"], ["5", "5", "?"], ["3", "8", "?"]], depois: [["A", "B", "A<>B"], ["5", "5", "FALSO"], ["3", "8", "VERDADEIRO"]],
    ops: ["Decorou a tabela de respostas", "Operadores = <> > < >= <= comparando B com C", "Usou a função SE em todas"], certa: 1,
    keys: ["=", "B5", "<>", "C5", "·", "=", "B5", ">=", "C5"],
    passos: ["São seis perguntas: = (igual), <> (diferente), > (maior), < (menor), >= (maior ou igual) e <= (menor ou igual).", "Em D5 escreva =B5=C5; em E5, =B5<>C5; e assim até I5. Depois selecione D5:I7 e use Ctrl+D.", "O diferente é <> (menor e maior juntos). O Excel não aceita ≠ nem => (o igual vem sempre depois)."],
    tarefa: "D5:I7 = compare B com C usando, na ordem das colunas, =, <>, >, <, >= e <=.",
    cab: ["B4:I4", ["A", "B", "=", "<>", ">", "<", ">=", "<="]], vals: [["B5:C7", P2]], alvo: "D5:I7",
    conf: [{ a: "D5:I7", v: function (i, j) { var a = P2[i][0], b = P2[i][1]; return [a === b, a !== b, a > b, a < b, a >= b, a <= b][j]; } }],
    sol: { "D5:D7": "=B5=C5", "E5:E7": "=B5<>C5", "F5:F7": "=B5>C5", "G5:G7": "=B5<C5", "H5:H7": "=B5>=C5", "I5:I7": "=B5<=C5" } },
  { fim: 10, t: "A FRONTEIRA: > OU >= ?", antes: [["ALUNO", "NOTA", "APROVADO?"], ["Bia", "7", "?"]], depois: [["ALUNO", "NOTA", "APROVADO?"], ["Bia", "7", "VERDADEIRO"]],
    ops: ["=C5>7: maior que 7", "=C5>=7: o 7 também passa", "=C5=7: só quem tirou 7"], certa: 1,
    keys: ["=", "C5", ">=", "7", "Enter"],
    passos: ["\"7 ou mais\" inclui o 7: o operador certo é >=. Em D5: =C5>=7.", "Selecione D5:D10 e Ctrl+D, ou dê duplo clique na alça de D5.", "Armadilha da fronteira: com >7, quem tirou exatamente 7 fica reprovado. Sempre teste o valor que está na fronteira."],
    tarefa: "D5:D10 = o aluno foi aprovado? Aprova quem tirou 7 OU MAIS.",
    cab: ["B4:D4", ["ALUNO", "NOTA", "APROVADO?"]], vals: [["B5:C10", linhas(N3)]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { return N3[i] >= 7; }, re: />=/ }], sol: { "D5:D10": "=C5>=7" } },
  { fim: 10, t: "O PRIMEIRO SE", antes: [["NOTA", "SITUAÇÃO"], ["8", "?"], ["5,5", "?"]], depois: [["NOTA", "SITUAÇÃO"], ["8", "APROVADO"], ["5,5", "RECUPERAÇÃO"]],
    ops: ["Digitou APROVADO ou RECUPERAÇÃO em cada linha", "=SE(teste; se sim; se não), com os textos entre aspas", "Usou Localizar e Substituir"], certa: 1,
    keys: ["=SE(", "C5>=7", ";", "\"APROVADO\"", ";", "\"RECUPERAÇÃO\"", ")"],
    passos: ["O SE tem três partes: =SE(teste; resposta se VERDADEIRO; resposta se FALSO). Em D5: =SE(C5>=7;\"APROVADO\";\"RECUPERAÇÃO\").", "Digite =SE( e aperte Ctrl+Shift+A para ver o nome dos argumentos. Depois desça a fórmula até D10.", "Texto dentro da fórmula vai sempre entre aspas. Sem aspas, o Excel procura um nome e devolve #NOME?."],
    tarefa: "D5:D10 = SE a nota for 7 ou mais, \"APROVADO\"; senão, \"RECUPERAÇÃO\".",
    cab: ["B4:D4", ["ALUNO", "NOTA", "SITUAÇÃO"]], vals: [["B5:C10", linhas(N4)]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { return N4[i] >= 7 ? "APROVADO" : "RECUPERAÇÃO"; }, fn: "IF" }], sol: { "D5:D10": "=IF(C5>=7,\"APROVADO\",\"RECUPERAÇÃO\")" } },
  { fim: 10, t: "O LIMITE NA CÉLULA ($)", antes: [["NOTA", "MÍNIMA", "SITUAÇÃO"], ["6,5", "6", "?"]], depois: [["NOTA", "MÍNIMA", "SITUAÇÃO"], ["6,5", "6", "APROVADO"]],
    ops: ["Escreveu o 6 dentro de cada SE", "Apontou para G4 e travou com F4 ($G$4)", "Copiou sem $ e foi corrigindo linha a linha"], certa: 1,
    keys: ["=SE(", "C5>=", "G4", "F4", ";\"APROVADO\";\"RECUPERAÇÃO\")"],
    passos: ["Regra que pode mudar não fica escondida na fórmula: a nota mínima mora em G4 e o SE aponta para ela: =SE(C5>=$G$4;\"APROVADO\";\"RECUPERAÇÃO\").", "Clique em G4 e aperte F4 para virar $G$4 antes de copiar até D10.", "Teste: troque G4 de 6 para 7 e veja a coluna inteira se refazer. Sem o $, a referência desceria junto e quebraria."],
    tarefa: "D5:D10 = SE a nota for maior ou igual à MÍNIMA de G4 (travada), \"APROVADO\"; senão, \"RECUPERAÇÃO\".",
    cab: ["B4:D4", ["ALUNO", "NOTA", "SITUAÇÃO"]], vals: [["B5:C10", linhas(N5)], ["F4:G4", [["MÍNIMA", 6]]]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { return N5[i] >= 6 ? "APROVADO" : "RECUPERAÇÃO"; }, fn: "IF", ref: "$G$4" }], sol: { "D5:D10": "=IF(C5>=$G$4,\"APROVADO\",\"RECUPERAÇÃO\")" } },
  { fim: 10, t: "SE COM CONTA", antes: [["VALOR", "A PAGAR"], ["350", "?"], ["150", "?"]], depois: [["VALOR", "A PAGAR"], ["350", "315"], ["150", "150"]],
    ops: ["Fez o desconto na calculadora", "O SE devolve uma conta: C5*0,9 ou o próprio C5", "Criou outra coluna só com os 10%"], certa: 1,
    keys: ["=SE(", "C5>=200", ";", "C5*0,9", ";", "C5", ")"],
    passos: ["As respostas do SE podem ser contas: =SE(C5>=200;C5*0,9;C5) dá 10% de desconto a partir de 200 e cobra o valor cheio abaixo disso.", "Escreva em D5 e desça até D10. Confira a linha de 200: ela ganha o desconto (>=).", "Dentro da fórmula o decimal é com vírgula (0,9) e os argumentos são separados por ponto e vírgula."],
    tarefa: "D5:D10 = valor a pagar: a partir de 200, VALOR × 0,9; abaixo de 200, o próprio VALOR.",
    cab: ["B4:D4", ["PEDIDO", "VALOR", "A PAGAR"]], vals: [["B5:C10", N6.map(function (v, i) { return ["Pedido " + (i + 1), v]; })]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { return N6[i] >= 200 ? N6[i] * 0.9 : N6[i]; }, fn: "IF" }], sol: { "D5:D10": "=IF(C5>=200,C5*0.9,C5)" } },
  { fim: 10, t: "O SE QUE SE CALA (\"\")", antes: [["VENDAS", "BÔNUS"], ["3", "?"], ["0", "?"]], depois: [["VENDAS", "BÔNUS"], ["3", "150"], ["0", ""]],
    ops: ["Apagou à mão o bônus de quem não vendeu", "=SE(C5>0;C5*50;\"\"): aspas vazias deixam em branco", "Pintou o zero com fonte branca"], certa: 1,
    keys: ["=SE(", "C5>0", ";", "C5*50", ";", "\"\"", ")"],
    passos: ["Duas aspas sem nada no meio (\"\") são um texto vazio: a célula parece em branco. Em D5: =SE(C5>0;C5*50;\"\").", "Desça a fórmula até D10. Quem vendeu ganha 50 por venda; quem não vendeu fica limpo.", "Célula vazia nos dados conta como zero no teste C5>0. Pintar o zero de branco engana: o zero continua lá."],
    tarefa: "D5:D10 = SE as VENDAS forem maiores que 0, VENDAS × 50; senão, vazio (\"\").",
    cab: ["B4:D4", ["VENDEDOR", "VENDAS", "BÔNUS"]], vals: [["B5:C10", linhas(N7)]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { return typeof N7[i] === "number" && N7[i] > 0 ? N7[i] * 50 : ""; }, fn: "IF", re: /""/ }], sol: { "D5:D10": "=IF(C5>0,C5*50,\"\")" } },
  { fim: 10, t: "SE DENTRO DE SE", antes: [["PONTOS", "MEDALHA"], ["9,5", "?"], ["7", "?"], ["6,5", "?"]], depois: [["PONTOS", "MEDALHA"], ["9,5", "OURO"], ["7", "PRATA"], ["6,5", "BRONZE"]],
    ops: ["Um SE para OURO e outro para PRATA, em colunas separadas", "Um SE dentro do outro, começando pela faixa mais alta", "Classificou e digitou as medalhas"], certa: 1,
    keys: ["=SE(", "C5>=9", ";\"OURO\";", "SE(", "C5>=7", ";\"PRATA\";\"BRONZE\"))"],
    passos: ["Três respostas pedem dois testes: =SE(C5>=9;\"OURO\";SE(C5>=7;\"PRATA\";\"BRONZE\")). O segundo SE entra no lugar do \"se falso\".", "Feche os dois parênteses no fim e desça até D10. Cada ( precisa do seu ).", "A ordem manda: se você testar >=7 primeiro, quem fez 9,5 também para em PRATA. Comece pela faixa mais alta."],
    tarefa: "D5:D10 = 9 ou mais: \"OURO\"; 7 ou mais: \"PRATA\"; abaixo disso: \"BRONZE\".",
    cab: ["B4:D4", ["ATLETA", "PONTOS", "MEDALHA"]], vals: [["B5:C10", linhas(N8)]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { return N8[i] >= 9 ? "OURO" : N8[i] >= 7 ? "PRATA" : "BRONZE"; }, re: /IF\(.*IF\(/ }], sol: { "D5:D10": "=IF(C5>=9,\"OURO\",IF(C5>=7,\"PRATA\",\"BRONZE\"))" } },
  { fim: 11, t: "VERDADEIRO VALE 1", antes: [["VENDA", "META", "BATEU (1/0)"], ["1.200", "1.000", "?"], ["TOTAL", "", "?"]], depois: [["VENDA", "META", "BATEU (1/0)"], ["1.200", "1.000", "1"], ["TOTAL", "", "4"]],
    ops: ["Contou nos dedos quem bateu", "(C5>=D5)*1 vira 1 ou 0, e a SOMA conta", "Usou CONT.VALORES na coluna"], certa: 1,
    keys: ["=(", "C5>=D5", ")*1", "·", "=SOMA(", "E5:E10", ")"],
    passos: ["Em contas, VERDADEIRO vale 1 e FALSO vale 0. Em E5: =(C5>=D5)*1 vira 1 para quem bateu a meta.", "Desça até E10 e, em E11, faça =SOMA(E5:E10) (Alt+= também serve): é a quantidade de quem bateu.", "Os parênteses importam: sem eles o Excel faria D5*1 antes de comparar."],
    tarefa: "E5:E10 = (VENDA >= META) × 1; E11 = SOMA de E5:E10 (quantos bateram a meta).",
    cab: ["B4:E4", ["VENDEDOR", "VENDA", "META", "BATEU (1/0)"]], vals: [["B5:D10", V8], ["B11", [["TOTAL"]]]], alvo: "E5:E11",
    conf: [{ a: "E5:E10", v: function (i) { return V8[i][1] >= V8[i][2] ? 1 : 0; } }, { a: "E11", v: 4, fn: "SUM" }], sol: { "E5:E10": "=(C5>=D5)*1", "E11": "=SUM(E5:E10)" } },
  { fim: 10, t: "MAIÚSCULA NÃO MUDA NADA (E O &)", antes: [["CONVIDADO", "RESPOSTA", "MENSAGEM"], ["Ana", "SIM", "?"], ["Bia", "não", "?"]], depois: [["CONVIDADO", "RESPOSTA", "MENSAGEM"], ["Ana", "SIM", "Ana confirmado"], ["Bia", "não", "Bia fora da lista"]],
    ops: ["Padronizou tudo para minúsculas antes", "=SE(C5=\"sim\";B5&\" confirmado\";B5&\" fora da lista\")", "Um SE para SIM, outro para sim e outro para Sim"], certa: 1,
    keys: ["=SE(", "C5=\"sim\"", ";", "B5&\" confirmado\"", ";", "B5&\" fora da lista\"", ")"],
    passos: ["Comparando textos, o Excel não liga para maiúsculas: \"SIM\", \"Sim\" e \"sim\" passam no teste C5=\"sim\".", "O & cola textos: B5&\" confirmado\" vira \"Ana confirmado\". Repare no espaço dentro das aspas.", "Em D5: =SE(C5=\"sim\";B5&\" confirmado\";B5&\" fora da lista\") e desça até D10. \"talvez\" não é sim."],
    tarefa: "D5:D10 = SE a resposta for sim (em qualquer caixa), NOME & \" confirmado\"; senão, NOME & \" fora da lista\".",
    cab: ["B4:D4", ["CONVIDADO", "RESPOSTA", "MENSAGEM"]], vals: [["B5:C10", linhas(R10)]], alvo: "D5:D10",
    conf: [{ a: "D5:D10", v: function (i) { return NOMES[i] + (U().semAcento(R10[i]) === "sim" ? " confirmado" : " fora da lista"); }, fn: "IF", re: /&/ }],
    sol: { "D5:D10": "=IF(C5=\"sim\",B5&\" confirmado\",B5&\" fora da lista\")" } }
];
// ------------------------------------------------------------------ MODO FANTASMA: o PALCO faz cada comando na planilha real, desfaz e passa a vez
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function vai(a) { return async function (H) { H.r(a).select(); }; }
// gabarito (sol) na planilha: um = só a 1ª célula; tudo = a faixa inteira, copiada como a alça
function um(k, d, chave, ms) { return passo(k, d, async function (H, ctx, Mg) { PALCO.motor.u.escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, d, chaves, ms) { return passo(k, d, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); PALCO.motor.u.escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
var DEMOS = [
  [um(["=", "C5", ">=", "D5", "Enter"], "Em E5: =C5>=D5. A resposta é uma pergunta de sim ou não: VERDADEIRO ou FALSO.", "E5:E10"),
   tudo(["Ctrl", "D"], "Seleciona E5:E10 e Ctrl+D: a pergunta desce, cada linha com a sua venda e a sua meta.")],
  [um(["=", "B5", "=", "C5"], "Em D5: =B5=C5 (é igual?). Em E5: =B5<>C5 (é diferente?).", "D5:D7"),
   tudo([">", "<", ">=", "<="], "Os seis operadores, um por coluna, copiados para baixo: =, <>, >, <, >= e <=.")],
  [um(["=", "C5", ">=", "7"], "Em D5: =C5>=7. Quem tirou 7 também aprova: por isso >= e não >.", "D5:D10"),
   tudo(["Ctrl", "D"], "Desce até D10. Olhe o aluno com 7 exato: VERDADEIRO.")],
  [um(["=SE(", "C5>=7", ";", "\"APROVADO\"", ";", "\"RECUPERAÇÃO\"", ")"], "=SE(pergunta; se sim; se não). Texto vai entre aspas.", "D5:D10", 2800),
   tudo(["Ctrl", "D"], "Desce: cada aluno recebe a sua palavra.")],
  [um(["=SE(", "C5>=", "G4", "F4", ";\"APROVADO\";\"RECUPERAÇÃO\")"], "A nota mínima fica em G4, travada com F4: $G$4.", "D5:D10", 2800),
   tudo(["Ctrl", "D"], "Desce. Agora troque a MÍNIMA em G4: a turma inteira muda sozinha.")],
  [um(["=SE(", "C5>=200", ";", "C5*0,9", ";", "C5", ")"], "O SE também devolve conta: a partir de 200, VALOR × 0,9; abaixo, o próprio VALOR.", "D5:D10", 2800),
   tudo(["Ctrl", "D"], "Desce até D10.")],
  [um(["=SE(", "C5>0", ";", "C5*50", ";", "\"\"", ")"], "\"\" (aspas coladas) é o vazio: sem venda, a célula fica em branco em vez de 0.", "D5:D10", 2800),
   tudo(["Ctrl", "D"], "Desce até D10.")],
  [um(["=SE(", "C5>=9", ";\"OURO\";", "SE(", "C5>=7", ";\"PRATA\";\"BRONZE\"))"], "Um SE dentro do outro: 9 ou mais é OURO; senão, o segundo SE decide entre PRATA e BRONZE.", "D5:D10", 3000),
   tudo(["Ctrl", "D"], "Desce até D10.")],
  [um(["=(", "C5>=D5", ")*1"], "(VENDA>=META)*1: VERDADEIRO vira 1 e FALSO vira 0.", "E5:E10"),
   tudo([], "Desce até E10.", ["E5:E10"], 1800),
   tudo(["=SOMA(", "E5:E10", ")"], "E11 = SOMA dos uns: quantos bateram a meta.", ["E11"])],
  [um(["=SE(", "C5=\"sim\"", ";", "B5&\" confirmado\"", ";", "B5&\" fora da lista\"", ")"], "C5=\"sim\" não liga para maiúscula: SIM, Sim e sim passam. O & cola o nome no texto.", "D5:D10", 3000),
   tudo(["Ctrl", "D"], "Desce até D10.")]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 8, aba: "COMANDO E08", titulo: "O EXCEL <span>DECIDE</span>", resumo: "O EXCEL DECIDE · seu resumo de comparações e SE", magicas: MAGICAS, proxima: "a Função Relâmpago (rodada 2)" };

var PERG = ["Explique com as suas palavras a diferença entre > e >=. Dê um exemplo do trabalho ou da escola em que trocar um pelo outro dá problema.",
  "Por que guardar o limite (meta, nota mínima) numa célula travada é melhor do que digitar o número dentro do SE?",
  "No SE dentro de SE, por que a ordem das condições importa? Use o exemplo das medalhas.",
  "Onde você usaria VERDADEIRO = 1 para contar ou somar alguma coisa de verdade?"];

// motor comum, carregado uma vez quando o aluno abre a primeira etapa
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>08</span>") + '<div class="msg">Carregando...</div>';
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
if (PALCO.teste) PALCO.teste.e08 = { AQ: AQ, CMD: CMD };

PALCO.modulos[8] = {
  etapas: [
    { id: "aquec1", ic: "🎯", t: "Aquecimento · Decisão Relâmpago", d: "12 pedidos com os comandos novos da aula (comparações, SE, \"\", SE dentro de SE e VERDADEIRO = 1), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🚦", t: "O Excel decide", d: "10 mágicas: comparações, SE, SE dentro de SE e VERDADEIRO = 1", min: 35, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · SE e lógica", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e08_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🎻", t: "Desafio A ORQUESTRA DE UMA PLANILHA SÓ", d: "7 fases ao vivo · reja a orquestra do coreto com comparações, SE, \"\", SE dentro de SE, $ e VERDADEIRO = 1", min: 70, abrir: extra("e08_orquestra.js", "A ORQUESTRA <span>DE UMA PLANILHA SÓ</span>") }]
};
