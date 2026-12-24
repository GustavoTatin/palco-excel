# Cavaleiro A1

Jogo de celular em que o Celo caminha sozinho e cada monstro tem um escudo: um problema numa mini planilha, que só cai com o comando certo. Abre em `index.html`, sem instalação, sem biblioteca e sem servidor próprio. O progresso fica só no aparelho.

| Arquivo | O que faz |
| --- | --- |
| `js/perguntas.js` | 44 modelos de pergunta, ligados aos encontros do curso |
| `js/logica.js` | regras, números, prêmios e progresso; roda também no node |
| `js/cena.js` | desenho e movimento no canvas |
| `js/som.js` | música e efeitos calculados na hora, sem arquivo de áudio |
| `js/ui.js` | painéis, folha da pergunta, ajustes e salvamento |
| `arte/` | atlas de imagens; `fonte/` tem os scripts que os geram |

## Blocos

Um bloco é conteúdo, não código. `js/blocos/e01.js` diz os comandos, as situações e as fases; `js/problemas.js` sorteia os dados de cada tipo de situação e o motor do PALCO (`motor/`, cópia de `app/motor`) confere a resposta. `roteiros/e01.js` é gerado do roteiro do método com `fonte/roteiro.sh` e alimenta o Campo de Treino.

Os blocos 2 a 9 (`js/blocos/e02.js` a `e07.js`) seguem a mesma receita, com os sorteios no próprio arquivo (as peças comuns estão em `CA1.KIT`). A resposta certa não é escrita à mão: o caminho ideal roda no motor e o resultado vira o pedido, então outro caminho que chegue lá também vale. Quando o sorteio já nasce resolvido, sorteia de novo. Do terceiro botão sem efeito em diante, o toque conta, para apertar tudo não virar caminho. Quem cai volta contra golpes mais leves até o fim da fase. Para um bloco novo: gerar o roteiro (`fonte/roteiro.sh`), escrever `js/blocos/eNN.js`, somar as duas linhas no `index.html` e, se houver comando novo de planilha, uma operação em `js/mesa-ops.js`.

Bloco 4 (aparência): a célula guarda `fmt` (negrito, fundo, borda, cor, alinhamento, quebra, giro) e `nf` (formato do número), que nunca mudam o valor. Passos novos em `js/mesa-ops.js`: `"Ctrl+N"`, `"Ctrl+Shift+$"`, `{ fmt: {...}, nome }`, `{ nf: "0000", nome }`, `{ pincel: "E2:F2" }`, `{ largura: ["C"] }`, `{ op: "maisCasas" }`, `{ op: "mescla" }` e `"F4"`. Coluna em `estreitas` mostra #####.

Cada bloco herda os comandos e as situações dos anteriores (é de onde sai a revisão). No save, fase, estrelas e vitórias são de cada bloco (`bloco` é o atual, `blocos` guarda os outros), e o que a pessoa sabe (`dom`, `lic`, `voltar`) é um só. Todos os blocos ficam abertos no Mapa, para acompanhar a aula.

| Arquivo | O que faz |
| --- | --- |
| `js/mesa-ops.js` | o que muda a planilha: inserir, excluir, ocultar, congelar, escrever, substituir, encaixar e abas |
| `js/mesa.js` | a mini planilha, sem tela: cursor, seleção, teclas e mouse |
| `js/problemas.js` | tipos de situação e botões de cada luta |
| `js/folhinha.js` | a mini planilha na tela e a luta |
| `js/licao.js` | Campo de Treino: ver, fazer junto, sozinho, guardar |
| `js/telas.js` | Equipamento, Visual, Progresso e Arena |
| `js/arena.js` | regras do duelo contra o Celo do computador, sem tela |

A jornada antiga, com as perguntas de `js/perguntas.js`, continua em Mapa, como revisão.

## Trocar a arte por quadros de vídeo

`fonte/sequencia.py` recebe pastas de PNG com fundo transparente e um pedido com a altura do personagem, a linha do chão, o quadro em que a arma encosta e quanto a estrada anda em um passo. Ele gera `arte/sequencias.js`. Personagem que não estiver no pedido continua com a arte atual. O formato está explicado no começo do script.

## Vilões articulados

`sh fonte/viloes.sh PASTA_DAS_PECAS` traz do projeto visual o `boneco.js`, o `rig.json` e as folhas de cada vilão (`arte/rig.js` e `arte/v_*.webp`). Personagem que não estiver lá usa as peças antigas.

## Duas respostas por vez
Toda luta mostra no máximo dois botões. `js/duas.js` escolhe, a cada toque, o botão certo e o errado mais parecido, e confere no motor que o errado não resolve. O botão errado age na planilha e vira golpe; em tarefas de três toques ou mais dá para voltar um toque, uma vez. Ao errar, `CA1.lado` (em `js/folhinha.js`) põe os dois botões lado a lado com a diferença marcada.

## Estrada e sequência
`OBST` em `js/logica.js` diz os obstáculos de cada cenário (pular, quebrar ou quicar); monstros esperam atrás deles. `sv.cont.seq` conta as certas seguidas sem ajuda: aumenta as moedas, acende a arma a partir de três e dá uma peça a cada cinco.

## Conferir

```
sh testes/variaveis.sh                 # sempre antes de atualizar a página: variável sem declarar trava a luta no celular
node testes/conferir-bloco.js 60
node testes/simular-bloco.js
node testes/simular-arena.js
node testes/conferir-perguntas.js 400
node testes/simular.js 6 1
```

O primeiro resolve cada fórmula com um avaliador independente e confere que só uma carta está certa. O segundo joga sozinho, com acertos de 35% a 95%, e mostra tempo, quedas e perguntas por fase.

## Cenários e telas
`arte/cenario.*`, `fundo_0..9`, `capim`, `lajotas` e `tela_*` vêm do projeto visual (`projeto/cenarios`). O jogo carrega o fundo da fase atual e a capa primeiro, e os outros enquanto a pessoa joga; sem um fundo, a cena antiga é desenhada no lugar.

Bloco 5 (fórmulas): `def.lerF: true` faz a conferência ler também o texto da fórmula, porque `=6*20` e `=C3*D3` dão o mesmo número e só uma serve. Passos novos: `{poe:"=C3*D3"}` escreve e dá Enter sem sair do lugar (`no` escolhe a célula, `todas` é Ctrl + Enter), `{refaz:["C4","C3"]}` troca um endereço com a fórmula aberta por `"F2"`, `"Alt+Igual"` soma e `"Ctrl+Aspa"` mostra as fórmulas. Com a fórmula aberta, a grade pinta cada endereço (`rf0` a `rf3`). `CA1.fm` escreve fórmula em botão e texto com o asterisco legível.

Blocos 6 e 7 (endereços e funções): quase tudo é "qual fórmula?" (`KIT.escreve`, com as erradas nascidas de erro de verdade) ou "quanto dá?" (`KIT.quanto`, que pergunta ao motor). Passos novos: `"F4"` com a fórmula aberta gira o cadeado, `{leva:"D3:F3"}` arrasta a alça, `{nomeia:"TAXA"}`, `{cola:"vinculo"}`, `"Ctrl+Colchete"` segue o fio; `def.nomes` já traz nomes prontos e uma aba chamada `[ARQUIVO.xlsx]Plan1` faz papel de outro arquivo. Recortar e colar usa o `move` do motor, que leva as fórmulas junto. Nome de comando e de tipo não pode se repetir entre blocos: o `conferir-bloco.js` acusa.

Blocos 8 e 9 (SE, critérios e cor por regra): em toda lista do bloco 8 há alguém exatamente no limite, porque é ali que o sinal errado aparece. Formatação condicional usa o motor: passo `{regra:{tipo,op,f1,fmt}}` na seleção, `{limpaRegras:true}`, e `abas[].cfs` traz regras já ligadas; na lição, `condicional` do roteiro vira a mesma regra. `"'170"` numa célula é número guardado como texto. O `motor/calc.js` daqui tem uma diferença do app: CONT.VALORES conta a célula com fórmula que mostra "", como no Excel.

Bloco 10 (datas e horas): `P.HOJE` fica parado em 22/12/2026 (`def.hoje` muda) para HOJE() dar sempre a mesma resposta; `{passaDia:1}` é "abrir amanhã" e `"Ctrl+;"` escreve a data parada. Com oito blocos ou mais, o seletor do Mapa e do Treino mostra cinco e duas setas (`janelaB`, em `js/ui.js`).

Bloco 11 (buscas e validação): `{valida:{tipo:"lista",fonte:"=E3:E5"}}` ou `{valida:{tipo:"decimal",op:"entre",f1:0,f2:10}}` na seleção, `{escolhe:"Forja"}` é Alt + ↓, e `abas[].valids` traz validação já ligada. Digitar valor inválido é recusado pelo motor. No conferidor, `recusa: passo` exige que o passo seja recusado.

Bloco 12 (gráficos): `js/grafico.js` guarda o gráfico como endereços (rótulos e séries) e lê os números na hora de desenhar, então mudar a célula muda o desenho. Passos: `"Alt+F1"`, `{inserir:"pizza"}`, `{tipoG}`, `{ajG:{minimo:0}}`, `{alternaG:1}`, `{fonteG:"A1:B4"}`, `{tiraG:"MIN"}`, `{miniG:{em,de,tipo}}` e `{juntas:["A1:A4","C1:C4"]}` (seleção com Ctrl). `abas[].graficos` traz gráficos prontos, `def.lugar` diz onde nasce o novo e `largas:{A:1.9}` alarga coluna. No conferidor, `veG`, `extremo`, `passa`, `corre`, `somaMax` e `fatia` provam que a resposta lida no gráfico está certa.

Bloco 13 (impressão): `js/papel.js` calcula as folhas igual ao método (papel de treino: 4 colunas por 8 linhas em pé, 6 por 5 deitado) e desenha cada uma. Passos: `"Ctrl+P"`, `{pag:{orientacao:"paisagem"}}` (margens, largura, altura, area, titulos, cabecalho, rodape, gradeImprime…), `{areaP:1}`, `{quebra:1}`, `{tiraQuebra:1}`, `{notaC}`, `{conversa}`, `{ligaA:"C8"}`, `{clica:"A2"}`, `{salvaC:"pdf"}`. `def.papel: 0` esconde a prévia (para perguntas de previsão) e `def.lugarP` diz onde ela fica; sem ele, vai numa faixa embaixo da planilha, como nas lições.

Bloco 14 (tabelas, nomes e proteção): `js/tabelas.js` liga a tabela do motor à mini planilha. Passos: `"Ctrl+Alt+T"` (cria a tabela; `"Ctrl+T"` continua só selecionando a região, como no Excel em português), `"Ctrl+Shift+T"`, `{nova:[...]}`, `{tabNova:[...]}`, `{calc:"=[@A]*[@B]"}`, `{totalC:["B","media"]}`, `{segm:"SITUAÇÃO"}`, `{botao:["Pago"]}`, `{limpaSeg:1}`, `{nomesDe:"esquerda"}`, `{refere:["TAXA","B3"]}`, `{nomeC:["DONOS","Time[NOME]"]}`, `{destranca:1}`, `{protege:1}`, `{protegePasta:1}`. Em `abas[]`: tabelas, segm, protegida, livres. No conferidor: `nBot`, `semOculta`, `nAbas`, `naLista` e `opLista`.

Bloco 15 (lógica e erros): só fórmulas, sem módulo novo. `{poe:"=SOMA(C3:C6)", circ:1}` deixa a referência circular entrar (o motor mostra 0 e a barra avisa); sem `circ` ela é recusada. O duplo clique na alça segue a região ao lado, mesmo com célula vazia no meio. No conferidor: `gira` (a célula virou circular), `primeira:[fórmula, trecho, trecho errado]` (ordem da conta) e `semF` (célula digitada).

Bloco 16 (análise de dados): `js/consultas.js` traz `{grade:{E2:"Mogi",F2:"ouro"}}` (escreve a pergunta na grade em um toque), `{avancado:{em,grade,para}}` (cópia parada, como no Excel) e `{subtot:{por:"A",soma:"C"}}`. Na grade, texto sem sinal quer dizer "começa com" (`P.criterioBD`, no motor).

Bloco 17 (prazos e calendários): só fórmulas. As datas usam o formato "ddd dd/mm", para o aluno conferir contando, e `acha()` refaz o sorteio até a conta errada dar outra data.

Bloco 18 (textos): `js/textos.js` faz o Ctrl + E: acha, entre regras prontas (pedaço por separador, trocar a ordem, iniciais, só dígitos, limpar, letras), a que explica todos os exemplos da coluna, e escreve o resto como texto parado.

Bloco 19 (buscas e endereços): sem motor novo. `lado()` em `js/blocos/e19.js` monta a tabela à esquerda e a pergunta à direita; `livre: 1` no sorteio dispensa a conferência de respostas diferentes na primeira linha, quando a diferença só aparece ao levar a fórmula para baixo.

Bloco 20 (fórmulas que derramam): passo `{defNome:["FAHR","LAMBDA(g;g*1,8+32)"]}` cria a função no Gerenciador de Nomes; `def.nomes` aceita LAMBDA escrita em português (`Me.refDe`). O sorteio compara a planilha inteira depois da fórmula (`tudo()` em `js/blocos/e20.js`), porque a diferença pode estar em uma célula derramada.

Bloco 21 (Power Query): `js/receita.js` é o editor de consultas. `def.rec = {nome, cols, linhas, tipos, marca, passos}` abre já no editor (`soEditor:1` esconde a origem), `def.apoio` são as outras consultas e `def.cons` são consultas já carregadas. Passos: `{marcaQ:["LOJA"]}`, `{rec:"outras"}` (usa o que está marcado) ou `{rec:{agrupa:{…}}}`; `"abre"`, `"carrega"`, `{carrega:"conexao"|{em}}` e `"Ctrl+Alt+F5"`. A receita é refeita de verdade a cada atualização. Os nomes e as contas dos passos seguem `metodo/ferramentas/consulta.js`.

Bloco 22 (o dinheiro no tempo): `js/hipoteses.js` faz o Teste de Hipóteses. Passos `{atinge:{em,valor,muda}}`, `{tabDados:{em,linha,coluna}}`, `{cenario:{nome,valores}}`, `{mostraCen}`, `{resumoCen:"E3"}`; `def.cens` são cenários já guardados. Em `js/blocos/e22.js`, `ficha()` monta rótulo e dado à esquerda e a resposta à direita.

Bloco 23 (tabelas dinâmicas): `js/dinamica.js` guarda uma cópia da lista e refaz as células. `abas[i].din = [{em:"F2", tabela|origem, linhas, colunas, valores, filtros, grupos, calculados}]`. Passos: `{din:"F2"}`, `{campo:["LOJA","linhas"]}` (com `sai:"ITEM"` troca de lugar), `{contaD}`, `{comoD}`, `{agrupaD}`, `{calcD:[nome,conta]}`, `{filtraD:[campo,[itens]]}`, `{segmD}`, `{botao}`, `{grafD}`, `"Alt+F5"` (dentro do resumo) e `"Ctrl+Alt+F5"`. INFODADOSTABELADINÂMICA lê o resumo de verdade.

Bloco 24 (painéis com botões): `js/painel.js` tem os controles (`abas[i].ctl`, passos `{ctl:{id,tipo,min,max,vinculo,entrada…}}` e `{usa:{id,valor}}`) e os gráficos combinado, cascata, funil, árvore, histograma, caixa e Pareto (`{inserir:"cascata"}`, `{ajG:{totais:["Fim"]}}`, `{ajG:{largura:10}}`, `{ajG:{tipo:"combinado",secundario:["MARGEM"]}}`).

Bloco 25 (macros): `js/macro.js` roda o VBA do E25 de verdade, com o interpretador do método. `def.macros = [{nome, atalho, codigo:[linhas], evento}]`, com `▢` no lugar da linha que falta. Passos: `{linha:"…"}`, `{mexe:["vbRed","vbGreen"]}`, `{roda:true}`, `{grava:{nome,atalho}}`, `{para:1}`, `{relativa:1}`, `{arq:"xlsm"}` e o próprio atalho. Em `js/blocos/e25.js`, `completa()` roda também as linhas erradas e recusa o sorteio em que uma delas daria o mesmo resultado.

Bloco 26 (a IA ajuda, você confere): `def.ia` ou uma célula "A IA disse: …" vira balão embaixo da planilha (em `js/macro.js`, junto do quadro do código). Passos novos: `{analisa:1}` e `{ideia:1}` (Analisar Dados), `{gravaS:"nome"}` e `{executa:"nome"}` (script do Office, escrito na língua dele e rodado pelo mesmo interpretador), `{caixinha:1}`, `"Space"` e `"Delete"` (caixa de seleção na célula, em `js/painel.js`). Fórmula com nome em inglês digitada pelo aluno dá #NOME?, como no Excel em português. Ctrl + D numa célula só traz a de cima.

Bloco 27 (a apuração final): fecha o curso. `boa()` em `js/blocos/e27.js` sorteia até a fórmula certa dar um resultado que nenhuma das erradas dá, olhando a planilha inteira. A última fase chama comandos dos blocos 1, 8, 19 e 23.
