// Клиентум: офлайн-оболочка. Данные всегда идут из сети (Google Таблица), страница — сеть, при отсутствии сети — кэш.
const C = 'obzvon-v28';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['/sites/obzvon/', '/sites/obzvon/icon-192.png', '/sites/obzvon/logo.svg', '/sites/obzvon/hours.json']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/sites/obzvon/')) return;
  const cached = () => caches.match(e.request, {ignoreSearch: true});
  const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; });
  const timer = new Promise(ok => setTimeout(ok, 3500)).then(cached);
  /* нет сети — сразу кэш; медленная сеть — кэш через 3,5 с; свежая версия всё равно сохранится на следующий раз */
  e.respondWith(Promise.race([net.catch(cached), timer.then(r => r || net)]).then(r => r || net));
});
