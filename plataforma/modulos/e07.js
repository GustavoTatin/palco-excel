// PALCO EXCEL · Encontro 07 · Funções matemáticas e estatísticas
// Etapas: Resumir uma lista · Contar e arredondar · Contas que dão a volta · Pista Ninja · Desafio · Reflexão
// (o marco 1 de velocidade abre a aula fora do PALCO, pelo arquivo do Desafio de Velocidade)
var R = PALCO.R, esc = PALCO.esc;

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Explique com as suas palavras quando usar MÉDIA e quando usar MED. Dê um exemplo da sua vida ou do trabalho.",
    "No RELÓGIO DA ESTAÇÃO, qual peça quase deixou a torre errada (palhetas, sino, catraca, corda, calendário, lua, telégrafo, carrossel ou contagem)? Como você percebeu olhando a máquina?",
    "Qual a diferença entre ARREDONDAR o valor e FORMATAR com menos casas? Quando isso muda o resultado de uma conta?",
    "Para que serve o MOD? Cite dois ciclos do dia a dia que ele resolve."];
  var h = PALCO.topo("REFLEXÃO") + '<div class="caixa entra">';
  perg.forEach(function (p, i) { h += "<label>" + esc(p) + '</label><textarea id="r' + i + '"></textarea>'; });
  h += '<div class="linha"><button id="btOk">ENVIAR</button><button class="sec" id="btV">VOLTAR</button></div><div id="m" class="msg" style="display:none"></div></div>';
  R.innerHTML = h; PALCO.ligaSair();
  document.getElementById("btV").onclick = PALCO.voltar;
  document.getElementById("btOk").onclick = async function () {
    var resp = perg.map(function (p, i) { return document.getElementById("r" + i).value.trim(); });
    var m = document.getElementById("m"); m.style.display = "";
    if (resp.some(function (x) { return x.length < 5; })) { m.className = "msg erro"; m.textContent = "Responda todas as perguntas com pelo menos uma frase."; return; }
    m.className = "msg"; m.textContent = "Enviando...";
    var ok = await PALCO.registra(c, "reflexao", { concluida: true, estrelas: 0, tempo_s: 0, detalhes: { respostas: resp } });
    m.className = "msg " + (ok ? "ok" : "erro"); m.textContent = ok ? "Reflexão enviada. Bom trabalho hoje!" : "Guardada para enviar depois.";
    setTimeout(PALCO.voltar, 1300);
  };
}

// partes grandes em arquivos próprios, carregadas só quando o aluno entra nelas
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

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e07.json
var TREINO = {
  aquec1: { cod: 7, etapa: "aquec1", roteiro: "e07.json", blocos: ["resumir"], titulo: "RESUMIR UMA <span>LISTA</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 7, etapa: "comando", roteiro: "e07.json", blocos: ["contar", "arredondar"], titulo: "CONTAR E <span>ARREDONDAR</span>", maximo: 30, proxima: "a última parte dos comandos" },
  aquec2: { cod: 7, etapa: "aquec2", roteiro: "e07.json", blocos: ["ciclo"], titulo: "CONTAS QUE DÃO <span>A VOLTA</span>", maximo: 3, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>07</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[7] = {
  etapas: [
    { id: "aquec1", ic: "🚂", t: "Aquecimento · Resumir uma lista", d: "4 comandos novos, junto com o professor: MÉDIA, MED, MÁXIMO e MÍNIMO, MAIOR e MENOR. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "🧮", t: "Comandos · Contar e arredondar", d: "6 comandos novos: as três contagens, porcentagem, ORDEM.EQ, ARRED, para cima e para baixo, ABS. Ver, fazer junto, fazer sozinho e decidir", min: 20, abrir: treina("comando") },
    { id: "aquec2", ic: "⚡", t: "Comandos, última parte · Contas que dão a volta", d: "3 comandos novos: INT e MOD, rodízio e SEQUÊNCIA. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec2") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Funções", d: "24 obstáculos, 3 por estação", min: 45, abrir: extra("e07_pista.js", "PISTA <span>NINJA</span>") },
    { id: "desafio", ic: "🕰️", t: "Desafio O RELÓGIO DA ESTAÇÃO", d: "7 fases · monte as peças do relógio centenário e gire o tempo até a meia-noite da festa", min: 70, abrir: extra("e07_relogio.js", "O RELÓGIO <span>DA ESTAÇÃO</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
