import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import type { Passo } from '../dados/tipos'
import { tocar } from '../estado/som'
import { criarJogo, sanPt, type Square } from '../xadrez/regras'
import { Balao, Mesa } from './Mesa'
import { Tabuleiro, type Marca } from './Tabuleiro'
import { Texto } from './Texto'

type Props<T extends Passo['tipo']> = {
  passo: Extract<Passo, { tipo: T }>
  topo: ReactNode
  acoes: ReactNode
  onFeito: () => void
}

const marcar = (casas: Square[] = [], marca: Marca) => Object.fromEntries(casas.map((c) => [c, marca]))

/** "Toque na casa certa": coordenadas e perguntas sobre uma posição. */
export function PassoCasa({ passo, topo, acoes, onFeito }: Props<'casa'>) {
  const [tocada, setTocada] = useState<Square | null>(null)
  const [erros, setErros] = useState(0)
  const certo = !!tocada && passo.aceitas.includes(tocada)
  // Depois de dois erros, a casa certa acende.
  const ajuda = erros >= 2 && !certo ? marcar(passo.aceitas, 'dica') : {}
  return (
    <Mesa
      topo={
        <>
          {topo}
          <p className="mt-3 text-lg font-medium">
            <Texto>{passo.instrucao}</Texto>
          </p>
        </>
      }
      tabuleiro={
        <Tabuleiro
          fen={passo.fen}
          rotulo={passo.titulo}
          marcas={{ ...marcar(passo.marcas, 'foco'), ...ajuda, ...(tocada && { [tocada]: certo ? 'certo' : 'erro' }) }}
          onCasa={(c) => {
            if (certo) return
            setTocada(c)
            const acertou = passo.aceitas.includes(c)
            tocar(acertou ? 'acerto' : 'erro')
            if (acertou) onFeito()
            else setErros((n) => n + 1)
          }}
        />
      }
      base={
        <>
          <Balao tom={!tocada ? 'neutro' : certo ? 'certo' : 'erro'}>
            {!tocada
              ? 'Toque direto no tabuleiro.'
              : certo
                ? passo.acerto
                : `Você tocou em ${tocada}. ${passo.erro}${erros >= 2 ? ' A resposta está piscando no tabuleiro.' : ''}`}
          </Balao>
        </>
      }
      acoes={acoes}
    />
  )
}

/** Abertura lance a lance, com a intenção de cada lance. */
export function PassoSequencia({ passo, topo, acoes, onFeito }: Props<'sequencia'>) {
  const [n, setN] = useState(0)
  const posicoes = useMemo(() => {
    const jogo = criarJogo()
    const lances = passo.lances.map((l) => jogo.move(l.san))
    return [
      { fen: criarJogo().fen(), ultimo: null },
      ...lances.map((l) => ({ fen: l.after, ultimo: { de: l.from, para: l.to } })),
    ]
  }, [passo])
  const total = passo.lances.length
  const ir = (novo: number) => {
    setN(novo)
    if (novo === total) onFeito()
  }
  const numero = (i: number) => (i % 2 ? `${(i + 1) / 2}… ` : `${i / 2 + 1}. `)
  const atual = passo.lances[n - 1]
  return (
    <Mesa
      topo={topo}
      tabuleiro={
        <Tabuleiro
          fen={posicoes[n].fen}
          rotulo={`${passo.titulo}, lance ${n} de ${total}`}
          ultimo={posicoes[n].ultimo}
          setas={posicoes[n].ultimo ? [posicoes[n].ultimo!] : []}
        />
      }
      base={
        <>
          <Balao tom={n === total ? 'certo' : 'neutro'}>
            {atual ? (
              <>
                <strong>
                  {sanPt(atual.san)} ({n % 2 ? 'brancas' : 'pretas'}):
                </strong>{' '}
                {atual.texto}
              </>
            ) : (
              'Esta é a posição inicial. Toque em “Próximo lance” e acompanhe a ideia de cada um.'
            )}
          </Balao>
          <ol className="flex flex-wrap gap-1.5" aria-label="Lances da abertura">
            {passo.lances.map((l, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="min-h-11 rounded-item bg-(--sutil) px-3 font-medium text-texto tabular-nums hover:bg-(--sutil-forte) aria-[current]:bg-creme-claro aria-[current]:text-tinta"
                  aria-current={i === n - 1 ? 'step' : undefined}
                  onClick={() => ir(i + 1)}
                >
                  {numero(i)}
                  {sanPt(l.san)}
                </button>
              </li>
            ))}
          </ol>
        </>
      }
      acoes={
        <>
          <button
            type="button"
            className="botao botao-icone"
            aria-label="Lance anterior"
            disabled={n === 0}
            onClick={() => ir(n - 1)}
          >
            <ArrowLeft aria-hidden />
          </button>
          {n < total && (
            <button type="button" className="botao botao-verde" onClick={() => ir(n + 1)}>
              Próximo lance
              <ArrowRight aria-hidden />
            </button>
          )}
          {acoes}
          {n === total && (
            <button type="button" className="botao botao-liso" onClick={() => ir(0)}>
              <RotateCcw aria-hidden />
              Ver de novo
            </button>
          )}
        </>
      }
    />
  )
}
