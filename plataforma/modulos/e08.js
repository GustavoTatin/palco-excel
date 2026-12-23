// PALCO EXCEL · Encontro 08 · Operadores lógicos, SE e SE aninhado (motor comum: motor.js)
// Etapas: Perguntar ao Excel · Decidir com SE · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Explique com as suas palavras a diferença entre > e >=. Dê um exemplo do trabalho ou da escola em que trocar um pelo outro dá problema.",
  "Por que guardar o limite (meta, nota mínima) numa célula travada é melhor do que digitar o número dentro do SE?",
  "No SE dentro de SE, por que a ordem das condições importa? Use o exemplo das medalhas.",
  "Onde você usaria VERDADEIRO = 1 para contar ou somar alguma coisa de verdade?"];

// motor comum, carregado uma vez quando o aluno abre a primeira etapa
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>08</span>") + '<div class="msg">Carregando...</div>';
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
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e08.json
var TREINO = {
  aquec1: { cod: 8, etapa: "aquec1", roteiro: "e08.json", blocos: ["perguntar"], titulo: "PERGUNTAR AO <span>EXCEL</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 8, etapa: "comando", roteiro: "e08.json", blocos: ["decidir", "faixas"], titulo: "DECIDIR COM <span>SE</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>08</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[8] = {
  etapas: [
    { id: "aquec1", ic: "🎯", t: "Aquecimento · Perguntar ao Excel", d: "3 comandos novos, junto com o professor: maior e menor, igual e diferente, o valor da fronteira. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🚦", t: "Comandos · Decidir com SE", d: "7 comandos novos: SE, regra em célula, SE que faz conta, \"\" para ficar quieto, SE dentro de SE, VERDADEIRO vale 1 e a frase que muda. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · SE e lógica", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e08_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🎻", t: "Desafio A ORQUESTRA DE UMA PLANILHA SÓ", d: "7 fases ao vivo · reja a orquestra do coreto com comparações, SE, \"\", SE dentro de SE, $ e VERDADEIRO = 1", min: 70, abrir: extra("e08_orquestra.js", "A ORQUESTRA <span>DE UMA PLANILHA SÓ</span>") }]
};
