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
    nama: 'Kereta Nusantara',
    alamat: '../game-kereta/',
    gambar: 'gambar/pulau-kereta.webp',
    ajakan: 'Naik kereta keliling Indonesia dan angkut benda khasnya.',
    umur: '5 sampai 10 tahun',
    tingkat: 'Game Menengah',                  // boleh dihapus; tampil di pulau dan di keterangan orang tua
    untuk: 'Cocok untuk anak yang sudah lancar membaca.',
    belajar: 'Mengenal 10 daerah di Indonesia: rumah adat, makanan, hewan, alat musik, dan letaknya di peta. Ada 100 level.',
    simpanan: 'kereta-kemajuan',
  },
  {
    nama: 'Tukang Bangun Cilik',
    alamat: '../game-tukang/',
    gambar: 'gambar/pulau-tukang.webp',
    ajakan: 'Susun balok jadi rumah dan jembatan, lalu lihat kotamu tumbuh.',
    umur: '4 sampai 9 tahun',
    belajar: 'Mengenal 16 bentuk, mencocokkan, memutar, dan menyusun dari bawah ke atas. Ada 100 bangunan dan mode bangun bebas.',
    simpanan: 'tukang-kemajuan',
  },
  {
    nama: 'Koki Cilik',
    alamat: '../game-koki/',
    gambar: 'gambar/pulau-koki.webp',
    ajakan: 'Potong, aduk, dan goreng masakan Indonesia untuk teman hewan.',
    umur: '4 sampai 9 tahun',
    belajar: 'Mengikuti urutan resep, menakar setengah dan seperempat, menghitung bahan, dan mengenal masakan daerah. Ada 100 masakan dan mode masak bebas.',
    simpanan: 'koki-kemajuan',
  },
  {
    nama: 'Taman Roller Coaster',
    alamat: '../game-coaster/',
    gambar: 'gambar/pulau-coaster.webp',
    ajakan: 'Susun rel sendiri, lalu naik keretanya bersama Kancil.',
    umur: '4 sampai 9 tahun',
    belajar: 'Mengenal kiri dan kanan, tinggi dan rendah, merencanakan jalur, dan memecahkan masalah. Ada 100 level, 10 wahana, dan taman yang bisa disusun bebas.',
    simpanan: 'coaster-kemajuan',
  },
  {
    nama: 'Pulau Dino',
    alamat: '../game-dino/',
    gambar: 'gambar/pulau-dino.webp',
    ajakan: 'Gali fosil, tetaskan telur, lalu rawat dino sampai besar.',
    umur: '4 sampai 9 tahun',
    belajar: 'Mengenal 20 dinosaurus dan tulangnya, mencocokkan bentuk dan corak, menghitung makanan, dan merawat hewan. Ada 100 level, buku dino, dan pulau untuk dino yang sudah besar.',
    simpanan: 'dino-kemajuan',
  },
];
