import { acharMomentos, conferirLance, escolherLance, melhorLance, type Forca, type Momento, type Tropeco } from './motor'
import { criarJogo, type Color } from './regras'

/** A partida viaja como posição inicial + lances: o histórico é preciso para a regra da repetição. */
type Partida = { inicio: string; lances: string[] }
export type Pedido =
  | ({ tipo: 'jogar'; forca: Forca } & Partida)
  | ({ tipo: 'dica' | 'conferir' } & Partida)
  | ({ tipo: 'rever'; humano: Color } & Partida)
export type Resposta<P extends Pedido> = P extends { tipo: 'rever' }
  ? Momento[]
  : P extends { tipo: 'conferir' }
    ? Tropeco | null
    : string | null

export function atender(p: Pedido, aoAvancar?: (parte: number) => void): string | null | Momento[] | Tropeco {
  const jogo = criarJogo(p.inicio)
  if (p.tipo === 'rever') return acharMomentos(jogo, p.lances, p.humano, aoAvancar)
  p.lances.forEach((l) => jogo.move(l))
  if (p.tipo === 'conferir') return conferirLance(jogo)
  return p.tipo === 'jogar' ? escolherLance(jogo, p.forca) : melhorLance(jogo)
}
