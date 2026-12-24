// PALCO EXCEL · Encontro 10 · Datas e horas (motor comum: motor.js)
// Etapas: O tempo é número · Desmontar datas e contar horas · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Explique por que o Excel consegue somar 30 a uma data. O que é o número de série?",
  "Como você resolveu os turnos que viram a meia-noite? Por que a conta simples (saída − entrada) falha?",
  "Quando usar HOJE() e quando usar Ctrl+; ? Dê um exemplo de cada.",
  "Onde as contas × 1440 e × 24 aparecem no trabalho (cartão de ponto, ligações, hora extra)?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>10</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e10.json
var TREINO = {
  aquec1: { cod: 10, etapa: "aquec1", roteiro: "e10.json", blocos: ["numero"], titulo: "O TEMPO <span>É NÚMERO</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 10, etapa: "comando", roteiro: "e10.json", blocos: ["partes", "horas"], titulo: "DESMONTAR DATAS E <span>CONTAR HORAS</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>10</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[10] = {
  etapas: [
    { id: "aquec1", ic: "📅", t: "Aquecimento · O tempo é número", d: "3 comandos novos, junto com o professor: data menos data, somar dias, HOJE e Ctrl+;. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🗓️", t: "Comandos · Desmontar datas e contar horas", d: "5 comandos novos: dia, mês, ano e hora, DATA, dia da semana, vezes 24 e o turno que passa da meia-noite. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Datas e horas", d: "24 obstáculos, 3 por estação", min: 45, abrir: usa(function (M, c) { M.pista(c, "e10_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🌍", t: "Desafio A VOLTA AO MUNDO EM 80 DIAS", d: "7 fases · leve o Viajante de Londres a Londres numa fita de carimbos: DATA e o ano-espelho, dias + horas/24, MOD na meia-noite, × 1440 e × 24, domingo com DIA.DA.SEMANA e a linha de data", min: 70, abrir: extra("e10_volta.js", "A VOLTA AO MUNDO <span>EM 80 DIAS</span>") }]
};
