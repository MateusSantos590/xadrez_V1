import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Festa } from '../componentes/Festa'
import { Passeio } from '../componentes/Passeio'
import { apagarProgresso, proximaAtividade, resumo, useProgresso } from '../estado/progresso'

/** O progresso do site desenhado: a cada atividade, o cavalo anda mais um pouco. */
export function SeuPasseio() {
  const progresso = useProgresso()
  const { feitas, total } = resumo(progresso)
  const proxima = proximaAtividade(progresso)
  const [confirmar, setConfirmar] = useState(false)
  return (
    <div className="painel grid items-center gap-x-12 gap-y-8 p-5 sm:p-8 min-[56rem]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div>
        <h2 className="maior">Seu passeio do cavalo</h2>
        <p className="mt-4 max-w-[58ch]">
          Um cavalo consegue visitar as 64 casas do tabuleiro, uma vez cada, e voltar ao começo. Este desenho é um desses
          caminhos. A cada atividade que você termina, o cavalo avança nele.
        </p>
        <p className="mt-6 font-titulo text-2xl font-extrabold text-texto">
          {feitas} de {total} atividades
        </p>
        <p className="mt-2">
          {proxima ? `A próxima é “${proxima.nome}”.` : 'O cavalo voltou para casa. Você fez tudo o que há por aqui.'}
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          {confirmar ? (
            <>
              <span className="w-full text-texto">Apagar tudo? Não dá para voltar atrás.</span>
              <button
                type="button"
                className="botao botao-perigo"
                onClick={() => {
                  apagarProgresso()
                  setConfirmar(false)
                }}
              >
                Sim, apagar
              </button>
              <button type="button" className="botao" onClick={() => setConfirmar(false)}>
                Cancelar
              </button>
            </>
          ) : (
            <>
              <a href={`#${proxima?.secao ?? 'jogar'}`} className="botao botao-verde">
                {!proxima ? 'Jogar uma partida' : feitas ? 'Continuar' : 'Começar'}
              </a>
              {feitas > 0 && (
                <button type="button" className="botao" onClick={() => setConfirmar(true)}>
                  <Trash2 aria-hidden />
                  Apagar meu progresso
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-md">
        <Passeio parte={feitas / total} />
        {!proxima && <Festa />}
      </div>
    </div>
  )
}
