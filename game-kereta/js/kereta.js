// Kereta uap: lokomotif dan empat gerbong terbuka. Berjalan ke arah +x, rodanya di atas rel (y = K.REL).
'use strict';
(() => {
  const { S, T, C, Q, N, G, datar } = K.A, PI = Math.PI, B = K.bagian;
  K.REL = .5; K.LANTAI = 1.45; K.LETAK_GERBONG = [3.35, -.35, -4.05, -7.75]; K.LETAK_LOKO = 7.9;
  const MERAH = '#E2432F', TUA = '#B5301F', EMAS = '#FFC629', BIRU = '#21506B', KREM = '#FFF6E0', x90 = [0, 0, PI / 2], z90 = [PI / 2, 0, 0];

  const loko = () => [
    Q(BIRU, 4.5, .3, 1.5, [0, 1.2, 0], undefined, .08), T(MERAH, .72, .72, 2.5, [.75, 2.05, 0], x90, 34), ...[-.4, .55, 1.5].map(x => C(EMAS, .725, .05, [x, 2.05, 0], [0, PI / 2, 0], undefined, 34)), T(BIRU, .76, .76, .22, [2.05, 2.05, 0], x90, 34), S('#2E6C8E', [2.14, 2.05, 0], [.1, .66, .66], undefined, 26),
    T(BIRU, .2, .24, .75, [1.45, 2.95, 0], undefined, 20), G(EMAS, [[.2, 0], [.36, .28], [.36, .36], [.26, .36], [.2, .3]], [1.45, 3.25, 0], 24), S(EMAS, [.55, 2.78, 0], [.3, .28, .3]), T(EMAS, .09, .09, .3, [.55, 3.12, 0], undefined, 12), S(EMAS, [.55, 3.3, 0], [.13, .09, .13], undefined, 12), T(EMAS, .06, .08, .3, [-.1, 2.9, 0], undefined, 10), S(EMAS, [-.1, 3.1, 0], [.12, .12, .12], undefined, 12),
    // Lampu, penghalang, dan bumper
    T(EMAS, .2, .2, .22, [2.1, 2.86, 0], x90, 18), S('#FFFBE0', [2.22, 2.86, 0], [.08, .17, .17], undefined, 14), B(datar([[0, 0], [.75, 0], [.12, .62], [0, .62]], 1.36, .03), EMAS, [2.18, .55, 0]), ...[-.45, -.15, .15, .45].map(z => Q('#D99A00', .95, .06, .08, [2.6, .87, z], [0, 0, -.78], 0)), Q(TUA, .16, .34, 1.7, [2.22, 1.22, 0], undefined, .04),
    // Wajah
    ...[-1, 1].flatMap(s => [S('#FFFFFF', [2.2, 2.2, s * .26], [.06, .2, .17], undefined, 16), S('#2B1A1A', [2.25, 2.19, s * .24], [.04, .12, .1], undefined, 14), S('#FFFFFF', [2.285, 2.25, s * .24 + .03], [.015, .04, .035], undefined, 8), S('#FF9C86', [2.2, 1.95, s * .46], [.04, .07, .1], undefined, 10)]), C(KREM, .2, .035, [2.24, 1.95, 0], [PI, PI / 2, 0], PI, 18),
    // Kabin terbuka
    Q(MERAH, .14, 1.05, 1.56, [-.62, 1.85, 0], undefined, .03), Q(MERAH, .14, .95, 1.56, [-2.18, 1.8, 0], undefined, .03), ...[-1, 1].flatMap(s => [Q(MERAH, 1.6, .72, .12, [-1.4, 1.7, s * .74], undefined, .03), Q(EMAS, 1.7, .1, .18, [-1.4, 2.08, s * .74], undefined, .03), T(EMAS, .05, .05, 1.75, [-.62, 3.1, s * .7], undefined, 8), T(EMAS, .05, .05, 1.75, [-2.18, 3.1, s * .7], undefined, 8), C(KREM, .2, .04, [-1.4, 1.68, s * .81], undefined, undefined, 20), S(EMAS, [-1.4, 1.68, s * .81], [.1, .1, .03], undefined, 12)]),
    Q(BIRU, 1.95, .12, 1.8, [-1.4, 4.02, 0], undefined, .05), Q(MERAH, 1.6, .14, 1.3, [-1.4, 4.13, 0], undefined, .05),
    // Bendera merah putih
    T(EMAS, .03, .03, 1.2, [2.25, 1.85, .78], undefined, 7), Q('#E5202B', .55, .2, .03, [1.96, 2.35, .78], undefined, 0), Q('#FFFFFF', .55, .2, .03, [1.96, 2.15, .78], undefined, 0)
  ];
  const gerbong = w => [Q(BIRU, 3.3, .22, 1.5, [0, 1.12, 0], undefined, .05), Q('#C98D55', 3.2, .12, 1.7, [0, 1.38, 0], undefined, .03), ...[-1, 1].flatMap(s => [Q(w, 3.3, .3, .1, [0, 1.42, s * .88], undefined, .03), Q(KREM, 3.1, .07, .03, [0, 1.42, s * .94], undefined, 0), Q(w, .1, .3, 1.8, [s * 1.62, 1.42, 0], undefined, .03)]), T('#5B6B7A', .06, .06, .5, [1.85, 1.1, 0], x90, 8), ...[-1.1, 1.1].flatMap(x => [Q('#3B4A57', .5, .24, 1.2, [x, .95, 0], undefined, .03)])];

  const roda = r => [T('#3B4A57', r, r, .16, [0, 0, 0], z90, 26), T(EMAS, r * .76, r * .76, .18, [0, 0, 0], z90, 22), ...[0, 1, 2].map(i => Q('#3B4A57', r * 1.5, r * .17, .2, [0, 0, 0], [0, 0, i * PI / 3], 0)), T(MERAH, r * .25, r * .25, .24, [0, 0, 0], z90, 12)];
  K.buatKereta = () => {
    const akar = new THREE.Group(), kepala = K.sendi(akar, K.LETAK_LOKO, 0, 0), badan = K.sendi(kepala, 0, 0, 0); K.jala(loko(), badan);
    const muatan = K.LETAK_GERBONG.map((x, i) => { const g = K.sendi(akar, x, 0, 0); K.jala(gerbong(['#2FA58F', '#F0A500', '#7D6BFF', '#E8609A'][i]), g); return K.sendi(g, 0, K.LANTAI, 0); });
    const besar = [], kecil = [], R = .52, r = .36;
    for (const z of [-.72, .72]) { for (const x of [-1.5, -.3]) besar.push([K.LETAK_LOKO + x, z]); for (const x of [.85, 1.6]) kecil.push([K.LETAK_LOKO + x, z]); K.LETAK_GERBONG.forEach(g => { for (const x of [-1.1, 1.1]) kecil.push([g + x, z]); }); }
    const buat = (q, d) => { const m = new THREE.InstancedMesh(K.gabung(roda(q)), K.bahanUmum, d.length); m.frustumCulled = false; m.castShadow = true; akar.add(m); return m; }, mB = buat(R, besar), mK = buat(r, kecil), o = new THREE.Object3D();
    const batang = [-1, 1].map(s => { const m = K.jala([Q('#C9D3DB', 1.7, .11, .07, [0, 0, 0], undefined, .02), ...[-.6, .6].map(x => T('#8FA0AE', .1, .1, .1, [x, 0, 0], z90, 12))], akar); m.userData.z = s * .87; return m; });
    return {
      akar, muatan, kabin: K.sendi(badan, -1.4, 1.42, 0), cerobong: new THREE.Vector3(K.LETAK_LOKO + 1.45, 3.7, 0),
      gerak(s, t, laju) { // s: jarak tempuh
        const u = Math.min(1, laju / 8);
        [[mB, besar, R], [mK, kecil, r]].forEach(([m, d, q]) => { d.forEach(([x, z], i) => { o.position.set(x, K.REL + q, z); o.rotation.z = -s / q; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; });
        batang.forEach(m => m.position.set(K.LETAK_LOKO - .9 + Math.cos(-s / R) * .26, K.REL + R + Math.sin(-s / R) * .26, m.userData.z));
        badan.position.y = Math.abs(Math.sin(t * 9)) * .035 * u + Math.sin(t * 3) * .008; muatan.forEach((g, i) => { g.parent.position.y = Math.abs(Math.sin(t * 9 - i)) * .03 * u; g.parent.rotation.x = Math.sin(t * 5 - i) * .008 * u; });
      }
    };
  };
})();
