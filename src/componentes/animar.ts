/**
 * Os movimentos das peças. Só transform e opacity: o navegador os faz na placa de vídeo, sem refazer a página.
 */
import { poucoMovimento } from '../estado/movimento'
import type { Color, PieceSymbol } from '../xadrez/regras'
import { desenhoDe } from './Peca'

const POUSO = 'cubic-bezier(.25,.75,.3,1)'
type Passo = { c: number; l: number }

/** Lance curto é rápido, lance longo demora um pouco mais: o olho acompanha os dois. */
export const duracao = ({ c, l }: Passo) => Math.min(340, 170 + 30 * Math.hypot(c, l))

/** A peça sai de `de` (em casas, a partir de onde ela está agora) e pousa. O cavalo salta mais alto. */
export function deslizar(casa: HTMLElement, de: Passo, tipo: PieceSymbol) {
  const duration = duracao(de)
  const alto = tipo === 'n' ? 1.24 : 1.08
  const em = (parte: number, escala: number) => ({
    transform: `translate(${de.c * 100 * parte}%, ${de.l * 100 * parte}%) scale(${escala})`,
  })
  casa.querySelector('.peca')?.animate([em(1, 1), em(0.5, alto), em(0, 1)], { duration, easing: POUSO })
  // Enquanto desliza, a peça passa por cima das outras.
  casa.animate([{ zIndex: 5 }, { zIndex: 5 }], { duration })
}

/** O peão vira outra peça: ela cresce um instante depois de chegar. */
export const coroar = (casa: HTMLElement, delay: number) =>
  casa.querySelector('.peca')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], {
    delay,
    duration: 320,
    easing: 'ease-out',
  })

/** A peça largada assenta na casa nova. */
export const assentar = (casa: HTMLElement) =>
  casa.querySelector('.peca')?.animate([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 140, easing: POUSO })

/** A peça largada no lugar errado volta andando, para a pessoa ver de onde ela saiu. */
export const voltar = (peca: HTMLElement, transform: string) =>
  peca.animate([{ transform }, { transform: 'none' }], { duration: 200, easing: POUSO })

/** Onde ficam as peças já capturadas desta cor, se estiver à vista. */
function bandejaDe(tabuleiro: HTMLElement, cor: Color) {
  const todas = tabuleiro.closest('.tela')?.querySelectorAll<HTMLElement>(`[data-bandeja="${cor}"]`) ?? []
  for (const b of todas) {
    const r = b.getBoundingClientRect()
    if (r.width && r.bottom > 0 && r.top < innerHeight)
      return ([...b.querySelectorAll('.peca')].at(-1) ?? b).getBoundingClientRect()
  }
  return null
}

/**
 * A peça capturada sai do tabuleiro: voa até a bandeja de quem capturou ou, sem bandeja, encolhe no lugar.
 * O React já tirou a peça verdadeira; esta é uma cópia, que se apaga sozinha.
 */
export function capturar(tabuleiro: HTMLElement, casa: HTMLElement, tipo: PieceSymbol, cor: Color, delay: number) {
  const copia = document.createElement('span')
  copia.className = 'fantasma'
  copia.setAttribute('aria-hidden', 'true')
  const peca = copia.appendChild(document.createElement('span'))
  peca.className = 'peca'
  peca.dataset.cor = cor
  for (const camada of desenhoDe(tipo)) peca.appendChild(document.createElement('span')).textContent = camada
  copia.style.left = `${(casa.offsetLeft / tabuleiro.clientWidth) * 100}%`
  copia.style.top = `${(casa.offsetTop / tabuleiro.clientHeight) * 100}%`

  const bandeja = poucoMovimento() ? null : bandejaDe(tabuleiro, cor)
  const aqui = bandeja && casa.getBoundingClientRect()
  const fim =
    bandeja && aqui
      ? `translate(${bandeja.left + bandeja.width / 2 - aqui.left - aqui.width / 2}px, ${bandeja.top + bandeja.height / 2 - aqui.top - aqui.height / 2}px) scale(.35)`
      : 'translate(0, 12%) rotate(24deg) scale(.3)'
  tabuleiro.append(copia)
  const voo = copia.animate(
    [
      { transform: 'none', opacity: 1 },
      {
        transform: bandeja ? 'scale(1.18) rotate(-10deg)' : 'scale(1.1)',
        opacity: 1,
        offset: 0.22,
        easing: 'cubic-bezier(.5,0,.6,1)',
      },
      { transform: fim, opacity: bandeja ? 0.9 : 0 },
    ],
    { delay, duration: bandeja ? 460 : 260, fill: 'backwards' },
  )
  voo.onfinish = voo.oncancel = () => copia.remove()
}
