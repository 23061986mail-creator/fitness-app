// Offline-Speicher der App: alles einmal laden, danach ohne Netz nutzbar.
// Die Stimmen liegen in einem eigenen Speicher ("trainer-stimmen") und bleiben bei Updates erhalten.
const V = 'coach-v11';
const KEEP = [V, 'trainer-stimmen'];
const FILES = ['./', './index.html', './app.js', './app.css', './alt-start.html', './gedaechtnis.html', './stimme.html', './stimme.js', './ohr.html', './ohr.js', './trainer.html', './trainer.js', './gehirn.js', './plan.js', './regeln-plan.js', './regeln-training.js', './regeln-fortschritt.js', './regeln-mobility.js', './figuren.js', './ernaehrung.js', './lebensmittel.js', './foto-erkennung.js', './rechenkern.js', './speicher.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => !KEEP.includes(x)).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const font = u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';
  // Bausteine vom CDN (feste Versionen): einmal laden, danach immer aus dem Speicher.
  if (u.host === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open('trainer-stimmen').then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin && !font) return;
  // Erst Netz (frische Version, am Browser-Zwischenspeicher vorbei), sonst Speicher (offline).
  e.respondWith(fetch(e.request, font ? undefined : {cache: 'no-cache'}).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html'))));
});
