import { useState } from 'react'
import { apagarProgresso, resumo, useProgresso } from '../estado/progresso'

export function Rodape() {
  const { feitas, total } = resumo(useProgresso())
  const [confirmar, setConfirmar] = useState(false)
  return (
    <footer className="faixa bg-fundo-escuro">
      <div className="miolo grid gap-10 min-[56rem]:grid-cols-[1.2fr_1fr]">
        <div className="max-w-[52ch]">
          <h2 className="text-3xl!">Xadrez Fácil</h2>
          <p className="mt-3">
            Um lugar calmo para sair do zero e chegar à primeira partida completa. Uma regra por vez, sempre com a mão no
            tabuleiro.
          </p>
          <a href="#jogar" className="botao botao-verde mt-6">
            Jogar agora
          </a>
        </div>
        <div className="space-y-3">
          <p>
            <strong className="text-texto">
              Seu progresso: {feitas} de {total} atividades.
            </strong>{' '}
            Ele fica salvo só neste navegador. Se você limpar os dados ou trocar de aparelho, começa de novo.
          </p>
          {feitas > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              {confirmar ? (
                <>
                  <span className="text-texto">Apagar tudo? Não dá para voltar atrás.</span>
                  <button
                    type="button"
                    className="botao bg-vermelho text-white"
                    onClick={() => {
                      apagarProgresso()
                      setConfirmar(false)
                    }}
                  >
                    Sim, apagar
                  </button>
                  <button type="button" className="botao botao-claro" onClick={() => setConfirmar(false)}>
                    Cancelar
                  </button>
                </>
              ) : (
                <button type="button" className="botao botao-claro" onClick={() => setConfirmar(true)}>
                  Apagar meu progresso
                </button>
              )}
            </div>
          )}
          <p className="text-base">
            Créditos: regras conferidas pela biblioteca chess.js. Letras em Rubik e desenho das peças da fonte DejaVu Sans, ambas
            de uso livre.
          </p>
        </div>
      </div>
    </footer>
  )
}
