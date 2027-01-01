import type { NivelId } from '../dados/niveis'

export type Personagem = 'professor' | 'voce' | NivelId

const olhos = (x1: number, x2: number, y: number, r = 2.6) => (
  <>
    <circle cx={x1} cy={y} r={r} className="fill-tinta" />
    <circle cx={x2} cy={y} r={r} className="fill-tinta" />
    <circle cx={x1 + 0.9} cy={y - 0.9} r={r / 3} className="fill-texto" />
    <circle cx={x2 + 0.9} cy={y - 0.9} r={r / 3} className="fill-texto" />
  </>
)

/** Os personagens do site, desenhados com as próprias peças. Os seis adversários e o professor. */
const DESENHO = {
  peao: (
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
  torre: (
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
  cavalo: (
    <>
      <rect width="64" height="64" className="fill-casa-media" />
      <path d="M0 64 64 14v50z" className="fill-tinta" opacity=".1" />
      <path
        d="M46 70c0-15-9-19-10-29 6 1 9 6 14 6 5 0 8-3 8-7 0-5-6-9-9-15-3-8-8-12-14-14l-3-8-6 7c-10 4-17 15-17 31 0 11 3 20 6 29z"
        className="fill-peca-preta"
      />
      <path d="M26 10c-10 4-17 15-17 31 0 11 3 20 6 29h8c-7-20-8-42 6-57z" className="fill-laranja" />
      <path d="M29 4c5 2 9 6 9 12-4-2-9-3-13-1z" className="fill-laranja" />
      <circle cx="53.5" cy="41" r="1.5" className="fill-tinta" />
      <circle cx="38" cy="25" r="6.5" className="fill-creme-claro" />
      <circle cx="39.5" cy="25.5" r="3.2" className="fill-tinta" />
      <circle cx="40.6" cy="24.300" r="1.1" className="fill-texto" />
      <path d="M46 43.500c2.500.8 5 .4 7-1.200" fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-tinta" />
    </>
  ),
  bispo: (
    <>
      <rect width="64" height="64" className="fill-ambar" />
      <path d="M0 64 64 14v50z" className="fill-tinta" opacity=".1" />
      <path d="M12 70c0-11 8-13 11-20h18c3 7 11 9 11 20z" className="fill-creme-claro" />
      <circle cx="32" cy="7.500" r="4" className="fill-creme-claro" />
      <path d="M32 9c10 7 17 16 17 25 0 9-7 14-17 14s-17-5-17-14c0-9 7-18 17-25z" className="fill-creme-claro" />
      <path d="M38 14.500c7 6 11 13 11 19.500 0 9-7 14-17 14 10-4 13-18 6-33.500z" className="fill-tinta" opacity=".1" />
      <path d="M41 12.5 35.5 19.5" fill="none" strokeWidth="3.4" strokeLinecap="round" className="stroke-ambar" />
      <rect x="18" y="46" width="28" height="6.500" rx="3.250" className="fill-creme-borda" />
      {olhos(25.5, 38.5, 32)}
      <path
        d="M21.500 26.500c2-1.500 5-1.500 7 0M35.500 25c2-1.800 5-1.800 7 0"
        fill="none"
        strokeWidth="2.200"
        strokeLinecap="round"
        className="stroke-tinta"
      />
      <path d="M28.500 40.500h7" fill="none" strokeWidth="2.200" strokeLinecap="round" className="stroke-tinta" />
    </>
  ),
  dama: (
    <>
      <rect width="64" height="64" className="fill-vermelho" />
      <path d="M0 64 64 14v50z" className="fill-tinta" opacity=".14" />
      <path d="M10 70c0-13 9-15 12-21h20c3 6 12 8 12 21z" className="fill-creme-claro" />
      <circle cx="32" cy="35" r="16" className="fill-creme-claro" />
      <path d="M39 20.500a16 16 0 0 1-8 30.500c11-5 14-19 8-30.500z" className="fill-tinta" opacity=".1" />
      <path d="M14 10l8 8 10-12 10 12 8-8-3.500 16.500h-29z" className="fill-amarelo" />
      <path d="M17.500 23h29v4h-29z" className="fill-laranja" />
      <circle cx="14" cy="9.500" r="2.600" className="fill-amarelo" />
      <circle cx="32" cy="5.500" r="2.800" className="fill-amarelo" />
      <circle cx="50" cy="9.500" r="2.600" className="fill-amarelo" />
      {olhos(25.5, 38.5, 36.5)}
      <path
        d="m21 32 2.500 1.800M43 32l-2.500 1.800"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-tinta"
      />
      <path
        d="M28 44c2.500 2.200 5.500 2.200 8 0"
        fill="none"
        strokeWidth="2.400"
        strokeLinecap="round"
        className="stroke-vermelho"
      />
      <circle cx="21" cy="42" r="2.400" className="fill-laranja" opacity=".55" />
      <circle cx="43" cy="42" r="2.400" className="fill-laranja" opacity=".55" />
    </>
  ),
  rei: (
    <>
      <rect width="64" height="64" className="fill-borda" />
      <path d="M0 64 64 14v50z" className="fill-tinta" opacity=".3" />
      <path d="M8 70c0-14 10-16 14-22h20c4 6 14 8 14 22z" className="fill-vermelho" />
      <path d="M22 48h20l4 6H18z" className="fill-creme-claro" />
      <path d="M17 24h30v12c0 10-6 17-15 17s-15-7-15-17z" className="fill-peca-preta" />
      <path
        d="M17 36c3 2 5 3.500 9 3.500 3 0 4-1.500 6-1.500s3 1.500 6 1.500c4 0 6-1.500 9-3.500 1 13-6 21-15 21s-16-8-15-21z"
        className="fill-creme-claro"
      />
      <path d="M15 11l7 6h7V9h6v8h7l7-6-2 15H17z" className="fill-amarelo" />
      <path d="M29.500 1.500h5V5H38v4.500h-3.500V13h-5V9.500H26V5h3.500z" className="fill-amarelo" />
      <path d="M17 22.500h30v4H17z" className="fill-laranja" />
      <circle cx="25.500" cy="32" r="3.600" className="fill-creme-claro" />
      <circle cx="38.500" cy="32" r="3.600" className="fill-creme-claro" />
      <circle cx="26" cy="32.300" r="2" className="fill-tinta" />
      <circle cx="38" cy="32.300" r="2" className="fill-tinta" />
      <path d="M28.500 46c2 1.300 5 1.300 7 0" fill="none" strokeWidth="2.400" strokeLinecap="round" className="stroke-tinta" />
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
