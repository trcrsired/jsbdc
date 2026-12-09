const VERSION = '2026-12-09-31';
const CORE_CACHE = `jsbdc-core-${VERSION}`;
const DATA_CACHE = 'jsbdc-data-v1';
let isUpdate = false;

const CORE = [
  './',
  './app.js',
  './app.css',
  './manifest.webmanifest',
  './favicon.ico',
  './data/books.json',
  './icons/favicon-32.webp',
  './icons/favicon-48.webp',
  './icons/apple-touch-icon.png',
  './icons/icon-192.webp',
  './icons/icon-512.webp',
  './icons/maskable-512.webp',
  './assets/achievement.webp',
  './assets/Background.webp',
  './assets/book-library.webp',
  './assets/congratulation.webp',
  './assets/nav-incorrect.webp',
  './assets/nav-next.webp',
  './assets/nav-no.webp',
  './assets/nav-right.webp',
  './assets/nav-yes.webp',
  './assets/score.webp',
  './assets/selectbook.webp',
  './assets/voice-check.webp',
  './assets/voice-no.webp',
  './assets/voice-yes.webp',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const addWithRetry = async (cache, url, attempts = 3) => {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      await cache.add(url);
      return;
    } catch (error) {
      lastError = error;
    }
    await sleep(150 * (attempt + 1));
  }
  throw lastError;
};

const offlineResponse = () =>
  new Response('Offline', { status: 503, statusText: 'Offline' });

const putInCache = async (cacheName, request, response) => {
  if (!response.ok) return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
};

// Data files are fetched only when a book or a word needs them. Serve the cached
// copy immediately, then refresh it in the background when the network is available.
const staleWhileRevalidate = async (event) => {
  const cached = await caches.match(event.request);
  if (cached) {
    event.waitUntil(
      (async () => {
        try {
          const response = await fetch(event.request, { cache: 'no-cache' });
          if (response.ok) {
            await putInCache(DATA_CACHE, event.request, response.clone());
          }
        } catch {
          // Offline: keep the cached copy.
        }
      })(),
    );
    return cached;
  }

  try {
    const response = await fetch(event.request);
    if (response.ok) {
      event.waitUntil(putInCache(DATA_CACHE, event.request, response.clone()));
    }
    return response;
  } catch {
    return offlineResponse();
  }
};

self.addEventListener('install', (event) => {
  isUpdate = Boolean(self.registration.active);
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CORE_CACHE);
      const failed = [];
      await Promise.all(
        CORE.map(async (url) => {
          try {
            await addWithRetry(cache, url);
          } catch (error) {
            failed.push(url);
          }
        }),
      );
      if (failed.length) {
        const failedUrl = new URL('./_sw-failed.json', self.registration.scope);
        await cache.put(
          failedUrl,
          new Response(JSON.stringify(failed), {
            headers: { 'content-type': 'application/json' },
          }),
        );
        const clients = await self.clients.matchAll();
        for (const client of clients) {
          client.postMessage({ type: 'SW_CACHE_FAILED', failed });
        }
      }
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith('jsbdc-') &&
              key !== CORE_CACHE &&
              key !== DATA_CACHE,
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
      if (isUpdate) {
        const clients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of clients) {
          client.navigate(self.registration.scope).catch(() => {});
        }
      }
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === '/api/voice') return;

  if (request.mode === 'navigate') {
    const scopePath = new URL(self.registration.scope).pathname;
    if (url.pathname !== scopePath) return;
    event.respondWith(
      (async () => {
        const cached = await caches.match('./');
        if (cached) return cached;
        try {
          return await fetch(request);
        } catch {
          return offlineResponse();
        }
      })(),
    );
    return;
  }

  if (url.pathname.endsWith('.json') && url.pathname.includes('/data/')) {
    event.respondWith(staleWhileRevalidate(event));
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        return await fetch(request);
      } catch {
        return offlineResponse();
      }
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
