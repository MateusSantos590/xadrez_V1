import { Volume2, VolumeX } from 'lucide-react'
import { Barra } from '../componentes/Mesa'
import { Marca } from '../componentes/Passeio'
import { ABAS, useAba } from '../estado/aba'
import { proximaAtividade, resumo, useProgresso } from '../estado/progresso'
import { alternarSom, useSom } from '../estado/som'
import { MENU } from './abas'

export function Cabecalho() {
  const progresso = useProgresso()
  const { feitas, total } = resumo(progresso)
  const proxima = proximaAtividade(progresso)
  const som = useSom()
  const aba = useAba()
  // Só aparece para quem saiu do caminho. No início e na própria tela da atividade, o botão já está lá.
  const atalho = proxima && !['inicio', 'jogar', proxima.secao].includes(aba) ? proxima : null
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
                <span className="curto">{MENU[id].curto}</span>
                <span className="longo">{MENU[id].nome}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {atalho && (
        <a href={`#${atalho.secao}`} className="botao atalho">
          Próximo passo
          <small>{atalho.nome}</small>
        </a>
      )}
      <div className="andamento">
        <p className="mb-2">
          {feitas} de {total} atividades
        </p>
        <Barra feitas={feitas} total={total} rotulo="Seu progresso no site" />
      </div>
      <button
        type="button"
        className="botao botao-liso som text-texto-suave hover:bg-painel!"
        title={som ? 'Desligar os sons' : 'Ligar os sons'}
        onClick={alternarSom}
      >
        {som ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
        <span className="rotulo">{som ? 'Som ligado' : 'Som desligado'}</span>
      </button>
    </header>
  )
}
