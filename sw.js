// Service worker SIPADU. Data (Apps Script) tidak pernah disimpan di cache.
const VERSI = 'sipadu-v1';
const INTI = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('sipadu-') && x !== VERSI).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || u.pathname.endsWith('.mp4')) return;
  // Jaringan dulu (selalu versi terbaru), cache hanya saat gagal
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const salin = res.clone(); e.waitUntil(caches.open(VERSI).then(c => c.put(r, salin))); }
    return res;
  }).catch(() => caches.match(r).then(h => h || caches.match('index.html'))));
});
