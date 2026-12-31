/**
 * Cartões de revisão: exercícios de 1 lance sobre peças e aberturas.
 * Quem acerta de primeira só revê o cartão dias depois; quem erra revê logo.
 */
import { criarJogo } from '../xadrez/regras'
import { ABERTURAS } from './licoes'
import type { Desafio } from './tipos'

const peca = (id: string, nome: string, fen: string, lance: string, acerto: string, erroGeral: string): Desafio => ({
  id: `rev-${id}`,
  fen,
  instrucao: `Capture a peça preta que ${nome} alcança.`,
  objetivo: 'lance',
  solucao: [lance],
  acerto,
  dicaPeca: `Toque na peça branca em ${lance.slice(0, 2)} e veja as casas acesas.`,
  dicaCasa: `A captura é em ${lance.slice(2, 4)}.`,
  erroGeral,
})

const abertura = (
  id: string,
  nome: string,
  lances: string[],
  ate: number,
  pista: string,
  acerto: string,
): Desafio => {
  const jogo = criarJogo()
  lances.slice(0, ate).forEach((l) => jogo.move(l))
  const fen = jogo.fen()
  const cor = jogo.turn() === 'w' ? 'brancas' : 'pretas'
  const { from, to } = jogo.move(lances[ate])
  return {
    id: `rev-${id}`,
    fen,
    instrucao: `${nome}: qual é o próximo lance das ${cor}? ${pista}`,
    objetivo: 'lance',
    solucao: [from + to],
    acerto,
    dicaPeca: `É a peça que está em ${from}.`,
    dicaCasa: `De ${from} para ${to}.`,
    erroGeral: `É permitido, mas não é o lance dessa abertura. ${pista}`,
  }
}

const { italiana, siciliana, londres } = ABERTURAS

export const REVISAO: Desafio[] = [
  peca('torre', 'a torre', '8/1n6/8/8/1R6/8/3b4/8 w - - 0 1', 'b4b7', 'Certo: a torre anda em linha reta.', 'A torre anda como uma cruz. Olhe a coluna dela inteira.'),
  abertura('italiana-3', 'Italiana', italiana, 4, 'O bispo mira f7.', 'Certo: bispo em c4, de olho em f7.'),
  peca('cavalo', 'o cavalo', '8/8/4pn2/8/3pNp2/8/8/8 w - - 0 1', 'e4f6', 'Certo: duas casas para cima e uma para o lado.', 'Pense no L: duas casas para um lado, uma para o outro.'),
  abertura('siciliana-1', 'Siciliana', siciliana, 1, 'Um peão da lateral ataca d4.', 'Certo: peão em c5, atacando o centro pela lateral.'),
  peca('bispo', 'o bispo', '8/8/1r6/7n/8/8/5B2/8 w - - 0 1', 'f2b6', 'Certo: a diagonal inteira estava livre.', 'O bispo anda na diagonal. Siga as casas da mesma cor.'),
  abertura('londres-2', 'Londres', londres, 2, 'O bispo sai antes do peão.', 'Certo: bispo em f4 antes de fechar com o peão em e3.'),
  peca('dama', 'a dama', '8/8/8/1n5b/8/8/8/1Q6 w - - 0 1', 'b1b5', 'Certo: em linha reta, como a torre.', 'A dama anda reto ou na diagonal. Olhe a coluna dela.'),
  abertura('italiana-2', 'Italiana', italiana, 2, 'Um cavalo sai e ameaça e5.', 'Certo: cavalo em f3, atacando o peão de e5.'),
  peca('peao', 'o peão', '8/8/8/2bn4/3P4/8/8/8 w - - 0 1', 'd4c5', 'Certo: o peão captura na diagonal, nunca em frente.', 'O peão captura só na diagonal à frente.'),
  abertura('siciliana-2', 'Siciliana', siciliana, 5, 'O peão da lateral captura o do centro.', 'Certo: um peão da lateral trocado por um do centro.'),
  peca('rei', 'o rei', '8/8/6p1/8/2n5/3K4/8/8 w - - 0 1', 'd3c4', 'Certo: uma casa só, e o cavalo estava sem proteção.', 'O rei anda uma casa por vez. Quem está encostado nele?'),
  abertura('londres-3', 'Londres', londres, 4, 'O bispo já saiu. Agora feche a porta.', 'Certo: o peão em e3 protege d4 com o bispo já do lado de fora.'),
]
