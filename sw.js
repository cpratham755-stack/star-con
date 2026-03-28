/* Star Confectionery POS — Service Worker v3.0 */
const CACHE = 'star-pos-v3';
const OFFLINE = '/offline.html';
const PRECACHE = [
  '/',
  '/index.html',
  'https://fonts.googleapis.com/css2?family=Outfit:wght@800;900&family=Mukta:wght@700;800&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://cdn.jsdelivr.net/npm/dexie@3/dist/dexie.min.js',
  'https://cdn.jsdelivr.net/npm/qrcode/build/qrcode.min.js',
];

self.addEventListener('install', evt => {
  evt.waitUntil(
    caches.open(CACHE).then(c => {
      return Promise.allSettled(PRECACHE.map(url => c.add(url).catch(() => { })));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', evt => {
  evt.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', evt => {
  if (evt.request.method !== 'GET') return;
  evt.respondWith(
    caches.match(evt.request).then(cached => {
      if (cached) return cached;
      return fetch(evt.request).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE).then(c => c.put(evt.request, clone));
        }
        return response;
      }).catch(() => caches.match(OFFLINE) || new Response('Offline'));
    })
  );
});

self.addEventListener('message', evt => {
  if (evt.data?.type === 'SYNC_REQUEST') {
    evt.waitUntil(doSync());
  }
});

async function doSync() {
  const clients = await self.clients.matchAll();
  clients.forEach(c => c.postMessage({ type: 'SYNC_STATUS', status: 'syncing' }));
  // In production: flush pending queue to server
  await new Promise(r => setTimeout(r, 800));
  clients.forEach(c => c.postMessage({ type: 'SYNC_STATUS', status: 'synced' }));
}
