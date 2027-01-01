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
  // O navegador guarda tudo por 10 minutos. O que está em assets muda de nome quando muda, então a cópia serve e
  // ninguém baixa duas vezes. O resto tem nome fixo: "reload" pula a cópia, e a gaveta nova recebe a página nova.
  const pedir = (a) => new Request(a, { cache: a.startsWith('./assets/') ? 'default' : 'reload' })
  e.waitUntil(caches.open(GAVETA).then((g) => g.addAll(ARQUIVOS.map(pedir))))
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

/**
 * Abrir o site usa a página guardada, sem esperar a rede: com sinal ruim, essa espera era a maior parte da abertura.
 * O navegador confere a cada visita se há versão nova e a deixa baixada para a próxima.
 * Recarregar é pedir a mais recente: aí a página vem da internet. Se demorar ou falhar, vale a guardada.
 */
async function abrirPagina(pedido) {
  const guardada = await (await caches.open(GAVETA)).match('./')
  const recarregando = pedido.isReloadNavigation ?? pedido.cache !== 'default'
  if (guardada && !recarregando) return guardada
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
