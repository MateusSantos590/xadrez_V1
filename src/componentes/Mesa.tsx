import { CircleCheck, CircleX, Lightbulb } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Retrato } from './Retrato'

/** Arrumação padrão de toda tela com tabuleiro: enunciado, tabuleiro, resposta e botões. */
export function Mesa({ topo, tabuleiro, base, acoes }: Record<'topo' | 'tabuleiro' | 'base' | 'acoes', ReactNode>) {
  return (
    <div className="mesa">
      <div className="topo min-w-0">{topo}</div>
      <div className="tab ponta-a-ponta">{tabuleiro}</div>
      <div className="base min-w-0">
        {base}
        <div className="acoes">{acoes}</div>
      </div>
    </div>
  )
}

export type Tom = 'neutro' | 'certo' | 'erro' | 'dica'
const DESENHO = {
  neutro: null,
  certo: <CircleCheck aria-hidden />,
  erro: <CircleX aria-hidden />,
  dica: <Lightbulb aria-hidden />,
}

/**
 * Fala do professor. Leitores de tela anunciam cada mudança. No celular ela fica embaixo do tabuleiro: quando o
 * professor corrige, a fala entra na tela; quando a pessoa acerta, entra também o botão de seguir.
 */
export function Balao({ tom = 'neutro', children }: { tom?: Tom; children: ReactNode }) {
  const fala = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const base = fala.current?.closest('.base')
    if (tom === 'neutro' || !base) return
    const alvo = tom === 'certo' ? (base.querySelector('.acoes') ?? fala.current) : fala.current
    alvo!.scrollIntoView({ block: 'nearest' })
  }, [tom])
  return (
    <div ref={fala} role="status" className="fala">
      <Retrato quem="professor" />
      {/* a chave reinicia a animação quando o tom muda */}
      <div key={tom} className="balao" data-tom={tom}>
        {DESENHO[tom]}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  )
}

export function Barra({ feitas, total, rotulo }: { feitas: number; total: number; rotulo: string }) {
  return (
    <div
      className="barra"
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={feitas}
      aria-valuetext={`${feitas} de ${total}`}
    >
      <div style={{ transform: `scaleX(${feitas / total})` }} />
    </div>
  )
}

/** Título da tela: ícone, nome, uma frase e, se houver, o placar do que já foi feito. */
export function Cabeca({
  id,
  icone,
  titulo,
  children,
  placar,
}: {
  id: string
  icone: ReactNode
  titulo: string
  children?: ReactNode
  placar?: { feitas: number; total: number; texto: string; rotulo: string }
}) {
  return (
    <div className="cabeca">
      <div>
        <h1 id={id} tabIndex={-1} className="outline-none">
          {icone}
          {titulo}
        </h1>
        {children && <p>{children}</p>}
      </div>
      {placar && (
        <div className="placar">
          <p>
            {placar.feitas} de {placar.total}
            <span className="unidade"> {placar.texto}</span>
          </p>
          <Barra feitas={placar.feitas} total={placar.total} rotulo={placar.rotulo} />
        </div>
      )}
    </div>
  )
}

/**
 * Ao trocar de tela, leva o foco ao título e, se ele tiver saído de vista, a rolagem também.
 * No celular o tabuleiro fica embaixo do enunciado: rola até os dois aparecerem juntos.
 */
export function voltarAoTitulo(el: HTMLElement | null) {
  if (!el) return
  el.focus({ preventScroll: true })
  const { top, bottom } = el.getBoundingClientRect()
  const mesa = el.closest('.mesa')
  const tabuleiro = mesa?.querySelector('.tab')?.getBoundingClientRect()
  const empilhado = tabuleiro && tabuleiro.top >= bottom
  if (top < 80 || bottom > innerHeight || (empilhado && tabuleiro.bottom > innerHeight - 64))
    (mesa?.querySelector('.topo') ?? el).scrollIntoView({ block: 'start' })
}
