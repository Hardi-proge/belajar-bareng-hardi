# Warung Kancil

Game 3D untuk anak umur sekitar 5 sampai 9 tahun. Kancil menjaga warung, hewan-hewan datang berbelanja, dan pemain melayani mereka sambil belajar uang rupiah. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-warung/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-warung/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
Baca pesanan di kartu atas, lalu sentuh atau klik barang, uang, atau jawaban di meja. Di laptop, pilihan juga bisa ditekan dengan tombol angka 1 sampai 9. Tekan kartunya untuk mendengar soalnya lagi.

Kalau keliru, muncul petunjuk dan anak boleh mencoba lagi. Bintang: paling banyak 1 kali keliru mendapat 3, sampai 4 kali mendapat 2, selebihnya 1.

Hadiah: 10 level sebuah dunia selesai semua mendapat piala dunia itu, dan 100 level selesai semua mendapat mahkota yang lalu dipakai Kancil.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 100 level
| Level | Dunia | Yang dipelajari |
|---|---|---|
| 1-10 | Warung Kampung | Mengambil barang sesuai jumlah |
| 11-20 | Warung Pantai | Pesanan dua sampai tiga macam |
| 21-30 | Taman Bunga | Mengenal uang rupiah |
| 31-40 | Hutan Pinus | Membayar dengan uang pas |
| 41-50 | Pasar Kota | Menjumlah harga belanja |
| 51-60 | Kebun Senja | Memberi uang kembalian |
| 61-70 | Pasar Malam | Uang receh: 100, 200, dan 500 |
| 71-80 | Bukit Salju | Murah, mahal, dan uangnya cukup |
| 81-90 | Negeri Permen | Belanja banyak, bayar dengan pas |
| 91-100 | Pasar Pelangi | Menjumlah lalu memberi kembalian |

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan tersimpan di browser perangkat itu (localStorage `warung-kemajuan`); level yang ditinggalkan di tengah jalan diulang dari awal.

## Uang di game
Warna tiap pecahan mirip uang rupiah supaya mudah dikenali, tetapi gambarnya gambar Kancil dan bertulisan "uang mainan". Harga barang hanya contoh dan bisa diubah di `js/level.js`.

## Isi folder
- `js/level.js`: barang, harga, dan susunan 100 level (bisa diperiksa dengan Node: `require('./js/level.js').susun(1)`)
- `js/warung.js`: uang, label harga, peti, dan tampah
- `js/benda.js`: model 3D barang (gambarnya di `gambar/barang/`, WebP 208 x 208)
- `js/hadiah.js`: 10 piala dan mahkota (gambarnya di `gambar/hadiah/`, WebP 256 x 256)
- `js/dunia.js`: 10 pemandangan dan bangunan warung
- `js/tokoh.js`: Kancil, Monyet, Gajah, Kura-kura
- `js/bentuk.js`: alat penyusun model
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, dan tampilan

Soal dibacakan hanya bila perangkat punya suara bahasa Indonesia. `window.WARUNG` disediakan untuk pengujian otomatis.

## Lisensi aset
Semua model 3D, gambar, musik, dan efek suara dibuat sendiri lewat kode. Three.js 0.188.0 memakai lisensi MIT, font Grandstander memakai SIL Open Font License 1.1. Teks lisensinya ada di `vendor/`.
