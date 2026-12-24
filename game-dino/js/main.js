// Alur permainan: level, dino yang dirawat, pulau dino, dan semua layar.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, { SPESIES, DUNIA, TAHAP, JUMLAH_LEVEL } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, jari = matchMedia('(pointer: coarse)').matches;
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.03;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, .5, 420); K.buatDunia(adegan);
  const kancil = K.buatKancil(), mahkota = K.buatMahkota(), topi = K.buatTopi(), BESAR = 1.15; adegan.add(kancil.akar); kancil.akar.scale.setScalar(BESAR);
  topi.position.set(0, .36, -.04); topi.rotation.x = -.14; kancil.kepala.add(topi); mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02); kancil.kepala.add(mahkota); // mahkota dipakai setelah 100 level tamat
  const pentas = new THREE.Group(), grup = new THREE.Group(); adegan.add(pentas, grup); // pentas: benda kegiatan, grup: dino yang sedang dirawat

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {}, dino: {} };
  try { const d = JSON.parse(localStorage.getItem('dino-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); Object.assign(kemajuan.dino, d.dino); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('dino-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined; // level pertama tiap dunia selalu terbuka
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;
  const dewasa = () => SPESIES.map((_, d) => d).filter(d => kemajuan.bintang[d * 5 + 5] !== undefined), milik = d => ({ nama: SPESIES[d].nama, warna: d % 6, ...kemajuan.dino[d] });
  const pakaiTopi = () => { mahkota.visible = dapatMahkota(); topi.visible = !mahkota.visible; }; pakaiTopi();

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
  const gambarDino = n => `gambar/dino/${n}.webp`, gambarMakanan = n => `gambar/makanan/${n}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(5, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = (...id) => id.forEach(i => $(i).classList.remove('mati'));
  const kartu = teks => { $('kartu-teks').textContent = teks; }, petunjuk = teks => { $('petunjuk').textContent = teks; hapusPetunjuk = t + 4.5; };
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };
  const besar = s => s[0].toUpperCase() + s.slice(1), isiNama = s => s.replaceAll('{n}', namaDino);

  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'main', level = 1, S = window.Level.susun(1), t = 0, tugas = [], gerak = [], salah = 0, jumlahBintang = 3, lanjutKe = 1, senang = 0, diam = 0, bebas = false, getar = 0;
  let st = null, ke = 0, t0 = 0, selesaiLangkah = false, piala = [], namaDino = '', telur = { pola: 'bintik', warna: 0 }, tombolAksi = null, pilih = null; // st: kegiatan yang sedang dimainkan
  const nanti = (d, f) => tugas.push({ s: t + d, f }), tegak = () => innerWidth < innerHeight * .95;
  const animasi = (lama, f, akhir, tunda = 0) => gerak.push({ u: -tunda / lama, lama, f, akhir });

  // ---------- Dino yang sedang dirawat ----------
  let di = null, putarDino = .62, lonjak = 0, besarDino = 1, tujuBesar = 1; const aksi = {}, aksiKini = {}, UKURAN = {};
  const buang = g => { g.removeFromParent(); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); };
  const ukuranDewasa = j => UKURAN[j] ||= (d => { const u = d.ukuran.clone(); buang(d.akar); return u; })(K.buatDino(j)), skalaDino = (j, umur) => { const u = ukuranDewasa(j); return Math.min(4.7 / u.z, 3.6 / u.y) * (.68 + .32 * umur); };
  const hapusDino = () => { if (di) buang(di.akar); di = null; };
  const pasangDino = (j, umur, warna) => { hapusDino(); di = K.buatDino(j, { umur, warna }); grup.add(di.akar); grup.visible = true; tujuBesar = skalaDino(j, umur); };
  const pulang = () => { grup.position.set(0, 0, 0); grup.rotation.y = putarDino; grup.scale.setScalar(besarDino); };
  const tumbuh = umur => { pasangDino(di.jenis, umur, di.warna); K.suara.main('tumbuh'); pancar(V(0, 1.6, .6), 34, ['#FFC629', '#FFF6E0', '#6CC557', '#FF9CB5'], 4.4, 3, 1.1, 1.1); lonjak = 1; };
  const aturAksi = o => { for (const k of ['senang', 'makan', 'tidur', 'menunduk', 'menoleh', 'laju', 'murung', 'ekor']) aksi[k] = o[k] || 0; };
  const gerakDino = dt => {
    if (!di) return; for (const k in aksi) aksiKini[k] = (aksiKini[k] || 0) + (aksi[k] - (aksiKini[k] || 0)) * (1 - Math.exp(-dt * 9)); besarDino += (tujuBesar - besarDino) * (1 - Math.exp(-dt * 5)); lonjak = Math.max(0, lonjak - dt * 1.5);
    if (!st?.ganti) { grup.position.y = Math.sin(lonjak * PI) * .75; grup.scale.setScalar(besarDino * (1 + Math.sin(lonjak * 11) * lonjak * .06)); grup.rotation.y = putarDino + Math.sin(t * .6) * .05; }
    di.gerak(t, { ...aksiKini, menunduk: (aksiKini.menunduk || 0) + (aksiKini.murung || 0) * .7, senang: aksiKini.senang > .05 ? aksiKini.senang : 0 }); if (aksiKini.ekor > .1) di.ekor.rotation.y = Math.sin(t * 9) * .3;
  };
  const sorotDino = () => { const k = tujuBesar, X = di.kotak, c = Math.cos(putarDino), s = Math.sin(putarDino), titik = []; for (const x of [X.min.x, X.max.x]) for (const y of [0, X.max.y]) for (const z of [X.min.z, X.max.z]) titik.push([(x * c + z * s) * k, y * k * 1.06, (z * c - x * s) * k]); const kiri = Math.min(...titik.map(p => p[0])); return { titik, naik: .22, sudut: 0, kancil: tegak() ? null : [kiri - .75, -.2] }; };

  // ---------- Kamera: jaraknya dihitung supaya semua yang penting terlihat di area kosong layar ----------
  const kam = { jarak: 16, naik: .3, ox: 0, oy: 0, sudut: 0, x: 0, y: 0, z: 0 }, kamTuju = { ...kam }, area = { x: 0, y: 0, w: 1, h: 1 }; let putarBebas = 0;
  const aturArea = () => {
    const W = innerWidth, H = innerHeight, pendek = H < 520, m = layar === 'main' || layar === 'jeda', b = m && !$('hud').classList.contains('mati') ? $('kartu').offsetTop + $('kartu').offsetHeight : 0; // offset, bukan getBoundingClientRect, supaya animasi turunnya tidak ikut terhitung
    if (b) area.dasarKartu = b; const atas = (area.dasarKartu || 80) + (pendek ? 4 : 10), pilihan = !$('pilihan').classList.contains('mati'), dasar = pilihan ? H - $('pilihan').getBoundingClientRect().top + 8 : !$('aksi').classList.contains('mati') || !$('alat-bebas').classList.contains('mati') ? (pendek ? 74 : 104) : st?.maju ? (pendek ? 30 : 50) : pendek ? 8 : 20;
    if (m) Object.assign(area, { x: 6, y: atas, w: W - 12, h: H - atas - dasar });
    else if (tegak()) Object.assign(area, { x: 8, y: H * .32, w: W - 16, h: H * .31 });
    else Object.assign(area, { x: W * (pendek ? .5 : .45), y: H * .16, w: W * (pendek ? .48 : .53), h: H * .76 });
  };
  const sorotKini = () => {
    if (layar === 'main' || layar === 'jeda') { if (bebas) { const q = penghuni.length < 3 ? .74 : 1; return { titik: [[-7, 0, 3.6], [7, 0, 3.6], [-8, 2.8, -4], [8, 2.8, -4]].map(p => tegak() ? [p[0] * .6, p[1], p[2] * 1.2] : [p[0] * q, p[1], p[2] * q]), naik: tegak() ? .6 : .36, sudut: putarBebas, kancil: tegak() ? [-3, -2.6] : [-4.6 * q, -2.6] }; } if (st) return st.sorot(); }
    if (piala.length) return { titik: [[-2.4, 0, 1], [2.4, 0, 1], [0, 3.2, 0]], naik: .16, sudut: 0, kancil: [-3.1, -.6] };
    const o = di ? sorotDino() : { titik: [[-2.5, 0, 1], [2.5, 0, 1], [0, 3.4, 0]] }, kiri = Math.min(...o.titik.map(p => p[0])), kx = kiri - (tegak() ? .3 : .75); return { titik: [...o.titik, [kx - .8, 0, .6], [kx, 2.7, .6]], naik: .16, sudut: 0, kancil: [kx, tegak() ? 1.2 : .6] };
  };
  let letakKancil = null;
  const bingkaiKamera = () => {
    const W = innerWidth, H = innerHeight, f = tegak() ? 40 : 30, o = sorotKini(), P = o.titik.slice(); letakKancil = o.kancil; if (o.kancil && layar === 'main') { const [x, z] = o.kancil; P.push([x - .8, 0, z], [x - .8, 2.1, z], [x, 2.55, z]); }
    kamTuju.naik = o.naik; kamTuju.sudut = o.sudut; const n = P.length; kamTuju.x = P.reduce((a, p) => a + p[0], 0) / n; kamTuju.y = P.reduce((a, p) => a + p[1], 0) / n; kamTuju.z = P.reduce((a, p) => a + p[2], 0) / n;
    const s = Math.sin(o.naik), c = Math.cos(o.naik), sa = bebas ? 0 : Math.sin(o.sudut), ca = bebas ? 1 : Math.cos(o.sudut), F = H / (2 * Math.tan(f * PI / 360)), Q = P.map(([x, y, z]) => { x -= kamTuju.x; y -= kamTuju.y; z -= kamTuju.z; const m = x * sa + z * ca; return [x * ca - z * sa, y * c - m * s, y * s + m * c]; });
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
  const hati = n => pancar(di.mulut().add(V(0, .4, 0)), n, ['#FF5E7E', '#FF9CB5', '#FFC629'], 3, -.8, 1.3, 1.2);
  const tombol = (teks, f) => { tombolAksi = f || null; if (!teks) { sembunyi('aksi'); aturArea(); return; } $('aksi').querySelector('span').textContent = teks; tampil('aksi'); aturArea(); };
  const D = {
    tegak, kePiksel, keBidang, keTegak, perSatuan, pancar, seru, petunjuk, nanti, animasi, besar, hati, tombol, pasangDino, pulang, sorotDino, aksi, kamera, grup, akar: adegan, t: () => t, angkat: () => jari ? 38 : 6, tema: () => K.TEMA[S.dunia],
    goyang: k => { getar = Math.min(.4, getar + k); }, dino: () => di, umur: () => di?.umur || 0, nama: () => namaDino, mulut: () => { grup.updateWorldMatrix(true, true); return di.mulut(); }, lompat: () => { lonjak = 1; }, siap: () => t - t0 > .9,
    salah: teks => { salah++; jumlahBintang = salah <= 1 ? 3 : salah <= 4 ? 2 : 1; gambarBintang(); petunjuk(teks); K.suara.main('keliru'); K.suara.ucap(teks); diam = 0; },
    bintang: n => { jumlahBintang = n; gambarBintang(); }, hitung: (a, b) => { $('resep').innerHTML = `<span class="hitung">${a}/${b}</span>`; },
    pesanan: d => { $('resep').innerHTML = d.map(x => `<span class="chip${x.sudah >= x.n ? ' sudah' : ' kini'}"><img src="${gambarMakanan(x.b)}" alt="${x.b}"><b>${x.sudah}/${x.n}</b></span>`).join(''); },
    telur: (p, w) => { if (p) telur = { pola: p, warna: w }; return telur; }, kecilkan: p => p / di.ukuran.z, pose: () => adegan.updateMatrixWorld(true),
    lahir: () => { putarDino = .5; pasangDino(S.d, 0, telur.warna); besarDino = .05; lonjak = 1; aturAksi({ senang: 1 }); }, beriNama: n => { namaDino = n; },
    redup: u => { $('malam').style.opacity = u * .55; }, zzz: p => { const [x, y] = kePiksel(p), e = document.createElement('i'); e.textContent = 'Z'; e.className = 'zzz'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); setTimeout(() => e.remove(), 1700); },
    pilihan: (daftar, awal, pilihF, sudahF) => {
      pilih = { daftar, sudahF }; $('pilihan').className = daftar[0].warna ? 'warna' : 'nama'; $('pilihan').innerHTML = daftar.map((q, i) => `<button data-i="${i}" aria-pressed="${q.nilai === awal}" ${q.warna ? `style="background:${q.warna}" aria-label="Warna ${q.sebut}"` : ''}>${q.teks || ''}</button>`).join('') + `<button id="pakai" class="besar" ${awal === null ? 'disabled' : ''}>Pilih ini</button>`;
      $('pilihan').onclick = e => { const b = e.target.closest('button'); if (!b || selesaiLangkah) return; diam = 0; if (b.id === 'pakai') { sembunyi('pilihan'); pilih = null; sudahF(); return; } [...$('pilihan').querySelectorAll('[data-i]')].forEach(x => x.setAttribute('aria-pressed', x === b)); $('pakai').disabled = false; pilihF(daftar[+b.dataset.i].nilai); }; aturArea();
    },
    beres: d => { if (selesaiLangkah) return; selesaiLangkah = true; senang = d + .4; sembunyi('tangan', 'aksi'); tombolAksi = null; nanti(d, langkahBerikut); }
  };
  const X = K.KEGIATAN(D), { pegas, halus } = X;

  // ---------- Satu level ----------
  const gambarTitik = () => { $('titik').innerHTML = S.langkah.length > 1 ? S.langkah.map((_, i) => `<i class="${i < ke ? 'sudah' : i === ke ? 'kini' : ''}"></i>`).join('') : ''; };
  const kartuBaru = () => { $('kartu').classList.remove('mati', 'baru'); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); };
  const lepasKegiatan = () => { if (!st) return; st.tutup?.(); buang(st.g); st = null; };
  const bersihkan = () => { tugas = []; gerak = []; lepasKegiatan(); hapusDino(); piala.forEach(buang); piala = []; [...pentas.children].forEach(buang); penghuni.forEach(q => buang(q.g)); penghuni = []; sajian.forEach(q => buang(q.m)); sajian = []; selesaiLangkah = false; senang = 0; diam = 0; lonjak = 0; pilih = null; tombolAksi = null; aturAksi({}); D.redup(0); document.querySelectorAll('.zzz').forEach(e => e.remove()); sembunyi('aksi', 'tangan', 'alat-bebas', 'maju', 'pilihan'); petunjuk(''); kancil.akar.visible = true; };
  const siapkan = l => {
    level = l; bersihkan(); S = window.Level.susun(l); K.pasangTema(adegan, S.dunia, 0, 0, 6.4); salah = 0; jumlahBintang = 3; ke = -1; namaDino = milik(S.d).nama; telur = { pola: 'bintik', warna: milik(S.d).warna };
    if (S.tahap > 2) { putarDino = .62; pasangDino(S.d, (S.tahap - 3) * .5, milik(S.d).warna); besarDino = tujuBesar; pulang(); }
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang();
  };
  const langkahBerikut = () => {
    lepasKegiatan(); if (fase !== 'main') return; aturAksi({}); if (++ke > 0 && S.tahap > 2) tumbuh((S.tahap - 3 + ke / S.langkah.length) * .5);
    if (ke >= S.langkah.length) { fase = 'akhir'; $('resep').innerHTML = ''; sembunyi('maju'); gambarTitik(); if (S.tahap > 2) { st = { g: new THREE.Group(), sorot: sorotDino, langkah() { }, cara: () => null, turun() { }, geser() { }, naik() { } }; const akhir = S.tahap === 4; kartu(isiNama(akhir ? '{n} sudah dewasa!' : '{n} tambah besar!')); kartuBaru(); aksi.senang = 1; nanti(.5, () => { K.suara.main('dino', di.umur); if (akhir) { seru('Roaaar!'); D.goyang(.3); } hati(20); }); nanti(akhir ? 2.6 : 1.9, menang); } else menang(); return; }
    const s = S.langkah[ke]; selesaiLangkah = false; diam = level <= 3 || ke === 0 ? 4 : 0; petunjuk(''); $('resep').innerHTML = ''; t0 = t; if (di) pulang(); st = X[s.k](s, S); st.s = s; pentas.add(st.g); kartu(isiNama(s.kata)); gambarTitik(); kartuBaru(); $('maju').classList.toggle('mati', !st.maju); aturArea(); K.suara.ucap(isiNama(s.kata));
  };
  const pameran = () => { // yang dipamerkan di layar menang
    hapusDino(); putarDino = .75; if (S.tahap === 0 || S.tahap === 1) { di = K.buatDino(S.d, { tulang: true }); grup.add(di.akar); grup.visible = true; tujuBesar = skalaDino(S.d, 1); } else pasangDino(S.d, S.tahap === 2 ? 0 : S.tahap === 3 ? .5 : 1, milik(S.d).warna); besarDino = tujuBesar * .3; aturAksi({ senang: .8 }); pulang();
  };
  const menang = () => {
    if (layar !== 'main') { if (layar === 'jeda') tugas.push({ s: t + .1, f: menang }); return; }
    layar = 'menang'; fase = 'tamat'; lepasKegiatan(); const n = jumlahBintang, w = S.dunia, baru = kemajuan.bintang[level] === undefined; if (S.tahap === 2) kemajuan.dino[S.d] = { nama: namaDino, warna: telur.warna };
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul');
    const dapat = baru && selesai(w) === 10, juara = baru && dapatMahkota(), nama = DUNIA[w].nama, cerita = isiNama(S.cerita); pakaiTopi();
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    if (dapat) { hapusDino(); piala = [K.buatPiala(w), ...(juara ? [K.buatMahkota()] : [])].map((m, i) => { m.userData = { u: 0, besar: i ? .8 : .85, i, dua: juara }; adegan.add(m); return m; }); } else pameran();
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat mahkota!' : dapat ? 'Kamu dapat piala!' : isiNama(S.judul); $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? 'Seratus level selesai! Kancil sekarang memakai mahkotamu.' : dapat ? `10 level di ${nama} selesai semua` : cerita;
    document.querySelector('[data-lemari]').classList.toggle('mati', !dapat); document.querySelector('[data-pulau]').classList.toggle('mati', S.tahap !== 4); aturArea(); K.suara.main(dapat ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus level selesai semua. Kamu dapat mahkota!' : dapat ? `Selamat! Kamu dapat piala ${nama}.` : `${isiNama(S.judul)} ${cerita}`);
  };

  // ---------- Pulau dino: tempat tinggal semua dino yang sudah besar ----------
  let penghuni = [], sajian = [], halaman = 0; const MUAT = K.hemat ? 5 : 6, KECIL = { 6: .66, 14: .66, 18: .62, 9: .75, 11: .85, 2: 1.2, 8: 1.2, 17: 1.1, 19: 1.4 };
  const tujuanBaru = () => { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()); return V(Math.cos(a) * r * (tegak() ? 3.6 : 7), 0, Math.sin(a) * r * 3 + .6); };
  const isiPulau = () => {
    penghuni.forEach(q => buang(q.g)); penghuni = []; const semua = dewasa(), n = Math.max(1, Math.ceil(semua.length / MUAT)); halaman %= n; $('dino-lain').classList.toggle('mati', n < 2); $('alat-bebas').classList.toggle('mati', n < 2);
    semua.slice(halaman * MUAT, halaman * MUAT + MUAT).forEach((d, i, a) => { const m = K.buatDino(d, { warna: milik(d).warna }), g = new THREE.Group(), u = (i + .5) / a.length * 6.283; g.add(m.akar); g.scale.setScalar(skalaDino(d, 1) * .66 * (KECIL[d] || 1)); g.position.set(Math.cos(u) * (tegak() ? 2.4 : 4.8), 0, Math.sin(u) * 3 - .4); g.rotation.y = Math.random() * 6; adegan.add(g); penghuni.push({ d, m, g, tuju: tujuanBaru(), tunggu: Math.random() * 3, laju: 0, senang: 0, makan: 0, y: 0, geser: i * 1.7 }); });
    kartu('Ini pulaumu!'); petunjuk(semua.length ? 'Ketuk dinomu, atau ketuk tanah untuk memberi makan' : 'Besarkan dino pertamamu supaya pulau ini ramai'); kartuBaru(); $('resep').innerHTML = semua.length ? `<span class="hitung">${semua.length}/20</span>` : '';
  };
  const bukaPulau = () => { bersihkan(); bebas = true; putarBebas = 0; halaman = 0; S = { ...window.Level.susun(1), dunia: Math.floor((kemajuan.terakhir - 1) / 10) }; K.pasangTema(adegan, S.dunia, 0, 0, 8.4); layar = 'main'; fase = 'bebas'; $('hud').classList.add('bebas'); sembunyi('judul', 'menang', 'bintang', 'level', 'titik'); tampil('hud'); const hias = K.buatHiasanPulau(S.dunia); hias.position.set(tegak() ? .6 : 3.6, 0, -4.6); if (tegak()) hias.scale.setScalar(.8); pentas.add(hias); isiPulau(); K.suara.mulai(); aturArea(); gerakKamera(0, true); document.activeElement?.blur(); };
  const gerakPulau = dt => {
    penghuni.forEach(q => {
      const p = q.g.position, s = sajian.find(x => x.untuk === q); q.senang = Math.max(0, q.senang - dt * .6); q.makan = Math.max(0, q.makan - dt); let laju = 0; if (s) q.tuju.copy(s.m.position).setY(0);
      const dx = q.tuju.x - p.x, dz = q.tuju.z - p.z, j = Math.hypot(dx, dz), pj = q.m.ukuran.z * q.g.scale.x * .42; if (q.makan > 0 || q.senang > .2) laju = 0; else if (q.tunggu > 0 && !s) q.tunggu -= dt;
      else if (j > (s ? pj + .35 : .3)) { const a = Math.atan2(dx, dz); let b = a - q.g.rotation.y; b = Math.atan2(Math.sin(b), Math.cos(b)); q.g.rotation.y += b * Math.min(1, dt * 2.6); laju = Math.cos(b) > .3 ? (s ? 2 : .85) : .2; p.x += Math.sin(q.g.rotation.y) * laju * dt; p.z += Math.cos(q.g.rotation.y) * laju * dt; }
      else if (s) { q.makan = 1.5; K.suara.main('nyam'); pancar(s.m.position, 12, ['#6CC557', '#FFE9A8', '#FF8FB3'], 2, 6, .7, .8); buang(s.m); sajian.splice(sajian.indexOf(s), 1); nanti(1.3, () => { q.senang = 1; pancar(q.g.position.clone().setY(2), 12, ['#FF5E7E', '#FF9CB5'], 2.2, -.8, 1.2, 1.1); }); q.tuju = tujuanBaru(); } else { q.tuju = tujuanBaru(); q.tunggu = 1 + Math.random() * 4; }
      penghuni.forEach(o => { if (o === q) return; const a = p.x - o.g.position.x, b = p.z - o.g.position.z, d = Math.hypot(a, b) || 1; if (d < 1.9) { p.x += a / d * dt * 1.1; p.z += b / d * dt * 1.1; } }); q.laju += (laju - q.laju) * Math.min(1, dt * 6); q.y = q.senang > .55 ? Math.abs(Math.sin(t * 7)) * .5 : q.y * .8; p.y = q.y;
      q.m.gerak(t + q.geser, { laju: q.laju, senang: q.senang, makan: q.makan > 0 ? 1 : 0, menunduk: q.makan > 0 ? 1.1 : 0 });
    }); sajian.forEach((s, i) => { s.m.position.y = Math.max(0, s.m.position.y - dt * 7); s.m.rotation.y = t + i; });
  };
  const ketukPulau = (x, y) => {
    let h = null, j = 1e9; penghuni.forEach(q => { const [a, b] = kePiksel(q.g.position.clone().setY(q.m.ukuran.y * q.g.scale.x * .5)), d = Math.hypot(a - x, b - y) / perSatuan(); if (d < 1.35 && d < j) { j = d; h = q; } });
    if (h) { const s = SPESIES[h.d], n = milik(h.d).nama; h.senang = 1.2; kartu(n === s.nama ? n : `${n} si ${s.nama}`); kartuBaru(); K.suara.main('dino', 1); K.suara.ucap(`${n}. ${s.cerita[(Math.random() * 3) | 0]}`); petunjuk(s.cerita[(t * 3 | 0) % 3]); pancar(h.g.position.clone().setY(2), 14, ['#FF5E7E', '#FF9CB5', '#FFC629'], 2.6, -.6, 1.2, 1.1); return; }
    const p = keBidang(x, y, 0), bisa = penghuni.filter(q => !sajian.some(s => s.untuk === q)); if (!bisa.length || Math.abs(p.x) > 10 || p.z < -8 || p.z > 7) return; const q = bisa.sort((a, b) => a.g.position.distanceTo(p) - b.g.position.distanceTo(p))[0], m = K.buatMakanan(SPESIES[q.d].makan); m.position.set(p.x, 3, Math.max(-2.6, p.z)); m.scale.setScalar(.8); adegan.add(m); sajian.push({ m, untuk: q }); K.suara.main('ambil');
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

  // ---------- Layar pilih level, buku dino, lemari piala, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); aturArea(); };
  const GEMBOK = '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>';
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, w) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${DUNIA[w].nama}${selesai(w) === 10 ? `<img src="${gambarHadiah(w + 1)}" alt=", piala didapat">` : ''}</h3>${[0, 1].map(k => `<p>${SPESIES[w * 2 + k].nama}</p><div>${Array.from({ length: 5 }, (_, i) => {
      const l = w * 10 + k * 5 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}, ${TAHAP[i]}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : GEMBOK}</span></button>`;
    }).join('')}</div>`).join('')}</section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const bukaBuku = () => { bukaLembar('buku'); const ada = dewasa(); $('buku-jumlah').textContent = `${ada.length} dari 20 dino sudah besar`; $('buku-isi').innerHTML = SPESIES.map((s, d) => { const a = ada.includes(d), m = milik(d); return a ? `<button data-d="${d}"><img src="${gambarDino(d + 1)}" alt="" loading="lazy" width="300" height="240"><b style="--n:${s.nama.length}">${s.nama}</b><em>${m.nama === s.nama ? s.baca : `${m.nama} \u00b7 ${s.baca}`}</em><span>${s.ukuran}</span></button>` : `<div><img src="${gambarDino(d + 1)}" alt="" loading="lazy" width="300" height="240"><b>???</b><span>Rawat di level ${d * 5 + 1} sampai ${d * 5 + 5}</span></div>`; }).join(''); $('buku-gulir').scrollTop = 0; };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotakP = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotakP('mahkota', dapatMahkota(), 'Mahkota Kancil', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + DUNIA.map((d, i) => kotakP(i + 1, selesai(i) === 10, d.nama, selesai(i) === 10 ? 'Tamat!' : `${selesai(i)} dari 10 level`)).join(''); $('lemari-gulir').scrollTop = 0;
  };
  const lepasJari = () => { if (jariKini === null) return; jariKini = null; if (!bebas) st?.naik({ x: -999, y: -999 }); };
  const jedakan = () => {
    if (layar !== 'main') return; lepasJari(); layar = 'jeda'; sembunyi('hud', 'tangan'); tampil('layar-jeda'); $('jeda-teks').textContent = bebas ? 'Dinomu menunggu. Boleh lanjut atau keluar.' : `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`; $('ulangi').classList.toggle('mati', bebas);
    K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); aturArea(); document.activeElement?.blur(); };

  // ---------- Kendali ----------
  let jariKini = null, tekan = null; const P = e => ({ x: e.clientX, y: e.clientY }), bisa = () => layar === 'main' && fase === 'main' && st && !selesaiLangkah;
  addEventListener('keydown', e => { if (e.code === 'Escape') { if (['peta', 'buku', 'lemari'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); } });
  $('layar').addEventListener('pointerdown', e => {
    if (layar === 'menang' || layar === 'main' && fase === 'akhir') { pancar(keTegak(e.clientX, e.clientY, 1), 24, PESTA, 4.2, 4, 1, 1.1); K.suara.main('letus'); return; } // sentuh di mana saja: kembang api
    if (jariKini !== null || layar !== 'main' || !bebas && !bisa()) return; try { $('layar').setPointerCapture(e.pointerId); } catch { /* abaikan */ } jariKini = e.pointerId; diam = 0; sembunyi('tangan'); if (bebas) tekan = { ...P(e), awal: putarBebas, geser: false }; else st.turun(P(e));
  });
  $('layar').addEventListener('pointermove', e => { if (jariKini !== e.pointerId) return; if (bebas) { const d = e.clientX - tekan.x; if (Math.abs(d) > 14) tekan.geser = true; if (tekan.geser) putarBebas = K.batas(tekan.awal - d / innerWidth * 2.6, -1.2, 1.2); return; } if (bisa()) { diam = 0; st.geser(P(e)); } });
  const angkat = e => { if (jariKini !== e.pointerId) return; jariKini = null; diam = 0; if (layar !== 'main') return; if (bebas) { if (!tekan.geser && e.type === 'pointerup') ketukPulau(e.clientX, e.clientY); return; } st?.naik(e.type === 'pointercancel' ? { x: -999, y: -999 } : P(e)); };
  $('layar').addEventListener('pointerup', angkat); $('layar').addEventListener('pointercancel', angkat);
  $('kartu').addEventListener('click', () => K.suara.ucap($('kartu-teks').textContent));
  $('aksi').addEventListener('click', () => { const f = tombolAksi; if (!f || layar !== 'main') return; tombolAksi = null; f(); }); $('dino-lain').addEventListener('click', () => { if (fase !== 'bebas') return; halaman++; sajian.forEach(s => buang(s.m)); sajian = []; K.suara.main('ambil'); isiPulau(); });
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar', 'buka-pulau'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(kemajuan.terakhir)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-buku', 'buka-buku2'].forEach(i => $(i).addEventListener('click', bukaBuku)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari)); $('buka-pulau').addEventListener('click', bukaPulau);
  $('barang-level').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('buku' in b.dataset) bukaBuku(); else if ('lemari' in b.dataset) bukaLemari(); else bukaPulau(); });
  ['peta-kembali', 'buku-kembali', 'lemari-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar)); $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  const urutan = {}; $('buku-isi').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d, s = SPESIES[d], n = urutan[d] = ((urutan[d] ?? -1) + 1) % 3; b.querySelector('span').textContent = s.cerita[n]; K.suara.mulai(); K.suara.main('dino', 1); K.suara.ucap(`${s.nama}. ${s.cerita[n]}`); }); // sentuh kartu: suara dan cerita berikutnya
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
    senang = Math.max(0, senang - dt); const girang = senang > 0 || layar === 'menang' || fase === 'akhir'; K.gerakDunia(t); st?.langkah(dt); if (st?.maju) $('maju').firstElementChild.style.transform = `scaleX(${K.batas(st.maju(), 0, 1)})`; gerakDino(dt); if (bebas) gerakPulau(dt);
    kancil.akar.visible = !!letakKancil; if (letakKancil) { kancil.akar.position.set(letakKancil[0], girang ? Math.abs(Math.sin(t * 6.5)) * .28 : 0, letakKancil[1]); kancil.akar.rotation.y = layar === 'judul' ? .25 : .5; kancil.gerak(t, { senang: girang }); }
    piala.forEach(m => { const d = m.userData, u = d.u = Math.min(1, d.u + dt * 1.1); m.position.set(d.dua ? (d.i ? 1.5 : -1.2) : 0, d.i ? .9 + Math.sin(t * 2) * .12 : 0, .2); m.scale.setScalar(Math.max(.001, d.besar * pegas(u))); m.rotation.y = Math.sin(t * 1.1 + d.i) * .5 + (1 - u) * 6; });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .75; pancar(V((Math.random() - .5) * 8, 2.8 + Math.random() * 1.8, -3 - Math.random() * 2), 34, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 4.4, 3.5, 1.4, 1.2); K.suara.main('letus'); }
    gerakPartikel(dt); gerakKamera(dt); if (getar > 0 && !tenang) { getar = Math.max(0, getar - dt * 1.4); kamera.position.x += Math.sin(t * 70) * getar * .25; kamera.position.y += Math.cos(t * 83) * getar * .25; kamera.updateMatrixWorld(); }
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
  try { turun = K.batas(localStorage.getItem('dino-mutu') | 0, 0, TURUNAN.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TURUNAN[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('dino-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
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
  const layarAwal = () => { bersihkan(); bebas = false; layar = 'judul'; fase = 'awal'; tulisMain(); const a = dewasa(), d = a.length ? a[a.length - 1] : 0; K.pasangTema(adegan, Math.floor((kemajuan.terakhir - 1) / 10), 0, 0, 6.4); putarDino = .62; pasangDino(d, 1, milik(d).warna); besarDino = tujuBesar; pulang(); aturArea(); langkah(.016); gerakKamera(0, true); };
  ukur(); layarAwal();
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    sembunyi('layar-jeda'); tampil('judul'); layarAwal();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.DINO = {
    langkah, mainkan, adegan, render, kamera, bukaPulau, kePiksel, area, gambar: () => { render.shadowMap.needsUpdate = true; gambar(); }, berhenti: () => { henti = true; },
    st: () => st, dino: () => di, penghuni: () => penghuni, cara: () => st && fase === 'main' && !selesaiLangkah ? st.cara() : null, sorot: () => sorotKini(),
    status: () => ({ layar, fase, level, ke, k: st?.s?.k, jumlah: S.langkah?.length, nama: S.nama, namaDino, salah, bintang: jumlahBintang, kartu: $('kartu-teks').textContent, petunjuk: $('petunjuk').textContent, selesaiLangkah, gerak: gerak.length })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
