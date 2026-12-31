import { ArrowRight, Check, CircleCheck } from 'lucide-react'
import { useRef, useState } from 'react'
import { Desafio } from '../componentes/Desafio'
import { Festa } from '../componentes/Festa'
import { Barra, voltarAoTitulo } from '../componentes/Mesa'
import { PassoCasa, PassoSequencia } from '../componentes/Passos'
import { Texto } from '../componentes/Texto'
import { LICOES } from '../dados/licoes'
import { concluir, useProgresso } from '../estado/progresso'
import { tocar } from '../estado/som'

export function Licoes() {
  const { licoes: feitas } = useProgresso()
  const total = LICOES.filter((l) => feitas.includes(l.id)).length
  const [i, setI] = useState(() => {
    const p = LICOES.findIndex((l) => !feitas.includes(l.id))
    return p < 0 ? 0 : p
  })
  const [tela, setTela] = useState(0)
  const [prontas, setProntas] = useState<Set<string>>(() => new Set())
  const [terminou, setTerminou] = useState(false)
  const titulo = useRef<HTMLHeadingElement>(null)

  const licao = LICOES[i]
  const passo = licao.passos[tela]
  const chave = `${licao.id}-${tela}`
  const feita = feitas.includes(licao.id)
  const liberado = feita || prontas.has(chave)
  const ultima = tela === licao.passos.length - 1

  const ir = (novaLicao: number, novaTela: number) => {
    setI(novaLicao)
    setTela(novaTela)
    setTerminou(false)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }
  const avancar = () => {
    if (!ultima) return ir(i, tela + 1)
    concluir('licoes', licao.id)
    tocar('vitoria')
    setTerminou(true)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }

  const topo = (
    <>
      <div className="flex items-center gap-3">
        <p className="mr-auto font-medium">
          Lição {i + 1}, tela {tela + 1} de {licao.passos.length}
        </p>
        <span className="flex gap-1.5" aria-hidden="true">
          {licao.passos.map((p, n) => (
            <span key={p.titulo} className={`h-1.5 w-5 rounded-full ${n <= tela ? 'bg-verde' : 'bg-white/20'}`} />
          ))}
        </span>
      </div>
      <h3 ref={titulo} tabIndex={-1} className="mt-3 scroll-mt-4 outline-none">
        {passo.titulo}
      </h3>
      <p className="mt-3">
        <Texto>{passo.texto}</Texto>
      </p>
    </>
  )
  const acoes = (
    <>
      {tela > 0 && (
        <button type="button" className="botao" onClick={() => ir(i, tela - 1)}>
          Voltar
        </button>
      )}
      <button type="button" className={`botao ${liberado ? 'botao-verde' : ''}`} disabled={!liberado} onClick={avancar}>
        {ultima ? 'Concluir lição' : 'Continuar'}
        {!ultima && <ArrowRight aria-hidden />}
      </button>
    </>
  )
  const comum = { topo, acoes }
  const onFeito = () => setProntas((s) => new Set(s).add(chave))

  return (
    <section id="licoes" className="faixa" aria-labelledby="t-licoes">
      <div className="miolo">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <h2 id="t-licoes">Lições guiadas, passo a passo</h2>
          <div className="w-full max-w-xs">
            <p className="mb-2 font-medium text-texto">
              {total} de {LICOES.length} lições concluídas
            </p>
            <Barra feitas={total} total={LICOES.length} rotulo="Progresso nas lições" />
          </div>
        </div>

        <div className="com-trilha">
          <ol className="trilha max-[80rem]:mb-8">
            {LICOES.map((l, n) => {
              const ok = feitas.includes(l.id)
              return (
                <li key={l.id} data-ligada={(n > 0 && feitas.includes(LICOES[n - 1].id)) || undefined}>
                  <button type="button" onClick={() => ir(n, 0)} aria-current={n === i ? 'step' : undefined}>
                    <span className="sr-only">Lição {n + 1}: </span>
                    <span className="ficha" aria-hidden data-feita={ok || undefined} data-atual={n === i || undefined}>
                      {ok ? <Check aria-hidden /> : n + 1}
                    </span>
                    <span className={`nome ${n === i ? 'font-semibold text-texto' : ''}`}>{l.titulo}</span>
                    {ok && <span className="sr-only">, concluída</span>}
                  </button>
                </li>
              )
            })}
          </ol>

          {terminou ? (
            <div className="relative flex min-h-[24rem] flex-col items-start justify-center rounded-painel bg-certo p-7 text-certo-tinta sm:p-12">
              {total === LICOES.length && <Festa />}
              <CircleCheck aria-hidden className="mb-5 size-14 text-verde-sombra" />
              <h3 ref={titulo} tabIndex={-1} className="scroll-mt-4 text-[2rem]! text-inherit! outline-none sm:text-[2.6rem]!">
                Lição {i + 1} concluída: {licao.titulo}
              </h3>
              <p className="mt-4 max-w-[48ch] text-lg">
                {i < LICOES.length - 1
                  ? `A próxima é “${LICOES[i + 1].titulo}”: ${LICOES[i + 1].resumo.toLowerCase()}.`
                  : 'A trilha acabou. Use o que aprendeu em uma partida inteira.'}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {i < LICOES.length - 1 ? (
                  <button type="button" className="botao botao-tinta" onClick={() => ir(i + 1, 0)}>
                    Ir para a lição {i + 2}
                    <ArrowRight aria-hidden />
                  </button>
                ) : (
                  <a href="#jogar" className="botao botao-tinta">
                    Jogar uma partida
                  </a>
                )}
                <a href="#exercicios" className="botao bg-black/8! text-inherit! hover:bg-black/15!">
                  Treinar com exercícios
                </a>
              </div>
            </div>
          ) : passo.tipo === 'casa' ? (
            <PassoCasa {...comum} key={chave} passo={passo} onFeito={onFeito} />
          ) : passo.tipo === 'sequencia' ? (
            <PassoSequencia {...comum} key={chave} passo={passo} onFeito={onFeito} />
          ) : (
            <Desafio {...comum} key={chave} desafio={passo.desafio} onResolvido={onFeito} />
          )}
        </div>
      </div>
    </section>
  )
}
