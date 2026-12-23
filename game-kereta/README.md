# Kereta Nusantara

Game 3D untuk anak umur sekitar 5 sampai 10 tahun. Kancil menjadi masinis kereta uap, berkeliling 10 daerah di Indonesia, dan pemain menaikkan benda khas tiap daerah ke gerbong. Ada 100 level, tidak ada kalah, dan tidak ada batas waktu.

## Menjalankan
Buka `game-kereta/index.html` di browser (klik dua kali juga bisa), atau lewat GitHub Pages di alamat `/game-kereta/`. Tidak perlu proses build. Setelah dibuka sekali dengan internet, game bisa dimainkan tanpa internet (`sw.js`) dan bisa dipasang ke layar utama HP.

## Cara main
Kereta berhenti di empat stasiun tiap level. Baca kartu di atas, lalu sentuh atau klik benda, nama daerah, atau titik di peta. Di laptop, pilihan juga bisa ditekan dengan angka 1 sampai 4. Setelah benar, muncul satu fakta pendek, lalu tekan "Tuut! Berangkat". Tekan kartunya untuk mendengar kalimatnya lagi, dan sentuh layar saat kereta berjalan untuk membunyikan peluit.

Kalau keliru, muncul petunjuk dan anak boleh mencoba lagi. Bintang: paling banyak 1 kali keliru mendapat 3, sampai 4 kali mendapat 2, selebihnya 1.

Hadiah: 10 level sebuah daerah selesai semua mendapat piala daerah itu, dan 100 level selesai semua mendapat mahkota yang lalu dipakai Kancil.

Keluar: tekan Jeda lalu Keluar untuk kembali ke layar awal, lalu Keluar di layar awal untuk membuka Pulau Main.

## 10 daerah
| Level | Daerah | Rumah adat | Makanan | Hewan | Alat musik |
|---|---|---|---|---|---|
| 1-10 | Sumatra Barat | Rumah Gadang | Rendang | Kuau raja | Talempong |
| 11-20 | Lampung | Nuwo Sesat | Seruit | Gajah sumatra | Gamolan |
| 21-30 | Jawa Barat | Julang Ngapak | Batagor | Macan tutul jawa | Angklung |
| 31-40 | Jawa Tengah | Joglo | Lumpia Semarang | Kepodang emas | Gong gamelan |
| 41-50 | Kalimantan Timur | Rumah Lamin | Amplang | Pesut mahakam | Sampe |
| 51-60 | Bali | Candi Bentar (gerbang) | Sate lilit | Jalak bali | Ceng-ceng |
| 61-70 | Nusa Tenggara Timur | Mbaru Niang | Jagung bose | Komodo | Sasando |
| 71-80 | Sulawesi Selatan | Tongkonan | Coto Makassar | Julang sulawesi | Ganrang |
| 81-90 | Sulawesi Utara | Walewangko | Tinutuan | Tarsius | Kolintang |
| 91-100 | Papua | Honai | Papeda | Cenderawasih | Tifa |

Urutan di tiap daerah: kenalan, khas daerah, teka-teki, angkut banyak, asal dan peta, teka-teki kedua, mengulang daerah lain, mencari yang bukan, angkut dan teka-teki campuran, lalu ujian.

Level terbuka satu per satu. Level pertama tiap daerah selalu terbuka. Kemajuan tersimpan di browser perangkat itu (localStorage `kereta-kemajuan`); level yang ditinggalkan di tengah jalan diulang dari awal.

## Sumber fakta
- Hewan: daftar fauna identitas provinsi (Wikipedia, "List of Indonesian faunal emblems")
- Julang sulawesi: https://www.goodnewsfromindonesia.id/2025/07/16/julang-sulawesi-si-cantik-fauna-identitas-sulawesi-selatan
- Makanan: https://www.haibunda.com/parenting/20240503094430-61-337216/38-makanan-khas-daerah-indonesia-dan-asalnya-aceh-sampai-papua-lengkap-semua-provinsi dan halaman Wikipedia "Sate lilit" dan "Coto makassar"
- Amplang: https://www.detik.com/kalimantan/kuliner/d-8135333/sejarah-dan-fakta-unik-amplang-oleh-oleh-khas-kalimantan-timur
- Alat musik: https://www.detik.com/jogja/budaya/d-7761408/daftar-alat-musik-tradisional-38-provinsi-di-indonesia-dan-cara-memainkannya
- Rumah adat: https://www.liputan6.com/hot/read/6186098/rumah-adat-indonesia , Julang Ngapak https://www.detik.com/jabar/budaya/d-6249191/8-jenis-rumah-adat-sunda-dan-filosofinya , Honai https://indonesiabaik.id/infografis/honai-rumah-mungil-khas-papua , dan halaman Wikipedia "Mbaru Niang" dan "Tongkonan"

- Kuau raja: https://en.wikipedia.org/wiki/Great_argus , pesut: https://www.detik.com/kalimantan/kalimantan-lestari/d-7825651/mengenal-pesut-mahakam-lumba-lumba-kalimantan-yang-terancam-punah , jalak bali: https://www.detik.com/bali/berita/d-7371299/jalak-bali-habitat-populasi-keunikan-makanan-dan-ciri-ciri , tarsius: https://animaldiversity.org/accounts/Tarsius_tarsier , kepodang: https://www.goodnewsfromindonesia.id/indonesiana/alam-lingkungan/kepodang-kuduk-hitam-si-kuning-mencolok-yang-jadi-simbol-kebaikan , macan tutul: https://kids.nationalgeographic.com/animals/mammals/leopard/ , komodo: https://kids.nationalgeographic.com/animals/reptiles/komodo-dragon/ , belalai gajah: https://www.bornfree.org.uk/news/why-do-elephants-have-trunks-and-what-are-they-for/
- Rendang: https://www.indonesia.travel/id-id/travel-ideas/gastronomy/rendang-padang/ , seruit: https://www.merahputih.com/post/read/nikmatnya-seruit-makanan-khas-lampung-simbol-kebersamaan , batagor: https://en.wikipedia.org/wiki/Batagor , lumpia: https://www.cnnindonesia.com/gaya-hidup/20150220135959-262-33607/lumpia-semarang-perkawinan-rasa-tiongkok-dan-indonesia/ , jagung bose: https://www.orami.co.id/magazine/jagung-bose , tinutuan: https://www.goodnewsfromindonesia.id/2021/12/06/tinutuan , papeda: https://www.indonesia.travel/gb-en/travel-ideas/gastronomy/papedaa/
- Talempong: https://en.wikipedia.org/wiki/Talempong , angklung: https://news.detik.com/berita/d-6408887/angklung-berasal-dari-mana-simak-sejarah-dan-cara-memainkannya/amp , gong: https://en.wikipedia.org/wiki/Gong_ageng , sampe: https://www.detik.com/kalimantan/budaya/d-7927314/mengenal-sape-alat-musik-tradisional-khas-kalimantan-timur-yang-mendunia , ceng-ceng: https://www.indonesia.travel/gb-en/travel-ideas/culture/ceng-ceng/ , tifa: https://en.wikipedia.org/wiki/Tifa_(drum)
- Rumah Gadang: https://en.wikipedia.org/wiki/Rumah_Gadang , Nuwo Sesat: https://www.goodnewsfromindonesia.id/2022/03/18/nuwo-sesat-rumah-tradisional-tempat-diselenggarakannya-berbagai-kegiatan-adat-lampung , joglo: https://www.goodnewsfromindonesia.id/ragam/budaya/struktur-rumah-joglo-fungsinya , Rumah Lamin: https://tirto.id/rumah-adat-lamin-kalimantan-timur-struktur-ciri-khas-fungsinya-gnYU , Candi Bentar: https://en.wikipedia.org/wiki/Candi_bentar , Walewangko: https://ceritakawan.goodnewsfromindonesia.id/wisata/walewangko-dan-bolaang-mongondow-rumah-adat-sulawesi-utara

Benda yang juga ada di daerah lain ditandai `juga` di `js/level.js`, supaya tidak pernah menjadi pilihan yang membingungkan.

## Isi folder
- `js/level.js`: isi pelajaran dan susunan 100 level (bisa diperiksa dengan Node: `require('./js/level.js').susun(1)`)
- `js/rumah.js`, `js/hewan.js`, `js/benda.js`: 40 model 3D (gambarnya di `gambar/benda/`, WebP 256 x 256)
- `js/kereta.js`: lokomotif dan gerbong
- `js/dunia.js`: pemandangan 10 daerah dan stasiun
- `js/peta.js`: peta Indonesia
- `js/hadiah.js`: 10 piala dan mahkota (gambarnya di `gambar/hadiah/`)
- `js/tokoh.js`, `js/bentuk.js`, `js/alat.js`: tokoh dan alat penyusun model
- `js/suara.js`: musik, peluit, dan tiruan bunyi alat musik daerah
- `js/main.js`: alur permainan, kendali, dan tampilan

Untuk pengujian, `window.KERETA` menyediakan `berhenti()`, `langkah(detik)`, `mainkan(level)`, `tekan(pilihan)`, `status()`, dan `gambar()`.

## Aset
Semua model 3D, gambar, dan suara dibuat sendiri lewat kode. Peta disederhanakan dari Natural Earth (domain publik). Three.js memakai lisensi MIT dan font Grandstander memakai SIL Open Font License 1.1 (`vendor/`).
