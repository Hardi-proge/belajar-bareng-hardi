# Kebun Pak Tani

Game 3D untuk anak umur sekitar 4 sampai 9 tahun. Pemain membantu Pak Tani menanam, menyiram, dan memanen. Berhitungnya terjadi lewat benda yang dipegang sendiri, bukan lewat soal pilihan ganda. Ada 20 tanaman dan 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-kebun/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-kebun/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
Tiap level berisi 2 sampai 4 kegiatan. Anak menaruh benda sebanyak yang diminta, lalu menekan **Selesai**. Kalau belum pas, bendanya dihitung bersama satu per satu, dan anak bisa membetulkannya. Untuk pertanyaan seperti "Sisanya berapa?", anak memasang angkanya sendiri di papan angka.

| Kegiatan | Yang dilatih |
|---|---|
| Menanam, memetik, menyiapkan pesanan | Membilang dan mengambil sebanyak n |
| Mengurutkan ulat | Urutan angka, naik, turun, dan melompat 2, 5, 10 |
| Kotak telur | Pasangan angka yang jadi 10 |
| Menambah isi peti, timbangan | Penjumlahan dan arti sama dengan |
| Memberi makan hewan | Pengurangan |
| Mengikat per sepuluh | Puluhan dan satuan |
| Menyiram beberapa kali, mengisi keranjang, menanam berbaris | Perkalian sebagai kelompok yang sama banyak |
| Membagi untuk teman | Pembagian sama banyak |

Paling banyak 1 kali keliru mendapat 3 bintang, sampai 4 kali mendapat 2, selebihnya 1. Kalau anak diam sekitar 8 detik, gambar tangan menunjukkan gerakan berikutnya.

- **Kebunku**: 12 petak bebas. Pilih bibit, tanam, siram 3 kali, lalu panen. Setiap 10 hasil panen menjadi satu peti. Hewan bisa diberi makan.
- **Buku kebun**: gambar dan cerita tiap tanaman.
- **Hadiah**: 10 level sebuah dunia selesai semua mendapat piala, dan 100 level selesai semua mendapat caping emas untuk Pak Tani.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 dunia
| Level | Dunia | Belajar | Tanaman |
|---|---|---|---|
| 1-10 | Halaman Rumah | Membilang sampai 5 | Wortel, tomat |
| 11-20 | Bukit Bunga | Membilang sampai 10 | Jagung, stroberi |
| 21-30 | Kebun Pantai | Menambah sampai 10 | Kol, terong |
| 31-40 | Lereng Gunung | Mengurangi sampai 10 | Cabai, labu |
| 41-50 | Ladang Savana | Berhitung sampai 15 | Semangka, kentang |
| 51-60 | Tepi Hutan | Membagi sama banyak | Nanas, timun |
| 61-70 | Kebun Awan | Mengikat puluhan | Bawang merah, bunga matahari |
| 71-80 | Kebun Kunang | Tambah dan kurang sampai 20 | Jamur, lobak |
| 81-90 | Sawah Hijau | Baris dan perkalian | Padi, buah naga |
| 91-100 | Kebun Pelangi | Tantangan untuk ahli hitung | Ubi ungu, melon |

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan dan isi Kebunku tersimpan di browser perangkat itu (localStorage `kebun-kemajuan`).

## Isi folder
- `js/level.js`: data tanaman dan isi 100 level. Satu kata pendek untuk satu kegiatan, misalnya `p5/7` berarti petik 5 dari 7; artinya ditulis di atas daftar `RENCANA`
- `js/kegiatan.js`: 13 kegiatan
- `js/tanaman.js`: model 20 tanaman dan hasil panennya
- `js/benda.js`: petak, peti, timbangan, gembor, ulat, dan angka
- `js/tokoh.js`: Pak Tani dan 10 teman hewan
- `js/dunia.js`: pemandangan 10 dunia
- `js/hadiah.js`: 10 piala dan caping emas
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, papan angka, Kebunku, kendali, dan tampilan
- `js/bentuk.js`, `js/alat.js`: alat penyusun model
- `gambar/`: gambar hasil panen dan piala, diambil dari model 3D yang sama

Untuk pengujian, `window.KEBUN` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `cara()` (gerakan benar berikutnya), `bukaKebun()`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
