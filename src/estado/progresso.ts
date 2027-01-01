/** Progresso do aluno, guardado só neste navegador (localStorage). */
import { useSyncExternalStore } from 'react'
import { EXERCICIOS, TEMAS } from '../dados/exercicios'
import { LICOES } from '../dados/licoes'
import { NIVEIS, ehNivel, type NivelId } from '../dados/niveis'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { REVISAO, type Cartao } from '../dados/revisao'
import { gravarJson, lerJson } from './guardar'

export type Revisao = { caixa: number; proxima: number }
export type Progresso = {
  pecas: string[]
  licoes: string[]
  exercicios: string[]
  /** A primeira partida e os adversários já vencidos. */
  jogos: string[]
  /** Melhor vitória contra cada adversário, de 1 a 3 coroas. */
  coroas: Partial<Record<NivelId, number>>
  revisao: Record<string, Revisao>
  /** Dias em que houve alguma atividade, no formato 2027-01-31. */
  dias: string[]
  /** Tela em que a pessoa parou no meio de uma lição. */
  parada: { licao: string; tela: number } | null
}
/** O que se conclui: também é o nome do campo em que fica guardado. */
type Tipo = 'pecas' | 'licoes' | 'exercicios' | 'jogos'

export const CHAVE = 'xadrez-facil:v1'
const VAZIO: Progresso = {
  pecas: [],
  licoes: [],
  exercicios: [],
  jogos: [],
  coroas: {},
  revisao: {},
  dias: [],
  parada: null,
}

const DIA = 86_400_000
const DIAS_GUARDADOS = 60
/** Quanto tempo cada caixa espera até o cartão voltar: amanhã, 3 dias, 1 semana, 1 mês. */
const ESPERA = [0, DIA, 3 * DIA, 7 * DIA, 30 * DIA]

const nomear = (lista: { id: string; nome?: string; titulo?: string }[]) =>
  lista.map((x) => ({ id: x.id, nome: x.nome ?? x.titulo! }))

/**
 * O caminho de quem começa do zero, na ordem em que o site sugere. A primeira partida vem logo depois das
 * lições: é para jogar que a pessoa está aqui. Os lances especiais, que aparecem menos, ficam para depois dela.
 */
export type Etapa = {
  nome: string
  texto: string
  tipo: Tipo
  secao: 'pecas' | 'licoes' | 'exercicios' | 'jogar'
  itens: { id: string; nome: string }[]
}
export const CAMINHO: Etapa[] = [
  { nome: 'As seis peças', texto: 'Como cada uma anda e captura', tipo: 'pecas', secao: 'pecas', itens: nomear(PECAS_LICOES) },
  {
    nome: 'As regras do jogo',
    texto: 'Do tabuleiro aos primeiros lances',
    tipo: 'licoes',
    secao: 'licoes',
    itens: nomear(LICOES),
  },
  {
    nome: 'A primeira partida',
    texto: 'Contra o computador, com dicas',
    tipo: 'jogos',
    secao: 'jogar',
    itens: [{ id: 'primeira-partida', nome: 'Sua primeira partida' }],
  },
  {
    nome: 'Três lances especiais',
    texto: 'Os que fogem da regra de cada peça',
    tipo: 'pecas',
    secao: 'pecas',
    itens: nomear(ESPECIAIS),
  },
  {
    nome: 'Exercícios',
    texto: 'Oito temas, do mais fácil ao mais difícil',
    tipo: 'exercicios',
    secao: 'exercicios',
    itens: nomear(EXERCICIOS),
  },
  {
    nome: 'Seis adversários',
    texto: 'Vença do Peãozinho ao Rei Otto',
    tipo: 'jogos',
    secao: 'jogar',
    itens: nomear(NIVEIS),
  },
]
const itensDe = (tipo: Tipo) => CAMINHO.filter((e) => e.tipo === tipo).flatMap((e) => e.itens)

/**
 * Aceita qualquer coisa que esteja salva e devolve só o que o site conhece. Percorre as próprias
 * atividades, e não o que foi lido: nome estranho, repetido ou em excesso nem chega a entrar.
 */
export function interpretar(dados: unknown): Progresso {
  const d = (dados && typeof dados === 'object' ? dados : {}) as Record<string, unknown>
  const p: Progresso = { ...VAZIO, coroas: {}, revisao: {} }
  const coroas = (d.coroas && typeof d.coroas === 'object' ? d.coroas : {}) as Record<string, unknown>
  for (const { id } of NIVEIS)
    if (Object.hasOwn(coroas, id) && [1, 2, 3].includes(coroas[id] as number)) p.coroas[id] = coroas[id] as number
  for (const tipo of ['pecas', 'licoes', 'exercicios', 'jogos'] as const) {
    const salvos = d[tipo]
    if (Array.isArray(salvos))
      p[tipo] = itensDe(tipo)
        .map((i) => i.id)
        // "rei" é uma peça em `pecas` e um adversário em `jogos`: só no segundo caso quem manda é a coroa.
        .filter((id) => (tipo === 'jogos' && ehNivel(id) ? !!p.coroas[id] : salvos.includes(id)))
  }
  if (Array.isArray(d.dias))
    p.dias = [...new Set(d.dias.filter((x): x is string => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x)))]
      .sort()
      .slice(-DIAS_GUARDADOS)
  const { licao, tela } = (d.parada && typeof d.parada === 'object' ? d.parada : {}) as Record<string, unknown>
  const passos = LICOES.find((l) => l.id === licao)?.passos.length ?? 0
  if (Number.isInteger(tela) && (tela as number) > 0 && (tela as number) < passos)
    p.parada = { licao: licao as string, tela: tela as number }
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
    () => VAZIO,
  )

/** Data no relógio da pessoa: à meia-noite dela, o dia vira. */
const diaDe = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Salva algo que a pessoa fez. Refazer uma atividade também conta como dia praticado. */
function registrar(parte: Partial<Progresso>, agora = Date.now()) {
  const dias = [...new Set([...atual.dias, diaDe(new Date(agora))])].sort().slice(-DIAS_GUARDADOS)
  salvar(agendar({ ...atual, ...parte, dias }, atual, agora))
}

/**
 * O que a pessoa acabou de aprender volta na revisão no dia seguinte. Perguntar na mesma hora só testa o que
 * ainda está na tela; depois de uma noite, ela precisa buscar na memória.
 */
export function agendar(novo: Progresso, antes: Progresso, agora: number): Progresso {
  const chegaram = REVISAO.filter((c) => conhece(novo, c) && !conhece(antes, c)).map((c) => [
    c.id,
    { caixa: 0, proxima: agora + DIA },
  ])
  return chegaram.length ? { ...novo, revisao: { ...Object.fromEntries(chegaram), ...novo.revisao } } : novo
}

export function concluir(tipo: Tipo, id: string) {
  registrar({
    [tipo]: atual[tipo].includes(id) ? atual[tipo] : [...atual[tipo], id],
    ...(tipo === 'licoes' && atual.parada?.licao === id && { parada: null }),
  })
}

/** Vitória contra um adversário. Só a melhor fica: jogar de novo nunca tira coroa. */
export function vencer(nivel: NivelId, coroas: number) {
  registrar({
    jogos: atual.jogos.includes(nivel) ? atual.jogos : [...atual.jogos, nivel],
    coroas: { ...atual.coroas, [nivel]: Math.max(coroas, atual.coroas[nivel] ?? 0) },
  })
}

/** O adversário da vez: o primeiro que ainda não foi vencido, ou o último, quando todos já foram. */
export const proximoNivel = (p: Progresso): NivelId => (NIVEIS.find((n) => !p.coroas[n.id]) ?? NIVEIS.at(-1)!).id

export const lembrarTela = (licao: string, tela: number) => salvar({ ...atual, parada: tela ? { licao, tela } : null })

/** Os últimos sete dias, do mais antigo até hoje. */
export function ultimosDias(p: Progresso, agora = Date.now()) {
  return [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const d = new Date(agora)
    d.setDate(d.getDate() - n)
    return { dia: diaDe(d), nome: d.toLocaleDateString('pt-BR', { weekday: 'long' }), praticou: p.dias.includes(diaDe(d)) }
  })
}

export const apagarProgresso = () => salvar(VAZIO)

/** Acertou de primeira: o cartão demora mais para voltar. Errou: volta para o começo. */
export function proximaRevisao(anterior: Revisao | undefined, acertou: boolean, agora: number): Revisao {
  const caixa = acertou ? Math.min((anterior?.caixa ?? 0) + 1, ESPERA.length - 1) : 0
  return { caixa, proxima: agora + ESPERA[caixa] }
}

export function registrarRevisao(id: string, acertou: boolean, agora = Date.now()) {
  registrar({ revisao: { ...atual.revisao, [id]: proximaRevisao(atual.revisao[id], acertou, agora) } }, agora)
}

/** A pessoa já viu este cartão, ou já aprendeu o que ele cobra. */
function conhece(p: Progresso, c: Cartao) {
  if (p.revisao[c.id]) return true
  if (c.tema) return !!TEMAS.find((t) => t.id === c.tema)?.exercicios.some((e) => p.exercicios.includes(e.id))
  return p.pecas.includes(c.depoisDe!) || p.licoes.includes(c.depoisDe!)
}

/** Para quem quer praticar sem nada vencido: primeiro o que já conhece, do visto há mais tempo ao mais recente. */
export const paraPraticar = (p: Progresso): Cartao[] =>
  [...REVISAO].sort(
    (a, b) => Number(conhece(p, b)) - Number(conhece(p, a)) || (p.revisao[a.id]?.proxima ?? 0) - (p.revisao[b.id]?.proxima ?? 0),
  )

/** Cartões que já podem voltar. Só entra o que a pessoa aprendeu: revisão não cobra assunto novo. */
export function paraRevisar(p: Progresso, agora = Date.now()): Cartao[] {
  return REVISAO.filter((c) => conhece(p, c) && (p.revisao[c.id]?.proxima ?? 0) <= agora).sort(
    (a, b) => Number(!!b.tema) - Number(!!a.tema),
  )
}

/** Quantas atividades existem e quantas já foram feitas, no site todo. */
export function resumo(p: Progresso) {
  let feitas = 0
  let total = 0
  for (const { tipo, itens } of CAMINHO) {
    total += itens.length
    feitas += itens.filter((i) => p[tipo].includes(i.id)).length
  }
  return { feitas, total, porcento: Math.round((100 * feitas) / total) }
}

/** Próxima atividade por fazer, na ordem do caminho; null quando tudo foi feito. */
export function proximaAtividade(p: Progresso) {
  for (const { tipo, secao, itens } of CAMINHO) {
    const item = itens.find((i) => !p[tipo].includes(i.id))
    if (!item) continue
    const adversario = secao === 'jogar' && ehNivel(item.id)
    return {
      secao,
      id: item.id,
      nome: adversario ? `Partida contra ${item.nome}` : item.nome,
      endereco: secao !== 'jogar' || adversario ? `#${secao}/${item.id}` : '#jogar',
    }
  }
  return null
}
