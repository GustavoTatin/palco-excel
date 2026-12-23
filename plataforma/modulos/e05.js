// PALCO EXCEL · Encontro 05 · Fórmulas e operadores
// Etapas: Fazer contas · Escrever uma vez, montar certo · Achar o erro · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Qual a diferença entre digitar um número e escrever uma fórmula? Por que a muda de plástico não cresceu com a chuva?", "Em que momento os parênteses mudaram o resultado hoje?",
    "Na REFLORESTA, qual clareira pegou fogo (parênteses, a placa 007 que o & colou como 7, o ^1/2, o plástico, o ####)? Como você percebeu?", "Qual atalho de hoje você mais vai usar, e para quê?"];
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

// partes grandes em arquivos próprios, carregadas só quando o aluno entra nelas
var extras = {};
function extra(arq, titulo) {
  return function (c) {
    if (extras[arq]) { extras[arq](c); return; }
    R.innerHTML = PALCO.topo(titulo) + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/" + arq + "?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { extras[arq] = new Function("PALCO", js)(PALCO); extras[arq](c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e05.json
var TREINO = {
  aquec1: { cod: 5, etapa: "aquec1", roteiro: "e05.json", blocos: ["contas"], titulo: "FAZER <span>CONTAS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 5, etapa: "comando", roteiro: "e05.json", blocos: ["espalhar", "ajustar"], titulo: "ESCREVER UMA VEZ, <span>MONTAR CERTO</span>", maximo: 30, proxima: "a última parte dos comandos" },
  aquec2: { cod: 5, etapa: "aquec2", roteiro: "e05.json", blocos: ["consertar"], titulo: "ACHAR O <span>ERRO</span>", maximo: 3, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>05</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[5] = {
  etapas: [
    { id: "aquec1", ic: "⚡", t: "Aquecimento · Fazer contas", d: "2 comandos novos, junto com o professor: começar com = e usar o endereço no lugar do número. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🧮", t: "Comandos · Escrever uma vez, montar certo", d: "7 comandos novos: uma fórmula para a coluna, Ctrl+Enter, Alt+=, totais juntos, parênteses, potência e o &. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "aquec2", ic: "🔥", t: "Comandos, última parte · Achar o erro", d: "3 comandos novos: F2, mostrar fórmulas, ler #DIV/0! e #VALOR!. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec2") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Fórmulas", d: "24 obstáculos, 3 por comando", min: 45, abrir: extra("e05_pista.js", "PISTA <span>NINJA</span>") },
    { id: "desafio", ic: "🌳", t: "Desafio REFLORESTA: O DRONE COLIBRI", d: "7 fases · escreva a regra numa muda e espalhe com alça, Ctrl+D, Ctrl+Enter e Alt+=", min: 70, abrir: extra("e05_refloresta.js", "REFLORESTA <span>O DRONE COLIBRI</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
