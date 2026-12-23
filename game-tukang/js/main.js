// Alur permainan: merobohkan, menyusun balok, menguji bangunan, bangun bebas, dan semua layar.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, { BENTUK, WARNA, DUNIA, JUMLAH_LEVEL, simetri } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, URUT = Object.keys(BENTUK);
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true; render.autoClear = false; render.info.autoReset = false;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.03;
  K.pakaiPantulan(K.pantulan(render));

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, .5, 420); K.buatDunia(adegan);
  // Lapisan depan: kotak balok dan contoh, satuannya piksel layar (y ke atas dari tepi atas)
  const depan = new THREE.Scene(), lensa = new THREE.OrthographicCamera(0, 1, 0, -1, -600, 600), lampuDepan = new THREE.DirectionalLight('#fff3dc', 2.5); lampuDepan.position.set(-5, 9, 10); depan.add(lampuDepan, new THREE.HemisphereLight('#ffffff', '#d9c7a0', 1.25));
  const kancil = K.buatKancil(), mahkota = K.buatMahkota(), helm = K.buatHelm(); adegan.add(kancil.akar);
  helm.position.set(0, .2, -.02); helm.rotation.x = -.12; kancil.kepala.add(helm); mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02); kancil.kepala.add(mahkota); // mahkota dipakai setelah 100 level tamat
  const tapak = new THREE.Group(), rencana = new THREE.Group(), pinggir = new THREE.Group(), melayang = new THREE.Group(); adegan.add(tapak, rencana, pinggir, melayang);
  const teman = {}, warga = () => teman[S.warga] ||= (t => { t.akar.visible = false; adegan.add(t.akar); return t; })(K.buatTeman(S.warga));
  const derek = K.buatDerek(), mobil = K.buatMobil(); derek.akar.visible = mobil.akar.visible = false; adegan.add(derek.akar, mobil.akar);

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {} };
  try { const d = JSON.parse(localStorage.getItem('tukang-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('tukang-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined; // level pertama tiap dunia selalu terbuka
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;
  const pakaiTopi = () => { mahkota.visible = dapatMahkota(); helm.visible = !mahkota.visible; }; pakaiTopi();

  // ---------- Partikel ----------
  const NP = 340, partikel = new THREE.InstancedMesh(new THREE.PlaneGeometry(.18, .18), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), NP), daftarP = [], bantu = new THREE.Object3D();
  partikel.frustumCulled = false; adegan.add(partikel);
  for (let i = 0; i < NP; i++) { daftarP.push({ u: 0, p: V(0, 0, 0), v: V(0, 0, 0), g: 0, s: 1, lama: 1 }); partikel.setColorAt(i, new THREE.Color('#fff')); }
  let iP = 0;
  const PESTA = ['#ff5a4d', '#ffc629', '#38c6b8', '#7d6bff', '#ff8fb3', '#fff6e0'], DEBU = ['#f5e6c8', '#e2cda4', '#ffffff'], warnaP = new THREE.Color();
  const pancar = (pos, n, warna, laju = 3, g = 6, lama = .8, s = 1, datar = 1) => {
    for (let i = 0; i < n; i++) {
      const o = daftarP[iP], a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), l = laju * (.5 + Math.random() * .6);
      o.p.copy(pos); o.v.set(Math.sin(b) * Math.cos(a) * l, (Math.cos(b) * l + laju * .4) * datar, Math.sin(b) * Math.sin(a) * l);
      o.g = g; o.u = o.lama = lama * (.7 + Math.random() * .6); o.s = s; partikel.setColorAt(iP, warnaP.set(warna[i % warna.length])); iP = (iP + 1) % NP;
    }
    partikel.instanceColor.needsUpdate = true;
  };
  const gerakPartikel = (dt, t) => {
    partikel.visible = daftarP.some(o => o.u > 0); if (!partikel.visible) return;
    daftarP.forEach((o, i) => {
      if (o.u > 0) { o.u -= dt; o.v.y -= o.g * dt; o.v.multiplyScalar(1 - dt * 1.2); o.p.addScaledVector(o.v, dt); }
      bantu.position.copy(o.p); bantu.rotation.set(t * 5 + i, t * 4 + i * 2, i); bantu.scale.setScalar(o.u > 0 ? o.s * Math.min(1, o.u / o.lama * 2) : 0);
      bantu.updateMatrix(); partikel.setMatrixAt(i, bantu.matrix);
    });
    partikel.instanceMatrix.needsUpdate = true;
  };
  const debu = p => { for (const s of [-1, 1]) pancar(V(p.x + s * p.w * .4, p.y + .08, (p.d || 1) / 2 + p.z), 7, DEBU, 1.8, 1.5, .55, .8, .25); };

  // ---------- Tampilan ----------
  let hapusPetunjuk = 0;
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const gambarBentuk = n => `gambar/bentuk/${n}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(5, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = id => $(id).classList.remove('mati');
  const kartu = (teks, bantuan = false) => { $('kartu').classList.toggle('bantu', bantuan); $('kartu-teks').textContent = teks; }, petunjuk = teks => { $('petunjuk').textContent = teks; hapusPetunjuk = t + 7; };
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };

  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'susun', level = 1, S = window.Level.susun(1), t = 0, tugas = [], salah = 0, jumlahBintang = 3, pesta = false, lanjutKe = 1, senang = 0, diam = 0, bantuPenuh = false, bebas = false, warnaBebas = 'M';
  let tempat = [], butir = [], antre = [], pasang = [], seret = null, gerak = [], contoh = null, puing = [], pameran = [], uji = null, lampuNyala = 0, urutan = 0; // tempat: lubang rencana; butir: balok di kotak; pasang: balok terpasang
  const nanti = (d, f) => tugas.push({ s: t + d, f }), tegak = () => innerWidth < innerHeight * .95;
  const animasi = (lama, f, akhir, tunda = 0) => gerak.push({ u: -tunda / lama, lama, f, akhir });
  const pegas = u => { u = K.batas(u, 0, 1); return 1 - Math.pow(1 - u, 3) * Math.cos(u * 7.5); }, halus = u => u * u * (3 - 2 * u);

  // ---------- Tata letak layar dan kamera ----------
  const kotak = { x: 0, y: 0, w: 1, h: 1, kolom: 2, baris: 3, sel: 90 }, area = { x: 0, y: 0, w: 1, h: 1 }; let papanKotak = null, papanContoh = null;
  const papanBulat = (w, h, r, warna, bawah) => {
    const g = new THREE.Group(), s = (y, c, z) => { const q = new THREE.Shape(); q.moveTo(r, 0); q.lineTo(w - r, 0); q.quadraticCurveTo(w, 0, w, r); q.lineTo(w, h - r); q.quadraticCurveTo(w, h, w - r, h); q.lineTo(r, h); q.quadraticCurveTo(0, h, 0, h - r); q.lineTo(0, r); q.quadraticCurveTo(0, 0, r, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(q, 10), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.position.set(0, -h + y, z); g.add(m); };
    s(-6, bawah, -401); s(0, warna, -400); return g;
  };
  const lepasPapan = g => { if (g) { g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); depan.remove(g); } };
  const jari = matchMedia('(pointer: coarse)').matches;
  const aturLetak = () => {
    const W = innerWidth, H = innerHeight, n = bebas ? 12 : 6, adaKotak = layar === 'main' || layar === 'jeda' ? ['susun', 'bebas'].includes(fase) : false, pendek = H < 520, atasHud = pendek ? 60 : jari ? 100 : 78;
    if (tegak()) {
      kotak.kolom = bebas ? 4 : 3; kotak.baris = n / kotak.kolom; kotak.sel = Math.min((W - 24) / kotak.kolom, H * (bebas ? .3 : .27) / kotak.baris, 130); kotak.w = kotak.sel * kotak.kolom + 8; kotak.h = kotak.sel * kotak.baris + 8; kotak.x = (W - kotak.w) / 2; kotak.y = H - kotak.h - 18;
      const bawah = bebas ? 150 : 0; Object.assign(area, { x: 6, y: atasHud + 130, w: W - 12, h: (adaKotak ? kotak.y : H - 120) - atasHud - 150 - bawah });
    } else {
      kotak.kolom = bebas ? 3 : 2; kotak.baris = n / kotak.kolom; const y0 = jari ? (pendek ? 88 : 104) : 80; kotak.sel = Math.min((H - y0 - 22) / kotak.baris, W * (bebas ? .27 : .23) / kotak.kolom, 150); kotak.w = kotak.sel * kotak.kolom + 8; kotak.h = kotak.sel * kotak.baris + 8; kotak.x = W - kotak.w - 14; kotak.y = y0 + (H - y0 - 16 - kotak.h) / 2;
      const kanan = adaKotak ? kotak.w + 26 : 0; Object.assign(area, { x: 8, y: atasHud, w: W - kanan - 16, h: H - atasHud - (bebas ? 84 : fase === 'jadi' ? 92 : pendek ? 18 : 46) });
    }
    if (layar === 'judul') { if (tegak()) Object.assign(area, { x: 0, y: H * .33, w: W, h: H * .27 }); else Object.assign(area, { x: W * .45, y: H * .2, w: W * .55, h: H * .7 }); }
    if (layar === 'menang') { if (tegak()) Object.assign(area, { x: 0, y: H * .36, w: W, h: H * .32 }); else Object.assign(area, { x: W * .46, y: H * .2, w: W * .52, h: H * .7 }); }
    if (S.mode?.includes('c') && layar === 'main' && !bebas && fase === 'susun') { const q = tegak() ? 0 : ukuranContoh() + 8; area.x += q; area.w -= q; if (tegak()) { area.y += 40; area.h -= 40; } }
    const akar = document.documentElement.style; akar.setProperty('--tengah', `${tegak() ? W / 2 : (W - (adaKotak ? kotak.w + 14 : 0)) / 2}px`); akar.setProperty('--lebar-kartu', `${Math.max(240, tegak() ? W - 24 : W - (adaKotak ? kotak.w + 14 : 0) - (pendek || W < 1000 ? 300 : 420))}px`); akar.setProperty('--dasar', `${tegak() && adaKotak ? (bebas ? H - 190 : H - kotak.y + 14) : pendek ? 10 : bebas ? 92 : 20}px`); akar.setProperty('--lebar-area', `${tegak() ? W : W - kotak.w - 14}px`);
    if (bebas && adaKotak && tegak()) $('alat-bebas').style.bottom = `${H - kotak.y + 16}px`; else $('alat-bebas').style.bottom = '';
    lepasPapan(papanKotak); papanKotak = null; if (adaKotak) { papanKotak = papanBulat(kotak.w, kotak.h, 26, '#fff1d0', '#d9b77c'); papanKotak.position.set(kotak.x, -kotak.y, 0); depan.add(papanKotak); }
    lepasPapan(papanContoh); papanContoh = null; if (contoh && adaKotak) { const u = ukuranContoh(), [x, y] = letakContoh(); papanContoh = papanBulat(u, u, 24, '#fff1d0', '#d9b77c'); papanContoh.position.set(x, -y, 0); depan.add(papanContoh); const B = contoh.userData; contoh.position.set(x + u / 2, -y - u / 2 - 4, -100); B.k = Math.min(u * .78 / (B.S.sisi * 2.1), u * .78 / (B.S.atas - B.S.bawah + .4)); }
    letakButir();
  };
  const ukuranContoh = () => Math.min(190, innerWidth * (tegak() ? .34 : .2), innerHeight * .42), letakContoh = () => tegak() ? [12, 190] : [12, innerHeight - ukuranContoh() - 18];
  const kam = { x: 0, y: 2, jarak: 20, ox: 0, oy: 0, putar: 0, naik: .16 }, kamTuju = { ...kam };
  const bingkaiKamera = () => { // memilih jarak supaya bangunan pas di dalam area
    const H = innerHeight, W = innerWidth, f = tegak() ? 46 : 30, sungai = S.jenis === 'j'; let kiri = -S.sisi - (tegak() ? 2.1 : 2.6), kanan = -kiri, atas = Math.max(S.atas + .3, 2.7), bawah = S.bawah - .4;
    if (fase === 'robohkan') { kiri = derek.akar.position.x - 4.4; kanan = Math.max(S.lama.sisi + 1, 3.5); atas = 8; bawah = Math.min(-.3, bawah); }
    if (bebas) { kiri = -6.9; kanan = 6.4; if (fase !== 'robohkan') { atas = 6.6; bawah = -.5; } else kiri = -11; }
    if (['jadi', 'uji'].includes(fase) && layar !== 'judul' && !bebas) { const j = S.jenis; if (j === 'j') { kanan = Math.max(kanan, S.dek + 3); kiri = -kanan; atas = Math.max(atas, 3.4); } if (j === 'k') { kanan = 6.5; kiri = -6.5; atas += 2.4; } if (j === 't') atas += 2.5; }
    const ppu = Math.max(8, Math.min(area.w / (kanan - kiri), area.h / (atas - bawah), 92)); kamera.fov = f; kamera.aspect = W / H;
    kamTuju.jarak = H / (2 * Math.tan(f * PI / 360) * ppu) + 1; kamTuju.x = (kiri + kanan) / 2; kamTuju.y = (atas + bawah) / 2; kamTuju.ox = W / 2 - (area.x + area.w / 2); kamTuju.oy = H / 2 - (area.y + area.h / 2); kamTuju.naik = sungai ? .27 : .17;
  };
  const gerakKamera = (dt, langsung) => {
    bingkaiKamera(); const e = langsung ? 1 : 1 - Math.exp(-dt * 3.4); kamTuju.putar = ['jadi', 'uji', 'tamat'].includes(fase) && layar !== 'judul' && !bebas ? (S.jenis === 'j' || S.jenis === 'k' ? Math.sin(t * .6) * .3 - .1 : Math.sin(t * .55) * .62) : layar === 'judul' ? Math.sin(t * .35) * .3 - .12 : seret || fase === 'robohkan' ? 0 : Math.sin(t * .5) * .035;
    if (tenang) kamTuju.putar *= .3; for (const k in kam) kam[k] += (kamTuju[k] - kam[k]) * e;
    kamera.position.set(kam.x + Math.sin(kam.putar) * Math.cos(kam.naik) * kam.jarak, Math.max(.9, kam.y + Math.sin(kam.naik) * kam.jarak), Math.cos(kam.putar) * Math.cos(kam.naik) * kam.jarak); kamera.lookAt(kam.x, kam.y, 0);
    kamera.setViewOffset(innerWidth, innerHeight, kam.ox, kam.oy, innerWidth, innerHeight); kamera.updateMatrixWorld(); adegan.fog.near = kam.jarak + 28; adegan.fog.far = kam.jarak + 125;
  };
  const kePiksel = p => { const v = p.clone().project(kamera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const bidik = new THREE.Raycaster(), titik = new THREE.Vector2(), bidang = new THREE.Plane(V(0, 0, 1), 0), arahkan = (x, y) => { titik.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); bidik.setFromCamera(titik, kamera); };
  const keDunia = (x, y, z) => { arahkan(x, y); bidang.constant = -z; return bidik.ray.intersectPlane(bidang, V(0, 0, 0)) || V(0, 0, z); };
  const perSatuan = z => innerHeight / (2 * Math.tan(kamera.fov * PI / 360) * Math.max(1, kam.jarak - z)); // piksel tiap satuan

  // ---------- Kotak balok ----------
  const kotakBatas = p => p.r % 2 ? [p.h0, p.w0] : [p.w0, p.h0], kunciBalok = p => [p.b, p.w0, p.h0, +!!p.m, p.l].join();
  const buatButir = p => {
    const g = new THREE.Group(), miring = new THREE.Group(), m = new THREE.Mesh(K.geoBalok(p.b, p.w0, p.h0, Math.min(p.d, 1.5), p.m), K.bahanBalok(p.c)); miring.rotation.set(.2, -.38, 0); miring.add(m); g.add(miring); depan.add(g);
    return { ...p, g, jala: m, u: 0, goyang: 0, putarKe: p.r * PI / 2, sel: 0 };
  };
  const selKe = i => [kotak.x + 4 + (i % kotak.kolom + .5) * kotak.sel, kotak.y + 4 + (Math.floor(i / kotak.kolom) + .5) * kotak.sel];
  const letakButir = () => butir.forEach(b => { if (!b) return; const [x, y] = selKe(b.sel), [w, h] = kotakBatas(b), besar = Math.max(w, h); b.k = kotak.sel * .72 * Math.pow(Math.min(1, besar / 5), .36) / (besar + Math.min(b.d, 1.5) * .22); b.x = x; b.y = y; });
  const siap = s => s.p.sangga.every(i => S.isi.has(i)), cocokBentuk = (b, p) => kunciBalok(b) === kunciBalok(p), cocokPutar = (b, p) => (b.r - p.r) % simetri(p.b) === 0;
  const bisaCocok = (b, p) => cocokBentuk(b, p) && (S.mode.includes('p') || cocokPutar(b, p)); // tanpa tantangan putar, arah balok harus sudah sama
  const isiKotak = () => { // mengisi sel kosong; selalu ada balok yang sudah bisa dipasang
    for (let i = 0; i < 6; i++) if (!butir[i] && antre.length) {
      const ada = butir.some(b => b && !b.palsu && tempat.some(s => !s.isi && siap(s) && bisaCocok(b, s.p))); let j = 0;
      if (!ada) { j = antre.findIndex(p => !p.palsu && tempat.some(s => !s.isi && siap(s) && bisaCocok(p, s.p))); if (j < 0) j = 0; }
      const b = buatButir(antre.splice(j, 1)[0]); b.sel = i; butir[i] = b;
    }
    letakButir();
  };
  const buangButir = () => { butir.forEach(b => b && depan.remove(b.g)); butir = []; antre = []; if (seret?.m) melayang.remove(seret.m); seret = null; $('layar').classList.remove('seret'); };
  const kocok = d => { for (let i = d.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; } return d; };

  // ---------- Menyiapkan level ----------
  const BAYANG = '#24466E', rusak = c => ({ C: '#A08468', A: '#97A0A8', D: '#6B7680', L: '#8A97A3' })[c] || ['#B0A08C', '#A5988A', '#BCAF9C', '#9E938B'][c.charCodeAt(0) % 4];
  const buangTempat = () => { tempat.forEach(s => { rencana.remove(s.G.g); s.G.tepi.geometry.dispose(); s.G.tepi.material.dispose(); s.G.isi.material.dispose(); }); tempat = []; };
  const bersihkan = () => {
    tugas = []; gerak = []; pesta = false; uji = null; lampuNyala = 0; buangButir(); melayang.clear(); buangTempat(); tapak.clear(); tapak.position.set(0, 0, 0); tapak.rotation.set(0, 0, 0); pasang = []; puing.forEach(o => adegan.remove(o.m)); puing = []; pameran.forEach(m => adegan.remove(m)); pameran = [];
    pinggir.traverse(o => o.geometry?.dispose()); pinggir.clear(); if (contoh) { contoh.traverse(o => o.geometry?.dispose()); depan.remove(contoh); contoh = null; } derek.akar.visible = mobil.akar.visible = false; Object.values(teman).forEach(t => { t.akar.visible = false; }); sembunyi('aksi', 'tangan', 'alat-bebas'); petunjuk(''); lampu(false);
  };
  const lampu = nyala => { const m = K.bahanBalok('L'); m.color.set(nyala ? '#FFD45E' : WARNA.L); m.emissive.set(nyala ? '#FF9A1F' : '#000000'); m.emissiveIntensity = nyala ? .45 : 0; };
  const NAMA_WARGA = [['Kura', 'kura'], ['Monyet', 'monyet'], ['Kelinci', 'kelinci'], ['Ayam', 'ayam'], ['Gajah', 'gajah'], ['Beruang', 'beruang'], ['Berang', 'beruang'], ['Penguin', 'penguin'], ['Burung', 'ayam'], ['Lebah', 'beruang'], ['Es', 'penguin'], ['Iglo', 'penguin']];
  const siapkan = l => {
    level = l; bersihkan(); S = window.Level.susun(l); S.isi = new Set(); const n = S.nama; S.warga = (NAMA_WARGA.find(([a]) => n.includes(a)) || [0, K.TEMAN[(l * 5 + 3) % K.TEMAN.length]])[1];
    K.pasangTema(adegan, S.dunia, S.g, S.dalam, S.sisi); salah = 0; jumlahBintang = 3; urutan = 0; diam = 0; bantuPenuh = false; senang = 0;
    if (S.g) { const dek = Math.max(...S.daftar.filter(p => Math.abs(p.y) < .01 && !p.l).map(p => p.w), S.g) / 2; S.dek = dek; const X = K.TEMA[S.dunia]; // jalan landai di dua ujung jembatan
      K.jala([-1, 1].map(s => { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(s * 1.9, 0); f.lineTo(0, .5); return K.bagian(new THREE.ExtrudeGeometry(f, { depth: 2.4, bevelEnabled: false }).translate(s * (dek + .03), 0, -1.2), X.jalan); }), pinggir, K.bahanDua).castShadow = false; }
    const xk = S.g ? S.g / 2 + 1.5 : S.sisi + 1.55, zk = S.g ? 2.3 : 1.1; S.xk = xk; kancil.akar.position.set(-xk, 0, zk); kancil.akar.rotation.y = .5; kancil.akar.visible = true; const w = warga(); w.akar.visible = true; w.akar.scale.setScalar(.92); w.akar.position.set(xk, 0, zk); w.akar.rotation.y = -.5;
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang();
  };
  const taruhJadi = (p, acak) => { const m = acak || K.jalaBalok(p); m.position.copy(K.pusat(p)); m.rotation.z = p.r * PI / 2; tapak.add(m); const o = { p, m, denyut: 0 }; pasang.push(o); return o; };
  const jatuhkan = (p, tunda, suara) => { const o = taruhJadi(p), y = o.m.position.y; o.m.visible = false; animasi(.34, u => { o.m.visible = true; o.m.position.y = y + (1 - u * u) * 3.4; }, () => { o.m.position.y = y; o.denyut = 1; if (suara) K.suara.main('pasang', urutan++ % 10); debu(p); }, tunda); return o; };

  const mulaiSusun = () => {
    fase = 'susun'; kancil.akar.position.x = -S.xk; const awal = new Set(); if (S.mode.includes('m')) [...S.daftar].sort((a, b) => a.l - b.l || a.y - b.y).forEach(p => { if (p.x < -.05 && p.sangga.every(i => awal.has(i))) awal.add(p.i); });
    const bayang = S.mode.includes('s'); if (S.mode.includes('c')) { contoh = new THREE.Group(); const isi = new THREE.Mesh(K.satukan(S.daftar), K.bahanSatu()); isi.position.y = -(S.atas + S.bawah) / 2; contoh.add(isi); contoh.userData = { S, k: 10 }; contoh.scale.setScalar(.001); depan.add(contoh); }
    S.daftar.forEach(p => { if (awal.has(p.i)) { S.isi.add(p.i); return; }
      const G = K.buatTempat(p); if (bayang) { G.isi.material.color.set(BAYANG); G.isi.material.opacity = p.l ? .5 : .82; G.isi.material.depthWrite = !p.l; if (!p.l) G.tepi.visible = false; } G.g.scale.setScalar(.001); rencana.add(G.g); tempat.push({ p, G, isi: false, bayang, u: -p.y * .12 - Math.random() * .1 - .1, sorot: 0 }); });
    if (awal.size) { let k = 0; S.daftar.filter(p => awal.has(p.i)).sort((a, b) => a.l - b.l || a.y - b.y).forEach(p => jatuhkan(p, .15 + k++ * .09)); }
    // Urutan balok: acak, tetapi penyangga selalu datang lebih dulu
    const sisa = S.daftar.filter(p => !awal.has(p.i)), sudah = new Set(awal), daftar = []; while (sisa.length) { const boleh = sisa.filter(p => p.sangga.every(i => sudah.has(i))), p = boleh[Math.random() * boleh.length | 0] || sisa[0]; sisa.splice(sisa.indexOf(p), 1); sudah.add(p.i); daftar.push({ ...p }); }
    if (S.mode.includes('p')) { let ada = 0; daftar.forEach((p, i) => { const n = simetri(p.b); if (n > 1 && !p.l && (Math.random() < .6 || !ada && i > 1)) { p.r = (p.r + 1 + (Math.random() * (n - 1) | 0)) % 4; ada++; } }); if (!ada) { const p = daftar.find(p => simetri(p.b) > 1); if (p) p.r = (p.r + 1) % 4; } }
    if (S.mode.includes('e')) { // balok pengecoh: bentuk yang tidak ada di rencana
      const ada = new Set(S.daftar.map(p => p.b)), lain = kocok(['sv', 'se', 'kt', 'bt', 'jg', 'sl', 'st', 'lk', 'tr'].filter(b => !ada.has(b))).slice(0, 2); lain.forEach((b, i) => daftar.splice(1 + i * 2, 0, { b, x: 0, y: 0, w: 1.6, h: 1.4, w0: 1.6, h0: b === 'lk' || b === 'bt' ? 1.6 : 1.3, d: 1.4, z: 0, c: 'OUTPKB'[Math.random() * 6 | 0], r: 0, m: false, l: 0, palsu: true })); }
    antre = daftar; isiKotak(); aturLetak(); const m = S.mode; diam = level === 1 ? 6 : 0;
    petunjuk(m.includes('p') ? 'Ketuk balok untuk memutarnya' : m.includes('s') ? 'Tebak baloknya dari bayangan' : m.includes('c') ? 'Lihat contohnya, lalu buat yang sama' : m.includes('m') ? 'Buat sisi kanan sama dengan sisi kiri' : m.includes('e') ? 'Awas, ada balok yang tidak dipakai' : level <= 2 ? 'Seret balok ke tempat yang bentuknya sama' : '');
    kartu(`Ayo bangun ${S.nama}!`); $('kartu').classList.remove('fakta', 'mati', 'baru'); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); K.suara.ucap(`Ayo bangun ${S.nama}! ${$('petunjuk').textContent}`);
  };

  // ---------- Merobohkan dengan bola ----------
  const ayun = { sudut: 0, laju: 0, pegang: false, lepas: false, kali: 0, tamat: 0 };
  const mulaiRobohkan = (daftar, warna) => {
    fase = 'robohkan'; puing = daftar.map(p => { const m = new THREE.Mesh(K.geoBalok(p.b, p.w0, p.h0, p.d, p.m), warna ? K.bahanBalok(warna(p.c)) : K.bahanBalok(p.c)); m.castShadow = m.receiveShadow = true; m.position.copy(K.pusat(p)); m.rotation.z = p.r * PI / 2; adegan.add(m); return { p, m, v: V(0, 0, 0), q: V(0, 0, 0), gerak: false, diam: 0 }; });
    const sisi = Math.max(...daftar.map(p => Math.abs(p.x) + p.w / 2)); S.lama = { sisi, atas: Math.max(...daftar.map(p => p.y + p.h)) }; Object.assign(ayun, { sudut: -.05, laju: 0, pegang: false, lepas: false, kali: 0, tamat: 0, lama: 0, seru: false }); derek.akar.position.set(-sisi - 1.5, 0, 0); derek.akar.visible = true; const y0 = 14; animasi(.9, u => { derek.akar.position.y = (1 - pegas(u)) * y0; }, () => {});
    kancil.akar.position.x = bebas ? 5.6 : Math.max(S.xk, sisi + 1.5); if (!bebas) warga().akar.visible = false; petunjuk('Tarik bolanya ke kiri, lalu lepaskan!'); kartu(bebas ? 'Robohkan!' : 'Robohkan bangunan lama dulu!'); $('kartu').classList.remove('mati', 'fakta'); K.suara.ucap(bebas ? 'Tarik bolanya, lalu lepaskan!' : 'Bangunan lama sudah rapuh. Tarik bolanya ke kiri, lalu lepaskan!'); diam = 0; aturLetak();
  };
  const posBola = () => V(derek.akar.position.x + Math.sin(ayun.sudut) * derek.P, 11 - Math.cos(ayun.sudut) * derek.P, 0);
  const lontar = (o, vx, vy) => { if (o.gerak) return; o.gerak = true; o.v.set(vx + Math.random() * 1.5, vy + Math.random() * 3, (Math.random() - .35) * 7); o.q.set((Math.random() - .5) * 9, (Math.random() - .5) * 7, -Math.random() * 8 - 1); };
  const gerakPuing = dt => {
    if (!puing.length) return;
    // Bola berayun
    if (!ayun.pegang) {
      const n = 3; for (let i = 0; i < n; i++) { ayun.laju -= 58 / derek.P * Math.sin(ayun.sudut) * dt / n; ayun.laju *= 1 - dt * (ayun.lepas ? .22 : 1.4) / n; ayun.sudut += ayun.laju * dt / n; }
      if (ayun.lepas) {
        const b = posBola(), vx = ayun.laju * derek.P * Math.cos(ayun.sudut), vy = ayun.laju * derek.P * Math.sin(ayun.sudut); let kena = 0;
        if (Math.abs(vx) > 2) puing.forEach(o => { if (o.gerak) return; const p = o.p, dx = b.x - K.batas(b.x, p.x - p.w / 2, p.x + p.w / 2), dy = b.y - K.batas(b.y, p.y, p.y + p.h); if (dx * dx + dy * dy < derek.R * derek.R) { lontar(o, vx * (.32 + Math.random() * .2), Math.abs(vx) * .16 + Math.max(0, vy) * .3); kena++; pancar(V(p.x - p.w / 2, p.y + p.h / 2, p.d / 2), 10, DEBU, 4, 5, .7); } });
        if (kena) { ayun.laju *= .955; K.suara.main('bongkar', Math.min(1, .5 + kena * .2)); getar = Math.min(.5, getar + .2 + kena * .06); if (!ayun.seru) { ayun.seru = true; seru('BUM!'); } if (navigator.vibrate && jari) navigator.vibrate(35); }
        // Balok tanpa penyangga ikut jatuh
        puing.forEach(o => { if (!o.gerak && o.p.sangga.length && !o.p.dasar && o.p.sangga.some(i => puing.find(q => q.p.i === i)?.gerak)) { o.tunggu = (o.tunggu || 0) + dt; if (o.tunggu > .07) lontar(o, (Math.random() - .3) * 2, 0); } });
        ayun.lama += dt; const tegakLagi = puing.filter(o => !o.gerak);
        if (ayun.lama > 1.5 && tegakLagi.length && (ayun.kali >= 2 || tegakLagi.length <= puing.length * .4)) { K.suara.main('bongkar', .8); getar = .4; tegakLagi.forEach(o => lontar(o, 1.5, 1)); } // sisanya runtuh sendiri
        else if (ayun.lama > 3.2) { ayun.lepas = false; if (tegakLagi.length) { petunjuk('Sekali lagi! Tarik lebih jauh.'); ayun.seru = false; } }
      }
    }
    derek.ayun.rotation.z = ayun.sudut;
    puing.forEach(o => {
      if (!o.gerak) return; const m = o.m, r = Math.min(o.p.w, o.p.h, o.p.d) * .5, air = S.g && !bebas && Math.abs(m.position.x) < S.g / 2, tanah = air ? -S.dalam - 1.5 : 0;
      o.v.y -= 26 * dt; m.position.addScaledVector(o.v, dt); if (o.diam < 1) { m.rotation.x += o.q.x * dt; m.rotation.y += o.q.y * dt; m.rotation.z += o.q.z * dt; }
      if (air && m.position.y < -S.dalam && !o.basah) { o.basah = true; pancar(V(m.position.x, -S.dalam + .2, m.position.z), 16, ['#ffffff', '#9fe3f5'], 4, 8, .7); }
      if (m.position.y < tanah + r && o.v.y < 0) { if (o.v.y < -5) { K.suara.main('jatuh'); pancar(V(m.position.x, tanah + .1, m.position.z), 5, DEBU, 2, 2, .5, .9, .4); } m.position.y = tanah + r; o.v.y *= -.36; o.v.x *= .62; o.v.z *= .62; o.q.multiplyScalar(.55); if (Math.abs(o.v.y) < 1) { o.v.y = 0; o.diam += dt * 4; } }
    });
    if (!ayun.tamat && puing.every(o => o.gerak)) { ayun.tamat = 1; senang = 1.5; nanti(1.9, sapu); }
  };
  const sapu = () => {
    petunjuk(''); puing.forEach((o, i) => { const p = o.m.position.clone(); animasi(.28, u => o.m.scale.setScalar(Math.max(.001, 1 - u)), () => { adegan.remove(o.m); pancar(p, 8, PESTA, 2.6, 2, .7); }, i * .035); }); K.suara.main('benar');
    const lama = .5 + puing.length * .035; animasi(.7, u => { derek.akar.position.y = u * u * 15; }, () => { derek.akar.visible = false; }, .35); nanti(lama + .35, () => { puing = []; if (bebas) { mulaiBebas([]); return; } warga().akar.visible = true; mulaiSusun(); });
  };

  // ---------- Menyeret balok ----------
  let getar = 0;
  const angkatJari = () => jari ? (innerHeight < 520 ? 34 : 56) : 8;
  const cariTempat = (px, py, b) => { // tempat kosong terdekat, dihitung di layar supaya sama dengan yang dilihat anak
    let pas = null, dekat = null, jp = 1e9, jd = 1e9;
    for (const s of tempat) { if (s.isi) continue; const [x, y] = s.px ||= kePiksel(s.G.g.position), u = perSatuan(s.G.g.position.z), j = Math.hypot(px - x, py - y) / u, p = s.p, besar = Math.max(p.w, p.h), dalam = Math.abs(px - x) / u < p.w / 2 + .25 && Math.abs(py - y) / u < p.h / 2 + .25;
      if (cocokBentuk(b, p) && cocokPutar(b, p)) { const batas = Math.max(K.batas(besar * .45, .85, 1.7), 40 / u); if (j < batas && (j < jp - .01)) { jp = j; pas = s; } }
      const nilai = j - (p.l && !siap(s) ? -5 : 0); if (dalam && nilai < jd) { jd = nilai; dekat = s; } }
    return { pas, dekat };
  };
  const ambil = (b, e) => { seret = { b, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: t, m: null, vx: 0 }; tempat.forEach(s => { s.px = null; }); };
  const mulaiSeret = () => {
    const s = seret, b = s.b; s.m = K.jalaBalok(b); s.m.rotation.set(0, 0, b.putarKe); s.k = b.pasangan ? 1 : b.k / perSatuan(2.4); s.m.scale.setScalar(s.k); const [x, y] = b.pasangan ? kePiksel(b.asal) : [b.x, b.y]; s.m.position.copy(keDunia(x, y, 2.4)); melayang.add(s.m); if (b.g) b.g.visible = false; $('layar').classList.add('seret'); sembunyi('tangan'); K.suara.main('ambil'); s.u = 0;
    if (!b.pasangan) { kartu(BENTUK[b.b].nama); K.suara.ucap(BENTUK[b.b].nama); }
  };
  const gerakSeret = dt => {
    const s = seret; if (!s?.m) return; s.u = Math.min(1, s.u + dt * 6); const lift = angkatJari() * s.u, b = s.b; let tuju = keDunia(s.x, s.y - lift, 2.4), px = s.x, py = s.y - lift; const lama = s.m.position.x;
    if (!bebas) { const { pas } = cariTempat(px, py, b); s.pas = pas; tempat.forEach(q => { q.pilih = q === pas; }); if (pas && siap(pas)) tuju = tuju.lerp(pas.G.g.position.clone().add(V(0, 0, .5)), .62); }
    s.m.position.lerp(tuju, 1 - Math.exp(-dt * 26)); s.vx += ((s.m.position.x - lama) / Math.max(dt, .001) - s.vx) * Math.min(1, dt * 12); s.k += (1 - s.k) * Math.min(1, dt * 14); s.m.scale.setScalar(s.k * 1.03); s.m.rotation.set(.1, K.batas(s.vx * .03, -.4, .4), b.putarKe - K.batas(s.vx * .018, -.22, .22));
  };
  const kembali = (keras) => {
    const { b, m } = seret, dari = m.position.clone(), k0 = m.scale.x; seret = null; $('layar').classList.remove('seret'); tempat.forEach(q => { q.pilih = false; });
    animasi(.3, u => { const h = halus(u); m.position.lerpVectors(dari, keDunia(b.x, b.y, 2.4), h); m.position.y += Math.sin(u * PI) * (keras ? 1 : .3); m.scale.setScalar(k0 + (b.k / perSatuan(2.4) - k0) * h); m.rotation.z = b.putarKe + (keras ? Math.sin(u * PI * 4) * .25 * (1 - u) : 0); }, () => { melayang.remove(m); if (butir.includes(b)) { b.g.visible = true; b.goyang = keras ? 1 : .3; } });
  };
  const keliru = teks => {
    salah++; K.suara.main('keliru'); kartu(teks, true); K.suara.ucap(teks); const n = salah > 5 ? 1 : salah > 1 ? 2 : 3; if (n !== jumlahBintang) { jumlahBintang = n; gambarBintang(); } if (S.mode.includes('c') && salah >= 2) bantuPenuh = true; kembali(true);
  };
  const pasangkan = s => {
    const { b, m } = seret; seret = null; $('layar').classList.remove('seret'); melayang.remove(m); butir[butir.indexOf(b)] = null; depan.remove(b.g); s.isi = true; s.pilih = false; S.isi.add(s.p.i); tapak.add(m); const o = { p: { ...s.p, c: b.c }, m, denyut: 0 }, dari = m.position.clone(), ke = K.pusat(s.p), r0 = m.rotation.z, r1 = r0 + Math.atan2(Math.sin(s.p.r * PI / 2 - r0), Math.cos(s.p.r * PI / 2 - r0)), n = simetri(s.p.b); pasang.push(o); m.material = K.bahanBalok(b.c);
    const akhir = n === 4 ? r1 : b.putarKe; animasi(.15, u => { m.position.lerpVectors(dari, ke, u * u); m.scale.setScalar(1.03 - .03 * u); m.rotation.set(.1 * (1 - u), m.rotation.y * (1 - u), r0 + (akhir - r0) * u); }, () => { m.position.copy(ke); m.scale.setScalar(1); m.rotation.set(0, 0, akhir); o.denyut = 1; debu(s.p); K.suara.main('pasang', urutan++ % 10); pancar(ke.clone().setZ(s.p.z + s.p.d / 2 + .3), 9, PESTA, 2.8, 4, .6, .8); });
    senang = .9; diam = 0; bantuTampil = null; sembunyi('tangan'); if (urutan === 0) petunjuk(''); kartu(`${BENTUK[b.b].nama}. ${BENTUK[b.b].sisi}`); isiKotak();
    if (tempat.every(q => q.isi)) selesaiSusun();
  };
  const lepas = () => {
    const s = seret; if (!s) return; if (bebas) return lepasBebas();
    if (!s.m) { const b = s.b; seret = null; if (simetri(b.b) > 1 && S.mode.includes('p')) { putarButir(b); return; } b.goyang = 1; K.suara.main('ambil'); kartu(BENTUK[b.b].nama); K.suara.ucap(BENTUK[b.b].nama); return; }
    const px = s.x, py = s.y - angkatJari() * s.u, b = s.b, { pas, dekat } = cariTempat(px, py, b);
    if (pas && siap(pas)) return pasangkan(pas);
    if (pas) { kartu('Bangun dari bawah dulu, ya.', true); K.suara.ucap('Bangun dari bawah dulu, ya.'); K.suara.main('jatuh'); return kembali(true); }
    if (!dekat) return kembali(false);
    const p = dekat.p, sama = tempat.find(q => !q.isi && cocokBentuk(b, q.p));
    if (b.palsu) return keliru('Balok ini tidak dipakai.');
    if (cocokBentuk(b, p)) return keliru(S.mode.includes('p') ? 'Bentuknya cocok, tapi perlu diputar. Ketuk baloknya.' : 'Arahnya belum sama. Cari tempat lain.');
    if (S.mode.includes('c') && !bantuPenuh) return keliru('Coba lihat contohnya lagi.');
    if (b.b === p.b && sama) return keliru(b.w0 * b.h0 > p.w0 * p.h0 ? 'Balok ini terlalu besar.' : 'Balok ini terlalu kecil.');
    keliru(dekat.bayang ? 'Belum pas. Coba tempat lain.' : `Itu tempat untuk ${BENTUK[p.b].nama.toLowerCase()}.`);
  };
  const putarButir = b => { b.r = (b.r + 3) % 4; b.putarKe -= PI / 2; b.goyang = .4; K.suara.main('putar'); letakButir(); diam = 0; };

  // ---------- Bangunan jadi, lalu diuji ----------
  const TOMBOL = { r: 'Ting tong!', m: 'Buka!', j: 'Jalan!', k: 'Berangkat!', t: 'Luncurkan!' };
  const selesaiSusun = () => {
    fase = 'jadi'; sembunyi('tangan'); petunjuk(''); nanti(.35, () => { butir.forEach(b => b && depan.remove(b.g)); butir = []; antre = []; if (contoh) { depan.remove(contoh); contoh = null; } aturLetak(); });
    nanti(.4, () => { seru('Jadi!'); K.suara.main('hore'); senang = 3; pasang.forEach((o, i) => nanti(o.p.y * .06 + .02 * i, () => { o.denyut = .9; })); for (const s of [-1, 1]) pancar(V(s * S.sisi, S.atas * .5 + 1, 1.5), 40, PESTA, 6, 6, 1.4, 1.2); kartu(`${S.nama} sudah jadi!`); $('kartu').classList.add('fakta'); K.suara.ucap(`${S.nama} sudah jadi!`); });
    nanti(1.5, () => { if (fase !== 'jadi') return; $('aksi').lastElementChild.textContent = TOMBOL[S.jenis]; tampil('aksi'); });
  };
  const loncat = (g, dari, ke, lama, n, tinggi = .7, akhir) => { g.rotation.y = Math.atan2(ke.x - dari.x, ke.z - dari.z); animasi(lama, u => { g.position.lerpVectors(dari, ke, u); g.position.y += Math.abs(Math.sin(u * PI * n)) * tinggi; }, akhir); };
  const jalankan = () => {
    if (fase !== 'jadi' || layar !== 'main') return; fase = 'uji'; sembunyi('aksi', 'kartu'); const w = warga(), j = S.jenis; uji = { jenis: j, u: 0 }; senang = 9;
    if (j === 'r' || j === 'm') {
      K.suara.main(j === 'r' ? 'bel' : 'benar'); const zd = Math.max(...S.daftar.map(p => p.z + p.d / 2)) + 1.5, dari = w.akar.position.clone(), rumah = S.daftar.find(p => p.l && 'pj ps sl'.includes(p.b) && p.y < .1)?.x || 0;
      loncat(w.akar, dari, V(rumah + .1, 0, zd), 1.3, 4, .7, () => { w.akar.rotation.y = 0; lampuNyala = 1; lampu(true); K.suara.main('benar'); pancar(V(rumah, 2.6, zd), 26, ['#ff5a7d', '#ff8fb3', '#ffc629'], 3.6, 2, 1.3, 1.3); uji.senang = true; K.suara.ucap(j === 'r' ? 'Terima kasih! Rumahnya bagus sekali.' : 'Wah, bagus sekali!'); });
      loncat(kancil.akar, kancil.akar.position.clone(), V(-Math.min(S.xk, S.sisi * .5 + 1.4), 0, zd + .2), 1, 3, .5, () => { kancil.akar.rotation.y = .25; }); nanti(3.6, menang);
    } else if (j === 'j') {
      mobil.akar.visible = true; w.akar.visible = false; const g = K.buatTeman(S.warga); mobil.kursi.clear(); g.akar.scale.setScalar(.6); g.akar.rotation.y = PI / 2 - .5; mobil.kursi.add(g.akar); mobil.kursi.position.set(-.45, .5, 0); uji.penumpang = g; uji.ujung = Math.max(S.dek + 9, 12); uji.x = -uji.ujung; uji.lama = 5; K.suara.main('klakson'); nanti(2.2, () => K.suara.main('klakson')); nanti(5.1, menang);
    } else if (j === 'k') {
      loncat(kancil.akar, kancil.akar.position.clone(), V(-.2, S.atas - .02, 0), .8, 1, 2.2, () => { kancil.akar.rotation.y = PI / 2 - .6; uji.naik = true; K.suara.main('klakson'); }); uji.mulai = 1; nanti(5.4, menang);
    } else { K.suara.main('roket'); getar = .5; ['3', '2', '1'].forEach((n, i) => nanti(i * .5, () => { seru(n); K.suara.ucap({ 3: 'tiga', 2: 'dua', 1: 'satu' }[n]); K.suara.main('ambil'); })); nanti(1.5, () => K.suara.main('roket')); nanti(6.6, menang); }
  };
  const tinggiJalan = x => { const a = Math.abs(x); return a < S.dek ? .5 : a < S.dek + 1.9 ? .5 * (1 - (a - S.dek) / 1.9) : 0; };
  const gerakUji = dt => {
    if (!uji) return; uji.u += dt; const u = uji.u, w = warga();
    if (uji.jenis === 'j') { const k = Math.min(1, u / uji.lama), x = -uji.ujung + 2 * uji.ujung * (k + Math.sin(k * 2 * PI) * .06), y = (tinggiJalan(x - .75) + tinggiJalan(x + .75)) / 2; mobil.akar.position.set(x, y + .01, .25); mobil.akar.rotation.z = Math.atan2(tinggiJalan(x + .75) - tinggiJalan(x - .75), 1.5); mobil.gerak(x, t, 1); uji.penumpang?.gerak(t, true); if (Math.abs(x) < S.dek && Math.random() < dt * 6) pancar(V(x, 2.4, .6), 2, ['#ff8fb3', '#ffc629'], 2, 1, 1); }
    if (uji.jenis === 'k' && u > uji.mulai && u < 5.2) { const k = (u - uji.mulai) / 4.2, jauh = tegak() ? 11 : 17; let x = k < .5 ? jauh * Math.pow(k * 2, 2) : -jauh * Math.pow(1 - (k - .5) * 2, 2); if (k >= 1) x = 0; tapak.position.set(x, Math.abs(Math.sin(t * 12)) * .05, 0); tapak.rotation.z = S.daftar.some(p => p.b === 'lk' && p.y < .01) ? Math.sin(t * 13) * .008 : Math.sin(t * 3) * .05; kancil.akar.position.set(x - .2, S.atas + tapak.position.y, 0); pasang.forEach(o => { if (o.p.b === 'lk' && o.p.y < .01) o.m.rotation.z = -x / (o.p.w / 2); }); if (Math.random() < dt * 14) pancar(V(x - S.sisi, .3, .5), 2, DEBU, 1.4, .5, .9, 1.4); }
    if (uji.jenis === 't') { const a = u - 1.5; let y = 0; if (a > 0 && a < 2) y = 4.6 * a * a; else if (a >= 2 && a < 4.4) { const k = (a - 2) / 2.4; y = 18.4 * Math.pow(1 - k, 2.2); } uji.y = y; tapak.position.set(y > .01 || u < 1.5 ? Math.sin(t * 60) * .03 : 0, y, 0); if (u < 5.7 && Math.random() < dt * 60) pancar(V((Math.random() - .5) * S.sisi, y + .1, 0), 4, a > 0 ? ['#ff8e2b', '#ffc629', '#ff5a4d'] : DEBU, a > 0 ? 3.4 : 2, a > 0 ? 4 : .5, .8, 1.5); if (a > 0 && a < .4) getar = .35; }
    w.gerak(t, uji.senang || uji.jenis !== 'r');
  };
  let kota = null;
  const menang = () => {
    if (layar !== 'main') { if (layar === 'jeda') tugas.push({ s: t + .1, f: menang }); return; }
    layar = 'menang'; fase = 'tamat'; mobil.akar.visible = false; tapak.position.set(0, 0, 0); tapak.rotation.z = 0; const n = jumlahBintang, d = S.dunia, baru = kemajuan.bintang[level] === undefined, w = warga(); w.akar.visible = true; if (S.jenis === 'j') { w.akar.position.set(S.xk, 0, 2.3); }
    if (S.jenis === 'k') { kancil.akar.position.set(-S.xk, 0, 1.1); kancil.akar.rotation.y = .4; } uji = { jenis: '', u: 0, senang: true };
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul');
    const piala = baru && selesai(d) === 10, juara = baru && dapatMahkota(), nama = DUNIA[d].nama; pakaiTopi(); pesta = piala; $('menang').classList.toggle('piala', piala);
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    if (piala) { tapak.visible = kancil.akar.visible = w.akar.visible = false; pameran = [K.buatPiala(d), ...(juara ? [K.buatMahkota()] : [])].map((m, i) => { m.userData = { u: 0, besar: i ? .9 : 1.15, i, dua: juara }; adegan.add(m); return m; }); }
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat mahkota!' : piala ? 'Kamu dapat piala!' : `Level ${level} selesai!`; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? 'Seratus bangunan jadi! Kancil sekarang memakai mahkotamu.' : piala ? `10 bangunan di ${nama} jadi semua` : baru ? `${S.nama} sekarang ada di kotamu` : `Piala ${nama}: ${selesai(d)} dari 10 level`;
    document.querySelector('[data-lemari]').classList.toggle('mati', !piala); aturLetak();
    K.suara.main(piala ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus bangunan jadi semua. Kamu dapat mahkota!' : piala ? `Selamat! Kamu dapat piala ${nama}.` : `Hore! Level ${level} selesai.`);
  };

  // ---------- Bangun bebas ----------
  const PALET = [['ps', 1.5, 1.5], ['pj', 3, 1], ['pj', 4.5, .5], ['st', 2.5, 1.25], ['sk', 1.5, 1.5], ['lk', 1.2, 1.2], ['sl', 2, 1], ['lg', 2.5, 1.5], ['tb', 1, 1.5], ['kr', 1.5, 1.5], ['ps', .8, .8, 1], ['pj', 1.4, .9, 1]], BATAS = 60;
  const kepingBebas = (o) => { const { b, w0, h0, r = 0, x = 0, y = 0, l = 0, c } = o, [w, h] = r % 2 ? [h0, w0] : [w0, h0]; return { b, w0, h0, r, x, y, w, h, l, c, m: false, d: l ? .3 : ['tb', 'kr'].includes(b) ? w0 : 1.8, z: l ? .9 + .11 : 0 }; };
  const simpanBebas = () => { try { localStorage.setItem('tukang-bebas', JSON.stringify(pasang.map(o => { const { b, w0, h0, r, x, y, l, c } = o.p; return { b, w0, h0, r, x, y, l, c }; }))); } catch { /* abaikan */ } };
  const isiPalet = () => { butir.forEach(b => b && depan.remove(b.g)); butir = PALET.map(([b, w0, h0, l = 0], i) => { const q = buatButir({ ...kepingBebas({ b, w0, h0, l, c: l ? (i === 10 ? 'L' : warnaBebas === 'D' ? 'W' : 'D') : warnaBebas }), r: b === 'pj' && l ? 1 : 0 }); q.putarKe = q.r * PI / 2; q.jala.rotation.z = q.putarKe; q.sel = i; q.u = 1; return q; }); letakButir(); };
  const mulaiBebas = isi => {
    fase = 'bebas'; bebas = true; ['tamat', 'jadi'].forEach(() => {}); derek.akar.visible = false; if (isi) { tapak.clear(); pasang = []; isi.forEach(o => { const p = kepingBebas(o); taruhJadi(p); }); } kancil.akar.position.set(-5.9, 0, 2.2); kancil.akar.rotation.y = .5; sembunyi('kartu', 'bintang', 'level'); tampil('alat-bebas'); petunjuk(pasang.length ? '' : 'Seret balok ke mana saja. Ketuk untuk memutar.'); isiPalet(); aturLetak(); simpanBebas();
  };
  const bukaBebas = () => {
    let isi = []; try { const d = JSON.parse(localStorage.getItem('tukang-bebas')); if (Array.isArray(d)) isi = d.filter(o => BENTUK[o.b] && WARNA[o.c] && [o.w0, o.h0, o.x, o.y].every(Number.isFinite)).slice(0, BATAS); } catch { /* abaikan */ }
    bersihkan(); S = { nama: 'Bangun bebas', jenis: 'm', g: 0, dalam: 0, dunia: Math.floor((kemajuan.terakhir - 1) / 10), daftar: [], atas: 6, bawah: 0, sisi: 5.6, mode: '', isi: new Set(), warga: 'monyet', xk: 6 }; K.pasangTema(adegan, S.dunia, 0, 0, 5.6); layar = 'main'; kancil.akar.visible = true; sembunyi('judul', 'menang'); tampil('hud'); K.suara.mulai(); mulaiBebas(isi); gerakKamera(0, true); K.suara.ucap('Bangun apa saja yang kamu mau!');
  };
  const tumpu = (p, kecuali) => { // tinggi tempat balok akan mendarat
    let y = 0; const bawah = p.y; pasang.forEach(o => { const q = o.p; if (o === kecuali || q.l || q === p) return; if (Math.min(p.x + p.w / 2, q.x + q.w / 2) - Math.max(p.x - p.w / 2, q.x - q.w / 2) > .1 && q.y + q.h <= bawah + Math.min(.6, q.h * .5 + .1)) y = Math.max(y, q.y + q.h); }); return y;
  };
  const turunkan = () => { // balok yang kehilangan penyangga jatuh
    pasang.filter(o => !o.p.l).sort((a, b) => a.p.y - b.p.y).forEach(o => { const y = tumpu(o.p, o); if (Math.abs(y - o.p.y) < .01) return; const beda = y - o.p.y, m = o.m, lama = m.position.y; o.p.y = y; const tempel = pasang.filter(q => q.p.l && q.induk === o); tempel.forEach(q => { q.p.y += beda; }); animasi(Math.min(.45, .12 + Math.abs(beda) * .09), u => { m.position.y = lama + beda * u * u; tempel.forEach(q => { q.m.position.y = K.pusat(q.p).y - beda * (1 - u * u); }); }, () => { m.position.copy(K.pusat(o.p)); o.denyut = 1; debu(o.p); K.suara.main('jatuh'); }); });
    pasang = pasang.filter(o => { if (!o.p.l) return true; if (!o.induk || !pasang.includes(o.induk)) o.induk = pasang.find(q => !q.p.l && Math.abs(q.p.x - o.p.x) < q.p.w / 2 && o.p.y + o.p.h / 2 > q.p.y && o.p.y + o.p.h / 2 < q.p.y + q.p.h); if (o.induk) return true; tapak.remove(o.m); pancar(o.m.position, 10, PESTA, 3, 4, .6); return false; }); simpanBebas();
  };
  const lepasBebas = () => {
    const s = seret, b = s.b; seret = null; $('layar').classList.remove('seret');
    if (!s.m) { if (b.pasangan) { const p = b.pasangan.p; if (simetri(p.b) > 1) { p.r = (p.r + 3) % 4; [p.w, p.h] = [p.h, p.w]; p.x = K.batas(p.x, -5.8 + p.w / 2, 5.8 - p.w / 2); const m = b.pasangan.m, r0 = m.rotation.z, a = m.position.clone(); animasi(.16, u => { m.rotation.z = r0 - u * PI / 2; m.position.lerpVectors(a, K.pusat(p), u); }, () => { p.y += .3; turunkan(); m.position.copy(K.pusat(p)); }); K.suara.main('putar'); } } else { putarButir(b); } return; }
    melayang.remove(s.m); if (b.g) b.g.visible = true; const px = s.x, py = s.y - angkatJari() * s.u, diKotak = s.x > kotak.x - 6 && s.x < kotak.x + kotak.w + 6 && s.y > kotak.y - 6 && s.y < kotak.y + kotak.h + 6;
    if (diKotak || pasang.length >= BATAS) { if (b.pasangan) { pancar(s.m.position, 14, PESTA, 3, 4, .6); K.suara.main('letus'); turunkan(); } else if (!diKotak) petunjuk('Lahannya sudah penuh. Robohkan dulu, yuk!'); return; }
    const u = perSatuan(0), pusat = keDunia(px, py, b.l ? .9 : 0), p = kepingBebas({ ...b, c: b.c }); p.x = K.batas(Math.round((pusat.x) * 4) / 4, -5.75 + p.w / 2, 5.75 - p.w / 2); p.y = Math.max(0, pusat.y - p.h / 2); p.y = Math.round(p.y * 8) / 8;
    let induk = null; if (p.l) { induk = pasang.filter(o => !o.p.l && Math.abs(o.p.x - p.x) < o.p.w / 2 && p.y + p.h / 2 > o.p.y && p.y + p.h / 2 < o.p.y + o.p.h).pop(); if (!induk) { K.suara.main('jatuh'); petunjuk('Pintu dan jendela ditempel di balok lain'); if (b.pasangan) simpanBebas(); return; } const q = induk.p; p.z = (['tb', 'kr'].includes(q.b) ? q.w0 / 2 : .9) + .11; p.x = K.batas(p.x, q.x - Math.max(0, q.w - p.w) / 2, q.x + Math.max(0, q.w - p.w) / 2); p.y = Math.max(q.y, Math.min(p.y, q.y + Math.max(0, q.h - p.h))); }
    petunjuk(''); const o = taruhJadi(p); o.induk = induk; const m = o.m, dari = s.m.position.clone(); if (!p.l) { const y = tumpu({ ...p, y: p.y + .35 }, o); p.y = y; } const ke = K.pusat(p); if (b.pasangan) pasang.filter(q => q.induk === b.pasangan).forEach(q => { const dx = p.x - b.pasangan.p.x, dy = p.y - b.pasangan.p.y; q.induk = o; q.p.x += dx; q.p.y += dy; q.m.position.copy(K.pusat(q.p)); });
    animasi(K.batas(.1 + (dari.y - ke.y) * .05, .12, .4), v => { m.position.lerpVectors(dari, ke, v * v); }, () => { m.position.copy(ke); o.denyut = 1; debu(p); K.suara.main('pasang', urutan++ % 10); }); senang = .8; turunkan();
  };
  const robohkanBebas = () => {
    if (!bebas || fase !== 'bebas' || !pasang.length) { petunjuk('Bangun sesuatu dulu, lalu robohkan!'); return; } if (seret) return;
    const daftar = pasang.map((o, i) => ({ ...o.p, i })); daftar.forEach((p, i) => { p.dasar = p.y < .05 && !p.l; p.sangga = p.l ? [pasang.indexOf(pasang[i].induk)].filter(k => k >= 0) : daftar.filter(q => q !== p && !q.l && Math.abs(q.y + q.h - p.y) < .06 && Math.min(p.x + p.w / 2, q.x + q.w / 2) - Math.max(p.x - p.w / 2, q.x - q.w / 2) > .1).map(q => q.i); });
    tapak.clear(); pasang = []; buangButir(); sembunyi('alat-bebas'); mulaiRobohkan(daftar);
  };
  $('warna').innerHTML = ['M', 'O', 'K', 'H', 'T', 'B', 'U', 'P', 'W', 'C'].map(c => `<button data-c="${c}" style="--w:${WARNA[c]}" aria-label="Warna ${{ M: 'merah', O: 'oranye', K: 'kuning', H: 'hijau', T: 'toska', B: 'biru', U: 'ungu', P: 'merah muda', W: 'putih', C: 'cokelat' }[c]}" aria-pressed="${c === warnaBebas}"></button>`).join('');

  // ---------- Mulai level ----------
  // Di HP: layar penuh dan mendatar. iPhone tidak mengizinkan kunci arah, jadi di sana muncul ajakan memutar HP.
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); bebas = false; tapak.visible = true; ['bintang', 'level'].forEach(tampil); siapkan(l); layar = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'buku', 'lemari', 'kota'); tampil('hud'); K.suara.mulai();
    if (S.robohkan) { // jembatan lama dirobohkan lalu dibangun lagi; selain itu bangunan tua yang lain
      const lain = [5, 24, 42, 10, 56, 59, 35, 72, 49, 25], daftar = S.jenis === 'j' ? S.daftar : window.Level.bangunan(lain[(level / 5 | 0) % 10] === level ? 5 : lain[(level / 5 | 0) % 10]).daftar; mulaiRobohkan(daftar, rusak);
    } else mulaiSusun();
    gerakKamera(0, true); document.activeElement?.blur();
  };

  // ---------- Layar pilih level, buku bentuk, lemari piala, kota, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); aturLetak(); };
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, d) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${DUNIA[d].nama}${selesai(d) === 10 ? `<img src="${gambarHadiah(d + 1)}" alt=", piala didapat">` : ''}</h3><p>${DUNIA[d].ajar}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}, ${DUNIA[d].isi[i][0]}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const bukaBuku = () => { bukaLembar('buku'); $('buku-isi').innerHTML = URUT.map(k => `<button data-b="${k}"><img src="${gambarBentuk(k)}" alt="" loading="lazy" width="256" height="256"><b>${BENTUK[k].nama}</b><span>${BENTUK[k].sisi}</span><em>Contohnya ${BENTUK[k].contoh}</em></button>`).join(''); $('buku-gulir').scrollTop = 0; };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotakP = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotakP('mahkota', dapatMahkota(), 'Mahkota Kancil', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + DUNIA.map((D, d) => kotakP(d + 1, selesai(d) === 10, D.nama, selesai(d) === 10 ? 'Tamat!' : `${selesai(d)} dari 10 level`)).join(''); $('lemari-gulir').scrollTop = 0;
  };
  let pilihKota = 0, seretKota = null; const jariKota = new Map();
  const bukaKota = () => { const dari = layar === 'menang' ? level : Math.max(1, ...Object.keys(kemajuan.bintang).map(Number)); bukaLembar('kota'); kota ||= K.buatKota(); kota.buka(kemajuan.bintang, dari); sembunyi('kota-nama'); const n = jumlahSelesai(); $('kota-judul').textContent = n ? `Kotaku: ${n} dari 100 bangunan` : 'Selesaikan level untuk mengisi kotamu'; K.suara.main('benar'); };
  const jedakan = () => {
    if (layar !== 'main') return; if (seret) { if (seret.m) { if (bebas) { melayang.remove(seret.m); if (seret.b.pasangan) { const o = seret.b.pasangan; pasang.push(o); tapak.add(o.m); } else seret.b.g.visible = true; seret = null; } else kembali(false); } else seret = null; } ayun.pegang = false;
    layar = 'jeda'; sembunyi('hud', 'tangan'); tampil('layar-jeda'); $('jeda-teks').textContent = bebas ? 'Bangunanmu tersimpan. Boleh ditutup dan dilanjutkan nanti.' : `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`; ['ulangi', 'pilih3'].forEach(i => $(i).classList.toggle('mati', bebas));
    K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); document.activeElement?.blur(); };

  // ---------- Kendali ----------
  addEventListener('keydown', e => { if (e.code === 'Escape') { if (['peta', 'buku', 'lemari', 'kota'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); } });
  const butirDi = (x, y) => { const i = Math.floor((x - kotak.x - 4) / kotak.sel), j = Math.floor((y - kotak.y - 4) / kotak.sel); return i >= 0 && j >= 0 && i < kotak.kolom && j < kotak.baris ? butir[j * kotak.kolom + i] : null; };
  const pasangDi = (x, y) => { arahkan(x, y); const h = bidik.intersectObjects(pasang.map(o => o.m))[0]; return h && pasang.find(o => o.m === h.object); };
  const dekatBola = e => { const [x, y] = kePiksel(posBola()), r = Math.max(70, derek.R * perSatuan(0) * 1.6); return Math.hypot(e.clientX - x, e.clientY - y) < r; };
  $('layar').addEventListener('pointerdown', e => {
    if (layar === 'kota') { jariKota.set(e.pointerId, [e.clientX, e.clientY]); if (jariKota.size === 1) seretKota = { x: e.clientX, y: e.clientY, jauh: 0 }; try { $('layar').setPointerCapture(e.pointerId); } catch { /* abaikan */ } return; }
    if (layar === 'menang' || layar === 'main' && ['jadi', 'uji'].includes(fase)) { pancar(keDunia(e.clientX, e.clientY, 1.5), 26, PESTA, 4.5, 4, 1.1, 1.2); K.suara.main('letus'); return; } // sentuh di mana saja: kembang api
    if (layar !== 'main' || seret) return; try { $('layar').setPointerCapture(e.pointerId); } catch { /* abaikan */ }
    if (fase === 'robohkan') { if (!ayun.tamat && dekatBola(e)) { ayun.pegang = true; ayun.lepas = false; ayun.id = e.pointerId; sembunyi('tangan'); K.suara.main('ambil'); tarik(e); } return; }
    if (!['susun', 'bebas'].includes(fase)) return; const b = butirDi(e.clientX, e.clientY); if (b && b.g.visible) return ambil(b, e);
    if (bebas) { const o = pasangDi(e.clientX, e.clientY); if (o) { ambil({ ...o.p, pasangan: o, putarKe: o.p.r * PI / 2, asal: o.m.position.clone() }, e); } }
  });
  const tarik = e => { const p = keDunia(e.clientX, e.clientY, 0); ayun.sudut = K.batas(Math.atan2(p.x - derek.akar.position.x, Math.max(.5, 11 - p.y)), -1.12, .02); ayun.laju = 0; };
  $('layar').addEventListener('pointermove', e => {
    if (layar === 'kota') { const a = jariKota.get(e.pointerId); if (!a) return; if (jariKota.size === 2) { const lain = [...jariKota].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - lain[0], a[1] - lain[1]), d1 = Math.hypot(e.clientX - lain[0], e.clientY - lain[1]); if (d1 > 10) kota.zum(d0 / d1); if (seretKota) seretKota.jauh = 99; } else { kota.geser(e.clientX - a[0], e.clientY - a[1]); if (seretKota) seretKota.jauh += Math.hypot(e.clientX - a[0], e.clientY - a[1]); } jariKota.set(e.pointerId, [e.clientX, e.clientY]); return; }
    if (ayun.pegang && ayun.id === e.pointerId) return tarik(e);
    if (seret && seret.id === e.pointerId) { seret.x = e.clientX; seret.y = e.clientY; if (!seret.m && Math.hypot(seret.x - seret.x0, seret.y - seret.y0) > (jari ? 11 : 6)) { if (seret.b.pasangan) { const o = seret.b.pasangan; pasang.splice(pasang.indexOf(o), 1); tapak.remove(o.m); } mulaiSeret(); } }
    else if (e.pointerType === 'mouse') $('layar').classList.toggle('pegang', layar === 'main' && (fase === 'robohkan' ? dekatBola(e) : !!butirDi(e.clientX, e.clientY)));
  });
  const angkat = e => {
    if (layar === 'kota') { const s = seretKota; jariKota.delete(e.pointerId); if (s && s.jauh < 12 && e.type === 'pointerup') { const p = kota.sentuh(e.clientX, e.clientY); if (p) { pilihKota = p.l; const ada = !!p.m, buka = terbuka(p.l); $('kota-nama').textContent = ada ? `${p.S0.nama}: bangun lagi` : buka ? `Bangun ${p.S0.nama}` : `Lahan level ${p.l} masih terkunci`; $('kota-nama').disabled = !ada && !buka; tampil('kota-nama'); K.suara.siap(); K.suara.main('ambil'); K.suara.ucap(ada ? p.S0.nama : 'Lahan kosong'); } else sembunyi('kota-nama'); } if (!jariKota.size) seretKota = null; return; }
    if (ayun.pegang && ayun.id === e.pointerId) { ayun.pegang = false; if (ayun.sudut < -.22) { ayun.lepas = true; ayun.laju = 0; ayun.lama = 0; ayun.kali++; petunjuk(''); K.suara.main('ayun'); } else ayun.lepas = false; diam = 0; return; }
    if (seret && seret.id === e.pointerId) { if (e.type === 'pointercancel' && seret.m && !bebas) kembali(false); else lepas(); }
  };
  $('layar').addEventListener('pointerup', angkat); $('layar').addEventListener('pointercancel', angkat); $('layar').addEventListener('wheel', e => { if (layar === 'kota') { kota.zum(e.deltaY > 0 ? 1.1 : .9); e.preventDefault(); } }, { passive: false });
  $('kartu').addEventListener('click', () => K.suara.ucap($('kartu-teks').textContent)); $('aksi').addEventListener('click', jalankan);
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar', 'buka-bebas'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(kemajuan.terakhir)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-buku', 'buka-buku2'].forEach(i => $(i).addEventListener('click', bukaBuku)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari)); $('buka-kota').addEventListener('click', () => { K.suara.mulai(); bukaKota(); }); $('buka-bebas').addEventListener('click', bukaBebas);
  ['peta-kembali', 'buku-kembali', 'lemari-kembali', 'kota-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar)); $('dekat').addEventListener('click', () => kota.zum(.75)); $('jauh').addEventListener('click', () => kota.zum(1.33)); $('kota-nama').addEventListener('click', () => { mendatar(); mainkan(pilihKota); });
  $('barang-level').addEventListener('click', e => { if (e.target.closest('[data-lemari]')) bukaLemari(); else if (e.target.closest('[data-kota]')) bukaKota(); });
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  $('buku-isi').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) { K.suara.siap(); K.suara.main('benar'); const B = BENTUK[b.dataset.b]; K.suara.ucap(`${B.nama}. ${B.sisi}`); } });
  $('warna').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b || fase !== 'bebas') return; warnaBebas = b.dataset.c; [...$('warna').children].forEach(x => x.setAttribute('aria-pressed', x === b)); isiPalet(); K.suara.main('ambil'); });
  $('robohkan').addEventListener('click', robohkanBebas); $('kosongkan').addEventListener('click', () => { if (fase !== 'bebas' || !pasang.length) return; pasang.forEach((o, i) => animasi(.2, u => o.m.scale.setScalar(Math.max(.001, 1 - u)), () => { tapak.remove(o.m); pancar(o.m.position, 6, PESTA, 3, 3, .6); }, i * .015)); pasang = []; simpanBebas(); K.suara.main('letus'); });
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  const gambarSuara = () => { $('suara').classList.toggle('senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); };
  $('suara').addEventListener('click', () => { K.suara.ganti(); gambarSuara(); }); gambarSuara();

  // ---------- Bantuan: tangan menunjukkan caranya kalau anak lama diam ----------
  let bantuTampil = null;
  const gerakTangan = dt => {
    const e = $('tangan'), boleh = layar === 'main' && !seret && !ayun.pegang && (fase === 'susun' && !gerak.length || fase === 'robohkan' && !ayun.lepas && !ayun.tamat); if (!boleh) { if (!e.classList.contains('mati')) e.classList.add('mati'); if (layar === 'main' && seret) diam = 0; return; }
    diam += dt; if (diam < (fase === 'robohkan' ? 2.2 : 8)) { e.classList.add('mati'); return; }
    const u = (diam % 2.4) / 2.4, k = halus(K.batas((u - .15) / .55, 0, 1)); let a, b;
    if (fase === 'robohkan') { a = kePiksel(posBola()); const s = -.95; b = kePiksel(V(derek.akar.position.x + Math.sin(s) * derek.P, 11 - Math.cos(s) * derek.P, 0)); }
    else {
      if (!bantuTampil || bantuTampil.s.isi || !butir.includes(bantuTampil.b)) { bantuTampil = null; for (const q of butir) { if (!q || q.palsu) continue; const s = tempat.find(s => !s.isi && siap(s) && bisaCocok(q, s.p)); if (s) { bantuTampil = { b: q, s }; if (cocokPutar(q, s.p)) break; } } } if (!bantuTampil) return;
      const { b: q, s } = bantuTampil; a = [q.x, q.y]; if (cocokPutar(q, s.p)) { b = kePiksel(s.G.g.position); s.sorot = 1; } else { b = [a[0], a[1] - 14]; } q.goyang = Math.max(q.goyang, .15);
    }
    e.classList.remove('mati'); e.style.transform = `translate(${(a[0] + (b[0] - a[0]) * k).toFixed(1)}px,${(a[1] + (b[1] - a[1]) * k).toFixed(1)}px)`; e.style.opacity = u > .85 ? (1 - u) / .15 : Math.min(1, u * 8);
  };

  // ---------- Layar awal: bangunan menyusun dirinya sendiri ----------
  let demo = null;
  const mulaiDemo = l => { siapkan(l); fase = 'demo'; demo = { l, k: 0, tunggu: .5, urut: [...S.daftar].sort((a, b) => a.y + a.l * .5 - b.y - b.l * .5) }; };
  const gerakDemo = dt => {
    if (!demo || (demo.tunggu -= dt) > 0) return; const D = demo;
    if (D.k < D.urut.length) { jatuhkan(D.urut[D.k++], 0); D.tunggu = D.k === D.urut.length ? 1 : .32; if (D.k === D.urut.length) D.pesta = true; return; }
    if (D.pesta) { D.pesta = false; senang = 3; lampu(true); uji = { jenis: '', u: 0, senang: true }; pancar(V(0, S.atas + .5, 1), 40, PESTA, 5, 5, 1.4, 1.1); D.tunggu = 4.5; return; }
    const pilihan = [2, 10, 19, 45, 57, 69, 75, 97, 100, 22, 59]; mulaiDemo(pilihan[(pilihan.indexOf(D.l) + 1) % pilihan.length]); aturLetak(); gerakKamera(0, true);
  };

  // ---------- Satu langkah permainan ----------
  let kembang = 0;
  const langkah = dt => {
    if (layar === 'jeda') return; t += dt;
    if (layar === 'kota') { kota.langkah(dt, t); return; }
    for (let i = tugas.length - 1; i >= 0; i--) if (tugas[i]?.s <= t) { const [x] = tugas.splice(i, 1); x.f(); }
    if (layar === 'judul') gerakDemo(dt); if (fase === 'susun' && t > hapusPetunjuk && $('petunjuk').textContent) petunjuk('');
    K.gerakDunia(t); gerakPuing(dt);
    const daftarG = gerak; gerak = []; const sisa = daftarG.filter(g => { g.u += dt / g.lama; if (g.u < 0) return true; const u = Math.min(1, g.u); g.f(u); if (u >= 1) { g.akhir?.(); return false; } return true; }); gerak = sisa.concat(gerak);
    gerakSeret(dt); gerakUji(dt); senang = Math.max(0, senang - dt);
    kancil.gerak(t, { senang: senang > 0 || layar === 'menang' || fase === 'uji' }); if (senang > 0 && (fase === 'susun' || fase === 'bebas' || fase === 'jadi' || fase === 'demo')) kancil.akar.position.y = Math.abs(Math.sin(t * 9)) * .35 * Math.min(1, senang * 2); else if (['susun', 'demo', 'bebas', 'tamat'].includes(fase)) kancil.akar.position.y = layar === 'menang' ? Math.abs(Math.sin(t * 6)) * .4 : 0;
    if (!uji && !bebas) warga().gerak(t, senang > 0);
    // Tempat kosong: yang sudah bisa diisi berdenyut lebih terang
    tempat.forEach(s => {
      if (s.isi) { s.G.g.visible = false; return; } s.u = Math.min(1, s.u + dt * 2.2); s.sorot = Math.max(0, s.sorot - dt * 3); const boleh = siap(s), G = s.G, c = S.mode.includes('c') && !bantuPenuh, k = !!(s.pilih && boleh), n = .5 + .5 * Math.sin(t * 4), sembunyiDulu = s.p.l && !boleh; G.g.visible = s.u > 0 && !(c && !k) && !(sembunyiDulu && s.bayang);
      G.g.scale.setScalar(Math.max(.001, pegas(s.u)) * (k ? 1.03 : 1)); const terang = k ? 1 : s.sorot;
      if (s.bayang) { if (!s.p.l) G.tepi.visible = k; G.isi.material.opacity = s.p.l ? .55 : k ? .95 : .82; G.tepi.material.opacity = 1; } else { G.isi.material.opacity = Math.max(terang * .8, boleh ? .46 + n * .12 : .2); G.tepi.material.opacity = Math.max(terang, boleh ? .75 + n * .25 : .5); } G.tepi.material.color.set(k ? '#FFE45C' : '#ffffff');
    });
    pasang.forEach(o => { if (o.denyut <= 0) return; o.denyut = Math.max(0, o.denyut - dt * 3.2); const e = Math.sin((1 - o.denyut) * PI * 2.5) * o.denyut * .13, putar = Math.round(o.m.rotation.z / (PI / 2)) % 2; o.m.scale.set(1 + (putar ? -e : e * .6), 1 + (putar ? e * .6 : -e), 1 + e * .4); if (!o.denyut) o.m.scale.setScalar(1); });
    butir.forEach(b => { if (!b) return; b.u = Math.min(1, b.u + dt * 2.6); b.goyang = Math.max(0, b.goyang - dt * 1.8); b.jala.rotation.z += (b.putarKe - b.jala.rotation.z) * Math.min(1, dt * 16); b.g.position.set(b.x, -b.y + Math.abs(Math.sin(b.goyang * 9)) * b.goyang * 9 + Math.sin(t * 2 + b.sel) * 1.2, 0); b.g.scale.setScalar(Math.max(.001, b.k * pegas(b.u))); b.g.children[0].rotation.set(.2, -.38 + Math.sin(t * 1.1 + b.sel) * .09, Math.sin(b.goyang * 16) * b.goyang * .2); });
    if (contoh) { const B = contoh.userData; B.u = Math.min(1, (B.u || 0) + dt * 2); contoh.scale.setScalar(Math.max(.001, B.k * pegas(B.u))); contoh.rotation.set(.14, Math.sin(t * .8) * .32, 0); }
    pameran.forEach(m => {
      const d = m.userData, u = d.u = Math.min(1, d.u + dt * 1.1); const a = V(kam.x, kam.y, 0).sub(kamera.position).normalize(); // piala berdiri di depan kamera, di tengah area
      m.position.copy(kamera.position).addScaledVector(a, tegak() ? 13 : 13.5); m.position.y -= 1.8; if (d.dua) m.position.addScaledVector(V(1, 0, 0).applyQuaternion(kamera.quaternion), d.i ? 1.45 : -1.45); if (d.i) m.position.y += .9 + Math.sin(t * 2) * .12; m.scale.setScalar(d.besar * pegas(u)); m.rotation.y = Math.atan2(kamera.position.x - m.position.x, kamera.position.z - m.position.z) + Math.sin(t * 1.1 + d.i) * .5 + (1 - u) * 6;
    });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .75; pancar(V((Math.random() - .5) * (S.sisi * 2 + 5), S.atas + 1 + Math.random() * 2, -2 - Math.random() * 2), 34, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 4.6, 3.5, 1.4, 1.2); K.suara.main('letus'); }
    gerakPartikel(dt, t); gerakKamera(dt); if (getar > 0 && !tenang) { getar = Math.max(0, getar - dt * 1.4); kamera.position.x += Math.sin(t * 70) * getar * .3; kamera.position.y += Math.cos(t * 83) * getar * .3; kamera.updateMatrixWorld(); }
    gerakTangan(dt); document.body.classList.toggle('main', layar === 'main' || layar === 'jeda'); document.body.classList.toggle('kota', layar === 'kota');
  };
  const gambar = () => {
    render.info.reset(); render.clear(); if (layar === 'kota') { document.body.classList.add('kota'); render.render(kota.adegan, kota.kamera); return; }
    render.render(adegan, kamera); if (papanKotak || butir.length) { render.clearDepth(); const o = render.shadowMap.autoUpdate; render.shadowMap.autoUpdate = false; render.render(depan, lensa); render.shadowMap.autoUpdate = o; }
  };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.75 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); lensa.right = innerWidth; lensa.bottom = -innerHeight; lensa.updateProjectionMatrix(); };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TAHAP = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let turun = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { turun = K.batas(localStorage.getItem('tukang-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TAHAP[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('tukang-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
    sebelumnya = 0;
    // Bila dua kali tidak menolong, penyebabnya bukan gambar (misalnya mode hemat baterai), jadi berhenti menurunkan
    if (rata > 1 / 48 && turun < TAHAP.length && siaSia < 2) { sebelumnya = rata; TAHAP[turun++](); ukur(); }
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

  addEventListener('resize', () => { tempat.forEach(s => { s.px = null; }); aturLetak(); gerakKamera(0, true); });

  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; };
  const layarAwal = () => { bebas = false; layar = 'judul'; tapak.visible = true; tulisMain(); mulaiDemo(2); aturLetak(); langkah(.016); gerakKamera(0, true); };
  ukur(); layarAwal();
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    sembunyi('layar-jeda'); tampil('judul'); layarAwal();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.TUKANG = {
    langkah, mainkan, adegan, render, kamera, jalankan, bukaBebas, bukaKota, gambar: () => { render.shadowMap.needsUpdate = true; gambar(); }, berhenti: () => { henti = true; },
    // Letak di layar untuk balok nomor sel i dan tempat yang cocok
    langkahBenar: () => { for (const b of butir) { if (!b || b.palsu) continue; const s = tempat.find(s => !s.isi && siap(s) && bisaCocok(b, s.p)); if (s) return { dari: [b.x, b.y], ke: kePiksel(s.G.g.position), putar: !cocokPutar(b, s.p), sel: b.sel, angkat: angkatJari() }; } return null; },
    bola: () => kePiksel(posBola()), ayun, sel: selKe, kotak, area, butir: () => butir, tempat: () => tempat, pasang: () => pasang, keDunia, kePiksel,
    status: () => ({ layar, fase, level, mode: S.mode, nama: S.nama, salah, bintang: jumlahBintang, kartu: $('kartu-teks').textContent, sisa: tempat.filter(s => !s.isi).length, puing: puing.filter(o => !o.gerak).length, gerak: gerak.length, info: { ...render.info.render } })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
