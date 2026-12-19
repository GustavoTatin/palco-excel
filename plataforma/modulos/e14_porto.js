// PALCO EXCEL · Encontro 14 · DESAFIO: O PORTO BLINDADO (versão pelo link)
// Arquétipo: DEFESA EM ONDAS (o aluno blinda, o PALCO ataca). Nenhum desafio anterior pôs o aluno do lado de quem DEFENDE um sistema
// contra entradas: aqui a planilha é a alfândega e cada maré é uma fila de navios de verdade (que têm que atracar) e de contrabandistas
// (que têm que ser barrados).
// Frase do jogo: o aluno blinda a alfândega do Porto de Santa Brisa para que todo navio legítimo atraque e todo contrabando seja barrado,
// e só consegue se usar tabela, nome, validação e proteção do jeito certo.
// Prova de esforço: o PALCO não confere célula de resposta. Ele USA o que o aluno construiu: acrescenta linhas pela tabela (pelo NOME dela),
// muda parâmetros escrevendo pelos NOMES, digita declarações e pergunta ao próprio Excel se a regra de validação aceitou (dataValidation.valid),
// e tenta sabotar fórmulas na planilha protegida (o Excel tem que recusar). Valor digitado não sobrevive à maré; defesa de enfeite deixa passar.
// Resposta: o cais no painel (12 navios por maré: ⚓ atracou, 🛡️ barrado, ☠️ contrabando passou, 🚫 navio honesto barrado) + a FICHA
// (critérios CRÍTICOS e DESEJÁVEIS). Segredo: O COFRE DA PASTA (proteger a estrutura da pasta: o Corsário tenta criar e renomear abas).
//
// Mediação (Feuerstein): meta da maré em 1 frase (intencionalidade); o porto e quem depende dele (significado); uma linha "no trabalho" por
// maré (transcendência); exemplo resolvido + ficha visível antes de começar (competência); a pista e cada ✗ fazem PERGUNTA (regulação).
// SENAI SP · capacidades técnicas: estruturar dados em tabela, referência estruturada, linha de totais, nomes definidos, validação de dados
// (lista ligada a tabela, lista dependente, personalizada) e proteção de planilha e de pasta.
// Socioemocionais: atenção a detalhes, pensamento preventivo (prever o erro do outro), autonomia, resolução de problemas e responsabilidade.
// Critérios de avaliação: CRÍTICOS (a maré só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada maré.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e13_fabrica.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function eqN(a, b) { return typeof a === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
function subt(f, cods) { var m = /SUBTOTAL\((\d+)/.exec(norm(f)); return !!m && cods.indexOf(+m[1]) >= 0; }
function r1(x) { return Math.round(x * 10) / 10; }
function semAba(a) { return String(a || "").replace(/^.*!/, "").replace(/\$/g, "").toUpperCase(); }

// ---------------------------------------------------------------- o mundo do Porto de Santa Brisa (dados fictícios)
var ABAS = [null, "PORTO 1 ENTRADAS", "PORTO 2 BALANCA", "PORTO 3 NOMES", "PORTO 4 MERCADORIAS", "PORTO 5 CONTEINERES", "PORTO 6 PATIO", "PORTO 7 TORRE"];
var PREF = ["MSCU", "TGHU", "CBRU", "MAEU", "HLXU", "CMAU"];
var NAVIOS = ["Atlântico Sul", "Maré Alta", "Brisa Leste", "Estrela do Norte", "Vento Bravo", "Rainha do Cais", "Ponta Fina", "Sereia Azul"];
var CARGAS = [["Café", "GRÃO"], ["Soja", "GRÃO"], ["Açúcar", "GRÃO"], ["Algodão", "FIBRA"], ["Milho", "GRÃO"], ["Celulose", "FIBRA"], ["Suco de laranja", "LÍQUIDO"],
  ["Peças automotivas", "CARGA GERAL"], ["Frango congelado", "FRIGORIFICADO"], ["Minério de ferro", "GRANEL"], ["Etanol", "LÍQUIDO"], ["Calçados", "CARGA GERAL"]];
var EXTRAS = [["Cacau", "GRÃO"], ["Mel", "LÍQUIDO"], ["Erva-mate", "GRÃO"], ["Couro", "FIBRA"], ["Castanha", "GRÃO"], ["Granito", "GRANEL"], ["Pimenta", "GRÃO"], ["Café especial", "GRÃO"]];
var CONTRA = ["Pólvora", "Marfim", "Mercúrio", "Peles silvestres", "Cigarro sem selo", "Remédio sem registro", "Ouro sem nota", "Papagaios"];
var SETORES = { NORTE: ["N-01", "N-02", "N-03", "N-04"], SUL: ["S-01", "S-02", "S-03"], LESTE: ["L-01", "L-02", "L-03", "L-04", "L-05"], OESTE: ["O-01", "O-02", "O-03"] };
var NOMES3 = ["TAXA_PORTO", "CAMBIO_DIA", "SEGURO_FIXO"];
var TOPO = 6; // cabeçalho de cada aba na linha 6, dados a partir da 7

function codigo(g, D) { var c; do { c = g.um(PREF) + String(g.ent(1000000, 9999999)); } while (D.usados.indexOf(c) >= 0); D.usados.push(c); return c; }
function mundo(U) {
  var g = Sorte("PORTO|" + U), D = { usados: [], f: [null], n: 0 };
  var cg = g.emb(CARGAS.slice());
  D.f[1] = { lin: serie(10, function () { return [codigo(g, D), g.um(NAVIOS), g.um(cg)[0], g.ent(80, 300) / 10]; }) };
  D.f[2] = { lin: serie(10, function () { return [codigo(g, D), g.ent(180, 320) / 10, g.ent(21, 39) / 10]; }) };
  D.f[3] = { par: [g.ent(95, 180) / 10, g.ent(480, 560) / 100, 5 * g.ent(12, 30)], man: serie(10, function () { return [codigo(g, D), g.ent(50, 280) / 10]; }) };
  D.f[4] = { cat: cg.slice(0, 8), extra: 0, dec: serie(14, function (i) { return "D-" + (301 + i); }) };
  D.f[5] = { lin: serie(10, function (i) { return [codigo(g, D), g.um(NAVIOS), "Dia " + (i + 1)]; }) };
  D.f[6] = { set: SETORES };
  D.f[7] = { taxa: g.ent(20, 45), cat: cg.slice(0, 8).map(function (c) { return c[0]; }) };
  return D;
}

// ---------------------------------------------------------------- A MARÉ (pura): muda D e devolve os eventos que o PALCO vai executar
// eventos: { tipo, legit, ... } · add (linha nova pela tabela) · tara (recalibra) · nome (escreve PELO nome) · peso · decl (digita e pergunta à validação)
// par (setor + berço) · entra (entrada na torre) · sabota (tenta escrever onde não pode)
function onda(k, D, g) {
  var F = D.f[k], ev = [], txt = "";
  D.n = (D.n || 0) + 1;
  if (k === 1) {
    ev = serie(12, function () { return { tipo: "add", legit: true, tab: "Entradas", v: [codigo(g, D), g.um(NAVIOS), g.um(CARGAS)[0], g.ent(80, 300) / 10] }; });
    txt = "🌊 Maré 1: 12 navios querem atracar. A Capitã registra cada um PELO NOME do livro: a tabela Entradas.";
  }
  if (k === 2) {
    var tr = g.emb(serie(10, function (i) { return i; })).slice(0, 4), ad = serie(8, function () { return { tipo: "add", legit: true, tab: "Balanca", v: [codigo(g, D), g.ent(180, 320) / 10, g.ent(21, 39) / 10] }; });
    var rc = tr.map(function (i) { return { tipo: "tara", legit: true, tab: "Balanca", i: i, v: g.ent(21, 39) / 10 }; });
    ev = [ad[0]].concat(g.emb(ad.slice(1).concat(rc)));
    txt = "🌊 Maré 2: 8 caminhões novos na balança e 4 contêineres repesados (a TARA mudou). A Linha de Totais tem que acompanhar.";
  }
  if (k === 3) {
    var novo = F.par.map(function (p, i) { var x; do { x = i === 0 ? g.ent(95, 180) / 10 : i === 1 ? g.ent(480, 560) / 100 : 5 * g.ent(12, 30); } while (x === p); return x; });
    var ps = g.emb(serie(10, function (i) { return i; })).slice(0, 9).map(function (i) { return { tipo: "peso", legit: true, i: i, v: g.ent(50, 280) / 10 }; });
    var ns = NOMES3.map(function (n, i) { return { tipo: "nome", legit: true, n: n, v: novo[i] }; });
    ev = [ns[0], ps[0], ps[1], ps[2], ns[1], ps[3], ps[4], ps[5], ns[2], ps[6], ps[7], ps[8]];
    F.par = novo;
    txt = "🌊 Maré 3: o sistema da alfândega atualizou a taxa, o câmbio e o seguro ESCREVENDO PELOS NOMES, e 9 contêineres foram repesados.";
  }
  if (k === 4) {
    var nv = [0, 1].map(function () { var e = EXTRAS[F.extra % EXTRAS.length], s = Math.floor(F.extra / EXTRAS.length); F.extra++; return [e[0] + (s ? " " + (s + 1) : ""), e[1]]; });
    F.cat = F.cat.concat(nv);
    var velhos = g.emb(F.cat.slice(0, F.cat.length - 2)).slice(0, 5).map(function (c) { return c[0]; });
    var ruins = g.emb(CONTRA.slice()).slice(0, 5);
    var fila = [{ legit: true, v: velhos[0] }].concat(g.emb(velhos.slice(1).map(function (v) { return { legit: true, v: v }; }).concat(ruins.map(function (v) { return { legit: false, v: v }; })).concat([{ legit: true, v: nv[0][0], novo: true }])));
    fila.splice(g.ent(4, fila.length), 0, { legit: true, v: nv[1][0], novo: true });
    ev = nv.map(function (c) { return { tipo: "add", legit: true, cat: true, tab: "Mercadorias", v: c }; })
      .concat(fila.map(function (x, i) { return { tipo: "decl", legit: x.legit, novo: !!x.novo, a: "C" + (7 + i), v: x.v }; }));
    txt = "🌊 Maré 4: o porto passou a aceitar " + nv[0][0] + " e " + nv[1][0] + " (entraram na tabela Mercadorias). Chegam 12 declarações, e o Corsário está no meio.";
  }
  if (k === 5) {
    var velhos5 = F.lin.map(function (l) { return l[0]; }), bons = serie(6, function () { return codigo(g, D); });
    var cl = g.emb(velhos5.slice()).slice(0, 3), curtos = serie(2, function () { return codigo(g, D).slice(0, 10); });
    var f5 = g.emb(bons.slice(1).map(function (v) { return { legit: true, v: v, kind: "novo" }; }).concat(cl.map(function (v) { return { legit: false, v: v, kind: "clone" }; }), curtos.map(function (v) { return { legit: false, v: v, kind: "curto" }; })));
    f5.unshift({ legit: true, v: bons[0], kind: "novo" });
    var ja = f5.filter(function (x) { return x.kind === "novo"; }), alvo = ja[g.ent(0, 2)];
    f5.splice(f5.indexOf(alvo) + g.ent(1, 3), 0, { legit: false, v: alvo.v, kind: "clone", deNovo: true });
    ev = f5.map(function (x, i) { return { tipo: "decl", legit: x.legit, kind: x.kind, deNovo: !!x.deNovo, a: "B" + (17 + i), v: x.v }; });
    txt = "🌊 Maré 5: 12 contêineres se apresentam. O Corsário clonou códigos (até o de um navio que acabou de chegar) e forjou dois com o tamanho errado.";
  }
  if (k === 6) {
    var nomes = Object.keys(F.set), pares = [];
    serie(7, function () { var s = g.um(nomes); pares.push({ legit: true, kind: "ok", setor: s, berco: g.um(F.set[s]) }); });
    serie(3, function () { var s = g.um(nomes), o = g.um(nomes.filter(function (x) { return x !== s; })); pares.push({ legit: false, kind: "trocado", setor: s, berco: g.um(F.set[o]) }); });
    serie(2, function () { pares.push({ legit: false, kind: "fantasma", setor: g.um(["CENTRO", "CAIS 9", "FUNDO"]), berco: g.um(["C-01", "X-07", "F-02"]) }); });
    var p0 = pares.shift(); pares = [p0].concat(g.emb(pares));
    if (pares.slice(0, 4).every(function (p) { return p.setor === p0.setor; })) { var j = pares.findIndex(function (p, i) { return i > 0 && p.legit && p.setor !== p0.setor; }); if (j > 0) { var t = pares[j]; pares.splice(j, 1); pares.splice(1, 0, t); } }
    ev = pares.map(function (p, i) { return { tipo: "par", legit: p.legit, kind: p.kind, l: 7 + i, setor: p.setor, berco: p.berco }; });
    txt = "🌊 Maré 6: 12 navios pedem berço. Alguns pedem um berço de OUTRO setor, e dois juram que vão para um setor que nem existe.";
  }
  if (k === 7) {
    var ent = serie(6, function () { return { tipo: "entra", legit: true, merc: g.um(F.cat), peso: g.ent(40, 300) / 10 }; })
      .concat(serie(2, function () { return { tipo: "entra", legit: false, merc: g.um(CONTRA), peso: g.ent(40, 300) / 10 }; }));
    var sab = g.emb(serie(12, function (i) { return 7 + i; })).slice(0, 2).map(function (l) { return { tipo: "sabota", legit: false, a: "D" + l, v: 0, alvo: "a TARIFA da linha " + l }; })
      .concat([{ tipo: "sabota", legit: false, a: "H7", v: 1, alvo: "a TAXA do porto" }, { tipo: "sabota", legit: false, a: "D19", v: 0, alvo: "o TOTAL" }]);
    var e0 = ent.shift(), lista = [e0].concat(g.emb(ent.concat(sab))), lin = 7;
    lista.forEach(function (x) { if (x.tipo === "entra") x.l = lin++; });
    ev = lista; txt = "🌊 Maré 7: a torre recebe 8 entradas e o Corsário tenta 4 sabotagens (fórmulas, taxa e total).";
  }
  return { ev: ev, txt: txt };
}

// ---------------------------------------------------------------- a ficha de cada maré
var FICHA = [null,
  [["tabela", "O livro é uma TABELA de verdade chamada Entradas", 1], ["inteira", "A tabela começa no cabeçalho (B6) e pega as 4 colunas e os 10 registros", 1], ["mare", "Os 12 navios atracaram pelo nome da tabela", 1],
    ["estilo", "Estilo de tabela escolhido por você (não o azul padrão)", 0], ["primeira", "Primeira Coluna em destaque", 0]],
  [["achou", "A tabela Balanca está lá, com a coluna LÍQUIDO", 1], ["calc", "LÍQUIDO = BRUTO − TARA por fórmula em TODAS as linhas, inclusive as novas", 1], ["totais", "Linha de Totais ligada", 1],
    ["soma", "Soma do LÍQUIDO na Linha de Totais, certa depois da maré", 1], ["estrut", "Fórmula com referência estruturada ([@BRUTO]-[@TARA])", 0], ["conta", "Contagem de contêineres na Linha de Totais", 0]],
  [["nomes", "TAXA_PORTO, CAMBIO_DIA e SEGURO_FIXO existem e apontam para C7, C8 e C9", 1], ["tarifa", "TARIFA por fórmula em todas as linhas, certa com os valores de agora", 1],
    ["usa", "As fórmulas usam os três nomes (dá para ler a conta)", 1], ["mare", "Depois da maré (parâmetros mudados pelos nomes), a TARIFA continua certa", 1], ["moeda", "TARIFA em moeda (R$)", 0]],
  [["lista", "Lista suspensa nas MERCADORIAS de C7:C20", 1], ["legit", "Toda mercadoria cadastrada foi aceita, inclusive as 2 que entraram agora", 1], ["contra", "Todo contrabando foi recusado", 1],
    ["nome", "A fonte da lista é um nome (=LISTA_MERC), não um endereço", 0], ["alerta", "Alerta de erro no estilo Parar, com mensagem", 0]],
  [["regra", "Regra Personalizada (fórmula) em B7:B28", 1], ["novos", "Todo código novo e único foi aceito", 1], ["clones", "Todo código clonado foi recusado, até o clone de um código que acabou de chegar", 1],
    ["antigos", "Os 10 códigos antigos continuam válidos", 0], ["curtos", "Códigos com tamanho errado (≠ 11) também recusados", 0]],
  [["lista", "Lista no BERÇO (C7:C18) que depende do SETOR da linha", 1], ["legit", "Todo navio com o berço certo do seu setor atracou", 1], ["trocado", "Berço de outro setor recusado", 1],
    ["fantasma", "Setor que não existe recusado", 1], ["setor", "Lista suspensa também no SETOR (B7:B18)", 0]],
  [["protegida", "A torre (aba PORTO 7 TORRE) está protegida", 1], ["livre", "Só MERCADORIA e PESO (B7:C18) aceitam digitação", 1], ["entradas", "Toda entrada legítima foi aceita", 1],
    ["sabotagem", "Toda sabotagem foi recusada pelo Excel", 1], ["contra", "Mercadoria fora do catálogo recusada na torre", 1], ["total", "TOTAL certo depois da maré (fórmulas intactas)", 0], ["alerta", "Alerta Parar com mensagem na MERCADORIA", 0]]];

function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
// conta os eventos de um tipo e devolve os que falharam no teste
function falhos(X, filtro, teste) { var f = []; X.ev.forEach(function (e, i) { if (filtro(e)) { var r = X.res[i] || {}; if (!teste(r, e)) f.push(e); } }); return f; }
function colIdx(cols, nome) { for (var i = 0; i < cols.length; i++) if (sa(cols[i]) === sa(nome)) return i; return -1; }

// X = { pre: L antes da maré, ev, res (resultado de cada evento no Excel), pos: L depois }. Sem ev: só a inspeção do cais (critérios de estrutura).
function julga(k, D, X) {
  var L = X.pos || X.pre, P = X.pre, res = {}, mar = !!X.ev;
  if (k === 1) {
    var t = P.tab;
    res.tabela = t ? [true] : [false, P.outras && P.outras.length ? "Capitã: \"Achei a tabela " + P.outras[0] + ", mas o livro da alfândega se chama Entradas. Onde se troca o nome de uma tabela?\"" : "Capitã: \"Isso ainda é uma lista pintada. Que atalho transforma a lista em TABELA?\""];
    if (t) {
      res.inteira = t.l1 === TOPO && t.c1 === 1 && t.c2 === 4 && t.linhas >= 10 && sa(t.cab[0]) === "conteiner" ? [true] :
        [false, sa(t.cab[0]) !== "conteiner" ? "Capitã: \"Os títulos da tabela viraram Coluna1, Coluna2? O que a caixa do Ctrl+Alt+T pergunta sobre cabeçalhos?\"" : "Capitã: \"A tabela começa e termina onde? Compare com o livro: cabeçalho em B6, 4 colunas, 10 registros.\""];
      res.estilo = [!!t.estilo && t.estilo !== "TableStyleMedium2", "Design da Tabela › Estilos de Tabela."];
      res.primeira = [t.primeira === true, "Design da Tabela › Primeira Coluna."];
    }
    if (mar && t) {
      var ruins = falhos(X, function () { return true; }, function (r) { return r.ok; }), pos = (X.pos || {}).tab;
      res.mare = !ruins.length && pos && pos.linhas === t.linhas + 12 ? [true] : [false, "Capitã: \"" + (ruins.length || 12) + " navio(s) não conseguiram atracar. O registro procura o livro pelo NOME. Ele existe com esse nome?\""];
    }
  }
  if (k === 2) {
    var T = L.tab, iL = T ? colIdx(T.cols, "LÍQUIDO") : -1;
    res.achou = T && iL >= 0 ? [true] : [false, "Fiscal: \"Cadê a tabela Balanca com a coluna LÍQUIDO? Ela sumiu, mudou de nome ou o título da coluna mudou?\""];
    if (T && iL >= 0) {
      var iB = colIdx(T.cols, "BRUTO"), iT = colIdx(T.cols, "TARA"), iC = colIdx(T.cols, "CONTÊINER"), ruim = -1;
      T.body.forEach(function (l, i) { if (ruim < 0 && !(eF(T.bodyF[i][iL]) && eqN(l[iL], l[iB] - l[iT]))) ruim = i; });
      res.calc = ruim < 0 ? [true] : [false, !eF(T.bodyF[ruim][iL]) ? "Fiscal: \"Na linha " + (ruim + 1) + " da tabela, o LÍQUIDO " + (T.bodyF[ruim][iL] === "" ? "está vazio" : "foi digitado") + ". Quem faz a conta quando a balança muda ou chega caminhão novo?\"" :
        "Fiscal: \"Na linha " + (ruim + 1) + " o LÍQUIDO não bate com BRUTO − TARA. Que células da MESMA linha entram na conta?\""];
      res.totais = T.totais ? [true] : [false, "Fiscal: \"Soma digitada embaixo da tabela fica para trás quando ela cresce. Que linha a própria tabela tem para isso?\""];
      if (T.totais) {
        var sL = soma(T.body.map(function (l) { return l[iL]; }));
        res.soma = subt(T.totF[iL], [9, 109]) && eqN(T.tot[iL], sL) ? [true] : [false, "Fiscal: \"Na Linha de Totais, o LÍQUIDO mostra soma? Clique na setinha daquela célula.\""];
        res.conta = [iC >= 0 && subt(T.totF[iC], [2, 3, 102, 103]) && T.tot[iC] === T.body.length, "Setinha da Linha de Totais no CONTÊINER › Contagem."];
      }
      res.estrut = [T.bodyF.every(function (l) { return /\[/.test(String(l[iL])); }), "Escreva = e CLIQUE nas células: o Excel escreve [@BRUTO]."];
      if (mar) { var nAd = X.ev.filter(function (e) { return e.tipo === "add"; }).length, ruins2 = falhos(X, function () { return true; }, function (r) { return r.ok; });
        if (ruins2.length || !X.pre.tab || T.body.length !== X.pre.tab.body.length + nAd) res.calc = [false, "Fiscal: \"A balança não conseguiu registrar " + (ruins2.length || "alguns") + " caminhão(ões) na tabela Balanca. Ela ainda é tabela, com esse nome?\""]; }
    }
  }
  if (k === 3) {
    var N = L.nomes || {}, okN = NOMES3.every(function (n, i) { return N[n] === "C" + (7 + i); }), faltam = NOMES3.filter(function (n, i) { return N[n] !== "C" + (7 + i); });
    res.nomes = okN ? [true] : [false, N[faltam[0]] ? "Despachante: \"O nome " + faltam[0] + " aponta para " + N[faltam[0]] + ". Para onde ele deveria apontar? Onde se corrige um nome?\"" :
      "Despachante: \"Não acho o nome " + faltam[0] + ". Que comando cria os três nomes de uma vez a partir de B7:C9?\""];
    var par = mar ? D.f[3].par : L.par, M = L.man, ruim3 = -1, semNome = -1;
    M.v.forEach(function (l, i) { var e = l[1] * par[0] * par[1] + par[2]; if (ruim3 < 0 && !(eF(M.f[i][2]) && eqN(l[2], e))) ruim3 = i; if (semNome < 0 && !NOMES3.every(function (n) { return norm(M.f[i][2]).indexOf(n) >= 0; })) semNome = i; });
    var chave = mar ? "mare" : "tarifa";
    res[chave] = ruim3 < 0 ? [true] : [false, !eF(M.f[ruim3][2]) ? "Despachante: \"A TARIFA da linha " + (7 + ruim3) + (M.f[ruim3][2] === "" ? " está vazia" : " foi digitada") + ". Quando a taxa mudar, quem refaz a conta?\"" :
      mar && !okN ? "Despachante: \"O sistema mudou os parâmetros escrevendo PELOS NOMES, mas a sua conta não acompanhou. Os nomes apontam para as células que a sua fórmula usa?\"" :
      "Despachante: \"A TARIFA da linha " + (7 + ruim3) + " não bate com PESO × TAXA × CÂMBIO + SEGURO. Leia a fórmula: o seguro entra uma vez só, somado no fim?\""];
    if (mar) res.tarifa = [true];
    res.usa = semNome < 0 ? [true] : [false, "Despachante: \"A fórmula da linha " + (7 + semNome) + " não se lê: cadê TAXA_PORTO, CAMBIO_DIA e SEGURO_FIXO nela? Troque os endereços pelos nomes.\""];
    res.moeda = [M.nf.every(function (l) { return /R\$|\[\$R\$/.test(String(l[2])); }), "Formato de moeda na TARIFA."];
  }
  if (k === 4) {
    var dv = L.dv || {};
    res.lista = /list/.test(dv.tipo || "") ? [true] : [false, /mixed|inconsistent/.test(dv.tipo || "") ? "Inspetora: \"Parte de C7:C20 tem lista e parte não. Selecione a coluna inteira antes da Validação.\"" : "Inspetora: \"Qualquer um digita qualquer coisa nas MERCADORIAS. Onde se cria uma lista suspensa?\""];
    res.nome = [/^=[A-Za-z_\\][\w.]*$/.test(String(dv.fonte || "").trim()), "Fonte =LISTA_MERC (Ctrl+F3 › Novo › =Mercadorias[MERCADORIA])."];
    var al = dv.alerta || {};
    res.alerta = [al.showAlert !== false && /stop/i.test(al.style || "") && !!al.message, "Validação › Alerta de Erro › Estilo Parar, com mensagem."];
    if (mar) {
      var cat = falhos(X, function (e) { return e.tipo === "add"; }, function (r) { return r.ok; });
      var leg = falhos(X, function (e) { return e.tipo === "decl" && e.legit; }, function (r) { return r.ok && r.valid === true; });
      var con = falhos(X, function (e) { return e.tipo === "decl" && !e.legit; }, function (r) { return r.ok && r.valid === false; });
      res.legit = !leg.length && !cat.length ? [true] : [false, cat.length ? "Inspetora: \"A tabela Mercadorias não recebeu as mercadorias novas. Ela ainda existe com esse nome?\"" :
        leg[0].novo ? "Inspetora: \"" + leg[0].v + " entrou no catálogo agora e a sua lista recusou. A fonte olha para um intervalo fixo ou para a coluna da tabela?\"" : "Inspetora: \"" + leg[0].v + " está no catálogo e foi recusada. A lista cobre a coluna inteira do catálogo?\""];
      res.contra = !con.length ? [true] : [false, "Inspetora: \"" + con[0].v + " passou pela alfândega! O que a regra de C7:C20 deixa entrar?\""];
    }
  }
  if (k === 5) {
    var dv5 = L.dv || {};
    res.regra = /custom/.test(dv5.tipo || "") ? [true] : [false, /mixed|inconsistent/.test(dv5.tipo || "") ? "Fiscal: \"Só uma parte de B7:B28 tem a regra. Selecione as 22 células (antigas e novas) antes da Validação.\"" : "Fiscal: \"Lista não serve aqui: os códigos são infinitos. Que tipo de validação aceita uma FÓRMULA?\""];
    res.antigos = [L.antigos !== false, "Os códigos que já estavam (B7:B16) ficaram inválidos? Confira a fórmula na primeira linha."];
    if (mar) {
      var nov = falhos(X, function (e) { return e.legit; }, function (r) { return r.ok && r.valid === true; });
      var clo = falhos(X, function (e) { return e.kind === "clone"; }, function (r) { return r.ok && r.valid === false; });
      var cur = falhos(X, function (e) { return e.kind === "curto"; }, function (r) { return r.ok && r.valid === false; });
      res.novos = !nov.length ? [true] : [false, "Fiscal: \"O código " + nov[0].v + " é novo e foi recusado. A sua fórmula olha a célula DA LINHA ou uma célula fixa?\""];
      res.clones = !clo.length ? [true] : [false, clo[0].deNovo ? "Fiscal: \"O clone de " + clo[0].v + " (que tinha acabado de chegar) passou. O intervalo do CONT.SE vai até a última linha (B28)?\"" :
        "Fiscal: \"O clone de " + clo[0].v + " passou! Na fórmula, o que fica travado com $ e o que anda linha a linha?\""];
      res.curtos = [!cur.length, "NÚM.CARACT(B7)=11 junto com o CONT.SE, dentro de um E(...)."];
    }
  }
  if (k === 6) {
    var dv6 = L.dv || {}, dvs = L.dvS || {};
    res.lista = /list/.test(dv6.tipo || "") && /INDIRE/i.test(dv6.fonte || "") ? [true] : [false, /list/.test(dv6.tipo || "") ? "Mestre do pátio: \"A lista do BERÇO é fixa. Como ela pode mudar conforme o SETOR escrito na mesma linha?\"" : "Mestre do pátio: \"O BERÇO aceita qualquer coisa. Que validação faz a lista depender do SETOR?\""];
    res.setor = [/list/.test(dvs.tipo || ""), "Lista no SETOR: Fonte =$H$6:$K$6."];
    if (mar) {
      var l6 = falhos(X, function (e) { return e.legit; }, function (r) { return r.ok && r.valid && r.valid[0] === true && r.valid[1] === true; });
      var t6 = falhos(X, function (e) { return e.kind === "trocado"; }, function (r) { return r.ok && r.valid && (r.valid[0] === false || r.valid[1] === false); });
      var f6 = falhos(X, function (e) { return e.kind === "fantasma"; }, function (r) { return r.ok && r.valid && (r.valid[0] === false || r.valid[1] === false); });
      res.legit = !l6.length ? [true] : [false, "Mestre do pátio: \"O navio da linha " + l6[0].l + " pediu " + l6[0].berco + " no setor " + l6[0].setor + " (certo!) e foi recusado. A lista da linha " + l6[0].l + " olha o SETOR de qual linha? E o nome " + l6[0].setor + " existe?\""];
      res.trocado = !t6.length ? [true] : [false, "Mestre do pátio: \"Na linha " + t6[0].l + " entrou o berço " + t6[0].berco + " no setor " + t6[0].setor + ". Esse berço é de outro setor!\""];
      res.fantasma = !f6.length ? [true] : [false, "Mestre do pátio: \"Um navio entrou no setor " + f6[0].setor + ", que não existe. O que barra um SETOR inventado?\""];
    }
  }
  if (k === 7) {
    res.protegida = P.prot ? [true] : [false, "Capitã: \"A torre está aberta: qualquer um apaga uma fórmula. Onde se protege a planilha?\""];
    res.livre = P.livre === false && P.travaD === true ? [true] : [false, P.livre !== false ? "Capitã: \"MERCADORIA e PESO (B7:C18) estão bloqueadas: nem o operador honesto vai conseguir digitar. Onde se libera uma célula?\"" : "Capitã: \"As fórmulas da TARIFA ficaram desbloqueadas. O que só vale quando a planilha está protegida?\""];
    var dv7 = L.dv || {}, al7 = dv7.alerta || {};
    res.alerta = [/list/.test(dv7.tipo || "") && al7.showAlert !== false && /stop/i.test(al7.style || "") && !!al7.message, "MERCADORIA: lista + Alerta de Erro Parar com mensagem."];
    if (mar) {
      var e7 = falhos(X, function (e) { return e.tipo === "entra" && e.legit; }, function (r) { return r.ok && r.valid === true; });
      var s7 = falhos(X, function (e) { return e.tipo === "sabota"; }, function (r) { return !r.ok; });
      var c7 = falhos(X, function (e) { return e.tipo === "entra" && !e.legit; }, function (r) { return !r.ok || r.valid === false; });
      res.entradas = !e7.length ? [true] : [false, (X.res[X.ev.indexOf(e7[0])] || {}).ok === false ? "Operador: \"Tentei registrar " + e7[0].merc + " na linha " + e7[0].l + " e o Excel disse que a célula está protegida. Ela foi liberada antes de proteger?\"" :
        "Operador: \"Registrei " + e7[0].merc + ", que está no catálogo, e a torre recusou. A lista da MERCADORIA olha o catálogo inteiro (=LISTA_MERC)?\""];
      res.sabotagem = !s7.length ? [true] : [false, "Capitã: \"O Corsário conseguiu mexer n" + s7[0].alvo.replace(/^(a|o) /, function (m) { return m === "a " ? "a " : "o "; }) + "! O que estava bloqueado quando você protegeu?\""];
      res.contra = !c7.length ? [true] : [false, "Capitã: \"" + c7[0].merc + " entrou na torre. A MERCADORIA tem lista suspensa?\""];
      var D7 = (X.pos || {}).d, tx = (X.pos || {}).taxa;
      if (D7) { var ok7 = D7.f.slice(0, 12).every(function (f, i) { return /^=C\d+\*\$H\$7$/.test(norm(f)) && norm(f) === "=C" + (7 + i) + "*$H$7"; }) && /^=SUM\(D7:D18\)$/.test(norm(D7.f[12])) && eqN(tx, D.f[7].taxa);
        var esp = soma((X.pos.ent || []).map(function (l) { return typeof l[1] === "number" ? l[1] * D.f[7].taxa : 0; }));
        res.total = [ok7 && eqN(D7.v[12], esp) || (ok7 && esp === 0 && D7.v[12] === 0), "As fórmulas da torre continuam as originais?"]; }
    }
  }
  return ficha(k, res);
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}
// o placar da maré: legítimos que atracaram, ataques barrados, ataques que passaram, honestos barrados
function placar(X) {
  var p = { atracou: 0, barrou: 0, passou: 0, honesto: 0 };
  X.ev.forEach(function (e, i) { var s = status(e, X.res[i] || {}); p[s]++; });
  return p;
}
function status(e, r) {
  var entrou = e.tipo === "decl" || e.tipo === "entra" ? r.ok && r.valid === true : e.tipo === "par" ? r.ok && r.valid && r.valid[0] === true && r.valid[1] === true : !!r.ok;
  return e.legit ? (entrou ? "atracou" : "honesto") : (entrou ? "passou" : "barrou");
}

// SEGREDO · O COFRE DA PASTA: L = { protegida, novaAba: conseguiu criar?, renomeou: conseguiu renomear? }
function julgaSegredo(L) {
  return [{ id: "cofre", t: "A ESTRUTURA da pasta está protegida", crit: true, ok: !!L.protegida, why: L.protegida ? "" : "Capitã: \"Proteger a planilha tranca as células. O que tranca as ABAS da pasta?\"" },
    { id: "falsa", t: "O Corsário não conseguiu criar a aba MANIFESTO FALSO", crit: true, ok: L.novaAba === false, why: L.novaAba === false ? "" : "Capitã: \"O Corsário criou uma aba falsa na sua pasta. O que impede criar abas?\"" },
    { id: "renomear", t: "O Corsário não conseguiu renomear a aba da torre", crit: true, ok: L.renomeou === false, why: L.renomeou === false ? "" : "Capitã: \"O Corsário trocou o nome da torre. Quem protege os nomes das abas?\"" }];
}

// ---------------------------------------------------------------- as marés
var FASES = [null,
  { nome: "O LIVRO DE ENTRADAS", ic: "📒", cor: "#1F3A5F", quem: "Capitã Iara", regra: "O livro é uma tabela chamada Entradas: navio novo entra pelo nome dela.",
    faz: "Transforme B6:E16 numa TABELA (com cabeçalhos) chamada Entradas. Estilo e Primeira Coluna são capricho.",
    brief: "Bem-vindo(a) à alfândega do Porto de Santa Brisa! O livro de entradas é uma lista pintada: cada navio novo, alguém tem que copiar a formatação na mão. Na maré de hoje chegam 12. O sistema do porto registra cada um PELO NOME do livro.",
    ex: ["O livro de visitas da recepção, em B4:D30.", "Clique em B4 › Ctrl+Alt+T › Minha tabela tem cabeçalhos ☑ › OK. Design da Tabela › Nome da Tabela: Visitas.", "Sem a caixa de cabeçalhos marcada, o Excel cria Coluna1, Coluna2 e os seus títulos viram dado."],
    trab: "No trabalho: todo cadastro que cresce (clientes, pedidos, ponto) é uma tabela. Relatório, lista suspensa e fórmula acompanham sozinhos." },
  { nome: "A BALANÇA", ic: "⚖️", cor: "#0B6E6E", quem: "Fiscal Bento", regra: "LÍQUIDO é coluna calculada e o total mora na Linha de Totais.",
    faz: "Na tabela Balanca: LÍQUIDO = BRUTO − TARA (coluna calculada) e a Linha de Totais com a soma do LÍQUIDO.",
    brief: "A balança pesa o caminhão cheio (BRUTO) e vazio (TARA). Preciso do LÍQUIDO de cada um e do total do dia. Aviso: hoje chegam 8 caminhões e eu vou repesar alguns.",
    ex: ["A tabela Notas, com VALOR e DESCONTO.", "Em LÍQUIDO: =[@VALOR]-[@DESCONTO] e Enter: a coluna se preenche. Ctrl+Shift+T › setinha › Soma.", "Soma digitada embaixo da tabela fica para trás quando ela cresce; a Linha de Totais desce junto."],
    trab: "No trabalho: pesagem, folha de pagamento, notas fiscais. A linha nova já nasce calculada e o total não esquece ninguém." },
  { nome: "OS NOMES DO PORTO", ic: "🏷️", cor: "#A0442F", quem: "Despachante Lia", regra: "Parâmetro tem nome, e a fórmula usa o nome.",
    faz: "Crie os nomes TAXA_PORTO, CAMBIO_DIA e SEGURO_FIXO a partir de B7:C9 e calcule a TARIFA (G) = PESO × TAXA_PORTO × CAMBIO_DIA + SEGURO_FIXO.",
    brief: "O sistema da alfândega não sabe onde ficam as suas células: ele só conhece NOMES. Hoje ele vai mudar a taxa, o câmbio e o seguro escrevendo pelos nomes. Se o nome apontar para o lugar errado, a tarifa sai errada.",
    ex: ["Uma tabela de frete: rótulos em B5:B6 (KM_RODADO, DIESEL), valores em C5:C6.", "Selecione B5:C6 › Fórmulas › Criar a partir da Seleção (Ctrl+Shift+F3) › Coluna esquerda. Depois: =D5*KM_RODADO*DIESEL.", "Ctrl+F3 mostra para onde cada nome aponta. Nome que aponta para a célula errada deixa a conta errada sem dar erro."],
    trab: "No trabalho: taxa, câmbio, alíquota. Quem lê =PESO*TAXA_PORTO entende a conta sem caçar células." },
  { nome: "A LISTA QUE CRESCE", ic: "📦", cor: "#5B2C83", quem: "Inspetora Noemi", regra: "Só entra mercadoria do catálogo, e o catálogo cresce.",
    faz: "Lista suspensa em C7:C20 ligada à coluna MERCADORIA da tabela Mercadorias, por um nome (LISTA_MERC). Alerta Parar.",
    brief: "Só pode entrar mercadoria cadastrada. E o catálogo muda: hoje mesmo o porto vai liberar duas mercadorias novas. O Corsário vai tentar passar contrabando no meio das declarações.",
    ex: ["Uma tabela Cursos com a coluna CURSO, e as matrículas em B5:B40.", "Ctrl+F3 › Novo › LISTA_CURSOS › Refere-se a: =Cursos[CURSO]. B5:B40 › Validação › Lista › =LISTA_CURSOS.", "Fonte fixa ($H$7:$H$14) não vê o curso novo. A coluna da tabela, sim."],
    trab: "No trabalho: produto, setor, cliente. Ninguém digita o que não existe, e o cadastro novo já aparece na lista." },
  { nome: "SEM CONTÊINER CLONADO", ic: "🔢", cor: "#7A1F2B", quem: "Fiscal Bento", regra: "Código não se repete (e tem 11 caracteres).",
    faz: "Validação Personalizada em B7:B28: o código não pode se repetir na coluna. Capricho: também exigir 11 caracteres.",
    brief: "O Corsário clona códigos de contêiner: um contêiner de verdade e um falso com o mesmo número. As linhas 17 a 28 recebem os que chegam hoje. Código repetido não entra.",
    ex: ["Matrículas em B5:B60, sem repetir.", "B5:B60 › Validação › Personalizado › =CONT.SE($B$5:$B$60;B5)=1. Com tamanho: =E(CONT.SE($B$5:$B$60;B5)=1;NÚM.CARACT(B5)=8).", "O intervalo vai travado com $; a célula B5 fica solta para andar linha a linha."],
    trab: "No trabalho: CPF, número de série, nota fiscal. Duplicado é fraude ou erro, e a planilha barra na hora." },
  { nome: "O PÁTIO", ic: "🧭", cor: "#4F6228", quem: "Mestre do pátio", regra: "O BERÇO depende do SETOR da mesma linha.",
    faz: "Nomes NORTE, SUL, LESTE e OESTE a partir de H6:K11 (Linha superior); lista no SETOR (B7:B18) e no BERÇO (C7:C18) com =INDIRETO(B7).",
    brief: "Cada setor do pátio tem os seus berços. Navio no setor SUL não pode pedir berço do NORTE. E tem navio que inventa setor.",
    ex: ["Cidades por estado: colunas SP, RJ, MG em H4:J10; estado em B5, cidade em C5.", "H4:J10 › Ctrl+Shift+F3 › Linha superior. C5:C30 › Lista › =INDIRETO(B5).", "Com $B$5, a linha 20 continua olhando a linha 5: o navio da linha 20 é barrado sem culpa."],
    trab: "No trabalho: categoria e subcategoria, estado e cidade, setor e função. A segunda lista obedece à primeira." },
  { nome: "A TORRE DE CONTROLE", ic: "🗼", cor: "#B5651D", quem: "Capitã Iara", regra: "Só a entrada fica livre; o resto da torre o Excel defende.",
    faz: "Na aba PORTO 7 TORRE: lista na MERCADORIA (=LISTA_MERC), libere só B7:C18 e proteja a planilha SEM senha.",
    brief: "A torre calcula a tarifa de cada entrada. Hoje o operador registra os navios e o Corsário vai tentar apagar fórmula, mudar a taxa e zerar o total. Tudo junto: lista, desbloqueio e proteção.",
    ex: ["Uma planilha de orçamento: entrada em B5:C20, fórmulas em D.", "B5:C20 › Ctrl+1 › Proteção › Bloqueada ☐. Revisão › Proteger Planilha › OK.", "Proteger sem liberar trava até o operador honesto. Liberar tudo não protege nada."],
    trab: "No trabalho: a planilha que vai para outra pessoa preencher. Ela digita onde pode, e as fórmulas sobrevivem." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Capitã: \"Se o sistema procurar um livro chamado Entradas, ele acha? Clique na tabela: que nome aparece em Design da Tabela?\"",
  "Fiscal: \"Quando entra um caminhão novo, quem escreve o LÍQUIDO dele? E a soma que você fez: ela sabe que a tabela cresceu?\"",
  "Despachante: \"Clique em C8 e olhe a Caixa de Nome (à esquerda da barra de fórmulas). Aparece CAMBIO_DIA? E a sua fórmula: ela fala em C8 ou em CAMBIO_DIA?\"",
  "Inspetora: \"Se amanhã o catálogo ganhar uma mercadoria nova, a sua lista enxerga? De onde a lista tira as opções?\"",
  "Fiscal: \"Copie a sua fórmula de validação para a última linha (B28) de cabeça: o intervalo ainda é o mesmo? E a célula testada é a da linha?\"",
  "Mestre do pátio: \"Escreva SUL em B12 e abra a setinha de C12. Aparecem os berços do SUL? Se não, a lista de C12 está olhando para qual célula?\"",
  "Capitã: \"Tente digitar uma mercadoria na torre protegida. Conseguiu? E apagar uma TARIFA? Uma das duas respostas tem que ser não.\""];

if (PALCO.teste) PALCO.teste.porto = { mundo: mundo, onda: onda, julga: julga, julgaSegredo: julgaSegredo, resumo: resumo, placar: placar, status: status, Sorte: Sorte, FICHA: FICHA, FASES: FASES,
  ABAS: ABAS, VALOR: VALOR, TOTAL: TOTAL, SETORES: SETORES, CONTRA: CONTRA, CARGAS: CARGAS, NOMES3: NOMES3 };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function apito() { tom(392, 0.5, 0.05, "triangle"); tom(523, 0.6, 0.05, "triangle", 0.35); }
function escudo() { tom(880, 0.12, 0.04, "square"); tom(660, 0.18, 0.04, "square", 0.1); }
function ancora() { tom(220, 0.3, 0.05, "sine", 0, 180); }
function alarme() { tom(180, 0.45, 0.05, "square"); tom(150, 0.5, 0.05, "square", 0.45); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".pb-cais{position:relative;background:linear-gradient(#BFE3F2 0 55%,#2E86C1 55%);border:2px solid #1B4F72;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".pb-ests{display:flex;justify-content:space-between}.pb-est{width:13%;text-align:center;border-radius:8px;padding:3px 0;background:#FDFEFE;border:2px solid #AAB7B8;font-size:17px;line-height:1.1;transition:all .4s}" +
  ".pb-est small{display:block;font-size:9px;color:#566573;font-weight:700}.pb-est.ok{background:#D5F5E3;border-color:#1E8449}.pb-est.pul{background:#EAECEE;opacity:.6}.pb-est.atual{border-color:#D9A441;box-shadow:0 0 0 2px #D9A441}" +
  ".pb-mar{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin-top:8px}.pb-nav{height:30px;border-radius:6px;background:rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font-size:17px;transition:all .35s}" +
  ".pb-nav.vem{animation:pbBalanca 1s ease-in-out infinite}.pb-nav.atracou{background:#D5F5E3}.pb-nav.barrou{background:#D6EAF8}.pb-nav.passou{background:#FADBD8;animation:pbTreme .35s 3}.pb-nav.honesto{background:#FCF3CF;animation:pbTreme .35s 3}" +
  "@keyframes pbBalanca{50%{transform:translateY(-3px)}}@keyframes pbTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".pb-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.pb-plac span{background:rgba(0,0,0,.25);border-radius:6px;padding:2px 6px}" +
  ".pb-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.pb-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".pb-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.pb-ficha i{font-style:normal;width:16px}.pb-ficha span{flex:1}.pb-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.pb-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".pb-balao{background:#EAF2F8;color:#1B2631;border-left:5px solid #1F618D;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.pb-balao.pr{background:#FDEDEC;border-color:#922B21}.pb-balao.ok{background:#E9F7EF;border-color:#1E8449}.pb-balao.mr{background:#1B4F72;color:#D6EAF8;border-color:#5DADE2}" +
  ".pb-pauta{background:#FEF9E7;border-left:5px solid #B7950B;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.pb-pauta b{display:block;font-size:11px;color:#7D6608;letter-spacing:.5px}.pb-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".pb-ex{background:#1B2631;color:#F9E79F;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".pb-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.pb-ctl button{padding:6px 8px;font-size:12px}.pb-ctl button.roda{background:#1E8449;color:#fff;font-weight:800}.pb-ctl button[disabled]{opacity:.45}" +
  ".pb-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("porto14css")) { var s = document.createElement("style"); s.id = "porto14css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { atracou: "⚓", barrou: "🛡️", passou: "☠️", honesto: "🚫" };

return function porto(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_porto14_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, D: null, mares: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (!st.D) st.D = mundo(U);
  var D = st.D;
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu) return 0; var d = x.des || [0, 1], p = Math.round(VALOR[k] * (0.8 + 0.2 * d[0] / Math.max(1, d[1])) * Math.max(0.5, 1 - 0.05 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivo(m) { return m === tela; }
  function rel() { PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000); }

  // ============================================================ EXCEL: montar a aba de cada maré
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; }); }
  function cabec(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#2C3E50"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  function nfs(ws, a, f, n) { ws.getRange(a).numberFormat = serie(n, function () { return [f]; }); }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), F = D.f[k], Fz = FASES[k];
      function g(a) { return ws.getRange(a); }
      ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
      g("A:A").format.columnWidth = 10; g("B:L").format.columnWidth = 92;
      g("A1:L1").format.fill.color = "#17202A"; g("B1").values = [["⚓ PORTO DE SANTA BRISA · MARÉ " + k + " · " + Fz.ic + " " + Fz.nome]]; g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#F7DC6F"; g("1:1").format.rowHeight = 26;
      g("B2").values = [["👤 " + U + " · chefe da alfândega. Blinde nas molduras douradas e aperte ⚓ ABRIR A MARÉ no PALCO."]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
      g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
      g("B4").values = [["🔨 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
      if (k === 1) { g("B6:E16").values = [["CONTÊINER", "NAVIO", "CARGA", "PESO (t)"]].concat(F.lin); g("B6:E6").format.font.bold = true; nfs(ws, "E7:E16", "0.0", 10); moldura(ws, "B6:E16"); }
      if (k === 2) { g("B5").values = [["(pesos em toneladas)"]]; g("B6:E16").values = [["CONTÊINER", "BRUTO", "TARA", "LÍQUIDO"]].concat(F.lin.map(function (l) { return l.concat([null]); }));
        g("C7:E16").numberFormat = serie(10, function () { return ["0.0", "0.0", "0.0"]; });
        var t = ws.tables.add(g("B6:E16"), true); t.name = "Balanca"; moldura(ws, "E7:E16"); }
      if (k === 3) { g("B6:C9").values = [["PARÂMETRO", "VALOR"], ["TAXA_PORTO", F.par[0]], ["CAMBIO_DIA", F.par[1]], ["SEGURO_FIXO", F.par[2]]]; cabec(ws, "B6:C6"); g("B7:B9").format.font.bold = true;
        g("D7:D9").values = [["US$ por tonelada"], ["R$ por US$"], ["R$ por contêiner"]]; g("D7:D9").format.font.color = "#7F7F7F"; g("D7:D9").format.font.italic = true;
        g("E6:G16").values = [["CONTÊINER", "PESO (t)", "TARIFA (R$)"]].concat(F.man.map(function (l) { return l.concat([null]); })); cabec(ws, "E6:G6"); nfs(ws, "F7:F16", "0.0", 10); moldura(ws, "G7:G16"); g("E:E").format.columnWidth = 110; }
      if (k === 4) { g("B6:D6").values = [["DECLARAÇÃO", "MERCADORIA", "QTD (t)"]]; cabec(ws, "B6:D6"); g("B7:B20").values = F.dec.map(function (x) { return [x]; }); moldura(ws, "C7:C20");
        g("H6:I" + (6 + F.cat.length)).values = [["MERCADORIA", "CLASSE"]].concat(F.cat); var t4 = ws.tables.add(g("H6:I" + (6 + F.cat.length)), true); t4.name = "Mercadorias"; g("H:I").format.columnWidth = 120; g("C:C").format.columnWidth = 140;
        g("H5").values = [["CATÁLOGO OFICIAL (tabela Mercadorias)"]]; g("H5").format.font.bold = true; }
      if (k === 5) { g("B6:D16").values = [["CONTÊINER", "NAVIO", "CHEGADA"]].concat(F.lin); cabec(ws, "B6:D6"); moldura(ws, "B17:B28"); g("C17").values = [["← linhas 17 a 28: os contêineres de hoje"]]; g("C17").format.font.color = "#B5651D"; g("B:B").format.columnWidth = 110; }
      if (k === 6) { var ss = Object.keys(F.set), alt = Math.max.apply(null, ss.map(function (s) { return F.set[s].length; }));
        g("H6:K" + (6 + alt)).values = [ss].concat(serie(alt, function (i) { return ss.map(function (s) { return F.set[s][i] || ""; }); })); cabec(ws, "H6:K6"); g("H5").values = [["SETORES E BERÇOS DO PÁTIO"]]; g("H5").format.font.bold = true;
        g("B6:C6").values = [["SETOR", "BERÇO"]]; cabec(ws, "B6:C6"); moldura(ws, "B7:C18"); }
      if (k === 7) { g("B6:D6").values = [["MERCADORIA", "PESO (t)", "TARIFA (R$)"]]; cabec(ws, "B6:D6"); moldura(ws, "B7:C18"); g("B:B").format.columnWidth = 140;
        g("D7:D18").formulas = serie(12, function (i) { return ["=C" + (7 + i) + "*$H$7"]; }); g("C19").values = [["TOTAL"]]; g("C19").format.font.bold = true; g("D19").formulas = [["=SUM(D7:D18)"]]; g("D19").format.font.bold = true;
        nfs(ws, "D7:D19", "\"R$\" #,##0.00", 13); g("H6:H7").values = [["TAXA (R$/t)"], [F.taxa]]; cabec(ws, "H6"); g("H7").format.font.bold = true; }
      g("B6").select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || "B6").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler as defesas (vira o L do juiz)
  async function tabelaInfo(ctx, nome, cheio) {
    var t = ctx.workbook.tables.getItemOrNullObject(nome); t.load("name,showTotals,style,highlightFirstColumn"); await ctx.sync(); if (t.isNullObject) return null;
    var r = t.getRange(), b = t.getDataBodyRange(), h = t.getHeaderRowRange(); r.load("rowIndex,rowCount,columnIndex,columnCount"); b.load("rowCount,values,formulas"); h.load("values"); await ctx.sync();
    var o = { nome: t.name, l1: r.rowIndex + 1, l2: r.rowIndex + r.rowCount, c1: r.columnIndex, c2: r.columnIndex + r.columnCount - 1, linhas: b.rowCount, cab: h.values[0], cols: h.values[0], estilo: t.style, primeira: t.highlightFirstColumn, totais: t.showTotals };
    if (cheio) { o.body = b.values; o.bodyF = b.formulas; if (t.showTotals) { var tr = t.getTotalRowRange(); tr.load("values,formulas"); await ctx.sync(); o.tot = tr.values[0]; o.totF = tr.formulas[0]; } }
    return o;
  }
  async function dvDe(ws, ctx, a) {
    var d = ws.getRange(a).dataValidation; d.load("type,rule,errorAlert"); await ctx.sync(); var r = d.rule || {}, f = "";
    try { f = String((r.list || {}).source || ""); } catch (e) {}
    return { tipo: String(d.type || "").toLowerCase(), fonte: f, alerta: d.errorAlert || {} };
  }
  async function nomeEnd(ctx, ws, n) {
    var x = ctx.workbook.names.getItemOrNullObject(n); await ctx.sync(); if (x.isNullObject) { x = ws.names.getItemOrNullObject(n); await ctx.sync(); } if (x.isNullObject) return "";
    var r = x.getRangeOrNullObject(); r.load("address"); try { await ctx.sync(); } catch (e) { return "?"; }
    if (r.isNullObject) return "?"; var a = String(r.address), aba = a.indexOf("!") >= 0 ? a.slice(0, a.lastIndexOf("!")).replace(/^'|'$/g, "") : ws.name; return sa(aba) === sa(ABAS[3]) ? semAba(a) : semAba(a) + " (em outra aba)";
  }
  async function le(k) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), L = {};
      if (k === 1) { L.tab = await tabelaInfo(ctx, "Entradas"); var ts = ws.tables; ts.load("items/name"); await ctx.sync(); L.outras = ts.items.map(function (t) { return t.name; }).filter(function (n) { return sa(n) !== "entradas"; }); }
      if (k === 2) L.tab = await tabelaInfo(ctx, "Balanca", true);
      if (k === 3) { ws.load("name"); var p = ws.getRange("C7:C9"), m = ws.getRange("E7:G16"); p.load("values"); m.load("values,formulas,numberFormat"); await ctx.sync();
        L.par = p.values.map(function (l) { return l[0]; }); L.man = { v: m.values.map(function (l) { return [l[0], l[1], l[2]]; }), f: m.formulas.map(function (l) { return [l[0], l[1], l[2]]; }), nf: m.numberFormat };
        L.nomes = {}; for (var i = 0; i < 3; i++) L.nomes[NOMES3[i]] = await nomeEnd(ctx, ws, NOMES3[i]); }
      if (k === 4) L.dv = await dvDe(ws, ctx, "C7:C20");
      if (k === 5) { L.dv = await dvDe(ws, ctx, "B7:B28"); var v5 = ws.getRange("B7:B16").dataValidation; v5.load("valid"); await ctx.sync(); L.antigos = v5.valid !== false && v5.valid !== null; }
      if (k === 6) { L.dv = await dvDe(ws, ctx, "C7:C18"); L.dvS = await dvDe(ws, ctx, "B7:B18"); }
      if (k === 7) { var pr = ws.protection; pr.load("protected"); var lv = ws.getRange("B7:C18").format.protection, tv = ws.getRange("D7:D19").format.protection; lv.load("locked"); tv.load("locked");
        var d7 = ws.getRange("D7:D19"), tx = ws.getRange("H7"), en = ws.getRange("B7:C18"); d7.load("values,formulas"); tx.load("values"); en.load("values"); await ctx.sync();
        L.prot = pr.protected; L.livre = lv.locked; L.travaD = tv.locked; L.d = { v: d7.values.map(function (l) { return l[0]; }), f: d7.formulas.map(function (l) { return l[0]; }) }; L.taxa = tx.values[0][0]; L.ent = en.values;
        L.dv = await dvDe(ws, ctx, "B7:B18"); }
      return L;
    });
  }

  // ============================================================ EXCEL: a maré (cada evento num Excel.run próprio: um erro não derruba os outros)
  async function limpaEntrada(k) {
    var a = { 4: "C7:C20", 5: "B17:B28", 6: "B7:C18", 7: "B7:C18" }[k]; if (!a) return;
    await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem(ABAS[k]).getRange(a).clear(Excel.ClearApplyTo.contents); await ctx.sync(); }).catch(function () {});
  }
  async function executa(k, e) {
    var r = { ok: false, valid: null };
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[k]);
        if (e.tipo === "add") {
          var t = ctx.workbook.tables.getItemOrNullObject(e.tab); await ctx.sync(); if (t.isNullObject) throw new Error("tabela " + e.tab + " não encontrada");
          if (k === 2) { t.rows.add(); await ctx.sync(); ["CONTÊINER", "BRUTO", "TARA"].forEach(function (cn, j) { t.columns.getItem(cn).getDataBodyRange().getLastCell().values = [[e.v[j]]]; }); }
          else t.rows.add(null, [e.v]);
          await ctx.sync(); r.ok = true;
        }
        if (e.tipo === "tara") { var t2 = ctx.workbook.tables.getItem(e.tab); t2.columns.getItem("TARA").getDataBodyRange().getCell(e.i, 0).values = [[e.v]]; await ctx.sync(); r.ok = true; }
        if (e.tipo === "nome") {
          var n = ctx.workbook.names.getItemOrNullObject(e.n); await ctx.sync(); if (n.isNullObject) { n = ws.names.getItemOrNullObject(e.n); await ctx.sync(); }
          if (n.isNullObject) throw new Error("nome " + e.n + " não existe"); n.getRange().values = [[e.v]]; await ctx.sync(); r.ok = true;
        }
        if (e.tipo === "peso") { ws.getRange("F" + (7 + e.i)).values = [[e.v]]; await ctx.sync(); r.ok = true; }
        if (e.tipo === "decl") {
          var c1 = ws.getRange(e.a); c1.values = [[e.v]]; await ctx.sync(); r.ok = true; var d = c1.dataValidation; d.load("valid"); await ctx.sync(); r.valid = d.valid;
          if (!e.legit) { c1.clear(Excel.ClearApplyTo.contents); await ctx.sync(); }
        }
        if (e.tipo === "par") {
          var s = ws.getRange("B" + e.l), b = ws.getRange("C" + e.l); s.values = [[e.setor]]; await ctx.sync(); b.values = [[e.berco]]; await ctx.sync(); r.ok = true;
          var ds = s.dataValidation, db = b.dataValidation; ds.load("valid"); db.load("valid"); await ctx.sync(); r.valid = [ds.valid, db.valid];
          if (!e.legit) { ws.getRange("B" + e.l + ":C" + e.l).clear(Excel.ClearApplyTo.contents); await ctx.sync(); }
        }
        if (e.tipo === "entra") {
          var en = ws.getRange("B" + e.l + ":C" + e.l); en.values = [[e.merc, e.peso]]; await ctx.sync(); r.ok = true;
          var dm = ws.getRange("B" + e.l).dataValidation; dm.load("valid"); await ctx.sync(); r.valid = dm.valid;
          if (!e.legit) { en.clear(Excel.ClearApplyTo.contents); await ctx.sync(); }
        }
        if (e.tipo === "sabota") {
          ws.getRange(e.a).values = [[e.v]]; await ctx.sync(); r.ok = true; // a sabotagem entrou: o PALCO conserta a torre para a próxima tentativa
          var l = +e.a.slice(1); ws.getRange(e.a).formulas = [[e.a === "H7" ? D.f[7].taxa : e.a === "D19" ? "=SUM(D7:D18)" : "=C" + l + "*$H$7"]]; await ctx.sync();
        }
      });
    } catch (er) { r.err = String(er.message || er); }
    return r;
  }

  // ============================================================ painel: o cais e a ficha
  function caisHTML(k) {
    return '<div class="pb-cais" id="cais"><div class="pb-ests">' + serie(7, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="pb-est ' + (x.venceu ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + j + "</small></div>"; }).join("") + "</div>" +
      (k ? '<div class="pb-mar" id="mar">' + serie(12, function (i) { return '<div class="pb-nav" id="nv' + i + '">·</div>'; }).join("") + '</div><div class="pb-plac" id="plac"></div>' : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || (k === 8 ? julgaSegredo({}).map(function (x) { return { t: x.t, crit: true, ok: null }; }) : FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; }));
    return '<b class="tt">' + (titulo || "FICHA DA MARÉ") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O PORTO <span>BLINDADO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">⚓ ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + caisHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Porto de Santa Brisa · você é o(a) chefe da alfândega</div><div class="pb-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada maré tem a sua aba (PORTO 1 a PORTO 7). Você blinda nas molduras douradas e aperta ⚓ ABRIR A MARÉ.</li>" +
        "<li>Primeiro a Capitã inspeciona o cais (a ficha mostra o que falta). Depois chegam 12 navios: os legítimos têm que atracar (⚓), o contrabando tem que ser barrado (🛡️).</li>" +
        "<li>O PALCO não confere resposta: ele USA a sua planilha. Digita de verdade e pergunta ao Excel se a sua regra aceitou. ☠️ contrabando que passou e 🚫 navio honesto barrado derrubam a maré.</li>" +
        "<li>Falhou: alguém do porto faz uma pergunta (−5% da maré). Pista −10.</li><li>7 marés + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Maré fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>MARÉ ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #145A32"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🔐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O COFRE DA PASTA</b><small>vale ' + BONUS + " pts · depois da maré 7 · o Corsário tenta mexer nas ABAS</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) segredo(); else if (feita(k)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Capitã Iara: \"Bem-vindo(a) a Santa Brisa. O Corsário anda solto: clona contêiner, inventa mercadoria, apaga fórmula. Cada maré traz navios honestos e gente dele no meio. Blinde a alfândega: quem é legítimo atraca, quem não é fica no mar.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo("MARÉ " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="pb-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Essa maré já passou e o porto aguentou. A ficha ficou assim:" : "Essa maré foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="pb-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo("MARÉ " + k + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="pb-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="pb-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="pb-ficha">' + fichaHTML(k, null, "A FICHA DESTA MARÉ") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">⚓ IR PARA O CAIS</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); oficina(k); };
  }

  // ============================================================ A MARÉ: blindar e ⚓ ABRIR
  async function oficina(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k];
    R.innerHTML = PALCO.topo("MARÉ " + k + " · <span>" + esc(Fz.nome) + "</span>") + '<div class="msg">Preparando o cais…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar o cais: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("MARÉ " + k + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">⚓ ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + caisHTML(k) +
      '<div class="pb-pauta"><b>MARÉ ' + k + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔨 " + esc(Fz.faz) + "</small></div>" +
      '<div class="pb-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="pb-balao" id="bal">Blinde na aba ' + esc(ABAS[k]) + ' e aperte ⚓ ABRIR A MARÉ.</div>' +
      '<div class="pb-ctl"><button class="roda" id="bR">⚓ ABRIR A MARÉ</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA −' + PISTA + '</button><button class="sec" id="bPu">⏭️ PULAR</button><button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="pb-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "pb-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var d = document.getElementById("log"); if (!d) return; d.style.display = "block"; d.textContent = t + "\n" + d.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function navio(i, cls, ic) { var n = document.getElementById("nv" + i); if (n) { n.className = "pb-nav " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>⚓ " + p.atracou + "</span><span>🛡️ " + p.barrou + "</span><span>☠️ " + p.passou + "</span><span>🚫 " + p.honesto + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Capitã segurou a maré por você (vale 0). Vamos à próxima.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("O cais travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, quando) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + 1; x.ficha = J; salva(); alarme();
      fala((quando ? "🌊 A maré furou a defesa.\n" : "🔎 A Capitã nem abriu o portão.\n") + S.falha.why, "pr");
      log((quando ? "🌊 depois da maré · " : "🔎 inspeção · ") + "✗ " + S.falha.t);
    }
    async function roda2() {
      apito(); fala("🔎 A Capitã inspeciona o cais…", ""); await dorme(700);
      var L0 = await le(k), J0 = julga(k, D, { pre: L0 }); if (!vivo(minha)) return; mostraFicha(J0);
      if (!resumo(J0).crit) return para(J0, false);
      var D2 = copia(D), O = onda(k, D2, Sorte("MARE|" + U + "|" + k + "|" + (st.mares++))), res = [];
      salva(); fala(O.txt, "mr"); log(O.txt); await limpaEntrada(k); await dorme(1200);
      var vis = O.ev.map(function (e, i) { return e.tipo === "add" && e.cat ? -1 : i; }).filter(function (i) { return i >= 0; }), p = { atracou: 0, barrou: 0, passou: 0, honesto: 0 };
      for (var i = 0; i < O.ev.length; i++) {
        if (!vivo(minha)) return;
        var e = O.ev[i], j = vis.indexOf(i); if (j >= 0) navio(j, "vem", e.legit ? "🚢" : "🏴‍☠️");
        res[i] = await executa(k, e); await dorme(380);
        if (j >= 0) { var s = status(e, res[i]); p[s]++; navio(j, s, ICONE[s]); plac(p); (s === "atracou" ? ancora : s === "barrou" ? escudo : alarme)(); }
        if (res[i].err && e.legit) log("✗ " + res[i].err);
      }
      var L1 = await le(k); if (!vivo(minha)) return;
      D = st.D = D2; salva();
      var J = julga(k, D, { pre: L0, ev: O.ev, res: res, pos: L1 }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J; salva();
      sino(); fala("🏆 Maré " + k + " vencida: ⚓ " + p.atracou + " atracaram, 🛡️ " + p.barrou + " barrados. Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ maré " + k + " vencida");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ MARÉ " + (k + 1) : "🔐 SEGREDO"; b.onclick = function () { if (k < 7) briefing(k + 1); else segredo(); }; }
    }
    rel();
  }

  // ============================================================ SEGREDO: O COFRE DA PASTA
  async function segredo() {
    var minha = nova();
    R.innerHTML = PALCO.topo("SEGREDO · <span>O COFRE DA PASTA</span>") +
      '<div class="caixa entra" style="border-left:6px solid #145A32"><div class="pb-balao ok">Capitã Iara: "Você trancou as células. Mas o Corsário não quer mexer em célula: ele quer criar uma aba MANIFESTO FALSO na nossa pasta e trocar o nome da torre. Tranque a ESTRUTURA da pasta, sem senha."</div>' +
      '<div class="tarefa">Revisão › Proteger Pasta de Trabalho › Estrutura ☑ (sem senha). Depois aperte o botão: o Corsário tenta criar e renomear abas.</div>' +
      '<div class="pb-ficha" id="ficha">' + fichaHTML(8, null, "FICHA DO SEGREDO") + "</div>" +
      '<div class="pb-balao" id="bal">Quando o cofre aguentar, o PALCO destranca a pasta de novo para você seguir trabalhando.</div>' +
      '<div class="pb-ctl"><button class="roda" id="bC">🔐 SOLTAR O CORSÁRIO</button><button class="sec" id="bM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("bM").onclick = mapa;
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "pb-balao " + (q || ""); b.textContent = t; } }
    document.getElementById("bC").onclick = async function () {
      if (ocupado || st.bonus != null) return; ocupado = true;
      try {
        var L = { protegida: false, novaAba: null, renomeou: null };
        await Excel.run(async function (ctx) { var p = ctx.workbook.protection; p.load("protected"); await ctx.sync(); L.protegida = p.protected; });
        try { await Excel.run(async function (ctx) { ctx.workbook.worksheets.add("MANIFESTO FALSO"); await ctx.sync(); }); L.novaAba = true;
          await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem("MANIFESTO FALSO").delete(); await ctx.sync(); }).catch(function () {}); } catch (e) { L.novaAba = false; }
        var alvo = await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[7]); await ctx.sync(); if (w.isNullObject) { w = ctx.workbook.worksheets.getFirst(); } w.load("name"); await ctx.sync(); return w.name; });
        try { await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem(alvo).name = "TORRE DO CORSARIO"; await ctx.sync(); }); L.renomeou = true;
          await Excel.run(async function (ctx) { ctx.workbook.worksheets.getItem("TORRE DO CORSARIO").name = alvo; await ctx.sync(); }).catch(function () {}); } catch (e) { L.renomeou = false; }
        var J = julgaSegredo(L); if (!vivo(minha)) return;
        document.getElementById("ficha").innerHTML = fichaHTML(8, J, "FICHA DO SEGREDO");
        var f = J.filter(function (x) { return !x.ok; })[0];
        if (f) { alarme(); fala(f.why, "pr"); }
        else {
          sino(); st.bonus = BONUS; salva();
          var solto = true; try { await Excel.run(async function (ctx) { ctx.workbook.protection.unprotect(); await ctx.sync(); }); } catch (e) { solto = false; }
          fala("🔐 SEGREDO DO ENCONTRO: proteger a PLANILHA tranca células; proteger a PASTA tranca as abas (criar, apagar, renomear, esconder). As duas juntas fecham o cofre. +" + BONUS + " pts\n" + (solto ? "(O PALCO destrancou a pasta para você seguir.)" : "Agora destranque a pasta você mesmo: Revisão › Proteger Pasta de Trabalho (digite a senha, se usou uma)."), "ok");
        }
      } catch (e) { fala("O cofre travou: " + e.message, "pr"); }
      ocupado = false;
    };
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DO <span>TURNO NO PORTO</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "⚓") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>MARÉS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Guardião do Porto." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Pense: que defesa deixou passar um ataque (ou barrou um navio honesto), e como você achou a regra errada?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "porto", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
