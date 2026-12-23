// Alur permainan, kendali, kamera, dan tampilan.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), { DUNIA, PERINTAH, JUMLAH_LEVEL, susun, jalankan } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.02;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(42, 1, .1, 420), U = K.UBIN;
  K.buatDunia(adegan);
  const robot = K.buatRobot(), penunjuk = K.buatPenunjuk(), mahkota = K.buatMahkota(); adegan.add(robot.akar); robot.akar.add(penunjuk);
  mahkota.scale.setScalar(.36); mahkota.position.set(0, .24, 0); robot.kepala.add(mahkota); // dipakai setelah 100 level tamat

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {} };
  try { const d = JSON.parse(localStorage.getItem('robot-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('robot-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  // Level pertama tiap dunia selalu terbuka, supaya anak yang lebih besar bisa mulai dari yang sesuai
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined;

  // Piala: 10 level sebuah dunia selesai semua. Mahkota: 100 level selesai semua, lalu dipakai Robot.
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


  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'tunggu', level = 1, L, papanKe = 0, t = 0, tugas = [], salah = 0, jumlahBintang = 3, lanjutKe = 1, pesta = false, pameran = [];
  let program = { utama: [], jurus: [], kali: 1 }, kursor = { baris: 'utama', i: 0 }, merah = null, putaran = null, keadaan, papan = null, benda = [], peti = null, buka = 0, pusing = 0, sorak = false, jalanKaki = false, baruDipasang = null, gagalBeruntun = 0;
  const nanti = (d, f) => tugas.push({ s: t + d, f }), P = () => L.papan[papanKe], tegak = () => innerWidth < innerHeight, SUDUT = a => Math.PI - a * Math.PI / 2;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(4, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };

  // ---------- Gambar perintah ----------
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const kiri = '<path d="M35 39V25a9 9 0 0 0-9-9H11M19 7l-9 9 9 9"/>', kanan = '<path d="M13 39V25a9 9 0 0 1 9-9h15M29 7l9 9-9 9"/>';
  const GAMBAR = {
    M: '<path d="M24 41V9M11 21 24 8l13 13"/>', K: kiri, N: kanan,
    L: '<path d="M8 31C10 9 34 7 38 27M29 21l9 8 6-11"/><path class="isi" d="M18 40l4-9h6l4 9z"/>',
    J: '<path class="isi" stroke-width="3" d="m24 5 5.6 12.3 13.4 1.5-10 9.1 2.8 13.2L24 34.4l-11.8 6.7L15 27.9 5 18.8l13.4-1.5z"/>',
    B: `<circle class="isi" cx="13" cy="37" r="7" stroke-width="2"/><g transform="translate(10 -3) scale(.82)">${kiri}</g>`,
    O: `<path class="isi" stroke-width="2" d="m35 28 9 9-9 9-9-9z"/><g transform="translate(-2 -3) scale(.82)">${kanan}</g>`,
    ulang: '<path d="M38 18A16 16 0 1 0 40 27M39 7v12H27"/>', hapus: '<path d="M17 10h25v28H17L5 24zM24 19l10 10m0-10L24 29"/>', bantu: '<path d="M24 5a13 13 0 0 0-7 24v5h14v-5a13 13 0 0 0-7-24zM19 42h10"/>'
  };
  const svg = k => `<svg viewBox="0 0 48 48" aria-hidden="true">${GAMBAR[k]}</svg>`, gambarHadiah = n => `gambar/hadiah/${n}.webp`;

  // ---------- Kartu pesan ----------
  const pesan = (teks, bantu, ucap = teks) => { $('kartu-teks').textContent = teks; $('kartu').classList.toggle('bantu', !!bantu); $('kartu').classList.remove('baru'); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); K.suara.ucap(ucap); };
  const AJAKAN = [
    ['Tekan panah, lalu tekan tombol hijau', 'Hitung kotaknya, lalu bawa robot ke peti'], ['Belok hanya memutar robot. Setelah itu, maju!'], ['Ada batu atau lubang? Pakai Lompat'], ['Ambil baterai dulu, baru ke peti'], ['Ada yang salah. Tekan yang salah untuk menggantinya'],
    ['Pilih langkahnya, lalu tekan angka Ulang'], ['Susun satu pola. Robot mengulangnya sampai ke peti'], ['Isi baris Jurus, lalu pakai tombol bintang'], ['Kotak biru: belok kiri. Lantai lain: diabaikan'], ['Peti terakhir sudah dekat. Pikirkan pelan-pelan!']
  ];
  const JENIS = { biasa: p => p.papan.baterai.length ? 'Ambil semua baterai, lalu ke peti harta' : 'Bawa robot ke peti harta', rusak: () => 'Ada yang salah. Perbaiki susunannya', ulang: () => 'Berapa kali harus diulang?', sampai: () => 'Pola apa yang diulang sampai ke peti?', jurus: () => 'Buat jurus, lalu pakai tombol bintang', warna: p => p.boleh.includes('O') ? 'Biru belok kiri, jingga belok kanan' : 'Di kotak biru, robot belok kiri' };
  const ajakan = () => { const d = L.dunia, ke = (level - 1) % 10, a = ke < 2 && d < 9 ? AJAKAN[d][ke] || AJAKAN[d][0] : null; return a || JENIS[P().jenis](P()); };

  // ---------- Program: susunan perintah ----------
  const batasBaris = b => b === 'utama' ? P().slot : P().slotJurus;
  const gambarBaris = b => {
    const isi = program[b], n = batasBaris(b), sini = kursor.baris === b ? kursor.i : -1, j = P().jenis; let h = '';
    if (b === 'jurus') h += `<span class="cap">${svg('J')}Jurus</span>`;
    else if (j === 'ulang') h += `<button class="cap" id="kali" aria-label="Ulang ${program.kali} kali, tekan untuk mengubah">${svg('ulang')}${program.kali}\u00d7</button>`;
    else if (j === 'sampai' || j === 'warna') h += `<span class="cap" aria-label="Diulang sampai ke peti">${svg('ulang')}Ulang</span>`;
    const kosong = i => `<button class="kosong${i === sini ? ' sini' : ''}" data-b="${b}" data-k="${i}" aria-label="Tempat kosong"></button>`;
    isi.forEach((c, i) => {
      if (i === sini && isi.length < n) h += kosong(i);
      const m = merah && merah.b === b && merah.i === i, baru = baruDipasang && baruDipasang.b === b && baruDipasang.i === i;
      h += `<button class="p ${c}${m ? ' merah' : ''}${baru ? ' baru' : ''}" data-b="${b}" data-i="${i}" aria-label="${PERINTAH[c].nama}, tekan untuk menghapus">${svg(c)}</button>`;
    });
    const sela = sini >= 0 && sini < isi.length && isi.length < n ? 1 : 0; for (let i = isi.length + sela; i < n; i++) h += kosong(i === isi.length + sela && !sela ? isi.length : 99);
    return `<div class="baris-p${P().slotJurus && kursor.baris === b ? ' aktif' : ''}" data-baris="${b}">${h}</div>`;
  };
  const gambarProgram = () => {
    $('program').innerHTML = gambarBaris('utama') + (P().slotJurus ? gambarBaris('jurus') : ''); baruDipasang = null;
    const penuh = program[kursor.baris].length >= batasBaris(kursor.baris);
    $('palet').querySelectorAll('[data-c]').forEach(e => { e.disabled = penuh || (e.dataset.c === 'J' && kursor.baris === 'jurus'); });
    $('jalan').classList.toggle('ajak', fase === 'susun' && penuh && !merah);
  };
  const gambarPalet = () => {
    $('palet').innerHTML = P().boleh.map(c => `<button class="p ${c}" data-c="${c}" aria-label="${PERINTAH[c].nama}">${svg(c)}</button>`).join('') + `<button class="alat" data-alat="hapus" aria-label="Hapus">${svg('hapus')}</button><button class="alat" data-alat="bantu" aria-label="Minta petunjuk">${svg('bantu')}</button>`;
    $('hud').classList.toggle('dua', !!P().slotJurus); $('hud').classList.toggle('banyak', P().boleh.length > 3);
  };
  const ubah = () => { merah = null; gambarProgram(); };
  const pasang = c => {
    if (layar !== 'main' || fase !== 'susun' || !P().boleh.includes(c)) return; const b = kursor.baris, isi = program[b];
    if (isi.length >= batasBaris(b) || (c === 'J' && b === 'jurus')) return;
    kursor.i = Math.min(kursor.i, isi.length); isi.splice(kursor.i, 0, c); baruDipasang = { b, i: kursor.i }; kursor.i++; K.suara.main('klik'); K.suara.ucap(PERINTAH[c].nama);
    if (b === 'jurus' && isi.length === P().slotJurus && program.utama.length < P().slot) kursor = { baris: 'utama', i: program.utama.length }; // jurus penuh, lanjut ke program
    ubah();
  };
  const cabut = (b, i) => { if (fase !== 'susun') return; program[b].splice(i, 1); kursor = { baris: b, i }; K.suara.main('klik'); ubah(); };
  const hapus = () => { if (fase !== 'susun') return; const isi = program[kursor.baris], i = Math.min(kursor.i, isi.length); if (i > 0) cabut(kursor.baris, i - 1); };
  const tambahSalah = () => { salah++; const n = salah > 4 ? 1 : salah > 1 ? 2 : 3; if (n !== jumlahBintang) { jumlahBintang = n; gambarBintang(); } };
  const isiProgram = () => ({ utama: program.utama, jurus: program.jurus, kali: P().jawab.kali === Infinity ? Infinity : P().jenis === 'ulang' ? program.kali : 1 });
  // Petunjuk: membetulkan satu langkah pertama yang berbeda dari jawaban
  const beriPetunjuk = () => {
    if (fase !== 'susun') return; const a = P().jawab;
    if (jalankan(P().papan, isiProgram()).akhir === 'harta') { pesan('Sudah benar! Tekan tombol hijau'); return; }
    for (const b of ['jurus', 'utama']) {
      const i = a[b].findIndex((c, n) => program[b][n] !== c);
      if (i >= 0 || program[b].length > a[b].length) {
        const n = i < 0 ? a[b].length : i; program[b] = [...a[b].slice(0, n + 1), ...(P().jenis === 'rusak' ? program[b].slice(n + 1, a[b].length) : [])];
        const j = Math.min(n, a[b].length - 1); kursor = { baris: b, i: j + 1 }; merah = null; baruDipasang = { b, i: j }; tambahSalah(); K.suara.main('listrik'); pesan(i < 0 ? 'Langkahnya kebanyakan, jadi dikurangi' : `Petunjuk: ${PERINTAH[a[b][j]].nama}`); gambarProgram(); return;
      }
    }
    program.kali = a.kali; tambahSalah(); K.suara.main('listrik'); pesan(`Petunjuk: ulang ${a.kali} kali`); ubah();
  };

  // ---------- Papan ----------
  const buangPapan = () => { if (papan) { adegan.remove(papan); papan.traverse(o => o.geometry?.dispose()); } papan = null; benda = []; peti = null; };
  const letakkan = () => { const m = P().papan.mulai; keadaan = { x: papan.userData.X(m.x), z: papan.userData.Z(m.z), y: 0, a: SUDUT(m.a) }; taruhRobot(); };
  const taruhRobot = () => { robot.akar.position.set(keadaan.x, keadaan.y, keadaan.z); robot.akar.rotation.set(0, keadaan.a, 0); };
  const pasangPapan = () => {
    buangPapan(); const p = P().papan; papan = K.buatPapan(p, K.tema); const { X, Z } = papan.userData, di = k => k.split(',').map(Number);
    benda = p.baterai.map(k => { const [x, z] = di(k), g = K.buatBaterai(); g.position.set(X(x), 0, Z(z)); papan.add(g); return { g, ada: true, u: 1 }; });
    const [x, z] = di(p.harta); peti = K.buatPeti(); peti.position.set(X(x), 0, Z(z)); peti.rotation.y = X(x) > 2 ? -.35 : X(x) < -2 ? .35 : 0; papan.add(peti); buka = 0; adegan.add(papan);
  };
  const mulaiPapan = i => {
    papanKe = i; fase = 'susun'; putaran = null; merah = null; sorak = false; pusing = 0; gagalBeruntun = 0; pasangPapan(); letakkan(); robot.akar.scale.setScalar(1); robot.akar.visible = true;
    program = { utama: [...P().awal], jurus: [], kali: 1 }; kursor = P().slotJurus ? { baris: 'jurus', i: 0 } : { baris: 'utama', i: P().awal.length };
    $('level').textContent = `Level ${level} \u00b7 ${i + 1}/2`; $('hud').classList.remove('jalan'); gambarPalet(); gambarProgram(); $('kartu').classList.remove('mati'); pesan(ajakan());
  };

  // ---------- Robot berjalan ----------
  const ALASAN = {
    kosong: () => 'Susun perintahnya dulu, ya', lewat: () => 'Kelewatan! Kurangi langkahnya', baterai: () => 'Baterainya belum diambil semua', putar: () => 'Robot berputar-putar. Ubah polanya',
    habis: () => P().jenis === 'ulang' ? 'Belum sampai. Ubah langkah atau angka Ulang' : 'Belum sampai. Coba tambah langkahnya',
    tabrak: e => { const k = P().papan, a = e.dari.a, d = `${e.dari.x + [0, 1, 0, -1][a]},${e.dari.z + [-1, 0, 1, 0][a]}`; return e.c === 'M' && k.halang[d] ? k.halang[d] === 'batu' ? 'Ada batu! Coba Lompat' : 'Ada lubang! Coba Lompat' : 'Aduh, di sana tidak ada jalan!'; }
  };
  const jalan = () => {
    if (layar !== 'main') return; if (fase === 'jalan') { berhenti(); return; } if (fase !== 'susun') return;
    const h = jalankan(P().papan, isiProgram()); if (h.akhir === 'kosong') { pesan(ALASAN.kosong(), true); return; }
    fase = 'jalan'; merah = null; putaran = { h, n: 0, u: 0 }; $('hud').classList.add('jalan'); gambarProgram(); K.suara.ucap(''); $('jalan').setAttribute('aria-label', 'Hentikan robot'); K.suara.main('klik');
  };
  const kembaliSusun = () => { fase = 'susun'; putaran = null; pusing = 0; jalanKaki = false; $('hud').classList.remove('jalan'); $('jalan').setAttribute('aria-label', 'Jalankan robot'); benda.forEach(b => { b.ada = true; b.g.visible = true; }); letakkan(); nyalakan(); gambarProgram(); };
  const berhenti = () => { tugas = []; kembaliSusun(); };
  const nyalakan = e => { // menyorot perintah yang sedang dijalankan
    $('program').querySelectorAll('.nyala').forEach(x => x.classList.remove('nyala')); if (!e) return;
    $('program').querySelector(`.p[data-b="utama"][data-i="${e.i}"]`)?.classList.add('nyala'); if (e.k >= 0) $('program').querySelector(`.p[data-b="jurus"][data-i="${e.k}"]`)?.classList.add('nyala');
  };
  const gagal = (akhir, e) => {
    fase = 'gagal'; pusing = 1; jalanKaki = false; tambahSalah(); gagalBeruntun++; K.suara.main(akhir === 'tabrak' ? 'jatuh' : 'keliru'); nyalakan();
    const letakMerah = akhir === 'tabrak' && e ? e.k >= 0 ? { b: 'jurus', i: e.k } : { b: 'utama', i: e.i } : null;
    pesan(ALASAN[akhir](e) + (gagalBeruntun > 2 ? '. Tekan lampu untuk petunjuk' : ''), true); nanti(1.5, () => { kembaliSusun(); merah = letakMerah; if (merah) kursor = { baris: merah.b, i: merah.i + 1 }; gambarProgram(); });
  };
  const berhasil = () => {
    fase = 'benar'; sorak = true; jalanKaki = false; nyalakan(); const [x, z] = P().papan.harta.split(',').map(Number), { X, Z } = papan.userData, p = V(X(x), .9, Z(z)); K.suara.main('hore'); seru('Hore!');
    pancar(p, 50, PESTA, 5, 6, 1.3); nanti(.5, () => pancar(p, 30, ['#ffc629', '#ffe27a'], 4, 6, 1.2)); pesan(['Hebat, petinya terbuka!', 'Pintar! Robot sampai!', 'Benar sekali!'][(level + papanKe) % 3]);
    nanti(2.3, () => { if (papanKe < L.papan.length - 1) mulaiPapan(papanKe + 1); else menang(); });
  };
  const LAMA = { M: .42, L: .6, K: .36, N: .36, B: .36, O: .36 };
  const gerakProgram = dt => {
    const { h } = putaran, e = h.kejadian[putaran.n];
    if (!e) { const { akhir } = h; putaran = null; if (akhir === 'harta') berhasil(); else gagal(akhir, h.kejadian.at(-1)); return; }
    const diam = e.ke && e.ke.x === e.dari.x && e.ke.z === e.dari.z && e.ke.a === e.dari.a, { X, Z } = papan.userData;
    if (putaran.u === 0) { nyalakan(e); if (e.c === 'L') K.suara.main('lompat'); else if (!diam) K.suara.main(e.c === 'M' ? 'maju' : 'putar', putaran.n); jalanKaki = e.c === 'M'; }
    putaran.u += dt / (diam ? .2 : LAMA[e.c]) * (e.u > 1 ? 1.35 : 1); const u = Math.min(1, putaran.u), s = u * u * (3 - 2 * u);
    if (!e.ke) { // menabrak tepi: maju sedikit lalu terpental
      const a = e.dari.a, j = Math.sin(u * Math.PI) * .42; keadaan.x = X(e.dari.x) + [0, 1, 0, -1][a] * j; keadaan.z = Z(e.dari.z) + [-1, 0, 1, 0][a] * j; keadaan.y = Math.sin(u * Math.PI) * (e.c === 'L' ? .7 : .1);
    } else {
      keadaan.x = X(e.dari.x) + (X(e.ke.x) - X(e.dari.x)) * s; keadaan.z = Z(e.dari.z) + (Z(e.ke.z) - Z(e.dari.z)) * s; keadaan.y = e.c === 'L' ? Math.sin(u * Math.PI) * 1.25 : 0;
      const beda = ((e.ke.a - e.dari.a + 6) % 4) - 2; keadaan.a = SUDUT(e.dari.a) - beda * Math.PI / 2 * s;
    }
    taruhRobot();
    if (u >= 1) { putaran.u = 0; putaran.n++; if (e.baterai >= 0) { const b = benda[e.baterai]; b.ada = false; b.g.visible = false; K.suara.main('listrik'); pancar(V(X(e.ke.x), .9, Z(e.ke.z)), 22, ['#7DF9E9', '#ffc629', '#fff'], 3, 5, .8); } }
  };

  // ---------- Level ----------
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };
  // Teman-teman di layar judul dan layar menang
  const kancil = K.buatKancil(), teman = ['monyet', 'gajah', 'kura'].map(K.buatTeman), petiJudul = K.buatPeti(), panggung = new THREE.Group(); adegan.add(kancil.akar, ...teman.map(k => k.akar), panggung);
  const buatPanggung = () => { panggung.children.filter(o => o !== petiJudul).forEach(g => g.traverse(o => o.geometry?.dispose())); panggung.clear(); const g = K.buatPapan({ kolom: 5, baris: 2, kotak: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`${i % 5},${i / 5 | 0}`, i === 7 ? { warna: 'biru' } : i === 1 ? { warna: 'jingga' } : {}])), halang: {} }, K.tema); panggung.add(g, petiJudul); };
  const bersihkan = () => { pesta = false; tugas = []; putaran = null; buangPapan(); pameran.forEach(m => adegan.remove(m)); pameran = []; pusing = 0; sorak = false; jalanKaki = false; };
  const siapkan = l => {
    level = l; L = susun(l); bersihkan(); K.pasangTema(adegan, L.dunia); buatPanggung(); t = 0; salah = 0; papanKe = 0; jumlahBintang = 3; fase = 'tunggu';
    $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang();
  };
  // Di HP: layar penuh dan mendatar. iPhone tidak mengizinkan kunci arah, jadi di sana muncul ajakan memutar HP.
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = id => $(id).classList.remove('mati');
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); siapkan(l); layar = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'buku', 'lemari'); tampil('hud');
    K.suara.mulai(); mulaiPapan(0); aturPentas(); gerakKamera(0, true); render.compile(adegan, kamera); document.activeElement?.blur();
  };
  const menang = () => {
    layar = 'menang'; const n = jumlahBintang, d = Math.floor((level - 1) / 10), baru = kemajuan.bintang[level] === undefined;
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul'); buangPapan();
    const piala = baru && selesai(d) === 10, juara = baru && dapatMahkota(), nama = K.TEMA[d].nama; mahkota.visible = dapatMahkota(); pesta = piala; $('menang').classList.toggle('piala', piala);
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    if (piala) pameran = [K.buatPiala(d), ...(juara ? [K.buatMahkota()] : [])].map((m, i) => { m.userData = { u: 0, besar: i ? .7 : .72 }; m.position.set(juara ? (i ? 1.3 : -1.3) : 0, 0, 2.1); adegan.add(m); return m; });
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat mahkota!' : piala ? 'Kamu dapat piala!' : `Level ${level} selesai!`; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? '100 level selesai semua. Robot sekarang memakai mahkotamu!' : piala ? `10 level ${nama} selesai semua` : selesai(d) < 10 ? `Piala: ${selesai(d)} dari 10 level` : '';
    $('barang-level').innerHTML = piala ? '<button data-lemari>Lihat lemari piala</button>' : '';
    K.suara.main(piala ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus level selesai semua. Kamu dapat mahkota!' : piala ? `Selamat! Kamu dapat piala ${nama}.` : `Hore! Level ${level} selesai.`);
  };

  // ---------- Layar pilih level, buku robot, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda', 'keluar-game'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); tampil('keluar-game'); K.suara.ucap(''); };
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, d) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${T.nama}${selesai(d) === 10 ? `<img src="${gambarHadiah(d + 1)}" alt=", piala didapat">` : ''}</h3><p>${DUNIA[d].belajar}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const CERITA = [...Object.entries(PERINTAH).map(([k, p]) => [k, p.nama, p.arti]), ['ulang', 'Ulang', 'Robot mengulang susunan yang sama, jadi kita tidak perlu menulis panjang-panjang.'], ['bantu', 'Petunjuk', 'Membetulkan satu langkah kalau kamu bingung.']];
  const bukaBuku = () => {
    bukaLembar('buku');
    $('buku-isi').innerHTML = CERITA.map(([k, nama, arti]) => `<button data-u="${nama}. ${arti}"><span class="p ${k}"${PERINTAH[k] ? '' : ' style="--w:#12404a"'}>${svg(k)}</span><b>${nama}</b><span>${arti}</span></button>`).join(''); $('buku-gulir').scrollTop = 0;
  };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotak = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotak('mahkota', dapatMahkota(), 'Mahkota Robot', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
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
  const TOMBOL = { ArrowUp: 'M', ArrowLeft: 'K', ArrowRight: 'N', Space: 'L', KeyJ: 'J', KeyB: 'B', KeyO: 'O' };
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { if (['peta', 'buku', 'lemari'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); return; }
    if (layar !== 'main' || e.repeat || (['Space', 'Enter'].includes(e.code) && document.activeElement?.matches('button:focus-visible'))) return;
    if (TOMBOL[e.code]) { e.preventDefault(); pasang(TOMBOL[e.code]); } else if (e.code === 'Backspace') hapus(); else if (e.code === 'Enter') { e.preventDefault(); jalan(); }
  });
  $('palet').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) pasang(b.dataset.c); else if (b.dataset.alat === 'hapus') hapus(); else beriPetunjuk(); });
  $('program').addEventListener('click', e => {
    if (fase !== 'susun') return; const b = e.target.closest('button'), r = e.target.closest('[data-baris]');
    if (b?.id === 'kali') { program.kali = program.kali % 6 + 1; K.suara.main('hitung', program.kali); K.suara.ucap(`Ulang ${program.kali} kali`); ubah(); }
    else if (b?.dataset.i) cabut(b.dataset.b, +b.dataset.i);
    else if (r) { const n = program[r.dataset.baris].length; kursor = { baris: r.dataset.baris, i: b?.dataset.k ? Math.min(+b.dataset.k, n) : n }; gambarProgram(); }
  });
  $('jalan').addEventListener('click', jalan);
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(level)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  $('kartu').addEventListener('click', () => K.suara.ucap($('kartu-teks').textContent));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-buku', 'buka-buku2'].forEach(i => $(i).addEventListener('click', bukaBuku)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari));
  ['peta-kembali', 'buku-kembali', 'lemari-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar));
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { tampil('keluar-game'); mainkan(+b.dataset.l); } });
  ['buku-isi', 'barang-level'].forEach(i => $(i).addEventListener('click', e => { const b = e.target.closest('button'); if (b && 'lemari' in b.dataset) bukaLemari(); else if (b) { K.suara.siap(); K.suara.main('klik'); K.suara.ucap(b.dataset.u); } }));
  const gambarSuara = () => { $('suara').classList.toggle('senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); };
  $('suara').addEventListener('click', () => { K.suara.ganti(); gambarSuara(); $('suara').blur(); }); gambarSuara();
  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; };
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    layar = 'judul'; sembunyi('layar-jeda'); tampil('judul'); siapkan(kemajuan.terakhir); tulisMain(); langkah(.016); gerakKamera(0, true);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });

  // ---------- Kamera ----------
  const lihat = V(0, 0, 0), mata = V(0, 9, 9), geser = { x: 0, y: 0 };
  // Bagian layar yang tidak tertutup tombol, supaya papan selalu terlihat utuh
  const ruang = () => { const W = innerWidth, H = innerHeight, q = $('palet').getBoundingClientRect(), b = $('program').getBoundingClientRect(), k = $('kartu').offsetTop + $('kartu').offsetHeight, samping = q.left > W / 2; return { kiri: 0, kanan: samping ? q.left - 6 : W, atas: k, bawah: Math.min(b.top || H, samping ? H : q.top) }; };
  const gerakKamera = (dt, langsung) => {
    const W = innerWidth, H = innerHeight, rasio = W / H, tan = Math.tan(kamera.fov * Math.PI / 360), ayun = tenang ? 0 : Math.sin(t * .25); let ke, dari, gx = 0, gy = 0;
    if (layar === 'judul') { const g = rasio > 1.1, d = Math.max(g ? 9.6 : 11, 4 / tan / rasio); ke = V(g ? -1.9 : 0, g ? 1.9 : 1.5, 0); dari = V(ke.x + ayun * .8 + (g ? 1 : 0), 3.3, d); }
    else if (layar === 'menang') { const d = Math.max(9.4, 4.6 / tan / rasio); ke = V(pesta && rasio > 1.1 ? -2.3 : 0, H < 480 ? 1.25 : pesta ? 1.7 : 1.9, 0); dari = V(ke.x + ayun * .6, 3.4, d); }
    else {
      const r = ruang(), p = P().papan, lebar = p.kolom * U + .9, dalam = p.baris * U, s = .82, c = .57; // sudut pandang sekitar 55 derajat dari atas
      const fw = Math.max(.3, (r.kanan - r.kiri) / W), fh = Math.max(.25, (r.bawah - r.atas) / H), d = Math.max(7, (dalam * s + 2.3) / fh / (2 * tan) + dalam * .18, lebar / fw / (2 * tan * rasio) + dalam * c / 2 + .4);
      ke = V(0, .6, 0); dari = V(ayun * .15, .6 + d * s, d * c); gx = W / 2 - (r.kiri + r.kanan) / 2; gy = H / 2 - (r.atas + r.bawah) / 2;
    }
    const a = langsung ? 1 : 1 - Math.exp(-dt * 4); lihat.lerp(ke, a); mata.lerp(dari, a); geser.x += (gx - geser.x) * a; geser.y += (gy - geser.y) * a;
    if (Math.abs(geser.x) + Math.abs(geser.y) > .5) kamera.setViewOffset(W, H, geser.x, geser.y, W, H); else kamera.clearViewOffset();
    kamera.position.copy(mata); kamera.lookAt(lihat); K.jauh.position.set(mata.x, 0, mata.z);
  };
  // Siapa berdiri di mana pada tiap layar
  const aturPentas = () => {
    const j = layar === 'judul', m = layar === 'menang', lebar = innerWidth / innerHeight > 1.1; panggung.visible = j; penunjuk.visible = !j && !m; kancil.akar.visible = j || m; teman.forEach(k => { k.akar.visible = m; });
    if (j) { robot.akar.position.set(-.35, 0, .55); robot.akar.rotation.set(0, .15, 0); robot.akar.scale.setScalar(1.65); robot.akar.visible = true; kancil.akar.position.set(lebar ? 2 : 1.75, 0, -.2); kancil.akar.rotation.y = -.35; kancil.akar.scale.setScalar(1.1); petiJudul.position.set(-2.55, 0, .35); petiJudul.rotation.y = .45; petiJudul.scale.setScalar(1.15); }
    if (m) { robot.akar.position.set(0, -.38, pesta ? -.6 : 1); robot.akar.rotation.set(0, 0, 0); robot.akar.scale.setScalar(1.5); const s = lebar ? 1 : .62; [[kancil, -1.9, 0], [teman[0], 1.9, 0], [teman[1], -3.9, -1], [teman[2], 3.9, -1]].forEach(([k, x, z]) => { k.akar.position.set(x * s, -.38, z - (lebar ? 0 : Math.abs(x) * .5) - (pesta ? 1 : 0)); k.akar.rotation.y = -x * .08; k.akar.scale.setScalar(1.05); }); }
  };

  // ---------- Langkah permainan ----------
  let kembang = 0, layarLama = null;
  const DIAM = ['peta', 'jeda', 'buku', 'lemari'], pegas = u => u < 1 ? Math.max(.001, 1 - Math.pow(1 - Math.max(0, u), 3) * Math.cos(Math.max(0, u) * 9)) : 1;
  const langkah = dt => {
    if (layarLama !== layar) { document.body.classList.toggle('main', layar === 'main'); if (!DIAM.includes(layar)) { layarLama = layar; aturPentas(); gerakKamera(0, true); } }
    if (DIAM.includes(layar)) return;
    t += dt; K.waktu.value = t; const siap = tugas.filter(x => x.s <= t); tugas = tugas.filter(x => x.s > t); siap.forEach(x => x.f());
    if (putaran && layar === 'main') gerakProgram(dt);
    const ria = layar === 'menang' || sorak; robot.gerak(t, { senang: ria, bingung: pusing > 0, jalan: jalanKaki });
    if (kancil.akar.visible) kancil.gerak(t, { senang: layar === 'menang' }); teman.forEach((k, i) => { if (k.akar.visible) k.gerak(t + i * 1.7, true); });
    penunjuk.position.z = 1.12 + Math.sin(t * 5) * .07; penunjuk.visible = layar === 'main' && fase === 'susun';
    benda.forEach((b, i) => { const g = b.g.userData.isi; g.rotation.y = t * 1.8 + i; g.position.y = .55 + Math.sin(t * 3 + i) * .08; });
    if (peti && fase === 'benar') { buka = Math.min(1, buka + dt * 2.5); peti.userData.tutup.rotation.x = -1.9 * pegas(buka); }
    petiJudul.userData.tutup.rotation.x = -1.5;
    pameran.forEach((m, i) => { const u = m.userData.u = Math.min(1, m.userData.u + dt * 1.1); m.scale.setScalar(m.userData.besar * pegas(u)); m.rotation.y = Math.sin(t * 1.1 + i) * .6 + (1 - u) * 6; m.position.y = -.38 + (i ? .5 + Math.sin(t * 2) * .12 : 0); });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .6; pancar(V((Math.random() - .5) * 11, 3.6 + Math.random() * 1.5, -1.5), 26, PESTA, 4, 4, 1.2); K.suara.main('letus'); }
    gerakPartikel(dt, t); gerakKamera(dt);
  };

  // ---------- Layar dan kelancaran ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.5 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.fov = kamera.aspect < .8 ? 58 : 42; kamera.updateProjectionMatrix(); };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TAHAP = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let turun = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { turun = K.batas(localStorage.getItem('robot-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TAHAP[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('robot-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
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
  addEventListener('resize', () => { if (['judul', 'menang'].includes(layar)) aturPentas(); });

  siapkan(kemajuan.terakhir); tulisMain(); ukur(); langkah(.016); gerakKamera(0, true);
  // Dipakai untuk pengujian otomatis: lihat README
  window.ROBOT = {
    langkah, mainkan, pasang, cabut, hapus, bantu: beriPetunjuk, jalan, adegan, render, aturProgram: p => { program = { ...program, ...p }; ubah(); }, gambar: () => { render.shadowMap.needsUpdate = true; render.render(adegan, kamera); }, berhenti: () => { henti = true; },
    status: () => ({ layar, fase, level, papanKe, salah, bintang: jumlahBintang, soal: P(), program: JSON.parse(JSON.stringify(program)), pesan: $('kartu-teks').textContent, ruang: ruang(), info: { ...render.info.render },
      // Letak pojok papan di layar, untuk memeriksa apakah papan tertutup tombol
      pojok: papan ? [[-1, -1, 1.2], [1, -1, 1.2], [-1, 1, 0], [1, 1, 0]].map(([a, b, y]) => { const v = V(a * P().papan.kolom * U / 2, y, b * P().papan.baris * U / 2).project(kamera); return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)]; }) : [] })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
