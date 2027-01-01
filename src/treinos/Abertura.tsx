import { ArrowRight, Lightbulb, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Andamento, BarraFoco } from '../componentes/Foco'
import { Enunciado, Mesa, type Tom } from '../componentes/Mesa'
import { Metodo } from '../componentes/Metodo'
import { Tabuleiro, type Marca } from '../componentes/Tabuleiro'
import { Texto } from '../componentes/Texto'
import { LINHAS } from '../dados/aberturas'
import { ABERTURAS } from '../dados/praticas'
import { PARTIDA, irAoTitulo } from '../estado/aba'
import { lerPartida, trocarPartida } from '../estado/partida'
import { concluir, proximoNivel, useProgresso } from '../estado/progresso'
import { tocar } from '../estado/som'
import { ForaDoRoteiro } from './ForaDoRoteiro'
import { porQueEIlegal } from '../xadrez/explicar'
import { criarJogo, falar, sanPt, type Move, type Square } from '../xadrez/regras'

/** Tempo para ver o próprio lance antes da resposta. */
const RESPOSTA_MS = 900

type Fase = 'aprender' | 'memoria' | 'fim' | 'saidas'

/** Aprende a sequência com setas e explicação, e depois repete de memória: lembrar fixa mais do que rever. */
export function Abertura({ id }: { id: string }) {
  const { nome, cor } = ABERTURAS.find((a) => a.id === id)!
  const { ideia, lances, plano, cuidado } = LINHAS[id]
  const progresso = useProgresso()
  const jogadas = useMemo(() => {
    const jogo = criarJogo()
    return lances.map(([san]) => jogo.move(san))
  }, [lances])
  const minhas = jogadas.filter((l) => l.color === cor).length

  const [fase, setFase] = useState<Fase>('aprender')
  /** Quantos lances da sequência já estão no tabuleiro. */
  const [n, setN] = useState(0)
  const [erro, setErro] = useState<Move | null>(null)
  const [ajuda, setAjuda] = useState(0)
  const [fala, setFala] = useState<{ tom: Tom; texto: string } | null>(null)
  /** Lances lembrados sem dica e sem erro. */
  const [limpos, setLimpos] = useState(0)
  const [sujo, setSujo] = useState(false)

  const esperado = jogadas[n] as Move | undefined
  const minhaVez = esperado?.color === cor
  const anterior = jogadas[n - 1] as Move | undefined
  const fen = erro?.after ?? esperado?.before ?? anterior!.after

  useEffect(() => {
    if (fase === 'fim' || fase === 'saidas' || minhaVez || !esperado) return
    const t = setTimeout(
      () => {
        setN(n + 1)
        if (fase === 'aprender') setFala({ tom: 'neutro', texto: `${falar(esperado)}. ${lances[n][1]}` })
      },
      n ? RESPOSTA_MS : 500,
    )
    return () => clearTimeout(t)
  }, [n, minhaVez, esperado, fase, lances])

  useEffect(() => {
    if (!erro) return
    const t = setTimeout(() => setErro(null), 1300)
    return () => clearTimeout(t)
  }, [erro])

  const recomecar = (nova: Fase) => {
    setFase(nova)
    setN(0)
    setErro(null)
    setAjuda(0)
    setFala(null)
    setLimpos(0)
    setSujo(false)
  }

  function jogar(l: Move) {
    if (l.san !== esperado!.san) {
      setErro(l)
      setSujo(true)
      tocar('erro')
      const proxima = Math.min(2, ajuda + 1)
      if (fase === 'memoria') setAjuda(proxima)
      setFala({
        tom: 'erro',
        texto:
          fase === 'aprender'
            ? 'Esse lance é permitido, mas aqui o plano é outro. Siga a seta.'
            : `Nesta abertura é outro lance. ${pista(proxima)}`,
      })
      return
    }
    setN(n + 1)
    setAjuda(0)
    setSujo(false)
    if (fase === 'aprender') return setFala(null)
    setFala({ tom: 'certo', texto: lances[n][1] })
    if (!sujo) setLimpos(limpos + 1)
    if (n === jogadas.length - 1) {
      setFase('fim')
      tocar('acerto')
      concluir('aberturas', id)
    }
  }

  const pista = (nivel: number) =>
    nivel === 1 ? `Dica: a peça está em ${esperado!.from}.` : `Dica: ${falar(esperado!).replace(/^./, (c) => c.toLowerCase())}.`
  const pedirAjuda = () => {
    const nivel = Math.min(2, ajuda + 1)
    setAjuda(nivel)
    setSujo(true)
    setFala({
      tom: 'dica',
      texto: pista(nivel)
        .slice(6)
        .replace(/^./, (c) => c.toUpperCase()),
    })
  }

  const aprendeu = fase === 'aprender' && !esperado
  const marcas: Partial<Record<Square, Marca>> = erro
    ? { [erro.to]: 'erro' }
    : minhaVez && ajuda >= 1
      ? { [esperado.from]: 'dica', ...(ajuda >= 2 && { [esperado.to]: 'alvo' }) }
      : {}
  const mostrarSeta = minhaVez && !erro && (fase === 'aprender' || ajuda >= 2)
  const feitas = jogadas.slice(0, n).filter((l) => l.color === cor).length

  const jogarDaqui = (sequencia: string[], classe = 'botao-verde') => (
    <button
      type="button"
      className={`botao ${classe}`}
      onClick={() => {
        trocarPartida({ humano: cor, nivel: proximoNivel(progresso), lances: sequencia, ajudas: 0 })
        location.hash = PARTIDA
      }}
    >
      Jogar a partir daqui
      {classe && <ArrowRight aria-hidden />}
    </button>
  )
  const avisoDaTroca = !!lerPartida()?.lances.length && (
    <p className="w-full">A partida que você deixou aberta será trocada por esta.</p>
  )
  const sair = (
    <a href="#exercicios/aberturas" className="botao botao-liso">
      Outra abertura
    </a>
  )

  if (fase === 'saidas')
    return (
      <ForaDoRoteiro
        id={id}
        fim={(sequencia) => (
          <>
            {jogarDaqui(sequencia)}
            {sair}
            {avisoDaTroca}
          </>
        )}
      />
    )
  return (
    <>
      <BarraFoco aba="exercicios">
        <Andamento
          texto={fase === 'aprender' ? 'Primeiro, com as setas' : fase === 'memoria' ? 'Agora, de memória' : 'Abertura feita'}
          partes={Array.from({ length: minhas }, (_, i) => ({ nome: `Lance ${i + 1}`, feita: i < feitas, atual: i === feitas }))}
        />
      </BarraFoco>
      <Mesa
        topo={
          <Enunciado titulo={{ aba: 'exercicios', nome, texto: n < 2 && fase === 'aprender' ? <p>{ideia}</p> : undefined }} vivo>
            {fase === 'fim' ? (
              'Você decorou a sequência. Só que o adversário nem sempre vai colaborar: treine as saídas mais comuns dele.'
            ) : aprendeu ? (
              'Você viu a sequência inteira. Agora faça sem as setas: tentar lembrar fixa mais do que rever.'
            ) : fase === 'memoria' ? (
              minhaVez ? (
                `Qual é o seu ${feitas + 1}º lance?`
              ) : (
                'O computador responde…'
              )
            ) : minhaVez ? (
              <>
                <strong>{falar(esperado)}.</strong> <Texto>{lances[n][1]}</Texto>
              </>
            ) : (
              'O computador responde…'
            )}
          </Enunciado>
        }
        tabuleiro={
          <Tabuleiro
            fen={fen}
            rotulo={`${nome}. Você joga com as ${cor === 'w' ? 'brancas' : 'pretas'}.`}
            jogaCom={minhaVez && !erro ? cor : null}
            virado={cor === 'b'}
            marcas={marcas}
            setas={mostrarSeta ? [{ de: esperado.from, para: esperado.to }] : []}
            ultimo={erro ? { de: erro.from, para: erro.to } : anterior ? { de: anterior.from, para: anterior.to } : null}
            onLance={jogar}
            onIlegal={(a, b) => setFala({ tom: 'dica', texto: porQueEIlegal(fen, a, b) })}
          />
        }
        tom={fase === 'fim' ? 'certo' : fala?.tom}
        palavra={fase === 'fim' ? 'Abertura feita' : undefined}
        resposta={
          fase === 'fim'
            ? `Você lembrou ${limpos === minhas ? 'todos os lances' : `${limpos} de ${minhas} lances`} sem ajuda.${limpos < minhas ? ' Repita daqui a uns dias: o que escapou é o que mais fixa.' : ''}`
            : fala?.texto
        }
        lembrete={
          aprendeu
            ? undefined
            : cor === 'b'
              ? 'Você joga com as pretas: o computador começa.'
              : 'Siga a seta. Cada lance vem com o motivo.'
        }
        extra={
          fase === 'fim' ? (
            <Metodo nome="O plano depois da abertura" passos={plano} cuidado={cuidado} />
          ) : (
            n > 0 && (
              <p className="anotados">
                <span className="sr-only">Lances até aqui: </span>
                {jogadas.slice(0, n).map(
                  (l, i) =>
                    i % 2 === 0 && (
                      <span key={i}>
                        <b>{i / 2 + 1}.</b> {sanPt(l.san)} {i + 1 < n && sanPt(jogadas[i + 1].san)}
                      </span>
                    ),
                )}
              </p>
            )
          )
        }
        acoes={
          fase === 'fim' ? (
            <>
              <button
                type="button"
                className="botao botao-verde"
                onClick={() => {
                  setFase('saidas')
                  irAoTitulo('exercicios')
                }}
              >
                E se ele sair do roteiro?
                <ArrowRight aria-hidden />
              </button>
              {jogarDaqui(
                jogadas.map((l) => l.san),
                '',
              )}
              <button type="button" className="botao botao-liso" onClick={() => recomecar('memoria')}>
                <RotateCcw aria-hidden />
                Repetir
              </button>
              {sair}
              {avisoDaTroca}
            </>
          ) : aprendeu ? (
            <>
              <button type="button" className="botao botao-verde" onClick={() => recomecar('memoria')}>
                Fazer de memória
                <ArrowRight aria-hidden />
              </button>
              <button type="button" className="botao botao-liso" onClick={() => recomecar('aprender')}>
                <RotateCcw aria-hidden />
                Ver de novo
              </button>
            </>
          ) : fase === 'memoria' ? (
            <>
              <button type="button" className="botao" onClick={pedirAjuda} disabled={!minhaVez || !!erro || ajuda >= 2}>
                <Lightbulb aria-hidden />
                {ajuda ? 'Ver outra dica' : 'Ver dica'}
              </button>
              <button type="button" className="botao botao-liso" onClick={() => recomecar('aprender')}>
                Voltar às setas
              </button>
            </>
          ) : (
            progresso.aberturas.includes(id) && (
              <>
                <button type="button" className="botao" onClick={() => recomecar('memoria')}>
                  Ir direto para a memória
                </button>
                <button type="button" className="botao botao-liso" onClick={() => setFase('saidas')}>
                  Fora do roteiro
                </button>
              </>
            )
          )
        }
      />
    </>
  )
}
