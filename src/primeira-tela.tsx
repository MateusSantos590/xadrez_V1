import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'

/** Usado só no build: o HTML do início para quem nunca entrou. */
export const desenhar = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
