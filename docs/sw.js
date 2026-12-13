/*
 * CalcDirect — service worker (cache-first, 100% offline após a 1ª visita).
 * Ao lançar uma versão nova, suba CACHE_VERSION (padrão calc-vX.Y.Z, conferido no CI).
 * O deploy acrescenta o hash do commit, então o cache sempre se renova em produção.
 */
const CACHE_VERSION = 'calc-v1.3.0';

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
  'unidades.js'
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
    await cache.addAll(REQUIRED_ASSETS.map(u => new Request(u, { cache: 'reload' })));
    await Promise.all(OPTIONAL_ASSETS.map(u => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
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
          fetch(req),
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

  // Demais arquivos: cache primeiro (o cache é trocado inteiro a cada versão).
  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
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
