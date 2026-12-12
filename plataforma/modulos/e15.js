// PALCO EXCEL · Encontro 15 · Lógica avançada, erros e auditoria (motor comum: motor.js)
// Etapas: Checklist Relâmpago (aquecimento, uma rodada só) · O computador de bordo (10 comandos) · Pista Ninja · Reflexão · Desafio O VOO DE TESTE (e15_voo.js).
// Aquecimento no padrão pedido pelo professor em 12/12/2026: ele demonstra os comandos NOVOS da aula junto com a turma (nada de revisão, sem rodada 2).
// Fórmulas pela API vão em inglês com vírgula (IFS, SWITCH, IFERROR, IFNA, XLOOKUP, XOR); o Excel do aluno mostra SES, PARÂMETRO, SEERRO, SENÃODISP, PROCX e XOU.
// Erro na célula (#DIV/0!, #N/D) chega ao PALCO como texto que começa com #: por isso o pedido que MOSTRA um erro é conferido pelo # e pela fórmula.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; } // local: o motor só chega quando a etapa abre
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }
function Q(p, k, x) { x.p = p; if (k) x.k = k; return x; }
// pedido conferido pelo valor + funções exigidas + (opcional) regex da fórmula normalizada
function fx(v, fns, re) {
  return { ok: function (x) { var u = U(); return u.eF(x.f) && (v === "#" ? eErro(x.v) : u.igual(x.v, v)) && [].concat(fns || []).every(function (n) { return u.temFn(x.f, n); }) && (!re || re.test(u.norm(x.f))); } };
}

// ======================================================================= AQUECIMENTO · CHECKLIST RELÂMPAGO (os comandos NOVOS da E15, demonstrados junto com o professor)
// Uma rodada só, com as teclas à vista. Os sensores do avião ficam em H4:I11, o manifesto de malas em K4:L8 e a coluna PESO COM FOLGA em N4:N8 (com um valor digitado escondido).
var MALAS = [["BG-101", 12], ["BG-204", 18], ["BG-317", 9], ["BG-422", 15]];
var AQ = {
  cod: 15, aba: "AQUECIMENTO E15", titulo: "CHECKLIST <span>RELÂMPAGO</span>", ic: "✈️", t3: 300, t2: 480, linhas: 20,
  regra1: "Os comandos novos da aula, juntos com o professor: E, OU, NÃO, SE com E, SES, PARÂMETRO, SEERRO, SENÃODISP e a auditoria. Os sensores do avião estão em H4:I11.",
  dica: "Funções lógicas: guia Fórmulas › Lógica. Ctrl+` mostra todas as fórmulas da planilha de uma vez (e esconde de novo).",
  apoio: "Os pedidos 7 e 9 TÊM que mostrar um erro: é de propósito.",
  monta: async function (ws, ctx) {
    ws.getRange("H3").values = [["✈️ SENSORES DO ANDORINHA"]]; ws.getRange("H3").format.font.bold = true; ws.getRange("H3").format.font.color = "#1B4F72";
    ws.getRange("H4:I11").values = [["SENSOR", "LEITURA"], ["VENTO (nós)", 18], ["COMBUSTÍVEL (%)", 64], ["PORTA", "FECHADA"], ["PISTA", "MOLHADA"], ["DISTÂNCIA (km)", 300], ["TEMPO (h)", 0], ["DESTINO", "SBKP"]];
    ws.getRange("K3").values = [["🧳 MANIFESTO"]]; ws.getRange("K3").format.font.bold = true; ws.getRange("K3").format.font.color = "#1B4F72";
    ws.getRange("K4:L8").values = [["MALA", "PESO (kg)"]].concat(MALAS);
    ws.getRange("N4").values = [["PESO COM FOLGA"]];
    ws.getRange("N5:N8").formulas = [["=L5*1.1"], ["=L6*1.1"], [19.8], ["=L8*1.1"]]; // N7 digitado (19,8 = 18 × 1,1: o número da mala de cima)
    ws.getRange("N5:N8").numberFormat = serie(4, function () { return ["0.0"]; });
    ["H4:I4", "K4:L4", "N4"].forEach(function (a) { var c = ws.getRange(a); c.format.fill.color = "#1B4F72"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; });
    ws.getRange("H:H").format.columnWidth = 110; ws.getRange("I:I").format.columnWidth = 70; ws.getRange("K:L").format.columnWidth = 70; ws.getRange("N:N").format.columnWidth = 100;
    ws.getRange("G:G").format.columnWidth = 14; ws.getRange("J:J").format.columnWidth = 14; ws.getRange("M:M").format.columnWidth = 14;
    await ctx.sync();
  },
  pedidos: [[
    Q("Pronto para decolar? COMBUSTÍVEL no mínimo 30 E PORTA FECHADA", ["=E(", "I6>=30", ";", "I7=\"FECHADA\"", ")"], fx(true, "AND")),
    Q("Tem perigo? VENTO acima de 25 OU PISTA MOLHADA", ["=OU(", "I5>25", ";", "I8=\"MOLHADA\"", ")"], fx(true, "OR")),
    Q("A porta NÃO está aberta?", ["=NÃO(", "I7=\"ABERTA\"", ")"], fx(true, "NOT")),
    Q("SE com E: DECOLAR quando o pedido 1 for verdadeiro, senão AGUARDAR (escreva o E dentro do SE)", ["=SE(", "E(I6>=30;I7=\"FECHADA\")", ";\"DECOLAR\";\"AGUARDAR\")"], fx("DECOLAR", ["IF", "AND"])),
    Q("Mostrador com SES: 75 ou mais CHEIO, 50 ou mais BOM, senão BAIXO", ["=SES(", "I6>=75;\"CHEIO\"", ";I6>=50;\"BOM\"", ";VERDADEIRO;\"BAIXO\")"], fx("BOM", "IFS")),
    Q("Rádio com PARÂMETRO: SBGR 121,9 · SBKP 118,2 · senão SEM CONTATO", ["=PARÂMETRO(", "I11", ";\"SBGR\";121,9", ";\"SBKP\";118,2", ";\"SEM CONTATO\")"], fx(118.2, "SWITCH")),
    Q("Velocidade: =I9/I10 (vai dar #DIV/0!: o tempo é zero)", ["=", "I9", "/", "I10"], fx("#", null, /I9\/I10/)),
    Q("Proteja a velocidade com SEERRO: se der erro, SENSOR", ["=SEERRO(", "I9/I10", ";\"SENSOR\")"], fx("SENSOR", "IFERROR")),
    Q("Procure a mala BG-999 no manifesto com PROCX (vai dar #N/D: ela não existe)", ["=PROCX(", "\"BG-999\"", ";K5:K8", ";L5:L8)"], fx("#", "XLOOKUP")),
    Q("Agora com SENÃODISP: se o PROCX der #N/D, NÃO EMBARCADO", ["=SENÃODISP(", "PROCX(\"BG-999\";K5:K8;L5:L8)", ";\"NÃO EMBARCADO\")"], fx("NÃO EMBARCADO", ["IFNA", "XLOOKUP"])),
    Q("Média do VENTO e do COMBUSTÍVEL: os parênteses vêm antes da divisão", ["=(", "I5+I6", ")/2"], fx(41, null, /\(I5\+I6\)\/2/)),
    Q("Ctrl+` mostra as fórmulas: em N5:N8 tem um número digitado no lugar da conta. Troque por =L7*1,1", ["Ctrl+`", "N7", "=L7*1,1", "Ctrl+`"],
      { fora: "N5:N8", ok: function (x, q) { var r = q("N5:N8"), L = q("L5:L8"); return r.f.every(function (l, i) { return U().eF(l[0]) && Math.abs(r.v[i][0] - L.v[i][0] * 1.1) < 1e-6; }); } })]]
};

// ======================================================================= O COMPUTADOR DE BORDO (10 comandos)
function passo(k, d, a, ms) { return { k: k, d: d, a: a, ms: ms || 2400 }; }
function um(k, d, chave, ms) { return passo(k, d, async function (H, ctx, Mg) { U().escreveSol(H, Mg.sol, chave, true); H.r(chave.split(":")[0]).select(); }, ms); }
function tudo(k, d, chaves, ms) { return passo(k, d, async function (H, ctx, Mg) { var c = [].concat(chaves || Object.keys(Mg.sol)); U().escreveSol(H, Mg.sol, c); H.r(c[c.length - 1]).select(); }, ms); }
function vai(a) { return async function (H) { H.r(a).select(); }; }
function ap(v, f) { return function (i) { return f(v[i], i); }; }
function voos(v) { return v.map(function (x, i) { return ["Voo " + (101 + i)].concat(x); }); }
function num(x) { return typeof x === "number" ? x : x === "" || x == null ? 0 : NaN; }
function divide(a, b) { var x = num(a), y = num(b); return isNaN(x) || isNaN(y) || y === 0 ? null : x / y; }

var C1 = [[80, "FECHADA"], [25, "FECHADA"], [30, "FECHADA"], [90, "ABERTA"], [45, "FECHADA"], [12, "ABERTA"]];
var C2 = [[12, "SECA"], [30, "SECA"], [25, "SECA"], [8, "ALAGADA"], [27, "ALAGADA"], [19, "MOLHADA"]];
var C3 = ["SECA", "ALAGADA", "MOLHADA", "SECA", "ALAGADA", "SECA"];
var C4 = [100, 75, 60, 50, 12, 0];
var C5 = ["SBGR", "SBKP", "SBRF", "SBSP", "SBGR", "SBPA"], CID = { SBGR: "GUARULHOS", SBSP: "SÃO PAULO", SBKP: "CAMPINAS" };
var C6 = [[300, 1.5], [420, 2], [180, 0], [250, "FALHA"], [90, 0.5], [360, ""]];
var MAN = [["BG-101", 12], ["BG-204", 18], ["BG-317", 9], ["BG-422", 15]], C7 = ["BG-204", "BG-555", "BG-101", "BG-422", "BG-900", "BG-317"];
var C8 = [["Assento", 4, 15], ["Extintor", 2, 6.5], ["Bote", 1, 22], ["Rádio", 3, 2.4], ["Lanterna", 6, 0.8], ["Kit médico", 2, 3.5]];
var C9 = [[180, 40], [120, 30], [200, 0], [150, 50], [90, 20], [210, 60]];
var C10 = [["Bagagem", 68], ["Ferramentas", 23], ["Água", 30], ["Peças", 41]];
function mostrador(v) { return v >= 75 ? "CHEIO" : v >= 50 ? "BOM" : v >= 20 ? "BAIXO" : v > 0 ? "RESERVA" : "PANE SECA"; }

var MAGICAS = [
  { fim: 10, t: "E: TODAS AS CONDIÇÕES", keys: ["=E(", "C5>=30", ";", "D5=\"FECHADA\"", ")", "Ctrl+D"],
    passos: ["E( ) recebe várias perguntas separadas por ponto e vírgula e só responde VERDADEIRO quando TODAS são verdadeiras.",
      "Em E5: =E(C5>=30;D5=\"FECHADA\"). Texto vai entre aspas. Selecione E5:E10 e Ctrl+D.",
      "Uma condição falsa basta para dar FALSO: é a lógica do checklist. Teste a fronteira: com exatamente 30 o avião pode sair."],
    tarefa: "E5:E10 = PRONTO? O COMBUSTÍVEL está no mínimo em 30 E a PORTA está FECHADA?",
    cab: ["B4:E4", ["VOO", "COMBUSTÍVEL (%)", "PORTA", "PRONTO?"]], vals: [["B5:D10", voos(C1)]], alvo: "E5:E10", viva: [["E5:E10", "AND(C5>=30,D5=\"FECHADA\")", "t"]],
    conf: [{ a: "E5:E10", v: ap(C1, function (x) { return x[0] >= 30 && x[1] === "FECHADA"; }), fn: "AND" }], sol: { "E5:E10": "=AND(C5>=30,D5=\"FECHADA\")" } },
  { fim: 10, t: "OU: BASTA UMA", keys: ["=OU(", "C5>25", ";", "D5=\"ALAGADA\"", ")", "Ctrl+D"],
    passos: ["OU( ) responde VERDADEIRO quando PELO MENOS UMA pergunta é verdadeira. Só dá FALSO quando todas são falsas.",
      "Em E5: =OU(C5>25;D5=\"ALAGADA\"). Vento forte OU pista alagada: um perigo só já basta.",
      "Troque OU por E e veja: o painel só enxerga perigo quando tudo dá errado junto. É o erro mais caro desta aula."],
    tarefa: "E5:E10 = PERIGO? O VENTO passou de 25 OU a PISTA está ALAGADA?",
    cab: ["B4:E4", ["VOO", "VENTO (nós)", "PISTA", "PERIGO?"]], vals: [["B5:D10", voos(C2)]], alvo: "E5:E10", viva: [["E5:E10", "OR(C5>25,D5=\"ALAGADA\")", "t"]],
    conf: [{ a: "E5:E10", v: ap(C2, function (x) { return x[0] > 25 || x[1] === "ALAGADA"; }), fn: "OR" }], sol: { "E5:E10": "=OR(C5>25,D5=\"ALAGADA\")" } },
  { fim: 10, t: "NÃO E A DECISÃO COM SE", keys: ["=NÃO(", "C5=\"ALAGADA\"", ")", "·", "=SE(", "D5", ";\"POUSAR\";\"ARREMETER\")"],
    passos: ["NÃO( ) vira a resposta ao contrário: =NÃO(C5=\"ALAGADA\") é VERDADEIRO para qualquer pista que não seja ALAGADA.",
      "A coluna ao lado decide em palavras, usando a resposta pronta: =SE(D5;\"POUSAR\";\"ARREMETER\"). D5 já é VERDADEIRO ou FALSO, não precisa de =VERDADEIRO.",
      "NÃO é útil quando é mais fácil dizer o que NÃO pode: NÃO(pista=\"SECA\") pega MOLHADA, ALAGADA e qualquer outra."],
    tarefa: "D5:D10 = PODE POUSAR? (=NÃO(C5=\"ALAGADA\")) e E5:E10 = DECISÃO (=SE(D5;\"POUSAR\";\"ARREMETER\")).",
    cab: ["B4:E4", ["VOO", "PISTA", "PODE POUSAR?", "DECISÃO"]], vals: [["B5:C10", voos(C3.map(function (x) { return [x]; }))]], alvo: "D5:E10",
    viva: [["D5:D10", "NOT(C5=\"ALAGADA\")", "t"], ["E5:E10", "IF(C5=\"ALAGADA\",\"ARREMETER\",\"POUSAR\")", "t"]],
    conf: [{ a: "D5:D10", v: ap(C3, function (x) { return x !== "ALAGADA"; }), fn: "NOT" }, { a: "E5:E10", v: ap(C3, function (x) { return x !== "ALAGADA" ? "POUSAR" : "ARREMETER"; }), fn: "IF", re: /IF\(D\d+,/ }],
    sol: { "D5:D10": "=NOT(C5=\"ALAGADA\")", "E5:E10": "=IF(D5,\"POUSAR\",\"ARREMETER\")" } },
  { fim: 10, t: "SES: FAIXAS EM FILA", keys: ["=SES(", "C5>=75;\"CHEIO\"", ";C5>=50;\"BOM\"", ";C5>=20;\"BAIXO\"", ";C5>0;\"RESERVA\"", ";VERDADEIRO;\"PANE SECA\")"],
    passos: ["SES( ) recebe pares teste;resposta e devolve a resposta do PRIMEIRO teste verdadeiro. Nada de SE dentro de SE.",
      "A ordem manda: do maior para o menor. Se o primeiro teste fosse C5>0, todo tanque com combustível viraria RESERVA.",
      "Nenhum teste verdadeiro dá #N/D. Por isso o último par é VERDADEIRO;\"PANE SECA\": o senão do SES."],
    tarefa: "D5:D10 = MOSTRADOR: 75+ CHEIO, 50+ BOM, 20+ BAIXO, acima de 0 RESERVA, senão PANE SECA (com SES).",
    cab: ["B4:D4", ["VOO", "COMBUSTÍVEL (%)", "MOSTRADOR"]], vals: [["B5:C10", voos(C4.map(function (x) { return [x]; }))]], alvo: "D5:D10",
    viva: [["D5:D10", "IF(C5>=75,\"CHEIO\",IF(C5>=50,\"BOM\",IF(C5>=20,\"BAIXO\",IF(C5>0,\"RESERVA\",\"PANE SECA\"))))", "t"]],
    conf: [{ a: "D5:D10", v: ap(C4, mostrador), fn: "IFS" }], sol: { "D5:D10": "=IFS(C5>=75,\"CHEIO\",C5>=50,\"BOM\",C5>=20,\"BAIXO\",C5>0,\"RESERVA\",TRUE,\"PANE SECA\")" } },
  { fim: 10, t: "PARÂMETRO: UM CÓDIGO, UMA RESPOSTA", keys: ["=PARÂMETRO(", "C5", ";\"SBGR\";\"GUARULHOS\"", ";\"SBSP\";\"SÃO PAULO\"", ";\"SBKP\";\"CAMPINAS\"", ";\"OUTRA\")"],
    passos: ["PARÂMETRO( ) olha UM valor (o código em C5) e devolve a resposta do par que bate: código;resposta, código;resposta…",
      "O último argumento, sozinho, é o padrão: =PARÂMETRO(C5;\"SBGR\";\"GUARULHOS\";\"SBSP\";\"SÃO PAULO\";\"SBKP\";\"CAMPINAS\";\"OUTRA\").",
      "Sem o padrão, código fora da lista dá #N/D. E confira os pares: um par cruzado manda o avião para a cidade errada sem dar erro nenhum."],
    tarefa: "D5:D10 = CIDADE do DESTINO: SBGR GUARULHOS, SBSP SÃO PAULO, SBKP CAMPINAS, senão OUTRA (com PARÂMETRO).",
    cab: ["B4:D4", ["VOO", "DESTINO", "CIDADE"]], vals: [["B5:C10", voos(C5.map(function (x) { return [x]; }))]], alvo: "D5:D10",
    viva: [["D5:D10", "IF(C5=\"SBGR\",\"GUARULHOS\",IF(C5=\"SBSP\",\"SÃO PAULO\",IF(C5=\"SBKP\",\"CAMPINAS\",\"OUTRA\")))", "t"]],
    conf: [{ a: "D5:D10", v: ap(C5, function (x) { return CID[x] || "OUTRA"; }), fn: "SWITCH" }], sol: { "D5:D10": "=SWITCH(C5,\"SBGR\",\"GUARULHOS\",\"SBSP\",\"SÃO PAULO\",\"SBKP\",\"CAMPINAS\",\"OUTRA\")" } },
  { fim: 10, t: "SEERRO: O SENSOR QUEIMOU", keys: ["=SEERRO(", "C5/D5", ";\"SENSOR\")", "Ctrl+D"],
    passos: ["Tempo zero dá #DIV/0!; a palavra FALHA no lugar do número dá #VALOR!; célula vazia vale zero. Três erros, um remédio.",
      "=SEERRO(C5/D5;\"SENSOR\"): se a conta der QUALQUER erro, aparece SENSOR; se não, aparece a conta.",
      "Um SE(D5=0;…) pega o zero e deixa passar o texto FALHA. O SEERRO pega todos, e por isso pode esconder erro demais (o comando 7 mostra o remédio fino)."],
    tarefa: "E5:E10 = VELOCIDADE (DISTÂNCIA ÷ TEMPO), mostrando SENSOR quando a conta der erro.",
    cab: ["B4:E4", ["VOO", "DISTÂNCIA (km)", "TEMPO (h)", "VELOCIDADE (km/h)"]], vals: [["B5:D10", voos(C6)]], alvo: "E5:E10", nf: [["E5:E10", "0.0"]],
    viva: [["E5:E10", "IFERROR(C5/D5,\"SENSOR\")", "t"]],
    conf: [{ a: "E5:E10", v: ap(C6, function (x) { var d = divide(x[0], x[1]); return d == null ? "SENSOR" : d; }), fn: "IFERROR" }], sol: { "E5:E10": "=IFERROR(C5/D5,\"SENSOR\")" } },
  { fim: 10, t: "SENÃODISP: SÓ O #N/D", keys: ["=SENÃODISP(", "PROCX(B5;$G$5:$G$8;$H$5:$H$8)", ";\"NÃO EMBARCADO\")"],
    passos: ["PROCX procura a mala no manifesto (G5:G8) e devolve o peso (H5:H8). Mala que não está lá dá #N/D.",
      "=SENÃODISP(PROCX(B5;$G$5:$G$8;$H$5:$H$8);\"NÃO EMBARCADO\") troca SÓ o #N/D pelo aviso. O manifesto vai travado com $ (F4).",
      "Diferença para o SEERRO: se a balança quebrar e o peso virar erro, o SENÃODISP deixa o erro aparecer. Não achar é normal; tabela quebrada precisa ser vista."],
    tarefa: "C5:C10 = PESO da mala escaneada, buscado no manifesto com PROCX, e NÃO EMBARCADO quando ela não estiver lá (SENÃODISP).",
    cab: ["B4:C4", ["MALA ESCANEADA", "PESO (kg)"]], vals: [["B5:B10", C7.map(function (x) { return [x]; })], ["G4:H8", [["MANIFESTO", "PESO (kg)"]].concat(MAN)]], alvo: "C5:C10",
    monta: async function (H) { var c = H.r("G4:H4"); c.format.fill.color = "#1B4F72"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; },
    conf: [{ a: "C5:C10", v: ap(C7, function (x) { var m = MAN.filter(function (l) { return l[0] === x; })[0]; return m ? m[1] : "NÃO EMBARCADO"; }), fn: ["IFNA", "XLOOKUP"], ref: ["$G$5:$G$8", "$H$5:$H$8"] }],
    sol: { "C5:C10": "=IFNA(XLOOKUP(B5,$G$5:$G$8,$H$5:$H$8),\"NÃO EMBARCADO\")" } },
  { fim: 10, t: "MOSTRAR FÓRMULAS E RASTREAR", keys: ["Ctrl+`", "·", "Fórmulas", "Rastrear Precedentes", "·", "E8", "=C8*D8"],
    passos: ["Ctrl+` (o acento grave, ao lado do 1) mostra TODAS as fórmulas no lugar dos resultados. Um número digitado no meio da coluna salta aos olhos.",
      "Clique numa célula e use Fórmulas › Rastrear Precedentes: setas azuis mostram de onde ela tira os números. Célula digitada não tem seta nenhuma.",
      "Remover Setas limpa a tela. Ctrl+` de novo volta aos resultados."],
    tarefa: "Alguém digitou um peso no lugar da conta em E5:E10 (e a QTD mudou depois). Ache com Ctrl+` e deixe a coluna inteira como =C5*D5.",
    cab: ["B4:E4", ["ITEM", "QTD", "PESO UNIT. (kg)", "PESO (kg)"]], vals: [["B5:D10", C8]], alvo: "E5:E10", nf: [["E5:E10", "0.0"]],
    monta: async function (H) { H.r("E5:E10").formulas = serie(6, function (i) { var l = 5 + i + H.off; return [i === 3 ? 4.8 : "=C" + l + "*D" + l]; }); },
    viva: [["E5:E10", "C5*D5", "n"]],
    conf: [{ a: "E5:E10", v: ap(C8, function (x) { return x[1] * x[2]; }) }], sol: { "E5:E10": "=C5*D5" } },
  { fim: 10, t: "AVALIAR FÓRMULA: A ORDEM DA CONTA", keys: ["E5", "Fórmulas", "Avaliar Fórmula", "Avaliar", "·", "=(C5+D5)*0,72"],
    passos: ["O peso do combustível é (PRINCIPAL + RESERVA) × 0,72. A coluna E foi escrita =C5+D5*0,72 e o Excel multiplica ANTES de somar.",
      "Fórmulas › Avaliar Fórmula › Avaliar, Avaliar…: o Excel mostra a conta passo a passo e você vê o D5*0,72 sair primeiro.",
      "Os parênteses mandam: =(C5+D5)*0,72. Nenhum erro na tela; o erro é o número errado."],
    tarefa: "Use Avaliar Fórmula em E5 e corrija E5:E10 para =(C5+D5)*0,72.",
    cab: ["B4:E4", ["VOO", "PRINCIPAL (L)", "RESERVA (L)", "COMBUSTÍVEL (kg)"]], vals: [["B5:D10", voos(C9)]], alvo: "E5:E10", nf: [["E5:E10", "0.0"]],
    monta: async function (H) { H.r("E5:E10").formulas = serie(6, function (i) { var l = 5 + i + H.off; return ["=C" + l + "+D" + l + "*0.72"]; }); },
    viva: [["E5:E10", "(C5+D5)*0.72", "n"]],
    conf: [{ a: "E5:E10", v: ap(C9, function (x) { return (x[0] + x[1]) * 0.72; }), re: /\)\*0\.72/ }], sol: { "E5:E10": "=(C5+D5)*0.72" } },
  { fim: 10, t: "REFERÊNCIA CIRCULAR", keys: ["Fórmulas", "Verificação de Erros", "Referências Circulares", "C9", "=SOMA(C5:C8)"],
    passos: ["O TOTAL em C9 foi escrito =SOMA(C5:C9): ele soma a si mesmo. É uma referência circular e o Excel mostra 0 (e um aviso na barra de status).",
      "Fórmulas › Verificação de Erros › Referências Circulares lista a célula culpada. Clique nela.",
      "Conserte o intervalo para parar ANTES do total: =SOMA(C5:C8)."],
    tarefa: "Encontre a referência circular e corrija o TOTAL da carga em C9 para =SOMA(C5:C8).",
    cab: ["B4:C4", ["CARGA", "PESO (kg)"]], vals: [["B5:C8", C10], ["B9", [["TOTAL"]]]], alvo: "C9",
    monta: async function (H) { H.r("B9").format.font.bold = true; H.r("C9").formulas = [["=SUM(" + U().desloca("C5:C9", H.off) + ")"]]; },
    conf: [{ a: "C9", v: 162, fn: "SUM", re: /SUM\(C\d+:C\d+\)/ }], sol: { "C9": "=SUM(C5:C8)" } }
];
var DEMOS = [
  [um(["=E(", "C5>=30", ";", "D5=\"FECHADA\"", ")"], "Em E5: =E(C5>=30;D5=\"FECHADA\"). As duas perguntas têm que ser verdadeiras.", "E5:E10"),
    tudo(["Ctrl", "D"], "Ctrl+D: o voo 102 (25%) e o voo 104 (porta aberta) ficam FALSO. Um problema só já segura o avião.")],
  [um(["=OU(", "C5>25", ";", "D5=\"ALAGADA\"", ")"], "Em E5: =OU(C5>25;D5=\"ALAGADA\"). Uma condição verdadeira basta.", "E5:E10"),
    tudo(["Ctrl", "D"], "Ctrl+D: vento 30 já é perigo, pista alagada também. Vento 25 é exatamente o limite: não passou, não é perigo.")],
  [um(["=NÃO(", "C5=\"ALAGADA\"", ")"], "Em D5: =NÃO(C5=\"ALAGADA\"). VERDADEIRO para toda pista que não seja ALAGADA.", "D5:D10"),
    tudo(["=SE(", "D5", ";\"POUSAR\";\"ARREMETER\")"], "Em E5 a decisão em palavras, usando a resposta de D5, e tudo copiado para baixo.")],
  [um(["=SES(", "C5>=75;\"CHEIO\"", ";…;", "VERDADEIRO;\"PANE SECA\")"], "Em D5: SES com cinco pares, do maior para o menor, e VERDADEIRO no fim.", "D5:D10"),
    tudo(["Ctrl", "D"], "Ctrl+D: 75 já é CHEIO (a partir de), 0 cai no VERDADEIRO: PANE SECA.")],
  [um(["=PARÂMETRO(", "C5", ";\"SBGR\";\"GUARULHOS\"", ";…;", "\"OUTRA\")"], "Em D5: PARÂMETRO com três pares e o padrão OUTRA no fim.", "D5:D10"),
    tudo(["Ctrl", "D"], "Ctrl+D: SBRF e SBPA não estão nos pares e caem no padrão. Sem ele, seria #N/D.")],
  [passo(["E5", "=C5/D5"], "Sem proteção: o tempo zero dá #DIV/0!, a palavra FALHA dá #VALOR!.", async function (H) { H.r("E5:E10").formulas = serie(6, function (i) { var l = 5 + i + H.off; return ["=C" + l + "/D" + l]; }); H.r("E7").select(); }, 3000),
    tudo(["=SEERRO(", "C5/D5", ";\"SENSOR\")"], "Com SEERRO: toda conta que dá erro vira SENSOR; as boas continuam iguais.")],
  [um(["=SENÃODISP(", "PROCX(B5;$G$5:$G$8;$H$5:$H$8)", ";\"NÃO EMBARCADO\")"], "Em C5: o PROCX acha a mala BG-204 (18 kg) no manifesto.", "C5:C10"),
    tudo(["Ctrl", "D"], "Ctrl+D: BG-555 e BG-900 não estão no manifesto. O #N/D virou NÃO EMBARCADO.")],
  [passo(["Ctrl+`"], "Ctrl+` mostra as fórmulas: em E8 aparece 4,8, um número, no meio das contas. A QTD mudou e ele ficou para trás.", vai("E8"), 3200),
    passo(["Rastrear Precedentes"], "Rastrear Precedentes em E8: nenhuma seta. Em E7, as setas saem de C7 e D7.", vai("E7"), 2600),
    tudo(["=C8*D8"], "A coluna volta a ser só conta: =C5*D5 em todas as linhas.")],
  [passo(["E5", "Avaliar Fórmula"], "Avaliar Fórmula em E5: o primeiro passo sublinha D5*0,72. A multiplicação vem antes da soma.", vai("E5"), 3200),
    tudo(["=(C5+D5)*0,72"], "Com parênteses a soma vem primeiro: (180+40)×0,72 = 158,4.")],
  [passo(["Verificação de Erros", "Referências Circulares"], "Referências Circulares aponta C9: a fórmula soma o próprio total.", vai("C9"), 3000),
    tudo(["=SOMA(C5:C8)"], "=SOMA(C5:C8): o total para antes de si mesmo. 162 kg de carga.")]
];
MAGICAS.forEach(function (m, i) { m.demo = DEMOS[i]; });
var CMD = { cod: 15, aba: "COMANDO E15", titulo: "O COMPUTADOR <span>DE BORDO</span>", resumo: "O COMPUTADOR DE BORDO · seu resumo de lógica, erros e auditoria", magicas: MAGICAS, proxima: "a Pista Ninja" };

var PERG = ["Qual a diferença entre E e OU? Dê um exemplo do seu dia a dia em que você usaria cada uma.",
  "Por que o SENÃODISP é mais seguro que o SEERRO quando a busca é um PROCX? O que o SEERRO pode esconder de você?",
  "No Voo de Teste, qual defeito do Seu Dirceu foi o mais difícil de achar? Que ferramenta (Ctrl+`, Rastrear Precedentes, Avaliar Fórmula) mostrou ele?",
  "Uma planilha herdada de outra pessoa chegou para você no trabalho. O que você confere antes de confiar nos números dela?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E14)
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
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>15</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
if (PALCO.teste) PALCO.teste.e15 = { CMD: CMD, AQ: AQ, MAGICAS: MAGICAS };

PALCO.modulos[15] = {
  etapas: [
    { id: "aquec1", ic: "✈️", t: "Aquecimento · Checklist Relâmpago", d: "12 pedidos com os comandos novos da aula (E, OU, NÃO, SES, PARÂMETRO, SEERRO, SENÃODISP e auditoria), feitos junto com o professor e com as teclas à vista", min: 15, abrir: usa(function (M, c) { M.rodada(c, AQ, "aquec1", 1); }) },
    { id: "comando", ic: "🛩️", t: "O computador de bordo", d: "10 comandos: E, OU, NÃO com SE, SES, PARÂMETRO, SEERRO, SENÃODISP com PROCX, Mostrar Fórmulas e Rastrear Precedentes, Avaliar Fórmula e referência circular", min: 40, abrir: usa(function (M, c) { M.comando(c, CMD); }) },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Lógica e erros", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e15_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "✈️", t: "Desafio: O VOO DE TESTE", d: "7 voos + segredo · você audita e conserta o computador de bordo que o Seu Dirceu deixou com defeito. A cada voo o PALCO mexe nos sensores e no manual da torre: se o painel errar, o Andorinha não completa o voo", min: 70, abrir: extra("e15_voo.js", "O VOO <span>DE TESTE</span>") }]
};
