import { useState } from 'react'
import { Tabuleiro } from '../componentes/Tabuleiro'
import { PECAS_LICOES } from '../dados/pecas'
import { usePartida } from '../estado/partida'
import { porQueEIlegal } from '../xadrez/explicar'
import type { Square } from '../xadrez/regras'

/** Começo de partida real, com quase todas as peças já livres para andar. */
const POSICAO = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'

export function Hero() {
  const p = usePartida('w', 'facil', POSICAO)
  const [casa, setCasa] = useState<Square | null>('f3')
  const [aviso, setAviso] = useState<string | null>(null)

  const peca = casa && p.jogo.get(casa)
  let legenda = 'Toque em uma peça branca para ver aonde ela pode ir.'
  if (p.fim) legenda = 'Fim deste treino! Recarregue a posição ou jogue uma partida inteira logo abaixo.'
  else if (aviso) legenda = aviso
  else if (p.pensando) legenda = 'Boa! Agora é a vez das pretas…'
  else if (peca?.color === 'b') legenda = 'Essa peça é preta. Aqui você joga com as brancas.'
  else if (peca) legenda = PECAS_LICOES.find((l) => l.peca === peca.type)!.frase

  return (
    <section id="inicio" className="faixa overflow-clip" style={{ paddingTop: 'clamp(1.75rem, 4vw, 3.5rem)' }}>
      <div className="miolo mesa items-center!">
        <div className="min-[56rem]:order-1">
          <h1>Aprenda xadrez jogando, do zero.</h1>
          <p className="mt-5 max-w-[34ch] text-xl">
            Você aprende uma regra por vez e já treina no tabuleiro, sem cadastro e sem pressa.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#pecas" className="botao botao-verde botao-grande max-sm:w-full">
              Começar a aprender
            </a>
            <a href="#jogar" className="botao botao-claro botao-grande max-sm:w-full">
              Jogar contra o computador
            </a>
          </div>
        </div>
        <div className="ponta-a-ponta">
          <Tabuleiro
            fen={p.fen}
            rotulo="Tabuleiro de teste. Você joga com as brancas."
            jogaCom={p.fim ? null : 'w'}
            selecaoInicial="f3"
            ultimo={p.ultimo}
            onLance={(l) => {
              setCasa(null)
              setAviso(null)
              p.jogar(l)
            }}
            onSelecao={(c) => {
              setCasa(c)
              setAviso(null)
            }}
            onIlegal={(de, para) => setAviso(porQueEIlegal(p.fen, de, para))}
          />
          <div className="mt-4 flex items-start gap-3 max-sm:px-4">
            <p role="status" className="min-h-14 flex-1 text-lg font-medium text-texto">
              {legenda}
            </p>
            {p.historico.length > 0 && (
              <button
                type="button"
                className="botao botao-claro"
                onClick={() => {
                  p.nova()
                  setCasa(null)
                  setAviso(null)
                }}
              >
                Recomeçar
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
