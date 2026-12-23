# Pulau Main

Halaman depan untuk semua game anak. Tiap game tampil sebagai satu pulau. Tayang di `/game-anak/` lewat GitHub Pages, dan bisa juga dibuka dengan klik dua kali pada `index.html`.

## Menambah game
1. Taruh gamenya di folder sendiri, sejajar dengan folder ini, misalnya `game-baru/`.
2. Simpan gambar pulaunya di `game-anak/gambar/` (WebP, latar tembus pandang, 1400 x 980).
3. Salin satu blok di `daftar-game.js`, lalu ubah isinya.

Halaman, tombol, dan keterangan untuk orang tua dibuat otomatis dari daftar itu. Bagian "Untuk ayah dan ibu" di `index.html` menyebut semua game tanpa iklan, tanpa akun, dan bisa dimainkan tanpa internet, jadi ubah kalimatnya kalau game baru berbeda.

## Keterangan tingkat
Isi `tingkat` (misalnya `Game Menengah`) kalau game perlu tanda di pulaunya, dan `untuk` untuk menjelaskannya kepada orang tua. Keduanya boleh tidak ada.

## Tombol "Lanjut level"
Kalau game menyimpan kemajuan di localStorage dalam bentuk `{ buka, terakhir }`, isi `simpanan` dengan nama kuncinya. Halaman ini hanya membaca, tidak pernah mengubah kemajuan game.

## Aset
Gambar pulau dirender dari model 3D buatan sendiri. Font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
