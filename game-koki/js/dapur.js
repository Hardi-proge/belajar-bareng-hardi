// Alat dapur: meja, talenan, pisau, kompor, panci, wajan, mangkuk, cobek, gelas takar, panggangan, dan piring saji.
'use strict';
(() => {
  const { S, T, P, C, Q, N, G, datar, selang } = K.A, B = K.bagian, PI = Math.PI, H = PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const jala = (b, induk) => { const m = new THREE.Mesh(K.gabung(b.flat(3)), K.bahanMakanan()); m.castShadow = m.receiveShadow = true; induk?.add(m); return m; };
  K.jalaAlat = jala;

  K.buatMeja = () => {
    const g = new THREE.Group(), b = [], kayu = ['#D79A5C', '#DFA76B', '#CF9052', '#DBA164'];
    for (let i = 0; i < 9; i++) b.push(Q(kayu[i % 4], 17, .3, .98, [0, -.151, -2.05 + i], undefined, .035));
    b.push(Q('#B5733A', 17.2, .5, .22, [0, -.3, -2.6], undefined, .06)); for (const s of [-1, 1]) b.push(Q('#A5652F', .5, 1.4, .5, [s * 7.6, -.9, -1.9], undefined, .06));
    const m = jala(b, g); m.castShadow = false; return g;
  };
  K.buatTalenan = () => { const g = new THREE.Group(); jala([Q('#8ED3C7', 4.7, .2, 2.7, [0, .1, 0], undefined, .1), Q('#6FBCAF', 4.3, .02, .05, [0, .205, .9], undefined, 0), Q('#6FBCAF', 4.3, .02, .05, [0, .205, -.95], undefined, 0), Q('#8ED3C7', .9, .2, .8, [2.6, .1, 0], undefined, .09), C('#4E9E92', .2, .05, [2.72, .2, 0], [H, 0, 0])], g); return g; };
  K.buatPisau = () => { // mata pisau di bidang x = 0, gagangnya ke arah pemain
    const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-1.5, 0); s.lineTo(.9, 0); s.lineTo(.9, .72); s.lineTo(-1, .72); s.quadraticCurveTo(-1.45, .6, -1.5, 0);
    const bilah = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }).translate(0, 0, -.025).rotateY(-H), K.bahanAlat('#E8EEF4', .22, .35)); bilah.castShadow = true; g.add(bilah);
    jala([P('#F2492F', .15, .8, [0, .52, 1.45], [H, 0, 0]), ...[1.2, 1.6].map(z => S('#FFC629', [.13, .52, z], [.05, .06, .06], undefined, 8))], g); return g;
  };
  K.buatKompor = () => { // tungku kecil; api() mengatur besar apinya 0 sampai 3
    const g = new THREE.Group(); jala([G('#D9683C', [[.001, 0], [1.42, 0], [1.5, .06], [1.42, .3], [1.24, .34], [1.16, .2], [.001, .2]], undefined, 40), ...[0, 1, 2, 3, 4, 5].map(i => S('#F0A070', [Math.cos(i * PI / 3 + .5) * 1.45, .16, Math.sin(i * PI / 3 + .5) * 1.45], [.09, .06, .09], undefined, 8))], g);
    const nyala = new THREE.Group(), luar = K.gabung(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2; return new THREE.ConeGeometry(.12, .4, 7).toNonIndexed().translate(0, .2, 0).rotateX(.12).rotateY(H - a).translate(Math.cos(a) * 1.5, .2, Math.sin(a) * 1.5); }));
    const m1 = new THREE.Mesh(luar, new THREE.MeshBasicMaterial({ color: '#FF8A1F', transparent: true, opacity: .88 })), m2 = new THREE.Mesh(luar.clone().scale(.985, .6, .985).translate(0, .1, 0), new THREE.MeshBasicMaterial({ color: '#FFE066' })); nyala.add(m1, m2); g.add(nyala);
    g.api = (k, t) => { nyala.visible = k > .05; const s = .35 + k * .42; nyala.scale.set(1 + k * .03, s * (1 + Math.sin(t * 23) * .08), 1 + k * .03); nyala.rotation.y = Math.sin(t * 9) * .06; }; g.api(0, 0); return g;
  };

  // ---------- Wadah berisi: panci, wajan, mangkuk, cobek, gelas ----------
  // lebar(y) memberi jari-jari permukaan isi pada tinggi y
  const WADAH = {
    panci: { r: 1.38, y0: .16, y1: 1, kompor: true, lebar: () => 1.4, b: () => [G('#F2492F', [[.001, 0], [1.36, 0], [1.46, .1], [1.48, 1.16], [1.56, 1.22], [1.54, 1.28], [1.44, 1.24]], undefined, 48), G('#FFF1DA', [[.001, .08], [1.38, .09], [1.44, 1.24]], undefined, 48), C('#FFC629', 1.485, .035, [0, .92, 0], [H, 0, 0], PI * 2, 48), ...[-1, 1].map(s => C('#C2341F', .24, .085, [s * 1.62, .9, 0], [H, 0, 0], PI * 2, 18))] },
    wajan: { r: 1.42, y0: .1, y1: .5, kompor: true, lebar: y => .62 + Math.sqrt(Math.max(0, y)) * 1.35, b: () => [G('#39424F', [[.001, 0], [.7, .02], [1.25, .22], [1.72, .72], [1.78, .74], [1.75, .8], [1.68, .76]], undefined, 48), G('#4A5564', [[.001, .06], [.68, .08], [1.2, .28], [1.7, .78]], undefined, 48), P('#8A5A34', .13, 1.1, [2.35, .9, 0], [0, 0, H + .22])] },
    mangkuk: { r: 1.25, y0: .2, y1: .72, lebar: y => .75 + Math.sqrt(Math.max(0, y - .05)) * .92, b: () => [G('#FFF6E6', [[.001, .1], [.6, .08], [.66, 0], [.74, 0], [.8, .1], [1.3, .55], [1.56, 1.02], [1.62, 1.04], [1.58, 1.1], [1.5, 1.04], [1.2, .6], [.7, .18], [.001, .16]], undefined, 48), C('#2F80E8', 1.5, .035, [0, .86, 0], [H, 0, 0], PI * 2, 48), C('#2F80E8', 1.4, .02, [0, .72, 0], [H, 0, 0], PI * 2, 48)] },
    cobek: { r: 1.2, y0: .3, y1: .46, lebar: y => .5 + Math.sqrt(Math.max(0, y - .24)) * 1.5, b: () => [G((x, y, z) => Math.sin(x * 37 + z * 29 + y * 41) > .85 ? '#7C8590' : '#66707C', [[.001, 0], [.95, 0], [1.02, .12], [1.62, .5], [1.66, .6], [1.56, .64], [1.2, .42], [.6, .28], [.001, .24]], undefined, 44)] },
    gelas: { r: .72, y0: .1, y1: 1.45, kaca: true, lebar: y => .74 + y * .115, b: () => [] }
  };
  const kaca = () => K.bahanKaca ||= new THREE.MeshStandardMaterial({ color: '#E6F7FF', transparent: true, opacity: .26, roughness: .06, envMap: K.bahanMakanan().envMap, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false });
  const badanGelas = (r0, r1, t) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.LatheGeometry([[.001, .04], [r0 - .04, .04], [r1 - .05, t], [r1, t + .03], [r1 + .03, t], [r0 + .03, 0], [.001, 0]].map(p => new THREE.Vector2(...p)), 44), kaca()); m.renderOrder = 6; const bibir = new THREE.Mesh(new THREE.TorusGeometry(r1, .035, 8, 44).rotateX(H).translate(0, t, 0), K.bahanAlat('#F4FCFF', .1)); g.add(m, bibir); return g; };
  K.badanGelas = badanGelas;
  // Bahan yang dituang: warnanya tercampur ke isi wadah, bendanya tidak tinggal di dalam
  K.TUANG = { air: '#BFE6F5', santan: '#FFFBEF', susu: '#FFFFFF', sirup: '#F2557A', kecap: '#5A3018', teh: '#C8742C', gula: '#FFFDF5', garam: '#FFFFFF', tepung: '#FFFAEC', sagu: '#FBFBFF', beras: '#FFFDF2', ketan: '#FFFFFF', kacanghijau: '#8DB255', ketumbar: '#C99A52', wijen: '#F6E5BC', bumbu: '#E8962F', saus: '#A9652E', sambal: '#D9301C', cendol: '#6CCB55', kelapa: '#FFFFFF', bawanggoreng: '#A85E2E' };
  K.buatWadah = jenis => {
    const W = WADAH[jenis], akar = new THREE.Group(), badan = K.sendi(akar, 0, W.kompor ? .32 : 0, 0), kompor = W.kompor ? K.buatKompor() : null; if (kompor) akar.add(kompor); if (W.kaca) badan.add(badanGelas(.78, .98, 1.75)); else jala(W.b(), badan);
    const isi = K.sendi(badan, 0, 0, 0), cair = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-H), new THREE.MeshStandardMaterial({ color: '#fff', roughness: .28, envMap: K.bahanMakanan().envMap, envMapIntensity: .6 })); cair.receiveShadow = true; cair.visible = false; badan.add(cair);
    const badanCair = W.kaca ? new THREE.Mesh(new THREE.CylinderGeometry(1, .88, 1, 40, 1, true).translate(0, .5, 0), cair.material) : null; if (badanCair) { badanCair.visible = false; badan.add(badanCair); }
    const w = { jenis, akar, badan, r: W.r, kompor, isi, volume: 0, tampak: 0, warna: new THREE.Color('#ffffff'), tuju: new THREE.Color('#ffffff'), api: W.kompor ? 1.4 : 0, benda: [], sudut: 0, laju: 0 };
    w.tinggi = () => W.y0 + (W.y1 - W.y0) * Math.min(1, w.tampak); // tinggi permukaan isi, dari dasar wadah
    w.atas = () => badan.position.y + w.tinggi();
    w.tambah = (nama, potong) => { // mencampur bahan tuang, atau menaruh benda di dalam
      const c = K.TUANG[nama];
      if (c) { const k = w.volume ? .5 : 1; w.tuju.lerp(new THREE.Color(c), k); if (!w.volume) w.warna.copy(w.tuju); w.volume = Math.min(1, w.volume + (w.volume ? .16 : .42)); return null; }
      const m = K.buatMakanan(nama, potong), n = w.benda.length, a = n * 2.4 + .7, r = W.r * (n ? .5 : .12), s = (W.kaca ? .58 : .82) * (w.benda.length > 5 ? .8 : 1); if (w.volume) w.volume = Math.min(1, w.volume + .07);
      const lap = Math.floor(n / 6); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.rotation.y = a * 1.7; m.scale.setScalar(s); m.userData.lap = lap * .22 + (W.kaca ? n * .12 : 0); m.userData.y = 2.4; m.userData.s = s; isi.add(m); w.benda.push(m); return m;
    };
    w.gerak = (dt, t) => {
      w.tampak += (w.volume - w.tampak) * Math.min(1, dt * 4); w.warna.lerp(w.tuju, Math.min(1, dt * 3)); cair.material.color.copy(w.warna); const y = w.tinggi(), ada = w.tampak > .02; cair.visible = ada; cair.position.y = y; cair.scale.setScalar(W.lebar(y)); if (badanCair) { badanCair.visible = ada; badanCair.position.y = .06; badanCair.scale.set(W.lebar(y), y - .06, W.lebar(y)); }
      w.laju *= 1 - Math.min(1, dt * 1.6); w.sudut += w.laju * dt; isi.rotation.y = w.sudut;
      w.benda.forEach((m, i) => { const u = m.userData, dasar = (ada ? y - .3 * u.s + Math.sin(t * 2.2 + i * 1.7) * .03 : W.y0 - .02) + u.lap; u.y += (0 - u.y) * Math.min(1, dt * 9); m.position.y = dasar + u.y; m.rotation.x = ada ? Math.sin(t * 1.6 + i) * .09 : 0; });
      kompor?.api(w.api, t);
    };
    return w;
  };
  K.buatSendok = () => { const g = new THREE.Group(); jala([S('#C98A4B', [0, .12, 0], [.36, .13, .3]), P('#D9A062', .085, 2.3, [0, 1.3, 0]), S('#F2492F', [0, 2.5, 0], [.12, .16, .12], undefined, 10)], g); return g; };
  K.buatUlekan = () => { const g = new THREE.Group(); jala([G('#59636F', [[.001, 0], [.3, .03], [.42, .16], [.4, .34], [.2, .7], [.17, 1.2], [.24, 1.42], [.2, 1.56], [.001, 1.6]], undefined, 24)], g); return g; };
  K.buatTeko = (warna, pita) => { // poros di mulutnya, supaya miring dengan rapi
    const g = new THREE.Group(); jala([G((x, y) => y > -.05 && y < .16 ? pita : '#FFF6E6', [[.001, -.7], [.5, -.7], [.62, -.5], [.6, .1], [.46, .42], [.5, .5], [.44, .5], [.001, .3]], [.85, -.1, 0], 30), T(warna, .42, .42, .04, [.85, .28, 0], undefined, 26), B(datar([[0, 0], [.46, -.3], [.46, .1]], .28, .03), '#FFF6E6', [-.02, .32, 0]), C(pita, .3, .075, [1.52, -.05, 0], undefined, PI * 2, 20)], g); return g;
  };
  // Tulisan kecil di gelas takar
  K.buatTulisan = (teks, tinggi = .42, warna = '#12404a', alas = '#fff6e0') => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = alas; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = warna; x.font = `800 ${teks.length > 1 ? 58 : 82}px Grandstander, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(teks, 64, 72);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, depthTest: false })); m.scale.setScalar(tinggi); m.renderOrder = 9; return m;
  };
  K.buatPanggangan = () => { // arang menyala di dalam kotak, kisi besi di atasnya
    const g = new THREE.Group(), q = []; for (let i = 0; i < 26; i++) q.push(S('#ffffff', [-1.7 + (i % 9) * .42 + (i % 2) * .1, .3, -.7 + Math.floor(i / 9) * .65], [.24, .14, .2], [i, i * 2, 0], 7)); jala([Q('#5A4338', 4.3, .5, 2.5, [0, .25, 0], undefined, .08), Q('#2B211E', 3.9, .04, 2.1, [0, .5, 0], undefined, 0), ...[-1.9, 1.9].flatMap(x => [Q('#3B4A66', .16, .3, 2.5, [x * 1.08, .62, 0], undefined, .04)])], g);
    const arang = new THREE.Mesh(K.gabung(q).translate(0, .18, 0), new THREE.MeshStandardMaterial({ color: '#3A2A26', emissive: '#FF4A0F', emissiveIntensity: .4, roughness: .9 })); g.add(arang);
    const kisi = new THREE.Mesh(K.gabung([...Array.from({ length: 9 }, (_, i) => T('#ffffff', .035, .035, 4.2, [0, .8, -1 + i * .25], [0, 0, H], 6)), ...[-1.3, 0, 1.3].map(x => T('#ffffff', .035, .035, 2.3, [x, .77, 0], [H, 0, 0], 6))]), K.bahanAlat('#8E99A6', .3, .6)); kisi.castShadow = true; g.add(kisi);
    g.panas = (k, t) => { arang.material.emissiveIntensity = .35 + k * 1.5 * (.8 + .2 * Math.sin(t * 7)); }; return g;
  };
  K.buatKipas = () => { // kipas anyaman bambu
    const g = new THREE.Group(), b = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = i * .2, y = j * .2 + .1; if (Math.hypot(x / .95, (y - .1) / .92) < 1) b.push(Q((i + j) % 2 ? '#E9BE6C' : '#FBE3A8', .2, .2, (i + j) % 2 ? .05 : .07, [x, y, 0], undefined, 0)); }
    jala([b, C('#C2341F', .93, .05, [0, .1, 0], undefined, PI * 2, 30), P('#A5652F', .08, 1.3, [0, -1.15, .02])], g); return g;
  };
  K.buatTatakan = () => { const m = new THREE.Mesh(K._tatakan ||= K.gabung([G('#FFF6E6', [[.001, .03], [.5, .03], [.66, .1], [.7, .1], [.68, .06], [.5, 0], [.001, 0]], undefined, 32), C('#8FD0C8', .6, .018, [0, .085, 0], [H, 0, 0], PI * 2, 32)]), K.bahanMakanan()); m.receiveShadow = m.castShadow = true; return m; };
  K.buatCincin = (r, tebal = .05, warna = '#FFC629') => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tebal, 8, 48).rotateX(H), new THREE.MeshBasicMaterial({ color: warna, toneMapped: false, transparent: true })); m.renderOrder = 4; return m; };

  // ---------- Piring saji ----------
  const SAJI = {
    piring: () => [G('#FFFDF7', [[.001, .06], [1.1, .06], [1.62, .22], [1.8, .24], [1.78, .19], [1.1, 0], [.001, 0]], undefined, 56), C('#F2553D', 1.66, .028, [0, .235, 0], [H, 0, 0], PI * 2, 56), C('#1FB3A6', 1.52, .018, [0, .2, 0], [H, 0, 0], PI * 2, 56)],
    daun: () => { const g = new THREE.SphereGeometry(1, 40, 12), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) * .03 + Math.pow(Math.hypot(a.getX(i), a.getZ(i)), 4) * .12); g.computeVertexNormals(); return [G('#C98A4B', [[.001, .04], [1.7, .04], [1.86, .12], [1.86, .02], [1.7, 0], [.001, 0]], undefined, 48), B(g, (x, y, z) => Math.abs(z) < .03 ? '#B8E08A' : Math.abs(Math.sin((x - Math.abs(z) * .5) * 16)) < .18 ? '#6CBF58' : '#4DA944', [0, .1, 0], undefined, [1.86, 1, 1.42])]; },
    tampah: () => [G('#E3B870', [[.001, .05], [1.85, .05], [2, .26], [2.08, .26], [2.05, .1], [1.9, 0], [.001, 0]], undefined, 56), ...[.5, .95, 1.4, 1.8].map(r => C('#CB9950', r, .02, [0, .06, 0], [H, 0, 0], PI * 2, 48)), T('#4DA944', 1.55, 1.55, .02, [0, .07, 0], undefined, 40)],
    mangkuk: () => [G('#FFFDF7', [[.001, .1], [.7, .08], [.76, 0], [.86, 0], [.92, .1], [1.45, .42], [1.7, .82], [1.76, .84], [1.72, .9], [1.63, .84], [1.36, .48], [.8, .18], [.001, .16]], undefined, 56), C('#F2553D', 1.67, .03, [0, .74, 0], [H, 0, 0], PI * 2, 56)]
  };
  // Letak tiap makanan di piring: [x, y, z, besar]
  const lingkar = (n, r, y, s, mulai = H) => Array.from({ length: n }, (_, i) => { const a = mulai + i / n * PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r * .92, s]; });
  K.letakSaji = (wadah, isi) => {
    const n = isi.length; if (wadah === 'tampah') return [[0, .08, -.1, 2.1], ...lingkar(n - 1, 1.38, .08, .82)];
    if (wadah === 'gelas') return n === 1 ? [[0, 1.42, 0, .85]] : lingkar(n, .34, 1.42, .7, 0);
    const y = wadah === 'mangkuk' ? .5 : wadah === 'daun' ? .12 : .08, k = wadah === 'mangkuk' ? .88 : 1;
    return n === 1 ? [[0, y, 0, 1.7 * k]] : n === 2 ? [[-.68 * k, y, 0, 1.2 * k], [.68 * k, y, .05, 1.2 * k]] : n === 3 ? [[-.68 * k, y, -.25, 1.15 * k], [.68 * k, y, -.3, 1.1 * k], [.02, y, .68 * k, 1.05 * k]] : [[-.68 * k, y, -.5 * k, 1.08 * k], [.68 * k, y, -.52 * k, 1.02 * k], [-.62 * k, y, .66 * k, .98 * k], [.66 * k, y, .62 * k, .98 * k]];
  };
  K.buatSaji = (wadah, kuah) => {
    const g = new THREE.Group(); if (wadah === 'gelas') { g.add(badanGelas(.72, .95, 1.9)); const m = new THREE.Mesh(new THREE.CylinderGeometry(.89, .69, 1.55, 40).translate(0, .83, 0), new THREE.MeshStandardMaterial({ color: kuah, roughness: .25 })); g.add(m); jala([P('#F2553D', .05, 1.6, [.45, 1.75, -.3], [-.12, 0, -.2])], g); return g; }
    jala(SAJI[wadah](), g); if (kuah) { const m = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48).rotateX(-H), new THREE.MeshStandardMaterial({ color: kuah, roughness: .22, envMap: K.bahanMakanan().envMap, envMapIntensity: .7 })); m.position.y = .62; m.receiveShadow = true; g.add(m); } return g;
  };
  const MATANG = { telurrebus: 'telurbelah', daging: 'rendang', ayam: 'ayamrebus' }, sajiNama = b => MATANG[b] || b; // bahan mentah tampil matang di piring
  K.namaSaji = sajiNama;
  // Masakan yang sudah jadi, lengkap dengan isinya
  K.buatHidangan = saji => { const g = K.buatSaji(saji.wadah, saji.kuah); g.isi = saji.isi.map((o, i) => { const m = K.buatMakanan(sajiNama(o.b), o.potong && sajiNama(o.b) === o.b), [x, y, z, s] = K.letakSaji(saji.wadah, saji.isi)[i]; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = i * .9 - .4; g.add(m); return m; }); return g; };
})();
