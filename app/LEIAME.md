# PALCO no celular

## Lições (app/index.html)
Abre na lista dos encontros. Cada encontro com roteiro tem um caminho de lições curtas: o Celo mostra o comando, o aluno faz junto e depois sozinho, e cada bloco fecha com uma situação. Só botões (um ou dois por tela), nada de digitar. O progresso fica no celular (localStorage `palco-licoes-eNN`).
- Roteiros: `licoes/roteiros/eNN.json` (formato palco-roteiro/1, cópia de metodo/roteiros). Lista dos encontros: `licoes/encontros.json`.
- Imagens do Celo: `../plataforma/celo/`.
- Sem internet: `sw.js` guarda as lições e a planilha livre depois da primeira visita.

## Planilha livre (app/planilha.html)
A versão anterior do app, com a planilha simulada e os 27 encontros do PALCO. Fica ligada no fim da lista de encontros.

# PALCO no celular

App web (PWA) para o aluno praticar o curso **Excel Completo** no Android, sem ter o Excel instalado.
Ele roda o **PALCO de verdade** (`plataforma/app.js`, `plataforma/modulos/*.js`, sem mudanças) dentro de uma planilha simulada.

Endereço, depois de publicado: `https://gustavotatin.github.io/palco-excel/app/`

## Como o aluno instala no Android
1. Abre o endereço no Chrome do celular.
2. Toca no menu ⋮ › **Adicionar à tela inicial** (ou **Instalar app**).
3. Abre pelo ícone do Celo. O que já foi aberto uma vez continua funcionando sem internet; os vídeos das cenas do mapa precisam de internet.

## O que tem
- **Planilha de toque**: fórmulas em português com `;` (como o Excel pt-BR), cerca de 220 funções, matrizes dinâmicas (`#`), LET/LAMBDA, PROCX, AGRUPARPOR, formatação condicional, validação, tabelas, nomes, gráficos, filtro, proteção, comentários e notas.
- **Fita** com as guias Página Inicial, Inserir, Fórmulas, Dados (inclui Atingir Meta, Tabela de Dados e Gerenciador de Cenários), Revisão, Exibir e Desenvolvedor (controles de formulário).
- **Faixa de teclas**: Ctrl, Shift, Alt, setas, Enter, Tab, Esc, F2, F4, F5, F9 e o painel de atalhos (aperte Ctrl e veja o que cada letra faz).
- **Painel do PALCO** que sobe e desce: mapa 3D, encontros, aquecimentos, mágicas, Pista Ninja e desafios, com a mesma conferência do suplemento.

## Modo treino
O progresso fica guardado **no próprio celular** (não vai para as notas da turma). As etapas abrem na mesma ordem do curso.

## O que só o Excel do computador faz
O app avisa dentro da etapa e o aluno acompanha a demonstração e toca em PULAR:
- Power Query (E21), tabela dinâmica e segmentação de dados (E14, E23), macros e VBA (E25),
  Scripts do Office e Analisar Dados (E26), vínculo com outro arquivo (E06).

## Arquivos
- `motor/` · fórmulas (`formula.js`), formatos de número (`formato.js`), funções (`calc.js`), planilha (`planilha.js`), o Excel simulado para o PALCO (`excel-shim.js`), dicas de função (`ajuda.js`).
- `tela/` · grade em canvas (`grade.js`), gráficos em SVG (`grafico.js`), Fita e comandos (`fita.js`), controles de formulário (`controles.js`).
- `palco-movel.js` · junta tudo: carrega o PALCO, troca a API de notas pelo modo treino, o painel, as teclas e as janelas.
- `vendor/three.module.min.js` · three.js r170 (licença MIT, em `vendor/three-LICENSE.txt`) para o mapa 3D funcionar sem a CDN.
