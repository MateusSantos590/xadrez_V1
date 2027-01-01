import type { Pedido, Resposta } from './pedidos'
import Operario from './pensador.worker?worker'

type Espera = { pedido: Pedido; ok: (r: never) => void; aoAvancar?: (parte: number) => void }

let operario: Worker | null | undefined
let proximo = 0
const esperando = new Map<number, Espera>()

/** Sem worker (navegador antigo ou bloqueado), faz a mesma conta aqui, depois de pintar a tela. */
const fazerAqui = async ({ pedido, ok, aoAvancar }: Espera) => {
  // Só neste caso a página precisa do motor: no outro, quem o carrega é o worker.
  const { atender } = await import('./pedidos')
  setTimeout(() => ok(atender(pedido, aoAvancar) as never), 30)
}

function iniciar() {
  try {
    operario = new Operario()
    operario.onmessage = ({ data }) => {
      const e = esperando.get(data.id)
      if (!e) return
      if ('parte' in data) return e.aoAvancar?.(data.parte)
      esperando.delete(data.id)
      e.ok(data.resposta as never)
    }
    operario.onerror = () => {
      operario = null
      esperando.forEach((e) => void fazerAqui(e))
      esperando.clear()
    }
  } catch {
    operario = null
  }
}

/** Pede uma conta ao motor. Quem chama ignora a resposta se a posição já mudou. */
export function pensar<P extends Pedido>(pedido: P, aoAvancar?: (parte: number) => void) {
  if (operario === undefined) iniciar()
  return new Promise<Resposta<P>>((ok) => {
    const espera = { pedido, ok: ok as (r: never) => void, aoAvancar }
    if (!operario) return void fazerAqui(espera)
    esperando.set(++proximo, espera)
    operario.postMessage({ ...pedido, id: proximo })
  })
}
