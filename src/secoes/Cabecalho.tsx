import { Volume2, VolumeX } from 'lucide-react'
import { Barra } from '../componentes/Mesa'
import { Marca } from '../componentes/Passeio'
import { ABAS, useAba } from '../estado/aba'
import { resumo, useProgresso } from '../estado/progresso'
import { alternarSom, useSom } from '../estado/som'
import { MENU } from './abas'

export function Cabecalho() {
  const { feitas, total } = resumo(useProgresso())
  const som = useSom()
  const aba = useAba()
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
      {aba !== 'jogar' && (
        <a href="#jogar" className="botao botao-verde convite">
          Jogar agora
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
      {aba !== 'jogar' && (
        <a
          href="#jogar"
          className="botao botao-verde whitespace-nowrap max-[64rem]:px-3.5! max-[64rem]:text-[0.9375rem]! min-[64rem]:hidden"
        >
          <span>
            Jogar <span className="max-[22rem]:sr-only">agora</span>
          </span>
        </a>
      )}
    </header>
  )
}
