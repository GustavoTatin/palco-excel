// PALCO EXCEL · Encontro 18 · Texto, limpeza de dados e Preenchimento Relâmpago (motor comum: motor.js)
// Etapas: Limpar textos · Cortar e montar · Pista Ninja · Desafio · Reflexão
// A física da aula: texto é uma fila de caracteres numerados (o 1º é o 1). Cortar = dizer de onde e quantos; a posição de um separador
// (espaço, @, hífen) sai do LOCALIZAR. Atenção: o "=" do Excel ignora maiúsculas, por isso a conferência aqui é EXATA (letra por letra).
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Por que ESQUERDA(nome;5) funciona para um nome e erra para outro? O que o LOCALIZAR resolve?",
  "Quando você usaria o Preenchimento Relâmpago (Ctrl+E) e quando usaria uma fórmula para limpar os dados?",
  "Na Pista Ninja, que texto sujo deu mais trabalho para limpar? O que havia de diferente nele?",
  "No seu trabalho (ou num trabalho que você imagina), que cadastro chegaria sujo e que limpeza você faria primeiro?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E14 ao E17)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>18</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e18.json
var TREINO = {
  aquec1: { cod: 18, etapa: "aquec1", roteiro: "e18.json", blocos: ["limpar"], titulo: "LIMPAR <span>TEXTOS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 18, etapa: "comando", roteiro: "e18.json", blocos: ["cortar", "montar"], titulo: "CORTAR E <span>MONTAR</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>18</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[18] = {
  etapas: [
    { id: "aquec1", ic: "🧽", t: "Aquecimento · Limpar textos", d: "4 comandos novos, junto com o professor: ARRUMAR, maiúsculas, SUBSTITUIR e quantas vezes uma letra aparece. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "🧼", t: "Comandos · Cortar e montar", d: "8 comandos novos: começo, meio e fim, LOCALIZAR, TEXTODEPOIS e TEXTOANTES, juntar, VALOR, TEXTO e Ctrl+E. Ver, fazer junto, fazer sozinho e decidir", min: 30, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Textos e limpeza", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e18_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "📦", t: "Desafio: A TRIAGEM DA MADRUGADA", d: "7 fases + segredo · você monta a esteira de triagem do Expresso Andorinha e o PALCO despeja as cargas da noite: nomes sujos, códigos, e-mails e telefones de todo jeito. Se a esteira não limpar sozinha cada carga nova, o pacote cai no rejeito", min: 70, abrir: extra("e18_triagem.js", "A TRIAGEM <span>DA MADRUGADA</span>") }]
};
