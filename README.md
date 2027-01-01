# Xadrez Fácil

Site em português que ensina xadrez a quem nunca jogou, das regras à primeira partida completa. Roda inteiro no navegador, sem cadastro e sem servidor.

## O que tem

Cada aba tem dois tipos de tela. A **lista** (`#pecas`, `#licoes`, `#exercicios`, `#jogar`) mostra o nome, a explicação e o estado de cada atividade. A **tarefa** (`#pecas/rei`, `#licoes/tabuleiro`, `#exercicios/<id>`, `#revisao`, `#jogar/partida`) abre em modo foco: sem menu, com uma barra de andamento em cima e o resultado ao lado do botão de seguir. O X e o voltar do navegador levam à lista. Trocar de tela não interrompe a partida.

- **Início**: na primeira visita pergunta se a pessoa já jogou e leva à primeira peça ou à partida. Abaixo fica o caminho inteiro, em seis etapas que abrem e fecham. Quem volta encontra o próximo passo em destaque, a partida parada, os cartões para revisar e os dias praticados na semana.
- **Peças**: 6 peças e 3 lances especiais (roque, promoção, en passant). A lista já mostra em um desenho aonde cada peça pode ir. Na tarefa, a pessoa move primeiro; o valor e os conselhos aparecem depois do acerto.
- **Lições**: 6 lições de 3 a 6 telas. Cada tela traz uma ideia e pede uma ação no tabuleiro. Quem sai no meio volta à mesma tela.
- **Exercícios**: 35 posições em 8 temas, em três grupos: para começar (capturas, abertura), xeque-mate (em 1 e em 2) e golpes (ataque duplo, ataque triplo, cravada e espeto). Cada exercício tem dica progressiva. Uma revisão espaçada, com 24 cartões de 1 lance, sobe para o alto da lista quando há cartões para o dia. Um cartão só é cobrado a partir do dia seguinte ao que a pessoa aprendeu o assunto.
- **Jogar**: seis adversários em fila, do mais fraco ao mais forte: Peãozinho e Potrinho (iniciante), Bispo Tomé e Dona Torre (intermediário), Dama Aurora e Rei Otto (avançado). Nenhum fica trancado. A vitória vale 3 coroas sem ajuda, 2 com até três dicas ou lances desfeitos e 1 com mais, e leva direto ao próximo. Contra os iniciantes, o professor avisa da peça em perigo e para o jogo quando um lance perde uma peça ou permite xeque-mate: mostra quem captura, explica e pergunta se a pessoa quer tentar de novo ou manter o lance. A partida tem dica explicada, desfazer, virar tabuleiro, capturas, barra de vantagem e lista de lances em português. Tocar em um lance da lista mostra aquela posição, sem mexer na partida. No fim, "Rever meus erros" mostra até três lances que custaram caro, o que era melhor e por quê, e deixa jogar de novo a partir dali. A partida em andamento volta depois de recarregar.
- **Dicas**: 6 ideias curtas, uma por vez, com exemplo no tabuleiro e um botão para treinar aquela ideia.
- **Seu passeio do cavalo**, no início: o progresso desenhado como um cavalo que visita as 64 casas.

O caminho sugerido é: seis peças, seis lições, a primeira partida, os três lances especiais, os exercícios e, por fim, vencer os seis adversários. A ordem fica em `CAMINHO`, em `src/estado/progresso.ts`. Nada é bloqueado: qualquer aba pode ser aberta a qualquer hora.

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

O site fica guardado no aparelho (`construcao/sw.js`). Com internet, abrir ou recarregar a página busca a versão nova; se a rede falhar ou demorar mais de 2,5 segundos, abre a guardada. O progresso fica no `localStorage` e não muda com a atualização.

## Segurança e privacidade

- A página pronta só executa o script e o estilo gerados no build, conferidos por hash (`Content-Security-Policy`). Qualquer outro script é bloqueado, e a página não consegue mandar dados para a internet.
- Não há cookies, contas nem rastreadores. Progresso, partida e preferência de som ficam no `localStorage`.
- O que está salvo é conferido antes de usar: ids desconhecidos são descartados e a partida só volta se puder ser refeita lance a lance.
- `public/_headers` e `vercel.json` impedem que o site seja aberto dentro de outra página e desligam câmera, microfone e localização.

## Testar

```bash
npm test                          # regras, motor, revisão, dados salvos e todas as posições
npm run build && npm run build:arquivo && npm run test:e2e # usa o site no navegador, do primeiro clique ao xeque-mate
```

O segundo também confere acessibilidade (axe-core, WCAG AA), bloqueio de scripts estranhos, uso sem internet, troca de versão e telas de 320 a 1440 px. Os dois rodam sozinhos em cada pull request. Precisa do Playwright: `npm i -D playwright && npx playwright install chromium`.

## Onde fica cada coisa

| Pasta | O que guarda |
| --- | --- |
| `src/dados` | Textos, posições, soluções e a força de cada adversário (`niveis.ts`). Para mudar ou criar lições e exercícios, mexa só aqui. |
| `src/xadrez` | `regras.ts` (ponte com o chess.js), `busca.ts` (tabuleiro rápido que calcula os lances à frente), `motor.ts` (escolhe o lance, dá dica e acha erros), `explicar.ts` (por que um lance é bom ou ruim), `pensador.ts` (faz a conta fora da tela, para nada travar) |
| `src/componentes` | `Tabuleiro.tsx`, usado no site inteiro, e as telas de tarefa montadas sobre ele |
| `src/secoes` | Uma tela por arquivo. Nomes e ícones do menu ficam em `abas.tsx` |
| `src/estado` | Aba aberta, progresso, partida em andamento e som |
| `construcao` | O que o build faz além de juntar o código: primeira tela pronta, política de segurança e uso sem internet |
| `public` | Ícones, manifesto de instalação e cabeçalhos para quem hospeda |
| `arte` | O pôster "Salto contínuo" e a ideia visual por trás dele |
| `scripts` | Geram a fonte das peças, as fontes de texto reduzidas, os ícones, a prévia do link e o pôster |

### Criar um exercício

Acrescente um item em um dos temas de `src/dados/exercicios.ts` com a posição (FEN), a solução, as dicas e as explicações dos erros previsíveis. A solução alterna o lance do aluno e a resposta do adversário: `['d1d8']` ou `['d5c7', 'e8d7', 'c7a8']`. Um tema novo pede também um ícone em `src/secoes/temas.tsx`.

`npm test` confere se os lances são permitidos e se a ideia do tema acontece mesmo no tabuleiro: mate forçado contra qualquer defesa, dois ou três alvos atacados, peça cravada sem saída, pontos ganhos no fim.

## Créditos

A organização das telas segue a dos grandes sites de xadrez. Nome, marca, personagens (`src/componentes/Retrato.tsx`) e desenho das peças são deste projeto.

Regras: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2). Letras: Montserrat e Inter (OFL). Ícones: [Lucide](https://lucide.dev) (ISC). Peças: DejaVu Sans (licença livre Bitstream Vera). Os textos das licenças estão em `src/fontes/LICENCAS.txt`.
