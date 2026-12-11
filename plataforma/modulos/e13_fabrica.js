// PALCO EXCEL · Encontro 13 · DESAFIO ESTREIA: A FÁBRICA DE BICICLETAS (versão pelo link)
// Arquétipo: PROVA DE COMPETIÇÃO (situação integradora do Básico, no estilo do projeto de teste do WorldSkills).
// Frase do jogo: o aluno monta o controle da Pedal Forte para a fábrica rodar uma semana sem parar, e só consegue se formatar,
// usar fórmulas com a referência certa, SE, SOMASE, PROCV, gráfico e impressão configurada, tudo vivo.
// Resposta: a fábrica no painel (7 estações; a 🚲 anda na esteira e trava na estação que falha) + a FICHA DE AVALIAÇÃO
// (critérios CRÍTICOS e DESEJÁVEIS) preenchida pelo PALCO. Cada fase é um dia: ▶ RODAR O DIA confere os críticos nos dados de agora;
// se passou, O TURNO DA NOITE muda os dados (às vezes insere linhas inteiras no meio da tabela) e confere de novo com o valor
// recalculado aqui no JS. Valor digitado morre na noite. Não há célula de resposta isolada nem ENTREGAR: o julgamento é a estrutura toda.
// Segredo: O SUMÁRIO DA DIRETORIA (hiperlinks do sumário para os blocos + recado para a Diretora).
//
// Mediação (Feuerstein): meta do dia em 1 frase (intencionalidade); a Pedal Forte e seus papéis (significado); uma linha "no trabalho"
// por dia (transcendência); exemplo resolvido + ficha visível antes de começar (competência); a pista e cada ✗ fazem PERGUNTA (regulação).
// SENAI SP · capacidades técnicas: formatar dados (número x aparência), referência relativa x absoluta, funções de resumo, SE aninhado,
// formatação condicional, SOMASE, PROCV exato e aproximado, validação de lista, gráfico ligado, configuração de impressão, hiperlink e notas.
// Socioemocionais: atenção a detalhes, autonomia, organização, resolução de problemas e responsabilidade com o resultado (a noite testa).
// Critérios de avaliação: CRÍTICOS (80% do dia) e DESEJÁVEIS (20%), na ficha de cada dia.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e12_final.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function letra(n) { var s = ""; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; } // 0 → A
function colNum(c) { var n = 0; for (var i = 0; i < c.length; i++) n = n * 26 + c.charCodeAt(i) - 64; return n - 1; } // A → 0
function serial(a, m, d) { return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
function r2(x) { return Math.round(x * 100) / 100; }
function soma(v) { return v.reduce(function (s, x) { return s + x; }, 0); }
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function sp(t) { return String(t == null ? "" : t).replace(/\s/g, " ").trim(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
function algumaFn(f, nomes) { return nomes.some(function (n) { return temFn(f, n); }); }
function eqN(a, b) { return typeof a === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
function moeda(x) { return /R\$/.test(x.nf) || /R\$/.test(x.t); }
function riscado(x) { return /^#+$/.test(x.t); }

// ---------------------------------------------------------------- o mundo da Pedal Forte (dados fictícios)
var ABA = "PEDAL FORTE E13", TOPO = 13, VAO = 4;
var MODELOS = [["Urbana Flex", "URBANA"], ["Urbana Clássica", "URBANA"], ["Speed Pro", "ESPORTE"], ["Speed Lite", "ESPORTE"], ["Trilha X", "TRILHA"], ["Trilha Serra", "TRILHA"],
  ["Kids Raio", "INFANTIL"], ["Kids Flor", "INFANTIL"], ["Cargo Max", "CARGA"], ["Volt E1", "ELÉTRICA"], ["Dobra Go", "DOBRÁVEL"], ["Gravel Sol", "ESPORTE"]];
var LOJAS = ["Centro", "Vila Industrial", "Shopping Leste", "Loja Online"];
var FAIXAS = [[0, 0], [5, 0.05], [10, 0.1], [20, 0.15]];
var RESUMO = [["SOMA · total produzido", "SUM", "SOMA", "soma tudo"], ["MÉDIA · por registro", "AVERAGE", "MÉDIA", "dá a média"], ["MÁXIMO · maior registro", "MAX", "MÁXIMO", "acha o maior valor"],
  ["MÍNIMO · menor registro", "MIN", "MÍNIMO", "acha o menor valor"], ["CONT.NÚM · nº de registros", "COUNT", "CONT.NÚM", "conta só as células com número"]];
function sinal(est, min) { return est < min / 2 ? "CRÍTICO" : est < min ? "REPOR" : "OK"; }
function estoquePara(s, min, g) { return s === "CRÍTICO" ? g.ent(0, min / 2 - 1) : s === "REPOR" ? g.ent(min / 2 + 1, min - 1) : g.ent(min + 1, 2 * min + 10); }
function pedidosNovos(cat, g) { // 5 pedidos que passam pelas 4 faixas de desconto (uma quantidade cai bem no limite)
  var q = g.emb([g.ent(1, 4), g.ent(5, 9), g.ent(10, 19), g.ent(20, 30), g.um([5, 10, 20])]);
  return q.map(function (x) { return [g.um(cat)[0], x]; });
}

function mundo(U) {
  var g = Sorte("FABRICA|" + U), D = { f: [null] };
  var mods = g.emb(MODELOS.slice()), cods = g.emb(serie(80, function (i) { return "PF" + (10 + i); }));
  var CAT = mods.map(function (m, i) { return { cod: cods[i], mod: m[0], cat: m[1], preco: 10 * g.ent(59, 589) }; });
  // 1 · O CADASTRO: CÓDIGO, MODELO, CATEGORIA, PREÇO, CUSTO (valores crus)
  D.f[1] = { lin: CAT.slice(0, 8).map(function (c) { return [c.cod, c.mod, c.cat, c.preco, Math.round(c.preco * g.ent(52, 68) / 100)]; }) };
  // 2 · A LINHA DE MONTAGEM: MODELO, AÇO (kg), HORAS + parâmetros em J
  D.f[2] = { lin: g.emb(MODELOS.slice()).slice(0, 6).map(function (m) { return [m[0], g.ent(95, 240) / 10, g.ent(4, 18) / 2]; }), aco: g.ent(1150, 1890) / 100, hora: g.ent(2800, 5200) / 100 };
  // 3 · O FECHAMENTO DO TURNO: DATA (crua), TURNO, MODELO, QTD
  D.f[3] = { ins: 0, lin: serie(15, function (i) { return [serial(2026, 12, 7) + Math.floor(i / 3), "ABC".charAt(i % 3), g.um(mods)[0], g.ent(8, 40)]; }) };
  // 4 · O SINAL DO PÁTIO: MODELO, ESTOQUE, MÍNIMO (de dia não há CRÍTICO: o SE incompleto passa e a noite derruba)
  var s4 = g.emb(["REPOR", "REPOR", "REPOR", "OK", "OK", "OK", "OK", g.um(["REPOR", "OK"])]);
  D.f[4] = { lin: g.emb(MODELOS.slice()).slice(0, 8).map(function (m, i) { var min = 2 * g.ent(6, 20); return [m[0], estoquePara(s4[i], min, g), min]; }) };
  // 5 · AS LOJAS: DATA, LOJA, MODELO, QTD (cada loja vende pelo menos 3 vezes) + a ordem das lojas em G
  var l5 = g.emb(LOJAS.concat(LOJAS, LOJAS, LOJAS));
  D.f[5] = { ins: 0, lin: serie(16, function (i) { return [serial(2026, 12, 7) + Math.floor(i / 4), l5[i], g.um(mods)[0], g.ent(1, 12)]; }), lojas: g.emb(LOJAS.slice()) };
  // 6 · O BALCÃO DE PEDIDOS: catálogo de 8 (CÓDIGO, MODELO, PREÇO) e 5 pedidos (CÓDIGO, QTD)
  var cat6 = g.emb(CAT.slice(2, 12)).slice(0, 8).map(function (c) { return [c.cod, c.mod, c.preco]; });
  D.f[6] = { cat: cat6, ped: pedidosNovos(cat6, g) };
  // 7 · O RELATÓRIO DA DIRETORIA: MODELO, VENDIDAS
  D.f[7] = { lin: g.emb(mods.slice()).slice(0, 6).map(function (m) { return [m[0], g.ent(12, 90)]; }) };
  layout(D);
  return D;
}

// geometria: r = faixa, r+1 regra, r+2 o que construir, r+3 cabeçalho, dados de r+4 em diante
function cabL(F) { return F.r + 3; }
function linha(F, i) { return F.r + 4 + i; }
function fimDe(k, F) {
  var n = (F.lin || []).length;
  return k === 3 || k === 5 ? Math.max(F.r + 3 + n, F.r + 8) : k === 6 ? F.r + 18 : k === 7 ? F.r + 22 : F.r + 3 + n;
}
function layout(D) { var r = TOPO; for (var k = 1; k <= 7; k++) { D.f[k].r = r; r = fimDe(k, D.f[k]) + VAO; } D.fim = r; }
// linhas inteiras inseridas na fase k empurram os blocos de baixo
function empurra(D, k, n) { for (var j = k + 1; j <= 7; j++) D.f[j].r += n; D.fim += n; }

// o que o PALCO escreve (dados e rótulos), fase por fase: [[endereço, matriz]]
function escritas(D, k) {
  var F = D.f[k], h = cabL(F), n = (F.lin || []).length, w = [];
  function bl(c1, c2, y1, m) { w.push([c1 + y1 + ":" + c2 + (y1 + m.length - 1), m]); }
  if (k === 1) { bl("B", "F", h, [["CÓDIGO", "MODELO", "CATEGORIA", "PREÇO", "CUSTO"]].concat(F.lin)); }
  if (k === 2) { bl("B", "G", h, [["MODELO", "AÇO (kg)", "HORAS", "CUSTO AÇO", "MÃO DE OBRA", "CUSTO TOTAL"]]); bl("B", "D", h + 1, F.lin);
    bl("I", "J", h, [["PREÇO DO AÇO (R$/kg)", F.aco], ["VALOR DA HORA (R$)", F.hora]]); }
  if (k === 3) { bl("B", "E", h, [["DATA", "TURNO", "MODELO", "QTD"]].concat(F.lin)); bl("G", "H", h, [["RESUMO DO TURNO", "VALOR"]]); bl("G", "G", h + 1, RESUMO.map(function (x) { return [x[0]]; })); }
  if (k === 4) { bl("B", "E", h, [["MODELO", "ESTOQUE", "MÍNIMO", "SINAL"]]); bl("B", "D", h + 1, F.lin); }
  if (k === 5) { bl("B", "E", h, [["DATA", "LOJA", "MODELO", "QTD"]].concat(F.lin)); bl("G", "H", h, [["LOJA", "VENDIDAS"]]); bl("G", "G", h + 1, F.lojas.map(function (x) { return [x]; }).concat([["TOTAL"]])); }
  if (k === 6) { bl("B", "F", h, [["CÓDIGO", "QTD", "PREÇO", "DESCONTO", "TOTAL"]]); bl("B", "C", h + 1, F.ped);
    bl("J", "L", h, [["CÓDIGO", "MODELO", "PREÇO"]].concat(F.cat)); bl("J", "K", F.r + 14, [["A PARTIR DE (un.)", "DESCONTO"]].concat(FAIXAS)); }
  if (k === 7) { bl("B", "C", h, [["MODELO", "VENDIDAS"]].concat(F.lin)); }
  return w;
}

// ---------------------------------------------------------------- o que tem que dar (recalculado no JS)
function faixaDe(q) { var d = 0; FAIXAS.forEach(function (f) { if (q >= f[0]) d = f[1]; }); return d; }
function precoDe(cat, cod) { for (var i = 0; i < cat.length; i++) if (cat[i][0] === cod) return cat[i][2]; return null; }
function esperado(k, D) {
  var F = D.f[k];
  if (k === 1) return { preco: F.lin.map(function (l) { return l[3]; }), custo: F.lin.map(function (l) { return l[4]; }) };
  if (k === 2) return { e: F.lin.map(function (l) { return l[1] * F.aco; }), f: F.lin.map(function (l) { return l[2] * F.hora; }), g: F.lin.map(function (l) { return l[1] * F.aco + l[2] * F.hora; }) };
  if (k === 3) { var q = F.lin.map(function (l) { return l[3]; }); return { res: [soma(q), soma(q) / q.length, Math.max.apply(null, q), Math.min.apply(null, q), q.length] }; }
  if (k === 4) return { sinal: F.lin.map(function (l) { return sinal(l[1], l[2]); }) };
  if (k === 5) { var v = F.lojas.map(function (lj) { return soma(F.lin.filter(function (l) { return l[1] === lj; }).map(function (l) { return l[3]; })); }); return { loja: v, total: soma(v) }; }
  if (k === 6) return { preco: F.ped.map(function (p) { return precoDe(F.cat, p[0]); }), desc: F.ped.map(function (p) { return faixaDe(p[1]); }),
    total: F.ped.map(function (p) { return p[1] * precoDe(F.cat, p[0]) * (1 - faixaDe(p[1])); }) };
  if (k === 7) return { vend: F.lin.map(function (l) { return l[1]; }) };
}

// ---------------------------------------------------------------- O TURNO DA NOITE (puro): muda D e devolve o que escrever na aba
// ops: { ins: linha, n } insere n linhas inteiras antes da linha; { a, v } escreve valores. As linhas já valem depois das inserções anteriores.
function noite(k, D, g) {
  var F = D.f[k], h = cabL(F), ops = [], txt = "";
  function esc2(a, v) { ops.push({ a: a, v: v }); }
  if (k === 1) {
    var ix = g.emb(serie(F.lin.length, function (i) { return i; })).slice(0, 3);
    ix.forEach(function (i) { var l = F.lin[i], d = 10 * g.um([-25, -15, -8, 8, 15, 25]); l[3] = Math.max(300, l[3] + d); l[4] = Math.round(l[3] * g.ent(52, 68) / 100); });
    esc2("E" + (h + 1) + ":F" + (h + F.lin.length), F.lin.map(function (l) { return [l[3], l[4]]; }));
    txt = "🌙 Turno da Noite: o Fornecedor mandou a tabela nova e o PALCO regravou PREÇO e CUSTO como números. " + F.lin[ix[0]][1] + " agora custa " + F.lin[ix[0]][3] + ".";
  }
  if (k === 2) {
    var aco = F.aco, hora = F.hora;
    while (F.aco === aco) F.aco = g.ent(1150, 1890) / 100;
    while (F.hora === hora) F.hora = g.ent(2800, 5200) / 100;
    g.emb(serie(F.lin.length, function (i) { return i; })).slice(0, 2).forEach(function (i) { F.lin[i][1] = g.ent(95, 240) / 10; F.lin[i][2] = g.ent(4, 18) / 2; });
    esc2("C" + (h + 1) + ":D" + (h + F.lin.length), F.lin.map(function (l) { return [l[1], l[2]]; }));
    esc2("J" + h + ":J" + (h + 1), [[F.aco], [F.hora]]);
    txt = "🌙 Turno da Noite: o aço foi para R$ " + F.aco.toFixed(2).replace(".", ",") + "/kg, a hora para R$ " + F.hora.toFixed(2).replace(".", ",") + " e dois modelos mudaram de projeto.";
  }
  if (k === 3 || k === 5) {
    var q0 = F.lin.map(function (l) { return l[3]; }), mx = Math.max.apply(null, q0), mn = Math.min.apply(null, q0), extra = "";
    if (F.ins < 2) { // 2 registros atrasados entram no MEIO do livro (abaixo do resumo de G:H)
      var i = g.ent(6, F.lin.length - 2), ant = F.lin[i - 1], nov = [];
      for (var t = 0; t < 2; t++) nov.push(k === 3 ? [ant[0], "ABC".charAt(g.ent(0, 2)), F.lin[g.ent(0, F.lin.length - 1)][2], t ? g.ent(8, 40) : mx + g.ent(3, 9)]
        : [ant[0], g.um(LOJAS), F.lin[g.ent(0, F.lin.length - 1)][2], g.ent(3, 12)]);
      F.lin.splice(i, 0, nov[0], nov[1]); F.ins++;
      ops.push({ ins: linha(F, i), n: 2 }); empurra(D, k, 2);
      esc2("B" + linha(F, i) + ":E" + linha(F, i + 1), nov);
      extra = "entraram 2 registros atrasados no meio do livro (linhas " + linha(F, i) + " e " + linha(F, i + 1) + ")";
    }
    if (k === 3) { // uma correção no registro (para baixo: muda o mínimo) e, sem inserção, também uma para cima
      var j = g.ent(0, F.lin.length - 1), v0 = F.lin[j][3]; F.lin[j][3] = Math.max(1, mn - g.ent(1, 3)); if (F.lin[j][3] === v0) F.lin[j][3] = v0 + g.ent(2, 6);
      esc2("E" + linha(F, j), [[F.lin[j][3]]]);
      if (!extra) { var j2 = (j + 1 + g.ent(0, F.lin.length - 2)) % F.lin.length; F.lin[j2][3] = mx + g.ent(2, 7); esc2("E" + linha(F, j2), [[F.lin[j2][3]]]); extra = "o turno conferiu o livro de novo"; }
      txt = "🌙 Turno da Noite: " + extra + " e o registro da linha " + linha(F, j) + " foi corrigido para " + F.lin[j][3] + ".";
    } else {
      var o = F.lojas.join("|"); while (F.lojas.join("|") === o) g.emb(F.lojas);
      esc2("G" + (h + 1) + ":G" + (h + 4), F.lojas.map(function (x) { return [x]; }));
      if (!extra) { var j3 = g.ent(0, F.lin.length - 1); F.lin[j3][3] += g.ent(2, 6); esc2("E" + linha(F, j3), [[F.lin[j3][3]]]); extra = "uma venda foi corrigida"; }
      txt = "🌙 Turno da Noite: " + extra + ", e a Diretora trocou a ordem das lojas na coluna G para a reunião.";
    }
  }
  if (k === 4) {
    var s0 = esperado(4, D).sinal.join("|"), s;
    do { s = g.emb(["CRÍTICO", "CRÍTICO", "CRÍTICO", "REPOR", "REPOR", "OK", "OK", g.um(["CRÍTICO", "REPOR", "OK"])]); } while (s.join("|") === s0);
    F.lin.forEach(function (l, i) { l[1] = estoquePara(s[i], l[2], g); });
    esc2("C" + (h + 1) + ":C" + (h + F.lin.length), F.lin.map(function (l) { return [l[1]]; }));
    txt = "🌙 Turno da Noite: caminhões saíram e chegaram. O estoque do pátio inteiro mudou, e alguns modelos ficaram bem abaixo do mínimo.";
  }
  if (k === 6) {
    var o6 = F.cat.map(function (c) { return c[0]; }).join("|"); while (F.cat.map(function (c) { return c[0]; }).join("|") === o6) g.emb(F.cat);
    g.emb(serie(F.cat.length, function (i) { return i; })).slice(0, 3).forEach(function (i) { var p = F.cat[i][2]; while (F.cat[i][2] === p) F.cat[i][2] = Math.max(300, p + 10 * g.um([-30, -20, -10, 10, 20, 30])); });
    var p0 = F.ped.map(function (p) { return p.join(","); }).join("|"); do { F.ped = pedidosNovos(F.cat, g); } while (F.ped.map(function (p) { return p.join(","); }).join("|") === p0);
    esc2("J" + (h + 1) + ":L" + (h + F.cat.length), F.cat);
    esc2("B" + (h + 1) + ":C" + (h + F.ped.length), F.ped);
    txt = "🌙 Turno da Noite: o Fornecedor embaralhou o catálogo e mudou 3 preços. De manhã chegaram 5 pedidos novos no balcão.";
  }
  if (k === 7) {
    g.emb(serie(F.lin.length, function (i) { return i; })).slice(0, g.ent(3, 4)).forEach(function (i) { F.lin[i][1] = Math.max(1, F.lin[i][1] + g.um([-1, 1]) * g.ent(4, 15)); });
    esc2("C" + (h + 1) + ":C" + (h + F.lin.length), F.lin.map(function (l) { return [l[1]]; }));
    txt = "🌙 Turno da Noite: fecharam as vendas de sexta. A Diretora vai abrir o relatório de manhã: o gráfico tem que mostrar os números novos.";
  }
  return { ops: ops, txt: txt };
}

// ---------------------------------------------------------------- O JUIZ (puro): dados + leitura → ficha [{ id, t, crit, ok, why }]
// L = { r0, v, f, nf, t } (matrizes da faixa A{r0}:M{...}) + extras: bord, negrito, fundo (dia 1) · cf (dia 4) · dv (dia 6) · graf, pag, area, hf (dia 7)
// O "why" é uma pergunta do Supervisor da linha: ele aponta onde olhar, não dá a resposta.
var FICHA = [null,
  [["moeda", "PREÇO e CUSTO são números com formato de moeda (R$)", 1], ["negrito", "Cabeçalho em negrito", 1], ["bordas", "Bordas em toda a tabela (contorno e linhas de dentro)", 1],
    ["fundo", "Cabeçalho com preenchimento", 0], ["cerca", "Nenhuma coluna com ####", 0]],
  [["E", "CUSTO AÇO = AÇO × preço do aço, por fórmula", 1], ["F", "MÃO DE OBRA = HORAS × valor da hora, por fórmula", 1], ["G", "CUSTO TOTAL por fórmula", 1],
    ["cifrao", "$ só no parâmetro da coluna J", 0], ["moeda", "CUSTO AÇO, MÃO DE OBRA e CUSTO TOTAL em moeda", 0]],
  [["SUM", "SOMA com a função certa e o valor certo", 1], ["AVERAGE", "MÉDIA com a função certa e o valor certo", 1], ["MAX", "MÁXIMO com a função certa e o valor certo", 1],
    ["MIN", "MÍNIMO com a função certa e o valor certo", 1], ["COUNT", "CONT.NÚM com a função certa e o valor certo", 1], ["casa", "Média com 1 casa decimal", 0], ["data", "DATA com formato de data", 0]],
  [["se", "SINAL com SE aninhado: CRÍTICO, REPOR e OK certos", 1], ["cor", "Formatação condicional no SINAL", 1], ["cores", "2 regras de cor, com cores diferentes", 0]],
  [["somase", "VENDIDAS de cada loja com SOMASE certo", 1], ["criterio", "Critério da SOMASE na célula da loja (G), sem nome digitado", 1],
    ["cifrao", "Intervalos da SOMASE travados com $", 0], ["total", "TOTAL das lojas por fórmula", 0]],
  [["preco", "PREÇO buscado no catálogo pelo código exato", 1], ["desc", "DESCONTO buscado na tabela de faixas (busca aproximada)", 1], ["total", "TOTAL = QTD × PREÇO × (1 − DESCONTO), por fórmula", 1],
    ["lista", "Lista suspensa no CÓDIGO com os códigos do catálogo", 1], ["cifrao", "Catálogo travado com $ na busca", 0], ["moeda", "TOTAL em moeda", 0]],
  [["grafico", "Gráfico de colunas com as 6 vendas, ligado à tabela", 1], ["pagina", "Folha em paisagem com 1 página de largura", 1], ["area", "Área de impressão só no relatório (começa no bloco)", 1],
    ["titulo", "Título próprio no gráfico", 0], ["rodape", "Rodapé com o número da página", 0]]];

function cel(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a).trim()); return [+m[2], colNum(m[1])]; }
function cx(L, a) {
  var p = cel(a), i = p[0] - L.r0, j = p[1], ok = !!(L.v && L.v[i]);
  return { v: ok ? L.v[i][j] : "", f: ok ? String(L.f[i][j] == null ? "" : L.f[i][j]) : "", nf: ok ? String(L.nf[i][j] == null ? "" : L.nf[i][j]) : "", t: ok ? sp(L.t[i][j]) : "" };
}
function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]] || [false, ""]; return { id: x[0], t: x[1], crit: !!x[2], ok: !!r[0], why: r[0] ? "" : r[1] || "" }; }); }
// confere uma coluna de fórmulas: [ok, por quê]
function coluna(L, c, ys, esp, o) {
  o = o || {};
  for (var i = 0; i < ys.length; i++) {
    var x = cx(L, c + ys[i]), a = c + ys[i];
    if (!eF(x.f)) return [false, x.f === "" ? (o.vazio || "A célula " + a + " está vazia. O que ela deveria calcular?") : "Em " + a + " há um valor digitado. Quando o Turno da Noite mudar os dados, quem refaz essa conta?"];
    if (o.fn && !algumaFn(x.f, o.fn)) return [false, o.porFn ? o.porFn(i, a) : "Que função do Excel faz o trabalho de " + a + "?"];
    var e = esp[i], bate = typeof e === "number" ? eqN(x.v, e) : semAcento(x.v) === semAcento(e);
    if (!bate) return [false, o.porValor ? o.porValor(i, a, x) : i > 0 && o.desceu !== false ? "A primeira linha bate e " + a + " não. Leia a fórmula de " + a + ": os endereços desceram para onde deviam?" : "O resultado de " + a + " não bate com a conta do dia. Quais células entram nessa conta?"];
  }
  return [true, ""];
}
function refs(f) { return (norm(f).replace(/"[^"]*"/g, "").match(/\$?[A-Z]{1,3}\$?\d+/g) || []); }
function soParamJ(f) { var r = refs(f), temJ = false; for (var i = 0; i < r.length; i++) { var m = /^(\$?)([A-Z]+)(\$?)(\d+)$/.exec(r[i]); if (m[2] === "J") { if (!m[3]) return false; temJ = true; } else if (m[1] || m[3]) return false; } return temJ; }
function familia(tipo) { tipo = String(tipo || ""); return /^XY/i.test(tipo) ? "dispersão" : /^Bar/i.test(tipo) ? "barras" : /^Column/i.test(tipo) ? "colunas" : /^Line/i.test(tipo) ? "linhas" : /^(Pie|Doughnut)/i.test(tipo) ? "pizza" : "outro tipo"; }
function parteArea(a) { // "B20:C40" ou "20:40" → { l1, l2, c1, c2 }
  var p = String(a || "").split(",")[0], m = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(p);
  if (m) return { l1: +m[2], l2: +m[4], c1: colNum(m[1]), c2: colNum(m[3]) };
  m = /^(\d+):(\d+)$/.exec(p); if (m) return { l1: +m[1], l2: +m[2], c1: 0, c2: 16383 };
  m = /^([A-Z]+)(\d+)$/.exec(p); if (m) return { l1: +m[2], l2: +m[2], c1: colNum(m[1]), c2: colNum(m[1]) };
  return null;
}

function julga(k, D, L) {
  var F = D.f[k], h = cabL(F), E = esperado(k, D), res = {};
  var ys = serie((F.lin || F.ped).length, function (i) { return h + 1 + i; });
  if (k === 1) {
    var pr = null;
    ys.forEach(function (y, i) { ["E", "F"].forEach(function (c, j) { if (pr) return; var x = cx(L, c + y), e = j ? E.custo[i] : E.preco[i];
      if (typeof x.v !== "number") pr = "A célula " + c + y + " guarda um número ou um texto? Olhe a barra de fórmulas: como o Excel mostraria R$ sem você digitar R$?";
      else if (!eqN(x.v, e)) pr = "O número de " + c + y + " não é o que o Fornecedor mandou. Alguém digitou por cima do cadastro?";
      else if (!moeda(x)) pr = "O número de " + c + y + " está certo, mas o cliente vê R$? Onde fica o formato de número na Página Inicial?"; }); });
    res.moeda = [!pr, pr];
    res.negrito = [L.negrito === true, "Olhando a tabela de longe, dá para saber onde termina o título das colunas e começa o dado?"];
    var B = L.bord || {}, tem = function (b) { return !!B[b] && B[b] !== "None"; };
    var cont = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].every(tem), dentro = ["InsideHorizontal", "InsideVertical"].every(tem);
    res.bordas = [cont && dentro, "Se você imprimir esta tabela, o olho consegue seguir uma linha até o fim? O que falta: o contorno, as linhas de dentro ou as duas?"];
    res.fundo = [!!L.fundo && String(L.fundo).toUpperCase() !== "#FFFFFF", "O cabeçalho se destaca do resto só pelo negrito?"];
    var cerca = false; ys.concat([h]).forEach(function (y) { "BCDEF".split("").forEach(function (c) { if (riscado(cx(L, c + y))) cerca = true; }); });
    res.cerca = [!cerca, "Aparece #### em alguma coluna? O número sumiu ou só não coube?"];
  }
  if (k === 2) {
    var pa = "J" + h, ph = "J" + (h + 1);
    res.E = coluna(L, "E", ys, E.e, { vazio: "CUSTO AÇO está vazio. Quanto de aço vai na bicicleta e quanto custa cada kg? Onde está o preço do kg?",
      porValor: function (i, a) { return i ? "A primeira linha bate e " + a + " não. Arraste e leia a fórmula de " + a + ": o endereço do preço do aço (" + pa + ") foi junto?" : "O valor de " + a + " não é aço × preço do kg. Qual célula guarda o preço do kg?"; } });
    res.F = coluna(L, "F", ys, E.f, { vazio: "MÃO DE OBRA está vazia. Quantas horas a bicicleta leva e quanto vale cada hora?",
      porValor: function (i, a) { return i ? "A primeira linha bate e " + a + " não. Para onde foi o endereço do valor da hora (" + ph + ") quando você arrastou?" : "O valor de " + a + " não é horas × valor da hora. Qual célula guarda o valor da hora?"; } });
    res.G = coluna(L, "G", ys, E.g, { vazio: "CUSTO TOTAL está vazio. O custo da bicicleta junta quais custos?", porValor: function (i, a) { return "CUSTO TOTAL de " + a + " não bate. Quais duas colunas formam o custo da bicicleta?"; } });
    var fs = ys.map(function (y) { return [cx(L, "E" + y).f, cx(L, "F" + y).f]; });
    res.cifrao = [fs.every(function (p) { return soParamJ(p[0]) && soParamJ(p[1]); }), "Quais endereços precisam ficar parados quando a fórmula desce, e quais precisam andar? Onde está o $ nas suas fórmulas?"];
    res.moeda = [ys.every(function (y) { return "EFG".split("").every(function (c) { return moeda(cx(L, c + y)); }); }), "O Supervisor lê esses números como dinheiro?"];
  }
  if (k === 3) {
    var ult = "E" + linha(F, F.lin.length - 1);
    RESUMO.forEach(function (x, i) {
      var a = "H" + (h + 1 + i), c = cx(L, a), e = E.res[i];
      res[x[1]] = !eF(c.f) ? [false, c.f === "" ? a + " está vazia. Qual função do Excel " + x[3] + "?" : "Em " + a + " há um número digitado. Depois do Turno da Noite ele continua verdadeiro?"]
        : !temFn(c.f, x[1]) ? [false, "Que função do Excel " + x[3] + "? É ela que está em " + a + "?"]
        : !eqN(c.v, e) ? [false, "A função de " + a + " é a certa, mas o valor não bate. O intervalo vai do primeiro registro até o último (" + ult + ")? As linhas novas entraram?"] : [true, ""];
    });
    var tm = cx(L, "H" + (h + 2)).t;
    res.casa = [/[.,]\d$/.test(tm) && !/[.,]\d\d$/.test(tm), "Quantas casas depois da vírgula a média está mostrando?"];
    res.data = [ys.every(function (y) { var x = cx(L, "B" + y); return /\d{1,2}[\/.-]\d{1,2}/.test(x.t); }), "A coluna DATA mostra datas ou números como 46363? O que muda é o valor ou o formato?"];
  }
  if (k === 4) {
    res.se = coluna(L, "E", ys, E.sinal, { fn: ["IF", "IFS"], vazio: "SINAL está vazio. Que decisão o pátio precisa tomar para cada modelo?",
      porFn: function () { return "O sinal é uma decisão entre respostas. Qual função do Excel decide?"; },
      porValor: function (i, a) { var l = F.lin[i], e = E.sinal[i];
        return e === "CRÍTICO" ? "O " + l[0] + " tem " + l[1] + " no estoque e o mínimo é " + l[2] + ". Ele está abaixo da METADE do mínimo? Quantas perguntas o seu SE faz antes de responder?"
          : e === "REPOR" ? "O " + l[0] + " tem " + l[1] + " no estoque e o mínimo é " + l[2] + ". Abaixo do mínimo, mas acima da metade: que sinal o pátio espera? Em que ordem o seu SE testa?"
          : "O " + l[0] + " tem " + l[1] + " no estoque e o mínimo é " + l[2] + ". Ele está abaixo de alguma linha de alerta? O que o seu SE responde quando nenhum teste é verdadeiro?"; } });
    var cf = L.cf || [];
    res.cor = [cf.length >= 1, "O Supervisor olha o pátio de longe: a cor muda quando o sinal muda? Onde mora a Formatação Condicional?"];
    var cores = cf.map(function (x) { return x.cor ? String(x.cor).toUpperCase() : null; }), conhecidas = cores.filter(Boolean);
    res.cores = [cf.length >= 2 && !(conhecidas.length === cores.length && conhecidas.every(function (c) { return c === conhecidas[0]; })), "CRÍTICO e REPOR aparecem com a mesma cor? Quantas regras o pátio precisa?"];
  }
  if (k === 5) {
    var yl = [h + 1, h + 2, h + 3, h + 4];
    res.somase = coluna(L, "H", yl, E.loja, { fn: ["SUMIF", "SUMIFS"], vazio: "VENDIDAS está vazio. Qual função soma só as linhas de uma loja?",
      porFn: function () { return "Somar só as vendas de UMA loja: qual função soma com uma condição?"; },
      porValor: function (i, a) { return i ? "A 1ª loja bate e " + a + " não. Ao arrastar, os intervalos desceram junto? O que segura um intervalo no lugar?" : "O total de " + F.lojas[i] + " não bate. Os intervalos das lojas e das quantidades começam e terminam nas mesmas linhas, do primeiro ao último registro?"; } });
    var crit = yl.every(function (y) { var f = norm(cx(L, "H" + y).f); return eF(f) && f.indexOf('"') < 0 && new RegExp("(^|[^A-Z$])\\$?G\\$?" + y + "(?!\\d)").test(f); });
    res.criterio = [crit, "Se a Diretora trocar as lojas de lugar na coluna G, a sua fórmula percebe? De onde ela tira o nome da loja?"];
    res.cifrao = [yl.every(function (y) { return (norm(cx(L, "H" + y).f).match(/\$[A-Z]+\$\d+:\$[A-Z]+\$\d+/g) || []).length >= 2; }), "Os dois intervalos ficam parados quando a fórmula desce? Onde está o $?"];
    var t5 = cx(L, "H" + (h + 5));
    res.total = [eF(t5.f) && eqN(t5.v, E.total), "Ao lado de TOTAL: quanto as 4 lojas venderam juntas, por fórmula?"];
  }
  if (k === 6) {
    var LOOK = ["VLOOKUP", "XLOOKUP", "INDEX", "LOOKUP", "HLOOKUP"];
    res.preco = coluna(L, "D", ys, E.preco, { fn: LOOK, vazio: "PREÇO está vazio. Onde o balcão encontra o preço de um código?",
      porFn: function () { return "O preço está no catálogo. Qual função procura um código numa tabela e devolve outra coluna?"; },
      porValor: function (i, a) { return "O preço do pedido " + F.ped[i][0] + " não bate com o catálogo. A busca pede o código EXATO ou aceita o mais parecido? O que diz o último argumento?"; } });
    res.desc = coluna(L, "E", ys, E.desc, { fn: LOOK, vazio: "DESCONTO está vazio. Quem diz o desconto de cada quantidade?",
      porFn: function () { return "Se amanhã a tabela de faixas ganhar uma linha, a sua fórmula acompanha? Qual função procura a faixa na tabela J:K?"; },
      porValor: function (i, a) { return "O pedido de " + F.ped[i][1] + " unidades caiu na faixa errada. Para achar a FAIXA, a busca é exata ou aproximada? E a tabela de faixas, em que ordem está?"; } });
    res.total = coluna(L, "F", ys, E.total, { vazio: "TOTAL está vazio. Quanto o cliente paga, já com o desconto?", porValor: function (i, a) { return "O TOTAL de " + a + " leva o desconto em conta? Se o desconto é 10%, o cliente paga quanto do preço?"; } });
    var dv = L.dv || {}, fo = String(dv.fonte || "").toUpperCase().replace(/[=$\s]/g, "").replace(/^.*!/, ""), m6 = /^J(\d+):J(\d+)$/.exec(fo), c1 = h + 1, c2 = h + F.cat.length;
    var listaOk = /list/i.test(String(dv.tipo || "")) && !!m6 && +m6[1] <= c1 && +m6[1] >= c1 - 1 && +m6[2] >= c2 && +m6[2] <= c2 + 1;
    res.lista = [listaOk, !/list/i.test(String(dv.tipo || "")) ? "O vendedor pode digitar um código que não existe? Onde o Excel deixa só ESCOLHER de uma lista, em todas as células de CÓDIGO?" : "A lista oferece exatamente os " + F.cat.length + " códigos do catálogo? De onde ela tira a fonte?"];
    res.cifrao = [ys.every(function (y) { return /\$J\$\d+:\$[J-L]\$\d+/.test(norm(cx(L, "D" + y).f)); }), "Se o catálogo fosse arrastado junto com a fórmula, ele ficaria no lugar? Onde está o $?"];
    res.moeda = [ys.every(function (y) { return moeda(cx(L, "F" + y)); }), "O TOTAL aparece como dinheiro?"];
  }
  if (k === 7) {
    var gs = L.graf || [], col = gs.filter(function (x) { return /^Column/i.test(String(x.tipo)); });
    var bate = function (x) { return (x.s || []).some(function (s) { return (s.v || []).length === E.vend.length && s.v.every(function (v, i) { return eqN(Number(v), E.vend[i]); }); }); };
    var gx = col.filter(bate)[0];
    res.grafico = [!!gx, !gs.length ? "A Diretora quer comparar os 6 modelos de relance. Onde está o gráfico? Que tipo põe um modelo ao lado do outro?"
      : !col.length ? "O gráfico da aba é de " + familia(gs[0].tipo) + ". Para COMPARAR quantidades de modelos, que desenho a Diretora entende mais rápido?"
      : "As colunas do gráfico mostram as VENDIDAS de agora? Ele está ligado às células ou a números copiados?"];
    var p = L.pag || {};
    res.pagina = [p.orient === "landscape" && (p.zoom || {}).horizontalFitToPages === 1, "Na prévia (Ctrl+P), a folha está deitada? Quantas folhas de LARGURA o relatório usa?"];
    var A = parteArea(L.area), t0 = h, t1 = h + F.lin.length;
    res.area = [!!A && A.l1 >= F.r && A.l1 <= h && A.l2 >= t1 && A.c1 <= 1 && A.c2 >= 2,
      !A ? "O que vai para a impressora: a aba inteira, com os 7 dias, ou só o relatório? Onde se escolhe o pedaço que sai no papel?"
      : A.l1 < F.r ? "A área de impressão começa antes do bloco do relatório e leva outros dias junto. Onde ela deveria começar?" : "A área de impressão pega a tabela inteira do relatório, de " + "B" + t0 + " até C" + t1 + "?"];
    var gt = gx || col[0] || gs[0], tt = gt ? semAcento(gt.titulo) : "";
    res.titulo = [!!tt && ["vendidas", "titulo do grafico", "chart title"].indexOf(tt) < 0, "O título do gráfico conta para a Diretora o que ela está vendo?"];
    var hf = L.hf || {};
    res.rodape = [/&P/i.test(String(hf.leftFooter || "") + String(hf.centerFooter || "") + String(hf.rightFooter || "")), "Se as folhas caírem no chão, como a Diretora sabe a ordem?"];
  }
  return ficha(k, res);
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}

// SEGREDO · O SUMÁRIO DA DIRETORIA: L = { links: [7 destinos], anot: [endereços com nota ou comentário] }
function alvoLink(ref) { // "'PEDAL FORTE E13'!$B$40" → { aba, linha }
  var s = String(ref || "").replace(/^#/, ""), i = s.lastIndexOf("!"), aba = i >= 0 ? s.slice(0, i).replace(/^'|'$/g, "") : "", a = (i >= 0 ? s.slice(i + 1) : s).split(":")[0].replace(/\$/g, "");
  var m = /^([A-Z]+)(\d+)$/i.exec(a); return m ? { aba: aba, linha: +m[2] } : null;
}
function julgaSegredo(D, L) {
  var J = [];
  for (var k = 1; k <= 7; k++) {
    var x = alvoLink((L.links || [])[k - 1]), F = D.f[k];
    var ok = !!x && (!x.aba || semAcento(x.aba) === semAcento(ABA)) && x.linha >= F.r && x.linha <= F.r + 3;
    J.push({ id: "link" + k, t: "Item " + k + " do sumário leva ao bloco do dia " + k, crit: true, ok: ok,
      why: ok ? "" : !x ? "Clique no item " + k + " do sumário (B" + (3 + k) + "): ele leva a algum lugar? Que atalho cria um link?" : "O link do item " + k + " leva à linha " + x.linha + ". O bloco do dia " + k + " começa em que linha hoje?" });
  }
  var r7 = D.f[7].r, nota = (L.anot || []).some(function (a) { var z = alvoLink(a); return z && (!z.aba || semAcento(z.aba) === semAcento(ABA)) && z.linha >= r7 && z.linha <= r7 + 2; });
  J.push({ id: "recado", t: "Nota ou comentário para a Diretora na faixa do dia 7", crit: true, ok: nota, why: nota ? "" : "A Diretora vai abrir o relatório do dia 7. Onde fica um recado que não aparece na célula, só quando ela passa o mouse?" });
  return J;
}

// ---------------------------------------------------------------- os dias
var FASES = [null,
  { nome: "O CADASTRO", ic: "🧾", cor: "#1F3A5F", quem: "Diretora", regra: "Deixe o cadastro legível: moeda, cabeçalho e bordas.",
    faz: "Formate a tabela inteira: PREÇO e CUSTO em moeda, cabeçalho em negrito, bordas em tudo. Os números não mudam.",
    brief: "Bem-vindo(a) à Pedal Forte! O cadastro chegou do sistema antigo, cru: ninguém sabe o que é preço e o que é código. Seu primeiro dia é deixar essa tabela legível.",
    ex: ["A tabela de peças da oficina, com PREÇO cru (1290).", "Selecione a coluna PREÇO › Página Inicial › Formato de Número › Moeda (ou Ctrl+Shift+4). Cabeçalho › Ctrl+N. Tabela › Bordas › Todas as Bordas.", "Apareceu ####? O número está lá: a coluna é que ficou estreita. Duplo clique na divisa da coluna."],
    trab: "No trabalho: todo relatório que sai de um sistema chega cru. Formatar é o que faz alguém conseguir ler e decidir." },
  { nome: "A LINHA DE MONTAGEM", ic: "🔩", cor: "#0B6E6E", quem: "Supervisor da linha", regra: "Custo = quantidade × parâmetro travado com $.",
    faz: "Na moldura dourada: CUSTO AÇO, MÃO DE OBRA e CUSTO TOTAL por fórmula, usando o preço do aço e o valor da hora da coluna J.",
    brief: "Cada bicicleta gasta aço e horas de montagem. O preço do aço e o valor da hora mudam toda semana: escreva a conta uma vez, arraste, e trave só o parâmetro.",
    ex: ["Pintura: litros de tinta em C, preço do litro em K2.", "=C30*$K$2 e Ctrl+D. Na linha de baixo vira =C31*$K$2: a quantidade andou, o preço ficou.", "Sem o $, a de baixo vira =C31*K3, e K3 está vazia: custo zero."],
    trab: "No trabalho: toda planilha de custo tem parâmetros (preço, taxa, câmbio). O parâmetro muda, a conta não." },
  { nome: "O FECHAMENTO DO TURNO", ic: "📋", cor: "#A0442F", quem: "Supervisor da linha", regra: "O resumo usa funções sobre o registro inteiro.",
    faz: "Na moldura dourada (H): SOMA, MÉDIA, MÁXIMO, MÍNIMO e CONT.NÚM da coluna QTD, do primeiro ao último registro.",
    brief: "Fim de turno: preciso do resumo da produção. E já aviso: a noite sempre traz registros atrasados, que entram no MEIO do livro.",
    ex: ["O livro de manutenção, com HORAS em D5:D20.", "=SOMA(D5:D20) · =MÉDIA(D5:D20) · =MÁXIMO(D5:D20) · =MÍNIMO(D5:D20) · =CONT.NÚM(D5:D20).", "Linha inserida no meio do intervalo entra sozinha na conta. Número digitado não."],
    trab: "No trabalho: fechamento de caixa, de produção, de ponto. O resumo tem que olhar o registro inteiro, mesmo quando ele cresce." },
  { nome: "O SINAL DO PÁTIO", ic: "🚦", cor: "#5B2C83", quem: "Supervisor da linha", regra: "CRÍTICO abaixo da metade do mínimo, REPOR abaixo do mínimo, senão OK, e a cor acompanha.",
    faz: "Na moldura dourada (SINAL): um SE aninhado com as 3 respostas e a formatação condicional que pinta o sinal.",
    brief: "O pátio de estoque precisa de semáforo. Eu olho de longe: se a cor não mudar junto com o sinal, não serve.",
    ex: ["O tanque de óleo: NÍVEL em B5, LIMITE em C5.", "=SE(B5<C5/2;\"VAZIO\";SE(B5<C5;\"BAIXO\";\"CHEIO\")): o caso mais grave é testado primeiro.", "Cor: Formatação Condicional › Realçar Regras das Células › É igual a… (uma regra por resposta)."],
    trab: "No trabalho: controle de estoque, de validade, de manutenção. O semáforo avisa antes de faltar." },
  { nome: "AS LOJAS", ic: "🏬", cor: "#7A1F2B", quem: "Diretora", regra: "SOMASE com o critério na célula da loja.",
    faz: "Na moldura dourada (H): quanto cada loja da coluna G vendeu, com SOMASE, e o TOTAL embaixo.",
    brief: "Quanto cada loja vendeu na semana? E aviso desde já: na reunião eu mudo a ordem das lojas.",
    ex: ["Horas por técnico: nomes em C5:C30, horas em D5:D30, a lista de técnicos em F.", "=SOMASE($C$5:$C$30;F5;$D$5:$D$30) e Ctrl+D.", "O critério é F5, a célula do nome: se a lista mudar, a conta muda junto. \"Ana\" digitado não muda."],
    trab: "No trabalho: vendas por vendedor, por loja, por região. O critério mora numa célula." },
  { nome: "O BALCÃO DE PEDIDOS", ic: "🛒", cor: "#4F6228", quem: "Fornecedor", regra: "O pedido busca preço e desconto sozinho a partir do código escolhido na lista.",
    faz: "Na moldura dourada: lista suspensa nos CÓDIGOS, PREÇO buscado no catálogo (J:L), DESCONTO pela tabela de faixas e o TOTAL.",
    brief: "Meu catálogo muda de ordem e de preço sem aviso. O seu balcão tem que achar o preço pelo código e o desconto pela quantidade, sem ninguém digitar preço.",
    ex: ["Peças: código em B5, catálogo em $J$5:$L$12, faixas em $J$16:$K$19.", "=PROCV(B5;$J$5:$L$12;3;FALSO) acha o código EXATO. =PROCV(C5;$J$16:$K$19;2;VERDADEIRO) acha a FAIXA (tabela em ordem crescente).", "Lista: Dados › Validação de Dados › Permitir: Lista › Fonte: os códigos do catálogo."],
    trab: "No trabalho: orçamento e frente de caixa. O código puxa o preço, e ninguém digita preço errado." },
  { nome: "O RELATÓRIO DA DIRETORIA", ic: "📊", cor: "#B5651D", quem: "Diretora", regra: "Gráfico ligado às vendas e a folha pronta para imprimir.",
    faz: "Gráfico de colunas de MODELO e VENDIDAS ao lado da tabela; folha em paisagem com 1 página de largura; área de impressão só no relatório.",
    brief: "Sexta-feira tem reunião da diretoria. Quero o gráfico das vendas e a folha pronta para imprimir, deitada, numa página de largura. E só o relatório no papel.",
    ex: ["Vendas de peças em B5:C11.", "Selecione B5:C11 › Alt+F1. Layout da Página › Orientação › Paisagem · Largura: 1 página. Selecione o relatório (com o gráfico) › Área de Impressão › Definir.", "Ctrl+P confere. Rodapé: Inserir › Cabeçalho e Rodapé › Página 1 de ?"],
    trab: "No trabalho: relatório para a diretoria. O gráfico acompanha os números e a folha sai certa na impressora." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Supervisor: \"Escolha uma célula de PREÇO e olhe a barra de fórmulas: o que está guardado lá? E o que a célula MOSTRA? Qual comando muda só o que é mostrado?\"",
  "Supervisor: \"Copie a sua fórmula uma linha para baixo e leia o endereço do preço do aço. Ele andou? O que diz ao Excel para não andar só aquela parte?\"",
  "Supervisor: \"Se entrarem duas linhas no MEIO do registro, o intervalo da sua fórmula estica junto? E se o resultado tivesse sido digitado?\"",
  "Supervisor: \"Quantas respostas existem no pátio? Um SE sozinho dá duas. Qual é a mais grave, e por que ela tem que ser testada primeiro?\"",
  "Diretora: \"Se eu trocar Centro por Loja Online na coluna G, a sua fórmula percebe? De onde ela tira o nome da loja?\"",
  "Fornecedor: \"Se eu embaralhar o catálogo, o seu PREÇO acha o código exato ou o mais parecido? E 7 unidades caem em qual faixa da tabela?\"",
  "Diretora: \"Quando as vendas mudarem, o gráfico muda junto? E o que sai no papel: a aba inteira ou só o relatório?\""];

if (PALCO.teste) PALCO.teste.fabrica = { mundo: mundo, noite: noite, julga: julga, julgaSegredo: julgaSegredo, resumo: resumo, esperado: esperado, escritas: escritas, layout: layout,
  fimDe: fimDe, cabL: cabL, linha: linha, Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABA: ABA, VALOR: VALOR, TOTAL: TOTAL, sinal: sinal, faixaDe: faixaDe, alvoLink: alvoLink, parteArea: parteArea };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  var a = au(); if (!SOM || !a) return;
  try { var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (atraso || 0); o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(vol || 0.05, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05); } catch (e) {}
}
function motor() { tom(70, 0.9, 0.035, "sawtooth", 0, 110); tom(140, 0.6, 0.02, "square", 0.2, 120); }
function buzina() { tom(180, 0.45, 0.05, "square"); tom(150, 0.5, 0.05, "square", 0.45); }
function noiteSom() { [660, 550, 440, 330].forEach(function (f, i) { tom(f, 0.4, 0.03, "sine", i * 0.18); }); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
function campainha() { tom(1318, 0.15, 0.04, "triangle"); tom(1318, 0.15, 0.04, "triangle", 0.18); }
var CSS = ".pf-fab{position:relative;background:linear-gradient(#E8EEF3,#D5DEE6);border:2px solid #34495E;border-radius:12px;padding:10px 8px 26px;margin:6px 0;overflow:hidden;transition:background .8s}" +
  ".pf-fab.noite{background:linear-gradient(#0B1320,#1B2838)}.pf-fab .lua{position:absolute;top:4px;right:8px;font-size:18px;opacity:0;transition:opacity .8s}.pf-fab.noite .lua{opacity:1}" +
  ".pf-ests{display:flex;justify-content:space-between;position:relative;z-index:1}.pf-est{width:13%;text-align:center;border-radius:8px;padding:4px 0;background:#FDFEFE;border:2px solid #AAB7B8;font-size:18px;line-height:1.1;transition:all .4s}" +
  ".pf-est small{display:block;font-size:9px;color:#566573;font-weight:700}.pf-est.ok{background:#D5F5E3;border-color:#1E8449}.pf-est.pul{background:#EAECEE;opacity:.6}.pf-est.atual{border-color:#D9A441;box-shadow:0 0 0 2px #D9A441}.pf-est.erro{background:#FADBD8;border-color:#C0392B;animation:pfTreme .4s 2}" +
  ".pf-esteira{position:absolute;left:8px;right:8px;bottom:8px;height:8px;border-radius:4px;background:repeating-linear-gradient(90deg,#566573 0 10px,#2C3E50 10px 20px)}.pf-fab.roda .pf-esteira{animation:pfEst .5s linear infinite}" +
  ".pf-bike{position:absolute;bottom:12px;font-size:22px;transform:translateX(-50%) scaleX(-1);transition:left 1.2s ease-in-out;z-index:2}.pf-bike.trava{animation:pfTreme .3s 3}" +
  "@keyframes pfEst{to{background-position:20px 0}}@keyframes pfTreme{25%{transform:translateX(-46%) scaleX(-1)}75%{transform:translateX(-54%) scaleX(-1)}}" +
  ".pf-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.pf-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".pf-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.pf-ficha i{font-style:normal;width:16px}.pf-ficha span{flex:1}.pf-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.pf-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".pf-balao{background:#EAF2F8;color:#1B2631;border-left:5px solid #1F618D;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.pf-balao.pr{background:#FDEDEC;border-color:#922B21}.pf-balao.ok{background:#E9F7EF;border-color:#1E8449}.pf-balao.nt{background:#1B2838;color:#D6EAF8;border-color:#5DADE2}" +
  ".pf-pauta{background:#FEF9E7;border-left:5px solid #B7950B;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.pf-pauta b{display:block;font-size:11px;color:#7D6608;letter-spacing:.5px}.pf-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".pf-ex{background:#1B2631;color:#F9E79F;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".pf-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.pf-ctl button{padding:6px 8px;font-size:12px}.pf-ctl button.roda{background:#1E8449;color:#fff;font-weight:800}.pf-ctl button[disabled]{opacity:.45}" +
  ".pf-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("fabrica13css")) { var s = document.createElement("style"); s.id = "fabrica13css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

return function fabrica(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_fabrica13_" + U, IMP = PALCO.e13imp;
  var st = { inicio: 0, fase: {}, bonus: null, montada: false, som: true, D: null, noites: 0 };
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

  // ============================================================ EXCEL: montar a aba
  async function existe() { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); return !w.isNullObject; }); }
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; }); }
  function cabec(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#2C3E50"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  function grade(ws, a) { var g = ws.getRange(a); ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; }); }
  function nfs(ws, a, f) { var p = a.split(":"), n = cel(p[1] || p[0])[0] - cel(p[0])[0] + 1, m = cel(p[1] || p[0])[1] - cel(p[0])[1] + 1; ws.getRange(a).numberFormat = serie(n, function () { return serie(m, function () { return f; }); }); }
  async function monta() {
    await PALCO.aba(ABA);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      function g(a) { return ws.getRange(a); }
      ws.showGridlines = false; try { ws.tabColor = "#1E8449"; } catch (e) {}
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 96; g("C:H").format.columnWidth = 66; g("G:G").format.columnWidth = 150; g("I:I").format.columnWidth = 130; g("J:L").format.columnWidth = 80;
      g("A1:M2").format.fill.color = "#17202A"; g("B1").values = [["🚲 PEDAL FORTE · CONTROLE DE PRODUÇÃO E VENDAS"]]; g("B1").format.font.size = 16; g("B1").format.font.bold = true; g("B1").format.font.color = "#F7DC6F"; g("1:1").format.rowHeight = 28;
      g("B2").values = [["👤 " + U + " · analista contratado(a). Construa nas molduras douradas e aperte ▶ RODAR O DIA no PALCO. O Turno da Noite confere tudo de novo."]]; g("B2").format.font.color = "#D5D8DC"; g("B2").format.font.italic = true;
      g("B3").values = [["📑 SUMÁRIO"]]; g("B3").format.font.bold = true; g("B3").format.font.color = "#1E8449";
      g("B4:B10").values = serie(7, function (i) { return [(i + 1) + " · " + FASES[i + 1].nome]; }); g("B4:B10").format.font.color = "#2C3E50";
      for (var k = 1; k <= 7; k++) {
        var F = D.f[k], r = F.r, h = r + 3, n = (F.lin || []).length, Fz = FASES[k];
        var fx = g("B" + r + ":L" + r); fx.format.fill.color = Fz.cor; fx.format.font.color = "#FFFFFF"; fx.format.font.bold = true; g(r + ":" + r).format.rowHeight = 22;
        g("B" + r).values = [[Fz.ic + " DIA " + k + " · " + Fz.nome]];
        g("B" + (r + 1)).values = [["Regra: " + Fz.regra]]; g("B" + (r + 1)).format.font.italic = true; g("B" + (r + 1)).format.font.color = "#566573";
        g("B" + (r + 2)).values = [["🔨 " + Fz.faz]]; g("B" + (r + 2)).format.font.bold = true; g("B" + (r + 2)).format.font.color = "#B5651D";
        escritas(D, k).forEach(function (w) { g(w[0]).values = w[1]; });
        if (k === 2) { cabec(ws, "B" + h + ":G" + h); grade(ws, "B" + h + ":G" + (h + n)); nfs(ws, "C" + (h + 1) + ":C" + (h + n), "0.0"); nfs(ws, "D" + (h + 1) + ":D" + (h + n), "0.0");
          cabec(ws, "I" + h + ":I" + (h + 1)); nfs(ws, "J" + h + ":J" + (h + 1), "\"R$\" #,##0.00"); g("J" + h + ":J" + (h + 1)).format.font.bold = true; moldura(ws, "E" + (h + 1) + ":G" + (h + n)); }
        if (k === 3) { cabec(ws, "B" + h + ":E" + h); grade(ws, "B" + h + ":E" + (h + n)); cabec(ws, "G" + h + ":H" + h); grade(ws, "G" + h + ":H" + (h + 5)); moldura(ws, "H" + (h + 1) + ":H" + (h + 5)); }
        if (k === 4) { cabec(ws, "B" + h + ":E" + h); grade(ws, "B" + h + ":E" + (h + n)); moldura(ws, "E" + (h + 1) + ":E" + (h + n)); }
        if (k === 5) { cabec(ws, "B" + h + ":E" + h); grade(ws, "B" + h + ":E" + (h + n)); nfs(ws, "B" + (h + 1) + ":B" + (h + n), "dd/mm"); cabec(ws, "G" + h + ":H" + h); grade(ws, "G" + h + ":H" + (h + 5));
          g("G" + (h + 5)).format.font.bold = true; moldura(ws, "H" + (h + 1) + ":H" + (h + 5)); }
        if (k === 6) { var m6 = F.ped.length; cabec(ws, "B" + h + ":F" + h); grade(ws, "B" + h + ":F" + (h + m6)); cabec(ws, "J" + h + ":L" + h); grade(ws, "J" + h + ":L" + (h + F.cat.length));
          nfs(ws, "L" + (h + 1) + ":L" + (h + F.cat.length), "\"R$\" #,##0.00"); cabec(ws, "J" + (r + 14) + ":K" + (r + 14)); grade(ws, "J" + (r + 14) + ":K" + (r + 18)); nfs(ws, "K" + (r + 15) + ":K" + (r + 18), "0%");
          g("J" + (r + 13)).values = [["FAIXAS DE DESCONTO"]]; g("J" + (r + 13)).format.font.bold = true; moldura(ws, "B" + (h + 1) + ":B" + (h + m6)); moldura(ws, "D" + (h + 1) + ":F" + (h + m6)); }
        if (k === 7) { cabec(ws, "B" + h + ":C" + h); grade(ws, "B" + h + ":C" + (h + n)); moldura(ws, "E" + h + ":L" + (h + 16)); g("E" + (h - 1)).values = [["gráfico aqui"]]; g("E" + (h - 1)).format.font.color = "#B5651D"; }
      }
      try { ws.freezePanes.freezeRows(2); } catch (e) {}
      g("B3").select();
      await ctx.sync();
    });
    st.montada = true; salva();
  }
  async function garante() { if (!st.montada || !(await existe())) await monta(); }
  async function irPara(a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a).select(); } await ctx.sync(); }).catch(function () {}); }
  async function aplica(ops) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      ops.forEach(function (o) { if (o.ins) ws.getRange(o.ins + ":" + (o.ins + o.n - 1)).insert(Excel.InsertShiftDirection.down); else ws.getRange(o.a).values = o.v; });
      try { ctx.workbook.application.calculate(Excel.CalculationType.recalculate); } catch (e) {}
      await ctx.sync();
    });
  }
  async function pintaFaixa(k, ok, txt) {
    await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA), r = D.f[k].r; if (ok) ws.getRange("B" + r + ":L" + r).format.fill.color = "#1E8449"; ws.getRange("L" + r).values = [[txt]]; ws.getRange("L" + r).format.horizontalAlignment = "Right"; await ctx.sync(); }).catch(function () {});
  }

  // ============================================================ EXCEL: ler o bloco do dia (vira o L do juiz)
  async function le(k) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), F = D.f[k], r = F.r, h = r + 3, fim = fimDe(k, F), H = { ws: ws };
      var rg = ws.getRange("A" + r + ":M" + fim); rg.load("values,formulas,numberFormat,text");
      var L = { r0: r }, x = {};
      if (k === 1) { var tb = ws.getRange("B" + h + ":F" + (h + F.lin.length)); x.b = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].map(function (b) { var it = tb.format.borders.getItem(b); it.load("style"); return [b, it]; });
        x.cab = ws.getRange("B" + h + ":F" + h); x.cab.format.font.load("bold"); x.cab.format.fill.load("color"); }
      if (k === 6) { x.dv = ws.getRange("B" + (h + 1) + ":B" + (h + F.ped.length)).dataValidation; x.dv.load("type,rule"); }
      await ctx.sync();
      L.v = rg.values; L.f = rg.formulas; L.nf = rg.numberFormat; L.t = rg.text;
      if (k === 1) { L.bord = {}; x.b.forEach(function (p) { L.bord[p[0]] = p[1].style; }); L.negrito = x.cab.format.font.bold; L.fundo = x.cab.format.fill.color; }
      if (k === 6) { var fo = ""; try { fo = x.dv.rule.list.source; } catch (e) {} L.dv = { tipo: x.dv.type, fonte: fo }; }
      if (k === 4) {
        var cfs = ws.getRange("E" + (h + 1) + ":E" + (h + F.lin.length)).conditionalFormats; cfs.load("items/type"); await ctx.sync(); L.cf = [];
        for (var i = 0; i < cfs.items.length; i++) {
          var it = cfs.items[i], tp = String(it.type).toLowerCase(), cor = null, fo4 = null;
          try {
            fo4 = tp === "custom" ? it.custom.format : tp === "cellvalue" ? it.cellValue.format : tp === "containstext" ? it.textComparison.format : tp === "topbottom" ? it.topBottom.format : tp === "presetcriteria" ? it.preset.format : null;
            if (fo4) { fo4.fill.load("color"); fo4.font.load("color"); await ctx.sync(); cor = fo4.fill.color || fo4.font.color || null; }
          } catch (e) {}
          L.cf.push({ tipo: tp, cor: cor });
        }
      }
      if (k === 7) {
        var ch = ws.charts; ch.load("items/name,items/chartType"); await ctx.sync();
        ch.items.forEach(function (g) { g.title.load("text"); g.series.load("items/name"); }); await ctx.sync();
        var dims = []; ch.items.forEach(function (g, gi) { g.series.items.forEach(function (s) { dims.push([gi, s.name, s.getDimensionValues(Excel.ChartSeriesDimension.values)]); }); });
        try { await ctx.sync(); } catch (e) { dims = []; }
        L.graf = ch.items.map(function (g, gi) { return { nome: g.name, tipo: g.chartType, titulo: g.title.text, s: dims.filter(function (d) { return d[0] === gi; }).map(function (d) { return { nome: d[1], v: d[2].value }; }) }; });
        L.pag = await IMP.pagina(H, ctx); L.area = await IMP.area(H, ctx); var hf = await IMP.hf(H, ctx);
        L.hf = { leftFooter: hf.leftFooter, centerFooter: hf.centerFooter, rightFooter: hf.rightFooter };
      }
      return L;
    });
  }
  async function leSegredo() {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), cs = serie(7, function (i) { var r = ws.getRange("B" + (4 + i)); r.load("hyperlink"); return r; });
      await ctx.sync();
      var L = { links: cs.map(function (r) { var h = r.hyperlink || {}; return h.documentReference || ""; }), anot: [] };
      try { var cm = ctx.workbook.comments; cm.load("items"); await ctx.sync(); var ls = cm.items.map(function (x) { var l = x.getLocation(); l.load("address"); return l; }); await ctx.sync(); ls.forEach(function (l) { L.anot.push(l.address); }); } catch (e) {}
      try { var ns = ws.notes; ns.load("items"); await ctx.sync(); var ln = ns.items.map(function (x) { var l = x.getLocation(); l.load("address"); return l; }); await ctx.sync(); ln.forEach(function (l) { L.anot.push(l.address); }); } catch (e) {}
      return L;
    });
  }

  // ============================================================ painel: a fábrica e a ficha
  function fabricaHTML(k) {
    return '<div class="pf-fab" id="fab"><span class="lua">🌙</span><div class="pf-ests">' + serie(7, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="pf-est ' + (x.venceu ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '" id="pe' + j + '">' + FASES[j].ic + "<small>" + j + "</small></div>"; }).join("") +
      '</div><div class="pf-esteira"></div><div class="pf-bike" id="bike" style="left:' + posBike(k - 1) + '%">🚲</div></div>';
  }
  function posBike(j) { return j <= 0 ? 3 : Math.min(97, (j - 0.5) / 7 * 100); }
  function fichaHTML(k, J, titulo) {
    var lista = J || (k === 8 ? julgaSegredo(D, { links: [], anot: [] }).map(function (x) { return { t: x.t, crit: true, ok: null }; }) : FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; }));
    return '<b class="tt">' + (titulo || "FICHA DE AVALIAÇÃO") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("A FÁBRICA DE <span>BICICLETAS</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🚲 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + fabricaHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Pedal Forte · seu primeiro contrato como analista</div><div class="pf-balao" id="maq"></div>' +
        '<ol class="passos"><li>A aba ' + ABA + " é o controle da fábrica: um bloco por dia de trabalho, um embaixo do outro.</li>" +
        "<li>Você constrói nas molduras douradas e aperta ▶ RODAR O DIA. O PALCO preenche a FICHA DE AVALIAÇÃO: critérios CRÍTICOS e DESEJÁVEIS.</li>" +
        "<li>Passou? Vem o Turno da Noite: os dados mudam (às vezes entram linhas no meio da tabela) e a ficha é conferida de novo. Valor digitado não sobrevive.</li>" +
        "<li>Falhou: a 🚲 trava na estação e o Supervisor faz uma pergunta (−5% do dia). Pista −10.</li>" +
        "<li>7 dias + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Dia fechado depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>DIA ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · paradas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7);
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid #145A32"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "🔑" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O SUMÁRIO DA DIRETORIA</b><small>vale ' + BONUS + " pts · depois do dia 7 · a aba vira um documento que se navega</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) segredo(); else if (feita(k)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Diretora: \"Bem-vindo(a) à Pedal Forte. Aqui ninguém mais aguenta planilha que quebra quando o dado muda. Você tem uma semana para montar o nosso controle: cadastro, montagem, fechamento, pátio, lojas, balcão e o relatório da diretoria. Cada dia passa pelo Turno da Noite. Se a fábrica parar, você vai saber onde.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo("DIA " + k + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="pf-balao">Supervisor: "' + (x.venceu ? "Esse dia já fechou. A ficha ficou assim:" : "Esse dia foi pulado.") + '"</div>' +
      (x.ficha ? '<div class="pf-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo("DIA " + k + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="pf-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="pf-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="pf-ficha">' + fichaHTML(k, null, "A FICHA DESTE DIA") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🏭 ABRIR O DIA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); oficina(k); };
  }

  // ============================================================ O DIA: construir e ▶ RODAR
  async function oficina(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k];
    R.innerHTML = PALCO.topo("DIA " + k + " · <span>" + esc(Fz.nome) + "</span>") + '<div class="msg">Ligando as máquinas…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a fábrica: ' + esc(e.message) + "</div>"; return; }
    await irPara("B" + D.f[k].r);
    if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("DIA " + k + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🚲 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + fabricaHTML(k) +
      '<div class="pf-pauta"><b>DIA ' + k + " · BLOCO NA LINHA " + D.f[k].r + "</b>" + esc(Fz.regra) + "<small>🔨 " + esc(Fz.faz) + "</small></div>" +
      '<div class="pf-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="pf-balao" id="bal">Construa na aba ' + esc(ABA) + ' e aperte ▶ RODAR O DIA.</div>' +
      '<div class="pf-ctl"><button class="roda" id="bR">▶ RODAR O DIA</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 BLOCO</button><button class="sec" id="bP">💡 PISTA −' + PISTA + '</button><button class="sec" id="bPu">⏭️ PULAR</button><button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="pf-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "pf-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var d = document.getElementById("log"); if (!d) return; d.style.display = "block"; d.textContent = t + "\n" + d.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function fab(cls, on) { var f = document.getElementById("fab"); if (f) f.classList.toggle(cls, on); }
    function bike(j, trava) { var b = document.getElementById("bike"); if (!b) return; b.style.left = posBike(j) + "%"; b.classList.remove("trava"); if (trava) { void b.offsetWidth; b.classList.add("trava"); } }
    function estacao(cls) { var e = document.getElementById("pe" + k); if (e) { e.classList.remove("erro"); void e.offsetWidth; if (cls) e.classList.add(cls); } }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara("B" + D.f[k].r); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); pintaFaixa(k, false, "⏭ dia pulado"); fala("O Supervisor segurou a linha por você (vale 0). Vamos ao próximo dia.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fab("roda", false); fab("noite", false); fala("A linha travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, quando) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + 1; x.ficha = J; salva();
      fab("roda", false); fab("noite", false); buzina(); bike(k - 0.5, true); estacao("erro");
      fala((quando ? "☀️ De manhã a linha parou na estação " + k + ".\n" : "🛑 A linha parou na estação " + k + ".\n") + "Supervisor: \"" + S.falha.why + "\"", "pr");
      log((quando ? "🌙 depois da noite · " : "☀️ de dia · ") + "✗ " + S.falha.t);
    }
    async function roda2() {
      fab("roda", true); motor(); bike(k - 0.5); fala("☀️ A linha está rodando o dia " + k + "…", ""); await dorme(900);
      var J = julga(k, D, await le(k)); if (!vivo(minha)) return; mostraFicha(J);
      if (!resumo(J).crit) return para(J, false);
      fala("☀️ O dia rodou sem parar. Agora vem o Turno da Noite…", "nt"); fab("noite", true); noiteSom(); await dorme(1500); if (!vivo(minha)) return;
      var D2 = copia(D), N = noite(k, D2, Sorte("NOITE|" + U + "|" + k + "|" + (st.noites++)));
      await aplica(N.ops); D = st.D = D2; salva();
      fala(N.txt, "nt"); log(N.txt); await dorme(1700); if (!vivo(minha)) return;
      var J2 = julga(k, D, await le(k)); if (!vivo(minha)) return; mostraFicha(J2); fab("noite", false);
      if (!resumo(J2).crit) return para(J2, true);
      var S2 = resumo(J2); x.venceu = true; x.meia = resta() < 0; x.des = S2.des; x.ficha = J2; salva();
      fab("roda", false); sino(); bike(k); estacao("ok"); campainha();
      await pintaFaixa(k, true, "✔ dia fechado · " + ptsF(k) + " pts");
      fala("🏆 Dia " + k + " fechado: a fábrica rodou de dia e depois da noite. Desejáveis " + S2.des[0] + "/" + S2.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ dia " + k + " fechado");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ DIA " + (k + 1) : "🔑 SEGREDO"; b.onclick = function () { if (k < 7) briefing(k + 1); else segredo(); }; }
    }
    rel();
  }

  // ============================================================ SEGREDO: O SUMÁRIO DA DIRETORIA
  async function segredo() {
    var minha = nova();
    R.innerHTML = PALCO.topo("SEGREDO · <span>O SUMÁRIO</span>") + '<div class="msg">Abrindo a sala da diretoria…</div>';
    try { await garante(); } catch (e) { return; }
    await irPara("B3"); if (!vivo(minha)) return;
    R.innerHTML = PALCO.topo("SEGREDO · <span>O SUMÁRIO</span>") +
      '<div class="caixa entra" style="border-left:6px solid #145A32"><div class="pf-balao ok">Diretora: "A aba ficou comprida. Quero abrir o arquivo e, num clique no SUMÁRIO, cair no dia que eu escolher. E deixe um recado para mim no relatório do dia 7, daqueles que só aparecem quando passo o mouse."</div>' +
      '<div class="tarefa">Cada item de B4:B10 vira um link (Ctrl+K › Colocar neste Documento) para a faixa do seu dia · uma nota ou comentário na faixa do dia 7.</div>' +
      '<div class="pf-ficha" id="ficha">' + fichaHTML(8, null, "FICHA DO SEGREDO") + "</div>" +
      '<div class="pf-balao" id="bal">Os blocos mudaram de linha com o Turno da Noite. Confira onde cada dia começa hoje.</div>' +
      '<div class="pf-ctl"><button class="roda" id="bC">🔑 CONFERIR O SUMÁRIO</button><button class="sec" id="bM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("bM").onclick = mapa;
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "pf-balao " + (q || ""); b.textContent = t; } }
    document.getElementById("bC").onclick = async function () {
      if (ocupado || st.bonus != null) return; ocupado = true;
      try {
        var J = julgaSegredo(D, await leSegredo()); if (!vivo(minha)) return;
        document.getElementById("ficha").innerHTML = fichaHTML(8, J, "FICHA DO SEGREDO");
        var f = J.filter(function (x) { return !x.ok; })[0];
        if (f) { buzina(); fala("Diretora: \"" + f.why + "\"", "pr"); }
        else { sino(); st.bonus = BONUS; salva(); fala("🔑 SEGREDO DO ENCONTRO: um hiperlink transforma a planilha num documento que se navega, e a nota guarda o recado sem sujar a célula. +" + BONUS + " pts", "ok"); }
      } catch (e) { fala("A sala travou: " + e.message, "pr"); }
      ocupado = false;
    };
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DA <span>SEMANA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🚲") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>DIAS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Analista da Pedal Forte." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: que parte do controle deu mais trabalho, e como você conferiu que ela continuava certa depois da noite?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "fabrica", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
