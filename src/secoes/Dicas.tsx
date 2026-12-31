import { Tabuleiro, type Marca } from '../componentes/Tabuleiro'
import { Texto } from '../componentes/Texto'
import { DICAS } from '../dados/dicas'

export function Dicas() {
  return (
    <section id="dicas" className="faixa faixa-creme" aria-labelledby="t-dicas">
      <div className="miolo">
        <h2 id="t-dicas">Dicas de mestre</h2>
        <p className="mt-4 max-w-[62ch]">Seis ideias para lembrar em toda partida. Leia uma por dia e tente usar no próximo jogo.</p>
        <ul className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 min-[64rem]:grid-cols-3">
          {DICAS.map((d) => (
            <li key={d.titulo}>
              {/* Só ilustração: o exemplo em texto logo abaixo diz o mesmo. */}
              <div inert className="max-w-80">
                <Tabuleiro
                  fen={d.fen}
                  rotulo={d.titulo}
                  marcas={Object.fromEntries((d.marcas ?? []).map((c) => [c, 'foco' as Marca]))}
                  setas={d.setas}
                />
              </div>
              <h3 className="mt-5">{d.titulo}</h3>
              <p className="mt-2">
                <Texto>{d.texto}</Texto>
              </p>
              <p className="mt-2 font-medium">
                <Texto>{`Exemplo: ${d.exemplo.charAt(0).toLowerCase()}${d.exemplo.slice(1)}`}</Texto>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
