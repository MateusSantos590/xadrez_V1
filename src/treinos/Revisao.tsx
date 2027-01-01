import { Check, Layers } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Desafio } from '../componentes/Desafio'
import { Andamento, BarraFoco } from '../componentes/Foco'
import { exercicio, semAviso } from '../dados/exercicios'
import { REVISAO } from '../dados/revisao'
import { irAoTitulo, saidaDe } from '../estado/aba'
import { paraPraticar, paraRevisar, registrarRevisao, useProgresso } from '../estado/progresso'

const POR_SESSAO = 5
/** Um cartão pronto ou um exercício que a pessoa errou. Os dois vêm sem dizer o golpe. */
const desafioDe = (id: string) => REVISAO.find((c) => c.id === id) ?? semAviso(exercicio(id))

/** Revisão espaçada: o que você erra volta logo; o que você acerta demora mais para voltar. */
export function Revisao() {
  const progresso = useProgresso()
  const paraHoje = paraRevisar(progresso)
  const sortear = () => (paraHoje.length ? paraHoje : paraPraticar(progresso)).slice(0, POR_SESSAO)
  // Com cartões à espera, a revisão já abre no primeiro.
  const [fila, setFila] = useState<string[] | null>(() => (paraHoje.length ? sortear() : null))
  const [total, setTotal] = useState(fila?.length ?? 0)
  const [resolvido, setResolvido] = useState<boolean | null>(null)
  const [rodada, setRodada] = useState(0)
  const cartao = fila?.length ? desafioDe(fila[0]) : null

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
            Aqui voltam os exercícios que você errou e cartões de um lance sobre o que já aprendeu. O que você acerta de primeira
            demora mais para voltar: amanhã, em 3 dias, em uma semana.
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
