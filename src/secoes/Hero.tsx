import { ArrowRight, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { LinhaDoPasseio } from '../componentes/Passeio'
import { Tabuleiro } from '../componentes/Tabuleiro'
import { PECAS_LICOES } from '../dados/pecas'
import { usePartida } from '../estado/partida'
import { proximaAtividade, resumo, useProgresso } from '../estado/progresso'
import { porQueEIlegal } from '../xadrez/explicar'
import type { Square } from '../xadrez/regras'

/** Começo de partida real, com quase todas as peças já livres para andar. */
const POSICAO = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'

export function Hero() {
  const p = usePartida('w', 'facil', POSICAO)
  const progresso = useProgresso()
  const { feitas, total } = resumo(progresso)
  const proxima = proximaAtividade(progresso)
  const [casa, setCasa] = useState<Square | null>('f3')
  const [aviso, setAviso] = useState<string | null>(null)

  const peca = casa && p.jogo.get(casa)
  let legenda = 'Toque em uma peça branca para ver aonde ela pode ir.'
  if (p.fim) legenda = 'Fim deste treino. Recomece ou jogue uma partida inteira logo abaixo.'
  else if (aviso) legenda = aviso
  else if (p.pensando) legenda = 'Boa! Agora é a vez das pretas…'
  else if (peca?.color === 'b') legenda = 'Essa peça é preta. Aqui você joga com as brancas.'
  else if (peca) legenda = PECAS_LICOES.find((l) => l.peca === peca.type)!.frase

  return (
    <section id="inicio" className="faixa overflow-clip" style={{ paddingTop: 'clamp(2rem, 4.5vw, 4rem)' }}>
      <LinhaDoPasseio className="top-[-12%] left-[-14%] w-[max(46rem,72vw)]" />
      <div className="miolo grid items-center gap-x-14 gap-y-9 min-[56rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <div>
          <h1>Aprenda xadrez jogando, do zero.</h1>
          <p className="mt-6 max-w-[36ch] text-xl sm:text-[1.375rem] sm:leading-snug">
            Você aprende uma regra por vez e já treina no tabuleiro, sem cadastro e sem pressa.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href={`#${feitas > 0 && proxima ? proxima.secao : 'pecas'}`}
              className="botao botao-verde botao-grande max-sm:w-full"
            >
              {!feitas ? 'Começar a aprender' : proxima ? 'Continuar de onde parei' : 'Rever as peças'}
              <ArrowRight aria-hidden />
            </a>
            <a href="#jogar" className="botao botao-grande max-sm:w-full">
              Jogar contra o computador
            </a>
          </div>
          {feitas > 0 && (
            <p className="mt-6">
              {proxima
                ? `Você já fez ${feitas} de ${total} atividades. A próxima é “${proxima.nome}”.`
                : `Você já fez todas as ${total} atividades.`}
            </p>
          )}
        </div>
        <div className="ponta-a-ponta min-[56rem]:max-w-[min(100svh-12rem,40rem)]!">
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
          <div className="mt-4 flex min-h-14 items-center gap-3 max-sm:px-4">
            <p role="status" className="flex-1 font-titulo text-xl leading-snug font-medium text-texto">
              {legenda}
            </p>
            {p.historico.length > 0 && (
              <button
                type="button"
                className="botao"
                onClick={() => {
                  p.nova()
                  setCasa(null)
                  setAviso(null)
                }}
              >
                <RotateCcw aria-hidden />
                Recomeçar
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
