// PALCO no celular · fórmulas: leitura (pt-BR do aluno e en do PALCO), tradução e árvore de cálculo.
// Por dentro, toda fórmula fica em inglês com vírgula (igual ao "formulas" do Office.js);
// o aluno digita em português com ponto e vírgula (igual ao Excel pt-BR) e vê em português.
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco = G.PlanilhaPalco || {};

  // ------------------------------------------------------------------ nomes das funções (en ↔ pt-BR)
  var PT = {
    SUM: "SOMA", AVERAGE: "MÉDIA", AVERAGEA: "MÉDIAA", MIN: "MÍNIMO", MAX: "MÁXIMO", MINA: "MÍNIMOA", MAXA: "MÁXIMOA", COUNT: "CONT.NÚM", COUNTA: "CONT.VALORES",
    COUNTBLANK: "CONTAR.VAZIO", IF: "SE", IFS: "SES", IFERROR: "SEERRO", IFNA: "SENÃODISP", AND: "E", OR: "OU", NOT: "NÃO", XOR: "XOU", TRUE: "VERDADEIRO", FALSE: "FALSO",
    SUMIF: "SOMASE", SUMIFS: "SOMASES", COUNTIF: "CONT.SE", COUNTIFS: "CONT.SES", AVERAGEIF: "MÉDIASE", AVERAGEIFS: "MÉDIASES", MAXIFS: "MÁXIMOSES", MINIFS: "MÍNIMOSES",
    VLOOKUP: "PROCV", HLOOKUP: "PROCH", XLOOKUP: "PROCX", LOOKUP: "PROC", INDEX: "ÍNDICE", MATCH: "CORRESP", XMATCH: "CORRESPX", CHOOSE: "ESCOLHER", OFFSET: "DESLOC",
    INDIRECT: "INDIRETO", ROW: "LIN", ROWS: "LINS", COLUMN: "COL", COLUMNS: "COLS", ADDRESS: "ENDEREÇO", TRANSPOSE: "TRANSPOR", HYPERLINK: "HIPERLINK", FORMULATEXT: "FÓRMULATEXTO",
    ROUND: "ARRED", ROUNDUP: "ARREDONDAR.PARA.CIMA", ROUNDDOWN: "ARREDONDAR.PARA.BAIXO", INT: "INT", TRUNC: "TRUNCAR", MOD: "MOD", ABS: "ABS", SQRT: "RAIZ", POWER: "POTÊNCIA",
    PRODUCT: "MULT", SUMPRODUCT: "SOMARPRODUTO", SUMSQ: "SOMAQUAD", RAND: "ALEATÓRIO", RANDBETWEEN: "ALEATÓRIOENTRE", RANDARRAY: "MATRIZALEATÓRIA", PI: "PI", EXP: "EXP", LN: "LN",
    LOG: "LOG", LOG10: "LOG10", SIGN: "SINAL", EVEN: "PAR", ODD: "ÍMPAR", CEILING: "TETO", FLOOR: "ARREDMULTB", "CEILING.MATH": "TETO.MAT", "FLOOR.MATH": "ARREDMULTB.MAT",
    MROUND: "MARRED", QUOTIENT: "QUOCIENTE", GCD: "MDC", LCM: "MMC", FACT: "FATORIAL", COMBIN: "COMBIN", ROMAN: "ROMANO",
    SEQUENCE: "SEQUÊNCIA", UNIQUE: "ÚNICO", SORT: "CLASSIFICAR", SORTBY: "CLASSIFICARPOR", FILTER: "FILTRO", VSTACK: "EMPILHARV", HSTACK: "EMPILHARH", CHOOSECOLS: "ESCOLHERCOLS",
    CHOOSEROWS: "ESCOLHERLINS", TAKE: "PEGAR", DROP: "DESCARTAR", TOCOL: "PARACOL", TOROW: "PARALIN", WRAPROWS: "QUEBRARLINS", WRAPCOLS: "QUEBRARCOLS", EXPAND: "EXPANDIR",
    LET: "LET", LAMBDA: "LAMBDA", MAP: "MAP", REDUCE: "REDUCE", SCAN: "SCAN", BYROW: "BYROW", BYCOL: "BYCOL", MAKEARRAY: "MAKEARRAY", GROUPBY: "AGRUPARPOR", PIVOTBY: "PIVOTARPOR",
    MEDIAN: "MED", MODE: "MODO", "MODE.SNGL": "MODO.ÚNICO", LARGE: "MAIOR", SMALL: "MENOR", "RANK.EQ": "ORDEM.EQ", RANK: "ORDEM", STDEV: "DESVPAD", "STDEV.S": "DESVPAD.A",
    "STDEV.P": "DESVPAD.P", VAR: "VAR", "VAR.S": "VAR.A", "VAR.P": "VAR.P", TRIMMEAN: "MÉDIA.INTERNA", PERCENTILE: "PERCENTIL", QUARTILE: "QUARTIL", SUBTOTAL: "SUBTOTAL", AGGREGATE: "AGREGAR",
    LEFT: "ESQUERDA", RIGHT: "DIREITA", MID: "EXT.TEXTO", LEN: "NÚM.CARACT", UPPER: "MAIÚSCULA", LOWER: "MINÚSCULA", PROPER: "PRI.MAIÚSCULA", TRIM: "ARRUMAR", CLEAN: "TIRAR",
    CONCATENATE: "CONCATENAR", CONCAT: "CONCAT", TEXTJOIN: "UNIRTEXTO", TEXT: "TEXTO", VALUE: "VALOR", FIND: "PROCURAR", SEARCH: "LOCALIZAR", SUBSTITUTE: "SUBSTITUIR",
    REPLACE: "MUDAR", REPT: "REPT", EXACT: "EXATO", TEXTBEFORE: "TEXTOANTES", TEXTAFTER: "TEXTODEPOIS", TEXTSPLIT: "DIVIDIRTEXTO", CHAR: "CARACT", CODE: "CÓDIGO",
    NUMBERVALUE: "VALORNUMÉRICO", FIXED: "DEF.NÚM.DEC", DOLLAR: "MOEDA", REGEXTEST: "REGEXTEST", REGEXEXTRACT: "REGEXEXTRACT", REGEXREPLACE: "REGEXREPLACE",
    DATE: "DATA", DAY: "DIA", MONTH: "MÊS", YEAR: "ANO", TODAY: "HOJE", NOW: "AGORA", HOUR: "HORA", MINUTE: "MINUTO", SECOND: "SEGUNDO", TIME: "TEMPO", WEEKDAY: "DIA.DA.SEMANA",
    WEEKNUM: "NÚMSEMANA", ISOWEEKNUM: "NÚMSEMANAISO", EDATE: "DATAM", EOMONTH: "FIMMÊS", DATEDIF: "DATADIF", DAYS: "DIAS", DAYS360: "DIAS360", NETWORKDAYS: "DIATRABALHOTOTAL",
    "NETWORKDAYS.INTL": "DIATRABALHOTOTAL.INTL", WORKDAY: "DIATRABALHO", "WORKDAY.INTL": "DIATRABALHO.INTL", DATEVALUE: "DATA.VALOR", TIMEVALUE: "VALOR.TEMPO", YEARFRAC: "FRAÇÃOANO",
    PMT: "PGTO", PV: "VP", FV: "VF", RATE: "TAXA", NPER: "NPER", NPV: "VPL", IRR: "TIR", IPMT: "IPGTO", PPMT: "PPGTO", MIRR: "MTIR", XNPV: "XVPL", XIRR: "XTIR", SLN: "DPD",
    ISNUMBER: "ÉNÚM", ISTEXT: "ÉTEXTO", ISNONTEXT: "ÉNÃOTEXTO", ISBLANK: "ÉCÉL.VAZIA", ISERROR: "ÉERRO", ISERR: "ÉERROS", ISNA: "É.NÃO.DISP", ISLOGICAL: "ÉLÓGICO", ISFORMULA: "ÉFÓRMULA",
    ISEVEN: "ÉPAR", ISODD: "ÉIMPAR", ISREF: "ÉREF", NA: "NÃO.DISP", TYPE: "TIPO", N: "N", "ERROR.TYPE": "TIPO.ERRO", SHEET: "PLAN", CELL: "CÉL",
    DSUM: "BDSOMA", DCOUNT: "BDCONTAR", DCOUNTA: "BDCONTARA", DAVERAGE: "BDMÉDIA", DMAX: "BDMÁX", DMIN: "BDMÍN", DGET: "BDEXTRAIR", DPRODUCT: "BDMULTIPL",
    SWITCH: "PARÂMETRO", GETPIVOTDATA: "INFODADOSTABELADINÂMICA", FREQUENCY: "FREQUÊNCIA", COUNTUNIQUE: "CONTÚNICO", CONVERT: "CONVERTER"
  };
  var EN = {}; Object.keys(PT).forEach(function (k) { EN[PT[k]] = k; });
  EN["FREQÜÊNCIA"] = "FREQUENCY"; EN["PROCURAR.TEXTO"] = "FIND"; EN["ARRED.PARA.BAIXO"] = "ROUNDDOWN"; EN["ARRED.PARA.CIMA"] = "ROUNDUP";
  P.PT = PT; P.EN = EN;
  // prefixos que o Excel grava nas funções novas (o PALCO os ignora ao conferir)
  function tiraPrefixo(n) { return n.replace(/^_XLFN\.|^_XLWS\.|^_XLPM\./, "").replace(/^_xlfn\.|^_xlws\.|^_xlpm\./, ""); }

  // erros: o valor guardado é o texto em português, como o Excel pt-BR devolve no Office.js
  var ERR_EN = { "#N/A": "#N/D", "#VALUE!": "#VALOR!", "#NAME?": "#NOME?", "#NUM!": "#NÚM!", "#NULL!": "#NULO!", "#SPILL!": "#DESPEJAR!", "#REF!": "#REF!", "#DIV/0!": "#DIV/0!", "#CALC!": "#CALC!", "#GETTING_DATA": "#OBTENDO_DADOS" };
  var ERR_PT = {}; Object.keys(ERR_EN).forEach(function (k) { ERR_PT[ERR_EN[k]] = k; });
  function XErr(e) { this.e = e; }
  XErr.prototype.toString = function () { return this.e; };
  var E = { NA: new XErr("#N/D"), VAL: new XErr("#VALOR!"), NOME: new XErr("#NOME?"), NUM: new XErr("#NÚM!"), DIV: new XErr("#DIV/0!"), REF: new XErr("#REF!"), NULO: new XErr("#NULO!"), SPILL: new XErr("#DESPEJAR!"), CALC: new XErr("#CALC!") };
  function erro(t) { t = String(t); var pt = ERR_EN[t] || t; for (var k in E) if (E[k].e === pt) return E[k]; return new XErr(pt); }
  P.XErr = XErr; P.E = E; P.erro = erro; P.ERR_EN = ERR_EN; P.ERR_PT = ERR_PT;

  // ------------------------------------------------------------------ endereços
  function colNum(s) { var n = 0; s = s.toUpperCase(); for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n; }
  function colLetra(n) { var s = ""; while (n > 0) { var r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; }
  P.colNum = colNum; P.colLetra = colLetra;
  var MAXR = 1048576, MAXC = 16384;
  P.MAXR = MAXR; P.MAXC = MAXC;

  // ------------------------------------------------------------------ leitor de fichas
  // modo "en": separador "," e decimal "."; modo "pt": separador ";" e decimal ",".
  var LETRA = "A-Za-zÀ-ÖØ-öø-ÿ_\\\\";
  var reIdent = new RegExp("^[" + LETRA + "][" + LETRA + "0-9.]*");
  var reCel = /^(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})(?![A-Za-z0-9_.(À-ÿ])/;
  var reCol = /^(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})(?![A-Za-z0-9_(À-ÿ])/;
  var reLin = /^(\$?)(\d{1,7}):(\$?)(\d{1,7})(?![0-9A-Za-z])/;
  function fichas(s, modo) {
    var T = [], i = 0, sep = modo === "pt" ? ";" : ",", dec = modo === "pt" ? "," : ".";
    var reNum = modo === "pt" ? /^(\d+(,\d*)?|,\d+)([eE][+-]?\d+)?/ : /^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/;
    var chaves = 0;
    while (i < s.length) {
      var c = s.charAt(i), r = s.slice(i), m;
      if (c === " " || c === "\n" || c === "\r" || c === "\t") { var j = i; while (j < s.length && /\s/.test(s.charAt(j))) j++; T.push({ t: "esp", v: s.slice(i, j) }); i = j; continue; }
      if (c === '"') { var k = i + 1, txt = ""; for (;;) { if (k >= s.length) throw new Error("aspas"); if (s.charAt(k) === '"') { if (s.charAt(k + 1) === '"') { txt += '"'; k += 2; continue; } break; } txt += s.charAt(k); k++; } T.push({ t: "str", v: txt }); i = k + 1; continue; }
      if (c === "#") {
        m = /^#(N\/A|N\/D|VALUE!|VALOR!|NAME\?|NOME\?|NUM!|NÚM!|NULL!|NULO!|SPILL!|DESPEJAR!|REF!|DIV\/0!|CALC!)/i.exec(r);
        if (m) { T.push({ t: "err", v: erro(m[0].toUpperCase()).e }); i += m[0].length; continue; }
        T.push({ t: "spill" }); i++; continue;
      }
      if (c === "{") { chaves++; T.push({ t: "{" }); i++; continue; }
      if (c === "}") { chaves--; T.push({ t: "}" }); i++; continue; }
      if (chaves > 0 && (c === ";" || c === "\\" || (modo === "en" && c === ","))) {
        // dentro de {}: en usa "," entre colunas e ";" entre linhas; pt usa "\" (ou ".") entre colunas e ";" entre linhas
        T.push({ t: c === ";" ? "lsep" : "csep" }); i++; continue;
      }
      if (c === sep) { T.push({ t: "sep" }); i++; continue; }
      if (c === "(") { T.push({ t: "(" }); i++; continue; }
      if (c === ")") { T.push({ t: ")" }); i++; continue; }
      if (c === "[" ) { // referência estruturada (Tabela[Coluna], [@Coluna]) depois de um nome ou sozinha
        var prof = 0, k2 = i; do { if (s.charAt(k2) === "[") prof++; else if (s.charAt(k2) === "]") prof--; k2++; } while (k2 < s.length && prof > 0);
        var ult = T[T.length - 1];
        if (ult && ult.t === "nome") { ult.t = "sref"; ult.spec = s.slice(i, k2); } else T.push({ t: "sref", v: "", spec: s.slice(i, k2) });
        i = k2; continue;
      }
      if ("+-*/^&%".indexOf(c) >= 0) { T.push({ t: "op", v: c }); i++; continue; }
      if (c === "<" || c === ">" || c === "=") { var dois = s.substr(i, 2); if (dois === "<=" || dois === ">=" || dois === "<>") { T.push({ t: "op", v: dois }); i += 2; } else { T.push({ t: "op", v: c }); i++; } continue; }
      if (c === ":") { T.push({ t: "op", v: ":" }); i++; continue; }
      if (c === "!") { T.push({ t: "op", v: "!" }); i++; continue; }
      if (c === "@") { T.push({ t: "op", v: "@" }); i++; continue; }
      // aba com aspas: 'Minha Aba'!A1
      if (c === "'") { var k3 = i + 1, nome = ""; for (;;) { if (k3 >= s.length) throw new Error("aspas simples"); if (s.charAt(k3) === "'") { if (s.charAt(k3 + 1) === "'") { nome += "'"; k3 += 2; continue; } break; } nome += s.charAt(k3); k3++; }
        if (s.charAt(k3 + 1) !== "!") throw new Error("aba"); T.push({ t: "aba", v: nome }); i = k3 + 2; continue; }
      if ((m = /^([A-Za-zÀ-ÖØ-öø-ÿ_][A-Za-zÀ-ÖØ-öø-ÿ_0-9.]*):([A-Za-zÀ-ÖØ-öø-ÿ_][A-Za-zÀ-ÖØ-öø-ÿ_0-9.]*)!/.exec(r))) { T.push({ t: "aba", v: m[1] + ":" + m[2] }); i += m[0].length; continue; }
      if ((m = reLin.exec(r)) && !numeroAntes(T)) { T.push({ t: "ref", k: "lin", a1: +m[2], a2: +m[4], f1: !!m[1], f2: !!m[3] }); i += m[0].length; continue; }
      if ((m = reCol.exec(r))) { T.push({ t: "ref", k: "col", a1: colNum(m[2]), a2: colNum(m[4]), f1: !!m[1], f2: !!m[3] }); i += m[0].length; continue; }
      if ((m = reCel.exec(r)) && colNum(m[2]) <= MAXC && +m[4] >= 1 && +m[4] <= MAXR) { T.push({ t: "ref", k: "cel", c: colNum(m[2]), r: +m[4], fc: !!m[1], fr: !!m[3] }); i += m[0].length; continue; }
      if ((m = reNum.exec(r))) { T.push({ t: "num", v: parseFloat(m[0].replace(dec, ".")), txt: m[0] }); i += m[0].length; continue; }
      if ((m = reIdent.exec(r))) {
        var id = m[0];
        if (s.charAt(i + id.length) === "!") { T.push({ t: "aba", v: id }); i += id.length + 1; continue; }
        if (s.charAt(i + id.length) === "(") { T.push({ t: "fn", v: id }); i += id.length; continue; }
        T.push({ t: "nome", v: id }); i += id.length; continue;
      }
      if (modo === "pt" && c === "." && chaves > 0) { T.push({ t: "csep" }); i++; continue; }
      throw new Error("caractere " + c);
    }
    return T;
  }
  function numeroAntes(T) { return false; }

  // ------------------------------------------------------------------ tradução (troca nomes, separadores e decimais)
  function nomeFn(id, para) {
    var u = id.toUpperCase(), pre = "";
    // nome que o Excel não conhece guarda _xludf. na frente (aparece #NOME?) e volta como foi digitado
    if (/^_XLUDF\./.test(u)) return para === "en" ? "_xludf." + id.slice(7) : id.slice(7);
    var mp = /^(_XLFN\.|_XLWS\.|_XLPM\.)/.exec(u); if (mp) { pre = ""; u = u.slice(mp[0].length); }
    if (para === "en") return EN[u] || u;
    return PT[u] || u;
  }
  function numTxt(v, modo) { var t = String(v); if (/e/i.test(t)) t = t.toUpperCase(); return modo === "pt" ? t.replace(".", ",") : t; }
  function erroTxt(e, modo) { return modo === "pt" ? e : (ERR_PT[e] || e); }
  function escreve(T, modo) {
    var sep = modo === "pt" ? ";" : ",", out = "", chaves = 0;
    T.forEach(function (k) {
      switch (k.t) {
        case "esp": out += k.v; break;
        case "str": out += '"' + k.v.replace(/"/g, '""') + '"'; break;
        case "err": out += erroTxt(k.v, modo); break;
        case "spill": out += "#"; break;
        case "{": chaves++; out += "{"; break;
        case "}": chaves--; out += "}"; break;
        case "lsep": out += ";"; break;
        case "csep": out += modo === "pt" ? "\\" : ","; break;
        case "sep": out += sep; break;
        case "(": case ")": out += k.t; break;
        case "op": out += k.v; break;
        case "aba": out += (/^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*(:[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*)?$/.test(k.v) && !/^[A-Za-z]{1,3}\d+$/.test(k.v) ? k.v : "'" + k.v.replace(/'/g, "''") + "'") + "!"; break;
        case "ref":
          if (k.k === "cel") out += (k.fc ? "$" : "") + colLetra(k.c) + (k.fr ? "$" : "") + k.r;
          else if (k.k === "col") out += (k.f1 ? "$" : "") + colLetra(k.a1) + ":" + (k.f2 ? "$" : "") + colLetra(k.a2);
          else out += (k.f1 ? "$" : "") + k.a1 + ":" + (k.f2 ? "$" : "") + k.a2;
          break;
        case "num": out += numTxt(k.v, modo); break;
        case "fn": out += nomeFn(k.v, modo); break;
        case "nome": out += (/^(TRUE|FALSE|VERDADEIRO|FALSO)$/i.test(k.v) ? nomeFn(k.v, modo) : k.v); break;
        case "sref": out += k.v + k.spec; break;
      }
    });
    return out;
  }
  // "=soma(a1;b1)" (como o aluno digita) → "=SUM(A1,B1)"
  // em português, IF ou SUM não existem: o Excel em pt-BR guarda _xludf.IF e mostra #NOME?
  function ptParaEn(f) { if (String(f).charAt(0) !== "=") return f; var T = fichas(String(f).slice(1), "pt");
    T.forEach(function (k) { if (k.t !== "fn") return; var u = k.v.toUpperCase(); if (!EN[u] && PT[u] && PT[u] !== u) k.v = "_xludf." + k.v; });
    return "=" + escreve(T, "en"); }
  function enParaPt(f) { if (String(f).charAt(0) !== "=") return f; try { return "=" + escreve(fichas(String(f).slice(1), "en"), "pt"); } catch (e) { return f; } }
  P.fichas = fichas; P.escreve = escreve; P.ptParaEn = ptParaEn; P.enParaPt = enParaPt;
  // padroniza a fórmula en (maiúsculas nos nomes e endereços), mantendo textos
  function normalizaEn(f) { if (String(f).charAt(0) !== "=") return f; return "=" + escreve(fichas(String(f).slice(1), "en"), "en"); }
  P.normalizaEn = normalizaEn;

  // ------------------------------------------------------------------ árvore
  // precedência do Excel: : (espaço) , → negativo → % → ^ → * / → + - → & → comparação
  function parse(f) {
    var T = fichas(String(f).replace(/^=/, ""), "en").filter(function (k) { return k.t !== "esp"; }), p = 0;
    function olha() { return T[p]; }
    function pega(t, v) { var k = T[p]; if (!k || k.t !== t || (v !== undefined && k.v !== v)) throw new Error("esperava " + (v || t)); p++; return k; }
    function ehOp(v) { var k = T[p]; return k && k.t === "op" && k.v === v; }
    function comparacao() { var a = concat(); while (olha() && olha().t === "op" && /^(=|<>|<|>|<=|>=)$/.test(olha().v)) { var o = T[p++].v; a = { t: "op", o: o, a: a, b: concat() }; } return a; }
    function concat() { var a = soma(); while (ehOp("&")) { p++; a = { t: "op", o: "&", a: a, b: soma() }; } return a; }
    function soma() { var a = mult(); while (ehOp("+") || ehOp("-")) { var o = T[p++].v; a = { t: "op", o: o, a: a, b: mult() }; } return a; }
    function mult() { var a = pot(); while (ehOp("*") || ehOp("/")) { var o = T[p++].v; a = { t: "op", o: o, a: a, b: pot() }; } return a; }
    function pot() { var a = pct(); while (ehOp("^")) { p++; a = { t: "op", o: "^", a: a, b: pct() }; } return a; }
    function pct() { var a = unario(); while (ehOp("%")) { p++; a = { t: "pct", a: a }; } return a; }
    function unario() {
      if (ehOp("-")) { p++; return { t: "neg", a: unario() }; }
      if (ehOp("+")) { p++; return unario(); }
      if (ehOp("@")) { p++; return { t: "impl", a: unario() }; }
      return intervalo();
    }
    function intervalo() {
      var a = posfixo();
      while (ehOp(":")) { p++; a = { t: "range", a: a, b: posfixo() }; }
      return a;
    }
    function posfixo() {
      var a = atomo();
      for (;;) {
        var k = olha();
        if (k && k.t === "spill") { p++; a = { t: "spill", a: a }; continue; }
        if (k && k.t === "(" && (a.t === "fn" || a.t === "call" || a.t === "nome")) { p++; a = { t: "call", f: a, args: args() }; continue; }
        break;
      }
      return a;
    }
    function args() { var L = []; if (olha() && olha().t === ")") { p++; return L; }
      for (;;) { var k = olha(); if (k && (k.t === "sep" || k.t === ")")) L.push({ t: "vazio" }); else L.push(comparacao()); k = T[p++]; if (!k) throw new Error("faltou )"); if (k.t === ")") return L; if (k.t !== "sep") throw new Error("esperava ;"); } }
    function atomo() {
      var k = T[p++]; if (!k) throw new Error("fórmula incompleta");
      if (k.t === "num") return { t: "num", v: k.v };
      if (k.t === "str") return { t: "str", v: k.v };
      if (k.t === "err") return { t: "err", v: k.v };
      if (k.t === "(") { var x = comparacao(); pega(")"); return { t: "par", a: x }; }
      if (k.t === "{") return matriz();
      if (k.t === "aba") { var r = T[p++]; if (!r) throw new Error("aba"); if (r.t === "ref") return refNo(r, k.v); if (r.t === "nome") { var m = /^([A-Za-z]{1,3})(\d+)$/.exec(r.v); if (m) return refNo({ t: "ref", k: "cel", c: colNum(m[1]), r: +m[2] }, k.v); return { t: "nome", n: r.v, aba: k.v }; } throw new Error("aba"); }
      if (k.t === "ref") return refNo(k, null);
      if (k.t === "fn") { var nm = tiraPrefixo(k.v.toUpperCase()); pega("("); return { t: "fn", n: nm, args: args() }; }
      if (k.t === "nome") { var u = k.v.toUpperCase(); if (u === "TRUE") return { t: "bool", v: true }; if (u === "FALSE") return { t: "bool", v: false }; return { t: "nome", n: tiraPrefixo(k.v) }; }
      if (k.t === "sref") return { t: "sref", tab: k.v, spec: k.spec };
      throw new Error("inesperado");
    }
    function matriz() {
      var linhas = [[]];
      for (;;) {
        var neg = false; if (ehOp("-")) { p++; neg = true; }
        var k = T[p++]; if (!k) throw new Error("}");
        var v = k.t === "num" ? (neg ? -k.v : k.v) : k.t === "str" ? k.v : k.t === "err" ? erro(k.v) : k.t === "nome" && /^(TRUE|FALSE)$/i.test(k.v) ? /^TRUE$/i.test(k.v) : (function () { throw new Error("matriz"); })();
        linhas[linhas.length - 1].push(v);
        var s2 = T[p++]; if (!s2) throw new Error("}");
        if (s2.t === "}") break; if (s2.t === "lsep") linhas.push([]); else if (s2.t !== "csep" && s2.t !== "sep") throw new Error("matriz");
      }
      return { t: "arr", v: linhas };
    }
    function refNo(k, aba) {
      if (k.k === "cel") return { t: "ref", aba: aba, r1: k.r - 1, c1: k.c - 1, r2: k.r - 1, c2: k.c - 1, fr: k.fr, fc: k.fc };
      if (k.k === "col") return { t: "ref", aba: aba, r1: 0, c1: Math.min(k.a1, k.a2) - 1, r2: MAXR - 1, c2: Math.max(k.a1, k.a2) - 1, inteira: "col" };
      return { t: "ref", aba: aba, r1: Math.min(k.a1, k.a2) - 1, c1: 0, r2: Math.max(k.a1, k.a2) - 1, c2: MAXC - 1, inteira: "lin" };
    }
    var raiz = comparacao();
    if (p < T.length) throw new Error("sobrou " + (T[p].v || T[p].t));
    return raiz;
  }
  P.parse = parse;

  // ------------------------------------------------------------------ F4: alterna $ na referência em que o cursor está (texto pt)
  P.f4 = function (txt, pos) {
    // acha a referência que termina em pos (ou contém pos)
    var re = /(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})/g, m, alvo = null;
    while ((m = re.exec(txt))) { var ini = m.index, fim = ini + m[0].length; if (pos >= ini && pos <= fim) { var ant = txt.charAt(ini - 1); if (!/[A-Za-zÀ-ÿ0-9_."]/.test(ant)) alvo = m; } }
    if (!alvo) return null;
    var st = (alvo[1] ? 2 : 0) + (alvo[3] ? 1 : 0), prox = { 0: 3, 3: 1, 1: 2, 2: 0 }[st];
    var novo = (prox & 2 ? "$" : "") + alvo[2].toUpperCase() + (prox & 1 ? "$" : "") + alvo[4];
    var a = alvo.index, b = a + alvo[0].length;
    return { txt: txt.slice(0, a) + novo + txt.slice(b), pos: a + novo.length };
  };

  // ------------------------------------------------------------------ desloca referências ao copiar (fórmula en)
  P.copiaFormula = function (f, dl, dc) {
    if (String(f).charAt(0) !== "=" || (!dl && !dc)) return f;
    var T = fichas(String(f).slice(1), "en"), ruim = false;
    T.forEach(function (k) {
      if (k.t !== "ref") return;
      if (k.k === "cel") { if (!k.fr) k.r += dl; if (!k.fc) k.c += dc; if (k.r < 1 || k.c < 1) ruim = true; }
      else if (k.k === "col") { if (!k.f1) k.a1 += dc; if (!k.f2) k.a2 += dc; if (k.a1 < 1 || k.a2 < 1) ruim = true; }
      else { if (!k.f1) k.a1 += dl; if (!k.f2) k.a2 += dl; if (k.a1 < 1 || k.a2 < 1) ruim = true; }
    });
    if (ruim) return "=#REF!";
    return "=" + escreve(T, "en");
  };
  // R1C1 (para quem lê formulasR1C1)
  P.paraR1C1 = function (f, r0, c0) {
    if (String(f).charAt(0) !== "=") return f;
    var T = fichas(String(f).slice(1), "en"), out = "";
    function parte(L, v, fixo, base) { return L + (fixo ? v : (v - base ? "[" + (v - base) + "]" : "")); }
    T.forEach(function (k) {
      if (k.t === "ref" && k.k === "cel") { out += parte("R", k.r, k.fr, r0 + 1) + parte("C", k.c, k.fc, c0 + 1); return; }
      if (k.t === "ref" && k.k === "col") { out += parte("C", k.a1, k.f1, c0 + 1) + ":" + parte("C", k.a2, k.f2, c0 + 1); return; }
      if (k.t === "ref") { out += parte("R", k.a1, k.f1, r0 + 1) + ":" + parte("R", k.a2, k.f2, r0 + 1); return; }
      out += escreve([k], "en");
    });
    return "=" + out;
  };
  P.deR1C1 = function (f, r0, c0) {
    if (String(f).charAt(0) !== "=") return f;
    return "=" + String(f).slice(1).replace(/R(\[-?\d+\]|\d+)?C(\[-?\d+\]|\d+)?/g, function (m, a, b) {
      function v(x, base) { if (!x) return { n: base + 1, fix: false }; if (x.charAt(0) === "[") return { n: base + 1 + parseInt(x.slice(1), 10), fix: false }; return { n: +x, fix: true }; }
      var R = v(a, r0), C = v(b, c0); return (C.fix ? "$" : "") + colLetra(C.n) + (R.fix ? "$" : "") + R.n;
    });
  };
})(typeof window !== "undefined" ? window : globalThis);
