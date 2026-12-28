// 온라인이면 항상 최신 파일을, 연결이 없거나 3초 넘게 걸리면 저장된 파일을 쓴다.
const CACHE = 'ax-terms-v1';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'theme.js', 'data/terms.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ax-terms-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const fresh = fetch(r.url, { cache: 'no-cache' }).then(async x => { if (x.ok) await (await caches.open(CACHE)).put(r.url, x.clone()); return x; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const old = await caches.match(r.url, { ignoreSearch: true, cacheName: CACHE });
    if (!old) return fresh;
    return Promise.race([fresh.then(x => x.ok ? x : old).catch(() => old), new Promise(f => setTimeout(f, 3000, old))]);
  })());
});
