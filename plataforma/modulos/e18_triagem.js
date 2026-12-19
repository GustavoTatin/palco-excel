// PALCO EXCEL · Encontro 18 · DESAFIO: A TRIAGEM DA MADRUGADA (versão pelo link)
// Arquétipo: ESTEIRA DE TRIAGEM / MÁQUINA DE LIMPEZA EM LINHA. O aluno não monta cronograma (E17), não consulta catálogo (E16), não conserta
// sistema (E15) nem defende ondas (E14): ele CONSTRÓI uma máquina de lavar dados, estação por estação, na mesa de triagem do Expresso Andorinha.
// O PALCO despeja as cargas da madrugada (nomes, códigos, e-mails e telefones escritos de todo jeito) e cada pacote atravessa a esteira:
// o que sai limpo vai para o caminhão da sua UF (📦 na baia), o que sai sujo cai no 🧺 REJEITO, com o que saiu e o que devia sair.
// Frase do jogo: o aluno monta a esteira que limpa as etiquetas de cada carga nova para que o pacote chegue ao caminhão certo, e só consegue
// se usar ARRUMAR, PRI.MAIÚSCULA, ESQUERDA/EXT.TEXTO/DIREITA, LOCALIZAR, TEXTOANTES/TEXTODEPOIS, SUBSTITUIR, VALOR, TEXTO e o & do jeito certo.
// Prova de esforço: o PALCO não confere célula de resposta. Em 12 cargas por fase ele troca os pacotes (nomes com 2 a 4 palavras, espaços
// e maiúsculas de todo jeito, e-mails e telefones em formatos diferentes), lê as fórmulas e compara letra por letra. Valor digitado (ou
// Preenchimento Relâmpago, que escreve valores) cai na primeira carga nova.
// Armadilhas: só ARRUMAR ou só PRI.MAIÚSCULA, MAIÚSCULA no lugar de PRI.MAIÚSCULA, posição contada errada (o hífen é caractere), tamanho fixo
// para nome que varia, ESQUERDA sem o −1 (espaço pendurado), DIREITA com +1 (espaço na frente), só o último sobrenome, e-mail sem MINÚSCULA,
// corte no ponto e não no @, @ que vem junto, SUBSTITUIR que esquece um caractere, número que continua texto, TEXTO com 4 zeros, etiqueta
// sem ARRUMAR, sem hífen ou com o código inteiro.
// Segredo: QUANTAS VEZES (contar uma letra: NÚM.CARACT(texto) − NÚM.CARACT(SUBSTITUIR(MINÚSCULA(texto);letra;""))).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); o pacote que precisa chegar a alguém (significado); uma linha
// "no trabalho" por fase (transcendência); exemplo resolvido + ficha antes de rodar (competência); a pista e cada ✗ fazem PERGUNTA,
// apontam a carga, o pacote e o que saiu (regulação).
// SENAI SP · capacidades técnicas: ARRUMAR, PRI.MAIÚSCULA, MAIÚSCULA, MINÚSCULA, ESQUERDA, DIREITA, EXT.TEXTO, NÚM.CARACT, LOCALIZAR,
// TEXTOANTES, TEXTODEPOIS, SUBSTITUIR (aninhado), VALOR, TEXTO, concatenação com &, funções aninhadas.
// Socioemocionais: atenção a detalhes (um espaço muda tudo), pensamento crítico (desconfiar do texto que "parece" certo), organização, autonomia.
// Critérios de avaliação: CRÍTICOS (a fase só fecha com todos) e DESEJÁVEIS (refinam a nota), na ficha de cada fase.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (como no e17_obra.js)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function sa(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { if (nome === "&") return norm(f).split('"').some(function (p, i) { return i % 2 === 0 && p.indexOf("&") >= 0; }); return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
function eqN(a, b) { return typeof a === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
function eErro(v) { return typeof v === "string" && /^#[A-ZÀ-Ú\/0!?.]+$/i.test(v.trim()); }
function cel(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a)); var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2], c]; }
function refs(f) {
  var out = [];
  norm(f).split('"').forEach(function (p, i) {
    if (i % 2) return;
    p.replace(/(^|[^A-Z0-9_.$])(\$?[A-Z]{1,3}\$?\d+)(:\$?[A-Z]{1,3}\$?\d+)?(?![A-Z0-9_(])/g, function (m, pre, a, b) {
      var x = cel(a), y = b ? cel(b.slice(1)) : x; out.push([Math.min(x[0], y[0]), Math.min(x[1], y[1]), Math.max(x[0], y[0]), Math.max(x[1], y[1])]); return m; });
  });
  return out;
}
function cita(f, a) { var c = cel(a); return refs(f).some(function (r) { return c[0] >= r[0] && c[0] <= r[2] && c[1] >= r[1] && c[1] <= r[3]; }); }
// a mesma fórmula copiada dr linhas para baixo (referências relativas andam, as com $ ficam)
function desloca(f, dr) {
  return norm(f).split('"').map(function (p, i) { if (i % 2) return p;
    return p.replace(/(^|[^A-Z0-9_.])(\$?)([A-Z]{1,3})(\$?)(\d+)(?![\d(])/g, function (m, pre, a, c, b, n) { return pre + a + c + b + (b ? n : +n + dr); }); }).join('"');
}
function colv(v) { return v.map(function (x) { return [x]; }); }

// ---------------------------------------------------------------- as funções de texto (mesma regra do Excel; conferidas contra uma planilha de referência)
function arrumar(s) { return String(s).replace(/ {2,}/g, " ").replace(/^ | $/g, ""); }
function pri(s) { var o = "", ant = false; for (var ch of String(s)) { var l = /\p{L}/u.test(ch); o += l ? (ant ? ch.toLowerCase() : ch.toUpperCase()) : ch; ant = l; } return o; }
function mai(s) { return String(s).toUpperCase(); }
function minu(s) { return String(s).toLowerCase(); }
function esq(s, n) { return String(s).slice(0, n); }
function dir(s, n) { return n <= 0 ? "" : String(s).slice(-n); }
function ext(s, i, n) { return String(s).substr(i - 1, n); }
function loc(a, s) { return String(s).toLowerCase().indexOf(String(a).toLowerCase()) + 1; }
function antes(s, d) { return String(s).slice(0, String(s).indexOf(d)); }
function depois(s, d) { var i = String(s).indexOf(d); return String(s).slice(i + d.length); }
function subst(s, a, b) { return String(s).split(a).join(b); }
function zeros(n, k) { return String(Math.round(n)).padStart(k, "0"); }
function conta(s, l) { return String(s).length - subst(s, l, "").length; }

// ---------------------------------------------------------------- a madrugada: pacotes
var N = 6, UFS = ["SP", "RJ", "MG", "PR", "BA", "RS"], DDD = { SP: "11", RJ: "21", MG: "31", PR: "41", BA: "71", RS: "51" };
var PRIM = ["ana", "bruno", "carla", "diego", "elisa", "fábio", "gabriela", "hugo", "isabel", "joão", "karina", "lucas", "marina", "otávio", "paula", "rafael", "sílvia", "tiago", "vera", "wagner", "lúcia", "renato", "beatriz", "caio", "aline", "edson"];
var FEM = ["ana", "carla", "elisa", "gabriela", "isabel", "karina", "marina", "paula", "sílvia", "vera", "lúcia", "beatriz", "aline"];
var MEIO = [["paula", "maria", "cristina", "aparecida", "vitória", "helena"], ["eduardo", "luiz", "henrique", "josé", "augusto", "antônio"]];
var SOBR = ["souza", "silva", "lima", "rocha", "matos", "nunes", "prado", "alves", "reis", "costa", "moraes", "teixeira", "cardoso", "barbosa", "gomes", "freitas", "ramos", "pinto", "cunha", "vieira", "araújo", "monteiro"];
var DOM = ["gmail.com", "prumo.com.br", "yahoo.com.br", "senai.br", "outlook.com", "andorinha.com.br", "uol.com.br"];
function palavras(g, a, b) {
  var n = g.ent(a, b), w = [g.um(PRIM)], usa = {}; usa[w[0]] = 1;
  var meio = MEIO[FEM.indexOf(w[0]) >= 0 ? 0 : 1]; // o 2º nome combina com o primeiro (feminino ou masculino)
  while (w.length < n - 1) { var m = g.um(w.length === 1 && g.r() < 0.5 ? meio : SOBR); if (!usa[m]) { usa[m] = 1; w.push(m); } }
  while (w.length < n) { var s = g.um(SOBR); if (!usa[s]) { usa[s] = 1; w.push(s); } }
  return w;
}
function caixa(w, g) { var k = g.ent(0, 3); return k === 0 ? w : k === 1 ? mai(w) : k === 2 ? pri(w) : w.charAt(0) + mai(w.slice(1)); }
function sujo(w, g) {
  var s = " ".repeat(g.ent(0, 2));
  w.forEach(function (p, i) { s += (i ? " ".repeat(g.ent(1, 3)) : "") + caixa(p, g); });
  return s + " ".repeat(g.ent(0, 2));
}
function codigo(g, uf) { return uf + "-" + g.ent(2025, 2028) + "-" + zeros(g.ent(1, g.um([99, 999, 9999, 99999])), 5); }
function email(g, w) {
  var p = sa(w[0]), u = sa(w[w.length - 1]), k = g.ent(0, 4), d = g.um(DOM);
  var us = k === 0 ? p + "." + u : k === 1 ? p + "_" + u : k === 2 ? p + u + g.ent(10, 99) : k === 3 ? p.charAt(0) + "." + u : p + "." + u.charAt(0);
  var c = g.ent(0, 3); us = c === 0 ? us : c === 1 ? pri(us) : c === 2 ? mai(us) : us.charAt(0).toUpperCase() + us.slice(1);
  var cd = g.ent(0, 3); d = cd < 2 ? d : cd === 2 ? pri(d) : mai(d);
  return us + "@" + d;
}
function telefone(g, uf) {
  var dd = DDD[uf], a = g.r() < 0.6 ? "9" + g.ent(1000, 9999) : String(g.ent(2000, 4999)), b = String(g.ent(1000, 9999)), f = g.ent(0, 6);
  return [ "(" + dd + ") " + a + "-" + b, dd + " " + a + "-" + b, "(" + dd + ")" + a + "-" + b, dd + "." + a + "." + b, dd + " " + a + " " + b, "(" + dd + ") " + a + " " + b, dd + " " + a + "." + b ][f];
}
function soDig(s) { return ["-", "(", ")", " ", "."].reduce(function (x, c) { return subst(x, c, ""); }, s); }
var ABAS = [null, "TRIAGEM 1 LAVAGEM", "TRIAGEM 2 CÓDIGO", "TRIAGEM 3 NOME", "TRIAGEM 4 E-MAIL", "TRIAGEM 5 TELEFONE", "TRIAGEM 6 BALANÇA", "TRIAGEM 7 ETIQUETA", "TRIAGEM 8 SEGREDO"];
// cabeçalho da mesa B7:G7 (vazio = coluna sem uso na fase)
var CAB = [null,
  ["PACOTE", "NOME (COMO CHEGOU)", "", "NOME LIMPO", "", ""], ["PACOTE", "CÓDIGO DE RASTREIO", "", "UF", "ANO", "NÚMERO"],
  ["PACOTE", "DESTINATÁRIO", "", "PRIMEIRO NOME", "O RESTO", ""], ["PACOTE", "E-MAIL (COMO CHEGOU)", "", "USUÁRIO", "DOMÍNIO", ""],
  ["PACOTE", "TELEFONE (COMO CHEGOU)", "", "SÓ DÍGITOS", "", ""], ["PACOTE", "VOLUMES (TEXTO)", "Nº DO PACOTE", "VOLUMES", "CÓDIGO", ""],
  ["PACOTE", "CÓDIGO DE RASTREIO", "NOME (COMO CHEGOU)", "ETIQUETA", "", ""], ["PACOTE", "DESTINATÁRIO", "LETRA", "QUANTAS VEZES", "", ""]];
var SAI = [null, ["E"], ["E", "F", "G"], ["E", "F"], ["E", "F"], ["E"], ["E", "F"], ["E"], ["E"]];
// as células que o aluno escreve (linha por linha, na ordem em que o juiz olha)
var OUT = SAI.map(function (cs) { if (!cs) return null; var v = []; for (var i = 0; i < N; i++) cs.forEach(function (c) { v.push(c + (8 + i)); }); return v; });
var TIPO = [null, {}, {}, {}, {}, {}, { E: "n" }, {}, { E: "n" }];
var LAB = [null, { E: "NOME LIMPO" }, { E: "UF", F: "ANO", G: "NÚMERO" }, { E: "PRIMEIRO NOME", F: "O RESTO" }, { E: "USUÁRIO", F: "DOMÍNIO" }, { E: "SÓ DÍGITOS" },
  { E: "VOLUMES", F: "CÓDIGO" }, { E: "ETIQUETA" }, { E: "QUANTAS VEZES" }];
function rotulo(k, a) { return LAB[k][a.charAt(0)] + " · pacote " + (cel(a)[0] - 7); }
function fv(v) {
  if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
  if (typeof v === "number") return String(Math.round(v * 100) / 100).replace(".", ",") + " (número)";
  return v === "" || v == null ? "(vazio)" : "\"" + String(v) + "\"";
}
// células que a fórmula da linha tem que citar
function CITA(k, a) { var r = cel(a)[0]; if (k === 6) return [a.charAt(0) === "E" ? "C" + r : "D" + r]; if (k === 7 || k === 8) return ["C" + r, "D" + r]; return ["C" + r]; }

// ---------------------------------------------------------------- as cargas (cada carga traz pacotes novos)
function pacote(g) { var uf = g.um(UFS), w = palavras(g, 2, 4); return { uf: uf, w: w, limpo: pri(w.join(" ")), sujo: sujo(w, g), cod: codigo(g, uf), mail: email(g, w), fone: telefone(g, uf) }; }
function gera(k, g) {
  var e = { k: k, P: serie(N, function () { return pacote(g); }) }, P = e.P;
  if (k === 1) e.C = P.map(function (p) { return p.sujo; });
  if (k === 2) e.C = P.map(function (p) { return p.cod; });
  if (k === 3) e.C = P.map(function (p) { return p.limpo; });
  if (k === 4) e.C = P.map(function (p) { return p.mail; });
  if (k === 5) e.C = P.map(function (p) { return p.fone; });
  if (k === 6) { e.n = P.map(function () { return g.ent(1, g.um([9, 99, 1500])); }); e.C = e.n.map(function (n) { return " ".repeat(g.ent(0, 1)) + zeros(n, g.ent(1, 4)) + " ".repeat(g.ent(0, 1)); });
    e.D = P.map(function () { return g.ent(1, g.um([99, 999, 9999, 99999])); }); }
  if (k === 7) { e.C = P.map(function (p) { return p.cod; }); e.D = P.map(function (p) { return p.sujo; }); }
  if (k === 8) { e.C = P.map(function (p) { return p.limpo; }); e.D = P.map(function (p) { var s = minu(p.limpo).replace(/[^a-z]/g, ""); return g.r() < 0.5 ? minu(p.limpo.charAt(0)).replace(/[^a-z]/, "a") : s.charAt(g.ent(0, s.length - 1)); }); }
  return e;
}
// a saída da esteira (m = null: a certa; m = nome de um jeito errado comum)
function calc(k, e, m) {
  var T = {};
  e.C.forEach(function (c, i) {
    var r = 8 + i, d = e.D ? e.D[i] : null;
    if (k === 1) T["E" + r] = m === "trim" ? arrumar(c) : m === "prop" ? pri(c) : m === "upper" ? mai(arrumar(c)) : pri(arrumar(c));
    if (k === 2) { T["E" + r] = m === "esq3" ? esq(c, 3) : esq(c, 2); T["F" + r] = m === "mid3" ? ext(c, 3, 4) : ext(c, 4, 4); T["G" + r] = m === "dir4" ? dir(c, 4) : m === "num" ? +dir(c, 5) : dir(c, 5); }
    if (k === 3) { var p = loc(" ", c); T["E" + r] = m === "comEsp" ? esq(c, p) : esq(c, p - 1); T["F" + r] = m === "resto1" ? dir(c, c.length - p + 1) : m === "ultimo" ? c.slice(c.lastIndexOf(" ") + 1) : dir(c, c.length - p); }
    if (k === 4) { var lo = m === "semMin" ? function (x) { return x; } : minu;
      T["E" + r] = m === "ponto" ? minu(antes(c, ".")) : m === "arroba" ? minu(antes(c, "@") + "@") : lo(antes(c, "@"));
      T["F" + r] = m === "arroba" ? minu("@" + depois(c, "@")) : lo(depois(c, "@")); }
    if (k === 5) T["E" + r] = m === "hifen" ? subst(c, "-", "") : m === "semEsp" ? soDig(c.split(" ").join("\u0001")).split("\u0001").join(" ") : m === "semParen" ? subst(subst(subst(c, "-", ""), " ", ""), ".", "")
      : m === "semPonto" ? soDig(c.split(".").join("\u0001")).split("\u0001").join(".") : soDig(c);
    if (k === 6) { T["E" + r] = m === "txt" ? arrumar(c) : +arrumar(c); T["F" + r] = m === "semZero" ? String(d) : m === "zero4" ? zeros(d, 4) : zeros(d, 5); }
    if (k === 7) { var uf = esq(c, 2), nu = dir(c, 5), no = m === "semArrumar" ? mai(d) : mai(arrumar(d));
      T["E" + r] = m === "codigo" ? c + " " + no : m === "semHifen" ? uf + nu + " " + no : m === "semEsp" ? uf + "-" + nu + no : uf + "-" + nu + " " + no; }
    if (k === 8) T["E" + r] = m === "caso" ? conta(c, d) : conta(minu(c), d);
  });
  return T;
}
function vetor(k, T) { return OUT[k].map(function (a) { return T[a]; }); }
function esperado(k, e) { return vetor(k, calc(k, e, null)); }
var MODS = [null, ["trim", "prop", "upper"], ["esq3", "mid3", "dir4", "num"], ["comEsp", "resto1", "ultimo"], ["semMin", "ponto", "arroba"],
  ["hifen", "semEsp", "semParen", "semPonto"], ["txt", "semZero", "zero4"], ["semArrumar", "semHifen", "codigo", "semEsp"], ["caso"]];
function modelos(k, e) { var M = {}; MODS[k].forEach(function (m) { M[m] = vetor(k, calc(k, e, m)); }); return M; }
function igual1(x, y) { return typeof y === "number" ? eqN(x, y) : x === y; }
// a carga só serve se cada armadilha dá outra saída
function cargaBoa(k, e, esp) {
  var M = modelos(k, e);
  return MODS[k].every(function (m) { return M[m].some(function (x, j) { return !igual1(x, esp[j]); }); });
}
function umaCarga(k, g) {
  for (var t = 0; t < 400; t++) { var e = gera(k, g), esp = esperado(k, e); if (cargaBoa(k, e, esp)) { e.esp = esp; return e; } }
  throw new Error("carga impossível na fase " + k);
}
var TXT = [null, "nomes escritos de todo jeito", "códigos novos de rastreio", "destinatários de 2 a 4 nomes", "e-mails com maiúsculas e domínios novos",
  "telefones com parênteses, espaços, pontos e hífens", "volumes em texto e números de pacote novos", "códigos e nomes novos", "destinatários e letras novos"];
function cargas(k, g) { var n = k === 8 ? 8 : 12, L = []; for (var i = 0; i < n; i++) { var e = umaCarga(k, g); e.txt = TXT[k]; L.push(e); } return L; }
function mundo(U) { var f = [null]; for (var k = 1; k <= 8; k++) { f[k] = umaCarga(k, Sorte("TRIAGEM|" + U + "|base|" + k)); f[k].txt = TXT[k]; } return { f: f }; }
// o que o PALCO escreve na mesa a cada carga (texto com apóstrofo: o Excel guarda como texto, com zeros e espaços)
function entradas(k, e) {
  var L = [["C8:C13", colv(e.C.map(function (x) { return "'" + x; }))]];
  if (e.D) L.push(["D8:D13", colv(e.D.map(function (x) { return typeof x === "number" ? x : "'" + x; }))]);
  return L;
}

// ---------------------------------------------------------------- a esteira (I5:S13): o PALCO redesenha a cada carga
var BAIAS = UFS, FAIXA = "I8:S13";
function faixa(k, e, vals, mostra) {
  var T = calc(k, e, null);
  return serie(N, function (i) {
    var r = 8 + i, L = serie(11, function () { return ""; }), cs = SAI[k];
    if (!mostra) { L[1] = "📦 na fila"; return L; }
    var sai = cs.map(function (c) { return vals ? fv(vals[c + r]).replace(" (número)", "") : ""; }), ok = cs.every(function (c) { return vals && igual1(vals[c + r], T[c + r]); });
    L[0] = ok ? "✓" : "✗"; L[1] = sai.join("  ·  ");
    L[2] = ok ? "" : cs.map(function (c) { return fv(T[c + r]).replace(" (número)", ""); }).join("  ·  ");
    if (ok) L[4 + BAIAS.indexOf(e.P[i].uf)] = "📦"; else L[10] = "🧺";
    return L;
  });
}
function balanca(k, e, vals) {
  if (k !== 6) return "";
  var certo = e.n.reduce(function (s, x) { return s + x; }, 0), soma = 0;
  if (vals) OUT[6].forEach(function (a) { if (a.charAt(0) === "E" && typeof vals[a] === "number") soma += vals[a]; });
  return "⚖️ A BALANÇA (soma de E8:E13): " + (vals ? soma : "?") + " volumes · o manifesto do caminhão diz " + certo;
}

// ---------------------------------------------------------------- o juiz
function confere1(v, x) { return typeof x === "number" ? eqN(v, x) : v === x; }
// ✅ certo · ⚠️ a fórmula deu erro · 🧺 saiu sujo
function status(e, r) {
  if (!r || !r.v) return "erro";
  if (e.esp.every(function (x, j) { return confere1(r.v[j], x); })) return "certo";
  return r.v.some(function (v) { return eErro(v); }) ? "erro" : "errado";
}
function placar(X) { var p = { certo: 0, erro: 0, errado: 0 }; X.ev.forEach(function (e, i) { p[status(e, X.res[i])]++; }); return p; }

var FICHA = [null,
  [["formula", "Os 6 NOMES LIMPOS (E8:E13) são fórmulas", 1], ["usa", "Usam PRI.MAIÚSCULA e ARRUMAR", 1], ["noite", "As 12 cargas saíram limpas, letra por letra", 1], ["copia", "Uma fórmula só, escrita em E8 e copiada até E13", 0]],
  [["formula", "UF, ANO e NÚMERO (E8:G13) são fórmulas", 1], ["usa", "Usam ESQUERDA, EXT.TEXTO e DIREITA (ou TEXTOANTES/TEXTODEPOIS)", 1], ["noite", "Os 12 lotes de códigos saíram certos", 1], ["copia", "Cada coluna tem uma fórmula só, copiada para baixo", 0]],
  [["formula", "PRIMEIRO NOME e O RESTO (E8:F13) são fórmulas", 1], ["usa", "O corte acha o espaço (LOCALIZAR, PROCURAR ou TEXTOANTES/TEXTODEPOIS)", 1], ["noite", "Os nomes de 2, 3 e 4 palavras saíram certos nas 12 cargas", 1], ["copia", "Cada coluna tem uma fórmula só, copiada para baixo", 0]],
  [["formula", "USUÁRIO e DOMÍNIO (E8:F13) são fórmulas", 1], ["usa", "Cortam no @ e usam MINÚSCULA", 1], ["noite", "Os 12 lotes de e-mails saíram certos", 1], ["copia", "Cada coluna tem uma fórmula só, copiada para baixo", 0]],
  [["formula", "Os 6 telefones (E8:E13) são fórmulas", 1], ["usa", "Usam SUBSTITUIR", 1], ["noite", "Os telefones de todos os formatos saíram só com dígitos", 1], ["copia", "Uma fórmula só, copiada até E13", 0]],
  [["formula", "VOLUMES e CÓDIGO (E8:F13) são fórmulas", 1], ["usa", "VOLUMES usa VALOR e CÓDIGO usa TEXTO", 1], ["noite", "A balança fechou e os códigos saíram com 5 dígitos nas 12 cargas", 1], ["copia", "Cada coluna tem uma fórmula só, copiada para baixo", 0]],
  [["formula", "As 6 ETIQUETAS (E8:E13) são fórmulas", 1], ["usa", "A etiqueta junta os pedaços (&, CONCAT ou UNIRTEXTO) com MAIÚSCULA e ARRUMAR", 1], ["noite", "As 12 cargas saíram com a etiqueta certa", 1],
    ["sozinha", "A etiqueta sai de uma fórmula só, olhando só C e D (sem colunas de ajuda)", 0], ["copia", "Uma fórmula só, copiada até E13", 0]],
  [["formula", "As 6 contagens (E8:E13) são fórmulas", 1], ["usa", "Usam NÚM.CARACT e SUBSTITUIR", 1], ["noite", "As 8 cargas contaram a letra certa, maiúscula ou minúscula", 1]]];
var USA = [null, { E: [["PROPER"], ["TRIM"]] }, { E: [["LEFT", "MID", "TEXTBEFORE"]], F: [["MID", "TEXTBEFORE", "TEXTAFTER"]], G: [["RIGHT", "MID", "TEXTAFTER"]] },
  { E: [["SEARCH", "FIND", "TEXTBEFORE"]], F: [["SEARCH", "FIND", "TEXTAFTER"]] }, { E: [["LOWER"], ["TEXTBEFORE", "SEARCH", "FIND"]], F: [["LOWER"], ["TEXTAFTER", "SEARCH", "FIND"]] },
  { E: [["SUBSTITUTE"]] }, { E: [["VALUE", "NUMBERVALUE"]], F: [["TEXT"]] }, { E: [["UPPER"], ["TRIM"], ["&", "CONCAT", "CONCATENATE", "TEXTJOIN"]] }, { E: [["LEN"], ["SUBSTITUTE"]] }];
var USAQ = [null,
  "Duas funções fazem a lavagem: uma tira os espaços que sobram e a outra põe a inicial maiúscula. Quais?",
  "Que funções cortam um texto pelo começo, pelo meio e pelo fim?",
  "O primeiro nome muda de tamanho de pacote para pacote. Que função acha a POSIÇÃO do espaço (ou corta antes dele)?",
  "Que funções cortam o e-mail no @? E qual deixa tudo em minúsculas?",
  "Que função troca um caractere por nada?",
  "Que função transforma texto em número? E qual escreve um número com zeros na frente?",
  "A etiqueta junta pedaços. O que cola textos? E que funções limpam e põem o nome em maiúsculas?",
  "Contar uma letra = o tamanho do texto menos o tamanho dele SEM a letra. Que duas funções fazem isso?"];
var DICAS = [null,
  { trim: "Os espaços sumiram, mas as letras continuam como chegaram. Falta a PRI.MAIÚSCULA por fora: =PRI.MAIÚSCULA(ARRUMAR(C8)).",
    prop: "As iniciais ficaram certas, mas os espaços sobrando continuam lá (na frente, no fim, dois no meio). Falta o ARRUMAR por dentro.",
    upper: "Saiu TUDO EM MAIÚSCULAS. A etiqueta de nome quer só a primeira letra de cada palavra: PRI.MAIÚSCULA.",
    fixo: "A carga mudou e o nome não acompanhou. A fórmula olha a C da própria linha ou tem um nome digitado?",
    gen: "Leia a linha: limpa os espaços e põe as iniciais. =PRI.MAIÚSCULA(ARRUMAR(C8)), copiada até a linha 13." },
  { esq3: "A UF veio com o hífen: ESQUERDA(C8;3) pega 3 caracteres. A UF são 2.",
    mid3: "O ano saiu com o hífen na frente. Conte: S=1, P=2, -=3, e o ano começa no 4º. EXT.TEXTO(C8;4;4).",
    dir4: "O número perdeu um dígito. Ele tem 5: DIREITA(C8;5).",
    num: "O número saiu como NÚMERO e perdeu os zeros da frente. A etiqueta quer o texto com 5 dígitos: só DIREITA(C8;5), sem VALOR.",
    fixo: "Os códigos mudaram e a saída não. A fórmula olha a C da própria linha?",
    gen: "UF = ESQUERDA(C8;2), ANO = EXT.TEXTO(C8;4;4), NÚMERO = DIREITA(C8;5). O hífen também é um caractere." },
  { comEsp: "O primeiro nome saiu com um espaço pendurado no fim. ESQUERDA até a posição do espaço pega o espaço junto: tire 1, LOCALIZAR(\" \";C8)-1.",
    resto1: "O resto saiu com um espaço na frente. A conta é NÚM.CARACT(C8)−LOCALIZAR(\" \";C8), sem o +1.",
    ultimo: "Com 3 ou 4 nomes, saiu só o último. O resto é TUDO depois do PRIMEIRO espaço: \"Ana Paula Souza\" → \"Paula Souza\".",
    fixo: "A carga mudou e a saída não. A fórmula olha a C da própria linha?",
    gen: "PRIMEIRO NOME = ESQUERDA(C8;LOCALIZAR(\" \";C8)-1). O RESTO = DIREITA(C8;NÚM.CARACT(C8)-LOCALIZAR(\" \";C8)). Ou TEXTOANTES(C8;\" \") e TEXTODEPOIS(C8;\" \")." },
  { semMin: "As letras vieram como chegaram (Ana.Souza, GMAIL.COM). E-mail se guarda em minúsculas: MINÚSCULA por fora.",
    ponto: "O usuário foi cortado no primeiro PONTO, não no @. \"ana.souza@…\" tem que dar \"ana.souza\": TEXTOANTES(C8;\"@\").",
    arroba: "O @ veio junto. O usuário é o que fica ANTES do @ e o domínio o que fica DEPOIS, sem ele.",
    fixo: "A carga mudou e a saída não. A fórmula olha a C da própria linha?",
    gen: "USUÁRIO = MINÚSCULA(TEXTOANTES(C8;\"@\")) e DOMÍNIO = MINÚSCULA(TEXTODEPOIS(C8;\"@\"))." },
  { hifen: "Só o hífen saiu. Parênteses, espaços e pontos continuam: cada um precisa do seu SUBSTITUIR, um dentro do outro.",
    semEsp: "Ficou espaço no meio do número. Falta um SUBSTITUIR(…;\" \";\"\").",
    semParen: "Ficaram os parênteses do DDD. Faltam SUBSTITUIR(…;\"(\";\"\") e SUBSTITUIR(…;\")\";\"\").",
    semPonto: "Os telefones com ponto (11.98765.4321) não limparam. Falta um SUBSTITUIR(…;\".\";\"\").",
    fixo: "A carga mudou e a saída não. A fórmula olha a C da própria linha?",
    gen: "São 5 sujeiras: ( ) espaço - e ponto. Um SUBSTITUIR para cada, um dentro do outro, sempre trocando por \"\"." },
  { txt: "Os volumes continuam TEXTO (a balança soma zero). VALOR(C8) transforma em número de verdade.",
    semZero: "O código saiu sem os zeros da frente. TEXTO(D8;\"00000\") escreve sempre 5 dígitos.",
    zero4: "O código saiu com 4 dígitos. São cinco zeros no formato: \"00000\".",
    fixo: "A fórmula de VOLUMES olha a C da linha e a de CÓDIGO olha a D da linha?",
    gen: "VOLUMES = VALOR(C8) e CÓDIGO = TEXTO(D8;\"00000\"). Número soma; texto com zeros vai na etiqueta." },
  { semArrumar: "O nome entrou na etiqueta com os espaços sobrando. Falta ARRUMAR antes da MAIÚSCULA.",
    semHifen: "A UF e o número grudaram. Entre eles vai um \"-\".",
    codigo: "Entrou o código inteiro (com o ano). A etiqueta é só UF-NÚMERO: ESQUERDA(C8;2)&\"-\"&DIREITA(C8;5).",
    semEsp: "O número grudou no nome. Entre os dois vai um \" \".",
    fixo: "A etiqueta tem que olhar o código (C) e o nome (D) da própria linha.",
    gen: "=ESQUERDA(C8;2)&\"-\"&DIREITA(C8;5)&\" \"&MAIÚSCULA(ARRUMAR(D8)). Leia em voz alta: UF, hífen, número, espaço, NOME." },
  { caso: "A contagem perdeu as letras MAIÚSCULAS: o SUBSTITUIR diferencia \"A\" de \"a\". Passe o nome por MINÚSCULA antes de tirar a letra.",
    fixo: "A contagem tem que olhar o nome (C) e a letra (D) da própria linha.",
    gen: "=NÚM.CARACT(C8)-NÚM.CARACT(SUBSTITUIR(MINÚSCULA(C8);D8;\"\")): o tamanho menos o tamanho sem a letra." }];

function ficha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r ? r[0] : null, why: r && !r[0] ? r[1] || "" : "" }; }); }
function desejavel(k, id, L) {
  var F = L.f || {}, cs = OUT[k];
  if (id === "copia") return SAI[k].every(function (c) {
    var L2 = cs.filter(function (a) { return a.charAt(0) === c; }), b = L2[0], r0 = cel(b)[0];
    return L2.every(function (a) { return norm(F[a]) === desloca(F[b], cel(a)[0] - r0); }); });
  if (id === "sozinha") return cs.every(function (a) { return refs(F[a]).every(function (x) { return x[1] >= 3 && x[3] <= 4; }); });
  return false;
}
function quem(k) { return FASES[k].quem; }
function usaOk(k, a, f) { return USA[k][a.charAt(0)].every(function (alt) { return alt.some(function (n) { return temFn(f, n); }); }); }
// L = { f, v } (mapas célula → fórmula, valor) lido antes das cargas. X = { pre: L, base, ev, res }
function julga(k, X) {
  var L = X.pre, F = L.f, res = {}, Q = quem(k), a0 = null;
  OUT[k].forEach(function (a) { if (a0 == null && !eF(F[a])) a0 = a; });
  res.formula = a0 == null ? [true] : [false, Q + ": \"" + rotulo(k, a0) + " (" + a0 + ") " + (String(F[a0] == null ? "" : F[a0]) === "" ? "está vazio" : "tem " + fv(L.v[a0]) + " digitado") +
    ". Cada caminhão traz pacotes novos e esse valor fica velho na próxima carga. O Ctrl+E também escreve valores. Quem limpa toda carga é uma FÓRMULA.\""];
  var bad = null;
  OUT[k].forEach(function (a) { if (!bad && !usaOk(k, a, F[a])) bad = a; });
  var dz = "";
  if (bad && X.base) { // a mesa está com a carga de base: a coluna inteira mostra qual armadilha caiu
    var Mb = modelos(k, X.base), cb = OUT[k].map(function (a, j) { return a.charAt(0) === bad.charAt(0) ? j : -1; }).filter(function (j) { return j >= 0; });
    var difere = cb.some(function (j) { return !confere1(L.v[OUT[k][j]], X.base.esp[j]); });
    MODS[k].forEach(function (m) { if (!dz && difere && cb.every(function (j) { return confere1(L.v[OUT[k][j]], Mb[m][j]); })) dz = " " + DICAS[k][m]; });
  }
  res.usa = !bad ? [true] : [false, Q + ": \"" + rotulo(k, bad) + " (" + bad + ") não usa a função da estação." + (dz || " " + USAQ[k]) + "\""];
  FICHA[k].forEach(function (x) { if (!x[2]) res[x[0]] = [desejavel(k, x[0], L)]; });
  if (X.ev) {
    var i0 = -1; X.ev.forEach(function (e, i) { if (i0 < 0 && status(e, X.res[i]) !== "certo") i0 = i; });
    res.noite = i0 < 0 ? [true] : [false, porque(k, F, X.ev[i0], X.res[i0], i0)];
  }
  return ficha(k, res);
}
function porque(k, F, e, r, i) {
  var j = 0;
  if (r && r.v) { for (j = 0; j < e.esp.length; j++) if (!confere1(r.v[j], e.esp[j])) break; }
  if (j >= e.esp.length) j = 0;
  var a = OUT[k][j], v = r && r.v ? r.v[j] : null;
  var got = r && r.v ? fv(v) : "nada (o PALCO não conseguiu ler a mesa" + (r && r.err ? ": " + r.err : "") + ")";
  var f = F && F[a], tag = null, M = modelos(k, e);
  if (f && !CITA(k, a).every(function (c) { return cita(f, c); })) tag = "fixo";
  if (!tag && r && r.v) MODS[k].forEach(function (m) { if (!tag && M[m].every(function (x, q) { return confere1(r.v[q], x); })) tag = m; });
  if (!tag && r && r.v) MODS[k].forEach(function (m) { if (!tag && confere1(v, M[m][j])) tag = m; });
  var dica = DICAS[k][tag] || DICAS[k].gen;
  return quem(k) + ": \"Carga " + (i + 1) + " · " + e.txt + ". " + rotulo(k, a) + " (" + a + ") saiu " + got + " e devia sair " + fv(e.esp[j]) + ". " + dica + "\"";
}
function resumo(J) {
  var cr = J.filter(function (x) { return x.crit && x.ok !== null; }), ds = J.filter(function (x) { return !x.crit; });
  return { crit: cr.every(function (x) { return x.ok; }), des: [ds.filter(function (x) { return x.ok; }).length, ds.length], falha: cr.filter(function (x) { return !x.ok; })[0] || null };
}
// ---------------------------------------------------------------- as fases (mediação)
var FASES = [null,
  { nome: "A LAVAGEM", ic: "🧼", cor: "#1F618D", quem: "Supervisora Neide", regra: "O nome sai sem os espaços que sobram e com a inicial de cada palavra maiúscula.",
    faz: "Em E8, escreva =PRI.MAIÚSCULA(ARRUMAR(C8)) e copie até E13.",
    brief: "Oi! Sou a Neide, supervisora da madrugada no Expresso Andorinha. Os caminhões chegam às 3h com etiquetas preenchidas por todo mundo: espaço sobrando, tudo em maiúsculas, tudo em minúsculas. A primeira estação da esteira lava o nome. E não adianta limpar à mão: daqui a pouco chega outro caminhão.",
    ex: ["Um nome que chegou como \"  jOSÉ   carlos \" em B4.", "=PRI.MAIÚSCULA(ARRUMAR(B4))  →  José Carlos", "Só ARRUMAR deixa \"jOSÉ carlos\". Só PRI.MAIÚSCULA deixa os espaços. A função de fora age por último."],
    trab: "No trabalho: limpar o cadastro de clientes antes de um PROCV, de uma mala direta ou de um relatório." },
  { nome: "O CÓDIGO DE RASTREIO", ic: "🏷️", cor: "#B9770E", quem: "Supervisora Neide", regra: "O código UF-ANO-NÚMERO tem tamanho fixo: a UF são os 2 primeiros, o ano começa no 4º, o número são os 5 últimos.",
    faz: "E8 = ESQUERDA(C8;2), F8 = EXT.TEXTO(C8;4;4) e G8 = DIREITA(C8;5). Copie as três até a linha 13.",
    brief: "Cada pacote traz um código de rastreio como SP-2027-00451. A UF manda o pacote para o caminhão certo: o 📦 cai na baia da UF que a sua esteira leu. O ano e o número vão para o sistema, e o número tem que manter os zeros.",
    ex: ["O código de uma peça PX-1550-A em B4.", "=ESQUERDA(B4;2) → PX   =EXT.TEXTO(B4;4;4) → 1550   =DIREITA(B4;1) → A", "Conte o hífen: ele é o 3º caractere. EXT.TEXTO(B4;3;4) pegaria \"-155\"."],
    trab: "No trabalho: separar a filial do código do produto, o ano do número do contrato, o DDD do telefone." },
  { nome: "O PRIMEIRO NOME", ic: "✂️", cor: "#117A65", quem: "Motorista Jaílson", regra: "O corte é no primeiro ESPAÇO, que muda de lugar a cada nome: o PALCO manda nomes de 2, 3 e 4 palavras.",
    faz: "E8 = ESQUERDA(C8;LOCALIZAR(\" \";C8)-1) e F8 = DIREITA(C8;NÚM.CARACT(C8)-LOCALIZAR(\" \";C8)). Copie até a linha 13.",
    brief: "Sou o Jaílson, motorista da rota da manhã. Eu chamo o cliente pelo primeiro nome no portão, e o sistema guarda o resto separado. Ana tem 3 letras, Gabriela tem 8: tamanho fixo não serve.",
    ex: ["O primeiro nome de \"Paulo Roberto Dias\" em B4.", "=ESQUERDA(B4;LOCALIZAR(\" \";B4)-1)  →  Paulo   (ou =TEXTOANTES(B4;\" \"))", "Sem o −1 sai \"Paulo \", com o espaço. O resto, \"Roberto Dias\", é tudo depois do PRIMEIRO espaço."],
    trab: "No trabalho: separar nome e sobrenome, tirar a cidade do endereço, pegar o produto antes da vírgula." },
  { nome: "O E-MAIL", ic: "✉️", cor: "#6C3483", quem: "Analista Íris", regra: "O usuário é o que vem antes do @, o domínio o que vem depois, e tudo em minúsculas.",
    faz: "E8 = MINÚSCULA(TEXTOANTES(C8;\"@\")) e F8 = MINÚSCULA(TEXTODEPOIS(C8;\"@\")). Copie até a linha 13.",
    brief: "Sou a Íris, do sistema. O aviso de entrega vai por e-mail, e o cadastro chegou com Ana.Souza@GMAIL.COM e coisas assim. O sistema guarda usuário e domínio separados, sempre em minúsculas. Cuidado: tem usuário com ponto no meio.",
    ex: ["O e-mail Joao.Lima@Senai.BR em B4.", "=MINÚSCULA(TEXTOANTES(B4;\"@\"))  →  joao.lima", "Cortar no ponto daria \"joao\". O separador certo é o @, que só aparece uma vez."],
    trab: "No trabalho: separar o domínio para ver de que empresa veio o contato, padronizar cadastro." },
  { nome: "O TELEFONE", ic: "☎️", cor: "#922B21", quem: "Analista Íris", regra: "O telefone sai só com dígitos: sem parênteses, sem espaço, sem hífen e sem ponto.",
    faz: "E8 = um SUBSTITUIR para cada sujeira, um dentro do outro: SUBSTITUIR(SUBSTITUIR(…(C8;\"-\";\"\")…);\".\";\"\"). Copie até E13.",
    brief: "O aviso por SMS só aceita dígitos. Cada pessoa escreve o telefone de um jeito: (11) 98765-4321, 11 98765 4321, 11.98765.4321… A esteira tem que aguentar todos, inclusive os que ainda não chegaram.",
    ex: ["O CPF 123.456.789-00 em B4 só com dígitos.", "=SUBSTITUIR(SUBSTITUIR(B4;\".\";\"\");\"-\";\"\")  →  12345678900", "O SUBSTITUIR de dentro tira os pontos e o de fora tira o hífen. Monte de dentro para fora."],
    trab: "No trabalho: padronizar telefone, CPF, CEP e CNPJ antes de importar para outro sistema." },
  { nome: "A BALANÇA", ic: "⚖️", cor: "#7D6608", quem: "Conferente Dirceu", regra: "Volume é NÚMERO (para a balança somar) e o código do pacote é TEXTO com 5 dígitos.",
    faz: "E8 = VALOR(C8) e F8 = TEXTO(D8;\"00000\"). Copie até a linha 13. A balança soma E8:E13 sozinha.",
    brief: "Sou o Dirceu, conferente. O manifesto do caminhão diz quantos volumes vêm, e a balança soma a coluna de volumes. Só que os volumes chegaram como TEXTO (\" 0042 \"), e texto não soma. E o código do pacote tem que ter sempre 5 dígitos.",
    ex: ["Um número que chegou como texto \"0305\" em B4, e o pedido 42 em C4.", "=VALOR(B4) → 305   =TEXTO(C4;\"00000\") → 00042", "ARRUMAR deixa \"0305\": continua texto. O número de verdade fica alinhado à direita."],
    trab: "No trabalho: arrumar números importados como texto, gerar código com zeros (matrícula, nota fiscal)." },
  { nome: "A ETIQUETA", ic: "🏷️", cor: "#1B4F72", quem: "Supervisora Neide", regra: "A etiqueta é UF-NÚMERO, um espaço e o nome limpo em MAIÚSCULAS. Exemplo: SP-00451 ANA PAULA SOUZA.",
    faz: "E8 = ESQUERDA(C8;2)&\"-\"&DIREITA(C8;5)&\" \"&MAIÚSCULA(ARRUMAR(D8)). Copie até E13.",
    brief: "Fim da esteira: a etiqueta que vai colada no pacote. Ela junta o que você já sabe fazer: um pedaço do código, um hífen, outro pedaço, um espaço e o nome limpo em maiúsculas. Uma letra fora do lugar e o pacote volta.",
    ex: ["Juntar a UF de B4 e o nome de C4 com uma barra.", "=ESQUERDA(B4;2)&\"/\"&MAIÚSCULA(ARRUMAR(C4))  →  MG/JOÃO LIMA", "O & cola tudo do jeito que está: o separador entra entre aspas. CONCAT e UNIRTEXTO também colam."],
    trab: "No trabalho: montar etiqueta, assunto de e-mail, nome de arquivo, código de produto composto." },
  { nome: "QUANTAS VEZES", ic: "🔍", cor: "#B7950B", quem: "Supervisora Neide", regra: "Quantas vezes a letra de D aparece no nome, maiúscula ou minúscula.",
    faz: "Na aba TRIAGEM 8 SEGREDO: E8 = NÚM.CARACT(C8)-NÚM.CARACT(SUBSTITUIR(MINÚSCULA(C8);D8;\"\")), copiada até E13.",
    brief: "Segredo da madrugada: o lacre de segurança de cada pacote é o número de vezes que uma letra aparece no nome do destinatário. Não existe função CONTA.LETRA. Mas existe um truque: tire a letra e veja quanto o texto encolheu.",
    ex: ["Quantos \"o\" há em \"Otávio Souza\" (B4)?", "=NÚM.CARACT(B4)-NÚM.CARACT(SUBSTITUIR(MINÚSCULA(B4);\"o\";\"\"))  →  3", "Sem a MINÚSCULA o SUBSTITUIR não tira o \"O\" maiúsculo e a conta dá 2."],
    trab: "No trabalho: contar palavras de um texto (espaços + 1), quantas vezes um código aparece numa lista." }];
var VALOR = [0, 40, 45, 50, 55, 55, 60, 75], PISTA = 10, BONUS = 40, DURACAO = 60 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Neide: \"Escreva =NÚM.CARACT(E8) ao lado: o nome limpo tem o mesmo tamanho que você espera? E a primeira letra de cada palavra está grande?\"",
  "Neide: \"Escreva o código e numere: S é 1, P é 2, o hífen é 3. Em que posição começa o ano?\"",
  "Jaílson: \"Ponha um X depois do primeiro nome que a sua fórmula dá: =E8&\"X\". O X encostou na última letra?\"",
  "Íris: \"No e-mail ana.souza@gmail.com, o que vem antes do @? E antes do primeiro ponto?\"",
  "Íris: \"Olhe os telefones da carga: quantos tipos de sujeira diferentes você vê? A sua fórmula tem um SUBSTITUIR para cada um?\"",
  "Dirceu: \"Clique num volume: ele está alinhado à esquerda ou à direita? A balança soma o quê?\"",
  "Neide: \"Leia a sua etiqueta em voz alta, caractere por caractere, e compare com SP-00451 ANA PAULA SOUZA. Onde está o hífen? E o espaço?\"",
  "Neide: \"Em \"Ana Souza\", quantos a? E o SUBSTITUIR(…;\"a\";\"\") tira o A maiúsculo?\""];

if (PALCO.teste) PALCO.teste.triagem = { mundo: mundo, cargas: cargas, umaCarga: umaCarga, gera: gera, calc: calc, esperado: esperado, modelos: modelos, julga: julga, resumo: resumo,
  status: status, placar: placar, faixa: faixa, balanca: balanca, entradas: entradas, desloca: desloca, desejavel: desejavel, Sorte: Sorte, FICHA: FICHA, FASES: FASES, ABAS: ABAS, OUT: OUT, SAI: SAI,
  MODS: MODS, DICAS: DICAS, VALOR: VALOR, TOTAL: TOTAL, cita: cita, temFn: temFn, usaOk: usaOk,
  txt: { arrumar: arrumar, pri: pri, mai: mai, minu: minu, esq: esq, dir: dir, ext: ext, loc: loc, antes: antes, depois: depois, subst: subst, zeros: zeros, conta: conta, soDig: soDig } };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return; var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
  o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function buzina() { tom(330, 0.25, 0.04, "square"); tom(330, 0.35, 0.04, "square", 0.32); }
function bipe() { tom(1320, 0.07, 0.03, "square"); tom(1760, 0.07, 0.025, "square", 0.08); }
function esteira() { tom(90, 0.4, 0.05, "sawtooth", 0, 70); }
function erra() { tom(330, 0.25, 0.04, "sawtooth"); tom(247, 0.3, 0.04, "sawtooth", 0.22); }
function sino() { [784, 988, 1175, 1568].forEach(function (f, i) { tom(f, 0.3, 0.05, "triangle", i * 0.1); }); }
var CSS = ".tr-galpao{position:relative;background:repeating-linear-gradient(90deg,#17202A 0 18px,#1C2833 18px 36px);border:3px solid #E67E22;border-radius:12px;padding:8px 6px 10px;margin:6px 0;overflow:hidden}" +
  ".tr-ests{display:flex;justify-content:space-between}.tr-est{width:11.5%;text-align:center;border-radius:8px;padding:3px 0;background:#212F3D;border:2px solid #566573;font-size:16px;line-height:1.1;color:#fff;transition:all .4s}" +
  ".tr-est small{display:block;font-size:9px;color:#D5D8DC;font-weight:700}.tr-est.ok{background:#1F618D;border-color:#5DADE2}.tr-est.pul{opacity:.45}.tr-est.atual{border-color:#E67E22;box-shadow:0 0 0 2px #E67E22}" +
  ".tr-rota{display:grid;gap:3px;margin-top:8px}.tr-pt{height:30px;border-radius:6px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:17px;color:#fff;transition:all .35s}" +
  ".tr-pt.vem{animation:trAnda .6s linear infinite}.tr-pt.certo{background:rgba(93,173,226,.4)}.tr-pt.erro{background:rgba(160,160,160,.4);animation:trTreme .35s 3}.tr-pt.errado{background:rgba(203,67,53,.45);animation:trTreme .35s 3}" +
  "@keyframes trAnda{0%{transform:translateX(-4px)}50%{transform:translateX(4px)}100%{transform:translateX(-4px)}}@keyframes trTreme{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}" +
  ".tr-plac{display:flex;gap:6px;justify-content:center;font-size:12px;margin-top:6px;color:#fff;font-weight:700}.tr-plac span{background:rgba(0,0,0,.35);border-radius:6px;padding:2px 6px}" +
  ".tr-ficha{background:#FDFEFE;color:#1B2631;border:1px solid #AAB7B8;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:12px}.tr-ficha b.tt{display:block;font-size:11px;letter-spacing:.5px;color:#34495E;margin-bottom:3px}" +
  ".tr-ficha div{display:flex;gap:6px;align-items:flex-start;padding:2px 0;border-top:1px solid #EAECEE}.tr-ficha i{font-style:normal;width:16px}.tr-ficha span{flex:1}.tr-ficha em{font-style:normal;font-size:9px;font-weight:800;padding:1px 4px;border-radius:3px;background:#FADBD8;color:#922B21}.tr-ficha em.d{background:#EBF5FB;color:#1F618D}" +
  ".tr-balao{background:#EBF5FB;color:#1B2631;border-left:5px solid #1F618D;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;white-space:pre-wrap}.tr-balao.pr{background:#FDEDEC;border-color:#922B21}.tr-balao.ok{background:#EAFAF1;border-color:#1E8449}.tr-balao.ar{background:#1C2833;color:#F5CBA7;border-color:#E67E22}" +
  ".tr-pauta{background:#F4F6F7;border-left:5px solid #E67E22;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;color:#1B2631}.tr-pauta b{display:block;font-size:11px;color:#E67E22;letter-spacing:.5px}.tr-pauta small{display:block;color:#566573;margin-top:3px}" +
  ".tr-ex{background:#1C2833;color:#AED6F1;font-family:Consolas,monospace;font-size:12px;border-radius:8px;padding:8px;white-space:pre-wrap;margin:4px 0}" +
  ".tr-ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px}.tr-ctl button{padding:6px 8px;font-size:12px}.tr-ctl button.roda{background:#E67E22;color:#fff;font-weight:800}.tr-ctl button[disabled]{opacity:.45}" +
  ".tr-log{font-size:12px;color:#1B2631;background:#FDFEFE;border:1px dashed #5D6D7E;border-radius:8px;padding:6px 8px;margin-top:6px;white-space:pre-wrap;max-height:120px;overflow:auto}";
function injetaCSS() { if (!document.getElementById("tria18css")) { var s = document.createElement("style"); s.id = "tria18css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ICONE = { certo: "✅", erro: "⚠️", errado: "🧺" };

return function triagem(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_tria18_" + U;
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

  // ============================================================ EXCEL: montar a mesa de cada fase
  function moldura(ws, a) { var g = ws.getRange(a); g.format.fill.color = "#FFF8E6"; ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal"].forEach(function (b) { try { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; } catch (e) {} }); }
  function cabec(ws, a, cor) { var g = ws.getRange(a); g.format.fill.color = cor || "#1B2631"; g.format.font.color = "#FFFFFF"; g.format.font.bold = true; g.format.horizontalAlignment = "Center"; }
  async function existe(k) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); return !w.isNullObject; }); }
  function topoAba(ws, k, linha2) {
    var Fz = FASES[k]; function g(a) { return ws.getRange(a); }
    ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
    g("A1:S1").format.fill.color = "#1C2833"; g("B1").values = [["📦 EXPRESSO ANDORINHA · A TRIAGEM DA MADRUGADA · " + (k === 8 ? "SEGREDO" : "ESTAÇÃO " + k) + " · " + Fz.ic + " " + Fz.nome]];
    g("B1").format.font.size = 15; g("B1").format.font.bold = true; g("B1").format.font.color = "#F5B041"; g("1:1").format.rowHeight = 26;
    g("B2").values = [["👤 " + U + " · " + linha2]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#566573";
    g("B3").values = [["Regra: " + Fz.regra]]; g("B3").format.font.italic = true;
    g("B4").values = [["🔧 " + Fz.faz]]; g("B4").format.font.bold = true; g("B4").format.font.color = "#B5651D";
  }
  function desenha(ws, k, e, vals, mostra) {
    ws.getRange(FAIXA).values = faixa(k, e, vals, mostra);
    if (k === 6) ws.getRange("I5").values = [[balanca(k, e, mostra ? vals : null)]];
  }
  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), e0 = D.f[k], cab = CAB[k];
      function g(a) { return ws.getRange(a); }
      topoAba(ws, k, "operador(a) da esteira. Escreva as fórmulas na moldura dourada e aperte 📦 PASSAR A CARGA no PALCO.");
      g("B5").values = [["As células azuis são do PALCO: ele troca a carga a cada caminhão. À direita, a esteira: o que saiu, o que devia sair e a baia do caminhão (📦 limpo na UF certa, 🧺 rejeito)."]];
      g("B5").format.font.color = "#7F7F7F"; g("B5").format.font.size = 9;
      g("A:A").format.columnWidth = 10; g("B:B").format.columnWidth = 56; g("C:C").format.columnWidth = 165; g("D:D").format.columnWidth = cab[2] ? 120 : 14; g("E:G").format.columnWidth = 120;
      g("H:H").format.columnWidth = 10; g("I:I").format.columnWidth = 30; g("J:K").format.columnWidth = 230; g("L:L").format.columnWidth = 8; g("M:R").format.columnWidth = 32; g("S:S").format.columnWidth = 64;
      g("7:13").format.rowHeight = 20;
      g("B7:G7").values = [cab]; cab.forEach(function (h, j) { if (h) cabec(ws, "BCDEFG".charAt(j) + "7", "#1C2833"); });
      g("B8:B13").values = colv(serie(N, function (i) { return "📦 " + (i + 1); })); g("B8:B13").format.font.bold = true;
      entradas(k, e0).forEach(function (x) { var r = g(x[0]); r.values = x[1]; r.format.fill.color = "#EAF2F8"; });
      SAI[k].forEach(function (c0) { var a = c0 + "8:" + c0 + "13"; moldura(ws, a); g(a).format.font.bold = true; });
      g("I4").values = [["📦 A ESTEIRA (o PALCO redesenha a cada carga)"]]; g("I4").format.font.bold = true; g("I4").format.font.color = "#E67E22";
      g("I5").format.font.bold = true; g("I5").format.font.color = "#7D6608";
      g("I7:S7").values = [["OK?", "SAIU DA ESTEIRA", "DEVIA SAIR", ""].concat(BAIAS).concat(["🧺"])];
      cabec(ws, "I7:K7", "#E67E22"); cabec(ws, "M7:S7", "#566573");
      g("I8:I13").format.horizontalAlignment = "Center"; g("I8:I13").format.font.bold = true; g("M8:S13").format.horizontalAlignment = "Center";
      g("J8:K13").format.font.size = 9; g("J8:J13").format.font.color = "#1F618D"; g("K8:K13").format.font.color = "#922B21";
      try {
        var c1 = g("I8:I13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c1.custom.rule.formula = '=I8="✓"'; c1.custom.format.fill.color = "#D5F5E3";
        var c2 = g("I8:I13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c2.custom.rule.formula = '=I8="✗"'; c2.custom.format.fill.color = "#FADBD8";
        var c3 = g("M8:R13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c3.custom.rule.formula = '=M8<>""'; c3.custom.format.fill.color = "#D6EAF8";
        var c4 = g("S8:S13").conditionalFormats.add(Excel.ConditionalFormatType.custom); c4.custom.rule.formula = '=S8<>""'; c4.custom.format.fill.color = "#F5CBA7";
      } catch (er) {}
      desenha(ws, k, e0, null, false);
      g(OUT[k][0]).select();
      await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function garante(k) { if (!st.abas[k] || !(await existe(k))) await monta(k); }
  async function irPara(k, a) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange(a || OUT[k][0]).select(); } await ctx.sync(); }).catch(function () {}); }

  // ============================================================ EXCEL: ler a mesa e passar as cargas
  function mapa6(r, campo) { var o = {}; r[campo].forEach(function (l, i) { l.forEach(function (x, j) { o["CDEFG".charAt(j) + (8 + i)] = campo === "values" ? x : String(x); }); }); return o; }
  async function le(k) {
    return Excel.run(async function (ctx) {
      var r = ctx.workbook.worksheets.getItem(ABAS[k]).getRange("C8:G13"); r.load("values,formulas"); await ctx.sync();
      return { f: mapa6(r, "formulas"), v: mapa6(r, "values") };
    });
  }
  async function executa(k, e) {
    var res = { ok: false };
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABAS[k]);
        entradas(k, e).forEach(function (x) { ws.getRange(x[0]).values = x[1]; });
        await ctx.sync();
        var r = ws.getRange("C8:G13"); r.load("values"); await ctx.sync();
        var V = mapa6(r, "values"); res.v = OUT[k].map(function (a) { return V[a]; }); res.ok = true;
        desenha(ws, k, e, V, true); await ctx.sync();
      });
    } catch (er) { res.err = String(er.message || er); }
    return res;
  }

  // ============================================================ painel: o galpão e a ficha
  function galpaoHTML(k, n) {
    return '<div class="tr-galpao" id="galpao"><div class="tr-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="tr-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (n ? '<div class="tr-rota" id="rota" style="grid-template-columns:repeat(' + n + ',1fr)">' + serie(n, function (i) { return '<div class="tr-pt" id="pt' + i + '">·</div>'; }).join("") + '</div><div class="tr-plac" id="plac"></div>' : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DA ESTEIRA") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }

  // ============================================================ MAPA
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("A TRIAGEM <span>DA MADRUGADA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">📦 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + galpaoHTML(0) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Expresso Andorinha · você opera a esteira de triagem</div><div class="tr-balao" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada estação tem a sua aba (TRIAGEM 1 a TRIAGEM 7). A mesa dos pacotes fica em B7:G13, as suas fórmulas na moldura dourada e a esteira à direita.</li>" +
        "<li>Você escreve as fórmulas e aperta 📦 PASSAR A CARGA. Primeiro a equipe confere se são fórmulas e se usam a função da estação.</li>" +
        "<li>O PALCO não confere resposta: ele DESPEJA CARGAS NOVAS. Em 12 caminhões troca nomes, códigos, e-mails e telefones, lê as suas fórmulas e passa cada pacote na esteira. ✅ limpo · ⚠️ a fórmula deu erro · 🧺 saiu sujo (letra por letra: maiúscula e espaço contam).</li>" +
        "<li>Errou: a equipe diz em que carga, em que pacote, o que saiu e o que devia sair, e faz uma pergunta (−5% da estação). Pista −10.</li><li>7 estações + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. Estação fechada depois de 60 min vale metade.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>ESTAÇÃO ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · tentativas " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · QUANTAS VEZES</b><small>vale ' + BONUS + " pts · depois da estação 7 · contar uma letra no nome</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "Supervisora Neide: \"São três da manhã no Expresso Andorinha e os caminhões já estão na doca. As etiquetas vêm escritas de todo jeito: espaço sobrando, tudo em maiúsculas, telefone com parênteses, número que é texto. Monte a esteira com fórmulas, estação por estação. Eu despejo as cargas e vejo se os pacotes saem limpos para o caminhão certo.\"", i = 0;
      (function escreveTx() { if (!vivo(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "ESTAÇÃO " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="tr-balao">' + esc(FASES[k].quem) + ': "' + (x.venceu ? "Essa estação já aguentou as cargas da madrugada. A ficha ficou assim:" : "Essa estação foi pulada.") + '"</div>' +
      (x.ficha ? '<div class="tr-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }

  // ============================================================ BRIEFING (regra em 1 frase + exemplo resolvido + ficha)
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "ESTAÇÃO " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="tr-balao">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra planilha, mesma ideia)</div><div class="tr-ex">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="tr-ficha">' + fichaHTML(k, null, "A FICHA DESTA ESTAÇÃO") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">📦 IR PARA A ESTEIRA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); sala(k); };
  }

  // ============================================================ A ESTEIRA: escrever as fórmulas e 📦 PASSAR A CARGA
  async function sala(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "ESTAÇÃO " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Ligando a esteira…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    await irPara(k);
    if (!vivo(minha)) return;
    var nN = seg ? 8 : 12, botao = "📦 PASSAR A CARGA";
    R.innerHTML = PALCO.topo(nome) +
      '<div class="topo"><div class="sub" style="margin:0">📦 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + galpaoHTML(k, nN) +
      '<div class="tr-pauta"><b>' + (seg ? "SEGREDO" : "ESTAÇÃO " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "<small>🔧 " + esc(Fz.faz) + "</small></div>" +
      '<div class="tr-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="tr-balao" id="bal">Escreva as fórmulas na aba ' + esc(ABAS[k]) + " e aperte " + botao + ".</div>" +
      '<div class="tr-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>' +
      '<div class="tr-log" id="log" style="display:none"></div>';
    PALCO.ligaSair();
    var ocupado = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "tr-balao " + (q || ""); b.textContent = t; } }
    function log(t) { var dv = document.getElementById("log"); if (!dv) return; dv.style.display = "block"; dv.textContent = t + "\n" + dv.textContent; }
    function mostraFicha(J) { var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); }
    function ponto(i, cls, ic) { var n = document.getElementById("pt" + i); if (n) { n.className = "tr-pt " + (cls || ""); n.textContent = ic; } }
    function plac(p) { var el = document.getElementById("plac"); if (el) el.innerHTML = "<span>✅ " + p.certo + "</span><span>⚠️ " + p.erro + "</span><span>🧺 " + p.errado + "</span>"; }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = mapa;
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; }
      if (ocupado) return; x.pulou = true; salva(); fala("A Neide desligou essa estação por hoje (vale 0). Vamos à próxima.", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = roda;
    async function roda() {
      if (ocupado || x.venceu) return; ocupado = true; var b = document.getElementById("bR"); if (b) b.disabled = true;
      try { await roda2(); } catch (e) { fala("A esteira travou: " + e.message + ". Tente de novo.", "pr"); }
      ocupado = false; b = document.getElementById("bR"); if (b && !x.venceu) b.disabled = false;
    }
    function para(J, naCarga) {
      var S = resumo(J); x.falhas = (x.falhas || 0) + (seg ? 0 : 1); x.ficha = J; salva(); erra();
      fala((naCarga ? "🧺 A esteira não aguentou as cargas novas.\n" : "🔎 A equipe não ligou a esteira.\n") + S.falha.why, "pr");
      log((naCarga ? "🧺 nas cargas · " : "🔎 conferência · ") + "✗ " + S.falha.t);
    }
    function vence(J, txt) {
      var S = resumo(J); x.venceu = true; x.meia = resta() < 0; x.des = S.des; x.ficha = J;
      if (seg) st.bonus = BONUS;
      salva(); sino(); mostraFicha(J);
      fala(seg ? "⭐ SEGREDO DA MADRUGADA: o Excel não tem CONTA.LETRA, mas o tamanho do texto menos o tamanho dele sem a letra é a contagem. Com MINÚSCULA antes, o \"A\" e o \"a\" contam juntos. O mesmo truque conta palavras: espaços + 1. +" + BONUS + " pts"
        : "🏆 Estação " + k + " ligada: " + txt + " Desejáveis " + S.des[0] + "/" + S.des[1] + ". (+" + ptsF(k) + " pts" + (x.meia ? ", metade: passou dos 60 min" : "") + ")", "ok");
      log("✅ " + (seg ? "segredo" : "estação " + k) + " concluída");
      var b = document.getElementById("bR"); if (b) { b.disabled = false; b.textContent = k < 7 ? "▶ ESTAÇÃO " + (k + 1) : k === 7 ? "⭐ SEGREDO" : "◄ MAPA"; b.onclick = function () { if (k < 8) briefing(k + 1); else mapa(); }; }
    }
    async function roda2() {
      fala("🔎 " + Fz.quem + " confere as fórmulas…", ""); await dorme(600);
      await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABAS[k]); entradas(k, D.f[k]).forEach(function (y) { ws.getRange(y[0]).values = y[1]; }); desenha(ws, k, D.f[k], null, false); await ctx.sync(); });
      var L0 = await le(k), J0 = julga(k, { pre: L0, base: D.f[k] }); if (!vivo(minha)) return; mostraFicha(J0);
      if (!resumo(J0).crit) return para(J0, false);
      var EV = cargas(k, Sorte("TRIAGEM|" + U + "|" + k + "|" + (st.voltas++))), res = [], p = { certo: 0, erro: 0, errado: 0 };
      salva(); buzina(); fala("🚚 Caminhões na doca. " + Fz.quem + ": \"Vou passar " + EV.length + " cargas. A esteira tem que limpar todas.\"", "ar"); await dorme(1300);
      for (var i = 0; i < EV.length; i++) {
        if (!vivo(minha)) return;
        var e = EV[i]; ponto(i, "vem", "🚚"); esteira();
        res[i] = await executa(k, e); await dorme(380);
        var s = status(e, res[i]); p[s]++; ponto(i, s, ICONE[s]); plac(p); (s === "certo" ? bipe : erra)();
        if (s !== "certo") log("✗ carga " + (i + 1) + ": " + e.txt);
      }
      if (!vivo(minha)) return;
      var J = julga(k, { pre: L0, base: D.f[k], ev: EV, res: res }); mostraFicha(J);
      if (!resumo(J).crit) return para(J, true);
      vence(J, "✅ " + p.certo + " de " + EV.length + " cargas limpas.");
    }
    rel();
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM DA <span>MADRUGADA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "📦") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>ESTAÇÕES</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "! Insígnia: Mestre(a) da Triagem." : "Faltaram " + (150 - p) + " pontos para o bronze.") + " Na reflexão: em que carga um pacote caiu no rejeito, e o que na fórmula explicava isso?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var fs = {}; for (var k = 1; k <= 7; k++) { var x = st.fase[k]; if (x) fs[k] = { venceu: x.venceu, pulou: x.pulou, dica: x.dica, falhas: x.falhas, meia: x.meia, des: x.des, pts: ptsF(k) }; }
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "triagem", modo: "link", pontos: p, fases: fs, bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado!" : "Guardado para enviar depois.";
  }

  mapa();
};
