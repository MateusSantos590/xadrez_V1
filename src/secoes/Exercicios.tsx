import { ArrowRight, Check, Layers } from 'lucide-react'
import { useRef, useState } from 'react'
import { Desafio } from '../componentes/Desafio'
import { Barra, voltarAoTitulo } from '../componentes/Mesa'
import { EXERCICIOS } from '../dados/exercicios'
import { REVISAO } from '../dados/revisao'
import { concluir, registrarRevisao, useProgresso, type Progresso } from '../estado/progresso'

export function Exercicios() {
  const { exercicios: feitos } = useProgresso()
  const [i, setI] = useState(() => {
    const p = EXERCICIOS.findIndex((e) => !feitos.includes(e.id))
    return p < 0 ? 0 : p
  })
  const [agora, setAgora] = useState(false) // resolveu o exercício que está na tela
  const titulo = useRef<HTMLHeadingElement>(null)
  const resolvidos = EXERCICIOS.filter((e) => feitos.includes(e.id)).length
  const ex = EXERCICIOS[i]
  const abrir = (n: number) => {
    setI(n)
    setAgora(false)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }

  return (
    <section id="exercicios" className="faixa faixa-mata" aria-labelledby="t-exercicios">
      <div className="miolo">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <h2 id="t-exercicios">Exercícios</h2>
            <p className="chamada">
              Posições curtas, com resposta na hora. Se travar, a dica ajuda aos poucos: a peça, a casa e a solução.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <p className="mb-2 font-medium text-texto">
              {resolvidos} de {EXERCICIOS.length} resolvidos
            </p>
            <Barra feitas={resolvidos} total={EXERCICIOS.length} rotulo="Exercícios resolvidos" />
          </div>
        </div>
        <ol className="mt-9 mb-7 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {EXERCICIOS.map((e, n) => {
            const ok = feitos.includes(e.id)
            return (
              <li key={e.id}>
                <button
                  type="button"
                  className="ficha w-full"
                  data-atual={n === i || undefined}
                  data-feita={ok || undefined}
                  aria-current={n === i ? 'step' : undefined}
                  aria-label={`Exercício ${n + 1}: ${e.titulo}${ok ? ', resolvido' : ''}`}
                  title={e.titulo}
                  onClick={() => abrir(n)}
                >
                  {ok ? <Check aria-hidden /> : n + 1}
                </button>
              </li>
            )
          })}
        </ol>
        <Desafio
          key={ex.id}
          desafio={ex}
          topo={
            <h3 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
              {i + 1}. {ex.titulo}
            </h3>
          }
          onResolvido={() => {
            concluir('exercicios', ex.id)
            setAgora(true)
          }}
          acoes={
            <button
              type="button"
              className={`botao ${agora ? 'botao-verde' : ''}`}
              onClick={() => abrir((i + 1) % EXERCICIOS.length)}
            >
              Próximo
              <ArrowRight aria-hidden />
            </button>
          }
        />
        <Revisao />
      </div>
    </section>
  )
}

const POR_SESSAO = 5
const vencidos = (p: Progresso, agora: number) => REVISAO.filter((c) => (p.revisao[c.id]?.proxima ?? 0) <= agora)

/** Revisão espaçada: o que você erra volta logo; o que você acerta demora mais para voltar. */
function Revisao() {
  const progresso = useProgresso()
  const [fila, setFila] = useState<string[] | null>(null)
  const [resolvido, setResolvido] = useState<boolean | null>(null)
  const [rodada, setRodada] = useState(0)
  const titulo = useRef<HTMLHeadingElement>(null)
  const paraHoje = vencidos(progresso, Date.now())
  const cartao = fila?.length ? REVISAO.find((c) => c.id === fila[0])! : null

  const focar = () => requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  const comecar = () => {
    const lista = paraHoje.length ? paraHoje : REVISAO
    setFila(lista.slice(0, POR_SESSAO).map((c) => c.id))
    setResolvido(null)
    setRodada((r) => r + 1)
    focar()
  }
  const seguir = () => {
    setFila((f) => (resolvido ? f!.slice(1) : [...f!.slice(1), f![0]]))
    setResolvido(null)
    setRodada((r) => r + 1)
    focar()
  }

  return (
    <div id="revisao" className={cartao ? 'mt-16' : 'mt-16 border-t border-white/15 pt-10'}>
      {cartao ? (
        <Desafio
          key={`${cartao.id}-${rodada}`}
          desafio={cartao}
          topo={
            <>
              <h3 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
                Revisão rápida
              </h3>
              <p className="mt-1">{fila!.length === 1 ? 'Último cartão.' : `Faltam ${fila!.length} cartões.`}</p>
            </>
          }
          onResolvido={(limpo) => {
            if (resolvido !== null) return // repetir por conta própria não muda o agendamento
            registrarRevisao(cartao.id, limpo)
            setResolvido(limpo)
          }}
          acoes={
            <button
              type="button"
              className={`botao ${resolvido === null ? '' : 'botao-verde'}`}
              disabled={resolvido === null}
              onClick={seguir}
            >
              {resolvido === false
                ? 'Próximo (este volta no fim)'
                : resolvido && fila!.length === 1
                  ? 'Terminar revisão'
                  : 'Próximo cartão'}
            </button>
          }
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-[58ch]">
            <h3 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
              {fila ? 'Revisão feita!' : 'Revisão rápida'}
            </h3>
            <p className="mt-2">
              São cartões de 1 lance sobre peças e aberturas. O que você acerta de primeira volta amanhã, depois em 3 dias e em
              uma semana. O que você erra volta logo.
            </p>
            <p className="mt-2 font-semibold text-texto">
              {paraHoje.length === 0
                ? 'Tudo em dia por hoje. Você pode praticar mesmo assim.'
                : `${paraHoje.length} ${paraHoje.length === 1 ? 'cartão espera' : 'cartões esperam'} por você.`}
            </p>
          </div>
          <button type="button" className="botao botao-verde botao-grande" onClick={comecar}>
            <Layers aria-hidden />
            {fila ? 'Fazer mais uma rodada' : 'Revisar agora'}
          </button>
        </div>
      )}
    </div>
  )
}
