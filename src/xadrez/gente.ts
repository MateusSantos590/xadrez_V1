/**
 * O que puxa uma pessoa para um lance, além de ele ser bom. Cada hábito é um número por lance; quanto ele pesa em
 * cada faixa de força foi medido em partidas reais (veja src/dados/gente.ts).
 */
import type { Chess, Move } from 'chess.js'
import { Posicao, numero } from './busca'

const VALE = [0, 1, 3, 3, 5, 9, 12]
const coluna = (c: number) => c & 15
const linha = (c: number) => c >> 4
const distancia = (a: number, b: number) => Math.max(Math.abs(coluna(a) - coluna(b)), Math.abs(linha(a) - linha(b)))
const aoCentro = (c: number) => 3.5 - Math.max(Math.abs(coluna(c) - 3.5), Math.abs(linha(c) - 3.5))

/** A ordem é a mesma dos pesos. */
export const HABITOS = [
  'captura',
  'recaptura',
  'xeque',
  'roque',
  'desenvolve',
  'mesmaPeca',
  'foge',
  'recua',
  'centro',
  'perto',
  'avancaNoRei',
  'passo',
  'ameaca',
  'solta',
  'cavalo',
  'bispo',
  'torre',
  'dama',
  'rei',
  'damaCedo',
  'reiCedo',
  'torreCedo',
  'peaoDoCanto',
  'peaoDuplo',
  'peaoAvancado',
  'promove',
] as const

/** Uma linha por lance, na ordem de `lances`. */
export function habitos(jogo: Chess, lances: Move[]): number[][] {
  const antes = new Posicao(jogo.fen())
  // Os dois últimos lances dizem onde está a atenção de quem joga.
  const deles = jogo.undo()
  const meu = deles && jogo.undo()
  if (meu) jogo.move(meu)
  if (deles) jogo.move(deles)
  const sinal = jogo.turn() === 'w' ? 1 : -1
  const meios = 2 * (jogo.moveNumber() - 1) + (sinal > 0 ? 0 : 1)
  const reiDeles = antes.reis[sinal > 0 ? 1 : 0]
  const alvo = deles ? numero(deles.to) : -1
  /** A peça desta casa pode ser capturada com lucro? */
  const ameacada = (p: Posicao, casa: number, vale: number) => {
    let menor = 99
    for (let i = 0; i < 120; i++) {
      if (i & 0x88) {
        i += 7
        continue
      }
      if (p.casas[i] * sinal < 0 && p.alcance(i).includes(casa)) menor = Math.min(menor, VALE[Math.abs(p.casas[i])])
    }
    return menor < vale || (menor < 99 && !p.atacada(casa, sinal))
  }
  const emPerigo = new Map<number, boolean>()
  return lances.map((l) => {
    const de = numero(l.from)
    const para = numero(l.to)
    const tipo = Math.abs(antes.casas[de])
    const depois = new Posicao(l.after)
    const vale = VALE[tipo]
    if (!emPerigo.has(de)) emPerigo.set(de, tipo !== 6 && ameacada(antes, de, vale))
    const avanco = (linha(de) - linha(para)) * sinal
    const cedo = Math.max(0, 1 - meios / 24)
    // Peças que o lance passa a atacar e que valem mais ou estão sem proteção.
    let ameaca = 0
    for (const c of depois.alcance(para)) {
      const p = depois.casas[c] * sinal
      if (p < 0 && p !== -6 && (VALE[-p] > vale || !depois.atacada(c, -sinal))) ameaca = Math.max(ameaca, VALE[-p])
    }
    const daBase = linha(de) === (sinal > 0 ? 7 : 0)
    return [
      +!!l.captured,
      +(!!l.captured && !!deles?.captured && para === alvo),
      +/[+#]/.test(l.san),
      +/^O/.test(l.san),
      +((tipo === 2 || tipo === 3) && daBase) * cedo,
      +(!!meu && l.from === meu.to),
      +emPerigo.get(de)! * Math.sqrt(vale),
      +(avanco < 0 && !l.captured),
      aoCentro(para) - aoCentro(de),
      alvo < 0 ? 0 : 1 / (1 + distancia(para, alvo)),
      distancia(de, reiDeles) - distancia(para, reiDeles),
      distancia(de, para),
      Math.sqrt(ameaca),
      +(tipo !== 6 && !l.captured && ameacada(depois, para, vale)) * Math.sqrt(vale),
      +(tipo === 2),
      +(tipo === 3),
      +(tipo === 4),
      +(tipo === 5),
      +(tipo === 6),
      +(tipo === 5) * cedo,
      +(tipo === 6) * cedo,
      +(tipo === 4) * cedo,
      +(tipo === 1 && (coluna(de) === 0 || coluna(de) === 7)),
      +(tipo === 1 && Math.abs(avanco) === 2),
      tipo === 1 ? Math.max(0, (sinal > 0 ? 7 - linha(para) : linha(para)) - 3) : 0,
      +!!l.promotion * (l.promotion === 'q' ? 1 : -1),
    ]
  })
}
