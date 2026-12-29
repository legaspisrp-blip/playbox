/* Keeps a copy of the whole site so solo games work offline.
   Online, the newest files always win; the copy is used when the network fails or takes over 3 seconds. */
const CACHE = 'playbox-v1';
const FILES = ['./', 'manifest.webmanifest', 'css/style.css', 'fonts/lilita-one.woff2', 'fonts/figtree.woff2', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
  ...['config', 'content', 'icons', 'words', 'gen', 'core', 'games/race', 'games/live', 'net', 'app', 'vendor/supabase-2.45.4'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('playbox-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), saved = await c.match(key, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; });
    if (!saved) return net;
    return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(ok, 3000, saved))]);
  })());
});
