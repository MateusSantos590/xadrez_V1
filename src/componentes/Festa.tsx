import type { CSSProperties } from 'react'

const CORES = ['bg-verde', 'bg-creme', 'bg-amarelo', 'bg-casa']

/** Papel picado feito de casas de tabuleiro. Quem prefere menos movimento não vê nada. */
export function Festa() {
  return (
    <div className="festa motion-reduce:hidden" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <span
          key={i}
          className={CORES[i % 4]}
          style={
            {
              left: `${(i * 37) % 100}%`,
              animationDelay: `${((i * 53) % 90) / 100}s`,
              '--vento': `${((i * 29) % 13) - 6}rem`,
              '--giro': `${200 + ((i * 71) % 500)}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
