# Robot Penjelajah

Game 3D untuk anak umur sekitar 5 sampai 10 tahun. Pemain menyusun perintah supaya robot sampai ke peti harta, sambil belajar berpikir runtut dan dasar coding. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-robot/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-robot/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
Tekan perintah di kanan untuk menyusunnya di bawah, lalu tekan tombol hijau. Perintah yang sudah disusun bisa ditekan untuk dicabut dan diganti. Tombol lampu membetulkan satu langkah.

Di laptop: panah atas, kiri, dan kanan untuk maju dan belok, Spasi untuk lompat, J jurus, B dan O perintah warna, Backspace menghapus, Enter menjalankan.

Kalau belum sampai, robot kembali ke awal dan susunannya tidak hilang. Bintang: paling banyak 1 kali keliru atau minta petunjuk mendapat 3, sampai 4 kali mendapat 2, selebihnya 1.

Hadiah: 10 level sebuah dunia selesai semua mendapat piala dunia itu, dan 100 level selesai semua mendapat mahkota yang lalu dipakai robot.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 100 level
Tiap level berisi dua papan.

| Level | Dunia | Yang dipelajari |
|---|---|---|
| 1-10 | Taman Robot | Menyusun langkah berurutan |
| 11-20 | Gurun Pasir | Belok kiri dan belok kanan |
| 21-30 | Lembah Batu | Melompati batu dan lubang |
| 31-40 | Hutan Kristal | Merencanakan jalan sambil mengambil baterai |
| 41-50 | Kota Bengkel | Mencari dan memperbaiki yang salah (debugging) |
| 51-60 | Ladang Kincir | Mengulang beberapa kali (loop) |
| 61-70 | Kota Malam | Mengulang pola sampai ke harta |
| 71-80 | Kutub Es | Membuat jurus sendiri (fungsi) |
| 81-90 | Pulau Warna | Kalau begini, lakukan begitu (syarat) |
| 91-100 | Planet Merah | Gabungan semuanya |

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan tersimpan di browser perangkat itu (localStorage `robot-kemajuan`); level yang ditinggalkan di tengah jalan diulang dari awal.

## Isi folder
- `js/level.js`: aturan jalan robot, pencari jawaban, dan susunan 100 level (bisa diperiksa dengan Node: `require('./js/level.js').susun(1)`)
- `js/robot.js`: robot, papan, baterai, dan peti harta
- `js/hadiah.js`: 10 piala dan mahkota (gambarnya di `gambar/hadiah/`, WebP 256 x 256)
- `js/dunia.js`: 10 pemandangan
- `js/tokoh.js`: Kancil, Monyet, Gajah, Kura-kura
- `js/bentuk.js`: alat penyusun model
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, dan tampilan

Pesan dibacakan hanya bila perangkat punya suara bahasa Indonesia. `window.ROBOT` disediakan untuk pengujian otomatis.

## Lisensi aset
Semua model 3D, gambar, musik, dan efek suara dibuat sendiri lewat kode. Three.js 0.188.0 memakai lisensi MIT, font Grandstander memakai SIL Open Font License 1.1. Teks lisensinya ada di `vendor/`.
