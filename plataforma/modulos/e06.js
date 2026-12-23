// PALCO EXCEL · Encontro 06 · Referências e vínculos
// Etapas: O endereço anda · Travar, buscar longe, não quebrar · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Explique com as suas palavras: o que acontece com =B5 quando a fórmula é copiada uma célula para baixo? E com =$B$5? E com =$B5?",
    "Na TORRE VIVA, qual fio quase derrubou o prédio (corredor, disjuntor, fachada, andar copiado, prumada 3D, companhia ou vistoria)? Como você percebeu pelo desenho das lâmpadas?",
    "Quando vale a pena dar um NOME a uma célula em vez de usar $?", "Recortar ou copiar: o que cada um faz com as fórmulas que apontavam para a célula? Quando aparece o #REF!?"];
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
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e06.json
var TREINO = {
  aquec1: { cod: 6, etapa: "aquec1", roteiro: "e06.json", blocos: ["anda"], titulo: "O ENDEREÇO <span>ANDA</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 6, etapa: "comando", roteiro: "e06.json", blocos: ["trava", "longe", "cuidar"], titulo: "TRAVAR, BUSCAR LONGE, <span>NÃO QUEBRAR</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>06</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[6] = {
  etapas: [
    { id: "aquec1", ic: "🔒", t: "Aquecimento · O endereço anda", d: "2 comandos novos, junto com o professor: a referência que anda para baixo, para o lado e para cima. Ver, fazer junto, fazer sozinho e decidir", min: 5, abrir: treina("aquec1") },
    { id: "comando", ic: "🧭", t: "Comandos · Travar, buscar longe, não quebrar", d: "9 comandos novos: cadeado $, F4, tabuada com uma fórmula, outra aba, várias abas, nome, outro arquivo, seguir o fio e mover sem quebrar. Ver, fazer junto, fazer sozinho e decidir", min: 35, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Referências", d: "24 obstáculos, 3 por tipo de referência", min: 45, abrir: extra("e06_pista.js", "PISTA <span>NINJA</span>") },
    { id: "desafio", ic: "🏢", t: "Desafio TORRE VIVA", d: "7 fases · ligue o Edifício Aurora com referências e resista aos eventos do Seu Jair", min: 70, abrir: extra("e06_torre.js", "TORRE <span>VIVA</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
