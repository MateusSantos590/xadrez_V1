import { Lightbulb } from 'lucide-react'
import { Cabeca } from '../componentes/Mesa'
import { Tabuleiro, type Marca } from '../componentes/Tabuleiro'
import { Texto } from '../componentes/Texto'
import { DICAS } from '../dados/dicas'

export function Dicas() {
  return (
    <section id="dicas" className="faixa" aria-labelledby="t-dicas">
      <div className="miolo">
        <Cabeca id="t-dicas" icone={<Lightbulb className="icone text-amarelo" aria-hidden />} titulo="Dicas de mestre">
          Leia uma por dia e tente usar no próximo jogo.
        </Cabeca>
        <ul className="grid gap-4 sm:grid-cols-2 min-[80rem]:grid-cols-3 min-[80rem]:gap-5">
          {DICAS.map((d) => (
            <li key={d.titulo} className="painel overflow-hidden">
              {/* Só ilustração: o exemplo em texto logo abaixo diz o mesmo. */}
              <div inert className="[&_.tabuleiro]:rounded-none">
                <Tabuleiro
                  fen={d.fen}
                  rotulo={d.titulo}
                  marcas={Object.fromEntries((d.marcas ?? []).map((c) => [c, 'foco' as Marca]))}
                  setas={d.setas}
                />
              </div>
              <div className="p-5">
                <h3>{d.titulo}</h3>
                <p className="mt-2.5">
                  <Texto>{d.texto}</Texto>
                </p>
                <p className="mt-2.5 font-semibold text-texto">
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
