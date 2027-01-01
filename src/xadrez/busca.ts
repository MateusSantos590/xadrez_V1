/**
 * Tabuleiro e busca do computador. O chess.js continua sendo o juiz da partida; ele só é lento demais para
 * olhar centenas de milhares de posições. Aqui cada peça é um número em uma lista, e os testes comparam os
 * lances gerados com os do chess.js.
 */

export const MATE = 100_000
/** Peão, cavalo, bispo, torre, dama e rei, nesta ordem. As pretas usam o mesmo número, negativo. */
const LETRAS = ' pnbrqk'
const VALOR = [0, 100, 320, 330, 500, 900, 0]

/** Bônus por casa, do ponto de vista das brancas (primeira linha = fileira 8). */
const CASA = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [60, 60, 60, 60, 60, 60, 60, 60],
    [20, 20, 28, 36, 36, 28, 20, 20],
    [8, 8, 14, 28, 28, 14, 8, 8],
    [2, 2, 8, 38, 40, 4, 2, 2],
    [4, 0, 2, 6, 6, -6, 0, 4],
    [4, 8, 6, -18, -18, 8, 8, 4],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  n: [
    [-50, -35, -30, -30, -30, -30, -35, -50],
    [-35, -15, 0, 5, 5, 0, -15, -35],
    [-30, 5, 14, 18, 18, 14, 5, -30],
    [-30, 4, 18, 24, 24, 18, 4, -30],
    [-30, 4, 16, 22, 22, 16, 4, -30],
    [-30, 4, 14, 12, 12, 14, 4, -30],
    [-35, -15, 0, 6, 6, 0, -15, -35],
    [-50, -35, -30, -30, -30, -30, -35, -50],
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 2, 6, 10, 10, 6, 2, -10],
    [-10, 8, 8, 12, 12, 8, 8, -10],
    [-10, 2, 14, 12, 12, 14, 2, -10],
    [-10, 8, 10, 8, 8, 10, 8, -10],
    [-10, 10, 2, 6, 6, 2, 10, -10],
    [-20, -10, -18, -10, -10, -18, -10, -20],
  ],
  r: [
    [4, 4, 4, 6, 6, 4, 4, 4],
    [14, 18, 18, 18, 18, 18, 18, 14],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [-4, 0, 0, 2, 2, 0, 0, -4],
    [0, 0, 6, 12, 12, 8, 0, 0],
  ],
  q: [
    [-10, -6, -4, 0, 0, -4, -6, -10],
    [-6, 0, 2, 2, 2, 2, 0, -6],
    [-4, 2, 4, 5, 5, 4, 2, -4],
    [-2, 2, 5, 6, 6, 5, 2, -2],
    [-2, 2, 5, 6, 6, 5, 2, -2],
    [-6, 4, 5, 4, 4, 5, 2, -6],
    [-8, 0, 4, 4, 4, 2, 0, -8],
    [-12, -8, -4, 2, -2, -8, -8, -12],
  ],
}
const REI_MEIO = [
  [-60, -60, -60, -70, -70, -60, -60, -60],
  [-50, -50, -55, -60, -60, -55, -50, -50],
  [-45, -45, -50, -55, -55, -50, -45, -45],
  [-40, -40, -45, -50, -50, -45, -40, -40],
  [-30, -30, -35, -40, -40, -35, -30, -30],
  [-18, -20, -25, -30, -30, -25, -20, -18],
  [10, 8, -8, -15, -15, -8, 8, 10],
  [18, 30, 16, -5, 0, -4, 34, 20],
]
const distanciaDoCentro = (l: number, c: number) => Math.max(3 - l, l - 4) + Math.max(3 - c, c - 4)

/** Valor mais bônus de cada peça (linha: peça + 6) em cada casa, do ponto de vista das brancas. */
const PESO = Array.from({ length: 13 }, (_, i) => {
  const linha = new Int16Array(128)
  const tipo = Math.abs(i - 6)
  if (!tipo || tipo === 6) return linha
  const tabela = CASA[LETRAS[tipo] as keyof typeof CASA]
  for (let l = 0; l < 8; l++)
    for (let c = 0; c < 8; c++) linha[l * 16 + c] = i > 6 ? VALOR[tipo] + tabela[l][c] : -VALOR[tipo] - tabela[7 - l][c]
  return linha
})

const PULOS_CAVALO = [-33, -31, -18, -14, 14, 18, 31, 33]
const RETAS = [-16, -1, 1, 16]
const DIAGONAIS = [-17, -15, 15, 17]
const TODAS = [...RETAS, ...DIAGONAIS]
const PASSOS = [[], [], PULOS_CAVALO, DIAGONAIS, RETAS, TODAS, TODAS]

/** Mexer numa destas casas acaba com o direito ao roque daquele lado. */
const ROQUE = new Uint8Array(128).fill(15)
ROQUE[0x70] = 15 & ~2
ROQUE[0x77] = 15 & ~1
ROQUE[0x74] = 15 & ~3
ROQUE[0x00] = 15 & ~8
ROQUE[0x07] = 15 & ~4
ROQUE[0x04] = 15 & ~12

export const numero = (casa: string) => (8 - +casa[1]) * 16 + casa.charCodeAt(0) - 97

/** Um lance em um número só: casa de saída, casa de chegada e peça da promoção. */
export const codificar = (de: string, para: string, promocao?: string) =>
  numero(de) | (numero(para) << 7) | ((promocao ? LETRAS.indexOf(promocao) : 0) << 14)
export class TempoEsgotado extends Error {}

export class Posicao {
  readonly casas = new Int8Array(128)
  /** 1 para as brancas, -1 para as pretas. */
  private vez = 1
  private roques = 0
  private passagem = -1
  readonly reis = [0, 0]
  private pilha: number[] = []
  private nos = 0
  private prazo = Infinity
  /** Lances quietos que já cortaram um ramo nesta altura: valem ser tentados cedo nos ramos irmãos. */
  private bons: number[] = []

  constructor(fen: string) {
    const [pecas, vez, roques, passagem] = fen.split(' ')
    pecas.split('/').forEach((linha, l) => {
      let c = 0
      for (const x of linha)
        if (x >= '1' && x <= '8') c += +x
        else {
          const tipo = LETRAS.indexOf(x.toLowerCase())
          const cor = x === x.toLowerCase() ? -1 : 1
          this.casas[l * 16 + c] = tipo * cor
          if (tipo === 6) this.reis[cor > 0 ? 0 : 1] = l * 16 + c
          c++
        }
    })
    this.vez = vez === 'w' ? 1 : -1
    for (const r of roques) this.roques |= { K: 1, Q: 2, k: 4, q: 8 }[r] ?? 0
    this.passagem = passagem === '-' ? -1 : numero(passagem)
  }

  /** A partir de agora, a busca para quando o relógio passar deste ponto. */
  limitar(prazo: number) {
    this.prazo = prazo
  }

  fazer(m: number) {
    const { casas, vez } = this
    const de = m & 127
    const para = (m >> 7) & 127
    const promocao = m >> 14
    const p = casas[de]
    this.pilha.push(casas[para], this.roques, this.passagem)
    casas[de] = 0
    casas[para] = promocao ? promocao * vez : p
    const passagem = this.passagem
    this.passagem = -1
    if (p === vez) {
      if (para === passagem) casas[para + 16 * vez] = 0
      else if (de - para === 32 * vez) this.passagem = de - 16 * vez
    } else if (p === 6 * vez) {
      this.reis[vez > 0 ? 0 : 1] = para
      if (para - de === 2) {
        casas[de + 1] = casas[de + 3]
        casas[de + 3] = 0
      } else if (de - para === 2) {
        casas[de - 1] = casas[de - 4]
        casas[de - 4] = 0
      }
    }
    this.roques &= ROQUE[de] & ROQUE[para]
    this.vez = -vez
  }

  desfazer(m: number) {
    const { casas, pilha } = this
    const vez = (this.vez = -this.vez)
    const de = m & 127
    const para = (m >> 7) & 127
    const p = m >> 14 ? vez : casas[para]
    this.passagem = pilha.pop()!
    this.roques = pilha.pop()!
    casas[de] = p
    casas[para] = pilha.pop()!
    if (p === vez && para === this.passagem) casas[para + 16 * vez] = -vez
    else if (p === 6 * vez) {
      this.reis[vez > 0 ? 0 : 1] = de
      if (para - de === 2) {
        casas[de + 3] = casas[de + 1]
        casas[de + 1] = 0
      } else if (de - para === 2) {
        casas[de - 4] = casas[de - 1]
        casas[de - 1] = 0
      }
    }
  }

  /** Alguma peça da cor `por` alcança esta casa? */
  atacada(casa: number, por: number): boolean {
    const { casas } = this
    for (const d of [15 * por, 17 * por]) if (!((casa + d) & 0x88) && casas[casa + d] === por) return true
    for (const d of PULOS_CAVALO) if (!((casa + d) & 0x88) && casas[casa + d] === 2 * por) return true
    for (let i = 0; i < 8; i++) {
      const d = TODAS[i]
      let c = casa + d
      if (!(c & 0x88) && casas[c] === 6 * por) return true
      while (!(c & 0x88)) {
        const p = casas[c] * por
        if (p) {
          if (p === 5 || p === (i < 4 ? 4 : 3)) return true
          break
        }
        c += d
      }
    }
    return false
  }

  /** Casas que a peça em `casa` alcança, ocupadas ou não, sem olhar de quem é a peça de lá. */
  alcance(casa: number): number[] {
    const { casas } = this
    const tipo = Math.abs(casas[casa])
    if (tipo === 1) return [casa - 15 * casas[casa], casa - 17 * casas[casa]].filter((x) => !(x & 0x88))
    const saida: number[] = []
    for (const d of PASSOS[tipo])
      for (let c = casa + d; !(c & 0x88); c += d) {
        saida.push(c)
        if (casas[c] || tipo === 2 || tipo === 6) break
      }
    return saida
  }

  private emXeque = () => this.atacada(this.reis[this.vez > 0 ? 0 : 1], -this.vez)
  /** Depois de `fazer`: quem jogou deixou o próprio rei atacado? Então o lance não valia. */
  private ilegal = () => this.atacada(this.reis[this.vez > 0 ? 1 : 0], this.vez)

  /** Lances que respeitam o movimento de cada peça. Falta conferir se o próprio rei fica seguro. */
  private gerar(soCapturas: boolean): number[] {
    const { casas, vez } = this
    const saida: number[] = []
    for (let de = 0; de < 120; de++) {
      if (de & 0x88) {
        de += 7
        continue
      }
      const tipo = casas[de] * vez
      if (tipo <= 0) continue
      if (tipo === 1) {
        const frente = de - 16 * vez
        const promove = frente >> 4 === (vez > 0 ? 0 : 7)
        const por = (para: number) => {
          const m = de | (para << 7)
          if (promove) for (const t of soCapturas ? [5] : [5, 4, 3, 2]) saida.push(m | (t << 14))
          else saida.push(m)
        }
        if (!casas[frente] && (!soCapturas || promove)) {
          por(frente)
          const longe = frente - 16 * vez
          if (!soCapturas && de >> 4 === (vez > 0 ? 6 : 1) && !casas[longe]) saida.push(de | (longe << 7))
        }
        for (const para of [frente - 1, frente + 1])
          if (!(para & 0x88) && (casas[para] * vez < 0 || para === this.passagem)) por(para)
        continue
      }
      const desliza = tipo >= 3 && tipo <= 5
      for (const d of PASSOS[tipo]) {
        let para = de + d
        while (!(para & 0x88)) {
          const alvo = casas[para] * vez
          if (alvo > 0) break
          if (alvo < 0 || !soCapturas) saida.push(de | (para << 7))
          if (alvo < 0 || !desliza) break
          para += d
        }
      }
      if (tipo === 6 && !soCapturas) {
        const meus = vez > 0 ? this.roques : this.roques >> 2
        if (!(meus & 3) || this.atacada(de, -vez)) continue
        if (meus & 1 && !casas[de + 1] && !casas[de + 2] && !this.atacada(de + 1, -vez)) saida.push(de | ((de + 2) << 7))
        if (meus & 2 && !casas[de - 1] && !casas[de - 2] && !casas[de - 3] && !this.atacada(de - 1, -vez))
          saida.push(de | ((de - 2) << 7))
      }
    }
    return saida
  }

  /** Só os lances permitidos. Usado nos testes e para saber se ainda há algum. */
  permitidos(): number[] {
    return this.gerar(false).filter((m) => {
      this.fazer(m)
      const vale = !this.ilegal()
      this.desfazer(m)
      return vale
    })
  }

  /** Nota da posição em centésimos de peão, do ponto de vista de quem tem a vez. */
  avaliar(): number {
    const { casas, reis } = this
    let nota = 0
    let brancas = 0
    let pretas = 0
    for (let i = 0; i < 120; i++) {
      if (i & 0x88) {
        i += 7
        continue
      }
      const p = casas[i]
      if (!p) continue
      nota += PESO[p + 6][i]
      if (p > 1) brancas += VALOR[p]
      else if (p < -1) pretas += VALOR[-p]
    }
    const final = brancas + pretas < 2600
    for (const sinal of [1, -1]) {
      const meu = reis[sinal > 0 ? 0 : 1]
      const [l, c] = [meu >> 4, meu & 15]
      // No meio do jogo o rei se esconde; no final ele vai para o centro ajudar.
      nota += sinal * (final ? 20 - 9 * distanciaDoCentro(l, c) : REI_MEIO[sinal > 0 ? l : 7 - l][c])
      // Contra um rei quase sozinho: empurrar para a borda e aproximar o próprio rei.
      if ((sinal > 0 ? pretas : brancas) === 0 && (sinal > 0 ? brancas : pretas) >= 500) {
        const outro = reis[sinal > 0 ? 1 : 0]
        const [ol, oc] = [outro >> 4, outro & 15]
        nota += sinal * (14 * distanciaDoCentro(ol, oc) + 5 * (14 - Math.abs(ol - l) - Math.abs(oc - c)))
      }
    }
    return nota * this.vez
  }

  /** Sobrou alguma peça além do rei e dos peões? Sem ela, é preciso conferir se não é afogamento. */
  private temPeca() {
    for (let i = 0; i < 120; i++) {
      const p = this.casas[i] * this.vez
      if (p > 1 && p < 6) return true
    }
    return false
  }

  /** Capturas valiosas e promoções primeiro: a poda corta muito mais. */
  private ordenar(lances: number[], altura: number): number[] {
    const { casas } = this
    return lances
      .map((m) => {
        const alvo = Math.abs(casas[(m >> 7) & 127])
        let peso = alvo ? 1000 + VALOR[alvo] * 10 - VALOR[Math.abs(casas[m & 127])] : 0
        if (m >> 14) peso += VALOR[m >> 14] * 10
        if (!peso && this.bons[altura] === m) peso = 900
        return [peso, m] as const
      })
      .sort((a, b) => b[0] - a[0])
      .map((x) => x[1])
  }

  private conferirRelogio() {
    if ((++this.nos & 511) === 0 && performance.now() > this.prazo) throw new TempoEsgotado()
  }

  /** Continua só pelas capturas (e pelas fugas de xeque), para não parar a conta no meio de uma troca. */
  quieta(alfa: number, beta: number, altura = 0, resto = 8): number {
    this.conferirRelogio()
    const xeque = resto > 0 && this.emXeque()
    const parado = this.avaliar()
    if (!xeque) {
      if (resto === 8 && !this.temPeca() && !this.permitidos().length) return 0
      if (parado >= beta || resto === 0) return parado
      alfa = Math.max(alfa, parado)
    }
    let achou = false
    for (const m of this.ordenar(this.gerar(!xeque), altura)) {
      const alvo = Math.abs(this.casas[(m >> 7) & 127]) || 1
      // Nem ganhando a peça de graça a nota alcança o que já está garantido: nem vale a conta.
      if (!xeque && parado + VALOR[alvo] + (m >> 14 ? 800 : 0) + 150 < alfa) continue
      this.fazer(m)
      if (this.ilegal()) {
        this.desfazer(m)
        continue
      }
      achou = true
      let nota: number
      try {
        nota = -this.quieta(-beta, -alfa, altura + 1, resto - 1)
      } finally {
        this.desfazer(m)
      }
      alfa = Math.max(alfa, nota)
      if (alfa >= beta) break
    }
    return xeque && !achou ? -MATE + altura : alfa
  }

  buscar(prof: number, alfa: number, beta: number, altura: number): number {
    if (prof <= 0) return this.quieta(alfa, beta, altura)
    this.conferirRelogio()
    let achou = false
    for (const m of this.ordenar(this.gerar(false), altura)) {
      this.fazer(m)
      if (this.ilegal()) {
        this.desfazer(m)
        continue
      }
      achou = true
      let nota: number
      try {
        nota = -this.buscar(prof - 1, -beta, -alfa, altura + 1)
      } finally {
        this.desfazer(m)
      }
      alfa = Math.max(alfa, nota)
      if (alfa >= beta) {
        if (!this.casas[(m >> 7) & 127]) this.bons[altura] = m
        break
      }
    }
    if (!achou) return this.emXeque() ? -MATE + altura : 0
    return alfa
  }
}
