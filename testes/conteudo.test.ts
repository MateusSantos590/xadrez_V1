import { describe, expect, it } from 'vitest'
import { DICAS } from '../src/dados/dicas'
import { EXERCICIOS } from '../src/dados/exercicios'
import { GLOSSARIO } from '../src/dados/glossario'
import { LICOES } from '../src/dados/licoes'
import { ESPECIAIS, PECAS_LICOES } from '../src/dados/pecas'
import { REVISAO } from '../src/dados/revisao'
import type { Desafio } from '../src/dados/tipos'
import { comVezDe, criarJogo, type Square } from '../src/xadrez/regras'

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

describe('desafios', () => {
  it('têm ids únicos', () => expect(new Set(desafios.map((d) => d.id)).size).toBe(desafios.length))

  it.each(desafios.map((d) => [d.id, d] as const))('%s: solução, alternativas e erros são lances permitidos', (_, d) => {
    let fen = inicio(d)
    for (const l of d.solucao) fen = jogar(fen, l).after
    for (const l of [...(d.tambem ?? []), ...Object.keys(d.erros ?? {})]) expect(() => jogar(inicio(d), l)).not.toThrow()
    // Um erro comentado nunca pode ser, na verdade, uma resposta certa.
    for (const l of Object.keys(d.erros ?? {})) {
      expect([d.solucao[0], ...(d.tambem ?? [])]).not.toContain(l)
      if (d.objetivo === 'mate') expect(criarJogo(jogar(inicio(d), l).after).isCheckmate()).toBe(false)
    }
  })

  it.each(desafios.filter((d) => d.objetivo === 'mate').map((d) => [d.id, d] as const))('%s: só a solução dá mate', (id, d) => {
    const mates = criarJogo(d.fen).moves({ verbose: true }).filter((l) => l.san.endsWith('#')).map(uci)
    expect(mates).toContain(d.solucao[0])
    expect(new Set(mates.map((m) => m.slice(0, 4))).size, id).toBe(1)
  })

  it('a revisão de peças tem uma única captura possível', () => {
    for (const d of REVISAO.filter((r) => r.instrucao.startsWith('Capture'))) {
      const capturas = criarJogo(d.fen).moves({ verbose: true }).filter((l) => l.captured).map(uci)
      expect(capturas, d.id).toEqual(d.solucao)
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
  const tudo = JSON.stringify([LICOES, EXERCICIOS, DICAS, PECAS_LICOES, ESPECIAIS, REVISAO])
  const usados = [...tudo.matchAll(/\[\[([^\]|\"{[]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1])
  expect(usados.length).toBeGreaterThan(5)
  for (const t of usados) expect(Object.keys(GLOSSARIO)).toContain(t)
})
