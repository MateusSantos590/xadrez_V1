/**
 * Cartões de revisão: exercícios de 1 lance sobre peças, aberturas e golpes.
 * Quem acerta de primeira só revê o cartão dias depois; quem erra revê logo.
 */
import type { Desafio } from './tipos'

/**
 * O cartão só entra na revisão depois que a pessoa aprendeu o assunto: `tema` é o id do tema dos exercícios
 * em que o golpe foi praticado; `depoisDe`, o id da peça ou da lição.
 */
export type Cartao = Desafio & { tema?: string; depoisDe?: string }

const peca = (id: string, nome: string, fen: string, lance: string, acerto: string, erroGeral: string): Cartao => ({
  id: `rev-${id}`,
  depoisDe: id,
  fen,
  instrucao: `Capture a peça preta que ${nome} alcança.`,
  objetivo: 'lance',
  solucao: [lance],
  acerto,
  dicaPeca: `Toque na peça branca em ${lance.slice(0, 2)} e veja as casas acesas.`,
  dicaCasa: `A captura é em ${lance.slice(2, 4)}.`,
  erroGeral,
})

/** `fen` e `lance` saem das sequências da lição de aberturas; um teste confere se continuam iguais. */
const abertura = (id: string, nome: string, fen: string, lance: string, pista: string, acerto: string): Cartao => {
  const [de, para] = [lance.slice(0, 2), lance.slice(2)]
  return {
    id: `rev-${id}`,
    depoisDe: 'aberturas',
    fen,
    instrucao: `${nome}: qual é o próximo lance das ${fen.split(' ')[1] === 'w' ? 'brancas' : 'pretas'}? ${pista}`,
    objetivo: 'lance',
    solucao: [lance],
    acerto,
    dicaPeca: `É a peça que está em ${de}.`,
    dicaCasa: `De ${de} para ${para}.`,
    erroGeral: `É permitido, mas não é o lance dessa abertura. ${pista}`,
  }
}

/**
 * Golpes, com posições que não estão nos exercícios. Vêm misturados de propósito: três ataques
 * duplos seguidos entregariam a resposta antes de o aluno olhar o tabuleiro.
 */
const GOLPES: Cartao[] = [
  {
    id: 'rev-duplo-cavalo',
    tema: 'duplo',
    fen: '3q3k/pp4pp/8/4N3/8/8/PP3PPP/R5K1 w - - 0 1',
    instrucao: 'Um lance ataca duas peças pretas de uma vez, e uma delas é o rei. Qual?',
    objetivo: 'lance',
    solucao: ['e5f7'],
    acerto: 'Certo: xeque no rei e ataque à dama em d8. O rei sai do xeque e você captura a dama.',
    dicaPeca: 'É o cavalo de e5. Procure uma casa de onde ele dê xeque.',
    dicaCasa: 'De f7, o cavalo alcança h8 e d8.',
    erros: {
      e5g6: 'É xeque, mas o peão de h7 captura o cavalo.',
      e5c6: 'Ataca só a dama, e o peão de b7 captura o cavalo.',
    },
    erroGeral: 'Esse lance não ataca as duas peças. Pense no L do cavalo.',
  },
  {
    id: 'rev-triplo-cavalo',
    tema: 'triplo',
    fen: '2r3k1/1p3ppp/2q5/5N2/8/8/PP3PPP/4R1K1 w - - 0 1',
    instrucao: 'Ataque o rei, a dama e a torre com um lance só.',
    objetivo: 'lance',
    solucao: ['f5e7'],
    acerto: 'Certo: três alvos. O rei sai do xeque e você captura a dama, que vale mais.',
    dicaPeca: 'É o cavalo de f5. A torre de e1 protege a coluna e para ele.',
    dicaCasa: 'De e7, o cavalo alcança g8, c6 e c8.',
    erros: {
      f5h6: 'É xeque, mas o peão de g7 captura o cavalo.',
      e1e8: 'É xeque, mas as pretas capturam a torre em e8.',
    },
    erroGeral: 'Esse lance não ataca os três. Procure uma casa a um L de g8, c6 e c8.',
  },
  {
    id: 'rev-cravada-dama',
    tema: 'cravada',
    fen: '4k3/1pp2ppp/8/4q3/8/8/PPP2PPP/R4K2 w - - 0 1',
    instrucao: 'A dama preta está na frente do rei. Deixe a dama [[cravada]].',
    objetivo: 'lance',
    solucao: ['a1e1'],
    acerto: 'Certo: a dama não pode sair da coluna e. Se ela capturar a torre, seu rei captura de volta: 9 pontos por 5.',
    dicaPeca: 'É a torre de a1. A dama e o rei estão na coluna e.',
    dicaCasa: 'Em e1, a torre ataca pela coluna e, com o seu rei ao lado para protegê-la.',
    erros: {
      a1d1: 'A coluna d está aberta, mas o rei e a dama estão na coluna e. A dama continua livre.',
      f2f4: 'Ataca a dama, mas ela está livre e captura o peão.',
    },
    erroGeral: 'A dama continua livre para sair. O ataque precisa vir pela coluna em que o rei está.',
  },
  {
    id: 'rev-espeto-bispo',
    tema: 'espeto',
    fen: '7q/5p2/5k2/8/8/8/5PPP/2B3K1 w - - 0 1',
    instrucao: 'O rei e a dama pretos estão na mesma diagonal. Aproveite.',
    objetivo: 'lance',
    solucao: ['c1b2'],
    acerto: 'Certo: é um [[espeto]]. O rei sai da diagonal e você captura a dama que estava atrás.',
    dicaPeca: 'É o bispo de c1. Encontre a diagonal que passa por f6 e h8.',
    dicaCasa: 'Em b2, o bispo ataca f6. Atrás do rei está a dama, em h8.',
    erros: { c1g5: 'É xeque, mas o rei captura o bispo em g5.' },
    erroGeral: 'Esse lance não ataca pela diagonal em que estão o rei e a dama.',
  },
  {
    id: 'rev-duplo-peao',
    tema: 'duplo',
    fen: 'r5k1/pp3ppp/3b1n2/8/3PP3/4B3/PP3PPP/R5K1 w - - 0 1',
    instrucao: 'Um lance ataca o bispo e o cavalo ao mesmo tempo. Qual?',
    objetivo: 'lance',
    solucao: ['e4e5'],
    acerto: 'Certo: um peão de 1 ponto ataca duas peças de 3. Se o bispo capturar em e5, o peão de d4 captura de volta.',
    dicaPeca: 'É o peão de e4. O peão captura na diagonal.',
    dicaCasa: 'De e5, o peão mira d6 e f6.',
    erroGeral: 'Esse lance não ataca as duas peças. Qual casa fica na diagonal de d6 e de f6?',
  },
  {
    id: 'rev-triplo-dama',
    tema: 'triplo',
    fen: '8/r2b1pkp/6p1/8/7Q/8/5PPP/6K1 w - - 0 1',
    instrucao: 'Ataque o rei, a torre e o bispo com um lance só.',
    objetivo: 'lance',
    solucao: ['h4d4'],
    acerto: 'Certo: do centro, a dama alcança os três. O rei sai do xeque e a torre em a7 fica para você.',
    dicaPeca: 'É a dama. No centro do tabuleiro ela alcança mais longe.',
    dicaCasa: 'De d4, a dama mira g7, a7 e d7.',
    erros: {
      h4f6: 'É xeque, mas o rei captura a dama em f6.',
      h4h6: 'É xeque, mas o rei captura a dama em h6.',
    },
    erroGeral: 'Esse lance não ataca os três. Procure uma casa que mire g7, a7 e d7.',
  },
  {
    id: 'rev-cravada-cavalo',
    tema: 'cravada',
    fen: 'r1bqkbnr/ppp2ppp/2np4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4',
    instrucao: 'As pretas acabaram de avançar o peão para d6. Qual lance deixa o cavalo de c6 [[cravada|cravado]]?',
    objetivo: 'lance',
    solucao: ['f1b5'],
    acerto: 'Certo: se o cavalo sair de c6, o bispo ataca o rei. Por isso ele não pode se mexer.',
    dicaPeca: 'É o bispo de f1. Ele precisa chegar à diagonal que passa por c6 e e8.',
    dicaCasa: 'Em b5, o bispo mira c6, d7 e e8.',
    erros: {
      f1c4: 'É um bom lugar para o bispo, mas o cavalo de c6 continua livre.',
      d4d5: 'Ataca o cavalo, mas ele está livre e sai dali.',
    },
    erroGeral: 'É permitido, mas o cavalo de c6 continua livre. Qual diagonal passa por c6 e chega ao rei?',
  },
  {
    id: 'rev-espeto-torre',
    tema: 'espeto',
    fen: '8/2p2p2/2k4r/8/8/8/5PPP/R5K1 w - - 0 1',
    instrucao: 'Ataque o rei de um jeito que a torre preta, atrás dele, fique para você.',
    objetivo: 'lance',
    solucao: ['a1a6'],
    acerto: 'Certo: o rei precisa sair da linha 6, e a torre em h6 fica sem ninguém na frente.',
    dicaPeca: 'É a torre de a1. O rei e a torre preta estão na linha 6.',
    dicaCasa: 'De a6, a torre ataca a linha 6 inteira.',
    erros: { a1c1: 'É xeque, mas não há nada para capturar atrás do rei na coluna c.' },
    erroGeral: 'Esse lance não ataca pela linha 6. É nela que estão o rei e a torre.',
  },
  {
    id: 'rev-duplo-torre',
    tema: 'duplo',
    fen: '6k1/5ppp/8/b5n1/8/8/5PPP/3R2K1 w - - 0 1',
    instrucao: 'O bispo e o cavalo estão sem proteção. Ataque os dois com um lance.',
    objetivo: 'lance',
    solucao: ['d1d5'],
    acerto: 'Certo: a torre ataca para os dois lados da linha 5. O adversário só consegue salvar uma das peças.',
    dicaPeca: 'É a torre. O bispo e o cavalo estão na mesma linha.',
    dicaCasa: 'De d5, a torre mira a5 de um lado e g5 do outro.',
    erros: { d1d8: 'É xeque, mas o bispo de a5 captura a torre.' },
    erroGeral: 'Esse lance não ataca os dois. Em qual linha estão o bispo e o cavalo?',
  },
  {
    id: 'rev-triplo-pretas',
    tema: 'triplo',
    fen: '5rk1/ppp2ppp/8/4n3/8/6P1/PPPQ1P1P/4R1K1 b - - 0 1',
    instrucao: 'Agora você joga com as pretas. Ataque o rei, a dama e a torre com um lance só.',
    objetivo: 'lance',
    solucao: ['e5f3'],
    acerto: 'Certo: três alvos. O rei sai do xeque e você captura a dama.',
    dicaPeca: 'É o cavalo de e5. Com o peão em g3, a casa f3 ficou sem quem a proteja.',
    dicaCasa: 'De f3, o cavalo alcança g1, d2 e e1.',
    erros: { e5c4: 'Ataca a dama, mas não dá xeque: ela escapa no próximo lance.' },
    erroGeral: 'Esse lance não ataca os três. Procure uma casa a um L de g1, d2 e e1.',
  },
  {
    id: 'rev-cravada-peao',
    tema: 'cravada',
    fen: 'r5k1/pp3pp1/6np/8/8/1B1Q4/PP3PPP/6K1 w - - 0 1',
    instrucao: 'O cavalo de g6 parece protegido pelo peão de f7. Olhe seu bispo em b3 e decida: qual é o melhor lance?',
    objetivo: 'lance',
    solucao: ['d3g6'],
    acerto: 'Certo: o peão de f7 está cravado pelo bispo. Se ele capturasse a dama, o próprio rei ficaria em xeque.',
    dicaPeca: 'É a dama. O peão de f7 não pode sair da diagonal do bispo.',
    dicaCasa: 'A captura é em g6.',
    erros: { b3f7: 'É xeque, mas o rei captura o bispo: você entrega 3 pontos por 1.' },
    erroGeral: 'Dá para ganhar uma peça agora. Se o peão de f7 sair do lugar, quem fica em xeque?',
  },
  {
    id: 'rev-espeto-pretas',
    tema: 'espeto',
    fen: '2b3k1/5ppp/8/8/4K3/8/5P2/7Q b - - 0 1',
    instrucao: 'Agora você joga com as pretas. O rei e a dama brancos estão na mesma diagonal. Aproveite.',
    objetivo: 'lance',
    solucao: ['c8b7'],
    acerto: 'Certo: o rei sai do xeque e você captura a dama em h1.',
    dicaPeca: 'É o bispo de c8. Encontre a diagonal que passa por e4 e h1.',
    dicaCasa: 'De b7, o bispo mira e4. Atrás do rei está a dama, em h1.',
    erros: {
      c8f5: 'É xeque, mas o rei captura o bispo em f5.',
      f7f5: 'É xeque, mas o rei sai e a dama não estava na mira do peão.',
    },
    erroGeral: 'Esse lance não ataca pela diagonal em que estão o rei e a dama.',
  },
]

export const REVISAO: Cartao[] = [
  peca('torre', 'a torre', '8/1n6/8/8/1R6/8/3b4/8 w - - 0 1', 'b4b7', 'Certo: a torre anda em linha reta.', 'A torre anda como uma cruz. Olhe a coluna dela inteira.'),
  abertura('italiana-3', 'Italiana', 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', 'f1c4', 'O bispo mira f7.', 'Certo: bispo em c4, de olho em f7.'),
  peca('cavalo', 'o cavalo', '8/8/4pn2/8/3pNp2/8/8/8 w - - 0 1', 'e4f6', 'Certo: duas casas para cima e uma para o lado.', 'Pense no L: duas casas para um lado, uma para o outro.'),
  abertura('siciliana-1', 'Siciliana', 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', 'c7c5', 'Um peão da lateral ataca d4.', 'Certo: peão em c5, atacando o centro pela lateral.'),
  peca('bispo', 'o bispo', '8/8/1r6/7n/8/8/5B2/8 w - - 0 1', 'f2b6', 'Certo: a diagonal inteira estava livre.', 'O bispo anda na diagonal. Siga as casas da mesma cor.'),
  abertura('londres-2', 'Londres', 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2', 'c1f4', 'O bispo sai antes do peão.', 'Certo: bispo em f4 antes de fechar com o peão em e3.'),
  peca('dama', 'a dama', '8/8/8/1n5b/8/8/8/1Q6 w - - 0 1', 'b1b5', 'Certo: em linha reta, como a torre.', 'A dama anda reto ou na diagonal. Olhe a coluna dela.'),
  abertura('italiana-2', 'Italiana', 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'g1f3', 'Um cavalo sai e ameaça e5.', 'Certo: cavalo em f3, atacando o peão de e5.'),
  peca('peao', 'o peão', '8/8/8/2bn4/3P4/8/8/8 w - - 0 1', 'd4c5', 'Certo: o peão captura na diagonal, nunca em frente.', 'O peão captura só na diagonal à frente.'),
  abertura('siciliana-2', 'Siciliana', 'rnbqkbnr/pp2pppp/3p4/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq - 0 3', 'c5d4', 'O peão da lateral captura o do centro.', 'Certo: um peão da lateral trocado por um do centro.'),
  peca('rei', 'o rei', '8/8/6p1/8/2n5/3K4/8/8 w - - 0 1', 'd3c4', 'Certo: uma casa só, e o cavalo estava sem proteção.', 'O rei anda uma casa por vez. Quem está encostado nele?'),
  abertura('londres-3', 'Londres', 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3', 'e2e3', 'O bispo já saiu. Agora feche a porta.', 'Certo: o peão em e3 protege d4 com o bispo já do lado de fora.'),
  ...GOLPES,
]
