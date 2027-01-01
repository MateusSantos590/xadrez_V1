/** Qual aba está aberta. Mora no endereço (#jogar), então voltar, avançar e favoritos funcionam. */
import { useEffect, useRef, useSyncExternalStore } from 'react'

/** Na ordem de quem está aprendendo: primeiro as peças, depois as regras, o treino e a partida. */
export const ABAS = ['inicio', 'pecas', 'licoes', 'exercicios', 'jogar', 'dicas'] as const
export type Aba = (typeof ABAS)[number]

/** Endereço que abre os exercícios já na revisão. */
export const REVISAO = '#revisao'
const ler = () =>
  window.location.hash === REVISAO ? 'exercicios' : (ABAS.find((a) => a === window.location.hash.slice(1)) ?? 'inicio')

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
