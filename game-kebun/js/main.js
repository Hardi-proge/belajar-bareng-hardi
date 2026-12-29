// Alur permainan: level, papan angka, Kebunku, dan semua layar.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, { TANAMAN, DUNIA, HEWAN, SEBUT, JUMLAH_LEVEL } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, jari = matchMedia('(pointer: coarse)').matches;
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.03;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, .5, 420); K.buatDunia(adegan);
  const petani = K.buatPetani(), caping = K.buatCaping(), emas = K.buatCaping(true); adegan.add(petani.akar); [caping, emas].forEach(c => { c.position.set(0, .27, -.1); c.rotation.x = -.34; petani.kepala.add(c); }); // caping emas dipakai setelah 100 level tamat
  const pentas = new THREE.Group(); adegan.add(pentas);

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {}, petak: Array(12).fill(null), isi: [], peti: 0 };
  try { const d = JSON.parse(localStorage.getItem('kebun-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); if (Array.isArray(d.petak)) d.petak.slice(0, 12).forEach((q, i) => { kemajuan.petak[i] = Array.isArray(q) && TANAMAN[q[0]] ? [q[0], K.batas(q[1] | 0, 0, 3)] : null; }); if (Array.isArray(d.isi)) kemajuan.isi = d.isi.filter(c => TANAMAN[c]).slice(0, 9); kemajuan.peti = Math.max(0, d.peti | 0); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('kebun-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined; // level pertama tiap dunia selalu terbuka
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;
  const punya = c => c === 0 || Array.from({ length: 5 }, (_, i) => c * 5 + i + 1).some(l => kemajuan.bintang[l] !== undefined), bibit = () => TANAMAN.map((_, c) => c).filter(punya); // tanaman didapat dari level pertamanya
  const pakaiCaping = () => { emas.visible = dapatMahkota(); caping.visible = !emas.visible; }; pakaiCaping();

  // ---------- Partikel ----------
  const NP = 340, partikel = new THREE.InstancedMesh(new THREE.PlaneGeometry(.18, .18), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), NP), daftarP = [], bantu = new THREE.Object3D();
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
      bantu.position.copy(o.p); bantu.rotation.set(t * 5 + i, t * 4 + i * 2, i); bantu.scale.setScalar(o.u > 0 ? o.s * Math.min(1, o.u / o.lama * 2) : 0);
      bantu.updateMatrix(); partikel.setMatrixAt(i, bantu.matrix);
    });
    partikel.instanceMatrix.needsUpdate = true;
  };

  // ---------- Tampilan ----------
  let hapusPetunjuk = 0;
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const gambarPanen = n => `gambar/panen/${n}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(5, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = (...id) => id.forEach(i => $(i).classList.remove('mati'));
  const kartu = (teks, pas) => { $('kartu-teks').textContent = teks; $('kartu').classList.toggle('pas', !!pas); }, petunjuk = teks => { $('petunjuk').textContent = teks; hapusPetunjuk = t + 4.5; };
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };

  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'main', level = 1, S = window.Level.susun(1), t = 0, tugas = [], gerak = [], salah = 0, jumlahBintang = 3, lanjutKe = 1, senang = 0, diam = 0, bebas = false;
  let st = null, ke = 0, selesaiLangkah = false, piala = [], tombolAksi = null, pilih = null; // st: kegiatan yang sedang dimainkan
  const nanti = (d, f) => tugas.push({ s: t + d, f }), tegak = () => innerWidth < innerHeight * .95;
  const animasi = (lama, f, akhir, tunda = 0) => gerak.push({ u: -tunda / lama, lama, f, akhir });

  const buang = g => { g.removeFromParent(); g.traverse(o => { if (o.isSprite) o.material.dispose(); else if (o.geometry && !o.userData.bersama) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); };
  // Kebun kecil dan teman hewan, dipamerkan di layar awal dan layar menang
  let pamer = null; const pajang = (c, hewan) => {
    if (pamer) buang(pamer.g); const g = new THREE.Group(), p = K.buatPetak(4.4, 2.5, 2), h = K.buatTeman(hewan); g.add(p, h.akar); h.akar.position.set(1.7, 0, -1.9); h.akar.rotation.y = -.2;
    const T = Array.from({ length: 6 }, (_, i) => { const m = K.buatTanaman(i % 3 === 1 ? c ^ 1 : c); m.atur(1); m.akar.position.set((i % 3 - 1) * 1.35, .2, (Math.floor(i / 3) - .5) * 1.2); m.akar.scale.setScalar(1.35); g.add(m.akar); return m; }), k = K.buatPeti(3, 1, .8); k.position.set(.2, 0, 2.2); g.add(k); [0, 1, 2].forEach(i => { const m = K.buatPanen(i === 1 ? c ^ 1 : c); m.position.set(.2 + (i - 1) * .8, .1, 2.2); m.scale.setScalar(.85); g.add(m); }); adegan.add(g); K.sibakRumput(g); pamer = { g, h, T };
  }, hapusPamer = () => { if (pamer) buang(pamer.g); pamer = null; };

  // ---------- Kamera: jaraknya dihitung supaya semua yang penting terlihat di area kosong layar ----------
  const kam = { jarak: 16, naik: .3, ox: 0, oy: 0, sudut: 0, x: 0, y: 0, z: 0 }, kamTuju = { ...kam }, area = { x: 0, y: 0, w: 1, h: 1 };
  const aturArea = () => {
    const W = innerWidth, H = innerHeight, pendek = H < 520, m = layar === 'main' || layar === 'jeda', b = m && !$('hud').classList.contains('mati') ? $('kartu').offsetTop + $('kartu').offsetHeight : 0; // offset, bukan getBoundingClientRect, supaya animasi turunnya tidak ikut terhitung
    if (b) area.dasarKartu = b; const atas = (area.dasarKartu || 80) + (pendek ? 4 : 10), pilihan = !$('pilihan').classList.contains('mati'), dasar = pilihan ? H - $('pilihan').getBoundingClientRect().top + (pendek ? 46 : 58) : !$('aksi').classList.contains('mati') || !$('bibit').classList.contains('mati') ? (pendek ? 74 : bebas ? 112 : 150) : st?.maju ? (pendek ? 30 : 50) : pendek ? 8 : 20;
    if (m) Object.assign(area, { x: 6, y: atas, w: W - 12, h: H - atas - dasar });
    else if (tegak()) Object.assign(area, { x: 8, y: H * (layar === 'menang' ? .4 : .32), w: W - 16, h: H * (layar === 'menang' ? .25 : .31) });
    else Object.assign(area, { x: W * (pendek ? .5 : .45), y: H * .16, w: W * (pendek ? .48 : .53), h: H * .76 });
  };
  const sorotKini = () => {
    if (layar === 'main' || layar === 'jeda') { if (bebas) return sorotKebun(); if (st) return st.sorot(); }
    if (piala.length) return { titik: [[-2.4, 0, 1], [2.4, 0, 1], [0, 3.2, 0]], naik: .16, tokoh: [-3.1, -.6] };
    return { titik: [[-2.5, 0, 2.7], [2.5, 0, 2.7], [2.6, 2, -1.9], [-3.6, 0, 0], [-3.6, 2.4, 0]], naik: .3, tokoh: [-3.1, .1] };
  };
  let letakTokoh = null;
  const bingkaiKamera = () => {
    const W = innerWidth, H = innerHeight, f = tegak() ? 40 : 30, o = sorotKini(), P = o.titik.slice(); letakTokoh = o.tokoh; if (o.tokoh && layar === 'main') { const [x, z] = o.tokoh; P.push([x - 1.1, 0, z], [x - 1.1, 1.6, z], [x, 2.5, z]); }
    kamTuju.naik = o.naik; kamTuju.sudut = 0; const n = P.length; kamTuju.x = P.reduce((a, p) => a + p[0], 0) / n; kamTuju.y = P.reduce((a, p) => a + p[1], 0) / n; kamTuju.z = P.reduce((a, p) => a + p[2], 0) / n;
    const s = Math.sin(o.naik), c = Math.cos(o.naik), F = H / (2 * Math.tan(f * PI / 360)), Q = P.map(([x, y, z]) => { x -= kamTuju.x; y -= kamTuju.y; z -= kamTuju.z; return [x, y * c - z * s, y * s + z * c]; });
    const ukur = D => { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const [x, y, m] of Q) { const w = Math.max(.5, D - m), X = x / w * F, Y = y / w * F; a = Math.min(a, X); b = Math.max(b, X); d = Math.min(d, Y); e = Math.max(e, Y); } return [a, b, d, e]; };
    let lo = 5, hi = 90; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, [a, b, d, e] = ukur(m); if (b - a > area.w || e - d > area.h) lo = m; else hi = m; } const [a, b, d, e] = ukur(hi);
    kamera.fov = f; kamera.aspect = W / H; kamTuju.jarak = hi; kamTuju.ox = W / 2 + (a + b) / 2 - (area.x + area.w / 2); kamTuju.oy = H / 2 - (d + e) / 2 - (area.y + area.h / 2);
  };
  const gerakKamera = (dt, langsung) => {
    bingkaiKamera(); const e = langsung ? 1 : 1 - Math.exp(-dt * 4.2); if ((layar === 'judul' || layar === 'menang') && !tenang) kamTuju.sudut = Math.sin(t * .4) * .12; for (const k in kam) kam[k] += (kamTuju[k] - kam[k]) * e;
    kamera.position.set(kam.x + Math.sin(kam.sudut) * Math.cos(kam.naik) * kam.jarak, kam.y + Math.sin(kam.naik) * kam.jarak, kam.z + Math.cos(kam.sudut) * Math.cos(kam.naik) * kam.jarak); kamera.lookAt(kam.x, kam.y, kam.z);
    kamera.setViewOffset(innerWidth, innerHeight, kam.ox, kam.oy, innerWidth, innerHeight); kamera.updateMatrixWorld(); adegan.fog.near = kam.jarak + 26; adegan.fog.far = kam.jarak + 120;
  };
  const kePiksel = p => { const v = p.clone().project(kamera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const bidik = new THREE.Raycaster(), titikL = new THREE.Vector2(), bidang = new THREE.Plane();
  const keRata = (x, y, n, d, cad) => { titikL.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); bidik.setFromCamera(titikL, kamera); bidang.normal.copy(n); bidang.constant = -d; return bidik.ray.intersectPlane(bidang, V(0, 0, 0)) || cad; };
  const keBidang = (x, y, tinggi) => { const p = keRata(x, y, V(0, 1, 0), tinggi, V(0, tinggi, 0)); p.x = K.batas(p.x, -14, 14); p.z = K.batas(p.z, -14, 12); return p; }; // titik di bidang mendatar
  const keTegak = (x, y, z) => { const p = keRata(x, y, V(0, 0, 1), z, V(0, 1, z)); p.x = K.batas(p.x, -9, 9); p.y = K.batas(p.y, .1, 8); return p; }; // titik di bidang tegak
  const perSatuan = () => innerHeight / (2 * Math.tan(kamera.fov * PI / 360) * kam.jarak); // piksel tiap satuan

  // ---------- Hubungan dengan kegiatan ----------
  const tombol = (teks, f) => { tombolAksi = f || null; if (!teks) { sembunyi('aksi'); aturArea(); return; } $('aksi').querySelector('span').textContent = teks; tampil('aksi'); aturArea(); };
  const info = html => { $('resep').innerHTML = html ? `<span class="hitung">${html}</span>` : ''; }, sebaris = 'button[data-t]';
  // Papan angka. pilih menyimpan jawaban dan angka yang sedang terpasang
  const tutupPapan = () => { pilih = null; sembunyi('pilihan'); aturArea(); };
  const ubahPapan = d => { if (!pilih) return; pilih.v = K.batas(pilih.v + d, 0, 60); $('angka').textContent = pilih.v; K.suara.main('hitung', pilih.v % 10); diam = 0; };
  const D = {
    tegak, kePiksel, keBidang, perSatuan, pancar, seru, petunjuk, nanti, animasi, tombol, info, kartu: (teks, pas) => { kartu(teks, pas); kartuBaru(); if (!pas) K.suara.ucap(teks.replace('−', 'dikurangi')); }, t: () => t, angkat: () => jari ? 38 : 6,
    salah: teks => { salah++; jumlahBintang = salah <= 1 ? 3 : salah <= 4 ? 2 : 1; gambarBintang(); petunjuk(teks); K.suara.main('keliru'); K.suara.ucap(teks); diam = 0; },
    pesanan: d => { $('resep').innerHTML = d.map(x => `<span class="chip"><img src="${gambarPanen(x.c + 1)}" alt="${TANAMAN[x.c].nama}"><b>${x.n}</b></span>`).join(''); },
    papan: (jawab, periksa) => { sembunyi('aksi'); const banyak = jawab > 12; pilih = { jawab, v: 0, periksa }; $('pilihan').innerHTML = `${banyak ? '<button data-t="-10">−10</button>' : ''}<button data-t="-1" aria-label="Kurangi satu">−</button><output id="angka" aria-live="polite">0</output><button data-t="1" aria-label="Tambah satu">+</button>${banyak ? '<button data-t="10">+10</button>' : ''}<button id="pakai" class="besar">Pasang</button>`; tampil('pilihan'); diam = 3; aturArea(); },
    tutupPapan, papanBuka: () => !!pilih, papanJawab: () => pilih?.jawab,
    beres: d => { if (selesaiLangkah) return; selesaiLangkah = true; senang = d + .4; sembunyi('tangan', 'aksi'); tombolAksi = null; nanti(d, langkahBerikut); }
  };
  const X = K.KEGIATAN(D), { pegas, halus } = X;

  // ---------- Satu level ----------
  const gambarTitik = () => { $('titik').innerHTML = S.langkah.length > 1 ? S.langkah.map((_, i) => `<i class="${i < ke ? 'sudah' : i === ke ? 'kini' : ''}"></i>`).join('') : ''; };
  const kartuBaru = () => { $('kartu').classList.remove('mati', 'baru'); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); };
  const lepasKegiatan = () => { if (!st) return; st.tutup?.(); buang(st.g); st = null; };
  const bersihkan = () => { tugas = []; gerak = []; lepasKegiatan(); hapusPamer(); piala.forEach(buang); piala = []; [...pentas.children].forEach(buang); kebun = null; selesaiLangkah = false; senang = 0; diam = 0; pilih = null; tombolAksi = null; sembunyi('aksi', 'tangan', 'bibit', 'maju', 'pilihan'); petunjuk(''); };
  const siapkan = l => {
    level = l; bersihkan(); S = window.Level.susun(l); K.pasangTema(adegan, S.dunia, 0, 0, 6.4); salah = 0; jumlahBintang = 3; ke = -1;
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang();
  };
  const langkahBerikut = () => {
    lepasKegiatan(); if (fase !== 'main') return; ke++; sembunyi('aksi', 'pilihan'); pilih = null; tombolAksi = null;
    if (ke >= S.langkah.length) { fase = 'akhir'; $('resep').innerHTML = ''; menang(); return; }
    const s = S.langkah[ke]; selesaiLangkah = false; diam = level <= 3 || ke === 0 ? 4 : 0; petunjuk(''); $('resep').innerHTML = ''; kartu(s.kata); st = X[s.k](s, S); st.s = s; pentas.add(st.g); K.sibakRumput(st.g); gambarTitik(); kartuBaru(); $('maju').classList.toggle('mati', !st.maju); aturArea(); K.suara.ucap(s.kata);
  };
  const menang = () => {
    if (layar !== 'main') { if (layar === 'jeda') tugas.push({ s: t + .1, f: menang }); return; }
    layar = 'menang'; fase = 'tamat'; lepasKegiatan(); const n = jumlahBintang, w = S.dunia, baru = kemajuan.bintang[level] === undefined; const bibitBaru = !punya(S.c);
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul');
    const dapat = baru && selesai(w) === 10, juara = baru && dapatMahkota(), nama = DUNIA[w].nama, cerita = S.cerita; pakaiCaping();
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    if (dapat) { piala = [K.buatPiala(w), ...(juara ? [K.buatMahkota()] : [])].map((m, i) => { m.userData = { u: 0, besar: i ? 1.1 : .85, i, dua: juara }; adegan.add(m); return m; }); } else pajang(S.c, S.hewan);
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat caping emas!' : dapat ? 'Kamu dapat piala!' : bibitBaru ? `Bibit baru: ${TANAMAN[S.c].nama}!` : S.judul; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? 'Seratus level selesai! Pak Tani sekarang memakai caping emas.' : dapat ? `10 level di ${nama} selesai semua` : cerita;
    document.querySelector('[data-lemari]').classList.toggle('mati', !dapat); document.querySelector('[data-kebun]').classList.toggle('mati', !(bibitBaru || level === 1)); aturArea(); K.suara.main(dapat ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus level selesai semua. Kamu dapat caping emas!' : dapat ? `Selamat! Kamu dapat piala ${nama}.` : `${$('menang-judul').textContent} ${cerita}`);
  };

  // ---------- Kebunku: 12 petak bebas, hasilnya masuk peti isi sepuluh ----------
  let kebun = null, bibitKini = 0; const jumlahPanen = () => kemajuan.peti * 10 + kemajuan.isi.length;
  const letakPetak = i => tegak() ? V((i % 3 - 1) * 1.7, .2, (Math.floor(i / 3) - 1.5) * 1.55 - 1) : V((i % 4 - 1.5) * 1.7 - 1.8, .2, (Math.floor(i / 4) - 1) * 1.55 + .2), pusatPeti = () => tegak() ? V(-.6, 0, 4.9) : V(4.6, 0, 1.3);
  const sorotKebun = () => ({ titik: tegak() ? [[-3, 0, 5.7], [3, 0, 5.7], [-3.4, 2.6, -5.6], [3.4, 2.6, -5.6]] : [[-6.6, 0, 3], [7.6, 0, 3], [-6.6, 2.4, -3.6], [7.6, 2.4, -3.6]], naik: tegak() ? .72 : .56, tokoh: tegak() ? [2.4, 4.4] : [-6, .6] });
  const tulisPanen = () => { const n = jumlahPanen(); info(kemajuan.peti ? `${kemajuan.peti} peti + ${kemajuan.isi.length} = ${n}` : `Panen: ${n}`); };
  const isiPeti = () => {
    const k = kebun, p = pusatPeti(); k.stok.forEach(buang); k.stok = kemajuan.isi.map((c, i) => { const m = K.buatPanen(c); m.position.set(p.x + (i % 5 - 2) * .85, .1, p.z + (Math.floor(i / 5) - .5) * .85); m.scale.setScalar(.85); pentas.add(m); return m; });
    for (let i = 0; i < Math.min(6, kemajuan.peti); i++) { const m = K.buatPetiTutup(); m.position.set(p.x + (i % 3 - 1) * 1.25, Math.floor(i / 3) * .72, p.z - 1.65); if (!tegak()) m.position.z = p.z - 1.95; pentas.add(m); k.stok.push(m); } tulisPanen();
  };
  const pasangPetak = i => { const q = kemajuan.petak[i], o = kebun.petak[i]; if (o.m) buang(o.m.akar); o.m = null; if (q) { o.m = K.buatTanaman(q[0]); o.m.akar.position.copy(letakPetak(i)); o.m.akar.scale.setScalar(1.45); o.m.atur(q[1] / 3); pentas.add(o.m.akar); } };
  const susunKebun = () => {
    [...pentas.children].forEach(buang); const w = tegak() ? [5.4, 6.5, 0, -1] : [7.1, 4.9, -1.8, .2], tanah = K.buatPetak(w[0], w[1], tegak() ? 4 : 3), peti = K.buatPeti(5, 2, .85); tanah.position.set(w[2], 0, w[3]); peti.position.copy(pusatPeti()); pentas.add(tanah, peti);
    kebun = { petak: kemajuan.petak.map((_, i) => { const l = K.buatLubang(); l.position.copy(letakPetak(i)); pentas.add(l); return { m: null }; }), stok: [], hewan: [], gembor: K.buatGembor(), siram: 0 }; kebun.gembor.visible = false; pentas.add(kebun.gembor); kemajuan.petak.forEach((_, i) => pasangPetak(i)); isiPeti();
    K.sibakRumput(pentas); const ada = HEWAN.filter((_, d) => d === 0 || selesai(d)).slice(-(tegak() ? 3 : 5)); ada.forEach((n, i) => { const h = K.buatTeman(n); h.akar.position.set((i - (ada.length - 1) / 2) * 2 + (tegak() ? 0 : .3), 0, tegak() ? -5.4 : -3.6); pentas.add(h.akar); kebun.hewan.push({ n, h, girang: 0, makan: 0, geser: i * 1.3 }); });
  };
  const gambarBibit = () => { $('bibit').innerHTML = bibit().map(c => `<button data-c="${c}" aria-pressed="${c === bibitKini}" aria-label="Bibit ${TANAMAN[c].nama}"><img src="${gambarPanen(c + 1)}" alt=""></button>`).join(''); };
  const bukaKebun = () => { bersihkan(); bebas = true; S = { ...window.Level.susun(1), dunia: Math.floor((kemajuan.terakhir - 1) / 10) }; bibitKini = bibit().at(-1); K.pasangTema(adegan, S.dunia, 0, 0, 8); layar = 'main'; fase = 'bebas'; $('hud').classList.add('bebas'); sembunyi('judul', 'menang', 'bintang', 'level', 'titik'); tampil('hud', 'bibit'); gambarBibit(); kartu('Ini kebunmu!'); kartuBaru(); susunKebun(); petunjuk('Pilih bibit, lalu ketuk tanah untuk menanam'); K.suara.mulai(); aturArea(); gerakKamera(0, true); document.activeElement?.blur(); };
  const gerakKebun = dt => {
    kebun.petak.forEach((o, i) => { const q = kemajuan.petak[i]; if (!o.m || !q) return; const tj = q[1] / 3; if (o.m.u < tj) { o.m.atur(Math.min(tj, o.m.u + dt * .3)); if (o.m.u >= tj && q[1] === 3) { K.suara.main('ting'); pancar(letakPetak(i).setY(1.2), 14, ['#FFC629', '#FFF6E0'], 2.4, 3, .9, .9); } } o.m.akar.rotation.z = Math.sin(t * 1.8 + i) * .04; });
    kebun.hewan.forEach(o => { o.girang = Math.max(0, o.girang - dt); o.makan = Math.max(0, o.makan - dt); o.h.gerak(t + o.geser, o.girang > 0, o.makan > 0); }); kebun.siram = Math.max(0, kebun.siram - dt); kebun.gembor.visible = kebun.siram > 0; kebun.gembor.rotation.z = .62 * Math.min(1, kebun.siram * 4);
  };
  // Benda melayang melengkung dari a ke b
  const lempar = (c, a, b, k0, k1, tiba) => { const m = K.buatPanen(c), kb = kebun; pentas.add(m); animasi(.52, u => { m.position.lerpVectors(a, b, u); m.position.y += Math.sin(u * PI) * 1.7; m.scale.setScalar(k0 + (k1 - k0) * u); }, () => { buang(m); if (kebun === kb) tiba(); }); };
  const beriMakan = h => {
    if (!jumlahPanen()) { h.girang = 1; petunjuk(`${SEBUT[h.n]} lapar. Panen dulu, yuk`); K.suara.main('ambil'); return; }
    if (!kemajuan.isi.length) { kemajuan.peti--; kemajuan.isi = Array(10).fill(0); petunjuk('Satu peti dibuka: isinya 10'); } const c = kemajuan.isi.pop(), b = h.h.akar.position.clone().add(V(0, 1.2, .5)); simpan(); isiPeti();
    lempar(c, pusatPeti().setY(.6), b, 1, .5, () => { h.makan = .9; K.suara.main('nyam'); nanti(.9, () => { h.girang = 1.6; pancar(b, 12, ['#FF5E7E', '#FF9CB5', '#FFC629'], 2.6, -.7, 1.2, 1.1); }); }); kartu(`${SEBUT[h.n]} makan 1 ${TANAMAN[c].nama.toLowerCase()}`); K.suara.ucap(`Sisa ${jumlahPanen()}`);
  };
  const ketukKebun = (x, y) => {
    const jarak = p => { const [a, b] = kePiksel(p); return Math.hypot(a - x, b - y) / perSatuan(); }, h = kebun.hewan.find(o => jarak(o.h.akar.position.clone().setY(1.1)) < .95); if (h) { beriMakan(h); return; }
    let i = -1, j = .95; kebun.petak.forEach((_, k) => { const d = jarak(letakPetak(k).setY(.4)); if (d < j) { j = d; i = k; } }); if (i < 0) return; const q = kemajuan.petak[i], p = letakPetak(i);
    if (!q) { kemajuan.petak[i] = [bibitKini, 0]; pasangPetak(i); K.suara.main('tanam', 3); pancar(p, 8, ['#8F5A38', '#C98F55'], 2, 7, .5, .7); petunjuk('Ketuk lagi untuk menyiram'); simpan(); return; }
    if (kebun.petak[i].m.u < q[1] / 3 - .001) return; // masih tumbuh
    if (q[1] < 3) { q[1]++; K.suara.main('siram'); kebun.gembor.position.copy(p).add(V(1.1, 1.3, 0)); kebun.siram = .7; pancar(p.clone().setY(1.2), 14, ['#7FE0EE', '#2FA8D8', '#ffffff'], 1.5, 9, .6, .7); simpan(); return; }
    kemajuan.petak[i] = null; pasangPetak(i); kemajuan.isi.push(q[0]); const n = jumlahPanen(), penuh = kemajuan.isi.length === 10, b = pusatPeti().setY(.5); if (penuh) { kemajuan.isi = []; kemajuan.peti++; } simpan(); K.suara.main('cabut', n); K.suara.ucap(String(n));
    lempar(q[0], p, b, 1.3, .9, () => { isiPeti(); K.suara.main(penuh ? 'ikat' : 'taruh', n); if (penuh) { seru('10!'); petunjuk('Sepuluh! Satu peti penuh'); pancar(b, 30, PESTA, 4, 4, 1.1, 1.1); } });
  };

  // ---------- Mulai level ----------
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); bebas = false; $('hud').classList.remove('bebas'); tampil('bintang', 'level', 'titik'); siapkan(l); layar = 'main'; fase = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'buku', 'lemari'); tampil('hud'); K.suara.mulai(); langkahBerikut(); gerakKamera(0, true); document.activeElement?.blur();
  };

  // ---------- Layar pilih level, buku kebun, lemari piala, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); aturArea(); };
  const GEMBOK = '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>';
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, w) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${DUNIA[w].nama}${selesai(w) === 10 ? `<img src="${gambarHadiah(w + 1)}" alt=", piala didapat">` : ''}<small>${DUNIA[w].ajar}</small></h3>${[0, 1].map(k => `<p>${TANAMAN[w * 2 + k].nama}</p><div>${Array.from({ length: 5 }, (_, i) => {
      const l = w * 10 + k * 5 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}, ${TANAMAN[w * 2 + k].nama}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : GEMBOK}</span></button>`;
    }).join('')}</div>`).join('')}</section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const bukaBuku = () => { bukaLembar('buku'); const ada = bibit(); $('buku-jumlah').textContent = `${ada.length} dari 20 tanaman sudah kamu dapat`; $('buku-isi').innerHTML = TANAMAN.map((s, c) => ada.includes(c) ? `<button data-d="${c}"><img src="${gambarPanen(c + 1)}" alt="" loading="lazy" width="200" height="200"><b>${s.nama}</b><span>${s.cerita[0]}</span></button>` : `<div><img src="${gambarPanen(c + 1)}" alt="" loading="lazy" width="200" height="200"><b>???</b><span>Ada di level ${c * 5 + 1} sampai ${c * 5 + 5}</span></div>`).join(''); $('buku-gulir').scrollTop = 0; };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotakP = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotakP('mahkota', dapatMahkota(), 'Caping emas Pak Tani', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + DUNIA.map((d, i) => kotakP(i + 1, selesai(i) === 10, d.nama, selesai(i) === 10 ? 'Tamat!' : `${selesai(i)} dari 10 level`)).join(''); $('lemari-gulir').scrollTop = 0;
  };
  const lepasJari = () => { if (jariKini === null) return; jariKini = null; if (!bebas) st?.naik({ x: -999, y: -999 }); };
  const jedakan = () => {
    if (layar !== 'main') return; lepasJari(); layar = 'jeda'; sembunyi('hud', 'tangan'); tampil('layar-jeda'); $('jeda-teks').textContent = bebas ? 'Kebunmu tersimpan. Boleh lanjut atau keluar.' : `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`; $('ulangi').classList.toggle('mati', bebas);
    K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); aturArea(); document.activeElement?.blur(); };

  // ---------- Kendali ----------
  let jariKini = null; const P = e => ({ x: e.clientX, y: e.clientY }), bisa = () => layar === 'main' && fase === 'main' && st && !selesaiLangkah;
  addEventListener('keydown', e => { if (e.code === 'Escape') { if (['peta', 'buku', 'lemari'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); } });
  $('layar').addEventListener('pointerdown', e => {
    if (layar === 'menang' || layar === 'main' && fase === 'akhir') { pancar(keTegak(e.clientX, e.clientY, 1), 24, PESTA, 4.2, 4, 1, 1.1); K.suara.main('letus'); return; } // sentuh di mana saja: kembang api
    if (jariKini !== null || layar !== 'main' || !bebas && !bisa()) return; try { $('layar').setPointerCapture(e.pointerId); } catch { /* abaikan */ } jariKini = e.pointerId; diam = 0; sembunyi('tangan'); if (!bebas) st.turun(P(e));
  });
  $('layar').addEventListener('pointermove', e => { if (jariKini !== e.pointerId) return; if (!bebas && bisa()) { diam = 0; st.geser(P(e)); } });
  const angkat = e => { if (jariKini !== e.pointerId) return; jariKini = null; diam = 0; if (layar !== 'main') return; if (bebas) { if (e.type === 'pointerup') ketukKebun(e.clientX, e.clientY); return; } st?.naik(e.type === 'pointercancel' ? { x: -999, y: -999 } : P(e)); };
  $('layar').addEventListener('pointerup', angkat); $('layar').addEventListener('pointercancel', angkat);
  $('kartu').addEventListener('click', () => K.suara.ucap($('kartu-teks').textContent));
  $('aksi').addEventListener('click', () => { const f = tombolAksi; if (!f || layar !== 'main') return; tombolAksi = null; f(); });
  $('bibit').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; bibitKini = +b.dataset.c; [...$('bibit').children].forEach(x => x.setAttribute('aria-pressed', x === b)); K.suara.main('ambil'); K.suara.ucap(TANAMAN[bibitKini].nama); });
  // Papan angka: tekan sekali untuk satu langkah, tahan untuk terus berjalan
  let tahan = 0; const lepasTahan = () => { clearInterval(tahan); tahan = 0; };
  $('pilihan').addEventListener('pointerdown', e => { const b = e.target.closest(sebaris); if (!b || layar !== 'main') return; const d = +b.dataset.t, mulai = performance.now(); ubahPapan(d); lepasTahan(); tahan = setInterval(() => { if (layar !== 'main' || !pilih) lepasTahan(); else if (performance.now() - mulai > 550) ubahPapan(d); }, 170); });
  ['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, lepasTahan));
  $('pilihan').addEventListener('click', e => { const b = e.target.closest(sebaris); if (e.detail === 0 && b) ubahPapan(+b.dataset.t); if (e.target.closest('#pakai') && pilih && layar === 'main') { diam = 0; pilih.periksa(pilih.v); } }); // detail 0: ditekan lewat papan ketik
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar', 'buka-kebun'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(kemajuan.terakhir)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-buku', 'buka-buku2'].forEach(i => $(i).addEventListener('click', bukaBuku)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari)); $('buka-kebun').addEventListener('click', bukaKebun);
  $('barang-level').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('buku' in b.dataset) bukaBuku(); else if ('lemari' in b.dataset) bukaLemari(); else bukaKebun(); });
  ['peta-kembali', 'buku-kembali', 'lemari-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar)); $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  const urutan = {}; $('buku-isi').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d, s = TANAMAN[d], n = urutan[d] = ((urutan[d] ?? 0) + 1) % 3; b.querySelector('span').textContent = s.cerita[n]; K.suara.mulai(); K.suara.main('ambil'); K.suara.ucap(`${s.nama}. ${s.cerita[n]}`); }); // sentuh kartu: suara dan cerita berikutnya
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  $('suara').addEventListener('click', () => { const s = K.suara.ganti(); $('suara').classList.toggle('senyap', s); $('suara').setAttribute('aria-label', s ? 'Nyalakan suara' : 'Matikan suara'); }); $('suara').classList.toggle('senyap', K.suara.senyap);

  // ---------- Gambar tangan: muncul kalau anak diam sekitar 8 detik ----------
  let tanganU = 0; const gerakTangan = dt => {
    if (!bisa() || jariKini !== null) { sembunyi('tangan'); return; } diam += dt; if (diam < 8) return; const c = st.cara(); if (!c || c.jenis === 'tunggu') { sembunyi('tangan'); return; }
    if (c.jenis === 'tombol' || c.jenis === 'papan') { const e = c.jenis === 'tombol' ? $('aksi') : c.nilai === pilih.v ? $('pakai') : $('pilihan').querySelector(`[data-t="${c.nilai < pilih.v ? -1 : 1}"]`), k = e.getBoundingClientRect(); if (!k.width) { sembunyi('tangan'); return; } c.di = [k.left + k.width / 2, k.top + k.height * .55]; }
    tampil('tangan'); tanganU += dt; const T = c.titik || [c.di], n = T.length - 1; let x, y, s = 1; if (!n) { [x, y] = T[0]; s = 1 - .16 * Math.max(0, Math.sin(tanganU * 5)); } else { const u = tanganU * (c.jenis === 'gosok' ? 1.6 : .62) % (n + .5), i = Math.min(n - 1, Math.floor(u)), f = halus(Math.min(1, u - i)); x = T[i][0] + (T[i + 1][0] - T[i][0]) * f; y = T[i][1] + (T[i + 1][1] - T[i][1]) * f; }
    $('tangan').style.transform = `translate(${x}px,${y}px) scale(${s})`;
  };

  // ---------- Gerak tiap bingkai ----------
  let kembang = 0;
  const langkah = dt => {
    t += dt; const siap = tugas.filter(o => o.s <= t); if (siap.length) { tugas = tugas.filter(o => o.s > t); siap.forEach(o => o.f()); }
    [...gerak].forEach(g => { g.u += dt / g.lama; if (g.u < 0) return; g.f(Math.min(1, g.u)); if (g.u >= 1) { gerak.splice(gerak.indexOf(g), 1); g.akhir?.(); } }); if (hapusPetunjuk && t > hapusPetunjuk) { $('petunjuk').textContent = ''; hapusPetunjuk = 0; }
    senang = Math.max(0, senang - dt); const girang = senang > 0 || layar === 'menang' || fase === 'akhir'; K.gerakDunia(t); st?.langkah(dt); if (st?.maju) $('maju').firstElementChild.style.transform = `scaleX(${K.batas(st.maju(), 0, 1)})`; if (kebun) gerakKebun(dt); if (pamer) { pamer.h.gerak(t, layar === 'menang'); pamer.T.forEach((m, i) => { m.akar.rotation.z = Math.sin(t * 1.8 + i) * .04; }); }
    petani.akar.visible = !!letakTokoh; if (letakTokoh) { petani.akar.position.set(letakTokoh[0], girang ? Math.abs(Math.sin(t * 6.5)) * .28 : 0, letakTokoh[1]); petani.akar.rotation.y = layar === 'judul' ? .3 : .45; petani.gerak(t, { senang: girang }); }
    piala.forEach(m => { const d = m.userData, u = d.u = Math.min(1, d.u + dt * 1.1); m.position.set(d.dua ? (d.i ? 1.5 : -1.2) : 0, d.i ? .9 + Math.sin(t * 2) * .12 : 0, .2); m.scale.setScalar(Math.max(.001, d.besar * pegas(u))); m.rotation.y = Math.sin(t * 1.1 + d.i) * .5 + (1 - u) * 6; });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .75; pancar(V((Math.random() - .5) * 8, 2.8 + Math.random() * 1.8, -3 - Math.random() * 2), 34, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 4.4, 3.5, 1.4, 1.2); K.suara.main('letus'); }
    gerakPartikel(dt); gerakKamera(dt);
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
  try { turun = K.batas(localStorage.getItem('kebun-mutu') | 0, 0, TURUNAN.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TURUNAN[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('kebun-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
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
  addEventListener('resize', () => { if (kebun) susunKebun(); aturArea(); gerakKamera(0, true); });

  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; };
  const layarAwal = () => { bersihkan(); bebas = false; layar = 'judul'; fase = 'awal'; tulisMain(); const w = Math.floor((kemajuan.terakhir - 1) / 10); K.pasangTema(adegan, w, 0, 0, 6.4); pajang(w * 2, DUNIA[w].hewan); aturArea(); langkah(.016); gerakKamera(0, true); };
  ukur(); layarAwal();
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    sembunyi('layar-jeda'); tampil('judul'); layarAwal();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.KEBUN = {
    langkah, mainkan, adegan, render, kamera, bukaKebun, kePiksel, letakPetak, kemajuan, gambar: () => { render.shadowMap.needsUpdate = true; gambar(); }, berhenti: () => { henti = true; },
    kebun: () => kebun, st: () => st, cara: () => st && fase === 'main' && !selesaiLangkah ? st.cara() : null, sorot: () => sorotKini(),
    status: () => ({ layar, fase, level, ke, k: st?.s?.k, jumlah: S.langkah?.length, salah, bintang: jumlahBintang, kartu: $('kartu-teks').textContent, petunjuk: $('petunjuk').textContent, papan: pilih?.v, selesaiLangkah })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
