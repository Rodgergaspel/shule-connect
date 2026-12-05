/* Daro School Online offline support: app files are cached so the app opens without internet.
   Live data (Supabase, payments, SMS, video) always goes to the network. */
const CACHE = 'shule-v3';
const CORE = ['./', './index.html', './services.js', './arcade.js', './share-print.js', './school-office.js', './future-skills.js', './office.html', './jszip.min.js', './pptxgen.bundle.js', './config.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  // network first for pages so updates arrive quickly; cache as fallback offline
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    if (r.ok) caches.open(CACHE).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html'))));
});
