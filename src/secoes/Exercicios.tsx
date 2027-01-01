import { ArrowRight, Check, Layers } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Desafio } from '../componentes/Desafio'
import { Cabeca, voltarAoTitulo } from '../componentes/Mesa'
import { ProximoPasso } from '../componentes/ProximoPasso'
import { EXERCICIOS, TEMAS, type Tema } from '../dados/exercicios'
import { REVISAO } from '../dados/revisao'
import { REVISAO as ENDERECO_DA_REVISAO, useAoAbrir } from '../estado/aba'
import { concluir, paraPraticar, paraRevisar, registrarRevisao, useProgresso } from '../estado/progresso'
import { MENU } from './abas'
import { ICONE_DO_TEMA } from './temas'

export function Exercicios() {
  const progresso = useProgresso()
  const { exercicios: feitos } = progresso
  const porFazer = (lista = EXERCICIOS) => lista.find((e) => !feitos.includes(e.id))
  const [id, setId] = useState(() => (porFazer() ?? EXERCICIOS[0]).id)
  const [revisando, setRevisando] = useState(location.hash === ENDERECO_DA_REVISAO)
  useEffect(() => {
    // Chegar por “Revisar” abre a revisão; tocar em Exercícios no menu, dali, volta aos temas.
    const ver = (e: HashChangeEvent) => {
      if ([e.oldURL, e.newURL].some((url) => url.endsWith(ENDERECO_DA_REVISAO)))
        setRevisando(location.hash === ENDERECO_DA_REVISAO)
    }
    window.addEventListener('hashchange', ver)
    return () => window.removeEventListener('hashchange', ver)
  }, [])
  const [agora, setAgora] = useState(false) // resolveu o exercício que está na tela
  const titulo = useRef<HTMLHeadingElement>(null)

  const i = EXERCICIOS.findIndex((e) => e.id === id)
  const ex = EXERCICIOS[i]
  const temaDe = (exercicio: string) => TEMAS.find((t) => t.exercicios.some((e) => e.id === exercicio))!
  const tema = temaDe(id)
  const resolvidos = EXERCICIOS.filter((e) => feitos.includes(e.id)).length
  const proximo = EXERCICIOS[i + 1] ?? porFazer() ?? EXERCICIOS[0]
  const outroTema = temaDe(proximo.id) !== tema && temaDe(proximo.id)
  const cartoes = paraRevisar(progresso).length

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
      />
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
              <ProximoPasso />
            ) : agora ? (
              <button type="button" className="botao botao-verde" onClick={() => abrir(proximo.id)}>
                {outroTema ? `Próximo tema: ${outroTema.curto}` : 'Continuar'}
                <ArrowRight aria-hidden />
              </button>
            ) : (
              <button type="button" className="botao botao-liso" onClick={() => abrir(proximo.id)}>
                Pular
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

/** Revisão espaçada: o que você erra volta logo; o que você acerta demora mais para voltar. */
function Revisao() {
  const progresso = useProgresso()
  const [fila, setFila] = useState<string[] | null>(null)
  const [resolvido, setResolvido] = useState<boolean | null>(null)
  const [rodada, setRodada] = useState(0)
  const titulo = useRef<HTMLHeadingElement>(null)
  const paraHoje = paraRevisar(progresso)
  const cartao = fila?.length ? REVISAO.find((c) => c.id === fila[0])! : null

  const focar = () => requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  const comecar = () => {
    const lista = paraHoje.length ? paraHoje : paraPraticar(progresso)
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
            resolvido !== null && (
              <button type="button" className="botao botao-verde" onClick={seguir}>
                {!resolvido ? 'Próximo (este volta no fim)' : fila!.length === 1 ? 'Terminar revisão' : 'Próximo cartão'}
              </button>
            )
          }
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-[58ch]">
            <h2 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
              {fila ? 'Revisão feita!' : 'Revisão rápida'}
            </h2>
            <p className="mt-2">
              São cartões de um lance só, com o que você já aprendeu. O que você acerta de primeira volta amanhã, depois em 3 dias
              e em uma semana. O que você erra volta logo.
            </p>
            <p className="mt-2 font-semibold text-texto">
              {paraHoje.length > 0
                ? `${paraHoje.length === 1 ? 'Um cartão pronto' : `${Math.min(paraHoje.length, POR_SESSAO)} cartões prontos`} para ${fila ? 'mais uma rodada' : 'agora'}.`
                : 'Nada para revisar agora. O que você aprende hoje volta amanhã.'}
            </p>
          </div>
          <button type="button" className={`botao botao-grande ${paraHoje.length ? 'botao-verde' : ''}`} onClick={comecar}>
            <Layers aria-hidden />
            {fila ? 'Fazer mais uma rodada' : paraHoje.length ? 'Revisar agora' : 'Praticar mesmo assim'}
          </button>
        </div>
      )}
    </div>
  )
}
