import { Lightbulb, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Desafio as Dados } from '../dados/tipos'
import { tocar } from '../estado/som'
import { castigo, porQueEIlegal, porQueNaoEMate } from '../xadrez/explicar'
import { fugasFechadas, quemDaXeque, setasDoGolpe } from '../xadrez/golpes'
import { casaDoRei, criarJogo, type Move, type Square } from '../xadrez/regras'
import { Enunciado, Mesa, type Titulo, type Tom } from './Mesa'
import { Tabuleiro, type Marca, type Seta } from './Tabuleiro'
import { Texto } from './Texto'

type Fase = 'preparo' | 'jogando' | 'espera' | 'certo' | 'solucao'
type Props = {
  desafio: Dados
  titulo: Titulo
  /** Conselho para antes do primeiro lance. */
  lembrete?: string
  /** O botão de seguir em frente, ou o de pular enquanto não há o que seguir. */
  acoes?: ReactNode
  /** Regras e conselhos que podem esperar: aparecem embaixo do resultado. */
  extra?: ReactNode
  /** `limpo` é falso se o aluno errou ou pediu dica no caminho. */
  onResolvido?: (limpo: boolean) => void
}

const COMO_JOGAR = 'Toque em uma peça sua para ver aonde ela pode ir. Depois toque na casa de destino.'

const separar = (lance: string) => ({
  de: lance.slice(0, 2) as Square,
  para: lance.slice(2, 4) as Square,
  promotion: lance[4],
})
const executar = (fen: string, lance: string) => {
  const { de, para, promotion } = separar(lance)
  return criarJogo(fen).move({ from: de, to: para, promotion })
}

/** No fim, o tabuleiro mostra o mate: quem ataca o rei e quais casas estavam fechadas. */
function desenharMate(fen: string) {
  const jogo = criarJogo(fen)
  if (!jogo.isCheckmate()) return { setas: [], marcas: {} }
  const rei = casaDoRei(jogo, jogo.turn())!
  return {
    setas: quemDaXeque(jogo).map((de) => ({ de, para: rei })),
    marcas: Object.fromEntries(fugasFechadas(jogo).map((c) => [c, 'fechada' as const])),
  }
}

/**
 * Uma posição, uma tarefa. Corrige na hora, explica o erro, volta a posição e
 * aumenta a ajuda aos poucos: a peça, depois a casa, depois a solução.
 * Use com key={desafio.id} para recomeçar ao trocar de desafio.
 */
export function Desafio({ desafio, titulo, lembrete = COMO_JOGAR, acoes, extra, onResolvido }: Props) {
  const inicial = () => ({
    fen: desafio.fen,
    etapa: 0,
    fase: (desafio.preparo ? 'preparo' : 'jogando') as Fase,
    ajuda: 0,
    fala: null as { tom: Tom; texto: string; palavra?: string } | null,
    marcas: {} as Partial<Record<Square, Marca>>,
    ultimo: (desafio.ultimo ?? null) as Seta | null,
    /** Setas que explicam o que acabou de acontecer. */
    setas: [] as Seta[],
  })
  const [e, setE] = useState(inicial)
  const limpo = useRef(true)
  const espera = useRef<ReturnType<typeof setTimeout>[]>([])
  const depoisDe = (ms: number, f: () => void) => void espera.current.push(setTimeout(f, ms))
  const cancelar = () => espera.current.splice(0).forEach(clearTimeout)
  useEffect(() => cancelar, [])

  const mudar = (parte: Partial<ReturnType<typeof inicial>>) => setE((a) => ({ ...a, ...parte }))
  const aluno = useMemo(() => {
    const vez = criarJogo(desafio.fen).turn()
    return desafio.preparo ? (vez === 'w' ? 'b' : 'w') : vez
  }, [desafio])

  const esperado = desafio.solucao[e.etapa]
  const { de, para } = separar(esperado ?? 'a1a1')

  const textoDaAjuda = (nivel: number) => {
    if (e.etapa > 0) return nivel === 1 ? `Continue com a peça que está em ${de}.` : `Leve a peça de ${de} para ${para}.`
    return nivel === 1 ? desafio.dicaPeca : desafio.dicaCasa
  }

  function reiniciar() {
    cancelar()
    setE(inicial())
  }

  function mostrarSolucao(fen: string, etapa: number) {
    const passos = desafio.solucao.slice(etapa)
    let atual = fen
    mudar({
      fen,
      fase: 'solucao',
      marcas: {},
      setas: [],
      ultimo: null,
      fala: { tom: 'dica', palavra: 'Solução', texto: 'Veja como se faz…' },
    })
    passos.forEach((passo, i) =>
      depoisDe(900 * (i + 1), () => {
        const l = executar(atual, passo)
        atual = l.after
        const fim = i === passos.length - 1
        const mate = desenharMate(atual)
        mudar({
          fen: atual,
          ultimo: { de: l.from, para: l.to },
          // A seta do golpe fica no tabuleiro durante a resposta do adversário.
          setas: fim ? mate.setas : (etapa + i) % 2 === 0 ? setasDoGolpe(l) : [],
          ...(fim && {
            marcas: { ...mate.marcas, [l.to]: 'certo' },
            fala: { tom: 'dica', palavra: 'Solução', texto: `${desafio.acerto} Agora repita você!` },
          }),
        })
      }),
    )
  }

  function pedirAjuda() {
    limpo.current = false
    const ajuda = e.ajuda + 1
    if (ajuda >= 3) return mostrarSolucao(e.fen, e.etapa)
    mudar({ ajuda, fala: { tom: 'dica', texto: textoDaAjuda(ajuda) } })
  }

  /** Por que um lance que não perde nada também não serve. */
  function oQueFalta(l: Move) {
    const restam = (desafio.solucao.length - e.etapa + 1) / 2
    if (desafio.objetivo === 'mate') return `Assim o mate não sai em ${restam} lances.`
    if (!e.etapa) return desafio.erroGeral || 'Não é esse o lance.'
    const capturava = executar(e.fen, esperado).captured
    return capturava && !l.captured ? 'Falta completar: capture a peça que ficou na mira.' : 'O golpe ainda não acabou.'
  }

  function aoLancar(l: Move) {
    cancelar()
    const lance = l.from + l.to + (l.promotion ?? '')
    const falta = e.etapa === desafio.solucao.length - 1 ? desafio.objetivo : 'lance'
    const certo =
      falta === 'mate'
        ? criarJogo(l.after).isCheckmate()
        : lance === esperado || (e.etapa === 0 && !!desafio.tambem?.includes(lance))
    const ultimo = { de: l.from, para: l.to }

    if (certo) {
      const resposta = desafio.solucao[e.etapa + 1]
      if (!resposta) {
        const mate = desenharMate(l.after)
        mudar({
          fen: l.after,
          ultimo,
          fase: 'certo',
          ajuda: 0,
          setas: mate.setas,
          marcas: { ...mate.marcas, [l.to]: 'certo' },
          fala: { tom: 'certo', texto: desafio.acerto },
        })
        tocar('acerto')
        onResolvido?.(limpo.current)
        return
      }
      const setas = setasDoGolpe(l)
      mudar({
        fen: l.after,
        ultimo,
        fase: 'espera',
        ajuda: 0,
        setas,
        marcas: { [l.to]: 'certo' },
        fala: { tom: 'certo', texto: desafio.parciais?.[e.etapa / 2] ?? desafio.parcial ?? 'Isso! Continue.' },
      })
      // Com setas há o que olhar: o adversário espera um pouco mais.
      depoisDe(setas.length ? 1300 : 800, () => {
        const r = executar(l.after, resposta)
        mudar({
          fen: r.after,
          ultimo: { de: r.from, para: r.to },
          fase: 'jogando',
          etapa: e.etapa + 2,
          marcas: {},
          setas: [],
        })
      })
      return
    }

    limpo.current = false
    tocar('erro')
    const ajuda = e.ajuda + 1
    const escrito = desafio.erros?.[lance]
    const pune = !escrito && falta !== 'mate' ? castigo(l) : null
    const motivo = escrito || (falta === 'mate' ? porQueNaoEMate(l) : [pune?.texto, oQueFalta(l)].filter(Boolean).join(' '))
    const proximo = ajuda < 3 ? ` Dica: ${textoDaAjuda(ajuda)}` : ' Vou mostrar a solução.'
    mudar({
      fen: l.after,
      ultimo,
      fase: 'espera',
      setas: pune ? [{ de: pune.de, para: pune.para, tom: 'ruim' }] : [],
      marcas: { [l.to]: 'erro' },
      fala: { tom: 'erro', texto: motivo + proximo },
    })
    depoisDe(ajuda === 3 ? 3200 : pune ? 2200 : 1400, () =>
      ajuda < 3
        ? mudar({ fen: e.fen, ultimo: e.ultimo, fase: 'jogando', marcas: {}, setas: [], ajuda })
        : mostrarSolucao(e.fen, e.etapa),
    )
  }

  function verPreparo() {
    const l = executar(desafio.fen, desafio.preparo!.lance)
    mudar({ fen: l.after, ultimo: { de: l.from, para: l.to }, fase: 'jogando', fala: null })
  }

  const jogando = e.fase === 'jogando'
  const marcas = jogando
    ? { ...(e.ajuda >= 1 && { [de]: 'dica' as const }), ...(e.ajuda >= 2 && { [para]: 'alvo' as const }) }
    : e.marcas
  const enunciado = e.fase === 'preparo' ? desafio.preparo!.texto : desafio.instrucao

  return (
    <Mesa
      topo={
        <Enunciado titulo={titulo}>
          {/* Jogar de brancas é o normal por aqui. Só a exceção precisa de aviso. */}
          {aluno === 'b' && <span className="pretas">Você joga com as pretas.</span>}
          <Texto>{enunciado}</Texto>
        </Enunciado>
      }
      tabuleiro={
        <Tabuleiro
          fen={e.fen}
          rotulo={`Tabuleiro do exercício. ${aluno === 'w' ? 'Você joga com as brancas' : 'Você joga com as pretas'}.`}
          jogaCom={jogando ? aluno : null}
          virado={aluno === 'b'}
          marcas={marcas}
          setas={jogando ? (e.ajuda >= 2 ? [{ de, para }] : []) : e.setas}
          ultimo={e.ultimo}
          onLance={aoLancar}
          onIlegal={(a, b) => mudar({ fala: { tom: 'dica', texto: porQueEIlegal(e.fen, a, b) } })}
        />
      }
      tom={e.fala?.tom}
      palavra={e.fala?.palavra}
      resposta={e.fala?.texto}
      lembrete={e.fase === 'preparo' ? null : lembrete}
      extra={extra}
      acoes={
        <>
          {e.fase === 'preparo' && (
            <button type="button" className="botao botao-verde" onClick={verPreparo}>
              {desafio.preparo!.botao}
            </button>
          )}
          {(jogando || e.fase === 'espera') && (
            <button type="button" className="botao" onClick={pedirAjuda} disabled={!jogando}>
              <Lightbulb aria-hidden />
              {['Ver dica', 'Ver outra dica', 'Ver solução'][e.ajuda] ?? 'Ver solução'}
              <span className="niveis" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <span key={n} data-usada={e.ajuda >= n || undefined} />
                ))}
              </span>
            </button>
          )}
          {e.fase === 'solucao' && (
            <button type="button" className="botao botao-verde" onClick={reiniciar}>
              <RotateCcw aria-hidden />
              Agora eu faço
            </button>
          )}
          {acoes}
          {/* Recomeçar só existe quando há o que recomeçar. */}
          {(e.fase === 'certo' || (e.etapa > 0 && e.fase !== 'solucao')) && (
            <button type="button" className="botao botao-liso" onClick={reiniciar}>
              <RotateCcw aria-hidden />
              {e.fase === 'certo' ? 'Fazer de novo' : 'Recomeçar'}
            </button>
          )}
        </>
      }
    />
  )
}
