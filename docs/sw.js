const VERSION = '2026-12-08-10';
const CACHE_NAME = `jsbdc-static-${VERSION}`;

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

const dataUrls = async () => {
  const [books, index] = await Promise.all([
    fetch('./data/books.json').then((response) => response.json()),
    fetch('./data/dictionary/index.json').then((response) => response.json()),
  ]);
  return [
    './data/books.json',
    './data/dictionary/index.json',
    ...books.map((book) => `./data/relations/${book.id}.json`),
    ...index.letters.map((item) => `./data/dictionary/${item.letter}.json`),
  ];
};

self.addEventListener('install', (event) => {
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
          await cache.add(url);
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
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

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
