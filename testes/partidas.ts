import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { NIVEL, type NivelId } from '../src/dados/niveis'
import { escolherLance } from '../src/xadrez/motor'
import { criarJogo, placar, verificarFim } from '../src/xadrez/regras'

const sorte = (semente: number) => () => {
  semente = (semente * 1103515245 + 12345) & 0x7fffffff
  return semente / 0x7fffffff
}

/**
 * Dois níveis vizinhos jogam entre si, trocando de cor a cada partida e com a sorte fixada.
 * Os arquivos partidas-N dividem os pares, para o vitest poder rodá-los em paralelo.
 */
export function compararNiveis(fraco: NivelId, forte: NivelId, partidas: number, semente: number) {
  // Relógio parado: o motor nunca corta a busca por tempo, e o resultado não depende da máquina.
  beforeAll(() => void vi.spyOn(performance, 'now').mockReturnValue(0))
  afterAll(() => void vi.restoreAllMocks())
  it(`${NIVEL[forte].nome} ganha de ${NIVEL[fraco].nome} em ${partidas} partidas`, { timeout: 120_000 }, () => {
    const acaso = sorte(semente)
    let pontos = 0
    for (let n = 0; n < partidas; n++) {
      const cor = n % 2 ? 'b' : 'w'
      const j = criarJogo()
      while (!verificarFim(j) && j.history().length < 160)
        j.move(escolherLance(j, NIVEL[j.turn() === cor ? forte : fraco].forca, acaso)!)
      const fim = verificarFim(j)
      const saldo = placar([], j.fen()).saldoBrancas * (cor === 'w' ? 1 : -1)
      // Vitória vale 1 e empate vale meio. Partida que ficou longa demais é decidida pelo material.
      if (fim ? fim.tipo === 'mate' && fim.vencedor === cor : saldo > 4) pontos += 1
      else if (fim ? fim.tipo !== 'mate' : Math.abs(saldo) <= 4) pontos += 0.5
    }
    expect(pontos / partidas).toBeGreaterThanOrEqual(0.7)
  })
}
