// Romo de Vivar · app instalable. No guarda nada: solo deja pasar todo a internet.
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {});
