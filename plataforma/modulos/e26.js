// PALCO EXCEL · Encontro 26 · IA no Excel e automação moderna (motor comum: motor.js)
// Etapas: Conferir a resposta da IA · Padrões de texto e resumo · Pista Ninja · Desafio · Reflexão
// A física da aula: fórmula que veio pronta (de uma IA, de um site, de um colega) só vale depois de PROVADA: traduzida, testada nas bordas e comparada com
// uma 2ª solução. Dados sempre fictícios: nada de colar dados de pessoas reais numa IA.
var R = PALCO.R, esc = PALCO.esc;
function U() { return PALCO.motor.u; }
function serie(n, f) { var v = []; for (var i = 0; i < n; i++) v.push(f(i)); return v; }
function semAc(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(); }
function eF(f) { return String(f == null ? "" : f).charAt(0) === "="; }
function num(v) { return typeof v === "number" && isFinite(v); }
function perto(a, b, tol) { return num(a) && Math.abs(a - b) <= (tol == null ? 1e-6 : tol); }
function mesmoTxt(a, b) { return typeof a === "string" && semAc(a) === semAc(b); }
function tem(f, n) { return U().temFn(f, n); }
function cita(f, a) { return new RegExp("(^|[^A-Z0-9_])\\$?" + a.replace(/(\d+)$/, "\\$?$1") + "(?![0-9])").test(U().norm(f)); }
function citaCol(f, c) { return new RegExp("(^|[^A-Z0-9_])\\$?" + c + "\\$?\\d").test(U().norm(f)); }
function iguais(a, b) { return typeof b === "number" ? perto(a, b) : typeof b === "boolean" ? a === b : mesmoTxt(a, b); }
// todas as células de um intervalo com fórmula e com os valores esperados
function colOk(o, esp, fn) { return o.f.length === esp.length && o.f.every(function (l, i) { return eF(l[0]) && (!fn || [].concat(fn).every(function (n) { return tem(l[0], n); })) && iguais(o.v[i][0], esp[i]); }); }
// achou no despejo (AGRUPARPOR): cada [rótulo, valor] aparece numa linha
function noDespejo(V, pares) { return pares.every(function (p) { return V.some(function (l) { return mesmoTxt(l[0], p[0]) && perto(l[1], p[1]); }); }); }
// formatos célula a célula (getCellProperties, ExcelApi 1.9; senão, célula por célula) e bordas de um intervalo (como no E25)
async function props(ctx, rg, linhas, colunas) {
  try {
    var p = rg.getCellProperties({ format: { fill: { color: true }, font: { bold: true } } }); await ctx.sync();
    return p.value.map(function (l) { return l.map(function (c) { return { fill: c.format && c.format.fill ? c.format.fill.color : null, bold: c.format && c.format.font ? c.format.font.bold : null }; }); });
  } catch (e) {
    var L = serie(linhas, function (i) { return serie(colunas, function (j) { var c = rg.getCell(i, j); c.load("format/fill/color,format/font/bold"); return c; }); });
    await ctx.sync();
    return L.map(function (l) { return l.map(function (c) { return { fill: c.format.fill.color, bold: c.format.font.bold }; }); });
  }
}
var LADOS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];
async function bordas(ctx, rg) { var B = LADOS.map(function (l) { var b = rg.format.borders.getItem(l); b.load("style"); return b; }); await ctx.sync(); var o = {}; LADOS.forEach(function (l, i) { o[l] = B[i].style; }); return o; }
function semFundo(c) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(c || "")); return !m || parseInt(m[1], 16) > 245 && parseInt(m[2], 16) > 245 && parseInt(m[3], 16) > 245; }
function temLinha(s) { return !!s && s !== "None"; }
var TR26 = { props: props, bordas: bordas, semFundo: semFundo, temLinha: temLinha, semAc: semAc, eF: eF, perto: perto, mesmoTxt: mesmoTxt, iguais: iguais, colOk: colOk, noDespejo: noDespejo, cita: cita, citaCol: citaCol };
PALCO.oficina26 = TR26;

var PERG = ["Por que uma fórmula que a IA escreveu precisa ser testada antes de ir para uma planilha de verdade? O que pode dar errado?",
  "Quais bonecos (casos-teste) você testa primeiro numa regra com limite? E numa conta com divisão?",
  "Na Pista Ninja, qual REGEX deu mais trabalho? Como você descobriu o que o padrão aceitava a mais ou a menos?",
  "Que cuidado você toma com os dados quando pede ajuda a uma IA? Onde, no seu trabalho, a IA ajudaria e onde você não usaria?"];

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
    R.innerHTML = PALCO.topo("ENCONTRO <span>26</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/motor.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); f(PALCO.motor, c); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

// ======================================================================= TREINO DOS COMANDOS (ver, fazer junto, fazer sozinho, decidir)
// O treino inteiro mora em treino.js, igual para todos os encontros. O que se ensina aqui está em plataforma/roteiros/e26.json
var TREINO = {
  aquec1: { cod: 26, etapa: "aquec1", roteiro: "e26.json", blocos: ["usar", "testar"], titulo: "CONFERIR A RESPOSTA <span>DA IA</span>", maximo: 3, proxima: "a segunda parte dos comandos" },
  comando: { cod: 26, etapa: "comando", roteiro: "e26.json", blocos: ["padrao", "fechar"], titulo: "PADRÕES DE TEXTO <span>E RESUMO</span>", maximo: 30, proxima: "a Pista Ninja" }
};
function treina(id) {
  return function (c) {
    if (PALCO.treino) return PALCO.treino(c, TREINO[id]);
    R.innerHTML = PALCO.topo("ENCONTRO <span>26</span>") + '<div class="msg">Carregando...</div>';
    fetch("https://gustavotatin.github.io/palco-excel/plataforma/modulos/treino.js?v=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (js) { new Function("PALCO", js)(PALCO); PALCO.treino(c, TREINO[id]); })
      .catch(function (e) { R.innerHTML += '<div class="msg erro">Não consegui carregar: ' + esc(e.message) + "</div>"; });
  };
}

PALCO.modulos[26] = {
  etapas: [
    { id: "aquec1", ic: "🧪", t: "Aquecimento · Conferir a resposta da IA", d: "6 comandos novos, junto com o professor: trazer a fórmula para o português, Analisar Dados, a fronteira, vazio e negativo, comparar e ler por dentro. Ver, fazer junto, fazer sozinho e decidir", min: 20, abrir: treina("aquec1") },
    { id: "comando", ic: "🤖", t: "Comandos · Padrões de texto e resumo", d: "6 comandos novos: REGEXTEST, REGEXEXTRACT, REGEXREPLACE, AGRUPARPOR, caixas de marcar e Automatizar. Ver, fazer junto, fazer sozinho e decidir", min: 20, abrir: treina("comando") },
    { id: "pista", ic: "🥷", t: "Pista Ninja · IA e REGEX", d: "24 obstáculos em 8 estações: tradução, fronteira, conferência, REGEXTEST, REGEXEXTRACT, REGEXREPLACE, AGRUPARPOR e caixas de seleção", min: 40, abrir: usa(function (M, c) { M.pista(c, "e26_pista.js"); }) },
    { id: "reflexao", ic: "💭", t: "Reflexão", d: "Como você aprendeu hoje", min: 10, abrir: usa(function (M, c) { M.reflexao(c, PERG); }) },
    { id: "desafio", ic: "🚗", t: "Desafio: O LABORATÓRIO DE CRASH TEST", d: "7 fases + segredo · uma IA projeta os carros (fórmulas) e você decide o que vai para a rua: traduz, monta o boneco que faz o carro bater, escreve a sua 2ª solução, conserta e caça mutantes. Antes de aceitar cada decisão, o PALCO solta a bateria de bonecos", min: 70, abrir: extra("e26_crash.js", "O LABORATÓRIO <span>DE CRASH TEST</span>") }]
};
