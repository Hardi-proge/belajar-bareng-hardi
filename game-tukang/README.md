# Tukang Bangun Cilik

Game 3D untuk anak umur sekitar 4 sampai 9 tahun. Kancil menjadi tukang bangunan. Pemain menyeret balok ke tempatnya sampai jadi rumah, jembatan, kendaraan, atau istana, sambil mengenal 16 bentuk. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-tukang/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-tukang/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
1. Tiap level kelima dibuka dengan merobohkan bangunan lama: tarik bola ke kiri, lalu lepaskan.
2. Seret balok ke tempat yang bentuknya sama. Bangunan disusun dari bawah. Nama bentuknya disebut saat balok diambil.
3. Setelah jadi, tekan tombolnya untuk menguji: mobil menyeberangi jembatan, roket meluncur, atau penghuni rumah datang.

Kalau anak diam sekitar 8 detik, gambar tangan menunjukkan satu langkah berikutnya. Bintang: paling banyak 1 kali keliru mendapat 3, sampai 5 kali mendapat 2, selebihnya 1. Meletakkan balok di tempat kosong tidak dihitung keliru.

- **Kotaku**: tiap bangunan yang selesai berdiri di satu kota yang bisa dijelajahi.
- **Bangun bebas**: susun balok sesuka hati dengan 12 bentuk dan 10 warna, lalu robohkan. Bangunannya tersimpan.
- **Buku bentuk**: 16 bentuk dengan ciri dan contohnya.
- **Hadiah**: 10 level sebuah dunia selesai semua mendapat piala, dan 100 level selesai semua mendapat mahkota untuk Kancil.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 dunia
| Level | Dunia | Yang dilatih |
|---|---|---|
| 1-10 | Kampung Hijau | Mencocokkan bentuk |
| 11-20 | Tepi Sungai | Tinggi, rendah, panjang, pendek |
| 21-30 | Pantai Ceria | Memutar balok |
| 31-40 | Kota Ramai | Bangunan bertingkat |
| 41-50 | Gurun Kaktus | Menebak dari bayangan |
| 51-60 | Hutan Ajaib | Memilih yang benar (ada balok yang tidak dipakai) |
| 61-70 | Negeri Salju | Kiri dan kanan yang sama |
| 71-80 | Taman Lampion | Tabung, kerucut, dan bola |
| 81-90 | Pangkalan Bulan | Membangun dari contoh |
| 91-100 | Negeri Permen | Tantangan campuran |

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan tersimpan di browser perangkat itu (localStorage `tukang-kemajuan`, dan `tukang-bebas` untuk bangun bebas).

## Isi folder
- `js/level.js`: 16 bentuk dan 100 bangunan. Bangunan ditulis sebagai baris dari bawah ke atas, misalnya `2:2Bp 2Bo / 2:st4.8K`; cara menulisnya dijelaskan di berkas itu
- `js/balok.js`: bentuk 3D balok, bahan, dan tempat kosong
- `js/dunia.js`: pemandangan 10 dunia
- `js/kota.js`: Kotaku
- `js/alatberat.js`: mobil dan derek
- `js/tokoh.js`: Kancil dan 9 temannya
- `js/hadiah.js`: 10 piala dan mahkota
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, dan tampilan
- `js/bentuk.js`, `js/alat.js`: alat penyusun model

Untuk pengujian, `window.TUKANG` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `langkahBenar()`, `jalankan()`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
