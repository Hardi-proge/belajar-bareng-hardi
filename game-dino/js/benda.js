// Benda-benda di sekitar dino: telur, sarang, makanan, semak, bola, kuas, palu, batu, dan bintang laut.
'use strict';
(() => {
  const PI = Math.PI, B = K.bagian, { S, T, P, C, N, Q, G, selang } = K.A, W = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
  // ---------- Telur ----------
  // a: sudut keliling, f: 0 di puncak sampai PI di dasar. Hasil 0..1: seberapa kuat warna corak
  const petik = (x, a, b) => K.halus(a, b, x), POLA = {
    bintik: (a, f) => { let m = 0; for (let i = 0; i < 5; i++) { const g = .45 + i * .56, n = Math.max(3, Math.round(6.5 * Math.sin(g))), q = a / (PI * 2) * n + i * .5, d = Math.hypot((q - Math.round(q)) / n * PI * 2 * Math.sin(f), f - g); m = Math.max(m, 1 - petik(d, .15, .2)); } return m; },
    garis: (a, f) => petik(Math.sin(f * 10 + .6), .05, .35), belang: (a, f) => petik(Math.sin(a * 7 + Math.sin(f * 5) * .8), .05, .4),
    zigzag: (a, f) => petik(Math.sin(f * 9 + Math.abs(((a * 7 / PI / 2) % 1 + 1) % 1 - .5) * 6), .05, .4), topi: (a, f) => Math.max(1 - petik(f, 1.02 + .1 * Math.sin(a * 6), 1.1 + .1 * Math.sin(a * 6)), petik(f, 2.3, 2.38))
  };
  const titikTelur = (a, f, r = 1) => { const s = Math.sin(f), c = Math.cos(f), e = .8 * s * (1 - .15 * c); return [Math.sin(a) * e * r, 1.02 + 1.06 * c * r, Math.cos(a) * e * r]; };
  const gerigi = a => PI * .5 + .13 * (Math.abs(((a * 8 / PI / 2) % 1 + 1) % 1 - .5) * 4 - 1);
  // Corak telur digambar sekali untuk tiap pasangan corak dan warna
  const GAMBAR = {}, bahanTelur = (pola, iw) => GAMBAR[pola + iw] ||= (() => {
    const L = 256, T = 192, c = document.createElement('canvas'); c.width = L; c.height = T; const x = c.getContext('2d'), d = x.createImageData(L, T), X = K.WARNA_DINO[iw], rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = rgb(X[2]), b = rgb(X[0]);
    for (let j = 0; j < T; j++) for (let i = 0; i < L; i++) { const k = K.batas(POLA[pola](i / L * PI * 2, (j + .5) / T * PI), 0, 1), o = (j * L + i) * 4; for (let q = 0; q < 3; q++) d.data[o + q] = a[q] + (b[q] - a[q]) * k; d.data[o + 3] = 255; }
    x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return K.bahanLengkung(K.bahanDasar({ map: t, roughness: .5, side: THREE.DoubleSide }));
  })();
  const cangkang = atas => {
    const na = 64, nf = 14, g = new THREE.PlaneGeometry(1, 1, na, nf), p = g.attributes.position, uv = g.attributes.uv;
    for (let j = 0; j <= nf; j++) for (let i = 0; i <= na; i++) { const a = i / na * PI * 2, z = gerigi(a), f = Math.max(.001, Math.min(PI - .001, atas ? z * j / nf : z + (PI - z) * j / nf)), k = j * (na + 1) + i; p.setXYZ(k, ...titikTelur(a, f)); uv.setXY(k, i / na, 1 - f / PI); }
    // Arah permukaan dihitung dari bentuk telurnya, supaya sambungan kedua belahan tidak terlihat
    const n = g.attributes.normal, v = V(0, 0, 0); for (let k = 0; k < p.count; k++) { v.set(p.getX(k) / .64, (p.getY(k) - 1.02) / 1.12, p.getZ(k) / .64).normalize(); n.setXYZ(k, v.x, v.y, v.z); } return g;
  };
  // Telur berdiri di y = 0, tingginya sekitar 2.1
  K.buatTelur = (pola, iw) => {
    const akar = new THREE.Group(), atas = new THREE.Mesh(cangkang(true), bahanTelur(pola, iw)), bawah = new THREE.Mesh(cangkang(false), bahanTelur(pola, iw)); [atas, bawah].forEach(m => { m.castShadow = m.receiveShadow = true; }); akar.add(atas, bawah); let retak = null;
    return {
      akar, atas, bawah, pola, warna: iw,
      warnai(i) { atas.material = bawah.material = bahanTelur(pola, i); this.warna = i; },
      retak(u) { // retakan mengikuti garis pecahnya, tumbuh dari depan ke samping
        if (retak) { retak.geometry.dispose(); akar.remove(retak); } const n = 40, t = []; for (let i = 0; i <= n; i++) { const a = (i / n * 2 - 1) * PI * .95 * u; t.push(titikTelur(a, gerigi(a), 1.012)); }
        const cb = [[-.3, .3], [.28, .36], [-.7, -.32], [.75, -.3]].slice(0, Math.ceil(u * 4)).map(([a, d]) => selang('#4A3428', [0, .5, 1].map(k => titikTelur(a * u + k * .12 * Math.sign(a), gerigi(a * u) - d * k, 1.012)), .022, k => 1.2 - k)); retak = K.jala([selang('#4A3428', t, .03, undefined, 90), ...cb], akar);
      },
      lepasRetak() { if (retak) { retak.geometry.dispose(); akar.remove(retak); retak = null; } }
    };
  };
  K.buatSarang = (r = 1.2) => { const b = [], a = K.acak; for (let i = 0; i < 34; i++) { const u = i / 34 * PI * 2, y = .1 + (i % 3) * .11, q = r * (1 + (i % 3) * .06); b.push(P(['#B9824A', '#D9A862', '#9A6236'][i % 3], .06, r * .7, [Math.cos(u) * q, y, Math.sin(u) * q], [PI / 2 + (a() - .5) * .4, 0, u + (a() - .5) * .5])); } b.push(T('#C99763', r * 1.02, r * .9, .14, [0, .08, 0], undefined, 28)); const g = new THREE.Group(); K.jala(b, g); return g; };

  // ---------- Makanan ----------
  const MAKANAN = {
    daun: () => { const b = [selang('#3E9650', [[0, .05, -.5], [0, .16, 0], [0, .1, .55]], .045)]; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const l = .42 - Math.abs(i - 2) * .05; b.push(S(i % 2 ? '#6CC557' : '#58B24A', [s * l * .9, .15, -.42 + i * .15], [l, .035, .085], [0, s * .45, s * .18], 12)); } b.push(S('#6CC557', [0, .12, .62], [.07, .035, .16], undefined, 10)); return b; },
    buah: () => [...[[0, .26, 0], [.3, .24, .1], [-.28, .24, .14], [.04, .24, .34], [.02, .62, .12]].map(([x, y, z], i) => S(i % 2 ? '#D63A5E' : '#F0527A', [x, y, z], .25, undefined, 16)), ...[-1, 1].map(s => S('#5DB54C', [s * .2, .84, .1], [.24, .035, .12], [0, 0, s * .35], 12)), T('#7E5A34', .025, .03, .22, [0, .9, .1], undefined, 6)],
    daging: () => [S('#C4553B', [0, .34, .1], [.36, .33, .46], undefined, 22), S('#E58A6A', [0, .36, .36], [.24, .22, .22], undefined, 16), T('#FFF6E0', .08, .08, .6, [0, .32, -.5], [PI / 2, 0, 0], 12), ...[-1, 1].map(s => S('#FFF6E0', [s * .08, .32, -.82], .12, undefined, 12))],
    ikan: () => [S('#4FA8E8', [0, .28, .05], [.17, .27, .52], undefined, 22), S('#E9F6FF', [0, .2, .1], [.15, .18, .44], undefined, 18), B(K.A.datar([[0, 0], [.32, .28], [.24, 0], [.32, -.28]], .05, .03), '#2B73BE', [0, .28, -.42], [0, PI / 2, 0]), B(K.A.datar([[-.2, 0], [.16, 0], [-.1, .22]], .04, .02), '#2B73BE', [0, .5, .05], [0, PI / 2, 0]), ...[-1, 1].flatMap(s => [S('#FFFFFF', [s * .13, .36, .36], .07, undefined, 10), S('#2B1A1A', [s * .175, .36, .38], .04, undefined, 8)])],
    batu: () => [[0, .28, 0, .42], [.34, .16, .2, .22]].map(([x, y, z, r], i) => B(new THREE.IcosahedronGeometry(r, 1), i ? '#8E98A8' : '#A5AFBF', [x, y, z], [1, i, 0], [1.1, .8, 1])),
    sepatu: () => [S('#F2553D', [0, .22, .2], [.24, .2, .42], undefined, 18), T('#F2553D', .22, .25, .42, [0, .42, -.16], undefined, 18), T('#FFF6E0', .24, .24, .1, [0, .64, -.16], undefined, 18), Q('#FFF6E0', .5, .12, .98, [0, .06, .1], undefined, .05), ...[0, 1, 2].map(i => P('#FFF6E0', .025, .18, [0, .4 - i * .05, .1 + i * .12], [0, 0, PI / 2]))]
  };
  K.buatMakanan = n => { const g = new THREE.Group(); K.jala(MAKANAN[n](), g, K.bahanDua); g.userData.nama = n; return g; };

  // ---------- Alat dan benda lain ----------
  K.buatAlas = w => { const g = new THREE.Group(); K.jala([T(w || '#FFF6E0', .82, .74, .1, [0, .05, 0], undefined, 30), C('#E9D7A8', .78, .05, [0, .1, 0], [PI / 2, 0, 0])], g); return g; };
  K.buatKuas = () => { const g = new THREE.Group(), b = [P('#F2553D', .1, .9, [0, 1.25, 0]), T('#FFC629', .16, .2, .26, [0, .68, 0], undefined, 16), S('#FFC629', [0, 1.82, 0], .13)]; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .05 * Math.sqrt(i); b.push(N(i % 2 ? '#FFF1D0' : '#E8CF9A', .07, .62, [Math.cos(a) * r, .3, Math.sin(a) * r], [PI, 0, 0], 7)); } K.jala(b, g); return g; };
  K.buatPalu = () => { const g = new THREE.Group(); K.jala([P('#B9824A', .08, 1.1, [0, .65, .1], [.12, 0, 0]), K.A.Q('#7C8AA3', .3, .3, .62, [0, .06, 0], undefined, .06), N('#64728C', .16, .4, [0, .06, -.48], [-PI / 2, 0, 0], 4)], g); return g; };
  K.buatSpons = () => { const g = new THREE.Group(); K.jala([K.A.Q('#FFC629', .8, .36, .5, [0, 0, 0], undefined, .12), K.A.Q('#5DB54C', .8, .1, .5, [0, -.2, 0], undefined, .04), ...[[-.2, .1], [.15, -.1], [.25, .12], [-.05, -.02]].map(([x, z]) => S('#D99A00', [x, .18, z], [.06, .02, .06], undefined, 8))], g); return g; };
  K.buatBatu = r => { const g = new THREE.Group(), b = []; [[0, .3, 0, 1], [.55, .16, .3, .55], [-.5, .18, .25, .6], [.1, .14, -.5, .5]].forEach(([x, y, z, s], i) => b.push(B(new THREE.IcosahedronGeometry(s * .62, 1), ['#A3937F', '#8F806E', '#B5A58F', '#97886F'][i], [x, y, z], [i, i * 2, 0], [1.05, .8, 1]))); K.jala(b, g); g.scale.setScalar(r); return g; };
  K.buatBintangLaut = () => { const g = new THREE.Group(), s = new THREE.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 2, r = .3 + .24 * Math.pow(.5 + .5 * Math.cos(a * 5), 1.4); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } K.jala([B(new THREE.ExtrudeGeometry(s, { depth: .08, bevelSize: .06, bevelThickness: .07, bevelSegments: 3 }).rotateX(-PI / 2), '#FF8A3C'), ...Array.from({ length: 11 }, (_, i) => { const a = (i % 5) / 5 * PI * 2, r = i === 10 ? 0 : i < 5 ? .18 : .36; return S('#FFE3A0', [Math.sin(a) * r, .16, -Math.cos(a) * r], .045, undefined, 8); })], g); return g; };
  K.buatSemak = (w = ['#8FDB5C', '#3E9E4B']) => { const g = new THREE.Group(), a = W(w[1]), b = W(w[0]), f = r => (x, y) => a.clone().lerp(b, K.batas(y / r * .5 + .5, 0, 1)); K.jala([[0, .95, 0, 1.05], [.85, .62, .15, .72], [-.85, .64, .1, .74], [.4, .55, .6, .62], [-.42, .52, .6, .64], [.35, 1.5, -.1, .62], [-.4, 1.42, 0, .6]].map(([x, y, z, r]) => B(K.bola(r, 16), f(r), [x, y, z])).concat([[.5, 1.2, .82], [-.7, .9, .72], [.1, .75, 1.14], [-.2, 1.65, .55], [1.15, .8, .62]].map(([x, y, z]) => S('#FF6FA3', [x, y, z], .1, undefined, 9))), g); return g; };
  K.buatBola = () => { const g = new THREE.Group(), w = ['#F2553D', '#FFF6E0', '#2F80E8', '#FFF6E0', '#FFC629', '#FFF6E0']; K.jala([B(new THREE.SphereGeometry(.55, 36, 20), (x, y, z) => Math.abs(y) > .5 ? '#FFFFFF' : w[Math.floor((Math.atan2(z, x) / PI / 2 + .5) * 5.999)])], g); return g; };
  K.buatDuri = () => { const g = new THREE.Group(); K.jala([N('#5E3B22', .1, .75, [0, .3, 0], undefined, 10), S('#8A5A34', [0, .02, 0], [.13, .05, .13], undefined, 10)].map(x => x), g); return g; };
  K.buatPlester = () => { const g = new THREE.Group(); K.jala([K.A.Q('#FFD0A6', .62, .2, .06, [0, 0, 0], [0, 0, .75], .025), K.A.Q('#FFD0A6', .62, .2, .06, [0, 0, .01], [0, 0, -.75], .025), S('#F2553D', [-.045, .02, .06], [.07, .07, .03], undefined, 10), S('#F2553D', [.045, .02, .06], [.07, .07, .03], undefined, 10), S('#F2553D', [0, -.045, .06], [.07, .07, .03], undefined, 10)], g); return g; };
  K.buatPanggung = (rx, rz) => { const g = new THREE.Group(); K.jala([T('#C98F55', 1, 1.04, .22, [0, .11, 0], undefined, 60), T('#E8B87C', .95, .97, .08, [0, .25, 0], undefined, 60)], g); g.scale.set(rx, 1, rz); return g; };
  // Hiasan Pulauku: kolam kecil, sarang berisi telur, dan bola
  K.buatHiasanPulau = w => { const g = new THREE.Group(), b = [], a = K.acak; for (let i = 0; i < 20; i++) { const u = i / 20 * PI * 2; b.push(B(new THREE.IcosahedronGeometry(.3 + a() * .12, 1), ['#B5A58F', '#A3937F', '#C9BBA6'][i % 3], [Math.cos(u) * 2.2, .08, Math.sin(u) * 1.35], [i, i, 0], [1.1, .7, 1])); } b.push(T('#4FB8E8', 2.1, 2.1, .06, [0, .05, 0], undefined, 40).scale(1, 1, .62), T('#8FDDF7', 1.3, 1.3, .06, [-.3, .07, 0], undefined, 32).scale(1, 1, .5)); for (const [x, z] of [[1, .3], [-.9, -.4], [.3, -.6]]) b.push(S('#5DB54C', [x, .11, z], [.3, .03, .26], undefined, 14), S('#FF8FB3', [x, .17, z], [.09, .08, .09], undefined, 8)); K.jala(b, g);
    const sr = K.buatSarang(1); sr.position.set(4.1, 0, .6); g.add(sr); ['bintik', 'garis', 'zigzag'].forEach((p, i) => { const t = K.buatTelur(p, (w + i * 2) % 6).akar; t.position.set(4.1 + [-.42, .42, 0][i], .12, .6 + [.1, .1, -.45][i]); t.scale.setScalar(.5); t.rotation.z = [.15, -.15, 0][i]; g.add(t); }); return g; };
  // Topi penjelajah untuk Kancil
  K.buatTopi = () => { const g = new THREE.Group(); K.jala([B(new THREE.LatheGeometry([[.4, .02], [.6, -.03], [.63, .01], [.44, .08], [.4, .1], [.37, .26], [.24, .38], [.001, .41]].map(p => new THREE.Vector2(...p)), 32), '#E3C07A'), C('#F2553D', .385, .05, [0, .1, 0], [PI / 2, 0, 0]), S('#D3AC62', [0, .4, 0], [.06, .035, .06], undefined, 10)], g, K.bahanDua); return g; };
})();
