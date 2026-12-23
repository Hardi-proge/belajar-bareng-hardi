// Isi permainan: bahan, 100 masakan, dan langkah memasaknya. Bisa diperiksa dengan Node: require('./js/level.js').susun(1)
'use strict';
(() => {
  // Bahan dan makanan. Isinya nama yang ditampilkan dan dibacakan. Model 3D-nya ada di makanan.js dengan nama kunci yang sama.
  const BAHAN = {
    // sayur dan bumbu
    wortel: 'wortel', timun: 'timun', tomat: 'tomat', cabai: 'cabai', bawang: 'bawang merah', bawangputih: 'bawang putih', bayam: 'bayam', jagung: 'jagung', kol: 'kol', sawi: 'sawi', terong: 'terong', kentang: 'kentang', kacangpanjang: 'kacang panjang', tauge: 'tauge', daunbawang: 'daun bawang', singkong: 'singkong', ubi: 'ubi', labu: 'labu', rebung: 'rebung', serai: 'serai', kunyit: 'kunyit', jahe: 'jahe', lengkuas: 'lengkuas', kemangi: 'daun kemangi', kluwek: 'kluwek', ketumbar: 'ketumbar', kayumanis: 'kayu manis', asam: 'asam jawa', pandan: 'daun pandan', nangkamuda: 'nangka muda',
    // buah
    pisang: 'pisang', nanas: 'nanas', mangga: 'mangga', jeruk: 'jeruk', jeruknipis: 'jeruk nipis', alpukat: 'alpukat', nangka: 'nangka', kelapa: 'kelapa parut', kelapamuda: 'kelapa muda', bengkuang: 'bengkuang', semangka: 'semangka',
    // isi dan lauk
    telur: 'telur', ayam: 'ayam', daging: 'daging sapi', ikan: 'ikan', udang: 'udang', cumi: 'cumi', tahu: 'tahu', tempe: 'tempe', mi: 'mi', beras: 'beras', ketan: 'ketan', tepung: 'tepung', sagu: 'tepung sagu', roti: 'roti', kacang: 'kacang tanah', kacanghijau: 'kacang hijau', kulitlumpia: 'kulit lumpia', bakso: 'bakso', agar: 'agar-agar', cendol: 'cendol', tape: 'tape',
    // perasa dan cairan
    air: 'air', santan: 'santan', susu: 'susu', gula: 'gula', gulamerah: 'gula merah', garam: 'garam', kecap: 'kecap manis', mentega: 'mentega', teh: 'teh', cokelat: 'cokelat', keju: 'keju', es: 'es batu', esserut: 'es serut', sirup: 'sirup', terasi: 'terasi', wijen: 'wijen', bumbu: 'bumbu halus', sambal: 'sambal', saus: 'saus kacang', adonan: 'adonan', bawanggoreng: 'bawang goreng', minyak: 'minyak',
    // makanan jadi
    nasi: 'nasi', nasigoreng: 'nasi goreng', nasikuning: 'nasi kuning', nasiuduk: 'nasi uduk', ceplok: 'telur ceplok', telurrebus: 'telur rebus', dadar: 'telur dadar', kerupuk: 'kerupuk', tempegoreng: 'tempe goreng', tahugoreng: 'tahu goreng', bakwan: 'bakwan', perkedel: 'perkedel', pempek: 'pempek', pisanggoreng: 'pisang goreng', udanggoreng: 'udang goreng', ikangoreng: 'ikan goreng', cumigoreng: 'cumi goreng', ayamgoreng: 'ayam goreng', tahubulat: 'tahu bulat', cireng: 'cireng', lumpia: 'lumpia', singkonggoreng: 'singkong goreng', tahuisi: 'tahu isi', batagor: 'batagor', migoreng: 'mi goreng', suwir: 'ayam suwir', rendang: 'rendang', sate: 'sate ayam', satelilit: 'sate lilit', sedaging: 'sate daging', ikanbakar: 'ikan bakar', jagungbakar: 'jagung bakar', ayambakar: 'ayam bakar', ubibakar: 'ubi bakar', sei: 'daging asap', pisangepe: 'pisang gepeng', lontong: 'lontong', lemper: 'lemper', aremarem: 'arem-arem', pepes: 'pepes', nagasari: 'nagasari', nasibakar: 'nasi bakar', otakotak: 'otak-otak', lemang: 'lemang', ketupat: 'ketupat', papeda: 'papeda', pisangijo: 'pisang ijo', serabi: 'serabi', martabak: 'martabak manis', martabaktelur: 'martabak telur', keraktelor: 'kerak telor', siomay: 'siomay', kuecubit: 'kue cubit', rotibakar: 'roti bakar', gudeg: 'gudeg', betutu: 'ayam betutu', klepon: 'klepon', onde: 'onde-onde', kuelapis: 'kue lapis', putuayu: 'putu ayu', dadargulung: 'dadar gulung', getuk: 'getuk', bikaambon: 'bika ambon', cucur: 'kue cucur', bolukukus: 'bolu kukus', tumpeng: 'tumpeng', selada: 'selada', bola: 'bola adonan', bulir: 'bola daging', jagungpipil: 'jagung pipil'
  };
  // Cara menulis langkah, dipisah "/":
  // P bahan n: potong jadi n | M wadah bahan*jumlah ...: masukkan berurutan | A warna: aduk | L bahan takaran: takar dengan gelas (1, 1/2, 1/4, 3/4)
  // R kecil|sedang|besar: atur api | G hasil n: goreng | B hasil n: bakar sambil dibalik | F hasil n: kipas arang | U warna: ulek | D hasil n: bungkus
  // O hasil n: bulatkan | S hasil bahan bahan ...: tusuk sesuai urutan | Z taburan alas: taburi | C warna hasil: tuang adonan ke wajan
  // Sajian: "wadah#warnaKuah: isi isi isi". Setiap masakan selesai dengan menata sajian.
  const DUNIA = [
    { nama: 'Dapur Kampung', ajar: 'Memotong dan memasukkan bahan berurutan', isi: [
      ['Tempe Goreng', 'Tempe dibuat dari kedelai. Asalnya dari Jawa.', 'P tempe 3 / G tempegoreng 3', 'piring: tempegoreng tempegoreng cabai'],
      ['Nasi Telur Ceplok', 'Sarapan sederhana yang mengenyangkan.', 'P timun 4 / G ceplok 2', 'piring: nasi ceplok timun'],
      ['Sayur Bayam', 'Bayam berwarna hijau dan baik untuk tubuh.', 'P jagung 3 / M panci jagung bayam / A #CFE3A0', 'mangkuk#D8E8B0: bayam jagung tomat'],
      ['Tahu Goreng', 'Tahu juga dibuat dari kedelai, sama seperti tempe.', 'P tahu 4 / G tahugoreng 4', 'piring: tahugoreng tahugoreng cabai'],
      ['Sayur Sop', 'Sop hangat enak dimakan saat hujan.', 'P wortel 5 / M panci ayam wortel kentang / A #F2DE9A', 'mangkuk#F4E3A6: wortel kentang ayam'],
      ['Nasi Goreng', 'Nasi goreng terkenal sampai ke luar negeri.', 'P bawang 4 / M wajan bawang telur nasi kecap / A #C98B4E', 'piring: nasigoreng ceplok timun kerupuk'],
      ['Bakwan Sayur', 'Di Bandung, bakwan disebut bala-bala.', 'P kol 4 / M mangkuk tepung kol wortel / A #F0DFA8 / G bakwan 3', 'piring: bakwan bakwan cabai'],
      ['Mi Goreng', 'Mi digoreng dengan sayur dan kecap manis.', 'P sawi 4 / M wajan bawangputih sawi mi kecap / A #D19A4A', 'piring: migoreng sawi ceplok'],
      ['Perkedel Kentang', 'Kentangnya dihaluskan dulu, lalu dibentuk bulat.', 'M mangkuk kentang*2 daunbawang telur / A #EFD27E / O bola 3 / G perkedel 3', 'piring: perkedel perkedel selada'],
      ['Nasi Kuning', 'Nasi kuning sering ada di hari ulang tahun.', 'M panci beras kunyit santan / A #F6C62F / P timun 5', 'daun: nasikuning dadar timun tempegoreng']] },
    { nama: 'Dapur Tepi Sungai', ajar: 'Menakar: satu, setengah, dan seperempat gelas', isi: [
      ['Bubur Ayam', 'Bubur dibuat dari beras dan banyak air.', 'L air 1 / M panci beras air ayam / A #FFF6E0', 'mangkuk#FFF4DC: suwir kerupuk daunbawang'],
      ['Teh Manis Hangat', 'Teh ditanam di gunung yang sejuk.', 'L air 1 / M gelas teh air gula*2 / A #C8742C', 'gelas#C8742C: jeruknipis'],
      ['Soto Ayam', 'Kuah soto ayam kuning karena kunyit.', 'L air 1 / M panci air serai kunyit ayam / A #F3C63E', 'mangkuk#F5CF55: suwir telurrebus tauge'],
      ['Pempek', 'Pempek dari Palembang, dibuat dari ikan dan sagu.', 'L sagu 1/2 / M mangkuk ikan sagu telur / A #F3EAD8 / G pempek 3', 'piring: pempek pempek timun'],
      ['Kolak Pisang', 'Kolak sering dimakan saat berbuka puasa.', 'P pisang 5 / L santan 1/2 / M panci santan gulamerah pisang / A #C98A52', 'mangkuk#D09A62: pisang pisang ubi'],
      ['Pindang Ikan', 'Pindang ikan dari Sumatera Selatan rasanya asam segar.', 'P nanas 3 / L air 1 / M panci air ikan nanas cabai / A #EFA23C', 'mangkuk#F0AA4A: ikan nanas kemangi'],
      ['Bubur Kacang Hijau', 'Kacang hijau direbus sampai lembut.', 'L kacanghijau 1/2 / L santan 1/4 / M panci kacanghijau gulamerah santan / A #A98A4C', 'mangkuk#B79A5E: kacanghijau roti'],
      ['Soto Banjar', 'Soto Banjar dari Kalimantan Selatan harum kayu manis.', 'L air 1 / M panci air kayumanis ayam susu / A #F6E2A8 / P telurrebus 2', 'mangkuk#F7E5B2: ketupat suwir telurrebus perkedel'],
      ['Nasi Uduk', 'Nasi uduk dari Betawi dimasak dengan santan.', 'L santan 1/2 / M panci beras santan serai / A #FFF8E6 / R kecil', 'daun: nasiuduk ayamgoreng timun bawanggoreng'],
      ['Sayur Lodeh', 'Lodeh berisi banyak macam sayuran.', 'P terong 4 / L santan 3/4 / M panci terong kacangpanjang jagung santan / A #F6DFA0', 'mangkuk#F7E4AE: terong kacangpanjang jagung tempe']] },
    { nama: 'Dapur Pantai', ajar: 'Menggoreng dan membalik saat keemasan', isi: [
      ['Pisang Goreng', 'Camilan sore yang manis dan renyah.', 'L tepung 1/2 / M mangkuk tepung gula air / A #F6E3B0 / G pisanggoreng 3', 'piring: pisanggoreng pisanggoreng pisanggoreng'],
      ['Udang Goreng Tepung', 'Udang berubah merah muda saat matang.', 'M mangkuk tepung telur udang*3 / A #F6DDB0 / G udanggoreng 4', 'piring: udanggoreng udanggoreng udanggoreng selada'],
      ['Ikan Goreng', 'Perasan jeruk nipis membuat ikan tidak amis.', 'P jeruknipis 2 / M mangkuk ikan*2 jeruknipis garam / G ikangoreng 2', 'piring: ikangoreng sambal selada'],
      ['Cumi Goreng', 'Cumi dipotong melintang supaya jadi cincin.', 'P cumi 5 / M mangkuk cumi tepung garam / A #F4E2BC / G cumigoreng 5', 'piring: cumigoreng cumigoreng cumigoreng jeruknipis'],
      ['Ayam Goreng Lengkuas', 'Ayam direbus dengan bumbu dulu, baru digoreng.', 'P lengkuas 4 / M panci ayam*2 lengkuas kunyit / A #F0C25A / G ayamgoreng 3', 'piring: nasi ayamgoreng sambal'],
      ['Tahu Bulat', 'Tahu bulat digoreng dadakan. Asalnya dari Tasikmalaya.', 'M mangkuk tahu*3 garam bawangputih / A #FBF0D2 / O bola 4 / G tahubulat 4', 'piring: tahubulat tahubulat tahubulat'],
      ['Cireng', 'Cireng singkatan dari aci digoreng, dari Bandung.', 'L sagu 3/4 / M mangkuk sagu bawangputih daunbawang air / A #FBF6E8 / G cireng 4', 'piring: cireng cireng sambal'],
      ['Lumpia Semarang', 'Isinya rebung, telur, dan udang.', 'P rebung 5 / M wajan telur udang*2 rebung / A #E2B565 / G lumpia 3', 'piring: lumpia lumpia daunbawang'],
      ['Singkong Goreng', 'Singkong adalah akar yang bisa dimakan.', 'P singkong 5 / R besar / G singkonggoreng 5', 'piring: singkonggoreng singkonggoreng sambal'],
      ['Tahu Isi', 'Tahu diisi sayur, lalu dibalut tepung.', 'P wortel 5 / M wajan bawangputih tauge*2 wortel / A #EBC078 / G tahuisi 4', 'piring: tahuisi tahuisi tahuisi cabai']] },
    { nama: 'Dapur Kaki Lima', ajar: 'Mengulek bumbu sampai halus', isi: [
      ['Sambal Terasi', 'Terasi dibuat dari udang kecil.', 'M cobek cabai*3 tomat terasi / U #D9371F', 'piring: sambal timun tempegoreng'],
      ['Gado-gado', 'Sayuran dengan saus kacang, terkenal di Jakarta.', 'M cobek kacang*2 cabai gulamerah / U #B5702F / P tahu 4', 'piring: tauge tahugoreng telurrebus saus'],
      ['Ketoprak', 'Ketoprak khas Jakarta memakai bihun, tahu, dan lontong.', 'M cobek bawangputih kacang*2 kecap / U #9A5B2C / P lontong 4', 'piring: lontong tahugoreng tauge saus'],
      ['Rujak Buah', 'Bumbu rujak rasanya manis, asam, dan pedas.', 'P mangga 4 / P nanas 3 / M cobek gulamerah cabai asam / U #8A4A22', 'daun: mangga nanas bengkuang saus'],
      ['Pecel', 'Pecel terkenal dari Madiun, Jawa Timur.', 'M cobek kacang*2 cabai gulamerah / U #A8642B / M panci bayam tauge kacangpanjang', 'daun: nasi bayam tauge saus'],
      ['Ayam Geprek', 'Ayam goreng digeprek dengan sambal. Terkenal di Yogyakarta.', 'G ayamgoreng 2 / M cobek cabai*3 bawangputih garam / U #DE4A28', 'piring: nasi ayamgoreng sambal timun'],
      ['Rawon', 'Kuah rawon hitam karena kluwek. Asalnya dari Jawa Timur.', 'M cobek kluwek*2 bawang ketumbar / U #3B2A22 / M panci daging*2 bumbu air / A #4A342A', 'mangkuk#4A342A: daging telurrebus tauge'],
      ['Rendang', 'Rendang dari Sumatera Barat dimasak lama sekali.', 'M cobek cabai*2 bawang lengkuas / U #C8421F / M panci santan bumbu daging*2 / A #7A3F22 / R kecil', 'daun: nasi rendang selada'],
      ['Batagor', 'Batagor singkatan dari bakso tahu goreng, dari Bandung.', 'M mangkuk ikan sagu telur / A #F1E2C6 / G batagor 4 / M cobek kacang*2 cabai / U #AE682E', 'piring: batagor batagor saus jeruknipis'],
      ['Opor Ayam', 'Opor dan ketupat biasa dimakan saat Lebaran.', 'M cobek bawang bawangputih ketumbar / U #EBD9A6 / L santan 1 / M panci bumbu ayam*2 santan / A #F6E7B8', 'mangkuk#F6E7B8: ayam ketupat telurrebus bawanggoreng']] },
    { nama: 'Dapur Padang Savana', ajar: 'Menusuk sesuai pola dan mengipas arang', isi: [
      ['Jagung Bakar', 'Jagung diolesi mentega, lalu dibakar.', 'M mangkuk mentega garam / A #F8D65A / B jagungbakar 3', 'daun: jagungbakar jagungbakar'],
      ['Sate Ayam', 'Sate ayam dari Madura memakai saus kacang.', 'P ayam 4 / S sate ayam ayam ayam ayam / F sate 3', 'piring: sate lontong saus'],
      ['Ikan Bakar', 'Ikan bakar banyak dijual di dekat pantai.', 'M cobek cabai bawang kunyit / U #E07A2A / F ikanbakar 2', 'daun: ikanbakar nasi sambal'],
      ['Sate Lilit', 'Sate lilit dari Bali dililitkan di batang serai.', 'M mangkuk ikan kelapa bumbu / A #EFC58A / O bulir 3 / F satelilit 3', 'daun: satelilit nasi sambal'],
      ['Ubi Bakar', 'Ubi bakar terasa manis tanpa ditambah gula.', 'F ubibakar 3', 'daun: ubibakar ubibakar'],
      ['Sate Maranggi', 'Sate daging dari Purwakarta, Jawa Barat.', 'P daging 4 / M mangkuk daging kecap ketumbar / S sedaging daging tomat daging tomat / F sedaging 3', 'piring: sedaging nasi tomat'],
      ['Ayam Taliwang', 'Ayam bakar pedas dari Lombok.', 'M cobek cabai*3 bawangputih terasi / U #CF3A1C / B ayambakar 2 / F ayambakar 2', 'daun: ayambakar nasi sambal'],
      ['Sei Sapi', 'Daging asap dari Nusa Tenggara Timur.', 'P daging 5 / F sei 3 / M cobek cabai*2 jeruknipis garam / U #D9472A', 'piring: sei nasi sambal'],
      ['Jagung Bose', 'Jagung bose dari Nusa Tenggara Timur dimasak dengan santan.', 'L santan 3/4 / M panci jagungpipil kacang santan garam / A #FBEFC4 / R kecil', 'mangkuk#FBEFC4: jagungpipil kacang'],
      ['Pisang Epe', 'Pisang bakar gepeng dari Makassar dengan saus gula merah.', 'B pisangepe 3 / L air 1/4 / M panci gulamerah*2 air / A #8E4B1E', 'piring: pisangepe pisangepe pisangepe gulamerah']] },
    { nama: 'Dapur Hutan', ajar: 'Membungkus dengan daun', isi: [
      ['Lontong', 'Beras dibungkus daun pisang, lalu direbus.', 'L beras 1/2 / D lontong 2 / M panci air lontong*2', 'daun: lontong lontong'],
      ['Lemper', 'Lemper dibuat dari ketan dan berisi ayam suwir.', 'M panci ketan santan / A #FFFBEF / D lemper 3', 'daun: lemper lemper lemper'],
      ['Arem-arem', 'Arem-arem mirip lontong, tetapi ada isinya.', 'P wortel 5 / M wajan ayam wortel kentang / A #E6B25E / D aremarem 2', 'daun: aremarem aremarem cabai'],
      ['Pepes Ikan', 'Pepes ikan dari Sunda dibungkus daun pisang.', 'M cobek kunyit bawang cabai / U #E9A12C / D pepes 2 / F pepes 2', 'piring: pepes nasi kemangi'],
      ['Nagasari', 'Kue lembut berisi pisang.', 'P pisang 4 / M panci tepung santan gula / A #FFF9EA / D nagasari 3', 'daun: nagasari nagasari nagasari'],
      ['Papeda', 'Papeda dari sagu, makanan pokok di Papua dan Maluku.', 'L sagu 1/2 / L air 1 / M mangkuk sagu air / A #EEF0EA', 'mangkuk#F3C547: papeda ikan kemangi'],
      ['Nasi Bakar', 'Nasi dibungkus daun, lalu dibakar sampai harum.', 'M wajan bawang ayam nasi kemangi / A #F0DDAE / D nasibakar 2 / F nasibakar 2', 'piring: nasibakar tempegoreng sambal'],
      ['Otak-otak', 'Otak-otak dibuat dari ikan, lalu dibakar dalam daun.', 'L sagu 1/4 / M mangkuk ikan*2 santan sagu / A #F7EEDC / D otakotak 3 / F otakotak 3', 'piring: otakotak otakotak otakotak saus'],
      ['Lemang', 'Ketan dimasak di dalam bambu yang dilapisi daun.', 'L santan 3/4 / M mangkuk ketan santan garam / D lemang 2 / F lemang 2', 'daun: lemang lemang'],
      ['Ketupat', 'Ketupat dibungkus daun kelapa muda yang dianyam.', 'L beras 3/4 / D ketupat 3 / M panci air ketupat*3 / R kecil', 'daun: ketupat ketupat rendang']] },
    { nama: 'Dapur Negeri Es', ajar: 'Meracik minuman dengan takaran pas', isi: [
      ['Es Teh Manis', 'Teh diberi gula dulu, baru es batu.', 'L teh 3/4 / M gelas teh gula*2 es*3 / A #C8742C', 'gelas#C8742C: es'],
      ['Es Jeruk', 'Jeruk punya banyak vitamin C.', 'P jeruk 2 / M gelas jeruk*3 gula es*2 / A #FFA928', 'gelas#FFA928: es jeruk'],
      ['Es Cendol', 'Cendol hijau, santan putih, dan gula merah.', 'L santan 1/2 / M gelas gulamerah*2 cendol*2 es*2 santan', 'gelas#EBD9B4: cendol es'],
      ['Es Campur', 'Isinya bermacam-macam buah dan agar-agar.', 'P semangka 4 / P alpukat 3 / M mangkuk agar semangka alpukat esserut sirup', 'mangkuk#FF9DB0: semangka alpukat agar esserut'],
      ['Es Pisang Ijo', 'Pisang berbalut kulit hijau, dari Makassar.', 'M mangkuk tepung santan pandan / A #8CCB5E / D pisangijo 2 / L sirup 1/4', 'mangkuk#FFE9DC: pisangijo pisangijo esserut'],
      ['Es Teler', 'Berisi alpukat, kelapa muda, dan nangka.', 'P alpukat 4 / L susu 1/4 / M gelas alpukat kelapamuda nangka susu esserut', 'mangkuk#FFF6E2: alpukat nangka kelapamuda esserut'],
      ['Es Doger', 'Es doger merah muda dari Jawa Barat.', 'L santan 3/4 / M mangkuk santan sirup esserut*2 / A #FF9CB5', 'gelas#FF9CB5: tape roti esserut'],
      ['Jus Alpukat', 'Jus alpukat sering diberi cokelat.', 'P alpukat 4 / L susu 1/2 / M gelas alpukat susu gula es*2 / A #A9CB5C', 'gelas#A9CB5C: cokelat es'],
      ['Wedang Jahe', 'Minuman jahe yang menghangatkan badan.', 'P jahe 4 / L air 1 / M panci air jahe serai gulamerah / A #D08A3A / R sedang', 'gelas#D08A3A: serai'],
      ['Es Buah', 'Buah segar dengan susu dan sirup.', 'P mangga 4 / P semangka 5 / L susu 1/4 / L sirup 1/4 / M mangkuk mangga semangka susu sirup es*2', 'mangkuk#FFC1C8: mangga semangka es kelapamuda']] },
    { nama: 'Dapur Pasar Malam', ajar: 'Menuang adonan dan menaburi', isi: [
      ['Serabi', 'Serabi dari Solo dimasak di wajan tanah liat.', 'L santan 3/4 / M mangkuk tepung santan gula / A #FBF2DA / C #FBEFD0 serabi', 'daun: serabi serabi serabi'],
      ['Martabak Manis', 'Martabak manis disebut juga terang bulan.', 'M mangkuk tepung telur susu / A #F8DE94 / C #F3C665 martabak / Z cokelat martabak', 'piring: martabak martabak'],
      ['Martabak Telur', 'Isinya telur, daging, dan daun bawang.', 'P daunbawang 5 / M mangkuk telur*2 daging daunbawang / A #F2C84E / C #F0C555 martabaktelur', 'piring: martabaktelur martabaktelur timun cabai'],
      ['Kerak Telor', 'Kerak telor dari Betawi, dimasak di atas arang.', 'M wajan ketan telur bawanggoreng / A #EBC25C / F keraktelor 1 / Z kelapa keraktelor', 'daun: keraktelor cabai'],
      ['Siomay', 'Siomay Bandung dimakan dengan saus kacang.', 'M mangkuk ikan sagu telur / A #F5E8D0 / O bola 4 / M cobek kacang*2 cabai / U #B06A30', 'piring: siomay siomay telurrebus saus'],
      ['Kue Cubit', 'Kue kecil yang diambil dengan capitan.', 'L susu 1/2 / M mangkuk tepung telur gula susu / A #F9E08E / C #F6CF6A kuecubit / Z cokelat kuecubit', 'piring: kuecubit kuecubit kuecubit'],
      ['Bakso', 'Bola daging dalam kuah hangat.', 'M mangkuk daging*2 sagu garam / A #C99A86 / O bulir 5 / M panci air bakso*3 daunbawang', 'mangkuk#F0DDB4: bakso bakso mi sawi'],
      ['Mi Ayam', 'Mi dengan ayam kecap dan sawi.', 'P ayam 4 / M wajan bawang ayam kecap / A #9C5E2C / M panci mi*2 sawi', 'mangkuk#EBCB8C: mi suwir sawi bakso'],
      ['Seblak', 'Seblak dari Bandung memakai kerupuk basah dan kencur.', 'M cobek cabai*3 bawang garam / U #E0452A / M wajan bumbu telur kerupuk*2 air / A #F08A4A', 'mangkuk#F08A4A: kerupuk bakso telurrebus sawi'],
      ['Roti Bakar', 'Roti diolesi mentega dan diisi cokelat atau keju.', 'P keju 4 / M wajan mentega roti*2 / B rotibakar 2 / Z cokelat rotibakar', 'piring: rotibakar rotibakar keju']] },
    { nama: 'Dapur Bulan', ajar: 'Mengingat resep', isi: [
      ['Gudeg', 'Gudeg dari Yogyakarta dibuat dari nangka muda.', 'P nangkamuda 4 / M panci nangkamuda gulamerah santan / A #9A5A2E / R kecil', 'daun: nasi gudeg telurrebus ayam'],
      ['Coto Makassar', 'Coto dimakan dengan ketupat. Asalnya dari Makassar.', 'M cobek kacang serai ketumbar / U #A97844 / M panci air daging*2 bumbu / A #A87B4C', 'mangkuk#A87B4C: daging ketupat daunbawang jeruknipis'],
      ['Ayam Rica-rica', 'Rica artinya cabai di Manado.', 'M cobek cabai*3 bawang jahe / U #DB3B1C / M wajan bumbu ayam*2 kemangi / A #D9542A', 'daun: nasi ayam sambal kemangi'],
      ['Bubur Manado', 'Bubur dengan labu, jagung, dan bayam. Disebut juga tinutuan.', 'P labu 4 / L air 1 / M panci beras air labu jagung bayam / A #F7D77A', 'mangkuk#F7D77A: labu jagung bayam sambal'],
      ['Mi Aceh', 'Mi tebal berbumbu dari Aceh.', 'M cobek cabai*2 kunyit bawang / U #CE5A1E / M wajan bumbu udang mi tomat / A #D06A2C', 'piring: migoreng udang timun jeruknipis'],
      ['Ayam Betutu', 'Ayam berbumbu dari Bali, dibungkus daun.', 'M cobek bawang kunyit lengkuas cabai / U #D88A2A / D betutu 2 / R kecil', 'daun: betutu nasi sambal kacangpanjang'],
      ['Karedok', 'Sayuran mentah dengan saus kacang dari Sunda.', 'P timun 5 / P kacangpanjang 4 / M cobek kacang*2 gulamerah cabai / U #B0682C', 'piring: timun kacangpanjang tauge saus'],
      ['Tongseng', 'Tongseng mirip gulai, ditambah kol dan kecap.', 'P kol 4 / P tomat 4 / M wajan bawang daging*2 santan kol kecap / A #C98A45', 'mangkuk#CE9450: daging kol tomat cabai'],
      ['Ikan Kuah Kuning', 'Ikan kuah kuning dari Maluku, teman makan papeda.', 'M cobek kunyit bawang jahe / U #EFB02A / P jeruknipis 2 / M panci bumbu air ikan*2 kemangi / A #F4C23A', 'mangkuk#F4C23A: ikan ikan kemangi cabai'],
      ['Nasi Liwet', 'Nasi gurih dari Solo, dimasak dengan santan.', 'L beras 1/2 / L santan 3/4 / M panci beras santan serai garam / A #FFF7E2 / R kecil / P labu 4', 'daun: nasiuduk suwir telurrebus labu']] },
    { nama: 'Dapur Negeri Kue', ajar: 'Memasak untuk dua teman: bahan dikali dua', isi: [
      ['Klepon', 'Gula merahnya meleleh di dalam mulut.', 'M mangkuk ketan pandan air / A #7CC04E / O bola 4 / Z kelapa klepon', 'daun: klepon klepon klepon'],
      ['Onde-onde', 'Bola ketan berisi kacang hijau dan berbalut wijen.', 'M mangkuk ketan gula air / A #F7E3B4 / O bola 4 / Z wijen onde / G onde 4', 'piring: onde onde onde'],
      ['Kue Lapis', 'Tiap lapis dikukus satu per satu.', 'L santan 3/4 / M mangkuk tepung santan gula sirup / A #FF9EB4 / R sedang / P kuelapis 4', 'piring: kuelapis kuelapis kuelapis'],
      ['Putu Ayu', 'Kue pandan dengan kelapa di atasnya.', 'M mangkuk telur gula tepung pandan / A #98CF60 / R sedang / Z kelapa putuayu', 'piring: putuayu putuayu putuayu'],
      ['Dadar Gulung', 'Kulit hijau berisi kelapa dan gula merah.', 'M mangkuk tepung telur pandan / A #8FCB58 / C #8FCB58 dadargulung / M wajan kelapa gulamerah / A #A5602A', 'piring: dadargulung dadargulung dadargulung'],
      ['Getuk', 'Getuk dibuat dari singkong. Terkenal di Magelang.', 'P singkong 5 / M mangkuk singkong gula mentega / A #FFE9A8 / P getuk 4 / Z kelapa getuk', 'daun: getuk getuk getuk'],
      ['Bika Ambon', 'Namanya bika ambon, tetapi terkenal dari Medan.', 'L santan 1/2 / M mangkuk sagu telur gula santan / A #F6C93A / R kecil / P bikaambon 4', 'piring: bikaambon bikaambon bikaambon'],
      ['Kue Cucur', 'Pinggirnya renyah, tengahnya lembut.', 'L air 3/4 / M mangkuk tepung gulamerah air / A #B0682E / G cucur 4', 'daun: cucur cucur cucur'],
      ['Bolu Kukus', 'Bolu mekar seperti bunga saat dikukus.', 'L susu 1/2 / M mangkuk telur gula tepung susu / A #FFD9E2 / R besar', 'piring: bolukukus bolukukus bolukukus'],
      ['Tumpeng', 'Nasi berbentuk gunung untuk hari istimewa.', 'L santan 1 / M panci beras kunyit santan / A #F6C62F / P timun 5 / G ayamgoreng 3', 'tampah: tumpeng ayamgoreng tempegoreng dadar timun telurrebus']] }
  ];
  const IRIS = new Set(['timun', 'tomat', 'kol', 'terong', 'labu', 'mangga', 'nanas', 'semangka', 'alpukat', 'jeruknipis', 'kacangpanjang', 'jagung', 'ubi', 'pisang', 'daunbawang', 'keju', 'lontong', 'wortel']); // selalu disajikan dalam bentuk irisan
  const JUMLAH_LEVEL = 100, PECAHAN = { 1: [1, '1 gelas', 'satu gelas'], '1/2': [.5, 'setengah gelas', 'setengah gelas'], '1/4': [.25, 'seperempat gelas', 'seperempat gelas'], '3/4': [.75, 'tiga perempat gelas', 'tiga perempat gelas'] };
  const WADAH = { panci: 'panci', wajan: 'wajan', mangkuk: 'mangkuk', cobek: 'cobek', gelas: 'gelas' };
  const mentah = b => BAHAN[b].replace(/ (goreng|bakar)$/, ''); // "tempe goreng" menjadi "tempe"
  const angka = n => ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan'][n];
  // Bahan pengecoh: tidak dipakai di masakan itu
  const PENGECOH = ['tomat', 'pisang', 'cabai', 'wortel', 'semangka', 'keju', 'jagung', 'jeruk', 'cokelat', 'timun', 'kecap', 'nanas'];
  const acakBenih = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const susun = level => {
    const dunia = Math.floor((level - 1) / 10), i = (level - 1) % 10, [nama, fakta, L, sajian] = DUNIA[dunia].isi[i], r = acakBenih(level * 31 + 7), kali = dunia === 9 && i < 9 ? 2 : 1, dipotong = new Set();
    const semua = new Set(L.match(/[a-z]{2,}/g).concat(sajian.match(/[a-z]+/g)));
    const langkah = L.split('/').length && L.split(' / ').map(teks => {
      const [k, ...a] = teks.trim().split(' ');
      if (k === 'P') { dipotong.add(a[0]); return { k, bahan: a[0], n: +a[1], kata: `Potong ${BAHAN[a[0]]} jadi ${a[1]}` }; }
      if (k === 'M') {
        const daftar = a.slice(1).map(x => { const [b, n = 1] = x.split('*'); return { b, resep: +n, n: +n * kali, potong: dipotong.has(b) }; }), jml = [0, 0, 1, 1, 1, 1, 2, 2, 2, 1][dunia];
        const pilihan = PENGECOH.filter(b => !semua.has(b)); const palsu = []; while (palsu.length < jml && daftar.length + palsu.length < 7) palsu.push(pilihan.splice(r() * pilihan.length | 0, 1)[0]);
        return { k, wadah: a[0], daftar, palsu, kali, ingat: dunia === 8, kata: kali > 1 ? 'Untuk 2 teman: semua bahan dikali dua!' : dunia === 8 ? `Ingat urutannya, lalu masukkan ke ${WADAH[a[0]]}` : `Masukkan ke ${WADAH[a[0]]}, urut dari kiri` };
      }
      if (k === 'A') return { k, warna: a[0], kata: 'Aduk memutar sampai rata' };
      if (k === 'L') return { k, bahan: a[0], isi: PECAHAN[a[1]][0], pecahan: a[1], kata: `Takar ${BAHAN[a[0]]}: ${PECAHAN[a[1]][1]}`, longgar: dunia < 2 ? .085 : .065 };
      if (k === 'R') return { k, api: { kecil: 1, sedang: 2, besar: 3 }[a[0]], kata: `Putar ke api ${a[0]}` };
      if (k === 'G' || k === 'B') return { k, bahan: a[0], n: +a[1], kata: k === 'G' ? `Goreng ${mentah(a[0])}. Balik kalau keemasan` : `Bakar ${mentah(a[0])}. Balik kalau matang` };
      if (k === 'F') return { k, bahan: a[0], n: +a[1], kata: `Kipas arangnya sampai ${mentah(a[0])} matang` };
      if (k === 'U') return { k, warna: a[0], kata: 'Ulek bumbunya sampai halus' };
      if (k === 'D') return { k, bahan: a[0], n: +a[1], kata: 'Lipat daunnya untuk membungkus' };
      if (k === 'O') return { k, bahan: a[0], n: +a[1], kata: `Usap memutar sampai jadi ${a[1]} bola` };
      if (k === 'S') return { k, hasil: a[0], daftar: a.slice(1).map(b => ({ b, resep: 1, n: 1, potong: dipotong.has(b) })), kata: 'Tusuk sesuai urutan' };
      if (k === 'Z') return { k, bahan: a[0], alas: a[1], kata: `Taburkan ${BAHAN[a[0]]} sampai rata` };
      if (k === 'C') return { k, warna: a[0], hasil: a[1], kata: 'Tuang adonan sampai garis lingkaran' };
      throw Error('langkah tidak dikenal: ' + teks);
    });
    const [w, isi] = sajian.split(': '), [wadah, kuah] = w.split('#');
    langkah.push({ k: 'T', kata: 'Tata di ' + ({ gelas: 'gelas', mangkuk: 'mangkuk', piring: 'piring', daun: 'daun', tampah: 'tampah' })[wadah] });
    return { level, dunia, nama, fakta, langkah, sajian: { wadah, kuah: kuah && '#' + kuah, isi: isi.split(' ').map(b => ({ b, potong: dipotong.has(b) || IRIS.has(b) })) }, kali };
  };
  const Level = { BAHAN, DUNIA, JUMLAH_LEVEL, susun, angka, masakan: l => DUNIA[Math.floor((l - 1) / 10)].isi[(l - 1) % 10] };
  if (typeof module !== 'undefined') module.exports = Level;
  (typeof self !== 'undefined' ? self : globalThis).Level = Level;
})();
