// Isi meja warung: uang mainan, label harga, peti barang, dan nampan.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, { rp } = window.Level;
  // Warna mengikuti pecahan rupiah supaya mudah dikenali, tetapi gambarnya sengaja gambar uang mainan
  const WARNA = { 1000: ['#C9D36A', '#7F8B2C'], 2000: ['#B9C0CB', '#5F6B7C'], 5000: ['#E0A86C', '#94592A'], 10000: ['#C49BE0', '#73439B'], 20000: ['#8ED49A', '#2C7F45'], 50000: ['#86B9F2', '#235FA8'], 100000: ['#F59A94', '#B92F35'] };
  const kertas = n => n >= 1000;
  const mukaKancil = (x, cx, cy, s) => {
    const o = (w, a, b, r1, r2, p = 0) => { x.fillStyle = w; x.beginPath(); x.ellipse(cx + a * s, cy + b * s, r1 * s, r2 * s, p, 0, 7); x.fill(); };
    for (const k of [-1, 1]) { o('#C8653A', k * .68, -.72, .24, .5, k * .7); o('#F7A79A', k * .68, -.72, .13, .34, k * .7); }
    o('#C8653A', 0, 0, .8, .74); o('#8A3E22', 0, -.45, .2, .28); o('#FFE9C9', 0, .3, .45, .36);
    for (const k of [-1, 1]) { o('#2B1A1A', k * .36, -.04, .13, .17); o('#fff', k * .36 - .04, -.1, .05, .06); }
    o('#2B1A1A', 0, .18, .13, .09); x.strokeStyle = '#2B1A1A'; x.lineWidth = s * .06; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy + .28 * s, .16 * s, .3, PI - .3); x.stroke();
  };
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const huruf = (x, teks, px, py, besar, warna, berat = 900) => { x.font = `${berat} ${besar}px Grandstander, sans-serif`; x.fillStyle = warna; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(teks, px, py + besar * .06); };
  K.gambarUang = n => {
    if (!kertas(n)) {
      const [c, x] = kanvas(256, 256), emas = n === 500, a = emas ? '#F3CF66' : '#DDE3EA', b = emas ? '#B98A1E' : '#8794A6';
      x.fillStyle = b; x.beginPath(); x.arc(128, 128, 127, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.fill();
      huruf(x, 'Rp', 128, 62, 40, b, 800); huruf(x, n, 128, 138, 104, '#12404A'); return c;
    }
    const [c, x] = kanvas(512, 256), [a, b] = WARNA[n], t = rp(n).slice(3);
    x.fillStyle = b; x.fillRect(0, 0, 512, 256); x.fillStyle = a; x.beginPath(); x.roundRect(12, 12, 488, 232, 22); x.fill();
    x.globalAlpha = .28; x.strokeStyle = '#fff'; x.lineWidth = 7; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(96, 128, 60 + i * 38, -1.2, 1.2); x.stroke(); } x.globalAlpha = 1;
    x.fillStyle = '#FFF6E0'; x.beginPath(); x.arc(92, 134, 66, 0, 7); x.fill(); mukaKancil(x, 92, 140, 50);
    huruf(x, t, 328, 118, t.length > 6 ? 92 : t.length > 5 ? 104 : 122, '#12404A'); huruf(x, 'uang mainan', 328, 212, 27, b, 700); return c;
  };
  const simpanan = new Map();
  const tekstur = (kunci, buat) => { if (!simpanan.has(kunci)) { const t = new THREE.CanvasTexture(buat()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; simpanan.set(kunci, t); } return simpanan.get(kunci); };
  // Dipanggil setelah font selesai dimuat, supaya tulisan digambar ulang
  K.buangTekstur = () => { simpanan.forEach(t => t.dispose()); simpanan.clear(); bahanUang.clear(); };
  const bahanUang = new Map(), geoKertas = new THREE.BoxGeometry(1.64, .045, .82), geoKoin = new THREE.CylinderGeometry(.46, .46, .1, 36);
  K.TEBAL = n => kertas(n) ? .05 : .11;
  // Uang tergeletak di bidang xz, tulisannya terbaca dari arah +z
  K.buatUang = n => {
    if (!bahanUang.has(n)) { const m = K.bahanDasar({ map: tekstur('u' + n, () => K.gambarUang(n)), roughness: .7 }), s = K.bahanDasar({ color: kertas(n) ? WARNA[n][1] : n === 500 ? '#B98A1E' : '#8794A6', roughness: .6 }); bahanUang.set(n, kertas(n) ? [s, s, m, s, s, s] : [s, m, s]); }
    const m = new THREE.Mesh(kertas(n) ? geoKertas : geoKoin, bahanUang.get(n)); m.castShadow = m.receiveShadow = true;
    if (!kertas(n)) { m.rotation.y = PI / 2; const g = new THREE.Group(); g.add(m); return g; }
    return m;
  };
  // Label harga: papan kecil tegak, kakinya di y = 0
  K.buatHarga = (n, lebar = 1.3) => {
    const g = new THREE.Group(), h = lebar * .42, t = tekstur('h' + n, () => { const [c, x] = kanvas(384, 160); x.fillStyle = '#FFF6E0'; x.fillRect(0, 0, 384, 160); x.strokeStyle = '#F2553D'; x.lineWidth = 14; x.strokeRect(7, 7, 370, 146); const s = rp(n).slice(3); huruf(x, s, 192, 80, s.length > 6 ? 92 : 104, '#12404A'); return c; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, h / 2 + .06, .045); g.add(m);
    K.jala([B(new THREE.BoxGeometry(lebar + .08, h + .08, .06), '#C9402F', [0, h / 2 + .06, 0]), B(new THREE.BoxGeometry(lebar * .7, .08, .4), '#9C6335', [0, .04, 0])], g); g.rotation.x = -.16; return g;
  };
  // Peti kayu berisi barang
  let geoPeti;
  K.buatPeti = nama => {
    const g = new THREE.Group();
    geoPeti ||= K.gabung([B(new THREE.BoxGeometry(1.7, .08, 1.3), '#A66B3A', [0, .04, 0]), ...[-1, 1].flatMap(s => [0, 1].flatMap(i => [B(K.kotak(1.76, .2, .09, .03), i ? '#D79A5B' : '#C58448', [0, .14 + i * .23, s * .64]), B(K.kotak(.09, .2, 1.26, .03), i ? '#D79A5B' : '#C58448', [s * .84, .14 + i * .23, 0])]))]);
    const m = new THREE.Mesh(geoPeti, K.bahanUmum); m.castShadow = m.receiveShadow = true; g.add(m);
    [[-.42, -.25], [.42, -.25], [0, .2], [-.44, .2], [.44, .2]].forEach(([x, z], i) => { const b = K.buatBenda(nama, .86); b.position.set(x, .12 + (i === 2 ? .2 : 0), z); b.rotation.y = (i - 2) * .25; g.add(b); });
    return g;
  };
  // Tampah anyaman untuk barang pesanan dan uang
  K.buatTampah = r => {
    const g = new THREE.Group(), p = [[0, 0], [r * .9, 0], [r, .24], [r * .96, .27], [r * .86, .07], [0, .06]].map(q => new THREE.Vector2(...q));
    K.jala([B(new THREE.LatheGeometry(p, 40), (x, y, z) => Math.sin(Math.atan2(z, x) * 26) * Math.sin(Math.hypot(x, z) * 16) > 0 ? '#E9C07A' : '#D6A557'), B(new THREE.TorusGeometry(r * .98, .06, 8, 44), '#B07A3C', [0, .26, 0], [PI / 2, 0, 0])], g, K.bahanDua); g.scale.z = .72; return g;
  };
})();
