// PALCO · AUTOTESTE do modo fantasma (E01–E12) no Excel de verdade.
// Roda dentro do Script Lab: aperta "VER O PALCO FAZER" em cada comando, fotografa a planilha antes e depois,
// confere se a demo deixou a tarefa certa e se o desfazer voltou tudo ao começo. Não muda o PALCO dos alunos.
(function () {
  var RAMO = window.PALCO_RAMO || "main";
  var PAGES = "https://gustavotatin.github.io/palco-excel/";
  var RAW = "https://raw.githubusercontent.com/gustavotatin/palco-excel/" + RAMO + "/";
  var F0 = window.fetch.bind(window);
  window.fetch = function (u, o) { if (typeof u === "string" && u.indexOf(PAGES) === 0 && /\.(js|css)(\?|$)/.test(u)) u = RAW + u.slice(PAGES.length); return F0(u, o); };
  var ST = window.setTimeout.bind(window), cur = null, RES = [];
  function dorme(ms) { return new Promise(function (r) { ST(r, ms); }); }
  async function ate(fn, ms) { var t = Date.now(); while (Date.now() - t < ms) { try { var x = fn(); if (x) return x; } catch (e) {} await dorme(150); } return null; }
  var painel = document.getElementById("teste");

  // ---------- foto da pasta: abas, nomes e, nas abas do teste, fórmulas, formatos, gráficos, filtro, ocultas, FC, validação
  async function foto() {
    return Excel.run(async function (ctx) {
      var wss = ctx.workbook.worksheets; wss.load("items/name"); var nms = ctx.workbook.names; nms.load("items/name,items/formula");
      await ctx.sync();
      var out = { abas: wss.items.map(function (w) { return w.name; }).join(" | "), nomes: nms.items.filter(function (n) { return n.name.indexOf("_xlfn.") !== 0; }).map(function (n) { return n.name + "=" + n.formula; }).join(" | "), det: {} }; // _xlfn.* são nomes ocultos que o próprio Excel cria para funções novas
      for (var i = 0; i < wss.items.length; i++) {
        var w = wss.items[i]; if (!/^(COMANDO|JAN$|FEV$|MAR$|AJUSTE$|FILIAL)/.test(w.name)) continue;
        var u = w.getUsedRangeOrNullObject(false); u.load("address,formulas,numberFormat");
        var ch = w.charts; ch.load("items/name"); var af = w.autoFilter; af.load("enabled");
        var fz = w.freezePanes.getLocationOrNullObject(); fz.load("address");
        await ctx.sync();
        var d = { graficos: ch.items.map(function (c) { return c.name; }).join(","), filtro: af.enabled, congela: fz.isNullObject ? "" : fz.address };
        for (var g = 0; g < ch.items.length; g++) { try { var ax = ch.items[g].axes.valueAxis; ax.load("minimum"); await ctx.sync(); d["min " + ch.items[g].name] = ax.minimum; } catch (e) {} }
        if (!u.isNullObject) {
          d.addr = u.address; d.f = u.formulas; d.nf = u.numberFormat;
          var cp = u.getCellProperties({ format: { fill: { color: true }, font: { color: true, bold: true } } });
          var rp = u.getRowProperties({ rowHidden: true }), kp = u.getColumnProperties({ columnHidden: true });
          var cf = u.conditionalFormats.getCount(), dv = u.dataValidation; dv.load("type");
          await ctx.sync();
          d.fmt = cp.value.map(function (l) { return l.map(function (c) { return c.format.fill.color + "/" + c.format.font.color + "/" + (c.format.font.bold ? "N" : ""); }); });
          d.linhasOcultas = rp.value.map(function (r, j) { return r.rowHidden ? j : -1; }).filter(function (j) { return j >= 0; }).join(",");
          d.colunasOcultas = kp.value.map(function (r, j) { return r.columnHidden ? j : -1; }).filter(function (j) { return j >= 0; }).join(",");
          d.regrasFC = cf.value; d.validacao = dv.type;
        }
        out.det[w.name] = d;
      }
      return out;
    });
  }
  function difere(a, b) {
    var L = [];
    if (a.abas !== b.abas) L.push("ordem das abas: antes [" + a.abas + "] depois [" + b.abas + "]");
    if (a.nomes !== b.nomes) L.push("nomes: antes [" + a.nomes + "] depois [" + b.nomes + "]");
    Object.keys(Object.assign({}, a.det, b.det)).forEach(function (n) {
      var x = a.det[n] || {}, y = b.det[n] || {};
      ["graficos", "filtro", "congela", "addr", "linhasOcultas", "colunasOcultas", "regrasFC", "validacao"].concat(Object.keys(x).filter(function (k) { return k.indexOf("min ") === 0; })).forEach(function (k) {
        if (String(x[k]) !== String(y[k])) L.push(n + " · " + k + ": antes " + JSON.stringify(x[k]) + " depois " + JSON.stringify(y[k]));
      });
      if (x.addr === y.addr && x.f) { var cel = [];
        [["f", "conteúdo"], ["nf", "formato de número"], ["fmt", "cor/fonte"]].forEach(function (p) { (x[p[0]] || []).forEach(function (l, i) { l.forEach(function (v, j) { if (String(v) !== String(((y[p[0]] || [])[i] || [])[j])) cel.push(p[1] + " lin+" + i + " col+" + j + ": " + JSON.stringify(v) + " → " + JSON.stringify(((y[p[0]] || [])[i] || [])[j])); }); }); });
        if (cel.length) L.push(n + " (" + x.addr + ") " + cel.length + " células mudaram: " + cel.slice(0, 6).join(" ; "));
      }
    });
    return L;
  }
  // segura o 1º passo da demo até a foto do "antes" (tirada logo depois de o PALCO montar o bloco)
  window.setTimeout = function (fn, ms) {
    var a = [].slice.call(arguments, 2), f = document.querySelector("#fan.ao-vivo");
    if (cur && f && !f.dataset.foto) { f.dataset.foto = "1"; var p = foto().then(function (x) { cur.antes = x; }, function (e) { cur.erros.push("foto antes: " + e.message); });
      return ST(function () { p.then(function () { fn.apply(null, a); }); }, ms); }
    return ST.apply(null, [fn, ms].concat(a));
  };
  function liga() {
    PALCO.teste = PALCO.teste || {};
    PALCO.teste.fantasma = async function (fase, Mg, checa) {
      if (!cur) return;
      try { var c = await checa(Mg); if (fase === "fim") cur.confereDemo = c; else cur.confereDesfeito = c; } catch (e) { cur.erros.push("confere (" + fase + "): " + e.message); }
      if (fase === "desfeito") { try { cur.depois = await foto(); } catch (e) { cur.erros.push("foto depois: " + e.message); } }
      cur.honra = !!Mg.honra;
    };
  }
  function escreve(t) { document.getElementById("saida").value = t; try { localStorage.setItem("palco_autoteste", t); } catch (e) {} }
  function relatorio() {
    var v = (window.Office && Office.context && Office.context.diagnostics) ? Office.context.diagnostics.platform + " " + Office.context.diagnostics.version : "?";
    var L = ["# AUTOTESTE PALCO modo fantasma · ramo " + RAMO + " · Excel " + v + " · " + new Date().toLocaleString("pt-BR"), ""], ok = 0, ruim = 0;
    RES.forEach(function (r) {
      var p = [];
      if (r.semDemo) p.push("sem demonstração (não testado)");
      r.erros.forEach(function (e) { p.push("ERRO " + e); });
      if (!r.semDemo && !r.honra && r.confereDemo === false && !/VÍNCULO COM OUTRO ARQUIVO/.test(r.t)) p.push("a demo NÃO deixou a tarefa certa (confere=falso)" + (r.honra ? " [esperado: recurso só por FIZ]" : ""));
      if (!r.honra && r.confereDesfeito === true) p.push("depois do desfazer o bloco JÁ CONFERE (ficaria verde sozinho)");
      if (r.antes && r.depois) difere(r.antes, r.depois).forEach(function (d) { p.push("SOBROU: " + d); });
      else if (!r.semDemo) p.push("sem fotos para comparar");
      if (r.honra) p.push("(recurso que o PALCO não enxerga: confere só pelo botão FIZ; ver o passo a passo na mão)");
      if (p.length) { ruim++; L.push("- " + r.enc + " cmd " + r.k + " · " + r.t); p.forEach(function (x) { L.push("    - " + x); }); } else { ok++; L.push("- " + r.enc + " cmd " + r.k + " · OK"); }
    });
    L.splice(1, 0, "Comandos OK: " + ok + " · com aviso: " + ruim);
    escreve(L.join("\n"));
  }
  async function encontro(n) {
    var cod = "E" + String(n).padStart(2, "0"), a = PALCO.CURSO[n - 1];
    if (!PALCO.modulos[n]) { var js = await fetch(PALCO.BASE + "modulos/" + a.mod + "?v=" + Date.now()).then(function (r) { return r.text(); }); new Function("PALCO", js)(PALCO); }
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("palco_cmd") === 0) localStorage.removeItem(k); }); } catch (e) {}
    var et = PALCO.modulos[n].etapas.find(function (e) { return e.id === "comando"; });
    PALCO.paraTudo(); et.abrir(cod);
    var R = PALCO.R;
    if (!(await ate(function () { return R.querySelector(".trilha"); }, 30000))) { RES.push({ enc: cod, k: 0, t: "não abriu a etapa de comandos", erros: ["tela não abriu"] }); return; }
    var N = R.querySelectorAll(".trilha i").length;
    for (var k = 0; k < N; k++) {
      var t = (R.querySelector(".tarefa") || {}).textContent || "?";
      cur = { enc: cod, k: k + 1, t: t, erros: [] };
      document.getElementById("st").textContent = "Rodando " + cod + " · comando " + (k + 1) + " de " + N + " · " + t;
      var obs = new MutationObserver(function () { var tx = R.textContent; var m = /Não consegui mostrar este passo[^.]*\([^)]*\)/.exec(tx) || /Erro no Excel: [^\n]{0,160}/.exec(tx); if (m && cur.erros.indexOf(m[0]) < 0) cur.erros.push(m[0]); });
      obs.observe(R, { subtree: true, childList: true, characterData: true });
      var bv = document.getElementById("btVer");
      if (!bv) cur.semDemo = true;
      else { bv.click(); var fim = await ate(function () { return /VER DE NOVO/.test(bv.textContent) && !bv.disabled; }, 240000); if (!fim) cur.erros.push("a demo não terminou em 4 minutos"); }
      await dorme(300); obs.disconnect(); RES.push(cur); cur = null; relatorio();
      var velho = R.querySelector(".caixa");
      await dorme(500); var bp = document.getElementById("btPula"); if (bp) bp.click();
      await ate(function () { return R.querySelector(".caixa") !== velho; }, 20000); await dorme(400);
    }
  }
  function salva(fila) { try { localStorage.setItem("palco_autoteste_fila", JSON.stringify({ fila: fila, res: RES })); } catch (e) {} }
  function lePendente() { try { return JSON.parse(localStorage.getItem("palco_autoteste_fila") || "null"); } catch (e) { return null; } }
  async function roda(fila) {
    if (!fila) { fila = [].slice.call(document.querySelectorAll("#enc input:checked")).map(function (x) { return +x.value; }); RES = []; }
    document.getElementById("btRoda").disabled = true; liga();
    PALCO.registra = async function () { return true; }; // teste não grava insígnia nem progresso
    while (fila.length) {
      var n = fila[0]; salva(fila);
      try { await encontro(n); } catch (e) { RES.push({ enc: "E" + String(n).padStart(2, "0"), k: 0, t: "travou", erros: [e.message] }); }
      fila.shift(); salva(fila); relatorio();
      document.getElementById("st").textContent = "Terminou E" + String(n).padStart(2, "0") + ". Faltam: " + (fila.length ? fila.map(function (x) { return "E" + String(x).padStart(2, "0"); }).join(", ") : "nenhum");
      await dorme(1500);
    }
    try { localStorage.removeItem("palco_autoteste_fila"); } catch (e) {}
    document.getElementById("st").textContent = "Terminou tudo. Copie o relatório abaixo e mande para o Claude.";
    document.getElementById("btRoda").disabled = false;
  }
  // ---------- parte 2: abre cada desafio, entra na 1ª fase e confere se monta as abas sem erro
  async function desafio(n) {
    var cod = "E" + String(n).padStart(2, "0"), a = PALCO.CURSO[n - 1], R = PALCO.R, r = { enc: cod, k: "desafio", t: "", erros: [], passos: [] };
    if (!PALCO.modulos[n]) { var js = await fetch(PALCO.BASE + "modulos/" + a.mod + "?v=" + Date.now()).then(function (x) { return x.text(); }); new Function("PALCO", js)(PALCO); }
    var et = PALCO.modulos[n].etapas.find(function (e) { return e.abrir && (e.id === "desafio" || /^Desafio/.test(e.t)); });
    if (!et || !et.abrir) return;
    r.t = et.t; cur = null;
    var antes = await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets; w.load("items/name"); await ctx.sync(); return w.items.map(function (x) { return x.name; }); });
    function pega(m) { if (m && r.erros.indexOf(m) < 0) r.erros.push(m); }
    function olho() { var tx = R.textContent, m = /Erro no Excel[^\n]{0,160}|Não consegui[^\n]{0,160}|Erro: [^\n]{0,160}/.exec(tx); if (m) pega(m[0].slice(0, 200)); }
    var obs = new MutationObserver(olho); obs.observe(R, { subtree: true, childList: true, characterData: true });
    var oe = function (ev) { var er = ev.error || ev.reason || {}; if (/telaMapa/.test(String(er.stack || ""))) return; pega("erro de JavaScript: " + (ev.message || er.message || er) + " · " + String(er.stack || "").split("\n").slice(1, 3).join(" ").replace(/\s+/g, " ").slice(0, 160)); };
    window.addEventListener("error", oe); window.addEventListener("unhandledrejection", oe);
    document.getElementById("st").textContent = "Abrindo o desafio do " + cod + "...";
    PALCO.paraTudo(); et.abrir(cod); await dorme(4000);
    for (var i = 0; i < 5; i++) {
      var b = R.querySelector("#btNovo") || R.querySelector(".etapa.atual") || [].slice.call(R.querySelectorAll("#btGo,#btT")).find(function (x) { return !x.disabled; });
      if (!b) break;
      r.passos.push((b.textContent || "").trim().slice(0, 30)); b.click();
      document.getElementById("st").textContent = "Desafio " + cod + ": cliquei em " + r.passos[r.passos.length - 1];
      await dorme(6000);
    }
    await dorme(6000); olho();
    var depois = await Excel.run(async function (ctx) { var w = ctx.workbook.worksheets; w.load("items/name"); await ctx.sync(); return w.items.map(function (x) { return x.name; }); });
    r.abas = depois.filter(function (x) { return antes.indexOf(x) < 0; });
    obs.disconnect(); window.removeEventListener("error", oe); window.removeEventListener("unhandledrejection", oe);
    PALCO.paraTudo(); RES.push(r);
  }
  function relDesafios() {
    var L = ["# AUTOTESTE PALCO · DESAFIOS (abrir e montar a 1ª fase) · ramo " + RAMO + " · " + new Date().toLocaleString("pt-BR"), ""];
    RES.forEach(function (r) {
      L.push("- " + r.enc + " · " + r.t + (r.erros.length || !r.abas.length ? "" : " · OK"));
      L.push("    - cliques: " + (r.passos.join(" → ") || "nenhum botão encontrado"));
      L.push("    - abas novas: " + (r.abas.join(", ") || "NENHUMA"));
      r.erros.forEach(function (e) { L.push("    - ERRO " + e); });
    });
    escreve(L.join("\n"));
  }
  async function rodaDesafios() {
    var lista = [].slice.call(document.querySelectorAll("#enc input:checked")).map(function (x) { return +x.value; });
    document.getElementById("btDes").disabled = true; RES = []; PALCO.registra = async function () { return true; };
    for (var i = 0; i < lista.length; i++) { try { await desafio(lista[i]); } catch (e) { RES.push({ enc: "E" + lista[i], t: "travou", erros: [e.message], passos: [], abas: [] }); } relDesafios(); }
    document.getElementById("st").textContent = "Terminou tudo (desafios). Copie o relatório abaixo e mande para o Claude.";
    document.getElementById("btDes").disabled = false;
  }
  // ---------- parte 3: resolve as fases dos desafios com a solução que o próprio módulo calcula (a mesma do PULAR)
  var TESTA = /DAR CORDA|LIGAR E TESTAR|ZARPAR|ENVASAR|CORTA|TOCAR|RONDA|CONFERIR/i, ENTRA = /^\W*(IR |ABRIR|ENTRAR|COMEÇAR)/i;
  function botao(re) { return [].slice.call(PALCO.R.querySelectorAll("button")).find(function (b) { return re.test(b.textContent.trim()); }); }
  function msgTela() { var m = [].slice.call(PALCO.R.querySelectorAll(".msg,[id=ms],[id=inst],[id=log]")).map(function (x) { return x.textContent.trim(); }).filter(Boolean).join(" | "); return m.replace(/\s+/g, " ").slice(0, 300); }
  async function resolve(n) {
    var cod = "E" + String(n).padStart(2, "0"), a = PALCO.CURSO[n - 1], R = PALCO.R, r = { enc: cod, t: "", fases: [], erros: [] }; RES.push(r);
    try { Object.keys(localStorage).forEach(function (k) { if (/^palco_(torre6|relogio7|orq8|mapa9|volta10|cores11|final12)_/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
    if (!PALCO.modulos[n]) { var js = await fetch(PALCO.BASE + "modulos/" + a.mod + "?v=" + Date.now()).then(function (x) { return x.text(); }); new Function("PALCO", js)(PALCO); }
    var et = PALCO.modulos[n].etapas.find(function (e) { return e.abrir && (e.id === "desafio" || /^Desafio/.test(e.t)); });
    if (!et) return; r.t = et.t; PALCO.teste.vivo = null;
    PALCO.paraTudo(); et.abrir(cod); await dorme(4000);
    for (var k = 1; k <= 7; k++) {
      var F = { k: k, ok: false, nota: "" };
      document.getElementById("st").textContent = "Resolvendo " + cod + " · fase " + k + " de 7";
      var mp = await ate(function () { return R.querySelectorAll(".etapa").length >= 7 ? R.querySelectorAll(".etapa") : null; }, 30000);
      if (!mp) { F.nota = "não achei o mapa das fases"; r.fases.push(F); break; }
      var el = mp[k - 1]; if (!/atual|feita/.test(el.className)) { F.nota = "fase trancada no mapa (" + el.className + ")"; r.fases.push(F); break; }
      el.click(); await dorme(2500);
      var go = await ate(function () { var b = botao(ENTRA); return b && !b.disabled ? b : null; }, 15000);
      if (!go) { F.nota = "não achei o botão de entrar na fase"; r.fases.push(F); break; }
      go.click();
      var tb = await ate(function () { return botao(TESTA); }, 40000);
      var V = PALCO.teste.vivo;
      if (!V) { F.nota = "o desafio não expôs a solução ao autoteste"; r.fases.push(F); break; }
      var tela = msgTela(); if (/Erro no Excel/.test(tela)) { F.nota = "ao montar: " + tela; r.fases.push(F); break; }
      try { await V.escreveSol(k); } catch (e) { F.nota = "erro ao escrever a solução: " + e.message; r.fases.push(F); break; }
      var t0 = Date.now(), ultimo = 0;
      while (Date.now() - t0 < (window.AT_LIM || 150000)) {
        var x = (V.st().fase || {})[k];
        if (x && x.venceu) { F.ok = true; F.falhas = x.falhas || 0; break; }
        var b = botao(TESTA); if (b && !b.disabled && Date.now() - ultimo > 9000) { ultimo = Date.now(); b.click(); }
        await dorme(800);
      }
      if (!F.ok) { var x2 = (V.st().fase || {})[k] || {}; F.falhas = x2.falhas || 0; F.nota = "o PALCO não deu a fase como vencida em 2,5 min" + (F.falhas ? " (" + F.falhas + " teste(s) com falha)" : "") + ". Tela: " + msgTela(); }
      else if (F.falhas) F.nota = "venceu, mas antes contou " + F.falhas + " falha(s)";
      r.fases.push(F); relResolve();
      var volta = await ate(function () { return botao(/◄ MAPA/) || botao(/MAPA/); }, 20000); if (volta) volta.click();
      await dorme(3000);
    }
    PALCO.paraTudo();
  }
  function relResolve() {
    var L = ["# AUTOTESTE PALCO · RESOLVER DESAFIOS (solução escrita pelo teste) · ramo " + RAMO + " · " + new Date().toLocaleString("pt-BR"), ""];
    RES.forEach(function (r) {
      var ok = r.fases.filter(function (f) { return f.ok; }).length;
      L.push("- " + r.enc + " · " + r.t + " · " + ok + " de 7 fases aceitas");
      r.fases.forEach(function (f) { L.push("    - fase " + f.k + ": " + (f.ok ? "OK" : "FALHOU") + (f.nota ? " · " + f.nota : "")); });
      r.erros.forEach(function (e) { L.push("    - ERRO " + e); });
    });
    escreve(L.join("\n"));
  }
  async function rodaResolver() {
    var lista = [].slice.call(document.querySelectorAll("#enc input:checked")).map(function (x) { return +x.value; }).filter(function (n) { return n >= 6 && n <= 11; });
    document.getElementById("btRes").disabled = true; RES = []; PALCO.teste = PALCO.teste || {}; PALCO.registra = async function () { return true; };
    var oc = window.confirm; window.confirm = function () { return true; };
    for (var i = 0; i < lista.length; i++) { try { await resolve(lista[i]); } catch (e) { RES.push({ enc: "E" + lista[i], t: "travou", fases: [], erros: [e.message] }); } relResolve(); }
    window.confirm = oc;
    document.getElementById("st").textContent = "Terminou tudo (resolver). Copie o relatório abaixo e mande para o Claude.";
    document.getElementById("btRes").disabled = false;
  }
  painel.innerHTML = '<b>AUTOTESTE DO MODO FANTASMA</b> · ramo ' + RAMO + '<div id="enc" style="margin:6px 0">' +
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return '<label style="margin-right:6px"><input type="checkbox" value="' + n + '"' + (n >= 3 ? " checked" : "") + '>E' + String(n).padStart(2, "0") + "</label>"; }).join("") +
    '</div><button id="btRoda">RODAR TESTE</button> <button id="btDes">TESTAR DESAFIOS</button> <button id="btRes">RESOLVER DESAFIOS (E06–E11)</button> <button id="btCopia">COPIAR RELATÓRIO</button><div id="st" style="margin:6px 0">Use uma pasta de trabalho nova. Não mexa na planilha enquanto roda (leva uns 30 a 40 minutos).</div>' +
    '<textarea id="saida" style="width:100%;height:160px;font-size:11px"></textarea>';
  document.getElementById("btRoda").onclick = function () { roda(); };
  document.getElementById("btDes").onclick = function () { rodaDesafios(); };
  document.getElementById("btRes").onclick = function () { rodaResolver(); };
  document.getElementById("btCopia").onclick = function () { var s = document.getElementById("saida"); s.select(); try { document.execCommand("copy"); document.getElementById("st").textContent = "Copiado."; } catch (e) {} };
  try { var velho = localStorage.getItem("palco_autoteste"); if (velho) escreve(velho); } catch (e) {}
  // carrega o PALCO por baixo (o mesmo do palco.yaml)
  (async function () {
    var css = await fetch(PAGES + "plataforma/app.css?v=" + Date.now()).then(function (r) { return r.text(); }); var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var js = await fetch(PAGES + "plataforma/app.js?v=" + Date.now()).then(function (r) { return r.text(); }); new Function(js)();
    var pend = lePendente();
    if (pend && pend.fila && pend.fila.length) {
      RES = pend.res || []; relatorio();
      document.getElementById("st").textContent = "O painel recarregou no meio do teste. Pulo o E" + String(pend.fila[0]).padStart(2, "0") + " e sigo em 5 s...";
      await dorme(5000); RES.push({ enc: "E" + String(pend.fila[0]).padStart(2, "0"), k: 0, t: "encontro interrompido", erros: ["o painel do Script Lab recarregou durante este encontro (encontro pulado)"] }); pend.fila.shift(); roda(pend.fila);
    }
  })();
})();
