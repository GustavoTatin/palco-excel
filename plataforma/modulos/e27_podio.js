// PALCO EXCEL · Encontro 27 · GRANDE FINAL: O PÓDIO DAS PROFISSÕES (versão pelo link)
// Arquétipo: APURAÇÃO OFICIAL (o resultado que aguenta recurso). Situação final do curso: o aluno é o apurador de uma olimpíada de profissões técnicas
// fictícia. Ele recebe as súmulas dos jurados numa Tabela, monta a apuração com as ferramentas do curso inteiro e o PALCO faz a CERIMÔNIA: lê o pódio
// que o aluno montou e chama os medalhistas. Depois chegam os RECURSOS (nota corrigida, jurado atrasado, competidor que entra, desclassificação) e a
// cerimônia se repete: só a apuração viva acompanha. A resposta aparece como o pódio (quem sobe e em que degrau) e a vaia quando o pódio está errado.
// Diferente da Estreia (E13): lá o aluno montava controles de uma fábrica dia a dia; aqui ele apura um campeonato e o PALCO contesta o resultado.
// Frase do jogo: o aluno apura a Olimpíada das Profissões para que o pódio certo suba em cada cerimônia, e só consegue se tratar a súmula bruta, calcular a
// nota oficial, desempatar pela regra, contar medalhas por UF, ligar o telão a um controle e proteger o que não pode mudar.
// Prova de esforço: OS RECURSOS. Em cada fase, depois da 1ª cerimônia o PALCO muda a Tabela três vezes (nota corrigida, linha nova, linha apagada,
// desclassificação, troca no controle) e chama a cerimônia de novo. Pódio digitado, intervalo fixo, média simples no lugar da oficial, desempate
// esquecido ou desclassificado no pódio caem no primeiro recurso que mexe nisso.
// Armadilhas: espaços e maiúsculas nos nomes, nota escrita como texto, média com os extremos, empate decidido pela ordem da lista, medalha contada
// por competidor e não por UF, telão preso a uma ocupação, desclassificado que continua no quadro, colunas novas dentro da Tabela do PALCO.
// Segredo: O DIÁRIO DA IA (o registro de onde a IA ajudou e como cada resposta foi conferida, como pede o regulamento da final).
//
// Mediação (Feuerstein): meta de cada fase em 1 frase (intencionalidade); a olimpíada e as famílias na arquibancada (significado); uma linha "no trabalho"
// por fase (transcendência); exemplo resolvido + ficha antes da cerimônia (competência); a pista e cada vaia fazem PERGUNTA e mostram o recurso que
// derrubou o pódio, o que ele devia mostrar e o que mostrou (regulação).
// SENAI SP · capacidades técnicas: Tabela, limpeza de texto (ARRUMAR, PRI.MAIÚSCULA, VALOR), ÚNICO, MÉDIASE, SOMASES/MÁXIMOSES/MÍNIMOSES/CONT.SES,
// MÉDIA.INTERNA, CLASSIFICARPOR com várias chaves, PEGAR, ESCOLHERCOLS, EMPILHARH, FILTRO, controle de formulário, proteção de planilha e registro de IA.
// Socioemocionais: responsabilidade com o resultado (um pódio errado é uma injustiça), atenção a detalhes, organização, ética no uso de IA, autonomia.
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
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function br(x, d) { var s = Number(x).toFixed(d == null ? 2 : d).split("."); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "."); return s.join(","); }

// ---------------------------------------------------------------- o mundo
var NOMES = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gabi", "Hugo", "Íris", "João", "Kátia", "Lucas", "Marta", "Nina", "Otávio", "Paula", "Rafa", "Sara", "Tiago", "Vera", "Wagner", "Yara", "Zeca", "Bianca", "Caio", "Duda", "Enzo", "Flávia", "Gil", "Lia", "Mauro", "Noel", "Olga", "Pedro", "Rui", "Selma"];
var SOBRE = ["Souza", "Lima", "Rocha", "Alves", "Costa", "Dias", "Melo", "Pires", "Reis", "Ramos", "Neves", "Barros", "Freitas", "Moura", "Prado", "Teles", "Viana", "Lopes"];
var UFS = ["SP", "MG", "RJ", "PR", "SC", "RS", "BA", "PE", "CE", "GO", "DF", "AM"];
var OCUP = ["Mecatrônica", "Soldagem", "Manufatura Aditiva", "Eletricidade Predial", "Desenvolvimento Web", "Usinagem CNC", "Refrigeração", "Cozinha Profissional", "Marcenaria", "Robótica Móvel"];
var ABAS = [null, "DIA 1 APURAÇÃO", "DIA 2 FICHA SUJA", "DIA 3 NOTA OFICIAL", "DIA 4 DESEMPATE", "DIA 5 QUADRO", "DIA 6 TELÃO", "DIA 7 ENCERRAMENTO", "DIÁRIO IA"];
var TB = [null, "tbDia1", "tbDia2", "tbDia3", "tbDia4", "tbDia5", "tbDia6", "tbDia7"], TBDESC = "tbDesc";
var COLS = [null, ["COMPETIDOR", "UF", "JURADO", "NOTA"], ["COMPETIDOR", "UF", "JURADO", "NOTA"], ["COMPETIDOR", "UF", "JURADO", "NOTA"], ["COMPETIDOR", "UF", "NOTA", "CRÍTICO", "TEMPO"],
  ["OCUPAÇÃO", "COMPETIDOR", "UF", "NOTA"], ["OCUPAÇÃO", "COMPETIDOR", "UF", "NOTA"], ["OCUPAÇÃO", "COMPETIDOR", "UF", "JURADO", "NOTA"]];
var PODIO = [null, ["COMPETIDOR", "MÉDIA"], ["COMPETIDOR", "MÉDIA"], ["COMPETIDOR", "NOTA OFICIAL"], ["COMPETIDOR", "NOTA"], ["UF", "OURO", "PRATA", "BRONZE"], ["COMPETIDOR", "NOTA"], ["UF", "OURO", "PRATA", "BRONZE"]];
function L_(c) { var s = ""; while (c > 0) { var m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; }
function pessoas(g, n) { var nm = g.emb(NOMES.slice()), sb = g.emb(SOBRE.slice()); return serie(n, function (i) { return nm[i] + " " + sb[i % sb.length]; }); }
// o nome do jeito que o jurado escreveu (fase 2 e 7)
function sujo(g, nome) { var v = g.ent(0, 4); if (v === 0) return nome; if (v === 1) return "  " + nome; if (v === 2) return nome.toUpperCase(); if (v === 3) return nome.toLowerCase().replace(" ", "   "); return nome.replace(" ", "  ") + " "; }
function notaTxt(g, x) { var v = g.ent(0, 2); return v === 0 ? x : v === 1 ? String(x).replace(".", ",") : " " + String(x).replace(".", ",") + " "; }
function limpo(t) { return String(t).trim().replace(/\s+/g, " ").toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }); }
function valNota(v) { return typeof v === "number" ? v : parseFloat(String(v).trim().replace(",", ".")); }

// ---------------------------------------------------------------- a verdade (o que o pódio TEM que mostrar), calculada aqui com os dados do momento
function mediaSem(L) { var s = L.reduce(function (a, b) { return a + b; }, 0); return (s - Math.max.apply(null, L) - Math.min.apply(null, L)) / (L.length - 2); }
function porPessoa(linhas, iNome, iNota, limpa) { var o = {}, ord = []; linhas.forEach(function (l) { var n = limpa ? limpo(l[iNome]) : l[iNome]; if (!o[n]) { o[n] = []; ord.push(n); } o[n].push(valNota(l[iNota])); }); return { o: o, ord: ord }; }
function ranking(lista, chaves) { return lista.slice().sort(function (a, b) { for (var i = 0; i < chaves.length; i++) { var k = chaves[i], x = a[k[0]], y = b[k[0]]; if (x !== y) return k[1] * (x < y ? -1 : 1); } return 0; }); }
function medalhas(linhas, iOc, iNome, iUF, nota) { // nota: função(linha ou grupo) → nota final por competidor
  var porOc = {}; linhas.forEach(function (c) { (porOc[c.oc] = porOc[c.oc] || []).push(c); });
  var q = {}; UFS.forEach(function (u) { q[u] = [0, 0, 0]; });
  Object.keys(porOc).forEach(function (oc) { ranking(porOc[oc], [["nota", -1]]).slice(0, 3).forEach(function (c, i) { q[c.uf][i]++; }); });
  var L = Object.keys(q).filter(function (u) { return q[u][0] + q[u][1] + q[u][2] > 0; }).map(function (u) { return { uf: u, o: q[u][0], p: q[u][1], b: q[u][2] }; });
  return ranking(L, [["o", -1], ["p", -1], ["b", -1], ["uf", 1]]).slice(0, 3).map(function (x) { return [x.uf, x.o, x.p, x.b]; });
}
function quadro7(D, media) { var L = D.linhas, des = D.desc.map(limpo), g = {};
  L.forEach(function (l) { var n = limpo(l[1]); if (des.indexOf(n) >= 0) return; var key = l[0] + "|" + n; (g[key] = g[key] || { oc: l[0], n: n, uf: l[2], v: [] }).v.push(valNota(l[4])); });
  return medalhas(Object.keys(g).map(function (k2) { var x = g[k2]; return { oc: x.oc, n: x.n, uf: x.uf, nota: media(x.v) }; })); }
function semEmpateM(D, media) { var des = D.desc.map(limpo), g = {}, vis = {}; // sem empate dentro da ocupação para uma média qualquer (a do aluno que erra a regra)
  D.linhas.forEach(function (l) { var n = limpo(l[1]); if (des.indexOf(n) >= 0) return; var key = l[0] + "|" + n; (g[key] = g[key] || []).push(valNota(l[4])); });
  return Object.keys(g).every(function (key) { var kk = key.split("|")[0] + "|" + Math.round(media(g[key]) * 100); if (vis[kk]) return false; vis[kk] = 1; return true; }); }
function verdade(k, D) {
  var L = D.linhas;
  if (k <= 3) return medias(k, L).slice(0, 3).map(function (x) { return [x.n, x.m]; });
  if (k === 4) return ranking(L.map(function (l) { return { n: l[0], nota: l[2], c: l[3], t: l[4] }; }), [["nota", -1], ["c", -1], ["t", 1]]).slice(0, 3).map(function (x) { return [x.n, x.nota]; });
  if (k === 5) return medalhas(L.map(function (l) { return { oc: l[0], n: l[1], uf: l[2], nota: l[3] }; }));
  if (k === 6) { var oc = D.lista[D.sel - 1]; return ranking(L.filter(function (l) { return l[0] === oc; }).map(function (l) { return { n: l[1], nota: l[3] }; }), [["nota", -1]]).slice(0, 3).map(function (x) { return [x.n, x.nota]; }); }
  if (k === 7) return quadro7(D, mediaSem);
  return [];
}
// ---------------------------------------------------------------- os dados de cada dia (por aluno e tentativa) e os 3 recursos
// recurso: { d: texto do locutor, ops: [ {set:[linha, coluna, valor]} | {add:[valores]} | {del: linha} | {desc: nome} | {sel: índice} ] }
function aplicaJS(D, r) {
  r.ops.forEach(function (op) {
    if (op.set) D.linhas[op.set[0]][op.set[1]] = op.set[2];
    else if (op.add) D.linhas.push(op.add.slice());
    else if (op.del != null) D.linhas.splice(op.del, 1);
    else if (op.desc) D.desc.push(op.desc);
    else if (op.sel) D.sel = op.sel;
  });
}
function semEmpate(k, D) { // os 4 primeiros (ou o critério inteiro) sem empate, para o pódio ser um só
  if (k <= 3) { var P = porPessoa(D.linhas, 0, 3, k === 2), ms = P.ord.map(function (n) { var v = P.o[n]; return Math.round((k === 3 ? mediaSem(v) : v.reduce(function (a, b) { return a + b; }, 0) / v.length) * 1000); }).sort(function (a, b) { return b - a; }); return ms[0] > ms[1] && ms[1] > ms[2] && ms[2] > ms[3]; }
  if (k === 4) { var ks = D.linhas.map(function (l) { return l[2] + "|" + l[3] + "|" + l[4]; }); return ks.every(function (x, i) { return ks.indexOf(x) === i; }); }
  if (k === 5 || k === 6) { var by = {}; return D.linhas.every(function (l) { var key = l[0] + "|" + l[3]; if (by[key]) return false; by[key] = 1; return true; }); }
  if (k === 7) { var g = {}; D.linhas.forEach(function (l) { var key = l[0] + "|" + limpo(l[1]); (g[key] = g[key] || []).push(valNota(l[4])); }); var vis = {};
    return Object.keys(g).every(function (key) { var m = Math.round(mediaSem(g[key]) * 1000), kk = key.split("|")[0] + "|" + m; if (vis[kk]) return false; vis[kk] = 1; return true; }); }
  return true;
}
function nomeL(k, l) { return k === 2 ? limpo(l[0]) : l[0]; }
function medias(k, linhas) { var P = porPessoa(linhas, 0, 3, k === 2); return ranking(P.ord.map(function (n) { var v = P.o[n]; return { n: n, m: k === 3 ? mediaSem(v) : v.reduce(function (a, b) { return a + b; }, 0) / v.length }; }), [["m", -1]]); }
function podioTxt(k, D) { return JSON.stringify(verdade(k, D).map(function (x) { return x.map(function (z) { return typeof z === "number" ? Math.round(z * 1000) : z; }); })); }
function dia(k, U, tent) {
  for (var tt = 0; tt < 60; tt++) {
    var g = Sorte("PODIO27|" + U + "|" + k + "|" + tent + "|" + tt), D = { k: k, linhas: [], desc: [], rec: [] }, ok = true;
    if (k <= 3) {
      var nJ = k === 3 ? 5 : 3, P = pessoas(g, 7), uf = P.map(function () { return g.um(UFS); }), tx = function (v) { return k === 2 ? String(v) : v; };
      P.forEach(function (p, i) { for (var j = 0; j < nJ; j++) D.linhas.push([k === 2 ? sujo(g, p) : p, uf[i], "J" + (j + 1), k === 3 && j === 0 ? g.ent(40, 99) : g.ent(60, 99)]); });
      if (k === 2) D.linhas.forEach(function (l) { l[3] = notaTxt(g, l[3] + (g.r() < 0.3 ? 0.5 : 0)); });
      g.emb(D.linhas);
      if (!semEmpate(k, D)) continue;
      // cada recurso tem que MUDAR o pódio (assim o pódio digitado e o intervalo fixo caem): testa as opções e fica com a primeira que muda
      var D2 = copia(D), muda = function (T) { return podioTxt(k, T) !== podioTxt(k, D2) && semEmpate(k, T); }, escolhe = function (ops) { for (var i = 0; i < ops.length; i++) { var T = copia(D2); aplicaJS(T, ops[i]); if (muda(T)) return ops[i]; } return null; };
      var q4 = medias(k, D2.linhas)[3].n, o1 = escolhe(D2.linhas.map(function (l, i) { return nomeL(k, l) === q4 ? { ops: [{ set: [i, 3, tx(99)] }], j: l[2] } : null; }).filter(Boolean));
      if (!o1) continue;
      D.rec.push({ d: "O jurado " + o1.j + " corrigiu a nota de " + q4 + " para 99.", ops: o1.ops }); aplicaJS(D2, o1);
      var c2 = []; verdade(k, D2).forEach(function (x) { var l0 = D2.linhas.find(function (l) { return nomeL(k, l) === x[0]; }); [41, 99, 55].forEach(function (v) { c2.push({ ops: [{ add: [k === 2 ? sujo(g, x[0]) : x[0], l0[1], "J" + (nJ + 1), tx(v)] }], n: x[0], v: v }); }); });
      var o2 = escolhe(c2); if (!o2) continue;
      D.rec.push({ d: "Chegou atrasada a súmula do jurado J" + (nJ + 1) + " para " + o2.n + ": nota " + o2.v + ".", ops: o2.ops }); aplicaJS(D2, o2);
      var lid = verdade(k, D2)[0][0], o3 = escolhe(D2.linhas.map(function (l, i) { return nomeL(k, l) === lid && l[2] !== "J" + (nJ + 1) ? { ops: [{ set: [i, 3, tx(50)] }], j: l[2] } : null; }).filter(Boolean));
      if (!o3) continue;
      D.rec.push({ d: "Recurso aceito: a nota do jurado " + o3.j + " para " + lid + " passa a 50.", ops: o3.ops }); aplicaJS(D2, o3);
      if (k === 3) { var D3 = copia(D), simples = function (DD) { return medias(1, DD.linhas).slice(0, 3).map(function (x) { return x.n; }).join("|"); };
        ok = false; for (var s = 0; s < 4; s++) { if (s) aplicaJS(D3, D.rec[s - 1]); if (simples(D3) !== verdade(3, D3).map(function (x) { return x[0]; }).join("|")) ok = true; } }
    } else if (k === 4) {
      var P4 = pessoas(g, 8), base = g.ent(78, 86);
      P4.forEach(function (p, i) { D.linhas.push([p, g.um(UFS), base + [6, 4, 4, 4, 2, 1, 0, -3][i], g.ent(60, 99), g.ent(120, 240)]); });
      // empate na nota no 2º lugar: decide o CRÍTICO; e dois com o mesmo crítico: decide o TEMPO
      D.linhas[2][3] = D.linhas[3][3]; if (D.linhas[2][4] === D.linhas[3][4]) D.linhas[2][4]++;
      g.emb(D.linhas);
      var D5 = copia(D), idx = function (n) { return D5.linhas.findIndex(function (l) { return l[0] === n; }); };
      var t1 = verdade(4, D5); D.rec.push({ d: "Revisão do critério crítico: " + t1[1][0] + " perde 15 pontos no CRÍTICO.", ops: [{ set: [idx(t1[1][0]), 3, D5.linhas[idx(t1[1][0])][3] - 15] }] }); aplicaJS(D5, D.rec[0]);
      var t2 = verdade(4, D5), pl = pessoas(Sorte("tard|" + U + tent + tt), 12)[11]; D.rec.push({ d: "Entra a súmula atrasada de " + pl + ", com a mesma nota de " + t2[0][0] + " e o mesmo crítico, mas 1 minuto a menos.", ops: [{ add: [pl, g.um(UFS), t2[0][1], D5.linhas[idx(t2[0][0])][3], D5.linhas[idx(t2[0][0])][4] - 1] }] }); aplicaJS(D5, D.rec[1]);
      var t3 = verdade(4, D5); D.rec.push({ d: t3[2][0] + " foi desclassificado(a) por segurança: a linha sai da súmula.", ops: [{ del: idx(t3[2][0]) }] }); aplicaJS(D5, D.rec[2]);
      var D6 = copia(D); for (var s3 = 0; s3 < 4; s3++) { if (s3) aplicaJS(D6, D.rec[s3 - 1]); if (!semEmpate(4, D6)) ok = false; }
    } else if (k === 5 || k === 6) {
      var ocs = g.emb(OCUP.slice()).slice(0, k === 5 ? 4 : 5), ufs = g.emb(UFS.slice()).slice(0, 6), Pq = pessoas(g, 36), c = 0;
      ocs.forEach(function (oc) { for (var j = 0; j < 5; j++) D.linhas.push([oc, Pq[c++ % 36], g.um(ufs), g.ent(60, 99)]); });
      g.emb(D.linhas);
      if (k === 6) { D.lista = ocs.slice(); D.sel = 1; var ord = g.emb([2, 3, 4, 5]); D.rec = ord.slice(0, 3).map(function (sx) { return { d: "O diretor de imagem trocou o telão para " + ocs[sx - 1] + ".", ops: [{ sel: sx }] }; }); }
      else {
        var nova = g.emb(OCUP.filter(function (o) { return ocs.indexOf(o) < 0; })), add1 = serie(5, function () { return [nova[0], Pq[c++ % 36], g.um(ufs), g.ent(60, 99)]; });
        D.rec.push({ d: "Terminou a prova de " + nova[0] + ": cinco linhas novas na súmula.", ops: add1.map(function (l) { return { add: l }; }) });
        var D7 = copia(D); aplicaJS(D7, D.rec[0]); var lid1 = ranking(D7.linhas.filter(function (l) { return l[0] === ocs[0]; }).map(function (l, i) { return { l: l, nota: l[3] }; }), [["nota", -1]]);
        var iq = D7.linhas.indexOf(lid1[3].l); D.rec.push({ d: "Recurso aceito em " + ocs[0] + ": " + lid1[3].l[1] + " passa a 100.", ops: [{ set: [iq, 3, 100] }] }); aplicaJS(D7, D.rec[1]);
        var add2 = serie(5, function () { return [nova[1], Pq[c++ % 36], g.um(ufs), g.ent(60, 99)]; }); D.rec.push({ d: "Terminou a prova de " + nova[1] + ".", ops: add2.map(function (l) { return { add: l }; }) });
      }
      var D8 = copia(D); for (var s4 = 0; s4 < 4; s4++) { if (s4) aplicaJS(D8, D.rec[s4 - 1]); if (!semEmpate(k, D8)) ok = false; }
      if (k === 5) { var D9 = copia(D), vs = []; for (var s5 = 0; s5 < 4; s5++) { if (s5) aplicaJS(D9, D.rec[s5 - 1]); var V5 = verdade(5, D9); if (V5.length < 3) ok = false; vs.push(JSON.stringify(V5)); } if (vs[0] === vs[1]) ok = false; }
    } else if (k === 7) {
      var oc7 = g.emb(OCUP.slice()).slice(0, 4), uf7 = g.emb(UFS.slice()).slice(0, 6), P7 = pessoas(g, 20), c7 = 0, quem = [];
      oc7.forEach(function (oc) { for (var j = 0; j < 5; j++) { var p = P7[c7++], u = g.um(uf7); quem.push([oc, p, u]); for (var jj = 0; jj < 5; jj++) D.linhas.push([oc, sujo(g, p), u, "J" + (jj + 1), notaTxt(g, g.ent(55, 99))]); } });
      g.emb(D.linhas);
      var DA = copia(D), med = verdade(7, DA);
      var campeao = (function () { var gg = {}; DA.linhas.forEach(function (l) { var key = l[0] + "|" + limpo(l[1]); (gg[key] = gg[key] || { n: limpo(l[1]), uf: l[2], oc: l[0], v: [] }).v.push(valNota(l[4])); }); var L7 = Object.keys(gg).map(function (x) { return gg[x]; }).filter(function (x) { return x.uf === med[0][0]; }); return ranking(L7.map(function (x) { return { n: x.n, m: mediaSem(x.v) }; }), [["m", -1]])[0].n; })();
      D.rec.push({ d: "Doping de ferramenta: " + campeao + " foi desclassificado(a). O nome entra na tabela DESCLASSIFICADOS.", ops: [{ desc: "  " + campeao.toUpperCase() + " " }] }); aplicaJS(DA, D.rec[0]);
      var ii = DA.linhas.findIndex(function (l) { return limpo(l[1]) === quem[3][1] && l[3] === "J2"; });
      D.rec.push({ d: "O jurado J2 corrigiu a nota de " + quem[3][1] + " em " + quem[3][0] + " para 100.", ops: [{ set: [ii, 4, "100"] }] }); aplicaJS(DA, D.rec[1]);
      var ocn = OCUP.filter(function (o) { return oc7.indexOf(o) < 0; })[0], adds = [];
      for (var j2 = 0; j2 < 4; j2++) { var p7 = pessoas(Sorte("n7|" + U + tent + tt + j2), 30)[25 + j2], u7 = g.um(uf7); for (var jj2 = 0; jj2 < 5; jj2++) adds.push({ add: [ocn, sujo(g, p7), u7, "J" + (jj2 + 1), notaTxt(g, g.ent(55, 99))] }); }
      D.rec.push({ d: "Terminou a prova de " + ocn + ": vinte linhas novas (quatro competidores, cinco jurados).", ops: adds });
      var DB = copia(D); for (var s6 = 0; s6 < 4; s6++) { if (s6) aplicaJS(DB, D.rec[s6 - 1]); if (!semEmpate(7, DB)) ok = false; }
      var DC = copia(D), v7 = []; for (var s7 = 0; s7 < 4; s7++) { if (s7) aplicaJS(DC, D.rec[s7 - 1]); var V7 = verdade(7, DC); if (V7.length < 3) ok = false; v7.push(JSON.stringify(V7)); } if (v7[0] === v7[1]) ok = false;
      var DE = copia(D), difere = false, simples = function (v) { return v.reduce(function (a, b) { return a + b; }, 0) / v.length; };
      for (var s8 = 0; s8 < 4; s8++) { if (s8) aplicaJS(DE, D.rec[s8 - 1]); if (JSON.stringify(quadro7(DE, simples)) !== JSON.stringify(quadro7(DE, mediaSem)) && semEmpateM(DE, simples)) difere = true; } if (!difere) ok = false;
    }
    if (ok) return D;
  }
  return D;
}

// ---------------------------------------------------------------- ficha, fases, mediação
var FICHA = [null,
  [["podio", "O pódio certo na cerimônia e nos 3 recursos", 1], ["vivo", "Pódio com fórmulas (nada digitado)", 1], ["tabela", "Contas que leem a Tabela inteira (o recurso que acrescenta linha entra sozinho)", 0], ["prim", "Certo na 1ª cerimônia", 0]],
  [["podio", "O pódio certo, com os nomes limpos (ex.: Ana Souza), nos 3 recursos", 1], ["vivo", "Pódio com fórmulas (nada digitado)", 1], ["tabela", "Contas que leem a Tabela inteira", 0], ["prim", "Certo na 1ª cerimônia", 0]],
  [["podio", "O pódio pela nota oficial (sem a maior e a menor nota) nos 3 recursos", 1], ["vivo", "Pódio com fórmulas (nada digitado)", 1], ["tabela", "Contas que leem a Tabela inteira", 0], ["prim", "Certo na 1ª cerimônia", 0]],
  [["podio", "O pódio com o desempate do regulamento (nota, crítico, tempo) nos 3 recursos", 1], ["vivo", "Pódio com fórmulas (nada digitado)", 1], ["tabela", "Contas que leem a Tabela inteira", 0], ["prim", "Certo na 1ª cerimônia", 0]],
  [["podio", "O quadro de medalhas por UF (os 3 primeiros) certo nos 3 recursos", 1], ["vivo", "Quadro com fórmulas ou dinâmica (nada digitado)", 1], ["tabela", "Contas que leem a Tabela inteira", 0], ["prim", "Certo na 1ª cerimônia", 0]],
  [["podio", "O telão acompanha a ocupação escolhida em C3 nas 3 trocas", 1], ["vivo", "Telão com fórmulas (nada digitado)", 1], ["protege", "Planilha protegida com C3 desbloqueada (o controle continua funcionando)", 0], ["prim", "Certo na 1ª cerimônia", 0]],
  [["podio", "O quadro final certo (limpeza, nota oficial, desclassificados) nos 3 recursos", 1], ["vivo", "Quadro com fórmulas ou dinâmica (nada digitado)", 1], ["tabela", "Contas que leem as duas Tabelas inteiras", 0], ["prim", "Certo na 1ª cerimônia", 0]],
  [["diario", "Aba DIÁRIO IA com a Tabela tbDiario e pelo menos 3 registros completos", 1], ["conferi", "Em cada registro, COMO CONFERI explica a conferência (20 caracteres ou mais)", 1]]];
var FASES = [null,
  { nome: "A APURAÇÃO", ic: "📋", cor: "#1F3A5F", quem: "A Coordenadora da Olimpíada",
    regra: "Nota de cada competidor = média das notas dos jurados. Em J7:K9, o pódio: nome e média do 1º, 2º e 3º, do maior para o menor. Não mexa na Tabela tbDia1: as contas ficam a partir da coluna O.",
    brief: "Bem-vindo à Olimpíada das Profissões! Os jurados entregam as súmulas linha a linha, e você é o apurador. A cerimônia começa assim que você apertar o botão, e os recursos chegam logo depois: o pódio tem que mudar sozinho.",
    ex: ["Uma súmula com NOME e PONTOS, várias linhas por pessoa (Tabela tbEx).", "O7 =ÚNICO(tbEx[NOME]) · P7 =MÉDIASE(tbEx[NOME];O7#;tbEx[PONTOS]) · J7 =PEGAR(CLASSIFICARPOR(EMPILHARH(O7#;P7#);P7#;-1);3)", "ÚNICO lista quem competiu; MÉDIASE faz a média de cada um; CLASSIFICARPOR ordena pela média (−1 = do maior para o menor) e PEGAR fica com os 3 primeiros. Tudo lê a Tabela inteira: linha nova entra sozinha."],
    trab: "No trabalho: apurar avaliações (fornecedores, candidatos, projetos) com notas de várias pessoas." },
  { nome: "A FICHA SUJA", ic: "🧽", cor: "#117A65", quem: "A Coordenadora da Olimpíada",
    regra: "Os jurados escreveram os nomes do jeito deles (espaços a mais, MAIÚSCULAS) e algumas notas como texto (\"85,5\"). O pódio em J7:K9 mostra o nome limpo (Ana Souza) e a média certa.",
    brief: "Hoje as súmulas vieram à mão e digitadas às pressas. A mesma pessoa aparece de três jeitos, e algumas notas viraram texto. O telão não pode mostrar \"  ana   SOUZA\".",
    ex: ["Uma lista com \"  ana  souza\", \"ANA SOUZA\" e a nota \"8,5\" como texto.", "Q7 =PRI.MAIÚSCULA(ARRUMAR(tbEx[NOME])) · R7 =VALOR(tbEx[PONTOS]) · O7 =ÚNICO(Q7#) · P7 =MÉDIASE(Q7#;O7#;R7#)", "ARRUMAR tira os espaços a mais, PRI.MAIÚSCULA deixa só a 1ª letra de cada nome maiúscula e VALOR transforma o texto \"8,5\" em número. Limpe antes de contar."],
    trab: "No trabalho: juntar planilhas que várias pessoas preencheram, cada uma do seu jeito." },
  { nome: "A NOTA OFICIAL", ic: "⚖️", cor: "#7D3C98", quem: "O Chefe dos Jurados",
    regra: "Regulamento da final: a nota oficial de cada competidor descarta a MAIOR e a MENOR nota dos jurados e faz a média do resto. Pódio em J7:K9 (nome e nota oficial).",
    brief: "Um jurado muito bonzinho ou muito bravo não pode decidir a medalha. Por isso a nota oficial joga fora a maior e a menor nota de cada competidor. A média simples vai dar outro pódio: cuidado.",
    ex: ["Notas de uma pessoa: 70, 85, 88, 90, 40.", "(SOMA − MÁXIMO − MÍNIMO) ÷ (quantidade − 2) = (373 − 90 − 40) ÷ 3 = 81  ·  com várias pessoas: SOMASES, MÁXIMOSES, MÍNIMOSES e CONT.SES com o critério O7#", "A conta com SOMASES, MÁXIMOSES, MÍNIMOSES e CONT.SES vale com 5 ou 6 notas (jurado atrasado). MÉDIA.INTERNA(notas;0,4) faz o mesmo para a lista de UMA pessoa (corta uma nota de cada ponta com 5 ou 6 notas)."],
    trab: "No trabalho: avaliação com banca, licitação com várias propostas, média de medições descartando os extremos." },
  { nome: "O DESEMPATE", ic: "🎯", cor: "#B9770E", quem: "O Chefe dos Jurados",
    regra: "A Tabela já traz a NOTA final, o CRÍTICO (nota dos critérios críticos) e o TEMPO (min). Desempate do regulamento: maior NOTA; empatou, maior CRÍTICO; empatou de novo, menor TEMPO. Pódio em J7:K9 (nome e nota).",
    brief: "Empate na final é comum, e o regulamento decide: primeiro a nota, depois os critérios críticos, depois quem terminou mais rápido. Quem ordena só pela nota deixa a ordem da lista decidir a medalha.",
    ex: ["Três pessoas com nota 90: críticos 80, 85 e 85; tempos 200, 190 e 180 min.", "=PEGAR(ESCOLHERCOLS(CLASSIFICARPOR(tbEx;tbEx[NOTA];-1;tbEx[CRÍTICO];-1;tbEx[TEMPO];1);1;3);3)", "CLASSIFICARPOR aceita várias chaves em ordem: −1 é do maior para o menor, 1 do menor para o maior. ESCOLHERCOLS fica só com o nome (coluna 1) e a nota (coluna 3)."],
    trab: "No trabalho: classificação de processo seletivo, ranking de vendedores com critério de desempate, fila de prioridade." },
  { nome: "O QUADRO DE MEDALHAS", ic: "🏅", cor: "#922B21", quem: "A Coordenadora da Olimpíada",
    regra: "Várias ocupações: em cada uma, 1º lugar = OURO, 2º = PRATA, 3º = BRONZE. Em J7:M9, os 3 primeiros estados do quadro (UF, OURO, PRATA, BRONZE), ordenados por ouros, depois pratas, depois bronzes (empate total: UF em ordem alfabética).",
    brief: "A imprensa quer o quadro de medalhas por estado. Cada ocupação dá três medalhas, e o quadro ordena pelos ouros, como nas Olimpíadas. Novas provas terminam durante a cerimônia.",
    ex: ["Em cada ocupação, a posição de cada um: quantos da mesma ocupação têm nota maior, mais 1.", "Q7 =CONT.SES(tbEx[OCUP];tbEx[OCUP];tbEx[NOTA];\">\"&tbEx[NOTA])+1 · R7 =ÚNICO(tbEx[UF]) · S7 =CONT.SES(tbEx[UF];R7#;Q7#;1) (prata: 2; bronze: 3) · J7 =PEGAR(CLASSIFICARPOR(EMPILHARH(R7#;S7#;T7#;U7#);S7#;-1;T7#;-1;U7#;-1;R7#;1);3)", "A posição dentro da ocupação é a chave: com ela, ouro é CONT.SES(UF; R7#; posição; 1). Uma tabela dinâmica com a posição também serve, desde que leia a Tabela."],
    trab: "No trabalho: consolidar resultados por região, filial ou equipe a partir das linhas de cada evento." },
  { nome: "O TELÃO", ic: "📺", cor: "#145A32", quem: "O Diretor de Imagem",
    regra: "Insira uma Caixa de Combinação (controle de formulário) com as ocupações de Q7:Q11 e vínculo em C3. Em J7:K9, o pódio da ocupação escolhida (nome e nota). Desejável: proteja a planilha deixando C3 desbloqueada.",
    brief: "O telão da arena mostra o pódio da prova que o diretor escolher no controle. Ele vai trocar a ocupação três vezes durante a cerimônia. E a planilha do telão fica protegida: só o controle mexe nela.",
    ex: ["Uma lista de 5 provas em Q7:Q11 e o número da prova escolhida em C3 (o vínculo do controle).", "=LET(o;ÍNDICE(Q7:Q11;C3); f;FILTRO(tbEx;tbEx[OCUP]=o); PEGAR(ESCOLHERCOLS(CLASSIFICAR(f;4;-1);2;4);3))", "O controle escreve o NÚMERO da opção em C3; ÍNDICE transforma o número no nome. Para proteger: Formatar Células › Proteção › desmarque Bloqueada em C3, depois Revisão › Proteger Planilha."],
    trab: "No trabalho: painel de indicadores em que o gestor escolhe a filial ou o mês e nada mais pode ser alterado." },
  { nome: "A CERIMÔNIA DE ENCERRAMENTO", ic: "🏆", cor: "#7D6608", quem: "A Coordenadora da Olimpíada",
    regra: "Tudo junto: súmula suja (nomes e notas), nota oficial sem a maior e a menor, medalhas por ocupação, a Tabela tbDesc com os DESCLASSIFICADOS (não contam), e em J7:M9 os 3 primeiros estados do quadro final (UF, OURO, PRATA, BRONZE).",
    brief: "A cerimônia de encerramento! Todas as regras valem ao mesmo tempo, e um campeão pode ser desclassificado no meio da festa. O quadro final tem que estar certo diante de todo mundo.",
    ex: ["A súmula longa: OCUPAÇÃO, COMPETIDOR (sujo), UF, JURADO, NOTA (texto).", "limpar (Q, R) → competidores únicos por ocupação (ÚNICO de EMPILHARH) → nota oficial (SOMASES − MÁXIMOSES − MÍNIMOSES) → fora os desclassificados (FILTRO com ÉERRO(CORRESP(…))) → posição na ocupação → medalhas por UF → PEGAR 3", "Faça por partes, em colunas de apoio a partir de O, e confira cada parte antes de juntar. É a hora de usar tudo o que o curso ensinou (e, se usar IA, registrar no Diário)."],
    trab: "No trabalho: o relatório oficial de fechamento, que junta várias regras e vai ser contestado." },
  { nome: "O DIÁRIO DA IA", ic: "📓", cor: "#4A235A", quem: "A Coordenadora da Olimpíada",
    regra: "Segredo: crie a aba DIÁRIO IA com a Tabela tbDiario (colunas ETAPA, O QUE PEDI À IA, COMO CONFERI) e pelo menos 3 registros completos de onde uma IA ajudou na final e como você conferiu a resposta.",
    brief: "O regulamento da final permite IA, desde que fique registrado onde ela ajudou e como o apurador conferiu. Sem registro, a ajuda vira suspeita. Com registro, vira método.",
    ex: ["ETAPA: Dia 3 · O QUE PEDI: fórmula da média sem a maior e a menor · COMO CONFERI:", "\"Testei com as notas de uma pessoa à mão (70, 85, 88, 90, 40 = 81) e comparei com a fórmula; testei também com 6 notas.\"", "Registro bom diz o que foi pedido (sem dados reais de pessoas) e como a resposta foi provada: boneco, 2ª solução, conta à mão."],
    trab: "No trabalho: deixar rastreável o que foi feito com ajuda de IA num relatório que outras pessoas vão usar." }];
var VALOR = [0, 40, 45, 50, 55, 60, 60, 80], PISTA = 10, BONUS = 30, DURACAO = 90 * 60;
var TOTAL = VALOR.reduce(function (s, x) { return s + x; }, 0) + BONUS; // 420
var MEDALHAS = [[350, "🥇 OURO", 3], [260, "🥈 PRATA", 2], [150, "🥉 BRONZE", 1]];
var PISTAS = [null,
  "Coordenadora: \"O seu pódio muda quando você troca uma nota na Tabela? Se não muda, ele foi digitado ou lê um intervalo que não cresce?\"",
  "Coordenadora: \"Quantas vezes a mesma pessoa aparece na sua lista de nomes? O que ARRUMAR e PRI.MAIÚSCULA fazem com \"  ana   SOUZA\"? E a nota \"85,5\" é número?\"",
  "Chefe dos Jurados: \"Na sua conta, a maior e a menor nota de cada competidor ficaram de fora? E quando chega a 6ª nota, a divisão ainda está certa?\"",
  "Chefe dos Jurados: \"Quando duas notas empatam, quem decide no seu pódio: o regulamento ou a ordem da lista? Em que ordem estão as chaves do CLASSIFICARPOR?\"",
  "Coordenadora: \"Você contou medalhas por competidor ou por UF? Como o seu quadro sabe quem foi 1º em CADA ocupação?\"",
  "Diretor de Imagem: \"O que o controle escreve em C3: o nome ou o número? O seu telão lê C3? E se a planilha está protegida, C3 está desbloqueada?\"",
  "Coordenadora: \"O desclassificado sumiu do quadro? O nome dele na tbDesc está limpo do mesmo jeito que na súmula? A nota oficial descarta os extremos?\"",
  "Coordenadora: \"A Tabela se chama tbDiario? As três colunas estão preenchidas em cada linha? O COMO CONFERI explica a prova?\""];

// ---------------------------------------------------------------- EXCEL: montar o dia, aplicar recurso e ler o pódio (fora do painel: o teste usa também)
var LIN0 = 6; // linha do cabeçalho da Tabela
function iNota(k) { return k === 2 ? 3 : k === 7 ? 4 : -1; } // coluna da nota que os jurados escreveram como texto (formato @)
function semSenha(k) { return new Error("A aba " + ABAS[k] + " está protegida com senha. Desproteja e proteja de novo SEM senha (no laboratório): o PALCO precisa repor a súmula antes de cada cerimônia."); }
async function montaDia(k, D) {
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(ABAS[k]); ws.activate();
    var prot = false; try { ws.protection.load("protected"); await ctx.sync(); prot = !!ws.protection.protected; } catch (e) {}
    if (prot) { try { ws.protection.unprotect(); await ctx.sync(); } catch (e) { throw semSenha(k); } }
    var cols = COLS[k], nc = cols.length, ult = L_(1 + nc), n = D.linhas.length, iN = iNota(k), tb = ctx.workbook.tables.getItemOrNullObject(TB[k]); await ctx.sync();
    function g(a) { return ws.getRange(a); }
    function texto(r0, r1) { if (iN >= 0) { var c = L_(2 + iN); g(c + r0 + ":" + c + r1).numberFormat = serie(r1 - r0 + 1, function () { return ["@"]; }); } }
    if (tb.isNullObject) {
      g("B" + LIN0 + ":" + ult + (LIN0 + n)).clear(); texto(LIN0 + 1, LIN0 + n);
      g("B" + LIN0 + ":" + ult + (LIN0 + n)).values = [cols].concat(D.linhas);
      tb = ws.tables.add("B" + LIN0 + ":" + ult + (LIN0 + n), true); tb.name = TB[k]; try { tb.style = "TableStyleMedium2"; } catch (e) {}
    } else {
      tb.columns.load("count"); await ctx.sync();
      if (tb.columns.count !== nc) throw new Error("a Tabela " + TB[k] + " ganhou colunas: as contas ficam fora dela (a partir da coluna O). Apague a coluna extra da Tabela e chame a cerimônia de novo");
      g("B" + (LIN0 + 1) + ":" + ult + "400").clear(); await ctx.sync();
      tb.resize("B" + LIN0 + ":" + ult + (LIN0 + n)); await ctx.sync();
      texto(LIN0 + 1, LIN0 + n); tb.getDataBodyRange().values = D.linhas;
    }
    if (k === 7) {
      var td = ctx.workbook.tables.getItemOrNullObject(TBDESC); await ctx.sync();
      if (td.isNullObject) { g("H" + LIN0 + ":H" + (LIN0 + 1)).values = [["DESCLASSIFICADOS"], ["(ninguém)"]]; td = ws.tables.add("H" + LIN0 + ":H" + (LIN0 + 1), true); td.name = TBDESC; try { td.style = "TableStyleLight9"; } catch (e) {} }
      else { g("H" + (LIN0 + 1) + ":H60").clear(); await ctx.sync(); td.resize("H" + LIN0 + ":H" + (LIN0 + 1)); await ctx.sync(); td.getDataBodyRange().values = [["(ninguém)"]]; }
    }
    if (k === 6) { g("Q6").values = [["OCUPAÇÕES (lista do controle)"]]; g("Q6").format.font.bold = true; g("Q7:Q" + (6 + D.lista.length)).values = D.lista.map(function (o) { return [o]; });
      g("B3").values = [["🎚️ VÍNCULO DO CONTROLE →"]]; g("C3").values = [[D.sel]]; g("C3").format.fill.color = "#FFF2CC"; }
    var P = PODIO[k], pf = L_(9 + P.length);
    g("J5").values = [["🏆 PÓDIO (você monta) ✍️"]]; g("J5").format.font.bold = true; g("J5").format.font.color = "#7D6608";
    g("I6:" + pf + "6").values = [["LUGAR"].concat(P)]; g("I6:" + pf + "6").format.fill.color = "#7D6608"; g("I6:" + pf + "6").format.font.color = "#FFFFFF"; g("I6:" + pf + "6").format.font.bold = true;
    g("I7:I9").values = [["🥇 1º"], ["🥈 2º"], ["🥉 3º"]]; g("J7:" + pf + "9").format.fill.color = "#FFF8E6";
    g("O5").values = [["contas de apoio a partir daqui →"]]; g("O5").format.font.italic = true; g("O5").format.font.color = "#7F7F7F";
    if (prot) ws.protection.protect();
    await ctx.sync();
  });
}
async function aplica(k, op) {
  await Excel.run(async function (ctx) {
    var ws = ctx.workbook.worksheets.getItem(ABAS[k]), iN = iNota(k);
    if (op.sel) { ws.getRange("C3").values = [[op.sel]]; await ctx.sync(); return; }
    if (op.desc) { var td = ctx.workbook.tables.getItem(TBDESC), b = td.getDataBodyRange(); b.load("values"); await ctx.sync();
      if (b.values.length === 1 && /ningu/i.test(String(b.values[0][0]))) b.values = [[op.desc]]; else td.rows.add(null, [[op.desc]]); await ctx.sync(); return; }
    var tb = ctx.workbook.tables.getItem(TB[k]);
    if (op.set) { var c = tb.getDataBodyRange().getCell(op.set[0], op.set[1]); if (op.set[1] === iN) c.numberFormat = [["@"]]; c.values = [[op.set[2]]]; }
    else if (op.add) { tb.rows.add(null, [op.add]);
      if (iN >= 0) { await ctx.sync(); var bd = tb.getDataBodyRange(); bd.load("rowCount"); await ctx.sync(); var c2 = bd.getCell(bd.rowCount - 1, iN); c2.numberFormat = [["@"]]; c2.values = [[op.add[iN]]]; } }
    else if (op.del != null) { tb.rows.getItemAt(op.del).delete(); }
    await ctx.sync();
  });
}
async function lePodio(k) {
  return Excel.run(async function (ctx) {
    try { ctx.workbook.pivotTables.refreshAll(); await ctx.sync(); } catch (e) {}
    var ws = ctx.workbook.worksheets.getItem(ABAS[k]), P = PODIO[k], r = ws.getRange("J7:" + L_(9 + P.length) + "9"), us = ws.getUsedRange(); r.load("values,formulas"); us.load("formulas"); await ctx.sync();
    // valor digitado = célula sem fórmula que também não é despejo de uma fórmula (PEGAR em J7 despeja até M9)
    var dig = false;
    try { var pend = []; r.formulas.forEach(function (l, i) { l.forEach(function (f, j) { if (!eF(f) && f !== "" && f != null) { var sp = r.getCell(i, j).getSpillParentOrNullObject(); sp.load("address"); pend.push(sp); } }); });
      await ctx.sync(); dig = pend.some(function (sp) { return sp.isNullObject; }); }
    catch (e) { dig = !eF(r.formulas[0][0]); }
    var nomes = [TB[k]].concat(k === 7 ? [TBDESC] : []).map(function (x) { return x.toUpperCase(); }), tab = us.formulas.some(function (l) { return l.some(function (f) { return eF(f) && nomes.some(function (x) { return String(f).toUpperCase().indexOf(x) >= 0; }); }); });
    var prot = null; if (k === 6) { try { ws.protection.load("protected"); var c3 = ws.getRange("C3"); c3.format.protection.load("locked"); await ctx.sync(); prot = !!ws.protection.protected && c3.format.protection.locked === false; } catch (e) { prot = null; } }
    return { v: r.values, f: r.formulas, dig: dig, tab: tab, prot: prot };
  });
}
function confereP(k, esp, lido) {
  var d = [];
  for (var i = 0; i < 3; i++) for (var j = 0; j < esp[i].length; j++) {
    var e = esp[i][j], v = lido.v[i][j], ok = typeof e === "number" ? num(v) && Math.abs(v - e) <= 0.005 : k === 2 ? String(v).trim() === e : semAc(v) === semAc(e);
    if (!ok) { d.push((i + 1) + "º lugar: devia ser " + esp[i].map(function (x) { return typeof x === "number" ? br(x, Math.round(x) === x ? 0 : 2) : x; }).join(" · ") + " e o pódio mostra " + lido.v[i].map(function (x) { return x === "" ? "(vazio)" : typeof x === "number" ? br(x, Math.round(x) === x ? 0 : 2) : x; }).join(" · ")); return d; }
  }
  return d;
}
// a cerimônia inteira (sem painel): 1ª leitura + 3 recursos. Devolve { ok, etapa, d, vivo, tab, prot }
async function cerimonia(k, D0, aoPasso) {
  var D = copia(D0); await montaDia(k, D); var vivo = true, tab = true, prot = null;
  for (var s = 0; s < 4; s++) {
    if (s) { try { for (var o = 0; o < D.rec[s - 1].ops.length; o++) await aplica(k, D.rec[s - 1].ops[o]); }
      catch (e) { var dd = [k === 6 ? "o controle não conseguiu escrever em C3: a planilha está protegida e C3 continua bloqueada (desbloqueie C3 em Formatar Células › Proteção antes de proteger)" : "o PALCO não conseguiu aplicar o recurso na súmula (" + e.message + ")"];
        if (aoPasso) await aoPasso(s, verdade(k, D), null, dd); return { ok: false, etapa: s, d: dd, vivo: vivo, tab: tab, prot: prot }; }
      aplicaJS(D, D.rec[s - 1]); }
    var lido = await lePodio(k), esp = verdade(k, D), d = confereP(k, esp, lido);
    if (lido.dig) vivo = false; if (!lido.tab) tab = false;
    if (k === 6) prot = lido.prot;
    if (aoPasso) await aoPasso(s, esp, lido, d);
    if (d.length) return { ok: false, etapa: s, d: d, vivo: vivo, tab: tab, prot: prot, esp: esp, lido: lido };
  }
  return { ok: true, vivo: vivo, tab: tab, prot: prot };
}
async function leDiario() {
  return Excel.run(async function (ctx) {
    var t = ctx.workbook.tables.getItemOrNullObject("tbDiario"); await ctx.sync(); if (t.isNullObject) return { existe: false };
    var h = t.getHeaderRowRange(), b = t.getDataBodyRange(); h.load("values"); b.load("values"); await ctx.sync();
    var cab = h.values[0].map(semAc), iE = cab.indexOf("etapa"), iP = cab.findIndex(function (x) { return /pedi/.test(x); }), iC = cab.findIndex(function (x) { return /conferi/.test(x); });
    if (iE < 0 || iP < 0 || iC < 0) return { existe: true, colunas: false };
    var reg = b.values.filter(function (l) { return [iE, iP, iC].every(function (i) { return String(l[i]).trim() !== ""; }); });
    return { existe: true, colunas: true, n: reg.length, conferi: reg.length >= 3 && reg.every(function (l) { return String(l[iC]).trim().length >= 20; }) };
  });
}

if (PALCO.teste) PALCO.teste.podio = { dia: dia, verdade: verdade, aplicaJS: aplicaJS, montaDia: montaDia, aplica: aplica, lePodio: lePodio, confereP: confereP, cerimonia: cerimonia, leDiario: leDiario,
  limpo: limpo, mediaSem: mediaSem, semEmpate: semEmpate, FASES: FASES, FICHA: FICHA, VALOR: VALOR, TOTAL: TOTAL, PISTAS: PISTAS, ABAS: ABAS, TB: TB, COLS: COLS, PODIO: PODIO, Sorte: Sorte, br: br };

// ---------------------------------------------------------------- som e estilo
var AU = null, SOM = true;
function au() { try { AU = AU || new (window.AudioContext || window.webkitAudioContext)(); if (AU.state === "suspended") AU.resume(); } catch (e) {} return AU; }
function tom(f, dur, vol, tipo, atraso, f2) {
  if (!SOM) return; var a = au(); if (!a) return;
  try { var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain(); o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05); } catch (e) {}
}
function fanfarra() { [392, 523, 659, 784, 1047].forEach(function (f, i) { tom(f, 0.22, 0.05, "triangle", i * 0.12); }); }
function vaia() { tom(220, 0.7, 0.05, "sawtooth", 0, 150); tom(180, 0.7, 0.04, "sawtooth", 0.1, 120); }
function apito() { tom(1800, 0.25, 0.04, "square"); }
var CSS = ".pd-arena{background:linear-gradient(180deg,#1C1405,#3D2B05);border:3px solid #D4AC0D;border-radius:14px;padding:8px;margin:6px 0}" +
  ".pd-ests{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-bottom:6px}.pd-est{background:#2A1F08;border:1px solid #7D6608;border-radius:6px;text-align:center;font-size:16px;padding:2px 0;opacity:.75}" +
  ".pd-est small{display:block;font-size:9px;color:#F9E79F}.pd-est.ok{background:#1E5631;border-color:#33C481;opacity:1}.pd-est.pul{opacity:.4}.pd-est.atual{outline:2px solid #F7DC6F;opacity:1}" +
  ".pd-podio{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:6px;margin:8px 0 4px;min-height:120px}" +
  ".pd-deg{background:#7D6608;border-radius:6px 6px 0 0;text-align:center;color:#FFF;font-size:12px;padding:4px 2px;transition:all .5s}.pd-deg b{display:block;font-size:22px}" +
  ".pd-deg.d1{height:110px;background:#B7950B}.pd-deg.d2{height:84px;background:#99A3A4}.pd-deg.d3{height:64px;background:#A04000}.pd-deg.vaia{animation:pdV .4s 3;background:#641E16}" +
  "@keyframes pdV{0%{transform:translateX(0)}50%{transform:translateX(-6px)}100%{transform:translateX(0)}}" +
  ".pd-loc{background:#2A1F08;border-left:5px solid #F4D03F;color:#FEF9E7;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:14px;min-height:22px}.pd-loc.mal{background:#3B0F0B;border-color:#E74C3C;color:#FADBD8}.pd-loc.pr{background:#2C2A10;border-color:#F7DC6F;color:#FFF5CC}" +
  ".pd-rec{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:4px 0}.pd-r{text-align:center;font-size:12px;background:#2A1F08;border:1px solid #7D6608;border-radius:6px;padding:4px 0;color:#F9E79F}.pd-r.ok{background:#1E5631}.pd-r.mal{background:#641E16}.pd-r.vez{outline:2px solid #F7DC6F}" +
  ".pd-ctl{display:flex;gap:6px;flex-wrap:wrap}.pd-ctl .roda{flex:1;min-width:150px;font-size:16px}" +
  ".pd-ficha{background:#0B0E11;border:1px solid #2A313A;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:12px}.pd-ficha .tt{display:block;color:#D9A441;margin-bottom:4px;letter-spacing:1px}" +
  ".pd-ficha div{display:flex;gap:6px;align-items:center;margin:2px 0}.pd-ficha span{flex:1}.pd-ficha em{font-style:normal;font-size:9px;color:#E74C3C;border:1px solid #E74C3C;border-radius:8px;padding:0 5px}.pd-ficha em.d{color:#9FB3C8;border-color:#9FB3C8}" +
  ".pd-cod{white-space:pre-wrap;overflow:auto;background:#0B0E11;border:1px dashed #D4AC0D;border-radius:8px;padding:8px;font:12px Consolas,monospace;color:#F9E79F;margin:6px 0}" +
  ".pd-pauta{background:#0B0E11;border-radius:8px;padding:6px 10px;margin:6px 0;font-size:13px}.pd-pauta b{display:block;color:#D9A441;font-size:11px;letter-spacing:1px}";
function injetaCSS() { if (!document.getElementById("podio27css")) { var s = document.createElement("style"); s.id = "podio27css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

return function podio(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_podio27_" + U;
  var st = { inicio: 0, fase: {}, bonus: null, abas: {}, som: true };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  SOM = st.som !== false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function F_(k) { return st.fase[k] || (st.fase[k] = { venceu: false, pulou: false, dica: false, falhas: 0, meia: false, des: null, ficha: null, tent: 0 }); }
  function ptsF(k) { var x = st.fase[k]; if (!x || !x.venceu || k > 7) return 0; var d0 = x.des || [0, 1], p = Math.round(VALOR[k] * (0.8 + 0.2 * d0[0] / Math.max(1, d0[1])) * Math.max(0.5, 1 - 0.05 * (x.falhas || 0))); return x.meia ? Math.ceil(p / 2) : p; }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { s += ptsF(k); if (st.fase[k] && st.fase[k].dica) s -= PISTA; } return Math.max(0, s + (st.bonus || 0)); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feita(k) { var x = st.fase[k]; return !!(x && (x.venceu || x.pulou)); }
  function aberta(k) { return k === 1 || feita(k - 1) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }
  function vivoT(m) { return m === tela; }
  function rel() { PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000); }

  async function monta(k) {
    await PALCO.aba(ABAS[k]);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABAS[k]), Fz = FASES[k]; function g(a) { return ws.getRange(a); }
      ws.showGridlines = false; try { ws.tabColor = Fz.cor; } catch (e) {}
      g("A1:T1").format.fill.color = "#1C1405"; g("B1").values = [["🏆 O PÓDIO DAS PROFISSÕES · " + (k === 8 ? "SEGREDO" : "DIA " + k) + " · " + Fz.ic + " " + Fz.nome]];
      g("B1").format.font.size = 14; g("B1").format.font.bold = true; g("B1").format.font.color = "#F4D03F"; g("1:1").format.rowHeight = 24;
      g("B2").values = [["👤 " + U + " · olimpíada fictícia · " + (k === 8 ? "o regulamento permite IA, com registro" : "a Tabela " + TB[k] + " é do PALCO: não acrescente colunas nela")]]; g("B2").format.font.italic = true; g("B2").format.font.color = "#7F7F7F";
      g("B4").values = [["Regra: " + Fz.regra]]; g("B4").format.font.italic = true; g("B4").format.font.color = "#7D6608";
      if (k === 8) { g("B6:D6").values = [["ETAPA", "O QUE PEDI À IA", "COMO CONFERI"]]; g("B6:D6").format.font.bold = true; g("B5").values = [["Monte aqui a Tabela tbDiario (Ctrl+Alt+T em B6:D9 e renomeie em Design da Tabela)."]]; g("B5").format.font.color = "#4A235A"; }
      g("B:B").format.columnWidth = 130; g("C:H").format.columnWidth = 80; g("J:J").format.columnWidth = 120;
      g("A1").select(); await ctx.sync();
    });
    st.abas[k] = true; salva();
  }
  async function existe(nome) { return Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync(); return !w.isNullObject; }); }
  async function garante(k) { if (!st.abas[k] || !(await existe(ABAS[k]))) await monta(k); }
  async function irPara(k) { await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject(ABAS[k]); await ctx.sync(); if (!w.isNullObject) { w.activate(); w.getRange("J7").select(); } await ctx.sync(); }).catch(function () {}); }

  function arenaHTML(k, comPodio) {
    return '<div class="pd-arena"><div class="pd-ests">' + serie(8, function (i) { var j = i + 1, x = st.fase[j] || {};
      return '<div class="pd-est ' + (x.venceu || (j === 8 && st.bonus != null) ? "ok" : x.pulou ? "pul" : "") + (j === k ? " atual" : "") + '">' + FASES[j].ic + "<small>" + (j === 8 ? "★" : j) + "</small></div>"; }).join("") + "</div>" +
      (comPodio ? '<div class="pd-podio"><div class="pd-deg d2" id="d2"><b>🥈</b><span>?</span></div><div class="pd-deg d1" id="d1"><b>🥇</b><span>?</span></div><div class="pd-deg d3" id="d3"><b>🥉</b><span>?</span></div></div>' +
        '<div class="pd-rec">' + ["CERIMÔNIA", "RECURSO 1", "RECURSO 2", "RECURSO 3"].map(function (t, i) { return '<div class="pd-r" id="r' + i + '">' + t + "</div>"; }).join("") + "</div>" : "") + "</div>";
  }
  function fichaHTML(k, J, titulo) {
    var lista = J || FICHA[k].map(function (x) { return { t: x[1], crit: !!x[2], ok: null }; });
    return '<b class="tt">' + (titulo || "FICHA DA APURAÇÃO") + "</b>" + lista.map(function (x) { return "<div><i>" + (x.ok == null ? "⬜" : x.ok ? "✅" : "❌") + "</i><span>" + esc(x.t) + '</span><em class="' + (x.crit ? "" : "d") + '">' + (x.crit ? "CRÍTICO" : "DESEJÁVEL") + "</em></div>"; }).join("");
  }
  function monFicha(k, res) { return FICHA[k].map(function (x) { var r = res[x[0]]; return { id: x[0], t: x[1], crit: !!x[2], ok: r == null ? null : !!r }; }); }

  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("O PÓDIO <span>DAS PROFISSÕES</span>") +
      '<div class="topo"><div class="sub" style="margin:0">🏆 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' + arenaHTML(0, false) +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Grande Final · você é o apurador da Olimpíada das Profissões</div><div class="pd-loc" id="maq"></div>' +
        "<ol class=\"passos\"><li>Cada dia tem a sua aba (DIA 1 a DIA 7) com a súmula numa Tabela do PALCO (tbDia1…). Não acrescente colunas nela: as suas contas ficam a partir da coluna O.</li>" +
        "<li>Monte o PÓDIO em J7 (o 1º, o 2º e o 3º, nas colunas que a aba pede) com fórmulas que leem a Tabela inteira.</li>" +
        "<li>Aperte 🏆 CERIMÔNIA: o PALCO chama o pódio e depois aplica 3 RECURSOS na súmula (nota corrigida, linha nova, desclassificação, troca de prova). A cada recurso, o pódio tem que se corrigir sozinho.</li>" +
        "<li>Pódio errado = vaia e −5% na fase; os dados da súmula mudam na tentativa seguinte. Pista −10.</li>" +
        "<li>7 dias + o Segredo. Medalhas: 🥉 150 · 🥈 260 · 🥇 350. A Grande Final tem 90 minutos; dia fechado depois disso vale metade. IA é permitida, com registro (é o Segredo).</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.fase[k] || {}, ab = aberta(k), F = FASES[k];
      h += '<div class="etapa ' + (feita(k) ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + F.cor + '"><div class="ic">' + (x.venceu ? "✅" : x.pulou ? "⏭️" : ab ? F.ic : "🔒") + "</div>" +
        '<div class="tx"><b>DIA ' + k + " · " + F.nome + "</b><small>" + esc(F.regra) + (x.falhas ? " · vaias " + x.falhas : "") + (x.des ? " · desejáveis " + x.des[0] + "/" + x.des[1] : "") + '</small></div><div class="estado">' + ptsF(k) + "/" + VALOR[k] + "</div></div>";
    }
    var bAb = feita(7) || !!(PALCO.livre && PALCO.livre());
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : bAb ? "atual" : "bloq") + '" data-k="8" style="border-left:6px solid ' + FASES[8].cor + '"><div class="ic">' + (st.bonus != null ? "✅" : bAb ? "⭐" : "🔒") +
      '</div><div class="tx"><b>SEGREDO · O DIÁRIO DA IA</b><small>vale ' + BONUS + " pts · depois do dia 7 · o registro de onde a IA ajudou e como você conferiu</small></div><div class=\"estado\">" + (st.bonus != null ? "+" + st.bonus : "") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if ((k < 8 && feita(k)) || (k === 8 && st.bonus != null)) fechado(k); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var tx = "A Coordenadora: \"Sete dias de provas, dez profissões, famílias na arquibancada. O pódio que você apurar é o que vai subir. E todo resultado aqui pode ser contestado.\"", i = 0;
      (function escreveTx() { if (!vivoT(minha) || !document.body.contains(mq)) return; mq.textContent = tx.slice(0, ++i); if (i < tx.length) setTimeout(escreveTx, 14); })(); }
    rel(); PALCO.ligaZerar && PALCO.ligaZerar(function () { st.inicio = 0; salva(); mapa(); }, 90);
  }
  function fechado(k) {
    nova(); var x = st.fase[k] || {};
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "DIA " + k) + " · <span>" + esc(FASES[k].nome) + "</span>") + '<div class="caixa entra"><div class="pd-loc">' + esc(FASES[k].quem) + ': "' + (x.venceu || (k === 8 && st.bonus != null) ? "Esse dia já foi apurado. A ficha ficou assim:" : "Esse dia foi pulado.") + '"</div>' +
      (x.ficha ? '<div class="pd-ficha">' + fichaHTML(k, x.ficha) + "</div>" : "") + '<div class="linha"><button id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
  }
  function briefing(k) {
    nova(); var Fz = FASES[k], ex = Fz.ex;
    R.innerHTML = PALCO.topo((k === 8 ? "SEGREDO" : "DIA " + k) + " · <span>" + esc(Fz.nome) + "</span>") +
      '<div class="caixa entra" style="border-left:6px solid ' + Fz.cor + '"><div class="pd-loc">' + esc(Fz.quem + ": \"" + Fz.brief + "\"") + "</div>" +
      '<div class="tarefa">' + esc(Fz.regra) + "</div>" +
      '<div class="etiq">Exemplo resolvido (outra súmula, mesma ideia)</div><div class="pd-cod">📋 ' + esc(ex[0]) + "\n✔ " + esc(ex[1]) + '</div><div class="msg">' + esc(ex[2]) + "</div>" +
      '<div class="pd-ficha">' + fichaHTML(k, null, "A FICHA DESTE DIA") + "</div>" +
      '<div class="dica">' + esc(Fz.trab) + "</div>" +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button id="btT">🏟️ IR PARA A ARENA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btT").onclick = function () { au(); arena(k); };
  }

  // ============================================================ A ARENA: montar a súmula, CERIMÔNIA e recursos
  async function arena(k) {
    var minha = nova(), x = F_(k), Fz = FASES[k], seg = k === 8, nome = (seg ? "SEGREDO" : "DIA " + k) + " · <span>" + esc(Fz.nome) + "</span>";
    R.innerHTML = PALCO.topo(nome) + '<div class="msg">Abrindo a arena…</div>';
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    try { await garante(k); } catch (e) { R.innerHTML += '<div class="msg erro">Não consegui montar a aba: ' + esc(e.message) + "</div>"; return; }
    if (!vivoT(minha)) return;
    var D = seg ? null : dia(k, U, x.tent || 0);
    if (!seg) { try { await montaDia(k, D); } catch (e) { R.innerHTML += '<div class="msg erro">' + esc(e.message) + "</div>"; return; } }
    await irPara(k); if (!vivoT(minha)) return;
    var botao = seg ? "📓 ENTREGAR O DIÁRIO" : "🏆 CERIMÔNIA";
    R.innerHTML = PALCO.topo(nome) + '<div class="topo"><div class="sub" style="margin:0">🏆 ' + pontos() + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" + arenaHTML(k, !seg) +
      '<div class="pd-loc" id="bal">' + esc(seg ? "Monte a Tabela tbDiario na aba DIÁRIO IA e aperte " + botao + "." : "A súmula está na Tabela " + TB[k] + ". Monte o pódio em J7 e aperte " + botao + ". Os recursos vêm em seguida.") + "</div>" +
      '<div class="pd-pauta"><b>' + (seg ? "SEGREDO" : "DIA " + k) + " · ABA " + esc(ABAS[k]) + "</b>" + esc(Fz.regra) + "</div>" +
      '<div class="pd-ficha" id="ficha">' + fichaHTML(k, x.ficha) + "</div>" +
      '<div class="pd-ctl"><button class="roda" id="bR">' + botao + '</button><button class="sec" id="bSom">' + (SOM ? "🔊" : "🔇") + '</button><button class="sec" id="bIr">📍 ABA</button><button class="sec" id="bP">💡 PISTA' + (seg ? "" : " −" + PISTA) + '</button>' +
      (seg ? "" : '<button class="sec" id="bPu">⏭️ PULAR</button>') + '<button class="sec" id="bM">◄ MAPA</button></div>';
    PALCO.ligaSair();
    var ocupado = false, abortar = false;
    function fala(t, q) { var b = document.getElementById("bal"); if (b) { b.className = "pd-loc " + (q || ""); b.textContent = t; } }
    function degraus(L, vaiou) { [1, 2, 3].forEach(function (i) { var e = document.getElementById("d" + i); if (!e) return; e.className = "pd-deg d" + i + (vaiou ? " vaia" : ""); e.querySelector("span").textContent = L && L[i - 1] ? L[i - 1].filter(function (z) { return z !== ""; }).map(function (z) { return typeof z === "number" ? br(z, Math.round(z) === z ? 0 : 2) : String(z).trim(); }).join(" · ") || "?" : "?"; }); }
    function marcaR(i, cls) { var e = document.getElementById("r" + i); if (e) e.className = "pd-r " + (cls || ""); }
    document.getElementById("bSom").onclick = function () { SOM = !SOM; st.som = SOM; salva(); this.textContent = SOM ? "🔊" : "🔇"; };
    document.getElementById("bIr").onclick = function () { irPara(k); };
    document.getElementById("bM").onclick = function () { abortar = true; mapa(); };
    document.getElementById("bP").onclick = function () { if (!x.dica && !seg) { x.dica = true; salva(); } fala(PISTAS[k], "pr"); };
    var bPu = document.getElementById("bPu"), armado = false;
    if (bPu) bPu.onclick = function () { if (!armado) { armado = true; bPu.textContent = "⏭️ CONFIRMA? (0 pts)"; return; } if (ocupado) return; x.pulou = true; salva(); fala("A Coordenadora encerrou esse dia por hoje (vale 0).", ""); setTimeout(mapa, 1400); };
    document.getElementById("bR").onclick = async function () {
      if (ocupado || x.venceu || (seg && st.bonus != null)) return; ocupado = true; var b = this; b.disabled = true;
      try { if (seg) await diario(); else await festa(); } catch (e) { fala("A arena travou: " + e.message, "pr"); }
      ocupado = false; if (!x.venceu && !(seg && st.bonus != null)) { var bb = document.getElementById("bR"); if (bb) bb.disabled = false; }
    };
    async function festa() {
      [0, 1, 2, 3].forEach(function (i) { marcaR(i, ""); }); degraus(null);
      var r = await cerimonia(k, D, async function (s, esp, lido, d) {
        if (abortar) throw new Error("cerimônia interrompida");
        marcaR(s, "vez"); if (s) { apito(); fala("📣 RECURSO " + s + ": " + D.rec[s - 1].d, "pr"); await dorme(1600); }
        degraus(lido ? lido.v : null, !!d.length); if (d.length) { vaia(); marcaR(s, "mal"); } else { fanfarra(); marcaR(s, "ok"); fala(s ? "✅ O pódio se corrigiu sozinho." : "🏆 Cerimônia: o pódio subiu certo!", ""); await dorme(1300); }
      });
      if (!r.ok) {
        x.falhas = (x.falhas || 0) + 1; x.errou = true; x.tent = (x.tent || 0) + 1; salva();
        fala("📢 Vaia na arena " + (r.etapa ? "depois do RECURSO " + r.etapa : "na cerimônia") + ": " + r.d.join("; ") + ". " + PISTAS[k].replace(/^[^:]+: /, "Pergunta: ") + " (−5% no dia; a súmula da próxima tentativa é outra)", "mal");
        try { D = dia(k, U, x.tent); await montaDia(k, D); } catch (e) { fala(e.message, "pr"); }
        return;
      }
      var res = { podio: true, vivo: r.vivo, tabela: r.tab, prim: !x.errou, protege: r.prot === true }, J = monFicha(k, res), ds = J.filter(function (z) { return !z.crit; });
      if (!r.vivo) { x.falhas = (x.falhas || 0) + 1; x.errou = true; x.ficha = J; salva(); fala("O pódio estava certo, mas tem valor digitado em J7:M9. A ficha pede fórmulas: troque e chame a cerimônia de novo. (−5%)", "mal"); var el0 = document.getElementById("ficha"); if (el0) el0.innerHTML = fichaHTML(k, J); return; }
      x.ficha = J; x.des = [ds.filter(function (z) { return z.ok; }).length, ds.length]; x.venceu = true; if (resta() <= 0) x.meia = true; salva();
      var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(k, J); fanfarra();
      fala("🏁 Dia " + k + " apurado: " + ptsF(k) + " pts. Desejáveis: " + x.des[0] + "/" + x.des[1] + ".", ""); setTimeout(function () { if (document.getElementById("bal")) mapa(); }, 3200);
    }
    async function diario() {
      var r = await leDiario(), d = [];
      if (!r.existe) d.push("não achei a Tabela tbDiario (Ctrl+Alt+T e renomeie em Design da Tabela)");
      else if (!r.colunas) d.push("a tbDiario precisa das colunas ETAPA, O QUE PEDI À IA e COMO CONFERI");
      else { if (r.n < 3) d.push("só " + r.n + " registro(s) completo(s); são pelo menos 3"); if (!r.conferi) d.push("algum COMO CONFERI ficou curto: diga como você provou a resposta (20 caracteres ou mais)"); }
      if (d.length) { fala("📓 " + d.join("; ") + ". " + PISTAS[8].replace(/^[^:]+: /, "Pergunta: "), "mal"); return; }
      var J = monFicha(8, { diario: true, conferi: true }); x.ficha = J; st.bonus = BONUS; salva();
      var el = document.getElementById("ficha"); if (el) el.innerHTML = fichaHTML(8, J); fanfarra(); fala("📓 Diário aceito pela Coordenadora: +" + BONUS + " pts. A sua apuração é rastreável.", ""); setTimeout(function () { if (document.getElementById("bal")) mapa(); }, 3000);
    }
  }

  async function encerra() {
    nova();
    var p = pontos(), m = medalha(p), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.fase[k] && st.fase[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("O PÓDIO <span>DAS PROFISSÕES</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + p + "</b><small>PONTOS</small></div><div><b>" + m[1] + "</b><small>MEDALHA</small></div><div><b>" + venc + "/7</b><small>DIAS</small></div></div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btM">◄ MAPA</button><button class="sec" id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa; document.getElementById("btV").onclick = PALCO.voltar;
    var ok2 = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "podio", pontos: p, fases: st.fase, bonus: st.bonus } });
    document.getElementById("m").textContent = ok2 ? "Gravado! " + m[1] + (st.bonus != null ? " · Segredo do Diário da IA aberto." : "") : "Guardado para enviar depois.";
  }
  mapa();
};
