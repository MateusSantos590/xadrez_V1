import { Coroas } from '../componentes/Coroas'
import { Retrato } from '../componentes/Retrato'
import { Termo } from '../componentes/Texto'
import { NIVEIS, NIVEL, numeroDe, type Grupo, type NivelId } from '../dados/niveis'
import { useProgresso } from '../estado/progresso'

const GRUPOS: Grupo[] = ['Iniciante', 'Intermediário', 'Avançado']

/** Os seis rostos em fila, do mais fraco ao mais forte, e embaixo a ficha de quem está marcado. */
export function Adversarios({ valor, mudar }: { valor: NivelId; mudar: (n: NivelId) => void }) {
  const { coroas } = useProgresso()
  const { nome, grupo, texto, professor } = NIVEL[valor]
  const minhas = coroas[valor] ?? 0
  return (
    <fieldset className="adversarios">
      <legend>Escolha o adversário</legend>
      <div className="fila">
        {GRUPOS.map((g) => (
          <div key={g}>
            <span aria-hidden="true">{g}</span>
            {NIVEIS.filter((n) => n.grupo === g).map((n) => (
              <label key={n.id} className="rosto" title={n.nome}>
                <input
                  type="radio"
                  id={`nivel-${n.id}`}
                  name="nivel"
                  className="sr-only"
                  checked={valor === n.id}
                  onChange={() => mudar(n.id)}
                  aria-describedby={valor === n.id ? 'ficha' : undefined}
                />
                <span className="sr-only">
                  {n.nome}, nível {numeroDe(n.id)}, {g.toLowerCase()}
                  {coroas[n.id] ? ', vencido. ' : ''}
                </span>
                <Retrato quem={n.id} />
                <span className="degrau">{coroas[n.id] ? <Coroas n={coroas[n.id]!} /> : numeroDe(n.id)}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
      <div id="ficha" className="ficha">
        <Retrato quem={valor} />
        <div>
          <p className="nome">{nome}</p>
          <p className="grau">
            Nível {numeroDe(valor)} de {NIVEIS.length}, {grupo.toLowerCase()}
          </p>
          <p>{texto}</p>
        </div>
        <p className="apoio">
          {professor
            ? 'O professor avisa do perigo e para o jogo se um lance seu perder uma peça.'
            : 'Aqui o professor não avisa. Você ainda pode pedir dica.'}
        </p>
        <p className="apoio">
          <Coroas n={minhas} />
          <span>
            {minhas === 3 ? 'Você tem as 3 ' : minhas ? `Você tem ${minhas} de 3 ` : 'Vença para ganhar '}
            <Termo k="coroas" />
          </span>
        </p>
      </div>
    </fieldset>
  )
}
