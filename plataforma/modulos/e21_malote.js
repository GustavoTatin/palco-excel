// PALCO EXCEL · Encontro 21 · DESAFIO: O MALOTE DAS LOJAS (versão pelo link)
// Arquétipo: RECEITA GRAVADA / MALOTE QUE SE REPETE. O aluno não escreve fórmula (E18 limpava texto com fórmulas; E20 programava letreiros):
// ele GRAVA UMA RECEITA no Power Query, uma vez só, e depois só aperta Atualizar Tudo. O PALCO entrega os malotes do dia (manhã, tarde e noite)
// na Tabela de origem, com MAIS linhas e as mesmas sujeiras de jeitos novos (e, em algumas fases, colunas a mais ou meses novos).
// Frase do jogo: o aluno grava a receita de cada malote para que o fechamento do dia saia certo depois de cada malote novo, e só consegue se usar
// as etapas do Power Query (remover outras colunas, tipos, aparar e maiúsculas, filtrar, remover duplicatas, coluna personalizada, agrupar,
// transformar outras colunas em linhas) do jeito certo e ATUALIZAR.
// Prova de esforço: o PALCO não confere célula de resposta. Ele troca a Tabela de origem três vezes por fase e espera a atualização;
// tabela digitada ou colada não muda, e receita que só serve para os dados de hoje quebra no malote seguinte.
// Armadilhas: Remover Colunas (em vez de Remover Outras Colunas) quando chega uma coluna nova, esquecer a DATA ou o VALOR no tipo, aparar sem
// maiúsculas (ou o contrário), limpar só uma coluna, filtrar sem tirar repetidos (ou o contrário), conta errada na coluna personalizada,
// agrupar sem limpar o nome da loja, transformar só as colunas selecionadas (o mês novo fica de fora).
// Segredo: O MÊS QUE CHEGA (Transformar Outras Colunas em Linhas: a receita aguenta um mês novo).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); o fechamento do dia que a gerente precisa (significado); uma linha
// "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de receber o malote (competência); a pista e cada ✗ fazem PERGUNTA,
// apontam o malote, o tamanho e a primeira linha que a receita carregou e o que o fechamento pedia (regulação).
// SENAI SP · capacidades técnicas: Power Query (Da Tabela/Intervalo, Fechar e Carregar, Atualizar Tudo, Remover Outras Colunas, tipo de dados,
// Aparar, Colocar Cada Palavra em Maiúscula, filtro, Remover Duplicatas, Coluna Personalizada, Agrupar Por, Transformar Outras Colunas em Linhas).
// Socioemocionais: pensamento processual (uma receita para dados que ainda não chegaram), atenção a detalhes, antecipação, autonomia.
// Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e20_painel.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function serial(d, m, a) { return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
function dataTxt(t) { var p = String(t).split("/"); return serial(+p[0], +p[1], +p[2]); }
function num(t) { return +String(t).replace(/\./g, "").replace(",", "."); }
function brl(x) { return x.toFixed(2).replace(".", ","); }
function proper(s) { return String(s).toLowerCase().replace(/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])([a-zà-öø-ÿ])/g, function (m, p, c) { return p + c.toUpperCase(); }); }
function chave(l) { return l.map(function (x) { return typeof x === "number" ? String(Math.round(x * 1e4) / 1e4) : x == null ? "" : String(x); }).join("\u0001"); }
function multiset(V) { return V.map(chave).sort(); }
function mesmaTabela(V, E) { if (!V || !E || V.length !== E.length || !V.length || V[0].length !== E[0].length) return false; var a = multiset(V), b = multiset(E); return a.every(function (x, i) { return x === b[i]; }); }
function distintas(T) { var o = [], vistos = {}; T.forEach(function (l) { var k = chave(l); if (!vistos[k]) { vistos[k] = 1; o.push(l); } }); return o; }
function agrupa(T, jk, jv) { var o = [], ix = {}; T.forEach(function (l) { var k = l[jk]; if (!(k in ix)) { ix[k] = o.length; o.push([k, 0]); } o[ix[k]][1] += l[jv]; }); return o; }
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }

// ---------------------------------------------------------------- a padaria
var LOJAS = ["Centro", "Vila", "Jardim", "Parque", "Estação", "Matriz"];
var PRODS = ["Pão francês", "Sonho", "Broa", "Rosca", "Pão de queijo", "Bolo de fubá", "Croissant", "Biscoito", "Pão doce", "Torta de frango"];
var PRECO = { "Pão francês": 0.8, "Sonho": 6.5, "Broa": 5, "Rosca": 9.9, "Pão de queijo": 1.2, "Bolo de fubá": 25, "Croissant": 7.5, "Biscoito": 3.25, "Pão doce": 4.5, "Torta de frango": 38 };
var NOMES = ["ana souza", "bruno lima", "carla dias", "diego reis", "elisa ramos", "fábio nunes", "gisele prado", "hugo alves", "íris campos", "joão moreira", "karen lopes", "luís batista"];
var MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"];
var ABAS = [null, "MALOTE 1 CARGA", "MALOTE 2 COLUNAS", "MALOTE 3 TIPOS", "MALOTE 4 NOMES", "MALOTE 5 VÁLIDOS", "MALOTE 6 CONTA", "MALOTE 7 FECHAMENTO", "MALOTE 8 SEGREDO"];
var NRODA = 3, ORIG = "B8";
// sujeira de texto: espaços nas pontas e maiúsculas bagunçadas (sem espaço duplo no meio: o Aparar do Power Query só tira das pontas)
function suja(g, s) { var t = s; var m = g.ent(0, 3); t = m === 0 ? t.toUpperCase() : m === 1 ? t.toLowerCase() : m === 2 ? t.replace(/\b\w/g, function (c) { return c.toUpperCase(); }) : t.split("").map(function (c, i) { return i % 2 ? c.toUpperCase() : c.toLowerCase(); }).join("");
  var e = g.ent(0, 3); return (e & 1 ? "  " : "") + t + (e & 2 ? " " : ""); }
function dia(g) { var d = g.ent(1, 28); return String(d).padStart(2, "0") + "/12/2026"; }
// cabeçalho e linhas de cada malote; r = número do malote no dia (0 = o de base, 1..3 = manhã, tarde, noite)
function gera(k, g, r) {
  var n = r === 0 ? g.ent(6, 8) : g.ent(8 + 2 * r, 10 + 3 * r), base = 1000 * k + 100 * r + g.ent(0, 40), e = { r: r };
  function ped(i) { return base + i + 1; }
  if (k === 1) { e.cab = ["PEDIDO", "LOJA", "PRODUTO", "QTD", "VALOR"]; e.rows = serie(n, function (i) { var p = g.um(PRODS), q = g.ent(1, 30); return [ped(i), g.um(LOJAS), p, q, Math.round(q * PRECO[p] * 100) / 100]; }); }
  if (k === 2) {
    e.cab = ["PEDIDO", "LOJA", "OBS", "PRODUTO", "RASCUNHO", "VALOR"].concat(r >= 2 ? ["CONFERIDO POR"] : []).concat(r >= 3 ? ["OBS 2"] : []);
    e.rows = serie(n, function (i) { var p = g.um(PRODS); return [ped(i), g.um(LOJAS), g.um(["", "ok", "ver preço", "faltou troco"]), p, g.um(["", "x", "rascunho"]), Math.round(g.ent(1, 20) * PRECO[p] * 100) / 100]
      .concat(r >= 2 ? [g.um(["Lia", "Zé", "Bia", ""])] : []).concat(r >= 3 ? [g.um(["", "revisar"])] : []); });
  }
  if (k === 3) { e.cab = ["DATA", "LOJA", "PRODUTO", "VALOR"]; e.txt = [0, 3]; e.rows = serie(n, function () { var p = g.um(PRODS); return [dia(g), g.um(LOJAS), p, brl(Math.round(g.ent(1, 20) * PRECO[p] * 100) / 100)]; }); }
  if (k === 4) { e.cab = ["PEDIDO", "CLIENTE", "PRODUTO", "VALOR"]; e.rows = serie(n, function (i) { var p = g.um(PRODS); return [ped(i), suja(g, g.um(NOMES)), suja(g, p), Math.round(g.ent(1, 20) * PRECO[p] * 100) / 100]; }); }
  if (k === 5 || k === 7) {
    e.cab = ["PEDIDO", "LOJA", "STATUS", "VALOR"]; if (k === 7) e.txt = [3];
    var L = serie(n, function (i) { var p = g.um(PRODS), v = Math.round(g.ent(1, 20) * PRECO[p] * 100) / 100, lj = g.um(LOJAS.slice(0, 4)); return [ped(i), k === 7 ? suja(g, lj) : lj, g.r() < 0.25 ? "CANCELADO" : "OK", k === 7 ? brl(v) : v]; });
    if (!L.some(function (l) { return l[2] === "CANCELADO"; })) L[g.ent(0, n - 1)][2] = "CANCELADO";
    var dups = g.ent(2, 3); for (var d = 0; d < dups; d++) { var x = L[g.ent(0, L.length - 1)]; L.splice(g.ent(0, L.length), 0, x.slice()); }
    if (!L.some(function (l, i) { return l[2] === "CANCELADO" && L.indexOf(l) === i && L.some(function (m, j) { return j !== i && m.join("|") === l.join("|"); }); })) { var c0 = L.filter(function (l) { return l[2] === "CANCELADO"; })[0]; L.push(c0.slice()); }
    e.rows = L;
  }
  if (k === 6) { e.cab = ["PEDIDO", "PRODUTO", "QTD", "PREÇO"]; e.rows = serie(n, function (i) { var p = g.um(PRODS); return [ped(i), p, g.ent(1, 30), PRECO[p]]; }); }
  if (k === 8) {
    var nm = 3 + r, lj = g.emb(LOJAS.slice()).slice(0, Math.min(6, 3 + r));
    e.cab = ["LOJA"].concat(MESES.slice(0, nm)); e.rows = lj.map(function (x) { return [x].concat(serie(nm, function () { return g.ent(20, 300) * 10; })); });
  }
  return e;
}
// o fechamento certo (m = uma armadilha, para o diagnóstico)
function calc(k, e, m) {
  var L = e.rows;
  if (k === 1) return L;
  if (k === 2) { if (m === "removeu") { var drop = [2, 4]; return L.map(function (l) { return l.filter(function (x, j) { return drop.indexOf(j) < 0; }); }); } return L.map(function (l) { return [l[0], l[1], l[3], l[5]]; }); }
  if (k === 3) return L.map(function (l) { return [m === "semData" ? l[0] : dataTxt(l[0]), l[1], l[2], m === "semValor" ? l[3] : num(l[3])]; });
  if (k === 4) return L.map(function (l) { var f = function (s) { return m === "soAparar" ? s.trim() : m === "soProper" ? proper(s) : proper(s.trim()); };
    return [l[0], f(l[1]), m === "soCliente" ? l[2] : f(l[2]), l[3]]; });
  if (k === 5) return m === "soFiltro" ? L.filter(function (l) { return l[2] !== "CANCELADO"; }) : m === "soDup" ? distintas(L) : distintas(L).filter(function (l) { return l[2] !== "CANCELADO"; });
  if (k === 6) return L.map(function (l) { return l.concat([m === "soma" ? l[2] + l[3] : l[2] * l[3]]); });
  if (k === 7) {
    var V = m === "comCancel" ? distintas(L) : m === "comDup" ? L.filter(function (l) { return l[2] !== "CANCELADO"; }) : distintas(L).filter(function (l) { return l[2] !== "CANCELADO"; });
    return agrupa(V.map(function (l) { return [m === "semLimpar" ? l[1] : proper(l[1].trim()), num(l[3])]; }), 0, 1).map(function (x) { return [x[0], Math.round(x[1] * 100) / 100]; });
  }
  var o = [], nm = m === "selecionadas" ? 3 : e.cab.length - 1;
  if (m === "selecionadas") { L.forEach(function (l) { for (var j = 1; j <= 3; j++) o.push([l[0]].concat(l.slice(4)).concat([e.cab[j], l[j]])); }); return o; }
  L.forEach(function (l) { for (var j = 1; j <= nm; j++) o.push([l[0], e.cab[j], l[j]]); }); return o;
}
var CABE = [null, ["PEDIDO", "LOJA", "PRODUTO", "QTD", "VALOR"], ["PEDIDO", "LOJA", "PRODUTO", "VALOR"], ["DATA", "LOJA", "PRODUTO", "VALOR"], ["PEDIDO", "CLIENTE", "PRODUTO", "VALOR"],
  ["PEDIDO", "LOJA", "STATUS", "VALOR"], ["PEDIDO", "PRODUTO", "QTD", "PREÇO", "TOTAL"], ["LOJA", "TOTAL"], ["LOJA", "MÊS", "VALOR"]];
var MODS = [null, [], ["removeu"], ["semData", "semValor"], ["soAparar", "soProper", "soCliente"], ["soFiltro", "soDup"], ["soma"], ["comCancel", "comDup", "semLimpar"], ["selecionadas"]];
// um malote serve se cada armadilha dá outro fechamento
function maloteBom(k, e) { var E = calc(k, e, null); return MODS[k].every(function (m) { if (k === 2 && m === "removeu" && e.r < 2) return true; if (k === 8 && e.r < 1) return true; return !mesmaTabela(calc(k, e, m), E); }); }
function umMalote(k, g, r) { for (var t = 0; t < 400; t++) { var e = gera(k, g, r); if (maloteBom(k, e)) { e.esp = calc(k, e, null); return e; } } throw new Error("malote impossível na fase " + k); }
var TXT = [null, "chegou o malote com mais pedidos", "o malote veio com mais pedidos e, à tarde, com colunas novas", "chegaram datas e valores novos, ainda como texto",
  "os nomes chegaram sujos de outro jeito", "chegaram cancelados e repetidos novos", "chegaram pedidos novos", "o malote do fechamento chegou", "chegou o relatório com um mês novo"];
var QUANDO = ["base", "manhã", "tarde", "noite"];
function malotes(k, g) { return serie(NRODA, function (i) { var e = umMalote(k, g, i + 1); e.txt = "Malote da " + QUANDO[i + 1] + ": " + TXT[k]; return e; }); }
function mundo(U) { var f = [null]; for (var k = 1; k <= 8; k++) { f[k] = umMalote(k, Sorte("MALOTE|" + U + "|base|" + k), 0); f[k].txt = "Malote de base"; } return { f: f }; }

// ---------------------------------------------------------------- o juiz
// ✅ fechamento certo · ⚠️ a receita não atualizou (ou deu erro) · 📦 o fechamento saiu errado
function status(e, r) {
  if (!r || !r.V) return "erro";
  if (mesmaTabela(r.V, e.esp)) return "certo";
  return r.parado || r.V.some(function (l) { return l.some(eErro); }) ? "erro" : "errado";
}
var FICHA = [null,
  [["consulta", "Existe uma consulta carregada numa tabela", 1], ["resultado", "A tabela carregada é igual à Malote1", 1], ["noite", "Os 3 malotes do dia chegaram pela atualização", 1], ["nomes", "As colunas têm os nomes da origem", 0]],
  [["consulta", "Existe uma consulta carregada numa tabela", 1], ["resultado", "Ficaram só PEDIDO, LOJA, PRODUTO e VALOR", 1], ["noite", "Os 3 malotes, inclusive os que trouxeram colunas novas", 1], ["nomes", "As colunas têm os nomes da origem", 0]],
  [["consulta", "Existe uma consulta carregada numa tabela", 1], ["resultado", "DATA é data e VALOR é número", 1], ["noite", "Os 3 malotes chegaram com datas e valores de verdade", 1], ["nomes", "As colunas têm os nomes da origem", 0]],
  [["consulta", "Existe uma consulta carregada numa tabela", 1], ["resultado", "CLIENTE e PRODUTO limpos (aparados e com cada palavra em maiúscula)", 1], ["noite", "Os 3 malotes saíram com os nomes limpos", 1], ["nomes", "As colunas têm os nomes da origem", 0]],
  [["consulta", "Existe uma consulta carregada numa tabela", 1], ["resultado", "Sem CANCELADO e sem linhas repetidas", 1], ["noite", "Os 3 malotes saíram só com os pedidos válidos", 1], ["nomes", "As colunas têm os nomes da origem", 0]],
  [["consulta", "Existe uma consulta carregada numa tabela", 1], ["resultado", "A coluna TOTAL é QTD × PREÇO", 1], ["noite", "Os 3 malotes saíram com o TOTAL certo", 1], ["nomes", "A coluna nova se chama TOTAL", 0]],
  [["consulta", "Existe uma consulta carregada numa tabela", 1], ["resultado", "Uma linha por loja (nome limpo) com o total dos pedidos válidos", 1], ["noite", "Os 3 fechamentos do dia bateram", 1], ["nomes", "As colunas se chamam LOJA e TOTAL", 0]],
  [["consulta", "Existe uma consulta carregada numa tabela", 1], ["resultado", "Uma linha por loja e mês, com o valor", 1], ["noite", "Os 3 relatórios, inclusive os que trouxeram meses novos", 1]]];
var DICAS = [null,
  { parado: "A tabela carregada não mudou quando o malote chegou. Ela veio do Power Query? Dados › Consultas e Conexões tem a consulta? Atualize com Ctrl+Alt+F5.",
    gen: "Clique na Malote1 › Dados › Da Tabela/Intervalo › Fechar e Carregar. Quando o malote mudar: Ctrl+Alt+F5." },
  { removeu: "Chegou uma coluna nova e ela passou: a receita tirou OBS e RASCUNHO pelo nome. Selecione as colunas que FICAM e use Remover Outras Colunas.",
    parado: "A tabela carregada não mudou com o malote novo. Atualize com Ctrl+Alt+F5 (ou veja se a consulta deu erro em Consultas e Conexões).",
    gen: "Selecione PEDIDO, LOJA, PRODUTO e VALOR (Ctrl+clique) › Remover Colunas › Remover Outras Colunas." },
  { semData: "A DATA continua texto (\"05/12/2026\" alinhado à esquerda). Ícone ABC do título › Data.",
    semValor: "O VALOR continua texto (\"12,50\"). Ícone ABC do título › Número Decimal.",
    parado: "A tabela carregada não mudou com o malote novo. Atualize com Ctrl+Alt+F5.",
    gen: "DATA › tipo Data e VALOR › tipo Número Decimal (o ícone no título de cada coluna)." },
  { soAparar: "Os espaços saíram, mas a maiúscula continua bagunçada. Depois do Aparar: Formatar › Colocar Cada Palavra Em Maiúscula.",
    soProper: "A maiúscula ficou certa, mas sobrou espaço nas pontas. Formatar › Aparar.",
    soCliente: "Só uma das colunas foi limpa. Selecione CLIENTE e PRODUTO (Ctrl+clique) antes de Aparar e de Colocar Cada Palavra Em Maiúscula.",
    parado: "A tabela carregada não mudou com o malote novo. Atualize com Ctrl+Alt+F5.",
    gen: "Selecione CLIENTE e PRODUTO › Transformar › Formatar › Aparar › e Colocar Cada Palavra Em Maiúscula." },
  { soFiltro: "Os CANCELADO saíram, mas sobraram linhas repetidas (o malote veio reenviado). Ctrl+A › Remover Linhas › Remover Duplicatas.",
    soDup: "Os repetidos saíram, mas os CANCELADO continuam. Seta do título STATUS › desmarque CANCELADO.",
    parado: "A tabela carregada não mudou com o malote novo. Atualize com Ctrl+Alt+F5.",
    gen: "Filtre STATUS sem CANCELADO e, com tudo selecionado (Ctrl+A), Remover Duplicatas." },
  { soma: "O TOTAL saiu como QTD + PREÇO. A conta é multiplicação: =[QTD]*[PREÇO].",
    parado: "A tabela carregada não mudou com o malote novo. Atualize com Ctrl+Alt+F5.",
    gen: "Adicionar Coluna › Coluna Personalizada › TOTAL = [QTD]*[PREÇO]." },
  { comCancel: "O total de alguma loja saiu alto demais: os pedidos CANCELADO entraram na soma. Filtre STATUS antes de agrupar.",
    comDup: "O total saiu alto demais: os pedidos repetidos foram somados duas vezes. Remover Duplicatas antes de agrupar.",
    semLimpar: "A mesma loja apareceu em várias linhas (\"  centro\", \"CENTRO\"…): o nome não foi limpo antes de agrupar. Aparar e Colocar Cada Palavra Em Maiúscula em LOJA.",
    parado: "A tabela carregada não mudou com o malote novo. Atualize com Ctrl+Alt+F5.",
    gen: "LOJA: Aparar e Maiúscula · VALOR: Número Decimal · STATUS sem CANCELADO · Remover Duplicatas · Agrupar Por LOJA, Soma de VALOR." },
  { selecionadas: "O mês novo ficou de fora: a receita transformou só as colunas JAN, FEV e MAR. Selecione a LOJA e use Transformar OUTRAS Colunas em Linhas.",
    parado: "A tabela carregada não mudou com o relatório novo. Atualize com Ctrl+Alt+F5.",
    gen: "Clique em LOJA › Transformar › Transformar Outras Colunas em Linhas." }];
function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function quem(k) { return FASES[k].quem; }
function linhaTxt(l) { if (!l) return "nada"; return l.map(function (x) { return x === "" || x == null ? "(vazio)" : typeof x === "number" ? String(Math.round(x * 100) / 100).replace(".", ",") : String(x); }).join(" · "); }
// pré: { consulta: true/false/null (null = o Excel não informa), tabs: [{nome, cab, V}] }; o resultado é a tabela igual ao fechamento de base
function julga(k, X) {
  var P = X.pre, Q = quem(k), res = {}, E0 = X.base.esp, achou = P.tabs.filter(function (t) { return mesmaTabela(t.V, E0); })[0];
  res.consulta = P.consulta === false ? [false, Q + ": \"Não achei nenhuma consulta carregada numa tabela. Clique na Tabela Malote" + k + " › Dados › Da Tabela/Intervalo, faça os passos e termine com Fechar e Carregar.\""] : [true];
  if (achou) res.resultado = [true];
  else {
    var tag = null, perto = null;
    P.tabs.forEach(function (t) { MODS[k].forEach(function (m) { if (!tag && mesmaTabela(t.V, calc(k, X.base, m))) { tag = m; perto = t; } }); });
    if (!perto) perto = P.tabs.filter(function (t) { return /malote/i.test(t.nome); })[0] || P.tabs[P.tabs.length - 1];
    res.resultado = [false, Q + ": \"" + (perto ? "A tabela " + perto.nome + " tem " + perto.V.length + " linhas e " + (perto.V[0] || []).length + " colunas (a 1ª: " + linhaTxt(perto.V[0]) + "), e o fechamento pede " + E0.length + " linhas e " + E0[0].length + " colunas (a 1ª: " + linhaTxt(E0[0]) + "). " : "Ainda não há nenhuma tabela carregada pela consulta. ") + (DICAS[k][tag] || DICAS[k].gen) + "\""];
  }
  FICHA[k].forEach(function (x) { if (!x[2]) res[x[0]] = [!!achou && (achou.cab || []).map(function (c) { return String(c).trim().toUpperCase(); }).join("|") === CABE[k].join("|")]; });
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && status(e, X.res[i]) !== "certo") i0 = i; });
    res.noite = i0 < 0 ? [true] : [false, porque(k, X.ev[i0], X.res[i0])];
  }
  return ficha(k, res);
}
function porque(k, e, r) {
  var V = r && r.V, tag = null;
  if (!V) tag = "leitura"; else if (r.parado) tag = "parado";
  if (!tag) MODS[k].forEach(function (m) { if (!tag && mesmaTabela(V, calc(k, e, m))) tag = m; });
  var dica = DICAS[k][tag] || (tag === "leitura" ? "O PALCO não achou a tabela carregada" + (r && r.err ? " (" + r.err + ")" : "") + ". Ela foi apagada ou renomeada?" : DICAS[k].gen);
  var mostrou = !V ? "nada" : V.length + " linhas e " + (V[0] || []).length + " colunas (a 1ª: " + linhaTxt(V[0]) + ")";
  return quem(k) + ": \"" + e.txt + ". A receita carregou " + mostrou + " e o fechamento pedia " + e.esp.length + " linhas e " + e.esp[0].length + " colunas (a 1ª: " + linhaTxt(e.esp[0]) + "). " + dica + "\"";
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}
// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "O PRIMEIRO MALOTE", ic: "📥", cor: "#1B4F72", quem: "Gerente Sônia", regra: "Traga a Malote1 pelo Power Query e carregue; quando chegar malote novo, Atualizar Tudo traz os pedidos novos.",
    faz: "Clique na Tabela Malote1 › Dados › Da Tabela/Intervalo › Fechar e Carregar. Depois aperte 📬 RECEBER OS MALOTES e, a cada malote, Ctrl+Alt+F5.",
    brief: "Oi! Sou a Sônia, gerente da Padaria Pão da Serra. As lojas mandam um malote de pedidos três vezes por dia, e hoje alguém copia e cola tudo à mão. Quero uma consulta ligada à tabela do malote: chegou malote novo, apertou Atualizar, o relatório se refaz.",
    ex: ["Trazer a tabela Vendas para o Power Query e carregar numa aba nova.", "Dados › Da Tabela/Intervalo › Página Inicial › Fechar e Carregar · amanhã: Ctrl+Alt+F5", "Copiar e colar fica velho no dia seguinte. A consulta fica ligada à origem."],
    trab: "No trabalho: o relatório que chega toda semana e você monta de novo à mão. Uma consulta monta sozinha." },
  { nome: "SÓ AS COLUNAS CERTAS", ic: "✂️", cor: "#117A65", quem: "Gerente Sônia", regra: "O relatório fica só com PEDIDO, LOJA, PRODUTO e VALOR, mesmo quando o malote trouxer colunas novas.",
    faz: "Na consulta da Malote2: selecione PEDIDO, LOJA, PRODUTO e VALOR (Ctrl+clique) › Remover Colunas › Remover Outras Colunas › Fechar e Carregar.",
    brief: "O malote vem com colunas de rascunho que ninguém usa. E cada loja inventa uma coluna nova de vez em quando. O relatório tem que ter só as quatro colunas que importam, aconteça o que acontecer.",
    ex: ["Ficar só com NOME e E-MAIL numa lista de cadastro.", "Ctrl+clique em NOME e E-MAIL › Remover Colunas › Remover Outras Colunas", "Remover Colunas tira as que você marcou. Remover OUTRAS guarda as que você marcou, e por isso aguenta coluna nova."],
    trab: "No trabalho: sistemas que exportam 40 colunas quando você usa 5, e mudam a exportação sem avisar." },
  { nome: "NÚMEROS E DATAS DE VERDADE", ic: "🔣", cor: "#6C3483", quem: "Analista Breno", regra: "DATA vira Data e VALOR vira Número Decimal, para dar para somar e filtrar por dia.",
    faz: "Na consulta da Malote3: ícone ABC de DATA › Data; ícone ABC de VALOR › Número Decimal › Fechar e Carregar.",
    brief: "Sou o Breno, analista. O sistema das lojas exporta tudo como texto: a data vem \"05/12/2026\" e o valor vem \"12,50\". Eu não consigo somar nem filtrar por mês. A receita tem que transformar cada malote em números e datas de verdade.",
    ex: ["Uma coluna PREÇO com \"3,99\" como texto.", "Ícone ABC do título PREÇO › Número Decimal", "Texto alinhado à esquerda é o sinal: não soma. Com o tipo certo, 3,99 vira um número."],
    trab: "No trabalho: extratos de banco, relatórios de sistema e CSV, que quase sempre chegam como texto." },
  { nome: "NOMES LIMPOS", ic: "🔤", cor: "#B9770E", quem: "Analista Breno", regra: "CLIENTE e PRODUTO sem espaço nas pontas e com cada palavra em maiúscula.",
    faz: "Na consulta da Malote4: selecione CLIENTE e PRODUTO › Transformar › Formatar › Aparar e depois Colocar Cada Palavra Em Maiúscula › Fechar e Carregar.",
    brief: "Cada atendente digita de um jeito: \"  ANA souza\", \"ana SOUZA \". No relatório parece que são clientes diferentes. A receita tem que padronizar os nomes de cada malote.",
    ex: ["Uma coluna CIDADE com \"  SUZANO\" e \"suzano \".", "Transformar › Formatar › Aparar · Formatar › Colocar Cada Palavra Em Maiúscula", "Aparar tira só os espaços das pontas. A maiúscula é outra etapa."],
    trab: "No trabalho: cadastros digitados à mão, nomes de fornecedor, de produto, de cidade." },
  { nome: "SÓ OS VÁLIDOS", ic: "🧹", cor: "#7D6608", quem: "Gerente Sônia", regra: "O relatório não tem pedido CANCELADO nem pedido repetido.",
    faz: "Na consulta da Malote5: seta de STATUS › desmarque CANCELADO; Ctrl+A › Remover Linhas › Remover Duplicatas › Fechar e Carregar.",
    brief: "Quando a internet cai, a loja reenvia o malote e os pedidos chegam repetidos. E pedido cancelado não pode entrar na conta do dia. A receita tem que limpar os dois casos em todo malote.",
    ex: ["Tirar os pedidos DEVOLVIDO e as linhas duplicadas de uma lista de vendas.", "Seta de SITUAÇÃO › desmarque DEVOLVIDO · Ctrl+A › Remover Duplicatas", "Se você selecionar só uma coluna, o Remover Duplicatas olha só ela."],
    trab: "No trabalho: exportações que repetem linhas, pedidos estornados, cadastros duplicados." },
  { nome: "A CONTA DO PEDIDO", ic: "➕", cor: "#922B21", quem: "Analista Breno", regra: "Cada pedido ganha a coluna TOTAL = QTD × PREÇO.",
    faz: "Na consulta da Malote6: Adicionar Coluna › Coluna Personalizada › nome TOTAL › =[QTD]*[PREÇO] › Fechar e Carregar.",
    brief: "O malote traz a quantidade e o preço, mas não o total de cada pedido. Eu fazia uma fórmula ao lado e esquecia de copiar para as linhas novas. Na receita, a coluna é calculada em todo malote.",
    ex: ["O valor com desconto de 10% numa lista de preços.", "Adicionar Coluna › Coluna Personalizada › =[PREÇO]*0,9", "As colunas vão entre colchetes. A conta é feita em cada linha, inclusive nas que chegarem amanhã."],
    trab: "No trabalho: total do pedido, comissão, imposto, prazo: colunas calculadas que não podem faltar." },
  { nome: "O FECHAMENTO DO DIA", ic: "🧮", cor: "#1F618D", quem: "Gerente Sônia", regra: "Uma linha por loja (nome limpo), com o total dos pedidos válidos (sem CANCELADO e sem repetidos).",
    faz: "Na consulta da Malote7: LOJA (Aparar + Maiúscula), VALOR (Número Decimal), STATUS sem CANCELADO, Remover Duplicatas, Agrupar Por LOJA › Soma de VALOR (nome TOTAL) › Fechar e Carregar.",
    brief: "Agora é para valer: o malote do fechamento chega sujo de todos os jeitos, e eu preciso de uma linha por loja com o total do dia. Junte tudo o que você fez hoje numa receita só.",
    ex: ["O total de vendas por vendedor, a partir de uma lista suja.", "… limpar o nome › tipo › filtrar › duplicatas › Agrupar Por VENDEDOR, Soma de VALOR", "A ordem importa: limpe o nome ANTES de agrupar, senão \"centro\" e \"Centro\" viram duas lojas."],
    trab: "No trabalho: o fechamento do dia, da semana, do mês, que se refaz com um clique." },
  { nome: "O MÊS QUE CHEGA", ic: "🔄", cor: "#B7950B", quem: "Analista Breno", regra: "O relatório vira uma linha por loja e mês, e aguenta mês novo chegando.",
    faz: "Na aba MALOTE 8 SEGREDO: consulta da Malote8 › clique em LOJA › Transformar › Transformar Outras Colunas em Linhas › Fechar e Carregar.",
    brief: "Segredo da padaria: o financeiro manda o relatório \"deitado\", um mês por coluna, e todo mês chega uma coluna nova. Para filtrar e somar, eu preciso dele \"em pé\": uma linha por loja e mês.",
    ex: ["Um quadro com ALUNO, PROVA1, PROVA2, PROVA3.", "Clique em ALUNO › Transformar › Transformar Outras Colunas em Linhas", "Com OUTRAS colunas, a PROVA4 que chegar também desce. Selecionando as provas, a nova fica de fora."],
    trab: "No trabalho: planilhas com um mês, uma loja ou um produto por coluna, que não dão para filtrar nem somar direito." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Sônia: \"A sua tabela veio do Power Query ou foi colada? Em Dados › Consultas e Conexões, ela aparece? O que acontece com ela no Ctrl+Alt+F5?\"",
  "Sônia: \"Se amanhã chegar uma coluna CONFERIDO POR, a sua receita tira ela? Você disse quais colunas SAEM ou quais FICAM?\"",
  "Breno: \"Olhe o ícone do título de DATA e de VALOR no editor. É ABC, 1.2 ou o calendário?\"",
  "Breno: \"Depois da sua receita, \\\"  ANA souza\\\" vira o quê? Ainda sobra espaço? E a coluna PRODUTO, você limpou também?\"",
  "Sônia: \"Conte as linhas do pedido repetido no malote. Quantas sobram no seu relatório? E o CANCELADO?\"",
  "Breno: \"Para 3 sonhos de 6,50, quanto dá o TOTAL? A sua coluna mostra isso?\"",
  "Sônia: \"Quantas lojas o seu fechamento mostra? \\\"centro\\\" e \\\"Centro\\\" aparecem separadas? Os cancelados entraram na soma?\"",
  "Breno: \"Se chegar o mês ABR, ele desce para as linhas ou fica como coluna? Você selecionou os meses ou a LOJA?\""];

if (PALCO.teste) PALCO.teste.malote = { PISTAS: PISTAS, mundo: mundo, malotes: malotes, umMalote: umMalote, gera: gera, calc: calc, julga: julga, resumo: resumo, status: status, porque: porque,
  Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABAS: ABAS, MODS: MODS, DICAS: DICAS, VALOR: VALOR, TOTAL: TOTAL, mesmaTabela: mesmaTabela, CABE: CABE, proper: proper, num: num, dataTxt: dataTxt };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function campainha() { tom(1046, 0.15, 0.04, "triangle"); tom(1318, 0.25, 0.04, "triangle", 0.16); }
function carimbo() { tom(160, 0.12, 0.06, "square"); }
function erra() { tom(330, 0.25, 0.04, "sawtooth"); tom(247, 0.3, 0.04, "sawtooth", 0.22); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".ml-padaria{position:relative;background:linear-gradient(180deg,#3E2723,#5D4037);border:3px solid #FFB74D;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".ml-ests{display:flex;justify-content:space-between}.ml-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#4E342E;border:2px solid #8D6E63;font-size:16px;line-height:1.1;color:#fff;transition:all .4s}" +
  ".ml-est small{display:block;font-size:9px;color:#D7CCC8;font-weight:700}.ml-est.ok{background:#E65100;border-color:#FFB74D}.ml-est.pul{opacity:.45}.ml-est.atual{border-color:#FFB74D;box-shadow:0 0 0 2px #FFB74D}" +
  ".ml-rota{display:grid;gap:4px;margin-top:8px}.ml-pt{height:34px;border-radius:6px;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;font-size:13px;color:#fff;font-weight:700;transition:all .35s}" +
  ".ml-pt.vem{animation:mlBalanca .6s ease-in-out infinite}.ml-pt.certo{background:rgba(129,199,132,.5)}.ml-pt.erro{background:rgba(160,160,160,.45);animation:mlTreme .35s 3}.ml-pt.errado{background:rgba(229,57,53,.5);animation:mlTreme .35s 3}" +
  "@keyframes mlBalanca{50%{transform:translateY(-3px)}}@keyframes mlTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".ml-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.ml-plac span{background:rgba(0,0,0,.35);border-radius:6px;padding:2px 6px}" +
  ".ml-esp{background:#FFF8E1;color:#3E2723;border:2px dashed #FFB74D;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;text-align:center}.ml-esp b{font-size:16px}" +
  ".ml-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.ml-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".ml-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.ml-ficha i{font-style:normal;width:16px}.ml-ficha span{flex:1}.ml-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.ml-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".ml-balao{background:#FFF3E0;color:#1B2631;border-left:5px solid #E65100;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.ml-balao.pr{background:#FDEDEC;border-color:#922B21}.ml-balao.ok{background:#EAFAF1;border-color:#1E8449}.ml-balao.ar{background:#3E2723;color:#FFE0B2;border-color:#FFB74D}" +
  ".ml-pauta{background:#F4F6F7;border-left:5px solid #FFB74D;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.ml-pauta b{display:block;font-size:11px;color:#E65100;letter-spacing:.5px}.ml-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".ml-ex{background:#3E2723;color:#FFE0B2;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".ml-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.ml-ctl button{padding:6px 8px;font-size:12px}.ml-ctl button.roda{background:#FFB74D;color:#3E2723;font-weight:800}.ml-ctl button[disabled]{opacity:.45}" +
  ".ml-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("malote21css")) { var s = document.createElement("style"); s.id = "malote21css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "✅", erro: "⚠️", errado: "📦" };
var DO_PALCO = /^(Feira|Origem\d+|Precos\d+|Pista\d+|Apoio\d+|Malote\d+)$/i;

return function malote(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_malote21_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true, D: null, voltas: 0, saida: {} };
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

  // ============================================================ EXCEL: a aba de cada malote (a Tabela MaloteN é a origem)
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k, linha2) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:N1").format.fill.color = "#3E2723"; g("B1").values = [["📬 PADARIA PÃO DA SERRA · O MALOTE DAS LOJAS · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]];
    g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#FFB74D"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · " + linha2]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  // escreve o malote na Tabela MaloteN (cria na 1ª vez; depois troca as linhas e as colunas: a consulta lê a Tabela pelo nome)
  async function poeMalote(ctx, ws, k, e) {
    var nome = "Malote" + k, nc = e.cab.length, n = e.rows.length, c1 = String.fromCharCode(65 + 1 + nc - 1), rng = "B8:" + c1 + (8 + n);
    var t = ws.tables.getItemOrNullObject(nome); await ctx.sync();
    ws.getRange("B9:M80").numberFormat = serie(72, function () { return serie(12, function () { return "General"; }); });
    (e.txt || []).forEach(function (j) { var L = String.fromCharCode(66 + j); ws.getRange(L + "9:" + L + (8 + n)).numberFormat = serie(n, function () { return ["@"]; }); });
    if (t.isNullObject) {
      ws.getRange(rng).values = [e.cab].concat(e.rows);
      var nt = ws.tables.add(ws.getRange(rng), true); nt.name = nome; nt.style = "TableStyleMedium10";
    } else { // troca tudo num lote só (a consulta não chega a ver a tabela pela metade): esvazia, redimensiona, limpa a área antiga e escreve o malote novo
      var velho = t.getRange(); velho.load("address"); await ctx.sync();
      t.getDataBodyRange().clear("Contents");
      t.resize(ws.getRange(rng));
      ws.getRange(String(velho.address).split("!").pop()).clear("Contents");
      ws.getRange(rng).values = [e.cab].concat(e.rows);
    }
    await ctx.sync();
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), e0 = D.f[k];
      function g(a) { return ws.getRange(a); }
      topoAba(ws, k, "cozinheiro(a) de dados. Grave a receita no Power Query (a origem é a Tabela Malote" + k + ") e aperte 📬 RECEBER OS MALOTES no PALCO.");
      g("B5").values = [["A Tabela Malote" + k + " é do PALCO: ele troca o malote (mais linhas, e às vezes colunas novas). O resultado da sua consulta vai para outra aba: o PALCO procura ali o fechamento."]];
      g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("B7").values = [["📋 Tabela Malote" + k + " (origem)"]]; g("B7").format.font.bold = true; g("B7").format.font.color = "#1F618D";
      g("A:A").format.columnWidth = 10; g("B:M").format.columnWidth = 92;
      await ctx.sync();
      await poeMalote(ctx, ws, k, e0);
      g("B9").select(); await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange("B9").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: as consultas e as tabelas carregadas
  async function leTudo(ctx) {
    var T = ctx.workbook.tables; T.load("items/name"); await ctx.sync();
    var L = T.items.filter(function (t) { return !DO_PALCO.test(t.name); }).map(function (t) { var b = t.getDataBodyRange(), h = t.getHeaderRowRange(); b.load("values"); h.load("values"); return { nome: t.name, b: b, h: h }; });
    await ctx.sync();
    var qs = null;
    try { var Qs = ctx.workbook.queries; Qs.load("items/name,items/loadedTo,items/refreshDate"); await ctx.sync();
      qs = Qs.items.map(function (q) { return { nome: q.name, onde: q.loadedTo, quando: q.refreshDate ? new Date(q.refreshDate).getTime() : 0 }; }); } catch (e) { qs = null; }
    return { tabs: L.map(function (x) { return { nome: x.nome, cab: x.h.values[0], V: x.b.values }; }), qs: qs };
  }
  async function le() { return Excel.run(async function (ctx) { var x = await leTudo(ctx); return { tabs: x.tabs, qs: x.qs, consulta: x.qs ? x.qs.some(function (q) { return String(q.onde).toLowerCase() === "table"; }) : null }; }); }
  function ultima(qs) { return qs ? qs.reduce(function (m, q) { return Math.max(m, q.quando || 0); }, 0) : 0; }
  // entrega um malote e espera a atualização (o PALCO tenta Atualizar Tudo; se o Excel não deixar, o aluno aperta Ctrl+Alt+F5)
  async function entrega(k, e, nomeSaida, aviso, limite) {
    var res = { k: k }, antes = null, t0 = Date.now();
    try {
      await Excel.run(async function (ctx) {
        var x = await leTudo(ctx); antes = { q: ultima(x.qs), V: ((x.tabs.filter(function (t) { return t.nome === nomeSaida; })[0]) || {}).V };
        await poeMalote(ctx, ctx.workbook.worksheets.getItem(ABAS[k]), k, e);
        try { ctx.workbook.dataConnections.refreshAll(); await ctx.sync(); } catch (er) {}
      });
      var avisou = false, mudou = 0;
      while (Date.now() - t0 < (limite || 60000)) {
        await dorme(700);
        var y = await Excel.run(async function (ctx) { return leTudo(ctx); });
        var tab = y.tabs.filter(function (t) { return t.nome === nomeSaida; })[0] || y.tabs.filter(function (t) { return mesmaTabela(t.V, e.esp); })[0];
        res.V = tab ? tab.V : null; res.nome = tab ? tab.nome : null;
        if (tab && mesmaTabela(tab.V, e.esp)) { res.parado = false; break; }
        var atualizou = ultima(y.qs) > (antes.q || 0) || (tab && antes.V && JSON.stringify(tab.V) !== JSON.stringify(antes.V));
        if (atualizou) { if (!mudou) mudou = Date.now(); else if (Date.now() - mudou > 1500) { res.parado = false; break; } }
        if (!avisou && Date.now() - t0 > 4000) { avisou = true; aviso(); }
        res.parado = true;
      }
    } catch (er) { res.err = String(er.message || er); }
    return res;
  }

  // ============================================================ painel
  function padariaHTML(k, n) {
    return '<div class="ml-padaria" id="padaria"><div class="ml-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="ml-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="ml-rota" id="rota" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="ml-pt" id="pt' + i + '">📬 ' + QUANDO[i + 1] + "</div>"; }).join("") + '</div><div class="ml-plac" id="plac"></div>' : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DA RECEITA") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O MALOTE <span>DAS LOJAS</span>") +
      '<div class="topo"><div class="sub" style="margin:0">📬 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + padariaHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Padaria Pão da Serra · você grava as receitas dos malotes</div><div class="ml-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (MALOTE 1 a MALOTE 7) com a Tabela de origem (Malote1 a Malote7). Você faz a consulta no Power Query a partir dela e carrega o resultado (ele vai para uma aba nova).</li>" +
        "<li>Aperte 📬 RECEBER OS MALOTES. Primeiro a equipe confere se existe consulta e se o resultado já está certo para o malote de base.</li>" +
        "<li>O PALCO não confere resposta: ele ENTREGA 3 MALOTES NOVOS (manhã, tarde e noite), com mais linhas e sujeiras novas. A cada um, aperte Ctrl+Alt+F5 (Atualizar Tudo). ✅ fechamento certo · ⚠️ não atualizou · 📦 o fechamento saiu errado.</li>" +
        "<li>Errou: a equipe diz qual malote, o tamanho e a 1ª linha que a receita carregou e o que o fechamento pedia, e faz uma pergunta (−5% da fase). Pista −10.</li><li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O MÊS QUE CHEGA</b><small>vale ' + BONUS + " pts · depois da fase 7 · o relatório deitado vira em pé</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Gerente Sônia: \"Bem-vindo(a) à Padaria Pão da Serra. As lojas mandam malotes de pedidos três vezes por dia, e cada um chega sujo de um jeito. Não quero ninguém arrumando à mão: grave a receita de cada malote no Power Query uma vez só. Eu entrego os malotes e vejo se o fechamento sai certo só com o Atualizar Tudo.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="ml-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Essa receita já aguentou os malotes do dia. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="ml-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="ml-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="ml-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="ml-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">📬 IR PARA O MALOTE</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
  }

  // ============================================================ A COZINHA: gravar a receita e 📬 RECEBER OS MALOTES
  async function sala(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo a cozinha…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var botao = "📬 RECEBER OS MALOTES";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">📬 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + padariaHTML(k, NRODA) +
      '<div class="ml-esp" id="esp" style="display:none"></div>' +
      '<div class="ml-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + " · TABELA Malote" + k + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="ml-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="ml-balao" id="bal">Grave a receita no Power Query a partir da Tabela Malote' + k + ", carregue o resultado e aperte " + botao + ".</div>" +
      '<div class="ml-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="ml-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "ml-balao " + (q || ""); b.textContent = t; } }
    function espera(t) { var el = document.getElementById("esp"); if (el) { el.style.display = t ? "" : "none"; el.innerHTML = t || ""; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "ml-pt " + (cls || ""); n.textContent = ic + " " + QUANDO[i + 1]; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>✅ " + p.certo + "</span><span>⚠️ " + p.erro + "</span><span>📦 " + p.errado + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Sônia deixou esse malote para amanhã (vale 0). Vamos à próxima fase.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("A cozinha travou: " + e.message + ". Tente de novo.", "pr"); }
      espera(""); ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, naEntrega) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); erra();
      fala((naEntrega ? "📦 O fechamento saiu errado.\n" : "🔎 A equipe não abriu o malote.\n") + S.falha.why, "pr");
      log((naEntrega ? "📦 nos malotes · " : "🔎 conferência · ") + "✗ " + S.falha.t);
    }
    function vence(J, txt) {
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino(); mostraFicha(J);
      fala(seg ? "⭐ SEGREDO DA PADARIA: Transformar OUTRAS Colunas em Linhas guarda a coluna que fica (LOJA) e desce todas as outras, inclusive as que ainda vão chegar. A receita aguenta o mês novo. +" + BONUS + " pts"
        : "🏆 Fase " + k + " concluída: " + txt + " Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "fase " + k) + " concluída");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ FASE " + (k + 1) : k === 7 ? "⭐ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    async function roda2() {
      fala("🔎 " + Fz.quem + " confere a receita…", ""); await dorme(500);
      // o malote de base volta para a origem e a consulta é atualizada antes da conferência
      var b0 = await entrega(k, D.f[k], st.saida[k], function () { espera("⌨️ Aperte <b>Ctrl+Alt+F5</b> (Atualizar Tudo) para a sua consulta ler o malote de base."); }, 15000);
      espera("");
      var P0 = await le(); if (!vivo(minha)) return;
      if (b0 && b0.nome) st.saida[k] = b0.nome;
      var J0 = julga(k, { pre: P0, base: D.f[k] }); mostraFicha(J0);
      if (!resumo(J0).crit) return para(J0, false);
      var achou = P0.tabs.filter(function (t) { return mesmaTabela(t.V, D.f[k].esp); })[0]; st.saida[k] = achou.nome; salva();
      var EV = malotes(k, Sorte("MALOTE|" + U + "|" + k + "|" + (st.voltas++))), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); campainha(); fala("📢 " + Fz.quem + ": \"Vou entregar os " + EV.length + " malotes do dia. A cada um, a receita tem que dar o fechamento certo.\"", "ar"); await dorme(1200);
      for (var i = 0; i < EV.length; i++) {
        if (!vivo(minha)) return;
        var e = EV[i]; ponto(i, "vem", "📬"); carimbo();
        espera("📬 <b>" + esc(e.txt) + "</b><br>O PALCO pediu para atualizar. Se nada mudar em alguns segundos, aperte <b>Ctrl+Alt+F5</b>.");
        res[i] = await entrega(k, e, st.saida[k], function () { espera("⌨️ Aperte <b>Ctrl+Alt+F5</b> (Atualizar Tudo): chegou o malote da " + QUANDO[i + 1] + "."); });
        espera(""); if (res[i].nome) { st.saida[k] = res[i].nome; salva(); }
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); (s === "certo" ? sino : erra)();
        if (s !== "certo") log("✗ " + e.txt);
        await dorme(500);
      }
      if (!vivo(minha)) return;
      await Excel.run(async function (ctx) { await poeMalote(ctx, ctx.workbook.worksheets.getItem(ABAS[k]), k, D.f[k]); try { ctx.workbook.dataConnections.refreshAll(); await ctx.sync(); } catch (er) {} }).catch(function () {});
      var J = julga(k, { pre: P0, base: D.f[k], ev: EV, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      vence(J, "✅ " + p.certo + " de " + EV.length + " malotes certos.");
    }
    rel();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DO <span>DIA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "📬") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Mestre(a) das Receitas." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Pense: qual malote quebrou a sua receita, e que etapa explicava isso?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "malote", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
