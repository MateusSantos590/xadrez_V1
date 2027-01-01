/*
 * Guarda o site no aparelho. O build troca a versão e a lista de arquivos (construcao/plugins.ts).
 * Cada versão tem a própria gaveta. A nova só assume quando todas as abas da antiga fecham, para ninguém
 * ficar com metade de cada uma no meio de uma partida.
 */
const PREFIXO = 'xadrez-facil-'
const GAVETA = PREFIXO + '__VERSAO__'
const ARQUIVOS = ['__ARQUIVOS__']
const PACIENCIA = 2500

self.addEventListener('install', (e) => {
  // "reload" ignora a cópia que o navegador guarda por 10 minutos: a gaveta nova precisa da página nova.
  e.waitUntil(caches.open(GAVETA).then((g) => g.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' })))))
})

self.addEventListener('activate', (e) => {
  // O endereço github.io é dividido com outros projetos: só as gavetas daqui podem sair.
  e.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith(PREFIXO) && n !== GAVETA).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  )
})

/** A página vem da internet, para mostrar a versão nova. Se demorar ou falhar, vale a guardada. */
async function abrirPagina(pedido) {
  const guardada = await (await caches.open(GAVETA)).match('./')
  const daRede = fetch(pedido)
  if (!guardada) return daRede
  const espera = new Promise((ok) => setTimeout(ok, PACIENCIA, guardada))
  return Promise.race([daRede.then((r) => (r.ok ? r : guardada)).catch(() => guardada), espera])
}

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  if (request.mode === 'navigate') return e.respondWith(abrirPagina(request))
  e.respondWith(caches.match(request).then((achado) => achado ?? fetch(request)))
})
