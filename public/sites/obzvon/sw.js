// РћР±Р·РІРѕРЅ: РѕС„Р»Р°Р№РЅ-РѕР±РѕР»РѕС‡РєР°. Р”Р°РЅРЅС‹Рµ РІСЃРµРіРґР° РёРґСѓС‚ РёР· СЃРµС‚Рё (Google РўР°Р±Р»РёС†Р°), СЃС‚СЂР°РЅРёС†Р° вЂ” СЃРµС‚СЊ, РїСЂРё РѕС‚СЃСѓС‚СЃС‚РІРёРё СЃРµС‚Рё вЂ” РєСЌС€.
const C = 'obzvon-v25';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['/sites/obzvon/', '/sites/obzvon/icon-192.png', '/sites/obzvon/hours.json']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/sites/obzvon/')) return;
  const cached = () => caches.match(e.request, {ignoreSearch: true});
  const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; });
  const timer = new Promise(ok => setTimeout(ok, 3500)).then(cached);
  /* РЅРµС‚ СЃРµС‚Рё вЂ” СЃСЂР°Р·Сѓ РєСЌС€; РјРµРґР»РµРЅРЅР°СЏ СЃРµС‚СЊ вЂ” РєСЌС€ С‡РµСЂРµР· 3,5 СЃ; СЃРІРµР¶Р°СЏ РІРµСЂСЃРёСЏ РІСЃС‘ СЂР°РІРЅРѕ СЃРѕС…СЂР°РЅРёС‚СЃСЏ РЅР° СЃР»РµРґСѓСЋС‰РёР№ СЂР°Р· */
  e.respondWith(Promise.race([net.catch(cached), timer.then(r => r || net)]).then(r => r || net));
});
