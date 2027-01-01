/** Os primeiros lances do computador, sorteados na frequência em que as pessoas daquela força os jogam. */
import type { Chess } from 'chess.js'
import { GENTE, type Faixa } from '../dados/gente'
import { FEN_INICIAL } from './regras'

type No = { san: string; vezes: number; depois: No[] }

/** Lê "(e4 62(e5 50 c5 9) d4 20)": lance, quantas vezes em cem, e o que costuma vir depois dele. */
export function lerLivro(texto: string): No[] {
  const raiz: No[] = []
  const pilha = [raiz]
  for (const [, abre, fecha, san, vezes] of texto.matchAll(/(\()|(\))|([^\s()]+?)~(\d+)/g)) {
    const aqui = pilha.at(-1)!
    if (abre) pilha.push(aqui.length ? aqui.at(-1)!.depois : aqui)
    else if (fecha) pilha.pop()
    else aqui.push({ san, vezes: +vezes, depois: [] })
  }
  return raiz
}

const lidos = new Map<Faixa, No[]>()

/** null quando a partida já saiu do que é comum, ou não começou da posição inicial. */
export function lanceDoLivro(jogo: Chess, faixa: Faixa, acaso: () => number): string | null {
  const lances = jogo.history()
  if (lances.length > 12 || jogo.getHeaders().FEN) return null
  if (!lances.length && jogo.fen() !== FEN_INICIAL) return null
  if (!lidos.has(faixa)) lidos.set(faixa, lerLivro(GENTE[faixa].livro))
  let nos = lidos.get(faixa)!
  for (const san of lances) nos = nos.find((n) => n.san === san)?.depois ?? []
  let x = acaso() * nos.reduce((a, n) => a + n.vezes, 0)
  return nos.find((n) => (x -= n.vezes) < 0)?.san ?? null
}
