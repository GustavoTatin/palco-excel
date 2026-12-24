// PALCO EXCEL · Encontro 21 · Power Query: importar, tratar e atualizar (motor comum: motor.js)
// Etapas: A receita e as colunas · Linhas, contas e tabelas juntas · Pista Ninja · Desafio · Reflexão
// A física da aula: a consulta é uma RECEITA. Você grava os passos uma vez; quando os dados mudam, Atualizar Tudo refaz a receita sozinho.
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["O que muda entre arrumar os dados à mão e gravar os passos numa consulta do Power Query?",
  "Para que serve Atualizar Tudo (Ctrl+Alt+F5)? O que acontece com os passos quando chegam dados novos?",
  "Na Pista Ninja, que etapa deu Error ou um resultado diferente do esperado? Como você descobriu, olhando as Etapas Aplicadas?",
  "Que planilha que chega toda semana no seu trabalho (ou num trabalho que você imagina) você transformaria numa consulta?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>21</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e21.json
var TREINO = {
  aquec1: { cod: 21, etapa: "aquec1", roteiro: "e21.json", blocos: ["receita", "colunas"], titulo: "A RECEITA E <span>AS COLUNAS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 21, etapa: "comando", roteiro: "e21.json", blocos: ["linhas", "criar", "juntar"], titulo: "LINHAS, CONTAS E <span>TABELAS JUNTAS</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>21</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[21] = {
  etapas: [
    { id: "aquec1", ic: "🍳", t: "Aquecimento · A receita e as colunas", d: "5 comandos novos, junto com o professor: trazer a tabela, atualizar, escolher colunas, corrigir tipos e padronizar nomes. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "🧑‍🍳", t: "Comandos · Linhas, contas e tabelas juntas", d: "9 comandos novos: filtrar, tirar repetidos, dividir coluna, coluna calculada e condicional, agrupar, pôr os meses em pé, empilhar e mesclar. Ver, fazer junto, fazer sozinho e decidir", min: 30, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Consultas", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e21_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "📬", t: "Desafio: O MALOTE DAS LOJAS", d: "7 fases + segredo · você grava a receita de cada malote no Power Query UMA vez, e o PALCO entrega os malotes do dia (manhã, tarde e noite) com mais linhas e sujeiras novas. Você só aperta Atualizar Tudo: se a receita não aguentar, o fechamento do dia sai errado", min: 70, abrir: extra("e21_malote.js", "O MALOTE <span>DAS LOJAS</span>") }]
};
