import { memo, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { Tintas } from './componentes/Miniatura'
import { CartaoGlossario } from './componentes/Texto'
import { ABAS, emFoco, irAoTitulo, useLugar, type Aba } from './estado/aba'
import { useVersaoDaPartida } from './estado/partida'
import { useProgresso } from './estado/progresso'
import { useTelasProntas } from './estado/prontas'
import { MENU } from './secoes/abas'
import { Cabecalho } from './secoes/Cabecalho'
import { Dicas } from './secoes/Dicas'
import { Exercicios } from './secoes/Exercicios'
import { Inicio } from './secoes/Inicio'
import { Jogar } from './secoes/Jogar'
import { Licoes } from './secoes/Licoes'
import { Pecas } from './secoes/Pecas'
import { Rodape } from './secoes/Rodape'

/** A tarefa vem daqui, lida uma vez só: se cada tela lesse o endereço, a antiga tentaria abrir a tarefa da nova. */
const TELAS: Record<Aba, ComponentType<{ tarefa: string | null }>> = {
  inicio: memo(Inicio),
  jogar: memo(Jogar),
  pecas: memo(Pecas),
  licoes: memo(Licoes),
  exercicios: memo(Exercicios),
  dicas: memo(Dicas),
}
const TITULO_DO_INICIO = typeof document === 'undefined' ? '' : document.title

export function App() {
  const lugar = useLugar()
  const { aba, tarefa } = lugar
  // Dentro de uma tarefa, menu e rodapé saem: ficam o tabuleiro, o pedido e o botão.
  const foco = emFoco(lugar)
  const partida = useVersaoDaPartida()
  const principal = useRef<HTMLElement>(null)
  // A partida continua viva ao trocar de aba: depois da primeira visita, a tela dela só fica escondida.
  const [jogou, setJogou] = useState(aba === 'jogar')
  if (aba === 'jogar' && !jogou) setJogou(true)

  useLayoutEffect(() => void document.documentElement.toggleAttribute('data-foco', foco), [foco])

  // O título da tela nova entra pelo lado em que a aba dela está no menu. A variável fica no próprio título: em um
  // elemento de cima, ela faria o navegador recalcular o estilo da página inteira.
  const abaAnterior = useRef(aba)
  useLayoutEffect(() => {
    const rumo = Math.sign(ABAS.indexOf(aba) - ABAS.indexOf(abaAnterior.current))
    abaAnterior.current = aba
    if (rumo) document.getElementById(`t-${aba}`)?.parentElement?.style.setProperty('--rumo', String(rumo))
  }, [aba])

  const anterior = useRef(aba + tarefa)
  useLayoutEffect(() => {
    document.title = aba === 'inicio' ? TITULO_DO_INICIO : `${MENU[aba].nome} | Xadrez Fácil`
    if (anterior.current === aba + tarefa) return
    anterior.current = aba + tarefa
    irAoTitulo(aba)
  }, [aba, tarefa])

  const prontas = useTelasProntas(lugar, foco, useProgresso())
  const abertas = ABAS.filter((id) => id === aba || (id === 'jogar' && jogou) || prontas.includes(id))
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
      {!foco && <Cabecalho />}
      <main id="conteudo" ref={principal} tabIndex={-1} className="outline-none">
        {abertas.map((id) => {
          const Tela = TELAS[id]
          const cheia = foco && id === aba
          return (
            <section
              key={id === 'jogar' ? `jogar-${partida}` : id}
              id={id}
              className={`tela ${cheia ? 'foco' : 'faixa'}`}
              aria-labelledby={`t-${id}`}
              hidden={id !== aba}
            >
              <Tela tarefa={id === aba ? tarefa : null} />
            </section>
          )
        })}
      </main>
      {!foco && <Rodape />}
      <CartaoGlossario />
      <Tintas />
    </>
  )
}
