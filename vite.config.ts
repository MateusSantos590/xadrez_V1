import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vitest/config'
import { LEVE, primeiraTela, semInternet, trancar } from './construcao/plugins'

// Três formas do mesmo site:
//   production  para hospedar (GitHub Pages e outros): em partes, com primeira tela pronta e uso sem internet.
//   arquivo     um único index.html, que abre com dois cliques.
//   embutido    o mesmo arquivo, para plataformas que já aplicam a própria política de segurança e
//               colocam scripts delas na página.
export default defineConfig(({ mode, command }) => {
  const umArquivo = mode === 'arquivo' || mode === 'embutido'
  return {
    base: './',
    publicDir: umArquivo ? false : 'public',
    resolve: {
      alias: [
        ...(command === 'build' ? LEVE : []),
        // No arquivo único, o motor precisa vir dentro do código.
        ...(umArquivo ? [{ find: /^(.*\.worker)\?worker$/, replacement: '$1?worker&inline' }] : []),
      ],
    },
    build: { modulePreload: { polyfill: false } },
    plugins: [
      react(),
      tailwindcss(),
      ...(umArquivo ? [viteSingleFile()] : mode === 'production' ? [primeiraTela(process.env.SITE_URL)] : []),
      ...(mode === 'production' ? [trancar(true), semInternet()] : mode === 'arquivo' ? [trancar(false)] : []),
    ],
    test: { include: ['testes/**/*.test.ts'] },
  }
})
