// Alur permainan, kendali, kamera, dan tampilan.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const BILANGAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
  let MISI = []; // permintaan di level ini, satu per pulau (disusun di level.js)
  const kalimat = (m, angka) => Object.entries(m.minta).map(([b, n]) => `${angka ? n : BILANGAN[n]} ${b}`).join(' dan ');
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let render;
  try {
    render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping;
  render.toneMappingExposure = 1.02;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(45, 1, .1, 320);
  K.buatDunia(adegan);
  const isiLevel = new THREE.Group(); // buah, peti, dan bintang milik level ini
  adegan.add(isiLevel);
  const kancil = K.buatKancil();
  adegan.add(kancil.akar);

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {} };
  try { const d = JSON.parse(localStorage.getItem('kancil-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(K.JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, K.JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('kancil-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  // Level pertama tiap dunia selalu terbuka, supaya anak yang lebih besar bisa mulai dari yang sesuai
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined;

  // ---------- Teman, buah, peti, bintang ----------
  const TOKOH = {}, UKURAN = { monyet: 1.2, gajah: 1.45, kura: 1.35 };
  for (const jenis of Object.keys(UKURAN)) { const t = TOKOH[jenis] = K.buatTeman(jenis); t.akar.scale.setScalar(UKURAN[jenis]); adegan.add(t.akar); }
  const bahanBintang = K.bahanDasar({ color: '#FFC629', roughness: .35, emissive: '#FFC629', emissiveIntensity: .4 });
  const geoPeti = K.gabung([K.bagian(new THREE.BoxGeometry(1.1, .72, .9), '#c58448', [0, .4, 0]),
    ...[.14, .4, .66].map(y => K.bagian(new THREE.BoxGeometry(1.2, .19, 1), '#e2aa68', [0, y, 0])),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => K.bagian(new THREE.BoxGeometry(.14, .84, .14), '#9c6335', [x * .56, .42, z * .46]))]);
  let buah = [], bintang = [], peti = [], level = 1;

  // Papan angka di atas peti; selalu menghadap kamera
  const gambarAngka = (kanvas, n) => {
    const c = kanvas.getContext('2d'); c.clearRect(0, 0, 256, 200);
    c.fillStyle = '#12404A'; c.beginPath(); c.roundRect(4, 4, 248, 192, 60); c.fill();
    c.fillStyle = '#FFF6E0'; c.beginPath(); c.roundRect(16, 16, 224, 168, 48); c.fill();
    c.fillStyle = '#12404A'; c.font = '800 128px Grandstander, "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 128, 110);
  };
  const buatPeti = (misi, x, z) => {
    const g = new THREE.Group(), m = new THREE.Mesh(geoPeti, K.bahanUmum), kanvas = document.createElement('canvas'); kanvas.width = 256; kanvas.height = 200;
    m.castShadow = m.receiveShadow = true;
    const isi = K.buatBuah(MISI[misi].hadiah); isi.scale.setScalar(1.05); isi.position.y = .95;
    const tekstur = new THREE.CanvasTexture(kanvas); tekstur.colorSpace = THREE.SRGBColorSpace;
    const papan = new THREE.Sprite(new THREE.SpriteMaterial({ map: tekstur, toneMapped: false, fog: false })); papan.scale.set(1.75, 1.37, 1); papan.position.y = 2.15;
    g.add(m, isi, papan); g.position.set(x, K.tanah(x, z), z); g.visible = false; isiLevel.add(g);
    return { g, kanvas, tekstur, misi, x, z, angka: null, u: 0, goyang: 0, aktif: false };
  };

  const muatLevel = l => {
    level = l; K.susunLevel(l); K.buatLevel(adegan); MISI = K.misi;
    peti.forEach(p => { p.tekstur.dispose(); p.g.children[2].material.dispose(); });
    isiLevel.clear(); buah = []; bintang = []; peti = [];
    K.pulau.forEach((p, misi) => {
      for (const [jenis, tempat] of Object.entries(p.buah)) for (const [dx, dz] of tempat) {
        const g = new THREE.Group(), m = K.buatBuah(jenis), x = p.x + dx, z = p.z + dz;
        g.add(m); isiLevel.add(g);
        buah.push({ g, m, jenis, misi, asal: V(x, K.tanah(x, z) + .85, z), status: 'tanah', f: buah.length });
      }
      p.peti.forEach(([dx, dz]) => peti.push(buatPeti(misi, p.x + dx, p.z + dz)));
      const m = MISI[misi], x = p.x + p.teman[0], z = p.z + p.teman[1];
      m.tokoh = TOKOH[m.teman]; m.pos = V(x, K.tanah(x, z), z);
      K.halangan.push({ x, z, r: m.r });
    });
    K.jamur.forEach(j => {
      const m = new THREE.Mesh(K.geoBintang, bahanBintang); m.castShadow = true; m.scale.setScalar(1.15); isiLevel.add(m);
      bintang.push({ m, asal: V(j.x, j.y + 3.9, j.z), ambil: false });
    });
  };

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
    partikel.visible = daftarP.some(o => o.u > 0); if (!partikel.visible) return;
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
  render.setPixelRatio(1); render.setSize(224, 224, false); render.setClearColor(0, 0);
  Object.keys(K.modelBuah).forEach(b => potret(b, K.buatBuah(b), .06, 2.3));
  for (const [jenis, y, jarak] of [['monyet', 1.35, 3.8], ['gajah', 1.2, 4.9], ['kura', 1.1, 4.6]]) { const t = K.buatTeman(jenis); t.gerak(0, false); potret(jenis, t.akar, y, jarak); }
  { const k = K.buatKancil(); k.gerak(1, {}); k.akar.rotation.y = .5; potret('kancil', k.akar, .95, 3.9); }

  // ---------- Tampilan ----------
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const kartu = (img, teks, slot) => {
    $('kartu-teman').src = ikon[img]; $('kartu-teks').textContent = teks;
    $('soal').textContent = ''; $('bantu').innerHTML = '';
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
  const AWAL = V(0, 0, 0);
  let layar = 'judul', misi = 0, aktif = false, ikut = [], t = 0, diam = 0, sibuk = false, tugas = [], jeda = 0, fokus = null, lamaMain = 0, geserTotal = 0;
  const P = { p: AWAL.clone(), v: V(0, 0, 0), arah: Math.PI, darat: true, tekanUdara: 0 };
  const jejak = [];
  const nanti = (d, f) => tugas.push({ s: t + d, f });
  const lengkap = () => ikut.length === Object.values(MISI[misi].minta).reduce((a, b) => a + b, 0);

  const ulang = l => {
    muatLevel(l); AWAL.z = K.pulau[0].r * .52;
    misi = 0; aktif = false; ikut = []; tugas = []; sibuk = false; fokus = null; diam = 0; lamaMain = 0; geserTotal = 0;
    P.p.copy(AWAL); P.p.y = K.lantai(P.p.x, P.p.z); P.v.set(0, 0, 0); P.arah = Math.PI; P.darat = true; jejak.length = 0;
    buah.forEach(b => { b.m.scale.setScalar(1.35); b.g.position.copy(b.asal); });
    for (const t of Object.values(TOKOH)) t.akar.visible = false;
    MISI.forEach((m, i) => { m.senang = false; m.nomor = 0; m.tokoh.akar.visible = true; m.tokoh.akar.position.copy(m.pos); m.tokoh.akar.rotation.y = -Math.sign(K.pulau[i].teman[0]) * .3; });
    $('level').textContent = `Level ${l}`;
    $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(bintang.length);
    $('bintang').setAttribute('aria-label', 'Bintang bonus: 0 dari 3');
  };
  // Menampilkan satu pertanyaan: tiga peti berangka muncul di tempat yang tidak terlalu dekat dengan Kancil
  const tanya = () => {
    const m = MISI[misi], s = m.soal[m.nomor], punya = peti.filter(p => p.misi === misi);
    peti.forEach(p => { p.aktif = false; });
    const urut = punya.map(p => ({ p, d: Math.hypot(p.x - P.p.x, p.z - P.p.z) })).sort((a, b) => a.d - b.d).map(q => q.p), dipakai = urut.slice(urut.length - 4).filter((_, i) => i !== (m.nomor + level) % 3).slice(0, 3);
    dipakai.forEach((p, i) => { p.angka = s.pilihan[i]; gambarAngka(p.kanvas, p.angka); p.tekstur.needsUpdate = true; p.aktif = true; p.u = 0; p.g.visible = true; });
    $('kartu-teks').textContent = `${m.nama} bertanya:`; $('soal').textContent = s.teks.replace(' - ', ' \u2212 ');
    const b = s.bantu; $('bantu').innerHTML = b ? '<i></i>'.repeat(b.a) + (b.b ? '<b></b>' + '<i class="dua"></i>'.repeat(b.b) : '') + '<i class="hilang"></i>'.repeat(b.hilang || 0) : '';
    diam = 0; K.suara.ucap(s.ucap);
  };
  const mulaiMisi = i => {
    misi = i; aktif = true; diam = 0;
    const m = MISI[i], slot = Object.entries(m.minta).flatMap(([b, n]) => Array(n).fill(b));
    if (m.soal) { kartu(m.teman, '', slot); tanya(); if (!m.nomor) K.suara.ucap(`Halo Kancil! Bantu aku menjawab, ya. ${m.soal[0].ucap}`); return; }
    kartu(m.teman, `${m.nama} minta ${kalimat(m, true)}`, slot);
    K.suara.ucap(`Halo Kancil! Aku ${m.nama}. Tolong ambilkan ${kalimat(m)}, ya!`);
  };
  // Di HP: layar penuh dan mendatar. iPhone tidak mengizinkan kunci arah, jadi di sana muncul ajakan memutar HP.
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('petunjuk').textContent = ''; $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const mainkan = l => {
    kemajuan.terakhir = l; simpan();
    ulang(l); layar = 'main'; gerakKamera(0, true); kosongkan(); render.compile(adegan, kamera);
    ['judul', 'menang', 'peta', 'layar-jeda'].forEach(i => $(i).classList.add('mati')); $('hud').classList.remove('mati');
    $('petunjuk').textContent = l > 3 ? '' : matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Jalan: tombol panah atau WASD. Lompat: spasi.' : 'Sentuh dan geser layar untuk berjalan';
    K.suara.mulai(); K.suara.main('klik'); mulaiMisi(0);
    document.activeElement?.blur();
  };

  // ---------- Layar pilih level ----------
  let sebelum = 'judul'; // layar yang ditinggalkan saat peta level atau buku dibuka
  const bukaLembar = id => { sebelum = layar; layar = id; kosongkan(); ['judul', 'menang', 'hud', 'layar-jeda'].forEach(i => $(i).classList.add('mati')); $(id).classList.remove('mati'); };
  const tutupLembar = () => { $(layar).classList.add('mati'); layar = sebelum; $({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]).classList.remove('mati'); K.suara.ucap(''); };
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((t, d) => `<section class="${t.malam ? 'malam' : ''}" style="--atas-dunia:${t.langit[0]};--rumput:${t.rumput[0]}"><h3>${t.nama}</h3><p>${t.belajar}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };

  // ---------- Buku hewan dan buah ----------
  const jelaskan = id => { const k = K.KAMUS[id]; K.suara.siap(); K.suara.main('klik'); K.suara.ucap(`${k.nama}. ${k.fakta.join(' ')}`); };
  const bukaBuku = () => {
    bukaLembar('kamus');
    $('kamus-isi').innerHTML = [['hewan', 'Hewan'], ['buah', 'Buah']].map(([jenis, judul]) => `<section><h3>${judul}</h3><div>${Object.entries(K.KAMUS).filter(([, k]) => k.jenis === jenis).map(([id, k]) =>
      `<article><div><img src="${ikon[id]}" alt="Gambar ${k.nama}">${K.suara.adaUcapan ? `<button data-id="${id}" aria-label="Bacakan ${k.nama}">Bacakan</button>` : ''}</div><div style="display:block"><h4>${k.nama}</h4>${k.fakta.map(f => `<p>${f}</p>`).join('')}</div></article>`).join('')}</div></section>`).join('');
    $('kamus-isi').scrollTop = 0;
  };

  // ---------- Jeda ----------
  const jedakan = () => {
    if (layar !== 'main') return;
    layar = 'jeda'; kosongkan(); $('hud').classList.add('mati'); $('layar-jeda').classList.remove('mati');
    $('jeda-teks').textContent = `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`;
    K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; $('layar-jeda').classList.add('mati'); $('hud').classList.remove('mati'); K.suara.mulai(); document.activeElement?.blur(); };

  const serahkan = () => {
    const m = MISI[misi], urut = Object.keys(m.minta); sibuk = true; P.v.set(0, 0, 0);
    ikut.sort((a, b) => urut.indexOf(a.jenis) - urut.indexOf(b.jenis));
    const bawa = ikut, selang = Math.min(.95, 5.5 / bawa.length); ikut = [];
    bawa.forEach((b, i) => nanti(.35 + i * selang, () => {
      b.status = 'terbang'; b.u = 0; b.dari = b.g.position.clone(); b.ke = m.pos.clone().add(V(0, 1.6, .5));
      angka(i + 1); K.suara.main('hitung', i); K.suara.ucap(BILANGAN[i + 1]);
    }));
    const habis = .35 + bawa.length * selang + .3;
    nanti(habis, () => {
      m.senang = true; K.suara.main('hore'); K.suara.ucap(`Hore! ${BILANGAN[bawa.length]} buah. Terima kasih, Kancil!`);
      kartu(m.teman, 'Hore! Terima kasih, Kancil!'); pancar(m.pos.clone().add(V(0, 2.4, 0)), 50, PESTA, 5, 6, 1.4);
    });
    if (misi < MISI.length - 1) {
      const j = K.jembatan[misi];
      nanti(habis + 2, () => { fokus = V(j.x, 1, (j.z1 + j.z2) / 2); });
      nanti(habis + 2.7, () => { j.mulai = 1; });
      nanti(habis + 5.2, () => { fokus = null; sibuk = false; aktif = false; misi++; $('slot').innerHTML = ''; kartu(MISI[misi].teman, `Lewati jembatan, ${MISI[misi].nama} menunggumu!`); K.suara.ucap('Jembatannya sudah jadi. Ayo menyeberang!'); });
    } else nanti(habis + 1.6, menang);
  };
  const menang = () => {
    $('angka').classList.remove('muncul');
    layar = 'menang'; sibuk = false; aktif = false;
    const n = bintang.filter(b => b.ambil).length, p = K.pulau.at(-1), tamat = level === K.JUMLAH_LEVEL;
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(K.JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(K.JUMLAH_LEVEL, level + 1); simpan();
    // Semua teman berkumpul untuk pesta
    peti.forEach(q => { q.g.visible = false; }); buah.forEach(b => { if (b.misi === K.pulau.length - 1) b.g.visible = false; });
    ['monyet', 'kura', 'gajah'].forEach((j, i) => { const x = p.x + K.PESTA[i][0], z = p.z + K.PESTA[i][1]; TOKOH[j].akar.visible = true; TOKOH[j].akar.position.set(x, K.tanah(x, z), z); TOKOH[j].akar.rotation.y = 0; });
    P.p.set(p.x + K.PESTA[3][0], 0, p.z + K.PESTA[3][1]); P.p.y = K.lantai(P.p.x, P.p.z); P.v.set(0, 0, 0); P.arah = 0; P.darat = true;
    $('hud').classList.add('mati'); $('menang').classList.remove('mati');
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = tamat ? 'Hebat, 100 level tamat!' : `Level ${level} selesai!`; $('lanjut-teks').textContent = tamat ? 'Main dari awal' : `Level ${level + 1}`;
    $('menang-teks').textContent = n === 3 ? 'Semua bintang ketemu. Hebat!' : `Bintang: ${n} dari 3. Coba pantul di jamur merah!`;
    // Satu pengetahuan singkat tentang hewan atau buah di level ini, bergantian tiap level
    const tokohLevel = ['kancil', ...MISI.map(m => m.teman)], buahLevel = [...new Set(MISI.flatMap(m => Object.keys(m.minta)))];
    const id = level % 2 ? tokohLevel[(level >> 1) % tokohLevel.length] : buahLevel[(level >> 1) % buahLevel.length], k = K.KAMUS[id], f = k.fakta[Math.floor(level / 2 + level / 10) % 3];
    $('fakta').querySelector('img').src = ikon[id]; $('fakta').querySelector('b').textContent = `Tahukah kamu? ${k.nama}`; $('fakta').querySelector('span span').textContent = f;
    K.suara.main('hore'); K.suara.ucap(`Hore! Level ${level} selesai. Tahukah kamu? ${f}`);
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
    let dx = e.clientX - stik.ax, dy = e.clientY - stik.ay; const d = Math.hypot(dx, dy), m = K.hemat ? 58 : 48;
    if (d > m) { dx *= m / d; dy *= m / d; }
    stik.x = d < 7 ? 0 : dx / m; stik.y = d < 7 ? 0 : dy / m;
    $('stik').firstElementChild.style.translate = `${dx}px ${dy}px`;
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => $('layar').addEventListener(n, e => { if (e.pointerId === stik.id) lepas(); }));
  $('lompat').addEventListener('pointerdown', e => { e.preventDefault(); lompat(); $('lompat').classList.add('tekan'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => $('lompat').addEventListener(n, () => $('lompat').classList.remove('tekan')));
  $('lompat').addEventListener('click', e => { if (e.detail === 0) lompat(); });
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#lompat')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(level));
  $('lanjut').addEventListener('click', () => { mainkan(level === K.JUMLAH_LEVEL ? 1 : level + 1); });
  $('lagi').addEventListener('click', () => mainkan(level));
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan); $('ulangi').addEventListener('click', () => mainkan(level));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta));
  ['peta-kembali', 'kamus-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar));
  ['buku', 'buku2'].forEach(i => $(i).addEventListener('click', bukaBuku));
  $('kamus-isi').addEventListener('click', e => { const b = e.target.closest('button'); if (b) jelaskan(b.dataset.id); });
  $('fakta').addEventListener('click', () => K.suara.ucap($('fakta').querySelector('span span').textContent));
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  addEventListener('keydown', e => { if (e.code !== 'Escape') return; if (layar === 'peta' || layar === 'kamus') tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); });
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
          b.status = 'ikut'; ikut.push(b); diam = 0; isiSlot(); K.suara.main('ambil'); angka(ikut.length); K.suara.ucap(`${BILANGAN[ikut.length]}, ${b.jenis}`);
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

  const gerakPeti = dt => {
    for (const p of peti) {
      p.u = K.batas(p.u + (p.aktif ? dt * 2.4 : -dt * 4), 0, 1); p.goyang = Math.max(0, p.goyang - dt);
      p.g.visible = p.u > 0; if (!p.g.visible) continue;
      p.g.scale.setScalar(Math.max(.001, p.aktif ? 1 - Math.pow(1 - p.u, 3) * Math.cos(p.u * 8) : p.u));
      p.g.rotation.z = Math.sin(p.goyang * 30) * p.goyang * .3; p.g.children[1].rotation.y = t; p.g.children[2].position.y = 2.15 + Math.sin(t * 2.4 + p.x) * .06;
      if (!p.aktif || p.u < 1 || !aktif || sibuk || layar !== 'main' || Math.hypot(p.x - P.p.x, p.z - P.p.z) > 1.3 || P.p.y > p.g.position.y + 2) continue;
      const m = MISI[misi], s = m.soal[m.nomor], pos = p.g.position.clone().add(V(0, 1.2, 0));
      if (p.angka !== s.jawab) { // tidak dihukum: peti yang keliru hilang, anak mencoba lagi
        p.aktif = false; p.goyang = .8; K.suara.main('keliru'); pancar(pos, 8, ['#c58448'], 2.4);
        $('kartu-teks').textContent = `Bukan ${p.angka}. Coba lagi, ya!`; K.suara.ucap(`Bukan ${p.angka}. Coba lagi, ya!`); continue;
      }
      peti.forEach(q => { q.aktif = false; });
      const g = new THREE.Group(), b = K.buatBuah(m.hadiah); b.scale.setScalar(1.05); g.add(b); g.position.copy(pos); isiLevel.add(g);
      const baru = { g, m: b, jenis: m.hadiah, misi, status: 'ikut', f: 0, asal: pos }; buah.push(baru); ikut.push(baru);
      isiSlot(); K.suara.main('ambil'); angka(s.jawab); K.suara.ucap(`Benar! ${s.jawab}.`); pancar(pos, 26, PESTA, 4, 5, 1);
      $('kartu-teks').textContent = 'Benar!'; $('soal').textContent = s.teks.includes('?') && /\d/.test(s.teks) ? s.teks.replace(' - ', ' \u2212 ').replace('?', s.jawab) : s.jawab; $('bantu').innerHTML = '';
      m.nomor++;
      if (lengkap()) nanti(1.2, () => { if (!sibuk && aktif && lengkap()) { $('soal').textContent = ''; $('kartu-teks').textContent = `Semua benar! Antar ke ${m.nama}`; K.suara.ucap(`Semua benar! Antar buahnya ke ${m.nama}.`); } });
      else nanti(1.3, tanya);
      break;
    }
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
        if (!MISI[misi].soal) s = buah.filter(b => b.status === 'tanah' && b.misi === misi && (MISI[misi].minta[b.jenis] || 0) > punya(b.jenis)).map(b => b.asal).sort((a, b) => a.distanceTo(P.p) - b.distanceTo(P.p))[0];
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
      const g = innerWidth >= 600 && innerWidth / innerHeight > 1.1 ? -1.5 : 0; // di layar lebar judul ada di kiri, Kancil di kanan
      ke = P.p.clone().add(V(g, tegak ? .55 : 1.25, 0)); dari = P.p.clone().add(V(g + Math.sin(a) * 6, 1.9, Math.cos(a) * (tegak ? 6.2 : 5.4)));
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

  let kembang = 0, kelasMain = null;
  const langkah = dt => {
    if (kelasMain !== (layar === 'main')) document.body.classList.toggle('main', kelasMain = layar === 'main');
    if (layar === 'peta' || layar === 'jeda' || layar === 'kamus') return;
    t += dt; diam += dt; K.waktu.value = t;
    if (layar === 'main') lamaMain += dt;
    const siap = tugas.filter(x => x.s <= t); tugas = tugas.filter(x => x.s > t); siap.forEach(x => x.f());
    K.jembatan.forEach(j => {
      if (!j.mulai || j.buka >= 1) return;
      const n = Math.floor(j.buka * j.papan.length); j.buka = Math.min(1, j.buka + dt / 1.7);
      if (Math.floor(j.buka * j.papan.length) > n) K.suara.main('papan', n);
    });
    gerakPemain(dt); gerakBuah(dt); gerakPeti(dt);
    Object.values(TOKOH).forEach((k, i) => { if (k.akar.visible) k.gerak(t + i, layar === 'menang' || (MISI[misi].senang && MISI[misi].tokoh === k)); });
    if (layar === 'main' && !sibuk) {
      const m = MISI[misi];
      if (!aktif && P.p.z < K.jembatan[misi - 1].z2 - .5) mulaiMisi(misi);
      else if (aktif && lengkap() && P.p.distanceTo(m.pos) < 3.3) serahkan();
    }
    if (layar === 'menang' && (kembang -= dt) < 0) {
      kembang = tenang ? 1.8 : .55; const p = K.pulau.at(-1);
      pancar(V(p.x + (Math.random() - .5) * 13, 4.5 + Math.random() * 3.5, p.z - 5 - Math.random() * 4), 42, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 6, 3.5, 1.5, 1.5); K.suara.main('letus');
    }
    K.gerakDunia(dt, t); gerakPartikel(dt, t); gerakPenunjuk(); gerakKamera(dt);
  };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.5 : 2);
  const ukur = () => {
    render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false);
    kamera.aspect = innerWidth / innerHeight; kamera.fov = kamera.aspect < .8 ? 58 : 45; kamera.updateProjectionMatrix();
  };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TAHAP = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let tahap = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { tahap = K.batas(localStorage.getItem('kancil-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  for (let i = 0; i < tahap; i++) TAHAP[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata;
    if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { // apakah penurunan terakhir menolong?
      if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('kancil-mutu', tahap); } catch { /* abaikan */ } } else siaSia++;
    }
    sebelumnya = 0;
    // Bila dua kali tidak menolong, penyebabnya bukan gambar (misalnya mode hemat baterai), jadi berhenti menurunkan
    if (rata > 1 / 48 && tahap < TAHAP.length && siaSia < 2) { sebelumnya = rata; TAHAP[tahap++](); ukur(); }
  };
  // Layar 120 atau 144 Hz: gambar tiap dua penyegaran (60 atau 72 kali per detik).
  // Laju yang tetap terasa lebih halus daripada laju tinggi yang naik turun.
  let pembagi = 1, urutan = 0, segar = 0;
  const jarakSegar = [];
  const ukurLayar = ms => {
    if (segar) jarakSegar.push(ms - segar);
    segar = ms;
    if (jarakSegar.length < 90) return;
    const d = jarakSegar.sort((a, b) => a - b)[9]; jarakSegar.length = 0; // jarak pendek = laju asli layar
    pembagi = K.batas(Math.round(1000 / 60 / d - .15), 1, 3);
  };
  const bingkai = ms => {
    if (henti) return;
    requestAnimationFrame(bingkai);
    if (K.hemat) { ukurLayar(ms); if (++urutan % pembagi) return; }
    const nyata = (ms - akhir) / 1000; akhir = ms;
    if (nyata <= 0 || nyata > 1) return;
    if (layar === 'peta' || layar === 'kamus') return; // tertutup penuh, tidak perlu digambar
    langkah(Math.min(nyata, .05));
    if (K.hemat && nomor++ % 2 === 0) render.shadowMap.needsUpdate = true;
    render.render(adegan, kamera);
    nilaiKelancaran(nyata);
  };
  document.addEventListener('visibilitychange', () => { kosongkan(); if (document.hidden) { jedakan(); K.suara.jeda(); } else if (layar === 'menang') K.suara.mulai(); });

  document.fonts?.load('800 128px Grandstander', '0123456789').then(() => peti.forEach(p => { if (p.angka !== null) { gambarAngka(p.kanvas, p.angka); p.tekstur.needsUpdate = true; } }), () => {});
  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; }; tulisMain();
  ulang(kemajuan.terakhir); P.arah = .25; ukur(); langkah(.016); gerakKamera(0, true);
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    layar = 'judul'; kosongkan(); $('layar-jeda').classList.add('mati'); $('judul').classList.remove('mati'); ulang(kemajuan.terakhir); P.arah = .25; tulisMain(); langkah(.016); gerakKamera(0, true);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.KANCIL = {
    langkah, mainkan, adegan, gambar: () => { render.shadowMap.needsUpdate = true; render.render(adegan, kamera); }, berhenti: () => { henti = true; },
    status: () => ({ layar, level, misi, aktif, sibuk, lamaMain, x: P.p.x, y: P.p.y, z: P.p.z, darat: P.darat, ikut: ikut.map(b => b.jenis), bintang: bintang.filter(b => b.ambil).length,
      kunci: aktif && !lengkap() && MISI[misi].soal ? (q => q && [q.x, q.z])(peti.find(p => p.aktif && p.angka === MISI[misi].soal[MISI[misi].nomor].jawab)) : null, sasaran: sasaran && [sasaran.x, sasaran.z], buka: K.jembatan.map(j => j.buka), info: render.info.render })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
