import { ArrowRight, Lightbulb } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Andamento, BarraFoco } from '../componentes/Foco'
import { Enunciado, Mesa, type Tom } from '../componentes/Mesa'
import { Tabuleiro, type Marca, type Seta } from '../componentes/Tabuleiro'
import { Texto } from '../componentes/Texto'
import { LINHAS } from '../dados/aberturas'
import { ABERTURAS } from '../dados/praticas'
import { SAIDAS } from '../dados/saidas'
import { irAoTitulo } from '../estado/aba'
import { concluir } from '../estado/progresso'
import { tocar } from '../estado/som'
import { castigo, porQueEIlegal } from '../xadrez/explicar'
import { criarJogo, falar, type Move, type Square } from '../xadrez/regras'

/** Tempo para reconhecer a posição antes de o adversário mudar de ideia. */
const CHEGADA_MS = 900
const ERRO_MS = 1600

const minuscula = (s: string) => s.replace(/^./, (c) => c.toLowerCase())

/** O adversário troca um lance da sequência por outro que iniciantes jogam muito, e a pessoa responde. */
export function ForaDoRoteiro({ id, fim }: { id: string; fim: (lances: string[]) => ReactNode }) {
  const { nome, cor } = ABERTURAS.find((a) => a.id === id)!
  const saidas = SAIDAS[id]
  const [i, setI] = useState(0)
  const [feitas, setFeitas] = useState(0)
  const saida = saidas[i]
  const { antes, veio, certo } = useMemo(() => {
    const jogo = criarJogo()
    LINHAS[id].lances.slice(0, saida.no).forEach(([san]) => jogo.move(san))
    const antes = jogo.history({ verbose: true })
    const veio = jogo.move(saida.veio)
    return { antes, veio, certo: criarJogo(veio.after).move(saida.boas[0]) }
  }, [id, saida])

  const [chegou, setChegou] = useState(false)
  const [lance, setLance] = useState<Move | null>(null)
  const [erro, setErro] = useState<{ lance: Move; seta: Seta | null } | null>(null)
  const [ajuda, setAjuda] = useState(0)
  const [fala, setFala] = useState<{ tom: Tom; texto: string } | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setChegou(true), CHEGADA_MS)
    return () => clearTimeout(t)
  }, [i])
  useEffect(() => {
    if (!erro) return
    const t = setTimeout(() => setErro(null), ERRO_MS)
    return () => clearTimeout(t)
  }, [erro])

  const pista = (nivel: number) => (nivel < 2 ? `Dica: a peça está em ${certo.from}.` : `Dica: ${minuscula(falar(certo))}.`)

  function jogar(l: Move) {
    if (!saida.boas.includes(l.san)) {
      const c = castigo(l)
      const proxima = Math.min(2, ajuda + 1)
      setErro({ lance: l, seta: c && { de: c.de, para: c.para, tom: 'ruim' } })
      setAjuda(proxima)
      tocar('erro')
      setFala({
        tom: 'erro',
        texto: `${c ? c.texto : 'Esse lance não perde nada na hora, mas há um bem melhor.'} ${pista(proxima)}`,
      })
      return
    }
    setLance(l)
    setFeitas(i + 1)
    tocar('acerto')
    setFala({
      tom: 'certo',
      texto: l.san === certo.san ? saida.porque : `Também serve. O professor jogaria ${minuscula(falar(certo))}. ${saida.porque}`,
    })
    if (i === saidas.length - 1) concluir('saidas', id)
  }

  const seguir = () => {
    setI(i + 1)
    setChegou(false)
    setLance(null)
    setErro(null)
    setAjuda(0)
    setFala(null)
    irAoTitulo('exercicios')
  }

  const mostrado = erro?.lance ?? lance
  const ultimo = mostrado ?? (chegou ? veio : antes.at(-1))
  const minhaVez = chegou && !mostrado
  const marcas: Partial<Record<Square, Marca>> = erro
    ? { [erro.lance.to]: 'erro' }
    : lance
      ? { [lance.to]: 'certo' }
      : minhaVez && ajuda
        ? { [certo.from]: 'dica', ...(ajuda > 1 && { [certo.to]: 'alvo' }) }
        : {}
  const acabou = !!lance && i === saidas.length - 1

  return (
    <>
      <BarraFoco aba="exercicios">
        <Andamento
          texto={`Fora do roteiro, ${i + 1} de ${saidas.length}`}
          partes={saidas.map((_, n) => ({ nome: `Situação ${n + 1}`, feita: n < feitas, atual: n === i }))}
        />
      </BarraFoco>
      <Mesa
        topo={
          <Enunciado titulo={{ aba: 'exercicios', nome }} vivo>
            {chegou ? (
              <>
                <strong>{falar(veio)}.</strong> <Texto>{saida.ideia}</Texto> O que você joga?
              </>
            ) : (
              `Até aqui, tudo igual. Veja o que as ${cor === 'w' ? 'pretas' : 'brancas'} inventam…`
            )}
          </Enunciado>
        }
        tabuleiro={
          <Tabuleiro
            fen={mostrado?.after ?? (chegou ? veio.after : veio.before)}
            rotulo={`${nome}, fora do roteiro. Você joga com as ${cor === 'w' ? 'brancas' : 'pretas'}.`}
            jogaCom={minhaVez ? cor : null}
            virado={cor === 'b'}
            marcas={marcas}
            setas={erro?.seta ? [erro.seta] : minhaVez && ajuda > 1 ? [{ de: certo.from, para: certo.to }] : []}
            ultimo={ultimo ? { de: ultimo.from, para: ultimo.to } : null}
            onLance={jogar}
            onIlegal={(a, b) => setFala({ tom: 'dica', texto: porQueEIlegal(veio.after, a, b) })}
          />
        }
        tom={fala?.tom}
        resposta={fala?.texto}
        lembrete={
          chegou ? `Entre iniciantes, isso acontece em ${saida.vezes} de cada 100 partidas que chegam a esta posição.` : undefined
        }
        acoes={
          acabou ? (
            fim([...antes, veio, lance].map((l) => l.san))
          ) : lance ? (
            <button type="button" className="botao botao-verde" onClick={seguir}>
              Próxima situação
              <ArrowRight aria-hidden />
            </button>
          ) : (
            <button
              type="button"
              className="botao"
              disabled={!minhaVez || ajuda >= 2}
              onClick={() => {
                const nivel = ajuda + 1
                setAjuda(nivel)
                setFala({ tom: 'dica', texto: pista(nivel).replace(/^Dica: (.)/, (_, c: string) => c.toUpperCase()) })
              }}
            >
              <Lightbulb aria-hidden />
              {ajuda ? 'Ver outra dica' : 'Ver dica'}
            </button>
          )
        }
      />
    </>
  )
}
