import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// O build sai em um único index.html (fontes, estilos e código embutidos):
// abre com dois cliques, sem servidor, e pode ser publicado em qualquer lugar.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  test: { include: ['testes/**/*.test.ts'] },
})
