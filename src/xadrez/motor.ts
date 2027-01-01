/**
 * O "cérebro" do computador: escolhe lances, dá dicas e acha erros.
 * As regras vêm do chess.js; a conta de quem está melhor mora em busca.ts.
 */
import type { Chess, Color } from 'chess.js'
import { GENTE, type Faixa } from '../dados/gente'
import { MATE, Posicao, TempoEsgotado, codificar } from './busca'
import { habitos } from './gente'
import { lanceDoLivro } from './livro'

/** Como um adversário joga: de que faixa de gente ele copia os hábitos e o quanto ele confere a conta. */
export type Forca = {
  faixa: Faixa
  /** Lances à frente que ele confere, contando o dele. */
  olha: number
  /** Tempo máximo pensando, em milissegundos. */
  tempo: number
  /** 1 erra tanto quanto as pessoas daquela faixa. Menos que isso é mais distraído; mais que isso, mais atento. */
  cuidado: number
  /** Quanto ele se agarra aos hábitos da faixa. Com 1, lances esquisitos ainda aparecem; com 2, quase somem. */
  apego: number
}

/**
 * Quem está melhor agora, em centésimos de peão para as brancas. Resolve as capturas pendentes
 * antes de responder, para a barra não elogiar quem acabou de deixar a dama solta.
 */
export function vantagem(jogo: Chess): number {
  if (jogo.isCheckmate()) return jogo.turn() === 'w' ? -MATE : MATE
  if (jogo.isDraw()) return 0
  const p = new Posicao(jogo.fen())
  p.limitar(performance.now() + 60)
  let nota: number
  try {
    nota = p.quieta(-Infinity, Infinity)
  } catch {
    nota = new Posicao(jogo.fen()).avaliar()
  }
  return jogo.turn() === 'w' ? nota : -nota
}

/** Acima disto a partida está decidida: 20 ou 30 peões de vantagem são a mesma coisa. */
const teto = (n: number) => Math.max(-1500, Math.min(1500, n))
/** Um mate vale muito, mas não infinito: a conta de quanto se perde precisa caber na mesma régua. */
const regua = (n: number) => Math.max(-5000, Math.min(5000, n))
/** Perder uma dama ou o jogo inteiro assusta igual: daqui para cima a conta não precisa ser exata. */
const MARGEM = 900
/** Mais fundo a conta custa caro, e o erro feio já apareceu nas camadas rasas. */
const folgaDa = (olha: number) => (olha < 3 ? MARGEM : olha < 4 ? 250 : 80)

type Nota = { san: string; nota: number }
type Raiz = Nota & { lance: number; empata: boolean }

/**
 * Dá nota a cada lance, aprofundando enquanto houver tempo.
 * Notas dentro da `margem` do melhor são exatas; as piores podem ser só um limite.
 */
export function analisar(
  jogo: Chess,
  olha: number,
  tempoMs: number,
  margem: number | ((olha: number) => number) = 60,
  aCadaCamada?: (notas: Nota[]) => void,
): Nota[] {
  const posicao = new Posicao(jogo.fen())
  let notas: Raiz[] = jogo.moves({ verbose: true }).map((l) => {
    jogo.move(l.san)
    const empata = jogo.isThreefoldRepetition() || jogo.isDrawByFiftyMoves() || jogo.isInsufficientMaterial()
    jogo.undo()
    return { san: l.san, nota: 0, lance: codificar(l.from, l.to, l.promotion), empata }
  })
  const prazo = performance.now() + tempoMs
  for (let prof = 1; prof <= olha; prof++) {
    // A primeira camada sempre termina: assim há resposta mesmo em aparelho lento.
    posicao.limitar(prof === 1 ? Infinity : prazo)
    const folga = typeof margem === 'number' ? margem : margem(prof)
    try {
      let melhor = -Infinity
      const rodada = notas.map((x) => {
        let nota = 0
        if (!x.empata) {
          posicao.fazer(x.lance)
          try {
            nota = -posicao.buscar(prof - 1, -Infinity, folga - melhor, 1)
          } finally {
            posicao.desfazer(x.lance)
          }
        }
        melhor = Math.max(melhor, nota)
        return { ...x, nota }
      })
      notas = rodada.sort((a, b) => b.nota - a.nota)
      aCadaCamada?.(notas)
      if (melhor > MATE - 100) break
    } catch (e) {
      if (e instanceof TempoEsgotado) break
      throw e
    }
  }
  return notas.map(({ san, nota }) => ({ san, nota }))
}

/** O quanto uma perda incomoda: os primeiros centésimos pesam mais que os últimos. */
const incomodo = (perda: number) => Math.log1p(perda / 50)
/** Chance mínima para um lance entrar no sorteio, comparada à do preferido: corta o que quase ninguém jogaria. */
const RARO = 0.02

/** Sorteia uma posição da lista, com a chance de cada uma dada pelo peso. */
export function sortear(pesos: number[], acaso: () => number): number {
  let x = acaso() * pesos.reduce((a, b) => a + b, 0)
  const i = pesos.findIndex((p) => (x -= p) < 0)
  return i < 0 ? pesos.length - 1 : i
}

/** A chance de cada lance ser o escolhido por alguém daquela força. */
export function chances(jogo: Chess, { faixa, olha, tempo, cuidado, apego }: Forca): { san: string; chance: number }[] {
  const lances = jogo.moves({ verbose: true })
  const { contas, habitos: pesos } = GENTE[faixa]
  const camadas: Map<string, number>[] = []
  analisar(jogo, olha, tempo, folgaDa, (notas) => camadas.push(new Map(notas.map((x) => [x.san, regua(x.nota)]))))
  // O primeiro olhar de uma pessoa: como fica a posição, sem pensar na resposta.
  const relance = new Map(lances.map((l) => [l.san, regua(l.san.endsWith('#') ? MATE : -new Posicao(l.after).avaliar())]))
  const vistas = [
    relance,
    ...contas.slice(1).map((_, i) => camadas[i === contas.length - 2 ? camadas.length - 1 : Math.min(i, camadas.length - 1)]),
  ]
  const melhores = vistas.map((v) => Math.max(...v.values()))
  const tabela = habitos(jogo, lances)
  const fundo = vistas.length - 1
  const puxao = lances.map((l, i) => {
    const incomoda = vistas.map((v, d) => incomodo(Math.min(MARGEM, melhores[d] - v.get(l.san)!)))
    // Até 1, a atenção vale para todos os olhares. O que passa disso é conferir de novo, com a conta mais funda.
    const conta = incomoda.reduce(
      (a, x, d) => a + contas[d] * (Math.min(1, cuidado) * x + Math.max(0, cuidado - 1) * incomoda[fundo]),
      0,
    )
    return conta + apego * tabela[i].reduce((a, x, k) => a + x * pesos[k], 0)
  })
  const maior = Math.max(...puxao)
  const soltas = puxao.map((x) => Math.exp(x - maior)).map((x) => (x < RARO ? 0 : x))
  const soma = soltas.reduce((a, b) => a + b, 0)
  return lances.map((l, i) => ({ san: l.san, chance: soltas[i] / soma }))
}

/** Lance do computador. `acaso` existe para os testes poderem fixar a sorte. */
export function escolherLance(jogo: Chess, forca: Forca, acaso: () => number = Math.random): string | null {
  const doLivro = lanceDoLivro(jogo, forca.faixa, acaso)
  if (doLivro) return doLivro
  const lista = chances(jogo, forca)
  if (!lista.length) return null
  return lista[
    sortear(
      lista.map((x) => x.chance),
      acaso,
    )
  ].san
}

/** Melhor lance que o computador consegue achar em pouco tempo (usado no botão Dica). */
export const melhorLance = (jogo: Chess): string | null => analisar(jogo, 5, 700)[0]?.san ?? null

/** A melhor resposta do adversário a um lance já feito e a nota que sobra para quem jogou. */
function depoisDe(jogo: Chess): { resposta: string | null; nota: number } {
  const [melhor] = analisar(jogo, 1, 300)
  return melhor ? { resposta: melhor.san, nota: -melhor.nota } : { resposta: null, nota: jogo.isCheckmate() ? MATE : 0 }
}

/** A resposta do adversário que castiga o último lance do aluno. */
export type Tropeco = { resposta: string; perda: number }
/** Perda mínima para interromper a partida: mais que dois peões, ou seja, pelo menos uma peça. */
const TROPECO = 200

/**
 * Confere o último lance da partida. Só acusa o que custa uma peça (ou o rei) já na próxima resposta e que dava
 * para evitar. Chance perdida não conta, e peça que já estava perdida também não.
 */
export function conferirLance(jogo: Chess): Tropeco | null {
  const { resposta, nota } = depoisDe(jogo)
  const jogado = jogo.undo()
  if (!jogado) return null
  const antes = new Posicao(jogo.fen()).avaliar()
  const melhor = analisar(jogo, 2, 400)[0].nota
  jogo.move(jogado.san)
  const perda = Math.min(teto(melhor), teto(antes)) - teto(nota)
  return resposta && perda >= TROPECO ? { resposta, perda } : null
}

/** Um lance do aluno que custou caro. `antes` é quantos meios-lances já tinham sido jogados. */
export type Momento = { antes: number; jogado: string; melhor: string; perda: number }

/**
 * Relê a partida e devolve até três lances do aluno que mais pioraram a posição dele.
 * Ignora erros que não mudaram nada: quem já estava muito na frente e continuou, ou já perdido.
 */
export function acharMomentos(jogo: Chess, lances: string[], humano: Color, aoAvancar?: (parte: number) => void): Momento[] {
  const momentos: Momento[] = []
  lances.forEach((jogado, antes) => {
    if (jogo.turn() === humano) {
      const melhor = analisar(jogo, 2, 400)[0]
      if (melhor.san !== jogado) {
        jogo.move(jogado)
        const { nota } = depoisDe(jogo)
        jogo.undo()
        const perda = teto(melhor.nota) - teto(nota)
        const tinhaMate = melhor.san.endsWith('#')
        if (perda >= 150 && (tinhaMate || (nota < 600 && melhor.nota > -900)))
          momentos.push({ antes, jogado, melhor: melhor.san, perda })
      }
    }
    jogo.move(jogado)
    aoAvancar?.((antes + 1) / lances.length)
  })
  return momentos
    .sort((a, b) => b.perda - a.perda)
    .slice(0, 3)
    .sort((a, b) => a.antes - b.antes)
}
