# Cavaleiro A1

Jogo automático de celular em que o Celo caminha e luta sozinho contra os erros do Excel. O jogador decide o golpe final respondendo a uma situação rápida de Excel. Abre em `index.html`, sem instalação, sem biblioteca e sem servidor próprio. O progresso fica só no aparelho.

| Arquivo | O que faz |
| --- | --- |
| `js/perguntas.js` | 44 modelos de pergunta, ligados aos encontros do curso |
| `js/logica.js` | regras, números, prêmios e progresso; roda também no node |
| `js/cena.js` | desenho e movimento no canvas |
| `js/som.js` | música e efeitos calculados na hora, sem arquivo de áudio |
| `js/ui.js` | painéis, folha da pergunta, ajustes e salvamento |
| `arte/` | atlas de imagens; `fonte/` tem os scripts que os geram |

## Trocar a arte por quadros de vídeo

`fonte/sequencia.py` recebe pastas de PNG com fundo transparente e um pedido com a altura do personagem, a linha do chão, o quadro em que a arma encosta e quanto a estrada anda em um passo. Ele gera `arte/sequencias.js`. Personagem que não estiver no pedido continua com a arte atual. O formato está explicado no começo do script.

## Conferir

```
node testes/conferir-perguntas.js 400
node testes/simular.js 6 1
```

O primeiro resolve cada fórmula com um avaliador independente e confere que só uma carta está certa. O segundo joga sozinho, com acertos de 35% a 95%, e mostra tempo, quedas e perguntas por fase.
