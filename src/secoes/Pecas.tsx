import { ArrowRight, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import { Coleta } from '../componentes/Coleta'
import { Desafio } from '../componentes/Desafio'
import { Cabeca, voltarAoTitulo } from '../componentes/Mesa'
import { Peca } from '../componentes/Peca'
import { ProximoPasso } from '../componentes/ProximoPasso'
import { Texto } from '../componentes/Texto'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { useAoAbrir } from '../estado/aba'
import { concluir, proximaAtividade, useProgresso } from '../estado/progresso'
import { maiuscula } from '../xadrez/regras'
import { MENU } from './abas'

const TODAS = [...PECAS_LICOES, ...ESPECIAIS]
/** Quantos parágrafos de um lance especial são lidos antes de tentar. */
const ANTES = 2

export function Pecas() {
  const progresso = useProgresso()
  const { pecas: feitas } = progresso
  const [ativa, setAtiva] = useState(() => (TODAS.find((l) => !feitas.includes(l.id)) ?? TODAS[0]).id)
  const titulo = useRef<HTMLHeadingElement>(null)
  const licao = TODAS.find((l) => l.id === ativa)!
  const feita = feitas.includes(ativa)
  // A próxima por fazer do mesmo grupo. Acabou o grupo, o caminho segue em outra tela.
  const grupo: readonly { id: string; nome: string }[] = 'fen' in licao ? PECAS_LICOES : ESPECIAIS
  const i = grupo.findIndex((l) => l.id === ativa)
  const adiante = proximaAtividade(progresso)
  const proxima = [...grupo.slice(i + 1), ...grupo.slice(0, i)].find((l) => !feitas.includes(l.id))

  // Quem volta para a aba com a peça já aprendida encontra a próxima por aprender.
  useAoAbrir('pecas', () => {
    const falta = TODAS.find((l) => !feitas.includes(l.id))
    if (falta && feitas.includes(ativa)) setAtiva(falta.id)
  })

  const abrir = (id: string) => {
    setAtiva(id)
    requestAnimationFrame(() => voltarAoTitulo(titulo.current))
  }

  const ficha = (l: (typeof TODAS)[number]) => {
    const feita = feitas.includes(l.id)
    return (
      <li key={l.id} className="min-w-0">
        <button
          type="button"
          onClick={() => abrir(l.id)}
          aria-current={l.id === ativa ? 'true' : undefined}
          className="relative flex min-h-14 w-full flex-col items-center rounded-item px-0.5 pt-1.5 pb-2 bg-fundo-escuro font-titulo text-[0.9375rem] leading-tight font-bold whitespace-nowrap max-sm:text-[0.75rem] text-texto transition-colors hover:bg-painel aria-[current]:bg-painel aria-[current]:shadow-[inset_0_0_0_3px_var(--color-verde)]"
        >
          <span className="text-[3rem] max-sm:text-[2.3rem]">
            <Peca tipo={l.peca} cor="w" />
          </span>
          {l.nome}
          <span className="sr-only">{feita ? ' Concluída' : ' A fazer'}</span>
          {feita && (
            <span className="absolute top-1 right-1 grid size-6 max-sm:size-4 place-items-center rounded-full bg-verde text-verde-tinta">
              <Check aria-hidden className="size-4 max-sm:size-3" strokeWidth={3} />
            </span>
          )}
        </button>
      </li>
    )
  }

  const cabeca = (
    <>
      <div className="flex items-center gap-5">
        <span className="shrink-0 rounded-item bg-casa p-1.5 text-[4rem] max-sm:hidden">
          <Peca tipo={licao.peca} cor="w" />
        </span>
        <div className="min-w-0">
          <h2 ref={titulo} tabIndex={-1} className="scroll-mt-4 outline-none">
            {licao.nome}
          </h2>
          {'frase' in licao && <p className="mt-1 text-lg leading-snug">{maiuscula(licao.frase.split(': ')[1])}</p>}
        </div>
      </div>
      {'frases' in licao &&
        licao.frases.slice(0, ANTES).map((f) => (
          <p key={f} className="mt-3">
            <Texto>{f}</Texto>
          </p>
        ))}
    </>
  )
  // Primeiro a pessoa joga. Quanto a peça vale e os conselhos vêm depois, quando já têm onde se apoiar.
  const extra = feita && (
    <div className="grid gap-2 empty:hidden">
      {'frase' in licao ? (
        <>
          <p>
            <strong className="text-texto">{licao.valor}.</strong> {licao.explicacaoValor}
          </p>
          <p>{licao.dica}</p>
        </>
      ) : (
        licao.frases.slice(ANTES).map((f) => <p key={f}>{f}</p>)
      )}
    </div>
  )
  const acoes = !feita ? (
    proxima && (
      <button type="button" className="botao botao-liso" onClick={() => abrir(proxima.id)}>
        Pular
      </button>
    )
  ) : proxima ? (
    <button type="button" className="botao botao-verde" onClick={() => abrir(proxima.id)}>
      Próxima: {proxima.nome}
      <ArrowRight aria-hidden />
    </button>
  ) : adiante?.secao === 'pecas' ? (
    <button type="button" className="botao botao-verde" onClick={() => abrir(adiante.id)}>
      Próximo passo: {adiante.nome}
      <ArrowRight aria-hidden />
    </button>
  ) : (
    <ProximoPasso />
  )

  return (
    <div className="miolo">
      <Cabeca
        id="t-pecas"
        icone={MENU.pecas.icone}
        titulo="As peças"
        placar={{ feitas: feitas.length, total: TODAS.length, texto: 'aprendidas', rotulo: 'Peças e lances aprendidos' }}
      />
      <ul aria-label="As seis peças" className="mb-4 grid grid-cols-6 gap-1 sm:gap-2">
        {PECAS_LICOES.map(ficha)}
      </ul>
      {'fen' in licao ? (
        <Coleta
          key={licao.id}
          licao={licao}
          topo={cabeca}
          acoes={acoes}
          extra={extra}
          onConcluir={() => concluir('pecas', licao.id)}
        />
      ) : (
        <Desafio
          key={licao.id}
          desafio={licao.desafio}
          topo={cabeca}
          acoes={acoes}
          extra={extra}
          onResolvido={() => concluir('pecas', licao.id)}
        />
      )}
      <h2 className="maior mt-[clamp(2rem,4vw,3rem)]">Três lances especiais</h2>
      <p className="mt-2 mb-4 max-w-[60ch]">
        Deixe para depois das seis peças e das lições. São lances que fogem da regra de cada peça.
      </p>
      <ul className="grid max-w-xl grid-cols-3 gap-1.5 sm:gap-2">{ESPECIAIS.map(ficha)}</ul>
    </div>
  )
}
