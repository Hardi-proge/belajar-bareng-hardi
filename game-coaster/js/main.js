// Alur permainan: menyusun rel, naik kereta, Tamanku, dan semua layar.
'use strict';
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, { DUNIA, JUMLAH_LEVEL, HADIAH } = window.Level, { KEPING, Jalur, ARAH } = window.Rel;
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, jari = matchMedia('(pointer: coarse)').matches, halus = u => u * u * (3 - 2 * u), pegas = u => u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 9);
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('gagal').hidden = false; $('gagal').parentNode.prepend($('gagal')); return; }
  render.shadowMap.enabled = true;
  if (K.hemat) render.shadowMap.autoUpdate = false; // bayangan diperbarui dua bingkai sekali
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.03;
  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(32, 1, .08, 420); K.buatDunia(adegan);

  // ---------- Kemajuan pemain, disimpan di perangkat ----------
  const kemajuan = { buka: 1, terakhir: 1, bintang: {} }, taman = { rel: '', warna: 0, tema: 0, kereta: 'merah' };
  try { const d = JSON.parse(localStorage.getItem('coaster-kemajuan')); if (d && d.buka >= 1) { kemajuan.buka = Math.min(JUMLAH_LEVEL, d.buka | 0); Object.assign(kemajuan.bintang, d.bintang); kemajuan.terakhir = K.batas(d.terakhir | 0 || kemajuan.buka, 1, JUMLAH_LEVEL); } } catch { /* penyimpanan diblokir */ }
  try { const d = JSON.parse(localStorage.getItem('coaster-taman')); if (d) { taman.rel = String(d.rel || '').replace(/[^LABNTGCOJWZP]/g, ''); taman.warna = K.batas(d.warna | 0, 0, 5); taman.tema = K.batas(d.tema | 0, 0, 9); if (K.KERETA[d.kereta]) taman.kereta = d.kereta; } } catch { /* abaikan */ }
  const simpan = () => { try { localStorage.setItem('coaster-kemajuan', JSON.stringify(kemajuan)); localStorage.setItem('coaster-taman', JSON.stringify(taman)); } catch { /* abaikan */ } };
  const terbuka = l => l <= kemajuan.buka || l % 10 === 1 || kemajuan.bintang[l] !== undefined; // level pertama tiap dunia selalu terbuka
  const selesai = d => Array.from({ length: 10 }, (_, i) => d * 10 + i + 1).filter(l => kemajuan.bintang[l] !== undefined).length;
  const jumlahSelesai = () => DUNIA.reduce((a, _, d) => a + selesai(d), 0), punya = h => jumlahSelesai() >= h.n, wahanaPunya = () => HADIAH.filter(h => h.jenis === 'w' && punya(h));
  if (HADIAH.some(h => h.jenis === 'k' && h.id === taman.kereta && !punya(h))) taman.kereta = 'merah';

  // ---------- Partikel ----------
  const NP = 340, partikel = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .12), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), NP), daftarP = [], bantu = new THREE.Object3D(), PESTA = ['#ff5a4d', '#ffc629', '#38c6b8', '#7d6bff', '#ff8fb3', '#fff6e0'], warnaP = new THREE.Color();
  partikel.frustumCulled = false; adegan.add(partikel); for (let i = 0; i < NP; i++) { daftarP.push({ u: 0, p: V(0, 0, 0), v: V(0, 0, 0), g: 0, s: 1, lama: 1 }); partikel.setColorAt(i, new THREE.Color('#fff')); }
  let iP = 0;
  const pancar = (pos, n, warna, laju = 3, g = 6, lama = .8, s = 1) => {
    for (let i = 0; i < n; i++) { const o = daftarP[iP], a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), l = laju * (.5 + Math.random() * .6); o.p.copy(pos); o.v.set(Math.sin(b) * Math.cos(a) * l, Math.cos(b) * l + laju * .4, Math.sin(b) * Math.sin(a) * l); o.g = g; o.u = o.lama = lama * (.7 + Math.random() * .6); o.s = s; partikel.setColorAt(iP, warnaP.set(warna[i % warna.length])); iP = (iP + 1) % NP; }
    partikel.instanceColor.needsUpdate = true;
  };
  const gerakPartikel = dt => {
    partikel.visible = daftarP.some(o => o.u > 0); if (!partikel.visible) return;
    daftarP.forEach((o, i) => { if (o.u > 0) { o.u -= dt; o.v.y -= o.g * dt; o.v.multiplyScalar(1 - dt * 1.2); o.p.addScaledVector(o.v, dt); } bantu.position.copy(o.p); bantu.rotation.set(t * 5 + i, t * 4 + i * 2, i); bantu.scale.setScalar(o.u > 0 ? o.s * Math.min(1, o.u / o.lama * 2) : 0); bantu.updateMatrix(); partikel.setMatrixAt(i, bantu.matrix); });
    partikel.instanceMatrix.needsUpdate = true;
  };

  // ---------- Tampilan ----------
  let hapusPetunjuk = 0;
  const SVG_BINTANG = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>', gambarRel = k => `gambar/rel/${k}.webp`, gambarHadiah = n => `gambar/hadiah/${n}.webp`;
  const seru = teks => { const a = $('seru'); a.textContent = teks; a.style.setProperty('--n', Math.max(5, teks.length)); a.classList.remove('muncul'); void a.offsetWidth; a.classList.add('muncul'); };
  const sembunyi = (...id) => id.forEach(i => $(i).classList.add('mati')), tampil = (...id) => id.forEach(i => $(i).classList.remove('mati')), pasangKelas = (id, k, v) => $(id).classList.toggle(k, v);
  const petunjuk = (teks, ucap) => { $('petunjuk').textContent = teks; hapusPetunjuk = t + 4.5; if (ucap) K.suara.ucap(teks); };
  const kartu = teks => { $('kartu-teks').textContent = teks; const e = $('kartu'); e.classList.remove('mati', 'baru'); void e.offsetWidth; e.classList.add('baru'); K.suara.ucap(teks); };
  const gambarBintang = n => { [...$('bintang').children].forEach((e, i) => { if (e.classList.contains('isi') !== i < n) e.classList.toggle('isi', i < n); }); $('bintang').setAttribute('aria-label', `Bintang: ${n} dari 3`); };

  // ---------- Keadaan ----------
  // fase: susun, tutup (rel disambung otomatis), siap, naik, wahana, demo
  let layar = 'judul', fase = 'demo', level = 1, S = window.Level.susun(1), J = null, t = 0, tugas = [], lanjutKe = 1, senang = 0, diam = 0, bebas = false, bintangRide = 0;
  const nanti = (d, f) => tugas.push({ s: t + d, f }), tegak = () => innerWidth < innerHeight * .95;
  const pentas = new THREE.Group(); adegan.add(pentas); // rel, stasiun, bintang, dan rintangan
  const buang = g => { if (!g) return; g.removeFromParent(); g.traverse(o => { if (o.geometry && !o.userData.bersama) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } if (o.userData.bahanSendiri) o.material.dispose(); }); };

  // ---------- Penumpang dan kereta ----------
  const kancil = K.buatKancil(), topi = K.buatTopi(), mahkota = K.buatMahkota(), penumpang = [], NAIK = ['kelinci', 'gajah', 'monyet', 'panda', 'kucing', 'beruang', 'ayam', 'penguin'], teman = {}; let kereta = null;
  topi.position.set(0, .42, -.05); topi.rotation.x = -.14; kancil.kepala.add(topi); mahkota.scale.setScalar(.3); mahkota.position.set(0, .4, -.02); kancil.kepala.add(mahkota);
  const pakaiKereta = (geser = 0) => {
    if (kereta) { penumpang.forEach(p => p.akar.removeFromParent()); buang(kereta.akar); } penumpang.length = 0; kereta = K.buatKereta(taman.kereta); adegan.add(kereta.akar); mahkota.visible = jumlahSelesai() === JUMLAH_LEVEL; topi.visible = !mahkota.visible;
    kereta.gerbong.forEach((g, i) => { const n = NAIK[(i - 1 + geser * 3) % 8], p = i ? teman[n] ||= K.buatTeman(n) : kancil; p.akar.visible = true; p.akar.position.set(0, i ? 0 : -.02, i ? 0 : -.04); p.akar.rotation.set(0, 0, 0); p.akar.scale.setScalar(i ? .39 : .43); g.userData.kursi.add(p.akar); penumpang.push(p); });
  };

  // ---------- Wahana yang sudah terbuka berdiri di sekeliling rel ----------
  const wahana = [], URUT_W = HADIAH.filter(h => h.jenis === 'w').map(h => h.id); let kunciWahana = '';
  const pasangWahana = (sx, sz, daftar) => {
    const k = [sx, sz, ...daftar].join(); if (k === kunciWahana) return; kunciWahana = k; while (wahana.length) buang(wahana.pop().akar);
    const T = K.tempatWahana(sx, sz); daftar.forEach(id => { const w = K.buatWahana(id), [x, z] = T[URUT_W.indexOf(id)]; w.akar.position.set(x, 0, z); w.akar.rotation.y = Math.abs(x) > sx + 5 && z > -sz ? -Math.sign(x) * .7 : 0; adegan.add(w.akar); wahana.push(w); });
  };

  // ---------- Papan: stasiun, rintangan, petak, bintang ----------
  let stasiunG = null, bagian = [], hantu = null, tunjuk = null, bendaBintang = [], kisi = null, panah = {}, tanya = null; const WARNA_REL = ['#F2553D', '#2F80E8', '#43B65E', '#FFB21F', '#B45BE0', '#FF6FA3'], catLevel = () => WARNA_REL[bebas ? taman.warna : [0, 1, 0, 1, 4, 3, 0, 5, 3, 1][S.dunia]];
  const bahanHantu = () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .4, depthWrite: false });
  const angka = (n, w = K.TINGKAT[K.batas(n - 1, 0, 5)]) => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = w; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = n === 1 ? '#12404a' : '#fff'; g.font = '900 62px Grandstander, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 48, 54); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true, toneMapped: false })); m.material.map.colorSpace = THREE.SRGBColorSpace; m.scale.setScalar(.72); m.renderOrder = 6; return m; };
  const susunPapan = (papan, tema, daftarWahana) => {
    [...pentas.children].forEach(buang); bagian = []; hantu = tunjuk = tanya = stasiunG = null; bendaBintang = []; const sx = papan.w, sz = papan.t; J = new Jalur(papan);
    pasangWahana(sx, sz, daftarWahana); K.pasangTema(adegan, tema, sx, sz, K.tempatWahana(sx, sz).filter((_, i) => daftarWahana.includes(URUT_W[i])));
    // Petak samar supaya anak tahu ke mana rel bisa dipasang
    const g = [], P = (x, z) => { const [a, b] = K.petak(papan, x, z); return [a, b]; }; for (let x = 0; x < papan.w; x++) for (let z = 0; z < papan.t; z++) { const [a, b] = P(x, z); g.push(new THREE.PlaneGeometry(1.84, 1.84).rotateX(-PI / 2).translate(a, .035, b)); }
    kisi = new THREE.Mesh(THREE.mergeGeometries(g), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .2, depthWrite: false })); kisi.userData.bahanSendiri = true; pentas.add(kisi);
    const jenis = [...new Set(K.isiTema(tema))].filter(n => n !== 'gedung' && n !== 'payung'); jenis.forEach((n, i) => { const p = papan.halang.filter((_, k) => k % jenis.length === i).map(([x, z], k) => { const [a, b] = P(x, z); return [a, .02, b, n === 'boneka' || n === 'lolipop' ? .2 : k * 1.9, .5]; }); if (p.length) K.banyak(K.gabung(K.tanaman(n, tema)), K.bahanDua, p, pentas); });
    if (papan.halang.length) { const alas = new THREE.CircleGeometry(.86, 24).rotateX(-PI / 2); K.banyak(K.gabung([K.bagian(alas, K.TEMA[tema].jalan)]), K.bahanUmum, papan.halang.map(([x, z]) => { const [a, b] = P(x, z); return [a, .05, b]; }), pentas, false); }
    pasangStasiun();
    // Panah di ujung rel: warnanya sama dengan tombol belok
    panah = {}; const bentuk = K.A.datar([[-.17, 0], [-.17, .42], [-.4, .42], [0, .92], [.4, .42], [.17, .42], [.17, 0]], .1, .03).rotateX(-PI / 2); for (const [k, w] of [['L', '#FFFFFF'], ['A', '#2F80E8'], ['B', '#FF8E2B']]) { const m = new THREE.Mesh(k === 'B' ? bentuk : bentuk.clone(), new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: .95, toneMapped: false })); m.userData.bahanSendiri = true; m.visible = false; m.renderOrder = 4; pentas.add(m); panah[k] = m; }
  };
  const pasangStasiun = () => { buang(stasiunG); const F = K.bingkaiStasiun(J.papan); stasiunG = new THREE.Group(); K.jala([K.geoStasiun(J.papan, F, catLevel())], stasiunG, K.bahanDua); stasiunG.userData.F = F; pentas.add(stasiunG); };
  const pasangBintang = () => {
    bendaBintang = S.bintang.map(([x, z, h, j]) => { const [a, b] = K.petak(J.papan, x, z), g = new THREE.Group(), y = h + K.DASAR + (j === 'o' ? 2.55 : 1), bt = K.jala([K.bagian(K.geoBintang.clone(), '#FFC629', undefined, undefined, 1.15)], g), tg = new THREE.Group(); bt.position.y = y; if (y > .9) { K.jala(j === 'o' ? K.tiangRel(0, 0, y - .5, .05) : h ? K.tiangRel(0, 0, y - .5, .06) : [K.A.T('#FFF6E6', .05, .05, .9, [0, .45, 0], undefined, 8)], tg); } if (h || j === 'o') { const s = angka(h || 1); if (j !== 'o') { s.position.set(0, y + .82, 0); g.add(s); g.userData.angka = s; } else buang(s); }
      if (j === 'o') { const c = K.jala([K.A.C('#B45BE0', 1.2, .05, [0, h + K.DASAR + 1.2, 0])], tg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .5 })); c.castShadow = false; c.userData.bahanSendiri = true; if (S.bintang && Number.isInteger(x)) c.rotation.y = PI / 2; } g.add(tg); g.position.set(a, 0, b); pentas.add(g); return { g, bt, tg, y, kena: false, diambil: false, u: Math.random() * 6 }; });
  };

  // ---------- Rel yang tampil ----------
  const daftarRel = () => S.jenis === 's' && !bebas ? soal.map(o => o.ada ? o.q : null) : J.keping; let soal = [];
  // Menghitung ulang bentuk rel. Hanya potongan yang berubah yang dibuat lagi
  const segarkan = (jatuhkan = -1) => {
    const D = daftarRel(), semua = S.jenis === 's' && !bebas ? soal.map(o => o.q) : J.keping, putar = q => q && KEPING[q.k].belok; while (bagian.length > D.length) buang(bagian.pop()?.g);
    D.forEach((q, i) => {
      if (!q) { buang(bagian[i]?.g); bagian[i] = null; return; } const a = semua[i - 1], b = semua[i + 1], m0 = K.kemiringan(a?.k, q.k), m1 = K.kemiringan(q.k, b?.k), g0 = putar(a) && a && KEPING[a.k].belok === KEPING[q.k].belok ? 1 : 0, g1 = b && putar(b) && KEPING[b.k].belok === KEPING[q.k].belok ? 1 : 0;
      const bawah = q.sel.every(([x, z]) => !(J.isi.get(x + ',' + z) || []).some(([lo, hi, n]) => n !== i && hi <= q.s.h + 1)), kunci = [q.k, q.s.x, q.s.z, q.s.d, q.s.h, m0, m1, g0, g1, bawah, catLevel()].join(); if (bagian[i]?.kunci === kunci) return; const lama = bagian[i]; if (lama) buang(lama.g);
      const F = K.bingkaiRel(J.papan, q, m0, m1, g0, g1), g = K.jala([K.geoRel(J.papan, q, F, { cat: catLevel(), bawah })], pentas, K.bahanDua); bagian[i] = { kunci, F, g, k: q.k, u: lama?.u ?? (jatuhkan === i ? 0 : 1) };
    });
  };
  const lintasanKini = () => K.buatLintasan([{ k: 'S', F: stasiunG.userData.F }, ...bagian.map(b => ({ k: b.k, F: b.F }))]);
  const targetDapat = ({ k, n }) => { const a = J.keping, c = k === 'h' ? Math.max(0, ...a.map(q => q.ujung.h)) : k === 'p' ? a.length : a.filter(q => q.k === k).length; return Math.min(n, c); };
  const dapat = () => S.jenis === 'c' ? S.target.filter(x => targetDapat(x) >= x.n).length : S.jenis === 's' ? 3 : bendaBintang.filter(b => b.kena).length;
  const nilaiPapan = () => { // bintang mana yang sudah dilewati rel, dan target mana yang tercapai
    if (bebas) return; let baru = false; S.bintang.forEach((s, i) => { const b = bendaBintang[i], k = J.kena(s) >= 0; if (k && !b.kena) { baru = true; pancar(b.g.position.clone().setY(b.y), 16, ['#FFC629', '#FFF6E0'], 2.6, 4, .7); } b.kena = k; b.tg.visible = !k; if (b.g.userData.angka) b.g.userData.angka.visible = !k; });
    if (S.jenis === 'c') { const lama = $('target').querySelectorAll('.jadi').length; $('target').innerHTML = S.target.map(x => { const c = targetDapat(x); return `<span class="${c >= x.n ? 'jadi' : ''}">${'hp'.includes(x.k) ? `<i>${x.k === 'h' ? 'Tinggi' : 'Panjang'}</i>` : `<img src="${gambarRel(x.k)}" alt="${KEPING[x.k].nama}">`}${c}/${x.n}</span>`; }).join(''); baru = $('target').querySelectorAll('.jadi').length > lama; }
    if (S.jenis !== 's') gambarBintang(dapat()); if (baru) K.suara.main('bintang');
  };
  const gambarContoh = () => { // rel contoh yang bercahaya
    buang(hantu); buang(tunjuk); hantu = tunjuk = null; if (S.jenis !== 't' || fase !== 'susun') return; const i = J.keping.length, sisa = contoh.slice(i, S.utama); if (!sisa.length) return;
    const geo = (q, n) => { const a = contoh[n - 1], b = contoh[n + 1]; return K.geoRel(J.papan, q, K.bingkaiRel(J.papan, q, K.kemiringan(a?.k, q.k), K.kemiringan(q.k, b?.k)), { polos: true }); };
    const buat = (g, o) => { const m = new THREE.Mesh(g, bahanHantu()); m.material.opacity = o; m.userData.bahanSendiri = true; m.renderOrder = 2; pentas.add(m); return m; }; if (sisa.length > 1) hantu = buat(K.gabung(sisa.slice(1).map((q, n) => geo(q, i + n + 1))), .34); tunjuk = buat(geo(sisa[0], i), .7); tunjuk.material.color.set({ A: '#7db8ff', B: '#ffb872' }[sisa[0].k] || '#fff2a8');
  }; let contoh = [];

  // ---------- Kotak alat ----------
  let pilihan = [];
  const susunPalet = () => { $('keping').innerHTML = pilihan.map(k => `<button data-k="${k}" class="${!bebas && DUNIA[S.dunia].baru === k && level % 10 < 4 ? 'baru' : ''}" style="--w:${{ A: '#2F80E8', B: '#FF8E2B' }[k] || K.WARNA_REL[k] || '#e3d5ae'}"><img src="${gambarRel(k)}" alt="">${KEPING[k].nama}</button>`).join(''); };
  const ukurPalet = () => { // di layar mendatar semua potongan harus muat satu baris
    const n = pilihan.length, e = $('palet'); if (!n) return; const lain = innerHeight < 480 ? 62 + 96 + 14 : 74 + 112 + 20, w = K.batas(Math.floor((innerWidth - 24 - lain - 16) / n) - 5, 34, innerWidth > 1000 ? 78 : 70); e.style.setProperty('--lebar-keping', `${w}px`); e.classList.toggle('rapat', w < 62 && !tegak()); e.classList.toggle('ikon', w < 50 && !tegak());
  };
  const semuaDapat = () => S.jenis !== 't' && S.jenis !== 's' && !bebas && dapat() === 3;
  const segarkanPalet = () => {
    const siap = fase === 'siap', s = S.jenis === 's' && !bebas; pasangKelas('palet', 'mati', !['susun', 'siap', 'tutup'].includes(fase)); pasangKelas('palet', 'siap', siap); $('keping').querySelectorAll('button').forEach(b => { const a = fase === 'tutup' || !s && S.jenis !== 't' && !!J.periksa(b.dataset.k); b.classList.toggle('tidak', a); b.setAttribute('aria-disabled', a); });
    $('lepas').disabled = fase === 'tutup' || !J.keping.length || s; pasangKelas('lepas', 'mati', s || !bebas && S.jenis === 't' && siap); const a = $('aksi'); pasangKelas('aksi', 'mati', !siap && (s || !bebas && S.jenis === 't')); a.disabled = fase === 'tutup' || J.keping.length < 2 && !siap; a.lastElementChild.textContent = siap ? 'Naik kereta!' : 'Sambung ke stasiun'; a.classList.toggle('siap', siap || semuaDapat());
    for (const k in panah) panah[k].visible = false; if (fase === 'susun' && !s && S.jenis !== 't' || fase === 'susun' && bebas) aturPanah(); aturArea();
  };
  const aturPanah = () => { const { x, z, d, h } = J.ujung, [a, b] = K.petak(J.papan, x, z); for (const [k, q] of [['L', 0], ['A', -1], ['B', 1]]) { const m = panah[k], e = ARAH[(d + q + 4) % 4]; m.visible = !J.periksa(k); m.position.set(a + e[0] * .12, h + K.DASAR + .1, b + e[1] * .12); m.rotation.y = Math.atan2(-e[0], -e[1]); m.userData.a = m.position.clone(); m.userData.e = e; } };
  const ALASAN = { tutup: 'Relnya sudah tersambung', dasar: 'Cipratan air hanya bisa di tanah. Turun dulu!', tanah: 'Sudah di tanah, tidak bisa turun lagi', langit: 'Sudah paling tinggi. Sekarang waktunya turun!', penuh: 'Tempatnya tidak cukup. Coba belok, ya', buntu: 'Kalau lewat sini, keretanya tidak bisa pulang', pelan: 'Keretanya kurang kencang. Naik tinggi dulu, lalu turun!' };
  const goyang = () => { const p = $('palet'); p.animate?.([{ transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], { duration: 130, iterations: 2 }); };
  const pasang = k => {
    if (layar !== 'main' || fase !== 'susun') return false; diam = 0; sembunyi('tangan'); if (S.jenis === 's' && !bebas) return isiCelah(k);
    if (S.jenis === 't' && !bebas && contoh[J.keping.length]?.k !== k) { petunjuk(`Coba cari yang bentuknya sama: ${KEPING[contoh[J.keping.length].k].nama}`, true); K.suara.main('keliru'); goyang(); return false; }
    const a = J.periksa(k); if (a) { petunjuk(ALASAN[a], true); K.suara.main('keliru'); goyang(); return false; }
    J.pasang(k); segarkan(J.keping.length - 1); K.suara.main('pasang', J.keping.length); if (k === 'O' || k === 'P') seru(KEPING[k].nama + '!'); nilaiPapan(); simpanTaman(); const u = bagian[bagian.length - 1].F; pancar(u[u.length >> 1].p, 7, ['#FFF6E0', '#FFE08A'], 1.6, 3, .5, .8);
    if (J.tertutup) tersambung(); else if (S.jenis === 't' && !bebas && J.keping.length === S.utama) { fase = 'tutup'; nanti(.5, sambung); } gambarContoh(); segarkanPalet(); return true;
  };
  const lepas = () => { if (layar !== 'main' || !['susun', 'siap'].includes(fase) || !J.keping.length) return; diam = 0; fase = 'susun'; J.lepas(); segarkan(); K.suara.main('lepas'); nilaiPapan(); simpanTaman(); gambarContoh(); pakirKereta(); segarkanPalet(); };
  const simpanTaman = () => { if (bebas) { taman.rel = J.keping.map(q => q.k).join(''); simpan(); } };
  // Sisa rel ke stasiun dipasang otomatis, satu per satu
  const sambung = () => {
    if (fase !== 'susun' && fase !== 'tutup') return; fase = 'tutup'; petunjuk(''); sembunyi('tangan'); segarkanPalet(); const r = S.jenis === 't' && !bebas ? contoh.slice(J.keping.length).map(q => q.k) : [...J.rencana]; J.rencana = r;
    const satu = () => { if (fase !== 'tutup') return; const k = r.shift(); if (!k) { tersambung(); return; } J.pasang(k); segarkan(J.keping.length - 1); K.suara.main('pasang', J.keping.length); nilaiPapan(); nanti(.13, satu); }; satu();
  };
  const tersambung = () => { fase = 'siap'; simpanTaman(); K.suara.main('sambung'); senang = 2; seru('Tersambung!'); gambarContoh(); segarkanPalet(); pakirKereta(); if (!bebas && S.jenis !== 's' && dapat() < 3) petunjuk(S.jenis === 'c' ? 'Masih ada target yang belum tercapai. Boleh lepas rel dulu, atau langsung naik' : 'Masih ada bintang yang terlewat. Boleh lepas rel dulu, atau langsung naik'); };

  // ---------- Level rel putus ----------
  const celahKini = () => soal.findIndex(o => !o.ada);
  const siapkanCelah = () => {
    const i = celahKini(); buang(tanya); tanya = null; if (i < 0) { S.dunia; tersambung(); return; } const { q } = soal[i], lurus = 'LWZC', beda = [...S.pilihan].filter(k => k !== q.k && !(lurus.includes(k) && lurus.includes(q.k)) && !(k === 'C' && q.s.h) && !(q.k === 'C')); let b = level * 31 + i * 7; const p = []; while (p.length < 3 && beda.length) p.push(beda.splice((b = b * 73 + 11 & 1023) % beda.length, 1)[0]); p.splice(b % (p.length + 1), 0, q.k); pilihan = p; susunPalet(); segarkanPalet();
    tanya = new THREE.Group(); q.sel.forEach(([x, z]) => { const [a, c] = K.petak(J.papan, x, z), m = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 1.9), new THREE.MeshBasicMaterial({ color: [2, 4].includes(S.dunia) ? '#3E9BFF' : '#FFE14D', transparent: true, opacity: .42, depthWrite: false })); m.userData.bahanSendiri = true; m.position.set(a, (q.s.h + q.ujung.h) / 2 + K.DASAR + .3, c); tanya.add(m); }); const s = angka('?', '#F2553D'), [a, c] = [0, 2].map(i => tanya.children.reduce((n, m) => n + m.position.getComponent(i), 0) / tanya.children.length); s.scale.setScalar(1.25); s.position.set(a, tanya.children[0].position.y + 1.3, c); tanya.add(s); pentas.add(tanya);
  };
  const isiCelah = k => {
    const i = celahKini(), o = soal[i]; if (!o || cobaan) return false; if (k === o.q.k) { o.ada = true; segarkan(i); K.suara.main('pasang', i); K.suara.main('bintang'); const F = bagian[i].F; pancar(F[F.length >> 1].p, 22, PESTA, 3, 5, .8); gambarBintang(Math.floor(soal.filter(o => o.ada && o.celah).length / S.hilang.length * 3)); siapkanCelah(); return true; }
    const q = { ...window.Rel.maju(o.q.s, k), k, s: o.q.s }; cobaan = { u: 0, g: K.jala([K.geoRel(J.papan, q, K.bingkaiRel(J.papan, q), { bawah: false })], pentas, K.bahanDua) }; K.suara.main('keliru'); petunjuk('Belum pas. Lihat ujung relnya, lalu coba yang lain', true); goyang(); return false;
  }; let cobaan = null;

  // ---------- Naik kereta ----------
  let L = null, jalanS = 0, laju = 0, mulaiS = 0, detak = 0, kepingKini = -1, modeKamera = tenang ? 2 : 0, angkatTangan = 0, lajuTampil = 0, lap = 0, pilihW = null; const kini = { p: V(0, 0, 0), t: V(0, 0, 0), u: V(0, 1, 0) };
  const pakirKereta = () => { L = K.buatLintasan([{ k: 'S', F: stasiunG.userData.F }], true); mulaiS = jalanS = L.total - .55; laju = 0; K.taruhKereta(kereta, L, jalanS); };
  const berangkat = () => { if (fase !== 'siap') return; fase = 'naik'; L = lintasanKini(); mulaiS = jalanS = L.tempat[0][1] - .55; laju = 0; kepingKini = 0; lap = bintangRide = 0; bendaBintang.forEach(b => { b.diambil = false; }); segarkanPalet(); sembunyi('kartu', 'target', 'alat-taman'); tampil('naik'); pasangKelas('berhenti', 'mati', !bebas); petunjuk('Sentuh layar untuk angkat tangan!'); K.suara.main('peluit'); K.suara.ucap('Siap? Berangkat!'); seru('Berangkat!'); if (!bebas) gambarBintang(0); kunciKamera(1.1); };
  const wii = () => { angkatTangan = 1.6; K.suara.main('wii'); pancar(kini.p.clone().addScaledVector(kini.u, .9), 14, PESTA, 2.6, 3, .9, .8); };
  const jalankan = dt => {
    const sisa = L.total + L.tempat[0][1] - .55 - jalanS, o = L.titik(jalanS - 1.4, kini); let v = o.v; if (!bebas && sisa < 5) v = Math.min(v, .35 + sisa * .62); laju += (v - laju) * (1 - Math.exp(-dt * (v > laju ? 2.6 : 3.4))); if (jalanS - mulaiS < 1.5) laju = Math.min(laju, .5 + (jalanS - mulaiS) * 1.6); jalanS += laju * dt;
    if (o.rantai && (detak -= laju * dt) < 0) { detak = .34; K.suara.main('rantai'); } L.titik(jalanS, kini); if (jalanS - mulaiS > L.total * .98 && kini.i === 0) kini.lewat = true;
    if (kini.i !== kepingKini) { kepingKini = kini.i; const k = kini.k; if ('OPJ'.includes(k)) { wii(); if (k !== 'J') seru(k === 'O' ? 'Putaaar!' : 'Berputar!'); } else if (k === 'T' && laju > 3.6 || k === 'G') wii(); if (k === 'C') { K.suara.main('byur'); seru('Byur!'); for (const s of [0, .12, .25]) nanti(s, () => pancar(L.titik(jalanS).p, 34, ['#BDEBFF', '#ffffff', '#6CCBF5'], 4.2, 9, .8, 1.2)); } if (k === 'Z') { K.suara.main('turbo'); seru('Turbo!'); for (const s of [0, .1, .2, .3]) nanti(s, () => pancar(L.titik(jalanS - 3.6).p, 12, ['#FF8E2B', '#FFE14D'], 2, -1, .5, 1.1)); } }
    if (!bebas) S.bintang.forEach((s, i) => { const b = bendaBintang[i]; if (b.diambil || !b.kena) return; const n = J.kena(s) + 1, [a, z] = L.tempat[n], m = (a + z) / 2; if (jalanS >= m) { b.diambil = true; bintangRide++; gambarBintang(bintangRide); K.suara.main('bintang'); pancar(b.g.position.clone().setY(b.y), 30, ['#FFC629', '#FFF6E0', '#FFE08A'], 3.6, 3, .9, 1.2); } }); else if (S.jenis === 'c') { /* tamanku tidak memakai target */ }
    if (!bebas && !S.bintang.length) { const n = Math.floor(Math.min(1, (jalanS - mulaiS) / L.total) * 3.02), m = Math.min(dapat(), n); if (m > bintangRide) { bintangRide = m; gambarBintang(m); K.suara.main('bintang'); } }
    K.taruhKereta(kereta, L, jalanS); K.suara.deru(K.batas((laju - 1.5) / 7, 0, 1)); lajuTampil += (laju * 9 - lajuTampil) * Math.min(1, dt * 6); const n = Math.round(lajuTampil); if ($('laju').firstElementChild.textContent !== String(n)) $('laju').firstElementChild.textContent = n;
    if (!bebas && (sisa < .06 || laju < .4 && sisa < .3)) { K.suara.deru(0); menang(); }
  };
  const turunKereta = () => { K.suara.deru(0); K.suara.ucap(''); if (fase === 'wahana') { pilihW = null; fase = J.tertutup ? 'siap' : 'susun'; } else fase = 'siap'; sembunyi('naik'); tampil('alat-taman'); petunjuk(''); pakirKereta(); segarkanPalet(); kunciKamera(.9); };
  const naikWahana = w => { pilihW = w; fase = 'wahana'; segarkanPalet(); sembunyi('alat-taman', 'laju'); tampil('naik', 'berhenti'); petunjuk(HADIAH.find(h => h.id === w.id).nama, true); K.suara.main('peluit'); kunciKamera(1); };
  const gantiKamera = () => { modeKamera = (modeKamera + 1) % (fase === 'wahana' ? 2 : 3); if (fase === 'naik') petunjuk(['Kamera di belakang kereta', 'Kamera di kursi depan', 'Kamera dari jauh'][modeKamera]); kunciKamera(.6); K.suara.main('ambil'); };

  const menang = () => {
    layar = 'menang'; fase = 'tamat'; const n = Math.max(1, S.jenis === 's' ? 3 : bintangRide), d = S.dunia, baru = kemajuan.bintang[level] === undefined, sebelum = jumlahSelesai();
    kemajuan.bintang[level] = Math.max(n, kemajuan.bintang[level] || 0); kemajuan.buka = Math.max(kemajuan.buka, Math.min(JUMLAH_LEVEL, level + 1)); kemajuan.terakhir = Math.min(JUMLAH_LEVEL, level + 1); simpan();
    sembunyi('hud', 'naik'); tampil('menang'); $('seru').classList.remove('muncul'); const kini = jumlahSelesai(), h = baru && HADIAH.find(x => x.n > sebelum && x.n <= kini), juara = baru && kini === JUMLAH_LEVEL, berikut = HADIAH.find(x => x.n > kini), putaran = J.keping.filter(q => q.k === 'O' || q.k === 'P').length;
    lanjutKe = level < JUMLAH_LEVEL ? level + 1 : Array.from({ length: JUMLAH_LEVEL }, (_, i) => i + 1).find(l => kemajuan.bintang[l] === undefined) || 1; // dari level 100, kembali ke level yang terlewat
    [...$('menang-bintang').children].forEach((e, i) => e.classList.toggle('isi', i < n)); const judul = juara ? 'Kamu dapat mahkota!' : n === 3 ? ['Seru sekali!', 'Hore, hebat!', 'Mantap!', 'Wuuus, keren!'][level % 4] : 'Asyik, sampai!'; $('menang-judul').textContent = judul; $('lanjut-teks').textContent = level === JUMLAH_LEVEL && lanjutKe === 1 && juara ? 'Main dari awal' : `Level ${lanjutKe}`;
    const data = `Relmu ${Math.round(L.total * 2)} meter, tingginya ${Math.round(L.tinggi * 4)} meter, dan paling cepat ${Math.round(L.cepat * 9)} km/jam${putaran ? `, dengan ${putaran} putaran` : ''}.`; $('menang-kata').textContent = juara ? 'Seratus level selesai! Kancil sekarang memakai mahkotamu.' : data + (!h && berikut && baru ? ` ${berikut.n - kini} level lagi: ${berikut.nama}!` : '');
    const e = $('hadiah'); e.classList.toggle('mati', !h); if (h) { e.dataset.id = h.id; e.dataset.jenis = h.jenis; e.querySelector('img').src = gambarHadiah(h.id); e.querySelector('b').textContent = h.nama; e.querySelector('em').textContent = h.jenis === 'w' ? 'Sentuh untuk mencobanya' : 'Sentuh untuk memakainya'; }
    K.suara.main(h || juara ? 'piala' : 'hore'); K.suara.ucap(`${judul} ${h ? `Kamu dapat hadiah baru: ${h.nama}!` : ''}`); kembang = .3; aturArea(); kunciKamera(1);
  };

  // ---------- Kamera ----------
  const area = { x: 0, y: 0, w: 1, h: 1 }, putarK = { a: .3, tuju: .3, naik: .72, tujuNaik: .72, zum: 1 }, kam = { jarak: 30, ox: 0, oy: 0 }, dariK = { p: V(0, 9, 30), q: new THREE.Quaternion(), f: 32, ox: 0, oy: 0, u: 1, lama: 1 }, kejar = { p: V(0, 0, 0), l: V(0, 0, 0), u: V(0, 1, 0), baru: true }, ofs = { x: 0, y: 0 };
  const kunciKamera = lama => { dariK.p.copy(kamera.position); dariK.q.copy(kamera.quaternion); dariK.f = kamera.fov; dariK.ox = ofs.x; dariK.oy = ofs.y; dariK.u = 0; dariK.lama = lama; kejar.baru = true; };
  const aturArea = () => {
    ukurPalet();
    const W = innerWidth, H = innerHeight, m = layar === 'main' || layar === 'jeda', b = i => { const e = $(i).getBoundingClientRect(); return e.height ? e : null; }; if (!m) { if (tegak()) Object.assign(area, { x: 8, y: H * (layar === 'judul' ? .32 : .44), w: W - 16, h: H * (layar === 'judul' ? .32 : .28) }); else Object.assign(area, { x: W * .43, y: H * .12, w: W * .56, h: H * .8 }); return; }
    const krt = b('kartu') || b('alat-taman'), kr = b('kiri'), jd = b('jeda'); if (krt) { const s = Math.max(kr ? kr.right : 0, jd ? W - jd.left : 0); $('hud').style.setProperty('--sisi-kartu', `${tegak() ? 14 : s + 12}px`); } const kt = $('kartu'), k2 = kt.offsetHeight ? { bottom: kt.offsetTop + kt.offsetHeight } : b('alat-taman'), tg = b('target'), pl = b('palet'); if (k2) $('hud').style.setProperty('--dasar-kartu', `${k2.bottom + 10}px`);
    const atas = Math.max(k2 ? k2.bottom + (tg ? tg.height + 12 : 0) : 0, 10) + 4, bawah = pl ? pl.top - 8 : H - 90; if (pl) $('hud').style.setProperty('--dasar', `${H - pl.top + 12}px`); else $('hud').style.setProperty('--dasar', `${H < 480 ? 84 : 110}px`); Object.assign(area, { x: 10, y: atas, w: W - 20, h: Math.max(90, bawah - atas) });
  };
  const arahDasar = () => tegak() ? PI / 2 : 0;
  // Jarak kamera dihitung supaya seluruh petak terlihat di area kosong layar
  const bingkaiPetak = (dt, langsung) => {
    const W = innerWidth, H = innerHeight, f = 32, P = J.papan, hx = P.w, hz = P.t, ringkas = layar !== 'main' && layar !== 'jeda', tp = Math.max(1.6, ...S.bintang.map(b => b[2] + 2.7), ...J.keping.map(q => Math.max(q.s.h, q.ujung.h) + (q.k === 'O' ? 3 : 1.4))), a = putarK.a + arahDasar(), n = putarK.naik, sa = Math.sin(a), ca = Math.cos(a), sn = Math.sin(n), cn = Math.cos(n), titik = []; for (const x of [-hx, hx]) for (const z of [-hz, hz]) for (const y of [0, bebas ? 2.4 : tp]) titik.push([x, y, z]);
    const F = H / (2 * Math.tan(f * PI / 360)), ukur = D => { let r = [1e9, -1e9, 1e9, -1e9]; titik.forEach(([x, y, z]) => { const kx = x * ca - z * sa, kd = x * sa + z * ca, v = y * cn - kd * sn, w = D - (y * sn + kd * cn), X = kx / w * F, Y = v / w * F; r = [Math.min(r[0], X), Math.max(r[1], X), Math.min(r[2], Y), Math.max(r[3], Y)]; }); return r; };
    let lo = 14, hi = 130; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2, r = ukur(m); if (r[1] - r[0] > area.w || r[3] - r[2] > area.h) lo = m; else hi = m; } const r = ukur(hi), e = langsung ? 1 : 1 - Math.exp(-dt * 5), z = ringkas ? 1 : putarK.zum;
    kam.jarak += (hi / z - kam.jarak) * e; kam.ox += (W / 2 + (r[0] + r[1]) / 2 * z - (area.x + area.w / 2) - kam.ox) * e; kam.oy += (H / 2 - (r[2] + r[3]) / 2 * z - (area.y + area.h / 2) - kam.oy) * e;
    kamera.position.set(sa * cn * kam.jarak, sn * kam.jarak, ca * cn * kam.jarak); kamera.up.set(0, 1, 0); kamera.lookAt(0, 0, 0); return [f, kam.ox, kam.oy];
  };
  const v1 = V(0, 0, 0), v2 = V(0, 0, 0), v3 = V(0, 0, 0), qA = new THREE.Quaternion(), oA = { p: V(0, 0, 0), t: V(0, 0, 0), u: V(0, 0, 0) }, oB = { p: V(0, 0, 0), t: V(0, 0, 0), u: V(0, 0, 0) };
  const gerakKamera = (dt, langsung) => {
    let f, ox = 0, oy = 0, jauh = 30; const lebar = tegak() ? 1.3 : 1;
    if (fase === 'naik' && modeKamera < 2 && layar !== 'menang') {
      const depan = modeKamera === 1; if (depan) { L.titik(jalanS + .1, oA); v1.copy(oA.p).addScaledVector(oA.u, 1.02); L.titik(jalanS + 2, oB); v2.copy(oB.p).addScaledVector(oB.u, .62); v3.copy(oA.u); } else { L.titik(jalanS - 5.6, oA, true); L.titik(jalanS - 1, oB); v1.copy(oA.p).addScaledVector(oA.u, .8); v1.y += 1.15; v2.copy(oB.p).addScaledVector(oB.u, .55); v3.set(0, 1, 0).addScaledVector(oB.u, .35).normalize(); if (jalanS - mulaiS < 5) { const k = 1 - (jalanS - mulaiS) / 5; v1.addScaledVector(oB.t, -.8 * k); v1.y += k * .5; } v1.y = Math.max(v1.y, .9); const w = L.dekatPutaran(jalanS - 3); if (w > 0) { oB.r = v3.crossVectors(oA.t, oB.u.set(0, 1, 0)).normalize(); if (kejar.baru || !kejar.w) kejar.sisi = oB.r.dot(oA.p) > 0 ? -1 : 1; v1.addScaledVector(oB.r, w * 3 * kejar.sisi).addScaledVector(oA.t, -w * 1.2); v3.set(0, 1, 0); } kejar.w = w; const p = (jalanS - 5.6) % L.total, s = K.halus(-7, -2, p > L.total / 2 ? p - L.total : p) * (1 - K.halus(5, 9, p > L.total / 2 ? -9 : p)); v1.z += s * 2.1; v1.y -= s * .55; } // menghindari atap stasiun
      const e = kejar.baru ? 1 : 1 - Math.exp(-dt * (depan ? 16 : 5.5)); kejar.baru = false; kejar.p.lerp(v1, e); kejar.l.lerp(v2, kejar.p === v1 ? 1 : 1 - Math.exp(-dt * (depan ? 16 : 9))); if (e === 1) kejar.l.copy(v2); kejar.u.lerp(v3, e).normalize(); kamera.position.copy(kejar.p); kamera.up.copy(kejar.u); kamera.lookAt(kejar.l); f = Math.min(92, (depan ? 66 : 54) * lebar + K.batas(laju - 3, 0, 6) * 2.2);
    } else if (fase === 'wahana') {
      const w = pilihW; if (modeKamera === 1) { w.kursi.updateWorldMatrix(true, false); w.kursi.getWorldPosition(v1); w.kursi.getWorldQuaternion(qA); v2.set(0, -.12, 1).applyQuaternion(qA).add(v1); v3.set(0, 1, 0).applyQuaternion(qA); kamera.position.copy(v1); kamera.up.copy(v3); kamera.lookAt(v2); f = 68 * lebar; } else { const a = w.akar.rotation.y + Math.sin(t * .25) * .55 + putarK.a * .6, j = (tegak() ? 16 : 11.5); w.akar.getWorldPosition(v2); v2.y = 2.9; kamera.position.set(v2.x + Math.sin(a) * j, 4.6, v2.z + Math.cos(a) * j); kamera.up.set(0, 1, 0); kamera.lookAt(v2); f = 38; }
    } else if (fase === 'naik') { bingkaiPetak(dt, langsung); kejar.l.lerp(kini.p, kejar.baru ? 1 : 1 - Math.exp(-dt * 4)); kejar.baru = false; const a = putarK.a + arahDasar() + Math.sin(t * .2) * .3, j = tegak() ? 21 : 14; kamera.position.set(kejar.l.x + Math.sin(a) * j * .84, kejar.l.y + j * .5, kejar.l.z + Math.cos(a) * j * .84); kamera.up.set(0, 1, 0); kamera.lookAt(kejar.l); f = 40; }
    else if (layar === 'menang') { const a = arahStasiun() + Math.sin(t * .35) * .4, j = tegak() ? 13.5 : 8.6; L.titik(jalanS - 1.4, oA); kamera.position.set(oA.p.x + Math.sin(a) * j, 2.9, oA.p.z + Math.cos(a) * j); kamera.up.set(0, 1, 0); kamera.lookAt(oA.p.x, 1.25, oA.p.z); f = 36; ox = innerWidth / 2 - (area.x + area.w / 2); oy = innerHeight / 2 - (area.y + area.h / 2); }
    else { putarK.a += (putarK.tuju - putarK.a) * Math.min(1, dt * 9); putarK.naik += (putarK.tujuNaik - putarK.naik) * Math.min(1, dt * 9); if (layar === 'judul') { putarK.a = tenang ? .5 : t * .1 + .5; putarK.naik = .5; } [f, ox, oy] = bingkaiPetak(dt, langsung); jauh = kam.jarak; }
    if (langsung) dariK.u = 1; if (dariK.u < 1) { dariK.u = Math.min(1, dariK.u + dt / dariK.lama); const u = halus(dariK.u); kamera.position.lerpVectors(dariK.p, v1.copy(kamera.position), u); kamera.quaternion.slerpQuaternions(dariK.q, qA.copy(kamera.quaternion), u); f = dariK.f + (f - dariK.f) * u; ox = dariK.ox + (ox - dariK.ox) * u; oy = dariK.oy + (oy - dariK.oy) * u; }
    ofs.x = ox; ofs.y = oy; kamera.fov = f; kamera.aspect = innerWidth / innerHeight; kamera.setViewOffset(innerWidth, innerHeight, ox, oy, innerWidth, innerHeight); kamera.updateMatrixWorld(); adegan.fog.near = jauh + 24; adegan.fog.far = jauh + 125;
  };
  const arahStasiun = () => .25;
  const kePiksel = p => { const v = p.clone().project(kamera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };

  // ---------- Mulai level dan Tamanku ----------
  const mendatar = async () => {
    if (!K.hemat) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* tidak didukung */ }
    try { await screen.orientation.lock('landscape'); } catch { /* tidak didukung */ }
    setTimeout(() => { if (innerHeight > innerWidth && layar === 'main') { $('putar').classList.remove('mati'); setTimeout(() => $('putar').classList.add('mati'), 5000); } }, 700);
  };
  const bersihkan = () => { tugas = []; cobaan = null; pilihW = null; soal = []; senang = diam = 0; angkatTangan = 0; K.suara.deru(0); sembunyi('tangan', 'naik', 'target', 'alat-taman'); petunjuk(''); putarK.tuju = putarK.a = .22; putarK.tujuNaik = putarK.naik = tegak() ? .9 : .74; putarK.zum = 1; };
  const PERINTAH = { t: 'Ikuti rel contoh yang bercahaya', b: 'Buat rel yang melewati 3 bintang', s: 'Relnya putus! Pilih potongan yang pas', c: 'Bangun rel sesuai targetmu' };
  const siapkan = l => {
    level = l; bebas = false; S = window.Level.susun(l); bersihkan(); fase = 'susun'; const d = wahanaPunya().map(h => h.id); susunPapan(S.papan, S.dunia, K.hemat ? d.slice(0, 6) : d); pakaiKereta(l); pakirKereta(); pasangBintang(); const C = new Jalur(S.papan); for (const k of S.rel) C.pasang(k); contoh = C.keping; pilihan = [...S.pilihan];
    $('level').textContent = `Level ${l}`; $('bintang').innerHTML = $('menang-bintang').innerHTML = SVG_BINTANG.repeat(3); if (S.jenis === 's') { soal = contoh.map((q, i) => ({ q, ada: !S.hilang.includes(i), celah: S.hilang.includes(i) })); J = C; segarkan(); }
  };
  const tampilMain = () => { layar = 'main'; sembunyi('judul', 'menang', 'peta', 'layar-jeda', 'koleksi'); tampil('hud'); document.body.classList.add('main'); K.suara.mulai(); document.activeElement?.blur(); };
  const mainkan = l => {
    kemajuan.terakhir = l; simpan(); siapkan(l); tampilMain(); tampil('bintang', 'level', 'kartu'); pasangKelas('target', 'mati', S.jenis !== 'c'); susunPalet(); nilaiPapan(); gambarBintang(0); kartu(PERINTAH[S.jenis]); if (S.jenis === 's') siapkanCelah(); else segarkanPalet(); gambarContoh();
    if (l % 10 === 1 && l > 1 && DUNIA[S.dunia].baru) nanti(1.6, () => petunjuk(DUNIA[S.dunia].ajar, true)); else if (l === 1) diam = 4; else if (l === 3) nanti(1.2, () => petunjuk('Pilih potongan rel, atau sentuh panahnya')); aturArea(); gerakKamera(0, true);
  };
  const PAPAN_TAMAN = { w: 11, t: 8, tinggi: 6, st: { x: 4, z: 7, d: 0 }, halang: [] };
  const bukaTaman = () => {
    bebas = true; S = { jenis: 'bebas', dunia: taman.tema, bintang: [], target: [], pilihan: 'LABNTJOPGWZC' }; bersihkan(); fase = 'susun'; susunPapan(PAPAN_TAMAN, taman.tema, wahanaPunya().map(h => h.id)); pakaiKereta(2); for (const k of taman.rel) { if (J.periksa(k)) break; J.pasang(k); } segarkan(); pakirKereta(); if (J.tertutup) fase = 'siap';
    pilihan = [...S.pilihan]; tampilMain(); sembunyi('bintang', 'level', 'kartu', 'target'); tampil('alat-taman'); gambarWarna(); susunPalet(); segarkanPalet(); if (!taman.rel) nanti(.8, () => petunjuk('Ini tamanmu! Susun rel sesukamu', true)); else if (wahana.length) nanti(.8, () => petunjuk('Sentuh wahana untuk menaikinya')); aturArea(); gerakKamera(0, true);
  };
  const gambarWarna = () => { $('warna').innerHTML = WARNA_REL.map((w, i) => `<button data-w="${i}" style="--w:${w}" aria-label="${['Merah', 'Biru', 'Hijau', 'Kuning', 'Ungu', 'Merah muda'][i]}" aria-pressed="${i === taman.warna}"></button>`).join(''); };

  // ---------- Layar pilih level, koleksi, jeda ----------
  let sebelum = 'judul';
  const bukaLembar = id => { sebelum = layar; layar = id; sembunyi('judul', 'menang', 'hud', 'layar-jeda'); tampil(id); };
  const tutupLembar = () => { sembunyi(layar); layar = sebelum; if (layar === 'main') { tampil('hud'); } else tampil({ judul: 'judul', menang: 'menang', jeda: 'layar-jeda' }[layar]); K.suara.ucap(''); aturArea(); };
  const bukaPeta = () => {
    bukaLembar('peta');
    $('daftar').innerHTML = K.TEMA.map((T, d) => `<section class="${T.malam ? 'malam' : ''}" style="--atas-dunia:${T.langit[0]};--rumput:${T.rumput[0]}"><h3>${DUNIA[d].nama}</h3><p>${DUNIA[d].ajar}</p><div>${Array.from({ length: 10 }, (_, i) => {
      const l = d * 10 + i + 1, n = kemajuan.bintang[l], buka = terbuka(l);
      return `<button data-l="${l}" ${buka ? '' : 'disabled'} class="${n !== undefined ? 'tamat' : l === kemajuan.buka ? 'kini' : ''}" aria-label="Level ${l}${buka ? n !== undefined ? `, ${n} bintang` : '' : ', terkunci'}">${l}<span>${buka ? n !== undefined ? '\u2605'.repeat(n) + '\u2606'.repeat(3 - n) : '' : '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3h1v9H6v-9zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>'}</span></button>`;
    }).join('')}</div></section>`).join('');
    ($('daftar').querySelector('.kini') || $('daftar').querySelector(`[data-l="${level}"]`))?.closest('section').scrollIntoView({ block: 'center' });
  };
  const gambarKoleksi = () => {
    const n = jumlahSelesai(), berikut = HADIAH.find(h => h.n > n), kotak = (h, pilih) => punya(h) ? `<button data-id="${h.id}" ${pilih === undefined ? '' : `aria-pressed="${pilih}"`}><img src="${gambarHadiah(h.id)}" alt=""><b>${h.nama}</b><span>${pilih === undefined ? 'Sentuh untuk naik' : pilih ? 'Sedang dipakai' : 'Sentuh untuk memakai'}</span></button>` : `<div><img src="${gambarHadiah(h.id)}" alt=""><b>${h.nama}</b><span>Selesaikan ${h.n - n} level lagi</span></div>`;
    $('koleksi-jumlah').textContent = berikut ? `Kamu sudah menyelesaikan ${n} level. ${berikut.n - n} level lagi kamu dapat ${berikut.nama}.` : 'Semua wahana dan kereta sudah jadi milikmu!'; $('koleksi-kereta').innerHTML = [{ n: 0, id: 'merah', nama: 'Kereta merah' }, ...HADIAH.filter(h => h.jenis === 'k')].map(h => kotak(h, h.id === taman.kereta)).join(''); $('koleksi-wahana').innerHTML = HADIAH.filter(h => h.jenis === 'w').map(h => kotak(h)).join('');
  };
  const bukaKoleksi = () => { bukaLembar('koleksi'); gambarKoleksi(); $('koleksi-gulir').scrollTop = 0; };
  const pilihKereta = id => { taman.kereta = id; simpan(); pakaiKereta(bebas ? 2 : level); if (fase === 'naik' || fase === 'tamat' || fase === 'demo') K.taruhKereta(kereta, L, jalanS); else pakirKereta(); K.suara.siap(); K.suara.main('benar'); };
  const cobaWahana = id => { sembunyi('koleksi'); bukaTaman(); tugas = []; const w = wahana.find(w => w.id === id); if (w) { modeKamera = 0; naikWahana(w); } };
  const jedakan = () => { if (layar !== 'main') return; lepasJari(); layar = 'jeda'; sembunyi('hud', 'tangan'); tampil('layar-jeda'); $('jeda-teks').textContent = bebas ? 'Tamanmu tersimpan. Boleh lanjut, atau keluar.' : `Kamu di level ${level}. Level yang sudah selesai tersimpan, jadi boleh ditutup dan dilanjutkan nanti.`; ['ulangi', 'pilih3'].forEach(i => pasangKelas(i, 'mati', bebas)); K.suara.deru(0); K.suara.jeda(); $('teruskan').focus({ preventScroll: true }); };
  const teruskan = () => { layar = 'main'; sembunyi('layar-jeda'); tampil('hud'); K.suara.mulai(); aturArea(); document.activeElement?.blur(); };

  // ---------- Kendali: sentuh panah, gambar rel dengan jari, putar pandangan, cubit untuk mendekat ----------
  const jariJ = new Map(); let modeJ = '', awalJ = null, cubit = 0, kepingJ = -1; const lepasJari = () => { jariJ.clear(); modeJ = ''; };
  const bisaGambar = () => fase === 'susun' && (bebas || S.jenis === 'b' || S.jenis === 'c');
  const ujungLayar = () => { const { x, z, h } = J.ujung, [a, b] = K.petak(J.papan, x, z); return kePiksel(V(a, h + K.DASAR, b)); };
  const arahDekat = (x, y, batas) => { let k = '', d = batas; for (const p in panah) { const m = panah[p]; if (!m.visible) continue; const q = kePiksel(v1.set(m.userData.a.x + m.userData.e[0] * .6, m.userData.a.y, m.userData.a.z + m.userData.e[1] * .6)), j = Math.hypot(q[0] - x, q[1] - y); if (j < d) { d = j; k = p; } } return k; };
  $('layar').addEventListener('pointerdown', e => {
    if (layar === 'menang') { L && pancar(oA.p.clone().add(V(Math.random() * 3 - 1.5, 2.4, 0)), 26, PESTA, 3.4, 4, 1, 1.1); K.suara.main('letus'); senang = 1; return; } if (layar !== 'main') return; if (fase === 'naik') { wii(); return; }
    try { $('layar').setPointerCapture(e.pointerId); } catch { /* abaikan */ } jariJ.set(e.pointerId, { x: e.clientX, y: e.clientY }); diam = 0; sembunyi('tangan'); if (jariJ.size === 2) { modeJ = 'cubit'; const [a, b] = [...jariJ.values()]; cubit = Math.hypot(a.x - b.x, a.y - b.y); return; }
    awalJ = { x: e.clientX, y: e.clientY, geser: 0 }; modeJ = 'putar'; if (bisaGambar()) { const u = ujungLayar(); if (Math.hypot(u[0] - e.clientX, u[1] - e.clientY) < (jari ? 62 : 48) || arahDekat(e.clientX, e.clientY, 44)) { modeJ = 'gambar'; kepingJ = J.keping.length; } }
  });
  $('layar').addEventListener('pointermove', e => {
    const p = jariJ.get(e.pointerId); if (!p || layar !== 'main') { if (layar === 'main' && !jari) pasangKelas('layar', 'pilih', fase !== 'naik' && bisaGambar() && !!arahDekat(e.clientX, e.clientY, 34)); return; } const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; diam = 0;
    if (modeJ === 'cubit' && jariJ.size === 2) { const [a, b] = [...jariJ.values()], j = Math.hypot(a.x - b.x, a.y - b.y); putarK.zum = K.batas(putarK.zum * j / (cubit || j), .7, 2.4); cubit = j; return; } awalJ.geser = Math.max(awalJ.geser, Math.hypot(e.clientX - awalJ.x, e.clientY - awalJ.y));
    if (modeJ === 'gambar' && bisaGambar()) { for (let i = 0; i < 4; i++) { const { x, z, d, h } = J.ujung, [a, b] = K.petak(J.papan, x, z), c = ujungLayar(); let k = '', jd = Math.hypot(c[0] - p.x, c[1] - p.y); for (const [q, s] of [['L', 0], ['A', -1], ['B', 1]]) { const r = ARAH[(d + s + 4) % 4], v = kePiksel(v1.set(a + r[0] * 2, h + K.DASAR, b + r[1] * 2)), j = Math.hypot(v[0] - p.x, v[1] - p.y); if (j < jd) { jd = j; k = q; } } if (!k || awalJ.geser < 14 || J.periksa(k) || !pasang(k)) break; } return; } // rel mengikuti jari
    if (modeJ === 'putar' && awalJ.geser > 6) { putarK.tuju -= dx * .0075; putarK.tujuNaik = K.batas(putarK.tujuNaik + dy * .005, .3, 1.35); }
  });
  const angkat = e => {
    if (!jariJ.delete(e.pointerId) || layar !== 'main') return; const m = modeJ; if (m === 'cubit') { modeJ = jariJ.size ? 'cubit' : ''; return; } modeJ = ''; if (e.type === 'pointercancel' || !awalJ || awalJ.geser > 12) return;
    if (bisaGambar() && J.keping.length === kepingJ || m === 'gambar') { const k = arahDekat(e.clientX, e.clientY, 60); if (k && J.keping.length === kepingJ) { pasang(k); return; } }
    if (bebas && fase !== 'tutup' && fase !== 'wahana') { titikL.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); bidik.setFromCamera(titikL, kamera); let w = null, j = 1e9; wahana.forEach(q => { v2.setFromMatrixPosition(q.akar.matrixWorld); for (const y of [1, 2.6, 4.2]) { v2.y = y; const s = bidik.ray.distanceToPoint(v2); if (s < 2 && s < j) { j = s; w = q; } } }); if (w) { modeKamera = 0; naikWahana(w); } }
  }; const bidik = new THREE.Raycaster(), titikL = new THREE.Vector2();
  $('layar').addEventListener('pointerup', angkat); $('layar').addEventListener('pointercancel', angkat);
  $('layar').addEventListener('wheel', e => { if (layar === 'main') { putarK.zum = K.batas(putarK.zum * Math.exp(-e.deltaY * .0012), .7, 2.4); e.preventDefault(); } }, { passive: false });
  addEventListener('contextmenu', e => { if (e.target === $('layar') || e.target.closest?.('#hud')) e.preventDefault(); });
  addEventListener('keydown', e => { if (e.code === 'Escape') { if (['peta', 'koleksi'].includes(layar)) tutupLembar(); else if (layar === 'main') jedakan(); else if (layar === 'jeda') teruskan(); return; } if (layar !== 'main' || e.repeat || e.target.closest?.('button') && ['Space', 'Enter'].includes(e.code)) return; if (fase === 'naik') { if (e.code === 'Space') wii(); if (e.code === 'KeyC') gantiKamera(); return; } const k = { ArrowUp: 'L', ArrowLeft: 'A', ArrowRight: 'B', KeyW: 'N', KeyS: 'T' }[e.code]; if (k && pilihan.includes(k)) { e.preventDefault(); pasang(k); } else if (e.code === 'Backspace') lepas(); });
  $('keping').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pasang(b.dataset.k); }); $('lepas').addEventListener('click', lepas); $('aksi').addEventListener('click', () => { fase === 'siap' ? berangkat() : fase === 'susun' && J.keping.length > 1 && sambung(); });
  $('ganti-kamera').addEventListener('click', gantiKamera); $('berhenti').addEventListener('click', () => { tampil('laju'); turunKereta(); }); $('kartu').addEventListener('click', () => K.suara.ucap($('kartu-teks').textContent));
  $('warna').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; taman.warna = +b.dataset.w; simpan(); gambarWarna(); pasangStasiun(); segarkan(); K.suara.main('ambil'); });
  $('ganti-tempat').addEventListener('click', () => { if (fase === 'tutup') return; taman.tema = (taman.tema + 1) % 10; simpan(); bukaTaman(); tugas = []; petunjuk(DUNIA[taman.tema].nama, true); }); $('kosongkan').addEventListener('click', () => { if (fase === 'tutup' || !J.keping.length) return; const lama = taman.rel; taman.rel = ''; simpan(); bukaTaman(); tugas = []; K.suara.main('lepas'); petunjuk(lama ? 'Lahannya kosong lagi. Ayo mulai baru!' : ''); });
  ['main', 'lanjut', 'lagi', 'teruskan', 'ulangi', 'daftar', 'buka-taman'].forEach(i => $(i).addEventListener('click', e => { if (i !== 'daftar' || e.target.closest('button')) mendatar(); }));
  $('main').addEventListener('click', () => mainkan(kemajuan.terakhir)); $('lanjut').addEventListener('click', () => mainkan(lanjutKe)); $('lagi').addEventListener('click', () => mainkan(level)); $('ulangi').addEventListener('click', () => mainkan(level));
  $('jeda').addEventListener('click', jedakan); $('teruskan').addEventListener('click', teruskan); ['pilih', 'pilih2', 'pilih3'].forEach(i => $(i).addEventListener('click', bukaPeta)); $('peta-kembali').addEventListener('click', tutupLembar); $('buka-taman').addEventListener('click', bukaTaman);
  $('daftar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) mainkan(+b.dataset.l); }); ['buka-koleksi', 'buka-koleksi2', 'ganti-kereta'].forEach(i => $(i).addEventListener('click', bukaKoleksi)); $('koleksi-kembali').addEventListener('click', tutupLembar);
  $('koleksi-kereta').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pilihKereta(b.dataset.id); gambarKoleksi(); } }); $('koleksi-wahana').addEventListener('click', e => { const b = e.target.closest('button'); if (b) cobaWahana(b.dataset.id); });
  $('hadiah').addEventListener('click', () => { const { id, jenis } = $('hadiah').dataset; if (jenis === 'w') { mendatar(); cobaWahana(id); } else { pilihKereta(id); $('hadiah').querySelector('em').textContent = 'Sudah dipakai!'; } });
  const gambarSuara = () => { pasangKelas('suara', 'senyap', K.suara.senyap); $('suara').setAttribute('aria-label', K.suara.senyap ? 'Nyalakan suara' : 'Matikan suara'); }; $('suara').addEventListener('click', () => { K.suara.ganti(); gambarSuara(); }); gambarSuara();

  // ---------- Bantuan: tangan menunjukkan caranya kalau anak lama diam ----------
  const saran = () => { // tombol yang sebaiknya ditekan berikutnya
    if (fase === 'siap') return $('aksi'); if (fase !== 'susun') return null; const tombol = k => $('keping').querySelector(`[data-k="${k}"]`); if (bebas) return J.keping.length ? null : tombol('N'); if (S.jenis === 's') return tombol(soal[celahKini()]?.q.k); if (S.jenis !== 't' && dapat() === 3) return $('aksi');
    const n = J.keping.length; return J.keping.every((q, i) => q.k === contoh[i]?.k) && contoh[n] ? tombol(contoh[n].k) : $('lepas'); // kalau melenceng dari jalan contoh, mundur dulu
  };
  const gerakTangan = dt => { const e = $('tangan'); if (layar !== 'main' || jariJ.size || !['susun', 'siap'].includes(fase)) { e.classList.add('mati'); return; } diam += dt; const b = diam > (S.jenis === 't' && level < 3 ? 5 : 12) ? saran() : null, r = b?.getBoundingClientRect(); if (!r?.width) { e.classList.add('mati'); return; } e.classList.remove('mati'); e.style.transform = `translate(${(r.left + r.width / 2).toFixed(1)}px,${(r.top + r.height * .55).toFixed(1)}px) scale(${diam % 1.1 < .55 ? 1 : .84})`; };

  // ---------- Layar awal: kereta berjalan di rel contoh ----------
  const mulaiDemo = () => { const d = Math.floor((kemajuan.terakhir - 1) / 10); siapkan(98); S = { ...S, dunia: d, jenis: 'bebas', bintang: [], target: [] }; const w = [...new Set([...wahanaPunya().slice(-4).map(h => h.id), 'komidi', 'cangkir', 'bianglala', 'kora'])].slice(0, 4); susunPapan({ ...S.papan, halang: [] }, d, w); for (const k of S.rel) J.pasang(k); soal = []; segarkan(); L = lintasanKini(); jalanS = 9; laju = 2; fase = 'demo'; kisi.visible = false; };

  // ---------- Satu langkah permainan ----------
  let kembang = 0;
  const langkah = dt => {
    if (layar === 'jeda') return; t += dt; for (let i = tugas.length - 1; i >= 0; i--) if (tugas[i]?.s <= t) { const [x] = tugas.splice(i, 1); x.f(); } if (t > hapusPetunjuk && $('petunjuk').textContent) petunjuk('');
    K.gerakDunia(t); wahana.forEach(w => w.gerak(t)); if (layar === 'main' && fase === 'naik') jalankan(dt); if (fase === 'demo') { L.titik(jalanS - 1.4, kini); laju += (kini.v - laju) * Math.min(1, dt * 3); jalanS += laju * dt; K.taruhKereta(kereta, L, jalanS); }
    bagian.forEach(b => { if (b && b.u < 1) { b.u = Math.min(1, b.u + dt * 2.6); b.g.position.y = (1 - pegas(b.u)) * 1.5; } }); if (cobaan) { cobaan.u += dt; const g = cobaan.g; if (cobaan.u < .45) g.position.x = Math.sin(cobaan.u * 45) * .07; else g.position.y = -((cobaan.u - .45) ** 2) * 16; if (cobaan.u > 1) { buang(g); cobaan = null; } }
    bendaBintang.forEach(b => { b.bt.rotation.y = t * 1.6 + b.u; b.bt.position.y = b.y + Math.sin(t * 2.2 + b.u) * .07; b.bt.scale.setScalar(b.diambil ? Math.max(.001, b.bt.scale.x - dt * 5) : (b.kena ? 1.15 + Math.sin(t * 5) * .08 : 1) * (fase === 'naik' ? K.halus(1.2, 5, kamera.position.distanceTo(v1.copy(b.g.position).setY(b.y))) * .6 + .1 : 1)); });
    if (tunjuk) tunjuk.material.opacity = .62 + Math.sin(t * 5) * .28; if (tanya) tanya.children.forEach(m => { if (!m.isSprite) m.material.opacity = .36 + Math.sin(t * 4.5) * .16; }); for (const k in panah) { const m = panah[k]; if (m.visible) m.position.copy(m.userData.a).add(v3.set(m.userData.e[0], 0, m.userData.e[1]).multiplyScalar(.08 + Math.sin(t * 4.5) * .08)); } if (kisi && fase !== 'demo') { kisi.material.opacity += ((['susun', 'tutup'].includes(fase) ? .2 : 0) - kisi.material.opacity) * Math.min(1, dt * 4); kisi.visible = kisi.material.opacity > .01; }
    senang = Math.max(0, senang - dt); angkatTangan = Math.max(0, angkatTangan - dt); const girang = senang > 0 || angkatTangan > 0 || layar === 'menang' || fase === 'demo' && laju > 4.2; penumpang.forEach((p, i) => { p.gerak(t * (i ? 1 : 1) + i * .37, i ? girang : { senang: girang }); if (p.badan) { p.badan.position.y *= .22; } });
    if (layar === 'menang' && (kembang -= dt) < 0) { kembang = tenang ? 1.8 : .7; pancar(oA.p.clone().add(V((Math.random() - .5) * 7, 2.6 + Math.random() * 1.6, -2 - Math.random() * 2)), 34, [PESTA[Math.random() * 6 | 0], PESTA[Math.random() * 6 | 0]], 3.6, 3, 1.3, 1.2); K.suara.main('letus'); }
    gerakPartikel(dt); gerakKamera(dt); gerakTangan(dt); document.body.classList.toggle('main', layar === 'main' || layar === 'jeda');
  };
  const gambar = () => { render.info.reset(); render.render(adegan, kamera); };

  // ---------- Ukuran layar dan mutu gambar ----------
  let mutu = Math.min(devicePixelRatio || 1, K.hemat ? 1.75 : 2);
  const ukur = () => { render.setPixelRatio(mutu); render.setSize(innerWidth, innerHeight, false); };
  addEventListener('resize', ukur);
  // Kalau gambar tersendat, mutu diturunkan setahap: resolusi dulu, lalu bayangan
  const TAHAP = [() => { mutu = Math.min(mutu, 1.2); }, () => { mutu = Math.min(mutu, 1); }, () => { mutu = Math.min(mutu, .8); }, () => { K.matahari.castShadow = false; }];
  let turun = 0, akhir = 0, jumlah = 0, total = 0, henti = false, nomor = 0, sebelumnya = 0, siaSia = 0;
  try { turun = K.batas(localStorage.getItem('coaster-mutu') | 0, 0, TAHAP.length); } catch { /* abaikan */ }
  for (let i = 0; i < turun; i++) TAHAP[i]();
  const nilaiKelancaran = nyata => {
    if (layar !== 'main' || nyata > .25) { jumlah = total = 0; return; }
    total += nyata; if (++jumlah < 50) return;
    const rata = total / jumlah; jumlah = total = 0;
    if (sebelumnya) { if (rata < sebelumnya * .93) { siaSia = 0; try { localStorage.setItem('coaster-mutu', turun); } catch { /* abaikan */ } } else siaSia++; }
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
    if (nyata <= 0 || nyata > 1 || ['peta', 'koleksi', 'jeda'].includes(layar)) return;
    langkah(Math.min(nyata, .05)); if (K.hemat && nomor++ % 2 === 0) render.shadowMap.needsUpdate = true;
    gambar(); nilaiKelancaran(nyata);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { jedakan(); K.suara.jeda(); } else if (layar === 'menang') K.suara.mulai(); });
  addEventListener('resize', () => { aturArea(); gerakKamera(0, true); }); document.fonts?.ready.then(() => aturArea());

  const tulisMain = () => { $('main-teks').textContent = kemajuan.terakhir > 1 ? `Main level ${kemajuan.terakhir}` : 'Main'; };
  const layarAwal = () => { bebas = false; layar = 'judul'; tulisMain(); mulaiDemo(); aturArea(); langkah(.016); gerakKamera(0, true); };
  ukur(); layarAwal();
  // Keluar dari level: kembali ke layar awal. Level yang belum selesai diulang dari awal nanti.
  $('keluar').addEventListener('click', () => {
    sembunyi('layar-jeda'); tampil('judul'); layarAwal();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  });
  // Dipakai untuk pengujian otomatis: lihat README
  window.COASTER = {
    langkah, mainkan, bukaTaman, pasang, lepas, sambung, berangkat, naikWahana, gantiKamera, adegan, render, kamera, wahana, kePiksel, area, gambar: () => { render.shadowMap.needsUpdate = true; gambar(); }, berhenti: () => { henti = true; }, saran, putar: putarK,
    langkahBenar: () => { const b = saran(); return b && { tombol: b.id || b.dataset.k }; }, jalur: () => J, panah: () => panah, lintasan: () => L, bintang: () => bendaBintang, soal: () => S,
    status: () => ({ layar, fase, level, bebas, jenis: S.jenis, keping: J.keping.length, dapat: bebas ? 0 : dapat(), laju, s: jalanS, bintangRide, kamera: modeKamera, kartu: $('kartu-teks').textContent, petunjuk: $('petunjuk').textContent, info: { ...render.info.render } })
  };
  requestAnimationFrame(ms => { akhir = ms; requestAnimationFrame(bingkai); });
})();
