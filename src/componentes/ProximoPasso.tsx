import { ArrowRight } from 'lucide-react'
import { proximaAtividade, useProgresso } from '../estado/progresso'

/** Fim de uma etapa: leva ao que vem depois no caminho, ou à partida quando o caminho acabou. */
export function ProximoPasso() {
  const proxima = proximaAtividade(useProgresso())
  return (
    <a href={`#${proxima?.secao ?? 'jogar'}`} className="botao botao-verde">
      {proxima ? `Próximo passo: ${proxima.nome}` : 'Jogar uma partida'}
      <ArrowRight aria-hidden />
    </a>
  )
}
