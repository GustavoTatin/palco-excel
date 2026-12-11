// PALCO EXCEL · Tela do professor: desempenho da turma e nota pelas insígnias.
// Carregado sob demanda pelo app.js, só para as contas livres (ZéRuela). Os dados vêm do Apps Script "PALCO NOTAS", que exige a senha do professor.
// Nenhum dado de aluno fica neste arquivo: tudo vem do servidor na hora.
var P = PALCO, esc = P.esc, CURSO = P.CURSO;

// Regra da nota (decidida pelo professor em 11/12/2026): nota = 10 × insígnias conquistadas ÷ insígnias possíveis
// nos encontros contados. O metal (latão a ouro) aparece na tela, mas não muda a nota.
var MIN_NOTA_OK = 6;   // abaixo disso a nota aparece em vermelho

var D = P.prof = P.prof || { de: 3, ate: 0, alunos: null, ordem: "nome", aberto: null };
var METAL = ["#A8925A", "#B8733A", "#B8C3CC", "#E2B33C"];   // latão, bronze, prata, ouro
var NOME_METAL = ["Latão", "Bronze", "Prata", "Ouro"];

function cod(n) { return "E" + String(n).padStart(2, "0"); }
function ativos() { return CURSO.filter(function (a) { return a.mod; }); }
function num(x) { return Math.round(x * 10) / 10; }
function virg(x) { return num(x).toFixed(1).replace(".", ","); }

// resumo de um aluno entre os encontros de..ate
function resumo(prog) {
  var o = { ins: 0, insT: 0, est: 0, estT: 0, porE: {} };
  ativos().forEach(function (a) {
    if (a.n < D.de || a.n > D.ate) return;
    var e = { ins: 0, est: 0, tot: a.et, itens: [] };
    Object.keys(prog || {}).forEach(function (k) {
      var p = prog[k], s = k.split("/");
      if (parseInt(String(s[0]).replace(/\D/g, ""), 10) !== a.n || !p || !p.concluida) return;
      var est = Math.max(0, Math.min(3, Number(p.estrelas) || 0));
      e.itens.push({ id: s[1], est: est, pontos: p.pontos, quando: p.quando });
    });
    e.ins = Math.min(e.itens.length, a.et);
    e.est = e.itens.map(function (i) { return i.est; }).sort(function (x, y) { return y - x; }).slice(0, a.et).reduce(function (s, x) { return s + x; }, 0);
    o.porE[a.n] = e; o.ins += e.ins; o.insT += a.et; o.est += e.est; o.estT += 3 * a.et;
  });
  o.nota = o.insT ? 10 * o.ins / o.insT : 0;
  return o;
}

function css() {
  if (document.getElementById("profCss")) return;
  var s = document.createElement("style"); s.id = "profCss";
  s.textContent =
    ".prf-barra{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 12px}.prf-barra select{padding:8px;border-radius:8px;background:var(--navy);color:var(--creme);border:1px solid var(--azul)}" +
    ".prf-barra button{flex:0 0 auto;padding:8px 12px}.prf-regra{font-size:12px;opacity:.8;margin:-4px 0 10px}" +
    ".prf-wrap{overflow:auto;max-height:62vh;border:1px solid var(--azul);border-radius:10px}" +
    ".prf{border-collapse:collapse;width:100%;font-size:12px}.prf th,.prf td{padding:6px 7px;border-bottom:1px solid var(--azul);text-align:center;white-space:nowrap}" +
    ".prf th{position:sticky;top:0;background:var(--navy2);color:var(--ouro);cursor:pointer;font-size:11px;letter-spacing:1px}.prf td:first-child,.prf th:first-child{text-align:left;position:sticky;left:0;background:var(--navy2)}" +
    ".prf tr.al{cursor:pointer}.prf tr.al:hover td{background:#1C2128}.prf .cel{display:inline-block;min-width:30px;padding:2px 4px;border-radius:6px;color:#14202E;font-weight:700}" +
    ".prf .cel.vz{background:transparent;color:var(--creme);opacity:.35;font-weight:400}.prf .nota{font-size:15px;font-weight:800;color:var(--verde)}.prf .nota.baixa{color:var(--verm)}" +
    ".prf tr.det td{background:var(--navy);white-space:normal;text-align:left;font-size:12px}.prf .pin{display:inline-block;margin:2px 4px 2px 0;padding:2px 6px;border-radius:10px;color:#14202E;font-weight:600}" +
    ".prf-leg{font-size:11px;opacity:.8;margin-top:8px}.prf-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin:0 3px 0 8px;vertical-align:middle}";
  document.head.appendChild(s);
}

// servidor próprio da tela do professor (Apps Script "PALCO NOTAS", separado da API dos alunos); a senha não fica aqui
var NOTAS_API = "https://script.google.com/macros/s/AKfycbwZj6WD5K6trB8PkaOTkH1x76OzIn7Ir0-RJ_cofZ4Q1-2qlY6lMrRnUdStKHhEM6rGmw/exec";

async function abrir() {
  css(); P.paraTudo();
  if (!NOTAS_API) return erro("O servidor de notas (PALCO NOTAS) ainda não foi publicado.");
  var senha = ""; try { senha = sessionStorage.getItem("palco_prof") || ""; } catch (e) {}
  if (!senha) return pedeSenha();
  P.R.innerHTML = P.topo("PALCO <span>EXCEL</span>") + '<div class="msg">Buscando a turma...</div>';
  P.ligaSair();
  var j;
  try { j = await fetch(NOTAS_API, { method: "POST", body: JSON.stringify({ senha: senha }) }).then(function (r) { return r.json(); }); }
  catch (e) { return erro("Sem conexão com o servidor de notas. (" + e.message + ")"); }
  if (!j || !j.ok) { try { sessionStorage.removeItem("palco_prof"); } catch (e) {} return pedeSenha((j && j.erro) || "Não deu para buscar a turma."); }
  D.alunos = (j.alunos || []).filter(function (a) { return ["zruela", "zeruela"].indexOf(String(a.usuario).normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase()) < 0; });
  if (!D.ate) {   // padrão: até o último encontro em que alguém concluiu alguma etapa
    var ult = 0;
    D.alunos.forEach(function (a) { Object.keys(a.progresso || {}).forEach(function (k) { var n = parseInt(k.split("/")[0].replace(/\D/g, ""), 10) || 0; if (a.progresso[k] && a.progresso[k].concluida && n > ult) ult = n; }); });
    D.ate = Math.max(D.de, Math.min(ult || ativos().slice(-1)[0].n, ativos().slice(-1)[0].n));
  }
  desenha();
}
function pedeSenha(msg) {
  P.R.innerHTML = P.topo("PALCO <span>EXCEL</span>") + '<div class="caixa"><div class="etiq">Professor · notas da turma</div><label>SENHA DO PROFESSOR</label>' +
    '<input id="prfSenha" type="password" maxlength="40"><div class="linha"><button id="prfOk">ENTRAR</button><button class="sec" id="prfMapa">◄ MAPA</button></div>' +
    (msg ? '<div class="msg erro">' + esc(msg) + "</div>" : "") + "</div>";
  P.ligaSair();
  var i = document.getElementById("prfSenha"); i.focus();
  function vai() { try { sessionStorage.setItem("palco_prof", i.value); } catch (e) {} abrir(); }
  document.getElementById("prfOk").onclick = vai;
  i.onkeydown = function (e) { if (e.key === "Enter") vai(); };
  document.getElementById("prfMapa").onclick = function () { P.telaMapa(); };
}
function erro(t) {
  P.R.innerHTML = P.topo("PALCO <span>EXCEL</span>") + '<div class="msg erro">' + esc(t) + '</div><div class="linha"><button class="sec" id="prfMapa">◄ MAPA DO CURSO</button></div>';
  P.ligaSair(); document.getElementById("prfMapa").onclick = function () { P.telaMapa(); };
}

function linhas() {
  var l = D.alunos.map(function (a) { return { u: a.usuario, nome: a.nome || a.usuario, r: resumo(a.progresso) }; });
  l.sort(function (x, y) { return D.ordem === "nota" ? y.r.nota - x.r.nota : String(x.nome).localeCompare(String(y.nome), "pt-BR"); });
  return l;
}
function opcoes(sel) { return ativos().map(function (a) { return '<option value="' + a.n + '"' + (a.n === sel ? " selected" : "") + ">" + cod(a.n) + "</option>"; }).join(""); }
function corCel(e) { if (!e.ins) return ""; return "background:" + METAL[Math.round(e.est / e.ins)]; }

function desenha() {
  var L = linhas(), encs = ativos().filter(function (a) { return a.n >= D.de && a.n <= D.ate; });
  var media = L.length ? L.reduce(function (s, x) { return s + x.r.nota; }, 0) / L.length : 0;
  var h = P.topo("PALCO <span>EXCEL</span>") +
    '<div class="etiq">Professor · desempenho da turma</div><h2>Notas pelas insígnias</h2>' +
    '<div class="prf-barra">Contar de <select id="prfDe">' + opcoes(D.de) + '</select> até <select id="prfAte">' + opcoes(D.ate) + "</select>" +
    '<button class="sec" id="prfAtu" title="Buscar de novo no servidor">⟳ Atualizar</button><button id="prfXls">Levar para a planilha</button><button class="sec" id="prfMapa">◄ Mapa</button></div>' +
    '<div class="prf-regra">Nota = 10 × insígnias conquistadas ÷ insígnias possíveis (o metal não conta). ' + L.length + " alunos · média " + virg(media) + ". Clique num aluno para ver as insígnias.</div>" +
    '<div class="prf-wrap"><table class="prf"><thead><tr><th data-o="nome">Aluno</th>' +
    encs.map(function (a) { return '<th title="' + esc(a.t) + '">' + cod(a.n) + "</th>"; }).join("") +
    '<th>Insígnias</th><th>Estrelas</th><th data-o="nota">Nota ▾</th></tr></thead><tbody>';
  L.forEach(function (x) {
    h += '<tr class="al" data-u="' + esc(x.u) + '"><td><b>' + esc(x.nome) + "</b>" + (x.nome !== x.u ? ' <small style="opacity:.6">' + esc(x.u) + "</small>" : "") + "</td>" +
      encs.map(function (a) { var e = x.r.porE[a.n]; return '<td><span class="cel' + (e.ins ? "" : " vz") + '" style="' + corCel(e) + '">' + e.ins + "/" + e.tot + "</span></td>"; }).join("") +
      "<td>" + x.r.ins + "/" + x.r.insT + "</td><td>" + x.r.est + "/" + x.r.estT + '</td><td><span class="nota' + (x.r.nota < MIN_NOTA_OK ? " baixa" : "") + '">' + virg(x.r.nota) + "</span></td></tr>";
    if (D.aberto === x.u) h += '<tr class="det"><td colspan="' + (encs.length + 4) + '">' + detalhe(x, encs) + "</td></tr>";
  });
  if (!L.length) h += '<tr><td colspan="' + (encs.length + 4) + '">Nenhum aluno cadastrado ainda.</td></tr>';
  h += "</tbody></table></div>" + '<div class="prf-leg">Cor = metal médio do encontro:' + NOME_METAL.map(function (m, i) { return '<i style="background:' + METAL[i] + '"></i>' + m; }).join("") + '</div><div id="prfMsg" class="msg" style="display:none"></div>';
  P.R.innerHTML = h; P.ligaSair();
  var $ = function (id) { return document.getElementById(id); };
  $("prfDe").onchange = function () { D.de = +this.value; if (D.ate < D.de) D.ate = D.de; desenha(); };
  $("prfAte").onchange = function () { D.ate = +this.value; if (D.de > D.ate) D.de = D.ate; desenha(); };
  $("prfAtu").onclick = abrir;
  $("prfMapa").onclick = function () { P.telaMapa(); };
  $("prfXls").onclick = function () { planilha(L, encs); };
  P.R.querySelectorAll(".prf th[data-o]").forEach(function (t) { t.onclick = function () { D.ordem = t.dataset.o; desenha(); }; });
  P.R.querySelectorAll(".prf tr.al").forEach(function (t) { t.onclick = function () { D.aberto = D.aberto === t.dataset.u ? null : t.dataset.u; desenha(); }; });
}
function detalhe(x, encs) {
  return encs.map(function (a) {
    var e = x.r.porE[a.n];
    var pins = e.itens.map(function (i) { return '<span class="pin" style="background:' + METAL[i.est] + '" title="' + NOME_METAL[i.est] + (i.pontos != null ? " · " + esc(i.pontos) + " pts" : "") + '">' + esc(i.id) + " " + "★".repeat(i.est) + "</span>"; }).join("");
    return "<div><b>" + cod(a.n) + "</b> " + (pins || '<span style="opacity:.5">nenhuma insígnia</span>') + "</div>";
  }).join("");
}

// escreve a tabela numa aba "NOTAS PALCO" da pasta aberta (fica só no computador do professor)
async function planilha(L, encs) {
  var m = document.getElementById("prfMsg"); m.style.display = ""; m.className = "msg"; m.textContent = "Escrevendo a aba NOTAS PALCO...";
  var cab = ["Aluno", "Usuário"].concat(encs.map(function (a) { return cod(a.n); })).concat(["Insígnias", "Possíveis", "Estrelas", "Máximo", "Nota"]);
  var lin = L.map(function (x) {
    return [x.nome, x.u].concat(encs.map(function (a) { var e = x.r.porE[a.n]; return e.ins + "/" + e.tot; })).concat([x.r.ins, x.r.insT, x.r.est, x.r.estT, num(x.r.nota)]);
  });
  try {
    await P.aba("NOTAS PALCO");
    await Excel.run(async function (ctx) {
      var ws = ctx.workbook.worksheets.getItem("NOTAS PALCO");
      ws.getRange("A1").values = [["Notas pelas insígnias · " + cod(D.de) + " a " + cod(D.ate) + " · " + new Date().toLocaleString("pt-BR")]];
      ws.getRange("A1").format.font.bold = true;
      var r = ws.getRangeByIndexes(2, 0, lin.length + 1, cab.length);
      r.values = [cab].concat(lin);
      var c = ws.getRangeByIndexes(2, 0, 1, cab.length); c.format.font.bold = true; c.format.fill.color = "#D9A441";
      if (lin.length) ws.getRangeByIndexes(3, cab.length - 1, lin.length, 1).numberFormat = lin.map(function () { return ["0,0"]; });
      r.format.autofitColumns();
      await ctx.sync();
    });
    m.className = "msg ok"; m.textContent = "Pronto: aba NOTAS PALCO criada com " + lin.length + " alunos.";
  } catch (e) { m.className = "msg erro"; m.textContent = "Não consegui escrever na planilha: " + e.message; }
}

P.professor = { abrir: abrir, resumo: resumo };
