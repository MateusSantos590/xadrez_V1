/** Os finais que a pessoa joga contra o computador: o método em três passos e as posições de partida. */
import type { Texto } from './tipos'

export type Final = {
  /** O pedido, antes do primeiro lance. */
  pedido: Texto
  /** O método inteiro, em poucos passos. */
  passos: Texto[]
  /** O erro que custa a vitória. */
  cuidado: Texto
  /** 'promover' termina quando o peão vira dama; 'empatar' é com as pretas. */
  meta: 'mate' | 'promover' | 'empatar'
  posicoes: string[]
  acerto: Texto
}

/** Lances que a pessoa precisa aguentar quando o pedido é empatar. */
export const AGUENTAR = 10

export const METODOS: Record<string, Final> = {
  'final-torres': {
    meta: 'mate',
    pedido: 'Dê [[xeque-mate]] usando só as duas torres. Seu rei pode ficar parado.',
    passos: [
      'Uma torre fecha uma linha: o rei não atravessa.',
      'A outra dá xeque na linha seguinte, e ele recua.',
      'Troque de torre a cada passo. Se o rei chegar perto, leve a torre para o outro lado do tabuleiro.',
    ],
    cuidado: 'Antes de cada lance, veja se o rei alcança uma das torres.',
    posicoes: [
      '8/8/8/3k4/8/8/R7/1R2K3 w - - 0 1',
      '8/8/4k3/8/8/8/6K1/R6R w - - 0 1',
      '8/8/2k5/8/8/7R/8/K6R w - - 0 1',
      '8/8/8/4k3/8/R7/1R6/6K1 w - - 0 1',
      '8/8/3k4/8/8/8/R6R/4K3 w - - 0 1',
    ],
    acerto: 'Xeque-mate. Uma torre fechou uma linha, e a outra deu o xeque na seguinte. Esse é o [[escada|mate da escada]].',
  },
  'final-dama': {
    meta: 'mate',
    pedido: 'Dê [[xeque-mate]] com a dama e o rei.',
    passos: [
      'Ponha a dama a um pulo de cavalo do rei. Ele perde quase todas as casas.',
      'Ele anda, e a dama copia o movimento. Assim ele vai sozinho para a borda.',
      'Com ele na borda, pare a dama e traga o seu rei. O mate é com a dama protegida pelo rei.',
    ],
    cuidado:
      'Quando ele estiver no canto, confira se ainda tem uma casa livre. Sem xeque e sem casa é [[afogamento]], e a partida empata.',
    posicoes: [
      '8/8/4k3/8/8/8/8/3QK3 w - - 0 1',
      '8/8/8/4k3/8/8/8/2Q3K1 w - - 0 1',
      '8/8/8/6k1/8/8/1K6/4Q3 w - - 0 1',
      '8/8/3k4/8/8/4K3/8/Q7 w - - 0 1',
      '8/5k2/Q7/8/8/8/K7/8 w - - 0 1',
    ],
    acerto: 'Xeque-mate. A dama fechou a saída, e o seu rei não deixou o outro capturá-la.',
  },
  'final-torre': {
    meta: 'mate',
    pedido: 'Dê [[xeque-mate]] com uma torre e o rei. É o mais comprido: pode levar 16 lances.',
    passos: [
      'A torre fecha uma linha, e o rei fica preso de um lado dela.',
      'Traga o seu rei até ficar de frente para o dele, com uma casa no meio.',
      'Nessa hora, dê xeque de lado: ele é obrigado a recuar uma linha. Repita até a borda.',
    ],
    cuidado: 'Não dê xeque à toa. Xeque fora de hora deixa o rei voltar para o meio.',
    posicoes: [
      '3k4/8/8/8/1R6/8/8/3K4 w - - 0 1',
      '7R/3k4/8/8/8/8/5K2/8 w - - 0 1',
      '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
      '8/8/5k2/8/8/8/1R6/3K4 w - - 0 1',
      '8/8/4k3/8/8/7R/7K/8 w - - 0 1',
    ],
    acerto:
      'Xeque-mate. Seu rei fechou as casas da frente, e a torre atacou pela borda. Quem sabe este final não empata partida ganha.',
  },
  'final-peao': {
    meta: 'promover',
    pedido: 'Leve o peão até o fim. O computador vai tentar parar você.',
    passos: [
      'O rei vai na frente do peão, abrindo caminho.',
      'Procure ficar de frente para o outro rei, com uma casa no meio, na vez dele. Ele precisa sair.',
      'Quando ele for para um lado, avance com o rei pelo outro. O peão vem por último.',
    ],
    cuidado: 'Empurrar o peão cedo demais é o erro clássico. Sem o rei na frente, a partida empata.',
    posicoes: [
      '4k3/8/8/8/4K3/8/4P3/8 w - - 0 1',
      '8/8/8/4k3/8/3K4/4P3/8 w - - 0 1',
      '8/8/8/k7/2KP4/8/8/8 w - - 0 1',
      '8/4k3/8/8/4PK2/8/8/8 w - - 0 1',
      '8/2k5/8/8/3K4/6P1/8/8 w - - 0 1',
    ],
    acerto: 'O peão vai virar dama e ninguém consegue impedir. Dali em diante é o mate com a dama.',
  },
  'final-empate': {
    meta: 'empatar',
    pedido: 'Você tem só o rei, e as brancas têm um peão a mais. Não deixe o peão virar dama.',
    passos: [
      'Fique na frente do peão, na mesma coluna.',
      'Quando tiver de recuar, recue reto para trás, sem sair da coluna.',
      'Se o outro rei avançar, fique de frente para ele, com uma casa no meio.',
    ],
    cuidado: 'Recuar na diagonal é o que perde. O outro rei entra pelo lado que você deixou.',
    posicoes: [
      '8/8/4k3/8/4P3/4K3/8/8 b - - 0 1',
      '8/4k3/8/4P3/4K3/8/8/8 b - - 0 1',
      '8/3k4/8/3P4/3K4/8/8/8 b - - 0 1',
      '8/2k5/8/2P5/3K4/8/8/8 b - - 0 1',
      '8/5k2/8/5P2/4K3/8/8/8 b - - 0 1',
    ],
    acerto: 'Empate garantido. Com um peão a menos, meio ponto é uma vitória.',
  },
}
