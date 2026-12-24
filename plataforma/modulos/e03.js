// PALCO EXCEL · Encontro 03 · Preenchimento, colar especial, classificação e filtro
// Etapas: Encher colunas · Colar certo e consertar listas · Organizar a lista · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Qual comando de hoje você mais vai usar no dia a dia? Por quê?", "Em que momento você precisou PENSAR antes de usar um comando?",
    "Por que a ordem das operações mudou o resultado no TESSELAS?", "O que você ainda quer treinar mais?"];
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
}

// a Pista Ninja mora em outro arquivo (e03_pista.js), carregado só quando o aluno entra nela
var pistaFn = null;
function abrePista(c) {
  if (pistaFn) { pistaFn(c); return; }
  R.innerHTML = PALCO.topo("PISTA <span>NINJA</span>") + '<div class="msg">Carregando a pista...</div>';
  fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/e03_pista.js?v=" + Date.now()).then(function (r) { return r.text(); })
    .then(function (js) { pistaFn = new Function("PALCO", js)(PALCO); pistaFn(c); })
    .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar a pista: ' + esc(e.message) + "</div>"; });
}

// o Desafio TESSELAS também mora em arquivo próprio (e03_tesselas.js)
var tessFn = null;
function abreTesselas(c) {
  if (tessFn) { tessFn(c); return; }
  R.innerHTML = PALCO.topo("TESSELAS") + '<div class="msg">Abrindo o museu...</div>';
  fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/e03_tesselas.js?v=" + Date.now()).then(function (r) { return r.text(); })
    .then(function (js) { tessFn = new Function("PALCO", js)(PALCO); tessFn(c); })
    .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui abrir o desafio: ' + esc(e.message) + "</div>"; });
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e03.json
var TREINO = {
  aquec1: { cod: 3, etapa: "aquec1", roteiro: "e03.json", blocos: ["encher"], titulo: "ENCHER <span>COLUNAS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 3, etapa: "comando", roteiro: "e03.json", blocos: ["colar", "buracos"], titulo: "COLAR CERTO E <span>CONSERTAR LISTAS</span>", maximo: 30, proxima: "a última parte dos comandos" },
  aquec2: { cod: 3, etapa: "aquec2", roteiro: "e03.json", blocos: ["ordem"], titulo: "ORGANIZAR A <span>LISTA</span>", maximo: 3, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>03</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[3] = {
  etapas: [
    { id: "aquec1", ic: "⏱️", t: "Aquecimento · Encher colunas", d: "3 comandos novos, junto com o professor: duplo clique na alça, Ctrl+D, séries de dias úteis e de meses. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🎩", t: "Comandos · Colar certo e consertar listas", d: "6 comandos novos: transpor, colar valores, fazer conta ao colar, completar vazios, tirar linhas vazias e remover repetidos. Ver, fazer junto, fazer sozinho e decidir", min: 20, abrir: treina("comando") },
    { id: "aquec2", ic: "⚡", t: "Comandos, última parte · Organizar a lista", d: "5 comandos novos: classificar por uma e por duas colunas, pelo calendário e filtrar. Ver, fazer junto, fazer sozinho e decidir", min: 20, abrir: treina("aquec2") },
    { id: "pista", ic: "🥷", t: "Pista Ninja", d: "24 obstáculos, 3 por comando", min: 45, abrir: abrePista },
    { id: "tesselas", ic: "🧩", t: "Desafio TESSELAS", d: "7 salas do museu para restaurar", min: 70, abrir: abreTesselas },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
