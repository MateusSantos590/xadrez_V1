import { Lightbulb, RotateCcw, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { BarraFoco } from '../componentes/Foco'
import { Enunciado, Mesa, type Tom } from '../componentes/Mesa'
import { Metodo } from '../componentes/Metodo'
import { ProximoPasso } from '../componentes/ProximoPasso'
import { Tabuleiro, type Marca } from '../componentes/Tabuleiro'
import { Texto } from '../componentes/Texto'
import { AGUENTAR, METODOS } from '../dados/finais'
import { FINAIS } from '../dados/praticas'
import { concluir, useProgresso } from '../estado/progresso'
import { tocar } from '../estado/som'
import { porQueEIlegal } from '../xadrez/explicar'
import { pensar } from '../xadrez/pensador'
import { casaDoRei, criarJogo, verificarFim, type Move, type Square } from '../xadrez/regras'
import type { Conselho } from '../xadrez/tabela'

const RESPOSTA_MS = 650
const lances = (meios: number) => {
  const n = Math.ceil(meios / 2)
  return `${n} ${n === 1 ? 'lance' : 'lances'}`
}

type Jogada = { de: Square; para: Square; depois: string; minha: boolean }
type Situacao = 'jogando' | 'tropeco' | 'certo' | 'empate'

/**
 * Um final contra um computador que se defende o melhor possível. Depois de cada lance a pessoa sabe se chegou
 * mais perto, e o lance que joga a vitória fora pode ser desfeito na hora.
 */
export function Final({ id }: { id: string }) {
  const { nome } = FINAIS.find((f) => f.id === id)!
  const { meta, pedido, passos, cuidado, posicoes, acerto } = METODOS[id]
  const cor = meta === 'empatar' ? 'b' : 'w'
  const { finais } = useProgresso()
  const [qual, setQual] = useState(0)
  const [jogadas, setJogadas] = useState<Jogada[]>([])
  const [situacao, setSituacao] = useState<Situacao>('jogando')
  const [fala, setFala] = useState<{ tom: Tom; texto: string } | null>(null)
  const [ajuda, setAjuda] = useState<{ nivel: number; de: Square; para: Square } | null>(null)
  const inicio = posicoes[qual]
  const fen = jogadas.at(-1)?.depois ?? inicio
  const minhaVez = criarJogo(fen).turn() === cor && situacao === 'jogando'

  // Respostas que chegam depois de a posição mudar não servem mais.
  const agora = useRef(fen)
  useEffect(() => void (agora.current = fen), [fen])
  /** O conselho da posição em que a pessoa vai jogar: dá a dica e diz se o lance dela aproximou do fim. */
  const antes = useRef<Promise<Conselho> | null>(null)
  useEffect(() => {
    if (minhaVez) antes.current = pensar({ tipo: 'final', fen })
  }, [minhaVez, fen])

  const acabar = (texto: string) => {
    setSituacao('certo')
    setFala({ tom: 'certo', texto })
    tocar('vitoria')
    concluir('finais', id)
  }
  const tropecar = (texto: string) => {
    setSituacao('tropeco')
    setFala({ tom: 'erro', texto })
    tocar('erro')
  }

  async function aoLancar(l: Move) {
    const conselho = await antes.current!
    setAjuda(null)
    setJogadas((j) => [...j, { de: l.from, para: l.to, depois: l.after, minha: true }])
    agora.current = l.after
    const jogo = criarJogo(l.after)
    if (jogo.isCheckmate()) return acabar(acerto)
    const { faltam, lance } = await pensar({ tipo: 'final', fen: l.after })
    if (agora.current !== l.after) return

    if (meta === 'empatar') {
      if (faltam !== null)
        return tropecar(
          `Agora as brancas passam: com os lances certos, o peão vira dama em ${lances(faltam)}. Volte e tente outro.`,
        )
      if (l.captured) return acabar(`Você capturou o peão. ${acerto}`)
      if (jogadas.filter((j) => j.minha).length + 1 >= AGUENTAR) return acabar(acerto)
      setFala({ tom: 'certo', texto: 'Ainda é empate. Continue na frente do peão.' })
    } else if (faltam === null) {
      const perdeu = jogo.moves({ verbose: true }).find((r) => r.captured)
      return tropecar(
        jogo.isStalemate()
          ? 'O rei não está em xeque e não tem para onde ir. Isso é [[afogamento]], e a partida empata. Volte e deixe uma casa para ele.'
          : perdeu
            ? `O rei captura em ${perdeu.to}, e sem essa peça não dá mais para ganhar. Volte e tente outro.`
            : 'Depois desse lance a vitória escapa: se ele responder certo, é empate. Volte e tente outro.',
      )
    } else if (meta === 'promover' && l.promotion) return acabar(acerto)
    else {
      const fim = meta === 'mate' ? 'para o mate' : 'para o peão virar dama'
      const otimo = conselho.faltam !== null && faltam <= conselho.faltam - 1
      setFala(
        otimo
          ? { tom: 'certo', texto: `Mais perto. ${faltam > 2 ? 'Faltam' : 'Falta'} no máximo ${lances(faltam)} ${fim}.` }
          : {
              tom: 'neutro',
              texto: `A vitória continua sua, mas esse lance alonga o caminho: agora são ${lances(faltam)} ${fim}.`,
            },
      )
    }

    setTimeout(() => {
      if (agora.current !== l.after || !lance) return
      const r = jogo.move({ from: lance.slice(0, 2), to: lance.slice(2, 4), promotion: lance[4] })
      setJogadas((j) => [...j, { de: r.from, para: r.to, depois: r.after, minha: false }])
      const fim = verificarFim(jogo)
      if (!fim) return
      if (meta === 'empatar') return acabar(acerto)
      setSituacao('empate')
      setFala({
        tom: 'dica',
        texto: 'Foram 50 lances sem captura, e pela regra a partida empata. Recomece com o método em mente.',
      })
    }, RESPOSTA_MS)
  }

  const comecar = (posicao: number) => {
    agora.current = ''
    setQual(posicao)
    setJogadas([])
    setSituacao('jogando')
    setFala(null)
    setAjuda(null)
  }
  const voltar = () => {
    setJogadas((j) =>
      j.slice(
        0,
        j.findLastIndex((x) => x.minha),
      ),
    )
    setSituacao('jogando')
    setFala(null)
  }
  async function pedirAjuda() {
    const aqui = fen
    const { lance } = await antes.current!
    if (!lance || agora.current !== aqui) return
    const [de, para] = [lance.slice(0, 2) as Square, lance.slice(2, 4) as Square]
    const nivel = ajuda ? 2 : 1
    setAjuda({ nivel, de, para })
    setFala({ tom: 'dica', texto: nivel === 1 ? `Jogue com a peça que está em ${de}.` : `Leve a peça de ${de} para ${para}.` })
  }

  const jogo = criarJogo(fen)
  const ultimo = jogadas.at(-1)
  const marcas: Partial<Record<Square, Marca>> =
    situacao === 'tropeco' && ultimo
      ? { [ultimo.para]: 'erro' }
      : situacao === 'certo' && jogo.isCheckmate()
        ? { [casaDoRei(jogo, jogo.turn())!]: 'certo' }
        : ajuda
          ? { [ajuda.de]: 'dica', ...(ajuda.nivel > 1 && { [ajuda.para]: 'alvo' }) }
          : {}

  return (
    <>
      <BarraFoco aba="exercicios">
        <p className="onde">{nome}</p>
      </BarraFoco>
      <Mesa
        topo={
          <Enunciado titulo={{ aba: 'exercicios', nome }}>
            {cor === 'b' && <span className="pretas">Você joga com as pretas.</span>} <Texto>{pedido}</Texto>
          </Enunciado>
        }
        tabuleiro={
          <Tabuleiro
            fen={fen}
            rotulo={`${nome}. Você joga com as ${cor === 'w' ? 'brancas' : 'pretas'}.`}
            jogaCom={minhaVez ? cor : null}
            virado={cor === 'b'}
            marcas={marcas}
            setas={ajuda && ajuda.nivel > 1 ? [{ de: ajuda.de, para: ajuda.para }] : []}
            ultimo={ultimo ? { de: ultimo.de, para: ultimo.para } : null}
            onLance={(l) => void aoLancar(l)}
            onIlegal={(a, b) => setFala({ tom: 'dica', texto: porQueEIlegal(fen, a, b) })}
          />
        }
        tom={fala?.tom}
        palavra={fala?.tom === 'certo' && situacao === 'jogando' ? 'Boa' : situacao === 'empate' ? 'Empate' : undefined}
        resposta={fala?.texto}
        lembrete="Não precisa ser perfeito. Se um lance puser a vitória em risco, dá para voltar."
        extra={<Metodo nome={`O método em ${passos.length} passos`} passos={passos} cuidado={cuidado} />}
        acoes={
          situacao === 'certo' ? (
            <>
              <ProximoPasso />
              <button type="button" className="botao" onClick={() => comecar((qual + 1) % posicoes.length)}>
                Outra posição
              </button>
            </>
          ) : situacao === 'tropeco' ? (
            <button type="button" className="botao botao-verde" onClick={voltar}>
              <Undo2 aria-hidden />
              Voltar o lance
            </button>
          ) : situacao === 'empate' ? (
            <button type="button" className="botao botao-verde" onClick={() => comecar(qual)}>
              <RotateCcw aria-hidden />
              Recomeçar
            </button>
          ) : (
            <>
              <button
                type="button"
                className="botao"
                onClick={() => void pedirAjuda()}
                disabled={!minhaVez || ajuda?.nivel === 2}
              >
                <Lightbulb aria-hidden />
                {ajuda ? 'Ver o lance' : 'Ver dica'}
              </button>
              {jogadas.length > 0 ? (
                <button type="button" className="botao botao-liso" onClick={() => comecar(qual)}>
                  <RotateCcw aria-hidden />
                  Recomeçar
                </button>
              ) : (
                finais.includes(id) && (
                  <button type="button" className="botao botao-liso" onClick={() => comecar((qual + 1) % posicoes.length)}>
                    Outra posição
                  </button>
                )
              )}
            </>
          )
        }
      />
    </>
  )
}
