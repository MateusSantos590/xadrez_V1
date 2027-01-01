import { BookOpen, Check, ChevronDown, Flag } from 'lucide-react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { Peca } from '../componentes/Peca'
import { Retrato } from '../componentes/Retrato'
import { LICOES } from '../dados/licoes'
import { NIVEL, ehNivel, numeroDe } from '../dados/niveis'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { ABERTURAS, FINAIS } from '../dados/praticas'
import { TEMAS } from '../dados/temas'
import {
  CAMINHO,
  aondeIr,
  estaFeita,
  proximaAtividade,
  useProgresso,
  type Etapa,
  type Parada,
  type Progresso,
} from '../estado/progresso'
import { MENU } from './abas'
import { IconeDoTema } from './temas'

const COR: Record<Etapa['secao'], string> = {
  pecas: 'var(--color-creme)',
  licoes: 'var(--color-azul)',
  jogar: 'var(--color-verde)',
  exercicios: 'var(--color-laranja)',
}
/** Quanto cada parada sai para o lado, em passos. É o desenho da curva. */
const DESVIO = [0, 1, 2, 2, 1, 0, 0, 1]

/** O desenho e a linha de explicação de cada parada. */
function mostrar(x: Parada, p: Progresso): { figura: ReactNode; texto: string } {
  switch (x.tipo) {
    case 'jogos':
      if (!ehNivel(x.id)) return { figura: <Retrato quem="peao" />, texto: 'Comece pelo Peãozinho' }
      return { figura: <Retrato quem={x.id} />, texto: `Nível ${numeroDe(x.id)}, ${NIVEL[x.id].grupo.toLowerCase()}` }
    case 'pecas': {
      const l = [...PECAS_LICOES, ...ESPECIAIS].find((y) => y.id === x.id)!
      const texto = 'frase' in l ? l.frase.split(': ')[1].replace(/^./, (c) => c.toUpperCase()) : l.resumo
      return { figura: <Peca tipo={l.peca} cor="w" />, texto }
    }
    case 'licoes': {
      const n = LICOES.findIndex((l) => l.id === x.id)
      return { figura: n + 1, texto: LICOES[n].resumo }
    }
    case 'aberturas':
    case 'finais': {
      const a = ABERTURAS.find((y) => y.id === x.id)
      if (!a) return { figura: <Flag className="icone" aria-hidden />, texto: FINAIS.find((y) => y.id === x.id)!.frase }
      const texto = a.contra ? `Com as pretas, quando vier ${a.contra}` : 'Com as brancas'
      return { figura: <BookOpen className="icone" aria-hidden />, texto }
    }
    case 'exercicios': {
      const t = TEMAS.find((y) => x.endereco.endsWith(`/${y.id}`))!
      const feitos = x.ids.filter((id) => p.exercicios.includes(id)).length
      return { figura: <IconeDoTema id={t.id} />, texto: feitos ? `${feitos} de ${x.ids.length} resolvidos` : t.frase }
    }
  }
}

/** O caminho inteiro, em etapas que abrem e fecham. A da vez já vem aberta. Tudo pode ser tocado, em qualquer ordem. */
export function Caminho() {
  const progresso = useProgresso()
  const proxima = proximaAtividade(progresso)
  return (
    <div className="caminho">
      {CAMINHO.map((etapa) => {
        const daVez = proxima?.etapa === etapa
        return (
          // A chave refaz a etapa quando ela passa a ser (ou deixa de ser) a da vez: aí abre ou fecha sozinha.
          <UmaEtapa
            key={`${etapa.nome}-${daVez}`}
            etapa={etapa}
            progresso={progresso}
            atual={daVez ? proxima?.id : undefined}
            daVez={daVez}
          />
        )
      })}
    </div>
  )
}

function UmaEtapa({
  etapa,
  progresso,
  atual: idAtual,
  daVez,
}: {
  etapa: Etapa
  progresso: Progresso
  atual?: string
  daVez: boolean
}) {
  // As paradas de uma etapa fechada só entram na página quando alguém a abre: são centenas de elementos a menos.
  const [abriu, setAbriu] = useState(daVez)
  const feitas = etapa.itens.filter((x) => estaFeita(progresso, x)).length
  const total = etapa.itens.length
  return (
    <details
      className="etapa"
      open={daVez}
      onToggle={(e) => e.currentTarget.open && setAbriu(true)}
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
      {abriu && (
        <ol>
          {etapa.itens.map((x, n) => {
            const feita = estaFeita(progresso, x)
            const atual = idAtual === x.id
            const { figura, texto } = mostrar(x, progresso)
            return (
              <li key={x.id} style={{ '--x': DESVIO[n] } as CSSProperties}>
                {n > 0 && (
                  <svg
                    viewBox="0 0 2 1"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="trecho"
                    data-feito={estaFeita(progresso, etapa.itens[n - 1]) || undefined}
                  >
                    <path d={`M${DESVIO[n - 1]} 0C${DESVIO[n - 1]} .5 ${DESVIO[n]} .5 ${DESVIO[n]} 1`} />
                  </svg>
                )}
                <a
                  href={aondeIr(progresso, x)}
                  className="parada"
                  data-feita={feita || undefined}
                  data-atual={atual || undefined}
                >
                  <span className="casa-do-caminho">
                    {figura}
                    {feita && (
                      <span className="selo-feita">
                        <Check aria-hidden />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="nome">{x.nome}</span>
                    {atual && <span className="agora">Agora</span>}
                    <span className="sr-only">{feita ? ' Concluída.' : ''}</span>
                    <span className="texto">{texto}</span>
                  </span>
                </a>
              </li>
            )
          })}
        </ol>
      )}
    </details>
  )
}
