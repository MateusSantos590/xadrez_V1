import { ChessKnight, ChessPawn, GraduationCap, Lightbulb, Puzzle, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Barra } from '../componentes/Mesa'
import { Marca } from '../componentes/Passeio'
import { resumo, useProgresso } from '../estado/progresso'
import { alternarSom, useSom } from '../estado/som'

/** `curto` aparece nas abas do celular e no menu estreito. */
const LINKS = [
  { id: 'jogar', nome: 'Jogar', curto: 'Jogar', icone: <ChessPawn className="icone text-verde" aria-hidden /> },
  { id: 'pecas', nome: 'Aprender as peças', curto: 'Peças', icone: <ChessKnight className="icone text-creme" aria-hidden /> },
  { id: 'licoes', nome: 'Lições', curto: 'Lições', icone: <GraduationCap className="icone text-azul" aria-hidden /> },
  { id: 'exercicios', nome: 'Exercícios', curto: 'Exercícios', icone: <Puzzle className="icone text-laranja" aria-hidden /> },
  { id: 'dicas', nome: 'Dicas', curto: 'Dicas', icone: <Lightbulb className="icone text-amarelo" aria-hidden /> },
]

/** Seção que cruza o meio da tela agora. */
function useSecaoAtual() {
  const [atual, setAtual] = useState('')
  useEffect(() => {
    const olho = new IntersectionObserver(
      (vistas) => vistas.forEach((v) => setAtual((a) => (v.isIntersecting ? v.target.id : a === v.target.id ? '' : a))),
      { rootMargin: '-45% 0px -50%' },
    )
    LINKS.forEach(({ id }) => olho.observe(document.getElementById(id)!))
    return () => olho.disconnect()
  }, [])
  return atual
}

export function Cabecalho() {
  const { feitas, total } = resumo(useProgresso())
  const som = useSom()
  const atual = useSecaoAtual()
  return (
    <header className="lateral">
      <a href="#inicio" className="marca">
        <Marca />
        Xadrez Fácil
      </a>
      <nav aria-label="Principal" className="menu">
        <ul>
          {LINKS.map(({ id, nome, curto, icone }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={atual === id ? 'true' : undefined}>
                {icone}
                <span className="curto">{curto}</span>
                <span className="longo">{nome}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#jogar" className="botao botao-verde convite">
        Jogar agora
      </a>
      <div className="andamento">
        <p className="mb-2">
          {feitas} de {total} atividades
        </p>
        <Barra feitas={feitas} total={total} rotulo="Seu progresso no site" />
      </div>
      <button
        type="button"
        className="botao botao-liso som text-texto-suave hover:bg-painel!"
        title={som ? 'Desligar os sons' : 'Ligar os sons'}
        onClick={alternarSom}
      >
        {som ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
        <span className="rotulo">{som ? 'Som ligado' : 'Som desligado'}</span>
      </button>
      <a
        href="#jogar"
        className="botao botao-verde whitespace-nowrap max-[64rem]:px-3.5! max-[64rem]:text-[0.9375rem]! min-[64rem]:hidden"
      >
        <span>
          Jogar <span className="max-[22rem]:sr-only">agora</span>
        </span>
      </a>
    </header>
  )
}
