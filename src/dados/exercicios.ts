import type { Desafio } from './tipos'

export type Exercicio = Desafio & { titulo: string }

const MATE = 'É a sua vez, com as brancas. Dê [[xeque-mate]] em 1 lance.'

export const EXERCICIOS: Exercicio[] = [
  {
    id: 'peao-captura',
    titulo: 'Peça solta',
    fen: '4k3/ppp2ppp/8/3n4/4P3/8/PPP2PPP/4K3 w - - 0 1',
    instrucao: 'É a sua vez, com as brancas. O cavalo preto está sem proteção. Capture-o com um peão.',
    objetivo: 'lance',
    solucao: ['e4d5'],
    acerto: 'Isso! O peão capturou o cavalo na diagonal. Você ganhou 3 pontos sem perder nada.',
    dicaPeca: 'Olhe para o peão branco em e4. Lembre: ele captura na diagonal.',
    dicaCasa: 'O cavalo está em d5, uma casa na diagonal do peão. Capture ali.',
    erros: {
      e4e5: 'O peão anda para a frente, mas captura só na diagonal. Avançando, você deixou o cavalo escapar.',
    },
    erroGeral: 'Esse lance não captura o cavalo, e ele vai fugir no próximo lance.',
  },
  {
    id: 'captura-certa',
    titulo: 'A captura certa',
    fen: '6k1/5ppp/3p4/4b3/n3R3/8/5PPP/6K1 w - - 0 1',
    instrucao: 'Sua torre pode capturar o bispo ou o cavalo. Só uma das capturas é segura. Qual?',
    objetivo: 'lance',
    solucao: ['e4a4'],
    acerto: 'Muito bem! Ninguém protegia o cavalo. Você ganhou 3 pontos e a torre continua segura.',
    dicaPeca: 'A torre em e4 vai capturar. Antes, veja qual peça preta tem alguém protegendo.',
    dicaCasa: 'O bispo é protegido pelo peão de d6. O cavalo em a4 está sozinho: capture ali.',
    erros: {
      e4e5: 'O bispo estava protegido: o peão de d6 captura sua torre. Você ganharia 3 pontos e perderia 5.',
    },
    erroGeral: 'Esse lance não captura nada. Procure uma peça preta que ninguém protege.',
  },
  {
    id: 'mate-escada',
    titulo: 'Mate da escada',
    fen: '4k3/R7/8/8/8/8/1R6/6K1 w - - 0 1',
    instrucao: MATE + ' Uma torre já fecha a linha 7. Falta a outra.',
    objetivo: 'mate',
    solucao: ['b2b8'],
    acerto: 'Xeque-mate! Uma torre fecha a linha 7 e a outra ataca na linha 8. É o [[escada|mate da escada]].',
    dicaPeca: 'A torre de a7 já faz o trabalho dela: não deixa o rei descer. Use a torre de b2.',
    dicaCasa: 'Leve a torre de b2 até b8, a última linha.',
    erros: {
      a7a8: 'É xeque, mas a torre saiu da linha 7 e abriu a porta: o rei desce para d7, e7 ou f7.',
    },
  },
  {
    id: 'mate-ultima-linha',
    titulo: 'Dama na última linha',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1',
    instrucao: MATE + ' Repare: os peões pretos prendem o próprio rei.',
    objetivo: 'mate',
    solucao: ['d1d8'],
    acerto: 'Xeque-mate! A dama ataca a linha 8 inteira, e os peões pretos não deixam o rei subir.',
    dicaPeca: 'A dama em d1 tem a coluna toda livre à frente.',
    dicaCasa: 'Leve a dama de d1 até d8, a última linha.',
    erros: {
      d1d5: 'A dama ficou bem no centro, mas não ataca o rei: o peão de f7 está no caminho.',
    },
  },
  {
    id: 'mate-dama-bispo',
    titulo: 'Dama com proteção',
    fen: '5rk1/5ppp/8/7Q/8/3B4/5PPP/6K1 w - - 0 1',
    instrucao: MATE + ' O bispo e a dama miram a mesma casa.',
    objetivo: 'mate',
    solucao: ['h5h7'],
    acerto: 'Isso! A dama foi para h7. O rei não tem para onde fugir, e não pode capturá-la porque o bispo a protege.',
    dicaPeca: 'Use a dama de h5. O bispo de d3 vai protegê-la de longe.',
    dicaCasa: 'Capture o peão de h7 com a dama.',
    erros: {
      d3h7: 'O bispo dá xeque, mas o rei foge para h8. A dama precisa ir na frente, com o bispo protegendo.',
      h5f7: 'Aí a dama não tem proteção: a torre de f8 a captura.',
    },
  },
  {
    id: 'mate-promocao',
    titulo: 'O peão que decide',
    fen: '6k1/3P1ppp/8/8/8/8/5PPP/6K1 w - - 0 1',
    instrucao: MATE + ' Um peão que chega à última linha vira outra peça: é a [[promocao|promoção]].',
    objetivo: 'mate',
    solucao: ['d7d8q'],
    acerto: 'Xeque-mate! O peão chegou à última linha, virou uma peça forte e atacou o rei no mesmo lance.',
    dicaPeca: 'O peão de d7 está a uma casa do fim do tabuleiro.',
    dicaCasa: 'Avance o peão para d8 e escolha a dama.',
    erros: {
      d7d8b: 'O bispo não ataca o rei a partir de d8, porque só anda na diagonal. Escolha a dama.',
      d7d8n: 'O cavalo em d8 não ataca o rei. Escolha a dama.',
    },
  },
  {
    id: 'mate-cavalo',
    titulo: 'O cavalo que pula',
    fen: '6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1',
    instrucao: MATE + ' O rei está cercado pelas próprias peças, e só o cavalo pula por cima.',
    objetivo: 'mate',
    solucao: ['e5f7'],
    acerto: 'Xeque-mate! O rei ficou sem ar, preso pelas próprias peças. Esse é o famoso mate sufocado.',
    dicaPeca: 'O cavalo de e5 é a única peça que consegue pular a parede de peões.',
    dicaCasa: 'Leve o cavalo para f7: dali ele alcança h8, onde está o rei.',
    erros: {
      e5g6: 'É xeque, mas o peão de h7 captura o cavalo. Procure uma casa que os peões não alcancem.',
    },
  },
  {
    id: 'garfo-cavalo',
    titulo: 'Garfo de cavalo',
    fen: 'r3k3/pp3ppp/8/3N4/8/8/PPP2PPP/4K3 w - - 0 1',
    instrucao:
      'São 2 lances. Primeiro, ataque o rei e a torre ao mesmo tempo com o cavalo: isso se chama [[garfo]].',
    objetivo: 'lance',
    solucao: ['d5c7', 'e8d7', 'c7a8'],
    parcial: 'Garfo! O rei estava em xeque e precisou sair. Agora complete: capture a torre em a8.',
    acerto: 'Excelente! Um lance atacou duas peças, e o rei só conseguiu salvar a si mesmo. Você ganhou uma torre.',
    dicaPeca: 'Use o cavalo. De qual casa ele alcança, ao mesmo tempo, o rei e a torre de a8?',
    dicaCasa: 'O cavalo vai para c7. De lá ele ataca e8 e a8.',
    erros: {
      d5f6: 'É xeque, mas o peão de g7 captura seu cavalo. Procure uma casa que ataque duas peças em segurança.',
      d5e7: 'Perto do rei, mas ali o próprio rei captura seu cavalo.',
    },
    erroGeral: 'Esse lance não ataca o rei e a torre ao mesmo tempo. Lembre do L do cavalo.',
  },
]
