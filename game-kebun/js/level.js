// 100 level berhitung: 10 dunia x 10 level. Tiap dunia menanam 2 tanaman dan membawa satu kemampuan berhitung baru.
'use strict';
(() => {
  const JUMLAH_LEVEL = 100;
  // nama dunia, yang dipelajari, teman hewan
  const DUNIA = [
    ['Halaman Rumah', 'Membilang sampai 5', 'kelinci'], ['Bukit Bunga', 'Membilang sampai 10', 'ayam'], ['Kebun Pantai', 'Menambah sampai 10', 'monyet'], ['Lereng Gunung', 'Mengurangi sampai 10', 'domba'], ['Ladang Savana', 'Berhitung sampai 15', 'sapi'],
    ['Tepi Hutan', 'Membagi sama banyak', 'beruang'], ['Kebun Awan', 'Mengikat puluhan', 'kura'], ['Kebun Kunang', 'Tambah dan kurang sampai 20', 'gajah'], ['Sawah Hijau', 'Baris dan perkalian', 'bebek'], ['Kebun Pelangi', 'Tantangan untuk ahli hitung', 'kancil']
  ].map(([nama, ajar, hewan]) => ({ nama, ajar, hewan }));
  const TANAMAN = [
    ['Wortel', 'Wortel adalah akar yang bisa dimakan.', 'Wortel tumbuh di dalam tanah.', 'Wortel paling sering berwarna jingga, tapi ada juga yang ungu.'],
    ['Tomat', 'Tomat itu buah, karena di dalamnya ada biji.', 'Tomat muda berwarna hijau, lalu memerah.', 'Saus tomat dibuat dari banyak tomat.'],
    ['Jagung', 'Satu tongkol jagung bisa punya ratusan biji.', 'Jagung punya rambut di ujung tongkolnya.', 'Berondong dibuat dari biji jagung kering.'],
    ['Stroberi', 'Biji stroberi ada di bagian luar buahnya.', 'Stroberi suka udara yang sejuk.', 'Bunga stroberi biasanya berwarna putih.'],
    ['Kol', 'Kol adalah kumpulan daun yang saling membungkus.', 'Ada kol hijau, ada juga kol ungu.', 'Kol tumbuh baik di daerah yang sejuk.'],
    ['Terong', 'Terong ada yang ungu, putih, dan hijau.', 'Bunga terong biasanya berwarna ungu.', 'Terong masih kerabat tomat.'],
    ['Cabai', 'Cabai pedas karena ada zat bernama kapsaisin.', 'Banyak cabai hijau berubah merah saat matang.', 'Burung tidak merasa pedas saat makan cabai.'],
    ['Labu', 'Labu tumbuh merambat di tanah.', 'Bunga labu berwarna kuning.', 'Biji labu juga bisa dimakan.'],
    ['Semangka', 'Sebagian besar isi semangka adalah air.', 'Semangka tumbuh merambat di tanah.', 'Daging semangka ada yang merah, ada yang kuning.'],
    ['Kentang', 'Kentang tumbuh di dalam tanah.', 'Kentang suka daerah pegunungan yang sejuk.', 'Keripik kentang dibuat dari irisan kentang tipis.'],
    ['Nanas', 'Nanas tumbuh dekat tanah, bukan di pohon tinggi.', 'Satu nanas terbentuk dari banyak bunga kecil.', 'Mahkota nanas bisa ditanam lagi.'],
    ['Timun', 'Sebagian besar isi timun adalah air.', 'Timun punya sulur untuk merambat.', 'Dalam dongeng, Kancil suka mengambil timun Pak Tani.'],
    ['Bawang merah', 'Bawang merah tersusun berlapis-lapis.', 'Memotong bawang bisa membuat mata berair.', 'Brebes di Jawa Tengah terkenal dengan bawang merahnya.'],
    ['Bunga matahari', 'Bunga matahari muda bergerak mengikuti matahari.', 'Bijinya bisa dimakan dan dibuat minyak.', 'Satu bunga matahari terdiri dari banyak bunga kecil.'],
    ['Jamur', 'Jamur tidak punya daun dan bukan tumbuhan.', 'Jamur suka tempat yang lembap.', 'Jangan makan jamur liar, ya. Ada yang beracun.'],
    ['Lobak', 'Lobak adalah akar, seperti wortel.', 'Ada lobak putih, ada juga lobak merah.', 'Daun lobak juga bisa dimakan.'],
    ['Padi', 'Nasi yang kita makan berasal dari padi.', 'Padi yang matang berwarna kuning dan merunduk.', 'Padi sering ditanam di sawah yang berair.'],
    ['Buah naga', 'Buah naga tumbuh di tanaman kaktus.', 'Bunga buah naga mekar di malam hari.', 'Biji buah naga kecil, hitam, dan bisa dimakan.'],
    ['Ubi ungu', 'Ubi jalar adalah akar yang membesar.', 'Ubi jalar ada yang ungu, jingga, dan putih.', 'Ubi bisa direbus, dikukus, atau dibakar.'],
    ['Melon', 'Melon masih kerabat timun dan semangka.', 'Kulit melon ada yang berpola seperti jaring.', 'Melon tumbuh merambat dan bunganya kuning.']
  ].map(([nama, ...cerita]) => ({ nama, cerita }));
  /* Isi level, satu kata untuk satu kegiatan:
     t5 tanam 5 | s2 siram tiap tanaman 2 kali | p5/7 petik 5 dari 7 | +3>5 ada 3, tambah jadi 5 | -2/6 beri 2 dari 6, hitung sisanya
     e7 kotak telur sudah berisi 7, penuhi jadi 10 | =6/2 timbangan: kiri 6, kanan sudah 2 | b8/2 bagi 8 untuk 2 teman | u2:2:5 urutkan 5 ulat mulai 2 lompat 2
     o3,2 pesanan 3 dan 2 | i23 ikat 23 per sepuluh | k3x4 isi 3 keranjang masing-masing 4 | g3x4 tanam 3 baris isi 4 */
  const RENCANA = [
    ['t2 s1 p2', 't3 s1 p3', 'u1:1:4 p3/5', 't4 s1 p4', 'p4/6 o2,1', 't5 s1 p5', 'u1:1:5 o2,3', 'p5/7 o3,2', 't5 s1 o1,4', 'u1:1:5 t5 s1 p4/5'],
    ['t6 s1 p6', 'e8 p7/9', 'u1:1:7 t7 s1', 't8 s1 p8', 'e5 o4,3', 'u3:1:7 p8/10', 'e6 t7 s1 p7', 'p9/12 o5,4', 'u1:1:10 e4', 't10 s1 p10 e3'],
    ['+2>4 t4 s1', 'p3/5 +3>5', '=4/1 +3>6', 't6 s1 +4>6', 'e7 =5/2', '+5>8 p8/10', '=6/2 +2>7', 'o3,4 +6>10', 't7 s1 p7 +7>10', '=7/3 e4 +5>10'],
    ['t4 s1 -1/4', '-2/5 p3/5', 'u5:-1:5 -3/6', '-2/7 +4>6', 't6 s1 -3/6', '-4/8 =6/3', 'u8:-1:8 -5/9', 'e6 -4/9', '-6/10 +5>9', 't8 s1 -3/8 -5/10'],
    ['t11 s1 p11', '=9/4 +8>11', 'u9:1:7 -4/12', 'p12/15 o5,6', '+9>13 =10/6', 'e2 -5/13', 't12 s1 -6/12', 'o4,3,5 +8>14', 'u15:-1:8 -7/15', 'p14/16 =12/5 +7>15'],
    ['b4/2 t4 s2', 'b6/2 k2x2', 'u2:2:5 k3x2', 't3 s2 b6/3', 'k4x2 b8/2', 'b9/3 u2:2:6', 'k2x3 t4 s2', 'b8/4 k3x3', 'b10/2 k5x2', 'u2:2:8 b12/3 k4x3'],
    ['i12 u10:1:6', 'i15 p10/12', 'i13 e5', 'u10:10:5 i18', 'i20 t10 s1', 'i16 +10>14', 'i21 b10/2', 'u5:5:6 i24', 'i26 k2x5', 'u10:10:8 i30 e6'],
    ['+8>12 -3/11', '-6/14 =13/8', 'u11:1:8 +9>16', 'i17 -7/17', 'o6,5,4 +12>17', '-8/16 e1', '+11>18 -9/18', '=15/9 u20:-1:8', '+13>20 -5/19', '-12/20 i23 +14>20'],
    ['g2x3 s1 p6', 'g3x3 s1', 'g2x5 k5x2', 'u3:3:6 g3x4', 'g4x4 b12/4', 'k4x3 g2x6', 'g3x5 b15/3', 'u4:4:6 g4x5', 'k5x3 g3x6', 'g5x5 u5:5:8 b16/4'],
    ['k4x4 -8/16', 'g4x6 b18/3', 'i34 u6:6:6', '+15>20 b20/4', 'k5x4 =14/6', 'g5x6 i37', 'o7,6,5 -11/20', 'b20/5 k3x6', 'i45 g4x7', 't5 s2 g5x7 b24/4 o5,5,5']
  ];
  const SEBUT = { kelinci: 'Kelinci', ayam: 'Ayam', monyet: 'Monyet', domba: 'Domba', sapi: 'Sapi', beruang: 'Beruang', kura: 'Kura-kura', gajah: 'Gajah', bebek: 'Bebek', kancil: 'Kancil' }, HEWAN = DUNIA.map(d => d.hewan);
  const JUDUL = ['Panen berhasil!', 'Hitunganmu pas!', 'Kebunnya subur!', 'Petani hebat!', 'Kerja bagus!'];
  const uraikan = (kata, S, lalu) => {
    const j = kata[0], a = (kata.slice(1).match(/-?\d+/g) || []).map(Number), T = TANAMAN[S.c].nama.toLowerCase(), H = SEBUT[S.hewan], d = { w: S.dunia, c: S.c };
    switch (j) {
      case 't': lalu.n = a[0]; return { ...d, k: 'tanam', n: a[0], kata: `Tanam ${a[0]} bibit ${T}` };
      case 's': return { ...d, k: 'siram', n: lalu.n || 4, kali: a[0], kata: a[0] > 1 ? `Siram tiap tanaman ${a[0]} kali` : 'Siram semua tanamannya' };
      case 'p': return { ...d, k: 'panen', n: a[0], ada: a[1] || Math.max(a[0], lalu.n || 0), kata: `Petik ${a[0]} ${T}` };
      case '+': return { ...d, k: 'tambah', awal: a[0], n: a[1], kata: `Ada ${a[0]} ${T}. Tambah sampai jadi ${a[1]}` };
      case '-': return { ...d, k: 'beri', n: a[0], ada: a[1], hewan: S.hewan, kata: `${H} mau ${a[0]} ${T}. Berikan, ya` };
      case 'e': return { ...d, k: 'telur', awal: a[0], n: 10, kata: 'Penuhi kotaknya sampai 10 telur' };
      case '=': return { ...d, k: 'timbang', n: a[0], awal: a[1], kata: 'Tambah di kanan sampai timbangannya seimbang' };
      case 'b': return { ...d, k: 'bagi', n: a[0], m: a[1], hewan: S.hewan, kata: `Bagi ${a[0]} ${T} sama banyak untuk ${a[1]} teman` };
      case 'u': return { ...d, k: 'urut', daftar: Array.from({ length: a[2] }, (_, i) => a[0] + a[1] * i), kata: `Ketuk ulat dari angka ${a[1] > 0 ? 'kecil ke besar' : 'besar ke kecil'}` };
      case 'o': return { ...d, k: 'pesan', menu: a.map((n, i) => ({ c: (S.c + [0, S.c % 2 ? 19 : 1, 2][i]) % 20, n })), hewan: S.hewan, kata: `Siapkan pesanan ${H}` };
      case 'i': return { ...d, k: 'ikat', n: a[0], kata: `Usap ${T} untuk mengikatnya 10-10` };
      case 'k': return { ...d, k: 'kelompok', m: a[0], isi: a[1], n: a[0] * a[1], kata: `Isi ${a[0]} keranjang, masing-masing ${a[1]} ${T}` };
      case 'g': lalu.n = a[0] * a[1]; return { ...d, k: 'baris', a: a[0], b: a[1], kata: `Buat ${a[0]} baris, tiap baris ${a[1]} bibit` };
    }
  };
  const susun = l => {
    const w = Math.floor((l - 1) / 10), i = (l - 1) % 10, c = w * 2 + (i > 4 ? 1 : 0), S = { level: l, dunia: w, c, hewan: i % 3 === 2 && w ? HEWAN[(w * 3 + i) % w] : DUNIA[w].hewan }, lalu = {};
    return { ...S, nama: `Kebun ${TANAMAN[c].nama.toLowerCase()}`, judul: JUDUL[(l * 3) % 5], cerita: TANAMAN[c].cerita[i % 3], langkah: RENCANA[w][i].split(' ').map(k => uraikan(k, S, lalu)) };
  };
  const M = { JUMLAH_LEVEL, DUNIA, TANAMAN, HEWAN, SEBUT, RENCANA, susun };
  if (typeof window !== 'undefined') window.Level = M; else self.Level = M;
})();
