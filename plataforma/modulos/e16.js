// PALCO EXCEL · Encontro 16 · SOMASES, funções BD, Filtro Avançado e Subtotal (motor comum: motor.js)
// Etapas: Vários critérios · A grade e os totais prontos · Pista Ninja · Desafio · Reflexão
// A física da aula: SOMASES compara o texto INTEIRO; na grade de critérios das funções BD e do Filtro Avançado, texto quer dizer "COMEÇA COM"
// (Ana pega Anabela). Texto exato na grade: ="=Ana". Mesma linha = E; linhas diferentes = OU; linha vazia no intervalo = TODOS.
// O Filtro Avançado não tem API no Office.js: o PALCO confere o resultado copiado (e na demonstração escreve o resultado, explicando a caixa).
// O Subtotal é conferido pelas fórmulas SUBTOTAL que o comando Dados › Subtotal insere (cada total bate com o seu grupo e o geral não conta duas vezes).
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Qual a diferença entre o SOMASES e o BDSOMA quando o critério é o texto Ana? Por que isso importa?",
  "Na grade de critérios, o que muda quando você escreve as condições na mesma linha ou em linhas diferentes?",
  "Na Pista Ninja, que consulta deu o número errado na primeira tentativa? O que você mudou nos critérios para ela acertar?",
  "No seu trabalho (ou num trabalho que você imagina), que relatório você faria com Subtotal ou com uma grade de critérios?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E14 e no E15)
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
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>16</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e16.json
var TREINO = {
  aquec1: { cod: 16, etapa: "aquec1", roteiro: "e16.json", blocos: ["varios"], titulo: "VÁRIOS <span>CRITÉRIOS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 16, etapa: "comando", roteiro: "e16.json", blocos: ["grade", "pronto"], titulo: "A GRADE E <span>OS TOTAIS PRONTOS</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>16</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[16] = {
  etapas: [
    { id: "aquec1", ic: "🛒", t: "Aquecimento · Vários critérios", d: "2 comandos novos, junto com o professor: SOMASES, CONT.SES e MÉDIASES. Ver, fazer junto, fazer sozinho e decidir", min: 5, abrir: treina("aquec1") },
    { id: "comando", ic: "🗂️", t: "Comandos · A grade e os totais prontos", d: "7 comandos novos: BDSOMA, a família BD, OU em linhas, texto exato, BDEXTRAIR, Filtro Avançado e Subtotal. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Consultas e totais", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e16_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🔭", t: "Desafio: O CÉU SOB ENCOMENDA", d: "7 noites + segredo · você monta as consultas do Observatório da Serra e o céu acende o grupo de estrelas que elas descrevem. Toda noite o céu gira: se a consulta não aguentar, a escola vê a estrela errada", min: 70, abrir: extra("e16_ceu.js", "O CÉU <span>SOB ENCOMENDA</span>") }]
};
