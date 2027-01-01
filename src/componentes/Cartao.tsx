import { ArrowRight, Check, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Uma atividade na lista de uma aba: figura, nome, uma linha de explicação e em que pé ela está.
 * `atual` é a sugestão da vez, e só ela ganha o verde. Nenhuma fica trancada.
 */
export function Cartao({
  endereco,
  figura,
  nome,
  texto,
  detalhe,
  feita = false,
  atual = false,
}: {
  endereco: string
  figura: ReactNode
  nome: string
  texto: string
  detalhe?: ReactNode
  feita?: boolean
  /** O que fazer com a atividade da vez: "Começar" ou "Continuar". */
  atual?: string | false
}) {
  return (
    <a href={endereco} className="cartao" data-atual={atual ? '' : undefined} data-feita={feita || undefined}>
      <span className="figura">{figura}</span>
      <span className="dizeres">
        <span className="nome">{nome}</span>
        <span className="sr-only">{feita ? ' Concluída. ' : ' A fazer. '}</span>
        <span className="texto">{texto}</span>
        {detalhe && <span className="detalhe">{detalhe}</span>}
        {atual && (
          <span className="botao botao-verde">
            {atual}
            <ArrowRight aria-hidden />
          </span>
        )}
      </span>
      {feita ? (
        <span className="selo-feita">
          <Check aria-hidden />
        </span>
      ) : (
        !atual && <ChevronRight aria-hidden className="seta" />
      )}
    </a>
  )
}
