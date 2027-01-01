/**
 * Finais resolvidos por inteiro. Com três ou quatro peças dá para calcular todas as posições possíveis, de trás para
 * a frente, a partir do mate. Assim a dica é sempre o melhor lance, e o computador se defende o melhor que dá.
 */
import type { Square } from 'chess.js'
import { criarJogo } from './regras'

type Tipo = 'k' | 'q' | 'r'
const NADA = -1
const EMPATA = 255

const col = (s: number) => s & 7
const lin = (s: number) => s >> 3
const RETAS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]
const DIAGONAIS = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
]
const raios = (direcoes: number[][], passos: number) =>
  Array.from({ length: 64 }, (_, s) =>
    direcoes.map(([dx, dy]) => {
      const raio: number[] = []
      for (let n = 1; n <= passos; n++) {
        const [x, y] = [col(s) + dx * n, lin(s) + dy * n]
        if (x < 0 || x > 7 || y < 0 || y > 7) break
        raio.push(y * 8 + x)
      }
      return raio
    }),
  )
const RAIOS: Record<Tipo, number[][][]> = {
  k: raios([...RETAS, ...DIAGONAIS], 1),
  q: raios([...RETAS, ...DIAGONAIS], 7),
  r: raios(RETAS, 7),
}
const VIZINHAS = RAIOS.k.map((r) => r.flat())
const PERTO = Array.from({ length: 64 }, (_, a) =>
  Array.from({ length: 64 }, (_, b) => Math.max(Math.abs(col(a) - col(b)), Math.abs(lin(a) - lin(b))) <= 1),
)

/** Quantos meios-lances faltam para o mate em cada posição: na vez das brancas e na vez das pretas. */
type Tabela = { brancas: Int16Array; pretas: Int16Array }

/**
 * Duas peças brancas que andam (`a` e `b`) contra o rei preto. `fixo` é a casa do rei branco quando ele fica parado,
 * como no mate com duas torres: sem isso seriam 16 milhões de posições.
 */
function resolver(ta: Tipo, tb: Tipo, fixo: number): Tabela {
  const indice = (a: number, b: number, k: number) => a | (b << 6) | (k << 12)
  const N = 1 << 18
  const brancas = new Int16Array(N).fill(NADA)
  const pretas = new Int16Array(N).fill(NADA)
  const saidas = new Uint8Array(N)
  // As casas que as brancas atacam não dependem do rei preto, que é quem está andando: uma conta serve para todas
  // as posições dele.
  const ataques = new Uint8Array(1 << 18)
  for (let a = 0; a < 64; a++)
    for (let b = 0; b < 64; b++) {
      const marcar = (t: Tipo, de: number, outra: number) => {
        for (const raio of RAIOS[t][de])
          for (const c of raio) {
            ataques[indice(a, b, c)] = 1
            if (c === outra || c === fixo) break
          }
      }
      if (fixo >= 0) for (const c of VIZINHAS[fixo]) ataques[indice(a, b, c)] = 1
      marcar(ta, a, b)
      marcar(tb, b, a)
    }
  const atacada = (c: number, a: number, b: number) => ataques[indice(a, b, c)] === 1
  const existe = (a: number, b: number, k: number) =>
    a !== b &&
    a !== k &&
    b !== k &&
    a !== fixo &&
    b !== fixo &&
    k !== fixo &&
    !(ta === 'k' && PERTO[a][k]) &&
    !(fixo >= 0 && PERTO[fixo][k])

  const fila = new Int32Array(2 * N)
  let fim = 0
  for (let k = 0; k < 64; k++)
    for (let b = 0; b < 64; b++)
      for (let a = 0; a < 64; a++) {
        if (!existe(a, b, k)) continue
        let n = 0
        for (const c of VIZINHAS[k]) {
          if (c === fixo || atacada(c, a, b)) continue
          if (c === a || c === b) {
            n = EMPATA // captura de graça: com isso ninguém mais ganha
            break
          }
          n++
        }
        const i = indice(a, b, k)
        if (!n && !atacada(k, a, b)) n = EMPATA // afogamento
        saidas[i] = n
        if (!n) {
          pretas[i] = 0
          fila[fim++] = i | N
        }
      }
  for (let inicio = 0; inicio < fim; inicio++) {
    const x = fila[inicio]
    const i = x & (N - 1)
    const [a, b, k] = [i & 63, (i >> 6) & 63, i >> 12]
    if (x & N) {
      // Vez das pretas, perdida: todo lance branco que chega aqui ganha.
      const d = pretas[i] + 1
      const voltar = (t: Tipo, de: number, outra: number, primeira: boolean) => {
        for (const raio of RAIOS[t][de])
          for (const c of raio) {
            if (c === outra || c === k || c === fixo) break
            const [na, nb] = primeira ? [c, outra] : [outra, c]
            const j = indice(na, nb, k)
            if (brancas[j] === NADA && existe(na, nb, k) && !atacada(k, na, nb)) {
              brancas[j] = d
              fila[fim++] = j
            }
          }
      }
      voltar(ta, a, b, true)
      voltar(tb, b, a, false)
    } else {
      // Vez das brancas, ganha: o rei preto que só tem saídas assim está perdido.
      const d = brancas[i] + 1
      for (const c of VIZINHAS[k]) {
        if (!existe(a, b, c)) continue
        const j = indice(a, b, c)
        if (saidas[j] === EMPATA || pretas[j] !== NADA || --saidas[j]) continue
        pretas[j] = d
        fila[fim++] = j | N
      }
    }
  }
  return { brancas, pretas }
}

const prontas = new Map<string, Tabela>()
function tabela(ta: Tipo, tb: Tipo, fixo = NADA) {
  const chave = ta + tb + fixo
  let t = prontas.get(chave)
  if (!t) {
    if (prontas.size > 4) prontas.clear()
    prontas.set(chave, (t = resolver(ta, tb, fixo)))
  }
  return t
}

/** Rei e peão contra rei, na coluna do peão. Guarda em quantos meios-lances o peão vira dama com segurança. */
function resolverPeao(coluna: number): Tabela {
  const indice = (r: number, k: number, l: number) => r | (k << 6) | (l << 12)
  const brancas = new Int16Array(1 << 15).fill(NADA)
  const pretas = new Int16Array(1 << 15).fill(NADA)
  const ataca = (p: number, c: number) => lin(c) === lin(p) + 1 && Math.abs(col(c) - col(p)) === 1
  const existe = (r: number, k: number, p: number) => r !== k && r !== p && k !== p && !PERTO[r][k]
  for (let l = 6; l >= 1; l--) {
    const p = l * 8 + coluna
    for (let mudou = true; mudou;) {
      mudou = false
      for (let k = 0; k < 64; k++)
        for (let r = 0; r < 64; r++) {
          if (!existe(r, k, p)) continue
          const i = indice(r, k, l)
          // Vez das brancas: basta um lance bom.
          if (!ataca(p, k)) {
            let melhor = brancas[i] === NADA ? Infinity : brancas[i]
            const antes = melhor
            for (const c of VIZINHAS[r]) {
              if (c === p || c === k || PERTO[c][k]) continue
              const d = pretas[indice(c, k, l)]
              if (d !== NADA) melhor = Math.min(melhor, d + 1)
            }
            const frente = p + 8
            if (frente !== r && frente !== k) {
              if (l === 6) {
                if (!PERTO[frente][k] || PERTO[frente][r]) melhor = Math.min(melhor, 1)
              } else {
                const d = pretas[indice(r, k, l + 1)]
                if (d !== NADA) melhor = Math.min(melhor, d + 1)
                if (l === 1 && p + 16 !== r && p + 16 !== k) {
                  const dois = pretas[indice(r, k, 3)]
                  if (dois !== NADA) melhor = Math.min(melhor, dois + 1)
                }
              }
            }
            if (melhor < antes) {
              brancas[i] = melhor
              mudou = true
            }
          }
          // Vez das pretas: todos os lances precisam perder.
          let pior = 0
          let lances = 0
          for (const c of VIZINHAS[k]) {
            if (PERTO[c][r] || ataca(p, c)) continue
            lances++
            const d = c === p ? NADA : brancas[indice(r, c, l)]
            pior = d === NADA ? Infinity : Math.max(pior, d + 1)
            if (pior === Infinity) break
          }
          if (lances && pior !== Infinity && pretas[i] !== pior) {
            pretas[i] = pior
            mudou = true
          }
        }
    }
  }
  return { brancas, pretas }
}
const peoes = new Map<number, Tabela>()

const numero = (c: Square) => (+c[1] - 1) * 8 + c.charCodeAt(0) - 97

/**
 * Em quantos meios-lances as brancas chegam lá (ao mate ou, com o peão, à promoção segura). null quer dizer empate.
 * Só conhece dama, torre, duas torres ou peão contra o rei sozinho.
 */
export function faltam(fen: string): number | null {
  const jogo = criarJogo(fen)
  if (jogo.isCheckmate()) return 0
  const casas = (type: 'k' | 'q' | 'r' | 'p', color: 'w' | 'b') => jogo.findPiece({ type, color }).map(numero)
  const [rei] = casas('k', 'w')
  const [k] = casas('k', 'b')
  const [damas, torres, peao] = [casas('q', 'w'), casas('r', 'w'), casas('p', 'w')]
  const vez = jogo.turn() === 'w' ? 'brancas' : 'pretas'
  let n = NADA
  if (damas.length) n = tabela('k', 'q')[vez][rei | (damas[0] << 6) | (k << 12)]
  else if (torres.length > 1) n = tabela('r', 'r', rei)[vez][torres[0] | (torres[1] << 6) | (k << 12)]
  else if (torres.length) n = tabela('k', 'r')[vez][rei | (torres[0] << 6) | (k << 12)]
  else if (peao.length) {
    const c = col(peao[0])
    if (!peoes.has(c)) peoes.set(c, resolverPeao(c))
    n = peoes.get(c)![vez][rei | (k << 6) | (lin(peao[0]) << 12)]
  }
  return n === NADA ? null : n
}

export type Conselho = { lance: string | null; faltam: number | null }

/** O melhor lance de quem tem a vez e o que falta para as brancas antes dele. */
export function aconselhar(fen: string, acaso: () => number = Math.random): Conselho {
  const jogo = criarJogo(fen)
  const brancas = jogo.turn() === 'w'
  const nota = (depois: string, promocao?: string) => {
    if (promocao && promocao !== 'q') return brancas ? -1e6 : 0
    const n = faltam(depois)
    if (n !== null) return promocao ? 1e6 : 1e5 - n
    // Empate. As brancas ainda preferem o que dá mais chance de as pretas errarem.
    if (!brancas) return -1e6
    const respostas = criarJogo(depois).moves({ verbose: true })
    const erram = respostas.filter((r) => faltam(r.after) !== null).length / (respostas.length || 1)
    return respostas.some((r) => r.captured) ? erram - 1 : erram
  }
  const meio = (c: string) => -Math.hypot(c.charCodeAt(0) - 100.5, +c[1] - 4.5)
  const duasTorres = jogo.findPiece({ type: 'r', color: 'w' }).length > 1
  const lances = jogo
    .moves({ verbose: true })
    // Com duas torres o rei branco não precisa andar, e cada casa dele pediria uma tabela nova.
    .filter((l) => !(duasTorres && brancas && l.piece === 'k'))
    .map((l) => {
      const n = nota(l.after, l.promotion)
      return { l, n: (brancas ? n : -n) + (brancas ? 0 : meio(l.to) / 100) + acaso() / 1000 }
    })
    .sort((x, y) => y.n - x.n)
  const l = lances[0]?.l
  return { lance: l ? l.from + l.to + (l.promotion ?? '') : null, faltam: faltam(fen) }
}
