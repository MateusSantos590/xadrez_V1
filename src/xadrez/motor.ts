/**
 * O "cérebro" do computador: avalia posições e escolhe lances.
 * As regras vêm todas do chess.js; aqui só existe opinião sobre o que é um lance bom.
 */
import type { Chess, Color, PieceSymbol, Square } from 'chess.js'

export type Nivel = 'facil' | 'medio'

const MATE = 100_000
const VALOR: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }

/** Bônus por casa, do ponto de vista das brancas (primeira linha = fileira 8). */
const CASA: Record<Exclude<PieceSymbol, 'k'>, number[][]> = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [60, 60, 60, 60, 60, 60, 60, 60],
    [20, 20, 28, 36, 36, 28, 20, 20],
    [8, 8, 14, 28, 28, 14, 8, 8],
    [2, 2, 8, 38, 40, 4, 2, 2],
    [4, 0, 2, 6, 6, -6, 0, 4],
    [4, 8, 6, -18, -18, 8, 8, 4],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  n: [
    [-50, -35, -30, -30, -30, -30, -35, -50],
    [-35, -15, 0, 5, 5, 0, -15, -35],
    [-30, 5, 14, 18, 18, 14, 5, -30],
    [-30, 4, 18, 24, 24, 18, 4, -30],
    [-30, 4, 16, 22, 22, 16, 4, -30],
    [-30, 4, 14, 12, 12, 14, 4, -30],
    [-35, -15, 0, 6, 6, 0, -15, -35],
    [-50, -35, -30, -30, -30, -30, -35, -50],
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 2, 6, 10, 10, 6, 2, -10],
    [-10, 8, 8, 12, 12, 8, 8, -10],
    [-10, 2, 14, 12, 12, 14, 2, -10],
    [-10, 8, 10, 8, 8, 10, 8, -10],
    [-10, 10, 2, 6, 6, 2, 10, -10],
    [-20, -10, -18, -10, -10, -18, -10, -20],
  ],
  r: [
    [4, 4, 4, 6, 6, 4, 4, 4],
    [14, 18, 18, 18, 18, 18, 18, 14],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [0, 0, 6, 12, 12, 8, 0, 0],
  ],
  q: [
    [-10, -6, -4, 0, 0, -4, -6, -10],
    [-6, 0, 2, 2, 2, 2, 0, -6],
    [-4, 2, 4, 5, 5, 4, 2, -4],
    [-2, 2, 5, 6, 6, 5, 2, -2],
    [-2, 2, 5, 6, 6, 5, 2, -2],
    [-6, 4, 5, 4, 4, 5, 2, -6],
    [-8, 0, 4, 4, 4, 2, 0, -8],
    [-12, -8, -4, 2, -2, -8, -8, -12],
  ],
}
const REI_MEIO = [
  [-60, -60, -60, -70, -70, -60, -60, -60],
  [-50, -50, -55, -60, -60, -55, -50, -50],
  [-45, -45, -50, -55, -55, -50, -45, -45],
  [-40, -40, -45, -50, -50, -45, -40, -40],
  [-30, -30, -35, -40, -40, -35, -30, -30],
  [-18, -20, -25, -30, -30, -25, -20, -18],
  [10, 8, -8, -15, -15, -8, 8, 10],
  [18, 30, 16, -5, 0, -4, 34, 20],
]
const distanciaDoCentro = (l: number, c: number) => Math.max(3 - l, l - 4) + Math.max(3 - c, c - 4)

/** Nota da posição em centésimos de peão, do ponto de vista de quem tem a vez. */
export function avaliar(jogo: Chess): number {
  let nota = 0
  const pecas: Record<Color, number> = { w: 0, b: 0 }
  const rei: Record<Color, [number, number]> = { w: [7, 4], b: [0, 4] }
  const tabuleiro = jogo.board()
  for (let l = 0; l < 8; l++)
    for (let c = 0; c < 8; c++) {
      const p = tabuleiro[l][c]
      if (!p) continue
      if (p.type === 'k') {
        rei[p.color] = [l, c]
        continue
      }
      if (p.type !== 'p') pecas[p.color] += VALOR[p.type]
      const v = VALOR[p.type] + CASA[p.type][p.color === 'w' ? l : 7 - l][c]
      nota += p.color === 'w' ? v : -v
    }
  const final = pecas.w + pecas.b < 2600
  for (const cor of ['w', 'b'] as const) {
    const sinal = cor === 'w' ? 1 : -1
    const [l, c] = rei[cor]
    // No meio do jogo o rei se esconde; no final ele vai para o centro ajudar.
    nota += sinal * (final ? 20 - 9 * distanciaDoCentro(l, c) : REI_MEIO[cor === 'w' ? l : 7 - l][c])
    const outro = cor === 'w' ? 'b' : 'w'
    // Contra um rei quase sozinho: empurrar para a borda e aproximar o próprio rei.
    if (pecas[outro] === 0 && pecas[cor] >= 500) {
      const [ol, oc] = rei[outro]
      nota += sinal * (14 * distanciaDoCentro(ol, oc) + 5 * (14 - Math.abs(ol - l) - Math.abs(oc - c)))
    }
  }
  return jogo.turn() === 'w' ? nota : -nota
}

class TempoEsgotado extends Error {}

const destino = (san: string) => san.match(/([a-h][1-8])(?:=[QRBN])?[+#]?$/)?.[1] as Square | undefined

/** Capturas valiosas, promoções e xeques primeiro: a poda alfa-beta corta muito mais. */
function ordenar(jogo: Chess, lances: string[]) {
  const peso = (s: string) => {
    let p = 0
    if (s.includes('x')) {
      const alvo = jogo.get(destino(s)!)?.type ?? 'p'
      p += 1000 + VALOR[alvo] - (s[0] >= 'a' ? 100 : VALOR[s[0].toLowerCase() as PieceSymbol]) / 10
    }
    if (s.includes('=Q')) p += 900
    if (s.includes('+') || s.includes('#')) p += 50
    return p
  }
  return lances
    .map((s) => [peso(s), s] as const)
    .sort((a, b) => b[0] - a[0])
    .map((x) => x[1])
}

/** Continua só pelas capturas, para não parar a conta no meio de uma troca. */
function quieta(jogo: Chess, alfa: number, beta: number, resto: number, altura: number, prazo: number): number {
  if (performance.now() > prazo) throw new TempoEsgotado()
  const lances = jogo.moves()
  if (!lances.length) return jogo.isCheck() ? -MATE + altura : 0
  const parado = avaliar(jogo)
  if (parado >= beta || resto === 0) return parado
  alfa = Math.max(alfa, parado)
  for (const s of ordenar(
    jogo,
    lances.filter((x) => x.includes('x') || x.includes('=Q')),
  )) {
    const ganho = VALOR[jogo.get(destino(s)!)?.type ?? 'p'] + (s.includes('=') ? 800 : 0)
    if (parado + ganho + 150 < alfa) continue
    alfa = Math.max(
      alfa,
      seguir(jogo, s, () => -quieta(jogo, -beta, -alfa, resto - 1, altura + 1, prazo)),
    )
    if (alfa >= beta) break
  }
  return alfa
}

function seguir(jogo: Chess, san: string, contar: () => number) {
  jogo.move(san)
  try {
    return contar()
  } finally {
    jogo.undo()
  }
}

function buscar(jogo: Chess, prof: number, alfa: number, beta: number, altura: number, prazo: number): number {
  if (prof <= 0) return quieta(jogo, alfa, beta, 4, altura, prazo)
  if (performance.now() > prazo) throw new TempoEsgotado()
  const lances = jogo.moves()
  if (!lances.length) return jogo.isCheck() ? -MATE + altura : 0
  if (jogo.isInsufficientMaterial()) return 0
  for (const s of ordenar(jogo, lances)) {
    alfa = Math.max(
      alfa,
      seguir(jogo, s, () => -buscar(jogo, prof - 1, -beta, -alfa, altura + 1, prazo)),
    )
    if (alfa >= beta) break
  }
  return alfa
}

/**
 * Quem está melhor agora, em centésimos de peão para as brancas. Resolve as capturas pendentes
 * antes de responder, para a barra não elogiar quem acabou de deixar a dama solta.
 */
export function vantagem(jogo: Chess): number {
  if (jogo.isCheckmate()) return jogo.turn() === 'w' ? -MATE : MATE
  if (jogo.isDraw()) return 0
  let nota: number
  try {
    nota = quieta(jogo, -Infinity, Infinity, 4, 0, performance.now() + 60)
  } catch {
    nota = avaliar(jogo)
  }
  return jogo.turn() === 'w' ? nota : -nota
}

type Nota = { san: string; nota: number }
const MARGEM = 60

/**
 * Dá nota a cada lance, aprofundando enquanto houver tempo.
 * Notas dentro da MARGEM do melhor são exatas; as piores podem ser só um limite.
 */
export function analisar(jogo: Chess, profMax: number, tempoMs: number): Nota[] {
  const prazo = performance.now() + tempoMs
  let notas: Nota[] = ordenar(jogo, jogo.moves()).map((san) => ({ san, nota: 0 }))
  for (let prof = 1; prof <= profMax; prof++) {
    try {
      let melhor = -Infinity
      const rodada = notas.map(({ san }) => {
        const nota = seguir(jogo, san, () => {
          if (jogo.isThreefoldRepetition() || jogo.isDrawByFiftyMoves()) return 0
          // A primeira camada sempre termina: assim há resposta mesmo em aparelho lento.
          return -buscar(jogo, prof - 1, -Infinity, -(melhor - MARGEM), 1, prof === 1 ? Infinity : prazo)
        })
        melhor = Math.max(melhor, nota)
        return { san, nota }
      })
      notas = rodada.sort((a, b) => b.nota - a.nota)
      if (melhor > MATE - 100) break
    } catch (e) {
      if (e instanceof TempoEsgotado) break
      throw e
    }
  }
  return notas
}

/** Lance do computador. `acaso` existe para os testes poderem fixar a sorte. */
export function escolherLance(jogo: Chess, nivel: Nivel, acaso: () => number = Math.random): string | null {
  if (!jogo.moves().length) return null
  const ruido = (n: number) => (acaso() - 0.5) * 2 * n
  const mais = (notas: Nota[], n: number) =>
    notas.map((x) => ({ ...x, nota: x.nota + ruido(n) })).reduce((a, b) => (b.nota > a.nota ? b : a)).san

  if (nivel === 'medio') return mais(analisar(jogo, 2, 450), 12)

  // Fácil: 7 em cada 10 lances são razoáveis. Nos outros, olha só o próprio
  // lance e esquece a resposta do adversário, como todo iniciante faz.
  if (acaso() < 0.7) return mais(analisar(jogo, 1, 300), 45)
  return mais(
    jogo.moves().map((san) => ({ san, nota: seguir(jogo, san, () => -avaliar(jogo)) })),
    130,
  )
}

/** Melhor lance que o computador consegue achar em pouco tempo (usado no botão Dica). */
export const melhorLance = (jogo: Chess): string | null => analisar(jogo, 4, 700)[0]?.san ?? null

/** Um lance do aluno que custou caro. `antes` é quantos meios-lances já tinham sido jogados. */
export type Momento = { antes: number; jogado: string; melhor: string; perda: number }

/**
 * Relê a partida e devolve até três lances do aluno que mais pioraram a posição dele.
 * Ignora erros que não mudaram nada: quem já estava muito na frente e continuou, ou já perdido.
 */
export function acharMomentos(jogo: Chess, lances: string[], humano: Color, aoAvancar?: (parte: number) => void): Momento[] {
  const momentos: Momento[] = []
  lances.forEach((jogado, antes) => {
    if (jogo.turn() === humano) {
      const melhor = analisar(jogo, 2, 400)[0]
      if (melhor.san !== jogado) {
        const nota = seguir(jogo, jogado, () => -buscar(jogo, 1, -Infinity, Infinity, 1, Infinity))
        const teto = (n: number) => Math.max(-1500, Math.min(1500, n))
        const perda = teto(melhor.nota) - teto(nota)
        const tinhaMate = melhor.san.endsWith('#')
        if (perda >= 150 && (tinhaMate || (nota < 600 && melhor.nota > -900)))
          momentos.push({ antes, jogado, melhor: melhor.san, perda })
      }
    }
    jogo.move(jogado)
    aoAvancar?.((antes + 1) / lances.length)
  })
  return momentos
    .sort((a, b) => b.perda - a.perda)
    .slice(0, 3)
    .sort((a, b) => a.antes - b.antes)
}
