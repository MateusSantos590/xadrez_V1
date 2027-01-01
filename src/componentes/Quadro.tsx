import { criarJogo, type Color, type PieceSymbol } from '../xadrez/regras'
import { Peca } from './Peca'

type Casa = { peca?: { type: PieceSymbol; color: Color } | null; alvo?: 'livre' | 'captura' }

/** Tabuleiro só de olhar, do tamanho de um selo. Quem usa diz em palavras o que ele mostra. */
function Quadro({ casas }: { casas: Casa[] }) {
  const lado = Math.sqrt(casas.length)
  return (
    <span className="quadro" data-lado={lado} aria-hidden="true">
      {casas.map(({ peca, alvo }, i) => (
        <span key={i} data-clara={(i + Math.floor(i / lado) * (lado % 2 ? 0 : 1)) % 2 === 0 || undefined} data-alvo={alvo}>
          {peca && <Peca tipo={peca.type} cor={peca.color} />}
        </span>
      ))}
    </span>
  )
}

/** Uma posição inteira, vista do lado de quem joga. */
export function Posicao({ fen, virado = false }: { fen: string; virado?: boolean }) {
  const casas = criarJogo(fen)
    .board()
    .flat()
    .map((peca) => ({ peca }))
  return <Quadro casas={virado ? casas.reverse() : casas} />
}

const MEIO = 2
const ANDA: Record<PieceSymbol, (dx: number, dy: number) => boolean> = {
  k: (x, y) => Math.max(x, y) === 1,
  q: (x, y) => x === 0 || y === 0 || x === y,
  r: (x, y) => x === 0 || y === 0,
  b: (x, y) => x === y,
  n: (x, y) => x * y === 2,
  p: () => false,
}

/** Aonde uma peça vai, em 25 casas. O peão sai de baixo, porque só anda para a frente. */
export function Alcance({ peca }: { peca: PieceSymbol }) {
  const peao = peca === 'p'
  return (
    <Quadro
      casas={Array.from({ length: 25 }, (_, i): Casa => {
        const [x, y] = [i % 5, Math.floor(i / 5)]
        if (x === MEIO && y === (peao ? 3 : MEIO)) return { peca: { type: peca, color: 'w' } }
        if (peao && y === 2 && Math.abs(x - MEIO) === 1) return { peca: { type: 'p', color: 'b' }, alvo: 'captura' }
        const livre = peao ? x === MEIO && (y === 1 || y === 2) : ANDA[peca](Math.abs(x - MEIO), Math.abs(y - MEIO))
        return livre ? { alvo: 'livre' } : {}
      })}
    />
  )
}
