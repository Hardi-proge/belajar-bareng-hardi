// Susunan 100 level, aturan jalan robot, dan pencari jawaban. Bisa dijalankan juga dengan Node.
// Arah: 0 menjauh dari pemain, 1 kanan, 2 mendekat, 3 kiri. Kotak ditulis "x,z".
'use strict';
(akar => {
  const DUNIA = [
    { nama: 'Taman Robot', belajar: 'Menyusun langkah berurutan' },
    { nama: 'Gurun Pasir', belajar: 'Belok kiri dan belok kanan' },
    { nama: 'Lembah Batu', belajar: 'Melompati batu dan lubang' },
    { nama: 'Hutan Kristal', belajar: 'Merencanakan jalan sambil mengambil baterai' },
    { nama: 'Kota Bengkel', belajar: 'Mencari dan memperbaiki yang salah' },
    { nama: 'Ladang Kincir', belajar: 'Mengulang beberapa kali' },
    { nama: 'Kota Malam', belajar: 'Mengulang pola sampai ke harta' },
    { nama: 'Kutub Es', belajar: 'Membuat jurus sendiri' },
    { nama: 'Pulau Warna', belajar: 'Kalau begini, lakukan begitu' },
    { nama: 'Planet Merah', belajar: 'Gabungan semua jurus' }
  ];
  // nama: dibacakan. arti: isi Buku robot
  const PERINTAH = {
    M: { nama: 'Maju', arti: 'Robot maju satu kotak.' },
    K: { nama: 'Belok kiri', arti: 'Robot berputar ke kiri di tempat.' },
    N: { nama: 'Belok kanan', arti: 'Robot berputar ke kanan di tempat.' },
    L: { nama: 'Lompat', arti: 'Robot melompati satu kotak, seperti batu atau lubang.' },
    J: { nama: 'Jurus', arti: 'Menjalankan semua langkah di baris Jurus.' },
    B: { nama: 'Kalau biru, belok kiri', arti: 'Robot belok kiri hanya kalau berdiri di kotak biru.' },
    O: { nama: 'Kalau jingga, belok kanan', arti: 'Robot belok kanan hanya kalau berdiri di kotak jingga.' }
  };
  const DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0], KOLOM = 8, BARIS = 5, id = (x, z) => x + ',' + z;

  const benih = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // Satu langkah. Hasil null berarti robot tidak bisa ke sana.
  const langkah = (P, s, c) => {
    const warna = P.kotak[id(s.x, s.z)]?.warna;
    if (c === 'K' || (c === 'B' && warna === 'biru')) return { ...s, a: (s.a + 3) % 4 };
    if (c === 'N' || (c === 'O' && warna === 'jingga')) return { ...s, a: (s.a + 1) % 4 };
    if (c === 'B' || c === 'O') return { ...s };
    const j = c === 'L' ? 2 : 1, x = s.x + DX[s.a] * j, z = s.z + DZ[s.a] * j;
    return P.kotak[id(x, z)] ? { x, z, a: s.a } : null;
  };
  const ambil = (P, s, punya) => { const b = P.baterai.indexOf(id(s.x, s.z)); return b < 0 ? punya : punya | 1 << b; };

  // Menjalankan program: { utama, jurus, kali }. kali = Infinity berarti diulang sampai ke harta.
  // Hasil: daftar kejadian untuk digambar, dan akhir: harta, tabrak, lewat, baterai, habis, putar, kosong
  const jalankan = (P, { utama, jurus = [], kali = 1 }) => {
    const kejadian = [], penuh = (1 << P.baterai.length) - 1, sampai = kali === Infinity, pernah = new Set();
    let s = { ...P.mulai }, punya = 0, lewat = false;
    const diHarta = () => id(s.x, s.z) === P.harta, tamat = akhir => ({ kejadian, akhir, baterai: punya });
    if (!utama.length) return tamat('kosong');
    for (let u = 0; u < (sampai ? 99 : kali); u++) {
      const tanda = [s.x, s.z, s.a, punya].join(); if (sampai && pernah.has(tanda)) return tamat('putar'); pernah.add(tanda);
      for (let i = 0; i < utama.length; i++) {
        const isi = utama[i] === 'J' ? jurus.map((c, k) => [c, k]) : [[utama[i], -1]];
        for (const [c, k] of isi) {
          const dari = s, ke = langkah(P, s, c), e = { c, i, k, u, dari, ke, baterai: -1 }; kejadian.push(e);
          if (!ke) return tamat(lewat ? 'lewat' : 'tabrak');
          s = ke; const baru = ambil(P, s, punya); if (baru !== punya) e.baterai = Math.log2(baru ^ punya); punya = baru;
          if (diHarta() && punya === penuh) { if (sampai) return tamat('harta'); lewat = true; }
        }
      }
    }
    return tamat(diHarta() ? punya === penuh ? 'harta' : 'baterai' : sampai ? 'putar' : lewat ? 'lewat' : 'habis');
  };

  // Jawaban terpendek dengan perintah biasa
  const cari = (P, boleh, maks = 14) => {
    const penuh = (1 << P.baterai.length) - 1, awal = { ...P.mulai, p: 0, j: '' }, pernah = new Set([[awal.x, awal.z, awal.a, 0].join()]); let antre = [awal];
    for (let n = 0; n <= maks; n++) {
      const baru = [];
      for (const s of antre) {
        if (id(s.x, s.z) === P.harta && s.p === penuh) return [...s.j];
        for (const c of boleh) { const k = langkah(P, s, c); if (!k) continue; const p = ambil(P, k, s.p), t = [k.x, k.z, k.a, p].join(); if (!pernah.has(t)) { pernah.add(t); baru.push({ ...k, p, j: s.j + c }); } }
      }
      antre = baru;
    }
    return null;
  };

  // Menggeser papan ke pojok dan memeriksa ukurannya
  const rapikan = P => {
    const semua = [...Object.keys(P.kotak), ...Object.keys(P.halang)].map(k => k.split(',').map(Number)), x0 = Math.min(...semua.map(p => p[0])), z0 = Math.min(...semua.map(p => p[1]));
    const kolom = Math.max(...semua.map(p => p[0])) - x0 + 1, baris = Math.max(...semua.map(p => p[1])) - z0 + 1; if (kolom > KOLOM || baris > BARIS) return null;
    const g = k => { const [x, z] = k.split(',').map(Number); return id(x - x0, z - z0); }, peta = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [g(k), v]));
    return { kolom, baris, kotak: peta(P.kotak), halang: peta(P.halang), mulai: { x: P.mulai.x - x0, z: P.mulai.z - z0, a: P.mulai.a }, harta: g(P.harta), baterai: P.baterai.map(g) };
  };
  // Papan dari jejak sebuah program: kotak muncul di tempat robot lewat, dan tidak ada kotak yang dilewati dua kali
  const dariJejak = (langkahnya, a, r, warnai = {}) => {
    const P = { kotak: { '0,0': {} }, halang: {}, mulai: { x: 0, z: 0, a }, harta: '', baterai: [] }; let x = 0, z = 0;
    for (let i = 0; i < langkahnya.length; i++) {
      const c = langkahnya[i];
      if (c === 'K' || c === 'N') a = (a + (c === 'K' ? 3 : 1)) % 4;
      else {
        if (c === 'L') { const h = id(x + DX[a], z + DZ[a]); if (P.kotak[h] || P.halang[h]) return null; P.halang[h] = r() < .6 ? 'batu' : 'lubang'; }
        const j = c === 'L' ? 2 : 1; x += DX[a] * j; z += DZ[a] * j; if (P.kotak[id(x, z)] || P.halang[id(x, z)]) return null; P.kotak[id(x, z)] = {};
      }
      if (warnai[i]) P.kotak[id(x, z)].warna = warnai[i];
    }
    P.harta = id(x, z); return P;
  };

  const susun = nomor => {
    const d = Math.floor((nomor - 1) / 10), ke = (nomor - 1) % 10, r = benih(nomor * 7919 + 13), antara = (a, b) => a + Math.floor(r() * (b - a + 1)), pilih = l => l[Math.floor(r() * l.length)];
    // Bukan sort acak: hasilnya bisa berbeda di tiap browser, padahal level harus sama di mana saja
    const kocok = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    const terus = f => { for (let i = 0; i < 60000; i++) { const h = f(); if (h) return h; } throw new Error('Level ' + nomor + ' tidak tersusun'); };
    // Cabang buntu atau kotak tambahan di samping jalan
    const cabang = (P, panjang) => {
      let [x, z] = pilih(Object.keys(P.kotak)).split(',').map(Number); const a = antara(0, 3); let ujung = null;
      for (let i = 0; i < panjang; i++) { x += DX[a]; z += DZ[a]; const k = id(x, z); if (P.kotak[k] || P.halang[k]) break; P.kotak[k] = {}; ujung = k; }
      return ujung;
    };

    // Program biasa: papan acak, lalu jawabannya dicari
    const biasa = ({ maju, belok, lompat = 0, baterai = 0, tambahan = 0, panjang, boleh, longgar = 2 }) => terus(() => {
      const isi = kocok([...Array(maju - lompat).fill('M'), ...Array(lompat).fill('L')]), g = []; let sisa = belok;
      isi.forEach((c, i) => { if (i && sisa && r() < sisa / (isi.length - i)) { g.push(pilih(['K', 'N'])); sisa--; } g.push(c); });
      if (sisa) return null;
      const P0 = dariJejak(g, belok ? pilih([0, 0, 1, 3]) : maju > 3 ? 1 : ke % 2 ? 1 : 0, r); if (!P0) return null;
      for (let i = 0; i < baterai; i++) { const jalan = Object.keys(P0.kotak).filter(k => k !== '0,0' && k !== P0.harta && !P0.baterai.includes(k)), b = r() < .65 ? cabang(P0, antara(1, 2)) : jalan.length ? pilih(jalan) : null; if (!b) return null; P0.baterai.push(b); }
      if (!belok) { const [x, z] = P0.harta.split(',').map(Number), a = P0.mulai.a; if (ke > 0) P0.kotak[id(x + DX[a], z + DZ[a])] = {}; } // jalan lurus diteruskan, supaya hitungannya harus pas
      for (let i = 0; i < tambahan; i++) cabang(P0, antara(1, 2));
      const P = rapikan(P0); if (!P) return null;
      const jawab = cari(P, boleh); if (!jawab || jawab.length < panjang[0] || jawab.length > panjang[1]) return null;
      if (lompat && !jawab.includes('L')) return null;
      return { jenis: 'biasa', papan: P, boleh, slot: jawab.length + longgar, slotJurus: 0, jawab: { utama: jawab, jurus: [], kali: 1 }, awal: [] };
    });
    // Program yang sudah terisi tetapi salah
    const rusak = (o, salahnya) => terus(() => {
      const s = biasa({ ...o, longgar: 1 }), p = [...s.jawab.utama];
      for (let i = 0; i < salahnya; i++) {
        const cara = r(), n = antara(0, p.length - 1);
        if (cara < .6) p[n] = pilih(s.boleh.filter(c => c !== p[n])); else if (cara < .8) p.splice(n, 1); else p.splice(n, 0, pilih(s.boleh));
      }
      if (!p.length || p.length > s.slot || p.join('') === s.jawab.utama.join('') || jalankan(s.papan, { utama: p }).akhir === 'harta') return null;
      return { ...s, jenis: 'rusak', awal: p };
    });
    const acakBadan = (n, lompat, belok) => { const b = Array.from({ length: n }, () => 'M'); const t = kocok([...Array(n).keys()]); for (let i = 0; i < belok; i++) b[t[i]] = pilih(['K', 'N']); if (lompat) b[t[belok]] = 'L'; return b; };
    const berulang = b => { for (let n = 1; n < b.length; n++) if (b.length % n === 0 && b.every((c, i) => c === b[i % n])) return true; return false; };
    // Pengulangan. `sampai`: diulang terus sampai harta, bukan sekian kali
    const ulang = ({ n, kali, lompat = 0, belok = 0, sampai, longgar = 0 }) => terus(() => {
      const b = acakBadan(n, r() < lompat, belok), k = antara(...kali); if (berulang(b) || (n > 1 && /KN|NK|KK|NN/.test(b.join('') + b[0]))) return null;
      const P0 = dariJejak(Array.from({ length: k }, () => b).flat(), belok ? pilih([0, 1, 1, 3]) : 1, r), P = P0 && rapikan(P0); if (!P) return null;
      const jawab = { utama: b, jurus: [], kali: sampai ? Infinity : k }, boleh = ['M', 'K', 'N', ...(b.includes('L') || d > 6 ? ['L'] : [])], slot = n + longgar, lurus = cari(P, boleh, 24);
      if (!lurus || lurus.length <= slot || jalankan(P, jawab).akhir !== 'harta') return null;
      return { jenis: sampai ? 'sampai' : 'ulang', papan: P, boleh, slot, slotJurus: 0, jawab, awal: [] };
    });
    const jurus = ({ n, utama, lompat }) => terus(() => {
      const j = acakBadan(n, r() < lompat, n > 3 ? antara(1, 2) : 1), m = Array.from({ length: utama }, () => r() < .6 ? 'J' : pilih(['M', 'K', 'N'])), banyak = m.filter(c => c === 'J').length;
      const penuh = m.flatMap(c => c === 'J' ? j : [c]); if (banyak < 2 || /KN|NK|KKK|NNN/.test(penuh.join('')) || 'KN'.includes(penuh.at(-1))) return null;
      const P0 = dariJejak(penuh, pilih([0, 1, 3]), r), P = P0 && rapikan(P0); if (!P) return null;
      const boleh = ['M', 'K', 'N', ...(j.includes('L') ? ['L'] : []), 'J'], jawab = { utama: m, jurus: j, kali: 1 }, lurus = cari(P, boleh.filter(c => c !== 'J'), 24);
      if (!lurus || lurus.length <= utama + 1 || jalankan(P, jawab).akhir !== 'harta') return null;
      return { jenis: 'jurus', papan: P, boleh, slot: utama + (ke > 6 ? 0 : 1), slotJurus: n, jawab, awal: [] };
    });
    const warna = ({ badan, kali, dua }) => terus(() => {
      const b = pilih(badan), k = antara(...kali), g = [], w = {}; let ada = { biru: 0, jingga: 0 };
      for (let i = 0; i < k; i++) { g.push(...b); const x = r(); if (i < k - 1 && x < .7) { const m = !dua || x < .35 ? 'biru' : 'jingga'; w[g.length - 1] = m; ada[m]++; g.push(m === 'biru' ? 'K' : 'N'); } }
      if (ada.biru < 1 || (dua && ada.jingga < 1) || ada.biru + ada.jingga === k - 1 && !dua) return null;
      const P0 = dariJejak(g, pilih([0, 1, 1]), r, w), P = P0 && rapikan(P0); if (!P) return null;
      const utama = [...b, 'B', ...(dua ? ['O'] : [])], jawab = { utama, jurus: [], kali: Infinity }, boleh = ['M', 'K', 'N', ...(b.includes('L') ? ['L'] : []), 'B', ...(dua ? ['O'] : [])], lurus = cari(P, boleh.filter(c => !'BO'.includes(c)), 24);
      if (!lurus || lurus.length <= utama.length || jalankan(P, jawab).akhir !== 'harta') return null;
      return { jenis: 'warna', papan: P, boleh, slot: utama.length, slotJurus: 0, jawab, awal: [] };
    });

    const TIGA = ['M', 'K', 'N'], EMPAT = [...TIGA, 'L'];
    const buat = i => {
      const n = ke + i; // papan kedua sedikit lebih sulit
      if (d === 0) return ke < 3 ? biasa({ maju: antara(2 + (n > 0), 3 + n), belok: 0, panjang: [2, 6], boleh: ['M'] }) : biasa({ maju: 3 + (n > 5) + (n > 8), belok: 1, tambahan: n > 6 ? 1 : 0, panjang: [4, 7], boleh: TIGA });
      if (d === 1) return biasa({ maju: 4 + (n > 3) + (n > 7), belok: n < 3 ? 2 : n < 8 ? antara(2, 3) : 3, tambahan: n < 2 ? 0 : n < 6 ? 1 : 2, panjang: [6, 6 + Math.ceil(n / 2.5)], boleh: TIGA });
      if (d === 2) return biasa({ maju: 3 + (n > 2) + (n > 6), lompat: n < 4 ? 1 : 2, belok: n < 1 ? 0 : n < 5 ? 1 : 2, tambahan: n < 4 ? 0 : 1, panjang: [3 + (n > 1), 5 + Math.ceil(n / 2.5)], boleh: EMPAT });
      if (d === 3) return biasa({ maju: 4 + (n > 6), lompat: n > 4 && i ? 1 : 0, belok: antara(1, 2), baterai: n < 4 ? 1 : n < 9 ? 2 : 3, tambahan: n > 3 ? 1 : 0, panjang: [5, n < 4 ? 8 : 10], boleh: n > 4 ? EMPAT : TIGA });
      if (d === 4) return rusak({ maju: 3 + (n > 3) + (n > 7), lompat: n > 4 ? 1 : 0, belok: n < 3 ? 1 : 2, tambahan: n > 5 ? 1 : 0, panjang: [4, 5 + Math.ceil(n / 2.5)], boleh: n > 4 ? EMPAT : TIGA }, n < 6 ? 1 : 2);
      if (d === 5) return n < 2 ? ulang({ n: 1, kali: [4, 6] }) : n < 4 ? ulang({ n: 2, kali: [2, 3], lompat: 1 }) : ulang({ n: antara(3, n < 7 ? 3 : 4), kali: [2, 4], lompat: .4, belok: 1 });
      if (d === 6) return n < 2 ? ulang({ n: 2, kali: [2, 3], lompat: 1, sampai: true }) : n < 5 ? ulang({ n: 3, kali: [3, 4], lompat: .3, belok: 1, sampai: true }) : ulang({ n: antara(4, 5), kali: [2, 4], lompat: .4, belok: 2, sampai: true });
      if (d === 7) return jurus({ n: n < 3 ? 2 : n < 8 ? 3 : 4, utama: n < 3 ? 3 : n < 6 ? antara(3, 4) : 4, lompat: n < 2 ? 0 : .4 });
      if (d === 8) return warna({ badan: n < 5 ? [['M']] : [['M'], ['M', 'M'], ['L'], ['M', 'L']], kali: n < 3 ? [4, 6] : n < 7 ? [5, 8] : [4, 8], dua: n > 2 });
      return [() => biasa({ maju: 6, lompat: 1, belok: 2, baterai: 2, tambahan: 1, panjang: [8, 11], boleh: EMPAT }), () => ulang({ n: 4, kali: [2, 4], lompat: .7, belok: 1, longgar: 1 }), () => jurus({ n: 4, utama: 4, lompat: .7 }),
        () => rusak({ maju: 5, lompat: 1, belok: 2, tambahan: 1, panjang: [7, 9], boleh: EMPAT }, 2), () => warna({ badan: [['M', 'M'], ['L'], ['M', 'L'], ['M']], kali: [5, 8], dua: true }), () => ulang({ n: 5, kali: [2, 4], lompat: .7, belok: 2, sampai: true })][(ke * 2 + i + Math.floor(ke / 3)) % 6]();
    };
    const papan = [], pernah = new Set();
    for (let i = 0; i < 2; i++) { let s, k, coba = 0; do { s = buat(i); k = JSON.stringify([s.papan.kotak, s.papan.mulai]); } while (pernah.has(k) && ++coba < 40); pernah.add(k); papan.push(s); }
    return { nomor, dunia: d, belajar: DUNIA[d].belajar, papan };
  };

  const hasil = { DUNIA, PERINTAH, JUMLAH_LEVEL: 100, susun, jalankan, cari };
  if (typeof module === 'object') module.exports = hasil; else akar.Level = hasil;
})(typeof window === 'object' ? window : globalThis);
