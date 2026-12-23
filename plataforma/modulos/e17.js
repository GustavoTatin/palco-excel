// PALCO EXCEL · Encontro 17 · Datas avançadas e dias úteis (motor comum: motor.js)
// Etapas: Dias úteis · Folgas, meses e semanas · Pista Ninja · Desafio · Reflexão
// A física da aula: data é um NÚMERO (dias desde 1900). DIATRABALHO conta N dias úteis DEPOIS do início (o início não conta; negativo conta para trás);
// DIATRABALHOTOTAL conta os dois extremos; o .INTL escolhe a folga por código (1 = sáb e dom, 11 = só domingo, 7 = sex e sáb) ou por texto de 7 dígitos
// começando na SEGUNDA (1 = folga): "0000011" = sábado e domingo. FIMMÊS(d;0) = último dia do mês; DATAM soma meses no calendário (31/01 + 1 = 28/02).
// Os valores esperados saem do calendário calculado aqui (mesma regra do Excel, conferida contra uma planilha de referência em 4.800 casos).
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Por que somar dias a uma data (C5+10) dá um prazo diferente do DIATRABALHO(C5;10)?",
  "Quando você usaria o código 11 e quando usaria um texto como \"1100000\" no DIATRABALHO.INTL?",
  "Na Pista Ninja, que prazo deu uma data errada na primeira tentativa? O que faltava na fórmula (feriados, folgas ou o dia de início)?",
  "No seu trabalho (ou num trabalho que você imagina), que prazo você calcularia em dias úteis e com que feriados?"];

// desafio em arquivo próprio, carregado só quando o aluno entra nele (como no E14, no E15 e no E16)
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
    R.innerHTML = PALCO.topo("ENCONTRO <span>17</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e17.json
var TREINO = {
  aquec1: { cod: 17, etapa: "aquec1", roteiro: "e17.json", blocos: ["uteis"], titulo: "DIAS <span>ÚTEIS</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 17, etapa: "comando", roteiro: "e17.json", blocos: ["folga", "meses"], titulo: "FOLGAS, MESES <span>E SEMANAS</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>17</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[17] = {
  etapas: [
    { id: "aquec1", ic: "⏱️", t: "Aquecimento · Dias úteis", d: "5 comandos novos, junto com o professor: DIATRABALHO, feriados, tarefa que puxa tarefa, contar para trás e DIATRABALHOTOTAL. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "📆", t: "Comandos · Folgas, meses e semanas", d: "6 comandos novos: trabalho no sábado, folga em qualquer dia, FIMMÊS, DATAM, DATADIF e a semana do ano. Ver, fazer junto, fazer sozinho e decidir", min: 20, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Prazos e calendários", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e17_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🏗️", t: "Desafio: A OBRA NO CALENDÁRIO", d: "7 semanas de obra + segredo · você monta o cronograma da Construtora Prumo e o PALCO desenha as barras do canteiro com as datas que as suas fórmulas dão. Toda semana mudam os prazos, os feriados e as folgas: se o cronograma não se redesenhar sozinho, a obra atrasa", min: 70, abrir: extra("e17_obra.js", "A OBRA <span>NO CALENDÁRIO</span>") }]
};
