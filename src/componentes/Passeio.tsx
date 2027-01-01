import type { CSSProperties } from 'react'
import { PASSEIO } from '../dados/passeio'
import { Peca } from './Peca'

const PONTOS = PASSEIO.map((i) => [i % 8, i >> 3] as const)

/** Quanto creme entra na cor de cada salto: verde no começo, creme no meio e verde de novo no fim. */
const tom = (i: number) => ({ '--t': `${Math.round(50 - 50 * Math.cos((2 * Math.PI * i) / 64))}%` }) as CSSProperties

const n3 = (n: number) => +n.toFixed(3)
/** Cada salto em dois traços: o vão escuro, que passa por cima dos saltos de baixo, e os cinco fios dentro dele. */
const SALTOS = PONTOS.map(([x, y], i) => {
  const [a, b] = PONTOS[(i + 1) % 64]
  const c = Math.hypot(a - x, b - y)
  const [nx, ny] = [-(b - y) / c, (a - x) / c]
  const fio = (o: number) => `M${n3(x + nx * o)} ${n3(y + ny * o)}L${n3(a + nx * o)} ${n3(b + ny * o)}`
  return { vao: fio(0), fios: [-0.08, -0.04, 0, 0.04, 0.08].map(fio).join('') }
})

/**
 * O passeio do cavalo como mapa de progresso: `parte` (0 a 1) diz quantos dos 64 saltos já
 * foram dados. É desenho: quem usa escreve o número ao lado.
 */
export function Passeio({ parte }: { parte: number }) {
  const saltos = Math.round(parte * 64)
  const [cx, cy] = PONTOS[saltos % 64]
  return (
    <div className="passeio" aria-hidden="true">
      <svg viewBox="-0.7 -0.7 8.4 8.4">
        {/* do último para o primeiro, para o trecho já percorrido passar por cima */}
        {SALTOS.map((_, n) => {
          const i = 63 - n
          const feito = i < saltos
          return [
            <path key={`v${i}`} className="vao" d={SALTOS[i].vao} />,
            <path
              key={`f${i}`}
              className="fios"
              d={SALTOS[i].fios}
              data-feito={feito || undefined}
              style={feito ? tom(i) : undefined}
            />,
          ]
        })}
        {/* As casas por visitar são todas iguais: cabem em um traço só. */}
        <path
          className="no"
          d={PONTOS.slice(saltos)
            .map(([x, y]) => `M${n3(x - 0.1)} ${y}a.1 .1 0 1 0 .2 0a.1 .1 0 1 0-.2 0`)
            .join('')}
        />
        {PONTOS.slice(0, saltos).map(([x, y], i) => (
          <circle key={i} className="no" cx={x} cy={y} r="0.13" data-feito style={tom(i)} />
        ))}
      </svg>
      <span className="cavaleiro" style={{ transform: `translate(${((cx + 0.2) / 8.4) * 840}%, ${((cy + 0.2) / 8.4) * 840}%)` }}>
        <Peca tipo="n" cor="b" />
      </span>
    </div>
  )
}

/** Marca do site: um salto de cavalo, o L que parte do ponto amarelo. */
export function Marca() {
  return (
    <svg viewBox="0 0 40 40" className="size-9 flex-none" aria-hidden="true">
      <rect width="40" height="40" rx="9" className="fill-casa" />
      <path
        d="M13 30V12h14"
        className="fill-none stroke-creme-claro"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="13" cy="29.5" r="4.6" className="fill-amarelo" />
    </svg>
  )
}
