// PALCO EXCEL · Encontro 20 · Matrizes dinâmicas, LET e LAMBDA (motor comum: motor.js)
// Etapas: Pôr em ordem · Escolher, juntar, dar nome · Pista Ninja · Desafio · Reflexão
// A física da aula: UMA fórmula, o resultado inteiro. Ela DERRAMA nas células de baixo e do lado, e cresce ou encolhe sozinha quando os dados mudam.
// Conferência das fórmulas que derramam: a célula-âncora tem a fórmula e a área derramada (getSpillingToRangeOrNullObject) tem o tamanho e os valores certos.
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["O que muda quando UMA fórmula derrama o resultado inteiro, em vez de você copiar uma fórmula em cada célula?",
  "Para que serve o 3º argumento do FILTRO? O que aconteceria sem ele num dia sem partidas?",
  "Na Pista Ninja, que fórmula deu #DESPEJAR! ou o resultado do tamanho errado? O que você mudou?",
  "Que conta do seu trabalho (ou de um trabalho que você imagina) você transformaria numa LAMBDA com nome?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>20</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e20.json
var TREINO = {
  aquec1: { cod: 20, etapa: "aquec1", roteiro: "e20.json", blocos: ["ordem"], titulo: "PÔR EM <span>ORDEM</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 20, etapa: "comando", roteiro: "e20.json", blocos: ["escolha", "pecas"], titulo: "ESCOLHER, JUNTAR, <span>DAR NOME</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>20</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[20] = {
  etapas: [
    { id: "aquec1", ic: "🌊", t: "Aquecimento · Pôr em ordem", d: "3 comandos novos, junto com o professor: SEQUÊNCIA, CLASSIFICAR e CLASSIFICARPOR. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🎫", t: "Comandos · Escolher, juntar, dar nome", d: "8 comandos novos: FILTRO, FILTRO com E e com OU, ÚNICO, D3#, EMPILHARV, SOMARPRODUTO, LET e LAMBDA. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Matrizes que derramam", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e20_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚏", t: "Desafio: O PAINEL DA RODOVIÁRIA", d: "7 fases + segredo · você programa os letreiros da Rodoviária Alto Tietê com UMA fórmula cada, e o PALCO troca a grade do dia a cada rodada: o letreiro tem que crescer, encolher e se reordenar sozinho. Se a fórmula travar no tamanho ou na ordem, o painel mostra a partida errada", min: 70, abrir: extra("e20_painel.js", "O PAINEL <span>DA RODOVIÁRIA</span>") }]
};
