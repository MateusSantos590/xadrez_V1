import { describe, expect, it } from 'vitest'
import { LINHAS } from '../src/dados/aberturas'
import { DICAS } from '../src/dados/dicas'
import { exercicio, type Exercicio } from '../src/dados/exercicios'
import { METODOS } from '../src/dados/finais'
import { GLOSSARIO } from '../src/dados/glossario'
import { ABERTURAS, LICOES } from '../src/dados/licoes'
import { ESPECIAIS, PECAS_LICOES } from '../src/dados/pecas'
import { REVISAO } from '../src/dados/revisao'
import { IDS_DE_EXERCICIOS, TEMAS } from '../src/dados/temas'
import type { Desafio } from '../src/dados/tipos'
import { vantagem } from '../src/xadrez/motor'
import { comVezDe, criarJogo, type PieceSymbol, type Square } from '../src/xadrez/regras'

/** Os escritos à mão, um a um. Os do banco têm o próprio arquivo de testes. */
const EXERCICIOS: Exercicio[] = IDS_DE_EXERCICIOS.map(exercicio).filter((e) => !e.golpe)
const passos = LICOES.flatMap((l) => l.passos)
const desafios: Desafio[] = [
  ...EXERCICIOS,
  ...REVISAO,
  ...ESPECIAIS.map((e) => e.desafio),
  ...passos.flatMap((p) => (p.tipo === 'desafio' ? [p.desafio] : [])),
]
const jogar = (fen: string, l: string) =>
  criarJogo(fen).move({ from: l.slice(0, 2), to: l.slice(2, 4), promotion: l[4] })
const uci = (l: { from: string; to: string; promotion?: string }) => l.from + l.to + (l.promotion ?? '')
const inicio = (d: Desafio) => (d.preparo ? jogar(d.fen, d.preparo.lance).after : d.fen)
const vezesDoAluno = (d: Desafio) => {
  let fen = inicio(d)
  const vezes: string[] = []
  d.solucao.forEach((l, i) => {
    if (i % 2 === 0) vezes.push(fen)
    fen = jogar(fen, l).after
  })
  return vezes
}
const matesEm1 = (fen: string) => criarJogo(fen).moves({ verbose: true }).filter((l) => l.san.endsWith('#')).map(uci)

describe('desafios', () => {
  it('têm ids únicos', () => expect(new Set(desafios.map((d) => d.id)).size).toBe(desafios.length))

  it.each(desafios.map((d) => [d.id, d] as const))('%s: solução, alternativas e erros são lances permitidos', (_, d) => {
    const vezes = vezesDoAluno(d) // as posições em que o aluno joga
    for (const l of d.tambem ?? []) expect(() => jogar(vezes[0], l)).not.toThrow()
    // Um erro comentado precisa ser possível em alguma etapa, e nunca pode ser uma resposta certa.
    for (const l of Object.keys(d.erros ?? {})) {
      const onde = vezes.filter(
        (fen, i) => d.solucao[2 * i] !== l && criarJogo(fen).moves({ verbose: true }).some((m) => uci(m) === l),
      )
      expect(onde.length, l).toBeGreaterThan(0)
      expect(d.tambem ?? []).not.toContain(l)
      for (const fen of onde) if (d.objetivo === 'mate') expect(criarJogo(jogar(fen, l).after).isCheckmate(), l).toBe(false)
    }
  })

  it.each(desafios.filter((d) => d.objetivo === 'mate' && d.solucao.length === 1).map((d) => [d.id, d] as const))('%s: só a solução dá mate', (id, d) => {
    const mates = matesEm1(d.fen)
    expect(mates).toContain(d.solucao[0])
    expect(new Set(mates.map((m) => m.slice(0, 4))).size, id).toBe(1)
  })

  it('os cartões de abertura seguem as sequências da lição', () => {
    const passos = Object.values(ABERTURAS).flatMap((lances) => {
      const jogo = criarJogo()
      return lances.map((san) => {
        const l = jogo.move(san)
        return `${l.before} ${l.from}${l.to}`
      })
    })
    const cartoes = REVISAO.filter((r) => r.depoisDe === 'aberturas')
    expect(cartoes.length).toBe(6)
    for (const c of cartoes) expect(passos).toContain(`${c.fen} ${c.solucao[0]}`)
  })
  it('a revisão de peças tem uma única captura possível', () => {
    for (const d of REVISAO.filter((r) => r.instrucao.startsWith('Capture'))) {
      const capturas = criarJogo(d.fen).moves({ verbose: true }).filter((l) => l.captured).map(uci)
      expect(capturas, d.id).toEqual(d.solucao)
    }
  })

  const golpes = REVISAO.filter((c) => c.tema).map((c) => [c.id, c] as const)

  it('a revisão tem 3 cartões de cada golpe, misturados e com posições novas', () => {
    const temas = golpes.map(([, c]) => c.tema)
    for (const t of ['duplo', 'triplo', 'cravada', 'espeto']) expect(temas.filter((x) => x === t).length, t).toBe(3)
    temas.forEach((t, i) => expect(t).not.toBe(temas[i + 1]))
    const usadas = EXERCICIOS.map((e) => e.fen.split(' ')[0])
    for (const [id, c] of golpes) expect(usadas, id).not.toContain(c.fen.split(' ')[0])
  })

  it.each(golpes)('%s: o golpe acontece mesmo no tabuleiro', (id, c) => {
    const VALOR: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }
    const aluno = criarJogo(c.fen).turn()
    const pontos = (fen: string) =>
      criarJogo(fen)
        .board()
        .flat()
        .reduce((s, p) => (p && p.type !== 'k' ? s + (p.color === aluno ? 1 : -1) * VALOR[p.type] : s), 0)
    const lance = jogar(c.fen, c.solucao[0])
    const depois = criarJogo(lance.after)

    if (c.tema === 'duplo' || c.tema === 'triplo') {
      const alvos = depois
        .board()
        .flat()
        .filter((p) => p && p.color !== aluno && VALOR[p.type] >= 3 && depois.attackers(p.square, aluno).includes(lance.to))
      expect(alvos.length).toBe(c.tema === 'duplo' ? 2 : 3)
    }
    if (c.tema === 'espeto') expect(depois.isCheck()).toBe(true)
    if (id === 'rev-cravada-cavalo') {
      // Única cravada em que não se ganha nada na hora: o cavalo fica sem lances, e só com esse lance.
      const prende = criarJogo(c.fen)
        .moves({ verbose: true })
        .filter((l) => !criarJogo(l.after).moves({ square: 'c6', verbose: true }).length)
      expect(prende.map(uci)).toEqual(c.solucao)
      return
    }
    // Contra qualquer resposta, o aluno sai no lucro, já descontada a troca que vier depois, e termina melhor.
    const troca = (fen: string, casa: string) =>
      criarJogo(fen).moves({ verbose: true }).filter((x) => x.captured && x.to === casa).map((x) => pontos(x.after))
    const meta = Math.max(pontos(c.fen), 0) + 1
    for (const r of depois.moves({ verbose: true })) {
      const ganha = criarJogo(r.after)
        .moves({ verbose: true })
        .filter((l) => l.captured && pontos(l.after) >= meta)
        .some((l) =>
          criarJogo(l.after)
            .moves({ verbose: true })
            .filter((x) => x.captured)
            .every((x) => Math.max(pontos(x.after), ...troca(x.after, x.to)) >= meta),
        )
      expect(ganha, r.san).toBe(true)
    }
  })

  it('a escada da lição 4 termina em mate', () => {
    const d = desafios.find((x) => x.id === 'licao-escada')!
    let fen = d.fen
    for (const l of d.solucao) fen = jogar(fen, l).after
    expect(criarJogo(fen).isCheckmate()).toBe(true)
  })

  it('cada saída do xeque tem exatamente as respostas aceitas', () => {
    for (const id of ['licao-xeque-mover', 'licao-xeque-bloquear', 'licao-xeque-capturar']) {
      const d = desafios.find((x) => x.id === id)!
      expect(criarJogo(d.fen).isCheck()).toBe(true)
      expect(criarJogo(d.fen).moves({ verbose: true }).map(uci).sort(), id).toEqual([d.solucao[0], ...(d.tambem ?? [])].sort())
    }
  })
})

describe('exercícios por tema', () => {
  const VALOR: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }
  const doTema = (id: string) => {
    const { series } = TEMAS.find((t) => t.id === id)!
    return EXERCICIOS.filter((e) => Object.values(series).flat().includes(e.id))
  }
  const casos = (...ids: string[]) => ids.flatMap(doTema).map((d) => [d.id, d] as const)
  /** Pontos do aluno menos os do adversário. */
  const pontos = (fen: string, aluno: string) =>
    criarJogo(fen)
      .board()
      .flat()
      .reduce((s, p) => (p && p.type !== 'k' ? s + (p.color === aluno ? 1 : -1) * VALOR[p.type] : s), 0)

  it('o progresso antigo continua valendo', () => {
    const ids = EXERCICIOS.map((e) => e.id)
    for (const antigo of ['peao-captura', 'captura-certa', 'mate-escada', 'mate-ultima-linha', 'mate-dama-bispo', 'mate-promocao', 'mate-cavalo', 'garfo-cavalo'])
      expect(ids).toContain(antigo)
  })

  it.each(casos('mate-2'))('%s: mate em 2 contra qualquer defesa, e só com o primeiro lance ensinado', (_, d) => {
    expect(matesEm1(d.fen)).toEqual([])
    const forcam = criarJogo(d.fen)
      .moves({ verbose: true })
      .filter((l) => {
        const respostas = criarJogo(l.after).moves({ verbose: true })
        return respostas.length > 0 && respostas.every((r) => matesEm1(r.after).length > 0)
      })
      .map(uci)
    expect(forcam).toEqual([d.solucao[0]])
    let fen = d.fen
    for (const l of d.solucao) fen = jogar(fen, l).after
    expect(criarJogo(fen).isCheckmate()).toBe(true)
  })

  it.each([...casos('duplo').map((c) => [...c, 2] as const), ...casos('triplo').map((c) => [...c, 3] as const)])(
    '%s: ataca mesmo a quantidade de alvos do tema',
    (_, d, quantos) => {
      const aluno = criarJogo(d.fen).turn()
      const lance = jogar(d.fen, d.solucao[0])
      const depois = criarJogo(lance.after)
      const alvos = depois
        .board()
        .flat()
        .filter((p) => p && p.color !== aluno && VALOR[p.type] >= 3)
        .filter((p) => {
          const atacantes = depois.attackers(p!.square, aluno)
          return d.id === 'duplo-descoberto' ? atacantes.length > 0 : atacantes.includes(lance.to)
        })
      expect(alvos.length).toBe(quantos)
    },
  )

  it.each(casos('capturas', 'duplo', 'triplo', 'cravada', 'espeto').filter(([, d]) => d.id !== 'cravada-cavalo'))(
    '%s: a solução ganha pontos mesmo depois da melhor captura de volta',
    (_, d) => {
      const aluno = criarJogo(d.fen).turn()
      let fen = d.fen
      for (const l of d.solucao) fen = jogar(fen, l).after
      const fim = d.solucao.at(-1)!.slice(2, 4)
      const trocas = criarJogo(fen).moves({ verbose: true }).filter((l) => l.captured && l.to === fim).map((l) => pontos(l.after, aluno))
      expect(Math.min(pontos(fen, aluno), ...trocas) - pontos(d.fen, aluno)).toBeGreaterThanOrEqual(1)
      // E o aluno termina bem: ninguém acerta tudo para continuar perdendo.
      expect(vantagem(criarJogo(fen)) * (aluno === 'w' ? 1 : -1)).toBeGreaterThan(0)
    },
  )

  it('cravada: a peça presa não consegue sair da linha', () => {
    const presa = (id: string, casa: Square, lances: number) => {
      const d = EXERCICIOS.find((e) => e.id === id)!
      const fen = d.solucao.slice(0, lances).reduce((f, l) => jogar(f, l).after, d.fen)
      return criarJogo(comVezDe(fen, 'b')).moves({ square: casa, verbose: true }).map((m) => m.to)
    }
    expect(presa('cravada-ataque', 'c6', 0)).toEqual([])
    expect(presa('cravada-falsa', 'e7', 0)).toEqual([])
    expect(presa('cravada-dama', 'c6', 1).sort()).toEqual(['b5', 'd7'])
  })

  it('abertura: as frases de erro dizem a verdade para todo lance que não foi citado', () => {
    const outros = (id: string) => {
      const d = EXERCICIOS.find((e) => e.id === id)!
      const citados = [d.solucao[0], ...(d.tambem ?? []), ...Object.keys(d.erros ?? {})]
      return { d, lances: criarJogo(d.fen).moves({ verbose: true }).filter((l) => !citados.includes(uci(l))) }
    }
    // "Assim a dama captura em f7 e é xeque-mate."
    const defesa = outros('abertura-defesa')
    expect(defesa.lances.filter((l) => !matesEm1(l.after).includes('h5f7')).map((l) => l.san)).toEqual([])
    for (const l of [defesa.d.solucao[0], ...defesa.d.tambem!]) expect(matesEm1(jogar(defesa.d.fen, l).after)).toEqual([])
    expect(matesEm1(jogar(defesa.d.fen, 'g8f6').after)).toContain('h5f7')
    // "O peão de e5 continua sem proteção."
    const protege = outros('abertura-protege')
    expect(protege.lances.filter((l) => criarJogo(l.after).attackers('e5', 'b').length).map((l) => l.san)).toEqual([])
    // "Não põe um peão no centro."
    expect(outros('abertura-centro').lances.filter((l) => ['e4', 'd4'].includes(l.to))).toEqual([])
  })
})

describe('lições', () => {
  it.each(PECAS_LICOES.map((l) => [l.id, l] as const))('%s: dá para capturar tudo só com a peça da lição', (_, l) => {
    const resolve = (fen: string, limite: number): boolean => {
      const jogo = criarJogo(fen)
      if (!jogo.board().flat().some((p) => p?.color === 'b')) return true
      if (!limite) return false
      return jogo
        .moves({ verbose: true })
        .filter((m) => m.piece === l.peca && m.captured)
        .some((m) => resolve(comVezDe(m.after, 'w'), limite - 1))
    }
    expect(resolve(l.fen, 4)).toBe(true)
  })

  it('aberturas só têm lances permitidos', () => {
    for (const p of passos)
      if (p.tipo === 'sequencia') {
        const jogo = criarJogo()
        for (const { san, texto } of p.lances) {
          jogo.move(san)
          expect(texto).toBeTruthy()
        }
      }
  })

  it('as posições finais mostradas são o que o texto diz', () => {
    const casa = (titulo: string) => passos.find((p) => p.titulo === titulo) as Extract<(typeof passos)[number], { tipo: 'casa' }>
    expect(criarJogo(casa('O que é xeque-mate').fen).isCheckmate()).toBe(true)
    expect(criarJogo(casa('Cuidado com o afogamento').fen).isStalemate()).toBe(true)
    expect(criarJogo(casa('O que é xeque').fen).attackers('e1', 'b')).toEqual(['e8'])
    const semRoque = criarJogo(casa('Quando o roque não vale').fen)
    expect(semRoque.moves()).not.toContain('O-O')
    semRoque.remove('a6' as Square)
    expect(semRoque.moves()).toContain('O-O')
  })
})

it('setas das dicas partem de uma peça e as posições existem', () => {
  for (const d of DICAS) {
    const jogo = criarJogo(d.fen)
    // f3 e c4 já foram jogados na dica 2, então ali a origem está vazia de propósito.
    for (const s of d.setas ?? []) expect(jogo.get(s.de) ?? jogo.get(s.para), d.titulo).toBeTruthy()
  }
})

it('todo [[termo]] existe no glossário', () => {
  const tudo = JSON.stringify([LICOES, TEMAS, EXERCICIOS, DICAS, PECAS_LICOES, ESPECIAIS, REVISAO, LINHAS, METODOS])
  const usados = [...tudo.matchAll(/\[\[([a-zà-ú][^\]|\"{[]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1])
  expect(usados.length).toBeGreaterThan(5)
  for (const t of usados) expect(Object.keys(GLOSSARIO)).toContain(t)
})
