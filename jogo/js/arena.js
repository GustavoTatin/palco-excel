/* Cavaleiro A1: a Arena, sem nada de tela. O Celo contra outro Celo, movido pelo computador.
   Os dois recebem a mesma pergunta, sempre de um comando que a pessoa já treinou. Errar custa mais que demorar.
   Os rivais têm nome de célula para ninguém confundir com gente. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  /* do mais fácil ao mais difícil. f: quanto demora (1 = ritmo de um aluno médio), a: chance de acertar, p: poder, pecas: [família, raridade] */
  const RIVAIS = [
    { id: "B2", jeito: "Distraído: demora e erra bastante.",       f: 1.75, a: .38, p: 60,   cor: "amarelo",  capa: "",         pecas: { arma: ["espada", 0] } },
    { id: "C5", jeito: "Apressado: responde rápido, sem ler.",     f: 1.05, a: .34, p: 110,  cor: "laranja",  capa: "ferrugem", pecas: { arma: ["martelo", 0], elmo: ["elmo_minimo", 0] } },
    { id: "D8", jeito: "Cuidadoso: acerta mais, sem pressa.",      f: 1.7,  a: .62, p: 180,  cor: "azul",     capa: "ferrugem", pecas: { arma: ["arco", 0], escudo: ["escudo_seerro", 0] } },
    { id: "F3", jeito: "Ainda troca a coluna pela linha.",         f: 1.35, a: .6,  p: 290,  cor: "rosa",     capa: "azul",     pecas: { arma: ["espada", 1], escudo: ["escudo_se", 1], elmo: ["elmo_maximo", 0] } },
    { id: "G12", jeito: "Pratica todo dia, um pouquinho.",         f: 1.25, a: .7,  p: 460,  cor: "roxo",     capa: "azul",     pecas: { arma: ["martelo", 1], armadura: ["armadura_contse", 1], elmo: ["elmo_minimo", 1] } },
    { id: "J7", jeito: "Rápido no gatilho, às vezes escorrega.",   f: 1.05, a: .72, p: 720,  cor: "vermelho", capa: "roxa",     pecas: { arma: ["arco", 1], armadura: ["armadura_somase", 1], elmo: ["elmo_maximo", 1] } },
    { id: "M4", jeito: "Quase não erra. Dá para vencer no tempo.", f: 1.2,  a: .85, p: 1150, cor: "azul",     capa: "roxa",     pecas: { arma: ["espada", 2], escudo: ["escudo_se", 2], armadura: ["armadura_contse", 2], elmo: ["elmo_minimo", 2] } },
    { id: "R10", jeito: "Firme e ligeiro.",                        f: 1,    a: .85, p: 1800, cor: "roxo",     capa: "noite",    pecas: { arma: ["martelo", 2], escudo: ["escudo_seerro", 2], armadura: ["armadura_somase", 2], elmo: ["elmo_maximo", 2] } },
    { id: "X1", jeito: "Conhece todos os atalhos.",       f: .8,   a: .92, p: 2900, cor: "grafite",  capa: "rubra",    pecas: { arma: ["arco", 3], escudo: ["escudo_seerro", 3], armadura: ["armadura_contse", 3], elmo: ["elmo_maximo", 3] } },
    { id: "XFD1", jeito: "O campeão. Mora na última coluna do Excel.", f: .68, a: .96, p: 4600, cor: "grafite", capa: "rubra",  pecas: { arma: ["espada", 3], escudo: ["escudo_se", 3], armadura: ["armadura_somase", 3], elmo: ["elmo_minimo", 3] } }
  ];
  const nome = (r) => r.sombra ? "Sua Sombra" : "Celo " + r.id, RODADAS = 5, MAX = 7;
  /* roupa do rival, no mesmo formato do jogador */
  function roupa(r, sv) { if (r.sombra) return { equip: sv.equip, visual: Object.assign({}, sv.visual, { cor: "grafite", capa: "noite" }) }; const e = { arma: null, escudo: null, elmo: null, armadura: null }; for (const s in r.pecas) e[s] = { familia: r.pecas[s][0], slot: s, rar: r.pecas[s][1], forca: 1 }; return { equip: e, visual: { cor: r.cor, capa: r.capa } }; }
  /* comandos que já caíram numa luta ou cuja lição a pessoa fez */
  function treinados(S) { const B = CA1.tudo(), b = S.sv.bloco; return Object.keys(B.comandos).filter((c) => B.situacoes[c] && B.situacoes[c].length && (b.dom[c] || (b.lic[B.comandos[c].licao] && !B.comandos[c].semLicao))); }
  const pronta = (S) => treinados(S).length >= 2;
  const mediana = (L) => { if (!L.length) return 0; const a = L.slice().sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
  /* tempo de reação de um comando, em segundos: só o que acertou sem ajuda */
  const tempoDe = (d) => mediana(((d && d.h) || []).filter((x) => x[0] && x[1] && !x[2]).map((x) => x[1] / 10));
  function reacao(S) { const L = []; Object.values(S.sv.bloco.dom).forEach((d) => ((d.h) || []).forEach((x) => { if (x[0] && x[1] && !x[2]) L.push(x[1] / 10); })); return mediana(L); }
  /* quanto um aluno médio leva: ler, pensar e apertar cada botão */
  function tempoMedio(p) { const txt = ((p.cena || "") + (p.pergunta || "")).length / 24; if (p.forma === "viu") return 6 + txt; if (p.forma === "situacao") return 6 + p.situ.pede.length / 24 + p.situ.passos.length * 4; const n = Math.min(9, (p.ideal || []).filter((q) => !q.em).length); return 2.4 + txt + (p.forma === "prever" ? 2 : p.forma === "qual" ? 1.2 : p.forma === "escolha" ? 2.6 : 1.35 * n + (p.alvo && p.alvo.digita !== undefined ? 1.4 : 0)); }
  /* a posição do jogador: 0 é o topo. No começo ele está embaixo de todos */
  const pos = (S) => RIVAIS.length - Math.min(RIVAIS.length, S.sv.arena.pos), aberto = (S, i) => i <= S.sv.arena.pos + 1;
  const poderDe = (r, S) => r.sombra ? CA1.poder(S) : r.p, tempoRival = (r, S) => r.sombra ? reacao(S) || 8 : 8 * r.f;

  function novo(S, r) { return { r, vida: [100, 100], n: 0, log: [], ult: "", sits: [], cmds: treinados(S), rng: S.rng, fim: null }; }
  /* próxima pergunta: não repete o comando nem a situação, e puxa mais o que a pessoa errou */
  function pergunta(S, D) {
    const B = CA1.tudo(), b = S.sv.bloco, r = D.rng, V = D.cmds.filter((c) => c !== D.ult || D.cmds.length < 2), saco = []; V.forEach((c) => { const d = b.dom[c], n = 1 + (b.voltar.some((v) => v.cmd === c) ? 2 : 0) + (d && d.nv < 3 ? 1 : 0) - (D.log.some((q) => q.cmd === c) ? .7 : 0); saco.push([c, Math.max(.25, n)]); });
    let k = r() * saco.reduce((s, q) => s + q[1], 0), cmd = saco[0][0]; for (const [c, n] of saco) { k -= n; if (k <= 0) { cmd = c; break; } }
    const L = B.situacoes[cmd], livre = L.filter((q) => !D.sits.includes(q.id) && q.id !== undefined), curta = livre.filter((q) => q.forma !== "situacao"), U = curta.length ? curta : livre.length ? livre : L, sit = U[Math.floor(r() * U.length)];
    const p = CA1.montarProblema(r, B, Object.assign({ cmd }, sit), 2, CA1.sabidos(S)); D.ult = cmd; D.sits.push(sit.id); D.n++; const md = tempoMedio(p), meu = tempoDe(b.dom[cmd]);
    D.p = p; D.rival = { t: Math.max(2.2, (D.r.sombra ? meu || md * .85 : md * D.r.f) * (.82 + r() * .36)), ok: r() < (D.r.sombra ? .95 : D.r.a) }; D.volta = b.voltar.some((v) => v.cmd === cmd); return p;
  }
  /* R: {ok, ms}. Devolve quem bate e com que força */
  function julga(S, D, R) {
    const q = D.rival, t = R.ms / 1000, antes = t <= q.t, razao = Math.log2(Math.max(20, CA1.poder(S)) / Math.max(20, poderDe(D.r, S))), g = Math.max(-.1, Math.min(.1, razao * .04)); let eu = 0, ele = 0;
    if (R.ok && (!q.ok || antes)) eu = 27; else if (R.ok) { eu = 9; ele = 24; } else ele = q.ok ? 44 : 22; /* errar sempre custa: chutar rápido não é caminho */
    if (R.ok && R.ajuda) eu = Math.round(eu * .6); eu = Math.round(eu * (1 + g)); ele = Math.round(ele * (1 - g));
    D.vida[1] = Math.max(0, D.vida[1] - eu); D.vida[0] = Math.max(0, D.vida[0] - ele); const J = { cmd: D.p.cmd, id: D.p.id, ok: R.ok, t, rt: q.t, rok: q.ok, eu, ele, antes: R.ok && antes }; D.log.push(J);
    if (D.vida[0] <= 0 || D.vida[1] <= 0 || (D.n >= RODADAS && D.vida[0] !== D.vida[1]) || D.n >= MAX) D.fim = { ganhou: D.vida[0] > D.vida[1] }; return J;
  }
  /* no fim: subir passa na frente de quem perdeu; perder não tira nada */
  function encerra(S, D) {
    const a = S.sv.arena, i = RIVAIS.indexOf(D.r); a.d++; const F = D.fim; F.subiu = false; F.moedas = 0; if (F.ganhou) { a.v++; if (D.r.sombra) a.sombra++; else if (i >= a.pos) { a.pos = i + 1; F.subiu = true; } F.moedas = Math.round((24 + 8 * Math.max(0, i)) * Math.pow(1.2, CA1.faseGlobal(S))); S.sv.moedas += F.moedas; }
    F.errou = [...new Set(D.log.filter((q) => !q.ok).map((q) => q.cmd))]; F.lentos = [...new Set(D.log.filter((q) => q.ok && !q.antes && q.rok).map((q) => q.cmd))]; return F;
  }
  Object.assign(CA1, { arena: { RIVAIS, SOMBRA: { id: "sombra", sombra: true, jeito: "Responde no seu próprio ritmo. Só perde para você melhorando." }, nome, roupa, treinados, pronta, tempoDe, reacao, tempoMedio, pos, aberto, poderDe, tempoRival, novo, pergunta, julga, encerra, RODADAS } });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
