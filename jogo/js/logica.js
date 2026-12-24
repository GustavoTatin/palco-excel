/* Cavaleiro A1: regras do jogo, sem nada de tela.
   passo(S, dt) anda o mundo e devolve a lista de eventos que a cena e o som transformam em espetáculo.
   Quando o jogo precisa do jogador, S.espera diz o quê (golpe, bau, cartas, fim, queda, vitoria). */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};

  /* ---------- tabelas ---------- */
  const RARIDADES = [
    { nome: "Comum", mult: 1 }, { nome: "Raro", mult: 1.3 }, { nome: "Épico", mult: 1.7 }, { nome: "Lendário", mult: 2.25 }
  ];
  const FAMILIAS = {
    espada:          { slot: "arma",     nome: "Espada da SOMA",      poder: "Cada golpe soma 15% ao próximo. O 5º solta tudo em todos por perto." },
    martelo:         { slot: "arma",     nome: "Martelo do Cifrão",   poder: "Golpe lento e pesado. Tem 40% de chance de travar o monstro no lugar." },
    arco:            { slot: "arma",     nome: "Arco do PROCV",       poder: "Atira de longe e sempre encontra o alvo, até fantasma." },
    escudo_se:       { slot: "escudo",   nome: "Escudo do SE",        poder: "SE o golpe for forte, corta pela metade. SENÃO, devolve o dano." },
    escudo_seerro:   { slot: "escudo",   nome: "Escudo do SEERRO",    poder: "Uma vez por fase, troca a queda do Celo por 40% de vida." },
    elmo_maximo:     { slot: "elmo",     nome: "Elmo do MÁXIMO",      poder: "Sorteia o dano duas vezes e fica com o maior." },
    elmo_minimo:     { slot: "elmo",     nome: "Elmo do MÍNIMO",      poder: "Sorteia o dano recebido duas vezes e fica com o menor." },
    armadura_contse: { slot: "armadura", nome: "Armadura do CONT.SE", poder: "Conta cada monstro derrotado e cura 4% da vida." },
    armadura_somase: { slot: "armadura", nome: "Armadura do SOMASE",  poder: "Soma 60% de moedas SE o último golpe for crítico." }
  };
  const SLOTS = ["arma", "escudo", "elmo", "armadura"];
  const SLOT_NOME = { arma: "Arma", escudo: "Escudo", elmo: "Elmo", armadura: "Armadura" };

  const CARTAS = {
    autosoma:   { nome: "AutoSoma",                txt: ["+15% de ataque", "+30% de ataque", "+50% de ataque"], ic: "Σ" },
    alca:       { nome: "Preenchimento automático", txt: ["15% de chance de repetir o golpe", "28% de chance de repetir o golpe", "40% de chance de repetir o golpe"], ic: "alca" },
    congelar:   { nome: "Congelar painéis",        txt: ["O 1º de cada grupo começa congelado", "Congelados por mais tempo", "O grupo inteiro começa congelado"], ic: "gelo" },
    condicional:{ nome: "Formatação condicional",  txt: ["Monstro com menos de 35% de vida leva +50%", "Com menos de 45% de vida leva +75%", "Com menos de 55% de vida leva +100%"], ic: "cor" },
    filtro:     { nome: "Filtro",                  txt: ["12% de chance de sumir com um monstro ao chegar", "20% de chance de filtrar o monstro", "28% de chance de filtrar o monstro"], ic: "filtro" },
    ctrlz:      { nome: "Ctrl+Z",                  txt: ["Desfaz uma queda por fase", "Desfaz uma queda e volta com vida cheia", "Desfaz duas quedas por fase"], ic: "volta" },
    classificar:{ nome: "Classificar do maior",    txt: ["+25% de dano nos guardiões", "+50% de dano nos guardiões", "+80% de dano nos guardiões"], ic: "ordem" },
    validacao:  { nome: "Validação de dados",      txt: ["Nenhum golpe tira mais de 18% da vida", "Nenhum golpe tira mais de 13% da vida", "Nenhum golpe tira mais de 9% da vida"], ic: "ok" },
    localizar:  { nome: "Localizar tudo",          txt: ["+25% de moedas", "+50% de moedas", "+80% de moedas"], ic: "lupa" },
    grafico:    { nome: "Gráfico em alta",         txt: ["+15% de vida", "+30% de vida", "+50% de vida"], ic: "graf" },
    macro:      { nome: "Macro",                   txt: ["A cada 9 s, um giro acerta todos", "O giro acerta mais forte", "O giro sai a cada 6 s"], ic: "macro" },
    esquerda:   { nome: "Texto para colunas",      txt: ["Seus golpes espirram 25% nos vizinhos", "Espirram 40% nos vizinhos", "Espirram 60% nos vizinhos"], ic: "col" }
  };

  const MONSTROS = {
    gosma:    { nome: "Gosma",    erro: "#N/D",     vida: 1.0, atk: .8,  cad: 1.7, vel: 46, larg: 76, alt: 80, passo: 1, licao: "Não disponível: o que você procurou não está na lista. Confira se está escrito igual.", jeito: "Procura o Celo e às vezes não encontra." },
    morcego:  { nome: "Morcego",  erro: "#VALOR!",  vida: .7,  atk: .65, cad: 1.1, vel: 92, larg: 66, voa: 62, licao: "Tipo errado: a conta recebeu texto onde esperava número.", jeito: "Rápido e fraquinho, ataca voando." },
    ogro:     { nome: "Ogro",     erro: "######",   vida: 1.9, atk: 1.35,cad: 2.3, vel: 30, larg: 80, alt: 108, passo: 1, licao: "Não é erro de conta: o número não coube. Alargue a coluna.", jeito: "Espremido no barril, aguenta os 3 primeiros golpes." },
    diabrete: { nome: "Diabrete", erro: "#DIV/0!",  vida: 1.1, atk: 1.0, cad: 1.5, vel: 60, larg: 70, licao: "Divisão por zero ou por célula vazia. Conserte o divisor.", jeito: "Na metade da vida, se divide em dois." },
    fantasma: { nome: "Fantasma", erro: "#NOME?",   vida: 1.15,atk: 1.0, cad: 1.8, vel: 48, larg: 68, alt: 84, passo: 1, voa: 14, licao: "O Excel não reconheceu um nome: função escrita errada ou texto sem aspas.", jeito: "Cada terceiro golpe passa direto por ele." },
    bruxa:    { nome: "Bruxa",    erro: "Circular", vida: 1.4, atk: 1.1, cad: 2.0, vel: 40, larg: 84, alt: 104, passo: 1, voa: 8, licao: "Referência circular: a fórmula usa a própria célula onde está.", jeito: "Gira em círculo e se cura sem parar." },
    centolinha: { nome: "Centolinha", erro: "", vida: 1.2, atk: .9, cad: 1.7, vel: 42, larg: 150, esc: .82, alt: 80, passo: 1, licao: "Uma lista comprida, com um vão no meio. Ctrl + seta corre até a borda.", jeito: "Quando você acerta, ela se junta de novo." },
    oca:      { nome: "Boca Oca",  erro: "",     vida: 1.15, atk: 1.0, cad: 1.6, vel: 50, larg: 92, alt: 88, passo: 1, licao: "Uma célula vazia no meio dos dados. O salto para nela.", jeito: "Vazia por dentro, até ganhar uma flor." },
    placa:    { nome: "Placa Trocada", erro: "", vida: 1.0, atk: .9,  cad: 1.5, vel: 56, larg: 82, alt: 106, passo: 1, licao: "O endereço está ao contrário. Primeiro a coluna, depois a linha.", jeito: "Diz 3B quando queria dizer B3." },
    guarda:   { nome: "Guarda-Abas", erro: "",   vida: 1.5, atk: 1.15, cad: 1.9, vel: 38, larg: 92, alt: 92, passo: 1, licao: "O dado existe, mas mora em outra aba ou longe da vista.", jeito: "Fecha a boca quando você acha o que ele escondia." },
    trocaletra: { nome: "Trocaletra", erro: "", vida: 1.05, atk: 1.0, cad: 1.5, vel: 54, larg: 88, alt: 90, passo: 1, licao: "Uma letra errada, às vezes em muitas células. F2 conserta uma, Ctrl + U conserta todas.", jeito: "Troca as letras de lugar quando ninguém olha." },
    repeteco: { nome: "Repeteco", erro: "",      vida: 1.1, atk: 1.0, cad: 1.5, vel: 56, larg: 84, alt: 90, passo: 1, licao: "O mesmo texto em muitas células. Selecione, escreva uma vez e use Ctrl + Enter.", jeito: "Carimba a mesma coisa sem parar." },
    senta:    { nome: "Senta-em-Cima", erro: "", vida: 1.7, atk: 1.25, cad: 2.1, vel: 32, larg: 100, alt: 96, passo: 1, licao: "Colar escreve por cima de quem estava lá. Inserir Recortadas abre espaço.", jeito: "Senta no lugar dos outros e pergunta depois." },
    risquinho: { nome: "Risquinho", erro: "",    vida: 1.0, atk: .9, cad: 1.5, vel: 52, larg: 90, alt: 88, passo: 1, licao: "Os riscos cinzas são da tela, não do texto. O menu Exibir liga e desliga.", jeito: "Tece linhas cinzas em tudo que vê." },
    meio:     { nome: "Meio-a-Meio", erro: "",   vida: 1.05, atk: 1.0, cad: 1.5, vel: 52, larg: 84, alt: 98, passo: 1, licao: "Células separadas: Ctrl + clique junta as duas sem pegar o meio.", jeito: "As duas metades nunca andam juntas." },
    torre:    { nome: "Torre Torta", erro: "",   vida: 1.6, atk: 1.2, cad: 2.2, vel: 26, larg: 128, alt: 168, passo: 1, licao: "Mistura os comandos do bloco 2.", jeito: "Foi feita empilhando planilha em cima de planilha." },
    senhor:   { nome: "Senhor do Labirinto", erro: "", vida: 1.6, atk: 1.2, cad: 2.2, vel: 28, larg: 128, esc: .74, alt: 150, passo: 1, licao: "Mistura todos os comandos do bloco.", jeito: "Não diz qual comando usar." },
    dragao:   { nome: "Dragão",   erro: "#REF!",    vida: 1.0, atk: 1.6, cad: 2.6, vel: 22, larg: 176, licao: "Referência perdida: apagaram a célula que a fórmula usava. Ctrl+Z traz de volta.", jeito: "Ficou furioso porque perdeu a sua referência." }
  };

  const FASES = [
    { nome: "Clareira A1",            reg: 0, m: ["gosma"], g: "gosma",    gn: "Rei Gosma" },
    { nome: "Trilha dos Morcegos",    reg: 0, m: ["gosma", "morcego"], g: "morcego",  gn: "Morcego-Mor" },
    { nome: "Neblina Velha",          reg: 0, m: ["morcego", "fantasma", "gosma"], g: "fantasma", gn: "Fantasma sem Crachá" },
    { nome: "Ponte Estreita",         reg: 0, m: ["ogro", "gosma", "morcego"], g: "ogro",     gn: "Ogro Espremido" },
    { nome: "Feira da Vila",          reg: 1, m: ["diabrete", "gosma"], g: "diabrete", gn: "Diabrete Zero" },
    { nome: "Estrada do Moinho",      reg: 1, m: ["ogro", "diabrete", "morcego"], g: "gosma",    gn: "Rainha Gosma" },
    { nome: "Rua dos Sinos",          reg: 1, m: ["fantasma", "diabrete"], g: "fantasma", gn: "Fantasma do Sino" },
    { nome: "Caldeirão do Círculo",   reg: 1, m: ["bruxa", "morcego", "diabrete"], g: "bruxa",    gn: "Bruxa do Círculo" },
    { nome: "Portão do Castelo",      reg: 2, m: ["ogro", "morcego", "fantasma"], g: "morcego",  gn: "Barão Morcego" },
    { nome: "Corredor das Tochas",    reg: 2, m: ["diabrete", "bruxa", "gosma"], g: "diabrete", gn: "Divisor Real" },
    { nome: "Alto da Muralha",        reg: 2, m: ["fantasma", "ogro", "bruxa"], g: "ogro",     gn: "Ogro da Muralha" },
    { nome: "Covil do Dragão",        reg: 3, m: ["diabrete", "morcego"], g: "dragao",   gn: "Dragão #REF!" }
  ];
  const REGIOES = ["Bosque das Fórmulas", "Vila dos Cálculos", "Castelo da Lógica", "Covil do Dragão"];
  const TOTAL = FASES.length;

  const MISSOES = [
    { id: "m30",    nome: "Derrote 30 monstros",             meta: 30,  cont: "mortes",   ouro: 120 },
    { id: "m200",   nome: "Derrote 200 monstros",            meta: 200, cont: "mortes",   ouro: 1500 },
    { id: "g5",     nome: "Acerte 5 golpes decisivos",       meta: 5,   cont: "acertos",  ouro: 250 },
    { id: "g20",    nome: "Acerte 20 golpes decisivos",      meta: 20,  cont: "acertos",  ouro: 2500 },
    { id: "s4",     nome: "Acerte 4 seguidos",               meta: 4,   cont: "melhorSeq",ouro: 600 },
    { id: "r5",     nome: "Faça 5 golpes de mestre",         meta: 5,   cont: "rapidos",  ouro: 700 },
    { id: "f10",    nome: "Melhore 10 vezes na forja",       meta: 10,  cont: "forjas",   ouro: 400 },
    { id: "c5",     nome: "Encontre 5 equipamentos diferentes", meta: 5, cont: "familias", ouro: 500 },
    { id: "c9",     nome: "Encontre os 9 equipamentos",      meta: 9,   cont: "familias", ouro: 3000 },
    { id: "e1",     nome: "Ache um equipamento épico",       meta: 2,   cont: "melhorRar",ouro: 900 },
    { id: "d6",     nome: "Domine 6 conceitos no grimório",  meta: 6,   cont: "dominados",ouro: 2000 },
    { id: "d1",     nome: "Devolva a referência do dragão",  meta: 1,   cont: "dragoes",  ouro: 5000 }
  ];

  /* ---------- sorteio com semente (mulberry32) ---------- */
  function semente(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- progresso salvo ---------- */
  function saveNovo() {
    return { v: 1, fase: 0, jornada: 1, moedas: 0, nv: 1, xp: 0, album: {}, rapida: { i: 0, v: 0 }, dias: 0, dia: "", encontro: 0, furia: 0, colecao: {}, equip: { arma: null, escudo: null, elmo: null, armadura: null }, travado: {},
      forja: { arma: 0, escudo: 0, elmo: 0, armadura: 0 }, cartas: {}, comp: { coruja: false, filhote: false }, conceitos: {}, revisar: [], recentes: [],
      cont: { mortes: 0, acertos: 0, erros: 0, seq: 0, melhorSeq: 0, rapidos: 0, forjas: 0, familias: 0, melhorRar: 0, dominados: 0, dragoes: 0 },
      missoes: {}, vistos: {}, visual: { cor: "verde" }, arena: { pos: 0, v: 0, d: 0, sombra: 0, n: 0 }, modo: "bloco", bloco: { id: "E01", fase: 0, maior: 0, dom: {}, voltar: [], estr: {}, rec: [], lic: {}, fim: 0, avisado: 0 }, blocos: {}, visto: Date.now(), maiorFase: 0, coragem: 0, auto: { equipar: true, carta: true, forja: false } };
  }
  function juntar(base, s) { // aceita save antigo sem quebrar
    if (!s || typeof s !== "object" || s.v !== 1) return base;
    for (const k in base) if (s[k] !== undefined && s[k] !== null && typeof s[k] === typeof base[k])
      base[k] = (typeof base[k] === "object" && !Array.isArray(base[k])) ? Object.assign(base[k], s[k]) : s[k];
    base.fase = Math.max(0, Math.min(TOTAL - 1, base.fase | 0)); if (CA1.BLOCOS) { const B = CA1.BLOCOS.find((b) => b.id === base.bloco.id) || CA1.BLOCOS[0]; base.bloco.id = B.id; base.bloco.fase = Math.max(0, Math.min(B.fases.length - 1, base.bloco.fase | 0)); base.bloco.maior = Math.max(base.bloco.fase, Math.min(B.fases.length - 1, base.bloco.maior | 0)); } return base;
  }

  /* ---------- números ---------- */
  const noBloco = (S) => S.sv.modo === "bloco" && !!CA1.BLOCOS, blocoDe = (S) => CA1.BLOCOS.find((b) => b.id === S.sv.bloco.id) || CA1.BLOCOS[0];
  /* um bloco novo soma os comandos e as situações dos anteriores: é de lá que sai a revisão. "proprios" são os que ele ensina */
  (CA1.BLOCOS || []).forEach((B, i, T) => { B.proprios = Object.keys(B.comandos); if (i) { B.comandos = Object.assign({}, T[i - 1].comandos, B.comandos); B.situacoes = Object.assign({}, T[i - 1].situacoes, B.situacoes); } });
  const tudo = () => CA1.BLOCOS[CA1.BLOCOS.length - 1], nBloco = (id) => CA1.BLOCOS.findIndex((b) => b.id === id) + 1, licaoDe = (id) => { for (const k in CA1.ROTEIROS || {}) { const q = CA1.ROTEIROS[k].comandos.find((c) => c.id === id); if (q) return q; } return null; };
  /* cada bloco guarda sua fase, estrelas e vitórias. O que a pessoa sabe (dom, lic, voltar) é um só para todos */
  const DOBLOCO = ["fase", "maior", "estr", "fim"], noSave = (sv, id) => sv.bloco.id === id ? sv.bloco : (sv.blocos && sv.blocos[id]) || { fase: 0, maior: 0, estr: {}, fim: 0 };
  const fasesVencidas = (sv) => CA1.BLOCOS.reduce((n, B) => n + Object.keys(noSave(sv, B.id).estr || {}).length, 0);
  function poeBloco(S, id) { const b = S.sv.bloco; if (b.id === id || !nBloco(id)) return; const g = {}; DOBLOCO.forEach((k) => { g[k] = b[k]; }); S.sv.blocos = Object.assign({}, S.sv.blocos, { [b.id]: g }); const n = noSave(S.sv, id); DOBLOCO.forEach((k) => { b[k] = k === "estr" ? Object.assign({}, n[k]) : n[k] || 0; }); b.id = id; }
  /* fase global: no bloco, os monstros pequenos acompanham a força que a pessoa já tinha */
  /* do bloco 2 em diante eles crescem mais devagar: quem não melhora as peças também chega ao fim */
  const fgB = (S) => { const m = Math.max(S.sv.bloco.fase, S.sv.maiorFase - 1); return nBloco(S.sv.bloco.id) > 1 && m > 6 ? 6 + Math.floor(Math.min(8, m - 6) * .45 + Math.max(0, m - 14) * .15) : m; };
  const fg = (S) => noBloco(S) ? fgB(S) : (S.sv.jornada - 1) * TOTAL + S.sv.fase;
  /* a fase em que a pessoa está, seja do bloco ou da jornada de revisão */
  function faseDe(S) { if (!noBloco(S)) { const F = FASES[S.sv.fase]; return { nome: F.nome, reg: F.reg, m: F.m, g: F.g, gn: F.gn, n: S.sv.fase, total: TOTAL }; } const B = blocoDe(S), F = B.fases[S.sv.bloco.fase]; return { nome: F.nome, reg: F.reg, lugar: F.lugar, m: F.bichos, g: F.chefe.bicho, gn: F.chefe.nome, n: S.sv.bloco.fase, total: B.fases.length, parte: F.parte, bloco: B, F }; }
  const esc = (S, r) => Math.pow(r, fg(S));
  const carta = (S, id) => S.sv.cartas[id] || 0;
  function atributos(S) {
    const sv = S.sv, e = sv.equip, f = (sl) => e[sl] ? e[sl].forca * multForja(sv.forja[sl]) : 0;
    const vit = (8 + 2.2 * (sv.nv - 1) + f("arma")) * (1 + [0, .15, .3, .5][carta(S, "autosoma")]) * (1 + .15 * sv.coragem);
    const vida = (100 + 13 * (sv.nv - 1) + f("elmo") * 2.2 + f("armadura") * 5) * (1 + [0, .15, .3, .5][carta(S, "grafico")]);
    return { atk: vit, vida: Math.round(vida), def: f("escudo") + f("armadura") * .35, crit: .1 + (sv.nv - 1) * .003 };
  }
  /* a cada 5 melhorias, um salto: a peça brilha mais e ganha 25% de uma vez */
  function multForja(n) { return (1 + .1 * n) * Math.pow(1.25, Math.floor(n / 5)); }
  const poder = (S) => { const a = atributos(S); return Math.round(a.atk * 4 + a.vida * .6 + a.def * 3); };
  const custoForja = (S, sl) => Math.round(16 * Math.pow(1.235, S.sv.forja[sl]));
  const xpPara = (nv) => Math.round(34 * Math.pow(1.24, nv - 1));
  const arma = (S) => S.sv.equip.arma ? S.sv.equip.arma.familia : "punho";
  const JEITO = { punho: { vel: 1.7, dano: .85, alc: 64, bate: .15, emp: 60 }, espada: { vel: 1.75, dano: .8, alc: 78, bate: .17, emp: 70 }, martelo: { vel: 1.05, dano: 1.4, alc: 80, bate: .3, emp: 190 }, arco: { vel: 1.55, dano: .82, alc: 225, bate: .2, emp: 40 } };

  /* ---------- montar o jogo ---------- */
  function novoJogo(sem, save) {
    const S = { rng: semente(sem === undefined ? (Date.now() ^ (Math.random() * 1e9)) | 0 : sem), sv: juntar(saveNovo(), save), ev: [], t: 0, espera: null, prox: 1 };
    iniciarFase(S); return S;
  }
  function iniciarFase(S) {
    const F = faseDe(S), r = S.rng; S.folego = 0; S.errosF = 0; S.ajudasF = 0; S.x = 0; S.v = 0; S.pausa = 0; S.combo = 0; S.comboT = 0; S.furiaT = 0; S.prontaT = 0; S.toqueT = 0; S.briga = false; S.fonte = null; S.pedra = null; S.obs = []; S.pulo = null; S.ini = []; S.fundo = 0; S.comboSoma = 0; S.macroT = 5; S.compT = 2; S.caiu = 0; S.seerro = false; S.desfez = 0; S.ganhos = { moedas: 0, itens: [], xp: 0 };
    S.estado = "anda"; S.tAtk = .3; S.golpe = null; S.vida = atributos(S).vida; S.vidaMax = S.vida; S.bau = null; S.guardiao = null; S.fimT = 0; S.perfeito = true;
    /* roteiro da fase: grupos curtos, um prêmio no meio, fonte de vida e guardião no fim */
    if (noBloco(S)) { roteiroBloco(S, F); return; }
    S.roteiro = []; const g0 = fg(S); let x = 300; const g = S.sv.fase === TOTAL - 1 ? 3 : g0 === 0 ? 3 : g0 < 3 ? 4 : 5;
    if (g0 === 0 && !S.sv.equip.arma) { S.roteiro.push({ x: 190, tipo: "pedra" }); x = 470; } // a espada na pedra: o 1º prêmio vem antes do 1º monstro
    for (let i = 0; i < g; i++) {
      const n = Math.min(4, 2 + (i > 1) + (r() < .3 + .03 * g0 ? 1 : 0)) - (g0 === 0 && i === 0 ? 1 : 0);
      S.roteiro.push({ x, tipo: "grupo", l: Array.from({ length: n }, (_, k) => F.m[(i + k + Math.floor(r() * 2)) % F.m.length]) }); x += 300;
      if (i === 1) { S.roteiro.push({ x: x - 40, tipo: "bau", trancado: S.sv.fase % 2 === 1 }); x += 200; }
    }
    S.roteiro.push({ x: x - 40, tipo: "fonte" }); x += 170;
    S.roteiro.push({ x, tipo: "guardiao" }); S.total = x; S.passoR = 0;
    S.ev.push({ e: "fase", fase: S.sv.fase, reg: F.reg });
  }
  /* fase do bloco: entre um escudo e outro, uma luta curta que anda sozinha. O escudo só cai com o comando certo */
  /* coisas no caminho, conforme o lugar: umas o Celo quebra, outras ele pula */
  const OBST = [["barril", "cerca", "caixote", "cogumelo"], ["caixote", "cerca", "barril", "pedra"], ["barril", "lapide", "caixote", "pedra"], ["barril", "pedra", "caixote", "lapide"], ["barril", "cogumelo", "caixote", "arbusto"], ["feno", "cerca", "barril", "cogumelo"], ["livros", "cogumelo", "caixote", "cerca"], ["barril", "pedra", "caixote", "cerca"], ["caixote", "pedra", "barril", "cerca"], ["barril", "arbusto", "caixote", "pedra"]], QUEBRA = { barril: 1, caixote: 1, feno: 1, livros: 1 };
  function roteiroBloco(S, F) {
    const b = S.sv.bloco, r = S.rng, L = F.F.lutas.map((q) => q.slice()), vem = b.voltar.filter((v) => !F.F.novos.includes(v.cmd)).slice(0, 2); vem.forEach((v, i) => { L.splice(Math.min(L.length, 2 + i * 2), 0, [v.cmd, "*", 1, "volta"]); });
    let x = 260; S.roteiro = []; if (!S.sv.equip.arma) { S.roteiro.push({ x: 170, tipo: "pedra" }); x = 430; }
    L.forEach((q, i) => { const n = i ? 1 + (r() < .55 ? 1 : 0) : 1; S.roteiro.push({ x, tipo: "grupo", l: Array.from({ length: n }, (_, k) => F.m[(i + k) % F.m.length]) }); x += 230; S.roteiro.push({ x, tipo: "escudo", q }); x += 250; if (i === Math.floor(L.length / 2) - 1) { S.roteiro.push({ x, tipo: "bau", trancado: false }); x += 200; } else if (i < L.length - 1) { const O = OBST[F.lugar || F.reg || 0] || OBST[0], k = O[(S.sv.bloco.fase + i) % O.length]; S.roteiro.push({ x: x + 34, tipo: "obst", k, q: !!QUEBRA[k] }); x += QUEBRA[k] ? 130 : 190; } });
    S.roteiro.push({ x: x - 30, tipo: "fonte" }); x += 170; S.roteiro.push({ x, tipo: "guardiao" }); S.total = x; S.passoR = 0; S.ev.push({ e: "fase", fase: S.sv.bloco.fase, reg: F.reg });
  }
  function criar(S, tipo, x, op) {
    const m = MONSTROS[tipo], v = 54 * esc(S, 1.285) * m.vida * (fg(S) ? 1 : .6), a = 30 * esc(S, 1.292) * m.atk * (fg(S) ? 1 : .4) * Math.pow(.8, S.folego || 0);
    const o = Object.assign({ id: S.prox++, tipo, x, y: m.voa || 0, vida: v, vidaMax: v, atk: a, cad: m.cad, t: .15 + S.rng() * .5, est: "anda", te: 0, kx: 0, v: 0, pas: S.rng() * 6, larg: m.larg, escala: 1, golpes: 0, casca: tipo === "ogro" ? 3 : 0, trava: 0, cura: 2.2 }, op || {}); if (m.esc) { o.escala *= m.esc; o.larg *= m.esc; }
    if (!S.sv.vistos[tipo]) { S.sv.vistos[tipo] = 1; S.ev.push({ e: "novoMonstro", tipo }); }
    S.ini.push(o); return o;
  }

  /* ---------- um passo do mundo ---------- */
  const VMAX = 138, FREIO = 520;
  function passo(S, dt) {
    if (S.espera) return tira(S);
    S.t += dt; const r = S.rng, A = atributos(S), furia = S.furiaT > 0;
    if (A.vida !== S.vidaMax) { S.vida = Math.min(A.vida, S.vida * A.vida / S.vidaMax); S.vidaMax = A.vida; }
    if (furia) { S.furiaT -= dt; if (S.furiaT <= 0) S.ev.push({ e: "furiaFim" }); }
    if (S.combo) { S.comboT -= dt; if (S.comboT <= 0) { S.combo = 0; S.ev.push({ e: "comboFim" }); } }
    if (S.toqueT > 0) S.toqueT -= dt;
    /* chegada de grupos */
    const F0 = faseDe(S); while (S.passoR < S.roteiro.length && S.x > S.roteiro[S.passoR].x - 520) {
      const p = S.roteiro[S.passoR++];
      if (p.tipo === "grupo") { let x = p.x + 120; p.l.forEach((t, k) => {
        x += MONSTROS[t].larg * .5; const o = criar(S, t, x); x += MONSTROS[t].larg * .5 + 14; const c = carta(S, "congelar");
        if (c === 3 || (c && k === 0)) o.trava = c === 1 ? 2.4 : 3.4;
        const q = [0, .12, .2, .28][carta(S, "filtro")]; if (q && r() < q) o.filtrar = true;
      }); }
      else if (p.tipo === "escudo") { const C = F0.bloco.comandos[p.q[0]], rod = S.rodaV || (S.rodaV = {}), nv = [[C.bicho, C.vilao]].concat(C.outros || []), V = nv[(rod[p.q[0]] = (rod[p.q[0]] === undefined ? 0 : rod[p.q[0]] + 1)) % nv.length], o = criar(S, V[0], p.x + 190, { escudo: true, q: p.q, escala: 1.22, nome: F0.F.semNome ? "Escudo sem marca" : V[1], casca: 0, tE: 0 }); o.larg *= 1.18; o.vida = o.vidaMax *= 2; }
      else if (p.tipo === "bau") S.bau = { x: p.x, trancado: p.trancado, aberto: false, sorte: S.rng() }, S.bau.cor = p.trancado ? 2 : S.bau.sorte < .22 + .02 * S.sv.fase ? 1 : 0; /* a cor do baú já conta o que vem dentro */
      else if (p.tipo === "fonte") S.fonte = { x: p.x, usada: false };
      else if (p.tipo === "obst") S.obs.push({ x: p.x, k: p.k, q: p.q, fim: 0, pego: 0 });
      else if (p.tipo === "pedra") S.pedra = { x: p.x, usada: false };
      else {
        const F = F0, drag = F.g === "dragao";
        const o = criar(S, F.g, p.x + 190, { guard: true, nome: F.gn, escala: drag ? 1 : 1.62, rodadas: drag ? 3 : 1, feitas: 0 });
        o.vida = o.vidaMax = o.vidaMax * (drag ? 14 : 6.4 / Math.sqrt(MONSTROS[F.g].vida)); o.atk *= drag ? 1.3 : 1.45; o.larg *= drag ? 1 : 1.6; S.guardiao = o; S.tGuard = 0; if (F.F) { o.escudo = true; o.lista = F.F.chefe.rodadas; o.rodadas = o.lista.length; o.casca = 0; o.tE = -.6; }
        S.ev.push({ e: "guardiao", id: o.id, nome: F.gn, tipo: F.g });
      }
    }
    if (S.pausa > 0) { S.pausa -= dt; S.estado = "olha"; S.v = Math.max(0, S.v - FREIO * dt); S.x += S.v * dt; if (S.pausa <= 0 && S.depois) { const f = S.depois; S.depois = null; f(); } return tira(S); }
    /* alvo */
    const J = JEITO[arma(S)], vivos = S.ini.filter((o) => o.est !== "morto"); let alvo = null, perto = 1e9;
    for (const o of vivos) { const d = o.x - o.larg / 2 - S.x; if (d < perto) { perto = d; alvo = o; } }
    if (alvo && arma(S) === "arco") for (const o of vivos) { const d = o.x - o.larg / 2 - S.x; if (d < J.alc && o.vida < alvo.vida && !o.guard) alvo = o; }
    /* coisas no caminho: a pedra da espada, o baú e a fonte */
    if (S.pedra && !S.pedra.usada && S.x > S.pedra.x - 62) { S.pedra.usada = true; S.pausa = 1.5; S.ev.push({ e: "tiraEspada", x: S.pedra.x }); S.depois = () => { const it = gerarItem(S, 0, "espada"); receber(S, it, S.pedra.x, true); S.ev.push({ e: "pedraSome", x: S.pedra.x }); S.pedra = null; S.pausa = .7; }; return tira(S); }
    if (S.bau && !S.bau.aberto && S.x > S.bau.x - 84 && perto > J.alc) {
      S.bau.aberto = true;
      if (S.bau.trancado) { S.espera = { tipo: "bau", pergunta: sortear(S), tentativa: 0 }; S.ev.push({ e: "bauTrancado" }); } else abrirBau(S, 0);
      return tira(S);
    }
    if (S.fonte && !S.fonte.usada && S.x > S.fonte.x - 30) { S.fonte.usada = true; const falta = 1 - S.vida / S.vidaMax; curar(S, .4); S.ev.push({ e: "fonte", x: S.fonte.x, cura: falta > .02 }); }
    /* andar ou bater: arranca e freia com peso, e só para quando a arma alcança */
    const folga = S.briga ? 30 : 0, lutando = !!alvo && perto <= J.alc + folga && !S.pulo; S.briga = lutando;
    S.obs = S.obs.filter((o) => o.x > S.x - 420); const ob = S.obs.find((o) => !o.fim), poeMoeda = 1.6 * esc(S, 1.2);
    if (ob && !S.pulo && !ob.q && S.v > 20 && S.x > ob.x - 64) { ob.fim = 1; const alto = ob.k === "cogumelo"; S.pulo = { t: 0, d: alto ? .84 : .62, x0: S.x, x1: ob.x + (alto ? 84 : 66), alto, ob }; S.golpe = null; S.ev.push({ e: "pula", x: ob.x, alto }); }
    if (ob && ob.q && !S.golpe && !lutando && S.x > ob.x - 66) { const b = J.bate / (furia ? 1.5 : 1); S.golpe = { t: b, ob }; S.tAtk = Math.max(.2, 1 / J.vel - b); S.nGolpe = (S.nGolpe || 0) + 1; S.ev.push({ e: "prepara", arma: arma(S), bate: b, dur: 1 / J.vel, alvo: -1, n: S.nGolpe % 2, voo: 0 }); }
    if (S.pulo) { const q = S.pulo; q.t += dt; const k = Math.min(1, q.t / q.d), x = q.x0 + (q.x1 - q.x0) * k; S.v = (q.x1 - q.x0) / q.d; S.x = Math.max(S.x, x); S.estado = "anda"; const n = Math.floor(k * 6); while (q.ob.pego < Math.min(5, n)) { q.ob.pego++; const m = Math.max(1, Math.round(poeMoeda)); moedas(S, m); S.ev.push({ e: "pega", n: q.ob.pego, moedas: m }); } if (k >= 1) { S.pulo = null; S.v = VMAX; S.ev.push({ e: "pousa", alto: q.alto }); } }
    else if (S.fimT > 0) { S.fimT -= dt; S.estado = "festa"; S.v = Math.max(0, S.v - FREIO * dt); if (S.fimT <= 0) fimDeFase(S); }
    else {
      let quer = VMAX * (furia ? 1.3 : 1); const parada = Math.min(alvo ? perto - J.alc + 4 : 1e9, S.pedra && !S.pedra.usada ? S.pedra.x - 58 - S.x : 1e9, S.bau && !S.bau.aberto ? S.bau.x - 80 - S.x : 1e9, ob && ob.q ? ob.x - 54 - S.x : 1e9);
      quer = Math.min(quer, Math.sqrt(2 * FREIO * .7 * Math.max(0, parada))); if (lutando) quer = 0;
      S.v += Math.max(-FREIO * dt, Math.min((furia ? 700 : 430) * dt, quer - S.v)); if (S.v < 3 && quer < 3) S.v = 0; S.x += S.v * dt; S.estado = lutando ? "luta" : "anda";
      const vel = J.vel * (furia ? 1.75 : 1);
      if (!S.golpe) S.tAtk -= dt; if (lutando && S.tAtk <= 0 && !S.golpe) { const voo = arma(S) === "arco" ? Math.max(.05, perto / 1500) : 0, b = J.bate / (furia ? 1.5 : 1); S.golpe = { t: b + voo, alvo: alvo.id }; S.tAtk = Math.max(.06, 1 / vel - b); S.nGolpe = (S.nGolpe || 0) + 1; S.ev.push({ e: "prepara", arma: arma(S), bate: b, dur: 1 / vel, alvo: alvo.id, n: arma(S) === "espada" ? S.comboSoma : S.nGolpe, voo }); }
    }
    if (S.golpe) { S.golpe.t -= dt; if (S.golpe.t <= 0) { const g = S.golpe; S.golpe = null; if (g.ob) { g.ob.fim = 1; const m = Math.max(1, Math.round(4 * poeMoeda)); moedas(S, m); S.ev.push({ e: "quebraObj", x: g.ob.x, k: g.ob.k, moedas: m }); for (const q of S.ini) if (q.est !== "morto" && !q.guard && !q.escudo && q.x - g.ob.x < 170) { q.kx = Math.max(q.kx, 190); ferir(S, q, A.atk * .5, false, "respingo"); } return tira(S); } let o = S.ini.find((q) => q.id === g.alvo && q.est !== "morto") || alvo; if (o && o.x - o.larg / 2 - S.x > J.alc + 34) o = null; acertar(S, o, J, A); } }
    /* fúria: enche com derrotas; sai no toque ou sozinha */
    if (S.sv.furia >= 1 && !furia) { if (lutando) S.prontaT += dt; if (S.prontaT > 6) usarFuria(S); }
    /* macro e companheiros */
    const mc = carta(S, "macro"); if (mc && lutando) { S.macroT -= dt; if (S.macroT <= 0) { S.macroT = mc === 3 ? 6 : 9; S.ev.push({ e: "macro" }); for (const o of vivos) if (o.x - S.x < 260) ferir(S, o, A.atk * (mc > 1 ? 1.9 : 1.3), false, "macro"); } }
    if ((S.sv.comp.coruja || S.sv.comp.filhote) && lutando) { S.compT -= dt; if (S.compT <= 0) { S.compT = S.sv.comp.filhote && S.sv.comp.coruja ? 1.5 : 2.6; S.compV = !S.compV; const q = S.sv.comp.filhote && (S.compV || !S.sv.comp.coruja) ? "filhote" : "coruja"; S.ev.push({ e: "comp", quem: q, alvo: alvo.id }); ferir(S, alvo, A.atk * .5, false, q); } }
    /* monstros: andam em fila, empurram-se e nunca ocupam o mesmo lugar */
    vivos.sort((a, b) => a.x - b.x); let frente = S.x + 58;
    for (const o of vivos) {
      o.te += dt; if (o.est === "morto") continue; const m = MONSTROS[o.tipo], meia = o.larg / 2;
      if (o.filtrar && o.x - S.x < 260) { o.filtrar = false; S.ev.push({ e: "filtrado", id: o.id, x: o.x, y: o.y }); morrer(S, o, false); continue; }
      o.x += o.kx * dt; o.kx *= Math.exp(-dt * 8.5); if (Math.abs(o.kx) < 2) o.kx = 0;
      const livre = o.x - meia - frente, primeiro = frente === S.x + 58;
      if (o.trava > 0) o.trava -= dt;
      else {
        /* cada bicho anda do seu jeito: quem pula só avança no ar */
        const quer = livre > 3 && o.x - S.x < 460 && !o.kx ? 1 : 0; o.pas += dt * (o.tipo === "gosma" ? 6.2 : o.tipo === "diabrete" ? 8.5 : 6) * (quer || Math.sin(o.pas) > .05 && !m.voa ? 1 : 0);
        const ritmo = m.voa ? 1 : o.tipo === "ogro" || o.tipo === "dragao" || m.passo ? .75 + .5 * Math.max(0, Math.sin(o.pas * 2)) : Math.max(0, Math.sin(o.pas)) * 3.1; o.v = quer ? m.vel * ritmo * (o.guard ? .8 : 1) : 0; o.x -= Math.min(o.v * dt, Math.max(0, livre));
        o.andando = quer;
        if (primeiro && livre <= 16 && !o.carregando) {
          o.t -= dt; if (o.t <= 0 && o.est !== "ataca") { o.est = "ataca"; o.te = 0; o.t = m.bate || .36; S.ev.push({ e: "monstroPrepara", id: o.id, bate: o.t }); }
          else if (o.t <= 0) { o.est = "anda"; o.t = o.cad * (.85 + r() * .3); atacar(S, o, A); if (S.espera) return tira(S); }
        } else if (o.est === "ataca" && (o.t -= dt) <= 0) { o.est = "anda"; o.t = o.cad * .5; }
      }
      /* o que está no caminho também segura os monstros, até o Celo passar */
      if (ob && !ob.fim && o.x > ob.x) { const lim = ob.x + (ob.q ? 36 : 210) + meia; if (o.x < lim) { o.x = lim; o.andando = 0; } }
      if (o.x - meia < frente) { o.x = frente + meia; if (o.kx < 0) o.kx = 0; }
      frente = o.x + meia + 5;
      if (o.tipo === "bruxa" && !o.trava) { o.cura -= dt; if (o.cura <= 0) { o.cura = 2.4; const c = o.vidaMax * (o.guard ? .03 : .09); if (o.vida < o.vidaMax && !o.carregando) { o.vida = Math.min(o.vidaMax, o.vida + c); S.ev.push({ e: "cura", id: o.id, v: c }); } } }
    }
    for (const o of S.ini) if (o.est === "morto") { o.te += dt; o.x += o.kx * dt; o.kx *= Math.exp(-dt * 5); }
    S.ini = S.ini.filter((o) => o.est !== "morto" || o.te < 1.2);
    /* golpe decisivo */
    const g = S.guardiao;
    if (lutando && alvo.escudo && !S.golpe) { alvo.tE += dt; if (alvo.tE > .75) { alvo.tE = -1; alvo.trava = 0; alvo.est = "anda"; pedirDesafio(S, alvo); return tira(S); } }
    if (g && g.escudo) { /* o guardião do bloco só cai resolvendo as rodadas */ }
    else if (g && g.est !== "morto" && !g.carregando && lutando) {
      S.tGuard += dt; const lim = g.rodadas === 3 ? [.7, .42, .16][g.feitas] : .42;
      if (g.vida <= g.vidaMax * lim * 1.001 || (g.espera2 !== undefined && (g.espera2 -= dt) <= 0) || S.tGuard > 26) { g.carregando = 1.15; g.trava = 0; g.est = "anda"; S.golpe = null; S.ev.push({ e: "carrega", id: g.id }); }
    } else if (g && g.carregando) {
      g.carregando -= dt; if (g.carregando <= 0) { const p = g.reserva || sortear(S); g.reserva = null; S.espera = { tipo: "golpe", pergunta: p, tentativa: g.tentativa || 0, guard: g.id, rodada: g.feitas + 1, rodadas: g.rodadas }; }
    }
    return tira(S);
  }
  function usarFuria(S) { if (S.sv.furia < 1 || S.furiaT > 0 || S.espera) return false; S.sv.furia = 0; S.prontaT = 0; S.furiaT = 7; S.tAtk = 0; S.ev.push({ e: "furia" }); return true; }
  /* o dedo ajuda: tocar na cena solta uma faísca no monstro mais perto do toque */
  function tocar(S, x) {
    if (S.espera || S.pausa > 0 || S.toqueT > 0) return false; let o = null, d = 1e9; for (const q of S.ini) if (q.est !== "morto" && q.x - S.x < 430) { const k = Math.abs(q.x - x); if (k < d) { d = k; o = q; } }
    if (!o || d > 150) return false; S.toqueT = .11; ferir(S, o, atributos(S).atk * .22, false, "toque"); return true;
  }
  const tira = (S) => { const e = S.ev; S.ev = []; return e; };

  function acertar(S, o, J, A) {
    if (!o) { S.ev.push({ e: "errou" }); return; } const r = S.rng, fam = S.sv.equip, a = arma(S);
    const vez = () => A.atk * J.dano * (.85 + r() * .3); let d = vez(); if (fam.elmo && fam.elmo.familia === "elmo_maximo") d = Math.max(d, vez(), vez());
    let crit = r() < A.crit; if (crit) d *= 2; let tudo = false;
    if (a === "espada") { S.comboSoma++; d *= 1 + .15 * (S.comboSoma - 1); if (S.furiaT > 0) d *= 1.25; if (S.comboSoma >= 5) { tudo = true; S.comboSoma = 0; d *= 1.35; } }
    o.golpes++;
    if (o.tipo === "fantasma" && a !== "arco" && o.golpes % 3 === 0) { S.ev.push({ e: "atravessa", id: o.id }); return; }
    S.combo++; S.comboT = 3.6; if (S.combo % 10 === 0) { const m = Math.round(2.2 * esc(S, 1.2) * Math.min(6, S.combo / 10)); moedas(S, m); S.ev.push({ e: "combo", n: S.combo, moedas: m }); }
    if (!o.guard) o.kx = Math.max(o.kx, J.emp * (crit ? 1.9 : 1) * (tudo ? 1.7 : 1) / (o.tipo === "ogro" ? 1.9 : 1)); else if (o.tipo !== "dragao") o.kx = Math.max(o.kx, J.emp * (crit || tudo ? .5 : .16));
    ferir(S, o, d, crit, a, tudo);
    const esp = [0, .25, .4, .6][carta(S, "esquerda")];
    for (const q of S.ini.slice()) if (q !== o && q.est !== "morto" && Math.abs(q.x - o.x) < 190) { if (tudo) { q.kx = Math.max(q.kx, J.emp * 1.5); ferir(S, q, d * .8, crit, a, true); } else if (esp) ferir(S, q, d * esp, false, "respingo"); }
    if (a === "martelo" && !o.guard && o.est !== "morto" && r() < .4) { o.trava = 1.1; o.est = "anda"; S.ev.push({ e: "trava", id: o.id }); }
    const rep = [0, .15, .28, .4][carta(S, "alca")]; if (rep && r() < rep) { S.tAtk = .2; S.ev.push({ e: "repete" }); }
  }
  function ferir(S, o, d, crit, fonte, forte) {
    if (o.est === "morto") return; if (o.escudo) { S.ev.push({ e: "dano", id: o.id, v: 0, crit: false, fonte, forte: false, cond: false, bloqueado: true, escudo: true }); return; }
    if (o.guard) d *= 1 + [0, .25, .5, .8][carta(S, "classificar")];
    const c = carta(S, "condicional"); let cond = false; if (c && o.vida < o.vidaMax * [0, .35, .45, .55][c]) { d *= 1 + [0, .5, .75, 1][c]; cond = true; }
    if (o.casca > 0) { o.casca--; d *= .45; if (!o.casca) S.ev.push({ e: "alargou", id: o.id }); else S.ev.push({ e: "casca", id: o.id }); }
    if (o.guard) { const lim = o.rodadas === 3 ? [.7, .42, .16][o.feitas] : .42; d = Math.max(0, Math.min(d, o.vida - o.vidaMax * lim)); if (o.carregando) d = 0; }
    o.vida -= d; S.ev.push({ e: "dano", id: o.id, v: d, crit, fonte, forte, cond, bloqueado: d === 0 }); o.ultCrit = crit;
    if (o.tipo === "diabrete" && !o.guard && !o.filho && o.vida > 0 && o.vida < o.vidaMax / 2) {
      o.filho = true; o.vidaMax /= 2; o.vida = Math.min(o.vida, o.vidaMax); o.escala = .78; o.atk *= .6;
      const f = criar(S, "diabrete", o.x + 46, { filho: true, escala: .78 }); f.vidaMax = o.vidaMax; f.vida = o.vida; f.atk = o.atk; S.ev.push({ e: "divide", id: o.id, novo: f.id });
    }
    if (o.vida <= 0) morrer(S, o, true);
  }
  function morrer(S, o, conta) {
    if (o.est === "morto") return; o.est = "morto"; o.te = 0; o.vida = 0; const sv = S.sv, fam = sv.equip.armadura && sv.equip.armadura.familia;
    let m = 4 * esc(S, 1.2) * MONSTROS[o.tipo].vida * (o.filho ? .55 : 1) * (.85 + S.rng() * .3) * (o.guard ? 7 : 1) * (1 + [0, .25, .5, .8][carta(S, "localizar")]) * (1 + Math.min(.6, S.combo * .01)) * (S.furiaT > 0 ? 1.5 : 1);
    if (fam === "armadura_somase" && o.ultCrit) m *= 1.6;
    m = Math.max(1, Math.round(m)); moedas(S, m); sv.cont.mortes++;
    const xp = Math.round(6.5 * esc(S, 1.17) * (o.guard ? 5 : o.filho ? .5 : 1)); ganharXp(S, xp);
    if (fam === "armadura_contse") curar(S, .04);
    if (!S.furiaT || S.furiaT <= 0) { const ant = sv.furia; sv.furia = Math.min(1, sv.furia + (o.guard ? .3 : .075)); if (ant < 1 && sv.furia >= 1) S.ev.push({ e: "furiaPronta" }); }
    S.ev.push({ e: "morre", id: o.id, x: o.x, y: o.y, moedas: m, guard: !!o.guard, tipo: o.tipo }); meta(S, "derrote", 1); if (o.ultCrit) meta(S, "criticos", 1);
    if (!o.guard && !o.filho) { if (S.rng() < .055) { const it = gerarItem(S, S.rng() < .2 ? 1 : 0); receber(S, it, o.x); } else if (S.rng() < .1) { curar(S, .12); S.ev.push({ e: "coracao", x: o.x }); } }
    if (o.guard) { S.guardiao = null; S.fimT = o.tipo === "dragao" ? 5.2 : 2.3; for (const q of S.ini) if (q !== o && q.est !== "morto") { q.est = "morto"; q.te = 0; S.ev.push({ e: "morre", id: q.id, x: q.x, y: q.y, moedas: 0, tipo: q.tipo }); } }
  }
  function moedas(S, m) { S.sv.moedas += m; S.ganhos.moedas += m; }
  /* meta rápida: sempre um prêmio à vista, na própria cena */
  const METAS = [["derrote", 5, "Derrote 5 monstros"], ["criticos", 4, "Vença 4 com crítico"], ["derrote", 10, "Derrote 10 monstros"], ["acertos", 1, "Acerte um golpe decisivo"], ["derrote", 14, "Derrote 14 monstros"], ["criticos", 7, "Vença 7 com crítico"]];
  const metaAtual = (S) => { const q = S.sv.rapida, m = METAS[q.i % METAS.length]; return { tipo: m[0], meta: m[1], nome: m[2], v: Math.min(q.v, m[1]) }; };
  function meta(S, tipo, n) {
    const q = S.sv.rapida, m = METAS[q.i % METAS.length]; if (m[0] !== tipo) return; q.v += n; if (q.v < m[1]) return; q.i++; q.v = 0;
    const c = Math.round(13 * esc(S, 1.2) * (1 + (q.i % 3))); moedas(S, c); S.ev.push({ e: "meta", moedas: c, nome: m[2] }); if (q.i % 2 === 1 || S.sv.cont.familias < 4) receber(S, gerarItem(S, S.rng() < .25 ? 1 : 0), S.x + 40);
  }
  function curar(S, p) { S.vida = Math.min(S.vidaMax, S.vida + S.vidaMax * p); }
  function ganharXp(S, x) {
    S.sv.xp += x; S.ganhos.xp += x;
    while (S.sv.xp >= xpPara(S.sv.nv)) { S.sv.xp -= xpPara(S.sv.nv); S.sv.nv++; const v = atributos(S).vida; S.vida = Math.min(v, S.vida + v * .35); S.vidaMax = v; S.ev.push({ e: "nivel", nv: S.sv.nv }); }
  }
  function atacar(S, o, A) {
    const r = S.rng, e = S.sv.equip;
    if (o.tipo === "gosma" && !o.guard && r() < .35) { S.ev.push({ e: "procura", id: o.id }); return; }
    const vez = () => o.atk * (.85 + r() * .3); let d = vez(); if (e.elmo && e.elmo.familia === "elmo_minimo") d = Math.min(d, vez(), vez());
    levar(S, d, o, A);
  }
  function levar(S, d, o, A) {
    const K = 26 * esc(S, 1.19), e = S.sv.equip; d *= K / (K + A.def);
    let bloq = false; if (e.escudo && e.escudo.familia === "escudo_se") { if (d >= S.vidaMax * .07) { d *= .5; bloq = true; } else if (o) { ferir(S, o, d * 1.2, false, "devolve"); } }
    const v = carta(S, "validacao"); if (v) d = Math.min(d, S.vidaMax * [1, .18, .13, .09][v]);
    S.vida -= d; S.ev.push({ e: "celoDano", v: d, bloq, de: o && o.id });
    if (S.vida <= 0) cair(S);
  }
  function cair(S) {
    const e = S.sv.equip.escudo, z = carta(S, "ctrlz");
    if (e && e.familia === "escudo_seerro" && !S.seerro) { S.seerro = true; S.vida = S.vidaMax * .4; S.ev.push({ e: "salvo", como: "SEERRO" }); return; }
    if (z && S.desfez < (z === 3 ? 2 : 1)) { S.desfez++; S.vida = S.vidaMax * (z >= 2 ? 1 : .5); S.ev.push({ e: "salvo", como: "Ctrl+Z" }); return; }
    S.vida = 0; S.sv.coragem = Math.min(20, S.sv.coragem + 1); S.espera = { tipo: "queda", cmd: S.ultCmd }; S.caidas = (S.caidas || 0) + 1; if (noBloco(S)) { S.sv.coragem = 0; S.errosF += 2; } S.ev.push({ e: "cai" });
  }

  /* ---------- equipamentos ---------- */
  function gerarItem(S, rar, fam) {
    const r = S.rng, sv = S.sv, todas = Object.keys(FAMILIAS); let v = todas;
    if (!fam) { const vazio = SLOTS.filter((s) => !sv.equip[s]); if (vazio.length) v = todas.filter((f) => vazio.includes(FAMILIAS[f].slot)); else if (r() < .6) { const w = todas.filter((f) => !sv.colecao[f]); if (w.length) v = w; } fam = v[Math.floor(r() * v.length)]; }
    return { familia: fam, slot: FAMILIAS[fam].slot, rar, fase: fg(S) + 1, forca: Math.round(9 * esc(S, 1.19) * RARIDADES[rar].mult * (.94 + r() * .12) * 10) / 10 };
  }
  function receber(S, it, x, primeiro) {
    const sv = S.sv, tem = sv.colecao[it.familia]; let destino = "guardado"; const b = 1 << it.rar, novo = !((sv.album[it.familia] || 0) & b); sv.album[it.familia] = (sv.album[it.familia] || 0) | b;
    if (tem && tem.forca >= it.forca) { const m = Math.round(it.forca * 2.2); moedas(S, m); destino = "fundido"; it.moedas = m; }
    else {
      sv.colecao[it.familia] = it; const eq = sv.equip[it.slot];
      if (!eq || eq.familia === it.familia || (sv.auto.equipar && !sv.travado[it.slot] && it.forca > eq.forca * 1.02)) { sv.equip[it.slot] = it; destino = "equipado"; }
    }
    sv.cont.familias = Object.keys(sv.colecao).length; sv.cont.melhorRar = Math.max(sv.cont.melhorRar, it.rar); S.ganhos.itens.push(it);
    S.ev.push({ e: "item", item: it, destino, novo, primeiro: !!primeiro, x: x === undefined ? S.x + 60 : x }); return destino;
  }
  function equipar(S, fam) { const it = S.sv.colecao[fam]; if (!it) return false; S.sv.equip[it.slot] = it; S.sv.travado[it.slot] = true; S.comboSoma = 0; S.ev.push({ e: "equipou", item: it }); return true; }
  function forjar(S, sl) { const c = custoForja(S, sl); if (S.sv.moedas < c || !S.sv.equip[sl]) return false; S.sv.moedas -= c; S.sv.forja[sl]++; S.sv.cont.forjas++; S.ev.push({ e: "forjou", slot: sl }); return true; }
  function forjarTudo(S) { let n = 0; for (;;) { const v = SLOTS.filter((s) => S.sv.equip[s]).sort((a, b) => custoForja(S, a) - custoForja(S, b))[0]; if (!v || !forjar(S, v) || ++n > 400) return n; } }
  /* o baú para o mundo por um instante: treme, abre, a luz sobe e o prêmio aparece */
  function abrirBau(S, bonus) {
    const r = S.rng, rar = Math.min(3, bonus + ((S.bau && S.bau.sorte !== undefined ? S.bau.sorte : r()) < .22 + .02 * S.sv.fase ? 1 : 0)), m = Math.round(24 * esc(S, 1.2) * (1 + .5 * bonus) * (1 + [0, .25, .5, .8][carta(S, "localizar")])), x = S.bau ? S.bau.x : S.x + 60;
    S.pausa = .62; S.ev.push({ e: "bauTreme", x, rar }); S.depois = () => { moedas(S, m); curar(S, .3); S.ev.push({ e: "bauAbre", x, moedas: m, rar }); receber(S, gerarItem(S, rar), x); S.pausa = 1.15; S.depois = () => { S.ev.push({ e: "bauSome", x }); S.bau = null; }; };
  }

  /* ---------- perguntas ---------- */
  function sortear(S) {
    const sv = S.sv, F = CA1.CONTEUDO_FASES; let alvo;
    /* o que ele errou antes volta aqui, em outra situação */
    const rev = sv.revisar.findIndex((q) => fg(S) > q.em);
    if (rev >= 0 && S.rng() < .55) alvo = sv.revisar[rev].alvo;
    else { const L = sv.jornada > 1 && S.rng() < .5 ? F[Math.floor(S.rng() * F.length)] : F[sv.fase]; const u = L.filter((a) => a !== S.ultAlvo); alvo = (u.length ? u : L)[Math.floor(S.rng() * (u.length || L.length))]; }
    /* se a pessoa disse em que encontro está, só entra o que ela já viu em aula */
    const enc = sv.encontro || 27, viu = (a) => CA1.encontroDe(a) <= enc; if (!viu(alvo)) { const T = [...new Set(F.flat())].filter(viu), perto = T.filter((a) => CA1.encontroDe(a) >= enc - 3); const V = (perto.length && S.rng() < .7 ? perto : T).filter((a) => a !== S.ultAlvo); alvo = V.length ? V[Math.floor(S.rng() * V.length)] : T[0] || "atalhos"; }
    S.ultAlvo = alvo; const p = CA1.sortearPergunta(S.rng, alvo, sv.recentes); sv.recentes.push(p.id); if (sv.recentes.length > 7) sv.recentes.shift(); return p;
  }
  function certaDe(p, resp) { return p.tipo === "celula" ? resp === p.certa : Number(resp) === p.certa; }
  /* resp: índice, célula ou null (tempo esgotado). sobra: fração do tempo que restou (0 a 1) */
  function responder(S, resp, sobra) {
    const E = S.espera; if (!E || (E.tipo !== "golpe" && E.tipo !== "bau") || E.res) return null;
    const p = E.pergunta, sv = S.sv, ok = resp !== null && resp !== undefined && certaDe(p, resp), c = sv.conceitos[p.conceito] = sv.conceitos[p.conceito] || { ok: 0, erro: 0, seq: 0 };
    const rapido = ok && sobra >= .55;
    if (ok) { c.ok++; c.seq++; sv.cont.acertos++; sv.cont.seq++; sv.cont.melhorSeq = Math.max(sv.cont.melhorSeq, sv.cont.seq); if (rapido) sv.cont.rapidos++; meta(S, "acertos", 1); const i = sv.revisar.findIndex((q) => q.alvo === p.alvo); if (i >= 0 && !E.tentativa) sv.revisar.splice(i, 1); }
    else { c.erro++; c.seq = 0; sv.cont.erros++; sv.cont.seq = 0; S.perfeito = false; if (!sv.revisar.some((q) => q.alvo === p.alvo)) sv.revisar.push({ alvo: p.alvo, em: fg(S) }); }
    sv.cont.dominados = Object.values(sv.conceitos).filter((q) => q.seq >= 2).length;
    E.res = { ok, rapido, resp }; return E.res;
  }
  /* depois que a pessoa viu o resultado, o mundo reage */
  function seguirGolpe(S) {
    const E = S.espera; if (!E || !E.res) return; const R = E.res, A = atributos(S); S.espera = null;
    if (E.tipo === "bau") { abrirBau(S, R.ok ? (R.rapido ? 2 : 1) : 0); return; }
    const g = S.ini.find((o) => o.id === E.guard); if (!g) return; g.carregando = 0; S.tGuard = 0;
    if (R.ok) {
      g.feitas++; g.tentativa = 0; const fim = g.feitas >= g.rodadas, alvoV = fim ? 0 : g.vidaMax * [.7, .42, .16][g.feitas] + g.vidaMax * .1, d = g.vida - alvoV;
      S.ev.push({ e: "decisivo", id: g.id, v: Math.max(d, A.atk * 9), fim, rapido: R.rapido, formula: formulaDe(E.pergunta), conceito: E.pergunta.conceito, seq: S.sv.cont.seq }); g.espera2 = undefined;
      if (fim) { g.vida = 0; morrer(S, g, true); } else { g.vida = alvoV; g.t = 1.6; curar(S, .12); }
      { const m = Math.round(9 * esc(S, 1.2) * (R.rapido ? 2 : 1) * Math.min(5, S.sv.cont.seq)); moedas(S, m); S.ev.push({ e: "premio", moedas: m, seq: S.sv.cont.seq, rapido: R.rapido }); }
    } else {
      g.tentativa = (g.tentativa || 0) + 1; const d = S.vidaMax * .2; S.ev.push({ e: "contragolpe", id: g.id, v: d });
      S.vida = Math.max(S.vidaMax * .08, S.vida - d); curar(S, 0); // errar dói, mas a queda nunca vem da pergunta
      g.espera2 = 4.2; g.t = 1.4; const lim = g.rodadas === 3 ? [.7, .42, .16][g.feitas] : .42; g.vida = Math.max(g.vida, g.vidaMax * (lim + .06));
      const p = CA1.sortearPergunta(S.rng, E.pergunta.alvo, S.sv.recentes.concat(E.pergunta.id)); g.reserva = p; S.sv.recentes.push(p.id); if (S.sv.recentes.length > 7) S.sv.recentes.shift();
    }
  }
  /* o texto que viaja no rastro do golpe */
  function formulaDe(p) {
    if (p.tipo === "parte") return p.partes.map((x, i) => i === p.certa ? x.replace(/([A-Z]+)(\d+)/, "$$$1$$$2") : x).join("");
    if (p.tipo === "celula") return p.formula || p.certa; const o = String(p.opcoes[p.certa]);
    if (p.formula && p.formula.includes("▢")) return p.formula.replace("▢", o); return /^=/.test(o) ? o : p.formula && o.length < 9 ? p.formula : o;
  }

  /* ---------- fim de fase ---------- */
  /* ---------- bloco: pedir, conferir e guardar o que a pessoa sabe ---------- */
  function sabidos(S) { const B = blocoDe(S), s = new Set(); CA1.BLOCOS.slice(0, nBloco(B.id) - 1).forEach((q) => q.proprios.forEach((c) => s.add(c))); for (let i = 0; i <= S.sv.bloco.fase; i++) B.fases[i].novos.forEach((c) => s.add(c)); return s; }
  function escolherSit(S, cmd, id, evita) {
    const B = blocoDe(S), b = S.sv.bloco, L = B.situacoes[cmd]; if (id && id !== "*") return L.find((q) => q.id === id);
    let V = L.filter((q) => q.id !== evita && !b.rec.includes(q.id)); if (!V.length) V = L.filter((q) => q.id !== evita); if (!V.length) V = L; return V[Math.floor(S.rng() * V.length)];
  }
  function pedirDesafio(S, o) {
    const B = blocoDe(S), b = S.sv.bloco, q = o.lista ? (o.refaz || o.lista[o.feitas].concat(2)) : (o.refaz || o.q), cmd = q[0]; S.ultCmd = cmd;
    if (o.errSeq >= 3 && !o.reviu && B.comandos[cmd].licao) { o.reviu = true; S.espera = { tipo: "licao", cmd, id: o.id, denovo: true }; return; }
    if (!b.dom[cmd] && !B.comandos[cmd].semLicao && !(S.licoes || (S.licoes = {}))[cmd]) { S.licoes[cmd] = 1; S.espera = { tipo: "licao", cmd, id: o.id }; return; }
    const sit = escolherSit(S, cmd, q[1], o.ultSit), p = CA1.montarProblema(S.rng, B, Object.assign({ cmd }, sit), q[2], sabidos(S)); o.ultSit = sit.id; b.rec.push(sit.id); if (b.rec.length > 5) b.rec.shift();
    S.ev.push({ e: "carrega", id: o.id }); S.espera = { tipo: "desafio", p, id: o.id, apoio: q[2], volta: q[3] === "volta", rodada: o.lista ? o.feitas + 1 : 0, rodadas: o.lista ? o.rodadas : 0 };
  }
  /* nível de cada comando: 1 fez com ajuda, 2 fez sozinho, 3 fez sozinho de novo em outra situação */
  /* com duas respostas, uma escolha sozinha pode sair no chute. Tarefa de dois passos ou mais vale por duas */
  const decisoes = (p) => p.forma === "situacao" ? 2 : p.forma === "fazer" || p.forma === "digita" ? Math.min(2, Math.max(1, (p.ideal || []).filter((q) => !q.em || p.forma === "fazer").length)) : 1;
  function resolver(S, R) {
    const E = S.espera; if (!E || E.tipo !== "desafio" || E.res) return null; E.res = R; E.subiu = anota(S, E.p, R, E.apoio, E.volta); if (R.ajuda) S.ajudasF++; if (R.ok) { if (R.mestre) S.sv.cont.rapidos++; meta(S, "acertos", 1); } else { S.errosF++; S.perfeito = false; } return E;
  }
  /* o que a pessoa mostrou saber, na fase ou na arena. h guarda as últimas 12 vezes: [acertou, décimos de segundo até decidir, teve ajuda] */
  function anota(S, p, R, apoio, volta) {
    const b = S.sv.bloco, sv = S.sv, cmd = p.cmd, d = b.dom[cmd] = b.dom[cmd] || { ok: 0, erro: 0, seq: 0, nv: 0, sits: [] }, so = R.ok && !R.ajuda && apoio >= 2, nv0 = d.nv;
    d.h = (d.h || []).concat([[R.ok ? 1 : 0, R.ms ? Math.max(1, Math.round(R.ms / 100)) : 0, R.ajuda || apoio < 2 ? 1 : 0]]).slice(-12);
    if (R.ok) { d.ok++; sv.cont.acertos++; if (!R.ajuda) sv.cont.seq++; /* com ajuda a sequência não cresce, mas também não quebra */ sv.cont.melhorSeq = Math.max(sv.cont.melhorSeq, sv.cont.seq); if (so) { d.seq += decisoes(p); if (!d.sits.includes(p.id)) d.sits.push(p.id); } d.nv = Math.max(d.nv, so ? (d.seq >= 3 && (d.sits.length >= 2 || tudo().situacoes[cmd].length === 1) ? 3 : 2) : 1); if (so || volta) b.voltar = b.voltar.filter((v) => v.cmd !== cmd); }
    else { d.erro++; d.seq = 0; d.nv = Math.max(1, Math.min(d.nv, 2)); sv.cont.erros++; sv.cont.seq = 0; if (!b.voltar.some((v) => v.cmd === cmd)) b.voltar.push({ cmd }); }
    sv.cont.dominados = Object.values(b.dom).filter((q) => q.nv >= 3).length + Object.values(sv.conceitos).filter((q) => q.seq >= 2).length; return d.nv > nv0 ? d.nv : 0;
  }
  /* o que mudaria nos números com outra peça ou mais uma melhoria, sem mexer no jogo */
  function comPeca(S, it, mais) { const sv = S.sv, e = Object.assign({}, sv.equip), f = Object.assign({}, sv.forja); if (it) e[it.slot] = it; if (mais) f[mais]++; return atributos({ sv: Object.assign({}, sv, { equip: e, forja: f }) }); }
  /* o que resolveu a luta, para brilhar no golpe: a fórmula escrita ou a tecla */
  function passoMaior(p) { if (p.forma !== "fazer" || !p.ideal) return ""; const f = p.ideal.find((q) => q && typeof q.poe === "string"); if (f) return f.poe; const L = p.ideal.filter((q) => typeof q === "string"); return L.length ? raiz.CA1.mesa.nomeTecla(L[L.length - 1]) : ""; }
  function seguirDesafio(S) {
    const E = S.espera; if (!E || !E.res) return; const R = E.res, o = S.ini.find((q) => q.id === E.id), A = atributos(S); S.espera = null; if (!o) return; const C = blocoDe(S).comandos[E.p.cmd];
    if (R.ok) { o.refaz = null; o.errSeq = 0; o.reviu = false; o.feitas = (o.feitas || 0) + 1; const fim = !o.lista || o.feitas >= o.rodadas, alvoV = fim ? 0 : o.vidaMax * (1 - o.feitas / o.rodadas); S.ev.push({ e: "decisivo", id: o.id, v: Math.max(o.vida - alvoV, A.atk * 7), fim, rapido: R.mestre, golpe: C.golpe, formula: passoMaior(E.p) || C.golpe[2] || (C.teclas.length > 18 ? C.teclas.split(", ").pop() : C.teclas), seq: S.sv.cont.seq });
      const m = Math.round(9 * esc(S, 1.2) * (R.mestre ? 2 : 1) * Math.max(1, Math.min(5, S.sv.cont.seq))); moedas(S, m); S.ev.push({ e: "premio", moedas: m, seq: S.sv.cont.seq, rapido: R.mestre }); if (!R.ajuda && S.sv.cont.seq > 0 && S.sv.cont.seq % 5 === 0) receber(S, gerarItem(S, S.rng() < .3 ? 1 : 0), S.x + 40); /* cinco certas seguidas dão uma peça */ S.sv.furia = Math.min(1, S.sv.furia + .12);
      if (fim) { o.vida = 0; morrer(S, o, true); } else { o.vida = alvoV; o.t = 1.2; o.tE = -1.4; curar(S, .12); } }
    else { const K = 26 * esc(S, 1.19), d = S.vidaMax * .24 * (.55 + .45 * K / (K + A.def)); S.ev.push({ e: "contragolpe", id: o.id, v: d }); S.vida -= d; o.errSeq = (o.errSeq || 0) + 1; o.refaz = [E.p.cmd, "*", Math.max(0, E.apoio - 1)]; o.tE = -1.2; o.t = 1.6; if (S.vida <= 0) cair(S); }
  }
  function depoisDaLicao(S, pulou) { const E = S.espera; if (!E || E.tipo !== "licao") return; S.espera = null; if (E.denovo) curar(S, .5); const o = S.ini.find((q) => q.id === E.id); if (o) o.tE = .35; void pulou; }
  function irPara(S, i, id) { if (id) { const g = noSave(S.sv, id); if (i < 0 || i > g.maior || !nBloco(id)) return false; poeBloco(S, id); S.sv.modo = "bloco"; } const b = S.sv.bloco; if (i < 0 || i > b.maior || i >= blocoDe(S).fases.length) return false; b.fase = i; S.espera = null; iniciarFase(S); return true; }
  function trocarModo(S, m) { S.sv.modo = m; S.espera = null; iniciarFase(S); }

  function fimDeFase(S) {
    if (noBloco(S)) {
      const b = S.sv.bloco, i = b.fase, B = blocoDe(S), ult = i === B.fases.length - 1, e = 1 + (S.errosF <= 2 ? 1 : 0) + (S.ajudasF === 0 && S.errosF <= 1 ? 1 : 0), novo = !b.estr[i]; b.estr[i] = Math.max(b.estr[i] || 0, e); b.maior = Math.max(b.maior, Math.min(B.fases.length - 1, i + 1)); S.sv.coragem = 0; let comp = null; if (i === 1 && !S.sv.comp.coruja) { S.sv.comp.coruja = true; comp = "coruja"; } if (ult) b.fim++;
      const it = gerarItem(S, Math.min(3, (e === 3 ? 1 : 0) + (i === 3 || ult ? 1 : 0))); receber(S, it); S.sv.maiorFase = Math.max(S.sv.maiorFase, novo ? fasesVencidas(S.sv) : 0); S.espera = { tipo: ult ? "fimBloco" : "fim", bloco: true, fase: i, estrelas: e, erros: S.errosF, ajudas: S.ajudasF, item: it, moedas: S.ganhos.moedas, xp: S.ganhos.xp, perfeito: S.perfeito, comp, cartas: [] }; S.ev.push({ e: "fimFase" }); return;
    }
    const sv = S.sv, ult = sv.fase === TOTAL - 1; sv.coragem = 0; const novo = {};
    if (sv.fase === 3 && !sv.comp.coruja) { sv.comp.coruja = true; novo.comp = "coruja"; }
    if (ult && !sv.comp.filhote) { sv.comp.filhote = true; novo.comp = "filhote"; }
    if (ult) sv.cont.dragoes++;
    const rar = Math.min(3, (S.perfeito ? 1 : 0) + (sv.fase % 4 === 3 ? 1 : 0) + (ult ? 1 : 0)); const it = gerarItem(S, rar); receber(S, it);
    S.espera = { tipo: ult ? "vitoria" : "fim", item: it, moedas: S.ganhos.moedas, xp: S.ganhos.xp, perfeito: S.perfeito, comp: novo.comp || null, cartas: ult ? [] : sortearCartas(S) };
    sv.maiorFase = Math.max(sv.maiorFase, fg(S) + 1); S.ev.push({ e: "fimFase" });
  }
  function sortearCartas(S) { const v = Object.keys(CARTAS).filter((k) => carta(S, k) < 3), o = []; while (o.length < 3 && v.length) o.push(v.splice(Math.floor(S.rng() * v.length), 1)[0]); return o; }
  function escolherCarta(S, id) {
    const E = S.espera; if (!E || !E.cartas || E.cartas.indexOf(id) < 0) return false; S.sv.cartas[id] = carta(S, id) + 1; E.cartas = []; proxima(S); return true;
  }
  function proxima(S) { const sv = S.sv; S.espera = null; if (noBloco(S)) { sv.bloco.fase = Math.min(blocoDe(S).fases.length - 1, sv.bloco.fase + 1); iniciarFase(S); return; } if (sv.fase === TOTAL - 1) { sv.fase = 0; sv.jornada++; sv.cartas = {}; } else sv.fase++; iniciarFase(S); }
  function levantar(S) { if (S.espera && S.espera.tipo === "queda") { S.espera = null; if (noBloco(S)) { S.vida = S.vidaMax; S.golpe = null; /* quem cai volta contra golpes mais leves, até o fim da fase: a dificuldade é pensar, não apanhar */ if ((S.folego || 0) < 4) { S.folego = (S.folego || 0) + 1; for (const o of S.ini) o.atk *= .8; } for (const o of S.ini) if (o.tE !== undefined) o.tE = -.8; S.ev.push({ e: "levanta" }); } else iniciarFase(S); } }

  /* ---------- missões e tesouro de quando o jogo estava fechado ---------- */
  const missoesProntas = (S) => MISSOES.filter((m) => !S.sv.missoes[m.id] && S.sv.cont[m.cont] >= m.meta);
  function pegarMissao(S, id) { const m = MISSOES.find((q) => q.id === id); if (!m || S.sv.missoes[id] || S.sv.cont[m.cont] < m.meta) return 0; S.sv.missoes[id] = 1; S.sv.moedas += m.ouro; return m.ouro; }
  function tesouroParado(S, agora) {
    const min = Math.max(0, Math.min(8 * 60, ((agora || Date.now()) - S.sv.visto) / 60000)); if (min < 10 || !S.sv.maiorFase) return null;
    const m = Math.round(min * .9 * Math.pow(1.2, fg(S))); return { min: Math.round(min), moedas: m };
  }

  /* presente do dia: conta os dias em que a pessoa veio, sem perder nada quando falta */
  function presente(S, hoje) {
    const sv = S.sv; if (sv.dia === hoje) return null; sv.dia = hoje; sv.dias++; const k = (sv.dias - 1) % 7, m = Math.round((30 + 14 * k) * esc(S, 1.2)); moedas(S, m); let it = null; if (k % 2 === 1 || k === 6) { it = gerarItem(S, k === 6 ? 2 : 1); receber(S, it); S.ev = []; }
    return { dias: sv.dias, casa: k, moedas: m, item: it };
  }
  Object.assign(CA1, { tudo, nBloco, licaoDe, noSave, fasesVencidas, poeBloco, anota, sabidos, comPeca, JEITO, faseDe, noBloco, blocoDe, resolver, seguirDesafio, depoisDaLicao, irPara, trocarModo, usarFuria, tocar, metaAtual, presente, multForja, METAS, RARIDADES, FAMILIAS, SLOTS, SLOT_NOME, CARTAS, MONSTROS, FASES, REGIOES, MISSOES, TOTAL, semente, saveNovo, novoJogo, passo, atributos, poder, custoForja, xpPara, arma, equipar, forjar, forjarTudo,
    responder, seguirGolpe, escolherCarta, continuar: (S) => { if (S.espera && !(S.espera.cartas && S.espera.cartas.length) && /^(fim|fimBloco|vitoria)$/.test(S.espera.tipo)) proxima(S); }, levantar, missoesProntas, pegarMissao, tesouroParado, gerarItem, receber, iniciarFase, faseGlobal: fg, formulaDe });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
