// 100 level: 20 hewan x 5 kunjungan. Tiap dunia berisi 2 hewan.
'use strict';
(() => {
  const JUMLAH_LEVEL = 100;
  const DUNIA = ['Halaman Rumah', 'Peternakan', 'Sawah', 'Hutan Hujan', 'Pantai', 'Padang Rumput', 'Negeri Es', 'Hutan Malam', 'Hutan Bambu', 'Negeri Pelangi'].map(nama => ({ nama }));
  // nama, panggilan, warna mulut besar [bulu, moncong] atau null kalau tidak bergigi, sikat kering atau lap basah, makanan, makanan pengecoh, tiga cerita
  const SPESIES = [
    ['Kucing', 'Momo', ['#FFA94A', '#FFF0D6'], 1, ['ikan', 'daging'], ['rumput', 'biji'], 'Kumis kucing membantunya merasakan benda di dekatnya.', 'Kucing bisa tidur sampai 16 jam sehari.', 'Kucing menjilati bulunya supaya bersih.'],
    ['Kelinci', 'Cici', ['#D8B08A', '#FFF6E8'], 1, ['rumput', 'daun'], ['daging', 'ikan'], 'Makanan utama kelinci adalah rumput, bukan wortel.', 'Gigi kelinci tumbuh terus.', 'Mengunyah rumput membuat gigi kelinci tidak kepanjangan.'],
    ['Sapi', 'Mimi', ['#FFFFFF', '#FFB9B4'], 0, ['rumput'], ['daging', 'ikan'], 'Lambung sapi punya empat ruang.', 'Sapi mengunyah lagi makanan yang sudah ditelan.', 'Sapi bisa mengunyah sampai 8 jam sehari.'],
    ['Ayam', 'Kiki', null, 1, ['biji', 'cacing'], ['ikan'], 'Ayam tidak punya gigi.', 'Makanan ayam dihaluskan di dalam perutnya, di bagian yang bernama ampela.', 'Ayam makan biji, serangga, dan cacing.'],
    ['Kerbau', 'Bobo', ['#6F7683', '#A2A8B2'], 0, ['rumput'], ['daging', 'ikan'], 'Kerbau suka berendam di air berlumpur.', 'Kaki kerbau lebar, jadi tidak mudah terbenam di lumpur.', 'Kerbau paling suka makan rumput.'],
    ['Bebek', 'Wiwi', null, 0, ['biji', 'cacing'], ['daging'], 'Bulu bebek dilapisi minyak supaya tidak basah.', 'Roti tidak sehat untuk bebek.', 'Bebek mengoles minyak ke bulunya dengan paruh.'],
    ['Orangutan', 'Oyan', ['#D9682B', '#C9A08A'], 1, ['pisang', 'daun'], ['ikan'], 'Orangutan hanya hidup liar di Kalimantan dan Sumatra.', 'Orangutan membuat sarang baru untuk tidur setiap malam.', 'Lengan orangutan lebih panjang dari kakinya.'],
    ['Gajah', 'Gani', ['#8FB0CF', '#A9C6DE'], 0, ['rumput', 'pisang'], ['daging', 'ikan'], 'Belalai gajah tidak punya tulang.', 'Gajah mengibaskan telinga supaya badannya sejuk.', 'Telinga gajah Asia lebih kecil dari telinga gajah Afrika.'],
    ['Penyu', 'Tuti', null, 0, ['lamun'], ['daging', 'biji'], 'Penyu tidak bisa masuk ke dalam tempurungnya.', 'Penyu hijau makan lamun dan alga.', 'Penyu bisa mengira plastik itu makanan. Jangan buang sampah ke laut, ya.'],
    ['Komodo', 'Komo', ['#9A9468', '#CFC597'], 1, ['daging'], ['rumput', 'pisang'], 'Komodo adalah kadal terbesar di dunia.', 'Komodo mencari bau dengan lidahnya.', 'Komodo hanya hidup liar di beberapa pulau di Indonesia.'],
    ['Jerapah', 'Jeje', ['#F9CF72', '#FFE9B8'], 0, ['daun'], ['daging', 'ikan'], 'Tulang leher jerapah ada tujuh, sama seperti manusia.', 'Lidah jerapah panjangnya sekitar 45 sentimeter.', 'Jerapah makan daun di pucuk pohon.'],
    ['Zebra', 'Zizi', ['#FFFFFF', '#5A5B66'], 0, ['rumput'], ['daging', 'ikan'], 'Garis tiap zebra berbeda, seperti sidik jari.', 'Zebra hidup berkelompok.', 'Zebra menggigit rumput dengan gigi depannya yang tajam.'],
    ['Penguin', 'Pipin', null, 0, ['ikan', 'cumi'], ['rumput', 'biji'], 'Penguin adalah burung yang tidak bisa terbang.', 'Penguin pandai berenang dan menyelam.', 'Penguin mencari makan di dalam laut.'],
    ['Beruang kutub', 'Bubu', ['#F7FAFF', '#FFFFFF'], 0, ['daging'], ['rumput', 'pisang'], 'Kulit beruang kutub berwarna hitam!', 'Beruang kutub perenang yang kuat.', 'Telapak kaki beruang kutub berbulu supaya tidak licin di es.'],
    ['Burung hantu', 'Huhu', null, 1, ['daging'], ['rumput', 'biji'], 'Burung hantu bisa memutar kepala jauh sekali, sampai 270 derajat.', 'Mata burung hantu tidak bisa melirik.', 'Karena matanya tidak bisa melirik, burung hantu memutar kepalanya.'],
    ['Harimau', 'Toto', ['#FF9A3D', '#FFF6E8'], 0, ['daging'], ['rumput', 'daun'], 'Belang tiap harimau berbeda.', 'Harimau pandai berenang.', 'Kaki harimau berselaput, jadi enak untuk mendayung.'],
    ['Panda', 'Pao', ['#FFFFFF', '#FFFFFF'], 0, ['bambu'], ['daging', 'ikan'], 'Panda makan sekitar 12 jam sehari.', 'Hampir semua makanan panda adalah bambu.', 'Tulang pergelangan panda berguna seperti jempol untuk memegang bambu.'],
    ['Badak Jawa', 'Bima', ['#9AA6B2', '#B4BEC8'], 0, ['daun', 'buah'], ['daging', 'ikan'], 'Badak Jawa hanya tersisa di Ujung Kulon.', 'Badak Jawa jantan punya satu cula kecil.', 'Badak Jawa makan daun, tunas, dan buah yang jatuh.'],
    ['Singa', 'Leo', ['#F7BE57', '#FFF0D0'], 1, ['daging'], ['rumput', 'biji'], 'Auman singa terdengar sampai 8 kilometer.', 'Singa hidup berkelompok.', 'Kelompok singa bisa berisi puluhan ekor.'],
    ['Merak', 'Rama', null, 1, ['biji', 'buah'], ['ikan'], 'Hanya merak jantan yang bulu ekornya panjang.', 'Bulu ekor merak lepas setiap tahun, lalu tumbuh lagi.', 'Merak mencari biji, buah, dan serangga di tanah.']
  ].map(([nama, panggilan, mulut, kering, makan, bukan, ...cerita]) => ({ nama, panggilan, mulut, kering, makan, bukan, cerita }));
  const TAHAP = [['Periksa pertama', 'Luka', 'Demam', 'Bersih-bersih', 'Sembuh'], ['Periksa pertama', 'Kaki sakit', 'Batuk pilek', 'Kutu nakal', 'Sembuh']];
  const BUKAN = ['batu', 'sepatu', 'permen', 'plastik'];
  const TIPS = ['Kalau terluka, bilang ke orang dewasa, ya.', 'Pakai helm waktu naik sepeda supaya kepala aman.', 'Cuci tangan pakai sabun, gosok selama 20 detik.', 'Makan sayur dan buah supaya badan kuat.', 'Cuci tangan sesudah memegang hewan.', 'Minum air putih yang cukup setiap hari.', 'Tidur yang cukup membuat badan segar.', 'Kalau batuk, tutup mulut dengan siku.', 'Bermain di luar membuat badan sehat.', 'Buang sampah di tempatnya, ya.'];
  const besar = s => s[0].toUpperCase() + s.slice(1);

  const susun = l => {
    const d = Math.floor((l - 1) / 5), tahap = (l - 1) % 5, w = Math.floor((l - 1) / 10), g = d % 2, S = SPESIES[d], t = (a, b) => Math.round(a + (b - a) * w / 9);
    const L = {
      cuci: () => ({ k: 'cuci', n: t(4, 8), kata: 'Dokter cuci tangan dulu. Gosok semua kumannya!' }),
      tubuh: () => ({ k: 'tubuh', n: t(3, 6), kata: `Kenalan dengan {n}, yuk!` }),
      dengar: () => ({ k: 'dengar', n: 2 + (l * 7 + d) % (3 + Math.min(5, Math.ceil(w / 2) + 1)) + (w > 4 ? 2 : 0), kata: 'Tempelkan stetoskop ke dada {n}' }),
      makan: () => { const m = w < 2 ? [S.makan[0]] : S.makan, bukan = [BUKAN[(d + tahap) % 4], ...(w > 1 ? [S.bukan[tahap % S.bukan.length]] : []), ...(w > 5 && m.length < 2 ? [BUKAN[(d + tahap + 1) % 4]] : [])]; return { k: 'makan', menu: m.map((b, i) => ({ b, n: Math.max(1, t(3, 5) - i - (m.length > 1 ? 1 : 0)) })), bukan, kata: 'Pilih makanan yang cocok untuk {n}' }; },
      duri: () => ({ k: 'duri', n: t(2, 6), kata: 'Aduh! Cabut duri dari badan {n}' }),
      perban: () => ({ k: 'perban', n: t(4, 7), kata: 'Gosok ke kiri dan kanan untuk membalut' }),
      demam: () => ({ k: 'suhu', demam: true, kata: 'Ukur suhu {n}. Arahkan ke dahinya' }),
      sehat: () => ({ k: 'suhu', demam: false, kata: 'Ukur suhunya lagi. Sudah turun belum?' }),
      obat: () => { const n = t(3, 6); return { k: 'obat', garis: n, takar: 1 + (l * 3 + d) % n, kata: 'Tahan botolnya. Tuang obat sampai garis {t}' }; },
      kompres: () => ({ k: 'kompres', kata: 'Taruh kompres di dahi {n}' }),
      tidur: () => ({ k: 'tidur', kata: '{n} perlu istirahat. Elus kepalanya' }),
      mandi: () => ({ k: 'mandi', kering: !!S.kering, n: t(4, 9), kata: S.kering ? 'Sikat kotoran di badan {n}' : 'Mandikan {n}. Gosok semua lumpurnya' }),
      gigi: () => ({ k: 'gigi', n: t(4, 9), kata: 'Sikat gigi {n} sampai kumannya hilang' }),
      kutu: () => ({ k: 'periksa', n: t(3, 7), kata: 'Cari kutu nakal dengan kaca pembesar' }),
      kuman: () => ({ k: 'periksa', kuman: true, n: t(3, 7), kata: 'Cari kuman dengan kaca pembesar' }),
      rontgen: () => ({ k: 'rontgen', kata: 'Geser layar rontgen. Cari tulang yang retak' }),
      tulang: () => ({ k: 'tulang', n: t(3, 5) - (w ? 0 : 1), kata: 'Sambung tulangnya. Cari yang tepinya pas' }),
      vaksin: () => ({ k: 'vaksin', kata: 'Vaksin supaya {n} kuat. Taruh di tanda merah' }),
      bola: () => ({ k: 'bola', n: t(3, 6), kata: 'Olahraga yuk! Ketuk bolanya' }),
      hadiah: () => ({ k: 'hadiah', kata: '{n} hebat! Pilih hadiah untuknya' })
    };
    const alur = [
      [['cuci', 'tubuh', 'dengar', 'makan'], ['duri', 'perban', ...(w > 4 ? ['obat'] : []), 'makan'], ['demam', 'obat', 'kompres', 'tidur', ...(w > 1 ? ['sehat'] : [])], ['mandi', S.mulut ? 'gigi' : 'kuman', 'makan'], ['dengar', ...(w > 4 ? ['kuman'] : []), 'vaksin', 'bola', 'hadiah']],
      [['cuci', 'dengar', 'tubuh', 'makan'], ['rontgen', 'tulang', 'perban', ...(w > 4 ? ['makan'] : [])], ['dengar', 'demam', 'obat', ...(w > 1 ? ['kompres'] : []), 'tidur'], ['kutu', 'mandi', S.mulut ? 'gigi' : 'makan'], ['tubuh', 'vaksin', 'bola', 'hadiah']]
    ][g][tahap].filter(k => L[k]).map(k => { const s = L[k](); s.kata = s.kata.replace('{t}', s.takar); return s; });
    const judul = ['{n} sudah diperiksa!', g ? `${S.mulut ? 'Kaki' : 'Sayap'} {n} sembuh!` : 'Luka {n} sembuh!', 'Panas {n} turun!', '{n} bersih!', '{n} sehat!'][tahap];
    const cerita = tahap === 0 ? S.cerita[0] : tahap === 1 ? TIPS[d % TIPS.length] : tahap === 2 ? 'Ingat, obat hanya boleh diberikan oleh orang dewasa.' : tahap === 3 ? S.mulut ? 'Kamu juga ya: sikat gigi pagi dan malam sebelum tidur.' : S.cerita[1] : S.cerita[2] + ' Sekarang {n} tinggal di tamanmu.';
    return { level: l, dunia: w, d, tahap, spesies: S, nama: `${g && tahap === 1 && !S.mulut ? 'Sayap sakit' : TAHAP[g][tahap]}: ${S.nama}`, judul, cerita, langkah: alur };
  };
  window.Level = { JUMLAH_LEVEL, DUNIA, SPESIES, TAHAP, BUKAN, besar, susun };
})();
