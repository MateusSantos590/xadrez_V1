import { ArrowRight, CircleCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Cartao } from '../componentes/Cartao'
import { Desafio } from '../componentes/Desafio'
import { Festa } from '../componentes/Festa'
import { Andamento, BarraFoco } from '../componentes/Foco'
import { Cabeca, type Titulo } from '../componentes/Mesa'
import { PassoCasa, PassoSequencia } from '../componentes/Passos'
import { ProximoPasso } from '../componentes/ProximoPasso'
import { Posicao } from '../componentes/Quadro'
import { Texto } from '../componentes/Texto'
import { LICOES } from '../dados/licoes'
import type { Licao } from '../dados/tipos'
import { irAoTitulo, trocarTarefa } from '../estado/aba'
import { concluir, lembrarTela, useProgresso } from '../estado/progresso'
import { tocar } from '../estado/som'
import { FEN_INICIAL, criarJogo } from '../xadrez/regras'

export function Licoes({ tarefa }: { tarefa: string | null }) {
  return tarefa ? <TelasDaLicao key={tarefa} i={LICOES.findIndex((l) => l.id === tarefa)} /> : <ListaDeLicoes />
}

/** A posição que melhor resume a lição: a da tarefa final ou, na abertura, a do último lance comentado. */
function capa(l: Licao) {
  if (l.id === 'tabuleiro') return FEN_INICIAL
  const p = l.passos.find((x) => x.tipo !== 'casa') ?? l.passos[0]
  if (p.tipo === 'casa') return p.fen
  if (p.tipo === 'desafio') return p.desafio.fen
  const jogo = criarJogo()
  p.lances.forEach((x) => jogo.move(x.san))
  return jogo.fen()
}

function ListaDeLicoes() {
  const { licoes: feitas, parada } = useProgresso()
  const daVez = (parada && !feitas.includes(parada.licao) ? parada.licao : LICOES.find((l) => !feitas.includes(l.id))?.id) ?? null
  return (
    <div className="miolo">
      <Cabeca
        id="t-licoes"
        titulo="Lições"
        placar={{
          feitas: feitas.length,
          total: LICOES.length,
          texto: 'concluídas',
          rotulo: 'Progresso nas lições',
        }}
      >
        Siga a ordem ou abra a que quiser. Cada tela traz uma ideia e um pedido.
      </Cabeca>
      <ol className="cartoes" data-colunas="2">
        {LICOES.map((l, n) => {
          const parou = parada?.licao === l.id ? parada.tela : 0
          return (
            <li key={l.id}>
              <Cartao
                endereco={`#licoes/${l.id}`}
                figura={<Posicao fen={capa(l)} />}
                nome={`${n + 1}. ${l.titulo}`}
                texto={`${l.resumo}.`}
                detalhe={parou ? `Você parou na tela ${parou + 1} de ${l.passos.length}` : `${l.passos.length} telas`}
                feita={feitas.includes(l.id)}
                atual={l.id === daVez && (parou || n ? 'Continuar' : 'Começar')}
              />
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function TelasDaLicao({ i }: { i: number }) {
  const { licoes: feitas, parada } = useProgresso()
  const licao = LICOES[i]
  // Quem saiu no meio volta para a mesma tela, e as anteriores continuam liberadas.
  const [tela, setTela] = useState(() => (parada?.licao === licao.id ? parada.tela : 0))
  const [prontas, setProntas] = useState(() => new Set(Array.from({ length: tela }, (_, n) => n)))
  const [terminou, setTerminou] = useState(false)
  const passo = licao.passos[tela]
  const feita = feitas.includes(licao.id)
  const ultima = tela === licao.passos.length - 1
  const seguinte = LICOES[i + 1] as Licao | undefined

  const chegou = useRef(true)
  useEffect(() => {
    // Na chegada, quem cuida disso é a troca de endereço.
    if (!chegou.current) irAoTitulo('licoes')
    chegou.current = false
  }, [tela, terminou])

  const ir = (nova: number) => {
    setTela(nova)
    if (!feita && (nova || parada?.licao === licao.id)) lembrarTela(licao.id, nova)
  }
  const avancar = () => {
    if (!ultima) return ir(tela + 1)
    concluir('licoes', licao.id)
    tocar('vitoria')
    setTerminou(true)
  }

  const titulo: Titulo = { aba: 'licoes', nome: passo.titulo, texto: <Texto>{passo.texto}</Texto> }
  const acoes = (
    <>
      {/* Aparece quando a tarefa está feita. Antes disso, o que há para fazer está no tabuleiro. */}
      {(feita || prontas.has(tela)) && (
        <button type="button" className={`botao ${prontas.has(tela) ? 'botao-verde' : ''}`} onClick={avancar}>
          {ultima ? 'Concluir lição' : 'Continuar'}
          {!ultima && <ArrowRight aria-hidden />}
        </button>
      )}
      {tela > 0 && (
        <button type="button" className="botao botao-liso" onClick={() => ir(tela - 1)}>
          Tela anterior
        </button>
      )}
    </>
  )
  const comum = { titulo, acoes }
  const onFeito = () => setProntas((s) => new Set(s).add(tela))

  return (
    <>
      <BarraFoco aba="licoes">
        <Andamento
          texto={terminou ? `Lição ${i + 1} concluída` : `Lição ${i + 1}, tela ${tela + 1} de ${licao.passos.length}`}
          partes={licao.passos.map((p, n) => ({
            nome: p.titulo,
            feita: terminou || prontas.has(n) || n < tela,
            atual: !terminou && n === tela,
          }))}
        />
      </BarraFoco>
      {terminou ? (
        <div className="fim-da-licao">
          {!seguinte && <Festa />}
          <CircleCheck aria-hidden className="size-16 text-verde" />
          <h1 id="t-licoes" tabIndex={-1}>
            {licao.titulo}: lição concluída
          </h1>
          <p>
            {seguinte
              ? `A próxima é “${seguinte.titulo}”: ${seguinte.resumo.toLowerCase()}.`
              : 'As lições acabaram. Use o que aprendeu em uma partida inteira.'}
          </p>
          <p>Se quiser parar por hoje, pode. O site lembra onde você está.</p>
          <div className="acoes">
            {seguinte ? (
              <button type="button" className="botao botao-verde" onClick={() => trocarTarefa(`#licoes/${seguinte.id}`)}>
                Ir para a lição {i + 2}
                <ArrowRight aria-hidden />
              </button>
            ) : (
              <ProximoPasso />
            )}
          </div>
        </div>
      ) : passo.tipo === 'casa' ? (
        <PassoCasa {...comum} key={tela} passo={passo} onFeito={onFeito} />
      ) : passo.tipo === 'sequencia' ? (
        <PassoSequencia {...comum} key={tela} passo={passo} onFeito={onFeito} />
      ) : (
        <Desafio {...comum} key={tela} desafio={passo.desafio} onResolvido={onFeito} />
      )}
    </>
  )
}
