// Menyimpan berkas game di perangkat supaya bisa dimainkan tanpa internet.
// Saat ada internet, versi terbaru selalu diambil dulu.
'use strict';
const SIMPANAN = 'coaster-v1';
const HADIAH = ['merah', 'lebah', 'hiu', 'naga', 'roket', 'semangka', 'pelangi', 'emas', 'komidi', 'cangkir', 'kora', 'bianglala', 'ayunan', 'gurita', 'menara', 'balon', 'pesawat', 'istana'];
const BERKAS = ['./', 'gaya.css', 'manifest.webmanifest', 'ikon/ikon-192.png', 'vendor/three.min.js', 'vendor/grandstander.woff2',
  ...['rel', 'level', 'bentuk', 'alat', 'tokoh', 'dunia', 'lintasan', 'kereta', 'wahana', 'hadiah', 'suara', 'main'].map(n => `js/${n}.js`),
  ...'LABNTGCOJWZP'.split('').map(k => `gambar/rel/${k}.webp`), ...HADIAH.map(n => `gambar/hadiah/${n}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('coaster-') && n !== SIMPANAN).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const salinan = r.clone(); e.waitUntil(caches.open(SIMPANAN).then(c => c.put(e.request, salinan))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
