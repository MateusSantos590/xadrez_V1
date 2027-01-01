/**
 * Gera os ícones de instalação e a imagem que aparece quando alguém compartilha o link.
 * Uso: npm run build:arquivo && node scripts/gerar-icones.mjs (precisa do Playwright)
 */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const destino = (nome) => resolve(raiz, 'public/icones', nome)
const fonte = async (nome) =>
  `data:font/woff2;base64,${(await readFile(resolve(raiz, `src/fontes/${nome}.woff2`))).toString('base64')}`

// O mesmo desenho do ícone da aba: o salto do cavalo, em L.
const salto = `<path d='M13 30V12h14' fill='none' stroke='#fafaf0' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/><circle cx='13' cy='29.5' r='4.6' fill='#f7cf46'/>`
const icone = (canto, recuo) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${-recuo} ${-recuo} ${40 + 2 * recuo} ${40 + 2 * recuo}' width='100%' height='100%' style='display:block'><rect x='${-recuo}' y='${-recuo}' width='${40 + 2 * recuo}' height='${40 + 2 * recuo}' rx='${canto}' fill='#769656'/>${salto}</svg>`

const navegador = await chromium.launch()
const p = await navegador.newPage()
for (const [nome, lado, canto, recuo] of [
  ['icone-192.png', 192, 9, 0],
  ['icone-512.png', 512, 9, 0],
  // O Android recorta em círculo e o iPhone arredonda sozinho: aqui o fundo vai até a borda.
  ['mascara-512.png', 512, 0, 7],
  ['apple-180.png', 180, 0, 2],
]) {
  await p.setViewportSize({ width: lado, height: lado })
  await p.setContent(`<body style='margin:0;background:transparent'>${icone(canto, recuo)}</body>`)
  await p.screenshot({ path: destino(nome), omitBackground: true })
}

// Os rostos vêm do próprio site, para a imagem nunca ficar diferente dele.
await p.setViewportSize({ width: 1200, height: 630 })
await p.goto(`${pathToFileURL(resolve(raiz, 'dist-arquivo/index.html')).href}#jogar`)
await p.locator('.rosto .retrato').first().waitFor()
const rostos = await p.evaluate(() => {
  // As cores vêm da folha de estilo: fora do site, cada forma precisa levar a sua.
  const pintar = (e) => {
    const { fill, stroke, strokeWidth, strokeLinecap, strokeLinejoin, opacity } = getComputedStyle(e)
    Object.assign(e.style, { fill, stroke, strokeWidth, strokeLinecap, strokeLinejoin, opacity })
  }
  return [...document.querySelectorAll('.rosto svg')].map((r) => {
    r.querySelectorAll('*').forEach(pintar)
    return r.outerHTML
  })
})
await p.goto('about:blank')
await p.setContent(`<style>
  @font-face { font-family: M; src: url(${await fonte('montserrat-latin')}); font-weight: 600 900 }
  @font-face { font-family: I; src: url(${await fonte('inter-latin')}); font-weight: 400 700 }
  body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 64px 72px; display: grid; align-content: space-between; background: #312e2b; color: #fff; font-family: I }
  .marca { display: flex; align-items: center; gap: 20px; font: 800 36px M }
  .marca div { width: 68px; height: 68px }
  h1 { font: 900 84px/1.04 M; margin: 0; letter-spacing: -0.02em }
  p { margin: 20px 0 0; font-size: 34px; color: #d4d2cf }
  .rostos { display: grid; grid-template-columns: repeat(6, 1fr); gap: 20px }
  .rostos svg { display: block; width: 100%; height: auto; border-radius: 14px }
</style>
<div class='marca'><div>${icone(9, 0)}</div>Xadrez Fácil</div>
<div><h1>Aprenda xadrez<br>jogando, do zero.</h1><p>Uma regra por vez, direto no tabuleiro. Sem cadastro.</p></div>
<div class='rostos'>${rostos.join('')}</div>`)
await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: destino('previa.png') })
await navegador.close()
