import { criarJogo, type PieceSymbol } from '../xadrez/regras'
import { Miniatura, type NaCasa } from './Miniatura'

/** Uma posição inteira, vista do lado de quem joga. */
export function Posicao({ fen, virado = false }: { fen: string; virado?: boolean }) {
  const pecas = criarJogo(fen)
    .board()
    .flatMap((linha, y) =>
      linha.flatMap((p, x): NaCasa[] =>
        p ? [{ tipo: p.type, cor: p.color, x: virado ? 7 - x : x, y: virado ? 7 - y : y }] : [],
      ),
    )
  return <Miniatura className="quadro" colunas={8} linhas={8} pecas={pecas} tamanho={92} />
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
  const casas = Array.from({ length: 25 }, (_, i) => ({ x: i % 5, y: Math.floor(i / 5) }))
  const livres = casas.filter(({ x, y }) =>
    peao ? x === MEIO && (y === 1 || y === 2) : (x !== MEIO || y !== MEIO) && ANDA[peca](Math.abs(x - MEIO), Math.abs(y - MEIO)),
  )
  const capturas = peao ? [1, 3].map((x) => ({ x, y: 2 })) : []
  return (
    <Miniatura
      className="quadro"
      colunas={5}
      linhas={5}
      tamanho={90}
      pecas={[
        { tipo: peca, cor: 'w', x: MEIO, y: peao ? 3 : MEIO },
        ...capturas.map((c): NaCasa => ({ tipo: 'p', cor: 'b', ...c })),
      ]}
      embaixo={
        <path className="alvo" d={[...livres, ...capturas].map(({ x, y }) => `M${x * 100} ${y * 100}h100v100h-100z`).join('')} />
      }
    >
      {livres.map(({ x, y }) => (
        <circle key={`${x}${y}`} className="livre" cx={x * 100 + 50} cy={y * 100 + 50} r="17" />
      ))}
      {capturas.map(({ x, y }) => (
        <circle key={`${x}${y}`} className="captura" cx={x * 100 + 50} cy={y * 100 + 50} r="41" />
      ))}
    </Miniatura>
  )
}
