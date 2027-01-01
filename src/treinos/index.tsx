import { ABERTURAS, FINAIS } from '../dados/praticas'
import { Abertura } from './Abertura'
import { UmExercicio } from './Exercicio'
import { Final } from './Final'
import { Misturado } from './Misturado'
import { Revisao } from './Revisao'

/** Tudo o que se resolve no tabuleiro dentro da aba Exercícios. Traz junto o banco de posições, e por isso vem à parte. */
export default function Treinos({ tarefa }: { tarefa: string }) {
  if (tarefa === 'revisao') return <Revisao />
  if (tarefa === 'treino') return <Misturado />
  if (ABERTURAS.some((a) => a.id === tarefa)) return <Abertura key={tarefa} id={tarefa} />
  if (FINAIS.some((f) => f.id === tarefa)) return <Final key={tarefa} id={tarefa} />
  return <UmExercicio key={tarefa} id={tarefa} />
}
