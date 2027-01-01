import type { Golpe } from '../xadrez/golpes'
import type { PieceSymbol, Square } from '../xadrez/regras'

/**
 * Textos aceitam [[termo]] ou [[termo|como aparece]]: vira uma palavra tocável
 * que abre a explicação do glossário.
 */
export type Texto = string

/** Uma posição com uma tarefa. É o mesmo formato em lições, exercícios e revisão. */
export type Desafio = {
  id: string
  fen: string
  instrucao: Texto
  /** 'lance' aceita só os lances listados. 'mate' também, menos no último: ali vale qualquer xeque-mate. */
  objetivo: 'mate' | 'lance'
  /** Lances no formato origem+destino ("e2e4"), alternando aluno e resposta do adversário. */
  solucao: string[]
  /** Outros primeiros lances que também estão certos. */
  tambem?: string[]
  acerto: Texto
  /** Mensagem após o primeiro lance, quando o aluno joga mais de um. */
  parcial?: Texto
  /** A mesma coisa, com uma mensagem para cada lance antes do último. */
  parciais?: Texto[]
  dicaPeca: Texto
  dicaCasa: Texto
  /** Explicações para erros previsíveis, por lance, em qualquer etapa. */
  erros?: Record<string, Texto>
  /** Explicação para os demais erros do primeiro lance. */
  erroGeral?: Texto
  /** O golpe treinado, quando a explicação é montada a partir da posição. */
  golpe?: Golpe
  /** O último lance do adversário na partida de onde saiu a posição: fica aceso no tabuleiro. */
  ultimo?: { de: Square; para: Square }
  /** Lance do adversário que o aluno assiste antes de jogar. */
  preparo?: { lance: string; botao: string; texto: Texto }
}

export type LicaoPeca = {
  id: string
  peca: PieceSymbol
  nome: string
  frase: Texto
  valor: string
  explicacaoValor: Texto
  dica: Texto
  /** Peças adversárias paradas; o aluno captura todas usando só a peça da lição. */
  fen: string
  tarefa: Texto
  conclusao: Texto
}

export type LicaoEspecial = {
  id: string
  peca: PieceSymbol
  nome: string
  /** O lance em uma linha, para a lista. */
  resumo: string
  frases: Texto[]
  desafio: Desafio
}

type Base = { titulo: string; texto: Texto }
export type Passo =
  | (Base & {
      tipo: 'casa'
      fen: string
      instrucao: Texto
      aceitas: Square[]
      marcas?: Square[]
      acerto: Texto
      erro: Texto
    })
  | (Base & { tipo: 'desafio'; desafio: Desafio })
  | (Base & { tipo: 'sequencia'; lances: { san: string; texto: Texto }[] })

export type Licao = { id: string; titulo: string; resumo: string; passos: Passo[] }
