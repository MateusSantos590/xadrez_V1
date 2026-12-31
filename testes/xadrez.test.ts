import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { PASSEIO } from '../src/dados/passeio'
import { validarPartida } from '../src/estado/partida'
import { interpretar, proximaAtividade, proximaRevisao, resumo } from '../src/estado/progresso'
import { explicarMomento, porQueEBom, porQueEIlegal, porQueNaoEMate } from '../src/xadrez/explicar'
import { escolherLance, melhorLance, vantagem } from '../src/xadrez/motor'
import { atender } from '../src/xadrez/pedidos'
import { FEN_INICIAL, criarJogo, descreverLance, placar, sanPt, verificarFim } from '../src/xadrez/regras'

describe('regras', () => {
  it('traduz a notação', () => {
    expect(['Nf3', 'Rxe5', 'Qh7#', 'Kd2', 'Bb5+', 'e8=Q', 'O-O', 'exd5'].map(sanPt)).toEqual([
      'Cf3',
      'Txe5',
      'Dh7#',
      'Rd2',
      'Bb5+',
      'e8=D',
      'O-O',
      'exd5',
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
    // Trocar dama por dama (Dxd8+) vale; o que não pode é ficar com material a menos depois da resposta.
    for (const sorte of [0.11, 0.37, 0.62, 0.89]) {
      let n = sorte
      const acaso = () => (n = (n * 7.13 + 0.31) % 1)
      const atacada = criarJogo('rnbqkbnr/ppp1pppp/8/3Q4/8/8/PPPP1PPP/RNB1KBNR w KQkq - 0 3')
      atacada.move(escolherLance(atacada, 'medio', acaso)!)
      expect(vantagem(atacada)).toBeGreaterThan(-200)
    }
  })

  it('a dica acha mate em 2 e explica o motivo', () => {
    const j = criarJogo('8/4k3/R7/8/8/8/1R6/6K1 w - - 0 1')
    expect(melhorLance(j)).toBe('Rb7+')
    const solta = criarJogo('4k3/ppp2ppp/8/3n4/4P3/8/PPP2PPP/4K3 w - - 0 1')
    expect(melhorLance(solta)).toBe('exd5')
    expect(porQueEBom(solta, criarJogo(solta.fen()).move('exd5'))).toBe(
      'Captura o cavalo, que estava sem proteção. São 3 pontos de graça.',
    )
  })
})

describe('barra de vantagem', () => {
  const nota = (fen: string) => vantagem(criarJogo(fen))
  it('começa no meio e segue quem está melhor, não quem tem a vez', () => {
    expect(nota(FEN_INICIAL)).toBe(0)
    for (const vez of ['w', 'b']) expect(nota(`4k3/8/8/8/8/8/8/Q3K3 ${vez} - - 0 1`)).toBeGreaterThan(600)
    expect(nota('q3k3/8/8/8/8/8/8/4K3 w - - 0 1')).toBeLessThan(-600)
  })
  it('percebe a dama que acabou de ficar solta', () => {
    // As brancas têm a dama a mais, mas ela está ao alcance da torre preta.
    expect(nota('3rk3/8/8/8/3Q4/8/8/4K3 b - - 0 1')).toBeLessThan(0)
  })
  it('vai até o fim no mate e fica no meio no empate', () => {
    expect(nota('4k3/4Q3/4K3/8/8/8/8/8 b - - 0 1')).toBeGreaterThan(50_000)
    expect(nota('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).toBe(0)
  })
})

describe('revisão da partida', () => {
  beforeAll(() => void vi.spyOn(performance, 'now').mockReturnValue(0))
  afterAll(() => void vi.restoreAllMocks())
  const rever = (humano: 'w' | 'b', lances: string[]) => atender({ tipo: 'rever', humano, inicio: FEN_INICIAL, lances })

  it('acha o mate que passou e a dama entregue, só nos lances do aluno', { timeout: 60_000 }, () => {
    const mate = ['e4', 'e5', 'Bc4', 'a6', 'Qf3', 'h6', 'a3', 'b6', 'Qxf7#']
    expect(rever('w', mate)).toMatchObject([{ antes: 6, jogado: 'a3', melhor: 'Qxf7#' }])
    const dama = ['e4', 'e5', 'Qh5', 'Nc6', 'Qxe5+', 'Nxe5']
    expect(rever('w', dama)).toMatchObject([{ antes: 4, jogado: 'Qxe5+' }])
    expect(rever('b', dama)).toEqual([])
  })
  it('explica o problema e o lance melhor', () => {
    const j = criarJogo()
    for (const l of ['e4', 'e5', 'Bc4', 'a6', 'Qf3', 'h6']) j.move(l)
    expect(explicarMomento(j.fen(), 'a3', 'Qxf7#').problema).toContain('xeque-mate aqui')
    expect(explicarMomento(j.fen(), 'Qf5', 'Qxf7#').melhor.to).toBe('f7')
    const k = criarJogo()
    for (const l of ['e4', 'e5', 'Qh5', 'Nc6']) k.move(l)
    expect(explicarMomento(k.fen(), 'Qxe5+', 'Bc4').problema).toBe('Em e5, sua dama pode ser capturada por um cavalo.')
  })
})

describe('passeio do cavalo', () => {
  it('visita as 64 casas uma vez cada, sempre em L, e volta ao começo', () => {
    expect(new Set(PASSEIO).size).toBe(64)
    PASSEIO.forEach((de, i) => {
      const para = PASSEIO[(i + 1) % 64]
      const passo = [Math.abs((de % 8) - (para % 8)), Math.abs((de >> 3) - (para >> 3))].sort()
      expect(passo).toEqual([1, 2])
    })
  })
})

describe('partida salva', () => {
  it('só volta se puder ser refeita lance a lance e ainda não acabou', () => {
    const boa = { humano: 'w', nivel: 'facil', lances: ['e4', 'e5'] }
    expect(validarPartida(boa)).toEqual(boa)
    const ruins = [
      null,
      'e4',
      { ...boa, humano: 'x' },
      { ...boa, nivel: 'impossível' },
      { ...boa, lances: ['e4', 'e4'] },
      { ...boa, lances: Array(601).fill('Nf3') },
      { ...boa, lances: ['f3', 'e5', 'g4', 'Qh4#'] },
    ]
    for (const r of ruins) expect(validarPartida(r)).toBeNull()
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
    const lixos = [
      null,
      '',
      7,
      [],
      { pecas: 3, revisao: { 'rev-torre': null } },
      { revisao: { 'rev-torre': { caixa: 99, proxima: 1 } } },
    ]
    for (const lixo of lixos) expect(interpretar(lixo)).toEqual({ pecas: [], licoes: [], exercicios: [], revisao: {} })
  })
  it('conta só atividades que existem', () => {
    const p = interpretar({ pecas: ['rei', 'rei', 'inventada'], exercicios: ['mate-escada'] })
    expect(p.pecas).toEqual(['rei'])
    expect(resumo(p).feitas).toBe(2)
    expect(proximaAtividade(p)?.nome).toBe('Dama')
  })
  it('não deixa um arquivo salvo mexer no protótipo dos objetos', () => {
    const p = interpretar(JSON.parse('{"revisao":{"__proto__":{"caixa":1,"proxima":1},"constructor":{"caixa":1,"proxima":1}}}'))
    expect(Object.keys(p.revisao)).toEqual([])
    expect(({} as { caixa?: number }).caixa).toBeUndefined()
  })
  it('espaça os acertos e recomeça no erro', () => {
    const dia = 86_400_000
    const um = proximaRevisao(undefined, true, 0)
    const dois = proximaRevisao(um, true, um.proxima)
    expect([um.proxima, dois.proxima - um.proxima]).toEqual([dia, 3 * dia])
    expect(proximaRevisao(dois, false, 5)).toEqual({ caixa: 0, proxima: 5 })
  })
})
