// Roket Kancil. Hidungnya menghadap -z, kabinnya di atas (+y). Ada enam pilihan warna.
'use strict';
(() => {
  const { S, T, C, Q, P, N, G, datar } = K.A, B = K.bagian, PI = Math.PI, EMAS = '#FFC629', GELAP = '#2B4A63';
  // butuh: jumlah bintang kecil yang harus dikumpulkan
  K.WARNA_ROKET = [
    { nama: 'Merah Putih', butuh: 0, badan: '#FFF6E8', utama: '#E8402F', tua: '#B92C20', garis: '#FFC629' }, { nama: 'Biru Laut', butuh: 100, badan: '#EAF7FF', utama: '#2F7FE0', tua: '#1D57A8', garis: '#FFC629' },
    { nama: 'Hijau Daun', butuh: 300, badan: '#F4FBE4', utama: '#3FA64B', tua: '#26753A', garis: '#FF8A3C' }, { nama: 'Merah Jambu', butuh: 600, badan: '#FFF0F5', utama: '#F0609A', tua: '#BD3A72', garis: '#7FE0E8' },
    { nama: 'Ungu Malam', butuh: 1000, badan: '#EFE8FF', utama: '#7350DC', tua: '#4F33A6', garis: '#FF9BC4' }, { nama: 'Emas Juara', butuh: 1500, badan: '#FFE48A', utama: '#F2A900', tua: '#C07F00', garis: '#E8402F' }
  ];
  const tidur = d => { const m = new THREE.Matrix4().makeRotationX(-PI / 2); d.forEach(g => g.applyMatrix4(m)); return d; }; // dari berdiri menjadi rebah
  const bagianRoket = w => {
    const sirip = a => { const m = new THREE.Matrix4().makeRotationY(a); return [B(datar([[.7, -.1], [1.25, -.75], [2.05, -1.55], [2.12, -2.25], [1.85, -2.3], [1.3, -1.95], [.6, -1.7]], .13, .06), w.utama), B(datar([[1.72, -1.5], [2.06, -1.72], [2.1, -2.2], [1.86, -2.24]], .2, .045), w.garis)].map(g => g.applyMatrix4(m)); };
    const badan = tidur([
      G(w.badan, [[.62, -1.95], [.82, -1.6], [1, -.9], [1.06, -.1], [1.02, .6], [.88, 1.3], [.7, 1.82]], undefined, 44), G(w.utama, [[.715, 1.78], [.6, 2.1], [.4, 2.48], [.2, 2.74], [.001, 2.84]], undefined, 40), S(w.garis, [0, 2.86, 0], .13, undefined, 14),
      G(w.utama, [[1.035, -.98], [1.075, -.62], [1.09, -.5], [1.02, -.45]], undefined, 44), C(w.garis, .73, .07, [0, 1.8, 0], [PI / 2, 0, 0], undefined, 40), C(w.garis, .79, .075, [0, -1.66, 0], [PI / 2, 0, 0], undefined, 40),
      G(GELAP, [[.45, -1.9], [.52, -2.05], [.68, -2.38], [.6, -2.4], [.4, -2.05], [.001, -2]], undefined, 32), C(EMAS, .66, .05, [0, -2.38, 0], [PI / 2, 0, 0], undefined, 32),
      ...sirip(-.22), ...sirip(PI + .22), ...sirip(PI / 2),
      ...[-1, 1].flatMap(s => [ // roket pendorong kecil di kiri dan kanan, jendela, bendera
        P(w.utama, .3, .9, [s * 1.3, -1.25, .02]), T(GELAP, .2, .27, .26, [s * 1.3, -2.06, .02], undefined, 18), C(w.garis, .305, .045, [s * 1.3, -.95, .02], [PI / 2, 0, 0], undefined, 24),
        C(w.garis, .27, .07, [s * .985, .55, .25], [0, s * (PI / 2 - .24), 0], undefined, 26), S('#7FD8F2', [s * .95, .55, .24], [.1, .25, .25], undefined, 18), S('#ffffff', [s * 1.035, .63, .32], [.02, .06, .06], undefined, 8),
        Q('#E5202B', .03, .5, .17, [s * 1.045, -.12, .27], [0, s * -.26, 0], 0), Q('#FFFFFF', .03, .5, .17, [s * 1.075, -.12, .1], [0, s * -.1, 0], 0)
      ])
    ]);
    // Lubang kabin dan sandaran
    badan.push(C(w.utama, .87, .13, [0, .86, -.12], [PI / 2, 0, 0], undefined, 44), T(GELAP, .84, .84, .1, [0, .83, -.12], undefined, 36), C(w.garis, .87, .05, [0, .99, -.12], [PI / 2, 0, 0], undefined, 44));
    return badan;
  };
  K.buatRoket = warna => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0); let jala = null;
    const kaca = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 22, 0, PI * 2, 0, PI * .62), new THREE.MeshPhongMaterial({ color: '#bfeaff', transparent: true, opacity: .2, shininess: 140, specular: '#ffffff', side: THREE.FrontSide, depthWrite: false }));
    kaca.position.set(0, 1.25, -.12); kaca.scale.set(1, 1.08, 1); kaca.renderOrder = 5; badan.add(kaca);
    const kilau = new THREE.Mesh(new THREE.TorusGeometry(.86, .035, 8, 20, .9), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75, toneMapped: false })); kilau.position.set(0, 1.3, -.12); kilau.rotation.set(0, .5, .5); kilau.renderOrder = 6; badan.add(kilau);
    const kilau2 = kilau.clone(); kilau2.rotation.set(0, PI + .5, .5); badan.add(kilau2);
    const kabin = K.sendi(badan, 0, .06, -.02);
    // Api: tiga lapis kerucut di tiap mesin
    const api = [[0, 0, 2.36, 1], [-1.3, .02, 2.16, .45], [1.3, .02, 2.16, .45]].map(([x, y, z, q]) => { const g = K.sendi(badan, x, y, z); [[.5, 1.5, '#ff5a14', .6], [.36, 1.05, '#ff9a1e', .7], [.22, .7, '#ffe9a0', .9]].forEach(([r, t, w, o]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: o, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const zz = a.getZ(i); if (zz > 0) { a.setX(i, a.getX(i) * (1 - zz * .5)); a.setY(i, a.getY(i) * (1 - zz * .5)); } } m.scale.set(r * q, r * q, t * q); m.position.z = t * q * .32; g.add(m); }); return g; });
    const cat = i => { if (jala) { badan.remove(jala); jala.geometry.dispose(); } jala = K.jala(bagianRoket(K.WARNA_ROKET[i]), badan, K.bahanDua); jala.castShadow = jala.receiveShadow = false; };
    cat(warna || 0);
    return { akar, badan, kabin, cat, gerak(t, tenaga) { api.forEach((g, i) => { const k = (.45 + tenaga * .75) * (1 + Math.sin(t * 41 + i * 2) * .1 + Math.sin(t * 67 + i) * .07); g.scale.set(.8 + tenaga * .25, .8 + tenaga * .25, k); }); badan.position.y = Math.sin(t * 1.9) * .1; } };
  };
})();
