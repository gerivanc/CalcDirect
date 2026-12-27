/*
 * CalcDirect — service worker (cache-first, 100% offline após a 1ª visita).
 * Ao lançar uma versão nova, suba CACHE_VERSION (padrão calc-vX.Y.Z, conferido no CI).
 * O deploy acrescenta o hash do commit, então o cache sempre se renova em produção.
 *
 * As páginas pedem CSS e JS como nome?v=versão (ex.: style.css?v=1.9.0). Cada versão
 * tem endereços próprios: uma página nova nunca recebe o estilo de uma versão antiga.
 * O deploy troca ?v=X.Y.Z por ?v=X.Y.Z-hash nas páginas, igual ao CACHE_VERSION.
 */
const CACHE_VERSION = 'calc-v1.9.0';
const V = CACHE_VERSION.slice('calc-v'.length);
const versioned = u => /\.(css|js)$/.test(u) ? u + '?v=' + V : u;

// Sem estes o app não funciona: se um falhar, a instalação do SW falha.
const REQUIRED_ASSETS = [
  './',
  'index.html',
  'style.css',
  'theme.js',
  'config.js',
  'core.js',
  'ui.js',
  'app.js',
  'site.webmanifest',
  'unidades.html',
  'units.js',
  'unidades.js',
  'picker.js',
  'fresh.js',
  'bhaskara.html',
  'quad.js',
  'bhaskara.js',
  'programador.html',
  'prog.js',
  'programador.js',
  'grafico.html',
  'graphcore.js',
  'grafico.js',
  'datas.html',
  'dates.js',
  'datas.js',
  'moeda.html',
  'money.js',
  'moeda.js',
  'rates.json'
];

// Desejáveis, mas não bloqueiam a instalação se faltarem.
const OPTIONAL_ASSETS = [
  'favicon.svg',
  'favicon.ico',
  'favicon-96x96.png',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  '404.html',
  'privacidade.html'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    // cache: 'reload' ignora o cache HTTP do navegador, para a versão nova não herdar arquivos velhos
    await cache.addAll(REQUIRED_ASSETS.map(u => new Request(versioned(u), { cache: 'reload' })));
    await Promise.all(OPTIONAL_ASSETS.map(u => cache.add(new Request(versioned(u), { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('calc-') && k !== CACHE_VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Página direto do servidor (cache: 'no-cache' revalida e ignora o cache HTTP de até 10 min do
// GitHub Pages). Um pedido de navegação não aceita opções novas, então é refeito pelo endereço;
// se o servidor redirecionar, segue o pedido original, que o navegador sabe redirecionar.
async function fresh(req) {
  const res = await fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }));
  return res.redirected ? fetch(req) : res;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // Páginas (navegação): rede primeiro, para cada deploy aparecer já na primeira abertura.
  // Sem rede (ou rede lenta, 3 s), usa a cópia guardada: o app continua funcionando offline.
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      try {
        const res = await Promise.race([
          fresh(req),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000))
        ]);
        if (res.ok && res.type === 'basic') cache.put(req, res.clone());
        return res;
      } catch (e) {
        return (await caches.match(req, { ignoreSearch: true })) ||
               (await caches.match('index.html')) || Response.error();
      }
    })());
    return;
  }

  // Cotações (rates.json): rede primeiro, para a Moeda pegar a do dia; sem rede, a última guardada.
  if (new URL(req.url).pathname.endsWith('/rates.json')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      const key = new Request(new URL('rates.json', self.registration.scope).href);
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res.ok && res.type === 'basic') cache.put(key, res.clone());
        return res;
      } catch (e) {
        return (await cache.match(key)) || (await caches.match(key)) || Response.error();
      }
    })());
    return;
  }

  // Demais arquivos: cache primeiro, pelo endereço exato (com ?v=versão).
  // Endereço de outra versão não casa com o cache: vem da rede.
  event.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') {
        const cache = await caches.open(CACHE_VERSION);
        cache.put(req, res.clone());
      }
      return res;
    } catch (e) {
      return Response.error();
    }
  })());
});
