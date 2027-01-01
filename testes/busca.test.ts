/** A busca do computador tem tabuleiro próprio, por velocidade. Aqui ela é conferida contra o chess.js. */
import { Chess } from 'chess.js'
import { describe, expect, it, vi } from 'vitest'
import { GENTE } from '../src/dados/gente'
import { NIVEIS } from '../src/dados/niveis'
import { Posicao, codificar } from '../src/xadrez/busca'
import { HABITOS } from '../src/xadrez/gente'
import { lanceDoLivro, lerLivro } from '../src/xadrez/livro'
import { chances } from '../src/xadrez/motor'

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

describe('jogar como gente', () => {
  const faixas = Object.entries(GENTE)
  const contar = (nos: ReturnType<typeof lerLivro>, jogo: Chess): number =>
    nos.reduce((soma, n) => {
      jogo.move(n.san)
      const total = soma + 1 + contar(n.depois, jogo)
      jogo.undo()
      return total
    }, 0)

  it.each(faixas)('%s: todo lance do livro é permitido, e há um peso para cada hábito', (_, { livro, habitos, contas }) => {
    expect(contar(lerLivro(livro), new Chess())).toBeGreaterThan(150)
    expect(habitos.length).toBe(HABITOS.length)
    // O que se perde depois da resposta do adversário afasta qualquer um. O primeiro olhar pode até enganar.
    expect(contas.at(-1)).toBeLessThan(0)
  })

  it('abre de jeitos diferentes, na proporção das partidas reais', () => {
    let n = 0
    const acaso = () => (n += 0.005)
    const lances = Array.from({ length: 199 }, () => lanceDoLivro(new Chess(), 'comeco', acaso))
    const parte = (san: string) => lances.filter((x) => x === san).length / lances.length
    expect(parte('e4')).toBeGreaterThan(0.6)
    expect(parte('d4')).toBeGreaterThan(0.1)
    expect(new Set(lances).size).toBeGreaterThanOrEqual(4)
  })

  it('fora do começo da partida, não usa o livro', () => {
    expect(lanceDoLivro(new Chess('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'), 'comeco', () => 0)).toBeNull()
  })

  it('todo nível recaptura a dama quase sempre, e o mais fraco se distrai mais', () => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
    const jogo = new Chess()
    for (const l of ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qxg2']) jogo.move(l)
    const chance = NIVEIS.map(({ forca }) => chances(jogo, forca).find((x) => x.san === 'Bxg2')!.chance)
    vi.restoreAllMocks()
    expect(Math.min(...chance)).toBeGreaterThan(0.6)
    expect(chance[0]).toBeLessThan(chance[3])
  })
})
