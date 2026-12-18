// Offline support: app shell is precached, audio is cached on first play
// (or all at once from Réglages > Hors-ligne). Range requests are answered
// from the cache so audio seeking works offline, including on iPhone.
const SHELL = 'darija-shell-v4';
const MEDIA = 'darija-media';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'data/course.json', 'data/media.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('darija-shell') && k !== SHELL).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function ranged(req, res) {
  const range = req.headers.get('range');
  if (!range) return res;
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
      'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' }
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // audio: cache first, store full file, answer ranges from it
  if (url.origin === location.origin && /\/(audio|episodes)\/[^/]+\.mp3$/.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(MEDIA);
      const key = url.pathname;
      let res = await c.match(key);
      if (!res) {
        res = await fetch(url.href);
        if (res.ok && res.status === 200) await c.put(key, res.clone());
      }
      return ranged(req, res);
    })());
    return;
  }
  // native voice clips: only in the private cache filled by the pack import, never on the server
  if (url.origin === location.origin && /\/native\/[^/]+\.mp3$/.test(url.pathname)) {
    e.respondWith(caches.open('darija-native').then(async c => {
      const res = await c.match(url.pathname);
      return res ? ranged(req, res) : new Response('', { status: 404 });
    }));
    return;
  }
  // Quran recitations streamed from everyayah.com: same cache-first treatment, keyed by full URL
  if (url.hostname === 'everyayah.com' && url.pathname.endsWith('.mp3')) {
    e.respondWith((async () => {
      const c = await caches.open(MEDIA);
      let res = await c.match(url.href);
      if (!res) {
        res = await fetch(url.href, { mode: 'cors' });
        if (res.ok && res.status === 200) await c.put(url.href, res.clone());
      }
      return ranged(req, res);
    })());
    return;
  }
  // fonts: cache first
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(SHELL).then(async c => (await c.match(req)) || fetch(req).then(r => { c.put(req, r.clone()); return r; })));
    return;
  }
  // app shell & data: network first (fresh content), fall back to cache offline
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(r => { if (r.ok) caches.open(SHELL).then(c => c.put(req, r.clone())); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  }
});
