// PALCO EXCEL · Encontro 05 · DESAFIO BATALHA NAVAL DO SONAR (versão pelo link)
// Arquétipo: JOGOS CLÁSSICOS (duelo por turnos). Operação Amazônia Azul: o submarino Iara contra a frota escondida do Almirante Névoa.
// O aluno não vê os navios: só tem as leituras do sonar e a MESA DE TIRO (fórmulas). A cada turno o sonar escreve leituras novas,
// a contagem corre e o torpedo sai com o que a mesa calcular. Acertou: explosão. Errou: água, e o Almirante contra-ataca.
// 7 rodadas (uma regra nova por rodada) numa única aba, com animações em formas do Office.js e radar no painel. Bônus: A MESA DO ALMIRANTE.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function Sorte(txt) {
  var g = gerador(semente(txt));
  return { r: g, ent: function (a, b) { return a + Math.floor(g() * (b - a + 1)); }, um: function (v) { return v[Math.floor(g() * v.length)]; },
    emb: function (v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; } };
}
function r4(x) { return Math.round(x * 10000) / 10000; }
function r1(x) { return Math.round(x * 10) / 10; }

// ---------------------------------------------------------------- o mundo
var N = 10, ABA = "BATALHA NAVAL", ABA_B = "MESA DO ALMIRANTE";
var DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
var NF = { int: "0", setaL: '"▼ sul";"▲ norte";"·"', setaC: '"► leste";"◄ oeste";"·"', bus: '0" ► leste";0" ◄ oeste";"0 ·"', som: '#,##0" m/s"', eco4: '0.0000" s"',
  eco1: '0.0" s"', ecoV: '0.000" s"', nos: '0.0" nós"', ms: '0" m/s"', hora: "hh:mm:ss", geral: "General" };
// estações de tiro (à direita do mar, a partir da coluna N)
var EST = [null,
  { nome: "ECO", cor: "#1F6F8B", r0: 5, le: [["MINHA LINHA", "int"], ["MINHA COLUNA", "int"], ["RUMO ↕", "setaL"], ["RUMO ↔", "setaC"], ["SOM", "som"], ["ECO", "eco4"]], resp: ["ALVO LINHA ✍️", "ALVO COLUNA ✍️"] },
  { nome: "DIAGONAL", cor: "#6C3483", r0: 11, le: [["MINHA LINHA", "int"], ["MINHA COLUNA", "int"], ["NORTE / SUL", "setaL"], ["BÚSSOLA", "bus"], ["SOM", "som"], ["ECO", "eco4"]], resp: ["ALVO LINHA ✍️", "ALVO COLUNA ✍️"] },
  { nome: "MÓVEL", cor: "#B9770E", r0: 17, le: [["MINHA LINHA", "int"], ["MINHA COLUNA", "int"], ["RUMO ↕", "setaL"], ["RUMO ↔", "setaC"], ["SOM", "som"], ["ECO", "eco4"], ["NAVIO ↕", "setaL"], ["NAVIO ↔", "setaC"], ["VELOCIDADE", "nos"], ["TORPEDO", "ms"]], resp: ["ALVO LINHA ✍️", "ALVO COLUNA ✍️"] },
  { nome: "SUBMARINO", cor: "#117A65", r0: 23, le: [["MINHA LINHA", "int"], ["MINHA COLUNA", "int"], ["RUMO ↕", "setaL"], ["RUMO ↔", "setaC"], ["SOM", "som"], ["ECO", "eco1"], ["ECO VERTICAL", "ecoV"]], resp: ["CÓDIGO ✍️"] },
  { nome: "SALVA", cor: "#922B21", r0: 29, salva: true, le: [["SUB LINHA", "int"], ["SUB COLUNA", "int"], ["RUMO ↕", "setaL"], ["RUMO ↔", "setaC"], ["SOM", "som"], ["ECO", "eco4"]], resp: ["ALVO LINHA ✍️", "ALVO COLUNA ✍️", "DISTÂNCIA (m) ✍️"] },
  { nome: "CONTRA-ATAQUE", cor: "#283747", r0: 39, le: [["P1 LINHA", "int"], ["P1 COLUNA", "int"], ["HORA t1", "hora"], ["P2 LINHA", "int"], ["P2 COLUNA", "int"], ["HORA t2", "hora"], ["LANÇAMENTO t0", "hora"]], resp: ["ORIGEM LINHA ✍️", "ORIGEM COLUNA ✍️"] }];
var ROD = [null,
  { nome: "O ECO", est: 1, tipos: [1], pts: 4, tempo: 12, frota: [3, 2, 2, 1],
    txt: "O sonar ativo manda um ping e cronometra o eco. O som anda na água à velocidade que o SOM mostra, e cada casa da carta tem 150 m. O RUMO diz para que lado o eco voltou.",
    dica: "O som vai até o navio e volta. A distância até ele é o caminho inteiro ou a metade? E a seta do RUMO: mude a célula para Geral (Ctrl+Shift+~). Que número ela guarda? Multiplique esse número pelas casas." },
  { nome: "A DIAGONAL", est: 2, tipos: [2], pts: 5, tempo: 12, frota: [3, 2, 2, 1],
    txt: "Agora o eco volta na diagonal. O eco dá a distância em linha reta; a BÚSSOLA diz quantas casas para leste (ou oeste); NORTE / SUL diz o sentido das linhas.",
    dica: "Num triângulo retângulo, distância² = linhas² + colunas². A raiz quadrada é elevar a (1/2), com parênteses. A bússola que mostra \"3 ◄ oeste\" guarda que número? Cuidado: no Excel, =-3^2 dá 9." },
  { nome: "ALVO EM MOVIMENTO", est: 3, tipos: [3], pts: 6, tempo: 10, frota: [3, 2, 2, 1],
    txt: "Estes navios navegam. O eco mostra onde o navio ESTAVA; enquanto o torpedo viaja (20 m/s), o navio anda no rumo dele, na VELOCIDADE em nós. Mire onde ele VAI estar.",
    dica: "1 nó = 1852 m em 1 hora (3600 s). Quanto tempo o torpedo leva (metros ÷ 20)? Quantos metros o navio anda nesse tempo? Quantas casas são? Use as células de apoio da estação para não se perder." },
  { nome: "O SUBMARINO", est: 4, tipos: [4], pts: 7, tempo: 10, frota: [3, 2, 2, 1], prof: true,
    txt: "Submarinos inimigos! O sistema de lançamento só aceita um CÓDIGO: linha-coluna-profundidade (ex.: 4-9-120). O sonar está calibrado em 1500 m/s e o ECO VERTICAL mede a profundidade.",
    dica: "Monte o código com & e os traços entre aspas: linha & \"-\" & coluna & \"-\" & profundidade. O & junta o VALOR guardado. O eco vertical também é ida e volta." },
  { nome: "A SALVA", est: 5, tipos: [5], pts: 3, tempo: 15, frota: [3, 3, 3, 3, 3],
    txt: "Um comboio de 5 navios! Cinco submarinos da flotilha disparam juntos: cada um aparece numa linha da estação, com a SUA posição. E a salva só sai se o COMBUSTÍVEL pedido for a soma das 5 distâncias, em metros.",
    dica: "Escreva a linha 1 e desça a fórmula (alça, Ctrl+D ou Ctrl+Enter): cada linha usa os dados da própria linha. DISTÂNCIA (m) = som × eco ÷ 2. O COMBUSTÍVEL é a soma das distâncias: Alt+= na célula de baixo." },
  { nome: "O CONTRA-ATAQUE", est: 6, tipos: [6], pts: 8, tempo: 10, frota: [1, 1, 1, 1, 1, 1],
    txt: "O Almirante atira em você! O sonar passivo ouviu o torpedo dele em dois pontos (P1 e P2, com a hora) e ouviu o clique do lançamento (t0). O torpedo anda em linha reta e sempre na mesma velocidade. Afunde o lançador antes que o torpedo chegue.",
    dica: "De t1 a t2 o torpedo andou (P2 − P1). De t0 a t1 ele andou a mesma coisa vezes (t1 − t0) ÷ (t2 − t1). A origem é P1 menos esse caminho. Com horas, a razão entre dois intervalos já sai sem converter nada." },
  { nome: "A BATALHA FINAL", est: 0, tipos: [1, 2, 3, 4, 6], pts: 8, tempo: 8, frota: [4, 3, 2, 2], prof: true,
    txt: "A capitânia do Almirante Névoa. Os pings chegam misturados: cada turno acende a estação certa (eco, diagonal, móvel, submarino ou contra-ataque). Todas as suas estações precisam funcionar juntas, e o tempo é curto.",
    dica: "Cada estação calcula o seu tipo de ping. Use o treino para conferir as cinco antes do combate." }];
var BONUS = { pts: 40, erro: 10 };
var PISTA = 10, DERROTA = 10, DURACAO = 60 * 60, TREINOS = 3;
function maxRod(k) { var F = ROD[k].frota; return F.reduce(function (s, x) { return s + x; }, 0) * ROD[k].pts + F.length * 5 + 10; }
var TOTAL = [1, 2, 3, 4, 5, 6, 7].reduce(function (s, k) { return s + maxRod(k); }, 0) + BONUS.pts; // 622
var MEDALHAS = [[470, "🥇 OURO", 3], [340, "🥈 PRATA", 2], [190, "🥉 BRONZE", 1]];

// ---------------------------------------------------------------- frota e pings
function dentro(l, c) { return l >= 1 && l <= N && c >= 1 && c <= N; }
function frota(tam, g, comProf) {
  for (var t = 0; t < 500; t++) {
    var oc = {}, navios = [], ok = true;
    for (var i = 0; i < tam.length && ok; i++) {
      var colocado = false;
      for (var u = 0; u < 200 && !colocado; u++) {
        var hor = g.r() < 0.5, l = g.ent(1, hor ? N : N - tam[i] + 1), c = g.ent(1, hor ? N - tam[i] + 1 : N), cel = [];
        for (var j = 0; j < tam[i]; j++) cel.push(hor ? [l, c + j] : [l + j, c]);
        if (cel.every(function (x) { return !oc[x[0] + "," + x[1]]; })) {
          cel.forEach(function (x) { oc[x[0] + "," + x[1]] = i + 1; });
          navios.push({ cel: cel, hit: cel.map(function () { return false; }), prof: comProf ? 15 * g.ent(3, 20) : 0 }); colocado = true;
        }
      }
      if (!colocado) ok = false;
    }
    if (ok) return { navios: navios, oc: oc };
  }
  throw new Error("frota impossível");
}
function intactas(F) { var v = []; F.navios.forEach(function (n, i) { n.cel.forEach(function (x, j) { if (!n.hit[j]) v.push({ l: x[0], c: x[1], n: i }); }); }); return v; }
function livre(F, l, c) { return dentro(l, c) && !F.oc[l + "," + c]; }
// pings: cada tipo monta leituras coerentes com a geometria da rodada. "vals" vai para a estação; "alvo" é a casa certa.
var TRIPLAS = [[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6]];
function ping1(F, T, g) {
  for (var t = 0; t < 300; t++) {
    var d = g.um(DIRS), k = g.ent(1, 9), S = [T.l - d[0] * k, T.c - d[1] * k];
    if (!livre(F, S[0], S[1])) continue;
    var som = g.ent(1480, 1540), eco = r4(300 * k / som);
    return { tipo: 1, est: 1, vals: [S[0], S[1], d[0], d[1], som, eco], alvo: T, sub: S, k: k };
  }
  return null;
}
function ping2(F, T, g) {
  for (var t = 0; t < 400; t++) {
    var tri = g.r() < 0.85 ? g.um(TRIPLAS) : (function (k) { return [k, 0, k]; })(g.ent(2, 9)); // ternos pitagóricos ou eixo norte-sul (nunca leste-oeste puro: a raiz de quase zero quebraria)
    var sL = g.r() < 0.5 ? -1 : 1, sC = g.r() < 0.5 ? -1 : 1, dL = sL * tri[2], dC = sC * tri[1], S = [T.l - dL, T.c - dC];
    if (!livre(F, S[0], S[1])) continue;
    var som = g.ent(1480, 1540), eco = Math.ceil(300 * tri[0] / som * 10000) / 10000; // para cima: distância² − bússola² nunca fica negativa
    return { tipo: 2, est: 2, vals: [S[0], S[1], sL, dC, som, eco], alvo: T, sub: S, k: tri[0] };
  }
  return null;
}
function ping3(F, T, g) {
  for (var t = 0; t < 600; t++) {
    var d2 = g.um(DIRS), j = g.r() < 0.6 ? 1 : 2, P = [T.l - d2[0] * j, T.c - d2[1] * j];
    if (!dentro(P[0], P[1])) continue;
    var d = g.um(DIRS), k = g.ent(j === 2 ? 3 : 1, 9), S = [P[0] - d[0] * k, P[1] - d[1] * k];
    if (!livre(F, S[0], S[1])) continue;
    var v = r1(j * 72000 / (1852 * k));
    if (v > 40) continue;
    var som = g.ent(1480, 1540), eco = r4(300 * k / som);
    return { tipo: 3, est: 3, vals: [S[0], S[1], d[0], d[1], som, eco, d2[0], d2[1], v, 20], alvo: T, sub: S, k: k, antes: P };
  }
  return null;
}
function ping4(F, T, g, prof) {
  for (var t = 0; t < 300; t++) {
    var d = g.um(DIRS), k = g.ent(1, 9), S = [T.l - d[0] * k, T.c - d[1] * k];
    if (!livre(F, S[0], S[1])) continue;
    var D = prof || 15 * g.ent(3, 20), eco = k / 5, ecoV = D / 750;
    return { tipo: 4, est: 4, vals: [S[0], S[1], d[0], d[1], 1500, eco, ecoV], alvo: T, sub: S, k: k, prof: D, codigo: T.l + "-" + T.c + "-" + D };
  }
  return null;
}
function ping6(F, T, g) {
  for (var t = 0; t < 600; t++) {
    var a = g.ent(-2, 2), b = g.ent(-2, 2); if (!a && !b) continue;
    var q = g.ent(1, 3) * 5, m1 = g.ent(1, 3), m2 = g.ent(1, 3); if (m1 === m2) continue; // intervalos diferentes: sem a razão de tempos, erra
    var P1 = [T.l + a * m1, T.c + b * m1], P2 = [P1[0] + a * m2, P1[1] + b * m2];
    if (!dentro(P1[0], P1[1]) || !dentro(P2[0], P2[1])) continue;
    var t0 = g.ent(13 * 3600, 16 * 3600), t1 = t0 + m1 * q, t2 = t1 + m2 * q;
    return { tipo: 6, est: 6, vals: [P1[0], P1[1], t1 / 86400, P2[0], P2[1], t2 / 86400, t0 / 86400], alvo: T, p1: P1, p2: P2, seg: [t0, t1, t2] };
  }
  return null;
}
function pingSalva(F, g) {
  var vivas = intactas(F), porNavio = {}, alvos = [];
  g.emb(vivas).forEach(function (x) { if (!porNavio[x.n] && alvos.length < 5) { porNavio[x.n] = 1; alvos.push(x); } });
  vivas.forEach(function (x) { if (alvos.length < 5 && alvos.indexOf(x) < 0) alvos.push(x); });
  var linhas = alvos.map(function (T) { var p = null; for (var t = 0; t < 20 && !p; t++) p = ping1(F, T, g); return p; }).filter(Boolean);
  return { tipo: 5, est: 5, linhas: linhas, total: linhas.reduce(function (s, p) { return s + p.vals[4] * p.vals[5] / 2; }, 0) };
}
function pingDe(tipo, F, g) {
  if (tipo === 5) return pingSalva(F, g);
  var vivas = intactas(F);
  for (var t = 0; t < 50; t++) {
    var T = g.um(vivas), p = tipo === 1 ? ping1(F, T, g) : tipo === 2 ? ping2(F, T, g) : tipo === 3 ? ping3(F, T, g) : tipo === 4 ? ping4(F, T, g, F.navios[T.n].prof) : ping6(F, T, g);
    if (p) return p;
  }
  throw new Error("ping impossível");
}
// ---------------------------------------------------------------- o juiz: lê a mesa e decide
function temRef(f) { f = String(f == null ? "" : f); return f.charAt(0) === "=" && /\$?[A-Z]{1,3}\$?\d+/.test(f.replace(/"[^"]*"/g, "")); }
function casa(v) { if (typeof v !== "number" || !isFinite(v)) return null; var r = Math.round(v); return Math.abs(v - r) < 0.1 && r >= 1 && r <= N ? r : null; }
// m = { f: [fórmulas], v: [valores], t: [textos] } da estação; devolve { ok, l, c, msg }
function julga(p, m) {
  if (p.tipo === 4) {
    if (!temRef(m.f[0])) return { ok: false, msg: "mesa travada: o CÓDIGO não é fórmula" };
    var s = String(m.v[0]).trim(), x = /^(\d+)\s*-\s*(\d+)\s*-\s*(\d+)$/.exec(s);
    if (!x) return { ok: false, msg: "código inválido: " + (s || "vazio") };
    var l = +x[1], c = +x[2], D = +x[3];
    if (!dentro(l, c)) return { ok: false, msg: "código fora do mar: " + s };
    return { ok: l === p.alvo.l && c === p.alvo.c && D === p.prof, l: l, c: c, prof: D, msg: D !== p.prof && l === p.alvo.l && c === p.alvo.c ? "casa certa, profundidade errada (" + D + " m)" : "" };
  }
  if (!temRef(m.f[0]) || !temRef(m.f[1])) return { ok: false, msg: "mesa travada: só dispara com fórmula" };
  if (/^#/.test(String(m.t[0])) || /^#/.test(String(m.t[1]))) return { ok: false, msg: "a mesa mostra erro (" + (/^#/.test(String(m.t[0])) ? m.t[0] : m.t[1]) + ")" };
  var L = casa(m.v[0]), C = casa(m.v[1]);
  if (L == null || C == null) return { ok: false, msg: "coordenada quebrada (" + String(m.t[0]) + " ; " + String(m.t[1]) + "): o torpedo se perdeu" };
  return { ok: L === p.alvo.l && C === p.alvo.c, l: L, c: C, msg: "" };
}
function julgaSalva(p, m) {
  // m.linhas[i] = { f:[fL,fC,fD], v:[...], t:[...] }, m.total = { f, v }
  var combOk = temRef(m.total.f) && typeof m.total.v === "number" && Math.abs(m.total.v - p.total) <= 1;
  return { comb: combOk, tiros: p.linhas.map(function (q, i) { var r = julga(q, m.linhas[i]); if (!combOk) r = { ok: false, msg: "salva abortada: COMBUSTÍVEL errado" }; return r; }) };
}

// ---------------------------------------------------------------- exemplo resolvido (em palavras)
function nb(x, c) { return x.toLocaleString("pt-BR", { minimumFractionDigits: c || 0, maximumFractionDigits: c || 0 }); }
function seta(dl, dc) { return dl < 0 ? "▲ norte" : dl > 0 ? "▼ sul" : dc > 0 ? "► leste" : "◄ oeste"; }
function exemplo(p) {
  var v = p.vals, L = [];
  if (p.tipo === 1 || p.tipo === 4) {
    var dist = v[4] * v[5] / 2;
    L.push("Iara em (" + v[0] + ", " + v[1] + ") · rumo " + seta(v[2], v[3]) + " · som " + nb(v[4]) + " m/s · eco " + nb(v[5], p.tipo === 4 ? 1 : 4) + " s");
    L.push("O som vai e volta: " + nb(v[4]) + " × " + nb(v[5], p.tipo === 4 ? 1 : 4) + " ÷ 2 = " + nb(dist, 1) + " m até o navio → " + nb(dist, 1) + " ÷ 150 = " + nb(dist / 150, 2) + " casas.");
    L.push("A seta guarda " + v[2] + " na linha e " + v[3] + " na coluna → alvo: linha " + v[0] + " + (" + v[2] + ") × " + p.k + " = " + p.alvo.l + "; coluna " + v[1] + " + (" + v[3] + ") × " + p.k + " = " + p.alvo.c + ".");
    if (p.tipo === 4) L.push("Eco vertical " + nb(v[6], 3) + " s → 1500 × " + nb(v[6], 3) + " ÷ 2 = " + p.prof + " m → código " + p.codigo);
  } else if (p.tipo === 2) {
    L.push("Iara em (" + v[0] + ", " + v[1] + ") · eco " + nb(v[5], 4) + " s com som " + nb(v[4]) + " m/s → " + nb(v[4] * v[5] / 300, 2) + " casas em linha reta.");
    L.push("A bússola mostra " + Math.abs(v[3]) + (v[3] > 0 ? " ► leste" : v[3] < 0 ? " ◄ oeste" : "") + " e guarda " + v[3] + ". Linhas = raiz de (" + p.k + "² − " + Math.abs(v[3]) + "²) = " + Math.round(Math.sqrt(p.k * p.k - v[3] * v[3])) + ".");
    L.push("NORTE / SUL guarda " + v[2] + " → alvo: linha " + v[0] + " + (" + v[2] + ") × " + Math.round(Math.sqrt(p.k * p.k - v[3] * v[3])) + " = " + p.alvo.l + "; coluna " + v[1] + " + (" + v[3] + ") = " + p.alvo.c + ".");
  } else if (p.tipo === 3) {
    var dist3 = v[4] * v[5] / 2, ms = v[8] * 1852 / 3600, tt = dist3 / 20;
    L.push("O eco achou o navio a " + p.k + " casas " + seta(v[2], v[3]) + " do Iara, em (" + p.antes[0] + ", " + p.antes[1] + "). Ele navega " + seta(v[6], v[7]) + " a " + nb(v[8], 1) + " nós.");
    L.push(nb(v[8], 1) + " nós = " + nb(v[8], 1) + " × 1852 ÷ 3600 = " + nb(ms, 2) + " m/s. O torpedo leva " + nb(dist3, 1) + " ÷ 20 = " + nb(tt, 1) + " s.");
    L.push("Nesse tempo o navio anda " + nb(ms, 2) + " × " + nb(tt, 1) + " = " + nb(ms * tt, 1) + " m = " + nb(ms * tt / 150, 2) + " casa(s) → alvo (" + p.alvo.l + ", " + p.alvo.c + ").");
  } else if (p.tipo === 6) {
    var h = function (s) { var x = new Date(s * 1000); return x.toISOString().slice(11, 19); };
    L.push("O torpedo inimigo passou por (" + p.p1[0] + ", " + p.p1[1] + ") às " + h(p.seg[1]) + " e por (" + p.p2[0] + ", " + p.p2[1] + ") às " + h(p.seg[2]) + ". O lançamento foi às " + h(p.seg[0]) + ".");
    var dl = p.p2[0] - p.p1[0], dc = p.p2[1] - p.p1[1], raz = (p.seg[1] - p.seg[0]) / (p.seg[2] - p.seg[1]);
    L.push("De t1 a t2 ele andou (" + dl + ", " + dc + ") em " + (p.seg[2] - p.seg[1]) + " s. De t0 a t1 passaram " + (p.seg[1] - p.seg[0]) + " s: " + nb(raz, 2) + " vezes isso.");
    L.push("Origem = P1 − (P2 − P1) × " + nb(raz, 2) + " → linha " + p.p1[0] + " − (" + dl + ") × " + nb(raz, 2) + " = " + p.alvo.l + "; coluna " + p.p1[1] + " − (" + dc + ") × " + nb(raz, 2) + " = " + p.alvo.c + ".");
  }
  return L;
}

// ---------------------------------------------------------------- bônus: a mesa do Almirante (8 fórmulas, 1 com defeito)
var LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function bonusMundo(U) {
  var g = Sorte("BONUS|" + U), F = frota([3, 2, 2, 1], g), linhas = [];
  for (var i = 0; i < 4; i++) { var p = null; while (!p) p = ping1(F, g.um(intactas(F)), g); linhas.push(p); }
  // mesa nas colunas B..I, linhas 6..9: B linha, C coluna, D rumo↕, E rumo↔, F som, G eco | H alvo linha, I alvo coluna
  var form = function (r, qual) { return qual === 0 ? "=B" + r + "+D" + r + "*F" + r + "*G" + r + "/300" : "=C" + r + "+E" + r + "*F" + r + "*G" + r + "/300"; };
  var cel = []; for (var r = 6; r <= 9; r++) { cel.push(["H" + r, form(r, 0), r, 0]); cel.push(["I" + r, form(r, 1), r, 1]); }
  var defe = g.um(cel), tipo = g.ent(0, 2), r0 = defe[2], q = defe[3], p0 = linhas[r0 - 6];
  var certo = q === 0 ? p0.alvo.l : p0.alvo.c, ruim;
  for (var t = 0; t < 50; t++) {
    if (tipo === 0) ruim = g.um([-3, -2, -1, 1, 2, 3].map(function (d) { return certo + d; }).filter(function (v) { return v >= 1 && v <= N; }));
    else if (tipo === 1) ruim = q === 0 ? "=(B" + r0 + "+D" + r0 + ")*F" + r0 + "*G" + r0 + "/300" : "=(C" + r0 + "+E" + r0 + ")*F" + r0 + "*G" + r0 + "/300";
    else ruim = q === 0 ? "=B" + r0 + "+E" + r0 + "*F" + r0 + "*G" + r0 + "/300" : "=C" + r0 + "+D" + r0 + "*F" + r0 + "*G" + r0 + "/300";
    var vr = bonusValor(ruim, p0, q);
    if (vr == null || Math.abs(vr - certo) > 0.5) break;
    tipo = (tipo + 1) % 3;
  }
  defe = defe.slice(); defe[1] = ruim;
  return { linhas: linhas, cel: cel.map(function (x) { return x[0] === defe[0] ? defe : x; }), defeito: defe[0], tipo: tipo };
}
function bonusValor(f, p, q) {
  if (typeof f === "number") return f;
  var v = p.vals, mp = { B: v[0], C: v[1], D: v[2], E: v[3], F: v[4], G: v[5] };
  var expr = String(f).slice(1).replace(/([B-G])\d+/g, function (m, c) { return "(" + mp[c] + ")"; });
  try { return Function("return " + expr)(); } catch (e) { return null; }
}

if (PALCO.teste) PALCO.teste.sonar = { ROD: ROD, EST: EST, frota: frota, intactas: intactas, pingDe: pingDe, ping1: ping1, ping2: ping2, ping3: ping3, ping4: ping4, ping6: ping6,
  pingSalva: pingSalva, julga: julga, julgaSalva: julgaSalva, casa: casa, temRef: temRef, exemplo: exemplo, Sorte: Sorte, maxRod: maxRod, TOTAL: TOTAL, bonusMundo: bonusMundo, bonusValor: bonusValor };

// ================================================================ INTERFACE
var CSS = ".radar{position:relative;width:100%;max-width:300px;aspect-ratio:1;margin:6px auto;border-radius:50%;background:radial-gradient(circle,#052b1c 0%,#021a11 70%,#010d08 100%);box-shadow:0 0 0 3px #0f4d32,0 0 18px rgba(57,255,20,.25) inset}" +
  ".radar canvas{width:100%;height:100%;display:block;border-radius:50%}" +
  ".cd{width:74px;height:74px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 26px Consolas,monospace;color:#FFD447;margin:0 auto}" +
  ".casco{display:flex;gap:4px;justify-content:center;margin:6px 0}.casco i{width:26px;height:10px;border-radius:3px;background:#2E9E5B}.casco i.x{background:#5a1a1a}" +
  ".diario{font:12px Consolas,monospace;max-height:120px;overflow:auto;background:#020f0a;border:1px solid #0f4d32;border-radius:8px;padding:6px;color:#9fe8b8}" +
  ".diario div{border-bottom:1px dashed #0f3d28;padding:2px 0}.maq{white-space:pre-wrap}.bfogo{font-size:22px!important;letter-spacing:2px;background:#C0392B!important}" +
  "@keyframes trem{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}.treme{animation:trem .3s 2}" +
  "@keyframes entraLado{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}.lado{animation:entraLado .45s ease-out}";
function injetaCSS() { if (!document.getElementById("sonar5css")) { var s = document.createElement("style"); s.id = "sonar5css"; s.textContent = CSS; document.head.appendChild(s); } }
function dorme(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function colL(i) { return LETRAS[i]; } // 0 = A
var C0 = 13; // coluna N (índice 13) é a primeira da estação
function endEst(e, i, r) { return colL(C0 + i) + r; }

return function sonar(c) {
  injetaCSS();
  var U = PALCO.S.usuario, CH = "palco_sonar5_" + U;
  var st = { inicio: 0, rod: {}, bonus: null, bErr: 0, bUlt: "", vba: null };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function R_(k) { return st.rod[k] || (st.rod[k] = { pts: 0, venceu: false, tent: 0, derrotas: 0, dica: false, treinos: 0 }); }
  function pontos() { var s = 0; for (var k = 1; k <= 7; k++) { var x = st.rod[k]; if (x) s += x.pts - (x.dica ? PISTA : 0) - x.derrotas * DERROTA; } return s + (st.bonus || 0); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function vale(x) { return resta() > 0 ? x : Math.ceil(x / 2); }
  function aberta(k) { return k === 1 || (st.rod[k - 1] && (st.rod[k - 1].venceu || st.rod[k - 1].pts > 0)) || !!(PALCO.livre && PALCO.livre()); }
  var tela = 0;
  function nova() { PALCO.paraTudo(); tela++; return tela; }

  // ============================================================ PLANILHA: mar e estações
  function borda(rg, cor, quais) { (quais || ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"]).forEach(function (x) { var b = rg.format.borders.getItem(x); b.style = "Continuous"; b.color = cor; }); }
  async function existe(nome) { return Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(nome); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; }); }
  async function montaMar() {
    await PALCO.aba(ABA);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      ws.showGridlines = false;
      var tudo = ws.getRange("A:W"); tudo.format.font.name = "Segoe UI"; tudo.format.font.size = 10; tudo.format.verticalAlignment = "Center";
      ws.getRange("A:A").format.columnWidth = 8; ws.getRange("B:B").format.columnWidth = 22; ws.getRange("C:L").format.columnWidth = 26; ws.getRange("M:M").format.columnWidth = 16; ws.getRange("N:W").format.columnWidth = 70;
      ws.getRange("B1:W3").format.fill.color = "#021a11";
      ws.getRange("B1").values = [["🌊 BATALHA NAVAL DO SONAR · Operação Amazônia Azul"]]; ws.getRange("B1").format.font.size = 17; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#39FF14";
      ws.getRange("1:1").format.rowHeight = 30;
      ws.getRange("B2").values = [["Submarino Iara (amarelo) contra a frota escondida do Almirante Névoa. Cada casa = 150 m · linha 1 ao norte, coluna 1 a oeste."]]; ws.getRange("B2").format.font.color = "#CFEFD9";
      ws.getRange("B3").values = [["🧮 Ferramentas: = + − * / ^ & ( ) · F2 · alça / Ctrl+D / Ctrl+Enter · Alt+= · Ctrl+' · Ctrl+Shift+~ (Geral)"]]; ws.getRange("B3").format.font.color = "#8FD19E"; ws.getRange("B3").format.font.italic = true; ws.getRange("B3").format.font.size = 9;
      ws.getRange("5:15").format.rowHeight = 26;
      var cab = ws.getRange("C5:L5"); cab.values = [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]; cab.format.fill.color = "#05263A"; cab.format.font.color = "#7FD1FF"; cab.format.font.bold = true; cab.format.horizontalAlignment = "Center";
      var lat = ws.getRange("B6:B15"); lat.values = [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10]]; lat.format.fill.color = "#05263A"; lat.format.font.color = "#7FD1FF"; lat.format.font.bold = true; lat.format.horizontalAlignment = "Center";
      ws.getRange("B5").values = [["L\\C"]]; ws.getRange("B5").format.fill.color = "#05263A"; ws.getRange("B5").format.font.color = "#7FD1FF"; ws.getRange("B5").format.font.size = 8;
      pintaNevoa(ws);
      borda(ws.getRange("C6:L15"), "#123F5A");
      ws.getRange("B17").values = [["LEGENDA:  ≈ névoa   • água   ✖ acerto   ⚓ navio afundado"]]; ws.getRange("B17").format.font.color = "#1F6F8B"; ws.getRange("B17").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      ws.getRange("C6").select();
      await ctx.sync();
    });
  }
  function pintaNevoa(ws) {
    var m = ws.getRange("C6:L15"), v = [];
    for (var i = 0; i < N; i++) { var l = []; for (var j = 0; j < N; j++) l.push("≈"); v.push(l); }
    m.values = v; m.format.fill.color = "#0B3D5C"; m.format.font.color = "#2E6F94"; m.format.font.size = 12; m.format.horizontalAlignment = "Center"; m.format.font.bold = false;
  }
  function celMar(l, c) { return colL(1 + c) + (5 + l); } // coluna C = c 1
  async function montaEstacao(e) {
    var E = EST[e], r0 = E.r0;
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), tit = ws.getRange("N" + r0 + ":W" + r0).load("values");
      await ctx.sync();
      if (String(tit.values[0][0]).indexOf("ESTAÇÃO " + e) === 0) return;
      tit.values = [["ESTAÇÃO " + e + " · " + E.nome, "", "", "", "", "", "", "", "", ""]]; tit.format.fill.color = E.cor; tit.format.font.color = "#FFFFFF"; tit.format.font.bold = true;
      var nl = E.le.length, ult = colL(C0 + nl - 1);
      var lab = ws.getRange("N" + (r0 + 1) + ":" + ult + (r0 + 1)); lab.values = [E.le.map(function (x) { return "📡 " + x[0]; })];
      lab.format.fill.color = "#0B2A1E"; lab.format.font.color = "#9fe8b8"; lab.format.font.size = 8; lab.format.wrapText = true; lab.format.horizontalAlignment = "Center";
      var nLin = E.salva ? 5 : 1, lr = r0 + 2;
      var leit = ws.getRange("N" + lr + ":" + ult + (lr + nLin - 1));
      leit.numberFormat = Array(nLin).fill(0).map(function () { return E.le.map(function (x) { return NF[x[1]]; }); });
      leit.format.fill.color = "#021a11"; leit.format.font.color = "#39FF14"; leit.format.font.name = "Consolas"; leit.format.font.bold = true; leit.format.horizontalAlignment = "Center";
      borda(ws.getRange("N" + (r0 + 1) + ":" + ult + (lr + nLin - 1)), "#0f4d32");
      if (E.salva) {
        var rl = ws.getRange(colL(C0 + nl) + (r0 + 1) + ":" + colL(C0 + nl + 2) + (r0 + 1)); rl.values = [E.resp]; rl.format.fill.color = "#7A5C00"; rl.format.font.color = "#FFF3C4"; rl.format.font.bold = true; rl.format.font.size = 8; rl.format.wrapText = true; rl.format.horizontalAlignment = "Center";
        var rc = ws.getRange(colL(C0 + nl) + lr + ":" + colL(C0 + nl + 2) + (lr + 4)); rc.format.fill.color = "#FFF3C4"; rc.format.font.bold = true; rc.format.horizontalAlignment = "Center";
        borda(rc, "#D9A441");
        var tl = ws.getRange(colL(C0 + nl + 1) + (lr + 5)); tl.values = [["⛽ COMBUSTÍVEL (m) ✍️"]]; tl.format.font.bold = true; tl.format.font.color = "#922B21"; tl.format.horizontalAlignment = "Right";
        var tc = ws.getRange(colL(C0 + nl + 2) + (lr + 5)); tc.format.fill.color = "#FFD447"; tc.format.font.bold = true; tc.format.horizontalAlignment = "Center"; borda(tc, "#922B21");
      } else {
        var nr = E.resp.length, ar = r0 + 3;
        var al = ws.getRange("N" + ar + ":W" + ar), rot = E.resp.slice(); while (rot.length < 10) rot.push("apoio ✏️");
        al.values = [rot]; al.format.font.size = 8; al.format.wrapText = true; al.format.horizontalAlignment = "Center"; al.format.font.bold = true; al.format.font.color = "#7A5C00";
        ws.getRange(colL(C0 + nr) + ar + ":W" + ar).format.font.color = "#9AA5AE";
        var resp = ws.getRange("N" + (ar + 1) + ":" + colL(C0 + nr - 1) + (ar + 1)); resp.format.fill.color = "#FFD447"; resp.format.font.bold = true; resp.format.font.size = 11; resp.format.horizontalAlignment = "Center";
        borda(resp, "#7A5C00");
        var apoio = ws.getRange(colL(C0 + nr) + (ar + 1) + ":W" + (ar + 1)); apoio.format.fill.color = "#F4F6F7"; borda(apoio, "#D5DBDB");
      }
      await ctx.sync();
    });
  }
  // ---- leituras e mesa
  async function escreveLeituras(p, acende) {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), E = EST[p.est], ult = colL(C0 + E.le.length - 1), lr = E.r0 + 2;
      if (p.tipo === 5) {
        var v = []; for (var i = 0; i < 5; i++) v.push(p.linhas[i] ? p.linhas[i].vals : E.le.map(function () { return ""; }));
        ws.getRange("N" + lr + ":" + ult + (lr + 4)).values = v;
      } else ws.getRange("N" + lr + ":" + ult + lr).values = [p.vals];
      if (acende && acende.length > 1) acende.forEach(function (e) { var t = ws.getRange("N" + EST[e].r0 + ":W" + EST[e].r0); t.format.fill.color = e === p.est ? "#39FF14" : EST[e].cor; t.format.font.color = e === p.est ? "#021a11" : "#FFFFFF"; });
      await ctx.sync();
    });
  }
  async function leMesa(p) {
    return Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA), E = EST[p.est];
      try { ctx.workbook.application.calculate(Excel.CalculationType.recalculate); } catch (e) {}
      if (p.tipo === 5) {
        var nl = E.le.length, lr = E.r0 + 2, rg = ws.getRange(colL(C0 + nl) + lr + ":" + colL(C0 + nl + 2) + (lr + 4)).load("formulas,values,text"), tt = ws.getRange(colL(C0 + nl + 2) + (lr + 5)).load("formulas,values");
        await ctx.sync();
        return { linhas: rg.values.map(function (l, i) { return { f: rg.formulas[i], v: l, t: rg.text[i] }; }), total: { f: tt.formulas[0][0], v: tt.values[0][0] } };
      }
      var nr = E.resp.length, r = ws.getRange("N" + (E.r0 + 4) + ":" + colL(C0 + nr - 1) + (E.r0 + 4)).load("formulas,values,text");
      await ctx.sync();
      return { f: r.formulas[0], v: r.values[0], t: r.text[0] };
    });
  }
  async function pintaCasa(l, c, tipo) {
    var cor = { agua: ["#7FB3D5", "#1B4F72", "•"], hit: ["#C0392B", "#FFFFFF", "✖"], afundou: ["#2B2B2B", "#FFD447", "⚓"] }[tipo];
    await Excel.run(async function (ctx) { var r = ctx.workbook.worksheets.getItem(ABA).getRange(celMar(l, c)); r.values = [[cor[2]]]; r.format.fill.color = cor[0]; r.format.font.color = cor[1]; r.format.font.bold = true; await ctx.sync(); }).catch(function () {});
  }

  // ============================================================ ANIMAÇÕES (formas do Office.js, frame a frame)
  var G = null, fxN = 0;
  function TIPO(n) { var m = { ellipse: "Ellipse", rightArrow: "RightArrow", irregularSeal1: "IrregularSeal1", star5: "Star5", roundRectangle: "RoundRectangle" }; return (Excel.GeometricShapeType && Excel.GeometricShapeType[n]) || m[n]; }
  async function geo() {
    if (G) return G;
    await Excel.run(async function (ctx) { var r = ctx.workbook.worksheets.getItem(ABA).getRange("C6:L15").load("left,top,width,height"); await ctx.sync(); G = { x: r.left, y: r.top, w: r.width / N, h: r.height / N }; }).catch(function () { G = { x: 60, y: 120, w: 26, h: 26 }; });
    return G;
  }
  function centro(l, c) { return { x: G.x + (c - 0.5) * G.w, y: G.y + (l - 0.5) * G.h }; }
  async function anima(fn) { try { await geo(); await Excel.run(async function (ctx) { await fn(ctx.workbook.worksheets.getItem(ABA), ctx); }); } catch (e) { /* sem formas nesta versão do Excel: o jogo segue sem animação */ } }
  function forma(ws, tipo, x, y, w, h, cor) {
    var s = ws.shapes.addGeometricShape(TIPO(tipo)); s.name = "fx_" + (++fxN); s.left = x - w / 2; s.top = y - h / 2; s.width = w; s.height = h;
    if (cor) s.fill.setSolidColor(cor); else s.fill.clear();
    return s;
  }
  function poe(s, x, y, w, h) { s.left = x - w / 2; s.top = y - h / 2; s.width = w; s.height = h; }
  async function limpaFx(tudo) {
    await anima(async function (ws, ctx) { var sh = ws.shapes.load("items/name"); await ctx.sync(); sh.items.forEach(function (s) { if (/^(fx_|mk_)/.test(s.name) || (tudo && s.name === "IARA")) s.delete(); }); await ctx.sync(); });
  }
  async function iara(l, c, anim) {
    await anima(async function (ws, ctx) {
      var sh = ws.shapes.load("items/name"); await ctx.sync();
      var s = sh.items.filter(function (x) { return x.name === "IARA"; })[0], p = centro(l, c);
      if (!s) { s = ws.shapes.addGeometricShape(TIPO("ellipse")); s.name = "IARA"; s.fill.setSolidColor("#FFD447"); s.lineFormat.color = "#1B1B1B"; s.lineFormat.weight = 2; poe(s, p.x, p.y, G.w * 0.8, G.h * 0.55); await ctx.sync(); return; }
      s.load("left,top,width,height"); await ctx.sync();
      var x0 = s.left + s.width / 2, y0 = s.top + s.height / 2, n = anim ? 8 : 1;
      for (var f = 1; f <= n; f++) { poe(s, x0 + (p.x - x0) * f / n, y0 + (p.y - y0) * f / n, G.w * 0.8, G.h * 0.55); await ctx.sync(); if (anim) await dorme(25); }
    });
  }
  async function pingAnim(l, c, raio) {
    await anima(async function (ws, ctx) {
      var p = centro(l, c), s = forma(ws, "ellipse", p.x, p.y, 6, 6, null); s.lineFormat.color = "#39FF14"; s.lineFormat.weight = 2;
      for (var f = 1; f <= 9; f++) { var d = 6 + f * (raio * 2 - 6) / 9; poe(s, p.x, p.y, d, d); s.lineFormat.transparency = f / 11; await ctx.sync(); await dorme(30); }
      s.delete(); await ctx.sync();
    });
  }
  async function torpedo(a, b, cor) {
    await anima(async function (ws, ctx) {
      var dx = b.x - a.x, dy = b.y - a.y, s = forma(ws, "rightArrow", a.x, a.y, 20, 9, cor || "#E5E7E9"); s.lineFormat.color = "#1B1B1B"; s.rotation = Math.atan2(dy, dx) * 180 / Math.PI;
      for (var f = 1; f <= 12; f++) { poe(s, a.x + dx * f / 12, a.y + dy * f / 12, 20, 9); await ctx.sync(); await dorme(22); }
      s.delete(); await ctx.sync();
    });
  }
  async function explosao(p, grande) {
    await anima(async function (ws, ctx) {
      var s = forma(ws, "irregularSeal1", p.x, p.y, 8, 8, "#FF7A00"); s.lineFormat.color = "#FFD447"; s.lineFormat.weight = 2;
      var m = grande ? 70 : 46;
      for (var f = 1; f <= 7; f++) { poe(s, p.x, p.y, 8 + f * (m - 8) / 7, 8 + f * (m - 8) / 7); s.rotation = f * 12; await ctx.sync(); await dorme(30); }
      for (f = 1; f <= 4; f++) { s.fill.transparency = f / 5; await ctx.sync(); await dorme(30); }
      s.delete(); await ctx.sync();
    });
  }
  async function respingo(p) {
    await anima(async function (ws, ctx) {
      var s = forma(ws, "ellipse", p.x, p.y, 6, 6, "#AED6F1"); s.lineFormat.color = "#FFFFFF";
      for (var f = 1; f <= 7; f++) { poe(s, p.x, p.y, 6 + f * 5, 6 + f * 5); s.fill.transparency = f / 8; await ctx.sync(); await dorme(30); }
      s.delete(); await ctx.sync();
    });
  }
  async function faixa(txt, cor, ms) {
    await anima(async function (ws, ctx) {
      var w = G.w * N, s = ws.shapes.addTextBox(txt); s.name = "fx_" + (++fxN); s.left = G.x; s.top = G.y + G.h * 4; s.width = w; s.height = G.h * 2;
      s.fill.setSolidColor(cor || "#021a11"); s.lineFormat.color = "#39FF14"; s.fill.transparency = 0.9;
      try { s.textFrame.textRange.font.color = "#FFFFFF"; s.textFrame.textRange.font.size = 20; s.textFrame.textRange.font.bold = true; s.textFrame.horizontalAlignment = "Center"; s.textFrame.verticalAlignment = "Middle"; } catch (e) {}
      for (var f = 1; f <= 6; f++) { s.fill.transparency = 0.9 - f * 0.15; s.top = G.y + G.h * 4 + (6 - f) * 4; await ctx.sync(); await dorme(30); }
      await dorme(ms || 1100); s.delete(); await ctx.sync();
    });
  }
  async function fogos() {
    await anima(async function (ws, ctx) {
      var cores = ["#FFD447", "#39FF14", "#FF6B6B", "#7FD1FF", "#F39C12", "#FFFFFF"], v = [];
      for (var onda = 0; onda < 3; onda++) {
        for (var i = 0; i < 6; i++) { var l = 1 + Math.random() * 9, cc = 1 + Math.random() * 9, p = centro(l, cc), s = forma(ws, "star5", p.x, p.y, 14 + Math.random() * 20, 14 + Math.random() * 20, cores[(i + onda) % cores.length]); s.lineFormat.visible = false; v.push(s); }
        await ctx.sync(); await dorme(260);
      }
      v.forEach(function (s) { s.delete(); }); await ctx.sync();
    });
  }
  async function marcador(l, c, cor) { await anima(async function (ws, ctx) { var p = centro(l, c), s = forma(ws, "ellipse", p.x, p.y, G.w * 0.45, G.h * 0.45, cor); s.name = "mk_" + (++fxN); s.lineFormat.color = "#FFFFFF"; await ctx.sync(); }); }

  // ============================================================ RADAR DO PAINEL (canvas animado)
  function radar(cv, estado, minha) {
    var ctx = cv.getContext("2d"), W = cv.width = 300, H = cv.height = 300, ang = 0;
    function quadro() {
      if (minha !== tela || !document.body.contains(cv)) return;
      ctx.clearRect(0, 0, W, H); ctx.strokeStyle = "rgba(57,255,20,.35)"; ctx.lineWidth = 1;
      for (var r = 30; r < 150; r += 30) { ctx.beginPath(); ctx.arc(150, 150, r, 0, 7); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(150, 300); ctx.moveTo(0, 150); ctx.lineTo(300, 150); ctx.stroke();
      for (var i = 0; i <= N; i++) { ctx.strokeStyle = "rgba(57,255,20,.08)"; ctx.beginPath(); ctx.moveTo(30 + i * 24, 30); ctx.lineTo(30 + i * 24, 270); ctx.moveTo(30, 30 + i * 24); ctx.lineTo(270, 30 + i * 24); ctx.stroke(); }
      var g = ctx.createLinearGradient(150, 150, 150 + 140 * Math.cos(ang), 150 + 140 * Math.sin(ang)); g.addColorStop(0, "rgba(57,255,20,.6)"); g.addColorStop(1, "rgba(57,255,20,0)");
      ctx.fillStyle = "rgba(57,255,20,.12)"; ctx.beginPath(); ctx.moveTo(150, 150); ctx.arc(150, 150, 140, ang - 0.5, ang); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(150, 150); ctx.lineTo(150 + 140 * Math.cos(ang), 150 + 140 * Math.sin(ang)); ctx.stroke();
      (estado.blips || []).forEach(function (b) { var x = 30 + (b.c - 0.5) * 24, y = 30 + (b.l - 0.5) * 24; ctx.fillStyle = b.cor; ctx.beginPath(); ctx.arc(x, y, b.r || 5, 0, 7); ctx.fill(); });
      if (estado.iara) { var x = 30 + (estado.iara[1] - 0.5) * 24, y = 30 + (estado.iara[0] - 0.5) * 24; ctx.fillStyle = "#FFD447"; ctx.beginPath(); ctx.ellipse(x, y, 9, 6, 0, 0, 7); ctx.fill(); }
      ang += 0.06; requestAnimationFrame(quadro);
    }
    quadro();
  }

  // ============================================================ MAPA DA OPERAÇÃO
  function mapa() {
    var minha = nova(), p = pontos(), m = medalha(p);
    var h = PALCO.topo("BATALHA NAVAL <span>DO SONAR</span>") +
      '<div class="topo"><div class="sub" style="margin:0">⚓ ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(p / TOTAL * 100)) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Operação Amazônia Azul</div><div class="tarefa maq" id="maq" style="font-size:15px"></div>' +
        '<ol class="passos"><li>Você não vê os navios: só tem as leituras do sonar e a sua MESA DE TIRO (fórmulas, na aba BATALHA NAVAL).</li>' +
        "<li>A cada turno o sonar escreve leituras NOVAS e a contagem corre. O torpedo sai com o que a mesa calcular: só fórmula acompanha.</li>" +
        "<li>Errou? Água, e o Almirante descobre onde você está. O casco do Iara aguenta 5 impactos.</li>" +
        "<li>7 rodadas, uma regra nova em cada. Treino grátis (3 pings) antes do combate. Pista mediadora: −10. Medalhas: 🥉 190 · 🥈 340 · 🥇 470.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var x = st.rod[k] || {}, ab = aberta(k), ic = ["", "📡", "📐", "🚢", "🔱", "🎆", "🛡️", "👑"][k];
      h += '<div class="etapa ' + (x.venceu ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + (EST[ROD[k].est] || { cor: "#B8860B" }).cor + '"><div class="ic">' + (x.venceu ? "✅" : ab ? ic : "🔒") + "</div>" +
        '<div class="tx"><b>RODADA ' + k + " · " + ROD[k].nome + "</b><small>" + ROD[k].pts + " pts por acerto · " + ROD[k].tempo + " s por turno" + (x.derrotas ? " · " + x.derrotas + " derrota(s)" : "") + '</small></div><div class="estado">' + (x.pts || 0) + "/" + maxRod(k) + "</div></div>";
    }
    h += '<div class="etapa ' + (st.bonus != null ? "feita" : "atual") + '" data-k="8" style="border-left:6px solid #B8860B"><div class="ic">' + (st.bonus != null ? "✅" : "🕵️") + '</div><div class="tx"><b>BÔNUS · A MESA DO ALMIRANTE</b><small>vale ' + BONUS.pts + ' pts · Ctrl+\' e F2</small></div><div class="estado">' + (st.bonus != null ? "+" + st.bonus : "★") + "</div></div>" +
      '<div class="etapa atual" data-k="9" style="border-left:6px solid #6C3483"><div class="ic">🎮</div><div class="tx"><b>VERSÃO VBA (arquivo .xlsm)</b><small>o mesmo jogo em macros · registre os pontos aqui</small></div><div class="estado">' + (st.vba ? st.vba.pontos : "▶") + "</div></div>" +
      '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { var k = +el.dataset.k; if (k === 8) bonus(); else if (k === 9) vba(); else briefing(k); }; });
    var mq = document.getElementById("maq");
    if (mq) { var txt = "Tenente Marina no sonar: \"Comandante, a frota do Almirante Névoa está escondida no nosso mar. Eu entrego as leituras; a sua mesa de tiro decide para onde vai cada torpedo.\"", i = 0; (function escreve() { if (minha !== tela || !document.body.contains(mq)) return; mq.textContent = txt.slice(0, ++i); if (i < txt.length) setTimeout(escreve, 18); })(); }
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ BRIEFING DA RODADA (+ treino)
  function estacoesDe(k) { return ROD[k].est ? [ROD[k].est] : [1, 2, 3, 4, 6]; }
  async function preparaAba(k) {
    var ok = await existe(ABA);
    if (!ok) await montaMar();
    G = null;
    var est = estacoesDe(k);
    for (var i = 0; i < est.length; i++) await montaEstacao(est[i]);
  }
  async function briefing(k) {
    var minha = nova(), Rk = ROD[k], x = R_(k);
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("RODADA <span>" + k + "</span>") + '<div class="msg">Preparando o mar e a estação de tiro...</div>';
    try { await preparaAba(k); } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    if (minha !== tela) return;
    var ex = null, g = Sorte("EX|" + U + "|" + k), F = frota(Rk.frota, g, Rk.prof);
    var tipoEx = Rk.tipos[0], exL = tipoEx === 5 ? ["Cinco submarinos, uma linha cada: a mesma conta da rodada 1, feita na linha de cada um.", "DISTÂNCIA (m) = som × eco ÷ 2 (só a ida).", "COMBUSTÍVEL = soma das 5 distâncias. Sem ele certo, a salva não sai."]
      : k === 7 ? ["Todas as estações juntas. Cada turno acende a estação do tipo de ping que chegou.", "Treine as cinco antes do combate."] : exemplo((ex = pingDe(tipoEx, F, g)));
    var h = PALCO.topo("RODADA " + k + " · <span>" + esc(Rk.nome) + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">' + Rk.pts + " pts por acerto · " + Rk.tempo + " s por turno · " + (x.pts || 0) + "/" + maxRod(k) + ' pts</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa lado" style="border-left:6px solid ' + (EST[Rk.est] || { cor: "#B8860B" }).cor + '"><div class="etiq">Briefing da Tenente Marina</div><div class="tarefa" style="font-size:14px">' + esc(Rk.txt) + "</div>" +
      '<div class="dica" style="margin-top:8px"><b>EXEMPLO RESOLVIDO</b><br>' + exL.map(esc).join("<br>") + "</div>" +
      '<div class="dica" id="dz" style="margin-top:8px;display:' + (x.dica ? "" : "none") + '">💡 ' + esc(Rk.dica) + "</div>" +
      '<div class="dica" style="margin-top:8px">Escreva as fórmulas nas células amarelas da ' + (Rk.est ? "ESTAÇÃO " + Rk.est + " · " + EST[Rk.est].nome : "todas as estações") + '. As células cinza de apoio são livres para contas intermediárias.</div></div>' +
      '<div class="caixa"><div class="etiq">🧪 Treino (' + (TREINOS - x.treinos) + ' de ' + TREINOS + ' pings grátis)</div><div class="msg" id="msT" style="display:none"></div>' +
      '<div class="linha"><button class="sec" id="btT"' + (x.treinos >= TREINOS ? " disabled" : "") + '>🧪 PING DE TREINO</button><button class="sec" id="btEst">📍 IR PARA A ESTAÇÃO</button></div></div>' +
      '<div class="linha"><button class="bfogo" id="btC">⚔️ COMBATE</button></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ MAPA</button><button class="sec" id="btD"' + (x.dica ? " disabled" : "") + ">💡 PISTA (−" + PISTA + ' pts)</button><button class="sec" id="btR">↺ REMONTAR ABA</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btD").onclick = function () { x.dica = true; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btR").onclick = async function () { this.disabled = true; await montaMar(); briefing(k); };
    document.getElementById("btEst").onclick = function () { var e = Rk.est || 1; Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA); ws.activate(); ws.getRange("N" + (EST[e].r0 + (EST[e].salva ? 2 : 4))).select(); await ctx.sync(); }).catch(function () {}); };
    document.getElementById("btC").onclick = function () { combate(k); };
    document.getElementById("btT").onclick = async function () {
      var bt = this; bt.disabled = true; x.treinos++; salva();
      var gt = Sorte("TREINO|" + U + "|" + k + "|" + x.treinos), Ft = frota(Rk.frota, gt, Rk.prof), p = pingDe(gt.um(Rk.tipos), Ft, gt), ms = document.getElementById("msT");
      ms.style.display = ""; ms.className = "msg"; ms.textContent = "📡 Ping de treino na ESTAÇÃO " + p.est + "...";
      await limpaFx(); await escreveLeituras(p, estacoesDe(k));
      if (p.sub) { await iara(p.sub[0], p.sub[1], false); await pingAnim(p.sub[0], p.sub[1], 40); }
      await dorme(900);
      var m = await leMesa(p), txt = [], acertou;
      if (p.tipo === 5) {
        var j5 = julgaSalva(p, m); acertou = j5.comb && j5.tiros.every(function (t) { return t.ok; });
        txt.push(j5.comb ? "⛽ combustível certo" : "⛽ combustível ERRADO (pedido " + nb(+m.total.v || 0, 1) + " m; o certo é " + nb(p.total, 1) + " m)");
        j5.tiros.forEach(function (t, i) { txt.push("Sub " + (i + 1) + ": " + (t.ok ? "✅" : "✖ " + (t.msg || "mirou em (" + t.l + ", " + t.c + ")")) + " · alvo real (" + p.linhas[i].alvo.l + ", " + p.linhas[i].alvo.c + ")"); });
        for (var i = 0; i < p.linhas.length; i++) await marcador(p.linhas[i].alvo.l, p.linhas[i].alvo.c, "#FF6B6B");
      } else {
        var j = julga(p, m); acertou = j.ok;
        txt.push((j.ok ? "✅ A sua mesa acertou! " : "✖ " + (j.msg || "A sua mesa mirou em (" + j.l + ", " + j.c + ")") + ". ") + "Alvo real: (" + p.alvo.l + ", " + p.alvo.c + ")" + (p.tipo === 4 ? " · código " + p.codigo : "") + ".");
        await marcador(p.alvo.l, p.alvo.c, "#FF6B6B");
        if (j.l && !j.ok) await marcador(j.l, j.c, "#7FD1FF");
      }
      ms.className = "msg " + (acertou ? "ok" : "erro"); ms.innerHTML = txt.map(esc).join("<br>") + (acertou ? "" : "<br><small>Vermelho = alvo real · azul = onde a sua mesa mirou.</small>");
      PALCO.som(acertou ? "ok" : "erro");
      bt.disabled = x.treinos >= TREINOS; bt.textContent = "🧪 PING DE TREINO (" + (TREINOS - x.treinos) + ")";
    };
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ COMBATE
  async function combate(k) {
    var minha = nova(), Rk = ROD[k], x = R_(k);
    x.tent++; salva();
    var g = Sorte("SONAR|" + U + "|" + k + "|" + x.tent), F = frota(Rk.frota, g, Rk.prof), casco = 5, estado = { blips: [], iara: null }, diario = [];
    R.innerHTML = PALCO.topo("COMBATE · <span>RODADA " + k + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="sub"></div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa" style="text-align:center"><div class="radar"><canvas id="rd"></canvas></div><div class="cd" id="cd">--</div>' +
      '<div class="casco" id="casco"></div><div class="etiq" id="frota" style="text-align:center"></div></div>' +
      '<div class="linha"><button class="bfogo" id="btF" disabled>🚀 FOGO!</button></div><div class="msg" id="msC">Preparando a frota inimiga...</div>' +
      '<div class="caixa"><div class="etiq">📓 Diário de combate</div><div class="diario" id="dia"></div></div>' +
      '<div class="linha"><button class="sec" id="btSai">◄ ABANDONAR (volta ao briefing)</button></div>';
    PALCO.ligaSair();
    radar(document.getElementById("rd"), estado, minha);
    document.getElementById("btSai").onclick = function () { briefing(k); };
    function vivo() { return minha === tela; }
    function anota(t) { diario.unshift(t); var d = document.getElementById("dia"); if (d) d.innerHTML = diario.slice(0, 30).map(function (s) { return "<div>" + esc(s) + "</div>"; }).join(""); }
    function msg(t, cl) { var m = document.getElementById("msC"); if (m) { m.className = "msg " + (cl || ""); m.textContent = t; } }
    function painel() {
      var sub = document.getElementById("sub"); if (sub) sub.textContent = "Rodada " + k + " · " + Rk.nome + " · " + x.pts + "/" + maxRod(k) + " pts";
      var cs = document.getElementById("casco"); if (cs) cs.innerHTML = [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i < casco ? "" : "x") + '"></i>'; }).join("") + ' <small style="margin-left:6px">casco</small>';
      var fr = document.getElementById("frota"); if (fr) fr.textContent = "Frota inimiga: " + F.navios.map(function (n) { return n.hit.every(Boolean) ? "⚓" : "🚢".repeat(1) + n.hit.filter(function (h) { return !h; }).length; }).join("  ");
    }
    painel();
    try { await preparaAba(k); await limpaFx(true); await Excel.run(async function (ctx) { pintaNevoa(ctx.workbook.worksheets.getItem(ABA)); await ctx.sync(); }); } catch (e) { msg("Erro no Excel: " + e.message, "erro"); return; }
    G = null; await geo();
    await faixa("RODADA " + k + " · " + Rk.nome, EST[Rk.est] ? EST[Rk.est].cor : "#7A5C00", 900);
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    var turno = 0;
    while (vivo() && casco > 0 && intactas(F).length) {
      turno++;
      var p = pingDe(g.um(Rk.tipos), F, g);
      await limpaFx(); if (!vivo()) return;
      msg("📡 Ping " + turno + " · ESTAÇÃO " + p.est + " · " + EST[p.est].nome);
      await escreveLeituras(p, estacoesDe(k)); if (!vivo()) return;
      if (p.sub) { estado.iara = p.sub; await iara(p.sub[0], p.sub[1], turno > 1); await pingAnim(p.sub[0], p.sub[1], 46); }
      if (p.tipo === 5) for (var i = 0; i < p.linhas.length; i++) await marcador(p.linhas[i].sub[0], p.linhas[i].sub[1], "#FFD447");
      if (p.tipo === 6) {
        var dv = [p.p2[0] - p.p1[0], p.p2[1] - p.p1[1]], I = [p.p2[0] + dv[0], p.p2[1] + dv[1]];
        if (!dentro(I[0], I[1])) I = [Math.min(N, Math.max(1, I[0])), Math.min(N, Math.max(1, I[1]))];
        estado.iara = I; await iara(I[0], I[1], turno > 1);
        await marcador(p.p1[0], p.p1[1], "#FF6B6B"); await marcador(p.p2[0], p.p2[1], "#FF6B6B"); estado.blips = estado.blips.concat([{ l: p.p1[0], c: p.p1[1], cor: "#FF6B6B", r: 4 }, { l: p.p2[0], c: p.p2[1], cor: "#FF6B6B", r: 4 }]);
      }
      if (!vivo()) return;
      // contagem regressiva: FOGO ou tempo esgotado
      await new Promise(function (ok) {
        var t0 = Date.now(), bt = document.getElementById("btF"), cd = document.getElementById("cd"), feito = false;
        function sai() { if (feito) return; feito = true; clearInterval(iv); if (bt) bt.disabled = true; ok(); }
        if (bt) { bt.disabled = false; bt.onclick = sai; }
        var iv = setInterval(function () {
          if (!vivo()) { sai(); return; }
          var r = Rk.tempo - (Date.now() - t0) / 1000, pc = Math.max(0, r / Rk.tempo * 100);
          if (cd) { cd.textContent = Math.max(0, Math.ceil(r)); cd.style.background = "conic-gradient(" + (r < 3 ? "#FF6B6B" : "#39FF14") + " " + pc + "%, #0b2a1e 0)"; }
          if (r <= 0) sai();
        }, 100);
      });
      if (!vivo()) return;
      var m = await leMesa(p), algumErro = false;
      var tiros = p.tipo === 5 ? (function () { var j5 = julgaSalva(p, m); if (!j5.comb) anota("⛽ combustível errado: a salva foi abortada"); return j5.tiros.map(function (t, i) { return { j: t, p: p.linhas[i] }; }); })() : [{ j: julga(p, m), p: p }];
      for (var q = 0; q < tiros.length; q++) {
        var tq = tiros[q], org = tq.p.sub || estado.iara || [5, 5], de = centro(org[0], org[1]);
        if (tq.j.l) await torpedo(de, centro(tq.j.l, tq.j.c));
        if (tq.j.ok) {
          var nv = F.navios[F.oc[tq.p.alvo.l + "," + tq.p.alvo.c] - 1], idx = nv.cel.findIndex(function (z) { return z[0] === tq.p.alvo.l && z[1] === tq.p.alvo.c; });
          nv.hit[idx] = true; x.pts += vale(Rk.pts);
          await explosao(centro(tq.p.alvo.l, tq.p.alvo.c)); await pintaCasa(tq.p.alvo.l, tq.p.alvo.c, "hit");
          estado.blips.push({ l: tq.p.alvo.l, c: tq.p.alvo.c, cor: "#FF7A00" });
          anota("T" + turno + " ✅ acerto em (" + tq.p.alvo.l + ", " + tq.p.alvo.c + ") +" + vale(Rk.pts));
          if (nv.hit.every(Boolean)) {
            x.pts += vale(5);
            for (var z = 0; z < nv.cel.length; z++) await pintaCasa(nv.cel[z][0], nv.cel[z][1], "afundou");
            await faixa("⚓ NAVIO AFUNDADO! +" + vale(5), "#2B2B2B", 600);
            anota("⚓ navio de " + nv.cel.length + " casa(s) afundado +" + vale(5));
          }
          PALCO.som("ok");
        } else {
          algumErro = true;
          if (tq.j.l) { await respingo(centro(tq.j.l, tq.j.c)); if (!F.oc[tq.j.l + "," + tq.j.c]) await pintaCasa(tq.j.l, tq.j.c, "agua"); }
          anota("T" + turno + " ✖ " + (tq.j.msg || "água em (" + tq.j.l + ", " + tq.j.c + ")"));
          PALCO.som("erro");
        }
        salva(); painel();
      }
      if (!vivo()) return;
      if (!intactas(F).length) break;
      // resposta do Almirante: tiro certo = ele atira às cegas (10%); erro = ele achou você (70%)
      var chance = algumErro ? 0.7 : 0.1, acerta = Math.random() < chance, alvoI = estado.iara || [5, 5];
      var origem = centro(Math.random() < 0.5 ? 1 : 10, 1 + Math.floor(Math.random() * 10)), destino = centro(alvoI[0], alvoI[1]);
      msg(algumErro ? "⚠ O Almirante ouviu o seu torpedo e contra-ataca!" : "O Almirante atira às cegas...", algumErro ? "erro" : "");
      await torpedo(origem, acerta ? destino : { x: destino.x + G.w * 1.6, y: destino.y - G.h * 1.2 }, "#FF6B6B");
      if (acerta) {
        casco--; await explosao(destino, true); anota("💥 o Iara foi atingido! casco " + casco + "/5");
        var cx = R.querySelector(".caixa"); if (cx) { cx.classList.remove("treme"); void cx.offsetWidth; cx.classList.add("treme"); }
      } else { await respingo({ x: destino.x + G.w * 1.6, y: destino.y - G.h * 1.2 }); anota("💦 o torpedo do Almirante passou longe"); }
      painel();
    }
    if (!vivo()) return;
    var bt = document.getElementById("btF"), bx = document.getElementById("btSai"), cdx = document.getElementById("cd"); if (bt) bt.disabled = true;
    if (cdx) { cdx.textContent = intactas(F).length ? "☠" : "🏆"; cdx.style.background = "none"; }
    if (bx) { bx.textContent = "◄ VOLTAR AO MAPA"; bx.onclick = mapa; }
    if (!intactas(F).length) {
      if (!x.venceu) { x.pts += vale(10); }
      x.venceu = true; salva(); painel();
      msg("🏆 Vitória! A frota do Almirante afundou. +" + vale(10), "ok"); anota("🏆 RODADA " + k + " VENCIDA");
      PALCO.som("fim"); await fogos(); await faixa("🏆 VITÓRIA · RODADA " + k, "#7A5C00", 1200);
    } else {
      x.derrotas++; salva(); painel();
      msg("⚓ O Iara afundou (−" + DERROTA + "). Os pontos dos acertos ficam. Releia o briefing, treine e tente de novo: a frota muda.", "erro");
      anota("☠ derrota na rodada " + k); PALCO.som("erro"); await faixa("O IARA AFUNDOU", "#5a1a1a", 1200);
    }
  }

  // ============================================================ BÔNUS: A MESA DO ALMIRANTE
  async function bonus() {
    var minha = nova(), B = bonusMundo(U), feito = st.bonus != null;
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("BÔNUS · <span>MESA DO ALMIRANTE</span>") + '<div class="msg">Abrindo a mesa capturada...</div>';
    try {
      if (!(await existe(ABA_B))) {
        await PALCO.aba(ABA_B);
        await Excel.run(async function (ctx) {
          var ws = ctx.workbook.worksheets.getItem(ABA_B); ws.showGridlines = false;
          ws.getRange("A:A").format.columnWidth = 8; ws.getRange("B:I").format.columnWidth = 78;
          ws.getRange("B1:I2").format.fill.color = "#2B0B0B"; ws.getRange("B1").values = [["🕵️ A MESA DE TIRO DO ALMIRANTE NÉVOA (capturada)"]]; ws.getRange("B1").format.font.size = 16; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#FF6B6B";
          ws.getRange("B2").values = [["Os 4 tiros abaixo deviam acertar. Um deles errou por causa de UMA célula com defeito. Qual?"]]; ws.getRange("B2").format.font.color = "#F5B7B1";
          var cab = ws.getRange("B5:I5"); cab.values = [["LINHA DELE", "COLUNA DELE", "RUMO ↕", "RUMO ↔", "SOM", "ECO", "ALVO LINHA", "ALVO COLUNA"]]; cab.format.fill.color = "#5a1a1a"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true; cab.format.horizontalAlignment = "Center";
          var dad = ws.getRange("B6:G9"); dad.numberFormat = B.linhas.map(function () { return [NF.int, NF.int, NF.setaL, NF.setaC, NF.som, NF.eco4]; }); dad.values = B.linhas.map(function (p) { return p.vals; });
          B.cel.forEach(function (x) { var r = ws.getRange(x[0]); if (typeof x[1] === "number") r.values = [[x[1]]]; else r.formulas = [[x[1]]]; });
          ws.getRange("H6:I9").numberFormat = [["0", "0"], ["0", "0"], ["0", "0"], ["0", "0"]];
          ws.getRange("B6:I9").format.horizontalAlignment = "Center"; ws.getRange("H6:I9").format.fill.color = "#FDEDEC";
          borda(ws.getRange("B5:I9"), "#922B21");
          ws.getRange("B11").values = [["Ferramentas: Ctrl+' (mostrar fórmulas) e F2 (cores das referências). Responda o ENDEREÇO da célula no PALCO."]]; ws.getRange("B11").format.font.italic = true; ws.getRange("B11").format.font.color = "#922B21";
          await ctx.sync();
        });
      }
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    if (minha !== tela) return;
    R.innerHTML = PALCO.topo("BÔNUS · <span>MESA DO ALMIRANTE</span>") +
      '<div class="topo"><div class="sub" style="margin:0">vale ' + BONUS.pts + " pts · erro −" + BONUS.erro + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa lado"><div class="tarefa" style="font-size:14px">A Tenente Marina capturou a mesa de tiro do Almirante Névoa (aba MESA DO ALMIRANTE). As fórmulas dele são parecidas com as da sua ESTAÇÃO 1. Um dos tiros errou por causa de UMA célula com defeito: um número digitado no lugar da fórmula, um parêntese no lugar errado ou uma referência trocada.</div>' +
      (feito ? '<div class="msg ok">✅ Resolvido: a célula ' + B.defeito + " (+" + st.bonus + " pts).</div>"
        : '<div class="linha"><input id="inB" maxlength="5" placeholder="ex.: H7" style="flex:1;text-transform:uppercase"><button id="btB" style="flex:0 0 120px">CONFERIR</button></div><div class="msg" id="msB" style="display:none"></div>') +
      '<div class="estrelas" id="esB"></div></div><div class="linha"><button class="sec" id="btM">◄ MAPA</button></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    var bt = document.getElementById("btB");
    if (bt) bt.onclick = function () {
      var v = String(document.getElementById("inB").value).trim().toUpperCase().replace(/\$/g, ""), ms = document.getElementById("msB"); ms.style.display = "";
      if (!/^[A-Z]{1,2}\d{1,3}$/.test(v) || v === st.bUlt) { ms.className = "msg"; ms.textContent = "Escreva um endereço novo, como H7."; return; }
      st.bUlt = v;
      if (v === B.defeito) { st.bonus = Math.max(0, vale(BONUS.pts) - BONUS.erro * st.bErr); salva(); PALCO.som("fim"); PALCO.celebra(document.getElementById("esB"), "🕵️ +" + st.bonus, 1300); setTimeout(function () { if (minha === tela) bonus(); }, 1400); }
      else { st.bErr++; salva(); ms.className = "msg erro"; ms.textContent = "Essa célula está certa (−" + BONUS.erro + "). Compare a fórmula de cada alvo com a das vizinhas: o que muda?"; PALCO.som("erro"); }
    };
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ VERSÃO VBA: baixar e registrar
  function hashVBA(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 1000003; return "SNR-" + h; }
  function vba() {
    nova();
    var url = "https://gustavotatin.github.io/palco-excel/plataforma/arquivos/E05_Batalha_Naval_VBA.xlsm";
    R.innerHTML = PALCO.topo("VERSÃO <span>VBA</span>") +
      '<div class="caixa lado"><div class="tarefa" style="font-size:14px">A mesma Batalha Naval, feita em macros, com animações dentro da planilha. O arquivo também turbina o aquecimento, as mágicas e a Pista com efeitos (se você abrir o PALCO dentro dele).</div>' +
      '<ol class="passos"><li><a href="' + url + '" target="_blank" style="color:#FFD447">📥 Baixar E05_Batalha_Naval_VBA.xlsm</a></li>' +
      "<li>Na pasta Downloads, clique com o botão direito no arquivo › Propriedades › marque <b>Desbloquear</b> › OK. (Sem isso, o Excel bloqueia as macros de arquivos da internet.)</li>" +
      "<li>Abra o arquivo, clique em <b>Habilitar Conteúdo</b> e use os botões da aba INÍCIO.</li>" +
      "<li>Ao terminar, abra o PALCO dentro desse arquivo e aperte REGISTRAR abaixo.</li></ol>" +
      '<div class="msg" id="msV">' + (st.vba ? "Registrado: " + st.vba.pontos + " pontos no VBA." : "Nada registrado ainda.") + "</div>" +
      '<div class="linha"><button id="btReg">📥 REGISTRAR PONTOS DO VBA</button><button class="sec" id="btM">◄ MAPA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btM").onclick = mapa;
    document.getElementById("btReg").onclick = async function () {
      var ms = document.getElementById("msV");
      try {
        var d = await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets.getItemOrNullObject("_SONAR"); await ctx.sync(); if (w.isNullObject) return null; var r = w.getRange("A1:A4").load("values"); await ctx.sync(); return r.values.map(function (l) { return l[0]; }); });
        if (!d) { ms.className = "msg erro"; ms.textContent = "Não achei o placar do VBA. Abra o PALCO dentro do arquivo E05_Batalha_Naval_VBA.xlsm (depois de jogar)."; return; }
        var usu = String(d[0]), pts = +d[1], rods = +d[2], cod = String(d[3]);
        if (cod !== hashVBA(usu + "|" + pts + "|" + rods + "|IARA2026")) { ms.className = "msg erro"; ms.textContent = "O código de conferência do placar não bate (o placar foi editado?)."; return; }
        st.vba = { usuario: usu, pontos: pts, rodadas: rods }; salva();
        var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: medalha(Math.max(pts, pontos()))[2], tempo_s: 0, detalhes: { desafio: "sonar", modo: "vba", usuario_vba: usu, pontos_vba: pts, rodadas_vba: rods, pontos_link: pontos() } });
        ms.className = "msg ok"; ms.textContent = "✅ " + pts + " pontos do VBA (" + rods + " rodadas vencidas) " + (ok ? "registrados." : "guardados para enviar depois.");
      } catch (e) { ms.className = "msg erro"; ms.textContent = "Erro: " + e.message; }
    };
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    nova();
    var p = pontos(), m = medalha(Math.max(p, st.vba ? st.vba.pontos : 0)), venc = [1, 2, 3, 4, 5, 6, 7].filter(function (k) { return st.rod[k] && st.rod[k].venceu; }).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("FIM <span>DA OPERAÇÃO</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "⚓") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + venc + '/7</b><small>RODADAS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (190 - p) + " pontos para o bronze.") + " Na reflexão: qual leitura do sonar quase te enganou?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AO MAPA</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "sonar", modo: "link", pontos: p, rodadas: st.rod, bonus: st.bonus, vba: st.vba } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
