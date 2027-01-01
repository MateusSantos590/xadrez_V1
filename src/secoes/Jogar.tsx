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
import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Festa } from '../componentes/Festa'
import { Coroas } from '../componentes/Coroas'
import { Balao, Cabeca } from '../componentes/Mesa'
import { Opcoes } from '../componentes/Opcoes'
import { Peca } from '../componentes/Peca'
import { Retrato, type Personagem } from '../componentes/Retrato'
import { Tabuleiro, type Selo, type Seta } from '../componentes/Tabuleiro'
import { BarraFoco } from '../componentes/Foco'
import { NIVEIS, NIVEL, coroasPor, ehNivel, numeroDe, type NivelId } from '../dados/niveis'
import { PARTIDA } from '../estado/aba'
import { semMovimento } from '../estado/movimento'
import { Termo } from '../componentes/Texto'
import { lerPartida, salvarPartida, usePartida } from '../estado/partida'
import { concluir, proximoNivel, useProgresso, vencer } from '../estado/progresso'
import { tocar } from '../estado/som'
import type { Momento } from '../xadrez/motor'
import { avisoDoProfessor, explicarMomento, explicarTropeco, porQueEBom, porQueEIlegal } from '../xadrez/explicar'
import { pensar } from '../xadrez/pensador'
import {
  FEN_INICIAL,
  PECAS,
  casaDoRei,
  criarJogo,
  descreverLance,
  falar,
  placar,
  pontos,
  sanPt,
  type Color,
  type Fim,
  type Move,
  type Square,
} from '../xadrez/regras'
import { Adversarios } from './Adversarios'

const CORES: Record<Color, string> = { w: 'Brancas', b: 'Pretas' }

/** Quanto um lance ruim custou, em centésimos de peão, para virar "??" em vez de "?". */
const GRAVE = 300

type Dica = { seta: Seta; texto: string } | 'pensando' | null
/** Um número (0 a 1) enquanto o computador relê a partida; depois, os lances para rever. */
type Revisao = number | { momentos: Momento[]; i: number } | null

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
    <div className="lado" data-quem={quem === 'voce' ? 'voce' : 'computador'}>
      <Retrato quem={quem} className="size-10" />
      <div className="min-w-0">
        <p className="leading-tight text-texto">
          <span className="font-titulo font-bold">{ehNivel(quem) ? NIVEL[quem].nome : 'Você'}</span>
          {ehNivel(quem) && <span className="nivel ml-2 text-base text-texto-fraco">nível {numeroDe(quem)}</span>}
        </p>
        <p
          data-bandeja={cor}
          className={`capturas flex items-center text-[1.3rem] ${capturas.length || saldo > 0 ? 'mt-1' : ''}`}
        >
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
  const [nota, setNota] = useState(0)
  useEffect(() => {
    let valendo = true
    void pensar({ tipo: 'vantagem', fen }).then((n) => valendo && setNota(n))
    return () => void (valendo = false)
  }, [fen])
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

/** Um lance da lista. Em partida longa são dezenas, e só o novo e o que perdeu o destaque se redesenham. */
const Anotado = memo(({ lance, meio, atual, nota }: { lance: Move; meio: number; atual: boolean; nota?: string }) => (
  <button type="button" value={meio} aria-current={atual ? 'true' : undefined} title={descreverLance(lance)}>
    <span>{sanPt(lance.san)}</span>
    {nota && <span className="nota">{nota}</span>}
  </button>
))

/** Duas telas: #jogar escolhe o adversário (#jogar/torre já vem com ele marcado) e #jogar/partida é a partida, em modo foco. */
export function Jogar({ tarefa }: { tarefa: string | null }) {
  const jogando = tarefa === 'partida'
  const irAPartida = () => {
    if (!jogando) location.hash = PARTIDA
  }
  const progresso = useProgresso()
  const [salva] = useState(lerPartida)
  const [retomada, setRetomada] = useState(!!salva)
  const [humano, setHumano] = useState<Color>(salva?.humano ?? 'w')
  const [nivel, setNivel] = useState<NivelId>(() => salva?.nivel ?? proximoNivel(progresso))
  /** O que está marcado na tela de escolha. Só vale quando a partida começa. */
  const [escolha, setEscolha] = useState<{ cor: Color; nivel: NivelId }>({ cor: humano, nivel })
  const [virado, setVirado] = useState(humano === 'b')
  const [dica, setDica] = useState<Dica>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [fimFechado, setFimFechado] = useState(false)
  const [revisao, setRevisao] = useState<Revisao>(null)
  /** Lance antigo que o aluno está olhando (quantos meios-lances já tinham sido jogados). */
  const [vista, setVista] = useState<number | null>(null)
  const [comecou, setComecou] = useState(!!salva)
  if (jogando && !comecou) setComecou(true)
  /** Dicas pedidas e lances desfeitos nesta partida: decidem quantas coroas a vitória vale. */
  const [ajudas, setAjudas] = useState(salva?.ajudas ?? 0)
  const { professor, forca } = NIVEL[nivel]
  const p = usePartida({ humano, forca, lances: salva?.lances, esperar: !comecou, conferir: professor })
  const total = p.historico.length

  useEffect(() => {
    salvarPartida(p.fim || !p.lances.length ? null : { humano, nivel, lances: p.lances, ajudas })
  }, [humano, nivel, p.lances, p.fim, ajudas])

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
    setEscolha({ cor, nivel })
    setAjudas(0)
    setVirado(cor === 'b')
    if (total) p.nova()
    irAPartida()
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
  // Quem vem do caminho já chega com o adversário daquela parada marcado.
  const [pedido, setPedido] = useState<string | null>(null)
  if (pedido !== tarefa) {
    setPedido(tarefa)
    if (ehNivel(tarefa)) escolher({ nivel: tarefa })
  }
  const pedirDica = () => {
    setAjudas(ajudas + 1)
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
    if (!venceu) return
    tocar('vitoria')
    vencer(nivel, coroasPor(ajudas))
    // Quem volta à tela de escolha encontra o próximo adversário já marcado.
    setEscolha((e) => ({ ...e, nivel: NIVEIS[numeroDe(nivel)]?.id ?? nivel }))
  }, [venceu, nivel, ajudas])
  const proximo = venceu ? NIVEIS[numeroDe(nivel)] : undefined
  // O cartão do fim cobre o tabuleiro: antes dele, dá tempo de ver o último lance e o rei cair.
  const [viuOFim, setViuOFim] = useState(false)
  const foiMate = p.fim?.tipo === 'mate'
  useEffect(() => {
    if (!acabou || semMovimento()) return setViuOFim(acabou)
    const t = setTimeout(() => setViuOFim(true), foiMate ? 1400 : 700)
    return () => clearTimeout(t)
  }, [acabou, foiMate])
  const cartaoFim = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (viuOFim) cartaoFim.current?.focus({ preventScroll: true })
  }, [viuOFim])

  const momento = revisao && typeof revisao === 'object' ? revisao.momentos[revisao.i] : undefined
  const n = momento?.antes ?? vista ?? total
  const seguinte = p.historico[n] as Move | undefined
  const fen = seguinte?.before ?? p.fen
  const errado = momento && seguinte
  const licao = momento && errado && explicarMomento(errado.before, momento.jogado, momento.melhor)
  const anterior = p.historico[n - 1] as Move | undefined
  const destacado = momento ? n : n - 1

  const lista = useRef<HTMLOListElement>(null)
  useEffect(() => {
    // A lista acompanha o lance que está no tabuleiro. Escondida, ela perde a rolagem; por isso refaz ao reabrir.
    const atual = lista.current?.querySelector<HTMLElement>('[aria-current]')
    if (atual) lista.current!.scrollTop = atual.offsetTop - lista.current!.clientHeight / 2
  }, [destacado, total, jogando, fimFechado])

  const { capturas, saldoBrancas } = useMemo(() => placar(p.historico.slice(0, n), fen), [p.historico, n, fen])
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
  const ultimoLance = p.historico.at(-1)
  // Com os iniciantes o professor olha o tabuleiro junto: avisa do perigo antes que a peça se perca.
  const alerta = useMemo(() => {
    if (!professor || ultimoLance?.color !== computador) return null
    const a = avisoDoProfessor(p.jogo, ultimoLance, p.historico.at(-2))
    // Quem decidiu manter o lance já sabia da perda: não sugerir que foi sem querer.
    return a && !a.casa && p.manteve ? null : a
  }, [professor, ultimoLance, computador, p.jogo, p.historico, p.manteve])
  /** A partida parou: o lance que acabou de ser feito perde uma peça. */
  const pausa = useMemo(() => (p.tropeco ? explicarTropeco(p.fen, p.tropeco.resposta) : null), [p.tropeco, p.fen])
  const emPausa = !!pausa
  const decisao = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!emPausa) return
    tocar('erro')
    // A pergunta só serve com os dois botões à vista.
    decisao.current?.scrollIntoView({ block: 'nearest' })
  }, [emPausa])
  const aoVivo = !seguinte && !p.fim && !p.pensando

  const selos: Partial<Record<Square, Selo>> = {}
  if (errado && licao) {
    selos[errado.to] = momento.perda >= GRAVE ? 'grave' : 'duvida'
    selos[licao.melhor.to] = 'melhor'
  } else if (p.fim?.tipo === 'mate' && n === total) {
    selos[casaDoRei(p.jogo, p.fim.vencedor)!] = 'vitoria'
    selos[casaDoRei(p.jogo, p.vez)!] = 'mate'
  } else if (pausa && ultimoLance && !seguinte) selos[ultimoLance.to] = 'duvida'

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
    if (pausa)
      return (
        <Balao tom="dica">
          <strong>Espere, esse lance custa caro.</strong> {pausa.texto} Quer tentar outro?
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
              setAjudas(ajudas + 1)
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

  const botaoRever = (classe = '') => (
    <button type="button" className={`botao ${classe}`} onClick={rever}>
      <ListChecks aria-hidden />
      Rever meus erros
    </button>
  )
  /** Depois da vitória, o botão verde é o próximo adversário. Sem ele, é aprender com os erros. */
  const botaoProximo = (classe = '') =>
    proximo && (
      <button type="button" className={`botao botao-verde ${classe}`} onClick={() => comecar({ cor: humano, nivel: proximo.id })}>
        Enfrentar {proximo.nome}
        <ArrowRight aria-hidden />
      </button>
    )

  const comandosDaPausa = pausa && (
    <div ref={decisao} className="comandos decisao">
      <button
        type="button"
        className="botao botao-verde"
        onClick={() => {
          limpar()
          p.tentarDeNovo()
          setAviso(
            `Seu lance voltou. Antes de jogar, veja o que as peças ${humano === 'w' ? 'pretas' : 'brancas'} podem capturar. Se travar, peça uma dica.`,
          )
        }}
      >
        <RotateCcw aria-hidden />
        Tentar de novo
      </button>
      <button type="button" className="botao" onClick={p.manter}>
        Manter meu lance
      </button>
    </div>
  )

  const comandos = comandosDaPausa || (
    <>
      {p.fim && (botaoProximo() ?? botaoRever('botao-verde'))}
      <div className="comandos">
        {p.fim && proximo && botaoRever()}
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
        {!(p.fim && proximo) && (
          <button
            type="button"
            className="botao"
            disabled={!p.podeDesfazer}
            onClick={() => {
              limpar()
              setAjudas(ajudas + 1)
              p.desfazer()
            }}
          >
            <Undo2 aria-hidden />
            Desfazer lance
          </button>
        )}
      </div>
    </>
  )

  // Partida começada e não terminada: voltar a ela é o que importa; começar outra perde o verde.
  const emAndamento = comecou && total > 0 && !p.fim
  const escolhas = (
    <>
      {emAndamento && (
        <a href={PARTIDA} className="botao botao-verde botao-grande">
          <Play aria-hidden />
          Voltar à partida
        </a>
      )}
      <Adversarios valor={escolha.nivel} mudar={(nivel) => escolher({ nivel })} />
      <Opcoes
        legenda="Suas peças"
        nome="cor"
        valor={escolha.cor}
        mudar={(cor) => escolher({ cor })}
        opcoes={(['w', 'b'] as const).map((id) => ({
          id,
          corpo: (
            <span className="cor">
              <Peca tipo="k" cor={id} />
              {CORES[id]}
            </span>
          ),
        }))}
      />
      <div className="comecar">
        <button
          type="button"
          className={`botao botao-grande ${emAndamento ? '' : 'botao-verde'}`}
          onClick={() => comecar(escolha)}
        >
          {emAndamento ? 'Começar outra partida' : 'Começar partida'}
        </button>
      </div>
    </>
  )

  const painel = (
    <>
      {comandosDaRevisao || comandos}
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {total === 0 ? (
          <p>
            Cada lance aparece aqui em <Termo k="notacao">notação</Termo>, o jeito curto de escrever: “Cf3” quer dizer cavalo para
            f3.
          </p>
        ) : (
          <>
            <ol
              ref={lista}
              tabIndex={0}
              aria-label="Lances da partida"
              className="lances"
              onClick={(e) => {
                const botao = (e.target as Element).closest('button')
                if (botao) olhar(+botao.value + 1)
              }}
            >
              {Array.from({ length: Math.ceil(total / 2) }, (_, i) => (
                <li key={i}>
                  <span className="text-texto-fraco">{i + 1}.</span>
                  {p.historico.slice(2 * i, 2 * i + 2).map((l, k) => {
                    const meio = 2 * i + k
                    const falha = typeof revisao === 'object' && revisao?.momentos.find((m) => m.antes === meio)
                    return (
                      <Anotado
                        key={k}
                        lance={l}
                        meio={meio}
                        atual={meio === destacado}
                        nota={falha ? (falha.perda >= GRAVE ? '??' : '?') : undefined}
                      />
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
            setEscolha({ cor: humano, nivel: proximo?.id ?? nivel })
            location.hash = '#jogar'
          }}
        >
          <Plus aria-hidden />
          Nova partida
        </button>
      </div>
    </>
  )

  return (
    <div className={jogando ? 'contents' : 'miolo'}>
      {jogando ? (
        <BarraFoco aba="jogar">
          <div className="onde">
            <h1 id="t-jogar" tabIndex={-1}>
              Partida contra {NIVEL[nivel].nome}
            </h1>
            {/* No celular, o adversário mora na barra: sobra altura para o tabuleiro e o professor. */}
            {lado(computador)}
          </div>
        </BarraFoco>
      ) : (
        <Cabeca
          id="t-jogar"
          titulo="Jogue contra o computador"
          placar={{
            feitas: NIVEIS.filter((n) => progresso.coroas[n.id]).length,
            total: NIVEIS.length,
            texto: 'vencidos',
            rotulo: 'Adversários vencidos',
          }}
        >
          Para vencer, dê <Termo k="xeque-mate" />: ataque o rei adversário sem deixar saída para ele.
        </Cabeca>
      )}
      <div className={`mesa ${jogando ? 'em-jogo' : 'escolhendo'}`} data-pausa={emPausa || undefined}>
        <div className="tab ponta-a-ponta">
          {lado(virado ? 'w' : 'b')}
          <div className="com-vantagem">
            <Vantagem fen={fen} virado={virado} />
            <div className="relative min-w-0">
              <Tabuleiro
                fen={fen}
                rotulo={`Partida contra o computador. Você joga com as ${CORES[humano].toLowerCase()}.`}
                jogaCom={p.fim || p.pensando || pausa || seguinte || typeof revisao === 'number' ? null : humano}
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
                    : pausa && !seguinte
                      ? [{ de: pausa.de, para: pausa.para, tom: 'ruim' }]
                      : dica && dica !== 'pensando'
                        ? [dica.seta]
                        : []
                }
                onLance={(l) => {
                  limpar()
                  setComecou(true)
                  irAPartida()
                  p.jogar(l)
                }}
                onSelecao={(c) => c && setAviso(null)}
                onIlegal={(de, para) => setAviso(porQueEIlegal(p.fen, de, para))}
              />
              {fim && viuOFim && !fimFechado && (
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
                    {venceu && (
                      <div className="premio">
                        <Coroas n={coroasPor(ajudas)} />
                        <p>
                          {ajudas === 0
                            ? 'Vitória sem nenhuma ajuda.'
                            : `Vitória com ${ajudas === 1 ? 'uma ajuda' : `${ajudas} ajudas`}, entre dicas e lances desfeitos.`}
                        </p>
                      </div>
                    )}
                    <p className={`mt-3 text-base leading-snug ${venceu ? 'max-[24rem]:hidden' : 'max-[24rem]:mt-1.5'}`}>
                      {fim.resumo}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2.5 max-[24rem]:mt-2.5 max-[24rem]:gap-2">
                      {botaoProximo('col-span-2') ?? botaoRever('botao-verde col-span-2')}
                      {proximo ? (
                        <button type="button" className="botao px-2!" onClick={rever}>
                          Rever erros
                        </button>
                      ) : (
                        <button type="button" className="botao px-2!" onClick={() => comecar({ cor: humano, nivel })}>
                          Jogar de novo
                        </button>
                      )}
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
            {jogando ? (
              <>
                {situacao()}
                {painel}
              </>
            ) : (
              escolhas
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
