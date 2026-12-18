// 껍데기 파일만 저장 (앱 데이터는 저장하지 않음)
const CACHE = 'hanwoo-shell-v2';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return; // 구글 앱 주소는 그대로 통과
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
