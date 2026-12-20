// PALCO EXCEL · Encontro 22 · DESAFIO: O BALCÃO DA COOPERATIVA (versão pelo link)
// Arquétipo: BALCÃO DE NEGOCIAÇÃO / O CLIENTE QUE BARGANHA. O aluno não programa letreiro (E20), não grava receita (E21) nem busca endereço (E19):
// ele monta o SIMULADOR de um balcão de crédito e o PALCO manda a FILA. Cada cooperado chega com outro valor, outra taxa e outro prazo, lê a resposta
// do simulador e decide: fecha o negócio (a conta bateu com a do gerente) ou vai embora bravo (sinal trocado, taxa ao ano sem dividir, prazo em anos
// sem multiplicar, ano 0 dentro do VPL...). A resposta aparece como o humor da fila e o contrato que fecha ou não.
// Frase do jogo: o aluno monta o simulador de cada balcão da Cooperativa Alto Tietê para que cada cooperado da fila saia com a conta certa,
// e só consegue se usar PGTO, VP, VF, NPER, TAXA, VPL, TIR e a Tabela de Dados do jeito certo (sinal, unidade da taxa e do prazo, tipo).
// Prova de esforço: o PALCO não confere célula de resposta. Em 10 rodadas por fase ele troca os dados do cooperado (e, na fase 7, a Tabela de
// fluxos cresce e encolhe) e lê o simulador. Valor digitado ou número escrito dentro da fórmula ficam com a conta do cooperado anterior.
// Armadilhas: parcela negativa (sem o menos), juro simples, taxa ao ano sem /12 ou prazo em anos sem *12, VP sem juros, depósito no fim do mês
// (tipo 0) quando é no início, saldo inicial esquecido, NPER sem arredondar para cima (ou para baixo), pagamento que não cobre os juros (#NÚM!),
// taxa ao ano por 12 em vez de composta, ano 0 dentro do VPL.
// Segredo: O QUADRO DE PARCELAS (Tabela de Dados com duas variáveis: taxa na linha, prazo na coluna).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); o cooperado que precisa da conta certa para decidir (significado);
// uma linha "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de abrir o balcão (competência); a pista e cada ✗ fazem
// PERGUNTA, apontam o cooperado, o que o simulador respondeu e o que o gerente calculou (regulação).
// SENAI SP · capacidades técnicas: PGTO, conversão de taxa e prazo, VP, VF (tipo), NPER com ARREDONDAR.PARA.CIMA e SEERRO, TAXA e taxa
// equivalente, VPL e TIR com Tabela, Tabela de Dados. Socioemocionais: responsabilidade com o cliente (a conta decide a vida de alguém),
// atenção a detalhes (sinal e unidade), conferência de cabeça (ordem de grandeza), autonomia.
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
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }
function r2(x) { return Math.round(x * 100) / 100; }

// ---------------------------------------------------------------- matemática financeira (convenções do Excel)
function pmt(r, n, pv, fv, t) { fv = fv || 0; t = t || 0; if (!r) return -(pv + fv) / n; var q = Math.pow(1 + r, n); return -(r * (pv * q + fv)) / ((1 + r * t) * (q - 1)); }
function pv(r, n, p, fv, t) { fv = fv || 0; t = t || 0; if (!r) return -(fv + p * n); var q = Math.pow(1 + r, n); return -(fv + p * (1 + r * t) * (q - 1) / r) / q; }
function fv(r, n, p, v, t) { v = v || 0; t = t || 0; if (!r) return -(v + p * n); var q = Math.pow(1 + r, n); return -(v * q + p * (1 + r * t) * (q - 1) / r); }
function nper(r, p, v, f, t) { f = f || 0; t = t || 0; if (!r) return -(v + f) / p; var a = p * (1 + r * t); return Math.log((a - f * r) / (a + v * r)) / Math.log(1 + r); }
function rate(n, p, v, f) { f = f || 0; var r = 0.01; for (var i = 0; i < 200; i++) { var y = pv(r, n, p, f) - v, h = 1e-7, d = (pv(r + h, n, p, f) - pv(r - h, n, p, f)) / (2 * h); var x = r - y / d; if (Math.abs(x - r) < 1e-13) return x; r = x; } return r; }
function npv(r, L) { return L.reduce(function (s, x, i) { return s + x / Math.pow(1 + r, i + 1); }, 0); }
function irr(L) { var r = 0.1; for (var i = 0; i < 200; i++) { var y = 0, d = 0; L.forEach(function (x, t) { y += x / Math.pow(1 + r, t); d -= t * x / Math.pow(1 + r, t + 1); }); var x2 = r - y / d; if (Math.abs(x2 - r) < 1e-13) return x2; r = x2; } return r; }

// ---------------------------------------------------------------- o balcão
var ABAS = [null, "BALCÃO 1 PARCELA", "BALCÃO 2 BANCO", "BALCÃO 3 O QUE CABE", "BALCÃO 4 COFRINHO", "BALCÃO 5 QUITAÇÃO", "BALCÃO 6 JURO ESCONDIDO", "BALCÃO 7 INVESTIMENTO", "BALCÃO 8 SEGREDO"];
var TABS = [null, null, null, null, null, null, null, ["Fluxo7"], null];
var MO = "#,##0.00", PC = "0.00%";
var CTL = [null,
  [["VALOR FINANCIADO", "v", MO], ["TAXA AO MÊS", "i", PC], ["PARCELAS", "n", "0"]],
  [["VALOR FINANCIADO", "v", MO], ["TAXA AO ANO", "ia", PC], ["PRAZO EM ANOS", "anos", "0"]],
  [["PARCELA QUE CABE", "p", MO], ["TAXA AO MÊS", "i", PC], ["PARCELAS", "n", "0"]],
  [["DEPÓSITO MENSAL (dia 1)", "d", MO], ["RENDE AO MÊS", "i", PC], ["MESES", "n", "0"], ["SALDO INICIAL", "s", MO]],
  [["DÍVIDA", "v", MO], ["PAGAMENTO POR MÊS", "p", MO], ["JUROS AO MÊS", "i", PC]],
  [["PREÇO À VISTA", "v", MO], ["PARCELA", "p", MO], ["Nº DE PARCELAS", "n", "0"]],
  [["TMA AO ANO", "tma", PC], ["INVESTIMENTO (ano 0)", "inv", MO]],
  [["VALOR FINANCIADO", "v", MO], ["TAXA AO MÊS (entrada da linha)", "i0", PC], ["PARCELAS (entrada da coluna)", "n0", "0"]]];
var SAIF = [null, false, false, false, false, false, true, true, false];
var NFE = [null, MO, MO, MO, MO, "0", PC, MO, MO], NFF = [null, "", "", "", "", "", PC, PC, ""];
var NROD = 10;
var TAXAS8 = serie(23, function (i) { return (8 + i) / 1000; }), PRAZOS8 = [6, 10, 12, 18, 24, 30, 36, 48, 60, 72];

function gera(k, g, tipo) {
  var e = {};
  if (k === 1) { e.v = 500 * g.ent(10, 160); e.i = g.ent(8, 35) / 1000; e.n = g.ent(6, 72); return e; }
  if (k === 2) { e.v = 1000 * g.ent(10, 300); e.ia = g.ent(16, 72) / 200; e.anos = g.ent(2, 10); return e; }
  if (k === 3) { e.p = 50 * g.ent(4, 60); e.i = g.ent(8, 30) / 1000; e.n = g.ent(6, 60); return e; }
  if (k === 4) { e.d = 50 * g.ent(2, 30); e.i = g.ent(3, 12) / 1000; e.n = g.ent(6, 120); e.s = 500 * g.ent(1, 20); return e; }
  if (k === 5) {
    e.v = 500 * g.ent(4, 80); e.i = g.ent(10, 40) / 1000; var j = e.v * e.i;
    if (tipo === "nunca") { e.p = Math.max(10, 10 * Math.floor(j * g.ent(50, 100) / 1000)); return e; }
    e.p = 10 * Math.round((j + e.v / g.ent(6, 60)) / 10); return e;
  }
  if (k === 6) { e.v = 10 * g.ent(50, 800); e.n = g.ent(3, 24); e.p = r2(pmt(g.ent(5, 40) / 1000, e.n, -e.v)); return e; }
  if (k === 7) {
    e.tma = g.ent(12, 40) / 200; var n = g.ent(3, 8); e.inv = 1000 * g.ent(10, 200);
    var alvo = e.inv * g.ent(70, 160) / 100; // a soma dos retornos fica perto do investimento: o VPL muda de sinal de um cooperado para outro
    e.rows = serie(n, function (a) { return [a + 1, 100 * Math.round(alvo / n * g.ent(60, 140) / 100 / 100) + 100]; });
    if (e.rows.reduce(function (s, l) { return s + l[1]; }, 0) <= e.inv) e.rows[n - 1][1] += e.inv; // a TIR existe
    return e;
  }
  e.v = 1000 * g.ent(5, 80); e.i0 = 0.015; e.n0 = 24;
  e.tx = g.emb(TAXAS8.slice()).slice(0, 4).sort(function (a, b) { return a - b; }); e.pz = g.emb(PRAZOS8.slice()).slice(0, 5).sort(function (a, b) { return a - b; });
  return e;
}
function rets(e) { return e.rows.map(function (l) { return l[1]; }); }
// a conta do gerente (m = uma armadilha: a conta que o simulador errado faz)
function calc(k, e, m) {
  if (k === 1) { var b1 = pmt(e.i, e.n, -e.v); return { E: [[m === "neg" ? -b1 : m === "semJuros" ? e.v / e.n : m === "simples" ? e.v * (1 + e.i * e.n) / e.n : b1]] }; }
  if (k === 2) { var b2 = m === "semTaxa12" ? pmt(e.ia, e.anos * 12, -e.v) : m === "semPrazo12" ? pmt(e.ia / 12, e.anos, -e.v) : m === "nenhum" ? pmt(e.ia, e.anos, -e.v) : pmt(e.ia / 12, e.anos * 12, -e.v); return { E: [[m === "neg" ? -b2 : b2]] }; }
  if (k === 3) { var b3 = pv(e.i, e.n, -e.p); return { E: [[m === "neg" ? -b3 : m === "semJuros" ? e.p * e.n : m === "vf" ? fv(e.i, e.n, -e.p) : b3]] }; }
  if (k === 4) { var b4 = m === "tipo0" ? fv(e.i, e.n, -e.d, -e.s, 0) : m === "semSaldo" ? fv(e.i, e.n, -e.d, 0, 1) : fv(e.i, e.n, -e.d, -e.s, 1); return { E: [[m === "neg" ? -b4 : b4]] }; }
  if (k === 5) {
    if (e.p <= e.v * e.i) return { E: "TXT" };
    var x = nper(e.i, -e.p, e.v); return { E: [[m === "semArred" ? x : m === "baixo" ? Math.floor(x) : m === "semJuros" ? Math.ceil(e.v / e.p) : Math.ceil(x)]] };
  }
  if (k === 6) { var t6 = m === "simples" ? (e.p * e.n - e.v) / e.v / e.n : rate(e.n, -e.p, e.v); return { E: [[t6]], F: [[m === "vezes12" ? t6 * 12 : Math.pow(1 + t6, 12) - 1]] }; }
  if (k === 7) {
    var R0 = rets(e), v7 = m === "vplTudo" ? npv(e.tma, [-e.inv].concat(R0)) : m === "semInv" ? npv(e.tma, R0) : m === "soma" ? R0.reduce(function (s, x) { return s + x; }, 0) - e.inv : npv(e.tma, R0) - e.inv;
    return { E: [[v7]], F: [[irr([-e.inv].concat(R0))]] };
  }
  return { E: e.pz.map(function (n) { return e.tx.map(function (t) { return pmt(t, n, -e.v); }); }) };
}
var MODS = [null, ["neg", "semJuros", "simples"], ["semTaxa12", "semPrazo12", "nenhum", "neg"], ["neg", "semJuros", "vf"], ["tipo0", "semSaldo", "neg"], ["semArred", "baixo", "semJuros"], ["simples", "vezes12"], ["vplTudo", "semInv", "soma"], []];
function tolK(k, q) { return k === 5 ? 1e-9 : k === 6 ? 1e-6 : k === 7 ? (q === "F" ? 1e-6 : 0.01) : 0.005; }
function igualV(a, b, tol) { return typeof b === "number" ? typeof a === "number" && Math.abs(a - b) <= tol : a === b; }
function bate(V, E, tol) {
  if (E === "TXT") return !!V && V.length === 1 && V[0].length === 1 && typeof V[0][0] === "string" && V[0][0].trim() !== "" && !eErro(V[0][0]);
  if (!V || V.length !== E.length) return false;
  return E.every(function (l, i) { return V[i] && V[i].length === l.length && l.every(function (x, j) { return igualV(V[i][j], x, tol); }); });
}
function mesmaConta(k, A, B) { return bate(A.E === "TXT" ? [["x"]] : A.E, B.E, tolK(k, "E")) && (!B.F || bate(A.F, B.F, tolK(k, "F"))); }
// o cooperado só entra na fila se cada armadilha der outra conta (e, na fase 5, se o NPER não for inteiro)
function rodadaBoa(k, e, esp) {
  if (k === 5) { var x = nper(e.i, -e.p, e.v); if (Math.abs(x - Math.round(x)) < 0.02 || Math.ceil(e.v / e.p) >= Math.floor(x)) return false; }
  if (k === 7 && (e.rows.length < 3)) return false;
  return MODS[k].every(function (m) { return !mesmaConta(k, calc(k, e, m), esp); });
}
function umaRodada(k, g, tipo) {
  for (var t = 0; t < 400; t++) {
    var e = gera(k, g, tipo), esp = calc(k, e, null);
    if (tipo === "nunca" || rodadaBoa(k, e, esp)) { e.esp = esp; return e; }
  }
  throw new Error("rodada impossível na fase " + k);
}
var NOMES = ["Dona Cida", "Seu Valdir", "Marta", "Júnior", "Dona Lurdes", "Rafael", "Patrícia", "Seu Tonhão", "Camila", "Edson", "Dona Zezé", "Bruno", "Kátia", "Seu Moacir", "Letícia", "Diego"];
function rodadas(k, g) {
  var n = k === 8 ? 8 : NROD, L = [], nunca = k === 5 ? [6] : [], nomes = g.emb(NOMES.slice());
  for (var i = 0; i < n; i++) { var e = umaRodada(k, g, nunca.indexOf(i) >= 0 ? "nunca" : null); e.quem = nomes[i % nomes.length]; L.push(e); }
  return L;
}
function mundo(U) { var f = [null]; for (var k = 1; k <= 8; k++) { f[k] = umaRodada(k, Sorte("BALCAO|" + U + "|base|" + k)); f[k].quem = "o primeiro cooperado"; } return { f: f }; }
// o que o PALCO escreve a cada cooperado: os controles (C8 em diante), a Tabela de fluxos (fase 7) e, no segredo, os eixos do quadro
function controles(k, e) { return CTL[k].map(function (c, i) { return ["C" + (8 + i), e[c[1]]]; }); }
function tabelas(k, e) { return (TABS[k] || []).map(function (nome) { return { nome: nome, c0: "L", cab: ["ANO", "RETORNO"], rows: e.rows }; }); }
function eixos(k, e) { return k === 8 ? [["H8:K8", [e.tx]], ["G9:G13", e.pz.map(function (n) { return [n]; })]] : []; }

// ---------------------------------------------------------------- o juiz
// ✅ fechou negócio · ⚠️ o simulador deu erro · 😠 a conta não bateu
function temErro(V) { return !!V && V.some(function (l) { return l.some(eErro); }); }
function status(e, r) {
  if (!r || !r.E) return "erro";
  if (bate(r.E, e.esp.E, tolK(r.k, "E")) && (!e.esp.F || bate(r.F, e.esp.F, tolK(r.k, "F")))) return "certo";
  return temErro(r.E) || temErro(r.F) ? "erro" : "errado";
}
function placar(X) { var p = { certo: 0, erro: 0, errado: 0 }; X.ev.forEach(function (e, i) { p[status(e, X.res[i])]++; }); return p; }
var FICHA = [null,
  [["formula", "O simulador é UMA fórmula em E8", 1], ["usa", "Usa PGTO", 1], ["noite", "Os 10 cooperados saíram com a parcela certa (positiva)", 1], ["cita", "Nada de número escrito: a fórmula usa C8, C9 e C10", 0]],
  [["formula", "O simulador é UMA fórmula em E8", 1], ["usa", "Usa PGTO", 1], ["noite", "Os 10 cooperados saíram com a parcela MENSAL certa", 1], ["cita", "Nada de número escrito além do 12: a fórmula usa C8, C9 e C10", 0]],
  [["formula", "O simulador é UMA fórmula em E8", 1], ["usa", "Usa VP", 1], ["noite", "Os 10 cooperados souberam quanto podem financiar", 1], ["cita", "Nada de número escrito: a fórmula usa C8, C9 e C10", 0]],
  [["formula", "O simulador é UMA fórmula em E8", 1], ["usa", "Usa VF", 1], ["noite", "Os 10 cooperados souberam o saldo final certo", 1], ["tipo", "O depósito do dia 1 está no 5º argumento (tipo 1)", 0]],
  [["formula", "O simulador é UMA fórmula em E8", 1], ["usa", "Usa NPER e ARREDONDAR.PARA.CIMA", 1], ["noite", "Os 10 cooperados souberam em quantos meses quitam (e quem nunca quita viu um aviso)", 1], ["aviso", "O aviso vem do SEERRO", 0]],
  [["formula", "E8 e F8 são fórmulas", 1], ["usa", "E8 usa TAXA", 1], ["noite", "Os 10 cooperados viram a taxa ao mês e a taxa ao ano equivalente certas", 1], ["reusa", "F8 reaproveita E8 (não refaz a TAXA)", 0]],
  [["formula", "E8 e F8 são fórmulas", 1], ["usa", "E8 usa VPL e F8 usa TIR", 1], ["noite", "Os 10 cooperados viram o VPL e a TIR certos, com fluxos de tamanhos diferentes", 1], ["tabela", "Usa a Tabela Fluxo7 (cresce e encolhe sozinha)", 0]],
  [["formula", "E8 é a fórmula da parcela (PGTO) e o quadro H9:K13 tem fórmula", 1], ["noite", "As 8 trocas de valor e de eixos saíram certas no quadro inteiro", 1], ["tabela", "O quadro é uma Tabela de Dados (Dados › Teste de Hipóteses)", 0]]];
var USA = [null, { E: [["PMT"]] }, { E: [["PMT"]] }, { E: [["PV"]] }, { E: [["FV"]] }, { E: [["NPER"], ["ROUNDUP", "CEILING", "CEILING.MATH"]] }, { E: [["RATE"]], F: [] }, { E: [["NPV"]], F: [["IRR"]] }, { E: [["PMT"]] }];
var USAQ = [null,
  "Que função dá a parcela fixa de um financiamento?",
  "A parcela continua sendo um PGTO. O que muda é a taxa e o prazo: em que unidade eles precisam entrar?",
  "Você sabe a parcela e quer o valor de HOJE. Que função traz uma série de parcelas para o presente?",
  "Você quer o saldo no FIM. Que função leva os depósitos para o futuro?",
  "Que função dá o número de parcelas? E como você transforma 19,5 em 20 meses?",
  "Que função descobre a taxa que está dentro de uma oferta?",
  "Que função traz os retornos para hoje, descontados pela TMA? E qual acha a taxa que zera o VPL?",
  "A célula E8 calcula a parcela com C8, C9 e C10. Que função é essa?"];
var DICAS = [null,
  { neg: "A parcela saiu NEGATIVA. Para o Excel, o valor financiado que você vai devolver sai do bolso: escreva -C8 no 3º argumento.",
    semJuros: "A parcela saiu sem juros: o valor dividido pelas parcelas. Quem calcula juro composto é o PGTO.",
    simples: "Isso é juro simples (juros só sobre o valor inicial). Financiamento é juro composto: =PGTO(C9;C10;-C8).",
    gen: "=PGTO(C9;C10;-C8): taxa ao mês, número de parcelas e o valor financiado com o sinal de menos." },
  { semTaxa12: "A parcela saiu enorme: a taxa ao ANO entrou inteira num prazo em MESES. Divida a taxa por 12: C9/12.",
    semPrazo12: "A parcela saiu enorme: o prazo ficou em ANOS (poucas parcelas). Multiplique por 12: C10*12.",
    nenhum: "Saiu a parcela ANUAL: taxa ao ano com prazo em anos. O cooperado paga por mês: C9/12 e C10*12.",
    neg: "A parcela saiu negativa: o valor financiado entra com o sinal de menos, -C8.",
    gen: "=PGTO(C9/12;C10*12;-C8): taxa e prazo em meses." },
  { neg: "O valor saiu negativo: a parcela que sai do bolso entra com menos, -C8, e o VP fica positivo.",
    semJuros: "O simulador multiplicou parcela × prazo, sem juros. Com juros, dá para financiar MENOS: é o VP.",
    vf: "Saiu o valor FUTURO (o fim do financiamento). O cooperado quer saber quanto pega HOJE: VP.",
    gen: "=VP(C9;C10;-C8): o valor de hoje que essas parcelas pagam." },
  { tipo0: "O saldo saiu um pouco menor: o depósito do DIA 1 rende um mês a mais. Ponha 1 no 5º argumento: =VF(C9;C10;-C8;-C11;1).",
    semSaldo: "O saldo saiu sem o dinheiro que o cooperado já tinha. O saldo inicial é o 4º argumento: -C11.",
    neg: "O saldo saiu negativo: o depósito e o saldo inicial saem do bolso e entram com menos.",
    gen: "=VF(C9;C10;-C8;-C11;1): taxa, meses, depósito, saldo inicial e tipo 1 (início do mês)." },
  { semArred: "Saiu um número quebrado de meses. O cooperado quer saber em quantos MESES quita: ARREDONDAR.PARA.CIMA(…;0).",
    baixo: "Arredondado para baixo, sobra um pedaço da dívida no último mês. Arredonde PARA CIMA.",
    semJuros: "O simulador dividiu a dívida pelo pagamento, sem juros. Com juros demora mais: NPER(C10;-C9;C8).",
    nunca: "Para esse cooperado o pagamento não cobre nem os juros do mês: a dívida nunca acaba e o NPER dá #NÚM!. Ponha a conta dentro de um SEERRO(…;\"NUNCA QUITA\").",
    gen: "=SEERRO(ARREDONDAR.PARA.CIMA(NPER(C10;-C9;C8);0);\"NUNCA QUITA\")." },
  { simples: "A taxa ao mês saiu como juro simples (juros totais ÷ valor ÷ parcelas). A taxa de verdade é a TAXA(C10;-C9;C8).",
    vezes12: "A taxa ao ano saiu como taxa ao mês × 12. Juro rende juro: =(1+E8)^12-1.",
    num: "A TAXA deu #NÚM!: a parcela e o preço estão com o mesmo sinal. A parcela sai do bolso: -C9.",
    gen: "E8 =TAXA(C10;-C9;C8) e F8 =(1+E8)^12-1." },
  { vplTudo: "O ano 0 entrou dentro do VPL, como se o investimento fosse pago daqui a um ano. Desconte só os retornos e some o ano 0 fora: =VPL(C8;Fluxo7[RETORNO])-C9.",
    semInv: "O VPL saiu sem o investimento: falta tirar o ano 0, -C9.",
    soma: "O simulador somou os retornos sem descontar pela TMA. Dinheiro do ano 5 vale menos hoje: use o VPL.",
    tir: "A TIR precisa do fluxo INTEIRO, com o investimento negativo na frente: =TIR(EMPILHARV(-C9;Fluxo7[RETORNO])).",
    fixo: "O fluxo mudou de tamanho e o simulador não acompanhou: use a coluna da Tabela, Fluxo7[RETORNO].",
    gen: "E8 =VPL(C8;Fluxo7[RETORNO])-C9 e F8 =TIR(EMPILHARV(-C9;Fluxo7[RETORNO]))." },
  { corner: "O canto G8 tem que ter a fórmula da parcela (=E8) e a Tabela de Dados usa C9 como entrada da LINHA e C10 como entrada da COLUNA.",
    gen: "Em G8 =E8; selecione G8:K13 › Dados › Teste de Hipóteses › Tabela de Dados › Linha: C9 · Coluna: C10." }];
function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function usaOk(k, q, f) { return (USA[k][q] || []).every(function (alt) { return alt.some(function (n) { return temFn(f, n); }); }); }
function cita(f, cs) { var x = norm(f); return cs.every(function (c) { return new RegExp("(^|[^A-Z0-9])\\$?C\\$?" + c + "(?![0-9])").test(x); }); }
function semNumero(f, deixa) { var x = norm(f).replace(/"[^"]*"/g, "").replace(/\$?[A-Z]{1,3}\$?\d+/g, "").replace(/[A-Z_.]+\d*\(/g, "("); var nums = x.match(/\d+(\.\d+)?/g) || []; return nums.every(function (n) { return deixa.indexOf(n) >= 0; }); }
function desejavel(k, id, L) {
  var fE = norm(L.fE), fF = norm(L.fF);
  if (id === "cita") return cita(L.fE, ["8", "9", "10"]) && semNumero(L.fE, k === 2 ? ["12"] : []);
  if (id === "tipo") return /,1\)+$/.test(fE) || /,1\)\s*$/.test(fE);
  if (id === "aviso") return temFn(L.fE, "IFERROR") || temFn(L.fE, "IFNA");
  if (id === "reusa") return /(^|[^A-Z0-9])\$?E\$?8(?![0-9])/.test(fF) && !temFn(L.fF, "RATE");
  if (id === "tabela") return fE.indexOf("FLUXO7") >= 0 && fF.indexOf("FLUXO7") >= 0;
  if (id === "tabela8") return L.grade && L.grade.every(function (l) { return l.every(function (f) { return /TABLE\(/i.test(String(f)) || /^\{/.test(String(f)); }); });
  return false;
}
function quem(k) { return FASES[k].quem; }
function fv8(k, q, x) {
  if (eErro(x)) return x;
  if (typeof x !== "number") return String(x === "" ? "(vazio)" : x);
  if (k === 6 || (k === 7 && q === "F")) return (x * 100).toFixed(2).replace(".", ",") + "%";
  if (k === 5) return (Math.round(x * 100) / 100).toString().replace(".", ",") + " meses";
  return "R$ " + x.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function pedidoTxt(k, e) {
  function m(x) { return "R$ " + x.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function p(x) { return (x * 100).toFixed(2).replace(".", ",") + "%"; }
  if (k === 1) return m(e.v) + " em " + e.n + "x a " + p(e.i) + " ao mês";
  if (k === 2) return m(e.v) + " a " + p(e.ia) + " ao ano por " + e.anos + " anos";
  if (k === 3) return "parcela de " + m(e.p) + ", " + e.n + "x a " + p(e.i);
  if (k === 4) return m(e.d) + " todo dia 1 por " + e.n + " meses a " + p(e.i) + ", com " + m(e.s) + " guardados";
  if (k === 5) return "dívida de " + m(e.v) + ", pagando " + m(e.p) + " a " + p(e.i) + " ao mês";
  if (k === 6) return m(e.v) + " à vista ou " + e.n + "x de " + m(e.p);
  if (k === 7) return "investe " + m(e.inv) + ", " + e.rows.length + " anos de retorno, TMA " + p(e.tma);
  return "quadro de " + m(e.v) + " (taxas " + e.tx.map(p).join(", ") + ")";
}
function julga(k, X) {
  var L = X.pre, res = {}, Q = quem(k);
  var semF = !eF(L.fE) ? "E8" : SAIF[k] && !eF(L.fF) ? "F8" : null;
  if (k === 8 && !semF && !(L.grade && L.grade.every(function (l) { return l.every(function (f) { return /^[={]/.test(String(f)); }); }))) semF = "H9:K13";
  res.formula = !semF ? [true] : [false, Q + ": \"" + semF + " " + (semF === "H9:K13" ? "não tem fórmula: o quadro é uma Tabela de Dados. " + DICAS[8].gen : (String((semF === "E8" ? L.fE : L.fF) || "") === "" ? "está vazio" : "não tem fórmula") +
    ". O simulador é UMA fórmula que olha os dados do cooperado em C8, C9, C10… Escreva SÓ em " + semF + " e aperte Enter.") + "\""];
  var bad = !usaOk(k, "E", L.fE) ? "E8" : SAIF[k] && !usaOk(k, "F", L.fF) ? "F8" : null;
  if (k !== 8) res.usa = !bad ? [true] : [false, Q + ": \"" + bad + " não usa o que a fase pede. " + USAQ[k] + "\""];
  else if (bad && !semF) res.formula = [false, Q + ": \"E8 não usa o que a fase pede. " + USAQ[8] + "\""];
  FICHA[k].forEach(function (x) { if (!x[2]) res[x[0]] = [desejavel(k, k === 8 ? "tabela8" : x[0], L)]; });
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && status(e, X.res[i]) !== "certo") i0 = i; });
    res.noite = i0 < 0 ? [true] : [false, porque(k, L, X.ev[i0], X.res[i0], i0)];
  }
  return ficha(k, res);
}
function porque(k, L, e, r, i) {
  var esp = e.esp, V = r && r.E, tag = null, q = "E";
  if (SAIF[k] && r && r.E && bate(r.E, esp.E, tolK(k, "E"))) { V = r.F; q = "F"; }
  var Esp = q === "E" ? esp.E : esp.F, errs = [].concat.apply([], (V || [])).filter(eErro).join(" ");
  if (!V) tag = "leitura";
  else if (k === 5 && Esp === "TXT") tag = "nunca";
  else if (k === 6 && q === "E" && errs) tag = "num";
  else if (k === 7 && q === "F" && errs) tag = "tir";
  else if (k === 8) tag = "corner";
  if (!tag && V && Esp !== "TXT") MODS[k].forEach(function (m) { if (!tag) { var M = calc(k, e, m), alvo = q === "E" ? M.E : M.F; if (bate(V, alvo, tolK(k, q))) tag = m; } });
  if (!tag && k === 7 && L.fE && norm(L.fE).indexOf("FLUXO7") < 0) tag = "fixo";
  var dica = DICAS[k][tag] || DICAS[k].gen;
  var respondeu = !V ? "nada (o PALCO não conseguiu ler o simulador" + (r && r.err ? ": " + r.err : "") + ")" : k === 8 ? "um quadro em que a 1ª parcela é " + fv8(k, q, V[0] && V[0][0]) : fv8(k, q, V[0] && V[0][0]);
  var pedia = Esp === "TXT" ? "um AVISO escrito (com esse pagamento a dívida nunca acaba)" : k === 8 ? "um quadro que começa em " + fv8(k, q, Esp[0][0]) : fv8(k, q, Esp[0][0]);
  return quem(k) + ": \"Cooperado " + (i + 1) + " (" + e.quem + ") · " + pedidoTxt(k, e) + ". O simulador " + q + (k === 8 ? " (o quadro H9:K13)" : "8") + " respondeu " + respondeu + " e o gerente calculou " + pedia + ". " + dica + "\"";
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}
// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "A PARCELA", ic: "💳", cor: "#1B4F72", quem: "Gerente Sônia", regra: "O simulador dá a parcela fixa do financiamento: valor em C8, taxa ao mês em C9, parcelas em C10.",
    faz: "Em E8: =PGTO(C9;C10;-C8).",
    brief: "Oi! Sou a Sônia, gerente da Cooperativa de Crédito Alto Tietê. Toda manhã a fila dobra a esquina: gente querendo saber a parcela de um empréstimo. Hoje eu faço a conta na calculadora, um por um. Quero um simulador que responda na hora, para qualquer cooperado.",
    ex: ["A parcela de 9.000 em 18 vezes a 2% ao mês (valor em B1, taxa em B2, parcelas em B3).", "=PGTO(B2;B3;-B1)", "O valor financiado entra NEGATIVO: é dinheiro que o cooperado vai devolver. Assim a parcela sai positiva."],
    trab: "No trabalho: crediário de loja, financiamento de máquina, consórcio, empréstimo da empresa." },
  { nome: "A TAXA DO BANCO", ic: "📅", cor: "#117A65", quem: "Gerente Sônia", regra: "O convênio com o banco fala em taxa AO ANO (C9) e prazo em ANOS (C10), mas a parcela é MENSAL.",
    faz: "Em E8: =PGTO(C9/12;C10*12;-C8).",
    brief: "Os financiamentos grandes, de casa e de carro, vêm do banco parceiro. Ele manda a taxa ao ano e o prazo em anos, e o cooperado quer saber quanto paga por mês. Já vi colega dizer uma parcela 12 vezes maior que a verdadeira.",
    ex: ["Parcela mensal de 60.000 a 12% ao ano em 5 anos.", "=PGTO(12%/12;5*12;-60000)", "Taxa e prazo SEMPRE na mesma unidade: 1% ao mês com 60 meses."],
    trab: "No trabalho: financiamento imobiliário, leasing, contratos com taxa anual e pagamento mensal." },
  { nome: "O QUE CABE NO BOLSO", ic: "⏪", cor: "#6C3483", quem: "Atendente Wellington", regra: "O cooperado diz a parcela que cabe (C8); o simulador diz quanto ele pode financiar hoje.",
    faz: "Em E8: =VP(C9;C10;-C8).",
    brief: "Sou o Wellington, do atendimento. Muita gente chega ao contrário: \"eu posso pagar 600 por mês, quanto eu consigo?\". Se eu digo parcela × meses, prometo dinheiro que não existe: esqueço os juros.",
    ex: ["Com 1.000 por mês, 24 vezes a 1,5%, quanto dá para pegar?", "=VP(1,5%;24;-1000)", "VP traz as parcelas futuras para HOJE: dá menos que 24 × 1.000, porque os juros ficam no caminho."],
    trab: "No trabalho: limite de crédito, quanto um cliente pode comprar a prazo, orçamento de compra." },
  { nome: "O COFRINHO", ic: "🐷", cor: "#B9770E", quem: "Atendente Wellington", regra: "O cooperado deposita C8 todo DIA 1, rendendo C9 ao mês por C10 meses, e já tem C11 guardado. Quanto terá no fim?",
    faz: "Em E8: =VF(C9;C10;-C8;-C11;1).",
    brief: "A poupança programada da cooperativa credita o depósito no dia 1, e ele já rende naquele mês. E quase todo mundo já tem algum dinheiro guardado quando começa. O simulador antigo esquecia as duas coisas.",
    ex: ["200 todo dia 1, a 0,6% ao mês, por 24 meses, com 1.500 já guardados.", "=VF(0,6%;24;-200;-1500;1)", "O 5º argumento é o TIPO: 1 = depósito no início do mês (rende um mês a mais); 0 ou nada = no fim."],
    trab: "No trabalho: reserva de emergência, fundo para trocar máquinas, previdência, meta de compra à vista." },
  { nome: "QUANDO EU QUITO?", ic: "⏳", cor: "#7D6608", quem: "Gerente Sônia", regra: "Com a dívida (C8), o pagamento por mês (C9) e os juros (C10): em quantos meses inteiros a dívida acaba. Se nunca acabar, um aviso.",
    faz: "Em E8: =SEERRO(ARREDONDAR.PARA.CIMA(NPER(C10;-C9;C8);0);\"NUNCA QUITA\").",
    brief: "No balcão da renegociação, o cooperado diz quanto consegue pagar por mês e pergunta quando fica livre. Tem gente que paga menos que os juros: a dívida só cresce. O simulador não pode mostrar erro para essa pessoa, tem que avisar.",
    ex: ["Dívida de 3.000, pagando 250 por mês a 2%: em quantos meses?", "=ARREDONDAR.PARA.CIMA(NPER(2%;-250;3000);0)", "NPER dá 13,6: são 14 meses (o 14º é menor). Se o pagamento não cobrir os juros, o NPER dá #NÚM! e o SEERRO mostra o aviso."],
    trab: "No trabalho: renegociação de dívidas, prazo de retorno de um investimento, cronograma de pagamentos." },
  { nome: "O JURO ESCONDIDO", ic: "🕵️", cor: "#922B21", quem: "Atendente Wellington", regra: "A loja oferece \"C10 x de C9 sem juros\" para um produto de C8 à vista. E8 = a taxa ao mês escondida; F8 = a taxa ao ano equivalente.",
    faz: "E8: =TAXA(C10;-C9;C8). F8: =(1+E8)^12-1.",
    brief: "Os cooperados trazem o folheto da loja: \"10 x sem juros!\". Mas à vista é mais barato. A cooperativa quer mostrar o juro escondido, ao mês e ao ano, para a pessoa comparar com o nosso crédito.",
    ex: ["Uma TV de 2.000 à vista ou 10 x 230.", "=TAXA(10;-230;2000) · ao ano: =(1+taxa)^12-1", "A taxa ao ano não é a ao mês × 12: juro rende juro."],
    trab: "No trabalho: comparar propostas de fornecedores, desconto à vista, custo efetivo de um parcelamento." },
  { nome: "VALE A PENA?", ic: "📈", cor: "#1F618D", quem: "Gerente Sônia", regra: "O cooperado quer crédito para um negócio: investe C9 hoje e recebe os retornos da Tabela Fluxo7. E8 = o VPL à TMA de C8; F8 = a TIR.",
    faz: "E8: =VPL(C8;Fluxo7[RETORNO])-C9. F8: =TIR(EMPILHARV(-C9;Fluxo7[RETORNO])).",
    brief: "O comitê de crédito só aprova negócio que se paga. Cada cooperado traz um plano com um número diferente de anos, por isso os retornos ficam numa Tabela que cresce e encolhe. O investimento é hoje (ano 0) e não é descontado.",
    ex: ["Investe 10.000 (B1) e recebe os retornos da Tabela Plano; TMA em B2.", "=VPL(B2;Plano[RETORNO])-B1 · =TIR(EMPILHARV(-B1;Plano[RETORNO]))", "O VPL desconta já o 1º valor: o ano 0 fica de fora e entra depois. A TIR precisa do fluxo inteiro, com o investimento na frente."],
    trab: "No trabalho: comprar uma máquina, abrir uma filial, trocar a frota: decidir se o investimento rende mais que a TMA." },
  { nome: "O QUADRO DE PARCELAS", ic: "📊", cor: "#B7950B", quem: "Gerente Sônia", regra: "Um quadro com a parcela de C8 para cada taxa (H8:K8) e cada prazo (G9:G13), feito com a Tabela de Dados.",
    faz: "E8: =PGTO(C9;C10;-C8). G8: =E8. Selecione G8:K13 › Dados › Teste de Hipóteses › Tabela de Dados › Linha: C9 · Coluna: C10.",
    brief: "Segredo do balcão: na feira de crédito do sábado a gente cola um quadro na parede com todas as combinações de taxa e prazo. O valor muda a cada cooperado e o quadro inteiro tem que mudar junto.",
    ex: ["Parcela de B1 para as taxas de D1:G1 e os prazos de C2:C6, com B2 (taxa) e B3 (prazo) como entradas.", "C1: =PGTO(B2;B3;-B1) › C1:G6 › Tabela de Dados › Linha: B2 · Coluna: B3", "A Tabela de Dados troca B2 e B3 por cada combinação e anota o resultado. Ela recalcula sozinha quando B1 muda."],
    trab: "No trabalho: tabela de preços por quantidade e prazo, simulação de cenários de venda, quadro de comissões." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Sônia: \"A parcela que aparece no seu simulador é positiva? E 10 parcelas dela dão mais ou menos que o valor emprestado?\"",
  "Sônia: \"Se a taxa é 12% ao ano, quanto é ao mês? E 5 anos são quantas parcelas?\"",
  "Wellington: \"Se a pessoa paga 600 por mês em 10 vezes, o que ela pega é mais ou menos que 6.000? Por quê?\"",
  "Wellington: \"O depósito do dia 1 rende naquele mês? Qual argumento do VF diz isso? E o dinheiro que a pessoa já tinha, entrou na conta?\"",
  "Sônia: \"Se o NPER dá 19,2, em quantos meses a pessoa fica livre? E se ela pagar menos que os juros do mês, o que acontece?\"",
  "Wellington: \"Na TAXA, a parcela e o preço à vista têm o mesmo sinal? E a taxa ao ano é a ao mês vezes 12?\"",
  "Sônia: \"O investimento acontece hoje ou daqui a um ano? Ele deve ser descontado pelo VPL?\"",
  "Sônia: \"O canto do quadro tem a fórmula? Qual célula a Tabela de Dados troca pelas taxas da linha 8, e qual pelos prazos da coluna G?\""];

if (PALCO.teste) PALCO.teste.balcao = { PISTAS: PISTAS, mundo: mundo, rodadas: rodadas, umaRodada: umaRodada, gera: gera, calc: calc, julga: julga, resumo: resumo, status: status, placar: placar,
  controles: controles, tabelas: tabelas, eixos: eixos, desejavel: desejavel, Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABAS: ABAS, TABS: TABS, MODS: MODS, DICAS: DICAS, VALOR: VALOR, TOTAL: TOTAL,
  temFn: temFn, usaOk: usaOk, bate: bate, porque: porque, SAIF: SAIF, CTL: CTL, fin: { pmt: pmt, pv: pv, fv: fv, nper: nper, rate: rate, npv: npv, irr: irr } };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function senha() { tom(880, 0.12, 0.04, "sine"); tom(1175, 0.2, 0.04, "sine", 0.14); }
function carimbo() { tom(140, 0.08, 0.06, "square"); tom(90, 0.12, 0.05, "triangle", 0.06); }
function erra() { tom(330, 0.25, 0.04, "sawtooth"); tom(247, 0.3, 0.04, "sawtooth", 0.22); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".bc-ag{position:relative;background:linear-gradient(180deg,#0E2A1F,#16392B);border:3px solid #33C481;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".bc-ests{display:flex;justify-content:space-between}.bc-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#1B2631;border:2px solid #566573;font-size:16px;line-height:1.1;color:#fff;transition:all .4s}" +
  ".bc-est small{display:block;font-size:9px;color:#D5D8DC;font-weight:700}.bc-est.ok{background:#145A32;border-color:#33C481}.bc-est.pul{opacity:.45}.bc-est.atual{border-color:#F4D03F;box-shadow:0 0 0 2px #F4D03F}" +
  ".bc-fila{display:grid;gap:3px;margin-top:8px}.bc-pt{height:30px;border-radius:15px 15px 6px 6px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:17px;color:#fff;transition:all .35s}" +
  ".bc-pt.vem{animation:bcPula .45s ease-in-out infinite}.bc-pt.certo{background:rgba(51,196,129,.5)}.bc-pt.erro{background:rgba(160,160,160,.4);animation:bcTreme .35s 3}.bc-pt.errado{background:rgba(203,67,53,.55);animation:bcTreme .35s 3}" +
  "@keyframes bcPula{50%{transform:translateY(-4px)}}@keyframes bcTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".bc-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.bc-plac span{background:rgba(0,0,0,.35);border-radius:6px;padding:2px 6px}" +
  ".bc-ct{background:#FDFEFE;color:#1B2631;border:2px solid #AAB7B8;border-radius:10px;padding:8px 10px;margin:6px 0;font-family:Georgia,serif;font-size:13px;position:relative;min-height:54px}" +
  ".bc-ct .tt{display:flex;justify-content:space-between;font:700 10px 'Segoe UI',Arial;letter-spacing:1px;color:#566573;border-bottom:1px solid #D5D8DC;padding-bottom:3px;margin-bottom:4px}" +
  ".bc-ct .ln{padding:1px 0}.bc-ct .ln b{font-family:Consolas,monospace}.bc-ct .selo{position:absolute;right:10px;bottom:6px;font:800 13px 'Segoe UI';padding:2px 8px;border:3px solid;border-radius:6px;transform:rotate(-8deg);animation:bcSelo .35s ease-out}" +
  ".bc-ct .selo.ok{color:#1E8449;border-color:#1E8449}.bc-ct .selo.mal{color:#922B21;border-color:#922B21}@keyframes bcSelo{0%{transform:scale(2.4) rotate(-8deg);opacity:0}100%{transform:scale(1) rotate(-8deg);opacity:1}}" +
  ".bc-ct table{border-collapse:collapse;font:11px Consolas,monospace;margin-top:4px}.bc-ct td{border:1px solid #D5D8DC;padding:1px 4px;text-align:right}" +
  ".bc-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.bc-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".bc-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.bc-ficha i{font-style:normal;width:16px}.bc-ficha span{flex:1}.bc-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.bc-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".bc-balao{background:#EAFAF1;color:#1B2631;border-left:5px solid #1E8449;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.bc-balao.pr{background:#FDEDEC;border-color:#922B21}.bc-balao.ok{background:#E8F8F5;border-color:#117A65}.bc-balao.ar{background:#16392B;color:#D4EFDF;border-color:#33C481}" +
  ".bc-pauta{background:#F4F6F7;border-left:5px solid #33C481;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.bc-pauta b{display:block;font-size:11px;color:#117A65;letter-spacing:.5px}.bc-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".bc-ex{background:#16392B;color:#D4EFDF;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".bc-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.bc-ctl button{padding:6px 8px;font-size:12px}.bc-ctl button.roda{background:#33C481;color:#0E2A1F;font-weight:800}.bc-ctl button[disabled]{opacity:.45}" +
  ".bc-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("balcao22css")) { var s = document.createElement("style"); s.id = "balcao22css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "😀", erro: "😵", errado: "😠" };

return function balcao(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_balcao22_" + U;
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

  // ============================================================ EXCEL: montar o balcão de cada fase
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { try { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; } catch (e) {} }); }
  function cabec(ws, a, cor) { var g = ws.getRange(a); g.format.fill.color = cor || "#1B2631"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k, linha2) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:Z1").format.fill.color = "#0E2A1F"; g("B1").values = [["🏦 COOPERATIVA DE CRÉDITO ALTO TIETÊ · O BALCÃO · " + (k === 8 ? "SEGREDO" : "FASE " + k) + " · " + Fz.ic + " " + Fz.nome]];
    g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#33C481"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · " + linha2]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  // a Tabela de fluxos (fase 7): cria na 1ª vez; depois redimensiona (cresce e encolhe; as fórmulas que usam o nome acompanham)
  async function poeTabela(ctx, ws, T) {
    var c1 = String.fromCharCode(T.c0.charCodeAt(0) + T.cab.length - 1), n = Math.max(1, T.rows.length);
    var t = ws.tables.getItemOrNullObject(T.nome); await ctx.sync();
    if (t.isNullObject) {
      ws.getRange(T.c0 + "7:" + c1 + (7 + n)).values = [T.cab].concat(T.rows);
      var nt = ws.tables.add(ws.getRange(T.c0 + "7:" + c1 + (7 + n)), true); nt.name = T.nome; nt.style = "TableStyleMedium7"; nt.showBandedRows = true;
    } else {
      t.getDataBodyRange().clear("Contents"); await ctx.sync();
      t.resize(ws.getRange(T.c0 + "7:" + c1 + (7 + n)));
      ws.getRange(T.c0 + "8:" + c1 + (7 + n)).values = T.rows;
    }
    ws.getRange("M8:M30").numberFormat = serie(23, function () { return [MO]; });
  }
  async function escreveRodada(ctx, ws, k, e) {
    controles(k, e).forEach(function (x) { ws.getRange(x[0]).values = [[x[1]]]; });
    eixos(k, e).forEach(function (x) { ws.getRange(x[0]).values = x[1]; });
    var TT = tabelas(k, e); for (var q = 0; q < TT.length; q++) await poeTabela(ctx, ws, TT[q]);
    await ctx.sync();
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), e0 = D.f[k];
      function g(a) { return ws.getRange(a); }
      topoAba(ws, k, "simulador do balcão. Escreva a fórmula SÓ na moldura dourada e aperte 🎫 CHAMAR A FILA no PALCO.");
      g("B5").values = [["As células azuis são do PALCO: a cada cooperado ele troca os dados" + (TABS[k] ? " (e a Tabela " + TABS[k][0] + " cresce e encolhe)" : "") + (k === 8 ? " (o valor e os eixos do quadro)" : "") + " e lê o seu simulador."]];
      g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 170; g("C:C").format.columnWidth = 84; g("D:D").format.columnWidth = 14;
      g("E:F").format.columnWidth = 96; g("G:K").format.columnWidth = 72; g("L:M").format.columnWidth = 70;
      g("B7:C7").values = [["DADOS DO COOPERADO", "VALOR"]]; cabec(ws, "B7:C7", "#0E2A1F");
      CTL[k].forEach(function (cc, i) { g("B" + (8 + i)).values = [[cc[0]]]; g("B" + (8 + i)).format.font.bold = true; var v = g("C" + (8 + i)); v.format.fill.color = "#EAF2F8"; v.numberFormat = [[cc[2]]]; });
      g("E7").values = [["🧮 SIMULADOR · fórmula em E8" + (SAIF[k] ? " (e em F8)" : "")]]; g("E7").format.font.bold = true; g("E7").format.font.color = "#117A65";
      moldura(ws, SAIF[k] ? "E8:F8" : "E8");
      g("E8").numberFormat = [[NFE[k]]]; if (SAIF[k]) g("F8").numberFormat = [[NFF[k]]];
      if (k === 8) {
        g("G7").values = [["📊 O QUADRO (G8 = canto; H8:K8 taxas; G9:G13 prazos)"]]; g("G7").format.font.bold = true; g("G7").format.font.color = "#7D6608";
        g("H8:K8").numberFormat = [[PC, PC, PC, PC]]; g("H8:K8").format.fill.color = "#EAF2F8"; g("H8:K8").format.font.bold = true;
        g("G9:G13").format.fill.color = "#EAF2F8"; g("G9:G13").format.font.bold = true; g("G8").format.fill.color = "#FDEBD0";
        moldura(ws, "H9:K13"); g("H9:K13").numberFormat = serie(5, function () { return [MO, MO, MO, MO]; }); g("G8").numberFormat = [[MO]];
      }
      (TABS[k] || []).forEach(function (nm) { g("L6").values = [["📋 Tabela " + nm]]; g("L6").format.font.bold = true; g("L6").format.font.color = "#1F618D"; });
      await ctx.sync();
      await escreveRodada(ctx, ws, k, e0);
      g("E8").select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || "E8").select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler o simulador e chamar o próximo cooperado
  async function celula(ctx, ws, a) { var c0 = ws.getRange(a); c0.load("values,formulas"); await ctx.sync(); return { f: String(c0.formulas[0][0]), v: c0.values, F: c0.formulas }; }
  async function le(k) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), a = await celula(ctx, ws, "E8"), b = SAIF[k] ? await celula(ctx, ws, "F8") : { f: "", v: null }, gr = null, gv = null;
      if (k === 8) { var q = await celula(ctx, ws, "H9:K13"); gr = q.F; gv = q.v; }
      return { fE: a.f, vE: k === 8 ? gv : a.v, fF: b.f, vF: b.v, grade: gr };
    });
  }
  async function executa(k, e) {
    var res = { k: k };
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[k]);
        await escreveRodada(ctx, ws, k, e);
        var a = await celula(ctx, ws, k === 8 ? "H9:K13" : "E8"); res.E = a.v;
        if (SAIF[k]) { var b = await celula(ctx, ws, "F8"); res.F = b.v; }
      });
    } catch (er) { res.err = String(er.message || er); }
    return res;
  }

  // ============================================================ painel: a agência, o contrato e a ficha
  function agHTML(k, n) {
    return '<div class="bc-ag" id="ag"><div class="bc-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="bc-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="bc-fila" id="fila" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="bc-pt" id="pt' + i + '">🧍</div>'; }).join("") + '</div><div class="bc-plac" id="plac"></div>' : "") + "</div>";
  }
  // o contrato do cooperado: o pedido, o que o simulador respondeu e o carimbo
  function contratoHTML(k, e, r, s) {
    var h = '<div class="bc-ct"><div class="tt"><span>CONTRATO · ' + (k === 8 ? "SEGREDO" : "FASE " + k) + "</span><span>" + (e ? esc(e.quem || "") : "") + "</span></div>";
    if (!e) return h + '<div class="ln">aguardando o primeiro cooperado…</div></div>';
    h += '<div class="ln">Pedido: ' + esc(pedidoTxt(k, e)) + "</div>";
    if (k === 8 && r && r.E && r.E.length) h += "<table>" + r.E.slice(0, 5).map(function (l) { return "<tr>" + l.slice(0, 4).map(function (x) { return "<td>" + esc(fv8(k, "E", x)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
    else if (r && r.E) h += '<div class="ln">Simulador: <b>' + esc(fv8(k, "E", r.E[0] && r.E[0][0])) + "</b>" + (SAIF[k] && r.F ? " · <b>" + esc(fv8(k, "F", r.F[0] && r.F[0][0])) + "</b>" : "") + "</div>";
    if (s) h += '<div class="selo ' + (s === "certo" ? "ok" : "mal") + '">' + (s === "certo" ? "APROVADO" : "RECUSADO") + "</div>";
    return h + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DO SIMULADOR") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O BALCÃO <span>DA COOPERATIVA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🏦 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + agHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Cooperativa de Crédito Alto Tietê · você monta os simuladores</div><div class="bc-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada fase tem a sua aba (BALCÃO 1 a BALCÃO 7). Os dados do cooperado ficam em C8 em diante (azul) e o simulador sai de E8 (moldura dourada).</li>" +
        "<li>Você escreve UMA fórmula em E8 (às vezes em F8 também) e aperta 🎫 CHAMAR A FILA. Primeiro a gerente confere se é fórmula e se usa a função da fase.</li>" +
        "<li>O PALCO não confere resposta: ele chama a FILA. Dez cooperados, cada um com outro valor, outra taxa e outro prazo, leem o simulador. 😀 a conta bateu com a do gerente · 😵 o simulador deu erro · 😠 a conta não bateu e o cooperado foi embora.</li>" +
        "<li>Errou: a gerente diz qual cooperado, o que ele pediu, o que o simulador respondeu e o que o gerente calculou, e faz uma pergunta (−5% da fase). Pista −10.</li><li>7 fases + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Fase fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>FASE ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O QUADRO DE PARCELAS</b><small>vale ' + BONUS + " pts · depois da fase 7 · uma Tabela de Dados que acompanha cada cooperado</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Gerente Sônia: \"Bem-vindo(a) à Cooperativa de Crédito Alto Tietê. A fila do balcão dobra a esquina e cada cooperado chega com um pedido diferente. Quero cada balcão com um simulador de UMA fórmula, que responda certo para qualquer pessoa. Eu chamo a fila e vejo quem sai com o contrato aprovado.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="bc-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Esse balcão já atendeu a fila inteira. A ficha ficou assim:" : "Essa fase foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="bc-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="bc-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="bc-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="bc-ficha">' + fichaHTML(k, null, "A FICHA DESTA FASE") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🏦 IR PARA O BALCÃO</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
  }

  // ============================================================ O BALCÃO: escrever o simulador e 🎫 CHAMAR A FILA
  async function sala(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "FASE " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo o balcão…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var nN = seg ? 8 : NROD, botao = "🎫 CHAMAR A FILA";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">🏦 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + agHTML(k, nN) +
      '<div id="board">' + contratoHTML(k, null, null, null) + "</div>" +
      '<div class="bc-pauta"><b>' + (seg ? "SEGREDO" : "FASE " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="bc-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="bc-balao" id="bal">Escreva a fórmula SÓ em E8' + (SAIF[k] ? " (e em F8)" : "") + (seg ? ", monte o quadro" : "") + " na aba " + esc(ABAS[k]) + " e aperte " + botao + ".</div>" +
      '<div class="bc-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="bc-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "bc-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function quadro(e, r, s) { var el = document.getElementById("board"); if (el) el.innerHTML = contratoHTML(k, e, r, s); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "bc-pt " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>😀 " + p.certo + "</span><span>😵 " + p.erro + "</span><span>😠 " + p.errado + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Sônia fechou esse balcão por hoje (vale 0). Vamos à próxima fase.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("O balcão travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, naFila) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); erra();
      fala((naFila ? "😠 Um cooperado saiu com a conta errada.\n" : "🔎 A gerente não abriu o balcão.\n") + S.falha.why, "pr");
      log((naFila ? "😠 na fila · " : "🔎 conferência · ") + "✗ " + S.falha.t);
    }
    function vence(J, txt) {
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino(); mostraFicha(J);
      fala(seg ? "⭐ SEGREDO DO BALCÃO: a Tabela de Dados troca as células de entrada por cada combinação e anota o resultado. Mudou o valor, o quadro inteiro se refaz sozinho. +" + BONUS + " pts"
        : "🏆 Fase " + k + " concluída: " + txt + " Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "fase " + k) + " concluída");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ FASE " + (k + 1) : k === 7 ? "⭐ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    async function roda2() {
      fala("🔎 " + Fz.quem + " confere o simulador…", ""); await dorme(600);
      await Excel.run(async function (ctx) { await escreveRodada(ctx, ctx.workbook.worksheets.getItem(ABAS[k]), k, D.f[k]); });
      var L0 = await le(k), J0 = julga(k, { pre: L0, base: D.f[k] }); if (!vivo(minha)) return; mostraFicha(J0);
      quadro(D.f[k], { E: L0.vE, F: L0.vF }, null);
      if (!resumo(J0).crit) return para(J0, false);
      var EV = rodadas(k, Sorte("BALCAO|" + U + "|" + k + "|" + (st.voltas++))), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); senha(); fala("📢 " + Fz.quem + ": \"Vou chamar " + EV.length + " cooperados. Cada um tem que sair com a conta certa.\"", "ar"); await dorme(1300);
      for (var i = 0; i < EV.length; i++) {
        if (!vivo(minha)) return;
        var e = EV[i]; ponto(i, "vem", "🙋"); senha();
        res[i] = await executa(k, e); await dorme(420);
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); quadro(e, res[i], s); (s === "certo" ? carimbo : erra)();
        if (s !== "certo") log("✗ cooperado " + (i + 1) + " (" + e.quem + "): " + pedidoTxt(k, e));
      }
      if (!vivo(minha)) return;
      await Excel.run(async function (ctx) { await escreveRodada(ctx, ctx.workbook.worksheets.getItem(ABAS[k]), k, D.f[k]); }).catch(function () {});
      var J = julga(k, { pre: L0, base: D.f[k], ev: EV, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      vence(J, "😀 " + p.certo + " de " + EV.length + " contratos aprovados.");
    }
    rel();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DO <span>EXPEDIENTE</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🏦") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>FASES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Gerente do Balcão." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Pense: qual cooperado saiu bravo, o que ele pediu e que detalhe da fórmula (sinal, unidade, tipo) explicava a conta errada?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "balcao", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
