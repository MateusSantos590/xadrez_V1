import { Crown } from 'lucide-react'

/** De 0 a 3 coroas. As que faltam ficam apagadas, para a pessoa saber que existem. */
export function Coroas({ n }: { n: number }) {
  return (
    <span className="coroas">
      <span className="sr-only">{n} de 3 coroas.</span>
      {[1, 2, 3].map((i) => (
        <Crown key={i} aria-hidden fill="currentColor" data-tem={i <= n || undefined} />
      ))}
    </span>
  )
}
