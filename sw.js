/* 살피소 포털 v3: 자체 경로의 공개 페이지 및 이미지에만 적용. */
'use strict';
const PREFIX = 'salpiso-portal-';
const CACHE_NAME = PREFIX + 'v4';
const CORE = [
  './', './index.html', './forms.html', './grants.html', './top5.html', './radio.html', './notes.html',
  './planner.html', './note-meal.html', './note-choice.html', './note-meeting.html', './note-review.html', './note-family.html', './note-visit.html', './note-record.html',
  './feed.xml', './sitemap.xml',
  './manifest.json', './assets/icon-192.png', './assets/icon-512.png',
  './assets/hero-salpiso.jpg', './assets/radio-01-card.jpg',
  './assets/radio-01-thumb.jpg', './assets/practice-thumb.jpg',
  './assets/youtube-thumb.jpg', './assets/blog-thumb.jpg', './assets/insta-thumb.jpg'
];
const scope = new URL(self.registration.scope);
function withinScope(url) {
  return url.origin === scope.origin && url.pathname.startsWith(scope.pathname);
}
function cacheable(req, res, url) {
  if (!res || !res.ok || res.type === 'opaque' || res.redirected || !withinScope(url)) return false;
  if (req.headers.has('authorization') || req.headers.has('range')) return false;
  const cc = (res.headers.get('cache-control') || '').toLowerCase();
  if (/(?:private|no-store)/.test(cc)) return false;
  // Public portal documents and visuals only — never cache ZIP/DOCX/PDF or unrelated sites.
  return req.mode === 'navigate' ||
    /\.(?:html|css|js|json|png|jpe?g|webp|ico|svg)$/i.test(url.pathname);
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(CORE.map(path => cache.add(new Request(path, {cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // Do not delete other projects' caches hosted on the same GitHub Pages origin.
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
const offlineHtml = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>살피소 · 오프라인</title><style>body{font:18px/1.7 system-ui,sans-serif;max-width:42rem;margin:10vh auto;padding:1rem;color:#163a2a}a,button{display:inline-block;margin:8px 8px 8px 0;padding:12px 18px;border-radius:8px;background:#1b4332;color:white;font:inherit;border:0}</style></head><body><main><h1>인터넷 연결을 확인해주세요</h1><p>이 페이지는 아직 기기에 저장되지 않았습니다. 다시 연결한 뒤 이용하실 수 있습니다.</p><a href="${scope.pathname}">살피소 홈</a><button type="button" onclick="location.reload()">다시 시도</button></main></body></html>`;
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!withinScope(url) || req.headers.has('authorization') || req.headers.has('range')) return;
  // Downloads always use the network/ordinary browser handling.
  if (url.pathname.startsWith(scope.pathname + 'files/') || /\.(?:zip|pdf|docx|xlsx|pptx)$/i.test(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME).catch(() => null);
    try {
      const res = await fetch(req, {cache:'no-cache'});
      if (cache && cacheable(req, res, url)) {
        try { await cache.put(req, res.clone()); } catch (_) { /* storage may be unavailable */ }
      }
      return res;
    } catch (_) {
      const cached = cache && await cache.match(req).catch(() => null);
      if (cached) return cached;
      if (req.mode === 'navigate') {
        return new Response(offlineHtml, {status:503, headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
      }
      return new Response('', {status:504, statusText:'Offline'});
    }
  })());
});
