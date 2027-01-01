/** Cada palavra técnica do site, explicada sem usar outra palavra técnica. */
export const GLOSSARIO = {
  abertura: ['Abertura', 'Os primeiros lances da partida, quando cada lado tira as peças da casa inicial.'],
  afogamento: [
    'Afogamento',
    'Quem tem a vez não está sendo atacado, mas também não tem nenhum lance permitido. A partida termina empatada.',
  ],
  captura: ['Captura', 'Mover sua peça para a casa de uma peça adversária. A peça adversária sai do tabuleiro.'],
  coroas: [
    'Coroas',
    'O prêmio por vencer um adversário. São 3 se você vencer sem pedir dica e sem desfazer lance, 2 com até três ajudas e 1 com mais do que isso. Jogar de novo só pode aumentar.',
  ],
  coordenada: ['Coordenada', 'O endereço de uma casa: a letra da coluna mais o número da linha. Exemplo: e4.'],
  cravada: [
    'Cravada',
    'Uma peça que não pode sair do lugar sem expor outra que vale mais e está atrás dela, como o rei ou a dama.',
  ],
  descoberto: [
    'Ataque descoberto',
    'Uma peça sai da frente e abre o caminho para outra atacar. Se a que saiu também ataca, são dois ataques em um lance.',
  ],
  'en passant': [
    'En passant',
    'Francês para “de passagem”. Se um peão adversário anda duas casas e para ao lado do seu, você pode capturá-lo como se ele tivesse andado só uma. Só vale no lance seguinte.',
  ],
  escada: ['Mate da escada', 'Duas torres empurram o rei para a borda, uma linha de cada vez, como quem sobe uma escada.'],
  espeto: [
    'Espeto',
    'Um ataque a duas peças em fila, com a mais valiosa na frente. Ela precisa sair, e a de trás é capturada.',
  ],
  garfo: ['Garfo', 'Uma única peça ataca duas ao mesmo tempo. O adversário só consegue salvar uma.'],
  notacao: [
    'Notação',
    'O jeito de escrever os lances: letra da peça mais a casa de chegada. Cf3 é “cavalo para f3”. O peão não tem letra: e4 é “peão para e4”.',
  ],
  'peao passado': [
    'Peão passado',
    'Um peão que não tem nenhum peão adversário na frente dele nem nas colunas ao lado. O caminho até a promoção está livre de peões.',
  ],
  promocao: ['Promoção', 'Quando seu peão chega à última linha, ele vira outra peça. Quase sempre a melhor escolha é a dama.'],
  repeticao: ['Repetição', 'Se a mesma posição aparece três vezes, a partida termina empatada.'],
  roque: [
    'Roque',
    'Um lance especial que move duas peças juntas: o rei anda duas casas para o lado e a torre pula para o outro lado dele.',
  ],
  sacrificio: ['Sacrifício', 'Entregar uma peça de propósito para conseguir algo melhor em seguida.'],
  xeque: ['Xeque', 'O rei está sendo atacado. É obrigatório proteger o rei no mesmo lance.'],
  'xeque-mate': ['Xeque-mate', 'O rei está atacado e não existe nenhum jeito de escapar. A partida acaba, e quem atacou vence.'],
} as const satisfies Record<string, readonly [string, string]>

export type ChaveTermo = keyof typeof GLOSSARIO
