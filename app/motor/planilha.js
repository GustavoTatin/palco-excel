// PALCO no celular · a pasta de trabalho simulada: abas, células, recálculo com despejo, nomes, tabelas,
// inserir/excluir linhas e colunas, classificar, copiar/colar, desfazer e formatação condicional.
(function (G) {
  "use strict";
  var P = G.PlanilhaPalco = G.PlanilhaPalco || {};
  var E = P.E, Ref = P.Ref;
  function k(r, c) { return r * 20000 + c; }
  P.chave = k;

  // ------------------------------------------------------------------ pasta
  function Pasta() {
    this.abas = []; this.nomes = {}; this.tabelas = []; this.gen = 1; this.ouvintes = []; this.desfazer = []; this.refazer = []; this.contaAba = 1;
    this.novaAba("Planilha1");
  }
  P.Pasta = Pasta;
  Pasta.prototype.aba = function (nome) { if (nome instanceof Aba) return nome; var n = String(nome).toLowerCase(); for (var i = 0; i < this.abas.length; i++) if (this.abas[i].nome.toLowerCase() === n) return this.abas[i]; return null; };
  Pasta.prototype.novaAba = function (nome, pos) {
    if (!nome) { do { nome = "Planilha" + this.contaAba++; } while (this.aba(nome)); }
    if (this.aba(nome)) throw new Error("Já existe uma aba chamada " + nome);
    var a = new Aba(this, nome);
    if (pos === undefined || pos === null || pos >= this.abas.length) this.abas.push(a); else this.abas.splice(Math.max(0, pos), 0, a);
    if (!this.ativa) this.ativa = a;
    this.muda("abas");
    return a;
  };
  Pasta.prototype.removeAba = function (a) {
    var i = this.abas.indexOf(a); if (i < 0) return;
    this.abas.splice(i, 1);
    var self = this; this.tabelas = this.tabelas.filter(function (t) { return t.aba !== a; });
    Object.keys(this.nomes).forEach(function (n) { if (self.nomes[n].aba === a) delete self.nomes[n]; });
    if (!this.abas.length) this.novaAba();
    if (this.ativa === a) this.ativa = this.abas[Math.min(i, this.abas.length - 1)];
    this.marcaSujo(); this.muda("abas");
  };
  Pasta.prototype.ativar = function (a) { if (a && a !== this.ativa) { this.ativa = a; this.muda("ativa"); } };
  // nomes definidos (escopo de aba primeiro)
  Pasta.prototype.nomeDef = function (n, aba) {
    var K = String(n).toUpperCase(), x = this.nomes[(aba ? aba.nome.toUpperCase() + "!" : "") + K];
    return x || this.nomes[K] || null;
  };
  Pasta.prototype.defineNome = function (nome, f, aba) {
    var K = (aba ? aba.nome.toUpperCase() + "!" : "") + String(nome).toUpperCase();
    this.nomes[K] = { nome: nome, f: f, aba: aba || null }; this.marcaSujo(); this.muda("nomes");
    return this.nomes[K];
  };
  Pasta.prototype.tabela = function (nome) { var n = String(nome).toLowerCase(); for (var i = 0; i < this.tabelas.length; i++) if (this.tabelas[i].nome.toLowerCase() === n) return this.tabelas[i]; return null; };
  Pasta.prototype.tabelaEm = function (aba, r, c) { for (var i = 0; i < this.tabelas.length; i++) { var t = this.tabelas[i]; if (t.aba === aba && r >= t.r1 && r <= t.r2 && c >= t.c1 && c <= t.c2) return t; } return null; };
  Pasta.prototype.novaTabela = function (aba, r1, c1, r2, c2, cab, nome) {
    if (!nome) { var i = 1; while (this.tabela("Tabela" + i)) i++; nome = "Tabela" + i; }
    var t = new Tabela(this, aba, r1, c1, r2, c2, cab !== false, nome);
    this.tabelas.push(t); this.marcaSujo(); this.muda("tabelas"); return t;
  };
  // avisa quem desenha (a tela junta vários avisos num quadro só)
  Pasta.prototype.muda = function (o) { this.ouvintes.forEach(function (f) { try { f(o); } catch (e) {} }); };
  Pasta.prototype.marcaSujo = function () { this.sujo = true; };
  // ------------------------------------------------------------------ recálculo
  Pasta.prototype.recalcula = function () {
    this.calculando = true; // uma fórmula que olha para um despejo não recomeça a conta do zero
    try { for (var volta = 0; volta < 4; volta++) {
      this.gen++;
      var antes = this.abas.map(function (a) { return assinatura(a); });
      this.abas.forEach(function (a) { a.antigoDesp = a.desp; a.desp = new Map(); a.despAnc = new Map(); });
      var self = this;
      this.abas.forEach(function (a) { a.m.forEach(function (cel, key) { if (cel.f) a.valor(Math.floor(key / 20000), key % 20000); }); });
      var depois = this.abas.map(function (a) { return assinatura(a); });
      if (antes.join("|") === depois.join("|")) break;
    }
    } finally { this.calculando = false; }
    this.sujo = false;
  };
  function assinatura(a) { var o = []; (a.despAnc || new Map()).forEach(function (v, key) { o.push(key + ":" + v[0] + "x" + v[1]); }); return o.sort().join(","); }
  Pasta.prototype.garante = function () { if (this.sujo && !this.calculando) this.recalcula(); };

  // ------------------------------------------------------------------ desfazer (foto das abas mexidas)
  Pasta.prototype.foto = function (abas) {
    var self = this;
    return { abas: (abas || this.abas).map(function (a) { return { a: a, m: copiaMapa(a.m), extra: JSON.stringify({ larg: a.larg, alt: a.alt, lo: a.linOculta, co: a.colOculta, me: a.mesclas, cg: a.congela, cf: a.cfs.map(semRef), vd: a.valids }) }; }),
      nomes: JSON.stringify(Object.keys(this.nomes).map(function (n) { var x = self.nomes[n]; return [n, x.nome, x.f, x.aba ? x.aba.nome : null]; })),
      tabs: this.tabelas.map(function (t) { return { t: t, r1: t.r1, c1: t.c1, r2: t.r2, c2: t.c2, tot: t.totais, cols: t.colunas.slice() }; }) };
  };
  function semRef(x) { return x; }
  function copiaMapa(m) { var n = new Map(); m.forEach(function (v, key) { n.set(key, Object.assign({}, v, { fmt: v.fmt ? JSON.parse(JSON.stringify(v.fmt)) : undefined, ast: undefined, res: undefined, gen: 0 })); }); return n; }
  Pasta.prototype.volta = function (f) {
    var self = this;
    f.abas.forEach(function (x) { if (self.abas.indexOf(x.a) < 0) return; x.a.m = copiaMapa(x.m); var e = JSON.parse(x.extra); x.a.larg = e.larg; x.a.alt = e.alt; x.a.linOculta = e.lo; x.a.colOculta = e.co; x.a.mesclas = e.me; x.a.congela = e.cg; x.a.cfs = e.cf; x.a.valids = e.vd; });
    this.nomes = {}; JSON.parse(f.nomes).forEach(function (n) { self.nomes[n[0]] = { nome: n[1], f: n[2], aba: n[3] ? self.aba(n[3]) : null }; });
    f.tabs.forEach(function (x) { Object.assign(x.t, { r1: x.r1, c1: x.c1, r2: x.r2, c2: x.c2, totais: x.tot, colunas: x.cols }); });
    this.marcaSujo(); this.muda("tudo");
  };
  // registra um passo do aluno (antes de mexer)
  Pasta.prototype.passo = function (abas) { this.desfazer.push(this.foto(abas)); if (this.desfazer.length > 60) this.desfazer.shift(); this.refazer = []; };
  Pasta.prototype.ctrlZ = function () { var f = this.desfazer.pop(); if (!f) return false; this.refazer.push(this.foto(f.abas.map(function (x) { return x.a; }))); this.volta(f); return true; };
  Pasta.prototype.ctrlY = function () { var f = this.refazer.pop(); if (!f) return false; this.desfazer.push(this.foto(f.abas.map(function (x) { return x.a; }))); this.volta(f); return true; };

  // ------------------------------------------------------------------ aba
  function Aba(pasta, nome) {
    this.pasta = pasta; this.nome = nome; this.m = new Map();
    this.larg = {}; this.alt = {}; this.linOculta = {}; this.colOculta = {}; this.mesclas = []; this.cfs = []; this.valids = [];
    this.congela = { l: 0, c: 0 }; this.grade = true; this.corGuia = null; this.visivel = true; this.protegida = false; this.protecao = null;
    this.filtro = null; this.sel = { r1: 0, c1: 0, r2: 0, c2: 0, ar: 0, ac: 0 }; this.desp = new Map(); this.despAnc = new Map(); this.antigoDesp = new Map();
    this.graficos = []; this.formas = []; this.larguraPadrao = 64; this.alturaPadrao = 20; this.id = "aba" + Math.random().toString(36).slice(2, 9);
  }
  P.Aba = Aba;
  Aba.prototype.cel = function (r, c) { return this.m.get(k(r, c)); };
  Aba.prototype.garante = function (r, c) { var x = this.m.get(k(r, c)); if (!x) { x = { v: null }; this.m.set(k(r, c), x); } return x; };
  Aba.prototype.vazia = function (r, c) { var x = this.cel(r, c); if (x && (x.f || (x.v !== null && x.v !== undefined && x.v !== ""))) return false; this.pasta.garante(); return !this.desp.get(k(r, c)); };
  Aba.prototype.temConteudo = function (r, c) { var x = this.cel(r, c); return !!(x && (x.f || (x.v !== null && x.v !== undefined && x.v !== ""))); };
  // valor calculado
  Aba.prototype.valor = function (r, c) {
    var x = this.m.get(k(r, c));
    if (x && x.f) { var res = this.calcula(x, r, c); return Array.isArray(res) ? res[0][0] : res; }
    if (x && x.v !== null && x.v !== undefined) return x.v;
    var d = this.desp.get(k(r, c)); if (d && d.gen === this.pasta.gen) return d.v;
    var dica = this.antigoDesp && this.antigoDesp.get(k(r, c));
    if (dica) { var anc = this.m.get(k(dica.ar, dica.ac)); if (anc && anc.f && anc.gen !== this.pasta.gen) { this.calcula(anc, dica.ar, dica.ac); d = this.desp.get(k(r, c)); if (d && d.gen === this.pasta.gen) return d.v; } }
    return null;
  };
  // fórmula que despeja em (r,c)?
  Aba.prototype.despejo = function (r, c) { this.pasta.garante(); var x = this.cel(r, c); if (!x || !x.f) return null; this.calcula(x, r, c); return this.despAnc.get(k(r, c)) || [1, 1]; };
  Aba.prototype.ancoraDe = function (r, c) { this.pasta.garante(); var d = this.desp.get(k(r, c)); return d ? [d.ar, d.ac] : null; };
  Aba.prototype.calcula = function (x, r, c) {
    var pasta = this.pasta;
    if (x.gen === pasta.gen) return x.res;
    var pilha = pasta.pilha || (pasta.pilha = []);
    if (x.calc) { for (var i = pilha.indexOf(x); i >= 0 && i < pilha.length; i++) pilha[i].circ = pasta.gen; return 0; } // referência circular: o Excel avisa e mostra 0
    x.calc = true; pilha.push(x);
    var res;
    try {
      if (!x.ast) { try { x.ast = P.parse(x.f); } catch (e) { x.ast = { t: "err", v: "#NOME?" }; } }
      res = P.avalia(x.ast, { pasta: pasta, aba: this, r: r, c: c, vars: null });
      if (res instanceof Ref) { if (res.r1 === res.r2 && res.c1 === res.c2) { res = res.aba.valor(res.r1, res.c1); if (res === null) res = 0; } else res = P.mat(res); }
      if (res instanceof P.Lam) res = E.CALC;
      if (res === null || res === undefined) res = 0;
      if (Array.isArray(res)) {
        res = res.map(function (l) { return l.map(function (v) { return v === null || v === undefined ? 0 : v instanceof P.Lam ? E.CALC : v; }); });
        if (res.length === 1 && res[0].length === 1) res = res[0][0];
        else res = this.despeja(r, c, res);
      }
      if (typeof res === "number" && !isFinite(res)) res = E.NUM;
    } catch (e) { res = E.VAL; if (typeof console !== "undefined") console.warn("PALCO cálculo", this.nome, r, c, x.f, e); }
    pilha.pop(); if (x.circ === pasta.gen) res = 0;
    x.calc = false; x.gen = pasta.gen; x.res = res;
    return res;
  };
  Aba.prototype.despeja = function (r, c, M) {
    var L = M.length, C = M[0].length, g = this.pasta.gen;
    if (r + L > P.MAXR || c + C > P.MAXC) return E.SPILL;
    for (var i = 0; i < L; i++) for (var j = 0; j < C; j++) {
      if (!i && !j) continue;
      if (this.temConteudo(r + i, c + j)) return E.SPILL;
      var d = this.desp.get(k(r + i, c + j)); if (d && d.gen === g && (d.ar !== r || d.ac !== c)) return E.SPILL;
    }
    for (i = 0; i < L; i++) for (j = 0; j < C; j++) { if (!i && !j) continue; this.desp.set(k(r + i, c + j), { ar: r, ac: c, v: M[i][j], gen: g }); }
    this.despAnc.set(k(r, c), [L, C]);
    return M;
  };
  // área usada (conteúdo e despejos; com formatos se fmt=true)
  Aba.prototype.usado = function (fmt) {
    var r2 = -1, c2 = -1, r1 = Infinity, c1 = Infinity;
    this.m.forEach(function (x, key) { if (!fmt && !(x.f || (x.v !== null && x.v !== undefined && x.v !== ""))) return; var r = Math.floor(key / 20000), c = key % 20000; if (r > r2) r2 = r; if (c > c2) c2 = c; if (r < r1) r1 = r; if (c < c1) c1 = c; });
    this.desp.forEach(function (d, key) { var r = Math.floor(key / 20000), c = key % 20000; if (r > r2) r2 = r; if (c > c2) c2 = c; if (r < r1) r1 = r; if (c < c1) c1 = c; });
    if (r2 < 0) return { r1: 0, c1: 0, r2: 0, c2: 0, vazio: true };
    return { r1: r1, c1: c1, r2: r2, c2: c2 };
  };
  // ---------------- escrever
  Aba.prototype.escreveValor = function (r, c, v) {
    // como o Office.js: texto com "=" vira fórmula; texto numérico vira número
    if (typeof v === "string") {
      if (v.charAt(0) === "=" && v.length > 1) return this.escreveFormula(r, c, v);
      if (/^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(v.trim())) v = parseFloat(v);
      else if (/^(TRUE|FALSE)$/i.test(v)) v = /^TRUE$/i.test(v);
      else if (/^#(N\/A|N\/D|VALUE!|VALOR!|REF!|DIV\/0!|NAME\?|NOME\?|NUM!|NÚM!)$/i.test(v)) v = P.erro(v.toUpperCase());
    }
    if (v === "" || v === undefined) v = null;
    var x = this.garante(r, c); x.v = v; x.f = null; x.ast = null; x.gen = 0;
    this.pasta.marcaSujo();
  };
  Aba.prototype.escreveFormula = function (r, c, f) {
    if (typeof f !== "string" || f.charAt(0) !== "=" || f.length < 2) return this.escreveValor(r, c, f);
    var x = this.garante(r, c);
    try { x.f = P.normalizaEn(f); } catch (e) { x.f = f; }
    x.v = null; x.ast = null; x.gen = 0;
    this.pasta.marcaSujo();
  };
  // o que o aluno digita (pt-BR)
  Aba.prototype.digita = function (r, c, t) {
    var x = this.garante(r, c);
    if (typeof t === "string" && t.charAt(0) === "=" && t.length > 1) {
      var en; try { en = P.ptParaEn(t); P.parse(en); } catch (e) { return { erro: "Há um problema com esta fórmula. Confira os parênteses, as aspas e o ; entre os argumentos." }; }
      x.f = P.normalizaEn(en); x.v = null; x.ast = null; x.gen = 0;
      if ((!x.nf || x.nf === "General") && /^(TODAY|DATE|EDATE|EOMONTH|WORKDAY|WORKDAY\.INTL|DATEVALUE)\(/i.test(x.f.slice(1))) x.nf = "dd/mm/yyyy";
      if ((!x.nf || x.nf === "General") && /^NOW\(/i.test(x.f.slice(1))) x.nf = "dd/mm/yyyy hh:mm";
      if ((!x.nf || x.nf === "General") && /^(TIME)\(/i.test(x.f.slice(1))) x.nf = "hh:mm";
      this.pasta.marcaSujo(); return {};
    }
    var d = P.leDigitado(t);
    if (d.texto) { x.v = d.v; x.f = null; x.ast = null; x.gen = 0; this.pasta.marcaSujo(); return {}; }
    x.v = d.v === undefined ? null : d.v; x.f = null; x.ast = null; x.gen = 0;
    if (d.nf && (!x.nf || x.nf === "General" || /%/.test(d.nf) !== /%/.test(x.nf || ""))) { if (!x.nf || x.nf === "General" || /%/.test(d.nf)) x.nf = d.nf; }
    this.pasta.marcaSujo();
    return {};
  };
  Aba.prototype.formato = function (r, c) { var x = this.cel(r, c); return (x && x.nf) || "General"; };
  Aba.prototype.texto = function (r, c) {
    var v = this.valor(r, c), x = this.cel(r, c), nf = x && x.nf;
    if (!nf) { var d = this.desp.get(k(r, c)); if (d) { var a = this.cel(d.ar, d.ac); nf = a && a.nf; } }
    return P.formata(v, nf || "General");
  };
  // texto da barra de fórmulas (pt-BR)
  Aba.prototype.textoEdicao = function (r, c) {
    var x = this.cel(r, c); if (!x) return "";
    if (x.f) return P.enParaPt(x.f);
    var v = x.v; if (v === null || v === undefined) return "";
    if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
    if (v && v.e) return v.e;
    if (typeof v === "number") {
      var nf = x.nf || "General";
      if (/%/.test(nf)) return P.geral(v * 100) + "%";
      if (/[dmy]/i.test(nf.replace(/"[^"]*"/g, "")) && !/^\[?h/i.test(nf)) { var D = P.dataDeSerial(v), p2 = function (n) { return n < 10 ? "0" + n : n; }, s = p2(D.d) + "/" + p2(D.m) + "/" + D.a, fr = v - Math.floor(v); if (fr > 1e-9) { var t = Math.round(fr * 86400); s += " " + p2(Math.floor(t / 3600)) + ":" + p2(Math.floor(t % 3600 / 60)) + ":" + p2(t % 60); } return s; }
      if (/h/i.test(nf.replace(/"[^"]*"/g, "")) && v < 1) { var t2 = Math.round(v * 86400); var q = function (n) { return n < 10 ? "0" + n : n; }; return q(Math.floor(t2 / 3600)) + ":" + q(Math.floor(t2 % 3600 / 60)) + ":" + q(t2 % 60); }
      return P.geral(v);
    }
    return String(v);
  };
  Aba.prototype.limpa = function (r1, c1, r2, c2, oque) {
    oque = oque || "tudo";
    var self = this, del = [];
    this.m.forEach(function (x, key) { var r = Math.floor(key / 20000), c = key % 20000; if (r < r1 || r > r2 || c < c1 || c > c2) return;
      if (oque === "tudo") del.push(key); else if (oque === "conteudo") { x.v = null; x.f = null; x.ast = null; x.gen = 0; } else if (oque === "formatos") { delete x.fmt; delete x.nf; } });
    del.forEach(function (key) { self.m.delete(key); });
    if (oque === "tudo" || oque === "formatos") {
      this.mesclas = this.mesclas.filter(function (m) { return m.r2 < r1 || m.r1 > r2 || m.c2 < c1 || m.c1 > c2; });
      this.cfs = this.cfs.filter(function (f) { return !(f.r1 >= r1 && f.r2 <= r2 && f.c1 >= c1 && f.c2 <= c2); });
    }
    this.pasta.marcaSujo();
  };
  Aba.prototype.fmt = function (r, c) { var x = this.cel(r, c); return (x && x.fmt) || {}; };
  Aba.prototype.poeFmt = function (r, c, chave, v) { var x = this.garante(r, c); x.fmt = x.fmt || {}; if (v === null || v === undefined) delete x.fmt[chave]; else x.fmt[chave] = v; };
  Aba.prototype.mesclaEm = function (r, c) { for (var i = 0; i < this.mesclas.length; i++) { var m = this.mesclas[i]; if (r >= m.r1 && r <= m.r2 && c >= m.c1 && c <= m.c2) return m; } return null; };
  Aba.prototype.mescla = function (r1, c1, r2, c2, cruzado) {
    if (cruzado) { for (var r = r1; r <= r2; r++) this.mescla(r, c1, r, c2); return; }
    this.desmescla(r1, c1, r2, c2);
    this.mesclas.push({ r1: r1, c1: c1, r2: r2, c2: c2 });
    for (var i = r1; i <= r2; i++) for (var j = c1; j <= c2; j++) if (i !== r1 || j !== c1) { var x = this.cel(i, j); if (x) { x.v = null; x.f = null; } }
    this.pasta.marcaSujo();
  };
  Aba.prototype.desmescla = function (r1, c1, r2, c2) { this.mesclas = this.mesclas.filter(function (m) { return m.r2 < r1 || m.r1 > r2 || m.c2 < c1 || m.c1 > c2; }); };
  Aba.prototype.largura = function (c) { return this.colOculta[c] ? 0 : (this.larg[c] !== undefined ? this.larg[c] : this.larguraPadrao); };
  Aba.prototype.altura = function (r) { return this.linOculta[r] ? 0 : (this.alt[r] !== undefined ? this.alt[r] : this.alturaPadrao); };

  // ------------------------------------------------------------------ inserir / excluir linhas e colunas (ajusta fórmulas da pasta toda)
  function ajustaFormula(f, abaF, abaAlvo, eixo, ini, n) {
    // n > 0 insere n a partir de ini; n < 0 exclui -n a partir de ini
    if (!f || f.charAt(0) !== "=") return f;
    var T = P.fichas(f.slice(1), "en"), abaAtual = null, ruim = false;
    for (var i = 0; i < T.length; i++) {
      var t = T[i];
      if (t.t === "aba") { abaAtual = t.v; continue; }
      if (t.t !== "ref") { if (t.t !== "esp") abaAtual = abaAtual && t.t === "op" && t.v === ":" ? abaAtual : null; continue; }
      var alvo = abaAtual ? abaAtual.toLowerCase() === abaAlvo.nome.toLowerCase() : abaF === abaAlvo;
      if (!alvo) continue;
      var mover = function (v) { // v 1-based
        var z = v - 1;
        if (n > 0) return z >= ini ? v + n : v;
        var fim = ini - n - 1; if (z < ini) return v; if (z > fim) return v + n; return null;
      };
      if (t.k === "cel") { var q = eixo === "lin" ? "r" : "c"; var nv = mover(t[q]); if (nv === null) ruim = true; else t[q] = nv; }
      else if ((t.k === "lin" && eixo === "lin") || (t.k === "col" && eixo === "col")) { var a1 = mover(t.a1), a2 = mover(t.a2); if (a1 === null && a2 === null) ruim = true; else { t.a1 = a1 === null ? ini + 1 : a1; t.a2 = a2 === null ? ini : a2; } }
    }
    if (ruim) return "=#REF!";
    return "=" + P.escreve(T, "en");
  }
  P.ajustaFormula = ajustaFormula;
  Aba.prototype.insere = function (eixo, ini, n) { this.desloca(eixo, ini, n); };
  Aba.prototype.exclui = function (eixo, ini, n) { this.desloca(eixo, ini, -n); };
  Aba.prototype.desloca = function (eixo, ini, n) {
    var self = this, novo = new Map(), lin = eixo === "lin";
    function mv(i) { if (n > 0) return i >= ini ? i + n : i; return i < ini ? i : i >= ini - n ? i + n : null; }
    this.m.forEach(function (x, key) { var r = Math.floor(key / 20000), c = key % 20000, nr = lin ? mv(r) : r, nc = lin ? c : mv(c); if (nr === null || nc === null) return; novo.set(k(nr, nc), x); });
    this.m = novo;
    // fórmulas da pasta toda
    this.pasta.abas.forEach(function (a) { a.m.forEach(function (x) { if (x.f) { var nf2 = ajustaFormula(x.f, a, self, eixo, ini, n); if (nf2 !== x.f) { x.f = nf2; x.ast = null; } } }); });
    Object.keys(this.pasta.nomes).forEach(function (nm) { var d = self.pasta.nomes[nm]; if (d.f) d.f = ajustaFormula(d.f, d.aba, self, eixo, ini, n); d.arvore = null; });
    // tamanhos e ocultos
    function moveObj(o) { var z = {}; Object.keys(o).forEach(function (i) { var t = mv(+i); if (t !== null) z[t] = o[i]; }); return z; }
    if (lin) { this.alt = moveObj(this.alt); this.linOculta = moveObj(this.linOculta); } else { this.larg = moveObj(this.larg); this.colOculta = moveObj(this.colOculta); }
    function caixa(o) { var a = lin ? "r1" : "c1", b = lin ? "r2" : "c2"; var x1 = o[a], x2 = o[b];
      if (n > 0) { if (x1 >= ini) o[a] += n; if (x2 >= ini) o[b] += n; return true; }
      var fim = ini - n - 1; if (x1 >= ini && x2 <= fim) return false;
      o[a] = x1 < ini ? x1 : x1 > fim ? x1 + n : ini; o[b] = x2 < ini ? x2 : x2 > fim ? x2 + n : ini - 1; return o[b] >= o[a]; }
    this.mesclas = this.mesclas.filter(caixa); this.cfs = this.cfs.filter(caixa); this.valids = this.valids.filter(caixa);
    this.pasta.tabelas.forEach(function (t) { if (t.aba === self) caixa(t); });
    this.graficos.forEach(function (g) { if (g.fonte && g.fonte.aba === self) caixa(g.fonte); });
    this.pasta.marcaSujo(); this.pasta.muda("estrutura");
  };

  // ------------------------------------------------------------------ copiar / colar / preencher / classificar
  Aba.prototype.copia = function (r1, c1, r2, c2) {
    var o = { aba: this, r1: r1, c1: c1, r2: r2, c2: c2, cel: [] };
    for (var r = r1; r <= r2; r++) { var L = []; for (var c = c1; c <= c2; c++) { var x = this.cel(r, c); L.push(x ? { v: x.v, f: x.f, nf: x.nf, fmt: x.fmt ? JSON.parse(JSON.stringify(x.fmt)) : undefined, val: this.valor(r, c) } : { v: null, val: this.vazia(r, c) ? null : this.valor(r, c) }); } o.cel.push(L); }
    return o;
  };
  // modo: tudo | valores | formulas | formatos | transpor ; op: soma | sub | mult | div
  Aba.prototype.cola = function (o, r0, c0, modo, op, pulaVazias) {
    modo = modo || "tudo";
    var M = o.cel, L = M.length, C = M[0].length, tr = modo === "transpor" || o.transpor;
    for (var i = 0; i < L; i++) for (var j = 0; j < C; j++) {
      var s = M[i][j], r = r0 + (tr ? j : i), c = c0 + (tr ? i : j);
      if (pulaVazias && (s.v === null && !s.f)) continue;
      var x = this.garante(r, c);
      if (modo === "formatos") { x.nf = s.nf; x.fmt = s.fmt ? JSON.parse(JSON.stringify(s.fmt)) : undefined; continue; }
      if (op) { var a = this.valor(r, c), b = s.val; a = typeof a === "number" ? a : 0; if (typeof b !== "number") continue; x.v = op === "soma" ? a + b : op === "sub" ? a - b : op === "mult" ? a * b : b === 0 ? E.DIV : a / b; x.f = null; x.ast = null; continue; }
      if (modo === "valores") { x.v = s.val === undefined ? s.v : s.val; x.f = null; x.ast = null; x.gen = 0; if (s.val === null) x.v = null; continue; }
      if (s.f) { x.f = P.copiaFormula(s.f, r - (o.r1 + i), c - (o.c1 + j)); x.v = null; } else { x.v = s.v; x.f = null; }
      x.ast = null; x.gen = 0;
      if (modo !== "formulas") { x.nf = s.nf; x.fmt = s.fmt ? JSON.parse(JSON.stringify(s.fmt)) : undefined; }
    }
    this.pasta.marcaSujo();
  };
  // recortar e colar (Ctrl+X): as fórmulas da pasta que apontavam para o bloco passam a apontar para o destino
  Aba.prototype.move = function (r1, c1, r2, c2, dest, r0, c0) {
    var self = this, dl = r0 - r1, dc = c0 - c1, bloco = this.copia(r1, c1, r2, c2);
    function dentro(r, c) { return r >= r1 && r <= r2 && c >= c1 && c <= c2; }
    this.pasta.abas.forEach(function (a) { a.m.forEach(function (x, key) { if (!x.f) return; var r = Math.floor(key / 20000), c = key % 20000; if (a === self && dentro(r, c)) return;
      var T = P.fichas(x.f.slice(1), "en"), abaAt = null, mud = false;
      T.forEach(function (t) { if (t.t === "aba") { abaAt = t.v; return; } if (t.t === "ref" && t.k === "cel") { var alvo = abaAt ? self.pasta.aba(abaAt) : a; if (alvo === self && dentro(t.r - 1, t.c - 1)) { t.r += dl; t.c += dc; mud = true; if (dest !== self) t.__aba = dest.nome; } } if (t.t !== "esp" && !(t.t === "op" && t.v === ":")) abaAt = t.t === "aba" ? abaAt : null; });
      if (mud) { x.f = "=" + P.escreve(T, "en"); x.ast = null; } }); });
    // fórmulas do próprio bloco mantêm os mesmos alvos
    bloco.cel.forEach(function (L) { L.forEach(function (s) { if (s.f) s.f = P.copiaFormula(s.f, -dl, -dc); }); });
    this.limpa(r1, c1, r2, c2, "tudo");
    dest.cola(bloco, r0, c0, "tudo");
    this.pasta.marcaSujo();
  };
  var LISTAS = [P.MES, P.MES.map(function (m) { return m.slice(0, 3); }), P.SEM, P.SEM.map(function (s) { return s.slice(0, 3); }), ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"],
    ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"], ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"]];
  function proximoDaLista(v, passo) {
    if (typeof v !== "string") return null;
    for (var i = 0; i < LISTAS.length; i++) { var L = LISTAS[i], p = L.map(function (x) { return x.toLowerCase(); }).indexOf(v.toLowerCase()); if (p >= 0) { var t = L[((p + passo) % L.length + L.length) % L.length]; return v === v.toUpperCase() ? t.toUpperCase() : v.charAt(0) === v.charAt(0).toUpperCase() ? t.charAt(0).toUpperCase() + t.slice(1) : t; } }
    return null;
  }
  // alça de preenchimento: da origem (r1..r2, c1..c2) até (rr, cc)
  Aba.prototype.preenche = function (r1, c1, r2, c2, rr, cc, soCopia) {
    var vert = rr !== r2 || cc === c2, self = this;
    if (vert) {
      for (var c = c1; c <= c2; c++) {
        var src = []; for (var r = r1; r <= r2; r++) src.push({ r: r, x: this.cel(r, c), v: this.valor(r, c) });
        var nums = src.every(function (s) { return s.x && !s.x.f && typeof s.x.v === "number"; }), passo = nums && src.length > 1 ? (src[src.length - 1].v - src[0].v) / (src.length - 1) : nums && !soCopia && src.length === 1 && /[dmy]/.test(((src[0].x || {}).nf || "").replace(/"[^"]*"/g, "")) ? 1 : 0;
        var desc = rr < r1, n = desc ? r1 - rr : rr - r2;
        for (var i = 1; i <= n; i++) {
          var tr = desc ? r1 - i : r2 + i, s = src[desc ? ((src.length - (i % src.length)) % src.length) : (i - 1) % src.length], x = this.garante(tr, c);
          x.nf = s.x && s.x.nf; x.fmt = s.x && s.x.fmt ? JSON.parse(JSON.stringify(s.x.fmt)) : undefined; x.ast = null; x.gen = 0;
          if (s.x && s.x.f) { x.f = P.copiaFormula(s.x.f, tr - s.r, 0); x.v = null; continue; }
          x.f = null;
          if (nums && !soCopia && passo !== 0) { x.v = desc ? src[0].v - passo * i : src[src.length - 1].v + passo * i; continue; }
          var v = s.x ? s.x.v : null;
          if (!soCopia && typeof v === "string") { var pl = proximoDaLista(src[src.length - 1].x && src[src.length - 1].x.v, desc ? -i : i); if (pl) { x.v = pl; continue; }
            var m = /^(.*?)(\d+)(\D*)$/.exec(v); if (m && src.length === 1) { x.v = m[1] + (+m[2] + (desc ? -i : i)) + m[3]; continue; } }
          x.v = v;
        }
      }
    } else {
      for (var r2_ = r1; r2_ <= r2; r2_++) {
        var srcH = []; for (var c3 = c1; c3 <= c2; c3++) srcH.push({ c: c3, x: this.cel(r2_, c3), v: this.valor(r2_, c3) });
        var numsH = srcH.every(function (s) { return s.x && !s.x.f && typeof s.x.v === "number"; }), passoH = numsH && srcH.length > 1 ? (srcH[srcH.length - 1].v - srcH[0].v) / (srcH.length - 1) : 0;
        var esq = cc < c1, nH = esq ? c1 - cc : cc - c2;
        for (var j = 1; j <= nH; j++) {
          var tc = esq ? c1 - j : c2 + j, sH = srcH[(j - 1) % srcH.length], y = this.garante(r2_, tc);
          y.nf = sH.x && sH.x.nf; y.fmt = sH.x && sH.x.fmt ? JSON.parse(JSON.stringify(sH.x.fmt)) : undefined; y.ast = null; y.gen = 0;
          if (sH.x && sH.x.f) { y.f = P.copiaFormula(sH.x.f, 0, tc - sH.c); y.v = null; continue; }
          y.f = null;
          if (numsH && !soCopia && passoH !== 0) { y.v = esq ? srcH[0].v - passoH * j : srcH[srcH.length - 1].v + passoH * j; continue; }
          var vH = sH.x ? sH.x.v : null;
          if (!soCopia && typeof vH === "string") { var plH = proximoDaLista(srcH[srcH.length - 1].x && srcH[srcH.length - 1].x.v, esq ? -j : j); if (plH) { y.v = plH; continue; } var mH = /^(.*?)(\d+)(\D*)$/.exec(vH); if (mH && srcH.length === 1) { y.v = mH[1] + (+mH[2] + (esq ? -j : j)) + mH[3]; continue; } }
          y.v = vH;
        }
      }
    }
    this.pasta.marcaSujo();
  };
  // classificar as linhas de um intervalo; chaves = [{c: coluna absoluta, desc: bool}]
  Aba.prototype.classifica = function (r1, c1, r2, c2, chaves, porCol) {
    var self = this; this.pasta.garante();
    var linhas = [];
    for (var r = r1; r <= r2; r++) { var L = { r: r, cel: [], k: chaves.map(function (ch) { return self.valor(r, ch.c); }) }; for (var c = c1; c <= c2; c++) { var x = this.cel(r, c); L.cel.push(x ? Object.assign({}, x) : null); } linhas.push(L); }
    linhas.sort(function (a, b) { for (var i = 0; i < chaves.length; i++) { var va = a.k[i], vb = b.k[i]; var ea = va === null || va === "", eb = vb === null || vb === ""; if (ea || eb) { if (ea && eb) continue; return ea ? 1 : -1; } var x = P.compara(va, vb); if (x) return chaves[i].desc ? -x : x; } return a.r - b.r; });
    linhas.forEach(function (L, i) { var r = r1 + i; L.cel.forEach(function (x, j) { var key = k(r, c1 + j); if (!x) { self.m.delete(key); return; } if (x.f) { x.f = P.copiaFormula(x.f, r - L.r, 0); } x.ast = null; x.gen = 0; self.m.set(key, x); }); });
    this.pasta.marcaSujo();
  };
  // região atual (Ctrl+T, Ctrl+Shift+*): bloco contíguo em volta da célula
  Aba.prototype.regiao = function (r, c) {
    var self = this; this.pasta.garante();
    function tem(i, j) { return i >= 0 && j >= 0 && !self.vazia(i, j); }
    var r1 = r, r2 = r, c1 = c, c2 = c, mudou = true;
    while (mudou) { mudou = false;
      for (var j = c1 - 1; j <= c2 + 1; j++) { if (tem(r1 - 1, j)) { r1--; mudou = true; break; } }
      for (j = c1 - 1; j <= c2 + 1; j++) { if (tem(r2 + 1, j)) { r2++; mudou = true; break; } }
      for (var i = r1 - 1; i <= r2 + 1; i++) { if (tem(i, c1 - 1)) { c1--; mudou = true; break; } }
      for (i = r1 - 1; i <= r2 + 1; i++) { if (tem(i, c2 + 1)) { c2++; mudou = true; break; } }
    }
    return { r1: r1, c1: c1, r2: r2, c2: c2 };
  };
  // Ctrl+seta: pula até a borda do bloco de dados
  Aba.prototype.pula = function (r, c, dr, dc) {
    var self = this; this.pasta.garante();
    function v(i, j) { return i >= 0 && j >= 0 && i < P.MAXR && j < P.MAXC && !self.vazia(i, j); }
    var u = this.usado(), limR = Math.max(u.r2 + 1, 0), limC = Math.max(u.c2 + 1, 0);
    var i = r + dr, j = c + dc;
    if (i < 0 || j < 0) return [Math.max(0, i), Math.max(0, j)];
    if (v(r, c) && v(i, j)) { while (v(i + dr, j + dc)) { i += dr; j += dc; } return [i, j]; }
    while (i >= 0 && j >= 0 && !v(i, j)) { if ((dr > 0 && i > limR) || (dc > 0 && j > limC)) return [dr ? P.MAXR - 1 : r, dc ? P.MAXC - 1 : c]; if (i + dr < 0 || j + dc < 0) return [Math.max(0, i), Math.max(0, j)]; i += dr; j += dc; }
    return [i, j];
  };

  // ------------------------------------------------------------------ tabela (Ctrl+T)
  function Tabela(pasta, aba, r1, c1, r2, c2, cab, nome) {
    this.pasta = pasta; this.aba = aba; this.r1 = r1; this.c1 = c1; this.r2 = r2; this.c2 = c2; this.nome = nome; this.totais = false; this.estilo = "TableStyleMedium2"; this.listras = true; this.filtro = true;
    if (!cab) { aba.insere("lin", r1, 1); this.r2++; }
    this.colunas = [];
    for (var c = c1; c <= c2; c++) { var v = aba.valor(r1, c); if (v === null || v === "") { v = "Coluna" + (c - c1 + 1); aba.escreveValor(r1, c, v); } this.colunas.push(P.txt(v)); }
  }
  P.Tabela = Tabela;
  Tabela.prototype.atualizaCols = function () { this.colunas = []; for (var c = this.c1; c <= this.c2; c++) this.colunas.push(P.txt(this.aba.valor(this.r1, c))); };
  Tabela.prototype.colIdx = function (n) { this.atualizaCols(); n = String(n).toLowerCase(); for (var i = 0; i < this.colunas.length; i++) if (this.colunas[i].toLowerCase() === n) return i; return -1; };
  Tabela.prototype.fimDados = function () { return this.totais ? this.r2 - 1 : this.r2; };
  Tabela.prototype.ref = function (area) {
    var fd = this.fimDados();
    if (area === "tudo") return new Ref(this.aba, this.r1, this.c1, this.r2, this.c2);
    if (area === "cab") return new Ref(this.aba, this.r1, this.c1, this.r1, this.c2);
    if (area === "tot") return new Ref(this.aba, this.r2, this.c1, this.r2, this.c2);
    return new Ref(this.aba, this.r1 + 1, this.c1, Math.max(this.r1 + 1, fd), this.c2);
  };
  // linha nova no fim (copia as colunas calculadas)
  Tabela.prototype.novaLinha = function (vals) {
    var fd = this.fimDados(), r = fd + 1, aba = this.aba;
    aba.insere("lin", r, 1);
    if (this.r2 < r) this.r2 = r; // o insere já empurra r2 quando há totais
    for (var c = this.c1; c <= this.c2; c++) {
      var acima = aba.cel(fd, c);
      if (acima && acima.f && !(vals && vals[c - this.c1] !== undefined && vals[c - this.c1] !== null)) aba.escreveFormula(r, c, P.copiaFormula(acima.f, 1, 0));
      else if (vals && vals[c - this.c1] !== undefined) aba.escreveValor(r, c, vals[c - this.c1]);
      if (acima && acima.nf) aba.garante(r, c).nf = acima.nf;
    }
    this.pasta.marcaSujo();
    return r;
  };
  Tabela.prototype.poeTotais = function (sim) {
    if (!!sim === this.totais) return;
    if (sim) { var r = this.r2 + 1; this.totais = true; this.r2 = r; this.aba.escreveValor(r, this.c1, "Total");
      var ul = this.c2, nomeU = this.colunas[ul - this.c1]; this.aba.escreveFormula(r, ul, "=SUBTOTAL(109," + this.nome + "[" + nomeU + "])"); }
    else { this.aba.limpa(this.r2, this.c1, this.r2, this.c2, "tudo"); this.r2--; this.totais = false; }
    this.pasta.marcaSujo();
  };

  // ------------------------------------------------------------------ formatação condicional (o que pintar em cada célula)
  // regra = { tipo, r1,c1,r2,c2, op, f1, f2, texto, fmt:{fill,cor,neg}, cores, icones, topo:{n,pct,baixo}, media:"acima"|"abaixo", dup:"dup"|"unico", formula }
  Aba.prototype.cfDe = function (r, c) {
    var self = this, saida = null;
    for (var i = 0; i < this.cfs.length; i++) {
      var R = this.cfs[i]; if (r < R.r1 || r > R.r2 || c < R.c1 || c > R.c2) continue;
      var v = this.valor(r, c), res = null;
      try { res = avaliaCF(self, R, r, c, v); } catch (e) { res = null; }
      if (res) { saida = Object.assign(saida || {}, res); if (R.para) break; }
    }
    return saida;
  };
  function valoresDe(aba, R) { var o = []; for (var r = R.r1; r <= R.r2; r++) for (var c = R.c1; c <= R.c2; c++) { var v = aba.valor(r, c); if (typeof v === "number") o.push(v); } return o; }
  function avaliaCF(aba, R, r, c, v) {
    var num = typeof v === "number";
    function valorDe(f) { if (f === undefined || f === null) return null; if (typeof f === "number") return f; var s = String(f); if (s.charAt(0) !== "=") { var d = P.leDigitado(s); return d.v; }
      var en = P.copiaFormula(s, r - R.r1, c - R.c1); return P.um(P.avalia(P.parse(en), { pasta: aba.pasta, aba: aba, r: r, c: c, vars: null })); }
    switch (R.tipo) {
      case "valor": {
        if (v === null || v === "") return null;
        var a = valorDe(R.f1), b = valorDe(R.f2), x = P.compara;
        var ok = R.op === "maior" ? x(v, a) > 0 : R.op === "menor" ? x(v, a) < 0 : R.op === "igual" ? x(v, a) === 0 : R.op === "diferente" ? x(v, a) !== 0 : R.op === "maiorIgual" ? x(v, a) >= 0 : R.op === "menorIgual" ? x(v, a) <= 0 :
          R.op === "entre" ? x(v, Math.min(a, b)) >= 0 && x(v, Math.max(a, b)) <= 0 : R.op === "fora" ? x(v, Math.min(a, b)) < 0 || x(v, Math.max(a, b)) > 0 : false;
        return ok ? R.fmt : null;
      }
      case "texto": { if (v === null) return null; var t = P.txt(v).toLowerCase(), q = String(R.texto || "").toLowerCase(); var ok2 = R.op === "comeca" ? t.indexOf(q) === 0 : R.op === "termina" ? t.slice(-q.length) === q : R.op === "naoContem" ? t.indexOf(q) < 0 : t.indexOf(q) >= 0; return ok2 ? R.fmt : null; }
      case "formula": { var res = valorDe(R.formula); return res === true || (typeof res === "number" && res !== 0) ? R.fmt : null; }
      case "vazio": return (v === null || v === "") === (R.op !== "naoVazio") ? R.fmt : null;
      case "erro": return P.ehErr(v) ? R.fmt : null;
      case "dup": { if (v === null || v === "") return null; var n = 0; for (var i = R.r1; i <= R.r2; i++) for (var j = R.c1; j <= R.c2; j++) { var w = aba.valor(i, j); if (w !== null && P.compara(w, v) === 0) n++; } return (R.dup === "unico" ? n === 1 : n > 1) ? R.fmt : null; }
      case "topo": { if (!num) return null; var L = valoresDe(aba, R).sort(function (p, q2) { return R.baixo ? p - q2 : q2 - p; }); var nn = R.pct ? Math.max(1, Math.floor(L.length * R.n / 100)) : R.n; var lim = L[Math.min(nn, L.length) - 1]; return (R.baixo ? v <= lim : v >= lim) ? R.fmt : null; }
      case "media": { if (!num) return null; var L2 = valoresDe(aba, R), m = L2.reduce(function (s, z) { return s + z; }, 0) / L2.length; return (R.media === "abaixo" ? v < m : v > m) ? R.fmt : null; }
      case "barra": { if (!num) return null; var L3 = valoresDe(aba, R), mi = Math.min(0, Math.min.apply(null, L3)), ma = Math.max.apply(null, L3); return { barra: { pct: ma === mi ? 1 : (v - mi) / (ma - mi), cor: R.cor || "#638EC6" } }; }
      case "escala": { if (!num) return null; var L4 = valoresDe(aba, R), mi2 = Math.min.apply(null, L4), ma2 = Math.max.apply(null, L4), p = ma2 === mi2 ? .5 : (v - mi2) / (ma2 - mi2); return { fill: escala(R.cores || ["#F8696B", "#FFEB84", "#63BE7B"], p) }; }
      case "icones": { if (!num) return null; var L5 = valoresDe(aba, R), mi3 = Math.min.apply(null, L5), ma3 = Math.max.apply(null, L5), p2 = ma3 === mi3 ? 1 : (v - mi3) / (ma3 - mi3); var lim2 = R.limites || [0.67, 0.33]; var nivel = p2 >= lim2[0] ? 0 : p2 >= lim2[1] ? 1 : 2; var I = R.icones || ["▲", "▶", "▼"], CI = R.coresIcones || ["#2E9E5B", "#D9A441", "#C0392B"]; return { icone: I[nivel], corIcone: CI[nivel] }; }
    }
    return null;
  }
  function escala(cores, p) {
    function hex(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
    var seg = cores.length - 1, i = Math.min(seg - 1, Math.floor(p * seg)), t = p * seg - i, a = hex(cores[i]), b = hex(cores[i + 1]);
    return "#" + a.map(function (x, j) { var v = Math.round(x + (b[j] - x) * t); return (v < 16 ? "0" : "") + v.toString(16); }).join("");
  }

  // ------------------------------------------------------------------ validação de dados
  // { r1,c1,r2,c2, tipo: lista|inteiro|decimal|data|hora|tamanho|personalizado, op, f1, f2, lista:[...]|fonte:"=...", aviso, msgErro, estiloErro }
  Aba.prototype.validacaoEm = function (r, c) { for (var i = this.valids.length - 1; i >= 0; i--) { var v = this.valids[i]; if (r >= v.r1 && r <= v.r2 && c >= v.c1 && c <= v.c2) return v; } return null; };
  Aba.prototype.opcoesLista = function (V, r, c) {
    if (V.lista) return V.lista;
    var f = String(V.fonte || ""); if (f.charAt(0) !== "=") return f.split(/[;,]/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (r != null && V.r1 != null) f = P.copiaFormula(f, r - V.r1, c - V.c1); // B5 sem $ anda com a linha (lista dependente)
    try { var x = P.avalia(P.parse(f), { pasta: this.pasta, aba: this, r: r, c: c, vars: null }); return P.mat(x).map(function (l) { return l[0]; }).filter(function (v) { return v !== null && v !== ""; }).map(P.txt); } catch (e) { return []; }
  };
  Aba.prototype.validaDigitado = function (r, c, v, f) {
    var V = this.validacaoEm(r, c); if (!V || V.tipo === "qualquer") return true;
    if (v === null || v === "") return true;
    var self = this;
    function val(x) { if (x === undefined || x === null) return null; var s = String(x); if (s.charAt(0) === "=") return P.um(P.avalia(P.parse(s), { pasta: self.pasta, aba: self, r: r, c: c, vars: null })); var d = P.leDigitado(s); return d.v; }
    function cmp(x) { var a = val(V.f1), b = val(V.f2), K = P.compara; switch (V.op || "entre") { case "entre": return K(x, a) >= 0 && K(x, b) <= 0; case "fora": return K(x, a) < 0 || K(x, b) > 0; case "igual": return K(x, a) === 0; case "diferente": return K(x, a) !== 0; case "maior": return K(x, a) > 0; case "menor": return K(x, a) < 0; case "maiorIgual": return K(x, a) >= 0; case "menorIgual": return K(x, a) <= 0; } return true; }
    switch (V.tipo) {
      case "lista": return this.opcoesLista(V, r, c).some(function (o) { return String(o).toLowerCase() === P.txt(v).toLowerCase(); });
      case "inteiro": return typeof v === "number" && Math.floor(v) === v && cmp(v);
      case "decimal": case "data": case "hora": return typeof v === "number" && cmp(v);
      case "tamanho": return cmp(P.txt(v).length);
      case "personalizado": var res = P.um(P.avalia(P.parse(P.copiaFormula(V.f1, r - V.r1, c - V.c1)), { pasta: this.pasta, aba: this, r: r, c: c, vars: null })); return res === true || (typeof res === "number" && res !== 0);
    }
    return true;
  };

  // ------------------------------------------------------------------ filtro (AutoFiltro)
  // filtro = { r1,c1,r2,c2, crit: { col: {valores:[...]} | {op, v1, v2} } }
  Aba.prototype.aplicaFiltro = function () {
    var F = this.filtro; if (!F) return;
    for (var r = F.r1 + 1; r <= F.r2; r++) {
      var mostra = true;
      for (var col in F.crit) { var cr = F.crit[col], v = this.valor(r, +col);
        if (cr.valores) { if (cr.valores.indexOf(P.txt(v === null ? "" : v)) < 0 && !(cr.valores.indexOf("(Vazias)") >= 0 && (v === null || v === ""))) mostra = false; }
        else if (cr.op) { var f = P.criterio((cr.op === "=" ? "" : cr.op) + (cr.v1 === undefined ? "" : cr.v1)); if (!f(v)) mostra = false; if (cr.v2 !== undefined && cr.op2) { var g = P.criterio(cr.op2 + cr.v2); if (cr.e === "ou") mostra = mostra || g(v); else if (!g(v)) mostra = false; } }
        else if (cr.topo) { /* tratado na tela */ }
      }
      if (mostra) delete this.linOculta[r]; else this.linOculta[r] = true;
    }
    this.pasta.muda("filtro");
  };
})(typeof window !== "undefined" ? window : globalThis);
