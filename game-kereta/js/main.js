// Alur permainan, kendali, kamera, dan tampilan.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), { DAERAH, BENDA, JENIS, URUT, JUMLAH_LEVEL } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, JARAK = 72; // jarak antarstasiun
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.02;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(42, 1, .1, 420);
  K.buatDunia(adegan);
  const kereta = K.buatKereta(), kancil = K.buatKancil(), mahkota = K.buatMahkota(); adegan.add(kereta.akar);
  kancil.akar.scale.setScalar(1.12); kancil.akar.rotation.y = .75; kancil.akar.position.y = -.28; kereta.kabin.add(kancil.akar);
  mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02); kancil.kepala.add(mahkota); // dipakai setelah 100 level tamat

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {} };
  try { const d = JSON.parse(localStorage.getItem('kereta-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('kereta-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  // Level pertama tiap daerah selalu terbuka, supaya anak bisa memilih daerah yang ingin dikunjungi
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined;

  // Piala: 10 level sebuah daerah selesai semua. Mahkota: 100 level selesai semua, lalu dipakai Kancil.
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DAERAH.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;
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

  // Uap dari cerobong
  const NU = 26, uap = new THREE.InstancedMesh(K.bola(.5, 10), K.bahanDasar({ roughness: 1, color: '#ffffff', emissive: '#c9d6dc', emissiveIntensity: .45 }), NU), daftarU = Array.from({ length: NU }, () => ({ u: 0, x: 0, y: 0, z: 0, s: 1 }));
  uap.frustumCulled = false; adegan.add(uap); let iU = 0, sisaUap = 0;
  const hembus = (n, s = 1) => { for (let i = 0; i < n; i++) { const c = kereta.cerobong; Object.assign(daftarU[iU], { u: 1, x: c.x + (Math.random() - .5) * .2, y: c.y + i * .25, z: c.z + (Math.random() - .5) * .2, s: s * (.7 + Math.random() * .5) }); iU = (iU + 1) % NU; } };
  const gerakUap = (dt, laju) => {
    if ((sisaUap -= dt * (.7 + laju * .22)) < 0) { sisaUap = .55; hembus(1, laju > 1 ? 1 : .6); }
    daftarU.forEach((o, i) => { if (o.u > 0) { o.u -= dt * .75; o.y += dt * 1.7; o.x -= dt * (laju * .55 + .25); } bantu.position.set(o.x, o.y, o.z); bantu.rotation.set(0, 0, 0); bantu.scale.setScalar(o.u > 0 ? o.s * (1.5 - o.u) * 1.3 * Math.min(1, o.u * 3) : 0); bantu.updateMatrix(); uap.setMatrixAt(i, bantu.matrix); });
    uap.instanceMatrix.needsUpdate = true;
  };

  // ---------- Tampilan ----------
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const SVG_PIN = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 44C14 31 9 25 9 18a15 15 0 0 1 30 0c0 7-5 13-15 26z"/><circle cx="24" cy="18" r="5.5"/></svg>';
  const gambarBenda = n => `gambar/benda/${n}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(4, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = id => $(id).classList.remove('mati');

  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'jalan', level = 1, L, soalKe = 0, t = 0, tugas = [], salah = 0, jumlahBintang = 3, opsi = [], pajangan = null, terbang = [], sudah = [], butuhBantuan = false, lanjutKe = 1, pesta = false, pameran = [];
  let s = 0, laju = 0, jalan = null, stasiunDi = null; // s: jarak tempuh; jalan: perjalanan ke stasiun berikutnya
  const nanti = (d, f) => tugas.push({ s: t + d, f }), soal = () => L.soal[soalKe], tegak = () => innerWidth < innerHeight;

  const gambarKartu = teks => { $('kartu').classList.toggle('bantu', butuhBantuan); $('kartu-teks').textContent = teks; };
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };

  // ---------- Pilihan di peron ----------
  const kotakSentuh = new THREE.MeshBasicMaterial({ visible: false }), bidik = new THREE.Raycaster(), titik = new THREE.Vector2();
  const buangPilihan = () => { opsi.forEach(o => { adegan.remove(o.g); o.label?.remove(); }); opsi = []; if (pajangan) { adegan.remove(pajangan.g); pajangan = null; } $('jawaban').innerHTML = ''; $('pilihan').innerHTML = ''; sembunyi('papan-peta'); };
  const bagiPilihan = () => { // satu baris di layar mendatar, dua kolom di layar tegak (baris kedua di rumput depan peron)
    const n = opsi.length, dua = tegak() && n > 2, kolom = dua ? 2 : n, jarak = tegak() ? 4 : Math.min(4.9, 16.5 / n);
    opsi.forEach((o, i) => { const baris = Math.floor(i / kolom), isi = Math.min(kolom, n - baris * kolom); o.jarak = jarak; o.g.position.set((i % kolom - (isi - 1) / 2) * jarak, dua && baris ? 0 : K.PERON, dua ? 4 + baris * 6 : K.PERON_Z); });
  };
  const pasangLabel = () => opsi.forEach(o => {
    if (!o.label) return; const p = o.g.position, a = V(p.x, p.y, p.z + 1.25).project(kamera), b = V(p.x + o.jarak * .94, p.y, p.z + 1.25).project(kamera);
    const lebar = Math.round(Math.min((b.x - a.x) / 2 * innerWidth, (1 - Math.abs(a.x)) * innerWidth - 16));
    if (Math.abs(lebar - (o.lebar || 0)) > 1) { // nama panjang dikecilkan sampai tidak menyentuh tetangganya
      o.lebar = lebar; o.label.style.setProperty('--lebar', `${lebar}px`); o.label.style.fontSize = '';
      for (let u = parseFloat(getComputedStyle(o.label).fontSize); o.label.offsetWidth > lebar && u > 14; u--) o.label.style.fontSize = `${u - 1}px`;
    }
    const x = (a.x + 1) / 2 * innerWidth, y = Math.min((1 - a.y) / 2 * innerHeight, innerHeight - o.label.offsetHeight - 12); o.label.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`;
  });
  const pasangPilihan = () => {
    buangPilihan(); const S = soal();
    if (S.mode === 'benda') {
      opsi = S.pilihan.map((id, i) => {
        const g = new THREE.Group(), isi = new THREE.Group(), n = S.pilihan.length; isi.add(K.buatBenda(id, (tegak() ? 2.8 : n > 3 ? 3.3 : 3.7) * kecil(id), 2.7)); g.add(isi);
        const q = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3, 2.4), kotakSentuh); q.position.y = 1.3; q.userData.i = i; g.add(q); g.scale.setScalar(.001); adegan.add(g);
        const label = document.createElement('button'); label.textContent = BENDA[id].nama; label.addEventListener('click', () => tekan(i)); $('pilihan').append(label);
        return { id, g, isi, sentuh: q, label, u: -i * .14, goyang: 0, tekan: 0 };
      });
      bagiPilihan(); pasangLabel(); return;
    }
    if (S.mode === 'asal') {
      const g = new THREE.Group(); g.add(K.buatBenda(S.barang[0], 4.6, 3.4)); g.position.set(0, K.PERON, 4); g.scale.setScalar(.001); adegan.add(g); pajangan = { g, u: 0 };
      $('jawaban').innerHTML = S.pilihan.map((d, i) => `<button data-i="${i}">${DAERAH[d].nama}</button>`).join('');
    } else {
      tampil('papan-peta'); $('papan-peta').firstElementChild.innerHTML = K.petaGambar + S.pilihan.map((d, i) => { const [x, y] = K.petaPosisi(DAERAH[d].pin); return `<button class="pin" data-i="${i}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" aria-label="Titik ${i + 1}">${SVG_PIN}</button>`; }).join('');
    }
  };
  const tombol = i => soal().mode === 'benda' ? opsi[i]?.label : document.querySelector(`${soal().mode === 'peta' ? '#papan-peta' : '#jawaban'} [data-i="${i}"]`);
  const namaPin = () => document.querySelectorAll('.pin').forEach((e, i) => { if (!e.querySelector('b')) e.insertAdjacentHTML('beforeend', `<b>${DAERAH[soal().pilihan[i]].nama}</b>`); });

  const kecil = id => id === 'komodo' ? 1.25 : BENDA[id]?.jenis === 'makanan' ? .82 : 1; // piring dibuat lebih kecil daripada rumah
  const papanNama = () => K.tulisStasiun(soal().mode === 'asal' ? '? ? ?' : DAERAH[L.dunia].nama); // nama daerah disembunyikan kalau itu jawabannya
  // Benda melompat ke gerbong. Tiap soal mengisi satu gerbong.
  const naikkan = (id, dari, k, n, skala = 1) => {
    const m = K.buatBenda(id, n > 1 ? 3 / n + .12 : 2.9 * kecil(id), n > 1 ? 1.7 : 2.35), g = new THREE.Group().add(m), x = n > 1 ? (k - (n - 1) / 2) * (3 / n) : 0, tuju = kereta.muatan[soalKe].getWorldPosition(V(0, 0, 0)); tuju.x += x;
    g.position.copy(dari); adegan.add(g); terbang.push({ g, dari: dari.clone(), ke: tuju, u: 0, skala, induk: kereta.muatan[soalKe], x });
  };
  const isiGerbong = d => { kereta.muatan.forEach((g, i) => { g.clear(); if (d) g.add(K.buatBenda(DAERAH[d - 1].isi[URUT[i]].id, 2.9 * kecil(DAERAH[d - 1].isi[URUT[i]].id), 2.35)); }); };

  const tanya = () => {
    fase = 'pilih'; butuhBantuan = false; sudah = []; jalan = null; laju = 0; $('kartu').classList.remove('fakta', 'mati', 'baru'); pasangPilihan(); gambarKartu(soal().tulis); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); K.suara.ucap(soal().tulis);
  };
  // Kereta berjalan ke stasiun berikutnya
  const tiba = (dari, lama) => { s = dari; jalan = { dari, ke: soalKe * JARAK, u: 0, lama, rem: false }; stasiunDi = soalKe * JARAK; fase = 'jalan'; sembunyi('kartu', 'berangkat'); };
  const berangkat = () => {
    if (layar !== 'main' || fase !== 'benar') return; K.suara.main('peluit'); hembus(5, 1.3); buangPilihan(); K.suara.ucap(''); $('petunjuk').textContent = '';
    if (soalKe === L.soal.length - 1) { fase = 'jalan'; sembunyi('kartu', 'berangkat'); jalan = { dari: s, ke: s + JARAK, u: 0, lama: 6 }; nanti(1.9, menang); return; }
    soalKe++; tiba(s, tenang ? 2.6 : 4.4); stasiunDi = (soalKe - 1) * JARAK;
  };
  const keliru = i => {
    salah++; butuhBantuan = true; K.suara.main('keliru'); gambarKartu(soal().petunjuk); K.suara.ucap(soal().petunjuk); tombol(i)?.classList.add('salah'); if (opsi[i]) opsi[i].goyang = 1; if (soal().mode === 'peta') namaPin();
    const n = salah > 4 ? 1 : salah > 1 ? 2 : 3; if (n !== jumlahBintang) { jumlahBintang = n; gambarBintang(); }
  };
  const lepas = (o, k, n) => { naikkan(o.id, o.g.position, k, n, 1.1); o.pergi = true; o.g.visible = false; o.label.classList.add('pergi'); pancar(V(o.g.position.x, K.PERON + 1.2, o.g.position.z), 22, PESTA, 4, 5, .9); };
  const tekan = i => {
    if (layar !== 'main' || fase !== 'pilih') return; const S = soal(), o = opsi[i]; if (S.mode === 'benda' && (!o || o.u < .5 || o.pergi) || i >= S.pilihan.length) return; $('petunjuk').textContent = '';
    if (!S.benar.includes(i)) return keliru(i);
    tombol(i)?.classList.add('betul');
    if (S.banyak) {
      lepas(o, sudah.length, S.benar.length); sudah.push(i); K.suara.main('benar'); if (sudah.length < S.benar.length) { butuhBantuan = false; const sisa = S.benar.length - sudah.length; gambarKartu(`${BENDA[o.id].nama} naik! Tinggal ${sisa} lagi.`); K.suara.ucap(`${BENDA[o.id].nama}. Tinggal ${sisa} lagi.`); return; }
    } else if (S.beda) { o.pergi = true; o.tolak = true; o.label.classList.add('pergi'); opsi.filter(x => x !== o).forEach((x, k) => lepas(x, k, 3)); }
    else if (o) lepas(o, 0, 1); else { const dari = pajangan ? pajangan.g.position.clone() : V(0, K.PERON + 1, K.PERON_Z); if (pajangan) { pajangan.g.visible = false; } pancar(dari.clone().setY(3), 30, PESTA, 4, 5, 1); naikkan(S.barang[0], dari, 0, 1, 1.4); }
    fase = 'benar'; butuhBantuan = false; K.suara.main('benar'); opsi.forEach(x => { if (!x.pergi) { x.pergi = true; x.label.classList.add('pergi'); } }); if (S.mode === 'peta') namaPin();
    nanti(S.mode === 'peta' ? 1.3 : .75, () => {
      if (S.mode === 'asal') K.tulisStasiun(DAERAH[BENDA[S.barang[0]].daerah].nama);
      if (S.mode !== 'benda') { $('jawaban').innerHTML = ''; sembunyi('papan-peta'); }
      gambarKartu(S.fakta); $('kartu').classList.add('fakta'); const b = BENDA[S.barang[0]]; if (S.barang.length === 1 && b?.jenis === 'musik') { K.suara.main('alat', b.id); nanti(1.5, () => fase === 'benar' && K.suara.ucap(S.fakta)); } else K.suara.ucap(S.fakta);
      $('berangkat').lastElementChild.textContent = soalKe === L.soal.length - 1 ? 'Tuut! Selesai' : 'Tuut! Berangkat'; tampil('berangkat');
    });
  };

  const bersihkan = () => { pesta = false; tugas = []; jalan = null; buangPilihan(); terbang.forEach(b => adegan.remove(b.g)); terbang = []; pameran.forEach(m => adegan.remove(m)); pameran = []; isiGerbong(); sembunyi('kartu', 'berangkat'); };
  const siapkan = l => {
    level = l; L = window.Level.susun(l); bersihkan(); K.pasangTema(adegan, L.dunia); t = 0; s = 0; laju = 0; stasiunDi = null; salah = 0; soalKe = 0; jumlahBintang = 3;
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang();
  };
  // Di HP: layar penuh dan mendatar. iPhone tidak mengizinkan kunci arah, jadi di sana muncul ajakan memutar HP.
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('petunjuk').textContent = ''; $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); siapkan(l); layar = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'buku', 'lemari'); tampil('hud');
    K.suara.mulai(); K.suara.main('peluit'); tiba(-46, tenang ? 1.6 : 2.8); papanNama(); if (l % 10 === 1) { const n = DAERAH[L.dunia].nama; $('petunjuk').textContent = `Selamat datang di ${n}!`; K.suara.ucap(`Selamat datang di ${n}!`); } else $('petunjuk').textContent = '';
    gerakKamera(0, true); render.compile(adegan, kamera); document.activeElement?.blur();
  };
  const menang = () => {
    layar = 'menang'; const n = jumlahBintang, d = L.dunia, baru = kemajuan.bintang[level] === undefined;
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul'); buangPilihan();
    const piala = baru && selesai(d) === 10, juara = baru && dapatMahkota(), nama = DAERAH[d].nama; mahkota.visible = dapatMahkota(); pesta = piala; $('menang').classList.toggle('piala', piala);
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    if (piala) pameran = [K.buatPiala(d), ...(juara ? [K.buatMahkota()] : [])].map((m, i) => { m.userData = { u: 0, besar: i ? .9 : 1.15, i, dua: juara }; adegan.add(m); return m; });
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat mahkota!' : piala ? 'Kamu dapat piala!' : `Level ${level} selesai!`; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? 'Kamu sudah keliling Indonesia! Kancil sekarang memakai mahkotamu.' : piala ? `10 level ${nama} selesai semua` : selesai(d) < 10 ? `Piala: ${selesai(d)} dari 10 level` : '';
    $('barang-level').innerHTML = piala ? '<button data-lemari>Lihat lemari piala</button>' : '';
    K.suara.main(piala ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus level selesai semua. Kamu dapat mahkota!' : piala ? `Selamat! Kamu dapat piala ${nama}.` : `Hore! Level ${level} selesai.`);
  };

  // ---------- Layar pilih level, buku daerah, lemari piala, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); };
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, d) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${DAERAH[d].nama}${selesai(d) === 10 ? `<img src="${gambarHadiah(d + 1)}" alt=", piala didapat">` : ''}</h3><p>${URUT.map(j => DAERAH[d].isi[j].nama).join(', ')}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const bukaBuku = () => {
    bukaLembar('buku');
    $('buku-isi').innerHTML = DAERAH.map((D, d) => { const [x, y] = K.petaPosisi(D.pin); return `<section><div class="daerah"><div class="peta-mini">${K.petaGambar}<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%"></i></div><div><h3>${D.nama}</h3><p>${D.letak}</p></div></div><div class="isi-daerah">${URUT.map(j => { const b = D.isi[j]; return `<button data-b="${b.id}"><img src="${gambarBenda(b.id)}" alt="" loading="lazy" width="256" height="256"><em>${window.Level.awalBesar(b.sebut || JENIS[j])}</em><b>${b.nama}</b><span>${b.fakta}</span></button>`; }).join('')}</div></section>`; }).join('');
    $('buku-gulir').scrollTop = 0; $('buku-isi').children[L.dunia]?.scrollIntoView({ block: 'start' });
  };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotak = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotak('mahkota', dapatMahkota(), 'Mahkota Kancil', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + DAERAH.map((D, d) => kotak(d + 1, selesai(d) === 10, D.nama, selesai(d) === 10 ? 'Tamat!' : `${selesai(d)} dari 10 level`)).join('');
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
    if (e.code === 'Space' && layar === 'main' && fase === 'benar' && !$('berangkat').classList.contains('mati') && document.activeElement !== $('berangkat')) { e.preventDefault(); berangkat(); }
  });
  const cari = e => { titik.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); bidik.setFromCamera(titik, kamera); return bidik.intersectObjects(opsi.filter(o => !o.pergi).map(o => o.sentuh))[0]?.object.userData.i; };
  $('layar').addEventListener('pointerdown', e => { if (layar !== 'main') return; if (fase === 'jalan') { K.suara.main('peluit'); hembus(4, 1.2); return; } const i = cari(e); if (i !== undefined) tekan(i); });
  $('layar').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') $('layar').classList.toggle('pilih', layar === 'main' && fase === 'pilih' && cari(e) !== undefined); });
  for (const id of ['jawaban', 'papan-peta']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) tekan(+b.dataset.i); });
  $('berangkat').addEventListener('click', berangkat);
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(kemajuan.terakhir)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-buku', 'buka-buku2'].forEach(i => $(i).addEventListener('click', bukaBuku)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari));
  ['peta-kembali', 'buku-kembali', 'lemari-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar));
  $('barang-level').addEventListener('click', e => { if (e.target.closest('[data-lemari]')) bukaLemari(); });
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  $('buku-isi').addEventListener('click', e => { const b = BENDA[e.target.closest('button')?.dataset.b]; if (!b) return; K.suara.siap(); if (b.jenis === 'musik') { K.suara.main('alat', b.id); if (K.suara.adaUcapan) setTimeout(() => layar === 'buku' && K.suara.ucap(`${b.nama}. ${b.fakta}`), 1400); } else K.suara.ucap(`${b.nama}. ${b.fakta}`); });
  $('kartu').addEventListener('click', () => K.suara.ucap($('kartu-teks').textContent));
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  const tulisSuara = () => { $('suara').classList.toggle('senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); };
  $('suara').addEventListener('click', () => { K.suara.ganti(); tulisSuara(); }); tulisSuara();

  // ---------- Kamera ----------
  const lihat = V(0, 0, 0), kPos = V(0, 0, 0), kLihat = V(0, 0, 0); let dekat = 0;
  const gerakKamera = (dt, langsung) => {
    const T = tegak(), lebar = kamera.aspect;
    if (layar === 'judul') { if (T) { kPos.set(15.5, 4.6, 15); kLihat.set(6.6, 1.2, 0); } else { kPos.set(18.5, 4, 12.5); kLihat.set(4.6, 1.9, 0); } }
    else if (layar === 'menang') { if (T) { kPos.set(9, 4.5, 24); kLihat.set(4.4, 1.6, 0); } else if (pesta) { kPos.set(13, 4.2, 16.5); kLihat.set(3.4, 2.3, 0); } else { kPos.set(8, 5.2, 21); kLihat.set(1.2, 2.5, 0); } }
    else {
      const g = K.LETAK_GERBONG[soalKe], x = fase === 'benar' ? g * (T ? 1 : .55) : 0, d = fase === 'benar' ? 1 : 0, j = lebar < 1.5 && !T ? 1.5 / lebar : 1; // layar hampir persegi: kamera mundur
      if (T) { kPos.set(x, 11.5, 21.5 - d * 2); kLihat.set(x, 1.7 + (opsi.length > 2 ? 0 : -.6), 1.6); } else { kPos.set(x, (7.7 - d * 1.5) * j, (18 - d * 2.4) * j); kLihat.set(x, 1.95 + d * .4, 0); }
      if (fase === 'jalan') { kPos.x += T ? 6 : 1.6; kLihat.x += T ? 6 : 1.2; kPos.y -= 1.6; kLihat.y += .5; }
    }
    if (langsung) { kamera.position.copy(kPos); lihat.copy(kLihat); } else { const u = 1 - Math.exp(-dt * 2.6); kamera.position.lerp(kPos, u); lihat.lerp(kLihat, u); }
    kamera.lookAt(lihat); kamera.updateMatrixWorld();
  };

  // ---------- Langkah permainan ----------
  let kembang = 0, layarLama = null, cusDi = 0;
  const pegas = u => u < 1 ? Math.max(.001, 1 - Math.pow(1 - Math.max(0, u), 3) * Math.cos(Math.max(0, u) * 9)) : 1;
  const langkah = dt => {
    document.body.classList.toggle('main', layar === 'main'); // di HP, tombol suara hanya tampil di luar permainan
    if (layarLama !== layar) { if (!['peta', 'jeda', 'buku', 'lemari'].includes(layar)) { const balik = layarLama === null || layarLama === 'judul' || layar === 'judul'; layarLama = layar; if (balik) gerakKamera(0, true); } }
    if (['peta', 'jeda', 'buku', 'lemari'].includes(layar)) return;
    t += dt; K.waktu.value = t; const siap = tugas.filter(x => x.s <= t); tugas = tugas.filter(x => x.s > t); siap.forEach(x => x.f());
    const lama = s;
    if (layar !== 'main') { laju += (7.5 - laju) * Math.min(1, dt * 1.2); s += laju * dt; }
    else if (jalan) {
      const j = jalan, awal = j.dari < 0; j.u = Math.min(1, j.u + dt / j.lama); const u = j.u, h = awal ? 1 - Math.pow(1 - u, 2.6) : u * u * u * (u * (u * 6 - 15) + 10); s = j.dari + (j.ke - j.dari) * h; laju = dt ? (s - lama) / dt : 0;
      if (stasiunDi !== null && s - stasiunDi > JARAK / 2) { stasiunDi = soalKe * JARAK; papanNama(); }
      if (u > .72 && !j.rem && j.ke === soalKe * JARAK) { j.rem = true; K.suara.main('rem'); }
      if (u >= 1 && j.ke === soalKe * JARAK) { K.suara.main('lonceng'); $('petunjuk').textContent = level < 3 && soalKe === 0 ? matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Klik jawabannya' : 'Sentuh jawabannya' : ''; tanya(); }
    }
    if (layar === 'main' && s - cusDi > 3.4 || s < cusDi) { cusDi = s; if (laju > 1) K.suara.main('cus'); }
    kereta.gerak(s, t, laju); K.gerakDunia(t, s, stasiunDi); gerakUap(dt, laju);
    kancil.gerak(t, { senang: layar !== 'main' || fase === 'benar' });
    opsi = opsi.filter(o => {
      o.u += dt * 2.4; o.goyang = Math.max(0, o.goyang - dt * 2); if (o.pergi) o.hilang = (o.hilang || 0) + dt * 2.6;
      o.g.scale.setScalar(Math.max(.001, pegas(o.u) * (1 - Math.min(1, o.hilang || 0)))); if (o.tolak) o.g.position.z += dt * 5;
      o.isi.rotation.set(0, Math.sin(t * 1.1 + o.g.position.x) * .16, Math.sin(o.goyang * 18) * o.goyang * .13);
      if (o.hilang >= 1) adegan.remove(o.g); return !(o.hilang >= 1);
    });
    if (pajangan) { pajangan.u += dt * 2; pajangan.g.scale.setScalar(pegas(pajangan.u)); pajangan.g.rotation.y = Math.sin(t * .9) * .4; }
    terbang = terbang.filter(b => {
      b.u = Math.min(1, b.u + dt / .8); const u = b.u, h = u * u * (3 - 2 * u); b.g.position.lerpVectors(b.dari, b.ke, h); b.g.position.y += Math.sin(u * Math.PI) * 2.4; b.g.scale.setScalar(b.skala + (1 - b.skala) * h); b.g.rotation.y = (1 - h) * h * 5;
      if (u >= 1) { b.g.position.set(b.x, 0, 0); b.g.rotation.y = 0; b.induk.add(b.g); return false; } return true;
    });
    kereta.muatan.forEach((g, i) => { if (layar !== 'main') g.position.y = K.LANTAI + Math.max(0, Math.sin(t * 6 - i * 1.1)) * .16; else g.position.y = K.LANTAI; });
    pameran.forEach(m => {
      const d = m.userData, u = d.u = Math.min(1, d.u + dt * 1.1), a = V(tegak() ? 0 : .42, tegak() ? -.12 : -.42, .5).unproject(kamera).sub(kamera.position).normalize(); // piala berdiri di depan kamera
      m.position.copy(kamera.position).addScaledVector(a, tegak() ? 13 : 10.5); if (d.dua) m.position.addScaledVector(V(1, 0, 0).applyQuaternion(kamera.quaternion), d.i ? 1.45 : -1.45); if (d.i) m.position.y += .9 + Math.sin(t * 2) * .12; m.scale.setScalar(d.besar * pegas(u)); m.rotation.y = Math.atan2(kamera.position.x - m.position.x, kamera.position.z - m.position.z) + Math.sin(t * 1.1 + d.i) * .5 + (1 - u) * 6;
    });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .6; pancar(V(2 + (Math.random() - .5) * 16, 6 + Math.random() * 2.5, -3 - Math.random() * 3), 40, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 5, 3.5, 1.5, 1.3); K.suara.main('letus'); }
    gerakPartikel(dt, t); gerakKamera(dt); if (opsi.length) pasangLabel();
  };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.5 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.fov = kamera.aspect < .8 ? 58 : 42; kamera.updateProjectionMatrix(); };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TAHAP = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let turun = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { turun = K.batas(localStorage.getItem('kereta-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TAHAP[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('kereta-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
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

  // Kalau HP diputar, letak pilihan disusun lagi
  addEventListener('resize', () => { bagiPilihan(); gerakKamera(0, true); });

  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; };
  const layarAwal = () => { siapkan(kemajuan.terakhir); K.tulisStasiun(DAERAH[L.dunia].nama); isiGerbong(L.dunia + 1); laju = 7.5; tulisMain(); langkah(.016); gerakKamera(0, true); };
  document.fonts?.load('900 100px Grandstander', 'Aa').then(papanNama, () => {});
  ukur(); layarAwal();
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    layar = 'judul'; sembunyi('layar-jeda'); tampil('judul'); layarAwal();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.KERETA = {
    langkah, mainkan, tekan, adegan, render, kamera, gambar: () => { render.shadowMap.needsUpdate = true; render.render(adegan, kamera); }, berhenti: () => { henti = true; },
    status: () => ({ layar, fase, level, soalKe, salah, bintang: jumlahBintang, sudah: [...sudah], soal: soal(), kartu: $('kartu-teks').textContent, siap: fase === 'pilih' && opsi.every(o => o.u >= .5), muatan: kereta.muatan.map(g => g.children.length), info: { ...render.info.render } })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
