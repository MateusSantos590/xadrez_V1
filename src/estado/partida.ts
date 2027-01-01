import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { criarJogo, FEN_INICIAL, verificarFim, type Color, type Move } from '../xadrez/regras'
import { ehNivel, type NivelId } from '../dados/niveis'
import type { Forca, Tropeco } from '../xadrez/motor'
import { pensar } from '../xadrez/pensador'
import { gravarJson, lerJson } from './guardar'

/** Tempo mínimo da resposta, para o computador parecer uma pessoa pensando. */
const RESPOSTA_MS = 600
/** A pausa espera a peça pousar: interromper no meio do movimento assusta. */
const PAUSA_MS = 350

function montar(inicio: string, lances: string[]) {
  const jogo = criarJogo(inicio)
  lances.forEach((l) => jogo.move(l))
  return jogo
}

type Opcoes = {
  humano: Color
  forca: Forca
  inicio?: string
  /** Lances de uma partida guardada. */
  lances?: string[]
  /** O computador ainda não joga: a pessoa está escolhendo o adversário. */
  esperar?: boolean
  /** Conferir cada lance do aluno antes de responder e parar quando ele perde uma peça. */
  conferir?: boolean
}

/** Uma partida contra o computador. */
export function usePartida({ humano, forca, inicio = FEN_INICIAL, lances = [], esperar = false, conferir = false }: Opcoes) {
  const [jogo, setJogo] = useState(() => montar(inicio, lances))
  // O chess.js altera o próprio objeto; este contador avisa o React que algo mudou.
  const [versao, setVersao] = useState(0)
  const [parada, setParada] = useState<{ lances: string[]; tropeco: Tropeco } | null>(null)
  /** Lances da partida no momento em que o aluno disse "manter": ali o professor não pergunta de novo. */
  const [mantidos, setMantidos] = useState<string[] | null>(null)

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

  const tropeco = parada?.lances === visao.lances ? parada.tropeco : null
  const pensando = !esperar && !visao.fim && visao.vez !== humano && !tropeco
  const confere = conferir && visao.lances.length > 0 && mantidos !== visao.lances
  useEffect(() => {
    if (!pensando) return
    let valendo = true
    const comeco = performance.now()
    const depois = (minimo: number, f: () => void) =>
      setTimeout(() => valendo && f(), Math.max(0, minimo - (performance.now() - comeco)))
    const partida = { inicio, lances: visao.lances }
    void (async () => {
      const erro = confere && (await pensar({ tipo: 'conferir', ...partida }))
      if (erro) return depois(PAUSA_MS, () => setParada({ lances: visao.lances, tropeco: erro }))
      if (!valendo) return
      const san = await pensar({ tipo: 'jogar', forca, ...partida })
      if (san) depois(RESPOSTA_MS, () => mexer(() => jogo.move(san)))
    })()
    return () => void (valendo = false)
  }, [pensando, confere, forca, jogo, inicio, visao.lances, mexer])

  return {
    jogo,
    ...visao,
    pensando,
    /** O lance que acabou de ser jogado perde uma peça, e o computador espera a decisão do aluno. */
    tropeco,
    manter: () => {
      setMantidos(visao.lances)
      setParada(null)
    },
    /** A resposta do computador veio depois de um lance que o aluno quis manter. */
    manteve: !!mantidos && mantidos.length === visao.lances.length - 1 && mantidos.every((l, i) => l === visao.lances[i]),
    /** Tira só o lance que está em discussão. */
    tentarDeNovo: () => mexer(() => jogo.undo()),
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
export type PartidaSalva = { humano: Color; nivel: NivelId; lances: string[]; ajudas: number }
/** Como os dois primeiros adversários eram gravados antes de existirem seis. */
const NOMES_ANTIGOS: Record<string, NivelId> = { facil: 'peao', medio: 'torre' }

/** Só aceita uma partida que o chess.js consiga refazer lance a lance, e que ainda não acabou. */
export function validarPartida(d: unknown): PartidaSalva | null {
  if (!d || typeof d !== 'object') return null
  const { humano, nivel: salvo, lances, ajudas } = d as Record<string, unknown>
  const nivel = typeof salvo === 'string' && Object.hasOwn(NOMES_ANTIGOS, salvo) ? NOMES_ANTIGOS[salvo] : salvo
  if (humano !== 'w' && humano !== 'b') return null
  if (!ehNivel(nivel)) return null
  if (!Array.isArray(lances) || lances.length > 600 || !lances.every((l) => typeof l === 'string' && l.length < 12)) return null
  try {
    if (verificarFim(montar(FEN_INICIAL, lances))) return null
  } catch {
    return null
  }
  return { humano, nivel, lances, ajudas: Number.isInteger(ajudas) && (ajudas as number) > 0 ? (ajudas as number) : 0 }
}

export const lerPartida = () => validarPartida(lerJson(CHAVE))
export const salvarPartida = (p: PartidaSalva | null) => gravarJson(CHAVE, p)

let versao = 0
const ouvintes = new Set<() => void>()
/** Troca a partida em andamento por outra, começada em outro lugar do site. Quem usa leva a pessoa até ela. */
export function trocarPartida(p: PartidaSalva) {
  salvarPartida(p)
  versao++
  ouvintes.forEach((f) => f())
}
/** Muda quando a partida é trocada por fora: serve de chave para a tela da partida recomeçar do que está salvo. */
export const useVersaoDaPartida = () =>
  useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      return () => ouvintes.delete(f)
    },
    () => versao,
    () => 0,
  )
