// PALCO EXCEL · Encontro 11 · DESAFIO O LABORATÓRIO DE CORES (versão pelo link)
// Arquétipo: ALQUIMIA/RECEITAS. A aba BANCADA E11 é a prateleira de uma fábrica de tintas: 10 latas (colunas D:M).
// Cada lata se monta com BUSCAS no catálogo do Fornecedor: a cor (PROCV exato), o rótulo (coluna certa e $), a secagem
// (PROCV aproximado), o brilho (PROCH na cartela deitada), o pedido por nome (PROCX para a esquerda com "SOB ENCOMENDA"),
// a porta do Estagiário (validação de número e de data) e, invertendo, a cartela da cliente (lista suspensa: o aluno escolhe
// o pigmento que dá a cor da amostra). O PALCO PINTA cada lata com a cor que a fórmula buscou; não há célula de resposta.
// A prova é O LOTE NOVO: o caminhão do Fornecedor embaralha o catálogo, muda tons, preços, temperaturas e a cartela, e o
// Estagiário tenta digitar besteira. Valor digitado fica com "tinta velha".
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
var COLS = ["D", "E", "F", "G", "H", "I", "J", "K", "L", "M"]; // lata 1..10
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function eHex(v) { return typeof v === "string" && /^#[0-9A-F]{6}$/i.test(v); }
function eErro(v) { return typeof v === "string" && /^#(N\/A|N\/D|REF!|VALUE!|VALOR!|DIV\/0!|NAME\?|NOME\?|NUM!|NULL!|NULO!|SPILL!|DESPEJAR!|CALC!|GETTING_DATA|FIELD!|BLOCKED!|CONNECT!|UNKNOWN!|BUSY!)/i.test(v); }
function eForm(f) { return typeof f === "string" && f.charAt(0) === "="; }
function perto(a, b, tol) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= (tol || 1e-6); }
function semAc(s) { return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toUpperCase(); }
function igual(a, b) { return typeof a === "number" || typeof b === "number" ? perto(Number(a), Number(b), 0.005) && a !== "" && b !== "" : semAc(a) === semAc(b); }
function serial(a, m, d) { return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
function dataTxt(x) { if (typeof x !== "number") return String(x); var d = new Date(Date.UTC(1899, 11, 30) + Math.round(x) * 86400000); return String(d.getUTCDate()).padStart(2, "0") + "/" + String(d.getUTCMonth() + 1).padStart(2, "0") + "/" + d.getUTCFullYear(); }
function reais(x) { return typeof x === "number" ? "R$ " + x.toFixed(2).replace(".", ",") : String(x); }

// ---------------------------------------------------------------- o mundo
var ABA = "BANCADA E11";
// pigmentos (nome, cor, família do código). Há pares parecidos de propósito (a cartela da fase 7 pede atenção).
var POTE = [
  ["Azul Royal", "#1F4FB8", "AZ"], ["Azul Céu", "#5DADE2", "AZ"], ["Azul Petróleo", "#1B5E6B", "AZ"], ["Azul Marinho", "#1B2A55", "AZ"],
  ["Verde Musgo", "#5B6B2E", "VD"], ["Verde Limão", "#A8D63A", "VD"], ["Verde Bandeira", "#1E8E3E", "VD"], ["Verde Água", "#7FD1C1", "VD"],
  ["Vermelho Fogo", "#D2232A", "VM"], ["Vinho", "#6E1E2E", "VM"], ["Coral", "#F57A62", "VM"], ["Rosa Chá", "#E8B4A8", "RS"],
  ["Magenta", "#C2187A", "RS"], ["Lilás", "#B69ADB", "RX"], ["Roxo Uva", "#5B2A7A", "RX"], ["Amarelo Ouro", "#F2B21B", "AM"],
  ["Amarelo Canário", "#F7E35A", "AM"], ["Laranja Cenoura", "#EE7A1E", "LR"], ["Terracota", "#B5532F", "LR"], ["Marrom Café", "#5A3B26", "MR"],
  ["Bege Areia", "#D9C49A", "MR"], ["Cinza Grafite", "#3E444A", "CZ"], ["Cinza Pérola", "#C9CCD1", "CZ"], ["Branco Neve", "#F7F7F2", "BR"],
  ["Preto Ônix", "#15161A", "PT"], ["Caramelo", "#B8742E", "MR"], ["Turquesa", "#1FB5B0", "AZ"], ["Mostarda", "#C9A227", "AM"]];
var FANTASMAS = ["Rosa Chiclete", "Azul Calcinha", "Verde Neon", "Dourado Real", "Prata Lunar", "Laranja Neon", "Cobre Antigo", "Roxo Galáxia"];
var BASES = ["Água", "Óleo", "Epóxi"];
var NCAT = 20;
var FAIXAS = [[0, 12], [10, 8], [16, 6], [22, 5], [28, 4], [34, 3]]; // a partir de °C → horas de secagem
var VERNIZ = [["V-FOS", "Fosco"], ["V-SED", "Seda"], ["V-ACE", "Acetinado"], ["V-SEM", "Semibrilho"], ["V-BRI", "Brilhante"]];
var ABERTURA = serial(2027, 1, 4); // a fábrica reabre: nenhuma entrega antes disso

// linhas e áreas da bancada
var L = { TOPO_ABRE: "F4", LOTE: "H4", NOME: 6, C1: 7, C2: 8,
  F1: 10, COD: 11, COR: 12, F2: 14, PIG: 15, PRECO: 16, F3: 18, TEMP: 19, SECA: 20, F4: 22, VERN: 23, BRILHO: 24,
  F5: 26, PED: 27, F6: 29, QTD: 30, ENT: 31, F7: 33, AMO: 34, SG: 36, SGR: 37, SGV: 38, FIM: 44,
  CAT0: 11, CAT1: 30, FX0: 33, FX1: 38, VN0: 41, VN1: 43 };
var CAT = "$O$" + L.CAT0 + ":$S$" + L.CAT1, CATN = "P" + L.CAT0 + ":P" + L.CAT1, CATC = "O" + L.CAT0 + ":O" + L.CAT1;
var FX = "$O$" + L.FX0 + ":$P$" + L.FX1, VN = "$O$" + L.VN0 + ":$T$" + L.VN1;

function secagem(t) { var h = null; FAIXAS.forEach(function (f) { if (t >= f[0]) h = f[1]; }); return h; }
function porCod(D, c) { for (var i = 0; i < D.cat.length; i++) if (semAc(D.cat[i].cod) === semAc(c)) return D.cat[i]; return null; }
function porNome(D, n) { for (var i = 0; i < D.cat.length; i++) if (semAc(D.cat[i].nome) === semAc(n)) return D.cat[i]; return null; }
function porHex(D, h) { for (var i = 0; i < D.cat.length; i++) if (semAc(D.cat[i].hex) === semAc(h)) return D.cat[i]; return null; }
function vern(D, c) { for (var i = 0; i < D.vn.length; i++) if (D.vn[i].cod === c) return D.vn[i]; return null; }
// tom do lote novo: o mesmo pigmento, um pouco mais claro ou escuro
function tom(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  function q(x) { return Math.max(0, Math.min(255, Math.round(f > 0 ? x + (255 - x) * f : x * (1 + f)))); }
  return "#" + [q(r), q(g), q(b)].map(function (x) { return x.toString(16).padStart(2, "0"); }).join("").toUpperCase(); }

// Excel: PROCV aproximado é busca binária. Simulação só para garantir que o catálogo sorteado "engana" quem esquece o FALSO.
function procvAprox(chaves, x) { var lo = 0, hi = chaves.length - 1; x = semAc(x);
  while (lo <= hi) { var m = (lo + hi) >> 1; if (semAc(chaves[m]) <= x) lo = m + 1; else hi = m - 1; } return hi; }

function mundoGen(U, tent) {
  var g = Sorte("CORES|" + U + "|" + tent), pote = g.emb(POTE.slice()).slice(0, NCAT), usados = {};
  var cat = pote.map(function (p) { var c; do { c = p[2] + "-" + String(g.ent(1, 89)).padStart(2, "0"); } while (usados[c]); usados[c] = 1;
    return { cod: c, nome: p[0], hex: p[1], base: g.um(BASES), preco: g.ent(189, 799) / 10 }; });
  var D = { cat: cat, ped: [], temp: [], vn: [], vped: [], nomes: [], qtd: [], ent: [], amo: [], sg: null };
  var idx = g.emb(serie(NCAT, function (i) { return i; }));
  D.ped = idx.slice(0, 10).map(function (i) { return cat[i].cod; });
  // o catálogo vem fora de ordem: quem esquece o FALSO tem que errar em pelo menos 3 latas
  var ch = cat.map(function (c) { return c.cod; }), erra = D.ped.filter(function (c) { var j = procvAprox(ch, c); return j < 0 || ch[j] !== c; }).length;
  if (erra < 3) return null;
  // temperaturas: todas as faixas aparecem, uma bem na fronteira
  var tf = g.emb(FAIXAS.map(function (f, i) { return i < FAIXAS.length - 1 ? g.ent(f[0], FAIXAS[i + 1][0] - 1) : g.ent(f[0], 39); }).concat([g.um(FAIXAS).slice(0, 1)[0] || 10]));
  while (tf.length < 10) tf.push(g.ent(2, 39));
  D.temp = g.emb(tf.slice(0, 10)).map(function (t) { return Math.max(1, t); });
  D.vn = g.emb(VERNIZ.map(function (v, i) { return { cod: v[0], nome: v[1], brilho: [5, 15, 30, 60, 90][i], dem: [2, 2, 2, 3, 3][i] }; }));
  D.vped = serie(10, function (i) { return VERNIZ[i % 5][0]; }); g.emb(D.vped);
  // fase 5: pedidos por NOME, dois que não existem no catálogo
  var outros = g.emb(idx.slice(0, 16)).slice(0, 8).map(function (i) { return cat[i].nome; }), fant = g.emb(FANTASMAS.slice()).slice(0, 2);
  D.nomes = g.emb(outros.concat(fant));
  D.qtd = serie(10, function () { return g.ent(1, 20); });
  D.ent = serie(10, function () { return ABERTURA + g.ent(0, 40); });
  // fase 7: amostras da cliente (10 pigmentos diferentes do catálogo; pelo menos um par parecido)
  var am = g.emb(idx.slice()).slice(0, 10).map(function (i) { return cat[i].hex; });
  D.amo = am;
  D.sg = cat[g.ent(0, NCAT - 1)].cod;
  return D;
}
function mundo(U) { for (var t = 0; t < 200; t++) { var D = mundoGen(U, t); if (D) return D; } throw new Error("sorteio sem mundo válido"); }

// ---------------------------------------------------------------- a verdade: o que cada lata TEM que mostrar
function verdade(D) {
  var V = { cod: [], cor: [], pig: [], preco: [], seca: [], brilho: [], escolha: [] };
  for (var i = 0; i < 10; i++) {
    V.seca.push(secagem(D.temp[i])); var vv = vern(D, D.vped[i]); V.brilho.push(vv ? vv.brilho : null);
    var p = porCod(D, D.ped[i]); V.cod.push(D.ped[i]); V.cor.push(p.hex); V.pig.push(p.nome); V.preco.push(p.preco);
    var e = porHex(D, D.amo[i]); V.escolha.push(e ? e.nome : null);
  }
  // fase 5: o código vem do NOME do pedido
  V.cod5 = D.nomes.map(function (n) { var p = porNome(D, n); return p ? p.cod : "SOB ENCOMENDA"; });
  V.cor5 = D.nomes.map(function (n) { var p = porNome(D, n); return p ? p.hex : null; });
  V.cor7 = D.amo.slice();
  return V;
}

// ---------------------------------------------------------------- O LOTE NOVO (a prova): 2 caminhões por fase
// cada lote: { txt, D (dados novos), tipo }
var FALA = {
  embaralha: "🚚 O caminhão do lote novo chegou e o Fornecedor reorganizou o catálogo: as linhas mudaram de ordem.",
  tons: "🎨 O lote novo saiu em outro tom: alguns pigmentos ficaram mais claros ou mais escuros no catálogo.",
  precos: "💸 O Fornecedor reajustou os preços por litro.",
  previsao: "🌡️ A previsão mudou: a temperatura da estufa de algumas latas é outra.",
  cartela: "🇮🇹 Chegou a cartela nova do verniz importado: as colunas mudaram de ordem e o brilho de alguns vernizes mudou.",
  cliente: "📞 A cliente ligou e trocou o nome de alguns pedidos (um deles não existe no catálogo).",
  estagiario: "🧑‍🔧 O Estagiário chegou para \"ajudar\" e vai digitar na ficha das latas…",
  intruso: "🧑‍🔧 O Estagiário vai escrever o nome do pigmento à mão, sem a lista…"
};
var ROTEIRO = [null, ["embaralha", "tons"], ["precos", "embaralha"], ["previsao", "embaralha"], ["cartela", "embaralha"], ["cliente", "embaralha"], ["estagiario", "estagiario"], ["intruso", "embaralha"]];
function lotes(U, k, n, D0) {
  var g = Sorte("LOTE|" + U + "|" + k + "|" + n), D = copia(D0), out = [];
  ROTEIRO[k].forEach(function (tipo, w) {
    D = copia(D); var tent = null;
    if (tipo === "embaralha") { var ant = D.cat.map(function (c) { return c.cod; }).join(); do { g.emb(D.cat); } while (D.cat.map(function (c) { return c.cod; }).join() === ant); }
    if (tipo === "tons") { // muda o tom de 4 pigmentos, pelo menos 2 pedidos
      var alvo = g.emb(D.ped.slice()).slice(0, 2).concat(g.emb(D.cat.map(function (c) { return c.cod; })).slice(0, 2));
      alvo.forEach(function (c) { var p = porCod(D, c); p.hex = tom(p.hex, (g.r() < 0.5 ? -1 : 1) * (0.18 + g.r() * 0.12)); }); }
    if (tipo === "precos") D.cat.forEach(function (c) { if (g.r() < 0.7) c.preco = Math.round((c.preco + g.ent(10, 90) / 10) * 10) / 10; });
    if (tipo === "previsao") { var ix = g.emb(serie(10, function (i) { return i; })).slice(0, 5);
      ix.forEach(function (i) { var t; do { t = g.ent(2, 39); } while (secagem(t) === secagem(D.temp[i])); D.temp[i] = t; }); }
    if (tipo === "cartela") { var a0 = D.vn.map(function (v) { return v.cod; }).join(); do { g.emb(D.vn); } while (D.vn.map(function (v) { return v.cod; }).join() === a0);
      var usados = D.vped.slice(); g.emb(usados).slice(0, 2).forEach(function (c) { var v = vern(D, c); v.brilho = Math.min(95, v.brilho + g.ent(1, 4) * 5); }); }
    if (tipo === "cliente") { // troca 3 nomes: um vira fantasma, um fantasma vira pigmento, um troca de pigmento
      var fi = D.nomes.map(function (nm, i) { return porNome(D, nm) ? -1 : i; }).filter(function (i) { return i >= 0; }), ri = D.nomes.map(function (nm, i) { return porNome(D, nm) ? i : -1; }).filter(function (i) { return i >= 0; });
      var livres = D.cat.map(function (c) { return c.nome; }).filter(function (nm) { return D.nomes.indexOf(nm) < 0; }), fl = FANTASMAS.filter(function (nm) { return D.nomes.indexOf(nm) < 0; });
      g.emb(ri); g.emb(livres); g.emb(fl);
      if (fi.length) D.nomes[fi[0]] = livres.pop();
      D.nomes[ri[0]] = fl.pop(); D.nomes[ri[1]] = livres.pop(); }
    if (tipo === "estagiario") { // tentativas na ficha: o que a validação tem que recusar e o que tem que aceitar
      var qr = [0, g.ent(21, 60), -g.ent(1, 9), g.ent(2, 9) + 0.5, "mil"], er = [ABERTURA - g.ent(1, 30), ABERTURA - g.ent(200, 500), "amanhã"];
      tent = w === 0 ? [{ l: "QTD", i: g.ent(0, 9), x: qr[g.ent(0, 1)], ruim: true }, { l: "QTD", i: g.ent(0, 9), x: qr[g.ent(2, 4)], ruim: true }, { l: "ENT", i: g.ent(0, 9), x: er[0], ruim: true }, { l: "QTD", i: g.ent(0, 9), x: g.ent(1, 20), ruim: false }]
        : [{ l: "ENT", i: g.ent(0, 9), x: er[g.ent(1, 2)], ruim: true }, { l: "QTD", i: g.ent(0, 9), x: qr[g.ent(0, 4)], ruim: true }, { l: "ENT", i: g.ent(0, 9), x: ABERTURA + g.ent(0, 60), ruim: false }, { l: "QTD", i: g.ent(0, 9), x: [1, 20][g.ent(0, 1)], ruim: false }]; }
    if (tipo === "intruso") { var nm = g.um(D.cat).nome; tent = [{ l: "PED", i: g.ent(0, 9), x: g.um([nm.charAt(0) + nm.slice(2), nm.slice(0, -1), g.um(FANTASMAS)]), ruim: true }]; }
    out.push({ tipo: tipo, txt: FALA[tipo], D: D, tent: tent });
  });
  return out;
}

// ---------------------------------------------------------------- as 7 fases
var FASES = [null,
  { nome: "A COR DO PEDIDO", ic: "🎨", cor: "#1F4FB8", regra: "Cada lata busca a COR do seu código no catálogo com PROCV exato (FALSO) e a tabela travada com $." },
  { nome: "O RÓTULO", ic: "🏷️", cor: "#7D3C98", regra: "O rótulo traz o PIGMENTO e o PREÇO por litro: o número da coluna conta a partir da 1ª coluna DO CATÁLOGO." },
  { nome: "A ESTUFA", ic: "🌡️", cor: "#B9770E", regra: "A secagem sai da tabela de faixas pela temperatura: PROCV com VERDADEIRO (aproximado)." },
  { nome: "O VERNIZ IMPORTADO", ic: "✨", cor: "#117A65", regra: "A cartela do verniz é deitada: PROCH procura o código na 1ª linha e devolve o BRILHO (linha 2)." },
  { nome: "O PEDIDO POR NOME", ic: "📞", cor: "#A93226", regra: "A cliente pede pelo NOME: o CÓDIGO da lata vira PROCX(nome; nomes; códigos; \"SOB ENCOMENDA\")." },
  { nome: "A PORTA DO ESTAGIÁRIO", ic: "🚧", cor: "#566573", regra: "QTD só aceita inteiro de 1 a 20 (com mensagem) e ENTREGA só a partir da reabertura (alerta Parar)." },
  { nome: "A CARTELA DA CLIENTE", ic: "🧪", cor: "#1E8449", regra: "Inverta: a cliente traz só a AMOSTRA. O pedido vira lista suspensa dos pigmentos, e você escolhe o que dá a cor." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];

function cad(i, r, rot, esp, x) { return Object.assign({ a: COLS[i] + r, i: i, r: r, rot: rot, esp: esp }, x || {}); }
function pecas(k, D) {
  var V = verdade(D), out = [], i;
  for (i = 0; i < 10; i++) {
    var n = "lata " + (i + 1);
    if (k === 1) out.push(cad(i, L.COR, "🎨 cor · " + n, V.cor[i], { tipo: "cor", fn: "VLOOKUP" }));
    if (k === 2) { out.push(cad(i, L.PIG, "🏷️ pigmento · " + n, V.pig[i], { tipo: "pig", fn: "VLOOKUP", col: 2 })); out.push(cad(i, L.PRECO, "🏷️ preço · " + n, V.preco[i], { tipo: "preco", fn: "VLOOKUP", col: 5 })); }
    if (k === 3) out.push(cad(i, L.SECA, "🌡️ secagem · " + n, V.seca[i], { tipo: "seca", fn: "VLOOKUP" }));
    if (k === 4) out.push(cad(i, L.BRILHO, "✨ brilho · " + n, V.brilho[i], { tipo: "brilho", fn: "HLOOKUP" }));
    if (k === 5) { out.push(cad(i, L.COD, "📞 código · " + n, V.cod5[i], { tipo: "cod5", fn: "XLOOKUP" }));
      if (V.cor5[i]) out.push(cad(i, L.COR, "🎨 cor · " + n, V.cor5[i], { tipo: "cor5" })); }
    if (k === 6) { out.push(cad(i, L.QTD, "🚧 QTD · " + n, D.qtd[i], { tipo: "qtd", dv: true })); out.push(cad(i, L.ENT, "🚧 ENTREGA · " + n, D.ent[i], { tipo: "ent", dv: true })); }
    if (k === 7) { out.push(cad(i, L.PED, "🧪 pedido (lista) · " + n, V.escolha[i], { tipo: "lista", dv: true }));
      out.push(cad(i, L.COD, "📞 código · " + n, porNome(D, V.escolha[i]).cod, { tipo: "cod7", fn: "XLOOKUP" }));
      out.push(cad(i, L.COR, "🎨 cor · " + n, V.cor7[i], { tipo: "cor7" })); }
  }
  return out;
}

// ---------------------------------------------------------------- leitura de fórmulas (o Office.js devolve em inglês, com vírgulas)
function norm(f) { return String(f || "").toUpperCase().replace(/\s/g, ""); }
function semCif(f) { return norm(f).replace(/\$/g, ""); }
function temFn(f, n) { return new RegExp("(^|[^A-Z.])(_XLFN\\.)?" + n + "\\(").test(norm(f)); }
function refA(f, a) { return new RegExp("(^|[^A-Z0-9])" + a + "(?![0-9])").test(semCif(f)); }
// argumentos da 1ª chamada de fn (respeita parênteses e aspas)
function args(f, fn) {
  var s = norm(f), m = new RegExp("(^|[^A-Z.])(_XLFN\\.)?" + fn + "\\(").exec(s); if (!m) return null;
  var i = m.index + m[0].length, d = 0, q = false, cur = "", out = [];
  for (; i < s.length; i++) { var ch = s[i];
    if (ch === '"') q = !q;
    if (!q && ch === "(") d++;
    if (!q && ch === ")") { if (d === 0) { out.push(cur); return out; } d--; }
    if (!q && d === 0 && (ch === "," || ch === ";")) { out.push(cur); cur = ""; continue; }
    cur += ch; }
  out.push(cur); return out;
}
function travada(a, faixa) { var x = String(a || "").replace(/^.*!/, ""); return x === faixa; }
function semTrava(a, faixa) { return String(a || "").replace(/^.*!/, "").replace(/\$/g, "") === faixa.replace(/\$/g, ""); }
function falso(a) { return a === "FALSE" || a === "0" || a === "FALSO"; }
function verdadeiro(a) { return a === undefined || a === "TRUE" || a === "1" || a === "VERDADEIRO"; }

// por que a peça está errada (null = certa); dv = validação da célula (fases 6 e 7)
function porque(k, pc, v, f, D, dv) {
  var V = verdade(D), i = pc.i, A;
  if (pc.tipo === "qtd" || pc.tipo === "ent") return porqueDV(pc, v, dv);
  if (pc.tipo === "lista") {
    var q = porqueLista(dv); if (q) return q;
    if (v === "" || v == null) return ["vazio", "escolha o pigmento na lista (Alt+↓)"];
    if (!porNome(D, v)) return ["torto", "\"" + v + "\" não é um pigmento do catálogo"];
    if (!igual(v, pc.esp)) { var p = porNome(D, v); return ["torto", "a lata sai " + p.nome + " (" + p.hex + "), mas a amostra é outra cor: compare com a cartela pintada do catálogo"]; }
    return null;
  }
  if (v === "" || v == null) return ["vazio", "vazia: falta a fórmula"];
  if (!eForm(f) && !eErro(v)) return ["papel", "valor digitado: é tinta velha, não acompanha o lote novo"];
  if (pc.tipo === "cor5" || pc.tipo === "cor7") {
    if (eErro(v)) return ["erro", v + ": a cor quebrou porque o CÓDIGO (linha " + L.COD + ") não achou o pigmento"];
    if (!igual(v, pc.esp)) return ["torto", "a lata saiu " + v + ", o pedido pede " + pc.esp + (pc.tipo === "cor7" ? " (a cor da amostra)" : "") + ": confira a linha " + L.COD];
    return null;
  }
  if (!temFn(f, pc.fn)) {
    if (pc.tipo === "brilho" && temFn(f, "VLOOKUP")) return ["torto", "a cartela do verniz é DEITADA: o PROCV procura numa coluna; aqui é PROCH (procura na 1ª LINHA)"];
    if ((pc.tipo === "cod5" || pc.tipo === "cod7") && temFn(f, "VLOOKUP")) return ["torto", "o código está à ESQUERDA do nome: o PROCV só olha para a direita. Use PROCX"];
    return ["torto", "use " + { VLOOKUP: "PROCV", HLOOKUP: "PROCH", XLOOKUP: "PROCX" }[pc.fn]];
  }
  A = args(f, pc.fn) || [];
  if (pc.tipo === "cor" || pc.tipo === "pig" || pc.tipo === "preco") {
    if (!falso(A[3])) return ["torto", "sem FALSO (ou 0) no fim: o catálogo está FORA DE ORDEM e a busca aproximada pega o pigmento errado sem avisar"];
    if (!travada(A[1], CAT)) { if (semTrava(A[1], CAT)) return ["torto", "a tabela não está travada ($O$" + L.CAT0 + ":$S$" + L.CAT1 + "): quando o catálogo cresce ou a fórmula é copiada, ela anda"];
      return ["torto", "a tabela tem que ser o catálogo inteiro, travado: $O$" + L.CAT0 + ":$S$" + L.CAT1 + " (de " + A[1] + " não serve)"]; }
    if (!refA(f, COLS[i] + L.COD)) return ["torto", "o que procurar é o CÓDIGO da própria lata (" + COLS[i] + L.COD + ")"];
    var colN = Number(A[2]), alvoC = { cor: 3, pig: 2, preco: 5 }[pc.tipo];
    if (eErro(v) && /REF/.test(v)) return ["erro", v + ": coluna " + A[2] + " não existe no catálogo, que só tem 5 colunas. Conte a partir da 1ª coluna DA TABELA (O = 1)"];
    if (colN && colN !== alvoC) { var nomeC = ["", "CÓDIGO", "PIGMENTO", "COR", "BASE", "PREÇO/L"][colN] || "?";
      return ["torto", "coluna " + colN + " é " + nomeC + "; " + { cor: "a COR é a coluna 3", pig: "o PIGMENTO é a coluna 2", preco: "o PREÇO/L é a coluna 5" }[pc.tipo] + " (conte a partir de O)"]; }
  }
  if (pc.tipo === "seca") {
    if (falso(A[3])) return ["torto", "com FALSO, o PROCV procura a temperatura EXATA (" + D.temp[i] + "°C), que não está na tabela de faixas: faixa pede VERDADEIRO"];
    if (!travada(A[1], FX)) return ["torto", "a tabela de faixas tem que ser " + FX + ", travada com $"];
    if (Number(A[2]) !== 2) return ["torto", "a secagem é a coluna 2 da tabela de faixas"];
  }
  if (pc.tipo === "brilho") {
    if (!falso(A[3])) return ["torto", "o código do verniz é exato: PROCH com FALSO (a cartela não está em ordem)"];
    var okT = travada(A[1], VN) || travada(A[1], "$P$" + L.VN0 + ":$T$" + L.VN1);
    if (!okT) return ["torto", "a cartela tem que ser " + VN + " (ou $P$" + L.VN0 + ":$T$" + L.VN1 + "), travada com $"];
    if (Number(A[2]) === 3) return ["torto", "linha 3 da cartela é DEMÃOS; o BRILHO é a linha 2"];
  }
  if (pc.tipo === "cod5" || pc.tipo === "cod7") {
    if (!refA(f, COLS[i] + L.PED)) return ["torto", "o que procurar é o NOME do pedido (" + COLS[i] + L.PED + ")"];
    if (!travada(A[1], "$P$" + L.CAT0 + ":$P$" + L.CAT1)) return ["torto", "onde procurar = os NOMES do catálogo travados: $P$" + L.CAT0 + ":$P$" + L.CAT1];
    if (!travada(A[2], "$O$" + L.CAT0 + ":$O$" + L.CAT1)) return ["torto", "o que devolver = os CÓDIGOS do catálogo travados: $O$" + L.CAT0 + ":$O$" + L.CAT1];
    if (eErro(v) && /N\/[AD]/.test(v)) return ["erro", v + ": \"" + D.nomes[i] + "\" não existe no catálogo. O 4º argumento do PROCX diz o que mostrar: \"SOB ENCOMENDA\""];
    if (pc.esp === "SOB ENCOMENDA" && !igual(v, "SOB ENCOMENDA")) return ["torto", "quando não acha, a lata tem que dizer exatamente \"SOB ENCOMENDA\" (4º argumento do PROCX)"];
  }
  if (eErro(v)) return ["erro", v + ": a busca quebrou"];
  if (igual(v, pc.esp)) return null;
  var mostra = function (x) { return pc.tipo === "preco" ? reais(x) : pc.tipo === "seca" ? x + " h" : pc.tipo === "brilho" ? x + "%" : String(x); };
  if (pc.tipo === "seca" && typeof v === "number" && FAIXAS.some(function (f2) { return f2[0] === v; })) return ["torto", "devolveu a coluna 1 (o começo da faixa); a secagem é a coluna 2"];
  return ["torto", "a lata pede " + mostra(pc.esp) + ", a fórmula deu " + mostra(v)];
}

// ---------------------------------------------------------------- validação de dados (fases 6 e 7)
function tipoDV(dv) { return String(dv && dv.type || "").toLowerCase(); }
function regra(dv, nome) { try { return dv.rule[nome] || null; } catch (e) { return null; } }
// o Excel devolve os limites como fórmula em texto ("=1", "=46391", "=$F$4"): tira o "=" antes de ler o número ou a data
function num(f, abre) { if (typeof f === "number") return f; var s = String(f == null ? "" : f).trim().replace(/^=/, "").replace(/\s+/g, "");
  if (/^\$?F\$?4$/i.test(s)) return abre; if (/^-?\d+([.,]\d+)?$/.test(s)) return Number(s.replace(",", "."));
  var d = /^(?:_XLFN\.)?(?:DATE|DATA)\((\d{4})[,;](\d{1,2})[,;](\d{1,2})\)$/i.exec(s); if (d) return serial(+d[1], +d[2], +d[3]);
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); if (m) return serial(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); if (m) return serial(+m[3], +m[2], +m[1]); return NaN; }
function cumpre(op, x, a, b) { op = String(op || "").toLowerCase();
  if (op === "between") return x >= a && x <= b; if (op === "notbetween") return x < a || x > b; if (op === "equalto") return x === a; if (op === "notequalto") return x !== a;
  if (op === "greaterthan") return x > a; if (op === "lessthan") return x < a; if (op === "greaterthanorequalto") return x >= a; if (op === "lessthanorequalto") return x <= a; return true; }
// a validação aceita o valor x? (o Estagiário insiste quando o alerta não é Parar)
function aceita(dv, x, nomes) {
  var t = tipoDV(dv); if (!t || t === "none" || t === "inconsistent") return true;
  var ok = true;
  if (t === "wholenumber" || t === "decimal") { var r = regra(dv, t === "wholenumber" ? "wholeNumber" : "decimal") || {};
    ok = typeof x === "number" && (t === "decimal" || Math.floor(x) === x) && cumpre(r.operator, x, num(r.formula1, ABERTURA), num(r.formula2, ABERTURA)); }
  else if (t === "date") { var r2 = regra(dv, "date") || {}; ok = typeof x === "number" && cumpre(r2.operator, x, num(r2.formula1, ABERTURA), num(r2.formula2, ABERTURA)); }
  else if (t === "list") { ok = (nomes || []).some(function (n) { return semAc(n) === semAc(x); }); }
  else ok = true;
  if (ok) return true;
  var al = dv.errorAlert || {}; if (al.showAlert === false) return true;
  return !/stop/i.test(String(al.style || "Stop")) ? "insiste" : false;
}
function porqueDV(pc, v, dv) {
  var t = tipoDV(dv);
  if (!t || t === "none") return ["vazio", "sem Validação de Dados: o Estagiário escreve o que quiser"];
  if (t === "inconsistent") return ["torto", "a validação não é a mesma em todas as latas: selecione a linha inteira (D:M) e refaça"];
  if (pc.tipo === "qtd") {
    if (t !== "wholenumber") return ["torto", "Permitir: Número inteiro (" + (t === "decimal" ? "decimal aceita 2,5 latas" : t) + ")"];
    var r = regra(dv, "wholeNumber") || {};
    if (!/^between$/i.test(r.operator) || num(r.formula1) !== 1 || num(r.formula2) !== 20) return ["torto", "Dados: está entre · Mínimo 1 · Máximo 20"];
    if (!dv.prompt || !dv.prompt.showPrompt || !String(dv.prompt.message || "").trim()) return ["torto", "falta a Mensagem de entrada (o aviso que aparece ao clicar na célula)"];
  } else {
    if (t !== "date") return ["torto", "Permitir: Data"];
    var r2 = regra(dv, "date") || {}, a = num(r2.formula1, ABERTURA);
    var ok = (/^greaterthanorequalto$/i.test(r2.operator) && a === ABERTURA) || (/^greaterthan$/i.test(r2.operator) && a === ABERTURA - 1);
    if (!ok) return ["torto", "Dados: maior ou igual a · " + dataTxt(ABERTURA) + " (a reabertura, em F4)"];
    var al = dv.errorAlert || {};
    if (al.showAlert === false || !/stop/i.test(String(al.style || ""))) return ["torto", "Alerta de erro no estilo PARAR: Aviso e Informações deixam o Estagiário insistir"];
    if (!String(al.message || "").trim()) return ["torto", "escreva a mensagem do Alerta de erro (o Estagiário precisa saber por quê)"];
  }
  if (v === "" || v == null) return ["vazio", "o valor do pedido sumiu: escreva de novo"];
  if (aceita(dv, v) !== true) return ["torto", "o valor do próprio pedido (" + (pc.tipo === "ent" ? dataTxt(v) : v) + ") foi barrado: volte o valor original"];
  return null;
}
function porqueLista(dv) {
  var t = tipoDV(dv);
  if (!t || t === "none") return ["vazio", "sem lista suspensa: Dados › Validação de Dados › Lista"];
  if (t === "inconsistent") return ["torto", "a lista não é a mesma em todas as latas: selecione D" + L.PED + ":M" + L.PED + " e refaça"];
  if (t !== "list") return ["torto", "Permitir: Lista"];
  var src = ""; try { src = String(dv.rule.list.source || ""); } catch (e) {}
  var s = src.replace(/[=$\s]/g, "").replace(/^.*!/, "").toUpperCase();
  if (s !== CATN) return ["torto", "Fonte: os NOMES do catálogo (=$P$" + L.CAT0 + ":$P$" + L.CAT1 + "), não " + (src || "vazia")];
  var al = dv.errorAlert || {};
  if (al.showAlert === false || !/stop/i.test(String(al.style || "Stop"))) return ["torto", "deixe o Alerta de erro em PARAR: senão o Estagiário escreve fora da lista"];
  return null;
}

function julga(k, D, VV, FF, DV) {
  return pecas(k, D).map(function (pc) {
    var r = pc.r - 1, c = 3 + pc.i, v = VV[r][c], f = FF[r][c], dv = pc.dv && DV ? DV[pc.r] && DV[pc.r][pc.i] : null;
    var q = porque(k, pc, v, f, D, dv); return Object.assign({}, pc, { v: v, f: f, st: q ? q[0] : "ok", why: q ? q[1] : "" });
  });
}
// solução (fórmulas em inglês, como o Office.js grava)
function solucao(k, D) {
  var s = [], i, c;
  for (i = 0; i < 10; i++) { c = COLS[i];
    if (k === 1) s.push([c + L.COR, "=VLOOKUP(" + c + L.COD + "," + CAT + ",3,FALSE)"]);
    if (k === 2) { s.push([c + L.PIG, "=VLOOKUP(" + c + L.COD + "," + CAT + ",2,FALSE)"]); s.push([c + L.PRECO, "=VLOOKUP(" + c + L.COD + "," + CAT + ",5,FALSE)"]); }
    if (k === 3) s.push([c + L.SECA, "=VLOOKUP(" + c + L.TEMP + "," + FX + ",2,TRUE)"]);
    if (k === 4) s.push([c + L.BRILHO, "=HLOOKUP(" + c + L.VERN + "," + VN + ",2,FALSE)"]);
    if (k === 5 || k === 7) s.push([c + L.COD, "=XLOOKUP(" + c + L.PED + ",$P$" + L.CAT0 + ":$P$" + L.CAT1 + ",$O$" + L.CAT0 + ":$O$" + L.CAT1 + ",\"SOB ENCOMENDA\")"]);
  }
  return s;
}
function ptBR(f) { var t = { VLOOKUP: "PROCV", HLOOKUP: "PROCH", XLOOKUP: "PROCX", FALSE: "FALSO", TRUE: "VERDADEIRO" };
  return f.replace(/[A-Z]+/g, function (n) { return t[n] || n; }).replace(/,/g, ";"); }

if (PALCO.teste) PALCO.teste.cores = { mundo: mundo, verdade: verdade, lotes: lotes, pecas: pecas, julga: julga, porque: porque, solucao: solucao, aceita: aceita,
  L: L, COLS: COLS, ABA: ABA, CAT: CAT, FX: FX, VN: VN, ABERTURA: ABERTURA, FAIXAS: FAIXAS, porNome: porNome, porCod: porCod, ptBR: ptBR, args: args };

// ---------------------------------------------------------------- pistas e exemplos
var PISTAS = [null,
  "Química: \"O catálogo está em ordem de código? O que o PROCV faz quando você não diz FALSO? E quando a fórmula anda para a lata do lado, o catálogo anda junto?\"",
  "Química: \"A coluna O é a coluna 1 de quê: da planilha ou do catálogo? Conte de novo, de O até o PREÇO/L.\"",
  "Química: \"A estufa marca 19°C. Essa temperatura está escrita na tabela de faixas? Qual faixa a contém? Qual tipo de busca acha a faixa e não o número exato?\"",
  "Química: \"Na cartela do verniz, os códigos estão numa coluna ou numa linha? O PROCV desce; quem anda de lado?\"",
  "Química: \"O código está à esquerda ou à direita do nome no catálogo? O PROCV consegue olhar para a esquerda? E quando a cliente inventa uma cor, o que a lata deve dizer no lugar do #N/D?\"",
  "Química: \"2,5 latas é um número inteiro? E 15/03/2026 vem antes ou depois da reabertura? Qual estilo de alerta não deixa o Estagiário clicar em Sim?\"",
  "Química: \"Olhe a cartela do catálogo pintada na coluna Q. Qual pigmento tem a mesma cor da amostra? A lista impede que alguém escreva \\\"azul\\\" do jeito errado?\""];
var EXEMPLO = [null,
  ["A Química envasou a LATA 1 (D" + L.COR + ").", "=PROCV(D" + L.COD + ";$O$" + L.CAT0 + ":$S$" + L.CAT1 + ";3;FALSO)", "Copie para E" + L.COR + ":M" + L.COR + " (alça ou Ctrl+R). A lata da prateleira (linhas 7–8) se pinta com a cor buscada."],
  ["O rótulo da LATA 1.", "D" + L.PIG + ": =PROCV(D" + L.COD + ";$O$" + L.CAT0 + ":$S$" + L.CAT1 + ";2;FALSO)\nD" + L.PRECO + ": =PROCV(D" + L.COD + ";$O$" + L.CAT0 + ":$S$" + L.CAT1 + ";5;FALSO)", "Selecione D" + L.PIG + ":M" + L.PRECO + " e Ctrl+R: o código anda, o catálogo fica."],
  ["A estufa da LATA 1.", "D" + L.SECA + ": =PROCV(D" + L.TEMP + ";$O$" + L.FX0 + ":$P$" + L.FX1 + ";2;VERDADEIRO)", "A tabela de faixas traz só o COMEÇO de cada faixa, em ordem crescente (O" + L.FX0 + ":P" + L.FX1 + ")."],
  ["O brilho da LATA 1.", "D" + L.BRILHO + ": =PROCH(D" + L.VERN + ";$O$" + L.VN0 + ":$T$" + L.VN1 + ";2;FALSO)", "PROCH é o PROCV deitado: a 1ª linha da cartela (" + L.VN0 + ") tem os códigos; a 2ª, o BRILHO."],
  ["A cliente pediu a LATA 1 pelo nome (D" + L.PED + ").", "D" + L.COD + ": =PROCX(D" + L.PED + ";$P$" + L.CAT0 + ":$P$" + L.CAT1 + ";$O$" + L.CAT0 + ":$O$" + L.CAT1 + ";\"SOB ENCOMENDA\")", "Reescreva a linha " + L.COD + " (o código deixa de ser digitado): a cor, o rótulo e o resto da lata seguem sozinhos."],
  ["A ficha da LATA 1.", "D" + L.QTD + ":M" + L.QTD + " › Dados › Validação › Número inteiro entre 1 e 20 + Mensagem de entrada\nD" + L.ENT + ":M" + L.ENT + " › Validação › Data maior ou igual a " + dataTxt(ABERTURA) + " + Alerta de erro Parar", "Selecione a linha inteira antes de abrir a Validação de Dados: uma regra para as 10 latas."],
  ["A cartela da LATA 1.", "D" + L.PED + ":M" + L.PED + " › Validação › Lista › Fonte: =$P$" + L.CAT0 + ":$P$" + L.CAT1 + "\nAlt+↓ e escolha o pigmento da cor da amostra (linha " + L.AMO + ")", "A linha " + L.COD + " já tem o PROCX da fase 5: a escolha vira código, e o código vira cor."]];
var BRIEF = [null,
  "Química: \"Bem-vindo ao laboratório! Cada lata da prateleira tem um código de pedido. A cor está no catálogo do Fornecedor, mas ele nunca manda o catálogo em ordem…\"",
  "Química: \"Lata sem rótulo não sai da fábrica. O rótulo tem o nome do pigmento e o preço por litro, e as duas coisas estão no mesmo catálogo.\"",
  "Química: \"Toda lata passa pela estufa. O tempo de secagem depende da temperatura do dia, e a tabela só diz a partir de quantos graus vale cada tempo.\"",
  "Fornecedor: \"Verniz importado, signore! A minha cartela vem deitada: os códigos numa linha, o brilho embaixo.\"",
  "Cliente: \"Eu não sei código nenhum, eu quero Verde Musgo! E também aquela cor que eu vi na novela…\"",
  "Química: \"Contratamos um Estagiário. Ele é ótimo… mas já pediu 'mil' latas e marcou entrega para o ano passado. A ficha precisa se defender sozinha.\"",
  "Cliente: \"Não lembro o nome. Trouxe as amostras, a cor é ESTA!\" Química: \"Então ninguém digita nome nenhum: lista suspensa, e você escolhe pela cor.\""];

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function som(f, dur, vol, tipo, atraso) { var a = au(); if (!SOM || !a) return; try { var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (atraso || 0);
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02); } catch (e) {} }
function ploc() { som(660, 0.08, 0.04); som(990, 0.1, 0.03, "sine", 0.05); }
function glub() { som(320, 0.12, 0.04, "sine"); som(240, 0.14, 0.035, "sine", 0.09); }
function buzina() { som(196, 0.35, 0.05, "square"); som(247, 0.35, 0.04, "square", 0.4); }
function erro() { som(150, 0.5, 0.06, "sawtooth"); }
function fanfarra() { [523, 659, 784, 1046].forEach(function (f, i) { som(f, 0.4, 0.05, "triangle", i * 0.14); }); }
var CSS = ".lc-cv{width:100%;max-width:340px;display:block;margin:4px auto;border-radius:12px;background:#2B2118}" +
  ".lc-balao{background:#FDF2E9;color:#3B2414;border-left:5px solid #B9770E;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}" +
  ".lc-balao.fo{background:#EAF2F8;border-color:#1F618D}.lc-balao.es{background:#FDEDEC;border-color:#922B21}.lc-balao.ok{background:#E9F7EF;border-color:#1E8449}" +
  ".lc-ex{background:#1B2631;color:#F9E79F;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".lc-info{text-align:center;font-size:12px;color:#D7BDA0;font-weight:600}.lc-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.lc-ctl button{padding:6px 8px;font-size:12px}" +
  ".lc-ctl button.envasar{background:#1E8449;color:#fff;font-weight:700}.lc-ctl button[disabled]{opacity:.45}" +
  ".lc-lista{font-size:12px;margin-top:6px}.lc-lista div{display:flex;gap:6px;padding:3px 0;border-bottom:1px solid #EEE}.lc-lista b{min-width:120px}.lc-lista small{display:block;color:#922B21}" +
  ".lc-diario{font-size:12px;color:#3B2414;background:#FDFEFE;border:1px dashed #B9770E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("cores11css")) { var s = document.createElement("style"); s.id = "cores11css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
// cor do texto sobre um fundo
function tinta(hex) { if (!eHex(hex)) return "#333"; var n = parseInt(hex.slice(1), 16), l = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); return l > 150 ? "#1B1B1B" : "#FFFFFF"; }

return function laboratorioDeCores(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_cores11_" + U, D0 = mundo(U);
  var st = { inicio: 0, fase: {}, bonus: null, montada: false, som: true, n: {}, aberta: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu) return 0; var p = Math.round(VALOR[k] * Math.max(0.5, 1 - 0.1 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }

  // ============================================================ EXCEL
  async function existe() { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); return !w.isNullObject; }); }
  // escreve os DADOS da fase k (o que o PALCO controla). Nunca escreve por cima do que é do aluno:
  // linha COD a partir da fase 5 (vira PROCX) e linha PED a partir da fase 7 (vira lista).
  async function escreveDados(k, D) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      ws.getRange("Q" + L.CAT0 + ":Q" + L.CAT1).numberFormat = serie(NCAT, function () { return ["@"]; });
      ws.getRange("O" + L.CAT0 + ":S" + L.CAT1).values = D.cat.map(function (x) { return [x.cod, x.nome, x.hex, x.base, x.preco]; });
      D.cat.forEach(function (x, j) { var r = ws.getRange("Q" + (L.CAT0 + j)); r.format.fill.color = x.hex; r.format.font.color = tinta(x.hex); });
      ws.getRange("O" + L.FX0 + ":P" + L.FX1).values = FAIXAS;
      ws.getRange("P" + L.VN0 + ":T" + L.VN1).values = [D.vn.map(function (v) { return v.cod; }), D.vn.map(function (v) { return v.brilho; }), D.vn.map(function (v) { return v.dem; })];
      if (k < 5) ws.getRange("D" + L.COD + ":M" + L.COD).values = [D.ped];
      ws.getRange("D" + L.TEMP + ":M" + L.TEMP).values = [D.temp];
      ws.getRange("D" + L.VERN + ":M" + L.VERN).values = [D.vped];
      if (k >= 5 && k < 7) ws.getRange("D" + L.PED + ":M" + L.PED).values = [D.nomes];
      if (k >= 6) { ws.getRange("D" + L.QTD + ":M" + L.QTD).values = [D.qtd]; ws.getRange("D" + L.ENT + ":M" + L.ENT).values = [D.ent]; }
      for (var i = 0; i < 10; i++) { var a = ws.getRange(COLS[i] + L.AMO); if (k >= 7) { a.format.fill.color = D.amo[i]; a.values = [["amostra"]]; a.format.font.color = tinta(D.amo[i]); } }
      ws.getRange("D" + L.SGR).values = [[D.sg]];
      await ctx.sync();
    });
  }
  async function le(k) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), r = ws.getRange("A1:T" + L.FIM); r.load("values,formulas");
      var linhas = k === 6 ? [L.QTD, L.ENT] : k === 7 ? [L.PED] : [], dvs = {};
      linhas.forEach(function (ln) { dvs[ln] = COLS.map(function (cc) { var d = ws.getRange(cc + ln).dataValidation; d.load("type,rule,prompt,errorAlert"); return d; }); });
      await ctx.sync();
      var DV = {}; Object.keys(dvs).forEach(function (ln) { DV[ln] = dvs[ln].map(function (d) { return { type: d.type, rule: d.rule, prompt: d.prompt, errorAlert: d.errorAlert }; }); });
      return { V: r.values, F: r.formulas, DV: DV };
    });
  }
  // a prateleira: o PALCO pinta cada lata (linhas 7–8) com a cor que a linha COR buscou
  var pintado = {};
  async function pintaLatas(V) {
    var mud = [];
    for (var i = 0; i < 10; i++) { var v = V[L.COR - 1][3 + i], cod = V[L.COD - 1][3 + i], cor = eHex(v) ? v : cod === "SOB ENCOMENDA" ? "#FDFEFE" : "#D5D8DC";
      if (pintado[i] !== cor) { pintado[i] = cor; mud.push([i, cor, cod === "SOB ENCOMENDA"]); } }
    if (!mud.length) return;
    await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA);
      mud.forEach(function (m) { var r = ws.getRange(COLS[m[0]] + L.C1 + ":" + COLS[m[0]] + L.C2); r.format.fill.color = m[1]; ws.getRange(COLS[m[0]] + L.C2).values = [[m[2] ? "SOB ENCOMENDA" : ""]]; });
      await ctx.sync(); }).catch(function () { pintado = {}; });
  }
  async function escreveSol(k) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      solucao(k, D0).forEach(function (x) { ws.getRange(x[0]).formulas = [[x[1]]]; });
      if (k === 6) { var q = ws.getRange("D" + L.QTD + ":M" + L.QTD).dataValidation; q.clear(); q.rule = { wholeNumber: { formula1: 1, formula2: 20, operator: "Between" } };
        q.prompt = { showPrompt: true, title: "QTD", message: "Inteiro de 1 a 20 latas." };
        var e = ws.getRange("D" + L.ENT + ":M" + L.ENT).dataValidation; e.clear(); e.rule = { date: { formula1: "=$F$4", operator: "GreaterThanOrEqualTo" } };
        e.errorAlert = { showAlert: true, style: "Stop", title: "Entrega", message: "Só a partir da reabertura." }; }
      if (k === 7) { var l = ws.getRange("D" + L.PED + ":M" + L.PED); l.dataValidation.clear(); l.dataValidation.rule = { list: { inCellDropDown: true, source: "=$P$" + L.CAT0 + ":$P$" + L.CAT1 } };
        l.values = [verdade(D0).escolha]; }
      await ctx.sync();
    });
  }
  async function irPara(a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a).select(); } await ctx.sync(); }).catch(function () {}); }
  var ALVO = [null, "E" + L.COR, "E" + L.PIG, "E" + L.SECA, "E" + L.BRILHO, "D" + L.COD, "D" + L.QTD, "D" + L.PED];

  async function monta() {
    await PALCO.aba(ABA);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      function g(a) { return ws.getRange(a); }
      function pin(a, fill, cor, b, tam) { var r = g(a); if (fill) r.format.fill.color = fill; if (cor) r.format.font.color = cor; if (b) r.format.font.bold = true; if (tam) r.format.font.size = tam; return r; }
      function txt(a, t) { g(a).values = [[t]]; }
      function borda(a, cor) { var bb = g(a).format.borders; ["EdgeLeft", "EdgeRight", "EdgeTop", "EdgeBottom", "InsideVertical", "InsideHorizontal"].forEach(function (s) { try { var x = bb.getItem(s); x.style = "Continuous"; x.color = cor; } catch (e) {} }); }
      ws.showGridlines = false; try { ws.tabColor = "#B0315A"; } catch (e) {}
      g("A:A").format.columnWidth = 8; g("B:B").format.columnWidth = 200; g("C:C").format.columnWidth = 8; g("D:M").format.columnWidth = 78; g("N:N").format.columnWidth = 16; g("O:T").format.columnWidth = 84;
      g("A1:T" + L.FIM).format.font.name = "Segoe UI"; g("A1:T" + L.FIM).format.font.size = 10; g("A1:T" + L.FIM).format.verticalAlignment = "Center"; g("D1:T" + L.FIM).format.horizontalAlignment = "Center";
      pin("A1:T4", "#2B2118", "#F5E6C8");
      txt("B1", "🎨 O LABORATÓRIO DE CORES · A BANCADA"); pin("B1", null, "#F5B041", true, 15); g("1:1").format.rowHeight = 26; g("B1:B4").format.horizontalAlignment = "Left";
      txt("B2", "👤 " + U + " · cada lata se monta com buscas no catálogo do Fornecedor."); g("B2").format.font.italic = true;
      txt("B3", "O PALCO pinta cada lata (linhas 7–8) com a cor que a SUA fórmula buscou. Valor digitado = tinta velha."); pin("B3", null, "#D7BDA0", false, 9);
      txt("F3", "🔓 REABERTURA"); pin("F3", null, "#F5CBA7", true, 8); g(L.TOPO_ABRE).values = [[ABERTURA]]; g(L.TOPO_ABRE).numberFormat = [["dd/mm/yyyy"]]; pin(L.TOPO_ABRE, "#FCF3CF", "#7D6608", true, 11);
      txt("H3", "🚚 LOTE"); pin("H3", null, "#F5CBA7", true, 8); txt(L.LOTE, 1); pin(L.LOTE, "#FCF3CF", "#7D6608", true, 11);
      // a prateleira
      g("D" + L.NOME + ":M" + L.NOME).values = [serie(10, function (i) { return "LATA " + (i + 1); })]; pin("D" + L.NOME + ":M" + L.NOME, "#5D4037", "#FFFFFF", true, 9);
      txt("B" + L.NOME, "🗄️ A PRATELEIRA (o PALCO pinta)"); pin("B" + L.NOME + ":B" + L.C2, "#5D4037", "#FFFFFF", true, 9);
      pin("D" + L.C1 + ":M" + L.C2, "#D5D8DC", "#566573", false, 8); g(L.C1 + ":" + L.C2).format.rowHeight = 24; borda("D" + L.C1 + ":M" + L.C2, "#3E2723");
      // as fases
      for (var k = 1; k <= 7; k++) { var tr = L["F" + k], F = FASES[k];
        pin("B" + tr + ":M" + tr, F.cor, "#FFFFFF", true, 10); g(tr + ":" + tr).format.rowHeight = 22; g("B" + tr).format.horizontalAlignment = "Left";
        txt("B" + tr, F.ic + " FASE " + k + " · " + F.nome + "  —  " + F.regra); }
      function rot(r, t, dado) { txt("B" + r, t); pin("B" + r, dado ? "#F2F3F4" : "#FEF9E7", dado ? "#566573" : "#4A2C17", !dado, 9); g("B" + r).format.horizontalAlignment = "Left"; }
      function dado(a) { pin(a, "#F8F9F9", "#566573"); }
      function aluno(a) { pin(a, "#FFFFFF", "#1B2631", true); borda(a, "#B9770E"); }
      function linha(r) { return "D" + r + ":M" + r; }
      rot(L.COD, "🔖 CÓDIGO do pedido", 1); dado(linha(L.COD)); rot(L.COR, "🎨 COR = PROCV(código; catálogo; 3; FALSO)"); aluno(linha(L.COR));
      rot(L.PIG, "🏷️ PIGMENTO (coluna 2)"); rot(L.PRECO, "🏷️ PREÇO/L (coluna 5)"); aluno(linha(L.PIG)); aluno(linha(L.PRECO)); g(linha(L.PRECO)).numberFormat = [serie(10, function () { return "R$ #,##0.00"; })];
      rot(L.TEMP, "🌡️ temperatura da estufa (°C)", 1); dado(linha(L.TEMP)); rot(L.SECA, "⏱️ SECAGEM (h) = PROCV aproximado nas faixas"); aluno(linha(L.SECA));
      rot(L.VERN, "✨ código do VERNIZ", 1); dado(linha(L.VERN)); rot(L.BRILHO, "✨ BRILHO (%) = PROCH na cartela"); aluno(linha(L.BRILHO));
      rot(L.PED, "📞 PEDIDO DA CLIENTE (nome do pigmento)", 1); dado(linha(L.PED)); g(linha(L.PED)).format.wrapText = true; g(L.PED + ":" + L.PED).format.rowHeight = 30;
      rot(L.QTD, "🚧 QTD (latas) · validar: inteiro de 1 a 20"); rot(L.ENT, "🚧 ENTREGA · validar: a partir da reabertura (F4)"); aluno(linha(L.QTD)); aluno(linha(L.ENT)); g(linha(L.ENT)).numberFormat = [serie(10, function () { return "dd/mm/yyyy"; })];
      rot(L.AMO, "🧪 AMOSTRA DA CLIENTE (só a cor)", 1); dado(linha(L.AMO)); g(L.AMO + ":" + L.AMO).format.rowHeight = 26;
      // segredo
      pin("B" + L.SG + ":M" + L.SG, "#4A235A", "#FFFFFF", true, 10); txt("B" + L.SG, "🔬 SEGREDO · A FICHA TÉCNICA (abre depois da fase 7): um PROCX só devolve a ficha inteira"); g("B" + L.SG).format.horizontalAlignment = "Left";
      rot(L.SGR, "código consultado"); dado("D" + L.SGR); [["E", "PIGMENTO"], ["F", "COR"], ["G", "BASE"], ["H", "PREÇO/L"]].forEach(function (x) { txt(x[0] + L.SGR, x[1]); pin(x[0] + L.SGR, null, "#4A235A", true, 8); });
      rot(L.SGV, "ficha (escreva só em E" + L.SGV + ")"); aluno("E" + L.SGV + ":H" + L.SGV); g("D" + L.SGV).formulas = [["=D" + L.SGR]]; dado("D" + L.SGV);
      // o catálogo do Fornecedor
      pin("O" + (L.CAT0 - 2) + ":S" + (L.CAT0 - 2), "#1B2631", "#F9E79F", true, 10); txt("O" + (L.CAT0 - 2), "📦 CATÁLOGO DO FORNECEDOR (fora de ordem)");
      g("O" + (L.CAT0 - 1) + ":S" + (L.CAT0 - 1)).values = [["CÓDIGO", "PIGMENTO", "COR", "BASE", "PREÇO/L"]]; pin("O" + (L.CAT0 - 1) + ":S" + (L.CAT0 - 1), "#34495E", "#FFFFFF", true, 9);
      dado("O" + L.CAT0 + ":S" + L.CAT1); borda("O" + (L.CAT0 - 1) + ":S" + L.CAT1, "#AEB6BF"); g("S" + L.CAT0 + ":S" + L.CAT1).numberFormat = serie(NCAT, function () { return ["R$ #,##0.00"]; });
      pin("O" + (L.FX0 - 2) + ":P" + (L.FX0 - 2), "#7E5109", "#FFFFFF", true, 9); txt("O" + (L.FX0 - 2), "🌡️ FAIXAS DA ESTUFA");
      g("O" + (L.FX0 - 1) + ":P" + (L.FX0 - 1)).values = [["A PARTIR DE (°C)", "SECAGEM (h)"]]; pin("O" + (L.FX0 - 1) + ":P" + (L.FX0 - 1), "#B9770E", "#FFFFFF", true, 8); dado("O" + L.FX0 + ":P" + L.FX1); borda("O" + (L.FX0 - 1) + ":P" + L.FX1, "#AEB6BF");
      pin("O" + (L.VN0 - 1) + ":T" + (L.VN0 - 1), "#0E6655", "#FFFFFF", true, 9); txt("O" + (L.VN0 - 1), "✨ CARTELA DO VERNIZ IMPORTADO (deitada)");
      g("O" + L.VN0 + ":O" + L.VN1).values = [["VERNIZ"], ["BRILHO (%)"], ["DEMÃOS"]]; pin("O" + L.VN0 + ":O" + L.VN1, "#117A65", "#FFFFFF", true, 8); dado("P" + L.VN0 + ":T" + L.VN1); borda("O" + L.VN0 + ":T" + L.VN1, "#AEB6BF");
      try { ws.freezePanes.freezeAt(g("A1:C" + L.C2)); } catch (e) { try { ws.freezePanes.freezeRows(L.C2); } catch (e2) {} }
      g("D" + L.COR).formulas = [["=VLOOKUP(D" + L.COD + "," + CAT + ",3,FALSE)"]];
      ws.activate(); g("E" + L.COR).select();
      await ctx.sync();
    });
    pintado = {}; st.montada = true; salva();
  }
  async function garante(k) { if (!st.montada || !(await existe())) { await monta(); await escreveDados(Math.max(1, k || 1), D0); for (var q = 1; q <= 7; q++) if (feita(q)) await escreveSol(q); } }

  // ============================================================ DESENHO (canvas): a prateleira, o catálogo e o caminhão
  var W = 340, H = 300;
  function lataXY(i) { return [14 + (i % 5) * 64, 30 + Math.floor(i / 5) * 92]; }
  function cena(cx, o) {
    cx.clearRect(0, 0, W, H);
    var gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#3B2A1E"); gr.addColorStop(1, "#1E1510"); cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
    cx.fillStyle = "#F5E6C8"; cx.font = "bold 12px Segoe UI"; cx.fillText(o.titulo || "", 10, 16); cx.fillStyle = "#D7BDA0"; cx.font = "10px Segoe UI"; cx.fillText(o.sub || "", 10, 290);
    // prateleiras
    cx.fillStyle = "#6D4C41"; cx.fillRect(6, 104, W - 12, 6); cx.fillRect(6, 196, W - 12, 6);
    for (var i = 0; i < 10; i++) lata(cx, i, o.latas && o.latas[i] || {}, o);
    // o catálogo: 20 potes (a ordem atual)
    var cat = o.cat || [];
    cat.forEach(function (p, j) { var x = 12 + j * 16 + (o.mexe ? Math.sin(o.mexe * 9 + j) * 3 : 0), y = 222 + (o.mexe ? Math.cos(o.mexe * 7 + j) * 3 : 0);
      cx.fillStyle = "#ECF0F1"; cx.fillRect(x, y, 12, 4); cx.fillStyle = p.hex; cx.fillRect(x, y + 4, 12, 16); cx.strokeStyle = "rgba(0,0,0,.5)"; cx.strokeRect(x, y + 4, 12, 16); });
    cx.fillStyle = "#D7BDA0"; cx.font = "9px Segoe UI"; cx.fillText("📦 catálogo do Fornecedor", 12, 254);
    if (o.caminhao != null) { var tx = -90 + o.caminhao * (W + 100); cx.font = "28px Segoe UI"; cx.fillText("🚚", tx, 278); }
    if (o.estag) { cx.fillStyle = "rgba(253,237,236,.95)"; cx.fillRect(150, 238, 184, 40); cx.fillStyle = "#7B241C"; cx.font = "bold 10px Segoe UI";
      cx.fillText("🧑‍🔧 " + o.estag[0], 156, 254); cx.font = "10px Segoe UI"; cx.fillText(o.estag[1], 156, 270); }
  }
  function lata(cx, i, s, o) {
    var p = lataXY(i), x = p[0], y = p[1] + (s.pula || 0), w = 44, h = 58, cor = eHex(s.cor) ? s.cor : null;
    // corpo
    cx.fillStyle = s.velha ? "#9E9E9E" : cor || (s.enc ? "#FDFEFE" : "#7F8C8D"); cx.fillRect(x, y + 8, w, h);
    if (s.enche != null && s.enche < 1) { cx.fillStyle = "#1E1510"; cx.fillRect(x, y + 8, w, h * (1 - s.enche)); }
    if (!cor && !s.enc) { cx.strokeStyle = "rgba(255,255,255,.25)"; for (var d = -h; d < w; d += 8) { cx.beginPath(); cx.moveTo(x + d, y + 8 + h); cx.lineTo(x + d + h, y + 8); cx.stroke(); } }
    // brilho do verniz
    if (s.brilho != null && cor) { cx.fillStyle = "rgba(255,255,255," + Math.min(0.75, s.brilho / 110) + ")"; cx.fillRect(x + 6, y + 12, 6, h - 8); }
    // tampa e aro
    cx.fillStyle = "#BDC3C7"; cx.fillRect(x - 2, y + 2, w + 4, 7); cx.fillStyle = "#95A5A6"; cx.fillRect(x - 2, y + 8 + h - 3, w + 4, 4);
    // rótulo
    if (s.rot || s.preco != null) { cx.fillStyle = "#FDFEFE"; cx.fillRect(x + 2, y + 34, w - 4, 20); cx.fillStyle = "#1B2631"; cx.font = "bold 7px Segoe UI";
      cx.fillText(String(s.rot || "").slice(0, 11), x + 4, y + 43); cx.font = "7px Segoe UI"; cx.fillText(s.preco != null ? reais(s.preco) : "", x + 4, y + 51); }
    if (s.enc) { cx.fillStyle = "#A93226"; cx.font = "bold 7px Segoe UI"; cx.fillText("SOB", x + 12, y + 28); cx.fillText("ENCOMENDA", x + 2, y + 37); }
    // relógio da estufa
    if (s.seca != null) { cx.fillStyle = "#F9E79F"; cx.beginPath(); cx.arc(x + w - 2, y + 12, 8, 0, 7); cx.fill(); cx.fillStyle = "#7E5109"; cx.font = "bold 8px Segoe UI"; cx.fillText(String(s.seca), x + w - 6 - (String(s.seca).length > 1 ? 2 : 0), y + 15); }
    // amostra
    if (s.amo) { cx.fillStyle = s.amo; cx.fillRect(x + w + 2, y + 50, 8, 14); cx.strokeStyle = "#fff"; cx.strokeRect(x + w + 2, y + 50, 8, 14); }
    // estado
    var e = s.st; cx.fillStyle = e === "ok" ? "#2ECC71" : e === "torto" ? "#E74C3C" : e === "papel" ? "#F5F5F5" : e === "erro" ? "#111" : e === "vazio" ? "#7F8C8D" : "rgba(0,0,0,0)";
    if (e) { cx.beginPath(); cx.arc(x + 4, y + 4, 4, 0, 7); cx.fill(); cx.strokeStyle = "#1E1510"; cx.stroke(); }
    if (s.splash) { cx.fillStyle = "rgba(231,76,60,.85)"; cx.font = "bold 9px Segoe UI"; cx.fillText("💥", x + 14, y + 30); }
    cx.fillStyle = "#F5E6C8"; cx.font = "8px Segoe UI"; cx.fillText("LATA " + (i + 1), x + 6, y + 8 + h + 12);
  }
  // o que a planilha diz de cada lata (para desenhar)
  function latasDe(VV, J, D, k) {
    var out = [];
    for (var i = 0; i < 10; i++) { var cc = 3 + i, v = function (r) { return VV[r - 1][cc]; };
      var s = { cor: v(L.COR), enc: v(L.COD) === "SOB ENCOMENDA", rot: typeof v(L.PIG) === "string" && !eErro(v(L.PIG)) ? v(L.PIG) : "", preco: typeof v(L.PRECO) === "number" ? v(L.PRECO) : null,
        seca: typeof v(L.SECA) === "number" ? v(L.SECA) : null, brilho: typeof v(L.BRILHO) === "number" ? v(L.BRILHO) : null, amo: k >= 7 ? D.amo[i] : null };
      var mine = (J || []).filter(function (p) { return p.i === i; }); if (mine.length) s.st = mine.every(function (p) { return p.st === "ok"; }) ? "ok" : (mine.filter(function (p) { return p.st !== "ok"; })[0].st);
      out.push(s); }
    return out;
  }

  // ============================================================ MAPA DO DESAFIO
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O LABORATÓRIO <span>DE CORES</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🎨 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Fábrica de tintas · a bancada da Química</div><div class="lc-balao" id="maq"></div>' +
        '<ol class="passos"><li>A aba ' + ABA + " é a bancada: 10 latas na prateleira (colunas D a M) e o catálogo do Fornecedor à direita (O a S).</li>" +
        "<li>Cada fase acrescenta uma parte da lata, buscada no catálogo: cor, rótulo, secagem, brilho, pedido por nome, ficha e cartela.</li>" +
        "<li>O PALCO pinta cada lata com a cor que a SUA fórmula buscou. Não há resposta para digitar: a lata é o resultado.</li>" +
        "<li>Tudo certo → 🧪 ENVASAR: chegam 2 caminhões de lote novo (catálogo embaralhado, tons, preços…) ou o Estagiário. As latas têm que acompanhar sozinhas. Valor digitado vira tinta velha.</li>" +
        "<li>7 fases. Pista −10. Cada envase perdido tira 10%. Medalhas: 🥉 150 · 🥈 260 · 🥇 350.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.venceu && x.falhas ? " · envases perdidos " + x.falhas : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #4A235A"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🔬" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · A FICHA TÉCNICA</b><small>vale ' + BONUS + ' pts · depois da fase 7 · uma busca que devolve 4 colunas de uma vez</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) segredo(); else if (feita(k)) fala1(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Química: \"A fábrica reabre e temos dez latas para envasar. A cor de cada uma está no catálogo do Fornecedor… e o Fornecedor muda o catálogo toda semana. Quem copia a cor à mão perde o lote inteiro.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 18); })(); }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }
  function fala1(k) {
    nova(); R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="lc-balao">Química: "Essas latas já saíram da fábrica. A bancada continua viva: as fases seguintes usam o que você escreveu aqui."</div><div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }
  function briefing(k) {
    nova(); var ex = EXEMPLO[k], quem = { 4: "fo", 5: "fo", 6: "es", 7: "fo" }[k] || "";
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + FASES[k].cor + '"><div class="lc-balao ' + quem + '">' + esc(BRIEF[k]) + "</div>" +
      '<div class="tarefa">' + esc(FASES[k].regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido</div><div class="lc-ex">🧪 ' + esc(ex[0]) + "\n✍️ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<ol class="passos"><li>Linha(s) da fase ' + k + " na aba " + ABA + ": as células de borda dourada são suas.</li>" +
      "<li>⌨️ Escreva uma vez e espalhe (alça, Ctrl+R para a direita). F4 trava o catálogo.</li>" +
      "<li>Todas as latas certas → 🧪 ENVASAR. Não mexa durante o envase: as latas têm que acompanhar o lote novo sozinhas.</li></ol>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🎨 ABRIR A BANCADA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); bancada(k); };
  }

  // ============================================================ A BANCADA (construir) e O ENVASE (provar)
  async function bancada(k) {
    var minha = nova(), x = F_(k);
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="msg">Abrindo a bancada…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); await escreveDados(k, D0); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a bancada: ' + esc(e.message) + "</div>"; return; }
    if (st.aberta < k) { st.aberta = k; salva(); }
    await irPara(ALVO[k]);
    if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("FASE " + k + " · <span>" + esc(FASES[k].nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🎨 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<canvas class="lc-cv" id="cv" width="' + W + '" height="' + H + '"></canvas><div class="lc-info" id="inf"></div>' +
      '<div class="lc-balao" id="bal">A bancada está aberta. Escreva nas células de borda dourada.</div>' +
      '<div class="lc-ctl"><button class="envasar" id="bZ" disabled>🧪 ENVASAR</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 BANCADA</button><button class="sec" id="bP">💡 PISTA −' + PISTA + '</button><button class="sec" id="bPu">⏭️ PULAR</button><button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="lc-lista" id="lst"></div><div class="lc-diario" id="dia" style="display:none"></div>';
    PALCO.ligaSair();
    var cv = document.getElementById("cv"), cx = cv.getContext("2d"), J = null, lido = null, envasando = false, tudoOk = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "lc-balao " + (q || ""); b.textContent = t; } }
    function diario(t) { var d = document.getElementById("dia"); if (!d) return; d.style.display = "block"; d.textContent = t + "\n" + d.textContent; }
    function lista() {
      var el = document.getElementById("lst"); if (!el || !J) return;
      var erros = J.filter(function (p) { return p.st !== "ok"; }), ok = J.length - erros.length;
      el.innerHTML = "<div><b>✅ " + ok + " de " + J.length + " peças certas</b></div>" + erros.slice(0, 8).map(function (p) {
        return "<div><b>" + { torto: "🔴", papel: "📄", erro: "⚫", vazio: "⬜" }[p.st] + " " + p.a + "</b><span>" + esc(p.rot) + "<small>" + esc(p.why) + "</small></span></div>"; }).join("") + (erros.length > 8 ? "<div>… e mais " + (erros.length - 8) + "</div>" : "");
    }
    function desenhaParado() { if (!lido) return; cena(cx, { latas: latasDe(lido.V, J, D0, k), cat: D0.cat, titulo: FASES[k].ic + " fase " + k + " · " + FASES[k].nome, sub: tudoOk ? "todas as latas certas: 🧪 ENVASAR" : "a prateleira ainda não fecha" }); }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(ALVO[k]); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica) { x.dica = true; salva(); } fala(PISTAS[k]); };
    var bPu = document.getElementById("bPu"), armado = false;
    bPu.onclick = async function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (envasando) return; await escreveSol(k); x.pulou = true; salva(); fala("A Química completou a fase " + k + " por você (vale 0). As fórmulas e regras estão na bancada."); setTimeout(mapa, 1600); };
    document.getElementById("bZ").onclick = function () { if (tudoOk && !envasando) envase(); };
    async function confere() {
      if (envasando) return;
      try { lido = await le(k); } catch (e) { return; }
      J = julga(k, D0, lido.V, lido.F, lido.DV); tudoOk = J.every(function (p) { return p.st === "ok"; });
      var bz = document.getElementById("bZ"); if (bz) bz.disabled = !tudoOk;
      var inf = document.getElementById("inf"); if (inf) inf.textContent = "📦 " + NCAT + " pigmentos · fase " + k + (tudoOk ? " · ✅ pronta para envasar" : "");
      lista(); desenhaParado(); pintaLatas(lido.V);
    }
    PALCO.vigia(confere, 1300); confere();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);

    // ---------------------------------------------------- O ENVASE: 2 lotes novos (ou o Estagiário) e as latas têm que acompanhar
    async function envase() {
      envasando = true; var n = (st.n[k] || 0) + 1; st.n[k] = n; salva();
      var LT = lotes(U, k, n, D0), D = D0, falhou = null;
      ["bZ", "bPu", "bP"].forEach(function (id) { var b = document.getElementById(id); if (b) b.disabled = true; });
      document.getElementById("dia").textContent = ""; diario("🧪 Envase " + n + " da fase " + k + ". Mãos fora do teclado!");
      fala("🧪 ENVASANDO! Tire as mãos do teclado: o lote novo vai chegar.", "ok");
      for (var w = 0; w < LT.length && !falhou; w++) {
        var lt = LT[w];
        fala(lt.txt, lt.tent ? "es" : "fo"); diario(lt.txt);
        if (lt.tent) { // o Estagiário tenta digitar: a validação decide (nada é escrito na planilha)
          var DVx; try { DVx = (await le(k)).DV; } catch (e) { DVx = {}; }
          for (var t = 0; t < lt.tent.length && !falhou; t++) { var te = lt.tent[t], ln = te.l === "QTD" ? L.QTD : te.l === "ENT" ? L.ENT : L.PED, dv = DVx[ln] && DVx[ln][te.i];
            var xs = typeof te.x === "number" && te.l === "ENT" ? dataTxt(te.x) : String(te.x), r = aceita(dv, te.x, D.cat.map(function (c2) { return c2.nome; }));
            var passou = r === true || r === "insiste", res = passou ? (r === "insiste" ? "😬 o alerta deixou ele insistir… entrou!" : "😬 entrou!") : "⛔ recusado";
            for (var f = 0; f < 8; f++) { cena(cx, { latas: latasDe(lido.V, J, D, k).map(function (s, i) { if (i === te.i) s.pula = f % 2 ? -3 : 0; return s; }), cat: D.cat, titulo: "🧑‍🔧 o Estagiário na lata " + (te.i + 1), estag: ["digita " + te.l + ": " + xs, f > 4 ? res : "…"] }); await dorme(110); }
            if (!vivo(minha)) return;
            if (te.ruim && passou) { falhou = { why: "lata " + (te.i + 1) + ": o Estagiário escreveu " + xs + " em " + te.l + " e a validação deixou" + (r === "insiste" ? " (o alerta não é Parar)" : ""), i: te.i }; break; }
            if (!te.ruim && !passou) { falhou = { why: "lata " + (te.i + 1) + ": a validação barrou um valor CERTO (" + xs + "). Confira os limites", i: te.i }; break; }
            if (passou) ploc(); else som(440, 0.15, 0.04, "square");
            diario((passou ? "✅ aceitou " : "⛔ barrou ") + xs + " (lata " + (te.i + 1) + ")");
          }
          if (falhou) break; continue;
        }
        // o caminhão: o PALCO escreve o lote novo e espera o Excel recalcular
        buzina();
        for (var f2 = 0; f2 <= 20; f2++) { cena(cx, { latas: latasDe(lido.V, J, D, k), cat: f2 < 10 ? D.cat : lt.D.cat, mexe: f2 > 6 && f2 < 14 ? f2 / 10 : 0, caminhao: f2 / 20, titulo: "🚚 lote novo " + (w + 1) + " de " + LT.length, sub: lt.txt.slice(0, 64) }); await dorme(70); }
        D = lt.D; await escreveDados(k, D); await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem(ABA).getRange(L.LOTE).values = [[n * 10 + w + 1]]; await ctx.sync(); }).catch(function () {});
        await dorme(1500); if (!vivo(minha)) return;
        lido = await le(k); J = julga(k, D, lido.V, lido.F, lido.DV); pintaLatas(lido.V);
        // enche as latas uma a uma (o que a planilha diz)
        var LA = latasDe(lido.V, J, D, k);
        for (var i = 0; i < 10; i++) { for (var e2 = 0; e2 <= 4; e2++) { LA[i].enche = e2 / 4; cena(cx, { latas: LA, cat: D.cat, titulo: "🧪 envasando a lata " + (i + 1), sub: "lote " + (w + 1) }); await dorme(45); }
          if (LA[i].st && LA[i].st !== "ok") { LA[i].velha = LA[i].st === "papel"; LA[i].splash = true; erro(); } else glub(); }
        var ruins = J.filter(function (p) { return p.st !== "ok"; });
        if (ruins.length) { falhou = { why: ruins[0].a + " · " + ruins[0].rot + ": " + ruins[0].why, i: ruins[0].i }; break; }
        diario("✅ as 10 latas acompanharam o lote " + (w + 1) + "."); fala("✅ As latas acompanharam o lote novo.", "ok");
        await dorme(500);
      }
      if (!vivo(minha)) return;
      envasando = false; ["bZ", "bPu", "bP"].forEach(function (id) { var b = document.getElementById(id); if (b) b.disabled = false; });
      if (falhou) {
        x.falhas = (x.falhas || 0) + 1; salva();
        erro(); var LA2 = latasDe(lido.V, J, D, k); if (LA2[falhou.i]) LA2[falhou.i].splash = true;
        cena(cx, { latas: LA2, cat: D.cat, titulo: "💥 LOTE PERDIDO na lata " + (falhou.i + 1), sub: "a lata não acompanhou" });
        fala("💥 Lote perdido! " + falhou.why + "\nConserte e envase de novo: o próximo lote vem diferente.", "es"); diario("💥 " + falhou.why);
        await escreveDados(k, D0); tudoOk = false; var bz0 = document.getElementById("bZ"); if (bz0) bz0.disabled = true; lista(); return;
      }
      x.venceu = true; if (resta() < 0) x.meia = true; salva(); fanfarra();
      await escreveDados(Math.min(k + 1, 7), D0);
      try { lido = await le(k); } catch (e) {}
      cena(cx, { latas: latasDe(lido.V, null, D0, k).map(function (s) { s.st = "ok"; return s; }), cat: D0.cat, titulo: k === 7 ? "🏆 a cliente aprovou as 10 cores!" : "🏁 fase " + k + " vencida", sub: "+" + ptsF(k) + " pts" });
      fala(k === 7 ? "🏆 Cliente: \"É ESSA a cor!\" Química: a lista escolheu, o PROCX achou o código e o PROCV pintou a lata. Ninguém digitou nada. (+" + ptsF(k) + " pts)" : "🏁 Fase " + k + " vencida! As latas acompanharam o lote novo. (+" + ptsF(k) + " pts)", "ok");
      diario("🏁 " + FASES[k].nome + ": +" + ptsF(k) + " pts");
      var bz = document.getElementById("bZ"); if (bz) { bz.disabled = false; bz.textContent = k < 7 ? "▶ FASE " + (k + 1) : "🔬 SEGREDO"; bz.onclick = function () { if (k < 7) briefing(k + 1); else segredo(); }; }
      PALCO.paraTudo(); PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    }
  }

  // ============================================================ SEGREDO: A FICHA TÉCNICA (um PROCX que devolve 4 colunas)
  async function segredo() {
    var minha = nova();
    R.innerHTML = PALCO.topo("SEGREDO · <span>A FICHA TÉCNICA</span>") + '<div class="msg">Abrindo a bancada…</div>';
    try { await garante(7); } catch (e) { return; }
    await irPara("E" + L.SGV); if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("SEGREDO · <span>A FICHA TÉCNICA</span>") +
      '<div class="caixa entra" style="border-left:6px solid #4A235A"><div class="lc-balao">Química: "O fiscal quer a ficha técnica do pigmento ' + esc(D0.sg) + ': nome, cor, base e preço. Quatro buscas? Não. UMA fórmula, numa célula só, e a ficha se espalha sozinha para o lado."</div>' +
      '<div class="tarefa">E' + L.SGV + ' = PROCX(D' + L.SGR + '; códigos; <b>as 4 colunas P:S de uma vez</b>). Escreva só em E' + L.SGV + ".</div>" +
      '<div class="msg">Pense: o 3º argumento do PROCX precisa ser UMA coluna? O que acontece se for um bloco?</div>' +
      '<div class="lc-lista" id="lst"></div><div class="linha"><button class="sec" id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    var deu = false;
    async function confere() {
      if (deu) return; var l; try { l = await le(0); } catch (e) { return; }
      var r = L.SGV - 1, f = l.F[r][4], vals = [4, 5, 6, 7].map(function (cc) { return l.V[r][cc]; }), p = porCod(D0, l.V[L.SGR - 1][3]) || porCod(D0, D0.sg);
      var cert = [p.nome, p.hex, p.base, p.preco];
      var it = [
        ["uma fórmula só, com PROCX", eForm(f) && temFn(f, "XLOOKUP") && /^\$?P\$?\d+:\$?S\$?\d+$/.test(((args(f, "XLOOKUP") || [])[2] || "").replace(/^.*!/, "")), "=PROCX(D" + L.SGR + ";$O$" + L.CAT0 + ":$O$" + L.CAT1 + ";…)"],
        ["devolve o bloco P:S (4 colunas)", vals.every(function (v, j) { return igual(v, cert[j]); }), "o 3º argumento é $P$" + L.CAT0 + ":$S$" + L.CAT1],
        ["sem #DESPEJAR!", !vals.some(eErro), "as células F:H precisam estar vazias para a ficha se espalhar"]];
      var ok = it.every(function (x2) { return x2[1]; });
      var el = document.getElementById("lst"); if (el) el.innerHTML = it.map(function (x2) { return "<div><b>" + (x2[1] ? "✅" : "⬜") + " " + x2[0] + "</b><span><small style=\"color:#566573\">" + esc(x2[2]) + "</small></span></div>"; }).join("");
      if (ok) { deu = true; st.bonus = BONUS; salva(); fanfarra();
        var b = document.createElement("div"); b.className = "lc-balao ok"; b.textContent = "🔬 SEGREDO DO ENCONTRO: o PROCX devolve um BLOCO inteiro (matriz dinâmica). Uma busca, uma ficha completa, e ela muda sozinha se o código mudar. +" + BONUS + " pts";
        R.querySelector(".caixa").appendChild(b); }
    }
    PALCO.vigia(confere, 1500); confere();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DO EXPEDIENTE</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🎨") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Alquimista das Cores." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: por que a cor copiada à mão estragou o lote?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "cores", modo: "link", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
