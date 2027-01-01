import type { ReactNode } from 'react'

/** Grupo de rádios em forma de cartão. */
export function Opcoes<T extends string>({
  legenda,
  nome,
  valor,
  opcoes,
  mudar,
}: {
  legenda: string
  nome: string
  valor: T
  opcoes: { id: T; corpo: ReactNode }[]
  mudar: (v: T) => void
}) {
  return (
    <fieldset>
      <legend>{legenda}</legend>
      <div className="opcoes" data-de={nome}>
        {opcoes.map((o) => (
          <label key={o.id} className="escolha">
            <input
              type="radio"
              id={`${nome}-${o.id}`}
              name={nome}
              className="sr-only"
              checked={valor === o.id}
              onChange={() => mudar(o.id)}
            />
            {o.corpo}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
