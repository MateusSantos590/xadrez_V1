import { ChevronRight, Layers, Lightbulb, Play, RotateCcw, Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Barra } from '../componentes/Mesa'
import { Peca } from '../componentes/Peca'
import { Retrato } from '../componentes/Retrato'
import { Semana } from '../componentes/Semana'
import { Tabuleiro } from '../componentes/Tabuleiro'
import { NIVEL } from '../dados/niveis'
import { PECAS_LICOES } from '../dados/pecas'
import { PARTIDA, TREINO } from '../estado/aba'
import { lerPartida, usePartida } from '../estado/partida'
import { hoje, paraRevisar, proximaAtividade, resumo, useProgresso } from '../estado/progresso'
import { porQueEIlegal } from '../xadrez/explicar'
import type { Square } from '../xadrez/regras'
import { Caminho } from './Caminho'
import { SeuPasseio } from './SeuPasseio'

export function Inicio() {
  const progresso = useProgresso()
  const { feitas, total } = resumo(progresso)
  const proxima = proximaAtividade(progresso)
  const partida = useMemo(lerPartida, [])
  const primeiraVez = !feitas && !partida && !progresso.dias.length
  const cartoes = Math.min(5, paraRevisar(progresso).length)
  const tela = proxima?.secao === 'licoes' && progresso.parada?.licao === proxima.id ? `, tela ${progresso.parada.tela + 1}` : ''

  return (
    <div className="miolo">
      {primeiraVez && <BoasVindas />}
      <div className="grade-do-inicio">
        <div className="abre-caminho">
          {primeiraVez ? (
            <>
              <h2 className="maior">O caminho inteiro</h2>
              <p>Siga a ordem ou comece por onde quiser. Nada fica trancado.</p>
            </>
          ) : (
            <>
              <h1 id="t-inicio" tabIndex={-1}>
                {proxima ? 'Seu caminho' : 'Você fez tudo. Agora é jogar.'}
              </h1>
              <div className="placar">
                <p>
                  {feitas} de {total} atividades feitas
                </p>
                <Barra feitas={feitas} total={total} rotulo="Seu progresso no caminho" />
              </div>
            </>
          )}
        </div>
        {!primeiraVez && (
          // No celular este botão fica preso no pé da tela, sempre ao alcance do polegar.
          <div className="continuar">
            <a href={proxima?.endereco ?? '#jogar'} className="botao botao-verde botao-heroi">
              <Play aria-hidden />
              <span>
                {!proxima ? 'Jogar' : feitas ? 'Continuar' : 'Começar'}
                <small>{proxima ? proxima.nome + tela : 'Contra o computador'}</small>
              </span>
            </a>
          </div>
        )}
        <Caminho />
        <div className="ao-lado">
          {partida && (
            <a href={PARTIDA} className="atalho">
              <Retrato quem={partida.nivel} />
              <span>
                <strong>Voltar à partida</strong>
                <span>Você parou no lance {Math.ceil(partida.lances.length / 2)}</span>
              </span>
              <ChevronRight aria-hidden />
            </a>
          )}
          {cartoes > 0 && (
            <a href="#revisao" className="atalho">
              <Layers aria-hidden className="icone text-laranja" />
              <span>
                <strong>{cartoes === 1 ? 'Revisar 1 cartão' : `Revisar ${cartoes} cartões`}</strong>
                <span>Para não esquecer o que já aprendeu</span>
              </span>
              <ChevronRight aria-hidden />
            </a>
          )}
          {/* O treino mistura golpes: só faz sentido para quem já resolveu alguns. */}
          {progresso.exercicios.length > 0 && progresso.treino.dia !== hoje() && (
            <a href={TREINO} className="atalho">
              <Shuffle aria-hidden className="icone text-laranja" />
              <span>
                <strong>Treino do dia</strong>
                <span>Cinco posições misturadas</span>
              </span>
              <ChevronRight aria-hidden />
            </a>
          )}
          <a href="#dicas" className="atalho">
            <Lightbulb aria-hidden className="icone text-amarelo" />
            <span>
              <strong>Ler uma dica</strong>
              <span>Seis ideias para usar no próximo jogo</span>
            </span>
            <ChevronRight aria-hidden />
          </a>
          {!primeiraVez && <Semana />}
          <SeuPasseio />
        </div>
      </div>
    </div>
  )
}

/** Começo de partida real, com quase todas as peças já livres para andar. */
const POSICAO = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'

/** Primeira visita: uma pergunta, duas respostas e um tabuleiro que já funciona. */
function BoasVindas() {
  const p = usePartida({ humano: 'w', forca: NIVEL.peao.forca, inicio: POSICAO })
  const [casa, setCasa] = useState<Square | null>('f3')
  const [aviso, setAviso] = useState<string | null>(null)

  const peca = casa && p.jogo.get(casa)
  let legenda = 'Toque em uma peça branca para ver aonde ela pode ir.'
  if (p.fim) legenda = 'Fim deste treino. Recomece ou jogue uma partida inteira na aba Jogar.'
  else if (aviso) legenda = aviso
  else if (p.pensando) legenda = 'Boa! Agora é a vez das pretas…'
  else if (peca?.color === 'b') legenda = 'Essa peça é preta. Aqui você joga com as brancas.'
  else if (peca) legenda = PECAS_LICOES.find((l) => l.peca === peca.type)!.frase

  return (
    <div className="boas-vindas">
      <div>
        <h1 id="t-inicio" tabIndex={-1}>
          Aprenda xadrez jogando, do zero.
        </h1>
        <p>Uma regra por vez, direto no tabuleiro. Não precisa de cadastro.</p>
        <h2>Você já jogou xadrez?</h2>
        <a href={`#pecas/${PECAS_LICOES[0].id}`} className="botao botao-verde botao-heroi">
          <Peca tipo="k" cor="w" />
          <span>
            Nunca joguei
            <small>Comece pelo rei. São só dois lances.</small>
          </span>
        </a>
        <a href="#jogar" className="botao botao-heroi">
          <Retrato quem="peao" />
          <span>
            Já sei mover as peças
            <small>Jogue contra o computador, com dicas.</small>
          </span>
        </a>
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
        <div className="legenda">
          <p role="status">{legenda}</p>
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
  )
}
