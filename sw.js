// Diario allenamenti: tiene l'app sul telefono per usarla senza rete.
const VER = 'diario-v4';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
  './fonts/lexend-latin-400-normal.woff2', './fonts/lexend-latin-500-normal.woff2',
  './fonts/lexend-latin-600-normal.woff2', './fonts/lexend-latin-700-normal.woff2',
  './fonts/bodoni-moda-latin-500-normal.woff2', './fonts/bodoni-moda-latin-600-normal.woff2',
  './fonts/bodoni-moda-latin-700-normal.woff2', './scheda.pdf'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // la pagina: prima la rete (per gli aggiornamenti), senza rete la copia salvata
  const path = new URL(req.url).pathname;
  if (req.mode === 'navigate' && (path.endsWith('/') || path.endsWith('/index.html'))) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VER).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // icone e font: la copia salvata, altrimenti la rete
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VER).then(x => x.put(req, c)); }
    return r;
  })));
});
