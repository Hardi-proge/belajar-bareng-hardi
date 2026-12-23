// Piala untuk tiap dunia yang tamat, dan mahkota untuk 100 level.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, EMAS = '#FFC629', TUA = '#E39A00';
  // Warna alas dan benda di atas piala, urut menurut dunia di level.js
  const HIASAN = [['#F2553D', '#38C6B8'], ['#2F9BE0', '#4FAE62'], ['#7B8FA8', '#A9B3B0'], ['#2F9A5B', '#B08CFF'], ['#F0A500', '#5B6B7A'], ['#B8602E', '#FFF6E0'], ['#5B49D6', '#FFE27A'], ['#4A9CC9', '#A5D8F5'], ['#E8609A', '#FF8FB3'], ['#8C3F3F', '#FFF6E0']];
  const S = (w, r, pos, skala) => B(K.bola(r, 16), w, pos, undefined, skala), T = (w, a, b, t, pos, putar, n = 18) => B(K.tabung(a, b, t, n), w, pos, putar);
  const gerigi = (w, r) => [B(new THREE.TorusGeometry(r, r * .3, 8, 26), w), ...Array.from({ length: 8 }, (_, i) => B(new THREE.BoxGeometry(r * .42, r * .44, r * .5), w, [Math.cos(i * PI / 4) * r * 1.4, Math.sin(i * PI / 4) * r * 1.4, 0], [0, 0, i * PI / 4])), T('#FFF6E0', r * .3, r * .3, r * .6, [0, 0, 0], [PI / 2, 0, 0])];
  // Benda berpusat sekitar (0, .55, 0)
  const BENDA = [
    w => [B(K.kotak(.84, .6, .6, .16), '#FFF6E0', [0, .5, 0]), B(K.kotak(.64, .4, .1, .08), '#12303F', [0, .5, .28]), ...[-.15, .15].map(x => S('#7DF9E9', .07, [x, .52, .33], [1, 1.3, .4])), T(w, .03, .03, .25, [0, .9, 0]), S('#F2553D', .1, [0, 1.05, 0])],
    w => [B(K.kapsul(.22, .7), w, [0, .55, 0]), ...[-1, 1].flatMap(s => [B(K.kapsul(.12, .22), w, [s * .3, .5, 0], [0, 0, PI / 2]), B(K.kapsul(.12, .25), w, [s * .46, .7, 0])]), S('#FF6FA3', .13, [0, 1.13, 0], [1, .7, 1])],
    w => [[0, .45, 0, .48], [.42, .25, .1, .28], [-.4, .24, .12, .26]].map(([x, y, z, r]) => B(new THREE.IcosahedronGeometry(r, 1), w, [x, y, z], [x, r * 9, 0])),
    w => [[0, 1.2, 0], [.26, .8, -.4], [-.26, .85, .4]].map(([x, t, p]) => B(new THREE.CylinderGeometry(.01, .2, t, 6, 2), (a, y) => y > t * .1 ? '#F4ECFF' : w, [x, t / 2, 0], [0, 0, p])),
    w => gerigi(w, .36).map(g => g.translate(0, .55, 0)),
    w => [T(w, .16, .3, .9, [0, .4, 0]), B(new THREE.ConeGeometry(.24, .3, 14), '#F2553D', [0, .98, 0]), ...[0, 1, 2, 3].map(i => B(new THREE.BoxGeometry(.17, .55, .04), '#FFC629', [Math.sin(i * PI / 2 + .6) * .33, .78 + Math.cos(i * PI / 2 + .6) * .33, .28], [0, 0, -(i * PI / 2 + .6)])), S('#5B6B7A', .07, [0, .78, .27])],
    w => [S(w, .42, [0, .62, 0]), T('#5B6B7A', .2, .2, .22, [0, .14, 0]), T('#8FA0AE', .22, .22, .05, [0, .14, 0]), S('#5B6B7A', .1, [0, .02, 0])],
    w => [[0, 1.2, .28], [.3, .75, .2], [-.3, .8, .2]].map(([x, t, r]) => B(new THREE.ConeGeometry(r, t, 6, 2), (a, y) => y > 0 ? '#fff' : w, [x, t / 2, 0])),
    w => [B(new THREE.CylinderGeometry(.42, .42, .18, 26, 1).rotateX(PI / 2), (x, y) => Math.sin(Math.atan2(y, x) * 5 + Math.hypot(x, y) * 9) > 0 ? w : '#fff', [0, .8, 0]), T('#fff', .04, .04, .6, [0, .2, 0])],
    w => [B(new THREE.LatheGeometry([[.001, 0], [.22, 0], [.3, .35], [.26, .75], [.001, 1.15]].map(p => new THREE.Vector2(...p)), 22), (x, y) => y > .74 ? '#F2553D' : w, [0, .1, 0]), T('#5CC8F2', .11, .11, .06, [0, .68, .26], [PI / 2, 0, 0]), ...[0, 1, 2].map(i => B(new THREE.BoxGeometry(.05, .45, .28), '#F2553D', [Math.sin(i * 2.09) * .33, .2, Math.cos(i * 2.09) * .33], [0, i * 2.09, 0]))]
  ];
  const bintang = (r, tebal) => {
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * .5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    return new THREE.ExtrudeGeometry(s, { depth: tebal, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 });
  };

  // Piala menghadap +z, kakinya di y = 0, tinggi sekitar 3
  K.buatPiala = dunia => {
    const [warna, warnaBenda] = HIASAN[dunia], akar = new THREE.Group();
    const cawan = new THREE.LatheGeometry([[.001, .82], [.2, .84], [.16, 1], [.17, 1.12], [.5, 1.24], [.78, 1.5], [.9, 1.85], [.93, 2.2], [1, 2.24], [1, 2.32], [.86, 2.32], [.82, 2.2], [.001, 2.12]].map(p => new THREE.Vector2(...p)), 40);
    K.jala([
      B(K.tabung(.72, .8, .42, 40), warna, [0, .21, 0]), B(K.tabung(.56, .62, .16, 40), EMAS, [0, .5, 0]), B(K.tabung(.2, .46, .26, 32), TUA, [0, .7, 0]),
      B(cawan, (x, y) => y > 2.21 || y < 1.13 ? TUA : EMAS), ...[-1, 1].map(s => B(new THREE.TorusGeometry(.4, .09, 10, 26, PI * 1.25), TUA, [s * .92, 1.78, 0], [0, 0, s > 0 ? -PI * .62 : PI * .37])),
      B(bintang(.36, .1), '#FFF6E0', [0, 1.76, .86], [-.12, 0, 0])
    ], akar, K.bahanDua);
    const b = K.sendi(akar, 0, 2.14, 0); b.scale.setScalar(1.08); K.jala(BENDA[dunia](warnaBenda), b, K.bahanDua);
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
