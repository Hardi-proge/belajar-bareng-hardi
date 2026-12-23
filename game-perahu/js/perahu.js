// Perahu, rakit, balok huruf, dan huruf yang mengapung.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, T = (w, a, b, t, pos, putar, n = 24) => B(K.tabung(a, b, t, n), w, pos, putar), Q = (w, x, y, z, pos, r = .06, putar) => B(K.kotak(x, y, z, r), w, pos, putar);
  // Letak jalur ke-i dari n jalur
  K.jalurX = (i, n, jarak) => (i - (n - 1) / 2) * jarak;

  // ---------- Balok bertulisan ----------
  const TEPI = { vokal: '#F2553D', konsonan: '#2F7FE0', jalur: ['#2F9BE0', '#F0A500', '#3FA66B'] }, simpanan = new Map();
  const tekstur = (teks, warna, lebar) => {
    const k = teks + warna + lebar; if (simpanan.has(k)) return simpanan.get(k);
    const c = document.createElement('canvas'), H = 160, W = Math.round(H * lebar), x = c.getContext('2d'); c.width = W; c.height = H;
    x.fillStyle = warna; x.fillRect(0, 0, W, H); x.fillStyle = '#FFF9E8'; x.beginPath(); x.roundRect(13, 13, W - 26, H - 26, 24); x.fill();
    let u = 128; const huruf = () => { x.font = `800 ${u}px Grandstander, "Trebuchet MS", sans-serif`; }; huruf();
    while (x.measureText(teks).width > W - 46 && u > 30) { u -= 4; huruf(); }
    x.fillStyle = '#12404A'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const m = x.measureText('H'), n = x.measureText(teks), kecil = teks === teks.toLowerCase(), atas = kecil ? Math.max(n.actualBoundingBoxAscent, u * .5) : m.actualBoundingBoxAscent, bawah = kecil ? n.actualBoundingBoxDescent : 0;
    x.fillText(teks, W / 2, H / 2 + (atas - bawah) / 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; simpanan.set(k, t); return t;
  };
  K.buangTekstur = () => { simpanan.forEach(t => t.dispose()); simpanan.clear(); };
  const geoBalok = {};
  const bentukBalok = lebar => geoBalok[lebar] ||= (() => {
    const g = new THREE.BoxGeometry(1.4 * lebar, 1.4, lebar > 1.6 ? 1 : 1.4), u = g.attributes.uv;
    if (lebar > 1) for (let i = 0; i < 8; i++) u.setXY(i, .01, .01); // sisi ujung polos bila baloknya lebar
    if (lebar > 1.6) for (let i = 8; i < 16; i++) u.setXY(i, .01, .01);
    return g;
  })();
  K.lebarBalok = teks => teks.length > 4 ? 2.2 : teks.length > 2 ? 1.5 : teks.length > 1 ? 1.25 : 1;
  K.buatBalok = (teks, warna, lebar = K.lebarBalok(teks)) => {
    const m = new THREE.Mesh(bentukBalok(lebar), K.bahanLengkung(K.bahanDasar({ map: tekstur(teks, warna, lebar), roughness: .5, emissive: '#ffffff', emissiveMap: tekstur(teks, warna, lebar), emissiveIntensity: .28 }))); m.castShadow = true; m.receiveShadow = true; return m;
  };
  K.warnaKeping = (teks, i) => teks.length > 2 || !/^(ng|ny|.)$/i.test(teks) ? TEPI.jalur[i % 3] : /^[aiueo]$/i.test(teks) ? TEPI.vokal : TEPI.konsonan;

  // ---------- Perahu jukung dengan cadik; menghadap +z, permukaan air di y = 0 ----------
  // Lambung dibuat dari bentuk bulat yang diruncingkan dan dinaikkan di kedua ujung
  const lancip = g => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const z = a.getZ(i), u = z / 2.15; a.setX(i, a.getX(i) * (1 - .3 * u * u * (u > 0 ? 1.5 : .6))); a.setY(i, a.getY(i) + .42 * u * u * u * u + (u > 0 ? .25 * u * u * u : 0)); } g.computeVertexNormals(); return g; };
  K.buatPerahu = () => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0);
    const lambung = lancip(new THREE.SphereGeometry(1, 36, 14, 0, PI * 2, PI / 2, PI / 2).scale(.98, .85, 2.15).translate(0, .62, 0));
    K.jala([
      B(lambung, (x, y) => y > .42 ? '#F2553D' : y > .27 ? '#FFF6E0' : '#2F7FE0'), B(lancip(new THREE.TorusGeometry(1, .075, 8, 44).rotateX(PI / 2).scale(.98, 1, 2.15).translate(0, .64, 0)), '#FFC629'),
      B(lancip(new THREE.CylinderGeometry(1, 1, .05, 40, 1).scale(.93, 1, 2.05).translate(0, .42, 0)), '#C98A52'), ...[-1.05, .75].map(z => Q('#E2AA68', 1.5, .12, .42, [0, .62, z], .04)),
      ...[-.95, .85].map(z => B(new THREE.TorusGeometry(1.75, .06, 7, 26, PI), '#D9B36A', [0, .16, z], undefined, [1, .42, 1])), ...[-1, 1].map(s => B(K.kapsul(.15, 3), '#E7C57E', [s * 1.75, .08, -.05], [PI / 2, 0, 0])), ...[-1, 1].map(s => B(new THREE.ConeGeometry(.15, .4, 12), '#F2553D', [s * 1.75, .08, 1.8], [PI / 2, 0, 0])),
      // muka di haluan
      ...[-1, 1].flatMap(s => [B(K.bola(1, 14), '#ffffff', [s * .34, .72, 1.86], [0, s * .5, 0], [.17, .2, .09]), B(K.bola(1, 12), '#2B1A1A', [s * .34, .72, 1.94], [0, s * .5, 0], [.09, .12, .05])]),
      // ban pelampung di sisi
      B(new THREE.TorusGeometry(.26, .09, 9, 22), (x, y) => Math.sin(Math.atan2(y, x) * 4) > 0 ? '#ffffff' : '#F2553D', [-.96, .52, -.1], [0, PI / 2, 0]), B(new THREE.TorusGeometry(.26, .09, 9, 22), (x, y) => Math.sin(Math.atan2(y, x) * 4) > 0 ? '#ffffff' : '#F2553D', [.96, .52, -.1], [0, PI / 2, 0]),
      T('#8A5A30', .04, .05, 1.35, [0, 1.35, 1.3], undefined, 10), B(K.bola(.07, 10), '#FFC629', [0, 2.05, 1.3])
    ], badan);
    const bendera = K.sendi(badan, 0, 1.8, 1.3); K.jala([B(new THREE.BoxGeometry(.03, .2, .66), '#E5353F', [0, .1, -.35]), B(new THREE.BoxGeometry(.03, .2, .66), '#ffffff', [0, -.1, -.35])], bendera);
    const kancil = K.buatKancil(); kancil.akar.scale.setScalar(.95); kancil.akar.position.set(0, .45, -.35); badan.add(kancil.akar);
    const mahkota = K.buatMahkota(); mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02); mahkota.visible = false; kancil.kepala.add(mahkota); // dipakai setelah 100 level tamat
    return { akar, badan, mahkota, gerak(t, laju, belok, senang) {
      badan.position.y = Math.sin(t * 2.1) * .07; badan.rotation.set(-.05 * Math.min(1, laju / 8) + Math.sin(t * 1.7) * .035, 0, Math.sin(t * 1.3) * .035 - belok * .16);
      bendera.rotation.y = Math.sin(t * 7) * .25; kancil.gerak(t, { laju: 0, senang });
    } };
  };

  // ---------- Rakit: ditarik perahu; huruf terbaca dari samping kiri dan dari atas ----------
  const geoRakit = {}, WARNA = ['#7D6BFF', '#58C9B9', '#FFC629', '#FF8FB3', '#3FA66B', '#F2553D'];
  K.panjangRakit = teks => 1.4 * K.lebarBalok(teks) + .8;
  K.buatRakit = (teks, i) => {
    const p = K.panjangRakit(teks), w = WARNA[i % 6], akar = new THREE.Group();
    const geo = geoRakit[p + w] ||= K.gabung([...[-.72, -.36, 0, .36, .72].map((x, n) => B(K.kapsul(.19, p - .55), n % 2 ? '#C98A52' : '#DDA566', [x, .12, 0], [PI / 2, 0, 0])), ...[-1, 1].map(s => Q(w, 1.9, .14, .2, [0, .34, s * (p / 2 - .32)], .05)), T('#F3DCAE', .035, .035, .7, [0, .3, -p / 2 - .05], [PI / 2, 0, 0], 6)]);
    const badan = new THREE.Mesh(geo, K.bahanUmum); badan.castShadow = true; akar.add(badan);
    const balok = K.buatBalok(teks, K.warnaKeping(teks, i)); balok.rotation.y = -PI / 2; balok.position.y = 1.08; akar.add(balok);
    return { akar, balok, panjang: p, u: 0 };
  };

  // ---------- Huruf mengapung: balok di atas ban pelampung, satu di tiap jalur ----------
  const geoBan = {};
  K.buatPilihan = (pilihan, jarak) => {
    const g = new THREE.Group(), n = pilihan.length, lebar = Math.max(...pilihan.map(K.lebarBalok)), l = jarak - .5;
    const isi = pilihan.map((teks, i) => {
      const w = TEPI.jalur[n === 2 && i ? 2 : i], q = new THREE.Group(), s = Math.min(1.6, l / (1.4 * lebar)), r = .7 * lebar * s; q.position.x = K.jalurX(i, n, jarak);
      const geo = geoBan[w + r] ||= K.gabung([B(new THREE.TorusGeometry(r, .3, 12, 32).rotateX(PI / 2), (x, y, z) => Math.sin(Math.atan2(z, x) * 4 + .8) > 0 ? '#ffffff' : w, [0, .12, 0], undefined, [1, 1, Math.min(1, 1 / r)])]);
      const ban = new THREE.Mesh(geo, K.bahanUmum); ban.castShadow = true;
      const balok = K.buatBalok(teks, w, lebar); balok.position.y = .3 + .7 * s; balok.scale.setScalar(s); q.add(ban, balok); g.add(q);
      return { teks, balok, q };
    });
    return { g, isi };
  };
})();
