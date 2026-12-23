// Alur permainan, kendali, kamera, dan tampilan.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const BILANGAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima'];
  const MISI = [
    { teman: 'monyet', nama: 'Monyet', minta: { pisang: 3 } },
    { teman: 'gajah', nama: 'Gajah', minta: { semangka: 4 } },
    { teman: 'kura', nama: 'Kura-kura', minta: { mangga: 2, rambutan: 3 } }
  ];
  const kalimat = (m, angka) => Object.entries(m.minta).map(([b, n]) => `${angka ? n : BILANGAN[n]} ${b}`).join(' dan ');
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let render;
  try {
    render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  render.toneMapping = THREE.NeutralToneMapping;
  render.toneMappingExposure = 1.02;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(45, 1, .1, 320);
  K.buatDunia(adegan);
  const kancil = K.buatKancil();
  adegan.add(kancil.akar);

  // ---------- Teman, buah, bintang ----------
  MISI.forEach((m, i) => {
    const p = K.pulau[i], x = p.x + p.teman[0], z = p.z + p.teman[1];
    m.tokoh = K.buatTeman(m.teman); m.pos = V(x, K.tanah(x, z), z);
    m.tokoh.akar.position.copy(m.pos); m.tokoh.akar.scale.setScalar({ monyet: 1.2, gajah: 1.45, kura: 1.35 }[m.teman]); m.tokoh.akar.rotation.y = -Math.sign(p.teman[0]) * .3;
    adegan.add(m.tokoh.akar);
    K.halangan.push({ x, z, r: m.teman === 'monyet' ? .85 : 1.25 });
  });
  const buah = [], bintang = [];
  K.pulau.forEach((p, misi) => Object.entries(p.buah).forEach(([jenis, tempat]) => tempat.forEach(([dx, dz]) => {
    const g = new THREE.Group(), m = K.buatBuah(jenis), x = p.x + dx, z = p.z + dz;
    m.scale.setScalar(1.35); g.add(m); adegan.add(g);
    buah.push({ g, m, jenis, misi, asal: V(x, K.tanah(x, z) + .85, z), status: 'tanah', f: buah.length });
  })));
  const bahanBintang = new THREE.MeshStandardMaterial({ color: '#FFC629', roughness: .35, emissive: '#FFC629', emissiveIntensity: .4 });
  K.jamur.forEach(j => {
    const m = new THREE.Mesh(K.geoBintang, bahanBintang); m.castShadow = true; m.scale.setScalar(1.15); adegan.add(m);
    bintang.push({ m, asal: V(j.x, j.y + 3.9, j.z), ambil: false });
  });

  // Penunjuk arah dan lingkaran sasaran
  const garis = new THREE.Shape([[0, .55], [.42, .02], [.17, .02], [.17, -.42], [-.17, -.42], [-.17, .02], [-.42, .02]].map(p => new THREE.Vector2(...p)));
  const panah = new THREE.Mesh(new THREE.ExtrudeGeometry(garis, { depth: .12, bevelSize: .06, bevelThickness: .06, bevelSegments: 4 }).rotateX(Math.PI / 2), bahanBintang);
  const lingkar = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: .8, depthWrite: false }));
  adegan.add(panah, lingkar);

  // ---------- Partikel ----------
  const NP = 300, partikel = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .16), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NP), daftarP = [], bantu = new THREE.Object3D();
  partikel.frustumCulled = false; adegan.add(partikel);
  for (let i = 0; i < NP; i++) { daftarP.push({ u: 0, p: V(0, 0, 0), v: V(0, 0, 0), g: 0, s: 1, lama: 1 }); partikel.setColorAt(i, new THREE.Color('#fff')); }
  let iP = 0;
  const PESTA = ['#ff5a4d', '#ffc629', '#38c6b8', '#7d6bff', '#ff8fb3', '#fff6e0'];
  const pancar = (pos, n, warna, laju = 3, g = 6, lama = .8, s = 1) => {
    for (let i = 0; i < n; i++) {
      const o = daftarP[iP], a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), l = laju * (.5 + Math.random() * .6);
      o.p.copy(pos); o.v.set(Math.sin(b) * Math.cos(a) * l, Math.cos(b) * l + laju * .4, Math.sin(b) * Math.sin(a) * l);
      o.g = g; o.u = o.lama = lama * (.7 + Math.random() * .6); o.s = s;
      partikel.setColorAt(iP, new THREE.Color(warna[i % warna.length])); iP = (iP + 1) % NP;
    }
    partikel.instanceColor.needsUpdate = true;
  };
  const gerakPartikel = (dt, t) => {
    daftarP.forEach((o, i) => {
      if (o.u > 0) { o.u -= dt; o.v.y -= o.g * dt; o.v.multiplyScalar(1 - dt * 1.2); o.p.addScaledVector(o.v, dt); }
      bantu.position.copy(o.p); bantu.rotation.set(t * 5 + i, t * 4 + i * 2, i); bantu.scale.setScalar(o.u > 0 ? o.s * Math.min(1, o.u / o.lama * 2) : 0);
      bantu.updateMatrix(); partikel.setMatrixAt(i, bantu.matrix);
    });
    partikel.instanceMatrix.needsUpdate = true;
  };

  // ---------- Ikon: model 3D dipotret sekali saat mulai ----------
  const ikon = {};
  const potret = (nama, benda, tengah, jarak) => {
    const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 1, .1, 50), l = new THREE.DirectionalLight('#fff', 2.6);
    l.position.set(2, 4, 5); s.add(l, new THREE.HemisphereLight('#fff', '#d8b890', 2), benda);
    c.position.set(0, tengah + jarak * .1, jarak); c.lookAt(0, tengah, 0);
    render.render(s, c); ikon[nama] = render.domElement.toDataURL('image/png');
  };
  render.setPixelRatio(1); render.setSize(160, 160, false); render.setClearColor(0, 0);
  Object.keys(K.modelBuah).forEach(b => potret(b, K.buatBuah(b), .06, 2.3));
  MISI.forEach(m => {
    const t = K.buatTeman(m.teman), y = { monyet: 1.35, gajah: 1.2, kura: 1.1 }[m.teman];
    t.gerak(0, false); potret(m.teman, t.akar, y, { monyet: 3.8, gajah: 4.9, kura: 4.6 }[m.teman]);
  });

  // ---------- Tampilan ----------
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const kartu = (img, teks, slot) => {
    $('kartu-teman').src = ikon[img]; $('kartu-teks').textContent = teks;
    if (slot) $('slot').innerHTML = slot.map(b => `<img alt="${b}" src="${ikon[b]}">`).join('');
    $('kartu').classList.remove('baru'); void $('kartu').offsetWidth; $('kartu').classList.add('baru');
  };
  const isiSlot = () => {
    const punya = {};
    ikut.forEach(b => { punya[b.jenis] = (punya[b.jenis] || 0) + 1; });
    [...$('slot').children].forEach(e => { e.classList.toggle('isi', punya[e.alt]-- > 0); });
  };
  const angka = n => { const a = $('angka'); a.textContent = n; a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };

  // ---------- Keadaan ----------
  const AWAL = V(0, 0, 6.2);
  let layar = 'judul', misi = 0, aktif = false, ikut = [], t = 0, diam = 0, sibuk = false, tugas = [], jeda = 0, fokus = null, lamaMain = 0, geserTotal = 0;
  const P = { p: AWAL.clone(), v: V(0, 0, 0), arah: Math.PI, darat: true, tekanUdara: 0 };
  const jejak = [];
  const nanti = (d, f) => tugas.push({ s: t + d, f });
  const lengkap = () => ikut.length === Object.values(MISI[misi].minta).reduce((a, b) => a + b, 0);

  const ulang = () => {
    misi = 0; aktif = false; ikut = []; tugas = []; sibuk = false; fokus = null; diam = 0; lamaMain = 0; geserTotal = 0;
    P.p.copy(AWAL); P.p.y = K.lantai(P.p.x, P.p.z); P.v.set(0, 0, 0); P.arah = Math.PI; P.darat = true; jejak.length = 0;
    K.jembatan.forEach(j => { j.buka = 0; j.mulai = 0; });
    buah.forEach(b => { b.status = 'tanah'; b.g.visible = true; b.m.scale.setScalar(1.35); b.g.position.copy(b.asal); });
    bintang.forEach(b => { b.ambil = false; b.m.visible = true; });
    MISI.forEach(m => { m.senang = false; });
    $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(bintang.length);
    $('bintang').setAttribute('aria-label', 'Bintang bonus: 0 dari 3');
  };
  const mulaiMisi = i => {
    misi = i; aktif = true; diam = 0;
    const m = MISI[i];
    kartu(m.teman, `${m.nama} minta ${kalimat(m, true)}`, Object.entries(m.minta).flatMap(([b, n]) => Array(n).fill(b)));
    K.suara.ucap(`Halo Kancil! Aku ${m.nama}. Tolong ambilkan ${kalimat(m)}, ya!`);
  };
  const mainkan = () => {
    ulang(); layar = 'main';
    $('judul').classList.add('mati'); $('menang').classList.add('mati'); $('hud').classList.remove('mati');
    $('petunjuk').textContent = matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Jalan: tombol panah atau WASD. Lompat: spasi.' : 'Sentuh dan geser layar untuk berjalan';
    K.suara.mulai(); K.suara.main('klik'); mulaiMisi(0);
    document.activeElement?.blur();
  };
  const serahkan = () => {
    const m = MISI[misi], urut = Object.keys(m.minta); sibuk = true; P.v.set(0, 0, 0);
    ikut.sort((a, b) => urut.indexOf(a.jenis) - urut.indexOf(b.jenis));
    const bawa = ikut; ikut = [];
    bawa.forEach((b, i) => nanti(.35 + i * .95, () => {
      b.status = 'terbang'; b.u = 0; b.dari = b.g.position.clone(); b.ke = m.pos.clone().add(V(0, 1.6, .5));
      angka(i + 1); K.suara.main('hitung', i); K.suara.ucap(BILANGAN[i + 1]);
    }));
    const habis = .35 + bawa.length * .95 + .3;
    nanti(habis, () => {
      m.senang = true; K.suara.main('hore'); K.suara.ucap(`Hore! ${BILANGAN[bawa.length]} buah. Terima kasih, Kancil!`);
      kartu(m.teman, 'Hore! Terima kasih, Kancil!'); pancar(m.pos.clone().add(V(0, 2.4, 0)), 50, PESTA, 5, 6, 1.4);
    });
    if (misi < 2) {
      const j = K.jembatan[misi];
      nanti(habis + 2, () => { fokus = V(j.x, 1, (j.z1 + j.z2) / 2); });
      nanti(habis + 2.7, () => { j.mulai = 1; });
      nanti(habis + 5.2, () => { fokus = null; sibuk = false; aktif = false; misi++; $('slot').innerHTML = ''; kartu(MISI[misi].teman, `Lewati jembatan, ${MISI[misi].nama} menunggumu!`); K.suara.ucap('Jembatannya sudah jadi. Ayo menyeberang!'); });
    } else nanti(habis + 1.6, menang);
  };
  const menang = () => {
    $('angka').classList.remove('muncul');
    layar = 'menang'; sibuk = false; aktif = false;
    const n = bintang.filter(b => b.ambil).length, p = K.pulau[2];
    // Semua teman berkumpul untuk pesta
    MISI.forEach((m, i) => { m.senang = true; if (i < 2) { const x = p.x + (i ? 4.6 : -3.4), z = p.z - 2.6; m.tokoh.akar.position.set(x, K.tanah(x, z), z); } });
    P.p.set(p.x + 1.9, 0, p.z + .2); P.p.y = K.lantai(P.p.x, P.p.z); P.v.set(0, 0, 0); P.arah = 0; P.darat = true;
    $('hud').classList.add('mati'); $('menang').classList.remove('mati');
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-teks').textContent = n === 3 ? 'Semua bintang ketemu. Hebat!' : `Bintang: ${n} dari 3. Coba pantul di jamur merah!`;
    K.suara.main('hore'); K.suara.ucap('Hore! Semua kenyang. Kamu hebat!');
  };

  // ---------- Kendali ----------
  const tombol = new Set(), stik = { x: 0, y: 0, id: null, ax: 0, ay: 0 };
  const ARAH = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const lompat = () => { jeda = .16; };
  addEventListener('keydown', e => {
    if (layar !== 'main') return;
    if (ARAH[e.code]) { tombol.add(e.code); e.preventDefault(); }
    if (e.code === 'Space' && document.activeElement.tagName !== 'BUTTON') { if (!e.repeat) lompat(); e.preventDefault(); }
  });
  addEventListener('keyup', e => tombol.delete(e.code));
  const lepas = () => { stik.id = null; stik.x = stik.y = 0; $('stik').style.display = 'none'; };
  const kosongkan = () => { tombol.clear(); lepas(); };
  addEventListener('blur', kosongkan);
  $('layar').addEventListener('pointerdown', e => {
    if (layar !== 'main' || stik.id !== null) return;
    stik.id = e.pointerId; stik.ax = e.clientX; stik.ay = e.clientY; $('layar').setPointerCapture(e.pointerId);
    Object.assign($('stik').style, { display: 'block', left: e.clientX + 'px', top: e.clientY + 'px' }); $('stik').firstElementChild.style.translate = '0 0';
  });
  $('layar').addEventListener('pointermove', e => {
    if (e.pointerId !== stik.id) return;
    let dx = e.clientX - stik.ax, dy = e.clientY - stik.ay; const d = Math.hypot(dx, dy), m = 48;
    if (d > m) { dx *= m / d; dy *= m / d; }
    stik.x = d < 7 ? 0 : dx / m; stik.y = d < 7 ? 0 : dy / m;
    $('stik').firstElementChild.style.translate = `${dx}px ${dy}px`;
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => $('layar').addEventListener(n, e => { if (e.pointerId === stik.id) lepas(); }));
  $('lompat').addEventListener('pointerdown', e => { e.preventDefault(); lompat(); $('lompat').classList.add('tekan'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => $('lompat').addEventListener(n, () => $('lompat').classList.remove('tekan')));
  $('lompat').addEventListener('click', e => { if (e.detail === 0) lompat(); });
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#lompat')) e.preventDefault(); });
  $('main').addEventListener('click', mainkan);
  $('lagi').addEventListener('click', () => { MISI.forEach(m => m.tokoh.akar.position.copy(m.pos)); mainkan(); });
  const gambarSuara = () => { $('suara').classList.toggle('senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); };
  $('suara').addEventListener('click', () => { K.suara.ganti(); gambarSuara(); $('suara').blur(); });
  gambarSuara();

  // ---------- Langkah permainan ----------
  const bisa = (x, z, y) => {
    const l = K.lantai(x, z);
    return l > -.28 && l < y + .55; // tidak masuk laut, tidak menembus sisi jembatan
  };
  const gerakPemain = dt => {
    let ix = 0, iz = 0;
    if (layar === 'main' && !sibuk) {
      for (const k of tombol) { ix += ARAH[k][0]; iz += ARAH[k][1]; }
      ix += stik.x; iz += stik.y;
      const n = Math.hypot(ix, iz); if (n > 1) { ix /= n; iz /= n; }
    }
    const a = 1 - Math.exp(-dt * 11);
    P.v.x += (ix * 5.6 - P.v.x) * a; P.v.z += (iz * 5.6 - P.v.z) * a;
    let x = P.p.x + P.v.x * dt, z = P.p.z + P.v.z * dt;
    for (const h of K.halangan) {
      const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz), r = h.r + .38;
      if (d < r && d > .001) {
        // Didorong keluar, lalu dibantu menggelincir ke samping supaya anak tidak tersangkut
        const sisi = Math.sign(dx * P.v.z - dz * P.v.x) || 1, bantuan = P.v.x * dx + P.v.z * dz < 0 ? Math.hypot(P.v.x, P.v.z) * dt * .5 * sisi : 0;
        x = h.x + (dx / d) * r - (dz / d) * bantuan; z = h.z + (dz / d) * r + (dx / d) * bantuan;
      }
    }
    const lx = P.p.x, lz = P.p.z;
    if (bisa(x, z, P.p.y)) { P.p.x = x; P.p.z = z; }
    else if (bisa(x, P.p.z, P.p.y)) P.p.x = x;
    else if (bisa(P.p.x, z, P.p.y)) P.p.z = z;
    const geser = Math.hypot(P.p.x - lx, P.p.z - lz), laju = Math.hypot(P.v.x, P.v.z);
    geserTotal += geser; if (geserTotal > 4 && $('petunjuk').textContent) $('petunjuk').textContent = '';
    if (Math.hypot(ix, iz) > .15) { let d = Math.atan2(ix, iz) - P.arah; d = Math.atan2(Math.sin(d), Math.cos(d)); P.arah += d * (1 - Math.exp(-dt * 13)); }

    // Naik turun
    const lantai = K.lantai(P.p.x, P.p.z);
    jeda = Math.max(0, jeda - dt); P.tekanUdara = P.darat ? .1 : Math.max(0, P.tekanUdara - dt);
    if (jeda && P.tekanUdara && !sibuk && layar === 'main') { P.v.y = 8.2; P.darat = false; P.tekanUdara = jeda = 0; K.suara.main('lompat'); }
    if (!P.darat) {
      P.v.y -= 21 * dt; P.p.y += P.v.y * dt;
      if (P.p.y <= lantai && P.v.y <= 0) { P.p.y = lantai; P.v.y = 0; P.darat = true; pancar(P.p.clone().add(V(0, .1, 0)), 6, lantai < .05 ? ['#e8ffff'] : ['#f4dfb0'], 1.4, 4, .4, .8); }
    } else if (lantai < P.p.y - .35) P.darat = false; else P.p.y = lantai;
    if (layar === 'main') for (const j of K.jamur) if (P.v.y <= 0 && Math.hypot(P.p.x - j.x, P.p.z - j.z) < .85 && P.p.y < j.y + 1.05) {
      P.p.y = Math.max(P.p.y, j.y + .6); P.v.y = 11.8; P.darat = false; j.pegas = 1; K.suara.main('pantul'); pancar(V(j.x, j.y + 1, j.z), 10, ['#ffffff', '#ff8a7a'], 2.5, 5, .5);
    }
    if (P.darat && lantai < .02 && laju > 1.5 && Math.random() < dt * 14) pancar(V(P.p.x, .05, P.p.z), 2, ['#e8ffff'], 1.6, 6, .4, .7);

    kancil.akar.position.copy(P.p); kancil.akar.rotation.y = P.arah;
    kancil.gerak(t, { laju: geser > .001 ? laju : 0, udara: !P.darat, senang: layar === 'menang' });
    if (layar === 'menang') kancil.akar.position.y += Math.abs(Math.sin(t * 6.5 + 1)) * .5;
    if (!jejak.length || jejak[0].distanceTo(P.p) > .12) { jejak.unshift(P.p.clone()); if (jejak.length > 80) jejak.pop(); }
  };

  const gerakBuah = dt => {
    const m = MISI[misi], tengah = P.p.clone().add(V(0, .7, 0));
    for (const b of buah) {
      if (b.status === 'tanah') {
        b.g.position.set(b.asal.x, b.asal.y + Math.sin(t * 2.2 + b.f) * .12, b.asal.z); b.g.rotation.y = t * 1.1 + b.f;
        b.goyang = Math.max(0, (b.goyang || 0) - dt); b.m.rotation.z = Math.sin(b.goyang * 30) * b.goyang * .5;
        b.tahan = Math.max(0, (b.tahan || 0) - dt);
        const dekat = Math.hypot(b.asal.x - P.p.x, b.asal.z - P.p.z) < 1.15 && tengah.y < b.asal.y + 1.8;
        if (!dekat || !aktif || sibuk || b.misi !== misi || layar !== 'main') continue;
        const butuh = (m.minta[b.jenis] || 0) - ikut.filter(i => i.jenis === b.jenis).length;
        if (butuh > 0) {
          b.status = 'ikut'; ikut.push(b); diam = 0; isiSlot(); K.suara.main('ambil'); angka(ikut.length); K.suara.ucap(BILANGAN[ikut.length]);
          pancar(b.g.position, 16, ['#ffc629', '#fff6e0', '#ff8a5c'], 3.4);
          if (lengkap()) nanti(.9, () => { if (!sibuk && lengkap()) { $('kartu-teks').textContent = `Sudah lengkap! Antar ke ${m.nama}`; K.suara.ucap(`Sudah lengkap! Antar ke ${m.nama}.`); } });
        } else if (!b.tahan) {
          b.tahan = 3; b.goyang = .7; K.suara.main('keliru');
          const pesan = `Ini ${b.jenis}. ${m.nama} minta ${kalimat(m)}.`; $('kartu-teks').textContent = `Ini ${b.jenis}. ${m.nama} minta ${kalimat(m, true)}.`; K.suara.ucap(pesan);
        }
      } else if (b.status === 'ikut') {
        const i = ikut.indexOf(b), q = jejak[Math.min(jejak.length - 1, 8 + i * 6)] || P.p;
        b.g.position.lerp(V(q.x, q.y + .55 + Math.abs(Math.sin(t * 6 + i)) * .16, q.z), 1 - Math.exp(-dt * 9));
        b.g.rotation.y += dt * 2; b.m.rotation.z = 0; b.m.scale.setScalar(THREE.MathUtils.lerp(b.m.scale.x, .85, 1 - Math.exp(-dt * 6)));
      } else if (b.status === 'terbang') {
        b.u = Math.min(1, b.u + dt * 1.7);
        b.g.position.lerpVectors(b.dari, b.ke, b.u); b.g.position.y += Math.sin(b.u * Math.PI) * 1.8; b.g.rotation.y += dt * 8;
        if (b.u >= 1) { b.status = 'habis'; b.g.visible = false; pancar(b.ke, 12, ['#ffc629', '#fff'], 2.6); }
      }
    }
    bintang.forEach((b, i) => {
      if (b.ambil) return;
      b.m.position.copy(b.asal); b.m.position.y += Math.sin(t * 2 + i) * .1; b.m.rotation.y = t * 1.8;
      if (layar === 'main' && tengah.distanceTo(b.asal) < 1.25) {
        b.ambil = true; b.m.visible = false; K.suara.main('bintang'); pancar(b.asal, 26, ['#ffc629', '#fff6e0'], 4, 5, 1);
        const n = bintang.filter(c => c.ambil).length;
        $('bintang').children[n - 1].classList.add('isi'); $('bintang').setAttribute('aria-label', `Bintang bonus: ${n} dari 3`);
      }
    });
  };

  let sasaran = null;
  const gerakPenunjuk = () => {
    const tampil = layar === 'main' && !sibuk;
    let s = null, langsung = true;
    if (tampil && aktif) {
      if (lengkap()) s = MISI[misi].pos;
      else {
        langsung = diam > 2.5; // beri waktu anak mencari sendiri dulu
        const punya = j => ikut.filter(i => i.jenis === j).length;
        s = buah.filter(b => b.status === 'tanah' && b.misi === misi && (MISI[misi].minta[b.jenis] || 0) > punya(b.jenis)).map(b => b.asal).sort((a, b) => a.distanceTo(P.p) - b.distanceTo(P.p))[0];
      }
    } else if (tampil) {
      const j = K.jembatan[misi - 1];
      if (j) s = P.p.z > j.z1 + .5 ? V(j.x, 0, j.z1) : MISI[misi].pos;
    }
    sasaran = s;
    const jauh = s ? Math.hypot(s.x - P.p.x, s.z - P.p.z) : 0;
    panah.visible = !!s && langsung && jauh > 2.4;
    if (panah.visible) { panah.position.copy(P.p).add(V(0, 2.35 + Math.sin(t * 5) * .09, 0)); panah.rotation.y = Math.atan2(s.x - P.p.x, s.z - P.p.z); }
    lingkar.visible = tampil && aktif && lengkap();
    if (lingkar.visible) { lingkar.position.copy(MISI[misi].pos).add(V(0, .16, 0)); lingkar.scale.setScalar(2.3 + Math.sin(t * 4) * .2); }
  };

  const lihat = V(0, 1, 0), mata = V(0, 6, 16);
  const gerakKamera = (dt, langsung) => {
    const tegak = innerWidth / innerHeight < .8;
    let ke, dari;
    if (layar === 'judul') {
      const a = Math.sin(t * .22) * (tenang ? 0 : .22);
      const g = innerWidth >= 760 && innerWidth / innerHeight > 1.1 ? -1.5 : 0; // di layar lebar judul ada di kiri, Kancil di kanan
      ke = P.p.clone().add(V(g, tegak ? 1.1 : 1.25, 0)); dari = P.p.clone().add(V(g + Math.sin(a) * 6, 1.9, Math.cos(a) * (tegak ? 6.2 : 5.4)));
    } else if (layar === 'menang') {
      ke = P.p.clone().add(V(-1.4, tegak ? 1.2 : 1.7, -2.5)); dari = P.p.clone().add(V(-1.4 + Math.sin(t * .25) * 1.5, tegak ? 4 : 3.2, tegak ? 17 : 9.4));
    } else if (fokus) {
      ke = fokus; dari = fokus.clone().add(V(1, 6.5, 13));
    } else {
      const j = tegak ? 1.12 : 1;
      ke = P.p.clone().add(V(0, 1.1, -2.6)); ke.y = Math.min(ke.y, 3.4); dari = V(P.p.x, Math.min(P.p.y, 2.3) + 6.3 * j, P.p.z + 10.2 * j);
    }
    const a = langsung ? 1 : 1 - Math.exp(-dt * (fokus ? 2.4 : 5));
    lihat.lerp(ke, a); mata.lerp(dari, a); kamera.position.copy(mata); kamera.lookAt(lihat);
    K.langit.position.copy(mata);
    const s = K.matahari.target.position; s.set(Math.round(lihat.x * 2) / 2, 0, Math.round(lihat.z * 2) / 2 - 2); K.matahari.position.copy(s).add(V(-13, 24, 11));
  };

  let kembang = 0;
  const langkah = dt => {
    t += dt; diam += dt; K.waktu.value = t;
    if (layar === 'main') lamaMain += dt;
    const siap = tugas.filter(x => x.s <= t); tugas = tugas.filter(x => x.s > t); siap.forEach(x => x.f());
    K.jembatan.forEach(j => {
      if (!j.mulai || j.buka >= 1) return;
      const n = Math.floor(j.buka * j.papan.length); j.buka = Math.min(1, j.buka + dt / 1.7);
      if (Math.floor(j.buka * j.papan.length) > n) K.suara.main('papan', n);
    });
    gerakPemain(dt); gerakBuah(dt);
    MISI.forEach((m, i) => m.tokoh.gerak(t + i, m.senang && (layar === 'menang' || i === misi)));
    if (layar === 'main' && !sibuk) {
      const m = MISI[misi];
      if (!aktif && P.p.z < K.jembatan[misi - 1].z2 - .5) mulaiMisi(misi);
      else if (aktif && lengkap() && P.p.distanceTo(m.pos) < 3.3) serahkan();
    }
    if (layar === 'menang' && (kembang -= dt) < 0) {
      kembang = tenang ? 1.8 : .55; const p = K.pulau[2];
      pancar(V(p.x + (Math.random() - .5) * 13, 4.5 + Math.random() * 3.5, p.z - 5 - Math.random() * 4), 42, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 6, 3.5, 1.5, 1.5); K.suara.main('letus');
    }
    K.gerakDunia(dt, t); gerakPartikel(dt, t); gerakPenunjuk(); gerakKamera(dt);
  };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, 2);
  const ukur = () => {
    render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false);
    kamera.aspect = innerWidth / innerHeight; kamera.fov = kamera.aspect < .8 ? 58 : 45; kamera.updateProjectionMatrix();
  };
  addEventListener('resize', ukur);
  let akhir = 0, jumlah = 0, total = 0, henti = false;
  const bingkai = ms => {
    if (henti) return;
    requestAnimationFrame(bingkai);
    const nyata = (ms - akhir) / 1000; akhir = ms;
    if (nyata <= 0 || nyata > 1) return;
    langkah(Math.min(nyata, .05)); render.render(adegan, kamera);
    // Di perangkat lambat, resolusi diturunkan bertahap supaya tetap lancar
    total += nyata;
    if (++jumlah === 60) { if (total / 60 > 1 / 38 && mutu > .7) { mutu = Math.max(.7, mutu * .8); ukur(); } jumlah = total = 0; }
  };
  document.addEventListener('visibilitychange', () => { kosongkan(); if (document.hidden) K.suara.jeda(); else if (layar !== 'judul') K.suara.mulai(); });

  ulang(); P.arah = .25; ukur(); langkah(.016); gerakKamera(0, true);
  // Dipakai untuk pengujian otomatis: lihat README
  window.KANCIL = {
    langkah, gambar: () => render.render(adegan, kamera), berhenti: () => { henti = true; },
    status: () => ({ layar, misi, aktif, sibuk, lamaMain, x: P.p.x, y: P.p.y, z: P.p.z, darat: P.darat, ikut: ikut.map(b => b.jenis), bintang: bintang.filter(b => b.ambil).length,
      sasaran: sasaran && [sasaran.x, sasaran.z], buka: K.jembatan.map(j => j.buka), info: render.info.render })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
