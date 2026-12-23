'use strict';
(() => {
  const buat = (tag, kelas, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks) e.textContent = teks; return e; };
  const gambar = (src, l, t) => { const g = buat('img'); g.src = src; g.alt = ''; g.width = l; g.height = t; return g; };

  // Kemajuan ditulis oleh gamenya sendiri; di sini hanya dibaca.
  const levelTerakhir = game => {
    try {
      const d = JSON.parse(localStorage.getItem(game.simpanan));
      return d && d.terakhir >= 1 && (d.buka > 1 || d.terakhir > 1) ? Math.floor(d.terakhir) : 0;
    } catch { return 0; }
  };
  const ingatan = {
    baca() { try { return localStorage.getItem('pulau-main-terakhir'); } catch { return null; } },
    tulis(alamat) { try { localStorage.setItem('pulau-main-terakhir', alamat); } catch { /* abaikan */ } },
  };

  function tampilkan() {
    const terakhir = ingatan.baca();
    const urut = [...window.DAFTAR_GAME].sort((a, b) => (b.alamat === terakhir) - (a.alamat === terakhir));

    const pulau = urut.map(game => {
      const a = buat('a', 'game'), level = levelTerakhir(game);
      // Saat dibuka dari berkas di laptop, alamat folder harus menyebut index.html
      a.href = location.protocol === 'file:' ? game.alamat + 'index.html' : game.alamat;
      a.append(gambar(game.gambar, 1400, 980), buat('h2', '', game.nama),
        ...(game.tingkat ? [buat('span', 'tingkat', game.tingkat)] : []), buat('p', '', game.ajakan),
        buat('span', 'tombol', level ? `Lanjut level ${level}` : 'Main'));
      a.addEventListener('click', () => ingatan.tulis(game.alamat));
      return a;
    });
    const kosong = buat('div', 'game kosong');
    kosong.append(gambar('gambar/pulau-kosong.webp', 900, 630), buat('p', '', 'Pulau ini masih kosong. Game berikutnya akan muncul di sini.'));
    document.getElementById('pulau').replaceChildren(...pulau, kosong);

    document.getElementById('rincian').replaceChildren(...window.DAFTAR_GAME.flatMap(game =>
      [buat('dt', '', game.nama), buat('dd', '', [game.tingkat && `${game.tingkat}.`, `Umur ${game.umur}.`, game.untuk, game.belajar].filter(Boolean).join(' '))]));
  }

  tampilkan();
  // Perbarui tulisan level saat anak kembali dari game
  addEventListener('pageshow', e => { if (e.persisted) tampilkan(); });
})();
