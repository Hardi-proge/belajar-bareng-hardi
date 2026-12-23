// Menyimpan berkas game di perangkat supaya bisa dimainkan tanpa internet.
// Saat ada internet, versi terbaru selalu diambil dulu.
'use strict';
const SIMPANAN = 'kancil-v3';
const BERKAS = ['./', 'gaya.css', 'manifest.webmanifest', 'ikon/ikon-192.png', 'vendor/three.min.js', 'vendor/grandstander.woff2',
  'js/bentuk.js', 'js/kamus.js', 'js/level.js', 'js/dunia.js', 'js/tokoh.js', 'js/suara.js', 'js/main.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('kancil-') && n !== SIMPANAN).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const salinan = r.clone(); e.waitUntil(caches.open(SIMPANAN).then(c => c.put(e.request, salinan))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
