import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

const raiz = document.getElementById('raiz')!
const site = (
  <StrictMode>
    <App />
  </StrictMode>
)
const pagina = document.documentElement

// Na primeira visita a tela já veio desenhada e o código só assume. Nos outros casos, ela é refeita com o que está salvo.
if (raiz.firstElementChild && !('espera' in pagina.dataset)) hydrateRoot(raiz, site)
else {
  raiz.replaceChildren()
  delete pagina.dataset.espera
  createRoot(raiz).render(site)
}

// Só a versão hospedada sabe abrir sem internet; o arquivo único já está no aparelho.
if (import.meta.env.MODE === 'production' && 'serviceWorker' in navigator)
  window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => {}))
