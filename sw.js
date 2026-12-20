// Romo de Vivar · app instalable. No guarda nada: solo deja pasar todo a internet.
// Versión con avisos: muestra los avisos que manda tu código de Google (Firebase).
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(fetch(e.request)); });
self.addEventListener('push', e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { j = { data: { body: e.data && e.data.text() } }; }
  const d = j.data || j, n = j.notification || {};
  const app = d.app === 'v' ? 'v' : 'c';
  const titulo = d.title || n.title || (app === 'v' ? 'Préstamos RV' : 'Mis pagos RV');
  e.waitUntil(self.registration.showNotification(titulo, { body: d.body || n.body || '', icon: '/icon-192.png', badge: '/icon-192.png',
    tag: 'rv' + Date.now(), data: { url: '/' + app + '/' + (d.ir ? '?ir=' + encodeURIComponent(d.ir) : '') } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href, base = url.split('?')[0];
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const w = L.find(c => c.url.split('?')[0] === base);
    if (w) { w.postMessage({ rv: 'ir', ir: new URL(url).searchParams.get('ir') || '' }); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
