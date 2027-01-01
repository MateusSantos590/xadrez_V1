/** Quanto o site pode se mexer: a escolha da pessoa, o pedido do aparelho e o que um celular fraco aguenta. */
import { useSyncExternalStore } from 'react'
import { gravarJson, lerJson } from './guardar'

const CHAVE = 'xadrez-facil:animacoes'
const noNavegador = typeof window !== 'undefined'
const raiz = noNavegador ? document.documentElement : null
const pedido = noNavegador ? matchMedia('(prefers-reduced-motion: reduce)') : null
let ligadas = !noNavegador || lerJson(CHAVE) !== false
const ouvintes = new Set<() => void>()

/** Pouca memória, poucos núcleos ou economia de dados: ficam os lances, saem os enfeites. */
function aparelhoFraco() {
  const {
    deviceMemory = 8,
    hardwareConcurrency = 8,
    connection,
  } = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  return deviceMemory <= 4 || hardwareConcurrency <= 2 || !!connection?.saveData
}

// O estilo lê daqui: [data-quieto] desliga tudo, [data-leve] tira só o que é enfeite.
const marcar = () => void raiz?.toggleAttribute('data-quieto', !ligadas)
if (raiz) {
  marcar()
  raiz.toggleAttribute('data-leve', aparelhoFraco())
}

export const semMovimento = () => !ligadas || !!pedido?.matches
export const poucoMovimento = () => semMovimento() || !!raiz?.hasAttribute('data-leve')

export function alternarAnimacoes() {
  ligadas = !ligadas
  gravarJson(CHAVE, ligadas ? null : false)
  marcar()
  ouvintes.forEach((f) => f())
}

/** null quando o próprio aparelho já pede menos movimento: aí não há o que escolher. */
export const useAnimacoes = () =>
  useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      pedido?.addEventListener('change', f)
      return () => {
        ouvintes.delete(f)
        pedido?.removeEventListener('change', f)
      }
    },
    () => (pedido?.matches ? null : ligadas),
    () => true,
  )
