// PALCO EXCEL · Encontro 11 · PROCV, PROCH, PROCX e validação de dados (motor comum: motor.js)
// Etapas: Achar na tabela · PROCX e entrada sem erro · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Explique a diferença entre a busca EXATA e a APROXIMADA do PROCV. Quando a aproximada é a certa?",
  "Por que travar a tabela com $ antes de copiar o PROCV? O que acontece se não travar?",
  "O que o PROCX faz que o PROCV não faz? Dê um exemplo.",
  "Como a validação de dados (lista, número, data) evita erros numa planilha do trabalho?"];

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
function usa(f) {
  return function (c) {
    if (PALCO.motor) return f(PALCO.motor, c);
    R.innerHTML = PALCO.topo("ENCONTRO <span>11</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e11.json
var TREINO = {
  aquec1: { cod: 11, etapa: "aquec1", roteiro: "e11.json", blocos: ["procv"], titulo: "ACHAR NA <span>TABELA</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 11, etapa: "comando", roteiro: "e11.json", blocos: ["procx", "validar"], titulo: "PROCX E ENTRADA <span>SEM ERRO</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>11</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[11] = {
  etapas: [
    { id: "aquec1", ic: "🔎", t: "Aquecimento · Achar na tabela", d: "4 comandos novos, junto com o professor: PROCV, PROCV que desce sem quebrar, por faixa e PROCH. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "🔍", t: "Comandos · PROCX e entrada sem erro", d: "6 comandos novos: buscar para qualquer lado, quando não acha, várias colunas, lista para escolher, só o que pode e escolher para ver o resultado. Ver, fazer junto, fazer sozinho e decidir", min: 20, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Busca e validação", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e11_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🎨", t: "Desafio O LABORATÓRIO DE CORES", d: "7 fases · envase as latas de uma fábrica de tintas buscando no catálogo: PROCV exato, coluna certa e $, faixas com o aproximado, PROCH na cartela deitada, PROCX com \"SOB ENCOMENDA\", validação contra o Estagiário e a cartela da cliente em lista suspensa", min: 70, abrir: extra("e11_cores.js", "O LABORATÓRIO <span>DE CORES</span>") }]
};
