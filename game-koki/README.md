# Koki Cilik

Game 3D untuk anak umur sekitar 4 sampai 9 tahun. Kancil menjadi koki. Pemain memotong, mengulek, mengaduk, dan menggoreng masakan Indonesia untuk teman hewan, sambil belajar urutan dan takaran. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-koki/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-koki/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
1. Teman hewan datang dan memesan satu masakan.
2. Ikuti langkah di kartu. Tiap langkah dikerjakan dengan jari: menggeser pisau, menyeret bahan, memutar sendok, menahan teko, dan seterusnya.
3. Tata masakannya di piring, lalu tekan Sajikan.

Kalau anak diam sekitar 8 detik, gambar tangan menunjukkan gerakannya. Bintang: paling banyak 1 kali keliru mendapat 3, sampai 4 kali mendapat 2, selebihnya 1.

- **Masak bebas**: campur 32 bahan sesuka hati, lalu lihat reaksi temannya (enak, pedas, asam, asin, atau aneh).
- **Buku resep**: masakan yang sudah jadi, dengan gambar dan ceritanya.
- **Hadiah**: 10 level sebuah dunia selesai semua mendapat piala, dan 100 level selesai semua mendapat mahkota untuk Kancil.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 dunia
| Level | Dunia | Yang dilatih |
|---|---|---|
| 1-10 | Dapur Kampung | Memotong dan memasukkan bahan berurutan |
| 11-20 | Dapur Tepi Sungai | Menakar satu, setengah, dan seperempat gelas |
| 21-30 | Dapur Pantai | Menggoreng dan membalik saat keemasan |
| 31-40 | Dapur Kaki Lima | Mengulek bumbu |
| 41-50 | Dapur Padang Savana | Menusuk sesuai pola dan mengipas arang |
| 51-60 | Dapur Hutan | Membungkus dengan daun |
| 61-70 | Dapur Negeri Es | Meracik minuman |
| 71-80 | Dapur Pasar Malam | Menuang adonan dan menaburi |
| 81-90 | Dapur Bulan | Mengingat resep |
| 91-100 | Dapur Negeri Kue | Memasak untuk dua teman: bahan dikali dua |

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan tersimpan di browser perangkat itu (localStorage `koki-kemajuan`).

## Isi folder
- `js/level.js`: nama bahan dan 100 resep. Resep ditulis sebagai baris singkat; cara menulisnya dijelaskan di berkas itu
- `js/makanan.js`: model 3D bahan dan masakan, termasuk cara memotongnya
- `js/dapur.js`: meja, panci, wajan, pisau, dan piring saji
- `js/kegiatan.js`: 13 kegiatan memasak, menata piring, dan masak bebas
- `js/dunia.js`: pemandangan 10 dunia
- `js/tokoh.js`: Kancil dan teman-temannya
- `js/hadiah.js`: 10 piala dan mahkota
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, dan tampilan
- `js/bentuk.js`, `js/alat.js`: alat penyusun model
- `gambar/`: gambar bahan, masakan, dan piala, diambil dari model 3D yang sama

Untuk pengujian, `window.KOKI` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `mulaiMasak()`, `cara()` (gerakan benar berikutnya), `sajikan()`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
