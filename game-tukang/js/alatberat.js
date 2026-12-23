// Mobil untuk menguji jembatan, dan derek dengan bola perobohan.
'use strict';
(() => {
  const { S, T, Q, C } = K.A, PI = Math.PI;
  // Menghadap +x, roda di y = 0
  K.buatMobil = () => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0), roda = [];
    K.jala([Q('#3A4656', 2.5, .2, 1, [0, .5, 0], undefined, .05), Q('#F2492F', 1.05, .55, 1.2, [.72, .82, 0], undefined, .12), Q('#FFC21F', 1.35, .14, 1.25, [-.55, .66, 0], undefined, .04), ...[-1, 1].map(s => Q('#FFC21F', 1.35, .42, .1, [-.55, .86, s * .58], undefined, .04)), Q('#FFC21F', .1, .5, 1.25, [-1.2, .88, 0], undefined, .04), Q('#FFC21F', .12, .8, 1.25, [.16, .98, 0], undefined, .04),
      ...[-1, 1].flatMap(s => [S('#FFF6C8', [1.23, .88, s * .38], [.07, .14, .14], undefined, 12)]), Q('#FFF3DC', .12, .16, 1.1, [1.26, .6, 0], undefined, .04), C('#3A4656', .17, .035, [.62, 1.18, .1], [0, PI / 2, .3])], badan);
    for (const x of [-.72, .78]) for (const z of [-.6, .6]) { const g = K.sendi(akar, x, .34, z); K.jala([T('#2B3442', .34, .34, .26, [0, 0, 0], [PI / 2, 0, 0], 24), T('#FFC21F', .19, .19, .28, [0, 0, 0], [PI / 2, 0, 0], 18), ...[0, 1].map(i => Q('#D99A00', .3, .07, .3, [0, 0, 0], [0, 0, i * PI / 2], 0))], g); roda.push(g); }
    return { akar, badan, roda, kursi: K.sendi(badan, .3, .42, 0), gerak(x, t, laju) { roda.forEach(g => { g.rotation.z = -x / .34; }); badan.position.y = Math.abs(Math.sin(t * 13)) * .035 * laju; badan.rotation.z = Math.sin(t * 11) * .012 * laju; } };
  };
  // Derek: tiang di kiri, lengan ke kanan, bola menggantung di ujung lengan
  K.buatDerek = () => {
    const akar = new THREE.Group(), K1 = '#FFC21F', K2 = '#E09E00', b = [];
    b.push(Q('#3A4656', 2.2, .5, 2, [-1.6, .25, -1.4], undefined, .08), ...[-1, 1].flatMap(s => [-1, 1].map(q => Q(K1, .16, 10.4, .16, [-1.6 + s * .45, 5.6, -1.4 + q * .45], undefined, 0))));
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.push(Q(K2, 1.25, .1, .08, [-1.6, 1 + i * 1.12, -1.4 + s * .45], [0, 0, i % 2 ? .75 : -.75], 0));
    b.push(Q(K1, 1.3, .3, 1.3, [-1.6, 10.85, -1.4], undefined, .05), Q('#F2492F', 1.1, 1.1, 1.1, [-1.6, 9.6, -.5], undefined, .1), Q('#8FD8FF', .8, .6, .08, [-1.6, 9.7, .08], undefined, .03));
    K.jala(b, akar);
    const lengan = K.sendi(akar, -1.6, 11.05, -1.4); lengan.rotation.y = -Math.atan2(1.4, 1.6);
    const l = []; for (const q of [-1, 1]) l.push(Q(K1, 3.9, .14, .14, [.55, 0, q * .3], undefined, 0)); for (let i = 0; i < 6; i++) l.push(Q(K2, .1, .1, .75, [-1.1 + i * .65, 0, 0], [0, i % 2 ? .5 : -.5, 0], 0)); l.push(Q('#3A4656', .8, .7, .9, [-1.7, -.1, 0], undefined, .06), Q('#3A4656', .4, .25, .7, [2.13, -.08, 0], undefined, .04)); K.jala(l, lengan);
    // Poros bola ada di (0, 11, 0)
    const ayun = K.sendi(akar, 0, 11, 0), P = 8.6, bola = K.sendi(ayun, 0, -P, 0);
    K.jala([T('#5B6675', .045, .045, P - .9, [0, -(P - .9) / 2, 0], undefined, 8)], ayun);
    const m = new THREE.Mesh(new THREE.SphereGeometry(.95, 36, 24), new THREE.MeshStandardMaterial({ color: '#46566B', roughness: .25, metalness: .55, envMap: K.bahanBalok('A').envMap, envMapIntensity: .9 })); m.castShadow = true; bola.add(m);
    K.jala([T('#2B3442', .22, .3, .25, [0, .95, 0], undefined, 18), ...K.A.mata(.3, .12, .86, .15, .3), K.A.senyum(0, -.12, .93, .16)], bola);
    return { akar, ayun, bola, P, R: .95 };
  };
})();
