/** O banco de posições, as aberturas, os finais e o treino do dia. */
import { describe, expect, it } from 'vitest'
import { LINHAS } from '../src/dados/aberturas'
import { SAIDAS } from '../src/dados/saidas'
import { BANCO, MISTO } from '../src/dados/banco'
import { exercicio, semAviso } from '../src/dados/exercicios'
import { AGUENTAR, METODOS } from '../src/dados/finais'
import { ABERTURAS, FINAIS } from '../src/dados/praticas'
import { REVISAO } from '../src/dados/revisao'
import { IDS_DE_EXERCICIOS, TEMAS, dificuldadeDe, temaDe } from '../src/dados/temas'
import { DEGRAUS, POR_DEGRAU, degrauDe, depoisDoTreino, interpretar, sortearTreino } from '../src/estado/progresso'
import { castigo } from '../src/xadrez/explicar'
import { alvosDe, oposta, porQueEMate, quemCrava, quemDaXeque, saldo, saldoDaTroca, setasDoGolpe } from '../src/xadrez/golpes'
import { criarJogo, type Move, type Square } from '../src/xadrez/regras'
import { analisar } from '../src/xadrez/motor'
import { aconselhar, faltam } from '../src/xadrez/tabela'

const separar = (l: string) => ({ from: l.slice(0, 2), to: l.slice(2, 4), promotion: l[4] })
const jogar = (fen: string, l: string) => criarJogo(fen).move(separar(l))
const MISTOS = MISTO.flatMap((m, d) => m.split('\n').map((_, i) => `misto-${d}-${i}`))
const DO_BANCO = IDS_DE_EXERCICIOS.filter((id) => exercicio(id).golpe)
const TODOS = [...DO_BANCO, ...MISTOS].map(exercicio)
/** Roda a mesma conferência em todas as posições e junta as que falharam, para ver todas de uma vez. */
const conferir = (regra: (e: (typeof TODOS)[number]) => string | false | null | undefined, lista = TODOS) =>
  expect(lista.map((e) => [e.id, regra(e)]).filter(([, r]) => r)).toEqual([])

// Centenas de posições de uma vez: em um computador ocupado, passa dos 5 segundos de praxe.
describe('banco de exercícios', { timeout: 30_000 }, () => {
  it('tem 20 temas com três séries de seis, sem repetir posição em lugar nenhum', () => {
    expect(TEMAS.length).toBe(20)
    for (const t of TEMAS) for (const s of Object.values(t.series)) expect(s.length, t.id).toBe(6)
    expect(new Set(IDS_DE_EXERCICIOS).size).toBe(360)
    expect(MISTO.length).toBe(DEGRAUS)
    for (const m of MISTO) expect(m.split('\n').length).toBe(POR_DEGRAU)
    const fens = [...IDS_DE_EXERCICIOS.map(exercicio), ...MISTOS.map(exercicio), ...REVISAO].map((e) => e.fen.split(' ')[0])
    expect(fens.filter((f, i) => fens.indexOf(f) !== i)).toEqual([])
    for (const id of IDS_DE_EXERCICIOS) expect(temaDe(id)!.series[dificuldadeDe(temaDe(id)!, id).id]).toContain(id)
  })

  it('toda solução é permitida, termina na vez do aluno e cumpre o objetivo', () =>
    conferir((e) => {
      let fen = e.fen
      for (const l of e.solucao) fen = jogar(fen, l).after
      if (e.solucao.length % 2 === 0) return 'termina no lance do adversário'
      const mate = criarJogo(fen).isCheckmate()
      return mate !== (e.objetivo === 'mate') && 'mate e objetivo não combinam'
    }))

  it('nenhum mate passa despercebido: se há mate em 1, ele é a resposta', () =>
    conferir((e) => {
      let fen = e.fen
      for (const [i, l] of e.solucao.entries()) {
        const mates = criarJogo(fen)
          .moves({ verbose: true })
          .filter((m) => m.san.endsWith('#'))
        const ultimo = i === e.solucao.length - 1
        if (i % 2 === 0 && mates.length && !(ultimo && e.objetivo === 'mate')) return `${mates[0].san} já dava mate`
        fen = jogar(fen, l).after
      }
    }))

  it('quem resolve termina ganhando pontos, já descontada a troca que vier (ou se salva do xeque)', () =>
    conferir((e) => {
      if (e.objetivo === 'mate' || e.golpe === 'defesa') return
      const eu = criarJogo(e.fen).turn()
      let l!: Move
      let fen = e.fen
      for (const s of e.solucao) fen = (l = jogar(fen, s)).after
      const antes = saldo(criarJogo(e.fen), eu)
      const ganho = saldoDaTroca(fen, l.to, eu) - antes
      return ganho < 1 && `ganho de ${ganho}`
    }))

  it('os textos saem inteiros: sem buraco, sem termo em inglês e sem travessão', () =>
    conferir((e) => {
      const textos = [e.instrucao, e.acerto, e.dicaPeca, e.dicaCasa, e.erroGeral!, ...(e.parciais ?? []), semAviso(e).acerto]
      if (e.parciais?.length !== (e.solucao.length - 1) / 2) return 'falta explicação no meio'
      return textos.find(
        (t) =>
          !t || /undefined|null|NaN|\s\s|\s[.,;:]|[–—]|\.\.|\b(de o|de a|em o|em a|por o|por a)\b/.test(t) || !/[.!?]$/.test(t),
      )
    }))

  it('o treino e a revisão não contam qual é o golpe antes da hora', () =>
    conferir((e) => semAviso(e).instrucao !== 'Ache o melhor lance.' && 'contou'))

  it('ataque duplo e triplo atacam a quantidade de peças que dizem', () => {
    const lista = (t: string) =>
      TEMAS.find((x) => x.id === t)!
        .series.medio.concat(TEMAS.find((x) => x.id === t)!.series.dificil)
        .map(exercicio)
    for (const [tema, quantos] of [
      ['duplo', 2],
      ['triplo', 3],
    ] as const)
      conferir((e) => {
        let fen = e.fen
        let maior = 0
        for (const [i, s] of e.solucao.entries()) {
          const l = jogar(fen, s)
          fen = l.after
          if (i % 2 === 0) maior = Math.max(maior, alvosDe(criarJogo(fen), l.to).length)
        }
        return maior < quantos && `só ${maior} alvos`
      }, lista(tema))
  })

  it('a cravada que o texto cita existe no tabuleiro', () =>
    conferir((e) => {
      let fen = e.fen
      const textos = [...(e.parciais ?? []), e.acerto]
      for (const [i, s] of e.solucao.entries()) {
        fen = jogar(fen, s).after
        const citada = i % 2 === 0 && textos[i / 2].match(/em ([a-h][1-8]) está (?:cravad|\[\[cravad)/)
        if (citada && !quemCrava(criarJogo(fen), citada[1] as Square)) return `${citada[1]} não está cravada`
      }
    }))

  it('a explicação do mate e as setas saem da posição final', () => {
    for (const e of TODOS.filter((x) => x.objetivo === 'mate')) {
      let fen = e.fen
      for (const s of e.solucao) {
        const l = jogar(fen, s)
        for (const seta of setasDoGolpe(l)) expect(criarJogo(l.after).get(seta.de)?.color, `${e.id} ${s}`).toBe(l.color)
        fen = l.after
      }
      expect(quemDaXeque(criarJogo(fen)).length, e.id).toBeGreaterThan(0)
      expect(e.acerto, e.id).toContain(porQueEMate(fen).slice(0, 20))
    }
  })

  it('o castigo mostrado em seta é um lance que o adversário pode mesmo fazer', () =>
    conferir(
      (e) => {
        const lances = criarJogo(e.fen).moves({ verbose: true })
        for (const l of lances.filter((_, i) => i % 4 === 0)) {
          const c = castigo(l)
          if (!c) continue
          const volta = criarJogo(l.after)
            .moves({ verbose: true })
            .some((r) => r.from === c.de && r.to === c.para)
          if (!volta) return `${l.san}: ${c.de} para ${c.para}`
        }
      },
      DO_BANCO.filter((_, i) => i % 15 === 0).map(exercicio),
    ))
})

describe('aberturas', () => {
  it.each(ABERTURAS.map((a) => [a.nome, a] as const))(
    '%s: lances permitidos, com motivo, e o último é de quem aprende',
    (_, a) => {
      const { ideia, lances, plano, cuidado } = LINHAS[a.id]
      const jogo = criarJogo()
      for (const [san, porque] of lances) {
        jogo.move(san)
        expect(porque.length, san).toBeGreaterThan(10)
      }
      expect(jogo.turn()).toBe(oposta(a.cor))
      expect(plano.length).toBe(3)
      expect(ideia && cuidado).toBeTruthy()
      // A figura da lista é uma posição da própria sequência.
      const passadas = jogo.history({ verbose: true }).map((l) => l.after.split(' ')[0])
      expect(passadas).toContain(a.fen.split(' ')[0])
    },
  )
})

describe('fora do roteiro', () => {
  it.each(ABERTURAS.map((a) => [a.nome, a] as const))('%s: saídas possíveis, e nenhuma resposta ensinada perde peça', (_, a) => {
    const saidas = SAIDAS[a.id]
    expect(saidas.length).toBeGreaterThanOrEqual(4)
    for (const s of saidas) {
      const jogo = criarJogo()
      LINHAS[a.id].lances.slice(0, s.no).forEach(([san]) => jogo.move(san))
      expect(jogo.turn(), `${s.no} ${s.veio}`).toBe(oposta(a.cor))
      expect(s.veio).not.toBe(LINHAS[a.id].lances[s.no][0])
      jogo.move(s.veio)
      expect(s.vezes).toBeGreaterThan(0)
      expect(new Set(s.boas).size).toBe(s.boas.length)
      // Um gambito pode custar um peão por uns lances; uma peça, nunca.
      const notas = new Map(analisar(jogo, 3, 1e9, 400).map((x) => [x.san, x.nota]))
      for (const san of s.boas) expect(notas.get(san), `${s.veio} ${san}`).toBeGreaterThan(-200)
    }
  })
})

describe('finais contra o computador', () => {
  it.each(FINAIS.map((f) => [f.nome, f.id] as const))('%s: toda posição tem o resultado prometido', (_, id) => {
    const { meta, posicoes } = METODOS[id]
    for (const fen of posicoes) expect(faltam(fen) === null, fen).toBe(meta === 'empatar')
  })

  it.each(FINAIS.map((f) => [f.nome, f.id] as const))('%s: seguindo as dicas, a pessoa chega ao fim', (_, id) => {
    const { meta, posicoes } = METODOS[id]
    for (const fen of posicoes) {
      let atual = fen
      let meus = 0
      for (let n = 0; n < 60; n++) {
        const jogo = criarJogo(atual)
        if (jogo.isGameOver()) break
        if (jogo.turn() === (meta === 'empatar' ? 'b' : 'w')) meus++
        const l = jogar(atual, aconselhar(atual, () => 0.5).lance!)
        atual = l.after
        if (l.promotion || (meta === 'empatar' && meus >= AGUENTAR)) break
      }
      if (meta === 'mate') expect(criarJogo(atual).isCheckmate(), fen).toBe(true)
      if (meta === 'promover') expect(atual, fen).toMatch(/^[^ ]*Q/)
      if (meta === 'empatar') expect(faltam(atual), fen).toBeNull()
    }
  })

  it('reconhece o afogamento e a torre entregue como empate', () => {
    expect(faltam('7k/8/6Q1/8/8/8/8/K7 b - - 0 1')).toBeNull()
    expect(faltam('8/8/8/8/8/3k4/3R4/7K b - - 0 1')).toBeNull()
  })
})

describe('treino do dia', () => {
  const novo = interpretar({}).treino
  it('começa fácil, sobe devagar com acertos e desce com erros', () => {
    let t = novo
    for (let i = 0; i < 5; i++) t = depoisDoTreino(t, 'misto-0-1', true)
    expect(degrauDe(t)).toBeGreaterThan(0)
    expect(degrauDe(t)).toBeLessThan(DEGRAUS / 2)
    expect(depoisDoTreino(t, 'misto-0-1', false).forca).toBeLessThan(t.forca)
    for (let i = 0; i < 99; i++) t = depoisDoTreino(t, 'misto-9-1', true)
    expect(degrauDe(t)).toBe(DEGRAUS - 1)
    for (let i = 0; i < 99; i++) t = depoisDoTreino(t, 'misto-9-1', false)
    expect(t.forca).toBe(0)
  })
  it('não repete posição na mesma sessão nem enquanto houver nova no degrau', () => {
    let t = { ...novo, forca: 45 }
    for (let sessao = 0; sessao < 7; sessao++) {
      const fila = sortearTreino(t, 5)
      expect(new Set(fila).size).toBe(5)
      expect(fila.filter((id) => t.vistos.includes(id))).toEqual([])
      expect(fila.map((id) => +id.split('-')[1])).toEqual([3, 4, 4, 4, 5])
      t = { ...t, vistos: [...t.vistos, ...fila] }
    }
    // Quando acabam as novas, repete em vez de travar.
    expect(sortearTreino({ ...t, vistos: MISTOS }, 5).every((id) => MISTOS.includes(id))).toBe(true)
  })
  it('o que foi salvo volta igual', () => {
    const salvo = { forca: 37, dia: '2027-01-01', vistos: ['misto-0-3', 'misto-3-10'] }
    expect(interpretar({ treino: salvo }).treino).toEqual(salvo)
  })
})

it('o banco não tem linha sobrando: todas aparecem em alguma série', () => {
  const linhas = Object.values(BANCO)
    .filter(Boolean)
    .reduce((n, s) => n + s.split('\n').length, 0)
  expect(linhas).toBe(DO_BANCO.length)
})
