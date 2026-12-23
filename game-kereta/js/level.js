// Isi pelajaran (10 daerah, 40 benda) dan susunan 100 level.
// Bisa diperiksa dengan Node: require('./js/level.js').susun(1)
'use strict';
(() => {
  const JENIS = { rumah: 'rumah adat', makanan: 'makanan', hewan: 'hewan', musik: 'alat musik' }, URUT = Object.keys(JENIS);

  // `juga`: daerah lain yang juga punya benda itu, supaya tidak pernah jadi pilihan yang membingungkan.
  // `letak`: kalimat petunjuk peta. `pin`: bujur dan lintang.
  const DAERAH = [
    { nama: 'Sumatra Barat', pin: [100.6, -.8], letak: 'Sumatra Barat ada di Pulau Sumatra, pulau besar paling barat.', isi: {
      rumah: { id: 'gadang', nama: 'Rumah Gadang', fakta: 'Atap Rumah Gadang melengkung ke atas seperti tanduk kerbau.', teka: ['Atapku runcing dan melengkung seperti tanduk kerbau. Rumah apakah aku?', 'Aku rumah orang Minangkabau. Ujung atapku menunjuk ke langit. Apa namaku?'] },
      makanan: { id: 'rendang', nama: 'Rendang', fakta: 'Rendang adalah daging yang dimasak lama dengan santan dan rempah.', teka: ['Aku daging yang dimasak lama dengan santan dan rempah. Warnaku gelap. Apa namaku?', 'Kuahku dari santan, tetapi dimasak sampai hampir kering. Masakan daging apakah aku?'] },
      hewan: { id: 'kuau', nama: 'Kuau raja', juga: [1, 4], fakta: 'Sayap burung kuau raja penuh bulatan mirip mata, jadi dijuluki seratus mata.', teka: ['Aku burung besar. Sayapku penuh bulatan mirip mata. Siapa aku?', 'Julukanku burung seratus mata. Ekorku panjang sekali. Siapa aku?'] },
      musik: { id: 'talempong', nama: 'Talempong', juga: [], fakta: 'Talempong adalah deretan gong kecil yang dipukul.', teka: ['Aku deretan gong kecil yang dipukul bergantian. Alat musik apakah aku?', 'Bentukku seperti panci kecil terbalik dengan tonjolan di atasnya. Apa namaku?'] } } },
    { nama: 'Lampung', pin: [105, -4.9], letak: 'Lampung ada di ujung selatan Pulau Sumatra.', isi: {
      rumah: { id: 'sesat', nama: 'Nuwo Sesat', fakta: 'Nuwo Sesat adalah rumah panggung tempat orang Lampung bermusyawarah.', teka: ['Aku rumah panggung tempat bermusyawarah. Di tanggaku ada payung putih, kuning, dan merah. Apa namaku?', 'Aku balai adat dari ujung selatan Sumatra, dengan payung tiga warna. Apa namaku?'] },
      makanan: { id: 'seruit', nama: 'Seruit', fakta: 'Seruit adalah ikan bakar atau goreng yang dimakan dengan sambal terasi.', teka: ['Aku ikan bakar yang dimakan dengan sambal terasi. Makanan apakah aku?', 'Aku ikan dengan sambal. Orang Lampung suka memakanku bersama-sama. Apa namaku?'] },
      hewan: { id: 'gajah', nama: 'Gajah sumatra', juga: [0], fakta: 'Gajah sumatra mengambil air dan makanan dengan belalai, lalu memasukkannya ke mulut.', teka: ['Hidungku panjang sekali dan telingaku lebar. Siapa aku?', 'Aku hewan darat paling besar di Indonesia. Aku punya belalai. Siapa aku?'] },
      musik: { id: 'gamolan', nama: 'Gamolan', juga: [8], fakta: 'Gamolan dibuat dari bambu dan dimainkan dengan cara dipukul.', teka: ['Bilah dan badanku semuanya dari bambu. Aku dipukul. Alat musik apakah aku?', 'Aku alat musik bambu dari Lampung. Bilahku berjajar di atas satu bambu besar. Apa namaku?'] } } },
    { nama: 'Jawa Barat', pin: [107.6, -6.9], letak: 'Jawa Barat ada di Pulau Jawa bagian barat.', isi: {
      rumah: { id: 'julang', nama: 'Julang Ngapak', fakta: 'Atap Julang Ngapak melebar seperti burung yang membuka sayap.', teka: ['Atapku melebar seperti burung yang membuka sayap. Rumah apakah aku?', 'Aku rumah orang Sunda. Namaku berarti burung julang mengepakkan sayap. Apa namaku?'] },
      makanan: { id: 'batagor', nama: 'Batagor', fakta: 'Batagor singkatan dari bakso tahu goreng. Makannya dengan bumbu kacang.', teka: ['Namaku singkatan dari bakso tahu goreng. Apa namaku?', 'Aku tahu berisi bakso ikan yang digoreng, lalu disiram bumbu kacang. Apa namaku?'] },
      hewan: { id: 'macan', nama: 'Macan tutul jawa', juga: [3], fakta: 'Macan tutul jawa pandai memanjat pohon. Bulunya bertutul-tutul.', teka: ['Buluku kuning bertutul hitam. Aku pandai memanjat pohon. Siapa aku?', 'Aku kucing besar dari hutan Jawa. Badanku penuh tutul. Siapa aku?'] },
      musik: { id: 'angklung', nama: 'Angklung', juga: [3, 5], fakta: 'Angklung dibuat dari bambu dan berbunyi kalau digoyangkan.', teka: ['Aku dari bambu. Goyangkan aku, lalu aku berbunyi. Apa namaku?', 'Aku tidak dipukul dan tidak ditiup. Aku digoyangkan! Alat musik apakah aku?'] } } },
    { nama: 'Jawa Tengah', pin: [110.2, -7.2], letak: 'Jawa Tengah ada di tengah Pulau Jawa.', isi: {
      rumah: { id: 'joglo', nama: 'Joglo', juga: [], fakta: 'Joglo punya atap tinggi di tengah yang disangga tiang-tiang kayu besar.', teka: ['Atapku tinggi di tengah dan disangga tiang-tiang kayu besar. Rumah apakah aku?', 'Aku rumah orang Jawa. Di depanku ada pendapa untuk menerima tamu. Apa namaku?'] },
      makanan: { id: 'lumpia', nama: 'Lumpia Semarang', fakta: 'Lumpia Semarang berisi rebung, yaitu tunas bambu yang masih muda.', teka: ['Aku gulungan kulit tipis berisi rebung. Apa namaku?', 'Bentukku gulungan yang gurih. Aku oleh-oleh dari kota Semarang. Apa namaku?'] },
      hewan: { id: 'kepodang', nama: 'Kepodang emas', juga: [0, 1, 2, 4, 5, 6, 7, 8], fakta: 'Kepodang emas berbulu kuning cerah dan kicauannya merdu.', teka: ['Aku burung kuning cerah dengan garis hitam di kepala. Kicauanku merdu. Siapa aku?', 'Namaku ada kata emasnya, karena buluku kuning cerah. Burung apakah aku?'] },
      musik: { id: 'gong', nama: 'Gong gamelan', juga: [0, 1, 2, 4, 5, 6, 7, 8], fakta: 'Gong adalah alat musik gamelan yang suaranya paling besar dan dalam.', teka: ['Aku bulat, besar, dan digantung. Bunyiku guuung! Alat musik apakah aku?', 'Aku bagian gamelan yang paling besar. Aku dipukul di tengah. Apa namaku?'] } } },
    { nama: 'Kalimantan Timur', pin: [116.6, .6], letak: 'Kalimantan Timur ada di Pulau Kalimantan, di sebelah kanan atau timur.', isi: {
      rumah: { id: 'lamin', nama: 'Rumah Lamin', fakta: 'Rumah Lamin sangat panjang, jadi banyak keluarga Dayak bisa tinggal bersama.', teka: ['Aku panjang sekali. Banyak keluarga tinggal bersama di dalamku. Rumah apakah aku?', 'Aku rumah panggung panjang orang Dayak, dihiasi banyak ukiran. Apa namaku?'] },
      makanan: { id: 'amplang', nama: 'Amplang', fakta: 'Amplang adalah kerupuk ikan kecil yang gurih dan renyah dari Samarinda.', teka: ['Aku kerupuk kecil dari ikan. Kriuk, kriuk! Apa namaku?', 'Bentukku lonjong kecil, sampai dijuluki kuku macan. Kerupuk apakah aku?'] },
      hewan: { id: 'pesut', nama: 'Pesut mahakam', fakta: 'Pesut mirip lumba-lumba, tetapi hidup di Sungai Mahakam.', teka: ['Aku mirip lumba-lumba, tetapi rumahku di sungai. Siapa aku?', 'Kepalaku bulat dan aku berenang di Sungai Mahakam. Siapa aku?'] },
      musik: { id: 'sampe', nama: 'Sampe', fakta: 'Sampe adalah alat musik petik orang Dayak yang dipahat dari kayu.', teka: ['Aku dipetik seperti gitar. Badanku panjang dan dipahat dari kayu. Apa namaku?', 'Aku alat musik petik orang Dayak dengan ukiran indah. Apa namaku?'] } } },
    { nama: 'Bali', pin: [115.15, -8.35], letak: 'Bali adalah pulau kecil di sebelah kanan atau timur Pulau Jawa.', isi: {
      rumah: { id: 'bentar', nama: 'Candi Bentar', juga: [3], sebut: 'bangunan adat', fakta: 'Candi Bentar adalah gerbang yang terbelah dua, kiri dan kanan sama bentuknya.', teka: ['Aku gerbang yang terbelah dua. Orang lewat di tengahku. Apa namaku?', 'Kiri dan kananku sama persis, dan tengahku terbuka. Bangunan apakah aku?'] },
      makanan: { id: 'lilit', nama: 'Sate lilit', fakta: 'Sate lilit dibuat dari daging cincang yang dililitkan pada batang bambu atau serai.', teka: ['Dagingku dicincang, lalu dililitkan pada batangnya. Sate apakah aku?', 'Aku sate, tetapi dagingku tidak ditusuk. Dagingku dililitkan! Apa namaku?'] },
      hewan: { id: 'jalak', nama: 'Jalak bali', fakta: 'Jalak bali berbulu putih dengan warna biru di sekitar mata. Jumlahnya tinggal sedikit.', teka: ['Buluku putih, ujung sayapku hitam, dan sekitar mataku biru. Burung apakah aku?', 'Aku burung putih yang langka, asli dari Pulau Bali. Siapa aku?'] },
      musik: { id: 'cengceng', nama: 'Ceng-ceng', fakta: 'Ceng-ceng adalah kepingan logam yang dipukulkan. Bunyinya ceng, ceng, ceng!', teka: ['Aku kepingan logam bulat. Namaku sama dengan bunyiku. Apa namaku?', 'Kepinganku dipukulkan satu sama lain. Ceng, ceng! Alat musik apakah aku?'] } } },
    { nama: 'Nusa Tenggara Timur', pin: [121, -8.7], letak: 'Nusa Tenggara Timur adalah deretan pulau di timur Bali, setelah Lombok dan Sumbawa.', isi: {
      rumah: { id: 'niang', nama: 'Mbaru Niang', fakta: 'Mbaru Niang berbentuk kerucut tinggi. Atapnya hampir menyentuh tanah.', teka: ['Bentukku kerucut tinggi dan atapku hampir menyentuh tanah. Rumah apakah aku?', 'Aku rumah kerucut di Kampung Wae Rebo, di atas gunung. Apa namaku?'] },
      makanan: { id: 'bose', nama: 'Jagung bose', fakta: 'Jagung bose adalah jagung yang dimasak lembut bersama kacang-kacangan.', teka: ['Aku jagung yang dimasak lembut dengan kacang-kacangan. Apa namaku?', 'Aku makanan dari jagung, kesukaan orang Timor. Apa namaku?'] },
      hewan: { id: 'komodo', nama: 'Komodo', fakta: 'Komodo adalah kadal paling besar di dunia.', teka: ['Aku kadal paling besar di dunia. Siapa aku?', 'Lidahku bercabang dan namaku sama dengan nama pulauku. Siapa aku?'] },
      musik: { id: 'sasando', nama: 'Sasando', fakta: 'Sasando dipetik dengan dua tangan. Wadahnya dari daun lontar.', teka: ['Aku dipetik, dan wadahku dari daun lontar seperti kipas. Apa namaku?', 'Aku berasal dari Pulau Rote. Dawaiku mengelilingi tabung bambu. Alat musik apakah aku?'] } } },
    { nama: 'Sulawesi Selatan', pin: [119.9, -4], letak: 'Sulawesi Selatan ada di kaki bawah Pulau Sulawesi, pulau yang mirip huruf K.', isi: {
      rumah: { id: 'tongkonan', nama: 'Tongkonan', fakta: 'Atap Tongkonan mirip perahu besar. Di depannya ada deretan tanduk kerbau.', teka: ['Atapku mirip perahu besar. Rumah apakah aku?', 'Aku rumah orang Toraja. Di depanku ada deretan tanduk kerbau. Apa namaku?'] },
      makanan: { id: 'coto', nama: 'Coto Makassar', fakta: 'Coto Makassar adalah sup daging dengan kacang tanah. Makannya dengan ketupat.', teka: ['Aku sup daging dari kota Makassar. Temanku ketupat. Apa namaku?', 'Kuahku kental karena kacang tanah yang dihaluskan. Sup daging apakah aku?'] },
      hewan: { id: 'julangburung', nama: 'Julang sulawesi', juga: [8], fakta: 'Julang sulawesi punya paruh besar. Biji buah yang dimakannya tumbuh jadi pohon baru.', teka: ['Paruhku besar dan kuning, dan di atasnya ada tonjolan merah. Burung apakah aku?', 'Aku burung berparuh besar yang suka makan buah di hutan Sulawesi. Siapa aku?'] },
      musik: { id: 'ganrang', nama: 'Ganrang', juga: [0, 1, 2, 3, 4, 5], fakta: 'Ganrang adalah gendang Makassar. Kedua ujungnya bisa dipukul.', teka: ['Aku gendang yang kedua ujungnya bisa dipukul. Dung, tak! Apa namaku?', 'Aku gendang orang Makassar, pengiring Tari Pakarena. Apa namaku?'] } } },
    { nama: 'Sulawesi Utara', pin: [124.6, 1.1], letak: 'Sulawesi Utara ada di ujung atas Pulau Sulawesi, pulau yang mirip huruf K.', isi: {
      rumah: { id: 'walewangko', nama: 'Walewangko', fakta: 'Walewangko punya dua tangga di depan, satu di kiri dan satu di kanan.', teka: ['Tanggaku ada dua di depan, kiri dan kanan. Rumah apakah aku?', 'Aku rumah panggung orang Minahasa. Aku punya sepasang tangga. Apa namaku?'] },
      makanan: { id: 'tinutuan', nama: 'Tinutuan', fakta: 'Tinutuan adalah bubur Manado dengan labu kuning dan banyak sayur.', teka: ['Aku bubur kuning dengan labu dan banyak sayur. Apa namaku?', 'Orang juga menyebutku bubur Manado. Apa namaku?'] },
      hewan: { id: 'tarsius', nama: 'Tarsius', juga: [7], fakta: 'Tarsius sangat kecil dan matanya besar. Tarsius bangun pada malam hari.', teka: ['Badanku kecil, tetapi mataku besar sekali. Aku bangun di malam hari. Siapa aku?', 'Aku melompat dari pohon ke pohon pada malam hari. Mataku bulat besar. Siapa aku?'] },
      musik: { id: 'kolintang', nama: 'Kolintang', juga: [], fakta: 'Kolintang terbuat dari bilah kayu yang disusun berjajar, lalu dipukul.', teka: ['Bilah-bilah kayuku berjajar dari besar ke kecil. Aku dipukul. Apa namaku?', 'Aku alat musik kayu orang Minahasa. Ting, tang, tong! Apa namaku?'] } } },
    { nama: 'Papua', pin: [138.8, -4.2], letak: 'Papua adalah pulau besar paling kanan atau paling timur.', isi: {
      rumah: { id: 'honai', nama: 'Honai', fakta: 'Honai bulat, kecil, dan tanpa jendela, supaya tetap hangat di gunung yang dingin.', teka: ['Aku bulat, atapku dari jerami, dan aku tidak punya jendela. Rumah apakah aku?', 'Aku rumah kecil yang hangat di pegunungan yang dingin. Bentukku mirip jamur. Apa namaku?'] },
      makanan: { id: 'papeda', nama: 'Papeda', juga: [], fakta: 'Papeda adalah bubur sagu yang lengket. Makannya dengan ikan kuah kuning.', teka: ['Aku bubur sagu yang bening dan lengket. Apa namaku?', 'Aku dari sagu. Temanku ikan kuah kuning. Makanan apakah aku?'] },
      hewan: { id: 'cenderawasih', nama: 'Cenderawasih', fakta: 'Cenderawasih jantan memamerkan bulu indahnya sambil menari.', teka: ['Buluku indah sekali dan aku suka menari. Burung apakah aku?', 'Aku dijuluki burung surga dari timur Indonesia. Siapa aku?'] },
      musik: { id: 'tifa', nama: 'Tifa', juga: [], fakta: 'Tifa adalah gendang kayu yang satu ujungnya ditutup kulit.', teka: ['Aku gendang kayu yang langsing. Hanya satu ujungku yang ditutup kulit. Apa namaku?', 'Aku gendang dari Papua yang dipukul dengan telapak tangan. Apa namaku?'] } } }
  ];
  const BENDA = {};
  DAERAH.forEach((D, d) => URUT.forEach(j => { BENDA[D.isi[j].id] = { ...D.isi[j], juga: D.isi[j].juga || [], jenis: j, daerah: d }; }));
  const JUMLAH_LEVEL = 100, SOAL = 4;

  const acakan = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const kocok = (d, r) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  const awalBesar = s => s[0].toUpperCase() + s.slice(1);

  // Susunan satu level selalu sama, karena diacak dari nomor levelnya
  const susun = level => {
    const r = acakan(level * 7919 + 13), d = Math.floor((level - 1) / 10), k = (level - 1) % 10 + 1, D = DAERAH[d], semua = Object.values(BENDA);
    const isi = (q, j) => BENDA[DAERAH[q].isi[j].id], banyak = Math.min(4, (d < 2 ? 2 : 3) + (k > 5 ? 1 : 0)); // jumlah pilihan bertambah pelan-pelan
    const lewat = kocok(DAERAH.map((_, i) => i).filter(i => i !== d && i <= Math.max(d, 2)), r); // daerah yang sudah dikunjungi, untuk mengulang
    const asing = (q, jenis) => kocok(semua.filter(b => b.daerah !== q && !b.juga.includes(q) && (!jenis || b.jenis === jenis)), r);
    const pilih = (b, tulis, n, lain, petunjuk) => { const p = kocok([b, ...lain.slice(0, n - 1)], r).map(x => x.id); return { mode: 'benda', tulis, pilihan: p, benar: [p.indexOf(b.id)], fakta: b.fakta, petunjuk: petunjuk || `Cari ${b.nama}. ${b.fakta}`, barang: [b.id] }; };
    const S = {
      kenal: j => { const b = isi(d, j), l = URUT[(URUT.indexOf(j) + 1 + Math.floor(r() * 3)) % 4]; return pilih(b, `Ayo naikkan ${b.nama} ke kereta!`, 2, asing(d, l), `Cari yang bertuliskan ${b.nama}`); },
      khas: (q, j) => { const b = isi(q, j); return pilih(b, `Mana ${b.sebut || JENIS[j]} khas ${DAERAH[q].nama}?`, banyak, asing(q, j)); },
      teka: (q, j, n) => { const b = isi(q, j); return pilih(b, b.teka[n], banyak, asing(q, j)); },
      asal: (q, j) => { const b = isi(q, j), p = kocok([q, ...kocok(DAERAH.map((_, i) => i).filter(i => i !== q && !b.juga.includes(i)), r).slice(0, Math.min(3, banyak) - 1)], r); return { mode: 'asal', tulis: `${b.nama} khas dari mana?`, pilihan: p, benar: [p.indexOf(q)], fakta: b.fakta, petunjuk: `${b.nama} khas dari ${DAERAH[q].nama}`, barang: [b.id] }; },
      peta: q => {
        const jauh = (a, b) => Math.hypot(DAERAH[a].pin[0] - DAERAH[b].pin[0], DAERAH[a].pin[1] - DAERAH[b].pin[1]) > 5.5, p = [q]; // titik di peta tidak boleh berdempetan
        for (const i of kocok(DAERAH.map((_, i) => i), r)) if (p.length < (d < 2 ? 2 : 3) && p.every(x => x !== i && jauh(x, i))) p.push(i);
        p.sort((a, b) => DAERAH[a].pin[0] - DAERAH[b].pin[0]); return { mode: 'peta', tulis: `Di mana ${DAERAH[q].nama} di peta?`, pilihan: p, benar: [p.indexOf(q)], fakta: DAERAH[q].letak, petunjuk: DAERAH[q].letak, barang: ['peti'], daerah: q };
      },
      muat: (q, n, lain) => { const b = kocok(URUT, r).slice(0, n).map(j => isi(q, j)), p = kocok([...b, ...asing(q).slice(0, lain)], r).map(x => x.id); return { mode: 'benda', banyak: true, tulis: `Naikkan ${n} yang khas ${DAERAH[q].nama}!`, pilihan: p, benar: b.map(x => p.indexOf(x.id)).sort(), fakta: `Pintar! Semuanya khas ${DAERAH[q].nama}.`, petunjuk: `Cari ${b.map(x => x.nama).join(' dan ')}`, barang: b.map(x => x.id) }; },
      beda: q => { const b = kocok(URUT, r).slice(0, 3).map(j => isi(q, j)), x = asing(q)[0], p = kocok([...b, x], r).map(y => y.id); return { mode: 'benda', beda: true, tulis: `Mana yang bukan dari ${DAERAH[q].nama}?`, pilihan: p, benar: [p.indexOf(x.id)], fakta: `Betul! ${x.nama} khas dari ${DAERAH[x.daerah].nama}.`, petunjuk: `Yang bukan dari ${DAERAH[q].nama} adalah ${x.nama}`, barang: b.map(y => y.id) }; }
    };
    const J = kocok(URUT, r), [a, b, c] = [0, 1, 2].map(i => lewat[i % lewat.length]);
    const soal = {
      1: () => URUT.map(j => S.kenal(j)),
      2: () => J.map(j => S.khas(d, j)),
      3: () => J.map(j => S.teka(d, j, 0)),
      4: () => [S.muat(d, 2, 1), S.asal(d, J[0]), S.asal(a, J[1]), S.muat(d, 2, 2)],
      5: () => [S.peta(d), S.asal(d, J[0]), S.khas(d, J[1]), S.asal(b, J[2])],
      6: () => J.map(j => S.teka(d, j, 1)),
      7: () => [S.khas(a, J[0]), S.khas(d, J[1]), S.khas(b, J[2]), S.khas(c, J[3])],
      8: () => [S.beda(d), S.peta(a), S.beda(b), S.peta(d)],
      9: () => [S.muat(d, 3, 1), S.teka(a, J[0], 0), S.muat(b, 2, 2), S.teka(c, J[1], 1)],
      10: () => [S.khas(d, J[0]), S.peta(c), S.teka(d, J[1], 1), S.muat(d, 3, 1)]
    }[k]();
    return { level, dunia: d, soal };
  };

  const L = { DAERAH, BENDA, JENIS, URUT, JUMLAH_LEVEL, SOAL, susun, awalBesar };
  if (typeof module !== 'undefined') module.exports = L; else (typeof window !== 'undefined' ? window : self).Level = L;
})();
