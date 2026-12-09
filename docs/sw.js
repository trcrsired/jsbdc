const VERSION = '2026-12-09-27';
const CACHE_NAME = `jsbdc-static-${VERSION}`;
let isUpdate = false;

const CORE = [
  './',
  './app.js',
  './app.css',
  './manifest.webmanifest',
  './favicon.ico',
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

const fetchJson = async (url, attempts = 4) => {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (response.ok) return response.json();
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(150 * (attempt + 1));
  }
  throw lastError;
};

const addWithRetry = async (cache, url, attempts = 4) => {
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

const dataUrls = async () => {
  const [books, index] = await Promise.all([
    fetchJson('./data/books.json'),
    fetchJson('./data/dictionary/index.json'),
  ]);
  return [
    './data/books.json',
    './data/dictionary/index.json',
    ...books.map((book) => `./data/relations/${book.id}.json`),
    ...books
      .filter((book) => book.dictionary)
      .map((book) => `./data/dictionary/${book.dictionary}.json`),
    ...index.letters.map((item) => `./data/dictionary/${item.letter}.json`),
  ];
};

self.addEventListener('install', (event) => {
  isUpdate = Boolean(self.registration.active);
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const urls = [...CORE];
      try {
        urls.push(...(await dataUrls()));
      } catch (error) {
        console.error('dataUrls failed', error);
      }
      const failed = [];
      for (const url of [...new Set(urls)]) {
        try {
          await addWithRetry(cache, url);
        } catch (error) {
          failed.push(url);
        }
      }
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
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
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
    if (new URL(request.url).pathname !== scopePath) return;
    event.respondWith(
      (async () => {
        const cached = await caches.match('./');
        if (cached) return cached;
        try {
          return await fetch(request);
        } catch {
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        return await fetch(request);
      } catch {
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      }
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
