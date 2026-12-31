import { Tabuleiro, type Marca } from '../componentes/Tabuleiro'
import { Texto } from '../componentes/Texto'
import { DICAS } from '../dados/dicas'

export function Dicas() {
  return (
    <section id="dicas" className="faixa faixa-creme" aria-labelledby="t-dicas">
      <div className="miolo">
        <h2 id="t-dicas">Dicas de mestre</h2>
        <p className="chamada">Leia uma por dia e tente usar no próximo jogo.</p>
        <ul className="mt-12 grid gap-x-14 gap-y-14 min-[70rem]:grid-cols-2">
          {DICAS.map((d) => (
            <li key={d.titulo} className="grid items-start gap-x-7 gap-y-5 sm:grid-cols-[15.5rem_minmax(0,1fr)]">
              {/* Só ilustração: o exemplo em texto ao lado diz o mesmo. */}
              <div inert className="max-sm:max-w-64">
                <Tabuleiro
                  fen={d.fen}
                  rotulo={d.titulo}
                  marcas={Object.fromEntries((d.marcas ?? []).map((c) => [c, 'foco' as Marca]))}
                  setas={d.setas}
                />
              </div>
              <div>
                <h3 className="text-[1.45rem]!">{d.titulo}</h3>
                <p className="mt-3">
                  <Texto>{d.texto}</Texto>
                </p>
                <p className="mt-3 font-semibold">
                  <Texto>{d.exemplo}</Texto>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
