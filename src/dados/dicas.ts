import type { Square } from '../xadrez/regras'
import type { Texto } from './tipos'

type Dica = {
  titulo: string
  texto: Texto
  exemplo: Texto
  fen: string
  setas?: { de: Square; para: Square }[]
  marcas?: Square[]
  /** Onde treinar a ideia: o endereço e o nome da atividade. */
  treino: { endereco: string; nome: string }
}

export const DICAS: Dica[] = [
  {
    titulo: 'Controle o centro',
    texto: 'As casas e4, d4, e5 e d5 são o meio da estrada. Quem manda nelas leva as peças para qualquer lado mais rápido.',
    exemplo: 'Comece com o peão em e4 ou d4.',
    fen: 'rnbqkbnr/pppppppp/8/8/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 1',
    marcas: ['d4', 'e4', 'd5', 'e5'],
    treino: { endereco: '#exercicios/abertura-centro', nome: 'Exercícios de abertura' },
  },
  {
    titulo: 'Não mova a mesma peça duas vezes na abertura',
    texto: 'Cada lance no começo deve acordar uma peça nova. Se você passeia com uma só, as outras ficam dormindo.',
    exemplo: 'Com cavalo em f3, bispo em c4 e roque, em três lances você já tem três peças em jogo.',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    setas: [{ de: 'g1', para: 'f3' }, { de: 'f1', para: 'c4' }],
    treino: { endereco: '#licoes/aberturas', nome: 'Lição de aberturas' },
  },
  {
    titulo: 'Roque cedo, sempre',
    texto: 'O rei no centro é alvo fácil. Faça o [[roque]] nos primeiros dez lances, antes de atacar.',
    exemplo: 'Tire o cavalo e o bispo do caminho e leve o rei para g1.',
    fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4',
    marcas: ['g1', 'f1'],
    treino: { endereco: '#licoes/roque', nome: 'Lição do roque' },
  },
  {
    titulo: 'Antes de mover, pergunte: o que meu adversário pode capturar?',
    texto: 'Imagine o lance feito e olhe o tabuleiro do outro lado. Leva dois segundos e evita que você perca uma dama.',
    exemplo: 'Se a dama fosse para e5, o cavalo de c6 a capturaria.',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 2 3',
    setas: [{ de: 'c6', para: 'e5' }],
    marcas: ['e5'],
    treino: { endereco: '#exercicios/peao-captura', nome: 'Exercícios de captura' },
  },
  {
    titulo: 'Peões passados valem ouro no final',
    texto: 'Um [[peao passado|peão passado]] não tem peão adversário que o segure. Empurre-o: ele obriga o outro lado a correr atrás.',
    exemplo: 'O peão em b6 está a dois passos de virar dama.',
    fen: '8/8/1P3k2/8/6p1/6P1/5K2/8 w - - 0 1',
    setas: [{ de: 'b6', para: 'b8' }],
    treino: { endereco: '#pecas/promocao', nome: 'Lição da promoção' },
  },
  {
    titulo: 'Troque quando estiver ganhando material',
    texto: 'Se você tem mais pontos em peças, cada troca deixa sua vantagem maior. Com menos peças no tabuleiro, o adversário tem menos chances de virar o jogo.',
    exemplo: 'Aqui você tem uma torre a mais. Troque as damas e vença com calma.',
    fen: '4k3/3q1ppp/8/8/8/8/3Q1PPP/5RK1 w - - 0 1',
    setas: [{ de: 'd2', para: 'd7' }],
    treino: { endereco: '#jogar', nome: 'Partida contra o computador' },
  },
]
