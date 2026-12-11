const VERSION = '2026-12-11-11';
const CORE_CACHE = `jsbdc-core-${VERSION}`;
const DATA_CACHE = 'jsbdc-data-v2';
let isUpdate = false;

const CORE = [
  './',
  './app.js',
  './app.css',
  './shuffle.wasm',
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

const scopeUrl = (path) => new URL(path, self.registration.scope).href;
const MANIFEST_URL = scopeUrl('./data/manifest.json');

const fetchJson = async (url) => {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const readCachedManifest = async (cache) => {
  const response = await cache.match(MANIFEST_URL);
  if (!response) return null;
  try {
    const manifest = await response.json();
    return manifest && typeof manifest.files === 'object' ? manifest : null;
  } catch {
    return null;
  }
};

// Fallback for deployments that predate manifest.json.
const discoverDataFiles = async () => {
  const urls = new Set([scopeUrl('./data/books.json')]);
  try {
    const books = await fetchJson(scopeUrl('./data/books.json'));
    for (const book of books) {
      if (!book || book.id === undefined || book.id === null) continue;
      urls.add(scopeUrl(`./data/relations/${book.id}.json`));
    }
  } catch {
    // Keep whatever could be discovered.
  }
  try {
    const index = await fetchJson(scopeUrl('./data/dictionary/index.json'));
    for (const item of index.letters ?? []) {
      if (!item || !item.letter) continue;
      urls.add(scopeUrl(`./data/dictionary/${item.letter}.json`));
    }
  } catch {
    // Keep whatever could be discovered.
  }
  urls.add(scopeUrl('./data/dictionary/incel.json'));
  return [...urls];
};

const mapLimit = async (items, limit, worker) => {
  const queue = [...items];
  const run = async () => {
    while (queue.length) {
      const item = queue.shift();
      if (item === undefined) return;
      await worker(item);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => run()),
  );
};

// Download every data file in parallel and keep it in the persistent data
// cache. Existing entries stay usable if a refresh fails, and conditional
// requests make repeat installs cheap when only the app shell changed.
const warmDataCache = async () => {
  const cache = await caches.open(DATA_CACHE);
  let manifest = null;
  try {
    const response = await fetch(MANIFEST_URL, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    manifest = await response.json();
  } catch {
    manifest = null;
  }

  const targets = [];
  if (manifest && manifest.files) {
    const cachedManifest = await readCachedManifest(cache);
    const cachedFiles = cachedManifest?.files ?? {};
    for (const [path, hash] of Object.entries(manifest.files)) {
      if (typeof path !== 'string' || typeof hash !== 'string') continue;
      const url = scopeUrl(`./data/${path}`);
      // Skip the request entirely when the hash is unchanged and the file is
      // still present. This keeps updates proportional to the changed data.
      if (cachedFiles[path] === hash && (await cache.match(url))) continue;
      targets.push(url);
    }
  } else {
    targets.push(...(await discoverDataFiles()));
  }

  const failed = [];
  await mapLimit(targets, 8, async (url) => {
    try {
      const response = await fetch(url, { cache: 'no-cache' });
      if (response.ok) {
        await cache.put(url, response);
        return;
      }
      throw new Error(`HTTP ${response.status}`);
    } catch {
      const cached = await cache.match(url);
      if (!cached) failed.push(url);
    }
  });

  if (manifest) {
    await cache.put(
      MANIFEST_URL,
      new Response(JSON.stringify(manifest), {
        headers: { 'content-type': 'application/json' },
      }),
    );
  }

  if (failed.length) {
    const clients = await self.clients.matchAll();
    for (const client of clients) {
      client.postMessage({ type: 'SW_DATA_INCOMPLETE', failed });
    }
  }
  return failed;
};

// Data files are served from the persistent cache first, then refreshed in the
// background when the network is available.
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
      await warmDataCache();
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
  if (event.data === 'WARM_DATA') event.waitUntil(warmDataCache());
});
