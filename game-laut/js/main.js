// Alur permainan: level, kapal selam, taman laut, dan semua layar.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, { HEWAN, DUNIA, TAHAP, JUMLAH_LEVEL } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, jari = matchMedia('(pointer: coarse)').matches;
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.05;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, .5, 420); K.buatDunia(adegan);
  const pentas = new THREE.Group(), pajang = new THREE.Group(); adegan.add(pentas, pajang); const buang = K.buangBenda; // pentas: benda kegiatan, pajang: yang dipamerkan di layar awal dan layar menang

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {}, warna: 0, hias: [] };
  try { const d = JSON.parse(localStorage.getItem('laut-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.warna = K.batas(d.warna | 0, 0, 5); if (Array.isArray(d.hias)) kemajuan.hias = d.hias.filter(h => Array.isArray(h) && (K.JENIS_KARANG.includes(h[0]) || h[0] >= 0 && h[0] < 20) && isFinite(h[1]) && isFinite(h[2])); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('laut-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined; // level pertama tiap perairan selalu terbuka
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;
  const lulus = tahap => HEWAN.map((_, d) => d).filter(d => kemajuan.bintang[d * 5 + tahap] !== undefined); // 1: sudah ditemukan, 4: hiasannya didapat, 5: tinggal di taman

  // ---------- Kapal selam dan Kancil ----------
  let kapal; const mahkota = K.buatMahkota(); mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02);
  const pasangKapal = i => { const lama = kapal?.akar; kapal = K.buatKapal(i); kapal.kancil.kepala.add(mahkota); if (lama) { kapal.akar.position.copy(lama.position); kapal.akar.rotation.copy(lama.rotation); buang(lama); } kapal.akar.rotation.order = 'YXZ'; adegan.add(kapal.akar); };
  const pakaiMahkota = () => { mahkota.visible = dapatMahkota(); }; pasangKapal(kemajuan.warna); pakaiMahkota();

  // ---------- Partikel ----------
  const NP = 340, partikel = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 7, 5), new THREE.MeshBasicMaterial({ fog: false }), NP), daftarP = [], bantu = new THREE.Object3D();
  partikel.frustumCulled = false; adegan.add(partikel);
  for (let i = 0; i < NP; i++) { daftarP.push({ u: 0, p: V(0, 0, 0), v: V(0, 0, 0), g: 0, s: 1, lama: 1 }); partikel.setColorAt(i, new THREE.Color('#fff')); }
  let iP = 0;
  const PESTA = ['#ff5a4d', '#ffc629', '#38c6b8', '#7d6bff', '#ff8fb3', '#fff6e0'], warnaP = new THREE.Color();
  const pancar = (pos, n, warna, laju = 3, g = 6, lama = .8, s = 1) => {
    for (let i = 0; i < n; i++) {
      const o = daftarP[iP], a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), l = laju * (.5 + Math.random() * .6);
      o.p.copy(pos); o.v.set(Math.sin(b) * Math.cos(a) * l, Math.cos(b) * l + laju * .4, Math.sin(b) * Math.sin(a) * l);
      o.g = g; o.u = o.lama = lama * (.7 + Math.random() * .6); o.s = s; partikel.setColorAt(iP, warnaP.set(warna[i % warna.length])); iP = (iP + 1) % NP;
    }
    partikel.instanceColor.needsUpdate = true;
  };
  const gerakPartikel = dt => {
    partikel.visible = daftarP.some(o => o.u > 0); if (!partikel.visible) return;
    daftarP.forEach((o, i) => {
      if (o.u > 0) { o.u -= dt; o.v.y -= o.g * dt; o.v.multiplyScalar(1 - dt * 1.2); o.p.addScaledVector(o.v, dt); }
      bantu.position.copy(o.p); bantu.scale.setScalar(o.u > 0 ? o.s * Math.min(1, o.u / o.lama * 2) : 0);
      bantu.updateMatrix(); partikel.setMatrixAt(i, bantu.matrix);
    });
    partikel.instanceMatrix.needsUpdate = true;
  };

  // ---------- Tampilan ----------
  let hapusPetunjuk = 0;
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const gambarHewan = n => `gambar/hewan/${n}.webp`, gambarMakanan = n => `gambar/makanan/${n}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`, gambarHiasan = n => `gambar/hiasan/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(5, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = (...id) => id.forEach(i => $(i).classList.remove('mati'));
  const kartu = teks => { $('kartu-teks').textContent = teks; }, petunjuk = teks => { $('petunjuk').textContent = teks; hapusPetunjuk = t + 4.5; };
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };
  const besar = s => s[0].toUpperCase() + s.slice(1);

  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'main', level = 1, S = window.Level.susun(1), t = 0, tugas = [], gerak = [], salah = 0, jumlahBintang = 3, lanjutKe = 1, senang = 0, diam = 0, bebas = false;
  let st = null, ke = 0, selesaiLangkah = false, pilih = null, pamer = null; const tekanTombol = new Set(); // st: kegiatan yang sedang dimainkan
  const nanti = (d, f) => tugas.push({ s: t + d, f }), tegak = () => innerWidth < innerHeight * .95;
  const animasi = (lama, f, akhir, tunda = 0) => gerak.push({ u: -tunda / lama, lama, f, akhir });

  // ---------- Kamera: jaraknya dihitung supaya semua yang penting terlihat di area kosong layar ----------
  const kam = { jarak: 16, naik: .3, ox: 0, oy: 0, sudut: 0, x: 0, y: 0, z: 0 }, kamTuju = { ...kam }, area = { x: 0, y: 0, w: 1, h: 1 };
  const aturArea = () => {
    const W = innerWidth, H = innerHeight, pendek = H < 520, m = layar === 'main' || layar === 'jeda', b = m && !$('hud').classList.contains('mati') ? $('kartu').offsetTop + $('kartu').offsetHeight : 0; // offset, bukan getBoundingClientRect, supaya animasi turunnya tidak ikut terhitung
    if (b) area.dasarKartu = b; const atas = (area.dasarKartu || 80) + (pendek ? 4 : 10), pilihan = !$('pilihan').classList.contains('mati'), dasar = pilihan ? H - $('pilihan').getBoundingClientRect().top + 8 : !$('rak').classList.contains('mati') ? (pendek ? 84 : 112) : st?.maju ? (pendek ? 30 : 50) : pendek ? 8 : 20;
    if (m) Object.assign(area, { x: 6, y: atas, w: W - 12, h: H - atas - dasar });
    else if (tegak() && layar === 'menang') { const a = $('menang-piala').getBoundingClientRect().bottom + 10, b = [...document.querySelectorAll('#barang-level button:not(.mati), #lanjut')].map(e => e.getBoundingClientRect().top).filter(y => y > a); Object.assign(area, { x: 8, y: a, w: W - 16, h: Math.max(90, Math.min(...b, H) - a - 10) }); }
    else if (tegak()) Object.assign(area, { x: 8, y: H * .3, w: W - 16, h: H * .3 });
    else Object.assign(area, { x: W * (pendek ? .5 : .45), y: H * .16, w: W * (pendek ? .48 : .53), h: H * .76 });
  };
  const sorotKini = () => {
    if ((layar === 'main' || layar === 'jeda') && st) return st.sorot(); if (!pamer) return { titik: [[-2.5, 0, 1], [2.5, 0, 1], [0, 3.4, 0]], naik: .12, sudut: 0, kapal: null };
    const x = pamer.lebar / 2, y = pamer.tinggi, kecil = tegak(); return { titik: [[-x, 1.2, .5], [x, 1.2, .5], [-x, y, 0], [x, y, 0]], naik: .1, sudut: 0, kapal: [-x - (kecil ? .9 : 1.7), kecil ? 1.7 : 2.1, kecil ? 1.2 : .4] };
  };
  let letakKapal = null;
  const bingkaiKamera = () => {
    const W = innerWidth, H = innerHeight, f = tegak() ? 40 : 30, o = sorotKini(), P = o.titik.slice(); letakKapal = o.kapal; if (o.kapal) { const [x, y, z] = o.kapal; P.push([x - 1.5, y - 1, z], [x - 1.5, y + 1.7, z], [x + 1.4, y + 1.7, z]); }
    kamTuju.naik = o.naik; kamTuju.sudut = o.sudut; const n = P.length; kamTuju.x = P.reduce((a, p) => a + p[0], 0) / n; kamTuju.y = P.reduce((a, p) => a + p[1], 0) / n; kamTuju.z = P.reduce((a, p) => a + p[2], 0) / n;
    const s = Math.sin(o.naik), c = Math.cos(o.naik), sa = Math.sin(o.sudut), ca = Math.cos(o.sudut), F = H / (2 * Math.tan(f * PI / 360)), Q = P.map(([x, y, z]) => { x -= kamTuju.x; y -= kamTuju.y; z -= kamTuju.z; const m = x * sa + z * ca; return [x * ca - z * sa, y * c - m * s, y * s + m * c]; });
    const ukur = D => { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const [x, y, m] of Q) { const w = Math.max(.5, D - m), X = x / w * F, Y = y / w * F; a = Math.min(a, X); b = Math.max(b, X); d = Math.min(d, Y); e = Math.max(e, Y); } return [a, b, d, e]; };
    let lo = 5, hi = 90; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, [a, b, d, e] = ukur(m); if (b - a > area.w || e - d > area.h) lo = m; else hi = m; } const [a, b, d, e] = ukur(hi);
    kamera.fov = f; kamera.aspect = W / H; kamTuju.jarak = hi; kamTuju.ox = W / 2 + (a + b) / 2 - (area.x + area.w / 2); kamTuju.oy = H / 2 - (d + e) / 2 - (area.y + area.h / 2);
  };
  const gerakKamera = (dt, langsung) => {
    bingkaiKamera(); const e = langsung ? 1 : 1 - Math.exp(-dt * 4.2); if ((layar === 'judul' || layar === 'menang') && !tenang) kamTuju.sudut = Math.sin(t * .4) * .09; for (const k in kam) kam[k] += (kamTuju[k] - kam[k]) * e;
    kamera.position.set(kam.x + Math.sin(kam.sudut) * Math.cos(kam.naik) * kam.jarak, kam.y + Math.sin(kam.naik) * kam.jarak, kam.z + Math.cos(kam.sudut) * Math.cos(kam.naik) * kam.jarak); kamera.lookAt(kam.x, kam.y, kam.z);
    kamera.setViewOffset(innerWidth, innerHeight, kam.ox, kam.oy, innerWidth, innerHeight); kamera.updateMatrixWorld(); adegan.fog.near = kam.jarak + 1; adegan.fog.far = kam.jarak + 34;
  };
  const kePiksel = p => { const v = p.clone().project(kamera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const bidik = new THREE.Raycaster(), titikL = new THREE.Vector2(), bidang = new THREE.Plane();
  const keRata = (x, y, n, d, cad) => { titikL.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); bidik.setFromCamera(titikL, kamera); bidang.normal.copy(n); bidang.constant = -d; return bidik.ray.intersectPlane(bidang, V(0, 0, 0)) || cad; };
  const keBidang = (x, y, tinggi) => { const p = keRata(x, y, V(0, 1, 0), tinggi, V(0, tinggi, 0)); p.x = K.batas(p.x, -60, 60); p.z = K.batas(p.z, -14, 12); return p; }; // titik di bidang mendatar
  const keTegak = (x, y, z) => { const p = keRata(x, y, V(0, 0, 1), z, V(0, 1, z)); p.x = K.batas(p.x, -60, 60); p.y = K.batas(p.y, .1, 14); return p; }; // titik di bidang tegak
  const perSatuan = () => innerHeight / (2 * Math.tan(kamera.fov * PI / 360) * kam.jarak); // piksel tiap satuan

  // ---------- Hubungan dengan kegiatan ----------
  const hati = (p, n) => pancar(p.clone().add(V(0, .6, .8)), n, ['#FF5E7E', '#FF9CB5', '#FFC629'], 3, -.8, 1.3, 1.3);
  const D = {
    tegak, kePiksel, keBidang, keTegak, perSatuan, pancar, seru, petunjuk, nanti, animasi, besar, hati, area, simpan, get kapal() { return kapal; }, t: () => t, angkat: () => jari ? 38 : 6, girang: () => senang > 0, selesai: () => selesaiLangkah,
    kartu: teks => { kartu(teks); kartuBaru(); }, gantiKapal: i => { kemajuan.warna = i; pasangKapal(i); simpan(); }, hias: () => kemajuan.hias, warga: () => lulus(5), halamanTaman: n => $('hewan-lain').classList.toggle('mati', n < 2), tinggiRak: () => innerHeight - $('rak').getBoundingClientRect().top,
    kilat: () => { const k = $('kilat'); k.classList.remove('nyala'); void k.offsetWidth; k.classList.add('nyala'); },
    gelap: p => { if (!p) { sembunyi('gelap'); return; } tampil('gelap'); const [x, y] = kePiksel(p.clone().setY(p.y + .3)); $('gelap').style.transform = `translate(${x}px,${y}px) scale(${perSatuan() * (5.4 - S.dunia * .14) / 100})`; },
    salah: teks => { salah++; jumlahBintang = salah <= 1 ? 3 : salah <= 4 ? 2 : 1; gambarBintang(); petunjuk(teks); K.suara.main('keliru'); K.suara.ucap(teks); diam = 0; },
    hitung: (a, b) => { $('resep').innerHTML = `<span class="hitung">${a}/${b}</span>`; },
    pesanan: d => { $('resep').innerHTML = d.map(x => `<span class="chip${x.sudah >= x.n ? ' sudah' : ' kini'}"><img src="${gambarMakanan(x.b)}" alt="${K.SEBUT_MAKANAN[x.b]}"><b>${x.sudah}/${x.n}</b></span>`).join(''); },
    pilihan: (daftar, awal, pilihF, sudahF) => {
      pilih = { daftar, sudahF }; $('pilihan').className = 'warna'; $('pilihan').innerHTML = daftar.map((q, i) => `<button data-i="${i}" aria-pressed="${q.nilai === awal}" style="background:${q.warna}" aria-label="Warna ${q.sebut}"></button>`).join('') + '<button id="pakai" class="besar">Pilih ini</button>';
      $('pilihan').onclick = e => { const b = e.target.closest('button'); if (!b || selesaiLangkah) return; diam = 0; if (b.id === 'pakai') { sembunyi('pilihan'); pilih = null; sudahF(); return; } [...$('pilihan').querySelectorAll('[data-i]')].forEach(x => x.setAttribute('aria-pressed', x === b)); pilihF(daftar[+b.dataset.i].nilai); }; aturArea();
    },
    beres: d => { if (selesaiLangkah) return; selesaiLangkah = true; senang = d + .4; sembunyi('tangan'); nanti(d, langkahBerikut); }
  };
  const X = K.KEGIATAN(D), { pegas, halus } = X;

  // ---------- Satu level ----------
  const gambarTitik = () => { $('titik').innerHTML = S.langkah.length > 1 ? S.langkah.map((_, i) => `<i class="${i < ke ? 'sudah' : i === ke ? 'kini' : ''}"></i>`).join('') : ''; };
  const kartuBaru = () => { $('kartu').classList.remove('mati', 'baru'); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); };
  const lepasKegiatan = () => { if (!st) return; st.tutup?.(); buang(st.g); st = null; };
  const lepasPamer = () => { [...pajang.children].forEach(buang); pamer = null; };
  const bersihkan = () => { tugas = []; gerak = []; lepasKegiatan(); lepasPamer(); [...pentas.children].forEach(buang); selesaiLangkah = false; senang = 0; diam = 0; pilih = null; tekanTombol.clear(); D.gelap(null); sembunyi('tangan', 'rak', 'pilihan'); petunjuk(''); kapal.akar.scale.setScalar(1); };
  const pasangPanggung = s => K.pasangTema(adegan, S.dunia, s.luas || 0, s.k === 'tanam' || s.k === 'tebak' ? 8 : 6.4);
  const siapkan = l => {
    level = l; bersihkan(); S = window.Level.susun(l); salah = 0; jumlahBintang = 3; ke = -1;
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang();
  };
  const langkahBerikut = () => {
    lepasKegiatan(); if (fase !== 'main') return; ke++;
    if (ke >= S.langkah.length) { fase = 'akhir'; $('resep').innerHTML = ''; gambarTitik(); menang(); return; }
    const s = S.langkah[ke]; kapal.akar.scale.setScalar(1); selesaiLangkah = false; diam = level <= 3 || ke === 0 ? 4 : 0; petunjuk(''); $('resep').innerHTML = ''; pasangPanggung(s); kartu(s.kata); gambarTitik(); st = X[s.k](s, S); st.s = s; pentas.add(st.g); kartuBaru(); aturArea(); gerakKamera(0, true); K.suara.ucap(s.kata);
  };
  // Yang dipamerkan di layar awal dan layar menang: hewan, hiasan, atau piala
  const pameran = o => {
    lepasPamer(); const w = new THREE.Group(); pajang.add(w); let h = null, lebar = 4, tinggi = 3.6;
    if (o.piala) { o.piala.forEach((m, i) => { m.scale.setScalar(i ? .8 : .95); m.position.set(o.piala.length > 1 ? (i ? 1.5 : -1.3) : 0, i ? 1.4 : .6, 0); w.add(m); }); tinggi = 4.4; lebar = o.piala.length > 1 ? 5.4 : 3.2; }
    else if (o.hiasan !== undefined) { const m = K.buatHiasan(o.hiasan); m.scale.setScalar(1.25); m.position.y = .9; w.add(m); tinggi = 4; lebar = 3.6; }
    else { h = K.buatHewan(o.hewan); const k = Math.min(4 / Math.max(h.ukuran.z, h.ukuran.x * .8), 3.2 / h.ukuran.y); h.akar.scale.setScalar(k); h.akar.position.y = 2.5 - (h.kotak.min.y + h.kotak.max.y) / 2 * k; w.add(h.akar); lebar = Math.max(h.ukuran.z, h.ukuran.x * .9) * k; tinggi = 2.5 + h.ukuran.y * k / 2 + .2; }
    pamer = { w, h, lebar, tinggi, u: 0, putar: !h };
  };
  const menang = () => {
    if (layar !== 'main') { if (layar === 'jeda') tugas.push({ s: t + .1, f: menang }); return; }
    layar = 'menang'; fase = 'tamat'; const n = jumlahBintang, w = S.dunia, baru = kemajuan.bintang[level] === undefined;
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul'); K.pasangTema(adegan, w, 0, 6.4);
    const dapat = baru && selesai(w) === 10, juara = baru && dapatMahkota(), nama = DUNIA[w].nama, cerita = S.tahap === 3 ? `${K.SEBUT_HIASAN[S.d]} sekarang bisa dipasang di tamanmu.` : S.tahap === 4 ? `${S.cerita} Sekarang ia tinggal di tamanmu.` : S.cerita; pakaiMahkota();
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    pameran(dapat ? { piala: [K.buatPiala(w), ...(juara ? [K.buatMahkota()] : [])] } : S.tahap === 3 ? { hiasan: S.d } : { hewan: S.d });
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat mahkota!' : dapat ? 'Kamu dapat piala!' : S.judul; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? 'Seratus level selesai! Kancil sekarang memakai mahkotamu.' : dapat ? `10 level di ${nama} selesai semua` : cerita;
    document.querySelector('[data-lemari]').classList.toggle('mati', !dapat); document.querySelector('[data-taman]').classList.toggle('mati', S.tahap < 3); document.querySelector('[data-buku]').classList.toggle('mati', S.tahap !== 0); aturArea(); gerakKamera(0, true); K.suara.main(dapat ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus level selesai semua. Kamu dapat mahkota!' : dapat ? `Selamat! Kamu dapat piala ${nama}.` : `${S.judul} ${cerita}`);
  };

  // ---------- Taman laut ----------
  const isiRak = () => { const ada = lulus(4); $('rak-isi').innerHTML = [...K.JENIS_KARANG.map(j => [j, K.SEBUT_KARANG[j]]), ...ada.map(d => [d, K.SEBUT_HIASAN[d]])].map(([j, n]) => `<button data-h="${j}" aria-label="Pasang ${n}"><img src="${gambarHiasan(j)}" alt="" width="120" height="120"></button>`).join('') + (ada.length < 20 ? `<p>Cari harta karun untuk hiasan baru</p>` : ''); $('rak-isi').scrollLeft = 0; };
  const bukaTaman = () => {
    bersihkan(); bebas = true; S = { ...window.Level.susun(1), dunia: Math.floor((kemajuan.terakhir - 1) / 10) }; K.pasangTema(adegan, S.dunia, 0, 13); layar = 'main'; fase = 'main'; $('hud').classList.add('bebas'); sembunyi('judul', 'menang', 'bintang', 'level', 'titik', 'layar-jeda'); tampil('hud', 'rak'); $('resep').innerHTML = ''; isiRak(); st = X.taman({ k: 'taman' }, S); st.s = { k: 'taman' }; pentas.add(st.g);
    kartu('Taman lautmu'); petunjuk(lulus(5).length ? 'Pilih hiasan di bawah, atau ketuk hewannya' : 'Pilih hiasan di bawah untuk mulai menghias'); kartuBaru(); K.suara.mulai(); aturArea(); gerakKamera(0, true); document.activeElement?.blur();
  };

  // ---------- Mulai level ----------
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); bebas = false; $('hud').classList.remove('bebas'); tampil('bintang', 'level', 'titik'); siapkan(l); layar = 'main'; fase = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'buku', 'lemari'); tampil('hud'); K.suara.mulai(); langkahBerikut(); document.activeElement?.blur();
  };

  // ---------- Layar pilih level, buku hewan, lemari piala, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); aturArea(); };
  const GEMBOK = '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>';
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, w) => `<section style="--atas-dunia:${T.air[0]};--rumput:${T.pasir[1]}"><h3>${DUNIA[w].nama}${selesai(w) === 10 ? `<img src="${gambarHadiah(w + 1)}" alt=", piala didapat">` : ''}<small>${DUNIA[w].daerah}</small></h3>${[0, 1].map(k => `<p>${HEWAN[w * 2 + k].nama}</p><div>${Array.from({ length: 5 }, (_, i) => {
      const l = w * 10 + k * 5 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}, ${TAHAP[i]}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : GEMBOK}</span></button>`;
    }).join('')}</div>`).join('')}</section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const bukaBuku = () => { bukaLembar('buku'); const ada = lulus(1); $('buku-jumlah').textContent = `${ada.length} dari 20 hewan sudah ketemu`; $('buku-isi').innerHTML = HEWAN.map((s, d) => ada.includes(d) ? `<button data-d="${d}"><img src="${gambarHewan(d + 1)}" alt="" loading="lazy" width="300" height="240"><b>${s.nama}</b><em>${DUNIA[d >> 1].nama}</em><span>${s.ukuran}</span></button>` : `<div><img src="${gambarHewan(d + 1)}" alt="" loading="lazy" width="300" height="240"><b>???</b><span>Cari di level ${d * 5 + 1}</span></div>`).join(''); $('buku-gulir').scrollTop = 0; };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotakP = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotakP('mahkota', dapatMahkota(), 'Mahkota Kancil', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + DUNIA.map((d, i) => kotakP(i + 1, selesai(i) === 10, d.nama, selesai(i) === 10 ? 'Tamat!' : `${selesai(i)} dari 10 level`)).join(''); $('lemari-gulir').scrollTop = 0;
  };
  const lepasJari = () => { if (jariKini === null) return; jariKini = null; st?.naik({ x: -999, y: -999 }); };
  const jedakan = () => {
    if (layar !== 'main') return; lepasJari(); tekanTombol.clear(); st?.tombol?.(null); layar = 'jeda'; sembunyi('hud', 'tangan'); tampil('layar-jeda'); $('jeda-teks').textContent = bebas ? 'Tamanmu tersimpan. Boleh lanjut atau keluar.' : `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`; $('ulangi').classList.toggle('mati', bebas);
    K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); aturArea(); document.activeElement?.blur(); };

  // ---------- Kendali ----------
  let jariKini = null; const P = e => ({ x: e.clientX, y: e.clientY }), bisa = () => layar === 'main' && fase === 'main' && st && !selesaiLangkah;
  const ARAH = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, 1], KeyS: [0, -1] };
  const kirimArah = () => { const a = [0, 0]; tekanTombol.forEach(k => { a[0] += ARAH[k][0]; a[1] += ARAH[k][1]; }); st?.tombol?.(tekanTombol.size ? a : null); };
  addEventListener('keydown', e => { if (e.code === 'Escape') { if (['peta', 'buku', 'lemari'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); } else if (ARAH[e.code] && layar === 'main' && st?.tombol) { e.preventDefault(); diam = 0; tekanTombol.add(e.code); kirimArah(); } });
  addEventListener('keyup', e => { if (tekanTombol.delete(e.code)) kirimArah(); }); addEventListener('blur', () => { tekanTombol.clear(); kirimArah(); });
  $('layar').addEventListener('pointerdown', e => {
    if (layar === 'menang') { pancar(keTegak(e.clientX, e.clientY, 1), 24, PESTA, 4.2, 1, 1, 1.1); K.suara.main('letus'); return; } // sentuh di mana saja: gelembung warna
    if (jariKini !== null || !bisa()) return; try { $('layar').setPointerCapture(e.pointerId); } catch { /* abaikan */ } jariKini = e.pointerId; diam = 0; sembunyi('tangan'); st.turun(P(e));
  });
  $('layar').addEventListener('pointermove', e => { if (jariKini === e.pointerId && bisa()) { diam = 0; st.geser(P(e)); } });
  const angkat = e => { if (jariKini !== e.pointerId) return; jariKini = null; diam = 0; if (layar === 'main') st?.naik(e.type === 'pointercancel' ? { x: -999, y: -999 } : P(e)); };
  $('layar').addEventListener('pointerup', angkat); $('layar').addEventListener('pointercancel', angkat);
  $('kartu').addEventListener('click', () => K.suara.ucap($('kartu-teks').textContent));
  $('rak-isi').addEventListener('click', e => { const b = e.target.closest('button'); if (b && bebas && layar === 'main') st.tambah(isNaN(b.dataset.h) ? b.dataset.h : +b.dataset.h); }); $('hewan-lain').addEventListener('click', () => { if (bebas) st.lain(); });
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar', 'buka-taman'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(kemajuan.terakhir)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-buku', 'buka-buku2'].forEach(i => $(i).addEventListener('click', bukaBuku)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari)); $('buka-taman').addEventListener('click', bukaTaman);
  $('barang-level').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('buku' in b.dataset) bukaBuku(); else if ('lemari' in b.dataset) bukaLemari(); else bukaTaman(); });
  ['peta-kembali', 'buku-kembali', 'lemari-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar)); $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  const urutan = {}; $('buku-isi').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d, s = HEWAN[d], n = urutan[d] = ((urutan[d] ?? -1) + 1) % 3; b.querySelector('span').textContent = s.cerita[n]; K.suara.mulai(); K.suara.main('hewan', K.batas(K.BESAR_HEWAN[d] / 2, 0, 1)); K.suara.ucap(`${s.nama}. ${s.cerita[n]}`); }); // sentuh kartu: suara dan cerita berikutnya
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  $('suara').addEventListener('click', () => { const s = K.suara.ganti(); $('suara').classList.toggle('senyap', s); $('suara').setAttribute('aria-label', s ? 'Nyalakan suara' : 'Matikan suara'); }); $('suara').classList.toggle('senyap', K.suara.senyap);

  // ---------- Gambar tangan: muncul kalau anak diam sekitar 8 detik ----------
  let tanganU = 0; const gerakTangan = dt => {
    if (!bisa() || jariKini !== null || pilih) { sembunyi('tangan'); if (!pilih) return; diam += dt; if (diam > 9) { diam = 0; petunjuk('Ketuk salah satu, lalu tekan Pilih ini'); } return; } diam += dt; if (diam < 8) return; const c = st.cara(); if (!c || ['tunggu', 'tombol'].includes(c.jenis)) { sembunyi('tangan'); return; }
    tampil('tangan'); tanganU += dt; const T = c.titik || [c.di], n = T.length - 1; let x, y, s = 1; if (!n) { [x, y] = T[0]; s = 1 - .16 * Math.max(0, Math.sin(tanganU * 5)); } else { const u = tanganU * (c.jenis === 'gosok' ? 1.6 : .62) % (n + .5), i = Math.min(n - 1, Math.floor(u)), f = halus(Math.min(1, u - i)); x = T[i][0] + (T[i + 1][0] - T[i][0]) * f; y = T[i][1] + (T[i + 1][1] - T[i][1]) * f; if (c.jenis === 'seret') y -= D.angkat() * f; }
    $('tangan').style.transform = `translate(${x}px,${y}px) scale(${s})`;
  };

  // ---------- Gerak tiap bingkai ----------
  let kembang = 0;
  const langkah = dt => {
    t += dt; const siap = tugas.filter(o => o.s <= t); if (siap.length) { tugas = tugas.filter(o => o.s > t); siap.forEach(o => o.f()); }
    [...gerak].forEach(g => { g.u += dt / g.lama; if (g.u < 0) return; g.f(Math.min(1, g.u)); if (g.u >= 1) { gerak.splice(gerak.indexOf(g), 1); g.akhir?.(); } }); if (hapusPetunjuk && t > hapusPetunjuk) { $('petunjuk').textContent = ''; hapusPetunjuk = 0; }
    senang = Math.max(0, senang - dt); const girang = senang > 0 || layar === 'menang'; st?.langkah(dt);
    if (pamer) { pamer.u = Math.min(1, pamer.u + dt * 1.2); pamer.w.scale.setScalar(Math.max(.001, layar === 'menang' ? pegas(pamer.u) : 1)); pamer.w.rotation.y = pamer.putar ? t * .7 : 0; if (pamer.h) { pamer.h.akar.rotation.y = -.75 + Math.sin(t * .5) * .2; pamer.h.gerak(t, { laju: .5, senang: layar === 'menang' ? .5 : 0 }); } }
    gerakPartikel(dt); gerakKamera(dt); if (!st?.menyelam) { kapal.akar.visible = !!letakKapal; if (letakKapal) { kapal.akar.position.set(letakKapal[0], letakKapal[1] + (girang ? Math.abs(Math.sin(t * 4)) * .25 : 0), letakKapal[2]); kapal.akar.rotation.set(0, pamer ? .55 : .62, 0); kapal.akar.scale.setScalar(pamer ? 1 : .82); kapal.gerak(t, { laju: .1, senang: girang }); } } else kapal.akar.visible = true;
    K.gerakDunia(t, kamera.position.x);
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .75; pancar(V((Math.random() - .5) * 8, 2.8 + Math.random() * 1.8, -3 - Math.random() * 2), 30, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 4.4, 1, 1.4, 1.3); K.suara.main('letus'); }
    gerakTangan(dt); document.body.classList.toggle('main', layar === 'main' || layar === 'jeda');
  };
  const gambar = () => { render.info.reset(); render.render(adegan, kamera); };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.75 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TURUNAN = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let turun = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { turun = K.batas(localStorage.getItem('laut-mutu') | 0, 0, TURUNAN.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TURUNAN[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('laut-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
    sebelumnya = 0;
    // Bila dua kali tidak menolong, penyebabnya bukan gambar (misalnya mode hemat baterai), jadi berhenti menurunkan
    if (rata > 1 / 48 && turun < TURUNAN.length && siaSia < 2) { sebelumnya = rata; TURUNAN[turun++](); ukur(); }
  };
  // Layar 120 atau 144 Hz: gambar tiap dua penyegaran, karena laju yang tetap terasa lebih halus
  let pembagi = 1, giliran = 0, segar = 0; const jarakSegar = [];
  const ukurLayar = ms => {
    if (segar) jarakSegar.push(ms - segar); segar = ms; if (jarakSegar.length < 90) return;
    const d = jarakSegar.sort((a, b) => a - b)[9]; jarakSegar.length = 0; pembagi = K.batas(Math.round(1000 / 60 / d - .15), 1, 3);
  };
  const bingkai = ms => {
    if (henti) return; requestAnimationFrame(bingkai);
    if (K.hemat) { ukurLayar(ms); if (++giliran % pembagi) return; }
    const nyata = (ms - akhir) / 1000; akhir = ms;
    if (nyata <= 0 || nyata > 1 || ['peta', 'buku', 'lemari', 'jeda'].includes(layar)) return;
    langkah(Math.min(nyata, .05)); if (K.hemat && nomor++ % 2 === 0) render.shadowMap.needsUpdate = true;
    gambar(); nilaiKelancaran(nyata);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { jedakan(); K.suara.jeda(); } else if (layar === 'menang') K.suara.mulai(); });
  addEventListener('resize', () => { aturArea(); gerakKamera(0, true); });

  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; };
  const layarAwal = () => { bersihkan(); bebas = false; layar = 'judul'; fase = 'awal'; tulisMain(); const a = lulus(1); K.pasangTema(adegan, Math.floor((kemajuan.terakhir - 1) / 10), 0, 6.4); pameran({ hewan: a.length ? a[a.length - 1] : 8 }); aturArea(); langkah(.016); gerakKamera(0, true); };
  ukur(); layarAwal();
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    sembunyi('layar-jeda'); tampil('judul'); layarAwal();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.LAUT = {
    langkah, mainkan, adegan, render, kamera, bukaTaman, kePiksel, area, gambar: () => { render.shadowMap.needsUpdate = true; gambar(); }, berhenti: () => { henti = true; },
    st: () => st, cara: () => st && fase === 'main' && !selesaiLangkah ? st.cara() : null,
    status: () => ({ layar, fase, level, ke, k: st?.s?.k, nama: S.nama, salah, bintang: jumlahBintang, kartu: $('kartu-teks').textContent, resep: $('resep').textContent, petunjuk: $('petunjuk').textContent, selesaiLangkah, gerak: gerak.length })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
