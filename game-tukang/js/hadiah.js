// Piala untuk tiap dunia yang tamat, dan mahkota untuk 100 level.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, EMAS = '#FFC629', TUA = '#E39A00';
  // Warna alas piala, dan bangunan kecil yang berdiri di atasnya (nomor di tiap dunia)
  const HIASAN = [['#43B65E', 9], ['#2F80E8', 9], ['#1FB3A6', 4], ['#F2492F', 9], ['#FF8E2B', 6], ['#8765E6', 8], ['#6FB8E8', 4], ['#D13D55', 4], ['#4A4A9C', 1], ['#FF6A9A', 6]];
  // Piala menghadap +z, kakinya di y = 0, tinggi sekitar 3
  K.buatPiala = dunia => {
    const [warna, i] = HIASAN[dunia], akar = new THREE.Group();
    const cawan = new THREE.LatheGeometry([[.001, .82], [.2, .84], [.16, 1], [.17, 1.12], [.5, 1.24], [.78, 1.5], [.9, 1.85], [.93, 2.2], [1, 2.24], [1, 2.32], [.86, 2.32], [.82, 2.2], [.001, 2.12]].map(p => new THREE.Vector2(...p)), 40);
    K.jala([
      B(K.tabung(.72, .8, .42, 40), warna, [0, .21, 0]), B(K.tabung(.56, .62, .16, 40), EMAS, [0, .5, 0]), B(K.tabung(.2, .46, .26, 32), TUA, [0, .7, 0]),
      B(cawan, (x, y) => y > 2.21 || y < 1.13 ? TUA : EMAS), ...[-1, 1].map(s => B(new THREE.TorusGeometry(.4, .09, 10, 26, PI * 1.25), TUA, [s * .92, 1.78, 0], [0, 0, s > 0 ? -PI * .62 : PI * .37])),
      B(K.geoBintang.clone(), '#FFF6E0', [0, 1.76, .86], [-.12, 0, 0], .8)
    ], akar, K.bahanDua);
    const S = window.Level.bangunan(dunia * 10 + i + 1), k = Math.min(1.7 / (S.sisi * 2), 1.9 / (S.atas - S.bawah)), b = new THREE.Mesh(K.satukan(S.daftar, true), K.bahanSatu()); b.castShadow = true; b.scale.setScalar(k); b.position.y = 2.16 - S.bawah * k; akar.add(b);
    return akar;
  };
  // Mahkota: lingkar bawah berjari-jari 1, alasnya di y = 0
  K.buatMahkota = () => {
    const akar = new THREE.Group(), UJUNG = 6, SISI = 72;
    const dinding = r => {
      const g = new THREE.CylinderGeometry(r * 1.14, r, 1, SISI, 1, true).translate(0, .5, 0), a = g.attributes.position;
      for (let i = 0; i <= SISI; i++) a.setY(i, .5 + .62 * Math.abs(((i / SISI * UJUNG) % 1) * 2 - 1));
      g.computeVertexNormals(); return g;
    };
    const titik = (i, r, y) => { const u = i / UJUNG * PI * 2; return [Math.sin(u) * r, y, Math.cos(u) * r]; }, PERMATA = ['#F2553D', '#2F7FE0', '#3FA66B'];
    K.jala([
      B(dinding(1), EMAS), B(dinding(.97), TUA), B(new THREE.SphereGeometry(.95, 28, 10, 0, PI * 2, 0, PI / 2), '#D13D55', [0, .04, 0], undefined, [1, .7, 1]),
      ...[.06, .3].map(y => B(new THREE.TorusGeometry(1.02 + y * .14, .06, 8, 48), TUA, [0, y, 0], [PI / 2, 0, 0])),
      ...Array.from({ length: UJUNG }, (_, i) => [B(K.bola(.13, 14), '#FFF6E0', titik(i, 1.14, 1.16)), B(K.bola(.15, 14), PERMATA[i % 3], titik(i, 1.08, .56)), B(K.bola(.09, 10), '#FFF6E0', titik(i + .5, 1.06, .18))]).flat()
    ], akar, K.bahanDua);
    return akar;
  };
})();
