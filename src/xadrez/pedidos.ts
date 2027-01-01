import {
  acharMomentos,
  conferirLance,
  escolherLance,
  melhorLance,
  vantagem,
  type Forca,
  type Momento,
  type Tropeco,
} from './motor'
import { criarJogo, type Color } from './regras'
import { aconselhar, type Conselho } from './tabela'

/** A partida viaja como posição inicial + lances: o histórico é preciso para a regra da repetição. */
type Partida = { inicio: string; lances: string[] }
export type Pedido =
  | ({ tipo: 'jogar'; forca: Forca } & Partida)
  | ({ tipo: 'dica' | 'conferir' } & Partida)
  | ({ tipo: 'rever'; humano: Color } & Partida)
  | { tipo: 'final'; fen: string }
  | { tipo: 'vantagem'; fen: string }
export type Resposta<P extends Pedido> = P extends { tipo: 'rever' }
  ? Momento[]
  : P extends { tipo: 'conferir' }
    ? Tropeco | null
    : P extends { tipo: 'final' }
      ? Conselho
      : P extends { tipo: 'vantagem' }
        ? number
        : string | null

export function atender(p: Pedido, aoAvancar?: (parte: number) => void): string | number | null | Momento[] | Tropeco | Conselho {
  if (p.tipo === 'final') return aconselhar(p.fen)
  if (p.tipo === 'vantagem') return vantagem(criarJogo(p.fen))
  const jogo = criarJogo(p.inicio)
  if (p.tipo === 'rever') return acharMomentos(jogo, p.lances, p.humano, aoAvancar)
  p.lances.forEach((l) => jogo.move(l))
  if (p.tipo === 'conferir') return conferirLance(jogo)
  return p.tipo === 'jogar' ? escolherLance(jogo, p.forca) : melhorLance(jogo)
}
