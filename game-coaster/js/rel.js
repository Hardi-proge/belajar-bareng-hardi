// Aturan menyusun rel di atas petak: potongan rel, tempat yang terpakai, dan mencari jalan pulang ke stasiun.
// Berkas ini tidak memakai 3D, jadi bisa diuji sendiri dengan Node.
'use strict';
(() => {
  // Arah 0 = +x, 1 = +z, 2 = -x, 3 = -z. Belok kanan menambah 1, belok kiri mengurangi 1.
  const ARAH = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  // sel: panjang dalam petak, belok: perubahan arah, naik: perubahan tinggi, dari-ke: ruang yang dipakai (diukur dari tinggi awal)
  // butuh: selisih tinggi dari puncak yang diperlukan supaya kereta cukup kencang
  const KEPING = {
    L: { nama: 'Lurus', sel: 1, belok: 0, naik: 0, dari: 0, ke: 2 },
    A: { nama: 'Belok kiri', sel: 1, belok: -1, naik: 0, dari: 0, ke: 2 },
    B: { nama: 'Belok kanan', sel: 1, belok: 1, naik: 0, dari: 0, ke: 2 },
    N: { nama: 'Naik', sel: 1, belok: 0, naik: 1, dari: 0, ke: 3 },
    T: { nama: 'Turun', sel: 1, belok: 0, naik: -1, dari: -1, ke: 2 },
    G: { nama: 'Ombak', sel: 2, belok: 0, naik: 0, dari: 0, ke: 3 },
    C: { nama: 'Cipratan', sel: 1, belok: 0, naik: 0, dari: 0, ke: 2, dasar: true },
    O: { nama: 'Putaran', sel: 2, belok: 0, naik: 0, dari: 0, ke: 4, butuh: 2 },
    J: { nama: 'Terjun', sel: 1, belok: 0, naik: -2, dari: -2, ke: 2 },
    W: { nama: 'Gua', sel: 1, belok: 0, naik: 0, dari: 0, ke: 2 },
    Z: { nama: 'Turbo', sel: 1, belok: 0, naik: 0, dari: 0, ke: 2 },
    P: { nama: 'Puntir', sel: 2, belok: 0, naik: 0, dari: 0, ke: 3, butuh: 1 }
  };
  const sama = (a, b) => a.x === b.x && a.z === b.z && a.d === b.d && a.h === b.h;
  const maju = (s, k) => { // hasil memasang keping k: petak yang dipakai dan ujung rel yang baru
    const K = KEPING[k], [dx, dz] = ARAH[s.d], sel = []; for (let i = 0; i < K.sel; i++) sel.push([s.x + dx * i, s.z + dz * i, s.h + K.dari, s.h + K.ke]);
    const d = (s.d + K.belok + 4) % 4, [ax, az] = sel[K.sel - 1]; return { sel, ujung: { x: ax + ARAH[d][0], z: az + ARAH[d][1], d, h: s.h + K.naik } };
  };

  // Papan: { w, t, tinggi, st: { x, z, d }, halang: [[x, z], ...] }. Stasiun memakai dua petak.
  class Jalur {
    constructor(papan) {
      this.papan = papan; this.isi = new Map(); this.keping = []; this.rencana = null;
      const { x, z, d } = papan.st, [dx, dz] = ARAH[d]; this.awal = { x: x + 2 * dx, z: z + 2 * dz, d, h: 0 }; this.tuju = { x, z, d, h: 0 }; this.ujung = this.awal;
      [[x, z], [x + dx, z + dz]].forEach(([a, b]) => this.tandai([a, b, 0, 3], -1)); papan.halang.forEach(([a, b]) => this.tandai([a, b, 0, 99], -2)); this.rencana = this.cari(this.ujung);
    }
    tandai([x, z, lo, hi], i) { const k = x + ',' + z; this.isi.has(k) ? this.isi.get(k).push([lo, hi, i]) : this.isi.set(k, [[lo, hi, i]]); }
    kosong([x, z, lo, hi]) { return x >= 0 && z >= 0 && x < this.papan.w && z < this.papan.t && lo >= 0 && !(this.isi.get(x + ',' + z) || []).some(([a, b]) => lo < b && a < hi); }
    get puncak() { return this.keping.reduce((p, q) => Math.max(p, q.ujung.h, q.k === 'Z' ? q.s.h + 3 : 0), 0); }
    get tertutup() { return this.keping.length > 0 && sama(this.ujung, this.tuju); }
    // Jalan terpendek dari s ke stasiun, atau null. `tambahan`: petak keping yang baru dicoba
    cari(s, tambahan = [], batas = 6000) {
      const T = this.tuju, H = this.papan.tinggi, taksir = q => Math.max(Math.abs(q.x - T.x) + Math.abs(q.z - T.z), q.h), ember = [], lihat = new Set(), masuk = (n, f) => (ember[f] ||= []).push(n);
      masuk({ s, g: 0, induk: null, k: '', sel: tambahan }, taksir(s)); let sisa = batas;
      for (let f = 0; f < ember.length && f < 90; f++) while (ember[f]?.length) {
        const n = ember[f].pop(); if (sama(n.s, T) && n.induk) { const o = []; for (let q = n; q.induk; q = q.induk) o.unshift(q.k); return o; }
        const kunci = (n.s.x * 32 + n.s.z) * 64 + n.s.h * 4 + n.s.d; if (lihat.has(kunci)) continue; lihat.add(kunci); if (!sisa--) return null;
        for (const k of ['N', 'A', 'B', 'T', 'L']) {
          const m = maju(n.s, k), c = m.sel[0]; if (m.ujung.h > H || !this.kosong(c)) continue;
          let tabrak = false; for (let q = n; q && !tabrak; q = q.induk) tabrak = q.sel.some(e => e[0] === c[0] && e[1] === c[1] && e[2] < c[3] && c[2] < e[3]); if (tabrak) continue;
          masuk({ s: m.ujung, g: n.g + 1, induk: n, k, sel: m.sel }, n.g + 1 + taksir(m.ujung));
        }
      }
      return null;
    }
    // Alasan keping k tidak bisa dipasang, atau '' kalau bisa. Rel selalu masih bisa kembali ke stasiun.
    periksa(k) {
      if (this.tertutup) return 'tutup'; const K = KEPING[k], m = maju(this.ujung, k);
      if (K.dasar && this.ujung.h > 0) return 'dasar'; if (m.ujung.h < 0) return 'tanah'; if (m.ujung.h > this.papan.tinggi) return 'langit';
      if (!m.sel.every(c => this.kosong(c))) return 'penuh'; if (K.butuh && this.puncak - this.ujung.h < K.butuh) return 'pelan';
      return this.lanjutan(k, m) ? '' : 'buntu';
    }
    lanjutan(k, m = maju(this.ujung, k)) {
      if (sama(m.ujung, this.tuju)) return []; const r = this.rencana, K = KEPING[k];
      if (r?.length && (r[0] === k || r[0] === 'L' && K.sel === 1 && !K.belok && !K.naik)) return r.slice(1); return this.cari(m.ujung, m.sel);
    }
    pasang(k) { const m = maju(this.ujung, k), sebelum = this.rencana, q = { k, s: this.ujung, sel: m.sel, ujung: m.ujung, sebelum }; this.rencana = this.lanjutan(k, m); m.sel.forEach(c => this.tandai(c, this.keping.length)); this.keping.push(q); this.ujung = m.ujung; return q; }
    lepas() { const q = this.keping.pop(); if (!q) return null; q.sel.forEach(([x, z]) => { const d = this.isi.get(x + ',' + z); d.splice(d.findIndex(e => e[2] === this.keping.length), 1); }); this.ujung = q.s; this.rencana = q.sebelum; return q; }
    // Bintang [x, z, h, jenis]: 'r' di rel datar, 'o' di puncak putaran (dua petak x,z dan x2,z2 lewat titik tengah)
    kena([x, z, h, j]) { return this.keping.findIndex(q => j === 'o' ? q.k === 'O' && q.s.h === h && (q.sel[0][0] + q.sel[1][0]) / 2 === x && (q.sel[0][1] + q.sel[1][1]) / 2 === z : !KEPING[q.k].naik && q.k !== 'O' && q.s.h === h && q.sel.some(c => c[0] === x && c[1] === z)); }
  }
  const Rel = { ARAH, KEPING, maju, sama, Jalur };
  if (typeof module !== 'undefined') module.exports = Rel; else window.Rel = Rel;
})();
