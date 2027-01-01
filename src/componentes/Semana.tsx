import { Check } from 'lucide-react'
import { ultimosDias, useProgresso } from '../estado/progresso'

/**
 * Os dias praticados na última semana, a partir do primeiro. Não conta sequência nem mostra os dias de antes:
 * quem começou hoje ou passou um tempo fora não encontra uma fileira de dias vazios.
 */
export function Semana() {
  const semana = ultimosDias(useProgresso())
  const primeiro = semana.findIndex((d) => d.praticou)
  const dias = primeiro < 0 ? [] : semana.slice(primeiro)
  const hoje = semana[6].praticou
  return (
    <div className="semana">
      {dias.length > 1 && (
        <ol aria-hidden="true">
          {dias.map((d) => (
            <li key={d.dia} data-praticou={d.praticou || undefined} data-hoje={d === semana[6] || undefined}>
              <span>{d.praticou && <Check />}</span>
              {d === semana[6] ? 'hoje' : d.nome.slice(0, 3)}
            </li>
          ))}
        </ol>
      )}
      <p>
        {hoje ? 'Hoje já conta. Pode parar por aqui ou fazer mais uma.' : 'Uma atividade já vale o dia.'}
        {dias.length > 1 && (
          <span className="sr-only"> Você praticou em {dias.filter((d) => d.praticou).length} dos últimos 7 dias.</span>
        )}
      </p>
    </div>
  )
}
