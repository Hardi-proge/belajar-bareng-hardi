// Alur permainan, kendali, kamera, dan tampilan.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), { KATA, DUNIA, JUMLAH_LEVEL } = window.Kata;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, besar = s => s.toUpperCase();
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.02;

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(45, 1, .1, 420);
  K.buatDunia(adegan);
  const perahu = K.buatPerahu(); perahu.akar.rotation.y = Math.PI; adegan.add(perahu.akar);
  const pulau = K.buatPulauTujuan(); pulau.visible = false; adegan.add(pulau);
  const TEMAN = [['monyet', 1.15], ['gajah', 1.3], ['kura', 1.2]].map(([j, s]) => { const k = K.buatTeman(j); k.akar.scale.setScalar(s); k.akar.rotation.y = -Math.PI / 2; k.akar.visible = false; pulau.add(k.akar); return k; });

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {}, kata: [] };
  try { const d = JSON.parse(localStorage.getItem('perahu-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); if (Array.isArray(d.kata)) kemajuan.kata = d.kata.filter(k => KATA[k]); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('perahu-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  // Level pertama tiap dunia selalu terbuka, supaya anak yang lebih besar bisa mulai dari yang sesuai
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined;

  // Piala: 10 level sebuah dunia selesai semua. Mahkota: 100 level selesai semua, lalu dipakai Kancil.
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;
  perahu.mahkota.visible = dapatMahkota();

  // ---------- Partikel ----------
  const NP = 300, partikel = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .17), K.bahanLengkung(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), NP), daftarP = [], bantu = new THREE.Object3D();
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
  const gerakPartikel = (dt, t) => {
    partikel.visible = daftarP.some(o => o.u > 0); if (!partikel.visible) return;
    daftarP.forEach((o, i) => {
      if (o.u > 0) { o.u -= dt; o.v.y -= o.g * dt; o.v.multiplyScalar(1 - dt * 1.2); o.p.addScaledVector(o.v, dt); }
      bantu.position.copy(o.p); bantu.rotation.set(t * 5 + i, t * 4 + i * 2, i); bantu.scale.setScalar(o.u > 0 ? o.s * Math.min(1, o.u / o.lama * 2) : 0);
      bantu.updateMatrix(); partikel.setMatrixAt(i, bantu.matrix);
    });
    partikel.instanceMatrix.needsUpdate = true;
  };
  // Buih di belakang perahu: lingkaran putih yang melebar lalu hilang
  const NB = 44, buih = new THREE.InstancedMesh(new THREE.RingGeometry(.2, .5, 14).rotateX(-Math.PI / 2), K.bahanLengkung(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .62, depthWrite: false })), NB), dB = Array.from({ length: NB }, () => ({ u: 0, x: 0, z: 0, s: 1 }));
  buih.frustumCulled = false; adegan.add(buih);
  let iB = 0, tungguBuih = 0;
  const gerakBuih = (dt, laju) => {
    if (laju > 1 && (tungguBuih -= dt) < 0) { tungguBuih = .09; for (const k of [-1, 1]) { const o = dB[iB++ % NB]; o.u = 1; o.x = X.x + k * (iB % 4 < 2 ? .75 : 1.8); o.z = X.z + 1.2; o.s = k; } }
    dB.forEach((o, i) => {
      if (o.u > 0) { o.u -= dt * .75; o.x += o.s * dt * .9; }
      const v = Math.max(0, o.u); bantu.position.set(o.x, .12 + K.ombak(o.x, o.z, t), o.z); bantu.rotation.set(0, i, 0); bantu.scale.setScalar(v ? (1.9 - v) * Math.min(1, v * 2.2) : 0); bantu.updateMatrix(); buih.setMatrixAt(i, bantu.matrix);
    });
    buih.instanceMatrix.needsUpdate = true;
  };

  // ---------- Tampilan ----------
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const ikon = k => `gambar/kata/${k}.webp`, tulisSuku = k => KATA[k], gambarHadiah = n => `gambar/hadiah/${n}.webp`;
  const pesan = teks => { $('kartu-teks').textContent = teks; };
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(4, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  // Nama huruf untuk dibacakan
  const sebut = s => ({ ng: 'eng', ny: 'enye' })[s.toLowerCase()] || (s.length === 1 ? besar(s) : s.toLowerCase());

  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'jalan', level = 1, L, jarak = 2.9, soalKe = 0, kepingKe = 0, t = 0, tugas = [], lamaMain = 0, salah = 0, pilihanKe = 0, laju = 0, lajuMaks = 9, pelan = 1, jumlahPilihan = 0;
  const X = { x: 0, z: 0, tuju: 0, v: 0 }; // letak perahu; `tuju` = x yang diinginkan kemudi
  let jejak = [], rakit = [], apung = null, balokTerbang = [], bintang = [], benda = null, tujuan = null, ambilBintang = 0, lanjutKe = 1, pesta = false, buktiBantu = false, pameran = [];
  const tepiX = () => (L.jalur - 1) / 2 * jarak + .5; // batas kiri dan kanan jalur perahu
  const nanti = (d, f) => tugas.push({ s: t + d, f });
  const soal = () => L.soal[soalKe], keping = () => soal().keping[kepingKe];
  const bahanBintang = K.bahanLengkung(K.bahanDasar({ color: '#FFC629', roughness: .35, emissive: '#FFC629', emissiveIntensity: .4 }));

  const gambarSlot = () => {
    const s = soal();
    $('slot').className = L.jenis === 'kalimat' ? 'kalimat' : '';
    $('slot').innerHTML = s.keping.map((p, i) => {
      const isi = p.terisi || i < kepingKe || fase === 'pulau', kini = i === kepingKe && fase !== 'pulau';
      return `<span class="${isi ? 'isi' : ''} ${kini ? 'kini' : ''}${p.terisi ? ' dasar' : ''}">${isi || (tampilContoh(i)) ? p.teks : ''}</span>`;
    }).join('');
  };
  // Contoh huruf samar: di awal tiap dunia, setelah keliru, dan pada kalimat bila tidak ada pembaca suara
  const tampilContoh = i => {
    const ke = (level - 1) % 10;
    if (i === kepingKe && buktiBantu) return true;
    if (L.jenis === 'kalimat') return ke < 5 || !K.suara.adaUcapan || K.suara.senyap;
    return L.dunia === 7 ? false : ke < (L.dunia === 0 ? 4 : 2);
  };
  const ajakan = () => {
    const s = soal();
    if (L.jenis === 'kalimat') return ['Susun kalimat ini', `Susun kalimat ini. ${s.kata}.`];
    if (L.jenis === 'awal') return L.dunia === 0 ? [`Cari huruf ${s.keping[0].teks}`, `${s.keping[0].teks}. ${s.kata}. Cari huruf ${s.keping[0].teks}!`] : ['Huruf pertamanya apa?', `${s.kata}. Huruf pertamanya apa?`];
    if (L.jenis === 'isi') return ['Huruf apa yang hilang?', `${s.kata}. Huruf apa yang hilang?`];
    return [L.jenis === 'suku' ? 'Susun suku katanya' : 'Ayo mengeja', `Ayo mengeja: ${s.kata}.`];
  };

  // ---------- Rakit yang ditarik ----------
  const posisiJejak = z => { // letak x jalur yang dilewati perahu saat berada di z
    for (let i = jejak.length - 1; i > 0; i--) if (jejak[i - 1][0] >= z && jejak[i][0] <= z) { const a = jejak[i - 1], b = jejak[i], u = (a[0] - z) / Math.max(1e-4, a[0] - b[0]); return a[1] + (b[1] - a[1]) * u; }
    return z < X.z ? X.x : jejak[0]?.[1] ?? X.x;
  };
  const letakRakit = dt => {
    let z = X.z + 2.75;
    rakit.forEach(g => {
      z += g.panjang / 2; const x = posisiJejak(z), x2 = posisiJejak(z - 1);
      g.akar.position.set(x, K.ombak(x, z, t), z); g.akar.rotation.set(0, Math.atan2(x2 - x, 1) * -1, Math.sin(t * 1.6 + z) * .04);
      g.u = Math.min(1, g.u + dt * 2.6); const u = g.u; g.akar.scale.setScalar(u < 1 ? Math.max(.001, 1 - Math.pow(1 - u, 3) * Math.cos(u * 9)) : 1);
      g.loncat = Math.max(0, (g.loncat || 0) - dt * 1.8); g.balok.position.y = 1.08 + Math.sin(g.loncat * Math.PI) * .9;
      z += g.panjang / 2;
    });
  };
  const tambahRakit = teks => { const g = K.buatRakit(teks, rakit.length); adegan.add(g.akar); rakit.push(g); return g; };
  const lepasRakit = (pesta = true) => { rakit.forEach(g => { if (pesta) pancar(g.akar.position.clone().setY(1), 7, PESTA, 2.6, 5, .6); adegan.remove(g.akar); g.balok.material.dispose(); }); rakit = []; };
  const buangPilihan = () => { if (!apung) return; adegan.remove(apung.g); apung.isi.forEach(b => b.balok.material.dispose()); apung = null; };

  // ---------- Soal ----------
  const jalurKini = () => K.batas(Math.round(X.x / jarak + (L.jalur - 1) / 2), 0, L.jalur - 1); // jalur terdekat dengan perahu
  const pasangPilihan = (jauh, ulang) => {
    const p = keping(); let pilihan = p.pilihan;
    if (ulang) { const n = 1 + (salah % (pilihan.length - 1 || 1)); pilihan = pilihan.map((_, i) => pilihan[(i + n) % pilihan.length]); }
    buangPilihan(); apung = K.buatPilihan(pilihan, jarak); apung.z = X.z - jauh; apung.u = 0; apung.g.position.z = apung.z; adegan.add(apung.g);
    if (!ulang) { // tiga bintang disebar di antara apung
      pilihanKe++;
      if ([.25, .55, .85].some(q => Math.max(1, Math.round(q * jumlahPilihan)) === pilihanKe) && bintang.length < 3) {
        const m = new THREE.Mesh(K.geoBintang, bahanBintang); m.scale.setScalar(1.5); m.castShadow = true; adegan.add(m);
        const jalur = (jalurKini() + 1 + (level + pilihanKe) % (L.jalur - 1)) % L.jalur; m.position.set(K.jalurX(jalur, L.jalur, jarak), 1.3, X.z - jauh * .5); bintang.push({ m, ambil: false });
      }
    }
  };
  const mulaiSoal = i => {
    soalKe = i; fase = 'jalan'; $('hud').classList.remove('berhenti'); buktiBantu = false; kepingKe = soal().keping.findIndex(p => !p.terisi); pelan = 1;
    const [tulis, ucap] = ajakan(); $('kartu-gambar').src = ikon(soal().gambar); $('kartu-gambar').alt = L.dunia === 0 ? soal().gambar : ''; pesan(tulis); gambarSlot();
    $('kartu').classList.remove('baru'); void $('kartu').offsetWidth; $('kartu').classList.add('baru');
    K.suara.ucap(ucap); pasangPilihan(jarakPilihan() + 8);
  };
  const jarakPilihan = () => L.jenis === 'kalimat' ? 56 : L.jenis === 'suku' ? 48 : 44;
  const ambilPilihan = () => {
    const i = jalurKini(), pilih = apung.isi[i], p = keping(), pos = V(K.jalurX(i, L.jalur, jarak), 1.3, apung.z);
    apung.lewat = true;
    if (pilih.teks !== p.teks) { // tidak dihukum: balok memantul, lalu pilihan yang sama datang lagi
      salah++; buktiBantu = true; pelan = .8; K.suara.main('keliru'); pancar(pos, 10, ['#ffffff', '#c9d3da'], 2.6);
      balokTerbang.push({ m: pilih.balok, v: V((X.x > 0 ? 1 : -1) * 5, 7, -laju - 3), u: 1.4 }); adegan.attach(pilih.balok);
      const teks = L.jenis === 'kalimat' || L.jenis === 'suku' ? `Itu ${pilih.teks}. Cari ${p.teks}, ya!` : `Itu huruf ${pilih.teks}. Cari ${p.teks}, ya!`;
      pesan(teks); K.suara.ucap(`Itu ${sebut(pilih.teks)}. Cari ${sebut(p.teks)}, ya!`); gambarSlot(); nanti(.55, () => { if (fase === 'jalan') pasangPilihan(jarakPilihan() * .85, true); });
      return;
    }
    pilih.q.visible = false; buktiBantu = false; pelan = 1; K.suara.main('ambil'); pancar(pos, 24, PESTA, 4, 5, .9); seru(p.teks);
    tambahRakit(p.teks); kepingKe++;
    while (soal().keping[kepingKe]?.terisi) kepingKe++;
    gambarSlot();
    if (kepingKe < soal().keping.length) {
      pesan(L.jenis === 'kalimat' ? 'Lanjutkan kalimatnya' : 'Lanjutkan!');
      const q = keping(); K.suara.ucap(L.dunia < 5 ? `${sebut(p.teks)}. Sekarang ${sebut(q.teks)}.` : sebut(p.teks));
      nanti(.45, () => pasangPilihan(jarakPilihan()));
    } else {
      pesan('Ke pulau!'); K.suara.ucap(`${sebut(p.teks)}. Hebat!`);
      nanti(.35, () => {
        const panjang = soal().keping.reduce((a, k) => a + K.panjangRakit(k.teks), 0) + 4.4; tujuan = X.z - 40;
        pulau.position.set(K.jalurX(L.jalur - 1, L.jalur, jarak) + 11.5, 0, tujuan + panjang / 2 - 2.2); pulau.visible = true; pulau.userData.panjang = panjang;
        benda = K.buatBenda(soal().gambar, 3.4); benda.position.set(-1.6, 2.1, 0); benda.rotation.y = -Math.PI / 2; benda.visible = false; pulau.add(benda);
        TEMAN.forEach((k, i) => { k.akar.visible = i === (soalKe + level) % 3; k.akar.position.set(-3.6, .95, i % 2 ? 3.9 : -3.6); k.senang = false; });
        fase = 'menuju';
      });
    }
  };
  const tibaDiPulau = () => {
    fase = 'pulau'; $('hud').classList.add('berhenti'); buangPilihan(); laju = 0; const s = soal(), n = s.keping.length, tempo = Math.min(.42, 2.4 / n);
    K.suara.main('peluit'); gambarSlot();
    if (rakit.length !== n) { // lengkapi huruf yang sejak awal sudah terisi, urut dari depan
      lepasRakit(false); s.keping.forEach((p, i) => nanti(.35 + i * tempo, () => { tambahRakit(p.teks); K.suara.main('hitung', i % 8); }));
    } else rakit.forEach((g, i) => nanti(.35 + i * tempo, () => { g.loncat = 1; K.suara.main('hitung', i % 8); }));
    const habis = .5 + n * tempo;
    nanti(.3, () => { pesan(s.suku ? s.suku.join(' - ') : 'Kalimatnya jadi!'); K.suara.ucap(s.suku ? `${s.suku.length > 1 ? s.suku.join(', ') + '. ' : ''}${s.kata}!` : `${s.kata}.`); });
    nanti(habis, () => {
      benda.visible = true; benda.userData.u = 0; K.suara.main('hore'); pancar(benda.getWorldPosition(V(0, 0, 0)).add(V(0, 1.5, 0)), 46, PESTA, 5, 6, 1.3); TEMAN.forEach(k => { k.senang = true; });
      if (KATA[s.gambar] && !kemajuan.kata.includes(s.gambar)) { kemajuan.kata.push(s.gambar); simpan(); }
    });
    nanti(habis + (s.suku ? 2.6 : 3.4), () => {
      if (soalKe === L.soal.length - 1) { menang(); return; }
      lepasRakit(); fase = 'jalan'; K.suara.main('peluit'); mulaiSoal(soalKe + 1);
    });
  };

  const bersihkan = () => {
    pesta = false; perahu.akar.visible = true; tugas = []; lepasRakit(false); buangPilihan(); balokTerbang.forEach(b => adegan.remove(b.m)); balokTerbang = []; bintang.forEach(b => adegan.remove(b.m)); bintang = [];
    pameran.forEach(m => adegan.remove(m)); pameran = []; if (benda) pulau.remove(benda); benda = null; pulau.visible = false; tujuan = null;
  };
  const siapkan = l => {
    level = l; L = window.Kata.susun(l); bersihkan(); jarak = L.jenis === 'kalimat' ? 4.3 : L.jenis === 'suku' ? 3.2 : 2.9;
    K.pasangTema(adegan, L.dunia);
    X.x = X.tuju = X.z = X.v = 0; jejak = [[30, X.x]]; laju = 0; t = 0; lamaMain = 0; salah = 0; pilihanKe = 0; ambilBintang = 0; soalKe = 0; fase = 'jalan';
    lajuMaks = 8.6 + L.dunia * .22; jumlahPilihan = L.soal.reduce((a, s) => a + s.keping.filter(p => !p.terisi).length, 0);
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); $('bintang').setAttribute('aria-label', 'Bintang: 0 dari 3');
    K.buangTekstur();
  };
  // Di HP: layar penuh dan mendatar. iPhone tidak mengizinkan kunci arah, jadi di sana muncul ajakan memutar HP.
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('petunjuk').textContent = ''; $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = id => $(id).classList.remove('mati');
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); siapkan(l); layar = 'main'; kemudi.clear();
    sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'album', 'lemari'); tampil('hud');
    $('petunjuk').textContent = l > 3 ? '' : matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Kemudi: tahan tombol panah kiri atau kanan' : 'Tahan panah untuk membelokkan perahu';
    K.suara.mulai(); K.suara.main('peluit'); mulaiSoal(0); gerakKamera(0, true); render.compile(adegan, kamera); document.activeElement?.blur();
  };
  const menang = () => {
    layar = 'menang'; const n = ambilBintang, d = Math.floor((level - 1) / 10), baru = kemajuan.bintang[level] === undefined;
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul');
    // Semua benda di level ini berjajar di peron
    pulau.remove(benda); benda = null; TEMAN.forEach((k, i) => { k.akar.visible = true; k.senang = true; k.akar.position.set([-3.6, -3.3, -4.4][i], .95, [-3.8, 4.8, 2.8][i]); });
    const piala = baru && selesai(d) === 10, mahkota = baru && dapatMahkota(), nama = K.TEMA[d].nama; perahu.mahkota.visible = dapatMahkota();
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    if (piala) pameran = [K.buatPiala(d), ...(mahkota ? [K.buatMahkota()] : [])].map((m, i) => { m.position.set(pulau.position.x - 3.9, .95, pulau.position.z); m.userData = { u: 0, besar: i ? 1.2 : 1.1 }; adegan.add(m); return m; });
    else pameran = [...new Set(L.soal.map(s => s.gambar))].map((g, i, d) => { const m = K.buatBenda(g, d.length > 4 ? 1.8 : 2.2); m.position.set(pulau.position.x - 1.6 - (d.length > 4 && i % 2 ? 1.6 : 0), d.length > 4 && i % 2 ? 1.4 : 2.1, pulau.position.z + (i - (d.length - 1) / 2) * (d.length > 4 ? 1.35 : 2.1)); m.rotation.y = -Math.PI / 2; adegan.add(m); return m; });
    pesta = piala; $('menang').classList.toggle('piala', piala);
    if (piala) { // kamera mendekat ke hadiah: perahu disembunyikan, teman berdiri di sampingnya
      perahu.akar.visible = false; rakit.forEach(r => { r.akar.visible = false; }); TEMAN[2].akar.visible = false;
      TEMAN[0].akar.position.set(-3.3, .95, -2.5); TEMAN[1].akar.position.set(mahkota ? -1.4 : -3, .95, mahkota ? 5.6 : 2.7);
    }
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = mahkota ? 'Kamu dapat mahkota!' : piala ? 'Kamu dapat piala!' : `Level ${level} selesai!`; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = mahkota ? '100 level selesai semua. Kancil sekarang memakai mahkotamu!' : piala ? `10 level ${nama} selesai semua` : selesai(d) < 10 ? `Piala: ${selesai(d)} dari 10 level` : '';
    $('kata-level').innerHTML = piala ? '<button data-lemari>Lihat lemari piala</button>' : L.jenis === 'kalimat' ? L.soal.map(s => `<button data-u="${s.kata}">${s.kata}</button>`).join('') : L.soal.map(s => `<button data-u="${s.suku.join(', ')}. ${s.kata}"><img src="${ikon(s.gambar)}" alt="">${s.kata}</button>`).join('');
    K.suara.main(piala ? 'piala' : 'hore'); K.suara.ucap(mahkota ? 'Luar biasa! Seratus level selesai semua. Kamu dapat mahkota!' : piala ? `Selamat! Kamu dapat piala ${nama}.` : `Hore! Level ${level} selesai.`);
  };

  // ---------- Layar pilih level, album kata, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); };
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, d) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${T.nama}${selesai(d) === 10 ? `<img src="${gambarHadiah(d + 1)}" alt=", piala didapat">` : ''}</h3><p>${DUNIA[d].belajar}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const bukaAlbum = () => {
    bukaLembar('album'); const semua = Object.keys(KATA).sort(), ada = kemajuan.kata.length;
    $('album-jumlah').textContent = ada === semua.length ? `Semua ${ada} kata sudah kamu temukan. Hebat!` : `${ada} dari ${semua.length} kata sudah kamu temukan. Eja katanya di game untuk membuka gambarnya.`;
    $('album-isi').innerHTML = semua.map(k => kemajuan.kata.includes(k) ? `<button data-u="${KATA[k].split('-').join(', ')}. ${k}" aria-label="${k}"><img src="${ikon(k)}" alt=""><b>${k}</b><span>${tulisSuku(k)}</span></button>` : `<div><img class="rahasia" src="${ikon(k)}" alt=""><b>?</b><span>${besar(k[0])}...</span></div>`).join('');
    $('album-gulir').scrollTop = 0;
  };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotak = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotak('mahkota', dapatMahkota(), 'Mahkota Kancil', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + K.TEMA.map((T, d) => kotak(d + 1, selesai(d) === 10, T.nama, selesai(d) === 10 ? 'Tamat!' : `${selesai(d)} dari 10 level`)).join('');
    $('lemari-gulir').scrollTop = 0;
  };
  const jedakan = () => {
    if (layar !== 'main') return;
    layar = 'jeda'; kemudi.clear(); sembunyi('hud'); tampil('layar-jeda'); $('jeda-teks').textContent = `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`;
    K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); document.activeElement?.blur(); };

  // ---------- Kendali ----------
  const kemudi = new Set(); // arah yang sedang ditahan
  const tahan = d => { if (layar !== 'main') return; kemudi.add(d); if ($('petunjuk').textContent) nanti(1.2, () => { $('petunjuk').textContent = ''; }); };
  const lonceng = () => { if (layar === 'main') K.suara.main('lonceng'); };
  const TOMBOL = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { if (['peta', 'album', 'lemari'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); return; }
    if (layar !== 'main' || e.repeat) return;
    if (TOMBOL[e.code]) { tahan(TOMBOL[e.code]); e.preventDefault(); }
    if (e.code === 'Space' && document.activeElement.tagName !== 'BUTTON') { lonceng(); e.preventDefault(); }
  });
  addEventListener('keyup', e => { if (TOMBOL[e.code]) kemudi.delete(TOMBOL[e.code]); });
  addEventListener('blur', () => kemudi.clear());
  for (const [id, tekan, lepas] of [['kiri-kemudi', () => tahan(-1), () => kemudi.delete(-1)], ['kanan-kemudi', () => tahan(1), () => kemudi.delete(1)], ['lonceng', lonceng, () => {}]]) {
    const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); tekan(); b.classList.add('tekan'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, () => { lepas(); b.classList.remove('tekan'); }));
    b.addEventListener('click', e => { if (e.detail === 0) { tekan(); setTimeout(lepas, 350); } });
  }
  // Menggeser jari di laut juga membelokkan perahu
  let usap = null;
  $('layar').addEventListener('pointerdown', e => { if (layar === 'main') usap = { id: e.pointerId, x: e.clientX, awal: X.tuju }; });
  $('layar').addEventListener('pointermove', e => { if (usap?.id !== e.pointerId || layar !== 'main') return; X.tuju = K.batas(usap.awal + (e.clientX - usap.x) / Math.min(innerWidth, 900) * jarak * 6, -tepiX(), tepiX()); if (Math.abs(e.clientX - usap.x) > 30) $('petunjuk').textContent = ''; });
  ['pointerup', 'pointercancel'].forEach(n => $('layar').addEventListener(n, () => { usap = null; }));
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(level)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  $('kartu').addEventListener('click', () => { if (fase !== 'pulau') K.suara.ucap(ajakan()[1]); });
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-album', 'buka-album2'].forEach(i => $(i).addEventListener('click', bukaAlbum)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari));
  ['peta-kembali', 'album-kembali', 'lemari-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar));
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  ['album-isi', 'kata-level'].forEach(i => $(i).addEventListener('click', e => { const b = e.target.closest('button'); if (b && 'lemari' in b.dataset) bukaLemari(); else if (b) { K.suara.siap(); K.suara.main('klik'); K.suara.ucap(b.dataset.u); } }));
  const gambarSuara = () => { $('suara').classList.toggle('senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); };
  $('suara').addEventListener('click', () => { K.suara.ganti(); gambarSuara(); $('suara').blur(); }); gambarSuara();

  // ---------- Kamera ----------
  const lihat = V(0, 1, 0), mata = V(0, 6, 16);
  const gerakKamera = (dt, langsung) => {
    const rasio = innerWidth / innerHeight, tegak = rasio < .8; let ke, dari, lekukX = 0, cepat = 4;
    if (layar === 'judul') {
      const a = Math.sin(t * .2) * (tenang ? 0 : .12), g = rasio > 1.1 ? 1 : 0; // di layar lebar judul ada di kiri, perahu di kanan
      ke = V(X.x + 2.9 * g, tegak ? 1.6 : 1.5, X.z + (tegak ? .5 : 1)); dari = V(X.x - (tegak ? 4.6 : 5) - a * 6, tegak ? 3 : 2.9, X.z - (tegak ? 13 : 8.6));
    } else if (pesta) { // layar lebar: tulisan di kiri, hadiah di kanan
      const dua = pameran.length > 1, d = Math.max(tegak ? (dua ? 13 : 9) : 8, tegak ? 0 : (dua ? 7.4 : 6.2) / Math.tan(kamera.fov * Math.PI / 360) / rasio), z = pulau.position.z - (rasio > 1.1 ? (dua ? 1.7 : 2.9) : 0), x = pulau.position.x - 3.9;
      ke = V(x, tegak ? (dua ? 3.3 : 2) : 2.5, z); dari = V(x - d, tegak ? 3.6 : 3, z + (tenang ? 0 : Math.sin(t * .3) * .4)); cepat = 3;
    } else if (layar === 'menang' || fase === 'pulau') {
      const p = (pulau.userData.panjang || 12) + 1.5, z = pulau.position.z, d = Math.max(tegak ? 15 : 11, p / 2 / Math.tan(kamera.fov * Math.PI / 360) / rasio + 1);
      ke = V(X.x + 2, tegak ? 2.2 : layar === 'menang' ? 2.1 : 2.7, z); dari = V(X.x - d, 3.6 + d * .13, z + (tenang ? 0 : Math.sin(t * .3) * 1.2)); cepat = 3;
    } else {
      const n = Math.min(rakit.length, 4), k = tegak ? 1.25 : 1; lekukX = Math.sin(X.z * .011) * .0014;
      ke = V(X.x * .5, innerHeight < 480 ? 1.9 : 1.5, X.z - 9); dari = V(X.x * .6, (6.2 + n * .4) * k, X.z + (10.6 + n * 1.05) * k); cepat = 5;
    }
    const a = langsung ? 1 : 1 - Math.exp(-dt * cepat);
    if (layar === 'main' && fase !== 'pulau' && !langsung) { lihat.z += geserKamera; mata.z += geserKamera; } // kamera ikut maju tanpa tertinggal
    lihat.lerp(ke, a); mata.lerp(dari, a); kamera.position.copy(mata); kamera.lookAt(lihat); K.jauh.position.set(mata.x, 0, mata.z);
    K.lekuk.value.x += (lekukX - K.lekuk.value.x) * Math.min(1, a * .5); K.lekuk.value.y = -.0016;
    const s = K.matahari.target.position, q = layar === 'judul' ? 0 : fase === 'pulau' ? pulau.position.z : X.z - 7; s.set(0, 0, Math.round((q || X.z) * 2) / 2); K.matahari.position.copy(s).add(V(-13, 24, layar === 'judul' ? -9 : 9));
  };
  let geserKamera = 0;

  // ---------- Langkah permainan ----------
  let kembang = 0, kelasMain = null;
  const langkah = dt => {
    if (kelasMain !== (layar === 'main')) document.body.classList.toggle('main', kelasMain = layar === 'main');
    if (['peta', 'jeda', 'album'].includes(layar)) return;
    t += dt; K.waktu.value = t; if (layar === 'main') lamaMain += dt;
    const siap = tugas.filter(x => x.s <= t); tugas = tugas.filter(x => x.s > t); siap.forEach(x => x.f());
    // Laju: melambat halus menjelang pulau
    let maks = layar === 'main' ? lajuMaks * pelan : 0;
    if (fase === 'pulau') maks = 0; else if (fase === 'menuju') maks = Math.min(lajuMaks * 1.15, Math.sqrt(2 * 4 * Math.max(0, X.z - tujuan)) + .25);
    laju += (maks - laju) * (1 - Math.exp(-dt * (fase === 'menuju' ? 9 : 2.4)));
    const geser = layar === 'main' && fase !== 'pulau' ? -laju * dt : 0; geserKamera = geser; X.z += geser;
    // Tombol menggeser tujuan, perahu mengikutinya dengan halus. Dekat huruf, perahu ditarik sedikit ke huruf terdekat.
    if (fase !== 'pulau' && layar === 'main') {
      let arah = 0; kemudi.forEach(d => { arah += d; });
      if (arah) X.tuju = K.batas(X.tuju + arah * dt * 7.5, -tepiX(), tepiX());
      else if (!usap && apung && !apung.lewat && X.z - apung.z < 14) X.tuju += (K.jalurX(jalurKini(), L.jalur, jarak) - X.tuju) * (1 - Math.exp(-dt * 3));
      const lama = X.x; X.x += (X.tuju - X.x) * (1 - Math.exp(-dt * 6)); X.v += ((X.x - lama) / Math.max(dt, .001) - X.v) * (1 - Math.exp(-dt * 8));
    } else X.v *= 1 - Math.min(1, dt * 4);
    if (X.z < jejak.at(-1)[0] - .15) { jejak.push([X.z, X.x]); if (jejak.length > 240) jejak.shift(); }
    perahu.akar.position.set(X.x, K.ombak(X.x, X.z, t), X.z); perahu.akar.rotation.y = Math.PI - Math.atan2(X.v, 9);
    perahu.gerak(t, laju, K.batas(-X.v / 7, -1, 1), fase === 'pulau' || layar === 'menang' || layar === 'judul'); letakRakit(dt); gerakBuih(dt, laju);
    if (fase === 'menuju' && X.z - tujuan < .06) tibaDiPulau();
    if (apung) {
      apung.u = Math.min(1, apung.u + dt * 2); const u = apung.u, s = 1 - Math.pow(1 - u, 3); apung.g.position.y = (s - 1) * 3;
      apung.isi.forEach((b, i) => { b.q.position.y = K.ombak(b.q.position.x, apung.z, t) + Math.sin(t * 2.2 + i) * .06; b.q.rotation.set(Math.sin(t * 1.7 + i) * .05, Math.sin(t * 1.1 + i) * .12, Math.sin(t * 1.4 + i * 2) * .05); });
      if (!apung.lewat && X.z - 2.6 <= apung.z && layar === 'main') ambilPilihan(); else if (apung?.lewat && apung.z > X.z + 18) buangPilihan();
    }
    balokTerbang = balokTerbang.filter(b => { b.u -= dt; b.v.y -= 16 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 5; b.m.rotation.z += dt * 4; if (b.u <= 0) adegan.remove(b.m); return b.u > 0; });
    bintang.forEach((b, i) => {
      if (b.ambil) return; b.m.rotation.y = t * 2; b.m.position.y = 1.3 + Math.sin(t * 2.5 + i) * .12;
      if (Math.abs(b.m.position.z - X.z) < 2 && Math.abs(b.m.position.x - X.x) < 1.2) { b.ambil = true; b.m.visible = false; ambilBintang++; K.suara.main('bintang'); pancar(b.m.position, 24, ['#ffc629', '#fff6e0'], 4, 5, 1); $('bintang').children[ambilBintang - 1].classList.add('isi'); $('bintang').setAttribute('aria-label', `Bintang: ${ambilBintang} dari 3`); }
    });
    if (pulau.visible) {
      TEMAN.forEach((k, i) => { if (k.akar.visible) k.gerak(t + i, k.senang); });
      if (benda?.visible) { const u = benda.userData.u = Math.min(1, benda.userData.u + dt * 1.6); benda.scale.setScalar(u < 1 ? Math.max(.001, 1 - Math.pow(1 - u, 3) * Math.cos(u * 9)) : 1); benda.rotation.y = -Math.PI / 2 + Math.sin(t * 1.6) * .35; benda.position.y = 2.1 + Math.abs(Math.sin(t * 3)) * .18; }
      pameran.forEach((m, i) => {
        if (m.userData.besar) { const u = m.userData.u = Math.min(1, m.userData.u + dt * 1.1); m.scale.setScalar(m.userData.besar * Math.max(.001, 1 - Math.pow(1 - u, 3) * Math.cos(u * 9))); m.rotation.y = -Math.PI / 2 + Math.sin(t * 1.1 + i) * .6 + (1 - u) * 6; const lebar = innerWidth > innerHeight * 1.1; if (i) { m.position.y = (lebar ? 1.7 : 4.8) + Math.sin(t * 2) * .12; m.position.z = pulau.position.z + (lebar ? 3 : 0); } return; }
        m.rotation.y = -Math.PI / 2 + Math.sin(t * 1.5 + i) * .35; });
      if (fase !== 'pulau' && fase !== 'menuju' && pulau.position.z > X.z + 40) { pulau.visible = false; if (benda) { pulau.remove(benda); benda = null; } }
    }
    if (layar === 'menang' && (kembang -= dt) < 0) {
      kembang = tenang ? 1.8 : .6; pancar(V(pulau.position.x - 3 + Math.random() * 6, 5.5 + Math.random() * 3, pulau.position.z + (Math.random() - .5) * 16), 40, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 6, 3.5, 1.5, 1.5); K.suara.main('letus');
    }
    gerakPartikel(dt, t); gerakKamera(dt); K.gerakDunia(layar === 'main' && fase !== 'pulau' ? mata.z : X.z + 12, t, dt, X.x, pulau.visible ? [pulau.position.z - 13, pulau.position.z + 13] : null, layar === 'judul' ? 125 : layar === 'menang' || fase === 'pulau' ? 70 : 0);
  };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.5 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.fov = kamera.aspect < .8 ? 62 : 45; kamera.updateProjectionMatrix(); };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TAHAP = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let tahap = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { tahap = K.batas(localStorage.getItem('perahu-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  for (let i = 0; i < tahap; i++) TAHAP[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('perahu-mutu', tahap); } catch { /* abaikan */ } } else siaSia++; }
    sebelumnya = 0;
    // Bila dua kali tidak menolong, penyebabnya bukan gambar (misalnya mode hemat baterai), jadi berhenti menurunkan
    if (rata > 1 / 48 && tahap < TAHAP.length && siaSia < 2) { sebelumnya = rata; TAHAP[tahap++](); ukur(); }
  };
  // Layar 120 atau 144 Hz: gambar tiap dua penyegaran, karena laju yang tetap terasa lebih halus
  let pembagi = 1, urutan = 0, segar = 0; const jarakSegar = [];
  const ukurLayar = ms => {
    if (segar) jarakSegar.push(ms - segar); segar = ms; if (jarakSegar.length < 90) return;
    const d = jarakSegar.sort((a, b) => a - b)[9]; jarakSegar.length = 0; pembagi = K.batas(Math.round(1000 / 60 / d - .15), 1, 3);
  };
  const bingkai = ms => {
    if (henti) return; requestAnimationFrame(bingkai);
    if (K.hemat) { ukurLayar(ms); if (++urutan % pembagi) return; }
    const nyata = (ms - akhir) / 1000; akhir = ms;
    if (nyata <= 0 || nyata > 1 || ['peta', 'album', 'lemari'].includes(layar)) return;
    langkah(Math.min(nyata, .05)); if (K.hemat && nomor++ % 2 === 0) render.shadowMap.needsUpdate = true;
    render.render(adegan, kamera); nilaiKelancaran(nyata);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { jedakan(); K.suara.jeda(); } else if (layar === 'menang') K.suara.mulai(); });
  // Font dimuat dulu supaya tulisan di balok memakai huruf yang sama dengan tombol
  document.fonts?.load('800 128px Grandstander', 'Aa').catch(() => {});

  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; }; tulisMain();
  const judul = () => { ['A', 'B', 'C'].forEach(h => { tambahRakit(h).u = 1; }); };
  siapkan(kemajuan.terakhir); judul(); document.fonts?.load('800 128px Grandstander', 'ABC').then(() => { if (layar === 'judul') { lepasRakit(false); K.buangTekstur(); judul(); } }, () => {});
  ukur(); langkah(.016); gerakKamera(0, true); 
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    layar = 'judul'; sembunyi('layar-jeda'); tampil('judul'); siapkan(kemajuan.terakhir); judul(); tulisMain(); langkah(.016); gerakKamera(0, true);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.PERAHU = {
    langkah, mainkan, adegan, arahkan: x => { X.tuju = x; }, render, gambar: () => { render.shadowMap.needsUpdate = true; render.render(adegan, kamera); }, berhenti: () => { henti = true; },
    status: () => ({ layar, fase, level, soalKe, kepingKe, lamaMain, salah, bintang: ambilBintang, laju, x: X.x, z: X.z, benar: apung && !apung.lewat && fase === 'jalan' ? apung.isi.map(b => [b.q.position.x, b.teks === keping().teks]) : null,
      xBintang: bintang.find(b => !b.ambil && b.m.position.z < X.z)?.m.position.x ?? null, rakit: rakit.length, jumlahKeping: L.soal[soalKe].keping.length, info: { ...render.info.render } })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
