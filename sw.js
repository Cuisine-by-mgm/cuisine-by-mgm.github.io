// Cuisine by MGM : page et recettes depuis le réseau d'abord (dernière version), sinon copie locale.
const CACHE = 'mgm-cuisine-2026.12.07-1001';
const FILES = ['./', './index.html', './recettes.json', './aliments.json', './photos.json', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mgm-cuisine-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('version.json')) { e.respondWith(fetch(req, {cache: 'no-store'})); return; }
  const fresh = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html') || url.pathname.endsWith('recettes.json') || url.pathname.endsWith('aliments.json');
  if (fresh) {
    const key = url.pathname.endsWith('recettes.json') ? './recettes.json' : url.pathname.endsWith('aliments.json') ? './aliments.json' : './index.html';
    const net = fetch(req, {cache: 'no-store'}).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(key, cp)); } return res; });
    const slow = new Promise(r => setTimeout(r, 4000)).then(() => caches.match(key)).then(hit => hit || net);
    e.respondWith(Promise.race([net, slow]).catch(() => caches.match(key)));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req)));
});
