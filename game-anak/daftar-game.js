// Daftar semua game. Untuk menambah game, salin satu blok { ... }, lalu ubah isinya.
// Urutan di sini adalah urutan di halaman. Game yang terakhir dimainkan otomatis pindah ke depan.
window.DAFTAR_GAME = [
  {
    nama: 'Kancil Panen Buah',
    alamat: '../game-kancil/',
    gambar: 'gambar/pulau-kancil.webp',        // gambar pulau, latar tembus pandang, ukuran 1400 x 980
    ajakan: 'Bantu Kancil memetik buah sambil berhitung.',
    umur: '4 sampai 8 tahun',
    belajar: 'Berhitung sampai 100, tambah, kurang, dan mengenal hewan dan buah. Ada 100 level.',
    simpanan: 'kancil-kemajuan',               // boleh dikosongkan kalau gamenya tidak menyimpan level
  },
  {
    nama: 'Perahu Huruf',
    alamat: '../game-perahu/',
    gambar: 'gambar/pulau-perahu.webp',
    ajakan: 'Kemudikan perahu dan susun huruf menjadi kata.',
    umur: '4 sampai 8 tahun',
    belajar: 'Mengenal huruf, suku kata, mengeja, dan membaca kalimat pendek. Ada 100 level dan 48 kata bergambar.',
    simpanan: 'perahu-kemajuan',
  },
  {
    nama: 'Warung Kancil',
    alamat: '../game-warung/',
    gambar: 'gambar/pulau-warung.webp',
    ajakan: 'Jaga warung, layani pembeli, dan hitung uangnya.',
    umur: '5 sampai 9 tahun',
    belajar: 'Mengenal uang rupiah, membayar dengan pas, menjumlah belanja, dan memberi kembalian. Ada 100 level.',
    simpanan: 'warung-kemajuan',
  },
  {
    nama: 'Robot Penjelajah',
    alamat: '../game-robot/',
    gambar: 'gambar/pulau-robot.webp',
    ajakan: 'Susun perintah supaya robot sampai ke harta.',
    umur: '5 sampai 10 tahun',
    belajar: 'Berpikir runtut dan dasar coding: urutan, mencari kesalahan, pengulangan, membuat jurus, dan syarat. Ada 100 level.',
    simpanan: 'robot-kemajuan',
  },
];
