import type { ReactNode } from 'react'

/** Arrumação padrão de toda tela com tabuleiro: enunciado, tabuleiro e resposta. */
export function Mesa({ topo, tabuleiro, base }: Record<'topo' | 'tabuleiro' | 'base', ReactNode>) {
  return (
    <div className="mesa">
      <div className="topo min-w-0">{topo}</div>
      <div className="tab ponta-a-ponta">{tabuleiro}</div>
      <div className="base min-w-0 space-y-4">{base}</div>
    </div>
  )
}

export type Tom = 'neutro' | 'certo' | 'erro' | 'dica' | 'creme'

/** Fala do professor. Leitores de tela anunciam cada mudança. */
export function Balao({ tom = 'neutro', children }: { tom?: Tom; children: ReactNode }) {
  return (
    <div role="status">
      {/* a chave reinicia a animação quando o tom muda */}
      <div key={tom} className="balao" data-tom={tom}>
        {children}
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
