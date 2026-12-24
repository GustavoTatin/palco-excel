// PALCO EXCEL · Camarim do aluno: perfil, insígnias, jornada e cartão para o LinkedIn.
// Carregado sob demanda pelo app.js (e pela página pública conquistas.html, com PALCO.vitrine = true).
var P = PALCO, esc = P.esc, S = P.S || {};
var VITRINE = !!P.vitrine;
var SITE = "https://gustavotatin.github.io/palco-excel/";

// ------------------------------------------------------------------ catálogo
var CAT = {
  1: { t: "Ambiente do Excel e navegação", forma: "circulo", cor: "#7A1F2B", icone: "bau", des: "desafio",
       nomes: { "": "Caçador de Tesouros" }, hab: "navegação pelo teclado, Ir para, barra de status e seleção da região atual",
       et: { diagnostico: "Diagnóstico · ponto de partida", aquec1: "Chegar e procurar", comando: "Selecionar e usar", pista: "Pista Ninja · Navegação", reflexao: "Reflexão", desafio: "Desafio Caça ao Tesouro" } },
  2: { t: "Seleção, edição e estrutura da planilha", forma: "escudo", cor: "#2B6CB0", icone: "chave", des: "desafio",
       nomes: { "": "Maratonista da Manipulação" }, hab: "seleção contínua e descontínua, inserir, excluir, ocultar e mover linhas, colunas e abas, congelar painéis e edição rápida",
       et: { aquec1: "Pôr e tirar linhas", comando: "Ver melhor e mexer rápido", aquec2: "Cuidar das abas", pista: "Pista Ninja · Estrutura e edição", desafio: "Desafio Maratona de Manipulação", reflexao: "Reflexão" } },
  3: { t: "Preenchimento, colar especial, classificação e filtro", forma: "hex", cor: "#16807C", icone: "tesselas", des: "tesselas",
       nomes: { tesselas: "Mestre das Tesselas" }, hab: "preenchimento inteligente, colar especial, classificação e filtros",
       et: { aquec1: "Encher colunas", comando: "Colar certo e consertar listas", aquec2: "Organizar a lista", pista: "Pista Ninja", tesselas: "Desafio Tesselas", reflexao: "Reflexão" } },
  4: { t: "Formatação de células e formatos numéricos", forma: "escudo", cor: "#A3245E", icone: "mascara", des: "layout",
       nomes: { baile: "Detetive do Baile de Máscaras", oz: "Viajante da Estrada de Oz", painel: "Arquiteto do Painel", "": "Detetive do Baile de Máscaras" },
       hab: "formatos numéricos personalizados, datas, horas e a diferença entre valor e aparência",
       et: { aquec1: "Dar destaque", comando: "Vestir o número", aquec2: "Pôr no lugar", pista: "Pista Ninja · Formatação", layout: "Desafio O Baile de Máscaras", reflexao: "Reflexão" } },
  5: { t: "Fórmulas e operadores", forma: "circulo", cor: "#1B58A0", icone: "arvore", des: "desafio",
       nomes: { refloresta: "Guardião da Serra Verde", sonar: "Capitão do Sonar", placar: "Restaurador do Placar", "": "Guardião da Serra Verde" },
       hab: "fórmulas, operadores e ordem de cálculo",
       et: { aquec1: "Fazer contas", comando: "Escrever uma vez, montar certo", aquec2: "Achar o erro", pista: "Pista Ninja · Fórmulas", desafio: "Desafio Refloresta: o Drone Colibri", reflexao: "Reflexão" } },
  6: { t: "Referências, vínculos e nomes", forma: "torre", cor: "#C9601A", icone: "torre", des: "desafio",
       nomes: { torre: "Eletricista da Torre Viva", "": "Eletricista da Torre Viva" },
       hab: "referências relativas, absolutas e mistas, fórmulas entre abas, somas 3D, nomes definidos e vínculos entre arquivos",
       et: { aquec1: "O endereço anda", comando: "Travar, buscar longe, não quebrar", pista: "Pista Ninja · Referências", desafio: "Desafio Torre Viva", reflexao: "Reflexão" } },
  7: { t: "Funções matemáticas e estatísticas", forma: "oito", cor: "#9A6B12", icone: "relogio", des: "desafio",
       nomes: { relogio: "Relojoeiro da Estação", "": "Relojoeiro da Estação" },
       hab: "média e mediana, máximo, mínimo, maior e menor, contagens, arredondamentos, posição com empate, ciclos com MOD e SEQUÊNCIA",
       et: { aquec1: "Resumir uma lista", comando: "Contar e arredondar", aquec2: "Contas que dão a volta", pista: "Pista Ninja · Funções", desafio: "Desafio O Relógio da Estação", reflexao: "Reflexão" } },
  8: { t: "Operadores lógicos, SE e SE aninhado", forma: "escudo", cor: "#6B3FA0", icone: "batuta", des: "desafio",
       nomes: { orquestra: "Regente do Coreto", "": "Regente do Coreto" }, hab: "comparações e fronteiras, SE, pausa com \"\", SE aninhado, limite travado com $ e VERDADEIRO = 1",
       et: { aquec1: "Perguntar ao Excel", comando: "Decidir com SE", pista: "Pista Ninja · SE e lógica", reflexao: "Reflexão", desafio: "Desafio A Orquestra de uma Planilha Só" } },
  9: { t: "SOMASE, CONT.SE, MÉDIASE e formatação condicional", forma: "circulo", cor: "#1F7FA8", icone: "gota", des: "desafio",
       nomes: { mapa: "Cartógrafo das Águas", "": "Cartógrafo das Águas" }, hab: "somas, contagens e médias por critério, critério na célula com $, & e curingas, e formatação condicional que acompanha os dados",
       et: { aquec1: "Contar com critério", comando: "Somar e deixar pintar", pista: "Pista Ninja · Critérios e cores", reflexao: "Reflexão", desafio: "Desafio O Mapa da Água" } },
  10: { t: "Datas e horas", forma: "hex", cor: "#7A4B2A", icone: "globo", des: "desafio",
       nomes: { volta: "Viajante dos 80 Dias", "": "Viajante dos 80 Dias" }, hab: "datas e horas como números de série, DATA e o ano-espelho, somar dias e horas, virar a meia-noite com MOD, × 1440 e × 24, DIA.DA.SEMANA e dddd, HOJE e AGORA",
       et: { aquec1: "O tempo é número", comando: "Desmontar datas e contar horas", pista: "Pista Ninja · Datas e horas", reflexao: "Reflexão", desafio: "Desafio A Volta ao Mundo em 80 Dias" } },
  11: { t: "PROCV, PROCH, PROCX e validação de dados", forma: "torre", cor: "#B0315A", icone: "tinta", des: "desafio",
       nomes: { cores: "Alquimista das Cores", "": "Alquimista das Cores" }, hab: "PROCV exato e aproximado, coluna certa e tabela travada, PROCH, PROCX para a esquerda e com \"se não achar\", validação de lista, número e data",
       et: { aquec1: "Achar na tabela", comando: "PROCX e entrada sem erro", pista: "Pista Ninja · Busca e validação", reflexao: "Reflexão", desafio: "Desafio O Laboratório de Cores" } },
  12: { t: "Gráficos e minigráficos", forma: "oito", cor: "#2D6B3F", icone: "tela", des: "desafio",
       nomes: { final: "Diretor da Transmissão", "": "Diretor da Transmissão" }, hab: "escolha do gráfico pela pergunta, seleção com Ctrl, séries e Alternar Linha/Coluna, categorias em ordem inversa, eixo honesto, dispersão e título ligado à célula",
       et: { aquec1: "Criar um gráfico", comando: "O gráfico certo, sem mentir", pista: "Pista Ninja · Gráficos", reflexao: "Reflexão", desafio: "Desafio A Final ao Vivo" } },
  13: { t: "Impressão e Estreia do Básico", forma: "escudo", cor: "#8E3B2E", icone: "E13", des: "desafio",
       nomes: { "": "Analista da Pedal Forte" }, hab: "configurar a página, área de impressão, títulos que se repetem, cabeçalho e rodapé, ajustar à página, PDF, comentários e notas",
       et: { aquec1: "A folha", comando: "O que sai e como entregar", pista: "Pista Ninja · Impressão", reflexao: "Reflexão", desafio: "Desafio A Fábrica de Bicicletas" } },
  14: { t: "Tabelas, nomes, validação e proteção", forma: "hex", cor: "#1F5F8B", icone: "E14", des: "desafio",
       nomes: { "": "Guardião do Porto" }, hab: "tabela de verdade com nome, coluna calculada, linha de totais, segmentação, nomes, listas que crescem, listas dependentes, validação e proteção",
       et: { aquec1: "Tabela de verdade", comando: "Nomes e defesas", pista: "Pista Ninja · Tabelas e defesas", reflexao: "Reflexão", desafio: "Desafio O Porto Blindado" } },
  15: { t: "Lógica avançada, erros e auditoria", forma: "torre", cor: "#5B4B8A", icone: "E15", des: "desafio",
       nomes: { "": "Mecânico(a) de Voo" }, hab: "E, OU, NÃO e XOU, SES, SEERRO e SENÃODISP, os tipos de erro, mostrar fórmulas, rastrear precedentes e avaliar fórmula",
       et: { aquec1: "Juntar perguntas", comando: "Escolher, tratar e auditar", pista: "Pista Ninja · Lógica e erros", reflexao: "Reflexão", desafio: "Desafio O Voo de Teste" } },
  16: { t: "SOMASES, funções BD, Filtro Avançado e Subtotal", forma: "circulo", cor: "#243B6B", icone: "E16", des: "desafio",
       nomes: { "": "Astrônomo(a) de Plantão" }, hab: "CONT.SES, SOMASES e MÉDIASES, grade de critérios, funções BD, Filtro Avançado e Subtotal",
       et: { aquec1: "Vários critérios", comando: "A grade e os totais prontos", pista: "Pista Ninja · Consultas e totais", reflexao: "Reflexão", desafio: "Desafio O Céu sob Encomenda" } },
  17: { t: "Datas avançadas e dias úteis", forma: "hex", cor: "#B9770E", icone: "E17", des: "desafio",
       nomes: { "": "Mestre(a) do Cronograma" }, hab: "DIATRABALHO e DIATRABALHOTOTAL com feriados, as versões .INTL com folgas, FIMMÊS, DATAM, DATADIF e NÚMSEMANA",
       et: { aquec1: "Dias úteis", comando: "Folgas, meses e semanas", pista: "Pista Ninja · Prazos e calendários", reflexao: "Reflexão", desafio: "Desafio A Obra no Calendário" } },
  18: { t: "Texto, limpeza de dados e Preenchimento Relâmpago", forma: "oito", cor: "#1F618D", icone: "E18", des: "desafio",
       nomes: { "": "Mestre(a) da Triagem" }, hab: "ARRUMAR, PRI.MAIÚSCULA, ESQUERDA, DIREITA, EXT.TEXTO, LOCALIZAR, TEXTOANTES e TEXTODEPOIS, SUBSTITUIR, juntar textos, TEXTO, VALOR e Ctrl+E",
       et: { aquec1: "Limpar textos", comando: "Cortar e montar", pista: "Pista Ninja · Textos e limpeza", reflexao: "Reflexão", desafio: "Desafio A Triagem da Madrugada" } },
  19: { t: "Pesquisa e referência", forma: "escudo", cor: "#2E6B5E", icone: "E19", des: "desafio",
       nomes: { "": "Mestre(a) dos Endereços" }, hab: "CORRESP, ÍNDICE, ÍNDICE com CORRESP, busca de dupla entrada, PROCX aproximado e de trás para frente, DESLOC, INDIRETO e ESCOLHER",
       et: { aquec1: "Achar a posição", comando: "PROCX a fundo e endereços", pista: "Pista Ninja · Buscas e endereços", reflexao: "Reflexão", desafio: "Desafio O Robô do Armazém" } },
  20: { t: "Matrizes dinâmicas, LET e LAMBDA", forma: "hex", cor: "#B7950B", icone: "E20", des: "desafio",
       nomes: { "": "Mestre(a) dos Letreiros" }, hab: "SEQUÊNCIA, CLASSIFICAR, CLASSIFICARPOR, FILTRO com uma e duas condições, ÚNICO, o despejo #, EMPILHARV, LET e LAMBDA com nome",
       et: { aquec1: "Pôr em ordem", comando: "Escolher, juntar, dar nome", pista: "Pista Ninja · Matrizes que derramam", reflexao: "Reflexão", desafio: "Desafio O Painel da Rodoviária" } },
  21: { t: "Power Query: importar, tratar e atualizar", forma: "torre", cor: "#E65100", icone: "E21", des: "desafio",
       nomes: { "": "Mestre(a) das Receitas" }, hab: "Da Tabela/Intervalo, Fechar e Carregar, Atualizar Tudo, Remover Outras Colunas, tipos de dados, Aparar e maiúsculas, filtrar, remover duplicatas, dividir coluna, coluna personalizada, agrupar e mesclar consultas",
       et: { aquec1: "A receita e as colunas", comando: "Linhas, contas e tabelas juntas", pista: "Pista Ninja · Consultas", reflexao: "Reflexão", desafio: "Desafio O Malote das Lojas" } },
  22: { t: "Funções financeiras e análise de hipóteses", forma: "circulo", cor: "#117A65", icone: "E22", des: "desafio",
       nomes: { "": "Gerente do Balcão" }, hab: "PGTO, taxa ao ano e prazo em anos, VP, VF, NPER, TAXA, IPGTO e PPGTO, VPL e TIR, Atingir Meta, Tabela de Dados e Gerenciador de Cenários",
       et: { aquec1: "A parcela", comando: "Quanto, quando e se vale a pena", pista: "Pista Ninja · Dinheiro no tempo", reflexao: "Reflexão", desafio: "Desafio O Balcão da Cooperativa" } },
  23: { t: "Tabelas e gráficos dinâmicos", forma: "escudo", cor: "#B9770E", icone: "E23", des: "desafio",
       nomes: { "": "Analista da Rota" }, hab: "Tabela Dinâmica a partir de Tabela, linhas, colunas, filtros e valores, resumir por, mostrar valores como, agrupar datas, campo calculado, atualizar, segmentação de dados, gráfico dinâmico e INFODADOSTABELADINÂMICA",
       et: { aquec1: "Montar arrastando", comando: "Escolher a conta e usar", pista: "Pista Ninja · Tabelas dinâmicas", reflexao: "Reflexão", desafio: "Desafio A Rota dos Food Trucks" } },
  24: { t: "Painel: controles de formulário e gráficos avançados", forma: "hex", cor: "#1F618D", icone: "E24", des: "desafio",
       nomes: { "": "Piloto do Simulador" }, hab: "guia Desenvolvedor, barra de rolagem, botão de rotação, caixa de seleção, botões de opção com caixa de grupo, caixa de combinação com ÍNDICE, lista que cresce com nome e Tabela, gráfico que segue o controle, gráfico de combinação com eixo secundário, cascata, histograma, caixa estreita, funil, mapa de árvore e Pareto",
       et: { aquec1: "Botões que mexem em células", comando: "Listas e gráficos do painel", pista: "Pista Ninja · Painéis", reflexao: "Reflexão", desafio: "Desafio O Simulador de Voo" } },
  25: { t: "Macros e VBA", forma: "torre", cor: "#6C3483", icone: "E25", des: "desafio",
       nomes: { "": "Aprendiz de Feiticeiro" }, hab: "gravar macros, referências relativas, salvar .xlsm e segurança de macro, Editor do VBA, F8, Range, Cells, Value, Offset, CurrentRegion, End(xlDown), variáveis, If, For Each, For…Next, Do While, laço nas abas, botão de macro e Worksheet_Change",
       et: { aquec1: "Gravar e repetir", comando: "Escrever e decidir", pista: "Pista Ninja · Feitiços", reflexao: "Reflexão", desafio: "Desafio O Aprendiz de Feiticeiro" } },
  26: { t: "IA no Excel e automação moderna", forma: "oito", cor: "#117A65", icone: "E26", des: "desafio",
       nomes: { "": "Especialista em Crash Test" }, hab: "trazer a fórmula da IA para o Excel em português, Analisar Dados, casos-teste na fronteira, no vazio, no zero e no negativo, 2ª solução e contador de divergências, REGEXTEST, REGEXEXTRACT, REGEXREPLACE, AGRUPARPOR, caixa de seleção na célula, Automatizar › Gravar Ações, consertar fórmulas, LET e testes por mutantes",
       et: { aquec1: "Conferir a resposta da IA", comando: "Padrões de texto e resumo", pista: "Pista Ninja · IA e REGEX", reflexao: "Reflexão", desafio: "Desafio O Laboratório de Crash Test" } },
  27: { t: "Grande Final", forma: "circulo", cor: "#B7950B", icone: "E27", des: "desafio",
       nomes: { "": "Apurador Oficial" }, hab: "MÁXIMOSES, MÍNIMOSES, MÉDIA.INTERNA, a nota oficial sem as pontas, EMPILHARH, CLASSIFICARPOR com desempate, PEGAR, ESCOLHERCOLS, a posição dentro do grupo, quadro de medalhas, telão com controle e proteção, proteger a estrutura da pasta e o Diário da IA",
       et: { aquec1: "A nota de cada um", comando: "Pódio, medalhas e entrega", pista: "Pista Ninja · A apuração", reflexao: "Reflexão", desafio: "Desafio O Pódio das Profissões" } }
};
var TITULOS = { 1: "Ambiente do Excel e navegação", 2: "Seleção, edição e estrutura da planilha", 3: "Preenchimento, colar especial, classificação e filtro", 4: "Formatação de células e formatos numéricos", 5: "Fórmulas e operadores", 6: "Referências, vínculos e nomes", 7: "Funções matemáticas e estatísticas", 8: "Operadores lógicos, SE e SE aninhado", 9: "SOMASE, CONT.SE, MÉDIASE e formatação condicional", 10: "Datas e horas", 11: "PROCV, PROCH, PROCX e validação de dados", 12: "Gráficos e minigráficos", 13: "Impressão e Estreia do Básico", 14: "Tabelas, nomes, validação e proteção", 15: "Lógica avançada, erros e auditoria", 16: "SOMASES, funções BD, Filtro Avançado e Subtotal", 17: "Datas avançadas e dias úteis", 18: "Texto, limpeza de dados e Preenchimento Relâmpago", 19: "Pesquisa e referência", 20: "Matrizes dinâmicas, LET e LAMBDA", 21: "Power Query: importar, tratar e atualizar", 22: "Funções financeiras e análise de hipóteses", 23: "Tabelas e gráficos dinâmicos", 24: "Painel: controles de formulário e gráficos avançados", 25: "Macros e VBA", 26: "IA no Excel e automação moderna", 27: "Grande Final" };
function tituloE(n) { return CAT[n] ? CAT[n].t : (TITULOS[n] || "Encontro " + n); }
function codE(n) { return "E" + String(n).padStart(2, "0"); }
function numE(c) { return parseInt(String(c).replace(/\D/g, ""), 10) || 0; }
var ORDEM = ["aquec1", "comando", "aquec2", "pista", "*", "reflexao"];
function tipoEtapa(id) { return /^aquec/.test(id) ? "raio" : id === "comando" || id === "raiox" ? "cartola" : id === "diagnostico" ? "lampada" : id === "pista" ? "shuriken" : id === "reflexao" ? "lampada" : "desafio"; }
function etapasDe(n) {
  var c = CAT[n];
  if (c) return Object.keys(c.et);
  return ORDEM.map(function (x) { return x === "*" ? "desafio" : x; });
}
function nomeEtapa(n, id) { return (CAT[n] && CAT[n].et[id]) || ({ aquec1: "Aquecimento 1", comando: "Comando", aquec2: "Aquecimento 2", pista: "Pista Ninja", reflexao: "Reflexão", desafio: "Desafio" })[id] || id; }
function nomeEmblema(n, des) { var c = CAT[n]; return c ? (c.nomes[des || ""] || c.nomes[Object.keys(c.nomes)[0]]) : "Desafio do " + codE(n); }

var RANKS = [
  { n: "Figurante", xp: 0, cor: "#8796AC" }, { n: "Ensaiador", xp: 400, cor: "#C07A3E" }, { n: "Coadjuvante", xp: 1200, cor: "#B9C4CE" },
  { n: "Protagonista", xp: 2800, cor: "#E0B04F" }, { n: "Estrela do Palco", xp: 5500, cor: "#F7DA7E" }, { n: "Lenda do Palco", xp: 9000, cor: "#9FE3D2" }];
var TIERS = { 3: { n: "Ouro", a: "#FFF1B8", b: "#E2B33C", c: "#8A5F10" }, 2: { n: "Prata", a: "#FFFFFF", b: "#B8C3CC", c: "#5E6B76" },
  1: { n: "Bronze", a: "#F7C9A0", b: "#B8733A", c: "#5E3414" }, 0: { n: "Latão", a: "#EFE2B8", b: "#A8925A", c: "#5A4A22" } };

// ------------------------------------------------------------------ contas
function etapaDesafio(n, id) { return tipoEtapa(id) === "desafio"; }
function xpEtapa(n, id, p) { if (!p || !p.concluida) return 0; return 50 + 25 * (Number(p.estrelas) || 0) + (etapaDesafio(n, id) ? Number(p.pontos) || 0 : 0); }
function rankDe(xp) {
  var i = 0; RANKS.forEach(function (r, k) { if (xp >= r.xp) i = k; });
  var prox = RANKS[i + 1];
  return { i: i, r: RANKS[i], prox: prox, pct: prox ? (xp - RANKS[i].xp) / (prox.xp - RANKS[i].xp) : 1 };
}
function calcula(prog) {
  var o = { xp: 0, estrelas: 0, pins: [], emblemas: [], porE: {} };
  Object.keys(prog || {}).forEach(function (k) {
    var p = prog[k], a = k.split("/"), n = numE(a[0]), id = a[1];
    if (!p || !p.concluida || !n) return;
    var tier = Math.max(0, Math.min(3, Number(p.estrelas) || 0));
    o.xp += xpEtapa(n, id, p); o.estrelas += Number(p.estrelas) || 0;
    var pin = { k: k, n: n, id: id, tier: tier, concluida: true, estrelas: Number(p.estrelas) || 0, quando: p.quando, desafio: p.desafio, pontos: p.pontos };
    o.pins.push(pin);
    (o.porE[n] = o.porE[n] || {})[id] = pin;
    if (etapaDesafio(n, id)) o.emblemas.push(pin);
  });
  o.emblemas.sort(function (a, b) { return a.n - b.n; });
  o.rank = rankDe(o.xp);
  return o;
}

// ------------------------------------------------------------------ arte (SVG)
var uid = 0;
var INK = "#14202E";
function metalGrad(id, t) {
  var m = TIERS[t];
  return '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + m.a + '"/><stop offset=".45" stop-color="' + m.b +
    '"/><stop offset=".7" stop-color="' + m.c + '"/><stop offset="1" stop-color="' + m.b + '"/></linearGradient>';
}
var FORMAS = {
  hex: "M60 6 L106.8 33 V87 L60 114 L13.2 87 V33 Z",
  escudo: "M60 7 L105 21 V58 C105 87 85 104 60 114 C35 104 15 87 15 58 V21 Z",
  circulo: "M60 7 A53 53 0 1 1 59.9 7 Z",
  torre: "M60 5 L101 32 V106 Q101 114 93 114 H27 Q19 114 19 106 V32 Z",
  oito: "M41 7 H79 L113 41 V79 L79 113 H41 L7 79 V41 Z"
};
// ícones realistas (Gemini, recortados) dos emblemas; o cartão em canvas usa o desenho vetorial (vet = true)
var ICONE_IMG = { bau: 1, chave: 1, tesselas: 1, mascara: 1, arvore: 1, torre: 1, relogio: 1, batuta: 1, gota: 1, globo: 1, tinta: 1, tela: 1 };
function icone(nome, cor, vet) {
  if (!vet && ICONE_IMG[nome]) return '<image href="' + (P.BASE || SITE + "plataforma/") + "insignias/" + nome + '.webp" x="22" y="22" width="76" height="76"/>';
  var cr = "#F6EEDB";
  if (nome === "chave") return '<g stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"><path d="M40 84 L70 54 Q64 40 74 32 Q84 24 94 28 L84 38 L88 46 L96 48 L104 38 Q108 50 100 58 Q90 66 78 62 L48 92 Q42 96 38 92 Q34 88 40 84 Z" fill="' + cr + '"/></g>' +
    '<circle cx="42" cy="88" r="3" fill="#F0B84A"/><path d="M28 40 H52 M28 50 H46 M28 60 H40" stroke="#F0B84A" stroke-width="4" stroke-linecap="round"/>';
  if (nome === "bau") return '<g stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"><path d="M32 52 Q32 34 60 34 Q88 34 88 52 Z" fill="#A9743F"/><rect x="32" y="52" width="56" height="32" rx="3" fill="#8C6239"/>' +
    '<path d="M32 60 H88 M46 34 V84 M74 34 V84" stroke="#F0B84A" stroke-width="3"/><rect x="55" y="56" width="10" height="12" rx="2" fill="#F0B84A"/></g>' +
    '<path d="M40 30 L44 22 M60 26 V16 M80 30 L76 22" stroke="#F0B84A" stroke-width="3" stroke-linecap="round"/>';
  if (nome === "tesselas") return '<g stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"><path d="M60 30 L84 44 L60 58 L36 44 Z" fill="' + cr + '"/>' +
    '<path d="M36 44 L60 58 V86 L36 72 Z" fill="#F0B84A"/><path d="M84 44 L60 58 V86 L84 72 Z" fill="#E0703A"/></g>';
  if (nome === "mascara") return '<path fill-rule="evenodd" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round" fill="' + cr +
    '" d="M26 50 Q60 36 94 50 Q98 70 82 74 Q70 76 60 66 Q50 76 38 74 Q22 70 26 50 Z M38 56 Q45 50 52 57 Q45 63 38 56 Z M68 57 Q75 50 82 56 Q75 63 68 57 Z"/>' +
    '<path d="M94 50 Q104 46 108 54" fill="none" stroke="' + cr + '" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="86" r="4" fill="#F0B84A" stroke="' + INK + '" stroke-width="2"/>';
  if (nome === "arvore") return '<path d="M60 26 Q84 30 86 52 Q92 70 74 76 Q66 82 60 78 Q54 82 46 76 Q28 70 34 52 Q36 30 60 26 Z" fill="#6DBE5C" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M60 78 V94 M60 66 L50 56 M60 72 L71 60" stroke="#8C6239" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M42 94 H78" stroke="' + cr + '" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="84" cy="34" r="5" fill="#F0B84A" stroke="' + INK + '" stroke-width="2"/>';
  if (nome === "sonar") return '<g fill="none" stroke="' + cr + '" stroke-width="3"><circle cx="60" cy="60" r="30"/><circle cx="60" cy="60" r="18" opacity=".7"/></g>' +
    '<path d="M60 60 L60 30 A30 30 0 0 1 86 45 Z" fill="' + cr + '" opacity=".35"/><path d="M30 60 H90 M60 30 V90" stroke="' + cr + '" stroke-width="1.5" opacity=".5"/>' +
    '<circle cx="73" cy="44" r="5" fill="#F0B84A" stroke="' + INK + '" stroke-width="2"/><circle cx="60" cy="60" r="3.5" fill="' + cr + '"/>';
  if (nome === "torre") {
    var w = "";
    for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) w += '<rect x="' + (47 + c * 9) + '" y="' + (46 + r * 11) + '" width="6" height="7" rx="1" fill="' + ((r + c) % 3 ? "#F0B84A" : "#2A3B52") + '"/>';
    return '<rect x="42" y="38" width="36" height="58" rx="3" fill="' + cr + '" stroke="' + INK + '" stroke-width="2.5"/>' + w +
      '<path d="M78 24 L66 48 H75 L70 66 L88 38 H78 L84 24 Z" fill="#FFE27A" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
  }
  if (nome === "relogio") {
    var t = ""; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; t += '<line x1="' + (60 + 23 * Math.sin(a)).toFixed(1) + '" y1="' + (64 - 23 * Math.cos(a)).toFixed(1) + '" x2="' + (60 + 28 * Math.sin(a)).toFixed(1) + '" y2="' + (64 - 28 * Math.cos(a)).toFixed(1) + '" stroke="' + INK + '" stroke-width="' + (i % 3 ? 1.5 : 3) + '"/>'; }
    return '<path d="M52 30 Q60 18 68 30 Z" fill="#F0B84A" stroke="' + INK + '" stroke-width="2"/><circle cx="60" cy="64" r="33" fill="' + cr + '" stroke="' + INK + '" stroke-width="3"/>' + t +
      '<path d="M60 64 L60 44 M60 64 L74 72" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="64" r="3.5" fill="#F0B84A" stroke="' + INK + '" stroke-width="1.5"/>';
  }
  var L = ' stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
  if (nome === "batuta") return '<path d="M36 88 L84 32"' + L + ' stroke-width="4" fill="none"/><path d="M36 88 L44 79" stroke="#8C6239" stroke-width="9" stroke-linecap="round"/>' +
    '<g fill="' + cr + '"' + L + '><ellipse cx="72" cy="78" rx="8" ry="6"/><path d="M80 78 V52 L92 56 V62 L80 58" fill="none"/></g><circle cx="86" cy="30" r="4" fill="#F0B84A"/>';
  if (nome === "gota") return '<path d="M60 24 Q84 54 84 70 A24 24 0 0 1 36 70 Q36 54 60 24 Z" fill="#7CC8F2"' + L + '/>' +
    '<path d="M42 70 H78 M48 82 H72 M60 58 V92" stroke="' + INK + '" stroke-width="1.6" opacity=".55"/><path d="M48 62 Q50 52 56 46" stroke="' + cr + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
  if (nome === "globo") return '<circle cx="60" cy="62" r="30" fill="#7CC8F2"' + L + '/><path d="M44 46 Q54 40 58 50 Q52 58 46 56 Z M64 58 Q76 54 80 66 Q72 80 66 72 Z" fill="#6DBE5C" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M24 74 Q60 104 96 56" fill="none" stroke="#F0B84A" stroke-width="3" stroke-dasharray="5 5"/><path d="M90 52 L98 54 L94 62 Z" fill="#F0B84A"/>';
  if (nome === "tinta") return '<path d="M36 46 H84 V86 Q84 94 76 94 H44 Q36 94 36 86 Z" fill="' + cr + '"' + L + '/><ellipse cx="60" cy="46" rx="24" ry="7" fill="#E0703A"' + L + '/>' +
    '<path d="M46 48 Q46 66 52 66 Q56 66 56 52 M66 50 Q66 60 70 60 Q74 60 74 48" fill="#E0703A"/><path d="M40 70 H80" stroke="#7CC8F2" stroke-width="7"/><path d="M40 80 H80" stroke="#F0B84A" stroke-width="5"/>';
  if (nome === "tela") return '<rect x="26" y="32" width="68" height="46" rx="5" fill="#2A3B52"' + L + '/><path d="M36 68 V58 M46 68 V50 M56 68 V54 M66 68 V44 M76 68 V48" stroke="#F0B84A" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="86" cy="40" r="3.5" fill="#FF5A4F"/><path d="M50 78 L46 92 M70 78 L74 92 M40 92 H80"' + L + ' fill="none"/>';
  return '<text x="60" y="70" text-anchor="middle" font-family="Bricolage Grotesque,Segoe UI,Arial" font-weight="800" font-size="30" fill="' + cr + '">' + esc(nome) + "</text>";
}
// broche grande (emblema do encontro)
function pinEmblema(n, tier, px, bloq, vet) {
  var c = CAT[n] || { forma: "circulo", cor: "#3A4D68", icone: codE(n) }, id = "pe" + (++uid), d = FORMAS[c.forma];
  var cor = bloq ? "#1A2C47" : c.cor;
  var s = '<svg class="pin" viewBox="0 0 120 120" width="' + px + '" height="' + px + '" role="img" aria-label="Insígnia ' + esc(nomeEmblema(n)) + '"><defs>' + metalGrad(id + "m", bloq ? 0 : tier) +
    '<radialGradient id="' + id + 'e" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="' + cor + '" stop-opacity=".75"/><stop offset=".6" stop-color="' + cor + '"/></radialGradient>' +
    '<clipPath id="' + id + 'c"><path d="' + d + '"/></clipPath></defs>';
  if (bloq) return s + '<path d="' + d + '" fill="#132339" stroke="#2E4A6B" stroke-width="4" stroke-dasharray="7 6"/><g opacity=".22">' + icone(c.icone, cor, vet) + "</g></svg>";
  s += '<path d="' + d + '" fill="' + c.cor + '" transform="translate(0 4)" opacity=".0"/>';
  s += '<path d="' + d + '" fill="url(#' + id + 'e)" stroke="url(#' + id + 'm)" stroke-width="9" stroke-linejoin="round"/>';
  s += '<path d="' + d + '" fill="none" stroke="url(#' + id + 'm)" stroke-width="2.2" transform="translate(60 60) scale(.8) translate(-60 -60)" opacity=".9"/>';
  s += '<g clip-path="url(#' + id + 'c)">' + icone(c.icone, cor, vet) + '<path d="M-10 40 L70 -20 L95 -20 L5 60 Z" fill="#fff" opacity=".16"/></g>';
  s += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.5" opacity=".55"/>';
  return s + "</svg>";
}
var COR_ETAPA = { raio: "#B83A26", cartola: "#55399A", shuriken: "#1E2A38", lampada: "#23804B", desafio: "#3A4D68" };
function iconeEtapa(t) {
  var cr = "#F6EEDB";
  if (t === "raio") return '<path d="M36 10 L19 35 H30 L25 54 L45 26 H34 L40 10 Z" fill="#FFD25E" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>';
  if (t === "cartola") return '<g stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"><rect x="21" y="22" width="22" height="20" rx="2" fill="' + cr + '"/><rect x="21" y="35" width="22" height="4" fill="#C9452E"/><ellipse cx="32" cy="43" rx="17" ry="4.5" fill="' + cr + '"/></g>' +
    '<path d="M47 13 L48.6 17.4 L53 19 L48.6 20.6 L47 25 L45.4 20.6 L41 19 L45.4 17.4 Z" fill="#FFD25E"/>';
  if (t === "shuriken") return '<path d="M32 12 L36 28 L52 32 L36 36 L32 52 L28 36 L12 32 L28 28 Z" fill="' + cr + '" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round" transform="rotate(20 32 32)"/><circle cx="32" cy="32" r="3.5" fill="' + INK + '"/>';
  if (t === "lampada") return '<g stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"><path d="M32 13 C22 13 17 21 20 29 C22 34 26 36 26 41 H38 C38 36 42 34 44 29 C47 21 42 13 32 13 Z" fill="#FFE27A"/><rect x="26" y="42" width="12" height="7" rx="2" fill="' + cr + '"/></g>' +
    '<path d="M29 30 Q32 24 35 30" fill="none" stroke="#C9601A" stroke-width="2"/>';
  return "";
}
// broche pequeno (etapa)
function pinEtapa(n, idE, tier, px, bloq) {
  var t = tipoEtapa(idE);
  if (t === "desafio") return pinEmblema(n, tier, px, bloq);
  var id = "ps" + (++uid), cor = bloq ? "#132339" : COR_ETAPA[t];
  var s = '<svg class="pin" viewBox="0 0 64 64" width="' + px + '" height="' + px + '" role="img" aria-label="' + esc(nomeEtapa(n, idE)) + '"><defs>' + metalGrad(id, tier) +
    '<clipPath id="' + id + 'c"><circle cx="32" cy="32" r="27"/></clipPath></defs>';
  if (bloq) return s + '<circle cx="32" cy="32" r="27" fill="#132339" stroke="#2E4A6B" stroke-width="2.5" stroke-dasharray="5 4"/><g opacity=".2">' + iconeEtapa(t) + "</g></svg>";
  s += '<circle cx="32" cy="32" r="27" fill="' + cor + '" stroke="url(#' + id + ')" stroke-width="5"/>';
  s += '<g clip-path="url(#' + id + 'c)">' + iconeEtapa(t) + '<path d="M-6 26 L34 -6 L46 -6 L2 34 Z" fill="#fff" opacity=".15"/></g>';
  var rod = /aquec(\d)/.exec(idE);
  if (rod) s += '<circle cx="51" cy="51" r="9" fill="url(#' + id + ')" stroke="' + INK + '" stroke-width="1.5"/><text x="51" y="55.5" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="800" font-size="12" fill="' + INK + '">' + rod[1] + "</text>";
  return s + "</svg>";
}

// ------------------------------------------------------------------ Celo, a célula que virou gente
var CORES_CELO = [
  { id: "papel", n: "Verde Excel", c: "#3FD67A", g: ["#C8FFD9", "#3FD67A", "#0E6B39"], r: 0 },
  { id: "menta", n: "Menta", c: "#4FE3C1", g: ["#D2FFF4", "#4FE3C1", "#0B6E5C"], r: 1 },
  { id: "ceu", n: "Céu", c: "#5BB8FF", g: ["#DDF1FF", "#5BB8FF", "#145A99"], r: 2 },
  { id: "pessego", n: "Pêssego", c: "#FF9F7A", g: ["#FFE5D8", "#FF9F7A", "#A8452A"], r: 2 },
  { id: "lavanda", n: "Lavanda", c: "#A98BFF", g: ["#EDE6FF", "#A98BFF", "#4B2FA6"], r: 3 },
  { id: "ouro", n: "Ouro", c: "#FFD04F", g: ["#FFF6CF", "#FFD04F", "#9C6B00"], r: 4 }];
var ACESS = [
  { id: "nada", n: "Sem acessório" }, { id: "bone", n: "Boné do Palco", r: 1 }, { id: "pirata", n: "Chapéu do Barba-Ruiva", e: 1 }, { id: "faixa", n: "Faixa de Maratonista", e: 2 },
  { id: "coroa", n: "Coroa de Tesselas", e: 3 }, { id: "mascara", n: "Máscara do Baile", e: 4 },
  { id: "fones", n: "Fones do Sonar", e: 5 }, { id: "capacete", n: "Capacete da Torre", e: 6 },
  { id: "lupa", n: "Lupa do Relojoeiro", e: 7 }, { id: "batuta", n: "Batuta do Maestro", e: 8, et: "pista" },
  { id: "sueste", n: "Chapéu das Águas", e: 9 }, { id: "cartola", n: "Cartola de Viajante", e: 10 },
  { id: "oculos", n: "Óculos do Laboratório", e: 11 }, { id: "headset", n: "Headset da Transmissão", e: 12 },
  // figurinos de ato: liberam quando o aluno vence o desafio de todos os encontros do ato
  { id: "ato-bastidores", n: "Figurino dos Bastidores", ato: [1, 2] }, { id: "ato-cenografo", n: "Figurino de Cenógrafo", ato: [3, 4] },
  { id: "ato-maquinista", n: "Figurino de Maquinista", ato: [5, 8] }, { id: "ato-iluminador", n: "Figurino de Iluminador", ato: [9, 12] },
  { id: "ato-estreia", n: "Figurino da Estreia", ato: [13, 13] }, { id: "ato-engenheiro", n: "Figurino de Engenheiro de Cena", ato: [14, 16] },
  { id: "ato-dramaturgo", n: "Figurino de Dramaturgo", ato: [17, 20] }, { id: "ato-diretor", n: "Figurino de Diretor", ato: [21, 24] },
  { id: "ato-efeitos", n: "Figurino de Mestre dos Efeitos", ato: [25, 26] }, { id: "ato-formatura", n: "Figurino Excel Completo", ato: [27, 27] }];
function venceuE(n, calc) { return !!(calc.porE[n] && Object.keys(calc.porE[n]).some(function (k) { return etapaDesafio(n, k); })); }
// et: "pista" = libera pela Pista Ninja enquanto o desafio do encontro está "em breve"; quando o desafio sair, apague o et.
function liberadoCelo(item, calc) {
  if (!VITRINE && P.livre && P.livre()) return true;   // conta livre (zruela): todas as cores e acessórios
  if (item.ato) { for (var q = item.ato[0]; q <= item.ato[1]; q++) if (!venceuE(q, calc)) return false; return true; }
  if (item.e) return !!(calc.porE[item.e] && Object.keys(calc.porE[item.e]).some(function (k) { return item.et ? k === item.et : etapaDesafio(item.e, k); }));
  return calc.rank.i >= (item.r || 0);
}
function celoPadrao(calc) {
  var ac = "nada";
  ACESS.forEach(function (a) { if ((a.e || a.ato) && liberadoCelo(a, calc)) ac = a.id; });
  if (ac === "nada" && calc.rank.i >= 1) ac = "bone";
  return { cor: "papel", acess: ac };
}
function acessorio(a) {
  var k = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';
  if (a === "bone") return '<path d="M30 44 Q32 16 70 16 Q108 16 110 44 Z" fill="#0B2A4A" ' + k + '/><path d="M70 16 V44" stroke="#D9A441" stroke-width="3"/>' +
    '<path d="M100 42 Q124 40 132 48 Q118 52 100 50 Z" fill="#D9A441" ' + k + '/><circle cx="70" cy="16" r="4" fill="#D9A441" ' + k + "/>";
  if (a === "faixa") return '<g ' + k + '><path d="M22 44 Q70 30 118 44 L116 56 Q70 42 24 56 Z" fill="#2B6CB0"/><path d="M116 50 L132 62 L124 64 L130 74 L114 58 Z" fill="#2B6CB0"/>' +
    '<path d="M44 46 Q70 40 96 46" fill="none" stroke="#F3E9D2" stroke-width="3"/></g>';
  if (a === "pirata") return '<g ' + k + '><path d="M18 44 Q40 8 70 20 Q100 8 122 44 Q96 36 70 40 Q44 36 18 44 Z" fill="#1B1B1B"/><path d="M28 40 Q70 30 112 40" fill="none" stroke="#D9A441" stroke-width="3"/>' +
    '<circle cx="70" cy="27" r="6" fill="#F3E9D2"/><path d="M64 34 L76 34 M66 37 L74 37" stroke="#F3E9D2" stroke-width="2"/></g>';
  if (a === "coroa") return '<g ' + k + '><path d="M36 40 L40 14 L56 30 L70 8 L84 30 L100 14 L104 40 Z" fill="#16807C"/><path d="M56 30 L70 8 L84 30 L70 38 Z" fill="#F6EEDB"/>' +
    '<path d="M40 14 L56 30 L48 38 Z" fill="#F0B84A"/><path d="M100 14 L84 30 L92 38 Z" fill="#E0703A"/></g>';
  if (a === "mascara") return '<path fill-rule="evenodd" fill="#A3245E" ' + k + ' d="M24 64 Q70 46 116 64 Q120 88 98 90 Q84 90 70 80 Q56 90 42 90 Q20 88 24 64 Z M44 74 A12 13 0 1 0 68 74 A12 13 0 1 0 44 74 Z M72 74 A12 13 0 1 0 96 74 A12 13 0 1 0 72 74 Z"/>' +
    '<path d="M116 64 Q130 58 134 46" fill="none" stroke="#F0B84A" stroke-width="4" stroke-linecap="round"/>';
  if (a === "fones") return '<path d="M24 74 Q24 22 70 22 Q116 22 116 74" fill="none" stroke="' + INK + '" stroke-width="11" stroke-linecap="round"/><path d="M24 74 Q24 22 70 22 Q116 22 116 74" fill="none" stroke="#1B58A0" stroke-width="6" stroke-linecap="round"/>' +
    '<rect x="10" y="62" width="20" height="30" rx="8" fill="#1B58A0" ' + k + '/><rect x="110" y="62" width="20" height="30" rx="8" fill="#1B58A0" ' + k + '/><circle cx="120" cy="77" r="4" fill="#9FE3D2"/>';
  if (a === "capacete") return '<path d="M26 46 Q26 12 70 12 Q114 12 114 46 Z" fill="#F2B705" ' + k + '/><path d="M18 46 H122 Q124 54 116 54 H24 Q16 54 18 46 Z" fill="#F2B705" ' + k + '/>' +
    '<path d="M70 12 V46 M52 16 Q48 30 50 46 M88 16 Q92 30 90 46" fill="none" stroke="' + INK + '" stroke-width="2.5" opacity=".5"/><path d="M78 22 L68 36 H75 L71 46" fill="none" stroke="' + INK + '" stroke-width="2.5"/>';
  return "";
}
// Celo em imagem (arte gerada no Gemini, recortada): expressões, poses e acessórios; as cores são filtros de matiz
var CELO_URL = (P.BASE || SITE + "plataforma/") + "celo/";
var CELO_EXPR = ["feliz", "comemorando", "uau", "pensativo", "determinado", "ops", "piscando", "orgulhoso", "triste", "sonolento",
  "acenando", "apontando", "pulando", "medalha", "correndo", "joinha", "sentado", "surpreso"];
var CELO_ACESS = { pirata: "pirata", faixa: "faixa", bone: "bone", coroa: "coroa", mascara: "mascara", fones: "fones", capacete: "capacete",
  lupa: "lupa", batuta: "batuta", sueste: "sueste", cartola: "cartola", oculos: "oculos", headset: "headset" };
["bastidores", "cenografo", "maquinista", "iluminador", "estreia", "engenheiro", "dramaturgo", "diretor", "efeitos", "formatura"].forEach(function (k) { CELO_ACESS["ato-" + k] = "ato-" + k; });
var CELO_FILTRO = { papel: "", menta: "hue-rotate(28deg) saturate(1.1)", ceu: "hue-rotate(62deg)", pessego: "hue-rotate(-140deg) saturate(1.25)",
  lavanda: "hue-rotate(112deg)", ouro: "hue-rotate(-112deg) saturate(1.7) brightness(1.08)" };
function celoArq(cfg, humor) {
  cfg = cfg || {};
  if (humor && humor !== "festa" && CELO_EXPR.indexOf(humor) >= 0) return humor;
  if (CELO_ACESS[cfg.acess]) return CELO_ACESS[cfg.acess];
  return humor === "festa" ? "comemorando" : "feliz";
}
function celoImg(cfg, px, humor) {
  var f = CELO_FILTRO[(cfg || {}).cor] || "";
  return '<img class="celo-img' + (humor === "festa" ? " festa" : "") + '" src="' + CELO_URL + celoArq(cfg, humor) + '.webp" width="' + px + '" alt="Celo, o mascote do PALCO"' +
    ' style="filter:' + f + ' drop-shadow(0 6px 6px rgba(0,0,0,.35))">';
}
function celoSVG(cfg, px, humor) {
  cfg = cfg || {};
  var C = (CORES_CELO.filter(function (x) { return x.id === cfg.cor; })[0] || CORES_CELO[0]).g;   // [brilho, meio, borda]
  var ac = cfg.acess || "nada", id = "cl" + (++uid), ln = C[2];
  var k = 'stroke="' + ln + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  var membro = function (d) { return '<path d="' + d + '" fill="none" stroke="' + ln + '" stroke-width="11" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + C[1] + '" stroke-width="6" stroke-linecap="round"/>'; };
  var olhos = '<g class="celo-olhos"><ellipse cx="56" cy="76" rx="8" ry="10.5" fill="#0B2418"/><ellipse cx="84" cy="76" rx="8" ry="10.5" fill="#0B2418"/>' +
    '<circle cx="59" cy="72" r="3.2" fill="#fff"/><circle cx="87" cy="72" r="3.2" fill="#fff"/><circle cx="54" cy="80" r="1.4" fill="#fff" opacity=".8"/><circle cx="82" cy="80" r="1.4" fill="#fff" opacity=".8"/></g>';
  var boca = humor === "festa"
    ? '<path d="M50 92 Q70 95 90 92 Q89 120 70 120 Q51 120 50 92 Z" fill="#0D3B24" ' + k + '/><path d="M58 113 Q70 104 82 113 Q76 119 70 119 Q64 119 58 113 Z" fill="#FF7B8E"/>'
    : '<path d="M52 93 Q70 96 88 93 Q86 114 70 114 Q54 114 52 93 Z" fill="#0D3B24" ' + k + '/><path d="M59 108 Q70 101 81 108 Q76 113 70 113 Q64 113 59 108 Z" fill="#FF7B8E"/>';
  var faisca = humor === "festa" && ac === "nada" ? '<g stroke="' + C[0] + '" stroke-width="4" stroke-linecap="round" class="celo-faisca"><path d="M70 10 V22"/><path d="M44 16 L50 26"/><path d="M96 16 L90 26"/></g>' : "";
  return '<svg class="celo' + (humor === "festa" ? " festa" : "") + '" viewBox="0 0 140 166" width="' + px + '" height="' + Math.round(px * 166 / 140) + '" role="img" aria-label="Celo, o mascote do PALCO">' +
    '<defs><radialGradient id="' + id + 'g" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="' + C[0] + '"/><stop offset=".55" stop-color="' + C[1] + '"/><stop offset="1" stop-color="' + C[2] + '"/></radialGradient>' +
    '<radialGradient id="' + id + 'h"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".45"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="70" cy="158" rx="38" ry="6" fill="#000" opacity=".3"/>' +
    '<g class="celo-pula">' + faisca + '<g class="celo-resp">' +
    '<circle cx="70" cy="84" r="66" fill="url(#' + id + 'h)"/>' +
    membro("M55 126 V146") + membro("M85 126 V146") +
    '<ellipse cx="53" cy="149" rx="11" ry="6.5" fill="' + C[1] + '" ' + k + '/><ellipse cx="87" cy="149" rx="11" ry="6.5" fill="' + C[1] + '" ' + k + "/>" +
    membro("M30 96 Q18 102 15 114") + '<circle cx="14" cy="117" r="8" fill="' + C[1] + '" ' + k + "/>" +
    '<g class="celo-acena">' + membro("M110 92 Q125 84 128 66") + '<circle cx="129" cy="61" r="8" fill="' + C[1] + '" ' + k + "/></g>" +
    '<rect x="28" y="38" width="84" height="92" rx="26" fill="url(#' + id + 'g)" stroke="' + ln + '" stroke-width="4"/>' +
    '<rect x="33" y="43" width="74" height="82" rx="21" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>' +
    '<path d="M42 58 Q46 48 60 47" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/><circle cx="68" cy="47" r="2.6" fill="#fff" opacity=".75"/>' +
    '<rect x="98" y="116" width="16" height="16" rx="3" fill="' + ln + '" stroke="#fff" stroke-width="3"/>' +
    olhos + '<ellipse cx="44" cy="96" rx="7" ry="4.5" fill="#FF8FA3" opacity=".6"/><ellipse cx="96" cy="96" rx="7" ry="4.5" fill="#FF8FA3" opacity=".6"/>' + boca +
    acessorio(ac) + "</g></g></svg>";
}

// ------------------------------------------------------------------ estilo
function css() {
  if (document.getElementById("cmr-css")) return;
  var l = document.createElement("link"); l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&display=swap";
  document.head.appendChild(l);
  var st = document.createElement("style"); st.id = "cmr-css";
  st.textContent = [
    ".cmr{--tinta:#14202E;--feltro:#0A2140;--linha:#24476F;--suave:#9DB0C8;font-family:'Segoe UI',Arial,sans-serif}",
    ".cmr .disp{font-family:'Bricolage Grotesque','Segoe UI',Arial,sans-serif;font-optical-sizing:auto}",
    ".cmr-palco{position:relative;border-radius:18px 18px 6px 6px;padding:18px 16px 0;overflow:hidden;background:radial-gradient(120% 80% at 70% -10%,rgba(255,226,138,.22),transparent 55%),linear-gradient(#0D2D52,#071a33);border:1px solid var(--linha)}",
    ".cmr-palco:after{content:'';position:absolute;left:0;right:0;bottom:0;height:16px;background:repeating-linear-gradient(90deg,#5b3a22 0 46px,#6b4529 46px 92px);border-top:3px solid #D9A441}",
    ".cmr-topo{display:flex;align-items:flex-end;gap:12px;position:relative;z-index:1}",
    ".cmr-foto{width:84px;height:84px;border-radius:50%;padding:4px;flex:none;align-self:flex-start;background:conic-gradient(from 210deg,var(--rk) var(--pct),rgba(255,255,255,.12) 0)}",
    ".cmr-foto>div{width:100%;height:100%;border-radius:50%;background:#16365e center/cover no-repeat;border:3px solid #071a33;display:flex;align-items:center;justify-content:center;font:800 30px 'Bricolage Grotesque','Segoe UI';color:#D9A441}",
    ".cmr-quem{flex:1;min-width:0;padding-bottom:26px}",
    ".cmr-quem h2{font:800 25px/1.05 'Bricolage Grotesque','Segoe UI';color:#FFF8E8;margin:0 0 4px;letter-spacing:-.01em;word-break:break-word}",
    ".cmr-quem p{margin:0;font-size:12.5px;color:var(--suave);line-height:1.35}",
    ".cmr-celo{flex:none;margin-bottom:6px;margin-right:-4px;cursor:pointer}",
    ".cmr-rank{margin:12px 0 0;position:relative;z-index:1;padding-bottom:26px}",
    ".cmr-rank b{font:800 15px 'Bricolage Grotesque','Segoe UI';color:var(--rk)}",
    ".cmr-rank small{float:right;font-size:11.5px;color:var(--suave);margin-top:3px}",
    ".cmr-trilho{height:10px;border-radius:6px;background:rgba(255,255,255,.1);margin-top:6px;overflow:hidden}",
    ".cmr-trilho i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,#A0442F,var(--rk));transition:width 1.1s cubic-bezier(.2,.8,.2,1)}",
    ".cmr-nums{display:grid;grid-template-columns:repeat(3,1fr);margin:10px 0 12px;border:1px solid var(--linha);border-radius:12px;overflow:hidden}",
    ".cmr-nums div{padding:9px 6px;text-align:center;background:#0B2340}.cmr-nums div+div{border-left:1px solid var(--linha)}",
    ".cmr-nums b{display:block;font:800 21px 'Bricolage Grotesque','Segoe UI';color:#FFF8E8}.cmr-nums span{font-size:11px;color:var(--suave)}",
    ".cmr-abas{display:flex;gap:4px;padding:4px;background:#071a33;border-radius:12px;margin-bottom:12px}",
    ".cmr-abas button{flex:1;background:transparent;color:var(--suave);letter-spacing:0;font:600 13px 'Segoe UI';padding:9px 4px;border-radius:9px}",
    ".cmr-abas button[aria-selected=true]{background:#F3E9D2;color:var(--tinta)}",
    ".cmr button:focus-visible,.cmr [tabindex]:focus-visible,.cmr input:focus-visible,.cmr textarea:focus-visible{outline:3px solid #FFE27A;outline-offset:2px}",
    ".cmr-vit{background:var(--feltro);background-image:radial-gradient(rgba(255,255,255,.035) 1px,transparent 1.2px);background-size:7px 7px;border:1px solid var(--linha);border-radius:14px;padding:12px;margin-bottom:10px;display:flex;gap:12px;align-items:center}",
    ".cmr-vit .grande{flex:none;cursor:pointer;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35))}",
    ".cmr-vit h3{margin:0;font:800 15px/1.15 'Bricolage Grotesque','Segoe UI';color:#FFF8E8}",
    ".cmr-vit .cod{font-size:11px;color:#D9A441;font-weight:700}",
    ".cmr-vit p{margin:2px 0 8px;font-size:12px;color:var(--suave)}",
    ".cmr-fila{display:flex;flex-wrap:wrap;gap:4px}",
    ".cmr-mod{background:var(--feltro);background-image:radial-gradient(rgba(255,255,255,.035) 1px,transparent 1.2px);background-size:7px 7px;border:1px solid var(--linha);border-radius:14px;padding:12px;margin-bottom:10px}",
    ".cmr-mod-topo{display:flex;gap:12px;align-items:center;margin-bottom:10px}.cmr-mod .cod{font-size:12px;color:#D9A441;font-weight:800;letter-spacing:.02em}",
    ".cmr-mod-nums{display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:3px;font-size:12px;color:var(--suave)}.cmr-mod-nums b{color:#FFF8E8;font-size:14px}",
    ".cmr-anel{flex:none}.cmr-anel .arco{transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)}",
    ".cmr-colecao{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px}",
    ".cmr-cel{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px 5px;border-radius:10px;transition:background .15s}",
    ".cmr-cel:hover,.cmr-cel:focus-visible{background:rgba(255,255,255,.06)}.cmr-cel:focus-visible{outline:2px solid #D9A441}",
    ".cmr-cel .pin{filter:drop-shadow(0 3px 0 rgba(0,0,0,.35))}.cmr-cel:not(.ganho) .pin{opacity:.8}",
    ".cmr-cel small{font-size:10.5px;font-weight:800;color:var(--suave)}.cmr-cel.ganho small{color:#F7DA7E}",
    ".cmr-pts{display:flex;gap:2px}.cmr-pts i{width:7px;height:7px;border-radius:50%;background:#1D3550}",
    ".cmr-pts i.t0{background:#A8925A}.cmr-pts i.t1{background:#B8733A}.cmr-pts i.t2{background:#B8C3CC}.cmr-pts i.t3{background:#E2B33C}",
    ".cmr-fila-ficha{justify-content:center;gap:8px;margin:6px 0 4px}.cmr-fila-ficha span{flex-direction:column;align-items:center;width:64px;gap:3px}",
    ".cmr-fila-ficha small{font-size:9.5px;line-height:1.15;color:var(--suave);text-align:center}",
    ".cmr-fila span{cursor:pointer;display:inline-flex;filter:drop-shadow(0 2px 0 rgba(0,0,0,.4))}",
    ".cmr .novo{animation:cmrCai .9s cubic-bezier(.3,1.5,.5,1) both}",
    ".cmr .novo svg{animation:cmrBrilha 1.4s .9s ease-out}",
    "@keyframes cmrCai{0%{transform:translateY(-60px) rotate(-25deg) scale(1.4);opacity:0}60%{opacity:1}100%{transform:none}}",
    "@keyframes cmrBrilha{0%{filter:brightness(1)}30%{filter:brightness(1.8) drop-shadow(0 0 10px #FFE27A)}100%{filter:brightness(1)}}",
    ".celo-img{display:block;height:auto;animation:celoResp2 3.4s ease-in-out infinite;transform-origin:50% 100%}",
    ".celo-img.festa{animation:celoPula2 .7s ease-in-out 3}",
    "@keyframes celoResp2{50%{transform:scale(1.025,.975)}}@keyframes celoPula2{40%{transform:translateY(-14px) scale(.97,1.04)}80%{transform:scale(1.04,.96)}}",
    ".celo .celo-resp{animation:celoResp 3.2s ease-in-out infinite;transform-origin:70px 150px}",
    ".celo .celo-olhos{animation:celoPisca 4.6s infinite;transform-origin:70px 76px}",
    ".celo .celo-acena{transform-origin:112px 90px}",
    ".celo.festa .celo-pula{animation:celoPula .7s ease-in-out 3}",
    ".celo .celo-faisca{animation:celoFai 1.2s ease-in-out infinite}","@keyframes celoFai{50%{opacity:.25}}",
    ".celo.festa .celo-acena,.cmr-celo:hover .celo-acena{animation:celoAcena .5s ease-in-out 4 alternate}",
    "@keyframes celoResp{50%{transform:scale(1.02,.98)}}",
    "@keyframes celoPisca{0%,92%,100%{transform:none}95%{transform:scaleY(.1)}}",
    "@keyframes celoPula{50%{transform:translateY(-16px)}}",
    "@keyframes celoAcena{to{transform:rotate(-22deg)}}",
    ".cmr-grade{width:100%;table-layout:fixed;border-collapse:collapse;font-size:11px;background:#fff;color:var(--tinta);border-radius:8px;overflow:hidden}",
    ".cmr-grade th{background:#E9EEF3;color:#44546A;font-weight:600;padding:4px 3px;border:1px solid #CBD3DC}",
    ".cmr-grade td{border:1px solid #D6DCE3;height:24px;text-align:center;padding:0}",
    ".cmr-grade td.rot{text-align:left;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:42%;background:#F6F8FA}",
    ".cmr-grade td.t3{background:#F6D77A}.cmr-grade td.t2{background:#D5DDE4}.cmr-grade td.t1{background:#E8B489}.cmr-grade td.t0{background:#CDE8D5}",
    ".cmr-grade tr.sel td.rot{box-shadow:inset 0 0 0 2px #1E7145}",
    ".cmr-legenda{display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--suave);margin:6px 0 14px}.cmr-legenda i{display:inline-block;width:11px;height:11px;border-radius:2px;margin-right:4px;vertical-align:-1px}",
    ".cmr-h{font:800 15px 'Bricolage Grotesque','Segoe UI';color:#FFF8E8;margin:14px 0 6px}",
    ".cmr-tl{list-style:none;margin:0;padding:0 0 0 14px;border-left:2px solid var(--linha)}",
    ".cmr-tl li{position:relative;display:flex;gap:10px;align-items:center;padding:6px 0;font-size:12.5px}",
    ".cmr-tl li:before{content:'';position:absolute;left:-20px;top:50%;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:#071a33;border:2px solid #D9A441}",
    ".cmr-tl .dia{font-weight:700;color:#D9A441;font-size:12px;padding:12px 0 2px}.cmr-tl .dia:before{display:none}",
    ".cmr-tl em{font-style:normal;color:var(--suave);font-size:11.5px;display:block}",
    ".cmr-tl .xp{margin-left:auto;font-weight:700;color:#9FE3D2;white-space:nowrap}",
    ".cmr-curva{width:100%;height:auto;display:block;background:#071a33;border-radius:12px;border:1px solid var(--linha)}",
    ".cmr-cartao canvas{width:100%;height:auto;border-radius:10px;display:block;box-shadow:0 10px 30px rgba(0,0,0,.45)}",
    ".cmr select{width:100%;padding:10px;border-radius:8px;border:1px solid var(--linha);background:#071a33;color:#F3E9D2;font:14px 'Segoe UI';margin-bottom:10px}",
    ".cmr .acoes{display:flex;flex-direction:column;gap:8px;margin-top:12px}",
    ".cmr .acoes button{letter-spacing:0;font:700 14px 'Segoe UI';padding:12px;border-radius:10px}",
    ".cmr button.li{background:#0A66C2}.cmr button.claro{background:#F3E9D2;color:#14202E}",
    ".cmr .nota{font-size:11.5px;color:var(--suave);line-height:1.45;margin-top:8px}",
    ".cmr .nota a{color:#FFE27A}",
    ".cmr-folha{position:fixed;inset:0;background:rgba(3,12,26,.78);display:flex;align-items:flex-end;justify-content:center;z-index:50;animation:cmrFundo .2s}",
    ".cmr-folha>div{background:#0B2340;border:1px solid var(--linha);border-radius:18px 18px 0 0;padding:20px 16px 18px;width:100%;max-width:520px;max-height:92vh;overflow:auto;animation:cmrSobe .28s cubic-bezier(.2,.9,.3,1)}",
    "@keyframes cmrSobe{from{transform:translateY(40px);opacity:0}}@keyframes cmrFundo{from{opacity:0}}",
    ".cmr-detalhe{text-align:center}.cmr-detalhe .pin{filter:drop-shadow(0 8px 0 rgba(0,0,0,.35))}",
    ".cmr-detalhe h3{font:800 22px/1.1 'Bricolage Grotesque','Segoe UI';color:#FFF8E8;margin:10px 0 4px}",
    ".cmr-detalhe p{margin:0;color:var(--suave);font-size:13px}",
    ".cmr-tier{display:inline-block;margin-top:8px;padding:3px 10px;border-radius:20px;font-size:12px;font-weight:700;color:#14202E}",
    ".cmr-form label{letter-spacing:0;font-size:12.5px;font-weight:600;opacity:1;color:#E6DCC4;margin:14px 0 5px}",
    ".cmr-form .conta{float:right;font-weight:400;color:var(--suave)}",
    ".cmr-fotoed{display:flex;gap:12px;align-items:center}.cmr-fotoed .cmr-foto{width:72px;height:72px}",
    ".cmr-fotoed button{flex:none;width:auto;padding:9px 12px;letter-spacing:0;font:600 13px 'Segoe UI'}",
    ".cmr-amostras{display:flex;gap:8px;flex-wrap:wrap}",
    ".cmr-amostras button{flex:none;width:38px;height:38px;border-radius:10px;padding:0;border:3px solid transparent;position:relative}",
    ".cmr-amostras button[aria-pressed=true]{border-color:#FFE27A}",
    ".cmr-amostras button:disabled,.cmr-chips button:disabled{opacity:.35;cursor:not-allowed}",
    ".cmr-chips{display:flex;gap:6px;flex-wrap:wrap}",
    ".cmr-chips button{flex:none;width:auto;padding:7px 11px;border-radius:20px;background:#071a33;border:1px solid var(--linha);font:600 12.5px 'Segoe UI';letter-spacing:0;color:#F3E9D2}",
    ".cmr-chips button[aria-pressed=true]{background:#F3E9D2;color:#14202E;border-color:#F3E9D2}",
    ".cmr-check{display:flex;gap:10px;align-items:flex-start;font-size:12.5px;line-height:1.4;margin-top:12px;color:#E6DCC4}",
    ".cmr-check input{width:18px;height:18px;flex:none;margin-top:1px;accent-color:#2E9E5B}",
    ".cmr-prev{display:flex;justify-content:center;background:radial-gradient(circle at 50% 30%,rgba(255,226,138,.18),transparent 70%);border-radius:14px;padding:8px 0}",
    "@media (prefers-reduced-motion:reduce){.cmr *,.celo *{animation:none!important;transition:none!important}}"
  ].join("\n");
  document.head.appendChild(st);
}

// ------------------------------------------------------------------ utilidades de tela
function data(d) { var x = new Date(d); return isNaN(x) ? null : x; }
var MESES = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
function diaTxt(d) { d = data(d); return d ? d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear() : "Data não registrada"; }
function mil(x) { return Math.round(x).toLocaleString("pt-BR"); }
function iniciais(nome) { return String(nome || "?").trim().split(/\s+/).slice(0, 2).map(function (p) { return p[0] || ""; }).join("").toUpperCase(); }
function fotoDiv(pf, calc) {
  var rk = calc.rank, img = pf.foto ? ' style="background-image:url(' + pf.foto + ')"' : "";
  return '<div class="cmr-foto" style="--rk:' + rk.r.cor + ";--pct:" + Math.round(rk.pct * 100) + '%"><div' + img + ">" + (pf.foto ? "" : esc(iniciais(pf.nome || S.usuario))) + "</div></div>";
}
function abreLink(url) {
  try { if (window.Office && Office.context && Office.context.ui && Office.context.ui.openBrowserWindow) { Office.context.ui.openBrowserWindow(url); return; } } catch (e) {}
  window.open(url, "_blank", "noopener");
}
function folha(html, liga) {
  var f = document.createElement("div"); f.className = "cmr cmr-folha"; f.innerHTML = "<div role='dialog' aria-modal='true'>" + html + "</div>";
  document.body.appendChild(f);
  var fecha = function () { f.remove(); document.removeEventListener("keydown", tecla); };
  var tecla = function (e) { if (e.key === "Escape") fecha(); };
  document.addEventListener("keydown", tecla);
  f.onclick = function (e) { if (e.target === f) fecha(); };
  if (liga) liga(f.firstChild, fecha);
  var b = f.querySelector("button"); if (b) b.focus();
  return fecha;
}
function urlVitrine(pf) { return pf.publico && pf.codigo ? SITE + "conquistas.html?c=" + pf.codigo : ""; }
function linkCertificado(pf, pin) {
  var d = data(pin.quando) || new Date();
  var q = { startTask: "CERTIFICATION_NAME", name: nomeEmblema(pin.n, pin.desafio) + " · Excel Completo (" + codE(pin.n) + ": " + tituloE(pin.n) + ")",
    organizationName: "SENAI Suzano", issueYear: d.getFullYear(), issueMonth: d.getMonth() + 1 };
  var u = urlVitrine(pf); if (u) { q.certUrl = u; q.certId = pf.codigo + "-" + codE(pin.n); }
  return "https://www.linkedin.com/profile/add?" + Object.keys(q).map(function (k) { return k + "=" + encodeURIComponent(q[k]); }).join("&");
}
function textoPost(pf, calc, pin) {
  if (pin) {
    var c = CAT[pin.n];
    return "Conquistei a insígnia " + nomeEmblema(pin.n, pin.desafio) + " (" + TIERS[pin.tier].n.toLowerCase() + ") no curso Excel Completo do SENAI Suzano, com o professor Gustavo Tatin Vlatkovic.\n\n" +
      "No encontro " + pin.n + " eu pratiquei " + (c ? c.hab : tituloE(pin.n).toLowerCase()) + ", e fechei com um desafio no nível de competição." +
      (pin.pontos ? " Fiz " + pin.pontos + " pontos." : "") + "\n\n#Excel #SENAI #Aprendizagem #PlanilhasEletronicas";
  }
  return "Minha jornada no curso Excel Completo do SENAI Suzano até aqui: " + mil(calc.xp) + " XP, " + calc.pins.length + " insígnias e o nível " + calc.rank.r.n + ".\n\n" +
    (pf.objetivo ? "Meu objetivo: " + pf.objetivo + "\n\n" : "") + "Obrigado ao professor Gustavo Tatin Vlatkovic pelos desafios.\n\n#Excel #SENAI #Aprendizagem";
}

// ------------------------------------------------------------------ CARTÃO 1200×627
function svgImg(svg) {
  return new Promise(function (ok, falha) {
    var i = new Image(); i.onload = function () { ok(i); }; i.onerror = falha;
    i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
  });
}
function urlImg(u) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); }
function quebra(ctx, t, larg) {
  var pal = String(t).split(" "), lin = [], at = "";
  pal.forEach(function (p) { var tst = at ? at + " " + p : p; if (ctx.measureText(tst).width > larg && at) { lin.push(at); at = p; } else at = tst; });
  if (at) lin.push(at); return lin;
}
async function desenhaCartao(cv, pf, calc, pin) {
  var W = 1200, H = 627, x = cv.getContext("2d"), F = "'Bricolage Grotesque','Segoe UI',Arial,sans-serif";
  cv.width = W; cv.height = H;
  try { await Promise.all([document.fonts.load("800 50px 'Bricolage Grotesque'"), document.fonts.load("600 24px 'Bricolage Grotesque'")]); } catch (e) {}
  var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0D2D52"); g.addColorStop(1, "#061730");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // grade de planilha ao fundo, com colunas e linhas
  x.strokeStyle = "rgba(157,176,200,.09)"; x.lineWidth = 1;
  for (var cx = 470; cx < W; cx += 104) { x.beginPath(); x.moveTo(cx + .5, 0); x.lineTo(cx + .5, H - 70); x.stroke(); }
  for (var cy = 0; cy < H - 70; cy += 34) { x.beginPath(); x.moveTo(470, cy + .5); x.lineTo(W, cy + .5); x.stroke(); }
  // palco à esquerda
  var esp = x.createRadialGradient(235, 40, 10, 235, 260, 330); esp.addColorStop(0, "rgba(255,226,138,.42)"); esp.addColorStop(1, "rgba(255,226,138,0)");
  x.fillStyle = "#081F3D"; x.fillRect(0, 0, 470, H - 70); x.fillStyle = esp; x.fillRect(0, 0, 470, H - 70);
  x.fillStyle = "#5b3a22"; x.fillRect(0, H - 116, 470, 46); x.fillStyle = "#D9A441"; x.fillRect(0, H - 120, 470, 5);
  for (var t = 0; t < 470; t += 94) { x.fillStyle = "#6b4529"; x.fillRect(t + 47, H - 115, 47, 45); }
  var cc = pf.celo && pf.celo.cor ? pf.celo : celoPadrao(calc);
  if (pin) { var im = await svgImg(pinEmblema(pin.n, pin.tier, 300, false, true)); x.save(); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowOffsetY = 14; x.shadowBlur = 18; x.drawImage(im, 85, 90, 300, 300); x.restore(); }
  else {
    var ci = await urlImg(CELO_URL + celoArq(cc, "pulando") + ".webp");
    if (ci) { var cw = 300, ch = cw * ci.height / ci.width; x.save(); x.filter = CELO_FILTRO[cc.cor] || "none"; x.drawImage(ci, 235 - cw / 2, 400 - ch, cw, ch); x.restore(); }
  }
  x.textAlign = "center"; x.fillStyle = "#FFF8E8"; x.font = "700 24px " + F;
  x.fillText(pin ? "Nível " + TIERS[pin.tier].n + (pin.tier ? " · " + pin.tier + (pin.tier > 1 ? " estrelas" : " estrela") : "") : calc.rank.r.n, 235, 450);
  // direita
  x.textAlign = "left"; var X = 520, y = 92;
  var foto = pf.foto ? await urlImg(pf.foto) : null;
  x.save(); x.beginPath(); x.arc(X + 44, y, 44, 0, 7); x.closePath(); x.fillStyle = "#16365e"; x.fill(); x.clip();
  if (foto) x.drawImage(foto, X, y - 44, 88, 88); else { x.fillStyle = "#D9A441"; x.font = "800 34px " + F; x.textAlign = "center"; x.fillText(iniciais(pf.nome || S.usuario), X + 44, y + 12); x.textAlign = "left"; }
  x.restore();
  x.lineWidth = 5; x.strokeStyle = calc.rank.r.cor; x.beginPath(); x.arc(X + 44, y, 47, 0, 7); x.stroke();
  x.fillStyle = "#FFF8E8"; x.font = "800 40px " + F; x.fillText((pf.nome || S.usuario || "").slice(0, 34), X + 110, y + 4);
  x.fillStyle = "#9DB0C8"; x.font = "500 22px " + F; x.fillText((pf.trabalho || "Aluno do curso Excel Completo").slice(0, 48), X + 110, y + 36);
  y = 210;
  x.fillStyle = "#E6DCC4"; x.font = "600 26px " + F; x.fillText(pin ? "Conquistei a insígnia" : "Minha jornada no Excel Completo", X, y);
  x.font = "800 58px " + F; x.fillStyle = "#FFE27A";
  var tit = pin ? nomeEmblema(pin.n, pin.desafio) : calc.rank.r.n, ls = quebra(x, tit, 640).slice(0, 2);
  ls.forEach(function (l, i) { x.fillText(l, X, y + 66 + i * 62); });
  y += 66 + (ls.length - 1) * 62 + 48;
  x.fillStyle = "#9DB0C8"; x.font = "500 24px " + F;
  x.fillText(pin ? "Encontro " + pin.n + ": " + tituloE(pin.n) : mil(calc.xp) + " XP   ·   " + calc.pins.length + " insígnias   ·   " + calc.estrelas + " estrelas", X, y);
  // fileira de broches
  var fila = pin ? etapasDe(pin.n).filter(function (id) { return calc.porE[pin.n] && calc.porE[pin.n][id] && !etapaDesafio(pin.n, id); }).map(function (id) { return pinEtapa(pin.n, id, calc.porE[pin.n][id].tier, 64); })
    : calc.emblemas.slice(-8).map(function (e) { return pinEmblema(e.n, e.tier, 64, false, true); });
  for (var i = 0; i < fila.length && i < 8; i++) { var ip = await svgImg(fila[i]); x.drawImage(ip, X + i * 74, y + 26, 64, 64); }
  // célula selecionada com alça (a marca do Celo)
  x.strokeStyle = "#1E7145"; x.lineWidth = 5; x.strokeRect(1094.5, 34.5, 70, 34); x.fillStyle = "#1E7145"; x.fillRect(1158, 62, 11, 11); x.strokeStyle = "#fff"; x.lineWidth = 2; x.strokeRect(1158, 62, 11, 11);
  // rodapé
  x.fillStyle = "#F3E9D2"; x.fillRect(0, H - 70, W, 70);
  x.fillStyle = "#14202E"; x.font = "800 28px " + F; x.fillText("PALCO", 40, H - 26); var wl = x.measureText("PALCO ").width;
  x.font = "400 28px " + F; x.fillText("EXCEL", 40 + wl, H - 26);
  x.font = "500 20px " + F; x.fillStyle = "#44546A"; x.textAlign = "right";
  x.fillText("Curso Excel Completo  ·  SENAI Suzano  ·  Prof. Gustavo Tatin Vlatkovic", W - 40, H - 28);
  x.textAlign = "left";
}

// ------------------------------------------------------------------ dados do camarim
var D = { pf: null, jor: [], prog: {}, aba: "ins", pinSel: null };
function vistos() { try { return JSON.parse(localStorage.getItem("palco_pins_" + S.usuario) || "null"); } catch (e) { return null; } }
function guardaVistos(l) { try { localStorage.setItem("palco_pins_" + S.usuario, JSON.stringify(l)); } catch (e) {} }

// ------------------------------------------------------------------ TELAS
async function abrir() {
  css(); P.paraTudo();
  P.R.innerHTML = P.topo("PALCO <span>EXCEL</span>") + '<div class="msg">Abrindo seu camarim...</div>';
  P.ligaSair();
  try {
    var j = await P.api("perfil");
    D.antigo = !j.ok && /inválida/.test(j.erro || "");
    if (D.antigo) j = { ok: true, perfil: {}, jornada: [], progresso: S.prog };   // servidor ainda sem a atualização do perfil
    if (!j.ok) { P.R.innerHTML += '<div class="msg erro">' + esc(j.erro || "Não deu para abrir o perfil.") + "</div>"; return; }
    D.pf = j.perfil || {}; D.jor = j.jornada || []; D.prog = j.progresso || {}; S.prog = Object.assign({}, S.prog, D.prog);
    P.guardaAvatar && P.guardaAvatar(D.pf);
  } catch (e) { P.R.innerHTML += '<div class="msg erro">Sem conexão com o servidor da plataforma. (' + esc(e.message) + ")</div>"; return; }
  desenha();
}
function desenha() {
  var pf = D.pf, calc = calcula(D.prog), rk = calc.rank, cfg = pf.celo && pf.celo.cor ? pf.celo : celoPadrao(calc);
  var vis = vistos(), novos = {};
  calc.pins.forEach(function (p) { if (vis && vis.indexOf(p.k) < 0) novos[p.k] = 1; });
  var temNovo = Object.keys(novos).length > 0;
  var linha2 = [pf.trabalho, pf.descricao].filter(Boolean).map(esc).join("<br>") || "Conte quem você é em Editar perfil.";
  var h = P.topo("PALCO <span>EXCEL</span>") + '<div class="cmr">' +
    '<section class="cmr-palco"><div class="cmr-topo">' + fotoDiv(pf, calc) +
    '<div class="cmr-quem"><h2 class="disp">' + esc(pf.nome || S.usuario) + "</h2><p>" + linha2 + "</p></div>" +
    '<div class="cmr-celo" id="cmrCelo" title="Celo">' + celoImg(cfg, 104, temNovo ? "festa" : "") + "</div></div>" +
    '<div class="cmr-rank" style="--rk:' + rk.r.cor + '"><b>' + rk.r.n + "</b><small>" + (rk.prox ? mil(rk.prox.xp - calc.xp) + " XP para " + rk.prox.n : "Nível máximo") + "</small>" +
    '<div class="cmr-trilho"><i id="cmrTr"></i></div></div></section>' +
    '<div class="cmr-nums"><div><b>' + mil(calc.xp) + "</b><span>XP</span></div><div><b>" + calc.pins.length + "</b><span>insígnias</span></div><div><b>" + calc.estrelas + "</b><span>estrelas</span></div></div>" +
    '<div class="cmr-abas" role="tablist">' + [["ins", "Insígnias"], ["jor", "Jornada"], ["car", "Postar"]].map(function (a) {
      return '<button role="tab" data-a="' + a[0] + '" aria-selected="' + (D.aba === a[0]) + '">' + a[1] + "</button>"; }).join("") + "</div>" +
    '<div id="cmrCorpo"></div><div class="acoes"><button class="claro" id="cmrEd">Editar perfil e o Celo</button><button class="sec" id="cmrMapa">Voltar ao mapa do curso</button></div></div>';
  P.R.innerHTML = h; P.ligaSair();
  setTimeout(function () { var t = document.getElementById("cmrTr"); if (t) t.style.width = Math.round(rk.pct * 100) + "%"; }, 60);
  P.R.querySelectorAll(".cmr-abas button").forEach(function (b) { b.onclick = function () { D.aba = b.dataset.a; desenha(); }; });
  document.getElementById("cmrEd").onclick = function () { editar(calc); };
  document.getElementById("cmrMapa").onclick = function () { P.telaMapa(); };
  document.getElementById("cmrCelo").onclick = function () { var c = this; c.innerHTML = celoImg(cfg, 104, CELO_ACESS[cfg.acess] ? "festa" : ["comemorando", "piscando", "pulando", "joinha", "acenando"][Math.floor(Math.random() * 5)]); P.som && P.som("ok"); };
  var corpo = document.getElementById("cmrCorpo");
  if (D.aba === "ins") abaInsignias(corpo, calc, novos);
  else if (D.aba === "jor") abaJornada(corpo, calc);
  else abaPostar(corpo, calc);
  if (temNovo && D.aba === "ins" && P.som) setTimeout(function () { P.som("fim"); }, 500);
  guardaVistos(calc.pins.map(function (p) { return p.k; }));
}

var MODULOS = [{ n: "Básico", de: 1, ate: 13 }, { n: "Avançado", de: 14, ate: 27 }];
function contaModulo(m, calc) {
  var o = { ins: 0, insT: 0, em: 0, emT: 0, est: 0, estT: 0 };
  for (var n = m.de; n <= m.ate; n++) {
    var por = calc.porE[n] || {};
    etapasDe(n).forEach(function (id) {
      var d = etapaDesafio(n, id), p = por[id];
      o.insT++; o.estT += 3; if (d) o.emT++;
      if (p) { o.ins++; o.est += p.estrelas; if (d) o.em++; }
    });
  }
  // 60% pelas insígnias conquistadas, 40% pela qualidade (estrelas)
  o.pct = o.insT ? Math.round(100 * (0.6 * o.ins / o.insT + 0.4 * o.est / o.estT)) : 0;
  return o;
}
function anel(pct, px) {
  var r = 26, c = 2 * Math.PI * r;
  return '<svg class="cmr-anel" viewBox="0 0 64 64" width="' + px + '" height="' + px + '"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="#14304F" stroke-width="7"/>' +
    '<circle class="arco" cx="32" cy="32" r="' + r + '" fill="none" stroke="url(#cmrAnelG)" stroke-width="7" stroke-linecap="round" transform="rotate(-90 32 32)" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '" data-alvo="' + (c * (1 - pct / 100)).toFixed(1) + '"/>' +
    '<defs><linearGradient id="cmrAnelG" x1="0" x2="1"><stop offset="0" stop-color="#3FD67A"/><stop offset="1" stop-color="#FFD04F"/></linearGradient></defs>' +
    '<text x="32" y="37" text-anchor="middle" font-family="Bricolage Grotesque,Segoe UI" font-weight="800" font-size="16" fill="#FFF8E8">' + pct + "%</text></svg>";
}
function abaInsignias(el, calc, novos) {
  var h = "";
  MODULOS.forEach(function (m) {
    var o = contaModulo(m, calc);
    h += '<section class="cmr-mod"><div class="cmr-mod-topo">' + anel(o.pct, 66) + '<div><span class="cod">' + m.n + " · E" + String(m.de).padStart(2, "0") + "–E" + m.ate + "</span>" +
      '<div class="cmr-mod-nums"><span><b>' + o.em + "</b>/" + o.emT + " emblemas</span><span><b>" + o.ins + "</b>/" + o.insT + " insígnias</span><span><b>" + o.est + "</b>/" + o.estT + " estrelas</span></div></div></div>" +
      '<div class="cmr-colecao">';
    for (var n = m.de; n <= m.ate; n++) {
      var por = calc.porE[n] || {}, ids = etapasDe(n), desId = ids.filter(function (i) { return etapaDesafio(n, i); })[0], em = desId && por[desId];
      var novo = Object.keys(por).some(function (k) { return novos[por[k].k]; });
      var pontos = ids.filter(function (id) { return !etapaDesafio(n, id); }).map(function (id) {
        var p = por[id]; return '<i class="t' + (p ? p.tier : "x") + '"></i>'; }).join("");
      h += '<button type="button" class="cmr-cel' + (em ? " ganho" : "") + (novo ? " novo" : "") + '" data-n="' + n + '" title="' + esc(codE(n) + " · " + tituloE(n)) + '">' +
        pinEmblema(n, em ? em.tier : 0, 52, !em) + "<small>" + codE(n) + '</small><span class="cmr-pts">' + pontos + "</span></button>";
    }
    h += "</div></section>";
  });
  el.innerHTML = h;
  setTimeout(function () { el.querySelectorAll(".cmr-anel .arco").forEach(function (a) { a.style.strokeDashoffset = a.dataset.alvo; }); }, 80);
  el.querySelectorAll(".cmr-cel").forEach(function (b) { b.onclick = function () { fichaEncontro(+b.dataset.n, calc); }; });
}
function fichaEncontro(n, calc) {
  var por = calc.porE[n] || {}, ids = etapasDe(n), desId = ids.filter(function (i) { return etapaDesafio(n, i); })[0], em = desId && por[desId];
  var fila = ids.filter(function (id) { return !etapaDesafio(n, id); }).map(function (id) {
    var p = por[id];
    return '<span tabindex="0" data-k="' + (p ? p.k : "") + '" title="' + esc(nomeEtapa(n, id)) + '">' + pinEtapa(n, id, p ? p.tier : 0, 46, !p) + "<small>" + esc(nomeEtapa(n, id)) + "</small></span>";
  }).join("");
  folha('<div class="cmr-detalhe"><span tabindex="0" data-k="' + (em ? em.k : "") + '">' + pinEmblema(n, em ? em.tier : 0, 140, !em) + "</span>" +
    '<span class="cod" style="display:block;margin-top:6px">' + codE(n) + '</span><h3 class="disp">' + esc(em ? nomeEmblema(n, em.desafio) : nomeEtapa(n, desId || "desafio")) + "</h3><p>" + esc(tituloE(n)) +
    (em ? "" : "<br>Vença o desafio do encontro para ganhar este broche.") + '</p><div class="cmr-fila cmr-fila-ficha">' + fila +
    '</div><div class="acoes"><button class="sec" id="feFecha">Fechar</button></div></div>', function (box, fecha) {
      box.querySelector("#feFecha").onclick = fecha;
      box.querySelectorAll("[data-k]").forEach(function (s) {
        var abre = function () { var k = s.dataset.k; if (!k) return; var pin = calc.pins.filter(function (p) { return p.k === k; })[0]; if (pin) { fecha(); detalhe(pin, calc); } };
        s.onclick = abre; s.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abre(); } };
      });
    });
}
function detalhe(pin, calc) {
  var des = etapaDesafio(pin.n, pin.id), T = TIERS[pin.tier];
  var nome = des ? nomeEmblema(pin.n, pin.desafio) : nomeEtapa(pin.n, pin.id);
  folha('<div class="cmr-detalhe">' + (des ? pinEmblema(pin.n, pin.tier, 170) : pinEtapa(pin.n, pin.id, pin.tier, 130)) +
    '<h3 class="disp">' + esc(nome) + "</h3><p>" + codE(pin.n) + ": " + esc(tituloE(pin.n)) + "</p>" +
    '<span class="cmr-tier" style="background:linear-gradient(90deg,' + T.a + "," + T.b + ')">' + T.n + (pin.tier ? " · " + "★".repeat(pin.tier) : "") + "</span>" +
    '<p style="margin-top:10px">Conquistada em ' + diaTxt(pin.quando) + (pin.pontos && des ? ", com " + pin.pontos + " pontos" : "") + ". Vale " + xpEtapa(pin.n, pin.id, pin) + " XP.</p>" +
    '<div class="acoes">' + (des ? '<button class="claro" id="fdPost">Criar imagem para postar</button><button class="li" id="fdLi">Adicionar ao perfil do LinkedIn</button>' : "") +
    '<button class="sec" id="fdFecha">Fechar</button></div>' + (des && !urlVitrine(D.pf) ? '<p class="nota">Para o LinkedIn mostrar um link de verificação, ligue a página pública em Editar perfil.</p>' : "") + "</div>",
    function (f, fecha) {
      f.querySelector("#fdFecha").onclick = fecha;
      var a = f.querySelector("#fdPost"); if (a) a.onclick = function () { fecha(); D.aba = "car"; D.pinSel = pin.k; desenha(); };
      var b = f.querySelector("#fdLi"); if (b) b.onclick = function () { abreLink(linkCertificado(D.pf, pin)); };
    });
}

function abaJornada(el, calc) {
  // curva de XP acumulado
  var ev = D.jor.filter(function (e) { return data(e.quando); }), melhor = {}, pts = [], xp = 0;
  ev.forEach(function (e) {
    var k = e.aula + "/" + e.etapa, n = numE(e.aula), antes = melhor[k] || 0, agora = xpEtapa(n, e.etapa, e);
    if (agora > antes) { xp += agora - antes; melhor[k] = agora; e._ganho = agora - antes; e._melhorou = antes > 0; } else e._ganho = 0;
    pts.push({ t: data(e.quando).getTime(), xp: xp });
  });
  var h = '<div class="cmr-h disp">Sua curva de XP</div>';
  if (pts.length > 1) {
    var W = 340, H = 130, t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1, mx = Math.max(xp, 1);
    var X = function (t) { return 12 + (W - 24) * (t1 === t0 ? 1 : (t - t0) / (t1 - t0)); }, Y = function (v) { return H - 22 - (H - 40) * v / mx; };
    var d = "M" + X(t0) + " " + Y(0) + pts.map(function (p) { return " L" + X(p.t).toFixed(1) + " " + Y(p.xp).toFixed(1); }).join("");
    var rk = RANKS.filter(function (r) { return r.xp > 0 && r.xp <= mx * 1.05; }).map(function (r) {
      return '<line x1="12" x2="' + (W - 12) + '" y1="' + Y(r.xp) + '" y2="' + Y(r.xp) + '" stroke="' + r.cor + '" stroke-dasharray="3 4" opacity=".55"/><text x="' + (W - 14) + '" y="' + (Y(r.xp) - 4) + '" text-anchor="end" font-size="9.5" fill="' + r.cor + '">' + r.n + "</text>"; }).join("");
    h += '<svg class="cmr-curva" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="XP acumulado ao longo do curso: ' + mil(xp) + ' XP">' + rk +
      '<path d="' + d + " L" + X(t1) + " " + Y(0) + ' Z" fill="rgba(217,164,65,.18)"/><path d="' + d + '" fill="none" stroke="#FFE27A" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="' + X(t1) + '" cy="' + Y(xp) + '" r="4.5" fill="#FFE27A" stroke="#071a33" stroke-width="2"/>' +
      '<text x="12" y="' + (H - 6) + '" font-size="10" fill="#9DB0C8">' + diaTxt(t0) + '</text><text x="' + (W - 12) + '" y="' + (H - 6) + '" font-size="10" fill="#9DB0C8" text-anchor="end">' + diaTxt(t1) + "</text></svg>";
  } else h += '<p class="nota">A curva aparece depois das suas primeiras etapas.</p>';
  // mapa de habilidades em forma de planilha
  var ns = []; for (var n = 1; n <= 27; n++) ns.push(n);
  h += '<div class="cmr-h disp">Mapa de habilidades</div><table class="cmr-grade"><tr><th></th><th title="Aquecimento 1">A1</th><th title="Comando">C</th><th title="Aquecimento 2">A2</th><th title="Pista Ninja">P</th><th title="Desafio">D</th><th title="Reflexão">R</th></tr>';
  ns.forEach(function (n) {
    var ids = etapasDe(n), por = calc.porE[n] || {};
    h += "<tr" + (Object.keys(por).length ? ' class="sel"' : "") + '><td class="rot" title="' + esc(tituloE(n)) + '">' + codE(n) + " " + esc(tituloE(n)) + "</td>";
    ids.forEach(function (id) { var p = por[id]; h += "<td" + (p ? ' class="t' + p.tier + '" title="' + esc(nomeEtapa(n, id)) + '"' : "") + ">" + (p && p.tier ? "★".repeat(p.tier) : p ? "✓" : "") + "</td>"; });
    h += "</tr>";
  });
  h += '</table><div class="cmr-legenda"><span><i style="background:#F6D77A"></i>ouro</span><span><i style="background:#D5DDE4"></i>prata</span><span><i style="background:#E8B489"></i>bronze</span><span><i style="background:#CDE8D5"></i>concluída</span></div>';
  // linha do tempo
  h += '<div class="cmr-h disp">Linha do tempo</div>';
  if (!ev.length) h += '<p class="nota">Nenhuma etapa concluída ainda. A primeira aparece aqui assim que você terminar.</p>';
  else {
    h += '<ul class="cmr-tl">'; var dia = "";
    ev.slice().reverse().slice(0, 120).forEach(function (e) {
      var dt = diaTxt(e.quando), n = numE(e.aula);
      if (dt !== dia) { dia = dt; h += '<li class="dia">' + dt + "</li>"; }
      var desc = e.concluida ? (e.estrelas ? "★".repeat(e.estrelas) : "Concluída") : "Tentativa";
      if (e.pontos) desc += ", " + e.pontos + " pontos";
      if (e._melhorou) desc += ", melhorou o recorde";
      if (!e._ganho && e.concluida) desc += ", sem superar o recorde";
      h += "<li>" + pinEtapa(n, e.etapa, Math.min(3, Number(e.estrelas) || 0), 28, !e.concluida) + "<div>" + esc(nomeEtapa(n, e.etapa)) + "<em>" + codE(n) + " · " + desc + "</em></div>" +
        (e._ganho ? '<span class="xp">+' + mil(e._ganho) + " XP</span>" : "") + "</li>";
    });
    h += "</ul>";
  }
  el.innerHTML = h;
}

function abaPostar(el, calc) {
  var pf = D.pf, op = '<option value="">Resumo da minha jornada</option>' + calc.emblemas.map(function (e) {
    return '<option value="' + e.k + '"' + (D.pinSel === e.k ? " selected" : "") + ">" + esc(nomeEmblema(e.n, e.desafio)) + " (" + codE(e.n) + ")</option>"; }).join("");
  var vit = urlVitrine(pf);
  el.innerHTML = '<div class="cmr-cartao"><select id="cmrSel" aria-label="O que postar">' + op + '</select><canvas id="cmrCv" width="1200" height="627" role="img" aria-label="Imagem para o LinkedIn"></canvas>' +
    '<div class="acoes"><button class="claro" id="cmrBx">Baixar imagem</button><button class="sec" id="cmrTx">Copiar texto do post</button>' +
    '<button class="li" id="cmrLi">Adicionar ao perfil do LinkedIn</button>' + (vit ? '<button class="sec" id="cmrVi">Abrir minha página pública</button>' : "") + "</div>" +
    '<p class="nota" id="cmrNota">No LinkedIn: comece uma publicação, anexe a imagem e cole o texto. ' +
    (vit ? "Sua página pública serve de link de verificação." : "Para ter um link de verificação, ligue a página pública em Editar perfil.") + "</p></div>";
  var sel = document.getElementById("cmrSel"), cv = document.getElementById("cmrCv"), nota = document.getElementById("cmrNota");
  var pinAt = function () { return calc.emblemas.filter(function (e) { return e.k === sel.value; })[0] || null; };
  var redesenha = function () { D.pinSel = sel.value; document.getElementById("cmrLi").disabled = !pinAt(); desenhaCartao(cv, pf, calc, pinAt()).catch(function () {}); };
  sel.onchange = redesenha; redesenha();
  document.getElementById("cmrBx").onclick = function () {
    try {
      cv.toBlob(function (b) {
        var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "palco-excel-" + (pinAt() ? codE(pinAt().n).toLowerCase() : "jornada") + ".png";
        document.body.appendChild(a); a.click(); a.remove();
        nota.textContent = "Se o download não começar, clique com o botão direito na imagem e escolha Salvar imagem como." + (vit ? " Ou abra sua página pública e baixe por lá." : "");
      }, "image/png");
    } catch (e) { nota.textContent = "Não deu para baixar aqui. Clique com o botão direito na imagem e escolha Salvar imagem como."; }
  };
  document.getElementById("cmrTx").onclick = async function () {
    var t = textoPost(pf, calc, pinAt());
    try { await navigator.clipboard.writeText(t); nota.textContent = "Texto copiado. Cole na publicação do LinkedIn."; }
    catch (e) { folha('<label style="margin-top:0">Selecione e copie o texto (Ctrl+C)</label><textarea style="min-height:200px">' + esc(t) + '</textarea><div class="acoes"><button class="sec">Fechar</button></div>',
      function (f, fecha) { f.querySelector("button").onclick = fecha; var ta = f.querySelector("textarea"); ta.focus(); ta.select(); }); }
  };
  document.getElementById("cmrLi").onclick = function () { var p = pinAt(); if (p) abreLink(linkCertificado(pf, p)); };
  var bv = document.getElementById("cmrVi"); if (bv) bv.onclick = function () { abreLink(vit); };
}

// ------------------------------------------------------------------ EDITAR PERFIL
function reduzFoto(arq) {
  return new Promise(function (ok, falha) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var L = 200, c = document.createElement("canvas"); c.width = L; c.height = L;
        var lado = Math.min(im.width, im.height), sx = (im.width - lado) / 2, sy = (im.height - lado) / 2.6;
        c.getContext("2d").drawImage(im, sx, Math.max(0, sy), lado, lado, 0, 0, L, L);
        var q = .82, u = c.toDataURL("image/jpeg", q);
        while (u.length > 40000 && q > .35) { q -= .1; u = c.toDataURL("image/jpeg", q); }
        ok(u);
      };
      im.onerror = function () { falha(new Error("imagem")); };
      im.src = fr.result;
    };
    fr.onerror = falha; fr.readAsDataURL(arq);
  });
}
function editar(calc) {
  if (D.antigo) { folha('<p class="nota" style="font-size:14px">A edição do perfil abre assim que o professor atualizar o servidor da plataforma.</p><div class="acoes"><button class="sec">Fechar</button></div>', function (f, fecha) { f.querySelector("button").onclick = fecha; }); return; }
  var pf = D.pf, rascunho = { foto: pf.foto || "", celo: Object.assign({}, pf.celo && pf.celo.cor ? pf.celo : celoPadrao(calc)) };
  var cores = CORES_CELO.map(function (c) {
    var ok = liberadoCelo(c, calc);
    return '<button type="button" data-cor="' + c.id + '" style="background:' + c.c + '" aria-pressed="' + (rascunho.celo.cor === c.id) + '"' + (ok ? "" : " disabled") +
      ' title="' + esc(c.n + (ok ? "" : ": libera no nível " + RANKS[c.r].n)) + '" aria-label="' + esc(c.n) + '">' + (ok ? "" : "🔒") + "</button>"; }).join("");
  var acs = ACESS.map(function (a) {
    var ok = liberadoCelo(a, calc), req = a.ato ? "vença os desafios de " + codE(a.ato[0]) + (a.ato[1] > a.ato[0] ? " a " + codE(a.ato[1]) : "") : a.e ? (a.et ? "conclua a Pista Ninja do " : "vença o desafio do ") + codE(a.e) : a.r ? "nível " + RANKS[a.r].n : "";
    return '<button type="button" data-ac="' + a.id + '" aria-pressed="' + (rascunho.celo.acess === a.id) + '"' + (ok ? "" : " disabled") + ' title="' + esc(ok ? a.n : "Para liberar: " + req) + '">' + (ok ? "" : "🔒 ") + esc(a.n) + "</button>"; }).join("");
  var campo = function (id, rot, val, max, area) {
    return '<label for="' + id + '">' + rot + '<span class="conta" id="' + id + 'N"></span></label>' + (area ? '<textarea id="' + id + '" maxlength="' + max + '">' + esc(val) + "</textarea>"
      : '<input id="' + id + '" maxlength="' + max + '" value="' + esc(val) + '">');
  };
  folha('<div class="cmr-form"><h3 class="disp" style="font:800 20px \'Bricolage Grotesque\',\'Segoe UI\';color:#FFF8E8;margin:0 0 6px">Editar perfil</h3>' +
    '<label style="margin-top:6px">Foto</label><div class="cmr-fotoed"><div id="edFoto">' + fotoDiv({ foto: rascunho.foto, nome: pf.nome }, calc) + "</div>" +
    '<button type="button" class="sec" id="edEsc">Escolher foto</button><button type="button" class="sec" id="edTira"' + (rascunho.foto ? "" : " hidden") + '>Remover</button>' +
    '<input type="file" id="edArq" accept="image/*" hidden></div>' +
    '<label class="cmr-check"><input type="checkbox" id="edCons"' + (pf.foto ? " checked" : "") + '><span>Autorizo guardar minha foto na planilha do curso. Ela aparece só para mim e para o professor, a menos que eu ligue a página pública.</span></label>' +
    campo("edNome", "Nome que aparece no perfil", pf.nome || "", 40) +
    campo("edTrab", "Onde trabalha ou estuda", pf.trabalho || "", 60) +
    campo("edDesc", "Sobre você", pf.descricao || "", 160, true) +
    campo("edObj", "Seu objetivo no curso", pf.objetivo || "", 160, true) +
    '<label>Celo</label><div class="cmr-prev" id="edCelo">' + celoImg(rascunho.celo, 130) + "</div>" +
    '<label>Cor</label><div class="cmr-amostras">' + cores + '</div><label>Acessório</label><div class="cmr-chips">' + acs + "</div>" +
    '<label class="cmr-check" style="margin-top:18px"><input type="checkbox" id="edPub"' + (pf.publico ? " checked" : "") + '><span>Ligar minha página pública de conquistas. Quem tiver o link vê meu nome, foto, descrição e insígnias. Se você tem menos de 18 anos, combine com seu responsável antes.</span></label>' +
    '<div class="msg" id="edMsg" style="display:none"></div><div class="acoes"><button id="edSalva">Salvar perfil</button><button class="sec" id="edCancela">Cancelar</button></div></div>',
    function (f, fecha) {
      var $ = function (id) { return f.querySelector("#" + id); };
      ["edNome", "edTrab", "edDesc", "edObj"].forEach(function (id) {
        var e = $(id), n = $(id + "N"), at = function () { n.textContent = e.value.length + "/" + e.maxLength; }; e.oninput = at; at(); });
      var pintaFoto = function () { $("edFoto").innerHTML = fotoDiv({ foto: rascunho.foto, nome: $("edNome").value }, calc); $("edTira").hidden = !rascunho.foto; };
      $("edEsc").onclick = function () { $("edArq").click(); };
      $("edTira").onclick = function () { rascunho.foto = ""; pintaFoto(); };
      $("edArq").onchange = async function () {
        var a = this.files && this.files[0]; if (!a) return;
        try { rascunho.foto = await reduzFoto(a); $("edCons").checked = true; pintaFoto(); }
        catch (e) { aviso("Não consegui ler essa imagem. Tente um arquivo JPG ou PNG.", "erro"); }
      };
      var celo = function () { $("edCelo").innerHTML = celoImg(rascunho.celo, 130, "festa"); };
      f.querySelectorAll("[data-cor]").forEach(function (b) { b.onclick = function () { rascunho.celo.cor = b.dataset.cor; f.querySelectorAll("[data-cor]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); celo(); }; });
      f.querySelectorAll("[data-ac]").forEach(function (b) { b.onclick = function () { rascunho.celo.acess = b.dataset.ac; f.querySelectorAll("[data-ac]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); celo(); }; });
      var aviso = function (t, c) { var m = $("edMsg"); m.style.display = ""; m.className = "msg " + (c || ""); m.textContent = t; };
      $("edCancela").onclick = fecha;
      $("edSalva").onclick = async function () {
        if (rascunho.foto && !$("edCons").checked) { aviso("Marque a autorização da foto ou remova a foto para salvar.", "erro"); return; }
        var novo = { nome: $("edNome").value.trim(), trabalho: $("edTrab").value.trim(), descricao: $("edDesc").value.trim(), objetivo: $("edObj").value.trim(),
          foto: rascunho.foto, celo: rascunho.celo, publico: $("edPub").checked };
        this.disabled = true; aviso("Salvando...");
        try {
          var j = await P.api("perfil_salvar", { perfil: novo });
          if (!j.ok) { aviso(j.erro || "Não deu para salvar.", "erro"); this.disabled = false; return; }
          D.pf = j.perfil; P.guardaAvatar && P.guardaAvatar(D.pf); fecha(); desenha();
        } catch (e) { aviso("Sem conexão com o servidor. Tente de novo em instantes.", "erro"); this.disabled = false; }
      };
    });
}

// ------------------------------------------------------------------ PÁGINA PÚBLICA (conquistas.html)
async function vitrine(el, codigo) {
  css();
  el.innerHTML = '<div class="cmr"><p class="nota">Carregando conquistas...</p></div>';
  var j;
  try { j = await P.api("vitrine", { codigo: codigo }); } catch (e) { j = { ok: false, erro: "Sem conexão com o servidor do curso." }; }
  if (!j.ok) { el.innerHTML = '<div class="cmr"><section class="cmr-palco" style="padding-bottom:40px"><div class="cmr-quem"><h2 class="disp">Página não encontrada</h2><p>' + esc(j.erro || "") + "</p></div></section></div>"; return; }
  var pf = j.perfil, calc = calcula(j.progresso), cfg = pf.celo && pf.celo.cor ? pf.celo : celoPadrao(calc);
  S.usuario = pf.nome;
  document.title = pf.nome + " · Conquistas no PALCO EXCEL";
  var h = '<div class="cmr"><section class="cmr-palco"><div class="cmr-topo">' + fotoDiv(pf, calc) + '<div class="cmr-quem"><h2 class="disp">' + esc(pf.nome) + "</h2><p>" +
    [pf.trabalho, pf.descricao].filter(Boolean).map(esc).join("<br>") + '</p></div><div class="cmr-celo">' + celoImg(cfg, 120) + "</div></div>" +
    '<div class="cmr-rank" style="--rk:' + calc.rank.r.cor + '"><b>' + calc.rank.r.n + "</b><small>" + mil(calc.xp) + ' XP</small><div class="cmr-trilho"><i style="width:' + Math.round(calc.rank.pct * 100) + '%"></i></div></div></section>' +
    '<div class="cmr-nums"><div><b>' + mil(calc.xp) + "</b><span>XP</span></div><div><b>" + calc.pins.length + "</b><span>insígnias</span></div><div><b>" + calc.estrelas + "</b><span>estrelas</span></div></div>" +
    (pf.objetivo ? '<p class="nota" style="font-size:14px;color:#E6DCC4">Objetivo no curso: ' + esc(pf.objetivo) + "</p>" : "") +
    '<div id="vtIns"></div><div class="cmr-h disp">Imagem para compartilhar</div><div class="cmr-cartao"><select id="cmrSel">' +
    '<option value="">Resumo da jornada</option>' + calc.emblemas.map(function (e) { return '<option value="' + e.k + '">' + esc(nomeEmblema(e.n, e.desafio)) + "</option>"; }).join("") +
    '</select><canvas id="cmrCv"></canvas><div class="acoes"><button class="claro" id="cmrBx">Baixar imagem</button></div></div>' +
    '<p class="nota">Insígnias emitidas pela plataforma PALCO EXCEL do curso Excel Completo, SENAI Suzano (CFP 1.24), Prof. Gustavo Tatin Vlatkovic. Código de verificação: ' + esc(pf.codigo) + ".</p></div>";
  el.innerHTML = h;
  abaInsignias(document.getElementById("vtIns"), calc, {});
  document.querySelectorAll("#vtIns [data-k]").forEach(function (s) { s.onclick = null; s.removeAttribute("tabindex"); s.style.cursor = "default"; });
  var sel = document.getElementById("cmrSel"), cv = document.getElementById("cmrCv");
  var pinAt = function () { return calc.emblemas.filter(function (e) { return e.k === sel.value; })[0] || null; };
  var rd = function () { desenhaCartao(cv, pf, calc, pinAt()); }; sel.onchange = rd; rd();
  document.getElementById("cmrBx").onclick = function () { var a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = "palco-excel-conquista.png"; a.click(); };
}

P.camarim = { abrir: abrir, vitrine: vitrine, calcula: calcula, celoSVG: celoSVG, celoImg: celoImg, celoArq: celoArq, CELO_EXPR: CELO_EXPR, pinEmblema: pinEmblema, pinEtapa: pinEtapa, desenhaCartao: desenhaCartao, css: css };
