/** Nomes e ordem das aberturas e dos finais. Os lances e as posições moram em aberturas.ts e finais.ts. */
export type Ficha = {
  id: string
  nome: string
  /** Em uma linha, para quem nunca ouviu o nome. */
  frase: string
}

/** `fen` é a posição que representa a abertura na lista. */
export const ABERTURAS: (Ficha & { cor: 'w' | 'b'; contra?: 'e4' | 'd4'; fen: string })[] = [
  {
    id: 'italiana',
    nome: 'Abertura Italiana',
    frase: 'Peças fora rápido e mira no ponto mais fraco das pretas.',
    cor: 'w',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
  },
  {
    id: 'londres',
    nome: 'Sistema Londres',
    frase: 'Quase os mesmos lances em toda partida. Boa para decorar uma só.',
    cor: 'w',
    fen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3',
  },
  {
    id: 'escocesa',
    nome: 'Abertura Escocesa',
    frase: 'Abre o centro cedo e dá espaço para todas as peças.',
    cor: 'w',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq - 0 3',
  },
  {
    id: 'espanhola',
    nome: 'Abertura Espanhola',
    frase: 'Pressiona o cavalo que protege o centro das pretas.',
    cor: 'w',
    fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
  },
  {
    id: 'gambito-da-dama',
    nome: 'Gambito da Dama',
    frase: 'Oferece um peão do lado para mandar no meio.',
    cor: 'w',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2',
  },
  {
    id: 'peao-do-rei',
    nome: 'Peão do rei com as pretas',
    frase: 'A resposta mais natural: peão no centro e peças para fora.',
    cor: 'b',
    contra: 'e4',
    fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
  },
  {
    id: 'caro-kann',
    nome: 'Defesa Caro-Kann',
    frase: 'Firme e fácil de entender, com poucas surpresas.',
    cor: 'b',
    contra: 'e4',
    fen: 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
  },
  {
    id: 'escandinava',
    nome: 'Defesa Escandinava',
    frase: 'Ataca o peão branco já no primeiro lance.',
    cor: 'b',
    contra: 'e4',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
  },
  {
    id: 'francesa',
    nome: 'Defesa Francesa',
    frase: 'Monta uma corrente de peões e ataca a base da outra.',
    cor: 'b',
    contra: 'e4',
    fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
  },
  {
    id: 'siciliana',
    nome: 'Defesa Siciliana',
    frase: 'Troca um peão do lado por um do centro e busca briga.',
    cor: 'b',
    contra: 'e4',
    fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
  },
  {
    id: 'dama-recusado',
    nome: 'Gambito da Dama recusado',
    frase: 'Não aceita o peão oferecido e segura o centro.',
    cor: 'b',
    contra: 'd4',
    fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
  },
]

export const FINAIS: (Ficha & { fen: string })[] = [
  {
    id: 'final-torres',
    nome: 'Mate com duas torres',
    frase: 'Empurre o rei até a borda, uma linha por vez.',
    fen: '8/8/8/3k4/8/8/R7/1R2K3 w - - 0 1',
  },
  {
    id: 'final-dama',
    nome: 'Mate com a dama',
    frase: 'A dama encurrala, e o seu rei vem ajudar.',
    fen: '8/8/3k4/8/8/8/8/3QK3 w - - 0 1',
  },
  {
    id: 'final-torre',
    nome: 'Mate com uma torre',
    frase: 'A torre corta o tabuleiro, e o rei empurra.',
    fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
  },
  {
    id: 'final-peao',
    nome: 'Rei e peão contra rei',
    frase: 'O rei vai na frente e abre caminho para o peão.',
    fen: '4k3/8/8/8/4K3/8/4P3/8 w - - 0 1',
  },
  {
    id: 'final-empate',
    nome: 'Segure o empate',
    frase: 'Com um peão a menos, ainda dá para não perder.',
    fen: '8/8/4k3/8/4P3/4K3/8/8 b - - 0 1',
  },
]
