// PALCO EXCEL · Encontro 04 · Formatação de células e formatos numéricos
// Etapas: Dar destaque · Vestir o número · Pôr no lugar · Pista Ninja · Desafio · Reflexão
var R = PALCO.R, esc = PALCO.esc;

// ======================================================================= REFLEXÃO
function reflexao(c) {
  var perg = ["Qual a diferença entre o VALOR de uma célula e a APARÊNCIA dela? Dê um exemplo de hoje.", "Em que momento um formato te enganou (ou poderia enganar alguém)?",
    "No Baile de Máscaras, qual máscara quase te enganou? Como você percebeu que a aparência mentia?", "Qual formatação você quer treinar mais?"];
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
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e04.json
var TREINO = {
  aquec1: { cod: 4, etapa: "aquec1", roteiro: "e04.json", blocos: ["destaque"], titulo: "DAR <span>DESTAQUE</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 4, etapa: "comando", roteiro: "e04.json", blocos: ["numero", "mascara"], titulo: "VESTIR O <span>NÚMERO</span>", maximo: 30, proxima: "a última parte dos comandos" },
  aquec2: { cod: 4, etapa: "aquec2", roteiro: "e04.json", blocos: ["lugar"], titulo: "PÔR NO <span>LUGAR</span>", maximo: 3, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>04</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[4] = {
  etapas: [
    { id: "aquec1", ic: "⚡", t: "Aquecimento · Dar destaque", d: "3 comandos novos, junto com o professor: negrito e companhia, cor de fundo com bordas e Pincel. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec1") },
    { id: "comando", ic: "🎭", t: "Comandos · Vestir o número", d: "8 comandos novos: reais, porcentagem, milhar e casas, datas e horas, Geral, zeros da frente, unidade junto e negativos em vermelho. Ver, fazer junto, fazer sozinho e decidir", min: 25, abrir: treina("comando") },
    { id: "aquec2", ic: "🔥", t: "Comandos, última parte · Pôr no lugar", d: "3 comandos novos: tirar o ####, quebrar e girar títulos, centralizar sem mesclar. Ver, fazer junto, fazer sozinho e decidir", min: 10, abrir: treina("aquec2") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Formatação", d: "24 obstáculos, 3 por comando", min: 45, abrir: extra("e04_pista.js", "PISTA <span>NINJA</span>") },
    { id: "layout", ic: "🕵️", t: "Desafio O BAILE DE MÁSCARAS", d: "7 noites · 70 dossiês · descubra quem mente usando os formatos como lentes", min: 70, abrir: extra("e04_baile.js", "O BAILE <span>DE MÁSCARAS</span>") },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: reflexao }]
};
