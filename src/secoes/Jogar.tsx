import { useEffect, useRef, useState } from 'react'
import { Balao } from '../componentes/Mesa'
import { Peca } from '../componentes/Peca'
import { Tabuleiro, type Seta } from '../componentes/Tabuleiro'
import { Termo } from '../componentes/Texto'
import { usePartida } from '../estado/partida'
import { melhorLance, type Nivel } from '../xadrez/motor'
import { porQueEBom, porQueEIlegal } from '../xadrez/explicar'
import { PECAS, descreverLance, placar, pontos, sanPt, type Color, type Fim, type Move } from '../xadrez/regras'

const NIVEIS: { id: Nivel; nome: string; texto: string }[] = [
  { id: 'facil', nome: 'Fácil', texto: 'Joga como um iniciante: acerta bastante, mas se distrai.' },
  { id: 'medio', nome: 'Médio', texto: 'Captura o que você deixar solto e cuida do próprio rei.' },
]

function textoDoFim(fim: Fim, humano: Color, historico: Move[]): { titulo: string; resumo: string } {
  const lances = Math.ceil(historico.length / 2)
  const minhas = historico.filter((l) => l.color === humano && l.captured).length
  const conta = `Foram ${lances} ${lances === 1 ? 'lance' : 'lances'} e você capturou ${minhas} ${minhas === 1 ? 'peça' : 'peças'}.`
  if (fim.tipo === 'mate') {
    const ultimo = historico.at(-1)!
    const golpe = `O último lance foi ${PECAS[ultimo.piece].nome} para ${ultimo.to}.`
    return fim.vencedor === humano
      ? { titulo: 'Xeque-mate! Você venceu 🎉', resumo: `O rei adversário ficou atacado e sem saída. ${golpe} ${conta}` }
      : {
          titulo: 'Xeque-mate. Desta vez o computador venceu.',
          resumo: `Seu rei ficou atacado e sem saída. ${golpe} ${conta} Use “Desfazer lance” para voltar e tentar outra defesa.`,
        }
  }
  const motivo = {
    afogamento: 'Quem tinha a vez não estava em xeque, mas não tinha nenhum lance permitido. Isso se chama afogamento.',
    repeticao: 'A mesma posição apareceu três vezes. Pela regra, a partida empata.',
    material: 'Sobraram tão poucas peças que ninguém consegue dar xeque-mate.',
    cinquenta: 'Foram 50 lances de cada lado sem captura e sem mover peão. Pela regra, a partida empata.',
  }[fim.tipo]
  return { titulo: 'Empate!', resumo: `${motivo} ${conta}` }
}

function Lado({ nome, capturas, cor, vantagem }: { nome: string; capturas: Move['piece'][]; cor: Color; vantagem: number }) {
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-x-3 py-1 max-sm:px-4">
      <span className="font-semibold text-texto">{nome}</span>
      <span className={`flex flex-wrap items-center rounded-md text-[1.45rem] ${capturas.length ? 'bg-casa px-1.5 py-0.5' : ''}`}>
        <span className="sr-only">
          {capturas.length ? `Capturou: ${capturas.map((t) => PECAS[t].nome).join(', ')}.` : 'Nenhuma captura ainda.'}
        </span>
        {capturas.map((t, i) => (
          <span key={i} className={capturas[i - 1] === t ? '-ml-2.5' : ''}>
            <Peca tipo={t} cor={cor} />
          </span>
        ))}
      </span>
      {vantagem > 0 && (
        <span className="rounded-md bg-white/15 px-2 font-semibold text-texto" title={`${pontos(vantagem)} de vantagem`}>
          +{vantagem}
        </span>
      )}
    </div>
  )
}

export function Jogar() {
  const [humano, setHumano] = useState<Color>('w')
  const [nivel, setNivel] = useState<Nivel>('facil')
  const [virado, setVirado] = useState(false)
  const [dica, setDica] = useState<{ seta: Seta; texto: string } | 'pensando' | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [fimFechado, setFimFechado] = useState(false)
  const p = usePartida(humano, nivel)

  const limpar = () => {
    setDica(null)
    setAviso(null)
    setFimFechado(false)
  }
  const novaPartida = (cor = humano) => {
    limpar()
    setHumano(cor)
    setVirado(cor === 'b')
    p.nova()
  }

  // Calcula a dica depois de pintar o "Pensando…". Se a posição mudar no meio, o resultado é descartado.
  useEffect(() => {
    if (dica !== 'pensando') return
    const t = setTimeout(() => {
      const l = melhorLance(p.jogo)
      setDica(
        l && {
          seta: { de: l.from, para: l.to },
          texto: `${descreverLance(l).replace(/\. Xeque.*$/, '')}. ${porQueEBom(p.jogo, l)}`,
        },
      )
    }, 40)
    return () => clearTimeout(t)
  }, [dica, p.jogo, p.fen])

  const lista = useRef<HTMLOListElement>(null)
  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight })
  }, [p.historico.length])

  const { capturas, saldoBrancas } = placar(p.historico, p.jogo)
  const computador = humano === 'w' ? 'b' : 'w'
  const saldo = humano === 'w' ? saldoBrancas : -saldoBrancas
  const lado = (cor: Color) => (
    <Lado
      nome={cor === humano ? 'Você' : 'Computador'}
      capturas={capturas[cor]}
      cor={cor === 'w' ? 'b' : 'w'}
      vantagem={cor === humano ? saldo : -saldo}
    />
  )
  const fim = p.fim && textoDoFim(p.fim, humano, p.historico)
  const pares = Array.from({ length: Math.ceil(p.historico.length / 2) }, (_, i) => p.historico.slice(2 * i, 2 * i + 2))
  const ultimoLance = p.historico.at(-1)

  const situacao = () => {
    if (fim) return <Balao tom="creme"><strong>{fim.titulo}</strong></Balao>
    if (p.xeque && !p.pensando)
      return (
        <Balao tom="erro">
          <strong>Xeque! Seu rei está em perigo — proteja-o.</strong>{' '}
          {dica === 'pensando'
            ? 'Procurando a melhor saída…'
            : (dica?.texto ?? aviso ?? 'Mova o rei, coloque uma peça na frente ou capture quem ataca.')}
        </Balao>
      )
    if (dica === 'pensando') return <Balao tom="dica">Procurando um bom lance para você…</Balao>
    if (dica) return <Balao tom="dica">{dica.texto}</Balao>
    if (aviso) return <Balao tom="dica">{aviso}</Balao>
    if (p.pensando) return <Balao>O computador está pensando…</Balao>
    return (
      <Balao>
        <strong>Sua vez.</strong>{' '}
        {ultimoLance?.color === computador
          ? `O computador jogou: ${descreverLance(ultimoLance)}.`
          : 'Toque em uma peça para ver aonde ela pode ir: ponto é casa livre, círculo é peça que você pode capturar, ou seja, tirar do tabuleiro.'}
      </Balao>
    )
  }

  return (
    <section id="jogar" className="faixa bg-fundo-escuro" aria-labelledby="t-jogar">
      <div className="miolo">
        <h2 id="t-jogar">Jogue contra o computador</h2>
        <p className="mt-3 mb-4 max-w-[62ch]">
          O objetivo é dar <Termo k="xeque-mate" />: atacar o rei adversário de um jeito que ele não consiga escapar. Se
          travar, peça uma dica. Se errar, desfaça o lance (a sua jogada).
        </p>
        <div className="mesa">
          <div className="ponta-a-ponta">
            {lado(virado ? 'w' : 'b')}
            <div className="relative">
              <Tabuleiro
                fen={p.fen}
                rotulo={`Partida contra o computador. Você joga com as ${humano === 'w' ? 'brancas' : 'pretas'}.`}
                jogaCom={p.fim || p.pensando ? null : humano}
                virado={virado}
                ultimo={p.ultimo}
                setas={dica && dica !== 'pensando' ? [dica.seta] : []}
                onLance={(l) => {
                  limpar()
                  p.jogar(l)
                }}
                onSelecao={(c) => c && setAviso(null)}
                onIlegal={(de, para) => setAviso(porQueEIlegal(p.fen, de, para))}
              />
              {fim && !fimFechado && (
                <div className="absolute inset-0 z-10 grid place-items-center bg-black/45 p-4">
                  <div className="balao w-full max-w-sm p-6! text-center shadow-2xl" data-tom="creme">
                    <p className="text-2xl leading-tight font-extrabold">{fim.titulo}</p>
                    <p className="mt-3">{fim.resumo}</p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <button type="button" className="botao botao-verde" onClick={() => novaPartida()}>
                        Jogar de novo
                      </button>
                      <button type="button" className="botao botao-escuro" onClick={() => setFimFechado(true)}>
                        Ver tabuleiro
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {lado(virado ? 'b' : 'w')}
          </div>

          <div className="space-y-5 min-[56rem]:pt-11">
            {situacao()}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                className="botao botao-verde"
                disabled={!!p.fim || p.pensando || dica === 'pensando'}
                onClick={() => {
                  setAviso(null)
                  setDica('pensando')
                }}
              >
                Dica
              </button>
              <button
                type="button"
                className="botao botao-claro"
                disabled={!p.podeDesfazer}
                onClick={() => {
                  limpar()
                  p.desfazer()
                }}
              >
                Desfazer lance
              </button>
              <button type="button" className="botao botao-claro" onClick={() => setVirado(!virado)}>
                Virar tabuleiro
              </button>
              <button type="button" className="botao botao-claro" onClick={() => novaPartida()}>
                Nova partida
              </button>
            </div>

            <Escolha legenda="Nível do computador" nome="nivel" valor={nivel} opcoes={NIVEIS} mudar={setNivel} />
            <p className="-mt-3 text-base">{NIVEIS.find((n) => n.id === nivel)!.texto}</p>
            <Escolha
              legenda="Suas peças (trocar começa outra partida)"
              nome="cor"
              valor={humano}
              opcoes={[
                { id: 'w', nome: 'Brancas' },
                { id: 'b', nome: 'Pretas' },
              ]}
              mudar={(c) => novaPartida(c)}
            />

            <div>
              <h3 className="text-lg!">Lances da partida</h3>
              {pares.length === 0 ? (
                <p className="mt-2">
                  Cada lance aparece aqui em <Termo k="notacao">notação</Termo>, o jeito curto de escrever: “Cf3” quer dizer
                  cavalo para f3.
                </p>
              ) : (
                <>
                  <ol ref={lista} tabIndex={0} aria-label="Lances" className="mt-2 max-h-48 overflow-y-auto rounded-xl bg-black/25 p-2 tabular-nums">
                    {pares.map((par, i) => (
                      <li key={i} className="grid grid-cols-[2.5rem_1fr_1fr] rounded-md px-2 py-1 odd:bg-white/5">
                        <span className="text-texto-suave/75">{i + 1}.</span>
                        {par.map((l) => (
                          <span key={l.color} className="font-medium text-texto" title={descreverLance(l)}>
                            {sanPt(l.san)}
                          </span>
                        ))}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 text-base">
                    R é rei, D é dama, T é torre, B é bispo e C é cavalo. Sem letra é peão. x é captura, + é{' '}
                    <Termo k="xeque" />, # é xeque-mate e O-O é <Termo k="roque" />.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Escolha<T extends string>({
  legenda,
  nome,
  valor,
  opcoes,
  mudar,
}: {
  legenda: string
  nome: string
  valor: T
  opcoes: { id: T; nome: string }[]
  mudar: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold text-texto">{legenda}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-1">
        {opcoes.map((o) => (
          <label
            key={o.id}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg font-semibold text-texto-suave has-checked:bg-creme has-checked:text-tinta has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-amarelo"
          >
            <input
              type="radio"
              id={`${nome}-${o.id}`}
              name={nome}
              className="sr-only"
              checked={valor === o.id}
              onChange={() => mudar(o.id)}
            />
            {o.nome}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
