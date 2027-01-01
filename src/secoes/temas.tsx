import {
  ChessKing,
  ChessKnight,
  ChessQueen,
  ChessRook,
  Crosshair,
  Crown,
  DoorOpen,
  Fence,
  Gift,
  Layers2,
  Pin,
  Shield,
  ShieldOff,
  Split,
  Swords,
  Zap,
  type LucideIcon,
} from 'lucide-react'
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

const DESENHOS: Record<string, LucideIcon> = {
  capturas: Crosshair,
  defesa: Shield,
  abertura: DoorOpen,
  'mate-1': ChessKing,
  beijo: ChessQueen,
  ultima: ChessRook,
  sufocado: ChessKnight,
  'mate-2': Swords,
  'mate-3': Swords,
  cravada: Pin,
  descoberto: Layers2,
  duplocheque: Zap,
  defensor: ShieldOff,
  desvio: Split,
  presa: Fence,
  sacrificio: Gift,
  promocao: Crown,
}

/** O desenho pequeno de cada tema, para o caminho. Nas listas, quem mostra o golpe é a cena no tabuleiro. */
export function IconeDoTema({ id }: { id: string }): ReactNode {
  const Lucide = DESENHOS[id]
  if (Lucide) return <Lucide className="icone" aria-hidden />
  if (id === 'espeto')
    return (
      <Golpe
        alvos={[
          [9, 15],
          [15.5, 8.5],
        ]}
        tracos="m2.5 21.5 4.6-4.6M10.9 13.1l2.7-2.7M17.4 6.6l4.1-4.1M17.5 2.5h4v4"
      />
    )
  return id === 'triplo' ? (
    <Golpe
      alvos={[
        [4, 9],
        [12, 4],
        [20, 9],
        [12, 20],
      ]}
      tracos="M10.4 17.8 5.6 11.2M12 17.2V6.8M13.6 17.8l4.8-6.6"
    />
  ) : (
    <Golpe
      alvos={[
        [5, 5],
        [19, 5],
        [12, 19],
      ]}
      tracos="M10.8 16.5 6.2 7.5M13.2 16.5l4.6-9"
    />
  )
}
