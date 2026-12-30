// Moduso: service worker minimo, serve solo a rendere il sito installabile.
// Non intercetta nessuna richiesta: così video e pagine passano sempre direttamente dalla rete.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
