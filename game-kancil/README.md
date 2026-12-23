# Kancil Panen Buah

Game 3D untuk anak umur sekitar 4 sampai 8 tahun. Kancil menjelajahi pulau-pulau, membantu teman-temannya, dan belajar berhitung sambil mengenal hewan dan buah. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-kancil/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-kancil/`. Tidak perlu internet dan tidak perlu proses build.

## Memasang di HP
Buka alamat game di HP lewat GitHub Pages, lalu:
- Android (Chrome): menu titik tiga, "Tambahkan ke layar utama" atau "Instal aplikasi".
- iPhone (Safari): tombol Bagikan, "Tambahkan ke Layar Utama".

Di HP, game dimainkan mendatar dan layar penuh. Di iPhone, putar HP sendiri karena browsernya tidak mengizinkan kunci arah.

Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`).

## Cara main
| | Laptop | HP dan tablet |
|---|---|---|
| Berjalan | tombol panah atau WASD | sentuh layar lalu geser |
| Lompat | spasi | tombol Lompat |

1. Kumpulkan buah yang diminta, atau datangi peti dengan angka jawaban yang benar. Kalau keliru, anak bisa langsung mencoba lagi.
2. Antar ke teman yang meminta. Buah dihitung satu per satu.
3. Seberangi jembatan yang muncul ke pulau berikutnya.

Bonus: pantulkan Kancil di jamur merah untuk mengambil tiga bintang di setiap level.

## 100 level
| Level | Dunia | Yang dipelajari |
|---|---|---|
| 1-10 | Pantai Pagi | Menghitung 1 sampai 5 |
| 11-20 | Kebun Buah | Menghitung sampai 10 |
| 21-30 | Pulau Senja | Urutan angka sampai 20 |
| 31-40 | Hutan Hijau | Penjumlahan sampai 10 |
| 41-50 | Malam Bintang | Pengurangan sampai 10 |
| 51-60 | Pulau Salju | Puluhan dan satuan |
| 61-70 | Padang Emas | Penjumlahan sampai 20 |
| 71-80 | Pulau Permen | Pengurangan sampai 20 |
| 81-90 | Laut Karang | Bilangan sampai 100 |
| 91-100 | Pulau Pelangi | Tambah dan kurang sampai 100 |

Level terbuka satu per satu. Level pertama tiap dunia selalu terbuka, supaya anak yang lebih besar bisa mulai dari yang sesuai.

## Jeda dan simpan
Tombol Jeda menghentikan permainan. Tombol Keluar di menu jeda kembali ke layar awal, dan Keluar di layar awal membuka Pulau Main. Level yang sudah selesai dan bintangnya tersimpan otomatis di browser perangkat itu (localStorage), jadi bisa dilanjutkan lain waktu. Level yang ditinggalkan di tengah jalan diulang dari awal. Kemajuan hilang bila data browser dihapus, dan tidak berpindah ke perangkat lain.

## Buku Hewan dan buah
Berisi gambar dan penjelasan singkat 4 hewan dan 8 buah. Bisa dibuka dari layar judul atau layar jeda. Setiap level selesai, satu pengetahuan juga ditampilkan.

## Isi folder
- `js/bentuk.js`: alat penyusun model, buah, dan bintang
- `js/kamus.js`: isi buku Hewan dan buah
- `js/level.js`: tema 10 dunia, soal, dan susunan 100 level
- `js/dunia.js`: pulau, laut, tanaman, jembatan
- `js/tokoh.js`: Kancil, Monyet, Gajah, Kura-kura
- `js/suara.js`: musik dan efek suara
- `js/main.js`: alur permainan, kendali, dan tampilan
- `vendor/`: Three.js dan font
- `gambar/`: tangkapan layar

Kalimat dibacakan hanya bila perangkat punya suara bahasa Indonesia. `window.KANCIL` disediakan untuk pengujian otomatis.

## Lisensi aset
Semua model 3D, musik, dan efek suara dibuat sendiri lewat kode. Three.js 0.188.0 memakai lisensi MIT, font Grandstander memakai SIL Open Font License 1.1. Teks lisensinya ada di `vendor/`.
