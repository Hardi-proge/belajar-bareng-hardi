// Alur permainan: pesanan teman, langkah memasak, menyajikan, masak bebas, dan semua layar.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, { BAHAN, DUNIA, JUMLAH_LEVEL } = window.Level;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, jari = matchMedia('(pointer: coarse)').matches;
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.03;
  K.pakaiPantulan(K.pantulan(render));

  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, .5, 420); K.buatDunia(adegan); adegan.add(K.buatMeja());
  const kancil = K.buatKancil(), mahkota = K.buatMahkota(), topi = K.buatTopi(), BESAR = 1.3; adegan.add(kancil.akar); kancil.akar.scale.setScalar(BESAR);
  topi.position.set(0, .4, -.05); topi.rotation.x = -.14; kancil.kepala.add(topi); mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02); kancil.kepala.add(mahkota); // mahkota dipakai setelah 100 level tamat
  const pentas = new THREE.Group(); adegan.add(pentas); // semua yang ada di atas meja
  const teman = {}, NAMA_TEMAN = { monyet: 'Monyet', gajah: 'Gajah', kura: 'Kura-kura', kelinci: 'Kelinci', beruang: 'Beruang', panda: 'Panda', kucing: 'Kucing', ayam: 'Ayam', penguin: 'Penguin' }; let tamu = null, jenisTamu = '';
  const undang = j => { if (tamu) tamu.akar.visible = false; jenisTamu = j; tamu = teman[j] ||= (t => { t.akar.scale.setScalar(BESAR * (j === 'kura' ? 1.22 : 1)); adegan.add(t.akar); return t; })(K.buatTeman(j)); tamu.akar.visible = true; };

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {} };
  try { const d = JSON.parse(localStorage.getItem('koki-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  const simpan = () => { try { localStorage.setItem('koki-kemajuan', JSON.stringify(kemajuan)); } catch { /* abaikan */ } };
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined; // level pertama tiap dunia selalu terbuka
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), dapatMahkota = () => jumlahSelesai() === JUMLAH_LEVEL;
  const pakaiTopi = () => { mahkota.visible = dapatMahkota(); topi.visible = !mahkota.visible; }; pakaiTopi();

  // ---------- Partikel ----------
  const NP = 340, partikel = new THREE.InstancedMesh(new THREE.PlaneGeometry(.18, .18), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), NP), daftarP = [], bantu = new THREE.Object3D();
  partikel.frustumCulled = false; adegan.add(partikel);
  for (let i = 0; i < NP; i++) { daftarP.push({ u: 0, p: V(0, 0, 0), v: V(0, 0, 0), g: 0, s: 1, lama: 1 }); partikel.setColorAt(i, new THREE.Color('#fff')); }
  let iP = 0;
  const PESTA = ['#ff5a4d', '#ffc629', '#38c6b8', '#7d6bff', '#ff8fb3', '#fff6e0'], warnaP = new THREE.Color();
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
  const asap = p => { pancar(p, 1, ['#ffffff', '#f3f3f3'], .35, -1.4, 1.1, .9, .6); };

  // ---------- Tampilan ----------
  let hapusPetunjuk = 0;
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
  const gambarBahan = (b, potong) => `gambar/bahan/${b}${potong ? '-p' : ''}.webp`, gambarMasakan = n => `gambar/masakan/${n}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(5, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = (...id) => id.forEach(i => $(i).classList.remove('mati'));
  const kartu = (teks, bantuan = false) => { $('kartu').classList.toggle('bantu', bantuan); $('kartu-teks').textContent = teks; }, petunjuk = teks => { $('petunjuk').textContent = teks; hapusPetunjuk = t + 5; };
  const gambarBintang = () => { [...$('bintang').children].forEach((e, i) => e.classList.toggle('isi', i < jumlahBintang)); $('bintang').setAttribute('aria-label', `Bintang: ${jumlahBintang} dari 3`); };
  const besar = s => s[0].toUpperCase() + s.slice(1);

  // ---------- Keadaan ----------
  let layar = 'judul', fase = 'pesan', level = 1, S = window.Level.susun(1), t = 0, tugas = [], gerak = [], salah = 0, jumlahBintang = 3, lanjutKe = 1, senang = 0, diam = 0, bebas = false, getar = 0;
  let st = null, ke = 0, selesaiLangkah = false, hidangan = null, makan = null, pameran = [], chip = { ke: 0, dapat: 0, intip: 0, tampak: true }, kedut = 0; // st: kegiatan yang sedang dimainkan
  const nanti = (d, f) => tugas.push({ s: t + d, f }), tegak = () => innerWidth < innerHeight * .95;
  const animasi = (lama, f, akhir, tunda = 0) => gerak.push({ u: -tunda / lama, lama, f, akhir });

  // ---------- Kamera: jaraknya dihitung supaya semua yang penting terlihat di area kosong layar ----------
  const kam = { jarak: 16, z: 0, y: 0, naik: .55, ox: 0, oy: 0, putar: 0 }, kamTuju = { ...kam }, area = { x: 0, y: 0, w: 1, h: 1 };
  const aturArea = () => {
    const W = innerWidth, H = innerHeight, pendek = H < 520, m = layar === 'main' || layar === 'jeda', b = m && !$('hud').classList.contains('mati') ? $('kartu').getBoundingClientRect().bottom : 0;
    if (b) area.dasarKartu = b; const atas = (area.dasarKartu || 80) + (pendek ? 4 : 10), bawah = !$('aksi').classList.contains('mati') || bebas ? (pendek ? 74 : 104) : st?.maju ? (pendek ? 26 : 46) : pendek ? 8 : 20;
    if (m) Object.assign(area, { x: 6, y: atas, w: W - 12, h: H - atas - bawah });
    else if (tegak()) Object.assign(area, { x: 8, y: H * (layar === 'judul' ? .31 : .37), w: W - 16, h: H * (layar === 'judul' ? .31 : .3) });
    else Object.assign(area, { x: W * .45, y: H * .13, w: W * .53, h: H * .8 });
  };
  const bingkaiKamera = () => {
    const W = innerWidth, H = innerHeight, f = tegak() ? 40 : 30, kerja = layar === 'main' && ['masak', 'bebas'].includes(fase), q = kerja && st?.sorot ? st.sorot() : { x: tegak() ? 2.4 : 3.3, z1: 2 }; kamTuju.naik = kerja ? (tegak() ? .74 : .6) : layar === 'judul' || layar === 'menang' ? .2 : .36;
    const xt = kancilX() - .75, titik = [[-q.x, 0, q.z1], [q.x, 0, q.z1], [-q.x, 0, -1.6], [q.x, 0, -1.6]]; if (!q.sempit) titik.push([-xt, kerja ? 2 : 2.35, -3.5], [xt, 1.95, -3.5]); else titik.push([-1, 1.2, -3.5]); if (q.y) titik.push([-.6, q.y, 0], [.6, q.y, 0]);
    const s = Math.sin(kamTuju.naik), c = Math.cos(kamTuju.naik), F = H / (2 * Math.tan(f * PI / 360)), ukur = D => { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; titik.forEach(([x, y, z]) => { const v = y * c - z * s, w = D - (y * s + z * c), X = x / w * F, Y = v / w * F; a = Math.min(a, X); b = Math.max(b, X); d = Math.min(d, Y); e = Math.max(e, Y); }); return [a, b, d, e]; };
    let lo = 7, hi = 90; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, [a, b, d, e] = ukur(m); if (b - a > area.w || e - d > area.h) lo = m; else hi = m; } const [a, b, d, e] = ukur(hi);
    kamera.fov = f; kamera.aspect = W / H; kamTuju.jarak = hi; kamTuju.ox = W / 2 + (a + b) / 2 - (area.x + area.w / 2); kamTuju.oy = H / 2 - (d + e) / 2 - (area.y + area.h / 2);
  };
  const kancilX = () => tegak() ? -1.75 : -2.9;
  const gerakKamera = (dt, langsung) => {
    bingkaiKamera(); const e = langsung ? 1 : 1 - Math.exp(-dt * 4.2); kamTuju.putar = layar === 'judul' || layar === 'menang' ? Math.sin(t * .4) * .13 : 0; if (tenang) kamTuju.putar = 0; for (const k in kam) kam[k] += (kamTuju[k] - kam[k]) * e;
    kamera.position.set(Math.sin(kam.putar) * Math.cos(kam.naik) * kam.jarak, Math.sin(kam.naik) * kam.jarak, Math.cos(kam.putar) * Math.cos(kam.naik) * kam.jarak); kamera.lookAt(0, 0, 0);
    kamera.setViewOffset(innerWidth, innerHeight, kam.ox, kam.oy, innerWidth, innerHeight); kamera.updateMatrixWorld(); adegan.fog.near = kam.jarak + 26; adegan.fog.far = kam.jarak + 120;
  };
  const kePiksel = p => { const v = p.clone().project(kamera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const bidik = new THREE.Raycaster(), titikL = new THREE.Vector2(), bidang = new THREE.Plane(V(0, 1, 0), 0);
  const keMeja = (x, y, tinggi) => { titikL.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); bidik.setFromCamera(titikL, kamera); bidang.constant = -tinggi; const p = bidik.ray.intersectPlane(bidang, V(0, 0, 0)) || V(0, tinggi, 0); p.x = K.batas(p.x, -9, 9); p.z = K.batas(p.z, -4, 7); return p; };
  const perSatuan = () => innerHeight / (2 * Math.tan(kamera.fov * PI / 360) * kam.jarak); // piksel tiap satuan di tengah meja

  // ---------- Hubungan dengan kegiatan ----------
  const D = {
    tegak, kePiksel, keMeja, perSatuan, pancar, asap, seru, petunjuk, nanti, animasi, besar, ucap: s => K.suara.ucap(s), angkat: () => jari ? 38 : 6,
    goyang: k => { getar = Math.min(.4, getar + k); },
    salah: teks => { salah++; jumlahBintang = salah <= 1 ? 3 : salah <= 4 ? 2 : 1; gambarBintang(); petunjuk(teks); K.suara.main('keliru'); K.suara.ucap(teks); diam = 0; },
    resep: (k, dapat) => { chip.ke = k; chip.dapat = dapat; gambarResep(); }, intip: d => { if (st?.s.ingat) { chip.intip = t + d; chip.tampak = true; gambarResep(); } },
    beres: d => { if (selesaiLangkah) return; selesaiLangkah = true; senang = d + .4; sembunyi('tangan'); nanti(d, langkahBerikut); },
    isiBebas: n => { $('sajikan-bebas').disabled = !n; if (n === 1) petunjuk('Aduk dengan sendoknya, atau tambah lagi'); }
  };
  const X = K.KEGIATAN(D), { pegas, halus } = X;

  // ---------- Kartu resep ----------
  const gambarResep = () => {
    const s = st?.s, e = $('resep'); if (!s) { e.innerHTML = ''; return; }
    if (s.daftar) e.innerHTML = s.daftar.map((x, i) => { const sudah = i < chip.ke, kini = i === chip.ke, buka = !s.ingat || chip.tampak || sudah, n = s.kali > 1 ? `${x.resep}\u00d72` : x.n > 1 ? kini && chip.dapat ? `${chip.dapat}/${x.n}` : `\u00d7${x.n}` : ''; return `<span class="chip${sudah ? ' sudah' : kini ? ' kini' : ''}">${buka ? `<img src="${gambarBahan(x.b, x.potong)}" alt="${BAHAN[x.b]}">` : '<i>?</i>'}${n && buka ? `<b>${n}</b>` : ''}</span>`; }).join('');
    else e.innerHTML = s.bahan && s.k !== 'T' ? `<span class="chip kini"><img src="${gambarBahan(s.bahan)}" alt="">${s.n > 1 && s.k !== 'P' ? `<b>\u00d7${s.n}</b>` : ''}</span>` : '';
    $('kartu').classList.toggle('panjang', !!s.daftar);
  };
  const gambarTitik = () => { $('titik').innerHTML = S.langkah.map((_, i) => `<i class="${i < ke ? 'sudah' : i === ke ? 'kini' : ''}"></i>`).join(''); $('titik').setAttribute('aria-label', `Langkah ${ke + 1} dari ${S.langkah.length}`); };
  const kartuBaru = () => { $('kartu').classList.remove('mati', 'baru', 'fakta'); void $('kartu').offsetWidth; $('kartu').classList.add('baru'); };

  // ---------- Satu level ----------
  const buang = g => { pentas.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); };
  const diamkan = () => ['goreng', 'tuang', 'arang'].forEach(n => K.suara.terus(n, 0));
  const singkir = o => { if (!o) return; const g = o.g || o; animasi(.22, u => { g.scale.setScalar(Math.max(.001, 1 - u)); }, () => buang(g)); };
  const bersihkan = () => { tugas = []; gerak = []; st = null; makan = null; hidangan = null; [...pentas.children].forEach(buang); pameran.forEach(m => adegan.remove(m)); pameran = []; selesaiLangkah = false; senang = 0; diam = 0; sembunyi('aksi', 'tangan', 'alat-bebas', 'maju'); petunjuk(''); diamkan(); kancil.akar.visible = true; };
  const siapkan = l => {
    level = l; bersihkan(); S = window.Level.susun(l); K.pasangTema(adegan, S.dunia, 0, 0, 5.6); undang(K.TEMAN[(l * 5 + S.dunia * 2 + 1) % K.TEMAN.length]); salah = 0; jumlahBintang = 3; ke = 0;
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); gambarBintang();
  };
  const pajang = (skala = 1) => { hidangan = K.buatHidangan(S.sajian); hidangan.scale.setScalar(.001); pentas.add(hidangan); const h = hidangan; animasi(.6, u => h.scale.setScalar(Math.max(.001, skala * pegas(u)))); return h; };
  const pesan = () => { // teman menyebut pesanannya, masakannya diperlihatkan sebentar
    fase = 'pesan'; pajang(1); ke = -1; gambarTitik(); $('resep').innerHTML = ''; kartu(`${NAMA_TEMAN[jenisTamu]} mau ${S.nama}!`); kartuBaru(); K.suara.main('lonceng'); K.suara.ucap(`${NAMA_TEMAN[jenisTamu]} mau ${S.nama}. Ayo kita masak!`); aturArea(); nanti(2.5, () => { if (fase === 'pesan') mulaiMasak(); });
  };
  const mulaiMasak = () => { if (fase !== 'pesan') return; singkir(hidangan); hidangan = null; fase = 'masak'; ke = -1; langkahBerikut(); };
  const langkahBerikut = () => {
    diamkan(); const lama = st; if (++ke >= S.langkah.length) { siapSaji(lama); return; }
    const s = S.langkah[ke], W = lama?.wadah, bawa = W && (['A', 'U'].includes(s.k) || s.k === 'R' || s.k === 'M' && W.jenis === s.wadah) ? W : null; lama?.selesai?.(); selesaiLangkah = false; diam = 0; petunjuk('');
    chip = { ke: 0, dapat: 0, intip: s.ingat ? t + 1.6 + s.daftar.length * .9 : 0, tampak: true }; st = X[s.k](s, bawa, S); st.s = s; pentas.add(st.g); if (lama) singkir(lama); kartu(s.kata); gambarResep(); gambarTitik(); kartuBaru(); if (level <= 2 || ke === 0) diam = 3.5;
    $('maju').classList.toggle('mati', !st.maju); aturArea(); K.suara.ucap(s.kata);
  };
  const siapSaji = lama => { fase = 'siap'; const p = lama.piring; pentas.add(p); lama.g.remove(p); singkir(lama); st = null; hidangan = p; $('resep').innerHTML = ''; kartu(`${S.nama} sudah jadi!`); kartuBaru(); gambarTitik(); sembunyi('maju'); tampil('aksi'); senang = 2; K.suara.main('benar'); K.suara.ucap(`${S.nama} sudah jadi! Ayo sajikan.`); pancar(V(0, 1.2, 0), 34, PESTA, 4.4, 5, 1.1, 1.1); aturArea(); };
  const suapi = (p, selesai) => { makan = { p, u: 0, gigit: 0, selesai, isi: [...p.isi], a: p.position.clone() }; };
  const sajikan = () => { if (fase !== 'siap') return; fase = 'makan'; sembunyi('aksi'); kartu(`${NAMA_TEMAN[jenisTamu]} makan dengan lahap`); K.suara.main('ambil'); suapi(hidangan, () => { senang = 3; seru('Enak!'); K.suara.main('ting'); K.suara.ucap('Hmm, enak sekali!'); hati(); nanti(1.3, menang); }); };
  const mulut = () => { const p = V(0, 0, 0); tamu.kepala.getWorldPosition(p); p.z += .9; p.y -= .1; return p; }, hati = () => pancar(mulut(), 26, ['#FF5E7E', '#FF9CB5', '#FFC629'], 3.4, -.6, 1.4, 1.2);
  const gerakMakan = dt => {
    const m = makan; if (!m) return; m.u += dt; const k = halus(K.batas(m.u / .7, 0, 1)), z = V(tamu.akar.position.x * .82, 0, -1.55); m.p.position.lerpVectors(m.a, z, k); m.p.position.y = Math.sin(k * PI) * .6; m.p.scale.setScalar(1 - .22 * k);
    const g = Math.floor((m.u - .9) / .55); if (m.u > .9 && g >= m.gigit && m.gigit < 4) { m.gigit++; K.suara.main('nyam'); pancar(mulut(), 9, ['#FFE9A8', '#FFD36B', '#ffffff'], 2, 6, .6, .7); const n = Math.ceil(m.isi.length / Math.max(1, 5 - m.gigit)); m.isi.splice(0, n).forEach(o => { const a = o.position.clone(), s = o.scale.x, tuju = m.p.worldToLocal(mulut()); animasi(.3, u => { o.position.lerpVectors(a, tuju, u); o.scale.setScalar(s * (1 - u * .85)); }, () => { o.visible = false; }); }); }
    if (m.gigit >= 4 && m.u > 3.5) { makan = null; m.selesai(); }
  };
  const menang = () => {
    if (layar !== 'main') { if (layar === 'jeda') tugas.push({ s: t + .1, f: menang }); return; }
    layar = 'menang'; fase = 'tamat'; diamkan(); const n = jumlahBintang, d = S.dunia, baru = kemajuan.bintang[level] === undefined; if (hidangan) buang(hidangan);
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud'); tampil('menang'); $('seru').classList.remove('muncul');
    const piala = baru && selesai(d) === 10, juara = baru && dapatMahkota(), nama = DUNIA[d].nama; pakaiTopi();
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    if (piala) { hidangan = null; pameran = [K.buatPiala(d), ...(juara ? [K.buatMahkota()] : [])].map((m, i) => { m.userData = { u: 0, besar: i ? .8 : .85, i, dua: juara }; adegan.add(m); return m; }); } else pajang(1.25);
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n));
    $('menang-judul').textContent = juara ? 'Kamu dapat mahkota!' : piala ? 'Kamu dapat piala!' : `${S.nama} jadi!`; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && dapatMahkota() ? 'Main dari awal' : `Level ${lanjutKe}`;
    $('menang-piala').textContent = juara ? 'Seratus masakan selesai! Kancil sekarang memakai mahkotamu.' : piala ? `10 masakan di ${nama} selesai semua` : S.fakta;
    document.querySelector('[data-lemari]').classList.toggle('mati', !piala); aturArea(); K.suara.main(piala ? 'piala' : 'hore'); K.suara.ucap(juara ? 'Luar biasa! Seratus masakan selesai semua. Kamu dapat mahkota!' : piala ? `Selamat! Kamu dapat piala ${nama}.` : `Hore! ${S.nama} jadi. ${S.fakta}`);
  };

  // ---------- Masak bebas ----------
  const RAK = [['telur', 'wortel', 'tomat', 'cabai', 'mi', 'ayam', 'kecap', 'air'], ['ikan', 'udang', 'jagung', 'bayam', 'tahu', 'jeruknipis', 'santan', 'garam'], ['pisang', 'semangka', 'cokelat', 'keju', 'susu', 'sirup', 'es', 'gula'], ['nasi', 'bakso', 'kerupuk', 'terong', 'nanas', 'sambal', 'gulamerah', 'roti']]; let rak = 0;
  const pasangRak = isi => { const lama = st, s = { k: 'bebas', bahan: RAK[rak] }; st = X.bebas(s); st.s = { k: 'bebas' }; pentas.add(st.g); if (lama) buang(lama.g); if (isi) isi.forEach(b => { st.isi().push(b); st.wadah.tambah(b); }); D.isiBebas(st.isi().length); aturArea(); };
  const tamuBaru = () => { const j = K.TEMAN.filter(x => x !== jenisTamu); undang(j[Math.random() * j.length | 0]); fase = 'bebas'; kartu(`Masak apa saja untuk ${NAMA_TEMAN[jenisTamu]}!`); kartuBaru(); K.suara.ucap(`Masak apa saja untuk ${NAMA_TEMAN[jenisTamu]}!`); pasangRak(); tampil('alat-bebas'); };
  const bukaBebas = () => { bersihkan(); bebas = true; $('hud').classList.add('bebas'); S = { ...window.Level.susun(1), nama: 'Masak bebas', dunia: Math.floor((kemajuan.terakhir - 1) / 10) }; K.pasangTema(adegan, S.dunia, 0, 0, 5.6); layar = 'main'; sembunyi('judul', 'menang', 'bintang', 'level', 'titik'); tampil('hud'); $('resep').innerHTML = ''; $('kartu').classList.remove('panjang'); K.suara.mulai(); rak = 0; tamuBaru(); petunjuk('Seret bahan ke wajan'); gerakKamera(0, true); };
  const sajikanBebas = () => {
    if (fase !== 'bebas' || !st.isi().length) return; const isi = st.isi(), W = st.wadah, warna = '#' + W.warna.getHexString(), benda = isi.filter(b => !K.TUANG[b]); fase = 'makan'; sembunyi('alat-bebas', 'tangan'); petunjuk(''); diamkan();
    const p = K.buatSaji('mangkuk', W.volume ? warna : '#F3DFB4'); p.isi = benda.slice(0, 6).map((b, i) => { const m = K.buatMakanan(b), a = i * 2.4; m.position.set(Math.cos(a) * (i ? .75 : .1), .5 + (i > 3 ? .25 : 0), Math.sin(a) * (i ? .65 : .1)); m.scale.setScalar(.85); m.rotation.y = a; p.add(m); return m; }); p.scale.setScalar(.001); const lama = st; st = null; singkir(lama); pentas.add(p); hidangan = p; K.suara.main('benar'); kartu('Wah, apa ini, ya?');
    animasi(.5, u => p.scale.setScalar(Math.max(.001, pegas(u))), () => nanti(.5, () => suapi(p, () => {
      const ada = (...b) => isi.filter(x => b.includes(x)).length, buah = ada('pisang', 'semangka', 'cokelat', 'sirup', 'gula', 'es', 'gulamerah', 'susu', 'nanas'), laut = ada('ikan', 'udang', 'ayam', 'bakso', 'terong', 'mi', 'telur', 'kecap'); let teks, reaksi = 'enak';
      if (ada('cabai', 'sambal')) { teks = ada('cabai', 'sambal') > 2 ? 'Huah, pedas sekali!' : 'Pedas, tapi enak!'; reaksi = 'pedas'; } else if (ada('jeruknipis')) { teks = 'Asaaam! Tapi segar'; reaksi = 'asam'; } else if (ada('garam') > 1) { teks = 'Aduh, asin sekali!'; reaksi = 'asam'; } else if (buah && laut) { teks = 'Rasanya aneh, tapi aku suka!'; reaksi = 'aneh'; } else if (buah) teks = 'Manis! Seperti es buah'; else teks = ['Enak sekali! Mau lagi!', 'Hmm, lezat!', 'Ini masakan terenak!'][Math.random() * 3 | 0];
      kartu(teks); kartuBaru(); K.suara.ucap(teks); kedut = reaksi === 'enak' ? 0 : 2.2; senang = 2.6; if (reaksi === 'pedas') { K.suara.main('pedas'); for (let i = 0; i < 16; i++) nanti(i * .07, () => pancar(mulut(), 9, ['#FF5A1F', '#FFC629', '#FF8A1F'], 3.6, -2, .7, 1.5)); } else if (reaksi === 'enak') { K.suara.main('hore'); hati(); } else { K.suara.main('asam'); pancar(mulut(), 20, ['#C9F06A', '#FFF6E0', '#7DD3F5'], 3, 3, .9, 1); }
      nanti(3, () => { singkir(p); if (hidangan === p) hidangan = null; tamuBaru(); });
    })));
  };

  // ---------- Mulai level ----------
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); bebas = false; $('hud').classList.remove('bebas'); tampil('bintang', 'level', 'titik'); siapkan(l); layar = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'buku', 'lemari'); tampil('hud'); K.suara.mulai(); pesan(); gerakKamera(0, true); document.activeElement?.blur();
  };

  // ---------- Layar pilih level, buku resep, lemari piala, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); aturArea(); };
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, d) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${DUNIA[d].nama}${selesai(d) === 10 ? `<img src="${gambarHadiah(d + 1)}" alt=", piala didapat">` : ''}</h3><p>${DUNIA[d].ajar}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}, ${DUNIA[d].isi[i][0]}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const bukaBuku = () => { bukaLembar('buku'); $('buku-jumlah').textContent = `${jumlahSelesai()} dari ${JUMLAH_LEVEL} resep terkumpul`; $('buku-isi').innerHTML = Array.from({ length: JUMLAH_LEVEL }, (_, i) => { const [nama, fakta] = window.Level.masakan(i + 1), ada = kemajuan.bintang[i + 1] !== undefined, tag = ada ? 'button' : 'div'; return `<${tag} data-r="${i + 1}"><img src="${gambarMasakan(i + 1)}" alt="" loading="lazy" width="300" height="240"><b>${ada ? nama : '???'}</b><span>${ada ? fakta : `Masak di level ${i + 1}`}</span></${tag}>`; }).join(''); $('buku-gulir').scrollTop = 0; };
  const bukaLemari = () => {
    bukaLembar('lemari'); const semua = jumlahSelesai(), kotakP = (g, ada, nama, teks, kelas = '') => `<div class="${ada ? 'ada' : ''} ${kelas}"><img src="${gambarHadiah(g)}" alt=""><p><b>${nama}</b><span>${teks}</span></p></div>`;
    $('lemari-isi').innerHTML = kotakP('mahkota', dapatMahkota(), 'Mahkota Kancil', dapatMahkota() ? '100 level selesai semua!' : `Selesaikan semua level: ${semua} dari ${JUMLAH_LEVEL}`, 'mahkota')
      + DUNIA.map((d, i) => kotakP(i + 1, selesai(i) === 10, d.nama, selesai(i) === 10 ? 'Tamat!' : `${selesai(i)} dari 10 level`)).join(''); $('lemari-gulir').scrollTop = 0;
  };
  const jedakan = () => {
    if (layar !== 'main') return; if (jariKini !== null) { jariKini = null; st?.batal ? st.batal() : st?.naik({ x: -999, y: -999 }); } layar = 'jeda'; sembunyi('hud', 'tangan'); tampil('layar-jeda'); $('jeda-teks').textContent = bebas ? 'Boleh lanjut memasak, atau keluar.' : `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`; ['ulangi', 'pilih3'].forEach(i => $(i).classList.toggle('mati', bebas));
    diamkan(); K.suara.jeda(); $('teruskan').focus({ preventScroll: true });
  };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); aturArea(); document.activeElement?.blur(); };

  // ---------- Kendali ----------
  let jariKini = null; const P = e => ({ x: e.clientX, y: e.clientY }), bisa = () => layar === 'main' && ['masak', 'bebas'].includes(fase) && st && !selesaiLangkah;
  addEventListener('keydown', e => { if (e.code === 'Escape') { if (['peta', 'buku', 'lemari'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); } });
  $('layar').addEventListener('pointerdown', e => {
    if (layar === 'main' && fase === 'pesan') { mulaiMasak(); return; }
    if (layar === 'menang' || layar === 'main' && ['siap', 'makan'].includes(fase)) { pancar(keMeja(e.clientX, e.clientY, 1.4), 24, PESTA, 4.2, 4, 1, 1.1); K.suara.main('letus'); return; } // sentuh di mana saja: kembang api
    if (!bisa() || jariKini !== null) return; try { $('layar').setPointerCapture(e.pointerId); } catch { /* abaikan */ } jariKini = e.pointerId; diam = 0; sembunyi('tangan'); st.turun(P(e));
  });
  $('layar').addEventListener('pointermove', e => { if (jariKini === e.pointerId && bisa()) { diam = 0; st.geser(P(e)); } });
  const angkat = e => { if (jariKini !== e.pointerId) return; jariKini = null; diam = 0; if (!st || layar !== 'main') return; if (selesaiLangkah) return; if (e.type === 'pointercancel') { st.batal ? st.batal() : st.naik({ x: -999, y: -999 }); } else st.naik(P(e)); };
  $('layar').addEventListener('pointerup', angkat); $('layar').addEventListener('pointercancel', angkat);
  $('kartu').addEventListener('click', () => { D.intip(2.5); K.suara.ucap($('kartu-teks').textContent + (st?.s.daftar && !st.s.ingat ? '. ' + st.s.daftar.map(x => (x.n > 1 ? window.Level.angka(x.n) + ' ' : '') + BAHAN[x.b]).join(', lalu ') : '')); });
  $('aksi').addEventListener('click', sajikan); $('sajikan-bebas').addEventListener('click', sajikanBebas); $('bahan-lain').addEventListener('click', () => { if (fase !== 'bebas' || jariKini !== null) return; rak = (rak + 1) % RAK.length; K.suara.main('ambil'); gerak = gerak.filter(g => g.akhir); pasangRak([...st.isi()]); });
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar', 'buka-bebas'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(kemajuan.terakhir)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); ['buka-buku', 'buka-buku2'].forEach(i => $(i).addEventListener('click', bukaBuku)); ['buka-lemari', 'buka-lemari2'].forEach(i => $(i).addEventListener('click', bukaLemari)); $('buka-bebas').addEventListener('click', bukaBebas);
  ['peta-kembali', 'buku-kembali', 'lemari-kembali'].forEach(i => $(i).addEventListener('click', tutupLembar));
  $('barang-level').addEventListener('click', e => { if (e.target.closest('[data-lemari]')) bukaLemari(); else if (e.target.closest('[data-buku]')) bukaBuku(); });
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (b && !b.disabled) mainkan(+b.dataset.l); });
  $('buku-isi').addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (b) { K.suara.siap(); K.suara.main('benar'); const [nama, fakta] = window.Level.masakan(+b.dataset.r); K.suara.ucap(`${nama}. ${fakta}`); } });
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan);
  const gambarSuara = () => { $('suara').classList.toggle('senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); };
  $('suara').addEventListener('click', () => { K.suara.ganti(); gambarSuara(); }); gambarSuara();

  // ---------- Bantuan: tangan menunjukkan caranya kalau anak lama diam ----------
  const gerakTangan = dt => {
    const e = $('tangan'); if (!bisa() || jariKini !== null || fase !== 'masak') { e.classList.add('mati'); return; } diam += dt; const c = diam > 6 ? st.cara() : null; if (!c || c.jenis === 'tunggu') { e.classList.add('mati'); return; }
    let x, y, o = 1, s = 1; if (c.jenis === 'ketuk' || c.jenis === 'tahan') { [x, y] = c.di; const u = c.jenis === 'ketuk' ? (diam % 1.1) / 1.1 : (diam % 2.6) / 2.6; s = u < .5 === (c.jenis === 'ketuk') ? 1 : .84; } else { const n = c.titik.length - 1, lama = c.jenis === 'seret' ? 2 : n > 5 ? 1.8 : 2.4, u = (diam % lama) / lama, v = c.jenis === 'seret' ? halus(K.batas((u - .12) / .6, 0, 1)) : u, i = Math.min(n - 1, Math.floor(v * n)), f = v * n - i; x = c.titik[i][0] + (c.titik[i + 1][0] - c.titik[i][0]) * f; y = c.titik[i][1] + (c.titik[i + 1][1] - c.titik[i][1]) * f; if (c.jenis === 'seret') o = u > .85 ? (1 - u) / .15 : Math.min(1, u * 8); }
    e.classList.remove('mati'); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s})`; e.style.opacity = o;
  };

  // ---------- Layar awal: masakan berganti-ganti ----------
  let demo = { i: 0, u: 0 }; const PAMER = [6, 100, 15, 42, 64, 91, 34, 66, 38, 72, 25];
  const mulaiDemo = i => { siapkan(PAMER[i % PAMER.length]); if (kemajuan.terakhir > 1 && i === 0) K.pasangTema(adegan, Math.floor((kemajuan.terakhir - 1) / 10), 0, 0, 5.6); fase = 'demo'; demo = { i, u: 0 }; pajang(1.3); };

  // ---------- Satu langkah permainan ----------
  let kembang = 0;
  const langkah = dt => {
    if (layar === 'jeda') return; t += dt;
    for (let i = tugas.length - 1; i >= 0; i--) if (tugas[i]?.s <= t) { const [x] = tugas.splice(i, 1); x.f(); }
    if (layar === 'judul' && (demo.u += dt) > 5) { mulaiDemo(demo.i + 1); senang = 1; } if (t > hapusPetunjuk && $('petunjuk').textContent) petunjuk('');
    if (st?.s.ingat && chip.tampak && t > chip.intip) { chip.tampak = false; gambarResep(); }
    K.gerakDunia(t); const daftarG = gerak; gerak = []; const sisa = daftarG.filter(g => { g.u += dt / g.lama; if (g.u < 0) return true; const u = Math.min(1, g.u); g.f(u); if (u >= 1) { g.akhir?.(); return false; } return true; }); gerak = sisa.concat(gerak);
    if (st) { if (layar === 'main') st.langkah(dt, t); if (st.maju) $('maju').firstElementChild.style.transform = `scaleX(${st.maju().toFixed(3)})`; } if (layar === 'main') gerakMakan(dt);
    senang = Math.max(0, senang - dt); kedut = Math.max(0, kedut - dt); const girang = senang > 0 || layar === 'menang', x = kancilX(), geser = layar === 'judul' || layar === 'menang' ? .35 : 0;
    kancil.akar.position.set(x + geser * .4, K.LANTAI + .42 + (girang ? Math.abs(Math.sin(t * 7)) * .35 : 0), -3.6); kancil.akar.rotation.y = .32; kancil.gerak(t, { senang: girang });
    tamu.akar.position.set(-x - geser * .4 + (kedut ? Math.sin(t * 42) * .06 : 0), K.LANTAI + (jenisTamu === 'kura' ? .72 : .42), -3.6); tamu.akar.rotation.y = -.32; tamu.gerak(t, girang && !makan, !!makan && makan.u > .8);
    if (hidangan && !makan && fase !== 'makan') { hidangan.rotation.y = Math.sin(t * .9) * .5; if (Math.random() < dt * 5 && !['gelas'].includes(S.sajian?.wadah) && S.dunia !== 6) asap(V((Math.random() - .5) * 1.4, .9, (Math.random() - .5))); }
    pameran.forEach(m => { const d = m.userData, u = d.u = Math.min(1, d.u + dt * 1.1); m.position.set(d.dua ? (d.i ? 1.35 : -1.35) : 0, d.i ? .7 + Math.sin(t * 2) * .12 : 0, .2); m.scale.setScalar(Math.max(.001, d.besar * pegas(u))); m.rotation.y = Math.sin(t * 1.1 + d.i) * .5 + (1 - u) * 6; });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .75; pancar(V((Math.random() - .5) * 8, 2.4 + Math.random() * 1.6, -3 - Math.random() * 2), 34, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 4.4, 3.5, 1.4, 1.2); K.suara.main('letus'); }
    gerakPartikel(dt, t); gerakKamera(dt); if (getar > 0 && !tenang) { getar = Math.max(0, getar - dt * 1.4); kamera.position.x += Math.sin(t * 70) * getar * .25; kamera.position.y += Math.cos(t * 83) * getar * .25; kamera.updateMatrixWorld(); }
    gerakTangan(dt); document.body.classList.toggle('main', layar === 'main' || layar === 'jeda');
  };
  const gambar = () => { render.info.reset(); render.render(adegan, kamera); };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.75 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TAHAP = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let turun = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { turun = K.batas(localStorage.getItem('koki-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TAHAP[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('koki-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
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
  addEventListener('resize', () => { st?.tata?.(); aturArea(); gerakKamera(0, true); });

  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; };
  const layarAwal = () => { bebas = false; layar = 'judul'; tulisMain(); mulaiDemo(0); aturArea(); langkah(.016); gerakKamera(0, true); };
  ukur(); layarAwal();
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    sembunyi('layar-jeda'); tampil('judul'); layarAwal();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.KOKI = {
    langkah, mainkan, adegan, render, kamera, bukaBebas, sajikan, sajikanBebas, kePiksel, area, gambar: () => { render.shadowMap.needsUpdate = true; gambar(); }, berhenti: () => { henti = true; },
    st: () => st, cara: () => st && !selesaiLangkah ? st.cara() : null, mulaiMasak, sorot: () => st?.sorot?.(),
    status: () => ({ layar, fase, level, ke, k: st?.s.k, jumlah: S.langkah?.length, nama: S.nama, salah, bintang: jumlahBintang, kartu: $('kartu-teks').textContent, petunjuk: $('petunjuk').textContent, selesaiLangkah, gerak: gerak.length, info: { ...render.info.render } })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
