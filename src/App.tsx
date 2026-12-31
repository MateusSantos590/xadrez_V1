import { useEffect, useRef, useState, type ComponentType } from 'react'
import { CartaoGlossario } from './componentes/Texto'
import { ABAS, useAba, type Aba } from './estado/aba'
import { MENU } from './secoes/abas'
import { Cabecalho } from './secoes/Cabecalho'
import { Dicas } from './secoes/Dicas'
import { Exercicios } from './secoes/Exercicios'
import { Inicio } from './secoes/Inicio'
import { Jogar } from './secoes/Jogar'
import { Licoes } from './secoes/Licoes'
import { Pecas } from './secoes/Pecas'
import { Rodape } from './secoes/Rodape'

const TELAS: Record<Aba, ComponentType> = {
  inicio: Inicio,
  jogar: Jogar,
  pecas: Pecas,
  licoes: Licoes,
  exercicios: Exercicios,
  dicas: Dicas,
}
const NOME_DO_SITE = document.title

export function App() {
  const aba = useAba()
  const principal = useRef<HTMLElement>(null)
  // A tela é montada na primeira visita e depois só fica escondida: a partida continua viva ao trocar de aba.
  const [visitadas, setVisitadas] = useState<Aba[]>([aba])
  if (!visitadas.includes(aba)) setVisitadas([...visitadas, aba])

  const anterior = useRef(aba)
  useEffect(() => {
    document.title = aba === 'inicio' ? NOME_DO_SITE : `${MENU[aba].nome} | ${NOME_DO_SITE}`
    if (anterior.current === aba) return
    anterior.current = aba
    window.scrollTo({ top: 0, behavior: 'instant' })
    // Quem usa leitor de tela ou teclado continua a partir do título da tela nova.
    document.getElementById(`t-${aba}`)?.focus({ preventScroll: true })
  }, [aba])

  return (
    <>
      <a
        href="#conteudo"
        className="botao botao-verde sr-only! focus:not-sr-only! focus:fixed! focus:top-3 focus:left-3 focus:z-50"
        onClick={(e) => {
          e.preventDefault() // o endereço guarda a aba aberta
          principal.current?.focus()
        }}
      >
        Pular para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo" ref={principal} tabIndex={-1} className="outline-none">
        {ABAS.filter((id) => visitadas.includes(id)).map((id) => {
          const Tela = TELAS[id]
          return (
            <section key={id} id={id} className="tela faixa" aria-labelledby={`t-${id}`} hidden={id !== aba}>
              <Tela />
            </section>
          )
        })}
      </main>
      <Rodape />
      <CartaoGlossario />
    </>
  )
}
