import { Barra } from '../componentes/Mesa'
import { Marca } from '../componentes/Passeio'
import { BotaoDeSom } from '../componentes/Som'
import { ABAS, useLugar } from '../estado/aba'
import { resumo, useProgresso } from '../estado/progresso'
import { MENU } from './abas'

export function Cabecalho() {
  const { feitas, total } = resumo(useProgresso())
  const { aba } = useLugar()
  return (
    <header className="lateral">
      <a href="#inicio" className="marca">
        <Marca />
        Xadrez Fácil
      </a>
      <nav aria-label="Principal" className="menu">
        <ul>
          {ABAS.map((id) => (
            <li key={id} data-aba={id}>
              <a href={`#${id}`} aria-current={aba === id ? 'page' : undefined}>
                {MENU[id].icone}
                {MENU[id].nome}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="andamento">
        <p>
          {feitas} de {total} atividades
        </p>
        <Barra feitas={feitas} total={total} rotulo="Seu progresso no site" />
      </div>
      <BotaoDeSom />
    </header>
  )
}
