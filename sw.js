// Personal Trainer service worker: works offline after the first visit.
// Bump VERSION whenever index.html changes so phones pick up the new version.
const VERSION = 'pt-v22';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './vendor/react.production.min.js', './vendor/react-dom.production.min.js',
  './vendor/firebase-app-compat.js', './vendor/firebase-auth-compat.js', './vendor/firebase-firestore-compat.js',
  './media/anatomy/front.webp?v=pt-v22', './media/anatomy/back.webp?v=pt-v22'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never intercept or cache Firebase / Google sign-in / Firestore traffic.
  if (/firestore\.googleapis\.com|identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com|accounts\.google\.com|firebaseinstallations\.googleapis\.com/.test(url.hostname) ||
      url.pathname.indexOf('/__/auth/') !== -1) {
    return;
  }
  // Motion clips: never intercept. iOS Safari video uses Range requests, and a cached 200 would break seeking/playback.
  if (url.origin === location.origin && url.pathname.indexOf('/media/motion/') !== -1) {
    return;
  }
  if (req.headers && req.headers.get('range')) {
    return;
  }

  if (url.origin === location.origin && url.pathname.indexOf('/media/exercises/') !== -1 || url.pathname.indexOf('/media/anatomy/') !== -1) {
    // Exercise demo photos: cache first (they never change within a version), then fill the cache on demand.
    e.respondWith(caches.open(VERSION).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; });
      });
    }).catch(function () { return fetch(req); }));
    return;
  }
  if (url.origin === location.origin) {
    // App files: network first so updates arrive, cache fallback when offline
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./index.html'))));
  }
});
