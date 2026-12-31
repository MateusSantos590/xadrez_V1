import { ArrowRight, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import { Coleta } from '../componentes/Coleta'
import { Desafio } from '../componentes/Desafio'
import { voltarAoTitulo } from '../componentes/Mesa'
import { Peca } from '../componentes/Peca'
import { Texto } from '../componentes/Texto'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { concluir, useProgresso } from '../estado/progresso'
import { maiuscula } from '../xadrez/regras'

const TODAS = [...PECAS_LICOES, ...ESPECIAIS]

export function Pecas() {
  const { pecas: feitas } = useProgresso()
  const [ativa, setAtiva] = useState(() => (feitas.length ? (TODAS.find((l) => !feitas.includes(l.id))?.id ?? 'torre') : 'torre'))
  const titulo = useRef<HTMLHeadingElement>(null)
  const i = TODAS.findIndex((l) => l.id === ativa)
  const licao = TODAS[i]
  const proxima = TODAS[(i + 1) % TODAS.length]

  const abrir = (id: string) => {
    setAtiva(id)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }

  const ficha = (l: (typeof TODAS)[number]) => {
    const feita = feitas.includes(l.id)
    return (
      <li key={l.id} className="min-w-0">
        <button
          type="button"
          onClick={() => abrir(l.id)}
          aria-current={l.id === ativa ? 'true' : undefined}
          className="relative flex min-h-14 w-full flex-col items-center rounded-item px-1 pt-2 pb-2.5 font-titulo text-[1.0625rem] font-semibold transition-colors hover:bg-black/6 aria-[current]:bg-casa aria-[current]:text-verde-tinta"
        >
          <span className="text-[3.2rem]">
            <Peca tipo={l.peca} cor="w" />
          </span>
          {l.nome}
          <span className="sr-only">{feita ? ' Concluída' : ' A fazer'}</span>
          {feita && (
            <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-tinta text-creme-claro">
              <Check aria-hidden className="size-4" strokeWidth={3} />
            </span>
          )}
        </button>
      </li>
    )
  }

  const cabeca = (
    <>
      <div className="flex items-center gap-5">
        <span className="shrink-0 rounded-item bg-casa p-1.5 text-[4.5rem] max-sm:hidden">
          <Peca tipo={licao.peca} cor="w" />
        </span>
        <div className="min-w-0">
          <h3 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
            {licao.nome}
          </h3>
          {'frase' in licao && <p className="mt-1.5 text-xl leading-snug">{maiuscula(licao.frase.split(': ')[1])}</p>}
        </div>
      </div>
      {'frase' in licao ? (
        <>
          <p className="mt-5">
            <strong>{licao.valor}.</strong> {licao.explicacaoValor}
          </p>
          <p className="mt-3">{licao.dica}</p>
        </>
      ) : (
        licao.frases.map((f) => (
          <p key={f} className="mt-3 first-of-type:mt-5">
            <Texto>{f}</Texto>
          </p>
        ))
      )}
    </>
  )
  const acoes = (
    <button type="button" className={`botao ${feitas.includes(ativa) ? 'botao-verde' : ''}`} onClick={() => abrir(proxima.id)}>
      Próxima: {proxima.nome}
      <ArrowRight aria-hidden />
    </button>
  )

  return (
    <section id="pecas" className="faixa faixa-creme" aria-labelledby="t-pecas">
      <div className="miolo">
        <h2 id="t-pecas">Aprenda as peças</h2>
        <p className="chamada">
          Escolha uma peça e toque nela no tabuleiro: as casas (os quadrados) que ela alcança se acendem. Os pontos dizem quanto
          ela vale em uma troca.
        </p>
        <div className="mt-9 mb-7 grid gap-x-10 gap-y-5 min-[56rem]:grid-cols-[2fr_1fr]">
          <div>
            <p className="mb-2 font-medium text-tinta-suave">As seis peças</p>
            <ul className="grid grid-cols-3 gap-1 sm:grid-cols-6">{PECAS_LICOES.map(ficha)}</ul>
          </div>
          <div>
            <p className="mb-2 font-medium text-tinta-suave">Três lances especiais</p>
            <ul className="grid grid-cols-3 gap-1">{ESPECIAIS.map(ficha)}</ul>
          </div>
        </div>
        {'fen' in licao ? (
          <Coleta key={licao.id} licao={licao} topo={cabeca} acoes={acoes} onConcluir={() => concluir('pecas', licao.id)} />
        ) : (
          <Desafio
            key={licao.id}
            desafio={licao.desafio}
            topo={cabeca}
            acoes={acoes}
            onResolvido={() => concluir('pecas', licao.id)}
          />
        )}
      </div>
    </section>
  )
}
