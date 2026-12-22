/* Cavaleiro A1: som. Tudo é calculado aqui, sem nenhum arquivo de áudio e sem trecho de música de ninguém.
   A mesma orquestra toca no navegador (AudioContext) e fora dele (mesa de gravação, usada nos testes e no vídeo).
   Quatro músicas originais, uma por região, em camadas que entram e saem sem parar: caminhada, luta, guardião e fúria. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, SR = 32000, TAU = Math.PI * 2;
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12), lim = (v, a, b) => v < a ? a : v > b ? b : v;
  let sem = 7; const acaso = () => { sem = Math.imul(sem ^ sem >>> 15, 2246822519) + 0x6D2B79F5 | 0; return ((sem ^ sem >>> 13) >>> 0) / 2147483648 - 1; };

  /* ---------- peças de síntese ---------- */
  const faz = (d, f) => { const n = Math.ceil(d * SR), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = f(i / SR, i, d); return b; };
  function dente(f) { let p = Math.abs(acaso()), h = 0; return (fr) => { h = (fr === undefined ? f : fr) / SR; p += h; if (p >= 1) p -= 1; let v = 2 * p - 1; if (p < h) { const t = p / h; v -= t + t - t * t - 1; } else if (p > 1 - h) { const t = (p - 1) / h; v -= t * t + t + t + 1; } return v; }; }
  /* filtro de estado: devolve grave, faixa ou agudo */
  function filtro(tipo, q) { let g = 0, b = 0; return (x, fc) => { const f = 2 * Math.sin(Math.PI * Math.min(fc, SR / 6.5) / SR); g += f * b; const a = x - g - b / q; b += f * a; return tipo === "g" ? g : tipo === "a" ? a : b; }; }
  const cai = (t, d) => Math.exp(-t / d), sobe = (t, a) => t < a ? t / a : 1, vai = (a, b, k) => a * Math.pow(b / a, lim(k, 0, 1));
  const chiado = (d, f0, f1, q, tipo, env) => { const F = filtro(tipo || "f", q || 1); return faz(d, (t) => F(acaso(), vai(f0, f1, t / d)) * (env ? env(t) : cai(t, d * .28)) * sobe(t, .003)); };
  const tomba = (d, f0, f1, env, forma) => { let p = 0; return faz(d, (t) => { p += vai(f0, f1, t / d) / SR; const s = Math.sin(TAU * p); return (forma ? forma(s, p) : s) * (env ? env(t) : cai(t, d * .3)) * sobe(t, .002); }); };
  const metal = (d, fs, dec) => faz(d, (t) => { let v = 0; for (let i = 0; i < fs.length; i++) v += Math.sin(TAU * fs[i] * t + i) * Math.exp(-t / (dec / (1 + i * .55))); return v / fs.length * sobe(t, .001); });
  function soma(L) { let n = 0; for (const [b, , a] of L) n = Math.max(n, b.length + Math.round((a || 0) * SR)); const s = new Float32Array(n); for (const [b, g, a] of L) { const o = Math.round((a || 0) * SR); for (let i = 0; i < b.length; i++) s[i + o] += b[i] * g; } return s; }
  function nivela(b, pico) { let m = 0; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); if (m) for (let i = 0; i < b.length; i++) b[i] *= pico / m; const f = Math.min(200, b.length); for (let i = 0; i < f; i++) b[b.length - 1 - i] *= i / f; return b; }
  /* sala de pedra: quatro ecos curtos, somados na própria amostra */
  function sala(b, mol, cauda) { const n = b.length + Math.round(cauda * SR), s = new Float32Array(n), w = new Float32Array(n); for (const [d, g] of [[.0297, .74], [.0371, .72], [.0411, .7], [.0437, .68]]) { const L = Math.round(d * SR), c = new Float32Array(L); let k = 0, lp = 0; for (let i = 0; i < n; i++) { const o = c[k]; lp = o * .72 + lp * .28; c[k] = (i < b.length ? b[i] : 0) + lp * g; w[i] += o * .25; if (++k === L) k = 0; } } for (let i = 0; i < n; i++) s[i] = (i < b.length ? b[i] : 0) + w[i] * mol; return s; }

  /* ---------- instrumentos ---------- */
  const corda = (m, d, brilho, ab) => { const f = hz(m), P = SR / f - .5, n = Math.ceil(P), fr = n - P, L = new Float32Array(n); let lp = 0; for (let i = 0; i < L.length; i++) { lp += (acaso() - lp) * brilho; L[i] = lp; } const e = Math.floor(L.length * .22), C = L.slice(); for (let i = 0; i < L.length; i++) L[i] = C[i] - C[(i + e) % L.length] * .8; let k = 0, u = 0; return faz(d, (t) => { const j = (k + 1) % L.length, v = L[k] * (1 - fr) + L[j] * fr, s = (v + u) * .5; u = v; L[k] = s * ab; k = j; return v; }); };
  const INST = {
    alaude: (m) => { const b = corda(m, 1.5, .55, .9965), F = filtro("f", 1.2); for (let i = 0; i < b.length; i++) b[i] = b[i] + F(b[i], 260) * .55; return nivela(sala(b, .22, .35), .8); },
    harpa: (m) => nivela(sala(corda(m, 1.7, .3, .998), .34, .5), .8),
    baixo: (m) => { const b = corda(m, .9, .35, .993), F = filtro("g", .9); for (let i = 0; i < b.length; i++) b[i] = F(b[i], 900) + Math.sin(TAU * hz(m) * i / SR) * .5 * cai(i / SR, .3); return nivela(b, .9); },
    flauta: (m) => { const f = hz(m), R = filtro("f", 3); let p = 0; return nivela(sala(faz(1.9, (t) => { const vib = 1 + .0055 * Math.sin(TAU * 5.1 * t) * lim((t - .22) * 4, 0, 1); p += f * vib * (1 - .02 * cai(t, .02)) / SR; const s = Math.sin(TAU * p) + .32 * Math.sin(TAU * 2 * p) + .16 * Math.sin(TAU * 3 * p) + .05 * Math.sin(TAU * 4 * p); return (s * .7 + R(acaso(), f * 2) * (.05 + .3 * cai(t, .03))) * sobe(t, .045); }), .3, .4), .75); },
    cordas: (m) => { const f = hz(m), O = [dente(f * .996), dente(f * 1.004), dente(f * 1.0005)], F = filtro("g", .8); return nivela(sala(faz(2.4, (t) => F((O[0]() + O[1]() + O[2]()) / 3, Math.min(f * 5, 2600)) * sobe(t, .12)), .4, .5), .7); },
    arco: (m) => { const f = hz(m), O = [dente(f * .997), dente(f * 1.003)], F = filtro("g", 1.1); return nivela(faz(.26, (t) => F(O[0]() + O[1](), 700 + 2600 * cai(t, .05)) * cai(t, .075) * sobe(t, .006)), .75); },
    metais: (m) => { const f = hz(m), O = [dente(f * .998), dente(f * 1.002)], F = filtro("g", 1.2); return nivela(sala(faz(1.5, (t) => F(O[0]() + O[1](), f * (1.4 + 4.2 * sobe(t, .07) * (.55 + .45 * cai(t, .5)))) * sobe(t, .03) * (.75 + .25 * cai(t, .25))), .3, .35), .75); },
    coro: (m) => { const f = hz(m), O = [dente(f * .994), dente(f * 1.006), dente(f)], A = filtro("f", 5), B = filtro("f", 6); return nivela(sala(faz(2.6, (t) => { const v = O[0]() + O[1]() + O[2](); return (A(v, 620) + B(v, 1080) * .6) * sobe(t, .2); }), .5, .5), .7); },
    sino: (m) => { const f = hz(m); return nivela(sala(faz(1.1, (t) => Math.sin(TAU * f * t) * cai(t, .34) + .42 * Math.sin(TAU * f * 2.76 * t) * cai(t, .13) + .2 * Math.sin(TAU * f * 5.4 * t) * cai(t, .05)), .25, .3), .7); },
    bumbo: () => nivela(soma([[tomba(.32, 128, 46), 1], [chiado(.05, 1800, 300, .8, "g"), .5]]), .95),
    surdo: () => nivela(sala(soma([[tomba(.6, 96, 38, (t) => cai(t, .2)), 1], [chiado(.1, 700, 160, .8, "g"), .7]]), .3, .3), .95),
    pele: () => nivela(soma([[tomba(.13, 330, 190), .8], [chiado(.1, 3200, 1500, .9), .6]]), .7),
    caixa: () => nivela(soma([[tomba(.12, 240, 170), .5], [chiado(.17, 4200, 2600, .6), 1]]), .7),
    guizo: () => nivela(chiado(.07, 8200, 9400, 1.4, "a", (t) => sobe(t, .012) * cai(t, .02)), .45),
    prato: () => nivela(sala(chiado(1.3, 7600, 4200, .7, "a", (t) => cai(t, .34)), .2, .2), .6)
  };
  const PERC = { bumbo: 1, surdo: 1, pele: 1, caixa: 1, guizo: 1, prato: 1 };

  /* ---------- efeitos sem altura definida ---------- */
  const FX = {
    zunido: () => chiado(.15, 700, 2700, 1.6, "f", (t) => Math.sin(Math.PI * t / .15)), zunido2: () => chiado(.26, 320, 1500, 1.4, "f", (t) => Math.sin(Math.PI * t / .26)),
    golpe: () => soma([[chiado(.07, 4200, 1300, .8), .8], [metal(.16, [1870, 2790, 4180, 5230], .06), .8], [tomba(.12, 210, 82), .95]]),
    critico: () => sala(soma([[chiado(.14, 5200, 900, .7), .9], [metal(.4, [1480, 2230, 3390, 5010], .16), .9], [tomba(.26, 240, 44), 1.3], [tomba(.1, 900, 2400), .16]]), .25, .3),
    martelo: () => soma([[tomba(.36, 150, 36, (t) => cai(t, .12)), 1.3], [chiado(.2, 1300, 180, .8, "g"), 1], [metal(.12, [430, 960, 1510], .05), .4]]),
    quebra: () => sala(soma([[chiado(.22, 7200, 3000, .8, "a", (t) => cai(t, .06)), .8], [metal(.5, [2310, 3170, 4290, 5630, 7010], .11), .9], [tomba(.12, 520, 160), .6]]), .28, .4),
    flecha: () => soma([[chiado(.05, 3600, 1400, 1), .6], [tomba(.1, 330, 150), 1], [metal(.07, [690, 1240], .03), .5]]), toquinho: () => soma([[tomba(.06, 900, 1500), .6], [chiado(.03, 6000, 4000, 1), .3]]),
    corda: () => { let g = 0; return faz(.2, (t, i) => { if (i % 190 === 0) g = acaso(); return g * Math.sin(TAU * (260 + 500 * t) * t) * Math.sin(Math.PI * t / .2) * .6; }); }, solta: () => soma([[corda(45, .22, .7, .97), 1], [chiado(.16, 1600, 4200, 1.6, "f", (t) => Math.sin(Math.PI * t / .16)), .5]]),
    escudo: () => sala(soma([[metal(.5, [540, 1130, 1760, 2650], .18), 1.1], [chiado(.05, 3000, 1500, 1), .7], [tomba(.1, 200, 120), .7]]), .25, .3),
    dor: () => { const O = dente(300), F = filtro("f", 3); return soma([[faz(.17, (t) => F(O(vai(330, 150, t / .17)), 900 - 2200 * t) * Math.sin(Math.PI * Math.sqrt(t / .17))), 1], [chiado(.08, 900, 300, .8, "g"), .6]]); },
    passo: () => soma([[chiado(.06, 900, 260, .9, "g"), 1], [tomba(.05, 130, 70), .6]]), vento: () => chiado(.36, 500, 2300, 2.6, "f", (t) => Math.sin(Math.PI * t / .36)), barril: () => soma([[tomba(.12, 250, 176), 1], [tomba(.07, 640, 520), .5], [chiado(.04, 2000, 700, 1), .5]]),
    divide: () => soma([[tomba(.13, 420, 780, (t) => cai(t, .06)), .8], [tomba(.13, 300, 560, (t) => cai(t, .06)), .8, .09]]), estoura: () => soma([[tomba(.09, 340, 900), 1], [chiado(.12, 2400, 600, .9), .7, .02]]),
    explode: () => sala(soma([[tomba(.9, 110, 26, (t) => cai(t, .3)), 1.4], [chiado(.7, 2200, 110, .7, "g", (t) => cai(t, .2)), 1.6], [chiado(.09, 5200, 1400, .8), .7]]), .3, .5),
    conserta: (k) => soma([[tomba(.08, 480, 960), .5], [metal(.5, [1047, 2094], .16), .45, .05], [metal(.6, [1568, 3136], .2), .5, .13]].concat(k ? [[metal(.9, [2093, 4186], .3), .5, .23]] : [])),
    morre_gosma: () => { let p = 0; return soma([[faz(.2, (t) => { p += (340 + 460 * t / .2 + 90 * Math.sin(TAU * 26 * t)) / SR; return Math.sin(TAU * p) * cai(t, .07) * sobe(t, .004); }), 1], [chiado(.12, 700, 1900, 1.8, "g"), .5]]); },
    morre_fantasma: () => { let p = 0; return sala(faz(.42, (t) => { p += (vai(980, 330, t / .42) * (1 + .05 * Math.sin(TAU * 9 * t))) / SR; return Math.sin(TAU * p) * Math.sin(Math.PI * Math.pow(t / .42, .5)) * .7; }), .5, .3); },
    morre_diabrete: () => soma([[tomba(.09, 420, 1300), .8], [tomba(.1, 900, 380), .6, .07], [chiado(.1, 3000, 900, .9), .5]]), morre_morcego: () => soma([[tomba(.07, 1500, 2900), .6], [tomba(.08, 2500, 1200), .5, .06], [chiado(.09, 1800, 700, 1), .5]]),
    morre_ogro: () => { const O = dente(120), F = filtro("g", 2); return soma([[faz(.34, (t) => F(O(vai(150, 74, t / .34)), 620) * Math.sin(Math.PI * Math.pow(t / .34, .6))), 1], [FX.barril(), .9, .1], [FX.barril(), .6, .17], [tomba(.2, 110, 45), 1, .16]]); },
    morre_bruxa: () => { const L = []; for (let i = 0; i < 4; i++) { const O = dente(500), F = filtro("f", 4), f0 = 620 - i * 95; L.push([faz(.085, (t) => F(O(f0 * (1 + .25 * Math.sin(Math.PI * t / .085))), 1500) * Math.sin(Math.PI * t / .085)), .9, i * .085]); } L.push([metal(.25, [2900, 4100, 5700], .07), .4, .05]); return soma(L); },
    morre_dragao: () => FX.explode(), treme: () => soma([0, .09, .17, .26, .33, .41, .47, .53].map((a, i) => [FX.barril(), .35 + i * .08, a])), bau: () => { const O = dente(90), F = filtro("f", 5); return soma([[faz(.24, (t) => F(O(70 + 210 * t / .24 + 20 * Math.sin(TAU * 14 * t)), 900 + 1500 * t) * Math.sin(Math.PI * t / .24)), .7], [FX.barril(), .8, .2]]); },
    puxa: () => { const F = filtro("f", 9); return faz(.62, (t) => F(acaso(), vai(1300, 5200, t / .62)) * (.3 + .7 * t / .62) * (.7 + .3 * Math.sin(TAU * 34 * t)) * sobe(t, .04)); }, espada: () => sala(soma([[metal(1.3, [2093, 3140, 4710, 6270, 7040], .6), 1], [chiado(.18, 3500, 8500, 1.2, "f", (t) => cai(t, .07)), .5]]), .35, .5),
    furia: () => sala(soma([[chiado(.7, 300, 4200, .8, "f", (t) => Math.sin(Math.PI * Math.pow(t / .7, .7))), .8], [tomba(.6, 130, 34, (t) => cai(t, .2)), 1.4, .08]]), .3, .4), forja: () => sala(soma([[metal(.6, [1180, 1790, 2960, 4310], .22), 1], [chiado(.04, 6000, 3000, .9), .8], [metal(.4, [1330, 2010, 3240], .14), .55, .13]]), .25, .35),
    equipa: () => soma([[chiado(.12, 900, 2600, 1.4, "f", (t) => Math.sin(Math.PI * t / .12)), .8], [metal(.12, [1500, 2600], .04), .6, .09]]), carrega: () => { const O = dente(60), F = filtro("g", 3); return soma([[faz(1.15, (t) => F(O(vai(62, 248, t / 1.15)), vai(200, 2600, t / 1.15)) * (t / 1.15) * lim((1.15 - t) * 40, 0, 1)), .8], [chiado(1.15, 300, 5200, 2, "f", (t) => Math.pow(t / 1.15, 2)), .5]]); },
    salto: () => soma([[tomba(.42, 190, 880, (t) => Math.sin(Math.PI * t / .42)), .5], [chiado(.5, 420, 3800, 1.6, "f", (t) => Math.sin(Math.PI * t / .5)), .8]]), rugido: () => { const O = dente(90), F = filtro("g", 1.6); return sala(faz(.75, (t) => F(O(vai(128, 58, t / .75)) * (.6 + .4 * Math.sin(TAU * 31 * t)) + acaso() * .5, 520 + 900 * Math.sin(Math.PI * t / .75)) * Math.sin(Math.PI * Math.pow(t / .75, .5))), .35, .4); },
    decisivo: () => sala(soma([[tomba(1.1, 170, 24, (t) => cai(t, .36)), 1.6], [chiado(.9, 7000, 90, .7, "g", (t) => cai(t, .22)), 1.4], [metal(1, [1570, 2350, 3530, 5280], .38), .8]]), .35, .6), raio: () => { let g = 0; return faz(.5, (t, i) => { if (i % (5 + (Math.abs(acaso()) * 38 | 0)) === 0) g = acaso(); return g * cai(t, .16); }); }, corrente: () => soma([0, .06, .11, .18].map((a, i) => [metal(.16, [980 + i * 90, 2240, 3510], .05), 1, a])),
    macro: () => chiado(.4, 500, 5200, 1.4, "f", (t) => Math.sin(Math.PI * t / .4)), errado: () => soma([[tomba(.16, 300, 210, (t) => cai(t, .08)), .9], [tomba(.24, 220, 150, (t) => cai(t, .1)), .9, .13]]), tique: () => soma([[tomba(.03, 1900, 1500), 1], [metal(.05, [2400], .015), .4]]), toque: () => tomba(.05, 560, 760)
  };
  /* corta o fim que ninguém ouve: menos memória e menos vozes ao mesmo tempo */
  const apara = (b) => { let i = b.length - 1; while (i > 800 && Math.abs(b[i]) < .004) i--; if (i > b.length - 400) return b; const c = b.slice(0, i + 1); for (let k = 0; k < 160; k++) c[c.length - 1 - k] *= k / 160; return c; };
  const cache = {}; const amostra = (inst, m) => { const k = inst + "_" + (PERC[inst] ? 0 : m); if (!cache[k]) { sem = 1 + m * 131 + inst.length * 977; cache[k] = apara(INST[inst](m)); } return k; }, efeito = (n) => { const k = "fx_" + n; if (!cache[k]) { sem = 31 + n.length * 577; cache[k] = apara(nivela(FX[n](), .9)); } return k; };

  /* ---------- as quatro músicas ---------- */
  const NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + NOTA[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  const acorde = (s) => { const m = /^([A-G])([#b]?)(m?)$/.exec(s), r = NOTA[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); return [r, r + (m[3] ? 3 : 4), r + 7]; };
  const TEMAS = [
    { nome: "Bosque", puls: 6, seg: .186, tom: 62, escala: [0, 2, 4, 5, 7, 9, 10], ac: "D D C G D D C A D D G D C G A D", mel: "A4:2 D5:1 F#5:2 E5:1|D5:2 A4:1 B4:2 A4:1|C5:2 E5:1 G5:2 E5:1|D5:3 B4:3|A4:2 D5:1 F#5:2 G5:1|A5:3 F#5:2 E5:1|G5:2 E5:1 C5:2 E5:1|E5:3 A4:3|A5:2 A5:1 B5:2 A5:1|F#5:3 D5:3|G5:2 F#5:1 E5:2 D5:1|F#5:3 A5:3|G5:2 E5:1 C5:2 E5:1|D5:2 B4:1 G4:2 B4:1|C#5:2 E5:1 A5:2 G5:1|F#5:1 E5:1 D5:4" },
    { nome: "Vila", puls: 8, seg: .25, tom: 67, escala: [0, 2, 4, 5, 7, 9, 11], ac: "G D Em C G D C D Em C G D C D G G", mel: "B4:1 D5:1 G5:2 F#5:1 E5:1 D5:2|A4:1 D5:1 F#5:2 E5:1 D5:1 A4:2|G4:1 B4:1 E5:2 D5:1 B4:1 G4:2|C5:2 E5:1 G5:1 E5:4|B4:1 D5:1 G5:2 A5:1 G5:1 D5:2|F#5:3 E5:1 D5:4|E5:1 E5:1 G5:2 E5:1 D5:1 C5:2|D5:6 -:2|E5:2 G5:1 B5:1 A5:2 G5:2|E5:2 C5:2 E5:1 G5:3|D5:2 G5:1 B5:1 A5:2 G5:2|F#5:4 A5:4|G5:2 E5:1 C5:1 E5:2 G5:2|F#5:2 D5:1 A4:1 D5:2 F#5:2|G5:3 D5:1 B4:2 D5:2|G5:6 -:2" },
    { nome: "Castelo", puls: 8, seg: .234, tom: 62, escala: [0, 2, 3, 5, 7, 8, 10], ac: "Dm Bb F C Dm Bb Gm A F C Dm Bb Gm A Dm Dm", mel: "D5:3 E5:1 F5:2 A5:2|F5:3 E5:1 D5:4|C5:3 D5:1 F5:2 A5:2|G5:6 E5:2|D5:3 E5:1 F5:2 A5:2|Bb5:3 A5:1 F5:4|G5:2 Bb5:2 A5:2 G5:2|E5:4 C#5:4|A5:3 G5:1 F5:2 C5:2|E5:3 F5:1 G5:4|F5:3 E5:1 D5:2 A4:2|Bb4:2 D5:2 F5:4|G5:3 F5:1 D5:2 Bb4:2|A4:2 C#5:2 E5:2 G5:2|F5:2 E5:1 C#5:1 D5:4|D5:6 -:2" },
    { nome: "Covil", puls: 8, seg: .208, tom: 60, escala: [0, 2, 3, 5, 7, 8, 10], ac: "Cm Cm Ab Bb Cm Cm Db G Fm Cm Ab G Fm Db G Cm", mel: "C5:1 -:1 C5:1 Eb5:1 D5:1 C5:1 G4:2|C5:1 -:1 Eb5:1 G5:1 F5:1 Eb5:1 D5:2|Eb5:3 C5:1 Ab4:2 C5:2|D5:3 Bb4:1 F5:4|Eb5:1 -:1 Eb5:1 G5:1 F5:1 Eb5:1 C5:2|G5:2 Ab5:1 G5:1 Eb5:4|Db5:2 F5:2 Ab5:2 F5:2|G5:4 B4:4|Ab5:3 G5:1 F5:2 C5:2|Eb5:3 D5:1 C5:4|C5:2 Eb5:2 Ab5:2 G5:2|B4:2 D5:2 G5:4|F5:2 Ab5:2 C6:2 Ab5:2|F5:2 Db5:2 F5:2 Ab5:2|G5:2 F5:1 D5:1 B4:2 D5:2|C5:6 -:2" }
  ];
  /* transforma cada tema em notas por pulso, separadas por camada. canal, instrumento, altura, força, duração em pulsos, lado, atraso em pulsos */
  const partituras = {}; function partitura(r) {
    if (partituras[r]) return partituras[r]; const T = TEMAS[r], P = T.puls, seis = P === 6, L = Array.from({ length: P * 16 }, () => []), acs = T.ac.split(" ").map(acorde), poe = (p, c, i, m, v, d, lado, at) => L[p % L.length].push([c, i, m, v, d, lado || 0, at || 0]);
    const perto = (n, alvo) => { while (n < alvo - 6) n += 12; while (n > alvo + 6) n -= 12; return n; };
    acs.forEach((A, c) => { const b = c * P, g = perto(A[0], 41), [x, y, z] = [perto(A[0], 58), perto(A[1], 62), perto(A[2], 66)].sort((p, q) => p - q), arp = seis ? [x, y, z, x + 12, z, y] : [x, z, y, z, x + 12, z, y, z];
      /* caminhada: alaúde, harpa nos tempos fortes, cordas ao fundo, guizo leve */
      arp.forEach((m, k) => poe(b + k, "base", r === 2 ? "harpa" : "alaude", m, k % (seis ? 3 : 4) ? .26 : .36, 4, -.35)); poe(b, "base", "baixo", g, .5, seis ? 3 : 4); poe(b + P / 2, "base", "baixo", g + 7 > 47 ? g - 5 : g + 7, .34, 2);
      [x, y, z].forEach((m, k) => poe(b, "base", r === 3 ? "coro" : "cordas", m, r === 3 ? .12 : .085, P, (k - 1) * .5)); for (let k = 0; k < P; k++) if (seis ? k % 3 !== 1 : k % 2) poe(b + k, "base", "guizo", 0, .16, 1, .3); poe(b, "base", "pele", 0, .16, 1, .2); poe(b + P / 2, "base", "pele", 0, .11, 1, .2);
      /* luta: tambores, baixo pulsando, cordas curtas em galope */
      const fortes = seis ? [0, 3] : [0, 3, 4, 6]; fortes.forEach((k) => poe(b + k, "luta", "bumbo", 0, k ? .5 : .62, 1)); (seis ? [2, 5] : [2, 6]).forEach((k) => poe(b + k, "luta", "caixa", 0, .3, 1, .12)); for (let k = 0; k < P; k++) { poe(b + k, "luta", "baixo", k % 2 && !seis ? g + 12 : g, .36, 1); poe(b + k, "luta", "arco", k % (seis ? 3 : 2) ? y : k % 4 ? z : x, .24, 1, -.4); if (!seis && k % 2 === 0) poe(b + k, "luta", "arco", x, .16, 1, .4, .5); poe(b + k, "luta", "guizo", 0, .2, 1, -.2, .5); }
      /* guardião: surdos, metais em quintas, coro */
      poe(b, "chefe", "surdo", 0, .75, 2); poe(b + (seis ? 4 : 3), "chefe", "surdo", 0, .45, 1); if (!seis) poe(b + 6, "chefe", "surdo", 0, .6, 1); (seis ? [0, 2, 3] : [0, 3, 6]).forEach((k, i) => { poe(b + k, "chefe", "metais", x - (x > 57 ? 12 : 0), .26, i === 2 ? 2 : 1.6, -.25); poe(b + k, "chefe", "metais", z > 66 ? z - 12 : z, .2, 1.6, .25); }); poe(b, "chefe", "coro", z, .16, P, .1); if (c % 8 === 0) poe(b, "chefe", "prato", 0, .3, 4, .3);
      /* fúria: sinos em dobro e palmas de caixa */
      for (let k = 0; k < P * 2; k++) poe(b + (k >> 1), "furia", "sino", [x, y, z, x + 12][k % 4] + 24, .15, 1, k % 2 ? .4 : -.4, k % 2 ? .5 : 0); for (let k = 0; k < P; k += seis ? 3 : 2) poe(b + k, "furia", "bumbo", 0, .5, 1); for (let k = 0; k < P; k++) poe(b + k, "furia", "caixa", 0, k % 2 ? .22 : .1, 1, .2, .5);
    });
    /* melodia: flauta canta, alaúde dobra na segunda metade; no guardião os metais respondem uma oitava abaixo */
    let p = 0; T.mel.split("|").forEach((comp, c) => { let s = 0; for (const n of comp.trim().split(" ")) { const [h, d] = n.split(":"); if (h !== "-") { const m = midi(h); poe(p, "base", "flauta", m, .3, +d, .15); if (c >= 8) poe(p, "base", r === 2 ? "harpa" : "alaude", m, .3, +d, -.1); poe(p, "chefe", "metais", m - 12, .24, +d, .05); poe(p, "furia", "flauta", m + 12, .1, +d, -.2); } p += +d; s += +d; } if (s !== P) throw Error("compasso torto em " + T.nome + " " + (c + 1)); });
    return partituras[r] = L;
  }

  /* ---------- o maestro: igual no navegador e na mesa de gravação ---------- */
  function maestro(B) {
    let reg = 0, pul = 0, prox = 0, tocando = false, efeitos = true, musica = true, alvo = {}, cadeia = 0, tMoeda = -9; const ult = {}, clima = { luta: 0, chefe: 0, furia: 0 };
    const T = () => TEMAS[reg], grau = (g) => { const e = T().escala; return T().tom + 12 * Math.floor(g / 7) + e[((g % 7) + 7) % 7]; };
    /* escada de cinco notas: sobe sempre, nunca desafina com a música */
    const PENTA = () => T().escala[2] === 4 ? [0, 1, 2, 4, 5] : [0, 2, 3, 4, 6], escada = (k) => { const p = PENTA(); return grau(p[k % 5] + 7 * Math.floor(k / 5)); };
    let colhe = null; const n = (inst, m, at, v, d, lado) => colhe ? colhe.add(inst + " " + m) : B.nota(amostra(inst, m), B.agora() + at, v, lado || 0, 1, d || 1, "fx"), x = (nome, v, at, taxa) => colhe ? 0 : B.nota(efeito(nome), B.agora() + (at || 0), v, 0, taxa || 1, 9, "fx");
    const abre = (g, p, inst, v, d, at) => g.forEach((q, i) => n(inst, grau(q), (at || 0) + i * p, v, d, (i % 2 ? .3 : -.3))), acordeT = (g, inst, v, d, at) => g.forEach((q, i) => n(inst, grau(q), at || 0, v, d, (i - 1) * .4));
    const canal = (c, v, tau) => { if (alvo[c] !== v) { alvo[c] = v; B.ganho(c, v, tau); } }, abaixa = (v, d) => { if (!colhe) B.mergulha(v, d); };
    /* golpes encadeados sobem um degrau por vez e recomeçam no topo da escada */
    const degrau = (c) => Math.min(14, Math.floor((c || 0) / 1.5));
    const T0 = {
      zunido: () => x("zunido", .16), zunido2: () => x("zunido2", .24), corda: () => x("corda", .12), solta: () => x("solta", .4),
      golpe: (c) => { x("golpe", .42, 0, .92 + Math.random() * .16); n("alaude", escada(degrau(c)) + 12, 0, .1, .2); }, critico: (c) => { x("critico", .6); n("sino", escada(degrau(c)) + 24, 0, .24, .5); n("sino", escada(degrau(c) + 2) + 24, .05, .2, .5); }, martelo: () => x("martelo", .7, 0, .95 + Math.random() * .1), flecha: () => x("flecha", .42, 0, .95 + Math.random() * .12), toquinho: () => x("toquinho", .22, 0, .9 + Math.random() * .4),
      quebra: () => x("quebra", .6), casa: (k) => { n("alaude", escada(Math.min(9, (k || 1) - 1)) + 12, 0, .34, .4); },
      escudo: () => x("escudo", .42), dor: () => x("dor", .4, 0, .94 + Math.random() * .12), passo: () => x("passo", .11, 0, .85 + Math.random() * .3), vento: () => x("vento", .22), barril: () => x("barril", .4, 0, .9 + Math.random() * .2), divide: () => x("divide", .4), estoura: () => x("estoura", .45),
      morre: (c, q) => { x(q, .42, 0, .94 + Math.random() * .12); const d = degrau(c); n("sino", escada(d) + 12, .03, .34, .6); n("sino", escada(d + 1) + 12, .09, .24, .6); },
      explode: () => { x("explode", .85); abaixa(.25, 2.1); abre([0, 2, 4, 7], .11, "metais", .34, .5, .42); acordeT([7, 9, 11], "metais", .3, 1.3, .9); acordeT([0, 4, 7], "cordas", .2, 1.6, .9); n("surdo", 0, .9, .8); n("prato", 0, .9, .4); abre([14, 16, 18, 21], .06, "sino", .22, .8, 1.0); },
      cura: () => abre([7, 9, 11, 14], .06, "sino", .22, .7), treme: () => x("treme", .4), bau: () => { x("bau", .5); abre([7, 9, 11, 14, 16, 18, 21], .055, "harpa", .3, 1, .14); acordeT([14, 18], "sino", .2, 1, .56); },
      puxa: () => x("puxa", .4), espada: () => { x("espada", .5); acordeT([0, 4, 7], "metais", .34, 1.2); abre([7, 11, 14], .09, "metais", .26, .9, .16); n("surdo", 0, 0, .8); abre([14, 16, 18, 21], .06, "sino", .2, 1, .4); },
      raro: (q) => { if (q <= 0) { abre([7, 11], .09, "alaude", .4, .8); return; } if (q === 1) { abre([7, 9, 11, 14], .075, "harpa", .42, 1); n("sino", grau(14) + 12, .3, .2); return; } abaixa(.3, q === 3 ? 2.2 : 1.3); abre(q === 2 ? [7, 9, 11, 14, 16, 18] : [7, 9, 11, 14, 16, 18, 21, 23, 25], .065, "harpa", .42, 1); acordeT([0, 4, 7], "coro", .24, 1.4, .1); acordeT([7, 9, 11], "metais", .24, q === 3 ? 1.5 : .9, .4); if (q === 3) { n("surdo", 0, .4, .9); n("prato", 0, .4, .4); abre([21, 23, 25, 28], .08, "sino", .24, 1, .62); } },
      combo: (q) => { const b = Math.min(8, q); abre([b, b + 2, b + 4], .06, "sino", .26, .7); }, meta: () => { abre([7, 11, 14], .08, "metais", .28, .3); acordeT([14, 16, 18], "sino", .22, 1, .24); },
      furia: () => { x("furia", .75); acordeT([0, 4, 7, 11], "metais", .34, 1.2, .08); n("prato", 0, .08, .5); }, pronta: () => abre([14, 18, 21], .07, "sino", .3, 1), nivel: () => { abre([0, 2, 4, 7, 9, 11], .06, "metais", .26, .35); acordeT([7, 11, 14], "metais", .24, .9, .38); acordeT([14, 18, 21], "sino", .2, 1, .38); },
      forja: (q) => { x("forja", .5); n("sino", escada(Math.min(12, q || 0)) + 12, .13, .3, .7); }, equipa: () => { x("equipa", .4); n("alaude", grau(7), .09, .34); }, chefe: () => { abaixa(.4, 1.6); [0, .3, .6].forEach((a, i) => { n("surdo", 0, a, .9); [0, 4].forEach((g) => n("metais", grau(g + [0, -1, 0][i]) - 12, a, .42, i === 2 ? 1.2 : .28)); }); n("coro", grau(0), .6, .3, 1.4); },
      carrega: () => { abaixa(.4, 1.6); x("carrega", .4); }, salto: () => x("salto", .5), rugido: () => x("rugido", .55), decisivo: (q) => { x("decisivo", .95); abaixa(.18, 1.7); if (q === "raio") x("raio", .5); if (q === "trava") x("corrente", .5, .05); if (q === "chuva") abre([21, 18, 23, 16, 25, 14], .045, "sino", .2, .5); acordeT([0, 4, 7, 11], "metais", .36, 1.5, .06); acordeT([7, 9, 11], "coro", .24, 1.5, .06); abre([14, 16, 18, 21, 23, 25], .05, "sino", .2, .9, .2); },
      macro: () => { x("macro", .4); abre([7, 11, 14, 18], .04, "sino", .22, .5); }, volta: () => abre([0, 2, 4, 7, 9, 11, 14], .055, "harpa", .4, 1), queda: () => { abaixa(.3, 1.8); abre([7, 5, 3, 0], .17, "flauta", .34, .22); n("surdo", 0, .7, .6); },
      vitoria: () => { abaixa(.12, 5); const a = [[0, .16], [0, .16], [0, .16], [4, .5], [3, .32], [5, .32], [4, .9], [7, 1.9]]; let t = .1; for (const [g, d] of a) { n("metais", grau(g + 7), t, .32, d * .95); n("metais", grau(g + 4), t, .22, d * .95, .3); n("metais", grau(g) - 12, t, .24, d * .95, -.3); n(d > .3 ? "surdo" : "caixa", 0, t, .5); t += d; } n("prato", 0, t - 1.9, .5); acordeT([7, 9, 11], "coro", .3, 1.9, t - 1.9); abre([14, 16, 18, 21, 23, 25, 28], .09, "sino", .22, 1, t - 1.7); },
      moeda: () => { const t = B.agora(); cadeia = t - tMoeda < .4 ? Math.min(14, cadeia + 1) : 0; tMoeda = t; n("sino", escada(cadeia) + 24, 0, .13, .25); }, certo: () => { abre([7, 11, 14], .07, "sino", .34, 1); acordeT([0, 4, 7], "metais", .2, .4, .14); }, errado: () => x("errado", .4), tique: () => x("tique", .22), toque: () => x("toque", .3)
    };
    const PAUSA = { moeda: .05, passo: .16, golpe: .05, toquinho: .06, dor: .1, barril: .06 };
    function tocar(nome, k) { if (!efeitos) return; const t = B.agora(); if (t - (ult[nome] === undefined ? -9 : ult[nome]) < (PAUSA[nome] || .045)) return; ult[nome] = t; if (nome.startsWith("morre_")) T0.morre(k, nome); else if (/^raro\d/.test(nome)) T0.raro(+nome[4]); else if (T0[nome]) T0[nome](k); }
    /* escreve as próximas notas na pauta. chamar muitas vezes por segundo */
    function agenda(folga) {
      if (!tocando || !musica) return; const t = B.agora(), S = T(), L = partitura(reg); if (prox < t - .2) prox = t + .06;
      while (prox < t + folga) { for (const [c, i, m, v, d, lado, at] of L[pul % L.length]) if (c === "base" || alvo[c] > 0 || clima[c]) B.nota(amostra(i, m), prox + at * S.seg, v, lado, 1, d * S.seg, c); prox += S.seg; pul++; }
    }
    return {
      tocar, agenda, ligar() { tocando = true; prox = B.agora() + .12; canal("base", 1, .3); }, efeitos(v) { efeitos = v; }, musica(v) { musica = v; B.ganho("mus", v ? 1 : 0, .1); prox = 0; }, regiao(r) { if (r === reg && pul) return; reg = r; pul = 0; prox = B.agora() + .35; },
      clima(c) { clima.luta = c.luta; clima.chefe = c.chefe; clima.furia = c.furia; canal("luta", c.luta ? .8 : 0, c.luta ? .12 : .7); canal("chefe", c.chefe ? .75 : 0, c.chefe ? .3 : .8); canal("furia", c.furia ? .8 : 0, c.furia ? .06 : .5); canal("base", c.chefe ? .62 : c.luta ? .85 : 1, .4); },
      /* lista do que cada região usa, para calcular aos poucos na tela de abertura */
      precisa(r) { const s = new Map(); for (const p of partitura(r)) for (const [, i, m] of p) s.set(i + m, () => amostra(i, m)); return [...s.values()]; }, precisaFx() { colhe = new Set(); const a = [cadeia, tMoeda]; tMoeda = B.agora(); for (const k in T0) for (let i = 0; i < (k === "raro" ? 4 : k === "combo" ? 9 : /golpe|critico|morre|moeda|forja/.test(k) ? 21 : 1); i++) T0[k](k === "decisivo" ? "chuva" : i, "morre_gosma"); [cadeia, tMoeda] = a; const L = [...colhe]; colhe = null; return Object.keys(FX).map((k) => () => efeito(k)).concat(L.map((q) => { const [i, m] = q.split(" "); return () => amostra(i, +m); })); }
    };
  }
  const CANAIS = ["base", "luta", "chefe", "furia"], VOL = { mus: .5, fx: .8 };

  /* ---------- no navegador ---------- */
  CA1.criarSom = function () {
    let ac = null, fx, mus, duck, ef = true, mu = true, fila = [], vozes = 0; const nos = {}, bufs = {}, AC = raiz.AudioContext || raiz.webkitAudioContext;
    const B = {
      agora: () => ac ? ac.currentTime : 0,
      nota(k, t, v, lado, taxa, d, c) { if (!ac || (c !== "fx" && v < .2 && vozes > 70)) return; let b = bufs[k]; if (!b) { const s = cache[k]; b = bufs[k] = ac.createBuffer(1, s.length, SR); b.getChannelData(0).set(s); cache[k] = 1; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (taxa !== 1) s.playbackRate.value = taxa; t = Math.max(t, ac.currentTime); g.gain.setValueAtTime(v, t); const fim = Math.min(b.duration / taxa, d + .5); if (d + .5 < b.duration / taxa) g.gain.setTargetAtTime(0, t + d, .09); s.connect(g); if (lado && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = lado; g.connect(p); p.connect(c === "fx" ? fx : nos[c]); } else g.connect(c === "fx" ? fx : nos[c]); s.start(t); s.stop(t + fim); vozes++; s.onended = () => { vozes--; }; },
      ganho(c, v, tau) { if (!ac) return; const g = c === "mus" ? mus : nos[c]; g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(c === "mus" ? v * VOL.mus : v, ac.currentTime, tau); },
      mergulha(v, d) { if (!ac) return; const t = ac.currentTime, g = duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .04); g.setTargetAtTime(1, t + d, .5); }
    };
    const M = maestro(B); let clima0 = {}, reg0 = 0;
    /* calcula as amostras em pedacinhos, sem travar a tela */
    const passo = () => { const t = performance.now(); while (fila.length && performance.now() - t < 7) fila.shift()(); if (fila.length) setTimeout(passo, 12); }, prepara = (L) => { const vazia = !fila.length; fila = fila.concat(L); if (vazia) setTimeout(passo, 30); };
    function ligar() {
      if (ac) { if (ac.state === "suspended") ac.resume().catch(() => {}); return; } if (!AC) return; try { ac = new AC({ latencyHint: "interactive" }); } catch (e) { ac = null; return; }
      const sai = ac.createDynamicsCompressor(); sai.threshold.value = -9; sai.knee.value = 8; sai.ratio.value = 8; sai.attack.value = .004; sai.release.value = .16; sai.connect(ac.destination); fx = ac.createGain(); fx.gain.value = VOL.fx; fx.connect(sai); duck = ac.createGain(); duck.connect(sai); mus = ac.createGain(); mus.gain.value = mu ? VOL.mus : 0; mus.connect(duck); for (const c of CANAIS) { nos[c] = ac.createGain(); nos[c].gain.value = 0; nos[c].connect(mus); }
      if (ac.state === "suspended") ac.resume().catch(() => {}); M.regiao(reg0); M.ligar(); setInterval(() => { if (ac.state === "running") M.agenda(.45); }, 110);
    }
    return { ligar, prepara: (r) => prepara(M.precisa(r).concat(M.precisaFx())), tocar(n, k) { if (ac && ac.state === "running") M.tocar(n, k); }, efeitos(v) { ef = v; M.efeitos(v); }, musica(v) { mu = v; M.musica(v); },
      regiao(r) { if (r !== reg0) { prepara(M.precisa(r).concat(M.precisaFx())); const velhas = Object.keys(bufs).filter((k) => !k.startsWith("fx_")); setTimeout(() => { for (const k of velhas) { delete bufs[k]; delete cache[k]; } prepara(M.precisa(r).concat(M.precisaFx())); }, 9000); } reg0 = r; if (ac) M.regiao(r); }, clima(c) { if (!ac || (c.luta === clima0.luta && c.chefe === clima0.chefe && c.furia === clima0.furia)) return; clima0 = c; M.clima(c); }, pausar() { if (ac && ac.state === "running") ac.suspend().catch(() => {}); }, voltar() { if (ac && ac.state === "suspended") ac.resume().catch(() => {}); } };
  };

  /* ---------- mesa de gravação: mesma música, em arquivo ---------- */
  CA1.gravarSom = function () {
    let t = 0; const N = [], G = [], D = [], B = { agora: () => t, nota: (...a) => N.push(a), ganho: (c, v, tau) => G.push([t, c, v, tau]), mergulha: (v, d) => D.push([t, v, d]) }, M = maestro(B);
    return Object.assign(M, { tempo(v) { t = v; }, mistura(dur) {
      const n = Math.ceil(dur * SR), pistas = {}, E = new Float32Array(n), Di = new Float32Array(n); for (const c of CANAIS.concat("fx")) pistas[c] = [new Float32Array(n), new Float32Array(n)];
      for (const [k, t0, v, lado, taxa, d, c] of N) { const s = cache[k], i0 = Math.round(t0 * SR), P = pistas[c], gl = v * Math.min(1, 1 - lado), gr = v * Math.min(1, 1 + lado), m = Math.min(s.length / taxa, (d + .5) * SR), sol = d * SR; for (let i = 0; i < m && i0 + i < n; i++) { if (i0 + i < 0) continue; const p = i * taxa, j = p | 0, a = s[j] + ((s[j + 1] || 0) - s[j]) * (p - j), e = i > sol && d + .5 < s.length / SR / taxa ? Math.exp(-(i - sol) / (.09 * SR)) : 1; P[0][i0 + i] += a * gl * e; P[1][i0 + i] += a * gr * e; } }
      const gan = {}, eventos = (L, ini) => { let v = ini, al = ini, tau = .1, j = 0; return (i) => { while (j < L.length && L[j][0] * SR <= i) { al = L[j][1]; tau = L[j][2]; j++; } v += (al - v) / (tau * SR); return v; }; }; for (const c of CANAIS) gan[c] = eventos(G.filter((g) => g[1] === c).map((g) => [g[0], g[2], g[3]]), 0); const dk = eventos(D.flatMap(([a, v, d]) => [[a, v, .04], [a + d, 1, .5]]).sort((a, b) => a[0] - b[0]), 1);
      let pico = 0, env = 1; for (let i = 0; i < n; i++) { const m = VOL.mus * dk(i); let a = pistas.fx[0][i] * VOL.fx, b = pistas.fx[1][i] * VOL.fx; for (const c of CANAIS) { const g = gan[c](i) * m; a += pistas[c][0][i] * g; b += pistas[c][1][i] * g; } const p = Math.max(Math.abs(a), Math.abs(b)); pico = Math.max(pico, p); const q = p > .85 ? .85 / p : 1; env = q < env ? q : env + (q - env) * .0002; E[i] = Math.tanh(a * env * 1.05); Di[i] = Math.tanh(b * env * 1.05); }
      return { sr: SR, esq: E, dir: Di, pico }; } });
  };
  CA1.somTeste = { TEMAS, partitura, INST, FX, cache, amostra, efeito };
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
