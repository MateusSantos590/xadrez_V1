import { Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { alternarAnimacoes, useAnimacoes } from '../estado/movimento'
import { apagarProgresso, resumo, useProgresso } from '../estado/progresso'

export function Rodape() {
  const progresso = useProgresso()
  const comecou = resumo(progresso).feitas > 0 || progresso.dias.length > 0
  const [confirmar, setConfirmar] = useState(false)
  const animacoes = useAnimacoes()
  return (
    <footer className="faixa">
      <div className="miolo">
        <div>
          <p>Seu progresso e a partida ficam salvos só neste navegador. O site não usa cookies e não envia nada para ninguém.</p>
          {animacoes !== null && (
            <button type="button" className="botao botao-liso" onClick={alternarAnimacoes}>
              <Sparkles aria-hidden />
              {animacoes ? 'Desligar as animações' : 'Ligar as animações'}
            </button>
          )}
          {confirmar ? (
            <p className="confirmar">
              <span>Apagar tudo? Não dá para voltar atrás.</span>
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
            </p>
          ) : (
            comecou && (
              <button type="button" className="botao botao-liso" onClick={() => setConfirmar(true)}>
                <Trash2 aria-hidden />
                Apagar meu progresso
              </button>
            )
          )}
        </div>
        <p>
          Regras conferidas pela biblioteca chess.js. Os exercícios e o jeito de jogar dos adversários vêm de partidas públicas do
          Lichess. Letras Montserrat e Inter, ícones Lucide e peças da fonte DejaVu Sans. Tudo de uso livre.
        </p>
      </div>
    </footer>
  )
}
