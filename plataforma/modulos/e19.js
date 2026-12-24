// PALCO EXCEL · Encontro 19 · Pesquisa e referência (motor comum: motor.js)
// Etapas: Achar a posição · PROCX a fundo e endereços · Pista Ninja · Desafio · Reflexão
// A física da aula: toda busca é ENDEREÇO. CORRESP diz em que posição algo está; ÍNDICE vai até uma posição e devolve o que há lá.
// Separados, eles buscam para qualquer lado e em duas direções ao mesmo tempo.
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Por que ÍNDICE + CORRESP busca para a esquerda e o PROCV não?",
  "Numa tabela de faixas \"até\", por que o PROCX precisa do modo 1? O que aconteceria com o PROCV aproximado?",
  "Na Pista Ninja, que busca voltou com o item errado na primeira tentativa? O que a sua fórmula tinha de diferente?",
  "No seu trabalho (ou num trabalho que você imagina), que tabela você consultaria por linha E coluna ao mesmo tempo?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>19</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e19.json
var TREINO = {
  aquec1: { cod: 19, etapa: "aquec1", roteiro: "e19.json", blocos: ["posicao"], titulo: "ACHAR A <span>POSIÇÃO</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 19, etapa: "comando", roteiro: "e19.json", blocos: ["procx", "montar"], titulo: "PROCX A FUNDO <span>E ENDEREÇOS</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>19</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[19] = {
  etapas: [
    { id: "aquec1", ic: "🧭", t: "Aquecimento · Achar a posição", d: "4 comandos novos, junto com o professor: CORRESP, ÍNDICE, os dois juntos, linha e coluna. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "📍", t: "Comandos · PROCX a fundo e endereços", d: "6 comandos novos: próxima faixa, último da lista, pedaço da palavra, DESLOC, INDIRETO e ESCOLHER. Ver, fazer junto, fazer sozinho e decidir", min: 20, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Buscas e endereços", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e19_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🤖", t: "Desafio: O ROBÔ DO ARMAZÉM", d: "7 fases + segredo · você programa o endereçamento do robô do Armazém Bandeirante e o PALCO roda os pedidos do turno: a cada rodada o armazém é reabastecido e tudo muda de lugar. Se a sua busca errar o endereço, o robô volta com o item errado", min: 70, abrir: extra("e19_robo.js", "O ROBÔ <span>DO ARMAZÉM</span>") }]
};
