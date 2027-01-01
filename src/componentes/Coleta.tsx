import { RotateCcw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { LicaoPeca } from '../dados/tipos'
import { tocar } from '../estado/som'
import { porQueEIlegal } from '../xadrez/explicar'
import { PECAS, comArtigo, comVezDe, criarJogo, type Square } from '../xadrez/regras'
import { Enunciado, Mesa, type Titulo } from './Mesa'
import { Tabuleiro, type Seta } from './Tabuleiro'

const restantes = (fen: string) =>
  criarJogo(fen)
    .board()
    .flat()
    .filter((p) => p?.color === 'b').length

/** Lição de uma peça: ela anda sozinha, sem resposta, até capturar todas as pretas. */
export function Coleta({
  licao,
  titulo,
  acoes,
  extra,
  onConcluir,
}: {
  licao: LicaoPeca
  titulo: Titulo
  acoes: ReactNode
  /** Valor e conselho da peça: aparecem depois que a pessoa já a moveu. */
  extra?: ReactNode
  onConcluir: () => void
}) {
  const [fen, setFen] = useState(licao.fen)
  const [ultimo, setUltimo] = useState<Seta | null>(null)
  const [selecionada, setSelecionada] = useState<Square | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const faltam = restantes(fen)
  const pronto = faltam === 0

  // O peão não volta: sem nenhuma captura possível à frente, só recomeçando.
  const travado =
    !pronto &&
    licao.peca === 'p' &&
    fen !== licao.fen &&
    !criarJogo(fen)
      .moves({ verbose: true })
      .some((l) => l.captured)

  const ela = PECAS[licao.peca].feminino
  let fala = `Toque ${ela ? 'na' : 'no'} ${licao.nome.toLowerCase()}. As casas (os quadrados) que ${ela ? 'ela' : 'ele'} alcança vão acender.`
  if (selecionada) fala = 'Ponto é casa livre. Círculo é captura. Toque em uma delas para mover.'
  else if (fen !== licao.fen) fala = faltam === 1 ? 'Falta só uma peça preta!' : `Faltam ${faltam} peças pretas.`

  const resposta = pronto
    ? licao.conclusao
    : aviso || (travado && 'O peão passou direto e não volta. Recomece e procure a captura na diagonal.')

  return (
    <Mesa
      topo={
        // O pedido não muda de tamanho: se mudasse, o tabuleiro pularia entre um toque e outro.
        <Enunciado titulo={titulo}>{licao.tarefa}</Enunciado>
      }
      tabuleiro={
        <Tabuleiro
          fen={fen}
          rotulo={`Tabuleiro da lição: ${licao.nome}`}
          jogaCom="w"
          soPeca={licao.peca}
          ultimo={ultimo}
          onSelecao={(c) => {
            setSelecionada(c)
            setAviso(null)
          }}
          onLance={(l) => {
            const nova = comVezDe(l.after, 'w')
            setFen(nova)
            setUltimo({ de: l.from, para: l.to })
            setSelecionada(null)
            setAviso(null)
            if (restantes(nova)) return
            tocar('acerto')
            onConcluir()
          }}
          onIlegal={(de, para) => {
            const p = criarJogo(fen).get(de)
            setAviso(p?.type === licao.peca ? porQueEIlegal(fen, de, para) : `Nesta lição, só ${comArtigo(licao.peca)} anda.`)
          }}
        />
      }
      tom={pronto ? 'certo' : resposta ? 'dica' : 'neutro'}
      resposta={resposta || fala}
      extra={extra}
      acoes={
        <>
          {acoes}
          {fen !== licao.fen && (
            <button
              type="button"
              className={`botao ${travado ? '' : 'botao-liso'}`}
              onClick={() => {
                setFen(licao.fen)
                setUltimo(null)
                setSelecionada(null)
                setAviso(null)
              }}
            >
              <RotateCcw aria-hidden />
              {pronto ? 'Fazer de novo' : 'Recomeçar'}
            </button>
          )}
        </>
      }
    />
  )
}
