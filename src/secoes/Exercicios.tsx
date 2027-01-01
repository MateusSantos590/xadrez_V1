import { ArrowRight, Check, ChevronLeft, ChevronRight, Layers, Shuffle } from 'lucide-react'
import { Suspense, lazy, useEffect, type ReactNode } from 'react'
import { Cartao } from '../componentes/Cartao'
import { Cena } from '../componentes/Cena'
import { Cabeca } from '../componentes/Mesa'
import { Posicao } from '../componentes/Quadro'
import { Texto } from '../componentes/Texto'
import { ABERTURAS, FINAIS } from '../dados/praticas'
import { DIFICULDADES, GRUPOS, IDS_DE_EXERCICIOS, POR_SERIE, TEMAS, type Tema } from '../dados/temas'
import { REVISAO, TREINO, irAoTitulo } from '../estado/aba'
import { hoje, paraRevisar, useProgresso } from '../estado/progresso'

const carregar = () => import('../treinos')
const Treinos = lazy(carregar)

/** Cartões e exercícios que voltam por dia. */
const POR_SESSAO = 5

export function Exercicios({ tarefa }: { tarefa: string | null }) {
  // As posições são pesadas: vêm enquanto a pessoa escolhe, para o exercício abrir na hora.
  useEffect(() => void carregar(), [])
  const tema = TEMAS.find((t) => t.id === tarefa)
  if (tema) return <PaginaDoTema tema={tema} />
  if (tarefa === null || tarefa === 'aberturas' || tarefa === 'finais') return <Lista parte={tarefa ?? 'golpes'} />
  return (
    <Suspense fallback={<p className="espera">Montando o tabuleiro…</p>}>
      <Treinos tarefa={tarefa} />
      <AoChegar />
    </Suspense>
  )
}

/** Quando o tabuleiro demora a chegar, o título só existe agora: o foco vai para ele. */
function AoChegar() {
  useEffect(() => {
    if (document.activeElement === document.body && history.length > 1) irAoTitulo('exercicios')
  }, [])
  return null
}

const PARTES = [
  { id: 'golpes', nome: 'Golpes e mates', endereco: '#exercicios' },
  { id: 'aberturas', nome: 'Aberturas', endereco: '#exercicios/aberturas' },
  { id: 'finais', nome: 'Finais', endereco: '#exercicios/finais' },
] as const
type Parte = (typeof PARTES)[number]['id']

function Lista({ parte }: { parte: Parte }) {
  const { exercicios, aberturas, finais } = useProgresso()
  const conta = {
    golpes: { feitas: exercicios.length, total: IDS_DE_EXERCICIOS.length, texto: 'resolvidos', rotulo: 'Exercícios resolvidos' },
    aberturas: { feitas: aberturas.length, total: ABERTURAS.length, texto: 'de memória', rotulo: 'Aberturas de memória' },
    finais: { feitas: finais.length, total: FINAIS.length, texto: 'vencidos', rotulo: 'Finais vencidos' },
  }[parte]
  return (
    <div className="miolo">
      <Cabeca id="t-exercicios" titulo="Exercícios" placar={conta}>
        {
          {
            golpes: 'Posições de partidas de verdade. Em cada uma, ache o melhor lance.',
            aberturas: 'Aprenda com setas, repita de memória e treine para quando o adversário jogar outra coisa.',
            finais: 'Poucas peças, contra um computador que se defende bem.',
          }[parte]
        }
      </Cabeca>
      <nav aria-label="Partes dos exercícios" className="partes">
        {PARTES.map((p) => (
          <a key={p.id} href={p.endereco} aria-current={p.id === parte ? 'page' : undefined}>
            {p.nome}
          </a>
        ))}
      </nav>
      {parte === 'golpes' ? <Golpes /> : parte === 'aberturas' ? <Aberturas /> : <Finais />}
    </div>
  )
}

const feitosDe = (t: Tema, feitos: string[]) => DIFICULDADES.map((d) => t.series[d.id].filter((x) => feitos.includes(x)).length)

function Golpes() {
  const progresso = useProgresso()
  const cartoes = Math.min(POR_SESSAO, paraRevisar(progresso).length)
  const treinou = progresso.treino.dia === hoje()
  const sugerido = TEMAS.find((t) => feitosDe(t, progresso.exercicios)[0] < POR_SERIE)
  return (
    <>
      <div className="do-dia">
        <a href={TREINO} className="treino-do-dia" data-feito={treinou || undefined}>
          <Shuffle aria-hidden />
          <span>
            <strong>Treino do dia</strong>
            <span>
              {treinou
                ? 'Feito hoje. Dá para fazer mais cinco posições.'
                : 'Cinco posições misturadas, sem dizer qual é o golpe.'}
            </span>
          </span>
          <ChevronRight aria-hidden />
        </a>
        <a href={REVISAO} className="faixa-revisao" data-cheia={cartoes > 0 || undefined}>
          <Layers aria-hidden className="icone" />
          <span>
            <strong>{!cartoes ? 'Revisão rápida' : cartoes === 1 ? 'Revisar 1 cartão' : `Revisar ${cartoes} cartões`}</strong>
            <span>{cartoes ? 'O que você errou ou aprendeu há pouco.' : 'Nada para hoje. O que você errar volta aqui.'}</span>
          </span>
          <ChevronRight aria-hidden />
        </a>
      </div>
      {GRUPOS.map((g) => (
        <section key={g} aria-label={g}>
          <h2 className="grupo">{g}</h2>
          <ul className="mosaico">
            {TEMAS.filter((t) => t.grupo === g).map((t) => {
              const partes = feitosDe(t, progresso.exercicios)
              const feitos = partes.reduce((a, b) => a + b, 0)
              return (
                <li key={t.id}>
                  <a href={`#exercicios/${t.id}`} className="peca-do-mosaico" data-atual={t === sugerido || undefined}>
                    <Cena cena={t.cena} />
                    <span className="nome">{t.nome}</span>
                    {t === sugerido && <span className="agora">{feitos ? 'Continue aqui' : 'Comece aqui'}</span>}
                    <span className="texto">{t.frase}</span>
                    <span className="detalhe">
                      {feitos} de {3 * POR_SERIE}
                      <span className="sr-only"> resolvidos</span>
                      <span className="tres-barras" aria-hidden="true">
                        {partes.map((n, i) => (
                          <span key={i} className="barra">
                            <span style={{ transform: `scaleX(${n / POR_SERIE})` }} />
                          </span>
                        ))}
                      </span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}

function Aberturas() {
  const { aberturas: feitas, saidas } = useProgresso()
  const sugerida = ABERTURAS.find((a) => !feitas.includes(a.id))
  const lado = (titulo: string, texto: string, lista: typeof ABERTURAS) => (
    <section aria-label={titulo}>
      <h2 className="grupo">{titulo}</h2>
      <p className="sob-grupo">{texto}</p>
      <ul className="cartoes">
        {lista.map((a) => (
          <li key={a.id}>
            <Cartao
              endereco={`#exercicios/${a.id}`}
              figura={<Posicao fen={a.fen} virado={a.cor === 'b'} />}
              nome={a.nome}
              texto={a.frase}
              detalhe={
                feitas.includes(a.id) && (saidas.includes(a.id) ? 'E fora do roteiro também' : 'Falta treinar fora do roteiro')
              }
              feita={feitas.includes(a.id)}
              atual={a === sugerida && 'Começar'}
            />
          </li>
        ))}
      </ul>
    </section>
  )
  return (
    <>
      {lado(
        'Com as brancas',
        'Você escolhe o começo. Uma abertura bem sabida já basta.',
        ABERTURAS.filter((a) => a.cor === 'w'),
      )}
      {lado(
        'Com as pretas, contra o peão em e4',
        'É o começo que você mais vai ver. Escolha uma resposta e fique com ela.',
        ABERTURAS.filter((a) => a.contra === 'e4'),
      )}
      {lado(
        'Com as pretas, contra o peão em d4',
        'O outro começo comum. Uma resposta serve para quase tudo.',
        ABERTURAS.filter((a) => a.contra === 'd4'),
      )}
    </>
  )
}

function Finais() {
  const { finais: feitos } = useProgresso()
  const sugerido = FINAIS.find((f) => !feitos.includes(f.id))
  return (
    <section aria-label="Finais">
      <ul className="cartoes">
        {FINAIS.map((f) => (
          <li key={f.id}>
            <Cartao
              endereco={`#exercicios/${f.id}`}
              figura={<Posicao fen={f.fen} />}
              nome={f.nome}
              texto={f.frase}
              feita={feitos.includes(f.id)}
              atual={f === sugerido && 'Começar'}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** O que é o golpe, desenhado, e as três séries de exercícios. */
function PaginaDoTema({ tema }: { tema: Tema }) {
  const { exercicios: feitos } = useProgresso()
  const i = TEMAS.indexOf(tema)
  const daVez = DIFICULDADES.find((d) => tema.series[d.id].some((x) => !feitos.includes(x)))
  const vizinho = (t: Tema | undefined, rotulo: string, icone: ReactNode) =>
    t && (
      <a href={`#exercicios/${t.id}`} className="botao botao-liso">
        {icone}
        <span>
          <span className="sr-only">{rotulo}: </span>
          {t.curto}
        </span>
      </a>
    )
  return (
    <div className="miolo pagina-do-tema">
      <a href="#exercicios" className="botao botao-liso voltar">
        <ChevronLeft aria-hidden />
        Todos os temas
      </a>
      <div className="sobre-o-tema">
        <Cena cena={tema.cena} />
        <div>
          <h1 id="t-exercicios" tabIndex={-1}>
            {tema.nome}
          </h1>
          <p>
            <Texto>{tema.explica}</Texto>
          </p>
        </div>
      </div>
      <ol className="series">
        {DIFICULDADES.map((d) => {
          const serie = tema.series[d.id]
          const prontos = serie.filter((x) => feitos.includes(x)).length
          const proximo = serie.find((x) => !feitos.includes(x)) ?? serie[0]
          return (
            <li key={d.id} className="serie" data-atual={d === daVez || undefined}>
              <div>
                <h2>{d.nome}</h2>
                <p>{d.texto}</p>
              </div>
              <ol className="casas-da-serie" aria-label={`Exercícios do nível ${d.nome.toLowerCase()}`}>
                {serie.map((x, n) => (
                  <li key={x}>
                    <a
                      href={`#exercicios/${x}`}
                      data-feita={feitos.includes(x) || undefined}
                      aria-label={`Exercício ${n + 1}${feitos.includes(x) ? ', feito' : ''}`}
                    >
                      {feitos.includes(x) ? <Check aria-hidden /> : n + 1}
                    </a>
                  </li>
                ))}
              </ol>
              <a href={`#exercicios/${proximo}`} className={`botao ${d === daVez ? 'botao-verde' : ''}`}>
                {prontos === serie.length ? 'Fazer de novo' : prontos ? 'Continuar' : 'Começar'}
                <span className="sr-only"> o nível {d.nome.toLowerCase()}</span>
                {d === daVez && <ArrowRight aria-hidden />}
              </a>
            </li>
          )
        })}
      </ol>
      <nav aria-label="Outros temas" className="vizinhos">
        {vizinho(TEMAS[i - 1], 'Tema anterior', <ChevronLeft aria-hidden />)}
        {vizinho(TEMAS[i + 1], 'Próximo tema', <ChevronRight aria-hidden />)}
      </nav>
    </div>
  )
}
