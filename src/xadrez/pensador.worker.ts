/// <reference lib="webworker" />
import { atender, type Pedido } from './pedidos'

// Roda fora da tela principal: arrastar peças continua fluido enquanto o computador pensa.
self.onmessage = ({ data }: MessageEvent<Pedido & { id: number }>) => {
  const resposta = atender(data, (parte) => self.postMessage({ id: data.id, parte }))
  self.postMessage({ id: data.id, resposta })
}
