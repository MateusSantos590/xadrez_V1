/** A busca do computador tem tabuleiro próprio, por velocidade. Aqui ela é conferida contra o chess.js. */
import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { Posicao, codificar } from '../src/xadrez/busca'

const ordem = (a: number, b: number) => a - b

describe('busca', () => {
  it('gera os mesmos lances que o chess.js em partidas ao acaso', { timeout: 60_000 }, () => {
    let semente = 7
    const acaso = () => (semente = (semente * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
    for (let partida = 0; partida < 25; partida++) {
      const j = new Chess()
      for (let n = 0; n < 110 && !j.isGameOver(); n++) {
        const lances = j.moves({ verbose: true })
        expect(new Posicao(j.fen()).permitidos().sort(ordem), j.fen()).toEqual(
          lances.map((l) => codificar(l.from, l.to, l.promotion)).sort(ordem),
        )
        j.move(lances[Math.floor(acaso() * lances.length)])
      }
    }
  })

  // Contagens de referência, usadas para testar programas de xadrez: roque, en passant, promoção e cravadas.
  it.each([
    ['começo da partida', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 3, 8_902],
    ['roques e cravadas', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97_862],
    ['en passant', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 4, 43_238],
    ['promoções', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 3, 9_467],
  ])('conta e desfaz certo: %s', { timeout: 60_000 }, (_, fen, olha, total) => {
    const contar = (p: Posicao, n: number): number => {
      const lances = p.permitidos()
      if (n === 1) return lances.length
      let soma = 0
      for (const m of lances) {
        p.fazer(m)
        soma += contar(p, n - 1)
        p.desfazer(m)
      }
      return soma
    }
    const p = new Posicao(fen)
    const antes = p.avaliar()
    expect(contar(p, olha)).toBe(total)
    expect(p.avaliar()).toBe(antes)
  })
})
