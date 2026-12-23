// Isi permainan: nama bentuk, 100 bangunan, dan susunan level. Bisa diperiksa dengan Node: require('./js/level.js').susun(1)
'use strict';
(() => {
  // Bentuk yang dikenalkan. sisi: keterangan untuk Buku Bentuk dan suara.
  const BENTUK = {
    ps: { nama: 'Persegi', sisi: 'Punya 4 sisi yang sama panjang.', contoh: 'ubin lantai' },
    pj: { nama: 'Persegi panjang', sisi: 'Punya 4 sisi: 2 panjang dan 2 pendek.', contoh: 'pintu' },
    st: { nama: 'Segitiga', sisi: 'Punya 3 sisi dan 3 sudut.', contoh: 'atap rumah' },
    sk: { nama: 'Segitiga siku-siku', sisi: 'Segitiga dengan satu sudut tegak.', contoh: 'penggaris segitiga' },
    lk: { nama: 'Lingkaran', sisi: 'Bulat, tidak punya sudut.', contoh: 'roda' },
    sl: { nama: 'Setengah lingkaran', sisi: 'Lingkaran yang dibelah dua.', contoh: 'potongan semangka' },
    tr: { nama: 'Trapesium', sisi: 'Punya 4 sisi. Sisi atas dan bawahnya sejajar.', contoh: 'atap yang puncaknya rata' },
    jg: { nama: 'Jajar genjang', sisi: 'Punya 4 sisi, seperti persegi panjang yang miring.', contoh: 'penghapus yang miring' },
    kt: { nama: 'Belah ketupat', sisi: 'Punya 4 sisi yang sama panjang dan berdiri di sudutnya.', contoh: 'ketupat dan layang-layang' },
    sv: { nama: 'Segi lima', sisi: 'Punya 5 sisi dan 5 sudut.', contoh: 'gambar di bola sepak' },
    se: { nama: 'Segi enam', sisi: 'Punya 6 sisi dan 6 sudut.', contoh: 'sarang lebah' },
    lg: { nama: 'Lengkung', sisi: 'Balok dengan lubang melengkung di bawah.', contoh: 'gerbang dan jembatan' },
    bt: { nama: 'Bintang', sisi: 'Punya 5 ujung yang runcing.', contoh: 'bintang di langit' },
    tb: { nama: 'Tabung', sisi: 'Bulat memanjang, atas dan bawahnya rata.', contoh: 'kaleng susu' },
    kr: { nama: 'Kerucut', sisi: 'Bawahnya bulat, atasnya runcing.', contoh: 'topi ulang tahun' },
    bl: { nama: 'Bola', sisi: 'Bulat dari semua arah, bisa menggelinding.', contoh: 'bola sepak' }
  };
  const WARNA = { M: '#F2492F', K: '#FFC21F', B: '#2F80E8', H: '#43B65E', O: '#FF8E2B', U: '#8765E6', P: '#FF82AC', T: '#1FB3A6', W: '#FFF3DC', C: '#B9753F', A: '#9DB1C4', D: '#2A4D73', L: '#8FD8FF', X: '#3A4656' };
  // Hiasan depan, ditempel ke balok di belakangnya: [bentuk, lebar, tinggi, letak (0 = di lantai, .5 = tengah), warna]
  const DEPAN = {
    p: ['pj', .9, 1.4, 0, 'D'], q: ['ps', 1.4, 1.4, 0, 'D'], g: ['sl', 1.6, .8, 0, 'D'], k: ['ps', .9, .9, .5, 'L'], o: ['lk', .9, .9, .5, 'L'], l: ['sl', 1.2, .6, .5, 'L'], i: ['kt', .9, 1.1, .5, 'K'], e: ['se', 1.1, .95, .5, 'L'], v: ['sv', 1, .95, .5, 'K'],
    b: ['bt', 1.1, 1.05, .5, 'K'], s: ['st', 1, .85, .5, 'K'], t: ['tr', 1.2, .7, .5, 'L'], j: ['jg', 1.2, .7, .5, 'L'], w: ['pj', 1.4, .7, .5, 'L'], c: ['lk', 1.3, 1.3, .5, 'W'], r: ['pj', .6, 1.2, .5, 'L']
  };

  // Cara menulis bangunan: baris dari bawah ke atas dipisah "/", tiap baris "tinggi:balok balok".
  // Balok: [bentuk]lebar[@tinggi]Warna[hiasan depan][Warna hiasan][^ dibalik][~ dicerminkan]. "_1" berarti celah selebar 1.
  // Tanpa bentuk: persegi kalau lebar = tinggi, selain itu persegi panjang.
  // jenis: r rumah, m bangunan, j jembatan (g lebar sungai, d dalamnya), k kendaraan, t terbang
  const DUNIA = [
    { nama: 'Kampung Hijau', ajar: 'Mencocokkan bentuk', isi: [
      ['Rumah Kura', 'r', '2:4Kp / 1.9:st4.8M'],
      ['Rumah Monyet', 'r', '2:2Bp 2Bo / 2:st4.8K'],
      ['Jembatan Kecil', 'j', '1.4:1C _1.4 1C / .5:4.4O', 3.4, 1.4],
      ['Rumah Kelinci', 'r', '2:3.4Pp / 1.5:tr4.2U / 1:.9M'],
      ['Kandang Ayam', 'm', '1.8:1.8Ok 1.8Op 1.8Ok / 1.7:st6H'],
      ['Truk Mainan', 'k', '1:lk1X _1.8 lk1X / .6:4.2M / 1.6:1.6Kk _.2 2.2@1B'],
      ['Rumah Gajah', 'r', '2.6:2.6Aq 2.6Ao / 1.7:tr6B'],
      ['Jembatan Papan', 'j', '1.6:.9A _1 .9A _1 .9A / .5:5.7M', 4.7, 1.6],
      ['Menara Jaga', 'm', '1.8:3Op / 1.6:2.4Wk / 1.6:1.8Oo / 1.6:st2.6M'],
      ['Balai Kampung', 'm', '2:2Ho 2Hq 2Ho / 1.4:4.4Wb / 1.9:st6M']] },
    { nama: 'Tepi Sungai', ajar: 'Tinggi, rendah, panjang, pendek', isi: [
      ['Jembatan Batu', 'j', '1.8:1A _2 1A / .5:5B / .8:.5W _1.6 .5W _1.6 .5W', 4, 1.8],
      ['Rumah Panggung', 'r', '1.2:.6C _1.2 .6C _1.2 .6C / .5:5O / 1.8:4Tp / 1.7:st5.2M'],
      ['Jembatan Lengkung', 'j', '2:lg4K / .5:5.6M', 4, 2],
      ['Dermaga Perahu', 'm', '1:.6C _1 .6C _1 .6C _1 .6C / .5:6O / 1.6:1.6Bk / 1.3:st2.4W'],
      ['Jembatan Tangga', 'j', '1:3A / 1:1@1H _1 1@1H / .5:5K / .9:.5M _3 .5M', 3.6, 2],
      ['Rumah Berang-berang', 'r', '1.6:sl4.4C / .5:2C / 1:.8M'],
      ['Kincir Air', 'm', '2:3Hp / 2:2WcB / 1.7:st3M'],
      ['Jembatan Dua Lengkung', 'j', '1.8:lg2.6O lg2.6O / .5:6.4B / .7:.5K _1.4 .5K _1.4 .5K', 5.2, 1.8],
      ['Perahu Sungai', 'k', '1.2:tr5M^ / 1:3Wo / .7:1.2K _.2 .8@1.2B'],
      ['Jembatan Menara', 'j', '1.8:1.2A _1.6 1.2A / .5:5.4C / 2:1.2Mo _1.6 1.2Mo / 1.1:st1.6K _1.2 st1.6K', 4.2, 1.8]] },
    { nama: 'Pantai Ceria', ajar: 'Memutar balok', isi: [
      ['Rumah Pantai', 'r', '2:2Wp 2Wo / 1.6:sk2.4B~ sk2.4B'],
      ['Mercusuar', 'm', '1.6:2.8Wp / 1.6:2.4M / 1.6:2Wo / 1:1.4K / 1:st2.2M'],
      ['Jembatan Pasir', 'j', '1.5:st1.6O _.8 st1.6O / .5:5.2K / .6:sl1.2P _1 sl1.2P', 4.2, 1.5],
      ['Kedai Kelapa', 'm', '1.8:1Cr 2.4Ow 1Cr / .6:jg2.6M jg2.6W / 1:sl2H'],
      ['Istana Pasir', 'm', '1.6:1.6Ko 1.6Kg 1.6Ko / 1:.8K 1.6O .8K / 1:st1O _.8 st1M _.8 st1O'],
      ['Perahu Layar', 'k', '1.2:tr4.6B^ / .5:3.4C / 2.6:sk1.6W~ .5C sk1.2P'],
      ['Rumah Kepiting', 'r', '2:sl4.8Mg / .7:lk.7W _1.2 lk.7W'],
      ['Jembatan Ombak', 'j', '1.8:lg2.4T .8B lg2.4T / .5:6.8W / .6:sl1.2B _.6 sl1.2T _.6 sl1.2B', 5.6, 1.8],
      ['Panggung Lumba-lumba', 'm', '1:tr6.4L / .6:4.6B / 1.8:.7W _2.4 .7W / .6:5K / 1.3:st2.6Mb'],
      ['Hotel Pantai', 'm', '1.6:1.8To 1.8Wp 1.8To / 1.6:1.8Wk 1.8Tk 1.8Wk / 1.6:1.8Tk 1.8Wo 1.8Tk / 1.1:sl2.2K _1.2 sl2.2K']] },
    { nama: 'Kota Ramai', ajar: 'Bangunan bertingkat', isi: [
      ['Toko Roti', 'm', '2:2.4Pp 2.4Pw / .7:tr2.6M tr2.6W / 1.6:3.6KvM / .6:4.2C'],
      ['Gedung Tinggi', 'm', '1.6:2Ap 2Aw / 1.6:2Bk 2Bk / 1.6:2Ak 2Ak / 1.6:2.4Bo / 1:st1.4K'],
      ['Jembatan Kota', 'j', '2:1A _1.6 1A _1.6 1A / .5:7.2D / 1.6:.6M _4.4 .6M / .5:6.2K', 5.8, 2],
      ['Bus Sekolah', 'k', '1:lk1X _2 lk1X / .5:5.4X / 1.4:1.4Kk 1.4Kk 1.4Kk 1K / .4:4.4O'],
      ['Sekolah', 'm', '2:2.2Mk 2.4Wp 2.2Mk / 1.8:2.2Mk 2.4WcK 2.2Mk / .5:2.4K@.5 / 1.5:st3B'],
      ['Rumah Sakit', 'm', '1.8:2Wk 2Lp 2Wk / 1.8:2Wk 2LkW 2Wk / .5:6.4M / 1.2:1.6Wb'],
      ['Pemadam Kebakaran', 'm', '2.2:2.4Mq 2.4Mq 1.6Wp / .5:6.8W / 1.8:1.6Mo _1.4 1.6@1K / 1>-1.5:st2.2D'],
      ['Jembatan Layang', 'j', '1:1.6A _2 1.6A / 1:1A _2.6 1A / .5:7H / .8:.5K _1 .5K _1 .5K _1 .5K', 5.6, 2],
      ['Stasiun Kota', 'm', '2:1.4Or lg3W 1.4Or / 1.6:1.4Kk 3Oc 1.4Kk / 1.2:st2D _.4 sl2.2M _.4 st2D'],
      ['Menara Jam', 'm', '1.8:1.6Ck 2.4Wp 1.6Ck / 1.8:2.4Wk / 2:2.4Oc / .5:3D / 2:st2.8M']] },
    { nama: 'Gurun Kaktus', ajar: 'Menebak dari bayangan', isi: [
      ['Piramida Kecil', 'm', '1.4:tr5K / 1.4:tr3.6O / 1.4:st2.2K'],
      ['Rumah Unta', 'r', '2:2.2Op 2.2Oo / .6:5M / 1.2:sl2.4K'],
      ['Jembatan Ngarai', 'j', '1.2:.8C _1.8 .8C / 1.2:1.4O _1.2 1.4O / .5:5.2M', 4.2, 2.4],
      ['Benteng Pasir', 'm', '2:1.6Kr 2.6Og 1.6Kr / 1:1.6K _.5 1.6O _.5 1.6K / 1:st1.8M _2.2 st1.8M'],
      ['Tenda Pengembara', 'r', '1.6:sk1.8M~ 2.4Wp sk1.8M / 1.8:st4M'],
      ['Mobil Gurun', 'k', '1.4:lk1.4X _1.6 lk1.4X / .6:4.8O / 1.2:1@.8O 2.2Kw 1@.8O'],
      ['Istana Kubah', 'm', '2:1.4Wr 1.4Wr 2Wp 1.4Wr / 1.2:sl2.4T _.4 sl2.4T / .8:kt.6K _2.2 kt.6K'],
      ['Jembatan Karavan', 'j', '2:lg3O 1.2C lg3O / .5:8K / 1:tr1.2M _1.4 tr1.2T _1.4 tr1.2M', 7.2, 2],
      ['Sumur Ajaib', 'm', '1.2:3.4Aj / 1.8:.6C _1.8 .6C / .5:3.8C / 1.4:st4.4H'],
      ['Piramida Besar', 'm', '1.5:sk1.5K~ 1.5Ok 1.5Kp 1.5Ok sk1.5K / 1.5:sk1.5O~ 1.5Kk sk1.5O / 1.3:st1.7M']] },
    { nama: 'Hutan Ajaib', ajar: 'Memilih yang benar', isi: [
      ['Rumah Jamur', 'r', '2:2.4Wp / 2:sl5Mo / .7:lk.7W'],
      ['Rumah Pohon', 'r', '2.4:1.4C / .5:4.4H / 1.8:3Oo / 1.7:st4.2H'],
      ['Jembatan Kayu', 'j', '1.6:lk1.6C _1.2 lk1.6C / .5:5.4O / .9:.4C _1.4 .4C _1.4 .4C', 4.6, 1.6],
      ['Rumah Lebah', 'r', '1.7:se2K se2Oe se2K / 1.7:se2Oo se2K / .9:st2C'],
      ['Menara Burung Hantu', 'm', '1.8:2.6Cp / 2:3.2Oc / 1.2:sk1.1C~ _1 sk1.1C'],
      ['Kereta Hutan', 'k', '1:lk1X _.4 lk1X _1.4 lk1X / .5:5.6D / 1.8:1.8Hk _.2 1.6@1T _.2 1.4@1M / .5:2.4K'],
      ['Rumah Beruang', 'r', '1.8:2Cp 2Cl / 1.2:tr5.2H / 1.2:tr3.6H / 1.3:st2.2H'],
      ['Jembatan Akar', 'j', '2:st1.8H .8C lg2.6C .8C / .5:7K / .8:kt.8M _1.2 kt.8U _1.2 kt.8M', 6, 2],
      ['Kastel Peri', 'm', '2:1.6Pr 2.2Ug 1.6Pr / 1.6:1.2Pr _.6 1.6Ub _.6 1.2Pr / 1.5:st1.8T _.1 st2M _.1 st1.8T'],
      ['Rumah Tiga Jamur', 'r', '1.6:1.4Wp _1 1.8Wp _1 1.4Wp / 1.4:sl2.5O sl2.8@1.9M sl2.5O']] },
    { nama: 'Negeri Salju', ajar: 'Kiri dan kanan yang sama', isi: [
      ['Iglo', 'r', '2.6:sl5.4Wg'],
      ['Pondok Salju', 'r', '1.8:1.4Ck 1.6Mp 1.4Ck / 1.7:st5.6W / .8:bt.9K'],
      ['Jembatan Es', 'j', '1.8:1L _1.8 1L / .5:5.2W / 1:st1L _.6 st1L _.6 st1L', 4, 1.8],
      ['Pohon Natal', 'm', '1:1.2C / 1.6:tr4.6H / 1.5:tr3.4H / 1.5:st2.4H / 1:bt1K'],
      ['Istana Es', 'm', '2.2:1.4LrB 1.4Wr 2Lg 1.4Wr 1.4LrB / 1.4:1.4B _1.2 2.2Bi _1.2 1.4B / 1.3:st1.8W _.6 st2.6W _.6 st1.8W'],
      ['Kereta Salju', 'k', '.5:6M / .8:.6C _2.4 .6C / 1.2:4.4KbM / 1:.8K _2 .8K'],
      ['Rumah Penguin', 'r', '1.8:1.2X 2.2Wp 1.2X / 1.4:sl4.6X / .8:kt.8O'],
      ['Jembatan Gunung', 'j', '1.2:1A _1.2 1.6A _1.2 1A / 1:lg2.8L _.4 lg2.8L / .5:7W', 6, 2.2],
      ['Menara Lonceng', 'm', '1.8:1W 2Mp 1W / 1.8:2.4Mo / 1.6:.6W _1 .6W / .4:3D / 1.7:st2.8W'],
      ['Istana Kembar', 'm', '2:1.6Br 1.6Wo 1.6Bp 1.6Wo 1.6Br / 1.8:1.6Br _1.4 1.8Wb _1.4 1.6Br / 1.6:st2W _1 st2.4M _1 st2W']] },
    { nama: 'Taman Lampion', ajar: 'Tabung, kerucut, dan bola', isi: [
      ['Rumah Tabung', 'r', '2.2:tb2.6Pp / 1.8:kr3.4U'],
      ['Tiang Lampion', 'm', '.6:tb2.4D / 2.4:tb.8M / .5:3K / 1.3:bl1.3O _.2 bl1.3P'],
      ['Jembatan Tabung', 'j', '1.8:tb1M _1.6 tb1M / .5:5U / .8:bl.8K _1 bl.8P _1 bl.8K', 4, 1.8],
      ['Komidi Putar', 'm', '.6:tb5.6P / 2:tb.6W _1 tb.6K _1 tb.6W / .5:tb5.2K / 1.6:kr5M / .7:bl.7K'],
      ['Istana Dongeng', 'm', '2.4:tb1.4P 2.6Wg tb1.4P / 1.8:kr1.8U _.4 1.8Po _.4 kr1.8U / 1.4:kr2.2M'],
      ['Kereta Api', 'k', '1:lk1X _.3 lk1X _.8 lk1X / .5:5D / 1.6:1.8@2Mk _.1 tb1B tb1B _.1 tb1B / .1>0:_.1 / .8>1.5:kr.9K'],
      ['Roket Pesta', 't', '1:sk1M~ 1.8D sk1M / 2:tb1.8Wo / 1.4:tb1.8O / 1.8:kr1.8M'],
      ['Jembatan Lampion', 'j', '2:tb1.2T _1.6 tb1.2T _1.6 tb1.2T / .5:7.4M / 1:tb.5K _2 tb.5K _2 tb.5K / .9:bl.9O _1.6 bl.9P _1.6 bl.9O', 6.4, 2],
      ['Pagoda', 'm', '1.4:3.4Mp / .7:tr4.6K / 1.3:2.6Mo / .7:tr3.8K / 1.2:1.8Mo / 1.4:kr3K'],
      ['Kincir Ria', 'm', '.6:tb6D / 2:st2.4B / 3:lk3Pb / .9:bl.9K _.4 bl.9T']] },
    { nama: 'Pangkalan Bulan', ajar: 'Membangun dari contoh', isi: [
      ['Rumah Bulan', 'r', '1.4:3.6Ap / 1.8:sl3.6L'],
      ['Roket Kecil', 't', '1.2:sk1M~ 1.4D sk1M / 2:tb1.4Wo / 1.6:kr1.4M'],
      ['Jembatan Kawah', 'j', '1.6:tr1.6A _1 tr1.6A / .5:5.2T / .8:bl.8K _2 bl.8K', 4.2, 1.6],
      ['Robot Penjaga', 'm', '1.4:.8D _.8 .8D / 1.8:2.8Bb / .5:1.2D / 1.6:2.4Kw / .8:kr.6M _.8 kr.6M'],
      ['Mobil Bulan', 'k', '1.2:lk1.2X _.2 lk1.2X _.2 lk1.2X / .5:4.6W / 1.2:sl2.4L _.3 1.2O'],
      ['Teropong Bintang', 'm', '1.6:4Aw / .5:4.8D / 1.8:sl3.6W / 1:tb.8B'],
      ['Piring Terbang', 't', '.8:tb.7K _1.4 tb.7K / 1:tr5.6U^ / .8:tr4P / 1.2:sl2.4L'],
      ['Jembatan Bintang', 'j', '1:tr2B _1.4 tr2B / 1:tb1W _2.4 tb1W / .5:6.4U / 1:bt1K _1 bt1P _1 bt1K', 5.4, 2],
      ['Stasiun Antariksa', 'm', '1.6:2Ao 1.6Bp 2Ao / 1.4:sl2.8L _.2 tb1M _.2 sl2.8@1.4L / .1>0:_.1 / .5:3.2D / 1.4:kr1.6W'],
      ['Roket Raksasa', 't', '1.4:sk1.2O~ tb.9D tb.9D tb.9D sk1.2O / 1.8:2.7Wb / 1.6:tb2.2Bo / 1.6:tb2.2W / 2:kr2.2O']] },
    { nama: 'Negeri Permen', ajar: 'Tantangan campuran', isi: [
      ['Rumah Permen', 'r', '2:1.8Pp 1.8Wo 1.8Pk / 1.8:sk2.9M~ sk2.9U / .9:bl.9K'],
      ['Jembatan Biskuit', 'j', '1.8:lg2.4C .8O lg2.4C / .5:6.6P / .8:sl1.6M _.2 sl1.6K _.2 sl1.6T', 5.6, 1.8],
      ['Pabrik Cokelat', 'm', '2:2.2Cq 2.2Ow 2.2Cw / .6:7K / 1.4:sk1.6M~ sk1.6M~ sk1.6M~ 1@2.2A'],
      ['Menara Donat', 'm', '1.4:tb3.4Pp / 1.2:tb2.8W / 1.2:tb2.2T / 1.6:lk1.6Oo / .9:st1K'],
      ['Jembatan Pelangi', 'j', '2:lg3.6B lg3.6U / .5:8.4M / .5:7O / .5:5.6K / .9:sl1.8H', 7.2, 2],
      ['Kereta Permen', 'k', '1:lk1M _.5 lk1K _.5 lk1T _.5 lk1U / .5:6.6W / 1.5:1.8Pk _.2 1.8@1Mb _.2 1.8@1Bo / .8>-2:st2.2U'],
      ['Kastel Gula', 'm', '2:tb1.4W 1.6Pk 1.8Wg 1.6Pk tb1.4W / 1.6:kr1.8M _1.3 1.8Pv _1.3 kr1.8M / 1.5:kr2.2U'],
      ['Roket Es Krim', 't', '1.2:sk1P~ 1.6D sk1P / 1.6:tr2.4O^ / 1.4:tr2.4C / 1.6:sl2.4P / .8:bl.8M'],
      ['Jembatan Raja', 'j', '2.2:tb1.2P lg2.4W tb1.2P lg2.4W tb1.2P / .5:9K / 1.8:1.2Mo _2.4 1.2Mo _2.4 1.2Mo / 1.2:kr1.6U _2 kr1.6U _2 kr1.6U', 7.8, 2.2],
      ['Istana Tukang Bangun', 'm', '2.2:tb1.6Br 1.6Wk 2.2Kg 1.6Wk tb1.6Br / 1.8:tb1.6B 1.6Mo 2.2WcM 1.6Mo tb1.6B / 1.6:kr2M _.9 2.2KbM _.9 kr2M / 1.8:kr2.8U / .9:bt.9K']] }
  ];

  const PUTAR = { ps: 1, lk: 1, bl: 1, pj: 2, kt: 2, jg: 2, tb: 2, se: 2 }, simetri = b => PUTAR[b] || 4; // berapa posisi putar yang berbeda
  const bulat = v => Math.round(v * 1000) / 1000;
  const urai = ([nama, jenis, pola, g = 0, dalam = 0]) => {
    const daftar = []; let y = jenis === 'j' ? -dalam : 0, lantai = jenis === 'j' ? 0 : 1; // lantai jembatan: baris pertama yang alasnya di y = 0
    for (const baris of pola.split('/')) {
      const [, t, geser = 0, isi] = baris.trim().match(/^([\d.]+)(?:>(-?[\d.]+))?:(.*)$/), h0 = +t, tok = isi.trim().split(/\s+/).map(s => {
        if (s[0] === '_') return { w: +s.slice(1) };
        const m = s.match(/^([a-z]{2})?([\d.]+)(?:@([\d.]+))?([A-Z])(?:@([\d.]+))?([a-z])?([A-Z])?([\^~]*)$/); if (!m) throw Error(`Balok salah tulis di ${nama}: ${s}`);
        const w = +m[2], h = +(m[3] || m[5] || h0); return { b: m[1] || (Math.abs(w - h) < .01 ? 'ps' : 'pj'), w, h, c: m[4], f: m[6], fc: m[7], r: m[8].includes('^') ? 2 : 0, m: m[8].includes('~') };
      });
      const lebar = tok.reduce((a, k) => a + k.w, 0); let x = -lebar / 2 + +geser; if (!tok.some(k => k.b)) continue; // baris kosong hanya pemisah
      if (jenis === 'j' && Math.abs(y) < .01) lantai = 1; else if (jenis === 'j' && lantai) lantai = 2;
      for (const k of tok) {
        const cx = bulat(x + k.w / 2); x += k.w; if (!k.b) continue;
        const bundar = ['tb', 'kr', 'bl'].includes(k.b), D = lantai === 2 ? .6 : jenis === 'j' ? 2.4 : bundar ? k.w : k.b === 'lk' && y < .01 ? 2.3 : Math.min(2.2, Math.max(1, lebar)) + (['st', 'tr', 'sl', 'sk'].includes(k.b) && y > .01 ? .3 : 0);
        daftar.push({ b: k.b, x: cx, y: bulat(y), w: k.w, h: k.h, d: bundar ? k.w : D, z: lantai === 2 ? -.85 : 0, c: k.c, r: k.r, m: k.m, l: 0 });
        if (k.f) {
          let [b, w, h, letak, c] = DEPAN[k.f]; const e = Math.min(1, k.w * .8 / w, k.h * (letak ? .74 : .86) / h); w = bulat(w * e); h = bulat(h * e); const tebal = .3;
          daftar.push({ b, x: cx, y: bulat(y + (k.h - h) * (k.b === 'st' || k.b === 'sl' ? letak * .6 : letak) + (letak ? 0 : .02)), w, h, d: tebal, z: bulat((bundar ? k.w : D) / 2 + (lantai === 2 ? -.85 : 0) + tebal / 2 - .04), c: k.fc || c, r: 0, m: false, l: 1 });
        }
      }
      y = bulat(y + h0);
    }
    // Persegi panjang yang berdiri adalah balok yang sama dengan yang rebah, hanya diputar
    daftar.forEach((p, i) => { p.i = i; if (p.b === 'pj' && p.h > p.w) p.r = 1; p.w0 = p.r % 2 ? p.h : p.w; p.h0 = p.r % 2 ? p.w : p.h; });
    // Balok penyangga: semua yang harus terpasang lebih dulu
    const sentuh = (a, b, k = .12) => Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2) > k;
    daftar.forEach(p => {
      const dinding = daftar.filter(q => !q.l && q !== p);
      p.sangga = (p.l ? dinding.filter(q => Math.abs(q.x - p.x) < .01 && q.y <= p.y + .01 && q.y + q.h >= p.y + p.h - .05) : dinding.filter(q => Math.abs(q.y + q.h - p.y) < .06 && sentuh(p, q))).map(q => q.i);
      const tanah = g && Math.abs(p.x) - p.w / 2 < g / 2 ? (Math.abs(p.y) < .01 && p.w > g ? 0 : -dalam) : 0; p.dasar = !p.l && Math.abs(p.y - tanah) < .06;
    });
    const atas = Math.max(...daftar.map(p => p.y + p.h)), bawah = jenis === 'j' ? -dalam : 0, sisi = Math.max(...daftar.map(p => Math.abs(p.x) + p.w / 2));
    return { nama, jenis, g, dalam, daftar, atas, bawah, sisi };
  };

  // Tantangan. p: putar, s: bayangan, e: ada balok yang tidak dipakai, m: separuh sudah jadi, c: lihat contoh
  const TANTANGAN = ['', '', 'p', '', 's', 'e', 'm', 'p', 'c', ''], CAMPUR = ['p', 'e', 's', 'm', 'c', 'pe', 'm', 'ps', 'e', 'pc'];
  const simetris = B => B.daftar.every(p => B.daftar.some(q => q.b === p.b && q.l === p.l && Math.abs(q.x + p.x) < .02 && q.y === p.y && q.w === p.w && q.h === p.h)) && B.daftar.some(p => p.x < -.05);
  const JUMLAH_LEVEL = DUNIA.length * 10, simpanan = {};
  const bangunan = l => simpanan[l] ||= urai(DUNIA[Math.floor((l - 1) / 10)].isi[(l - 1) % 10]);
  const susun = l => {
    const dunia = Math.floor((l - 1) / 10), i = (l - 1) % 10, B = bangunan(l);
    let mode = dunia === 9 ? CAMPUR[i] : i % 2 === 0 || i === 9 ? TANTANGAN[dunia] : dunia > 2 ? TANTANGAN[2 + (i + dunia) % (dunia - 1)] : '';
    if (dunia === 7 && i % 2) mode = '';
    if (mode.includes('m') && !simetris(B)) mode = 'e';
    return { ...B, level: l, dunia, mode, robohkan: l % 5 === 0 }; // tiap level kelima dibuka dengan merobohkan bangunan lama
  };
  const Level = { BENTUK, WARNA, DUNIA, JUMLAH_LEVEL, simetri, bangunan, susun, simetris };
  if (typeof module !== 'undefined') module.exports = Level; else (typeof window === 'undefined' ? self : window).Level = Level;
})();
