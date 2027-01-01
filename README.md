# Xadrez Fácil

Site em português que ensina xadrez a quem nunca jogou, das regras à primeira partida completa. Roda inteiro no navegador, sem cadastro e sem servidor.

## O que tem

Cada aba tem dois tipos de tela. A **lista** (`#pecas`, `#licoes`, `#exercicios`, `#jogar`, e dentro dos exercícios `#exercicios/aberturas`, `#exercicios/finais` e a página de cada tema, como `#exercicios/duplo`) mostra o nome, a explicação e o estado de cada atividade. A **tarefa** (`#pecas/rei`, `#licoes/tabuleiro`, `#exercicios/<id>`, `#revisao`, `#jogar/partida`) abre em modo foco: sem menu, com uma barra de andamento em cima e o resultado ao lado do botão de seguir. O X e o voltar do navegador levam à lista. Trocar de tela não interrompe a partida.

- **Início**: na primeira visita pergunta se a pessoa já jogou e leva à primeira peça ou à partida. Abaixo fica o caminho inteiro, em doze etapas que abrem e fecham. Quem volta encontra o próximo passo em destaque, a partida parada, os cartões para revisar, o treino do dia e os dias praticados na semana.
- **Peças**: 6 peças e 3 lances especiais (roque, promoção, en passant). A lista já mostra em um desenho aonde cada peça pode ir. Na tarefa, a pessoa move primeiro; o valor e os conselhos aparecem depois do acerto.
- **Lições**: 6 lições de 3 a 6 telas. Cada tela traz uma ideia e pede uma ação no tabuleiro. Quem sai no meio volta à mesma tela.
- **Exercícios**, em três partes:
  - **Golpes e mates**: 360 posições em 20 temas, de capturas e escapar do xeque a mate em 3, ataque descoberto, desvio e sacrifício. Cada tema tem uma página com o golpe desenhado e três níveis de seis exercícios. Quase todas as posições saíram de partidas reais. Ao acertar, setas mostram o que o lance fez; no mate, aparecem as casas que o rei não tinha. Um lance que entrega peça mostra, em vermelho, quem captura.
  - **Aberturas**: 11 sequências (5 com as brancas, 6 com as pretas). A pessoa joga seguindo setas, com o motivo de cada lance, e depois repete de memória. No fim, recebe um plano e pode continuar a partida dali contra o computador. Em **Fora do roteiro**, o adversário troca um lance por outro que iniciantes jogam muito, e a pessoa acha a resposta: são 46 desvios, cada um com a frequência medida em partidas reais.
  - **Finais**: duas torres, dama, torre, rei e peão, e segurar o empate com o rei sozinho. O computador se defende o melhor possível. A cada lance a pessoa sabe se chegou mais perto, e o lance que joga a vitória fora pode ser desfeito.
- **Treino do dia**: cinco posições misturadas, de um banco de 240, sem dizer qual é o golpe. A dificuldade tem dez degraus e sobe ou desce conforme os acertos.
- **Revisão**: 24 cartões de 1 lance e todo exercício em que a pessoa errou ou pediu ajuda. Voltam em intervalos que crescem a cada acerto, sempre a partir do dia seguinte.
- **Jogar**: seis adversários em fila, do mais fraco ao mais forte: Peãozinho e Potrinho (iniciante), Bispo Tomé e Dona Torre (intermediário), Dama Aurora e Rei Otto (avançado). Eles jogam como pessoas da mesma força: abrem como elas, demoram um pouco para responder e erram no que elas costumam errar. Nenhum fica trancado. A vitória vale 3 coroas sem ajuda, 2 com até três dicas ou lances desfeitos e 1 com mais, e leva direto ao próximo. Contra os iniciantes, o professor avisa da peça em perigo e para o jogo quando um lance perde uma peça ou permite xeque-mate: mostra quem captura, explica e pergunta se a pessoa quer tentar de novo ou manter o lance. A partida tem dica explicada, desfazer, virar tabuleiro, capturas, barra de vantagem e lista de lances em português. Tocar em um lance da lista mostra aquela posição, sem mexer na partida. No fim, "Rever meus erros" mostra até três lances que custaram caro, o que era melhor e por quê, e deixa jogar de novo a partir dali. A partida em andamento volta depois de recarregar.
- **Dicas**: 6 ideias curtas, uma por vez, com exemplo no tabuleiro e um botão para treinar aquela ideia.
- **Seu passeio do cavalo**, no início: o progresso desenhado como um cavalo que visita as 64 casas.

O caminho sugerido começa pelas peças, pelas lições e pela primeira partida. Depois alterna treino e jogo: um bloco de golpes, dois adversários, as primeiras aberturas, mais golpes, os finais, dois adversários mais fortes, e assim até o Rei Otto. A ordem fica em `CAMINHO`, em `src/estado/progresso.ts`. Nada é bloqueado: qualquer aba pode ser aberta a qualquer hora.

## Como os adversários jogam

Um programa de xadrez enfraquecido costuma jogar bem e, de repente, entregar uma peça sem motivo. Ninguém joga assim, e treinar contra isso prepara mal. Aqui, o lance sai de três partes:

1. **Abertura.** Os primeiros lances são sorteados na frequência em que pessoas daquela força os jogam (`src/xadrez/livro.ts`).
2. **Conta.** O motor calcula quanto cada lance ganha ou perde, olhando de dois a cinco lances à frente, conforme o adversário.
3. **Hábito.** Cada lance soma ou perde pontos por 26 hábitos humanos, como recapturar, dar xeque, mexer de novo a mesma peça e não gostar de recuar (`src/xadrez/gente.ts`). O sorteio final favorece os lances com mais pontos.

O peso de cada conta e de cada hábito foi medido em partidas do Lichess de setembro de 2025, separadas por faixa de força, e está em `src/dados/gente.ts`. Para deixar um adversário mais forte ou mais fraco, mexa em `forca`, em `src/dados/niveis.ts`: `cuidado` diz quanto ele confia na conta, `apego` quanto segue o hábito e `olha` quantos lances enxerga.

## Movimento e celulares fracos

- As peças deslizam, a capturada voa até a bandeja de quem capturou, a peça largada no lugar errado volta, e o rei cai no mate. As animações só usam `transform` e `opacity`, e um teste de navegador confere isso.
- Com pouca memória (até 4 GB), até dois núcleos ou economia de dados ligada, ficam os movimentos do tabuleiro e saem os enfeites (`data-leve`, em `src/estado/movimento.ts`).
- O rodapé tem um botão que desliga as animações. Quem já pede menos movimento no aparelho não precisa dele.
- O código é React, mas o site publicado usa o Preact, que entende o mesmo código e é menor (`LEVE`, em `construcao/plugins.ts`). Em `npm run dev` vale o React; os testes de navegador rodam sobre a versão publicada.
- O que está fora da janela só é montado quando chega perto (`content-visibility`), e o motor fica em um arquivo à parte, fora da página.
- Enquanto a pessoa lê, as outras abas são montadas uma a uma e ficam escondidas (`src/estado/prontas.ts`). O toque só revela a tela. Elas são refeitas quando o progresso muda e somem durante uma tarefa. Nenhuma animação roda nelas, porque ali ela nunca terminaria e gastaria bateria; um teste confere.
- As figuras dos cartões são um desenho só (`src/componentes/Miniatura.tsx`), em vez de um elemento por casa.

Tempos em um celular fraco simulado no Chrome (processador seis vezes mais lento, medianas de 4 ou 5 rodadas):

| | Antes | Agora |
| --- | --- | --- |
| Primeira visita em rede 3G, até a tela inteira aparecer | 956 ms | 556 ms |
| Volta ao site, até a tela aparecer | 857 ms | 547 ms |
| Volta ao site com a rede demorando 0,4 s | 1246 ms | 461 ms |
| Troca de aba, do toque até a tela | 132 a 197 ms | 38 a 68 ms |

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
```

O mesmo código sai em três formas:

| Comando | Pasta | Para quê |
| --- | --- | --- |
| `npm run build` | `dist` | Hospedar. A primeira tela já vem desenhada no HTML, o site abre sem internet depois da primeira visita e pode ser instalado no celular. |
| `npm run build:arquivo` | `dist-arquivo` | Um único `index.html`, que abre com dois cliques e pode ir por e-mail ou pen drive. |
| `npm run build:embutido` | `dist-embutido` | O mesmo arquivo, sem a política de segurança dentro da página. Só para plataformas que já aplicam a própria política e colocam scripts delas no HTML. |

## Publicar

### GitHub Pages

Uma vez só: no GitHub, abra **Settings > Pages** e, em **Source**, escolha **GitHub Actions**.

Depois disso, cada mudança que chega à `main` é testada e vai para o ar sozinha, em `https://<usuário>.github.io/<repositório>/` (o fluxo está em `.github/workflows/site.yml`). Para publicar de novo sem mudar nada, use **Actions > Site > Run workflow**.

O GitHub Pages não aceita cabeçalhos próprios. Por isso, lá o site pode ser aberto dentro de outra página, o que `_headers` e `vercel.json` impedem nas outras hospedagens. Como não há conta nem dado enviado, o risco é pequeno.

### Outra hospedagem

Envie a pasta `dist`. Na Netlify e no Cloudflare Pages, os cabeçalhos de segurança vêm de `dist/_headers`. Na Vercel, vêm de `vercel.json`. Em outra hospedagem, copie os mesmos cabeçalhos para a configuração dela.

Com a variável `SITE_URL` (por exemplo, `https://exemplo.com/`), o build acrescenta o endereço e a imagem que aparecem quando alguém compartilha o link. No GitHub Pages isso é automático.

### Como uma versão nova chega a quem já usa

O site fica guardado no aparelho (`construcao/sw.js`). Abrir o site mostra na hora a versão guardada, e o navegador baixa a nova por trás: ela aparece na próxima vez que a pessoa abrir, depois de fechar as abas antigas. Recarregar a página mostra a nova imediatamente; se a rede falhar ou demorar mais de 2,5 segundos, fica a guardada. O progresso fica no `localStorage` e não muda com a atualização.

## Segurança e privacidade

- A página pronta só executa o script e o estilo gerados no build, conferidos por hash (`Content-Security-Policy`). Qualquer outro script é bloqueado, e a página não consegue mandar dados para a internet.
- Não há cookies, contas nem rastreadores. Progresso, partida e preferência de som ficam no `localStorage`.
- O que está salvo é conferido antes de usar: ids desconhecidos são descartados e a partida só volta se puder ser refeita lance a lance.
- `public/_headers` e `vercel.json` impedem que o site seja aberto dentro de outra página e desligam câmera, microfone e localização.

## Testar

```bash
npm test                          # regras, motor, revisão, dados salvos e todas as posições, aberturas e finais
npm run build && npm run build:arquivo && npm run test:e2e # usa o site no navegador, do primeiro clique ao xeque-mate
```

O segundo também confere acessibilidade (axe-core, WCAG AA), bloqueio de scripts estranhos, uso sem internet, troca de versão e telas de 320 a 1440 px. Os dois rodam sozinhos em cada pull request. Precisa do Playwright: `npm i -D playwright && npx playwright install chromium`.

## Onde fica cada coisa

| Pasta | O que guarda |
| --- | --- |
| `src/dados` | Textos, posições, soluções e a força de cada adversário (`niveis.ts`). Para mudar ou criar lições e exercícios, mexa só aqui. |
| `src/xadrez` | `regras.ts` (ponte com o chess.js), `busca.ts` (tabuleiro rápido que calcula os lances à frente), `motor.ts` (escolhe o lance, dá dica e acha erros), `gente.ts` e `livro.ts` (fazem o computador jogar como gente), `explicar.ts` (por que um lance é bom ou ruim), `golpes.ts` (reconhece o golpe no tabuleiro e escreve a explicação e as setas), `tabela.ts` (joga os finais sem errar), `pensador.ts` (faz a conta fora da tela, para nada travar) |
| `src/componentes` | `Tabuleiro.tsx`, usado no site inteiro, os movimentos das peças (`animar.ts`) e as telas de tarefa |
| `src/treinos` | As tarefas da aba Exercícios: exercício, treino do dia, revisão, abertura e final. Chegam ao navegador em um arquivo separado, com o banco de posições |
| `src/secoes` | Uma tela por arquivo. Nomes e ícones do menu ficam em `abas.tsx` |
| `src/estado` | Aba aberta, progresso, partida em andamento, som e movimento |
| `construcao` | O que o build faz além de juntar o código: primeira tela pronta, política de segurança e uso sem internet |
| `public` | Ícones, manifesto de instalação e cabeçalhos para quem hospeda |
| `arte` | O pôster "Salto contínuo" e a ideia visual por trás dele |
| `scripts` | Geram a fonte das peças, as fontes de texto reduzidas, os ícones, a prévia do link e o pôster |

### Criar um exercício

Há dois jeitos:

- **Escrito à mão**, em `ESCRITOS` (`src/dados/exercicios.ts`): a posição (FEN), a solução, as dicas e as explicações dos erros previsíveis. Ponha o id em `escritos` do tema, em `src/dados/temas.ts`; ele entra no começo do nível fácil, no lugar de um do banco. A solução alterna o lance do aluno e a resposta do adversário: `['d1d8']` ou `['d5c7', 'e8d7', 'c7a8']`.
- **Do banco**, em `src/dados/banco.ts`: uma linha com o golpe, a posição, o último lance do adversário e a solução. O pedido, as dicas, a explicação e as setas saem da própria posição.

Um tema novo pede também uma cena (15 casas com o golpe desenhado) em `temas.ts` e um ícone em `src/secoes/temas.tsx`.

`npm test` confere se os lances são permitidos e se a ideia do tema acontece mesmo no tabuleiro: mate forçado contra qualquer defesa, dois ou três alvos atacados, peça cravada sem saída, pontos ganhos no fim, nenhum mate em 1 deixado para trás.

## Créditos

A organização das telas segue a dos grandes sites de xadrez. Nome, marca, personagens (`src/componentes/Retrato.tsx`) e desenho das peças são deste projeto.

Posições dos exercícios: [banco aberto do Lichess](https://database.lichess.org/#puzzles) (CC0), escolhidas por tema e dificuldade e conferidas por um motor de xadrez. Jeito de jogar dos adversários e frequência dos desvios: [partidas abertas do Lichess](https://database.lichess.org/) (CC0). Regras: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2). Interface: [React](https://react.dev) e [Preact](https://preactjs.com) (MIT). Letras: Montserrat e Inter (OFL). Ícones: [Lucide](https://lucide.dev) (ISC). Peças: DejaVu Sans (licença livre Bitstream Vera). Os textos das licenças estão em `src/fontes/LICENCAS.txt`.
