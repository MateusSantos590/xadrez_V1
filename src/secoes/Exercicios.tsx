import { ArrowRight, Check, ChevronRight, Layers } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Cartao } from '../componentes/Cartao'
import { Desafio } from '../componentes/Desafio'
import { Andamento, BarraFoco } from '../componentes/Foco'
import { Cabeca } from '../componentes/Mesa'
import { ProximoPasso } from '../componentes/ProximoPasso'
import { EXERCICIOS, TEMAS, type Tema } from '../dados/exercicios'
import { REVISAO } from '../dados/revisao'
import { REVISAO as ENDERECO_DA_REVISAO, irAoTitulo, saidaDe, trocarTarefa } from '../estado/aba'
import { concluir, paraPraticar, paraRevisar, registrarRevisao, useProgresso } from '../estado/progresso'
import { ICONE_DO_TEMA } from './temas'

const POR_SESSAO = 5
const GRUPOS = [...new Set(TEMAS.map((t) => t.grupo))]
const temaDe = (exercicio: string) => TEMAS.find((t) => t.exercicios.some((e) => e.id === exercicio))!

export function Exercicios({ tarefa }: { tarefa: string | null }) {
  if (tarefa === 'revisao') return <Revisao />
  return tarefa ? <UmExercicio key={tarefa} id={tarefa} /> : <ListaDeTemas />
}

function ListaDeTemas() {
  const progresso = useProgresso()
  const { exercicios: feitos } = progresso
  const porFazer = (t: Tema) => t.exercicios.find((e) => !feitos.includes(e.id))
  const daVez = TEMAS.find(porFazer)
  const cartoes = Math.min(POR_SESSAO, paraRevisar(progresso).length)
  const revisar = (
    <a href={ENDERECO_DA_REVISAO} className="faixa-revisao" data-cheia={cartoes > 0 || undefined}>
      <Layers aria-hidden className="icone" />
      <span>
        <strong>{!cartoes ? 'Revisão rápida' : cartoes === 1 ? 'Revisar 1 cartão' : `Revisar ${cartoes} cartões`}</strong>
        <span>
          {cartoes
            ? 'Um lance em cada, para não esquecer o que já aprendeu.'
            : 'Nada para hoje. O que você aprende volta aqui no dia seguinte.'}
        </span>
      </span>
      <ChevronRight aria-hidden />
    </a>
  )
  return (
    <div className="miolo">
      <Cabeca
        id="t-exercicios"
        titulo="Exercícios"
        placar={{ feitas: feitos.length, total: EXERCICIOS.length, texto: 'resolvidos', rotulo: 'Exercícios resolvidos' }}
      >
        Escolha o que quer treinar. Em cada posição, ache o melhor lance.
      </Cabeca>
      {cartoes > 0 && revisar}
      {GRUPOS.map((g) => (
        <section key={g} aria-label={g}>
          <h2 className="grupo">{g}</h2>
          <ul className="cartoes" data-colunas="2">
            {TEMAS.filter((t) => t.grupo === g).map((t) => {
              const prontos = t.exercicios.filter((e) => feitos.includes(e.id)).length
              const total = t.exercicios.length
              return (
                <li key={t.id}>
                  <Cartao
                    endereco={`#exercicios/${(porFazer(t) ?? t.exercicios[0]).id}`}
                    figura={<span className="ladrilho">{ICONE_DO_TEMA[t.id]}</span>}
                    nome={t.nome}
                    texto={t.frase}
                    detalhe={
                      <>
                        {prontos} de {total} resolvidos
                        <span className="barra" aria-hidden="true">
                          <span style={{ transform: `scaleX(${prontos / total})` }} />
                        </span>
                      </>
                    }
                    feita={prontos === total}
                    atual={t === daVez && (prontos ? 'Continuar' : 'Começar')}
                  />
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      {!cartoes && revisar}
    </div>
  )
}

function UmExercicio({ id }: { id: string }) {
  const { exercicios: feitos } = useProgresso()
  const [agora, setAgora] = useState(false) // resolveu o exercício que está na tela
  const i = EXERCICIOS.findIndex((e) => e.id === id)
  const ex = EXERCICIOS[i]
  const tema = temaDe(id)
  const proximo = EXERCICIOS[i + 1] ?? EXERCICIOS.find((e) => !feitos.includes(e.id)) ?? EXERCICIOS[0]
  const outroTema = temaDe(proximo.id) !== tema && temaDe(proximo.id)
  const ir = (outro: string) => trocarTarefa(`#exercicios/${outro}`)
  return (
    <>
      <BarraFoco aba="exercicios">
        <Andamento
          texto={`${tema.nome}, ${tema.exercicios.indexOf(ex) + 1} de ${tema.exercicios.length}`}
          partes={tema.exercicios.map((e, n) => ({
            nome: `Exercício ${n + 1}: ${e.titulo}`,
            feita: feitos.includes(e.id),
            atual: e === ex,
            endereco: `#exercicios/${e.id}`,
          }))}
        />
      </BarraFoco>
      <Desafio
        desafio={ex}
        titulo={{ aba: 'exercicios', nome: ex.titulo }}
        lembrete={tema.ideia}
        onResolvido={() => {
          concluir('exercicios', ex.id)
          setAgora(true)
        }}
        acoes={
          !agora ? (
            <button type="button" className="botao botao-liso" onClick={() => ir(proximo.id)}>
              Pular
            </button>
          ) : feitos.length === EXERCICIOS.length ? (
            <ProximoPasso />
          ) : (
            <button type="button" className="botao botao-verde" onClick={() => ir(proximo.id)}>
              {outroTema ? `Próximo tema: ${outroTema.curto}` : 'Continuar'}
              <ArrowRight aria-hidden />
            </button>
          )
        }
      />
    </>
  )
}

/** Revisão espaçada: o que você erra volta logo; o que você acerta demora mais para voltar. */
function Revisao() {
  const progresso = useProgresso()
  const paraHoje = paraRevisar(progresso)
  const sortear = () => (paraHoje.length ? paraHoje : paraPraticar(progresso)).slice(0, POR_SESSAO).map((c) => c.id)
  // Com cartões à espera, a revisão já abre no primeiro.
  const [fila, setFila] = useState<string[] | null>(() => (paraHoje.length ? sortear() : null))
  const [total, setTotal] = useState(fila?.length ?? 0)
  const [resolvido, setResolvido] = useState<boolean | null>(null)
  const [rodada, setRodada] = useState(0)
  const cartao = fila?.length ? REVISAO.find((c) => c.id === fila[0])! : null

  const chegou = useRef(true)
  useEffect(() => {
    if (!chegou.current) irAoTitulo('exercicios')
    chegou.current = false
  }, [rodada])

  const mostrar = (nova: string[]) => {
    setFila(nova)
    setResolvido(null)
    setRodada((r) => r + 1)
  }
  const comecar = () => {
    const nova = sortear()
    setTotal(nova.length)
    mostrar(nova)
  }

  if (!cartao)
    return (
      <>
        <BarraFoco aba="exercicios">
          <p className="onde">Revisão</p>
        </BarraFoco>
        <div className="fim-da-licao" id="revisao">
          <Layers aria-hidden className="icone size-16 text-laranja" />
          <h1 id="t-exercicios" tabIndex={-1}>
            {fila ? 'Revisão feita!' : 'Revisão rápida'}
          </h1>
          <p>
            São cartões de um lance só, com o que você já aprendeu. O que você acerta de primeira volta amanhã, depois em 3 dias e
            em uma semana. O que você erra volta logo.
          </p>
          <p>
            <strong>
              {paraHoje.length
                ? `${paraHoje.length === 1 ? 'Um cartão pronto' : `${Math.min(paraHoje.length, POR_SESSAO)} cartões prontos`} para mais uma rodada.`
                : 'Nada para revisar agora. O que você aprende hoje volta amanhã.'}
            </strong>
          </p>
          <div className="acoes">
            {fila && (
              <a href={saidaDe('exercicios')} className="botao botao-verde">
                Concluir
                <Check aria-hidden />
              </a>
            )}
            <button type="button" className="botao" onClick={comecar}>
              {fila ? 'Fazer mais uma rodada' : 'Praticar mesmo assim'}
            </button>
          </div>
        </div>
      </>
    )

  const faltam = fila!.length
  return (
    <>
      <BarraFoco aba="exercicios">
        <Andamento
          texto={faltam === 1 ? 'Último cartão' : `Faltam ${faltam} cartões`}
          partes={Array.from({ length: total }, (_, n) => ({
            nome: `Cartão ${n + 1}`,
            feita: n < total - faltam,
            atual: n === total - faltam,
          }))}
        />
      </BarraFoco>
      <div className="contents" id="revisao">
        <Desafio
          key={rodada}
          desafio={cartao}
          titulo={{ aba: 'exercicios', nome: 'Revisão rápida' }}
          onResolvido={(limpo) => {
            if (resolvido !== null) return // repetir por conta própria não muda o agendamento
            registrarRevisao(cartao.id, limpo)
            setResolvido(limpo)
          }}
          acoes={
            resolvido !== null && (
              <button
                type="button"
                className="botao botao-verde"
                onClick={() => mostrar(resolvido ? fila!.slice(1) : [...fila!.slice(1), fila![0]])}
              >
                {!resolvido ? 'Próximo (este volta no fim)' : faltam === 1 ? 'Terminar revisão' : 'Próximo cartão'}
              </button>
            )
          }
        />
      </div>
    </>
  )
}
