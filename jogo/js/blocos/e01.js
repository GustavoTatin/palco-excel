/* Bloco 1 · E01 Navegar sem procurar. Só conteúdo: comandos, situações, fases e chefe.
   Fonte: PALCO, encontro E01 (10 mágicas, Pista Ninja e Caça ao Tesouro). */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
    (CA1.BLOCOS = CA1.BLOCOS || []).push({
    id: "E01", encontro: 1, nome: "Navegar sem procurar", titulo: "Bosque dos Saltos",
    comandos: {
      endereco: { nome: "Ler um endereço", licao: "e01-endereco", teclas: "Coluna e linha", golpe: ["Endereço", "corte"], bicho: "placa", vilao: "Placa Trocada", outros: [["bruxa", "Bruxa do Endereço"]],
        faz: "Toda célula tem nome: a letra da coluna e o número da linha.", onde: "Falar com alguém sobre a mesma célula.",
        dica: "Suba até a letra e siga até o número: o que está escrito nas bordas?", porque: "Endereço é a letra da coluna e depois o número da linha, sempre nessa ordem." },
      salto:    { nome: "O salto", licao: "e01-ctrl-seta", teclas: "Ctrl + ↓", golpe: ["Salto", "corte"], bicho: "centolinha", vilao: "Centolinha", outros: [["ogro", "Ogro da Trilha"], ["oca", "Boca Oca da Trilha"]],
        faz: "Leva o cursor até a borda do bloco de dados, sem rolar.", onde: "Chegar ao último lançamento de uma lista de 2.000 linhas.",
        dica: "Olhe os vazios: em que célula cheia o bloco acaba?", porque: "Ctrl + seta para na última célula cheia antes do vazio. Se a próxima já é vazia, pula até a primeira cheia." },
      esquina:  { nome: "Virar a esquina", licao: "e01-ctrl-seta", semLicao: true, teclas: "Ctrl + → e Ctrl + ↓", golpe: ["Esquina", "corte"], bicho: "oca", vilao: "Boca Oca", outros: [["morcego", "Morcego da Esquina"], ["placa", "Placa sem Rumo"]],
        faz: "Combina saltos para os lados e para baixo até qualquer canto da planilha.", onde: "Ir do primeiro mês ao total do ano sem tocar no mouse.",
        dica: "Comece pela bandeira: de qual borda dá para saltar até ela?", porque: "Cada salto para numa borda. Planeje a partir do destino: que borda fica na mesma linha ou na mesma coluna dele?" },
      extremos: { nome: "Os extremos", licao: "e01-extremos", teclas: "Ctrl + End e Ctrl + Home", golpe: ["Extremos", "raio"], bicho: "oca", vilao: "Boca Oca do Canto", outros: [["fantasma", "Fantasma do Canto"]],
        faz: "Ctrl + End vai à última célula usada. Ctrl + Home volta para A1.", onde: "Descobrir até onde vai uma planilha que você nunca viu.",
        dica: "Qual é a última linha com algo escrito? E a última coluna?", porque: "Ctrl + End vai ao cruzamento da última linha usada com a última coluna usada, mesmo que essa célula esteja vazia." },
      irpara:   { nome: "Ir para", licao: "e01-ir-para", teclas: "F5", golpe: ["Ir para", "raio"], bicho: "placa", vilao: "Placa Trocada", outros: [["bruxa", "Bruxa do Endereço"]],
        faz: "Você digita o endereço e chega na hora, esteja onde estiver.", onde: "Conferir a célula que alguém citou num recado: \"veja a AZ417\".",
        dica: "Você já sabe o endereço exato?", porque: "Endereço é sempre coluna e depois linha: letra primeiro, número depois. Com ele em mãos, F5 chega em um passo." },
      pagina:   { nome: "Página a página", licao: "e01-folhear", teclas: "Page Down", golpe: ["Página", "chuva"], bicho: "centolinha", vilao: "Centolinha Comprida", outros: [["ogro", "Ogro da Lista"]],
        faz: "Folheia uma tela inteira por vez, olhando os dados.", onde: "Passar os olhos numa lista procurando algo marcado.",
        dica: "Você precisa ver o caminho ou só chegar ao fim?", porque: "Ctrl + ↓ passa por cima sem mostrar nada. Page Down vira uma tela por vez, e você enxerga tudo." },
      barra:    { nome: "Soma sem fórmula", licao: "e01-rodape", teclas: "Selecione e olhe embaixo", golpe: ["Barra de status", "chuva"], bicho: "diabrete", vilao: "Diabrete da Conta",
        faz: "A barra de status mostra Média, Contagem e Soma do que está selecionado.", onde: "Conferir um total no meio de uma reunião, sem escrever nada.",
        dica: "O que a barra de status mostra quando as células certas estão selecionadas?", porque: "Shift segura a seleção enquanto o cursor salta. Com o trecho selecionado, a barra de status já traz a conta pronta." },
      localizar: { nome: "Localizar", licao: "e01-localizar", teclas: "Ctrl + L", golpe: ["Localizar", "raio"], bicho: "guarda", vilao: "Guarda-Tudo", outros: [["fantasma", "Fantasma Esquecido"]],
        faz: "Procura uma palavra na planilha inteira e leva o cursor até ela.", onde: "Achar um nome numa planilha com centenas de linhas.",
        dica: "Você sabe o endereço ou só sabe a palavra?", porque: "Sabe o endereço? F5. Sabe só a palavra? Ctrl + L: o Excel lê tudo e para nela." },
      estica:   { nome: "Esticar com Shift", licao: "e01-shift-seta", teclas: "Shift + seta", golpe: ["Shift", "corte"], bicho: "morcego", vilao: "Morcego da Muralha",
        faz: "Segura o começo da seleção e estica célula por célula.", onde: "Pegar só três células no meio de uma tabela cheia.",
        dica: "Quantas células para o lado? E quantas para baixo?", porque: "Shift + seta estica uma célula por vez. Com Ctrl junto, a seleção corre até a borda e passa do ponto." },
      selecao:  { nome: "Selecionar até a borda", licao: "e01-ctrl-shift-seta", teclas: "Ctrl + Shift + seta", golpe: ["Seleção", "chuva"], bicho: "ogro", vilao: "Ogro do Pátio", outros: [["guarda", "Guarda-Portão"]],
        faz: "Seleciona de onde você está até a borda do bloco.", onde: "Pegar uma tabela inteira para copiar ou formatar.",
        dica: "O que o Shift faz enquanto o cursor salta?", porque: "Shift segura a seleção enquanto o cursor salta. Para um bloco, estique para um lado e depois para o outro." },
      regiao:   { nome: "A região toda", licao: "e01-regiao", teclas: "Ctrl + T", golpe: ["Região", "trava"], bicho: "oca", vilao: "Boca Oca da Ilha",
        faz: "Seleciona tudo o que está grudado na célula atual, com buraco e tudo.", onde: "Selecionar uma tabela que tem células vazias.",
        dica: "O bloco tem buracos? O salto pararia neles?", porque: "Ctrl + Shift + seta para nos buracos. Ctrl + T pega a região toda em volta do cursor." },
      conta:    { nome: "Máximo e contagem", licao: "e01-rodape-mais", teclas: "Toque na barra de status", golpe: ["Máximo", "chuva"], bicho: "diabrete", vilao: "Diabrete Contador", outros: [["ogro", "Ogro da Balança"]],
        faz: "Liga outras contas na barra: Máximo, Mínimo e Contagem Numérica.", onde: "Achar o maior valor de uma coluna sem classificar.",
        dica: "Essa conta já aparece na barra ou precisa ser ligada?", porque: "No Excel é o botão direito na barra de status. A Contagem conta tudo o que está preenchido. A Contagem Numérica conta só números." },
      abas:     { nome: "Trocar de aba", licao: "e01-abas", teclas: "Ctrl + Page Down", golpe: ["Troca de aba", "trava"], bicho: "guarda", vilao: "Guarda-Abas", outros: [["fantasma", "Fantasma do Cofre"]],
        faz: "Passa para a aba seguinte. Ctrl + Page Up volta para a anterior.", onde: "Conferir o mesmo item em janeiro, fevereiro e março.",
        dica: "Veja as guias embaixo: a aba que você quer está à direita ou à esquerda?", porque: "Ctrl + Page Down vai para a guia da direita e Ctrl + Page Up para a da esquerda. O cursor de cada aba fica guardado." },
      ponteiro: { nome: "Mover e copiar", licao: "e01-mover-copiar", teclas: "Arrastar pela borda", golpe: ["Ponteiro", "trava"], bicho: "bruxa", vilao: "Bruxa da Mudança",
        faz: "Pela borda, a célula muda de lugar. Com Ctrl segurado, fica uma cópia.", onde: "Reorganizar um quadro sem recortar e colar.",
        dica: "No fim, a célula de origem fica vazia ou continua cheia?", porque: "Pela borda você move, e a origem fica vazia. Com Ctrl na borda você copia. Pelo meio da célula você só seleciona." },
      alca:     { nome: "A alça", licao: "e01-alca", teclas: "Quadradinho do canto", golpe: ["Alça", "chuva"], bicho: "centolinha", vilao: "Centolinha Falhada", outros: [["diabrete", "Diabrete Repetido"]],
        faz: "Continua uma sequência ou repete um valor nas células vizinhas.", onde: "Preencher os dias do mês sem digitar um por um.",
        dica: "Uma célula mostra o passo da sequência? Ou são precisas duas?", porque: "Um número sozinho se repete. Para o Excel descobrir o passo, selecione os dois primeiros. Dias, meses e \"Baú 1\" continuam com um só." }
    },
    /* situações: cada comando aparece em formas diferentes, para a pessoa pensar e não decorar */
    situacoes: {
      endereco: [
        { id: "i2", tipo: "endereco", forma: "digita", cfg: {}, cena: ["O baú está aqui na tela, sem placa."], pergunta: "Qual é o endereço do baú?" },
        { id: "i6", tipo: "endereco", forma: "prever", cfg: { onde: 1 }, cena: ["O recado diz só isto: {END}.", "A carta tem de chegar em {END}."], pergunta: "Toque na célula {END}." },
        { id: "i7", tipo: "endereco", forma: "digita", cfg: { quem: 1 }, cena: ["Cada coisa mora num endereço.", "O guarda anotou {END} e esqueceu o que havia lá."], pergunta: "O que está guardado em {END}?" }
      ],
      localizar: [
        { id: "q1", tipo: "procura", forma: "fazer", cfg: {}, cena: ["Você sabe a palavra, mas não o lugar.", "São centenas de linhas e colunas de tralha."], pergunta: "Pare o cursor em {PALAVRA}, num toque." },
        { id: "q2", tipo: "procura", forma: "digita", cfg: {}, cena: ["O número à direita da palavra é o preço."], pergunta: "Quanto custa {PALAVRA}?" },
        { id: "z3", forma: "situacao", roteiro: "e01-sit-cliente" },
        { id: "z4", forma: "situacao", roteiro: "e01-sit-preco-outra-aba" }
      ],
      estica: [
        { id: "h1", tipo: "trecho", forma: "fazer", cfg: {}, cena: ["Só o pedaço marcado da muralha precisa de reparo.", "O bloco todo está cheio, e você quer só um pedaço."], pergunta: "Selecione exatamente {FAIXA}." }
      ],
      selecao: [
        { id: "b2", tipo: "bloco", forma: "fazer", cfg: {}, cena: ["O Celo está no canto de cima do pátio."], pergunta: "Selecione o bloco inteiro, e só ele." },
        { id: "b6", tipo: "bloco", forma: "fazer", cfg: {}, cena: ["O escriba vai copiar só esta tabela."], pergunta: "Selecione a tabela, de ponta a ponta." },
        { id: "z5", forma: "situacao", roteiro: "e01-sit-so-qtd" }
      ],
      regiao: [
        { id: "b4", tipo: "bloco", forma: "fazer", cfg: { ilha: 1 }, cena: ["Esta ilha tem buracos, e o Celo está dentro dela."], pergunta: "Selecione a ilha inteira num toque.", porque: "Ctrl + Shift + seta para nos buracos. Ctrl + T pega a região toda em volta do cursor, com buraco e tudo.", dica: "Que comando pega a região toda em volta do cursor?" },
        { id: "z6", forma: "situacao", roteiro: "e01-sit-tabela-furada" }
      ],
      salto: [
        { id: "s1", tipo: "coluna", forma: "fazer", cfg: { saltos: 1 }, cena: ["O último item se escondeu no fim da trilha. São dezenas de linhas.", "O último item da fila guarda a bandeira."], pergunta: "Chegue à bandeira com poucos toques.", dica: "A bandeira está na última célula cheia. Que salto para exatamente nela?" },
        { id: "s2", tipo: "coluna", forma: "prever", cfg: { saltos: 1 }, cena: ["O Celo vai apertar Ctrl + ↓ uma vez.", "Antes de saltar, um cavaleiro mede a distância."], pergunta: "Toque na célula onde o cursor vai parar." },
        { id: "s3", tipo: "coluna", forma: "fazer", cfg: { saltos: 3, mapa: 1 }, cena: ["A trilha tem buracos. A bandeira está depois do vazio.", "Uma ponte caiu no meio do caminho e deixou linhas vazias."], pergunta: "Chegue à bandeira contando cada parada." },
        { id: "s4", tipo: "coluna", forma: "fazer", cfg: { curto: 1 }, cena: ["Cuidado: aqui a bandeira está perto, no meio do bloco."], pergunta: "Chegue à bandeira sem passar dela.", porque: "Ctrl + ↓ só para em bordas. Para uma célula no meio do bloco, bem perto, a seta sozinha resolve." },
        { id: "s5", tipo: "coluna", forma: "fazer", cfg: { saltos: 1, meio: 1 }, cena: ["O fim fica longe, e a bandeira está {N} antes dele.", "O vigia parou {N} antes da última célula cheia."], pergunta: "Chegue à bandeira. Dá para passar dela e voltar.", dica: "Que salto chega à última célula cheia? E como voltar {N}?", porque: "Salte até a borda com Ctrl + ↓ e volte com a seta sozinha. Saltar e corrigir é mais rápido que andar tudo." },
        { id: "s6", tipo: "coluna", forma: "fazer", cfg: { saltos: 2, sobe: 1, mapa: 1 }, cena: ["O Celo está no fim da trilha e esqueceu a espada lá atrás."], pergunta: "Volte até a bandeira." },
        { id: "s7", tipo: "coluna", forma: "qual", cfg: {}, cena: ["O rastro mostra de onde o cursor saiu e onde ele parou."], pergunta: "Que tecla fez esse caminho de uma vez?" },
        { id: "s8", tipo: "coluna", forma: "prever", cfg: { saltos: 2 }, cena: ["Agora são dois saltos seguidos."], pergunta: "Ctrl + ↓ duas vezes. Onde o cursor para?" },
        { id: "z1", forma: "situacao", roteiro: "e01-sit-ultimo-preco" }
      ],
      esquina: [
        { id: "e1", tipo: "rota", forma: "fazer", cfg: { par: 2 }, cena: ["O caminho reto está fechado."], pergunta: "Vire a esquina e chegue à bandeira." },
        { id: "e2", tipo: "rota", forma: "prever", cfg: { par: 2 }, cena: ["Leia os dois comandos e siga com os olhos, sem tocar."], pergunta: "Onde o cursor para no fim?" },
        { id: "e3", tipo: "rota", forma: "fazer", cfg: { par: 3 }, cena: ["O labirinto só tem saída para quem planeja.", "As tochas se apagaram. Pense a rota antes do primeiro salto."], pergunta: "Chegue à bandeira. Planeje antes de tocar." },
        { id: "e4", tipo: "rota", forma: "fazer", cfg: { par: 4, densidade: .38 }, cena: ["Quatro saltos, nenhum a mais.", "Aqui a primeira ideia quase sempre passa do ponto."], pergunta: "Ache a rota até a bandeira." }
      ],
      extremos: [
        { id: "x1", tipo: "extremos", forma: "fazer", cfg: {}, cena: ["Ninguém sabe até onde vai este celeiro."], pergunta: "Vá à última célula usada, onde está a bandeira.", dica: "Daqui não dá para ver o fim. Que comando vai direto à última célula usada?" },
        { id: "x2", tipo: "extremos", forma: "prever", cfg: {}, cena: ["Alguém deixou uma nota solta longe da lista.", "Repare no que está fora da tabela."], pergunta: "Onde Ctrl + End vai parar? Toque na célula." },
        { id: "x3", tipo: "extremos", forma: "digita", cfg: {}, cena: ["O rei quer saber o tamanho do celeiro."], pergunta: "Qual é o número da última linha usada desta aba?", dica: "Vá à última célula usada e leia a linha dela no endereço." },
        { id: "x4", tipo: "extremos", forma: "fazer", cfg: { canto: 1 }, cena: ["A bandeira está na última linha, mas na coluna A."], pergunta: "Chegue lá em no máximo dois toques.", dica: "Um comando leva ao canto. Que tecla volta para a coluna A?", porque: "Ctrl + End leva ao canto. Home sozinho volta para a coluna A da mesma linha." },
        { id: "x5", tipo: "extremos", forma: "fazer", cfg: { volta: 1 }, cena: ["O Celo se perdeu no fim do mundo."], pergunta: "Volte para A1 num toque só.", dica: "Que comando volta para A1, esteja onde estiver?" },
        { id: "x6", tipo: "extremos", forma: "digita", cfg: { coluna: 1 }, cena: ["O mapa tem uma nota perdida lá para a direita."], pergunta: "Qual é a letra da última coluna usada?", dica: "Vá à última célula usada e leia a coluna dela no endereço." }
      ],
      irpara: [
        { id: "i1", tipo: "endereco", forma: "fazer", cfg: { pulos: 1 }, cena: ["O baú está longe, mas o endereço ficou escrito.", "Um recado: \"está na célula que escrevi aí\"."], pergunta: "Vá direto ao baú, em um toque." },
        { id: "i3", tipo: "endereco", forma: "fazer", cfg: { pulos: 2 }, cena: ["Cada pista leva a outra pista."], pergunta: "Siga os endereços até o baú." },
        { id: "i4", tipo: "endereco", forma: "fazer", cfg: { pulos: 1, fala: 1 }, cena: ["Desta vez o recado veio por extenso."], pergunta: "Monte o endereço e vá até o baú." },
        { id: "i5", tipo: "endereco", forma: "fazer", cfg: { faixa: 1, placa: "Selecione" }, cena: ["O mapa pede a caixa inteira, de um canto ao outro."], pergunta: "Selecione o intervalo escrito, em um toque.", porque: "O F5 também aceita intervalo: canto de cima, dois-pontos, canto de baixo. Ele já chega selecionado." },
        { id: "z2", forma: "situacao", roteiro: "e01-sit-recado" }
      ],
      pagina: [
        { id: "p1", tipo: "lista", forma: "digita", cfg: {}, cena: ["Um nome da lista de convidados foi pintado de amarelo.", "O espião está na lista, com o nome em amarelo."], pergunta: "Em que linha da planilha ele está?" },
        { id: "p2", tipo: "lista", forma: "digita", cfg: { conta: 1 }, cena: ["Alguns nomes foram pintados de amarelo. Podem estar em qualquer lugar."], pergunta: "Quantos nomes pintados há na lista toda?" }
      ],
      barra: [
        { id: "b1", tipo: "carga", forma: "digita", cfg: { mede: "soma" }, cena: ["O guarda da ponte quer o peso total da carroça."], pergunta: "Quanto soma a coluna Qtd?" },
        { id: "b3", tipo: "carga", forma: "digita", cfg: { mede: "media" }, cena: ["O cozinheiro quer saber a média por item."], pergunta: "Qual é a média da coluna Qtd?" },
        { id: "b5", tipo: "carga", forma: "digita", cfg: { mede: "contagem" }, cena: ["O escudeiro perdeu a conta das linhas da carroça."], pergunta: "Quantos itens têm quantidade anotada?" }
      ],
      conta: [
        { id: "c1", tipo: "carga", forma: "digita", cfg: { mede: "max" }, cena: ["Só o item mais numeroso paga pedágio."], pergunta: "Qual é o maior valor da coluna Qtd?" },
        { id: "c2", tipo: "carga", forma: "digita", cfg: { mede: "contnum", texto: 1 }, cena: ["Alguns itens estão anotados como \"falta\"."], pergunta: "Quantas células da coluna Qtd têm número?" },
        { id: "c3", tipo: "carga", forma: "digita", cfg: { mede: "min", texto: 1 }, cena: ["O rei quer repor primeiro o que tem menos."], pergunta: "Qual é o menor número da coluna Qtd?" },
        { id: "z7", forma: "situacao", roteiro: "e01-sit-reuniao" }
      ],
      abas: [
        { id: "a1", tipo: "abas", forma: "digita", cfg: {}, cena: ["A porta pede uma senha. Ela está guardada na aba {SALA}."], pergunta: "Qual é a senha?" },
        { id: "a2", tipo: "abas", forma: "digita", cfg: { duas: 1 }, cena: ["Há uma sala de cada lado da porta, e só uma é a certa."], pergunta: "Qual é a senha da aba {SALA}?" },
        { id: "a3", tipo: "abas", forma: "digita", cfg: { maior: 1 }, cena: ["As abas {SALA} e {SALA2} têm senhas diferentes."], pergunta: "Qual é a maior das duas senhas?" }
      ],
      ponteiro: [
        { id: "m1", tipo: "ponteiro", forma: "fazer", cfg: {}, cena: ["{COISA} está no lugar errado. Deve sair de {DE} e morar em {PARA}."], pergunta: "Mude de lugar, sem deixar nada para trás." },
        { id: "m2", tipo: "ponteiro", forma: "fazer", cfg: { copia: 1 }, cena: ["{COISA} precisa aparecer em {DE} e também em {PARA}."], pergunta: "Deixe nos dois lugares." }
      ],
      alca: [
        { id: "l1", tipo: "alca", forma: "fazer", cfg: {}, cena: ["O resto da sequência se perdeu."], pergunta: "Complete até {PARA} com um só gesto." },
        { id: "l2", tipo: "alca", forma: "escolha", cfg: { um: 1 }, cena: ["O Celo vai puxar a alça de uma célula só, que tem {BASE}."], pergunta: "O que aparece nas três células de baixo?" },
        { id: "l3", tipo: "alca", forma: "fazer", cfg: { serie: "passo" }, cena: ["Os números sobem sempre do mesmo tanto. O passo está nos dois primeiros."], pergunta: "Continue a sequência até {PARA}." },
        { id: "l4", tipo: "alca", forma: "escolha", cfg: {}, cena: ["As duas células estão selecionadas: {BASE}."], pergunta: "Ao puxar a alça, o que vem depois?" },
        { id: "l5", tipo: "alca", forma: "fazer", cfg: { serie: "igual" }, cena: ["Todos os baús guardam a mesma quantidade."], pergunta: "Repita o número até {PARA}." },
        { id: "z8", forma: "situacao", roteiro: "e01-sit-escala" }
      ]
    },
    /* fases: novos = o que se aprende nela, na ordem do método (chegar, procurar, selecionar, ler e mexer).
       Cada luta é [comando, situação, apoio]; apoio 0 = próxima tecla acesa, 1 = pergunta que ajuda, 2 = sozinho. "*" = qualquer situação do comando */
    fases: [
      { nome: "Trilha sem Fim", parte: "Chegar", reg: 0, novos: ["endereco", "salto"], bichos: ["centolinha", "morcego", "placa"], lutas: [["endereco", "i6", 1], ["endereco", "i2", 2], ["salto", "s1", 0], ["salto", "s2", 1], ["salto", "s3", 1], ["salto", "s4", 2], ["salto", "s7", 2], ["salto", "s5", 2]], chefe: { nome: "Centolinha Rainha", bicho: "centolinha", rodadas: [["salto", "s8"], ["salto", "s6"], ["salto", "z1"]] } },
      { nome: "Labirinto das Esquinas", parte: "Chegar", reg: 0, lugar: 4, novos: ["esquina"], bichos: ["oca", "morcego", "placa"], lutas: [["esquina", "e1", 0], ["esquina", "e2", 1], ["esquina", "e3", 1], ["salto", "*", 2], ["esquina", "e3", 2]], chefe: { nome: "Boca Oca da Esquina", bicho: "oca", rodadas: [["esquina", "e2"], ["esquina", "e3"], ["esquina", "e4"]] } },
      { nome: "Celeiro dos Extremos", parte: "Chegar", reg: 1, lugar: 5, novos: ["extremos", "irpara"], bichos: ["placa", "oca", "ogro"], lutas: [["extremos", "x1", 0], ["extremos", "x2", 1], ["extremos", "x3", 2], ["irpara", "i1", 0], ["esquina", "e3", 2], ["irpara", "i4", 2], ["extremos", "x4", 2]], chefe: { nome: "Placa-Mor", bicho: "placa", rodadas: [["extremos", "x6"], ["irpara", "i3"], ["irpara", "z2"]] } },
      { nome: "Biblioteca Perdida", parte: "Procurar", reg: 1, lugar: 6, novos: ["pagina", "abas", "localizar"], bichos: ["guarda", "centolinha", "placa"], lutas: [["pagina", "p1", 0], ["abas", "a1", 0], ["localizar", "q1", 0], ["irpara", "*", 2], ["abas", "a2", 2], ["pagina", "p2", 1], ["localizar", "q2", 2]], chefe: { nome: "Guarda-Abas Bibliotecário", bicho: "guarda", rodadas: [["abas", "a3"], ["localizar", "z3"], ["localizar", "z4"]] } },
      { nome: "Pátio da Muralha", parte: "Selecionar", reg: 2, lugar: 7, novos: ["estica", "selecao", "regiao"], bichos: ["ogro", "morcego", "oca"], lutas: [["estica", "h1", 0], ["selecao", "b2", 0], ["selecao", "b6", 2], ["regiao", "b4", 0], ["localizar", "*", 2], ["selecao", "*", 2], ["extremos", "*", 2]], chefe: { nome: "Ogro da Muralha", bicho: "ogro", rodadas: [["regiao", "z6"], ["estica", "h1"], ["selecao", "z5"]] } },
      { nome: "Oficina do Castelo", parte: "Ler e mexer", reg: 2, lugar: 8, novos: ["barra", "conta", "ponteiro", "alca"], bichos: ["diabrete", "bruxa", "centolinha"], lutas: [["barra", "b1", 0], ["conta", "c1", 0], ["ponteiro", "m1", 0], ["ponteiro", "m2", 1], ["alca", "l1", 0], ["conta", "c2", 1], ["alca", "l2", 2], ["alca", "l3", 1]], chefe: { nome: "Diabrete Contador", bicho: "diabrete", rodadas: [["alca", "l4"], ["conta", "z7"], ["alca", "z8"]] } },
      { nome: "O Senhor do Labirinto", parte: "Tudo junto", reg: 3, lugar: 9, novos: [], bichos: ["placa", "guarda", "oca", "centolinha"], semNome: true, lutas: [["salto", "*", 2], ["localizar", "*", 2], ["ponteiro", "*", 2], ["conta", "*", 2]], chefe: { nome: "Senhor do Labirinto", bicho: "senhor", rodadas: [["esquina", "e4"], ["extremos", "*"], ["selecao", "*"], ["alca", "l3"], ["irpara", "i3"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
