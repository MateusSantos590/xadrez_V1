/**
 * Ponte entre o chess.js (que conhece as regras) e o site (que fala português).
 * Nenhuma regra de xadrez é reimplementada aqui.
 */
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js'

export type { Color, Move, PieceSymbol, Square }

export const COLUNAS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
export const FEN_INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** Todas as casas, de a8 até h1 (ordem de leitura com as brancas embaixo). */
export const CASAS: Square[] = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((l) => COLUNAS.map((c) => `${c}${l}` as Square))

type Info = { nome: string; artigo: 'o' | 'a'; letra: string; valor: number; feminino: boolean }

export const PECAS: Record<PieceSymbol, Info> = {
  k: { nome: 'rei', artigo: 'o', letra: 'R', valor: 0, feminino: false },
  q: { nome: 'dama', artigo: 'a', letra: 'D', valor: 9, feminino: true },
  r: { nome: 'torre', artigo: 'a', letra: 'T', valor: 5, feminino: true },
  b: { nome: 'bispo', artigo: 'o', letra: 'B', valor: 3, feminino: false },
  n: { nome: 'cavalo', artigo: 'o', letra: 'C', valor: 3, feminino: false },
  p: { nome: 'peão', artigo: 'o', letra: '', valor: 1, feminino: false },
}

export const nomeCor = (cor: Color, feminino = false) =>
  cor === 'w' ? (feminino ? 'branca' : 'branco') : feminino ? 'preta' : 'preto'

/** "a torre", "o cavalo" */
export const comArtigo = (t: PieceSymbol) => `${PECAS[t].artigo} ${PECAS[t].nome}`
/** "uma torre", "um cavalo" */
export const comArtigoIndefinido = (t: PieceSymbol) => `${PECAS[t].feminino ? 'uma' : 'um'} ${PECAS[t].nome}`
/** "Torre branca" */
export const nomeCompleto = (t: PieceSymbol, cor: Color) => maiuscula(`${PECAS[t].nome} ${nomeCor(cor, PECAS[t].feminino)}`)

export const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const pontos = (n: number) => `${n} ${n === 1 ? 'ponto' : 'pontos'}`

const LETRA_PT: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' }
/** Notação em português: "Nf3" vira "Cf3"; "O-O" e casas ficam iguais. */
export const sanPt = (san: string) => san.replace(/[KQRBN]/g, (l) => LETRA_PT[l])

/** Cria um jogo mesmo em posições de estudo sem reis (as lições de cada peça). */
export const criarJogo = (fen = FEN_INICIAL) => new Chess(fen, { skipValidation: true })

/** Mesma posição, com a vez passada para a cor pedida. */
export function comVezDe(fen: string, cor: Color) {
  const partes = fen.split(' ')
  if (partes[1] === cor) return fen
  partes[1] = cor
  partes[3] = '-'
  return partes.join(' ')
}

export function casaDoRei(jogo: Chess, cor: Color): Square | null {
  return jogo.findPiece({ type: 'k', color: cor })[0] ?? null
}

/** "Peão de e2 para e4", sem o aviso de xeque no fim. */
export const falar = (l: Move) => descreverLance(l).replace(/\. Xeque.*$/, '')

/** Frase completa de um lance, para leitores de tela e para o resumo da partida. */
export function descreverLance(l: Move): string {
  if (l.isKingsideCastle()) return 'Roque pequeno: rei e torre se moveram juntos'
  if (l.isQueensideCastle()) return 'Roque grande: rei e torre se moveram juntos'
  let frase = `${maiuscula(PECAS[l.piece].nome)} de ${l.from} para ${l.to}`
  if (l.captured) frase += `, capturou ${comArtigoIndefinido(l.captured)}`
  if (l.isEnPassant()) frase += ' de passagem (en passant)'
  if (l.promotion) frase += ` e virou ${PECAS[l.promotion].nome}`
  if (l.san.endsWith('#')) frase += '. Xeque-mate!'
  else if (l.san.endsWith('+')) frase += '. Xeque!'
  return frase
}

/** Peças que cada lado capturou e a vantagem em pontos de quem joga de `cor`. */
export function placar(historico: Move[], fen: string) {
  const capturas: Record<Color, PieceSymbol[]> = { w: [], b: [] }
  for (const l of historico) if (l.captured) capturas[l.color].push(l.captured)
  const ordem = (a: PieceSymbol, b: PieceSymbol) => PECAS[b].valor - PECAS[a].valor || a.localeCompare(b)
  capturas.w.sort(ordem)
  capturas.b.sort(ordem)
  let saldoBrancas = 0
  for (const letra of fen.split(' ')[0]) {
    const tipo = letra.toLowerCase()
    if (tipo in PECAS) saldoBrancas += (letra === tipo ? -1 : 1) * PECAS[tipo as PieceSymbol].valor
  }
  return { capturas, saldoBrancas }
}

export type Fim = { tipo: 'mate'; vencedor: Color } | { tipo: 'afogamento' | 'repeticao' | 'material' | 'cinquenta' }

export function verificarFim(jogo: Chess): Fim | null {
  if (jogo.isCheckmate()) return { tipo: 'mate', vencedor: jogo.turn() === 'w' ? 'b' : 'w' }
  if (jogo.isStalemate()) return { tipo: 'afogamento' }
  if (jogo.isInsufficientMaterial()) return { tipo: 'material' }
  if (jogo.isThreefoldRepetition()) return { tipo: 'repeticao' }
  if (jogo.isDrawByFiftyMoves()) return { tipo: 'cinquenta' }
  return null
}
