const CACHE = 'solar-app-v8';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon-v2.svg', 'icon-v2-192.png', 'icon-v2-512.png', 'icon-v2-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 앱 파일은 인터넷이 되면 최신본, 안 되면 저장본. 구글 시트·Claude 요청(다른 서버)은 건드리지 않음.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
