// Isi pelajaran (13 benda langit) dan susunan 100 level.
// Bisa diperiksa dengan Node: require('./js/level.js').susun(1)
'use strict';
(() => {
  // no: urutan planet dari Matahari. besar: besar pembanding (urutannya benar, jaraknya diperkecil supaya muat di layar).
  // teka: tiap teka-teki hanya cocok untuk satu benda. Sumber fakta ada di README.
  const BENDA = {
    bumi: { nama: 'Bumi', jenis: 'planet', no: 3, besar: .5, fakta: 'Bumi adalah rumah kita. Ada laut, udara, tumbuhan, dan hewan.', lagi: 'Dari angkasa, Bumi tampak biru karena sebagian besar permukaannya laut.',
      teka: ['Aku punya laut yang luas, dan manusia tinggal di sini. Siapa aku?', 'Aku rumahmu, juga rumah semua hewan dan tumbuhan. Siapa aku?', 'Aku planet nomor tiga dari Matahari. Siapa aku?'] },
    bulan: { nama: 'Bulan', jenis: 'satelit Bumi', besar: .27, fakta: 'Bulan mengelilingi Bumi. Bulan bukan planet, tetapi satelit Bumi.', lagi: 'Bulan penuh kawah, yaitu bekas tabrakan batu dari angkasa.',
      teka: ['Aku berkeliling mengitari Bumi. Siapa aku?', 'Kadang aku tampak bulat, kadang seperti sabit. Siapa aku?', 'Manusia pernah berjalan di permukaanku dengan baju astronaut. Siapa aku?'] },
    matahari: { nama: 'Matahari', jenis: 'bintang', besar: 1, fakta: 'Matahari adalah bintang. Cahayanya membuat Bumi terang dan hangat.', lagi: 'Jangan menatap Matahari langsung, ya, karena bisa merusak mata.',
      teka: ['Aku bintang yang membuat siang menjadi terang. Siapa aku?', 'Semua planet berkeliling mengitariku. Siapa aku?', 'Aku yang paling besar dan paling panas di tata surya. Siapa aku?'] },
    merkurius: { nama: 'Merkurius', jenis: 'planet', no: 1, besar: .33, fakta: 'Merkurius adalah planet paling kecil dan paling dekat dengan Matahari.', lagi: 'Merkurius mengelilingi Matahari paling cepat, hanya 88 hari.',
      teka: ['Aku planet yang paling kecil. Siapa aku?', 'Aku planet yang paling dekat dengan Matahari. Siapa aku?', 'Aku planet yang paling cepat mengelilingi Matahari. Siapa aku?'] },
    venus: { nama: 'Venus', jenis: 'planet', no: 2, besar: .47, fakta: 'Venus adalah planet paling panas. Awannya sangat tebal.', lagi: 'Dari Bumi, Venus tampak sangat terang. Orang menyebutnya bintang kejora.',
      teka: ['Aku planet yang paling panas. Awanku tebal sekali. Siapa aku?', 'Orang menyebutku bintang kejora, padahal aku planet. Siapa aku?', 'Aku planet nomor dua dari Matahari. Siapa aku?'] },
    mars: { nama: 'Mars', jenis: 'planet', no: 4, besar: .39, fakta: 'Mars disebut planet merah, karena batuannya berkarat seperti besi tua.', lagi: 'Di Mars ada gunung berapi paling besar di tata surya, dan ada robot penjelajah.',
      teka: ['Aku dijuluki planet merah. Siapa aku?', 'Robot beroda menjelajahi tanahku yang berkarat. Siapa aku?', 'Aku punya gunung berapi paling besar di tata surya. Siapa aku?'] },
    jupiter: { nama: 'Jupiter', jenis: 'planet', no: 5, besar: .88, fakta: 'Jupiter adalah planet paling besar di tata surya.', lagi: 'Bintik merah di Jupiter adalah badai raksasa yang lebih besar daripada Bumi.',
      teka: ['Aku planet yang paling besar. Siapa aku?', 'Aku punya bintik merah besar. Itu badai raksasa! Siapa aku?', 'Badanku bergaris cokelat dan putih, dan aku planet nomor lima. Siapa aku?'] },
    saturnus: { nama: 'Saturnus', jenis: 'planet', no: 6, besar: .74, fakta: 'Cincin Saturnus tersusun dari bongkahan es dan batu yang sangat banyak.', lagi: 'Saturnus sangat ringan untuk ukurannya. Kalau ada kolam raksasa, Saturnus bisa mengapung.',
      teka: ['Cincinku paling lebar dan paling terang. Siapa aku?', 'Kalau ada kolam raksasa, aku bisa mengapung. Planet apakah aku?', 'Aku planet nomor enam, dan cincinku dari es dan batu. Siapa aku?'] },
    uranus: { nama: 'Uranus', jenis: 'planet', no: 7, besar: .62, fakta: 'Uranus berputar sambil rebah, seperti bola yang menggelinding.', lagi: 'Uranus berwarna hijau kebiruan karena ada gas metana di udaranya.',
      teka: ['Aku berputar sambil rebah, seperti bola menggelinding. Siapa aku?', 'Aku planet nomor tujuh dari Matahari. Siapa aku?', 'Aku planet hijau kebiruan, di antara Saturnus dan Neptunus. Siapa aku?'] },
    neptunus: { nama: 'Neptunus', jenis: 'planet', no: 8, besar: .58, fakta: 'Neptunus adalah planet paling jauh dari Matahari, jadi sangat dingin.', lagi: 'Angin di Neptunus paling kencang di tata surya. Satu tahun di sana sama dengan 165 tahun di Bumi.',
      teka: ['Aku planet yang paling jauh dari Matahari. Siapa aku?', 'Anginku paling kencang di tata surya. Wuuus! Siapa aku?', 'Aku planet nomor delapan dari Matahari. Siapa aku?'] },
    pluto: { nama: 'Pluto', jenis: 'planet kerdil', besar: .2, fakta: 'Pluto adalah planet kerdil. Letaknya jauh, melewati Neptunus.', lagi: 'Di permukaan Pluto ada daerah terang yang bentuknya seperti hati.', teka: ['Aku planet kerdil. Di badanku ada bentuk hati. Siapa aku?', 'Dulu aku disebut planet, sekarang planet kerdil. Siapa aku?', 'Aku lebih kecil daripada Bulan, dan rumahku jauh melewati Neptunus. Siapa aku?'] },
    komet: { nama: 'Komet', jenis: 'bola es dan debu', besar: .12, fakta: 'Komet terbuat dari es dan debu. Ekornya muncul saat mendekati Matahari.', lagi: 'Semakin dekat dengan Matahari, ekor komet semakin panjang.', teka: ['Aku bola es dan debu. Ekorku panjang dan terang. Siapa aku?', 'Ekorku muncul saat aku mendekati Matahari. Siapa aku?', 'Aku punya ekor, tetapi aku bukan hewan. Siapa aku?'] },
    asteroid: { nama: 'Asteroid', jenis: 'batu angkasa', besar: .1, fakta: 'Asteroid adalah batu yang mengelilingi Matahari. Banyak yang ada di antara Mars dan Jupiter.', lagi: 'Bentuk asteroid kebanyakan tidak bulat, mirip kentang.', teka: ['Aku batu angkasa yang mengelilingi Matahari. Siapa aku?', 'Bentukku tidak bulat, mirip kentang. Siapa aku?', 'Banyak temanku berkumpul di antara Mars dan Jupiter. Siapa aku?'] }
  };
  Object.entries(BENDA).forEach(([id, b]) => { b.id = id; });
  // Dunia: 10 level untuk tiap benda, mulai dari rumah sendiri
  const DUNIA = ['bumi', 'bulan', 'matahari', 'merkurius', 'venus', 'mars', 'jupiter', 'saturnus', 'uranus', 'neptunus'], TAMBAHAN = ['pluto', 'komet', 'asteroid'];
  const PLANET = Object.values(BENDA).filter(b => b.no).sort((a, b) => a.no - b.no).map(b => b.id), RAKSASA = PLANET.slice(4), BERBATU = PLANET.slice(0, 4), BUKAN = ['bulan', 'matahari', 'komet', 'asteroid'];
  const BILANGAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan'];
  const MIRIP = [['merkurius', 'bulan'], ['uranus', 'neptunus'], ['asteroid', 'merkurius'], ['asteroid', 'bulan']]; // tidak dijajarkan kalau namanya disembunyikan
  const JUMLAH_LEVEL = 100, SOAL = 4;

  const acakan = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const kocok = (d, r) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  const daftar = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')}${a.length > 2 ? ',' : ''} dan ${a[a.length - 1]}`;

  // Susunan satu level selalu sama, karena diacak dari nomor levelnya.
  // Soal: tulis, pilihan (id), benar (nomor pilihan; urut = harus berurutan), nama (label terlihat), skala (besar sesuai perbandingan), jalur (deretan planet dengan satu tempat kosong)
  const susun = level => {
    const r = acakan(level * 6151 + 29), d = Math.floor((level - 1) / 10), k = (level - 1) % 10 + 1, D = DUNIA[d], N = id => BENDA[id].nama;
    const kenal = DUNIA.slice(0, Math.max(d, 3) + 1), banyak = Math.min(4, (d < 2 ? 2 : 3) + (k > 5 ? 1 : 0));
    const lama = kocok(kenal.filter(x => x !== D), r), [a, b, c] = [0, 1, 2].map(i => lama[i % lama.length]), planetKenal = kenal.filter(x => BENDA[x].no);
    const soal = (o, id) => ({ nama: true, fakta: BENDA[id].fakta, tujuan: id, ...o });
    const dari = (id, asal, n) => kocok([id, ...kocok(asal.filter(x => x !== id), r).slice(0, n - 1)], r);
    const pernah = new Set(), beda = buat => (...x) => { let s; for (let i = 0; i < 40; i++) { s = buat(...x); if (!pernah.has(kunci(s))) break; } pernah.add(kunci(s)); return s; }, kunci = s => s.tulis + [...s.pilihan].sort(); // satu level tidak berisi soal kembar
    const S = {
      kenal: id => { const p = dari(id, DUNIA, 2); return soal({ tulis: `Ayo terbang ke ${N(id)}!`, pilihan: p, benar: [p.indexOf(id)], petunjuk: `Cari yang bertuliskan ${N(id)}` }, id); },
      cari: id => { // nama disembunyikan: anak mengenali dari rupanya
        const p = [id]; for (const x of kocok(kenal, r)) if (p.length < banyak && !p.includes(x) && !MIRIP.some(m => m.includes(x) && p.some(y => m.includes(y)))) p.push(x); const q = kocok(p, r);
        return soal({ tulis: `Yang mana ${N(id)}?`, pilihan: q, benar: [q.indexOf(id)], nama: false, petunjuk: RUPA[id] }, id);
      },
      teka: (id, n) => { const p = dari(id, kenal, banyak); return soal({ tulis: BENDA[id].teka[n], pilihan: p, benar: [p.indexOf(id)], fakta: n ? BENDA[id].lagi : BENDA[id].fakta, petunjuk: `Cari ${N(id)}` }, id); },
      banding: beda((id, besar) => { // id ikut dibandingkan
        const p = dari(id, kenal, Math.max(3, banyak)), u = [...p].sort((x, y) => BENDA[y].besar - BENDA[x].besar), x = besar ? u[0] : u[u.length - 1];
        return soal({ tulis: `Mana yang paling ${besar ? 'besar' : 'kecil'}?`, pilihan: p, benar: [p.indexOf(x)], skala: true, fakta: `Betul! Dari besar ke kecil: ${daftar(u.map(N))}.`, petunjuk: `Yang paling ${besar ? 'besar' : 'kecil'} adalah ${N(x)}` }, x);
      }),
      hilang: beda(id => { const p = dari(id, PLANET, banyak); return soal({ tulis: 'Planet apa yang hilang dari barisan?', pilihan: p, benar: [p.indexOf(id)], jalur: id, fakta: `${N(id)} adalah planet nomor ${BILANGAN[BENDA[id].no]} dari Matahari.`, petunjuk: `Planet nomor ${BILANGAN[BENDA[id].no]} dari Matahari adalah ${N(id)}` }, id); }),
      sebelah: id => { const i = PLANET.indexOf(id), mundur = i === 7 || i > 0 && r() < .4, x = PLANET[mundur ? i - 1 : i + 1], p = dari(x, PLANET.filter(y => y !== id), banyak); return soal({ tulis: `Planet apa tepat ${mundur ? 'sebelum' : 'setelah'} ${N(id)}?`, pilihan: p, benar: [p.indexOf(x)], jalur: x, fakta: mundur ? `Urutannya ${N(x)}, lalu ${N(id)}.` : `Urutannya ${N(id)}, lalu ${N(x)}.`, petunjuk: `Tepat ${mundur ? 'sebelum' : 'setelah'} ${N(id)} adalah ${N(x)}` }, x); },
      kelompok: (isi, sebutan, n, arti) => { const x = kocok(isi, r).slice(0, n), p = kocok([...x, ...kocok(PLANET.filter(y => !isi.includes(y)), r).slice(0, 4 - n)], r); return soal({ tulis: `Pilih ${n} planet ${sebutan}!`, pilihan: p, benar: x.map(y => p.indexOf(y)), banyak: true, fakta: arti, petunjuk: `Cari ${daftar(x.map(N))}` }, x[n - 1]); },
      bukan: id => { const p = kocok([id, ...kocok(PLANET, r).slice(0, 2 + (d > 2))], r); return soal({ tulis: 'Mana yang bukan planet?', pilihan: p, benar: [p.indexOf(id)], fakta: id === 'bulan' ? BENDA.bulan.fakta : `${N(id)} bukan planet, tetapi ${BENDA[id].jenis}.`, petunjuk: `Yang bukan planet adalah ${N(id)}` }, id); },
      urut: n => { const p = kocok(PLANET, r).slice(0, n), u = [...p].sort((x, y) => BENDA[x].no - BENDA[y].no); return soal({ tulis: 'Pilih berurutan, mulai dari yang paling dekat Matahari!', pilihan: p, benar: u.map(x => p.indexOf(x)), banyak: true, urut: true, jalur: true, fakta: `Pintar! Urutannya ${daftar(u.map(N))}.`, petunjuk: 'Lihat barisan planet di bawah' }, u[n - 1]); }
    };
    const P = BENDA[D].no ? D : kocok(PLANET, r)[0], [p1, p2] = kocok(PLANET.filter(x => x !== P), r), nU = d < 5 ? 3 : 4, z = kocok(BUKAN, r), B = BENDA[D].no ? z[0] : D;
    const batu = n => S.kelompok(BERBATU, 'berbatu', n, 'Merkurius, Venus, Bumi, dan Mars adalah planet berbatu.'), raksasa = n => S.kelompok(RAKSASA, 'raksasa', n, 'Jupiter, Saturnus, Uranus, dan Neptunus adalah planet raksasa.');
    const isi = {
      1: () => [S.kenal(D), S.kenal(a), S.kenal(b), S.cari(D)],
      2: () => [S.cari(a), S.cari(D), S.cari(b), S.cari(c)],
      3: () => [S.teka(D, 0), S.teka(a, 0), S.teka(D, 1), S.teka(b, 0)],
      4: () => [S.banding(D, true), S.banding(a, false), S.banding(D, false), S.banding(b, true)],
      5: () => [S.hilang(P), S.hilang(p1), S.sebelah(p2), S.hilang(p2)],
      6: () => [batu(2), S.bukan(B), raksasa(2), S.bukan(z.find(x => x !== B))],
      7: () => [S.teka(a, 1), S.teka(D, 2), S.teka(b, 1), S.teka(TAMBAHAN[d % 3], d % 2)],
      8: () => [S.urut(3), S.sebelah(P), S.urut(nU), S.hilang(p1)],
      9: () => [S.cari(a), S.kenal(TAMBAHAN[(d + 1) % 3]), S.banding(D, d % 2 === 0), raksasa(d < 5 ? 2 : 3)],
      10: () => [S.teka(D, 1), S.urut(nU), S.cari(D), S.teka(c, 2)]
    }[k]();
    return { level, dunia: d, soal: isi };
  };
  // Petunjuk rupa, dipakai saat nama disembunyikan
  const RUPA = { bumi: 'Bumi biru, dengan daratan hijau dan awan putih', bulan: 'Bulan abu-abu terang dan penuh kawah', matahari: 'Matahari kuning menyala', merkurius: 'Merkurius cokelat keabu-abuan dan penuh kawah', venus: 'Venus kuning pucat, tertutup awan', mars: 'Mars berwarna merah', jupiter: 'Jupiter bergaris-garis dan punya bintik merah', saturnus: 'Saturnus punya cincin yang lebar', uranus: 'Uranus hijau kebiruan pucat', neptunus: 'Neptunus biru tua' };

  const L = { BENDA, DUNIA, TAMBAHAN, PLANET, JUMLAH_LEVEL, SOAL, susun };
  if (typeof module !== 'undefined') module.exports = L; else (typeof window !== 'undefined' ? window : self).Level = L;
})();
