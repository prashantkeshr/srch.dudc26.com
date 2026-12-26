// Dhurta Search service worker.
// - App shell: precached, network-first for page loads (4 s timeout) with the cached shell as fallback.
// - /assets/* (hashed, immutable): cache-first, capped so it cannot grow without bound.
// - Search pages are never stored, so queries do not end up in Cache Storage.
const VERSION = 'v6';
const SHELL_CACHE = `dhurta-shell-${VERSION}`;
const ASSET_CACHE = `dhurta-assets-${VERSION}`;
const MAX_ASSET_ENTRIES = 80;
const NAV_TIMEOUT_MS = 4000;

const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/favicon.ico',
  '/favicon-48.png',
  '/dhurta-icon.png',
  '/pwa-192.png',
  '/pwa-512.png',
  '/pwa-maskable-512.png',
  '/favicon-96.png',
  '/favicon-192.png',
  '/apple-touch-icon.png',
  '/og-image.png',
  '/offline.html',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS)));
  // No skipWaiting: the new worker takes over on the next visit, so a page that is
  // already open never has its files swapped underneath it.
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== SHELL_CACHE && k !== ASSET_CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

function fetchWithTimeout(request, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(request, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  if (url.pathname === '/manifest.json') {
    e.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }

  // Page loads
  if (req.mode === 'navigate') {
    e.respondWith(
      fetchWithTimeout(req, NAV_TIMEOUT_MS)
        .then((response) => {
          // Keep the shell fresh, but only ever store the home page, never /search?q=...
          if (url.pathname === '/' && !url.search && response.ok) {
            const clone = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', clone));
          }
          return response;
        })
        .catch(async () => (await caches.match('/index.html')) || (await caches.match('/offline.html')))
    );
    return;
  }

  // Hashed build output: immutable, so cache-first
  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const response = await fetch(req);
        if (response.ok) {
          cache.put(req, response.clone()).then(() => trim(cache, MAX_ASSET_ENTRIES));
        }
        return response;
      })
    );
    return;
  }

  // Icons and other static files: serve the cached copy, refresh it in the background
  if (/\.(svg|png|jpg|ico|webp|woff2?|xml|json)$/.test(url.pathname)) {
    e.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const refresh = fetch(req)
          .then((response) => {
            if (response.ok) cache.put(req, response.clone());
            return response;
          })
          .catch(() => cached);
        return cached || refresh;
      })
    );
  }
});
