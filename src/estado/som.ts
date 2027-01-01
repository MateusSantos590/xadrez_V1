/** Sons curtos feitos na hora com Web Audio: nenhum arquivo para baixar. */
import { useSyncExternalStore } from 'react'
import { gravarJson, lerJson } from './guardar'

const CHAVE = 'xadrez-facil:som'
let ligado = typeof window === 'undefined' ? false : lerJson(CHAVE) !== false
let audio: AudioContext | null = null
const ouvintes = new Set<() => void>()

export const useSom = () =>
  useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      return () => ouvintes.delete(f)
    },
    () => ligado,
    () => true,
  )

export function alternarSom() {
  ligado = !ligado
  gravarJson(CHAVE, ligado)
  ouvintes.forEach((f) => f())
  if (ligado) tocar('lance')
}

/** O estalo é o mesmo em toda batida: fabricar um por lance travava celular fraco. */
let estalo: AudioBuffer | null = null
function fazerEstalo(a: AudioContext) {
  const amostra = a.createBuffer(1, a.sampleRate * 0.04, a.sampleRate)
  const d = amostra.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
  return amostra
}

/** Batida de madeira: um estalo de ruído filtrado sobre uma nota grave que some rápido. */
function batida(a: AudioContext, quando: number, tom: number, volume: number) {
  const ruido = a.createBufferSource()
  ruido.buffer = estalo ??= fazerEstalo(a)
  const filtro = a.createBiquadFilter()
  filtro.type = 'bandpass'
  filtro.frequency.value = tom * 6
  const ganho = a.createGain()
  ganho.gain.value = volume
  ruido.connect(filtro).connect(ganho).connect(a.destination)
  ruido.start(quando)
  nota(a, quando, tom, 0.09, volume * 0.7, 'sine')
}

function nota(a: AudioContext, quando: number, tom: number, dura: number, volume: number, forma: OscillatorType = 'triangle') {
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = forma
  o.frequency.value = tom
  g.gain.setValueAtTime(0.0001, quando)
  g.gain.exponentialRampToValueAtTime(volume, quando + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, quando + dura)
  o.connect(g).connect(a.destination)
  o.start(quando)
  o.stop(quando + dura + 0.02)
}

const SONS = {
  lance: (a, t) => batida(a, t, 210, 0.32),
  captura: (a, t) => (batida(a, t, 260, 0.38), batida(a, t + 0.06, 170, 0.34)),
  xeque: (a, t) => (batida(a, t, 230, 0.32), nota(a, t + 0.05, 440, 0.2, 0.07)),
  acerto: (a, t) => [523, 659, 784].forEach((n, i) => nota(a, t + 0.08 + i * 0.075, n, 0.24, 0.075)),
  erro: (a, t) => (nota(a, t + 0.05, 233, 0.16, 0.07), nota(a, t + 0.17, 196, 0.24, 0.07)),
  vitoria: (a, t) => [392, 523, 659, 784, 1047].forEach((n, i) => nota(a, t + 0.1 + i * 0.1, n, 0.42, 0.08)),
} satisfies Record<string, (a: AudioContext, t: number) => unknown>

export function tocar(som: keyof typeof SONS) {
  // Antes do primeiro toque na página o navegador não deixa tocar nada.
  if (!ligado || !navigator.userActivation?.hasBeenActive) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    SONS[som](audio, audio.currentTime + 0.005)
  } catch {
    /* aparelho sem áudio */
  }
}
