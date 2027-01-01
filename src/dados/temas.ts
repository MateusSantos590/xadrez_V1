/**
 * Os temas dos exercícios: o que treinam, em que ordem e quantos são. As posições moram em exercicios.ts e
 * banco.ts, que são pesados e só carregam quando a pessoa abre um exercício.
 */

export type Dificuldade = 'facil' | 'medio' | 'dificil'
export const DIFICULDADES: { id: Dificuldade; nome: string; texto: string }[] = [
  { id: 'facil', nome: 'Fácil', texto: 'Poucas peças, para ver a ideia' },
  { id: 'medio', nome: 'Médio', texto: 'Mais peças, como no meio da partida' },
  { id: 'dificil', nome: 'Difícil', texto: 'Posições cheias, com resposta escondida' },
]
/** Exercícios por série: cabe em cinco minutos. */
export const POR_SERIE = 6

/**
 * Um pedaço de tabuleiro com o golpe desenhado. `linhas` segue a notação FEN, em 5 colunas por 3 linhas;
 * as setas são coluna e linha de saída e de chegada, a partir de 0.
 */
export type Cena = { linhas: string; setas: [number, number, number, number][]; mate?: [number, number] }

export type Tema = {
  id: string
  nome: string
  /** Nome para botões, onde cabe pouca coisa. */
  curto: string
  /** O golpe em uma linha, para quem nunca ouviu o nome. */
  frase: string
  /** Os temas aparecem juntos por grupo, na ordem deste arquivo. */
  grupo: string
  /** O que o professor diz antes do primeiro lance. */
  ideia: string
  /** A explicação da página do tema: o que é e quando procurar. */
  explica: string
  cena: Cena
  series: Record<Dificuldade, string[]>
}

type Rascunho = Omit<Tema, 'series' | 'grupo' | 'curto'> & { curto?: string; escritos?: string[] }

/** A série fácil começa pelos exercícios escritos à mão; o resto vem do banco. */
function series(id: string, escritos: string[] = []): Tema['series'] {
  const doBanco = (letra: string, quantos: number) => Array.from({ length: quantos }, (_, i) => `${id}-${letra}${i + 1}`)
  return {
    facil: [...escritos, ...doBanco('f', POR_SERIE - escritos.length)],
    medio: doBanco('m', POR_SERIE),
    dificil: doBanco('d', POR_SERIE),
  }
}

const GRUPOS_DE_TEMAS: [string, Rascunho[]][] = [
  [
    'Para começar',
    [
      {
        id: 'capturas',
        nome: 'Capturas',
        frase: 'Tire do tabuleiro uma peça sem proteção.',
        ideia: 'Antes de capturar, veja se alguém protege o alvo.',
        explica:
          'Uma peça que ninguém protege está solta: quem a captura não perde nada em troca. É assim que se decide a maioria das partidas de quem está começando.',
        cena: { linhas: '5/R3n/5', setas: [[0, 1, 4, 1]] },
        escritos: ['peao-captura', 'captura-certa', 'captura-troca', 'captura-dois-contra-um'],
      },
      {
        id: 'defesa',
        nome: 'Escapar do xeque',
        curto: 'Escapar',
        frase: 'Seu rei foi atacado. Ache a melhor saída.',
        ideia: 'São três saídas: capturar quem ataca, pôr uma peça na frente ou mover o rei. Olhe as três antes de escolher.',
        explica:
          'Todo xeque tem até três respostas: capturar quem ataca, bloquear o caminho ou mover o rei. Quase todo iniciante move o rei sem olhar as outras duas, que costumam ser melhores.',
        cena: { linhas: '2r2/1B3/2K2', setas: [[2, 0, 2, 2]] },
      },
      {
        id: 'abertura',
        nome: 'Primeiros lances',
        frase: 'Comece bem e castigue quem começa mal.',
        ideia: 'No começo da partida, ponha um peão no centro, tire cavalos e bispos de casa e proteja o rei.',
        explica:
          'No começo, o peão vai para o centro, os cavalos e bispos saem de casa e o rei faz o roque. Nas séries média e difícil, o adversário errou em um desses pontos e você aproveita.',
        cena: { linhas: '5/1PP2/3N1', setas: [] },
        escritos: ['abertura-centro', 'abertura-protege', 'abertura-pastor', 'abertura-defesa', 'abertura-roque'],
      },
    ],
  ],
  [
    'Xeque-mate',
    [
      {
        id: 'mate-1',
        nome: 'Xeque-mate em 1',
        curto: 'Mate em 1',
        frase: 'Ache o lance que termina a partida.',
        ideia: 'Ataque o rei e confira três coisas: ele não foge, ninguém entra na frente e ninguém captura sua peça.',
        explica:
          'O rei está atacado e não tem saída: não foge, não bloqueia e não captura. Antes de qualquer lance seu, vale olhar todos os xeques que existem. Um deles pode acabar a partida.',
        cena: { linhas: '2k2/5/R3R', setas: [[0, 2, 0, 0]] },
        escritos: ['mate-escada', 'mate-ultima-linha', 'mate-dama-bispo', 'mate-promocao', 'mate-cavalo'],
      },
      {
        id: 'beijo',
        nome: 'Dama colada no rei',
        curto: 'Dama colada',
        frase: 'A dama encosta no rei com outra peça protegendo.',
        ideia: 'A dama colada ao rei cobre quase todas as fugas. Só falta uma peça sua protegendo a dama.',
        explica:
          'É o xeque-mate mais comum que existe. A dama encosta no rei e, sozinha, fecha as casas em volta. O rei só escaparia capturando a dama, e por isso outra peça sua precisa protegê-la.',
        cena: { linhas: '3k1/3Q1/2B2', setas: [[2, 2, 3, 1]], mate: [3, 0] },
      },
      {
        id: 'ultima',
        nome: 'Mate na última linha',
        curto: 'Última linha',
        frase: 'O rei fica preso atrás dos próprios peões.',
        ideia: 'O rei está na borda, e os peões dele tapam a saída. Uma torre ou uma dama na última linha resolve.',
        explica:
          'Depois do roque, os três peões na frente do rei viram uma parede. Se ninguém cuida da última linha, uma torre ou dama que chega lá dá mate. Serve também de aviso para o seu rei.',
        cena: { linhas: 'R3k/2ppp/5', setas: [[0, 0, 4, 0]] },
      },
      {
        id: 'sufocado',
        nome: 'Mate sufocado',
        frase: 'O cavalo dá mate em um rei cercado pelas próprias peças.',
        ideia: 'O cavalo pula por cima de tudo. Procure um rei sem nenhuma casa livre em volta.',
        explica:
          'As peças do próprio rei ocupam todas as casas em volta dele. Como o cavalo pula, não há o que bloquear: basta que ninguém consiga capturá-lo.',
        cena: { linhas: '3rk/2Npp/5', setas: [[2, 1, 4, 0]] },
      },
      {
        id: 'mate-2',
        nome: 'Xeque-mate em 2',
        curto: 'Mate em 2',
        frase: 'Dois lances seus até o rei ficar sem saída.',
        ideia: 'São dois lances seus. Comece procurando um xeque, porque ele deixa poucas respostas ao adversário.',
        explica:
          'O primeiro lance tira as saídas, o segundo termina. Comece pelos xeques: eles obrigam o adversário a responder, e você consegue prever a resposta.',
        cena: {
          linhas: '1k3/4R/3R1',
          setas: [[3, 2, 3, 0]],
        },
        escritos: ['mate2-escada', 'mate2-ultima-linha', 'mate2-coluna-h', 'mate2-sufocado'],
      },
      {
        id: 'mate-3',
        nome: 'Xeque-mate em 3',
        curto: 'Mate em 3',
        frase: 'Três lances seus, cada um forçando a resposta.',
        ideia: 'Não tente ver tudo de uma vez. Ache um xeque, imagine a única resposta e procure o próximo.',
        explica:
          'Parece muito, mas quase sempre cada lance é um xeque com uma ou duas respostas. Calcule em voz baixa: eu jogo isto, ele só pode aquilo, então eu jogo aquilo outro.',
        cena: {
          linhas: '4k/Q4/2R2',
          setas: [
            [0, 1, 3, 1],
            [2, 2, 2, 0],
          ],
        },
      },
    ],
  ],
  [
    'Golpes para ganhar peças',
    [
      {
        id: 'duplo',
        nome: 'Ataque duplo',
        curto: 'Duplo',
        frase: 'Uma peça sua ataca duas ao mesmo tempo.',
        ideia: 'Um lance, dois alvos. O adversário só joga uma vez, então um dos alvos fica para você.',
        explica:
          'Também chamado de garfo. Uma peça sua ataca duas de uma vez, e o adversário só tem um lance para salvar. Quando um dos alvos é o rei, ele nem escolhe: precisa salvar o rei.',
        cena: {
          linhas: '1k1r1/5/2N2',
          setas: [
            [2, 2, 1, 0],
            [2, 2, 3, 0],
          ],
        },
        escritos: ['garfo-cavalo', 'garfo-peao', 'garfo-dama', 'garfo-bispo', 'duplo-descoberto'],
      },
      {
        id: 'triplo',
        nome: 'Ataque triplo',
        curto: 'Triplo',
        frase: 'Uma peça sua ataca três ao mesmo tempo.',
        ideia: 'Agora são três alvos com um lance só. Depois do ataque, capture o que vale mais.',
        explica:
          'É o garfo com um alvo a mais. Procure cavalos e damas perto do meio do tabuleiro: são as peças que alcançam mais lugares. Depois do ataque, escolha o alvo que vale mais.',
        cena: {
          linhas: '1k1q1/r4/2N2',
          setas: [
            [2, 2, 1, 0],
            [2, 2, 3, 0],
            [2, 2, 0, 1],
          ],
        },
        escritos: ['triplo-cavalo', 'triplo-dama', 'triplo-centro', 'triplo-pretas'],
      },
      {
        id: 'cravada',
        nome: 'Cravada',
        frase: 'A peça não pode sair, porque atrás dela está o rei.',
        ideia: 'Uma peça está cravada quando não pode sair do lugar: atrás dela há outra que vale mais.',
        explica:
          'Torre, bispo e dama conseguem prender uma peça na frente do rei ou da dama. Ela não pode sair, e por isso não foge e também não protege ninguém.',
        cena: { linhas: '5/R1n1k/5', setas: [[0, 1, 2, 1]] },
        escritos: ['cravada-cavalo', 'cravada-ataque', 'cravada-dama', 'cravada-falsa'],
      },
      {
        id: 'espeto',
        nome: 'Espeto',
        frase: 'A peça da frente foge, e você captura a de trás.',
        ideia: 'Parece a cravada ao contrário: a peça que vale mais está na frente. Ela foge, e você captura a de trás.',
        explica:
          'Duas peças em fila, com a mais valiosa na frente. Você ataca a da frente, ela sai, e a de trás fica para você. Rei e dama na mesma linha ou diagonal são o alvo perfeito.',
        cena: { linhas: '5/R1k1q/5', setas: [[0, 1, 4, 1]] },
        escritos: ['espeto-torre', 'espeto-bispo', 'espeto-qual', 'espeto-pretas'],
      },
      {
        id: 'descoberto',
        nome: 'Ataque descoberto',
        curto: 'Descoberto',
        frase: 'Uma peça sai da frente e abre o caminho de outra.',
        ideia: 'Procure uma peça sua tapando o caminho de outra. Quando ela sai atacando, são dois ataques em um lance.',
        explica:
          'Uma peça sua está na frente de outra. Quando ela sai, a de trás passa a atacar. Se a que saiu também ataca alguma coisa, são duas ameaças em um lance só.',
        cena: {
          linhas: '2N2/4k/R3q',
          setas: [
            [0, 2, 4, 2],
            [2, 0, 4, 1],
          ],
        },
      },
      {
        id: 'duplocheque',
        nome: 'Xeque duplo',
        frase: 'Duas peças dão xeque juntas, e o rei é obrigado a andar.',
        ideia: 'Com dois xeques ao mesmo tempo, não adianta bloquear nem capturar. O rei tem de andar, se puder.',
        explica:
          'É o ataque descoberto em que as duas peças atacam o rei. Não dá para bloquear dois caminhos nem capturar duas peças, então o rei precisa andar. Se não houver casa, é mate.',
        cena: {
          linhas: '2k2/4N/2R2',
          setas: [
            [2, 2, 2, 0],
            [4, 1, 2, 0],
          ],
        },
      },
    ],
  ],
  [
    'Golpes em dois tempos',
    [
      {
        id: 'defensor',
        nome: 'Tire o defensor',
        curto: 'Defensor',
        frase: 'Capture quem protege, e depois quem ficou sozinho.',
        ideia: 'A peça que você quer está protegida por uma só. Comece capturando quem protege.',
        explica:
          'Você quer uma peça, mas ela tem um guarda. Se for um só, capture o guarda primeiro. Mesmo que ele seja trocado, a outra fica sem ninguém.',
        cena: {
          linhas: '2p2/1n3/1R2B',
          setas: [
            [4, 2, 2, 0],
            [1, 2, 1, 1],
          ],
        },
      },
      {
        id: 'desvio',
        nome: 'Desvio',
        frase: 'Obrigue o guarda a abandonar o posto.',
        ideia: 'Uma peça está guardando algo importante. Ofereça alguma coisa que a obrigue a sair de lá.',
        explica:
          'Uma peça adversária cuida de uma casa decisiva. Você ataca ou entrega algo que ela precisa capturar, e o posto fica vazio. Pergunte: o que acontece se essa peça não estiver ali?',
        cena: {
          linhas: 'r3k/5/Q3R',
          setas: [
            [0, 2, 0, 0],
            [4, 2, 4, 0],
          ],
        },
      },
      {
        id: 'presa',
        nome: 'Peça encurralada',
        curto: 'Encurralada',
        frase: 'Ataque uma peça que não tem para onde fugir.',
        ideia: 'Atacar só ganha a peça se ela não puder sair. Procure uma que esteja sem casas.',
        explica:
          'Uma peça na borda ou no meio de peões adversários tem poucas casas. Antes de atacá-la, feche as saídas. Depois, um ataque simples já basta.',
        cena: {
          linhas: 'b4/P1P2/1K3',
          setas: [[1, 2, 0, 1]],
        },
      },
      {
        id: 'sacrificio',
        nome: 'Sacrifício',
        frase: 'Entregue uma peça para dar mate logo depois.',
        ideia: 'Entregar uma peça só vale a pena se você já viu o que vem depois. Aqui vem o mate.',
        explica:
          'Você entrega uma peça de propósito, o adversário é obrigado a capturar, e a captura abre o caminho do mate. Antes de entregar qualquer coisa, veja o lance seguinte até o fim.',
        cena: { linhas: '3k1/2Bp1/Q4', setas: [[0, 2, 3, 1]] },
      },
      {
        id: 'promocao',
        nome: 'Promoção',
        frase: 'Leve um peão até o fim e ganhe uma dama.',
        ideia: 'O peão que chega à última linha vira dama. Veja se alguém consegue alcançá-lo no caminho.',
        explica:
          'Com poucas peças no tabuleiro, o peão que avança decide a partida. Conte os passos: se o rei adversário não chega a tempo, seu peão vira dama.',
        cena: { linhas: '5/2P2/3K1', setas: [[2, 1, 2, 0]] },
      },
    ],
  ],
]

export const TEMAS: Tema[] = GRUPOS_DE_TEMAS.flatMap(([grupo, temas]) =>
  temas.map(({ escritos, curto, ...t }) => ({ ...t, curto: curto ?? t.nome, grupo, series: series(t.id, escritos) })),
)
export const GRUPOS = GRUPOS_DE_TEMAS.map(([nome]) => nome)

/** Todos os ids, na ordem dos temas e, em cada um, do fácil ao difícil. */
export const IDS_DE_EXERCICIOS = TEMAS.flatMap((t) => DIFICULDADES.flatMap((d) => t.series[d.id]))

export const temaDe = (exercicio: string) => TEMAS.find((t) => DIFICULDADES.some((d) => t.series[d.id].includes(exercicio)))
export const dificuldadeDe = (tema: Tema, exercicio: string) => DIFICULDADES.find((d) => tema.series[d.id].includes(exercicio))!
