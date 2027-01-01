import { Check, ChevronDown } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { Peca } from '../componentes/Peca'
import { Retrato } from '../componentes/Retrato'
import { TEMAS } from '../dados/exercicios'
import { LICOES } from '../dados/licoes'
import { NIVEL, ehNivel, numeroDe } from '../dados/niveis'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { CAMINHO, proximaAtividade, useProgresso, type Etapa, type Progresso } from '../estado/progresso'
import { MENU } from './abas'
import { ICONE_DO_TEMA } from './temas'

type Parada = { id: string; nome: string; texto: string; endereco: string; figura: ReactNode; feitas: number; total: number }

const COR: Record<Etapa['secao'], string> = {
  pecas: 'var(--color-creme)',
  licoes: 'var(--color-azul)',
  jogar: 'var(--color-verde)',
  exercicios: 'var(--color-laranja)',
}
/** Quanto cada parada sai para o lado, em passos. É o desenho da curva. */
const DESVIO = [0, 1, 2, 2, 1, 0, 0, 1]

/** Nos exercícios a parada é o tema inteiro; no resto, cada atividade é uma parada. */
function paradasDe(etapa: Etapa, p: Progresso): Parada[] {
  if (etapa.secao === 'exercicios')
    return TEMAS.map((t) => ({
      id: t.id,
      nome: t.nome,
      texto: t.frase,
      endereco: `#exercicios/${(t.exercicios.find((e) => !p.exercicios.includes(e.id)) ?? t.exercicios[0]).id}`,
      figura: ICONE_DO_TEMA[t.id],
      feitas: t.exercicios.filter((e) => p.exercicios.includes(e.id)).length,
      total: t.exercicios.length,
    }))
  return etapa.itens.map(({ id, nome }, n) => {
    if (etapa.secao === 'jogar' && ehNivel(id))
      return {
        id,
        nome,
        texto: `Nível ${numeroDe(id)}, ${NIVEL[id].grupo.toLowerCase()}`,
        endereco: `#jogar/${id}`,
        figura: <Retrato quem={id} />,
        feitas: Number(!!p.coroas[id]),
        total: 1,
      }
    const peca = etapa.secao === 'pecas' && [...PECAS_LICOES, ...ESPECIAIS].find((l) => l.id === id)
    return {
      id,
      nome,
      texto: peca
        ? 'frase' in peca
          ? peca.frase.split(': ')[1].replace(/^./, (c) => c.toUpperCase())
          : peca.resumo
        : etapa.secao === 'licoes'
          ? LICOES[n].resumo
          : 'Comece pelo Peãozinho',
      endereco: etapa.secao === 'jogar' ? '#jogar' : `#${etapa.secao}/${id}`,
      figura: peca ? <Peca tipo={peca.peca} cor="w" /> : etapa.secao === 'licoes' ? n + 1 : <Retrato quem="peao" />,
      feitas: Number(p[etapa.tipo].includes(id)),
      total: 1,
    }
  })
}

/** O caminho inteiro, em etapas que abrem e fecham. A da vez já vem aberta. Tudo pode ser tocado, em qualquer ordem. */
export function Caminho() {
  const progresso = useProgresso()
  const proxima = proximaAtividade(progresso)
  const daVez = proxima && CAMINHO.find((e) => e.secao === proxima.secao && e.itens.some((x) => x.id === proxima.id))
  return (
    <div className="caminho">
      {CAMINHO.map((etapa) => {
        const feitas = etapa.itens.filter((x) => progresso[etapa.tipo].includes(x.id)).length
        const total = etapa.itens.length
        const paradas = paradasDe(etapa, progresso)
        const atual = etapa === daVez ? paradas.find((x) => x.endereco === proxima!.endereco) : undefined
        return (
          // A chave refaz a etapa quando ela passa a ser (ou deixa de ser) a da vez: aí abre ou fecha sozinha.
          <details
            key={`${etapa.nome}-${etapa === daVez}`}
            className="etapa"
            open={etapa === daVez}
            style={{ '--cor': COR[etapa.secao] } as CSSProperties}
          >
            <summary>
              <span className="emblema">{feitas === total ? <Check aria-hidden /> : MENU[etapa.secao].icone}</span>
              <span className="min-w-0">
                <h2>{etapa.nome}</h2>
                <span>{etapa.texto}</span>
              </span>
              <span className="conta">
                {feitas} de {total}
              </span>
              <ChevronDown aria-hidden />
            </summary>
            <ol>
              {paradas.map((x, n) => {
                const feita = x.feitas === x.total
                const antes = paradas[n - 1] as Parada | undefined
                return (
                  <li key={x.id} style={{ '--x': DESVIO[n] } as CSSProperties}>
                    {antes && (
                      <svg
                        viewBox="0 0 2 1"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="trecho"
                        data-feito={antes.feitas === antes.total || undefined}
                      >
                        <path d={`M${DESVIO[n - 1]} 0C${DESVIO[n - 1]} .5 ${DESVIO[n]} .5 ${DESVIO[n]} 1`} />
                      </svg>
                    )}
                    <a href={x.endereco} className="parada" data-feita={feita || undefined} data-atual={x === atual || undefined}>
                      <span className="casa-do-caminho">
                        {x.figura}
                        {feita && (
                          <span className="selo-feita">
                            <Check aria-hidden />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="nome">{x.nome}</span>
                        {x === atual && <span className="agora">Agora</span>}
                        <span className="sr-only">{feita ? ' Concluída.' : ''}</span>
                        <span className="texto">{x.total > 1 ? `${x.feitas} de ${x.total} resolvidos` : x.texto}</span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
          </details>
        )
      })}
    </div>
  )
}
