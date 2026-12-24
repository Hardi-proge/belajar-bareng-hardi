# Taman Roller Coaster

Game 3D untuk anak umur sekitar 4 sampai 9 tahun. Pemain menyusun rel roller coaster sendiri, naik keretanya bersama Kancil dan teman-temannya, lalu membuka wahana baru untuk tamannya. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-coaster/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-coaster/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
1. Pilih potongan rel di bawah layar. Bisa juga menyentuh panah di ujung rel, atau menarik jari dari ujung rel untuk menggambar jalurnya. Biru berarti kiri, oranye berarti kanan.
2. Tekan **Sambung ke stasiun** kapan saja. Sisa relnya dipasang otomatis.
3. Tekan **Naik kereta!** Ada tiga kamera: belakang kereta, kursi depan, dan dari jauh. Sentuh layar supaya semua penumpang angkat tangan.

Rel selalu bisa pulang ke stasiun: potongan yang membuat jalan buntu tidak bisa dipasang, dan alasannya disebutkan. Putaran dan Puntir perlu kereta yang kencang, jadi anak harus naik dulu lalu turun, atau memakai Turbo.

Kalau anak diam beberapa saat, gambar tangan menunjukkan langkah berikutnya. Seret layar untuk memutar pandangan, cubit untuk mendekat.

Empat jenis level: ikuti rel contoh, lewati 3 bintang, sambung rel yang putus, dan capai target. Tinggi dihitung dari gelang warna di tiang.

- **Tamanku**: lahan luas dengan 12 potongan rel, 6 warna, dan 10 tempat. Relnya tersimpan. Wahana yang sudah terbuka bisa dinaiki.
- **Wahana dan kereta**: 10 wahana dan 7 kereta tambahan terbuka menurut banyaknya level yang selesai. Yang pertama terbuka setelah 1 level. 100 level selesai semua mendapat kereta emas dan mahkota untuk Kancil.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 dunia
| Level | Dunia | Rel baru |
|---|---|---|
| 1-10 | Kampung Hijau | Lurus, belok, naik, turun |
| 11-20 | Kebun Sakura | Ombak |
| 21-30 | Pantai Ceria | Cipratan air |
| 31-40 | Kota Ramai | Putaran |
| 41-50 | Gurun Kaktus | Terjun |
| 51-60 | Hutan Ajaib | Gua, dan lebih banyak rintangan |
| 61-70 | Negeri Salju | Turbo |
| 71-80 | Taman Lampion | Puntir |
| 81-90 | Pangkalan Bulan | Rel sampai tingkat 5 |
| 91-100 | Negeri Permen | Semua digabung |

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan tersimpan di browser perangkat itu (localStorage `coaster-kemajuan`, dan `coaster-taman` untuk Tamanku).

## Isi folder
- `js/rel.js`: aturan menyusun rel dan mencari jalan pulang, tanpa 3D
- `js/level.js`: 10 dunia, 100 level, dan urutan hadiah. Cara menulis level dijelaskan di berkas itu
- `js/lintasan.js`: bentuk 3D rel, stasiun, dan laju kereta
- `js/kereta.js`, `js/wahana.js`: 8 kereta dan 10 wahana
- `js/dunia.js`: pemandangan 10 dunia
- `js/tokoh.js`, `js/hadiah.js`: Kancil, 9 temannya, dan mahkota
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, kamera, dan tampilan
- `js/bentuk.js`, `js/alat.js`: alat penyusun model

Untuk pengujian, `window.COASTER` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `pasang(rel)`, `langkahBenar()`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
