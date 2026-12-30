// Moduso: service worker minimo, serve solo a rendere il sito installabile. Non mette in cache i corsi.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
