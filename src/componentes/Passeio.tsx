import type { CSSProperties } from 'react'
import { PASSEIO } from '../dados/passeio'
import { Peca } from './Peca'

const PONTOS = PASSEIO.map((i) => [i % 8, i >> 3] as const)

/** A linha inteira do passeio, usada como desenho de fundo. */
export function LinhaDoPasseio({ className }: { className?: string }) {
  return (
    <svg viewBox="-0.2 -0.2 7.4 7.4" className={`linha-passeio ${className ?? ''}`} aria-hidden="true">
      <path pathLength={1} d={`M${PONTOS.map((p) => p.join(' ')).join('L')}Z`} />
    </svg>
  )
}

/** Quanto creme entra na cor de cada salto: verde no começo, creme no meio e verde de novo no fim. */
const tom = (i: number) => ({ '--t': `${Math.round(50 - 50 * Math.cos((2 * Math.PI * i) / 64))}%` }) as CSSProperties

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
        {PONTOS.map((_, n) => {
          const i = 63 - n
          const [x, y] = PONTOS[i]
          const [a, b] = PONTOS[(i + 1) % 64]
          const c = Math.hypot(a - x, b - y)
          const [nx, ny] = [-(b - y) / c, (a - x) / c]
          return (
            <g key={i} className="salto" data-feito={i < saltos || undefined} style={tom(i)}>
              <line x1={x} y1={y} x2={a} y2={b} />
              {[-0.08, -0.04, 0, 0.04, 0.08].map((o) => (
                <line key={o} x1={x + nx * o} y1={y + ny * o} x2={a + nx * o} y2={b + ny * o} />
              ))}
            </g>
          )
        })}
        {PONTOS.map(([x, y], i) => (
          <circle
            key={i}
            className="no"
            cx={x}
            cy={y}
            r={i < saltos ? 0.13 : 0.1}
            data-feito={i < saltos || undefined}
            style={tom(i)}
          />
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
    <svg viewBox="0 0 40 40" className="size-10" aria-hidden="true">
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
