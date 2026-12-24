// PALCO EXCEL · Encontro 15 · Lógica avançada, erros e auditoria (motor comum: motor.js)
// Etapas: Juntar perguntas · Escolher, tratar e auditar · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Qual a diferença entre E e OU? Dê um exemplo do seu dia a dia em que você usaria cada uma.",
  "Por que o SENÃODISP é mais seguro que o SEERRO quando a busca é um PROCX? O que o SEERRO pode esconder de você?",
  "Na Pista Ninja, qual fórmula com defeito foi a mais difícil de achar? Que ferramenta (Ctrl+', Rastrear Precedentes, Avaliar Fórmula) mostrou o defeito?",
  "Uma planilha herdada de outra pessoa chegou para você no trabalho. O que você confere antes de confiar nos números dela?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E14)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>15</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e15.json
var TREINO = {
  aquec1: { cod: 15, etapa: "aquec1", roteiro: "e15.json", blocos: ["juntar"], titulo: "JUNTAR <span>PERGUNTAS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 15, etapa: "comando", roteiro: "e15.json", blocos: ["escolher", "tratar", "auditar"], titulo: "ESCOLHER, TRATAR <span>E AUDITAR</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>15</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[15] = {
  etapas: [
    { id: "aquec1", ic: "✈️", t: "Aquecimento · Juntar perguntas", d: "5 comandos novos, junto com o professor: E, OU, NÃO, E e OU dentro do SE, XOU. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "🛩️", t: "Comandos · Escolher, tratar e auditar", d: "7 comandos novos: SES, PARÂMETRO, SEERRO, SENÃODISP, número digitado, passo a passo e a conta que soma a si mesma. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Lógica e erros", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e15_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "✈️", t: "Desafio: O VOO DE TESTE", d: "7 voos + segredo · você audita e conserta o computador de bordo que o Seu Dirceu deixou com defeito. A cada voo o PALCO mexe nos sensores e no manual da torre: se o painel errar, o Andorinha não completa o voo", min: 70, abrir: extra("e15_voo.js", "O VOO <span>DE TESTE</span>") }]
};
