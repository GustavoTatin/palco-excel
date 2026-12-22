// PALCO no celular · formatos de número (códigos do Excel em inglês, texto mostrado em pt-BR) e leitura do que o aluno digita.
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco = G.PlanilhaPalco || {};
  var MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var SEM = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  P.MES = MES; P.SEM = SEM;
  var BASE = Date.UTC(1899, 11, 30);
  function serialData(a, m, d) { return Math.round((Date.UTC(a, m - 1, d) - BASE) / 86400000); }
  function dataDeSerial(s) { var d = new Date(BASE + Math.floor(s) * 86400000); return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), sem: d.getUTCDay() }; }
  P.serialData = serialData; P.dataDeSerial = dataDeSerial;

  function milhar(intStr) { return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  // Geral: até 11 caracteres, como o Excel
  function geral(v) {
    if (v === 0) return "0";
    var a = Math.abs(v), t;
    if (a >= 1e11 || a < 1e-9) { t = v.toExponential(5).replace(/\.?0+e/, "e"); var mm = /^(-?[\d.]+)e([+-])(\d+)$/.exec(t); t = mm[1] + "E" + mm[2] + (mm[3].length < 2 ? "0" + mm[3] : mm[3]); return t.replace(".", ","); }
    var dig = Math.max(0, 10 - Math.floor(Math.log10(a)) - (v < 0 ? 0 : 0));
    t = (Math.round(v * Math.pow(10, Math.min(dig, 15))) / Math.pow(10, Math.min(dig, 15))).toString();
    if (/e/.test(t)) t = v.toFixed(Math.min(dig, 20)).replace(/\.?0+$/, "");
    return t.replace(".", ",");
  }
  P.geral = geral;

  // separa as seções do código (respeita aspas e colchetes)
  function secoes(f) {
    var L = [""], q = false, b = false;
    for (var i = 0; i < f.length; i++) { var c = f.charAt(i);
      if (c === '"' && !b) q = !q; else if (c === "\\" && !q) { L[L.length - 1] += c + f.charAt(i + 1); i++; continue; }
      else if (c === "[" && !q) b = true; else if (c === "]" && !q) b = false;
      if (c === ";" && !q && !b) { L.push(""); continue; }
      L[L.length - 1] += c; }
    return L;
  }
  var cache = {};
  function compila(sec) {
    if (cache[sec]) return cache[sec];
    var o = { cor: null, cond: null, partes: [], data: false, pct: 0, texto: false, sci: false, frac: false, h24: false };
    var s = sec, m;
    // [Red] [Vermelho] [>=100] [$R$-416] [h]
    s = s.replace(/\[(Red|Vermelho|Blue|Azul|Green|Verde|Black|Preto|White|Branco|Yellow|Amarelo|Magenta|Cyan|Ciano|Color\d+)\]/gi, function (x, c) { o.cor = c; return ""; });
    s = s.replace(/\[(<=|>=|<>|<|>|=)(-?[\d.]+)\]/g, function (x, op, n) { o.cond = [op, +n]; return ""; });
    s = s.replace(/\[\$([^\]-]*)(-[0-9A-Fa-f]+)?\]/g, function (x, sim) { return sim ? '"' + sim + '"' : ""; });
    // fichas
    var T = [], i = 0;
    while (i < s.length) {
      var c = s.charAt(i), r = s.slice(i);
      if (c === '"') { var j = s.indexOf('"', i + 1); if (j < 0) j = s.length; T.push({ t: "lit", v: s.slice(i + 1, j) }); i = j + 1; continue; }
      if (c === "\\") { T.push({ t: "lit", v: s.charAt(i + 1) }); i += 2; continue; }
      if (c === "_") { T.push({ t: "lit", v: " " }); i += 2; continue; }
      if (c === "*") { i += 2; continue; }
      if ((m = /^\[(h+|m+|s+)\]/i.exec(r))) { T.push({ t: "dur", v: m[1].toLowerCase() }); o.data = true; i += m[0].length; continue; }
      if ((m = /^(AM\/PM|A\/P)/i.exec(r))) { T.push({ t: "ampm", v: m[0] }); o.data = true; o.ampm = true; i += m[0].length; continue; }
      if ((m = /^(yyyy|yy|aaaa|aa)/i.exec(r))) { T.push({ t: "ano", v: m[0].length >= 4 ? 4 : 2 }); o.data = true; i += m[0].length; continue; }
      if ((m = /^(dddd|ddd|dd|d)/i.exec(r))) { T.push({ t: "dia", v: m[0].length }); o.data = true; i += m[0].length; continue; }
      if ((m = /^(mmmmm|mmmm|mmm|mm|m)/i.exec(r))) { T.push({ t: "mes", v: m[0].length }); o.data = true; i += m[0].length; continue; }
      if ((m = /^(hh|h)/i.exec(r))) { T.push({ t: "hora", v: m[0].length }); o.data = true; i += m[0].length; continue; }
      if ((m = /^(ss|s)(\.0+)?/i.exec(r))) { T.push({ t: "seg", v: m[1].length, dec: m[2] ? m[2].length - 1 : 0 }); o.data = true; i += m[0].length; continue; }
      if ((m = /^[Ee][+-]/.exec(r))) { T.push({ t: "exp", v: m[0] }); o.sci = true; i += 2; continue; }
      if (c === "@") { T.push({ t: "txt" }); o.texto = true; i++; continue; }
      if ("0#?".indexOf(c) >= 0) { T.push({ t: "dig", v: c }); i++; continue; }
      if (c === ".") { T.push({ t: "ponto" }); i++; continue; }
      if (c === ",") { T.push({ t: "virg" }); i++; continue; }
      if (c === "%") { T.push({ t: "lit", v: "%" }); o.pct++; i++; continue; }
      if (c === "/") { T.push({ t: "barra" }); i++; continue; }
      if (/^General/i.test(r) || /^Geral/i.test(r)) { T.push({ t: "geral" }); i += 7; if (/^Geral/i.test(r)) i -= 2; continue; }
      T.push({ t: "lit", v: c }); i++;
    }
    // m depois de h ou antes de s é minuto
    for (var k = 0; k < T.length; k++) if (T[k].t === "mes" && T[k].v <= 2) {
      var a = k - 1; while (a >= 0 && T[a].t === "lit") a--;
      var d = k + 1; while (d < T.length && T[d].t === "lit") d++;
      if ((a >= 0 && (T[a].t === "hora" || T[a].t === "dur")) || (d < T.length && T[d].t === "seg")) T[k].t = "min";
    }
    o.T = T;
    if (!o.data) {
      // número: parte inteira, decimais, milhar, fração
      var temBarra = T.some(function (x) { return x.t === "barra"; });
      o.frac = temBarra && T.filter(function (x) { return x.t === "dig"; }).length > 0;
      var pp = T.findIndex(function (x) { return x.t === "ponto"; });
      var e = T.findIndex(function (x) { return x.t === "exp"; });
      var fimNum = e >= 0 ? e : T.length;
      o.dec = 0; o.decMin = 0;
      if (pp >= 0) for (var q = pp + 1; q < fimNum; q++) if (T[q].t === "dig") { o.dec++; if (T[q].v === "0") o.decMin = o.dec; }
      var ints = T.slice(0, pp >= 0 ? pp : fimNum).filter(function (x) { return x.t === "dig"; });
      o.intMin = ints.filter(function (x) { return x.v === "0"; }).length;
      o.milhar = T.slice(0, pp >= 0 ? pp : fimNum).some(function (x, idx, arr) { return x.t === "virg" && arr.slice(idx + 1).some(function (y) { return y.t === "dig"; }); });
      // vírgulas no fim dividem por mil
      var div = 0; for (var z = (pp >= 0 ? pp : fimNum) - 1; z >= 0 && T[z].t === "virg"; z--) div++;
      o.divMil = div;
      if (e >= 0) o.expDig = T.slice(e + 1).filter(function (x) { return x.t === "dig"; }).length;
    }
    cache[sec] = o;
    return o;
  }
  function arred(v, d) { var f = Math.pow(10, d); return Math.round((v + (v >= 0 ? 1e-12 : -1e-12)) * f) / f; }
  function numero(o, v) {
    var T = o.T, neg = v < 0; v = Math.abs(v);
    for (var p = 0; p < o.pct; p++) v *= 100;
    for (var q = 0; q < o.divMil; q++) v /= 1000;
    var expo = 0;
    if (o.sci) { if (v !== 0) { expo = Math.floor(Math.log10(v)); var intD = Math.max(1, o.intMin || 1); expo -= intD - 1; v = v / Math.pow(10, expo); if (arred(v, o.dec) >= Math.pow(10, intD)) { v /= 10; expo++; } } }
    var frac = "";
    if (o.frac) {
      var den = T.slice(T.findIndex(function (x) { return x.t === "barra"; }) + 1).filter(function (x) { return x.t === "dig"; }).length;
      var maxD = Math.pow(10, den) - 1, inteiro = Math.floor(v), resto = v - inteiro, best = [0, 1];
      for (var dd = 1; dd <= maxD; dd++) { var nn = Math.round(resto * dd); if (Math.abs(nn / dd - resto) < Math.abs(best[0] / best[1] - resto) - 1e-12) best = [nn, dd]; }
      if (best[0] === best[1]) { inteiro++; best[0] = 0; }
      var temInt = T.findIndex(function (x) { return x.t === "lit" && x.v === " "; }) >= 0 || T.filter(function (x) { return x.t === "dig"; }).length > 2 * den;
      var txt = (inteiro || !best[0] ? String(inteiro) : "") + (best[0] ? (inteiro ? " " : "") + best[0] + "/" + best[1] : "");
      if (!temInt) txt = best[0] || !inteiro ? (inteiro * best[1] + best[0]) + "/" + best[1] : String(inteiro);
      return { s: (neg ? "-" : "") + txt, neg: neg };
    }
    var r = arred(v, o.dec), partes = r.toFixed(o.dec).split("."), ip = partes[0], dp = partes[1] || "";
    while (dp.length > o.decMin && dp.charAt(dp.length - 1) === "0") dp = dp.slice(0, -1);
    if (ip === "0" && o.intMin === 0) ip = "";
    while (ip.length < o.intMin) ip = "0" + ip;
    if (o.milhar) ip = milhar(ip);
    var num = ip + (o.dec > 0 && (dp.length || T.some(function (x) { return x.t === "ponto"; })) ? (dp.length || o.decMin ? "," + dp : (T.some(function (x) { return x.t === "ponto"; }) ? "," : "")) : (T.some(function (x) { return x.t === "ponto"; }) && o.dec === 0 ? "," : ""));
    // inteiro com literais no meio (00000-000, (00) 0000-0000): preenche os espaços de dígito da direita para a esquerda
    var pp0 = T.findIndex(function (x) { return x.t === "ponto"; }), fimInt = pp0 >= 0 ? pp0 : (T.findIndex(function (x) { return x.t === "exp"; }) >= 0 ? T.findIndex(function (x) { return x.t === "exp"; }) : T.length);
    var iDig = []; for (var q0 = 0; q0 < fimInt; q0++) if (T[q0].t === "dig") iDig.push(q0);
    var temLitMeio = !o.milhar && iDig.length > 1 && T.slice(iDig[0], iDig[iDig.length - 1]).some(function (x) { return x.t === "lit"; });
    if (temLitMeio) {
      var ds = partes[0] === "0" && o.intMin === 0 ? "" : partes[0], saida = {}, pos = ds.length - 1;
      for (var q1 = iDig.length - 1; q1 >= 0; q1--) { var ph = T[iDig[q1]].v; if (pos >= 0) { saida[iDig[q1]] = (q1 === 0 ? ds.slice(0, pos + 1) : ds.charAt(pos)); pos = q1 === 0 ? -1 : pos - 1; } else saida[iDig[q1]] = ph === "0" ? "0" : ph === "?" ? " " : ""; }
      var out2 = "", depois = false;
      for (var q2 = 0; q2 < T.length; q2++) { var y = T[q2]; if (y.t === "lit") { out2 += y.v; continue; } if (y.t === "dig" && q2 < fimInt) { out2 += saida[q2]; continue; }
        if (y.t === "ponto" && !depois) { depois = true; out2 += (dp.length || o.decMin ? "," + dp : ""); continue; } }
      return { s: out2, neg: neg && r !== 0 };
    }
    // monta com os literais na ordem
    var out = "", feitoNum = false, depoisExp = false;
    for (var k = 0; k < T.length; k++) {
      var x = T[k];
      if (x.t === "lit") { out += x.v; continue; }
      if (x.t === "geral") { out += geral(neg ? -v : v).replace("-", ""); continue; }
      if (x.t === "exp") { var es = String(Math.abs(expo)); while (es.length < (o.expDig || 1)) es = "0" + es; out += "E" + (expo < 0 ? "-" : (x.v.charAt(1) === "+" ? "+" : "")) + es; depoisExp = true; continue; }
      if ((x.t === "dig" || x.t === "ponto" || x.t === "virg") && !feitoNum && !depoisExp) { out += num; feitoNum = true; continue; }
    }
    if (!feitoNum && !o.T.some(function (x) { return x.t === "geral"; }) && o.T.some(function (x) { return x.t === "dig"; })) out = num + out;
    return { s: out, neg: neg && (r !== 0 || o.sci) };
  }
  function data(o, v) {
    var dia = Math.floor(v + 1e-9), fr = v - dia, segT = Math.round(fr * 86400 * 1000) / 1000;
    var D = dataDeSerial(dia), h = Math.floor(segT / 3600), mi = Math.floor((segT % 3600) / 60), se = segT % 60;
    var temSegDec = o.T.some(function (x) { return x.t === "seg" && x.dec; });
    if (!temSegDec) { se = Math.round(se); if (se === 60) { se = 0; mi++; if (mi === 60) { mi = 0; h++; } } }
    if (h >= 24 && !o.T.some(function (x) { return x.t === "dur"; })) { h -= 24; }
    var out = "", p2 = function (n) { return n < 10 ? "0" + n : String(n); };
    o.T.forEach(function (x) {
      switch (x.t) {
        case "lit": out += x.v; break;
        case "ano": out += x.v === 4 ? D.a : p2(D.a % 100); break;
        case "dia": out += x.v === 1 ? D.d : x.v === 2 ? p2(D.d) : x.v === 3 ? SEM[D.sem].slice(0, 3) : SEM[D.sem]; break;
        case "mes": out += x.v === 1 ? D.m : x.v === 2 ? p2(D.m) : x.v === 3 ? MES[D.m - 1].slice(0, 3) : x.v === 4 ? MES[D.m - 1] : MES[D.m - 1].charAt(0); break;
        case "hora": var hh = o.ampm ? (h % 12 || 12) : h; out += x.v === 2 ? p2(hh) : hh; break;
        case "min": out += x.v === 2 ? p2(mi) : mi; break;
        case "seg": out += x.dec ? se.toFixed(x.dec).replace(".", ",").padStart(x.v + 1 + x.dec, "0") : (x.v === 2 ? p2(se) : se); break;
        case "dur": var tot = v * (x.v.charAt(0) === "h" ? 24 : x.v.charAt(0) === "m" ? 1440 : 86400); out += Math.floor(tot + 1e-9); break;
        case "ampm": out += h < 12 ? "AM" : "PM"; break;
        case "barra": out += "/"; break;
        case "ponto": out += "."; break;
        case "virg": out += ","; break;
        case "dig": out += x.v === "0" ? "0" : ""; break;
        default: break;
      }
    });
    return out;
  }
  // texto que a célula mostra
  function formata(v, nf) {
    if (v === null || v === undefined || v === "") return "";
    if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
    if (v && v.e) return v.e;
    nf = nf || "General";
    var S = secoes(nf);
    if (typeof v === "string") {
      var st = S.length >= 4 ? S[3] : (S.length === 1 && /@/.test(S[0]) ? S[0] : null);
      if (!st) return v;
      return compila(st).T.map(function (x) { return x.t === "txt" ? v : x.t === "lit" ? x.v : ""; }).join("");
    }
    if (typeof v !== "number" || !isFinite(v)) return String(v);
    if (/^(General|Geral)$/i.test(nf)) return geral(v);
    var sec = S[0], idx = 0, temCond = S.some(function (s) { return /\[(<=|>=|<>|<|>|=)-?[\d.]+\]/.test(s); });
    if (temCond) {
      var ok = function (s) { var c = compila(s).cond; if (!c) return null; var n = c[1]; return c[0] === ">" ? v > n : c[0] === "<" ? v < n : c[0] === ">=" ? v >= n : c[0] === "<=" ? v <= n : c[0] === "=" ? v === n : v !== n; };
      idx = ok(S[0]) ? 0 : (S.length > 1 && ok(S[1]) !== false ? 1 : (S.length > 2 ? 2 : 0));
      sec = S[idx];
    } else if (v < 0 && S.length > 1 && S[1] !== "") { sec = S[1]; idx = 1; }
    else if (v === 0 && S.length > 2) { sec = S[2]; idx = 2; }
    var o = compila(sec);
    if (o.data) { if (v < 0) return "#".repeat(8); return data(o, v); }
    if (o.texto && !o.T.some(function (x) { return x.t === "dig"; })) return o.T.map(function (x) { return x.t === "lit" ? x.v : x.t === "txt" ? geral(v) : ""; }).join("");
    if (o.T.length === 0) return "";
    if (o.T.every(function (x) { return x.t === "lit"; })) return o.T.map(function (x) { return x.v; }).join("");
    var r = numero(o, idx === 0 ? v : Math.abs(v));
    return (idx === 0 && r.neg ? "-" : "") + r.s;
  }
  function corDoFormato(v, nf) {
    if (typeof v !== "number" || !nf) return null;
    var S = secoes(nf), sec = v < 0 && S.length > 1 ? S[1] : v === 0 && S.length > 2 ? S[2] : S[0];
    var c = compila(sec).cor; if (!c) return null;
    var M = { red: "#C00000", vermelho: "#C00000", blue: "#0000FF", azul: "#0000FF", green: "#008000", verde: "#008000", black: "#000000", preto: "#000000", white: "#FFFFFF", branco: "#FFFFFF", yellow: "#C0A000", amarelo: "#C0A000", magenta: "#C000C0", cyan: "#00A0C0", ciano: "#00A0C0" };
    return M[c.toLowerCase()] || null;
  }
  P.formata = formata; P.corDoFormato = corDoFormato;
  // en → pt (numberFormatLocal) e pt → en
  P.nfLocal = function (nf) {
    if (!nf || /^General$/i.test(nf)) return "Geral";
    return secoes(nf).map(function (s) {
      var out = "", q = false;
      for (var i = 0; i < s.length; i++) { var c = s.charAt(i);
        if (c === '"') { q = !q; out += c; continue; }
        if (q) { out += c; continue; }
        if (c === "[") { var j = s.indexOf("]", i); var dentro = s.slice(i, j + 1); out += dentro.replace(/Red/i, "Vermelho").replace(/Blue/i, "Azul").replace(/Green/i, "Verde"); i = j; continue; }
        out += c === "." ? "," : c === "," ? "." : c === "y" ? "a" : c === "Y" ? "A" : c;
      }
      return out;
    }).join(";");
  };
  P.nfDeLocal = function (nf) {
    if (!nf || /^Geral$/i.test(nf)) return "General";
    return secoes(nf).map(function (s) {
      var out = "", q = false;
      for (var i = 0; i < s.length; i++) { var c = s.charAt(i);
        if (c === '"') { q = !q; out += c; continue; }
        if (q) { out += c; continue; }
        if (c === "[") { var j = s.indexOf("]", i); out += s.slice(i, j + 1).replace(/Vermelho/i, "Red").replace(/Azul/i, "Blue").replace(/Verde/i, "Green"); i = j; continue; }
        if (c === "\\") { out += c + s.charAt(i + 1); i++; continue; }
        var ehNum = /[0#?]/.test(s.replace(/"[^"]*"/g, ""));
        out += ehNum && c === "," ? "." : ehNum && c === "." ? "," : c === "a" ? "y" : c === "A" ? "Y" : c;
      }
      return out;
    }).join(";");
  };

  // ------------------------------------------------------------------ o que o aluno digitou → valor (+ formato sugerido), como o Excel pt-BR
  P.leDigitado = function (t) {
    if (t === null || t === undefined) return { v: null };
    var s = String(t);
    if (s === "") return { v: null };
    if (s.charAt(0) === "'") return { v: s.slice(1), texto: true };
    var a = s.trim(), m;
    if (/^(VERDADEIRO|TRUE)$/i.test(a)) return { v: true };
    if (/^(FALSO|FALSE)$/i.test(a)) return { v: false };
    if ((m = /^#(N\/D|N\/A|VALOR!|VALUE!|REF!|DIV\/0!|NOME\?|NAME\?|NÚM!|NUM!|NULO!|NULL!)$/i.exec(a))) return { v: P.erro(a.toUpperCase()) };
    // número pt-BR: 1.234,56 · 1234,5 · -3 · 1,2E+3 · (12)
    var neg = false, b = a;
    if (/^\(.*\)$/.test(b)) { neg = true; b = b.slice(1, -1).trim(); }
    var moeda = false; if (/^-?R\$\s?/.test(b)) { moeda = true; b = b.replace(/R\$\s?/, ""); }
    var pct = false; if (/%$/.test(b)) { pct = true; b = b.slice(0, -1).trim(); }
    if (/^[+-]?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?([eE][+-]?\d+)?$/.test(b) || /^[+-]?,\d+$/.test(b)) {
      var milharUsado = /\d\.\d{3}/.test(b);
      var n = parseFloat(b.replace(/\./g, "").replace(",", "."));
      if (neg) n = -n; if (pct) n = n / 100;
      var dec = (/,(\d+)/.exec(b) || ["", ""])[1].length;
      if (pct) return { v: n, nf: dec ? "0." + "0".repeat(dec) + "%" : "0%" };
      if (moeda) return { v: n, nf: '"R$" #,##0.00' };
      if (/[eE]/.test(b)) return { v: n, nf: "0.00E+00" };
      return { v: n, nf: milharUsado ? (dec ? "#,##0." + "0".repeat(dec) : "#,##0") : null };
    }
    // data dd/mm/aaaa, dd/mm, dd-mm-aaaa, com hora opcional
    if ((m = /^(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(a))) {
      var d = +m[1], me = +m[2], an = m[3] ? +m[3] : new Date().getFullYear();
      if (m[3] && m[3].length === 2) an += an < 30 ? 2000 : 1900;
      if (me >= 1 && me <= 12 && d >= 1 && d <= 31) {
        var ser = serialData(an, me, d);
        if (m[4]) return { v: ser + (+m[4] * 3600 + +m[5] * 60 + (+m[6] || 0)) / 86400, nf: "dd/mm/yyyy hh:mm" };
        return { v: ser, nf: m[3] ? "dd/mm/yyyy" : "dd/mmm" };
      }
    }
    // hora hh:mm[:ss]
    if ((m = /^(\d{1,3}):(\d{2})(?::(\d{2}))?$/.exec(a))) {
      var hh = +m[1], mi = +m[2], se = +m[3] || 0;
      if (mi < 60 && se < 60) return { v: (hh * 3600 + mi * 60 + se) / 86400, nf: hh >= 24 ? "[h]:mm:ss" : m[3] ? "hh:mm:ss" : "hh:mm" };
    }
    return { v: s };
  };
})(typeof window !== "undefined" ? window : globalThis);
