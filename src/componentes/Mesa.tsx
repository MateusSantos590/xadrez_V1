import { CircleCheck, CircleX, Lightbulb } from 'lucide-react'
import type { ReactNode } from 'react'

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

/** Fala do professor. Leitores de tela anunciam cada mudança. */
export function Balao({ tom = 'neutro', children }: { tom?: Tom; children: ReactNode }) {
  return (
    <div role="status">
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

/** Ao trocar de tela, leva o foco e a rolagem de volta ao título, se ele tiver saído de vista. */
export function voltarAoTitulo(el: HTMLElement | null) {
  if (!el) return
  el.focus({ preventScroll: true })
  const { top, bottom } = el.getBoundingClientRect()
  if (top < 80 || bottom > innerHeight) el.scrollIntoView({ block: 'start' })
}
