/* Confere os problemas de um bloco: a solução indicada resolve, cabe nos toques, o caminho mais curto não é menor e o jeito ingênuo falha.
   uso: node testes/conferir-bloco.js [sorteios por situação] */
const path = require("path"), J = path.join(__dirname, ".."); for (const f of ["motor/formula", "motor/formato", "motor/calc", "motor/planilha", "js/mesa", "js/logica", "js/problemas", "js/blocos/e01"]) require(path.join(J, f + ".js"));
const C = globalThis.CA1, Me = C.mesa, N = +process.argv[2] || 200; let tot = 0, ruins = 0; const falha = (id, m, p) => { if (ruins++ < 25) console.log("FALHA", id, m, JSON.stringify(p.ideal), JSON.stringify(p.alvo), p.prever || ""); };
for (const B of C.BLOCOS) {
  const res = {};
  for (const cmd in B.situacoes) for (const sit of B.situacoes[cmd]) { if (sit.forma === "situacao") continue; const x = res[sit.id] = { min: 99, max: 0, dif: new Set() };
    for (let i = 0; i < N; i++) { const p = C.montarProblema(C.semente(i * 7919 + 13), B, Object.assign({ cmd }, sit), 2, i % 2 ? null : new Set([cmd, "salto"])); tot++; const cab = JSON.stringify(p.def.abas.map((a) => a.cel)) + p.def.cursor; x.dif.add(cab + JSON.stringify(p.alvo || p.prever || p.certa));
      if (/\{|undefined|NaN/.test(p.cena + p.pergunta + p.dica + p.porque)) falha(sit.id, "texto", p);
      const nova = () => { const M = Me.nova(p.def); if (p.def.selecao) Me.faz(M, { em: p.def.selecao }); return M; }; const M = nova(); let resp, tq = 0;
      if (p.alvo && p.alvo.digita === undefined && Me.chegou(M, p.alvo)) falha(sit.id, "já começa resolvido", p);
      for (const q of p.ideal) { if (!Me.faz(M, q)) falha(sit.id, "passo recusado " + JSON.stringify(q), p); if (q.digita !== undefined) resp = q.digita; else if (!q.liga) tq++; }
      const s = Me.sel(M), aq = Me.end(s.ar, s.ac);
      if (p.alvo) { if (!Me.chegou(M, p.alvo, resp)) falha(sit.id, "solução não resolve, parou em " + aq, p); if (tq > p.toques) falha(sit.id, "não cabe nos toques", p); }
      if (p.prever && aq !== p.prever) falha(sit.id, "previsão errada: " + aq, p);
      if (p.prever) { const q = Me.lerEnd(p.prever); if (q[0] > 7 || q[1] > 5) falha(sit.id, "previsão fora da tela " + p.prever, p); }
      if (p.opcoes && (p.opcoes.length < 3 || new Set(p.opcoes).size !== p.opcoes.length || !p.opcoes.includes(p.certa))) falha(sit.id, "opções", p);
      if (p.ops && (p.ops.length !== 4 || new Set(p.ops.map(Me.norm)).size !== 4 || !p.ops.some((o) => Me.norm(o) === Me.norm(p.alvo.digita)))) falha(sit.id, "respostas " + p.ops, p); if (p.alvo && p.alvo.digita !== undefined && !p.ops) falha(sit.id, "sem respostas", p);
      for (const q of p.ideal) { if (q.ir && !p.irs.includes(q.ir)) falha(sit.id, "endereço fora da janela Ir para", p); if (q.acha && !p.achas.includes(q.acha)) falha(sit.id, "palavra fora do Localizar", p); } if (p.toques && p.baralho.length) { const S = JSON.stringify, B = p.baralho.map((q) => S(q)); if (B.length !== 4 || new Set(B).size !== 4) falha(sit.id, "baralho " + B, p); for (const q of p.ideal) if (q.digita === undefined && !B.includes(S(typeof q === "string" ? q : q.ir ? "F5" : q.acha ? "Ctrl+L" : q))) falha(sit.id, "falta no baralho " + S(q), p); } if (p.irs && new Set(p.irs).size !== p.irs.length) falha(sit.id, "endereços repetidos " + p.irs, p);
      if (p.forma === "qual") for (const o of p.opcoes) if (o !== p.certa) { const K = nova(); Me.faz(K, o); const t = Me.sel(K); if (Me.end(t.ar, t.ac) === p.para) falha(sit.id, "outra tecla também serve: " + o, p); }
      if (p.forma === "escolha") { const a = Me.at(M).a, q = Me.lerEnd(p.ideal[0].ate), v = [2, 1, 0].map((k) => a.valor(q[0] - k, q[1])).join(", "); if (v !== p.certa) falha(sit.id, "o motor dá " + v, p); }
      if (p.alvo && p.alvo.cursor && p.tipo !== "endereco") { const K = nova(), t = Me.sel(K), T = ["Ctrl+ArrowDown", "Ctrl+ArrowRight", "Ctrl+ArrowUp", "Ctrl+ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Ctrl+End", "Ctrl+Home"], V = Me.busca(K, [t.ar, t.ac], T, p.toques - 1); if (V.has(Me.lerEnd(p.alvo.cursor).join())) { x.atalho = (x.atalho || 0) + 1; if (p.tipo === "rota") falha(sit.id, "há rota menor", p); } }
      if (p.toques) { x.min = Math.min(x.min, p.toques); x.max = Math.max(x.max, p.toques); } if (p.armadilha && Me.norm(p.armadilha.v) === Me.norm(p.alvo.digita)) x.arm = (x.arm || 0) + 1;
    } }
  console.log(B.id, Object.entries(res).map(([k, v]) => k + ": " + v.dif.size + " diferentes, toques " + (v.max ? v.min + "-" + v.max : "-") + (v.atalho ? ", caminho menor em " + v.atalho : "") + (v.arm ? ", armadilha igual à certa " + v.arm : "")).join("\n    "));
  for (const F of B.fases) for (const [c, s] of F.lutas.concat(F.chefe.rodadas)) if (!B.situacoes[c] || (s !== "*" && !B.situacoes[c].some((q) => q.id === s))) { ruins++; console.log("fase com situação inexistente", F.nome, c, s); }
}
console.log(tot + " problemas, " + ruins + " falhas"); process.exit(ruins ? 1 : 0);
