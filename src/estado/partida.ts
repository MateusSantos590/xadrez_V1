import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { criarJogo, FEN_INICIAL, verificarFim, type Color, type Move } from '../xadrez/regras'
import type { Nivel } from '../xadrez/motor'
import { pensar } from '../xadrez/pensador'
import { gravarJson, lerJson } from './guardar'

/** Tempo mínimo da resposta, para o computador parecer uma pessoa pensando. */
const RESPOSTA_MS = 600

function montar(inicio: string, lances: string[]) {
  const jogo = criarJogo(inicio)
  lances.forEach((l) => jogo.move(l))
  return jogo
}

/** Uma partida contra o computador. Com `esperar`, ele não joga ainda (o aluno está escolhendo as peças). */
export function usePartida(humano: Color, nivel: Nivel, inicio = FEN_INICIAL, lancesIniciais: string[] = [], esperar = false) {
  const [jogo, setJogo] = useState(() => montar(inicio, lancesIniciais))
  // O chess.js altera o próprio objeto; este contador avisa o React que algo mudou.
  const [versao, setVersao] = useState(0)
  const nivelAtual = useRef(nivel)
  useEffect(() => void (nivelAtual.current = nivel), [nivel])

  const visao = useMemo(() => {
    const historico = jogo.history({ verbose: true })
    const l = historico.at(-1)
    return {
      fen: jogo.fen(),
      historico,
      lances: historico.map((x) => x.san),
      ultimo: l ? { de: l.from, para: l.to } : null,
      fim: verificarFim(jogo),
      vez: jogo.turn(),
      xeque: jogo.isCheck(),
    }
    // `versao` não é lida aqui, mas é ela que diz que `jogo` mudou por dentro.
  }, [jogo, versao])

  const mexer = useCallback((f: () => void) => {
    f()
    setVersao((v) => v + 1)
  }, [])

  const pensando = !esperar && !visao.fim && visao.vez !== humano
  useEffect(() => {
    if (!pensando) return
    let valendo = true
    const comeco = performance.now()
    pensar({ tipo: 'jogar', nivel: nivelAtual.current, inicio, lances: visao.lances }).then((san) => {
      const resta = Math.max(0, RESPOSTA_MS - (performance.now() - comeco))
      setTimeout(() => valendo && san && mexer(() => jogo.move(san)), resta)
    })
    return () => void (valendo = false)
  }, [pensando, jogo, inicio, visao.lances, mexer])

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
    /** Retoma a partida de um ponto anterior (contado em meios-lances). */
    voltarPara: (n: number) =>
      mexer(() => {
        while (jogo.history().length > n) jogo.undo()
      }),
    /** Começa do zero, ou retoma uma sequência de lances guardada. */
    nova: (lances: string[] = []) => setJogo(montar(inicio, lances)),
  }
}

const CHAVE = 'xadrez-facil:partida'
export type PartidaSalva = { humano: Color; nivel: Nivel; lances: string[] }

/** Só aceita uma partida que o chess.js consiga refazer lance a lance, e que ainda não acabou. */
export function validarPartida(d: unknown): PartidaSalva | null {
  if (!d || typeof d !== 'object') return null
  const { humano, nivel, lances } = d as Record<string, unknown>
  if (humano !== 'w' && humano !== 'b') return null
  if (nivel !== 'facil' && nivel !== 'medio') return null
  if (!Array.isArray(lances) || lances.length > 600 || !lances.every((l) => typeof l === 'string' && l.length < 12)) return null
  try {
    if (verificarFim(montar(FEN_INICIAL, lances))) return null
  } catch {
    return null
  }
  return { humano, nivel, lances }
}

export const lerPartida = () => validarPartida(lerJson(CHAVE))
export const salvarPartida = (p: PartidaSalva | null) => gravarJson(CHAVE, p)
