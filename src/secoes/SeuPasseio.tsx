import { Festa } from '../componentes/Festa'
import { Passeio } from '../componentes/Passeio'
import { resumo, useProgresso } from '../estado/progresso'

/** O progresso do site desenhado: a cada atividade, o cavalo anda mais um pouco. */
export function SeuPasseio() {
  const { feitas, total } = resumo(useProgresso())
  return (
    <div className="painel passeio-e-conta">
      <div className="relative">
        <Passeio parte={feitas / total} />
        {feitas === total && <Festa />}
      </div>
      <div>
        <h2>Seu passeio do cavalo</h2>
        <p>
          {feitas === total
            ? 'O cavalo visitou as 64 casas e voltou ao começo. Você fez tudo o que há por aqui.'
            : 'Um cavalo consegue visitar as 64 casas do tabuleiro e voltar ao começo. A cada atividade sua, ele avança neste desenho.'}
        </p>
      </div>
    </div>
  )
}
