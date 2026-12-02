// Guarda el juego en el teléfono para jugar sin internet, sin saturar la memoria:
// al instalar solo guarda lo básico (código, letras, íconos y portada); el resto
// (edificios, coches, sonidos) se guarda uno por uno conforme lo vas viendo.
const VERSION = '__VERSION__'
const CACHE = 'tienda-mx-' + VERSION
const FILES = __FILES__
const CORE = FILES.filter(f => f === './' || /\.(html|js|css|woff2?|webmanifest)$/.test(f) || /portada|pi-|px-|ic-|chema|logo-/.test(f))
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    // de 4 en 4: poca memoria aunque el teléfono sea viejo
    for (let i = 0; i < CORE.length; i += 4) await Promise.all(CORE.slice(i, i + 4).map(f => c.add(f).catch(() => {})))
  }).then(() => self.skipWaiting()))
})
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tienda-mx-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  // abrir el juego: primero internet (para recibir actualizaciones); sin internet, lo guardado
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return r }).catch(() => caches.match('./index.html')))
    return
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)) } return r })))
})
