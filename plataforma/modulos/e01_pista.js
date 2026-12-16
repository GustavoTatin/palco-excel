// PALCO EXCEL · Encontro 01 · PISTA NINJA DE NAVEGAÇÃO (motor comum: motor.js; utilidades de navegação em e01.js)
// 8 estações × 3 obstáculos: COM DICA · MEIA DICA · SEM DICA. O PALCO confere onde está o cursor, a seleção e o que foi digitado.
var N = PALCO.e01, ABA = "PISTA NINJA E01";
var r = N.rng(N.semente(PALCO.S.usuario + "|pista1"));
function nr(a, b) { return N.inteiro(r, a, b); }

// ------------------------------------------------------------------ o almoxarifado (dados fictícios, sorteados por aluno)
var ITENS = ["Rolamento 6305", "Protetor auricular", "Retentor 35x52", "Lixa grão 120", "Filtro de óleo", "Mangueira 1/2\"", "Eletrodo 6013", "Porca M8", "Parafuso M8x30",
  "Graxa de lítio 1 kg", "Abraçadeira nylon", "Fita isolante", "Disco de corte 4.1/2\"", "Broca HSS 8 mm", "Arruela lisa 8 mm", "Chave Allen 6 mm", "Luva nitrílica", "Óculos de proteção", "Correia A-42", "Rolamento 6204"];
var SETORES = ["Qualidade", "Segurança", "Produção", "Manutenção", "Ferramentaria"];
function almox(n) {
  var v = []; for (var i = 0; i < n; i++) v.push(["AX-" + (1001 + nr(0, 8000)), ITENS[nr(0, ITENS.length - 1)], SETORES[nr(0, 4)], nr(3, 180), nr(4, 95)]);
  return v;
}
var CAB = ["CÓDIGO", "ITEM", "SETOR", "QTD", "VALOR (R$)"];
function soma(v, j, a, b) { var s = 0; for (var i = a || 0; i < (b == null ? v.length : b); i++) if (typeof v[i][j] === "number") s += v[i][j]; return s; }
var A1 = almox(24), A2 = almox(24), A3 = almox(24), A4 = almox(24), A5 = almox(24), A6 = almox(24);
(function () { var s = soma(A2, 4), d = s % 24; A2[23][4] += d ? 24 - d : 0; })();           // média dos VALORES de A2 sai inteira
[3, 9, 10, 15, 19, 22].forEach(function (i) { A4[i][0] = ""; });                               // códigos em branco (Contagem)
[2, 7, 13, 20].forEach(function (i) { A6[i][3] = "—"; });                                      // QTD em falta (Mínimo ignora texto)
var MIN6 = Math.min.apply(null, A6.map(function (x) { return x[3]; }).filter(function (x) { return typeof x === "number"; }));
var MAX5 = Math.max.apply(null, A5.map(function (x) { return x[4]; }));
var SEN = [nr(1000, 9999), nr(1000, 9999), nr(1000, 9999), nr(1000, 9999)];
var LONGE = [["AE", 250, nr(100, 999)], ["BC", 600, nr(100, 999)], ["ZZ", 90, nr(100, 999)]];

function tabela(v, extra) {
  return Object.assign({ cab: ["B4:F4", CAB], vals: [["B5:F28", v]], grade: "B5:F28", foco: "B5" }, extra || {});
}
function longe(i, txt) {
  var L = LONGE[i];
  return { fim: 7, vals: [["B5:B6", [["ENDEREÇO:"], ["O QUE HÁ LÁ:"]]]], alvo: "C6", foco: "C6", t: txt,
    monta: async function (H) {
      var far = L[0] + H.linha(L[1]); H.r("C5").values = [[far]]; H.r("C5").format.font.bold = true; H.r("C5").format.font.color = "#A0442F"; H.r("B5:B6").format.font.bold = true;
      var b = H.ws.getRange(far); b.values = [[L[2]]]; b.format.fill.color = "#F0B84A"; b.format.font.bold = true;
    },
    confere: N.digitou("C6", L[2]) };
}
function estrela(lin, col, grade) {
  return { fim: 20, vals: [["B5", [["ENDEREÇO DA ★:"]]]], alvo: "D5", foco: "D5",
    monta: async function (H) { H.r(grade).format.fill.color = "#EEF2E3"; H.r(col + lin).values = [["★"]]; H.r(col + lin).format.font.color = "#A0442F"; H.r(col + lin).format.font.bold = true; H.r("B5").format.font.bold = true; },
    confere: async function (H, ctx) { var x = H.r("D5"); x.load("values"); await ctx.sync(); return String(x.values[0][0]).replace(/\s|\$/g, "").toUpperCase() === PALCO.motor.u.desloca(col + lin, H.off); } };
}
async function cofre(ctx, nome, lado, k, senha) {
  var w = await N.abaApoio(ctx, nome, ABA, lado);
  w.getRange("B2").values = [[(nome === "COFRE" ? "🔐 COFRE" : "🕳️ PORÃO") + " · senha do obstáculo " + k]]; w.getRange("B3").values = [[senha]];
  w.getRange("B2").format.font.bold = true; w.getRange("B3").format.font.size = 28; w.getRange("B3").format.font.bold = true; w.getRange("B3").format.font.color = "#A0442F";
  w.getRange("B5").values = [["Volte para a pista: Ctrl+Page " + (nome === "COFRE" ? "Up" : "Down") + "."]]; w.getRange("B5").format.font.italic = true;
}

var OBST = [
  // 1 · CTRL + SETAS
  { e: 0, fim: 47, t: "Chegue à ⚑ no fim da coluna C saltando com Ctrl+↓.", keys: ["Ctrl", "↓"], foco: "C5",
    vals: [["C5:C20", N.col(N.trecho(16, function () { return nr(10, 99); }))], ["C26:C33", N.col(N.trecho(8, function () { return nr(10, 99); }))], ["C40:C47", N.col(N.trecho(7, function () { return nr(10, 99); }).concat(["⚑"]))]],
    monta: async function (H) { H.r("C47").format.fill.color = "#F0B84A"; }, confere: N.chega(ABA, "C47") },
  { e: 0, fim: 8, t: "Saindo de B6, chegue à ⚑ no fim da mesma linha com Ctrl+→.", keys: ["Ctrl", "→"], foco: "B6",
    vals: [["B6:C6", [[nr(10, 99), nr(10, 99)]]], ["E6:G6", [[nr(10, 99), nr(10, 99), nr(10, 99)]]], ["I6", [["⚑"]]]],
    monta: async function (H) { H.r("I6").format.fill.color = "#F0B84A"; }, confere: N.chega(ABA, "I6") },
  { e: 0, fim: 30, t: "O cursor está em I30. Suba e vire à esquerda até a ⚑ (Ctrl + setas).", keys: ["Ctrl", "↑", "·", "Ctrl", "←"], foco: "I30",
    vals: [["I12:I30", N.col(N.trecho(19, function () { return nr(10, 99); }))], ["B12:D12", [["⚑", nr(10, 99), nr(10, 99)]]], ["F12:H12", [[nr(10, 99), nr(10, 99), nr(10, 99)]]]],
    monta: async function (H) { H.r("B12").format.fill.color = "#F0B84A"; }, confere: N.chega(ABA, "B12") },
  // 2 · OS EXTREMOS
  tabela(A1, { e: 1, fim: 28, t: "Vá ao fim real da aba com Ctrl+End e volte ao começo com Ctrl+Home.", keys: ["Ctrl", "End", "·", "Ctrl", "Home"], foco: "D10",
    monta: async function () { this._viu = false; }, confere: N.idaVolta(ABA, ["A1", "A4"]) }),
  tabela(A2, { e: 1, fim: 30, t: "Em que LINHA termina esta aba (a última célula usada)? Use Ctrl+End e DIGITE o número em H5.", keys: ["Ctrl", "End"], alvo: "H5",
    vals: [["B5:F28", A2], ["B30", [["fim do almoxarifado"]]], ["G5", [["LINHA →"]]]],
    confere: async function (H, ctx) { var x = H.r("H5"); x.load("values"); var u = await N.ultima(H.ws, ctx); return u.some(function (a) { return N.linCol(a)[0] === x.values[0][0]; }); } }),
  tabela(A3, { e: 1, fim: 28, t: "Em que COLUNA termina esta aba? Use Ctrl+End e DIGITE a letra em H5.", keys: ["Ctrl", "End"], alvo: "H5",
    vals: [["B5:F28", A3], ["G5", [["COLUNA →"]]], ["L9", [["📦"]]]],
    confere: async function (H, ctx) { var x = H.r("H5"); x.load("values"); var u = await N.ultima(H.ws, ctx); var t = String(x.values[0][0]).trim().toUpperCase();
      return !!t && u.some(function (a) { return N.letra(N.linCol(a)[1]) === t; }); } }),
  // 3 · IR PARA
  Object.assign(longe(0, "Vá até o endereço de C5 com a tecla F5 e DIGITE em C6 o número que está lá."), { e: 2, keys: ["F5", "endereço", "Enter"] }),
  Object.assign(longe(1, "Outro endereço em C5: tecla F5, Enter, leia e DIGITE em C6."), { e: 2, keys: ["F5", "endereço", "Enter"] }),
  Object.assign(longe(2, "Agora sem a tecla F5: use a CAIXA DE NOME para ir ao endereço de C5 e DIGITE em C6 o que há lá."), { e: 2, keys: ["Caixa de Nome", "endereço", "Enter"] }),
  // 4 · ENDEREÇO = COLUNA + LINHA
  Object.assign(estrela(15, "G", "B7:I20"), { e: 3, t: "Ache a ★ e DIGITE em D5 o endereço dela (letra da coluna + número da linha). A Caixa de Nome ajuda.", keys: ["clicar na ★", "ler a Caixa de Nome"] }),
  Object.assign(estrela(9, "C", "B7:I20"), { e: 3, t: "Outra ★: DIGITE o endereço dela em D5.", keys: ["clicar na ★", "ler a Caixa de Nome"] }),
  { e: 3, fim: 14, t: "Selecione exatamente o intervalo D8:G12 (use Shift + setas).", keys: ["Shift", "→", "↓"], foco: "B6",
    monta: async function (H) { H.r("D8:G12").format.fill.color = "#EEF2E3"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = H.r("D8:G12").format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; }); },
    confere: N.seleciona(ABA, "D8:G12") },
  // 5 · TROCAR DE ABA
  { e: 4, fim: 6, t: "A aba depois desta (COFRE) tem uma senha. Ctrl+Page Down, leia, volte com Ctrl+Page Up e DIGITE em C5.", keys: ["Ctrl", "Page Down", "·", "Ctrl", "Page Up"],
    vals: [["B5", [["SENHA:"]]]], alvo: "C5", foco: "C5",
    monta: async function (H, ctx) { await cofre(ctx, "COFRE", "depois", 13, SEN[0]); H.ws.activate(); }, confere: N.digitou("C5", SEN[0]) },
  { e: 4, fim: 6, t: "Agora a senha está na aba ANTES desta (PORÃO). Vá, leia, volte e DIGITE em C5.", keys: ["Ctrl", "Page Up", "·", "Ctrl", "Page Down"],
    vals: [["B5", [["SENHA:"]]]], alvo: "C5", foco: "C5",
    monta: async function (H, ctx) { await cofre(ctx, "PORÃO", "antes", 14, SEN[1]); H.ws.activate(); }, confere: N.digitou("C5", SEN[1]) },
  { e: 4, fim: 7, t: "Duas senhas: a do COFRE em C5 e a do PORÃO em C6.", keys: ["Ctrl", "Page Down", "·", "Ctrl", "Page Up"],
    vals: [["B5:B6", [["COFRE:"], ["PORÃO:"]]]], alvo: ["C5", "C6"], foco: "C5",
    monta: async function (H, ctx) { await cofre(ctx, "COFRE", "depois", 15, SEN[2]); await cofre(ctx, "PORÃO", "antes", 15, SEN[3]); H.ws.activate(); },
    confere: async function (H, ctx) { return (await N.digitou("C5", SEN[2])(H, ctx)) && (await N.digitou("C6", SEN[3])(H, ctx)); } },
  // 6 · BARRA DE STATUS: SOMA E MÉDIA
  tabela(A1, { e: 5, fim: 28, t: "Quantas peças há no almoxarifado? Selecione a QTD (E5:E28), leia a SOMA na barra de status e DIGITE em I5.", keys: ["selecionar", "Soma no rodapé"],
    vals: [["B5:F28", A1], ["H5", [["SOMA →"]]]], alvo: "I5", foco: "E5", confere: N.digitou("I5", soma(A1, 3)) }),
  tabela(A2, { e: 5, fim: 28, t: "Qual a MÉDIA dos VALORES (F5:F28)? Leia na barra de status e DIGITE em I5.", keys: ["selecionar", "Média no rodapé"],
    vals: [["B5:F28", A2], ["H5", [["MÉDIA →"]]]], alvo: "I5", foco: "F5", confere: N.digitou("I5", soma(A2, 4) / 24) }),
  tabela(A3, { e: 5, fim: 28, t: "Some só a QTD do trecho pintado de laranja e DIGITE em I5.", keys: ["selecionar o trecho", "Soma no rodapé"],
    vals: [["B5:F28", A3], ["H5", [["SOMA →"]]]], alvo: "I5", foco: "B5",
    monta: async function (H) { H.r("E11:E18").format.fill.color = "#F8CBA0"; }, confere: N.digitou("I5", soma(A3, 3, 6, 14)) }),
  // 7 · CONTAGEM, MÁXIMO E MÍNIMO
  tabela(A4, { e: 6, fim: 28, t: "Quantos itens têm CÓDIGO (B5:B28)? Leia a CONTAGEM na barra de status (sem o cabeçalho!) e DIGITE em I5.", keys: ["selecionar", "Contagem no rodapé"],
    vals: [["B5:F28", A4], ["H5", [["CONTAGEM →"]]]], alvo: "I5", foco: "B5", confere: N.digitou("I5", 18) }),
  tabela(A5, { e: 6, fim: 28, t: "Qual o MAIOR valor unitário (F5:F28)? Ligue o MÁXIMO na barra (botão direito) e DIGITE em I5.", keys: ["botão direito na barra", "✔ Máximo"],
    vals: [["B5:F28", A5], ["H5", [["MÁXIMO →"]]]], alvo: "I5", foco: "F5", confere: N.digitou("I5", MAX5) }),
  tabela(A6, { e: 6, fim: 28, t: "Qual a MENOR QTD (E5:E28)? Os traços são itens em falta, não contam. DIGITE em I5.", keys: ["botão direito na barra", "✔ Mínimo"],
    vals: [["B5:F28", A6], ["H5", [["MÍNIMO →"]]]], alvo: "I5", foco: "E5", confere: N.digitou("I5", MIN6) }),
  // 8 · SELEÇÃO RELÂMPAGO (prepara o desafio)
  // (16/12/2026) os obstáculos SEM DICA e MEIA DICA guardam as teclas de verdade: a 💡 custa 1 ⭐ e agora mostra o atalho, não "?"
  { e: 7, fim: 40, t: "Do C5, selecione a coluna inteira de dados até o último número com Ctrl+Shift+↓.", keys: ["Ctrl", "Shift", "↓"], foco: "C5",
    cab: ["C4:C4", ["QTD"]], vals: [["C5:C40", N.col(N.trecho(36, function () { return nr(1, 99); }))]], confere: N.seleciona(ABA, "C5:C40") },
  { e: 7, fim: 22, t: "Do D8, selecione a ilha inteira: Ctrl+Shift+→ e depois Ctrl+Shift+↓.", keys: ["Ctrl", "Shift", "→", "·", "Ctrl", "Shift", "↓"], foco: "D8",
    vals: [["D8:H20", N.trecho(13, function () { return N.trecho(5, function () { return nr(1, 99); }); })]],
    monta: async function (H) { H.r("D8:H20").format.fill.color = "#FCE4B6"; }, confere: N.seleciona(ABA, "D8:H20") },
  { e: 7, fim: 20, t: "A ilha verde tem buracos. Com o cursor dentro dela, selecione a ilha toda de uma vez (região atual).", keys: ["Ctrl", "T", "ou", "Ctrl", "Shift", "Barra de espaço"], foco: "E10",
    vals: [["B6:G18", N.trecho(13, function (i) { return N.trecho(6, function (j) { return i > 0 && i < 12 && j > 0 && j < 5 && r() < 0.3 && !(i === 4 && j === 3) ? "" : nr(1, 9); }); })]],
    monta: async function (H) { H.r("B6:G18").format.fill.color = "#E2EFDA"; }, confere: N.seleciona(ABA, "B6:G18") }
];
if (PALCO.teste) PALCO.teste.pista1 = { OBST: OBST };

return {
  cod: 1, obst: OBST,
  estacoes: ["CTRL + SETAS", "OS EXTREMOS", "IR PARA", "ENDEREÇO E SELEÇÃO", "TROCAR DE ABA", "SOMA E MÉDIA NO RODAPÉ", "CONTAGEM, MÁXIMO E MÍNIMO", "SELEÇÃO RELÂMPAGO"],
  emo: ["⚡", "🧱", "🎯", "📍", "🗂️", "➕", "🔢", "🏝️"],
  regra: "O PALCO enxerga onde está o seu cursor, o que você selecionou e o que você DIGITOU. Mouse em repouso: o relógio mostra quem procurou com a rodinha.",
  aviso: { ic: "🏴‍☠️", t: "Desafio CAÇA AO TESOURO", d: "O pirata Barba-Ruiva escondeu um tesouro num mapa de 1.600 linhas. Tudo o que você treinou aqui vira ferramenta de caça.",
    msg: "Próxima parada: a Reflexão e depois o Caça ao Tesouro." }
};
