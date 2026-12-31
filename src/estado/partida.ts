import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { criarJogo, FEN_INICIAL, verificarFim, type Color, type Move } from '../xadrez/regras'
import { escolherLance, type Nivel } from '../xadrez/motor'

/** Tempo mínimo da resposta, para o computador parecer uma pessoa pensando. */
const RESPOSTA_MS = 600

/** Uma partida contra o computador. O estado vive só na memória. */
export function usePartida(humano: Color, nivel: Nivel, fenInicial = FEN_INICIAL) {
  const [jogo, setJogo] = useState(() => criarJogo(fenInicial))
  // O chess.js altera o próprio objeto; este contador avisa o React que algo mudou.
  const [versao, setVersao] = useState(0)
  const nivelAtual = useRef(nivel)
  nivelAtual.current = nivel

  const visao = useMemo(() => {
    const historico = jogo.history({ verbose: true })
    const l = historico.at(-1)
    return {
      fen: jogo.fen(),
      historico,
      ultimo: l ? { de: l.from, para: l.to } : null,
      fim: verificarFim(jogo),
      vez: jogo.turn(),
      xeque: jogo.isCheck(),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jogo, versao])

  const mexer = useCallback(
    (f: () => void) => {
      f()
      setVersao((v) => v + 1)
    },
    [],
  )

  const pensando = !visao.fim && visao.vez !== humano
  useEffect(() => {
    if (!pensando) return
    let t = setTimeout(() => {
      const inicio = performance.now()
      const san = escolherLance(jogo, nivelAtual.current)
      const resta = Math.max(0, RESPOSTA_MS - 260 - (performance.now() - inicio))
      t = setTimeout(() => san && mexer(() => jogo.move(san)), resta)
    }, 260) // deixa a animação do lance do aluno terminar antes de ocupar o processador
    return () => clearTimeout(t)
  }, [pensando, jogo, versao, mexer])

  return {
    jogo,
    ...visao,
    pensando,
    jogar: (l: Move) => mexer(() => jogo.move({ from: l.from, to: l.to, promotion: l.promotion })),
    /** Volta até a última vez do aluno: o lance dele e, se houve, a resposta. */
    desfazer: () =>
      mexer(() => {
        jogo.undo()
        if (jogo.turn() !== humano) jogo.undo()
      }),
    podeDesfazer: visao.historico.some((l) => l.color === humano),
    nova: () => setJogo(criarJogo(fenInicial)),
  }
}
