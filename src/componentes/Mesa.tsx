import { CircleCheck, CircleX, Lightbulb } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import type { Aba } from '../estado/aba'
import { Retrato } from './Retrato'
import { Texto } from './Texto'

export type Tom = 'neutro' | 'certo' | 'erro' | 'dica'
const DESENHO = {
  neutro: null,
  certo: <CircleCheck aria-hidden />,
  erro: <CircleX aria-hidden />,
  dica: <Lightbulb aria-hidden />,
}
const PALAVRA = { certo: 'Certo', erro: 'Ainda não', dica: 'Dica' }

/** O veredito já diz "Certo": o texto que vem depois não repete. */
const semEco = (texto: string) => texto.replace(/^Certo[:.!] (\[*)(.)/, (_, colchetes, letra) => colchetes + letra.toUpperCase())

/**
 * Arrumação de toda tarefa com tabuleiro: o que fazer em cima, o tabuleiro, e embaixo o resultado colado ao botão.
 * O resultado pinta a faixa inteira e diz em palavras o que a cor quer dizer.
 */
export function Mesa({
  topo,
  tabuleiro,
  tom = 'neutro',
  palavra,
  resposta,
  lembrete,
  extra,
  acoes,
}: {
  topo: ReactNode
  tabuleiro: ReactNode
  tom?: Tom
  /** Troca a palavra do veredito. */
  palavra?: string
  resposta?: ReactNode
  /** Conselho que pode esperar: some quando há resposta e, em tela baixa, fica depois dos botões. */
  lembrete?: ReactNode
  extra?: ReactNode
  acoes?: ReactNode
}) {
  const base = useRef<HTMLDivElement>(null)
  const texto = typeof resposta === 'string' ? resposta : null
  useEffect(() => {
    // Em tela baixa o resultado nasce fora da vista: entra inteiro, com o botão, sem esconder o tabuleiro.
    if (tom !== 'neutro') base.current?.scrollIntoView({ block: 'nearest' })
  }, [tom, texto])
  return (
    <div className="mesa">
      <div className="topo min-w-0">{topo}</div>
      <div className="tab ponta-a-ponta">{tabuleiro}</div>
      <div ref={base} className="base min-w-0" data-tom={tom}>
        {/* Leitores de tela anunciam cada mudança. A chave reinicia a animação quando o tom muda. */}
        <div role="status" className="resposta empty:hidden">
          {resposta && (
            <div key={tom} className="resultado">
              {tom !== 'neutro' && (
                <strong className="veredito">
                  {DESENHO[tom]}
                  {palavra ?? PALAVRA[tom]}
                </strong>
              )}
              {texto !== null ? <Texto>{tom === 'certo' ? semEco(texto) : texto}</Texto> : resposta}
            </div>
          )}
        </div>
        {!resposta && lembrete && <p className="lembrete">{lembrete}</p>}
        {extra}
        <div className="acoes">{acoes}</div>
      </div>
    </div>
  )
}

export type Titulo = {
  aba: Aba
  nome: string
  /** Uma linha embaixo do nome: a regra da peça. */
  regra?: string
  figura?: ReactNode
  /** A ideia nova, antes do pedido. */
  texto?: ReactNode
}

/** Nome da tarefa e, na voz do professor, o que fazer. */
export function Enunciado({ titulo: t, vivo, children }: { titulo: Titulo; vivo?: boolean; children?: ReactNode }) {
  return (
    <>
      <div className="nome-da-tarefa">
        {t.figura}
        <div className="min-w-0">
          <h1 id={`t-${t.aba}`} tabIndex={-1}>
            {t.nome}
          </h1>
          {t.regra && <p>{t.regra}</p>}
        </div>
      </div>
      <Balao vivo={vivo}>
        {t.texto && <div>{t.texto}</div>}
        {children && <div className="pedido">{children}</div>}
      </Balao>
    </>
  )
}

/** Fala do professor. Com `vivo`, leitores de tela anunciam cada mudança. */
export function Balao({ tom = 'neutro', vivo = true, children }: { tom?: Tom; vivo?: boolean; children: ReactNode }) {
  const fala = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (tom !== 'neutro' && fala.current?.closest('.base')) fala.current.scrollIntoView({ block: 'nearest' })
  }, [tom])
  return (
    <div ref={fala} role={vivo ? 'status' : undefined} className="fala">
      <Retrato quem="professor" />
      <div key={tom} className="balao" data-tom={tom}>
        {DESENHO[tom]}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  )
}

export function Barra({ feitas, total, rotulo }: { feitas: number; total: number; rotulo: string }) {
  return (
    <div
      className="barra"
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={feitas}
      aria-valuetext={`${feitas} de ${total}`}
    >
      <div style={{ transform: `scaleX(${feitas / total})` }} />
    </div>
  )
}

/** Título da tela: nome, uma frase e, se houver, o placar do que já foi feito. */
export function Cabeca({
  id,
  icone,
  titulo,
  children,
  placar,
}: {
  id: string
  icone?: ReactNode
  titulo: string
  children?: ReactNode
  placar?: { feitas: number; total: number; texto: string; rotulo: string }
}) {
  return (
    <div className="cabeca">
      <div>
        <h1 id={id} tabIndex={-1}>
          {icone}
          {titulo}
        </h1>
        {children && <p>{children}</p>}
      </div>
      {placar && (
        <div className="placar">
          <p>
            {placar.feitas} de {placar.total} {placar.texto}
          </p>
          <Barra feitas={placar.feitas} total={placar.total} rotulo={placar.rotulo} />
        </div>
      )}
    </div>
  )
}
