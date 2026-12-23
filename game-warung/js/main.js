// Alur permainan, kendali, kamera, dan tampilan.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), { DUNIA, JUMLAH_LEVEL, UANG, rp, terbilang } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, besar = s => s.toUpperCase();
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.02;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(42, 1, .1, 420), MEJA = K.MEJA;
  K.buatDunia(adegan);
  const kancil = K.buatKancil(), mahkota = K.buatMahkota(); adegan.add(kancil.akar); mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02); kancil.kepala.add(mahkota); // dipakai setelah 100 level tamat

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {} };
  try { const d = JSON.parse(localStorage.getItem('warung-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('warung-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  // Level pertama tiap dunia selalu terbuka, supaya anak yang lebih besar bisa mulai dari yang sesuai
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined;

  // Piala: 10 level sebuah dunia selesai semua. Mahkota: 100 level selesai semua, lalu dipakai Kancil.
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;
  mahkota.visible = dapatMahkota();

  // ---------- Partikel ----------
  const NP = 300, partikel = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .17), K.bahanLengkung(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), NP), daftarP = [], bantu = new THREE.Object3D();
  partikel.frustumCulled = false; adegan.add(partikel);
  for (let i = 0; i < NP; i++) { daftarP.push({ u: 0, p: V(0, 0, 0), v: V(0, 0, 0), g: 0, s: 1, lama: 1 }); partikel.setColorAt(i, new THREE.Color('#fff')); }
  let iP = 0;
  const PESTA = ['#ff5a4d', '#ffc629', '#38c6b8', '#7d6bff', '#ff8fb3', '#fff6e0'], warnaP = new THREE.Color();
  const pancar = (pos, n, warna, laju = 3, g = 6, lama = .8, s = 1) => {
    for (let i = 0; i < n; i++) {
      const o = daftarP[iP], a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), l = laju * (.5 + Math.random() * .6);
      o.p.copy(pos); o.v.set(Math.sin(b) * Math.cos(a) * l, Math.cos(b) * l + laju * .4, Math.sin(b) * Math.sin(a) * l);
      o.g = g; o.u = o.lama = lama * (.7 + Math.random() * .6); o.s = s; partikel.setColorAt(iP, warnaP.set(warna[i % warna.length])); iP = (iP + 1) % NP;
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

  // ---------- Pembeli ----------
  const pembeli = {}; // tiap tokoh dibuat sekali, lalu dipakai lagi
  const ambilPembeli = j => {
    if (pembeli[j]) return pembeli[j];
    const g = new THREE.Group(); let gerak;
    if (['monyet', 'gajah', 'kura'].includes(j)) { const k = K.buatTeman(j); k.akar.scale.setScalar(j === 'kura' ? 1.6 : 1.45); g.add(k.akar); gerak = (w, senang) => k.gerak(w, senang); }
    else { const b = K.buatBenda(j, 3); g.add(b); gerak = (w, senang) => { const l = senang ? Math.abs(Math.sin(w * 6.5)) : 0, n = Math.sin(w * 2.2); b.position.y = l * .45; b.scale.set(1 + n * .01 - l * .03, 1 + n * .015 + l * .05, 1); b.rotation.z = Math.sin(w * (senang ? 6.5 : 1.4)) * (senang ? .09 : .03); }; }
    g.visible = false; adegan.add(g); return pembeli[j] = { g, gerak, tuju: V(0, 0, 0), senang: false };
  };
  const ANTRE = [[0, -2.1], [-4.3, -3.7], [-7.6, -4], [-10.8, -4.3]];
  const aturAntrean = langsung => L.soal.forEach((s, i) => {
    const k = ambilPembeli(s.pembeli), n = i - soalKe; k.tuju.set(...(n < 0 ? [15, 0, -4.2] : [ANTRE[n][0], 0, ANTRE[n][1]])); k.g.visible = true; k.senang = false;
    if (langsung) k.g.position.copy(k.tuju).setX(k.tuju.x - 5);
  });
  const gerakPembeli = dt => Object.values(pembeli).forEach((k, i) => {
    if (!k.g.visible) return;
    const p = k.g.position, dx = k.tuju.x - p.x, dz = k.tuju.z - p.z, d = Math.hypot(dx, dz), jalan = d > .04;
    if (jalan) { const l = Math.min(d, dt * (k.tuju.x > 12 ? 8 : 6)); p.x += dx / d * l; p.z += dz / d * l; }
    p.y = (jalan ? Math.abs(Math.sin(t * 11 + i)) * .28 : 0) + .8 * K.halus(2.6, .9, Math.hypot(p.x, p.z + 2.1)); // naik ke bangku di depan meja
    const arah = jalan && d > .5 ? Math.atan2(dx, dz) * .7 : 0; k.g.rotation.y += (arah - k.g.rotation.y) * Math.min(1, dt * 9);
    if (k.tuju.x > 12 && !jalan) k.g.visible = false;
    k.gerak(t + i * 1.7, k.senang);
  });

  // ---------- Tampilan ----------
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const ikon = k => `gambar/barang/${k}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(4, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };

  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'tunggu', level = 1, L, soalKe = 0, tahapKe = 0, t = 0, tugas = [], salah = 0, opsi = [], terbang = [], tumpukan = {}, terkumpul = 0, diambil = {}, isiNampan = 0, lanjutKe = 1, pesta = false, pameran = [], butuhBantuan = false, jumlahBintang = 3;
  const nanti = (d, f) => tugas.push({ s: t + d, f });
  const soal = () => L.soal[soalKe], tahap = () => soal().tahap[tahapKe], tegak = () => innerWidth < innerHeight;
  const meja = new THREE.Group(), pajangan = new THREE.Group(); adegan.add(meja, pajangan); // meja: isi nampan; pajangan: barang yang dibeli
  const tampah = K.buatTampah(1.75); adegan.add(tampah);
  // Barang di rak belakang, terlihat dari layar judul
  const rak = new THREE.Group(); adegan.add(rak);
  [['kelapa', 'nanas', 'semangka', 'pisang', 'mangga', 'apel', 'jeruk'], ['roti', 'susu', 'donat', 'kue', 'es', 'permen', 'kerupuk'], ['bola', 'boneka', 'buku', 'topi', 'payung', 'sepatu', 'kado']].forEach((d, y) => d.forEach((n, i) => { const b = K.buatBenda(n, 1.08); b.position.set(-4.5 + i * 1.5, 1 + y * 1.4, 6.2); b.rotation.y = Math.PI; rak.add(b); }));

  // ---------- Kartu pesanan ----------
  const chip = (nama, teks, cukup) => `<span class="${cukup ? 'cukup' : ''}${nama ? '' : ' uang'}">${nama ? `<img src="${ikon(nama)}" alt="${nama}">` : ''}${teks}</span>`;
  const gambarKartu = () => {
    const T = tahap(), s = soal(); $('kartu').classList.toggle('bantu', butuhBantuan);
    $('kartu-teks').textContent = butuhBantuan ? T.petunjuk || T.tulis : T.tulis; $('hitung').textContent = T.hitung || '';
    $('chip').innerHTML = T.mode === 'ambil' ? T.pesanan.map(p => chip(p.nama, `${diambil[p.nama] || 0} / ${p.jumlah}`, diambil[p.nama] === p.jumlah)).join('')
      : T.mode === 'susun' ? chip('', T.rahasia && !butuhBantuan ? `Di nampan: ${rp(terkumpul)}` : `${rp(terkumpul)} dari ${rp(T.target)}`, terkumpul === T.target) : '';
  };

  // ---------- Pilihan di meja ----------
  const kotakSentuh = new THREE.MeshBasicMaterial({ visible: false }), bidik = new THREE.Raycaster(), titik = new THREE.Vector2();
  const buangPilihan = () => { opsi.forEach(o => adegan.remove(o.g)); opsi = []; };
  const bagiPilihan = () => { // satu baris di layar mendatar, dua baris di layar tegak
    const n = opsi.length, kolom = tegak() ? Math.min(3, n === 4 ? 2 : n) : n, jarak = tegak() ? 2 : Math.min(2.15, 11 / n);
    opsi.forEach((o, i) => { const baris = Math.floor(i / kolom), isi = Math.min(kolom, n - baris * kolom), dua = n > kolom; o.x = (i % kolom - (isi - 1) / 2) * jarak; o.z = dua ? 1.55 + baris * 1.3 : 2.4; o.g.position.set(o.x, MEJA, o.z); });
  };
  const pasangPilihan = () => {
    buangPilihan(); const T = tahap();
    opsi = T.pilihan.map((p, i) => {
      const g = new THREE.Group(), isi = new THREE.Group(); g.add(isi);
      if (p.uang) { const m = K.buatUang(p.uang), k = new THREE.Group(); k.add(m); k.scale.setScalar(p.uang < 1000 ? 1.4 : 1.12); k.position.y = .32; k.rotation.x = .62; isi.add(k); }
      else if (p.barang && p.tulisan) { const b = K.buatBenda(p.barang, 1.5); b.position.z = -.3; isi.add(b); const h = K.buatHarga(p.tulisan, 1.45); h.position.z = .62; isi.add(h); }
      else if (p.barang) isi.add(K.buatPeti(p.barang));
      else isi.add(K.buatHarga(p.tulisan, 1.8));
      const s = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.7, 1.35), kotakSentuh); s.position.y = .6; s.userData.i = i; g.add(s); g.scale.setScalar(.001); adegan.add(g);
      return { ...p, g, isi, sentuh: s, u: -i * .12, goyang: 0, tekan: 0 };
    });
    bagiPilihan();
  };
  const terbangkan = (m, dari, ke, putar, lama, selesai) => { m.position.copy(dari); meja.add(m); terbang.push({ m, dari: dari.clone(), ke, u: 0, lama, putar, awal: m.rotation.clone(), selesai }); };
  const kosongkanMeja = () => { [meja, pajangan].forEach(g => g.clear()); terbang = []; tumpukan = {}; terkumpul = 0; diambil = {}; isiNampan = 0; };

  // Barang yang dibeli berjajar di kiri nampan, dengan label harganya
  const pasangPajangan = () => {
    const b = soal().barang; tampah.position.set(b.length && !tegak() ? 2.1 : b.length ? 1.15 : 0, MEJA + .01, tegak() ? .12 : .5); if (!b.length) return;
    const jarak = b.length > 2 ? 1.35 : 1.6, tengah = tegak() ? -1.55 : -2.1;
    b.forEach((x, i) => { const s = tegak() ? .72 : 1, g = new THREE.Group(), m = K.buatBenda(x.nama, 1.25), h = K.buatHarga(x.harga, 1.2); m.position.z = -.25; h.position.z = .5; g.add(m, h); g.scale.setScalar(s); g.position.set(tengah + (i - (b.length - 1) / 2) * jarak * s, MEJA, 0); pajangan.add(g); });
  };
  const mulaiTahap = i => {
    tahapKe = i; butuhBantuan = false; const T = tahap(); meja.clear(); terbang = []; tumpukan = {}; terkumpul = 0; diambil = {}; isiNampan = 0; fase = 'pilih'; tampah.visible = T.mode !== 'pilih';
    if (T.bayar) { const u = K.buatUang(T.bayar); u.position.set(tegak() ? -1.6 : -4.95, MEJA + .3, tegak() ? .75 : .4); u.rotation.x = .5; if (tegak()) u.scale.setScalar(.8); meja.add(u); }
    pasangPilihan(); gambarKartu(); $('kartu').classList.remove('mati', 'baru'); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); K.suara.ucap(T.ucap);
  };
  const mulaiSoal = (i, langsung) => {
    soalKe = i; tahapKe = 0; fase = 'tunggu'; buangPilihan(); kosongkanMeja(); tampah.visible = false; $('kartu').classList.add('mati'); aturAntrean(langsung);
    nanti(langsung ? 1 : .95, () => { K.suara.main('lonceng'); tampah.visible = true; pasangPajangan(); mulaiTahap(0); });
  };
  const keliru = (o, teks) => {
    salah++; butuhBantuan = true; o.goyang = 1; K.suara.main('keliru'); gambarKartu(); if (teks) $('kartu-teks').textContent = teks; K.suara.ucap(teks || tahap().petunjuk);
    const n = salah > 4 ? 1 : salah > 1 ? 2 : 3; if (n !== jumlahBintang) { jumlahBintang = n; gambarBintang(); }
  };
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };
  const tekan = i => {
    const o = opsi[i]; if (layar !== 'main' || fase !== 'pilih' || !o || o.u < .5) return;
    const T = tahap(), dari = V(o.x, MEJA + .6, o.z), n = tampah.position; o.tekan = 1; $('petunjuk').textContent = '';
    if (T.mode === 'ambil') {
      const p = T.pesanan.find(q => q.nama === o.barang), ada = diambil[o.barang] || 0;
      if (!p) return keliru(o, `Itu ${o.barang}. ${T.tulis}, ya!`);
      if (ada === p.jumlah) return keliru(o, `${o.barang[0].toUpperCase() + o.barang.slice(1)} sudah cukup`);
      diambil[o.barang] = ada + 1; const m = K.buatBenda(o.barang, .92), k = isiNampan++, a = k * 2.4, r = k % 14 ? .32 + .23 * Math.sqrt(k % 14) : 0;
      terbangkan(m, dari, V(n.x + Math.cos(a) * r, MEJA + .1 + Math.floor(k / 14) * .5, n.z + Math.sin(a) * r * .62), [0, (k % 3 - 1) * .4, 0], .42);
      K.suara.main('hitung', ada); K.suara.ucap(terbilang(ada + 1)); seru(String(ada + 1)); butuhBantuan = false; gambarKartu();
      if (T.pesanan.every(q => diambil[q.nama] === q.jumlah)) selesaiTahap();
    } else if (T.mode === 'susun') {
      if (terkumpul + o.uang > T.target) return keliru(o, `Kelebihan! Kurang ${rp(T.target - terkumpul)} lagi`);
      terkumpul += o.uang; const jenis = T.pilihan.findIndex(p => p.uang === o.uang), c = T.pilihan.length, h = tumpukan[o.uang] = (tumpukan[o.uang] || 0) + 1, lebar = c > 4 ? 3 : 2, brs = Math.floor(jenis / lebar);
      const m = K.buatUang(o.uang), k = new THREE.Group(); k.add(m); k.scale.setScalar(o.uang < 1000 ? .8 : c > 4 ? .56 : .74);
      terbangkan(k, dari, V(n.x + (jenis % lebar - (lebar - 1) / 2) * (c > 4 ? 1 : 1.3), MEJA + .1 + h * K.TEBAL(o.uang) * k.scale.x, n.z + (brs - (Math.ceil(c / lebar) - 1) / 2) * .8), [.12, (h % 3 - 1) * .07, 0], .4);
      K.suara.main('koin'); butuhBantuan = false; gambarKartu();
      if (terkumpul === T.target) selesaiTahap(); else K.suara.ucap(terbilang(terkumpul));
    } else {
      if (i !== T.benar) return keliru(o);
      o.menang = true; pancar(dari, 24, PESTA, 4, 5, .9); selesaiTahap();
    }
  };
  const selesaiTahap = () => {
    fase = 'benar'; const s = soal(), T = tahap(); butuhBantuan = false; K.suara.main('kasir');
    if (tahapKe < s.tahap.length - 1) { K.suara.ucap(`Benar! ${terbilang(T.hasil)}.`); seru(rp(T.hasil)); nanti(1.5, () => mulaiTahap(tahapKe + 1)); return; }
    nanti(.5, () => {
      const k = ambilPembeli(s.pembeli); k.senang = true; pancar(V(0, 4, -1.6), 46, PESTA, 5, 6, 1.3); K.suara.main('hore'); $('kartu').classList.remove('bantu'); $('hitung').textContent = T.mode === 'susun' && T.hitung && !T.bayar ? `${T.hitung} = ${rp(T.target)}` : T.bayar ? `${T.hitung} = ${rp(T.target)}` : T.hasil ? `${T.hitung} = ${rp(T.hasil)}` : ''; $('kartu-teks').textContent = 'Terima kasih!'; K.suara.ucap(`${T.mode === 'susun' ? terbilang(T.target) + '. ' : ''}Terima kasih!`);
      opsi.forEach(o => { if (!o.menang) o.pergi = true; });
    });
    nanti(1.5, () => { [...meja.children, ...pajangan.children].forEach((m, i) => { const dari = m.position.clone(); if (m.parent === pajangan) meja.add(m); terbang.push({ m, dari, ke: V(0, 2.4, -2.2), u: -i * .06, lama: .45, putar: [0, 0, 0], awal: m.rotation.clone(), hilang: true }); }); });
    nanti(2.5, () => { if (soalKe === L.soal.length - 1) menang(); else mulaiSoal(soalKe + 1); });
  };

  const bersihkan = () => { pesta = false; tugas = []; buangPilihan(); kosongkanMeja(); pameran.forEach(m => adegan.remove(m)); pameran = []; Object.values(pembeli).forEach(k => { k.g.visible = false; k.senang = false; }); };
  const siapkan = l => {
    level = l; L = window.Level.susun(l); bersihkan(); K.pasangTema(adegan, L.dunia); t = 0; salah = 0; soalKe = 0; jumlahBintang = 3; tampah.visible = false;
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang();
  };
  // Di HP: layar penuh dan mendatar. iPhone tidak mengizinkan kunci arah, jadi di sana muncul ajakan memutar HP.
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('petunjuk').textContent = ''; $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = id => $(id).classList.remove('mati');
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); siapkan(l); layar = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'buku', 'lemari'); tampil('hud');
    $('petunjuk').textContent = l > 3 ? '' : matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Klik barang yang diminta pembeli' : 'Sentuh barang yang diminta pembeli';
    K.suara.mulai(); mulaiSoal(0, true); gerakKamera(0, true); render.compile(adegan, kamera); document.activeElement?.blur();
  };
  const menang = () => {
    layar = 'menang'; const n = jumlahBintang, d = Math.floor((level - 1) / 10), baru = kemajuan.bintang[level] === undefined;
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul'); buangPilihan(); kosongkanMeja(); tampah.visible = false;
    const piala = baru && selesai(d) === 10, juara = baru && dapatMahkota(), nama = K.TEMA[d].nama; mahkota.visible = dapatMahkota(); pesta = piala; $('menang').classList.toggle('piala', piala);
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    // Semua pembeli kembali dan bersorak di depan meja
    L.soal.forEach((s, i) => { const k = ambilPembeli(s.pembeli), j = tegak() ? 1.9 : 2.7; k.g.visible = true; k.senang = true; k.tuju.set((i - 1.5) * j - (tegak() ? 0 : .9), 0, piala ? -3.4 : -2.2); k.g.position.set(k.tuju.x + (i < 2 ? -7 : 7), 0, -3.6); });
    if (piala) pameran = [K.buatPiala(d), ...(juara ? [K.buatMahkota()] : [])].map((m, i) => { m.userData = { u: 0, besar: i ? .85 : .95 }; m.position.set(juara ? (i ? 1.5 : -1.5) : 0, MEJA, .6); adegan.add(m); return m; });
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat mahkota!' : piala ? 'Kamu dapat piala!' : `Level ${level} selesai!`; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? '100 level selesai semua. Kancil sekarang memakai mahkotamu!' : piala ? `10 level ${nama} selesai semua` : selesai(d) < 10 ? `Piala: ${selesai(d)} dari 10 level` : '';
    $('barang-level').innerHTML = piala ? '<button data-lemari>Lihat lemari piala</button>' : '';
    K.suara.main(piala ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus level selesai semua. Kamu dapat mahkota!' : piala ? `Selamat! Kamu dapat piala ${nama}.` : `Hore! Level ${level} selesai.`);
  };

  // ---------- Layar pilih level, buku uang, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); };
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, d) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${T.nama}${selesai(d) === 10 ? `<img src="${gambarHadiah(d + 1)}" alt=", piala didapat">` : ''}</h3><p>${DUNIA[d].belajar}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const SAMA = { 100: 'uang paling kecil di warung', 200: 'sama dengan 2 koin 100', 500: '5 koin 100', 1000: '2 koin 500', 2000: '2 lembar 1.000', 5000: '5 lembar 1.000', 10000: '2 lembar 5.000', 20000: '2 lembar 10.000', 50000: '5 lembar 10.000', 100000: '2 lembar 50.000' };
  const bukaBuku = () => {
    bukaLembar('buku');
    $('buku-isi').innerHTML = UANG.map(n => `<button data-u="${terbilang(n)} rupiah"><img src="${K.gambarUang(n).toDataURL()}" alt=""><b>${terbilang(n)}</b><span>${n > 200 ? 'sama dengan ' : ''}${SAMA[n]}</span></button>`).join(''); $('buku-gulir').scrollTop = 0;
  };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotak = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotak('mahkota', dapatMahkota(), 'Mahkota Kancil', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + K.TEMA.map((T, d) => kotak(d + 1, selesai(d) === 10, T.nama, selesai(d) === 10 ? 'Tamat!' : `${selesai(d)} dari 10 level`)).join('');
    $('lemari-gulir').scrollTop = 0;
  };
  const jedakan = () => {
    if (layar !== 'main') return;
    layar = 'jeda'; sembunyi('hud'); tampil('layar-jeda'); $('jeda-teks').textContent = `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`;
    K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); document.activeElement?.blur(); };

  // ---------- Kendali ----------
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { if (['peta', 'buku', 'lemari'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); return; }
    if (layar === 'main' && !e.repeat && /^[1-9]$/.test(e.key)) tekan(e.key - 1); // pilihan juga bisa ditekan dengan angka
  });
  const cari = e => { titik.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); bidik.setFromCamera(titik, kamera); return bidik.intersectObjects(opsi.map(o => o.sentuh))[0]?.object.userData.i; };
  $('layar').addEventListener('pointerdown', e => { if (layar !== 'main') return; const i = cari(e); if (i !== undefined) tekan(i); });
  $('layar').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') $('layar').classList.toggle('pilih', layar === 'main' && fase === 'pilih' && cari(e) !== undefined); });
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(level)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  $('kartu').addEventListener('click', () => { if (fase === 'pilih') K.suara.ucap(tahap().ucap); });
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-buku', 'buka-buku2'].forEach(i => $(i).addEventListener('click', bukaBuku)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari));
  ['peta-kembali', 'buku-kembali', 'lemari-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar));
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  ['buku-isi', 'barang-level'].forEach(i => $(i).addEventListener('click', e => { const b = e.target.closest('button'); if (b && 'lemari' in b.dataset) bukaLemari(); else if (b) { K.suara.siap(); K.suara.main('klik'); K.suara.ucap(b.dataset.u); } }));
  const gambarSuara = () => { $('suara').classList.toggle('senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); };
  $('suara').addEventListener('click', () => { K.suara.ganti(); gambarSuara(); $('suara').blur(); }); gambarSuara();

  // ---------- Kamera ----------
  const lihat = V(0, 2, 0), mata = V(0, 5, 9);
  const gerakKamera = (dt, langsung) => {
    const rasio = innerWidth / innerHeight, tan = Math.tan(kamera.fov * Math.PI / 360), ayun = tenang ? 0 : Math.sin(t * .25); let ke, dari;
    if (layar === 'judul') { // dari depan warung; di layar lebar judul ada di kiri
      const g = rasio > 1.1 ? 3.6 : 0, d = Math.max(g ? 15 : 12.5, 5 / tan / rasio); ke = V(g * 1.1, g ? 4.8 : 3.9, 0); dari = V(g * .6 + ayun * .8, 4, -d);
    } else if (layar === 'menang') {
      const d = Math.max(8.4, (tegak() ? 4.2 : 5.6) / tan / rasio + 2); ke = V(pesta && rasio > 1.1 ? -2.6 : 0, pesta ? 3.1 : 2.6, -1); dari = V(ke.x + ayun * .6, 4.4, d);
    } else { // jarak kamera disesuaikan supaya semua pilihan masuk layar
      const n = Math.max(4, opsi.length), lebar = tegak() ? 6.4 : Math.min(2.15, 11 / n) * n + .8, d = Math.max(tegak() ? 9 : 7.2, lebar / 2 / tan / rasio);
      ke = V(0, tegak() ? 3.7 : 2.45, 0); dari = V(ayun * .12, 2.45 + d * .5, 1.6 + d * .88);
    }
    const a = langsung ? 1 : 1 - Math.exp(-dt * 4); lihat.lerp(ke, a); mata.lerp(dari, a); kamera.position.copy(mata); kamera.lookAt(lihat); K.jauh.position.set(mata.x, 0, mata.z);
  };
  const terlihatDariDepan = () => { // layar judul melihat warung dari sisi pembeli, jadi gunung dan cahaya ikut berbalik
    const d = layar === 'judul'; K.jauh.rotation.y = d ? Math.PI : 0; K.arahCahaya(d); rak.visible = d; K.lihatDariDepan(d);
    kancil.akar.position.set(d ? -.4 : tegak() ? 2.35 : 4.7, d ? .85 : MEJA - .7, d ? 1.5 : -1.7); kancil.akar.rotation.y = d ? Math.PI : -.45; kancil.akar.scale.setScalar(d ? 1.75 : tegak() ? 1 : 1.35); kancil.akar.visible = d || !tegak();
  };

  // ---------- Langkah permainan ----------
  let kembang = 0, layarLama = null, kelasMain = null;
  const pegas = u => u < 1 ? Math.max(.001, 1 - Math.pow(1 - Math.max(0, u), 3) * Math.cos(Math.max(0, u) * 9)) : 1;
  const langkah = dt => {
    if (kelasMain !== (layar === 'main')) document.body.classList.toggle('main', kelasMain = layar === 'main'); // di HP, tombol suara hanya tampil di luar permainan
    if (layarLama !== layar) { if (!['peta', 'jeda', 'buku', 'lemari'].includes(layar)) { const balik = layarLama === null || layarLama === 'judul' || layar === 'judul'; layarLama = layar; terlihatDariDepan(); if (balik) gerakKamera(0, true); } }
    if (['peta', 'jeda', 'buku', 'lemari'].includes(layar)) return;
    t += dt; K.waktu.value = t; const siap = tugas.filter(x => x.s <= t); tugas = tugas.filter(x => x.s > t); siap.forEach(x => x.f());
    kancil.gerak(t, { senang: layar !== 'main' || fase === 'benar' }); gerakPembeli(dt); K.gerakDunia(t);
    opsi = opsi.filter(o => {
      o.u += dt * 2.6; o.goyang = Math.max(0, o.goyang - dt * 2); o.tekan = Math.max(0, o.tekan - dt * 4); if (o.pergi) o.hilang = (o.hilang || 0) + dt * 4;
      o.g.scale.setScalar(Math.max(.001, pegas(o.u) * (1 - Math.min(1, o.hilang || 0)) * (1 + Math.sin(o.tekan * Math.PI) * .12)));
      o.isi.rotation.z = Math.sin(o.goyang * 18) * o.goyang * .16; o.isi.position.y = o.menang ? Math.abs(Math.sin(t * 6)) * .35 : 0;
      if (o.hilang >= 1) adegan.remove(o.g); return !(o.hilang >= 1);
    });
    terbang = terbang.filter(b => {
      b.u += dt / b.lama; const u = K.batas(b.u, 0, 1), h = u * u * (3 - 2 * u); b.m.position.lerpVectors(b.dari, b.ke, h); b.m.position.y += Math.sin(u * Math.PI) * 1.3;
      b.m.rotation.set(b.awal.x + (b.putar[0] - b.awal.x) * h, b.awal.y + (b.putar[1] - b.awal.y) * h, 0); if (b.hilang) b.m.scale.multiplyScalar(u > .6 ? .86 : 1);
      if (u >= 1) { if (b.hilang) meja.remove(b.m); return false; } return true;
    });
    pameran.forEach((m, i) => { const u = m.userData.u = Math.min(1, m.userData.u + dt * 1.1); m.scale.setScalar(m.userData.besar * pegas(u)); m.rotation.y = Math.sin(t * 1.1 + i) * .6 + (1 - u) * 6; if (i) m.position.y = MEJA + .5 + Math.sin(t * 2) * .12; });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .6; pancar(V((Math.random() - .5) * 12, 3.6 + Math.random() * 1.6, -3 - Math.random() * 3), 40, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 5, 3.5, 1.5, 1.2); K.suara.main('letus'); }
    gerakPartikel(dt, t); gerakKamera(dt);
  };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.5 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.fov = kamera.aspect < .8 ? 58 : 42; kamera.updateProjectionMatrix(); };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TAHAP = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let turun = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { turun = K.batas(localStorage.getItem('warung-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TAHAP[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('warung-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
    sebelumnya = 0;
    // Bila dua kali tidak menolong, penyebabnya bukan gambar (misalnya mode hemat baterai), jadi berhenti menurunkan
    if (rata > 1 / 48 && turun < TAHAP.length && siaSia < 2) { sebelumnya = rata; TAHAP[turun++](); ukur(); }
  };
  // Layar 120 atau 144 Hz: gambar tiap dua penyegaran, karena laju yang tetap terasa lebih halus
  let pembagi = 1, urutan = 0, segar = 0; const jarakSegar = [];
  const ukurLayar = ms => {
    if (segar) jarakSegar.push(ms - segar); segar = ms; if (jarakSegar.length < 90) return;
    const d = jarakSegar.sort((a, b) => a - b)[9]; jarakSegar.length = 0; pembagi = K.batas(Math.round(1000 / 60 / d - .15), 1, 3);
  };
  const bingkai = ms => {
    if (henti) return; requestAnimationFrame(bingkai);
    if (K.hemat) { ukurLayar(ms); if (++urutan % pembagi) return; }
    const nyata = (ms - akhir) / 1000; akhir = ms;
    if (nyata <= 0 || nyata > 1 || ['peta', 'buku', 'lemari'].includes(layar)) return;
    langkah(Math.min(nyata, .05)); if (K.hemat && nomor++ % 2 === 0) render.shadowMap.needsUpdate = true;
    render.render(adegan, kamera); nilaiKelancaran(nyata);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { jedakan(); K.suara.jeda(); } else if (layar === 'menang') K.suara.mulai(); });

  // Kalau HP diputar, letak pilihan dan barang disusun lagi
  addEventListener('resize', () => { bagiPilihan(); terlihatDariDepan(); if (layar === 'main' && fase === 'pilih') { pajangan.clear(); pasangPajangan(); } });

  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; }; tulisMain();
  siapkan(kemajuan.terakhir); document.fonts?.load('900 100px Grandstander', 'Rp0123').then(() => { K.buangTekstur(); K.papanBaru(); }, () => {});
  ukur(); langkah(.016); gerakKamera(0, true);
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    layar = 'judul'; sembunyi('layar-jeda'); tampil('judul'); siapkan(kemajuan.terakhir); tulisMain(); langkah(.016); gerakKamera(0, true);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.WARUNG = {
    langkah, mainkan, tekan, adegan, render, gambar: () => { render.shadowMap.needsUpdate = true; render.render(adegan, kamera); }, berhenti: () => { henti = true; },
    status: () => ({ layar, fase, level, soalKe, tahapKe, salah, bintang: jumlahBintang, terkumpul, diambil: { ...diambil }, tahap: tahap(), siap: opsi.length > 0 && opsi.every(o => o.u >= .5),
      layarPilihan: opsi.map(o => { const p = V(o.x, MEJA + .5, o.z).project(kamera); return [Math.round((p.x + 1) / 2 * innerWidth), Math.round((1 - p.y) / 2 * innerHeight)]; }), info: { ...render.info.render } })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
