/* Service Worker — نظام غرفة تجارة كربلاء المقدسة */
'use strict';

const CACHE = 'kcc-app-v7';

const PRECACHE = [
  './',
  './index.html',
  './css/app.css?v=6',
  './fonts/plex-arabic.css',
  './js/data.js?v=6',
  './js/core.js?v=6',
  './js/member.js?v=6',
  './js/community.js?v=6',
  './js/member-extra.js?v=6',
  './js/admin-services.js?v=6',
  './js/admin-invest.js?v=6',
  './js/operator.js?v=6',
  './js/operator-inbox.js?v=6',
  './js/home.js?v=6',
  './js/boot.js?v=6',
  './js/vendor/chart.umd.min.js',
  './manifest.webmanifest',
  './icons/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // Bypass the HTTP cache when precaching so we never store a stale asset.
      .then((cache) => Promise.all(PRECACHE.map((u) =>
        fetch(new Request(u, { cache: 'reload' }))
          .then((res) => { if (res && res.ok) return cache.put(u, res); })
          .catch(() => {})
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Ignore non-GET requests.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Ignore cross-origin requests (e.g. Google Fonts) — let them pass through to the network.
  if (url.origin !== self.location.origin) return;

  // Network-first for navigations / index.html so updates propagate.
  const isNavigation = request.mode === 'navigate' ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/');

  if (isNavigation) {
    event.respondWith(
      // cache:'reload' bypasses the browser HTTP cache so we always revalidate index.html.
      fetch(new Request(request.url, { cache: 'reload' }))
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('./index.html'))
        )
    );
    return;
  }

  // Network-first for app code (js/css) so updates always propagate; cache is the offline fallback.
  const isAppCode = url.pathname.endsWith('.js') || url.pathname.endsWith('.css');
  if (isAppCode) {
    event.respondWith(
      fetch(new Request(request.url, { cache: 'reload' }))
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Cache-first for everything else (icons, fonts data, vendor libs).
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
