import { Volume2, VolumeX } from 'lucide-react'
import { alternarSom, useSom } from '../estado/som'

export function BotaoDeSom() {
  const som = useSom()
  return (
    <button
      type="button"
      className="botao botao-liso som"
      title={som ? 'Desligar os sons' : 'Ligar os sons'}
      onClick={alternarSom}
    >
      {som ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
      <span className="rotulo">{som ? 'Som ligado' : 'Som desligado'}</span>
    </button>
  )
}
