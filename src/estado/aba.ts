/** Qual aba está aberta. Mora no endereço (#jogar), então voltar, avançar e favoritos funcionam. */
import { useEffect, useRef, useSyncExternalStore } from 'react'

export const ABAS = ['inicio', 'jogar', 'pecas', 'licoes', 'exercicios', 'dicas'] as const
export type Aba = (typeof ABAS)[number]

const ler = () => ABAS.find((a) => a === window.location.hash.slice(1)) ?? 'inicio'

export const useAba = () =>
  useSyncExternalStore((f) => {
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, ler)

/** Roda `f` quando a aba volta a aparecer. Na primeira visita a tela já nasce no lugar certo. */
export function useAoAbrir(aba: Aba, f: () => void) {
  const aberta = useAba() === aba
  const antes = useRef(aberta)
  useEffect(() => {
    if (aberta && !antes.current) f()
    antes.current = aberta
  })
}
