// 100 level: 10 dunia x 10 level. Di sini diatur tema warna, soal, dan letak isi pulau.
'use strict';
(() => {
  K.JUMLAH_LEVEL = 100;
  const siang = {
    rumput: ['#74C856', '#58B24A'], helai: ['#a6e060', '#58b047'], pasir: '#FFD995', basah: '#EDBE78', tapak: '#e6c07c', daun: ['#9be05a', '#2f8f47'], palem: ['#2f9a48', '#8fd455'],
    laut: ['#7CE2D7', '#26B2C2'], langit: ['#c9edec', '#55b0e4'], hangat: '#FFEFD5', awan: '#ffffff', matahari: ['#ffe2b0', 3.1], hemi: ['#d4f1ff', '#b98f5a', 1.5]
  };
  // `nama` dan `belajar` tampil di layar pilih level
  K.TEMA = [
    { nama: 'Pantai Pagi', belajar: 'Menghitung 1 sampai 5', ...siang },
    { nama: 'Kebun Buah', belajar: 'Menghitung sampai 10', ...siang, rumput: ['#A5D64C', '#7DBB3C'], helai: ['#d2ee6c', '#83bb3c'], daun: ['#c5e85c', '#4f9a3a'], laut: ['#8BE8CF', '#2AA7B8'], langit: ['#d8f1dc', '#6cc3e8'] },
    { nama: 'Pulau Senja', belajar: 'Urutan angka sampai 20', ...siang, rumput: ['#A9BE4A', '#83A03E'], helai: ['#dcd865', '#8ea43f'], daun: ['#f0b24a', '#b8602e'], pasir: '#FFDDB4', basah: '#E8B27C', laut: ['#F7B9A0', '#5B7FB5'], langit: ['#ffd2ad', '#8b78c4'], hangat: '#ffb27d', awan: '#ffe3d6', matahari: ['#ffb070', 3.2], hemi: ['#ffdcc8', '#a8705a', 1.5] },
    { nama: 'Hutan Hijau', belajar: 'Penjumlahan sampai 10', ...siang, rumput: ['#4FB26B', '#36935A'], helai: ['#7fd486', '#37935a'], daun: ['#57c078', '#1d6b4d'], palem: ['#1f8051', '#66c67b'], tapak: '#c9a36c', laut: ['#77D9B8', '#1E8F8E'], langit: ['#cdeedd', '#4fae9f'] },
    { nama: 'Malam Bintang', belajar: 'Pengurangan sampai 10', ...siang, rumput: ['#4C9A7C', '#357A6C'], helai: ['#7cc7a0', '#357a6c'], daun: ['#5fb08c', '#235a5c'], palem: ['#246a5c', '#5fb58c'], pasir: '#D9C7A6', basah: '#A8977F', tapak: '#b7a482', laut: ['#5FB8C9', '#1F4A86'], langit: ['#6d8fc7', '#1d2a63'], hangat: '#a98fd0', awan: '#8fa3d6', matahari: ['#c3d4ff', 2.3], hemi: ['#9db7ff', '#4a5a7a', 1.7], malam: true },
    { nama: 'Pulau Salju', belajar: 'Puluhan dan satuan', ...siang, rumput: ['#F4FAFF', '#D5E8F5'], helai: ['#ffffff', '#b9d8ea'], daun: ['#ffffff', '#5fa59b'], palem: ['#4f9a8c', '#eafaff'], pasir: '#DCEBF5', basah: '#A9C6DB', tapak: '#C3D3DE', laut: ['#B5ECF3', '#4A9CC9'], langit: ['#e3f3fb', '#7fb9e6'], hangat: '#fff3f0', matahari: ['#fff2dc', 2.6], hemi: ['#e4f3ff', '#9db4c8', 1.4] },
    { nama: 'Padang Emas', belajar: 'Penjumlahan sampai 20', ...siang, rumput: ['#E9C35A', '#D0A343'], helai: ['#f9e08a', '#cf9f3e'], daun: ['#d9c74e', '#8b8a35'], palem: ['#7f9a3d', '#cfd05e'], pasir: '#F6DDA8', basah: '#D9AE73', tapak: '#C98F55', laut: ['#8FE0D2', '#2F9FB0'], langit: ['#ffeccb', '#6fbfe0'] },
    { nama: 'Pulau Permen', belajar: 'Pengurangan sampai 20', ...siang, rumput: ['#FFB3CF', '#F690B9'], helai: ['#ffd6e6', '#ef7fae'], daun: ['#c9a7ff', '#8a63d6'], palem: ['#38b8a6', '#9cf0d8'], pasir: '#FFF1CF', basah: '#F3CFA6', tapak: '#FFF0F5', laut: ['#A8F0EA', '#5BA8E8'], langit: ['#ffe3f0', '#94b8ff'], hangat: '#fff0c9' },
    { nama: 'Laut Karang', belajar: 'Bilangan sampai 100', ...siang, rumput: ['#5CC9A7', '#3BA893'], helai: ['#93ead0', '#3ba893'], daun: ['#ff9d7a', '#d9506b'], palem: ['#1f9b8f', '#7fe0b8'], laut: ['#8AF0E0', '#1C86C4'], langit: ['#d3f3f4', '#3f9fe0'] },
    { nama: 'Pulau Pelangi', belajar: 'Tambah dan kurang sampai 100', ...siang, rumput: ['#8BD65A', '#4FC08A'], helai: ['#ffe06a', '#5cbf6a'], daun: ['#ffd45a', '#f0708a'], palem: ['#7a5be0', '#ff9fc0'], laut: ['#9BEFE0', '#6C7BE8'], langit: ['#ffe9d2', '#8f9cf5'], hangat: '#ffd0e0' }
  ];

  // Angka acak dengan benih, supaya level yang sama selalu sama
  const benihBaru = b => () => {
    b = (b + 0x6D2B79F5) | 0;
    let t = Math.imul(b ^ (b >>> 15), 1 | b);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const bulat = (a, b) => a + Math.floor(K.acak() * (b - a + 1)); // a sampai b
  const pilih = d => d[Math.floor(K.acak() * d.length)];
  const kocok = d => { for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(K.acak() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };

  // ---------- Soal ----------
  // Hasil: { teks, ucap, jawab, pilihan: [3 angka], bantu? }
  const denganPilihan = (s, maks) => {
    const j = s.jawab, dekat = kocok([j - 1, j + 1, j + 2, j - 2, ...(maks > 20 ? [j + 10, j - 10, (j % 10) * 10 + Math.floor(j / 10)] : [])]).filter(v => v >= 0 && v <= maks);
    s.pilihan = kocok([j, ...[...new Set(dekat)].filter(v => v !== j).slice(0, 2)]);
    return s;
  };
  const urutan = (maks, k) => {
    const n = bulat(1, maks - 3), jenis = k <= 3 ? 0 : bulat(0, 2);
    if (jenis === 0) return { teks: `${n}, ${n + 1}, ${n + 2}, ?`, ucap: `${n}, ${n + 1}, ${n + 2}. Setelah itu berapa?`, jawab: n + 3 };
    if (jenis === 1) return { teks: `${n}, ?, ${n + 2}`, ucap: `Angka apa di antara ${n} dan ${n + 2}?`, jawab: n + 1 };
    return { teks: `?, ${n + 1}, ${n + 2}`, ucap: `Angka apa sebelum ${n + 1}?`, jawab: n };
  };
  const tambah = (min, maks) => {
    const j = bulat(min, maks), a = bulat(1, j - 1);
    return { teks: `${a} + ${j - a} = ?`, ucap: `${a} ditambah ${j - a} sama dengan berapa?`, jawab: j, bantu: j <= 10 && { a, b: j - a } };
  };
  const kurang = (min, maks) => {
    const a = bulat(min, maks), b = bulat(1, a - 1);
    return { teks: `${a} - ${b} = ?`, ucap: `${a} dikurangi ${b} sama dengan berapa?`, jawab: a - b, bantu: a <= 10 && { a: a - b, hilang: b } };
  };
  const puluhan = () => {
    const p = bulat(1, 9), s = bulat(1, 9);
    return K.acak() < .5 ? { teks: `${p * 10} + ${s} = ?`, ucap: `${p * 10} ditambah ${s} sama dengan berapa?`, jawab: p * 10 + s }
      : { teks: `${p} puluhan, ${s} satuan`, ucap: `${p} puluhan dan ${s} satuan. Angka berapa?`, jawab: p * 10 + s };
  };
  const terbesar = () => {
    const d = new Set(); while (d.size < 3) d.add(bulat(1, 100));
    const besar = K.acak() < .5, n = [...d];
    return { teks: besar ? 'Mana paling besar?' : 'Mana paling kecil?', ucap: besar ? 'Mana angka yang paling besar?' : 'Mana angka yang paling kecil?', jawab: Math[besar ? 'max' : 'min'](...n), pilihan: n };
  };
  const soal = (dunia, k) => {
    switch (dunia) {
      case 3: return denganPilihan(urutan(8 + Math.ceil(k * 1.2), k), 20);
      case 4: return denganPilihan(tambah(2 + Math.floor(k / 3), 4 + Math.ceil(k * .6)), 10);
      case 5: return denganPilihan(kurang(3 + Math.floor(k / 3), 4 + Math.ceil(k * .6)), 10);
      case 6: return denganPilihan(puluhan(), 100);
      case 7: return denganPilihan(tambah(8 + Math.floor(k / 3), 11 + Math.floor(k * .9)), 20);
      case 8: return denganPilihan(kurang(8 + Math.floor(k / 3), 11 + Math.floor(k * .9)), 20);
      case 9: return K.acak() < .4 ? terbesar() : denganPilihan(urutan(40 + k * 6, 9), 100);
      default: return denganPilihan(K.acak() < .5 ? tambah(20 + k * 3, 50 + k * 5) : kurang(20 + k * 3, 50 + k * 5), 100);
    }
  };

  // ---------- Menyusun satu level ----------
  const TEMAN = [['monyet', 'Monyet', .85], ['gajah', 'Gajah', 1.25], ['kura', 'Kura-kura', 1.25]], BUAH = ['pisang', 'semangka', 'mangga', 'rambutan', 'nanas', 'jeruk', 'manggis', 'durian'];
  K.susunLevel = level => {
    const dunia = Math.ceil(level / 10), k = (level - 1) % 10 + 1, n = dunia === 1 && k <= 3 ? 2 : 3;
    K.acak = benihBaru(level * 7919);
    K.tema = K.TEMA[dunia - 1];
    K.pulau = [];
    let sisi = K.acak() < .5 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const s = K.pulau[i - 1], r = 11.6 + K.acak() * 2;
      const tx = -sisi * (1 + K.acak() * 2.4);
      K.pulau.push({ x: s ? s.x + sisi * (1 + K.acak() * 3.5) : 0, z: s ? s.z - s.r - r - 6.3 : 0, r, f: K.acak() * 6.28, teman: [tx, -2.6 - K.acak()], jamur: [], palem: [], pohon: [], buah: {}, peti: [], pesta: i === n - 1 });
      sisi = -sisi;
    }
    K.siapkanJembatan();

    const urutTeman = kocok(TEMAN.slice()), urutBuah = kocok(BUAH.slice(0, level <= 3 ? 4 : 8)); // buah baru mulai muncul di level 4
    K.misi = K.pulau.map((p, i) => {
      const [teman, nama, r] = urutTeman[i], buah = urutBuah[i], m = { teman, nama, r, minta: {} };
      const hitung = dunia <= 2 || i === 0;
      if (!hitung) { // tiga pertanyaan; tiap jawaban benar memberi satu buah
        m.minta[buah] = 3; m.hadiah = buah; m.soal = [];
        while (m.soal.length < 3) { const s = soal(dunia, k); if (!m.soal.some(q => q.teks === s.teks && q.jawab === s.jawab)) m.soal.push(s); }
      } else {
        const maks = dunia === 1 ? Math.min(5, 2 + Math.ceil(k / 3)) : dunia === 2 ? Math.min(10, 5 + Math.ceil(k / 2)) : 4;
        const jml = level === 1 ? 3 + i : bulat(Math.max(2, maks - 2), maks), lain = urutBuah[(i + 1) % 4];
        if (jml >= 3 && (i === n - 1 || k > 5) && level > 1) { const a = bulat(1, jml - 1); m.minta[buah] = a; m.minta[lain] = jml - a; m.pengecoh = level > 6 ? urutBuah[(i + 2) % 4] : null; }
        else { m.minta[buah] = jml; m.pengecoh = level > 1 || i ? lain : null; }
      }
      return m;
    });

    // Letak benda: titik acak yang cukup berjauhan
    K.pulau.forEach((p, i) => {
      const m = K.misi[i], isi = [[...p.teman, 3.3]], ujung = [];
      if (i) ujung.push([K.jembatan[i - 1].x - p.x, K.jembatan[i - 1].z2 - p.z]); else ujung.push([0, p.r * .5]);
      if (K.jembatan[i]) ujung.push([K.jembatan[i].x - p.x, K.jembatan[i].z1 - p.z]);
      const titik = (dalam, luar, jarak, syarat = () => true) => {
        for (let c = 0; ; c++) {
          if (c % 60 === 59) jarak *= .9;
          const a = K.acak() * 6.283, d = (dalam + (luar - dalam) * Math.sqrt(K.acak())) * p.r, x = Math.cos(a) * d, z = Math.sin(a) * d;
          if (K.tanah(p.x + x, p.z + z) < .72 || (c < 900 && !syarat(x, z, a))) continue;
          if (isi.every(q => Math.hypot(q[0] - x, q[1] - z) > Math.max(jarak, Math.min(q[2], jarak + 1))) && ujung.every(q => Math.hypot(q[0] - x, q[1] - z) > Math.min(3, jarak))) { isi.push([x, z, 0]); return [x, z]; }
        }
      };
      const banyakJamur = n === 2 ? 1 + i : 1;
      for (let j = 0; j < banyakJamur; j++) p.jamur.push(titik(.3, .66, 3.4));
      if (m.soal) for (let j = 0; j < 5; j++) p.peti.push(titik(.25, .74, 4, (x, z) => K.jarakJalan(p.x + x, p.z + z) > 1.6));
      else {
        for (const [b, jml] of Object.entries(m.minta)) p.buah[b] = Array.from({ length: jml }, () => titik(.2, .76, 3.2));
        if (m.pengecoh) p.buah[m.pengecoh] = [titik(.3, .76, 3), titik(.3, .76, 3)];
      }
      // Pohon di pinggir, tidak di sisi dekat kamera supaya pandangan tidak tertutup
      const pinggir = (x, z) => z < p.r * .15 && Math.abs(x) > p.r * .3;
      const np = bulat(4, 6), nh = bulat(3, 4);
      for (let j = 0; j < np; j++) p.palem.push(titik(.72, .9, 2.7, pinggir));
      for (let j = 0; j < nh; j++) p.pohon.push(titik(.72, .86, 3, pinggir));
    });
    K.info = { level, dunia, k };
  };
})();
