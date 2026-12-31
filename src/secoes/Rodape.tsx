import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Festa } from '../componentes/Festa'
import { Marca, Passeio } from '../componentes/Passeio'
import { apagarProgresso, proximaAtividade, resumo, useProgresso } from '../estado/progresso'

export function Rodape() {
  const progresso = useProgresso()
  const { feitas, total } = resumo(progresso)
  const proxima = proximaAtividade(progresso)
  const [confirmar, setConfirmar] = useState(false)
  return (
    <footer className="faixa faixa-escura">
      <div className="miolo grid items-center gap-x-16 gap-y-10 min-[56rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h2>Seu passeio do cavalo</h2>
          <p className="chamada">
            Um cavalo consegue visitar as 64 casas do tabuleiro, uma vez cada, e voltar ao começo. Este desenho é um desses
            caminhos. A cada atividade que você termina, o cavalo avança nele.
          </p>
          <p className="mt-7 font-titulo text-3xl font-bold text-texto">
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
        <div className="relative mx-auto w-full max-w-xl">
          <Passeio parte={feitas / total} />
          {!proxima && <Festa />}
        </div>
      </div>

      <div className="miolo mt-[clamp(3.5rem,7vw,6rem)] grid gap-x-16 gap-y-8 border-t border-white/12 pt-9 text-base min-[56rem]:grid-cols-3">
        <div>
          <p className="flex items-center gap-2.5 font-titulo text-xl font-extrabold tracking-tight text-texto">
            <Marca />
            Xadrez Fácil
          </p>
          <p className="mt-3">Um site para quem nunca jogou aprender uma regra por vez e chegar à primeira partida completa.</p>
        </div>
        <p>
          Seu progresso e a partida em andamento ficam salvos só neste navegador. O site não usa cookies e não envia nada para
          ninguém. Se você limpar os dados ou trocar de aparelho, começa de novo.
        </p>
        <p>
          Créditos: regras conferidas pela biblioteca chess.js. Letras Gabarito e Inter, ícones Lucide e peças da fonte DejaVu
          Sans, todos de uso livre.
        </p>
      </div>
    </footer>
  )
}
