import { ChessKing, ChessQueen, Crosshair, DoorOpen, Pin } from 'lucide-react'
import type { ReactNode } from 'react'

/** Uma peça (embaixo) e os alvos que ela alcança (em cima), no traço dos outros ícones. */
function Golpe({ alvos, tracos }: { alvos: [number, number][]; tracos: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icone"
      aria-hidden
    >
      <path d={tracos} fill="none" />
      {alvos.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.75" />
      ))}
    </svg>
  )
}

export const ICONE_DO_TEMA: Record<string, ReactNode> = {
  capturas: <Crosshair className="icone" aria-hidden />,
  abertura: <DoorOpen className="icone" aria-hidden />,
  'mate-1': <ChessKing className="icone" aria-hidden />,
  'mate-2': <ChessQueen className="icone" aria-hidden />,
  duplo: (
    <Golpe
      alvos={[
        [5, 5],
        [19, 5],
        [12, 19],
      ]}
      tracos="M10.8 16.5 6.2 7.5M13.2 16.5l4.6-9"
    />
  ),
  triplo: (
    <Golpe
      alvos={[
        [4, 9],
        [12, 4],
        [20, 9],
        [12, 20],
      ]}
      tracos="M10.4 17.8 5.6 11.2M12 17.2V6.8M13.6 17.8l4.8-6.6"
    />
  ),
  cravada: <Pin className="icone" aria-hidden />,
  espeto: (
    <Golpe
      alvos={[
        [9, 15],
        [15.5, 8.5],
      ]}
      tracos="m2.5 21.5 4.6-4.6M10.9 13.1l2.7-2.7M17.4 6.6l4.1-4.1M17.5 2.5h4v4"
    />
  ),
}
