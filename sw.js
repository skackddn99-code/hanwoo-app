// 껍데기 파일만 저장 (앱 데이터는 저장하지 않음)
// index.html·주소(/) 는 항상 네트워크 먼저 → 새 껍데기가 바로 뜸. 인터넷이 끊겼을 때만 저장본 사용
const CACHE = 'hanwoo-shell-v3';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (u.origin !== location.origin || req.method !== 'GET') return; // 구글 앱 주소는 그대로 통과

  const isPage = req.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('/index.html');
  if (isPage) {
    // 네트워크 먼저 (브라우저 캐시도 건너뜀), 받은 새 파일은 저장본도 바꿔 둠
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }
  e.respondWith(fetch(req).catch(() => caches.match(req)));
});
