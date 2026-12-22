/* Joga sozinho, rápido, com jogadores de níveis diferentes. node testes/simular.js [partidas] */
const path = require("path"); require("../js/perguntas.js"); const CA1 = require("../js/logica.js");
const N = +(process.argv[2] || 12), jornadas = +(process.argv[3] || 1);
const J = { "acerta 95%, forja": [.95, 1], "acerta 60%, forja": [.6, 1], "acerta 35%, forja": [.35, 1], "acerta 60%, nunca forja": [.6, 0], "acerta 35%, nunca forja": [.35, 0] };
for (const [nome, [ac, fj]] of Object.entries(J)) {
  const fases = Array.from({ length: CA1.TOTAL * jornadas }, () => ({ t: 0, q: 0, p: 0, m: 0 })); let travou = 0, nv = 0, moe = 0, mortes = 0;
  for (let k = 0; k < N; k++) {
    const S = CA1.novoJogo(1000 + k * 77), r = CA1.semente(k + 5); let f = CA1.faseGlobal(S), guard = 0, ult = -1, min = 1;
    while (CA1.faseGlobal(S) < CA1.TOTAL * jornadas && guard++ < 4e6) {
      f = CA1.faseGlobal(S); const F = fases[f]; if (f !== ult) { if (ult >= 0) fases[ult].m += min; ult = f; min = 1; } min = Math.min(min, S.vida / S.vidaMax); const evs = CA1.passo(S, 1 / 30); F.t += 1 / 30;
      for (const e of evs) { for (const c of ["v", "moedas", "x"]) if (e[c] !== undefined && !Number.isFinite(e[c])) throw Error("número quebrado " + JSON.stringify(e)); }
      if (!Number.isFinite(S.vida) || !Number.isFinite(S.sv.moedas)) throw Error("estado quebrado");
      const E = S.espera; if (!E) continue;
      if (E.tipo === "golpe" || E.tipo === "bau") { F.p++; const p = E.pergunta; const ok = r() < ac; CA1.responder(S, ok ? p.certa : p.tipo === "celula" ? "Z9" : (p.certa + 1) % 3, r()); CA1.seguirGolpe(S); }
      else if (E.tipo === "queda") { F.q++; if (F.q > N * 40) { travou++; break; } if (fj) CA1.forjarTudo(S); CA1.levantar(S); }
      else { if (fj) CA1.forjarTudo(S); if (E.cartas.length) CA1.escolherCarta(S, E.cartas[0]); else CA1.continuar(S); }
    }
    if (guard >= 4e6) travou++; nv += S.sv.nv; moe += S.sv.moedas; mortes += S.sv.cont.mortes;
  }
  console.log("\n" + nome + (travou ? "  TRAVOU " + travou : "") + "  nível final " + (nv / N).toFixed(1) + "  monstros " + (mortes / N).toFixed(0) + "  total " + (fases.reduce((s, x) => s + x.t, 0) / N / 60).toFixed(1) + " min");
  console.log("  s por fase: " + fases.map((x) => (x.t / N).toFixed(0)).join(" ")); console.log("  quedas:     " + fases.map((x) => (x.q / N).toFixed(1)).join(" ")); console.log("  menor vida: " + fases.map((x) => Math.round(x.m / N * 100) + "%").join(" ")); console.log("  perguntas:  " + fases.map((x) => (x.p / N).toFixed(1)).join(" "));
}
