import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { escolherLance } from '../src/xadrez/motor'
import { criarJogo, placar, verificarFim } from '../src/xadrez/regras'

const sorte = (semente: number) => () => {
  semente = (semente * 1103515245 + 12345) & 0x7fffffff
  return semente / 0x7fffffff
}

/**
 * Médio contra Fácil, com a sorte fixada. Cada arquivo partidas-N roda duas
 * partidas (uma de cada cor), para o vitest poder rodá-las em paralelo.
 */
export function compararNiveis(semente: number) {
  // Relógio parado: o motor nunca corta a busca por tempo, e o resultado não depende da máquina.
  beforeAll(() => void vi.spyOn(performance, 'now').mockReturnValue(0))
  afterAll(() => void vi.restoreAllMocks())
  it.each(['w', 'b'] as const)('médio (%s) supera fácil só com lances permitidos', { timeout: 120_000 }, (medio) => {
    const acaso = sorte(semente)
    const j = criarJogo()
    while (!verificarFim(j) && j.history().length < 160)
      j.move(escolherLance(j, j.turn() === medio ? 'medio' : 'facil', acaso)!)
    const fim = verificarFim(j)
    const { saldoBrancas } = placar([], j)
    if (fim?.tipo === 'mate') expect(fim.vencedor).toBe(medio)
    else expect(medio === 'w' ? saldoBrancas : -saldoBrancas).toBeGreaterThan(4)
  })
}
