import { Check, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'

/** O fim de uma série ou de uma sessão: uma casa por exercício, verde se saiu de primeira e amarela se volta depois. */
export function Resultado({
  titulo,
  figura,
  acertos,
  children,
  acoes,
}: {
  titulo: string
  figura?: ReactNode
  acertos: boolean[]
  children: ReactNode
  acoes: ReactNode
}) {
  const limpos = acertos.filter(Boolean).length
  return (
    <div className="fim-da-licao">
      {figura}
      <h1 id="t-exercicios" tabIndex={-1}>
        {titulo}
      </h1>
      {acertos.length > 0 && (
        <ul className="casas-do-fim" aria-label={`${limpos} de ${acertos.length} de primeira`}>
          {acertos.map((ok, i) => (
            <li key={i} data-ok={ok || undefined}>
              {ok ? <Check aria-hidden /> : <RotateCcw aria-hidden />}
            </li>
          ))}
        </ul>
      )}
      {children}
      <div className="acoes">{acoes}</div>
    </div>
  )
}
