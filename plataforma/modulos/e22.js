// PALCO EXCEL · Encontro 22 · Funções financeiras e análise de hipóteses (motor comum: motor.js)
// Etapas: A parcela · Quanto, quando e se vale a pena · Pista Ninja · Desafio · Reflexão
// A física da aula: dinheiro tem DATA. R$ 1.000 hoje valem mais que R$ 1.000 daqui a um ano, e o sinal diz o sentido: o que entra no seu bolso é
// positivo, o que sai é negativo. Por isso a parcela de um empréstimo de 18.000 é =PGTO(taxa;n;-18000).
var R = PALCO.R, esc = PALCO.esc;

var PERG = ["Por que o valor financiado entra com sinal de menos no PGTO? O que o sinal quer dizer?",
  "Que erro aparece quando a taxa está ao ano e o prazo em meses? Como você percebe de cabeça que o resultado está absurdo?",
  "Na Pista Ninja, qual estação foi mais difícil: a do NPER, a da TAXA ou a do VPL? O que você mudou para acertar?",
  "Que decisão da sua vida (ou de um trabalho que você imagina) você testaria com Atingir Meta ou com uma Tabela de Dados?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>22</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e22.json
var TREINO = {
  aquec1: { cod: 22, etapa: "aquec1", roteiro: "e22.json", blocos: ["parcela"], titulo: "A <span>PARCELA</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 22, etapa: "comando", roteiro: "e22.json", blocos: ["tempo", "projeto", "hipoteses"], titulo: "QUANTO, QUANDO E SE <span>VALE A PENA</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>22</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[22] = {
  etapas: [
    { id: "aquec1", ic: "🏍️", t: "Aquecimento · A parcela", d: "3 comandos novos, junto com o professor: PGTO, taxa ao ano ou ao mês e quanto é juro. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "💳", t: "Comandos · Quanto, quando e se vale a pena", d: "10 comandos novos: VP, VF, NPER, TAXA, EFETIVA, VPL, TIR, Atingir Meta, Tabela de Dados e Cenários. Ver, fazer junto, fazer sozinho e decidir", min: 35, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Dinheiro no tempo", d: "24 obstáculos em 8 estações, 3 por estação", min: 40, abrir: usa(function (M, c) { M.pista(c, "e22_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🏦", t: "Desafio: O BALCÃO DA COOPERATIVA", d: "7 fases + segredo · você monta o simulador de cada balcão da Cooperativa Alto Tietê, e o PALCO manda a fila de cooperados: cada um chega com outro valor, outra taxa e outro prazo e lê a resposta do simulador. Sinal trocado, taxa ao ano sem dividir ou ano 0 dentro do VPL fazem o cooperado ir embora", min: 70, abrir: extra("e22_balcao.js", "O BALCÃO <span>DA COOPERATIVA</span>") }]
};
