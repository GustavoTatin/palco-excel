// PALCO EXCEL · Encontro 23 · DESAFIO: A ROTA DOS FOOD TRUCKS (versão pelo link)
// Arquétipo: SALA DE SITUAÇÃO / O RELATÓRIO QUE SE REDOBRA. O aluno não escreve fórmula (E20 programava letreiros, E22 montava simuladores) nem grava
// receita (E21): ele DOBRA os dados. Monta UMA tabela dinâmica por relatório da Rota dos Food Trucks, arrastando campos, e o PALCO faz o resto do mês:
// despeja as vendas de cada noite na Tabela da fase (que cresce e encolhe; barracas, cidades, formas de pagamento e meses novos aparecem), aperta
// Atualizar na dinâmica do aluno e lê o relatório que ela mostra. A resposta aparece como o painel de situação da Rota (as luzes de cada noite).
// Frase do jogo: o aluno monta os relatórios da Rota dos Food Trucks para que a dona da rota leia a verdade depois de cada noite de vendas,
// e só consegue se usar a tabela dinâmica (linhas, colunas, filtros, resumir por, mostrar como, agrupar datas, campo calculado) do jeito certo.
// Prova de esforço: o PALCO não confere célula de resposta. Em 10 noites por fase ele troca as vendas da Tabela e atualiza a dinâmica.
// Tabela digitada, SOMASE fixo ou dinâmica presa a um intervalo (L7:S30) ficam com o relatório velho na primeira noite que a Tabela cresce.
// Armadilhas: dinâmica feita de um intervalo fixo, Contagem ou Soma de QTD no lugar de Soma de VALOR, Soma no lugar de Média, linhas e colunas
// trocadas, QTD no lugar de VALOR, filtro que deixa entrar a forma de pagamento nova (desmarcar em vez de escolher só PIX), soma em reais no lugar
// de % do total, datas sem agrupar por mês, margem somada ou tirada a média linha a linha no lugar do campo calculado.
// Segredo: O PAINEL DO PATROCINADOR (INFODADOSTABELADINÂMICA com a barraca de C8, que muda a cada noite).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); a dona da rota que decide com o relatório (significado); uma linha
// "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de abrir a noite (competência); a pista e cada ✗ fazem PERGUNTA,
// apontam a noite, a 1ª linha que a dinâmica mostrou e o que o relatório pedia (regulação).
// SENAI SP · capacidades técnicas: Tabela Dinâmica a partir de Tabela, áreas Linhas/Colunas/Filtros/Valores, Configurações do Campo de Valor,
// Mostrar Valores Como, Agrupar datas, Campo Calculado, Atualizar, INFODADOSTABELADINÂMICA. Socioemocionais: pensamento analítico (que pergunta o
// relatório responde), atenção a detalhes, antecipação (dados que ainda não chegaram), autonomia.
// Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt, PV = PALCO.pivo23;

// ---------------------------------------------------------------- sorteio com semente (como no e22_balcao.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }
function r2(x) { return Math.round(x * 100) / 100; }
function dt(d, m) { return Math.round((Date.UTC(2026, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// ---------------------------------------------------------------- a rota
var CAB = ["DATA", "BARRACA", "CIDADE", "CATEGORIA", "PAGAMENTO", "QTD", "VALOR", "CUSTO"];
var BARRACAS = [["Brasa do Zé", "Salgado", 28], ["Tapioca da Lia", "Doce", 20], ["Pastel 10", "Salgado", 10], ["Açaí Sol", "Doce", 18], ["Taco Loco", "Salgado", 24], ["Crepe & Cia", "Doce", 22], ["Suco Vivo", "Bebida", 12], ["Café da Serra", "Bebida", 9]];
var CIDADES = ["Suzano", "Mogi das Cruzes", "Poá", "Ferraz", "Itaquá", "Arujá"];
var PAGS = ["PIX", "Cartão", "Dinheiro"], NOVOPAG = "Vale-refeição";
var ABAS = [null, "ROTA 1 PLACAR", "ROTA 2 TICKET", "ROTA 3 CIDADES", "ROTA 4 SÓ PIX", "ROTA 5 FATIA", "ROTA 6 MÊS A MÊS", "ROTA 7 MARGEM", "ROTA 8 SEGREDO"];
function tab(k) { return "Rota" + k; }
var NROD = 10;
function gera(k, g, n0, i) {
  var e = {}, nb = g.ent(4, 7), bs = g.emb(BARRACAS.slice()).slice(0, nb), cs = g.emb(CIDADES.slice()).slice(0, g.ent(3, 5));
  if (k === 5 && !bs.some(function (b) { return b[1] === "Bebida"; })) bs[0] = BARRACAS[6 + g.ent(0, 1)]; // as três categorias aparecem
  var n = n0 == null ? g.ent(14, 20) : i % 2 === 0 ? n0 + g.ent(3, 12) : g.ent(10, Math.max(10, n0 - 1));
  var m0 = g.ent(1, 7), nm = k === 6 ? g.ent(2, 5) : g.ent(1, 3), pags = PAGS.slice();
  if (k === 4 && (n0 == null ? false : i % 3 !== 1)) pags.push(NOVOPAG); // nas noites com o vale novo, o filtro tem que continuar só no PIX
  e.rows = serie(n, function (j) {
    var b = j < bs.length ? bs[j] : g.um(bs), q = g.ent(1, 30), v = r2(q * b[2] * (0.9 + g.ent(0, 20) / 100));
    return [dt(g.ent(1, 28), m0 + (j < nm ? j : g.ent(0, nm - 1))), b[0], j < cs.length ? cs[j] : g.um(cs), b[1], j < pags.length ? pags[j] : g.um(pags), q, v, r2(v * g.ent(35, 65) / 100)];
  });
  if (k === 4) e.rows[0][4] = "PIX";
  if (k === 8) e.alvo = g.um(bs)[0];
  return e;
}
function V(r) { return r[6]; }
function mesDe(r) { return MES[PV.mesSerial(r[0])]; }
function margemSomas(L) { var v = 0, c = 0; L.forEach(function (r) { v += r[6]; c += r[7]; }); return (v - c) / v; }
// o relatório certo (m = a armadilha: o que a dinâmica errada mostra)
function calc(k, e, m) {
  var R0 = e.rows, A = PV.agrega;
  if (k === 1) return m === "fixo" ? A(R0.slice(0, e.n0), 1, null, V) : m === "conta" ? A(R0, 1, null, V, "conta") : m === "qtd" ? A(R0, 1, null, function (r) { return r[5]; }) : A(R0, 1, null, V);
  if (k === 2) return m === "soma" ? A(R0, 1, null, V) : m === "conta" ? A(R0, 1, null, V, "conta") : A(R0, 1, null, V, "media");
  if (k === 3) return m === "valor" ? A(R0, 1, 2, V) : m === "trocado" ? A(R0, 2, 1, function (r) { return r[5]; }) : A(R0, 1, 2, function (r) { return r[5]; });
  if (k === 4) return m === "todos" ? A(R0, 1, null, V) : m === "vale" ? A(R0, 1, null, V, null, function (r) { return r[4] === "PIX" || r[4] === NOVOPAG; }) : A(R0, 1, null, V, null, function (r) { return r[4] === "PIX"; });
  if (k === 5) return m === "soma" ? A(R0, 3, null, V) : m === "qtd" ? A(R0, 3, null, function (r) { return r[5]; }, "pct") : A(R0, 3, null, V, "pct");
  if (k === 6) return m === "qtd" ? A(R0, mesDe, null, function (r) { return r[5]; }) : A(R0, mesDe, null, V);
  if (k === 7) return m === "lucro" ? A(R0, 1, null, function (r) { return r[6] - r[7]; }) : m === "media" ? A(R0, 1, null, function (r) { return (r[6] - r[7]) / r[6]; }, "media") :
    m === "soma" ? A(R0, 1, null, function (r) { return (r[6] - r[7]) / r[6]; }) : A(R0, 1, null, margemSomas, "razao");
  return [[R0.filter(function (r) { return r[1] === e.alvo; }).reduce(function (s, r) { return s + r[6]; }, 0)]];
}
var MODS = [null, ["fixo", "conta", "qtd"], ["soma", "conta"], ["valor", "trocado"], ["todos", "vale"], ["soma", "qtd"], ["qtd"], ["lucro", "media", "soma"], []];
function tolK(k) { return k === 5 || k === 7 ? 1e-6 : k === 2 ? 0.005 : 0.005; }
function rodadaBoa(k, e) {
  if (k === 8) return true;
  var E = calc(k, e, null);
  return MODS[k].every(function (m) {
    if (m === "fixo" && e.rows.length <= e.n0) return true; // a dinâmica presa ao intervalo só aparece quando a Tabela cresce
    if (m === "vale" && !e.rows.some(function (r) { return r[4] === NOVOPAG; })) return true;
    return !PV.bateMapa(calc(k, e, m), E, tolK(k));
  });
}
function umaRodada(k, g, n0, i) {
  for (var t = 0; t < 400; t++) { var e = gera(k, g, n0, i); e.n0 = n0 == null ? e.rows.length : n0; if (rodadaBoa(k, e)) { e.esp = calc(k, e, null); return e; } }
  throw new Error("noite impossível na fase " + k);
}
var NOITES = ["sexta em Suzano", "sábado em Mogi", "domingo em Poá", "feira de quinta", "festa junina", "noite do rock", "feirão do bairro", "encontro de carros", "noite da pizza", "festival da cerveja artesanal", "show na praça", "feira de artesanato"];
function rodadas(k, g, n0) {
  var n = k === 8 ? 8 : NROD, L = [], nomes = g.emb(NOITES.slice());
  for (var i = 0; i < n; i++) { var e = umaRodada(k, g, n0, i); e.txt = nomes[i % nomes.length]; L.push(e); }
  return L;
}
function mundo(U) { var f = [null]; for (var k = 1; k <= 8; k++) { f[k] = umaRodada(k, Sorte("ROTA|" + U + "|base|" + k), null, 0); f[k].txt = "as vendas de abertura"; } return { f: f }; }

// ---------------------------------------------------------------- o juiz
// ✅ o relatório bateu · ⚠️ não achei a dinâmica (ou a fórmula deu erro) · 🚨 o relatório mostrou outra coisa
function status(e, r) {
  if (!r || r.err) return "erro";
  if (r.k === 8) { var v = r.E && r.E[0] && r.E[0][0]; return typeof v === "number" && Math.abs(v - e.esp[0][0]) < 0.005 ? "certo" : eErro(v) || v == null || v === "" ? "erro" : "errado"; }
  if (!r.P || !r.P.length) return "erro";
  return r.P.some(function (p) { return PV.bateMapa(p.M, e.esp, tolK(r.k)); }) ? "certo" : "errado";
}
var FICHA = [null,
  [["dinamica", "Existe uma tabela dinâmica feita da Tabela Rota1", 1], ["campos", "BARRACA nas Linhas e VALOR nos Valores", 1], ["noite", "As 10 noites de vendas saíram certas depois de Atualizar", 1], ["aba", "A dinâmica está na aba da fase", 0]],
  [["dinamica", "Existe uma tabela dinâmica feita da Tabela Rota2", 1], ["campos", "BARRACA nas Linhas e VALOR nos Valores", 1], ["noite", "As 10 noites mostraram o ticket médio certo", 1], ["aba", "A dinâmica está na aba da fase", 0]],
  [["dinamica", "Existe uma tabela dinâmica feita da Tabela Rota3", 1], ["campos", "BARRACA nas Linhas, CIDADE nas Colunas e QTD nos Valores", 1], ["noite", "As 10 noites saíram certas, com cidades novas", 1], ["aba", "A dinâmica está na aba da fase", 0]],
  [["dinamica", "Existe uma tabela dinâmica feita da Tabela Rota4", 1], ["campos", "PAGAMENTO em Filtros, BARRACA nas Linhas e VALOR nos Valores", 1], ["noite", "As 10 noites só com o PIX, mesmo quando chegou o vale-refeição", 1], ["aba", "A dinâmica está na aba da fase", 0]],
  [["dinamica", "Existe uma tabela dinâmica feita da Tabela Rota5", 1], ["campos", "CATEGORIA nas Linhas e VALOR nos Valores", 1], ["noite", "As 10 noites mostraram a fatia certa de cada categoria", 1], ["aba", "A dinâmica está na aba da fase", 0]],
  [["dinamica", "Existe uma tabela dinâmica feita da Tabela Rota6", 1], ["campos", "DATA (Meses) nas Linhas e VALOR nos Valores", 1], ["noite", "As 10 noites saíram mês a mês, com meses novos", 1], ["aba", "A dinâmica está na aba da fase", 0]],
  [["dinamica", "Existe uma tabela dinâmica feita da Tabela Rota7", 1], ["campos", "BARRACA nas Linhas e um campo calculado nos Valores", 1], ["noite", "As 10 noites mostraram a margem certa de cada barraca", 1], ["nome", "O campo calculado se chama MARGEM", 0]],
  [["dinamica", "Existe uma tabela dinâmica feita da Tabela Rota8", 1], ["formula", "C10 é uma fórmula com INFODADOSTABELADINÂMICA que usa C8", 1], ["noite", "As 8 noites: o painel mostrou o total da barraca do patrocinador", 1]]];
// o que cada fase precisa nas áreas da dinâmica (nomes em português ou em inglês)
var PEDE = [null, { l: ["BARRACA"], d: /VALOR/ }, { l: ["BARRACA"], d: /VALOR/ }, { l: ["BARRACA"], c: ["CIDADE"], d: /QTD/ }, { l: ["BARRACA"], f: ["PAGAMENTO"], d: /VALOR/ },
  { l: ["CATEGORIA"], d: /VALOR/ }, { l: ["DATA|MES|MESES|MONTH|MONTHS"], d: /VALOR/ }, { l: ["BARRACA"], d: /./ }, { l: ["BARRACA"], d: /VALOR/ }];
function areaTem(lista, alts) { return alts.every(function (a) { var rx = new RegExp("^(" + a + ")", "i"); return lista.some(function (x) { return rx.test(PV.semAc(x).toUpperCase()) || rx.test(String(x).toUpperCase()); }); }); }
function camposOk(k, p) { var P = PEDE[k]; return areaTem(p.linhas, P.l) && (!P.c || areaTem(p.colunas, P.c)) && (!P.f || areaTem(p.filtros, P.f)) && p.dados.some(function (d) { return P.d.test(PV.semAc(d.nome).toUpperCase()); }); }
var DICAS = [null,
  { fixo: "A Tabela cresceu e a dinâmica ficou com as vendas velhas: ela foi feita de um INTERVALO fixo. Refaça a partir da Tabela: clique na Tabela Rota1 › Inserir › Tabela Dinâmica (a origem fica Rota1).",
    conta: "A dinâmica mostrou QUANTAS vendas cada barraca fez (Contagem). A dona quer o total em reais: Configurações do Campo de Valor › Soma.",
    qtd: "A dinâmica somou a QTD (quantos itens). O placar é em reais: VALOR nos Valores.",
    gen: "BARRACA em Linhas e Soma de VALOR em Valores, numa dinâmica feita da Tabela Rota1." },
  { soma: "A dinâmica mostrou o TOTAL de cada barraca. Ticket médio é a MÉDIA: Configurações do Campo de Valor › Média.",
    conta: "A dinâmica mostrou a quantidade de vendas. O ticket médio é a Média de VALOR.",
    gen: "BARRACA em Linhas e VALOR resumido por Média." },
  { valor: "A grade mostrou reais (VALOR). A dona quer as QUANTIDADES: QTD nos Valores.",
    trocado: "As cidades ficaram nas linhas e as barracas nas colunas. Troque: BARRACA em Linhas e CIDADE em Colunas.",
    gen: "BARRACA em Linhas, CIDADE em Colunas e Soma de QTD em Valores." },
  { todos: "Entraram todas as formas de pagamento. Ponha PAGAMENTO em Filtros e escolha só PIX.",
    vale: "Na noite em que chegou o vale-refeição, ele entrou no relatório: o filtro foi feito desmarcando os outros. Na setinha do filtro, escolha SÓ o PIX (sem Selecionar Vários Itens).",
    gen: "PAGAMENTO em Filtros (só PIX), BARRACA em Linhas e Soma de VALOR." },
  { soma: "A dinâmica mostrou reais. A dona quer a FATIA de cada categoria: Mostrar Valores Como › % do Total Geral.",
    qtd: "A fatia saiu pela QTD. A fatia do faturamento é a do VALOR.",
    gen: "CATEGORIA em Linhas e VALOR com Mostrar Valores Como › % do Total Geral." },
  { qtd: "A dinâmica somou a QTD. O relatório mês a mês é do VALOR.",
    semAgrupar: "A dinâmica mostrou cada DIA. Clique numa data da dinâmica › botão direito › Agrupar › Meses.",
    gen: "DATA em Linhas agrupada por Meses e Soma de VALOR." },
  { lucro: "A dinâmica mostrou o LUCRO em reais (VALOR − CUSTO). A margem é a parte do valor que sobra: (VALOR − CUSTO) / VALOR.",
    media: "A margem saiu como a média das margens de cada venda. A margem da barraca é com as SOMAS: um campo calculado MARGEM = (VALOR-CUSTO)/VALOR faz a conta com os totais.",
    soma: "A margem foi SOMADA venda a venda (passa de 100%). Use um campo calculado: Analisar › Campos, Itens e Conjuntos › Campo Calculado › MARGEM = (VALOR-CUSTO)/VALOR.",
    gen: "Campo Calculado MARGEM = (VALOR-CUSTO)/VALOR nos Valores e BARRACA em Linhas." },
  { gen: "Em C10: =INFODADOSTABELADINÂMICA(\"VALOR\";E8;\"BARRACA\";C8), com a dinâmica (BARRACA × Soma de VALOR) começando em E8." }];
function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function quem(k) { return FASES[k].quem; }
function linhaTxt(k, p) {
  var ks = Object.keys(p.M); if (!ks.length) return "vazia";
  var l = ks[0], c = p.M[l], cs = Object.keys(c);
  function vv(x) { return typeof x !== "number" ? String(x) : (k === 5 || k === 7) ? (x * 100).toFixed(1).replace(".", ",") + "%" : (Math.round(x * 100) / 100).toString().replace(".", ","); }
  return (/^m\d\d$/.test(l) ? MES[+l.slice(1) - 1] : l) + " = " + cs.map(function (q) { return (q === "_" ? "" : q + ": ") + vv(c[q]); }).join(" · ");
}
function julga(k, X) {
  var L = X.pre, res = {}, Q = quem(k), P = L.P || [];
  res.dinamica = P.length ? [true] : [false, Q + ": \"Não achei nenhuma tabela dinâmica feita da Tabela " + tab(k) + ". Clique na Tabela (em L7) › Inserir › Tabela Dinâmica › Planilha Existente › E8. A origem tem que ser " + tab(k) + ", e não um intervalo.\""];
  if (k === 8) {
    var f = L.f || "";
    res.formula = eF(f) && temFn(f, "GETPIVOTDATA") && /(^|[^A-Z0-9])\$?C\$?8(?![0-9])/.test(norm(f)) ? [true] : [false, Q + ": \"C10 " + (eF(f) ? "não usa INFODADOSTABELADINÂMICA com a barraca de C8" : "não tem fórmula") + ". " + DICAS[8].gen + "\""];
  } else {
    var ok = P.some(function (p) { return camposOk(k, p); });
    res.campos = ok ? [true] : [false, Q + ": \"A dinâmica existe, mas os campos não estão onde o relatório pede: " + FICHA[k][1][1] + ". " + PISTAS[k] + "\""];
    if (k === 7) res.nome = [P.some(function (p) { return p.dados.some(function (d) { return /MARGEM/i.test(d.nome); }); })];
    else res.aba = [P.some(function (p) { return p.aba === ABAS[k]; })];
  }
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && status(e, X.res[i]) !== "certo") i0 = i; });
    res.noite = i0 < 0 ? [true] : [false, porque(k, L, X.ev[i0], X.res[i0], i0)];
  }
  return ficha(k, res);
}
function porque(k, L, e, r, i) {
  var tag = null, dica, mostrou, pedia;
  if (k === 8) {
    var v = r && r.E && r.E[0] && r.E[0][0];
    mostrou = typeof v === "number" ? "R$ " + v.toFixed(2).replace(".", ",") : String(v == null || v === "" ? "nada" : v);
    pedia = "R$ " + e.esp[0][0].toFixed(2).replace(".", ",") + " (o total da " + e.alvo + ")";
    dica = eErro(v) ? "Deu erro: a barraca de C8 não está na dinâmica ou a fórmula aponta para outra célula. A dinâmica tem que ter BARRACA nas Linhas e Soma de VALOR." : DICAS[8].gen;
    return quem(k) + ": \"Noite " + (i + 1) + " · " + e.txt + ". O painel C10 mostrou " + mostrou + " e o patrocinador esperava " + pedia + ". " + dica + "\"";
  }
  var p = r && r.P && r.P[0];
  if (!p) tag = "semDinamica";
  if (!tag && k === 6 && Object.keys(p.M).length && !Object.keys(p.M).some(function (x) { return /^m\d\d$/.test(x); })) tag = "semAgrupar";
  if (!tag) MODS[k].forEach(function (m) { if (!tag && r.P.some(function (q) { return PV.bateMapa(q.M, calc(k, e, m), tolK(k)); })) tag = m; });
  dica = tag === "semDinamica" ? "A dinâmica sumiu ou não está mais ligada à Tabela " + tab(k) + "." + (r && r.err ? " (" + r.err + ")" : "") : DICAS[k][tag] || DICAS[k].gen;
  mostrou = p ? Object.keys(p.M).length + " linhas (a 1ª: " + linhaTxt(k, p) + ")" : "nada";
  pedia = Object.keys(e.esp).length + " linhas (a 1ª: " + linhaTxt(k, { M: e.esp }) + ")";
  return quem(k) + ": \"Noite " + (i + 1) + " · " + e.txt + " (" + e.rows.length + " vendas). A dinâmica mostrou " + mostrou + " e o relatório pedia " + pedia + ". " + dica + "\"";
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}
// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "O PLACAR DAS BARRACAS", ic: "🏆", cor: "#B9770E", quem: "Dona Rita", regra: "O relatório mostra quanto cada barraca vendeu (em reais) na noite.",
    faz: "Clique na Tabela Rota1 (L7) › Inserir › Tabela Dinâmica › Planilha Existente › E8. BARRACA em Linhas, VALOR em Valores.",
    brief: "Oi! Sou a Rita, dona da Rota dos Food Trucks do Alto Tietê. Toda noite as barracas mandam as vendas e eu fico somando na calculadora até a madrugada. Quero o placar de cada barraca pronto: as vendas chegam na Tabela e o relatório se refaz.",
    ex: ["O total vendido por vendedor, da Tabela Pedidos.", "Pedidos › Inserir › Tabela Dinâmica · VENDEDOR em Linhas · TOTAL em Valores", "A origem é o NOME da Tabela: quando entram linhas novas, a dinâmica pega tudo no Atualizar."],
    trab: "No trabalho: vendas por vendedor, gastos por setor, horas por projeto, chamados por técnico." },
  { nome: "O TICKET MÉDIO", ic: "🧾", cor: "#117A65", quem: "Dona Rita", regra: "O relatório mostra quanto, em média, cada venda de cada barraca rendeu.",
    faz: "Dinâmica da Tabela Rota2: BARRACA em Linhas, VALOR em Valores › Configurações do Campo de Valor › Média.",
    brief: "Uma barraca vende muito porque vende muito, ou porque cada venda é cara? Eu quero o ticket médio de cada uma para decidir onde pôr cada barraca no próximo evento.",
    ex: ["O valor médio dos pedidos de cada cliente.", "CLIENTE em Linhas · VALOR em Valores › Configurações do Campo de Valor › Média", "A Soma é o padrão para números. Para média, contagem, máximo ou mínimo, troque o resumo."],
    trab: "No trabalho: ticket médio, nota média por turma, tempo médio de atendimento." },
  { nome: "CADA BARRACA EM CADA CIDADE", ic: "🗺️", cor: "#1F618D", quem: "Fiscal Neto", regra: "Uma grade: cada barraca (linha) em cada cidade (coluna), com a QUANTIDADE vendida.",
    faz: "Dinâmica da Tabela Rota3: BARRACA em Linhas, CIDADE em Colunas, QTD em Valores.",
    brief: "Sou o Neto, fiscal da rota. A prefeitura de cada cidade quer saber quantos itens cada barraca vendeu lá. A rota sempre ganha cidade nova, e o relatório tem que abrir a coluna dela sozinho.",
    ex: ["Peças vendidas de cada produto em cada loja.", "PRODUTO em Linhas · LOJA em Colunas · QTD em Valores", "O campo em Colunas abre uma coluna para cada item. Célula vazia: aquela combinação não teve venda."],
    trab: "No trabalho: produto × loja, funcionário × mês, região × categoria." },
  { nome: "SÓ NO PIX", ic: "📲", cor: "#7D3C98", quem: "Fiscal Neto", regra: "O relatório mostra o total de cada barraca, SÓ das vendas no PIX.",
    faz: "Dinâmica da Tabela Rota4: PAGAMENTO em Filtros (escolha só PIX), BARRACA em Linhas, VALOR em Valores.",
    brief: "O banco do PIX dá desconto na taxa da rota e pede o relatório só do PIX. Cuidado: tem noite que aparece forma de pagamento nova, como o vale-refeição, e ela não pode entrar.",
    ex: ["Vendas só da região Sul, por vendedor.", "REGIÃO em Filtros (só Sul) · VENDEDOR em Linhas · VALOR em Valores", "Escolha SÓ o item no filtro. Desmarcar os outros deixa entrar o item novo que ainda não existia."],
    trab: "No trabalho: relatório de uma filial, de um fornecedor, de um canal de venda." },
  { nome: "A FATIA DE CADA CATEGORIA", ic: "🍕", cor: "#922B21", quem: "Dona Rita", regra: "O relatório mostra a fatia (em %) de cada categoria (Salgado, Doce, Bebida) no total vendido.",
    faz: "Dinâmica da Tabela Rota5: CATEGORIA em Linhas, VALOR em Valores › Mostrar Valores Como › % do Total Geral.",
    brief: "Os patrocinadores perguntam: quanto da rota é salgado, doce e bebida? Em reais não ajuda, porque cada noite é de um tamanho. Quero a fatia de cada categoria.",
    ex: ["A participação de cada produto no faturamento.", "PRODUTO em Linhas · VALOR › Mostrar Valores Como › % do Total Geral", "O Total Geral vira 100%. A fatia não muda de sentido quando a noite é maior ou menor."],
    trab: "No trabalho: participação de mercado, composição do custo, % de cada setor no orçamento." },
  { nome: "MÊS A MÊS", ic: "📅", cor: "#1E8449", quem: "Dona Rita", regra: "O relatório mostra o total vendido em cada MÊS.",
    faz: "Dinâmica da Tabela Rota6: DATA em Linhas (agrupada por Meses), VALOR em Valores.",
    brief: "Para o contador eu preciso do faturamento de cada mês. As vendas chegam com a data do dia; o relatório tem que juntar por mês, e o mês novo aparece sozinho.",
    ex: ["O total de cada mês da Tabela Vendas.", "DATA em Linhas › botão direito › Agrupar › Meses · VALOR em Valores", "O Excel 365 costuma agrupar sozinho. Se aparecerem os dias, agrupe por Meses."],
    trab: "No trabalho: faturamento mensal, despesas por mês, produção por trimestre." },
  { nome: "A MARGEM DE VERDADE", ic: "➗", cor: "#B7950B", quem: "Fiscal Neto", regra: "O relatório mostra a margem de cada barraca: (VALOR − CUSTO) ÷ VALOR, com os totais da barraca.",
    faz: "Dinâmica da Tabela Rota7: Analisar › Campos, Itens e Conjuntos › Campo Calculado › MARGEM = (VALOR-CUSTO)/VALOR. BARRACA em Linhas, MARGEM em Valores.",
    brief: "A taxa da rota vai ser pela margem de cada barraca. Já vi gente somar a margem de cada venda (dá 300%!) ou tirar a média das margens, que engana quando as vendas têm tamanhos diferentes. Quero a margem com os totais.",
    ex: ["A margem de cada produto: (PREÇO − CUSTO) / PREÇO.", "Campo Calculado MARGEM = (PREÇO-CUSTO)/PREÇO · PRODUTO em Linhas", "O campo calculado faz a conta com as SOMAS do grupo: é a margem do total, e não a soma das margens."],
    trab: "No trabalho: margem por produto, custo por unidade, preço médio por cliente." },
  { nome: "O PAINEL DO PATROCINADOR", ic: "📌", cor: "#2E4053", quem: "Dona Rita", regra: "Em C10, o total vendido pela barraca do patrocinador (C8), buscado DENTRO da dinâmica com INFODADOSTABELADINÂMICA.",
    faz: "Dinâmica da Tabela Rota8 em E8 (BARRACA em Linhas, VALOR em Valores). Em C10: =INFODADOSTABELADINÂMICA(\"VALOR\";E8;\"BARRACA\";C8).",
    brief: "Segredo da rota: cada noite um patrocinador diferente quer ver, no telão, só o número da barraca dele. O nome da barraca vem em C8 e o telão lê C10.",
    ex: ["O total do vendedor escrito em B1, de uma dinâmica que começa em D3.", "=INFODADOSTABELADINÂMICA(\"TOTAL\";D3;\"VENDEDOR\";B1)", "A fórmula busca pelo NOME dos campos. Se a dinâmica crescer ou girar, ela continua achando o número certo."],
    trab: "No trabalho: painel de indicadores que lê números de dinâmicas, relatório que não quebra quando a dinâmica muda." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Rita: \"Quando chega uma venda nova na Tabela, a sua dinâmica enxerga? Qual é a ORIGEM dela: Rota1 ou um intervalo?\"",
  "Rita: \"A barraca que fez 3 vendas de R$ 10 tem ticket médio de quanto? O seu relatório mostra isso ou o total?\"",
  "Neto: \"O que fica nas linhas e o que fica nas colunas? E o número da grade é de itens ou de reais?\"",
  "Neto: \"Se amanhã aparecer um pagamento novo, ele entra no seu relatório? Você escolheu o PIX ou desmarcou os outros?\"",
  "Rita: \"As fatias somam 100%? Elas são do VALOR ou da QTD?\"",
  "Rita: \"O seu relatório tem uma linha por mês ou uma por dia?\"",
  "Neto: \"Uma barraca com duas vendas de 50% de margem tem margem de 100%? A conta é com os totais ou venda a venda?\"",
  "Rita: \"C10 usa a barraca de C8? E a dinâmica que ela consulta tem BARRACA nas Linhas e a Soma de VALOR?\""];

if (PALCO.teste) PALCO.teste.rota = { PISTAS: PISTAS, mundo: mundo, rodadas: rodadas, umaRodada: umaRodada, gera: gera, calc: calc, julga: julga, resumo: resumo, status: status,
  Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABAS: ABAS, MODS: MODS, DICAS: DICAS, VALOR: VALOR, TOTAL: TOTAL, porque: porque, camposOk: camposOk, tab: tab, CAB: CAB, NOVOPAG: NOVOPAG };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function buzina() { tom(392, 0.18, 0.04, "square"); tom(523, 0.22, 0.04, "square", 0.2); }
function caixa() { tom(1568, 0.06, 0.03, "triangle"); tom(2093, 0.12, 0.03, "triangle", 0.07); }
function erra() { tom(330, 0.25, 0.04, "sawtooth"); tom(247, 0.3, 0.04, "sawtooth", 0.22); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".rt-mapa{position:relative;background:linear-gradient(180deg,#1C1A2E,#2C2A45);border:3px solid #F5B041;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".rt-ests{display:flex;justify-content:space-between}.rt-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#1B2631;border:2px solid #566573;font-size:16px;line-height:1.1;color:#fff;transition:all .4s}" +
  ".rt-est small{display:block;font-size:9px;color:#D5D8DC;font-weight:700}.rt-est.ok{background:#7E5109;border-color:#F5B041}.rt-est.pul{opacity:.45}.rt-est.atual{border-color:#58D68D;box-shadow:0 0 0 2px #58D68D}" +
  ".rt-noites{display:grid;gap:3px;margin-top:8px}.rt-pt{height:28px;border-radius:6px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;transition:all .35s}" +
  ".rt-pt.vem{animation:rtRoda .6s linear infinite}.rt-pt.certo{background:rgba(88,214,141,.45)}.rt-pt.erro{background:rgba(160,160,160,.4);animation:rtTreme .35s 3}.rt-pt.errado{background:rgba(203,67,53,.5);animation:rtTreme .35s 3}" +
  "@keyframes rtRoda{50%{transform:translateX(3px)}}@keyframes rtTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".rt-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.rt-plac span{background:rgba(0,0,0,.35);border-radius:6px;padding:2px 6px}" +
  ".rt-rel{background:#FBFCFC;color:#1B2631;border:2px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px;min-height:44px}" +
  ".rt-rel .tt{display:flex;justify-content:space-between;font-weight:700;font-size:10px;letter-spacing:1px;color:#566573;border-bottom:1px solid #D5D8DC;padding-bottom:3px;margin-bottom:3px}" +
  ".rt-rel .ln{display:flex;gap:6px;padding:1px 0;font-family:Consolas,monospace;animation:rtEntra .3s ease-out}.rt-rel .ln b{flex:0 0 40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rt-rel .mais{color:#7F8C8D;font-size:10px;text-align:center}" +
  ".rt-rel.ok{border-color:#1E8449}.rt-rel.mal{border-color:#922B21}@keyframes rtEntra{0%{opacity:0;transform:translateY(4px)}100%{opacity:1}}" +
  ".rt-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.rt-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".rt-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.rt-ficha i{font-style:normal;width:16px}.rt-ficha span{flex:1}.rt-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.rt-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".rt-balao{background:#FEF5E7;color:#1B2631;border-left:5px solid #B9770E;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.rt-balao.pr{background:#FDEDEC;border-color:#922B21}.rt-balao.ok{background:#EAFAF1;border-color:#1E8449}.rt-balao.ar{background:#2C2A45;color:#FAD7A0;border-color:#F5B041}" +
  ".rt-pauta{background:#F4F6F7;border-left:5px solid #F5B041;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.rt-pauta b{display:block;font-size:11px;color:#B9770E;letter-spacing:.5px}.rt-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".rt-ex{background:#2C2A45;color:#FAD7A0;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".rt-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.rt-ctl button{padding:6px 8px;font-size:12px}.rt-ctl button.roda{background:#F5B041;color:#1B2631;font-weight:800}.rt-ctl button[disabled]{opacity:.45}" +
  ".rt-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("rota23css")) { var s = document.createElement("style"); s.id = "rota23css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "✅", erro: "⚠️", errado: "🚨" };

return function rota(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_rota23_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, D: null, voltas: 0 };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  if (!st.D) st.D = mundo(U);
  var D = st.D;
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu || k > 7) return 0; var d0 = x.des || [0, 1], p = Math.round(VALOR[k] * (0.8 + 0.2 * d0[0] / Math.max(1, d0[1])) * Math.max(0.5, 1 - 0.05 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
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

  // ============================================================ EXCEL: montar a sala de cada fase
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { try { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; } catch (e) {} }); }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k, linha2) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:T1").format.fill.color = "#1C1A2E"; g("B1").values = [["🚚 ROTA DOS FOOD TRUCKS · SALA DE SITUAÇÃO · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]];
    g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#F5B041"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · " + linha2]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  // as vendas da noite na Tabela RotaK (L7:S…): cria na 1ª vez; depois redimensiona (cresce e encolhe)
  async function poeTabela(ctx, ws, k, rows) {
    var nome = tab(k), n = Math.max(1, rows.length), t = ws.tables.getItemOrNullObject(nome); await ctx.sync();
    if (t.isNullObject) {
      ws.getRange("L7:S" + (7 + n)).values = [CAB].concat(rows);
      var nt = ws.tables.add(ws.getRange("L7:S" + (7 + n)), true); nt.name = nome; nt.style = "TableStyleMedium3"; nt.showBandedRows = true;
    } else {
      t.getDataBodyRange().clear("Contents"); await ctx.sync();
      t.resize(ws.getRange("L7:S" + (7 + n)));
      ws.getRange("L8:S" + (7 + n)).values = rows;
    }
    ws.getRange("L8:L" + (7 + n)).numberFormat = rows.map(function () { return ["dd/mm/yyyy"]; });
    ws.getRange("R8:S" + (7 + n)).numberFormat = rows.map(function () { return ["#,##0.00", "#,##0.00"]; });
  }
  async function escreveNoite(k, e) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]);
      if (k === 8) ws.getRange("C8").values = [[e.alvo]];
      await poeTabela(ctx, ws, k, e.rows); await ctx.sync();
    });
    try { await PV.atualiza(tab(k)); } catch (er) {}
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]);
      function g(a) { return ws.getRange(a); }
      topoAba(ws, k, "analista da rota. Monte a dinâmica a partir da Tabela " + tab(k) + " e aperte 🌙 FECHAR A NOITE no PALCO.");
      g("B5").values = [["As vendas ficam na Tabela " + tab(k) + " (L7, azul): o PALCO troca as vendas a cada noite e aperta Atualizar na sua dinâmica. Ponha a dinâmica em Planilha Existente › E8."]];
      g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 150; g("C:C").format.columnWidth = 110; g("D:D").format.columnWidth = 14;
      g("E:I").format.columnWidth = 90; g("J:K").format.columnWidth = 14; g("L:L").format.columnWidth = 70; g("M:N").format.columnWidth = 92; g("O:P").format.columnWidth = 70; g("Q:S").format.columnWidth = 54;
      g("E7").values = [["🎡 A SUA DINÂMICA (Planilha Existente › E8)"]]; g("E7").format.font.bold = true; g("E7").format.font.color = "#117A65"; moldura(ws, "E8");
      g("L6").values = [["📋 Tabela " + tab(k)]]; g("L6").format.font.bold = true; g("L6").format.font.color = "#1F618D";
      if (k === 8) {
        g("B7:C7").values = [["PAINEL DO PATROCINADOR", ""]]; g("B7:C7").format.fill.color = "#1C1A2E"; g("B7:C7").format.font.color = "#FFFFFF"; g("B7:C7").format.font.bold = true;
        g("B8").values = [["BARRACA DO PATROCINADOR"]]; g("C8").format.fill.color = "#EAF2F8"; g("B10").values = [["TOTAL NO TELÃO"]]; g("B8:B10").format.font.bold = true;
        moldura(ws, "C10"); g("C10").numberFormat = [["\"R$ \"#,##0.00"]];
      }
      await ctx.sync();
      if (k === 8) ws.getRange("C8").values = [[D.f[k].alvo]];
      await poeTabela(ctx, ws, k, D.f[k].rows);
      g("L8").select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || "E8").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler a dinâmica (e o painel do segredo)
  async function le(k) {
    var P = [], f = "", v = null;
    try { P = await PV.lePivos(tab(k)); } catch (e) {}
    if (k === 8) await Excel.run(async function (ctx) { var c0 = ctx.workbook.worksheets.getItem(ABAS[k]).getRange("C10"); c0.load("formulas,values"); await ctx.sync(); f = String(c0.formulas[0][0]); v = c0.values; }).catch(function () {});
    return { P: P, f: f, E: v };
  }
  async function executa(k, e) {
    var res = { k: k };
    try { await escreveNoite(k, e); var L = await le(k); res.P = L.P; res.E = L.E; } catch (er) { res.err = String(er.message || er); }
    return res;
  }

  // ============================================================ painel: a rota, o relatório e a ficha
  function mapaHTML(k, n) {
    return '<div class="rt-mapa" id="rt"><div class="rt-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="rt-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="rt-noites" id="noites" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="rt-pt" id="pt' + i + '">🌙</div>'; }).join("") + '</div><div class="rt-plac" id="plac"></div>' : "") + "</div>";
  }
  // o relatório que a dinâmica mostrou (até 7 linhas)
  function relHTML(k, e, r, s) {
    var h = '<div class="rt-rel ' + (s === "certo" ? "ok" : s ? "mal" : "") + '"><div class="tt"><span>RELATÓRIO · ' + (k === 8 ? "SEGREDO" : "FASE " + k) + "</span><span>" + (e ? esc(e.txt || "") + " · " + e.rows.length + " vendas" : "") + (s ? " " + ICONE[s] : "") + "</span></div>";
    if (!e) return h + '<div class="mais">aguardando a primeira noite…</div></div>';
    if (k === 8) { var v = r && r.E && r.E[0] && r.E[0][0]; return h + '<div class="ln"><b>' + esc(e.alvo) + "</b>" + esc(typeof v === "number" ? "R$ " + v.toFixed(2).replace(".", ",") : String(v == null ? "—" : v)) + "</div></div>"; }
    var p = r && r.P && r.P[0]; if (!p) return h + '<div class="mais">nenhuma dinâmica da Tabela ' + tab(k) + "</div></div>";
    var ks = Object.keys(p.M);
    ks.slice(0, 7).forEach(function (l) { var t = linhaTxt(k, { M: (function () { var o = {}; o[l] = p.M[l]; return o; })() }); var i = t.indexOf(" = "); h += '<div class="ln"><b>' + esc(t.slice(0, i)) + "</b>" + esc(t.slice(i + 3)) + "</div>"; });
    if (ks.length > 7) h += '<div class="mais">… mais ' + (ks.length - 7) + " linhas</div>";
    return h + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DO RELATÓRIO") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("A ROTA <span>DOS FOOD TRUCKS</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🚚 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + mapaHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Rota dos Food Trucks do Alto Tietê · você monta os relatórios</div><div class="rt-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (ROTA 1 a ROTA 7). As vendas ficam na Tabela RotaN (L7) e a sua dinâmica vai em Planilha Existente › E8.</li>" +
        "<li>Você monta UMA tabela dinâmica a partir da Tabela e aperta 🌙 FECHAR A NOITE. Primeiro a dona confere se a dinâmica existe e se os campos estão no lugar.</li>" +
        "<li>O PALCO não confere resposta: ele fecha 10 NOITES. Troca as vendas da Tabela (ela cresce e encolhe, e chegam barracas, cidades, pagamentos e meses novos), aperta Atualizar na sua dinâmica e lê o relatório. ✅ relatório certo · ⚠️ dinâmica sumida · 🚨 o relatório mostrou outra coisa.</li>" +
        "<li>Errou: a dona diz a noite, a 1ª linha que a dinâmica mostrou e o que o relatório pedia, e faz uma pergunta (−5% da fase). Pista −10.</li><li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O PAINEL DO PATROCINADOR</b><small>vale ' + BONUS + " pts · depois da fase 7 · um número buscado dentro da dinâmica</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Dona Rita: \"Bem-vindo(a) à Rota dos Food Trucks do Alto Tietê. Toda noite as barracas mandam as vendas e eu passo a madrugada somando. Quero cada relatório feito com UMA tabela dinâmica que se refaça sozinha. Eu fecho as noites e vejo se os relatórios contam a verdade.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="rt-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Esse relatório já aguentou as noites da rota. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="rt-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="rt-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="rt-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="rt-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🚚 IR PARA A SALA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
  }

  // ============================================================ A SALA DE SITUAÇÃO: montar a dinâmica e 🌙 FECHAR A NOITE
  async function sala(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo a sala de situação…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k, "L8");
    if (!vivo(minha)) return;
    var nN = seg ? 8 : NROD, botao = "🌙 FECHAR A NOITE";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">🚚 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + mapaHTML(k, nN) +
      '<div id="board">' + relHTML(k, null, null, null) + "</div>" +
      '<div class="rt-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="rt-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="rt-balao" id="bal">Monte a dinâmica da Tabela ' + tab(k) + (seg ? " e a fórmula de C10" : "") + " na aba " + esc(ABAS[k]) + " e aperte " + botao + ".</div>" +
      '<div class="rt-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="rt-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "rt-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function quadro(e, r, s) { var el = document.getElementById("board"); if (el) el.innerHTML = relHTML(k, e, r, s); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "rt-pt " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>✅ " + p.certo + "</span><span>⚠️ " + p.erro + "</span><span>🚨 " + p.errado + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k, "L8"); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Rita deixou esse relatório para a próxima temporada (vale 0). Vamos à próxima fase.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("A sala travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, naNoite) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); erra();
      fala((naNoite ? "🚨 O relatório não contou a verdade numa noite.\n" : "🔎 A dona não aprovou o relatório.\n") + S.falha.why, "pr");
      log((naNoite ? "🚨 nas noites · " : "🔎 conferência · ") + "✗ " + S.falha.t);
    }
    function vence(J, txt) {
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino(); mostraFicha(J);
      fala(seg ? "⭐ SEGREDO DA ROTA: INFODADOSTABELADINÂMICA busca o número pelo NOME do campo e do item. A dinâmica cresceu, girou, ganhou barraca nova, e o telão continuou certo. +" + BONUS + " pts"
        : "🏆 Fase " + k + " concluída: " + txt + " Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "fase " + k) + " concluída");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ FASE " + (k + 1) : k === 7 ? "⭐ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    async function roda2() {
      fala("🔎 " + Fz.quem + " confere a dinâmica…", ""); await dorme(500);
      await escreveNoite(k, D.f[k]);
      var L0 = await le(k), J0 = julga(k, { pre: L0 }); if (!vivo(minha)) return; mostraFicha(J0);
      quadro(D.f[k], { k: k, P: L0.P, E: L0.E }, null);
      if (!resumo(J0).crit) return para(J0, false);
      var EV = rodadas(k, Sorte("ROTA|" + U + "|" + k + "|" + (st.voltas++)), D.f[k].rows.length), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); buzina(); fala("📢 " + Fz.quem + ": \"Vou fechar " + EV.length + " noites. O relatório tem que contar a verdade em todas.\"", "ar"); await dorme(1300);
      for (var i = 0; i < EV.length; i++) {
        if (!vivo(minha)) return;
        var e = EV[i]; ponto(i, "vem", "🚚"); buzina();
        res[i] = await executa(k, e); await dorme(300);
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); quadro(e, res[i], s); (s === "certo" ? caixa : erra)();
        if (s !== "certo") log("✗ noite " + (i + 1) + ": " + e.txt);
      }
      if (!vivo(minha)) return;
      await escreveNoite(k, D.f[k]).catch(function () {});
      var J = julga(k, { pre: L0, ev: EV, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      vence(J, "✅ " + p.certo + " de " + EV.length + " noites certas.");
    }
    rel();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DA <span>TEMPORADA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🚚") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Analista da Rota." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Pense: em que noite o relatório mentiu, e o que na dinâmica (origem, campo, resumo ou filtro) explicava isso?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "rota", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
