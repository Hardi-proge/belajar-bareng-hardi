// Piala untuk tiap dunia yang tamat, dan caping emas untuk 100 level.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, EMAS = '#FFC629', TUA = '#E39A00';
  // Warna alas piala, dan hasil panen yang berdiri di atasnya
  const HIASAN = [['#43B65E', 0], ['#FF82AC', 3], ['#2F80E8', 5], ['#F2492F', 7], ['#FF8E2B', 8], ['#1FB3A6', 10], ['#6FB8E8', 12], ['#4A4A9C', 14], ['#8FC93A', 16], ['#8765E6', 17]];
  // Piala menghadap +z, kakinya di y = 0, tinggi sekitar 3
  K.buatPiala = dunia => {
    const [warna, i] = HIASAN[dunia], akar = new THREE.Group();
    const cawan = new THREE.LatheGeometry([[.001, .82], [.2, .84], [.16, 1], [.17, 1.12], [.5, 1.24], [.78, 1.5], [.9, 1.85], [.93, 2.2], [1, 2.24], [1, 2.32], [.86, 2.32], [.82, 2.2], [.001, 2.12]].map(p => new THREE.Vector2(...p)), 40);
    K.jala([
      B(K.tabung(.72, .8, .42, 40), warna, [0, .21, 0]), B(K.tabung(.56, .62, .16, 40), EMAS, [0, .5, 0]), B(K.tabung(.2, .46, .26, 32), TUA, [0, .7, 0]),
      B(cawan, (x, y) => y > 2.21 || y < 1.13 ? TUA : EMAS), ...[-1, 1].map(s => B(new THREE.TorusGeometry(.4, .09, 10, 26, PI * 1.25), TUA, [s * .92, 1.78, 0], [0, 0, s > 0 ? -PI * .62 : PI * .37])),
      B(K.geoBintang.clone(), '#FFF6E0', [0, 1.76, .86], [-.12, 0, 0], .8)
    ], akar, K.bahanDua);
    const m = K.buatPanen(i); m.scale.setScalar(1.5); m.position.y = 2.2; m.rotation.y = .4; akar.add(m);
    return akar;
  };
  K.buatMahkota = () => { const g = new THREE.Group(), c = K.buatCaping(true); c.scale.setScalar(1.35); c.position.y = .1; g.add(c); return g; };
})();
