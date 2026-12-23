/* Confere os problemas de um bloco: a solução indicada resolve, cabe nos toques, o caminho mais curto não é menor e o jeito ingênuo falha.
   uso: node testes/conferir-bloco.js [sorteios por situação] */
const path = require("path"), J = path.join(__dirname, ".."); for (const f of ["motor/formula", "motor/formato", "motor/calc", "motor/planilha", "js/mesa", "js/mesa-ops", "js/problemas", "js/blocos/e01", "js/blocos/e02", "js/blocos/e03", "js/blocos/e04", "js/blocos/e05", "roteiros/e01", "roteiros/e02", "roteiros/e03", "roteiros/e04", "roteiros/e05", "js/logica"]) require(path.join(J, f + ".js"));
const C = globalThis.CA1, Me = C.mesa, N = +process.argv[2] || 200; let tot = 0, ruins = 0; const falha = (id, m, p) => { if (ruins++ < 25) console.log("FALHA", id, m, JSON.stringify(p.ideal), JSON.stringify(p.alvo), p.prever || ""); };
for (const B of C.BLOCOS) {
  const res = {};
  for (const cmd of B.proprios) for (const sit of B.situacoes[cmd]) { if (sit.forma === "situacao") { if (!C.montarProblema(C.semente(1), B, Object.assign({ cmd }, sit), 2).situ) falha(sit.id, "situação fora do roteiro", {}); continue; } const x = res[sit.id] = { min: 99, max: 0, dif: new Set() };
    for (let i = 0; i < N; i++) { const p = C.montarProblema(C.semente(i * 7919 + 13), B, Object.assign({ cmd }, sit), 2, i % 2 ? null : new Set([cmd, "salto"])); tot++; const cab = JSON.stringify(p.def.abas.map((a) => a.cel)) + p.def.cursor; x.dif.add(cab + JSON.stringify(p.alvo || p.prever || p.certa));
      if (/\{|undefined|NaN/.test(p.cena + p.pergunta + p.dica + p.porque)) falha(sit.id, "texto", p);
      const nova = () => { const M = Me.nova(p.def); if (p.def.selecao) Me.faz(M, { em: p.def.selecao }); return M; }; const M = nova(); let resp, tq = 0;
      if (p.alvo && p.alvo.digita === undefined && Me.chegou(M, p.alvo)) falha(sit.id, "já começa resolvido", p);
      for (const q of p.ideal) { if (!Me.faz(M, q)) falha(sit.id, "passo recusado " + JSON.stringify(q), p); if (q.digita !== undefined) resp = q.digita; else if (!q.liga) tq++; }
      const s = Me.sel(M), aq = Me.end(s.ar, s.ac);
      if (p.alvo) { if (!Me.chegou(M, p.alvo, resp)) falha(sit.id, "solução não resolve, parou em " + aq, p); if (tq > p.toques) falha(sit.id, "não cabe nos toques", p); }
      if (p.para) { const z = Me.sel(M); if (Me.end(z.r2, z.c2) !== p.para) falha(sit.id, "foi até " + Me.end(z.r2, z.c2), p); }
      if (p.vistas !== undefined) { const Q = Me.at(M).filtro.q; let n = 0; for (let l = Q.r1 + 1; l <= Q.r2; l++) if (!Me.at(M).a.linOculta[l]) n++; if (n !== p.vistas) falha(sit.id, "aparecem " + n, p); }
      if (p.prever && !p.apostou && aq !== p.prever) falha(sit.id, "previsão errada: " + aq, p);
      if (p.alvo && (p.alvo.estado || p.alvo.areas)) { /* nenhum outro caminho mais curto com os mesmos botões */
        const op = p.baralho.reduce((L, q) => L.concat(q === "Ctrl+U" ? p.trocas.map((x) => ({ troca: x })) : q.op === "nome" ? p.nomes.map((x) => ({ renomeia: x })) : [q]), []); let F = [[]], curto = 0; for (let n = 1; n < p.ideal.length && n < 3 && !curto && i < 40; n++) { const N = []; for (const c of F) for (const q of op) { const K = nova(); let ok = true; for (const z of c.concat([q])) if (Me.faz(K, z) === false) { ok = false; break; } if (!ok) continue; if (Me.chegou(K, p.alvo)) { curto = 1; falha(sit.id, "caminho menor " + JSON.stringify(c.concat([q])), p); break; } N.push(c.concat([q])); } F = N; } }
      M.pasta.garante(); const vale = (id) => { const z = Me.lerEnd(id), v = Me.at(M).a.valor(z[0], z[1]); return v && v.e ? v.e : v; };
      if (p.chega !== undefined && vale(p.prever) !== p.chega) falha(sit.id, "em " + p.prever + " ficou " + vale(p.prever) + ", não " + p.chega, p);
      if (p.fica && vale(p.fica[0]) !== p.fica[1]) falha(sit.id, "em " + p.fica[0] + " ficou " + vale(p.fica[0]), p);
      if (p.ve) { const z = Me.lerEnd(p.ve[0]), t = globalThis.PlanilhaPalco.formata(vale(p.ve[0]), Me.at(M).a.cel(z[0], z[1]).nf || "General"); if (t !== p.ve[1]) falha(sit.id, "em " + p.ve[0] + " aparece " + t, p); }
      const cl = (id) => { const z = Me.lerEnd(id); return Me.at(M).a.cel(z[0], z[1]) || {}; };
      if (p.formula && globalThis.PlanilhaPalco.enParaPt(cl(p.formula[0]).f || "") !== p.formula[1]) falha(sit.id, "fórmula " + cl(p.formula[0]).f, p);
      if (p.formulas !== undefined) { let n = 0; Me.at(M).a.m.forEach((c) => { if (c.f) n++; }); if (n !== p.formulas) falha(sit.id, "somas " + n, p); }
      if (p.digitado && (cl(p.digitado).f || Me.at(M).a.valor(Me.lerEnd(p.digitado)[0], 1) !== p.certa)) falha(sit.id, "o digitado é outro", p);
      if (p.solto && (cl("F3").f.includes(p.solto) || Me.at(M).a.valor(1, Me.lerEnd(p.solto)[1]) !== p.certa)) falha(sit.id, "o mês solto é outro", p);
      if (p.conta) { let n = 0; Me.at(M).a.m.forEach((c) => { if (c.v === p.conta[0]) n++; }); if (n !== p.conta[1]) falha(sit.id, "mudaram " + n, p); }
      if (p.tipo === "congela" && p.forma === "escolha") { const g = Me.at(M).a.congela, ok = p.certa.toLowerCase().includes(g.l === 1 ? "a linha 1 " : "as linhas 1 a " + g.l) && p.certa.includes(g.c === 1 ? "coluna A" : "colunas A a B"); if (!ok) falha(sit.id, "congelou outra coisa", p); }
      if (p.tipo === "mostra" && p.forma === "escolha") { const L = p.def.some.linhas.map((v) => v + 1).join(" e "); if (!p.certa.endsWith(" " + L)) falha(sit.id, "oculto " + L, p); }
      if (p.tipo === "novaAba" && p.forma === "escolha") p.opcoes.forEach((o) => { const K = nova(); if ((Me.faz(K, { renomeia: o }) !== false) !== (o === p.certa)) falha(sit.id, "nome " + o, p); });
      if (p.tipo === "foraAba" && p.forma === "escolha") { M.pasta.garante(); if (vale("C2") !== "#REF!") falha(sit.id, "ficou " + vale("C2"), p); }
      if (p.prever) { const q = Me.lerEnd(p.prever); if (q[0] > 7 || q[1] > 5) falha(sit.id, "previsão fora da tela " + p.prever, p); }
      if (p.opcoes && (p.opcoes.length < 3 || new Set(p.opcoes).size !== p.opcoes.length || !p.opcoes.includes(p.certa))) falha(sit.id, "opções", p);
      if (p.ops && (p.ops.length !== 4 || new Set(p.ops.map(Me.norm)).size !== 4 || !p.ops.some((o) => Me.norm(o) === Me.norm(p.alvo.digita)))) falha(sit.id, "respostas " + p.ops, p); if (p.alvo && p.alvo.digita !== undefined && !p.ops) falha(sit.id, "sem respostas", p);
      for (const q of p.ideal) { if (q.ir && !p.irs.includes(q.ir)) falha(sit.id, "endereço fora da janela Ir para", p); if (q.troca && p.toques && !p.trocas.some((x) => x.join() === q.troca.join())) falha(sit.id, "troca fora da janela", p); if (q.renomeia && p.toques && !p.nomes.includes(q.renomeia)) falha(sit.id, "nome fora da janela", p); if (q.acha && !p.achas.includes(q.acha)) falha(sit.id, "palavra fora do Localizar", p); } if (p.toques && p.baralho.length) { const S = JSON.stringify, B = p.baralho.map((q) => S(q)); if (B.length !== 4 || new Set(B).size !== 4) falha(sit.id, "baralho " + B, p); for (const q of p.ideal) if (q.digita === undefined && !B.includes(S(typeof q === "string" ? q : q.ir ? "F5" : q.acha ? "Ctrl+L" : q.troca ? "Ctrl+U" : q.renomeia ? { op: "nome", nome: "Dar nome à aba" } : q))) falha(sit.id, "falta no baralho " + S(q), p); } if (p.irs && new Set(p.irs).size !== p.irs.length) falha(sit.id, "endereços repetidos " + p.irs, p);
      if (p.forma === "qual") for (const o of p.opcoes) if (o !== p.certa) { const K = nova(); Me.faz(K, o); const t = Me.sel(K); if (Me.end(t.ar, t.ac) === p.para) falha(sit.id, "outra tecla também serve: " + o, p); }
      if (p.tipo === "alca" && p.forma === "escolha") { const a = Me.at(M).a, q = Me.lerEnd(p.ideal[0].ate), v = [2, 1, 0].map((k) => a.valor(q[0] - k, q[1])).join(", "); if (v !== p.certa) falha(sit.id, "o motor dá " + v, p); }
      if (p.alvo && p.alvo.cursor && p.tipo !== "endereco") { const K = nova(), t = Me.sel(K), T = ["Ctrl+ArrowDown", "Ctrl+ArrowRight", "Ctrl+ArrowUp", "Ctrl+ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Ctrl+End", "Ctrl+Home"], V = Me.busca(K, [t.ar, t.ac], T, p.toques - 1); if (V.has(Me.lerEnd(p.alvo.cursor).join())) { x.atalho = (x.atalho || 0) + 1; if (p.tipo === "rota") falha(sit.id, "há rota menor", p); } }
      if (p.toques) { x.min = Math.min(x.min, p.toques); x.max = Math.max(x.max, p.toques); } if (p.armadilha && Me.norm(p.armadilha.v) === Me.norm(p.alvo.digita)) x.arm = (x.arm || 0) + 1;
    } }
  console.log(B.id, Object.entries(res).map(([k, v]) => k + ": " + v.dif.size + " diferentes, toques " + (v.max ? v.min + "-" + v.max : "-") + (v.atalho ? ", caminho menor em " + v.atalho : "") + (v.arm ? ", armadilha igual à certa " + v.arm : "")).join("\n    "));
  for (const F of B.fases) for (const [c, s] of F.lutas.concat(F.chefe.rodadas)) if (!B.situacoes[c] || (s !== "*" && !B.situacoes[c].some((q) => q.id === s))) { ruins++; console.log("fase com situação inexistente", F.nome, c, s); }
}
console.log(tot + " problemas, " + ruins + " falhas"); process.exit(ruins ? 1 : 0);
