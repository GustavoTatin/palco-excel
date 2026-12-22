/* Confere cada situação por outro caminho: um pequeno Excel em pt-BR calcula TODAS as opções.
   node testes/conferir-perguntas.js [sorteios por modelo] */
require("../js/perguntas.js"); const CA1 = require("../js/logica.js"); const N = +(process.argv[2] || 400);
class Erro { constructor(c) { this.c = c; } toString() { return this.c; } }
const E = (c) => new Erro(c), ehErro = (v) => v instanceof Erro;
function planilha(p) { // A1 -> valor
  const m = {}; if (p.grade) p.grade.linhas.forEach((l, i) => l.forEach((v, j) => { m[p.grade.cols[j] + (i + 1)] = v && typeof v === "object" ? (v.f ? v.f : v.v) : v; })); return m;
}
function calcula(txt, cel) {
  let s = txt.replace(/^=/, ""), i = 0; const num = (v) => ehErro(v) ? v : v === null || v === undefined || v === "" ? 0 : typeof v === "boolean" ? +v : typeof v === "number" ? v : E("#VALOR!");
  const fim = () => i >= s.length, pega = (r) => { const m = s.slice(i).match(r); if (m && m.index === 0) { i += m[0].length; return m; } return null; };
  function comp() { let a = conc(); let m; while ((m = pega(/^(>=|<=|<>|>|<|=)/))) { const b = conc(); if (ehErro(a)) return a; if (ehErro(b)) return b; a = { ">=": a >= b, "<=": a <= b, ">": a > b, "<": a < b, "=": a === b, "<>": a !== b }[m[0]]; } return a; }
  function conc() { let a = soma(); while (pega(/^&/)) { const b = soma(); a = ehErro(a) ? a : ehErro(b) ? b : String(a) + String(b); } return a; }
  function soma() { let a = prod(), m; while ((m = pega(/^[+-]/))) { const b = num(prod()), x = num(a); a = ehErro(x) ? x : ehErro(b) ? b : m[0] === "+" ? x + b : x - b; } return a; }
  function prod() { let a = pct(), m; while ((m = pega(/^[*/]/))) { const b = num(pct()), x = num(a); a = ehErro(x) ? x : ehErro(b) ? b : m[0] === "*" ? x * b : b === 0 ? E("#DIV/0!") : x / b; } return a; }
  function pct() { let a = atomo(); while (pega(/^%/)) a = num(a) / 100; return a; }
  function atomo() {
    let m; if (pega(/^\(/)) { const v = comp(); if (!pega(/^\)/)) throw Error("parêntese " + txt); return v; }
    if ((m = pega(/^"([^"]*)"/))) return m[1];
    if ((m = pega(/^\$?([A-Z])\$?(\d+):\$?([A-Z])\$?(\d+)/))) { const o = []; for (let l = +m[2]; l <= +m[4]; l++) { const r = []; for (let c = m[1].charCodeAt(0); c <= m[3].charCodeAt(0); c++) r.push(cel[String.fromCharCode(c) + l]); o.push(r); } o.int = 1; return o; }
    if ((m = pega(/^([A-ZÀ-Ú.]+)\(/))) { const a = []; if (!pega(/^\)/)) do { a.push(comp()); } while (pega(/^;/)); if (s[i - 1] !== ")" && !pega(/^\)/)) throw Error("faltou ) em " + txt); return func(m[1], a); }
    if ((m = pega(/^(VERDADEIRO|FALSO)/))) return m[0] === "VERDADEIRO"; if ((m = pega(/^\$?([A-Z])\$?(\d+)/))) { const v = cel[m[1] + m[2]]; return typeof v === "string" && /^#/.test(v) ? E(v) : v; }
    if ((m = pega(/^\d+(,\d+)?/))) return parseFloat(m[0].replace(",", ".")); throw Error("não li '" + s.slice(i) + "' em " + txt);
  }
  const plano = (a) => a.flatMap((x) => x && x.int ? x.flat() : [x]);
  const crit = (c) => { const m = String(c).match(/^(>=|<=|>|<)(.+)$/); return m ? (v) => typeof v === "number" && eval(v + m[1] + m[2]) : (v) => String(v).toLowerCase() === String(c).toLowerCase(); };
  function func(n, a) {
    /* texto digitado direto como argumento de SOMA é erro; texto dentro do intervalo é ignorado */
    const dir = a.some((x) => !(x && x.int) && typeof x === "string"), er = plano(a).find(ehErro), ns = plano(a).filter((v) => typeof v === "number"), S = ns.reduce((x, y) => x + y, 0);
    switch (n) {
      case "SOMA": return er || (dir ? E("#VALOR!") : S); case "MÉDIA": return er || (ns.length ? S / ns.length : E("#DIV/0!")); case "MÁXIMO": return er || Math.max(...ns); case "MÍNIMO": return er || Math.min(...ns);
      case "CONT.NÚM": return ns.length; case "CONT.VALORES": return plano(a).filter((v) => v !== null && v !== undefined).length; case "CONTAR.VAZIO": return plano(a).filter((v) => v === null || v === undefined).length;
      case "MAIOR": return a[0].flat().filter((v) => typeof v === "number").sort((x, y) => y - x)[a[1] - 1];
      case "SE": return ehErro(a[0]) ? a[0] : a[0] ? a[1] : a[2]; case "E": return a.every(Boolean); case "OU": return a.some(Boolean); case "SEERRO": return ehErro(a[0]) ? a[1] : a[0];
      case "CONT.SE": return a[0].flat().filter(crit(a[1])).length; case "SOMASE": { const c = crit(a[1]), v = a[2].flat(); return a[0].flat().reduce((t, x, k) => t + (c(x) ? v[k] : 0), 0); }
      case "PROCV": { if (!a[1] || !a[1].int || (a[0] && a[0].int)) return E("#VALOR!"); const l = a[1].find((r) => String(r[0]).toLowerCase() === String(a[0]).toLowerCase()); return l ? l[a[2] - 1] === undefined ? E("#REF!") : l[a[2] - 1] : E("#N/D"); }
      default: return E("#NOME?");
    }
  }
  const v = comp(); if (!fim()) throw Error("sobrou '" + s.slice(i) + "' em " + txt); return v;
}
const mostra = (v) => typeof v === "number" ? (Math.round(v * 1e6) / 1e6).toLocaleString("pt-BR") : typeof v === "boolean" ? (v ? "VERDADEIRO" : "FALSO") : String(v);
const copia = (f, d) => f.replace(/(\$?)([A-Z])(\$?)(\d+)/g, (_, a, c, b, l) => a + c + b + (b ? l : +l + d));
let total = 0, falhas = []; const uso = {}, maior = {};
const r = CA1.semente(99);
for (const m of CA1.MODELOS) for (let k = 0; k < N; k++) {
  const p = CA1.sortearPergunta(r, m.conceito + ":" + m.id); total++; const cel = planilha(p), c = p.conf, F = (msg) => falhas.push(m.id + ": " + msg + " " + JSON.stringify(p));
  uso[m.id] = 1; const certa = p.tipo === "opcoes" ? p.opcoes[p.certa] : p.certa;
  if (!p.pergunta || !p.porque || !p.cena || !c || !CA1.CONCEITOS[p.conceito]) F("campo faltando");
  if (/undefined|NaN|null/.test([p.pergunta, p.porque, p.cena, p.formula, ...(p.opcoes || [])].join())) F("texto quebrado");
  if (p.tipo === "opcoes") { if (p.opcoes.length !== 3 || new Set(p.opcoes).size !== 3 || p.certa < 0) F("cartas repetidas ou faltando"); for (const o of p.opcoes) maior[m.id] = Math.max(maior[m.id] || 0, String(o).length); }
  if (p.tipo === "celula" && (!p.grade.tocar.includes(p.certa) || cel[p.certa] === undefined)) F("célula certa não pode ser tocada");
  if (c.alvo !== undefined && !c.semCirculo) p.opcoes.forEach((o, i) => { const v = calcula(o, cel), ig = typeof v === "number" && Math.abs(v - c.alvo) < 1e-9; if (ig !== (i === p.certa)) F("opção " + o + " dá " + v + ", alvo " + c.alvo); });
  if (c.formula) { const v = calcula(c.formula, cel); if (p.tipo === "celula") { const mesmos = p.grade.tocar.filter((x) => cel[x] === v); if (cel[p.certa] !== v || (mesmos.length > 1 && m.conceito !== "procv")) F("célula devolve " + v); } else if (mostra(v) !== certa) F("deu " + mostra(v) + " e a certa é " + certa); }
  if (c.copia && copia(c.copia[0], c.copia[1]) !== certa) F("cópia"); if (c.fixa && c.fixa !== certa) F("fixa");
  if (c.tamanho) { const [a, b] = c.tamanho.map((x) => +x.slice(1)); if (String(b - a + 1) !== certa) F("tamanho"); }
  if (c.regra) p.opcoes.forEach((o, i) => { const bate = c.regra.testes.every((x) => calcula(o, { [c.regra.cel]: x }) === c.regra.espera(x)); if (bate !== (i === p.certa)) F("regra " + o); });
  if (c.buraco !== undefined) p.opcoes.forEach((o, i) => { const v = calcula(p.formula.replace("▢", o), cel); if ((v === c.buraco) !== (i === p.certa)) F("buraco " + o + " dá " + v); });
  if (c.semCirculo) { const l = +c.semCirculo.slice(1); p.opcoes.forEach((o, i) => { const [, a, b] = o.match(/B(\d+):B(\d+)/).map(Number), gira = l >= a && l <= b; if (gira === (i === p.certa)) F("círculo " + o); }); if (calcula(certa, cel) !== c.alvo) F("soma do total"); }
  if (c.nome) p.opcoes.forEach((o, i) => { const v = calcula(o, { B2: 1, B3: 2 }); if ((ehErro(v) && v.c === "#NOME?") !== (i === p.certa)) F("nome " + o); });
  if (c.zero) { const z = p.grade.tocar.filter((x) => cel[x] === 0); if (z.length !== 1 || z[0] !== p.certa) F("zero"); p.grade.linhas.slice(1).forEach((l) => { if (l[1] !== 0 && l[0] / l[1] !== l[2]) F("conta da coluna C"); }); }
  if (c.texto) { const z = p.grade.tocar.filter((x) => typeof cel[x] === "string"); if (z.length !== 1 || z[0] !== p.certa) F("texto"); }
  if (c.cifrao && p.partes[p.certa] !== "D2") F("cifrão");
}
const ruim = [...new Set(falhas.map((f) => f.split(":")[0]))];
/* toda fase precisa de perguntas, e todo modelo precisa aparecer em alguma fase */
const nasFases = new Set(); CA1.CONTEUDO_FASES.forEach((L, i) => L.forEach((a) => { const [co, so] = a.split(":"); const v = CA1.MODELOS.filter((m) => m.conceito === co && (!so || so.split(",").includes(m.id))); if (!v.length) falhas.push("fase " + (i + 1) + " sem " + a); v.forEach((m) => nasFases.add(m.id)); }));
const fora = CA1.MODELOS.filter((m) => !nasFases.has(m.id)).map((m) => m.id);
console.log(CA1.MODELOS.length + " modelos, " + total + " perguntas conferidas, " + falhas.length + " falhas" + (ruim.length ? " em " + ruim.join(", ") : "")); falhas.slice(0, 6).forEach((f) => console.log(" -", f.slice(0, 420)));
if (fora.length) console.log("fora das fases:", fora.join(", ")); console.log("cartas mais longas:", Object.entries(maior).sort((a, b) => b[1] - a[1]).slice(0, 6).map((x) => x.join(" ")).join(" | "));
process.exit(falhas.length ? 1 : 0);
