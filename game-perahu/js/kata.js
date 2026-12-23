// Daftar kata dan susunan 100 level mengeja. Tidak bergantung pada tampilan game,
// jadi bisa diperiksa sendiri dengan Node (lihat periksaKata di bagian bawah).
'use strict';
(function (akar) {
  // suku: pemenggalan suku kata. Setiap kata punya satu model 3D dengan nama yang sama.
  const KATA = {
    apel: 'a-pel', ikan: 'i-kan', ular: 'u-lar', es: 'es', obor: 'o-bor', awan: 'a-wan', itik: 'i-tik', ayam: 'a-yam',
    bola: 'bo-la', buku: 'bu-ku', topi: 'to-pi', meja: 'me-ja', roti: 'ro-ti', susu: 'su-su', sapi: 'sa-pi', dadu: 'da-du', kue: 'ku-e', kado: 'ka-do', palu: 'pa-lu', gigi: 'gi-gi',
    bulan: 'bu-lan', balon: 'ba-lon', mobil: 'mo-bil', kapal: 'ka-pal', rumah: 'ru-mah', pohon: 'po-hon', telur: 'te-lur', lampu: 'lam-pu', kursi: 'kur-si', wortel: 'wor-tel', jeruk: 'je-ruk', nanas: 'na-nas',
    bunga: 'bu-nga', payung: 'pa-yung', bintang: 'bin-tang', jagung: 'ja-gung', monyet: 'mo-nyet', pisang: 'pi-sang', mangga: 'mang-ga', kucing: 'ku-cing',
    sepatu: 'se-pa-tu', kelapa: 'ke-la-pa', kereta: 'ke-re-ta', semangka: 'se-mang-ka', jendela: 'jen-de-la', boneka: 'bo-ne-ka', gajah: 'ga-jah', perahu: 'pe-ra-hu'
  };
  const suku = k => KATA[k].split('-');
  // ng dan ny adalah satu bunyi, jadi dijadikan satu keping. "ngg" pada mangga = ng + g.
  const huruf = k => KATA[k].split('-').flatMap(s => s.match(/ng|ny|[a-z]/g));

  const VOKAL = ['apel', 'ikan', 'ular', 'es', 'obor', 'awan', 'itik', 'ayam'];
  const EMPAT = ['bola', 'buku', 'topi', 'meja', 'roti', 'susu', 'sapi', 'dadu', 'kado', 'palu', 'gigi', 'kue'];
  const LIMA = ['bulan', 'balon', 'mobil', 'kapal', 'rumah', 'pohon', 'telur', 'lampu', 'kursi', 'wortel', 'jeruk', 'nanas'];
  const NGNY = ['bunga', 'payung', 'bintang', 'jagung', 'monyet', 'pisang', 'mangga', 'kucing'];
  const TIGA = ['sepatu', 'kelapa', 'kereta', 'semangka', 'jendela', 'boneka', 'perahu'];
  const KALIMAT = [
    ['sapi', 'sapi makan rumput'], ['ikan', 'ikan berenang di air'], ['ayam', 'ayam makan jagung'], ['kucing', 'kucing minum susu'], ['buku', 'aku membaca buku'],
    ['bola', 'adik menendang bola'], ['kapal', 'kapal berlayar di laut'], ['bunga', 'ibu menyiram bunga'], ['payung', 'ayah membawa payung'], ['pohon', 'pohon itu sangat tinggi'],
    ['bulan', 'bulan bersinar di malam'], ['topi', 'kakak memakai topi merah'], ['kereta', 'kereta berjalan di rel'], ['monyet', 'monyet suka makan pisang'], ['gajah', 'gajah punya belalai panjang'],
    ['roti', 'aku makan roti'], ['balon', 'balon terbang ke atas'], ['mobil', 'mobil ayah berwarna biru'], ['telur', 'ayam bertelur di kandang'], ['sepatu', 'adik memakai sepatu baru']
  ];

  // jenis: awal = huruf pertama, eja = huruf demi huruf, suku = suku demi suku, isi = satu huruf hilang, kalimat = kata demi kata
  const DUNIA = [
    { belajar: 'Mengenal huruf A, I, U, E, O', jenis: 'awal', kata: VOKAL, soal: 5, jalur: 2 },
    { belajar: 'Huruf pertama sebuah kata', jenis: 'awal', kata: [...EMPAT, ...LIMA], soal: 5, jalur: 3 },
    { belajar: 'Suku kata, seperti bo-la', jenis: 'suku', kata: EMPAT, soal: 4, jalur: 2 },
    { belajar: 'Mengeja kata 4 huruf', jenis: 'eja', kata: EMPAT, soal: 3, jalur: 2 },
    { belajar: 'Mengeja kata 5 sampai 6 huruf', jenis: 'eja', kata: LIMA, soal: 3, jalur: 3 },
    { belajar: 'Bunyi NG dan NY', jenis: 'eja', kata: NGNY, soal: 3, jalur: 3 },
    { belajar: 'Kata dengan tiga suku kata', jenis: 'suku', kata: TIGA, soal: 4, jalur: 3 },
    { belajar: 'Mencari huruf yang hilang', jenis: 'isi', kata: [...LIMA, ...NGNY, ...TIGA], soal: 6, jalur: 3 },
    { belajar: 'Membaca huruf kecil', jenis: 'eja', kecil: true, kata: [...LIMA, ...NGNY, ...TIGA], soal: 3, jalur: 3 },
    { belajar: 'Menyusun kalimat pendek', jenis: 'kalimat', kecil: true, soal: 3, jalur: 3 }
  ];

  const pengacak = benih => () => {
    benih = (benih + 0x6D2B79F5) | 0; let t = Math.imul(benih ^ (benih >>> 15), 1 | benih);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const kocok = (d, r) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  const SUKU = [...new Set(Object.keys(KATA).flatMap(suku))], ABJAD = 'abdeghijklmnoprstu'.split('');
  const MIRIP = [['b', 'd', 'p'], ['m', 'n'], ['i', 'l', 'j'], ['u', 'n']]; // mudah tertukar: jangan dipasangkan di dunia awal
  const mirip = (a, b) => MIRIP.some(g => g.includes(a) && g.includes(b));

  // Hasil: { nomor, dunia, soal: [{ gambar, kata, ucap, keping: [{ teks, terisi, pilihan }] }] }
  // Tiap keping yang belum terisi = satu persimpangan; pilihan sudah diacak dan memuat jawaban.
  const susun = nomor => {
    const d = Math.floor((nomor - 1) / 10), ke = (nomor - 1) % 10, D = DUNIA[d], r = pengacak(nomor * 7919), rd = pengacak(d + 101);
    const jalur = Math.min(3, D.jalur + (ke > 5 ? 1 : 0)), besar = s => D.kecil ? s : s.toUpperCase();
    const sumber = D.jenis === 'kalimat' ? KALIMAT : D.kata, antre = [];
    while (antre.length < (ke + 1) * D.soal) { // tiap kata muncul rata, dan tidak berulang dalam satu level
      const isi = kocok(sumber, rd), batas = antre.length % D.soal;
      if (batas) { const lama = antre.slice(-batas); isi.sort((a, b) => lama.includes(a) - lama.includes(b)); }
      antre.push(...isi);
    }
    const soal = antre.slice(ke * D.soal, (ke + 1) * D.soal).map(q => {
      const [gambar, kalimat] = D.jenis === 'kalimat' ? q : [q], semua = D.jenis === 'kalimat' ? kalimat.split(' ') : D.jenis === 'suku' ? suku(q) : huruf(q);
      const hilang = Math.floor(r() * semua.length);
      const keping = semua.map((teks, i) => {
        const terisi = D.jenis === 'awal' ? i > 0 : D.jenis === 'isi' ? i !== hilang : false;
        if (terisi) return { teks: besar(teks), terisi };
        // Pengecoh yang juga membentuk kata lain di daftar dibuang, supaya jawabannya selalu satu
        const jadiKata = x => KATA_SET.has(semua.map((s, n) => n === i ? x : n < i || D.jenis !== 'eja' ? s : '').join('')) && x !== teks;
        let calon = D.jenis === 'kalimat' ? semua.filter((s, n) => n > i && s !== teks).concat(KALIMAT.flatMap(k => k[1].split(' ')).filter(s => !semua.includes(s)))
          : D.jenis === 'suku' ? SUKU.filter(s => s !== teks && Math.abs(s.length - teks.length) < 2)
          : d === 0 ? 'aiueo'.split('') : d === 5 && /^n/.test(teks) ? ['ng', 'ny', 'n', 'm'] : ABJAD;
        calon = [...new Set(calon)].filter(x => x !== teks && !jadiKata(x) && !(d < 4 && mirip(x, teks)));
        const salah = D.jenis === 'kalimat' && calon.length && semua.includes(calon[0]) ? [calon[0], ...kocok(calon.slice(1).filter(x => !semua.includes(x)), r)] : kocok(calon, r);
        return { teks: besar(teks), terisi, pilihan: kocok([teks, ...salah.slice(0, jalur - 1)], r).map(besar) };
      });
      return { gambar, kata: kalimat || q, suku: kalimat ? null : suku(q), keping, ucap: kalimat || q };
    });
    return { nomor, dunia: d, belajar: D.belajar, jenis: D.jenis, jalur, soal };
  };
  const KATA_SET = new Set(Object.keys(KATA));
  const hasil = { KATA, DUNIA, KALIMAT, JUMLAH_LEVEL: 100, suku, huruf, susun };
  if (typeof module === 'object') module.exports = hasil; else akar.Kata = hasil;
})(typeof window === 'object' ? window : globalThis);
