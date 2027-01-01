import { ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import { Desafio } from '../componentes/Desafio'
import { Andamento, BarraFoco } from '../componentes/Foco'
import { Barra } from '../componentes/Mesa'
import { Resultado } from '../componentes/Resultado'
import { exercicio, semAviso } from '../dados/exercicios'
import { irAoTitulo, saidaDe } from '../estado/aba'
import { DEGRAUS, degrauDe, fecharTreino, lembrarErro, registrarTreino, sortearTreino, useProgresso } from '../estado/progresso'

const POR_TREINO = 5

/** Posições misturadas, sem dizer qual é o golpe. A dificuldade sobe quando a pessoa acerta e desce quando erra. */
export function Misturado() {
  const { treino } = useProgresso()
  const [fila, setFila] = useState(() => sortearTreino(treino, POR_TREINO))
  const [acertos, setAcertos] = useState<boolean[]>([])
  const [n, setN] = useState(0)
  const resolvido = acertos.length > n
  const mostrar = (i: number) => {
    setN(i)
    requestAnimationFrame(() => irAoTitulo('exercicios'))
  }

  if (n === fila.length) {
    const limpos = acertos.filter(Boolean).length
    const degrau = degrauDe(treino) + 1
    return (
      <>
        <BarraFoco aba="exercicios">
          <p className="onde">Treino do dia</p>
        </BarraFoco>
        <Resultado
          titulo="Treino feito!"
          acertos={acertos}
          acoes={
            <>
              <a href={saidaDe('exercicios')} className="botao botao-verde">
                Concluir
                <Check aria-hidden />
              </a>
              <button
                type="button"
                className="botao"
                onClick={() => {
                  setFila(sortearTreino(treino, POR_TREINO))
                  setAcertos([])
                  mostrar(0)
                }}
              >
                Mais cinco posições
              </button>
            </>
          }
        >
          <p>
            <strong>
              {limpos} de {acertos.length} de primeira.
            </strong>{' '}
            {limpos >= 4
              ? 'As próximas posições vêm mais difíceis.'
              : limpos >= 3
                ? 'A dificuldade está no ponto certo para aprender.'
                : 'As próximas vêm mais leves, e as que você errou voltam amanhã na revisão.'}
          </p>
          <div className="placar medida">
            <p>
              Dificuldade do seu treino: {degrau} de {DEGRAUS}
            </p>
            <Barra feitas={degrau} total={DEGRAUS} rotulo="Dificuldade do seu treino" />
          </div>
        </Resultado>
      </>
    )
  }

  const id = fila[n]
  return (
    <>
      <BarraFoco aba="exercicios">
        <Andamento
          texto={`Treino do dia, ${n + 1} de ${fila.length}`}
          partes={fila.map((_, i) => ({ nome: `Posição ${i + 1}`, feita: i < acertos.length, atual: i === n }))}
        />
      </BarraFoco>
      <Desafio
        key={id}
        desafio={semAviso(exercicio(id))}
        titulo={{ aba: 'exercicios', nome: 'Treino do dia' }}
        lembrete="Antes de mover, olhe três coisas: xeques, capturas e ameaças."
        onResolvido={(limpo) => {
          if (resolvido) return
          registrarTreino(id, limpo)
          if (!limpo) lembrarErro(id)
          if (n === fila.length - 1) fecharTreino()
          setAcertos([...acertos, limpo])
        }}
        acoes={
          resolvido && (
            <button type="button" className="botao botao-verde" onClick={() => mostrar(n + 1)}>
              {n === fila.length - 1 ? 'Ver resultado' : 'Próxima posição'}
              <ArrowRight aria-hidden />
            </button>
          )
        }
      />
    </>
  )
}
