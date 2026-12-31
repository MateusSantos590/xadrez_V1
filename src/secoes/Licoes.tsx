import { useRef, useState } from 'react'
import { Desafio } from '../componentes/Desafio'
import { Barra, voltarAoTitulo } from '../componentes/Mesa'
import { PassoCasa, PassoSequencia } from '../componentes/Passos'
import { Texto } from '../componentes/Texto'
import { LICOES } from '../dados/licoes'
import { concluir, useProgresso } from '../estado/progresso'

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
    setTerminou(true)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }

  const topo = (
    <>
      <p className="font-medium text-texto-suave">
        Lição {i + 1}: {licao.titulo}. Tela {tela + 1} de {licao.passos.length}
      </p>
      <h3 ref={titulo} tabIndex={-1} className="mt-1 scroll-mt-4 outline-none">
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
        <button type="button" className="botao acao" onClick={() => ir(i, tela - 1)}>
          Voltar
        </button>
      )}
      <button type="button" className={`botao ${liberado ? 'botao-verde' : 'acao'}`} disabled={!liberado} onClick={avancar}>
        {ultima ? 'Concluir lição' : 'Continuar'}
      </button>
    </>
  )
  const comum = { topo, acoes }
  const onFeito = () => setProntas((s) => new Set(s).add(chave))

  return (
    <section id="licoes" className="faixa" aria-labelledby="t-licoes">
      <div className="miolo">
        <h2 id="t-licoes">Lições guiadas, passo a passo</h2>
        <div className="mt-6 max-w-2xl">
          <p className="mb-2 font-medium text-texto">
            {total === LICOES.length ? 'Trilha completa! ' : ''}
            {total} de {LICOES.length} lições concluídas
          </p>
          <Barra feitas={total} total={LICOES.length} rotulo="Progresso nas lições" />
        </div>

        <ol className="mt-6 mb-10 grid grid-cols-6 gap-1 sm:gap-2 min-[56rem]:grid-cols-3">
          {LICOES.map((l, n) => {
            const ok = feitas.includes(l.id)
            return (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => ir(n, 0)}
                  aria-current={n === i ? 'step' : undefined}
                  aria-label={`Lição ${n + 1}: ${l.titulo}${ok ? ', concluída' : ''}`}
                  className="flex w-full items-center gap-3 rounded-xl text-left min-[56rem]:size-full min-[56rem]:p-3 min-[56rem]:hover:bg-white/5 min-[56rem]:aria-[current]:bg-painel"
                >
                  <span className="ficha w-full shrink-0 min-[56rem]:w-auto min-[56rem]:shadow-none!" data-feita={ok || undefined} data-atual={n === i || undefined}>
                    {n + 1}
                  </span>
                  <span className="hidden min-[56rem]:block">
                    <span className="block leading-snug font-semibold text-texto">{l.titulo}</span>
                    <span className="block text-base leading-snug">{ok ? 'Concluída' : l.resumo}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        {terminou ? (
          <div className="balao max-w-3xl p-8!" data-tom="certo">
            <h3 ref={titulo} tabIndex={-1} className="scroll-mt-4 text-inherit! outline-none">
              Lição {i + 1} concluída: {licao.titulo}
            </h3>
            <p className="mt-2">
              {i < LICOES.length - 1
                ? `A próxima é “${LICOES[i + 1].titulo}”: ${LICOES[i + 1].resumo.toLowerCase()}.`
                : 'Você chegou ao fim da trilha. Agora é hora de jogar uma partida inteira.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {i < LICOES.length - 1 ? (
                <button type="button" className="botao botao-escuro" onClick={() => ir(i + 1, 0)}>
                  Ir para a lição {i + 2}
                </button>
              ) : (
                <a href="#jogar" className="botao botao-escuro">
                  Jogar uma partida
                </a>
              )}
              <a href="#exercicios" className="botao underline underline-offset-4">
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
    </section>
  )
}
