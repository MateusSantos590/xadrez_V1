import { readFile } from 'node:fs/promises'
import type { OutputBundle } from 'rolldown'
import { createServer, type Plugin } from 'vite'

/**
 * O site é escrito em React e publicado com o Preact, que entende o mesmo código e é bem menor: 40% menos para baixar
 * no arquivo principal. Ao desenvolver (npm run dev) vale o React; os testes de navegador rodam sobre o que é publicado.
 */
export const LEVE = [
  { find: /^react-dom\/server$/, replacement: 'preact/compat/server' },
  { find: /^react-dom\/client$/, replacement: 'preact/compat/client' },
  { find: /^react\/jsx-runtime$/, replacement: 'preact/jsx-runtime' },
  { find: /^react(-dom)?$/, replacement: 'preact/compat' },
]

const MARCA = '<meta charset="UTF-8" />'

async function sha256(texto: string) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)))
}

/** Hashes do que está escrito dentro da página. Trecho vazio quer dizer que o build falhou em embutir. */
async function hashes(html: string, marca: 'script' | 'style') {
  const trechos = [...html.matchAll(new RegExp(`<${marca}\\b(?![^>]*\\bsrc=)[^>]*>([\\s\\S]*?)</${marca}>`, 'g'))].map(
    (m) => m[1],
  )
  if (!trechos.length || trechos.some((t) => !t)) throw new Error(`${marca} não foi embutido na página`)
  const contas = await Promise.all(trechos.map(sha256))
  return contas.map((h) => `'sha256-${btoa(String.fromCharCode(...h))}'`).join(' ')
}

function pagina(arquivos: OutputBundle) {
  const html = arquivos['index.html']
  if (html?.type !== 'asset') throw new Error('index.html não saiu no build')
  return html
}

/**
 * Tranca a página pronta: só rodam o script e o estilo gerados neste build, e nada sai para a internet.
 * As regras que só valem em cabeçalho HTTP estão em public/_headers e vercel.json.
 */
export const trancar = (emPartes: boolean): Plugin => ({
  name: 'politica-de-seguranca',
  enforce: 'post',
  generateBundle: {
    // Por último: o hash tem de ser do conteúdo já embutido.
    order: 'post',
    async handler(_, arquivos) {
      const saida = pagina(arquivos)
      const html = String(saida.source)
      const politica = [
        "default-src 'none'",
        `script-src ${emPartes ? "'self' " : ''}${await hashes(html, 'script')}`,
        `style-src ${await hashes(html, 'style')}`,
        // A primeira tela já vem desenhada, e a posição de cada casa do passeio é um atributo style.
        ...(emPartes ? ["style-src-attr 'unsafe-inline'", "manifest-src 'self'"] : []),
        `img-src ${emPartes ? "'self' " : ''}data:`,
        `font-src ${emPartes ? "'self' " : ''}data:`,
        `worker-src ${emPartes ? "'self'" : 'blob:'}`,
        "base-uri 'none'",
        "form-action 'none'",
      ].join('; ')
      saida.source = html.replace(MARCA, `${MARCA}\n    <meta http-equiv="Content-Security-Policy" content="${politica}" />`)
    },
  },
})

/** Desenha o início de quem nunca entrou, com os mesmos componentes do site. */
async function desenharInicio(raiz: string) {
  const vite = await createServer({
    root: raiz,
    configFile: false,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    resolve: { alias: LEVE },
    ssr: { noExternal: ['lucide-react'] },
    oxc: { jsx: { runtime: 'automatic', development: false } },
  })
  try {
    return (await vite.ssrLoadModule('/src/primeira-tela.tsx')).desenhar() as string
  } finally {
    await vite.close()
  }
}

/**
 * Roda antes de qualquer desenho, em três partes:
 * 1. Quem já tem algo salvo, ou abriu outra tela, não pode ver a primeira visita piscar antes da tela certa.
 * 2. As marcas do aparelho, com as mesmas regras de src/estado/movimento.ts. Postas depois, elas fariam o navegador
 *    recalcular o estilo da página inteira.
 * 3. As peças são letras de uma fonte nossa. Pedida já aqui, ela fica pronta junto com o tabuleiro, e não um quadro depois.
 */
const ANTES_DE_TUDO = [
  "(function(d,n){try{var c=Object.keys(localStorage).some(function(k){return k.startsWith('xadrez-facil:')});",
  "if(location.hash.length>1)d.espera='';else if(c)d.espera='menu';",
  "if(localStorage.getItem('xadrez-facil:animacoes')==='false')d.quieto=''}catch(e){}",
  "if(n.deviceMemory<=4||n.hardwareConcurrency<=2||(n.connection||{}).saveData)d.leve=''",
  '})(document.documentElement.dataset,navigator);',
  `document.fonts.load("1em 'Pecas Xadrez Facil'",'\\ue000')`,
].join('')

/**
 * Deixa a página pronta para aparecer no primeiro pacote que chega: estilo dentro dela, primeira tela já
 * desenhada e fontes pedidas cedo. O código chega depois e assume o que já está na tela.
 */
export const primeiraTela = (endereco?: string): Plugin => {
  let raiz = ''
  return {
    name: 'primeira-tela',
    enforce: 'post',
    configResolved: (c) => void (raiz = c.root),
    async generateBundle(_, arquivos) {
      const saida = pagina(arquivos)
      let html = String(saida.source)
      const trocar = (de: string | RegExp, para: string) => {
        if (html.split(de).length !== 2) throw new Error(`a página mudou: não achei ${de}`)
        html = html.replace(de, () => para)
      }

      const folha = Object.values(arquivos).find((a) => a.fileName.endsWith('.css'))
      if (folha?.type !== 'asset') throw new Error('folha de estilo não saiu no build')
      // Fica de fora o que já está na página: fontes embutidas e tintas do próprio desenho (#).
      const estilo = String(folha.source).replace(/url\((?!["']?(?:data:|#))(?:\.\/)?/g, 'url(./assets/')
      delete arquivos[folha.fileName]
      trocar(/\s*<link rel="stylesheet"[^>]*>/, '')

      const fontes = Object.keys(arquivos).filter((a) => a.endsWith('.woff2'))
      const cabeca = [
        ...fontes.map((f) => `<link rel="preload" href="./${f}" as="font" type="font/woff2" crossorigin />`),
        '<link rel="manifest" href="./site.webmanifest" />',
        '<link rel="apple-touch-icon" href="./icones/apple-180.png" />',
        '<meta property="og:type" content="website" />',
        '<meta property="og:locale" content="pt_BR" />',
        '<meta property="og:site_name" content="Xadrez Fácil" />',
        '<meta property="og:title" content="Xadrez Fácil: aprenda xadrez jogando, do zero" />',
        '<meta property="og:description" content="Uma regra por vez, direto no tabuleiro. De graça e sem cadastro." />',
        '<meta name="twitter:card" content="summary_large_image" />',
        // A prévia do link só funciona com o endereço completo, que muda conforme a hospedagem.
        ...(endereco
          ? [
              `<link rel="canonical" href="${endereco}" />`,
              `<meta property="og:url" content="${endereco}" />`,
              `<meta property="og:image" content="${endereco}icones/previa.png" />`,
              '<meta property="og:image:width" content="1200" />',
              '<meta property="og:image:height" content="630" />',
              '<meta property="og:image:alt" content="Os seis adversários do Xadrez Fácil, do peão ao rei" />',
            ]
          : []),
        `<style>${estilo}</style>`,
        `<script>${ANTES_DE_TUDO}</script>`,
      ]
      trocar(/\s*<meta name="claude:search"[^>]*>/, '')
      trocar('<title>Xadrez Fácil</title>', '<title>Xadrez Fácil: aprenda xadrez jogando, do zero</title>')
      trocar(MARCA, [MARCA, ...cabeca].join('\n    '))
      trocar('<div id="raiz"></div>', `<div id="raiz">${await desenharInicio(raiz)}</div>`)
      saida.source = html
    },
  }
}

/** Gera o sw.js, que guarda o site no aparelho: a segunda visita abre sem esperar a rede, e sem internet também. */
export const semInternet = (): Plugin => {
  let raiz = ''
  return {
    name: 'sem-internet',
    enforce: 'post',
    configResolved: (c) => void (raiz = c.root),
    generateBundle: {
      order: 'post',
      async handler(_, arquivos) {
        const partes = Object.values(arquivos)
        const conteudo = partes.map((a) => a.fileName + (a.type === 'chunk' ? a.code : a.source)).join('\n')
        const versao = [...(await sha256(conteudo))]
          .slice(0, 6)
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')
        const lista = [
          './',
          ...partes.map((a) => `./${a.fileName}`).filter((a) => a !== './index.html'),
          './site.webmanifest',
          './icones/icone-192.png',
        ]
        const modelo = await readFile(`${raiz}/construcao/sw.js`, 'utf8')
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: modelo.replace("'__VERSAO__'", JSON.stringify(versao)).replace("['__ARQUIVOS__']", JSON.stringify(lista)),
        })
      },
    },
  }
}
