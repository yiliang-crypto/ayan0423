/* ayan service worker: versioned app shell only. API requests & keys never cached. */
const VERSION = 'ayan-shell-v52';
const SHELL = ['./','./index.html','./styles.css','./core.js','./catalog.js','./app.js',
  './mall-sheet.webp','./food-sheet.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;                 // never cache API POSTs
  if (url.origin !== self.location.origin) return;        // never cache cross-origin (API)
  if (url.pathname.includes('/chat/completions') || url.pathname.includes('/models')) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
