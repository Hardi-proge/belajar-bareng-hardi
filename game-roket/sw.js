// Menyimpan berkas game di perangkat supaya bisa dimainkan tanpa internet.
// Saat ada internet, versi terbaru selalu diambil dulu.
'use strict';
importScripts('js/level.js');
const SIMPANAN = 'roket-v1';
const BERKAS = ['./', 'gaya.css', 'manifest.webmanifest', 'ikon/ikon-192.png', 'vendor/three.min.js', 'vendor/grandstander.woff2',
  ...['level', 'bentuk', 'tokoh', 'alat', 'tekstur', 'planet', 'roket', 'angkasa', 'hadiah', 'suara', 'main'].map(n => `js/${n}.js`), ...Object.keys(Level.BENDA).map(k => `gambar/benda/${k}.webp`),
  ...[1, 2, 3, 4, 5, 6].map(n => `gambar/roket/${n}.webp`), ...['mahkota', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `gambar/hadiah/${n}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('roket-') && n !== SIMPANAN).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const salinan = r.clone(); e.waitUntil(caches.open(SIMPANAN).then(c => c.put(e.request, salinan))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
