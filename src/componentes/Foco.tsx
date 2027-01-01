import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { saidaDe, trocarTarefa, type Aba } from '../estado/aba'
import { BotaoDeSom } from './Som'

/** Um pedaço da barra: uma peça, uma tela da lição, um exercício do tema. Com endereço, dá para tocar nele. */
export type Parte = { nome: string; feita: boolean; atual: boolean; endereco?: string }

/** Barra do modo foco, no lugar do menu: sair, onde estou e o som. */
export function BarraFoco({ aba, children }: { aba: Aba; children: ReactNode }) {
  return (
    <div className="foco-topo">
      <a href={saidaDe(aba)} className="botao botao-liso sair" title="Sair">
        <X aria-hidden />
        <span className="sr-only">Sair</span>
      </a>
      {children}
      <BotaoDeSom />
    </div>
  )
}

/** Quantas partes existem, quais já foram feitas e em qual a pessoa está. */
export function Andamento({ texto, partes }: { texto: string; partes: Parte[] }) {
  return (
    <div className="andar">
      <p>{texto}</p>
      <ol>
        {partes.map((p, n) => {
          const estado = { 'data-feita': p.feita || undefined, 'data-atual': p.atual || undefined }
          return (
            <li key={n}>
              {p.endereco ? (
                <a
                  href={p.endereco}
                  title={p.nome}
                  aria-label={`${p.nome}${p.feita ? ', feita' : ''}`}
                  aria-current={p.atual ? 'step' : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    trocarTarefa(p.endereco!)
                  }}
                  {...estado}
                />
              ) : (
                <span {...estado} />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
