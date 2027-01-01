/**
 * Trocar de aba na hora: enquanto a pessoa lê, as outras telas são montadas uma a uma e ficam guardadas, escondidas. O
 * toque só revela o que já existe. A guarda vale enquanto o progresso não muda e ninguém entra em uma tarefa.
 */
import { useEffect, useState } from 'react'
import { ABAS, type Aba, type Lugar } from './aba'
import { lerPartida } from './partida'
import type { Progresso } from './progresso'

/** Folga mínima, em milissegundos, para começar a montar uma tela. Com menos do que isso, o navegador está ocupado. */
const FOLGA = 30

/** Faz `f` depois da espera, assim que o navegador não tiver mais nada para desenhar. Devolve como desistir. */
function quandoDescansar(f: () => void, espera: number) {
  let pedido = 0
  const tentar: IdleRequestCallback = (prazo) => {
    if (prazo.timeRemaining() < FOLGA) pedido = requestIdleCallback(tentar)
    else f()
  }
  // O Safari antigo não avisa quando descansa: lá vale só a espera.
  const avisa = 'requestIdleCallback' in window
  const relogio = setTimeout(avisa ? () => (pedido = requestIdleCallback(tentar)) : f, espera)
  return () => {
    clearTimeout(relogio)
    if (pedido) cancelIdleCallback(pedido)
  }
}

export function useTelasProntas({ aba, tarefa }: Lugar, foco: boolean, progresso: Progresso): Aba[] {
  const [guarda, setGuarda] = useState<{ de: Progresso; telas: Aba[] }>({ de: progresso, telas: [] })
  let { telas } = guarda
  // Durante a tarefa nada fica guardado: o aparelho trabalha só para o tabuleiro, e as listas vão mudar mesmo.
  if (telas.length && (foco || guarda.de !== progresso)) telas = []
  // A tela aberta também fica, menos em uma página de dentro: a lista teria de ser refeita no toque.
  else if (!foco && telas.includes(aba) === !!tarefa) telas = tarefa ? telas.filter((x) => x !== aba) : [...telas, aba]
  if (telas !== guarda.telas) setGuarda({ de: progresso, telas })

  useEffect(() => {
    // Com uma partida parada, a tela dela faria o computador jogar escondido.
    const falta = ABAS.find((x) => x !== aba && !telas.includes(x) && !(x === 'jogar' && lerPartida()))
    if (falta && !foco) return quandoDescansar(() => setGuarda({ de: progresso, telas: [...telas, falta] }), 250)
  }, [foco, aba, telas, progresso])

  // Montar e medir são dois respiros separados, para nenhum dos dois segurar o dedo de quem toca.
  const ultima = telas.at(-1)
  useEffect(() => {
    if (ultima && ultima !== aba) return quandoDescansar(() => medir(ultima), 60)
  }, [ultima, aba])

  return telas
}

/** Perguntar o tamanho faz o navegador calcular a tela escondida. Dos cartões, só os que cabem na primeira vista. */
function medir(aba: Aba) {
  const tela = document.getElementById(aba)
  tela?.querySelector('h1')?.getBoundingClientRect()
  tela
    ?.querySelectorAll(':is(.cartoes, .mosaico, .caminho) > :nth-child(-n + 4) > :first-child')
    .forEach((x, i) => i < 6 && x.getBoundingClientRect())
}
