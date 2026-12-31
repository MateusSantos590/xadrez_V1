import { ArrowRight, Check, Layers } from 'lucide-react'
import { useRef, useState } from 'react'
import { Desafio } from '../componentes/Desafio'
import { Cabeca, voltarAoTitulo } from '../componentes/Mesa'
import { EXERCICIOS, TEMAS, type Tema } from '../dados/exercicios'
import { REVISAO, type Cartao } from '../dados/revisao'
import { useAoAbrir } from '../estado/aba'
import { concluir, registrarRevisao, useProgresso, type Progresso } from '../estado/progresso'
import { MENU } from './abas'
import { ICONE_DO_TEMA } from './temas'

export function Exercicios() {
  const progresso = useProgresso()
  const { exercicios: feitos } = progresso
  const porFazer = (lista = EXERCICIOS) => lista.find((e) => !feitos.includes(e.id))
  const [id, setId] = useState(() => (porFazer() ?? EXERCICIOS[0]).id)
  const [revisando, setRevisando] = useState(false)
  const [agora, setAgora] = useState(false) // resolveu o exercício que está na tela
  const titulo = useRef<HTMLHeadingElement>(null)

  const i = EXERCICIOS.findIndex((e) => e.id === id)
  const ex = EXERCICIOS[i]
  const temaDe = (exercicio: string) => TEMAS.find((t) => t.exercicios.some((e) => e.id === exercicio))!
  const tema = temaDe(id)
  const resolvidos = EXERCICIOS.filter((e) => feitos.includes(e.id)).length
  const proximo = EXERCICIOS[i + 1] ?? porFazer() ?? EXERCICIOS[0]
  const outroTema = temaDe(proximo.id) !== tema && temaDe(proximo.id)
  const cartoes = vencidos(progresso, Date.now()).length

  // Quem volta para a aba com o exercício resolvido encontra o próximo por resolver.
  useAoAbrir('exercicios', () => {
    const falta = porFazer(tema.exercicios) ?? porFazer()
    if (!falta || !feitos.includes(id)) return
    setId(falta.id)
    setAgora(false)
  })

  const abrir = (novo: string) => {
    setId(novo)
    setAgora(false)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }
  const abrirTema = (t: Tema) => {
    setRevisando(false)
    // Voltar da revisão para o tema em que se estava não mexe na posição em andamento.
    if (t !== tema || !revisando) abrir((porFazer(t.exercicios) ?? t.exercicios[0]).id)
  }

  return (
    <div className="miolo">
      <Cabeca
        id="t-exercicios"
        icone={MENU.exercicios.icone}
        titulo="Exercícios"
        placar={{ feitas: resolvidos, total: EXERCICIOS.length, texto: 'resolvidos', rotulo: 'Exercícios resolvidos' }}
      >
        Escolha um tema. Se travar, peça uma dica.
      </Cabeca>
      <ul className="temas">
        {TEMAS.map((t) => {
          const prontos = t.exercicios.filter((e) => feitos.includes(e.id)).length
          return (
            <li key={t.id}>
              <button
                type="button"
                className="tema"
                aria-current={!revisando && t === tema ? 'true' : undefined}
                aria-label={`${t.nome}: ${prontos} de ${t.exercicios.length} resolvidos`}
                onClick={() => abrirTema(t)}
              >
                {ICONE_DO_TEMA[t.id]}
                {t.curto}
                <span className="passos">
                  {t.exercicios.map((e) => (
                    <span key={e.id} data-feito={feitos.includes(e.id) || undefined} />
                  ))}
                </span>
              </button>
            </li>
          )
        })}
        <li>
          <button type="button" className="tema" aria-current={revisando ? 'true' : undefined} onClick={() => setRevisando(true)}>
            <Layers className="icone" aria-hidden />
            <span>
              Revisão<span className="sr-only"> rápida</span>
            </span>
            {cartoes > 0 && (
              <span className="conta">
                {cartoes}
                <span className="sr-only"> {cartoes === 1 ? 'cartão' : 'cartões'} à espera</span>
              </span>
            )}
          </button>
        </li>
      </ul>
      <div hidden={revisando}>
        <Desafio
          key={ex.id}
          desafio={ex}
          fala={tema.ideia}
          topo={
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <p className="font-medium">{tema.nome}</p>
                <ol className="flex gap-1 sm:gap-1.5">
                  {tema.exercicios.map((e, n) => {
                    const ok = feitos.includes(e.id)
                    return (
                      <li key={e.id}>
                        <button
                          type="button"
                          className="ficha"
                          data-atual={e.id === id || undefined}
                          data-feita={ok || undefined}
                          aria-current={e.id === id ? 'step' : undefined}
                          aria-label={`Exercício ${n + 1}: ${e.titulo}${ok ? ', resolvido' : ''}`}
                          title={e.titulo}
                          onClick={() => abrir(e.id)}
                        >
                          {ok ? <Check aria-hidden /> : n + 1}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </div>
              <h2 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
                {ex.titulo}
              </h2>
            </>
          }
          onResolvido={() => {
            concluir('exercicios', ex.id)
            setAgora(true)
          }}
          acoes={
            agora && resolvidos === EXERCICIOS.length ? (
              <a href="#jogar" className="botao botao-verde">
                Jogar uma partida
                <ArrowRight aria-hidden />
              </a>
            ) : (
              <button type="button" className={`botao ${agora ? 'botao-verde' : ''}`} onClick={() => abrir(proximo.id)}>
                {outroTema ? `Próximo tema: ${outroTema.curto}` : 'Próximo'}
                <ArrowRight aria-hidden />
              </button>
            )
          }
        />
      </div>
      <div hidden={!revisando}>
        <Revisao />
      </div>
    </div>
  )
}

const POR_SESSAO = 5

/** Cartões à espera. Os golpes que a pessoa já praticou nos exercícios vêm primeiro. */
function vencidos(p: Progresso, agora: number) {
  const praticados = TEMAS.filter((t) => t.exercicios.some((e) => p.exercicios.includes(e.id))).map((t) => t.id)
  const vez = (c: Cartao) => (c.tema && praticados.includes(c.tema) ? 0 : 1)
  return REVISAO.filter((c) => (p.revisao[c.id]?.proxima ?? 0) <= agora).sort((a, b) => vez(a) - vez(b))
}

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
    <div id="revisao" className={cartao ? '' : 'painel p-5 sm:p-9'}>
      {cartao ? (
        <Desafio
          key={`${cartao.id}-${rodada}`}
          desafio={cartao}
          topo={
            <>
              <h2 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
                Revisão rápida
              </h2>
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
            <h2 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
              {fila ? 'Revisão feita!' : 'Revisão rápida'}
            </h2>
            <p className="mt-2">
              São cartões de 1 lance sobre peças, aberturas e golpes: duplo, triplo, cravada e espeto. Os golpes que você já
              praticou vêm primeiro. O que você acerta de primeira volta amanhã, depois em 3 dias e em uma semana. O que você erra
              volta logo.
            </p>
            <p className="mt-2 font-semibold text-texto">
              {paraHoje.length === 0
                ? 'Tudo em dia por hoje. Você pode praticar mesmo assim.'
                : `${paraHoje.length} ${paraHoje.length === 1 ? 'cartão espera' : 'cartões esperam'} por você${paraHoje.length > POR_SESSAO ? `, em rodadas de ${POR_SESSAO}` : ''}.`}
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
