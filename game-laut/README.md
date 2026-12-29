# Penyelam Laut Nusantara

Game 3D untuk anak umur sekitar 4 sampai 9 tahun. Kancil naik kapal selam menjelajahi 10 perairan Indonesia. Pemain menemukan hewan laut, membersihkan sampah, menolong hewan yang terjerat, mencari harta karun, menanam karang, lalu menghias taman lautnya sendiri. Ada 20 hewan dan 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-laut/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-laut/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
Kapal selam mengikuti jari. Di laptop bisa juga memakai mouse atau tombol panah. Tiap hewan punya 5 level:
1. **Cari hewan**: menyelam, menemukan dan memotret hewannya, lalu menebak yang mana hewan itu.
2. **Bersihkan laut**: mengambil sampah, lalu memilahnya ke tong plastik, logam, dan kaca.
3. **Tolong hewan**: memotong jaring, lalu memberi makanan yang cocok sesuai jumlahnya. Di level jauh juga menebak siapa yang suka makanan itu.
4. **Harta karun**: menyelam di laut gelap, mengumpulkan koin, lalu membuka peti dengan mengurutkan, menghitung, atau melanjutkan pola. Isinya satu hiasan taman.
5. **Kebun karang**: mengantar hewan-hewan kecil pulang, lalu menanam karang. Hewannya kemudian tinggal di taman.

Kalau anak diam sekitar 8 detik, gambar tangan menunjukkan gerakannya. Paling banyak 1 kali keliru mendapat 3 bintang, sampai 4 kali mendapat 2, selebihnya 1.

- **Tamanku**: memasang karang dan hiasan dengan bebas. Seret untuk memindahkan, seret ke rak untuk menyimpan. Ketuk hewan untuk mendengar ceritanya, ketuk air untuk memberi makan.
- **Buku hewan**: nama, tempat, ukuran, dan cerita tiap hewan yang sudah ditemukan.
- **Hadiah**: 10 level sebuah perairan selesai semua mendapat piala, dan 100 level selesai semua mendapat mahkota untuk Kancil.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 perairan
| Level | Perairan | Hewan |
|---|---|---|
| 1-10 | Laut Pulau Weh | Ikan badut, Gurita |
| 11-20 | Kepulauan Seribu | Penyu sisik, Kuda laut |
| 21-30 | Karimunjawa | Ikan kakatua, Sotong |
| 31-40 | Nusa Penida | Pari manta, Ikan mola |
| 41-50 | Gili Trawangan | Penyu hijau, Ikan buntal |
| 51-60 | Laut Komodo | Lumba-lumba, Lepu ayam |
| 61-70 | Kepulauan Derawan | Ubur-ubur bintik, Hiu paus |
| 71-80 | Laut Bunaken | Ikan raja laut, Ikan napoleon |
| 81-90 | Laut Banda | Hiu martil, Paus biru |
| 91-100 | Raja Ampat | Hiu berjalan, Dugong |

Level terbuka satu per satu. Level pertama tiap perairan selalu terbuka. Kemajuan dan isi taman tersimpan di browser perangkat itu (localStorage `laut-kemajuan`).

## Isi folder
- `js/level.js`: data dan cerita 20 hewan, dan isi 100 level
- `js/hewan.js`: model 3D 20 hewan
- `js/benda.js`: kapal selam, sampah, makanan, karang, peti, dan 20 hiasan
- `js/kegiatan.js`: semua kegiatan dan taman laut
- `js/dunia.js`: pemandangan 10 perairan
- `js/tokoh.js`: Kancil
- `js/hadiah.js`: 10 piala dan mahkota
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, dan tampilan
- `js/bentuk.js`, `js/alat.js`: alat penyusun model
- `gambar/`: gambar hewan, makanan, hiasan, dan piala, diambil dari model 3D yang sama

## Sumber fakta
Bentuk, warna, dan perbandingan besar hewan dibuat lucu, bukan tiruan ilmiah. Ukuran dan ceritanya dicocokkan dengan artikel Wikipedia bahasa Inggris tiap hewan, dan untuk beberapa hewan dengan:
- Ikan badut: [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/amphiprion-ocellaris)
- Ubur-ubur Kakaban: [Mongabay Indonesia](https://mongabay.co.id/2021/08/03/foto-mengenal-ubur-ubur-bintik-tak-menyengat-dari-laguna-pulau-kakaban/amp/)
- Ikan mola di Nusa Penida: [Blue Corner Conservation](https://bluecornerconservation.org/mola-mola-ocean-sunfish)
- Paus biru: [NOAA Fisheries](https://www.fisheries.noaa.gov/species/blue-whale)
- Hiu berjalan: [Sharks and Rays](https://sharksandrays.com/raja-ampat-epaulette-shark/). Makanan jenis Raja Ampat ini belum diketahui pasti; kepiting di dalam game mengikuti kerabat dekatnya.

Untuk pengujian, `window.LAUT` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `cara()` (gerakan benar berikutnya), `bukaTaman()`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
