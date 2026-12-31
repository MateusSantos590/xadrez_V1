# Xadrez Fácil

Site em português que ensina xadrez a quem nunca jogou, do zero à primeira partida completa. Tudo roda no navegador, sem cadastro e sem servidor.

## O que tem

- **Jogar**: partida completa contra o computador (Fácil e Médio), com dica explicada, desfazer, virar tabuleiro, capturas e lista de lances em português.
- **Aprender as peças**: 6 peças e 3 lances especiais (roque, promoção, en passant), cada um com tabuleiro interativo.
- **Lições**: trilha de 6 lições, uma ideia por tela, sempre terminando em uma ação no tabuleiro.
- **Exercícios**: 8 posições com dica progressiva, mais uma revisão espaçada com 12 cartões de 1 lance.
- **Dicas**: 6 ideias curtas com exemplo no tabuleiro.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/index.html
```

O build sai em **um único arquivo**, `dist/index.html`, com fontes e código embutidos. Abre com dois cliques e pode ser publicado em qualquer hospedagem de arquivos.

## Testar

```bash
npm test                          # regras, motor e todas as posições das lições
npm run build && npm run test:e2e # usa o site no navegador, do primeiro clique ao xeque-mate
```

O segundo precisa do Playwright: `npm i -D playwright && npx playwright install chromium`.

## Onde fica cada coisa

| Pasta | O que guarda |
| --- | --- |
| `src/dados` | Textos, posições e soluções. **Para mudar ou criar lições e exercícios, mexa só aqui.** |
| `src/xadrez` | `regras.ts` (ponte com o chess.js), `motor.ts` (o computador), `explicar.ts` (por que um lance é bom ou ruim) |
| `src/componentes` | `Tabuleiro.tsx`, usado no site inteiro, e as telas de tarefa montadas sobre ele |
| `src/secoes` | Uma seção da página por arquivo |
| `src/estado` | Progresso salvo (localStorage) e partida em andamento |
| `scripts` | Gera a fonte de 18 desenhos com as peças Unicode |

### Criar um exercício

Acrescente um item em `src/dados/exercicios.ts` com a posição (FEN), a solução (`"d1d8"`), as dicas e as explicações dos erros previsíveis. `npm test` confere se a posição é válida, se a solução funciona e, nos exercícios de mate, se só existe uma resposta.

## Créditos

Regras: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2). Letras: Rubik (OFL). Peças: DejaVu Sans (licença livre Bitstream Vera).
