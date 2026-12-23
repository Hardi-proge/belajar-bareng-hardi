// Menyimpan berkas game di perangkat supaya bisa dimainkan tanpa internet.
// Saat ada internet, versi terbaru selalu diambil dulu.
'use strict';
importScripts('js/level.js');
const SIMPANAN = 'koki-v1';
const BERKAS = ['./', 'gaya.css', 'manifest.webmanifest', 'ikon/ikon-192.png', 'vendor/three.min.js', 'vendor/grandstander.woff2',
  ...['level', 'bentuk', 'alat', 'makanan', 'tokoh', 'dapur', 'dunia', 'hadiah', 'suara', 'kegiatan', 'main'].map(n => `js/${n}.js`),
  ...['mahkota', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `gambar/hadiah/${n}.webp`)];
// Gambar bahan di kartu resep dan 100 masakan di buku resep
const BAHAN = new Set(), MASAKAN = [];
for (let l = 1; l <= Level.JUMLAH_LEVEL; l++) { MASAKAN.push(`gambar/masakan/${l}.webp`); Level.susun(l).langkah.forEach(s => { if (s.bahan) BAHAN.add(s.bahan); (s.daftar || []).forEach(x => BAHAN.add(x.b + (x.potong ? '-p' : ''))); }); }
BERKAS.push(...MASAKAN, ...[...BAHAN].map(b => `gambar/bahan/${b}.webp`));
self.addEventListener('install', e => e.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('koki-') && n !== SIMPANAN).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const salinan = r.clone(); e.waitUntil(caches.open(SIMPANAN).then(c => c.put(e.request, salinan))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
