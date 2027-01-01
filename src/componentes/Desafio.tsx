import { Lightbulb, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Desafio as Dados } from '../dados/tipos'
import { tocar } from '../estado/som'
import { avisoDePerda, porQueEIlegal, porQueNaoEMate } from '../xadrez/explicar'
import { criarJogo, type Move, type Square } from '../xadrez/regras'
import { Balao, Mesa, type Tom } from './Mesa'
import { Peca } from './Peca'
import { Tabuleiro, type Marca, type Seta } from './Tabuleiro'
import { Texto } from './Texto'

type Fase = 'preparo' | 'jogando' | 'espera' | 'certo' | 'solucao'
type Props = {
  desafio: Dados
  /** Título e texto acima do enunciado. */
  topo: ReactNode
  /** O que o professor diz antes do primeiro lance. */
  fala?: string
  /** O botão de seguir em frente, ou o de pular enquanto não há o que seguir. */
  acoes?: ReactNode
  /** Regras e conselhos que podem esperar: aparecem embaixo da fala do professor. */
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

/**
 * Uma posição, uma tarefa. Corrige na hora, explica o erro, volta a posição e
 * aumenta a ajuda aos poucos: a peça, depois a casa, depois a solução.
 * Use com key={desafio.id} para recomeçar ao trocar de desafio.
 */
export function Desafio({ desafio, topo, fala = COMO_JOGAR, acoes, extra, onResolvido }: Props) {
  const inicial = () => ({
    fen: desafio.fen,
    etapa: 0,
    fase: (desafio.preparo ? 'preparo' : 'jogando') as Fase,
    ajuda: 0,
    fala: null as { tom: Tom; texto: string } | null,
    marcas: {} as Partial<Record<Square, Marca>>,
    ultimo: null as Seta | null,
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
    mudar({ fen, fase: 'solucao', marcas: {}, ultimo: null, fala: { tom: 'dica', texto: 'Veja como se faz…' } })
    passos.forEach((passo, i) =>
      depoisDe(700 * (i + 1), () => {
        const l = executar(atual, passo)
        atual = l.after
        mudar({
          fen: atual,
          ultimo: { de: l.from, para: l.to },
          ...(i === passos.length - 1 && {
            marcas: { [l.to]: 'certo' },
            fala: { tom: 'dica', texto: `Esta é a solução. ${desafio.acerto} Agora repita você!` },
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
        mudar({
          fen: l.after,
          ultimo,
          fase: 'certo',
          ajuda: 0,
          marcas: { [l.to]: 'certo' },
          fala: { tom: 'certo', texto: desafio.acerto },
        })
        tocar('acerto')
        onResolvido?.(limpo.current)
        return
      }
      mudar({
        fen: l.after,
        ultimo,
        fase: 'espera',
        ajuda: 0,
        marcas: { [l.to]: 'certo' },
        fala: { tom: 'certo', texto: desafio.parcial ?? 'Isso! Continue.' },
      })
      depoisDe(800, () => {
        const r = executar(l.after, resposta)
        mudar({ fen: r.after, ultimo: { de: r.from, para: r.to }, fase: 'jogando', etapa: e.etapa + 2, marcas: {} })
      })
      return
    }

    limpo.current = false
    tocar('erro')
    const ajuda = e.ajuda + 1
    const motivo =
      desafio.erros?.[lance] ||
      (falta === 'mate'
        ? porQueNaoEMate(l)
        : [
            avisoDePerda(l),
            e.etapa ? 'Falta completar: capture a peça que ficou na mira.' : desafio.erroGeral || 'Não é esse o lance.',
          ]
            .filter(Boolean)
            .join(' '))
    const proximo = ajuda < 3 ? ` Dica: ${textoDaAjuda(ajuda)}` : ' Vou mostrar a solução.'
    mudar({ fen: l.after, ultimo, fase: 'espera', marcas: { [l.to]: 'erro' }, fala: { tom: 'erro', texto: motivo + proximo } })
    depoisDe(ajuda < 3 ? 1400 : 3200, () =>
      ajuda < 3 ? mudar({ fen: e.fen, ultimo: null, fase: 'jogando', marcas: {}, ajuda }) : mostrarSolucao(e.fen, e.etapa),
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
        <>
          {topo}
          {/* Jogar de brancas é o normal por aqui. Só a exceção precisa de aviso. */}
          {aluno === 'b' && (
            <p className="mt-3 flex items-center gap-2.5 font-titulo font-bold text-texto">
              <span className="grid size-8 place-items-center rounded-md bg-creme text-2xl">
                <Peca tipo="k" cor="b" />
              </span>
              Você joga com as pretas
            </p>
          )}
          <p className="mt-3 text-lg font-medium">
            <Texto>{enunciado}</Texto>
          </p>
        </>
      }
      tabuleiro={
        <Tabuleiro
          fen={e.fen}
          rotulo={`Tabuleiro do exercício. ${aluno === 'w' ? 'Você joga com as brancas' : 'Você joga com as pretas'}.`}
          jogaCom={jogando ? aluno : null}
          virado={aluno === 'b'}
          marcas={marcas}
          setas={jogando && e.ajuda >= 2 ? [{ de, para }] : []}
          ultimo={e.ultimo}
          onLance={aoLancar}
          onIlegal={(a, b) => mudar({ fala: { tom: 'dica', texto: porQueEIlegal(e.fen, a, b) } })}
        />
      }
      base={
        <>
          <Balao tom={e.fala?.tom}>
            {e.fala ? (
              <Texto>{e.fala.texto}</Texto>
            ) : e.fase === 'preparo' ? (
              'Toque no botão abaixo quando estiver pronto.'
            ) : (
              fala
            )}
          </Balao>
          {extra}
        </>
      }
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
