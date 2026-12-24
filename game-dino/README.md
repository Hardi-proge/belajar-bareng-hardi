# Pulau Dino

Game 3D untuk anak umur sekitar 4 sampai 9 tahun. Kancil menjadi penjelajah. Pemain menggali fosil, menyusun tulangnya, menetaskan telur, lalu merawat dino sampai besar dan tinggal di pulaunya. Ada 20 dino dan 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-dino/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-dino/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
Tiap dino punya 5 level:
1. **Gali fosil**: sapu pasir dengan jari, ketuk batu, dan temukan semua tulang. Tiga bintang laut yang tersembunyi menjadi bintangnya.
2. **Susun tulang**: seret tiap tulang ke bayangannya sampai kerangkanya utuh.
3. **Tetaskan telur**: cari telur yang sama, pilih warna dino, hangatkan, ketuk sampai menetas, lalu beri nama.
4. **Rawat bayi dino** dan 5. **rawat sampai besar**: memberi makan sesuai jumlah, memandikan, main bola, petak umpet, mencabut duri, dan menidurkan. Dinonya tumbuh setelah tiap kegiatan.

Kalau anak diam sekitar 8 detik, gambar tangan menunjukkan gerakannya. Selain level menggali: paling banyak 1 kali keliru mendapat 3 bintang, sampai 4 kali mendapat 2, selebihnya 1.

- **Pulauku**: semua dino yang sudah besar berjalan-jalan di sini. Ketuk dinonya, ketuk tanah untuk memberi makan, geser untuk memutar pandangan.
- **Buku dino**: nama, cara membaca, ukuran, dan cerita tiap dino.
- **Hadiah**: 10 level sebuah dunia selesai semua mendapat piala, dan 100 level selesai semua mendapat mahkota untuk Kancil.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 dunia
| Level | Dunia | Dino |
|---|---|---|
| 1-10 | Lembah Pakis | Triceratops, Stegosaurus |
| 11-20 | Bukit Bunga | Brachiosaurus, Parasaurolophus |
| 21-30 | Pantai Karang | Tyrannosaurus, Ankylosaurus |
| 31-40 | Lereng Gunung Api | Velociraptor, Spinosaurus |
| 41-50 | Gurun Merah | Diplodocus, Pachycephalosaurus |
| 51-60 | Rimba Jamur | Iguanodon, Gallimimus |
| 61-70 | Negeri Es | Cryolophosaurus, Therizinosaurus |
| 71-80 | Rawa Kunang | Oviraptor, Carnotaurus |
| 81-90 | Lembah Kristal | Styracosaurus, Amargasaurus |
| 91-100 | Negeri Pelangi | Protoceratops, Argentinosaurus |

Makin jauh, tulangnya makin banyak dan makin dalam, telurnya makin mirip, dan ada tulang dari dino lain. Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka. Kemajuan, nama, dan warna dino tersimpan di browser perangkat itu (localStorage `dino-kemajuan`).

## Isi folder
- `js/level.js`: data dan cerita 20 dino, dan isi 100 level
- `js/dino.js`: model 3D dino dan kerangkanya, dibuat dari daftar ukuran `RUPA`
- `js/benda.js`: telur, sarang, makanan, dan alat
- `js/kegiatan.js`: 12 kegiatan
- `js/dunia.js`: pemandangan 10 dunia
- `js/tokoh.js`: Kancil
- `js/hadiah.js`: 10 piala dan mahkota
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, Pulauku, kendali, dan tampilan
- `js/bentuk.js`, `js/alat.js`: alat penyusun model
- `gambar/`: gambar dino, makanan, dan piala, diambil dari model 3D yang sama

Bentuk dan warna dino dibuat lucu, bukan tiruan ilmiah. Ukuran dan ceritanya dicocokkan dengan [Dino Directory](https://www.nhm.ac.uk/discover/dino-directory.html) dari Natural History Museum, London, dan artikel Wikipedia bahasa Inggris tiap dino. Kalau perkiraan panjangnya berbeda-beda, dipakai rentang atau angka museum.

Untuk pengujian, `window.DINO` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `cara()` (gerakan benar berikutnya), `bukaPulau()`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
