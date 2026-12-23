// Piala untuk tiap dunia yang tamat, dan mahkota untuk 100 level.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, EMAS = '#FFC629', TUA = '#E39A00';
  // Warna alas dan benda di atas piala, urut menurut dunia di level.js
  const HIASAN = [['#F2553D', 'apel'], ['#2F9BE0', 'kelapa'], ['#E8609A', 'bunga'], ['#2F9A5B', 'jagung'], ['#F0A500', 'roti'], ['#B8602E', 'mangga'], ['#5B49D6', 'permen'], ['#4A9CC9', 'es'], ['#8A63D6', 'donat'], ['#3FA66B', 'kado']];
  const bintang = (r, tebal) => {
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * .5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    return new THREE.ExtrudeGeometry(s, { depth: tebal, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 });
  };

  // Piala menghadap +z, kakinya di y = 0, tinggi sekitar 3
  K.buatPiala = dunia => {
    const [warna, benda] = HIASAN[dunia], akar = new THREE.Group();
    const cawan = new THREE.LatheGeometry([[.001, .82], [.2, .84], [.16, 1], [.17, 1.12], [.5, 1.24], [.78, 1.5], [.9, 1.85], [.93, 2.2], [1, 2.24], [1, 2.32], [.86, 2.32], [.82, 2.2], [.001, 2.12]].map(p => new THREE.Vector2(...p)), 40);
    K.jala([
      B(K.tabung(.72, .8, .42, 40), warna, [0, .21, 0]), B(K.tabung(.56, .62, .16, 40), EMAS, [0, .5, 0]), B(K.tabung(.2, .46, .26, 32), TUA, [0, .7, 0]),
      B(cawan, (x, y) => y > 2.21 || y < 1.13 ? TUA : EMAS), ...[-1, 1].map(s => B(new THREE.TorusGeometry(.4, .09, 10, 26, PI * 1.25), TUA, [s * .92, 1.78, 0], [0, 0, s > 0 ? -PI * .62 : PI * .37])),
      B(bintang(.36, .1), '#FFF6E0', [0, 1.76, .86], [-.12, 0, 0])
    ], akar, K.bahanDua);
    const b = K.buatBenda(benda, 1.25); b.position.y = 2.16; akar.add(b);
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
