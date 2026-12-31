import {
  ArrowLeft,
  ArrowRight,
  Bot,
  FlipVertical2,
  Lightbulb,
  ListChecks,
  Play,
  Plus,
  RotateCcw,
  Undo2,
  User,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Festa } from '../componentes/Festa'
import { Balao } from '../componentes/Mesa'
import { Peca } from '../componentes/Peca'
import { Tabuleiro, type Seta } from '../componentes/Tabuleiro'
import { Termo } from '../componentes/Texto'
import { lerPartida, salvarPartida, usePartida } from '../estado/partida'
import { tocar } from '../estado/som'
import type { Momento, Nivel } from '../xadrez/motor'
import { explicarMomento, porQueEBom, porQueEIlegal } from '../xadrez/explicar'
import { pensar } from '../xadrez/pensador'
import {
  FEN_INICIAL,
  PECAS,
  criarJogo,
  descreverLance,
  placar,
  pontos,
  sanPt,
  type Color,
  type Fim,
  type Move,
} from '../xadrez/regras'

const NIVEIS: { id: Nivel; nome: string; texto: string }[] = [
  { id: 'facil', nome: 'Fácil', texto: 'Joga como um iniciante: acerta bastante, mas se distrai.' },
  { id: 'medio', nome: 'Médio', texto: 'Captura o que você deixar solto e cuida do próprio rei.' },
]

type Dica = { seta: Seta; texto: string } | 'pensando' | null
/** Um número (0 a 1) enquanto o computador relê a partida; depois, os lances para rever. */
type Revisao = number | { momentos: Momento[]; i: number } | null

/** "Peão de e2 para e4", sem o aviso de xeque no fim. */
const falar = (l: Move) => descreverLance(l).replace(/\. Xeque.*$/, '')

/** O mesmo lance no meio de uma frase: "dama de f3 para f7, capturando um peão". */
const melhorEra = (l: Move) =>
  falar(l)
    .replace(/^./, (c) => c.toLowerCase())
    .replace('capturou', 'capturando')
    .replace('e virou', 'virando')
    .replace(': rei e torre se moveram juntos', '')

function textoDoFim(fim: Fim, humano: Color, historico: Move[]): { titulo: string; resumo: string } {
  const lances = Math.ceil(historico.length / 2)
  const minhas = historico.filter((l) => l.color === humano && l.captured).length
  const conta = `Foram ${lances} ${lances === 1 ? 'lance' : 'lances'} e você capturou ${minhas} ${minhas === 1 ? 'peça' : 'peças'}.`
  if (fim.tipo === 'mate') {
    const ultimo = historico.at(-1)!
    const golpe = `O último lance foi ${PECAS[ultimo.piece].nome} para ${ultimo.to}.`
    return fim.vencedor === humano
      ? { titulo: 'Xeque-mate! Você venceu 🎉', resumo: `O rei adversário ficou atacado e sem saída. ${golpe} ${conta}` }
      : {
          titulo: 'Xeque-mate. Desta vez o computador venceu.',
          resumo: `Seu rei ficou atacado e sem saída. ${golpe} ${conta} Veja onde a partida virou e tente de novo dali.`,
        }
  }
  const motivo = {
    afogamento: 'Quem tinha a vez não estava em xeque, mas não tinha nenhum lance permitido. Isso se chama afogamento.',
    repeticao: 'A mesma posição apareceu três vezes. Pela regra, a partida empata.',
    material: 'Sobraram tão poucas peças que ninguém consegue dar xeque-mate.',
    cinquenta: 'Foram 50 lances de cada lado sem captura e sem mover peão. Pela regra, a partida empata.',
  }[fim.tipo]
  return { titulo: 'Empate!', resumo: `${motivo} ${conta}` }
}

function Lado({ eu, capturas, cor, vantagem }: { eu: boolean; capturas: Move['piece'][]; cor: Color; vantagem: number }) {
  return (
    <div className="flex min-h-14 flex-wrap items-center gap-x-3 py-1.5 max-sm:px-4">
      <span className={`grid size-9 place-items-center rounded-lg ${eu ? 'bg-casa text-verde-tinta' : 'bg-painel text-texto'}`}>
        {eu ? <User aria-hidden className="size-5" /> : <Bot aria-hidden className="size-5" />}
      </span>
      <span className="font-titulo text-lg font-semibold text-texto">{eu ? 'Você' : 'Computador'}</span>
      <span className={`flex flex-wrap items-center rounded-lg text-[1.45rem] ${capturas.length ? 'bg-casa px-1.5 py-0.5' : ''}`}>
        <span className="sr-only">
          {capturas.length ? `Capturou: ${capturas.map((t) => PECAS[t].nome).join(', ')}.` : 'Nenhuma captura ainda.'}
        </span>
        {capturas.map((t, i) => (
          <span key={i} className={capturas[i - 1] === t ? '-ml-2.5' : ''}>
            <Peca tipo={t} cor={cor} />
          </span>
        ))}
      </span>
      {vantagem > 0 && (
        <span className="font-titulo text-lg font-bold text-texto" title={`${pontos(vantagem)} de vantagem`}>
          +{vantagem}
        </span>
      )}
    </div>
  )
}

export function Jogar() {
  const [salva] = useState(lerPartida)
  const [retomada, setRetomada] = useState(!!salva)
  const [humano, setHumano] = useState<Color>(salva?.humano ?? 'w')
  const [nivel, setNivel] = useState<Nivel>(salva?.nivel ?? 'facil')
  const [virado, setVirado] = useState(humano === 'b')
  const [dica, setDica] = useState<Dica>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [fimFechado, setFimFechado] = useState(false)
  const [revisao, setRevisao] = useState<Revisao>(null)
  const [anterior, setAnterior] = useState<{ humano: Color; lances: string[] } | null>(null)
  const p = usePartida(humano, nivel, FEN_INICIAL, salva?.lances)

  useEffect(() => {
    salvarPartida(p.fim || !p.lances.length ? null : { humano, nivel, lances: p.lances })
  }, [humano, nivel, p.lances, p.fim])

  // Respostas do motor chegam depois. Se a posição já mudou, elas não servem mais.
  const posicao = useRef(p.fen)
  useEffect(() => void (posicao.current = p.fen), [p.fen])

  const limpar = () => {
    setDica(null)
    setAviso(null)
    setFimFechado(false)
    setRevisao(null)
    setRetomada(false)
    setAnterior(null)
  }
  const abrirPartida = (cor: Color, lances: string[] = []) => {
    limpar()
    setHumano(cor)
    setVirado(cor === 'b')
    p.nova(lances)
  }
  const novaPartida = (cor = humano) => {
    abrirPartida(cor)
    // Trocar de partida sem querer tem volta.
    if (!p.fim && p.podeDesfazer) setAnterior({ humano, lances: p.lances })
  }
  const pedirDica = () => {
    const aqui = p.fen
    setAviso(null)
    setDica('pensando')
    void pensar({ tipo: 'dica', inicio: FEN_INICIAL, lances: p.lances }).then((san) => {
      if (posicao.current !== aqui || !san) return
      const jogo = criarJogo(aqui)
      const l = criarJogo(aqui).move(san)
      setDica({ seta: { de: l.from, para: l.to }, texto: `${falar(l)}. ${porQueEBom(jogo, l)}` })
    })
  }
  const rever = () => {
    const aqui = p.fen
    setFimFechado(true)
    setRevisao(0)
    void pensar({ tipo: 'rever', humano, inicio: FEN_INICIAL, lances: p.lances }, (parte) => {
      if (posicao.current === aqui) setRevisao((r) => (typeof r === 'number' ? parte : r))
    }).then((momentos) => {
      if (posicao.current === aqui) setRevisao((r) => (typeof r === 'number' ? { momentos, i: 0 } : r))
    })
  }

  const lista = useRef<HTMLOListElement>(null)
  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight })
  }, [p.historico.length])
  useEffect(() => {
    // Na revisão, a lista acompanha o lance mostrado no tabuleiro.
    const atual = lista.current?.querySelector<HTMLElement>('[aria-current]')
    if (atual) lista.current!.scrollTop = atual.offsetTop - lista.current!.clientHeight / 2
  }, [revisao])

  const venceu = p.fim?.tipo === 'mate' && p.fim.vencedor === humano
  useEffect(() => {
    if (venceu) tocar('vitoria')
  }, [venceu])
  const cartaoFim = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (p.fim) cartaoFim.current?.focus({ preventScroll: true })
  }, [p.fim])

  const momento = revisao && typeof revisao === 'object' ? revisao.momentos[revisao.i] : undefined
  const errado = momento && p.historico[momento.antes]
  const licao = momento && errado && explicarMomento(errado.before, momento.jogado, momento.melhor)

  const { capturas, saldoBrancas } = errado
    ? placar(p.historico.slice(0, momento.antes), criarJogo(errado.before))
    : placar(p.historico, p.jogo)
  const computador = humano === 'w' ? 'b' : 'w'
  const saldo = humano === 'w' ? saldoBrancas : -saldoBrancas
  const lado = (cor: Color) => (
    <Lado eu={cor === humano} capturas={capturas[cor]} cor={cor === 'w' ? 'b' : 'w'} vantagem={cor === humano ? saldo : -saldo} />
  )
  const fim = p.fim && textoDoFim(p.fim, humano, p.historico)
  const pares = Array.from({ length: Math.ceil(p.historico.length / 2) }, (_, i) => p.historico.slice(2 * i, 2 * i + 2))
  const ultimoLance = p.historico.at(-1)

  const situacao = () => {
    if (typeof revisao === 'number') return <Balao>Relendo a partida… {Math.round(revisao * 100)}%</Balao>
    if (revisao && !revisao.momentos.length)
      return <Balao tom="certo">Nenhum lance seu custou caro nesta partida. Se quiser um desafio maior, suba o nível.</Balao>
    if (momento && errado && licao)
      return (
        <Balao tom="dica">
          <strong>
            Lance {Math.ceil((momento.antes + 1) / 2)}: você jogou {sanPt(momento.jogado)}.
          </strong>{' '}
          {licao.problema} Melhor era {melhorEra(licao.melhor)}. {licao.motivo}
        </Balao>
      )
    if (fim)
      return (
        <Balao tom={venceu ? 'certo' : 'neutro'}>
          <strong>{fim.titulo}</strong> {fimFechado && fim.resumo}
        </Balao>
      )
    if (p.xeque && !p.pensando)
      return (
        <Balao tom="erro">
          <strong>Xeque! Seu rei está em perigo — proteja-o.</strong>{' '}
          {dica === 'pensando'
            ? 'Procurando a melhor saída…'
            : (dica?.texto ?? aviso ?? 'Mova o rei, coloque uma peça na frente ou capture quem ataca.')}
        </Balao>
      )
    if (dica === 'pensando') return <Balao tom="dica">Procurando um bom lance para você…</Balao>
    if (dica) return <Balao tom="dica">{dica.texto}</Balao>
    if (aviso) return <Balao tom="dica">{aviso}</Balao>
    if (p.pensando) return <Balao>O computador está pensando…</Balao>
    return (
      <Balao>
        <strong>{anterior ? 'Partida nova.' : retomada ? 'Sua partida continua de onde parou.' : 'Sua vez.'}</strong>{' '}
        {ultimoLance?.color === computador
          ? `O computador jogou: ${descreverLance(ultimoLance)}.`
          : 'Toque em uma peça para ver aonde ela pode ir. Ponto é casa livre. Círculo é peça que você pode capturar, ou seja, tirar do tabuleiro.'}
        {anterior && (
          <button
            type="button"
            className="block min-h-11 font-semibold underline underline-offset-4"
            onClick={() => abrirPartida(anterior.humano, anterior.lances)}
          >
            Voltar para a anterior
          </button>
        )}
      </Balao>
    )
  }

  const comandosDaRevisao = revisao !== null && (
    <div className="grid grid-cols-2 gap-3">
      {momento && (
        <>
          <button
            type="button"
            className="botao botao-verde col-span-2"
            onClick={() => {
              const { antes } = momento
              limpar()
              p.voltarPara(antes)
            }}
          >
            <Play aria-hidden />
            Jogar a partir daqui
          </button>
          {typeof revisao === 'object' && revisao.momentos.length > 1 && (
            <>
              <button
                type="button"
                className="botao"
                disabled={revisao.i === 0}
                onClick={() => setRevisao({ ...revisao, i: revisao.i - 1 })}
              >
                <ArrowLeft aria-hidden />
                Erro anterior
              </button>
              <button
                type="button"
                className="botao"
                disabled={revisao.i === revisao.momentos.length - 1}
                onClick={() => setRevisao({ ...revisao, i: revisao.i + 1 })}
              >
                Próximo erro
                <ArrowRight aria-hidden />
              </button>
            </>
          )}
        </>
      )}
      <button type="button" className="botao" onClick={() => setRevisao(null)}>
        <X aria-hidden />
        Fechar
      </button>
      <button type="button" className="botao" onClick={() => novaPartida()}>
        <Plus aria-hidden />
        Nova partida
      </button>
    </div>
  )

  const comandos = (
    <div className="grid grid-cols-3 gap-3">
      {p.fim ? (
        <button type="button" className="botao botao-verde col-span-3" onClick={rever}>
          <ListChecks aria-hidden />
          Rever meus erros
        </button>
      ) : (
        <button
          type="button"
          className="botao botao-verde col-span-3"
          disabled={p.pensando || dica === 'pensando'}
          onClick={pedirDica}
        >
          <Lightbulb aria-hidden />
          Dica
        </button>
      )}
      <button
        type="button"
        className="botao botao-alto"
        disabled={!p.podeDesfazer}
        onClick={() => {
          limpar()
          p.desfazer()
        }}
      >
        <Undo2 aria-hidden />
        Desfazer lance
      </button>
      <button type="button" className="botao botao-alto" onClick={() => setVirado(!virado)}>
        <FlipVertical2 aria-hidden />
        Virar tabuleiro
      </button>
      <button type="button" className="botao botao-alto" onClick={() => novaPartida()}>
        <Plus aria-hidden />
        Nova partida
      </button>
    </div>
  )

  return (
    <section id="jogar" className="faixa faixa-escura" aria-labelledby="t-jogar">
      <div className="miolo">
        <h2 id="t-jogar">Jogue contra o computador</h2>
        <p className="chamada mb-6">
          O objetivo é dar <Termo k="xeque-mate" />: atacar o rei adversário de um jeito que ele não consiga escapar. Se travar,
          peça uma dica. Se errar, desfaça o lance (a sua jogada).
        </p>
        <div className="mesa">
          <div className="tab ponta-a-ponta">
            {lado(virado ? 'w' : 'b')}
            <div className="relative">
              <Tabuleiro
                fen={errado ? errado.before : p.fen}
                rotulo={`Partida contra o computador. Você joga com as ${humano === 'w' ? 'brancas' : 'pretas'}.`}
                jogaCom={p.fim || p.pensando || revisao !== null ? null : humano}
                virado={virado}
                ultimo={errado ? null : p.ultimo}
                setas={
                  errado && licao
                    ? [
                        { de: errado.from, para: errado.to, tom: 'ruim' },
                        { de: licao.melhor.from, para: licao.melhor.to, tom: 'boa' },
                      ]
                    : dica && dica !== 'pensando'
                      ? [dica.seta]
                      : []
                }
                onLance={(l) => {
                  limpar()
                  p.jogar(l)
                }}
                onSelecao={(c) => c && setAviso(null)}
                onIlegal={(de, para) => setAviso(porQueEIlegal(p.fen, de, para))}
              />
              {fim && !fimFechado && (
                <div className="absolute inset-0 z-10 grid place-items-center rounded-[0.6rem] bg-black/50 p-4">
                  {venceu && <Festa />}
                  <div
                    ref={cartaoFim}
                    tabIndex={-1}
                    role="dialog"
                    aria-labelledby="t-fim"
                    className="fim relative z-12 w-full max-w-md rounded-painel bg-creme-claro p-5 text-center text-tinta shadow-2xl outline-none max-[24rem]:p-3 sm:p-8"
                  >
                    <p id="t-fim" className="font-titulo text-2xl leading-tight font-extrabold text-balance sm:text-[2.1rem]">
                      {fim.titulo}
                    </p>
                    <p className="mt-3 max-sm:text-base max-sm:leading-snug max-[24rem]:mt-1.5">{fim.resumo}</p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3 max-[24rem]:mt-3 max-[24rem]:gap-2">
                      <button type="button" className="botao botao-verde" onClick={() => novaPartida()}>
                        <RotateCcw aria-hidden />
                        Jogar de novo
                      </button>
                      <button type="button" className="botao botao-tinta" onClick={rever}>
                        Rever meus erros
                      </button>
                      <button
                        type="button"
                        className="botao bg-transparent! text-tinta! underline underline-offset-4 max-sm:min-h-11"
                        onClick={() => setFimFechado(true)}
                      >
                        Ver tabuleiro
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {lado(virado ? 'b' : 'w')}
          </div>

          <div className="base jogo">
            {situacao()}
            {comandosDaRevisao || comandos}

            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2 min-[56rem]:max-[72rem]:grid-cols-1">
              <Escolha legenda="Nível do computador" nome="nivel" valor={nivel} opcoes={NIVEIS} mudar={setNivel} />
              <Escolha
                legenda="Suas peças"
                nome="cor"
                valor={humano}
                opcoes={[
                  { id: 'w', nome: 'Brancas' },
                  { id: 'b', nome: 'Pretas' },
                ]}
                mudar={(c) => novaPartida(c)}
              />
              <p className="-mt-1 text-base sm:col-span-full">
                {NIVEIS.find((n) => n.id === nivel)!.texto} Trocar a cor das peças começa outra partida.
              </p>
            </div>

            <div className="flex min-h-0 flex-1 flex-col">
              <h3 className="text-xl!">Lances da partida</h3>
              {pares.length === 0 ? (
                <p className="mt-2">
                  Cada lance aparece aqui em <Termo k="notacao">notação</Termo>, o jeito curto de escrever: “Cf3” quer dizer
                  cavalo para f3.
                </p>
              ) : (
                <>
                  <ol
                    ref={lista}
                    tabIndex={0}
                    aria-label="Lances"
                    className="relative mt-3 h-40 overflow-y-auto rounded-item bg-(--dentro) p-2 tabular-nums min-[56rem]:h-auto min-[56rem]:min-h-28 min-[56rem]:flex-[1_1_0]"
                  >
                    {pares.map((par, i) => (
                      <li key={i} className="grid grid-cols-[2.75rem_1fr_1fr] rounded-md px-2 py-1 odd:bg-white/5">
                        <span className="text-texto-suave/75">{i + 1}.</span>
                        {par.map((l) => (
                          <span
                            key={l.color}
                            aria-current={l === (errado ?? ultimoLance) ? 'true' : undefined}
                            className="justify-self-start rounded px-1.5 font-medium text-texto aria-[current]:bg-amarelo aria-[current]:text-tinta"
                            title={descreverLance(l)}
                          >
                            {sanPt(l.san)}
                          </span>
                        ))}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 text-base leading-normal">
                    R é rei, D é dama, T é torre, B é bispo e C é cavalo. Sem letra é peão. x é captura, + é <Termo k="xeque" />,
                    # é xeque-mate e O-O é <Termo k="roque" />.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Escolha<T extends string>({
  legenda,
  nome,
  valor,
  opcoes,
  mudar,
}: {
  legenda: string
  nome: string
  valor: T
  opcoes: { id: T; nome: string }[]
  mudar: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium text-texto">{legenda}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-item bg-(--dentro) p-1">
        {opcoes.map((o) => (
          <label
            key={o.id}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg font-titulo font-semibold text-texto-suave has-checked:bg-creme has-checked:text-tinta has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-amarelo"
          >
            <input
              type="radio"
              id={`${nome}-${o.id}`}
              name={nome}
              className="sr-only"
              checked={valor === o.id}
              onChange={() => mudar(o.id)}
            />
            {o.nome}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
