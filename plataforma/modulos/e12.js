// PALCO EXCEL · Encontro 12 · Gráficos e minigráficos (motor comum: motor.js)
// Etapas: Criar um gráfico · O gráfico certo, sem mentir · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Para cada pergunta, qual gráfico você escolheria e por quê: comparar vendas de lojas; mostrar a temperatura no ano; mostrar as partes de um orçamento.",
  "O que muda quando você alterna linha/coluna? Como você decide o que vai ser a série?",
  "Como um gráfico pode enganar? Conte como você consertou o gráfico que mentia.",
  "Por que um gráfico ligado aos dados é melhor do que a imagem de um gráfico?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>12</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e12.json
var TREINO = {
  aquec1: { cod: 12, etapa: "aquec1", roteiro: "e12.json", blocos: ["nascer"], titulo: "CRIAR UM <span>GRÁFICO</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 12, etapa: "comando", roteiro: "e12.json", blocos: ["tipo", "ajustar"], titulo: "O GRÁFICO CERTO, <span>SEM MENTIR</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>12</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[12] = {
  etapas: [
    { id: "aquec1", ic: "📊", t: "Aquecimento · Criar um gráfico", d: "2 comandos novos, junto com o professor: um gráfico em um segundo e só as colunas que interessam. Ver, fazer junto, fazer sozinho e decidir", min: 5, abrir: treina("aquec1") },
    { id: "comando", ic: "📊", t: "Comandos · O gráfico certo, sem mentir", d: "10 comandos novos: linhas, pizza, barras, dispersão, empilhado, trocar séries, mudar os dados, título e números, eixo honesto e minigráfico. Ver, fazer junto, fazer sozinho e decidir", min: 35, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Gráficos", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e12_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "📺", t: "Desafio A FINAL AO VIVO", d: "7 fases · dirija a arte da transmissão da final de futsal: colunas com Ctrl, linhas com o minuto no eixo, pizza sem o TOTAL, barras com o 1º no topo, Alternar Linha/Coluna, dispersão com o X certo e o Canal Rival", min: 70, abrir: extra("e12_final.js", "A FINAL <span>AO VIVO</span>") }]
};
