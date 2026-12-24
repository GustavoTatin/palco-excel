/* Cavaleiro A1: as peças que montam um problema de planilha.
   Cada TIPO sabe sortear a planilha e a resposta. O texto, os comandos e a ordem vêm do bloco (blocos/*.js): bloco novo é conteúdo.
   Problema pronto = { cmd, forma, cena, pergunta, dica, porque, def, alvo, toques, ideal, teclas, ... }
   forma: "fazer" (chegar com poucos toques), "prever" (tocar onde vai parar), "digita" (ler e responder), "qual" (que comando fez isso?). */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, end = Me.end;
  const ent = (r, a, b) => a + Math.floor(r() * (b - a + 1)), um = (r, L) => L[Math.floor(r() * L.length)];
  const mistura = (r, L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const COISAS = ["Maçã", "Pão", "Queijo", "Corda", "Tocha", "Flecha", "Escudo", "Elmo", "Mapa", "Lança", "Sino", "Mel", "Lenha", "Bota", "Vela", "Chave"];
  const GENTE = ["Alda", "Bento", "Caio", "Dora", "Elis", "Fábio", "Gil", "Hugo", "Iara", "Joel", "Lia", "Mauro", "Nina", "Otto", "Pilar", "Rute", "Saulo", "Tina", "Ugo", "Vera", "Zeca", "Ivo", "Mel", "Rui"];
  const CTRL4 = ["Ctrl+ArrowDown", "Ctrl+ArrowRight", "Ctrl+ArrowUp", "Ctrl+ArrowLeft"], S4 = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"], TODAS = CTRL4.concat(S4);
  const andar = (M, L) => { L.forEach((t) => Me.faz(M, t)); const s = Me.sel(M); return end(s.ar, s.ac); };

  /* quatro respostas: a certa e três que nascem de erros de verdade */
  function quatro(r, certa, cand) { const L = [certa], n = (v) => Me.norm(v); for (const v of cand) if (L.length < 4 && v !== undefined && v !== null && v !== "" && !(typeof v === "number" && v <= 0) && !L.some((q) => n(q) === n(v))) L.push(v); let k = 1; while (L.length < 4) { const v = typeof certa === "number" ? certa + k : certa + k; if (!L.some((q) => n(q) === n(v))) L.push(v); k++; } return mistura(r, L).map(String); }
  const vizinhos = (e) => { const q = Me.lerEnd(e), l = e.replace(/\d+/, ""), n = e.replace(/\D+/, ""), P = raiz.PlanilhaPalco, inv = l.length > 1 ? l.split("").reverse().join("") : P.colLetra(q[1] + 2); return [n + l, inv !== l ? inv + n : end(q[0], q[1] + 1), end(q[0] + 1, q[1]), l + n.split("").reverse().join("")].filter((v) => v !== e && !/\D0/.test(v)); };

  const TIPOS = {
    /* uma coluna com buracos: Ctrl+seta para de borda em borda */
    coluna(r, f) {
      const c = ent(r, 1, 3), cel = {}, tom = {}, n = f.saltos || 1, B = [], perto = f.forma === "prever" || f.forma === "qual", ini = f.mapa ? 1 : ent(r, 1, perto ? 2 : 3); let y = ini;
      cel[end(y - 1, c)] = f.titulo || "TRILHA"; tom[end(y - 1, c)] = "cab";
      if (perto) { const a = ini > 1 ? 3 : ent(r, 3, 4), g = ent(r, 1, 2), b = ent(r, 2, 3); let k = y; for (let i = 0; i < a; i++) cel[end(k++, c)] = um(r, COISAS); k += g; const x = k; for (let i = 0; i < b; i++) cel[end(k++, c)] = um(r, COISAS); B.push([y, y + a - 1], [x, k - 1]); }
      else if (f.mapa) { y = 1; const a = ent(r, 2, 3), g = ent(r, 1, 2), b = ent(r, 2, Math.min(3, 7 - a - g)), x = y + a + g; for (let i = 0; i < a; i++) cel[end(y + i, c)] = um(r, COISAS); for (let i = 0; i < b; i++) cel[end(x + i, c)] = um(r, COISAS); B.push([y, y + a - 1], [x, x + b - 1]); }
      else for (let i = 0; i < Math.ceil((n + 1) / 2) + 1; i++) { const t = ent(r, 14, i ? 90 : 60) * (f.longo ? 9 : 1); for (let k = 0; k < t; k++) cel[end(y + k, c)] = um(r, COISAS); B.push([y, y + t - 1]); y += t + ent(r, 2, 9); }
      Object.keys(cel).forEach((k) => { if (!tom[k]) tom[k] = "cheia"; }); if (c < 3 && r() < .6) B.forEach(([a, b]) => { for (let k = a; k <= b; k++) { cel[end(k, c + 1)] = ent(r, 2, 98); } });
      const sobe = f.sobe, comeco = sobe ? B[B.length - 1][1] : B[0][0], def = { abas: [{ nome: "Trilha", cel, tom }], cursor: end(comeco, c) }, dir = sobe ? "Ctrl+ArrowUp" : "Ctrl+ArrowDown";
      if (f.forma === "prever") { const k = f.saltos || 1, M = Me.nova(def), ideal = Array(k).fill(dir), alvo = andar(M, ideal); return { def, ideal, prever: alvo, mostra: ideal.map(Me.nomeTecla) }; }
      if (f.forma === "qual") { const M = Me.nova(def), fim = andar(M, [dir]), T = [dir, "ArrowDown", "PageDown", "Ctrl+ArrowRight"]; return { def, ideal: [dir], de: def.cursor, para: fim, opcoes: mistura(r, T), certa: dir }; }
      const M = Me.nova(def); let ideal = Array(n).fill(dir), alvo, troca;
      if (f.meio) { const k = ent(r, 1, 2); troca = { N: k > 1 ? "duas linhas" : "uma linha" }; ideal = ideal.concat(Array(k).fill(sobe ? "ArrowDown" : "ArrowUp")); }
      if (f.curto) ideal = Array(ent(r, 2, 3)).fill("ArrowDown");
      alvo = andar(M, ideal); tom[alvo] = "bandeira"; return { def, ideal, alvo: { cursor: alvo }, toques: ideal.length, troca };
    },
    /* mapa que cabe na tela: planejar a rota. A caveira é onde não se pode parar */
    rota(r, f) {
      const par = f.par || 3;
      for (let tent = 0; tent < 400; tent++) {
        const cel = {}, tom = {}, L = 8, C = 6, cheio = f.densidade || .42; for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) if (r() < cheio) cel[end(i, j)] = um(r, COISAS);
        const ini = [ent(r, 0, 2), ent(r, 0, 2)]; cel[end(...ini)] = "Celo"; const def = { abas: [{ nome: "Labirinto", cel, tom }], cursor: end(...ini) }, M = Me.nova(def), V = Me.busca(M, ini, TODAS.concat("Ctrl+End", "Ctrl+Home"), par + 1), W = Me.busca(M, ini, CTRL4, par);
        const cand = [...W].filter(([k, p]) => { const [a, b] = k.split(",").map(Number); const alt = V.get(k); return p.length === par && alt && alt.length === par && !(a === 0 && b === 0) && a < L && b < C && cel[end(a, b)] && new Set(p).size >= Math.min(3, par); }); if (!cand.length) continue;
        const [k, p] = um(r, cand), alvo = end(...k.split(",").map(Number)); Object.keys(cel).forEach((q) => tom[q] = "cheia"); tom[alvo] = "bandeira"; cel[alvo] = "Fim";
        if (f.forma === "prever") return { def, ideal: p, prever: alvo, mostra: p.map(Me.nomeTecla), semBandeira: true };
        return { def, ideal: p, alvo: { cursor: alvo }, toques: par };
      }
      throw Error("rota");
    },
    /* a última célula usada fica no cruzamento da última linha com a última coluna, mesmo vazia */
    extremos(r, f) {
      const cel = {}, tom = {}, perto = f.forma === "prever", nl = perto ? 4 : ent(r, 30, 220), nc = 3, x = perto ? 5 : ent(r, 6, 22), y0 = 1; ["Nome", "Item", "Qtd"].forEach((t, j) => { cel[end(0, j)] = t; tom[end(0, j)] = "cab"; });
      for (let i = 0; i < nl; i++) { cel[end(y0 + i, 0)] = um(r, GENTE); cel[end(y0 + i, 1)] = um(r, COISAS); cel[end(y0 + i, 2)] = ent(r, 1, 90); } if (f.nota !== false) { const yn = perto ? ent(r, 1, 3) : ent(r, 3, 20); cel[end(yn, x)] = "Nota"; tom[end(yn, x)] = "destaque"; if (perto && r() < .5) { const ye = nl + 2; cel[end(ye, 1)] = "fim"; tom[end(ye, 1)] = "destaque"; } }
      const def = { abas: [{ nome: "Celeiro", cel, tom }], cursor: end(ent(r, 1, 3), ent(r, 0, 2)) }, M = Me.nova(def), u = Me.at(M).a.usado(), fim = end(u.r2, u.c2);
      if (f.forma === "prever") return { def, ideal: ["Ctrl+End"], prever: fim, mostra: ["Ctrl + End"] };
      const PL = raiz.PlanilhaPalco.colLetra; if (f.forma === "digita") return { ops: f.coluna ? quatro(r, PL(u.c2 + 1), [PL(u.c2 + 2), PL(3), PL(u.c2), PL(u.c2 + 3)]) : quatro(r, u.r2 + 1, [u.r2, u.r2 + 2, nl, u.r2 + 11]), def, ideal: ["Ctrl+End", { digita: f.coluna ? raiz.PlanilhaPalco.colLetra(u.c2 + 1) : u.r2 + 1 }], alvo: { digita: f.coluna ? raiz.PlanilhaPalco.colLetra(u.c2 + 1) : u.r2 + 1 }, toques: 4, letras: !!f.coluna };
      let ideal = ["Ctrl+End"]; if (f.volta) { def.cursor = fim; ideal = ["Ctrl+Home"]; } if (f.canto) { ideal = ["Ctrl+End", "Home"]; def.cursor = end(ent(r, 1, 3), ent(r, 1, 2)); }
      const M2 = Me.nova(def), alvo = andar(M2, ideal); tom[alvo] = "bandeira"; return Object.assign({ def, ideal, alvo: { cursor: alvo }, toques: ideal.length }, f.canto ? { baralho: ["Ctrl+End", "Home", "Ctrl+Home"] } : {});
    },
    /* um endereço leva a outro: F5 (ou Caixa de Nome) */
    endereco(r, f) {
      const P = raiz.PlanilhaPalco, cel = {}, tom = {}, rnd = () => end(ent(r, 120, 980), ent(r, 27, 90)); cel.B2 = f.placa || "O baú está em"; tom.B2 = "cab";
      if (f.onde || f.quem) { delete cel.B2; delete tom.B2; mistura(r, COISAS).slice(0, 14).forEach((w) => { let a; do a = end(ent(r, 0, 7), ent(r, 0, 5)); while (cel[a]); cel[a] = w; }); let q; const L = Object.keys(cel), troc = (e) => { const v = Me.lerEnd(e); return end(v[1], v[0]); }; q = f.quem ? um(r, L.filter((e) => { const v = Me.lerEnd(e); return v[0] !== v[1]; })) : end(ent(r, 1, 7), ent(r, 1, 5)); const def = { abas: [{ nome: "Mapa", cel, tom }], cursor: "A1" };
        if (f.onde) return { def, ideal: [{ em: q }], prever: q, mostra: [], troca: { END: q }, tocou: true };
        const o = mistura(r, L.filter((e) => e !== q)), t = troc(q); return { def, ideal: [{ em: q }, { digita: cel[q] }], alvo: { digita: cel[q] }, toques: 6, troca: { END: q }, ops: quatro(r, cel[q], [cel[t], ...o.filter((e) => Me.lerEnd(e)[1] === Me.lerEnd(q)[1]).slice(0, 1).map((e) => cel[e]), ...o.map((e) => cel[e])]) }; }
      if (f.forma === "digita") { const a = [ent(r, 3, 6), ent(r, 1, 4)], y = ent(r, 40, 700), c = ent(r, 28, 60), alvo = end(a[0] + y, a[1] + c); cel[alvo] = "Baú"; tom[alvo] = "bau"; const cur = end(a[0] + y - 2, a[1] + c - 1); for (let i = 0; i < 9; i++) cel[end(y + ent(r, 0, 9), c + ent(r, 0, 6))] = cel[alvo] && um(r, COISAS); cel[alvo] = "Baú"; delete cel.B2; delete tom.B2; return { def: { abas: [{ nome: "Mapa", cel, tom }], cursor: cur }, ideal: [{ em: alvo }, { digita: alvo }], alvo: { digita: alvo }, toques: 6, ops: quatro(r, alvo, vizinhos(alvo)) }; }
      if (f.faixa) { const l = ent(r, 200, 700), c = ent(r, 28, 60), a = end(l, c), b = end(l + ent(r, 3, 5), c + ent(r, 1, 2)), fx = a + ":" + b, q = Me.lerFaixa(fx); cel.B3 = fx; tom.B3 = "destaque"; for (let i = q.r1; i <= q.r2; i++) for (let j = q.c1; j <= q.c2; j++) { cel[end(i, j)] = ent(r, 10, 99); tom[end(i, j)] = "cheia"; } return { def: { abas: [{ nome: "Mapa", cel, tom }], cursor: "B2" }, ideal: [{ ir: fx }], alvo: { sel: fx }, toques: 1, irs: mistura(r, [fx, b + ":" + end(q.r2 + 3, q.c2 + 1), a, end(q.r1, q.c1) + ":" + end(q.r2 + 1, q.c2 + 1)]) }; }
      const n = f.pulos || 1, L = Array.from({ length: n }, rnd); let de = "B3"; L.forEach((e, i) => { cel[de] = i || !f.fala ? e : "coluna " + e.replace(/\d+/, "") + ", linha " + e.replace(/\D+/, ""); tom[de] = "destaque"; de = e; }); cel[de] = "Baú"; tom[de] = "bau";
      return { def: { abas: [{ nome: "Mapa", cel, tom }], cursor: "B2" }, ideal: L.map((e) => ({ ir: e })), alvo: { cursor: de }, toques: n, irs: mistura(r, n > 1 ? [...L, ...vizinhos(L[0]).filter((v) => Me.lerEnd(v)).slice(0, 1), ...vizinhos(L[n - 1]).filter((v) => Me.lerEnd(v)).slice(0, 1)] : quatro(r, L[0], vizinhos(L[0]))) };
    },
    /* lista comprida para olhar tela por tela */
    lista(r, f) {
      const cel = {}, tom = {}, n = ent(r, 56, 88), y0 = ent(r, 3, 7); cel[end(y0 - 1, 1)] = "Nº"; cel[end(y0 - 1, 2)] = "Nome"; tom[end(y0 - 1, 1)] = tom[end(y0 - 1, 2)] = "cab"; for (let i = 0; i < n; i++) { cel[end(y0 + i, 1)] = i + 1; cel[end(y0 + i, 2)] = um(r, GENTE); }
      if (f.conta) { const k = ent(r, 3, 6), usados = new Set(); while (usados.size < k) usados.add(ent(r, 6, n - 2)); usados.forEach((i) => { tom[end(y0 + i, 2)] = "pintada"; }); return { def: { abas: [{ nome: "Convidados", cel, tom }], cursor: end(y0, 2) }, porque: "São " + k + " nomes pintados, nas linhas " + [...usados].sort((a, b) => a - b).map((i) => y0 + i + 1).join(", ").replace(/, (\d+)$/, " e $1") + ". Page Down vira uma tela por vez, e nenhuma linha escapa.", ideal: Array(Math.ceil((n - 3) / 8)).fill("PageDown").concat({ digita: k }), alvo: { digita: k }, toques: 26, ops: quatro(r, k, [k + 1, k - 1, k + 2]) }; }
      const i = ent(r, 26, n - 4); tom[end(y0 + i, 2)] = "pintada"; return { def: { abas: [{ nome: "Convidados", cel, tom }], cursor: end(y0, 2) }, ideal: Array(Math.ceil((i - 2) / 8)).fill("PageDown").concat({ digita: y0 + i + 1 }), alvo: { digita: y0 + i + 1 }, toques: 20, ops: quatro(r, y0 + i + 1, [i + 1, y0 + i, y0 + i + 2]), armadilha: { v: i + 1, porque: "Esse é o Nº da lista. A pergunta é a linha da planilha, que fica no cabeçalho cinza, à esquerda." } };
    },
    /* selecionar e ler a barra de status */
    carga(r, f) {
      const n = ent(r, 14, 40), y0 = ent(r, 1, 3), c = ent(r, 1, 2), cel = {}, tom = {}, V = []; const cab = f.cab || ["Item", "Qtd"]; cab.forEach((t, j) => { cel[end(y0 - 1, c + j)] = t; tom[end(y0 - 1, c + j)] = "cab"; });
      for (let i = 0; i < n; i++) { cel[end(y0 + i, c)] = um(r, COISAS); let v = ent(r, 3, 60); if (f.texto && i > 1 && i < n - 1 && r() < .2) v = "falta"; V.push(v); }
      if (f.mede === "media") { let s = V.reduce((a, b) => a + b, 0), q = s % n; let i = 0; while (q > 0) { if (V[i % n] > 3) { V[i % n]--; q--; } i++; } }
      if (f.texto && !V.includes("falta")) V[3] = "falta"; V.forEach((v, i) => { cel[end(y0 + i, c + 1)] = v; });
      const nums = V.filter((v) => typeof v === "number"), R = { soma: nums.reduce((a, b) => a + b, 0), media: nums.reduce((a, b) => a + b, 0) / nums.length, contagem: V.length, contnum: nums.length, max: Math.max(...nums), min: Math.min(...nums) }[f.mede];
      const ideal = ["Ctrl+Shift+ArrowDown"]; if (/contnum|max|min/.test(f.mede)) ideal.push({ liga: f.mede }); ideal.push({ digita: R }); const so = nums.reduce((a, b) => a + b, 0), cand = { soma: [so - nums[nums.length - 1], so + n, Math.round(so / nums.length), so - nums[0]], media: [Math.round(so / nums.length) + 1, Math.round(so / nums.length) - 1, Math.max(...nums)], contagem: [V.length + 1, V.length - 1, V.length + y0], contnum: [V.length, nums.length - 1, V.length + 1], max: [Math.max(...nums) - 1, V.length, Math.max(...nums) - 2, 60], min: [Math.min(...nums) + 1, V.length, Math.min(...nums) + 2] }[f.mede];
      const p = { ops: quatro(r, R, cand), def: { abas: [{ nome: "Carroça", cel, tom }], cursor: end(y0, c + 1) }, ideal, alvo: { digita: R }, toques: 6 };
      if (/max|min/.test(f.mede)) p.porque = "Com a coluna selecionada, a barra de status mostra " + (f.mede === "max" ? "o Máximo" : "o Mínimo") + ": " + R + ". No Excel, o botão direito nessa barra liga a conta que faltar.";
      if (f.mede === "contnum") p.armadilha = { v: V.length, porque: "Essa é a Contagem: ela conta também o texto \"falta\". Para contar só números, ligue a Contagem Numérica." };
      return p;
    },
    /* selecionar o bloco exato */
    bloco(r, f) {
      const c = ent(r, 1, 2), y = ent(r, 1, 3), nl = f.ilha ? 6 : ent(r, 16, 60), nc = ent(r, 3, 4), cel = {}, tom = {}; for (let i = 0; i < nl; i++) for (let j = 0; j < nc; j++) { cel[end(y + i, c + j)] = j ? ent(r, 5, 99) : um(r, COISAS); tom[end(y + i, c + j)] = "cheia"; }
      let cur = end(y, c); if (f.ilha) { let q = 0; while (q < 3) { const i = ent(r, 1, nl - 2), j = ent(r, 1, nc - 2); if (cel[end(y + i, c + j)] !== undefined && !(i === 2 && j === 1)) { delete cel[end(y + i, c + j)]; } q++; } cel[end(y, c + 1)] = undefined; delete cel[end(y, c + 1)]; cur = end(y + 2, c + nc - 1); }
      const fx = end(y, c) + ":" + end(y + nl - 1, c + nc - 1); return { def: { abas: [{ nome: "Pátio", cel, tom }], cursor: cur }, ideal: f.ilha ? ["Ctrl+T"] : ["Ctrl+Shift+ArrowRight", "Ctrl+Shift+ArrowDown"], alvo: { sel: fx }, toques: f.ilha ? 1 : 2 };
    },
    /* achar uma palavra que você não sabe onde está: Ctrl+L */
    procura(r, f) {
      const cel = {}, tom = {}, alvos = mistura(r, ["Dragão", "Coroa", "Tesouro", "Feitiço", "Rubi", "Cálice"]).slice(0, 3), nl = ent(r, 260, 700); for (let k = 0; k < 170; k++) { const a = end(ent(r, 0, nl), ent(r, 0, 20)); cel[a] = um(r, COISAS); }
      const L = alvos.map((w, i) => { let a; do a = [ent(r, 40 + i * 50, nl), ent(r, 6, 19)]; while (cel[end(...a)] || cel[end(a[0], a[1] + 1)]); const v = ent(r, 100, 990); cel[end(...a)] = w; tom[end(...a)] = "bau"; cel[end(a[0], a[1] + 1)] = v; return { w, e: end(...a), v }; });
      const q = L[0], def = { abas: [{ nome: "Reino", cel, tom }], cursor: "A1" }; tom[q.e] = f.forma === "fazer" ? "bandeira" : "bau";
      if (f.forma === "fazer") return { def, ideal: [{ acha: q.w }], alvo: { cursor: q.e }, toques: 1, achas: mistura(r, L.map((x) => x.w).concat(um(r, COISAS))), troca: { PALAVRA: q.w } };
      return { def, ideal: [{ acha: q.w }, { digita: q.v }], alvo: { digita: q.v }, toques: 4, achas: mistura(r, L.map((x) => x.w).concat(um(r, COISAS))), ops: quatro(r, q.v, [L[1].v, L[2].v, q.v + 10]), troca: { PALAVRA: q.w } };
    },
    /* selecionar um pedaço pequeno, célula a célula: Shift+seta */
    trecho(r) {
      const cel = {}, tom = {}, y = ent(r, 1, 3), c = ent(r, 0, 1), nl = 6, nc = 5; for (let i = 0; i < nl; i++) for (let j = 0; j < nc; j++) { cel[end(y - 1 + i, c + j)] = ent(r, 10, 99); }
      const i0 = y + ent(r, 0, 1), j0 = c + ent(r, 0, 1), dl = ent(r, 1, 2), dc = ent(r, 1, 2), a = end(i0, j0), fx = a + ":" + end(i0 + dl, j0 + dc); for (let i = 0; i <= dl; i++) for (let j = 0; j <= dc; j++) tom[end(i0 + i, j0 + j)] = "destaque";
      return { def: { abas: [{ nome: "Muralha", cel, tom }], cursor: a }, ideal: Array(dc).fill("Shift+ArrowRight").concat(Array(dl).fill("Shift+ArrowDown")), alvo: { sel: fx }, toques: dl + dc, troca: { FAIXA: fx } };
    },
    /* a resposta mora em outra aba */
    abas(r, f) {
      const s1 = ent(r, 1200, 9800), s2 = ent(r, 1200, 9800), porta = { nome: "Porta", cel: { B2: "Senha?" }, tom: { B2: "cab" } }, sala = (nome, s) => ({ nome, cel: { B2: "Senha", C2: s }, tom: { B2: "cab", C2: "destaque" } }), nomes = mistura(r, ["Cofre", "Porão", "Torre", "Adega"]);
      if (f.duas) { const A = [sala(nomes[0], s1), porta, sala(nomes[1], s2)], qual = ent(r, 0, 1); return { def: { abas: A, aba: 1, cursor: "B2" }, troca: { SALA: nomes[qual] }, ideal: [qual ? "Ctrl+PageDown" : "Ctrl+PageUp", { digita: qual ? s2 : s1 }], alvo: { digita: qual ? s2 : s1 }, toques: 4, ops: quatro(r, qual ? s2 : s1, [qual ? s1 : s2, s1 + 100, s2 - 100]), armadilha: { v: qual ? s1 : s2, porque: "Essa é a senha da outra aba. Confira o nome da guia lá embaixo antes de ler." } }; }
      if (f.maior) { const A = [porta, sala(nomes[0], s1), sala(nomes[1], s2)], R = Math.max(s1, s2); return { def: { abas: A, cursor: "B2" }, troca: { SALA: nomes[0], SALA2: nomes[1] }, ideal: ["Ctrl+PageDown", "Ctrl+PageDown", { digita: R }], alvo: { digita: R }, toques: 5, ops: quatro(r, R, [Math.min(s1, s2), s1 + s2, R + 100]), armadilha: { v: Math.min(s1, s2), porque: "Essa é a menor das duas. Passe pelas duas abas e compare." } }; }
      return { def: { abas: [porta, sala(nomes[0], s1)], cursor: "B2" }, troca: { SALA: nomes[0] }, ideal: ["Ctrl+PageDown", { digita: s1 }], alvo: { digita: s1 }, toques: 3, ops: quatro(r, s1, [s1 + 90, s1 - 100, s1 + 9]) };
    },
    /* mouse: borda move, Ctrl na borda copia */
    ponteiro(r, f) {
      const w = um(r, COISAS), a = end(ent(r, 1, 2), ent(r, 0, 1)), b = end(ent(r, 4, 5), ent(r, 2, 3)), cel = { [a]: w }, tom = { [a]: "cheia", [b]: "destino" }; let k = 0; while (k < 3) { const q = end(ent(r, 0, 5), ent(r, 0, 3)); if (!cel[q] && !tom[q]) { cel[q] = um(r, COISAS); k++; } }
      return { def: { abas: [{ nome: "Depósito", cel, tom }], cursor: a }, ideal: [Object.assign({ pega: "borda", ate: b }, f.copia ? { ctrl: true } : {})], alvo: { mundo: f.copia ? { [a]: w, [b]: w } : { [a]: "", [b]: w } }, toques: 1, troca: { COISA: w, DE: a, PARA: b } };
    },
    /* mouse: a alça continua a sequência, ou repete */
    alca(r, f) {
      const c = ent(r, 0, 2), y = 0, SEQ = { dias: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"], meses: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"], bau: [1, 2, 3, 4, 5, 6].map((i) => "Baú " + i) }; let V, ini;
      if (f.serie === "passo") { const p = um(r, [2, 3, 5, 10]), v0 = p * ent(r, 1, 4); V = [0, 1, 2, 3, 4, 5].map((i) => v0 + p * i); ini = 2; } else if (f.serie === "igual") { V = Array(6).fill(ent(r, 5, 60)); ini = 1; } else { V = SEQ[f.serie || um(r, ["dias", "meses", "bau"])]; ini = 1; }
      const cel = {}, tom = {}, mundo = {}; V.forEach((v, i) => { const id = end(y + i, c); if (i < ini) cel[id] = v; tom[id] = i < ini ? "cheia" : "destino"; mundo[id] = v; });
      const PQ = { passo: "Um número sozinho só se repete. Com os dois primeiros selecionados, o Excel descobre o passo e a alça continua a sequência.", igual: "Um número sozinho, puxado pela alça, se repete. Para repetir, o gesto é puxar pela alça, no canto de baixo.", outra: "Dias, meses e nomes com número, como \"Baú 1\", continuam a partir de uma célula só. O gesto é puxar pela alça, no canto de baixo." };
      if (f.forma === "escolha") { const v = ent(r, 5, 40), p = um(r, [2, 5, 10]), um1 = f.um; const base = um1 ? [v] : [v, v + p]; const cont = um1 ? [v, v, v] : [v + 2 * p, v + 3 * p, v + 4 * p], er = um1 ? [[v + 1, v + 2, v + 3], [v * 2, v * 3, v * 4]] : [[v, v + p, v], [v + p + 1, v + p + 2, v + p + 3]]; const cel2 = {}; const t2 = {}; base.forEach((x, i) => { cel2[end(i, 1)] = x; t2[end(i, 1)] = "cheia"; }); for (let i = 0; i < 3; i++) t2[end(base.length + i, 1)] = "destino"; const txt = (L) => L.join(", "); return { def: { abas: [{ nome: "Oficina", cel: cel2, tom: t2 }], cursor: "B1", selecao: "B1:" + end(base.length - 1, 1) }, opcoes: mistura(r, [cont, ...er].map(txt)), certa: txt(cont), porque: um1 ? "Um número sozinho não mostra passo nenhum, então a alça só o repete." : "Com dois números selecionados, o Excel vê o passo entre eles e continua somando o mesmo tanto.", ideal: [{ pega: "alca", ate: end(base.length + 2, 1) }], troca: { BASE: txt(base) } }; }
      const fim = end(y + 5, c), ideal = []; if (ini === 2) ideal.push({ pega: "meio", ate: end(y + 1, c) }); ideal.push({ pega: "alca", ate: fim });
      return { def: { abas: [{ nome: "Oficina", cel, tom }], cursor: end(y, c) }, ideal, porque: PQ[f.serie] || PQ.outra, alvo: { mundo }, toques: ideal.length, troca: { DE: end(y, c), PARA: fim } };
    }
  };

  /* os botões da luta: cada um é um comando inteiro. Entram os que resolvem e outros que a pessoa já conhece, até quatro */
  const BARALHO = {
    coluna: ["Ctrl+ArrowUp", "ArrowUp", "Ctrl+ArrowDown", "ArrowDown"], rota: ["Ctrl+ArrowUp", "Ctrl+ArrowLeft", "Ctrl+ArrowDown", "Ctrl+ArrowRight"],
    extremos: ["Ctrl+End", "Ctrl+Home", "Home", "Ctrl+ArrowDown", "Ctrl+ArrowRight"], endereco: ["F5", "Ctrl+ArrowDown", "Ctrl+End", "PageDown", "Ctrl+ArrowRight"],
    lista: ["PageDown", "Ctrl+ArrowDown", "PageUp"], abas: ["Ctrl+PageDown", "Ctrl+PageUp", "PageDown", "Ctrl+ArrowRight"], procura: ["Ctrl+L", "F5", "PageDown", "Ctrl+End"],
    bloco: ["Ctrl+Shift+ArrowRight", "Ctrl+Shift+ArrowDown", "Ctrl+T", "Ctrl+ArrowDown", "Shift+ArrowDown"], carga: ["Ctrl+Shift+ArrowDown", "Ctrl+ArrowDown", "Shift+ArrowDown", "PageDown"], trecho: ["Shift+ArrowRight", "Shift+ArrowDown", "Ctrl+Shift+ArrowRight", "ArrowRight"], conta: ["Ctrl+Shift+ArrowDown", "Ctrl+ArrowDown", "Shift+ArrowDown", { liga: "max" }, { liga: "min" }, { liga: "contnum" }]
  };
  const DONO = (q) => typeof q !== "string" ? null : /^Ctrl\+Shift/.test(q) ? "selecao" : /^Shift/.test(q) ? "estica" : /^Ctrl\+Arrow/.test(q) ? "salto" : /^(Ctrl\+(End|Home)|Home)$/.test(q) ? "extremos" : q === "F5" ? "irpara" : /^Page/.test(q) ? "pagina" : /^Ctrl\+Page/.test(q) ? "abas" : q === "Ctrl+L" ? "localizar" : q === "Ctrl+T" ? "regiao" : null;
  const botaoDe = (q) => typeof q === "string" ? q : q.ir ? "F5" : q.acha ? "Ctrl+L" : q;
  function baralho(r, p, sabe) {
    if (p.forma === "prever" || p.forma === "qual" || p.forma === "escolha" || p.forma === "viu" || (p.tipo === "endereco" && p.forma === "digita")) return [];
    if (p.tipo === "ponteiro" || p.tipo === "alca") { const f = p.ideal[p.ideal.length - 1].ate, L = [{ pega: "borda", ate: f }, { pega: "borda", ate: f, ctrl: true }, { pega: "alca", ate: f }]; if (p.ideal.length > 1) L.splice(1, 0, p.ideal[0]); else L.push({ pega: "meio", ate: f }); if (p.tipo === "ponteiro") return mistura(r, L); return mistura(r, L); }
    const S = JSON.stringify, L = [], conta = p.tipo === "carga" && p.ideal.some((q) => q.liga), max = p.tipo === "lista" ? 2 : conta ? 6 : 4, por = (q) => { if (L.length < max && !L.some((x) => S(x) === S(q))) L.push(q); }; p.ideal.filter((q) => q.digita === undefined).forEach((q) => por(botaoDe(q)));
    const base = BARALHO[conta ? "conta" : p.tipo]; for (const q of base) { const d = DONO(q); if (!sabe || !d || sabe.has(d)) por(q); } for (const q of ["ArrowDown", "ArrowRight", "ArrowUp"]) por(q);
    const O = p.tipo === "coluna" || p.tipo === "rota" ? BARALHO[p.tipo].filter((q) => L.includes(q)) : null; return O || mistura(r, L);
  }

  /* quando o sorteio já sai resolvido (lista que nasceu em ordem), sorteia de novo */
  function sorteia(r, tipo, f) { for (let i = 0; ; i++) try { return TIPOS[tipo](r, f); } catch (e) { if (e.message !== "nada mudou" || i > 40) throw e; } }

  /* junta o sorteio com o texto da situação */
  function montar(r, bloco, sit, apoio, sabe) {
    if (sit.forma === "situacao") { const R = CA1.ROTEIROS && CA1.ROTEIROS[sit.roteiro.slice(0, 3).toUpperCase()], q = R && R.situacoes.find((x) => x.id === sit.roteiro), C = bloco.comandos[sit.cmd]; return { id: sit.id, cmd: sit.cmd, forma: "situacao", tipo: "situacao", nome: C.nome, golpe: C.golpe, cena: q.pede, pergunta: q.decidir.pergunta, dica: C.dica, porque: C.porque, apoio: 2, baralho: [], situ: q }; }
    const f = Object.assign({ forma: sit.forma }, sit.cfg), q = sorteia(r, sit.tipo, f), tr = (t) => String(t).replace(/\{(\w+)\}/g, (_, k) => q.troca && q.troca[k] !== undefined ? q.troca[k] : "{" + k + "}"), cena = Array.isArray(sit.cena) ? um(r, sit.cena) : sit.cena;
    const C = bloco.comandos[sit.cmd], p = Object.assign({ id: sit.id, cmd: sit.cmd, forma: sit.forma, tipo: sit.tipo, nome: C.nome, golpe: C.golpe, cena: tr(cena), pergunta: tr(sit.pergunta), dica: tr(sit.dica || C.dica), porque: tr(sit.porque || C.porque), apoio: apoio === undefined ? 2 : apoio }, q);
    p.par = q.toques; p.baralho = q.baralho || baralho(r, p, sabe); return CA1.duas.corta(p, r);
  }
    Object.assign(CA1, { TIPOS_PROBLEMA: TIPOS, montarProblema: montar });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
