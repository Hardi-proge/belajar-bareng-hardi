// Kotaku: semua bangunan yang sudah selesai berdiri di satu kota. Geser untuk berkeliling.
'use strict';
K.buatKota = () => {
  const L = window.Level, { ISI, B } = K.petakKota, { Q, T, S } = K.A, PI = Math.PI, LX = 11, LZ = 14;
  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, 1, 400), pusat = new THREE.Vector3(), tuju = new THREE.Vector3(), petak = [], jalan = [];
  adegan.background = new THREE.Color('#a9def2'); adegan.fog = new THREE.Fog('#a9def2', 70, 190);
  const matahari = new THREE.DirectionalLight('#fff0d4', 2.7), hemi = new THREE.HemisphereLight('#d8f2ff', '#c2b27a', 1.1); matahari.castShadow = true; matahari.shadow.mapSize.setScalar(K.hemat ? 1024 : 2048); matahari.shadow.normalBias = .08; Object.assign(matahari.shadow.camera, { left: -34, right: 34, top: 30, bottom: -30, near: 1, far: 120 }); adegan.add(matahari, matahari.target, hemi);
  let zum = 1, siap = false; const posisi = l => [((l - 1) % 10 - 4.5) * LX, -Math.floor((l - 1) / 10) * LZ];
  const susunTanah = () => {
    const b = [B(new THREE.PlaneGeometry(500, 500).rotateX(-PI / 2), '#8ad0e6', [0, -.6, -60])];
    K.TEMA.forEach((X, d) => {
      const z = -d * LZ; b.push(Q(X.rumput[0], LX * 10 + 14, 1, LZ, [0, -.5, z], undefined, 0), Q('#6B7788', LX * 10 + 14, .06, 2.6, [0, .02, z + 5.4], undefined, 0)); for (let i = -14; i < 15; i++) b.push(Q('#FFF3DC', 1.6, .02, .16, [i * 4.1, .06, z + 5.4], undefined, 0));
      const jenis = X.isi.filter(n => !['gedung', 'payung'].includes(n)), titik = jenis.map(() => []); for (let i = 0; i <= 10; i++) titik[i % jenis.length].push([(i - 5) * LX, 0, z - 3 - (i % 2) * 1.5, 0, .72]); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) titik[i % jenis.length].push([s * (LX * 5 + 3 + i * 1.2), 0, z - 5 + i * 3.6, 0, .8]);
      jenis.forEach((n, i) => titik[i].length && K.banyak(K.gabung(ISI[n](X)), K.bahanDua, titik[i], adegan));
    });
    const m = K.jala(b, adegan); m.castShadow = false;
    const mobil = [['#F2492F', 0, 1], ['#2F80E8', 0, -1], ['#FFC21F', 1, 1], ['#43B65E', 3, -1], ['#8765E6', 5, 1], ['#FF8E2B', 7, -1], ['#1FB3A6', 9, 1]];
    mobil.forEach(([w, d, arah], i) => { const g = new THREE.Group(); K.jala([Q(w, 2, .6, .95, [0, .62, 0], undefined, .12), Q('#D8F1FF', 1.1, .5, .85, [-.1, 1.1, 0], undefined, .1), Q(w, 1, .1, .88, [-.1, 1.38, 0], undefined, .04), ...[-.6, .6].flatMap(x => [-.45, .45].map(z => T('#2B3442', .27, .27, .2, [x, .3, z], [PI / 2, 0, 0], 14)))], g); g.position.set(i * 17 - 50, .05, -d * LZ + 5.4 + arah * .62); g.rotation.y = arah > 0 ? 0 : PI; g.userData = { arah, v: 2.6 + i % 3 * .7 }; adegan.add(g); jalan.push(g); });
  };
  const papan = () => K.gabung([T('#B9753F', .1, .12, 1.5, [0, .75, 0], undefined, 8), Q('#FFF3DC', 1.7, 1.1, .16, [0, 1.75, 0], undefined, .06), ...[0, 1, 2].map(i => Q(['#F2492F', '#FFC21F', '#2F80E8'][i], .36, .36, .12, [-.45 + i * .45, 1.72, .1], undefined, .03))]);
  const susun = bintang => {
    if (!siap) { susunTanah(); siap = true; const geo = papan(), dasar = new THREE.CircleGeometry(3.2, 30).rotateX(-PI / 2), bd = K.bahanDasar({ color: '#EBCB96', roughness: .95 }), ba = new THREE.MeshStandardMaterial({ color: '#4FB9E3', roughness: .15 });
      for (let l = 1; l <= 100; l++) { const [x, z] = posisi(l), g = new THREE.Group(), S0 = L.bangunan(l); g.position.set(x, 0, z); const t = new THREE.Mesh(dasar, S0.jenis === 'j' ? ba : bd); t.position.y = .03; t.scale.set(1.4, 1, 1); t.receiveShadow = true; const p = new THREE.Mesh(geo, K.bahanUmum); p.castShadow = true; p.position.z = 1; g.add(t, p); adegan.add(g); petak.push({ l, g, papan: p, S0, u: 1 }); } }
    petak.forEach(p => { if (bintang[p.l] === undefined || p.m) return; const S = p.S0, k = Math.min(1, 9 / (S.sisi * 2)); p.m = new THREE.Mesh(K.satukan(S.daftar, true), K.bahanSatu()); p.m.castShadow = p.m.receiveShadow = true; p.k = k; p.m.scale.setScalar(k); p.m.position.y = -S.bawah * k; p.g.add(p.m); p.papan.visible = false; });
  };
  const bidik = new THREE.Raycaster(), v = new THREE.Vector2();
  const batasi = () => { tuju.x = K.batas(tuju.x, -LX * 5, LX * 5); tuju.z = K.batas(tuju.z, -LZ * 9, -4 * zum); };
  return {
    adegan, kamera, petak,
    buka(bintang, level) { susun(bintang); const [x, z] = posisi(level); tuju.set(x, 0, z); batasi(); pusat.copy(tuju).add(new THREE.Vector3(-14, 0, -8)); zum = 1; const p = petak[level - 1]; if (p.m) p.u = -.6; },
    geser(dx, dy) { const k = 2 * Math.tan(kamera.fov * PI / 360) * kamera.position.distanceTo(pusat) / innerHeight; tuju.x -= dx * k; tuju.z -= dy * k * 1.55; batasi(); pusat.lerp(tuju, .6); },
    zum(f) { zum = K.batas(zum * f, .55, 2.6); batasi(); },
    sentuh(x, y) { v.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); bidik.setFromCamera(v, kamera); const h = bidik.intersectObjects(petak.map(p => p.g), true)[0]; if (!h) return null; const p = petak.find(p => p.g === h.object.parent); p.u = 0; return p; },
    langkah(dt, t) {
      pusat.lerp(tuju, 1 - Math.exp(-dt * 5)); const j = (innerHeight > innerWidth ? 62 : 44) * zum; kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); kamera.position.set(pusat.x + j * .12, j * .56, pusat.z + j * .82); kamera.lookAt(pusat.x, 1.5, pusat.z); adegan.fog.near = j * 1.4; adegan.fog.far = j * 4.2;
      matahari.position.set(pusat.x - 24, 42, pusat.z + 24); matahari.target.position.copy(pusat);
      jalan.forEach((g, i) => { g.position.x += g.userData.arah * g.userData.v * dt; if (Math.abs(g.position.x) > LX * 5 + 7) g.position.x *= -.999; g.position.y = .05 + Math.abs(Math.sin(t * 9 + i)) * .03; });
      petak.forEach(p => { if (p.u >= 1) return; p.u = Math.min(1, p.u + dt * 1.3); const u = Math.max(0, p.u), e = Math.sin(u * PI * 3) * (1 - u) * .22, m = p.m || p.papan, k = p.m ? p.k : 1, s = p.u < 0 ? .001 : p.u < .15 && p.lahir ? u / .15 : 1; m.scale.set(k * (1 - e * .5) * s, k * (1 + e) * s, k * (1 - e * .5) * s); });
    }
  };
};
