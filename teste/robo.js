// PALCO EXCEL · ROBÔ DE TESTE (não é usado pelos alunos; fica só no ramo de testes)
// Roda dentro do Excel de verdade (Script Lab) ou do Excel simulado: abre a etapa de comandos de cada encontro,
// deixa o PALCO fazer a demonstração na planilha e pergunta à conferência do próprio PALCO se passou.
// NADA vai para o servidor de notas: toda chamada ao Apps Script é respondida aqui mesmo.
(function () {
  "use strict";
  var OP = Object.assign({ de: 1, ate: 27, ref: null, vel: 0.12 }, window.ROBO || {});
  var SITE = "https://gustavotatin.github.io/palco-excel/plataforma/";
  var RAMO = OP.ref ? "https://raw.githubusercontent.com/GustavoTatin/palco-excel/" + OP.ref + "/plataforma/" : null;
  var f0 = window.fetch.bind(window), bloqueadas = 0;
  window.fetch = function (u, o) {
    var s = String(u && u.url || u);
    if (/script\.google(usercontent)?\.com/.test(s)) {
      bloqueadas++; var r = { ok: true, token: "teste", usuario: "zeruela", progresso: {}, perfil: {}, itens: [] };
      return Promise.resolve({ ok: true, json: function () { return Promise.resolve(r); }, text: function () { return Promise.resolve(JSON.stringify(r)); } });
    }
    if (RAMO && s.indexOf(SITE) === 0) s = RAMO + s.slice(SITE.length);
    return f0(s, o);
  };
  var st0 = window.setTimeout; // as esperas da demonstração são só para o aluno ler: aqui passam depressa
  window.setTimeout = function (f, ms) { return st0(f, ms > 200 && ms < 20000 ? Math.max(30, ms * OP.vel) : ms); };
  function dorme(ms) { return new Promise(function (r) { st0(r, ms); }); }
  var LOG = window.ROBO_LOG = [], RES = window.ROBO_RES = [], erros = [];
  function tela() {
    var d = document.getElementById("robo"); if (!d) { d = document.createElement("div"); d.id = "robo"; d.style.cssText = "position:fixed;left:0;right:0;top:0;max-height:55%;overflow:auto;background:#fff;color:#111;font:11px Consolas,monospace;z-index:99999;padding:6px;white-space:pre-wrap"; document.body.appendChild(d); }
    d.textContent = LOG.join("\n"); d.scrollTop = d.scrollHeight;
  }
  function diz(t) { LOG.push(t); tela(); }
  function vigiaExcel() {
    if (!window.Excel || Excel.__robo) return; var run = Excel.run; Excel.__robo = true;
    Excel.run = function () { var p = run.apply(Excel, arguments); p.catch(function (e) { erros.push((e.code || "") + ": " + e.message + (e.debugInfo && e.debugInfo.errorLocation ? " @" + e.debugInfo.errorLocation : "")); }); return p; };
  }
  async function espera(teste, ms) { var t = Date.now(); while (Date.now() - t < ms) { var v = teste(); if (v) return v; await dorme(60); } return null; }
  function el(id) { return document.getElementById(id); }
  async function encontro(n) {
    var c = "E" + (n < 10 ? "0" : "") + n, P = window.PALCO, falhas = [], passou = 0, semConf = 0;
    try { Object.keys(localStorage).forEach(function (k) { if (/^palco_(cmd|pista|r1)/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
    P.paraTudo();
    if (!P.modulos[n]) { var js = await window.fetch(SITE + "modulos/" + c.toLowerCase() + ".js?v=" + Date.now()).then(function (r) { return r.text(); }); new Function("PALCO", js)(P); }
    var et = P.modulos[n].etapas.filter(function (e) { return e.id === "comando"; })[0]; et.abrir(c);
    for (var k = 1; k <= 10; k++) {
      erros.length = 0; var st = {}, Mg0 = null, t0 = Date.now();
      P.teste = P.teste || {};
      P.teste.fantasma = async function (fase, Mg, checa) { Mg0 = Mg; try { st[fase] = await checa(Mg); } catch (e) { st[fase] = "erro " + e.message; } st.err = st.err || erros.slice(); };
      if (!(await espera(function () { return el("btVer") && !el("btVer").disabled; }, 30000))) { falhas.push(c + "." + k + " a tela não abriu"); break; }
      if (R0().textContent.indexOf("Comando " + k + " de") < 0) await espera(function () { return R0().textContent.indexOf("Comando " + k + " de") >= 0; }, 5000);
      el("btVer").click();
      var fim = await espera(function () { return "desfeito" in st || /Erro no Excel/.test(R0().textContent); }, 120000);
      var titulo = Mg0 ? Mg0.t : (R0().querySelector(".tarefa") || {}).textContent;
      if (!fim) falhas.push(c + "." + k + " [" + titulo + "] parou no meio · " + erros.join(" | "));
      else if (!("fim" in st)) falhas.push(c + "." + k + " [" + titulo + "] não montou: " + (R0().querySelector(".msg.erro") || {}).textContent);
      else if (Mg0.honra) { semConf++; if (st.err.length) falhas.push(c + "." + k + " [" + titulo + "] (sem conferência) " + st.err.join(" | ")); }
      else {
        if (st.fim === true) passou++; else falhas.push(c + "." + k + " [" + titulo + "] a demonstração não passou: " + st.fim + (st.err.length ? " · " + st.err.join(" | ") : ""));
        if (st.desfeito === true) falhas.push(c + "." + k + " [" + titulo + "] já aparece certo depois de desfazer");
        if (st.fim === true && st.err.length) falhas.push(c + "." + k + " [" + titulo + "] passou, mas o Excel recusou algo: " + st.err.join(" | "));
      }
      await dorme(60);
      var bp = await espera(function () { return el("btSua") && el("btSua").style.display !== "none" ? el("btPula") : null; }, 8000) || el("btPula");
      await dorme(450); if (bp) bp.click(); await dorme(120);
    }
    P.paraTudo();
    RES.push({ e: c, passou: passou, sem: semConf, falhas: falhas });
    diz(c + ": " + passou + " passaram" + (semConf ? ", " + semConf + " sem conferência" : "") + (falhas.length ? "\n  ✖ " + falhas.join("\n  ✖ ") : ""));
    if (OP.limpa !== false) await Excel.run(async function (ctx) { // apaga só as abas que o próprio teste criou neste arquivo
      var w = ctx.workbook.worksheets; w.load("items/name"); await ctx.sync();
      var fica = w.items.filter(function (s) { return window.ROBO_ANTES.indexOf(s.name) >= 0; }); if (!fica.length) return;
      fica[0].activate(); w.items.forEach(function (s) { if (window.ROBO_ANTES.indexOf(s.name) < 0) s.delete(); }); await ctx.sync();
    }).catch(function () {});
  }
  function R0() { return el("app"); }
  window.ROBO_VAI = async function (de, ate) {
    vigiaExcel();
    if (!window.ROBO_ANTES) await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets; w.load("items/name"); await ctx.sync(); window.ROBO_ANTES = w.items.map(function (s) { return s.name; }); });
    for (var n = de; n <= ate; n++) { try { await encontro(n); } catch (e) { diz("E" + n + ": o robô parou · " + e.message); } }
    diz("FIM " + de + " a " + ate + " · envios ao servidor de notas barrados: " + bloqueadas);
  };
  (async function () {
    try { localStorage.setItem("palco_sessao", JSON.stringify({ token: "teste", usuario: "zeruela" })); localStorage.removeItem("palco_fila"); } catch (e) {}
    var js = await window.fetch(SITE + "app.js?v=" + Date.now()).then(function (r) { return r.text(); }); new Function(js)();
    await espera(function () { return window.PALCO && PALCO.modulos; }, 20000); await dorme(1500);
    diz("ROBÔ DO PALCO · " + (OP.ref ? "ramo " + OP.ref : "versão publicada"));
    await window.ROBO_VAI(OP.de, OP.ate);
  })();
})();
