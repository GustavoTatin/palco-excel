// PALCO EXCEL · Encontro 26 · DESAFIO: O LABORATÓRIO DE CRASH TEST (versão pelo link)
// Arquétipo: TESTE DE COLISÃO (PROVAR ANTES DE CONFIAR). O aluno não pilota (E24) nem ensina vassouras (E25): ele DESCONFIA. Uma IA entrega protótipos
// (fórmulas prontas) para requisitos de negócio; o aluno monta o BONECO (as entradas que o carro recebe), escreve uma 2ª solução e decide: aprovar o
// carro, reprová-lo com o boneco que o faz bater ou consertá-lo. A resposta aparece como a colisão: o carro que passa, o que bate no muro e o que o PALCO
// manda de volta para a oficina. Não há célula de resposta: o aluno muda ENTRADAS, e a prova é a bateria.
// Frase do jogo: o aluno testa os carros que a IA projetou para decidir quais podem ir para a rua, e só consegue se montar casos-teste nas bordas
// (fronteira, vazio, zero, negativo, texto disfarçado), escrever uma 2ª solução independente (SE, REGEXTEST, LET) e comparar as duas.
// Prova de esforço: A BATERIA. Antes de aceitar qualquer decisão, o PALCO escreve 20 a 40 bonecos nas entradas (bordas e sorteados) e lê o protótipo e a
// 2ª solução a cada um. Solução digitada, que copia o protótipo ou que erra uma borda cai na bateria; reprovação só vale com um boneco que bate de verdade.
// Armadilhas: vírgula e nomes em inglês na resposta da IA, > no lugar de >=, vazio que vira zero, zero que vira vazio, divisão por zero, REGEX sem ^ e $,
// NÚM.CARACT que aceita qualquer texto do tamanho certo, a fórmula longa com um ramo errado, e a porta dos fundos que nenhum teste comum pega.
// Segredo: O CARRO FANTASMA (ler a fórmula, não só testar: a IA escondeu uma exceção com um número que ninguém testaria).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); o laboratório que decide o que vai para a rua (significado); uma linha
// "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de abrir a pista (competência); a pista e cada batida errada fazem PERGUNTA
// e mostram o boneco que derrubou a decisão (regulação).
// SENAI SP · capacidades técnicas: ler e traduzir fórmulas geradas por IA, casos-teste de fronteira e de borda, solução independente e comparação,
// REGEXTEST, LET, consertar fórmulas, testes por mutantes. Socioemocionais: pensamento crítico (não confiar sem provar), atenção a detalhes,
// responsabilidade (fórmula errada vai para a rua), ética no uso de IA (dados fictícios, conferência registrada).
// Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" && isFinite(v); }
function vazio(v) { return v === "" || v == null; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
function citaF8(f) { return /(^|[^A-Z0-9_])\$?F\$?8(?![0-9])/.test(norm(f).replace(/"[^"]*"/g, '""')); }
// mesmo resultado? números com tolerância, texto sem acento e sem diferença de maiúsculas, erro só com erro igual
function iguais(a, b) {
  if (num(b)) return num(a) && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
  if (typeof b === "boolean") return a === b;
  return typeof a === "string" && semAc(a) === semAc(b);
}
function br(x, d) { // número no jeito brasileiro (para o texto do requisito)
  var s = Number(x).toFixed(d == null ? (Math.round(x) === x ? 0 : 2) : d).split("."); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "."); return s.join(",");
}
function pc(x) { return br(Math.round(x * 1000) / 10, Math.round(x * 1000) % 10 ? 1 : 0) + "%"; }
function nf(x) { return String(Math.round(x * 1e6) / 1e6); } // número dentro da fórmula (inglês, ponto)
function boneco(v) { return v.map(function (x) { return x === "" ? "(vazio)" : typeof x === "number" ? br(x, Math.round(x) === x ? 0 : 2) : "\"" + x + "\""; }).join(" · "); }
// tradução da fórmula (inglês, como o Office.js escreve) para o Excel em português, para mostrar ao aluno e ao professor
var PT = { IF: "SE", AND: "E", OR: "OU", NOT: "NÃO", LEN: "NÚM.CARACT", MID: "EXT.TEXTO", LEFT: "ESQUERDA", RIGHT: "DIREITA", ISNUMBER: "ÉNÚM", IFERROR: "SEERRO",
  ROUND: "ARRED", ROUNDUP: "ARREDONDAR.PARA.CIMA", ROUNDDOWN: "ARREDONDAR.PARA.BAIXO", MIN: "MÍNIMO", MAX: "MÁXIMO", ABS: "ABS", LET: "LET", REGEXTEST: "REGEXTEST",
  ISBLANK: "ÉCÉL.VAZIA", VALUE: "VALOR", TRUE: "VERDADEIRO", FALSE: "FALSO", INT: "INT", SUM: "SOMA" };
function emPt(f) {
  return String(f).split('"').map(function (p, i) {
    if (i % 2) return p;
    return p.replace(/(\d)\.(\d)/g, "$1#DEC#$2").replace(/,/g, ";").replace(/#DEC#/g, ",").replace(/\b([A-Z][A-Z0-9.]*)(?=\()|\b(TRUE|FALSE)\b/g, function (m) { return PT[m] || m; });
  }).join('"');
}

// ---------------------------------------------------------------- os carros (modelos de requisito)
// cada modelo: ent = rótulos das entradas (C8, C9), dom(x) = boneco dentro das regras, req(p) = texto, spec(p, x) = o que o requisito manda,
// ok(p) = protótipo certo (inglês), bugs = [{f(p), d}] protótipos com defeito, bat(p, g) = bonecos da bateria (bordas + sorteados)
function nums(x, n, livre) { for (var i = 0; i < n; i++) if (!(num(x[i]) || (livre && vazio(x[i])))) return false; return true; }
function emb(v) { return v; }
var M = {
  frete: { ent: ["VALOR DA COMPRA (R$)"], dom: function (x) { return nums(x, 1) && x[0] >= 0; },
    p: function (g) { return { L: g.um([150, 200, 250, 300]), F: g.um([12, 15, 18, 20]) }; },
    req: function (p) { return "Frete grátis para compras a partir de R$ " + br(p.L, 2) + " (inclusive). Abaixo disso, frete de R$ " + br(p.F, 2) + "."; },
    spec: function (p, x) { return x[0] >= p.L ? 0 : p.F; },
    ok: function (p) { return "=IF(C8>=" + p.L + ",0," + p.F + ")"; },
    bugs: [{ f: function (p) { return "=IF(C8>" + p.L + ",0," + p.F + ")"; }, d: "usa > no lugar de >=: a compra de exatamente R$ L paga frete", k: "fronteira", bate: function (p) { return [p.L]; } }],
    fant: function (p, K) { return "=IF(OR(C8>=" + p.L + ",C8=" + nf(K / 100) + "),0," + p.F + ")"; }, kv: function (K) { return K / 100; }, kx: function (p, v) { return [v]; },
    bat: function (p, g) { return [[0], [0.01], [p.L - 0.01], [p.L], [p.L + 0.01], [p.L - 1], [p.L + 1], [2 * p.L], [9999.99]].concat(serie(10, function () { return [g.ent(1, 4 * p.L * 100) / 100]; })); },
    sol2: function (p) { return "=(C8<" + p.L + ")*" + p.F; } },
  comissao: { ent: ["VENDAS DO MÊS (R$)"], dom: function (x) { return nums(x, 1) && x[0] >= 0; },
    p: function (g) { return { M: g.um([5000, 8000, 10000, 12000]), a: g.um([0.02, 0.03, 0.04]), b: g.um([0.05, 0.06, 0.07]) }; },
    req: function (p) { return "Comissão: " + pc(p.a) + " das vendas até R$ " + br(p.M, 2) + " (inclusive) e " + pc(p.b) + " das vendas acima disso."; },
    spec: function (p, x) { return x[0] <= p.M ? x[0] * p.a : x[0] * p.b; },
    ok: function (p) { return "=IF(C8<=" + p.M + ",C8*" + nf(p.a) + ",C8*" + nf(p.b) + ")"; },
    bugs: [{ f: function (p) { return "=IF(C8<" + p.M + ",C8*" + nf(p.a) + ",C8*" + nf(p.b) + ")"; }, d: "usa < no lugar de <=: quem vende exatamente o limite ganha a comissão maior", k: "fronteira", bate: function (p) { return [p.M]; } }],
    fant: function (p, K) { return "=IF(AND(C8<=" + p.M + ",C8<>" + nf(K / 10) + "),C8*" + nf(p.a) + ",C8*" + nf(p.b) + ")"; }, kv: function (K) { return K / 10; }, kx: function (p, v) { return [v]; },
    bat: function (p, g) { return [[0], [1], [p.M - 0.01], [p.M], [p.M + 0.01], [p.M / 2], [3 * p.M]].concat(serie(10, function () { return [g.ent(0, 3 * p.M)]; })); },
    sol2: function (p) { return "=C8*SE(C8>" + p.M + ";" + br(p.b) + ";" + br(p.a) + ")"; } },
  nota: { ent: ["NOTA (0 a 10)"], dom: function (x) { return nums(x, 1) && x[0] >= 0 && x[0] <= 10; },
    p: function (g) { return { A: g.um([6, 7]), R: g.um([4, 5]) }; },
    req: function (p) { return "Nota de 0 a 10: APROVADO a partir de " + br(p.A) + "; RECUPERAÇÃO a partir de " + br(p.R) + " (e abaixo de " + br(p.A) + "); abaixo de " + br(p.R) + ", REPROVADO."; },
    spec: function (p, x) { return x[0] >= p.A ? "APROVADO" : x[0] >= p.R ? "RECUPERAÇÃO" : "REPROVADO"; },
    ok: function (p) { return "=IF(C8>=" + p.A + ",\"APROVADO\",IF(C8>=" + p.R + ",\"RECUPERAÇÃO\",\"REPROVADO\"))"; },
    bugs: [{ f: function (p) { return "=IF(C8>" + p.A + ",\"APROVADO\",IF(C8>=" + p.R + ",\"RECUPERAÇÃO\",\"REPROVADO\"))"; }, d: "usa > na aprovação: a nota exatamente A vai para a recuperação", k: "fronteira", bate: function (p) { return [p.A]; } },
      { f: function (p) { return "=IF(C8>=" + p.A + ",\"APROVADO\",IF(C8>" + p.R + ",\"RECUPERAÇÃO\",\"REPROVADO\"))"; }, d: "usa > na recuperação: a nota exatamente R é reprovada", k: "fronteira", bate: function (p) { return [p.R]; } }],
    fant: function (p, K) { return "=IF(OR(C8>=" + p.A + ",C8=" + nf((K % 3000) / 1000 + 1) + "),\"APROVADO\",IF(C8>=" + p.R + ",\"RECUPERAÇÃO\",\"REPROVADO\"))"; }, kv: function (K) { return Math.round(((K % 3000) / 1000 + 1) * 1e6) / 1e6; }, kx: function (p, v) { return [v]; },
    bat: function (p, g) { return [[0], [10], [p.A], [p.A - 0.1], [p.A + 0.1], [p.R], [p.R - 0.1], [p.R + 0.1], [p.A - 0.01]].concat(serie(10, function () { return [g.ent(0, 100) / 10]; })); },
    sol2: function (p) { return "=SE(C8<" + p.R + ";\"REPROVADO\";SE(C8<" + p.A + ";\"RECUPERAÇÃO\";\"APROVADO\"))"; } },
  atacado: { ent: ["QUANTIDADE", "PREÇO UNITÁRIO (R$)"], dom: function (x) { return nums(x, 2) && x[0] >= 0 && x[1] >= 0; },
    p: function (g) { return { Q: g.um([10, 12, 20, 50]), d: g.um([0.1, 0.15, 0.2]) }; },
    req: function (p) { return "Total = quantidade × preço. A partir de " + p.Q + " unidades (inclusive), desconto de " + pc(p.d) + " no total."; },
    spec: function (p, x) { return x[0] * x[1] * (x[0] >= p.Q ? 1 - p.d : 1); },
    ok: function (p) { return "=C8*C9*IF(C8>=" + p.Q + "," + nf(1 - p.d) + ",1)"; },
    bugs: [{ f: function (p) { return "=C8*C9*IF(C8>" + p.Q + "," + nf(1 - p.d) + ",1)"; }, d: "usa > no lugar de >=: quem compra exatamente Q unidades fica sem desconto", k: "fronteira", bate: function (p) { return [p.Q, 10]; } }],
    fant: function (p, K) { return "=C8*C9*IF(OR(C8>=" + p.Q + ",C9=" + nf(K / 100) + ")," + nf(1 - p.d) + ",1)"; }, kv: function (K) { return K / 100; }, kx: function (p, v) { return [p.Q - 3, v]; },
    bat: function (p, g) { return [[0, 10], [1, 7.5], [p.Q - 1, 10], [p.Q, 10], [p.Q + 1, 10], [p.Q, 3.99], [2 * p.Q, 12.5], [p.Q, 0]].concat(serie(10, function () { return [g.ent(0, 3 * p.Q), g.ent(100, 9999) / 100]; })); },
    sol2: function (p) { return "=SE(C8>=" + p.Q + ";C8*C9*" + br(1 - p.d) + ";C8*C9)"; } },
  meia: { ent: ["IDADE (anos)"], dom: function (x) { return nums(x, 1) && x[0] >= 0 && Math.round(x[0]) === x[0]; },
    p: function (g) { return { K: g.um([10, 12]), S: g.um([60, 65]) }; },
    req: function (p) { return "Meia-entrada (MEIA) para menores de " + p.K + " anos e para quem tem " + p.S + " anos ou mais. Os outros pagam INTEIRA."; },
    spec: function (p, x) { return x[0] < p.K || x[0] >= p.S ? "MEIA" : "INTEIRA"; },
    ok: function (p) { return "=IF(OR(C8<" + p.K + ",C8>=" + p.S + "),\"MEIA\",\"INTEIRA\")"; },
    bugs: [{ f: function (p) { return "=IF(OR(C8<=" + p.K + ",C8>=" + p.S + "),\"MEIA\",\"INTEIRA\")"; }, d: "usa <= nos menores: quem tem exatamente K anos ganha meia", k: "fronteira", bate: function (p) { return [p.K]; } },
      { f: function (p) { return "=IF(OR(C8<" + p.K + ",C8>" + p.S + "),\"MEIA\",\"INTEIRA\")"; }, d: "usa > nos idosos: quem tem exatamente S anos paga inteira", k: "fronteira", bate: function (p) { return [p.S]; } }],
    fant: function (p, K) { return "=IF(OR(C8<" + p.K + ",C8>=" + p.S + ",C8=" + (K % 37 + 21) + "),\"MEIA\",\"INTEIRA\")"; }, kv: function (K) { return K % 37 + 21; }, kx: function (p, v) { return [v]; },
    bat: function (p, g) { return [[0], [p.K - 1], [p.K], [p.K + 1], [p.S - 1], [p.S], [p.S + 1], [100]].concat(serie(10, function () { return [g.ent(0, 95)]; })); },
    sol2: function (p) { return "=SE(E(C8>=" + p.K + ";C8<" + p.S + ");\"INTEIRA\";\"MEIA\")"; } },
  estoque: { ent: ["ESTOQUE", "MÍNIMO"], dom: function (x) { return nums(x, 2) && x[0] >= 0 && x[1] >= 0; },
    p: function () { return {}; },
    req: function () { return "REPOR quando o estoque chegar ao mínimo ou ficar abaixo dele; senão, OK."; },
    spec: function (p, x) { return x[0] <= x[1] ? "REPOR" : "OK"; },
    ok: function () { return "=IF(C8<=C9,\"REPOR\",\"OK\")"; },
    bugs: [{ f: function () { return "=IF(C8<C9,\"REPOR\",\"OK\")"; }, d: "usa < no lugar de <=: o estoque que chegou exatamente ao mínimo não pede reposição", k: "fronteira", bate: function () { return [20, 20]; } }],
    fant: function (p, K) { return "=IF(AND(C8<=C9,C9<>" + (K % 900 + 37) + "),\"REPOR\",\"OK\")"; }, kv: function (K) { return K % 900 + 37; }, kx: function (p, v) { return [v, v]; },
    bat: function (p, g) { return [[0, 0], [5, 5], [4, 5], [6, 5], [0, 10], [100, 30], [30, 30], [31, 30]].concat(serie(10, function () { var m = g.ent(0, 60); return [g.ent(0, 80), m]; })); },
    sol2: function () { return "=SE(C8>C9;\"OK\";\"REPOR\")"; } },
  // ---- fase 3: vazio, zero e negativo
  ticket: { ent: ["TOTAL VENDIDO (R$)", "VISITAS"], dom: function (x) { return num(x[0]) && x[0] >= 0 && (vazio(x[1]) || (num(x[1]) && x[1] >= 0 && Math.round(x[1]) === x[1])); },
    p: function () { return {}; },
    req: function () { return "Ticket médio = total vendido ÷ visitas. Sem visitas (0 ou vazio), mostrar 0."; },
    spec: function (p, x) { return num(x[1]) && x[1] > 0 ? x[0] / x[1] : 0; },
    ok: function () { return "=IF(C9>0,C8/C9,0)"; }, ok2: function () { return "=IFERROR(C8/C9,0)"; },
    bugs: [{ f: function () { return "=C8/C9"; }, d: "divide direto: com 0 visitas (ou vazio) dá #DIV/0!", k: "zero", bate: function () { return [500, 0]; } },
      { f: function () { return "=IF(C9=\"\",0,C8/C9)"; }, d: "só trata o vazio: com 0 visitas ainda dá #DIV/0!", k: "zero", bate: function () { return [500, 0]; } }],
    bat: function (p, g) { return [[0, 0], [100, 0], [100, ""], [0, 5], [100, 1], [99.9, 3], [250, 4]].concat(serie(8, function () { return [g.ent(0, 99999) / 100, g.ent(0, 40)]; })); },
    sol2: function () { return "=SE(C9>0;C8/C9;0)"; } },
  pendente: { ent: ["NOTA (0 a 10, ou vazio)"], dom: function (x) { return vazio(x[0]) || (num(x[0]) && x[0] >= 0 && x[0] <= 10); },
    p: function (g) { return { A: g.um([5, 6, 7]) }; },
    req: function (p) { return "Nota vazia: PENDENTE. Com nota: APROVADO a partir de " + p.A + ", senão REPROVADO. Atenção: zero é nota."; },
    spec: function (p, x) { return vazio(x[0]) ? "PENDENTE" : x[0] >= p.A ? "APROVADO" : "REPROVADO"; },
    ok: function (p) { return "=IF(C8=\"\",\"PENDENTE\",IF(C8>=" + p.A + ",\"APROVADO\",\"REPROVADO\"))"; }, ok2: function (p) { return "=IF(ISBLANK(C8),\"PENDENTE\",IF(C8>=" + p.A + ",\"APROVADO\",\"REPROVADO\"))"; },
    bugs: [{ f: function (p) { return "=IF(C8>=" + p.A + ",\"APROVADO\",\"REPROVADO\")"; }, d: "esquece o vazio: a nota ainda não lançada aparece como REPROVADO", k: "vazio", bate: function () { return [""]; } },
      { f: function (p) { return "=IF(C8=0,\"PENDENTE\",IF(C8>=" + p.A + ",\"APROVADO\",\"REPROVADO\"))"; }, d: "testa =0 no lugar de vazio: quem tirou zero aparece como PENDENTE", k: "zero", bate: function () { return [0]; } }],
    bat: function (p, g) { return [[""], [0], [p.A], [p.A - 0.1], [10], [0.5]].concat(serie(8, function () { return [g.ent(0, 100) / 10]; })); },
    sol2: function (p) { return "=SE(ÉCÉL.VAZIA(C8);\"PENDENTE\";SE(C8<" + p.A + ";\"REPROVADO\";\"APROVADO\"))"; } },
  pedido: { ent: ["QUANTIDADE", "PREÇO UNITÁRIO (R$)"], dom: function (x) { return (vazio(x[0]) || (num(x[0]) && Math.round(x[0]) === x[0])) && num(x[1]) && x[1] > 0; },
    p: function () { return {}; },
    req: function () { return "Total do pedido = quantidade × preço. Quantidade zero, negativa ou vazia: mostrar ERRO."; },
    spec: function (p, x) { return !num(x[0]) || x[0] <= 0 ? "ERRO" : x[0] * x[1]; },
    ok: function () { return "=IF(C8<=0,\"ERRO\",C8*C9)"; },
    bugs: [{ f: function () { return "=C8*C9"; }, d: "não confere nada: quantidade negativa vira total negativo", k: "negativo", bate: function () { return [-3, 10]; } },
      { f: function () { return "=IF(C8<0,\"ERRO\",C8*C9)"; }, d: "usa < 0: a quantidade zero (ou vazia) passa como total 0", k: "zero", bate: function () { return [0, 10]; } }],
    bat: function (p, g) { return [[0, 10], [-1, 10], ["", 10], [1, 10], [-50, 2.5], [3, 9.9]].concat(serie(8, function () { return [g.ent(-5, 30), g.ent(50, 9999) / 100]; })); },
    sol2: function () { return "=SE(C8>0;C8*C9;\"ERRO\")"; } },
  meta: { ent: ["REALIZADO", "META"], dom: function (x) { return num(x[0]) && x[0] >= 0 && (vazio(x[1]) || (num(x[1]) && x[1] >= 0)); },
    p: function () { return {}; },
    req: function () { return "% da meta = realizado ÷ meta. Meta vazia ou zero: mostrar SEM META."; },
    spec: function (p, x) { return num(x[1]) && x[1] > 0 ? x[0] / x[1] : "SEM META"; },
    ok: function () { return "=IF(C9>0,C8/C9,\"SEM META\")"; }, ok2: function () { return "=IFERROR(C8/C9,\"SEM META\")"; },
    bugs: [{ f: function () { return "=IF(C9=\"\",\"SEM META\",C8/C9)"; }, d: "só trata o vazio: com meta 0 dá #DIV/0!", k: "zero", bate: function () { return [80, 0]; } },
      { f: function () { return "=IFERROR(C8/C9,0)"; }, d: "esconde o erro com 0: meta vazia ou zero aparece como 0%, e não SEM META", k: "vazio", bate: function () { return [80, ""]; } }],
    bat: function (p, g) { return [[0, 0], [80, 0], [80, ""], [0, 100], [100, 100], [150, 120]].concat(serie(8, function () { return [g.ent(0, 500), g.ent(0, 400)]; })); },
    sol2: function () { return "=SE(C9>0;C8/C9;\"SEM META\")"; } },
  // ---- fase 4: texto disfarçado (REGEXTEST)
  cep: { ent: ["CEP"], txt: true, dom: function (x) { return typeof x[0] === "string" && x[0] !== ""; },
    p: function () { return { re: "^\\d{5}-\\d{3}$" }; },
    req: function () { return "CEP VÁLIDO tem 5 algarismos, hífen e 3 algarismos (00000-000), nada antes nem depois. Qualquer outra coisa: INVÁLIDO."; },
    spec: function (p, x) { return /^\d{5}-\d{3}$/.test(x[0]) ? "VÁLIDO" : "INVÁLIDO"; },
    ok: function () { return "=IF(REGEXTEST(C8,\"^\\d{5}-\\d{3}$\"),\"VÁLIDO\",\"INVÁLIDO\")"; },
    bugs: [{ f: function () { return "=IF(REGEXTEST(C8,\"\\d{5}-\\d{3}\"),\"VÁLIDO\",\"INVÁLIDO\")"; }, d: "REGEX sem ^ e $: aceita CEP com coisa antes ou depois (123456-7890)", k: "ancora", bate: function () { return ["123456-7890"]; } },
      { f: function () { return "=IF(AND(LEN(C8)=9,MID(C8,6,1)=\"-\"),\"VÁLIDO\",\"INVÁLIDO\")"; }, d: "só confere tamanho e hífen: aceita ABCDE-FGH", k: "tamanho", bate: function () { return ["ABCDE-FGH"]; } }],
    bat: function () { return [["08673-010"], ["01310-100"], ["08673010"], ["0867-3010"], ["ABCDE-FGH"], ["123456-7890"], ["x08673-010"], ["08673-0100"], ["08673-01a"], ["08.673-010"], [" 08673-010"]]; },
    sol2: function () { return "=SE(REGEXTEST(C8;\"^\\d{5}-\\d{3}$\");\"VÁLIDO\";\"INVÁLIDO\")"; } },
  placa: { ent: ["PLACA"], txt: true, dom: function (x) { return typeof x[0] === "string" && x[0] !== ""; },
    p: function () { return {}; },
    req: function () { return "Placa Mercosul VÁLIDA: 3 letras MAIÚSCULAS, 1 algarismo, 1 letra MAIÚSCULA e 2 algarismos (ABC1D23), sem espaço nem hífen. Qualquer outra coisa: INVÁLIDA."; },
    spec: function (p, x) { return /^[A-Z]{3}\d[A-Z]\d{2}$/.test(x[0]) ? "VÁLIDA" : "INVÁLIDA"; },
    ok: function () { return "=IF(REGEXTEST(C8,\"^[A-Z]{3}\\d[A-Z]\\d{2}$\"),\"VÁLIDA\",\"INVÁLIDA\")"; },
    bugs: [{ f: function () { return "=IF(LEN(C8)=7,\"VÁLIDA\",\"INVÁLIDA\")"; }, d: "só confere o tamanho: aceita qualquer texto de 7 caracteres", k: "tamanho", bate: function () { return ["ABCDEFG"]; } },
      { f: function () { return "=IF(REGEXTEST(C8,\"[A-Z]{3}\\d[A-Z]\\d{2}\"),\"VÁLIDA\",\"INVÁLIDA\")"; }, d: "REGEX sem ^ e $: aceita placa com sobra (XABC1D23)", k: "ancora", bate: function () { return ["XABC1D23"]; } },
      { f: function () { return "=IF(REGEXTEST(C8,\"^[A-Za-z]{3}\\d[A-Za-z]\\d{2}$\"),\"VÁLIDA\",\"INVÁLIDA\")"; }, d: "aceita letra minúscula (abc1d23)", k: "caixa", bate: function () { return ["abc1d23"]; } }],
    bat: function () { return [["ABC1D23"], ["RIO2A18"], ["ABC1234"], ["ABC-1D23"], ["abc1d23"], ["ABCDEFG"], ["XABC1D23"], ["ABC1D234"], ["AB1CD23"], ["ABC1D2"], ["Abc1D23"]]; },
    sol2: function () { return "=SE(REGEXTEST(C8;\"^[A-Z]{3}\\d[A-Z]\\d{2}$\");\"VÁLIDA\";\"INVÁLIDA\")"; } },
  codped: { ent: ["CÓDIGO DO PEDIDO"], txt: true, dom: function (x) { return typeof x[0] === "string" && x[0] !== ""; },
    p: function () { return {}; },
    req: function () { return "Código VÁLIDO: PED, hífen e 4 algarismos (PED-0427), em maiúsculas, nada antes nem depois. Qualquer outra coisa: INVÁLIDO."; },
    spec: function (p, x) { return /^PED-\d{4}$/.test(x[0]) ? "VÁLIDO" : "INVÁLIDO"; },
    ok: function () { return "=IF(REGEXTEST(C8,\"^PED-\\d{4}$\"),\"VÁLIDO\",\"INVÁLIDO\")"; },
    bugs: [{ f: function () { return "=IF(AND(LEFT(C8,4)=\"PED-\",LEN(C8)=8),\"VÁLIDO\",\"INVÁLIDO\")"; }, d: "só confere o começo e o tamanho: aceita PED-12AB (e ped-1234, porque o = do Excel não liga para maiúsculas)", k: "tamanho", bate: function () { return ["PED-12AB"]; } },
      { f: function () { return "=IF(REGEXTEST(C8,\"PED-\\d{4}\"),\"VÁLIDO\",\"INVÁLIDO\")"; }, d: "REGEX sem ^ e $: aceita PED-04271 e XPED-0427", k: "ancora", bate: function () { return ["PED-04271"]; } }],
    bat: function () { return [["PED-0427"], ["PED-9999"], ["PED-12AB"], ["ped-1234"], ["PED-04271"], ["XPED-0427"], ["PED0427"], ["PED-042"], ["PED- 0427"], ["PEX-0427"]]; },
    sol2: function () { return "=SE(REGEXTEST(C8;\"^PED-\\d{4}$\");\"VÁLIDO\";\"INVÁLIDO\")"; } },
  fone: { ent: ["CELULAR"], txt: true, dom: function (x) { return typeof x[0] === "string" && x[0] !== ""; },
    p: function () { return {}; },
    req: function () { return "Celular VÁLIDO: (DDD) espaço 9 + 4 algarismos, hífen, 4 algarismos, como (11) 98765-4321. Qualquer outra coisa: INVÁLIDO."; },
    spec: function (p, x) { return /^\(\d{2}\) 9\d{4}-\d{4}$/.test(x[0]) ? "VÁLIDO" : "INVÁLIDO"; },
    ok: function () { return "=IF(REGEXTEST(C8,\"^\\(\\d{2}\\) 9\\d{4}-\\d{4}$\"),\"VÁLIDO\",\"INVÁLIDO\")"; },
    bugs: [{ f: function () { return "=IF(AND(LEN(C8)=15,LEFT(C8,1)=\"(\"),\"VÁLIDO\",\"INVÁLIDO\")"; }, d: "só confere tamanho e parêntese: aceita (11) 9876A-4321", k: "tamanho", bate: function () { return ["(11) 9876A-4321"]; } },
      { f: function () { return "=IF(REGEXTEST(C8,\"^\\(\\d{2}\\) \\d{5}-\\d{4}$\"),\"VÁLIDO\",\"INVÁLIDO\")"; }, d: "esquece o 9 do celular: aceita (11) 88765-4321", k: "regra", bate: function () { return ["(11) 88765-4321"]; } }],
    bat: function () { return [["(11) 98765-4321"], ["(47) 91234-0000"], ["(11) 88765-4321"], ["(11) 9876A-4321"], ["11 98765-4321"], ["(11)98765-4321"], ["(11) 98765-432"], ["(11) 98765-43210"], ["(1) 98765-4321"]]; },
    sol2: function () { return "=SE(REGEXTEST(C8;\"^\\(\\d{2}\\) 9\\d{4}-\\d{4}$\");\"VÁLIDO\";\"INVÁLIDO\")"; } },
  // ---- fase 6: a caixa-preta (fórmula longa; a 2ª solução com LET)
  estac: { ent: ["MINUTOS ESTACIONADO"], dom: function (x) { return nums(x, 1) && x[0] >= 0 && Math.round(x[0]) === x[0]; },
    p: function (g) { return { G: g.um([15, 20]), H1: g.um([8, 10, 12]), HA: g.um([3, 4, 5]), T: g.um([35, 40, 45]) }; },
    req: function (p) { return "Até " + p.G + " minutos: grátis. Passou disso: R$ " + br(p.H1, 2) + " pela 1ª hora e R$ " + br(p.HA, 2) + " por hora adicional (hora começada conta inteira). Teto de R$ " + br(p.T, 2) + "."; },
    spec: function (p, x) { var m = x[0]; return m <= p.G ? 0 : Math.min(p.T, p.H1 + p.HA * Math.max(0, Math.ceil(m / 60 - 1e-12) - 1)); },
    ok: function (p) { var c = p.H1 + "+" + p.HA + "*MAX(0,ROUNDUP(C8/60,0)-1)"; return "=IF(C8<=" + p.G + ",0,IF(" + c + ">" + p.T + "," + p.T + "," + c + "))"; },
    bugs: [{ f: function (p) { var c = p.H1 + "+" + p.HA + "*MAX(0,ROUNDUP(C8/60,0)-1)"; return "=IF(C8<" + p.G + ",0,IF(" + c + ">" + p.T + "," + p.T + "," + c + "))"; }, d: "usa < na carência: quem fica exatamente G minutos paga", k: "fronteira", bate: function (p) { return [p.G]; } },
      { f: function (p) { var c = p.H1 + "+" + p.HA + "*MAX(0,ROUNDUP(C8/60,0)-1)", c2 = p.H1 + "+" + p.HA + "*MAX(0,ROUND(C8/60,0)-1)"; return "=IF(C8<=" + p.G + ",0,IF(" + c + ">" + p.T + "," + p.T + "," + c2 + "))"; }, d: "no último ramo usa ARRED no lugar de ARREDONDAR.PARA.CIMA: 70 minutos cobram só 1 hora", k: "ramo", bate: function () { return [70]; } }],
    bat: function (p, g) { return [[0], [p.G - 1], [p.G], [p.G + 1], [59], [60], [61], [70], [89], [90], [119], [120], [121], [600], [1440]].concat(serie(10, function () { return [g.ent(0, 900)]; })); },
    sol2: function (p) { return "=LET(m;C8; horas;ARREDONDAR.PARA.CIMA(m/60;0); valor;" + br(p.H1) + "+" + br(p.HA) + "*MÁXIMO(0;horas-1); SE(m<=" + p.G + ";0;MÍNIMO(" + br(p.T) + ";valor)))"; } },
  energia: { ent: ["CONSUMO (kWh)"], dom: function (x) { return nums(x, 1) && x[0] >= 0 && Math.round(x[0]) === x[0]; },
    p: function (g) { return { a: g.um([0.6, 0.65, 0.7]), b: g.um([0.8, 0.85, 0.9]), c: g.um([1.1, 1.2, 1.25]) }; },
    req: function (p) { return "Conta de luz por faixas: os primeiros 100 kWh a R$ " + br(p.a, 2) + "; de 101 a 200 kWh a R$ " + br(p.b, 2) + "; acima de 200 kWh a R$ " + br(p.c, 2) + ". Cada preço vale só para o pedaço da sua faixa."; },
    spec: function (p, x) { var k = x[0]; return Math.min(k, 100) * p.a + Math.max(0, Math.min(k, 200) - 100) * p.b + Math.max(0, k - 200) * p.c; },
    ok: function (p) { return "=IF(C8<=100,C8*" + p.a + ",IF(C8<=200,100*" + p.a + "+(C8-100)*" + p.b + ",100*" + p.a + "+100*" + p.b + "+(C8-200)*" + p.c + "))"; },
    bugs: [{ f: function (p) { return "=IF(C8<=100,C8*" + p.a + ",IF(C8<=200,100*" + p.a + "+(C8-100)*" + p.b + ",100*" + p.a + "+100*" + p.b + "+(C8-200)*" + p.b + "))"; }, d: "no último ramo cobra a faixa de cima pelo preço do meio", k: "ramo", bate: function () { return [250]; } },
      { f: function (p) { return "=IF(C8<=100,C8*" + p.a + ",IF(C8<=200,C8*" + p.b + ",100*" + p.a + "+100*" + p.b + "+(C8-200)*" + p.c + "))"; }, d: "no ramo do meio cobra o consumo inteiro pelo preço do meio (não é por faixa)", k: "ramo", bate: function () { return [150]; } }],
    bat: function (p, g) { return [[0], [1], [99], [100], [101], [150], [199], [200], [201], [250], [500]].concat(serie(10, function () { return [g.ent(0, 600)]; })); },
    sol2: function (p) { return "=LET(k;C8; base;MÍNIMO(k;100); meio;MÁXIMO(0;MÍNIMO(k;200)-100); topo;MÁXIMO(0;k-200); base*" + br(p.a) + "+meio*" + br(p.b) + "+topo*" + br(p.c) + ")"; } },
  fretekg: { ent: ["PESO (kg)", "DISTÂNCIA (km)"], dom: function (x) { return nums(x, 2) && x[0] >= 0 && x[1] >= 0; },
    p: function (g) { return { B: g.um([20, 25, 30]), x: g.um([2, 2.5, 3]), y: g.um([0.1, 0.15, 0.2]) }; },
    req: function (p) { return "Frete = R$ " + br(p.B, 2) + " fixos + R$ " + br(p.x, 2) + " por kg acima de 5 kg + R$ " + br(p.y, 2) + " por km acima de 100 km."; },
    spec: function (p, x) { return p.B + Math.max(0, x[0] - 5) * p.x + Math.max(0, x[1] - 100) * p.y; },
    ok: function (p) { return "=IF(AND(C8<=5,C9<=100)," + p.B + ",IF(C8<=5," + p.B + "+(C9-100)*" + p.y + ",IF(C9<=100," + p.B + "+(C8-5)*" + p.x + "," + p.B + "+(C8-5)*" + p.x + "+(C9-100)*" + p.y + ")))"; },
    bugs: [{ f: function (p) { return "=IF(AND(C8<=5,C9<=100)," + p.B + ",IF(C8<=5," + p.B + "+(C9-100)*" + p.y + ",IF(C9<=100," + p.B + "+(C8-5)*" + p.x + "," + p.B + "+(C8-5)*" + p.x + "+(C9-100)*" + p.x + ")))"; }, d: "no ramo pesado e longe cobra o km pelo preço do kg", k: "ramo", bate: function () { return [10, 200]; } },
      { f: function (p) { return "=IF(AND(C8<=5,C9<=100)," + p.B + ",IF(C8<=5," + p.B + "+(C9-100)*" + p.y + ",IF(C9<=100," + p.B + "+(C8-5)*" + p.x + "," + p.B + "+(C8-5)*" + p.x + ")))"; }, d: "no ramo pesado e longe esquece a distância", k: "ramo", bate: function () { return [10, 200]; } }],
    bat: function (p, g) { return [[0, 0], [5, 100], [6, 100], [5, 101], [6, 101], [10, 200], [3, 300], [40, 50], [5.5, 100.5]].concat(serie(10, function () { return [g.ent(0, 400) / 10, g.ent(0, 600)]; })); },
    sol2: function (p) { return "=LET(kg;MÁXIMO(0;C8-5); km;MÁXIMO(0;C9-100); " + br(p.B) + "+kg*" + br(p.x) + "+km*" + br(p.y) + ")"; } }
};
// os mutantes da fase 7: o carro bom e 5 mutantes de UM caractere ou UM pedaço (nenhum é equivalente ao bom)
var MUT = {
  estac: function (p) { var c = function (r, s) { return p.H1 + "+" + p.HA + "*MAX(0," + r + "(" + s + "/60,0)-1)"; };
    return [{ f: "=IF(C8<" + p.G + ",0,MIN(" + p.T + "," + c("ROUNDUP", "C8") + "))", d: "< na carência" },
      { f: "=IF(C8<=" + p.G + ",0,MIN(" + p.T + "," + c("ROUND", "C8") + "))", d: "ARRED no lugar de ARREDONDAR.PARA.CIMA" },
      { f: "=IF(C8<=" + p.G + ",0," + c("ROUNDUP", "C8") + ")", d: "sem o teto" },
      { f: "=IF(C8<=" + p.G + ",0,MIN(" + p.T + "," + c("ROUNDUP", "(C8-" + p.G + ")") + "))", d: "conta as horas só depois da carência" },
      { f: "=IF(C8<=" + p.G + ",0,MIN(" + p.T + "," + p.H1 + "+" + p.HA + "*MAX(0,ROUNDUP(C8/60,0))))", d: "esquece o −1 (cobra a 1ª hora duas vezes)" }]; },
  energia: function (p) {
    return [{ f: "=IF(C8<=100,C8*" + p.a + ",IF(C8<=200,100*" + p.a + "+(C8-100)*" + p.b + ",100*" + p.a + "+100*" + p.b + "+(C8-200)*" + p.b + "))", d: "faixa de cima com o preço do meio" },
      { f: "=IF(C8<=100,C8*" + p.a + ",IF(C8<=200,C8*" + p.b + ",100*" + p.a + "+100*" + p.b + "+(C8-200)*" + p.c + "))", d: "ramo do meio sem faixa" },
      { f: "=IF(C8<=100,C8*" + p.b + ",IF(C8<=200,100*" + p.a + "+(C8-100)*" + p.b + ",100*" + p.a + "+100*" + p.b + "+(C8-200)*" + p.c + "))", d: "1ª faixa com o preço do meio" },
      { f: "=IF(C8<=100,C8*" + p.a + ",IF(C8<=200,100*" + p.a + "+(C8-100)*" + p.b + ",100*" + p.a + "+(C8-100)*" + p.c + "))", d: "faixa de cima sem a faixa do meio" },
      { f: "=IF(C8<=100,C8*" + p.a + ",IF(C8<=200,100*" + p.a + "+(C8-100)*" + p.b + ",100*" + p.a + "+100*" + p.b + "+(C8-200)*" + p.c + "+" + p.c + "))", d: "cobra 1 kWh a mais na faixa de cima" }]; }
};

// ---------------------------------------------------------------- a pista de cada fase (os carros sorteados por aluno)
var POOL = [null, ["frete", "comissao", "nota", "atacado", "meia", "estoque"], ["frete", "comissao", "nota", "atacado", "meia", "estoque"],
  ["ticket", "pendente", "pedido", "meta"], ["cep", "placa", "codped", "fone"], ["frete", "comissao", "nota", "atacado", "meia", "estoque", "ticket", "pendente", "pedido", "meta"],
  ["estac", "energia", "fretekg"], ["estac", "energia"], ["frete", "comissao", "nota", "atacado", "meia", "estoque"]];
var NCARROS = [null, 4, 4, 4, 4, 4, 3, 2, 3];
var ABAS = [null, "CRASH 1 TRADUÇÃO", "CRASH 2 FRONTEIRA", "CRASH 3 VAZIO", "CRASH 4 TEXTO", "CRASH 5 OFICINA", "CRASH 6 CAIXA-PRETA", "CRASH 7 MUTANTES", "CRASH SEGREDO"];
// um carro: modelo, parâmetros, protótipo e se ele tem defeito (o sorteio garante bons e ruins nas fases que julgam)
function carros(k, U) {
  var g = Sorte("CRASH26|" + U + "|" + k), ids = g.emb(POOL[k].slice()).slice(0, NCARROS[k]), n = ids.length;
  var ruim = serie(n, function (i) { return k === 5 || (k === 8 ? i < 2 : k >= 2 && k <= 6 ? i % 2 === 0 : false); });
  if (k >= 2 && k <= 4 || k === 6) { g.emb(ruim); if (!ruim.some(Boolean)) ruim[0] = true; if (ruim.every(Boolean)) ruim[n - 1] = false; }
  if (k === 3) ruim = ruim.map(function () { return true; }).map(function (x, i) { return i !== n - 1 || g.r() < 0.4; }); // a fase do vazio é quase toda de carros com defeito
  if (k === 8) g.emb(ruim);
  return ids.map(function (id, i) {
    var Mo = M[id], p = Mo.p(g), c = { k: k, i: i, id: id, p: p, ruim: !!ruim[i] };
    if (k === 7) { c.ok = Mo.ok(p); c.mut = MUT[id](p); return c; }
    if (k === 8) { c.K = g.um([1313, 4242, 7777, 2468, 9091, 3141, 5432, 1717]); c.proto = c.ruim ? Mo.fant(p, c.K) : Mo.ok(p); c.Kv = Mo.kv(c.K); c.kx = Mo.kx(p, c.Kv); return c; }
    if (c.ruim) { var b = g.um(Mo.bugs); c.proto = b.f(p); c.bug = b; } else c.proto = Mo.ok2 && g.r() < 0.5 ? Mo.ok2(p) : Mo.ok(p);
    return c;
  });
}
function bateria(c) { var Mo = M[c.id]; return Mo.bat(c.p, Sorte("BAT26|" + c.id + "|" + JSON.stringify(c.p))).filter(function (x) { return Mo.dom(x) && (c.k !== 8 || !x.some(function (v) { return v === c.Kv; })); }); }
function espera(c, x) { return M[c.id].spec(c.p, x); }

// ---------------------------------------------------------------- ficha, fases, mediação
var FICHA = [null,
  [["carros", "Os 4 carros traduzidos para o Excel em português e aprovados", 1], ["sol", "2ª solução que passa na bateria inteira, sem copiar o protótipo", 1], ["dif", "2ª solução escrita de outro jeito (não é a mesma fórmula)", 0], ["semPista", "Sem pista", 0]],
  [["carros", "Os 4 carros julgados certo (aprovar o bom, reprovar o ruim com o boneco que bate)", 1], ["sol", "2ª solução que passa na bateria inteira", 1], ["prim", "Todos certos na 1ª tentativa", 0], ["semPista", "Sem pista", 0]],
  [["carros", "Os 4 carros julgados certo, com o boneco vazio, zero ou negativo que bate", 1], ["sol", "2ª solução que passa na bateria inteira", 1], ["prim", "Todos certos na 1ª tentativa", 0], ["semPista", "Sem pista", 0]],
  [["carros", "Os 4 carros julgados certo, com o texto que engana o protótipo", 1], ["regex", "2ª solução com REGEXTEST que passa na bateria", 1], ["prim", "Todos certos na 1ª tentativa", 0], ["semPista", "Sem pista", 0]],
  [["carros", "Os 4 protótipos consertados no próprio lugar (F8) e aprovados pela bateria", 1], ["sol", "2ª solução que passa na bateria inteira", 1], ["prim", "Todos consertados na 1ª tentativa", 0], ["semPista", "Sem pista", 0]],
  [["carros", "Os 3 carros julgados certo", 1], ["let", "2ª solução com LET que passa na bateria", 1], ["prim", "Todos certos na 1ª tentativa", 0], ["semPista", "Sem pista", 0]],
  [["carros", "Os 5 mutantes de cada rodada eliminados com no máximo 6 bonecos", 1], ["intacto", "Carro bom e mutantes sem alteração", 1], ["poucos", "Rodadas fechadas com 4 bonecos ou menos", 0], ["semPista", "Sem pista", 0]],
  [["carros", "Os fantasmas reprovados com o boneco da porta dos fundos e o carro limpo aprovado", 1], ["sol", "2ª solução que passa na bateria inteira", 1]]];
var FASES = [null,
  { nome: "A RESPOSTA EM INGLÊS", ic: "🌎", cor: "#1F618D", quem: "A Engenheira-chefe",
    regra: "A IA respondeu com a sintaxe em inglês (IF, vírgula, ponto decimal). Escreva o protótipo em F8 no Excel em português, a sua 2ª solução em F11 e aprove (todos os carros desta fase são bons).",
    brief: "Bem-vindo ao laboratório! Pedimos a uma IA as fórmulas dos carros novos e ela respondeu como se o Excel fosse em inglês. Antes de testar qualquer coisa, o carro precisa existir aqui: traduza, monte a sua 2ª solução e só aprove depois de comparar.",
    ex: ["A IA respondeu: =IF(C8>=100,C8*0.9,C8)", "No Excel em português: =SE(C8>=100;C8*0,9;C8)   ·   2ª solução: =C8*SE(C8>=100;0,9;1)", "Nome da função traduzido (IF → SE), vírgula entre argumentos vira ponto e vírgula, e o ponto decimal vira vírgula. A 2ª solução chega ao mesmo resultado por outro caminho."],
    trab: "No trabalho: a fórmula que veio de um site, de um colega ou de uma IA só entra na planilha da empresa depois de traduzida e conferida." },
  { nome: "O BONECO NA FRONTEIRA", ic: "🧱", cor: "#922B21", quem: "A Engenheira-chefe",
    regra: "Agora a IA escreveu o protótipo direto em F8. Escreva a sua 2ª solução em F11 e procure o boneco que faz o carro bater. Bom: APROVAR. Com defeito: deixe o boneco que bate em C8 (e C9) e REPROVAR.",
    brief: "Os carros já vêm montados. Quase sempre a IA erra no mesmo lugar: na fronteira do requisito. \"A partir de 200\" inclui o 200? O boneco mais valioso é o que fica exatamente no limite.",
    ex: ["Requisito: brinde para compras a partir de R$ 50 (inclusive). Protótipo: =SE(C8>50;\"BRINDE\";\"\")", "Boneco 49,99 · 50 · 50,01  →  no 50 o protótipo diz \"\" e o requisito diz BRINDE: bateu. REPROVAR com C8 = 50.", "\"A partir de\", \"no mínimo\" e \"ou mais\" pedem >=. \"Acima de\" pede >. O limite exato é o primeiro boneco a testar."],
    trab: "No trabalho: a regra de comissão, de frete ou de desconto que a IA escreveu e que paga errado justamente o cliente que bate o limite." },
  { nome: "O VAZIO, O ZERO E O NEGATIVO", ic: "🕳️", cor: "#6E2C00", quem: "A Engenheira-chefe",
    regra: "Carros que esquecem o vazio, o zero ou o negativo. Use bonecos vazios (Delete na entrada), zero e negativos dentro das regras do requisito. Bom: APROVAR. Com defeito: REPROVAR com o boneco que bate.",
    brief: "Nesta pista os carros andam bem com números comuns e batem quando a entrada some. No Excel, a célula vazia vale zero numa conta, e é igual a \"\" numa comparação. A IA quase nunca lembra disso.",
    ex: ["Requisito: média = total ÷ dias; sem dias, mostrar 0. Protótipo: =SE(C9=\"\";0;C8/C9)", "Boneco C9 vazio → 0 (ok). Boneco C9 = 0 → #DIV/0! (bateu). REPROVAR com C9 = 0.", "Teste sempre: vazio, zero e negativo. SE(C9>0;…) cobre o vazio e o zero de uma vez; SEERRO esconde o erro, mas troca a resposta se o requisito pedir outra coisa."],
    trab: "No trabalho: o relatório que mostra #DIV/0! no mês sem vendas, ou que dá a nota zero como \"não lançada\"." },
  { nome: "O TEXTO DISFARÇADO", ic: "🔤", cor: "#117A65", quem: "A Engenheira-chefe",
    regra: "Carros que validam textos (CEP, placa, código, celular). A sua 2ª solução precisa usar REGEXTEST. Procure o texto que engana o protótipo. Bom: APROVAR. Com defeito: REPROVAR com esse texto em C8.",
    brief: "A IA adora validar texto contando caracteres. Só que ABCDE-FGH tem 9 caracteres e um hífen no lugar certo. E quando ela usa REGEX, às vezes esquece o começo (^) e o fim ($) do padrão.",
    ex: ["Requisito: matrícula = 2 letras maiúsculas e 4 algarismos (AB1234). Protótipo: =SE(NÚM.CARACT(C8)=6;\"OK\";\"ERRO\")", "2ª solução: =SE(REGEXTEST(C8;\"^[A-Z]{2}\\d{4}$\");\"OK\";\"ERRO\")  ·  boneco que bate: ABCDEF", "^ prende no começo e $ no fim: sem eles, o padrão aceita sobra antes ou depois. \\d é um algarismo, [A-Z] uma letra maiúscula, {4} repete quatro vezes."],
    trab: "No trabalho: barrar CEP, placa, código de produto ou telefone digitados errado antes que entrem no cadastro." },
  { nome: "A OFICINA", ic: "🔧", cor: "#B9770E", quem: "O Mecânico",
    regra: "Todos os carros desta fase têm defeito. Conserte o protótipo no próprio lugar (F8), confira com a sua 2ª solução em F11 e aperte CONSERTEI: a bateria inteira precisa passar no protótipo consertado.",
    brief: "Reprovar é fácil; o cliente quer o carro andando. Ache o defeito, conserte a fórmula da IA em F8 e mande para a bateria. A sua 2ª solução continua lá para comparar.",
    ex: ["Protótipo: =SE(C8>200;0;15) para frete grátis a partir de 200.", "Conserto: =SE(C8>=200;0;15)  ·  a bateria passa nos bonecos 199,99, 200 e 200,01.", "Consertar é mudar o mínimo: o sinal, o ramo esquecido, o tratamento do vazio. Depois de consertar, teste de novo as bordas."],
    trab: "No trabalho: corrigir a fórmula que alguém trouxe pronta, sem reescrever a planilha inteira." },
  { nome: "A CAIXA-PRETA", ic: "📦", cor: "#4A235A", quem: "A Engenheira-chefe",
    regra: "Protótipos longos, com contas repetidas. Escreva a sua 2ª solução com LET (nomes para cada pedaço) e compare. Bom: APROVAR. Com defeito: REPROVAR com o boneco que bate.",
    brief: "Quanto maior a fórmula, mais fácil esconder um ramo errado. Não tente ler tudo de uma vez: reescreva o requisito com LET, um nome por ideia, e deixe a comparação mostrar onde a IA errou.",
    ex: ["Requisito: até 10 itens R$ 5 cada; acima de 10, R$ 4 cada só nos que passam de 10.", "=LET(q;C8; base;MÍNIMO(q;10); extra;MÁXIMO(0;q-10); base*5+extra*4)", "LET dá nome aos pedaços (base, extra). A fórmula fica do tamanho do requisito e cada nome pode ser testado sozinho."],
    trab: "No trabalho: conferir a fórmula gigante que ninguém mais entende antes de usar o resultado num contrato." },
  { nome: "OS MUTANTES", ic: "🧬", cor: "#145A32", quem: "A Engenheira-chefe",
    regra: "Agora você monta a bateria: a IA deixou o carro bom (F) e 5 mutantes (G a K), cada um com um defeito escondido. Escreva até 6 bonecos (C8:C13) que façam os 5 mutantes baterem em algum boneco.",
    brief: "Inverteu! Uma boa bateria de testes é aquela que pega QUALQUER defeito. Cada mutante é o carro bom com um errinho. Se algum sobrevive aos seus bonecos, falta um caso na sua bateria.",
    ex: ["Carro bom: frete grátis a partir de 200. Mutantes: >200, >=199, frete 16, ...", "Bonecos: 199,99 · 200 · 500 → cada mutante dá diferente do carro bom em pelo menos um deles.", "Mutante que sobrevive mostra o teste que faltou: uma fronteira, um ramo, um teto. Poucos bonecos bem escolhidos valem mais que muitos ao acaso."],
    trab: "No trabalho: montar a lista de casos-teste de uma planilha crítica (folha de pagamento, preço, imposto) que vai ser usada todo mês." },
  { nome: "O CARRO FANTASMA", ic: "👻", cor: "#7D6608", quem: "A Engenheira-chefe",
    regra: "Segredo: alguns protótipos passam em todos os testes comuns e têm uma porta dos fundos: um número que ninguém testaria muda o resultado. Leia a fórmula (F2 ou Ctrl+'), ache o número e REPROVAR com ele. O carro limpo: APROVAR.",
    brief: "O último segredo do laboratório: teste não substitui leitura. Uma IA (ou alguém mal-intencionado) pode esconder uma exceção que nenhuma bateria acharia. Abra a fórmula e leia cada pedaço.",
    ex: ["Protótipo: =SE(OU(C8>=200;C8=43,21);0;15)", "Bateria comum: passa. Leitura: OU(…;C8=43,21) dá frete grátis para R$ 43,21. Boneco 43,21 → bateu.", "Número solto numa fórmula, sem estar no requisito, é suspeito. Leia antes de confiar."],
    trab: "No trabalho: a fórmula que dá desconto para um único cliente, escondida numa planilha de preços." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Engenheira: \"O Excel aceitou a sua fórmula? Que nome tem o IF em português? E o separador entre os argumentos, e o ponto decimal?\"",
  "Engenheira: \"O requisito diz 'a partir de', 'até' ou 'acima de'? Qual é o número exato do limite? O que o protótipo faz com ele?\"",
  "Engenheira: \"Você já apagou a entrada (Delete) para testar o vazio? E o zero? O requisito trata os dois do mesmo jeito?\"",
  "Engenheira: \"Que texto tem o tamanho certo e o formato errado? E se você puser uma letra a mais no começo ou no fim, o protótipo percebe?\"",
  "Mecânico: \"Qual boneco faz o protótipo bater? Qual pedaço da fórmula decide esse caso? Mude só esse pedaço.\"",
  "Engenheira: \"Quantos pedaços tem o requisito? Dê um nome a cada um no LET. Em qual faixa de entrada a sua solução e a da IA se separam?\"",
  "Engenheira: \"Qual mutante sobreviveu? Que tipo de defeito ele tem (fronteira, ramo, teto)? Que boneco cai exatamente nesse defeito?\"",
  "Engenheira: \"Tem algum número na fórmula que não aparece no requisito? O que acontece se o boneco for exatamente esse número?\""];

// ---------------------------------------------------------------- EXCEL: montar o carro e ler o laboratório (fora do painel: o teste usa também)
var COR_ENT = "#FFF2CC";
async function montaCarro(c, ab) {
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(ab); ws.activate();
    ws.getRange("A5:Q40").clear(); await ctx.sync();
    function g(a) { return ws.getRange(a); }
    var Mo = M[c.id], ent = Mo.ent;
    g("B5").values = [["📋 REQUISITO (carro " + (c.i + 1) + ")"]]; g("B5").format.font.bold = true; g("B5").format.font.color = "#1F3A5F";
    g("C5").values = [[Mo.req(c.p)]]; g("C5").format.font.color = "#1F3A5F"; g("C5").format.font.italic = true;
    g("B7:C7").values = [["🧍 BONECO", "você muda ✍️"]]; g("B7:C7").format.fill.color = "#1F3A5F"; g("B7:C7").format.font.color = "#FFFFFF"; g("B7:C7").format.font.bold = true;
    ent.forEach(function (r, j) { g("B" + (8 + j)).values = [[r]]; g("C" + (8 + j)).format.fill.color = COR_ENT; });
    var b0 = bateria(c)[1] || bateria(c)[0]; g("C8:C" + (7 + ent.length)).values = ent.map(function (r, j) { return [b0[j]]; });
    if (Mo.txt) g("C8").numberFormat = [["@"]];
    if (c.k === 1) { g("E6").values = [["🤖 RESPOSTA DA IA (sintaxe em inglês): " + c.proto]]; g("E6").format.font.color = "#7F7F7F"; g("E6").format.font.italic = true; }
    g("E8").values = [["🤖 PROTÓTIPO DA IA"]]; g("E11").values = [["🧑 SUA 2ª SOLUÇÃO"]]; g("E13").values = [["💥 COLISÃO?"]];
    ["E8", "E11", "E13"].forEach(function (a) { g(a).format.font.bold = true; });
    if (c.k === 1) { g("F8").format.fill.color = "#E8F6F3"; g("G8").values = [["← traduza a resposta da IA aqui"]]; g("G8").format.font.color = "#7F7F7F"; }
    else { g("F8").formulas = [[c.proto]]; g("F8").format.fill.color = "#F2F3F4"; if (c.k === 5) { g("G8").values = [["← conserte aqui"]]; g("G8").format.font.color = "#B9770E"; } }
    g("F11").format.fill.color = "#E8F6F3"; g("G11").values = [["← a sua fórmula (sem citar F8)"]]; g("G11").format.font.color = "#7F7F7F";
    g("F13").formulas = [["=IF(OR(F8=\"\",F11=\"\"),\"—\",IFERROR(IF(F8=F11,\"✔ iguais\",\"💥 BATEU\"),\"💥 BATEU\"))"]]; g("F13").format.font.bold = true;
    g("B:B").format.columnWidth = 150; g("C:C").format.columnWidth = 110; g("D:D").format.columnWidth = 16; g("E:E").format.columnWidth = 130; g("F:F").format.columnWidth = 120;
    g("C8").select(); await ctx.sync();
  });
}
// lê o boneco, as fórmulas e os resultados de agora
async function leCarro(c, ab) {
  return Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(ab), n = M[c.id].ent.length, e = ws.getRange("C8:C" + (7 + n)), f = ws.getRange("F8:F11");
    e.load("values"); f.load("values,formulas"); await ctx.sync();
    return { x: e.values.map(function (l) { return l[0]; }), f8: String(f.formulas[0][0]), f11: String(f.formulas[3][0]), v8: f.values[0][0], v11: f.values[3][0] };
  });
}
// A BATERIA: escreve cada boneco nas entradas e lê o protótipo e a 2ª solução; devolve a 1ª falha de cada um. aoPasso(i, n) anima o painel.
async function rodaBateria(c, ab, lista, aoPasso) {
  var n = M[c.id].ent.length, res = { proto: null, sol: null, n: lista.length };
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(ab), e = ws.getRange("C8:C" + (7 + n)), f = ws.getRange("F8:F11");
    for (var i = 0; i < lista.length; i++) {
      var x = lista[i]; e.values = x.map(function (v) { return [v]; }); f.load("values"); await ctx.sync();
      var esp = espera(c, x), v8 = f.values[0][0], v11 = f.values[3][0];
      if (!res.proto && !iguais(v8, esp)) res.proto = { x: x, v: v8, e: esp };
      if (!res.sol && !iguais(v11, esp)) res.sol = { x: x, v: v11, e: esp };
      if (aoPasso) aoPasso(i, lista.length, iguais(v8, esp), iguais(v11, esp));
    }
  });
  return res;
}
async function poeBoneco(c, ab, x) { await Excel.run(async function (ctx) { var n = M[c.id].ent.length; ctx.workbook.worksheets.getItem(ab).getRange("C8:C" + (7 + n)).values = x.map(function (v) { return [v]; }); await ctx.sync(); }); }
// o JULGAMENTO de um carro (fases 1 a 6 e segredo). acao: "aprovar" | "reprovar" | "consertei". Devolve { ok, d: [motivos], crit: {sol, regex, let} }.
async function julga(c, ab, acao, aoPasso) {
  var L = await leCarro(c, ab), Mo = M[c.id], d = [], crit = {}, b = L.x.slice();
  if (!eF(L.f11)) d.push("F11 não tem fórmula: a 2ª solução precisa ser uma fórmula (valor digitado não passa na bateria)");
  else if (citaF8(L.f11)) d.push("a sua 2ª solução cita F8: ela tem que chegar ao resultado sozinha, sem copiar o protótipo");
  if (c.k === 1 && !eF(L.f8)) d.push("F8 está sem a tradução do protótipo");
  if (c.k !== 1 && c.k !== 5 && norm(L.f8) !== norm(c.proto)) d.push("o protótipo da IA em F8 foi alterado: nesta fase você julga, não conserta (o PALCO vai pôr o original de volta)");
  if (c.k === 5 && eF(L.f8) && citaF8(L.f8)) d.push("F8 cita ele mesmo");
  if (c.k === 5 && eF(L.f8) && /(^|[^A-Z0-9_])\$?F\$?11(?![0-9])/.test(norm(L.f8))) d.push("o conserto em F8 copia a sua 2ª solução (F11): conserte a fórmula da IA");
  if (d.length) return { ok: false, d: d, crit: crit, fatal: true };
  var bat = bateria(c), r = await rodaBateria(c, ab, bat, aoPasso);
  await poeBoneco(c, ab, b);
  crit.sol = !r.sol; crit.regex = crit.sol && temFn(L.f11, "REGEXTEST"); crit.let = crit.sol && temFn(L.f11, "LET"); crit.dif = norm(L.f11) !== norm(L.f8);
  if (r.sol) d.push("a sua 2ª solução bateu no boneco " + boneco(r.sol.x) + ": deu " + JSON.stringify(r.sol.v) + " e o requisito pede " + JSON.stringify(r.sol.e));
  if (c.k === 4 && crit.sol && !crit.regex) d.push("nesta fase a 2ª solução precisa usar REGEXTEST");
  if (c.k === 6 && crit.sol && !crit.let) d.push("nesta fase a 2ª solução precisa usar LET");
  if (c.k === 1 || c.k === 5) {
    if (acao !== (c.k === 1 ? "aprovar" : "consertei")) d.push(c.k === 1 ? "nesta fase os carros são bons: traduza e APROVE" : "nesta fase você conserta F8 e aperta CONSERTEI");
    else if (r.proto) d.push((c.k === 1 ? "a sua tradução em F8" : "o protótipo consertado") + " bateu no boneco " + boneco(r.proto.x) + ": deu " + JSON.stringify(r.proto.v) + " e o requisito pede " + JSON.stringify(r.proto.e));
    var fn1 = (c.proto.match(/([A-Z]+)\(/) || [])[1];
    if (c.k === 1 && fn1 && eF(L.f8) && !temFn(L.f8, fn1)) d.push("a tradução precisa usar a mesma função da IA (" + fn1 + " = " + (PT[fn1] || fn1) + ")");
    return { ok: !d.length, d: d, crit: crit, bat: r };
  }
  // fases 2, 3, 4, 6 e segredo: aprovar o bom, reprovar o ruim com o boneco que bate
  if (acao === "aprovar") { if (c.ruim) d.push("você aprovou um carro com defeito: " + (r.proto ? "ele bate no boneco " + boneco(r.proto.x) + " (deu " + JSON.stringify(r.proto.v) + ", o requisito pede " + JSON.stringify(r.proto.e) + ")" : "a bateria comum não pega, mas ele tem uma porta dos fundos")); }
  else if (acao === "reprovar") {
    if (!c.ruim) d.push("este carro é bom: a bateria inteira passou nele");
    else if (!Mo.dom(b)) d.push("o seu boneco (" + boneco(b) + ") está fora das regras do requisito: use entradas que o requisito permite");
    else { var v = await valorEm(c, ab, b), e = espera(c, b); if (iguais(v, e)) d.push("o seu boneco (" + boneco(b) + ") não faz o carro bater: o protótipo deu " + JSON.stringify(v) + ", igual ao requisito"); }
  } else d.push("ação desconhecida");
  return { ok: !d.length, d: d, crit: crit, bat: r };
}
async function valorEm(c, ab, x) {
  return Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ab), n = M[c.id].ent.length; ws.getRange("C8:C" + (7 + n)).values = x.map(function (v) { return [v]; }); var f = ws.getRange("F8"); f.load("values"); await ctx.sync(); return f.values[0][0]; });
}
// fase 7: o carro bom em F, 5 mutantes em G:K, até 6 bonecos em C8:D13
var MLIN = 6;
async function montaMutantes(c, ab) {
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(ab); ws.activate(); ws.getRange("A5:Q40").clear(); await ctx.sync();
    function g(a) { return ws.getRange(a); }
    var Mo = M[c.id];
    g("B5").values = [["📋 REQUISITO (rodada " + (c.i + 1) + ")"]]; g("B5").format.font.bold = true; g("C5").values = [[Mo.req(c.p)]]; g("C5").format.font.italic = true; g("C5").format.font.color = "#1F3A5F";
    g("B7:K7").values = [["Nº", Mo.ent[0] + " ✍️", "", "", "🚗 CARRO BOM", "🧬 M1", "🧬 M2", "🧬 M3", "🧬 M4", "🧬 M5"]];
    g("B7:K7").format.fill.color = "#145A32"; g("B7:K7").format.font.color = "#FFFFFF"; g("B7:K7").format.font.bold = true;
    g("B8:B13").values = serie(MLIN, function (i) { return [i + 1]; }); g("C8:C13").format.fill.color = COR_ENT;
    var fs = [c.ok].concat(c.mut.map(function (m) { return m.f; }));
    g("F8:K13").formulas = serie(MLIN, function (i) { return fs.map(function (f) { return "=IF($C" + (8 + i) + "=\"\",\"\"," + f.slice(1).replace(/C8/g, "$C" + (8 + i)) + ")"; }); });
    g("F14:K14").formulas = [["", "", "", "", "", ""].map(function (z, j) { if (!j) return "=\"mutante vivo?\""; var L = String.fromCharCode(70 + j); return "=IF(SUMPRODUCT(--($C8:$C13<>\"\"),--(" + L + "8:" + L + "13<>$F8:$F13))>0,\"💀 MORTO\",\"🧬 VIVO\")"; })];
    g("F14:K14").format.font.bold = true;
    g("B:B").format.columnWidth = 40; g("C:C").format.columnWidth = 110; g("F:K").format.columnWidth = 80;
    g("C8").select(); await ctx.sync();
  });
}
function mutF(c, i, j) { var f = j === 0 ? c.ok : c.mut[j - 1].f; return "=IF($C" + (8 + i) + "=\"\",\"\"," + f.slice(1).replace(/C8/g, "$C" + (8 + i)) + ")"; }
async function julgaMutantes(c, ab) {
  return Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(ab), e = ws.getRange("C8:C13"), r = ws.getRange("F8:K13"); e.load("values"); r.load("values,formulas"); await ctx.sync();
    var intacto = r.formulas.every(function (l, i) { return l.every(function (f, j) { return norm(f) === norm(mutF(c, i, j)); }); }), usados = [], fora = 0;
    e.values.forEach(function (l, i) { if (!vazio(l[0])) { if (M[c.id].dom([l[0]])) usados.push(i); else fora++; } });
    var morto = c.mut.map(function (m, j) { return usados.some(function (i) { var v = r.values[i][j + 1], bom = espera(c, [e.values[i][0]]); return !iguais(v, bom); }); });
    return { intacto: intacto, usados: usados.length, fora: fora, morto: morto, bonecos: usados.map(function (i) { return e.values[i][0]; }) };
  });
}

if (PALCO.teste) PALCO.teste.crash = { M: M, MUT: MUT, POOL: POOL, NCARROS: NCARROS, ABAS: ABAS, carros: carros, bateria: bateria, espera: espera, iguais: iguais, emPt: emPt, br: br, boneco: boneco,
  montaCarro: montaCarro, leCarro: leCarro, rodaBateria: rodaBateria, julga: julga, montaMutantes: montaMutantes, julgaMutantes: julgaMutantes, mutF: mutF,
  FASES: FASES, FICHA: FICHA, VALOR: VALOR, TOTAL: TOTAL, PISTAS: PISTAS, MEDALHAS: MEDALHAS, Sorte: Sorte };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return;
  try { var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain(); o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05); } catch (e) {}
}
function tic() { tom(900, 0.04, 0.02, "square"); }
function batida() { tom(140, 0.35, 0.08, "sawtooth", 0, 50); tom(90, 0.5, 0.06, "square", 0.05, 40); }
function passou() { [523, 659, 784, 1047].forEach(function (f, i) { tom(f, 0.16, 0.04, "triangle", i * 0.07); }); }
function sirene() { tom(700, 0.25, 0.04, "sine", 0, 1000); tom(1000, 0.25, 0.04, "sine", 0.25, 700); }
var CSS = ".cr-pista{position:relative;background:linear-gradient(180deg,#0B1D2B,#13293D);border:3px solid #F4D03F;border-radius:14px;padding:8px;margin:6px 0;overflow:hidden;min-height:60px}" +
  ".cr-ests{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-bottom:6px}.cr-est{background:#102435;border:1px solid #2E4053;border-radius:6px;text-align:center;font-size:16px;padding:2px 0;opacity:.75}" +
  ".cr-est small{display:block;font-size:9px;color:#AED6F1}.cr-est.ok{background:#1E5631;border-color:#33C481;opacity:1}.cr-est.pul{opacity:.4}.cr-est.atual{outline:2px solid #F4D03F;opacity:1}" +
  ".cr-trilho{position:relative;height:46px;background:repeating-linear-gradient(90deg,#1C2833 0 18px,#212F3D 18px 36px);border-radius:8px;margin:6px 0;overflow:hidden}" +
  ".cr-muro{position:absolute;right:6px;top:4px;bottom:4px;width:16px;background:repeating-linear-gradient(0deg,#C0392B 0 8px,#ECF0F1 8px 16px);border-radius:3px}" +
  ".cr-carro{position:absolute;left:6px;top:6px;font-size:30px;transition:left .5s ease-in;transform:scaleX(-1)}.cr-carro.bateu{animation:crB .4s 3}.cr-carro.foi{left:calc(100% - 50px)}" +
  "@keyframes crB{0%{transform:scaleX(-1) rotate(0)}50%{transform:scaleX(-1) rotate(-14deg)}100%{transform:scaleX(-1) rotate(0)}}" +
  ".cr-bat{display:flex;flex-wrap:wrap;gap:2px;margin:4px 0}.cr-bat i{width:10px;height:10px;border-radius:2px;background:#2E4053}.cr-bat i.ok{background:#27AE60}.cr-bat i.mal{background:#E74C3C}.cr-bat i.meio{background:#F39C12}" +
  ".cr-car{display:grid;gap:4px;margin:6px 0}.cr-c{text-align:center;font-size:18px;background:#102435;border-radius:6px;padding:4px 0;border:1px solid #2E4053}.cr-c.vez{outline:2px solid #F4D03F}.cr-c.ok{background:#1E5631}.cr-c.mal{background:#641E16}" +
  ".cr-eng{background:#102435;border-left:5px solid #F4D03F;color:#EAF2F8;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:14px;min-height:22px}.cr-eng.mal{background:#3B0F0B;border-color:#E74C3C;color:#FADBD8}.cr-eng.pr{background:#2C2A10;border-color:#F7DC6F;color:#FFF5CC}" +
  ".cr-ctl{display:flex;gap:6px;flex-wrap:wrap}.cr-ctl .roda{flex:1;min-width:120px;font-size:15px}" +
  ".cr-ficha{background:#0B0E11;border:1px solid #2A313A;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:12px}.cr-ficha .tt{display:block;color:#D9A441;margin-bottom:4px;letter-spacing:1px}" +
  ".cr-ficha div{display:flex;gap:6px;align-items:center;margin:2px 0}.cr-ficha span{flex:1}.cr-ficha em{font-style:normal;font-size:9px;color:#E74C3C;border:1px solid #E74C3C;border-radius:8px;padding:0 5px}.cr-ficha em.d{color:#9FB3C8;border-color:#9FB3C8}" +
  ".cr-cod{white-space:pre-wrap;overflow:auto;background:#0B0E11;border:1px dashed #F4D03F;border-radius:8px;padding:8px;font:12px Consolas,monospace;color:#F9E79F;margin:6px 0}" +
  ".cr-pauta{background:#0B0E11;border-radius:8px;padding:6px 10px;margin:6px 0;font-size:13px}.cr-pauta b{display:block;color:#D9A441;font-size:11px;letter-spacing:1px}" +
  ".cr-mut{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:6px 0}.cr-m{text-align:center;background:#102435;border:1px solid #2E4053;border-radius:6px;padding:4px 0;font-size:18px}.cr-m small{display:block;font-size:9px;color:#AED6F1}.cr-m.morto{background:#1E5631}";
function injetaCSS() { if (!document.getElementById("crash26css")) { var s = document.createElement("style"); s.id = "crash26css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

return function laboratorio(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_crash26_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null, feitos: [], crit: {} }); }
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

  // ============================================================ EXCEL: a aba de cada pista
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), Fz = FASES[k]; function g(a) { return ws.getRange(a); }
      ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
      g("A1:Q1").format.fill.color = "#0B1D2B"; g("B1").values = [["🚗 LABORATÓRIO DE CRASH TEST · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]];
      g("B1").format.font.size = 14; g("B1").format.font.bold = true; g("B1").format.font.color = "#F4D03F"; g("1:1").format.rowHeight = 24;
      g("B2").values = [["👤 " + U + " · dados fictícios · o PALCO escreve a bateria nas células amarelas quando você decide"]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#7F7F7F";
      g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true; g("B3").format.font.color = "#922B21";
      g("A1").select(); await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function existe(nome) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync(); return !w.isNullObject; }); }
  async function garante(k) { if (!st.abas[k] || !(await existe(ABAS[k]))) await monta(k); }
  async function irPara(k) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange("C8").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ painel
  function pistaHTML(k, n) {
    return '<div class="cr-pista"><div class="cr-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="cr-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="cr-trilho"><div class="cr-muro"></div><div class="cr-carro" id="carro">🚗</div></div><div class="cr-bat" id="bat"></div><div class="cr-car" id="cars" style="grid-template-columns:repeat(' + n + ',1fr)">' +
        serie(n, function (i) { return '<div class="cr-c" id="c' + i + '">🚗</div>'; }).join("") + "</div>" : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DO LABORATÓRIO") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }
  function monFicha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r == null ? null : !!r }; }); }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O LABORATÓRIO <span>DE CRASH TEST</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🚗 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + pistaHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">O laboratório · você decide o que a IA pode mandar para a rua</div><div class="cr-eng" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (CRASH 1 a CRASH 7) com um carro por vez: o REQUISITO, o BONECO (células amarelas, você muda), o PROTÓTIPO da IA em F8 e a SUA 2ª SOLUÇÃO em F11.</li>" +
        "<li>Mude o boneco e veja a luz COLISÃO? em F13. Quando decidir, aperte ✅ APROVAR, 💥 REPROVAR (com o boneco que bate nas células amarelas) ou 🔧 CONSERTEI (fase 5).</li>" +
        "<li>Antes de aceitar a sua decisão, o PALCO roda a BATERIA: escreve 15 a 30 bonecos nas entradas e confere o protótipo e a sua 2ª solução em cada um. Decisão errada = −5% na fase. Pista −10.</li>" +
        "<li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade. Todos os dados são fictícios.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · decisões erradas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O CARRO FANTASMA</b><small>vale ' + BONUS + " pts · depois da fase 7 · protótipos que passam em todos os testes comuns e escondem uma porta dos fundos</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "A Engenheira-chefe: \"A IA desenha um carro novo a cada minuto. Alguns são ótimos, outros batem no primeiro muro. Aqui nada vai para a rua sem passar pelos seus bonecos e pela sua 2ª solução.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="cr-eng">' + esc(FASES[k].quem) + ': "' + (x.venceu || (k === 8 && st.bonus != null) ? "Essa pista já foi testada. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="cr-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="cr-eng">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outro carro, mesma ideia)</div><div class="cr-cod">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="cr-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🚗 IR PARA A PISTA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); if (k === 7) mutUI(k); else pistaUI(k); };
  }

  // ============================================================ A PISTA (fases 1 a 6 e segredo): um carro de cada vez
  async function pistaUI(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo a pista…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    if (!vivo(minha)) return;
    var CS = carros(k, U), n = CS.length; x.feitos = x.feitos || [];
    var atual = 0; while (atual < n && x.feitos[atual]) atual++;
    if (atual >= n) atual = n - 1;
    var botoes = k === 1 ? [["ap", "✅ APROVAR"]] : k === 5 ? [["co", "🔧 CONSERTEI"]] : [["ap", "✅ APROVAR"], ["re", "💥 REPROVAR"]];
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">🚗 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + pistaHTML(k, n) +
      '<div class="cr-eng" id="bal"></div>' +
      '<div class="cr-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + ' · CARRO <span id="nc"></span></b><span id="req"></span></div>' +
      '<div class="cr-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="cr-ctl">' + botoes.map(function (b) { return '<button class="roda" id="b' + b[0] + '">' + b[1] + "</button>"; }).join("") +
      '<button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bRe">↺ CARRO</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div><div class="cr-cod" id="ia" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false, abortar = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "cr-eng " + (q || ""); b.textContent = t; } }
    function marca(i, cls, ic) { var e = document.getElementById("c" + i); if (e) { e.className = "cr-c " + (cls || ""); e.textContent = ic; } }
    function carroAnim(cls) { var e = document.getElementById("carro"); if (!e) return; e.className = "cr-carro"; void e.offsetWidth; if (cls) e.className = "cr-carro " + cls; }
    function batTxt(i, nT, okP, okS) { var b = document.getElementById("bat"); if (!b) return; if (i === 0) b.innerHTML = serie(nT, function () { return "<i></i>"; }).join(""); var e = b.children[i]; if (e) e.className = okS ? (okP || k === 8 ? "ok" : "meio") : "mal"; tic(); }
    x.feitos.forEach(function (f, i) { if (f) marca(i, "ok", f); });
    async function carrega(i) {
      atual = i; var cr = CS[i]; marca(i, "vez", "🚗"); carroAnim(""); document.getElementById("bat").innerHTML = "";
      document.getElementById("nc").textContent = (i + 1) + "/" + n; document.getElementById("req").textContent = M[cr.id].req(cr.p);
      var ia = document.getElementById("ia"); ia.style.display = "block"; ia.textContent = k === 1 ? "🤖 A IA respondeu (sintaxe em inglês):\n" + cr.proto : "🤖 Protótipo em F8 (como aparece no Excel em português):\n" + emPt(cr.proto);
      fala("Carro " + (i + 1) + " na pista. " + (k === 1 ? "Traduza a resposta da IA em F8, escreva a sua 2ª solução em F11, compare e aprove." : k === 5 ? "Ache o defeito, conserte F8 e aperte CONSERTEI." : "Escreva a 2ª solução em F11, mude o boneco e decida."), "");
      await montaCarro(cr, ABAS[k]);
    }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bRe").onclick = function () { if (!ocupado) carrega(atual); };
    document.getElementById("bM").onclick = function () { abortar = true; mapa(); };
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; } if (ocupado) return; x.pulou = true; salva(); fala("A Engenheira fechou essa pista por hoje (vale 0).", ""); setTimeout(mapa, 1400); };
    botoes.forEach(function (b) { document.getElementById("b" + b[0]).onclick = function () { decide(b[0] === "ap" ? "aprovar" : b[0] === "re" ? "reprovar" : "consertei"); }; });
    async function decide(acao) {
      if (ocupado || x.venceu || (seg && st.bonus != null)) return; ocupado = true;
      var cr = CS[atual]; fala("🧪 Bateria em andamento: o PALCO está escrevendo os bonecos nas células amarelas. Não mexa na planilha.", "pr");
      var r;
      try { r = await julga(cr, ABAS[k], acao, batTxt); } catch (e) { fala("A pista travou: " + e.message + ". Tente de novo.", "pr"); ocupado = false; return; }
      if (abortar || !document.getElementById("bal")) { ocupado = false; return; }
      x.crit = x.crit || {}; ["sol", "regex", "let", "dif"].forEach(function (z) { if (r.crit[z] === false) x.crit[z] = false; else if (r.crit[z] && x.crit[z] !== false) x.crit[z] = true; });
      if (!r.ok) {
        if (!seg) x.falhas = (x.falhas || 0) + 1; x.errou = true; salva(); batida(); carroAnim("bateu"); marca(atual, "mal", "💥");
        fala("💥 " + r.d.join("; ") + ". " + PISTAS[k].replace(/^[^:]+: /, "Pergunta: ") + (seg ? "" : " (−5% na fase)"), "mal");
        if (r.fatal && cr.k !== 1 && cr.k !== 5) await montaCarro(cr, ABAS[k]);
        setTimeout(function () { marca(atual, "vez", "🚗"); }, 1500); ocupado = false; return;
      }
      var ic = acao === "aprovar" ? "✅" : acao === "reprovar" ? "💥" : "🔧"; x.feitos[atual] = ic; salva();
      if (acao === "reprovar") { batida(); carroAnim("bateu"); } else { passou(); carroAnim("foi"); }
      marca(atual, "ok", ic); fala(acao === "aprovar" ? "✅ Aprovado: a bateria inteira passou no protótipo e na sua 2ª solução." : acao === "reprovar" ? "💥 Reprovado com razão: o seu boneco derrubou o protótipo, e a sua 2ª solução passou na bateria." : "🔧 Consertado: o protótipo agora passa na bateria inteira.", "");
      await dorme(1500); if (abortar || !document.getElementById("bal")) { ocupado = false; return; }
      var prox = -1; for (var i = 0; i < n; i++) if (!x.feitos[i]) { prox = i; break; }
      if (prox < 0) { ocupado = false; return fecha(); }
      await carrega(prox); ocupado = false;
    }
    function fecha() {
      var res = { carros: true, semPista: !x.dica, prim: !x.errou, sol: x.crit.sol !== false, dif: x.crit.dif !== false, regex: x.crit.regex === true, let: x.crit.let === true };
      var J = monFicha(k, res), ds = J.filter(function (z) { return !z.crit; });
      x.ficha = J; x.des = [ds.filter(function (z) { return z.ok; }).length, ds.length];
      if (seg) st.bonus = Math.round(BONUS * (0.8 + 0.2 * x.des[0] / Math.max(1, x.des[1]))); else { x.venceu = true; if (resta() <= 0) x.meia = true; }
      salva(); var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); sirene();
      fala("🏁 Pista liberada! " + (seg ? "O carro fantasma não passa mais: +" + st.bonus + " pts." : "Fase " + k + " concluída: " + ptsF(k) + " pts.") + " Desejáveis: " + x.des[0] + "/" + x.des[1] + ".", "");
      setTimeout(function () { if (document.getElementById("bal")) mapa(); }, 3200);
    }
    try { await carrega(atual); } catch (e) { fala("Não consegui montar o carro: " + e.message, "pr"); }
  }

  // ============================================================ FASE 7: OS MUTANTES
  async function mutUI(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], nome = "FASE 7 · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo a pista…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    if (!vivo(minha)) return;
    var CS = carros(7, U), n = CS.length; x.feitos = x.feitos || []; var atual = 0; while (atual < n && x.feitos[atual]) atual++; if (atual >= n) atual = n - 1;
    R.innerHTML = PALCO.topo(nome) + '<div class="topo"><div class="sub" style="margin:0">🚗 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + pistaHTML(7, n) +
      '<div class="cr-mut" id="mut">' + serie(5, function (j) { return '<div class="cr-m" id="m' + j + '">🧬<small>M' + (j + 1) + "</small></div>"; }).join("") + "</div>" +
      '<div class="cr-eng" id="bal"></div><div class="cr-pauta"><b>FASE 7 · ABA ' + esc(ABAS[7]) + ' · RODADA <span id="nc"></span></b><span id="req"></span></div>' +
      '<div class="cr-ficha" id="ficha">' + fichaHTML(7, x.ficha) + "</div>" +
      '<div class="cr-ctl"><button class="roda" id="bR">🧪 SOLTAR OS BONECOS</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bRe">↺ RODADA</button><button class="sec" id="bP">💡 PISTA −' + PISTA + '</button><button class="sec" id="bPu">⏭️ PULAR</button><button class="sec" id="bM">◄ MAPA</button></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "cr-eng " + (q || ""); b.textContent = t; } }
    function marca(i, cls, ic) { var e = document.getElementById("c" + i); if (e) { e.className = "cr-c " + (cls || ""); e.textContent = ic; } }
    function mostraMut(morto) { morto.forEach(function (mo, j) { var e = document.getElementById("m" + j); if (e) { e.className = "cr-m" + (mo ? " morto" : ""); e.innerHTML = (mo ? "💀" : "🧬") + "<small>M" + (j + 1) + "</small>"; } }); }
    x.feitos.forEach(function (f, i) { if (f) marca(i, "ok", "💀"); });
    async function carrega(i) { atual = i; var cr = CS[i]; marca(i, "vez", "🧬"); mostraMut([false, false, false, false, false]); document.getElementById("nc").textContent = (i + 1) + "/" + n; document.getElementById("req").textContent = M[cr.id].req(cr.p);
      fala("Rodada " + (i + 1) + ": escreva até 6 bonecos em C8:C13. Cada mutante (G a K) tem um defeito; a linha 14 mostra quem ainda está vivo. Quando quiser, solte os bonecos.", ""); await montaMutantes(cr, ABAS[7]); }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(7); };
    document.getElementById("bRe").onclick = function () { if (!ocupado) carrega(atual); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica) { x.dica = true; salva(); } fala(PISTAS[7], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; } x.pulou = true; salva(); setTimeout(mapa, 600); };
    document.getElementById("bR").onclick = async function () {
      if (ocupado || x.venceu) return; ocupado = true; var cr = CS[atual], r;
      try { r = await julgaMutantes(cr, ABAS[7]); } catch (e) { fala("A pista travou: " + e.message, "pr"); ocupado = false; return; }
      mostraMut(r.morto); var vivos = r.morto.map(function (m, j) { return m ? null : "M" + (j + 1); }).filter(Boolean);
      if (!r.intacto) { x.falhas = (x.falhas || 0) + 1; x.errou = true; x.crit.intacto = false; salva(); batida(); fala("💥 Alguém mexeu no carro bom ou nos mutantes (F8:K13). O PALCO montou a rodada de novo. (−5% na fase)", "mal"); await montaMutantes(cr, ABAS[7]); ocupado = false; return; }
      if (!r.usados) { fala("Nenhum boneco nas células amarelas (C8:C13)." + (r.fora ? " " + r.fora + " boneco(s) fora das regras do requisito." : ""), "pr"); ocupado = false; return; }
      if (vivos.length) { x.falhas = (x.falhas || 0) + 1; x.errou = true; salva(); batida(); fala("🧬 Sobreviveram: " + vivos.join(", ") + (r.fora ? " (e " + r.fora + " boneco(s) fora das regras não contam)" : "") + ". " + PISTAS[7].replace(/^[^:]+: /, "Pergunta: ") + " (−5% na fase)", "mal"); ocupado = false; return; }
      x.feitos[atual] = r.usados; if (r.usados > 4) x.muitos = true; salva(); passou(); marca(atual, "ok", "💀");
      fala("💀 Os 5 mutantes caíram com " + r.usados + " boneco(s): " + r.bonecos.map(function (v) { return br(v); }).join(" · ") + ".", "");
      await dorme(1600); var prox = -1; for (var i = 0; i < n; i++) if (!x.feitos[i]) { prox = i; break; }
      if (prox < 0) { var res = { carros: true, intacto: x.crit.intacto !== false, poucos: !x.muitos, semPista: !x.dica }, J = monFicha(7, res), ds = J.filter(function (z) { return !z.crit; });
        x.ficha = J; x.des = [ds.filter(function (z) { return z.ok; }).length, ds.length]; x.venceu = true; if (resta() <= 0) x.meia = true; salva();
        var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(7, J); sirene(); fala("🏁 Bateria de primeira! Fase 7 concluída: " + ptsF(7) + " pts. Desejáveis: " + x.des[0] + "/" + x.des[1] + ".", ""); setTimeout(function () { if (document.getElementById("bal")) mapa(); }, 3200); ocupado = false; return; }
      await carrega(prox); ocupado = false;
    };
    try { await carrega(atual); } catch (e) { fala("Não consegui montar a rodada: " + e.message, "pr"); }
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("O LABORATÓRIO <span>DE CRASH TEST</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + p + "</b><small>PONTOS</small></div><div><b>" + m[1] + "</b><small>MEDALHA</small></div><div><b>" + venc + "/7</b><small>FASES</small></div></div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btM">◄ MAPA</button><button class="sec" id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa; document.getElementById("btV").onclick = PALCO.voltar;
    var ok2 = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "crash", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok2 ? "Gravado! " + m[1] + (st.bonus != null ? " · Segredo do carro fantasma aberto." : "") : "Guardado para enviar depois.";
  }
  mapa();
};
