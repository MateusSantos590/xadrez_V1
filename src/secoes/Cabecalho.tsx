import { useState } from 'react'
import { Peca } from '../componentes/Peca'
import { resumo, useProgresso } from '../estado/progresso'

const LINKS = [
  ['#jogar', 'Jogar'],
  ['#pecas', 'Aprender as peças'],
  ['#licoes', 'Lições'],
  ['#exercicios', 'Exercícios'],
  ['#dicas', 'Dicas'],
]

export function Cabecalho() {
  const [aberto, setAberto] = useState(false)
  const { feitas, total, porcento } = resumo(useProgresso())
  return (
    <header
      className="sticky top-0 z-40 bg-fundo-escuro shadow-lg shadow-black/20"
      onKeyDown={(e) => e.key === 'Escape' && setAberto(false)}
    >
      <div className="px-[max(1rem,4vw)]">
      <div className="miolo flex h-16 items-center gap-2">
        <a href="#inicio" className="mr-auto flex min-h-11 items-center gap-2 text-xl font-extrabold tracking-tight text-texto">
          <span className="grid size-10 place-items-center rounded-lg bg-casa text-[2.1rem]">
            <Peca tipo="n" cor="w" />
          </span>
          Xadrez Fácil
        </a>
        <nav aria-label="Principal" className="hidden min-[60rem]:block">
          <ul className="flex">
            {LINKS.map(([href, nome]) => (
              <li key={href}>
                <a
                  href={href}
                  className="flex min-h-11 items-center rounded-lg px-3 font-medium text-texto-suave hover:bg-white/10 hover:text-texto"
                >
                  {nome}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#jogar" className="botao botao-verde ml-2 max-[25rem]:hidden" onClick={() => setAberto(false)}>
          Jogar agora
        </a>
        <button
          type="button"
          className="botao botao-claro min-[60rem]:hidden"
          aria-expanded={aberto}
          aria-controls="menu"
          onClick={() => setAberto(!aberto)}
        >
          {aberto ? 'Fechar' : 'Menu'}
        </button>
      </div>
      </div>
      <nav id="menu" aria-label="Menu" hidden={!aberto} className="border-t border-white/10 min-[60rem]:hidden">
        <ul className="px-2 py-2">
          {LINKS.map(([href, nome]) => (
            <li key={href}>
              <a
                href={href}
                onClick={() => setAberto(false)}
                className="flex min-h-12 items-center rounded-lg px-3 text-lg font-medium text-texto hover:bg-white/10"
              >
                {nome}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div
        className="h-1 bg-black/40"
        role="progressbar"
        aria-label="Seu progresso no site"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={porcento}
        aria-valuetext={`${feitas} de ${total} atividades`}
      >
        <div
          className="h-full origin-left bg-verde transition-transform duration-500"
          style={{ transform: `scaleX(${feitas / total})` }}
        />
      </div>
    </header>
  )
}
