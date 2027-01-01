/** Progresso do aluno, guardado só neste navegador (localStorage). */
import { useSyncExternalStore } from 'react'
import { LICOES } from '../dados/licoes'
import { NIVEIS, ehNivel, type NivelId } from '../dados/niveis'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { ABERTURAS, FINAIS } from '../dados/praticas'
import { REVISAO, type Cartao } from '../dados/revisao'
import { DIFICULDADES, IDS_DE_EXERCICIOS, TEMAS, type Dificuldade } from '../dados/temas'
import { gravarJson, lerJson } from './guardar'

export type Revisao = { caixa: number; proxima: number }
export type Progresso = {
  pecas: string[]
  licoes: string[]
  exercicios: string[]
  /** Aberturas repetidas de memória até o fim. */
  aberturas: string[]
  /** Aberturas em que a pessoa já respondeu a todas as saídas do roteiro. */
  saidas: string[]
  /** Finais ganhos (ou empatados, quando era esse o pedido) contra o computador. */
  finais: string[]
  /** A primeira partida e os adversários já vencidos. */
  jogos: string[]
  /** Melhor vitória contra cada adversário, de 1 a 3 coroas. */
  coroas: Partial<Record<NivelId, number>>
  revisao: Record<string, Revisao>
  /** Dias em que houve alguma atividade, no formato 2027-01-31. */
  dias: string[]
  /** Tela em que a pessoa parou no meio de uma lição. */
  parada: { licao: string; tela: number } | null
  treino: Treino
}
export type Treino = {
  /** De 0 a 99. A dezena é o degrau de dificuldade das próximas posições. */
  forca: number
  /** O último dia em que o treino do dia foi até o fim. */
  dia: string | null
  /** Posições já usadas, para não repetir. */
  vistos: string[]
}
/** O que se conclui: também é o nome do campo em que fica guardado. */
type Tipo = 'pecas' | 'licoes' | 'exercicios' | 'aberturas' | 'saidas' | 'finais' | 'jogos'

export const CHAVE = 'xadrez-facil:v1'
const VAZIO: Progresso = {
  pecas: [],
  licoes: [],
  exercicios: [],
  aberturas: [],
  saidas: [],
  finais: [],
  jogos: [],
  coroas: {},
  revisao: {},
  dias: [],
  parada: null,
  treino: { forca: 0, dia: null, vistos: [] },
}

const DIA = 86_400_000
const DIAS_GUARDADOS = 60
/** Quanto tempo cada caixa espera até o cartão voltar: amanhã, 3 dias, 1 semana, 1 mês. */
const ESPERA = [0, DIA, 3 * DIA, 7 * DIA, 30 * DIA]

/** Uma parada do caminho. Nos exercícios, é uma série inteira: `ids` diz quais exercícios ela tem. */
export type Parada = { id: string; nome: string; tipo: Exclude<Tipo, 'saidas'>; endereco: string; ids: string[] }
export type Etapa = {
  nome: string
  texto: string
  /** A aba onde a etapa acontece: dá a cor e o desenho dela. */
  secao: 'pecas' | 'licoes' | 'exercicios' | 'jogar'
  itens: Parada[]
}

const simples = (tipo: Parada['tipo'], secao: string, lista: { id: string; nome?: string; titulo?: string }[]): Parada[] =>
  lista.map((x) => ({ id: x.id, nome: x.nome ?? x.titulo!, tipo, endereco: `#${secao}/${x.id}`, ids: [x.id] }))
const series = (dificuldade: Dificuldade, ...temas: string[]): Parada[] =>
  temas.map((id) => {
    const t = TEMAS.find((x) => x.id === id)!
    const d = DIFICULDADES.find((x) => x.id === dificuldade)!
    return {
      id: `${id}-${dificuldade}`,
      nome: dificuldade === 'facil' ? t.nome : `${t.nome}, ${d.nome.toLowerCase()}`,
      tipo: 'exercicios',
      endereco: `#exercicios/${id}`,
      ids: t.series[dificuldade],
    }
  })
const escolher = <T extends { id: string }>(lista: T[], ...quais: string[]) => quais.map((id) => lista.find((x) => x.id === id)!)

/**
 * O caminho de quem começa do zero, na ordem em que o site sugere. Cada assunto novo vem acompanhado de um lugar
 * para usar: depois de treinar, um adversário da mesma altura. Só uma parte dos exercícios entra aqui. O resto fica
 * na aba Exercícios, para quem quiser mais.
 */
export const CAMINHO: Etapa[] = [
  {
    nome: 'As seis peças',
    texto: 'Como cada uma anda e captura',
    secao: 'pecas',
    itens: simples('pecas', 'pecas', PECAS_LICOES),
  },
  {
    nome: 'As regras do jogo',
    texto: 'Do tabuleiro aos primeiros lances',
    secao: 'licoes',
    itens: simples('licoes', 'licoes', LICOES),
  },
  {
    nome: 'A primeira partida',
    texto: 'Contra o computador, com dicas',
    secao: 'jogar',
    itens: [
      { id: 'primeira-partida', nome: 'Sua primeira partida', tipo: 'jogos', endereco: '#jogar', ids: ['primeira-partida'] },
    ],
  },
  {
    nome: 'Três lances especiais',
    texto: 'Os que fogem da regra de cada peça',
    secao: 'pecas',
    itens: simples('pecas', 'pecas', ESPECIAIS),
  },
  {
    nome: 'Os golpes que decidem',
    texto: 'Capturar, escapar e dar o primeiro mate',
    secao: 'exercicios',
    itens: series('facil', 'capturas', 'defesa', 'mate-1', 'beijo', 'duplo'),
  },
  {
    nome: 'Adversários iniciantes',
    texto: 'Use os golpes em uma partida inteira',
    secao: 'jogar',
    itens: simples('jogos', 'jogar', NIVEIS.slice(0, 2)),
  },
  {
    nome: 'Suas primeiras aberturas',
    texto: 'Uma com as brancas, duas com as pretas',
    secao: 'exercicios',
    itens: [
      ...series('facil', 'abertura'),
      ...simples('aberturas', 'exercicios', escolher(ABERTURAS, 'italiana', 'peao-do-rei', 'dama-recusado')),
    ],
  },
  {
    nome: 'Ganhar peças',
    texto: 'Cravada, espeto e outros golpes',
    secao: 'exercicios',
    itens: series('facil', 'cravada', 'espeto', 'descoberto', 'ultima', 'mate-2'),
  },
  {
    nome: 'Terminar a partida',
    texto: 'Transforme a vantagem em xeque-mate',
    secao: 'exercicios',
    itens: [
      ...simples('finais', 'exercicios', escolher(FINAIS, 'final-torres', 'final-dama', 'final-torre')),
      ...series('facil', 'promocao'),
    ],
  },
  {
    nome: 'Adversários intermediários',
    texto: 'Eles castigam peça solta',
    secao: 'jogar',
    itens: simples('jogos', 'jogar', NIVEIS.slice(2, 4)),
  },
  {
    nome: 'Golpes em dois tempos',
    texto: 'Prepare no primeiro lance, ganhe no segundo',
    secao: 'exercicios',
    itens: [...series('facil', 'defensor', 'desvio', 'presa', 'sacrificio'), ...series('medio', 'duplo', 'mate-1', 'capturas')],
  },
  {
    nome: 'Adversários avançados',
    texto: 'Dama Aurora e Rei Otto',
    secao: 'jogar',
    itens: simples('jogos', 'jogar', NIVEIS.slice(4)),
  },
]

export const estaFeita = (p: Progresso, x: Parada) => x.ids.every((id) => p[x.tipo].includes(id))

/** Onde a parada abre: numa série, no primeiro exercício que falta. Série pronta abre a página do tema. */
export function aondeIr(p: Progresso, x: Parada) {
  const falta = x.tipo === 'exercicios' && x.ids.find((id) => !p.exercicios.includes(id))
  return falta ? `#exercicios/${falta}` : x.endereco
}

const ids = (lista: readonly { id: string }[]) => lista.map((x) => x.id)
/** Tudo o que existe para concluir, inclusive o que não está no caminho. */
const EXISTE: Record<Tipo, string[]> = {
  pecas: [...ids(PECAS_LICOES), ...ids(ESPECIAIS)],
  licoes: ids(LICOES),
  exercicios: IDS_DE_EXERCICIOS,
  aberturas: ids(ABERTURAS),
  saidas: ids(ABERTURAS),
  finais: ids(FINAIS),
  jogos: ['primeira-partida', ...ids(NIVEIS)],
}

export const DEGRAUS = 10
export const POR_DEGRAU = 24
const MISTO = Array.from({ length: DEGRAUS * POR_DEGRAU }, (_, i) => `misto-${Math.floor(i / POR_DEGRAU)}-${i % POR_DEGRAU}`)
/** O que pode voltar na revisão: os cartões prontos e qualquer exercício em que a pessoa errou. */
const REVISAVEIS = [...ids(REVISAO), ...IDS_DE_EXERCICIOS, ...MISTO]

/**
 * Aceita qualquer coisa que esteja salva e devolve só o que o site conhece. Percorre as próprias
 * atividades, e não o que foi lido: nome estranho, repetido ou em excesso nem chega a entrar.
 */
export function interpretar(dados: unknown): Progresso {
  const d = (dados && typeof dados === 'object' ? dados : {}) as Record<string, unknown>
  const p: Progresso = { ...VAZIO, coroas: {}, revisao: {}, treino: { ...VAZIO.treino } }
  const coroas = (d.coroas && typeof d.coroas === 'object' ? d.coroas : {}) as Record<string, unknown>
  for (const { id } of NIVEIS)
    if (Object.hasOwn(coroas, id) && [1, 2, 3].includes(coroas[id] as number)) p.coroas[id] = coroas[id] as number
  for (const tipo of Object.keys(EXISTE) as Tipo[]) {
    const salvos = d[tipo]
    if (Array.isArray(salvos))
      // "rei" é uma peça em `pecas` e um adversário em `jogos`: só no segundo caso quem manda é a coroa.
      p[tipo] = EXISTE[tipo].filter((id) => (tipo === 'jogos' && ehNivel(id) ? !!p.coroas[id] : salvos.includes(id)))
  }
  const ehDia = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x)
  if (Array.isArray(d.dias)) p.dias = [...new Set(d.dias.filter(ehDia))].sort().slice(-DIAS_GUARDADOS)
  const { licao, tela } = (d.parada && typeof d.parada === 'object' ? d.parada : {}) as Record<string, unknown>
  const passos = LICOES.find((l) => l.id === licao)?.passos.length ?? 0
  if (Number.isInteger(tela) && (tela as number) > 0 && (tela as number) < passos)
    p.parada = { licao: licao as string, tela: tela as number }
  const { forca, dia, vistos } = (d.treino && typeof d.treino === 'object' ? d.treino : {}) as Record<string, unknown>
  if (Number.isInteger(forca) && (forca as number) >= 0 && (forca as number) < 100) p.treino.forca = forca as number
  if (ehDia(dia)) p.treino.dia = dia
  if (Array.isArray(vistos)) p.treino.vistos = MISTO.filter((id) => vistos.includes(id))
  const cartoes = (d.revisao && typeof d.revisao === 'object' ? d.revisao : {}) as Record<string, Partial<Revisao> | null>
  for (const id of REVISAVEIS) {
    const { caixa, proxima } = (Object.hasOwn(cartoes, id) && cartoes[id]) || {}
    if (Number.isInteger(caixa) && caixa! >= 0 && caixa! < ESPERA.length && Number.isFinite(proxima))
      p.revisao[id] = { caixa: caixa!, proxima: proxima! }
  }
  return p
}

const ler = () => interpretar(lerJson(CHAVE))

let atual = typeof window === 'undefined' ? VAZIO : ler()
const ouvintes = new Set<() => void>()

function trocar(novo: Progresso) {
  atual = novo
  ouvintes.forEach((f) => f())
}

function salvar(novo: Progresso) {
  gravarJson(CHAVE, novo)
  trocar(novo)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === CHAVE || e.key === null) trocar(ler())
  })
  // Quem deixa o site aberto e volta no dia seguinte encontra a revisão e o treino de hoje, e não os de ontem.
  let saiu = 0
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saiu = Date.now()
    else if (Date.now() - saiu > 10 * 60_000) trocar({ ...atual })
  })
}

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

/** Escritos aqui porque pedir ao navegador carregaria o calendário inteiro dele, o que pesa na abertura em celular fraco. */
const SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']

/** Os últimos sete dias, do mais antigo até hoje. */
export function ultimosDias(p: Progresso, agora = Date.now()) {
  return [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const d = new Date(agora)
    d.setDate(d.getDate() - n)
    return { dia: diaDe(d), nome: SEMANA[d.getDay()], praticou: p.dias.includes(diaDe(d)) }
  })
}

export const apagarProgresso = () => salvar(VAZIO)

/** Acertou de primeira: o cartão demora mais para voltar. Errou: volta para o começo. */
export function proximaRevisao(anterior: Revisao | undefined, acertou: boolean, agora: number): Revisao {
  const caixa = acertou ? Math.min((anterior?.caixa ?? 0) + 1, ESPERA.length - 1) : 0
  return { caixa, proxima: agora + ESPERA[caixa] }
}

export function registrarRevisao(id: string, acertou: boolean, agora = Date.now()) {
  const nova = proximaRevisao(atual.revisao[id], acertou, agora)
  const revisao = { ...atual.revisao, [id]: nova }
  // O exercício errado sai da fila quando já foi acertado o bastante. Os cartões prontos continuam voltando.
  if (nova.caixa === ESPERA.length - 1 && !REVISAO.some((c) => c.id === id)) delete revisao[id]
  registrar({ revisao }, agora)
}

/** Errou um exercício: ele volta amanhã. Quem já está na fila não perde o lugar. */
export function lembrarErro(id: string, agora = Date.now()) {
  if (!atual.revisao[id]) registrar({ revisao: { ...atual.revisao, [id]: { caixa: 0, proxima: agora + DIA } } }, agora)
}

/** A pessoa já viu este cartão, ou já aprendeu o que ele cobra. */
function conhece(p: Progresso, c: Cartao) {
  if (p.revisao[c.id]) return true
  const tema = c.tema && TEMAS.find((t) => t.id === c.tema)
  if (tema) return DIFICULDADES.some((d) => tema.series[d.id].some((id) => p.exercicios.includes(id)))
  return p.pecas.includes(c.depoisDe!) || p.licoes.includes(c.depoisDe!)
}

/** Para quem quer praticar sem nada vencido: primeiro o que já conhece, do visto há mais tempo ao mais recente. */
export const paraPraticar = (p: Progresso): string[] =>
  [...REVISAO]
    .sort(
      (a, b) =>
        Number(conhece(p, b)) - Number(conhece(p, a)) || (p.revisao[a.id]?.proxima ?? 0) - (p.revisao[b.id]?.proxima ?? 0),
    )
    .map((c) => c.id)

/**
 * O que já pode voltar: primeiro os exercícios errados, depois os cartões. Só entra o que a pessoa aprendeu:
 * revisão não cobra assunto novo.
 */
export function paraRevisar(p: Progresso, agora = Date.now()): string[] {
  const prontos = new Set(ids(REVISAO))
  const errados = Object.keys(p.revisao).filter((id) => !prontos.has(id) && p.revisao[id].proxima <= agora)
  const cartoes = REVISAO.filter((c) => conhece(p, c) && (p.revisao[c.id]?.proxima ?? 0) <= agora).sort(
    (a, b) => Number(!!b.tema) - Number(!!a.tema),
  )
  return [...errados, ...ids(cartoes)]
}

/** O que cada resposta muda na dificuldade do treino. Acertando pouco mais da metade, ela fica onde está. */
const SOBE = 5
const DESCE = 6
export const degrauDe = (t: Treino) => Math.floor(t.forca / 10)
export const hoje = (agora = Date.now()) => diaDe(new Date(agora))

/** As posições de uma sessão de treino: a maioria no degrau da pessoa, uma mais fácil para começar e uma mais difícil. */
export function sortearTreino(t: Treino, quantas: number, acaso: () => number = Math.random): string[] {
  const d = degrauDe(t)
  const degraus = Array.from({ length: quantas }, (_, i) =>
    Math.min(DEGRAUS - 1, Math.max(0, i === 0 ? d - 1 : i === quantas - 1 ? d + 1 : d)),
  )
  const escolhidos: string[] = []
  for (const degrau of degraus) {
    const todos = MISTO.slice(degrau * POR_DEGRAU, (degrau + 1) * POR_DEGRAU).filter((id) => !escolhidos.includes(id))
    const novos = todos.filter((id) => !t.vistos.includes(id))
    const fila = novos.length ? novos : todos
    escolhidos.push(fila[Math.floor(acaso() * fila.length)])
  }
  return escolhidos
}

export function depoisDoTreino(t: Treino, id: string, limpo: boolean): Treino {
  return {
    ...t,
    forca: Math.max(0, Math.min(99, t.forca + (limpo ? SOBE : -DESCE))),
    vistos: t.vistos.includes(id) ? t.vistos : [...t.vistos, id],
  }
}
export const registrarTreino = (id: string, limpo: boolean) => registrar({ treino: depoisDoTreino(atual.treino, id, limpo) })
export const fecharTreino = () => registrar({ treino: { ...atual.treino, dia: hoje() } })

/** Quantas paradas o caminho tem e quantas já foram feitas. */
export function resumo(p: Progresso) {
  const todas = CAMINHO.flatMap((e) => e.itens)
  const feitas = todas.filter((x) => estaFeita(p, x)).length
  return { feitas, total: todas.length, porcento: Math.round((100 * feitas) / todas.length) }
}

/** Próxima parada por fazer, na ordem do caminho; null quando tudo foi feito. */
export function proximaAtividade(p: Progresso) {
  for (const etapa of CAMINHO) {
    const item = etapa.itens.find((x) => !estaFeita(p, x))
    if (!item) continue
    const adversario = item.tipo === 'jogos' && ehNivel(item.id)
    return {
      ...item,
      secao: etapa.secao,
      etapa,
      endereco: aondeIr(p, item),
      nome: adversario ? `Partida contra ${item.nome}` : item.nome,
    }
  }
  return null
}
