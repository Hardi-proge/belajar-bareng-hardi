# Kancil Panen Buah

Game 3D untuk anak umur sekitar 4 sampai 8 tahun. Kancil menjelajahi tiga pulau, mengumpulkan buah sesuai jumlah yang diminta teman-temannya, dan belajar berhitung 1 sampai 5. Tidak ada kalah dan tidak ada batas waktu.

## Menjalankan
Buka `game-kancil/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-kancil/`. Tidak perlu internet dan tidak perlu proses build.

## Cara main
| | Laptop | HP dan tablet |
|---|---|---|
| Berjalan | tombol panah atau WASD | sentuh layar lalu geser |
| Lompat | spasi | tombol Lompat |

1. Kumpulkan buah yang diminta. Buah yang keliru tidak ikut terbawa, dan permintaannya diingatkan lagi.
2. Antar ke teman yang meminta. Buah dihitung satu per satu.
3. Seberangi jembatan yang muncul ke pulau berikutnya.
4. Setelah Monyet, Gajah, dan Kura-kura kebagian, semua berpesta.

Bonus: pantulkan Kancil di jamur merah untuk mengambil tiga bintang.

## Isi folder
- `js/bentuk.js`: alat penyusun model, buah, dan bintang
- `js/dunia.js`: pulau, laut, tanaman, jembatan. Letak buah diatur di `K.pulau`
- `js/tokoh.js`: Kancil, Monyet, Gajah, Kura-kura
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan. Permintaan buah diatur di `MISI`
- `vendor/`: Three.js dan font
- `gambar/`: tangkapan layar

Kalimat dibacakan hanya bila perangkat punya suara bahasa Indonesia. `window.KANCIL` disediakan untuk pengujian otomatis.

## Lisensi aset
Semua model 3D, musik, dan efek suara dibuat sendiri lewat kode. Three.js 0.188.0 memakai lisensi MIT, font Grandstander memakai SIL Open Font License 1.1. Teks lisensinya ada di `vendor/`.
