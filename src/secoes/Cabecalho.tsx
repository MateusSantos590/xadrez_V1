import { Menu, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Marca } from '../componentes/Passeio'
import { resumo, useProgresso } from '../estado/progresso'
import { alternarSom, useSom } from '../estado/som'

const LINKS = [
  ['jogar', 'Jogar'],
  ['pecas', 'Aprender as peças'],
  ['licoes', 'Lições'],
  ['exercicios', 'Exercícios'],
  ['dicas', 'Dicas'],
]

/** Seção que cruza o meio da tela agora. */
function useSecaoAtual() {
  const [atual, setAtual] = useState('')
  useEffect(() => {
    const olho = new IntersectionObserver(
      (vistas) => vistas.forEach((v) => setAtual((a) => (v.isIntersecting ? v.target.id : a === v.target.id ? '' : a))),
      { rootMargin: '-45% 0px -50%' },
    )
    LINKS.forEach(([id]) => olho.observe(document.getElementById(id)!))
    return () => olho.disconnect()
  }, [])
  return atual
}

export function Cabecalho() {
  const [aberto, setAberto] = useState(false)
  const { feitas, total, porcento } = resumo(useProgresso())
  const som = useSom()
  const atual = useSecaoAtual()
  return (
    <header className="sticky top-0 z-40 bg-fundo-escuro" onKeyDown={(e) => e.key === 'Escape' && setAberto(false)}>
      <div className="px-[max(1rem,4vw)]">
        <div className="miolo flex h-16 items-center gap-2">
          <a
            href="#inicio"
            className="mr-auto flex min-h-11 items-center gap-2.5 font-titulo text-xl font-extrabold tracking-tight whitespace-nowrap text-texto sm:text-2xl"
          >
            <Marca />
            Xadrez Fácil
          </a>
          <nav aria-label="Principal" className="hidden min-[64rem]:block">
            <ul className="flex">
              {LINKS.map(([id, nome]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={atual === id ? 'true' : undefined}
                    className="relative flex min-h-11 items-center rounded-item px-3 font-medium text-texto-suave after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-amarelo after:transition-transform hover:text-texto aria-[current]:text-texto aria-[current]:after:scale-x-100"
                  >
                    {nome}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            className="botao botao-icone bg-transparent! text-texto-suave hover:bg-white/10!"
            aria-pressed={som}
            aria-label="Sons do tabuleiro"
            title={som ? 'Desligar os sons' : 'Ligar os sons'}
            onClick={alternarSom}
          >
            {som ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
          </button>
          <a href="#jogar" className="botao botao-verde max-[30rem]:hidden" onClick={() => setAberto(false)}>
            Jogar agora
          </a>
          <button
            type="button"
            className="botao botao-icone bg-white/10 text-texto min-[64rem]:hidden"
            aria-expanded={aberto}
            aria-controls="menu"
            aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setAberto(!aberto)}
          >
            {aberto ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      <nav id="menu" aria-label="Menu" hidden={!aberto} className="border-t border-white/10 min-[64rem]:hidden">
        <ul className="px-[max(0.5rem,calc(4vw-0.75rem))] py-2">
          {LINKS.map(([id, nome]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={() => setAberto(false)}
                className="flex min-h-13 items-center rounded-item px-3 font-titulo text-xl font-semibold text-texto hover:bg-white/10"
              >
                {nome}
              </a>
            </li>
          ))}
        </ul>
        <div className="px-[max(1rem,4vw)] pb-5 min-[30rem]:hidden">
          <a href="#jogar" className="botao botao-verde botao-grande w-full" onClick={() => setAberto(false)}>
            Jogar agora
          </a>
        </div>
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
