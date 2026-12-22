/* Joga o bloco inteiro com três alunos: o que acerta quase tudo, o médio e o que erra muito. uso: node testes/simular-bloco.js [E02: começa direto nesse bloco] */
const path = require("path"), J = path.join(__dirname, ".."); for (const f of ["motor/formula", "motor/formato", "motor/calc", "motor/planilha", "js/mesa", "js/mesa-ops", "js/perguntas", "js/problemas", "js/blocos/e01", "js/blocos/e02", "roteiros/e01", "roteiros/e02", "js/logica"]) require(path.join(J, f + ".js"));
const C = globalThis.CA1; for (const [nome, pOk, pAj, seg] of [["forte", .95, .02, 9], ["médio", .75, .15, 14], ["fraco", .45, .4, 20]]) for (const sem of [3, 11]) {
  const S = C.novoJogo(sem, null), r = C.semente(sem * 31); let t0 = 0, porCmd = {}, t = 0, auto = 0, pens = 0, quedas = 0, lic = 0, des = 0, ant = "", seguidas = 0; let F = []; let ini = 0; const so = process.argv[2]; if (so) C.irPara(S, 0, so);
  while (t < 8 * 3600) { const E = S.espera;
    if (!E) { C.passo(S, 1 / 30); t += 1 / 30; auto += 1 / 30; continue; }
    if (E.tipo === "licao") { t += 55; pens += 55; lic++; C.depoisDaLicao(S); }
    else if (E.tipo === "desafio") { des++; porCmd[E.p.cmd] = 1; const k = E.p.id + JSON.stringify(E.p.def || ""); if (k === ant) seguidas++; ant = k; t += seg; pens += seg; const ok = r() < pOk + (E.apoio === 0 ? .3 : 0); C.resolver(S, { ok, ajuda: r() < pAj, mestre: ok && r() < .5 }); C.seguirDesafio(S); t += 2; }
    else if (E.tipo === "queda") { quedas++; t += 6; C.levantar(S); }
    else if (E.tipo === "fim" || E.tipo === "fimBloco") { F.push(Math.round((t - ini) / 6) / 10 + "min " + "*".repeat(E.estrelas)); ini = t; if (E.tipo === "fimBloco") { const B = C.blocoDe(S), nv = B.proprios.map((c) => (S.sv.bloco.dom[c] || {}).nv || 0), rev = Object.keys(porCmd).filter((c) => !B.proprios.includes(c)).length; console.log(nome, sem, B.id, Math.round((t - t0) / 60) + " min", "desafios " + des, "lições " + lic, "quedas " + quedas, "iguais seguidas " + seguidas, "| " + F.join(", "), "| dominados " + nv.filter((n) => n === 3).length + "/" + nv.length, "de outro bloco " + rev, "nv", S.sv.nv, "moedas", S.sv.moedas); F = []; t0 = t; des = lic = quedas = seguidas = 0; porCmd = {}; const N = C.BLOCOS[C.nBloco(B.id)]; if (!N) break; C.irPara(S, 0, N.id); continue; } C.continuar(S); t += 6; } else throw Error("espera " + E.tipo); }
  if (t >= 8 * 3600) console.log(nome, sem, "NÃO TERMINOU");
}
