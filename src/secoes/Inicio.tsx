import { Layers, Play, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Peca } from '../componentes/Peca'
import { Retrato } from '../componentes/Retrato'
import { Semana } from '../componentes/Semana'
import { Tabuleiro } from '../componentes/Tabuleiro'
import { PECAS_LICOES } from '../dados/pecas'
import { useAba } from '../estado/aba'
import { lerPartida, usePartida } from '../estado/partida'
import { paraRevisar, proximaAtividade, resumo, resumoDe, useProgresso } from '../estado/progresso'
import { porQueEIlegal } from '../xadrez/explicar'
import type { Square } from '../xadrez/regras'
import { MENU } from './abas'
import { SeuPasseio } from './SeuPasseio'

/** Começo de partida real, com quase todas as peças já livres para andar. */
const POSICAO = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'

/** As abas de estudo, na ordem de quem está começando. */
const CAMINHO = [
  { id: 'pecas', texto: 'Como cada peça anda, captura e quanto vale.', unidade: 'aprendidas' },
  { id: 'licoes', texto: 'Uma trilha do tabuleiro até as primeiras aberturas.', unidade: 'concluídas' },
  { id: 'exercicios', texto: 'Abertura, xeque-mate, ataque duplo e outros golpes.', unidade: 'resolvidos' },
  { id: 'dicas', texto: 'Seis ideias para usar no próximo jogo.', unidade: '' },
] as const

export function Inicio() {
  const p = usePartida('w', 'facil', POSICAO)
  const progresso = useProgresso()
  const { feitas } = resumo(progresso)
  const proxima = proximaAtividade(progresso)
  const aba = useAba()
  // Lida de novo a cada volta ao início: a partida pode ter começado ou acabado na outra tela.
  const partida = useMemo(() => (aba === 'inicio' ? lerPartida() : null), [aba])
  const primeiraVez = !feitas && !partida && !progresso.dias.length
  const cartoes = Math.min(5, paraRevisar(progresso).length)
  const tela = proxima?.secao === 'licoes' && progresso.parada?.licao === proxima.id ? `, tela ${progresso.parada.tela + 1}` : ''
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
    <div className="miolo">
      <div className="grid items-center gap-x-[clamp(1.5rem,3.4vw,4rem)] gap-y-7 min-[56rem]:grid-cols-[minmax(0,var(--tab))_minmax(19rem,1fr)]">
        <div className="min-[56rem]:order-last min-[56rem]:text-center">
          <h1 id="t-inicio" tabIndex={-1} className="outline-none">
            {primeiraVez ? 'Aprenda xadrez jogando, do zero.' : proxima ? 'Seu próximo passo' : 'Você fez tudo. Agora é jogar.'}
          </h1>
          {primeiraVez && (
            <p className="mt-3 text-lg min-[56rem]:mx-auto min-[56rem]:max-w-[34ch] sm:text-xl sm:leading-snug">
              Uma regra por vez, direto no tabuleiro. Não precisa de cadastro.
            </p>
          )}
          <div className="mt-6 grid gap-4">
            {primeiraVez ? (
              <>
                <h2>Você já jogou xadrez?</h2>
                <a href="#pecas" className="botao botao-verde botao-heroi">
                  <Peca tipo="k" cor="w" />
                  <span>
                    Nunca joguei
                    <small>Comece pelo rei. São só dois lances.</small>
                  </span>
                </a>
                <a href="#jogar" className="botao botao-heroi">
                  <Retrato quem="facil" />
                  <span>
                    Já sei mover as peças
                    <small>Jogue contra o computador, com dicas.</small>
                  </span>
                </a>
              </>
            ) : (
              <>
                {proxima && (
                  <a href={`#${proxima.secao}`} className="botao botao-verde botao-heroi">
                    <Play aria-hidden />
                    <span>
                      {feitas ? 'Continuar' : 'Começar'}
                      <small>
                        {proxima.nome}
                        {tela}
                      </small>
                    </span>
                  </a>
                )}
                {(partida || proxima?.secao !== 'jogar') && (
                  <a href="#jogar" className={`botao botao-heroi ${proxima ? '' : 'botao-verde'}`}>
                    <Retrato quem={partida?.nivel ?? 'facil'} />
                    <span>
                      {partida ? 'Voltar à partida' : 'Jogar contra o computador'}
                      <small>
                        {partida
                          ? `Você parou no lance ${Math.ceil(partida.lances.length / 2)}`
                          : 'Nível fácil ou médio, com dicas'}
                      </small>
                    </span>
                  </a>
                )}
                {cartoes > 0 && (
                  <a href="#revisao" className="botao botao-heroi">
                    <Layers aria-hidden />
                    <span>
                      {cartoes === 1 ? 'Revisar 1 cartão' : `Revisar ${cartoes} cartões`}
                      <small>Para não esquecer o que já aprendeu</small>
                    </span>
                  </a>
                )}
                <Semana />
              </>
            )}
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
          <div className="mt-3 flex min-h-12 items-center gap-3 max-sm:px-4">
            <p role="status" className="flex-1 text-lg leading-snug font-medium text-texto">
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
      <h2 className="maior mt-[clamp(2.25rem,4vw,3.25rem)] mb-4">Aprender e treinar</h2>
      <ul className="grid gap-3 min-[40rem]:grid-cols-2 min-[64rem]:grid-cols-4 min-[64rem]:gap-4">
        {CAMINHO.map(({ id, texto, unidade }) => {
          const r = id === 'dicas' ? null : resumoDe(progresso, id)
          return (
            <li key={id}>
              <a href={`#${id}`} className="cartao">
                {MENU[id].icone}
                <span className="font-titulo text-lg leading-tight font-bold text-texto">{MENU[id].nome}</span>
                <span className="texto">{texto}</span>
                {r && (
                  <span className="feito">
                    {r.feitas} de {r.total} {unidade}
                    <span className="barra" aria-hidden="true">
                      <span style={{ transform: `scaleX(${r.feitas / r.total})` }} />
                    </span>
                  </span>
                )}
              </a>
            </li>
          )
        })}
      </ul>
      <div className="mt-[clamp(2.25rem,4vw,3.25rem)]">
        <SeuPasseio />
      </div>
    </div>
  )
}
