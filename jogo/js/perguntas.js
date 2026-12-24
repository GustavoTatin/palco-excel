/* Cavaleiro A1: situações do Golpe Decisivo.
   Cada modelo sorteia dados novos e devolve uma pergunta de um toque só:
     tipo "opcoes"  -> 2 cartas, uma certa
     tipo "celula"  -> tocar numa célula da planilha
     tipo "parte"   -> tocar num pedaço da fórmula
   O campo "conf" existe só para o teste automático conferir a resposta por outro caminho. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};

  const CONCEITOS = {
    soma:      { enc: 5, golpe: ["Chuva de Moedas", "chuva"], nome: "SOMA",               dica: "=SOMA(B2:B5) junta todas as células do intervalo, da primeira à última." },
    intervalo: { enc: 5, golpe: ["Corte de Ponta a Ponta", "corte"], nome: "Intervalo",          dica: "Dois-pontos significa ATÉ. Ponto e vírgula significa E." },
    contagem:  { enc: 7, golpe: ["Mil Lâminas", "chuva"], nome: "Contar células",     dica: "CONT.NÚM conta só números. CONT.VALORES conta tudo que não está vazio." },
    extremos:  { enc: 7, golpe: ["Pico do Trovão", "raio"], nome: "MÁXIMO e MÍNIMO",    dica: "MÁXIMO acha o maior valor, MÍNIMO acha o menor." },
    media:     { enc: 7, golpe: ["Balança do Rei", "trava"], nome: "MÉDIA",              dica: "A média soma tudo e divide pela quantidade de números." },
    atalhos:   { enc: 2, golpe: ["Mão Veloz", "corte"], nome: "Atalhos",            dica: "Mão no teclado: o atalho faz em um toque o que o mouse faz em cinco." },
    alca:      { enc: 3, golpe: ["Lâmina que se Repete", "chuva"], nome: "Alça de preenchimento", dica: "Com dois números selecionados, o Excel descobre o passo da sequência." },
    ordem:     { enc: 5, golpe: ["Runa Primeira", "raio"], nome: "Ordem das contas",   dica: "Multiplicação e divisão vêm antes. Parênteses mudam a ordem." },
    porcento:  { enc: 5, golpe: ["Corte Exato", "corte"], nome: "Porcentagem",        dica: "10% é 0,1. Para tirar 10% de um valor, multiplique por (1-10%)." },
    cifrao:    { enc: 6, golpe: ["Trava Dourada", "trava"], nome: "Cifrão ($)",         dica: "O $ trava a referência: ela não anda quando a fórmula é copiada." },
    se:        { enc: 8, golpe: ["Dois Caminhos", "corte"], nome: "Função SE",          dica: "=SE(teste; o que fazer se for verdade; o que fazer se não for)" },
    texto:     { enc: 5, golpe: ["Corrente de Palavras", "corte"], nome: "Juntar textos",      dica: "O & cola textos. O espaço também precisa ser colado, entre aspas." },
    erros:     { enc: 5, golpe: ["Luz que Revela", "raio"], nome: "Ler os erros",       dica: "O erro é um recado: ele conta o que deu errado na fórmula." },
    circular:  { enc: 6, golpe: ["Quebra-Círculo", "trava"], nome: "Referência circular",dica: "Uma fórmula não pode usar a própria célula onde ela mora." },
    contse:    { enc: 9, golpe: ["Olho do Vigia", "chuva"], nome: "CONT.SE e SOMASE",   dica: "CONT.SE conta quem cumpre o critério. SOMASE soma os valores de quem cumpre." },
    procv:     { enc: 11, golpe: ["Flecha que Encontra", "raio"], nome: "PROCV",              dica: "PROCV procura na primeira coluna e devolve o valor da coluna que você numerou." }
  };

  const nomes = ["Bento", "Lívia", "Tomé", "Aurora", "Caio", "Helena", "Rui", "Dora", "Ivo", "Nina"];
  const itens = ["Elmo", "Escudo", "Arco", "Lança", "Capa", "Bota", "Poção", "Corda", "Tocha", "Adaga"];
  const bichos = ["Gosma", "Ogro", "Morcego", "Bruxa", "Fantasma"];

  function ferramentas(rng) {
    const f = {
      int: (a, b) => a + Math.floor(rng() * (b - a + 1)),
      um: (v) => v[Math.floor(rng() * v.length)],
      mistura(v) { v = v.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; },
      alguns: (v, n) => f.mistura(v).slice(0, n),
      distintos(n, a, b, passo) { const s = new Set(); while (s.size < n) s.add(f.int(a, b) * (passo || 1)); return [...s]; }
    };
    return f;
  }
  /* grade: linhas a partir da linha 1; valor pode ser número, texto, null ou {f:"=...", v:"mostrado"} */
  const grade = (cols, linhas, extra) => Object.assign({ cols, linhas }, extra || {});
  const n = (v) => typeof v === "number" ? v.toLocaleString("pt-BR") : String(v);
  function cartas(f, certa, erradas) {
    const v = f.mistura([certa, ...erradas]);
    return { opcoes: v, certa: v.indexOf(certa) };
  }

  /* ---------- modelos ---------- */
  const M = [];
  const novo = (id, conceito, seg, faz) => M.push({ id, conceito, seg, faz });

  novo("soma-total", "soma", 14, (f) => {
    const v = f.distintos(4, 11, 59), q = f.alguns(["=B2+B5", "=CONT.NÚM(B2:B5)", "=MÉDIA(B2:B5)", "=MÁXIMO(B2:B5)"], 2);
    return Object.assign({ tipo: "opcoes", cena: "O baú abriu e há moedas em quatro sacos.", pergunta: "Qual fórmula conta todas as moedas?",
      grade: grade(["A", "B"], [["Saco", "Moedas"], ...v.map((x, i) => [i + 1 + "º saco", x])], { foco: ["B2", "B3", "B4", "B5"] }),
      porque: "SOMA(B2:B5) junta as quatro células, de B2 até B5. Total: " + n(v.reduce((a, b) => a + b)) + ".",
      conf: { alvo: v.reduce((a, b) => a + b) } }, cartas(f, "=SOMA(B2:B5)", q));
  });
  novo("soma-valor", "soma", 14, (f) => {
    const v = f.distintos(3, 2, 9).map((x) => x * 10), s = v[0] + v[1] + v[2];
    return Object.assign({ tipo: "opcoes", cena: "O ferreiro anotou o ouro de cada espada.", pergunta: "Quanto dá =SOMA(B2:B4)?",
      grade: grade(["A", "B"], [["Espada", "Ouro"], ["Curta", v[0]], ["Média", v[1]], ["Longa", v[2]]]),
      porque: "B2:B4 pega as três células: " + v.join(" + ") + " = " + s + ".",
      conf: { formula: "=SOMA(B2:B4)" } }, cartas(f, n(s), [n(v[0] + v[2]), n(s + 10)]));
  });
  novo("intervalo-sinal", "intervalo", 12, (f) => {
    const b = f.int(5, 9);
    return Object.assign({ tipo: "opcoes", cena: "A corrente do portão precisa de um elo.", pergunta: "Que sinal soma tudo de B2 até B" + b + "?", formula: "=SOMA(B2▢B" + b + ")",
      porque: "Dois-pontos quer dizer ATÉ: B2:B" + b + " vai da primeira à última célula.",
      conf: { fixa: ":" } }, cartas(f, ":", [";", "-"]));
  });
  novo("intervalo-e", "intervalo", 14, (f) => {
    const v = f.distintos(3, 2, 9).map((x) => x * 5);
    return Object.assign({ tipo: "opcoes", cena: "Repare no sinal entre as duas células.", pergunta: "Quanto dá =SOMA(B2;B4)?",
      grade: grade(["A", "B"], [["Flecha", "Dano"], ["Fogo", v[0]], ["Gelo", v[1]], ["Raio", v[2]]]),
      porque: "Ponto e vírgula quer dizer E: só B2 e B4 entram, " + v[0] + " + " + v[2] + ". B3 fica de fora.",
      conf: { formula: "=SOMA(B2;B4)" } }, cartas(f, n(v[0] + v[2]), [n(v[0] + v[1] + v[2]), n(v[1])]));
  });
  novo("intervalo-tamanho", "intervalo", 12, (f) => {
    const a = f.int(2, 4), t = f.int(4, 6), b = a + t - 1;
    return Object.assign({ tipo: "opcoes", cena: "A muralha vai de B" + a + " até B" + b + ".", pergunta: "Quantas células tem B" + a + ":B" + b + "?",
      porque: "Conte as duas pontas: " + b + " − " + a + " + 1 = " + t + ".",
      conf: { tamanho: ["B" + a, "B" + b] } }, cartas(f, n(t), [n(t - 1), n(b === t + 1 ? t + 2 : b)]));
  });
  novo("cont-num", "contagem", 15, (f) => {
    const v = f.distintos(5, 12, 88), k = f.alguns([0, 1, 2, 3, 4], f.int(1, 2)); const q = v.map((x, i) => k.includes(i) ? "fugiu" : x);
    return Object.assign({ tipo: "opcoes", cena: "Alguns monstros fugiram antes da medição.", pergunta: "Qual fórmula conta só os que têm força anotada?",
      grade: grade(["A", "B"], [["Monstro", "Força"], ...q.map((x, i) => [f.um(bichos), x])]),
      porque: "CONT.NÚM conta só as células com número. CONT.VALORES contaria também a palavra fugiu.",
      conf: { alvo: q.filter((x) => typeof x === "number").length } }, cartas(f, "=CONT.NÚM(B2:B6)", ["=CONT.VALORES(B2:B6)", "=SOMA(B2:B6)"]));
  });
  novo("cont-valores", "contagem", 15, (f) => {
    const p = f.alguns(nomes, 5), k = f.alguns([0, 1, 2, 3, 4], 2); const q = p.map((x, i) => k.includes(i) ? null : x);
    return Object.assign({ tipo: "opcoes", cena: "A lista do torneio tem vagas em branco.", pergunta: "Qual fórmula conta quantos cavaleiros assinaram?",
      grade: grade(["A"], [["Cavaleiro"], ...q.map((x) => [x])]),
      porque: "CONT.VALORES conta o que não está vazio, inclusive nomes. CONT.NÚM só enxerga números e daria 0.",
      conf: { alvo: 3 } }, cartas(f, "=CONT.VALORES(A2:A6)", ["=CONT.NÚM(A2:A6)", "=CONTAR.VAZIO(A2:A6)"]));
  });
  novo("max-celula", "extremos", 12, (f) => {
    const v = f.distintos(5, 11, 98), mx = Math.max(...v);
    return { tipo: "celula", cena: "O Celo quer mirar no mais forte.", pergunta: "Toque na célula que =MÁXIMO(B2:B6) devolve.",
      grade: grade(["A", "B"], [["Monstro", "Força"], ...v.map((x, i) => [bichos[i], x])], { tocar: ["B2", "B3", "B4", "B5", "B6"] }),
      certa: "B" + (v.indexOf(mx) + 2), porque: "MÁXIMO devolve o maior número do intervalo: " + mx + ".",
      conf: { formula: "=MÁXIMO(B2:B6)" } };
  });
  novo("min-formula", "extremos", 14, (f) => {
    const v = f.distintos(4, 11, 98);
    return Object.assign({ tipo: "opcoes", cena: "Uma flecha só derruba o monstro mais fraco.", pergunta: "Qual fórmula acha a menor vida?",
      grade: grade(["A", "B"], [["Monstro", "Vida"], ...v.map((x, i) => [bichos[i], x])]),
      porque: "MÍNIMO devolve o menor número do intervalo: " + Math.min(...v) + ".",
      conf: { alvo: Math.min(...v) } }, cartas(f, "=MÍNIMO(B2:B5)", ["=MÁXIMO(B2:B5)", "=MÉDIA(B2:B5)"]));
  });
  novo("maior-segundo", "extremos", 16, (f) => {
    const v = f.distintos(5, 11, 98), o = v.slice().sort((a, b) => b - a);
    return { tipo: "celula", cena: "O campeão já caiu. Falta o vice.", pergunta: "Toque na célula que =MAIOR(B2:B6;2) devolve.",
      grade: grade(["A", "B"], [["Rival", "Pontos"], ...f.alguns(nomes, 5).map((x, i) => [x, v[i]])], { tocar: ["B2", "B3", "B4", "B5", "B6"] }),
      certa: "B" + (v.indexOf(o[1]) + 2), porque: "MAIOR com 2 no fim devolve o segundo maior: " + o[1] + ". O maior de todos é " + o[0] + ".",
      conf: { formula: "=MAIOR(B2:B6;2)" } };
  });
  novo("media-valor", "media", 16, (f) => {
    const m = f.int(4, 9) * 5, d = f.um([5, 10, 15]), v = f.mistura([m - d, m, m + d]);
    return Object.assign({ tipo: "opcoes", cena: "Três golpes seguidos do Celo.", pergunta: "Quanto dá =MÉDIA(B2:B4)?",
      grade: grade(["A", "B"], [["Golpe", "Dano"], ["1º", v[0]], ["2º", v[1]], ["3º", v[2]]]),
      porque: "Some os três e divida por 3: " + n(m * 3) + " ÷ 3 = " + m + ".",
      conf: { formula: "=MÉDIA(B2:B4)" } }, cartas(f, n(m), [n(m * 3), n(m + d)]));
  });
  novo("media-formula", "media", 18, (f) => {
    const v = f.distintos(4, 4, 30, 2);
    return Object.assign({ tipo: "opcoes", cena: "O rei quer a média das quatro patrulhas.", pergunta: "Qual fórmula está certa?",
      grade: grade(["A", "B"], [["Patrulha", "Baús"], ["Norte", v[0]], ["Sul", v[1]], ["Leste", v[2]], ["Oeste", v[3]]]),
      porque: "MÉDIA soma e divide por 4. Em B2+B3+B4+B5/4, só o B5 seria dividido.",
      conf: { alvo: (v[0] + v[1] + v[2] + v[3]) / 4 } }, cartas(f, "=MÉDIA(B2:B5)", ["=B2+B3+B4+B5/4", "=SOMA(B2:B5)/2"]));
  });

  const ATALHOS = [
    ["O goblin bagunçou tudo! Desfaça a última ação.", "Ctrl+Z", ["Ctrl+C", "Ctrl+V"], "Ctrl+Z desfaz a última ação. Pode apertar várias vezes."],
    ["Copie a fórmula da espada.", "Ctrl+C", ["Ctrl+X", "Ctrl+Z"], "Ctrl+C copia. Ctrl+X recorta e tira do lugar."],
    ["Cole a fórmula no escudo.", "Ctrl+V", ["Ctrl+C", "Ctrl+Home"], "Ctrl+V cola o que você copiou."],
    ["Salte para a última linha preenchida da coluna.", "Ctrl+↓", ["Ctrl+Home", "Enter"], "Ctrl+↓ corre até a última célula preenchida antes de um vazio."],
    ["Volte correndo para a célula A1.", "Ctrl+Home", ["Ctrl+↓", "Ctrl+Z"], "Ctrl+Home leva para a célula A1, de onde você estiver."],
    ["Edite a fórmula sem apagar o que está na célula.", "F2", ["F4", "Delete"], "F2 abre a célula para edição, com o cursor no fim."],
    ["Vá para a próxima aba da planilha.", "Ctrl+Page Down", ["Ctrl+Home", "Page Down"], "Ctrl+Page Down passa para a aba seguinte. Page Down só desce a tela."],
    ["Selecione tudo, daqui até o fim da coluna.", "Ctrl+Shift+↓", ["Ctrl+↓", "Shift+Enter"], "O Shift seleciona enquanto o Ctrl+↓ corre até o fim."]
  ];
  novo("atalho", "atalhos", 9, (f) => {
    const a = f.um(ATALHOS);
    return Object.assign({ tipo: "opcoes", teclas: true, cena: "Reflexo rápido, mão no teclado.", pergunta: a[0], porque: a[3], conf: { fixa: a[1] } }, cartas(f, a[1], a[2]));
  });

  novo("alca-sequencia", "alca", 13, (f) => {
    const p = f.um([5, 10, 20, 25]), a = f.int(1, 4) * p;
    return Object.assign({ tipo: "opcoes", cena: "O Celo selecionou A2 e A3 e arrastou a alça para baixo.", pergunta: "Que número aparece em A4?",
      grade: grade(["A"], [["Degrau"], [a], [a + p], ["?"]], { foco: ["A2", "A3"], alca: "A3" }),
      porque: "De " + a + " para " + (a + p) + " o passo é " + p + ", então o próximo é " + (a + 2 * p) + ".",
      conf: { fixa: n(a + 2 * p) } }, cartas(f, n(a + 2 * p), [n(a + p + 1), n(a)]));
  });
  novo("alca-um", "alca", 13, (f) => {
    const a = f.int(3, 9);
    return Object.assign({ tipo: "opcoes", cena: "Desta vez só A2 está selecionada. O Celo arrasta a alça.", pergunta: "Que número aparece em A3?",
      grade: grade(["A"], [["Tochas"], [a], ["?"]], { foco: ["A2"], alca: "A2" }),
      porque: "Com um número só, não há passo para descobrir: o Excel repete o " + a + ".",
      conf: { fixa: n(a) } }, cartas(f, n(a), [n(a + 1), n(a * 2)]));
  });
  novo("alca-dias", "alca", 11, (f) => {
    const L = f.um([["segunda", "terça", "quarta", "quinta", "sexta"], ["janeiro", "fevereiro", "março", "abril", "maio"]]), i = f.int(0, 2);
    return Object.assign({ tipo: "opcoes", cena: "Um rolo de calendário, e só A2 foi digitada.", pergunta: "Ao arrastar a alça, o que aparece em A3?",
      grade: grade(["A"], [["Ronda"], [L[i]], ["?"]], { foco: ["A2"], alca: "A2" }),
      porque: "O Excel conhece dias e meses: depois de " + L[i] + " vem " + L[i + 1] + ".",
      conf: { fixa: L[i + 1] } }, cartas(f, L[i + 1], [L[i], L[i + 2]]));
  });

  novo("ordem-valor", "ordem", 13, (f) => {
    const div = f.int(0, 1);
    if (div) { const c = f.int(2, 4), b = c * f.int(2, 5), a = b * f.int(2, 3) + c, certo = a - b / c, x = a - b; const alt = n(Math.round(x / c * 100) / 100);
      return Object.assign({ tipo: "opcoes", cena: "A runa da porta faz uma conta.", pergunta: "Quanto dá =" + a + "-" + b + "/" + c + "?",
        porque: "A divisão vem antes: " + b + " ÷ " + c + " = " + b / c + ", e " + a + " − " + b / c + " = " + certo + ".",
        conf: { formula: "=" + a + "-" + b + "/" + c } }, cartas(f, n(certo), [alt === n(certo) ? n(certo + 1) : alt, n(certo + c)])); }
    const a = f.int(2, 9), b = f.int(2, 6), c = f.int(3, 5);
    return Object.assign({ tipo: "opcoes", cena: "A runa da porta faz uma conta.", pergunta: "Quanto dá =" + a + "+" + b + "*" + c + "?",
      porque: "A multiplicação vem antes: " + b + " × " + c + " = " + b * c + ", mais " + a + " = " + (a + b * c) + ".",
      conf: { formula: "=" + a + "+" + b + "*" + c } }, cartas(f, n(a + b * c), [n((a + b) * c), n(a + b + c)]));
  });
  novo("ordem-parenteses", "ordem", 16, (f) => {
    const v = f.distintos(2, 3, 19);
    return Object.assign({ tipo: "opcoes", cena: "Poção de fúria: o Celo ataca com a soma das duas armas, em dobro.", pergunta: "Qual fórmula dobra a soma?",
      grade: grade(["A", "B"], [["Espada", v[0]], ["Adaga", v[1]]]),
      porque: "Os parênteses somam primeiro: (" + v[0] + " + " + v[1] + ") × 2 = " + (v[0] + v[1]) * 2 + ". Sem eles, só um valor dobra.",
      conf: { alvo: (v[0] + v[1]) * 2 } }, cartas(f, "=(B1+B2)*2", ["=B1+B2*2", "=B1*2+B2"]));
  });
  novo("porcento-desconto", "porcento", 16, (f) => {
    const p = f.um([10, 20, 25, 50]), v = f.int(2, 9) * 20;
    return Object.assign({ tipo: "opcoes", cena: "O ferreiro dá " + p + "% de desconto no escudo.", pergunta: "Qual fórmula calcula o novo preço?",
      grade: grade(["A", "B"], [["Item", "Preço"], ["Escudo", v]]),
      porque: "Sobra " + (100 - p) + "% do preço: " + v + " × (1 − " + p + "%) = " + n(v * (100 - p) / 100) + ". B2-" + p + "% tira só " + n(p / 100) + ".",
      conf: { alvo: v * (100 - p) / 100 } }, cartas(f, "=B2*(1-" + p + "%)", ["=B2-" + p + "%", "=B2/" + p + "%"]));
  });
  novo("porcento-valor", "porcento", 13, (f) => {
    const p = f.um([10, 20, 50]), v = f.int(2, 9) * 100;
    return Object.assign({ tipo: "opcoes", cena: "O imposto do reino é de " + p + "%.", pergunta: "Com B2 = " + v + ", quanto dá =B2*" + p + "%?",
      grade: grade(["A", "B"], [["Tesouro", "Ouro"], ["Baú real", v]]),
      porque: p + "% de " + v + " é " + v * p / 100 + ".",
      conf: { formula: "=B2*" + p + "%" } }, cartas(f, n(v * p / 100), [n(v * p), n(v - v * p / 100 === v * p / 100 ? v - 10 : v - v * p / 100)]));
  });

  const tabTaxa = (f, form) => { const v = f.distintos(3, 2, 15, 10); return grade(["A", "B", "C", "D"], [["Item", "Preço", "Taxa", "Moeda"], ["Elmo", v[0], form ? { f: form, v: "ƒ" } : null, 3], ["Capa", v[1], null, null], ["Bota", v[2], null, null]]); };
  novo("cifrao-toque", "cifrao", 15, (f) => {
    const g = tabTaxa(f); g.foco = ["D2"];
    return { tipo: "parte", cena: "A fórmula de C2 vai ser copiada para baixo, e a taxa mora só em D2.", pergunta: "Toque na parte que precisa do cifrão.", grade: g,
      partes: ["=", "B2", "*", "D2"], certa: 3, porque: "A taxa é uma só, então trave: =B2*$D$2. O B2 precisa andar para pegar B3 e B4.",
      conf: { cifrao: true } };
  });
  novo("cifrao-copia", "cifrao", 16, (f) => {
    const l = f.int(3, 4), g = tabTaxa(f, "=B2*$D$2"); g.foco = ["C" + l];
    return Object.assign({ tipo: "opcoes", cena: "Em C2 está =B2*$D$2.", pergunta: "Copiada para C" + l + ", como ela fica?", grade: g,
      porque: "B2 anda e vira B" + l + ". O $D$2 está travado e não sai do lugar.",
      conf: { copia: ["=B2*$D$2", l - 2] } }, cartas(f, "=B" + l + "*$D$2", ["=B" + l + "*$D$" + l, "=B2*$D$2"]));
  });
  novo("cifrao-solto", "cifrao", 16, (f) => {
    const l = f.int(3, 4), g = tabTaxa(f, "=B2*D2"); g.foco = ["C" + l];
    return Object.assign({ tipo: "opcoes", cena: "Em C2 está =B2*D2, sem nenhum cifrão.", pergunta: "Copiada para C" + l + ", como ela fica?", grade: g,
      porque: "Sem $, as duas referências andam. D" + l + " está vazia, e a conta daria 0.",
      conf: { copia: ["=B2*D2", l - 2] } }, cartas(f, "=B" + l + "*D" + l, ["=B" + l + "*D2", "=B2*D2"]));
  });
  novo("cifrao-tecla", "cifrao", 9, (f) =>
    Object.assign({ tipo: "opcoes", teclas: true, cena: "O cursor está em cima de D2, dentro da fórmula.", pergunta: "Que tecla transforma D2 em $D$2?",
      porque: "F4 coloca os cifrões. Apertando de novo, ela alterna os tipos de trava.", conf: { fixa: "F4" } }, cartas(f, "F4", ["F2", "Esc"])));

  novo("se-valor", "se", 15, (f) => {
    const lim = f.int(3, 8) * 10, v = f.um([lim, lim, lim - f.int(1, 9), lim + f.int(1, 9)]), ok = v >= lim;
    return Object.assign({ tipo: "opcoes", cena: "O escudo mágico decide sozinho.", pergunta: "O que o Celo faz?", formula: '=SE(B2>=' + lim + ';"Ataca";"Defende")',
      grade: grade(["A", "B"], [["", "Energia"], ["Celo", v]], { foco: ["B2"] }),
      porque: v + " >= " + lim + " é " + (ok ? "verdadeiro" + (v === lim ? " (o igual também vale)" : "") + ", então vale a primeira resposta." : "falso, então vale a segunda resposta."),
      conf: { formula: '=SE(B2>=' + lim + ';"Ataca";"Defende")' } }, cartas(f, ok ? "Ataca" : "Defende", [ok ? "Defende" : "Ataca", "VERDADEIRO"]));
  });
  novo("se-formula", "se", 18, (f) => {
    const lim = f.um([20, 30, 40]);
    return Object.assign({ tipo: "opcoes", cena: "Regra do Celo: com menos de " + lim + " de vida, ele bebe a poção. Senão, luta.", pergunta: "Qual fórmula segue a regra?",
      grade: grade(["A", "B"], [["", "Vida"], ["Celo", f.int(10, 90)]], { foco: ["B2"] }),
      porque: "Primeiro o teste (menor que " + lim + "), depois o que fazer se for verdade (Poção), por último o senão (Lutar).",
      conf: { regra: { cel: "B2", testes: [lim - 15, lim - 1, lim, lim + 1, lim + 30], espera: (x) => x < lim ? "Poção" : "Lutar" } } },
      cartas(f, '=SE(B2<' + lim + ';"Poção";"Lutar")', ['=SE(B2>' + lim + ';"Poção";"Lutar")', '=SE(B2<' + lim + ';"Lutar";"Poção")']));
  });
  novo("se-e", "se", 18, (f) => {
    const ou = f.int(0, 1), a = f.um([[12, 7], [6, 15], [14, 11], [5, 8]]), ok = ou ? a[0] >= 10 || a[1] >= 10 : a[0] >= 10 && a[1] >= 10, F = ou ? "OU" : "E";
    return Object.assign({ tipo: "opcoes", cena: "O portão pede duas chaves.", pergunta: "O que acontece com o portão?", formula: "=SE(" + F + '(B2>=10;C2>=10);"Abre";"Fecha")',
      grade: grade(["A", "B", "C"], [["", "Força", "Magia"], ["Celo", a[0], a[1]]]),
      porque: ou ? "OU aceita se pelo menos uma condição for verdadeira." + (ok ? "" : " Aqui nenhuma é.") : "E exige as duas condições verdadeiras." + (ok ? " Aqui as duas são." : " Aqui falta uma ou mais."),
      conf: { formula: "=SE(" + F + '(B2>=10;C2>=10);"Abre";"Fecha")' } }, cartas(f, ok ? "Abre" : "Fecha", [ok ? "Fecha" : "Abre", "#VALOR!"]));
  });

  novo("texto-junta", "texto", 14, (f) => {
    const p = f.um(nomes), t = f.um(["Dama", "Mestre", "Capitã", "Guarda"]);
    return Object.assign({ tipo: "opcoes", cena: "O arauto vai anunciar o próximo cavaleiro.", pergunta: "O que aparece na faixa?", formula: '=A2&" "&B2',
      grade: grade(["A", "B"], [["Título", "Nome"], [t, p]]),
      porque: 'O & cola os textos, e o " " do meio coloca o espaço entre eles.',
      conf: { formula: '=A2&" "&B2' } }, cartas(f, t + " " + p, [t + p, t + "&" + p]));
  });

  novo("erro-largura", "erros", 11, (f) =>
    Object.assign({ tipo: "opcoes", cena: "O ogro ficou espremido numa coluna estreita.", pergunta: "Qual golpe conserta o ######?",
      grade: grade(["A", "B"], [["Tesouro", "Ouro"], ["Baú", { v: "######" }]], { foco: ["B2"], estreita: "B" }),
      porque: "A conta está certa, só não cabe. Alargue a coluna e o número aparece.", conf: { fixa: "Alargar a coluna B" } },
      cartas(f, "Alargar a coluna B", ["Refazer a conta", "Apagar a célula B2"])));
  novo("erro-div", "erros", 14, (f) => {
    const z = f.int(2, 5), o = f.distintos(4, 2, 9, 12), c = [2, 3, 4, 6].map((x) => x);
    const linhas = o.map((x, i) => i + 2 === z ? [x, 0, { v: "#DIV/0!" }] : [x, c[i], x / c[i]]);
    return { tipo: "celula", cena: "O ouro foi dividido pelos cavaleiros de cada grupo. Em C está Ouro ÷ Grupo.", pergunta: "Toque na célula que causou o #DIV/0!.",
      grade: grade(["A", "B", "C"], [["Ouro", "Grupo", "Cada um"], ...linhas], { tocar: ["A2", "A3", "A4", "A5", "B2", "B3", "B4", "B5"] }),
      certa: "B" + z, porque: "B" + z + " é zero, e não existe divisão por zero. Conserte o divisor e o erro some.", conf: { zero: true } };
  });
  novo("erro-nome", "erros", 12, (f) => {
    const q = f.um([["=SOMAR(B2:B5)", "=SOMA(B2:B5)", "=MÁXIMO(B2:B5)", "SOMA"], ["=MÍNINO(B2:B5)", "=MÍNIMO(B2:B5)", "=SOMA(B2:B5)", "MÍNIMO"], ["=CONTNUM(B2:B5)", "=CONT.NÚM(B2:B5)", "=MÉDIA(B2:B5)", "CONT.NÚM"]]);
    return Object.assign({ tipo: "opcoes", cena: "O fantasma sem nome se esconde numa fórmula.", pergunta: "Qual delas mostra #NOME?",
      porque: "O Excel não conhece esse nome. O certo é " + q[3] + ".", conf: { nome: true } }, cartas(f, q[0], [q[1], q[2]]));
  });
  novo("erro-valor", "erros", 14, (f) => {
    const v = f.distintos(6, 11, 49), z = f.int(0, 2), t = f.um(["dez", "vinte", "trinta"]);
    return { tipo: "celula", cena: "Em C está Espada + Escudo. Uma das contas deu #VALOR!.", pergunta: "Toque na célula que causou o erro.",
      grade: grade(["A", "B", "C"], [["Espada", "Escudo", "Total"], ...[0, 1, 2].map((i) => i === z ? [v[i], t, { v: "#VALOR!" }] : [v[i], v[i + 3], v[i] + v[i + 3]])], { tocar: ["A2", "A3", "A4", "B2", "B3", "B4"] }),
      certa: "B" + (z + 2), porque: "“" + t + "” é texto, e o sinal + só soma números. Troque pelo número.", conf: { texto: true } };
  });
  novo("erro-nd", "erros", 14, (f) => {
    const it = f.alguns(itens, 5), v = f.distintos(4, 2, 19, 5);
    return Object.assign({ tipo: "opcoes", cena: "A gosma perdida responde #N/D.", pergunta: "Por que a fórmula deu #N/D?", formula: '=PROCV("' + it[4] + '";A2:B5;2;FALSO)',
      grade: grade(["A", "B"], [["Item", "Preço"], ...v.map((x, i) => [it[i], x])]),
      porque: "#N/D quer dizer não disponível: " + it[4] + " não está na primeira coluna da lista.", conf: { fixa: it[4] + " não está na lista" } },
      cartas(f, it[4] + " não está na lista", ["A coluna está estreita", "O preço é zero"]));
  });
  novo("erro-ref", "erros", 14, (f) =>
    Object.assign({ tipo: "opcoes", cena: "Antes estava certo. Agora a fórmula virou =B2+#REF!", pergunta: "O que aconteceu?",
      grade: grade(["A", "B"], [["Item", "Ouro"], ["Baú", f.int(20, 90)], ["Total", { v: "#REF!" }]], { foco: ["B3"] }),
      porque: "#REF! é referência perdida: apagaram uma linha ou coluna que a fórmula usava. Ctrl+Z traz de volta.", conf: { fixa: "Apagaram uma célula que ela usava" } },
      cartas(f, "Apagaram uma célula que ela usava", ["Dividiram por zero", "A coluna está estreita"])));
  novo("erro-seerro", "erros", 17, (f) =>
    Object.assign({ tipo: "opcoes", cena: "Quando a divisão der erro, o Celo quer ver 0 no lugar.", pergunta: "Qual fórmula faz isso?",
      grade: grade(["A", "B", "C"], [["Ouro", "Grupo", "Cada um"], [f.int(2, 9) * 10, 0, { v: "#DIV/0!" }]], { foco: ["C2"] }),
      porque: "SEERRO tenta a conta e, se der erro, mostra o segundo valor.", conf: { alvo: 0 } },
      cartas(f, "=SEERRO(A2/B2;0)", ["=SE(A2/B2;0)", "=A2/B2+0"])));
  novo("erro-qual", "erros", 12, (f) => {
    const q = f.um([["=B2/0", "#DIV/0!", ["#NOME?", "#N/D"], "Divisão por zero não existe, e o Excel avisa com #DIV/0!."],
      ["=SOMMA(B2:B4)", "#NOME?", ["#DIV/0!", "#REF!"], "SOMMA não existe: o Excel não reconhece o nome."],
      ['="espada"+5', "#VALOR!", ["#NOME?", "#DIV/0!"], "Não dá para somar um texto com um número."]]);
    return Object.assign({ tipo: "opcoes", cena: "Um monstro vai nascer desta fórmula.", pergunta: "Qual erro aparece?", formula: q[0], porque: q[3], conf: { formula: q[0] } }, cartas(f, q[1], q[2]));
  });

  novo("circular-ver", "circular", 15, (f) => {
    const v = f.distintos(3, 11, 59);
    return Object.assign({ tipo: "opcoes", cena: "A bruxa escreveu =SOMA(B2:B5) dentro da própria B5.", pergunta: "Qual é o problema?",
      grade: grade(["A", "B"], [["Poção", "Ouro"], ["Azul", v[0]], ["Verde", v[1]], ["Roxa", v[2]], ["Total", { v: "0" }]], { foco: ["B5"] }),
      porque: "B5 está dentro de B2:B5, então a fórmula tenta somar ela mesma. Isso é referência circular.", conf: { fixa: "Ela soma a si mesma" } },
      cartas(f, "Ela soma a si mesma", ["Falta o cifrão", "A coluna está estreita"]));
  });
  novo("circular-conserta", "circular", 16, (f) => {
    const v = f.distintos(3, 11, 59);
    return Object.assign({ tipo: "opcoes", cena: "O total vai morar em B5, e o feitiço do círculo está armado.", pergunta: "Qual fórmula é segura em B5?",
      grade: grade(["A", "B"], [["Poção", "Ouro"], ["Azul", v[0]], ["Verde", v[1]], ["Roxa", v[2]], ["Total", null]], { foco: ["B5"] }),
      porque: "=SOMA(B2:B4) para antes de B5. As outras incluem a própria B5 e giram em círculo.", conf: { semCirculo: "B5", alvo: v[0] + v[1] + v[2] } },
      cartas(f, "=SOMA(B2:B4)", ["=SOMA(B2:B5)", "=SOMA(B2:B6)"]));
  });

  function listaRep(f, fonte, total, qtd) { const a = f.um(fonte), r = f.alguns(fonte.filter((x) => x !== a), 2), v = []; for (let i = 0; i < total; i++) v.push(i < qtd ? a : r[i % 2]); return [a, f.mistura(v)]; }
  novo("contse-formula", "contse", 17, (f) => {
    const [a, v] = listaRep(f, bichos, 5, f.int(2, 3));
    return Object.assign({ tipo: "opcoes", cena: "O vigia anotou quem passou pelo portão.", pergunta: "Qual fórmula conta quantas vezes aparece " + a + "?",
      grade: grade(["A"], [["Monstro"], ...v.map((x) => [x])]),
      porque: "CONT.SE conta só as células iguais ao critério: " + v.filter((x) => x === a).length + ".", conf: { alvo: v.filter((x) => x === a).length } },
      cartas(f, '=CONT.SE(A2:A6;"' + a + '")', ["=CONT.VALORES(A2:A6)", '=SOMA(A2:A6;"' + a + '")']));
  });
  novo("contse-maior", "contse", 17, (f) => {
    const lim = f.um([40, 50, 60]), ac = f.int(1, 2), v = f.mistura([lim, ...f.distintos(ac, lim + 1, lim + 35), ...f.distintos(4 - ac, 10, lim - 1)]), c = v.filter((x) => x >= lim).length;
    return Object.assign({ tipo: "opcoes", cena: "Só passa quem tem força para a ponte.", pergunta: 'Quanto dá =CONT.SE(B2:B6;">=' + lim + '")?',
      grade: grade(["A", "B"], [["Guarda", "Força"], ...f.alguns(nomes, 5).map((x, i) => [x, v[i]])]),
      porque: ">= conta os maiores e também o igual a " + lim + ". São " + c + ".", conf: { formula: '=CONT.SE(B2:B6;">=' + lim + '")' } }, cartas(f, n(c), [n(c - 1), n(5)]));
  });
  novo("somase", "contse", 19, (f) => {
    const [a, v] = listaRep(f, ["Norte", "Sul", "Leste", "Oeste"], 5, 2), o = f.distintos(5, 11, 69), t = v.reduce((s, x, i) => s + (x === a ? o[i] : 0), 0);
    return Object.assign({ tipo: "opcoes", cena: "Cada torre mandou sacos de ouro.", pergunta: "Qual fórmula soma só o ouro da torre " + a + "?",
      grade: grade(["A", "B"], [["Torre", "Ouro"], ...v.map((x, i) => [x, o[i]])]),
      porque: "SOMASE olha o critério na coluna A e soma os valores da coluna B: " + t + ".", conf: { alvo: t } },
      cartas(f, '=SOMASE(A2:A6;"' + a + '";B2:B6)', ['=CONT.SE(A2:A6;"' + a + '")', "=SOMA(B2:B6)"]));
  });

  novo("procv-celula", "procv", 18, (f) => {
    const it = f.alguns(itens, 4), k = f.int(0, 3), c = f.int(2, 3), p = f.distintos(4, 2, 19, 5), w = f.distintos(4, 1, 9);
    const t = []; for (let l = 2; l < 6; l++) t.push("A" + l, "B" + l, "C" + l);
    return { tipo: "celula", cena: "O arco do PROCV já está mirando.", pergunta: "Toque na célula que ela devolve.", formula: '=PROCV("' + it[k] + '";A2:C5;' + c + ";FALSO)",
      grade: grade(["A", "B", "C"], [["Item", "Preço", "Peso"], ...it.map((x, i) => [x, p[i], w[i]])], { tocar: t }),
      certa: "ABC"[c - 1] + (k + 2), porque: "Acha " + it[k] + " na primeira coluna e anda até a coluna " + c + " da tabela.", conf: { formula: '=PROCV("' + it[k] + '";A2:C5;' + c + ";FALSO)" } };
  });
  novo("procv-numero", "procv", 17, (f) => {
    const it = f.alguns(itens, 4), k = f.int(0, 3), c = f.int(2, 3), p = f.distintos(4, 2, 19, 5), w = f.distintos(4, 1, 9);
    return Object.assign({ tipo: "opcoes", cena: "Falta um número na mira do arco.", pergunta: "Que número traz o " + (c === 2 ? "preço" : "peso") + "?", formula: '=PROCV("' + it[k] + '";A2:C5;▢;FALSO)',
      grade: grade(["A", "B", "C"], [["Item", "Preço", "Peso"], ...it.map((x, i) => [x, p[i], w[i]])]),
      porque: (c === 2 ? "Preço" : "Peso") + " é a coluna " + c + " da tabela, contando a partir de A.", conf: { buraco: c === 2 ? p[k] : w[k] } }, cartas(f, String(c), ["1", String(5 - c)]));
  });
  novo("procv-formula", "procv", 19, (f) => {
    const it = f.alguns(itens, 4), k = f.int(0, 3), p = f.distintos(4, 2, 19, 5);
    return Object.assign({ tipo: "opcoes", cena: "O mercador tem pressa.", pergunta: "Qual fórmula traz o preço de " + it[k] + "?",
      grade: grade(["A", "B"], [["Item", "Preço"], ...it.map((x, i) => [x, p[i]])]),
      porque: "A ordem é: o que procurar, a tabela, o número da coluna e FALSO para achar o igual.", conf: { alvo: p[k] } },
      cartas(f, '=PROCV("' + it[k] + '";A2:B5;2;FALSO)', ['=PROCV("' + it[k] + '";A2:B5;1;FALSO)', '=PROCV(A2:B5;"' + it[k] + '";2;FALSO)']));
  });

  /* o que cada fase treina */
  const FASES = [
    ["soma", "intervalo"], ["contagem", "extremos"], ["media", "alca"], ["erros:erro-largura", "atalhos"],
    ["ordem", "porcento"], ["cifrao"], ["se", "erros:erro-nome"], ["circular", "cifrao"],
    ["contse", "erros:erro-valor"], ["erros:erro-div,erro-seerro,erro-qual", "texto"], ["procv", "erros:erro-nd"], ["se", "procv", "erros:erro-ref"]
  ];

  /* encontro do curso em que cada conteúdo aparece */
  const ENC_ALVO = { "erros:erro-largura": 4, "erros:erro-nd": 11, "erros:erro-div,erro-seerro,erro-qual": 15, "erros:erro-ref": 6 };
  CA1.encontroDe = (a) => ENC_ALVO[a] || CONCEITOS[a.split(":")[0]].enc;
  CA1.CONCEITOS = CONCEITOS;
  CA1.MODELOS = M;
  CA1.CONTEUDO_FASES = FASES;
  /* sobram duas respostas: a certa e uma parecida com ela */
  function duas(p, rng) {
    const perto = CA1.duas ? CA1.duas.parecido : () => 0;
    if (p.opcoes && p.opcoes.length > 2) { const c = p.opcoes[p.certa], E = p.opcoes.filter((_, i) => i !== p.certa).sort((a, b) => perto(b, c) - perto(a, c)), e = rng() < .65 ? E[0] : E[1]; p.opcoes = rng() < .5 ? [c, e] : [e, c]; p.certa = p.opcoes.indexOf(c); }
    if (p.tipo === "celula" && p.grade.tocar.length > 2) { const val = (id) => { let v = p.grade.linhas[+id.slice(1) - 1][p.grade.cols.indexOf(id[0])]; if (v && typeof v === "object") v = v.v; return typeof v === "number" ? v : NaN; }, c = p.certa, d = (id) => (id[0] === c[0] ? 0 : 1e6) + (Math.abs(val(id) - val(c)) || 0) + rng() * .5; p.grade.tocar = [c, p.grade.tocar.filter((x) => x !== c).map((x) => [d(x), x]).sort((a, b) => a[0] - b[0])[0][1]]; }
  }
  CA1.sortearPergunta = function (rng, alvo, evitar) {
    const [conceito, so] = alvo.split(":"); const ids = so ? so.split(",") : null;
    let v = M.filter((m) => m.conceito === conceito && (!ids || ids.includes(m.id)));
    const w = v.filter((m) => !(evitar || []).includes(m.id)); if (w.length) v = w;
    const m = v[Math.floor(rng() * v.length)];
    let p; do p = m.faz(ferramentas(rng)); while (p.opcoes && new Set(p.opcoes).size < p.opcoes.length); // nunca duas cartas iguais
    duas(p, rng); p.id = m.id; p.conceito = conceito; p.alvo = alvo; p.seg = m.seg; return p;
  };
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
