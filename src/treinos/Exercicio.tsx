import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Cena } from '../componentes/Cena'
import { Desafio } from '../componentes/Desafio'
import { Andamento, BarraFoco } from '../componentes/Foco'
import { ProximoPasso } from '../componentes/ProximoPasso'
import { Resultado } from '../componentes/Resultado'
import { exercicio } from '../dados/exercicios'
import { DIFICULDADES, dificuldadeDe, temaDe, type Dificuldade, type Tema } from '../dados/temas'
import { irAoTitulo, trocarTarefa } from '../estado/aba'
import { CAMINHO, concluir, lembrarErro, useProgresso } from '../estado/progresso'

/** Como cada exercício saiu nesta visita. Serve só para o resumo do fim da série. */
const saiu = new Map<string, boolean>()
const ir = (id: string) => trocarTarefa(`#exercicios/${id}`)

export function UmExercicio({ id }: { id: string }) {
  const { exercicios: feitos } = useProgresso()
  const [agora, setAgora] = useState(false) // resolveu o exercício que está na tela
  const [fim, setFim] = useState(false)
  const tema = temaDe(id)!
  const dificuldade = dificuldadeDe(tema, id)
  const serie = tema.series[dificuldade.id]
  const i = serie.indexOf(id)
  // Quem volta a uma série pronta está refazendo: aí a ordem é a dos números.
  const [refazendo] = useState(() => serie.every((x) => feitos.includes(x)))
  const falta = (x: string) => x !== id && !feitos.includes(x)
  const proximo = refazendo ? serie[i + 1] : (serie.slice(i + 1).find(falta) ?? serie.find(falta))
  const ex = exercicio(id)

  if (fim) return <FimDaSerie tema={tema} dificuldade={dificuldade.id} />
  return (
    <>
      <BarraFoco aba="exercicios">
        <Andamento
          texto={`${dificuldade.nome}, ${i + 1} de ${serie.length}`}
          partes={serie.map((x, n) => ({
            nome: `Exercício ${n + 1}`,
            feita: feitos.includes(x),
            atual: x === id,
            endereco: `#exercicios/${x}`,
          }))}
        />
      </BarraFoco>
      <Desafio
        desafio={ex}
        titulo={{ aba: 'exercicios', nome: ex.titulo ?? tema.nome }}
        lembrete={tema.ideia}
        onResolvido={(limpo) => {
          if (agora) return // repetir por conta própria não muda o resumo
          saiu.set(id, limpo)
          concluir('exercicios', id)
          if (!limpo) lembrarErro(id)
          setAgora(true)
        }}
        acoes={
          agora ? (
            <button
              type="button"
              className="botao botao-verde"
              onClick={() => {
                if (proximo) return ir(proximo)
                setFim(true)
                requestAnimationFrame(() => irAoTitulo('exercicios'))
              }}
            >
              {proximo ? 'Continuar' : 'Ver resultado'}
              <ArrowRight aria-hidden />
            </button>
          ) : (
            <button type="button" className="botao botao-liso" onClick={() => ir(serie[i + 1] ?? proximo ?? tema.id)}>
              Pular
            </button>
          )
        }
      />
    </>
  )
}

function FimDaSerie({ tema, dificuldade }: { tema: Tema; dificuldade: Dificuldade }) {
  const { exercicios: feitos } = useProgresso()
  const serie = tema.series[dificuldade]
  const acertos = serie.filter((x) => saiu.has(x)).map((x) => saiu.get(x)!)
  // Parte da série pode ter sido feita em outro dia: aí não há o que contar.
  const inteira = acertos.length === serie.length
  const errados = acertos.filter((ok) => !ok).length
  const seguinte = DIFICULDADES.find((d) => tema.series[d.id].some((x) => !feitos.includes(x)))
  const noCaminho = CAMINHO.some((e) => e.itens.some((x) => x.id === `${tema.id}-${dificuldade}`))
  const irASeguinte = seguinte && (
    <button
      type="button"
      className={noCaminho ? 'botao' : 'botao botao-verde'}
      onClick={() => ir(tema.series[seguinte.id].find((x) => !feitos.includes(x))!)}
    >
      {noCaminho ? 'Outro nível' : 'Próximo nível'}: {seguinte.nome.toLowerCase()}
      {!noCaminho && <ArrowRight aria-hidden />}
    </button>
  )
  return (
    <>
      <BarraFoco aba="exercicios">
        <p className="onde">{tema.nome}</p>
      </BarraFoco>
      <Resultado
        titulo="Série feita!"
        figura={
          <span className="cena-do-fim">
            <Cena cena={tema.cena} />
          </span>
        }
        acertos={inteira ? acertos : []}
        acoes={
          <>
            {noCaminho || !seguinte ? <ProximoPasso /> : irASeguinte}
            {noCaminho && irASeguinte}
            <a href={`#exercicios/${tema.id}`} className="botao botao-liso">
              Ver o tema
            </a>
          </>
        }
      >
        <p>
          <strong>
            {!inteira
              ? 'Os seis estão resolvidos. '
              : errados
                ? `${acertos.length - errados} de ${acertos.length} de primeira. `
                : 'Tudo de primeira. '}
          </strong>
          {errados
            ? `${errados === 1 ? 'O que você errou volta' : 'Os que você errou voltam'} na revisão de amanhã, quando ajuda mais a fixar.`
            : 'Procure essa mesma ideia na sua próxima partida.'}
        </p>
      </Resultado>
    </>
  )
}
