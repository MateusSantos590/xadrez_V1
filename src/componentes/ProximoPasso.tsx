import { ArrowRight } from 'lucide-react'
import { trocarTarefa } from '../estado/aba'
import { proximaAtividade, useProgresso } from '../estado/progresso'

/** Fim de uma etapa: leva ao que vem depois no caminho, ou à partida quando o caminho acabou. */
export function ProximoPasso() {
  const proxima = proximaAtividade(useProgresso())
  const endereco = proxima?.endereco ?? '#jogar'
  return (
    <a
      href={endereco}
      className="botao botao-verde"
      onClick={(e) => {
        e.preventDefault()
        trocarTarefa(endereco)
      }}
    >
      {proxima ? `Próximo passo: ${proxima.nome}` : 'Jogar uma partida'}
      <ArrowRight aria-hidden />
    </a>
  )
}
