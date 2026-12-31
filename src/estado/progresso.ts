/** Progresso do aluno, guardado só neste navegador (localStorage). */
import { useSyncExternalStore } from 'react'
import { EXERCICIOS } from '../dados/exercicios'
import { LICOES } from '../dados/licoes'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { REVISAO } from '../dados/revisao'
import { gravarJson, lerJson } from './guardar'

export type Revisao = { caixa: number; proxima: number }
export type Progresso = {
  pecas: string[]
  licoes: string[]
  exercicios: string[]
  revisao: Record<string, Revisao>
}

export const CHAVE = 'xadrez-facil:v1'
const VAZIO: Progresso = { pecas: [], licoes: [], exercicios: [], revisao: {} }

const DIA = 86_400_000
/** Quanto tempo cada caixa espera até o cartão voltar: amanhã, 3 dias, 1 semana, 1 mês. */
const ESPERA = [0, DIA, 3 * DIA, 7 * DIA, 30 * DIA]

const ATIVIDADES = [
  ['pecas', [...PECAS_LICOES, ...ESPECIAIS].map((l) => ({ id: l.id, nome: l.nome }))],
  ['licoes', LICOES.map((l) => ({ id: l.id, nome: l.titulo }))],
  ['exercicios', EXERCICIOS.map((e) => ({ id: e.id, nome: e.titulo }))],
] as const

/**
 * Aceita qualquer coisa que esteja salva e devolve só o que o site conhece. Percorre as próprias
 * atividades, e não o que foi lido: nome estranho, repetido ou em excesso nem chega a entrar.
 */
export function interpretar(dados: unknown): Progresso {
  const d = (dados && typeof dados === 'object' ? dados : {}) as Record<string, unknown>
  const p: Progresso = { ...VAZIO, revisao: {} }
  for (const [tipo, itens] of ATIVIDADES) {
    const salvos = d[tipo]
    if (Array.isArray(salvos)) p[tipo] = itens.map((i) => i.id).filter((id) => salvos.includes(id))
  }
  const cartoes = (d.revisao && typeof d.revisao === 'object' ? d.revisao : {}) as Record<string, Partial<Revisao> | null>
  for (const { id } of REVISAO) {
    const { caixa, proxima } = (Object.hasOwn(cartoes, id) && cartoes[id]) || {}
    if (Number.isInteger(caixa) && caixa! >= 0 && caixa! < ESPERA.length && Number.isFinite(proxima))
      p.revisao[id] = { caixa: caixa!, proxima: proxima! }
  }
  return p
}

const ler = () => interpretar(lerJson(CHAVE))

let atual = typeof window === 'undefined' ? VAZIO : ler()
const ouvintes = new Set<() => void>()

function salvar(novo: Progresso) {
  atual = novo
  gravarJson(CHAVE, novo)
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

/** Acertou de primeira: o cartão demora mais para voltar. Errou: volta para o começo. */
export function proximaRevisao(anterior: Revisao | undefined, acertou: boolean, agora: number): Revisao {
  const caixa = acertou ? Math.min((anterior?.caixa ?? 0) + 1, ESPERA.length - 1) : 0
  return { caixa, proxima: agora + ESPERA[caixa] }
}

export function registrarRevisao(id: string, acertou: boolean, agora = Date.now()) {
  salvar({ ...atual, revisao: { ...atual.revisao, [id]: proximaRevisao(atual.revisao[id], acertou, agora) } })
}

/** O mesmo, só de uma aba. */
export function resumoDe(p: Progresso, tipo: 'pecas' | 'licoes' | 'exercicios') {
  const itens = ATIVIDADES.find(([t]) => t === tipo)![1]
  return { feitas: itens.filter((i) => p[tipo].includes(i.id)).length, total: itens.length }
}

/** Quantas atividades existem e quantas já foram feitas, no site todo. */
export function resumo(p: Progresso) {
  let feitas = 0
  let total = 0
  for (const [tipo, itens] of ATIVIDADES) {
    total += itens.length
    feitas += itens.filter((i) => p[tipo].includes(i.id)).length
  }
  return { feitas, total, porcento: Math.round((100 * feitas) / total) }
}

/** Próxima atividade por fazer, na ordem do site; null quando tudo foi feito. */
export function proximaAtividade(p: Progresso) {
  for (const [secao, itens] of ATIVIDADES) {
    const item = itens.find((i) => !p[secao].includes(i.id))
    if (item) return { secao, nome: item.nome }
  }
  return null
}
