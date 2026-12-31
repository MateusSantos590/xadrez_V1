export type Personagem = 'professor' | 'facil' | 'medio' | 'voce'

const olhos = (x1: number, x2: number, y: number, r = 2.6) => (
  <>
    <circle cx={x1} cy={y} r={r} className="fill-tinta" />
    <circle cx={x2} cy={y} r={r} className="fill-tinta" />
    <circle cx={x1 + 0.9} cy={y - 0.9} r={r / 3} className="fill-texto" />
    <circle cx={x2 + 0.9} cy={y - 0.9} r={r / 3} className="fill-texto" />
  </>
)

/** Os personagens do site, desenhados com as próprias peças: peão, torre e cavalo. */
const DESENHO = {
  facil: (
    <>
      <rect width="64" height="64" className="fill-azul" />
      <path d="M0 64 64 14v50z" className="fill-tinta" opacity=".1" />
      <path d="M12 70c0-12 8-15 11-23h18c3 8 11 11 11 23z" className="fill-creme-claro" />
      <path d="M41 47c3 8 11 11 11 23H36c4-8 4-15 1-23z" className="fill-tinta" opacity=".12" />
      <rect x="19" y="42.5" width="26" height="6.5" rx="3.25" className="fill-creme-borda" />
      <circle cx="32" cy="27" r="17" className="fill-creme-claro" />
      <path d="M39 11.500a17 17 0 0 1-9 32.400c12-4 16-20 9-32.400z" className="fill-tinta" opacity=".1" />
      {olhos(25.5, 37.5, 26)}
      <path d="M27 33.500c2.5 3.2 6.5 3.2 9 0" fill="none" strokeWidth="2.2" strokeLinecap="round" className="stroke-tinta" />
      <circle cx="20.5" cy="31.5" r="2.6" className="fill-laranja" opacity=".55" />
      <circle cx="42.5" cy="31.5" r="2.6" className="fill-laranja" opacity=".55" />
    </>
  ),
  medio: (
    <>
      <rect width="64" height="64" className="fill-laranja" />
      <path d="M0 64 64 14v50z" className="fill-tinta" opacity=".1" />
      <path d="M14 70V24h36v46z" className="fill-peca-preta" />
      <path d="M41 24h9v46H38c4-14 5-30 3-46z" className="fill-tinta" opacity=".3" />
      <path d="M10 9h9v6h8V9h10v6h8V9h9v17H10z" className="fill-peca-preta" />
      <path d="M10 22h44v4H10z" className="fill-tinta" opacity=".35" />
      <circle cx="25" cy="37" r="6" className="fill-creme-claro" />
      <circle cx="40" cy="37" r="6" className="fill-creme-claro" />
      {olhos(26, 39, 37.5)}
      <path
        d="m18.5 29.5 10 2.500M46.5 29.500l-10 2.5"
        fill="none"
        strokeWidth="2.6"
        strokeLinecap="round"
        className="stroke-tinta"
      />
      <path
        d="M26.5 48.500c3.5 3 8.5 2.5 12-1"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="stroke-creme-claro"
      />
    </>
  ),
  professor: (
    <>
      <rect width="64" height="64" className="fill-casa" />
      <path d="M0 64 64 14v50z" className="fill-tinta" opacity=".12" />
      <path
        d="M18 70c0-14 12-18 13-28-6 2-9 7-14 7-5 0-9-3-9-7 0-5 7-10 9-17 2-8 7-13 13-15l2-7 6 7c12 3 20 15 20 32 0 11-3 20-5 28z"
        className="fill-creme-claro"
      />
      <path d="M38 10c12 3 20 15 20 32 0 11-3 20-5 28h-9c6-20 6-44-6-60z" className="fill-laranja" />
      <circle cx="11.5" cy="42" r="1.5" className="fill-tinta" />
      <circle cx="27" cy="24" r="7.5" className="fill-texto stroke-tinta" strokeWidth="2.4" />
      <path d="M34.5 23.5 46 21" fill="none" strokeWidth="2.4" strokeLinecap="round" className="stroke-tinta" />
      <circle cx="25.5" cy="24.5" r="2.8" className="fill-tinta" />
      <circle cx="26.4" cy="23.5" r=".9" className="fill-texto" />
    </>
  ),
  voce: (
    <>
      <rect width="64" height="64" className="fill-borda" />
      <circle cx="32" cy="25" r="12" className="fill-texto-fraco" />
      <path d="M10 64c0-14 9-22 22-22s22 8 22 22z" className="fill-texto-fraco" />
    </>
  ),
}

export function Retrato({ quem, className = '' }: { quem: Personagem; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={`retrato ${className}`}>
      {DESENHO[quem]}
    </svg>
  )
}
