// Tiga belas kegiatan di dapur. Tiap kegiatan mengembalikan benda dengan isi yang sama:
//   g: model di atas meja | sorot: daerah yang harus terlihat kamera | turun, geser, naik: sentuhan | langkah(dt): gerak
//   cara(): gerakan jari yang benar berikutnya, dipakai gambar tangan dan pengujian | maju(): 0 sampai 1 untuk batang kemajuan
'use strict';
K.KEGIATAN = D => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, H = PI / 2, { batas } = K, { BAHAN, angka } = window.Level, bunyi = (...a) => K.suara.main(...a);
  const pegas = u => { u = batas(u, 0, 1); return 1 - Math.pow(1 - u, 3) * Math.cos(u * 7.5); }, halus = u => u * u * (3 - 2 * u), jauh = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const REMAH = ['#FFF6E0', '#FFE9A8', '#FFFFFF'], ASAP = ['#FFFFFF', '#F4F4F4'];
  const letakBahan = n => D.tegak()
    ? Array.from({ length: n }, (_, i) => { const baris = Math.floor(i / 4), isi = Math.min(4, n - baris * 4); return [(i % 4 - (isi - 1) / 2) * 1.42, 2.75 + baris * 1.45]; })
    : Array.from({ length: n }, (_, i) => { const s = i % 2 ? 1 : -1, j = i >> 1; return [s * (3.2 + (j >> 1) * 1.55), j % 2 ? .95 : -.75]; });
  const sorotBahan = n => D.tegak() ? { x: 2.85, z1: n > 4 ? 5 : 3.55 } : { x: n > 4 ? 5.55 : 4.05, z1: 1.85 };
  const sorotBiasa = () => ({ x: D.tegak() ? 2.7 : 3.6, z1: 1.9 });
  // Warna saat dimasak: mentah pucat, matang seperti modelnya, kelewat matang jadi cokelat tua
  const matang = (m, u, lewat = 0) => { const k = halus(batas(u, 0, 1)), q = batas(lewat, 0, 1); m.material.color.setRGB(1.22 - .22 * k - .5 * q, 1.3 - .3 * k - .62 * q, 1.55 - .55 * k - .66 * q); m.material.emissive.set('#8A7A62'); m.material.emissiveIntensity = (1 - k) * .55; };
  const bahanBaru = (nama, potong) => K.buatMakanan(nama, potong, true);
  const X = {};

  // ---------- Mengambil bahan dan menaruhnya: ke wadah, ke tusukan, atau ke piring ----------
  // o: { daftar, palsu, urut, pusat(): tujuan di meja, r, terima(b, benda, n), kosong() } 
  const kumpul = (g, o) => {
    const jenis = [...new Set([...o.daftar.map(x => x.b), ...(o.palsu || [])])].map(b => { const s = o.daftar.find(x => x.b === b); return { b, potong: !!s?.potong, palsu: !s, sisa: o.daftar.filter(x => x.b === b).reduce((a, x) => a + x.n, 0) || 1, tak: !!o.tak }; });
    if (o.acak !== false) for (let i = jenis.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [jenis[i], jenis[j]] = [jenis[j], jenis[i]]; }
    let ke = 0, dapat = 0, pegang = null; const rumah = () => { const p = letakBahan(jenis.length); jenis.forEach((q, i) => { q.rumah = V(p[i][0], .1, p[i][1]); q.alas.position.set(p[i][0], 0, p[i][1]); if (q !== pegang?.q && !q.terbang) q.m.position.copy(q.rumah); }); };
    jenis.forEach((q, i) => { q.alas = K.buatTatakan(); q.m = K.buatMakanan(o.nama ? o.nama(q.b) : q.b, q.potong && (!o.nama || o.nama(q.b) === q.b)); q.s = 1; q.u = -.12 * i; q.m.scale.setScalar(.001); g.add(q.alas, q.m); }); rumah();
    const perlu = () => o.daftar[ke], habis = q => { q.habis = true; }, z = {
      jenis, tata: rumah, sorot: () => sorotBahan(jenis.length), get ke() { return ke; }, get dapat() { return dapat; },
      cari: p => { let h = null, j = 1e9; for (const q of jenis) { if (q.habis) continue; const a = D.kePiksel(q.rumah), d = jauh(a, [p.x, p.y]) / D.perSatuan(); if (d < .95 && d < j) { j = d; h = q; } } return h; },
      turun: p => { const q = z.cari(p); if (!q) return false; pegang = { q, x0: p.x, y0: p.y, u: 0, x: p.x, y: p.y, geser: false }; bunyi('ambil'); return true; },
      geser: p => { if (!pegang) return; pegang.x = p.x; pegang.y = p.y; if (jauh([p.x, p.y], [pegang.x0, pegang.y0]) > 12) pegang.geser = true; },
      naik: p => {
        const h = pegang; pegang = null; if (!h) return; const q = h.q; if (h.geser) { const a = D.kePiksel(o.pusat()), d = jauh(a, [p.x, p.y - D.angkat()]) / D.perSatuan(), d2 = jauh(a, [p.x, p.y]) / D.perSatuan(); if (Math.min(d, d2) > o.r) { pulang(q); return; } }
        z.pakai(q);
      },
      pakai: q => { // benar atau belum gilirannya
        const s = o.urut === false ? o.daftar.find(x => x.b === q.b && !x.sudah) : perlu(); if (!s) { pulang(q); return; }
        if (s.b !== q.b) {
          pulang(q); q.goyang = 1; const sebelum = o.daftar[ke - 1]; if (q.palsu) D.salah(`${D.besar(BAHAN[q.b])} tidak dipakai di resep ini`); else if (dapat && s.n > 1) D.salah(`${D.besar(BAHAN[s.b])} baru ${dapat}. Perlu ${s.n}`); else if (sebelum?.b === q.b) D.salah(`${D.besar(BAHAN[q.b])} sudah cukup. Sekarang ${BAHAN[s.b]}`); else D.salah(`Sekarang giliran ${BAHAN[s.b]}`); o.keliru?.(); return;
        }
        if (o.urut === false) s.sudah = true; dapat++; q.sisa--; const nomor = o.urut === false ? o.daftar.indexOf(s) : ke; o.hitung?.(s, dapat); if (dapat >= s.n || o.urut === false) { ke++; dapat = 0; o.lanjut?.(ke); }
        const m = q.sisa > 0 || q.tak ? K.buatMakanan(q.m.userData.nama, q.potong && q.m.userData.nama === q.b) : q.m; if (m !== q.m) { g.add(m); m.position.copy(q.m.position); m.rotation.copy(q.m.rotation); pulang(q, true); } else { q.terbang = true; habis(q); }
        o.terima(q.b, m, nomor, q.potong); if (o.daftar.length && (o.urut === false ? o.daftar.every(x => x.sudah) : ke >= o.daftar.length)) { jenis.forEach(x => { x.pergi = true; }); o.kosong(); }
      },
      langkah: (dt, t) => {
        jenis.forEach((q, i) => {
          q.u = Math.min(1, q.u + dt * 2.6); q.goyang = Math.max(0, (q.goyang || 0) - dt * 1.6); if (q.pergi) q.hilang = Math.min(1, (q.hilang || 0) + dt * 4); const k = Math.max(.001, pegas(q.u) * (1 - (q.hilang || 0))); q.alas.scale.setScalar(k);
          if (pegang?.q === q && pegang.geser) { pegang.u = Math.min(1, pegang.u + dt * 6); const w = D.keMeja(pegang.x, pegang.y - D.angkat() * pegang.u, 1.35); q.m.position.lerp(w, Math.min(1, dt * 24)); q.m.scale.setScalar(1.12); q.m.rotation.z = batas((w.x - q.m.position.x) * -.5, -.5, .5); }
          else if (!q.terbang && !q.pulang) { q.m.position.copy(q.rumah); if (pegang?.q === q) q.m.position.y += .25; q.m.position.x += Math.sin(q.goyang * 26) * q.goyang * .14; q.m.rotation.set(0, Math.sin(t * .8 + i * 2) * .22, 0); q.m.scale.setScalar(k * q.s); }
        });
      },
      sasaran: () => { const s = o.urut === false ? o.daftar.find(x => !x.sudah) : perlu(); return s && jenis.find(q => q.b === s.b); },
      cara: () => { const q = z.sasaran(); return q ? { jenis: 'seret', titik: [D.kePiksel(q.rumah), D.kePiksel(o.pusat())] } : null; }
    };
    const pulang = (q, baru) => { if (baru) { q.u = 0; q.m.rotation.set(0, 0, 0); return; } const a = q.m.position.clone(); q.pulang = true; D.animasi(.28, u => { q.m.position.lerpVectors(a, q.rumah, halus(u)); q.m.position.y += Math.sin(u * PI) * .4; }, () => { q.pulang = false; }); };
    return z;
  };

  // Masukkan bahan ke wadah. `bawa` adalah wadah dari langkah sebelumnya
  const masukWadah = (g, W, b, m, potong, n) => { // benda terbang ke atas wadah, lalu jatuh atau dituang
    const a = m.position.clone(), sudut = n * 2.4, z = V(Math.cos(sudut) * W.r * .3, W.atas() + 1.25, Math.sin(sudut) * W.r * .3), tuang = !!K.TUANG[b];
    if (tuang) { z.x = -W.r * .55; z.z = 0; z.y += .25; }
    D.animasi(.32, u => { m.position.lerpVectors(a, z, halus(u)); m.position.y += Math.sin(u * PI) * .5; m.scale.setScalar(1.05); }, () => {
      if (!tuang) { g.remove(m); W.tambah(b, potong); D.nanti(.13, () => { bunyi('cemplung', n); D.pancar(V(z.x, W.atas() + .15, z.z), 10, W.volume ? ['#' + W.warna.getHexString(), '#ffffff'] : REMAH, 2.4, 8, .5, .7); }); return; }
      let sudah = false; const c = [K.TUANG[b], K.TUANG[b], '#ffffff']; D.animasi(.75, u => { m.rotation.z = -Math.sin(Math.min(1, u * 1.6) * H) * 1.75 * (u > .8 ? (1 - u) / .2 : 1); if (u > .25 && u < .85) D.pancar(V(z.x + .5, z.y - .05, z.z), 2, c, .5, 9, .5, .8, .2); if (u > .4 && !sudah) { sudah = true; W.tambah(b); bunyi('cemplung', n); } }, () => { D.animasi(.2, u => m.scale.setScalar(Math.max(.001, 1 - u)), () => g.remove(m)); });
    });
  };
  X.M = (s, bawa) => {
    const g = new THREE.Group(), W = bawa?.jenis === s.wadah ? bawa : K.buatWadah(s.wadah); if (s.wadah === 'wajan') W.badan.rotation.y = H; g.add(W.akar); let n = 0;
    const kk = kumpul(g, { daftar: s.daftar, palsu: s.palsu, pusat: () => V(0, W.atas(), 0), r: W.r * 1.5, hitung: (x, d) => { D.resep(kk ? kk.ke : 0, d); if (x.n > 1) D.seru(String(d)); }, lanjut: k => D.resep(k, 0), keliru: () => D.intip(2.2), terima: (b, m, i, potong) => masukWadah(g, W, b, m, potong, n++), kosong: () => D.beres(1.35) });
    return { ...kk, g, wadah: W, langkah: (dt, t) => { kk.langkah(dt, t); W.gerak(dt, t); if (W.kompor) K.suara.terus('goreng', W.benda.length ? .035 : 0); }, sorot: kk.sorot, cara: kk.cara };
  };

  // ---------- Memotong ----------
  X.P = s => {
    const g = new THREE.Group(), tl = K.buatTalenan(), ps = K.buatPisau(), bg = K.potongan(s.bahan, s.n, 3.3), bahan = K.bahanMakanan(); g.add(tl, ps); const tinggi = Math.max(...bg.map(b => { b.geo.computeBoundingBox(); return b.geo.boundingBox.max.y; }));
    const keping = bg.map((b, i) => { const m = new THREE.Mesh(b.geo, bahan); m.castShadow = m.receiveShadow = true; m.position.set(b.x, .21, 0); g.add(m); return { m, x: b.x, tuju: b.x }; });
    const garis = bg.slice(1).map((b, i) => { const x = (bg[i].x + b.x) / 2 + 0, x0 = -bg.panjang / 2 + bg.panjang * (i + 1) / s.n, m = new THREE.Mesh(new THREE.BoxGeometry(.05, tinggi + .16, 2.25), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false, toneMapped: false })); m.position.set(x0, .21 + tinggi / 2, 0); m.renderOrder = 5; g.add(m); return { m, x: x0, i }; });
    let u = 0, potong = null, sudah = 0, x = 2.6, ditekan = false, tuju = garis[0]; const belum = () => garis.filter(a => !a.sudah), geserX = () => { // jarak antar keping mengikuti banyaknya potongan di antaranya
      const jarak = .2; let a = 0; const d = keping.map((k, i) => { if (i && garis[i - 1].sudah) a += jarak; return a; }), tengah = a / 2; keping.forEach((k, i) => { k.tuju = k.x + d[i] - tengah; }); garis.forEach((q, i) => { q.m.position.x = q.x + (d[i] + d[i + 1]) / 2 - tengah; }); };
    const iris = q => { if (potong || q.sudah || u < .9) return; potong = { q, u: 0, kena: false }; q.sudah = true; };
    const dekat = (p, r) => { const w = D.keMeja(p.x, p.y, tinggi * .6), d = belum().map(q => [Math.abs(q.m.position.x - w.x), q]).sort((a, b) => a[0] - b[0])[0]; return d && d[0] < r && Math.abs(w.z) < 2.4 ? d[1] : null; };
    return {
      g, sorot: sorotBiasa, maju: null, turun: p => { ditekan = true; const q = dekat(p, .75); if (q) iris(q); }, geser: p => { if (ditekan) { const q = dekat(p, .16); if (q) iris(q); } }, naik: () => { ditekan = false; },
      langkah: (dt, t) => {
        u = Math.min(1, u + dt * 2.4); const k = pegas(u); keping.forEach(o => { o.m.position.x += (o.tuju - o.m.position.x) * Math.min(1, dt * 12); if (!o.terbang) { o.m.scale.setScalar(Math.max(.001, k)); } }); tuju = belum()[0]; garis.forEach(q => { q.m.visible = !q.sudah && u > .9; q.m.material.opacity = q === tuju ? .6 + Math.sin(t * 5) * .25 : .38; });
        let py = tinggi + .32; if (potong) { potong.u += dt * 4.6; const a = potong.u; x = potong.q.m.position.x; py = a < .4 ? .24 + (tinggi + .8) * (1 - a / .4) : .24 + (tinggi + .8) * batas((a - .55) / .45, 0, 1); if (a > .38 && !potong.kena) { potong.kena = true; sudah++; geserX(); bunyi('potong', sudah); D.seru(String(sudah + 1)); D.pancar(V(x, tinggi, .4), 9, REMAH, 2, 7, .5, .7); D.goyang(.12); if (sudah === s.n - 1) { D.ucap(`Jadi ${angka(s.n)} potong`); D.beres(1.5); D.nanti(.75, () => keping.forEach((o, i) => { o.terbang = true; D.animasi(.45, v => { o.m.position.y = .21 + Math.sin(v * PI) * .7; o.m.rotation.x = v * PI * 2; }, null, i * .06); })); } } if (a >= 1) potong = null; } else x += ((tuju ? tuju.m.position.x : 3.1) - x) * Math.min(1, dt * 9);
        ps.position.set(x, py + .1, .25); ps.rotation.x = potong ? 0 : -.1 + Math.sin(t * 3) * .04; ps.visible = u > .5;
      },
      cara: () => { const q = belum()[0]; if (!q) return null; const x = q.m.position.x; return { jenis: 'ketuk', di: D.kePiksel(V(x, tinggi * .6, .2)) }; }
    };
  };

  // ---------- Menakar dengan gelas ----------
  const BUTIR = ['beras', 'tepung', 'sagu', 'kacanghijau', 'gula'], WARNA_CAIR = { air: '#58BDF0', santan: '#FFF8E6', susu: '#FFFFFF', teh: '#C8742C', sirup: '#EE3F68', sagu: '#F4F4FB' };
  X.L = s => {
    const g = new THREE.Group(), T = 2.05, R = .95, y0 = .1, warna = WARNA_CAIR[s.bahan] || K.TUANG[s.bahan], butir = BUTIR.includes(s.bahan), kaca = K.badanGelas(R, R + .04, y0 + T + .25); g.add(kaca);
    const isi = new THREE.Mesh(new THREE.CylinderGeometry(.93, .91, 1, 40).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: warna, roughness: butir ? .9 : .2 })); isi.position.y = y0; g.add(isi);
    const kel = (r, y, tebal, c, busur = PI * 2) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tebal, 8, 48, busur).rotateX(H), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.position.y = y; return m; };
    [['¼', .25], ['½', .5], ['¾', .75], ['1', 1]].forEach(([teks, v]) => { const pas = v === s.isi, y = y0 + v * T, l = kel(R + .035, y, pas ? .045 : .014, pas ? '#F2492F' : '#12404a'), k = K.buatTulisan(teks, pas ? .62 : .4, pas ? '#ffffff' : '#12404a', pas ? '#F2492F' : '#fff6e0'); k.position.set(1.42, y, .3); g.add(l, k); });
    const teko = K.buatTeko(warna, butir ? '#FFC629' : '#1FB3A6'), arus = new THREE.Mesh(new THREE.CylinderGeometry(.11, .14, 1, 14).translate(0, -.5, 0), new THREE.MeshStandardMaterial({ color: warna, roughness: .25 })); teko.position.set(.05, y0 + T + .85, 0); teko.scale.setScalar(.95); teko.rotation.z = -.05; g.add(teko, arus);
    let v = 0, tahan = false, u = 0, usai = false, buang = false, turunKe = 0; const kecil = s.isi <= .25;
    const periksa = () => {
      if (usai || buang || v < .02) return; const beda = v - s.isi; if (Math.abs(beda) <= s.longgar) { usai = true; const a = v; D.animasi(.25, k => { v = a + (s.isi - a) * k; }, () => { v = s.isi; }); bunyi('benar'); D.seru('Pas!'); D.ucap(`Pas! ${window.Level.BAHAN[s.bahan]} ${{ 1: 'satu gelas', .5: 'setengah gelas', .25: 'seperempat gelas', .75: 'tiga perempat gelas' }[s.isi]}`); D.pancar(V(0, y0 + s.isi * T, .8), 24, ['#FFC629', '#ffffff', warna], 3.4, 5, .8); D.beres(1.5); }
      else if (beda > 0) { buang = true; D.salah('Kelebihan. Dikurangi sedikit, lalu coba lagi'); const a = v; turunKe = Math.max(0, s.isi - .22); D.animasi(.7, k => { v = a + (turunKe - a) * halus(k); }, () => { buang = false; }, .35); } else D.petunjuk('Belum sampai garis merah. Tahan lagi');
    };
    return {
      g, sorot: () => ({ x: D.tegak() ? 2.4 : 3.2, z1: 1.3, y: 3.6, sempit: true }), turun: () => { if (!usai && !buang) { tahan = true; K.suara.main('ambil'); } }, geser: () => {}, naik: () => { if (tahan) { tahan = false; periksa(); } }, batal: () => { tahan = false; },
      get tahan() { return tahan; }, cukup: () => v >= s.isi - .01,
      langkah: (dt, t) => {
        u = Math.min(1, u + dt * 2.4); g.scale.setScalar(Math.max(.001, pegas(u))); const m = teko.rotation.z, tuju = tahan ? .95 : -.05; teko.rotation.z += (tuju - m) * Math.min(1, dt * 11); const alir = tahan && teko.rotation.z > .55; K.suara.terus('tuang', alir ? .16 : 0);
        if (alir) { v = Math.min(1.1, v + dt * (kecil ? .2 : .3)); if (v >= 1.1) { tahan = false; periksa(); } if (Math.random() < dt * 26) D.pancar(V(0, y0 + v * T + .1, 0), 1, [warna, '#ffffff'], 1, 6, .4, .6); }
        arus.visible = alir; arus.position.set(0, y0 + T + .8, 0); arus.scale.set(1, T + .7 - v * T, 1); isi.visible = v > .005; isi.scale.y = Math.max(.001, v * T); isi.position.y = y0;
      },
      cara: () => usai || buang ? null : { jenis: 'tahan', di: D.kePiksel(V(.8, y0 + T + .85, 0)) }
    };
  };

  // ---------- Mengaduk dan mengulek ----------
  const putarDi = (W, alat, o) => { // jari menggerakkan alat di dalam wadah
    let p0 = null, sudut0 = 0, u = 0, x = .5, z = .2, usai = false; const g = new THREE.Group(); g.add(W.akar, alat);
    const titik = p => { const w = D.keMeja(p.x, p.y, W.atas() + .15), r = Math.hypot(w.x, w.z), m = W.r * (o.sempit || .78); return r > m ? [w.x / r * m, w.z / r * m] : [w.x, w.z]; };
    return {
      g, wadah: W, sorot: sorotBiasa, maju: () => u, turun: p => { p0 = titik(p); sudut0 = Math.atan2(p0[1], p0[0]); }, naik: () => { p0 = null; },
      geser: p => { if (!p0 || usai) return; const q = titik(p), l = jauh(q, p0), a = Math.atan2(q[1], q[0]); let da = a - sudut0; if (da > PI) da -= PI * 2; if (da < -PI) da += PI * 2; p0 = q; sudut0 = a; [x, z] = q; u = Math.min(1, u + (o.hitung ? o.hitung(l, da) : l / 20)); o.gerak(l, da, q); if (u >= 1) { usai = true; p0 = null; o.jadi(); } },
      langkah: (dt, t) => { W.gerak(dt, t); alat.position.x += (x - alat.position.x) * Math.min(1, dt * 18); alat.position.z += (z - alat.position.z) * Math.min(1, dt * 18); o.langkah(dt, t, alat, u, !!p0); },
      cara: () => { if (usai) return null; const r = W.r * .55, y = W.atas() + .15; return { jenis: 'putar', titik: Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI * 2; return D.kePiksel(V(Math.cos(a) * r, y, Math.sin(a) * r)); }) }; }
    };
  };
  X.A = (s, bawa) => {
    const W = bawa || K.buatWadah('panci'), c = new THREE.Color(s.warna), awal = W.tuju.clone(); if (!W.volume) { W.volume = .3; awal.copy(c).lerp(new THREE.Color('#fff'), .3); W.warna.copy(awal); W.tuju.copy(awal); } const sd = K.buatSendok(); let bunyiKe = 0; W.api = Math.max(W.api, W.kompor ? 1.6 : 0);
    const st = putarDi(W, sd, { hitung: (l, da) => Math.abs(da) / (PI * 2) / 4 * .8 + l / 90, gerak: (l, da) => { W.laju = batas(W.laju - da * 2.2, -5, 5); bunyiKe += l; if (bunyiKe > 1.7) { bunyiKe = 0; bunyi('kresek'); } W.tuju.copy(awal).lerp(c, Math.min(1, st.maju() * 1.15)); }, jadi: () => { W.tuju.copy(c); bunyi('benar'); D.seru('Rata!'); D.beres(1); }, langkah: (dt, t, a, u, pegang) => { a.position.y = W.atas() - .25; a.rotation.set(.3 + a.position.z * .12, 0, -.28 - a.position.x * .12); if (W.kompor) { K.suara.terus('goreng', .05); if (Math.random() < dt * 5) D.asap(V((Math.random() - .5) * 1.6, W.atas() + .3, (Math.random() - .5) * 1.2)); } } }); return st;
  };
  X.U = (s, bawa) => {
    const W = bawa || K.buatWadah('cobek'), c = new THREE.Color(s.warna), ul = K.buatUlekan(); let b = 0, tekan = 0; W.warna.copy(c); W.tuju.copy(c);
    const st = putarDi(W, ul, { sempit: .62, gerak: l => { b += l; if (b > .75) { b = 0; tekan = 1; bunyi('ulek'); D.goyang(.05); D.pancar(V(ul.position.x, W.atas() + .15, ul.position.z), 3, [s.warna, '#FFE9A8'], 1.6, 7, .4, .6); } }, jadi: () => { W.benda.forEach(m => W.isi.remove(m)); W.benda = []; bunyi('benar'); D.seru('Halus!'); D.beres(1); }, langkah: (dt, t, a, u, pegang) => { tekan = Math.max(0, tekan - dt * 6); a.position.y = W.atas() + (pegang ? .02 + Math.abs(Math.sin(t * 16)) * .08 : .12); a.rotation.set(a.position.z * .16, 0, -.18 - a.position.x * .16); W.volume = u * .9; W.benda.forEach((m, i) => { const k = batas(1 - (u * 1.35 - i * .04), .001, 1); m.scale.set(m.userData.s * (1 + (1 - k) * .25) * Math.sqrt(k), m.userData.s * k, m.userData.s * (1 + (1 - k) * .25) * Math.sqrt(k)); }); } }); return st;
  };

  // ---------- Menggoreng dan membakar: balik saat matang, lalu angkat ----------
  const masak = (s, minyak) => {
    const g = new THREE.Group(), n = s.n, besar = n === 1 ? 1.5 : n === 2 ? 1.15 : n === 3 ? .98 : .84, rr = minyak ? .92 : 0, dasar = minyak ? .72 : .86; let W, pg, api;
    if (minyak) { W = K.buatWadah('wajan'); W.badan.rotation.y = H; W.volume = W.tampak = .75; W.warna.set('#FFC94A'); W.tuju.copy(W.warna); W.api = 2; W.badan.scale.setScalar(1.12); g.add(W.akar); } else { pg = K.buatPanggangan(); g.add(pg); }
    const piring = K.buatTatakan(); piring.scale.setScalar(1.75); g.add(piring); const letakPiring = () => D.tegak() ? piring.position.set(0, 0, 3.1) : piring.position.set(3.75, 0, .5); letakPiring();
    const d = Array.from({ length: n }, (_, i) => { const a = H + i / n * PI * 2, m = bahanBaru(s.bahan), c = K.buatCincin(besar * .66, .045), poros = K.sendi(g, minyak ? (n === 1 ? 0 : Math.cos(a) * rr) : (i - (n - 1) / 2) * Math.min(1.35, 3.7 / n), dasar, minyak ? (n === 1 ? 0 : Math.sin(a) * rr * .88) : 0); poros.add(m); m.scale.setScalar(besar); m.rotation.y = minyak ? a : .15; m.geometry.computeBoundingBox(); const tg = m.geometry.boundingBox.max.y * besar; m.position.y = -tg / 2; poros.position.y += tg * .28; c.visible = false; g.add(c); matang(m, 0); return { m, c, poros, y: poros.position.y, sisi: 0, u: -.45 - i * .22, muncul: 0, putar: 0, lompat: 0, tg }; });
    let angkat = 0; const siap = o => !o.selesai && o.u >= 1 && !o.gerak, px = o => D.kePiksel(o.poros.position);
    return {
      g, sorot: () => ({ x: D.tegak() ? 2.6 : 4.6, z1: D.tegak() ? 4.2 : 1.8 }), tata: () => { const a = piring.position.clone(); letakPiring(); const b = piring.position.clone().sub(a); d.forEach(o => { if (o.selesai) o.poros.position.add(b); }); },
      turun: p => {
        const o = d.filter(o => !o.selesai && !o.gerak).map(o => [jauh(px(o), [p.x, p.y]) / D.perSatuan(), o]).sort((a, b) => a[0] - b[0])[0]; if (!o || o[0] > 1.1) return; const k = o[1]; if (k.u < 1) { if (k.muncul >= 1) { k.lompat = .35; D.petunjuk('Sebentar, belum matang'); bunyi('kresek'); } return; }
        if (k.u > 4.2 && !k.telat) { k.telat = true; D.salah('Aduh, hampir gosong! Balik lebih cepat, ya'); } bunyi('balik'); k.gerak = true; k.c.visible = false; D.pancar(V(k.poros.position.x, dasar + .3, k.poros.position.z), 12, minyak ? ['#FFE08A', '#ffffff'] : ['#FF9A3D', '#FFE08A'], 2.6, 8, .5, .6);
        if (!k.sisi) { const a = k.putar; D.animasi(.5, v => { k.putar = a + PI * halus(v); k.lompat = Math.sin(v * PI) * 1.3; }, () => { k.sisi = 1; k.u = 0; k.gerak = false; k.lompat = 0; }); return; }
        const a = k.poros.position.clone(), j = angkat++, sd = n === 1 ? 0 : j / n * PI * 2, z = V(piring.position.x + Math.cos(sd) * .5 * (n > 1), .16 + (j > 2 ? .3 : 0) + k.tg / 2 * .8, piring.position.z + Math.sin(sd) * .45 * (n > 1)); k.selesai = true; D.seru(String(angkat)); D.animasi(.55, v => { k.poros.position.lerpVectors(a, z, halus(v)); k.poros.position.y += Math.sin(v * PI) * 1.4; k.m.scale.setScalar(besar * (1 - v * .15)); k.putar = PI + PI * halus(v); }, () => { bunyi('taruh', j); if (angkat === n && d.every(o => o.selesai)) D.beres(.9); });
      }, geser: () => {}, naik: () => {},
      langkah: (dt, t) => {
        W?.gerak(dt, t); pg?.panas(.8, t); const sibuk = d.filter(o => !o.selesai && o.muncul >= 1).length; K.suara.terus('goreng', sibuk ? .05 + sibuk * .025 : 0);
        d.forEach(o => {
          if (o.selesai) { o.poros.rotation.x = o.putar; return; } o.muncul = Math.min(1, o.muncul + dt * 3); if (o.muncul < 1 || !o.gerak) o.u += dt * (o.sisi ? .42 : .34); const u = Math.max(0, o.u), lewat = (u - 3.2) / 4; if (!o.gerak) { const dekat = o.sisi ? .5 + u * .5 : u * .5; matang(o.m, dekat, Math.max(0, lewat)); }
          if (o.lompat && !o.gerak) o.lompat = Math.max(0, o.lompat - dt * 1.4); const s1 = siap(o); if (s1 && !o.ting) { o.ting = true; bunyi('ting'); } if (!s1) o.ting = false; o.c.visible = s1; if (s1) { o.c.position.set(o.poros.position.x, dasar + .06, o.poros.position.z); o.c.scale.setScalar(1.02 + Math.sin(t * 7) * .07); o.c.material.color.set(o.u > 3 ? '#F2492F' : '#FFF2A0'); }
          o.poros.position.y = o.y + o.lompat + (1 - pegas(o.muncul)) * 2.5 + (minyak ? Math.sin(t * 5 + o.y * 9 + o.poros.position.x * 4) * .025 : 0) + (s1 ? Math.abs(Math.sin(t * 6)) * .1 : 0); o.poros.rotation.x = o.putar; if (Math.random() < dt * (minyak ? 7 : 3)) minyak ? D.pancar(V(o.poros.position.x + (Math.random() - .5), dasar + .05, o.poros.position.z + (Math.random() - .5) * .8), 1, ['#FFF3C0', '#ffffff'], 1.1, 6, .4, .5) : D.asap(o.poros.position);
        });
      },
      cara: () => { const o = d.find(siap); return o ? { jenis: 'ketuk', di: px(o) } : d.some(o => !o.selesai) ? { jenis: 'tunggu' } : null; }
    };
  };
  X.G = s => masak(s, true); X.B = s => masak(s, false);

  // ---------- Mengipas arang ----------
  X.F = s => {
    const g = new THREE.Group(), pg = K.buatPanggangan(), kp = K.buatKipas(); g.add(pg, kp); const n = s.n, d = Array.from({ length: n }, (_, i) => { const m = bahanBaru(s.bahan), tusuk = ['sate', 'sedaging', 'satelilit'].includes(s.bahan), k = n === 1 ? 1.9 : Math.min(1.35, 3.8 / n / 1.05); m.scale.setScalar(k); m.position.set((i - (n - 1) / 2) * Math.min(1.5, 4 / n), .84, 0); m.rotation.y = tusuk ? H * .8 : .25; g.add(m); matang(m, 0); return m; }); kp.scale.setScalar(.95);
    let u = 0, x0 = null, x = 0, arah = 0, panas = .2, usai = false, l = 0;
    return {
      g, sorot: () => ({ x: D.tegak() ? 2.6 : 3.4, z1: 2.9 }), maju: () => u, turun: p => { x0 = p.x; }, naik: () => { x0 = null; },
      geser: p => { if (x0 === null || usai) return; const dx = (p.x - x0) / D.perSatuan(); x0 = p.x; x = batas(x + dx, -2, 2); const a = Math.sign(dx), k = Math.abs(dx); l += k; if (l > .9 && a && a !== arah) { arah = a; l = 0; bunyi('kipas'); for (let i = 0; i < 4; i++) D.pancar(V((Math.random() - .5) * 3.4, .6, (Math.random() - .5) * 1.6), 2, ['#FF9A3D', '#FFD36B', '#FF5A1F'], 1.8, -1.5, .7, .55); } panas = Math.min(1, panas + k * .06); u = Math.min(1, u + Math.min(k, .8) / 24); if (u >= 1) { usai = true; bunyi('benar'); D.seru('Matang!'); D.beres(1.1); d.forEach((m, i) => D.animasi(.45, v => { m.position.y = .84 + Math.sin(v * PI) * .8; }, null, i * .08)); } },
      langkah: (dt, t) => { panas = Math.max(.15, panas - dt * .2); pg.panas(panas, t); K.suara.terus('arang', .1 + panas * .2); K.suara.terus('goreng', panas * .06); d.forEach((m, i) => matang(m, u)); kp.position.x += (x - kp.position.x) * Math.min(1, dt * 16); kp.position.set(kp.position.x, 1.05, 2.05); kp.rotation.set(-.35, 0, (x - kp.position.x) * -.8 + kp.position.x * -.12); if (Math.random() < dt * (3 + panas * 14)) D.asap(V((Math.random() - .5) * 3.4, 1.1, (Math.random() - .5) * 1.4)); },
      cara: () => { if (usai) return null; const a = D.kePiksel(V(-1.6, 1, 2)), b = D.kePiksel(V(1.6, 1, 2)); return { jenis: 'putar', titik: [a, b, a, b, a] }; }
    };
  };

  // ---------- Mengatur api ----------
  X.R = (s, bawa) => {
    const g = new THREE.Group(), W = bawa?.kompor ? bawa : K.buatWadah('panci'); if (!bawa?.kompor) { W.volume = W.tampak = .6; if (bawa) { W.warna.copy(bawa.warna); W.tuju.copy(bawa.warna); } } g.add(W.akar); W.akar.position.z = -.7; let v = 0, p0 = null, stabil = 0, usai = false, salahKe = 0;
    const { S, T, P, G, C } = K.A, kn = K.sendi(g, 0, .25, 1.75), putar = new THREE.Group(); K.jalaAlat([C('#FFF6E6', .74, .1, [0, 0, 0]), T('#3A4656', .72, .72, .1, [0, 0, -.04], [H, 0, 0], 40)], kn); K.jalaAlat([T('#FFC629', .5, .56, .3, [0, 0, .12], [H, 0, 0], 36), P('#12404a', .07, .34, [0, .26, .3])], putar); kn.add(putar); kn.rotation.x = -.75; kn.position.y = .62; K.jalaAlat([G('#C2341F', [[.001, 0], [.9, 0], [.8, .3], [.001, .3]], undefined, 32)], g).position.set(0, 0, 1.75);
    const sudutKe = i => (2 - i) * .95, nyala = [1, 2, 3].map(i => { const a = sudutKe(i), m = new THREE.Mesh(new THREE.LatheGeometry([[.001, 0], [.16, .06], [.2, .2], [.12, .4], [.001, .62]].map(q => new THREE.Vector2(...q)), 16), new THREE.MeshBasicMaterial({ color: '#FF8A1F', toneMapped: false })); m.scale.setScalar(.55 + i * .32); const r = 1.28; m.position.set(-Math.sin(a) * r, Math.cos(a) * r * .92 - .2, .1); kn.add(m); return m; }), pusat = i => { const q = nyala[i - 1].getWorldPosition(V(0, 0, 0)); q.y += .15; return D.kePiksel(q); };
    const NAMA = ['', 'kecil', 'sedang', 'besar'];
    return {
      g, wadah: W, sorot: () => ({ x: D.tegak() ? 2.6 : 3.4, z1: 2.6, y: 2 }), turun: p => { p0 = [p.x, v]; const i = [1, 2, 3].find(i => jauh(pusat(i), [p.x, p.y]) < Math.max(34, D.perSatuan() * .6)); if (i) { v = i; p0[1] = i; } bunyi('ambil'); }, geser: p => { if (p0 && !usai) { v = batas(p0[1] + (p.x - p0[0]) / D.perSatuan() / .95, 0, 3); } }, naik: () => { if (!p0) return; p0 = null; v = Math.round(v); if (v !== s.api) stabil = 0; if (v && v !== s.api) { D.petunjuk(`Itu api ${NAMA[v]}. Cari api ${NAMA[s.api]}`); if (++salahKe === 3) D.salah(`Cari api ${NAMA[s.api]}`); } },
      langkah: (dt, t) => {
        W.api += (v - W.api) * Math.min(1, dt * 8); W.gerak(dt, t); const a = sudutKe(v); putar.rotation.z += (a - putar.rotation.z) * Math.min(1, dt * 14); nyala.forEach((m, i) => { const pas = i + 1 === Math.round(v); m.material.color.set(pas ? '#FF6A1F' : i + 1 === s.api ? '#FFB347' : '#9AA7B4'); m.scale.y = (.55 + (i + 1) * .32) * (1 + (pas || i + 1 === s.api ? Math.sin(t * 8) * .1 : 0)); }); K.suara.terus('arang', v * .07); K.suara.terus('goreng', v * .03);
        if (Math.random() < dt * v * 5) D.asap(V((Math.random() - .5) * 1.7, W.atas() + .25, -.7 + (Math.random() - .5) * 1.2)); W.isi.position.y = Math.abs(Math.sin(t * 11)) * .02 * v; if (!p0 && !usai && Math.round(v) === s.api) { stabil += dt; if (stabil > .35) { usai = true; bunyi('benar'); D.seru('Pas!'); D.ucap(`Api ${NAMA[s.api]}`); D.beres(1.9); } }
      },
      selesai: () => { W.akar.position.z = 0; }, cara: () => usai ? null : { jenis: 'ketuk', di: pusat(s.api) }
    };
  };

  // ---------- Membungkus dengan daun ----------
  const ISI_DAUN = { pepes: 'ikan', otakotak: 'pempek', nagasari: 'pisang', betutu: 'ayam', pisangijo: 'pisang' };
  X.D = s => {
    const g = new THREE.Group(), hijau = s.bahan === 'pisangijo' ? '#8CCB5E' : '#4DA944', L = 3.4, Z = .62, sirip = 1.05, bahan = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: THREE.DoubleSide }), wd = (x, y, z) => Math.abs(Math.sin(x * 11)) < .16 ? '#7CC96A' : hijau;
    const lembar = (d, geser) => { const q = new THREE.PlaneGeometry(L, d, 34, 8).rotateX(-H).translate(0, 0, geser), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const u = Math.abs(a.getX(i)) / (L / 2); a.setY(i, u * u * .16); } q.computeVertexNormals(); const m = new THREE.Mesh(K.bagian(q, wd), bahan); m.castShadow = m.receiveShadow = true; return m; };
    let i = 0, W = null, jadi = 0, p0 = null, sibuk = false; const alas = K.buatTalenan(), rak = K.buatTatakan(); rak.scale.setScalar(1.75); g.add(alas, rak); const letakRak = () => D.tegak() ? rak.position.set(0, 0, 3.15) : rak.position.set(3.9, 0, .4); letakRak(); const hasil = [], panah = [-1, 1].map(z => { const m = new THREE.Mesh(K.A.datar([[-.3, 0], [.3, 0], [0, .42]], .06, .02).rotateX(-H), new THREE.MeshBasicMaterial({ color: '#FFF6E0', toneMapped: false })); m.rotation.y = z > 0 ? 0 : PI; g.add(m); return m; });
    const baru = () => { W = new THREE.Group(); W.position.y = .24; W.add(lembar(Z * 2, 0)); const isi = K.buatMakanan(ISI_DAUN[s.bahan] || 'nasi'); isi.scale.set(1.75, .95, .85); W.add(isi); W.isi = isi; W.sirip = [-1, 1].map(z => { const p = K.sendi(W, 0, 0, z * Z); p.add(lembar(sirip, z * sirip / 2)); p.z = z; p.u = 0; return p; }); g.add(W); W.u = 0; }; baru();
    const lipat = z => {
      if (sibuk || !W || W.u < .9) return; let f = W.sirip.find(q => q.z === z && !q.lipat) || W.sirip.find(q => !q.lipat); if (!f) return; f.lipat = true; const n = W.sirip.filter(q => q.lipat).length; bunyi('lipat', jadi * 2 + n); D.animasi(.38, u => { f.rotation.x = f.z * -halus(u) * (PI - .55 + n * .08); f.position.y = halus(u) * .1; }); if (n < 2) return; sibuk = true;
      const w = W; D.nanti(.5, () => { const m = K.buatMakanan(s.bahan); m.position.set(0, .22, 0); m.scale.setScalar(1.9); g.add(m); g.remove(w); W = null; bunyi('cemplung', jadi); D.pancar(V(0, .7, 0), 14, ['#A9DB7C', '#FFF6E0', '#FFC629'], 2.8, 5, .7); jadi++; D.seru(String(jadi)); hasil.push(m); D.animasi(.3, u => m.scale.setScalar(1.9 * pegas(u)), () => { const a = m.position.clone(), j = jadi - 1, z = V(rak.position.x + (s.n > 1 ? Math.cos(j * 2.1) * .45 : 0), .15 + (j > 1 ? .3 : 0), rak.position.z + (s.n > 1 ? Math.sin(j * 2.1) * .4 : 0)); D.animasi(.4, u => { m.position.lerpVectors(a, z, halus(u)); m.position.y += Math.sin(u * PI) * .8; m.scale.setScalar(1.9 - .85 * u); }, () => { sibuk = false; if (jadi === s.n) D.beres(.6); else baru(); }, .2); }); });
    };
    return {
      g, sorot: () => ({ x: D.tegak() ? 2.7 : 4.8, z1: D.tegak() ? 4.2 : 2 }), tata: () => { const a = rak.position.clone(); letakRak(); const b = rak.position.clone().sub(a); hasil.forEach(m => m.position.add(b)); }, turun: p => { p0 = p; const z = D.keMeja(p.x, p.y, .3).z; p0 = { ...p, z: z > 0 ? 1 : -1 }; }, geser: p => { if (p0 && Math.abs(p.y - p0.y) > 26) { lipat(p0.z); p0 = null; } }, naik: () => { if (p0) { lipat(p0.z); p0 = null; } },
      langkah: (dt, t) => { if (W) { W.u = Math.min(1, W.u + dt * 3); W.scale.setScalar(Math.max(.001, pegas(W.u))); } panah.forEach((m, k) => { const z = k ? 1 : -1, f = W?.sirip.find(q => q.z === z); m.visible = !!f && !f.lipat && W.u >= 1; m.position.set(0, .5, z * (1.3 - Math.abs(Math.sin(t * 3)) * .3)); }); },
      cara: () => { if (sibuk || !W || W.u < .9) return jadi === s.n ? null : { jenis: 'tunggu' }; const f = [...W.sirip].reverse().find(q => !q.lipat); if (!f) return { jenis: 'tunggu' }; return { jenis: 'seret', titik: [D.kePiksel(V(0, .3, f.z * 1.35)), D.kePiksel(V(0, .3, f.z * -.4))] }; }
    };
  };

  // ---------- Membulatkan adonan ----------
  X.O = s => {
    const g = new THREE.Group(), tp = K.buatTalenan(); g.add(tp); const n = s.n, d = Array.from({ length: n }, (_, i) => { const m = K.buatMakanan(s.bahan), tegak2 = n > 3; m.position.set(tegak2 ? (i % Math.ceil(n / 2) - (Math.ceil(n / 2) - 1) / 2) * 1.45 : (i - (n - 1) / 2) * 1.45, .2, tegak2 ? (i < Math.ceil(n / 2) ? -.6 : .62) : 0); if (tegak2 && n % 2 && i >= Math.ceil(n / 2)) m.position.x += .72; g.add(m); return { m, u: 0, muncul: -.1 * i, a: i * 1.3 }; }); let pegang = null, p0 = null, jumlah = 0, bn = 0; const siap = () => d.find(o => o.u < 1);
    const px = o => D.kePiksel(V(o.m.position.x, .55, o.m.position.z));
    return {
      g, sorot: sorotBiasa, maju: () => d.reduce((a, o) => a + o.u, 0) / n, turun: p => { p0 = [p.x, p.y]; }, naik: () => { p0 = null; pegang = null; },
      geser: p => { if (!p0) return; const l = jauh([p.x, p.y], p0) / D.perSatuan(); p0 = [p.x, p.y]; const o = d.filter(o => o.u < 1).map(o => [jauh(px(o), p0) / D.perSatuan(), o]).sort((a, b) => a[0] - b[0])[0]; if (!o || o[0] > .85) return; const k = o[1]; pegang = k; k.u = Math.min(1, k.u + l / 5.5); k.a += l * 1.6; bn += l; if (bn > 1.2) { bn = 0; bunyi('kresek'); } if (k.u >= 1) { jumlah++; bunyi('cemplung', jumlah); D.seru(String(jumlah)); D.pancar(V(k.m.position.x, .8, k.m.position.z), 12, REMAH, 2.4, 5, .6); D.animasi(.35, u => { k.m.position.y = .2 + Math.sin(u * PI) * .5; }); if (jumlah === n) D.beres(1.2); } },
      langkah: (dt, t) => d.forEach((o, i) => { o.muncul = Math.min(1, o.muncul + dt * 3); const q = 1 - o.u, k = Math.max(.001, pegas(o.muncul)) * .98; o.m.scale.set(k * (1 + q * .34 + (o === pegang ? Math.sin(t * 22) * .04 * q : 0)), k * (1 - q * .5), k * (1 - q * .12)); o.m.rotation.y = o.a; }),
      cara: () => { const o = siap(); if (!o) return null; const [x, y] = px(o), r = D.perSatuan() * .32; return { jenis: 'putar', titik: Array.from({ length: 13 }, (_, i) => [x + Math.cos(i / 12 * PI * 2) * r, y + Math.sin(i / 12 * PI * 2) * r * .7]) }; }
    };
  };

  // ---------- Menusuk sate ----------
  X.S = s => {
    const g = new THREE.Group(), tl = K.buatTalenan(), tusuk = K.jalaAlat([K.A.P('#D9AE72', .06, 4.4, [0, 0, 0], [0, 0, H]), K.A.N('#D9AE72', .06, .3, [2.36, 0, 0], [0, 0, -H], 8)]); tusuk.position.set(0, .62, 0); g.add(tl, tusuk); const n = s.daftar.length, letak = i => V(1.35 - i * (2.9 / Math.max(3, n - 1)), .62, 0);
    const kk = kumpul(g, { daftar: s.daftar, palsu: [], acak: true, pusat: () => letak(Math.min(n - 1, kk ? kk.ke : 0)), r: 2.4, lanjut: k => D.resep(k, 0), terima: (b, m, i) => { const a = m.position.clone(), z = letak(i); m.geometry.computeBoundingBox(); const t = m.geometry.boundingBox.max.y * .72 / 2; D.animasi(.5, u => { const k = halus(batas(u / .6, 0, 1)), x = 2.9; if (u < .6) { m.position.lerpVectors(a, V(x, .62 - t, 0), k); m.position.y += Math.sin(k * PI) * .6; } else m.position.x = x + (z.x - x) * halus((u - .6) / .4); m.scale.setScalar(1 - .28 * k); }, () => { bunyi('potong', i); D.pancar(V(z.x, .9, 0), 6, REMAH, 1.8, 6, .4, .6); }); }, kosong: () => { D.nanti(.7, () => { [-1, 1].forEach((z, j) => { const m = bahanBaru(s.hasil); matang(m, 0); m.scale.setScalar(.001); m.position.set(0, .22, z * .95); m.rotation.y = 0; g.add(m); D.animasi(.4, u => m.scale.setScalar(Math.max(.001, 1.7 * pegas(u))), null, j * .15); }); bunyi('benar'); }); D.beres(1.8); } });
    return { ...kk, g, sorot: () => { const q = kk.sorot(); return D.tegak() ? q : { ...q, x: Math.max(q.x, 4.05) }; }, langkah: (dt, t) => kk.langkah(dt, t), cara: kk.cara };
  };

  // ---------- Menaburi ----------
  X.Z = s => {
    const g = new THREE.Group(), pr = K.buatSaji('piring'), al = K.buatMakanan(s.alas), mk = K.buatMakanan(s.bahan), N = 190, W = { kelapa: ['#FFFFFF', [.026, .1, .026]], wijen: ['#FFF3CF', [.045, .024, .034]], cokelat: ['#5A2E18', [.032, .11, .032]] }[s.bahan], bt = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4).scale(...W[1]), new THREE.MeshStandardMaterial({ color: W[0], roughness: .6 }), N); bt.count = 0; bt.frustumCulled = false; bt.castShadow = true; al.scale.setScalar(2.35); al.position.y = .1; al.raycast = THREE.Mesh.prototype.raycast; g.add(pr, al, mk, bt); mk.scale.setScalar(.95);
    let p0 = null, x = 0, z = 1, n = 0, kena = 0, u = 0, usai = false, m1 = 0; const TARGET = 95, sinar = new THREE.Raycaster(), o = new THREE.Object3D(), jatuh = [];
    return {
      g, sorot: sorotBiasa, maju: () => kena / TARGET, turun: p => { p0 = p; }, naik: () => { p0 = null; }, geser: p => { p0 = p; },
      langkah: (dt, t) => {
        m1 = Math.min(1, m1 + dt * 2.6); g.scale.setScalar(Math.max(.001, pegas(m1))); if (p0) { const w = D.keMeja(p0.x, p0.y - D.angkat() * .5, 1.9); x += (batas(w.x, -2.2, 2.2) - x) * Math.min(1, dt * 14); z += (batas(w.z, -1.8, 2) - z) * Math.min(1, dt * 14); } const tabur = p0 && !usai; mk.position.set(x, 2, z + .1); mk.rotation.set(0, 0, tabur ? -1.15 + Math.sin(t * 34) * .22 : 0);
        if (tabur) { u += dt * 46; while (u > 1 && n < N) { u--; const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * .5, X1 = x + .3 + Math.cos(a) * r, Z1 = z + Math.sin(a) * r; sinar.set(V(X1, 2.2, Z1), V(0, -1, 0)); const h = sinar.intersectObject(al)[0]; if (h) kena++; else if (n > N * .55) continue; jatuh.push({ i: n, x: X1, z: Z1, y: 1.7, ke: h ? h.point.y + .01 : .14, r: [Math.random() * 3, a, Math.random() * 3] }); n++; bt.count = n; if (n % 7 === 0) bunyi('kresek'); } if (n >= N && kena < TARGET) kena += dt * 40; if (kena >= TARGET) { usai = true; p0 = null; bunyi('benar'); D.seru('Rata!'); D.beres(1.2); } }
        for (let i = jatuh.length - 1; i >= 0; i--) { const j = jatuh[i]; j.y = Math.max(j.ke, j.y - dt * 6.5); o.position.set(j.x, j.y, j.z); o.rotation.set(...j.r); o.updateMatrix(); bt.setMatrixAt(j.i, o.matrix); if (j.y === j.ke) jatuh.splice(i, 1); } bt.instanceMatrix.needsUpdate = true;
      },
      cara: () => usai ? null : { jenis: 'putar', titik: [[-.8, 0], [.5, -.4], [-.6, .5], [.6, .5], [-.8, 0]].map(([a, b]) => { const p = D.kePiksel(V(a - .3, 1.9, b)); return [p[0], p[1] + D.angkat() * .5]; }) }
    };
  };

  // ---------- Menuang adonan ----------
  X.C = s => {
    const g = new THREE.Group(), kp = K.buatKompor(), R = 1.12, wj = K.jalaAlat([K.A.G('#39424F', [[.001, 0], [1.6, 0], [1.72, .1], [1.86, .32], [1.8, .34], [1.64, .12], [1.55, .07], [.001, .07]], undefined, 48), K.A.P('#8A5A34', .13, 1.1, [0, .42, -2.35], [H - .2, 0, 0])], g); g.add(kp); wj.position.y = .34; kp.api(.2, 0);
    const y = .43, garis = K.buatCincin(R, .035, '#FFF6E0'); garis.position.y = y + .02; g.add(garis); const c0 = new THREE.Color(s.warna), ad = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.02, .1, 56).translate(0, .05, 0), new THREE.MeshStandardMaterial({ color: s.warna, roughness: .45 })); ad.position.y = y; ad.receiveShadow = true; g.add(ad); const teko = K.buatTeko(s.warna, '#F2492F'), arus = new THREE.Mesh(new THREE.CylinderGeometry(.1, .15, 1, 12).translate(0, -.5, 0), new THREE.MeshStandardMaterial({ color: s.warna, roughness: .4 })); teko.position.set(0, 2.35, 0); teko.scale.setScalar(.85); g.add(teko, arus);
    let r = 0, tahan = false, usai = false, buang = false, u = 0, hasil = null;
    const periksa = () => {
      if (usai || buang || r < .1) return; const beda = r - R; if (Math.abs(beda) < .13) { usai = true; bunyi('benar'); D.seru('Pas!'); const a = r; D.animasi(.25, k => { r = a + (R - a) * k; }); D.animasi(1.3, k => { ad.material.color.copy(c0).lerp(new THREE.Color('#E8AE4E'), k * .55); }, () => { hasil = K.buatMakanan(s.hasil); hasil.position.y = y; g.add(hasil); ad.visible = garis.visible = false; bunyi('cemplung', 3); D.pancar(V(0, 1, 0), 22, ['#FFC629', '#FFF6E0', s.warna], 3.4, 5, .8); D.animasi(.45, k => hasil.scale.setScalar(Math.max(.001, 2 * pegas(k)))); D.beres(1.3); }, .3); }
      else if (beda > 0) { buang = true; D.salah('Terlalu lebar. Dirapikan dulu, lalu coba lagi'); const a = r; D.animasi(.6, k => { r = a + (R * .6 - a) * halus(k); }, () => { buang = false; }, .3); } else D.petunjuk('Belum sampai garis. Tahan lagi');
    };
    return {
      g, sorot: () => ({ x: D.tegak() ? 2.6 : 3.3, z1: 1.9, y: 2.6 }), turun: () => { if (!usai && !buang) tahan = true; }, geser: () => {}, naik: () => { if (tahan) { tahan = false; periksa(); } }, batal: () => { tahan = false; }, cukup: () => r >= R - .02,
      langkah: (dt, t) => { u = Math.min(1, u + dt * 2.4); g.scale.setScalar(Math.max(.001, pegas(u))); kp.api(.2, t); teko.rotation.z += ((tahan ? .95 : -.05) - teko.rotation.z) * Math.min(1, dt * 11); teko.visible = !usai; const alir = tahan && teko.rotation.z > .55; K.suara.terus('tuang', alir ? .13 : 0); K.suara.terus('goreng', r > .1 ? .06 : 0); if (alir) { r = Math.min(1.42, Math.sqrt(r * r + dt * .5)); if (r >= 1.42) { tahan = false; periksa(); } } arus.visible = alir; arus.position.set(0, 2.3, 0); arus.scale.y = 1.85; ad.visible = r > .02 && !hasil; ad.scale.set(r, 1, r); garis.material.color.set(Math.abs(r - R) < .13 ? '#8FE36B' : '#FFF6E0'); if (r > .3 && Math.random() < dt * 5) D.asap(V((Math.random() - .5) * 1.6, .8, (Math.random() - .5) * 1.4)); },
      cara: () => usai || buang ? null : { jenis: 'tahan', di: D.kePiksel(V(.8, 2.3, 0)) }
    };
  };

  // ---------- Menata sajian ----------
  X.T = (s, _, S) => {
    const g = new THREE.Group(), sj = S.sajian, pr = K.buatSaji(sj.wadah, sj.kuah), letak = K.letakSaji(sj.wadah, sj.isi); g.add(pr); pr.isi = []; let m1 = 0;
    const hantu = sj.isi.map((o, i) => { const m = K.buatMakanan(K.namaSaji(o.b), o.potong && K.namaSaji(o.b) === o.b); m.material = new THREE.MeshBasicMaterial({ color: '#12404a', transparent: true, opacity: .3, depthWrite: false, toneMapped: false }); m.castShadow = m.receiveShadow = false; const [x, y, z, k] = letak[i]; m.position.set(x, y + .02, z); m.scale.setScalar(k * .98); m.rotation.y = i * .9 - .4; pr.add(m); return m; });
    const kk = kumpul(g, { daftar: sj.isi.map(o => ({ ...o, n: 1 })), palsu: [], urut: false, nama: K.namaSaji, pusat: () => V(0, .4, 0), r: 2.6, terima: (b, m, i) => { const a = m.position.clone(), [x, y, z, k] = letak[i], ry = m.rotation.y; g.remove(m); pr.add(m); pr.isi.push(m); D.animasi(.42, u => { m.position.lerpVectors(a, V(x, y, z), halus(u)); m.position.y += Math.sin(u * PI) * .9; m.scale.setScalar(1 + (k - 1) * u); m.rotation.set(0, ry + (i * .9 - .4 - ry) * u, 0); }, () => { hantu[i].visible = false; bunyi('taruh', pr.isi.length); D.pancar(V(x, y + .5, z), 9, REMAH, 2, 5, .5, .7); }); }, kosong: () => D.beres(1) });
    return { ...kk, g, piring: pr, sorot: kk.sorot, langkah: (dt, t) => { m1 = Math.min(1, m1 + dt * 2.6); pr.scale.setScalar(Math.max(.001, pegas(m1))); kk.langkah(dt, t); hantu.forEach((m, i) => { m.material.opacity = .24 + Math.sin(t * 4 + i) * .08; }); }, cara: kk.cara };
  };

  // ---------- Masak bebas: bahan apa saja ----------
  X.bebas = s => {
    const g = new THREE.Group(), W = K.buatWadah('wajan'), sd = K.buatSendok(); W.badan.rotation.y = H; g.add(W.akar, sd); let isi = [], p0 = null, a0 = 0, x = .5, z = .3, n = 0;
    const kk = kumpul(g, { daftar: [], palsu: s.bahan, acak: false, tak: true, pusat: () => V(0, W.atas(), 0), r: 2.2, terima: () => {}, kosong: () => {} });
    kk.pakai = q => { if (isi.length >= 14) { D.petunjuk('Wajannya sudah penuh. Ayo sajikan!'); q.goyang = 1; } else { isi.push(q.b); const m = K.buatMakanan(q.b); m.position.copy(q.m.position); g.add(m); masukWadah(g, W, q.b, m, false, n++); D.isiBebas(isi.length); } const a = q.m.position.clone(); q.pulang = true; q.u = .2; D.animasi(.15, u => q.m.position.lerpVectors(a, q.rumah, u), () => { q.pulang = false; }); };
    const titik = p => { const w = D.keMeja(p.x, p.y, W.atas() + .1), r = Math.hypot(w.x, w.z), m = W.r * .78; return { r, q: r > m ? [w.x / r * m, w.z / r * m] : [w.x, w.z] }; };
    return {
      ...kk, g, wadah: W, isi: () => isi, sorot: kk.sorot, cara: () => null,
      turun: p => { if (kk.turun(p)) return; const { r, q } = titik(p); if (r < 2) { p0 = q; a0 = Math.atan2(q[1], q[0]); [x, z] = q; } }, geser: p => { if (!p0) return kk.geser(p); const { q } = titik(p), a = Math.atan2(q[1], q[0]); let d = a - a0; if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; a0 = a; p0 = q;[x, z] = q; W.laju = batas(W.laju - d * 2.2, -6, 6); if (W.volume || !isi.length) return; }, naik: p => { if (p0) p0 = null; else kk.naik(p); },
      langkah: (dt, t) => { kk.langkah(dt, t); W.gerak(dt, t); sd.position.x += (x - sd.position.x) * Math.min(1, dt * 18); sd.position.z += (z - sd.position.z) * Math.min(1, dt * 18); sd.position.y = W.atas() - .15; sd.rotation.set(.3, 0, -.4 - sd.position.x * .12); K.suara.terus('goreng', isi.length ? .05 : 0); if (isi.length && Math.random() < dt * 4) D.asap(V(0, W.atas() + .4, 0)); }
    };
  };
  X.pegas = pegas; X.halus = halus; X.ASAP = ASAP; return X;
};
