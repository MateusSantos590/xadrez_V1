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

/**
 * Na primeira visita a tela já veio desenhada e o código só assume. Nos outros casos, ela é refeita com o que está salvo.
 * Quem tocou em um botão antes de o código chegar já mudou o endereço: vale como outra tela, e não como a primeira.
 */
function comecar() {
  if (raiz.firstElementChild && !('espera' in pagina.dataset) && location.hash.length < 2) return hydrateRoot(raiz, site)
  raiz.replaceChildren()
  delete pagina.dataset.espera
  createRoot(raiz).render(site)
}
// Com a tela já à vista, carregar e assumir viram duas tarefas curtas, e um toque nesse meio-tempo não espera pelas duas.
if (raiz.firstElementChild && !('espera' in pagina.dataset)) setTimeout(comecar)
else comecar()

// Só a versão hospedada sabe abrir sem internet; o arquivo único já está no aparelho.
if (import.meta.env.MODE === 'production' && 'serviceWorker' in navigator)
  window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => {}))
