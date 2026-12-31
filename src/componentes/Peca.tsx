import type { Color, PieceSymbol } from '../xadrez/regras'

const ORDEM: PieceSymbol[] = ['k', 'q', 'r', 'b', 'n', 'p']

/**
 * Uma peça Unicode em duas camadas: a silhueta cheia por baixo e o símbolo
 * (♔ ou ♚) por cima. Tamanho = font-size de quem usa. É só desenho: o nome da
 * peça deve estar no elemento em volta.
 */
export function Peca({ tipo, cor }: { tipo: PieceSymbol; cor: Color }) {
  const i = ORDEM.indexOf(tipo)
  return (
    <span className="peca" data-cor={cor} aria-hidden="true">
      <span>{String.fromCodePoint(0xe000 + i)}</span>
      <span>{String.fromCodePoint((cor === 'w' ? 0x2654 : 0x265a) + i) + '\uFE0E'}</span>
    </span>
  )
}
