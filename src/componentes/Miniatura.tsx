import type { ReactNode } from 'react'
import type { Color, PieceSymbol } from '../xadrez/regras'
import { desenhoDe } from './Peca'

export type NaCasa = { tipo: PieceSymbol; cor: Color; x: number; y: number }

const claras = new Map<string, string>()
function casasClaras(colunas: number, linhas: number) {
  const chave = `${colunas}x${linhas}`
  if (!claras.has(chave)) {
    let d = ''
    for (let y = 0; y < linhas; y++) for (let x = y % 2; x < colunas; x += 2) d += `M${x * 100} ${y * 100}h100v100h-100z`
    claras.set(chave, d)
  }
  return claras.get(chave)!
}

/**
 * Um tabuleiro só de olhar, em um desenho único. Com um elemento por casa, cada figura tinha até 160, e uma lista
 * delas era o que mais pesava ao abrir uma aba. Aqui, as peças de uma cor são um texto só, com a posição de cada letra.
 * Cada casa mede 100 por 100. Quem usa diz em palavras o que a figura mostra.
 */
export function Miniatura({
  className,
  colunas,
  linhas,
  pecas,
  tamanho,
  embaixo,
  children,
}: {
  className: string
  colunas: number
  linhas: number
  pecas: NaCasa[]
  /** O tamanho da peça dentro da casa, de 0 a 100. */
  tamanho: number
  /** O que fica entre as casas e as peças. */
  embaixo?: ReactNode
  children?: ReactNode
}) {
  return (
    <svg className={`miniatura ${className}`} viewBox={`0 0 ${colunas * 100} ${linhas * 100}`} aria-hidden="true">
      <path className="claras" d={casasClaras(colunas, linhas)} />
      {embaixo}
      {(['w', 'b'] as const).map((cor) => {
        const delas = pecas.filter((p) => p.cor === cor)
        if (!delas.length) return null
        // A base da letra é o pé da peça, e a peça fica no meio da casa.
        const lugar = {
          x: delas.map((p) => p.x * 100 + 50).join(' '),
          y: delas.map((p) => p.y * 100 + 50 + tamanho / 2).join(' '),
          fontSize: tamanho,
        }
        const camada = (i: 0 | 1) => delas.map((p) => desenhoDe(p.tipo)[i][0]).join('')
        return (
          <g key={cor} data-cor={cor}>
            <text {...lugar} strokeWidth={tamanho * 0.055}>
              {camada(0)}
            </text>
            <text {...lugar}>{camada(1)}</text>
          </g>
        )
      })}
      {children}
    </svg>
  )
}

/** A luz que desce em cada peça das miniaturas. Repete a cada casa, e por isso serve para todas as figuras do site. */
export const Tintas = () => (
  <svg className="tintas" aria-hidden="true">
    {(
      [
        ['w', '#fff', 41, '#dcd9d3'],
        ['b', '#66615c', 32, '#45413d'],
      ] as const
    ).map(([cor, alto, ate, pe]) => (
      <linearGradient
        key={cor}
        id={`luz-${cor}`}
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1="4"
        y2="104"
        spreadMethod="repeat"
      >
        <stop offset={`${ate}%`} stopColor={alto} />
        <stop offset="92%" stopColor={pe} />
      </linearGradient>
    ))}
  </svg>
)
