/**
 * Desenha arte/passeio.png a partir do mesmo percurso usado no site (src/dados/passeio.ts).
 * Uso: node scripts/gerar-arte.mjs <pasta com InstrumentSans-Regular.ttf e GeistMono-Regular.ttf>
 */
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const fontes = resolve(process.argv[2])
const PASSEIO = JSON.parse(readFileSync('src/dados/passeio.ts', 'utf8').match(/\[[\d,\s]+\]/)[0].replace(/,\s*\]/, ']'))

const [L, A, M] = [2400, 3200, 330]
const C = (L - 2 * M) / 7
const TOPO = 500
const xy = PASSEIO.map((i) => [M + (i % 8) * C, TOPO + (i >> 3) * C])
const N = 64
const f = (n) => n.toFixed(2)

// Cor ao longo do percurso: verde, creme e de volta, para que o fim encontre o começo sem degrau.
const mistura = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const cor = (t) => {
  const k = 0.5 - 0.5 * Math.cos(2 * Math.PI * t)
  const [v, m, c] = [[104, 140, 72], [168, 190, 128], [240, 238, 214]]
  return `rgb(${k < 0.5 ? mistura(v, m, k * 2) : mistura(m, c, k * 2 - 1)})`
}

// Cruzamentos, com alternância rigorosa de cima e de baixo ao longo do percurso.
const cruz = []
for (let i = 0; i < N; i++)
  for (let j = i + 1; j < N; j++) {
    if (j === i + 1 || (i === 0 && j === N - 1)) continue
    const [[x1, y1], [x2, y2]] = [xy[i], xy[(i + 1) % N]]
    const [[x3, y3], [x4, y4]] = [xy[j], xy[(j + 1) % N]]
    const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3)
    if (Math.abs(d) < 1e-6) continue
    const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d
    const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d
    if (t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999) cruz.push({ i, t, j, u })
  }
const visitas = cruz.flatMap((c, k) => [{ k, s: c.i, t: c.t }, { k, s: c.j, t: c.u }]).sort((a, b) => a.s + a.t - b.s - b.t)
const deCima = visitas.filter((_, n) => n % 2 === 0)

const fundo = '#272522'
const FIOS = [-16, -8, 0, 8, 16]
const FOLGA = 27 // meia largura do vão que a fita de cima abre na de baixo
const RAIO = 25

// Cada fio é uma reta paralela ao salto. Onde passa por baixo, é cortado rente à borda da fita de cima.
const direcao = (s) => {
  const [[x1, y1], [x2, y2]] = [xy[s], xy[(s + 1) % N]]
  const n = Math.hypot(x2 - x1, y2 - y1)
  return { x: x1, y: y1, dx: (x2 - x1) / n, dy: (y2 - y1) / n, n }
}
const cima = new Set(deCima.map(({ k, s }) => `${k}:${s}`))
// Três fitas que se cruzam quase no mesmo ponto, cada uma por cima da próxima, se cortariam em círculo
// e deixariam um buraco. Nesses trios um cruzamento é invertido, até existir uma ordem clara.
const lugar = (c) => [0, 1].map((e) => xy[c.i][e] + (xy[(c.i + 1) % N][e] - xy[c.i][e]) * c.t)
const longe = (a, b) => Math.hypot(lugar(a)[0] - lugar(b)[0], lugar(a)[1] - lugar(b)[1])
const entre = (i, j) => cruz.findIndex((c) => (c.i === i && c.j === j) || (c.i === j && c.j === i))
const trios = []
for (let i = 0; i < N; i++)
  for (let j = i + 1; j < N; j++)
    for (let k = j + 1; k < N; k++) {
      const lados = [entre(i, j), entre(j, k), entre(i, k)]
      if (lados.includes(-1)) continue
      const [a, b, c] = lados.map((n) => cruz[n])
      if (Math.max(longe(a, b), longe(b, c), longe(a, c)) < 110) trios.push({ fitas: [i, j, k], lados })
    }
const vitorias = ({ fitas, lados }) => fitas.map((s) => lados.filter((k) => cima.has(`${k}:${s}`)).length)
for (let volta = 0, mudou = true; mudou && volta < 50; volta++) {
  mudou = false
  for (const trio of trios)
    if (vitorias(trio).every((v) => v === 1)) {
      const k = trio.lados[volta % 3]
      for (const s of [cruz[k].i, cruz[k].j]) cima[cima.has(`${k}:${s}`) ? 'delete' : 'add'](`${k}:${s}`)
      mudou = true
    }
}
let linhas = ''
for (let s = 0; s < N; s++) {
  const d = direcao(s)
  const porCima = cruz.flatMap((c, k) => {
    if (c.i !== s && c.j !== s) return []
    return cima.has(`${k}:${s}`) ? [] : [direcao(c.i === s ? c.j : c.i)]
  })
  /** Trechos visíveis do fio que corre a uma distância `o` do eixo do salto. */
  const visivel = (o) => {
    const [px, py] = [d.x - d.dy * o, d.y + d.dx * o]
    const borda = Math.sqrt(RAIO ** 2 - o ** 2)
    let partes = [[borda, d.n - borda]]
    for (const q of porCima) {
      const seno = d.dx * q.dy - d.dy * q.dx
      const centro = ((q.x - px) * q.dy - (q.y - py) * q.dx) / seno
      const m = FOLGA / Math.abs(seno)
      partes = partes.flatMap(([i, g]) => [[i, Math.min(g, centro - m)], [Math.max(i, centro + m), g]].filter(([x, y]) => y > x))
    }
    return { px, py, partes }
  }
  // Um pedaço de fita só aparece se os cinco fios couberem nele; senão viraria fiapo solto.
  const fios = FIOS.map(visivel)
  const inteiros = fios[2].partes.filter(([i, g]) => fios.every((x) => x.partes.some(([a, b]) => b - a > 9 && a < g && b > i)))
  for (const { px, py, partes } of fios)
    for (const [i, g] of partes.filter(([a, b]) => inteiros.some(([x, y]) => a < y && b > x)))
      linhas += `<line x1="${f(px + d.dx * i)}" y1="${f(py + d.dy * i)}" x2="${f(px + d.dx * g)}" y2="${f(py + d.dy * g)}" stroke="${cor((s + (i + g) / 2 / d.n) / N)}"/>`
}

// Todos os 168 saltos possíveis, quase invisíveis: o que a linha poderia ter sido.
let saltos = ''
for (let i = 0; i < 64; i++)
  for (const [dx, dy] of [[1, 2], [2, 1], [2, -1], [1, -2]]) {
    const [x, y] = [(i % 8) + dx, (i >> 3) + dy]
    if (x < 0 || y < 0 || x > 7 || y > 7) continue
    saltos += `<line x1="${f(M + (i % 8) * C)}" y1="${f(TOPO + (i >> 3) * C)}" x2="${f(M + x * C)}" y2="${f(TOPO + y * C)}"/>`
  }

const nos = xy.map(([x, y], i) =>
  i === 0
    ? `<circle cx="${f(x)}" cy="${f(y)}" r="30" fill="#f7cf46"/><circle cx="${f(x)}" cy="${f(y)}" r="9" fill="${fundo}"/>`
    : `<circle cx="${f(x)}" cy="${f(y)}" r="${RAIO}" fill="${fundo}" stroke="${cor(i / N)}" stroke-width="3"/><text x="${f(x)}" y="${f(y + 6.6)}" class="n" fill="${cor(i / N)}">${i + 1}</text>`).join('')

// A segunda escrita: cada salto é um pequeno L, com a perna longa e a curta na direção real.
const LIN = 2628
const passo = (L - 2 * M) / 31
const glifos = PASSEIO.map((p, i) => {
  const q = PASSEIO[(i + 1) % N]
  const [dx, dy] = [(q % 8) - (p % 8), (q >> 3) - (p >> 3)]
  const [cx, cy] = [M + (i % 32) * passo, LIN + Math.floor(i / 32) * 112]
  const k = 13
  const [ox, oy] = [cx - (dx * k) / 2, cy - (dy * k) / 2]
  const meio = Math.abs(dx) === 2 ? [ox + dx * k, oy] : [ox, oy + dy * k]
  return `<path d="M${f(ox)} ${f(oy)}L${meio.map(f)}L${f(ox + dx * k)} ${f(oy + dy * k)}" stroke="${cor((i + 0.5) / N)}"/><circle cx="${f(ox)}" cy="${f(oy)}" r="4.4" fill="${i ? cor((i + 0.5) / N) : '#f7cf46'}"/>`
}).join('')

const regua = [...Array(8)].map((_, i) => {
  const [x, y] = [M + i * C, TOPO + i * C]
  return `<text x="${f(x)}" y="${TOPO + 7 * C + 138}" class="r">${'abcdefgh'[i]}</text><text x="${M - 138}" y="${f(y + 9)}" class="r">${8 - i}</text>`
}).join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}" viewBox="0 0 ${L} ${A}">
<rect width="100%" height="100%" fill="${fundo}"/>
<g stroke="#eeeed2" stroke-opacity=".085" stroke-width="1.6">${saltos}</g>
<g stroke-width="3.1">${linhas}</g>${nos}
<g fill="#8f8b80">${regua}</g>
<g fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${glifos}</g>
<g fill="#e8e6e1"><text x="${M - 12}" y="312" class="t">Salto contínuo</text></g>
<g fill="#8f8b80"><text x="${L - M + 12}" y="312" class="m" text-anchor="end">64 casas, 64 saltos, 1 linha</text>
<text x="${M - 12}" y="${LIN + 262}" class="m">Leia da esquerda para a direita, a partir do ponto amarelo</text>
<text x="${L - M + 12}" y="${LIN + 262}" class="m" text-anchor="end">Xadrez Fácil</text></g>
</svg>`
const html = `<style>@font-face{font-family:I;src:url(file://${fontes}/InstrumentSans-Regular.ttf)}@font-face{font-family:G;src:url(file://${fontes}/GeistMono-Regular.ttf)}
body{margin:0}svg{display:block}.t{font:64px I;letter-spacing:-.01em}.m{font:27px I}.r{font:27px G;text-anchor:middle}.n{font:19px G;text-anchor:middle}</style>${svg}`

const { writeFileSync, rmSync } = await import('node:fs')
writeFileSync('arte/tmp.html', html)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: L, height: A } })
await p.goto('file://' + resolve('arte/tmp.html'))
await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: 'arte/passeio.png' })
await b.close()
rmSync('arte/tmp.html')
console.log(cruz.length, 'cruzamentos;', trios.length, 'trios;', trios.filter((x) => vitorias(x).every((v) => v === 1)).length, 'buracos')
