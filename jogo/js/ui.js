/* Cavaleiro A1: tela. Liga a lógica, a cena, o som, os painéis e o toque. */
(function () {
  "use strict";
  const CA1 = window.CA1, $ = (id) => document.getElementById(id), CHAVE = "palco-cavaleiro-a1", AJ = CHAVE + "-ajustes";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const guarda = { ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, por(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem espaço ou sem permissão: o jogo segue */ } } };
  const aj = Object.assign({ som: true, musica: true, calmo: false, movimento: !matchMedia("(prefers-reduced-motion: reduce)").matches, vel: 1 }, guarda.ler(AJ) || {});
  const som = CA1.criarSom(); som.efeitos(aj.som); som.musica(aj.musica);
  const J = $("jogo"), palco = $("palco"), folha = $("folha"), miolo = $("miolo"), pagina = $("pagina"); let S, cena, telas, rodando = false, aba = "jogar", ouroV = 0, duelo = null; const sub = { equipar: "armas", progresso: "comandos" }; let dprMax = Math.min(window.devicePixelRatio || 1, 2.5);

  /* ---------- carregar ---------- */
  const imagens = {};
  function carregar() {
    const sv0 = guarda.ler(CHAVE), todas = [...new Set(Object.values(CA1.ARTE).map((f) => f[0]))].filter((k) => !(CA1.RIG || {})[k]).concat(Object.keys(CA1.RIG || {}).map((k) => "v_" + k)), bl = !sv0 || sv0.modo !== "jornada", B0 = CA1.BLOCOS.find((b) => sv0 && sv0.bloco && b.id === sv0.bloco.id) || CA1.BLOCOS[0], fB = bl ? B0.fases[Math.min(B0.fases.length - 1, (sv0 && sv0.bloco && sv0.bloco.fase) || 0)] : null, usa = fB && new Set(fB.bichos.concat(fB.chefe.bicho, ...fB.lutas.map((q) => { const c = CA1.tudo().comandos[q[0]]; return [c.bicho].concat((c.outros || []).map((o) => o[0])); }))), depois = todas.filter((k) => { const m = k.replace(/^(seq|v)_/, ""); return CA1.MONSTROS[m] && (usa ? !usa.has(m) : /dragao/.test(m) && !(sv0 && sv0.fase >= CA1.TOTAL - 2)); }), L = todas.filter((k) => !depois.includes(k)), c = document.createElement("div"); c.className = "carregando"; c.innerHTML = "Afiando a espada<i></i>"; J.append(c); let n = 0;
    return Promise.all(L.map((k) => new Promise((ok, ruim) => { const i = new Image(); i.decoding = "async"; i.onload = () => { imagens[k] = i; c.lastElementChild.style.setProperty("--p", Math.round(++n / L.length * 100) + "%"); ok(); }; i.onerror = () => ruim(k); i.src = "arte/" + k + ".webp"; })))
      .then(() => document.fonts && document.fonts.load ? Promise.race([Promise.all(["700 30px 'Celo Gotica'", "800 20px 'Celo Sans'"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]) : 0).catch((e) => { if (typeof e === "string") throw e; }).then(() => { c.remove(); /* o dragão só aparece na fase 12: chega enquanto a pessoa já joga */ const busca = (k, n) => { const i = new Image(); i.decoding = "async"; i.onload = () => { imagens[k] = i; }; i.onerror = () => { if (n < 6) setTimeout(() => busca(k, n + 1), 4000 * n); }; i.src = "arte/" + k + ".webp"; }; setTimeout(() => depois.forEach((k) => busca(k, 1)), 2500); })
      .catch(() => { c.innerHTML = "Não consegui carregar as imagens.<button class='bt ouro'>Tentar de novo</button>"; c.querySelector("button").onclick = () => location.reload(); throw Error("imagens"); });
  }

  /* ---------- começo ---------- */
  function comecar(quente) {
    const sv = (quente && quente.sv) || guarda.ler(CHAVE); S = CA1.novoJogo(undefined, sv); ouroV = S.sv.moedas; window.CA1jogo = S;
    cena = CA1.criarCena($("cena"), { imagens, calmo: !aj.movimento, convida: () => rodando && !aj.tocou, som: (n, k) => { if (rodando) som.tocar(n, k); }, bolso: () => { const a = $("bolsa").getBoundingClientRect(), b = palco.getBoundingClientRect(); return [a.left - b.left + 17, a.top - b.top + 17]; }, moedaChegou: (v) => { ouroV = Math.min(S.sv.moedas, ouroV + v); ouroSujo = true; const b = $("bolsa"); b.classList.remove("pulo"); void b.offsetWidth; b.classList.add("pulo"); } });
    new ResizeObserver(medir).observe(palco); medir(); cena.corDoJogador(S.sv.visual.cor); telas = CA1.criarTelas({ S: () => S, cena: () => cena, som: (n, k) => som.tocar(n, k), pinta: painel, agiu: () => { cena.corDoJogador(S.sv.visual.cor); cena.quadroEm($("rosto"), "corpo_determinado"); cenaJa(); }, irAba, duela }); cena.quadroEm($("moeda"), "ce_moeda"); cena.quadroEm($("meta").firstElementChild, "ce_moeda"); J.classList.toggle("parado", !aj.movimento); { const R0 = CA1.faseDe(S).reg; som.prepara(R0); som.regiao(R0); } cena.quadroEm($("rosto"), "corpo_determinado");
    if (sv && (sv.maiorFase || (sv.bloco && Object.keys(sv.bloco.dom || {}).length))) { const F = CA1.faseDe(S); $("btComecar").textContent = "Continuar"; $("inicioInfo").textContent = (F.bloco ? "Bloco " + CA1.nBloco(F.bloco.id) + ", fase " : "Revisão, fase ") + (F.n + 1) + ": " + F.nome; }
    $("btComecar").onclick = iniciar; $("btConfig").onclick = ajustes; $("btFuria").onclick = furia; $("cena").addEventListener("pointerdown", toque); $("btMapa").onclick = () => { som.tocar("toque"); irAba("mapa"); }; $("pgX").onclick = () => { som.tocar("toque"); irAba("jogar"); }; $("chips").onclick = (e) => { const b = e.target.closest("[data-lic]"); if (b) { som.tocar("toque"); treinar(b.dataset.lic); } }; abas(); painel(); requestAnimationFrame(quadro);
  }
  function iniciar() {
    som.ligar(); som.tocar("nivel"); semToque = 0; J.classList.remove("abertura"); $("inicio").hidden = true; $("rodape").hidden = false; rodando = true; vista = null; topo(true); trilha();
    const t = CA1.tesouroParado(S); S.sv.visto = Date.now(); setTimeout(() => { if (!rodando || !folha.hidden) return; if (novidade()) return; if (t) tesouro(t); else presente(); }, 900);
  }
  /* o dedo ajuda o Celo: faísca no monstro tocado, e a fúria no botão */
  let semToque = 0; function toque(e) { if (!rodando || pausa || !folha.hidden || cena.ocupada()) return; semToque = 0; const b = palco.getBoundingClientRect(); if (CA1.tocar(S, cena.mundoX(e.clientX - b.left))) { if (!aj.tocou) { aj.tocou = true; salvaAj(); } cenaEv(); } }
  function furia() { semToque = 0; if (pausa || cena.ocupada()) return; if (CA1.usarFuria(S)) cenaEv(); else som.tocar("toque"); }
  function cenaEv() { const L = S.ev; S.ev = []; ouvir(L); cena.eventos(L, S); }
  addEventListener("pointerdown", () => { semToque = 0; }, { capture: true, passive: true });
  function medir() { const r = palco.getBoundingClientRect(); if (r.width && r.height) { cena.medir(r.width, r.height, dprMax); } }
  const salvaAj = () => guarda.por(AJ, aj);
  function salvar() { if (!rodando) return; S.sv.visto = Date.now(); guarda.por(CHAVE, S.sv); }

  /* ---------- laço ---------- */
  let ant = 0, soma = 0, lentos = 0, amostra = 0, tSalva = 0, tPainel = 0, ouroSujo = true, pausa = false;
  function quadro(t) {
    requestAnimationFrame(quadro); if (document.hidden) { ant = t; return; } const real = Math.min(.05, Math.max(.001, (t - ant) / 1000)); const bruto = t - ant; ant = t;
    /* aparelho lento: menos pixels, mesma cena */
    if (bruto < 200) { amostra++; if (bruto > 25) lentos++; if (amostra >= 90) { if (lentos > 40 && dprMax > 1) { dprMax = Math.max(1, dprMax - .5); medir(); } amostra = lentos = 0; } }
    const v = rodando ? aj.vel : 1; let L = [];
    if (duelo) { cena.passoArena(real); cena.desenhar(S); duelo.passo(real); return; } if (aba !== "jogar" && rodando) { if (folha.hidden) telas.quadro(real); ouroSujo = true; return; }
    if (!pausa) for (let k = 0; k < v; k++) { if (!cena.ocupada() && !(S.espera && rodando)) { if (!rodando && S.espera) { S = CA1.novoJogo(undefined, S.sv); } const e = CA1.passo(S, real * cena.lento()); if (rodando) ouvir(e); cena.eventos(e, S); L = L.concat(e); if (!rodando && S.x > 640) CA1.iniciarFase(S); } cena.atualizar(S, real); }
    cena.desenhar(S);
    if (rodando) { som.clima({ luta: S.briga && !S.espera ? 1 : 0, chefe: S.guardiao ? 1 : 0, furia: S.furiaT > 0 && !S.espera ? 1 : 0 }); if (S.espera && S.espera !== vista && !cena.ocupada()) abrirEspera(); topo(); tSalva += real; if (tSalva > 4) { tSalva = 0; salvar(); } tPainel += real; if (tPainel > .7) { tPainel = 0; avisos(); } relogio(real); }
  }
  let vista = null;
  function ouvir(L) {
    for (const e of L) {
      if (e.e === "fase") { trilha(); vista = null; som.regiao(e.reg); cena.quadroEm($("rosto"), "corpo_determinado"); }
      else if (e.e === "novoMonstro") { if (!CA1.noBloco(S)) novoMonstro(e.tipo); } else if (e.e === "meta") { const m = $("meta"); m.classList.remove("feita"); void m.offsetWidth; m.classList.add("feita"); }
      
    }
  }

  /* ---------- topo ---------- */
  const cacheT = {}; const poe = (id, v, f) => { if (cacheT[id] !== v) { cacheT[id] = v; f(v); } };
  function topo(tudo) {
    const sv = S.sv, F = CA1.faseDe(S); if (tudo) for (const k in cacheT) delete cacheT[k];
    poe("fase", (F.bloco ? "" : sv.jornada > 1 ? "Revisão, " + sv.jornada + "ª volta · " : "Revisão · ") + (F.n + 1) + ". " + F.nome, () => { $("casaP").textContent = (F.bloco ? "Bloco " + CA1.nBloco(F.bloco.id) + " · fase " : sv.jornada > 1 ? "Revisão, " + sv.jornada + "ª volta · fase " : "Revisão · fase ") + (F.n + 1) + " de " + F.total; $("casaN").textContent = F.nome; chips(); }); poe("nv", sv.nv, (v) => $("nivel").textContent = v);
    const p = Math.max(0, S.vida / S.vidaMax); poe("vida", Math.round(p * 200), () => { const b = $("barraVida"); b.firstElementChild.style.transform = "scaleX(" + p + ")"; b.classList.toggle("baixa", p < .3); }); poe("vtxt", CA1.curto(Math.ceil(Math.max(0, S.vida))) + " / " + CA1.curto(S.vidaMax), (v) => $("barraVida").lastElementChild.textContent = v);
    poe("xp", Math.round(sv.xp / CA1.xpPara(sv.nv) * 100), (v) => $("barraXp").firstElementChild.style.transform = "scaleX(" + v / 100 + ")");
    if (!cena.C.moeda.length) ouroV = sv.moedas; poe("ouro", CA1.curto(Math.min(ouroV, sv.moedas)), (v) => $("ouro").textContent = v);
    const mt = CA1.metaAtual(S); poe("mt", mt.nome + (mt.meta > 1 ? ": " + mt.v + " de " + mt.meta : ""), (v) => $("metaTxt").textContent = v); poe("mv", mt.v / mt.meta, (v) => $("meta").querySelector("i").style.transform = "scaleX(" + v + ")");
    const fu = S.furiaT > 0; poe("fu", fu ? Math.round(S.furiaT / 7 * 50) * 2 : Math.round(sv.furia * 100), (v) => $("arcoF").style.strokeDasharray = v + " 100"); poe("fe", fu ? 2 : sv.furia >= 1 ? 1 : 0, (v) => { const b = $("btFuria"); b.classList.toggle("pronta", v === 1); b.classList.toggle("ligada", v === 2); b.setAttribute("aria-label", v === 1 ? "Usar a fúria" : v === 2 ? "Fúria ligada" : "Fúria enchendo"); });
    poe("rd", !!(cena.C.cine || cena.C.num.some((n) => n.baixo)), (v) => { $("rodape").classList.toggle("sai", v); $("combo").classList.toggle("sai", v); $("chefe").classList.toggle("sai", v); });
    poe("co", S.combo >= 5 ? S.combo : 0, (v) => { const b = $("combo"); b.hidden = !v; b.textContent = v + " seguidos"; });
    const g = S.guardiao, vg = g && [...cena.C.vis.values()].find((x) => x.id === g.id); poe("chefe", g ? g.id : 0, (v) => { $("chefe").hidden = !v; if (v) { $("chefeNome").textContent = g.nome; } });
    if (g) { const q = Math.max(0, (vg && vg.preso ? vg.vida : g.vida / g.vidaMax)); poe("cv", Math.round(q * 300), () => $("chefe").querySelector("i").style.transform = "scaleX(" + q + ")"); const l = g.escudo ? 1 - (g.feitas + 1) / g.rodadas : g.rodadas === 3 ? [.7, .42, .16][g.feitas] : .42; poe("cl", l, () => $("chefe").querySelector("s").style.left = l * 100 + "%"); }
    poe("tr", Math.round(Math.min(1, S.x / S.total) * 200), (v) => { const u = $("trilha").firstElementChild; if (u) u.style.transform = "scaleX(" + v / 200 + ")"; [...$("trilha").children].forEach((c) => { if (c.dataset.x) c.classList.toggle("ok", S.x > +c.dataset.x); }); });
  }
  function trilha() { $("trilha").innerHTML = "<u></u>" + S.roteiro.map((r) => '<i data-x="' + r.x + '" class="' + (r.tipo === "bau" ? "bau" : r.tipo === "guardiao" ? "fim" : r.tipo === "escudo" ? "esc" : r.tipo === "grupo" && CA1.noBloco(S) ? "peq" : "") + '" style="left:' + Math.min(100, r.x / S.total * 100) + '%"></i>').join(""); delete cacheT.tr; }
  let tNovo = 0; function novoMonstro(t) { const m = CA1.MONSTROS[t], n = $("novo"); if (t === "dragao") return; n.innerHTML = '<canvas width="150" height="150"></canvas><div><b>' + m.nome + "</b> <code>" + m.erro + "</code><p>" + m.licao + "</p></div>"; n.hidden = false; cena.quadroEm(n.firstElementChild, t + "_idle_00"); clearTimeout(tNovo); tNovo = setTimeout(() => n.hidden = true, 6500); n.onclick = () => n.hidden = true; }

  /* ---------- abas ---------- */
  const IC = { equipar: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>', forja: '<path d="M4 8h9a4 4 0 004 4h3v2h-7l-1 4h2v2H7v-2h2l-1-4C5 14 4 11 4 8z"/>', bonus: '<rect x="4" y="6" width="10" height="14" rx="2"/><path d="M9 3l9 2a2 2 0 012 2l-2 10"/>', grimorio: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>', missoes: '<path d="M6 21V4h12l-3 4 3 4H6"/>' };
  IC.mapa = '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>'; IC.treino = '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M3.500 10h17M9.500 5v14"/>';
  IC.jogar = '<path d="M14 4l6 0 0 6-9 9-3-3zM5 14l5 5M4 20l3-3"/>'; IC.arena = '<path d="M5 4l9 9M19 4l-9 9M4 15l5 5M20 15l-5 5M5 4h3M5 4v3M19 4h-3M19 4v3M7 17l-3 3M17 17l3 3"/>'; IC.progresso = '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>';
  const ABAS = [["jogar", "Jogar"], ["treino", "Treino"], ["arena", "Arena"], ["equipar", "Cavaleiro"], ["progresso", "Progresso"]], TIT = { mapa: "Mapa", treino: "Campo de Treino", arena: "Arena", equipar: "Cavaleiro", progresso: "Progresso" };
  const segB = () => CA1.BLOCOS.map((b, i) => [b.id, "Bloco " + (i + 1)]), segsDe = (a) => { if (a === "mapa" || a === "treino") return segB(); const L = telas.SEGS[a]; return !L ? null : CA1.noBloco(S) ? L : a === "equipar" ? L.concat([["bonus", "Bônus"]]) : L.concat([["grimorio", "Grimório"]]); };
  function abas() { const n = $("abas"); n.setAttribute("role", "tablist"); n.innerHTML = ABAS.map(([k, t]) => '<button role="tab" data-a="' + k + '" aria-selected="' + (k === aba) + '"><svg viewBox="0 0 24 24">' + IC[k] + "</svg>" + t + "</button>").join(""); n.onclick = (e) => { const b = e.target.closest("button"); if (b) { som.tocar("toque"); irAba(b.dataset.a); } }; $("segs").onclick = (e) => { const b = e.target.closest("button"); if (b) { som.tocar("toque"); sub[aba === "mapa" ? "treino" : aba] = b.dataset.g; sub[aba] = b.dataset.g; telas.limpa(); miolo.scrollTop = 0; painel(); } }; }
  /* a página cobre a cena e o jogo espera: ninguém perde vida enquanto escolhe uma arma */
  function irAba(a) { aba = a; if ((a === "mapa" || a === "treino") && S) sub[a] = S.sv.bloco.id; telas.limpa(); [...$("abas").children].forEach((b) => b.setAttribute("aria-selected", b.dataset.a === (a === "mapa" ? "jogar" : a))); pagina.hidden = a === "jogar"; J.classList.toggle("com-pagina", a !== "jogar"); miolo.scrollTop = 0; painel(); if (a === "jogar") { topo(true); trilha(); } }
  function avisos() { const sv = S.sv, barato = CA1.SLOTS.some((s) => sv.equip[s] && CA1.custoForja(S, s) <= sv.moedas), nov = telas.novidades(), tem = (a, v) => { const b = $("abas").querySelector("[data-a=" + a + "]"); if (b) b.classList.toggle("tem", !!v && aba !== a); }; if (aba === "equipar" && sub.equipar === "visual") aj.vistoV = nov; tem("equipar", (barato && sv.cont.forjas < 3) || (nov !== "0,0,0" && aj.vistoV !== nov)); tem("progresso", CA1.missoesProntas(S).length > 0); tem("treino", CA1.noBloco(S) && sv.bloco.voltar.length > 0); }
  /* os comandos da fase, sempre à vista: um toque abre a lição */
  function chips() { const c = $("chips"), F = CA1.faseDe(S); if (!F.bloco) { c.innerHTML = '<p>Perguntas rápidas de todos os encontros.</p>'; return; } const B = F.bloco, L = (F.F.novos.length ? F.F.novos : S.sv.bloco.voltar.map((v) => v.cmd)).slice(0, 3); c.innerHTML = L.length ? L.map((k) => '<button data-lic="' + B.comandos[k].licao + '"><b>' + esc(B.comandos[k].nome) + "</b>" + runas(S.sv.bloco.dom[k] ? S.sv.bloco.dom[k].nv : 0) + "</button>").join("") : "<p>Todos os comandos do bloco, sem aviso.</p>"; }
  const cv = (n, s) => '<canvas width="' + (s || 120) + '" height="' + (s || 120) + '" data-q="' + n + '"></canvas>', cvi = (it) => '<canvas width="132" height="132" data-it="' + it.familia + ":" + it.rar + ":" + it.slot + '"></canvas>';
  function pintar(raiz) { raiz.querySelectorAll("canvas[data-q]").forEach((c) => cena.quadroEm(c, c.dataset.q)); raiz.querySelectorAll("canvas[data-it]").forEach((c) => { const [familia, rar, slot] = c.dataset.it.split(":"); cena.iconeEm(c, { familia, rar: +rar, slot }); }); }
  const ICC = { alca: '<rect x="4" y="4" width="12" height="12"/><path d="M20 11v9h-9M17 17l3 3"/>', gelo: '<path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>', cor: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16" /><path d="M5 5h6v6H5z" fill="currentColor"/>', filtro: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>', volta: '<path d="M9 5L4 10l5 5M4 10h10a5 5 0 010 10h-3"/>', ordem: '<path d="M7 4v15M3.5 15.5L7 19l3.5-3.5M14 6h7M14 11h5M14 16h3"/>', ok: '<path d="M4 12.5l5 5L20 6.5"/>', lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>', graf: '<path d="M4 20V4M4 20h16M7 15l4-5 3 3 6-7"/>', macro: '<path d="M7 4l13 8-13 8z"/>', col: '<path d="M4 5h16v14H4zM9.5 5v14M15 5v14"/>' };
  const selo = (id) => { const c = CA1.CARTAS[id]; return '<span class="selo">' + (ICC[c.ic] ? '<svg viewBox="0 0 24 24">' + ICC[c.ic] + "</svg>" : c.ic) + "</span>"; };
  const pontos = (n) => '<span class="pontos">' + [1, 2, 3].map((i) => '<i class="' + (i <= n ? "on" : "") + '"></i>').join("") + "</span>";

  const raros = (f) => { const a = S.sv.album[f] || 0; return '<span class="raros" aria-label="Raridades já encontradas">' + [0, 1, 2, 3].map((r) => '<i class="' + (a >> r & 1 ? "on" : "") + '" style="--k:var(--r' + r + ')"></i>').join("") + "</span>"; };
  /* mapa: as fases do bloco, o que cada uma ensina e onde a pessoa está */
  const estrelas = (n) => '<span class="est" aria-label="' + n + ' de 3 estrelas">' + [1, 2, 3].map((i) => '<svg viewBox="0 0 24 24" class="' + (i <= n ? "on" : "") + '"><path d="M12 3l2.800 5.800 6.300.800-4.600 4.400 1.200 6.300L12 17.200 6.300 20.300l1.200-6.300L2.900 9.600l6.300-.800z"/></svg>').join("") + "</span>";
  const NV = ["Ainda não usado", "Com ajuda", "Sozinho", "Dominado"], nivelDe = (id) => { const B = CA1.tudo(), D = S.sv.bloco.dom; return Object.keys(B.comandos).reduce((m, k) => B.comandos[k].licao === id && D[k] ? Math.max(m, D[k].nv) : m, 0); };
  const runas = (n) => '<span class="runas" aria-label="' + NV[n] + '">' + [1, 2, 3].map((i) => '<i class="' + (i <= n ? "on" : "") + '"></i>').join("") + "</span>";
  function mapaH() {
    const B = CA1.BLOCOS.find((q) => q.id === sub.mapa) || CA1.blocoDe(S), b = CA1.noSave(S.sv, B.id), no = CA1.noBloco(S), aqui = no && B.id === S.sv.bloco.id; let h = '<h3 class="sub">' + B.nome + "</h3>" + (CA1.nBloco(B.id) > 1 && !Object.keys(b.estr).length ? '<p class="metaB">Já dá para começar. Os comandos dos blocos anteriores voltam misturados no meio das lutas.</p>' : "");
    h += B.fases.map((F, i) => { const ab = i <= b.maior, at = aqui && i === b.fase; return '<div class="faseM' + (at ? " at" : "") + (ab ? "" : " fech") + '"><b class="nF">' + (i + 1) + "</b><div><b>" + F.nome + "</b><small>" + (F.novos.length ? F.novos.map((c) => B.comandos[c].nome).join(", ") : "Todos os comandos do bloco, sem aviso") + "</small></div>" + (at ? '<span class="aqui">Aqui</span>' : ab ? '<button class="bt quieto" data-ir="' + i + '" data-bl="' + B.id + '">' + (b.estr[i] ? "Jogar" : "Ir") + "</button>" : '<svg class="cade" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>') + (b.estr[i] ? estrelas(b.estr[i]) : "") + "</div>"; }).join("");
    return h + '<h3 class="sub">Jornada de revisão</h3><div class="linhaP"><div><b>Fase ' + (S.sv.fase + 1) + ": " + CA1.FASES[S.sv.fase].nome + "</b><small>Perguntas rápidas de todos os encontros. Seu lugar está guardado.</small></div>" + (no ? '<button class="bt quieto" data-modo="jornada">Ir</button>' : '<button class="bt ouro" data-modo="bloco">Voltar ao bloco</button>') + "</div>";
  }
  function treinoH() {
    const R = CA1.ROTEIROS[sub.treino] || CA1.ROTEIROS[S.sv.bloco.id], B = CA1.tudo(), v = S.sv.bloco.voltar.map((q) => B.comandos[q.cmd].licao); let h = '<p class="metaB">Um comando por vez: ver, fazer junto, fazer sozinho e guardar a regra.</p>';
    return h + R.blocos.map((g) => '<div class="grupoT"><b>' + esc(g.titulo) + "</b><small>" + esc(g.meta) + "</small></div>" + R.comandos.filter((c) => c.bloco === g.id).map((c) => { const n = nivelDe(c.id), vi = S.sv.bloco.lic[c.id]; return '<div class="linhaP cmdT"><div><b>' + esc(c.nome) + "</b><small>" + esc(c.resolve) + "</small>" + (v.includes(c.id) ? '<em class="rever">Vale treinar de novo</em>' : "") + "</div>" + runas(n) + '<button class="bt ' + (vi ? "quieto" : "ouro") + '" data-lic="' + c.id + '">' + (vi ? "Rever" : "Treinar") + "</button></div>"; }).join("")).join("");
  }
  function mudaModo(m) { som.tocar("equipa"); CA1.trocarModo(S, m); S.ev = []; vista = null; irAba("jogar"); const F = CA1.faseDe(S); som.regiao(F.reg); cena.eventos([{ e: "fase", fase: F.n, reg: F.reg }], S); trilha(); topo(true); painel(); salvar(); if (m === "jornada" && !aj.turma && S.sv.maiorFase >= 1) turma(); }

  /* ---------- campo de treino e duelo ---------- */
  const opsF = () => ({ calmo: !aj.movimento, cara: (c, e) => cena.quadroEm(c, "corpo_" + e), som: (n, k) => som.tocar(n, k) });
  function cheia(h) { abre(h || ""); folha.className = "folha noite cheia"; }
  function treinar(id, depois) { const q = CA1.licaoDe(id); if (!q || (!depois && !folha.hidden)) return; if (!depois) pausa = true; folha.onclick = null; cheia(); const fim = (ok) => { if (ok) S.sv.bloco.lic[id] = 1; fecha(); if (!depois) pausa = false; painel(); salvar(); if (depois) depois(ok); }; CA1.licao(folha, q, Object.assign(opsF(), { botao: depois ? "Usar na luta" : "Terminar o treino", fim: () => fim(true), sair: () => fim(false) })); }
  function licaoNova(E) {
    const C = CA1.blocoDe(S).comandos[E.cmd]; const D = E.denovo; if (!D && S.sv.bloco.lic[C.licao]) { vista = null; CA1.depoisDaLicao(S); return; } som.tocar("rugido");
    abre('<div class="quem"><span>' + (D ? "Pausa para treinar" : "Escudo novo") + '</span></div><h3 class="perg">' + (D ? "Este escudo está difícil. Vamos ver o comando de novo, com calma?" : "Para este escudo você precisa de um comando novo.") + '</h3><div class="cmdNovo"><b>' + esc(C.nome) + "</b><span>" + esc(C.teclas) + "</span><p>" + esc(C.faz) + '</p></div><div class="dupla"><button class="bt ouro" data-x="ap">' + (D ? "Rever agora" : "Aprender agora") + '</button></div><button class="linkP esc" data-x="sei">' + (D ? "Seguir sem rever" : "Já sei usar") + '</button>');
    folha.onclick = (e) => { const b = e.target.closest("[data-x]"); if (!b || S.espera !== E) return; som.tocar("toque"); const vai = () => { vista = null; CA1.depoisDaLicao(S); }; if (b.dataset.x === "sei") { fecha(); vai(); } else { folha.onclick = null; treinar(C.licao, vai); } };
  }
  function desafio(E) {
    const o = S.ini.find((q) => q.id === E.id); folha.onclick = null; abre(""); folha.className = "folha duelo"; const tit = (E.rodadas ? "<b>" + esc(o ? o.nome : "Guardião") + "</b>, escudo " + E.rodada + " de " + E.rodadas : "<b>" + esc(o ? o.nome : "Escudo") + "</b>") + (E.volta ? ", de volta" : "");
    CA1.duelo(folha, E.p, Object.assign(opsF(), { titulo: tit, carga: (k) => { cena.C.celo.brilho = Math.max(cena.C.celo.brilho || 0, .25 + .5 * k); }, errou: () => vibra([60, 40, 60]), rola: () => requestAnimationFrame(() => folha.scrollTo({ top: folha.scrollHeight, behavior: "smooth" })), fim: (R) => { if (S.espera !== E) return; if (R.ok) vibra(30); CA1.resolver(S, R); const su = E.subiu, C = CA1.blocoDe(S).comandos[E.p.cmd]; fecha(); vista = null; CA1.seguirDesafio(S); const L = S.ev; S.ev = []; ouvir(L); cena.eventos(L, S); if (su >= 2) aviso(C.nome + ": " + (su === 3 ? "dominado!" : "você fez sozinho!"), su); painel(); salvar(); } }));
  }
  const vibra = (v) => { if (navigator.vibrate && aj.movimento) try { navigator.vibrate(v); } catch (e) { /* sem vibração */ } };
  function aviso(t, n) { const q = $("novo"); q.innerHTML = '<span class="avN">' + runas(n) + "</span><div><b>" + esc(t) + "</b></div>"; q.hidden = false; clearTimeout(tNovo); tNovo = setTimeout(() => { q.hidden = true; }, 3600); q.onclick = () => { q.hidden = true; }; }

  function bonusH() { const sv = S.sv; let h; const L = Object.keys(sv.cartas); h = L.length ? L.map((k) => '<div class="linhaP">' + selo(k) + "<div><b>" + CA1.CARTAS[k].nome + "</b><small>" + CA1.CARTAS[k].txt[sv.cartas[k] - 1] + "</small></div>" + pontos(sv.cartas[k]) + "</div>").join("") : '<p class="vazio">Vença a primeira fase para escolher um bônus. Eles valem até o dragão.</p>';
      if (sv.comp.coruja || sv.comp.filhote) h += '<h3 class="sub">Companheiros</h3>' + (sv.comp.coruja ? '<div class="linhaP">' + cv("coruja_idle_0") + "<div><b>Coruja PROCX</b><small>Acha o alvo e atira penas enquanto o Celo luta.</small></div></div>" : "") + (sv.comp.filhote ? '<div class="linhaP">' + cv("filhote_idle_0") + "<div><b>Refzinho</b><small>O filhote do dragão. Cospe fogo a seu favor.</small></div></div>" : ""); return h; }
  function grimorioH() { const sv = S.sv; let h; h = '<h3 class="sub">Conceitos</h3>' + Object.entries(CA1.CONCEITOS).map(([k, c]) => { const q = sv.conceitos[k]; return '<div class="linhaP"><div><b>' + c.nome + "</b><small>" + (q ? c.dica : "Aparece mais à frente na jornada.") + '</small></div><span class="estr' + (q && q.seq >= 2 ? " ok" : "") + '">' + (!q ? "" : q.seq >= 2 ? "Dominado" : q.seq === 1 ? "Falta 1" : "Treinar") + "</span></div>"; }).join("");
      h += '<h3 class="sub">Monstros</h3>' + Object.entries(CA1.MONSTROS).map(([k, m]) => sv.vistos[k] ? '<div class="linhaP">' + cv(CA1.RIG && CA1.RIG[k] ? "v_" + k : k + "_idle_00") + "<div><b>" + m.nome + " " + m.erro + "</b><small>" + m.licao + "</small></div></div>" : "").join(""); return h; }
  function missoesH() { const sv = S.sv; return CA1.MISSOES.slice().sort((x, y) => (sv.missoes[x.id] || 0) - (sv.missoes[y.id] || 0)).map((m) => { const v = Math.min(m.meta, sv.cont[m.cont]), ok = v >= m.meta, pg = sv.missoes[m.id]; return '<div class="linhaP"><div><b>' + m.nome + "</b><small>" + (pg ? "Recebido" : (m.cont === "melhorRar" ? (ok ? "Pronto" : "Ainda não") : v + " de " + m.meta) + " · prêmio de " + CA1.curto(m.ouro)) + '</small><div class="medidor"><i style="width:' + v / m.meta * 100 + '%"></i></div></div>' + (pg ? "" : '<button class="bt ouro" data-m="' + m.id + '"' + (ok ? "" : " disabled") + ">Pegar</button>") + "</div>"; }).join(""); }
  /* ---------- Arena: a mesma pergunta para os dois. Quem acerta primeiro bate mais forte; quem erra leva ---------- */
  function duela(r) {
    if (duelo || !CA1.arena.pronta(S)) return; const A = CA1.arena, D = A.novo(S, r), nome = A.nome(r), vivo = () => duelo === U, seg = (v) => v.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " s"; irAba("jogar"); $("novo").hidden = true; som.tocar("chefe");
    cena.arena(S.sv, A.roupa(r, S.sv)); J.classList.add("em-arena"); const hud = document.createElement("div"); hud.className = "hudA"; hud.innerHTML = '<div><b>Você</b><div class="barra"><i></i></div></div><button class="fecha" aria-label="Sair do duelo">✕</button><div class="r"><b>' + nome + '</b><div class="barra"><i></i></div></div>'; palco.append(hud); hud.querySelector("button").onclick = () => { som.tocar("toque"); sair(); };
    const barras = hud.querySelectorAll(".barra i"), vida = () => D.vida.forEach((v, i) => { barras[i].style.transform = "scaleX(" + v / 100 + ")"; }), pequena = (h) => { abre(h); folha.className = "folha noite faixaD"; }; let T = null;
    const U = { passo(dt) { som.clima({ luta: 1, chefe: D.n >= 4 ? 1 : 0, furia: 0 }); if (!T || T.fim) return; T.t += dt; const b = folha.querySelector(".corrida"); if (!b) return; const p = Math.min(1, T.t / D.rival.t); b.querySelector("i").style.transform = "scaleX(" + p + ")"; if (p >= 1 && !T.foi) { T.foi = 1; b.classList.add("foi"); b.querySelector("span").textContent = nome + " já respondeu"; som.tocar("tique"); } } }; duelo = U;
    const sair = (dep) => { if (!vivo()) return; duelo = null; T = null; fecha(); hud.remove(); cena.sairArena(); J.classList.remove("em-arena"); vista = null; topo(true); som.regiao(CA1.faseDe(S).reg); salvar(); if (dep) dep(); else irAba("arena"); };
    pequena('<div class="introD"><div><small>Duelo de ' + A.RODADAS + ' perguntas</small><h2>' + nome + "</h2><p>" + r.jeito + "</p></div><ul><li><b>Acertou primeiro:</b> golpe forte.</li><li><b>Acertou depois:</b> os dois batem.</li><li><b>Errou:</b> só ele bate.</li></ul></div>" + '<button class="bt ouro largo" data-x="vai">Começar</button>'); vida();
    folha.onclick = (e) => { if (e.target.closest("[data-x=vai]")) { som.tocar("nivel"); rodada(); } };
    function rodada() {
      if (!vivo()) return; const p = A.pergunta(S, D); folha.onclick = null; abre('<div class="corrida"' + (aj.calmo ? " hidden" : "") + "><span>" + nome + ' está pensando</span><div><i></i></div></div><div class="casaD"></div>'); folha.className = "folha duelo"; T = { t: 0 };
      const passou = D.n > A.RODADAS ? "Desempate" : "Pergunta " + D.n + " de " + A.RODADAS;
      CA1.duelo(folha.querySelector(".casaD"), p, Object.assign(opsF(), { titulo: "<b>" + passou + "</b>", decidiu: () => { if (T) T.fim = 1; }, errou: () => vibra([60, 40, 60]), rola: () => requestAnimationFrame(() => folha.scrollTo({ top: folha.scrollHeight, behavior: "smooth" })), fim: (R) => { if (!vivo()) return; CA1.anota(S, p, R, 2, D.volta); golpes(R, A.julga(S, D, aj.calmo ? Object.assign({}, R, { ms: 0 }) : R)); } }));
    }
    const marca = (ok, t) => '<span class="mc ' + (ok ? "ok" : "") + '">' + (ok ? "Acertou" : "Errou") + (aj.calmo ? "" : "<small>" + seg(t) + "</small>") + "</span>";
    function golpes(R, q) {
      T = null; const frase = q.eu && !q.ele ? (q.rok ? "Você foi mais rápido!" : nome + " errou. Sua vez!") : q.eu ? nome + " acertou antes. Os dois batem." : q.ele ? "O golpe foi dele." : "Os dois erraram. Ninguém bate."; if (R.ok) vibra(30);
      pequena('<div class="placarD"><div><small>Você</small>' + marca(q.ok, R.ms / 1000) + "</div><p>" + frase + "</p><div><small>" + nome + "</small>" + marca(q.rok, q.rt) + "</div></div>"); let t = 350;
      if (q.eu && !(q.ele && !q.antes)) { setTimeout(() => vivo() && cena.golpeArena(0, 1, "−" + q.eu, vida), t); t += 1350; } else if (q.eu) { setTimeout(() => vivo() && cena.golpeArena(1, .8, "−" + q.ele, vida), t); setTimeout(() => vivo() && cena.golpeArena(0, .45, "−" + q.eu, vida), t + 1250); t += 2600; } else if (q.ele) { setTimeout(() => vivo() && cena.golpeArena(1, 1, "−" + q.ele, vida), t); t += 1350; } else t += 900;
      setTimeout(() => { if (!vivo()) return; if (D.fim) final(); else rodada(); }, t + 250);
    }
    function final() {
      const F = A.encerra(S, D), L = cena.naArena().L, B = CA1.blocoDe(S), g = F.ganhou ? 0 : 1; L[g].S.estado = "festa"; L[1 - g].c.queda = .001; som.tocar(F.ganhou ? "vitoria" : "queda"); fecha();
      const treino = F.errou.concat(F.lentos).filter((c, i, a) => a.indexOf(c) === i).slice(0, 2), prox = S.sv.arena.pos >= A.RIVAIS.length ? A.SOMBRA : A.RIVAIS[S.sv.arena.pos];
      setTimeout(() => { if (!vivo()) return; abre("<h2>" + (F.ganhou ? "Você venceu!" : nome + " venceu") + "</h2><p>" + (F.ganhou ? (F.subiu ? "Você passou " + nome + " no ranking" : "Boa revanche") + " e ganhou " + CA1.curto(F.moedas) + " moedas." : "Nada se perde: suas peças, moedas e posição continuam.") + '</p><div class="tabD">' + D.log.map((q) => "<div><b>" + esc(B.comandos[q.cmd].nome) + "</b>" + marca(q.ok, q.t) + '<span class="mc dele ' + (q.rok ? "ok" : "") + '">' + (aj.calmo ? (q.rok ? "Acertou" : "Errou") : seg(q.rt)) + "</span></div>").join("") + '<div class="cabD"><b></b><span>Você</span><span>' + nome + "</span></div></div>" + (treino.length ? '<div class="treineJa"><div><small>' + (F.errou.length ? "Vale treinar" : "Dá para ficar mais rápido em") + "</small><b>" + esc(B.comandos[treino[0]].nome) + "</b><span>" + esc(B.comandos[treino[0]].dica) + '</span></div><button class="bt quieto" data-x="treina">Treinar</button></div>' : "") + '<div class="dupla"><button class="bt ouro" data-x="de">' + (F.ganhou ? (F.subiu ? "Próximo rival" : "Outro duelo") : "Tentar de novo") + '</button><button class="bt quieto" data-x="sai">Ver ranking</button></div>', true);
        folha.onclick = (e) => { const b = e.target.closest("[data-x]"); if (!b) return; som.tocar("toque"); folha.onclick = null; const x = b.dataset.x; if (x === "treina") sair(() => { irAba("arena"); treinar(B.comandos[treino[0]].licao); }); else if (x === "de") sair(() => duela(F.ganhou && F.subiu ? prox : r)); else sair(); }; }, 1500);
    }
  }

  function painel() {
    if (!telas) return; if (aba === "jogar") { miolo.innerHTML = ""; chips(); return; } $("pgNome").textContent = TIT[aba]; const G = segsDe(aba); if (G && !G.some((g) => g[0] === sub[aba])) sub[aba] = G[0][0]; const bl = aba === "mapa" || aba === "treino", q = G && !bl ? sub[aba] : aba, sg = G ? sub[aba] : ""; $("segs").hidden = !G; if (G) $("segs").innerHTML = G.map((g) => '<button data-g="' + g[0] + '" aria-pressed="' + (g[0] === sg) + '">' + g[1] + "</button>").join("");
    miolo.innerHTML = telas.html[q] ? telas.html[q]() : { mapa: mapaH, treino: treinoH, bonus: bonusH, grimorio: grimorioH, missoes: missoesH }[q](); pagina.dataset.q = q; pintar(miolo); telas.monta(miolo, q); avisos();
  }
  miolo.onclick = (e) => {
    const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.lic) { som.tocar("toque"); treinar(b.dataset.lic); }
    else if (b.dataset.ir) { const i = +b.dataset.ir; if (CA1.irPara(S, i, b.dataset.bl)) { som.tocar("equipa"); S.ev = []; vista = null; irAba("jogar"); const F = CA1.faseDe(S); cena.eventos([{ e: "fase", fase: F.n, reg: F.reg }], S); som.regiao(F.reg); topo(true); salvar(); } }
    else if (b.dataset.modo) mudaModo(b.dataset.modo); else if (b.dataset.m) { if (CA1.pegarMissao(S, b.dataset.m)) { som.tocar("meta"); painel(); topo(); salvar(); } } else telas.clique(b);
  };
  function cenaJa() { const L = S.ev; S.ev = []; cena.eventos(L.length ? [L[L.length - 1]] : [], S); topo(); avisos(); salvar(); }

  /* ---------- folhas ---------- */
  function abre(h, noite) { folha.innerHTML = h; folha.className = "folha" + (noite ? " noite" : ""); folha.hidden = false; folha.scrollTop = 0; J.classList.add("com-folha"); $("novo").hidden = true; pintar(folha); }
  function fecha() { folha.hidden = true; folha.innerHTML = ""; J.classList.remove("com-folha"); rel = null; }
  function abrirEspera() { const E = S.espera; vista = E; if (E.tipo === "desafio") desafio(E); else if (E.tipo === "licao") licaoNova(E); else if (E.tipo === "golpe" || E.tipo === "bau") pergunta(E); else if (E.bloco) setTimeout(() => S.espera === E && fimFaseBloco(E), 650); else if (E.tipo === "fim") setTimeout(() => S.espera === E && fimFase(E), 650); else if (E.tipo === "vitoria") setTimeout(() => S.espera === E && vitoria(E), 2600); else if (E.tipo === "queda") setTimeout(() => S.espera === E && queda(), 900); }
  let rel = null;
  function relogio(dt) { if (!rel || pausa) return; rel.t -= dt; if (rel.barra) { const p = Math.max(0, rel.t / rel.total); rel.barra.firstElementChild.style.transform = "scaleX(" + p + ")"; rel.barra.className = "pavio" + (p < .25 ? " fim" : p < .55 ? " meio" : ""); if (p < .3) { const s = Math.ceil(rel.t); if (s !== rel.s) { rel.s = s; som.tocar("tique"); } } } if (rel.txt) { const s = Math.ceil(rel.t); if (s !== rel.s) { rel.s = s; rel.txt.textContent = rel.frase + s + " s"; } } if (rel.t <= 0) { const f = rel.fim; rel = null; f(); } }

  const quebra = (o) => esc(o).replace(/([;+*(]|&amp;|&lt;=|&gt;=)/g, "$1<wbr>");
  function tabela(g, p) {
    const toca = new Set(g.tocar || []), foco = new Set(g.foco || []);
    return '<table class="plan"><tr><th></th>' + g.cols.map((c) => "<th>" + c + "</th>").join("") + "</tr>" + g.linhas.map((l, i) => "<tr" + (i === 0 && l.every((x) => typeof x === "string") ? ' class="cb"' : "") + "><th>" + (i + 1) + "</th>" + g.cols.map((c, j) => { let v = l[j], id = c + (i + 1), k = []; if (v && typeof v === "object") v = v.v; if (typeof v === "number") k.push("n"); if (/^#/.test(v)) k.push("err"); if (foco.has(id)) k.push("foco"); if (g.alca === id) k.push("alca"); if (g.estreita === c) k.push("aperta"); const t = v === null || v === undefined ? "" : typeof v === "number" ? v.toLocaleString("pt-BR") : esc(v); if (toca.has(id)) { k.push("toca"); return '<td class="' + k.join(" ") + '" data-c="' + id + '"><button data-r="' + id + '" aria-label="Célula ' + id + ": " + t + '">' + t + "</button></td>"; } return '<td class="' + k.join(" ") + '" data-c="' + id + '">' + t + "</td>"; }).join("") + "</tr>").join("") + "</table>";
  }
  function pergunta(E) {
    const p = E.pergunta, g = E.tipo === "golpe" && S.ini.find((o) => o.id === E.guard), longa = p.tipo === "opcoes" && Math.max(...p.opcoes.map((o) => o.length)) > 10; let h = "";
    if (!aj.calmo) h += '<div class="pavio"><i></i></div>';
    h += '<div class="quem"><span>' + (E.tipo === "bau" ? "<b>Baú trancado</b>: acerte para um prêmio melhor" : "<b>" + esc(CA1.CONCEITOS[p.conceito].golpe[0]) + "</b> contra " + esc(g ? g.nome : "o guardião")) + "</span>" + (E.rodadas > 1 ? "<span>" + E.rodada + " de " + E.rodadas + "</span>" : "") + "</div>";
    h += '<p class="cenaTxt">' + esc(p.cena) + '</p><h3 class="perg">' + esc(p.pergunta) + "</h3>";
    if (E.tentativa) h += '<p class="dicaG">' + esc(CA1.CONCEITOS[p.conceito].dica) + "</p>";
    if (p.formula) h += '<code class="fx">' + quebra(p.formula) + "</code>";
    let ops = ""; if (p.tipo === "opcoes") ops = '<div class="ops' + (longa ? "" : " curtas") + '">' + p.opcoes.map((o, i) => '<button class="op' + (o.length < 3 && /^\W+$/.test(o) ? " sinal" : p.teclas ? " tecla" : /^[=]/.test(o) ? " form" : "") + '" data-r="' + i + '">' + quebra(o) + "</button>").join("") + "</div>";
    else if (p.tipo === "parte") ops = '<div class="partes">' + p.partes.map((o, i) => /[A-Z]/.test(o) ? '<button class="op" data-r="' + i + '">' + o + "</button>" : '<span class="op fixo">' + o + "</span>").join("") + "</div>";
    h += '<div class="corpo' + (p.grade && longa ? " lado" : "") + '">' + (p.grade ? tabela(p.grade) : "") + ops + '</div><div class="volta" id="volta" hidden></div>'; abre(h);
    /* na terceira tentativa, uma carta errada sai da mesa */
    if (E.tentativa >= 2 && p.tipo === "opcoes") { const r = p.opcoes.findIndex((_, i) => i !== p.certa), b = folha.querySelector('[data-r="' + r + '"]'); b.disabled = true; b.classList.add("fora"); }
    const seg = (p.seg + (S.sv.cont.acertos + S.sv.cont.erros < 2 ? 12 : 4)) * (E.tentativa ? 1.4 : 1); if (!aj.calmo) rel = { t: seg, total: seg, barra: folha.firstElementChild, fim: () => responde(E, null, 0) };
    const t0 = performance.now(); folha.onclick = (e) => { const b = e.target.closest("[data-r]"); if (b && !b.disabled && !E.res) responde(E, p.tipo === "celula" ? b.dataset.r : +b.dataset.r, rel ? rel.t / rel.total : 1 - (performance.now() - t0) / 1000 / seg); };
  }
  function responde(E, r, sobra) {
    rel = null; const R = CA1.responder(S, r, sobra), p = E.pergunta; if (!R) return; som.tocar(R.ok ? "certo" : "errado"); if (navigator.vibrate && aj.movimento) try { navigator.vibrate(R.ok ? 30 : [60, 40, 60]); } catch (e) { /* sem vibração */ }
    folha.querySelectorAll("[data-r]").forEach((b) => { b.disabled = true; const k = b.dataset.r, certa = p.tipo === "celula" ? k === p.certa : +k === p.certa, alvo = b.closest("td") || b; if (certa) alvo.classList.add("certa"); else if (r !== null && String(r) === k) alvo.classList.add("errada"); });
    if (R.ok) { setTimeout(() => { if (S.espera === E) segue(E); }, 620); return; }
    const v = $("volta"); v.hidden = false; v.innerHTML = "<p><strong>" + (r === null ? "O tempo acabou." : "Quase.") + "</strong> " + esc(p.porque) + '</p><button class="bt verde">' + (E.tipo === "bau" ? "Entendi, abrir o baú" : "Entendi, voltar à luta") + "</button>"; const b = v.querySelector("button"); b.onclick = (e) => { e.stopPropagation(); segue(E); }; b.focus({ preventScroll: true }); requestAnimationFrame(() => folha.scrollTo({ top: folha.scrollHeight, behavior: "smooth" }));
  }
  function segue() { fecha(); vista = null; CA1.seguirGolpe(S); const L = S.ev; S.ev = []; ouvir(L); cena.eventos(L, S); painel(); salvar(); }

  const ordemCarta = ["autosoma", "classificar", "macro", "esquerda", "alca", "grafico", "condicional", "validacao", "ctrlz", "congelar", "localizar", "filtro"];
  function fimFase(E) {
    const it = E.item, prox = CA1.FASES[S.sv.fase + 1]; cena.quadroEm($("rosto"), "corpo_comemorando");
    abre("<h2>Fase vencida</h2><p>" + (E.perfeito ? "Nenhum erro: o prêmio subiu de raridade." : "Próxima parada: " + prox.nome + ".") + '</p><div class="ganhos"><span>' + cv("ce_moeda", 60) + "+" + CA1.curto(E.moedas) + '</span><span class="it" style="color:var(--r' + it.rar + ')">' + cvi(it) + "<small>" + CA1.FAMILIAS[it.familia].nome + "<br>" + CA1.RARIDADES[it.rar].nome + (it.moedas ? ", virou " + CA1.curto(it.moedas) : "") + "</small></span>" + (E.comp ? '<span class="it">' + cv("coruja_idle_0") + "<small>Coruja PROCX<br>agora voa com você</small></span>" : "") + "</div>" +
      (E.cartas.length ? '<p><b>Escolha um bônus</b></p><div class="cartas">' + E.cartas.map((k) => { const n = (S.sv.cartas[k] || 0) + 1; return '<button class="carta" data-k="' + k + '">' + selo(k) + "<b>" + CA1.CARTAS[k].nome + "</b><span>" + CA1.CARTAS[k].txt[n - 1] + "</span>" + pontos(n) + "</button>"; }).join("") + '</div><p class="rel" id="auto"></p>' : '<div class="dupla"><button class="bt ouro" data-k="">Seguir viagem</button></div>') + '<button class="linkP" data-x="para">Parar por aqui</button>', true);
    const vai = (k) => { if (S.espera !== E) return; som.tocar("equipa"); fecha(); if (S.sv.auto.forja) CA1.forjarTudo(S); S.ev = []; if (k) CA1.escolherCarta(S, k); else CA1.continuar(S); painel(); salvar(); if (!aj.turma && S.sv.maiorFase >= 1) turma(); };
    folha.onclick = (e) => { if (e.target.closest("[data-x]")) { if (S.espera !== E) return; vai(E.cartas.length ? melhorCarta(E) : ""); parar(); return; } const b = e.target.closest("[data-k]"); if (b) vai(b.dataset.k); };
    if (S.sv.auto.carta && E.cartas.length && ++semToque < 4) rel = { t: 20, total: 20, txt: $("auto"), frase: "O Celo escolhe sozinho em ", fim: () => vai(melhorCarta(E)) };
  }
  const melhorCarta = (E) => ordemCarta.find((k) => E.cartas.includes(k)) || E.cartas[0];
  /* parada de verdade: salva, volta para a abertura e o jogo espera */
  function parar() { irAba("jogar"); fecha(); pausa = false; salvar(); rodando = false; som.pausar(); J.classList.add("abertura"); $("inicio").hidden = false; $("rodape").hidden = true; $("novo").hidden = true; $("btComecar").textContent = "Continuar"; { const F = CA1.faseDe(S); $("inicioInfo").textContent = "Tudo guardado. " + (F.bloco ? "Bloco " + CA1.nBloco(F.bloco.id) + ", fase " : "Revisão, fase ") + (F.n + 1) + ": " + F.nome + "."; } medir(); }
  /* uma pergunta só, depois da primeira vitória: assim as decisões seguem o que a turma já viu */
  function turma() {
    pausa = true; let n = 4; const mostra = () => { folha.querySelector(".passo b").textContent = n; };
    abre('<h2>Em que encontro você está?</h2><p>Assim o Celo só pede golpes que você já viu em aula.</p><div class="passo grandeP"><button data-d="-1" aria-label="Menos um">−</button><b aria-live="polite">4</b><button data-d="1" aria-label="Mais um">+</button></div><div class="dupla"><button class="bt ouro" data-x="ok">Pronto</button></div><button class="linkP" data-x="todos">Quero de tudo</button>', true);
    folha.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; som.tocar("toque"); if (b.dataset.d) { n = Math.max(2, Math.min(27, n + +b.dataset.d)); mostra(); return; } S.sv.encontro = b.dataset.x === "ok" ? n : 0; aj.turma = true; salvaAj(); fecha(); pausa = false; salvar(); };
  }
  /* um presente por dia em que a pessoa vem. Faltar não tira nada */
  function presente() {
    if (!S.sv.maiorFase) return; const d = new Date(), hoje = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), p = CA1.presente(S, hoje); if (!p) return; pausa = true;
    abre("<h2>Presente do dia " + p.dias + "</h2><p>" + (p.item ? CA1.FAMILIAS[p.item.familia].nome + ", " + CA1.RARIDADES[p.item.rar].nome.toLowerCase() + ", e " : "") + CA1.curto(p.moedas) + ' moedas. O próximo espera por você, sem pressa.</p><div class="dias">' + [0, 1, 2, 3, 4, 5, 6].map((i) => '<span class="' + (i < p.casa ? "foi" : i === p.casa ? "hoje" : "") + '">' + cv(i % 2 || i === 6 ? "bau_idle_0" : "ce_moeda", 52) + (Math.floor((p.dias - 1) / 7) * 7 + i + 1) + "</span>").join("") + '</div><div class="dupla"><button class="bt ouro" id="pegar">Receber</button></div>', true); som.tocar(p.item ? "raro" + p.item.rar : "meta");
    $("pegar").onclick = () => { fecha(); pausa = false; painel(); salvar(); };
  }
  /* fim de fase do bloco: o que aprendeu, o prêmio e o motivo da próxima */
  function fimFaseBloco(E) {
    const B = CA1.blocoDe(S), F = B.fases[E.fase], it = E.item, b = S.sv.bloco, ult = E.tipo === "fimBloco", N = B.fases[E.fase + 1], cs = ult ? B.proprios : F.novos, prox = ult && CA1.BLOCOS[CA1.nBloco(B.id)]; cena.quadroEm($("rosto"), "corpo_comemorando"); folha.onclick = null;
    const linha = (c) => { const n = b.dom[c] ? b.dom[c].nv : 0; return '<div class="linhaP"><div><b>' + B.comandos[c].nome + "</b><small>" + B.comandos[c].onde + "</small></div><span class='nvT'>" + runas(n) + NV[n] + "</span></div>"; };
    abre('<div class="topoF"><h2>' + (ult ? "Bloco " + CA1.nBloco(B.id) + " vencido" : "Fase vencida") + "</h2>" + estrelas(E.estrelas) + "</div><p>" + (E.estrelas === 3 ? "Quase sem erro e sem pedir ajuda." : E.erros > 2 ? "Os comandos que escaparam voltam mais à frente, em outra situação." : E.ajudas ? "Sem pedir ajuda, você leva 3 estrelas." : "Com no máximo um erro, você leva 3 estrelas.") + '</p><div class="ganhos"><span>' + cv("ce_moeda", 60) + "+" + CA1.curto(E.moedas) + '</span><span class="it" style="color:var(--r' + it.rar + ')">' + cvi(it) + "<small>" + CA1.FAMILIAS[it.familia].nome + "<br>" + CA1.RARIDADES[it.rar].nome + (it.moedas ? ", virou " + CA1.curto(it.moedas) : "") + "</small></span>" + (E.comp ? '<span class="it">' + cv("coruja_idle_0") + "<small>Uma coruja<br>agora voa com você</small></span>" : "") + '</div><h3 class="sub">' + (ult ? "O que você leva do bloco" : "O que você treinou") + '</h3><div class="cxT">' + cs.map(linha).join("") + "</div>" + (N ? '<div class="proxF"><small>Próxima fase</small><b>' + N.nome + "</b><span>" + (N.novos.length ? "Comandos novos: " + N.novos.map((c) => B.comandos[c].nome).join(", ") : "Todos os comandos do bloco, sem aviso") + ".</span></div>" : "") + '<div class="dupla"><button class="bt ouro" data-k="vai">' + (prox ? "Ir para o bloco " + CA1.nBloco(prox.id) : ult ? "Jogar o chefe de novo" : "Seguir viagem") + '</button></div><button class="linkP" data-k="para">Parar por aqui</button>', true);
    if (ult) som.tocar("vitoria"); folha.onclick = (e) => { const k = e.target.closest("[data-k]"); if (!k || S.espera !== E) return; som.tocar("equipa"); fecha(); if (prox && k.dataset.k === "vai") CA1.irPara(S, CA1.noSave(S.sv, prox.id).fase || 0, prox.id); else CA1.continuar(S); S.ev = []; vista = null; const G = CA1.faseDe(S); cena.eventos([{ e: "fase", fase: G.n, reg: G.reg }], S); som.regiao(G.reg); cena.quadroEm($("rosto"), "corpo_determinado"); trilha(); topo(true); painel(); salvar(); if (k.dataset.k === "para") parar(); };
  }
  function quedaBloco(E) {
    const C = E.cmd && CA1.blocoDe(S).comandos[E.cmd]; cena.quadroEm($("rosto"), "corpo_triste"); folha.onclick = null;
    abre("<h2>O Celo caiu</h2><p>Nada se perde: ele levanta aqui mesmo, com a vida cheia." + (C ? " O escudo pedia <b>" + esc(C.nome) + "</b>." : "") + "</p>" + (C ? '<p class="regraL">' + esc(C.porque) + "</p>" : "") + '<div class="dupla">' + (C ? '<button class="bt ouro" data-k="t">Treinar e voltar</button>' : "") + '<button class="bt ' + (C ? "quieto" : "ouro") + '" data-k="v">Só voltar</button></div>', true);
    const vai = () => { if (S.espera !== E) return; vista = null; CA1.levantar(S); const L = S.ev; S.ev = []; cena.eventos(L, S); cena.quadroEm($("rosto"), "corpo_determinado"); painel(); salvar(); }; folha.onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; if (b.dataset.k === "t") { folha.onclick = null; treinar(C.licao, vai); } else { fecha(); vai(); } };
  }
  function novidade() {
    if (S.sv.bloco.avisado || !S.sv.maiorFase) { S.sv.bloco.avisado = 1; return false; } S.sv.bloco.avisado = 1; pausa = true; folha.onclick = null;
    abre("<h2>Agora o jogo ensina</h2><p>Cada escudo é um problema numa mini planilha, e só cai com o comando certo. No Campo de Treino você vê e pratica cada comando.</p><p>Suas moedas, armas e níveis continuam. A jornada antiga ficou guardada na fase " + (S.sv.fase + 1) + ', no Mapa.</p><div class="dupla"><button class="bt ouro" data-x="ok">Começar o bloco 1</button></div><button class="linkP" data-x="jor">Continuar a jornada antiga</button>', true);
    folha.onclick = (e) => { const b = e.target.closest("[data-x]"); if (!b) return; fecha(); pausa = false; if (b.dataset.x === "jor") mudaModo("jornada"); salvar(); }; return true;
  }
  function queda() {
    if (CA1.noBloco(S)) { quedaBloco(S.espera); return; }
    cena.quadroEm($("rosto"), "corpo_triste"); abre("<h2>O Celo caiu</h2><p>Nada se perde. Ele levanta com mais coragem: +" + S.sv.coragem * 15 + "% de ataque até vencer esta fase.</p>" + (CA1.SLOTS.some((s) => S.sv.equip[s] && CA1.custoForja(S, s) <= S.sv.moedas) ? "<p>Você tem " + CA1.curto(S.sv.moedas) + ' moedas para gastar na forja.</p><div class="dupla"><button class="bt ouro" data-k="f">Melhorar e voltar</button><button class="bt quieto" data-k="v">Só voltar</button></div>' : '<div class="dupla"><button class="bt ouro" data-k="v">Levantar</button></div>') + '<p class="rel" id="auto"></p>', true);
    const vai = (k) => { if (!S.espera || S.espera.tipo !== "queda") return; if (k === "f") { const n = CA1.forjarTudo(S); S.ev = []; if (n) som.tocar("forja"); } fecha(); CA1.levantar(S); painel(); salvar(); }; folha.onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) vai(b.dataset.k); }; rel = { t: 15, total: 15, txt: $("auto"), frase: "Ele levanta sozinho em ", fim: () => vai("f") };
  }
  function vitoria(E) {
    const c = S.sv.cont, t = c.acertos + c.erros, rev = Object.entries(S.sv.conceitos).filter(([, q]) => q.seq < 2 && q.erro > 0).sort((a, b) => b[1].erro - a[1].erro).slice(0, 3);
    abre("<h2>Referência encontrada</h2><p>O dragão só estava furioso porque perdeu o filhote, a referência dele. Você trouxe os dois de volta.</p>" + '<div class="ganhos"><span>' + cv("ce_moeda", 60) + "+" + CA1.curto(E.moedas) + "</span><span>" + Math.round(c.acertos / Math.max(1, t) * 100) + "% de acerto</span>" + (E.comp ? '<span class="it">' + cv("filhote_idle_0") + "<small>Refzinho<br>agora voa com você</small></span>" : "") + "</div>" + (rev.length ? '<div class="revisa">' + rev.map(([k]) => "<div><b>" + CA1.CONCEITOS[k].nome + ".</b> " + CA1.CONCEITOS[k].dica + "</div>").join("") + "</div>" : "") + '<p style="margin-top:12px">Na próxima jornada os monstros voltam mais fortes e as perguntas se misturam. Seus equipamentos ficam, os bônus recomeçam.</p><div class="dupla"><button class="bt ouro" id="nova">Nova jornada</button></div>', true);
    $("nova").onclick = () => { som.tocar("nivel"); fecha(); CA1.continuar(S); painel(); salvar(); };
  }
  function tesouro(t) {
    pausa = true; abre("<h2>Enquanto você estava fora</h2><p>O Celo juntou moedas por " + (t.min >= 60 ? Math.floor(t.min / 60) + " h" + (t.min % 60 ? " e " + t.min % 60 + " min" : "") : t.min + " min") + '. O baú guarda até 8 horas.</p><div class="ganhos"><span>' + cv("bau_dor_0", 140).replace("<canvas", '<canvas style="width:76px;height:76px"') + "+" + CA1.curto(t.moedas) + ' moedas</span></div><div class="dupla"><button class="bt ouro" id="pegar">Pegar</button></div>', true);
    $("pegar").onclick = () => { S.sv.moedas += t.moedas; som.tocar("bau"); fecha(); pausa = false; painel(); salvar(); presente(); };
  }
  function ajustes() {
    if (!folha.hidden) return; som.tocar("toque"); pausa = true; const L = [["som", "Efeitos sonoros", ""], ["musica", "Música", ""], ["calmo", "Sem relógio", "As perguntas esperam você pensar."], ["movimento", "Tremores e zoom", "Desligue para uma cena mais calma."], ["vel", "Andar mais rápido", "O Celo caminha e luta no dobro da velocidade."]];
    const auto = [["carta", "Bônus automático", "Sem resposta em 20 s, o Celo escolhe."], ["equipar", "Equipar o melhor", "Troca de peça quando acha uma mais forte."], ["forja", "Forja automática", "Gasta as moedas sozinho a cada fase vencida."]];
    const linha = (k, n, d, v) => '<button class="ajuste" role="switch" data-aj="' + k + '" aria-checked="' + v + '"><span><b>' + n + "</b><small>" + d + '</small></span><span class="chave"></span></button>';
    abre("<h2>Ajustes</h2>" + L.map(([k, n, d]) => linha(k, n, d, k === "vel" ? aj.vel > 1 : aj[k])).join("") + auto.map(([k, n, d]) => linha("auto-" + k, n, d, S.sv.auto[k])).join("") + '<div class="ajuste"><span><b>Meu encontro</b><small>As perguntas vão só até ele.</small></span><span class="passo"><button data-d="-1" aria-label="Menos um">−</button><b id="enc"></b><button data-d="1" aria-label="Mais um">+</button></span></div>' + '<div class="dupla"><button class="bt ouro" data-x="ok">Voltar ao jogo</button></div><button class="linkP" data-x="para">Parar por aqui</button><div class="dupla"><button class="bt quieto" data-x="zera">Recomeçar do zero</button></div>', true); let certeza = false; const enc = () => { $("enc").textContent = S.sv.encontro || "Todos"; }; enc();
    folha.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.aj; if (b.dataset.d) { const v = S.sv.encontro || 28, q = Math.max(2, Math.min(28, v + +b.dataset.d)); S.sv.encontro = q > 27 ? 0 : q; aj.turma = true; salvaAj(); enc(); som.tocar("toque"); salvar(); return; } if (b.dataset.x === "para") { parar(); return; }
      if (k) { let v; if (k.startsWith("auto-")) { const q = k.slice(5); v = S.sv.auto[q] = !S.sv.auto[q]; if (q === "equipar" && v) S.sv.travado = {}; } else if (k === "vel") { aj.vel = aj.vel > 1 ? 1 : 2; v = aj.vel > 1; salvaAj(); } else { v = aj[k] = !aj[k]; if (k === "movimento") { J.classList.toggle("parado", !v); cena.calma(!v); } if (k === "som") som.efeitos(v); if (k === "musica") som.musica(v); salvaAj(); } b.setAttribute("aria-checked", v); som.tocar("toque"); }
      else if (b.dataset.x === "ok") { fecha(); pausa = false; salvar(); }
      else if (!certeza) { certeza = true; b.textContent = "Apagar tudo mesmo?"; b.classList.remove("quieto"); }
      else { rodando = false; try { localStorage.removeItem(CHAVE); } catch (x) { /* nada salvo */ } S = CA1.novoJogo(); window.CA1jogo = S; ouroV = 0; cena.corDoJogador(""); irAba("jogar"); fecha(); pausa = false; vista = null; rodando = true; trilha(); topo(true); painel(); salvar(); } };
  }

  document.addEventListener("visibilitychange", () => { if (document.hidden) { salvar(); som.pausar(); } else if (rodando) { som.voltar(); const t = CA1.tesouroParado(S); S.sv.visto = Date.now(); if (t && folha.hidden) tesouro(t); } });
  addEventListener("pagehide", salvar); document.addEventListener("contextmenu", (e) => e.preventDefault());
  const h = window.claude && window.claude.hot; if (h && h.snapshot) h.snapshot(() => ({ sv: S && S.sv }));
  carregar().then(() => { if (h && h.ready) h.ready(comecar); else comecar(h && h.data); }).catch(() => {});
})();
