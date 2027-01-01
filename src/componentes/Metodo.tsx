import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { Texto as Frase } from '../dados/tipos'
import { Texto } from './Texto'

/** Passos numerados que abrem e fecham, na faixa de baixo. */
export function Metodo({ nome, passos, cuidado }: { nome: string; passos: Frase[]; cuidado: Frase }) {
  // Na tela larga fica à vista ao lado do tabuleiro. No celular, aberto, empurraria os botões para fora.
  const [aberto, setAberto] = useState(() => matchMedia('(width >= 56rem)').matches)
  return (
    <details className="metodo" open={aberto} onToggle={(e) => setAberto(e.currentTarget.open)}>
      <summary>
        {nome}
        <ChevronDown aria-hidden />
      </summary>
      <ol>
        {passos.map((x) => (
          <li key={x}>
            <Texto>{x}</Texto>
          </li>
        ))}
      </ol>
      <p>
        <Texto>{cuidado}</Texto>
      </p>
    </details>
  )
}
