import { ArrowRight, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import { Coleta } from '../componentes/Coleta'
import { Desafio } from '../componentes/Desafio'
import { Cabeca, voltarAoTitulo } from '../componentes/Mesa'
import { Peca } from '../componentes/Peca'
import { Texto } from '../componentes/Texto'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { useAoAbrir } from '../estado/aba'
import { concluir, useProgresso } from '../estado/progresso'
import { maiuscula } from '../xadrez/regras'
import { MENU } from './abas'

const TODAS = [...PECAS_LICOES, ...ESPECIAIS]

export function Pecas() {
  const { pecas: feitas } = useProgresso()
  const [ativa, setAtiva] = useState(() => (TODAS.find((l) => !feitas.includes(l.id)) ?? TODAS[0]).id)
  const titulo = useRef<HTMLHeadingElement>(null)
  const i = TODAS.findIndex((l) => l.id === ativa)
  const licao = TODAS[i]
  const proxima = TODAS[(i + 1) % TODAS.length]

  // Quem volta para a aba com a peça já aprendida encontra a próxima por aprender.
  useAoAbrir('pecas', () => {
    const falta = TODAS.find((l) => !feitas.includes(l.id))
    if (falta && feitas.includes(ativa)) setAtiva(falta.id)
  })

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
          className="relative flex min-h-14 w-full flex-col items-center rounded-item px-0.5 pt-1.5 pb-2 bg-fundo-escuro font-titulo text-[0.9375rem] leading-tight font-bold whitespace-nowrap max-sm:text-[0.75rem] text-texto transition-colors hover:bg-painel aria-[current]:bg-painel aria-[current]:shadow-[inset_0_0_0_3px_var(--color-verde)]"
        >
          <span className="text-[3rem] max-sm:text-[2.3rem]">
            <Peca tipo={l.peca} cor="w" />
          </span>
          {l.nome}
          <span className="sr-only">{feita ? ' Concluída' : ' A fazer'}</span>
          {feita && (
            <span className="absolute top-1 right-1 grid size-6 max-sm:size-4 place-items-center rounded-full bg-verde text-verde-tinta">
              <Check aria-hidden className="size-4 max-sm:size-3" strokeWidth={3} />
            </span>
          )}
        </button>
      </li>
    )
  }

  const cabeca = (
    <>
      <div className="flex items-center gap-5">
        <span className="shrink-0 rounded-item bg-casa p-1.5 text-[4rem] max-sm:hidden">
          <Peca tipo={licao.peca} cor="w" />
        </span>
        <div className="min-w-0">
          <h2 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
            {licao.nome}
          </h2>
          {'frase' in licao && <p className="mt-1 text-lg leading-snug">{maiuscula(licao.frase.split(': ')[1])}</p>}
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
  const acoes =
    feitas.length === TODAS.length ? (
      <a href="#licoes" className="botao botao-verde">
        Ir para as lições
        <ArrowRight aria-hidden />
      </a>
    ) : (
      <button type="button" className={`botao ${feitas.includes(ativa) ? 'botao-verde' : ''}`} onClick={() => abrir(proxima.id)}>
        Próxima: {proxima.nome}
        <ArrowRight aria-hidden />
      </button>
    )

  return (
    <div className="miolo">
      <Cabeca
        id="t-pecas"
        icone={MENU.pecas.icone}
        titulo="Aprenda as peças"
        placar={{ feitas: feitas.length, total: TODAS.length, texto: 'aprendidas', rotulo: 'Peças e lances aprendidos' }}
      >
        Toque em uma peça no tabuleiro e veja as casas (os quadrados) que ela alcança. Os pontos dizem quanto ela vale em uma
        troca.
      </Cabeca>
      <div className="mb-5 grid gap-x-6 gap-y-3 min-[56rem]:grid-cols-[2fr_1fr]">
        <div>
          <p className="mb-1.5 text-base font-medium">As seis peças</p>
          <ul className="grid grid-cols-6 gap-1 sm:gap-2">{PECAS_LICOES.map(ficha)}</ul>
        </div>
        <div>
          <p className="mb-1.5 text-base font-medium">Três lances especiais</p>
          <ul className="grid grid-cols-3 gap-1.5 sm:gap-2">{ESPECIAIS.map(ficha)}</ul>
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
  )
}
