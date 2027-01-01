import { Fragment, useSyncExternalStore } from 'react'
import { GLOSSARIO, type ChaveTermo } from '../dados/glossario'
import type { Texto as TextoComTermos } from '../dados/tipos'

const ID = 'glossario'
let aberto: ChaveTermo = 'xeque'
const ouvintes = new Set<() => void>()

/** Palavra técnica: tocar nela abre a explicação no pé da tela. */
export function Termo({ k, children }: { k: ChaveTermo; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      className="termo"
      popoverTarget={ID}
      popoverTargetAction="show"
      onClick={() => {
        aberto = k
        ouvintes.forEach((f) => f())
      }}
    >
      {children ?? GLOSSARIO[k][0].toLowerCase()}
      <span className="sr-only"> (ver explicação)</span>
    </button>
  )
}

/** Um só cartão para o site inteiro. Fecha com Esc ou tocando fora. */
export function CartaoGlossario() {
  const k = useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      return () => ouvintes.delete(f)
    },
    () => aberto,
    () => aberto,
  )
  const [titulo, explicacao] = GLOSSARIO[k]
  return (
    <div id={ID} popover="auto" className="glossario" role="dialog" aria-label={titulo}>
      <p className="font-titulo text-xl font-bold">{titulo}</p>
      <p className="mt-1">{explicacao}</p>
      <button type="button" className="botao botao-verde mt-4" popoverTarget={ID} popoverTargetAction="hide">
        Entendi
      </button>
    </div>
  )
}

/** Mostra um texto dos dados, trocando [[termo|texto]] por palavras tocáveis. */
export function Texto({ children }: { children: TextoComTermos }) {
  return children.split(/(\[\[.+?\]\])/).map((parte, i) => {
    const m = parte.match(/^\[\[(.+?)(?:\|(.+))?\]\]$/)
    if (!m) return <Fragment key={i}>{parte}</Fragment>
    return (
      <Termo key={i} k={m[1] as ChaveTermo}>
        {m[2] ?? m[1]}
      </Termo>
    )
  })
}
