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
  const [ativa, setAtiva] = useState('torre')
  const { pecas: feitas } = useProgresso()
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
          className="flex min-h-14 w-full flex-col items-center justify-end rounded-xl px-1 pt-1 pb-2 font-semibold hover:bg-black/5 aria-[current]:bg-casa aria-[current]:text-[#10160b]"
        >
          <span className="text-[2.9rem]">
            <Peca tipo={l.peca} cor="w" />
          </span>
          {l.nome}
          <span className="text-sm font-medium">{feita ? 'Concluída' : 'A fazer'}</span>
        </button>
      </li>
    )
  }

  const cabeca = (
    <div className="flex items-start gap-5">
      <span className="hidden shrink-0 rounded-2xl bg-casa p-2 text-8xl sm:block">
        <Peca tipo={licao.peca} cor="w" />
      </span>
      <div className="min-w-0">
        <h3 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
          {licao.nome}
        </h3>
        {'frase' in licao ? (
          <>
            <p className="mt-2 text-xl leading-snug">{maiuscula(licao.frase.split(': ')[1])}</p>
            <p className="mt-3">
              <strong>{licao.valor}.</strong> {licao.explicacaoValor}
            </p>
          </>
        ) : (
          licao.frases.map((f) => (
            <p key={f} className="mt-2">
              <Texto>{f}</Texto>
            </p>
          ))
        )}
      </div>
    </div>
  )
  const acoes = (
    <button type="button" className={`botao ${feitas.includes(ativa) ? 'botao-verde' : 'acao'}`} onClick={() => abrir(proxima.id)}>
      Próxima: {proxima.nome}
    </button>
  )

  return (
    <section id="pecas" className="faixa faixa-creme" aria-labelledby="t-pecas">
      <div className="miolo">
        <h2 id="t-pecas">Aprenda as peças</h2>
        <p className="mt-4 max-w-[62ch]">
          Escolha uma peça e toque nela no tabuleiro: todas as casas (os quadrados) que ela alcança se acendem. Os pontos dizem quanto cada
          peça vale em uma troca.
        </p>
        <div className="mt-6 mb-10 grid gap-x-8 gap-y-4 min-[56rem]:grid-cols-[2fr_1fr]">
          <div>
            <p className="mb-1 font-semibold">As seis peças</p>
            <ul className="grid grid-cols-3 gap-1 sm:grid-cols-6">{PECAS_LICOES.map(ficha)}</ul>
          </div>
          <div>
            <p className="mb-1 font-semibold">Três lances especiais</p>
            <ul className="grid grid-cols-3 gap-1">{ESPECIAIS.map(ficha)}</ul>
          </div>
        </div>
        {'fen' in licao ? (
          <Coleta
            key={licao.id}
            licao={licao}
            topo={
              <>
                {cabeca}
                <p className="mt-4 border-t border-creme-borda pt-4">
                  <strong>Dica:</strong> {licao.dica}
                </p>
              </>
            }
            acoes={acoes}
            onConcluir={() => concluir('pecas', licao.id)}
          />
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
