// 10 dunia dan 100 level. Tiap level punya rel contoh, jadi pasti bisa diselesaikan (diperiksa oleh alat uji).
'use strict';
(() => {
  const Rel = typeof module !== 'undefined' ? require('./rel.js') : window.Rel;
  // rel: potongan yang tersedia. Lima potongan dasar (LABNT) selalu ada.
  const DUNIA = [
    { nama: 'Kampung Hijau', baru: '', rel: '', ajar: 'Belok kiri, belok kanan, naik, dan turun' },
    { nama: 'Kebun Sakura', baru: 'G', rel: 'G', ajar: 'Rel baru: Ombak, naik turun kecil' },
    { nama: 'Pantai Ceria', baru: 'C', rel: 'CG', ajar: 'Rel baru: Cipratan air' },
    { nama: 'Kota Ramai', baru: 'O', rel: 'OG', ajar: 'Rel baru: Putaran. Naik dulu supaya kencang!' },
    { nama: 'Gurun Kaktus', baru: 'J', rel: 'JO', ajar: 'Rel baru: Terjun, langsung turun dua tingkat' },
    { nama: 'Hutan Ajaib', baru: 'W', rel: 'WJG', ajar: 'Rel baru: Gua. Awas, banyak rintangan!' },
    { nama: 'Negeri Salju', baru: 'Z', rel: 'ZOW', ajar: 'Rel baru: Turbo, melaju tanpa tanjakan' },
    { nama: 'Taman Lampion', baru: 'P', rel: 'PJC', ajar: 'Rel baru: Puntir, keretanya berguling' },
    { nama: 'Pangkalan Bulan', baru: '', rel: 'OPJ', ajar: 'Rel setinggi langit' },
    { nama: 'Negeri Permen', baru: '', rel: 'OPZG', ajar: 'Roller coaster raksasa' }
  ];
  /* Satu baris = satu level: jenis lebarxdalamxtinggi x.z.arah(stasiun) relLengkap utama isi rintangan
     jenis t: ikuti contoh, b: lewati bintang, s: sambung rel yang putus, c: capai target.
     utama: banyaknya keping sebelum jalan pulang. isi: nomor keping berbintang (b, t), nomor keping yang hilang (s),
     atau target (c), misalnya N3 = naik 3 kali, h3 = setinggi 3, p20 = 20 keping. rintangan: petak x.z */
  const DATA = `
t 7x5x2 5.4.2 NLTBLBLLNNTBTB 5 1,3,4
t 7x5x2 4.4.0 ANLAALBTAA 7 0,4,6
b 7x5x2 5.4.2 BBNNALTAATABLB 8 0,4,7
b 7x5x2 1.4.0 NTANNATANBTTAA 9 2,5,7
s 7x5x2 2.4.0 AABLBLNBLBNLBATATA 11 1,6,9
b 7x5x2 1.4.0 NNLAATBATBAALBAA 10 2,6,9 1.0
c 7x5x2 4.4.2 BNLNBBTLALLBBT 10 h2,B3,p14 5.1,0.2
b 7x5x2 4.4.2 BNNLBBLAABBTTB 12 3,6,10
s 7x5x2 4.4.0 ALNLATLNANATTBBLAA 14 6,11,14 4.1,1.4
b 7x5x2 5.4.2 BBABABAANNAABBAALALBBTTB 14 1,6,13 0.0
t 7x5x3 3.4.2 NBGNBLNLBTTTB 6 1,4,5 1.2
t 7x5x3 4.4.2 GBNBNNALBLBTTTB 8 0,3,7 4.2
b 7x5x3 4.4.0 ALLAGNNALLATT 8 0,3,7
b 7x5x3 2.4.2 BBNABNGBNBTTT 9 0,4,7
s 7x5x3 5.4.2 BLBNNANATGLAALTTLBLLB 11 4,9,17 1.4,0.4
b 7x5x3 4.4.2 LNBLGBNBABATBTB 10 0,5,9
c 7x5x3 2.4.2 BGNBNNBTLNALATAATBT 10 G1,h3,B3 2.1,5.0
b 7x5x3 1.4.0 GAANNNBLABBTBTBLATA 12 0,7,10 6.3,6.0
s 7x5x3 3.4.2 NBNLNBBTNLALGTALATATB 14 1,4,12 3.3,2.1
b 7x5x3 3.4.0 NANLNALATABNBGTBTBBTA 14 3,7,13
t 7x6x3 5.5.2 CLNBNBNTTBATBB 7 0,3,5 3.2,5.1
t 7x6x3 1.5.0 CLANALNLBAATTA 9 0,4,8 2.0
b 7x6x3 3.5.0 CANNABTATANBALTA 9 0,4,7 6.1,4.3
b 7x6x3 1.5.0 LCALNNBAAGABNLATTTA 10 0,6,9 3.4
s 7x6x3 1.5.0 GCAALBNBNATALABNNLATTTA 12 1,6,17 2.3,2.0
b 7x6x3 4.5.0 ALCGANNNTALLLLATT 11 0,3,10 2.4
c 7x6x3 2.5.0 CNANLNAABABTTATA 11 C1,h3,A3 5.4,4.0
b 7x6x3 1.5.0 CGALNNLANATLBTTABAA 13 1,6,12 2.0
s 7x6x3 4.5.2 CLBCNNLBTLLNNBLLTTBT 15 3,5,12 5.4,1.2
b 7x6x3 4.5.2 BALBCNNBLNBBATLATTBB 15 1,8,14 5.1
t 8x6x3 3.5.0 NNATTAOLALBAA 8 2,5,7 2.2,0.4
t 8x6x3 4.5.0 LALNNLATTOALLLLAL 10 0,2,6 5.3,4.2,0.4
b 8x6x3 5.5.0 ANNLTATOANLLLAT 10 0,5,8 1.5,2.3
b 8x6x3 5.5.0 ANNLTATOLABALLLALLL 11 0,8,10 2.2,5.1
s 8x6x3 4.5.2 GBNNNLBTTONNBLLLTBTT 13 4,9,12 6.4,2.3
b 8x6x3 4.5.2 BNNABTBTOLNBLLLLBLT 12 0,6,11 3.2
c 8x6x3 4.5.2 NNBTTOBGLBNBAALBTB 12 O1,h2,G1 2.3,5.1
b 8x6x3 3.5.2 NBNGTBBTOALNLNBBTT 14 1,6,12 4.2,3.2
s 8x6x3 3.5.0 ANNTTBBLABOBBNNBAANLABTATTA 16 10,13,16 3.1,1.1
b 8x6x3 4.5.0 NALGNATTONNAAGTTBNBLATA 16 1,5,13 0.3
t 8x6x4 5.5.0 ANNJAOBANALLLLALT 9 0,5,7 6.4,3.3,1.4
t 8x6x4 6.5.2 NTLBNBNJANABBNNBABTTTB 11 2,5,10 5.1
b 8x6x4 4.5.0 NANJOALNLLNALLLLATT 11 1,6,9 2.4,2.3,0.3
b 8x6x4 4.5.2 LNBNLJBOABNBLLLTB 12 0,7,11 2.2,7.3,6.2
s 8x6x4 1.5.0 NNJLANATOLABLAA 14 2,5,10,13 7.2,0.2
b 8x6x4 1.5.0 LNABANLJANLTOALLLLA 13 0,6,12 5.3,4.2,4.1
c 8x6x4 1.5.0 NAABTLNBNJLBNBLLNLNTATTA 13 J1,h2,A2 4.3,4.1
b 8x6x4 5.5.0 ALNNJAONLNANBATLALLTT 15 0,8,13 5.3,4.3,6.2
s 8x6x4 6.5.2 BALNNAAJNNAABJBNLBTABB 17 2,6,10,13 1.1,2.1
b 8x6x4 5.5.0 ANLNJALOABBANANJLLALLLL 17 2,9,16 1.1,3.2,3.3
t 8x6x4 3.5.2 LBWBBAANNBBTTABB 9 0,3,6 7.3,6.3,7.1,4.0
b 8x6x4 4.5.0 LAGWNATANNLBTLAAT 11 0,3,10 3.1,6.4,4.0,2.2,1.5,0.3
b 8x6x4 4.5.2 BWGLAABANNNATABTTBB 11 0,4,7 6.5,6.4,7.4,5.1,3.3,3.2
b 8x6x4 2.5.2 BWNNLBLNJNJNBLLLLBLLLT 12 0,4,6 3.2,5.4,2.2,4.4
s 8x6x4 4.5.0 NATAWNAANALBANAABNTATTTA 14 4,6,15,18 2.5,2.1
b 8x6x4 1.5.0 NNNANGLAAJBBWANNLATTTTA 13 3,8,12 3.2,2.2,3.1
c 8x6x4 1.5.0 NNJWANGAANJBNLLTLAA 13 W1,h2,J2 0.1,4.3,7.0,4.2,5.3,3.0
b 8x6x4 1.5.0 LAGNLBWLBLLBLBNNAABTTLALLTA 15 1,8,13 3.2,3.0,2.0,3.3,6.5
s 8x6x4 1.5.0 AWLGANLANWNNAATBLLBBTTTAA 17 1,3,10,13 4.5,6.3
b 8x6x4 4.5.2 NNBWGLBGTWTBLABBLALB 17 3,11,16 2.4,1.3,7.5,5.1
t 8x6x4 3.5.2 BNNAAZLANABTTBBT 9 0,5,7 7.0,2.1,3.3
b 8x6x4 5.5.0 ANNZWANONLTALLLLALTTT 11 0,5,9 2.1
b 8x6x4 1.5.0 WNNAZOLALNNABTATTTA 11 0,5,8 5.2,3.3,3.4
b 8x6x4 4.5.0 LALNZNATANANBBTTLATA 12 0,4,10 2.5,6.4
s 8x6x4 3.5.0 NNAANWNBAZABBOBTBTTTA 14 2,9,13,17 6.2,2.0
b 8x6x4 1.5.0 NNZLAONNATTLNNLATTTTA 13 2,5,11 5.2,6.1
c 8x6x4 4.5.2 LNBWNBZNONBLAATTATALLTB 13 Z1,h4,O1 6.0,1.0
b 8x6x4 5.5.0 ANAABNBLAZBLBONTBBTTALLLA 15 2,8,13 1.3,1.0
s 8x6x4 2.5.0 NAZONAAZNBONALAABBATAATTLAAT 17 3,7,14,25 7.5,1.1
b 8x6x4 3.5.0 NNAALTZONBNNLBBZTATAATTALLALL 17 3,9,15 7.1
t 9x6x4 3.5.0 NTCAAPNNLNTAATT 10 2,4,8 8.2
b 9x6x4 4.5.0 ABNATPANNNJALLLTA 12 0,5,11 2.5
b 9x6x4 2.5.0 NLATPNBTBNNNBLLTTTLAA 12 1,4,8 2.1,4.1,0.2
b 9x6x4 2.5.0 ANTPAANBBNBLNBLLBLTTATA 13 0,7,11 7.0,7.1,0.4
s 9x6x4 3.5.0 ANLBTLAAPNNLNNBBLLBLBTATTAT 15 8,14,20,25 4.0,6.5
b 9x6x4 4.5.0 NLAABTPBBNNNLBBATTTAA 14 2,6,13 3.1
c 9x6x4 6.5.0 ANTAPANANNAANABTTAATT 14 P1,h4,A3 3.3,5.0,6.1
b 9x6x4 5.5.0 NATPNANANNLBTAALLLAATTTAA 16 3,10,15 4.0,4.3
s 9x6x4 7.5.2 LNBBTANLTAPCANANNBLATTTBB 18 10,14,16,23 7.3,4.1
b 9x6x4 4.5.0 NATPABBCBNNNBBAABJTAA 18 3,8,16 4.0,8.5,2.0
t 9x6x5 1.5.0 NNNATAJNOBAALTA 10 3,8,9 6.2,1.0
b 9x6x5 4.5.0 ANNJAOBBNNNBNBLTTATTA 12 0,6,11 2.2,5.4
b 9x6x5 1.5.0 NNJOAANNNJPBAATA 12 3,5,11 2.0
b 9x6x5 1.5.0 NNTTAOBBNNBNBALTTTLAA 13 4,7,12 6.2,1.3
s 9x6x5 4.5.2 NNBJNLTBONBNNALLBTBTT 15 6,8,11,15,17 8.3,6.2
b 9x6x5 4.5.0 NNAJOLALPNNNNALLLTATTT 14 2,6,13 4.3
c 9x6x5 2.5.0 NNLJAOAPNNBNANATTTTA 14 O1,h4,J1 4.3,4.0
b 9x6x5 6.5.0 ANNTTAOPNNNANANBTTATTT 16 0,7,15 3.1,7.2
s 9x6x5 3.5.2 NBNJBONABBPNBNLNBJBTLBTB 18 5,8,11,17,21 1.0,7.5
b 9x6x5 7.5.2 NNBTTOBBNNNNANJNAJTAATABB 18 2,7,16 7.0,0.0,2.1
t 9x7x5 3.6.0 ALNNAZNOATPATT 11 0,5,10 1.1,2.4
b 9x7x5 3.6.0 GAZNNLTAONPNALLLLTATT 13 0,7,12 4.2,5.5,1.5
b 9x7x5 2.6.0 ZNNATBAPNAZONNABATTTTA 13 0,7,11 0.5,5.3,0.3
b 9x7x5 4.6.0 NAGLZANOLNLBBZNBLTTTTA 14 2,8,13 0.5,6.0
s 9x7x5 7.6.2 GNNLBTTLOBLONNNNBLTTTTB 16 1,4,11,16,20 6.1,3.4
b 9x7x5 1.6.0 ZPOAGNNANALNNLATAATLLTTTLAA 15 1,7,14 4.1
c 9x7x5 6.6.2 NZNNBTTZGBONNPNBLLTTTBT 15 O1,h4,G1 7.3,2.4
b 9x7x5 3.6.2 NBNZNGBGLOPBBONLAALBTTTBT 17 3,10,16 4.3,4.5
s 9x7x5 6.6.2 NNGBLBZOANZLBNOBPTBTTAATBB 19 6,8,14,20,23 1.5,7.1
b 9x7x5 6.6.0 ANNNNABATTLOTATOGAZLLLL 19 5,13,18 8.0`.trim().split('\n');
  const JUMLAH_LEVEL = DATA.length, simpanan = {};
  const urai = baris => {
    const [jenis, uk, st, rel, utama, isi, hl = ''] = baris.trim().split(' '), [w, t, tinggi] = uk.split('x').map(Number), [x, z, d] = st.split('.').map(Number);
    const papan = { w, t, tinggi, st: { x, z, d }, halang: hl ? hl.split(',').map(p => p.split('.').map(Number)) : [] }, J = new Rel.Jalur(papan); for (const k of rel) J.pasang(k);
    const o = { jenis, papan, rel, utama: +utama, bintang: [], hilang: [], target: [] };
    if (jenis === 's') o.hilang = isi.split(',').map(Number);
    else if (jenis === 'c') o.target = isi.split(',').map(s => ({ k: s[0], n: +s.slice(1) }));
    else o.bintang = isi.split(',').map(i => { const q = J.keping[i]; return q.k === 'O' ? [(q.sel[0][0] + q.sel[1][0]) / 2, (q.sel[0][1] + q.sel[1][1]) / 2, q.s.h, 'o'] : [q.sel[0][0], q.sel[0][1], q.s.h, 'r']; });
    return o;
  };
  const susun = l => simpanan[l] ||= (d => ({ ...urai(DATA[l - 1]), level: l, dunia: d, pilihan: 'LABNT' + DUNIA[d].rel }))(Math.floor((l - 1) / 10));
  // Hadiah terbuka menurut banyaknya level yang sudah selesai
  const HADIAH = [
    [1, 'w', 'komidi', 'Komidi putar'], [3, 'k', 'lebah', 'Kereta lebah'], [5, 'w', 'cangkir', 'Cangkir putar'], [8, 'k', 'hiu', 'Kereta hiu'],
    [12, 'w', 'kora', 'Kora-kora'], [17, 'k', 'naga', 'Kereta naga'], [22, 'w', 'bianglala', 'Bianglala'], [28, 'k', 'roket', 'Kereta roket'],
    [35, 'w', 'ayunan', 'Ayunan terbang'], [42, 'k', 'semangka', 'Kereta semangka'], [50, 'w', 'gurita', 'Gurita putar'], [58, 'w', 'menara', 'Menara jatuh'],
    [66, 'k', 'pelangi', 'Kereta pelangi'], [74, 'w', 'balon', 'Balon udara'], [82, 'w', 'pesawat', 'Pesawat putar'], [90, 'w', 'istana', 'Istana balon'], [100, 'k', 'emas', 'Kereta emas']
  ].map(([n, jenis, id, nama]) => ({ n, jenis, id, nama }));
  const Level = { DUNIA, JUMLAH_LEVEL, HADIAH, susun };
  if (typeof module !== 'undefined') module.exports = Level; else window.Level = Level;
})();
