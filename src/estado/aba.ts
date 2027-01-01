/**
 * Onde a pessoa está. Mora no endereço, então voltar, avançar e favoritos funcionam:
 * #pecas abre a lista da aba, e #pecas/rei abre uma tarefa dela em tela cheia. #jogar/torre é a exceção: mostra
 * a lista de adversários com aquele já escolhido.
 */
import { useMemo, useSyncExternalStore } from 'react'
import { LICOES } from '../dados/licoes'
import { NIVEIS } from '../dados/niveis'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { ABERTURAS, FINAIS } from '../dados/praticas'
import { IDS_DE_EXERCICIOS, TEMAS } from '../dados/temas'

/** Na ordem de quem está aprendendo: primeiro as peças, depois as regras, o treino e a partida. */
export const ABAS = ['inicio', 'pecas', 'licoes', 'exercicios', 'jogar', 'dicas'] as const
export type Aba = (typeof ABAS)[number]
export type Lugar = { aba: Aba; tarefa: string | null }

/** Endereço que abre a revisão. */
export const REVISAO = '#revisao'
/** Endereço da partida em andamento. */
export const PARTIDA = '#jogar/partida'

/** Endereço do treino do dia. */
export const TREINO = '#exercicios/treino'

const ids = (lista: readonly { id: string }[]) => lista.map((x) => x.id)
/** Páginas da aba Exercícios que são lista, e não tarefa: as duas outras partes dela e a página de cada tema. */
const LISTAS = ['aberturas', 'finais', ...ids(TEMAS)]
const TAREFAS: Record<Aba, string[]> = {
  inicio: [],
  pecas: [...ids(PECAS_LICOES), ...ids(ESPECIAIS)],
  licoes: ids(LICOES),
  exercicios: [...LISTAS, 'treino', 'revisao', ...ids(ABERTURAS), ...ids(FINAIS), ...IDS_DE_EXERCICIOS],
  jogar: ['partida', ...ids(NIVEIS)],
  dicas: [],
}

/** Endereço estranho abre a lista da aba; aba estranha abre o início. */
export function lerEndereco(hash: string): Lugar {
  if (hash === REVISAO) return { aba: 'exercicios', tarefa: 'revisao' }
  const [a, t] = hash.slice(1).split('/')
  const aba = ABAS.find((x) => x === a) ?? 'inicio'
  return { aba, tarefa: TAREFAS[aba].find((x) => x === t) ?? null }
}

/** Em uma tarefa, menu e rodapé saem. */
export const emFoco = ({ aba, tarefa }: Lugar) =>
  !!tarefa && (aba === 'jogar' ? tarefa === 'partida' : !(aba === 'exercicios' && LISTAS.includes(tarefa)))

/** A última tela que não era tarefa: é para lá que o X leva. */
let ultimaLista: string | null = null
if (typeof window !== 'undefined') {
  const anotar = () => {
    const lugar = lerEndereco(location.hash)
    if (!emFoco(lugar)) ultimaLista = lugar.aba === 'jogar' || !lugar.tarefa ? `#${lugar.aba}` : `#${lugar.aba}/${lugar.tarefa}`
  }
  anotar()
  window.addEventListener('hashchange', anotar)
}
export const saidaDe = (aba: Aba) => ultimaLista ?? `#${aba}`

export function useLugar(): Lugar {
  const hash = useSyncExternalStore(
    (f) => {
      window.addEventListener('hashchange', f)
      return () => window.removeEventListener('hashchange', f)
    },
    () => location.hash,
    () => '',
  )
  return useMemo(() => lerEndereco(hash), [hash])
}

/** Vai de uma tarefa para outra sem encher o histórico: “voltar” continua levando à lista. */
export function trocarTarefa(endereco: string) {
  const url = new URL(location.href)
  url.hash = endereco
  location.replace(url)
}

/** Depois de trocar de tela: volta ao alto e deixa o foco no título, para quem usa teclado ou leitor de tela. */
export function irAoTitulo(aba: Aba) {
  window.scrollTo({ top: 0, behavior: 'instant' })
  document.getElementById(`t-${aba}`)?.focus({ preventScroll: true })
}
