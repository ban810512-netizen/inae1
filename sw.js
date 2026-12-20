/* 살피소 포털 서비스워커 — 네트워크 우선(network-first)
   · 온라인일 때는 항상 서버에서 최신 파일을 먼저 받아 보여 주고, 받은 응답을 캐시에 덮어 저장한다.
   · 오프라인·통신 실패일 때만 캐시에 남은 마지막 버전을 보여 준다.
   · 포털이 업데이트되면 폰 홈화면 앱(PWA)에서도 캐시 지연 없이 바로 최신 버전이 보인다. */
const CACHE_NAME = 'salpiso-portal-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './forms.html',
  './top5.html',
  './radio.html',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/radio-01-card.jpg',
  './assets/radio-01-thumb.jpg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  // 같은 출처(살피소 포털)만 처리. 외부 CDN·폰트·외부 링크는 브라우저 기본 처리.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME)
            .then((cache) => cache.put(req, copy))
            .catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => {
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      }))
  );
});
