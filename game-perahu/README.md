# Perahu Huruf

Game 3D untuk anak umur sekitar 4 sampai 8 tahun. Kancil mengemudikan perahu, mengambil huruf yang mengapung di laut, dan menyusunnya menjadi kata. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-perahu/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-perahu/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
| | Laptop | HP dan tablet |
|---|---|---|
| Belok | tahan panah kiri atau kanan, atau A dan D | tahan tombol panah, atau geser jari |
| Lonceng | spasi | tombol lonceng |

1. Lihat gambar dan kotak huruf di atas layar. Tekan kartunya untuk mendengar soalnya lagi.
2. Arahkan perahu ke huruf berikutnya. Huruf yang benar naik ke rakit di belakang perahu. Kalau keliru, pilihannya datang lagi beserta contohnya.
3. Di pulau tujuan, katanya dibaca dan bendanya muncul.

Bonus: tiga bintang di setiap level. Kata yang sudah dieja masuk ke Album kata.

Hadiah: 10 level sebuah dunia selesai semua mendapat piala dunia itu, dan 100 level selesai semua mendapat mahkota yang lalu dipakai Kancil. Semuanya tersimpan di Lemari piala.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 100 level
| Level | Dunia | Yang dipelajari |
|---|---|---|
| 1-10 | Teluk Pagi | Huruf A, I, U, E, O |
| 11-20 | Pantai Payung | Huruf pertama sebuah kata |
| 21-30 | Taman Teratai | Suku kata, seperti bo-la |
| 31-40 | Pulau Pinus | Mengeja kata 4 huruf |
| 41-50 | Kampung Nelayan | Mengeja kata 5 sampai 6 huruf |
| 51-60 | Laut Senja | Bunyi NG dan NY |
| 61-70 | Malam Bintang | Kata dengan tiga suku kata |
| 71-80 | Laut Es | Huruf yang hilang |
| 81-90 | Laut Permen | Membaca huruf kecil |
| 91-100 | Laut Pelangi | Menyusun kalimat pendek |

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan tersimpan di browser perangkat itu (localStorage `perahu-kemajuan`); level yang ditinggalkan di tengah jalan diulang dari awal.

## Menambah kata
1. Tambahkan kata dan pemenggalan suku katanya di `js/kata.js`, lalu masukkan ke salah satu daftar kata.
2. Buat modelnya dengan nama yang sama di `js/benda.js`.
3. Simpan gambarnya di `gambar/kata/` (WebP 208 x 208, latar tembus pandang).

## Isi folder
- `js/kata.js`: kata, kalimat, dan susunan 100 level
- `js/bentuk.js`: alat penyusun model
- `js/benda.js`: model 3D untuk setiap kata
- `js/hadiah.js`: 10 piala dan mahkota (gambarnya di `gambar/hadiah/`, WebP 256 x 256)
- `js/perahu.js`: perahu, rakit, balok huruf, huruf mengapung
- `js/dunia.js`: 10 pemandangan laut dan pulau tujuan
- `js/tokoh.js`: Kancil, Monyet, Gajah, Kura-kura
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, dan tampilan

Kata dibacakan hanya bila perangkat punya suara bahasa Indonesia. `window.PERAHU` disediakan untuk pengujian otomatis.

## Lisensi aset
Semua model 3D, gambar, musik, dan efek suara dibuat sendiri lewat kode. Three.js 0.188.0 memakai lisensi MIT, font Grandstander memakai SIL Open Font License 1.1. Teks lisensinya ada di `vendor/`.
