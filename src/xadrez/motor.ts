/**
 * O "cérebro" do computador: escolhe lances, dá dicas e acha erros.
 * As regras vêm do chess.js; a conta de quem está melhor mora em busca.ts.
 */
import type { Chess, Color } from 'chess.js'
import { MATE, Posicao, TempoEsgotado, codificar } from './busca'

/** O quanto um adversário enxerga e o quanto se distrai. */
export type Forca = {
  /** Lances à frente que ele confere, contando o dele. */
  olha: number
  /** Tempo máximo pensando, em milissegundos. */
  tempo: number
  /** Variação na nota de cada lance, em centésimos de peão: quanto maior, mais ele escolhe errado. */
  ruido: number
  /** Parte dos lances (0 a 1) em que ele esquece de olhar a resposta do outro lado. */
  distracao: number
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

type Nota = { san: string; nota: number }
type Raiz = Nota & { lance: number; empata: boolean }

/**
 * Dá nota a cada lance, aprofundando enquanto houver tempo.
 * Notas dentro da `margem` do melhor são exatas; as piores podem ser só um limite.
 */
export function analisar(jogo: Chess, olha: number, tempoMs: number, margem = 60): Nota[] {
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
    try {
      let melhor = -Infinity
      const rodada = notas.map((x) => {
        let nota = 0
        if (!x.empata) {
          posicao.fazer(x.lance)
          try {
            nota = -posicao.buscar(prof - 1, -Infinity, margem - melhor, 1)
          } finally {
            posicao.desfazer(x.lance)
          }
        }
        melhor = Math.max(melhor, nota)
        return { ...x, nota }
      })
      notas = rodada.sort((a, b) => b.nota - a.nota)
      if (melhor > MATE - 100) break
    } catch (e) {
      if (e instanceof TempoEsgotado) break
      throw e
    }
  }
  return notas.map(({ san, nota }) => ({ san, nota }))
}

/** Lance do computador. `acaso` existe para os testes poderem fixar a sorte. */
export function escolherLance(jogo: Chess, forca: Forca, acaso: () => number = Math.random): string | null {
  const { olha, tempo, ruido, distracao } = forca
  const lances = jogo.moves({ verbose: true })
  if (!lances.length) return null
  // Distraído, olha só o próprio lance e esquece a resposta do adversário, como todo iniciante faz.
  const distraido = acaso() < distracao
  const notas: Nota[] = distraido
    ? lances.map((l) => ({ san: l.san, nota: l.san.endsWith('#') ? MATE : -new Posicao(l.after).avaliar() }))
    : analisar(jogo, olha, tempo, Math.max(60, 2 * ruido))
  return notas
    .map((x) => ({ ...x, nota: x.nota + (acaso() - 0.5) * 2 * ruido * (distraido ? 2 : 1) }))
    .reduce((a, b) => (b.nota > a.nota ? b : a)).san
}

/** Melhor lance que o computador consegue achar em pouco tempo (usado no botão Dica). */
export const melhorLance = (jogo: Chess): string | null => analisar(jogo, 5, 700)[0]?.san ?? null

/** A melhor resposta do adversário a um lance já feito e a nota que sobra para quem jogou. */
function depoisDe(jogo: Chess): { resposta: string | null; nota: number } {
  const [melhor] = analisar(jogo, 1, 300)
  return melhor ? { resposta: melhor.san, nota: -melhor.nota } : { resposta: null, nota: jogo.isCheckmate() ? MATE : 0 }
}

/** Acima disto a partida está decidida: 20 ou 30 peões de vantagem são a mesma coisa. */
const teto = (n: number) => Math.max(-1500, Math.min(1500, n))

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
