// PALCO EXCEL · Encontro 09 · SOMASE, CONT.SE, MÉDIASE e formatação condicional (motor comum: motor.js)
// Etapas: Contar com critério · Somar e deixar pintar · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Quando usar CONT.SE e quando usar SOMASE? Dê um exemplo de cada no seu dia a dia ou no trabalho.",
  "Por que é melhor deixar o critério numa célula (ou montado com &) do que escrito dentro da fórmula?",
  "Que formatação condicional (realce, barras, cores ou ícones) você usaria para mostrar um problema a um chefe? Por quê?",
  "O que o ÚNICO + CLASSIFICAR resolveu hoje que antes você faria à mão?"];

function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>09</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}
// desafio em arquivo próprio, carregado só quando o aluno entra nele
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
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e09.json
var TREINO = {
  aquec1: { cod: 9, etapa: "aquec1", roteiro: "e09.json", blocos: ["contar"], titulo: "CONTAR COM <span>CRITÉRIO</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 9, etapa: "comando", roteiro: "e09.json", blocos: ["somar", "cores"], titulo: "SOMAR E <span>DEIXAR PINTAR</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>09</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[9] = {
  etapas: [
    { id: "aquec1", ic: "🔦", t: "Aquecimento · Contar com critério", d: "3 comandos novos, junto com o professor: CONT.SE, contar acima de um valor e um pedaço do texto com * e ?. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🔎", t: "Comandos · Somar e deixar pintar", d: "7 comandos novos: SOMASE, resumo por região, \">\"&célula, MÉDIASE, ÚNICO, pintar pela regra, barras, cores e ícones. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Critérios e cores", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e09_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "💧", t: "Desafio O MAPA DA ÁGUA", d: "7 camadas · desenhe o mapa de Nova Lagoa com CONT.SE, SOMASE, MÉDIASE, critério na célula, & e curingas, e a formatação condicional que se repinta sozinha", min: 70, abrir: extra("e09_mapa.js", "O MAPA <span>DA ÁGUA</span>") }]
};
