import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { DICAS } from '../src/dados/dicas'
import { NIVEIS, NIVEL, coroasPor } from '../src/dados/niveis'
import { PASSEIO } from '../src/dados/passeio'
import { PARTIDA, REVISAO, emFoco, lerEndereco } from '../src/estado/aba'
import { validarPartida } from '../src/estado/partida'
import {
  agendar,
  interpretar,
  paraPraticar,
  paraRevisar,
  proximaAtividade,
  proximaRevisao,
  proximoNivel,
  resumo,
  ultimosDias,
} from '../src/estado/progresso'
import {
  avisoDoProfessor,
  explicarMomento,
  explicarTropeco,
  porQueEBom,
  porQueEIlegal,
  porQueNaoEMate,
} from '../src/xadrez/explicar'
import { chances, conferirLance, escolherLance, melhorLance, vantagem } from '../src/xadrez/motor'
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
    const { capturas, saldoBrancas } = placar(j.history({ verbose: true }), j.fen())
    expect(capturas).toEqual({ w: ['q', 'p'], b: ['p'] })
    expect(saldoBrancas).toBe(9)
  })
})

describe('computador', () => {
  // Relógio parado: a busca vai sempre até o fim, em qualquer máquina.
  beforeAll(() => void vi.spyOn(performance, 'now').mockReturnValue(0))
  afterAll(() => void vi.restoreAllMocks())

  it('Dona Torre dá mate em 1, captura a dama solta e não entrega a sua', () => {
    // Ela joga como gente, por sorteio, e de vez em quando se distrai. O teste confere a chance, e não a sorte do dia.
    const chance = (fen: string, lance: string) => chances(criarJogo(fen), NIVEL.torre.forca).find((x) => x.san === lance)!.chance
    expect(chance('6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1', 'Qd8#')).toBeGreaterThan(0.99)
    expect(chance('rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', 'Nxh4')).toBeGreaterThan(0.95)
    // Trocar dama por dama (Dxd8+) vale; o que não pode é ficar com material a menos depois da resposta.
    for (const sorte of [0.11, 0.37, 0.62, 0.89]) {
      let n = sorte
      const acaso = () => (n = (n * 7.13 + 0.31) % 1)
      const atacada = criarJogo('rnbqkbnr/ppp1pppp/8/3Q4/8/8/PPPP1PPP/RNB1KBNR w KQkq - 0 3')
      atacada.move(escolherLance(atacada, NIVEL.torre.forca, acaso)!)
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

describe('pausa depois de um lance ruim', () => {
  beforeAll(() => void vi.spyOn(performance, 'now').mockReturnValue(0))
  afterAll(() => void vi.restoreAllMocks())
  /** Confere o último lance. Devolve a explicação que aparece na tela, ou null quando a partida segue. */
  const conferir = (lances: string[], fen = FEN_INICIAL) => {
    const j = criarJogo(fen)
    for (const l of lances) j.move(l)
    const t = conferirLance(j)
    expect(j.history().at(-1)).toBe(lances.at(-1))
    return t && explicarTropeco(j.fen(), t.resposta)
  }

  it('para quando o lance entrega uma peça e mostra quem captura', () => {
    expect(conferir(['e4', 'e5', 'Qh5', 'Nc6', 'Qxe5+'])).toEqual({
      texto: 'O cavalo captura sua dama em e5, e você não consegue capturar de volta.',
      de: 'c6',
      para: 'e5',
    })
    // Protegida, mas vale bem mais do que quem captura.
    expect(conferir(['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'd6', 'Qd3', 'Nf6', 'Qc4', 'a6', 'Qd5'])?.texto).toBe(
      'O cavalo captura sua dama em d5. Você captura de volta, mas troca uma dama (9 pontos) por um cavalo (3 pontos).',
    )
  })
  it('para quando a peça perdida é outra, e não a que andou', () => {
    expect(conferir(['e4', 'e5', 'Bc4', 'd5', 'a3'])).toMatchObject({ para: 'c4' })
  })
  it('para antes do xeque-mate', () => {
    expect(conferir(['f3', 'e5', 'g4'])).toEqual({
      texto: 'A dama vai para h4 e dá xeque-mate: seu rei fica sem saída.',
      de: 'd8',
      para: 'h4',
    })
  })
  it('para no ataque duplo com xeque', () => {
    // O cavalo entra em c2 com xeque e ataca a torre de a1.
    const t = conferir(['h3'], '4k3/pppppppp/8/8/1n6/8/PP1PPPPP/R3KBNR w - - 0 1')
    expect(t).toMatchObject({ de: 'b4', para: 'c2' })
    expect(t?.texto).toContain('dá xeque em c2')
  })
  it('deixa a partida seguir no que não é tropeço', () => {
    expect(conferir(['e4'])).toBeNull()
    // Troca justa: bispo por cavalo.
    expect(conferir(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6'])).toBeNull()
    // Deixou passar um mate, mas não perdeu nada.
    expect(conferir(['e4', 'e5', 'Bc4', 'a6', 'Qf3', 'h6', 'a3'])).toBeNull()
    // Perder só um peão não interrompe o jogo.
    expect(conferir(['e4', 'e5', 'Nf3', 'Nc6', 'd3', 'Nf6', 'd4', 'a6', 'h3'])).toBeNull()
  })
  it('não culpa o aluno pela peça que já estava perdida', () => {
    // O cavalo preto ataca o rei e a torre ao mesmo tempo: qualquer lance perde a torre.
    expect(conferir(['Kd1'], '4k3/pppppppp/8/8/8/8/PPnPPPPP/R3KBNR w - - 0 1')).toBeNull()
  })
})

describe('adversários', () => {
  it('são seis, dois por grupo, e só com os iniciantes o professor interrompe', () => {
    expect(NIVEIS.map((n) => n.id)).toEqual(['peao', 'cavalo', 'bispo', 'torre', 'dama', 'rei'])
    for (const n of NIVEIS) expect(n.professor).toBe(n.grupo === 'Iniciante')
  })
  it('dão mais coroas a quem pede menos ajuda', () => {
    expect([0, 1, 3, 4, 50].map(coroasPor)).toEqual([3, 2, 2, 1, 1])
  })
  it('o da vez é o primeiro que falta vencer', () => {
    const p = (coroas: object) => interpretar({ jogos: Object.keys(coroas), coroas })
    expect(proximoNivel(p({}))).toBe('peao')
    expect(proximoNivel(p({ peao: 1, torre: 3 }))).toBe('cavalo')
    expect(proximoNivel(p(Object.fromEntries(NIVEIS.map((n) => [n.id, 1]))))).toBe('rei')
  })
  it('coroa inventada não conta, e vitória sem coroa também não', () => {
    const p = interpretar({ jogos: ['peao', 'torre'], coroas: { peao: 9, torre: 2, dragao: 3 } })
    expect(p.coroas).toEqual({ torre: 2 })
    expect(p.jogos).toEqual(['torre'])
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
    const boa = { humano: 'w', nivel: 'peao', lances: ['e4', 'e5'], ajudas: 2 }
    expect(validarPartida(boa)).toEqual(boa)
    // Partidas de quando só havia dois níveis continuam valendo.
    expect(validarPartida({ humano: 'b', nivel: 'medio', lances: [] })).toEqual({
      humano: 'b',
      nivel: 'torre',
      lances: [],
      ajudas: 0,
    })
    expect(validarPartida({ ...boa, ajudas: -3 })?.ajudas).toBe(0)
    const ruins = [
      null,
      'e4',
      { ...boa, humano: 'x' },
      { ...boa, nivel: 'impossível' },
      { ...boa, nivel: 'constructor' },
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

describe('avisos do professor com os iniciantes', () => {
  /** Joga os lances em notação inglesa e devolve o aviso depois do último. */
  const avisar = (...lances: string[]) => {
    const j = criarJogo()
    for (const l of lances) j.move(l)
    const h = j.history({ verbose: true })
    return avisoDoProfessor(j, h.at(-1)!, h.at(-2))
  }
  it('fica quieto quando nada corre perigo', () => {
    expect(avisar('e4', 'e5')).toBeNull()
    expect(avisar('e4', 'e5', 'Nf3', 'Nc6')).toBeNull()
  })
  it('mostra a peça que pode ser capturada', () => {
    expect(avisar('e4', 'e5', 'Bc4', 'd5')).toEqual({ texto: 'Cuidado: seu bispo em c4 pode ser capturado.', casa: 'c4' })
    expect(avisar('e4', 'e5', 'Qh5', 'Nf6')).toEqual({ texto: 'Cuidado: sua dama em h5 pode ser capturada.', casa: 'h5' })
  })
  it('lembra de capturar de volta ou de desfazer', () => {
    expect(avisar('e4', 'e5', 'Nf3', 'd6', 'Nc3', 'Bg4', 'h3', 'Bxf3')).toEqual({
      texto: 'Você pode capturar de volta em f3.',
      casa: 'f3',
    })
    expect(avisar('e4', 'e5', 'Qh5', 'Nf6', 'a3', 'Nxh5')?.texto).toContain('Desfazer lance')
  })
  it('não assusta com peça cravada nem em xeque', () => {
    // O cavalo de c6 está cravado pelo bispo: não pode capturar a dama em d4.
    const j = criarJogo('4k3/8/2n5/1B6/3Q4/8/7p/4K3 b - - 0 1')
    const l = j.move('h1=Q+')
    expect(avisoDoProfessor(j, l)).toBeNull()
    const k = criarJogo('4k3/7p/2n5/1B6/3Q4/8/8/4K3 b - - 0 1')
    expect(avisoDoProfessor(k, k.move('h6'))).toBeNull()
  })
})

describe('endereços', () => {
  it('a aba sozinha abre a lista, e com um id abre a tarefa', () => {
    expect(lerEndereco('')).toEqual({ aba: 'inicio', tarefa: null })
    expect(lerEndereco('#pecas')).toEqual({ aba: 'pecas', tarefa: null })
    expect(lerEndereco('#pecas/rei')).toEqual({ aba: 'pecas', tarefa: 'rei' })
    expect(lerEndereco(REVISAO)).toEqual({ aba: 'exercicios', tarefa: 'revisao' })
    expect(lerEndereco(PARTIDA)).toEqual({ aba: 'jogar', tarefa: 'partida' })
  })
  it('escolher o adversário é lista, e a partida é tarefa', () => {
    expect(emFoco(lerEndereco('#jogar/rei'))).toBe(false)
    expect(emFoco(lerEndereco('#pecas/rei'))).toBe(true)
    expect(emFoco(lerEndereco(PARTIDA))).toBe(true)
    // A página de cada tema e as outras duas partes dos exercícios são lista. O exercício e a abertura são tarefa.
    for (const lista of ['duplo', 'aberturas', 'finais']) expect(emFoco(lerEndereco(`#exercicios/${lista}`))).toBe(false)
    for (const tarefa of ['duplo-m3', 'italiana', 'final-dama', 'treino'])
      expect(emFoco(lerEndereco(`#exercicios/${tarefa}`))).toBe(true)
    expect(emFoco(lerEndereco('#jogar'))).toBe(false)
  })
  it('endereço inventado não quebra: volta para a lista ou para o início', () => {
    expect(lerEndereco('#nada')).toEqual({ aba: 'inicio', tarefa: null })
    expect(lerEndereco('#pecas/mate')).toEqual({ aba: 'pecas', tarefa: null })
    expect(lerEndereco('#constructor/prototype')).toEqual({ aba: 'inicio', tarefa: null })
  })
  it('o próximo passo sempre aponta para uma tela que existe', () => {
    let p = interpretar({})
    for (let a = proximaAtividade(p); a; a = proximaAtividade(p)) {
      const lugar = lerEndereco(a.endereco)
      expect(lugar.aba).toBe(a.secao)
      // A série de exercícios abre no primeiro que falta, e a primeira partida, na escolha do adversário.
      const tarefa = a.tipo === 'exercicios' ? a.ids.find((id) => !p.exercicios.includes(id)) : a.id
      expect(lugar.tarefa).toBe(a.id === 'primeira-partida' ? null : tarefa)
      p = { ...p, [a.tipo]: [...p[a.tipo], tarefa] }
    }
  })
  it('cada dica leva a um treino que existe', () => {
    for (const d of DICAS) {
      const { aba, tarefa } = lerEndereco(d.treino.endereco)
      expect(d.treino.endereco).toBe(`#${aba}${tarefa ? `/${tarefa}` : ''}`)
    }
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
      { dias: ['ontem', 3, null], jogos: ['outra'], parada: 'mate' },
      { parada: { licao: 'mate', tela: 99 } },
      { parada: { licao: 'inventada', tela: 1 } },
      { treino: { forca: 100, dia: 'hoje', vistos: ['misto-99-1', 3] }, aberturas: ['outra'], finais: {} },
    ]
    const vazio = {
      pecas: [],
      licoes: [],
      exercicios: [],
      aberturas: [],
      saidas: [],
      finais: [],
      jogos: [],
      coroas: {},
      revisao: {},
      treino: { forca: 0, dia: null, vistos: [] },
      dias: [],
      parada: null,
    }
    for (const lixo of lixos) expect(interpretar(lixo)).toEqual(vazio)
  })
  it('conta só atividades que existem', () => {
    const p = interpretar({ pecas: ['rei', 'rei', 'inventada'], exercicios: ['mate-escada'] })
    expect(p.pecas).toEqual(['rei'])
    expect(p.exercicios).toEqual(['mate-escada'])
    // No caminho, a parada é a série inteira: um exercício só ainda não fecha nenhuma.
    expect(resumo(p).feitas).toBe(1)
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
  it('sugere o caminho na ordem, intercalando treino e partida, até o último adversário', () => {
    let p = interpretar({})
    const ordem: string[] = []
    const lugares: string[] = []
    for (let a = proximaAtividade(p); a; a = proximaAtividade(p)) {
      if (ordem.at(-1) !== a.secao) ordem.push(a.secao)
      lugares.push(a.endereco)
      const feito = a.tipo === 'exercicios' ? a.endereco.split('/')[1] : a.id
      p = { ...p, [a.tipo]: [...p[a.tipo], feito] }
    }
    const meio = ['exercicios', 'jogar', 'exercicios', 'jogar', 'exercicios', 'jogar']
    expect(ordem).toEqual(['pecas', 'licoes', 'jogar', 'pecas', ...meio])
    expect(new Set(lugares).size).toBeGreaterThan(130)
    expect(resumo(p).feitas).toBe(resumo(p).total)
  })
  it('só cobra na revisão o que a pessoa já aprendeu, e a partir do dia seguinte', () => {
    const dia = 86_400_000
    const antes = interpretar({})
    expect(paraRevisar(antes, dia)).toEqual([])
    const depois = agendar(interpretar({ pecas: ['torre'], exercicios: ['duplo-descoberto'] }), antes, 0)
    expect(paraRevisar(depois, dia - 1)).toEqual([])
    const ids = paraRevisar(depois, dia)
    expect(ids).toContain('rev-torre')
    expect(ids.every((id) => id === 'rev-torre' || id.startsWith('rev-duplo'))).toBe(true)
    expect(paraPraticar(depois).slice(0, ids.length).sort()).toEqual([...ids].sort())
    // Progresso salvo antes de existir o agendamento: o que já foi aprendido está pronto.
    expect(paraRevisar(interpretar({ pecas: ['torre'] }), 1)).toEqual(['rev-torre'])
    // Um exercício errado entra na mesma fila, e na frente dos cartões prontos.
    const comErro = interpretar({ pecas: ['torre'], revisao: { 'duplo-m3': { caixa: 0, proxima: 0 } } })
    expect(paraRevisar(comErro, 1)).toEqual(['duplo-m3', 'rev-torre'])
  })
  it('marca os dias no relógio da pessoa', () => {
    const agora = new Date(2027, 0, 2, 0, 30).getTime()
    const dias = ultimosDias(interpretar({ dias: ['2026-12-31', '2027-01-02'] }), agora)
    expect(dias.map((d) => d.praticou)).toEqual([false, false, false, false, true, false, true])
    expect(dias[6].nome).toBe('sábado')
  })
})
