// PALCO EXCEL · Encontro 04 · DESAFIO O PAINEL DA ESTAÇÃO (formato de competição, ao vivo)
// Mundo: o painel de LED da estação queimou. Cada painel é uma grade de 9 × 21 células cheias de números;
// a mensagem (um código de 3 caracteres) só aparece quando o aluno faz certas células APARECEREM como lâmpada acesa.
// Ferramenta central: o FORMATO (personalizado com condições, seções positivo;negativo;zero;texto, hora, arredondamento).
// O VALOR nunca muda: só a APARÊNCIA. 7 níveis, uma regra nova por nível, exemplo resolvido em cada nível, sorteio por aluno.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;

// ---------------------------------------------------------------- sorteio com semente
function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gerador(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var rnd = Math.random;
function ent(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function dec(a, b, d) { var p = Math.pow(10, d); return Math.round((a + rnd() * (b - a)) * p) / p; }
function um(v) { return v[Math.floor(rnd() * v.length)]; }

// ---------------------------------------------------------------- letreiro 5×7
var G = { A: "01110100011000111111100011000110001", C: "01111100001000010000100001000001111", E: "11111100001000011110100001000011111", F: "11111100001000011110100001000010000",
  H: "10001100011000111111100011000110001", L: "10000100001000010000100001000011111", P: "11110100011000111110100001000010000", R: "11110100011000111110101001001010001",
  S: "01111100001000001110000010000111110", T: "11111001000010000100001000010000100", U: "10001100011000110001100011000101110",
  2: "01110100010000100010001000100011111", 3: "11111000100010000010000011000101110", 4: "00010001100101010010111110001000010", 5: "11111100001111000001000011000101110",
  6: "00110010001000011110100011000101110", 7: "11111000010001000100010000100001000", 8: "01110100011000101110100011000101110", 9: "01110100011000101111000010001001100" };
var SIMB = Object.keys(G);
var H_ = 9, W_ = 21; // 7 linhas + margem, 3 caracteres (5 + 1 de espaço) + margem
function codigo() { return um(SIMB) + um(SIMB) + um(SIMB); }
function acesas(cod) {
  var g = []; for (var r = 0; r < H_; r++) { g.push([]); for (var c = 0; c < W_; c++) g[r].push(false); }
  cod.split("").forEach(function (ch, k) { var b = G[ch]; for (var i = 0; i < 35; i++) if (b[i] === "1") g[1 + Math.floor(i / 5)][2 + k * 6 + (i % 5)] = true; });
  return g;
}
function hhmm(v) { var m = Math.round(v * 1440); return String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }

// ---------------------------------------------------------------- as regras (cada uma sabe gerar valores, escrever a ordem e o formato-solução)
// v(lit) devolve o valor de uma célula; fmt0 = formato inicial da grade; sol = um formato personalizado que resolve (usado no EXEMPLO)
var REGRAS = {
  liga: function () { return { ordem: "Acenda as lâmpadas que valem 1.", v: function (l) { return l ? 1 : 0; }, fmt0: "General", sol: '[=1]"█";""' }; },
  canal: function () { var c = ent(2, 9); return { ordem: "Canal " + c + ": acenda só as lâmpadas que valem " + c + ".", v: function (l) { if (l) return c; var x; do { x = ent(1, 9); } while (x === c); return x; }, fmt0: "General", sol: '[=' + c + ']"█";""' }; },
  maior: function () { var L = ent(4, 7) * 100; return { ordem: "Acenda as lâmpadas com tensão MAIOR que " + L + " V.", v: function (l) { return l ? ent(L + 1, 999) : ent(0, L); }, fmt0: "General", sol: '[>' + L + ']"█";""' }; },
  menor: function () { var L = ent(2, 5) * 100; return { ordem: "Acenda as lâmpadas com tensão MENOR que " + L + " V.", v: function (l) { return l ? ent(0, L - 1) : ent(L, 999); }, fmt0: "General", sol: '[<' + L + ']"█";""' }; },
  fora: function () { var a = ent(2, 3) * 100, b = ent(6, 8) * 100; return { ordem: "Acenda as lâmpadas FORA da faixa segura de " + a + " a " + b + " V (abaixo de " + a + " ou acima de " + b + ").",
    v: function (l) { return l ? (rnd() < 0.5 ? ent(0, a - 1) : ent(b + 1, 999)) : ent(a, b); }, fmt0: "General", sol: '[<' + a + ']"█";[>' + b + ']"█";""' }; },
  negativo: function () { return { ordem: "Acenda só os valores NEGATIVOS.", v: function (l) { return l ? -ent(1, 99) : um([ent(1, 99), 0, um(["ok", "x", "fio"])]); }, fmt0: ";;;", sol: ';"█";;""' }; },
  zero: function () { return { ordem: "Acenda só os ZEROS.", v: function (l) { return l ? 0 : um([ent(1, 99), -ent(1, 99), um(["ok", "x", "fio"])]); }, fmt0: ";;;", sol: ';;"█";""' }; },
  texto: function () { return { ordem: "Acenda só as células com TEXTO.", v: function (l) { return l ? um(["ok", "x", "fio", "led"]) : um([ent(1, 99), -ent(1, 99), 0]); }, fmt0: ";;;", sol: ';;;"█"' }; },
  manha: function () { return { ordem: "Relógio: acenda os horários da MANHÃ (antes do meio-dia).", v: function (l) { return l ? dec(0.25, 0.49, 4) : dec(0.5, 0.95, 4); }, fmt0: "hh:mm", sol: '[<0.5]"█";""' }; },
  noite: function () { return { ordem: "Relógio: acenda os horários a partir das 18:00.", v: function (l) { return l ? dec(0.751, 0.99, 4) : dec(0.25, 0.749, 4); }, fmt0: "hh:mm", sol: '[>=0.75]"█";""' }; },
  arred: function () { var t = ent(1, 3); return { ordem: "Acenda as lâmpadas que APARECEM como " + t + " quando mostradas sem casas decimais.",
    v: function (l) { return l ? dec(t - 0.49, t + 0.49, 2) : (rnd() < 0.5 ? dec(Math.max(0, t - 1.45), t - 0.51, 2) : dec(t + 0.51, t + 1.45, 2)); }, fmt0: "0.00", sol: '[<' + (t - 0.5) + ']"";[<' + (t + 0.5) + ']"█";""' }; },
  negarred: function () { return { ordem: "Acenda os NEGATIVOS que aparecem como -2 sem casas decimais (positivos, zeros e textos ficam apagados).",
    v: function (l) { return l ? -dec(1.51, 2.49, 2) : um([dec(1.51, 2.49, 2), -dec(0.1, 1.49, 2), -dec(2.51, 4, 2), 0, "x"]); }, fmt0: "0.00", sol: '[<=-2.5]"";[<=-1.5]"█";"";""' }; },
  almoco: function () { return { ordem: "Relógio: acenda só os horários do ALMOÇO (de 12:00 até 13:59).", v: function (l) { return l ? dec(0.501, 0.58, 4) : (rnd() < 0.5 ? dec(0.25, 0.499, 4) : dec(0.585, 0.95, 4)); }, fmt0: "hh:mm", sol: '[<0.5]"";[<0.5833]"█";""' }; }
};
var NIVEIS = [null,
  { nome: "O PAINEL APAGADO", pts: 4, regras: ["liga", "liga", "liga"], cor: "#1F3A5F",
    txt: "O painel mostra só zeros e uns. Faça cada 1 APARECER como uma lâmpada acesa (█) e cada 0 sumir. Leia o código de 3 caracteres.",
    dica: "Dá para dizer ao Excel: \"quando o valor for 1, mostre █\"? Onde ficam os formatos que VOCÊ escreve?" },
  { nome: "OS CANAIS", pts: 5, regras: ["canal", "canal", "canal"], cor: "#0B6E6E",
    txt: "Cada painel transmite num CANAL. Só as lâmpadas com o número do canal fazem parte da mensagem; o resto é ruído.",
    dica: "No formato personalizado, o que vai entre colchetes pode ser uma condição. Qual condição separa o canal do ruído?" },
  { nome: "A TENSÃO", pts: 6, regras: ["maior", "menor", "fora"], cor: "#A0442F",
    txt: "Agora cada lâmpada guarda a TENSÃO que recebeu (0 a 999 V). A ordem de cada painel diz quais tensões acendem.",
    dica: "Um formato personalizado aceita até DUAS condições antes do \"resto\". Como escrever \"abaixo de A ou acima de B\"?" },
  { nome: "O PAINEL INVISÍVEL", pts: 7, regras: ["negativo", "zero", "texto"], cor: "#5B2C83",
    txt: "Estes painéis parecem vazios, mas não estão. Alguém escondeu tudo com um formato. Descubra o que há em cada lâmpada e acenda só o que a ordem pede.",
    dica: "Um formato tem até 4 partes separadas por ponto e vírgula: POSITIVO ; NEGATIVO ; ZERO ; TEXTO. O que faz o formato ;;; ?" },
  { nome: "O RELÓGIO DA ESTAÇÃO", pts: 8, regras: ["manha", "noite"], cor: "#7A1F2B",
    txt: "As lâmpadas guardam HORÁRIOS (e a coluna estreita só mostra ####). Acenda pelos horários que a ordem pede.",
    dica: "Para o Excel, um horário é uma fração do dia. Quanto vale 12:00? E 18:00?" },
  { nome: "O ARREDONDAMENTO", pts: 9, regras: ["arred", "arred"], cor: "#4F6228",
    txt: "O operador vê os números SEM casas decimais. Acenda as lâmpadas que, para ele, aparecem com o número da ordem.",
    dica: "Que valores aparecem como 2 quando mostrados sem casas? Onde começa e onde termina esse intervalo?" },
  { nome: "A CENTRAL", pts: 11, regras: ["negarred", "almoco"], cor: "#B5651D",
    txt: "A central mistura tudo: sinais, textos, horários e arredondamento. Leia a ordem com MUITO cuidado.",
    dica: "Monte a condição em duas partes: o que fica de fora ANTES e o que acende DEPOIS. E o que acontece com o texto?" }];
var TOTAL = NIVEIS.reduce(function (s, n) { return s + (n ? n.pts * n.regras.length : 0); }, 0); // 121
var MEDALHAS = [[100, "🥇 OURO", 3], [70, "🥈 PRATA", 2], [40, "🥉 BRONZE", 1]];
var DURACAO = 60 * 60;
var COLS = (function () { var v = []; for (var i = 0; i < W_ + 1; i++) { var n = 2 + i; v.push(n < 26 ? String.fromCharCode(65 + n) : "A" + String.fromCharCode(65 + n - 26)); } return v; })(); // C..W
var C0 = "C", C1 = COLS[W_ - 1]; // grade em C..W

return function painel(c) {
  var U = PALCO.S.usuario, CH = "palco_painel_" + U, st = { inicio: 0, res: {}, dicas: {} };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = s0; } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }

  // a estação deste aluno (sempre o mesmo sorteio)
  rnd = gerador(semente("PAINEL|" + U));
  var EST = [null];
  for (var k = 1; k <= 7; k++) {
    var N = NIVEIS[k], lista = [];
    // painel 0 = EXEMPLO resolvido, depois os painéis que valem ponto
    [N.regras[0]].concat(N.regras).forEach(function (nomeRegra, i) {
      var rg = REGRAS[nomeRegra](), cod = codigo(), luz = acesas(cod);
      lista.push({ ex: i === 0, cod: cod, rg: rg, luz: luz, val: luz.map(function (l) { return l.map(function (x) { return rg.v(x); }); }) });
    });
    var lin = 5; lista.forEach(function (P) { P.base = lin; P.g0 = lin + 3; lin += H_ + 6; });
    EST.push(lista);
  }
  function pts() { return Object.keys(st.res).reduce(function (s, x) { return s + st.res[x]; }, 0); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }
  function feitos(k) { return EST[k].filter(function (P, i) { return !P.ex && st.res[k + "-" + i] != null; }).length; }
  function aberto(k) { return k === 1 || feitos(k - 1) > 0 || !!(PALCO.livre && PALCO.livre()); }

  // ============================================================ MAPA DA ESTAÇÃO
  function mapa() {
    PALCO.paraTudo();
    var p = pts(), m = medalha(p);
    var h = PALCO.topo("O PAINEL <span>DA ESTAÇÃO</span>") +
      '<div class="topo"><div class="sub" style="margin:0">💡 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.round(p / TOTAL * 100) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">A estação está no escuro</div><div class="tarefa" style="font-size:15px">Um raio queimou a placa do letreiro de LED. As lâmpadas guardam os números, ' +
        "mas ninguém consegue LER as mensagens. Sem mudar nenhum valor, faça as lâmpadas certas APARECEREM acesas (█) e leia o código de 3 caracteres de cada painel.</div>" +
        '<ol class="passos"><li>Ferramentas da caixa: Ctrl+1 (formato personalizado), Ctrl+Shift+~, formatação condicional. Você decide qual usar.</li>' +
        "<li>Cada nível traz um EXEMPLO já resolvido: estude-o antes.</li><li>Medalhas: 🥉 40 · 🥈 70 · 🥇 100 pontos. Você tem 60 minutos.</li><li>Cada aluno recebe painéis diferentes.</li></ol></div>") +
      '<div class="etapas">';
    for (var k = 1; k <= 7; k++) {
      var N = NIVEIS[k], np = N.regras.length, f = feitos(k), ab = aberto(k);
      h += '<div class="etapa ' + (f === np ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + N.cor + '"><div class="ic">' + (f === np ? "✅" : ab ? "💡" : "🔒") + "</div>" +
        '<div class="tx"><b>NÍVEL ' + k + " · " + N.nome + "</b><small>" + np + " painéis · " + N.pts + " pts cada</small></div><div class=\"estado\">" + f + "/" + np + "</div></div>";
    }
    h += '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { nivel(+el.dataset.k); }; });
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  // ============================================================ MONTA A ABA DO NÍVEL
  async function monta(k) {
    var nome = "PAINEL " + k, N = NIVEIS[k];
    await PALCO.aba(nome);
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(nome);
      ws.showGridlines = false;
      ws.getRange("A:B").format.columnWidth = 14; ws.getRange(C0 + ":" + C1).format.columnWidth = 15; ws.getRange("X:Z").format.columnWidth = 60;
      var t = ws.getRange("B1:Z3"); t.format.fill.color = "#0B0B0B";
      ws.getRange("C1").values = [["💡 O PAINEL DA ESTAÇÃO · NÍVEL " + k + " · " + N.nome]]; ws.getRange("C1").format.font.size = 16; ws.getRange("C1").format.font.bold = true; ws.getRange("C1").format.font.color = "#FFB000";
      ws.getRange("1:1").format.rowHeight = 28;
      ws.getRange("C2").values = [[N.txt]]; ws.getRange("C2").format.font.color = "#F3E9D2";
      ws.getRange("C3").values = [["Ferramentas: Ctrl+1 · Formato personalizado · Ctrl+Shift+~ · Formatação condicional. Não altere os VALORES: só a aparência. Lâmpada acesa = █ (Alt+219)."]];
      ws.getRange("C3").format.font.color = "#9FB3C8"; ws.getRange("C3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      EST[k].forEach(function (P, i) {
        var b = P.base, ban = ws.getRange("B" + b + ":Z" + b);
        ban.values = [[(P.ex ? "📘 EXEMPLO RESOLVIDO" : "💡 PAINEL " + i) + " · " + P.rg.ordem].concat(Array(24).fill(""))];
        ban.format.fill.color = P.ex ? "#2E4A6B" : N.cor; ban.format.font.color = "#FFFFFF"; ban.format.font.bold = true; ban.format.rowHeight = 22;
        if (P.ex) { var ex = ws.getRange("C" + (b + 1)); ex.values = [["Formato usado no exemplo: " + P.rg.sol + "   →   código " + P.cod]]; ex.format.font.color = "#2E4A6B"; ex.format.font.bold = true; }
        var g = ws.getRange(C0 + P.g0 + ":" + C1 + (P.g0 + H_ - 1));
        g.values = P.val;
        g.numberFormat = P.val.map(function (l) { return l.map(function () { return P.ex ? P.rg.sol : P.rg.fmt0; }); });
        g.format.fill.color = "#111111"; g.format.font.color = "#FFB000"; g.format.font.name = "Consolas"; g.format.font.size = 9; g.format.horizontalAlignment = "Center"; g.format.verticalAlignment = "Center";
        ws.getRange(P.g0 + ":" + (P.g0 + H_ - 1)).format.rowHeight = 15;
        ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"].forEach(function (x) { var bd = g.format.borders.getItem(x); bd.style = "Continuous"; bd.color = "#2B2B2B"; });
        ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (x) { var bd = g.format.borders.getItem(x); bd.style = "Continuous"; bd.color = "#5A5A5A"; bd.weight = "Thick"; });
      });
      ws.getRange("C" + EST[k][0].g0).select();
      await ctx.sync();
    });
  }

  // ============================================================ TELA DO NÍVEL (espelho do letreiro ao vivo)
  function acesa(t) { return /[█■▇▉◼●]/.test(String(t)); }
  function desenha(cv, txt) {
    var x = cv.getContext("2d"), s = cv.width / W_;
    x.fillStyle = "#050505"; x.fillRect(0, 0, cv.width, cv.height);
    for (var r = 0; r < H_; r++) for (var cc = 0; cc < W_; cc++) {
      var on = txt[r] && acesa(txt[r][cc]);
      x.fillStyle = on ? "#FFB000" : "#2A1E05"; x.beginPath(); x.arc(cc * s + s / 2, r * s + s / 2, s * 0.38, 0, 7); x.fill();
      if (on) { x.fillStyle = "rgba(255,176,0,.25)"; x.beginPath(); x.arc(cc * s + s / 2, r * s + s / 2, s * 0.5, 0, 7); x.fill(); }
    }
  }
  async function nivel(k) {
    PALCO.paraTudo();
    var N = NIVEIS[k];
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("NÍVEL <span>" + k + "</span>") + '<div class="msg">Ligando a aba PAINEL ' + k + "...</div>";
    try {
      var existe = await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("PAINEL " + k); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; });
      if (!existe) await monta(k);
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var h = PALCO.topo("NÍVEL <span>" + k + "</span>") +
      '<div class="topo"><div class="sub" style="margin:0">' + esc(N.nome) + " · " + N.pts + ' pts por painel</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + N.cor + '"><div class="tarefa" style="font-size:14px">' + esc(N.txt) + "</div>" +
      '<div class="dica" id="dz" style="margin-top:8px;display:' + (st.dicas[k] ? "" : "none") + '">💡 ' + esc(N.dica) + "</div></div>";
    EST[k].forEach(function (P, i) {
      var key = k + "-" + i, ok = st.res[key] != null;
      h += '<div class="caixa" style="position:relative' + (P.ex ? ";opacity:.85" : "") + '"><div class="etiq">' + (P.ex ? "📘 Exemplo resolvido · código " + P.cod : "Painel " + i + (ok ? " · ✅ " + P.cod + " · +" + st.res[key] + " pts" : "")) + "</div>" +
        '<div style="font-size:13px;font-weight:700;margin:6px 0">' + esc(P.rg.ordem) + "</div>" +
        '<canvas id="cv' + i + '" width="294" height="126" style="width:100%;max-width:340px;border-radius:6px;display:block;margin:6px 0;background:#050505"></canvas>' +
        (P.ex || ok ? "" : '<div class="linha" style="margin-top:4px"><input id="in' + i + '" maxlength="3" placeholder="código" style="flex:1;text-transform:uppercase"><button id="bt' + i + '" style="flex:0 0 120px">CONFERIR</button></div>' +
          '<div class="msg" id="ms' + i + '" style="display:none"></div>') +
        '<div class="linha" style="margin-top:6px"><button class="sec" id="go' + i + '">IR AO PAINEL NA PLANILHA</button></div><div class="estrelas" id="es' + i + '"></div></div>';
    });
    h += '<div class="linha"><button class="sec" id="btM">◄ NÍVEIS</button><button class="sec" id="btD"' + (st.dicas[k] ? " disabled" : "") + '>💡 PISTA (−1 pt)</button><button class="sec" id="btR">↺ REMONTAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btD").onclick = function () { st.dicas[k] = 1; salva(); document.getElementById("dz").style.display = ""; this.disabled = true; };
    document.getElementById("btR").onclick = async function () { this.disabled = true; await monta(k); nivel(k); };
    EST[k].forEach(function (P, i) {
      document.getElementById("go" + i).onclick = function () { Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem("PAINEL " + k); ws.activate(); ws.getRange("C" + P.base).select(); await ctx.sync(); }); };
      var bt = document.getElementById("bt" + i); if (!bt) return;
      var inp = document.getElementById("in" + i);
      inp.onkeydown = function (e) { if (e.key === "Enter") bt.click(); };
      bt.onclick = function () {
        var ms = document.getElementById("ms" + i); ms.style.display = "";
        var v = String(inp.value).toUpperCase().replace(/\s/g, "");
        if (v !== P.cod) { ms.className = "msg erro"; ms.textContent = v.length !== 3 ? "O código tem 3 caracteres." : "Ainda não. Confira a ordem do painel: quais valores deveriam acender?"; PALCO.som("erro"); return; }
        var p = N.pts - (st.dicas[k] ? 1 : 0); if (resta() <= 0) p = Math.ceil(p / 2);
        st.res[k + "-" + i] = p; salva(); PALCO.som("fim");
        PALCO.celebra(document.getElementById("es" + i), "💡 +" + p, 1300);
        Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem("PAINEL " + k); var ban = ws.getRange("B" + P.base + ":Z" + P.base);
          ban.format.fill.color = "#2E9E5B"; ws.getRange("B" + P.base).values = [["✅ PAINEL " + i + " DECIFRADO · " + P.cod + " · +" + p + " pts"]]; await ctx.sync(); }).catch(function () {});
        setTimeout(function () { nivel(k); }, 1400);
      };
    });
    // espelho: lê o que a planilha MOSTRA (texto exibido) e acende as lâmpadas no painel
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("PAINEL " + k);
        var rs = EST[k].map(function (P) { return ws.getRange(C0 + P.g0 + ":" + C1 + (P.g0 + H_ - 1)).load("text"); });
        await ctx.sync();
        rs.forEach(function (r, i) { var cv = document.getElementById("cv" + i); if (cv) desenha(cv, r.text); });
      });
    }, 1200);
  }

  // ============================================================ ENCERRAR
  async function encerra() {
    PALCO.paraTudo();
    var p = pts(), m = medalha(p), n = Object.keys(st.res).length, tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("ESTAÇÃO <span>ACESA</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "💡") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + n + '/18</b><small>PAINÉIS</small></div><div><b>' + fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div>' +
      '<div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (40 - p) + " pontos para o bronze.") + " Na reflexão: qual foi o painel em que o VALOR e a APARÊNCIA mais te enganaram?</div>" +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button class="sec" id="btS">◄ VOLTAR AOS NÍVEIS</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "layout", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { desafio: "painel", pontos: p, paineis: st.res, dicas: Object.keys(st.dicas) } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
