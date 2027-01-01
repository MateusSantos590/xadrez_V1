import { explicarSolucao, pedir, procurar, type Golpe } from '../xadrez/golpes'
import { comArtigo, criarJogo, type Square } from '../xadrez/regras'
import { BANCO, MISTO } from './banco'
import { temaDe } from './temas'
import type { Desafio } from './tipos'

/** Os escritos à mão têm nome próprio; os do banco levam o nome do tema. */
export type Exercicio = Desafio & { titulo?: string }

const MATE = 'Dê [[xeque-mate]] em 1 lance.'
const MATE_2 = 'Dê [[xeque-mate]] em 2 lances.'

/** Escritos um a um, com explicação própria para cada erro previsível. São a série fácil de cada tema. */
const ESCRITOS: Exercicio[] = [
      {
        id: 'peao-captura',
        titulo: 'Peça solta',
        fen: '4k3/ppp2ppp/8/3n4/4P3/8/PPP2PPP/4K3 w - - 0 1',
        instrucao: 'O cavalo preto está sem proteção. Capture-o com um peão.',
        objetivo: 'lance',
        solucao: ['e4d5'],
        acerto: 'O peão capturou o cavalo na diagonal. Você ganhou 3 pontos sem perder nada.',
        dicaPeca: 'Olhe para o peão branco em e4. Ele captura na diagonal.',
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
        acerto: 'Ninguém protegia o cavalo. Você ganhou 3 pontos e a torre continua segura.',
        dicaPeca: 'A torre em e4 vai capturar. Antes, veja qual peça preta tem alguém protegendo.',
        dicaCasa: 'O bispo é protegido pelo peão de d6. O cavalo em a4 está sozinho: capture ali.',
        erros: {
          e4e5: 'O bispo estava protegido: o peão de d6 captura sua torre. Você ganharia 3 pontos e perderia 5.',
        },
        erroGeral: 'Esse lance não captura nada. Procure uma peça preta que ninguém protege.',
      },

      {
        id: 'captura-troca',
        titulo: 'Troca que vale a pena',
        fen: '6k1/2p2p1p/3r4/6p1/4N3/8/PPP2PPP/6K1 w - - 0 1',
        instrucao:
          'Seu cavalo pode capturar a torre ou um peão. A torre está protegida: quem a capturar será capturado de volta. O que rende mais?',
        objetivo: 'lance',
        solucao: ['e4d6'],
        acerto: 'Você ganhou a torre (5 pontos) e vai perder o cavalo (3). Sobram 2 pontos para você.',
        dicaPeca: 'O cavalo de e4 é quem captura. Some o que você ganha e tire o que você perde.',
        dicaCasa: 'Capture a torre em d6.',
        erros: {
          e4g5: 'O peão sai de graça, mas vale 1 ponto. A troca do cavalo pela torre rende 2: você ganha 5 e perde 3.',
        },
        erroGeral: 'Esse lance não captura nada. O cavalo alcança a torre em d6 e o peão em g5.',
      },
      {
        id: 'captura-dois-contra-um',
        titulo: 'Dois contra um',
        fen: 'r5k1/5ppp/4p3/3b4/8/P1N4P/1P3PP1/3R2K1 w - - 0 1',
        instrucao: 'Seu cavalo e sua torre atacam o bispo, e só um peão o protege. Com qual peça você começa?',
        objetivo: 'lance',
        solucao: ['c3d5', 'e6d5', 'd1d5'],
        parcial: 'Isso! O peão vai capturar seu cavalo. Depois, capture de volta com a torre.',
        acerto:
          'Você entregou um cavalo (3 pontos) e ganhou um bispo (3) e um peão (1). Comece sempre pela peça que vale menos.',
        dicaPeca: 'O cavalo vale 3 pontos e a torre vale 5. Comece pelo cavalo de c3.',
        dicaCasa: 'Capture o bispo em d5 com o cavalo.',
        erros: { d1d5: 'O peão captura sua torre, que vale 5 pontos, e o bispo vale só 3. Comece pelo cavalo.' },
        erroGeral: 'Esse lance não captura o bispo, e ele escapa no próximo lance.',
      },
      {
        id: 'abertura-centro',
        titulo: 'O primeiro lance',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        instrucao: 'A partida vai começar. Leve o peão da frente do rei, ou o da frente da dama, duas casas adiante.',
        objetivo: 'lance',
        solucao: ['e2e4'],
        tambem: ['d2d4'],
        acerto: 'Seu peão ocupa o centro e abre caminho para um bispo e para a dama.',
        dicaPeca: 'Use o peão de e2, na frente do rei. O de d2, na frente da dama, também serve.',
        dicaCasa: 'Leve o peão de e2 para e4.',
        erros: {
          e2e3: 'Uma casa só é permitido, mas ocupa menos espaço. No primeiro lance dele, o peão pode andar duas.',
          d2d3: 'Uma casa só é permitido, mas ocupa menos espaço. No primeiro lance dele, o peão pode andar duas.',
          g1f3: 'Também é um bom começo de partida. Aqui, treine o peão no centro.',
          c2c4: 'Também é um começo usado por bons jogadores. Aqui, treine um peão nas casas do meio: e4 ou d4.',
        },
        erroGeral: 'É permitido, mas não põe um peão no centro. O centro são as casas e4, d4, e5 e d5.',
      },
      {
        id: 'abertura-protege',
        titulo: 'Proteja o peão',
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
        instrucao: 'O cavalo branco ataca seu peão de e5. Proteja o peão tirando um cavalo da casa inicial.',
        objetivo: 'lance',
        solucao: ['b8c6'],
        acerto: 'Um lance, duas tarefas: o peão ficou protegido e o cavalo já entrou no jogo.',
        dicaPeca: 'O cavalo de b8 consegue proteger e5 em um lance.',
        dicaCasa: 'Leve o cavalo de b8 para c6.',
        erros: {
          g8f6: 'O cavalo ataca o peão de e4, e muita gente joga assim. Mas o seu peão de e5 continua sem proteção.',
          d7d6: 'O peão fica protegido, e o lance é bom. Aqui o pedido é proteger com um cavalo.',
          f7f6: 'Protege mal. O cavalo branco captura em e5 mesmo assim e, se você capturar de volta, a dama branca dá xeque em h5.',
          d8e7: 'Protege, mas a dama tranca o caminho do bispo de f8. O cavalo faz o trabalho sem atrapalhar ninguém.',
          d8f6: 'Protege, mas a dama ocupa a melhor casa do cavalo de g8. Deixe a dama para depois.',
          d8g5: 'A dama protege o peão, mas o cavalo branco captura a dama em g5.',
          f8d6: 'Protege, mas o bispo tranca o peão de d7, e o bispo de c8 fica preso atrás dele.',
        },
        erroGeral: 'O peão de e5 continua sem proteção, e o cavalo branco o captura.',
      },
      {
        id: 'abertura-pastor',
        titulo: 'Mate do pastor',
        fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
        instrucao: MATE + ' A dama e o bispo miram a mesma casa: f7.',
        objetivo: 'mate',
        solucao: ['h5f7'],
        acerto: 'Xeque-mate! O bispo protege a dama, então o rei não pode capturá-la. Esse é o mate do pastor.',
        dicaPeca: 'A dama de h5 faz a captura. O bispo de c4 a protege de longe.',
        dicaCasa: 'Capture o peão de f7 com a dama.',
        erros: {
          c4f7: 'O bispo dá xeque, mas o rei foge para e7. A dama precisa ir na frente, com o bispo protegendo.',
          h5e5: 'É xeque, mas o cavalo de c6 captura sua dama.',
        },
      },
      {
        id: 'abertura-defesa',
        titulo: 'Defenda-se do pastor',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
        instrucao: 'A dama e o bispo brancos ameaçam xeque-mate em f7. Impeça.',
        objetivo: 'lance',
        solucao: ['g7g6'],
        tambem: ['d8e7', 'd8f6', 'g8h6'],
        acerto: 'Mate evitado! A dama branca saiu cedo demais e agora vai ter de fugir das suas peças.',
        dicaPeca: 'Um peão pode ficar no caminho entre a dama e f7. Olhe para o de g7.',
        dicaCasa: 'Avance o peão de g7 para g6. Ele ainda ataca a dama.',
        erros: {
          g8f6: 'O cavalo ataca a dama, mas não protege f7. A dama captura ali e é xeque-mate.',
          d7d5: 'Fecha o caminho do bispo, mas ele captura esse peão e volta a mirar f7.',
          d8g5: 'A dama branca captura a sua, que está sem proteção em g5.',
          d8h4: 'A dama branca captura a sua, que está sem proteção em h4.',
          e8e7: 'A dama captura em f7 com xeque, e seu rei fica solto no meio do tabuleiro, sem poder fazer o roque.',
        },
        erroGeral: 'Assim a dama captura em f7 e é xeque-mate. Feche o caminho dela ou proteja f7 com mais uma peça.',
      },
      {
        id: 'abertura-roque',
        titulo: 'Rei em segurança',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
        instrucao: 'O cavalo e o bispo já saíram, e o caminho entre o rei e a torre está livre. Faça o [[roque]].',
        objetivo: 'lance',
        solucao: ['e1g1'],
        acerto:
          'O rei ficou atrás dos peões, e a torre saiu do canto. Em cinco lances você cuidou do centro, das peças e do rei.',
        dicaPeca: 'O roque começa pelo rei, que está em e1.',
        dicaCasa: 'Leve o rei de e1 para g1. A torre pula sozinha.',
        erros: {
          e1f1: 'O rei andou uma casa só e perdeu o direito ao roque. No roque ele anda duas de uma vez.',
          e1e2: 'O rei saiu para o meio do tabuleiro e perdeu o direito ao roque. Leve-o para o lado da torre.',
          e1d2: 'O rei saiu para o meio do tabuleiro e perdeu o direito ao roque. Leve-o para o lado da torre.',
          h1g1: 'Se a torre sai primeiro, o roque deste lado não vale mais. Comece pelo rei.',
          h1f1: 'Se a torre sai primeiro, o roque deste lado não vale mais. Comece pelo rei.',
        },
        erroGeral:
          'É um lance permitido, mas deixa o rei no meio. No roque, o rei anda duas casas para o lado da torre.',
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
        acerto:
          'Xeque-mate! O rei não tem para onde fugir e também não pode capturar a dama, porque o bispo a protege.',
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
        acerto: 'Xeque-mate! O rei ficou preso pelas próprias peças. Esse se chama mate sufocado.',
        dicaPeca: 'O cavalo de e5 é a única peça que consegue pular a parede de peões.',
        dicaCasa: 'Leve o cavalo para f7: dali ele alcança h8, onde está o rei.',
        erros: {
          e5g6: 'É xeque, mas o peão de h7 captura o cavalo. Procure uma casa que os peões não alcancem.',
        },
      },
      {
        id: 'mate2-escada',
        titulo: 'Escada de lado',
        fen: '8/8/6k1/8/8/8/2K2R2/R7 w - - 0 1',
        instrucao: MATE_2 + ' Uma torre já fecha a coluna f. Empurre o rei para a borda com a outra.',
        objetivo: 'mate',
        solucao: ['a1g1', 'g6h7', 'f2h2'],
        parcial: 'O rei só pode ir para a coluna h. Falta a outra torre.',
        acerto:
          'Xeque-mate! Uma torre fecha a coluna g e a outra ataca na coluna h. É o [[escada|mate da escada]], agora de lado.',
        dicaPeca: 'A torre de f2 já faz o trabalho dela. Use a de a1.',
        dicaCasa: 'Leve a torre de a1 para g1, com xeque.',
        erros: {
          f2g2: 'É xeque, mas essa torre abriu a coluna f, e o rei volta para o meio.',
          a1a6: 'É xeque, mas o rei ainda tem as colunas g e h para andar.',
          f2f6: 'O rei captura essa torre, porque ninguém a protege.',
        },
        erroGeral: 'Esse lance dá uma folga ao rei. Procure um xeque que o empurre para a borda.',
      },
      {
        id: 'mate2-ultima-linha',
        titulo: 'A dama se entrega',
        fen: 'r5k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1',
        instrucao: MATE_2 + ' Os peões pretos prendem o próprio rei, mas uma torre guarda a última linha.',
        objetivo: 'mate',
        solucao: ['d2d8', 'a8d8', 'd1d8'],
        parcial: 'A torre é obrigada a capturar sua dama. Depois disso, olhe a última linha de novo.',
        acerto:
          'Xeque-mate! Você entregou a dama de propósito, e isso acabou a partida. O nome é [[sacrificio|sacrifício]].',
        dicaPeca: 'A dama e a torre estão na mesma coluna. A dama vai na frente.',
        dicaCasa: 'Leve a dama de d2 até d8, mesmo que ela seja capturada.',
        erroGeral: 'Sem um xeque, as pretas têm tempo de abrir uma saída para o rei.',
      },
      {
        id: 'mate2-coluna-h',
        titulo: 'Abra a coluna',
        fen: '5r1k/4Nppp/8/8/3R4/3Q4/5PPP/6K1 w - - 0 1',
        instrucao: MATE_2 + ' O cavalo de e7 já tira duas casas do rei. Falta abrir a coluna h para a torre.',
        objetivo: 'mate',
        solucao: ['d3h7', 'h8h7', 'd4h4'],
        parcial: 'O rei só tem um lance: capturar a dama. Aí a coluna h fica aberta.',
        acerto: 'Xeque-mate! A torre ataca pela coluna h, o cavalo guarda g8 e g6, e o peão de g7 fecha o resto.',
        dicaPeca: 'A dama de d3 já mira o peão de h7.',
        dicaCasa: 'Capture o peão de h7 com a dama.',
        erros: {
          d4h4: 'A torre foi para a coluna certa, mas o peão de h7 está na frente do rei. Primeiro, tire o peão dali.',
          e7g6: 'É xeque, mas um dos peões captura o cavalo. Deixe-o em e7, onde ele prende o rei.',
        },
        erroGeral: 'Sem um xeque, as pretas têm tempo de se defender. Procure um lance que abra a coluna h.',
      },
      {
        id: 'mate2-sufocado',
        titulo: 'Preso pelas próprias peças',
        fen: '5r1k/6pp/7N/8/2Q5/8/5PPP/6K1 w - - 0 1',
        instrucao: MATE_2 + ' O rei só tem a casa g8 para sair. Faça a torre preta ocupar essa casa.',
        objetivo: 'mate',
        solucao: ['c4g8', 'f8g8', 'h6f7'],
        parcial: 'O cavalo protege a dama, então só a torre pode capturar. E ela vai tapar a saída do rei.',
        acerto: 'Xeque-mate! A dama se entregou para prender o rei, e o cavalo pulou por cima de todos.',
        dicaPeca: 'A dama de c4 alcança g8, e o cavalo de h6 a protege ali.',
        dicaCasa: 'Leve a dama de c4 para g8, com xeque.',
        erros: { h6f7: 'É xeque, mas a torre de f8 captura o cavalo. Primeiro, faça essa torre sair de f8.' },
        erroGeral: 'Esse lance dá tempo para as pretas. Procure o xeque que obriga a torre a ir para g8.',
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
        acerto: 'Um lance atacou duas peças e o rei só conseguiu salvar a si mesmo. Você ganhou uma torre.',
        dicaPeca: 'Use o cavalo. De qual casa ele alcança, ao mesmo tempo, o rei e a torre de a8?',
        dicaCasa: 'O cavalo vai para c7. De lá ele ataca e8 e a8.',
        erros: {
          d5f6: 'É xeque, mas o peão de g7 captura seu cavalo. Procure uma casa que ataque duas peças em segurança.',
          d5e7: 'Perto do rei, mas ali o próprio rei captura seu cavalo.',
        },
        erroGeral: 'Esse lance não ataca o rei e a torre ao mesmo tempo. Lembre do L do cavalo.',
      },

      {
        id: 'garfo-peao',
        titulo: 'Garfo de peão',
        fen: '6k1/5ppp/2r1n3/8/3P4/8/PP3PPP/R4K2 w - - 0 1',
        instrucao: 'Até o peão faz [[garfo]]. Com um lance, ataque a torre e o cavalo ao mesmo tempo.',
        objetivo: 'lance',
        solucao: ['d4d5', 'c6c2', 'd5e6'],
        parcial: 'Garfo! A torre vale mais, então é ela que vai fugir. Capture quem ficar.',
        acerto:
          'Um peão de 1 ponto ganhou um cavalo de 3. Ele captura nas duas diagonais, e por isso ataca dois alvos.',
        dicaPeca: 'Olhe para o peão de d4. O que ele ataca se andar uma casa?',
        dicaCasa: 'Avance o peão para d5. Dali ele ataca c6 e e6.',
        erroGeral: 'Esse lance não ataca as duas peças. Lembre: o peão captura na diagonal, para os dois lados.',
      },
      {
        id: 'garfo-dama',
        titulo: 'Garfo de dama',
        fen: '6k1/5pp1/7p/r7/8/8/5PPP/3Q2K1 w - - 0 1',
        instrucao: 'Use a dama para atacar o rei e a torre ao mesmo tempo.',
        objetivo: 'lance',
        solucao: ['d1d8', 'g8h7', 'd8a5'],
        parcial: 'Xeque! O rei sai, e a torre de a5 fica sem defesa.',
        acerto: 'A dama atacou o rei pela linha e a torre pela diagonal. Você ganhou 5 pontos.',
        dicaPeca: 'A dama de d1 tem a coluna d livre.',
        dicaCasa: 'Leve a dama para d8. Dali ela ataca g8 e a5.',
        erroGeral: 'Esse lance não ataca o rei e a torre juntos. Procure um xeque que também mire a5.',
      },
      {
        id: 'garfo-bispo',
        titulo: 'Garfo de bispo',
        fen: '6k1/6pp/8/8/8/8/r4PPP/5BK1 w - - 0 1',
        instrucao:
          'O rei e a torre pretos estão na mesma diagonal, com casas vazias no meio. Ponha seu bispo entre os dois.',
        objetivo: 'lance',
        solucao: ['f1c4', 'g8f8', 'c4a2'],
        parcial: 'Xeque! O rei precisa sair, e ninguém protege a torre.',
        acerto: 'O bispo atacou para os dois lados da diagonal, e você ganhou uma torre.',
        dicaPeca: 'O bispo de f1 chega a essa diagonal em um lance.',
        dicaCasa: 'Leve o bispo para c4. De um lado está g8, do outro está a2.',
        erroGeral: 'Esse lance não ataca os dois. A diagonal vai de a2, onde está a torre, até g8, onde está o rei.',
      },
      {
        id: 'duplo-descoberto',
        titulo: 'Ataque descoberto',
        fen: '3q2k1/5ppp/8/8/8/3B4/5PPP/3R2K1 w - - 0 1',
        instrucao:
          'Seu bispo está na frente da torre, que mira a dama preta. Tire o bispo dali dando xeque: é um [[descoberto|ataque descoberto]].',
        objetivo: 'lance',
        solucao: ['d3h7', 'g8h7', 'd1d8'],
        parcial: 'Xeque! O rei tem de resolver isso primeiro, e a dama ficou na mira da torre.',
        acerto: 'O bispo atacou o rei e abriu caminho para a torre. Você trocou 3 pontos por uma dama de 9 e um peão.',
        dicaPeca: 'O bispo de d3 está entre a torre e a dama. Qual captura dele dá xeque?',
        dicaCasa: 'Capture o peão de h7 com o bispo.',
        erroGeral: 'Sem xeque, a dama preta tem tempo de escapar ou de capturar sua torre.',
      },
      {
        id: 'triplo-cavalo',
        titulo: 'Rei, dama e torre',
        fen: 'r3k3/pp3ppp/4q3/1N6/8/8/PPP2PPP/R5K1 w - - 0 1',
        instrucao: 'Um lance do cavalo ataca o rei, a dama e a torre ao mesmo tempo. Qual?',
        objetivo: 'lance',
        solucao: ['b5c7', 'e8d7', 'c7e6'],
        parcial: 'Três alvos! O rei sai do xeque. Agora capture o que vale mais.',
        acerto: 'Você ganhou a dama: 9 pontos por um cavalo de 3.',
        dicaPeca: 'Use o cavalo de b5. De qual casa ele alcança e8, e6 e a8?',
        dicaCasa: 'Leve o cavalo para c7.',
        erros: {
          b5d6: 'É xeque, mas a dama de e6 captura o cavalo.',
          c7a8: 'A torre vale 5 pontos, e a dama vale 9. Capture a que vale mais.',
        },
        erroGeral: 'Esse lance não ataca os três. Lembre do L do cavalo e procure uma casa que alcance e8, e6 e a8.',
      },
      {
        id: 'triplo-dama',
        titulo: 'Rei, torre e cavalo',
        fen: 'r5k1/6pp/8/n7/8/8/5PPP/3Q2K1 w - - 0 1',
        instrucao: 'A dama anda em linha reta e na diagonal. Ache a casa em que ela ataca o rei, a torre e o cavalo.',
        objetivo: 'lance',
        solucao: ['d1d5', 'g8f8', 'd5a8'],
        parcial: 'Três alvos! O rei sai, e ninguém protege a torre de a8.',
        acerto: 'Você ganhou a torre dando xeque, e o cavalo de a5 continua na mira.',
        dicaPeca: 'A dama de d1 tem a coluna d toda livre.',
        dicaCasa: 'Leve a dama para d5. Uma diagonal chega a g8, a outra a a8, e a linha chega a a5.',
        erros: {
          d1d8: 'É xeque, mas a torre de a8 captura a dama.',
          d5a5: 'A torre de a8 protege o cavalo e captura sua dama. Pegue a torre primeiro.',
        },
        erroGeral: 'Esse lance não ataca os três. Procure uma casa no centro, onde a dama alcança mais longe.',
      },
      {
        id: 'triplo-centro',
        titulo: 'Dama no centro',
        fen: 'r7/5ppk/7p/8/1b6/8/4QPPP/6K1 w - - 0 1',
        instrucao: 'O rei, a torre e o bispo pretos estão longe um do outro. Ache a casa em que a dama ataca os três.',
        objetivo: 'lance',
        solucao: ['e2e4', 'g7g6', 'e4a8'],
        parcial: 'Três alvos! As pretas protegem o rei. Agora escolha o que vale mais.',
        acerto: 'A torre valia 5 pontos e estava sem proteção. No centro, a dama alcança mais casas do que na borda.',
        dicaPeca: 'A dama de e2 pode subir pela coluna e.',
        dicaCasa: 'Leve a dama para e4. Dali ela ataca h7, a8 e b4.',
        erros: {
          e2d3: 'É xeque, mas ataca só o rei. De outra casa, a dama ataca também a torre e o bispo.',
          e4b4: 'O bispo vale 3 pontos, e a torre vale 5. Comece pela torre.',
        },
        erroGeral: 'Esse lance não ataca os três. Siga as diagonais e a linha a partir de cada casa da coluna e.',
      },
      {
        id: 'triplo-pretas',
        titulo: 'O mesmo golpe, com as pretas',
        fen: '2r3k1/pp3ppp/8/3p4/1n6/4Q3/PP4PP/R3K3 b - - 0 1',
        instrucao: 'Com o cavalo preto, ataque o rei, a dama e a torre brancos de uma vez.',
        objetivo: 'lance',
        solucao: ['b4c2', 'e1e2', 'c2e3'],
        parcial: 'Três alvos! O rei sai do xeque. Agora capture o que vale mais.',
        acerto: 'É o desenho do primeiro exercício deste tema, visto do outro lado. Você ganhou a dama.',
        dicaPeca: 'Use o cavalo de b4. De qual casa ele alcança e1, e3 e a1?',
        dicaCasa: 'Leve o cavalo para c2.',
        erros: {
          b4d3: 'É xeque, mas a dama branca captura o cavalo.',
          c2a1: 'A torre vale 5 pontos, e a dama vale 9. Capture a que vale mais.',
        },
        erroGeral: 'Esse lance não ataca os três. Procure uma casa que alcance e1, e3 e a1 com o L do cavalo.',
      },
      {
        id: 'cravada-cavalo',
        titulo: 'Crave o cavalo',
        fen: 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4',
        instrucao:
          'Leve o bispo a uma casa em que o cavalo de f6 fique entre ele e a dama preta. O nome disso é [[cravada]].',
        objetivo: 'lance',
        solucao: ['c1g5'],
        acerto:
          'O cavalo de f6 está cravado: se ele sair, seu bispo captura a dama. Esse lance é comum em partidas de verdade.',
        dicaPeca: 'O bispo de c1 tem a diagonal livre até h6.',
        dicaCasa: 'Leve o bispo para g5. O cavalo está em f6 e a dama está logo atrás, em d8.',
        erros: { c1f4: 'Boa casa para o bispo, mas dali ele não mira o cavalo.' },
        erroGeral: 'O cavalo de f6 continua livre. Procure a diagonal que passa por f6 e chega à dama, em d8.',
      },
      {
        id: 'cravada-ataque',
        titulo: 'Ataque quem não pode fugir',
        fen: '4k3/ppp2ppp/2n5/1B6/3P4/8/PPP2PPP/4K3 w - - 0 1',
        instrucao: 'O cavalo de c6 está cravado: se ele sair, o rei fica em xeque. Ataque-o com um peão.',
        objetivo: 'lance',
        solucao: ['d4d5', 'e8e7', 'd5c6'],
        parcial: 'O cavalo está na mira do peão e não tinha como fugir. Agora capture.',
        acerto: 'Peça cravada é alvo parado. Um peão ganhou um cavalo de 3 pontos.',
        dicaPeca: 'O peão de d4 captura na diagonal. Falta um passo para ele mirar c6.',
        dicaCasa: 'Avance o peão para d5.',
        erros: {
          b5c6: 'Você troca um bispo por um cavalo, 3 pontos por 3. Com o peão, ganha o cavalo e fica com o bispo.',
        },
        erroGeral: 'Esse lance não ataca o cavalo. Aproveite enquanto ele não pode sair dali.',
      },
      {
        id: 'cravada-dama',
        titulo: 'A dama não escapa',
        fen: '4k3/pp3ppp/2q5/8/P7/8/1PP2PPP/5BK1 w - - 0 1',
        instrucao:
          'A dama preta está na mesma diagonal que o próprio rei. Ataque-a de um jeito que ela não possa fugir.',
        objetivo: 'lance',
        solucao: ['f1b5', 'c6b5', 'a4b5'],
        parcial:
          'Cravada! Se a dama sair da diagonal, o rei fica em xeque. Ela captura o bispo, e você captura de volta.',
        acerto: 'Você entregou um bispo (3 pontos) e ganhou a dama (9). O peão de a4 protegia a casa b5.',
        dicaPeca: 'O bispo de f1 alcança a diagonal que passa pela dama e pelo rei.',
        dicaCasa: 'Leve o bispo para b5. O peão de a4 o protege ali.',
        erroGeral: 'A dama continua livre para fugir. O ataque precisa vir pela diagonal que termina no rei.',
      },
      {
        id: 'cravada-falsa',
        titulo: 'Proteção de mentira',
        fen: '4k3/pp2nppp/8/3r4/8/5B2/PPP2PPP/4R1K1 w - - 0 1',
        instrucao: 'O cavalo de e7 parece proteger a torre de d5. Ele pode mesmo sair dali? Escolha a melhor captura.',
        objetivo: 'lance',
        solucao: ['f3d5'],
        acerto: 'O cavalo não pode sair de e7: sua torre daria xeque no rei. Você ganhou uma torre de graça.',
        dicaPeca: 'O bispo de f3 já mira a torre preta.',
        dicaCasa: 'Capture a torre em d5.',
        erros: { e1e7: 'O rei captura sua torre: você ganha 3 pontos e perde 5. Olhe para a torre preta em d5.' },
        erroGeral: 'Esse lance deixa a torre preta escapar. Repare em quem impede o cavalo de sair de e7.',
      },
      {
        id: 'espeto-torre',
        titulo: 'Rei na frente, dama atrás',
        fen: '4q3/8/8/4k3/8/8/5PPP/R5K1 w - - 0 1',
        instrucao: 'O rei e a dama pretos estão na mesma coluna. Dê xeque com a torre: isso é um [[espeto]].',
        objetivo: 'lance',
        solucao: ['a1e1', 'e5d5', 'e1e8'],
        parcial: 'O rei é obrigado a sair da frente, e a dama fica na mira.',
        acerto: 'O rei saiu, e a torre capturou a dama. Foram 9 pontos.',
        dicaPeca: 'A torre de a1 tem a linha 1 livre até e1.',
        dicaCasa: 'Leve a torre para e1.',
        erroGeral: 'Esse lance não ataca pela coluna e. É nela que estão o rei e a dama.',
      },
      {
        id: 'espeto-bispo',
        titulo: 'Espeto na diagonal',
        fen: '6r1/pp5p/8/3k4/8/8/PP3PPP/3B2K1 w - - 0 1',
        instrucao: 'Agora são o rei e a torre que estão em fila, na diagonal. Ataque com o bispo.',
        objetivo: 'lance',
        solucao: ['d1b3', 'd5e5', 'b3g8'],
        parcial: 'O rei precisa sair da frente. Olhe quem estava atrás dele.',
        acerto: 'O rei saiu, e o bispo atravessou a diagonal até a torre. Você ganhou 5 pontos.',
        dicaPeca: 'O bispo de d1 chega em um lance à diagonal que passa por d5 e g8.',
        dicaCasa: 'Leve o bispo para b3.',
        erros: {
          d1f3: 'É xeque, mas nessa diagonal só há um peão atrás do rei. Procure a diagonal em que está a torre.',
        },
        erroGeral: 'Esse lance não ataca pela diagonal em que está a torre: g8, f7, e6, d5, c4, b3.',
      },
      {
        id: 'espeto-qual',
        titulo: 'Qual xeque?',
        fen: '2q5/pp6/8/2k5/8/8/5PK1/7R w - - 0 1',
        instrucao: 'A torre pode dar xeque de dois jeitos. Só em um deles a dama está atrás do rei.',
        objetivo: 'lance',
        solucao: ['h1c1', 'c5d5', 'c1c8'],
        parcial: 'O rei sai da coluna c e deixa a dama sozinha.',
        acerto: 'Antes de dar xeque, veja o que há atrás do rei. Desta vez era a dama.',
        dicaPeca: 'A torre de h1 pode chegar à coluna c ou à linha 5.',
        dicaCasa: 'Leve a torre para c1. A dama está na mesma coluna, em c8.',
        erros: { h1h5: 'É xeque, mas não há nada atrás do rei nessa linha. Ataque pela coluna em que está a dama.' },
        erroGeral: 'Esse lance não dá xeque, e a dama preta tem tempo de sair dali.',
      },
      {
        id: 'espeto-pretas',
        titulo: 'Espeto com as pretas',
        fen: 'r5k1/5ppp/8/8/3K3Q/8/5PP1/8 b - - 0 1',
        instrucao: 'O rei e a dama brancos estão na mesma linha. Espete os dois com a torre.',
        objetivo: 'lance',
        solucao: ['a8a4', 'd4d3', 'a4h4'],
        parcial: 'O rei precisa sair da linha 4, e a dama fica para trás.',
        acerto: 'Funciona na linha, na coluna e na diagonal: o que importa é a ordem, a peça mais valiosa na frente.',
        dicaPeca: 'A torre de a8 tem a coluna a livre até embaixo.',
        dicaCasa: 'Leve a torre para a4, a mesma linha do rei e da dama.',
        erros: { a8d8: 'É xeque, mas a dama branca captura sua torre pela diagonal.' },
        erroGeral: 'Esse lance não ataca pela linha 4. É nela que estão o rei e a dama.',
      },
]

const LETRA: Record<string, Golpe> = {
  m: 'mate',
  s: 'solta',
  f: 'falsa',
  d: 'defesa',
  g: 'garfo',
  c: 'crava',
  a: 'ataca-cravada',
  e: 'espeto',
  b: 'descoberto',
  p: 'defensor',
  v: 'desvio',
  x: 'presa',
  q: 'promocao',
}

/** Uma linha do banco vira um exercício inteiro: o pedido, as dicas e a explicação saem da própria posição. */
function montar(id: string, linha: string): Exercicio {
  const [letra, posicao, ultimo, lances] = linha.split('|')
  const golpe = LETRA[letra]
  const fen = `${posicao} 0 1`
  const solucao = lances.split(' ')
  const primeiro = criarJogo(fen).move({ from: solucao[0].slice(0, 2), to: solucao[0].slice(2, 4), promotion: solucao[0][4] })
  const peca = comArtigo(primeiro.piece)
  const { parciais, acerto } = explicarSolucao(fen, solucao, golpe)
  return {
    id,
    fen,
    golpe,
    ultimo: { de: ultimo.slice(0, 2) as Square, para: ultimo.slice(2, 4) as Square },
    instrucao: pedir(golpe, (solucao.length + 1) / 2),
    objetivo: golpe === 'mate' || acertaMate(fen, solucao) ? 'mate' : 'lance',
    solucao,
    parciais,
    acerto,
    dicaPeca: `Quem joga é ${peca} que está em ${primeiro.from}.`,
    dicaCasa: primeiro.captured
      ? `Capture ${comArtigo(primeiro.captured)} em ${primeiro.to}.`
      : `Leve ${peca} para ${primeiro.to}${primeiro.promotion ? ` e escolha ${comArtigo(primeiro.promotion)}` : ''}.`,
    erroGeral: procurar(golpe),
  }
}

function acertaMate(fen: string, solucao: string[]) {
  const jogo = criarJogo(fen)
  solucao.forEach((l) => jogo.move({ from: l.slice(0, 2), to: l.slice(2, 4), promotion: l[4] }))
  return jogo.isCheckmate()
}

const prontos = new Map(ESCRITOS.map((e) => [e.id, e]))

/** Procura a linha do banco pelo id: `duplo-m3` é a terceira do ataque duplo médio, e `misto-4-7`, a sétima do degrau 4. */
function linhaDe(id: string): string | undefined {
  const misto = id.match(/^misto-(\d+)-(\d+)$/)
  if (misto) return MISTO[+misto[1]]?.split('\n')[+misto[2]]
  const m = id.match(/^(.+-[fmd])(\d)$/)
  return m ? BANCO[m[1]]?.split('\n')[+m[2] - 1] : undefined
}

/** O exercício pelo id. Montar custa alguns milissegundos, então cada um só é montado quando aparece. */
export function exercicio(id: string): Exercicio {
  let e = prontos.get(id)
  if (!e) {
    e = montar(id, linhaDe(id)!)
    prontos.set(id, e)
  }
  return e
}

export const NOME_DO_GOLPE: Record<Golpe, string> = {
  mate: 'Xeque-mate',
  solta: 'Peça solta',
  falsa: 'Proteção de mentira',
  defesa: 'Saída do xeque',
  garfo: 'Ataque duplo',
  crava: 'Cravada',
  'ataca-cravada': 'Cravada',
  espeto: 'Espeto',
  descoberto: 'Ataque descoberto',
  defensor: 'Tire o defensor',
  desvio: 'Desvio',
  presa: 'Peça encurralada',
  promocao: 'Promoção',
}

/**
 * O mesmo exercício sem contar qual é o golpe, como acontece na partida. O nome do golpe aparece quando a pessoa
 * acerta, e a primeira dica diz o que procurar.
 */
export function semAviso(e: Exercicio): Exercicio {
  const golpe = e.golpe && NOME_DO_GOLPE[e.golpe]
  const nome = golpe ?? temaDe(e.id)?.nome
  return {
    ...e,
    instrucao: 'Ache o melhor lance.',
    acerto: nome && nome !== 'Xeque-mate' && nome !== 'Saída do xeque' ? `${nome}. ${e.acerto}` : e.acerto,
    dicaPeca: e.golpe ? `${procurar(e.golpe)} ${e.dicaPeca}` : e.dicaPeca,
  }
}
