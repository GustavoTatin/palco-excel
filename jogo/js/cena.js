/* Cavaleiro A1: a cena. Só desenha: lê o estado de logica.js e transforma eventos em espetáculo.
   Coordenadas lógicas: altura H = 420, chão dos pés em y = CHAO. Tudo roda em Canvas 2D. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const H = 378, CHAO = 306, U = 25, PI = Math.PI, TAU = PI * 2; // U: px lógicos por unidade dos modelos
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t);
  const sai = (t) => 1 - Math.pow(1 - cl(t, 0, 1), 3), elast = (t) => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1;
  const spr = (o, k, alvo, rig, am, dt) => { const v = k + "V"; o[v] = (o[v] || 0) + ((alvo - (o[k] || 0)) * rig - (o[v] || 0) * am) * dt; o[k] = (o[k] || 0) + o[v] * dt; }; // mola: passa do ponto e volta
  const RCOR = ["#d7dee8", "#5fb4ff", "#c08bff", "#ffc83d"];
  const FONTE = '"Celo Sans",sans-serif', TITULO = '"Celo Gotica","Celo Sans",serif';

  const TEMAS = [
    { ceu: ["#8cc4ee", "#c9d3e6", "#ffd9b0"], astro: ["#fff6d6", .74, 92, 30], nuvem: "rgba(255,255,255,.75)", serra: ["#a9a6da", "#c9a0b4", "#e2977e"], nevoa: "#ffe3ce",
      longe: ["pinheiro", "arvore", "pinheiro", "arvore2"], perto: ["arvore2", "arbusto", "cerca", "arvore2", "placa", "cogumelo", "pedra", "arbusto"], grama: ["#a9b05c", "#7a8a48", "#55633a"], laje: ["#ecd2a4", "#d9b07c", "#94704e"], letra: "#8a6a48", luz: "rgba(255,227,174,.07)", folhas: ["#f0a94a", "#e58a3a", "#ffd76b"], sombra: "rgba(40,50,20,.3)" },
    { ceu: ["#7d6bc0", "#cf8a9c", "#ffb06b"], astro: ["#ffd9a0", .7, 150, 44], nuvem: "rgba(255,205,190,.6)", serra: ["#9a7fc4", "#a8709a", "#b0685f"], nevoa: "#ffc9a0",
      longe: ["casa2", "arvore2", "moinho", "pinheiro", "casa"], perto: ["casa", "barraca", "cerca", "arvore2", "casa2", "placa", "arbusto", "cerca"], grama: ["#9a9a4a", "#6d7a38", "#48552c"], laje: ["#d9c8d6", "#b9a3b8", "#6d5672"], letra: "#6d5672", luz: "rgba(255,196,107,.08)", folhas: ["#ffd0a0", "#ff9f7a"], sombra: "rgba(50,25,40,.32)" },
    { ceu: ["#141b4d", "#2c357c", "#4b4fa8"], astro: ["#eef3ff", .76, 84, 26], nuvem: "rgba(120,135,200,.4)", serra: ["#3a4594", "#333d80", "#232a66"], nevoa: "#4a54a0", estrelas: 1,
      longe: ["torre", "muro", "torre", "arvore_seca"], perto: ["muro", "tocha", "muro", "lapide", "torre", "tocha", "arvore_seca", "muro"], grama: ["#46558f", "#323e72", "#1f2850"], laje: ["#b4bae0", "#8e95c9", "#4e5594"], letra: "#4a5388", luz: "rgba(120,150,255,.06)", folhas: ["#ffd97a", "#ffe9a8"], brilho: 1, sombra: "rgba(10,12,40,.42)" },
    { ceu: ["#3b1030", "#8a2c3c", "#e0603e"], astro: ["#ffb14d", .5, 230, 74], nuvem: "rgba(60,15,35,.6)", serra: ["#6b2348", "#4a1636", "#2a0b22"], nevoa: "#a23a48",
      longe: ["cristal", "torre", "arvore_seca", "cristal"], perto: ["cristal", "ouro", "arvore_seca", "cristal", "ouro", "pedra", "lapide", "tocha"], grama: ["#5a2a3c", "#40192e", "#260d1f"], laje: ["#d9a58c", "#a86a5c", "#5c2c3a"], letra: "#5c2c3a", luz: "rgba(255,130,60,.07)", folhas: ["#ff9a3d", "#ffd34d", "#ff5a3a"], brilho: 1, sombra: "rgba(20,4,14,.5)" }
  ];

  function criarCena(canvas, op) {
    op = op || {}; const ctx = canvas.getContext("2d"), novoCanvas = op.novoCanvas || ((w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; });
    let calmo = !!op.calmo; // prefere menos movimento
    let W = 390, K = 1, dpr = 1, cw = 390, ch = 420;
    const img = op.imagens || {}, A = CA1.ARTE;
    const C = { t: 0, cam: 0, camV: 0, tremor: 0, zoom: 1, zoomA: 1, foco: 0, escuro: 0, escuroA: 0, clarao: 0, claraoCor: "255,255,255", lento: 1, parada: 0, vis: new Map(), part: [], num: [], moeda: [], proj: [], arcos: [], faixas: [], anel: [], cine: null, pend: [], voo: null, celo: null, tema: 0, comp: { x: 0, y: 0, t: 0 }, bauT: 0, fala: null };
    CA1.cenaEstado = C;

    /* ---------- quadros dos atlas ---------- */
    function q(nome, x, y, e, op2) { // desenha com o centro lógico em (x,y); e = px lógicos por unidade
      const f = A[nome]; if (!f) return; const im = img[f[0]]; if (!im) return; const s = e / f[7]; ctx.drawImage(im, f[1], f[2], f[3], f[4], x + f[5] * e, y + f[6] * e, f[3] * s, f[4] * s);
    }
    const nq = {}; function quadros(n, modo) { const k = n + "_" + modo + "_"; if (nq[k] === undefined) { let c = 0; while (A[k + String(c).padStart(2, "0")]) c++; nq[k] = c; } return nq[k]; }
    const qd = (n, modo, f) => { const N = quadros(n, modo) || 1; return n + "_" + modo + "_" + String(((Math.floor(f) % N) + N) % N).padStart(2, "0"); };
    const base = {}; function pe(nome) { if (base[nome] === undefined) { const f = A[nome]; base[nome] = f ? f[6] + f[4] / f[7] : 0; } return base[nome]; } // unidade do pé (borda de baixo)

    /* ---------- cenário pré-pintado ---------- */
    const cache = {};
    function pintaTema(i) {
      if (cache[i]) return cache[i]; const T = TEMAS[i], o = {}, r = CA1.semente(31 + i * 7);
      /* céu */
      const c = o.ceu = novoCanvas(64, 512), g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 380); T.ceu.forEach((x, k) => gr.addColorStop(k / (T.ceu.length - 1), x)); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
      /* serras: três tiras que se repetem */
      o.serra = T.serra.map((cor, k) => { const L = 1024, a = novoCanvas(L, 260), x = a.getContext("2d"), y0 = 74 + k * 30, amp = 46 - k * 10; x.fillStyle = cor; x.beginPath(); x.moveTo(0, 260);
        const f = [1, 2, 3, 5].map((n) => [n, r() * TAU, amp / (n * .9)]); for (let p = 0; p <= L; p += 8) x.lineTo(p, y0 + f.reduce((s, [n, ph, am]) => s + Math.sin(p / L * TAU * n * (k + 1) + ph) * am * .5, 0)); x.lineTo(L, 260); x.fill();
        const nv = x.createLinearGradient(0, y0, 0, 230); nv.addColorStop(0, "rgba(255,255,255,0)"); nv.addColorStop(1, T.nevoa); x.globalCompositeOperation = "source-atop"; x.globalAlpha = .75; x.fillStyle = nv; x.fillRect(0, 0, L, 260); return a; });
      /* objetos distantes com névoa de ar */
      o.longe = T.longe.map((n) => { const f = A["ce_" + n], a = novoCanvas(Math.ceil(f[3] * .62), Math.ceil(f[4] * .62)), x = a.getContext("2d"); if (img[f[0]]) x.drawImage(img[f[0]], f[1], f[2], f[3], f[4], 0, 0, a.width, a.height); x.globalCompositeOperation = "source-atop"; x.globalAlpha = i === 2 ? .5 : .45; x.fillStyle = T.nevoa; x.fillRect(0, 0, a.width, a.height); return [a, f]; });
      const cf = A.ce_castelo, a = o.castelo = novoCanvas(cf[3], cf[4]), x = a.getContext("2d"); if (img[cf[0]]) x.drawImage(img[cf[0]], cf[1], cf[2], cf[3], cf[4], 0, 0, cf[3], cf[4]); x.globalCompositeOperation = "source-atop"; x.globalAlpha = [.5, .38, .3, .55][i]; x.fillStyle = T.nevoa; x.fillRect(0, 0, cf[3], cf[4]);
      /* lajes da estrada (células) e grama */
      o.laje = [0, 1, 2].map((v) => laje(T, v, r)); o.buraco = buraco(T);
      o.grama = tufo(T, r);
      o.nuvem = [0, 1].map(() => { const n = novoCanvas(220, 90), z = n.getContext("2d"); z.fillStyle = T.nuvem; for (let k = 0; k < 6; k++) { z.beginPath(); z.ellipse(50 + k * 24 + r() * 10, 58 - Math.sin(k / 5 * PI) * 22, 26 + r() * 12, 18 + r() * 8, 0, 0, TAU); z.fill(); } z.globalCompositeOperation = "destination-out"; z.fillRect(0, 66, 220, 40); return n; });
      /* luz da borda: vinheta */
      const vg = o.vinheta = novoCanvas(256, 256), z = vg.getContext("2d"), rg = z.createRadialGradient(128, 118, 60, 128, 128, 190); rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, i === 0 ? "rgba(20,40,30,.34)" : "rgba(12,4,24,.55)"); z.fillStyle = rg; z.fillRect(0, 0, 256, 256);
      return cache[i] = o;
    }
    const LJ = 66; // largura de uma célula da estrada
    function laje(T, v, r) {
      const s = 3, c = novoCanvas((LJ + 26) * s, 62 * s), x = c.getContext("2d"); x.scale(s, s); const inc = 20;
      const topo = () => { x.beginPath(); x.moveTo(inc + 2, 3); x.lineTo(inc + LJ - 2, 3); x.lineTo(LJ - 2, 42); x.lineTo(2, 42); x.closePath(); };
      x.lineJoin = "round"; x.fillStyle = T.laje[2]; x.beginPath(); x.moveTo(2, 41); x.lineTo(LJ - 2, 41); x.lineTo(LJ - 2, 54); x.lineTo(2, 54); x.fill(); x.fillStyle = T.laje[1]; x.fillRect(2, 41, LJ - 4, 7);
      const g = x.createLinearGradient(0, 0, 0, 44); g.addColorStop(0, T.laje[1]); g.addColorStop(1, T.laje[0]); topo(); x.fillStyle = g; x.fill(); x.lineWidth = 1.6; x.strokeStyle = "rgba(255,255,255,.35)"; x.stroke();
      x.save(); topo(); x.clip(); x.globalAlpha = .16; x.strokeStyle = T.laje[2]; x.lineWidth = 1.2; for (let k = 0; k < 2 + v; k++) { let px = 12 + r() * 50, py = 8 + r() * 28; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 3; j++) { px += r() * 14 - 5; py += r() * 9 - 3; x.lineTo(px, py); } x.stroke(); } x.restore(); return c;
    }
    function buraco(T) { const s = 3, c = novoCanvas((LJ + 26) * s, 62 * s), x = c.getContext("2d"); x.scale(s, s); const inc = 20; x.beginPath(); x.moveTo(inc + 2, 3); x.lineTo(inc + LJ - 2, 3); x.lineTo(LJ - 2, 42); x.lineTo(2, 42); x.closePath(); const g = x.createLinearGradient(0, 0, 0, 44); g.addColorStop(0, "#ff7a3a"); g.addColorStop(.35, "#7a1830"); g.addColorStop(1, "#1c0716"); x.fillStyle = g; x.fill(); x.setLineDash([5, 4]); x.lineWidth = 1.8; x.strokeStyle = "#ffcf7a"; x.stroke(); x.setLineDash([]); x.transform(1, 0, -.5, 1, 36, 27); x.font = "800 13px " + FONTE; x.textAlign = "center"; x.fillStyle = "#ffe0a8"; x.fillText("#REF!", 5, 3); return c; }
    function tufo(T, r) { const L = 768, c = novoCanvas(L, 130), x = c.getContext("2d"); const g = x.createLinearGradient(0, 14, 0, 130); g.addColorStop(0, T.grama[0]); g.addColorStop(.4, T.grama[1]); g.addColorStop(1, T.grama[2]); x.fillStyle = g; x.fillRect(0, 22, L, 110);
      for (let p = -6; p < L; p += 5) { const h = 9 + r() * 13, d = r() * 8 - 4; x.fillStyle = r() < .5 ? T.grama[0] : T.grama[1]; for (const o of [0, L, -L]) { x.beginPath(); x.moveTo(p + o, 26); x.quadraticCurveTo(p + o + 2 + d * .4, 26 - h * .6, p + o + 3 + d, 26 - h); x.quadraticCurveTo(p + o + 5 + d * .4, 26 - h * .5, p + o + 7, 26); x.fill(); } } return c; }

    /* ---------- tamanho ---------- */
    function medir(w, h, d) { cw = w; ch = h; dpr = d; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); K = h / H; if (w / K < 330) K = w / 330; if (w / K > 900) K = w / 900; W = w / K; C.W = W; C.K = K; }
    const altura = () => ch / K; // altura lógica visível (pode passar de 420 em tela estreita)
    const topoY = () => H - altura(); // o chão fica preso embaixo

    /* ---------- partículas ---------- */
    const rnd = (a, b) => a + Math.random() * (b - a);
    function cels(x, y, n, cor, f) { if (C.part.length > 260) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(40, 210) * (f || 1); C.part.push({ k: "cel", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 * (f || 1), g: 420, t: 0, d: rnd(.5, 1.05), s: rnd(4, 9), r: rnd(0, 3), vr: rnd(-9, 9), cor: cor[i % cor.length] }); } }
    function faisca(x, y, n, cor, v0) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * (v0 || 230); C.part.push({ k: "risco", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, t: 0, d: rnd(.18, .38), s: rnd(1.6, 3.2), cor }); } }
    function poeira(x, y, n) { for (let i = 0; i < n; i++) C.part.push({ k: "po", x: x + rnd(-8, 8), y, vx: rnd(-46, -8), vy: rnd(-30, -6), g: -10, t: 0, d: rnd(.3, .6), s: rnd(3, 7), cor: TEMAS[C.tema].laje[0] }); }
    function moedas(x, y, n, valor) { n = Math.min(n, Math.max(1, 42 - C.moeda.length)); for (let i = 0; i < n; i++) C.moeda.push({ x, y, vx: rnd(-20, 150), vy: rnd(-330, -170), t: -i * .018, r: rnd(0, 9), v: valor / n, chao: CHAO - rnd(-4, 14), fase: 0 }); if (!n && op.moedaChegou) op.moedaChegou(valor); }
    function numero(x, y, txt, o) { if (C.num.length > 22) C.num.shift(); const n = Object.assign({ x: x + rnd(-10, 10), y, txt, t: 0, d: .85, s: 19, cor: "#fff", vx: rnd(-14, 14) }, o || {}); C.num.push(n); separa(n); }
    /* número novo empurra os antigos para cima: nunca um em cima do outro */
    const largN = (n) => n.txt.length * n.s * .3; function separa(n) { let base = n; for (const k of C.num.filter((q) => q !== n && q.t >= 0 && !q.baixo === !n.baixo).sort((a, b) => b.y - a.y)) { const falta = (k.s + base.s) * .56 - (base.y - k.y); if (Math.abs(k.x - n.x) < largN(k) + largN(n) && k.y <= base.y + 14 && falta > 0) { k.y -= falta; k.t = Math.max(k.t, k.d * .5); base = k; } } }
    const curto = CA1.curto = (v) => { v = Math.round(v); if (v < 1e4) return v.toLocaleString("pt-BR"); const u = ["mil", "mi", "bi", "tri", "qua", "qui", "sex", "set"]; let i = -1; while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; } return (v < 100 ? Math.floor(v * 10) / 10 : Math.floor(v)).toLocaleString("pt-BR") + " " + u[i]; };

    /* ---------- eventos do jogo ---------- */
    const v2 = (id) => C.vis.get(id), alturaDe = (v) => v ? v.alt * v.escala : 80;
    const cor2 = { gosma: ["#7a4bd8", "#c9b2ff", "#5a2fb8"], ogro: ["#d98a3d", "#8a5a30", "#ffe0a8"], diabrete: ["#e2443f", "#ffd34d", "#a8231f"], fantasma: ["#bfe9ff", "#ffffff", "#8cc9f0"], morcego: ["#3f7f8f", "#e58a4a", "#255564"], bruxa: ["#7a3fc0", "#ffcf4d", "#9fd66b"], dragao: ["#b3263a", "#ffc27a", "#ffcf4d"] };
    function evento(e, S) {
      const v = e.id !== undefined ? v2(e.id) : null;
      switch (e.e) {
        case "fase": C.tema = e.reg; C.vis.clear(); C.part.length = C.moeda.length = C.proj.length = C.arcos.length = 0; C.cam = 0; C.celo.x = 0; C.celo.est = "anda"; C.cortina = 1; C.bauT = 0; C.consertado = false; C.final = null; C.capa = null; pintaTema(C.tema); break;
        case "prepara": { const a = S.ini.find((o) => o.id === e.alvo), gap = a ? a.x - a.larg / 2 - S.x : 78; C.celo.atk = { t: 0, bate: e.bate, d: e.dur, arma: e.arma, n: e.n, voo: e.voo, alvo: e.alvo, passo: cl(gap - 60, 2, 20), de: Object.assign({}, C.celo.pose) }; som(e.arma === "martelo" ? "zunido2" : e.arma === "arco" ? "corda" : "zunido"); break; }
        case "dano": {
          if (!v) break; const y = CHAO - v.y - alturaDe(v) * .5, topo = CHAO - v.y - Math.min(192, alturaDe(v) + (v.guard ? 16 : 42)), forte = e.crit || e.forte; v.dor = e.bloqueado || (v.guard && !forte) ? v.dor || 0 : .17;
          if (e.bloqueado) { if (!v.aviso || C.t - v.aviso > .7) { v.aviso = C.t; numero(v.x, topo, "Escudo!", { s: 16, cor: "#ffe0a8" }); C.anel.push({ x: v.x, y, t: 0, d: .3, r: 50, cor: "255,207,77" }); som("escudo"); } break; }
          reage(v, forte ? 1.7 : e.fonte === "toque" || e.fonte === "respingo" ? .4 : 1);
          v.slot = C.t - (v.slotT || -9) < .55 ? (v.slot + 1) % 4 : 0; v.slotT = C.t; const c = e.fonte === "toque" ? "#ffe9b0" : e.crit ? "#ffd34d" : e.fonte === "arco" ? "#bff0ff" : e.cond ? "#ff9f8f" : "#fff";
          numero(v.x + (v.slot % 2 ? 13 : -11), topo, curto(e.v), { s: e.crit ? 27 : e.forte ? 24 : e.fonte === "toque" ? 15 : 18, cor: c, crit: e.crit });
          faisca(v.x - v.larg * .3, y, forte ? 11 : 5, e.crit ? "#ffe27a" : "#fff"); const arma = ["espada", "martelo", "punho", "arco"].includes(e.fonte);
          if (arma && C.celo.atk && e.fonte !== "arco") C.celo.atk.t = Math.max(C.celo.atk.t, C.celo.atk.bate + .012); // a lâmina já está encostada quando o mundo pausa
          if (arma) { C.parada = Math.max(C.parada, e.crit ? .11 : e.forte ? .1 : e.fonte === "martelo" ? .08 : .05); v.trem = C.parada; if (forte) treme(e.fonte === "martelo" ? 6 : 4); }
          if (arma && e.fonte !== "arco") C.arcos.push({ x: v.x - v.larg * .42, y, t: 0, d: .16, r: e.forte ? 66 : 40, a: [.5, -.55, 0, .4, .1][(C.celo.atk && C.celo.atk.n || 0) % 5], cor: e.forte ? "#ffd34d" : RCOR[raridade("arma")] || "#fff", martelo: e.fonte === "martelo" || e.fonte === "punho" });
          if (e.fonte === "martelo") poeira(v.x - v.larg * .3, CHAO, 5);
          if (e.forte && e.fonte === "espada" && (!C.ultSoma || C.t - C.ultSoma > .3)) { C.ultSoma = C.t; numero(v.x, topo - 44, "Σ SOMA!", { s: 25, cor: "#ffd34d", d: 1 }); }
          som(e.crit ? "critico" : e.fonte === "martelo" ? "martelo" : e.fonte === "arco" ? "flecha" : e.fonte === "toque" ? "toquinho" : "golpe", S.combo); break; }
        case "comp": { const a = v2(e.alvo); if (a) C.proj.push({ k: e.quem === "filhote" ? "fogo" : "penas", x: C.comp.x + C.cam + (e.quem === "filhote" ? -30 : 0), y: C.comp.y, a, t: 0, d: .24 }); break; }
        case "macro": C.celo.giro = .5; C.anel.push({ x: C.celo.sx, y: CHAO - 40, t: 0, d: .5, r: 250, cor: "120,255,180" }); numero(C.celo.sx, CHAO - 130, "Macro!", { s: 24, cor: "#9dffc4", crit: 1 }); treme(5); som("macro"); break;
        case "atravessa": if (v) { v.some = .5; numero(v.x, CHAO - v.y - alturaDe(v) * .8, "#NOME?", { s: 17, cor: "#bfe9ff" }); } som("vento"); break;
        case "casca": if (v) { som("barril"); faisca(v.x, CHAO - 26, 4, "#e0b070", 150); } break;
        case "alargou": if (v) { v.largo = .5; numero(v.x, CHAO - alturaDe(v) - 6, "Coluna alargada!", { s: 18, cor: "#ffe0a8", d: 1.2 }); cels(v.x, CHAO - 26, 9, ["#8a5a30", "#c98c4a"], .8); } break;
        case "furia": C.furia = 1; C.anel.push({ x: C.celo.sx, y: CHAO - 44, t: 0, d: .6, r: 220, cor: "255,190,60" }); C.faixas.push({ t: 0, d: 1.1, txt: "Fúria!", ouro: 1 }); treme(7); som("furia"); break;
        case "furiaFim": C.furia = 0; break;
        case "furiaPronta": som("pronta"); break;
        case "combo": numero(C.celo.sx + 10, CHAO - 126, e.n + " seguidos! +" + curto(e.moedas), { s: 20, cor: "#ffb04d", d: 1.1 }); som("combo", e.n / 10); break;
        case "meta": C.anel.push({ x: C.celo.sx, y: CHAO - 44, t: 0, d: .6, r: 120, cor: "157,255,196" }); moedas(C.celo.sx + 30, CHAO - 60, 9, e.moedas); som("meta"); break;
        case "tiraEspada": C.pedraT = .001; C.pedraX = e.x; som("puxa"); break;
        case "bauTreme": C.bauTr = .62; C.bauRar = e.rar; som("treme"); break;
        case "bauSome": cels(e.x, CHAO - 26, 16, ["#9a5a2c", "#ffc443", "#7a4420"], .9); C.anel.push({ x: e.x, y: CHAO - 26, t: 0, d: .3, r: 54, cor: "255,230,170" }); C.bauT = 0; som("estoura"); break;
        case "fonte": C.part.push({ k: "cor", x: e.x, y: CHAO - 66, vx: 0, vy: 0, g: 0, t: 0, d: .35, s: 20 }); if (e.cura) numero(C.celo.sx, CHAO - 118, "Vida!", { s: 21, cor: "#ff9fb0" }); C.anel.push({ x: C.celo.sx, y: CHAO - 44, t: 0, d: .6, r: 100, cor: "255,140,160" }); som("cura"); break;
        case "pedraSome": cels(e.x, CHAO - 14, 14, ["#8792a6", "#aab4c6", "#6a748a"], .8); poeira(e.x, CHAO, 6); som("barril"); break;
        case "errou": som("vento"); break;
        case "divide": if (v) { numero(v.x, CHAO - alturaDe(v) - 8, "÷ 2", { s: 26, cor: "#ffd34d", crit: 1 }); C.anel.push({ x: v.x, y: CHAO - 40, t: 0, d: .35, r: 70, cor: "255,211,77" }); som("divide"); } break;
        case "cura": if (v && !(v.curaT > C.t - .9)) { v.curaT = C.t; numero(v.x + v.larg * .62, CHAO - alturaDe(v) * .5 - v.y, "+" + curto(e.v), { s: 15, cor: "#9fe66b", vx: 10 }); v.anelC = .7; } break;
        case "trava": if (v) { numero(v.x, CHAO - alturaDe(v) - 6, "$ travado", { s: 18, cor: "#ffd34d" }); } break;
        case "repete": numero(C.celo.sx, CHAO - 112, "De novo!", { s: 17, cor: "#9dffc4" }); break;
        case "filtrado": if (v) { v.filtro = .5; numero(v.x, CHAO - 60, "Filtrado!", { s: 19, cor: "#9dd8ff" }); } som("vento"); break;
        case "monstroPrepara": if (v) { v.anim = "atk"; v.at = 0; v.bt = e.bate; if (v.tipo === "dragao") som("rugido"); } break;
        case "procura": if (v) numero(v.x, CHAO - alturaDe(v) - 4, "Não encontrei!", { s: 16, cor: "#d9c8ff" }); break;
        case "celoDano": { const c = C.celo; c.dor = .26; c.empV = -150; c.sqV = -2.4; c.inclV = -2.6; if (e.bloq) { numero(c.sx + 26, CHAO - 74, "SE: metade!", { s: 16, cor: "#ffe0a8" }); som("escudo"); } else som("dor"); numero(c.sx, CHAO - 104, "−" + curto(e.v), { s: 19, cor: "#ff9a8a" }); treme(3); break; }
        case "salvo": C.celo.voltar = 1; numero(C.celo.sx, CHAO - 126, e.como + "!", { s: 30, cor: "#9dffc4", crit: 1, d: 1.5 }); clarao(.5, "157,255,196"); C.anel.push({ x: C.celo.sx, y: CHAO - 44, t: 0, d: .6, r: 130, cor: "157,255,196" }); som("volta"); break;
        case "morre": if (v) { if (v.tipo === "dragao") { v.calmo = 0.001; C.consertado = true; C.final = { t: 0, x: v.x }; moedas(v.x, CHAO - 90, 30, e.moedas); som("vitoria"); break; }
          v.morto = 0.001; cels(v.x, CHAO - v.y - alturaDe(v) * .5, e.guard ? 46 : 13, cor2[v.tipo].concat("#e9fff0"), e.guard ? 1.7 : 1); if (e.moedas) moedas(v.x, CHAO - v.y - alturaDe(v) * .5, e.guard ? 26 : 4 + (Math.random() * 3 | 0), e.moedas); C.anel.push({ x: v.x, y: CHAO - v.y - alturaDe(v) * .5, t: 0, d: .35, r: e.guard ? 190 : 60, cor: "255,255,255" }); som(e.guard ? "explode" : "morre_" + v.tipo, S.combo); if (e.guard) treme(12); } break;
        case "coracao": C.part.push({ k: "cor", x: e.x, y: CHAO - 40, vx: 0, vy: -20, g: 0, t: 0, d: .7, s: 20 }); som("cura"); break;
        case "bauAbre": C.bauT = .001; moedas(e.x, CHAO - 40, 16, e.moedas); som("bau"); C.anel.push({ x: e.x, y: CHAO - 34, t: 0, d: .6, r: 110, cor: "255,211,77" }); break;
        case "item": C.voo = { it: e.item, x: e.x, t: 0, destino: e.destino, novo: e.novo }; som("raro" + e.item.rar); break;
        case "nivel": C.anel.push({ x: C.celo.sx, y: CHAO - 40, t: 0, d: .7, r: 120, cor: "255,226,122" }); C.celo.brilho = 1; numero(C.celo.sx, CHAO - 132, "Nível " + e.nv + "!", { s: 28, cor: "#ffe27a", crit: 1, d: 1.4, t: C.cine ? -1.1 : 0 }); som("nivel"); break;
        case "forjou": C.celo.brilho = .7; faisca(C.celo.sx + 20, CHAO - 50, 14, "#ffd34d", 260); som("forja"); break;
        case "equipou": C.celo.brilho = .6; som("equipa"); break;
        case "guardiao": C.faixas.push({ t: 0, d: 2.1, txt: e.nome, sub: "Guardião da fase", tipo: e.tipo }); som("chefe"); break;
        case "carrega": if (v) { v.carga = .001; C.zoomA = 1.16; C.foco = v.x; C.escuroA = .42; C.lento = .5; som("carrega"); if (v.escudo) { C.num.length = C.faixas.length = 0; } } break;
        case "contragolpe": break;
        case "premio": numero(C.celo.sx + 70, CHAO + 34, (e.seq > 1 ? e.seq + " certas seguidas: +" : "+") + curto(e.moedas), { baixo: 1, s: 20, cor: "#ffe27a", d: 1.7 }); moedas(C.celo.sx + 60, CHAO - 90, 12, e.moedas); break;
        case "fimFase": C.celo.expr = "comemorando"; break;
        case "levanta": C.celo.queda = 0; C.celo.brilho = 1; C.celo.voltar = 1; C.anel.push({ x: C.celo.sx, y: CHAO - 44, t: 0, d: .6, r: 130, cor: "157,255,196" }); som("volta"); break;
        case "cai": C.celo.queda = .001; som("queda"); break;
      }
    }
    const treme = (n) => { if (!calmo) C.tremor = Math.max(C.tremor, n); }, clarao = (a, c) => { if (C.t - (C.claraoU === undefined ? -9 : C.claraoU) < .4) return; C.claraoU = C.t; C.clarao = Math.max(C.clarao, Math.min(.45, calmo ? a * .4 : a)); C.claraoCor = c || "255,255,255"; }, som = (n, k) => op.som && op.som(n, k);
    /* cada bicho sente o golpe do seu jeito */
    function reage(v, f) { const R = { gosma: [.9, -5.2], ogro: [1.5, -.8], diabrete: [3.6, -2], fantasma: [2.4, 2.4], morcego: [6.2, -1.6], bruxa: [2.6, -1.4], dragao: [.32, -.35] }[v.tipo]; v.rotV = (v.rotV || 0) + R[0] * f * (v.guard && v.tipo !== "dragao" ? .4 : 1); v.sqV = (v.sqV || 0) + R[1] * f * (v.guard ? .5 : 1); if (v.tipo === "morcego") v.dyV = (v.dyV || 0) + 120 * f; }
    let Sref = null; const raridade = (sl) => { const it = Sref && Sref.sv.equip[sl]; return it ? it.rar : -1; };

    /* recebe a leva de eventos; golpe decisivo e contragolpe seguram o resto até o impacto */
    function eventos(L, S) {
      Sref = S; if (!C.celo) C.celo = { x: 0, sx: 0, est: "anda", fase: 0, atk: null, dor: 0, emp: 0, giro: 0, expr: "determinado", pose: { ang: -.38, mx: -29, my: 13, lean: 0, dx: 0, dy: 0 }, sq: 0, incl: 0, ux: 0 };
      const i = L.findIndex((e) => e.e === "decisivo" || e.e === "contragolpe"); if (i < 0) { L.forEach((e) => evento(e, S)); return; }
      L.slice(0, i).forEach((e) => evento(e, S)); const E = L[i], v = v2(E.id); C.cine = { tipo: E.e, t: 0, ev: E, v, feito: false, d: E.e === "decisivo" ? 1.75 : 1.0, estilo: E.e === "decisivo" ? (E.golpe || CA1.CONCEITOS[E.conceito].golpe)[1] : "", nome: E.e === "decisivo" ? (E.golpe || CA1.CONCEITOS[E.conceito].golpe)[0] : "" }; C.pend = L.slice(i + 1); C.lento = 1; if (v) { v.carga = 0; v.preso = true; v.vidaV = v.vida; } C.zoomA = E.e === "decisivo" ? 1.12 : 1.08; som(E.e === "decisivo" ? "salto" : "rugido"); if (E.e === "contragolpe" && v) { v.anim = "atk"; v.at = 0; v.bt = .42; }
    }
    function impacto(S) {
      const c = C.cine, v = c.v; c.feito = true;
      if (c.tipo === "decisivo") { if (v && v.escudo) { const h = alturaDe(v), y0 = CHAO - v.y - h * .52; cels(v.x, y0, 30, ["#dff6ff", "#9fe0ff", "#6cc4f5", "#ffffff"], 1.9); C.anel.push({ x: v.x, y: y0, t: 0, d: .45, r: h, cor: "190,240,255" }); v.semEsc = !!c.ev.fim; v.aviso = C.t; som("quebra"); } clarao(.4); treme(12); C.parada = .22; if (v) v.trem = .22; som("decisivo", c.estilo); if (v) { const y = CHAO - v.y - alturaDe(v) * .5; numero(v.x + v.larg * (v.tipo === "dragao" ? .3 : .12), v.tipo === "dragao" ? CHAO - 34 : y + 20, curto(c.ev.v), { s: 46, cor: "#ffd34d", crit: 2, d: 1.6, vx: 0 }); faisca(v.x, y, 34, "#ffe27a", 460); cels(v.x, y, 26, ["#4dffa6", "#e9fff0", "#17a567", "#ffd34d"], 1.6); C.anel.push({ x: v.x, y, t: 0, d: .5, r: 260, cor: "255,226,122" }); v.dor = .6; v.sqV = -6; v.preso = false; }
        if (c.ev.rapido) numero(C.celo.sx + 60, CHAO + 50, "Golpe de mestre!", { baixo: 1, s: 24, cor: "#9dffc4", crit: 1, d: 1.7, vx: 0 }); }
      else { const x = C.celo; x.dor = .7; x.empV = -420; x.inclV = -5; treme(9); clarao(.35, "255,90,70"); som("dor"); numero(x.sx, CHAO - 108, "−" + curto(c.ev.v), { s: 30, cor: "#ff8a76", crit: 1, d: 1.2 }); if (v) v.preso = false; }
      const p = C.pend; C.pend = []; p.forEach((e) => evento(e, S)); C.escuroA = 0;
    }
    /* true enquanto a cena pede para a lógica esperar */
    const ocupada = () => !!C.cine || C.parada > 0;

    /* ---------- atualizar ---------- */
    function sincroniza(S, dt) {
      const L = new Set();
      for (const o of S.ini) { L.add(o.id); let v = C.vis.get(o.id);
        if (!v && o.est === "morto") continue; if (!v) { v = { id: o.id, tipo: o.tipo, x: o.x, y: o.y, larg: o.larg, nasce: 0, ft: Math.random() * 3, alt: 74, escala: o.escala, guard: o.guard, nome: o.nome, vida: 1, vidaM: 1 }; C.vis.set(o.id, v); v.alt = { gosma: 66, morcego: 62, ogro: 104, diabrete: 92, fantasma: 82, bruxa: 106, dragao: 222 }[o.tipo]; }
        if (v.preso) continue; v.x = o.x; v.escala = o.escala; v.y = o.y; v.vida = Math.max(0, o.vida / o.vidaMax); v.trava = o.trava; v.casca = o.casca; v.escudo = o.escudo; v.anda = !!o.andando; v.pas = o.pas; v.larg = o.larg; }
      for (const [id, v] of C.vis) { if (!L.has(id) && !v.morto && !v.calmo && !v.preso && !v.filtro) C.vis.delete(id); if (v.morto > .6 || (v.filtro !== undefined && v.filtro <= 0)) C.vis.delete(id); }
    }
    function atualizar(S, dtReal) {
      Sref = S; if (!C.celo) eventos([], S); let dt = dtReal; const dtM = dt; if (C.parada > 0) { C.parada -= dtReal; dt = dtReal * .08; } C.t += dt; const c = C.celo;
      sincroniza(S, dt);
      if (C.cine) { const k = C.cine; k.t += dt; if (!k.feito && k.t > (k.tipo === "decisivo" ? .86 : .42)) impacto(S); if (k.t >= k.d) { C.cine = null; C.zoomA = 1; C.escuroA = 0; C.lento = 1; } }
      else if (!S.espera && !(S.guardiao && S.guardiao.carregando)) { C.zoomA = 1; C.escuroA = 0; C.lento = 1; }
      /* celo */
      c.est = S.estado; c.x = S.x; const v = S.v || 0, V = 138, ac = dt > 0 ? (v - (c.vAnt || 0)) / dt : 0; c.vAnt = v; const an = c.anda = mix(c.anda || 0, cl(v / V, 0, 1), 1 - Math.exp(-dt * 22));
      /* passada presa ao chão: o pé apoiado anda para trás exatamente o que o corpo anda para a frente */
      const anda0 = Math.abs(S.x - c.ux); c.ux = S.x; c.A = 6 + 12 * Math.sqrt(an); const antes = Math.floor(c.fase / PI); if (anda0 < 60) c.fase += anda0 / (4 * c.A) * TAU; if (Math.floor(c.fase / PI) !== antes && an > .25) { c.sqV = (c.sqV || 0) - 1.1 * an; poeira(c.sx + c.A * .6, CHAO, an > .8 ? 2 : 1); som("passo"); }
      if (ac < -260 && v > 20 && Math.random() < .5) poeira(c.sx + 14, CHAO, 1);
      const alvoP = poseDe(S), ps = c.pose = c.atk ? alvoP : Object.assign({}, alvoP, mistura(c.pose, alvoP, 1 - Math.exp(-dt * 20))); spr(c, "incl", ps.lean + .1 * an + cl(ac / 520, -1, 1) * .09, 210, 19, dt); spr(c, "sq", 0, 420, 17, dt); spr(c, "emp", 0, 160, 21, dt);
            if (c.atk) { const a = c.atk; a.t += dt; if (a.arma === "arco" && !a.solto && a.t >= a.bate) { a.solto = 1; const al = v2(a.alvo); if (al) C.proj.push({ k: "flecha", x: c.sx + 40, y: CHAO - 40, a: al, t: 0, d: Math.max(.05, a.voo) }); som("solta"); } if (a.t >= a.d + .05 || S.estado === "festa") c.atk = null; } c.dor = Math.max(0, c.dor - dt); c.giro = Math.max(0, c.giro - dt); c.brilho = Math.max(0, (c.brilho || 0) - dt); if (c.voltar) c.voltar = Math.max(0, c.voltar - dt); if (c.queda) { c.queda += dt; if (!S.espera) c.queda = 0; }
      c.expr = c.queda || c.dor > 0 ? "triste" : C.cine && C.cine.t < 1.1 ? "determinado" : S.estado === "festa" || (S.espera && /^(fim|fimBloco|vitoria)$/.test(S.espera.tipo)) ? "comemorando" : S.espera && /golpe|desafio|licao/.test(S.espera.tipo) && !S.espera.res ? "determinado" : C.voo && C.voo.t < 1.3 ? "uau" : S.estado === "luta" || C.cine || C.furia ? "determinado" : (C.t % 7 < .5 ? "piscando" : "feliz");
      /* câmera */
      const espG = S.espera || (S.guardiao && S.guardiao.carregando), alvoX = S.x + W * (espG ? (S.guardiao && S.guardiao.tipo === "dragao" ? .05 : -.01) : S.guardiao || S.estado === "luta" ? .06 : .0); C.camA = mix(C.camA === undefined ? alvoX : C.camA, alvoX, 1 - Math.exp(-dt * 3)); if (Math.abs(C.camA - alvoX) > 400) C.camA = alvoX; C.cam = C.camA - W * .27; c.sx = S.x + (c.emp || 0);
      C.zoom = mix(C.zoom, calmo ? 1 + (C.zoomA - 1) * .3 : C.zoomA, 1 - Math.exp(-dtReal * 5)); C.escuro = mix(C.escuro, C.escuroA, 1 - Math.exp(-dtReal * 7)); C.tremor *= Math.exp(-dtReal * 9); C.clarao = Math.max(0, C.clarao - dtReal * 2.6); if (C.cortina) C.cortina = Math.max(0, C.cortina - dtReal * 1.5);
      /* monstros */
      for (const v of C.vis.values()) {
        v.nasce = Math.min(1, v.nasce + dt * 3); if (v.trem > 0) v.trem -= dtReal; if (!v.trava) v.ft += dt * (v.tipo === "morcego" ? 1.7 : v.tipo === "dragao" ? .62 : 1); v.dor = Math.max(0, (v.dor || 0) - dt); v.some = Math.max(0, (v.some || 0) - dt); if (v.largo) v.largo = Math.max(0, v.largo - dt); if (v.anelC) v.anelC = Math.max(0, v.anelC - dt); if (v.carga) v.carga += dtReal; if (v.morto) v.morto += dt; if (v.calmo) v.calmo += dt; if (v.filtro) v.filtro -= dt; v.vidaM = mix(v.vidaM, v.vida, 1 - Math.exp(-dt * 7));
        const mole = v.tipo === "gosma" ? [190, 7] : v.tipo === "ogro" ? [120, 9] : v.tipo === "fantasma" ? [70, 6] : [240, 13]; spr(v, "rot", 0, mole[0], mole[1], dt); spr(v, "sq", 0, mole[0] * 1.5, mole[1], dt); spr(v, "dy", 0, 90, 9, dt);
        /* bote: recua, encosta no Celo no instante do dano e volta */
        const bt = v.bt || .36; if (v.anim === "atk") { v.at += dt; const gap = Math.max(0, v.x - v.larg / 2 - (c.sx + 56)), r1 = v.tipo === "dragao" ? 6 : v.guard ? 14 : 10; if (v.at < bt * .6) v.bote = r1 * sai(v.at / (bt * .6)); else if (v.at < bt) v.bote = mix(r1, -gap, Math.pow((v.at - bt * .6) / (bt * .4), 2)); else v.bote = mix(-gap, 0, suave(cl((v.at - bt) / .28, 0, 1))); if (v.tipo === "dragao" && v.at > bt * .72 && v.at < bt + .16) for (let i = 0; i < 3; i++) C.part.push({ k: "chama", x: v.x - 118, y: CHAO - 150, vx: rnd(-420, -300), vy: rnd(250, 420), g: -160, t: 0, d: rnd(.22, .36), s: rnd(12, 22) }); if (v.at > bt + .3) { v.anim = null; v.bote = 0; } }
      }
      /* companheiros voam atrás */
      const q0 = C.comp; q0.x = mix(q0.x || 0, S.x - C.cam - 58, 1 - Math.exp(-dt * 4)); q0.y = CHAO - 128 + Math.sin(C.t * 2.2) * 7;
      /* física simples */
      for (const p of C.part) { p.t += dtM; p.vy += (p.g || 0) * dtM; p.x += p.vx * dtM; p.y += p.vy * dtM; if (p.k === "cel") { p.r += p.vr * dtM; if (p.y > CHAO + 14 && p.vy > 0) { p.vy *= -.42; p.vx *= .6; p.y = CHAO + 14; } } } C.part = C.part.filter((p) => p.t < p.d);
      for (const n of C.num) { n.t += dtM; if (n.t < 0) continue; n.y -= dtM * (n.crit ? 34 : 46) * (1 - n.t / n.d); n.x += n.vx * dtM; } C.num = C.num.filter((n) => n.t < n.d);
      for (const m of C.moeda) { m.t += dtM; if (m.t < 0) continue; if (!m.fase) { m.vy += 1050 * dtM; m.x += m.vx * dtM; m.y += m.vy * dtM; if (m.y > m.chao && m.vy > 0) { m.vy *= -.5; m.vx *= .62; m.y = m.chao; } if (m.t > .8 + m.r * .035) { m.fase = 1; m.tx = m.x - C.cam; m.ty = m.y; m.f = 0; } } else { m.f += dtReal * 2.3; if (m.f >= 1) { m.fim = 1; if (op.moedaChegou) op.moedaChegou(m.v); som("moeda"); } } } C.moeda = C.moeda.filter((m) => !m.fim);
      for (const p of C.proj) { p.t += dtM; } C.proj = C.proj.filter((p) => { if (p.t < p.d) return true; if (p.k !== "flecha") faisca(p.a.x, CHAO - p.a.y - alturaDe(p.a) * .5, 7, p.k === "fogo" ? "#ff9a3d" : "#c9b2ff"); return false; });
      for (const a of C.arcos) a.t += dtM; C.arcos = C.arcos.filter((a) => a.t < a.d); for (const a of C.anel) a.t += dtReal; C.anel = C.anel.filter((a) => a.t < a.d); for (const f of C.faixas) f.t += dtReal; C.faixas = C.faixas.filter((f) => f.t < f.d);
      if (C.voo) { C.voo.t += dtReal; if (C.voo.t > 1.9) C.voo = null; } if (C.bauT) C.bauT += dt; if (C.bauTr) C.bauTr = Math.max(0, C.bauTr - dt); if (C.pedraT) { const a = C.pedraT; C.pedraT += dt; if (a < 1.05 && C.pedraT >= 1.05) { C.anel.push({ x: C.pedraX, y: CHAO - 50, t: 0, d: .6, r: 170, cor: "255,230,150" }); faisca(C.pedraX, CHAO - 50, 22, "#ffe27a", 380); treme(6); c.sqV = 3; som("espada"); } if (C.pedraT > 1.7) C.pedraT = 0; } if (C.furia && !calmo && Math.random() < dt * 40) C.part.push({ k: "chama", x: c.sx + rnd(-34, 30), y: CHAO - rnd(4, 60), vx: rnd(-50, -10), vy: rnd(-90, -40), g: -60, t: 0, d: rnd(.25, .5), s: rnd(5, 11) }); if (C.final) C.final.t += dt;
      /* folhas, vaga-lumes, brasas */
      const T = TEMAS[C.tema]; if (!calmo && Math.random() < dt * (T.brilho ? 5 : 4)) C.part.push({ k: T.brilho ? "luz" : "folha", x: C.cam + rnd(0, W + 80), y: T.brilho ? rnd(150, CHAO + 20) : rnd(topoY(), 160), vx: T.brilho ? rnd(-14, 14) : rnd(-60, -20), vy: T.brilho ? rnd(-34, -8) : rnd(18, 42), g: 0, t: 0, d: rnd(2.2, 4.6), s: rnd(2, 5), r: rnd(0, 6), vr: rnd(-3, 3), cor: T.folhas[Math.random() * T.folhas.length | 0] });
      capa(dt);
    }
    /* capa: corda de pontos presa às costas */
    function capa(dt) {
      const c = C.celo, ax = c.sx - 36, ay = CHAO - 84; if (!C.capa || Math.abs(C.capa[0].x - ax) > 120) C.capa = Array.from({ length: 7 }, (_, i) => ({ x: ax - i * 6, y: ay + i * 7, px: ax - i * 6, py: ay + i * 7 }));
      const P = C.capa, n = Math.min(3, Math.max(1, Math.round(dt / .012))), h = Math.min(dt, .04) / n; for (let k = 0; k < n; k++) { P[0].x = ax; P[0].y = ay; for (let i = 1; i < 7; i++) { const p = P[i], vx = (p.x - p.px) * .965, vy = (p.y - p.py) * .965; p.px = p.x; p.py = p.y; p.x += vx + (-46 * (c.anda || 0) - 14 + Math.sin(C.t * 7 + i) * 26) * h * h * 8; p.y += vy + 330 * h * h; } for (let j = 0; j < 4; j++) for (let i = 1; i < 7; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - 11) / d; if (i > 1) { a.x += dx * f * .5; a.y += dy * f * .5; b.x -= dx * f * .5; b.y -= dy * f * .5; } else { b.x -= dx * f; b.y -= dy * f; } b.y = Math.min(b.y, CHAO + 2); } }
    }

    /* ---------- desenhar ---------- */
    function desenhar(S) {
      const T = TEMAS[C.tema], P = pintaTema(C.tema), tY = topoY(), aL = altura(); ctx.setTransform(dpr * K, 0, 0, dpr * K, 0, -tY * dpr * K); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "medium";
      ctx.drawImage(P.ceu, 0, 0, 64, 512, 0, tY - 2, W, aL + 4);
      ctx.save(); const z = C.zoom, fx = W * .5, fy = CHAO - 60; const tr = C.tremor; ctx.translate(fx + (tr ? rnd(-tr, tr) : 0), fy + (tr ? rnd(-tr, tr) * .7 : 0)); ctx.scale(z, z); ctx.translate(-fx + (z - 1) * W * .2, -fy); const cam = C.cam, camF = cam + S.sv.fase * 900;
      /* astro */
      const as = T.astro, ax = W * as[1] - cam * .01 % 30, g = ctx.createRadialGradient(ax, as[2], as[3] * .6, ax, as[2], as[3] * 4.2); g.addColorStop(0, T.estrelas ? "rgba(200,215,255,.42)" : "rgba(255,240,190,.62)"); g.addColorStop(1, "rgba(255,240,190,0)");
      if (T.estrelas) { ctx.fillStyle = "#fff"; for (let i = 0; i < 46; i++) { const x = (i * 97.3) % (W + 60) - 30, y = tY + (i * 53.7) % 190; ctx.globalAlpha = .35 + .5 * Math.abs(Math.sin(C.t * 1.3 + i * 2.1)); ctx.fillRect(x, y, i % 5 ? 1.5 : 2.4, i % 5 ? 1.5 : 2.4); } ctx.globalAlpha = 1; }
      ctx.fillStyle = g; ctx.fillRect(ax - as[3] * 4.4, as[2] - as[3] * 4.4, as[3] * 8.8, as[3] * 8.8); ctx.fillStyle = as[0]; ctx.beginPath(); ctx.arc(ax, as[2], as[3], 0, TAU); ctx.fill();
      for (let i = 0; i < 4; i++) { const L = W + 300, x = ((i * 171 - camF * .03 - C.t * (3 + i)) % L + L) % L - 230; ctx.globalAlpha = .85; ctx.drawImage(P.nuvem[i % 2], x, tY + 26 + (i * 47) % 100, 220 * (1 + i % 2 * .25), 90 * (1 + i % 2 * .25)); } ctx.globalAlpha = 1;
      /* serras e o castelo, que cresce conforme a jornada avança */
      serra(P.serra[0], camF * .05, 116); const pr = (S.sv.fase + cl(S.x / (S.total || 1), 0, 1)) / CA1.TOTAL, cf = A.ce_castelo, ec = mix(9, 25, pr), cx = W * .4 - (S.x / (S.total || 1) - .5) * 22; ctx.drawImage(P.castelo, cx + cf[5] * ec, 214 + 1.5 * ec - (cf[6] + cf[4] / cf[7]) * ec + cf[6] * ec, cf[3] / cf[7] * ec, cf[4] / cf[7] * ec); serra(P.serra[1], camF * .12, 134); serra(P.serra[2], camF * .22, 150);
      /* fila distante */
      fila(P.longe.length, camF * .38, 152, (i, x) => { const [c, f] = P.longe[i % P.longe.length], e = 15 + i * 7 % 5; ctx.drawImage(c, x + f[5] * e, CHAO - 38 - (f[4] / f[7]) * e, f[3] / f[7] * e, f[4] / f[7] * e); if (T.longe[i % T.longe.length] === "moinho") pas(x, CHAO - 38 - (pe("ce_moinho") + 0.55) * e, e, .6); });
      ctx.fillStyle = T.grama[1]; ctx.fillRect(-80, CHAO - 42, W + 160, 60); faixaRep(P.grama, camF * .62, CHAO - 62, 768, 130, .8);
      /* fila de perto */
      fila(T.perto.length, camF * .78, 150, (i, x) => { const n = T.perto[i % T.perto.length], e = { casa: 31, casa2: 31, arvore2: 30, torre: 34, muro: 27, barraca: 26, arvore_seca: 29, cristal: 24, ouro: 20, lapide: 20, tocha: 22, placa: 19, cerca: 22, cogumelo: 16, pedra: 17, arbusto: 21 }[n] || 24, y = CHAO - 20 - pe("ce_" + n) * e;
        ctx.fillStyle = T.sombra; ctx.beginPath(); ctx.ellipse(x, CHAO - 21, e * 1.5, 6, 0, 0, TAU); ctx.fill(); q("ce_" + n, x, y, e); if (n === "tocha") fogo(x, y - .72 * e, e * .55, i); });
      /* estrada de células */ ctx.fillStyle = T.grama[2]; ctx.fillRect(-90, CHAO + 22, W + 180, 160);
      const n0 = Math.floor((cam - 90) / LJ), n1 = Math.ceil((cam + W + 90) / LJ); for (let i = n0; i <= n1; i++) { const x = i * LJ - cam, furo = C.tema === 3 && !C.consertado && i > 3 && (i * 7919 >>> 0) % 5 === 1; let dy = 0; if (C.final && C.tema === 3 && (i * 7919 >>> 0) % 5 === 1) dy = (1 - elast((C.final.t - .2 - (i - n0) * .05) * 1.1)) * -60; ctx.drawImage(furo ? P.buraco : P.laje[(i * 31 >>> 0) % 3], x - 10, CHAO - 22 + dy, LJ + 26, 62); if (!furo && i >= 0) { ctx.save(); ctx.translate(x + 33, CHAO + 9 + dy); ctx.transform(1, 0, -.5, .78, 0, 0); ctx.font = "800 17px " + FONTE; ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillText(col(i) + "1", 0, 1.4); ctx.fillStyle = T.letra; ctx.fillText(col(i) + "1", 0, 0); ctx.restore(); } }
      /* luz ambiente */
      ctx.fillStyle = T.luz; ctx.fillRect(-80, tY - 40, W + 160, aL + 80);
      ctx.save(); ctx.translate(-cam, 0);
      if (S.bau && S.bau.x - cam < W + 120 && S.bau.x - cam > -140) bau(S); if (S.pedra && S.pedra.x - cam > -120) pedra(S); if (S.fonte && !S.fonte.usada && S.fonte.x - cam < W + 80) fonte(S);
      if (C.escuro > .01) { ctx.fillStyle = "rgba(14,4,34," + C.escuro + ")"; ctx.fillRect(cam - 90, tY - 60, W + 180, aL + 120); }
      const L = [...C.vis.values()].sort((a, b) => b.x - a.x); const cine = C.cine && C.cine.tipo === "decisivo";
      for (const v of L) if (!v.guard) monstro(v, S); for (const v of L) if (v.guard) monstro(v, S);
      ctx.restore(); companheiros(S); ctx.save(); ctx.translate(-cam, 0); moedasMundo(); if (cine) riscoCine(); celo(S); ctx.restore();
      /* efeitos na frente */
      ctx.save(); ctx.translate(-cam, 0); arcos(); projeteis(); particulas(); if (C.final) reencontro(); for (const v of L) barra(v); if (op.convida && op.convida() && S.briga && !C.cine) { const v = L.filter((o) => !o.morto).pop(); if (v) { const k = C.t * 1.1 % 1; ctx.lineWidth = 4 * (1 - k) + 1; for (const [cor, e] of [["rgba(20,40,30,.55)", 2], ["#ffffff", 0]]) { ctx.strokeStyle = cor; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(v.x, CHAO - v.y - alturaDe(v) * .45, 16 + 30 * k + e, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; } } numeros(); ctx.restore();
      /* primeiro plano desfocado pela velocidade */
      faixaRep(P.grama, camF * 1.35, CHAO + 40, 768, 130, 1.1);
      ctx.restore();
      /* tela */
      ctx.drawImage(P.vinheta, 0, tY, W, aL); moedasVoando(); itemVoando(); faixas();
      if (C.clarao > 0) { ctx.fillStyle = "rgba(" + C.claraoCor + "," + Math.min(1, C.clarao) + ")"; ctx.fillRect(0, tY, W, aL); }
      if (C.cortina) { ctx.fillStyle = "#0b1526"; const k = suave(1 - C.cortina), R = Math.hypot(W, aL) * k, cx2 = W * .27, cy2 = CHAO - 45; ctx.beginPath(); ctx.rect(0, tY, W, aL); ctx.arc(cx2, cy2, Math.max(0, R), 0, TAU, true); ctx.fill(); }
    }
    const col = (i) => { let s = ""; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - 1 - m) / 26; } return s; };
    function serra(c, d, y) { const L = 1024 * .8, h = 260 * .8; for (let x = -(((d % L) + L) % L) - 60; x < W + 80; x += L - .5) ctx.drawImage(c, x, y, L, h); }
    function faixaRep(c, d, y, l, h, e) { const L = l * e; for (let x = -(((d % L) + L) % L) - 90; x < W + 100; x += L - .6) ctx.drawImage(c, x, y, L, h * e); }
    function fila(n, d, passoX, f) { const a = Math.floor((d - 240) / passoX), b = Math.ceil((d + W + 240) / passoX); for (let i = a; i <= b; i++) { const s = (Math.imul(i, 2654435761) >>> 0) / 4294967296; f(((i % n) + n) % n, i * passoX - d + (s - .5) * passoX * .5); } }
    function pas(x, y, e, a) { const f = A.ce_moinho_pas; ctx.save(); ctx.translate(x, y); ctx.rotate(C.t * .7); ctx.globalAlpha = a; q("ce_moinho_pas", 0, 0, e); ctx.restore(); }
    function fogo(x, y, s, i) { const f = .85 + .15 * Math.sin(C.t * 13 + i * 3), g = ctx.createRadialGradient(x, y - s * .4, 0, x, y - s * .4, s * 4.4); g.addColorStop(0, "rgba(255,190,90,.6)"); g.addColorStop(1, "rgba(255,140,50,0)"); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(x - s * 4.6, y - s * 5, s * 9.2, s * 9.2); ctx.restore(); for (const [c, k] of [["#ff7a2e", 1], ["#ffc23d", .66], ["#fff3b0", .34]]) { const w = s * .62 * k, h = s * 1.7 * k * f, dx = Math.sin(C.t * 9 + i) * 2 * k; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 1.2, y - h * .5, x + dx, y - h); ctx.quadraticCurveTo(x + w * 1.2, y - h * .5, x + w, y); ctx.quadraticCurveTo(x, y + w * .7, x - w, y); ctx.fill(); } }
    const sombra = (x, w, a) => { ctx.globalAlpha = a === undefined ? 1 : a; ctx.fillStyle = TEMAS[C.tema].sombra; ctx.beginPath(); ctx.ellipse(x, CHAO + 1, w, w * .2, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; };

    function bau(S) { const b = S.bau, x = b.x, e = 23, i = C.bauT ? Math.min(3, 1 + Math.floor(C.bauT * 14)) : 0, n = !C.bauT ? "bau_idle_0" : C.bauT > .26 ? "bau_dor_0" : "bau_atk_" + i, y = CHAO - 6 - pe("bau_idle_0") * e; if (b.aberto && !C.bauT && !C.bauTr && !S.espera) return; sombra(x, 32); if (C.bauT) { const g = ctx.createRadialGradient(x, y - 14, 4, x, y - 14, 78); g.addColorStop(0, "rgba(255,226,122,.75)"); g.addColorStop(1, "rgba(255,226,122,0)"); ctx.fillStyle = g; ctx.fillRect(x - 80, y - 94, 160, 160); } else if (C.bauTr) { const k = 1 - C.bauTr / .62, a = Math.sin(C.t * 46) * .09 * k; const g = ctx.createRadialGradient(x, y, 4, x, y, 70); g.addColorStop(0, "rgba(255,226,122," + .7 * k + ")"); g.addColorStop(1, "rgba(255,226,122,0)"); ctx.fillStyle = g; ctx.fillRect(x - 72, y - 72, 144, 144); ctx.save(); ctx.translate(x, CHAO - 4); ctx.rotate(a); ctx.scale(1 + .06 * k, 1 - .06 * k + .04 * Math.abs(Math.sin(C.t * 23))); ctx.translate(-x, -CHAO + 4); q(n, x, y, e); ctx.restore(); return; } else if (b.trancado) { const s = 1 + .03 * Math.sin(C.t * 6); ctx.save(); ctx.translate(x, CHAO); ctx.scale(s, s); ctx.translate(-x, -CHAO); q(n, x, y, e); ctx.restore(); return; } q(n, x, y, e); }

    /* troca de arte: se existir CA1.SEQ[personagem], ele é desenhado por quadros prontos (tirados de vídeo) em vez das peças.
       Cada estado diz seus quadros; golpe diz qual quadro encosta no alvo; andar diz quantas unidades da estrada um ciclo percorre. O ponto zero de cada quadro é o chão, embaixo do corpo.
       Gerado por fonte/sequencia.py. O que faltar usa "parado" */
    const seqDe = (p) => CA1.SEQ && CA1.SEQ[p];
    function quadroSeq(p, est, o) {
      const s = seqDe(p), a = s[est] || s.parado || s.andar, L = a.q, N = L.length; let i;
      if (est === "andar" && a.passo) i = Math.floor((((o.x / a.passo) % 1) + 1) % 1 * N);
      else if (est === "golpe" && a.contato !== undefined && o.bate) i = o.t < o.bate ? Math.min(a.contato - 1, Math.floor(o.t / o.bate * a.contato)) : a.contato + Math.floor((o.t - o.bate) / Math.max(.08, o.dura || .28) * (N - a.contato));
      else i = Math.floor((o.t || 0) * (a.fps || 12)) % (a.para ? 1e9 : N);
      return L[Math.max(0, Math.min(N - 1, i))];
    }
    function monstro(v, S) {
      const n = v.tipo, drag = n === "dragao", e = (drag ? 42 : U * 1.12) * v.escala, M = v.morto || 0, bt = v.bt || .36; let quadro;
      if (v.calmo) quadro = qd(n, "calmo", v.ft * 7); else if (M || (v.dor > .02 && v.anim !== "atk")) quadro = n + "_dor_00"; else if (v.carga) quadro = qd(n, "atk", (drag ? 2 : 1) + Math.floor(C.t * 9) % 2); else if (v.anim === "atk") { const N = quadros(n, "atk"), k = v.at < bt ? v.at / bt * .56 : .56 + (v.at - bt) / .3 * .44; quadro = qd(n, "atk", Math.min(N - 1, k * N)); } else quadro = qd(n, "idle", v.ft * (drag ? 11 : 13));
      const b = pe(n + "_idle_00"), nasce = v.nasce < 1 ? elast(v.nasce) : 1, ar = Math.max(0, Math.sin(v.pas || 0)), pula = { gosma: 15, diabrete: 10, ogro: 2 }[n] || 0, no = v.anda || (v.pas && Math.sin(v.pas) > .05 && pula > 3); let a = 1, sx = nasce, sy = nasce, dx = v.bote || 0, y = CHAO - v.y - (no ? ar * pula * Math.sqrt(v.escala) : 0) + (v.dy || 0), rot = v.rot || 0;
      const sq = cl(v.sq || 0, -.4, .4); sy *= 1 + sq; sx *= 1 - sq * .75; if (no && pula > 3) { const k = Math.sin(v.pas) > 0 ? .07 * ar : -.13 * Math.max(0, -Math.sin(v.pas)); sy *= 1 + k; sx *= 1 - k; } if (n === "ogro" && v.anda) rot += .075 * Math.sin(v.pas); if (n === "morcego" && v.anim === "atk") { const k = v.at < bt ? v.at / bt : 1 - cl((v.at - bt) / .28, 0, 1); y += 34 * k * k; }
      if (v.carga) dx += rnd(-1.5, 1.5); if (v.trem > 0) dx += Math.sin(v.trem * 190) * 26 * Math.min(.12, v.trem) * (drag ? .5 : 1); if (v.some) a = .3; if (v.filtro !== undefined) { const k = cl(v.filtro / .5, 0, 1); sy *= k; a *= k; } if (v.largo) sx *= 1 + .28 * Math.sin(v.largo / .5 * PI);
      if (M) { const k = cl(M / .5, 0, 1), k2 = Math.max(0, (k - .35) / .65); a = 1 - k2 * k2; if (n === "gosma") { sy *= 1 - .8 * sai(k * 1.6); sx *= 1 + .75 * sai(k * 1.6); } else if (n === "ogro") { rot += 1.25 * k * k; y += 8 * k; } else if (n === "diabrete") { rot += k * 7; sx *= 1 - k * .8; sy *= 1 - k * .8; y -= 26 * Math.sin(k * PI); } else if (n === "fantasma") { y -= 74 * k; sx *= 1 + .3 * k; sy *= 1 + .3 * k; a = 1 - k; } else if (n === "morcego") { rot += k * 2.6; y = Math.min(CHAO, y + 190 * k * k); } else if (n === "bruxa") { sx *= Math.cos(k * 14) * (1 - k * .5); sy *= 1 + .25 * k; y -= 30 * k; } if (k >= 1) return; }
      const x = v.x + dx; sombra(x, v.larg * .46 * (v.y ? .8 : 1) * nasce * (1 - ar * .15 * (pula > 3)), a);
      if (v.carga) aura(v); if (v.anelC && n === "bruxa") { ctx.globalAlpha = v.anelC; ctx.strokeStyle = "#9fe66b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(v.x, CHAO - 30, 44 * (1.4 - v.anelC * .5), 12, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
      const giro = n === "morcego" || n === "diabrete" || n === "fantasma" ? 38 * v.escala : 0; // quem voa gira pelo meio; quem pisa balança pela base
      ctx.save(); ctx.translate(x, y - giro); ctx.rotate(cl(rot, -9, 9)); ctx.translate(0, giro); ctx.scale(sx, sy); ctx.globalAlpha = a;
      const sq2 = seqDe(n) && quadroSeq(n, v.calmo ? "vitoria" : M || (v.dor > .02 && v.anim !== "atk") ? "dano" : v.anim === "atk" ? "golpe" : v.anda ? "andar" : "parado", { x: -v.x, t: v.anim === "atk" ? v.at : v.ft, bate: bt }), pinta = () => sq2 ? q(sq2, 0, 0, v.escala) : q(quadro, 0, -b * e, e); pinta();
      if (v.dor > .08 && v.dor < .2) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .5 * a; pinta(); ctx.globalCompositeOperation = "source-over"; }
      if (v.guard && !drag && !v.morto) { const cy = -{ gosma: 2.0, morcego: 1.95, ogro: 3.62, diabrete: 3.2, fantasma: 2.95, bruxa: 0 }[n] * e; if (cy) { ctx.globalAlpha = a; q("ce_coroa", n === "gosma" ? 0 : n === "ogro" ? -6 : -3, cy + Math.sin(C.t * 3) * 1.5, 21); } }
      ctx.restore(); if (v.trava > 0 && !v.morto) gelo(v); if (v.escudo && !v.morto && !v.semEsc) escudo(v);
    }
    /* o escudo do problema: uma redoma quadriculada. Bate, brilha e não cede; o comando certo estilhaça */
    function escudo(v) {
      const h = alturaDe(v), y = CHAO - v.y - h * .52, rx = v.larg * .62 + 8, ry = h * .6 + 6, x = v.x + (v.bote || 0) * .4, hit = v.aviso ? Math.max(0, 1 - (C.t - v.aviso) / .4) : 0, n = cl(v.nasce, 0, 1); if (n < .3) return; ctx.save(); ctx.translate(x, y); ctx.scale(n * (1 + hit * .05), n * (1 - hit * .04)); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); const g = ctx.createRadialGradient(-rx * .3, -ry * .4, 4, 0, 0, Math.max(rx, ry)); g.addColorStop(0, "rgba(225,250,255," + (.16 + hit * .4) + ")"); g.addColorStop(.7, "rgba(120,215,255," + (.12 + hit * .25) + ")"); g.addColorStop(1, "rgba(70,175,240," + (.42 + hit * .3) + ")"); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(235,252,255," + (.3 + hit * .5) + ")"; ctx.lineWidth = 1.2; ctx.beginPath(); const p = 17; for (let i = -Math.ceil(rx / p); i <= rx / p; i++) { ctx.moveTo(i * p, -ry); ctx.lineTo(i * p, ry); } for (let i = -Math.ceil(ry / p); i <= ry / p; i++) { ctx.moveTo(-rx, i * p); ctx.lineTo(rx, i * p); } ctx.stroke(); const b = ((C.t * .45) % 1.6) * 2 - 1; ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.beginPath(); ctx.moveTo(b * rx * 1.4, -ry); ctx.lineTo(b * rx * 1.4 + 16, -ry); ctx.lineTo(b * rx * 1.4 - 14, ry); ctx.lineTo(b * rx * 1.4 - 30, ry); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.strokeStyle = "rgba(210,246,255," + (.85 + hit * .15) + ")"; ctx.lineWidth = 2.6 + hit * 2; ctx.stroke(); ctx.restore(); }
    function gelo(v) { const h = alturaDe(v), w = v.larg * .62; ctx.globalAlpha = .55; ctx.fillStyle = "#9fe0ff"; ctx.beginPath(); ctx.moveTo(v.x - w, CHAO - v.y); ctx.lineTo(v.x - w * .8, CHAO - v.y - h * .75); ctx.lineTo(v.x - w * .1, CHAO - v.y - h * 1.02); ctx.lineTo(v.x + w * .75, CHAO - v.y - h * .8); ctx.lineTo(v.x + w, CHAO - v.y); ctx.fill(); ctx.globalAlpha = .9; ctx.strokeStyle = "#eafaff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(v.x - w * .5, CHAO - v.y - h * .2); ctx.lineTo(v.x - w * .3, CHAO - v.y - h * .65); ctx.moveTo(v.x + w * .4, CHAO - v.y - h * .3); ctx.lineTo(v.x + w * .3, CHAO - v.y - h * .55); ctx.stroke(); ctx.globalAlpha = 1; }
    function aura(v) { const y = CHAO - v.y - alturaDe(v) * .5, R = v.larg * .9; ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(v.x, y, R * .2, v.x, y, R * 1.7); g.addColorStop(0, "rgba(255,110,70,.6)"); g.addColorStop(1, "rgba(255,60,60,0)"); ctx.fillStyle = g; ctx.fillRect(v.x - R * 1.8, y - R * 1.8, R * 3.6, R * 3.6); ctx.strokeStyle = "#ffb27a"; ctx.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + C.t * .8, k = 1 - ((C.t * 1.4 + i * .37) % 1); ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.moveTo(v.x + Math.cos(a) * R * (.6 + k), y + Math.sin(a) * R * (.6 + k)); ctx.lineTo(v.x + Math.cos(a) * R * (.75 + k), y + Math.sin(a) * R * (.75 + k)); ctx.stroke(); } ctx.restore(); }

    /* ---------- o Celo ---------- */
    /* poses do braço e do corpo. ang: 0 = arma para cima, cresce no sentido do relógio. A arma encosta no alvo exatamente no instante do dano */
    const mistura = (a, b, k) => { const o = {}; for (const c in b) o[c] = mix(a[c] || 0, b[c], k); return o; }, P0 = (ang, mx, my, lean, dx, dy) => ({ ang, mx, my, lean, dx, dy: dy || 0 });
    const GOLPES = {
      espada: [[P0(-1.7, -33, -32, -.1, -5), P0(1.35, 35, -2, .13, 1), P0(2.1, 29, 16, .16, 1)], [P0(2.45, 18, 26, .1, -3), P0(1.0, 38, 0, -.02, 1), P0(-.05, 26, -32, -.1, .8)], [P0(1.35, -34, 6, -.1, -8), P0(1.52, 45, 3, .15, 1.2), P0(1.5, 47, 4, .14, 1.2)], [P0(-1.9, -34, -36, -.14, -6), P0(1.4, 36, 0, .16, 1), P0(2.2, 30, 18, .18, 1)], [P0(-2.6, -36, -46, -.24, -9, 13), P0(1.7, 38, 6, .26, 1.2, 0), P0(2.4, 30, 22, .22, 1.2, 0)]],
      martelo: [[P0(-2.3, -34, -44, -.24, -9, 5), P0(1.66, 38, 8, .24, 1, 0), P0(1.85, 37, 13, .2, 1, 0)]], punho: [[P0(0, -42, 6, -.12, -7), P0(0, 54, 4, .16, 1.2), P0(0, 50, 6, .12, 1)], [P0(0, -30, 30, -.06, -5), P0(0, 50, -8, .1, 1.2), P0(0, 40, -26, -.05, 1)]], arco: [[P0(0, 0, 0, -.05, -2), P0(0, 0, 0, -.1, -4), P0(0, 0, 0, -.03, -2)]]
    };
    function poseDe(S) {
      const c = C.celo, an = c.anda || 0, f = c.fase, sw = Math.sin(f), parado = { ang: -.38 + sw * .12 * an + Math.sin(C.t * 2.6) * .035 * (1 - an), mx: -29 + sw * 6 * an, my: 13 - Math.abs(Math.cos(f)) * 3 * an, lean: 0, dx: 0, dy: 0 };
      if (S.estado === "festa") return { ang: -.1 + Math.sin(C.t * 9) * .2, mx: -34, my: -24, lean: 0, dx: 0, dy: 0 };
      if (C.pedraT && C.pedraT < 1.7) { const k = C.pedraT; return k < 1.05 ? { ang: 0, mx: 34, my: -4 - sai((k - .55) / .5) * 26, lean: -.1 * sai(k), dx: 0, dy: 0, puxa: 1 } : { ang: .05, mx: 6, my: -44, lean: -.06, dx: 0, dy: 0, ergue: 1 }; }
      const a = c.atk; if (!a) return parado; const G = GOLPES[a.arma] || GOLPES.punho, [w0, k0, f0] = G[(a.n || 0) % G.length], esc1 = (p) => Object.assign({}, p, { dx: p.dx > 0 ? p.dx * a.passo : p.dx }), W = w0, Q = esc1(k0), F = esc1(f0), B = a.bate, tw = Math.max(.02, B - .09), t = a.t;
      if (t < tw) return mistura(a.de, W, suave(t / tw)); if (t < B + .012) { const k = Math.pow(cl((t - tw) / (B + .012 - tw), 0, 1), 1.3), p = mistura(W, Q, k); p.my -= Math.sin(k * PI) * (a.n % 5 === 2 && a.arma === "espada" ? 0 : 20); return p; }
      if (t < B + .1) return mistura(Q, F, sai((t - B - .012) / .088)); return mistura(F, parado, suave(cl((t - B - .1) / Math.max(.14, a.d - B - .1), 0, 1)));
    }
    /* pé: metade do ciclo apoiado (vai para trás com a estrada), metade no ar */
    function pe2(c, k) { const an = c.anda || 0, A1 = c.A || 6, u = (((c.fase / TAU + k * .5) % 1) + 1) % 1; let x, y, g; if (u < .5) { x = A1 * (1 - 4 * u); y = 0; g = 0; } else { const w = (u - .5) * 2; x = -A1 + 2 * A1 * suave(w); y = -Math.sin(w * PI) * (4 + 11 * an); g = Math.sin(w * PI) * .55 - Math.max(0, w - .7) * .8; } const p = cl(an * 2.4, 0, 1); return [mix(k ? 13 : -9, x + (k ? 5 : -1), p), y * p, g * p]; }

    function membro(x1, y1, cx, cy, x2, y2, w) { ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.strokeStyle = "#0f7f4e"; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = "#1da86b"; ctx.lineWidth = w * .72; ctx.stroke(); ctx.save(); ctx.translate(-w * .13, -w * .13); ctx.strokeStyle = "rgba(140,245,190,.55)"; ctx.lineWidth = w * .2; ctx.stroke(); ctx.restore(); }
    function celo(S) {
      const c = C.celo, eq = S.sv.equip, e = U, an = c.anda || 0, f = c.fase, ps = c.pose; let x = c.sx, y = CHAO, rot = 0, pulo = ps.dy || 0; const arma = eq.arma ? eq.arma.familia : null;
      let cineK = -1; if (C.cine && C.cine.tipo === "decisivo") { const k = C.cine, alvo = (k.v ? k.v.x - k.v.larg * .5 : c.sx + 90) - 52; cineK = k.t; if (k.t < .22) { x = c.sx; pulo = 0; } else if (k.t < .86) { const p = (k.t - .22) / .64; x = mix(c.sx, Math.max(c.sx, alvo), suave(p)); pulo = Math.sin(Math.min(1, p) * PI) * 96; rot = p < .55 ? -.38 * Math.sin(p / .55 * PI / 2) : mix(-.38, .22, suave((p - .55) / .45)); } else { const p = cl((k.t - 1.1) / .6, 0, 1); x = mix(Math.max(c.sx, alvo), c.sx, suave(p)); pulo = Math.sin(p * PI) * 24; rot = mix(.22, 0, cl((k.t - .86) / .25, 0, 1)); } }
      if (S.estado === "festa" && !C.final) pulo = Math.abs(Math.sin(C.t * 6)) * 20; if (c.queda) { const k = cl(c.queda * 1.7, 0, 1); rot = -1.4 * k * k * (3 - 2 * k); y += 9 * k; pulo = Math.sin(k * PI) * 16; } if (c.giro) rot += (1 - c.giro / .5) * TAU;
      x += cineK < 0 ? ps.dx || 0 : 0; let sq = cl(c.sq || 0, -.22, .22); if (cineK >= 0) sq += cineK < .22 ? -.16 * Math.sin(cineK / .22 * PI) : cineK < .7 ? .08 : cineK < .98 ? -.14 * Math.sin((cineK - .86) / .12 * PI / 2) * (cineK > .86) : 0;
      const bob = Math.abs(Math.cos(f)) * 5 * an + Math.sin(C.t * 2.6) * 1.2 * (1 - an);
      sombra(x, 31 * (1 - pulo / 240) * (1 + .1 * an), 1 - pulo / 220);
      if (C.furia || c.brilho) { const k = Math.max(C.furia ? .55 + .12 * Math.sin(C.t * 11) : 0, c.brilho || 0), g = ctx.createRadialGradient(x, y - 46 - pulo, 10, x, y - 46 - pulo, 96); g.addColorStop(0, "rgba(255,206,92," + .8 * k + ")"); g.addColorStop(1, "rgba(255,206,92,0)"); ctx.fillStyle = g; ctx.fillRect(x - 98, y - 144 - pulo, 196, 196); }
      if (eq.armadura && !c.queda && cineK < 0 && !c.giro) desenhaCapa(eq.armadura.rar);
      ctx.save(); ctx.translate(x, y - pulo); if (rot) { ctx.translate(0, -45); ctx.rotate(rot); ctx.translate(0, 45); }
      if (seqDe("celo")) {
        const golpe = cineK >= 0 ? { t: cineK, bate: .86, dura: .5 } : c.atk && { t: c.atk.t, bate: c.atk.bate, dura: Math.max(.12, c.atk.d - c.atk.bate) }, est = c.queda ? "queda" : golpe ? "golpe" : S.estado === "festa" ? "vitoria" : c.dor > .05 ? "dano" : an > .25 ? "andar" : "parado"; ctx.rotate((c.incl || 0) * .5); ctx.scale(1 - sq * .7, 1 + sq);
        const n = quadroSeq("celo", est, golpe || { x: S.x, t: est === "queda" ? c.queda : C.t }); q(n, 0, 0, 1); if (c.dor > .1) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .35; q(n, 0, 0, 1); } ctx.restore(); return;
      }
      const cy = -57 - bob + sq * 18, qy = -26 - bob * .6, lean = c.incl || 0, no = pulo > 4 && !(ps.dy > 0 && pulo < 14);
      const [p1x, p1y, g1] = no ? [15, -7, .3] : pe2(c, 1), [p0x, p0y, g0] = no ? [-10, -2, .5] : pe2(c, 0), ca = !no && c.atk && arma !== "arco" && c.atk.t > c.atk.bate - .06 && c.atk.t < c.atk.bate + .16 ? 7 : 0;
      /* pernas, corpo inclinado pelo quadril, capacete, armadura */
      membro(11, qy, 13 + p1x * .35 + (p1y ? 5 : 0), qy + 9 + p1y * .4, p1x + ca + 2, -10 + p1y, 11.5); ctx.save(); ctx.translate(p1x + ca + 4, -7 + p1y); ctx.rotate(g1); q("pe", 0, 0, 25); ctx.restore();
      membro(-9, qy, -7 + p0x * .35 + (p0y ? 5 : 0), qy + 9 + p0y * .4, p0x - 1, -9 + p0y, 12); ctx.save(); ctx.translate(p0x + 1, -6 + p0y); ctx.rotate(g0); q("pe", 0, 0, 26); ctx.restore();
      const esc = eq.escudo, comArco = arma === "arco"; ctx.translate(0, qy); ctx.rotate(lean); ctx.translate(0, -qy);
      if (esc && comArco) { ctx.save(); ctx.translate(-30, cy + 4); ctx.rotate(-.25); q(esc.familia + "_" + esc.rar, 0, 0, 21); ctx.restore(); }
      /* braço da arma: o ombro acompanha a mão para o lado em que ela está, e a passagem por cima da cabeça vai por trás. Assim o braço nunca cobre o rosto */
      const lamina = arma && !comArco;
      let ang = ps.ang, mx = ps.mx, my = cy + ps.my, tam = 24;
      if (cineK >= 0) { const k = cineK < .22 ? sai(cineK / .22) * .5 : cineK < .68 ? .5 + .5 * sai((cineK - .22) / .4) : 1 + Math.pow(cl((cineK - .68) / .18, 0, 1), 1.6); ang = k <= 1 ? mix(-.4, -2.6, k) : mix(-2.6, 1.8, k - 1); mx = mix(-28, 32, cl(k - 1, 0, 1)); my = cy + mix(12, -34, Math.min(1, k)) + cl(k - 1, 0, 1) * 40; if (cineK > 1.1) { const j = suave(cl((cineK - 1.1) / .5, 0, 1)); ang = mix(ang, ps.ang, j); mx = mix(mx, ps.mx, j); my = mix(my, cy + ps.my, j); } tam = 24 * (1 + .8 * Math.sin(cl(cineK / 1.25, 0, 1) * PI)); }
      if (!lamina) { my = cy + ps.my + (c.atk || ps.puxa || ps.ergue ? 0 : 7); if (!c.atk && !ps.puxa && !ps.ergue) mx = -31 + Math.sin(f) * 10 * an; if (cineK >= 0) { mx = cineK < .7 ? -36 : 54; my = cy + (cineK < .7 ? -20 : 4); } }
      const lado = suave(cl((mx + 14) / 34, 0, 1)), ox = mix(-27, 26, lado), oy = cy + mix(3, 15, lado), atras = !comArco && !ps.puxa && mx > -24 && mx < 26 && my < cy + 6, braco = () => membro(ox, oy, (ox + mx) / 2 + mix(-7, 3, lado), (oy + my) / 2 + mix(6, 9, lado), mx, my, 10.5);
      if (atras) braco();
      ctx.save(); ctx.translate(0, cy + 38); ctx.scale(1 - sq * .7, 1 + sq); ctx.translate(0, -38);
      q("corpo_" + c.expr, 0, 0, e); if (c.dor > .1) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .35; q("corpo_" + c.expr, 0, 0, e); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
      if (eq.armadura) q(eq.armadura.familia + "_" + eq.armadura.rar, 0, 0, e); if (eq.elmo) { ctx.save(); ctx.translate(0, -31 - Math.max(0, (c.sqV || 0)) * .8); ctx.scale(1.14, 1.14); q(eq.elmo.familia + "_" + eq.elmo.rar, 0, 33, e); ctx.restore(); }
      ctx.restore();
      if (esc && !comArco) { const sb = c.dor > 0 ? 5 : 0; ctx.save(); ctx.translate(41 + sb, cy + 25 - bob * .3 + Math.sin(f + 1) * 2 * an); ctx.rotate(.06 + (c.dor > 0 ? -.2 : 0)); q(esc.familia + "_" + esc.rar, 0, 0, 17.5); ctx.restore(); }
      if (arma && !comArco) {
        if (cineK >= 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const gx = mx + Math.sin(ang) * 40, gy = my - Math.cos(ang) * 40, g = ctx.createRadialGradient(gx, gy, 4, gx, gy, 80); g.addColorStop(0, "rgba(255,226,122,.6)"); g.addColorStop(1, "rgba(255,226,122,0)"); ctx.fillStyle = g; ctx.fillRect(gx - 82, gy - 82, 164, 164); ctx.restore(); }
        /* rastro da lâmina: segue o caminho que ela fez de verdade */
        if (c.atk && c.atk.t > c.atk.bate - .07 && c.atk.t < c.atk.bate + .09) { const R = arma === "martelo" ? 58 : 66, ag = c.atk.angA === undefined ? ang : c.atk.angA; ctx.save(); ctx.translate(mx, my); ctx.globalAlpha = .55; ctx.fillStyle = c.atk.n === 4 && arma === "espada" ? "#ffd34d" : RCOR[eq.arma.rar]; ctx.beginPath(); ctx.arc(0, 0, R, ag - PI / 2, ang - PI / 2, ang < ag); ctx.arc(0, 0, R * .45, ang - PI / 2, ag - PI / 2, ang > ag); ctx.fill(); ctx.restore(); c.atk.angA = mix(ag, ang, .35); }
        if (!atras) braco(); ctx.save(); ctx.translate(mx, my); ctx.rotate(ang); q(arma + "_" + eq.arma.rar, 0, 0, tam); ctx.restore(); q("mao", mx, my, 23);
      } else if (comArco) {
        const a = c.atk, pux = cineK >= 0 ? cl(cineK / .6, 0, 1) * (cineK < .82) : a ? a.t < a.bate ? sai(a.t / a.bate) : 0 : 0, vib = a && a.t > a.bate && a.t < a.bate + .12 ? Math.sin(a.t * 220) * 2 : 0, bx = 38, by = cy + 21; membro(20, cy + 18, 30, cy + 24, bx, by, 9.5); ctx.save(); ctx.translate(bx - 4 + vib, by); q("arco_" + eq.arma.rar, 0, 0, cineK >= 0 ? 32 : 23); ctx.restore(); q("mao", bx + 3, by, 21); const hx = mix(16, -24, pux), hy = by + 1; if (pux > .05) { ctx.strokeStyle = "#fff3d6"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 62, by); ctx.stroke(); ctx.fillStyle = RCOR[eq.arma.rar]; ctx.beginPath(); ctx.moveTo(hx + 71, by); ctx.lineTo(hx + 60, by - 5); ctx.lineTo(hx + 60, by + 5); ctx.fill(); } membro(-30, cy + 8, -36, cy + 24, hx, hy, 10); q("mao", hx, hy, 22);
      } else {
        if (ps.puxa) { membro(24, cy + 8, 32, cy + 18, mx, my, 10.5); membro(-27, cy + 4, -40, cy + 16, -31, cy + 20, 10.5); q("mao", -31, cy + 20, 25); q("mao", mx, my, 25); } else { if (ps.ergue) { ctx.save(); ctx.translate(mx, my); ctx.rotate(ps.ang); q("espada_0", 0, 0, 25); ctx.restore(); } if (!atras) braco(); q("mao", mx, my, 25); }
      }
      ctx.restore();
    }
    const CAPA = [["#a0442f", "#7a3020"], ["#2f6fd6", "#1f4c9c"], ["#7a3fd0", "#53299a"], ["#d02a3c", "#9a1a2c"]];
    function desenhaCapa(r) { const P = C.capa; if (!P) return; const [a, b] = CAPA[r]; ctx.beginPath(); ctx.moveTo(P[0].x + 16, P[0].y - 6); for (let i = 1; i < 7; i++) { const w = 5 + i * 2.5, dx = P[i].x - P[i - 1].x, dy = P[i].y - P[i - 1].y, d = Math.hypot(dx, dy) || 1; ctx.lineTo(P[i].x - dy / d * w, P[i].y + dx / d * w); } for (let i = 6; i > 0; i--) { const w = 5 + i * 2.5, dx = P[i].x - P[i - 1].x, dy = P[i].y - P[i - 1].y, d = Math.hypot(dx, dy) || 1; ctx.lineTo(P[i].x + dy / d * w, P[i].y - dx / d * w); } ctx.closePath(); const g = ctx.createLinearGradient(P[0].x, 0, P[6].x, 0); g.addColorStop(0, b); g.addColorStop(.6, a); g.addColorStop(1, b); ctx.lineJoin = "round"; ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = r === 3 ? "#ffc83d" : "rgba(255,255,255,.28)"; ctx.lineWidth = r === 3 ? 2.2 : 1.4; ctx.stroke(); }
    function companheiros(S) { const c = S.sv.comp, k = C.comp; if (c.coruja) q("coruja_idle_" + Math.floor(C.t * 11) % 8, k.x, k.y, 13); if (c.filhote) q("filhote_idle_" + Math.floor(C.t * 11 + 3) % 8, k.x - (c.coruja ? 40 : 0), k.y + 24 + Math.sin(C.t * 2.6 + 2) * 5, 14); }

    /* ---------- efeitos ---------- */
    function arcos() { for (const a of C.arcos) { const k = a.t / a.d, s = sai(k); ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.a); ctx.globalAlpha = 1 - k; ctx.fillStyle = a.cor; const r = a.r * (.7 + .5 * s); if (a.martelo) { ctx.strokeStyle = a.cor; ctx.lineWidth = 7 * (1 - k); ctx.beginPath(); ctx.arc(0, 0, r * .8, 0, TAU); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(-r * .4, 0, r, -1.15, 1.15); ctx.arc(-r * .4 - r * (.16 + .5 * k), 0, r * 1.02, .98, -.98, true); ctx.fill(); ctx.globalAlpha *= .9; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-r * .4, 0, r * .98, -.75, .75); ctx.arc(-r * .4 - r * .1, 0, r * .99, .64, -.64, true); ctx.fill(); } ctx.restore(); }
      for (const a of C.anel) { const k = a.t / a.d; ctx.strokeStyle = "rgba(" + a.cor + "," + (1 - k) * .9 + ")"; ctx.lineWidth = 9 * (1 - k) + .5; ctx.beginPath(); ctx.arc(a.x, a.y, a.r * sai(k), 0, TAU); ctx.stroke(); } }
    function projeteis() { for (const p of C.proj) { const k = p.t / p.d, tx = p.a.x - 6, ty = CHAO - p.a.y - alturaDe(p.a) * .5, x = mix(p.x, tx, k), y = mix(p.y, ty, k) - Math.sin(k * PI) * (p.k === "flecha" ? 5 : 16), an = Math.atan2(ty - p.y, tx - p.x); ctx.save(); ctx.translate(x, y); ctx.rotate(an); if (p.k === "flecha") { ctx.strokeStyle = "rgba(191,240,255,.6)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(8, 0); ctx.stroke(); } else { const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 13); g.addColorStop(0, "#fff"); g.addColorStop(.4, p.k === "fogo" ? "#ffb03d" : "#c08bff"); g.addColorStop(1, "rgba(255,120,40,0)"); ctx.fillStyle = g; ctx.fillRect(-14, -14, 28, 28); } ctx.restore(); } }
    function particulas() { for (const p of C.part) { const k = p.t / p.d; ctx.globalAlpha = p.k === "luz" || p.k === "folha" ? Math.sin(k * PI) * .9 : 1 - k * k; if (p.k === "cel") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.cor; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .28); ctx.restore(); } else if (p.k === "risco") { ctx.strokeStyle = p.cor; ctx.lineWidth = p.s * (1 - k); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .05, p.y - p.vy * .05); ctx.stroke(); } else if (p.k === "po") { ctx.globalAlpha = (1 - k) * .5; ctx.fillStyle = p.cor; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (.6 + k), 0, TAU); ctx.fill(); } else if (p.k === "folha") { ctx.save(); ctx.translate(p.x + Math.sin(p.t * 3) * 10, p.y); ctx.rotate(p.r + p.t * p.vr); ctx.fillStyle = p.cor; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * .45, 0, 0, TAU); ctx.fill(); ctx.restore(); } else if (p.k === "luz") { ctx.fillStyle = p.cor; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.t * 2 + p.r) * 8, p.y, p.s * .5, 0, TAU); ctx.fill(); ctx.globalAlpha *= .25; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.t * 2 + p.r) * 8, p.y, p.s * 1.7, 0, TAU); ctx.fill(); } else if (p.k === "chama") { ctx.save(); ctx.globalCompositeOperation = "lighter"; const s = p.s * (1 - k * .6), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s); g.addColorStop(0, "rgba(255,240,170," + (1 - k) + ")"); g.addColorStop(.45, "rgba(255,150,40," + (1 - k) * .8 + ")"); g.addColorStop(1, "rgba(220,50,20,0)"); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(p.x - s, p.y - s, s * 2, s * 2); ctx.restore(); } else if (p.k === "cor") { q("ce_coracao", mix(p.x, C.celo.sx, suave(k)), mix(p.y, CHAO - 60, k) - Math.sin(k * PI) * 40, 11); } } ctx.globalAlpha = 1; }
    function texto(t, x, y, s, cor, borda, fam, peso) { ctx.font = (peso || (fam === TITULO ? 700 : 800)) + " " + s + "px " + (fam || FONTE); ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = Math.max(3, s * .2); ctx.strokeStyle = borda || "rgba(20,10,30,.85)"; ctx.strokeText(t, x, y); ctx.fillStyle = cor; ctx.fillText(t, x, y); }
    function numeros() { C.tetoN = CHAO - 60 - (CHAO - 60 - topoY() - (Sref && Sref.guardiao ? 164 : 112) / K) / C.zoom; for (const n of C.num) { if (n.t < 0) continue; const k = n.t / n.d, p = n.crit ? .5 + .5 * elast(cl(n.t / .32, 0, 1)) + .5 * Math.max(0, 1 - n.t / .12) : .7 + .3 * sai(n.t / .1); ctx.save(); const x = cl(n.x, C.cam + 34 + n.txt.length * n.s * .16, C.cam + W - 34 - n.txt.length * n.s * .16); ctx.translate(x, n.y); ctx.scale(p, p); ctx.globalAlpha = (k > .65 ? (1 - k) / .35 : 1) * (C.voo && !n.baixo && C.voo.t < 1.5 ? .22 : 1) * cl((n.y - C.tetoN + 26) / 26, 0, 1); texto(n.txt, 0, 0, n.s, n.cor, n.crit ? "#5a2408" : null, n.crit ? TITULO : FONTE); ctx.restore(); } ctx.globalAlpha = 1; }
    function barra(v) {
      if (v.morto || v.calmo || v.filtro !== undefined || (v.guard && !v.preso && v.vida <= 0) || v.nasce < .6) return; if (v.guard) return; // o guardião tem barra própria no topo
      const w = Math.max(40, v.larg * .8), y = CHAO - v.y - alturaDe(v) - 10, x = v.x - w / 2; ctx.fillStyle = "rgba(14,8,26,.72)"; ret(x - 1.5, y - 1.5, w + 3, 7.5, 3.7); ctx.fill(); ctx.fillStyle = "#fff0d2"; ret(x, y, w * v.vidaM, 4.5, 2.2); ctx.fill(); ctx.fillStyle = v.vida < .35 && CA1.condicional ? "#ff4d5e" : "#e5484d"; ret(x, y, w * v.vida, 4.5, 2.2); ctx.fill(); if (v.escudo && !v.guard) texto(v.nome, v.x, y - 6, 14, "#dff6ff"); else if (v.escala > .9 && !(Sref && CA1.noBloco(Sref))) texto(CA1.MONSTROS[v.tipo].erro, v.x, y - 5, 12.5, "#fff3d6");
    }
    function ret(x, y, w, h, r) { ctx.beginPath(); if (w <= 0) return; r = Math.min(r, w / 2, h / 2); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function riscoCine() { /* o superpoder: nome e fórmula certa no rastro, e um espetáculo por estilo */
      const k = C.cine, v = k.v, t = k.t; if (!v) return; const x = v.x - v.larg * .1, y = CHAO - v.y - alturaDe(v) * .5, tY = topoY();
      if (k.estilo === "chuva") for (let i = 0; i < 16; i++) { const t0 = .36 + i * .032, p = cl((t - t0) / .2, 0, 1); if (p <= 0 || p >= 1) { if (p >= 1 && !(k.caiu || (k.caiu = {}))[i] && t < 1.1) { k.caiu[i] = 1; faisca(v.x + (i * 37 % 90 - 45) * .8, y - 10, 3, "#ffe27a", 180); v.sqV = (v.sqV || 0) - .8; som("golpe", i); } continue; } const fx = v.x + (i * 37 % 90 - 45) * .8, py = mix(tY - 40, y, p * p); ctx.save(); ctx.translate(fx - (1 - p) * 60, py); ctx.rotate(PI - .2); q("espada_" + (i % 4), 0, 0, 16); ctx.restore(); }
      if (k.estilo === "raio" && t > .84 && t < 1.12) { const a = 1 - (t - .84) / .28; ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = "round"; for (const [c, w] of [["rgba(120,220,255,.6)", 20], ["#dff6ff", 9], ["#fff", 4]]) { ctx.strokeStyle = c; ctx.lineWidth = w * a; ctx.beginPath(); let px = v.x + 40; ctx.moveTo(px, tY - 20); for (let i = 1; i <= 7; i++) { px = mix(v.x + 40, v.x, i / 7) + (i < 7 ? ((i * 53) % 44 - 22) : 0); ctx.lineTo(px, mix(tY - 20, y + 20, i / 7)); } ctx.stroke(); } ctx.restore(); }
      if (k.estilo === "trava" && t > .5) { const p = cl((t - .5) / .36, 0, 1), s = t > 1.15 ? 1 - cl((t - 1.15) / .3, 0, 1) : 1, R = Math.min(58, v.larg * .5) * (1 + .25 * (1 - p)); ctx.save(); ctx.globalAlpha = s; ctx.translate(v.x, mix(tY - 80, y - 4, p * p * p)); ctx.rotate((1 - p) * 1.2); const g = ctx.createRadialGradient(-R * .3, -R * .3, R * .1, 0, 0, R); g.addColorStop(0, "#fff3b0"); g.addColorStop(.6, "#ffc83d"); g.addColorStop(1, "#c9820f"); ctx.fillStyle = "#8a5208"; ctx.beginPath(); ctx.arc(0, 5, R, 0, TAU); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.strokeStyle = "#8a5208"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R * .8, 0, TAU); ctx.stroke(); texto("$", 0, R * .42, R * 1.25, "#8a5208", "rgba(255,243,176,.8)"); ctx.restore(); }
      if (k.estilo === "corte" && t > .74 && t < 1.4) { const p = cl((t - .74) / .16, 0, 1), s = 1 - cl((t - 1.0) / .36, 0, 1); ctx.save(); ctx.translate(x, y); ctx.rotate(-.62); ctx.globalAlpha = s; const L = 330 * sai(p), g = ctx.createLinearGradient(-L / 2, 0, L / 2, 0); g.addColorStop(0, "rgba(255,226,122,0)"); g.addColorStop(.5, "#fffbe6"); g.addColorStop(1, "rgba(255,226,122,0)"); ctx.fillStyle = g; const h = 26 * s; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.quadraticCurveTo(0, -h, L / 2, 0); ctx.quadraticCurveTo(0, h, -L / 2, 0); ctx.fill(); ctx.restore(); }
      const a = cl((t - .08) / .15, 0, 1) * (1 - cl((t - 1.4) / .3, 0, 1)); if (a <= 0) return; const cx = C.cam + W * .5 - W * .2 * (C.zoom - 1), lim = W * .8 / C.zoom, cabe = (tx, s, f, p) => { ctx.font = p + " " + s + "px " + f; const w = ctx.measureText(tx).width; return w > lim ? s * lim / w : s; };
      ctx.globalAlpha = a; texto(k.nome, cx, tY + 122 + (1 - a) * 16, cabe(k.nome, 34, TITULO, 700), "#ffd34d", "#5a2408", TITULO); if (k.ev.formula) texto(k.ev.formula, cx, tY + 150 + (1 - a) * 16, cabe(k.ev.formula, 21, FONTE, 800), "#9dffc4", "#0c3b26"); ctx.globalAlpha = 1; }
    function moedaEm(m, x, y, e) { const g = Math.abs(Math.cos(m.t * 9 + m.r)); ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(.18, g), 1); q("ce_moeda", 0, 0, e); ctx.restore(); }
    function moedasMundo() { for (const m of C.moeda) if (m.t >= 0 && !m.fase) { if (m.y < m.chao - 4) { ctx.fillStyle = TEMAS[C.tema].sombra; ctx.beginPath(); ctx.ellipse(m.x, m.chao + 6, 6, 2, 0, 0, TAU); ctx.fill(); } moedaEm(m, m.x, m.y, 7.2); } }
    function moedasVoando() { const alvo = op.bolso ? op.bolso() : [40, 20]; for (const m of C.moeda) { if (!m.fase) continue; const k = m.f * m.f * m.f, bx = alvo[0] / K, by = alvo[1] / K + topoY(); moedaEm(m, mix(m.tx, bx, k) - Math.sin(m.f * PI) * 26, mix(m.ty, by, k), mix(7.2, 5.4, k)); } }
    function pedra(S) { const x = S.pedra.x, e = 23, y = CHAO - 8 - pe("ce_pedra") * e, t = C.pedraT || 0; sombra(x, 34); if (!S.pedra.usada || (t && t < 1.05)) { const p = t ? sai(cl((t - .55) / .5, 0, 1)) * 34 : 0, tr = t && t < .9 ? Math.sin(C.t * 60) * 1.6 : 0; const g = ctx.createRadialGradient(x, y - 40, 4, x, y - 40, 74 + 6 * Math.sin(C.t * 3)); g.addColorStop(0, "rgba(255,236,160,.7)"); g.addColorStop(1, "rgba(255,236,160,0)"); ctx.fillStyle = g; ctx.fillRect(x - 84, y - 124, 168, 168); ctx.save(); ctx.translate(x + tr, y - 54 - p); ctx.rotate(PI + .08); q("espada_0", 0, 0, 24); ctx.restore(); } q("ce_pedra", x, y, e); }
    function fonte(S) { const x = S.fonte.x, y = CHAO - 62 + Math.sin(C.t * 3) * 5, g = ctx.createRadialGradient(x, y, 4, x, y, 48); g.addColorStop(0, "rgba(255,150,170,.6)"); g.addColorStop(1, "rgba(255,150,170,0)"); sombra(x, 16, .7); ctx.fillStyle = g; ctx.fillRect(x - 50, y - 50, 100, 100); q("ce_coracao", x, y, 15 + Math.sin(C.t * 6)); }
    function itemVoando() { const v = C.voo; if (!v) return; const it = v.it, x0 = v.x - C.cam, k = cl(v.t / .5, 0, 1), s = 1 - cl((v.t - 1.5) / .4, 0, 1), x = mix(cl(x0, 40, W - 40), W * .5, sai(k)), y = mix(CHAO - 40, CHAO - 176, sai(k)) + (1 - s) * 60, e = mix(8, 27, elast(k)) * s; ctx.save(); ctx.translate(x, y); ctx.globalAlpha = .9 * s; ctx.save(); ctx.rotate(v.t * .9); for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = RCOR[it.rar]; ctx.globalAlpha = .28 * s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, -82); ctx.lineTo(11, -82); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; icone(it, e); if (v.t > .35 && s > .5) { texto(CA1.FAMILIAS[it.familia].nome, 0, 66, 21, RCOR[it.rar]); texto(v.destino === "fundido" ? "Virou " + curto(it.moedas) + " moedas" : CA1.RARIDADES[it.rar].nome + (v.destino === "equipado" ? ", equipado" : ""), 0, 84, 14, "#fff"); } ctx.restore(); }
    function icone(it, e) { const n = it.familia + "_" + it.rar, f = A[n]; if (!f) return; const w = f[3] / f[7], h = f[4] / f[7], m = Math.max(w, h), s = 3.4 / m * e; ctx.save(); if (it.slot === "arma") ctx.rotate(.5); q(n, -(f[5] + w / 2) * s, -(f[6] + h / 2) * s, s); ctx.restore(); }
    function faixas() { for (const f of C.faixas) { const k = f.t / f.d, a = Math.min(1, k * 7, (1 - k) * 6), y = topoY() + (f.ouro ? 146 : 150); ctx.globalAlpha = a; if (!f.ouro) { const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "rgba(120,20,30,0)"); g.addColorStop(.5, "rgba(120,20,30,.92)"); g.addColorStop(1, "rgba(120,20,30,0)"); ctx.fillStyle = g; ctx.fillRect(0, y - 40, W, 66); ctx.fillStyle = "#ffcf7a"; const l = W * .8 * sai(k * 4); ctx.fillRect(W / 2 - l / 2, y - 41, l, 1.5); ctx.fillRect(W / 2 - l / 2, y + 25, l, 1.5); texto(f.sub, W / 2, y - 20, 14, "#ffe0a8", "rgba(60,8,16,.9)"); } const s = f.ouro ? .6 + .4 * elast(k * 3) : 1; ctx.save(); ctx.translate(W / 2 + (f.ouro ? 0 : (1 - sai(k * 5)) * 60), y + 10); ctx.scale(s, s); let t = 38; ctx.font = "700 38px " + TITULO; const w = ctx.measureText(f.txt).width; if (w > W * .88) t *= W * .88 / w; texto(f.txt, 0, 0, t, f.ouro ? "#ffd34d" : "#fff3d6", f.ouro ? "#5a2408" : "rgba(60,8,16,.95)", TITULO); ctx.restore(); ctx.globalAlpha = 1; } }
    function reencontro() { /* final: a referência volta, o filhote desce e o dragão se acalma */
      const t = C.final.t, x = C.final.x; if (t < .5) return; const k = sai((t - .5) / 1.1), fx = x - 96, fy = mix(CHAO - 330, CHAO - 74, k) + Math.sin(C.t * 3) * 4; const g = ctx.createRadialGradient(fx, fy, 6, fx, fy, 90); g.addColorStop(0, "rgba(255,240,180,.8)"); g.addColorStop(1, "rgba(255,240,180,0)"); ctx.fillStyle = g; ctx.fillRect(fx - 92, fy - 92, 184, 184); q("filhote_idle_" + Math.floor(C.t * 11) % 8, fx, fy, 19); for (let i = 0; i < 5; i++) { const p = (C.t * .5 + i * .2) % 1; ctx.globalAlpha = Math.sin(p * PI); q("ce_coracao", fx + 30 + Math.sin(i * 9 + C.t) * 30, CHAO - 120 - p * 90, 6); } ctx.globalAlpha = 1; }

    /* ícone de equipamento num canvas do painel */
    function iconeEm(cv, it) { const x = cv.getContext("2d"), n = it.familia + "_" + it.rar, f = A[n], im = f && img[f[0]]; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); if (!im) return; const s = cv.width, m = Math.max(f[3], f[4]), e = s * .9 / m; x.translate(s / 2, s / 2); if (it.slot === "arma") x.rotate(.6); x.imageSmoothingQuality = "high"; x.drawImage(im, f[1], f[2], f[3], f[4], -f[3] * e / 2, -f[4] * e / 2, f[3] * e, f[4] * e); }
    function quadroEm(cv, nome, folga) { const x = cv.getContext("2d"), f = A[nome], im = f && img[f[0]]; x.clearRect(0, 0, cv.width, cv.height); if (!im) return; const e = Math.min(cv.width / f[3], cv.height / f[4]) * (folga || .94); x.imageSmoothingQuality = "high"; x.drawImage(im, f[1], f[2], f[3], f[4], (cv.width - f[3] * e) / 2, (cv.height - f[4] * e) / 2, f[3] * e, f[4] * e); }
    return { C, medir, atualizar, desenhar, eventos, ocupada, iconeEm, quadroEm, img, pes: () => [0, 1].map((k) => { const p = pe2(C.celo, k); return [C.celo.sx + p[0], p[1]]; }), lento: () => C.lento, calma: (v) => { calmo = v; }, mundoX: (px) => px / K + C.cam, get W() { return W; } };
  }
  Object.assign(CA1, { criarCena, TEMAS, RCOR }); if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
