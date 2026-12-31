import { GraduationCap, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Retrato } from '../componentes/Retrato'
import { Tabuleiro } from '../componentes/Tabuleiro'
import { PECAS_LICOES } from '../dados/pecas'
import { usePartida } from '../estado/partida'
import { proximaAtividade, resumo, resumoDe, useProgresso } from '../estado/progresso'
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
  const { feitas, total } = resumo(progresso)
  const proxima = proximaAtividade(progresso)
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
            Aprenda xadrez jogando, do zero.
          </h1>
          <p className="mt-4 text-lg min-[56rem]:mx-auto min-[56rem]:max-w-[34ch] sm:text-xl sm:leading-snug">
            Você aprende uma regra por vez e já treina no tabuleiro, sem cadastro e sem pressa.
          </p>
          <div className="mt-7 grid gap-4">
            <a href={`#${feitas > 0 && proxima ? proxima.secao : 'pecas'}`} className="botao botao-verde botao-heroi">
              <GraduationCap aria-hidden />
              <span>
                {!feitas ? 'Começar a aprender' : proxima ? 'Continuar de onde parei' : 'Rever as peças'}
                <small>
                  {!feitas
                    ? 'Primeiro as peças, depois as regras'
                    : proxima
                      ? `${feitas} de ${total} feitas. A próxima é “${proxima.nome}”`
                      : `Você já fez todas as ${total} atividades`}
                </small>
              </span>
            </a>
            <a href="#jogar" className="botao botao-heroi">
              <Retrato quem="facil" />
              <span>
                Jogar contra o computador
                <small>Nível fácil ou médio, com dicas</small>
              </span>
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
