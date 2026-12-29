# Dokter Hewan Cilik

Game 3D untuk anak umur sekitar 4 sampai 9 tahun. Kancil menjadi dokter hewan dengan mobil klinik keliling. Pemain memeriksa, mengobati, memberi makan, dan merawat hewan sampai sehat. Ada 20 hewan dan 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-dokter/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-dokter/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
Tiap hewan datang 5 kali (5 level):
1. **Periksa pertama**: cuci tangan, mengenal bagian tubuh, mendengar dan menghitung detak jantung, lalu memilih makanan yang cocok.
2. **Luka** atau **kaki atau sayap sakit**: mencabut duri, atau mencari tulang retak dengan rontgen dan menyambungnya, lalu membalut.
3. **Demam** atau **batuk pilek**: mengukur suhu, menakar obat sampai garis yang diminta, mengompres, dan menidurkan.
4. **Bersih-bersih** atau **kutu nakal**: memandikan atau menyikat bulu, menyikat gigi, mencari kutu atau kuman dengan kaca pembesar.
5. **Sembuh**: vaksin, olahraga bola, lalu memilih hadiah topi atau pita. Hewannya pindah ke Tamanku.

Kalau anak diam sekitar 8 detik, gambar tangan menunjukkan gerakannya. Paling banyak 1 kali keliru mendapat 3 bintang, sampai 4 kali mendapat 2, selebihnya 1.

- **Tamanku**: semua hewan yang sudah sembuh berjalan-jalan di sini. Ketuk hewannya untuk mendengar ceritanya, ketuk tanah untuk memberi makan, geser untuk memutar pandangan.
- **Buku hewan**: makanan dan cerita tiap hewan.
- **Hadiah**: 10 level sebuah dunia selesai semua mendapat piala, dan 100 level selesai semua mendapat mahkota untuk Kancil.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 dunia
| Level | Dunia | Hewan |
|---|---|---|
| 1-10 | Halaman Rumah | Kucing, Kelinci |
| 11-20 | Peternakan | Sapi, Ayam |
| 21-30 | Sawah | Kerbau, Bebek |
| 31-40 | Hutan Hujan | Orangutan, Gajah |
| 41-50 | Pantai | Penyu, Komodo |
| 51-60 | Padang Rumput | Jerapah, Zebra |
| 61-70 | Negeri Es | Penguin, Beruang kutub |
| 71-80 | Hutan Malam | Burung hantu, Harimau |
| 81-90 | Hutan Bambu | Panda, Badak Jawa |
| 91-100 | Negeri Pelangi | Singa, Merak |

Makin jauh, langkahnya makin banyak, garis obat dan kepingan tulang bertambah, dan pilihan makanannya makin mengecoh. Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan dan hiasan hewan tersimpan di browser perangkat itu (localStorage `dokter-kemajuan`).

## Isi folder
- `js/level.js`: data dan cerita 20 hewan, tips sehat, dan isi 100 level
- `js/hewan.js`: model 3D hewan, hiasannya, dan kerangka untuk rontgen
- `js/benda.js`: makanan, alat dokter, dan mobil klinik
- `js/kegiatan.js`: 18 kegiatan
- `js/dunia.js`: pemandangan 10 dunia
- `js/tokoh.js`: Dokter Kancil
- `js/hadiah.js`: 10 piala dan mahkota
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, Tamanku, kendali, dan tampilan
- `js/bentuk.js`, `js/alat.js`: alat penyusun model
- `gambar/`: gambar hewan, makanan, dan piala, diambil dari model 3D yang sama

## Sumber fakta
Makanan dan cerita hewan dicocokkan pada 29 Desember 2026 dengan situs dokter hewan, kebun binatang, dan lembaga satwa: cats.com, vcahospitals.com, rspca.org.uk, wsu.edu, vetmed.tamu.edu, a-z-animals.com, iowadnr.gov, wwf.org.uk, nationalzoo.si.edu, ifaw.org, fisheries.noaa.gov, ocean.si.edu, discoverwildlife.com, nationalgeographic.com, seaworld.org, audubon.org, dan animals.sandiegozoo.org. Lama mencuci tangan 20 detik dari cdc.gov.

Pengobatan di game ini disederhanakan untuk anak dan bukan petunjuk merawat hewan sungguhan. Bentuk dan warna hewannya dibuat lucu, bukan tiruan ilmiah. Badak Jawa di game ini jantan, karena badak Jawa betina umumnya tidak bercula.

Untuk pengujian, `window.DOKTER` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `cara()` (gerakan benar berikutnya), `bukaTaman()`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
