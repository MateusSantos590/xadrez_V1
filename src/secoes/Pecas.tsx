import { ArrowRight } from 'lucide-react'
import { Cartao } from '../componentes/Cartao'
import { Coleta } from '../componentes/Coleta'
import { Desafio } from '../componentes/Desafio'
import { Andamento, BarraFoco } from '../componentes/Foco'
import { Cabeca, type Titulo } from '../componentes/Mesa'
import { Peca } from '../componentes/Peca'
import { ProximoPasso } from '../componentes/ProximoPasso'
import { Alcance } from '../componentes/Quadro'
import { Texto } from '../componentes/Texto'
import { ESPECIAIS, PECAS_LICOES } from '../dados/pecas'
import { trocarTarefa } from '../estado/aba'
import { concluir, proximaAtividade, useProgresso } from '../estado/progresso'
import { maiuscula } from '../xadrez/regras'

const TODAS = [...PECAS_LICOES, ...ESPECIAIS]
/** Quantos parágrafos de um lance especial são lidos antes de tentar. */
const ANTES = 2
const regraDe = (frase: string) => maiuscula(frase.split(': ')[1])

export function Pecas({ tarefa }: { tarefa: string | null }) {
  return tarefa ? <LicaoDePeca key={tarefa} id={tarefa} /> : <ListaDePecas />
}

/** As seis peças, com o desenho de como cada uma anda. Serve para aprender e para consultar depois. */
function ListaDePecas() {
  const { pecas: feitas } = useProgresso()
  const daVez = TODAS.find((l) => !feitas.includes(l.id))?.id
  const estado = (id: string) => ({
    endereco: `#pecas/${id}`,
    feita: feitas.includes(id),
    atual: id === daVez && (feitas.length ? 'Continuar' : 'Começar'),
  })
  return (
    <div className="miolo">
      <Cabeca
        id="t-pecas"
        titulo="As peças"
        placar={{ feitas: feitas.length, total: TODAS.length, texto: 'aprendidas', rotulo: 'Peças e lances aprendidos' }}
      >
        Cada desenho mostra aonde a peça pode ir. Toque em uma para treinar no tabuleiro.
      </Cabeca>
      <ul className="cartoes" data-colunas="3">
        {PECAS_LICOES.map((l) => (
          <li key={l.id}>
            <Cartao
              {...estado(l.id)}
              figura={<Alcance peca={l.peca} />}
              nome={l.nome}
              texto={regraDe(l.frase)}
              detalhe={l.valor}
            />
          </li>
        ))}
      </ul>
      <h2 className="grupo">Três lances especiais</h2>
      <p className="sob-grupo">Fogem da regra de cada peça. Deixe para depois das lições.</p>
      <ul className="cartoes" data-colunas="3">
        {ESPECIAIS.map((l) => (
          <li key={l.id}>
            <Cartao
              {...estado(l.id)}
              figura={
                <span className="ladrilho">
                  <Peca tipo={l.peca} cor="w" />
                </span>
              }
              nome={l.nome}
              texto={l.resumo}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

function LicaoDePeca({ id }: { id: string }) {
  const progresso = useProgresso()
  const { pecas: feitas } = progresso
  const licao = TODAS.find((l) => l.id === id)!
  const feita = feitas.includes(id)
  // A próxima por fazer do mesmo grupo. Acabou o grupo, o caminho segue em outra tela.
  const daPeca = 'fen' in licao
  const grupo: readonly { id: string; nome: string }[] = daPeca ? PECAS_LICOES : ESPECIAIS
  const i = grupo.findIndex((l) => l.id === id)
  const adiante = proximaAtividade(progresso)
  const proxima = [...grupo.slice(i + 1), ...grupo.slice(0, i)].find((l) => !feitas.includes(l.id))
  const ir = (outra: string) => trocarTarefa(`#pecas/${outra}`)

  const titulo: Titulo = {
    aba: 'pecas',
    nome: licao.nome,
    regra: 'frase' in licao ? regraDe(licao.frase) : undefined,
    figura: (
      <span className="ladrilho">
        <Peca tipo={licao.peca} cor="w" />
      </span>
    ),
    texto:
      'frases' in licao &&
      licao.frases.slice(0, ANTES).map((f) => (
        <p key={f}>
          <Texto>{f}</Texto>
        </p>
      )),
  }
  // Primeiro a pessoa joga. Quanto a peça vale e os conselhos vêm depois, quando já têm onde se apoiar.
  const extra = feita && (
    <div className="depois">
      {'frase' in licao ? (
        <p>
          <strong>{licao.valor}.</strong> {licao.explicacaoValor} {licao.dica}
        </p>
      ) : (
        licao.frases.slice(ANTES).map((f) => <p key={f}>{f}</p>)
      )}
    </div>
  )
  const acoes = !feita ? (
    proxima && (
      <button type="button" className="botao botao-liso" onClick={() => ir(proxima.id)}>
        Pular
      </button>
    )
  ) : proxima || adiante?.secao === 'pecas' ? (
    <button type="button" className="botao botao-verde" onClick={() => ir((proxima ?? adiante)!.id)}>
      Próxima: {(proxima ?? adiante)!.nome}
      <ArrowRight aria-hidden />
    </button>
  ) : (
    <ProximoPasso />
  )
  const comum = { titulo, acoes, extra }
  const pronto = () => concluir('pecas', id)

  return (
    <>
      <BarraFoco aba="pecas">
        <Andamento
          texto={`${daPeca ? 'Peça' : 'Lance especial'} ${i + 1} de ${grupo.length}`}
          partes={grupo.map((l) => ({
            nome: l.nome,
            feita: feitas.includes(l.id),
            atual: l.id === id,
            endereco: `#pecas/${l.id}`,
          }))}
        />
      </BarraFoco>
      {'fen' in licao ? (
        <Coleta licao={licao} {...comum} onConcluir={pronto} />
      ) : (
        <Desafio desafio={licao.desafio} {...comum} onResolvido={pronto} />
      )}
    </>
  )
}
