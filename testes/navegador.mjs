/**
 * Teste de ponta a ponta: abre o site já compilado e usa como um aluno usaria.
 * Precisa do Playwright (npm i -D playwright && npx playwright install chromium).
 * Uso: npm run build && npm run build:arquivo && npm run test:e2e
 * Para rodar só algumas cenas: "-- cenas menu,licoes". Para rodar em partes: acrescente "-- jogos" (partidas completas), "-- temas" (os 360 exercícios; "-- temas 0" e "-- temas 1" fazem metade cada) ou "-- cenas" (o resto).
 */
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import http from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createServer } from 'vite'

const { chromium, devices } = createRequire(import.meta.url)('playwright')
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ARQUIVO = resolve(raiz, 'dist-arquivo/index.html')

// Imita o GitHub Pages: uma subpasta, por http. ALVO=dist-arquivo roda as mesmas cenas na versão de um arquivo só.
const ALVO = resolve(raiz, process.env.ALVO ?? 'dist')
const PASTA = '/xadrez_V1/'
const TIPOS = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  woff2: 'font/woff2',
  png: 'image/png',
  webmanifest: 'application/manifest+json',
}
const arquivos = new Map()
for (const f of await readdir(ALVO, { recursive: true, withFileTypes: true }))
  if (f.isFile()) {
    const caminho = join(f.parentPath, f.name)
    arquivos.set(PASTA + relative(ALVO, caminho), await readFile(caminho))
  }
/** Troca um arquivo só para quem pedir: serve para simular uma versão nova do site. */
const servir = (trocas = {}) =>
  new Promise((pronto) => {
    const s = http.createServer((pedido, r) => {
      const { pathname } = new URL(pedido.url, 'http://local')
      const nome = pathname === PASTA ? `${PASTA}index.html` : pathname
      const conteudo = trocas[nome] ?? arquivos.get(nome)
      if (!conteudo) return r.writeHead(404).end()
      r.setHeader('content-type', TIPOS[nome.split('.').at(-1)] ?? 'application/octet-stream')
      r.setHeader('cache-control', 'max-age=600').end(conteudo)
    })
    s.listen(0, '127.0.0.1', () => pronto(s))
  })
const enderecoDe = (s) => `http://127.0.0.1:${s.address().port}${PASTA}`
const servidor = await servir()
const URL_SITE = enderecoDe(servidor)

// Usa os próprios dados e o motor do site para saber o que esperar.
const vite = await createServer({
  root: raiz,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
})
const carregar = (p) => vite.ssrLoadModule(p)
const { exercicio } = await carregar('/src/dados/exercicios.ts')
const { DIFICULDADES, IDS_DE_EXERCICIOS, TEMAS } = await carregar('/src/dados/temas.ts')
const { ABERTURAS, FINAIS } = await carregar('/src/dados/praticas.ts')
const { LINHAS } = await carregar('/src/dados/aberturas.ts')
const { SAIDAS } = await carregar('/src/dados/saidas.ts')
const { METODOS } = await carregar('/src/dados/finais.ts')
const { emFoco, lerEndereco } = await carregar('/src/estado/aba.ts')
const { interpretar, resumo } = await carregar('/src/estado/progresso.ts')
const { aconselhar } = await carregar('/src/xadrez/tabela.ts')
const { LICOES } = await carregar('/src/dados/licoes.ts')
const { REVISAO } = await carregar('/src/dados/revisao.ts')
const { PECAS_LICOES, ESPECIAIS } = await carregar('/src/dados/pecas.ts')
const { criarJogo, comVezDe, sanPt } = await carregar('/src/xadrez/regras.ts')
const { analisar } = await carregar('/src/xadrez/motor.ts')

const { castigo } = await carregar('/src/xadrez/explicar.ts')
const MISTOS = Array.from({ length: 240 }, (_, i) => exercicio(`misto-${Math.floor(i / 24)}-${i % 24}`))
/** Um lance errado que custa uma peça, para ver o aviso. */
const ENTREGA = criarJogo(exercicio('capturas-m2').fen)
  .moves({ verbose: true })
  .filter((l) => !l.promotion && l.from + l.to !== exercicio('capturas-m2').solucao[0].slice(0, 4))
  .map((lance) => ({ lance, texto: castigo(lance)?.texto }))
  .find((x) => x.texto)

// Cada computador arredonda a largura das letras de um jeito. Fixo aqui, para o resultado ser igual em todos.
const navegador = await chromium.launch({ args: ['--font-render-hinting=none'] })
const letrasLargas = await chromium.launch({ args: ['--font-render-hinting=full'] })
const falhas = []
const conferir = (ok, texto) => {
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${texto}`)
  if (!ok) falhas.push(texto)
}

async function abrir({ aba, semente, rapido, salvo, silencioso, fraco, em = navegador, ...opcoes } = {}) {
  const contexto = await em.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...opcoes })
  // As esperas do site são para dar tempo de ler. Aqui elas passam dez vezes mais depressa.
  if (rapido)
    await contexto.addInitScript(() => {
      const original = window.setTimeout
      window.setTimeout = (f, ms, ...resto) => original(f, ms / 10, ...resto)
    })
  if (fraco) await contexto.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { value: 2 }))
  if (semente)
    await contexto.addInitScript((s) => {
      // A sorte fixa não alcança o worker. Sem ele, o site faz a conta na própria página, e isso também fica testado.
      delete window.Worker
      Math.random = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
      const original = window.setTimeout
      window.setTimeout = (f, ms, ...resto) => original(f, ms / 15, ...resto)
    }, semente)
  if (salvo)
    await contexto.addInitScript((s) => {
      // Só na primeira carga: recarregar precisa encontrar o que o site guardou.
      if (localStorage.getItem('teste:preparado')) return
      localStorage.setItem('teste:preparado', '1')
      Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v)))
    }, salvo)
  contexto.setDefaultTimeout(12_000)
  const p = await contexto.newPage()
  p.on('pageerror', (e) => conferir(false, `erro na página: ${e.message}`))
  p.on('console', (m) => m.type() === 'error' && !silencioso && conferir(false, `console: ${m.text()}`))
  await p.goto(URL_SITE + (aba ? `#${aba}` : ''))
  return p
}
const casa = (area, c) => area.locator(`[data-casa="${c}"]`)
async function lancar(area, l) {
  const uci = typeof l === 'string' ? l : l.from + l.to + (l.promotion ?? '')
  await casa(area, uci.slice(0, 2)).click()
  await casa(area, uci.slice(2, 4)).click()
  if (uci[4])
    await area.locator('.promocao button', { hasText: { q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo' }[uci[4]] }).click()
}
const alvos = (area) => area.locator('[data-alvo]').evaluateAll((els) => els.map((e) => e.dataset.casa).sort())
/** O resultado de uma tarefa: a faixa colorida embaixo do tabuleiro, com a palavra, o motivo e os botões. */
const resultado = (area, tom) => area.locator(`.base[data-tom="${tom}"] .resultado`)
/** Abre um endereço do site sem recarregar, como um link faria. */
const abrirEndereco = async (p, endereco) => {
  await p.evaluate((e) => void (location.hash = e), endereco)
  await p.waitForFunction((foco) => document.documentElement.hasAttribute('data-foco') === foco, emFoco(lerEndereco(endereco)))
  // O código dos exercícios chega separado: a tarefa só está aberta quando o título dela aparece.
  await p.locator('.tela:not([hidden]) h1').first().waitFor()
}
const guardado = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('xadrez-facil:v1') ?? '{}'))

/** Joga até o mate conferindo, a cada lance, os destaques e a lista de lances. */
async function partidaCompleta(semente, querPromover) {
  // Só aqui o relógio da página anda mais rápido; o ritmo real é medido em controlesDaPartida.
  const p = await abrir({ aba: 'jogar', semente })
  const area = p.locator('#jogar')
  const espelho = criarJogo()
  let roque = false
  let promocao = false
  let destaques = true
  const lista = () => area.locator('.lances li button').allTextContents()
  for (let n = 0; n < 150 && !espelho.isGameOver(); n++) {
    const lances = espelho.moves({ verbose: true })
    // Quem quer promover adia o mate até o peão chegar ao fim.
    const adiar = querPromover && !promocao
    const notas = analisar(espelho, 2, 250).filter((x) => !adiar || !x.san.endsWith('#'))
    if (!notas.length) notas.push({ san: lances[0].san, nota: 0 })
    const bom = (san) => notas.find((x) => x.san === san)?.nota > notas[0].nota - 120
    const material = espelho
      .board()
      .flat()
      .filter((x) => x?.color === 'b' && !'pk'.includes(x.type)).length
    const l =
      lances.find((x) => x.san.endsWith('#') && !adiar) ??
      lances.find((x) => x.isKingsideCastle() || x.isQueensideCastle()) ??
      lances.find((x) => x.promotion === 'q' && (bom(x.san) || adiar)) ??
      // Com a partida ganha, avança peões para testar também a promoção.
      (adiar &&
        material <= 1 &&
        notas.map((x) => lances.find((y) => y.san === x.san)).find((x) => x.piece === 'p' && bom(x.san))) ??
      null
    const lance = l || lances.find((x) => x.san === notas[0].san)
    if (n % 4 === 0) {
      await casa(area, lance.from).click()
      const certo = [...new Set(lances.filter((x) => x.from === lance.from).map((x) => x.to))].sort()
      if (JSON.stringify(await alvos(area)) !== JSON.stringify(certo)) destaques = false
      await casa(area, lance.from).click()
    }
    await lancar(area, lance)
    // Contra um iniciante o professor pode parar o jogo. Aqui o lance é sempre de propósito.
    const manter = area.getByRole('button', { name: 'Manter meu lance' })
    const meios = espelho.history().length + 2
    await p.waitForFunction(
      (t) =>
        document.querySelectorAll('#jogar .lances li button').length >= t ||
        document.querySelector('#jogar [data-pausa], #jogar .fim'),
      meios,
      { timeout: 15000 },
    )
    if (await manter.isVisible()) await manter.click()
    roque ||= lance.isKingsideCastle() || lance.isQueensideCastle()
    promocao ||= !!lance.promotion
    espelho.move(lance)
    if (espelho.isGameOver()) break
    const total = espelho.history().length + 1
    await p.waitForFunction((t) => document.querySelectorAll('#jogar .lances li button').length >= t, total, { timeout: 15000 })
    const texto = (await lista()).at(-1)
    espelho.move(espelho.moves().find((s) => sanPt(s) === texto))
  }
  const fim = await area.locator('.fim p').first().textContent()
  const mate = espelho.isCheckmate() && espelho.turn() === 'b'
  if (mate) conferir(fim.includes('Você venceu'), 'mensagem de vitória aparece')
  conferir(destaques, 'destaques iguais aos lances legais durante a partida')
  conferir(espelho.isGameOver(), `partida terminou: ${espelho.history().length} meios-lances, “${fim}”`)
  await area.locator('.fim').getByRole('button', { name: 'Ver tabuleiro' }).click()
  await area.getByRole('button', { name: 'Jogar de novo' }).click()
  conferir(
    (await area.locator('[data-casa="e2"]').getAttribute('aria-label')).startsWith('Peão branco'),
    'jogar de novo volta à posição inicial',
  )
  await p.context().close()
  return { mate, roque, promocao }
}

async function controlesDaPartida() {
  const p = await abrir({ aba: 'jogar' })
  const area = p.locator('#jogar')
  await area.getByRole('button', { name: 'Começar partida' }).click()
  await area.getByRole('button', { name: 'Dica', exact: true }).click()
  await area.locator('.setas').waitFor()
  conferir((await area.locator('.balao[data-tom="dica"]').textContent()).length > 30, 'dica mostra seta e explicação')
  await casa(area, 'e2').click()
  const t = Date.now()
  await casa(area, 'e4').click()
  await area.locator('.balao', { hasText: 'O computador jogou' }).waitFor()
  const espera = Date.now() - t
  conferir(espera >= 600 && espera < 4000, `computador responde em ritmo humano (${espera} ms)`)
  await area.getByRole('button', { name: 'Desfazer lance' }).click()
  conferir((await casa(area, 'e2').getAttribute('aria-label')) === 'Peão branco em e2', 'desfazer volta o lance dos dois')
  await area.getByRole('button', { name: 'Virar tabuleiro' }).click()
  conferir((await area.locator('.casa').first().getAttribute('data-casa')) === 'h1', 'virar tabuleiro')
  await area.getByRole('button', { name: 'Virar tabuleiro' }).click()

  // Arrastar e soltar
  await casa(area, 'd2').scrollIntoViewIfNeeded()
  const [a, b] = [await casa(area, 'd2').boundingBox(), await casa(area, 'd4').boundingBox()]
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await p.mouse.down()
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 })
  await p.mouse.up()
  conferir((await casa(area, 'd4').getAttribute('aria-label')).startsWith('Peão branco'), 'arrastar e soltar')

  // Olhar lances antigos não mexe na partida
  await area.locator('.balao', { hasText: 'O computador jogou' }).waitFor()
  const antes = await area.locator('.lances li button').count()
  await area.getByRole('button', { name: 'Ir para o começo' }).click()
  const vazia = (await casa(area, 'd4').getAttribute('aria-label')).includes('vazia')
  const parado = (await area.locator('[data-minha]').count()) === 0
  await area.locator('.lances li button').first().click()
  const primeiro = (await casa(area, 'd4').getAttribute('aria-label')).startsWith('Peão branco')
  await area.getByRole('button', { name: 'Ir para o lance atual' }).click()
  conferir(
    vazia && parado && primeiro && antes === 2 && (await area.locator('[data-minha]').count()) === 16,
    'dá para rever lances antigos e voltar à partida',
  )

  // Abrir "Nova partida" não apaga a atual: só "Começar outra partida" faz isso
  await area.getByRole('button', { name: 'Nova partida' }).click()
  await area.locator('.rosto', { hasText: 'Dona Torre' }).click()
  conferir(
    (await casa(area, 'd4').getAttribute('aria-label')).startsWith('Peão branco') &&
      (await area.locator('.tab .nivel').textContent()) === 'nível 1',
    'escolher outro adversário não apaga a partida em andamento',
  )
  await area.getByRole('link', { name: 'Voltar à partida' }).click()
  await p.reload()
  conferir(
    (await casa(area, 'd4').getAttribute('aria-label')).startsWith('Peão branco') &&
      (await area.getByText('Sua partida continua de onde parou.').isVisible()),
    'recarregar retoma a partida',
  )
  await area.getByRole('button', { name: 'Nova partida' }).click()
  await area.locator('.rosto', { hasText: 'Dona Torre' }).click()
  await area.getByRole('button', { name: 'Começar outra partida' }).click()
  conferir(
    (await casa(area, 'd4').getAttribute('aria-label')).includes('vazia') &&
      (await area.locator('.tab .nivel').textContent()) === 'nível 4',
    'começar partida limpa o tabuleiro e troca o nível',
  )
  // Lance impossível: explica em vez de só recusar
  await lancar(area, 'a1a5')
  conferir((await area.locator('.balao').first().textContent()).includes('linha reta'), 'lance impossível é explicado')

  // Só com o teclado
  await casa(area, 'e2').focus()
  await p.keyboard.press('Enter')
  await p.keyboard.press('ArrowUp')
  await p.keyboard.press('ArrowUp')
  await p.keyboard.press('Enter')
  conferir((await casa(area, 'e4').getAttribute('aria-label')).startsWith('Peão branco'), 'joga pelo teclado')

  // De pretas, o computador começa
  await area.getByRole('button', { name: 'Nova partida' }).click()
  await area.locator('.escolha', { hasText: 'Pretas' }).click()
  await area.getByRole('button', { name: /^Começar (outra )?partida$/ }).click()
  await area.locator('.balao', { hasText: 'O computador jogou' }).waitFor()
  conferir((await area.locator('.casa').first().getAttribute('data-casa')) === 'h1', 'jogando de pretas, o computador abre')

  await area.getByText('Como ler os lances e a barra').click()
  await p.locator('#jogar .termo:visible').first().click()
  conferir(await p.locator('.glossario').isVisible(), 'glossário abre ao tocar na palavra')
  await p.context().close()
}

/** Partida quase ganha, em que as brancas já deixaram passar um mate: vence, revê o erro e joga dali. */
async function revisaoDaPartida() {
  const p = await abrir({
    aba: 'jogar/partida',
    salvo: {
      'xadrez-facil:partida': { humano: 'w', nivel: 'facil', lances: ['e4', 'e5', 'Bc4', 'a6', 'Qf3', 'h6', 'a3', 'b6'] },
    },
  })
  const area = p.locator('#jogar')
  await lancar(area, 'f3f7')
  await area.locator('.fim').getByRole('button', { name: 'Rever erros' }).click()
  const fala = area.getByText('você jogou a3')
  await fala.waitFor()
  conferir(
    (await area.locator('.setas [data-tom]').count()) === 2 &&
      (await casa(area, 'a3').locator('[data-tipo="grave"]').isVisible()) &&
      (await casa(area, 'f7').locator('[data-tipo="melhor"]').isVisible()),
    'revisão mostra o erro e o lance melhor com setas e selos',
  )
  await area.getByRole('button', { name: 'Jogar a partir daqui' }).click()
  await lancar(area, 'f3f7')
  conferir((await area.locator('.fim p').first().textContent()).includes('Você venceu'), 'dá para voltar ao erro e jogar melhor')
  await p.context().close()
}

/** Com o rei atacado, a dica entra no mesmo balão do aviso. */
async function dicaNoXeque() {
  const p = await abrir({
    aba: 'jogar/partida',
    salvo: { 'xadrez-facil:partida': { humano: 'w', nivel: 'peao', lances: ['e4', 'e5', 'd4', 'Bb4+'] } },
  })
  const area = p.locator('#jogar')
  await area.getByRole('button', { name: 'Dica', exact: true }).click()
  await area.locator('.setas').waitFor()
  const texto = await area.locator('.balao').first().textContent()
  conferir(
    texto.includes('Xeque! Seu rei está em perigo') && / para /.test(texto),
    `em xeque, a dica aparece junto do aviso: ${texto.slice(0, 110)}`,
  )
  await p.context().close()
}

/** Contra um iniciante, o professor para o jogo quando o lance perde uma peça, e a pessoa decide. */
async function pausaDoProfessor() {
  const salvo = (nivel, lances) => ({ 'xadrez-facil:partida': { humano: 'w', nivel, lances } })
  const abertura = ['e4', 'e5', 'Qh5', 'Nc6']
  const p = await abrir({ aba: 'jogar/partida', salvo: salvo('peao', abertura) })
  const area = p.locator('#jogar')
  const lances = () => area.locator('.lances li button').count()
  const tentar = area.getByRole('button', { name: 'Tentar de novo' })
  await lancar(area, 'h5e5')
  await tentar.waitFor()
  conferir(
    (await area.locator('.balao').first().textContent()).includes('O cavalo captura sua dama em e5') &&
      (await area.locator('.setas [data-tom="ruim"]').count()) === 1 &&
      (await casa(area, 'e5').locator('[data-tipo="duvida"]').isVisible()),
    'lance que perde a dama: o jogo para, mostra quem captura e diz por quê',
  )
  await p.waitForTimeout(1200)
  conferir((await lances()) === 5 && !(await area.locator('[data-minha]').count()), 'na pausa o computador espera a decisão')

  await p.reload()
  await tentar.waitFor()
  conferir((await lances()) === 5, 'recarregar durante a pausa volta à mesma pergunta')

  await tentar.click()
  conferir(
    (await casa(area, 'h5').getAttribute('aria-label')).startsWith('Dama branca') &&
      (await lances()) === 4 &&
      (await area.getByText('Seu lance voltou').isVisible()),
    'tentar de novo devolve só o lance do aluno',
  )
  await lancar(area, 'g1f3')
  await area.locator('.balao', { hasText: 'O computador jogou' }).waitFor()
  conferir((await lances()) === 6, 'lance bom segue sem pausa')
  await p.context().close()

  const q = await abrir({ aba: 'jogar/partida', salvo: salvo('cavalo', abertura) })
  const outra = q.locator('#jogar')
  await lancar(outra, 'h5e5')
  await outra.getByRole('button', { name: 'Manter meu lance' }).click()
  await q.waitForFunction(() => document.querySelectorAll('#jogar .lances li button').length === 6)
  conferir((await outra.locator('[data-pausa]').count()) === 0, 'manter meu lance: a partida continua dali')
  await q.context().close()

  const r = await abrir({ aba: 'jogar/partida', salvo: salvo('bispo', abertura) })
  await lancar(r.locator('#jogar'), 'h5e5')
  await r.waitForFunction(() => document.querySelectorAll('#jogar .lances li button').length === 6)
  conferir((await r.locator('#jogar [data-pausa]').count()) === 0, 'do nível 3 em diante não há pausa')
  await r.context().close()

  for (const [width, height] of [
    [320, 640],
    [390, 664],
    [390, 844],
  ]) {
    const c = await abrir({ aba: 'jogar/partida', viewport: { width, height }, salvo: salvo('peao', abertura) })
    await lancar(c.locator('#jogar'), 'h5e5')
    await c.locator('#jogar .decisao').waitFor()
    await c.waitForTimeout(200)
    const m = await c.evaluate(() => {
      const caixa = (e) => document.querySelector(`#jogar ${e}`).getBoundingClientRect()
      const botoes = [...document.querySelectorAll('#jogar .decisao .botao')].map((b) => b.getBoundingClientRect())
      return {
        sobe: caixa('.tabuleiro').top - caixa('.foco-topo').bottom,
        pe: Math.max(...botoes.map((b) => b.bottom)),
        direita: Math.max(...botoes.map((b) => b.right)),
        menor: Math.min(...botoes.map((b) => Math.min(b.width, b.height))),
      }
    })
    conferir(
      m.sobe >= -1 && m.pe <= height && m.direita <= width && m.menor >= 44,
      `${width}x${height}: a pausa mostra tabuleiro, motivo e botões juntos ${JSON.stringify(m)}`,
    )
    await c.context().close()
  }
}

/** Os seis adversários: quem vem marcado, o que a vitória vale e para onde ela leva. */
async function niveis() {
  const quaseMate = ['e4', 'e5', 'Bc4', 'a6', 'Qf3', 'h6', 'a3', 'b6']
  const p = await abrir({
    aba: 'jogar/partida',
    salvo: { 'xadrez-facil:partida': { humano: 'w', nivel: 'facil', lances: quaseMate } },
  })
  const area = p.locator('#jogar')
  const coroas = (lugar) => lugar.locator('.coroas [data-tem]').count()
  const marcado = () => area.locator('.ficha .nome').textContent()
  await area.getByRole('button', { name: 'Desfazer lance' }).click()
  await lancar(area, 'f3f7')
  await area.locator('.fim').waitFor()
  conferir((await coroas(area.locator('.fim'))) === 2, 'vitória com uma ajuda vale duas coroas')
  await area.locator('.fim').getByRole('button', { name: 'Enfrentar Potrinho' }).click()
  conferir(
    (await area.locator('.onde .nivel').textContent()) === 'nível 2' &&
      (await casa(area, 'f2').getAttribute('aria-label')).startsWith('Peão branco'),
    'depois da vitória, um toque começa a partida contra o próximo adversário',
  )

  await p.evaluate((l) => {
    localStorage.setItem('xadrez-facil:partida', JSON.stringify({ humano: 'w', nivel: 'peao', lances: l, ajudas: 0 }))
  }, quaseMate)
  await p.reload()
  await lancar(area, 'f3f7')
  await area.locator('.fim').waitFor()
  conferir((await guardado(p)).coroas.peao === 3, 'vencer de novo sem ajuda completa as três coroas')
  await area.locator('.fim').getByRole('button', { name: 'Ver tabuleiro' }).click()
  await area.getByRole('button', { name: 'Nova partida' }).click()
  conferir(
    (await marcado()) === 'Potrinho' && (await coroas(area.locator('.rosto').first())) === 3,
    'a tela de escolha mostra as coroas e já marca quem falta vencer',
  )

  await area.locator('.rosto', { hasText: 'Potrinho' }).click()
  await p.keyboard.press('ArrowRight')
  conferir((await marcado()) === 'Bispo Tomé', 'as setas do teclado andam pelos adversários')

  await abrirEndereco(p, '#inicio')
  await p.locator('.etapa', { hasText: 'Adversários intermediários' }).locator('summary').click()
  await p.locator('.parada', { hasText: 'Dona Torre' }).click()
  await p.waitForFunction(() => location.hash === '#jogar/torre')
  await area.locator('.ficha .nome', { hasText: 'Dona Torre' }).waitFor()
  conferir(
    (await area.locator('#nivel-torre').isChecked()) && (await p.locator('.menu').isVisible()),
    'pelo caminho, a parada abre a escolha com aquele adversário marcado',
  )
  await p.context().close()
}

/** O README promete que o arquivo abre com dois cliques: a partida precisa sobreviver a recarregar e a fechar o navegador. */
async function abertoDoDisco() {
  const perfil = await mkdtemp(join(tmpdir(), 'xadrez-facil-'))
  const endereco = pathToFileURL(ARQUIVO).href
  const entrar = () =>
    chromium.launchPersistentContext(perfil, { viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  const lances = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('xadrez-facil:partida') ?? '{}').lances?.length ?? 0)
  try {
    let c = await entrar()
    let p = c.pages()[0]
    await p.goto(`${endereco}#jogar`)
    const area = p.locator('#jogar')
    await area.getByRole('button', { name: 'Começar partida' }).click()
    await lancar(area, 'e2e4')
    await area.locator('.balao', { hasText: 'O computador jogou' }).waitFor()
    await p.reload()
    await area.locator('.balao', { hasText: 'Sua partida continua' }).waitFor()
    const recarregou = await lances(p)
    await c.close()
    c = await entrar()
    p = c.pages()[0]
    await p.goto(`${endereco}#jogar/partida`)
    await p.locator('#jogar .balao', { hasText: 'Sua partida continua' }).waitFor()
    conferir(
      recarregou === 2 && (await lances(p)) === 2,
      'aberto do disco, a partida sobrevive a recarregar e a fechar o navegador',
    )
    await c.close()
  } finally {
    await rm(perfil, { recursive: true, force: true })
  }
}

/** A primeira visita aparece antes de o código chegar; quem já tem algo salvo não pode vê-la piscar. */
async function primeiraTela() {
  const semCodigo = (p) => p.route('**/*.js', (r) => r.abort())
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } })
  const p = await contexto.newPage()
  await semCodigo(p)
  await p.goto(URL_SITE)
  conferir(
    (await p.getByRole('heading', { name: 'Aprenda xadrez jogando, do zero.' }).isVisible()) &&
      (await p.locator('#inicio .tabuleiro [data-casa]').count()) === 64,
    'a primeira tela vem desenhada na página, antes do código',
  )
  await p.evaluate(() => localStorage.setItem('xadrez-facil:som', 'true'))
  await p.reload()
  const escondida = !(await p.locator('#inicio h1').isVisible())
  await p.evaluate(() => localStorage.clear())
  await p.goto('about:blank')
  await p.goto(`${URL_SITE}#jogar`)
  conferir(
    escondida && !(await p.locator('#inicio h1').isVisible()),
    'quem volta ou abre outra tela não vê a primeira visita piscar',
  )
  await contexto.close()

  // Assumir a tela pronta não pode trocar o que já está nela (o React avisa no console, e isso derruba o teste).
  const q = await abrir({ viewport: { width: 390, height: 844 } })
  // O cavalo de f3 já começa selecionado.
  await casa(q.locator('#inicio'), 'e5').click()
  await q.locator('#inicio .legenda', { hasText: /vez das pretas|ver aonde ela pode ir/ }).waitFor()
  conferir(true, 'o tabuleiro da primeira tela funciona assim que o código chega')
  await q.context().close()

  // Em rede lenta, os botões aparecem antes do código. Quem toca cedo tem de chegar à lição.
  const r = await abrir({ silencioso: true })
  let soltar
  const segurar = new Promise((ok) => (soltar = ok))
  await r.route('**/*.js', (x) => segurar.then(() => x.continue()))
  await r.goto('about:blank')
  await r.goto(URL_SITE, { waitUntil: 'commit' })
  await r.getByRole('link', { name: 'Nunca joguei' }).click()
  soltar()
  await r.locator('.foco .tabuleiro').waitFor()
  conferir(
    (await r.locator('h1').count()) === 1 && (await r.getByRole('heading', { level: 1, name: 'Rei' }).isVisible()),
    'quem toca em "Nunca joguei" antes de o código chegar cai direto na lição do rei',
  )
  await r.context().close()
}

/** As outras abas ficam montadas e escondidas. Ninguém pode perceber, a não ser pela velocidade. */
async function telasGuardadas() {
  const dia = 86_400_000
  const amanha = { caixa: 0, proxima: Date.now() + dia / 2 }
  const p = await abrir({
    aba: 'dicas',
    viewport: { width: 390, height: 844 },
    salvo: { 'xadrez-facil:v1': { pecas: ['rei'], revisao: { 'rev-rei': amanha, 'rev-dama': amanha } } },
  })
  // De tempos em tempos, e não a cada quadro: pedir quadros sem parar deixa o navegador sem descanso, e é nele que o site monta.
  const prontas = (p, quantas) =>
    p.waitForFunction((n) => document.querySelectorAll('.tela').length === n, quantas, { polling: 100 })
  await prontas(p, ABAS.length)
  const escondidas = await p.evaluate(() => {
    const outras = [...document.querySelectorAll('.tela[hidden]')]
    const links = outras.flatMap((t) => [...t.querySelectorAll('a, button')])
    return {
      quantas: outras.length,
      links: links.length,
      visiveis: links.filter((e) => e.checkVisibility() || (e.focus(), document.activeElement === e)).length,
      altura: Math.max(...outras.map((t) => t.getBoundingClientRect().height)),
    }
  })
  conferir(
    escondidas.quantas === 5 && escondidas.links > 50 && !escondidas.visiveis && !escondidas.altura,
    `as outras 5 abas ficam prontas, sem aparecer, receber foco nem ocupar espaço (${escondidas.links} botões e links)`,
  )
  conferir((await p.getByRole('heading', { level: 1 }).count()) === 1, 'o leitor de tela só encontra a aba aberta')

  await p.evaluate(() => (document.querySelector('#pecas').marca = 'a mesma'))
  await p.locator('.menu').getByRole('link', { name: 'Peças' }).click()
  await p.locator('#pecas h1').waitFor()
  const toque = await p.evaluate(() => ({
    mesma: document.querySelector('#pecas').marca === 'a mesma',
    foco: document.activeElement?.id,
    titulo: document.title,
  }))
  conferir(
    toque.mesma && toque.foco === 't-pecas' && toque.titulo.startsWith('Peças'),
    'o toque revela a tela guardada e leva o foco ao título dela',
  )

  // O progresso muda em outra janela: o que estava guardado não serve mais.
  await p.locator('.menu').getByRole('link', { name: 'Início' }).click()
  await prontas(p, ABAS.length)
  const outra = await p.context().newPage()
  await outra.goto(URL_SITE)
  await outra.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('xadrez-facil:v1'))
    localStorage.setItem('xadrez-facil:v1', JSON.stringify({ ...p, pecas: ['rei', 'dama'] }))
  })
  await outra.close()
  await p.locator('#inicio .placar', { hasText: '2 de' }).waitFor()
  await p.locator('.menu').getByRole('link', { name: 'Peças' }).click()
  await p.locator('#pecas h1').waitFor()
  conferir(await p.locator('#pecas').getByText('2 de 9 aprendidas').isVisible(), 'tela guardada não mostra progresso velho')

  // O site ficou aberto de um dia para o outro.
  await p.locator('.menu').getByRole('link', { name: 'Início' }).click()
  await prontas(p, ABAS.length)
  const revisar = p.locator('#inicio').getByRole('link', { name: /Revisar/ })
  const antes = await revisar.count()
  await p.evaluate((dia) => {
    const esconder = (sim) => {
      Object.defineProperty(document, 'hidden', { value: sim, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }
    esconder(true)
    const agora = Date.now
    Date.now = () => agora() + dia
    esconder(false)
  }, dia)
  await revisar.waitFor()
  conferir(!antes, 'quem volta no dia seguinte, sem fechar o site, encontra a revisão do dia')
  await p.context().close()

  // Com as animações ligadas: uma que não termina dentro de uma tela escondida gastaria bateria com o site parado.
  const a = await abrir({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' })
  await prontas(a, ABAS.length)
  await a.waitForTimeout(800)
  const folga = await a.evaluate(
    () =>
      new Promise((ok) => {
        const vistas = []
        const ver = (prazo) => {
          vistas.push(prazo.timeRemaining())
          if (vistas.length < 12) requestIdleCallback(ver)
          else ok(Math.round(Math.max(...vistas)))
        }
        requestIdleCallback(ver)
      }),
  )
  conferir(folga > 30, `com tudo pronto, o navegador descansa (folga de ${folga} ms; desenhando sem parar, seriam 16)`)
  await a.context().close()

  // Com uma partida parada, a tela dela não pode jogar escondida.
  const q = await abrir({ salvo: { 'xadrez-facil:partida': { humano: 'w', nivel: 'peao', lances: ['e4'] } } })
  await prontas(q, ABAS.length - 1)
  await q.waitForTimeout(1500)
  conferir(
    !(await q.locator('#jogar').count()) &&
      (await q.evaluate(() => JSON.parse(localStorage.getItem('xadrez-facil:partida')).lances.length)) === 1,
    'com uma partida parada, a aba Jogar espera o toque e o computador não joga escondido',
  )
  await q.context().close()
}

/** Depois da primeira visita, tudo precisa funcionar no avião. Uma versão nova entra sem quebrar a antiga. */
async function semInternet() {
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  const trocas = {}
  const s = await servir(trocas)
  const p = await contexto.newPage()
  p.on('pageerror', (e) => conferir(false, `sem internet: ${e.message}`))
  await p.goto(enderecoDe(s))
  await p.evaluate(() => navigator.serviceWorker.ready)
  await p.waitForFunction(() => navigator.serviceWorker.controller)
  s.close()
  s.closeAllConnections()
  await p.reload()
  const area = p.locator('#jogar')
  await p.locator('.menu').getByRole('link', { name: 'Jogar' }).click()
  await area.getByRole('button', { name: 'Começar partida' }).click()
  await lancar(area, 'e2e4')
  await area.locator('.balao', { hasText: 'O computador jogou' }).waitFor()
  await p.evaluate(() => document.fonts.ready)
  conferir(
    await p.evaluate(() => document.fonts.check('16px Inter') && document.fonts.check('800 20px Montserrat')),
    'sem internet: o site abre, as letras aparecem e o computador joga',
  )
  await abrirEndereco(p, '#exercicios/duplo-m3')
  await p.locator('#exercicios .tabuleiro').waitFor()
  conferir(true, 'sem internet: os exercícios também abrem')
  await abrirEndereco(p, '#jogar/partida')

  // Volta a internet com uma versão nova no ar.
  const nova = (nome, de, para) => (trocas[PASTA + nome] = Buffer.from(String(arquivos.get(PASTA + nome)).replace(de, para)))
  nova('index.html', '<html lang="pt-BR">', '<html lang="pt-BR" data-versao="nova">')
  nova('sw.js', "PREFIXO + '", "PREFIXO + 'nova-")
  nova('sw.js', 'PREFIXO + "', 'PREFIXO + "nova-')
  const { port } = new URL(p.url())
  await new Promise((ok) => s.listen(+port, '127.0.0.1', ok))
  const versao = (x) => x.evaluate(() => document.documentElement.dataset.versao ?? 'antiga')
  const q = await contexto.newPage()
  await q.goto(enderecoDe(s))
  await q.locator('#inicio h1').waitFor()
  conferir((await versao(q)) === 'antiga', 'abrir o site usa a página guardada, sem esperar a internet')
  await q.close()
  await p.reload()
  await area.locator('.balao', { hasText: 'Sua partida continua' }).waitFor()
  conferir((await versao(p)) === 'nova', 'versão nova no ar: recarregar já mostra, e a partida continua')
  await p.evaluate(async () => {
    const r = await navigator.serviceWorker.getRegistration()
    await r.update()
  })
  await p.waitForFunction(async () => !!(await navigator.serviceWorker.getRegistration()).waiting)
  await p.close()
  const r = await contexto.newPage()
  await r.goto(enderecoDe(s))
  await r.waitForFunction(async () => {
    const gavetas = await caches.keys()
    return gavetas.length === 1 && gavetas[0].includes('nova-')
  })
  // A troca acontece logo depois que a última aba fecha. Se esta abriu antes, a próxima já pega a nova.
  await r.goto('about:blank')
  await r.goto(enderecoDe(s))
  conferir((await versao(r)) === 'nova', 'com as abas fechadas, a versão nova assume e a antiga sai do aparelho')
  await contexto.close()
  s.closeAllConnections()
  s.close()
}

/** O que o celular precisa para instalar o site, e o que o link mostra quando alguém compartilha. */
async function instalar() {
  const p = await abrir()
  const manifesto = JSON.parse(arquivos.get(`${PASTA}site.webmanifest`))
  const pedidos = [
    ...manifesto.icons.map((i) => [i.src, i.sizes]),
    [await p.locator('link[rel=apple-touch-icon]').getAttribute('href'), '180x180'],
    ['./icones/previa.png', '1200x630'],
  ]
  const errados = await p.evaluate(async (pedidos) => {
    const medir = (src) =>
      new Promise((ok) => {
        const i = new Image()
        i.onload = () => ok(`${i.naturalWidth}x${i.naturalHeight}`)
        i.onerror = () => ok('faltando')
        i.src = src
      })
    const medidas = await Promise.all(pedidos.map(([src]) => medir(src)))
    return pedidos.flatMap(([src, certo], n) => (medidas[n] === certo ? [] : [`${src} ${medidas[n]}`]))
  }, pedidos)
  conferir(!errados.length, `ícones de instalação e prévia do link no tamanho certo ${errados.join(' ')}`)
  await p.context().close()
}

/** A política de segurança precisa estar na página pronta e barrar o que não é do site. */
async function seguranca() {
  const p = await abrir({ silencioso: true })
  const r = await p.evaluate(async () => {
    const s = document.createElement('script')
    s.textContent = 'window.invadiu = true'
    document.body.append(s)
    const rede = await fetch('https://example.com').then(
      () => true,
      () => false,
    )
    return { invadiu: !!window.invadiu, rede, cookies: document.cookie }
  })
  conferir(!r.invadiu && !r.rede && !r.cookies, 'script estranho e saída para a internet são bloqueados, sem cookies')
  await p.context().close()
}

const ABAS = ['inicio', 'pecas', 'licoes', 'exercicios', 'jogar', 'dicas']
/** Troca de aba pelo menu, como o aluno. Dentro de uma tarefa não há menu: antes, sai pelo X. */
async function irPara(p, aba) {
  const sair = p.getByRole('link', { name: 'Sair', exact: true })
  if (await sair.isVisible()) await sair.click()
  await p.locator('.menu').waitFor()
  // No celular, as dicas ficam nos cartões do início.
  if (aba === 'dicas' && !(await p.locator('header a[href="#dicas"]').isVisible())) {
    await irPara(p, 'inicio')
    await p.locator('#inicio a[href="#dicas"]').click()
    return p.locator('#dicas:not([hidden])').waitFor()
  }
  await p.locator(`.menu a[href="#${aba}"]:visible`).click()
  await p.locator(`#${aba}:not([hidden])`).waitFor()
}

/** axe-core: contraste, nomes, papéis e ordem, em cada aba e com tabuleiros em uso. */
async function acessibilidade() {
  const regras = await readFile(resolve(raiz, 'node_modules/axe-core/axe.min.js'), 'utf8')
  await Promise.all(
    [1280, 390].map(async (width) => {
      const p = await abrir({ viewport: { width, height: 844 } })
      await p.evaluate(regras)
      const texto = []
      const olhar = async (onde) => {
        const { violations } = await p.evaluate(() =>
          axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }),
        )
        for (const v of violations)
          texto.push(`${onde}: ${v.id} (${v.nodes.length}) ${v.nodes[0].html.slice(0, 160)} ${v.nodes[0].any[0]?.message ?? ''}`)
      }
      for (const aba of ABAS) {
        await irPara(p, aba)
        await olhar(aba)
      }
      await abrirEndereco(p, '#pecas/rei')
      await olhar('peça')
      await lancar(p.locator('#pecas'), 'e4e3')
      await lancar(p.locator('#pecas'), 'e3d2')
      await resultado(p.locator('#pecas'), 'certo').waitFor()
      await olhar('peça concluída')
      await abrirEndereco(p, '#exercicios/cravada-cavalo')
      await p.locator('#exercicios').getByRole('button', { name: 'Ver dica' }).click()
      await olhar('exercício com dica')
      await abrirEndereco(p, '#revisao')
      await olhar('revisão')
      for (const lista of ['duplo', 'aberturas', 'finais', 'treino']) {
        await abrirEndereco(p, `#exercicios/${lista}`)
        await olhar(lista)
      }
      await abrirEndereco(p, '#exercicios/italiana')
      await lancar(p.locator('#exercicios'), 'e2e4')
      await p.locator('#exercicios').getByText('Cavalo de g1 para f3').waitFor()
      await olhar('abertura')
      await abrirEndereco(p, '#exercicios/final-torre')
      await p.getByText('O método em 3 passos').click()
      await p.locator('#exercicios').getByRole('button', { name: 'Ver dica' }).click()
      await resultado(p.locator('#exercicios'), 'dica').waitFor()
      await olhar('final com dica')
      await abrirEndereco(p, '#licoes/tabuleiro')
      await casa(p.locator('#licoes'), 'a1').click()
      await resultado(p.locator('#licoes'), 'erro').waitFor()
      await olhar('lição com erro')
      await abrirEndereco(p, '#inicio')
      await olhar('início de quem volta')
      await abrirEndereco(p, '#jogar/partida')
      await p.locator('#jogar').getByRole('button', { name: 'Dica', exact: true }).click()
      await p.locator('#jogar .setas').waitFor()
      await p.getByText('Como ler os lances e a barra').click()
      await olhar('partida com dica')
      await p.evaluate(() => {
        const lances = ['e4', 'e5', 'Qh5', 'Nc6']
        localStorage.setItem('xadrez-facil:partida', JSON.stringify({ humano: 'w', nivel: 'peao', lances }))
        localStorage.setItem('xadrez-facil:v1', JSON.stringify({ jogos: ['peao'], coroas: { peao: 2 } }))
      })
      await p.reload()
      await p.evaluate(regras)
      await lancar(p.locator('#jogar'), 'h5e5')
      await p.locator('#jogar .decisao').waitFor()
      await olhar('pausa do professor')
      await abrirEndereco(p, '#jogar')
      await olhar('escolha com coroas')
      conferir(!texto.length, `${width}px: sem falhas de acessibilidade WCAG AA nas 6 abas e nas tarefas ${texto.join(' | ')}`)
      await p.context().close()
    }),
  )
}

/** Cada aba e cada tarefa têm endereço próprio, e trocar de tela não perde nada. */
async function menu() {
  const p = await abrir()
  const visiveis = () => p.locator('.tela:not([hidden])').evaluateAll((els) => els.map((e) => e.id).join())
  await p.getByRole('button', { name: 'Som ligado' }).click()
  await p.reload()
  conferir(await p.getByRole('button', { name: 'Som desligado' }).isVisible(), 'desligar o som fica salvo')

  const certas = []
  for (const aba of ABAS) {
    await irPara(p, aba)
    const marcado = await p.locator('.menu a[aria-current="page"]').getAttribute('href')
    const foco = aba === 'inicio' || (await p.evaluate(() => document.activeElement.id)) === `t-${aba}`
    await p.waitForFunction((a) => a === 'inicio' || document.activeElement.id === `t-${a}`, aba).catch(() => {})
    certas.push((await visiveis()) === aba && marcado === `#${aba}` && foco && (await p.locator('h1:visible').count()) === 1)
  }
  conferir(certas.every(Boolean), `cada aba mostra só a própria tela, com título e foco (${certas})`)

  await irPara(p, 'jogar')
  const jogar = p.locator('#jogar')
  await jogar.getByRole('button', { name: 'Começar partida' }).click()
  await lancar(jogar, 'e2e4')
  await irPara(p, 'dicas')
  await p.waitForTimeout(1500) // o computador responde mesmo com a aba escondida
  await p.goBack()
  await jogar.getByRole('link', { name: 'Voltar à partida' }).click()
  await jogar.locator('.balao', { hasText: 'O computador jogou' }).waitFor()
  conferir(
    (await visiveis()) === 'jogar' && (await jogar.locator('.lances li button').count()) === 2,
    'sair e voltar reabre a partida em andamento, já com a resposta do computador',
  )

  // Dentro da tarefa não há menu. O voltar do navegador leva à lista, mesmo depois de trocar de tarefa.
  await irPara(p, 'pecas')
  await p.locator('#pecas .cartao[href="#pecas/torre"]').click()
  const pecas = p.locator('#pecas')
  await pecas.getByRole('heading', { name: 'Torre', exact: true }).waitFor()
  const semMenu = !(await p.locator('.menu').isVisible()) && !(await p.locator('footer').isVisible())
  await pecas.locator('.andar a[href="#pecas/cavalo"]').click()
  await pecas.getByRole('heading', { name: 'Cavalo', exact: true }).waitFor()
  const focado = await p.evaluate(() => document.activeElement.id)
  await p.goBack()
  await pecas.getByRole('heading', { name: 'As peças' }).waitFor()
  conferir(semMenu && focado === 't-pecas', 'na tarefa o menu sai de cena, e voltar leva à lista')

  // Resolver um exercício e sair: a lista e o início contam, e o tema abre no próximo.
  await irPara(p, 'exercicios')
  const ex = p.locator('#exercicios')
  const [um, dois] = TEMAS[0].series.facil.map(exercicio)
  const noMosaico = ex.locator(`.peca-do-mosaico[href="#exercicios/${TEMAS[0].id}"]`)
  await noMosaico.click()
  await ex.getByRole('heading', { name: TEMAS[0].nome, exact: true }).waitFor()
  await ex.getByRole('link', { name: 'Começar o nível fácil' }).click()
  await ex.getByRole('heading', { name: um.titulo }).waitFor()
  await p.waitForFunction(() => document.activeElement.id === 't-exercicios')
  await lancar(ex, um.solucao[0])
  await resultado(ex, 'certo').waitFor()
  await p.getByRole('link', { name: 'Sair', exact: true }).click()
  await ex.getByRole('link', { name: 'Exercício 1, feito' }).waitFor()
  conferir(
    (await p.evaluate(() => location.hash)) === `#exercicios/${TEMAS[0].id}` && (await p.locator('.menu').isVisible()),
    'sair do exercício volta à página do tema, com ele marcado',
  )
  await ex.getByRole('link', { name: 'Continuar o nível fácil' }).click()
  await ex.getByRole('heading', { name: dois.titulo }).waitFor()
  conferir(true, 'continuar a série abre o próximo exercício por fazer')
  await irPara(p, 'exercicios')
  await ex.getByText(`1 de ${IDS_DE_EXERCICIOS.length} resolvidos`).waitFor()
  const noTema = await noMosaico.textContent()
  await irPara(p, 'inicio')
  const { total } = resumo(interpretar({}))
  conferir(
    noTema.includes('1 de 18 resolvidos') &&
      (await p.locator('#inicio').getByText(`0 de ${total} atividades feitas`).isVisible()),
    'a lista conta cada exercício, e o início conta a série quando ela termina',
  )

  await p.goto(`${URL_SITE}#nao-existe`)
  await p.locator('#inicio:not([hidden])').waitFor()
  const semAba = (await visiveis()) === 'inicio'
  await p.goto(`${URL_SITE}#licoes/nao-existe`)
  await p.locator('#licoes:not([hidden]) .cartoes').waitFor()
  conferir(semAba, 'endereço desconhecido abre o início ou a lista da aba')
  await p.context().close()
}

/** Um tema inteiro: em cada exercício, erra uma vez, lê a explicação e depois resolve. */
async function resolverTema(tema, n) {
  const p = await abrir({ rapido: true, aba: `exercicios/${tema.id}`, viewport: n % 2 ? { width: 390, height: 844 } : undefined })
  const area = p.locator('#exercicios')
  let feitos = 0
  for (const d of DIFICULDADES) {
    const serie = tema.series[d.id]
    await area.getByRole('link', { name: `Começar o nível ${d.nome.toLowerCase()}` }).click()
    const problemas = []
    for (const [i, id] of serie.entries()) {
      const e = exercicio(id)
      await area.getByText(`${d.nome}, ${i + 1} de ${serie.length}`).waitFor()
      const certos = [e.solucao[0], ...(e.tambem ?? [])].map((l) => l.slice(0, 4))
      const errado = criarJogo(e.fen)
        .moves({ verbose: true })
        .find((l) => !l.promotion && !certos.includes(l.from + l.to))
      // No xeque com uma saída só, não há como errar.
      if (errado) {
        await lancar(area, errado)
        const texto = await resultado(area, 'erro').textContent()
        await area.locator('[data-marca="dica"]').waitFor()
        if (texto.length < 40 || (await casa(area, errado.from).getAttribute('data-minha')) !== 'true')
          problemas.push(`${id}: ${errado.san} sem explicação (${texto})`)
      }
      for (let k = 0; k < e.solucao.length; k += 2) {
        if (k) await area.locator('[data-minha]').first().waitFor()
        await lancar(area, e.solucao[k])
      }
      const seguir = area.getByRole('button', { name: i < serie.length - 1 ? 'Continuar' : 'Ver resultado', exact: true })
      await seguir.waitFor()
      // O texto começa depois da palavra "Certo", que a tela já mostra em destaque.
      const acerto = e.acerto.replace(/^Certo[:.!] /, '').replace(/\[\[.*/, '')
      feitos++
      if (
        !(await resultado(area, 'certo').textContent()).includes(acerto.slice(1, 20)) ||
        (await guardado(p)).exercicios.length !== feitos ||
        (await area.locator('.andar [data-feita]').count()) !== i + 1
      )
        problemas.push(`${id}: a solução não foi aceita`)
      await seguir.click()
    }
    await area.getByRole('heading', { name: 'Série feita!' }).waitFor()
    if ((await area.locator('.casas-do-fim li').count()) !== serie.length) problemas.push('o resumo não mostra a série inteira')
    conferir(
      !problemas.length,
      `${tema.nome}, ${d.nome.toLowerCase()}: erra, lê o motivo e resolve os seis ${problemas.join(' | ')}`,
    )
    await area.getByRole('link', { name: 'Ver o tema' }).click()
    await area.locator('.casas-da-serie').first().waitFor()
  }
  conferir(
    (await area.locator('.casas-da-serie [data-feita]').count()) === 18,
    `${tema.nome}: a página do tema mostra tudo feito`,
  )
  await p.context().close()
}

async function exercicios() {
  const p = await abrir({ aba: 'exercicios' })
  const area = p.locator('#exercicios')
  // Três pedidos de ajuda: peça, casa, solução
  await abrirEndereco(p, '#exercicios/peao-captura')
  await area.getByRole('button', { name: 'Ver dica' }).click()
  const umaMarca = await area.locator('[data-marca]').count()
  await area.getByRole('button', { name: 'Ver outra dica' }).click()
  const duasMarcas = await area.locator('[data-marca]').count()
  await area.getByRole('button', { name: 'Ver solução' }).click()
  await area.getByRole('button', { name: 'Agora eu faço' }).waitFor()
  conferir(umaMarca === 1 && duasMarcas === 2, 'dica progressiva: peça, depois casa, depois solução')

  // Em um exercício de vários lances, errar o segundo explica e deixa tentar de novo.
  await abrirEndereco(p, '#exercicios/triplo-cavalo')
  await lancar(area, 'b5c7')
  await area.locator('.setas').waitFor()
  const setas = await area.locator('.setas g, .setas line').count()
  await area.locator('[data-minha]').first().waitFor()
  await lancar(area, 'c7a8')
  await resultado(area, 'erro').filter({ hasText: 'a dama vale 9' }).waitFor()
  await area.locator('[data-marca="dica"]').waitFor()
  await lancar(area, 'c7e6')
  await resultado(area, 'certo').waitFor()
  conferir(setas >= 3, 'o golpe aparece em setas, e errar o segundo lance explica e volta só um passo')

  // Outra resposta certa também vale.
  await abrirEndereco(p, '#exercicios/abertura-centro')
  await lancar(area, 'd2d4')
  await resultado(area, 'certo').waitFor()
  conferir(true, 'primeiro lance aceita e4 ou d4')

  // No mate, o tabuleiro mostra quem ataca e as fugas fechadas.
  await abrirEndereco(p, '#exercicios/mate-escada')
  await lancar(area, exercicio('mate-escada').solucao[0])
  await resultado(area, 'certo').waitFor()
  conferir(
    (await area.locator('.setas').isVisible()) && (await area.locator('[data-marca="fechada"]').count()) > 0,
    'no xeque-mate, a seta mostra quem ataca e as casas fechadas ficam marcadas',
  )

  // Um lance que entrega peça mostra, em vermelho, como ela seria capturada.
  await abrirEndereco(p, '#exercicios/capturas-m2')
  await lancar(area, ENTREGA.lance)
  await area.locator('.setas [data-tom="ruim"]').waitFor()
  conferir(
    (await resultado(area, 'erro').textContent()).includes(ENTREGA.texto.slice(0, 20)),
    'lance que entrega peça: a seta vermelha mostra quem captura',
  )

  // Pular leva ao seguinte sem marcar nada como feito.
  await abrirEndereco(p, '#exercicios/cravada-cavalo')
  await area.getByRole('button', { name: 'Pular' }).click()
  await area.getByText('Fácil, 2 de 6').waitFor()
  await irPara(p, 'exercicios')
  await p.reload()
  const conta = (tema) => area.locator(`.peca-do-mosaico[href="#exercicios/${tema}"]`).textContent()
  conferir(
    (await conta('triplo')).includes('1 de 18 resolvidos') && (await conta('cravada')).includes('0 de 18 resolvidos'),
    'recarregar mantém os exercícios, e pular não conta como feito',
  )
  await p.context().close()

  // Terminar a série que está no caminho leva ao próximo passo dele.
  const serie = TEMAS.find((t) => t.id === 'duplo').series.facil
  const q = await abrir({
    salvo: {
      'xadrez-facil:v1': {
        pecas: [...PECAS_LICOES, ...ESPECIAIS].map((l) => l.id),
        licoes: LICOES.map((l) => l.id),
        jogos: ['primeira-partida'],
        exercicios: [
          ...TEMAS.filter((t) => ['capturas', 'defesa', 'mate-1', 'beijo'].includes(t.id)).flatMap((t) => t.series.facil),
          ...serie.slice(0, -1),
        ],
      },
    },
  })
  const fim = q.locator('#exercicios')
  await q
    .locator('#inicio')
    .getByRole('link', { name: /Continuar/ })
    .click()
  await fim.getByText('Fácil, 6 de 6').waitFor()
  const ultimo = exercicio(serie.at(-1))
  for (let k = 0; k < ultimo.solucao.length; k += 2) {
    await fim.locator('[data-minha]').first().waitFor()
    await lancar(fim, ultimo.solucao[k])
  }
  await fim.getByRole('button', { name: 'Ver resultado' }).click()
  await fim.getByText('Os seis estão resolvidos.').waitFor()
  await fim.getByRole('link', { name: 'Próximo passo: Partida contra Peãozinho' }).waitFor()
  conferir((await fim.locator('.botao-verde:visible').count()) === 1, 'terminar a série leva ao primeiro adversário')
  await q.context().close()
}

/** Aprende uma abertura com setas, repete de memória com um erro e um pedido de ajuda, e segue para a partida. */
async function aberturas() {
  for (const id of ['italiana', 'caro-kann']) {
    const { nome, cor } = ABERTURAS.find((a) => a.id === id)
    const jogo = criarJogo()
    const lances = LINHAS[id].lances.map(([san, porque]) => ({ ...jogo.move(san), porque }))
    const minhas = lances.filter((l) => l.color === cor)
    const p = await abrir({
      rapido: true,
      aba: 'exercicios/aberturas',
      viewport: cor === 'b' ? { width: 390, height: 844 } : undefined,
      salvo: { 'xadrez-facil:partida': { humano: 'w', nivel: 'peao', lances: ['a3', 'a6'] } },
    })
    const area = p.locator('#exercicios')
    const posto = (l) => area.locator(`[data-casa="${l.to}"][data-ultimo]`)
    const sequencia = async (antes) => {
      for (const [i, l] of lances.entries()) {
        if (l.color === cor) {
          await area.locator('[data-minha]').first().waitFor()
          await antes?.(l, i)
          await lancar(area, l)
        }
        // A resposta do computador fica na tela até a pessoa jogar.
        else await posto(l).waitFor()
      }
    }
    await area.locator(`.cartao[href="#exercicios/${id}"]`).click()
    await area.getByRole('heading', { name: nome, exact: true }).waitFor()
    let explicou = true
    await sequencia(async (l) => {
      await area.locator('.setas').waitFor()
      explicou &&= (await area.locator('.balao').textContent()).includes(l.porque.replace(/\[\[.*/, '').slice(0, 25))
    })
    await area.getByRole('button', { name: 'Fazer de memória' }).click()
    await sequencia(async (l, i) => {
      if (await area.locator('.setas').isVisible()) explicou = false
      if (l === minhas[1]) {
        const outro = criarJogo(l.before)
          .moves({ verbose: true })
          .find((x) => x.from !== l.from && !x.promotion)
        await lancar(area, outro)
        await resultado(area, 'erro').waitFor()
        await area.locator(`[data-casa="${l.from}"][data-marca="dica"]`).waitFor()
      }
      if (l === minhas[2]) {
        await area.getByRole('button', { name: 'Ver dica' }).click()
        await area.getByRole('button', { name: 'Ver outra dica' }).click()
        await area.locator('.setas').waitFor()
      }
      return i
    })
    await resultado(area, 'certo')
      .filter({ hasText: `${minhas.length - 2} de ${minhas.length} lances` })
      .waitFor()
    conferir(explicou, `${nome}: com setas e motivos, depois de memória, com dica só quando precisa`)
    conferir((await guardado(p)).aberturas[0] === id, `${nome}: fica salva como aprendida`)
    // O adversário sai do roteiro: a primeira situação é errada antes, as outras vão direto.
    await area.getByRole('button', { name: 'E se ele sair do roteiro?' }).click()
    for (const [n, saida] of SAIDAS[id].entries()) {
      await area.locator('.foco-topo', { hasText: `${n + 1} de ${SAIDAS[id].length}` }).waitFor()
      const j = criarJogo()
      lances.slice(0, saida.no).forEach((l) => j.move(l.san))
      j.move(saida.veio)
      await area.locator('.balao', { hasText: 'O que você joga?' }).waitFor()
      if (n === 0) {
        const fraco = j.moves({ verbose: true }).find((l) => !saida.boas.includes(l.san) && !l.promotion)
        await lancar(area, fraco)
        await resultado(area, 'erro').waitFor()
        await area.locator('[data-marca="dica"]').waitFor()
      }
      await lancar(area, j.move(saida.boas[0]))
      await resultado(area, 'certo').waitFor()
      if (n < SAIDAS[id].length - 1) await area.getByRole('button', { name: 'Próxima situação' }).click()
    }
    conferir((await guardado(p)).saidas[0] === id, `${nome}: responde a ${SAIDAS[id].length} saídas do roteiro`)
    await area.getByRole('button', { name: 'Jogar a partir daqui' }).click()
    await p.locator('#jogar .balao', { hasText: 'Sua partida continua' }).waitFor()
    const partida = await p.evaluate(() => JSON.parse(localStorage.getItem('xadrez-facil:partida')))
    conferir(
      partida.humano === cor && partida.lances[SAIDAS[id].at(-1).no] === SAIDAS[id].at(-1).veio,
      `${nome}: a partida começa da posição treinada, no lugar da que estava aberta`,
    )
    await p.context().close()
  }
}

/** Joga os cinco finais até o fim com as dicas, e confere que jogar a vitória fora é avisado e pode ser desfeito. */
async function finais() {
  const p = await abrir({ rapido: true, aba: 'exercicios/finais' })
  const area = p.locator('#exercicios')
  for (const { id, nome } of FINAIS) {
    await area.locator(`.cartao[href="#exercicios/${id}"]`).click()
    await area.getByRole('heading', { name: nome, exact: true }).waitFor()
    let fen = METODOS[id].posicoes[0]
    const eu = METODOS[id].meta === 'empatar' ? 'b' : 'w'
    const acabou = resultado(area, 'certo').filter({ hasText: METODOS[id].acerto.replace(/\[\[.*/, '').slice(0, 30) })
    if (id === 'final-dama') {
      // Entregar a dama: o site avisa, e o lance volta.
      const jogo = criarJogo(fen)
      const ruim = jogo.moves({ verbose: true }).find((l) => criarJogo(l.after).attackers(l.to, 'b').length && l.piece === 'q')
      await lancar(area, ruim)
      await resultado(area, 'erro')
        .filter({ hasText: `O rei captura em ${ruim.to}` })
        .waitFor()
      await area.getByRole('button', { name: 'Voltar o lance' }).click()
      await area.locator('[data-minha]').first().waitFor()
      conferir(true, `${nome}: entregar a peça é avisado e pode ser desfeito`)
    }
    let n = 0
    for (; n < 40 && !(await acabou.isVisible()); n++) {
      await area.locator('[data-minha]').first().waitFor()
      // A resposta do computador varia quando há lances iguais: a posição de verdade é a que está na tela.
      fen = await lerTabuleiro(area, eu)
      await lancar(area, aconselhar(fen).lance)
      await Promise.race([acabou.waitFor(), area.locator('[data-minha]').first().waitFor()])
    }
    conferir(await acabou.isVisible(), `${nome}: resolvido em ${n} lances contra o computador`)
    await p.getByRole('link', { name: 'Sair', exact: true }).click()
    await area.locator('.cartoes').waitFor()
  }
  conferir(await area.getByText('5 de 5 vencidos').isVisible(), 'a lista mostra os cinco finais vencidos')
  await p.context().close()
}
/** A posição que está na tela, lida pelo nome de cada casa. */
async function lerTabuleiro(area, vez) {
  const nomes = await area
    .locator('[data-casa]')
    .evaluateAll((els) => els.map((e) => [e.dataset.casa, e.getAttribute('aria-label')]))
  const TIPO = { rei: 'k', dama: 'q', torre: 'r', bispo: 'b', cavalo: 'n', peão: 'p' }
  const em = Object.fromEntries(nomes)
  const linhas = [8, 7, 6, 5, 4, 3, 2, 1].map((l) =>
    [...'abcdefgh']
      .map((c) => {
        const m = em[c + l].toLowerCase().match(/(rei|dama|torre|bispo|cavalo|peão) (branc|pret)/)
        return m ? (m[2] === 'branc' ? TIPO[m[1]].toUpperCase() : TIPO[m[1]]) : '1'
      })
      .join(''),
  )
  return `${linhas.join('/').replace(/1+/g, (x) => x.length)} ${vez} - - 0 1`
}

/** Cinco posições sem dizer o golpe. O que a pessoa erra volta no dia seguinte, e a dificuldade acompanha. */
async function treinoDoDia() {
  const p = await abrir({ rapido: true, aba: 'exercicios', salvo: { 'xadrez-facil:v1': { treino: { forca: 30 } } } })
  const area = p.locator('#exercicios')
  await area.getByRole('link', { name: /^Treino do dia/ }).click()
  for (let n = 1; n <= 5; n++) {
    await area.getByText(`Treino do dia, ${n} de 5`).waitFor()
    await area.getByText('Ache o melhor lance.').waitFor()
    if (n === 2) for (const ajuda of ['Ver dica', 'Ver outra dica']) await area.getByRole('button', { name: ajuda }).click()
    const vez = (await area.getByText('Você joga com as pretas.').isVisible()) ? 'b' : 'w'
    const aqui = (await lerTabuleiro(area, vez)).split(' ')[0]
    const e = MISTOS.find((x) => x.fen.split(' ')[0] === aqui)
    for (let k = 0; k < e.solucao.length; k += 2) {
      await area.locator('[data-minha]').first().waitFor()
      await lancar(area, e.solucao[k])
    }
    await area.getByRole('button', { name: n < 5 ? 'Próxima posição' : 'Ver resultado' }).click()
  }
  await area.getByText('4 de 5 de primeira.').waitFor()
  const { treino, revisao } = await guardado(p)
  conferir(
    treino.vistos.length === 5 && treino.forca > 30 && !!treino.dia && Object.keys(revisao).length === 1,
    'treino do dia: guarda o que já apareceu, ajusta a dificuldade e leva o erro para a revisão',
  )
  await area.getByRole('link', { name: 'Concluir' }).click()
  await area.getByRole('link', { name: /Treino do dia\s*Feito hoje/ }).waitFor()
  conferir(true, 'a aba mostra que o treino de hoje já foi feito')
  // Amanhã: o erro volta na revisão, na frente.
  const [errado] = Object.keys(revisao)
  await p.evaluate((id) => {
    const v = JSON.parse(localStorage.getItem('xadrez-facil:v1'))
    v.revisao[id].proxima = Date.now() - 1
    localStorage.setItem('xadrez-facil:v1', JSON.stringify(v))
  }, errado)
  await p.reload()
  await area.getByRole('link', { name: /^Revisar 1 cartão/ }).click()
  const e = exercicio(errado)
  for (let k = 0; k < e.solucao.length; k += 2) {
    await area.locator('[data-minha]').first().waitFor()
    await lancar(area, e.solucao[k])
  }
  await area.getByRole('button', { name: 'Terminar revisão' }).click()
  conferir((await guardado(p)).revisao[errado].caixa === 1, 'no dia seguinte, a posição errada volta na revisão')
  await p.context().close()
}

/** No celular, toda tarefa abre com o tabuleiro inteiro na tela. Em aparelho alto, os botões também. */
async function cabeNoCelular() {
  const tarefas = [
    ...[...PECAS_LICOES, ...ESPECIAIS].map((l) => `#pecas/${l.id}`),
    ...LICOES.map((l) => `#licoes/${l.id}`),
    // Os do banco usam os mesmos pedidos: basta um de cada série. Os escritos à mão vão todos.
    ...TEMAS.flatMap((t) => DIFICULDADES.flatMap((d) => t.series[d.id].filter((id, i) => !i || !exercicio(id).golpe))).map(
      (id) => `#exercicios/${id}`,
    ),
    ...[...ABERTURAS, ...FINAIS].map((x) => `#exercicios/${x.id}`),
    '#exercicios/treino',
    '#revisao',
    '#jogar/partida',
  ]
  await Promise.all(
    [
      [664, navegador],
      [844, navegador],
      // Uma linha a mais de texto empurra o tabuleiro para fora da tela.
      [664, letrasLargas],
      [844, letrasLargas],
    ].map(async ([height, em]) => {
      const p = await abrir({
        em,
        viewport: { width: 390, height },
        salvo: { 'xadrez-facil:v1': { exercicios: [TEMAS.find((t) => t.id === 'duplo').series.facil[0]] } },
      })
      const cortados = []
      const medir = async (onde) => {
        const r = await p.evaluate(() => {
          const tela = document.querySelector('.tela:not([hidden])')
          const caixa = (s) => tela.querySelector(s)?.getBoundingClientRect()
          return {
            barra: caixa('.foco-topo').bottom,
            topo: caixa('.topo')?.top ?? caixa('.tabuleiro').top,
            pe: caixa('.tabuleiro').bottom,
            botoes: [...tela.querySelectorAll('.acoes .botao')].at(-1)?.getBoundingClientRect().bottom ?? 0,
          }
        })
        if (r.topo < r.barra - 1 || r.pe > height || (height > 700 && r.botoes > height))
          cortados.push(`${onde} ${Math.round(r.topo)} a ${Math.round(r.pe)}, botões ${Math.round(r.botoes)}`)
      }
      for (const t of tarefas) {
        await abrirEndereco(p, t)
        await medir(t)
      }
      // As outras telas de cada lição só abrem depois da anterior: aqui, pelo ponto em que a pessoa parou.
      for (const l of LICOES)
        for (let tela = 1; tela < l.passos.length; tela++) {
          await p.evaluate((parada) => localStorage.setItem('xadrez-facil:v1', JSON.stringify({ parada })), { licao: l.id, tela })
          await p.evaluate((e) => void (location.hash = e), `#licoes/${l.id}`)
          await p.reload()
          await p.locator('#licoes .tabuleiro').waitFor()
          await medir(`${l.id} tela ${tela + 1}`)
        }
      conferir(
        !cortados.length,
        `390x${height}${em === letrasLargas ? ', letras largas' : ''}: toda tarefa abre com o tabuleiro inteiro ${cortados.join(' | ')}`,
      )
      await p.context().close()
    }),
  )
}

/** Com movimento ligado: captura, peça largada no lugar errado e mate se mexem, e dá para desligar tudo. */
async function movimento() {
  const partida = (nivel, lances) => ({ 'xadrez-facil:partida': { humano: 'w', nivel, lances, ajudas: 0 } })
  /** Conta as peças capturadas que passaram voando e anota o que cada animação mexe. */
  const vigiar = (p) =>
    p.evaluate(() => {
      window.voos = 0
      window.mexidos = new Set()
      new MutationObserver((ms) => {
        for (const m of ms) for (const n of m.addedNodes) if (n.className === 'fantasma') window.voos++
      }).observe(document.querySelector('#jogar .tabuleiro'), { childList: true })
      const olhar = () => {
        for (const a of document.getAnimations())
          for (const k of a.effect.getKeyframes()) for (const nome in k) window.mexidos.add(nome)
        requestAnimationFrame(olhar)
      }
      olhar()
    })
  const voos = (p) => p.evaluate(() => window.voos)
  const ligado = { reducedMotion: 'no-preference', aba: 'jogar/partida' }

  const p = await abrir({ ...ligado, viewport: { width: 390, height: 844 }, salvo: partida('torre', ['e4', 'd5']) })
  const area = p.locator('#jogar')
  await casa(area, 'e4').waitFor()
  await vigiar(p)
  // Arrastar para onde não pode: a peça volta para a casa dela.
  const [de, para] = [await casa(area, 'e4').boundingBox(), await casa(area, 'a8').boundingBox()]
  await p.mouse.move(de.x + 20, de.y + 20)
  await p.mouse.down()
  await p.mouse.move(para.x + 20, para.y + 20, { steps: 4 })
  await p.mouse.up()
  const volta = () => casa(area, 'e4').evaluate((c) => c.querySelector('.peca').getAnimations().length)
  const voltando = await volta()
  await p.waitForFunction(() => !document.querySelector('#jogar [data-casa="e4"] .peca').getAnimations().length)
  const parada = await casa(area, 'e4').evaluate((c) => getComputedStyle(c.querySelector('.peca')).transform)
  conferir(voltando > 0 && parada === 'none', 'peça largada no lugar errado volta deslizando')

  await lancar(area, { from: 'e4', to: 'd5' })
  await p.waitForFunction(() => window.voos > 0)
  await p.waitForFunction(() => !document.querySelector('.fantasma'))
  const livres = ['transform', 'opacity', 'translate', 'scale', 'zIndex', 'offset', 'computedOffset', 'easing', 'composite']
  const pesados = (await p.evaluate(() => [...window.mexidos])).filter((x) => !livres.includes(x))
  conferir(!pesados.length, `a peça capturada sai voando, e nenhuma animação refaz a página ${pesados}`)
  await p.context().close()

  const m = await abrir({ ...ligado, salvo: partida('peao', ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6']) })
  await lancar(m.locator('#jogar'), { from: 'h5', to: 'f7' })
  await m.locator('#jogar [data-caiu]').waitFor()
  const cedo = await m.getByRole('dialog', { name: /Você venceu/ }).isVisible()
  await m.getByRole('dialog', { name: /Você venceu/ }).waitFor()
  conferir(!cedo, 'no mate, o rei cai antes de o cartão do fim aparecer')
  await m.context().close()

  const d = await abrir({ ...ligado, aba: 'dicas', salvo: partida('torre', ['e4', 'd5']) })
  await d.getByRole('button', { name: 'Desligar as animações' }).click()
  await d.getByRole('button', { name: 'Ligar as animações' }).waitFor()
  await d.reload()
  await abrirEndereco(d, '#jogar/partida')
  await vigiar(d)
  await lancar(d.locator('#jogar'), { from: 'e4', to: 'd5' })
  await casa(d.locator('#jogar'), 'd5').and(d.locator('[data-ultimo]')).waitFor()
  conferir((await voos(d)) === 0, 'desligar as animações vale para o tabuleiro e continua valendo depois')
  await d.context().close()

  // Celular de pouca memória: a captura continua clara, e os enfeites saem sozinhos.
  const f = await abrir({ ...ligado, aba: '', fraco: true, salvo: partida('torre', ['e4', 'd5']) })
  await abrirEndereco(f, '#jogar/partida')
  const enfeites = await f.evaluate(() => getComputedStyle(document.querySelector('#jogar .mesa')).animationName)
  await vigiar(f)
  await lancar(f.locator('#jogar'), { from: 'e4', to: 'd5' })
  await f.waitForFunction(() => window.voos > 0 && !document.querySelector('.fantasma'))
  conferir(enfeites === 'none', 'em celular fraco ficam só as animações do tabuleiro')
  await f.context().close()
}

async function revisao() {
  const p = await abrir({ aba: 'exercicios' })
  const area = p.locator('#exercicios')
  // Revisão: o cartão errado volta no fim da fila
  await area.getByRole('link', { name: /^Revisão rápida/ }).click()
  await area.getByText('Nada para revisar agora').waitFor()
  await area.getByRole('button', { name: 'Praticar mesmo assim' }).click()
  await area.getByText('Faltam 5 cartões').waitFor()
  const cartoes = area.locator('#revisao')
  await cartoes.getByRole('button', { name: 'Ver dica' }).click()
  const fila = REVISAO.slice(0, 5)
  for (const [i, c] of [...fila, fila[0]].entries()) {
    await lancar(cartoes, c.solucao[0])
    await cartoes
      .getByRole('button', { name: i === 0 ? /volta no fim/ : i === 5 ? 'Terminar revisão' : 'Próximo cartão' })
      .click()
  }
  const { revisao } = await guardado(p)
  conferir(
    (await cartoes.getByText('Revisão feita!').isVisible()) &&
      Object.keys(revisao).length === 5 &&
      (await cartoes.getByText('Nada para revisar agora').isVisible()),
    'revisão: cartão com dica volta no fim, os certos só voltam amanhã',
  )
  await p.context().close()
}

/** Quem praticou um golpe o encontra primeiro na revisão. Erra e depois acerta cada cartão. */
async function revisaoDosGolpes(parte) {
  const golpes = REVISAO.filter((c) => c.tema)
  const daVez = golpes.slice(4 * parte, 4 * parte + 4)
  const depois = { caixa: 1, proxima: Date.now() + 9e7 }
  const revisao = Object.fromEntries(golpes.filter((c) => !daVez.includes(c)).map((c) => [c.id, depois]))
  const praticados = TEMAS.filter((t) => daVez.some((c) => c.tema === t.id)).map((t) => t.series.facil[0])
  const p = await abrir({
    aba: 'exercicios',
    viewport: parte === 1 ? { width: 390, height: 844 } : { width: 1280, height: 900 },
    salvo: { 'xadrez-facil:v1': { exercicios: praticados, revisao } },
  })
  await p.getByRole('link', { name: /^Revisar \d cart/ }).click()
  const area = p.locator('#revisao')
  for (const c of daVez) {
    await area
      .getByText(
        c.instrucao
          .replace(/\[\[.*/, '')
          .trim()
          .slice(0, 40),
      )
      .waitFor()
    const [errado, porque] = Object.entries(c.erros ?? {})[0] ?? ['a2a3', c.erroGeral]
    await lancar(area, errado)
    await resultado(area, 'erro')
      .filter({ hasText: porque.slice(0, 30) })
      .waitFor()
    await area.locator('[data-marca="dica"]').waitFor()
    await lancar(area, c.solucao[0])
    await resultado(area, 'certo')
      .filter({
        hasText: c.acerto
          .replace(/^Certo[:.!] /, '')
          .replace(/\[\[.*/, '')
          .slice(1, 20),
      })
      .waitFor()
    await area.getByRole('button', { name: /volta no fim/ }).click()
    conferir(true, `${c.id}: vem primeiro, explica o erro e aceita a solução`)
  }
  await p.context().close()
}

/** O caminho de quem nunca jogou: cada tela abre com a tarefa à vista e um só próximo passo em destaque. */
async function primeiraVisita() {
  const p = await abrir({ viewport: { width: 390, height: 844 } })
  const inteiro = (aba) =>
    p.evaluate((a) => {
      const r = document.querySelector(`#${a} .tabuleiro`).getBoundingClientRect()
      return r.top >= document.querySelector('.foco-topo').getBoundingClientRect().bottom - 1 && r.bottom <= innerHeight
    }, aba)
  const verdes = (aba) => p.locator(`#${aba} .botao-verde:visible`)
  conferir((await verdes('inicio').count()) === 1, 'primeira visita: o início destaca um só botão')
  await p.getByRole('link', { name: /Nunca joguei/ }).click()
  const area = p.locator('#pecas')
  await area.getByRole('heading', { name: 'Rei', exact: true }).waitFor()
  conferir(
    (await inteiro('pecas')) && (await verdes('pecas').count()) === 0 && !(await area.getByText('Recomeçar').isVisible()),
    'primeira visita: a lição do rei abre com o tabuleiro inteiro e sem botão sobrando',
  )
  await lancar(area, 'e4e3')
  await lancar(area, 'e3d2')
  const seguir = area.getByRole('button', { name: 'Próxima: Dama' })
  await seguir.waitFor()
  await p.waitForTimeout(150)
  const pe = (await seguir.boundingBox()).y + 44
  conferir(pe <= 844 && (await verdes('pecas').count()) === 1, 'ao acertar, o botão de seguir já está na tela')
  await seguir.click()
  await p.waitForTimeout(150)
  conferir(await inteiro('pecas'), 'a peça seguinte abre com o tabuleiro inteiro')

  // Parar no meio de uma lição e voltar outro dia
  await irPara(p, 'licoes')
  const licao = p.locator('#licoes')
  await licao.locator('.cartao[data-atual]').click()
  const primeira = LICOES[0].passos[0]
  conferir(
    !(await licao.getByRole('button', { name: 'Continuar' }).isVisible()),
    'na lição, “Continuar” só aparece quando a tarefa está feita',
  )
  await casa(licao, primeira.aceitas[0]).click()
  await licao.getByRole('button', { name: 'Continuar' }).click()
  await p.reload()
  await licao.getByText('Lição 1, tela 2 de').waitFor()
  conferir(true, 'recarregar volta à tela da lição em que a pessoa parou')

  // O início passa a mostrar o que retomar
  await irPara(p, 'jogar')
  await p.locator('#jogar').getByRole('button', { name: 'Começar partida' }).click()
  await lancar(p.locator('#jogar'), 'e2e4')
  await p.locator('#jogar .balao', { hasText: 'O computador jogou' }).waitFor()
  await irPara(p, 'inicio')
  const inicio = p.locator('#inicio')
  const textos = await inicio.locator('.botao-heroi, .ao-lado > a').allInnerTexts()
  conferir(
    /Continuar\s+Dama/.test(textos[0]) && textos[1].includes('Voltar à partida') && (await verdes('inicio').count()) === 1,
    `quem volta vê o próximo passo e a partida parada (${textos.map((t) => t.replace(/\s+/g, ' ')).join(' / ')})`,
  )
  conferir(await inicio.getByText('Hoje já conta').isVisible(), 'o dia praticado aparece no início')
  await p.context().close()

  // No dia seguinte, o que foi aprendido volta como revisão
  const q = await abrir({ salvo: { 'xadrez-facil:v1': { pecas: ['rei', 'dama'] } } })
  await q.getByRole('link', { name: /Revisar 2 cartões/ }).click()
  await q.getByText('Faltam 2 cartões').waitFor()
  conferir(true, 'o início leva direto à revisão do que foi aprendido')
  await q.getByRole('link', { name: 'Sair', exact: true }).click()
  await q.locator('#inicio').waitFor()
  conferir(await q.locator('.menu').isVisible(), 'sair da revisão volta para onde a pessoa estava')
  await q.context().close()
}

/** Nível fácil: o professor avisa da peça em perigo antes que ela se perca. */
async function avisoDePerigo() {
  const p = await abrir({
    aba: 'jogar/partida',
    salvo: { 'xadrez-facil:partida': { humano: 'w', nivel: 'facil', lances: ['e4', 'e5', 'Bc4', 'd5'] } },
  })
  const area = p.locator('#jogar')
  await area.locator('.balao', { hasText: 'Cuidado: seu bispo em c4 pode ser capturado' }).waitFor()
  conferir((await casa(area, 'c4').getAttribute('data-marca')) === 'dica', 'no fácil, a peça em perigo é avisada e marcada')
  await p.context().close()
}

async function pecas() {
  const p = await abrir({ aba: 'pecas' })
  const area = p.locator('#pecas')
  for (const l of PECAS_LICOES) {
    await irPara(p, 'pecas')
    await area.locator('.cartao', { hasText: `${l.nome} A fazer` }).click()
    let fen = l.fen
    const origem = criarJogo(fen)
      .moves({ verbose: true })
      .find((m) => m.piece === l.peca).from
    await casa(area, origem).click()
    const certo = criarJogo(fen)
      .moves({ verbose: true })
      .filter((m) => m.from === origem)
      .map((m) => m.to)
      .sort()
    const viu = JSON.stringify(await alvos(area)) === JSON.stringify(certo)
    await casa(area, origem).click()
    const caminho = (f, limite) => {
      const j = criarJogo(f)
      if (
        !j
          .board()
          .flat()
          .some((x) => x?.color === 'b')
      )
        return []
      if (!limite) return null
      for (const m of j.moves({ verbose: true }).filter((x) => x.piece === l.peca && x.captured)) {
        const resto = caminho(comVezDe(m.after, 'w'), limite - 1)
        if (resto) return [m, ...resto]
      }
      return null
    }
    for (const m of caminho(fen, 4)) await lancar(area, m)
    conferir(viu && (await resultado(area, 'certo').isVisible()), `peça ${l.nome}: acende as ${certo.length} casas e conclui`)
  }
  for (const l of ESPECIAIS) {
    await irPara(p, 'pecas')
    await area.locator('.cartao', { hasText: `${l.nome} A fazer` }).click()
    if (l.desafio.preparo) await area.getByRole('button', { name: l.desafio.preparo.botao }).click()
    await lancar(area, l.desafio.solucao[0])
    conferir(await resultado(area, 'certo').isVisible(), `especial ${l.nome}`)
  }
  conferir((await guardado(p)).pecas.length === 9, 'as 9 lições de peças ficaram salvas')
  await p.context().close()
}

async function licoes() {
  const p = await abrir({ aba: 'licoes', ...devices['iPhone 13'], reducedMotion: 'reduce' })
  const area = p.locator('#licoes')
  await area.locator('.cartao[data-atual]').tap()
  for (const [i, l] of LICOES.entries()) {
    for (const passo of l.passos) {
      await area.getByRole('heading', { name: passo.titulo, exact: true }).waitFor()
      if (passo.tipo === 'casa') await casa(area, passo.aceitas[0]).tap()
      else if (passo.tipo === 'sequencia')
        for (const lance of passo.lances) {
          await area.getByRole('button', { name: 'Próximo lance' }).tap()
          await area.getByText(lance.texto).waitFor()
        }
      else
        for (let k = 0; k < passo.desafio.solucao.length; k += 2) {
          await area.locator('[data-minha]').first().waitFor()
          await lancar(area, passo.desafio.solucao[k])
        }
      await area.getByRole('button', { name: /^(Continuar|Concluir lição)$/ }).tap()
    }
    await area.getByRole('heading', { name: `${l.titulo}: lição concluída` }).waitFor()
    conferir(true, `lição ${i + 1} (${l.titulo}) completa no celular`)
    if (i < LICOES.length - 1) await area.getByRole('button', { name: `Ir para a lição ${i + 2}` }).tap()
  }
  await irPara(p, 'licoes')
  await p.reload()
  conferir(await area.getByText('6 de 6 concluídas').isVisible(), 'recarregar mantém as lições')
  await p.context().close()
}

const NO_MEIO = {
  'xadrez-facil:v1': {
    pecas: ['rei', 'dama', 'torre'],
    licoes: ['tabuleiro'],
    exercicios: TEMAS[0].series.facil,
    parada: { licao: 'xeque', tela: 2 },
  },
  'xadrez-facil:partida': { humano: 'w', nivel: 'facil', lances: ['e4', 'e5', 'Nf3', 'Nc6'] },
}
async function telas() {
  await Promise.all(
    // Negativo: quem volta, com coisas feitas, uma lição pela metade, cartões para revisar e uma partida parada.
    [320, -320, 360, -390, 768, 1024, -1440].map(async (n) => {
      const width = Math.abs(n)
      const p = await abrir({ viewport: { width, height: 800 }, salvo: n < 0 ? NO_MEIO : undefined })
      const problemas = []
      const daAba = ['duplo', 'aberturas', 'finais', 'cravada-cavalo', 'italiana', 'final-torre', 'treino']
      const tarefas = [
        'pecas/rei',
        'licoes/tabuleiro',
        ...daAba.map((x) => `exercicios/${x}`),
        'revisao',
        'jogar/partida',
        'inicio',
      ]
      for (const aba of [...ABAS, ...tarefas]) {
        await abrirEndereco(p, `#${aba}`)
        await p.locator(`#${aba === 'revisao' ? 'exercicios' : aba.split('/')[0]}:not([hidden])`).waitFor()
        const r = await p.evaluate(() => ({
          sobra: document.documentElement.scrollWidth - innerWidth,
          vazando: [...document.querySelectorAll('main *, header *, footer *')]
            .filter((e) => {
              const b = e.getBoundingClientRect()
              return b.width && !e.closest('.sr-only') && (b.right > innerWidth + 1 || b.left < -1)
            })
            .map((e) => e.outerHTML.slice(0, 80)),
          pequenos: [...document.querySelectorAll('button:not(.casa):not(.termo), a, summary')]
            .filter(
              (e) => e.getBoundingClientRect().width && !e.closest('[inert], .sr-only') && !e.classList.contains('sr-only!'),
            )
            // Com mouse, a lista de lances é mais compacta.
            .filter((e) => !(e.closest('.lances') && matchMedia('(width >= 56rem) and (pointer: fine)').matches))
            .filter((e) => e.getBoundingClientRect().height < 44 || e.getBoundingClientRect().width < 44)
            .map((e) => e.textContent),
          casa: document.querySelector('.tela:not([hidden]) .casa')?.getBoundingClientRect().width,
        }))
        if (aba === 'inicio') {
          // As paradas do caminho têm altura fixa, por causa do desenho da curva: o texto precisa caber nela.
          const apertadas = await p.evaluate(() => {
            document.querySelectorAll('.etapa').forEach((d) => (d.open = true))
            return [...document.querySelectorAll('.etapa li')]
              .filter((li) => li.firstElementChild && li.querySelector('.parada').offsetHeight > li.offsetHeight)
              .map((li) => li.querySelector('.nome').textContent)
          })
          if (apertadas.length) problemas.push(`paradas que não cabem: ${apertadas}`)
        }
        if (r.sobra > 0) problemas.push(`${aba}: rolagem lateral`)
        if (r.vazando.length) problemas.push(`${aba}: vazando ${r.vazando[0]}`)
        if (r.pequenos.length) problemas.push(`${aba}: toque pequeno em ${r.pequenos}`)
        if (width >= 360 && aba !== 'dicas' && r.casa && r.casa < 44) problemas.push(`${aba}: casa de ${r.casa.toFixed(0)}px`)
      }
      conferir(
        !problemas.length,
        `${width}px${n < 0 ? ', quem volta' : ''}: 6 abas e as tarefas sem rolagem lateral e com toque ≥ 44px ${problemas.join(' | ')}`,
      )
      await p.context().close()
    }),
  )
}

try {
  // Cada cena usa a própria página e relata a própria falha, sem derrubar as outras.
  const cena = (f) => f().catch((e) => (conferir(false, `${f.name}: ${e.message.split('\n').slice(0, 14).join(' ')}`), {}))
  const jogos = async () => {
    const r = await Promise.all([
      cena(() => partidaCompleta(7, false)),
      cena(() => partidaCompleta(21, true)),
      cena(() => partidaCompleta(42, true)),
    ])
    const algum = (o) => r.some((x) => x[o])
    conferir(algum('mate'), 'venceu o computador com xeque-mate jogando pela tela')
    conferir(algum('roque'), 'fez o roque em uma partida')
    conferir(algum('promocao'), 'promoveu um peão em uma partida')
  }
  const golpe1 = () => revisaoDosGolpes(0)
  const golpe2 = () => revisaoDosGolpes(1)
  const golpe3 = () => revisaoDosGolpes(2)
  const cenas = [
    golpe1,
    golpe2,
    golpe3,
    controlesDaPartida,
    menu,
    revisaoDaPartida,
    dicaNoXeque,
    pausaDoProfessor,
    niveis,
    abertoDoDisco,
    ...(process.env.ALVO ? [] : [primeiraTela, semInternet, instalar]),
    seguranca,
    acessibilidade,
    exercicios,
    aberturas,
    finais,
    treinoDoDia,
    cabeNoCelular,
    revisao,
    primeiraVisita,
    telasGuardadas,
    avisoDePerigo,
    movimento,
    pecas,
    licoes,
    telas,
  ]
  const [, , grupo, so] = process.argv
  const temas = TEMAS.map((t, n) => () => resolverTema(t, n))
  const fazer = {
    jogos,
    cenas: () => Promise.all(cenas.filter((f) => !so || so.split(',').includes(f.name)).map(cena)),
    temas: () => Promise.all(temas.filter((_, n) => !so || n % 2 === +so).map(cena)),
  }
  if (grupo) await fazer[grupo]()
  else for (const f of Object.values(fazer)) await f()
} finally {
  await navegador.close()
  await letrasLargas.close()
  await vite.close()
  servidor.close()
}
console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo certo.')
process.exit(falhas.length ? 1 : 0)
