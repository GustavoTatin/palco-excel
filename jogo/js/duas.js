/* Cavaleiro A1: duas respostas por vez, a certa e uma errada parecida com ela.
   A certa nunca se entrega: a errada é o erro típico, e só entra se de fato não resolve o pedido.
   Aqui não há tela. A luta (folhinha.js), a Arena e os testes usam as mesmas funções. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, S = JSON.stringify, end = Me.end;
  /* número fixo por texto: o mesmo par não troca de lugar enquanto a pessoa olha para ele */
  const sorte = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const pares = (t) => { t = " " + String(t).toLowerCase().replace(/\s+/g, " ") + " "; const m = new Map(); for (let i = 0; i < t.length - 1; i++) { const k = t.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; };
  /* 0 = nada a ver, 1 = igual */
  function parecido(a, b) { const x = pares(a), y = pares(b); let n = 0, t = 0; x.forEach((v, k) => { n += Math.min(v, y.get(k) || 0); t += v; }); y.forEach((v) => { t += v; }); return t ? 2 * n / t : 0; }
  /* entre as erradas, uma das mais parecidas; de vez em quando a segunda, para a mesma pergunta não ter sempre o mesmo par */
  function melhor(L, nota, k) { const O = L.map((x, i) => [nota(x), i, x]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); return O.length > 1 && O[1][0] > O[0][0] - .3 && sorte(k) < .38 ? O[1][2] : O[0][2]; }
  const vira = (L, k) => sorte("lado" + k) < .5 ? L : [L[1], L[0]];

  /* botão que abre janela: F5, Ctrl+U, Ctrl+L e o nome da aba */
  const JANELA = { "F5": ["irs", (q) => q.ir, (v) => ({ ir: v })], "Ctrl+L": ["achas", (q) => q.acha, (v) => ({ acha: v })], "Ctrl+U": ["trocas", (q) => q.troca, (v) => ({ troca: v })], nome: ["nomes", (q) => q.renomeia, (v) => ({ renomeia: v })] };
  const chaveJ = (b) => typeof b === "string" ? (JANELA[b] ? b : null) : b && b.op === "nome" ? "nome" : null;
  /* o botão que faz este passo */
  function botao(p, q) { if (!q || q.digita !== undefined) return null; if (typeof q === "string") return q; const k = q.ir ? "F5" : q.acha ? "Ctrl+L" : q.troca ? "Ctrl+U" : null; if (k) return k; if (q.renomeia) return (p.baralho || []).find((b) => b.op === "nome") || { op: "nome" }; return q; }

  /* o passo certo daqui. Nas rotas livres, o menor caminho; no resto, o próximo da solução */
  const livre = (p) => !!(p.alvo && p.alvo.cursor && p.baralho.some((q) => typeof q === "string" && /Arrow/.test(q)) && p.ideal.every((q) => typeof q === "string"));
  const teclasDe = (p) => p.baralho.filter((q) => typeof q === "string" && /^(Ctrl\+)?Arrow|^Ctrl\+(End|Home)$/.test(q));
  function rota(M, p, max) { const s = Me.sel(M); return Me.busca(M, [s.ar, s.ac], teclasDe(p), Math.min(5, max)).get(Me.lerEnd(p.alvo.cursor).join()); }
  function certo(p, M, usados, resta) { if (!livre(p)) return p.ideal[usados.length]; if (S(usados) === S(p.ideal.slice(0, usados.length))) return p.ideal[usados.length]; const c = rota(M, p, Math.max(1, resta)); return c && c[0]; }

  /* experimenta na planilha e desfaz: o que este botão faria? */
  function prova(M, f) { const antes = Me.foto(M), av = M.aviso; let r; try { r = f(); } catch (e) { r = undefined; } Me.volta(M, antes); M.aviso = av; return r; }
  const segue = (M, p, L) => { for (const q of L) { if (Me.faz(M, q) === false) return false; if (Me.chegou(M, p.alvo)) return true; } return false; };
  /* o botão errado também resolveria? (ordem que não importa, dois caminhos iguais) */
  function resolve(p, M, d, usados, resta) {
    if (p.alvo.digita !== undefined) return false;
    if (livre(p)) return prova(M, () => { if (Me.faz(M, d) === false) return false; if (Me.chegou(M, p.alvo)) return true; if (resta < 2) return false; return !!rota(M, p, resta - 1); });
    const falta = p.ideal.slice(usados.length); if (falta[0] && falta[0].ir) return prova(M, () => Me.faz(M, d) !== false && Me.chegou(M, p.alvo)); const jk = chaveJ(d), passo = jk ? falta.find((q) => S(botao(p, q)) === S(d)) : d; if (!passo) return false;
    const i = falta.findIndex((q) => S(q) === S(passo)), sem = i < 0 ? falta.slice(1) : falta.filter((_, k) => k !== i);
    return prova(M, () => segue(M, p, [passo].concat(sem))) || (i > 0 && resta > falta.length && prova(M, () => segue(M, p, [passo].concat(falta))));
  }
  function muda(M, d) { return prova(M, () => { const m = Me.marca(M); return Me.faz(M, d) !== false && Me.marca(M) !== m; }); }

  /* o par de botões do passo: { L: [a, b], certo, passo, serve } */
  function par(p, M, usados, resta) {
    const passo = certo(p, M, usados, resta), c = botao(p, passo); if (!c) return null; const T = Me.mostraPasso(c), k0 = p.sal + S(usados.length && !livre(p) ? p.ideal.slice(0, usados.length).filter((q) => S(q) !== S(passo)) : 0) + S(c);
    let D = p.baralho.filter((q) => S(q) !== S(c)), serve = false; if (typeof c === "string" && D.some((q) => !q.liga)) D = D.filter((q) => !q.liga); /* completar para baixo confunde com copiar para a direita */ if (c.nome === "Duplo clique na alça" && p.ideal.length > 1 && !p.baralho.includes("Ctrl+R") && sorte(p.sal + "R") < .7) D = D.concat("Ctrl+R"); const F = D.filter((q) => !resolve(p, M, q, usados, resta)); if (F.length) D = F; else serve = true;
    const ja = usados.map((q) => S(botao(p, q)));
    const nota = (q) => (q === "Ctrl+R" && c.nome ? 1 : 0) + (ja.includes(S(q)) ? -.45 : 0) + parecido(Me.mostraPasso(q), T) + (typeof q === typeof c ? .15 : 0) + (typeof q === "object" && typeof c === "object" && Object.keys(q)[0] === Object.keys(c)[0] ? .2 : 0) + (chaveJ(q) || q.liga ? 0 : muda(M, q) ? .3 : 0);
    if (!D.length) return { L: [c], certo: c, passo, serve: false }; return { L: vira([c, melhor(D, nota, k0)], k0), certo: c, passo, serve };
  }
  /* as duas linhas da janela que o botão abre */
  function janela(p, b, passo) {
    const J = JANELA[chaveJ(b)]; if (!J) return null; const eq = (x, y) => S(x) === S(y), L = (p[J[0]] || ({ irs: [end(9, 1), end(24, 2), "A1"], achas: ["Pão", "Corda", "Sino"] })[J[0]] || []).slice(), c = passo && J[1](passo), t = (v) => Array.isArray(v) ? v.join(" → ") : v;
    if (c === undefined || c === null) return { L: L.slice(0, 2), faz: J[2] }; const D = L.filter((v) => !eq(v, c)); return { L: D.length ? vira([c, melhor(D, (v) => parecido(t(v), t(c)), p.sal + t(c))], p.sal + t(c)) : [c], faz: J[2] };
  }

  /* duas cartas no lugar de três ou quatro */
  function cartas(p, L, c, preferida) { const D = L.filter((v) => v !== c), w = preferida !== undefined && D.find((v) => Me.norm(v) === Me.norm(preferida)), k = p.sal + c; return D.length ? vira([c, w || melhor(D, (v) => parecido(v, c), k)], k) : L; }
  /* prever: duas células acesas. A errada é onde a pessoa costuma apostar */
  function celulas(p) {
    const c = p.prever, q = Me.lerEnd(c), L = [], nova = () => { const M = Me.nova(p.def); if (p.def.selecao) Me.faz(M, { em: p.def.selecao }); return M; }, cabe = (r, j) => r >= 0 && j >= 0 && r < (p.linhas || 8) && j < (p.cols || 6), por = (r, j) => { const e = cabe(r, j) && end(r, j); if (e && e !== c && !L.includes(e)) L.push(e); };
    const vai = (T) => { const M = nova(); T.forEach((t) => Me.faz(M, t)); const s = Me.sel(M); por(s.ar, s.ac); };
    if (p.tocou) por(q[1], q[0]); else if (p.chega !== undefined) { const M = nova(), a = Me.at(M).a; for (let r = 0; r < 8; r++) for (let j = 0; j < 6; j++) if (a.valor(r, j) === p.chega) por(r, j); }
    else if (p.ideal.every((t) => typeof t === "string" && /^Ctrl\+Arrow/.test(t))) { const I = p.ideal; vai(I.concat(I[I.length - 1])); if (I.length > 1) vai(I.slice(0, -1)); vai(I.slice(0, -1).concat(I[I.length - 1].slice(5))); if (I.length > 1) vai(I.slice().reverse()); }
    else if (/End/.test(S(p.ideal))) vai(["Ctrl+Home", "Ctrl+ArrowDown", "Ctrl+ArrowRight"]); else if (p.para) { const u = Me.at(nova()).a.usado(); por(u.r2, q[1]); }
    if (!L.length) { por(q[0] + 1, q[1]); por(q[0] - 1, q[1]); por(q[0], q[1] + 1); } return vira([c, L.length > 1 && sorte(p.sal + "c") < .35 ? L[1] : L[0]], p.sal + c);
  }
  /* corta o problema já montado. Chamado por montarProblema, então vale para todos os blocos e para a Arena */
  function corta(p, r) {
    p.sal = String(Math.floor(r() * 1e9)); if (p.opcoes && p.opcoes.length > 2) p.opcoes = cartas(p, p.opcoes, p.certa); if (p.ops && p.ops.length > 2) p.ops = cartas(p, p.ops, p.ops.find((v) => Me.norm(v) === Me.norm(p.alvo.digita)), p.armadilha && p.armadilha.v); if (p.forma === "prever") p.alvos = celulas(p); return p;
  }
  CA1.duas = { par, janela, corta, botao, certo, livre, resolve, parecido, chaveJ };
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
