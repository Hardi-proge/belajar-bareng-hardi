// 100 level: 20 dino x 5 tahap (gali, susun tulang, tetaskan, rawat bayi, rawat sampai besar). Tiap dunia berisi 2 dino.
'use strict';
(() => {
  const JUMLAH_LEVEL = 100, angka = n => ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'][n] || String(n);
  const DUNIA = [
    ['Lembah Pakis', 'Menyapu pasir dan menyusun kerangka pertama'], ['Bukit Bunga', 'Memecah batu untuk menemukan fosil'], ['Pantai Karang', 'Menyusun lebih banyak tulang'], ['Lereng Gunung Api', 'Mengenali tulang yang bukan pasangannya'], ['Gurun Merah', 'Menggali lebih dalam'],
    ['Rimba Jamur', 'Membedakan telur yang mirip'], ['Negeri Es', 'Memilih makanan yang cocok'], ['Rawa Kunang', 'Kerangka dengan banyak kepingan'], ['Lembah Kristal', 'Merawat dino dengan lebih banyak kegiatan'], ['Negeri Pelangi', 'Tantangan untuk ahli dino']
  ].map(([nama, ajar]) => ({ nama, ajar }));
  // nama, cara membaca, makanan, ukuran, lalu tiga cerita: saat fosil ketemu, saat kerangka jadi, saat dirawat
  const SPESIES = [
    ['Triceratops', 'tri-se-ra-tops', 'daun', 'Panjangnya sekitar 9 meter', 'Triceratops artinya muka bertanduk tiga.', 'Tanduknya bisa sepanjang 1 meter!', 'Triceratops makan tumbuhan dengan paruhnya yang tajam.'],
    ['Stegosaurus', 'ste-go-sau-rus', 'daun', 'Panjangnya bisa sampai 9 meter', 'Stegosaurus punya lempeng besar di punggungnya.', 'Duri di ujung ekornya dipakai untuk membela diri.', 'Stegosaurus makan pakis dan tumbuhan rendah.'],
    ['Brachiosaurus', 'bra-ki-o-sau-rus', 'daun', 'Panjangnya sekitar 22 meter', 'Kaki depan Brachiosaurus lebih panjang dari kaki belakangnya.', 'Lehernya panjang seperti jerapah.', 'Brachiosaurus makan daun di pohon yang tinggi.'],
    ['Parasaurolophus', 'pa-ra-sau-ro-lo-fus', 'daun', 'Panjangnya sekitar 9 meter', 'Jambul Parasaurolophus panjang dan berongga.', 'Jambulnya mungkin dipakai untuk bersuara seperti terompet.', 'Parasaurolophus bisa berjalan dengan dua atau empat kaki.'],
    ['Tyrannosaurus', 'ti-ra-no-sau-rus', 'daging', 'Panjangnya sekitar 12 meter', 'Gigi Tyrannosaurus sebesar pisang!', 'Tangannya kecil dan hanya punya dua jari.', 'Gigitan Tyrannosaurus termasuk yang paling kuat di darat.'],
    ['Ankylosaurus', 'an-ki-lo-sau-rus', 'daun', 'Panjangnya sekitar 8 meter', 'Punggung Ankylosaurus dilindungi zirah tulang.', 'Ujung ekornya keras seperti palu.', 'Ankylosaurus makan tumbuhan yang tumbuh rendah.'],
    ['Velociraptor', 've-lo-si-rap-tor', 'daging', 'Kira-kira sebesar kalkun', 'Velociraptor kecil, kira-kira sebesar kalkun.', 'Cakar di kakinya melengkung dan tajam.', 'Velociraptor punya bulu, tapi tidak bisa terbang.'],
    ['Spinosaurus', 'spi-no-sau-rus', 'ikan', 'Panjangnya sekitar 14 meter', 'Spinosaurus punya layar tinggi di punggungnya.', 'Moncongnya panjang seperti buaya.', 'Spinosaurus suka makan ikan.'],
    ['Diplodocus', 'di-plo-do-kus', 'daun', 'Panjangnya lebih dari 2 bus', 'Ekor Diplodocus sangat panjang, seperti cambuk.', 'Lehernya juga panjang, tapi kepalanya kecil.', 'Diplodocus menarik daun dengan giginya yang seperti sisir.'],
    ['Pachycephalosaurus', 'pa-ki-se-fa-lo-sau-rus', 'daun', 'Panjangnya sekitar 3 meter', 'Pachycephalosaurus artinya kadal berkepala tebal.', 'Kubah di kepalanya terbuat dari tulang yang tebal.', 'Pachycephalosaurus mungkin makan daun, buah, dan biji.'],
    ['Iguanodon', 'i-gua-no-don', 'daun', 'Panjangnya sekitar 10 meter', 'Iguanodon punya duri besar di ibu jarinya.', 'Dulu orang mengira duri itu tanduk di hidungnya.', 'Iguanodon termasuk dino pertama yang diberi nama.'],
    ['Gallimimus', 'ga-li-mi-mus', 'buah', 'Panjangnya sekitar 6 meter', 'Gallimimus artinya peniru ayam.', 'Kakinya panjang, jadi larinya cepat sekali.', 'Gallimimus tidak punya gigi. Mulutnya berparuh.'],
    ['Cryolophosaurus', 'kri-o-lo-fo-sau-rus', 'daging', 'Panjangnya 6 sampai 8 meter', 'Fosil Cryolophosaurus ditemukan di Antartika yang dingin.', 'Jambul di kepalanya berbentuk seperti kipas.', 'Dulu Antartika lebih hangat, jadi dino bisa hidup di sana.'],
    ['Therizinosaurus', 'te-ri-zi-no-sau-rus', 'daun', 'Panjangnya sekitar 10 meter', 'Cakar Therizinosaurus sepanjang setengah meter!', 'Cakarnya termasuk yang paling panjang di dunia.', 'Walau cakarnya besar, Therizinosaurus makan tumbuhan.'],
    ['Oviraptor', 'o-vi-rap-tor', 'buah', 'Panjangnya sekitar 2 meter', 'Oviraptor artinya pencuri telur. Ternyata itu keliru!', 'Kerabat Oviraptor ditemukan sedang mengerami telurnya.', 'Oviraptor punya paruh dan bulu seperti burung.'],
    ['Carnotaurus', 'kar-no-tau-rus', 'daging', 'Panjangnya sekitar 8 meter', 'Carnotaurus punya dua tanduk di atas matanya.', 'Tangannya pendek sekali.', 'Carnotaurus artinya banteng pemakan daging.'],
    ['Styracosaurus', 'sti-ra-ko-sau-rus', 'daun', 'Panjangnya lebih dari 5 meter', 'Perisai leher Styracosaurus penuh duri panjang.', 'Tanduk di hidungnya besar.', 'Styracosaurus masih kerabat Triceratops.'],
    ['Amargasaurus', 'a-mar-ga-sau-rus', 'daun', 'Panjangnya 9 sampai 13 meter', 'Amargasaurus punya dua baris duri di lehernya.', 'Fosilnya ditemukan di Argentina.', 'Amargasaurus makan tumbuhan dan berjalan dengan empat kaki.'],
    ['Protoceratops', 'pro-to-se-ra-tops', 'daun', 'Panjangnya sekitar 2 meter', 'Protoceratops kecil, panjangnya sekitar 2 meter.', 'Ia punya perisai leher, tapi tidak punya tanduk besar.', 'Fosil Protoceratops banyak ditemukan di Gurun Gobi.'],
    ['Argentinosaurus', 'ar-gen-ti-no-sau-rus', 'daun', 'Panjangnya sekitar 35 meter', 'Argentinosaurus termasuk hewan darat paling besar.', 'Beratnya kira-kira seperti dua belas gajah!', 'Tulang Argentinosaurus ditemukan di Argentina.']
  ].map(([nama, baca, makan, ukuran, ...cerita]) => ({ nama, baca, makan, ukuran, cerita }));
  const NAMA = ['Bobo', 'Kiki', 'Dodo', 'Mimi', 'Toto', 'Lala', 'Gogo', 'Nana', 'Popo', 'Riri', 'Zuzu', 'Momo'], pilihanNama = d => Array.from({ length: 6 }, (_, i) => NAMA[(d * 5 + i) % NAMA.length]);
  const TAHAP = ['Gali fosil', 'Susun tulang', 'Tetaskan telur', 'Rawat bayi dino', 'Rawat sampai besar'];
  const POLA = ['bintik', 'garis', 'belang', 'zigzag', 'topi'], SISA = ['mandi', 'bola', 'umpet', 'duri'], LAIN = { daun: 'buah', buah: 'daun', daging: 'ikan', ikan: 'daging' };
  // {n} diganti dengan nama yang dipilih anak untuk dinonya
  const rawat = (k, d, w, ke) => {
    if (k === 'makan') { const m = SPESIES[d].makan, a = 2 + Math.min(3, Math.floor(w / 3)) + ke, menu = [{ b: m, n: Math.min(5, a) }]; if (w > 1 && ke || w > 5) menu.push({ b: LAIN[m], n: 1 + (d + ke) % 2 + (w > 6 ? 1 : 0) }); return { k, menu, palsu: w < 2 ? ['batu'] : ['batu', 'sepatu'].slice(0, 3 - menu.length + (w > 5 ? 1 : 0)), kata: `Beri {n} ${menu.map(x => `${angka(x.n)} ${x.b}`).join(' dan ')}` }; }
    if (k === 'mandi') return { k, n: 4 + Math.min(5, Math.floor(w / 2)) + ke, kata: 'Wah, kotor! Gosok lumpur di badan {n}' };
    if (k === 'bola') return { k, n: 3 + Math.min(4, Math.floor(w / 2)), kata: 'Main bola yuk! Ketuk bolanya' };
    if (k === 'umpet') return { k, n: w < 2 ? 3 : w < 6 ? 4 : 5, putaran: w < 3 ? 2 : 3, kata: 'Petak umpet! {n} ada di semak mana?' };
    if (k === 'duri') return { k, n: 2 + Math.min(4, Math.floor(w / 2)), kata: 'Aduh! Tarik duri dari badan {n}' };
    return { k: 'tidur', kata: '{n} mengantuk. Elus kepalanya pelan-pelan' };
  };
  const susun = l => {
    const d = Math.floor((l - 1) / 5), tahap = (l - 1) % 5, w = Math.floor((l - 1) / 10), S = SPESIES[d], dasar = { level: l, dunia: w, d, tahap, spesies: S };
    const jumlahTulang = [5, 5, 6, 6, 6, 7, 7, 8, 8, 9][w], s = (d % 2);
    if (tahap === 0) return { ...dasar, nama: `Fosil ${S.nama}`, judul: 'Fosilnya ketemu!', cerita: S.cerita[0], langkah: [{ k: 'gali', n: jumlahTulang, batu: [0, 2, 2, 3, 3, 4, 4, 5, 5, 6][w], dalam: .3 + w * .028, kata: 'Sapu pasirnya. Cari tulang dino!' }] };
    if (tahap === 1) return { ...dasar, nama: `Kerangka ${S.nama}`, judul: `Ini ${S.nama}!`, cerita: S.cerita[1], langkah: [{ k: 'susun', n: jumlahTulang, palsu: w < 3 ? 0 : w < 7 ? 1 : 2, kata: 'Taruh tiap tulang di tempatnya' }] };
    if (tahap === 2) return { ...dasar, nama: `Telur ${S.nama}`, judul: 'Halo, {n}!', cerita: `${S.nama} dibaca ${S.baca}.`, langkah: [{ k: 'cari', n: [3, 3, 4, 4, 5, 6, 6, 6, 8, 8][w], mirip: w > 2, pola: POLA[d % 5], kata: 'Cari telur yang sama dengan contoh' }, { k: 'warnai', kata: 'Mau dino warna apa?' }, { k: 'hangat', kata: 'Elus telurnya supaya hangat' }, { k: 'tetas', n: 4 + s, kata: 'Ketuk telurnya. Ayo menetas!' }, { k: 'nama', pilihan: pilihanNama(d), kata: 'Siapa nama dinomu?' }] };
    const D = tahap === 3 ? ['makan', SISA[d % 4], s ? 'tidur' : SISA[(d + 2) % 4], ...(w > 7 ? [SISA[(d + 1) % 4]] : [])] : [SISA[(d + 1) % 4], 'makan', SISA[(d + 3) % 4], ...(w > 2 ? [SISA[(d + 2) % 4]] : []), ...(w > 7 ? [SISA[d % 4]] : [])];
    return { ...dasar, nama: tahap === 3 ? `Bayi ${S.nama}` : `${S.nama} dewasa`, judul: tahap === 3 ? '{n} tambah besar!' : '{n} sudah besar!', cerita: tahap === 3 ? S.cerita[2] : `${S.ukuran}. Sekarang {n} tinggal di pulaumu.`, langkah: D.map(k => rawat(k, d, w, tahap - 3)) };
  };
  const M = { JUMLAH_LEVEL, DUNIA, SPESIES, TAHAP, POLA, NAMA, pilihanNama, angka, susun };
  if (typeof window !== 'undefined') window.Level = M; else self.Level = M;
})();
