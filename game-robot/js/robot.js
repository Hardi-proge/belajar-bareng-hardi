// Robot, kotak jalan, baterai, dan peti harta. Robot menghadap +z, kakinya di y = 0, tingginya sekitar 1.5.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, W = { badan: '#FFF6E0', tepi: '#38C6B8', tua: '#1F8F8A', layar: '#12303F', koral: '#F2553D', kuning: '#FFC629', sendi: '#5B6B7A' };
  const S = (w, pos, skala, n = 18) => B(K.bola(1, n), w, pos, undefined, skala), Q = (w, x, y, z, pos, putar, r) => B(K.kotak(x, y, z, r), w, pos, putar);
  const sinar = new THREE.MeshBasicMaterial({ color: '#7DF9E9', toneMapped: false });

  K.buatRobot = () => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0);
    // Roda rantai di kiri dan kanan
    const roda = [-1, 1].flatMap(s => [Q(W.sendi, .2, .3, .78, [s * .33, .17, 0], undefined, .09), ...[-.24, 0, .24].map(z => B(K.tabung(.1, .1, .05, 14), W.kuning, [s * .44, .16, z], [0, 0, PI / 2]))]);
    K.jala([...roda, Q(W.badan, .66, .52, .54, [0, .55, 0], undefined, .14), Q(W.tepi, .7, .12, .58, [0, .36, 0], undefined, .05), B(K.tabung(.13, .13, .06, 20), W.koral, [0, .6, .28], [PI / 2, 0, 0]), B(K.geoBintang, W.kuning, [0, .6, .315], undefined, .17),
      Q(W.tepi, .4, .36, .16, [0, .58, -.32], undefined, .07), ...[-.1, .1].map(x => B(K.tabung(.055, .075, .14, 12), W.sendi, [x, .36, -.33])), B(K.tabung(.1, .12, .12, 14), W.sendi, [0, .85, 0])], badan);
    const kepala = K.sendi(badan, 0, 1.14, 0);
    K.jala([Q(W.badan, .84, .58, .6, [0, 0, 0], undefined, .17), Q(W.layar, .66, .4, .2, [0, -.005, .22], undefined, .1), ...[-1, 1].flatMap(s => [B(K.tabung(.13, .13, .1, 18), W.tepi, [s * .45, 0, 0], [0, 0, PI / 2]), B(K.tabung(.07, .07, .14, 14), W.koral, [s * .46, 0, 0], [0, 0, PI / 2])]), S(W.tepi, [0, .27, 0], [.24, .07, .2])], kepala);
    const antena = K.sendi(kepala, 0, .3, 0); K.jala([B(K.tabung(.022, .022, .24, 8), W.sendi, [0, .12, 0]), S(W.koral, [0, .28, 0], [.085, .085, .085])], antena);
    // Mata di layar: bulat, garis senyum saat senang, dan silang saat pusing
    const muka = bagian => { const m = new THREE.Mesh(K.gabung(bagian), sinar); m.position.z = .335; kepala.add(m); return m; };
    const senyum = B(new THREE.TorusGeometry(.075, .018, 6, 14, PI * .8), '#fff', [0, -.07, 0], [0, 0, PI * 1.1]);
    const biasa = muka([...[-1, 1].map(s => S('#fff', [s * .16, .04, 0], [.062, .085, .015], 14)), senyum]);
    const riang = muka([...[-1, 1].map(s => B(new THREE.TorusGeometry(.07, .022, 6, 14, PI), '#fff', [s * .16, .01, 0])), S('#fff', [0, -.09, 0], [.075, .05, .012], 12)]);
    const pusing = muka([...[-1, 1].flatMap(s => [-1, 1].map(p => Q('#fff', .15, .035, .02, [s * .16, .04, 0], [0, 0, p * PI / 4], .008))), B(new THREE.TorusGeometry(.055, .018, 6, 14), '#fff', [0, -.1, 0])]);
    const tangan = [-1, 1].map(s => { const g = K.sendi(badan, s * .39, .7, 0); K.jala([S(W.tepi, [0, 0, 0], [.11, .11, .11]), B(K.kapsul(.055, .2), W.sendi, [s * .03, -.17, 0]), S(W.koral, [s * .03, -.34, 0], [.095, .095, .095])], g); return g; });
    return { akar, badan, kepala, gerak(t, { senang, bingung, jalan } = {}) {
      const l = senang ? Math.abs(Math.sin(t * 6.5)) : 0;
      badan.position.y = l * .32; badan.scale.set(1 - l * .03, 1 + l * .05 + Math.sin(t * 2.4) * .008, 1);
      kepala.position.y = 1.14 + Math.sin(t * 2.4) * .012; kepala.rotation.z = bingung ? Math.sin(t * 14) * .12 : senang ? Math.sin(t * 6.5) * .1 : Math.sin(t * 1.3) * .03;
      antena.rotation.z = Math.sin(t * (jalan || senang ? 16 : 3)) * (jalan || senang ? .3 : .08);
      tangan.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = s * (senang ? 2.6 + Math.sin(t * 13) * .25 : .12); g.rotation.x = jalan ? Math.sin(t * 13 + i * PI) * .5 : 0; });
      biasa.visible = !senang && !bingung; riang.visible = !!senang; pusing.visible = !!bingung; biasa.scale.y = t % 3.1 < .12 ? .15 : 1;
    } };
  };

  // Kotak jalan. Permukaannya di y = 0
  K.UBIN = 1.5; const U = K.UBIN;
  const WARNA_UBIN = { biru: ['#3E8EF0', '#2A66BD'], jingga: ['#FF9A2E', '#CC6A10'] };
  K.buatPapan = (P, T, polos) => {
    const g = new THREE.Group(), b = [], X = x => (x - (P.kolom - 1) / 2) * U, Z = z => (z - (P.baris - 1) / 2) * U;
    for (const k in P.kotak) {
      const [x, z] = k.split(',').map(Number), w = P.kotak[k].warna, [atas, sisi] = w ? WARNA_UBIN[w] : [T.ubin[(x + z) % 2], T.ubin[2]];
      b.push(B(K.kotak(U * .95, U * .95, .3, .09).rotateX(-PI / 2), (p, y) => y > .07 ? atas : sisi, [X(x), -.15, Z(z)]));
      // Tanda putih: bulat di kotak biru, belah ketupat di kotak jingga
      if (w) b.push(B(w === 'biru' ? new THREE.CircleGeometry(.34, 28).rotateX(-PI / 2) : new THREE.PlaneGeometry(.56, .56).rotateZ(PI / 4).rotateX(-PI / 2), '#fff', [X(x), .012, Z(z)]));
    }
    for (const k in P.halang) {
      const [x, z] = k.split(',').map(Number);
      if (P.halang[k] === 'batu') b.push(B(K.kotak(U * .95, U * .95, .3, .09).rotateX(-PI / 2), T.ubin[2], [X(x), -.17, Z(z)]), ...[[0, .22, 0, .44], [.32, .12, .2, .26], [-.3, .1, .22, .24]].map(([a, y, c, r], i) => B(new THREE.IcosahedronGeometry(r, 1), i ? '#A9B3B0' : '#8E9A9C', [X(x) + a, y, Z(z) + c], [i, x + i, 0], [1.1, .95, 1])));
      else b.push(B(new THREE.TorusGeometry(U * .4, .09, 8, 28).rotateX(PI / 2), T.ubin[2], [X(x), -.22, Z(z)]), B(new THREE.CircleGeometry(U * .4, 28).rotateX(-PI / 2), '#17323F', [X(x), -.26, Z(z)]));
    }
    // Bunga dan kerikil di sela papan
    const pakai = [...Object.keys(P.kotak), ...Object.keys(P.halang)].map(k => k.split(',').map(Number)).map(([x, z]) => [X(x), Z(z)]);
    let n = pakai.length * 977 + P.kolom * 31 + P.mulai?.x * 7 + P.mulai?.z * 3 || 5; const acak = () => { n = (n * 16807 + 11) % 2147483647; return n / 2147483647; }; for (let i = 0; i < 5; i++) acak();
    for (let i = 0; i < (polos ? 0 : 46); i++) {
      const x = (acak() - .5) * (P.kolom + 6) * U, z = (acak() - .5) * (P.baris + 3.4) * U, q = .8 + acak() * .7; if (pakai.some(([a, c]) => Math.abs(a - x) < 1.15 && Math.abs(c - z) < 1.2) || (P.mulai && z > P.baris * U / 2 + 2)) continue;
      if (i % 4) b.push(...K.bungaKecil(T.bunga[acak() * T.bunga.length | 0], x, -.38, z, q)); else b.push(B(new THREE.IcosahedronGeometry(.27 * q, 1), T.batu, [x, -.3, z], [acak(), acak() * 6, 0], [1.3, .8, 1]));
    }
    const m = K.jala(b, g, K.bahanDua); m.castShadow = true; g.userData = { X, Z }; return g;
  };
  // Panah kecil di lantai, menunjukkan arah hadap robot
  K.buatPenunjuk = () => { const s = new THREE.Shape(); s.moveTo(-.2, 0); s.lineTo(0, .24); s.lineTo(.2, 0); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(PI / 2), K.bahanLengkung(new THREE.MeshBasicMaterial({ color: '#F2553D', side: THREE.DoubleSide, toneMapped: false }))); m.position.set(0, .03, 1.15); m.scale.setScalar(1.35); return m; };

  K.buatBaterai = () => { const g = new THREE.Group(), isi = new THREE.Group(); isi.position.y = .55; isi.rotation.order = 'YXZ'; isi.rotation.x = .3; g.add(isi);
    const petir = new THREE.Shape(); [[.05, .22], [-.13, -.03], [-.01, -.03], [-.05, -.22], [.13, .05], [.01, .05]].forEach(([x, y], i) => petir[i ? 'lineTo' : 'moveTo'](x, y));
    const p = [0, PI].map(r => B(new THREE.ExtrudeGeometry(petir, { depth: .03, bevelEnabled: false }), '#fff', [0, 0, 0], undefined, .85).applyMatrix4(new THREE.Matrix4().makeRotationY(r).multiply(new THREE.Matrix4().makeTranslation(0, 0, .235))));
    K.jala([B(K.tabung(.24, .24, .5, 24), W.tepi), B(K.tabung(.25, .25, .1, 24), W.kuning, [0, .24, 0]), B(K.tabung(.25, .25, .1, 24), W.tua, [0, -.24, 0]), B(K.tabung(.1, .1, .1, 16), W.kuning, [0, .33, 0]), ...p], isi); g.userData.isi = isi; return g; };

  K.buatPeti = () => { const g = new THREE.Group(), KAYU = '#B9713A', TUA = '#8A4E25', EMAS = '#FFC629';
    K.jala([Q(KAYU, 1, .46, .7, [0, .25, 0]), ...[-.36, .36].map(x => Q(EMAS, .1, .49, .74, [x, .25, 0], undefined, .03)), Q(TUA, .86, .06, .56, [0, .47, 0], undefined, .02), ...Array.from({ length: 11 }, (_, i) => B(K.tabung(.1, .1, .035, 14), i % 3 ? EMAS : '#FFDE72', [Math.sin(i * 2.4) * .3, .5 + i % 3 * .03, Math.cos(i * 2.4) * .17], [i, i * 2, 0])), S('#F2553D', [.12, .55, .06], [.09, .09, .09], 8), S('#2F9BE0', [-.18, .55, .04], [.08, .08, .08], 8)], g);
    const tutup = K.sendi(g, 0, .48, -.35);
    K.jala([B(new THREE.CylinderGeometry(.35, .35, 1, 22, 1, false, 0, PI).rotateZ(PI / 2).rotateY(PI).rotateX(0), KAYU, [0, 0, .35], [-PI / 2 * 0, 0, 0]), ...[-.36, .36].map(x => B(new THREE.CylinderGeometry(.375, .375, .1, 22, 1, false, 0, PI).rotateZ(PI / 2).rotateY(PI), EMAS, [x, 0, .35])), Q(EMAS, .2, .22, .08, [0, 0, .73], undefined, .03)], tutup, K.bahanDua);
    g.userData.tutup = tutup; return g; };
})();
