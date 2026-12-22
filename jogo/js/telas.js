/* Cavaleiro A1: as telas de Equipamento, Visual, Progresso e Arena.
   O que veio da pesquisa (princípios, nada de arte): boneco no centro com as peças em volta e a troca aparecendo nele na hora;
   uma ação principal por tela; a aparência solta da força; números com "de quanto para quanto" antes de gastar; detalhe só quando a pessoa toca;
   e, nas estatísticas, o que vale treinar primeiro, com o botão do treino ao lado. */
(function () {
  "use strict";
  const CA1 = window.CA1, esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NV = ["Ainda não usado", "Com ajuda", "Sozinho", "Dominado"], seg = (t) => t ? t.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " s" : "";
  const ICS = { arma: '<path d="M14 4l6 0 0 6-9 9-3-3zM5 14l5 5M4 20l3-3"/>', escudo: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>', elmo: '<path d="M4 17v-3a8 8 0 0116 0v3zM12 6v7M4 17h16"/>', armadura: '<path d="M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z"/>' };
  const CAD = '<svg class="cad" viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 016 0v3"/></svg>';
  /* o que libera cada aparência: aprender, avançar ou vencer na Arena. Nada se compra */
  const LIB = { cor: { verde: 0, azul: 1, amarelo: 2, laranja: 3, rosa: 4, roxo: 6, vermelho: 8, grafite: 11 }, capa: { "": 0, verde: 1, azul: 2, roxa: 3, branca: 4, rubra: 5, noite: 7 }, rastro: { "": 0, folha: 1, gelo: 2, rosa: 4, fogo: 6, sol: 9 } };
  const FALTA = { cor: (n) => "Domine " + n + (n > 1 ? " comandos" : " comando") + " para liberar.", capa: (n) => "Vença " + n + (n > 1 ? " fases" : " fase") + " para liberar.", rastro: (n) => "Vença " + n + (n > 1 ? " duelos" : " duelo") + " na Arena para liberar." };

  CA1.criarTelas = function (X) {
    const A = CA1.arena, curto = CA1.curto; let slot = "arma", prova = null, slotV = "arma", recado = "", ordem = "arena", vit = null, bonecos = [];
    const runas = (n) => '<span class="runas" aria-label="' + NV[n] + '">' + [1, 2, 3].map((i) => '<i class="' + (i <= n ? "on" : "") + '"></i>').join("") + "</span>";
    const ic = (it, n) => '<canvas width="' + (n || 120) + '" height="' + (n || 120) + '" data-it="' + it.familia + ":" + it.rar + ":" + it.slot + '"></canvas>';
    const feito = () => { const S = X.S(), b = S.sv.bloco; return { cor: Object.values(b.dom).filter((d) => d.nv >= 3).length, capa: CA1.fasesVencidas(S.sv), rastro: S.sv.arena.v }; };
    const livre = (tipo, k) => feito()[tipo] >= LIB[tipo][k];
    /* o save que o boneco da vitrine veste: o de verdade, ou com a peça que a pessoa está experimentando */
    const vestindo = () => { const sv = X.S().sv, it = prova && sv.colecao[prova]; return { equip: it ? Object.assign({}, sv.equip, { [it.slot]: it }) : sv.equip, visual: it ? Object.assign({}, sv.visual, { [it.slot]: undefined }) : sv.visual }; };
    const veste = (golpe) => { if (!vit) return; vit.S.sv = vestindo(); if (golpe) X.cena().golpeia(vit, false); };
    const palcoV = (h) => '<div class="vitrine"><canvas id="vit" width="440" height="400" role="img" aria-label="O Celo com o que está usando. Toque para ver o golpe"></canvas>' + h + "</div>";

    /* ---------- Equipamento ---------- */
    function muda(a, b, n, so) { const d = b - a; return "<div><small>" + n + "</small><b>" + curto(Math.round(so ? a : b)) + "</b>" + (Math.abs(d) >= .5 ? '<em class="' + (d > 0 ? "sobe" : "desce") + '">' + (d > 0 ? "+" : "−") + curto(Math.abs(Math.round(d)) || 1) + "</em>" : "") + "</div>"; }
    function equipamento() {
      const S = X.S(), sv = S.sv, at = CA1.atributos(S), it0 = sv.equip[slot], itP = prova && sv.colecao[prova], it = itP || it0, novo = itP && (!it0 || it0.familia !== itP.familia), F = it && CA1.FAMILIAS[it.familia], dp = novo ? CA1.comPeca(S, itP) : it0 ? CA1.comPeca(S, null, slot) : at, custo = CA1.custoForja(S, slot);
      const vaga = (s) => { const q = sv.equip[s]; return '<button class="vaga' + (s === slot ? " on" : "") + (q ? "" : " vazia") + '" data-slot="' + s + '" aria-pressed="' + (s === slot) + '" style="--c:var(--r' + (q ? q.rar : 0) + ')">' + (q ? ic(q) : '<svg viewBox="0 0 24 24">' + ICS[s] + "</svg>") + (q && sv.forja[s] ? "<i>+" + sv.forja[s] + "</i>" : "") + "<span>" + CA1.SLOT_NOME[s] + "</span></button>"; };
      const pw = (a) => Math.round(a.atk * 4 + a.vida * .6 + a.def * 3); let h = palcoV('<div class="vagas e">' + vaga("arma") + vaga("escudo") + '</div><div class="vagas d">' + vaga("elmo") + vaga("armadura") + '</div>');
      h += '<div class="numV">' + muda(CA1.poder(S), pw(dp), "Poder", !novo) + muda(at.atk, dp.atk, "Ataque", !novo) + muda(at.vida, dp.vida, "Vida", !novo) + muda(at.def, dp.def, "Defesa", !novo) + "</div>";
      const L = Object.keys(CA1.FAMILIAS).filter((f) => CA1.FAMILIAS[f].slot === slot);
      h += '<div class="escolhaP">' + L.map((f) => { const q = sv.colecao[f], usa = q && it0 && it0.familia === f; return q ? '<button class="pecaN' + (it && it.familia === f ? " on" : "") + '" data-prova="' + f + '" style="--c:var(--r' + q.rar + ')">' + ic(q) + "<span>" + CA1.FAMILIAS[f].nome + "</span><small>" + (usa ? "Em uso" : CA1.RARIDADES[q.rar].nome) + "</small></button>" : '<div class="pecaN falta">' + ic({ familia: f, rar: 0, slot }) + "<span>" + CA1.FAMILIAS[f].nome + "</span><small>Num baú ou guardião</small></div>"; }).join("") + "</div>";
      if (F) { const J = slot === "arma" && CA1.JEITO[it.familia]; h += '<p class="sobreP">' + F.poder + "</p>" + (J ? '<div class="jeito">' + [["Rapidez", J.vel / 1.75], ["Força", J.dano / 1.4], ["Alcance", J.alc / 225]].map(([n, v]) => "<div><span>" + n + '</span><i><u style="width:' + Math.round(cl(v) * 100) + '%"></u></i></div>').join("") + "</div>" : ""); }
      h += '<div class="acaoV">' + (novo ? '<button class="bt ouro" data-usa="' + prova + '">Usar esta peça</button><button class="bt quieto" data-larga>Voltar</button>' : it0 ? '<button class="bt ouro" data-forja="' + slot + '"' + (sv.moedas >= custo ? "" : " disabled") + ">Melhorar por " + curto(custo) + '</button><button class="bt quieto" data-forja="tudo">Melhorar tudo</button>' : "") + "</div>" + (!novo && it0 ? '<p class="notaV">' + (sv.moedas < custo ? "Você tem " + curto(sv.moedas) + " moedas. " : "") + "A cada 5 melhorias a peça dá um salto" + (sv.forja[slot] % 5 === 4 ? ": é a próxima." : ".") + "</p>" : ""); return h;
    }
    const cl = (v) => Math.max(.08, Math.min(1, v));

    /* ---------- Visual ---------- */
    function visual() {
      const S = X.S(), sv = S.sv, V = sv.visual, T = feito();
      const bola = (tipo, k, cor, nome) => { const ok = livre(tipo, k), on = (V[tipo] || (tipo === "cor" ? "verde" : "")) === k; return '<button class="bola' + (on ? " on" : "") + (ok ? "" : " presa") + '" data-look="' + tipo + ":" + k + '" aria-label="' + nome + (ok ? "" : ", " + FALTA[tipo](LIB[tipo][k])) + '" aria-pressed="' + on + '" style="--b:' + cor + '">' + (ok ? "" : CAD) + "</button>"; };
      const linha = (tit, sub, h) => '<div class="gostoL"><div><b>' + tit + "</b><small>" + sub + "</small></div><div>" + h + "</div></div>", cores = CA1.CORES, itA = sv.equip.armadura, itW = sv.equip.arma;
      let h = palcoV("") + '<p class="recadoV" role="status">' + (recado || "Muda só a aparência. A força das peças continua a mesma.") + "</p>";
      h += linha("Cor", T.cor + (T.cor === 1 ? " comando dominado" : " comandos dominados"), Object.keys(LIB.cor).map((k) => bola("cor", k, k === "verde" ? "#1da86b" : cores[k].m[1], cores[k].nome)).join(""));
      h += linha("Capa", T.capa + (T.capa === 1 ? " fase vencida" : " fases vencidas"), Object.keys(LIB.capa).map((k) => bola("capa", k, k ? CA1.CAPAS[k][1] : itA ? CA1.CAPAS[CA1.CAPA_R[itA.rar]][1] : "#2f4a64", k ? CA1.CAPAS[k][0] : "A da armadura")).join(""));
      h += linha("Rastro do golpe", T.rastro + (T.rastro === 1 ? " duelo vencido" : " duelos vencidos"), Object.keys(LIB.rastro).map((k) => bola("rastro", k, k ? CA1.RASTROS[k][1] : itW ? CA1.RCOR[itW.rar] : "#d7dee8", k ? CA1.RASTROS[k][0] : "O da arma")).join(""));
      /* aparência de cada peça: tudo que a pessoa já achou, em qualquer raridade */
      const it = sv.equip[slotV], op = []; Object.keys(CA1.FAMILIAS).forEach((f) => { if (CA1.FAMILIAS[f].slot !== slotV || (slotV === "arma" && it && f !== it.familia)) return; for (let r = 0; r < 4; r++) if ((sv.album[f] || 0) >> r & 1) op.push({ familia: f, rar: r, slot: slotV }); });
      const cur = V[slotV] || it; h += '<div class="gostoP"><div class="segs peq">' + CA1.SLOTS.map((s) => '<button data-sv="' + s + '" aria-pressed="' + (s === slotV) + '">' + CA1.SLOT_NOME[s] + "</button>").join("") + '</div><div class="looks">' + (it ? op.map((q) => '<button class="look' + (cur && cur.familia === q.familia && cur.rar === q.rar ? " on" : "") + '" data-lk="' + q.familia + ":" + q.rar + '" aria-label="' + CA1.FAMILIAS[q.familia].nome + ", " + CA1.RARIDADES[q.rar].nome + '" style="--c:var(--r' + q.rar + ')">' + ic(q, 96) + "</button>").join("") : "<p>Você ainda não tem essa peça.</p>") + "</div></div>"; return h;
    }

    /* ---------- Progresso ---------- */
    function licoes() { /* cada lição com o melhor nível, os acertos e o tempo dos seus comandos */
      const S = X.S(), B = CA1.tudo(), b = S.sv.bloco, at = CA1.nBloco(b.id); return [].concat(...CA1.BLOCOS.slice().sort((x, y) => (CA1.nBloco(y.id) === at) - (CA1.nBloco(x.id) === at)).map((q) => CA1.ROTEIROS[q.id].comandos.map((c) => Object.assign({ enc: CA1.nBloco(q.id) }, c)))).map((c, i) => { const ks = Object.keys(B.comandos).filter((k) => B.comandos[k].licao === c.id), D = ks.map((k) => b.dom[k]).filter(Boolean), h = [].concat(...D.map((d) => d.h || [])), ok = D.reduce((s, d) => s + d.ok, 0), er = D.reduce((s, d) => s + d.erro, 0), nv = D.reduce((m, d) => Math.max(m, d.nv), 0), volta = b.voltar.some((v) => ks.includes(v.cmd)); return { id: c.id, enc: c.enc, nome: c.nome, nv, ok, er, volta, h, i, viu: D.length > 0 || !!b.lic[c.id], t: D.length ? A.tempoDe({ h }) : 0, falta: volta ? 3 : er > ok ? 2 : nv < 3 ? 1 : 0 }; }); }
    const vezes = (q) => q.er ? "Errou " + q.er + " de " + (q.ok + q.er) + (q.ok + q.er > 1 ? " vezes" : " vez") : q.ok ? "Acertou " + (q.ok > 1 ? "as " + q.ok + " vezes" : "na única vez") : "Lição vista, falta usar na luta";
    function comandos() {
      const L = licoes(), viu = L.filter((q) => q.viu), dom = L.filter((q) => q.nv >= 3).length, alvo = viu.filter((q) => q.falta).sort((a, b) => b.falta - a.falta || b.er / (b.ok + b.er || 1) - a.er / (a.ok + a.er || 1) || a.i - b.i), t = alvo[0], prox = L.find((q) => !q.viu), p = dom / L.length * 100;
      let h = '<div class="resumoP"><svg viewBox="0 0 64 64" aria-hidden="true"><circle stroke="#21384f" stroke-width="7" cx="32" cy="32" r="27"/><circle stroke="#35c27c" stroke-width="7" stroke-linecap="butt" transform="rotate(-90 32 32)" cx="32" cy="32" r="27" stroke-dasharray="' + (p * 1.6965).toFixed(1) + ' 400"/><text x="32" y="39.500" fill="#fff6df" stroke="none" text-anchor="middle" font-size="21" font-weight="900">' + dom + "</text></svg><div><b>" + dom + " de " + L.length + " comandos dominados</b><small>Dominar é acertar sem ajuda, em duas situações diferentes.</small></div></div>";
      const alvoH = t || prox; if (alvoH) h += '<div class="treineJa"><div><small>' + (t ? "Vale treinar agora" : "Próximo comando") + "</small><b>" + esc(alvoH.nome) + "</b><span>" + (t ? (t.falta >= 2 ? vezes(t) : t.nv === 2 ? "Falta acertar em outra situação" : vezes(t)) + "." : "Você ainda não viu este.") + '</span></div><button class="bt ouro" data-lic="' + alvoH.id + '">Treinar</button></div>';
      if (viu.length) h += '<ul class="cmdL">' + viu.slice().sort((a, b) => b.falta - a.falta || a.nv - b.nv || a.i - b.i).map((q) => '<li><button data-lic="' + q.id + '" aria-label="Treinar ' + esc(q.nome) + '"><span class="n"><b>' + esc(q.nome) + "</b><small" + (q.falta >= 2 ? ' class="aviso"' : "") + ">" + (q.falta >= 2 || !q.ok ? vezes(q) : NV[q.nv]) + '</small></span><span class="gotas" aria-hidden="true">' + q.h.slice(-6).map((x) => '<i class="' + (x[0] ? "ok" : "") + '"></i>').join("") + '</span><span class="t">' + (seg(q.t) || "") + "</span>" + runas(q.nv) + "</button></li>").join("") + '</ul><p class="legP"><span><i class="ok"></i>acerto</span><span><i></i>erro</span><span>segundos: seu tempo até decidir</span></p>';
      CA1.BLOCOS.forEach((B, k) => { const nao = L.filter((q) => !q.viu && q.enc === k + 1); if (nao.length) h += '<p class="aindaP"><b>Bloco ' + (k + 1) + ", ainda não vistos:</b> " + nao.map((q) => esc(q.nome)).join(", ") + ".</p>"; }); return h;
    }
    function numeros() {
      const S = X.S(), sv = S.sv, c = sv.cont, tt = c.acertos + c.erros, at = CA1.atributos(S), G = [["Acerto", tt ? Math.round(c.acertos / tt * 100) + "%" : "0%", tt + (tt === 1 ? " problema" : " problemas")], ["Reação", seg(A.reacao(S)) || "0 s", "tempo até decidir"], ["Seguidas", c.melhorSeq, "melhor sequência"], ["Nível", sv.nv, curto(Math.max(0, CA1.xpPara(sv.nv) - sv.xp)) + " para subir"], ["Poder", curto(CA1.poder(S)), curto(at.atk) + " de ataque"], ["Arena", sv.arena.v, "de " + sv.arena.d + (sv.arena.d === 1 ? " duelo" : " duelos")], ["Consertos", curto(c.mortes), "monstros resolvidos"], ["Peças", c.familias + "/9", "equipamentos"], ["Melhorias", c.forjas, "na forja"]];
      const L = licoes().filter((q) => q.t).sort((a, b) => a.t - b.t), mx = Math.max(1, ...L.map((q) => q.t));
      return '<div class="gradeN">' + G.map((g) => "<div><small>" + g[0] + "</small><b>" + g[1] + "</b><span>" + g[2] + "</span></div>").join("") + "</div>" + (L.length ? '<h3 class="subN">Seu tempo por comando</h3><div class="barrasT">' + L.map((q) => "<div><span>" + esc(q.nome) + '</span><i><u style="width:' + Math.round(q.t / mx * 100) + '%"></u></i><b>' + seg(q.t) + "</b></div>").join("") + '</div><p class="notaV">Conta só o que você acertou sem ajuda. Ler com calma vale mais que correr.</p>' : '<p class="notaV">O tempo de cada comando aparece aqui depois dos próximos problemas.</p>');
    }

    /* ---------- Arena ---------- */
    function arenaH() {
      const S = X.S(), a = S.sv.arena; bonecos = []; if (!A.pronta(S)) return '<div class="vazioA"><canvas width="240" height="220" data-bon="B2"></canvas><b>A Arena abre com 2 comandos treinados</b><p>Aqui o Celo enfrenta outro Celo, movido pelo computador. Os dois recebem a mesma pergunta, só de comandos que você já treinou.</p><button class="bt ouro" data-vai="treino">Ir para o treino</button></div>';
      const alvo = a.pos >= A.RIVAIS.length ? A.SOMBRA : A.RIVAIS[a.pos], n = A.RIVAIS.length + 1, eu = { eu: 1, nome: "Você", p: CA1.poder(S), t: A.reacao(S), lug: a.pos };
      const L = A.RIVAIS.map((r, i) => ({ r, i, nome: A.nome(r), p: r.p, t: A.tempoRival(r, S), lug: i + (i >= a.pos ? 1 : 0) })).concat(eu), ord = { arena: (x, y) => y.lug - x.lug, poder: (x, y) => y.p - x.p, reacao: (x, y) => (x.t || 99) - (y.t || 99) }[ordem]; L.sort(ord);
      const pe = L.indexOf(eu) + 1; let h = '<div class="proxA"><canvas width="240" height="220" data-bon="' + alvo.id + '"></canvas><div><small>' + (alvo.sombra ? "Você passou todos" : "Seu próximo rival") + "</small><b>" + A.nome(alvo) + "</b><p>" + alvo.jeito + '</p><button class="bt ouro" data-duela="' + alvo.id + '">Duelar</button></div></div>';
      h += '<div class="segs peq">' + [["arena", "Posição"], ["poder", "Poder"], ["reacao", "Reação"]].map(([k, t]) => '<button data-ordem="' + k + '" aria-pressed="' + (k === ordem) + '">' + t + "</button>").join("") + '</div><ol class="rank">' + L.map((q, i) => { const ab = q.eu || A.aberto(S, q.i); return '<li class="' + (q.eu ? "eu" : "") + (ab ? "" : " longe") + '"><i>' + (i + 1) + "º</i>" + '<canvas width="96" height="96" data-bon="' + (q.eu ? "eu" : q.r.id) + '"></canvas><span class="n"><b>' + q.nome + "</b><small>" + (ordem === "reacao" ? (q.t ? seg(q.t) + " para responder" : "Sem tempo medido ainda") : "Poder " + curto(q.p) + (ordem === "arena" && q.t ? " · " + seg(q.t) : "")) + "</small></span>" + (q.eu ? "" : ab ? '<button class="bt quieto" data-duela="' + q.r.id + '">' + (q.i < a.pos ? "De novo" : "Duelar") + "</button>" : CAD) + "</li>"; }).join("") + '</ol><p class="notaV">Os rivais são do computador, e o nome de cada um é uma célula. Perder não tira peças, moedas nem posição.</p>'; void pe; void n; return h;
    }

    const SEGS = { equipar: [["armas", "Equipamento"], ["visual", "Visual"]], progresso: [["comandos", "Comandos"], ["numeros", "Números"], ["missoes", "Missões"]] }, html = { armas: equipamento, visual, comandos, numeros, arena: arenaH };
    /* depois que o html entrou na página: liga os canvas */
    function monta(raiz, sub) { vit = null; const v = raiz.querySelector("#vit"), C = X.cena(); if (v) { vit = C.criaBoneco(vestindo()); vit.cv = v; v.onclick = () => C.golpeia(vit, true); C.bonecoEm(v, vit, .016, { alto: 174 }); }
      raiz.querySelectorAll("canvas[data-bon]").forEach((c) => { const id = c.dataset.bon, r = id === "sombra" ? A.SOMBRA : A.RIVAIS.find((q) => q.id === id), g = c.width > 100, B = C.criaBoneco(id === "eu" ? X.S().sv : A.roupa(r, X.S().sv)); B.vira = g; if (r && g) B.cara = "determinado"; B.cv = c; C.bonecoEm(c, B, .016, { alto: g ? 164 : 152, relogio: false }); if (g) bonecos.push(B); }); void sub; }
    function quadro(dt) { if (vit && vit.cv.isConnected) X.cena().bonecoEm(vit.cv, vit, dt, { alto: 174 }); bonecos.forEach((B) => { if (B.cv.isConnected) X.cena().bonecoEm(B.cv, B, dt, { alto: 164, relogio: !vit }); }); }
    /* true se o toque era de uma destas telas */
    function clique(b) {
      const S = X.S(), sv = S.sv, d = b.dataset; recado = "";
      if (d.slot) { slot = d.slot; prova = null; X.som("toque"); X.pinta(); }
      else if (d.prova) { const e = sv.equip[slot]; prova = e && e.familia === d.prova ? null : d.prova; X.som("toque"); X.pinta(); if (slot === "arma") veste(true); }
      else if (d.usa) { CA1.equipar(S, d.usa); prova = null; if (sv.visual[slot]) sv.visual[slot] = ""; X.agiu(); X.pinta(); veste(slot === "arma"); }
      else if (d.larga !== undefined) { prova = null; X.som("toque"); X.pinta(); }
      else if (d.forja) { const ok = d.forja === "tudo" ? CA1.forjarTudo(S) : CA1.forjar(S, d.forja); if (ok) { X.agiu(); X.pinta(); if (vit) vit.c.brilho = .8; } else X.som("tique"); }
      else if (d.look) { const [t, k] = d.look.split(":"); if (!livre(t, k)) { recado = FALTA[t](LIB[t][k]); X.som("tique"); } else { sv.visual[t] = k; X.som("equipa"); X.agiu(); } X.pinta(); if (t === "rastro" && livre(t, k)) X.cena().golpeia(vit, true); }
      else if (d.sv) { slotV = d.sv; X.som("toque"); X.pinta(); }
      else if (d.lk) { const [f, r] = d.lk.split(":"), it = sv.equip[slotV]; sv.visual[slotV] = it && it.familia === f && it.rar === +r ? "" : { familia: f, rar: +r }; X.som("equipa"); X.agiu(); X.pinta(); }
      else if (d.ordem) { ordem = d.ordem; X.som("toque"); X.pinta(); } else if (d.duela) X.duela(d.duela === "sombra" ? A.SOMBRA : A.RIVAIS.find((r) => r.id === d.duela)); else if (d.vai) X.irAba(d.vai); else return false; return true;
    }
    return { SEGS, html, monta, quadro, clique, limpa: () => { prova = null; recado = ""; }, novidades: () => { const f = feito(); return f.cor + "," + f.capa + "," + f.rastro; }, runas, licoes };
  };
})();
