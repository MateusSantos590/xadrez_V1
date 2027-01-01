import { ArrowRight, Check, CircleCheck } from 'lucide-react'
import { useRef, useState } from 'react'
import { Desafio } from '../componentes/Desafio'
import { Festa } from '../componentes/Festa'
import { Cabeca, voltarAoTitulo } from '../componentes/Mesa'
import { PassoCasa, PassoSequencia } from '../componentes/Passos'
import { ProximoPasso } from '../componentes/ProximoPasso'
import { Texto } from '../componentes/Texto'
import { LICOES } from '../dados/licoes'
import { useAoAbrir } from '../estado/aba'
import { concluir, lembrarTela, useProgresso } from '../estado/progresso'
import { tocar } from '../estado/som'
import { MENU } from './abas'

export function Licoes() {
  const { licoes: feitas, parada } = useProgresso()
  const total = LICOES.filter((l) => feitas.includes(l.id)).length
  const [i, setI] = useState(() => {
    // Quem fechou o site no meio de uma lição volta para ela.
    const p = LICOES.findIndex((l) => (parada ? l.id === parada.licao : !feitas.includes(l.id)))
    return p < 0 ? 0 : p
  })
  const [tela, setTela] = useState(parada?.tela ?? 0)
  // As telas antes daquela em que a pessoa parou continuam liberadas.
  const [prontas, setProntas] = useState(() => new Set<string>(Array.from({ length: tela }, (_, n) => `${LICOES[i].id}-${n}`)))
  const [terminou, setTerminou] = useState(false)
  const titulo = useRef<HTMLHeadingElement>(null)

  const licao = LICOES[i]
  const passo = licao.passos[tela]
  const chave = `${licao.id}-${tela}`
  const feita = feitas.includes(licao.id)
  const liberado = feita || prontas.has(chave)
  const ultima = tela === licao.passos.length - 1

  // Quem volta para a aba depois de concluir uma lição encontra a próxima por fazer.
  useAoAbrir('licoes', () => {
    const falta = LICOES.findIndex((l) => !feitas.includes(l.id))
    if (falta < 0 || !feita) return
    setI(falta)
    setTela(0)
    setTerminou(false)
  })

  const ir = (novaLicao: number, novaTela: number) => {
    setI(novaLicao)
    setTela(novaTela)
    setTerminou(false)
    // Espiar outra lição não apaga o ponto em que a pessoa parou.
    const { id } = LICOES[novaLicao]
    if (!feitas.includes(id) && (novaTela || parada?.licao === id)) lembrarTela(id, novaTela)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }
  const avancar = () => {
    if (!ultima) return ir(i, tela + 1)
    concluir('licoes', licao.id)
    tocar('vitoria')
    setTerminou(true)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }

  const topo = (
    <>
      <div className="flex items-center gap-3">
        <p className="mr-auto font-medium">
          Lição {i + 1}, tela {tela + 1} de {licao.passos.length}
        </p>
        <span className="flex gap-1.5" aria-hidden="true">
          {licao.passos.map((p, n) => (
            <span key={p.titulo} className={`h-1.5 w-5 rounded-full ${n <= tela ? 'bg-verde' : 'bg-white/20'}`} />
          ))}
        </span>
      </div>
      <h2 ref={titulo} tabIndex={-1} className="mt-3 scroll-mt-4 outline-none">
        {passo.titulo}
      </h2>
      <p className="mt-3">
        <Texto>{passo.texto}</Texto>
      </p>
    </>
  )
  const acoes = (
    <>
      {/* Aparece quando a tarefa está feita. Antes disso, o que há para fazer está no tabuleiro. */}
      {liberado && (
        <button type="button" className={`botao ${prontas.has(chave) ? 'botao-verde' : ''}`} onClick={avancar}>
          {ultima ? 'Concluir lição' : 'Continuar'}
          {!ultima && <ArrowRight aria-hidden />}
        </button>
      )}
      {tela > 0 && (
        <button type="button" className="botao botao-liso" onClick={() => ir(i, tela - 1)}>
          Tela anterior
        </button>
      )}
    </>
  )
  const comum = { topo, acoes }
  const onFeito = () => setProntas((s) => new Set(s).add(chave))

  return (
    <div className="miolo">
      <Cabeca
        id="t-licoes"
        icone={MENU.licoes.icone}
        titulo="Lições"
        placar={{ feitas: total, total: LICOES.length, texto: 'lições concluídas', rotulo: 'Progresso nas lições' }}
      />

      <div className="com-trilha">
        <ol className="trilha">
          {LICOES.map((l, n) => {
            const ok = feitas.includes(l.id)
            return (
              <li key={l.id} data-ligada={(n > 0 && feitas.includes(LICOES[n - 1].id)) || undefined}>
                <button type="button" onClick={() => ir(n, 0)} aria-current={n === i ? 'step' : undefined}>
                  <span className="sr-only">Lição {n + 1}: </span>
                  <span className="ficha" aria-hidden data-feita={ok || undefined} data-atual={n === i || undefined}>
                    {ok ? <Check aria-hidden /> : n + 1}
                  </span>
                  <span className={`nome ${n === i ? 'font-semibold text-texto' : ''}`}>{l.titulo}</span>
                  {ok && <span className="sr-only">, concluída</span>}
                </button>
              </li>
            )
          })}
        </ol>

        {terminou ? (
          <div className="relative flex min-h-[24rem] flex-col items-start justify-center painel p-7 sm:p-12">
            {total === LICOES.length && <Festa />}
            <CircleCheck aria-hidden className="mb-5 size-14 text-verde" />
            <h2 ref={titulo} tabIndex={-1} className="scroll-mt-4 text-[1.6rem]! outline-none sm:text-[2rem]!">
              Lição {i + 1} concluída: {licao.titulo}
            </h2>
            <p className="mt-4 max-w-[48ch] text-lg">
              {i < LICOES.length - 1
                ? `A próxima é “${LICOES[i + 1].titulo}”: ${LICOES[i + 1].resumo.toLowerCase()}.`
                : 'A trilha acabou. Use o que aprendeu em uma partida inteira.'}
            </p>
            <p className="mt-2 max-w-[48ch]">Se quiser parar por hoje, pode. O site lembra onde você está.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {i < LICOES.length - 1 ? (
                <button type="button" className="botao botao-verde" onClick={() => ir(i + 1, 0)}>
                  Ir para a lição {i + 2}
                  <ArrowRight aria-hidden />
                </button>
              ) : (
                <ProximoPasso />
              )}
            </div>
          </div>
        ) : passo.tipo === 'casa' ? (
          <PassoCasa {...comum} key={chave} passo={passo} onFeito={onFeito} />
        ) : passo.tipo === 'sequencia' ? (
          <PassoSequencia {...comum} key={chave} passo={passo} onFeito={onFeito} />
        ) : (
          <Desafio {...comum} key={chave} desafio={passo.desafio} onResolvido={onFeito} />
        )}
      </div>
    </div>
  )
}
