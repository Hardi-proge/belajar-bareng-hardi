# Roket Tata Surya

Game 3D untuk anak umur sekitar 5 sampai 10 tahun. Kancil menjadi pilot roket: pemain menyetir roket sambil mengambil bintang, lalu memilih planet yang ditanyakan dan terbang mengitarinya. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-roket/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-roket/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
- **Terbang:** geser jari, gerakkan mouse, atau tekan tombol panah. Bintang kecil bernilai 1, gerbang bernilai 5. Menabrak batu hanya membuat roket melambat sebentar.
- **Memilih:** sentuh atau klik planetnya. Di laptop, pilihan juga bisa ditekan dengan angka 1 sampai 4. Tekan kartu di atas untuk mendengar kalimatnya lagi, kalau perangkat punya suara bahasa Indonesia.
- **Setelah benar:** roket mengitari planet dan muncul satu fakta pendek, lalu tekan "Terbang lagi".

Kalau keliru, muncul nama planet yang disentuh dan sebuah petunjuk, lalu anak boleh mencoba lagi. Bintang level: paling banyak 1 kali keliru mendapat 3, sampai 4 kali mendapat 2, selebihnya 1.

Hadiah: 10 level sebuah dunia selesai semua mendapat piala dunia itu, dan 100 level selesai semua mendapat mahkota yang lalu dipakai Kancil. Bintang kecil membuka lima warna roket di garasi (100, 300, 600, 1000, dan 1500 bintang).

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 dunia
Bumi, Bulan, Matahari, Merkurius, Venus, Mars, Jupiter, Saturnus, Uranus, Neptunus. Pluto, komet, dan asteroid muncul sebagai tambahan.

Urutan level di tiap dunia: kenalan, mengenali dari rupanya, teka-teki, besar dan kecil, planet yang hilang dari barisan, kelompok planet, teka-teki kedua, mengurutkan, campuran, lalu ujian.

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan tersimpan di browser perangkat itu (localStorage `roket-kemajuan`); level yang ditinggalkan di tengah jalan diulang dari awal.

## Yang disederhanakan
- Besar planet di level "besar dan kecil" urutannya benar, tetapi selisihnya diperkecil. Di level lain semua planet dibuat hampir sama besar supaya mudah disentuh.
- Jarak antarplanet tidak sesuai kenyataan.
- Warna Neptunus dibuat lebih tua daripada aslinya supaya mudah dibedakan dari Uranus.

## Sumber fakta
- Urutan dan ukuran planet: https://science.nasa.gov/solar-system/planets/
- Merkurius: https://science.nasa.gov/mercury/facts/ , Venus: https://science.nasa.gov/venus/venus-facts/ , Mars: https://science.nasa.gov/mars/facts/ , Jupiter: https://science.nasa.gov/jupiter/jupiter-facts/ , Saturnus: https://science.nasa.gov/saturn/facts/ , Uranus: https://science.nasa.gov/uranus/facts/ dan https://spaceplace.nasa.gov/coloring-pages/sp/Uranus.pdf , Neptunus: https://science.nasa.gov/neptune/neptune-facts/ , Pluto: https://science.nasa.gov/dwarf-planets/pluto/facts/
- Komet: https://spaceplace.nasa.gov/comets/en/ , asteroid: https://spaceplace.nasa.gov/asteroid/en/ dan https://science.nasa.gov/solar-system/asteroids/facts/
- Bintang kejora: https://www.haibunda.com/parenting/20221101123447-61-288634/6-hal-menarik-tentang-planet-venus-si-bintang-kejora-si-kecil-perlu-tahu

## Isi folder
- `js/level.js`: isi pelajaran dan susunan 100 level (bisa diperiksa dengan Node: `require('./js/level.js').susun(1)`)
- `js/tekstur.js`: gambar permukaan 13 benda langit dan kabut angkasa, sebagai teks supaya game tetap jalan saat dibuka dari berkas
- `js/planet.js`: model planet, cincin, pijar, dan ekor komet
- `js/roket.js`: roket dan enam pilihan warnanya
- `js/angkasa.js`: langit, bintang, batu, dan teman dalam gelembung
- `js/hadiah.js`: 10 piala dan mahkota
- `js/tokoh.js`, `js/bentuk.js`, `js/alat.js`: tokoh dan alat penyusun model
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, dan tampilan
- `gambar/`: gambar buku, piala, dan roket (WebP)

Untuk pengujian, `window.ROKET` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `tekan(pilihan)`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Bentuk benua di Bumi disederhanakan dari Natural Earth (domain publik). Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
