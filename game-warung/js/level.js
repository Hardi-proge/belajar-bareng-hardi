// Barang, harga, dan susunan 100 level. Tidak bergantung pada tampilan game,
// jadi bisa diperiksa sendiri dengan Node (lihat README).
'use strict';
(function (akar) {
  // Kisaran harga tiap barang dalam rupiah. Setiap barang punya satu model 3D dengan nama yang sama.
  const BARANG = {
    permen: [200, 1000], kerupuk: [500, 2500], wortel: [1000, 2000], jeruk: [2000, 3000], telur: [2000, 3000], pisang: [2000, 4000], apel: [3000, 5000], es: [3000, 6000], jagung: [3000, 5000],
    donat: [4000, 6000], roti: [4000, 7000], susu: [5000, 8000], mangga: [5000, 8000], buku: [5000, 9000], kue: [6000, 9000], nanas: [8000, 12000], bunga: [8000, 12000], kelapa: [10000, 15000],
    semangka: [12000, 20000], bola: [15000, 25000], topi: [18000, 25000], payung: [25000, 35000], boneka: [30000, 50000], sepatu: [60000, 100000]
  };
  const UANG = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  const DUNIA = [
    { belajar: 'Mengambil barang sesuai jumlah' }, { belajar: 'Pesanan dua sampai tiga macam' }, { belajar: 'Mengenal uang rupiah' }, { belajar: 'Membayar dengan uang pas' }, { belajar: 'Menjumlah harga belanja' },
    { belajar: 'Memberi uang kembalian' }, { belajar: 'Uang receh: 100, 200, dan 500' }, { belajar: 'Murah, mahal, dan uangnya cukup' }, { belajar: 'Belanja banyak, bayar dengan pas' }, { belajar: 'Menjumlah lalu memberi kembalian' }
  ];
  const PEMBELI = { monyet: 'Monyet', gajah: 'Gajah', kura: 'Kura-kura', kucing: 'Kucing', ayam: 'Ayam', itik: 'Itik', sapi: 'Sapi' };

  const rp = n => 'Rp\u00a0' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const ANGKA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  const terbilang = n => {
    const sisa = (q, kata) => kata + (q ? ' ' + terbilang(q) : '');
    if (n < 12) return ANGKA[n]; if (n < 20) return ANGKA[n - 10] + ' belas';
    if (n < 100) return sisa(n % 10, ANGKA[n / 10 | 0] + ' puluh');
    if (n < 200) return sisa(n - 100, 'seratus'); if (n < 1000) return sisa(n % 100, ANGKA[n / 100 | 0] + ' ratus');
    if (n < 2000) return sisa(n - 1000, 'seribu'); return sisa(n % 1000, terbilang(n / 1000 | 0) + ' ribu');
  };

  const acak = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const kocok = (d, r) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; } return d; };

  // Satu level = 4 pembeli. Tiap soal punya 1 atau 2 tahap dengan salah satu mode:
  //   ambil = memasukkan barang pesanan, susun = mengumpulkan uang sampai pas, pilih = memilih satu jawaban
  const susun = nomor => {
    const d = Math.floor((nomor - 1) / 10), ke = (nomor - 1) % 10, r = acak(nomor * 7919 + 13), antara = (a, b) => a + (r() * (b - a + 1) | 0);
    const makanan = ['wortel', 'jeruk', 'telur', 'pisang', 'apel', 'es', 'jagung', 'donat', 'roti', 'susu', 'mangga', 'kue', 'nanas'];
    const dipakai = new Set();
    // Barang yang harganya wajar untuk p, sebisa mungkin belum muncul di level ini
    const seharga = (p, hindari = []) => { const c = kocok(Object.keys(BARANG).filter(k => BARANG[k][0] <= p && p <= BARANG[k][1] && !hindari.includes(k)), r), k = c.find(x => !dipakai.has(x)) || c[0]; dipakai.add(k); return k; };
    const belanja = harga => harga.reduce((a, p) => [...a, { nama: seharga(p, a.map(x => x.nama)), harga: p }], []);
    const jumlah = b => b.reduce((a, x) => a + x.harga, 0);
    const uang = daftar => daftar.map(nilai => ({ uang: nilai }));
    const pilihHarga = benar => { const langkah = benar > 30000 ? [1000, 2000, 5000, 10000] : [1000, 2000, 3000]; const calon = kocok(langkah.flatMap(s => [benar - s, benar + s]).filter(x => x > 0), r).slice(0, 2); return kocok([benar, ...calon], r).map(tulisan => ({ tulisan })); };
    const tJumlah = b => { const n = jumlah(b), p = pilihHarga(n); return { mode: 'pilih', tulis: 'Berapa jumlahnya?', ucap: `${b.map(x => `${x.nama} ${terbilang(x.harga)}`).join(', ')}. Berapa jumlahnya?`, hitung: b.map(x => rp(x.harga)).join(' + '), pilihan: p, benar: p.findIndex(x => x.tulisan === n), petunjuk: 'Coba hitung lagi: ' + b.map(x => x.harga / 1000).join(' + ') + ', lalu tambah ribu', hasil: n }; };
    const tKembali = (n, bayar, daftar) => ({ mode: 'susun', tulis: `Uangku ${rp(bayar)}. Kembaliannya berapa?`, ucap: `Harganya ${terbilang(n)}. Uangku ${terbilang(bayar)}. Beri kembaliannya, ya!`, hitung: `${rp(bayar)} - ${rp(n)}`, bayar, target: bayar - n, rahasia: true, pilihan: uang(daftar), petunjuk: `Kembaliannya ${rp(bayar - n)}` });
    const pembeli = kocok(Object.keys(PEMBELI), r).slice(0, 4), pernah = new Set();
    let terakhir;

    const buat = i => {
      if (d < 2) {
        const macam = d === 0 ? 1 : ke < 6 ? 2 : 3, wadah = d === 0 ? (ke < 2 ? 2 : ke < 5 ? 3 : 4) : 4;
        const pilihan = kocok(makanan, r).slice(0, wadah), minta = kocok(pilihan, r).slice(0, macam);
        const pesanan = minta.map(nama => ({ nama, jumlah: d === 0 ? antara(1 + (ke > 2) + (ke > 6), Math.min(8, 2 + Math.ceil(ke * .7))) : antara(1, ke < 4 ? 3 : 4) }));
        const kalimat = pesanan.map(p => `${p.jumlah} ${p.nama}`), sebut = pesanan.map(p => `${terbilang(p.jumlah)} ${p.nama}`), dan = k => k.length > 1 ? k.slice(0, -1).join(', ') + ' dan ' + k.at(-1) : k[0];
        return { barang: [], tahap: [{ mode: 'ambil', tulis: `Aku mau ${dan(kalimat)}`, ucap: `Aku mau ${dan(sebut)}.`, pesanan, pilihan: pilihan.map(barang => ({ barang })) }] };
      }
      if (d === 2) {
        const semua = ke < 3 ? [1000, 2000, 5000, 10000] : ke < 6 ? [1000, 2000, 5000, 10000, 20000, 50000] : UANG.slice(2), n = semua[(r() * semua.length | 0)], kata = ke > 4;
        const p = kocok([n, ...kocok(semua.filter(x => x !== n), r).slice(0, ke < 2 ? 1 : ke < 6 ? 2 : 3)], r), barang = belanja([n]);
        return { barang, kunci: n, tahap: [{ mode: 'pilih', tulis: kata ? `Mana uang ${terbilang(n)}?` : `Mana uang ${rp(n)}?`, ucap: `Harganya ${terbilang(n)} rupiah. Mana uang ${terbilang(n)}?`, samar: kata, pilihan: uang(p), benar: p.indexOf(n), petunjuk: `${terbilang(n)[0].toUpperCase() + terbilang(n).slice(1)} ditulis ${rp(n)}` }] };
      }
      if (d === 3) { const n = 1000 * (ke < 3 ? antara(2, 5) : ke < 6 ? antara(4, 10) : antara(8, 20)), barang = belanja([n]); return { barang, kunci: n, tahap: [tPas(n, ke < 3 ? [1000, 2000] : ke < 6 ? [1000, 2000, 5000] : [1000, 2000, 5000, 10000], barang)] }; }
      if (d === 4) { const m = ke < 4 ? 5 : ke < 7 ? 9 : 14, barang = belanja(Array.from({ length: ke > 7 ? 3 : 2 }, () => 1000 * antara(1, m))); return { barang, kunci: jumlah(barang), tahap: [tJumlah(barang)] }; }
      if (d === 5) { const bayar = ke < 3 ? 5000 : ke < 7 ? 10000 : 20000, n = 1000 * antara(ke < 7 ? 1 : 8, bayar / 1000 - 1); return { barang: belanja([n]), kunci: n + ':' + bayar, tahap: [tKembali(n, bayar, ke < 3 ? [1000, 2000] : ke < 7 ? [1000, 2000, 5000] : [1000, 2000, 5000, 10000])] }; }
      if (d === 6) { const n = 100 * (ke < 4 ? antara(2, 6) : ke < 7 ? antara(5, 10) : antara(11, 25)), barang = belanja([n]); return { barang, kunci: n, tahap: [tPas(n, ke < 2 ? [100, 200] : ke < 7 ? [100, 200, 500] : [100, 200, 500, 1000], barang)] }; }
      if (d === 7) {
        const banyak = ke < 3 ? 2 : 3, harga = new Set(); while (harga.size < banyak) harga.add(1000 * antara(1, ke < 5 ? 10 : 30));
        const h = kocok([...harga], r), urut = [...h].sort((a, b) => a - b), jenis = (ke + i) % 3, barang = belanja(h), pilihan = barang.map(x => ({ barang: x.nama, tulisan: x.harga }));
        if (jenis < 2) { const n = jenis ? urut.at(-1) : urut[0], kata = jenis ? 'paling mahal' : 'paling murah'; return { barang: [], kunci: jenis + ':' + n, tahap: [{ mode: 'pilih', tulis: `Mana yang ${kata}?`, ucap: `Mana yang ${kata}?`, pilihan, benar: h.indexOf(n), petunjuk: `Cari angka yang paling ${jenis ? 'besar' : 'kecil'}` }] }; }
        const punya = urut[0] + 1000 * antara(0, Math.max(0, Math.ceil((urut[1] - urut[0]) / 1000) - 1));
        return { barang: [], kunci: 'cukup' + punya, tahap: [{ mode: 'pilih', tulis: `Uangku ${rp(punya)}. Aku bisa beli yang mana?`, ucap: `Uangku ${terbilang(punya)}. Aku bisa beli yang mana?`, pilihan, benar: h.indexOf(urut[0]), petunjuk: `Harganya tidak boleh lebih dari ${rp(punya)}` }] };
      }
      const m = d === 8 ? (ke < 4 ? 9 : 16) : (ke < 5 ? 9 : 25), barang = belanja(Array.from({ length: ke < 5 ? 2 : 3 }, () => 1000 * antara(2, m))), n = jumlah(barang);
      if (d === 8) return { barang, kunci: n, tahap: [{ ...tPas(n, [1000, 2000, 5000, 10000, 20000], barang), hitung: barang.map(x => rp(x.harga)).join(' + '), rahasia: true, petunjuk: `Jumlahnya ${rp(n)}` }] };
      const bayar = [20000, 50000, 100000].find(x => x > n);
      return { barang, kunci: n, tahap: [tJumlah(barang), tKembali(n, bayar, bayar > 50000 ? [1000, 2000, 5000, 10000, 20000, 50000] : [1000, 2000, 5000, 10000, 20000])] };
    };
    const tPas = (n, daftar, barang) => ({ mode: 'susun', tulis: barang.length > 1 ? 'Bantu aku bayar semuanya' : `Bantu aku bayar ${rp(n)}`, ucap: barang.length > 1 ? 'Bantu aku bayar semuanya dengan uang pas, ya!' : `Harganya ${terbilang(n)}. Bantu aku bayar, ya!`, target: n, pilihan: uang(daftar), petunjuk: `Harganya ${rp(n)}` });

    const soal = pembeli.map((p, i) => { // soal yang sama tidak diulang dalam satu level
      let s, coba = 0; do { s = buat(i); s.kunci ??= JSON.stringify(s.tahap[0].pesanan); } while ((s.kunci === terakhir || pernah.has(s.kunci)) && ++coba < 30);
      pernah.add(s.kunci); terakhir = s.kunci; return { pembeli: p, ...s };
    });
    return { nomor, dunia: d, belajar: DUNIA[d].belajar, soal };
  };

  const hasil = { BARANG, UANG, DUNIA, PEMBELI, JUMLAH_LEVEL: 100, rp, terbilang, susun };
  if (typeof module === 'object') module.exports = hasil; else akar.Level = hasil;
})(typeof window === 'object' ? window : globalThis);
