// PALCO EXCEL · Encontro 04 · DESAFIO O BAILE DE MÁSCARAS (formato de competição, ao vivo)
// Arquétipo: DETETIVE / PERÍCIA. Palácio Quintela, Carnaval de 2026: a cada baile some uma joia.
// O Livro do Baile guarda tudo em números crus, e cada número usa uma MÁSCARA (formato) que engana.
// Em cada dossiê, 4 mascarados juram um álibi e exatamente UM mente. As LENTES do aluno são os formatos:
// casas decimais, data, dddd, hh:mm, [h]:mm... A resposta é QUEM mentiu + a PROVA (o fato que a lente mostra).
// 7 noites (uma regra nova por noite) × 10 dossiês + exemplo resolvido + bônus. Sorteio por aluno.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente (um baile por aluno)
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var rnd = Math.random;
function ent(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function um(v) { return v[Math.floor(rnd() * v.length)]; }
function chance(p) { return rnd() < p; }
function emb(v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; }
function centavos() { var c; do { c = ent(1, 99); } while (c === 50); return c; }
function r2(x) { return Math.round(x * 100) / 100; }

// ---------------------------------------------------------------- calendário (número de série do Excel, sistema 1900)
var ZERO = Date.UTC(1899, 11, 30), DIA = 86400000;
function ser(a, m, d) { return Math.round((Date.UTC(a, m - 1, d) - ZERO) / DIA); }
function dia(s) { return Math.floor(s + 1e-7); }
function cal(s) { var d = new Date(ZERO + dia(s) * DIA); return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay() }; }
function minDia(s) { return Math.round((s - dia(s)) * 1440); }
var SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
function p2(n) { return (n < 10 ? "0" : "") + n; }
function numa(w) { return (w === 0 || w === 6 ? "num " : "numa ") + SEMANA[w]; }
function txData(s) { var c = cal(s); return p2(c.d) + "/" + p2(c.m) + "/" + c.a; }
function txHM(mi) { mi = ((mi % 1440) + 1440) % 1440; return p2(Math.floor(mi / 60)) + ":" + p2(mi % 60); }
function txDur(mi) { return Math.floor(mi / 60) + ":" + p2(mi % 60); }
function txHh(mi) { var h = Math.floor(mi / 60), m = mi % 60; return p2(h) + "h" + (m ? p2(m) : ""); }      // 21h35 · 00h40 · 22h
function txDurH(mi) { var h = Math.floor(mi / 60), m = mi % 60; return h + "h" + (m ? p2(m) : ""); }   // 6h30 · 30h30
function txR(v) { return "R$ " + v.toFixed(2).replace(".", ","); }
function txGeral(x) { var s = String(Math.round(x * 1e10) / 1e10); if (s.length > 11) s = String(Number(x.toPrecision(10))).slice(0, 11); return s.replace(".", ","); }
function txTexto(x) { return Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(10).replace(/0+$/, "").replace(".", ","); }
var TEMPORADA = ser(2026, 1, 2); // 02/01/2026 a 28/03/2026
function noiteQualquer() { return TEMPORADA + ent(0, 85); }

// ---------------------------------------------------------------- as máscaras (formatos que já vêm no livro) e o que o olho LÊ nelas
var MK = { REAIS: '"R$" #,##0', GERAL: "General", DMA: "dd/mm/yyyy", MDA: "mm/dd/yyyy", HM: "hh:mm", TEXTO: "@" };
// o que a célula mostra com a máscara de origem
function mostra(s, col) {
  var x = s.r[col], m = s.m[col];
  if (s.t[col]) return txTexto(x);
  if (m === MK.REAIS) return "R$ " + Math.round(x);
  if (m === MK.DMA) return txData(x);
  if (m === MK.MDA) { var c = cal(x); return p2(c.m) + "/" + p2(c.d) + "/" + c.a; }
  if (m === MK.HM) return txHM(minDia(x));
  return txGeral(x);
}
// leitura ao pé da letra (sem lente): { n } número, { d, m } data lida como dd/mm, { hm } relógio, null = não dá para saber
function le(s, col) {
  var x = s.r[col], m = s.m[col];
  if (s.t[col]) return col === "CONTA" ? { n: x } : null;
  if (m === MK.REAIS) return { n: Math.round(x) };
  if (m === MK.DMA) { var c = cal(x); return { d: c.d, m: c.m }; }
  if (m === MK.MDA) { var k = cal(x); return k.d <= 12 ? { d: k.m, m: k.d } : null; } // 02/14 não existe: o olho desconfia
  if (m === MK.HM) return { hm: minDia(x) };
  return null;
}

// ---------------------------------------------------------------- os ÁLIBIS (cada espécie: gera verdadeiro/falso, avalia, lê ao pé da letra, a prova)
// s.r = registros { CONTA, CONVITE, CHEGADA, PERM } · s.m = máscaras · s.t = forjado como texto · s.al = álibi
function chegadaAntesMeiaNoite(s, mi) { s.r.CHEGADA = s.noite + mi / 1440; }
function cheg(s) { return minDia(s.r.CHEGADA); }
function noiteDe(s) { var mi = cheg(s); return dia(s.r.CHEGADA) - (mi < 600 ? 1 : 0); }
var K = {
  EXATO: { cols: ["CONTA"],
    gera: function (s, v) { var X = ent(18, 380); s.r.CONTA = v ? X : r2(X + (chance(0.5) ? 1 : -1) * ent(5, 45) / 100); s.al = { X: X, txt: "Paguei exatamente R$ " + X + ",00 no bar." }; },
    ve: function (s) { return Math.abs(s.r.CONTA - s.al.X) < 0.001; },
    parece: function (s) { var o = le(s, "CONTA"); return !o ? "?" : Math.abs(o.n - s.al.X) < 0.001 ? "V" : "F"; },
    fato: function (s) { return { t: "R$", v: s.r.CONTA }; } },
  MENOS: { cols: ["CONTA"], isca: true,
    gera: function (s, v, isca) { var X = ent(25, 380), d;
      if (v) d = isca ? -ent(5, 45) / 100 : -(ent(3, 15) + centavos() / 100);
      else d = chance(0.5) ? ent(0, 45) / 100 : ent(2, 30) + centavos() / 100;
      s.r.CONTA = r2(X + d); s.al = { X: X, txt: "Minha conta no bar ficou abaixo de R$ " + X + "." }; },
    ve: function (s) { return s.r.CONTA < s.al.X; },
    parece: function (s) { var o = le(s, "CONTA"); return !o ? "?" : o.n < s.al.X ? "V" : "F"; },
    fato: function (s) { return { t: "R$", v: s.r.CONTA }; } },
  MAIS: { cols: ["CONTA"], isca: true,
    gera: function (s, v, isca) { var X = ent(20, 360), d;
      if (v) d = isca ? ent(5, 45) / 100 : ent(3, 15) + centavos() / 100;
      else d = chance(0.5) ? -ent(0, 45) / 100 : -(ent(2, 15) + centavos() / 100);
      s.r.CONTA = r2(X + d); s.al = { X: X, txt: "Gastei mais de R$ " + X + " no bar." }; },
    ve: function (s) { return s.r.CONTA > s.al.X; },
    parece: function (s) { var o = le(s, "CONTA"); return !o ? "?" : o.n > s.al.X ? "V" : "F"; },
    fato: function (s) { return { t: "R$", v: s.r.CONTA }; } },
  CDATA: { cols: ["CONVITE"], isca: true,
    gera: function (s, v, isca) {
      if (isca) { do { s.r.CONVITE = noiteQualquer(); } while (cal(s.r.CONVITE).d > 12 || cal(s.r.CONVITE).d === cal(s.r.CONVITE).m); s.m.CONVITE = MK.MDA; }
      var C = cal(s.r.CONVITE), cd = C.d, cm = C.m;
      if (!v) {
        if (C.d <= 12 && C.d !== C.m && chance(0.65)) { cd = C.m; cm = C.d; if (chance(0.7)) s.m.CONVITE = MK.MDA; } // a data com dia e mês trocados
        else { var C2 = cal(s.r.CONVITE + (chance(0.5) ? 1 : -1) * ent(1, 9)); cd = C2.d; cm = C2.m; }
      }
      s.al = { d: cd, m: cm, txt: "Recebi meu convite em " + p2(cd) + "/" + p2(cm) + "." }; },
    ve: function (s) { var C = cal(s.r.CONVITE); return C.d === s.al.d && C.m === s.al.m; },
    parece: function (s) { var o = le(s, "CONVITE"); return !o || o.d == null ? "?" : o.d === s.al.d && o.m === s.al.m ? "V" : "F"; },
    fato: function (s) { return { t: "data", s: s.r.CONVITE }; } },
  CMES: { cols: ["CONVITE"], isca: true,
    gera: function (s, v, isca) {
      if (isca) { do { s.r.CONVITE = noiteQualquer(); } while (cal(s.r.CONVITE).d > 3 || cal(s.r.CONVITE).d === cal(s.r.CONVITE).m); s.m.CONVITE = MK.MDA; }
      var C = cal(s.r.CONVITE), mm = C.m;
      if (!v) {
        if (C.d <= 3 && C.d !== C.m && chance(0.65)) { mm = C.d; if (chance(0.7)) s.m.CONVITE = MK.MDA; }
        else { do { mm = ent(1, 3); } while (mm === C.m); }
      }
      s.al = { m: mm, txt: "Recebi meu convite em " + MESES[mm - 1] + "." }; },
    ve: function (s) { return cal(s.r.CONVITE).m === s.al.m; },
    parece: function (s) { var o = le(s, "CONVITE"); return !o || o.m == null ? "?" : o.m === s.al.m ? "V" : "F"; },
    fato: function (s) { return { t: "data", s: s.r.CONVITE, mes: true }; } },
  CSEM: { cols: ["CONVITE"],
    gera: function (s, v) { var w = cal(s.r.CONVITE).w, x = w; if (!v) do { x = ent(0, 6); } while (x === w); s.al = { w: x, txt: "Recebi meu convite " + numa(x) + "." }; },
    ve: function (s) { return cal(s.r.CONVITE).w === s.al.w; },
    parece: function () { return "?"; },
    fato: function (s) { return { t: "semana", w: cal(s.r.CONVITE).w }; } },
  DSEM: { cols: ["CHEGADA"],
    gera: function (s, v) {
      var x = null;
      if (!v && chance(0.5)) { s.r.CHEGADA = s.noite + 1 + ent(0, 23) * 5 / 1440; x = cal(s.noite).w; } // chegou depois da meia-noite e jura o dia do baile
      var w = cal(s.r.CHEGADA).w; if (x === null) { x = w; if (!v) do { x = ent(0, 6); } while (x === w); }
      s.al = { w: x, txt: "Cheguei ao palácio " + numa(x) + "." }; },
    ve: function (s) { return cal(s.r.CHEGADA).w === s.al.w; },
    parece: function () { return "?"; },
    fato: function (s) { return { t: "semana", w: cal(s.r.CHEGADA).w }; } },
  ANTES: { cols: ["CHEGADA"],
    gera: function (s, v) { var H = um([20, 21, 22, 23]); chegadaAntesMeiaNoite(s, v ? ent(228, H * 12 - 1) * 5 : ent(H * 12, 287) * 5); s.al = { H: H, txt: "Cheguei antes das " + H + "h." }; },
    ve: function (s) { var mi = cheg(s); return mi >= 1140 && mi < s.al.H * 60; },
    parece: function (s) { var o = le(s, "CHEGADA"); return !o || o.hm == null ? "?" : o.hm < s.al.H * 60 ? "V" : "F"; },
    fato: function (s) { return { t: "hora", min: cheg(s) }; } },
  DEPOIS: { cols: ["CHEGADA"],
    gera: function (s, v) { var H = um([20, 21, 22]); chegadaAntesMeiaNoite(s, v ? ent(H * 12 + 1, 287) * 5 : ent(228, H * 12) * 5); s.al = { H: H, txt: "Cheguei depois das " + H + "h." }; },
    ve: function (s) { var mi = cheg(s); return mi > s.al.H * 60; },
    parece: function (s) { var o = le(s, "CHEGADA"); return !o || o.hm == null ? "?" : o.hm > s.al.H * 60 ? "V" : "F"; },
    fato: function (s) { return { t: "hora", min: cheg(s) }; } },
  EXATA: { cols: ["CHEGADA"],
    gera: function (s, v) { var mi = cheg(s), T = mi; if (!v) { do { T = mi + (chance(0.5) ? 1 : -1) * ent(1, 10) * 5; } while (T < 0 || T >= 1440 || (T >= 120 && T < 1140)); }
      s.al = { T: T, txt: "Cheguei às " + txHh(T) + " em ponto." }; },
    ve: function (s) { return cheg(s) === s.al.T; },
    parece: function (s) { var o = le(s, "CHEGADA"); return !o || o.hm == null ? "?" : o.hm === s.al.T ? "V" : "F"; },
    fato: function (s) { return { t: "hora", min: cheg(s) }; } },
  COMBO: { cols: ["CHEGADA"],
    gera: function (s, v) {
      var H = um([21, 22, 23]), parte = v ? "" : um(["semana", "hora"]);
      chegadaAntesMeiaNoite(s, parte === "hora" ? ent(H * 12, 287) * 5 : ent(228, H * 12 - 1) * 5);
      var w = cal(s.r.CHEGADA).w, x = w; if (parte === "semana") do { x = ent(0, 6); } while (x === w);
      s.al = { H: H, w: x, parte: parte, txt: "Cheguei " + numa(x) + ", antes das " + H + "h." }; },
    ve: function (s) { var mi = cheg(s); return cal(s.r.CHEGADA).w === s.al.w && mi >= 1140 && mi < s.al.H * 60; },
    parece: function (s) { var o = le(s, "CHEGADA"); return o && o.hm != null && o.hm >= s.al.H * 60 ? "F" : "?"; },
    fato: function (s) { var mi = cheg(s); return mi >= 1140 && mi < s.al.H * 60 ? { t: "semana", w: cal(s.r.CHEGADA).w } : { t: "hora", min: mi }; } },
  P1D: { cols: ["PERM"],
    gera: function (s, v) { s.r.PERM = (v ? ent(6, 287) * 5 : ent(288, 480) * 5) / 1440; s.al = { txt: "Fiquei menos de um dia inteiro no palácio." }; },
    ve: function (s) { return perm(s) < 1440; },
    parece: function (s) { var o = le(s, "PERM"); return !o || o.hm == null ? "?" : "V"; },
    fato: function (s) { return { t: "dur", min: perm(s) }; } },
  PMAIS: { cols: ["PERM"], isca: true,
    gera: function (s, v, isca) { var H = ent(3, 36), lo = H * 60, mi;
      if (v && isca) { var a = Math.max(lo + 5, 1440), b = Math.min(2400, 1440 + lo); if (a > b) { H = ent(3, 20); lo = H * 60; a = 1440; b = 1440 + lo; } mi = ent(a / 5, b / 5) * 5; }
      else if (v) mi = ent(lo / 5 + 1, 480) * 5; else mi = ent(6, lo / 5) * 5;
      s.r.PERM = mi / 1440; s.al = { H: H, txt: "Fiquei mais de " + H + " horas no palácio." }; },
    ve: function (s) { return perm(s) > s.al.H * 60; },
    parece: function (s) { var o = le(s, "PERM"); return !o || o.hm == null ? "?" : o.hm > s.al.H * 60 ? "V" : "F"; },
    fato: function (s) { return { t: "dur", min: perm(s) }; } },
  PEXATA: { cols: ["PERM"], isca: true,
    gera: function (s, v, isca) { var mi, D;
      if (v) { mi = isca ? ent(288, 480) * 5 : ent(6, 287) * 5; D = mi; }
      else if (chance(0.6)) { D = ent(6, 191) * 5; mi = D + 1440; } // o relógio deu a volta: parece 6h30, foi 30h30
      else { D = ent(6, 287) * 5; do { mi = D + (chance(0.5) ? 1 : -1) * ent(3, 18) * 5; } while (mi < 30); }
      s.r.PERM = mi / 1440; s.al = { D: D, txt: "Fiquei exatamente " + txDurH(D) + " no palácio." }; },
    ve: function (s) { return perm(s) === s.al.D; },
    parece: function (s) { var o = le(s, "PERM"); return !o || o.hm == null ? "?" : o.hm === s.al.D ? "V" : "F"; },
    fato: function (s) { return { t: "dur", min: perm(s) }; } }
};
function perm(s) { return Math.round(s.r.PERM * 1440); }
var COLS_NOME = { CONTA: "CONTA DO BAR", CONVITE: "CONVITE RECEBIDO", CHEGADA: "CHEGADA", PERM: "PERMANÊNCIA", ENTRADA: "ENTRADA", SAIDA: "SAÍDA" };

// ---------------------------------------------------------------- as 7 noites
var TODOS = Object.keys(K);
var NOITES = [null,
  { nome: "A CHAPELARIA", cor: "#7A1F2B", pts: 2, cols: ["CONTA"], novos: ["EXATO", "MENOS", "MAIS"], velhos: [],
    txt: "A máquina do bar imprime a CONTA sem os centavos. Em cada dossiê, 4 mascarados juram um álibi e exatamente UM mente. Descubra quem e prove com a verdade.",
    dica: "O que a célula MOSTRA e o que ela GUARDA são a mesma coisa? Quantas casas decimais essa máscara mostra? E \"abaixo de R$ 50\" com uma conta de R$ 49,70: é verdade ou mentira?" },
  { nome: "OS CONVITES", cor: "#0B6E6E", pts: 2, cols: ["CONTA", "CONVITE"], novos: ["CDATA", "CMES"], velhos: ["EXATO", "MENOS", "MAIS"],
    txt: "Agora o livro anota o dia em que cada mascarado RECEBEU o convite. Uma parte ficou só com o número cru da data, e outra foi escrita pelo escrivão americano.",
    dica: "Um número como 46066 pode ser uma data? E 02/14/2026 existe no nosso calendário? Quem escreve mês/dia muda o sentido de 02/03. Qual lente mostra a data do NOSSO jeito?" },
  { nome: "A AGENDA", cor: "#1F3A5F", pts: 3, cols: ["CONTA", "CONVITE", "CHEGADA"], novos: ["DSEM", "CSEM"], velhos: ["EXATO", "MENOS", "MAIS", "CDATA", "CMES"],
    txt: "Os álibis agora falam do DIA DA SEMANA em que cada um chegou ao palácio ou recebeu o convite. A data até aparece, mas ninguém sabe de cabeça que dia da semana ela foi.",
    dica: "Existe um código de formato que escreve o NOME do dia? Em Ctrl+1 › Personalizado, teste d, dd, ddd e dddd: o que cada um mostra?" },
  { nome: "O RELÓGIO DO SALÃO", cor: "#B5651D", pts: 3, cols: ["CONTA", "CONVITE", "CHEGADA"], novos: ["ANTES", "DEPOIS", "EXATA", "COMBO"], velhos: ["EXATO", "MENOS", "MAIS", "CDATA", "CMES", "DSEM", "CSEM"],
    txt: "A CHEGADA guarda a data e a HORA no mesmo número, e alguns álibis juntam as duas coisas. Atenção: quem chega depois da meia-noite já está no dia seguinte.",
    dica: "Num número como 46066,90625, onde fica a data e onde fica a hora? Dá para criar UMA lente que mostre o dia da semana, a data e a hora juntos?" },
  { nome: "A PERMANÊNCIA", cor: "#5B2C83", pts: 3, mix: 0.3, cols: ["CONTA", "CONVITE", "CHEGADA", "PERM"], novos: ["P1D", "PMAIS", "PEXATA"], velhos: ["EXATO", "MENOS", "MAIS", "CDATA", "CMES", "DSEM", "CSEM", "ANTES", "DEPOIS", "EXATA", "COMBO"],
    txt: "Entra no livro a PERMANÊNCIA: quanto tempo cada um ficou no palácio. Alguns ficaram mais de um dia inteiro, e o relógio do livro não conta isso.",
    dica: "Um relógio de parede mostra 06:30 depois de 6h30 e também depois de 30h30. Existe um formato de hora que não \"dá a volta\" em 24 horas? Procure pelos colchetes." },
  { nome: "O FALSÁRIO", cor: "#4F6228", pts: 4, cols: ["CONTA", "CONVITE", "CHEGADA", "PERM"], novos: [], velhos: TODOS, falsario: true,
    txt: "Um falsário mexeu no livro: digitou parte dos registros como TEXTO, que parece número, e centralizou tudo para ninguém perceber. Lente não pega em texto, e redigitar um valor é proibido.",
    dica: "Você aplicou a lente e a célula não mudou? Então o problema não é a aparência, é a NATUREZA do dado. Como o Excel avisa que um número está guardado como texto? Que operação do Colar Especial transforma texto em número sem mudar o valor?" },
  { nome: "MEIA-NOITE", cor: "#2B2B2B", pts: 4, cols: ["ENTRADA", "SAIDA"], presenca: true,
    txt: "A Inspetora sabe o instante de cada roubo, mas só pelo dia da semana e pela hora. O livro tem a ENTRADA e a SAÍDA de cada mascarado na semana do Carnaval. Só UM estava no salão naquele instante: responda QUEM e a hora de ENTRADA dele.",
    dica: "Primeiro: que DATA é o sábado da semana do Carnaval? Para estar no salão, a pessoa precisa ter entrado ANTES e saído DEPOIS do instante. Entrada 21:00 e saída 01:10: ela saiu antes de entrar ou atravessou a meia-noite?" }];
var BONUS = { nome: "O LIVRO DE OURO", cor: "#B8860B", pts: 15, erro: 3,
  txt: "O Livro de Ouro guarda TODAS as chegadas de três temporadas (2025 a 2027), em número cru. Dizem que a Máscara Negra só age numa sexta-feira 13. Quantos convidados CHEGARAM numa sexta-feira 13?" };
var PISTA = 2;
var TOTAL = NOITES.reduce(function (s, n) { return s + (n ? n.pts * 10 : 0); }, 0) + BONUS.pts; // 225
var MEDALHAS = [[150, "🥇 OURO", 3], [100, "🥈 PRATA", 2], [50, "🥉 BRONZE", 1]];
var DURACAO = 60 * 60;

var JOIAS = ["Colar de Pérolas 📿", "Tiara de Brilhantes 👑", "Broche de Safira 💠", "Anel do Doge 💍", "Relógio de Ouro ⌚", "Camafeu da Duquesa 🪞",
  "Pena de Pavão Dourada 🦚", "Abotoaduras de Rubi 🔴", "Leque de Madrepérola 🌸", "Brincos de Esmeralda 💚", "Bracelete de Âmbar 🟠", "Pingente de Ônix ⚫",
  "Caixinha de Música 🎶", "Cetro do Rei Momo 🎭", "Luvas de Seda 🧤", "Moeda de Ouro 🪙", "Gargantilha de Opala 🔮", "Alfinete de Turmalina 📍",
  "Máscara de Ouro 🏅", "Pente de Marfim 🪮", "Lupa do Joalheiro 🔍", "Taça de Cristal 🥂"];
var MASCARAS = ["Condessa de Vidro 🦢", "Barão Fumaça 🎩", "Dama do Pavão 🦚", "Arlequim 🃏", "Colombina 🌹", "Pierrô 🌙", "O Corvo 🪶", "Madame Lua 🌕",
  "Duque Carmim 🍷", "A Raposa 🦊", "Marquês Tinteiro 🖋️", "Bailarina de Cera 🕯️", "Capitão Âncora ⚓", "Viúva de Renda 🕸️", "Doutor Bico 🐦",
  "Sereia de Prata 🐚", "Mestre Relojoeiro ⏱️", "Gata de Veludo 🐈", "Bobo da Corte 🔔", "Lady Neblina 🌫️", "Visconde Cinza 🐺", "Fada Ferrugem 🧚",
  "Cavaleiro Sem Rosto 🛡️", "Rainha de Copas ♥️"];
var LETRA = ["A", "B", "C", "D"];

// ---------------------------------------------------------------- gerador de um dossiê das noites 1 a 6
function suspeito(k) {
  var s = { r: {}, m: {}, t: {}, noite: noiteQualquer() };
  var depois = k >= 3 && chance(0.18), mi = depois ? ent(0, 23) * 5 : ent(228, 287) * 5;
  s.r.CONTA = r2(ent(18, 380) + centavos() / 100);
  s.r.CONVITE = noiteQualquer();
  s.r.CHEGADA = s.noite + (depois ? 1 : 0) + mi / 1440;
  s.r.PERM = ent(6, 480) * 5 / 1440;
  s.m.CONTA = MK.REAIS;
  s.m.CONVITE = k === 2 ? um([MK.GERAL, MK.MDA]) : um([MK.DMA, MK.DMA, MK.GERAL, MK.MDA]);
  s.m.CHEGADA = k === 3 ? um([MK.DMA, MK.DMA, MK.GERAL]) : um([MK.DMA, MK.GERAL, MK.HM]);
  s.m.PERM = um([MK.HM, MK.HM, MK.HM, MK.GERAL]);
  return s;
}
function verdadeVisivel(s, f) { // a máscara de origem já mostra o fato verdadeiro?
  return s.refs.some(function (col) {
    if (s.t[col]) return col === "CONTA";
    var m = s.m[col];
    if (f.t === "data") return col === "CONVITE" && m === MK.DMA;
    if (f.t === "hora") return col === "CHEGADA" && m === MK.HM;
    if (f.t === "dur") return m === MK.HM && f.min < 1440;
    return false;
  });
}
function acusacaoIngenua(sus, parece) { // quem um leitor ao pé da letra acusaria? (-1 = ninguém)
  var F = [], Q = [], V = [];
  sus.forEach(function (s, i) { var p = parece(s); (p === "F" ? F : p === "?" ? Q : V).push(i); });
  if (F.length === 1) return F[0];
  if (F.length === 0 && Q.length === 1) return Q[0];
  return -1;
}
function dossie(k) {
  var N = NOITES[k];
  for (var tent = 0; tent < 500; tent++) {
    var liar = ent(0, 3), sus = [0, 1, 2, 3].map(function () { return suspeito(k); });
    var pool = N.novos.concat(N.velhos);
    var kinds = sus.map(function (s, i) { return i === liar ? (N.novos.length && chance(0.8) ? um(N.novos) : um(pool)) : um(N.novos.length && (chance(N.mix || 0.5) || !N.velhos.length) ? N.novos : N.velhos); });
    if (N.novos.length && !kinds.some(function (x, i) { return i !== liar && N.novos.indexOf(x) >= 0; })) continue;
    if (new Set(kinds).size < (k === 1 ? 2 : 3)) continue;
    var iscaveis = [0, 1, 2, 3].filter(function (i) { return i !== liar && K[kinds[i]].isca; }), isca = iscaveis.length && chance(0.85) ? um(iscaveis) : -1;
    sus.forEach(function (s, i) { s.kind = kinds[i]; K[kinds[i]].gera(s, i !== liar, i === isca); s.refs = K[kinds[i]].cols; });
    if (N.falsario) { // o falsário: 1 ou 2 registros viram TEXTO (nunca a conta, que daria para ler)
      var alvos = emb([0, 1, 2, 3]).slice(0, ent(1, 2));
      if (chance(0.6) && alvos.indexOf(liar) < 0) alvos[0] = liar;
      alvos.forEach(function (i) { var s = sus[i], cs = s.refs.filter(function (c) { return c !== "CONTA"; }); if (!cs.length) cs = ["CONVITE", "CHEGADA", "PERM"]; var c = um(cs); s.t[c] = true; s.m[c] = MK.TEXTO; });
    }
    var ok = sus.every(function (s, i) { return K[s.kind].ve(s) === (i !== liar); });
    if (!ok) continue;
    if (acusacaoIngenua(sus, function (s) { return K[s.kind].parece(s); }) === liar) continue;
    if (verdadeVisivel(sus[liar], K[sus[liar].kind].fato(sus[liar]))) continue;
    var nomes = emb(MASCARAS.slice()).slice(0, 4);
    sus.forEach(function (s, i) { s.letra = LETRA[i]; s.nome = nomes[i]; });
    return { sus: sus, liar: liar, letra: LETRA[liar], fato: K[sus[liar].kind].fato(sus[liar]), isca: isca };
  }
  throw new Error("dossiê impossível na noite " + k);
}

// ---------------------------------------------------------------- noite 7: MEIA-NOITE (quem estava no salão?)
var CARNAVAL = ser(2026, 2, 12); // quinta 12/02 a terça 17/02/2026
function dentro(s, I) { return s.r.ENTRADA < I && I < s.r.SAIDA; }
function presenca() {
  for (var tent = 0; tent < 500; tent++) {
    var dI = CARNAVAL + ent(1, 4), depois = chance(0.3), mi = depois ? ent(1, 18) * 5 + ent(0, 4) : ent(252, 287) * 5 + ent(0, 4);
    var I = dI + mi / 1440, baile = depois ? dI - 1 : dI;
    var culp = ent(0, 3), sus = [];
    for (var i = 0; i < 4; i++) {
      var s = { r: {}, m: {}, t: {} }, tipo;
      if (i === culp) tipo = um(["simples", "meianoite"]);
      else tipo = um(["outrodia", "outrodia", "triz", "longe", "cruza"]);
      var e, sa;
      if (tipo === "simples") { e = I - ent(4, 50) * 5 / 1440; sa = I + ent(2, 40) * 5 / 1440; }
      else if (tipo === "meianoite") { e = baile + ent(240, 285) * 5 / 1440; sa = baile + 1 + ent(2, 30) * 5 / 1440; if (!(e < I && I < sa)) { e = Math.min(e, I - 25 / 1440); sa = Math.max(sa, I + 25 / 1440); } }
      else if (tipo === "outrodia") { // mesmo horário de quem estava lá, em outra noite da semana
        var a = I - ent(4, 40) * 5 / 1440, b = I + ent(2, 30) * 5 / 1440, dd; do { dd = ent(-3, 3); } while (dd === 0 || dia(a + dd) < CARNAVAL || dia(b + dd) > CARNAVAL + 5);
        e = a + dd; sa = b + dd; }
      else if (tipo === "triz") { if (chance(0.5)) { e = I + ent(1, 4) * 5 / 1440; sa = e + ent(12, 48) * 5 / 1440; } else { sa = I - ent(1, 4) * 5 / 1440; e = sa - ent(12, 48) * 5 / 1440; } }
      else if (tipo === "cruza") { var nc; do { nc = CARNAVAL + ent(0, 4); } while (nc === baile); e = nc + ent(264, 285) * 5 / 1440; sa = nc + 1 + ent(2, 30) * 5 / 1440; } // atravessou a meia-noite, mas em outra noite
      else { var nb; do { nb = CARNAVAL + ent(0, 4); } while (nb === baile); e = nb + ent(240, 285) * 5 / 1440; sa = e + ent(8, 60) * 5 / 1440; }
      s.r.ENTRADA = Math.round(e * 1440) / 1440; s.r.SAIDA = Math.round(sa * 1440) / 1440; s.tipo = tipo;
      ["ENTRADA", "SAIDA"].forEach(function (c) { var x = rnd(); if (x < 0.2) { s.t[c] = true; s.m[c] = MK.TEXTO; } else s.m[c] = x < 0.65 ? MK.HM : x < 0.8 ? MK.DMA : MK.GERAL; });
      sus.push(s);
    }
    if (sus.filter(function (s) { return dentro(s, I); }).length !== 1 || !dentro(sus[culp], I)) continue;
    var olhos = sus.map(function (s) {
      var a = le(s, "ENTRADA"), b = le(s, "SAIDA"); if (!a || !b || a.hm == null || b.hm == null) return "?";
      var x = minDia(I), dentroRel = a.hm <= b.hm ? (a.hm < x && x < b.hm) : (x > a.hm || x < b.hm); return dentroRel ? "V" : "F"; });
    var V = [], Q = []; olhos.forEach(function (o, j) { if (o === "V") V.push(j); else if (o === "?") Q.push(j); });
    var ing = V.length === 1 ? V[0] : V.length === 0 && Q.length === 1 ? Q[0] : -1;   // o ingênuo acusa quem PARECE estar lá
    if (ing === culp) continue;
    var cruzam = sus.map(function (s) { return dia(s.r.ENTRADA) !== dia(s.r.SAIDA); });
    if (cruzam.filter(Boolean).length === 1 && cruzam[culp]) continue;                      // "quem atravessou a meia-noite" não pode ser atalho
    if (sus[culp].m.ENTRADA === MK.HM && !sus[culp].t.ENTRADA && sus.filter(function (s) { return s.m.ENTRADA === MK.HM && !s.t.ENTRADA; }).length === 1) { /* ok: hora visível, mas falta o dia */ }
    var nomes = emb(MASCARAS.slice()).slice(0, 4);
    sus.forEach(function (s, j) { s.letra = LETRA[j]; s.nome = nomes[j]; s.refs = ["ENTRADA", "SAIDA"]; });
    var Ic = cal(I);
    return { sus: sus, liar: culp, letra: LETRA[culp], I: I, quando: numa(Ic.w) + " às " + txHM(minDia(I)),
      fato: { t: "hora", min: minDia(sus[culp].r.ENTRADA) } };
  }
  throw new Error("noite 7 impossível");
}

// ---------------------------------------------------------------- bônus: O LIVRO DE OURO (quantas chegadas numa sexta-feira 13?)
function treze(w) { var v = []; for (var a = 2025; a <= 2027; a++) for (var m = 1; m <= 12; m++) { var s = ser(a, m, 13); if (cal(s).w === w) v.push(s); } return v; }
function livroOuro() {
  var S13 = treze(5), Q13 = treze(4).concat(treze(6)), L = [], noite = function () { return ent(228, 287) * 5 / 1440; }, madrugada = function () { return ent(1, 23) * 5 / 1440; };
  var n = ent(7, 12); for (var i = 0; i < n; i++) L.push(um(S13) + (i < 2 ? madrugada() : noite()));          // chegou numa sexta 13 (até de madrugada, vindo do baile de quinta)
  for (i = ent(4, 7); i > 0; i--) L.push(um(S13) + 1 + madrugada());                                            // baile da sexta 13, mas chegou no sábado 14
  for (i = ent(5, 9); i > 0; i--) L.push(um(Q13) + noite());                                                     // dia 13, mas não é sexta
  for (i = ent(4, 8); i > 0; i--) L.push(um(S13) + um([-7, 7, -1]) + noite());                                   // sexta, mas não é dia 13
  var ini = ser(2025, 1, 1), fim = ser(2027, 12, 31);
  while (L.length < 180) { var d = ent(ini, fim); L.push(d + (chance(0.15) ? madrugada() : noite())); }
  emb(L);
  var nomes = MASCARAS.map(function (x) { return x.replace(/\s\S+$/u, ""); });
  var linhas = L.map(function (x, j) { return [j + 1, um(nomes) + " nº " + ent(2, 99), Math.round(x * 1440) / 1440]; });
  var resp = linhas.filter(function (l) { var c = cal(l[2]); return c.d === 13 && c.w === 5; }).length;
  return { linhas: linhas, resp: resp };
}

// ---------------------------------------------------------------- o mundo de um aluno (mesmo sorteio sempre)
function gerarMundo(U) {
  rnd = gerador(semente("BAILE|" + U));
  var M = [null];
  for (var k = 1; k <= 7; k++) {
    var joias = emb(JOIAS.slice()), ds = [];
    for (var i = 0; i <= 10; i++) { var D = k === 7 ? presenca() : dossie(k); D.n = i; D.joia = (k === 7 && i === 10) ? "Diamante Lua-Negra 💎" : joias[i]; ds.push(D); }
    M.push({ ex: ds[0], ds: ds.slice(1) });
  }
  M.ouro = livroOuro();
  return M;
}

// ---------------------------------------------------------------- conferência da PROVA (texto digitado ou célula colada)
function normal(t) { return String(t == null ? "" : t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim(); }
var SEM3 = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
function lerNum(t) { var x = String(t).replace(/r\$|\s/gi, ""); if (!/^-?[\d.,]+$/.test(x)) return null; if (x.indexOf(",") >= 0) x = x.replace(/\./g, "").replace(",", "."); else if (!/^-?\d+(\.\d{1,2})?$/.test(x)) x = x.replace(/\./g, ""); var n = parseFloat(x); return isNaN(n) ? null : n; }
function lerHM(t) { var m = /^(\d{1,3})\s*(?::|h)\s*(\d{2})?(?::\d{2})?\s*(?:min)?$/i.exec(String(t).trim()); return m ? +m[1] * 60 + (m[2] ? +m[2] : 0) : null; }
function confereProva(f, txt, val) {
  var t = String(txt == null ? "" : txt).trim();
  if (f.t === "R$") { var n = lerNum(t); if (n == null && typeof val === "number") n = val; return n != null && Math.abs(n - f.v) < 0.005; }
  if (f.t === "semana") { var w = normal(t).replace(/[^a-z]/g, "").slice(0, 3); return SEM3.indexOf(w) === f.w; }
  if (f.t === "hora") { var a = lerHM(t), hm = /(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(t); if (a == null && hm) a = +hm[1] * 60 + +hm[2]; if (a == null && typeof val === "number" && val < 2) a = Math.round((val - Math.floor(val)) * 1440); return a === f.min; }
  if (f.t === "dur") { var b = lerHM(t); if (b == null && typeof val === "number") b = Math.round(val * 1440); return b === f.min; }
  if (f.t === "data") {
    var C = cal(f.s), m = /(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{2,4}))?/.exec(t);
    if (m) { var ano = m[3] ? +m[3] : null; if (ano != null && ano < 100) ano += 2000; return +m[1] === C.d && +m[2] === C.m && (ano == null || ano === C.a); }
    if (typeof val === "number" && val > 40000) return dia(val) === dia(f.s);
    if (f.mes) { var nm = normal(t); return MESES.some(function (x, i) { return i + 1 === C.m && nm.indexOf(normal(x).slice(0, 3)) === 0; }); }
    return false;
  }
  return false;
}
// QUEM: a letra (A–D) ou o nome da máscara
function lerQuem(txt, D) {
  var t = String(txt == null ? "" : txt).trim(), n = normal(t).replace(/[^a-z ]/g, "").trim();
  if (n.length >= 3 && D) for (var i = 0; i < D.sus.length; i++) { var nm = normal(D.sus[i].nome).replace(/[^a-z ]/g, "").trim(); if (nm === n || nm.indexOf(n) === 0) return D.sus[i].letra; }
  var m = /^([A-Da-d])(?![A-Za-zÀ-ÿ])/.exec(t);
  return m ? m[1].toUpperCase() : "";
}
function assinatura(q, p) { return q + "|" + String(p == null ? "" : p).trim(); }
function fatoTxt(f) {
  if (f.t === "R$") return txR(f.v).replace("R$ ", "");
  if (f.t === "semana") return SEMANA[f.w];
  if (f.t === "hora") return txHM(f.min);
  if (f.t === "dur") return txDur(f.min);
  return txData(f.s);
}
// o que a lente certa mostra (para o exemplo resolvido e para o retorno)
function lente(s, col) {
  var x = s.r[col], c = cal(x);
  if (col === "CONTA") return txR(x);
  if (col === "CONVITE") return SEMANA[c.w] + ", " + txData(x);
  if (col === "PERM") return txDur(Math.round(x * 1440));
  return SEMANA[c.w].slice(0, 3) + " " + txData(x) + " " + txHM(minDia(x));
}
var LENTE_PALAVRAS = { CONTA: "a lente que mostra os centavos", CONVITE: "a lente de data do nosso jeito (dia/mês/ano) com o dia da semana",
  CHEGADA: "uma lente só com dia da semana, data e hora", PERM: "a lente de horas que não volta a zero depois de 24 h", ENTRADA: "a lente com dia da semana, data e hora", SAIDA: "a lente com dia da semana, data e hora" };

if (PALCO.teste) PALCO.teste.baile = { gerarMundo: gerarMundo, NOITES: NOITES, K: K, MK: MK, cal: cal, ser: ser, minDia: minDia, confereProva: confereProva, fatoTxt: fatoTxt,
  mostra: mostra, lente: lente, txTexto: txTexto, SEMANA: SEMANA, TOTAL: TOTAL, dentro: dentro, lerQuem: lerQuem, le: le };

// ================================================================ INTERFACE
var LC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
var L0 = 15, L1 = 54, A0 = 15, A1 = 24; // livro: linhas 15..54 · acusações: 15..24
function colsDe(k) { return NOITES[k].cols; }
function rc(k, j) { return LC[6 + j]; } // coluna do registro j (G, H, I, J)
function ultCol(k) { return LC[6 + colsDe(k).length - 1]; }

return function baile(c) {
  var U = PALCO.S.usuario, CH = "palco_baile4_" + U;
  var st = { inicio: 0, res: {}, err: {}, arq: {}, ult: {}, ultMsg: {}, dicas: {}, bonus: null, bErr: 0, bUlt: "" };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }

  var MUNDO = gerarMundo(U);
  function nDicas() { return Object.keys(st.dicas).length; }
  function pts() { return Object.keys(st.res).reduce(function (s, x) { return s + st.res[x]; }, 0) + (st.bonus || 0) - PISTA * nDicas(); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function fechado(k, d) { return st.res[k + "-" + d] != null; }
  function feitos(k) { var n = 0; for (var d = 1; d <= 10; d++) if (fechado(k, d)) n++; return n; }
  function aberta(k) { return k === 1 || feitos(k - 1) > 0 || !!(PALCO.livre && PALCO.livre()); }
  function aba(k) { return k === 8 ? "LIVRO DE OURO" : "BAILE " + k; }
  var tela = 0; // carimbo da tela atual: um redesenho atrasado só acontece se o aluno ainda estiver nela
  function depois(fn, ms) { var t = tela; setTimeout(function () { if (t === tela) fn(); }, ms); }

  // ============================================================ MAPA DAS NOITES
  function mapa() {
    PALCO.paraTudo(); tela++;
    var p = pts(), m = medalha(p);
    var h = PALCO.topo("O BAILE <span>DE MÁSCARAS</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🎭 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Palácio Quintela · Carnaval de 2026</div><div class="tarefa" style="font-size:15px">A cada baile some uma joia. A Sociedade da Máscara Negra é esperta: os números do Livro do Baile estão MASCARADOS (formatados) para enganar. ' +
        "Em cada dossiê, 4 mascarados juram um álibi e <b>exatamente UM mente</b>. A Inspetora Valéria Lupa precisa de você: suas lentes são os formatos.</div>" +
        '<ol class="passos"><li>Na tabela ACUSAÇÕES da aba, escreva QUEM mentiu (a letra) e a PROVA: o fato verdadeiro, do jeito que a lente mostra. Depois aperte ENTREGAR.</li>' +
        "<li>Nunca altere um valor do livro: mude só a aparência.</li><li>Acusação errada custa 1 ponto daquele dossiê, e a pista custa 2. Ninguém diz qual lente usar.</li>" +
        "<li>Medalhas: 🥉 50 · 🥈 100 · 🥇 150 pontos. Você tem 60 minutos. Cada aluno recebe um baile diferente.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var N = NOITES[k], f = feitos(k), ab = aberta(k);
      h += '<div class="etapa ' + (f === 10 ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + N.cor + '"><div class="ic">' + (f === 10 ? "✅" : ab ? "🎭" : "🔒") + "</div>" +
        '<div class="tx"><b>NOITE ' + k + " · " + N.nome + "</b><small>10 dossiês · " + N.pts + " pts cada" + (st.dicas[k] ? " · pista usada" : "") + '</small></div><div class="estado">' + f + "/10</div></div>";
    }
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : "atual") + '" data-k="8" style="border-left:6px solid ' + BONUS.cor + '"><div class="ic">' + (st.bonus != null ? "✅" : "📜") + '</div><div class="tx"><b>BÔNUS · ' + BONUS.nome +
      "</b><small>vale " + BONUS.pts + " pts · pode ser feito a qualquer hora</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "★") + "</div></div>";
    h += '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) ouro(); else noite(k); }; });
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); });
  }

  // ============================================================ MONTA A ABA DA NOITE
  function borda(rg, cor, peso, quais) { (quais || ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"]).forEach(function (x) { var b = rg.format.borders.getItem(x); b.style = "Continuous"; b.color = cor; if (peso) b.weight = peso; }); }
  function linhaLivro(k, D, s) {
    var N = NOITES[k];
    var lin = [D.n, D.joia, s.letra, s.nome, N.presenca ? "sumiu " + D.quando : "“" + s.al.txt + "”"];
    N.cols.forEach(function (col) { lin.push(s.t[col] ? txTexto(s.r[col]) : s.r[col]); });
    return lin;
  }
  async function monta(k) {
    var nome = aba(k), N = NOITES[k], W = MUNDO[k], cols = N.cols, nc = cols.length, uc = ultCol(k);
    await PALCO.aba(nome);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(nome);
      ws.showGridlines = false;
      [["A", 10], ["B", 54], ["C", 150], ["D", 40], ["E", 150], ["F", 300], ["G", 132], ["H", 132], ["I", 132], ["J", 132], ["K", 16], ["L", 54], ["M", 46], ["N", 118], ["O", 260]]
        .forEach(function (x) { ws.getRange(x[0] + ":" + x[0]).format.columnWidth = x[1]; });
      ws.getRange("A:O").format.font.name = "Segoe UI"; ws.getRange("A:O").format.font.size = 10; ws.getRange("A:O").format.verticalAlignment = "Center";
      // ---- título
      var t = ws.getRange("B1:O3"); t.format.fill.color = "#1E0A2E";
      ws.getRange("B1").values = [["🎭 O BAILE DE MÁSCARAS · NOITE " + k + " · " + N.nome]]; ws.getRange("B1").format.font.size = 17; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#E8C766";
      ws.getRange("1:1").format.rowHeight = 30; ws.getRange("2:2").format.rowHeight = 20;
      ws.getRange("B2").values = [[N.txt]]; ws.getRange("B2").format.font.color = "#F3E9D2";
      ws.getRange("B3").values = [["🔍 Lentes e ferramentas: Ctrl+1 (Formatar Células › Número › Personalizado) · Ctrl+Shift+$ % # @ ! ~ · Casas decimais · Pincel · Classificar e Filtrar · Colar Especial · Ir para › Especial · Localizar"]];
      ws.getRange("B3").format.font.color = "#C9A8E0"; ws.getRange("B3").format.font.italic = true; ws.getRange("B3").format.font.size = 9;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      // ---- exemplo resolvido (texto: mostra o raciocínio, não o código)
      var E = W.ex, ban = ws.getRange("B5:J5");
      ban.values = [["🔎 EXEMPLO RESOLVIDO · DOSSIÊ 0 · " + E.joia, "", "", "", "", "", "", "", ""]]; ban.format.fill.color = "#4A2A5E"; ban.format.font.color = "#FFFFFF"; ban.format.font.bold = true;
      var ex = ws.getRange("D6:I10"); ex.numberFormat = Array(5).fill(Array(6).fill("@"));
      var cab = N.presenca ? ["SUSP.", "MÁSCARA", "SUMIU QUANDO?", "O LIVRO MOSTRAVA", "COM A LENTE", "ESTAVA NO SALÃO?"] : ["SUSP.", "MÁSCARA", "ÁLIBI", "O LIVRO MOSTRAVA", "COM A LENTE", "VEREDITO"];
      var exl = [cab];
      E.sus.forEach(function (s, i) {
        var antes = s.refs.map(function (col) { return (s.t[col] ? "TEXTO " : "") + mostra(s, col); }).join(" → ");
        var depois = s.refs.map(function (col) { return lente(s, col); }).join(" → ");
        exl.push([s.letra, s.nome, N.presenca ? E.quando : s.al.txt, antes, depois, N.presenca ? (i === E.liar ? "✔ SIM: é o culpado" : "✖ não") : (i === E.liar ? "✖ MENTIU" : "✔ verdade")]);
      });
      ex.values = exl;
      ws.getRange("D6:I6").format.font.bold = true; ws.getRange("D6:I6").format.fill.color = "#E9DDF2";
      ws.getRange("D7:I10").format.fill.color = "#F8F4FB"; ws.getRange("D7:I10").format.wrapText = true; ws.getRange("7:10").format.rowHeight = 30;
      borda(ws.getRange("D6:I10"), "#C9B3DA");
      var r0 = 7 + E.liar; ws.getRange("D" + r0 + ":I" + r0).format.fill.color = "#F6D5DA"; ws.getRange("I" + r0).format.font.color = "#9C1C2E"; ws.getRange("I" + r0).format.font.bold = true;
      var refsLiar = E.sus[E.liar].refs;
      ws.getRange("D11").values = [["→ Resposta: QUEM = " + E.letra + " · PROVA = " + fatoTxt(E.fato) + ". A máscara enganava: " + LENTE_PALAVRAS[refsLiar[0]] + " mostra a verdade." + (N.falsario ? " (Se o registro for TEXTO, primeiro devolva a número.)" : "")]];
      ws.getRange("D11").format.font.italic = true; ws.getRange("D11").format.font.color = "#4A2A5E"; ws.getRange("D11").format.font.bold = true;
      // ---- o livro do baile
      var b2 = ws.getRange("B12:" + uc + "12"); b2.values = [["📖 LIVRO DO BAILE · NOITE " + k].concat(Array(4 + nc).fill(""))]; b2.format.fill.color = N.cor; b2.format.font.color = "#FFFFFF"; b2.format.font.bold = true; b2.format.font.size = 12;
      ws.getRange("12:12").format.rowHeight = 22; ws.getRange("13:13").format.rowHeight = 6;
      var hd = ws.getRange("B14:" + uc + "14");
      hd.values = [["DOSSIÊ", "JOIA", "SUSP.", "MÁSCARA", N.presenca ? "SUMIU QUANDO?" : "ÁLIBI"].concat(cols.map(function (x) { return COLS_NOME[x]; }))];
      hd.format.fill.color = "#2B0B3F"; hd.format.font.color = "#E8C766"; hd.format.font.bold = true; hd.format.horizontalAlignment = "Center";
      var linhas = [], nfs = [];
      W.ds.forEach(function (D) { D.sus.forEach(function (s) { linhas.push(linhaLivro(k, D, s)); nfs.push(["General", "General", "General", "General", "@"].concat(cols.map(function (col) { return s.m[col]; }))); }); });
      var lv = ws.getRange("B" + L0 + ":" + uc + L1);
      lv.numberFormat = nfs; lv.values = linhas;
      ws.getRange("F" + L0 + ":F" + L1).format.font.italic = true; ws.getRange("F" + L0 + ":F" + L1).format.wrapText = true;
      ws.getRange("B" + L0 + ":B" + L1).format.horizontalAlignment = "Center"; ws.getRange("D" + L0 + ":D" + L1).format.horizontalAlignment = "Center"; ws.getRange("D" + L0 + ":D" + L1).format.font.bold = true;
      ws.getRange(L0 + ":" + L1).format.rowHeight = 22;
      if (N.falsario || N.presenca) ws.getRange("G" + L0 + ":" + uc + L1).format.horizontalAlignment = "Center";
      for (var d = 0; d < 10; d++) {
        var a = L0 + d * 4, z = a + 3, faixa = ws.getRange("B" + a + ":" + uc + z);
        faixa.format.fill.color = d % 2 ? "#FFFFFF" : "#F6EEF9";
        borda(faixa, "#D8C7E4", null, ["InsideHorizontal", "InsideVertical", "EdgeLeft", "EdgeRight"]);
        borda(faixa, "#2B0B3F", "Medium", ["EdgeBottom"]);
      }
      ws.getRange("G" + L0 + ":" + uc + L1).format.font.size = 11;
      // ---- acusações
      var b3 = ws.getRange("L12:O12"); b3.values = [["📜 ACUSAÇÕES", "", "", ""]]; b3.format.fill.color = "#9C1C2E"; b3.format.font.color = "#FFFFFF"; b3.format.font.bold = true; b3.format.font.size = 12;
      var ha = ws.getRange("L14:O14"); ha.values = [["DOSSIÊ", "QUEM", N.presenca ? "ENTRADA" : "PROVA", "SITUAÇÃO"]];
      ha.format.fill.color = "#2B0B3F"; ha.format.font.color = "#E8C766"; ha.format.font.bold = true; ha.format.horizontalAlignment = "Center";
      ws.getRange("L" + A0 + ":L" + A1).values = Array.from({ length: 10 }, function (x, i) { return [i + 1]; });
      ws.getRange("L" + A0 + ":L" + A1).format.horizontalAlignment = "Center"; ws.getRange("L" + A0 + ":L" + A1).format.font.bold = true; ws.getRange("L" + A0 + ":L" + A1).format.fill.color = "#F6EEF9";
      var inp = ws.getRange("M" + A0 + ":N" + A1); inp.numberFormat = Array(10).fill(["@", "@"]); inp.format.fill.color = "#FFF6D6"; inp.format.horizontalAlignment = "Center"; inp.format.font.bold = true; inp.format.font.size = 11;
      borda(ws.getRange("L" + A0 + ":O" + A1), "#C9A23B");
      ws.getRange("O" + A0 + ":O" + A1).format.font.size = 9;
      ws.getRange(A0 + ":" + A1).format.rowHeight = 22;
      var como = N.presenca ? "QUEM = a letra de quem estava no salão. ENTRADA = a hora em que ele entrou (ex.: 22:15)."
        : "QUEM = a letra de quem mentiu. PROVA = o fato verdadeiro, do jeito que a lente mostra: 49,70 · 13/02/2026 · sexta-feira · 21:35 · 30:30";
      ws.getRange("L26").values = [["✍️ " + como]]; ws.getRange("L26").format.font.italic = true; ws.getRange("L26").format.font.color = "#5B2C83"; ws.getRange("L26").format.font.size = 9;
      ws.getRange("L27").values = [["Depois aperte ENTREGAR no PALCO. Errar custa 1 ponto daquele dossiê."]]; ws.getRange("L27").format.font.color = "#7F7F7F"; ws.getRange("L27").format.font.size = 9;
      ws.getRange("M" + A0).select();
      await ctx.sync();
    });
    await pintaSituacao(k);
  }

  // escreve a situação de cada acusação (verde/vermelho) e marca o mentiroso no livro
  function situacao(k, d) {
    var key = k + "-" + d, D = MUNDO[k].ds[d - 1];
    if (st.arq[key]) return ["🗄️ arquivado: errou demais (0 pt)", "#D9D9D9"];
    if (st.res[key] != null) return ["✅ +" + st.res[key] + " · a máscara caiu: " + D.letra + (NOITES[k].presenca ? " estava no salão" : " mentiu") + " (" + fatoTxt(D.fato) + ")", "#C9EFD6"];
    if (st.err[key]) return ["✖ " + st.ultMsg[key] + " · −" + st.err[key], "#F6D5DA"];
    return ["", "#FFFFFF"];
  }
  async function pintaSituacao(k) {
    st.ultMsg = st.ultMsg || {};
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(aba(k)), ac = ws.getRange("L" + A0 + ":O" + A1).load("values"), lv = ws.getRange("B" + L0 + ":D" + L1).load("values");
      await ctx.sync();
      ac.values.forEach(function (l, i) {
        var d = +l[0]; if (!(d >= 1 && d <= 10)) return;
        var sit = situacao(k, d), r = A0 + i;
        ws.getRange("O" + r).values = [[sit[0]]]; ws.getRange("L" + r + ":O" + r).format.fill.color = sit[1];
        if (st.res[k + "-" + d] != null && !st.arq[k + "-" + d]) {
          var D = MUNDO[k].ds[d - 1];
          lv.values.forEach(function (x, j) { if (+x[0] === d && String(x[2]).trim() === D.letra) { var q = ws.getRange("B" + (L0 + j) + ":" + ultCol(k) + (L0 + j)); q.format.fill.color = "#C9EFD6"; q.format.font.color = "#0F5132"; } });
        }
      });
      await ctx.sync();
    }).catch(function () {});
  }

  // ============================================================ TELA DA NOITE (quadro da inspetora ao vivo)
  function cartao(k, D, leitura) {
    var N = NOITES[k], h = '<div class="etiq" style="margin-bottom:6px">DOSSIÊ ' + D.n + " · " + esc(D.joia) + (fechado(k, D.n) ? " · ✅" : "") + "</div>";
    if (N.presenca) h += '<div class="dica" style="margin-bottom:6px">⏰ A joia sumiu <b>' + esc(D.quando) + "</b>.</div>";
    D.sus.forEach(function (s) {
      var caiu = fechado(k, D.n) && !st.arq[k + "-" + D.n] && s.letra === D.letra;
      var vis = (leitura && leitura[D.n + "|" + s.letra]) || {};
      h += '<div style="display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid rgba(255,255,255,.08)">' +
        '<div style="font-size:24px;width:30px;text-align:center">' + (caiu ? "😱" : "🎭") + "</div><div style=\"flex:1\"><b>" + s.letra + " · " + esc(s.nome) + "</b>" +
        (N.presenca ? "" : '<div style="font-size:12px;font-style:italic;opacity:.9">“' + esc(s.al.txt) + "”</div>") +
        '<div style="font-size:12px;margin-top:2px">' + s.refs.map(function (col) { return "📖 " + COLS_NOME[col] + ': <b style="color:#E8C766;font-family:Consolas,monospace">' + esc(vis[col] != null ? vis[col] : "…") + "</b>"; }).join("<br>") + "</div></div></div>";
    });
    return h;
  }
  function arquivados(k) { return Object.keys(st.arq).filter(function (key) { return st.arq[key] && key.indexOf(k + "-") === 0; }); }
  async function noite(k) {
    PALCO.paraTudo(); tela++;
    var N = NOITES[k], W = MUNDO[k];
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("NOITE <span>" + k + "</span>") + '<div class="msg">Abrindo o Livro do Baile na aba ' + aba(k) + "...</div>";
    try {
      var existe = await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(aba(k)); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; });
      if (!existe) await monta(k);
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var h = PALCO.topo("NOITE " + k + " · <span>" + esc(N.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">' + N.pts + " pts por dossiê · " + feitos(k) + '/10 resolvidos</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + N.cor + '"><div class="tarefa" style="font-size:14px">' + esc(N.txt) + "</div>" +
      '<div class="dica" id="dz" style="margin-top:8px;display:' + (st.dicas[k] ? "" : "none") + '">💡 ' + esc(N.dica) + "</div></div>" +
      '<div class="caixa" style="position:relative"><div class="etiq">🕵️ Quadro da Inspetora · ao vivo</div><div id="pontos" style="display:flex;gap:5px;flex-wrap:wrap;margin:8px 0"></div>' +
      '<div id="quadro" style="font-size:13px">Clique numa linha do livro na planilha para ver o dossiê aqui.</div><div class="dica" id="masc" style="margin-top:8px"></div><div class="estrelas" id="es"></div></div>' +
      '<div class="linha"><button id="btE">⚖️ ENTREGAR ACUSAÇÕES</button></div><div class="msg" id="msE" style="display:none"></div>' +
      '<div class="linha"><button class="sec" id="btEx">🔎 EXEMPLO</button><button class="sec" id="btL">📖 LIVRO</button><button class="sec" id="btA">📜 ACUSAÇÕES</button></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ NOITES</button><button class="sec" id="btD"' + (st.dicas[k] ? " disabled" : "") + ">💡 PISTA (−" + PISTA + ' pts)</button><button class="sec" id="btR">↺ REMONTAR</button></div>' +
      (arquivados(k).length ? '<div class="linha" id="lnArq"><button class="sec" id="btArq">🗄️ DESARQUIVAR (' + arquivados(k).length + ')</button></div>' : "");
    R.innerHTML = h; PALCO.ligaSair();
    if (document.getElementById("btArq")) document.getElementById("btArq").onclick = function () {
      PALCO.pedeSenhaProf(document.getElementById("lnArq"), "desarquivar dossiês", "Os dossiês arquivados desta noite voltam a aceitar respostas, com os erros zerados.", function () {
        arquivados(k).forEach(function (key) { delete st.arq[key]; delete st.res[key]; delete st.err[key]; delete st.ult[key]; delete st.ultMsg[key]; });
        salva(); noite(k);
      });
    };
    function vai(end) { Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(aba(k)); ws.activate(); ws.getRange(end).select(); await ctx.sync(); }).catch(function () {}); }
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btEx").onclick = function () { vai("D6"); };
    document.getElementById("btL").onclick = function () { vai("F" + L0); };
    document.getElementById("btA").onclick = function () { vai("M" + A0); };
    document.getElementById("btD").onclick = function () { st.dicas[k] = 1; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btR").onclick = async function () { this.disabled = true; this.textContent = "remontando..."; await monta(k); noite(k); };
    document.getElementById("btE").onclick = function () { entregar(k, this); };
    var atual = 1, leitura = {}, respostas = {};
    function desenha() {
      var q = document.getElementById("quadro"); if (q) q.innerHTML = cartao(k, W.ds[atual - 1], leitura);
      var p = document.getElementById("pontos"); if (!p) return;
      var hh = "";
      for (var d = 1; d <= 10; d++) {
        var key = k + "-" + d, cor = st.arq[key] ? "#555" : st.res[key] != null ? "#2E9E5B" : st.err[key] && respostas[d] === st.ult[key] ? "#BC1F36" : respostas[d] ? "#D9A441" : "#2E4A6B";
        hh += '<span title="Dossiê ' + d + '" style="width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;background:' + cor + ";" + (d === atual ? "outline:2px solid #fff;" : "") + '">' + d + "</span>";
      }
      p.innerHTML = hh;
    }
    desenha();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(aba(k)), uc = ultCol(k);
        var chave = ws.getRange("B" + L0 + ":D" + L1).load("values"), reg = ws.getRange("G" + L0 + ":" + uc + L1).load("text,numberFormat");
        var ac = ws.getRange("L" + A0 + ":N" + A1).load("values,text"), cel = ctx.workbook.getActiveCell().load("rowIndex,columnIndex"), nomeAt = ctx.workbook.worksheets.getActiveWorksheet().load("name");
        await ctx.sync();
        leitura = {};
        chave.values.forEach(function (l, i) { var o = {}; N.cols.forEach(function (col, j) { o[col] = reg.text[i][j]; }); leitura[(+l[0]) + "|" + String(l[2]).trim()] = o; });
        respostas = {}; ac.values.forEach(function (l, i) { var d = +l[0]; if (d >= 1 && d <= 10) { var sg = assinatura(String(ac.text[i][1]).trim(), ac.text[i][2]); respostas[d] = sg === "|" ? "" : sg; } });
        if (nomeAt.name === aba(k)) {
          var r = cel.rowIndex + 1, cc = cel.columnIndex;
          if (r >= L0 && r <= L1 && cc <= 9) { var dn = +chave.values[r - L0][0]; if (dn >= 1 && dn <= 10) atual = dn; }
          else if (r >= A0 && r <= A1 && cc >= 11) { var da = +ac.values[r - A0][0]; if (da >= 1 && da <= 10) atual = da; }
        }
        var ms = N.cols.map(function (col, j) { var f = {}; reg.numberFormat.forEach(function (l) { f[l[j]] = 1; }); var n = Object.keys(f).length; return COLS_NOME[col] + ": " + n + (n > 1 ? " máscaras diferentes ⚠" : " formato só"); });
        var mz = document.getElementById("masc"); if (mz) mz.textContent = "🎭 " + ms.join(" · ");
        desenha();
      });
    }, 1300);
  }

  // ============================================================ ENTREGAR (confere QUEM + PROVA)
  async function entregar(k, bt) {
    var msE = document.getElementById("msE"); bt.disabled = true;
    st.ultMsg = st.ultMsg || {};
    try {
      var lido = await Excel.run(async function (ctx) { var r = ctx.workbook.worksheets.getItem(aba(k)).getRange("L" + A0 + ":N" + A1).load("values,text"); await ctx.sync(); return { v: r.values, t: r.text }; });
      var certos = 0, ganhos = 0, errados = 0, novos = 0;
      lido.v.forEach(function (l, i) {
        var d = +l[0]; if (!(d >= 1 && d <= 10)) return;
        var key = k + "-" + d; if (st.res[key] != null) return;
        var D = MUNDO[k].ds[d - 1], bruto = String(lido.t[i][1]).trim(), quem = lerQuem(bruto, D), provaT = String(lido.t[i][2]).trim(), provaV = l[2];
        if (!bruto && !provaT) return;
        var sig = assinatura(bruto, provaT); if (st.ult[key] === sig) return;
        st.ult[key] = sig; novos++;
        var ok1 = quem === D.letra, ok2 = confereProva(D.fato, provaT, provaV);
        if (ok1 && ok2) {
          var p = Math.max(0, NOITES[k].pts - (st.err[key] || 0)); if (resta() <= 0) p = Math.ceil(p / 2);
          st.res[key] = p; certos++; ganhos += p;
        } else {
          st.err[key] = (st.err[key] || 0) + 1; errados++;
          st.ultMsg[key] = !quem ? (bruto ? "QUEM: use a letra (A, B, C ou D)" : "falta QUEM") : ok1 ? "QUEM certo, " + (NOITES[k].presenca ? "ENTRADA" : "PROVA") + " errada" : "QUEM errado";
          if (st.err[key] >= NOITES[k].pts) { st.res[key] = 0; st.arq[key] = 1; }
        }
      });
      salva();
      await pintaSituacao(k);
      msE.style.display = "";
      if (!novos) { msE.className = "msg"; msE.textContent = "Nada novo para julgar. Escreva QUEM e " + (NOITES[k].presenca ? "ENTRADA" : "PROVA") + " na tabela ACUSAÇÕES (só as linhas que mudaram são conferidas)."; }
      else {
        msE.className = "msg " + (errados ? "erro" : "ok");
        msE.textContent = (certos ? "✅ " + certos + " máscara(s) caíram (+" + ganhos + " pts). " : "") + (errados ? "✖ " + errados + " acusação(ões) errada(s): veja a coluna SITUAÇÃO. Cada erro custou 1 ponto." : "");
        PALCO.som(errados && !certos ? "erro" : "fim");
        if (certos) PALCO.celebra(document.getElementById("es"), "🎭 +" + ganhos, 1300);
      }
      if (feitos(k) === 10) depois(function () { noite(k); }, 1500);
    } catch (e) { msE.style.display = ""; msE.className = "msg erro"; msE.textContent = "Erro ao ler as acusações: " + e.message; }
    bt.disabled = false;
  }

  // ============================================================ BÔNUS: O LIVRO DE OURO
  async function montaOuro() {
    var nome = aba(8), O = MUNDO.ouro;
    await PALCO.aba(nome);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(nome);
      ws.showGridlines = false;
      [["A", 10], ["B", 50], ["C", 190], ["D", 150]].forEach(function (x) { ws.getRange(x[0] + ":" + x[0]).format.columnWidth = x[1]; });
      ws.getRange("A:H").format.font.name = "Segoe UI";
      var t = ws.getRange("B1:H3"); t.format.fill.color = "#3B2A05";
      ws.getRange("B1").values = [["📜 O LIVRO DE OURO · três temporadas de bailes"]]; ws.getRange("B1").format.font.size = 17; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#F2D27A";
      ws.getRange("1:1").format.rowHeight = 30;
      ws.getRange("B2").values = [[BONUS.txt]]; ws.getRange("B2").format.font.color = "#F3E9D2";
      ws.getRange("B3").values = [["Responda no PALCO. Errar custa " + BONUS.erro + " pontos."]]; ws.getRange("B3").format.font.color = "#E0C78A"; ws.getRange("B3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(5); } catch (e) {}
      var hd = ws.getRange("B5:D5"); hd.values = [["Nº", "CONVIDADO", "CHEGADA"]]; hd.format.fill.color = "#B8860B"; hd.format.font.color = "#FFFFFF"; hd.format.font.bold = true; hd.format.horizontalAlignment = "Center";
      var n = O.linhas.length, rg = ws.getRange("B6:D" + (5 + n));
      rg.values = O.linhas; rg.numberFormat = Array(n).fill(["General", "General", "General"]);
      borda(rg, "#E5D3A1"); ws.getRange("B6:B" + (5 + n)).format.horizontalAlignment = "Center";
      for (var i = 0; i < n; i += 2) ws.getRange("B" + (6 + i) + ":D" + (6 + i)).format.fill.color = "#FFF8E6";
      ws.getRange("D6").select();
      await ctx.sync();
    });
  }
  async function ouro() {
    PALCO.paraTudo(); tela++;
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("BÔNUS · <span>LIVRO DE OURO</span>") + '<div class="msg">Abrindo o Livro de Ouro...</div>';
    try {
      var existe = await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(aba(8)); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; });
      if (!existe) await montaOuro();
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var feito = st.bonus != null;
    var h = PALCO.topo("BÔNUS · <span>LIVRO DE OURO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">vale ' + BONUS.pts + " pts · erro −" + BONUS.erro + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + BONUS.cor + ';position:relative"><div class="tarefa" style="font-size:14px">' + esc(BONUS.txt) + "</div>" +
      (feito ? '<div class="msg ok">✅ Resolvido: ' + MUNDO.ouro.resp + " chegadas numa sexta-feira 13 (+" + st.bonus + " pts).</div>"
        : '<div class="linha"><input id="inB" inputmode="numeric" maxlength="3" placeholder="quantas?" style="flex:1"><button id="btB" style="flex:0 0 120px">CONFERIR</button></div><div class="msg" id="msB" style="display:none"></div>') +
      '<div class="estrelas" id="esB"></div></div><div class="linha"><button class="sec" id="btM">◄ NOITES</button><button class="sec" id="btR">↺ REMONTAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btR").onclick = async function () { this.disabled = true; await montaOuro(); ouro(); };
    var bt = document.getElementById("btB");
    if (bt) {
      var inp = document.getElementById("inB"); inp.onkeydown = function (e) { if (e.key === "Enter") bt.click(); };
      bt.onclick = function () {
        var ms = document.getElementById("msB"), v = parseInt(inp.value, 10); ms.style.display = "";
        if (isNaN(v) || String(v) === st.bUlt) { ms.className = "msg"; ms.textContent = "Digite um número novo."; return; }
        st.bUlt = String(v);
        if (v === MUNDO.ouro.resp) { var p = Math.max(0, BONUS.pts - BONUS.erro * st.bErr); if (resta() <= 0) p = Math.ceil(p / 2); st.bonus = p; salva(); PALCO.som("fim"); PALCO.celebra(document.getElementById("esB"), "📜 +" + p, 1300); depois(ouro, 1400); }
        else { st.bErr++; salva(); ms.className = "msg erro"; ms.textContent = "Não é esse número (−" + BONUS.erro + "). Uma chegada às 00:30 é de que dia? E o 13 que você viu era mesmo uma sexta?"; PALCO.som("erro"); }
      };
    }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    PALCO.paraTudo(); tela++;
    var p = pts(), m = medalha(p), n = Object.keys(st.res).filter(function (x) { return !st.arq[x]; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DO BAILE</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🎭") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + n + '/70</b><small>MÁSCARAS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (50 - p) + " pontos para o bronze.") + " Na reflexão: qual máscara quase te enganou, e como você percebeu?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO BAILE</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "layout", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "baile", pontos: p, dossies: st.res, erros: st.err, dicas: Object.keys(st.dicas), bonus: st.bonus } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
