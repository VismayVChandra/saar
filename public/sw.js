/*
 * Sāra service worker.
 *
 * - The app shell, icons and every built asset (scripts, styles, fonts and the
 *   lazy-loaded page/chapter chunks) are precached so the whole app opens and
 *   reads offline after the first visit.
 * - Navigations are network-first: online you always receive the latest HTML;
 *   offline the cached shell answers and the client-side router shows the page.
 * - Other same-origin requests use stale-while-revalidate.
 *
 * All URLs are relative to this file (or prefixed with the configured base by
 * the build), so the same worker works at a domain root (Vercel, custom domain)
 * and under a sub-path (GitHub Pages project sites).
 *
 * `BUILD_ASSETS` and `BUILD_ID` are filled in by the Vite plugin
 * `serviceWorkerManifest()` in vite.config.ts after every production build.
 * The comment-wrapped placeholders below are replaced verbatim in dist/sw.js.
 */
const BUILD_ID = /*__SARA_BUILD_ID__*/'dev';
const VERSION = `v1-${BUILD_ID}`;
const BUILD_ASSETS = /*__SARA_BUILD_ASSETS__*/[];
const SHELL_CACHE = `sara-${VERSION}-shell`;
const ASSET_CACHE = `sara-${VERSION}-assets`;

const SCOPE = new URL('./', self.location.href).href;
const INDEX_URL = new URL('./index.html', self.location.href).href;

const PRECACHE = [
  './',
  './index.html',
  './favicon.svg',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './apple-touch-icon.png',
  './og-image.png',
  ...BUILD_ASSETS,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      // Add files individually: one missing optional asset must not block installation.
      await Promise.allSettled(
        PRECACHE.map(async (url) => {
          const request = new Request(url, { cache: 'reload' });
          const response = await fetch(request);
          if (response && response.ok) await cache.put(request, response);
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL_CACHE, ASSET_CACHE]);
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('sara-') && !keep.has(key))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (!url.href.startsWith(SCOPE)) return;
  if (request.headers.has('range')) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(event, request));
});

async function handleNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      // Every in-scope navigation serves the same single-page app shell.
      cache.put(new Request(INDEX_URL), response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = (await cache.match(INDEX_URL)) || (await cache.match(SCOPE));
    if (cached) return cached;
    return new Response(
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sāra — offline</title></head>' +
        '<body style="margin:0;padding:3rem 1.5rem;font-family:Georgia,serif;background:#f7f1e6;color:#2a2018;text-align:center">' +
        '<h1 style="font-size:1.6rem">Sāra is offline</h1>' +
        '<p style="color:#4f4134;line-height:1.7">This page has not been saved on this device yet. Reconnect to the internet once and it will be available offline afterwards.</p>' +
        '</body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  }
}

async function staleWhileRevalidate(event, request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);

  const network = fetch(request).then((response) => {
    if (response && response.ok && response.type === 'basic') {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  });

  if (cached) {
    // Refresh in the background while answering immediately from cache.
    event.waitUntil(network.catch(() => undefined));
    return cached;
  }

  try {
    return await network;
  } catch {
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}
