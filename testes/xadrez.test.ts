import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { interpretar, proximaRevisao, resumo } from '../src/estado/progresso'
import { emPerigo, porQueEBom, porQueEIlegal, porQueNaoEMate } from '../src/xadrez/explicar'
import { escolherLance, melhorLance } from '../src/xadrez/motor'
import { criarJogo, descreverLance, placar, sanPt, verificarFim } from '../src/xadrez/regras'

describe('regras', () => {
  it('traduz a notação', () => {
    expect(['Nf3', 'Rxe5', 'Qh7#', 'Kd2', 'Bb5+', 'e8=Q', 'O-O', 'exd5'].map(sanPt)).toEqual([
      'Cf3', 'Txe5', 'Dh7#', 'Rd2', 'Bb5+', 'e8=D', 'O-O', 'exd5',
    ])
  })
  it('descreve en passant, roque e promoção', () => {
    const j = criarJogo('4k3/8/8/3pP3/8/8/8/4K2R w K d6 0 1')
    expect(descreverLance(j.move('exd6'))).toContain('en passant')
    j.undo()
    expect(descreverLance(j.move('O-O'))).toContain('Roque pequeno')
    expect(descreverLance(criarJogo('8/4P3/8/8/8/1k6/8/4K3 w - - 0 1').move('e8=Q'))).toContain('virou dama')
  })
  it('reconhece cada fim de partida', () => {
    expect(verificarFim(criarJogo('1R2k3/R7/8/8/8/8/8/6K1 b - - 0 1'))).toEqual({ tipo: 'mate', vencedor: 'w' })
    expect(verificarFim(criarJogo('k7/2Q5/1K6/8/8/8/8/8 b - - 0 1'))?.tipo).toBe('afogamento')
    expect(verificarFim(criarJogo('k7/8/1K6/8/8/8/8/8 b - - 0 1'))?.tipo).toBe('material')
    const j = criarJogo()
    for (let i = 0; i < 2; i++) for (const l of ['Nf3', 'Nf6', 'Ng1', 'Ng8']) j.move(l)
    expect(verificarFim(j)?.tipo).toBe('repeticao')
  })
  it('conta capturas e vantagem', () => {
    const j = criarJogo()
    for (const l of ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'a6', 'Nxd5']) j.move(l)
    const { capturas, saldoBrancas } = placar(j.history({ verbose: true }), j)
    expect(capturas).toEqual({ w: ['q', 'p'], b: ['p'] })
    expect(saldoBrancas).toBe(9)
  })
})

describe('computador', () => {
  // Relógio parado: a busca vai sempre até o fim, em qualquer máquina.
  beforeAll(() => void vi.spyOn(performance, 'now').mockReturnValue(0))
  afterAll(() => void vi.restoreAllMocks())

  it('médio dá mate em 1, captura a dama solta e não entrega a sua', () => {
    expect(escolherLance(criarJogo('6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1'), 'medio')).toBe('Qd8#')
    expect(escolherLance(criarJogo('rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'), 'medio')).toBe('Nxh4')
    const atacada = criarJogo('rnbqkbnr/ppp1pppp/8/3Q4/8/8/PPPP1PPP/RNB1KBNR w KQkq - 0 3')
    atacada.move(escolherLance(atacada, 'medio')!)
    const dama = atacada.findPiece({ type: 'q', color: 'w' })[0]
    expect(dama && !emPerigo(atacada, dama)).toBe(true)
  })

  it('a dica acha mate em 2 e explica o motivo', () => {
    const j = criarJogo('8/4k3/R7/8/8/8/1R6/6K1 w - - 0 1')
    expect(melhorLance(j)?.san).toBe('Rb7+')
    const solta = criarJogo('4k3/ppp2ppp/8/3n4/4P3/8/PPP2PPP/4K3 w - - 0 1')
    const l = melhorLance(solta)!
    expect(l.san).toBe('exd5')
    expect(porQueEBom(solta, l)).toBe('Captura o cavalo, que estava sem proteção. São 3 pontos de graça.')
  })
})

describe('explicações', () => {
  it('dizem por que o lance é ilegal', () => {
    expect(porQueEIlegal('4k3/8/8/8/3R4/8/8/4K3 w - - 0 1', 'd4', 'e5')).toContain('linha reta')
    expect(porQueEIlegal('3rk3/8/8/8/8/8/8/4K3 w - - 0 1', 'e1', 'd1')).toContain('atacada')
    expect(porQueEIlegal('4r1k1/8/8/8/8/8/4B3/4K3 w - - 0 1', 'e2', 'd3')).toContain('exposto')
    expect(porQueEIlegal('4r1k1/8/8/8/8/3B4/8/4K3 w - - 0 1', 'd3', 'c4')).toContain('em xeque')
    expect(porQueEIlegal('4k3/8/b7/8/8/8/5PPP/4K2R w K - 0 1', 'e1', 'g1')).toContain('roque não vale')
  })
  it('dizem por que ainda não é mate', () => {
    const nao = (fen: string, san: string) => porQueNaoEMate(criarJogo(fen).move(san))
    expect(nao('4k3/R7/8/8/8/8/1R6/6K1 w - - 0 1', 'Rbb7')).toContain('não dá xeque')
    expect(nao('4k3/R7/8/8/8/8/1R6/6K1 w - - 0 1', 'Ra8+')).toContain('foge para')
    expect(nao('6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1', 'Ng6+')).toContain('captura seu cavalo')
    expect(nao('k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', 'Qc7')).toContain('afogamento')
  })
})

describe('progresso', () => {
  it('aguenta dados estragados', () => {
    for (const lixo of [null, '', 'null', '{', '[]', '{"pecas":3,"revisao":{"x":null}}'])
      expect(interpretar(lixo)).toEqual({ pecas: [], licoes: [], exercicios: [], revisao: {} })
  })
  it('conta só atividades que existem', () => {
    expect(resumo(interpretar('{"pecas":["rei","inventada"],"exercicios":["mate-escada"]}')).feitas).toBe(2)
  })
  it('espaça os acertos e recomeça no erro', () => {
    const dia = 86_400_000
    const um = proximaRevisao(undefined, true, 0)
    const dois = proximaRevisao(um, true, um.proxima)
    expect([um.proxima, dois.proxima - um.proxima]).toEqual([dia, 3 * dia])
    expect(proximaRevisao(dois, false, 5)).toEqual({ caixa: 0, proxima: 5 })
  })
})
