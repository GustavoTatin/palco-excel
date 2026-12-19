// PALCO EXCEL · MOTOR DAS AULAS (E08 em diante)
// O mesmo roteiro das E03–E07, movido por configuração: cada encontro só descreve o conteúdo.
//   M.rodada(c, AQ, id, n)  aquecimento cronometrado (rodada 1 com as teclas; rodada 2 gêmea, sem cola)
//   M.comando(c, CMD)       10 mágicas no modo fantasma: o PALCO faz na planilha, desfaz e o aluno repete (blocos empilhados na aba COMANDO)
//   M.pista(c, arquivo)     Pista Ninja 8 × 3 (com dica, meia dica, sem dica), carregada sob demanda
//   M.reflexao(c, PERG)     4 perguntas abertas
// Conferência declarativa: conf = [{ a, v, f, fn, re, nf, t, ok }] (ver passa()).
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
var BASE = "https://gustavotatin.github.io/palco-excel/plataforma/modulos/";
var M = {};

// ------------------------------------------------------------------ utilidades
function semAcento(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(); }
function igual(a, b) {
  if (typeof b === "number") return typeof a === "number" && Math.abs(a - b) < 1e-6;
  if (typeof b === "boolean") return a === b;
  return semAcento(a) === semAcento(b);
}
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function norm(f) { return String(f == null ? "" : f).replace(/\s+/g, "").replace(/;/g, ",").toUpperCase().replace(/_XLFN\.|_XLWS\.|_XLPM\./g, ""); }
function temFn(f, nome) { return new RegExp("(^|[^A-Z0-9_.])" + nome.replace(/\./g, "\\.") + "\\(").test(norm(f)); }
function sp(t) { return String(t == null ? "" : t).replace(/\s/g, " ").trim(); }
function col(v) { return v.map(function (x) { return [x]; }); }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function soma(v) { return v.reduce(function (s, x) { return s + (typeof x === "number" ? x : 0); }, 0); }

// desloca as linhas dos endereços A1 (pula textos entre aspas e nomes de função como DAYS360 ou LOG10)
function desloca(a, off) {
  var s = String(a);
  if (/^\d+:\d+$/.test(s)) return s.replace(/^(\d+):(\d+)$/, function (m, x, y) { return (+x + off) + ":" + (+y + off); });
  return s.split('"').map(function (pedaco, i) {
    if (i % 2) return pedaco;
    var guarda = []; // referências a outra aba (Aba!A1 ou 'Aba X'!A1:B2) não se deslocam: a aba de apoio não anda com o bloco
    pedaco = pedaco.replace(/('[^']+'|[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*)!\$?[A-Z]{1,3}\$?\d+(:\$?[A-Z]{1,3}\$?\d+)?/g, function (m) { guarda.push(m); return "\u0001" + (guarda.length - 1) + "\u0002"; });
    pedaco = pedaco.replace(/(^|[^A-Za-z0-9_.])(\$?[A-Z]{1,3}\$?)(\d+)(?![0-9(A-Za-z_])/g, function (m, pre, c, l) { return pre + c + (+l + off); });
    return pedaco.replace(/\u0001(\d+)\u0002/g, function (m, i) { return guarda[+i]; });
  }).join('"');
}
// desloca os endereços citados nos textos; teclas F1 a F12 escritas como "tecla F11" ficam como estão
function dTxtM(t, off) {
  return String(t).replace(/(^|[^A-Za-z0-9_\[])(\$?)([B-M])(\$?)(\d+)\b/g, function (m, pre, d1, c, d2, l, pos, s) {
    if (l.charAt(0) === "0") return m; // "E08" é o encontro 8, não a célula E8
    if (c === "F" && !d1 && !d2 && +l >= 1 && +l <= 12 && (/tecla $/i.test(s.slice(Math.max(0, pos - 6), pos + pre.length)) || ((l === "2" || l === "3" || l === "4" || l === "9") && !/^:\$?[A-Z]/.test(s.slice(pos + m.length)) && pre !== ":"))) return m;
    return pre + d1 + c + d2 + (+l + off);
  });
}
// copia uma fórmula como a alça faz: endereços sem $ andam di linhas e dj colunas (textos entre aspas ficam)
function copia(f, di, dj) {
  if (!di && !dj) return f;
  return String(f).split('"').map(function (p, i) {
    if (i % 2) return p;
    var g = []; p = p.replace(/'[^']+'!/g, function (m) { g.push(m); return "\u0001" + (g.length - 1) + "\u0002"; });
    return p.replace(/(^|[^A-Za-z0-9_.])(\$?)([A-Z]{1,3})(\$?)(\d+)(?![0-9(A-Za-z_])/g, function (m, pre, d1, c, d2, l) {
      var n = 0; for (var k = 0; k < c.length; k++) n = n * 26 + c.charCodeAt(k) - 64;
      if (!d1) { n += dj; c = ""; while (n > 0) { var r = (n - 1) % 26; c = String.fromCharCode(65 + r) + c; n = Math.floor((n - 1) / 26); } }
      return pre + d1 + c + d2 + (d2 ? l : +l + di);
    }).replace(/\u0001(\d+)\u0002/g, function (m, k) { return g[+k]; });
  }).join('"');
}
// escreve o gabarito (sol) no bloco: a 1ª célula de cada chave (so1) ou a faixa inteira, copiada como a alça
function escreveSol(H, sol, chaves, so1) {
  [].concat(chaves || Object.keys(sol)).forEach(function (a) {
    var f = sol[a], ini = a.split(":")[0], d = so1 ? [1, 1] : tam(a);
    H.r(so1 ? ini : a).formulas = serie(d[0], function (i) { return serie(d[1], function (j) { return desloca(copia(f, i, j), H.off); }); });
  });
}
var CSS = ".trilha i[data-t]{cursor:pointer}.trilha i[data-t]:hover{outline:2px solid #D9A441}.trilha i.pulado{background:#7F6A3A}" +
  ".fan{border:1px solid #2A313A;border-radius:12px;padding:12px;background:#0B0E11;position:relative;overflow:hidden}" +
  ".fan.ao-vivo{border-color:#33C481;box-shadow:0 0 0 1px #33C481,0 0 22px rgba(51,196,129,.25)}" +
  ".fan-top{display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:2px;color:#9FB3C8}.fan-n{margin-left:auto;color:#D9A441}" +
  ".fan-rec{width:9px;height:9px;border-radius:50%;background:#5A6470}.ao-vivo .fan-rec{background:#E5484D;animation:pisca 1s infinite}" +
  ".fan-k{min-height:70px;justify-content:center;margin:10px 0 4px}.fan-leg{font-size:15px;line-height:1.45;min-height:44px;text-align:center}" +
  ".fan-leg.troca{animation:fanLeg .45s ease-out}@keyframes fanLeg{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" +
  ".fan-pts{display:flex;gap:4px;margin-top:10px}.fan-pts i{flex:1;height:4px;border-radius:2px;background:#2A313A;transition:background .3s}.fan-pts i.atual{background:#D9A441}.fan-pts i.feito{background:#33C481}" +
  ".kmini{display:inline-block;min-width:20px;padding:1px 6px;margin:1px;border-radius:4px;background:#F3E9D2;color:#1B1B1B;font:700 11px Consolas,monospace;box-shadow:0 2px 0 #8C7B66}" +
  ".emBreve{margin-top:10px;border-left:6px solid #B9770E}";
function injeta() { if (!document.getElementById("motorcss")) { var s = document.createElement("style"); s.id = "motorcss"; s.textContent = CSS; document.head.appendChild(s); } }
function topoEtapa(t, rel) { return PALCO.topo(t) + (rel ? '<div class="topo"><div class="sub" style="margin:0" id="subt"></div><div class="relogio" id="rel">00:00.0</div></div>' : ""); }
function relogio(t0) { return PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100); }
function guarda(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function pega(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }

// ------------------------------------------------------------------ kit de desenho de um bloco (endereços escritos como se o cabeçalho estivesse na linha 4)
var COR = ["#1F3A5F", "#0B6E6E", "#A0442F", "#5B2C83", "#7A1F2B", "#4F6228", "#B5651D", "#2B2B2B"];
var TINTA = ["#E8EEF6", "#E1F1F1", "#F7E9E5", "#EEE7F4", "#F4E4E7", "#EEF2E3", "#F8EDE2", "#ECECEC"];
var OK = ["#C6EFCE", "#006100"], RUIM = ["#FFC7CE", "#9C0006"];
var TODAS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];
function kit(ws, off, e, ctx) {
  e = e || 0;
  var H = {
    ws: ws, off: off, ctx: ctx,
    r: function (a) { return ws.getRange(desloca(a, off)); },
    linha: function (n) { return n + off; },
    cab: function (a, nomes, cor) {
      var c = H.r(a); c.values = [nomes];
      c.format.fill.color = cor || COR[e]; c.format.font.color = "#FFFFFF"; c.format.font.bold = true;
      c.format.horizontalAlignment = "Center"; c.format.rowHeight = 22; return c;
    },
    grade: function (a) {
      var g = H.r(a);
      TODAS.forEach(function (b) { try { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; } catch (er) {} });
      H.cf(a, "=MOD(ROW(),2)=0", [TINTA[e], null], 9);
      return g;
    },
    cf: function (a, f, cores, prio) {
      var cf = H.r(a).conditionalFormats.add(Excel.ConditionalFormatType.custom);
      cf.custom.rule.formula = desloca(f, off);
      if (cores[0]) cf.custom.format.fill.color = cores[0];
      if (cores[1]) { cf.custom.format.font.color = cores[1]; cf.custom.format.font.bold = true; }
      try { cf.priority = prio == null ? 0 : prio; } catch (er) {}
      return cf;
    },
    barra: function (a, cor) {
      var cf = H.r(a).conditionalFormats.add(Excel.ConditionalFormatType.dataBar);
      cf.dataBar.positiveFormat.fillColor = cor || COR[e]; cf.dataBar.positiveFormat.gradientFill = true;
    },
    alvo: function (a, txt) { // onde o aluno trabalha: moldura tracejada dourada
      var g = H.r(a); g.format.fill.color = "#FFF8E6";
      ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Dash"; x.color = "#D9A441"; x.weight = "Medium"; });
      if (txt) { var t = H.r(a.split(":")[0]).getOffsetRange(-1, 0); t.values = [[txt]]; t.format.font.color = "#B5651D"; t.format.font.bold = true; }
    },
    // planilha viva: verde quando a célula é FÓRMULA e dá o resultado da expressão; vermelho quando tem algo errado (tipo "n" número, "x" texto exato)
    viva: function (a, expr, tipo) {
      var c = a.split(":")[0], ok = tipo === "n" ? "AND(ISFORMULA(" + c + "),ISNUMBER(" + c + "),ABS(" + c + "-(" + expr + "))<0.000001)"
        : tipo === "x" ? "AND(ISFORMULA(" + c + "),ISTEXT(" + c + "),EXACT(" + c + ",(" + expr + ")))" : "AND(ISFORMULA(" + c + ")," + c + "=(" + expr + "))"; // "x": texto exato (o = do Excel ignora maiúsculas)
      H.cf(a, "=IFERROR(" + ok + ",FALSE)", OK, 0);
      H.cf(a, "=AND(" + c + "<>\"\",NOT(IFERROR(" + ok + ",FALSE)))", RUIM, 1);
    }
  };
  return H;
}
// monta o bloco a partir da descrição (cab, vals, forms, nf, grade, alvo, viva) e depois o monta() próprio
async function apoio(O, ctx) {
  if (!O.apoio) return;
  var A = O.apoio, v = ctx.workbook.worksheets.getItemOrNullObject(A.aba); await ctx.sync();
  var ws = v.isNullObject ? ctx.workbook.worksheets.add(A.aba) : v;
  (A.vals || []).forEach(function (x) { ws.getRange(x[0]).values = x[1]; });
  if (A.cab) { var c = ws.getRange(A.cab); c.format.fill.color = "#001838"; c.format.font.color = "#FFFFFF"; c.format.font.bold = true; }
  if (A.larg) ws.getRange(A.larg[0]).format.columnWidth = A.larg[1];
  await ctx.sync();
}
async function montaBloco(O, H, ctx) {
  await apoio(O, ctx);
  if (O.cab) H.cab(O.cab[0], O.cab[1]);
  (O.vals || []).forEach(function (x) { H.r(x[0]).values = x[1]; });
  (O.forms || []).forEach(function (x) { H.r(x[0]).formulas = [[desloca(x[1], H.off)]]; });
  (O.nf || []).forEach(function (x) { var d = tam(x[0]); H.r(x[0]).numberFormat = serie(d[0], function () { return serie(d[1], function () { return x[1]; }); }); });
  if (O.grade) H.grade(O.grade);
  (O.alvo ? [].concat(O.alvo) : []).forEach(function (a) { H.alvo(a); });
  (O.viva || []).forEach(function (x) { H.viva(x[0], x[1], x[2]); });
  if (O.nomes) for (var i = 0; i < O.nomes.length; i++) {
    var n = O.nomes[i], v = ctx.workbook.names.getItemOrNullObject(n[0]); await ctx.sync();
    if (!v.isNullObject) { v.delete(); await ctx.sync(); }
    ctx.workbook.names.add(n[0], H.r(n[1]));
  }
  if (O.monta) await O.monta(H, ctx);
}

// ------------------------------------------------------------------ conferência declarativa
// a: endereço; v: valor esperado (número, texto, lógico, matriz ou função (i, j)); f: false = aceita valor digitado, "valor" = exige valor digitado;
// fn: função(ões) em inglês que cada fórmula precisa ter; re: regex sobre a fórmula normalizada; ref: referência travada que a fórmula precisa citar (deslocada com o bloco); nf: regex sobre o formato; t: texto exibido; ok(r): extra
function passa(k, r) {
  var F = r.formulas, V = r.values, exige = k.f !== false && k.f !== "valor";
  for (var i = 0; i < V.length; i++) for (var j = 0; j < V[i].length; j++) {
    var f = String(F[i][j] == null ? "" : F[i][j]);
    if (exige && !eF(f)) return false;
    if (k.f === "valor" && eF(f)) return false;
    if (k.v !== undefined) { var e = typeof k.v === "function" ? k.v(i, j) : Array.isArray(k.v) ? k.v[i][j] : k.v; if (!igual(V[i][j], e)) return false; }
    if (k.fn && ![].concat(k.fn).every(function (n) { return temFn(f, n); })) return false;
    if (k.re && !k.re.test(norm(f))) return false;
    if (k.refs && !k.refs.every(function (x) { return norm(f).indexOf(x) >= 0; })) return false;
    if (k.nf && !k.nf.test(String(r.numberFormat[i][j]))) return false;
    if (k.t !== undefined && sp(r.text[i][j]) !== (typeof k.t === "function" ? k.t(i, j) : k.t)) return false;
  }
  return !k.ok || !!k.ok(r);
}
async function confere(O, H, ctx) {
  if (O.confere) return !!(await O.confere(H, ctx));
  var C = (O.conf || []).map(function (k) { return k.ref ? Object.assign({}, k, { refs: [].concat(k.ref).map(function (x) { return norm(desloca(x, H.off)); }) }) : k; });
  var L = C.map(function (k) { var r = H.r(k.a); r.load("formulas,values,numberFormat,text"); return r; });
  await ctx.sync();
  for (var i = 0; i < L.length; i++) if (!passa(C[i], L[i])) return false;
  return O.extra ? !!(await O.extra(H, ctx)) : true;
}
// lê regras de formatação condicional de um intervalo (tipos em minúsculas: custom, databar, colorscale, iconset, cellvalue, containstext, topbottom…)
// lê a validação de dados de um intervalo (type: list, wholenumber, decimal, date, time, textlength, custom, none, inconsistent)
async function validacao(H, ctx, a) { var dv = H.r(a).dataValidation; dv.load("type,rule,prompt,errorAlert"); await ctx.sync(); return dv; }
function fonteLista(dv) { try { return String(dv.rule.list.source || "").replace(/[=$\s]/g, "").replace(/^.*!/, "").toUpperCase(); } catch (e) { return ""; } }
async function regrasCF(H, ctx, a) {
  var cfs = H.r(a).conditionalFormats; cfs.load("items/type"); await ctx.sync();
  return cfs.items.map(function (x) { return String(x.type).toLowerCase(); });
}
// gráfico mais novo da aba que não estava na lista "antes"
async function graficoNovo(ws, ctx, antes) {
  var ch = ws.charts; ch.load("items/name,items/chartType,items/top,items/left"); await ctx.sync();
  var novos = ch.items.filter(function (g) { return (antes || []).indexOf(g.name) < 0; });
  return novos.length ? novos[novos.length - 1] : null;
}

// confere um gráfico: o mais novo da aba (criado pelo aluno) ou um que o PALCO criou com nome (o.nome + "_" + deslocamento)
// o = { nome, tipo: /regex do chartType/, series: n, titulo: /regex/, rotulos: true, minimo: n, valores: [...], pos: ["E4", "K18"] }
async function grafico(H, ctx, o) {
  var g;
  if (o.nome) { g = H.ws.charts.getItemOrNullObject(o.nome + "_" + H.off); g.load("name,chartType"); await ctx.sync(); if (g.isNullObject) return false; }
  else g = await graficoNovo(H.ws, ctx, H.antesGraf);
  if (!g || (o.tipo && !o.tipo.test(String(g.chartType)))) return false;
  var s = g.series; s.load("items/name,items/hasDataLabels");
  if (o.titulo) g.title.load("text");
  if (o.minimo != null) g.axes.valueAxis.load("minimum");
  await ctx.sync();
  if (o.series && s.items.length !== o.series) return false;
  if (o.titulo && !o.titulo.test(semAcento(g.title.text))) return false;
  if (o.rotulos && !s.items.some(function (x) { return x.hasDataLabels; })) return false;
  if (o.minimo != null && g.axes.valueAxis.minimum !== o.minimo) return false;
  if (o.valores && s.items.length) { try { var v = s.items[0].getDimensionValues(Excel.ChartSeriesDimension.values); await ctx.sync();
    if (!o.valores.every(function (x, i) { return Math.abs(Number(v.value[i]) - x) < 1e-6; })) return false; } catch (e) {} }
  if (o.pos) { try { g.setPosition(H.r(o.pos[0]), H.r(o.pos[1])); await ctx.sync(); } catch (e) {} }
  return true;
}
// gráfico que o PALCO cria pronto (para o aluno consertar ou completar)
function criaGrafico(H, tipo, a, nome, pos, porColunas) {
  var g = H.ws.charts.add(tipo, H.r(a), porColunas === false ? Excel.ChartSeriesBy.rows : Excel.ChartSeriesBy.columns);
  g.name = nome + "_" + H.off; if (pos) g.setPosition(H.r(pos[0]), H.r(pos[1])); return g;
}

// ------------------------------------------------------------------ AQUECIMENTO (rodadas 1 e 2)
// AQ = { cod, aba, titulo, ic, regra1, regra2, dica, monta(ws, ctx), pedidos: [r1, r2], t3, t2 }
// pedido = { p, k (teclas, só na rodada 1), a (célula da resposta; padrão D da linha) ou fora (texto: resposta em outra aba), prep(ctx, ws) → h, ok(c, q, h) }
M.rodada = function (c, AQ, id, n) {
  injeta();
  var L = AQ.pedidos[n - 1], N = L.length, CR1 = "palco_r1e" + String(AQ.cod).padStart(2, "0") + "_" + PALCO.S.usuario;
  var t1 = pega(CR1) || +(PALCO.S.prog[c + "/aquec1"] || {}).tempo_s || null;
  var regra = n === 1 ? AQ.regra1 : AQ.regra2 || "Pedidos gêmeos, agora sem cola. Quantas vezes mais rápido você ficou?";
  R.innerHTML = topoEtapa(AQ.titulo.replace("</span>", " " + n + "</span>"), true) +
    '<div class="caixa entra"><div class="etiq">Rodada ' + n + (n === 2 && t1 ? " · sua rodada 1: " + fmt(t1 * 1000) : "") + '</div><div class="tarefa" style="font-size:15px">' + esc(regra) + "</div>" +
    (AQ.dica ? '<div class="dica" style="margin-top:4px">' + esc(AQ.dica) + "</div>" : "") +
    '<div id="lista" style="margin-top:8px"></div><div class="estrelas" id="est"></div></div>' +
    '<div class="linha"><button id="btC">COMEÇAR</button><button class="sec" id="btP" style="display:none">PARAR</button><button class="sec" id="btV">VOLTAR</button></div>' +
    '<div class="msg" id="m">A aba ' + esc(AQ.aba) + " será criada.</div>";
  PALCO.ligaSair();
  document.getElementById("lista").innerHTML = L.map(function (d, i) {
    return '<div style="display:flex;gap:8px;align-items:center;margin:6px 0;border-top:1px solid rgba(255,255,255,.07);padding-top:5px"><b id="ok' + i + '" style="width:18px">⬜</b>' +
      '<span style="width:20px;font-size:11px;opacity:.7">' + (i + 1) + '</span><span style="flex:1;font-size:13px">' + esc(d.p) + "</span>" +
      '<span style="text-align:right">' + (n === 1 && d.k ? d.k.map(function (x) { return '<span class="kmini">' + esc(x) + "</span>"; }).join("") : '<span class="kmini">?</span>') + "</span></div>";
  }).join("");
  document.getElementById("btV").onclick = PALCO.voltar;
  var t0 = 0, acabou = false, ult = 0;
  async function fim(completo, certos) {
    if (acabou) return; acabou = true; PALCO.paraTudo();
    var tempo = (performance.now() - t0) / 1000, est = 1;
    if (n === 2 && t1 && completo) { var x = t1 / tempo; est = x >= 2.5 ? 3 : x >= 1.6 ? 2 : 1; }
    if (n === 1 && completo) est = tempo < (AQ.t3 || 240) ? 3 : tempo < (AQ.t2 || 420) ? 2 : 1;
    PALCO.som("fim");
    var m = document.getElementById("m"); m.className = "msg ok";
    m.textContent = (completo ? "Completo em " + fmt(tempo * 1000) + "." : "Parado com " + certos + " de " + N + ".") + " Gravando...";
    document.getElementById("btP").style.display = "none";
    var ok = await PALCO.registra(c, id, { concluida: true, estrelas: est, tempo_s: Math.round(tempo * 10) / 10, detalhes: { completo: completo, certos: certos } });
    m.textContent = m.textContent.replace("Gravando...", ok ? "Gravado! ⭐ " + est : "Guardado para enviar depois.");
    if (n === 1 && completo) guarda(CR1, tempo);
    var cx = R.querySelector(".caixa");
    if (cx) cx.insertAdjacentHTML("beforeend", '<div class="placar entra" style="margin-top:12px">' +
      (n === 2 ? '<div><b>' + (t1 ? fmt(t1 * 1000) : "--") + '</b><small>RODADA 1 · COM COLA</small></div><div><b>' + fmt(tempo * 1000) + '</b><small>RODADA 2 · DE CABEÇA</small></div><div><b>' +
        (t1 ? (t1 / tempo).toFixed(1).replace(".", ",") + "×" : "?") + '</b><small>MAIS RÁPIDO</small></div>'
      : '<div><b>' + fmt(tempo * 1000) + '</b><small>SEU TEMPO</small></div><div><b>' + certos + "/" + N + '</b><small>PEDIDOS</small></div><div><b>' + "⭐".repeat(est) + '</b><small>ESTRELAS</small></div>') + "</div>");
  }
  function onde(d, i) { return d.a || "D" + (5 + i); }
  document.getElementById("btC").onclick = async function () {
    try {
      await PALCO.aba(AQ.aba);
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(AQ.aba); ws.showGridlines = false;
        ws.getRange("B2").values = [[AQ.ic + " " + AQ.titulo.replace(/<[^>]+>/g, "").toUpperCase() + " · rodada " + n]];
        ws.getRange("B2").format.font.bold = true; ws.getRange("B2").format.font.size = 16; ws.getRange("B2").format.font.color = "#A0442F";
        var u = 4 + N, cab = ws.getRange("B4:E4"); cab.values = [["Nº", "O PEDIDO", "SUA RESPOSTA ✍️", "STATUS"]]; cab.format.fill.color = "#001838"; cab.format.font.color = "#FFFFFF"; cab.format.font.bold = true;
        ws.getRange("B5:C" + u).values = L.map(function (d, i) { return [i + 1, d.p]; });
        ws.getRange("D5:D" + u).format.fill.color = "#FFF6D6"; ws.getRange("D5:D" + u).format.font.bold = true;
        L.forEach(function (d, i) { var aonde = d.fora || (d.a && d.a !== "D" + (5 + i) ? d.a : ""); if (aonde) { var x = ws.getRange("D" + (5 + i)); x.values = [["→ " + aonde]]; x.format.fill.color = "#EEEEEE"; x.format.font.color = "#7F7F7F"; } });
        ws.getRange("B:B").format.columnWidth = 26; ws.getRange("C:C").format.columnWidth = 330; ws.getRange("D:D").format.columnWidth = 130; ws.getRange("E:E").format.columnWidth = 50; ws.getRange("F:F").format.columnWidth = 14;
        ws.getRange("5:" + u).format.rowHeight = 22; ws.getRange("B5:E" + u).format.verticalAlignment = "Center";
        var g = ws.getRange("B4:E" + u); TODAS.forEach(function (b) { var x = g.format.borders.getItem(b); x.style = "Continuous"; x.color = "#C9D3E0"; });
        if (AQ.monta) await AQ.monta(ws, ctx, n);
        ws.getRange(onde(L[0], 0)).select();
        await ctx.sync();
      });
    } catch (e) { var m0 = document.getElementById("m"); m0.className = "msg erro"; m0.textContent = "Erro no Excel: " + e.message; return; }
    document.getElementById("btC").style.display = "none"; document.getElementById("btP").style.display = "";
    document.getElementById("m").textContent = "Valendo! Cada pedido certo ganha ✅." + (AQ.apoio ? " " + AQ.apoio : "");
    t0 = performance.now(); relogio(t0);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(AQ.aba), r = ws.getRange("A1:T" + (AQ.linhas || 60)).load("formulas,values,numberFormat,text");
        var hs = L.map(function (d) { return d.prep ? d.prep(ctx, ws) : null; });
        await ctx.sync();
        function q(a) {
          var p = String(a).split(":"), ini = cel(p[0]), fim = cel(p[1] || p[0]), o = { v: [], f: [], nf: [], t: [] };
          for (var i = ini[0]; i <= fim[0]; i++) { o.v.push(r.values[i].slice(ini[1], fim[1] + 1)); o.f.push(r.formulas[i].slice(ini[1], fim[1] + 1)); o.nf.push(r.numberFormat[i].slice(ini[1], fim[1] + 1)); o.t.push(r.text[i].slice(ini[1], fim[1] + 1)); }
          if (!p[1]) return { v: o.v[0][0], f: String(o.f[0][0]), nf: String(o.nf[0][0]), t: sp(o.t[0][0]) };
          return o;
        }
        var tot = 0, st = [];
        L.forEach(function (d, i) {
          var x = d.fora ? null : q(onde(d, i)), ok = false;
          try { ok = !!d.ok(x, q, hs[i]); } catch (er) {}
          if (ok) tot++;
          st.push([ok ? "✅" : x && escrito(x) ? "✖" : ""]);
          var el = document.getElementById("ok" + i); if (el) el.textContent = ok ? "✅" : "⬜";
        });
        ws.getRange("E5:E" + (4 + N)).values = st; await ctx.sync();
        ult = tot; if (tot === N) fim(true, N);
      });
    }, 800);
  };
  document.getElementById("btP").onclick = function () { fim(false, ult); };
};
function escrito(x) { return Array.isArray(x.f) ? x.f.some(function (l) { return l.some(function (f) { return String(f) !== ""; }); }) : String(x.f) !== "" && !/^→ /.test(String(x.f)); }
function tam(a) { var p = String(a).split(":"), i = cel(p[0]), f = cel(p[1] || p[0]); return [f[0] - i[0] + 1, f[1] - i[1] + 1]; }
function cel(a) { var m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a).trim()); var c = 0; for (var i = 0; i < m[1].length; i++) c = c * 26 + m[1].charCodeAt(i) - 64; return [+m[2] - 1, c - 1]; }

// ------------------------------------------------------------------ COMANDO (10 mágicas)
// CMD = { cod, aba, titulo, resumo, magicas, proxima }
// mágica = { t, antes, depois, ops, certa, keys, passos, tarefa, fim, (cab, vals, forms, nf, alvo, nomes, monta), (conf | confere, extra), honra }
M.comando = function (c, CMD) {
  injeta();
  var dTxt = CMD.dTxt || dTxtM; // E03–E07 trazem o próprio (lá a tecla F5 não anda com o bloco)
  var MAG = CMD.magicas, ABA = CMD.aba, k = 0, est = 0, notas = [], vis = [], t0 = performance.now(), acertou = false, tSua = 0, prox = 4, off = 0, criada = false;
  function offDe(Mg) { return prox + Mg.passos.length; }
  // trilha clicável: volta a um comando já feito (refazer guarda a melhor nota) ou pulado
  function trilhaC() { return '<div class="trilha">' + MAG.map(function (x, i) { var c = i === k ? "atual" : notas[i] != null ? "feito" : vis[i] ? "pulado" : "";
    return '<i class="' + c + '"' + (vis[i] && i !== k ? ' data-t="' + i + '" title="Voltar ao ' + (i + 1) + '"' : "") + "></i>"; }).join("") + "</div>"; }
  function ligaTrilha() { R.querySelectorAll(".trilha i[data-t]").forEach(function (el) { el.onclick = function () { k = +el.dataset.t; mostra(); }; }); }
  function mostra() {
    PALCO.paraTudo(); relogio(t0);
    var Mg = MAG[k]; Mg._ok = false;
    if (Mg.demo) return mostraDemo(Mg);
    R.innerHTML = topoEtapa(CMD.titulo, true) +
      trilhaC() +
      '<div class="caixa obst entra"><div class="etiq">Mágica ' + (k + 1) + " de " + MAG.length + '</div><div class="tarefa">' + esc(Mg.t) + "</div>" +
      '<div class="antesdepois"><div><small>ANTES</small>' + PALCO.tabelaHTML(Mg.antes, true) + '</div><div class="seta">➜</div><div><small>DEPOIS</small>' + PALCO.tabelaHTML(Mg.depois, true) + "</div></div>" +
      '<div id="zona"><div class="dica">Como foi feito? Escolha antes de ver o truque:</div><div class="opcoes">' +
      Mg.ops.map(function (o, i) { return '<button class="sec op" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div></div>" +
      '<div class="estrelas" id="est"></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button class="sec" id="btPula">PULAR ▶</button></div>';
    PALCO.ligaSair(); ligaTrilha();
    document.getElementById("subt").textContent = "⭐ " + est + " de " + MAG.length * 3;
    document.getElementById("btV").onclick = PALCO.voltar;
    var tM = performance.now(); document.getElementById("btPula").onclick = function () { if (performance.now() - tM > 400) avanca(); };
    R.querySelectorAll(".op").forEach(function (b) {
      b.onclick = function () {
        acertou = +b.dataset.i === Mg.certa;
        R.querySelectorAll(".op").forEach(function (x) { x.disabled = true; if (+x.dataset.i === Mg.certa) x.classList.add("certo"); });
        if (!acertou) b.classList.add("errado");
        PALCO.som(acertou ? "ok" : "erro"); revela(Mg);
      };
    });
  }
  function revela(Mg) {
    var z = document.getElementById("zona");
    z.insertAdjacentHTML("beforeend", '<div class="entra" style="margin-top:12px"><div class="etiq">' + (acertou ? "Acertou! É assim:" : "Era assim:") + "</div>" +
      '<div class="teclas" id="tec"></div><ol class="passos">' + Mg.passos.map(function (p) { return "<li>" + esc(dTxt(p, offDe(Mg))) + "</li>"; }).join("") + "</ol>" +
      '<div class="linha"><button id="btSua">SUA VEZ ▶ fazer na planilha</button></div></div>');
    PALCO.teclas(document.getElementById("tec"), Mg.keys, 0);
    document.getElementById("btSua").onclick = function () { suaVez(Mg); };
  }
  async function suaVez(Mg) {
    if (!Mg._ok && !(await monta(Mg))) return;
    suaVezUI(Mg);
  }
  // monta o bloco do comando na aba (uma vez); devolve false se o Excel recusar
  async function monta(Mg) {
    try {
      if (!criada) { await PALCO.aba(ABA); criada = true; prox = 4; }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync(); if (v.isNullObject) { ctx.workbook.worksheets.add(ABA); prox = 4; await ctx.sync(); } });
      off = offDe(Mg);
      if (Mg.prepara) await Mg.prepara(off); // abas de apoio e nomes (E06), fora do bloco
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA); ws.activate();
        if (prox === 4) { var t = ws.getRange("B2"); t.values = [[CMD.resumo]]; t.format.font.bold = true; t.format.font.size = 16; t.format.font.color = "#A0442F"; ws.getRange("B:K").format.columnWidth = 84; }
        var base = prox, P = Mg.passos.length;
        var tit = ws.getRange("B" + base + ":K" + base); tit.values = [[(Mg.demo ? "COMANDO " : "MÁGICA ") + (k + 1) + " · " + Mg.t, "", "", "", "", "", "", "", "", ""]];
        tit.format.fill.color = "#001838"; tit.format.font.color = "#FFFFFF"; tit.format.font.bold = true;
        ws.getRange("B" + (base + 1)).values = [["TAREFA: " + dTxt(Mg.tarefa, off)]]; ws.getRange("B" + (base + 1)).format.font.color = "#A0442F"; ws.getRange("B" + (base + 1)).format.font.bold = true;
        ws.getRange("B" + (base + 2)).values = [["TECLAS: " + Mg.keys.join(" + ").replace(/ \+ · \+ /g, "   →   ").replace(/ \+ ou \+ /g, "   ou   ")]]; ws.getRange("B" + (base + 2)).format.font.italic = true;
        ws.getRange("B" + (base + 3) + ":B" + (base + 2 + P)).values = Mg.passos.map(function (p, i) { return [(i + 1) + ". " + dTxt(p, off)]; });
        ws.getRange("B" + (base + 3) + ":B" + (base + 2 + P)).format.font.color = "#4F6228";
        Mg.base = base; Mg.off = off;
        var H = kit(ws, off, k % 8, ctx);
        if (Mg.graf) { var ch = ws.charts; ch.load("items/name"); await ctx.sync(); Mg.antesGraf = ch.items.map(function (g) { return g.name; }); }
        await montaBloco(Mg, H, ctx);
        var cab = H.r("B4:K4"); cab.format.font.bold = true; if (!Mg.cab && !Mg.cabPropria) cab.format.fill.color = "#E8EEF6";
        prox = Mg.fim + off + 3;
        H.r(Mg.foco || "B5").select();
        await ctx.sync();
      });
    } catch (e) { var z0 = document.getElementById("zona"); if (z0) z0.insertAdjacentHTML("beforeend", '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"); return false; }
    Mg._ok = true; return true;
  }
  // ---------------- MODO FANTASMA (desde 09/12/2026): o PALCO faz o comando na planilha real, desfaz e passa a vez
  // passo da demo = { k: [teclas], d: "legenda (endereços do bloco)", a: async (H, ctx) => ação no Excel, ms }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function mostraDemo(Mg) {
    acertou = true;
    R.innerHTML = topoEtapa(CMD.titulo, true) +
      trilhaC() +
      '<div class="caixa obst entra"><div class="etiq">Comando ' + (k + 1) + " de " + MAG.length + '</div><div class="tarefa">' + esc(Mg.t) + "</div>" +
      '<div id="zona"><div class="fan" id="fan"><div class="fan-top"><span class="fan-rec"></span><span id="fanSt">PALCO NA SUA PLANILHA</span><span class="fan-n" id="fanN"></span></div>' +
      '<div class="teclas fan-k" id="tec"></div><div class="fan-leg" id="leg">' + esc(Mg.intro || "Veja o comando funcionando de verdade, na sua planilha. Depois o PALCO desfaz tudo e é a sua vez.") + "</div>" +
      '<div class="fan-pts">' + Mg.demo.map(function (x, i) { return '<i id="fp' + i + '"></i>'; }).join("") + "</div></div>" +
      '<div class="linha"><button id="btVer">▶ VER O PALCO FAZER</button><button class="sec" id="btSua" style="display:none">SUA VEZ ▶</button></div></div>' +
      '<div class="estrelas" id="est"></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button class="sec" id="btPula">PULAR ▶</button></div>';
    PALCO.ligaSair(); ligaTrilha();
    document.getElementById("subt").textContent = "⭐ " + est + " de " + MAG.length * 3;
    document.getElementById("btV").onclick = PALCO.voltar;
    var tM = performance.now(); document.getElementById("btPula").onclick = function () { if (performance.now() - tM > 400) avanca(); };
    var tocando = false;
    document.getElementById("btVer").onclick = async function () {
      if (tocando) return; tocando = true; var b = this; b.disabled = true; document.getElementById("btSua").style.display = "none";
      await demonstra(Mg); tocando = false;
      b.disabled = false; b.textContent = "↻ VER DE NOVO"; document.getElementById("btSua").style.display = "";
    };
    document.getElementById("btSua").onclick = function () { if (!tocando) suaVez(Mg); };
  }
  async function demonstra(Mg) {
    var fan = document.getElementById("fan"), leg = document.getElementById("leg"), st = document.getElementById("fanSt"), n = document.getElementById("fanN");
    if (!Mg._ok && !(await monta(Mg))) return;
    fan.classList.add("ao-vivo"); st.textContent = "AO VIVO NA ABA " + ABA;
    for (var i = 0; i < Mg.demo.length; i++) {
      var P = Mg.demo[i], el = document.getElementById("fp" + i);
      R.querySelectorAll(".fan-pts i").forEach(function (x, j) { x.className = j < i ? "feito" : j === i ? "atual" : ""; });
      n.textContent = (i + 1) + "/" + Mg.demo.length;
      leg.classList.remove("troca"); void leg.offsetWidth; leg.classList.add("troca"); leg.textContent = dTxt(P.d, Mg.off);
      PALCO.teclas(document.getElementById("tec"), P.k || [], 0);
      await espera(450);
      try { await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA), H = kit(ws, Mg.off, k % 8, ctx); await P.a(H, ctx, Mg); await ctx.sync(); }); }
      catch (e) { leg.textContent = "Não consegui mostrar este passo no seu Excel (" + e.message + ")."; }
      PALCO.som("ok");
      await espera(P.ms || 1500);
      if (el) el.className = "feito";
    }
    var T = PALCO.teste && PALCO.teste.fantasma; // gancho de teste: confere o fim da demo e a volta ao começo
    if (T) await T("fim", Mg, checa);
    st.textContent = "DESFAZENDO PARA A SUA VEZ..."; await espera(700);
    await reinicia(Mg);
    if (T) await T("desfeito", Mg, checa);
    fan.classList.remove("ao-vivo"); st.textContent = "PALCO NA SUA PLANILHA"; n.textContent = "";
    leg.textContent = "Pronto: a planilha voltou ao começo. Agora faça você, com as mesmas teclas.";
    PALCO.teclas(document.getElementById("tec"), Mg.keys, 0);
  }
  function checa(Mg2) { return Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA), H = kit(ws, Mg2.off, k % 8, ctx); H.antesGraf = Mg2.antesGraf; return confere(Mg2, H, ctx); }); }
  // volta o bloco ao estado inicial (limpa as linhas do bloco, solta painéis, reexibe e monta de novo)
  async function reinicia(Mg) {
    // o que o clear() não desfaz: filtro, gráficos novos, validação e mesclagem (cada um à parte: um erro não trava o resto)
    var faxina = [
      function (ws) { ws.autoFilter.remove(); },
      function (ws, ctx) { var ch = ws.charts; ch.load("items/name"); return ctx.sync().then(function () { ch.items.forEach(function (g) { if (!Mg.antesGraf || Mg.antesGraf.indexOf(g.name) < 0) g.delete(); }); }); },
      function (ws) { var rr = ws.getRange((Mg.off + 4) + ":" + (Mg.fim + Mg.off + 8)); rr.dataValidation.clear(); rr.unmerge(); rr.conditionalFormats.clearAll(); }
    ];
    if (Mg.prepara) try { await Mg.prepara(Mg.off); } catch (e) {}
    for (var f = 0; f < faxina.length; f++) {
      if (f === 1 && !Mg.limpaGraf && !Mg.graf) continue;
      try { await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA); await faxina[f](ws, ctx); await ctx.sync(); }); } catch (e) {}
    }
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA); ws.activate();
        try { ws.freezePanes.unfreeze(); } catch (e) {}
        ws.showGridlines = true;
        var rr = ws.getRange((Mg.off + 4) + ":" + (Mg.fim + Mg.off + 8)); rr.clear(); rr.rowHidden = false;
        ws.getRange("M:Z").columnHidden = false;
        var H = kit(ws, Mg.off, k % 8, ctx);
        if (Mg.desfaz) await Mg.desfaz(H, ctx);
        await montaBloco(Mg, H, ctx);
        var cab = H.r("B4:K4"); cab.format.font.bold = true; if (!Mg.cab && !Mg.cabPropria) cab.format.fill.color = "#E8EEF6";
        H.r(Mg.foco || "B5").select();
        await ctx.sync();
      });
    } catch (e) {}
  }
  function suaVezUI(Mg) {
    var off = Mg.off;
    var z = document.getElementById("zona");
    z.innerHTML = '<div class="etiq">Sua vez</div><div class="tarefa" style="font-size:16px">' + esc(dTxt(Mg.tarefa, off)) + '</div><div class="teclas" id="tec"></div>' +
      '<div class="dica">Na aba ' + esc(ABA) + ", o bloco " + (k + 1) + " está montado embaixo dos anteriores, com o passo a passo. Faça lá" +
      (Mg.honra ? ". O PALCO não enxerga este recurso: quando terminar, aperte FIZ." : "; eu confiro sozinho.") + " No fim, a aba vira o seu resumo.</div>" +
      (Mg.honra ? '<div class="linha"><button id="btFiz">FIZ ✔</button></div>' : "");
    PALCO.teclas(document.getElementById("tec"), Mg.keys, 1);
    tSua = performance.now();
    var feito = false;
    async function ganha(honra) {
      feito = true;
      try { await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(ABA); ws.getRange("B" + Mg.base + ":K" + Mg.base).format.fill.color = "#2E9E5B"; ws.getRange("K" + Mg.base).values = [["✔ FEITO"]]; await ctx.sync(); }); } catch (er) {}
      var e = 1 + (acertou ? 1 : 0) + (!honra && performance.now() - tSua < 90000 ? 1 : 0);
      notas[k] = Math.max(notas[k] || 0, e); est = soma(notas); vis[k] = true; PALCO.som("ok"); PALCO.celebra(document.getElementById("est"), "⭐".repeat(e), 900);
      setTimeout(avanca, 1100);
    }
    if (Mg.honra) { document.getElementById("btFiz").onclick = function () { if (!feito) ganha(true); }; return; }
    PALCO.vigia(async function () {
      if (feito) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA), H = kit(ws, off, k % 8, ctx); H.antesGraf = Mg.antesGraf;
        if (await confere(Mg, H, ctx)) await ganha(false);
      });
    }, 900);
  }
  async function fim() {
    PALCO.paraTudo(); PALCO.som("fim"); guarda(CH, null);
    var tempo = (performance.now() - t0) / 1000;
    R.innerHTML = PALCO.topo(CMD.titulo) + '<div class="caixa entra"><div class="placar"><div><b>' + fmt(tempo * 1000) +
      '</b><small>TEMPO</small></div><div><b>' + est + "/" + MAG.length * 3 + '</b><small>ESTRELAS</small></div><div><b>' + MAG.length + "/" + MAG.length + '</b><small>MÁGICAS</small></div></div>' +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    var ok = await PALCO.registra(c, "comando", { concluida: true, estrelas: est, tempo_s: Math.round(tempo), detalhes: {} });
    document.getElementById("m").textContent = (ok ? "Gravado! Agora " + (CMD.proxima || "a próxima etapa") + " está liberada." : "Guardado para enviar depois.") + " Sua aba " + ABA + " virou um resumo: salve a pasta para consultar depois.";
  }
  var CH = "palco_cmd" + CMD.cod + "_" + PALCO.S.usuario;
  function seguinte(feitos, n, atual) { for (var i = atual + 1; i < n; i++) if (!feitos(i)) return i; for (i = 0; i < n; i++) if (!feitos(i)) return i; return -1; }
  function avanca() { vis[k] = true; var n = seguinte(function (i) { return vis[i]; }, MAG.length, k); guarda(CH, { k: n < 0 ? MAG.length : n, est: est, prox: prox, notas: notas, vis: vis }); if (n < 0) fim(); else { k = n; mostra(); } }
  var ck = pega(CH);
  if (ck && ck.k > 0 && ck.k < MAG.length) {
    R.innerHTML = PALCO.topo(CMD.titulo) + '<div class="caixa entra"><div class="etiq">Você parou na mágica ' + (ck.k + 1) + " de " + MAG.length + "</div>" +
      '<div class="tarefa" style="font-size:16px">⭐ ' + ck.est + " estrelas até aqui. Quer continuar de onde parou?</div>" +
      '<div class="dica" style="margin-top:8px">Continuar mantém a aba ' + esc(ABA) + " com os blocos já feitos. Recomeçar apaga a aba e volta para a mágica 1.</div>" +
      '<div class="linha"><button id="btCont">CONTINUAR ▶</button><button class="sec" id="btZero">RECOMEÇAR</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btCont").onclick = function () { k = ck.k; est = ck.est; prox = ck.prox; notas = ck.notas || []; vis = ck.vis || MAG.map(function (x, i) { return i < ck.k; }); criada = true; mostra(); };
    document.getElementById("btZero").onclick = function () { guarda(CH, null); mostra(); };
  } else mostra();
};

// ------------------------------------------------------------------ PISTA NINJA (8 estações × 3)
// o arquivo da pista devolve PISTA = { cod, estacoes, emo, obst, aviso: { ic, t, d, msg } }
// obstáculo = { e, fim, t, keys, (cab, vals, forms, nf, grade, alvo, viva, nomes, monta, lado), (conf | confere, extra) }
var NIVEIS = [["COM DICA", 0], ["MEIA DICA", 1], ["SEM DICA", 2]], INICIO = 5, cache = {};
M.arquivo = function (arq) {
  if (cache[arq]) return Promise.resolve(cache[arq]);
  return fetch(BASE + arq + "?v=" + Date.now()).then(function (r) { return r.text(); }).then(function (js) { cache[arq] = new Function("PALCO", js)(PALCO); return cache[arq]; });
};
M.pista = function (c, arq) {
  R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="msg">Carregando a pista...</div>';
  M.arquivo(arq).then(function (P) { pista(c, P); }).catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
};
function pista(c, P) {
  injeta();
  var OB = P.obst, NO = OB.length, MAX = NO * 3, ABA = "PISTA NINJA E" + String(P.cod).padStart(2, "0"), CH = "palco_pista" + P.cod + "_" + PALCO.S.usuario;
  var k = 0, est = 0, tempos = [], notas = [], t0 = 0, dicaUsada = false, feito = false, prox = INICIO, off = 0, base = 0, criada = false;
  function salva() { guarda(CH, { k: k, est: est, tempos: OB.map(function (o, i) { return tempos[i] === undefined ? "x" : tempos[i]; }), notas: notas, prox: prox }); }
  function total() { return tempos.reduce(function (s, x) { return s + (x || 0); }, 0); }
  function placarTxt() { return "⭐ " + est + " / " + MAX + "     🥷 " + tempos.filter(function (x) { return x != null; }).length + " / " + NO + " obstáculos     ⏱ " + fmt(total() * 1000); }
  function tela() {
    PALCO.paraTudo();
    var O = OB[k], niv = NIVEIS[k % 3];
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") +
      '<div class="topo"><div class="sub" style="margin:0">⭐ ' + est + " de " + MAX + " · total " + fmt(total() * 1000) + '</div><div class="relogio" id="rel">00:00.0</div></div>' +
      '<div class="trilha">' + OB.map(function (x, i) { var c = i === k ? "atual" : tempos[i] != null ? "feito" : tempos[i] === null ? "pulado" : "";
        return '<i class="' + c + '"' + (tempos[i] !== undefined && i !== k ? ' data-t="' + i + '" title="Voltar ao obstáculo ' + (i + 1) + '"' : "") + (i % 3 === 2 && i < NO - 1 ? ' style="margin-right:6px"' : "") + "></i>"; }).join("") + "</div>" +
      '<div class="caixa obst entra" style="border-left:6px solid ' + COR[O.e] + '"><div class="etiq">' + P.emo[O.e] + " Estação " + (O.e + 1) + " · " + P.estacoes[O.e] + " · " + (k + 1) + "/" + NO + " · " + niv[0] + "</div>" +
      '<div class="tarefa" id="tar">' + esc(O.t) + '</div><div class="teclas" id="tec"></div>' +
      '<div class="dica" id="dq">Montando o bloco ' + (k + 1) + " na aba " + ABA + "...</div>" +
      '<div class="estrelas" id="est"></div></div>' +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button>' + (niv[1] && !O.keys.every(function (t) { return t === "?"; }) ? '<button class="sec" id="btDica">💡 DICA (−1 ⭐)</button>' : "") + '<button class="sec" id="btPula">PULAR ▶</button></div>' +
      '<div class="msg" id="m" style="display:none"></div>';
    PALCO.ligaSair();
    PALCO.teclas(document.getElementById("tec"), O.keys, niv[1]);
    document.getElementById("btV").onclick = PALCO.voltar;
    var tM = performance.now(); document.getElementById("btPula").onclick = function () { if (this.disabled || performance.now() - tM < 400) return; this.disabled = true; if (tempos[k] === undefined) tempos[k] = null; marca(false, 0, 0).then(proximo); };
    R.querySelectorAll(".trilha i[data-t]").forEach(function (el) { el.onclick = function () { k = +el.dataset.t; salva(); tela(); }; });
    var bd = document.getElementById("btDica");
    if (bd) bd.onclick = function () { dicaUsada = true; bd.disabled = true; PALCO.teclas(document.getElementById("tec"), O.keys, 0); };
    dicaUsada = false; feito = false;
    prepara(O);
  }
  async function prepara(O) {
    try {
      if (!criada) { await PALCO.aba(ABA); criada = true; prox = INICIO; await cabecalho(); }
      else await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject(ABA); await ctx.sync();
        if (v.isNullObject) { ctx.workbook.worksheets.add(ABA); await ctx.sync(); prox = INICIO; await cabecalho(); } else { v.activate(); await ctx.sync(); } });
      if (O.lado) await O.lado(prox - 1);
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA); ws.activate();
        base = prox; off = base - 1;
        var niv = NIVEIS[k % 3], ban = ws.getRange("B" + base + ":I" + base);
        ban.values = [[P.emo[O.e] + "  ESTAÇÃO " + (O.e + 1) + " · " + P.estacoes[O.e] + "  ·  obstáculo " + (k + 1) + "/" + NO + "  ·  " + niv[0], "", "", "", "", "", "", "⏳ valendo"]];
        ban.format.fill.color = COR[O.e]; ban.format.font.color = "#FFFFFF"; ban.format.font.bold = true; ban.format.font.size = 12; ban.format.rowHeight = 26;
        ban.format.verticalAlignment = "Center"; ws.getRange("I" + base).format.horizontalAlignment = "Right";
        var tar = ws.getRange("B" + (base + 1)); tar.values = [["🎯 " + dTxtM(O.t, off)]];
        tar.format.font.bold = true; tar.format.font.color = COR[O.e]; tar.format.font.size = 11;
        ws.getRange("B" + (base + 1) + ":I" + (base + 1)).format.fill.color = TINTA[O.e];
        var H = kit(ws, off, O.e, ctx);
        if (O.graf) { var ch = ws.charts; ch.load("items/name"); await ctx.sync(); O.antesGraf = ch.items.map(function (g) { return g.name; }); }
        await montaBloco(O, H, ctx);
        prox = O.fim + off + 3;
        H.r(O.foco || "B5").select();
        await ctx.sync();
      });
      document.getElementById("tar").textContent = dTxtM(O.t, off);
      document.getElementById("dq").textContent = "Bloco " + (k + 1) + " montado na aba " + ABA + " (linha " + base + "). As cores reagem ao que você faz: verde = certo, vermelho = falta.";
    } catch (e) { var m = document.getElementById("m"); if (m) { m.style.display = ""; m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; } return; }
    t0 = performance.now();
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = fmt(performance.now() - t0); }, 100);
    PALCO.vigia(async function () {
      if (feito) return;
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA), H = kit(ws, off, O.e, ctx); H.antesGraf = O.antesGraf;
        if (await confere(O, H, ctx)) await vence();
      });
    }, 700);
  }
  async function cabecalho() {
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem(ABA);
      ws.showGridlines = false;
      ws.getRange("A:A").format.columnWidth = 14; ws.getRange("B:I").format.columnWidth = 92;
      ws.getRange("B1:I3").format.fill.color = "#001838";
      ws.getRange("B1").values = [["🥷 PISTA NINJA · ENCONTRO " + String(P.cod).padStart(2, "0")]]; ws.getRange("B1").format.font.size = 18; ws.getRange("B1").format.font.bold = true; ws.getRange("B1").format.font.color = "#D9A441";
      ws.getRange("1:1").format.rowHeight = 30;
      ws.getRange("B2").values = [["👤 " + PALCO.S.usuario]]; ws.getRange("B2").format.font.color = "#F3E9D2";
      ws.getRange("E2").values = [[placarTxt()]]; ws.getRange("E2").format.font.color = "#D9A441"; ws.getRange("E2").format.font.bold = true; ws.getRange("E2").format.font.size = 12;
      ws.getRange("B3").values = [["8 estações · " + NO + " obstáculos · cada bloco fica guardado aqui embaixo como o seu caderno de treino"]];
      ws.getRange("B3").format.font.color = "#9FB3C8"; ws.getRange("B3").format.font.italic = true;
      try { ws.freezePanes.freezeRows(3); } catch (e) {}
      await ctx.sync();
    });
  }
  async function marca(venceu, s, e) {
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA);
        ws.getRange("B" + base + ":I" + base).format.fill.color = venceu ? "#2E9E5B" : "#7F7F7F";
        ws.getRange("I" + base).values = [[venceu ? "✔ " + fmt(s * 1000) + "  " + "⭐".repeat(e) : "⏭ pulado"]];
        ws.getRange("E2").values = [[placarTxt()]];
        await ctx.sync();
      });
    } catch (er) {}
  }
  async function vence() {
    if (feito) return; feito = true;
    var s = (performance.now() - t0) / 1000, e = s < 30 ? 3 : s < 60 ? 2 : 1;
    if (dicaUsada) e = Math.max(1, e - 1);
    notas[k] = Math.max(notas[k] || 0, e); est = soma(notas); tempos[k] = Math.round((tempos[k] ? Math.min(tempos[k], s) : s) * 10) / 10;
    PALCO.som("ok"); PALCO.celebra(document.getElementById("est"), "⭐".repeat(e) + " " + fmt(s * 1000), 1000);
    await marca(true, s, e);
    setTimeout(proximo, 1200);
  }
  function proximo() {
    var n = -1, i; for (i = k + 1; i < NO && n < 0; i++) if (tempos[i] === undefined) n = i;
    for (i = 0; i < NO && n < 0; i++) if (tempos[i] === undefined) n = i;
    k = n < 0 ? NO : n; salva(); if (n < 0) fim(); else tela();
  }
  async function fim() {
    PALCO.paraTudo(); PALCO.som("fim"); guarda(CH, null);
    var porEst = P.estacoes.map(function (n, i) { return [n, [0, 1, 2].reduce(function (s, j) { return s + (tempos[i * 3 + j] || 0); }, 0)]; });
    var lenta = porEst.slice().sort(function (a, b) { return b[1] - a[1]; })[0], vencidos = tempos.filter(function (x) { return x != null; }).length;
    try {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem(ABA), b = prox;
        var t = ws.getRange("B" + b + ":I" + b); t.values = [["🏁 RESULTADO DA PISTA", "", "", "", "", "", "", fmt(total() * 1000)]];
        t.format.fill.color = "#001838"; t.format.font.color = "#D9A441"; t.format.font.bold = true; t.format.font.size = 13; t.format.rowHeight = 26;
        ws.getRange("B" + (b + 1) + ":C" + (b + 8)).values = porEst.map(function (p) { return [p[0], Math.round(p[1] * 10) / 10]; });
        ws.getRange("D" + (b + 1) + ":D" + (b + 8)).values = porEst.map(function (p, i) { return [P.emo[i]]; });
        var cf = ws.getRange("C" + (b + 1) + ":C" + (b + 8)).conditionalFormats.add(Excel.ConditionalFormatType.dataBar);
        cf.dataBar.positiveFormat.fillColor = "#A0442F"; cf.dataBar.positiveFormat.gradientFill = true;
        ws.getRange("C" + (b + 1) + ":C" + (b + 8)).numberFormat = serie(8, function () { return ['0.0" s"']; });
        ws.getRange("B" + (b + 1) + ":C" + (b + 8)).format.font.bold = true;
        ws.getRange("B" + b).select();
        await ctx.sync();
      });
    } catch (er) {}
    var A = P.aviso || {};
    R.innerHTML = PALCO.topo("PISTA <span>CONCLUÍDA</span>") + '<div class="caixa entra"><div class="placar"><div><b>' + fmt(total() * 1000) + '</b><small>TEMPO TOTAL</small></div><div><b>' +
      est + "/" + MAX + "</b><small>ESTRELAS</small></div><div><b>" + vencidos + "/" + NO + '</b><small>OBSTÁCULOS</small></div></div>' +
      '<div class="etiq" style="margin-top:14px">Tempo por estação</div>' +
      porEst.map(function (p, i) { return '<div style="font-size:12px;margin-top:6px">' + P.emo[i] + " " + esc(p[0]) + " · " + fmt(p[1] * 1000) + '</div><div class="barra" style="margin:3px 0"><i style="width:' +
        Math.round(p[1] / Math.max(1, lenta[1]) * 100) + '%"></i></div>'; }).join("") +
      '<div class="msg">Sua estação mais lenta: <b>' + esc(lenta[0]) + "</b>. É ela que você treina primeiro.</div>" +
      (A.t ? '<div class="caixa emBreve"><div class="etiq">' + esc((A.ic || "🎬") + " A seguir: " + A.t) + '</div><div class="dica">' + esc(A.d || "") + "</div></div>" : "") +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    var ok = await PALCO.registra(c, "pista", { concluida: true, estrelas: est, tempo_s: Math.round(total()), detalhes: { tempos: tempos, lenta: lenta[0] } });
    document.getElementById("m").textContent = ok ? "Gravado! " + (A.msg || "") : "Guardado para enviar depois.";
  }
  var ck = pega(CH);
  if (ck && ck.k > 0 && ck.k < NO) {
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="caixa entra"><div class="etiq">Você parou no obstáculo ' + (ck.k + 1) + " de " + NO + "</div>" +
      '<div class="tarefa" style="font-size:16px">⭐ ' + ck.est + " estrelas até aqui. Continuar de onde parou?</div>" +
      '<div class="dica" style="margin-top:8px">Continuar mantém a aba ' + ABA + " com os blocos já feitos. Recomeçar apaga a aba.</div>" +
      '<div class="linha"><button id="btCont">CONTINUAR ▶</button><button class="sec" id="btZero">RECOMEÇAR</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btCont").onclick = function () { k = ck.k; est = ck.est; tempos = (ck.tempos || []).map(function (x) { return x === "x" ? undefined : x; }); notas = ck.notas || []; prox = ck.prox || INICIO; criada = true; tela(); };
    document.getElementById("btZero").onclick = function () { guarda(CH, null); tela(); };
  } else {
    R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="caixa entra"><div class="etiq">8 estações · ' + NO + " obstáculos</div>" +
      '<div class="tarefa" style="font-size:16px">Cada comando aparece 3 vezes: COM DICA, MEIA DICA e SEM DICA.</div>' +
      '<ol class="passos"><li>Cada obstáculo vira um bloco colorido na aba ' + ABA + ", um embaixo do outro: no fim, ela é o seu caderno de treino.</li>" +
      "<li>" + esc(P.regra || "Só vale FÓRMULA (com a função certa): valor digitado não passa.") + "</li>" +
      "<li>Menos de 30 s = ⭐⭐⭐ · menos de 60 s = ⭐⭐ · depois = ⭐. A 💡 dica custa 1 estrela.</li><li>No fim aparece a sua estação mais lenta.</li></ol>" +
      '<div class="linha"><button id="btGo">COMEÇAR ▶</button></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    document.getElementById("btGo").onclick = tela;
  }
}

// ------------------------------------------------------------------ REFLEXÃO
M.reflexao = function (c, perg) {
  var h = PALCO.topo("REFLEXÃO") + '<div class="caixa entra">';
  perg.forEach(function (p, i) { h += "<label>" + esc(p) + '</label><textarea id="r' + i + '"></textarea>'; });
  h += '<div class="linha"><button id="btOk">ENVIAR</button><button class="sec" id="btV">VOLTAR</button></div><div id="m" class="msg" style="display:none"></div></div>';
  R.innerHTML = h; PALCO.ligaSair();
  document.getElementById("btV").onclick = PALCO.voltar;
  document.getElementById("btOk").onclick = async function () {
    var resp = perg.map(function (p, i) { return document.getElementById("r" + i).value.trim(); });
    var m = document.getElementById("m"); m.style.display = "";
    if (resp.some(function (x) { return x.length < 5; })) { m.className = "msg erro"; m.textContent = "Responda todas as perguntas com pelo menos uma frase."; return; }
    m.className = "msg"; m.textContent = "Enviando...";
    var ok = await PALCO.registra(c, "reflexao", { concluida: true, estrelas: 0, tempo_s: 0, detalhes: { respostas: resp } });
    m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Reflexão enviada. Bom trabalho hoje!" : "Guardada para enviar depois.";
    setTimeout(PALCO.voltar, 1300);
  };
};

// ------------------------------------------------------------------ ferramentas para os conteúdos
M.u = { semAcento: semAcento, igual: igual, eF: eF, norm: norm, temFn: temFn, sp: sp, col: col, serie: serie, soma: soma, desloca: desloca, dTxt: dTxtM,
  passa: passa, copia: copia, escreveSol: escreveSol, regrasCF: regrasCF, validacao: validacao, fonteLista: fonteLista, grafico: grafico, criaGrafico: criaGrafico, graficoNovo: graficoNovo, COR: COR, OK: OK, RUIM: RUIM };
PALCO.motor = M;
