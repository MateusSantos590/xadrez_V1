import {
  ArrowLeft,
  ArrowRight,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  FlipVertical2,
  Lightbulb,
  ListChecks,
  Play,
  Plus,
  RotateCcw,
  Undo2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Festa } from '../componentes/Festa'
import { Balao, Cabeca } from '../componentes/Mesa'
import { Peca } from '../componentes/Peca'
import { Retrato, type Personagem } from '../componentes/Retrato'
import { Tabuleiro, type Selo, type Seta } from '../componentes/Tabuleiro'
import { useAba } from '../estado/aba'
import { Termo } from '../componentes/Texto'
import { lerPartida, salvarPartida, usePartida } from '../estado/partida'
import { concluir } from '../estado/progresso'
import { tocar } from '../estado/som'
import { vantagem, type Momento, type Nivel } from '../xadrez/motor'
import { avisoDoProfessor, explicarMomento, porQueEBom, porQueEIlegal } from '../xadrez/explicar'
import { pensar } from '../xadrez/pensador'
import {
  FEN_INICIAL,
  PECAS,
  casaDoRei,
  criarJogo,
  descreverLance,
  placar,
  pontos,
  sanPt,
  type Color,
  type Fim,
  type Move,
  type Square,
} from '../xadrez/regras'
import { MENU } from './abas'

const NIVEIS: Record<Nivel, { nome: string; nivel: string; texto: string }> = {
  facil: {
    nome: 'Peãozinho',
    nivel: 'Fácil',
    texto: 'Se distrai como um iniciante. O professor avisa quando uma peça sua corre perigo.',
  },
  medio: { nome: 'Dona Torre', nivel: 'Médio', texto: 'Captura o que você deixar solto e cuida do próprio rei.' },
}
const CORES: Record<Color, string> = { w: 'Brancas', b: 'Pretas' }

/** Quanto um lance ruim custou, em centésimos de peão, para virar "??" em vez de "?". */
const GRAVE = 300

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
      ? { titulo: 'Xeque-mate! Você venceu!', resumo: `O rei adversário ficou atacado e sem saída. ${golpe} ${conta}` }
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

function Lado({ quem, capturas, cor, saldo }: { quem: Personagem; capturas: Move['piece'][]; cor: Color; saldo: number }) {
  return (
    <div className="flex min-h-14 items-center gap-3 py-2 max-sm:px-3">
      <Retrato quem={quem} className="size-10" />
      <div className="min-w-0">
        <p className="leading-tight text-texto">
          <span className="font-titulo font-bold">{quem === 'facil' || quem === 'medio' ? NIVEIS[quem].nome : 'Você'}</span>
          {(quem === 'facil' || quem === 'medio') && (
            <span className="ml-2 text-base text-texto-fraco">nível {NIVEIS[quem].nivel.toLowerCase()}</span>
          )}
        </p>
        <p className={`capturas flex items-center text-[1.3rem] ${capturas.length || saldo > 0 ? 'mt-1' : ''}`}>
          <span className="sr-only">
            {capturas.length ? `Capturou: ${capturas.map((t) => PECAS[t].nome).join(', ')}.` : 'Nenhuma captura ainda.'}
          </span>
          {capturas.map((t, i) => (
            <span key={i} className={capturas[i - 1] === t ? '-ml-2.5' : ''}>
              <Peca tipo={t} cor={cor} />
            </span>
          ))}
          {saldo > 0 && (
            <span className="ml-1.5 text-base font-semibold text-texto-suave" title={`${pontos(saldo)} de vantagem`}>
              +{saldo}
            </span>
          )}
        </p>
      </div>
    </div>
  )
}

/** Barra ao lado do tabuleiro: a parte clara cresce quando as brancas estão melhor. */
function Vantagem({ fen, virado }: { fen: string; virado: boolean }) {
  const nota = useMemo(() => vantagem(criarJogo(fen)), [fen])
  // A curva faz os primeiros peões pesarem mais que os últimos: +10 e +15 são a mesma vitória.
  const parte = Math.abs(nota) > 50_000 ? +(nota > 0) : Math.min(0.96, Math.max(0.04, 1 / (1 + Math.exp(-nota / 250))))
  const texto = Math.abs(nota) < 80 ? 'partida equilibrada' : `as ${nota > 0 ? 'brancas' : 'pretas'} estão melhor`
  return (
    <div
      className="vantagem"
      role="img"
      aria-label={`Barra de vantagem: ${texto}`}
      title={`Barra de vantagem: ${texto}`}
      data-virada={virado || undefined}
      style={{ '--parte': parte } as CSSProperties}
    >
      <div />
    </div>
  )
}

export function Jogar() {
  const [salva] = useState(lerPartida)
  const [retomada, setRetomada] = useState(!!salva)
  const [humano, setHumano] = useState<Color>(salva?.humano ?? 'w')
  const [nivel, setNivel] = useState<Nivel>(salva?.nivel ?? 'facil')
  const [aba, setAba] = useState<'nova' | 'partida'>(salva ? 'partida' : 'nova')
  /** O que está marcado na aba "Nova partida". Só vale quando a partida começa. */
  const [escolha, setEscolha] = useState<{ cor: Color; nivel: Nivel }>({ cor: humano, nivel })
  const [virado, setVirado] = useState(humano === 'b')
  const [dica, setDica] = useState<Dica>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [fimFechado, setFimFechado] = useState(false)
  const [revisao, setRevisao] = useState<Revisao>(null)
  /** Lance antigo que o aluno está olhando (quantos meios-lances já tinham sido jogados). */
  const [vista, setVista] = useState<number | null>(null)
  const [comecou, setComecou] = useState(!!salva)
  const p = usePartida(humano, nivel, FEN_INICIAL, salva?.lances, aba === 'nova' && !comecou)
  const total = p.historico.length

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
    setVista(null)
  }
  const comecar = ({ cor, nivel }: typeof escolha) => {
    limpar()
    setComecou(true)
    setHumano(cor)
    setNivel(nivel)
    setVirado(cor === 'b')
    setAba('partida')
    if (total) p.nova()
  }
  const escolher = (nova: Partial<typeof escolha>) => {
    const e = { ...escolha, ...nova }
    setEscolha(e)
    // Sem partida em andamento, o tabuleiro já se arruma do jeito escolhido.
    if (comecou) return
    setHumano(e.cor)
    setNivel(e.nivel)
    setVirado(e.cor === 'b')
  }
  const pedirDica = () => {
    const aqui = p.fen
    setAviso(null)
    setVista(null)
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
    setAba('partida')
    setFimFechado(true)
    setVista(null)
    setRevisao(0)
    void pensar({ tipo: 'rever', humano, inicio: FEN_INICIAL, lances: p.lances }, (parte) => {
      if (posicao.current === aqui) setRevisao((r) => (typeof r === 'number' ? parte : r))
    }).then((momentos) => {
      if (posicao.current === aqui) setRevisao((r) => (typeof r === 'number' ? { momentos, i: 0 } : r))
    })
  }
  /** Mostra a posição depois de `n` meios-lances, sem mexer na partida. */
  const olhar = (n: number) => {
    setRevisao(null)
    setDica(null)
    setAviso(null)
    setFimFechado(true)
    setVista(n === total ? null : n)
  }

  const acabou = !!p.fim
  useEffect(() => {
    if (acabou) concluir('jogos', 'primeira-partida')
  }, [acabou])
  const venceu = p.fim?.tipo === 'mate' && p.fim.vencedor === humano
  useEffect(() => {
    if (venceu) tocar('vitoria')
  }, [venceu])
  const cartaoFim = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (p.fim) cartaoFim.current?.focus({ preventScroll: true })
  }, [p.fim])

  const momento = revisao && typeof revisao === 'object' ? revisao.momentos[revisao.i] : undefined
  const n = momento?.antes ?? vista ?? total
  const seguinte = p.historico[n] as Move | undefined
  const fen = seguinte?.before ?? p.fen
  const errado = momento && seguinte
  const licao = momento && errado && explicarMomento(errado.before, momento.jogado, momento.melhor)
  const anterior = p.historico[n - 1] as Move | undefined
  const destacado = momento ? n : n - 1

  const aberta = useAba() === 'jogar'
  const lista = useRef<HTMLOListElement>(null)
  useEffect(() => {
    // A lista acompanha o lance que está no tabuleiro. Escondida, ela perde a rolagem; por isso refaz ao reabrir.
    const atual = lista.current?.querySelector<HTMLElement>('[aria-current]')
    if (atual) lista.current!.scrollTop = atual.offsetTop - lista.current!.clientHeight / 2
  }, [destacado, total, aberta, fimFechado])

  const { capturas, saldoBrancas } = placar(p.historico.slice(0, n), criarJogo(fen))
  const computador = humano === 'w' ? 'b' : 'w'
  const lado = (cor: Color) => (
    <Lado
      quem={cor === humano ? 'voce' : nivel}
      capturas={capturas[cor]}
      cor={cor === 'w' ? 'b' : 'w'}
      saldo={cor === 'w' ? saldoBrancas : -saldoBrancas}
    />
  )
  const fim = p.fim && textoDoFim(p.fim, humano, p.historico)
  const pares = Array.from({ length: Math.ceil(total / 2) }, (_, i) => p.historico.slice(2 * i, 2 * i + 2))
  const ultimoLance = p.historico.at(-1)
  // No nível fácil o professor olha o tabuleiro junto: avisa do perigo antes que a peça se perca.
  const alerta = useMemo(
    () =>
      nivel === 'facil' && ultimoLance?.color === computador ? avisoDoProfessor(p.jogo, ultimoLance, p.historico.at(-2)) : null,
    [nivel, ultimoLance, computador, p.jogo, p.historico],
  )
  const aoVivo = !seguinte && !p.fim && !p.pensando

  const selos: Partial<Record<Square, Selo>> = {}
  if (errado && licao) {
    selos[errado.to] = momento.perda >= GRAVE ? 'grave' : 'duvida'
    selos[licao.melhor.to] = 'melhor'
  } else if (p.fim?.tipo === 'mate' && n === total) {
    selos[casaDoRei(p.jogo, p.fim.vencedor)!] = 'vitoria'
    selos[casaDoRei(p.jogo, p.vez)!] = 'mate'
  }

  const situacao = () => {
    if (vista !== null)
      return (
        <Balao>
          {n ? `Você está vendo a partida depois do lance ${Math.ceil(n / 2)}.` : 'Você está vendo o começo da partida.'} Para
          voltar ao lance atual, toque em <ChevronLast aria-hidden className="inline size-5" />
          <span className="sr-only">Ir para o lance atual</span>.
        </Balao>
      )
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
          <strong>Xeque! Seu rei está em perigo. Proteja-o.</strong>{' '}
          {dica === 'pensando'
            ? 'Procurando a melhor saída…'
            : (dica?.texto ?? aviso ?? 'Mova o rei, coloque uma peça na frente ou capture quem ataca.')}
        </Balao>
      )
    if (dica === 'pensando') return <Balao tom="dica">Procurando um bom lance para você…</Balao>
    if (dica) return <Balao tom="dica">{dica.texto}</Balao>
    if (aviso) return <Balao tom="dica">{aviso}</Balao>
    if (p.pensando) return <Balao>O computador está pensando…</Balao>
    if (aba === 'nova')
      return (
        <Balao>
          {comecou
            ? 'Sua partida fica guardada até você começar outra.'
            : escolha.cor === 'w'
              ? 'Pode começar: toque em uma peça branca. Se travar, eu dou uma dica.'
              : 'As brancas sempre começam. Toque no botão verde e o computador faz o primeiro lance.'}
        </Balao>
      )
    return (
      <Balao tom={alerta ? 'dica' : 'neutro'}>
        {!alerta && <strong>{retomada ? 'Sua partida continua de onde parou.' : 'Sua vez.'} </strong>}
        {ultimoLance?.color === computador
          ? `O computador jogou: ${descreverLance(ultimoLance)}. `
          : 'Toque em uma peça para ver aonde ela pode ir. Ponto é casa livre. Círculo é peça que você pode capturar, ou seja, tirar do tabuleiro.'}
        {alerta && <strong>{alerta.texto}</strong>}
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
      <button type="button" className="botao col-span-2" onClick={() => setRevisao(null)}>
        <X aria-hidden />
        Fechar revisão
      </button>
    </div>
  )

  const comandos = (
    <>
      {p.fim && (
        <button type="button" className="botao botao-verde" onClick={rever}>
          <ListChecks aria-hidden />
          Rever meus erros
        </button>
      )}
      <div className="comandos">
        {p.fim ? (
          <button type="button" className="botao" onClick={() => comecar({ cor: humano, nivel })}>
            <RotateCcw aria-hidden />
            Jogar de novo
          </button>
        ) : (
          <button type="button" className="botao" disabled={p.pensando || dica === 'pensando'} onClick={pedirDica}>
            <Lightbulb className="icone text-amarelo" aria-hidden />
            Dica
          </button>
        )}
        <button
          type="button"
          className="botao"
          disabled={!p.podeDesfazer}
          onClick={() => {
            limpar()
            p.desfazer()
          }}
        >
          <Undo2 aria-hidden />
          Desfazer lance
        </button>
      </div>
    </>
  )

  const abaNova = (
    <>
      <p>
        Para vencer, dê <Termo k="xeque-mate" />: ataque o rei adversário sem deixar saída para ele.
      </p>
      <Opcoes
        legenda="Adversário"
        nome="nivel"
        valor={escolha.nivel}
        mudar={(nivel) => escolher({ nivel })}
        opcoes={(['facil', 'medio'] as const).map((id) => ({
          id,
          corpo: (
            <>
              <Retrato quem={id} className="size-16" />
              <span className="grid gap-0.5">
                <span className="font-titulo font-bold text-texto">{NIVEIS[id].nivel}</span>
                <span className="text-base leading-tight font-medium text-texto">{NIVEIS[id].nome}</span>
                <span className="text-base leading-snug">{NIVEIS[id].texto}</span>
              </span>
            </>
          ),
        }))}
      />
      <button type="button" className="botao botao-verde botao-grande" onClick={() => comecar(escolha)}>
        Começar partida
      </button>
      {comecou && (
        <button type="button" className="botao" onClick={() => setAba('partida')}>
          <ArrowLeft aria-hidden />
          Voltar à partida
        </button>
      )}
      <details className="ajuda">
        <summary>
          <ChevronRight aria-hidden />
          Você joga com as {CORES[escolha.cor].toLowerCase()}. Trocar
        </summary>
        <Opcoes
          legenda="Suas peças"
          nome="cor"
          valor={escolha.cor}
          mudar={(cor) => escolher({ cor })}
          opcoes={(['w', 'b'] as const).map((id) => ({
            id,
            corpo: (
              <span className="flex items-center gap-2 font-titulo font-bold text-texto">
                <span className="text-[2.4rem]">
                  <Peca tipo="k" cor={id} />
                </span>
                {CORES[id]}
              </span>
            ),
          }))}
        />
      </details>
    </>
  )

  const abaPartida = (
    <>
      {comandosDaRevisao || comandos}
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {pares.length === 0 ? (
          <p>
            Cada lance aparece aqui em <Termo k="notacao">notação</Termo>, o jeito curto de escrever: “Cf3” quer dizer cavalo para
            f3.
          </p>
        ) : (
          <>
            <ol ref={lista} tabIndex={0} aria-label="Lances da partida" className="lances">
              {pares.map((par, i) => (
                <li key={i}>
                  <span className="text-texto-fraco">{i + 1}.</span>
                  {par.map((l, k) => {
                    const meio = 2 * i + k
                    const falha = typeof revisao === 'object' && revisao?.momentos.find((m) => m.antes === meio)
                    return (
                      <button
                        key={k}
                        type="button"
                        aria-current={meio === destacado ? 'true' : undefined}
                        title={descreverLance(l)}
                        onClick={() => olhar(meio + 1)}
                      >
                        <span>{sanPt(l.san)}</span>
                        {falha && <span className="nota">{falha.perda >= GRAVE ? '??' : '?'}</span>}
                      </button>
                    )
                  })}
                </li>
              ))}
            </ol>
            <div className="navegar">
              {(
                [
                  ['Ir para o começo', <ChevronFirst aria-hidden />, 0],
                  ['Lance anterior', <ChevronLeft aria-hidden />, n - 1],
                  ['Próximo lance', <ChevronRight aria-hidden />, n + 1],
                  ['Ir para o lance atual', <ChevronLast aria-hidden />, total],
                ] as [string, ReactNode, number][]
              ).map(([nome, desenho, para]) => (
                <button
                  key={nome}
                  type="button"
                  className="botao"
                  aria-label={nome}
                  title={nome}
                  disabled={para < 0 || para > total || para === n}
                  onClick={() => olhar(para)}
                >
                  {desenho}
                </button>
              ))}
            </div>
          </>
        )}
        <details className="ajuda">
          <summary>
            <ChevronRight aria-hidden />
            Como ler os lances e a barra
          </summary>
          <p>
            R é rei, D é dama, T é torre, B é bispo e C é cavalo. Sem letra é peão. x é captura, + é <Termo k="xeque" />, # é
            xeque-mate e O-O é <Termo k="roque" />.
          </p>
          <p>A barra junto do tabuleiro mostra quem está melhor: quanto mais clara, melhor para as brancas.</p>
        </details>
      </div>
      <div className="menores">
        <button type="button" className="botao botao-liso" onClick={() => setVirado(!virado)}>
          <FlipVertical2 aria-hidden />
          Virar tabuleiro
        </button>
        <button
          type="button"
          className="botao botao-liso"
          onClick={() => {
            setEscolha({ cor: humano, nivel })
            setAba('nova')
          }}
        >
          <Plus aria-hidden />
          Nova partida
        </button>
      </div>
    </>
  )

  return (
    <div className="miolo">
      {/* Com a partida em andamento, a tela do celular é do tabuleiro e do professor. */}
      <div className={aba === 'partida' ? 'max-[56rem]:sr-only' : ''}>
        <Cabeca id="t-jogar" icone={MENU.jogar.icone} titulo="Jogue contra o computador" />
      </div>
      <div className="mesa">
        <div className="tab ponta-a-ponta">
          {lado(virado ? 'w' : 'b')}
          <div className="com-vantagem">
            <Vantagem fen={fen} virado={virado} />
            <div className="relative min-w-0">
              <Tabuleiro
                fen={fen}
                rotulo={`Partida contra o computador. Você joga com as ${CORES[humano].toLowerCase()}.`}
                jogaCom={p.fim || p.pensando || seguinte || typeof revisao === 'number' ? null : humano}
                virado={virado}
                ultimo={!momento && anterior ? { de: anterior.from, para: anterior.to } : null}
                selos={selos}
                marcas={aoVivo && alerta?.casa && !dica ? { [alerta.casa]: 'dica' } : {}}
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
                  setComecou(true)
                  setAba('partida')
                  p.jogar(l)
                }}
                onSelecao={(c) => c && setAviso(null)}
                onIlegal={(de, para) => setAviso(porQueEIlegal(p.fen, de, para))}
              />
              {fim && !fimFechado && (
                <div className="absolute inset-0 z-10 grid place-items-center rounded-[0.3rem] bg-black/45 p-3">
                  {venceu && <Festa />}
                  <div
                    ref={cartaoFim}
                    tabIndex={-1}
                    role="dialog"
                    aria-labelledby="t-fim"
                    className="fim painel relative z-12 w-full max-w-sm p-5 text-center shadow-2xl outline-none max-[24rem]:p-3 sm:p-6"
                  >
                    <p
                      id="t-fim"
                      className="font-titulo text-xl leading-tight font-extrabold text-balance text-texto sm:text-2xl"
                    >
                      {fim.titulo}
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-4 max-[30rem]:hidden" aria-hidden="true">
                      {(['voce', nivel] as const).map((quem) => (
                        <Retrato
                          key={quem}
                          quem={quem}
                          className={`size-16 ${p.fim?.tipo === 'mate' && (quem === 'voce') === venceu ? 'outline-4 outline-verde' : ''}`}
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-base leading-snug max-[24rem]:mt-1.5">{fim.resumo}</p>
                    <div className="mt-4 grid grid-cols-2 gap-2.5 max-[24rem]:mt-2.5 max-[24rem]:gap-2">
                      <button type="button" className="botao botao-verde col-span-2" onClick={rever}>
                        <ListChecks aria-hidden />
                        Rever meus erros
                      </button>
                      <button type="button" className="botao px-2!" onClick={() => comecar({ cor: humano, nivel })}>
                        Jogar de novo
                      </button>
                      <button type="button" className="botao px-2!" onClick={() => setFimFechado(true)}>
                        Ver tabuleiro
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          {lado(virado ? 'b' : 'w')}
        </div>

        <div className="base jogo">
          <div className="corpo">
            {situacao()}
            {aba === 'nova' ? abaNova : abaPartida}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Grupo de rádios em forma de cartão. */
function Opcoes<T extends string>({
  legenda,
  nome,
  valor,
  opcoes,
  mudar,
}: {
  legenda: string
  nome: string
  valor: T
  opcoes: { id: T; corpo: ReactNode }[]
  mudar: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold text-texto">{legenda}</legend>
      <div className="grid grid-cols-2 gap-2.5">
        {opcoes.map((o) => (
          <label key={o.id} className="escolha">
            <input
              type="radio"
              id={`${nome}-${o.id}`}
              name={nome}
              className="sr-only"
              checked={valor === o.id}
              onChange={() => mudar(o.id)}
            />
            {o.corpo}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
