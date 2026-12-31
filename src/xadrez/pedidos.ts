import { acharMomentos, escolherLance, melhorLance, type Momento, type Nivel } from './motor'
import { criarJogo, type Color } from './regras'

/** A partida viaja como posição inicial + lances: o histórico é preciso para a regra da repetição. */
type Partida = { inicio: string; lances: string[] }
export type Pedido =
  ({ tipo: 'jogar'; nivel: Nivel } & Partida) | ({ tipo: 'dica' } & Partida) | ({ tipo: 'rever'; humano: Color } & Partida)
export type Resposta<P extends Pedido> = P extends { tipo: 'rever' } ? Momento[] : string | null

export function atender(p: Pedido, aoAvancar?: (parte: number) => void): string | null | Momento[] {
  const jogo = criarJogo(p.inicio)
  if (p.tipo === 'rever') return acharMomentos(jogo, p.lances, p.humano, aoAvancar)
  p.lances.forEach((l) => jogo.move(l))
  return p.tipo === 'dica' ? melhorLance(jogo) : escolherLance(jogo, p.nivel)
}
