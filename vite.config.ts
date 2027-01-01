import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vitest/config'

async function hashes(html: string, marca: 'script' | 'style') {
  const trechos = [...html.matchAll(new RegExp(`<${marca}\\b[^>]*>([\\s\\S]*?)</${marca}>`, 'g'))].map((m) => m[1])
  if (!trechos.length || trechos.some((t) => !t)) throw new Error(`${marca} não foi embutido na página`)
  const contas = await Promise.all(trechos.map((t) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))))
  return contas.map((h) => `'sha256-${btoa(String.fromCharCode(...new Uint8Array(h)))}'`).join(' ')
}

/**
 * Tranca a página pronta: só rodam o script e o estilo gerados neste build (conferidos pelo hash),
 * e nada sai para a internet. As regras que só valem em cabeçalho HTTP estão em public/_headers e vercel.json.
 */
const trancar = (): Plugin => ({
  name: 'politica-de-seguranca',
  enforce: 'post',
  generateBundle: {
    // Depois do viteSingleFile: o hash tem de ser do conteúdo já embutido.
    order: 'post',
    async handler(_, arquivos) {
      const pagina = arquivos['index.html']
      if (pagina?.type !== 'asset') return
      const html = String(pagina.source)
      const politica = [
        "default-src 'none'",
        `script-src ${await hashes(html, 'script')}`,
        `style-src ${await hashes(html, 'style')}`,
        'img-src data:',
        'font-src data:',
        'worker-src blob:',
        "base-uri 'none'",
        "form-action 'none'",
      ].join('; ')
      const marca = '<meta charset="UTF-8" />'
      pagina.source = html.replace(marca, `${marca}\n    <meta http-equiv="Content-Security-Policy" content="${politica}" />`)
    },
  },
})

// O build sai em um único index.html (fontes, estilos e código embutidos): abre com dois cliques,
// sem servidor. O modo "embutido" é para plataformas que já aplicam a própria política de segurança
// e colocam scripts delas na página.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), viteSingleFile(), mode !== 'embutido' && trancar()],
  test: { include: ['testes/**/*.test.ts'] },
}))
