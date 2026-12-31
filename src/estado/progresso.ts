/** Progresso do aluno, guardado só neste navegador (localStorage). */
import { useSyncExternalStore } from 'react'
import { EXERCICIOS } from '../dados/exercicios'
import { LICOES } from '../dados/licoes'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'

export type Revisao = { caixa: number; proxima: number }
export type Progresso = {
  pecas: string[]
  licoes: string[]
  exercicios: string[]
  revisao: Record<string, Revisao>
}

export const CHAVE = 'xadrez-facil:v1'
const VAZIO: Progresso = { pecas: [], licoes: [], exercicios: [], revisao: {} }

const listaDeTextos = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])

function revisaoValida(v: unknown): Record<string, Revisao> {
  if (!v || typeof v !== 'object') return {}
  return Object.fromEntries(
    Object.entries(v).filter(([, r]) => r && Number.isInteger(r.caixa) && Number.isFinite(r.proxima)),
  ) as Record<string, Revisao>
}

/** Aceita qualquer coisa que esteja salva; o que não fizer sentido é ignorado. */
export function interpretar(texto: string | null): Progresso {
  try {
    const d = JSON.parse(texto ?? '{}') ?? {}
    return {
      pecas: listaDeTextos(d.pecas),
      licoes: listaDeTextos(d.licoes),
      exercicios: listaDeTextos(d.exercicios),
      revisao: revisaoValida(d.revisao),
    }
  } catch {
    return VAZIO
  }
}

function ler(): Progresso {
  try {
    return interpretar(localStorage.getItem(CHAVE))
  } catch {
    return VAZIO // navegador sem armazenamento: o site funciona, só não lembra
  }
}

let atual = typeof window === 'undefined' ? VAZIO : ler()
const ouvintes = new Set<() => void>()

function salvar(novo: Progresso) {
  atual = novo
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo))
  } catch {
    /* modo privado ou espaço cheio: segue só na memória */
  }
  ouvintes.forEach((f) => f())
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== CHAVE && e.key !== null) return
    atual = ler()
    ouvintes.forEach((f) => f())
  })

export const useProgresso = () =>
  useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      return () => ouvintes.delete(f)
    },
    () => atual,
  )

export function concluir(tipo: 'pecas' | 'licoes' | 'exercicios', id: string) {
  if (!atual[tipo].includes(id)) salvar({ ...atual, [tipo]: [...atual[tipo], id] })
}

export const apagarProgresso = () => salvar(VAZIO)

const DIA = 86_400_000
/** Quanto tempo cada caixa espera até o cartão voltar: amanhã, 3 dias, 1 semana, 1 mês. */
const ESPERA = [0, DIA, 3 * DIA, 7 * DIA, 30 * DIA]

/** Acertou de primeira: o cartão demora mais para voltar. Errou: volta para o começo. */
export function proximaRevisao(anterior: Revisao | undefined, acertou: boolean, agora: number): Revisao {
  const caixa = acertou ? Math.min((anterior?.caixa ?? 0) + 1, ESPERA.length - 1) : 0
  return { caixa, proxima: agora + ESPERA[caixa] }
}

export function registrarRevisao(id: string, acertou: boolean, agora = Date.now()) {
  salvar({ ...atual, revisao: { ...atual.revisao, [id]: proximaRevisao(atual.revisao[id], acertou, agora) } })
}

const TOTAIS = [
  ['pecas', [...PECAS_LICOES, ...ESPECIAIS]],
  ['licoes', LICOES],
  ['exercicios', EXERCICIOS],
] as const

/** Quantas atividades existem e quantas já foram feitas, no site todo. */
export function resumo(p: Progresso) {
  let feitas = 0
  let total = 0
  for (const [tipo, itens] of TOTAIS) {
    total += itens.length
    feitas += itens.filter((i) => p[tipo].includes(i.id)).length
  }
  return { feitas, total, porcento: Math.round((100 * feitas) / total) }
}
