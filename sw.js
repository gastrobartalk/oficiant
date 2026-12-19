// Сервис-воркер «сеть в первую очередь»:
// онлайн — всегда свежая версия (защита от застревания в кэше),
// офлайн — отдаём последнюю сохранённую копию.
const CACHE = 'oficiant-cache-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Не сохранять временные ссылки на приватные снимки и ответы по ним.
  const path = new URL(event.request.url).pathname;
  if (path.includes('/storage/v1/object/sign/menu-photos/') ||
      path.includes('/storage/v1/object/sign/question-photos/')) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
