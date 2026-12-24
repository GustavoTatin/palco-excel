// PALCO EXCEL · Encontro 25 · Macros e VBA (motor comum: motor.js)
// Etapas: Gravar e repetir · Escrever e decidir · Pista Ninja · Desafio · Reflexão
// Como o PALCO confere: o Office.js não roda nem lê VBA. O PALCO confere o EFEITO da macro na planilha (valores, negrito, cores, bordas). No desafio, a prova
// de que foi macro é o RELÓGIO: a sala nova aparece num lugar e tamanho sorteados e tem poucos segundos para ficar pronta.
// A física da aula: a macro é uma receita de passos. Gravada com endereço fixo, ela sempre volta ao mesmo lugar; gravada com referência relativa, ela parte
// da célula ativa; editada no VBA, ela se adapta ao tamanho da sala (CurrentRegion, End) e decide (If) e repete (For).
var R = PALCO.R, esc = PALCO.esc;
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" && isFinite(v); }
function perto(a, b, tol) { return num(a) && Math.abs(a - b) <= (tol == null ? 1e-9 : tol); }
function mesmoTxt(a, b) { return typeof a === "string" && semAc(a) === semAc(b); }

// ---------------------------------------------------------------- leitura de formatos (usada também pela Pista e pelo desafio: PALCO.torre25)
function rgb(c) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(c || "")); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null; }
function semFundo(c) { var x = rgb(c); return !x || x[0] > 245 && x[1] > 245 && x[2] > 245; }
function vermelho(c) { var x = rgb(c); return !!x && x[0] >= 170 && x[1] <= 110 && x[2] <= 110; }
function amarelo(c) { var x = rgb(c); return !!x && x[0] >= 200 && x[1] >= 180 && x[2] <= 140; }
function verde(c) { var x = rgb(c); return !!x && x[1] >= 120 && x[0] <= 200 && x[2] <= 200 && x[1] > x[0] + 20 && x[1] > x[2] + 20; }
// propriedades célula a célula (cor do fundo, negrito, alinhamento): getCellProperties (ExcelApi 1.9) ou, se não houver, célula por célula
async function props(ctx, rg, linhas, colunas) {
  try {
    var p = rg.getCellProperties({ format: { fill: { color: true }, font: { bold: true }, horizontalAlignment: true } }); await ctx.sync();
    return p.value.map(function (l) { return l.map(function (c) { return { fill: c.format && c.format.fill ? c.format.fill.color : null, bold: c.format && c.format.font ? c.format.font.bold : null, al: c.format ? c.format.horizontalAlignment : null }; }); });
  } catch (e) {
    var L = serie(linhas, function (i) { return serie(colunas, function (j) { var c = rg.getCell(i, j); c.load("format/fill/color,format/font/bold,format/horizontalAlignment"); return c; }); });
    await ctx.sync();
    return L.map(function (l) { return l.map(function (c) { return { fill: c.format.fill.color, bold: c.format.font.bold, al: c.format.horizontalAlignment }; }); });
  }
}
// bordas de um intervalo inteiro: as 4 de fora e as de dentro (cada uma "Continuous", "None" ou null quando misturado)
var LADOS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];
async function bordas(ctx, rg) { var B = LADOS.map(function (l) { var b = rg.format.borders.getItem(l); b.load("style"); return b; }); await ctx.sync(); var o = {}; LADOS.forEach(function (l, i) { o[l] = B[i].style; }); return o; }
function temLinha(s) { return !!s && s !== "None"; }
function xlsm() { try { var u = Office.context.document.url; return u ? /\.xlsm(\?|#|$)/i.test(String(u)) : null; } catch (e) { return null; } }
var TOR25 = { rgb: rgb, semFundo: semFundo, vermelho: vermelho, amarelo: amarelo, verde: verde, props: props, bordas: bordas, temLinha: temLinha, xlsm: xlsm, semAc: semAc, eF: eF, perto: perto, mesmoTxt: mesmoTxt };
PALCO.torre25 = TOR25;

var PERG = ["Qual a diferença entre uma macro gravada com endereço fixo e uma gravada com Referências Relativas? Quando cada uma serve?",
  "Por que uma macro gravada quase sempre precisa ser ajustada no Editor do VBA para servir em tabelas de outro tamanho?",
  "Na Pista Ninja, que feitiço deu mais trabalho? Como você descobriu o que estava errado (F8, olhar a planilha, o código)?",
  "Que tarefa repetitiva do seu trabalho (ou de um trabalho que você imagina) você transformaria em macro? Por onde começaria?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>25</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e25.json
var TREINO = {
  aquec1: { cod: 25, etapa: "aquec1", roteiro: "e25.json", blocos: ["gravar"], titulo: "GRAVAR E <span>REPETIR</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 25, etapa: "comando", roteiro: "e25.json", blocos: ["escrever", "decidir"], titulo: "ESCREVER E <span>DECIDIR</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>25</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[25] = {
  etapas: [
    { id: "aquec1", ic: "🪄", t: "Aquecimento · Gravar e repetir", d: "4 comandos novos, junto com o professor: gravar, referências relativas, guardar com a macro e o botão. Ver, fazer junto, fazer sozinho e decidir", min: 15, abrir: treina("aquec1") },
    { id: "comando", ic: "📖", t: "Comandos · Escrever e decidir", d: "10 comandos novos: mudar o código, primeira macro, última linha, CurrentRegion, If, For, For Each, Do, várias abas e macro que roda sozinha. Ver, fazer junto, fazer sozinho e decidir", min: 35, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · Feitiços", d: "24 obstáculos em 8 estações: em cada estação você cria um feitiço e depois roda nos blocos novos", min: 40, abrir: usa(function (M, c) { M.pista(c, "e25_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🧹", t: "Desafio: O APRENDIZ DE FEITICEIRO", d: "7 fases + segredo · você ensina as vassouras da torre com macros. A cada sala, o PALCO abre um cômodo novo num lugar e tamanho sorteados e dá poucos segundos: só um feitiço (macro) dá conta. Endereço fixo, tamanho fixo, If ou laço errado e a vassoura que alaga o Livro do Mestre fazem a torre encher de água", min: 70, abrir: extra("e25_torre.js", "O APRENDIZ <span>DE FEITICEIRO</span>") }]
};
