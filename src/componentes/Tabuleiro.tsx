import { Check, Crown, Star, X } from 'lucide-react'
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  CASAS,
  COLUNAS,
  PECAS,
  casaDoRei,
  criarJogo,
  ehPromocao,
  nomeCompleto,
  type Color,
  type Move,
  type PieceSymbol,
  type Square,
} from '../xadrez/regras'
import { tocar as tocarSom } from '../estado/som'
import { Peca } from './Peca'

/** 'fechada' marca, no xeque-mate, as casas para onde o rei não pode fugir. */
export type Marca = 'dica' | 'alvo' | 'certo' | 'erro' | 'foco' | 'fechada'
/** 'ruim' e 'boa' servem à revisão da partida: o lance jogado e o que era melhor. */
export type Seta = { de: Square; para: Square; tom?: 'ruim' | 'boa' }

/** Carimbo no canto de uma casa: o que achar do lance que terminou ali. */
export type Selo = 'certo' | 'erro' | 'melhor' | 'duvida' | 'grave' | 'mate' | 'vitoria'

type Props = {
  fen: string
  rotulo: string
  /** Cor que o aluno pode mover. Sem ela, o tabuleiro é só para olhar ou tocar casas. */
  jogaCom?: Color | null
  /** Restringe as peças que podem andar (lições de uma peça só). */
  soPeca?: PieceSymbol
  virado?: boolean
  marcas?: Partial<Record<Square, Marca>>
  setas?: Seta[]
  selos?: Partial<Record<Square, Selo>>
  ultimo?: Seta | null
  selecaoInicial?: Square | null
  onLance?: (lance: Move) => void
  onIlegal?: (de: Square, para: Square) => void
  /** Recebe toda casa tocada (lições de coordenadas). */
  onCasa?: (casa: Square) => void
  onSelecao?: (casa: Square | null) => void
}

const DESENHO_SELO: Record<Selo, ReactNode> = {
  certo: <Check />,
  erro: <X />,
  melhor: <Star fill="currentColor" />,
  duvida: '?',
  grave: '??',
  mate: '#',
  vitoria: <Crown fill="currentColor" />,
}
const NUMEROS = [0, 1, 2, 3, 4, 5, 6, 7]
const PROMOCOES: PieceSymbol[] = ['q', 'r', 'b', 'n']
const posicao = (casa: Square, virado: boolean) => {
  const c = casa.charCodeAt(0) - 97
  const l = 8 - +casa[1]
  return virado ? { c: 7 - c, l: 7 - l } : { c, l }
}
const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Tabuleiro usado no site inteiro. Quem usa manda a posição (FEN) e recebe os lances;
 * aqui moram a seleção, o arrastar, o teclado, a escolha da promoção e as animações.
 */
export function Tabuleiro({
  fen,
  rotulo,
  jogaCom = null,
  soPeca,
  virado = false,
  marcas = {},
  setas = [],
  selos = {},
  ultimo,
  selecaoInicial = null,
  onLance,
  onIlegal,
  onCasa,
  onSelecao,
}: Props) {
  const raiz = useRef<HTMLDivElement>(null)
  const casasRef = useRef(new Map<Square, HTMLButtonElement>())
  const [selecao, setSelecao] = useState<Square | null>(selecaoInicial)
  const [promocao, setPromocao] = useState<Seta | null>(null)
  const [foco, setFoco] = useState<Square>(selecaoInicial ?? (jogaCom === 'b' ? 'e7' : 'e2'))
  const arraste = useRef<{ casa: Square; x: number; y: number; el: HTMLElement | null; ativo: boolean } | null>(null)
  const ignorarClique = useRef(false)
  const pularAnimacao = useRef(false)

  const { pecas, lances, xeque } = useMemo(() => {
    const jogo = criarJogo(fen)
    const pecas = new Map(CASAS.flatMap((c) => (jogo.get(c) ? [[c, jogo.get(c)!] as const] : [])))
    const lances =
      jogaCom && jogo.turn() === jogaCom ? jogo.moves({ verbose: true }).filter((l) => !soPeca || l.piece === soPeca) : []
    return { pecas, lances, xeque: jogo.isCheck() ? casaDoRei(jogo, jogo.turn()) : null }
  }, [fen, jogaCom, soPeca])

  const minhaVez = lances.length > 0
  const alvos = useMemo(() => new Map(lances.filter((l) => l.from === selecao).map((l) => [l.to, l])), [lances, selecao])

  // Posição nova: larga a seleção antiga (sem isso, os pontos apontariam casas erradas).
  const [fenVisto, setFenVisto] = useState(fen)
  if (fenVisto !== fen) {
    setFenVisto(fen)
    setSelecao(null)
    setPromocao(null)
  }

  // Anima comparando a posição anterior com a nova: serve para lance, roque, desfazer e resposta do computador.
  const anteriores = useRef(pecas)
  useLayoutEffect(() => {
    const antes = anteriores.current
    anteriores.current = pecas
    const pular = pularAnimacao.current
    pularAnimacao.current = false
    if (antes === pecas) return
    const igual = (a?: { type: string; color: string }, b?: { type: string; color: string }) =>
      a?.type === b?.type && a?.color === b?.color
    const sairam = CASAS.filter((c) => antes.has(c) && !igual(antes.get(c), pecas.get(c)))
    const chegaram = CASAS.filter((c) => pecas.has(c) && !igual(antes.get(c), pecas.get(c)))
    // Mudou coisa demais para ser um lance: é outra posição, e ela só aparece.
    if (sairam.length > 4 || chegaram.length > 2 || !chegaram.length) return
    tocarSom(xeque ? 'xeque' : pecas.size < antes.size ? 'captura' : 'lance')
    if (semMovimento()) return
    for (const para of chegaram) {
      const p = pecas.get(para)!
      const de =
        sairam.find((c) => igual(antes.get(c), p)) ??
        sairam.find((c) => antes.get(c)!.color === p.color && (antes.get(c)!.type === 'p' || p.type === 'p'))
      if (!de || (pular && p.type !== 'r')) continue
      const a = posicao(de, virado)
      const b = posicao(para, virado)
      const botao = casasRef.current.get(para)
      botao
        ?.querySelector('.peca')
        ?.animate([{ transform: `translate(${(a.c - b.c) * 100}%, ${(a.l - b.l) * 100}%)` }, { transform: 'none' }], {
          duration: 220,
          easing: 'cubic-bezier(.2,.8,.3,1)',
        })
      // Enquanto desliza, a peça passa por cima das outras.
      botao?.animate([{ zIndex: 5 }, { zIndex: 5 }], { duration: 220 })
    }
  }, [pecas, virado, xeque])

  const selecionar = (casa: Square | null) => {
    setSelecao(casa)
    onSelecao?.(casa)
  }
  const ehMinha = (casa: Square) => minhaVez && pecas.get(casa)?.color === jogaCom

  function tentar(de: Square, para: Square) {
    if (ehPromocao(lances, de, para)) return setPromocao({ de, para })
    const lance = lances.find((l) => l.from === de && l.to === para)
    if (lance) {
      onLance?.(lance)
      setSelecao(null)
    } else {
      onIlegal?.(de, para)
      selecionar(null)
    }
  }

  function tocar(casa: Square) {
    setFoco(casa)
    if (ignorarClique.current) return
    onCasa?.(casa)
    if (!minhaVez) return
    if (selecao && alvos.has(casa)) return tentar(selecao, casa)
    if (ehMinha(casa)) return selecionar(selecao === casa ? null : casa)
    if (selecao) tentar(selecao, casa)
    else onSelecao?.(casa)
  }

  const casaEm = (x: number, y: number): Square | null => {
    const r = raiz.current!.getBoundingClientRect()
    let c = Math.floor(((x - r.left) / r.width) * 8)
    let l = Math.floor(((y - r.top) / r.height) * 8)
    if (c < 0 || c > 7 || l < 0 || l > 7) return null
    if (virado) [c, l] = [7 - c, 7 - l]
    return CASAS[l * 8 + c]
  }

  const soltar = () => {
    const a = arraste.current
    if (a?.el) {
      a.el.style.transform = ''
      a.el.closest('button')!.style.zIndex = ''
    }
    arraste.current = null
  }

  function aoMover(e: React.PointerEvent) {
    const a = arraste.current
    if (!a) return
    const dx = e.clientX - a.x
    const dy = e.clientY - a.y
    if (!a.ativo) {
      if (Math.hypot(dx, dy) < 6) return
      a.ativo = true
      if (selecao !== a.casa) selecionar(a.casa)
    }
    if (a.el) {
      a.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`
      a.el.closest('button')!.style.zIndex = '6'
    }
  }

  function aoSoltar(e: React.PointerEvent) {
    const a = arraste.current
    soltar()
    if (!a?.ativo) return
    ignorarClique.current = true
    setTimeout(() => (ignorarClique.current = false), 0)
    const para = casaEm(e.clientX, e.clientY)
    if (!para || para === a.casa) return
    if (lances.some((l) => l.from === a.casa && l.to === para)) {
      pularAnimacao.current = true
      setTimeout(() => (pularAnimacao.current = false), 100)
    }
    tentar(a.casa, para)
  }

  function teclado(e: React.KeyboardEvent) {
    if (e.key === 'Escape' && selecao) return selecionar(null)
    const passo = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]
    if (!passo) return
    e.preventDefault()
    const s = virado ? -1 : 1
    const i = CASAS.indexOf(foco)
    const c = (i % 8) + passo[0] * s
    const l = Math.floor(i / 8) + passo[1] * s
    if (c < 0 || c > 7 || l < 0 || l > 7) return
    const nova = CASAS[l * 8 + c]
    setFoco(nova)
    casasRef.current.get(nova)?.focus()
  }

  const primeiraOpcao = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (promocao) primeiraOpcao.current?.focus()
  }, [promocao])

  return (
    <div className="tabuleiro" ref={raiz} role="group" aria-label={rotulo} onKeyDown={teclado}>
      {(virado ? [...CASAS].reverse() : CASAS).map((casa) => {
        const p = pecas.get(casa)
        const alvo = alvos.get(casa)
        const nome = p ? `${nomeCompleto(p.type, p.color)} em ${casa}` : `Casa ${casa}, vazia`
        const marca = marcas[casa]
        const selo = selos[casa] ?? (marca === 'certo' || marca === 'erro' ? marca : undefined)
        const estado = alvo ? (alvo.captured ? ', pode capturar' : ', pode mover para cá') : ''
        return (
          <button
            key={casa}
            type="button"
            ref={(el) => {
              if (el) casasRef.current.set(casa, el)
            }}
            className="casa"
            data-casa={casa}
            data-clara={(casa.charCodeAt(0) + +casa[1]) % 2 === 1 || undefined}
            data-minha={ehMinha(casa) || undefined}
            data-selecionada={selecao === casa || undefined}
            data-ultimo={ultimo?.de === casa || ultimo?.para === casa || undefined}
            data-marca={marca}
            data-xeque={xeque === casa || undefined}
            data-alvo={alvo ? (alvo.captured ? 'captura' : 'mover') : undefined}
            tabIndex={foco === casa ? 0 : -1}
            aria-label={nome + estado + (xeque === casa ? ', em xeque' : '')}
            aria-pressed={selecao === casa}
            onClick={() => tocar(casa)}
            onPointerDown={(e) => {
              if (e.button !== 0 || !ehMinha(casa)) return
              e.currentTarget.setPointerCapture(e.pointerId)
              arraste.current = {
                casa,
                x: e.clientX,
                y: e.clientY,
                el: e.currentTarget.querySelector<HTMLElement>('.peca'),
                ativo: false,
              }
            }}
            onPointerMove={aoMover}
            onPointerUp={aoSoltar}
            onPointerCancel={soltar}
          >
            {p && <Peca tipo={p.type} cor={p.color} />}
            {selo && (
              <span className="selo" data-tipo={selo} aria-hidden="true">
                {DESENHO_SELO[selo]}
              </span>
            )}
          </button>
        )
      })}

      {/* Letras e números ficam fora dos botões, cujo nome já diz a casa. */}
      {NUMEROS.map((n) => (
        <Fragment key={n}>
          <span className="linha" aria-hidden="true" data-clara={n % 2 === 0 || undefined} style={{ top: `${n * 12.5 + 0.5}%` }}>
            {virado ? n + 1 : 8 - n}
          </span>
          <span
            className="coluna"
            aria-hidden="true"
            data-clara={n % 2 === 1 || undefined}
            style={{ right: `${87.5 - n * 12.5 + 0.5}%` }}
          >
            {COLUNAS[virado ? 7 - n : n]}
          </span>
        </Fragment>
      ))}

      {setas.length > 0 && (
        <svg className="setas" viewBox="0 0 8 8" aria-hidden="true">
          {setas.map(({ de, para, tom }) => {
            const a = posicao(de, virado)
            const b = posicao(para, virado)
            const dx = b.c - a.c
            const dy = b.l - a.l
            const n = Math.hypot(dx, dy) || 1
            const [ux, uy] = [dx / n, dy / n]
            const [x, y] = [b.c + 0.5 - ux * 0.12, b.l + 0.5 - uy * 0.12]
            const [bx, by] = [x - ux * 0.42, y - uy * 0.42]
            return (
              <g key={de + para} data-tom={tom}>
                <line x1={a.c + 0.5 + ux * 0.3} y1={a.l + 0.5 + uy * 0.3} x2={bx} y2={by} />
                <polygon points={`${x},${y} ${bx - uy * 0.26},${by + ux * 0.26} ${bx + uy * 0.26},${by - ux * 0.26}`} />
              </g>
            )
          })}
        </svg>
      )}

      {promocao && (
        <div className="promocao" role="dialog" aria-label="Escolha a nova peça">
          <div>
            <p>Seu peão chegou ao fim! Ele vira:</p>
            <div className="grid grid-cols-4">
              {PROMOCOES.map((t, i) => (
                <button
                  key={t}
                  type="button"
                  ref={i === 0 ? primeiraOpcao : undefined}
                  onClick={() => {
                    const lance = lances.find((l) => l.from === promocao.de && l.to === promocao.para && l.promotion === t)
                    setPromocao(null)
                    setSelecao(null)
                    if (lance) onLance?.(lance)
                  }}
                >
                  <Peca tipo={t} cor={jogaCom ?? 'w'} />
                  {PECAS[t].nome}
                </button>
              ))}
            </div>
            <button type="button" className="cancelar" onClick={() => setPromocao(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
