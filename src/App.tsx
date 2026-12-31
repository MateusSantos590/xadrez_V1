import { CartaoGlossario } from './componentes/Texto'
import { Cabecalho } from './secoes/Cabecalho'
import { Dicas } from './secoes/Dicas'
import { Exercicios } from './secoes/Exercicios'
import { Hero } from './secoes/Hero'
import { Jogar } from './secoes/Jogar'
import { Licoes } from './secoes/Licoes'
import { Pecas } from './secoes/Pecas'
import { Rodape } from './secoes/Rodape'

export function App() {
  return (
    <>
      <a
        href="#conteudo"
        className="botao botao-verde sr-only! focus:not-sr-only! focus:fixed! focus:top-3 focus:left-3 focus:z-50"
      >
        Pular para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo">
        <Hero />
        <Jogar />
        <Pecas />
        <Licoes />
        <Exercicios />
        <Dicas />
      </main>
      <Rodape />
      <CartaoGlossario />
    </>
  )
}
