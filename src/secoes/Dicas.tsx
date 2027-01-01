import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Cabeca } from '../componentes/Mesa'
import { Tabuleiro, type Marca } from '../componentes/Tabuleiro'
import { Texto } from '../componentes/Texto'
import { DICAS } from '../dados/dicas'

/** Uma dica por vez: o desenho no tabuleiro, a ideia ao lado e onde treinar. */
export function Dicas() {
  const [i, setI] = useState(0)
  const d = DICAS[i]
  return (
    <div className="miolo">
      <Cabeca id="t-dicas" titulo="Dicas">
        Leia uma e tente usar no próximo jogo.
      </Cabeca>
      <div className="mesa dica">
        {/* Só ilustração: o exemplo em texto diz o mesmo. */}
        <div className="tab ponta-a-ponta" inert>
          <Tabuleiro
            fen={d.fen}
            rotulo={d.titulo}
            marcas={Object.fromEntries((d.marcas ?? []).map((c) => [c, 'foco' as Marca]))}
            setas={d.setas}
          />
        </div>
        <div className="topo" role="status">
          <h2 className="maior">{d.titulo}</h2>
          <p>
            <Texto>{d.texto}</Texto>
          </p>
          <p>
            <strong>
              <Texto>{d.exemplo}</Texto>
            </strong>
          </p>
        </div>
        <div className="base">
          <a href={d.treino.endereco} className="botao botao-verde botao-duplo">
            <span>
              Treinar esta ideia
              <small>{d.treino.nome}</small>
            </span>
            <ArrowRight aria-hidden />
          </a>
          <ol className="indice" aria-label="Todas as dicas">
            {DICAS.map((x, n) => (
              <li key={x.titulo}>
                <button type="button" aria-current={n === i ? 'true' : undefined} onClick={() => setI(n)}>
                  <span aria-hidden="true">{n + 1}</span>
                  {x.titulo}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
