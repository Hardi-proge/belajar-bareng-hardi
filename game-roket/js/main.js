// Alur permainan, kendali, kamera, dan tampilan.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), { BENDA, DUNIA, TAMBAHAN, PLANET, JUMLAH_LEVEL } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, tetikus = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.02;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(42, 1, .1, 700);
  K.buatAngkasa(adegan);

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {}, koin: 0, warna: 0 };
  try {
    const d = JSON.parse(localStorage.getItem('roket-kemajuan'));
    if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); kemajuan.koin = Math.max(0, d.koin | 0); const w = d.warna | 0; if (K.WARNA_ROKET[w]?.butuh <= kemajuan.koin) kemajuan.warna = w; }
  } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('roket-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  // Level pertama tiap dunia selalu terbuka, supaya anak bisa memilih planet yang ingin dikunjungi
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined;

  // Piala: 10 level sebuah dunia selesai semua. Mahkota: 100 level selesai semua, lalu dipakai Kancil.
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;

  const roket = K.buatRoket(kemajuan.warna), kancil = K.buatKancil(), mahkota = K.buatMahkota(); adegan.add(roket.akar);
  kancil.akar.rotation.y = Math.PI; roket.kabin.add(kancil.akar);
  mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02); kancil.kepala.add(mahkota); mahkota.visible = dapatMahkota(); // dipakai setelah 100 level tamat

  // ---------- Partikel ----------
  const NP = 300, partikel = new THREE.InstancedMesh(K.geoBintang.clone().scale(.42, .42, .42), new THREE.MeshBasicMaterial({ toneMapped: false }), NP), daftarP = [], bantu = new THREE.Object3D();
  partikel.frustumCulled = false; adegan.add(partikel);
  for (let i = 0; i < NP; i++) { daftarP.push({ u: 0, p: V(0, 0, 0), v: V(0, 0, 0), g: 0, s: 1, lama: 1 }); partikel.setColorAt(i, new THREE.Color('#fff')); }
  let iP = 0;
  const PESTA = ['#ff5a4d', '#ffc629', '#38c6b8', '#9d8bff', '#ff8fb3', '#fff6e0'], warnaP = new THREE.Color();
  const pancar = (pos, n, warna, laju = 3, g = 0, lama = .8, s = 1) => {
    for (let i = 0; i < n; i++) {
      const o = daftarP[iP], a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), l = laju * (.5 + Math.random() * .6);
      o.p.copy(pos); o.v.set(Math.sin(b) * Math.cos(a) * l, Math.cos(b) * l, Math.sin(b) * Math.sin(a) * l);
      o.g = g; o.u = o.lama = lama * (.7 + Math.random() * .6); o.s = s; partikel.setColorAt(iP, warnaP.set(warna[i % warna.length])); iP = (iP + 1) % NP;
    }
    partikel.instanceColor.needsUpdate = true;
  };
  const gerakPartikel = (dt, t) => {
    partikel.visible = daftarP.some(o => o.u > 0); if (!partikel.visible) return;
    daftarP.forEach((o, i) => {
      if (o.u > 0) { o.u -= dt; o.v.y -= o.g * dt; o.v.multiplyScalar(1 - dt * 1.2); o.p.addScaledVector(o.v, dt); }
      bantu.position.copy(o.p); bantu.rotation.set(t * 3 + i, t * 2 + i * 2, i); bantu.scale.setScalar(o.u > 0 ? o.s * Math.min(1, o.u / o.lama * 2) : 0);
      bantu.updateMatrix(); partikel.setMatrixAt(i, bantu.matrix);
    });
    partikel.instanceMatrix.needsUpdate = true;
  };

  // ---------- Tampilan ----------
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const gambarBenda = n => `gambar/benda/${n}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`, gambarRoket = n => `gambar/roket/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(4, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = id => $(id).classList.remove('mati');

  // ---------- Keadaan ----------
  // fase: terbang (mengambil bintang), datang (planet mendekat), pilih, menuju (roket ke planet), benar (mengitari planet)
  let layar = 'judul', fase = 'terbang', level = 1, L, soalKe = 0, t = 0, tugas = [], salah = 0, jumlahBintang = 3, opsi = [], sudah = [], butuhBantuan = false, lanjutKe = 1, pesta = false, pameran = [], hiasan = [];
  let laju = 0, jarak = 0, tujuan = null, uMenuju = 0, orbit = 0, benjol = 0, tinggal = [];
  const nanti = (d, f) => tugas.push({ s: t + d, f }), soal = () => L.soal[soalKe], tegak = () => innerWidth < innerHeight;

  const gambarKartu = teks => { $('kartu').classList.toggle('bantu', butuhBantuan); $('kartu-teks').textContent = teks; };
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };
  $('koin').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg><b></b>';
  const gambarKoin = naik => { const e = $('koin'); e.lastChild.textContent = kemajuan.koin; e.setAttribute('aria-label', `Bintang kecil: ${kemajuan.koin}`); if (naik) { e.classList.remove('naik'); void e.offsetWidth; e.classList.add('naik'); } };
  const gambarBarisan = () => { // deretan planet; tempat yang ditanyakan dikosongkan
    const S = soal(), j = S.jalur, isi = fase === 'benar' || fase === 'menuju', lihat = typeof j === 'string' || j && (L.dunia < 5 || butuhBantuan || S.dibantu || isi);
    if (butuhBantuan) S.dibantu = true; $('barisan').classList.toggle('mati', !lihat); if (!lihat) return;
    $('barisan').innerHTML = ['matahari', ...PLANET].map(id => id === j && !isi ? '<div class="kosong"><i>?</i></div>' : `<div class="${id === j || S.urut && sudah.some(i => S.pilihan[i] === id) ? 'isi' : ''}"><img src="${gambarBenda(id)}" alt="">${BENDA[id].nama}</div>`).join('');
  };

  // ---------- Bintang, batu, gerbang, dan teman di jalur terbang ----------
  const JARAK = 146, NB = 26, bintangJalur = new THREE.InstancedMesh(K.bagian(K.geoBintang, '#ffc629', undefined, undefined, 1.35), K.bahan({ emissive: '#b87400', emissiveIntensity: .55 }), NB), batuJalur = new THREE.InstancedMesh(K.geoBatu(), K.bahanUmum, 8);
  bintangJalur.frustumCulled = batuJalur.frustumCulled = false; adegan.add(bintangJalur, batuJalur);
  const gerbang = new THREE.Group(); { const a = new THREE.Mesh(new THREE.TorusGeometry(2.2, .2, 14, 48), new THREE.MeshStandardMaterial({ color: '#7ff0e4', emissive: '#22b8b0', emissiveIntensity: .8, roughness: .4 })), b = new THREE.Mesh(new THREE.TorusGeometry(2.55, .06, 8, 48), new THREE.MeshBasicMaterial({ color: '#fff6c8', toneMapped: false })); gerbang.add(a, b); } adegan.add(gerbang);
  const teman = {}; let temanKini = null, lewat = null, jalur = { bintang: [], batu: [], gerbang: null };
  const kemudi = V(0, 0, 0), arah = V(0, 0, 0), tekanan = new Set(); // kemudi: letak yang dituju; arah: laju menyamping
  const luas = () => tegak() ? { x: 2.5, a: -2.4, b: 3.4 } : { x: 5.6, a: -2.3, b: 2.9 };
  const susunJalur = () => {
    const { x: X, a, b } = luas(), acak = (p, q) => p + Math.random() * (q - p), B = [], R = [];
    for (let k = 0; k < 3; k++) { // tiga barisan bintang: lurus, melengkung, atau berkelok
      const z = -50 - k * 34, x0 = acak(-X, X) * .8, y0 = acak(a, b) * .8, pola = Math.random() * 4 | 0, s = x0 > 0 ? -1 : 1;
      for (let i = 0; i < 6; i++) { const u = i / 5; B.push({ x: K.batas(x0 + s * (pola === 0 ? 0 : pola === 1 ? u * X * 1.2 : pola === 2 ? Math.sin(u * 5) * X * .35 : u * X), -X, X), y: K.batas(y0 + (pola === 1 ? Math.sin(u * 3.1) * 2 : pola === 3 ? (y0 > 0 ? -1 : 1) * u * 2.4 : 0), a, b), z: z - i * 3.4, ada: true }); }
    }
    for (let i = 0; i < K.TEMA[L.dunia].batu; i++) for (let coba = 0; coba < 12; coba++) { const o = { x: acak(-X, X), y: acak(a, b), z: -58 - i * 90 / K.TEMA[L.dunia].batu - acak(0, 8), r: acak(.65, 1.15), vx: 0, vy: 0, kena: false, p: acak(0, 6) }; if (B.every(q => Math.abs(q.z - o.z) > 5 || Math.hypot(q.x - o.x, q.y - o.y) > 3)) { R.push(o); break; } }
    jalur = { bintang: B, batu: R, gerbang: { x: acak(-X, X) * .6, y: acak(a, b) * .5, z: -160, kena: 0 } };
    const j = ['monyet', 'gajah', 'kura'][(level + soalKe) % 3]; if (temanKini) adegan.remove(temanKini.akar); temanKini = teman[j] ||= K.buatGelembung(j); const s = Math.random() < .5 ? -1 : 1; temanKini.akar.position.set(s * (X + 2.6), acak(0, 2.5), -acak(75, 110)); adegan.add(temanKini.akar);
    if (lewat) adegan.remove(lewat.akar); const id = [...PLANET, 'bulan'].filter(p => p !== soal().tujuan)[(level * 3 + soalKe * 5) % 8]; lewat = K.buatPlanet(id, id === 'saturnus' ? 9 : 12); lewat.akar.position.set(-s * 32, acak(-4, 12), -250); adegan.add(lewat.akar); // planet yang dilewati
  };
  const bersihkanJalur = () => { jalur = { bintang: [], batu: [], gerbang: null }; if (temanKini) adegan.remove(temanKini.akar); if (lewat) adegan.remove(lewat.akar); temanKini = lewat = null; gambarJalur(); };
  const gambarJalur = () => {
    for (let i = 0; i < NB; i++) { const o = jalur.bintang[i]; bantu.position.set(o?.x || 0, o?.y || 0, o?.z || 0); bantu.rotation.set(0, t * 3 + i * .5, 0); bantu.scale.setScalar(o?.ada && o.z < 9 ? 1 : 0); bantu.updateMatrix(); bintangJalur.setMatrixAt(i, bantu.matrix); } bintangJalur.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 8; i++) { const o = jalur.batu[i]; bantu.position.set(o?.x || 0, o?.y || 0, o?.z || 0); bantu.rotation.set(t * .8 + i, t * .6 + i * 2, 0); bantu.scale.setScalar(o && o.z < 9 ? o.r : 0); bantu.updateMatrix(); batuJalur.setMatrixAt(i, bantu.matrix); } batuJalur.instanceMatrix.needsUpdate = true;
    const g = jalur.gerbang; gerbang.visible = !!g && g.z < 9; if (g) { gerbang.position.set(g.x, g.y, g.z); gerbang.children[1].rotation.z = t; gerbang.scale.setScalar(1 + g.kena * .6); }
  };
  const tambahKoin = n => { const lama = kemajuan.koin; kemajuan.koin += n; gambarKoin(true); const w = K.WARNA_ROKET.findIndex(x => x.butuh > lama && x.butuh <= kemajuan.koin); if (w > 0) { simpan(); $('petunjuk').textContent = `Roket ${K.WARNA_ROKET[w].nama} terbuka! Lihat di garasi.`; K.suara.main('cincin'); nanti(3.5, () => { $('petunjuk').textContent = ''; }); } };
  const gerakJalur = dt => {
    const p = roket.akar.position, d = laju * dt; let iB = 0;
    jalur.bintang.forEach((o, i) => { const z0 = o.z; o.z += d; if (o.ada && fase === 'terbang' && z0 < 2 && o.z > -2.2 && Math.hypot(o.x - p.x, o.y - p.y - .3) < 1.9) { o.ada = false; iB = i; tambahKoin(1); K.suara.main('ambil', iB); pancar(V(o.x, o.y, -1), 7, ['#ffc629', '#fff6c8'], 4, 0, .45, .7); } });
    jalur.batu.forEach(o => {
      o.z += d; o.x += o.vx * dt; o.y += o.vy * dt; if (o.kena || fase !== 'terbang' || Math.abs(o.z) > 1.8 || Math.hypot(o.x - p.x, o.y - p.y) > o.r + 1) return;
      o.kena = true; const s = o.x >= p.x ? 1 : -1; o.vx = s * 12; o.vy = 5; o.z = -2; benjol = 1; arah.x -= s * 7; laju *= .45; K.suara.main('tabrak'); pancar(V((o.x + p.x) / 2, (o.y + p.y) / 2, -1), 14, ['#fff6e0', '#ffb52e', '#a08aa0'], 6, 0, .5, .8);
    });
    const g = jalur.gerbang; if (g) { const z0 = g.z; g.z += d; if (g.kena) g.kena = Math.min(3, g.kena + dt * 4); else if (z0 < 0 && g.z >= 0 && Math.hypot(g.x - p.x, g.y - p.y) < 2.3) { g.kena = .1; tambahKoin(5); seru('+5'); K.suara.main('cincin'); pancar(V(g.x, g.y, 0), 30, PESTA, 8, 0, .8, 1); } }
    if (temanKini) { temanKini.akar.position.z += d * .85; temanKini.gerak(t); if (temanKini.akar.position.z > 14) { adegan.remove(temanKini.akar); temanKini = null; } }
    if (lewat) { lewat.akar.position.z += d * 1.75; lewat.gerak(t); if (lewat.akar.position.z > 30) { adegan.remove(lewat.akar); lewat = null; } }
    gambarJalur();
  };

  // ---------- Planet pilihan ----------
  const kotakSentuh = new THREE.MeshBasicMaterial({ visible: false }), bolaSentuh = new THREE.SphereGeometry(1, 12, 8), bidik = new THREE.Raycaster(), titik = new THREE.Vector2(), Z = -14;
  const buangOpsi = () => { [...opsi, ...tinggal].forEach(o => { adegan.remove(o.g); o.label?.remove(); }); opsi = []; tinggal = []; $('pilihan').innerHTML = ''; sembunyi('barisan'); };
  const bagiPilihan = () => { // satu baris di layar mendatar, dua kolom di layar tegak
    if (!opsi.length) return; const n = opsi.length, T = tegak(), S = soal(), kolom = T ? Math.min(2, n) : n, tinggi = 2 * 26.5 * Math.tan(kamera.fov * Math.PI / 360), lebar = tinggi * kamera.aspect, celah = Math.min(T ? 9 : 8.8, lebar * .93 / kolom), baris = Math.ceil(n / kolom), adaJalur = !!S.jalur;
    const r = Math.min(T ? 2.9 : adaJalur ? 2.5 : 3.1, celah * .4), lega = T ? 7.6 : 0;
    opsi.forEach((o, i) => {
      const b = Math.floor(i / kolom), isi = Math.min(kolom, n - b * kolom), q = BENDA[o.id].besar, k = o.id === 'saturnus' ? .72 : o.id === 'komet' ? .85 : 1;
      o.celah = celah; o.r = r * (S.skala ? q * (T ? 1.05 : 1.12) : (.72 + .28 * q) * k); o.alas = r; o.pos.set((i % kolom - (isi - 1) / 2) * celah, T ? 1 + ((baris - 1) / 2 - b) * lega : adaJalur ? 2.6 : 2.1, Z); o.sentuh.scale.setScalar(Math.max(o.r * 1.1, Math.min(celah * .46, 2.6)));
    });
  };
  const pasangLabel = () => opsi.forEach(o => {
    if (!o.label) return; const p = o.pos, a = V(p.x, p.y - Math.max(o.r * 1.12, soal().skala ? o.alas * .8 : 0), p.z).project(kamera), b = V(p.x + o.celah * .96, p.y, p.z).project(kamera);
    const lebar = Math.round(Math.min((b.x - a.x) / 2 * innerWidth, (1 - Math.abs(a.x)) * innerWidth - 16));
    if (Math.abs(lebar - (o.lebar || 0)) > 1 || o.teks !== o.label.textContent) { // nama panjang dikecilkan sampai tidak menyentuh tetangganya
      o.lebar = lebar; o.teks = o.label.textContent; o.label.style.setProperty('--lebar', `${lebar}px`); o.label.style.fontSize = '';
      for (let u = parseFloat(getComputedStyle(o.label).fontSize); o.label.offsetWidth > lebar && u > 14; u--) o.label.style.fontSize = `${u - 1}px`;
    }
    const x = (a.x + 1) / 2 * innerWidth, y = Math.min((1 - a.y) / 2 * innerHeight, innerHeight - o.label.offsetHeight - 12); o.label.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`;
  });
  const namai = (o, no) => { o.label.textContent = (no ? `${no}. ` : '') + BENDA[o.id].nama; };
  const datangkan = () => {
    fase = 'datang'; const S = soal(); buangOpsi(); sudah = []; butuhBantuan = false; K.suara.main('datang');
    opsi = S.pilihan.map((id, i) => {
      const g = new THREE.Group(), p = K.buatPlanet(id), sentuh = new THREE.Mesh(bolaSentuh, kotakSentuh); sentuh.userData.i = i; g.add(p.akar, sentuh); adegan.add(g);
      const label = document.createElement('button'); label.textContent = S.nama ? BENDA[id].nama : i + 1; if (!S.nama) label.setAttribute('aria-label', `Pilihan ${i + 1}`); label.addEventListener('click', () => tekan(i)); $('pilihan').append(label); label.style.opacity = 0;
      return { id, g, p, sentuh, label, pos: V(0, 0, 0), u: -i * .13, goyang: 0, hilang: 0, r: 1 };
    });
    bagiPilihan(); $('petunjuk').textContent = '';
    $('kartu').classList.remove('fakta', 'mati', 'baru'); gambarKartu(S.tulis); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); gambarBarisan(); K.suara.ucap(S.tulis);
  };

  // ---------- Terbang, memilih, lalu mengitari planet ----------
  const terbang = () => { fase = 'terbang'; jarak = 0; susunJalur(); sembunyi('kartu', 'berangkat', 'barisan'); };
  const berangkat = () => {
    if (layar !== 'main' || fase !== 'benar') return; K.suara.main('roket'); K.suara.ucap(''); $('petunjuk').textContent = ''; sembunyi('berangkat', 'kartu', 'barisan');
    if (soalKe === L.soal.length - 1) { menang(); return; }
    opsi.forEach(o => { o.label.remove(); if (o === tujuan) tinggal.push(o); else adegan.remove(o.g); }); opsi = []; tujuan = null; soalKe++; terbang();
  };
  const keliru = i => {
    const S = soal(), o = opsi[i], n = BENDA[o.id].nama; salah++; butuhBantuan = true; K.suara.main('keliru'); o.label.classList.add('salah'); if (!S.nama) namai(o); o.goyang = 1;
    const teks = S.urut && S.benar.includes(i) ? `Itu ${n}. Masih ada yang lebih dekat dengan Matahari.` : `Itu ${n}. ${S.petunjuk}.`; gambarKartu(teks); K.suara.ucap(teks); gambarBarisan(); if (S.urut) nanti(.9, () => o.label.classList.remove('salah'));
    const b = salah > 4 ? 1 : salah > 1 ? 2 : 3; if (b !== jumlahBintang) { jumlahBintang = b; gambarBintang(); }
  };
  const tekan = i => {
    if (layar !== 'main' || fase !== 'pilih') return; const S = soal(), o = opsi[i]; if (!o || sudah.includes(i)) return; $('petunjuk').textContent = '';
    if (S.urut ? S.benar[sudah.length] !== i : !S.benar.includes(i)) return keliru(i);
    sudah.push(i); o.label.classList.remove('salah'); o.label.classList.add('betul'); o.senang = 1; namai(o, S.urut ? sudah.length : 0); K.suara.main('benar'); pancar(o.pos.clone().setZ(Z + 3), 24, PESTA, 8, 0, .9, 1.3); butuhBantuan = false;
    if (sudah.length < S.benar.length) { const teks = `${BENDA[o.id].nama}, betul! Tinggal ${S.benar.length - sudah.length} lagi.`; gambarKartu(teks); K.suara.ucap(teks); gambarBarisan(); return; }
    fase = 'menuju'; tujuan = o; uMenuju = 0; if (!S.nama) opsi.forEach(x => namai(x)); gambarBarisan(); K.suara.main('roket');
    nanti(1.5, () => {
      fase = 'benar'; orbit = 0; gambarKartu(S.fakta); $('kartu').classList.add('fakta'); K.suara.ucap(S.fakta); sembunyi('barisan');
      $('berangkat').lastElementChild.textContent = soalKe === L.soal.length - 1 ? 'Selesai' : 'Terbang lagi'; tampil('berangkat');
    });
  };

  // Planet di belakang roket, untuk layar awal dan layar menang
  const hias = daftar => {
    hiasan.forEach(o => adegan.remove(o.akar)); const T = tegak(), J = layar === 'judul', LETAK = T ? J ? [[.5, .3, 40, 5], [-.55, .12, 60, 5], [-.6, -.3, 50, 3.4], [.72, -.28, 55, 3.4]] : [[-.55, .26, 45, 4.4], [.58, .32, 60, 5], [-.6, -.3, 50, 3.6], [.6, -.26, 45, 3.4]] : J ? [[.02, .6, 42, 5.4], [.82, .3, 70, 7], [-.3, -.12, 60, 3.8], [.86, -.66, 50, 3.6]] : [[-.64, .02, 48, 5], [.62, .08, 58, 6], [-.4, -.5, 60, 4], [.36, -.5, 58, 3.6]]; // letak di layar, jarak, jari-jari
    if (daftar.length) gerakKamera(0, true);
    hiasan = daftar.map((id, i) => { const [x, y, z, r] = LETAK[i], p = K.buatPlanet(id, r * (id === 'saturnus' ? .72 : id === 'matahari' ? .7 : 1)); p.balik = Math.PI; p.akar.position.copy(V(x, y, .5).unproject(kamera).sub(kamera.position).normalize().multiplyScalar(z).add(kamera.position)); adegan.add(p.akar); return p; });
  };
  const bersihkan = () => {
    pesta = false; tugas = []; tujuan = null; benjol = 0; buangOpsi(); bersihkanJalur(); pameran.forEach(m => adegan.remove(m)); pameran = []; hias([]); sembunyi('kartu', 'berangkat');
    roket.akar.position.set(0, 0, 0); roket.akar.rotation.set(0, 0, 0); roket.akar.scale.setScalar(1); kemudi.set(0, 0, 0); arah.set(0, 0, 0); $('petunjuk').textContent = '';
  };
  const siapkan = l => {
    level = l; L = window.Level.susun(l); bersihkan(); K.pasangTema(L.dunia); t = 0; salah = 0; soalKe = 0; sudah = []; jumlahBintang = 3;
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang(); gambarKoin();
  };
  // Di HP: layar penuh dan mendatar. iPhone tidak mengizinkan kunci arah, jadi di sana muncul ajakan memutar HP.
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); siapkan(l); layar = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'buku', 'lemari', 'garasi'); tampil('hud'); K.suara.mulai(); laju = 0;
    if (l % 10 === 1) { [3, 2, 1].forEach((n, i) => nanti(.15 + i * .7, () => { seru(String(n)); K.suara.main('hitung', n); })); nanti(2.3, meluncur); fase = 'siap'; } else { fase = 'siap'; nanti(.35, meluncur); }
    gerakKamera(0, true); render.compile(adegan, kamera); document.activeElement?.blur();
  };
  const meluncur = () => {
    seru('Luncur!'); K.suara.main('hitung', 0); K.suara.main('roket'); terbang();
    $('petunjuk').textContent = level < 4 ? tetikus ? 'Gerakkan mouse atau tombol panah untuk mengambil bintang' : 'Geser jarimu untuk mengambil bintang' : level % 10 === 1 ? `Dunia baru: ${BENDA[DUNIA[L.dunia]].nama}` : '';
    if (level > 3) nanti(3, () => { if (fase === 'terbang') $('petunjuk').textContent = ''; });
  };
  const menang = () => {
    layar = 'menang'; const n = jumlahBintang, d = L.dunia, baru = kemajuan.bintang[level] === undefined;
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    const kunjungan = [...new Set(L.soal.map(s => s.tujuan))]; sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul'); bersihkan();
    const piala = baru && selesai(d) === 10, juara = baru && dapatMahkota(), nama = BENDA[DUNIA[d]].nama; mahkota.visible = dapatMahkota(); pesta = piala; $('menang').classList.toggle('piala', piala); hias(piala ? [] : kunjungan);
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    if (piala) pameran = [K.buatPiala(d), ...(juara ? [K.buatMahkota()] : [])].map((m, i) => { m.userData = { u: 0, besar: i ? .9 : 1.05, i, dua: juara }; adegan.add(m); return m; });
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat mahkota!' : piala ? 'Kamu dapat piala!' : `Level ${level} selesai!`; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? 'Kamu sudah menjelajahi tata surya! Kancil sekarang memakai mahkotamu.' : piala ? `10 level dunia ${nama} selesai semua` : selesai(d) < 10 ? `Piala: ${selesai(d)} dari 10 level` : '';
    $('barang-level').innerHTML = piala ? '<button data-lemari>Lihat lemari piala</button>' : '';
    K.suara.main(piala ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus level selesai semua. Kamu dapat mahkota!' : piala ? `Selamat! Kamu dapat piala ${nama}.` : `Hore! Level ${level} selesai.`);
  };

  // ---------- Layar pilih level, buku planet, garasi, lemari piala, jeda ----------
  const LEMBAR = ['peta', 'buku', 'lemari', 'garasi']; let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); };
  const TEMA_LEVEL = 'kenalan, rupa, teka-teki, besar dan kecil, urutan, kelompok planet';
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, d) => `<section style="--atas-dunia:${T.langit[0]};--rumput:${T.langit[1]}"><h3><img src="${gambarBenda(DUNIA[d])}" alt="">${BENDA[DUNIA[d]].nama}${selesai(d) === 10 ? `<img src="${gambarHadiah(d + 1)}" alt=", piala didapat">` : ''}</h3><p>${d ? BENDA[DUNIA[d]].fakta : `Tiap dunia berisi ${TEMA_LEVEL}.`}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const bukaBuku = () => {
    bukaLembar('buku');
    $('buku-isi').innerHTML = ['matahari', ...PLANET.slice(0, 3), 'bulan', ...PLANET.slice(3), ...TAMBAHAN].map(id => { const b = BENDA[id]; return `<button data-b="${id}"><img src="${gambarBenda(id)}" alt="" loading="lazy" width="256" height="256"><b>${b.nama}</b><em>${b.no ? `Planet nomor ${b.no} dari Matahari` : b.jenis[0].toUpperCase() + b.jenis.slice(1)}</em><span>${b.fakta}</span><span>${b.lagi}</span></button>`; }).join('');
    $('buku-gulir').scrollTop = 0;
  };
  const bukaGarasi = () => { if (layar !== 'garasi') bukaLembar('garasi');
    $('garasi-jumlah').textContent = `Kamu punya ${kemajuan.koin} bintang kecil. Ambil bintang saat terbang untuk membuka roket baru.`;
    $('garasi-isi').innerHTML = K.WARNA_ROKET.map((w, i) => { const buka = w.butuh <= kemajuan.koin, pakai = i === kemajuan.warna; return `<button data-w="${i}" ${buka ? '' : 'disabled'} class="${pakai ? 'dipakai' : ''}"><img src="${gambarRoket(i + 1)}" alt=""><b>${w.nama}</b><span>${pakai ? 'Sedang dipakai' : buka ? 'Pakai roket ini' : `Butuh ${w.butuh} bintang kecil`}</span></button>`; }).join('');
  };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotak = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotak('mahkota', dapatMahkota(), 'Mahkota Kancil', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + DUNIA.map((D, d) => kotak(d + 1, selesai(d) === 10, BENDA[D].nama, selesai(d) === 10 ? 'Tamat!' : `${selesai(d)} dari 10 level`)).join('');
    $('lemari-gulir').scrollTop = 0;
  };
  const jedakan = () => {
    if (layar !== 'main') return;
    simpan(); layar = 'jeda'; tekanan.clear(); sembunyi('hud'); tampil('layar-jeda'); $('jeda-teks').textContent = `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`;
    K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); document.activeElement?.blur(); };

  // ---------- Kendali ----------
  const PANAH = { ArrowLeft: 'kiri', KeyA: 'kiri', ArrowRight: 'kanan', KeyD: 'kanan', ArrowUp: 'atas', KeyW: 'atas', ArrowDown: 'bawah', KeyS: 'bawah' };
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { if (LEMBAR.includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); return; }
    if (layar !== 'main') return; if (PANAH[e.code]) { tekanan.add(PANAH[e.code]); e.preventDefault(); }
    if (!e.repeat && /^[1-9]$/.test(e.key)) tekan(e.key - 1); // pilihan juga bisa ditekan dengan angka
    if (e.code === 'Space' && fase === 'benar' && !$('berangkat').classList.contains('mati') && document.activeElement !== $('berangkat')) { e.preventDefault(); berangkat(); }
  });
  addEventListener('keyup', e => tekanan.delete(PANAH[e.code])); addEventListener('blur', () => tekanan.clear());
  const arahkan = e => { titik.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); };
  const cari = e => { arahkan(e); bidik.setFromCamera(titik, kamera); const i = bidik.intersectObjects(opsi.map(o => o.sentuh))[0]?.object.userData.i; return i; };
  const setir = e => { arahkan(e); const { x, a, b } = luas(); kemudi.set(K.batas(titik.x * 1.35, -1, 1) * x, a + (b - a) * K.batas((titik.y * 1.25 + 1 + (e.pointerType === 'touch' ? .3 : 0)) / 2, 0, 1), 0); };
  $('layar').addEventListener('pointerdown', e => { if (layar !== 'main') return; if (fase === 'terbang') return setir(e); const i = cari(e); if (i !== undefined) tekan(i); });
  $('layar').addEventListener('pointermove', e => { if (layar === 'main' && fase === 'terbang') setir(e); if (e.pointerType === 'mouse') $('layar').classList.toggle('pilih', layar === 'main' && fase === 'pilih' && cari(e) !== undefined); });
  $('berangkat').addEventListener('click', berangkat);
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(kemajuan.terakhir)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); for (const [i, f] of [['buku', bukaBuku], ['garasi', bukaGarasi], ['lemari', bukaLemari]]) { $(`buka-${i}`).addEventListener('click', f); $(`buka-${i}2`).addEventListener('click', f); }
  LEMBAR.forEach(i => $(`${i}-kembali`).addEventListener('click', tutupLembar));
  $('barang-level').addEventListener('click', e => { if (e.target.closest('[data-lemari]')) bukaLemari(); });
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  $('buku-isi').addEventListener('click', e => { const b = BENDA[e.target.closest('button')?.dataset.b]; if (b) K.suara.ucap(`${b.nama}. ${b.fakta} ${b.lagi}`); });
  $('garasi-isi').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; kemajuan.warna = +b.dataset.w; roket.cat(kemajuan.warna); simpan(); K.suara.siap(); K.suara.main('benar'); bukaGarasi(); $('garasi-isi').children[kemajuan.warna].focus({ preventScroll: true }); });
  $('kartu').addEventListener('click', () => K.suara.ucap($('kartu-teks').textContent));
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  const tulisSuara = () => { $('suara').classList.toggle('senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); };
  $('suara').addEventListener('click', () => { K.suara.ganti(); tulisSuara(); }); tulisSuara();

  // ---------- Kamera ----------
  const lihat = V(0, 0, 0), kPos = V(0, 0, 0), kLihat = V(0, 0, 0);
  const gerakKamera = (dt, langsung) => {
    const T = tegak(), p = roket.akar.position; let cepat = 3.2;
    if (layar === 'judul') { if (T) { kPos.set(4.6, 2.6, -13.5); kLihat.set(.2, 1.1, 0); } else { kPos.set(7, 2.5, -9.4); kLihat.set(3.1, .75, 0); } }
    else if (layar === 'menang') { if (T) { kPos.set(3.4, 2.6, -17); kLihat.set(0, 1.2, 0); } else if (pesta) { kPos.set(3, 2.8, -15); kLihat.set(0, 1.6, 0); } else { kPos.set(4.4, 2.6, -14.5); kLihat.set(0, .7, 0); } }
    else if (tujuan && (fase === 'benar' || fase === 'menuju')) { const r = tujuan.r, c = tujuan.pos, j = Math.max(9, r * (T ? 9.4 : 5.6) * (tujuan.id === 'saturnus' ? 1.35 : 1)); kPos.set(c.x + r * .5, c.y + r * 1.1, c.z + j); kLihat.set(c.x, c.y + (T ? r * .2 : 0), c.z); cepat = fase === 'menuju' ? 2.2 : 3; }
    else { const g = fase === 'terbang' ? 1 : 0; kPos.set(p.x * .5 * g, (g ? p.y * .45 : 0) + 2.5, T ? 13.5 : 11.5); kLihat.set(p.x * .62 * g, (g ? p.y * .5 : 0) + (T ? 1 : .9), -14); }
    if (langsung) { kamera.position.copy(kPos); lihat.copy(kLihat); } else { const u = 1 - Math.exp(-dt * cepat); kamera.position.lerp(kPos, u); lihat.lerp(kLihat, u); }
    kamera.lookAt(lihat); if (benjol > 0 && !tenang) kamera.rotation.z += Math.sin(benjol * 26) * benjol * .02; kamera.updateMatrixWorld();
  };

  // ---------- Langkah permainan ----------
  let kembang = 0, layarLama = null, jejak = 0; const q0 = V(0, 0, 0), q1 = V(0, 0, 0);
  const pegas = u => u < 1 ? Math.max(.001, 1 - Math.pow(1 - Math.max(0, u), 3) * Math.cos(Math.max(0, u) * 9)) : 1;
  const orbitDi = (a, v) => { const c = tujuan.pos, r = tujuan.r * (tujuan.id === 'saturnus' ? 2.6 : 1.75) + .9; return v.set(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * .32 + Math.cos(a) * r * .12, c.z + Math.sin(a) * r); };
  const hadapkan = (dari, ke) => { roket.akar.lookAt(q1.copy(dari).multiplyScalar(2).sub(ke)); }; // hidung roket di -z
  const gerakRoket = dt => {
    const a = roket.akar, p = a.position, main = layar === 'main';
    if (main && fase === 'terbang') {
      const { x: X, a: A, b: B } = luas(), v = 9 * dt; if (tekanan.size) { kemudi.x += ((tekanan.has('kanan') ? 1 : 0) - (tekanan.has('kiri') ? 1 : 0)) * v; kemudi.y += ((tekanan.has('atas') ? 1 : 0) - (tekanan.has('bawah') ? 1 : 0)) * v; } kemudi.x = K.batas(kemudi.x, -X, X); kemudi.y = K.batas(kemudi.y, A, B);
      const n = Math.max(1, Math.ceil(dt / .02)); for (let i = 0; i < n; i++) { const h = dt / n; arah.x += ((kemudi.x - p.x) * 46 - arah.x * 11) * h; arah.y += ((kemudi.y - p.y) * 46 - arah.y * 11) * h; p.x += arah.x * h; p.y += arah.y * h; } p.z += (0 - p.z) * Math.min(1, dt * 3);
      const s = a.scale.x + (.74 - a.scale.x) * Math.min(1, dt * 3), k = 1 - Math.exp(-dt * 10); a.scale.setScalar(s); bantu.rotation.set(K.batas(arah.y * .045, -.5, .5), K.batas(-arah.x * .035, -.45, .45), K.batas(-arah.x * .06, -.7, .7) + Math.sin(benjol * 20) * benjol * .5); a.quaternion.slerp(bantu.quaternion, k);
    } else if (main && (fase === 'menuju' || fase === 'benar') && tujuan) {
      orbitDi(1.9, q0); const kecil = Math.min(.62, .3 + tujuan.r * .12);
      if (fase === 'menuju') { uMenuju = Math.min(1, uMenuju + dt / 1.5); const u = uMenuju * uMenuju * (3 - 2 * uMenuju), lama = p.clone(); p.lerpVectors(roketAwal, q0, u); p.y += Math.sin(u * Math.PI) * 1.2; a.scale.setScalar(.7 + (kecil - .7) * u); if (p.distanceTo(lama) > .001) { bantu.position.copy(p); hadapkan(p, p.clone().add(p.clone().sub(lama))); } }
      else { orbit += dt * (tenang ? .5 : .95); orbitDi(1.9 - orbit, p); hadapkan(p, orbitDi(1.9 - orbit - .06, q0)); a.rotateZ(.35); a.scale.setScalar(kecil); if ((jejak -= dt) < 0) { jejak = .07; pancar(p, 1, [PESTA[Math.random() * 6 | 0]], .3, 0, 1.1, .7); } }
    } else { // menunggu jawaban, atau layar awal dan menang
      const y = main ? tegak() ? -5.4 : soal().jalur ? -.75 : -2 : 0, u = Math.min(1, dt * 2.6); kemudi.set(0, 0, 0); arah.multiplyScalar(1 - u); p.lerp(q0.set(0, main && fase !== 'siap' ? y : 0, main && fase !== 'siap' ? 1 : 0), u); a.scale.setScalar(a.scale.x + ((main ? fase === 'siap' ? .74 : soal().jalur ? .42 : .62 : 1) - a.scale.x) * u);
      bantu.rotation.set(main ? .16 : Math.sin(t * .8) * .04, main ? 0 : Math.sin(t * .6) * .1, layar === 'menang' && t < 1.4 && !tenang ? t / 1.4 * Math.PI * 2 : Math.sin(t * 1.1) * .07); if (layar === 'menang' && t < 1.4) a.quaternion.copy(bantu.quaternion); else a.quaternion.slerp(bantu.quaternion, u * 1.4);
      if (main) roketAwal.copy(p);
    }
  };
  const roketAwal = V(0, 0, 0);
  const langkah = dt => {
    document.body.classList.toggle('main', layar === 'main'); // di HP, tombol suara hanya tampil di luar permainan
    if (LEMBAR.includes(layar) || layar === 'jeda') return;
    if (layarLama !== layar) { layarLama = layar; const m = layar === 'main'; K.matahari.position.set(7, 9, m ? 12 : -12); gerakKamera(0, true); }
    t += dt; K.waktu.value = t; const siap = tugas.filter(x => x.s <= t); tugas = tugas.filter(x => x.s > t); siap.forEach(x => x.f());
    const penuh = layar !== 'main' ? 9 : fase === 'terbang' ? 23 : fase === 'siap' ? 1.5 : 2; laju += (penuh - laju) * Math.min(1, dt * (penuh > laju ? 2 : 1.6)); benjol = Math.max(0, benjol - dt * 1.6);
    if (layar === 'main') { gerakJalur(dt); if (fase === 'terbang' && (jarak += laju * dt) > JARAK + 18) datangkan(); }
    gerakRoket(dt); roket.gerak(t, layar !== 'main' ? .7 : fase === 'terbang' || fase === 'menuju' ? 1 : .25); K.gerakAngkasa(t, dt, laju, kamera);
    kancil.gerak(t, { senang: layar !== 'main' || fase === 'benar' || fase === 'menuju' });
    let tiba = true;
    opsi.forEach(o => {
      o.u = Math.min(1, o.u + dt / 1.7); if (o.u < .8) tiba = false; const u = Math.max(0, o.u), h = 1 - Math.pow(1 - u, 3); o.g.position.set(o.pos.x * (.35 + .65 * h), o.pos.y * h + (1 - h) * 3, Z - (1 - h) * 170);
      o.goyang = Math.max(0, o.goyang - dt * 1.8); o.g.position.x += Math.sin(o.goyang * 20) * o.goyang * .5; o.senang = Math.max(0, (o.senang || 0) - dt * 1.7); o.p.gerak(o.umur = (o.umur || 0) + dt);
      if (tujuan && o !== tujuan) o.hilang = Math.min(1, o.hilang + dt * 2); o.g.position.y += Math.sin(t * 1.3 + o.pos.x) * .12 * (tujuan ? 0 : 1);
      const s = Math.max(.001, (1 - o.hilang) * (1 + Math.sin(o.senang * Math.PI) * .22)); o.p.akar.scale.setScalar(o.r * s); o.g.visible = o.hilang < 1; o.label.style.opacity = tujuan ? Math.max(0, 1 - uMenuju * 4) : K.batas(o.u * 5 - 3.6, 0, 1); o.label.style.pointerEvents = tujuan ? 'none' : '';
    });
    if (fase === 'datang' && tiba && layar === 'main') { fase = 'pilih'; if (level < 3 && soalKe === 0) $('petunjuk').textContent = tetikus ? 'Klik planetnya' : 'Sentuh planetnya'; }
    tinggal = tinggal.filter(o => { o.g.position.z += (6 + laju * 1.4) * dt; o.g.position.y -= laju * .25 * dt; o.p.gerak(o.umur += dt); if (o.g.position.z > 26) { adegan.remove(o.g); return false; } return true; });
    hiasan.forEach(p => p.gerak(p.umur = (p.umur || 0) + dt));
    pameran.forEach(m => {
      const d = m.userData, u = d.u = Math.min(1, d.u + dt * 1.1), a = V(tegak() ? 0 : .42, tegak() ? -.2 : -.46, .5).unproject(kamera).sub(kamera.position).normalize(); // piala berdiri di depan kamera
      m.position.copy(kamera.position).addScaledVector(a, tegak() ? 13 : 10.5); if (d.dua) m.position.addScaledVector(V(1, 0, 0).applyQuaternion(kamera.quaternion), d.i ? 1.45 : -1.45); if (d.i) m.position.y += .9 + Math.sin(t * 2) * .12; m.scale.setScalar(d.besar * pegas(u)); m.rotation.y = Math.atan2(kamera.position.x - m.position.x, kamera.position.z - m.position.z) + Math.sin(t * 1.1 + d.i) * .5 + (1 - u) * 6;
    });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .6; pancar(V((Math.random() - .5) * 16, 3 + Math.random() * 4, 3 + Math.random() * 3), 36, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 6, 1.5, 1.5, 1.5); K.suara.main('letus'); }
    gerakPartikel(dt, t); gerakKamera(dt); if (opsi.length) pasangLabel();
  };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.5 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.fov = kamera.aspect < .8 ? 58 : 42; kamera.updateProjectionMatrix(); K.ukuranBintang(mutu); };
  // Kalau gambar tersendat, resolusi diturunkan setahap
  const TAHAP = [1.2, 1, .8, .65]; let turun = 0, akhir = 0, jumlah = 0, total = 0, henti = false, sebelumnya = 0, siaSia = 0;
  try { turun = K.batas(localStorage.getItem('roket-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  if (turun) mutu = Math.min(mutu, TAHAP[turun - 1]);
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('roket-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
    sebelumnya = 0;
    // Bila dua kali tidak menolong, penyebabnya bukan gambar (misalnya mode hemat baterai), jadi berhenti menurunkan
    if (rata > 1 / 48 && turun < TAHAP.length && siaSia < 2) { sebelumnya = rata; mutu = Math.min(mutu, TAHAP[turun++]); ukur(); }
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
    if (nyata <= 0 || nyata > 1 || LEMBAR.includes(layar)) return;
    langkah(Math.min(nyata, .05)); render.render(adegan, kamera); nilaiKelancaran(nyata);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { jedakan(); K.suara.jeda(); } else if (layar === 'menang') K.suara.mulai(); });
  // Kalau HP diputar, letak pilihan disusun lagi
  addEventListener('resize', () => { ukur(); bagiPilihan(); if (hiasan.length) hias(hiasan.map(p => p.id)); gerakKamera(0, true); });

  const layarAwal = () => { siapkan(kemajuan.terakhir); $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; const D = DUNIA[L.dunia]; hias([D, ...['saturnus', 'bumi', 'mars', 'jupiter'].filter(x => x !== D)].slice(0, 4)); laju = 9; langkah(.016); gerakKamera(0, true); };
  ukur(); layarAwal();
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    layar = 'judul'; sembunyi('layar-jeda'); tampil('judul'); layarAwal();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.ROKET = {
    langkah, mainkan, tekan, adegan, render, kamera, roket, kemudi, gambar: () => render.render(adegan, kamera), berhenti: () => { henti = true; },
    status: () => ({ layar, fase, level, soalKe, salah, bintang: jumlahBintang, koin: kemajuan.koin, sudah: [...sudah], soal: soal(), kartu: $('kartu-teks').textContent, jalur, info: { ...render.info.render } })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
