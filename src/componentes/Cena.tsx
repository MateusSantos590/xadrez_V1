import type { Cena as Dados } from '../dados/temas'
import type { PieceSymbol } from '../xadrez/regras'
import { Peca } from './Peca'

const COLUNAS = 5

/** Um pedaço de tabuleiro com o golpe desenhado. É só figura: quem usa diz em palavras o que ela mostra. */
export function Cena({ cena }: { cena: Dados }) {
  const casas = cena.linhas.split('/').flatMap((l) => [...l].flatMap((c) => (+c ? Array<null>(+c).fill(null) : [c])))
  return (
    <span className="cena" aria-hidden="true">
      {casas.map((c, i) => (
        <span key={i} data-clara={i % 2 === 0 || undefined}>
          {c && <Peca tipo={c.toLowerCase() as PieceSymbol} cor={c === c.toUpperCase() ? 'w' : 'b'} />}
        </span>
      ))}
      <svg viewBox={`0 0 ${COLUNAS} ${casas.length / COLUNAS}`}>
        {cena.setas.map(([a, b, c, d]) => {
          const n = Math.hypot(c - a, d - b)
          const [ux, uy] = [(c - a) / n, (d - b) / n]
          // A seta sai da borda da peça e para antes da outra, para as duas continuarem visíveis. Entre vizinhas, encosta mais.
          const [sai, chega] = n < 1.5 ? [0.2, 0.14] : [0.36, 0.3]
          const [x, y] = [c + 0.5 - ux * chega, d + 0.5 - uy * chega]
          const [bx, by] = [x - ux * 0.34, y - uy * 0.34]
          return (
            <g key={`${a}${b}${c}${d}`}>
              <line x1={a + 0.5 + ux * sai} y1={b + 0.5 + uy * sai} x2={bx} y2={by} />
              <polygon points={`${x},${y} ${bx - uy * 0.2},${by + ux * 0.2} ${bx + uy * 0.2},${by - ux * 0.2}`} />
            </g>
          )
        })}
      </svg>
    </span>
  )
}
