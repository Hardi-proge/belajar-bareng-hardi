// 20 dinosaurus dan kerangkanya. Tiap dino dibuat dari satu daftar ukuran (RUPA), jadi bentuk hidup dan tulangnya selalu cocok.
// Dino menghadap +z, kakinya di y = 0. umur: 0 baru menetas sampai 1 dewasa.
'use strict';
(() => {
  const PI = Math.PI, B = K.bagian, { S, T, P, C, N } = K.A, V = (x, y, z) => new THREE.Vector3(x, y, z), campur = (a, b, t) => a + (b - a) * t;
  const GELAP = '#2B1A1A', TULANG = '#FBF0D4', TULANG2 = '#E2CDA0', GIGI = '#FFFDF4', KUKU = '#FFF3D6';
  // utama, tua (corak), perut, hiasan
  K.WARNA_DINO = [
    ['#6CC557', '#3E9650', '#FFF1C9', '#FF8E3C'], ['#4FA8E8', '#2B73BE', '#E9F6FF', '#FFC629'], ['#A283EE', '#7354C9', '#F7EDFF', '#FF8FB3'],
    ['#FF9A4A', '#DB6A24', '#FFF0CF', '#37B5A4'], ['#FF8CAE', '#DB5683', '#FFF2F2', '#8765E6'], ['#35C2B0', '#1B8E86', '#F6FFE0', '#FF6B57']
  ];
  const TW = {}, warna = c => TW[c] ||= new THREE.Color(c);

  // Tabung berisi yang gemuk dan kurusnya bisa diatur. titik: [z, y, jari-jari, gepeng ke samping]
  const lorong = (titik, w, n = 26, sisi = 18) => {
    if (K.hemat) { n = Math.round(n * .75); sisi = 13; }
    const a = new THREE.CatmullRomCurve3(titik.map(p => V(0, p[1], p[0]))), b = new THREE.CatmullRomCurve3(titik.map(p => V(p[2], p[3] ?? 1, 0))), pos = [], nor = [], col = [], baris = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = a.getPoint(t), g = a.getTangent(t), r = b.getPoint(t), nz = -g.y, ny = g.z, R = Math.max(.002, r.x), d = [];
      for (let j = 0; j < sisi; j++) { const u = j / sisi * PI * 2, c = Math.cos(u), s = Math.sin(u); d.push([V(c * R * r.y, p.y + s * R * ny, p.z + s * R * nz), w(t, s)]); }
      baris.push(d);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < sisi; j++) { const k = (j + 1) % sisi; [[i, j], [i, k], [i + 1, j], [i, k], [i + 1, k], [i + 1, j]].forEach(([x, y]) => { let [v, c] = baris[x][y]; pos.push(v.x, v.y, v.z); c = typeof c === 'string' ? warna(c) : c; col.push(c.r, c.g, c.b); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    // Arah permukaan dihaluskan antarpotongan
    const m = new Map(), kunci = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]].map(x => Math.round(x * 5e3)).join(); g.computeVertexNormals(); const q = g.attributes.normal;
    for (let i = 0; i < q.count; i++) { const k = kunci(i), v = m.get(k) || m.set(k, V(0, 0, 0)).get(k); v.x += q.getX(i); v.y += q.getY(i); v.z += q.getZ(i); } m.forEach(v => v.normalize());
    for (let i = 0; i < q.count; i++) { const v = m.get(kunci(i)); q.setXYZ(i, v.x, v.y, v.z); }
    return g;
  };
  const lancip = (w, r, t, pos, putar, ujung = '#FFFFFF') => B(new THREE.ConeGeometry(r, t, 14, 4), (x, y) => y > t * .2 ? ujung : w, pos, putar);

  // ---------- Ukuran 20 dino ----------
  // Badan: pj setengah panjang, r jari-jari, y tinggi pusat, naik beda tinggi depan dan belakang
  // Leher dan ekor: [z, y, r] dari pangkalnya. kepala: k besar, m [panjang, tinggi, lebar] moncong
  const LEHER = { pendek: [[-.3, -.1, .55], [.2, .1, .5], [.5, .22, .42]], theropoda: [[-.35, -.3, .55], [.1, .15, .48], [.32, .62, .38], [.5, .92, .34]], bebek: [[-.35, -.25, .52], [.25, .15, .42], [.5, .62, .32], [.62, .95, .29]], unta: [[-.35, -.2, .42], [.15, .2, .28], [.3, .8, .2], [.42, 1.35, .19]], sauro: [[-.4, -.3, .72], [.3, .3, .56], [.75, 1.1, .4], [1.05, 1.95, .31], [1.25, 2.6, .27]], sauroRendah: [[-.4, -.25, .72], [.4, .15, .55], [1.1, .7, .4], [1.75, 1.35, .31], [2.2, 1.95, .27]] };
  const EKOR = { biasa: [[.35, 0, .68], [-.35, -.05, .5], [-1.05, -.15, .3], [-1.65, -.1, .15], [-2.05, .05, .03]], pendek: [[.35, 0, .7], [-.3, -.1, .46], [-.85, -.3, .24], [-1.25, -.4, .03]], panjang: [[.35, 0, .72], [-.5, -.15, .48], [-1.4, -.4, .27], [-2.3, -.3, .14], [-3, .1, .03]], cambuk: [[.35, 0, .72], [-.5, -.1, .46], [-1.4, -.2, .25], [-2.5, .1, .11], [-3.5, .7, .025]], gada: [[.35, 0, .66], [-.4, -.1, .42], [-1.1, -.15, .22], [-1.9, -.1, .17]] };
  const RUPA = K.RUPA_DINO = [
    /* Triceratops */ { kaki: 4, pj: 1.15, r: .88, y: 1.32, leher: 'pendek', ekor: 'pendek', kepala: { k: 1.02, m: [.42, .3, .34], paruh: 1, hias: ['perisai', 'tanduk3'] }, corak: 'bintik' },
    /* Stegosaurus */ { kaki: 4, pj: 1.2, r: .92, y: 1.4, naik: -.28, leher: 'pendek', ekor: 'biasa', kepala: { k: .68, m: [.5, .26, .28], paruh: 1, hias: [] }, badan: ['lempeng'], corak: 'polos' },
    /* Brachiosaurus */ { kaki: 4, pj: 1.15, r: .95, y: 1.85, naik: .3, leher: 'sauro', ekor: 'biasa', kepala: { k: .66, m: [.42, .28, .34], hias: ['jenong'] }, corak: 'bintik' },
    /* Parasaurolophus */ { kaki: 3, pj: 1.05, r: .8, y: 1.62, leher: 'bebek', ekor: 'biasa', kepala: { k: .82, m: [.5, .22, .36], bebek: 1, hias: ['terompet'] }, corak: 'belang' },
    /* Tyrannosaurus */ { kaki: 2, pj: .95, r: .82, y: 1.85, leher: 'theropoda', ekor: 'biasa', kepala: { k: 1.12, m: [.58, .36, .42], gigi: 1, hias: [] }, corak: 'belang' },
    /* Ankylosaurus */ { kaki: 4, pj: 1.25, r: .85, y: 1.08, gepeng: 1.25, leher: 'pendek', ekor: 'gada', kepala: { k: .82, m: [.36, .28, .42], paruh: 1, hias: ['tandukSudut'] }, badan: ['zirah'], corak: 'polos' },
    /* Velociraptor */ { kaki: 2, pj: .8, r: .56, y: 1.5, leher: 'theropoda', ekor: 'panjang', tipis: .72, kepala: { k: .8, m: [.62, .22, .27], gigi: 1, hias: ['jumbai'] }, badan: ['sayap', 'kipas'], corak: 'belang' },
    /* Spinosaurus */ { kaki: 2, pj: 1.15, r: .76, y: 1.7, leher: 'theropoda', ekor: 'biasa', lengan: 1.35, kepala: { k: .92, m: [.85, .22, .26], gigi: 1, hias: ['jambulKecil'] }, badan: ['layar'], corak: 'polos' },
    /* Diplodocus */ { kaki: 4, pj: 1.2, r: .85, y: 1.65, leher: 'sauroRendah', ekor: 'cambuk', kepala: { k: .62, m: [.5, .24, .32], hias: [] }, badan: ['duriKecil'], corak: 'belang' },
    /* Pachycephalosaurus */ { kaki: 2, pj: .85, r: .7, y: 1.6, leher: 'theropoda', ekor: 'biasa', kepala: { k: .9, m: [.36, .24, .3], paruh: 1, hias: ['kubah'] }, corak: 'bintik' },
    /* Iguanodon */ { kaki: 3, pj: 1.1, r: .85, y: 1.6, leher: 'bebek', ekor: 'biasa', jempol: 1, kepala: { k: .86, m: [.52, .28, .33], paruh: 1, hias: [] }, corak: 'bintik' },
    /* Gallimimus */ { kaki: 2, pj: .75, r: .56, y: 1.9, tungkai: 1.15, leher: 'unta', ekor: 'biasa', tipis: .7, lengan: 1.15, kepala: { k: .66, m: [.52, .17, .24], paruh: 1, hias: ['jumbai'] }, badan: ['sayap'], corak: 'polos' },
    /* Cryolophosaurus */ { kaki: 2, pj: .9, r: .7, y: 1.72, leher: 'theropoda', ekor: 'biasa', kepala: { k: .95, m: [.58, .3, .34], gigi: 1, hias: ['mahkotaKipas'] }, corak: 'belang' },
    /* Therizinosaurus */ { kaki: 2, pj: .85, r: .92, y: 1.8, leher: 'unta', ekor: 'pendek', lengan: 1.7, cakar: 1, kepala: { k: .66, m: [.42, .22, .27], paruh: 1, hias: ['jumbai'] }, badan: ['sayap'], corak: 'polos' },
    /* Oviraptor */ { kaki: 2, pj: .7, r: .56, y: 1.45, leher: 'theropoda', ekor: 'biasa', tipis: .75, lengan: 1.1, kepala: { k: .8, m: [.3, .3, .3], paruh: 1, hias: ['jambulBulat'] }, badan: ['sayap', 'kipas'], corak: 'bintik' },
    /* Carnotaurus */ { kaki: 2, pj: .95, r: .74, y: 1.85, leher: 'theropoda', ekor: 'panjang', lengan: .55, kepala: { k: 1.02, m: [.42, .38, .36], gigi: 1, hias: ['tandukAlis'] }, corak: 'bintik' },
    /* Styracosaurus */ { kaki: 4, pj: 1.1, r: .85, y: 1.3, leher: 'pendek', ekor: 'pendek', kepala: { k: .98, m: [.42, .3, .34], paruh: 1, hias: ['perisai', 'duriPerisai', 'tandukHidung'] }, corak: 'belang' },
    /* Amargasaurus */ { kaki: 4, pj: 1.1, r: .85, y: 1.55, leher: 'sauroRendah', ekor: 'panjang', kepala: { k: .64, m: [.46, .26, .32], hias: [] }, badan: ['duriLeher'], corak: 'polos' },
    /* Protoceratops */ { kaki: 4, pj: .95, r: .74, y: 1.1, leher: 'pendek', ekor: 'biasa', kepala: { k: .98, m: [.4, .3, .3], paruh: 1, hias: ['perisaiKecil'] }, corak: 'bintik' },
    /* Argentinosaurus */ { kaki: 4, pj: 1.4, r: 1.12, y: 2, leher: 'sauroRendah', ekor: 'panjang', kepala: { k: .66, m: [.44, .28, .36], hias: ['jenong'] }, corak: 'belang' }
  ];

  // ---------- Hiasan kepala. w: warna, h: besar hiasan menurut umur ----------
  const cincin = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));
  const perisai = (w, h, r, benjol) => { const q = .55 + .45 * h, R = r * q; return [S(w.tua, [0, .42 * q, -.42], [R, R * .92, .13], [-.42, 0, 0], 26), S(w.hias, [0, .47 * q, -.36], [R * .74, R * .68, .11], [-.42, 0, 0], 22), ...(benjol ? cincin(11, u => { const a = -.35 + u * (PI + .7); return S(w.kuku, [Math.cos(a) * R, .42 * q + Math.sin(a) * R * .86, -.44 - Math.sin(a) * R * .38], .1 * q, undefined, 10); }) : [])]; };
  const HIAS = {
    perisai: (w, h) => perisai(w, h, 1.02, true), perisaiKecil: (w, h) => perisai(w, h, .78, false),
    tanduk3: (w, h) => [...[-1, 1].map(s => lancip(w.kuku, .14, .25 + .75 * h, [s * .33, .55 + .32 * h, .3 + .2 * h], [.55, 0, s * -.22], w.kuku)), lancip(w.kuku, .11, .14 + .24 * h, [0, .24 + .08 * h, .82], [.35, 0, 0], w.kuku)],
    tandukHidung: (w, h) => [lancip(w.kuku, .14, .2 + .7 * h, [0, .22 + .3 * h, .8], [.15, 0, 0], w.kuku)],
    duriPerisai: (w, h) => cincin(6, u => { const a = .3 + u * (PI - .6), R = 1.02 * (.55 + .45 * h), t = .15 + .75 * h; return lancip(w.kuku, .12, t, [Math.cos(a) * (R + t * .4), .42 * (.55 + .45 * h) + Math.sin(a) * (R * .86 + t * .36), -.46 - Math.sin(a) * (R * .4 + t * .16)], [-.42 * Math.sin(a), 0, a - PI / 2], w.kuku); }),
    jenong: w => [S(w.utama, [0, .5, .12], [.26, .24, .3])],
    terompet: (w, h) => { const q = .3 + .7 * h; return [K.A.selang(w.hias, [[0, .3, .28], [0, .62, -.02], [0, .62 + .32 * q, -.5 * q], [0, .5 + .5 * q, -1.25 * q]], .19, t => 1.05 - t * .3, 20), S(w.hias, [0, .5 + .5 * q, -1.25 * q], .145)]; },
    kubah: (w, h) => [S(w.hias, [0, .2 + .16 * h, -.03], [.58, .52 + .06 * h, .585], undefined, 24), ...cincin(9, u => { const a = PI + u * PI; return S(w.kuku, [Math.cos(a) * .6, .24, Math.sin(a) * .6], .085, undefined, 9); })],
    tandukAlis: (w, h) => [-1, 1].map(s => lancip(w.kuku, .15, .2 + .4 * h, [s * .48, .6 + .12 * h, .1], [0, 0, s * -.75], w.kuku)),
    tandukSudut: (w, h) => [-1, 1].flatMap(s => [lancip(w.hias, .17, .2 + .25 * h, [s * .6, .38, -.25], [-.4, 0, s * -1.05], w.kuku), lancip(w.hias, .13, .16 + .2 * h, [s * .6, -.12, -.12], [0, 0, s * -1.7], w.kuku)]),
    mahkotaKipas: (w, h) => { const q = .4 + .6 * h; return [S(w.hias, [0, .55 + .22 * q, .28], [.4 * q, .36 * q, .08], [-.25, 0, 0], 22), ...[-1, 0, 1].map(i => P(w.tua, .035, .4 * q, [i * .17 * q, .58 + .2 * q, .35], [-.25, 0, i * -.3]))]; },
    jambulBulat: (w, h) => [S(w.hias, [0, .52 + .08 * h, .06], [.12, .26 + .14 * h, .44], undefined, 20)],
    jambulKecil: (w, h) => [S(w.hias, [0, .5, .42], [.07, .1 + .1 * h, .24])],
    jumbai: (w, h) => w.tulang ? [] : [-1, 0, 1].map(i => S(w.hias, [i * .1, .68, -.26], [.07, .13 + .15 * h, .1], [-.7, 0, i * -.4], 12))
  };
  const kepalaDari = (R, w, h, induk) => { // kembalian: rahang untuk mengunyah
    const [pj, tg, lb] = R.m, z0 = .34, tulang = w.tulang, mc = R.bebek || R.paruh ? w.hias : w.utama, b = [];
    if (tulang) {
      b.push(S(w.utama, [0, .13, 0], [.52, .5, .56], undefined, 22), S(w.utama, [0, .02, z0 + pj * .45], [lb * .9, tg * .9, pj]), ...[-1, 1].flatMap(s => [S(GELAP, [s * .36, .22, .28], [.17, .19, .17], [0, s * .6, 0], 14), S(GELAP, [s * lb * .45, tg * .5, z0 + pj * 1.05], [.05, .05, .07], undefined, 8)]));
    } else {
      b.push(S(w.utama, [0, .13, 0], [.6, .56, .6], undefined, 26), S(w.utama, [0, .0, z0 + pj * .45], [lb, tg, pj], undefined, 22), ...[-1, 1].flatMap(s => [S(w.tua, [s * lb * .38, tg * .62, z0 + pj * 1.12], [.045, .035, .05], undefined, 8), S('#FF9C86', [s * .5, -.06, .28], [.05, .075, .11], [0, s * .25, 0], 12)]));
    }
    if (R.paruh) b.push(S(mc, [0, -.04, z0 + pj * 1.05], [lb * .8, tg * .85, pj * .55], [.25, 0, 0], 18));
    if (R.bebek) b.push(S(mc, [0, -.06, z0 + pj * 1.1], [lb * 1.15, tg * .6, pj * .5], undefined, 18));
    if (R.gigi) for (const s of [-1, 1]) for (let i = 0; i < (tulang ? 4 : 3); i++) b.push(N(GIGI, .05, .13, [s * lb * (.86 - i * .1), -tg * .5 - .03, z0 + pj * (.55 + i * .24)], [PI, 0, 0], 8));
    R.hias.forEach(n => b.push(...HIAS[n](w, h))); K.jala(b, induk);
    const rahang = K.sendi(induk, 0, -.16, .08), r = [S(tulang ? w.utama : w.perut, [0, -.07, z0 + pj * .4 - .08], [lb * .86, tg * .5, pj * .92], undefined, 18)]; if (!tulang) r.push(S('#E8607A', [0, .015, z0 + pj * .4 - .08], [lb * .7, tg * .4, pj * .78], undefined, 14));
    if (tulang && R.gigi) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) r.push(N(GIGI, .04, .1, [s * lb * .7, tg * .25, z0 + pj * (.4 + i * .24)], undefined, 8)); K.jala(r, rahang); return rahang;
  };
  const mata = (kepala, r) => [-1, 1].map(s => {
    const buka = K.sendi(kepala, s * .4, .24, .36), tutup = K.sendi(kepala, s * .43, .19, .4); buka.rotation.y = tutup.rotation.y = s * .62;
    K.jala([S(GELAP, [0, 0, 0], [r * .84, r, r * .5], undefined, 16), S('#ffffff', [-r * .24, r * .36, r * .4], [r * .3, r * .33, r * .14], undefined, 10), S('#ffffff', [r * .28, -r * .3, r * .4], [r * .14, r * .14, r * .1], undefined, 8)], buka);
    K.jala([B(new THREE.TorusGeometry(r * .8, r * .2, 8, 16, PI), GELAP)], tutup); return { buka, tutup };
  });

  // Tulang panjang dengan benjolan di kedua ujung
  const tulangPanjang = (w, r, a, b) => { const d = b.clone().sub(a), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())), m = a.clone().add(b).multiplyScalar(.5); return [T(w.utama, r * .62, r * .62, d.length(), m.toArray(), [e.x, e.y, e.z], 10), ...[a, b].flatMap(p => [-1, 1].map(s => S(w.utama, [p.x + s * r * .55, p.y, p.z], r * .95, undefined, 12)))]; };
  const ruas = (titik, w, n, skala = 1, duri = true) => { const c = new THREE.CatmullRomCurve3(titik.map(p => V(0, p[1], p[0]))), q = new THREE.CatmullRomCurve3(titik.map(p => V(p[2], 0, 0))); return [K.A.selang(w.tua, [0, .2, .4, .6, .8, 1].map(t => c.getPoint(t).toArray()), .055, undefined, 16), ...Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, p = c.getPoint(t), r = Math.max(.1, q.getPoint(t).x * .5 * skala), g = c.getTangent(t), a = Math.atan2(-g.y, g.z); return [S(w.utama, [0, p.y, p.z], [r, r * .9, r * .78], [a, 0, 0], 12), ...(duri ? [S(w.tua, [0, p.y + r * .95, p.z - r * .2], [r * .24, r * .62, r * .34], [a, 0, 0], 8)] : [])]; }).flat()]; };

  // Satu dino. tulang: true untuk kerangka. gabung: kaki kiri dan kanan jadi satu kepingan (untuk teka-teki tulang)
  K.buatDino = (jenis, { umur = 1, warna: iw = jenis % 6, tulang = false } = {}) => {
    const R = RUPA[jenis], u = umur, h = u, W = K.WARNA_DINO[iw], w = tulang ? { utama: TULANG, tua: TULANG2, perut: TULANG, hias: TULANG, kuku: TULANG2, tulang: true } : { utama: W[0], tua: W[1], perut: W[2], hias: W[3], kuku: KUKU };
    const kp = campur(1.5, 1, u) * R.kepala.k * (R.kepala.k < .75 ? campur(1.25, 1.12, u) : 1), pl = campur(.62, 1, u), pe = campur(.6, 1, u), pj = R.pj * campur(.74, 1, u), r = R.r * campur(.9, 1, u), y = R.y * campur(.8, 1, u), naik = (R.naik || 0) * u, gp = R.gepeng || 1, dua = R.kaki === 2, tp = R.tipis || 1;
    const akar = new THREE.Group(), tubuh = K.sendi(akar, 0, 0, 0), badan = K.sendi(tubuh, 0, y, 0), bagian = {};
    const cA = warna(w.utama), cT = warna(w.tua), cP = warna(w.perut), corak = R.corak, kulit = (geser = 0, kali = 1) => (t, s) => {
      const c = cP.clone().lerp(cA, K.halus(-.62, -.28, s)); if (corak === 'belang') c.lerp(cT, K.halus(.1, .45, s) * K.halus(.15, .45, Math.sin((t * kali + geser) * 26))); else if (corak === 'polos') c.lerp(cT, K.halus(.55, .95, s) * .75); return c;
    };
    // Badan
    const kontur = [[-pj * 1.12, .02 - naik * .6, r * .12], [-pj * .98, -naik * .55, r * .55, gp], [-pj * .5, -naik * .3, r * .93, gp], [0, 0, r, gp], [pj * .5, naik * .3, r * .9, gp], [pj * .95, naik * .55, r * .56, gp], [pj * 1.1, naik * .6, r * .12]];
    if (dua) kontur.forEach(k => { k[1] += k[0] * .16; });
    const garis = new THREE.CatmullRomCurve3(kontur.map(k => V(0, k[1], k[0]))), tebal = new THREE.CatmullRomCurve3(kontur.map(k => V(k[2], 0, 0))), punggung = t => { const p = garis.getPoint(t), q = tebal.getPoint(t).x; return [p.z, p.y + q]; };
    const gb = [];
    if (tulang) {
      gb.push(...cincin(9, t => { const [z, yy] = punggung(.1 + t * .8); return S(w.utama, [0, yy - r * .22, z], [.15, .15, .14], undefined, 12); }), ...cincin(9, t => { const [z, yy] = punggung(.1 + t * .8); return S(w.tua, [0, yy - r * .22 + .17, z - .03], [.05, .13, .07], undefined, 8); }));
      for (let i = 0; i < 6; i++) { const t = .34 + i * .095, p = garis.getPoint(t), q = tebal.getPoint(t).x * .8; for (const s of [-1, 1]) gb.push(B(new THREE.TorusGeometry(1, .075 / q, 7, 18, PI * .82), w.utama, [0, p.y, p.z], [0, s * .12, s > 0 ? -PI * .32 : PI * .5], [q * gp * .92, q * .98, q])); }
      const [z, yy] = punggung(.17); gb.push(S(w.utama, [0, yy - r * .5, z], [r * .5 * gp, r * .3, r * .34], [.3, 0, 0], 16), ...[-1, 1].map(s => S(w.tua, [s * r * .4 * gp, yy - r * .55, z], [r * .12, r * .3, r * .32], undefined, 12)));
    } else {
      gb.push(lorong(kontur, kulit(), 34, 22));
      if (corak === 'bintik') [[.28, .9], [.42, .5], [.55, .95], [.66, .55], [.38, 1.15], [.75, .9], [.5, .2], [.2, .45]].forEach(([t, a], i) => { const p = garis.getPoint(t), q = tebal.getPoint(t).x, e = .13 - (i % 3) * .025; for (const s of [-1, 1]) gb.push(S(w.tua, [s * Math.cos(a) * q * .955 * gp, p.y + Math.sin(a) * q * .955, p.z], [e, e, e * 1.15], undefined, 10)); });
    }
    K.jala(gb, badan, tulang ? undefined : K.bahanDua); bagian.badan = [badan.children[0]];
    // Hiasan punggung
    const hb = R.badan || [], hias = [], he = [], hl = [], q = .35 + .65 * h;
    if (hb.includes('lempeng')) { const bentuk = K.A.datar([[-.2, 0], [.2, 0], [.3, .34], [0, .78], [-.3, .34]], .05, .05); for (let i = 0; i < 9; i++) { const t = .08 + i * .105, [z, yy] = punggung(t), e = (.5 + .65 * Math.sin(t * PI)) * q; hias.push(B(bentuk, (x, y1) => y1 > .42 ? w.hias : w.tua, [(i % 2 ? .13 : -.13), yy - .06, z], [0, PI / 2, 0], [e, e, 1])); } }
    if (hb.includes('layar')) { const n = 13, a = []; for (let i = 0; i <= n; i++) { const t = .1 + i / n * .8, [z, yy] = punggung(t); a.push([z, yy - .12]); } const atas = a.map(([z, yy], i) => [z, yy + (.12 + 1.45 * Math.pow(Math.sin((.06 + i / n * .88) * PI), .8)) * q]); hias.push(B(K.A.datar([...a, ...[...atas].reverse()].map(([z, y1]) => [-z, y1]), .04, .03), (x, y1) => y1 > r + .55 * q ? w.hias : w.tua, [0, 0, 0], [0, PI / 2, 0]), ...a.map(([z, yy], i) => i % 2 ? P(w.tulang ? w.tua : w.utama, .05, atas[i][1] - yy - .1, [0, (yy + atas[i][1]) / 2, z]) : null).filter(Boolean)); }
    if (hb.includes('zirah')) for (let i = 0; i < 6; i++) for (let j = -2; j <= 2; j++) { const t = .16 + i * .135, p = garis.getPoint(t), e = tebal.getPoint(t).x, a = PI / 2 + j * .5 + (i % 2 ? .12 : -.12), tepi = Math.abs(j) === 2; hias.push(tepi ? lancip(w.hias, .14 * q + .03, .34 * q + .1, [Math.cos(a) * (e + .06) * gp, p.y + Math.sin(a) * (e + .06), p.z], [0, 0, a - PI / 2], w.kuku) : S(w.hias, [Math.cos(a) * e * gp, p.y + Math.sin(a) * e, p.z], [.17 * q + .03, .12, .17 * q + .03], [0, 0, a - PI / 2], 12)); }
    if (hb.includes('duriKecil')) for (let i = 0; i < 8; i++) { const [z, yy] = punggung(.1 + i * .11); hias.push(N(w.hias, .09, .16 + .16 * h, [0, yy + .06, z], undefined, 10)); }
    if (hias.length) { K.jala(hias, badan, K.bahanDua); bagian.hiasan = [badan.children[badan.children.length - 1]]; }
    // Ekor
    const zE = -pj * .72, yE = kontur[1][1] + r * .06, ekor = K.sendi(badan, 0, yE, zE), te = EKOR[R.ekor].map(([z, y1, e, g]) => [z * pe, y1 * pe, e * (r / .85) * (g ? 1 : 1), z > 0 ? gp : 1]); he.push(...(tulang ? ruas(te.slice(1).length > 3 ? te : te, w, 11) : [lorong([...te].reverse(), kulit(.3, .8), 28)]));
    const ujungE = te[te.length - 1];
    if (hb.includes('lempeng')) { for (const s of [-1, 1]) for (const d of [0, .35]) he.push(lancip(w.kuku, .08, .2 + .5 * h, [s * (.1 + .22 * h), ujungE[1] + .15, ujungE[0] + .22 + d], [-.5, 0, s * -1], w.kuku)); const bentuk = K.A.datar([[-.2, 0], [.2, 0], [.26, .3], [0, .62], [-.26, .3]], .05, .04), c = new THREE.CatmullRomCurve3(te.map(p => V(0, p[1] + p[2] * .9, p[0]))); for (let i = 0; i < 4; i++) { const p = c.getPoint(.3 + i * .14), e = (.75 - i * .14) * q; he.push(B(bentuk, (x, y1) => y1 > .34 ? w.hias : w.tua, [i % 2 ? .08 : -.08, p.y - .05, p.z], [0, PI / 2, 0], [e, e, 1])); } }
    if (R.ekor === 'gada') he.push(S(w.hias, [-.2, ujungE[1], ujungE[0] - .1], [.3 * q + .05, .24 * q + .04, .34 * q + .05]), S(w.hias, [.2, ujungE[1], ujungE[0] - .1], [.3 * q + .05, .24 * q + .04, .34 * q + .05]));
    if (hb.includes('kipas') && !tulang) for (let i = -2; i <= 2; i++) he.push(S(i % 2 ? w.hias : w.tua, [i * .13, ujungE[1] - .02, ujungE[0] - .05 + Math.abs(i) * .06], [.12, .045, .42 * q], [0, i * .34, 0], 14));
    if (hb.includes('duriKecil')) { const c = new THREE.CatmullRomCurve3(te.map(p => V(0, p[1] + p[2] * .95, p[0]))); for (let i = 0; i < 6; i++) { const p = c.getPoint(.25 + i * .11); he.push(N(w.hias, .07, (.24 - i * .025) * q + .04, [0, p.y + .03, p.z], undefined, 8)); } }
    K.jala(he, ekor, K.bahanDua); bagian.ekor = [ekor];
    // Leher dan kepala
    const zL = pj * .72, yL = kontur[5][1] + r * .12, leher = K.sendi(badan, 0, yL, zL), tl = LEHER[R.leher].map(([z, y1, e], i) => [z * pl * (R.kaki === 4 && R.r > 1 ? 1.15 : 1), y1 * pl, e * (R.leher === 'pendek' ? r : (r / .85) * tp)]); hl.push(...(tulang ? ruas(tl, w, R.leher === 'pendek' ? 3 : R.leher.startsWith('sauro') ? 9 : 5, 1.05, true) : [lorong(tl, kulit(.1, .7), 22)]));
    if (hb.includes('duriLeher')) { const c = new THREE.CatmullRomCurve3(tl.map(p => V(0, p[1], p[0]))), t2 = new THREE.CatmullRomCurve3(tl.map(p => V(p[2], 0, 0))); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const t = .2 + i * .115, p = c.getPoint(t), g = c.getTangent(t), e = t2.getPoint(t).x, a = Math.atan2(g.z, -g.y), pj2 = (.55 + .35 * Math.sin(t * PI)) * q; hl.push(lancip(w.hias, .07, pj2, [s * .13, p.y + Math.sin(a) * 0 + g.z * (e + pj2 * .42), p.z - g.y * (e + pj2 * .42)], [-Math.atan2(g.y, g.z), 0, s * -.12], w.kuku)); } }
    K.jala(hl, leher, K.bahanDua); const uj = tl[tl.length - 1], kepala = K.sendi(leher, 0, uj[1] + (R.leher === 'pendek' ? .18 : .16) * kp, uj[0] + (R.leher === 'pendek' ? .28 : .1) * kp); kepala.scale.setScalar(kp);
    const rahang = kepalaDari(R.kepala, w, h, kepala), m = tulang ? [] : mata(kepala, campur(.215, .175, u) * (R.kepala.k < .75 ? 1.12 : 1)); bagian.leher = [leher.children[0]]; bagian.kepala = [kepala];
    // Kaki
    const kaki = [], tungkai = (x, z, yp, rk, dpn) => {
      const g = K.sendi(tubuh, x, yp, z), b = [];
      if (tulang) b.push(...tulangPanjang(w, rk * .62, V(0, 0, 0), V(0, -yp * .48, .06)), ...tulangPanjang(w, rk * .52, V(0, -yp * .54, .04), V(0, -yp * .86, 0)), S(w.utama, [0, -yp + .09, .09], [rk * .75, .09, rk * .95], undefined, 12), ...[-1, 0, 1].map(i => S(w.tua, [i * rk * .5, -yp + .07, rk * .95], [.07, .06, .1], undefined, 8)));
      else b.push(S(w.utama, [0, -yp * .1, 0], [rk * .98, yp * .38, rk * (dpn ? 1.08 : 1.42)], undefined, 18), T(w.utama, rk * .88, rk * .86, yp * .72, [0, -yp * .6, 0], undefined, 18), S(w.utama, [0, -yp + .13, .05], [rk * .98, .15, rk * 1.12], undefined, 18), ...[-1, 0, 1].map(i => S(w.kuku, [i * rk * .5, -yp + .08, rk * (1.02 - Math.abs(i) * .13)], [rk * .22, .075, rk * .2], undefined, 10)));
      K.jala(b, g); return g;
    }, kakiDua = s => {
      const yp = y * .98, rk = Math.max(.24, r * .42) * (R.tungkai ? .85 : 1), g = K.sendi(tubuh, s * r * .62, yp, -pj * .18), b = [], L = V(0, -yp * .42, .2), A = V(0, -yp * .74, -.16), J = V(0, -yp + .1, .02);
      if (tulang) b.push(...tulangPanjang(w, rk * .5, V(0, 0, 0), L), ...tulangPanjang(w, rk * .42, L, A), ...tulangPanjang(w, rk * .34, A, J));
      else b.push(S(w.utama, [0, -yp * .2, .06], [rk * .95, yp * .34, rk * 1.45], [-.25, 0, 0], 20), K.A.selang(w.utama, [L.toArray(), [0, -yp * .6, .02], A.toArray(), [0, -yp * .88, -.08], J.toArray()], rk * .5, t => 1.15 - t * .35, 14));
      b.push(...[-1, 0, 1].flatMap(i => [P(w.utama, tulang ? .06 : rk * .3, .3, [i * rk * .5, -yp + .1, .24], [PI / 2, 0, i * -.35]), N(w.kuku, tulang ? .06 : rk * .2, .2, [i * rk * .82, -yp + .08, .52 + (i ? -.03 : .04)], [PI / 2, 0, i * -.35], 8)])); K.jala(b, g); return g;
    }, lengan = s => {
      const k = (R.lengan || .8) * campur(.85, 1, u), g = K.sendi(badan, s * r * .74 * Math.min(1, tp + .15), kontur[4][1] - r * .18, pj * .72), b = [], e = tulang ? .075 : .115 * (r / .8) + .02; g.scale.setScalar(k); g.rotation.x = -.35;
      b.push(P(w.utama, e, .3, [s * .05, -.17, 0]), P(w.utama, e * .85, .28, [s * .06, -.4, .16], [-1.1, 0, 0])); for (let i = -1; i <= 1; i++) b.push(R.cakar ? K.A.selang(w.kuku, [[s * .06 + i * .09, -.47, .32], [s * .06 + i * .11, -.62, .58], [s * .06 + i * .12, -.92, .72]], .055, t => 1.1 - t, 10) : N(w.kuku, .05, .17, [s * .06 + i * .075, -.5, .39], [PI / 2 + .5, 0, 0], 8));
      if (hb.includes('sayap') && !tulang) for (let i = 0; i < 4; i++) b.push(S(i % 2 ? w.hias : w.tua, [s * .14, -.36 + i * .05, .1 - i * .13], [.05, .3 * q, .11], [.75, 0, s * .28], 12)); K.jala(b, g); return g;
    };
    if (dua) { kaki.push(...[-1, 1].map(kakiDua)); bagian.kakiBelakang = kaki.slice(); const l = [-1, 1].map(lengan); bagian.kakiDepan = l; akar.userData.lengan = l; }
    else {
      const rk = r * .37 * (R.kaki === 3 ? .8 : 1), dp = [-1, 1].map(s => tungkai(s * r * .56 * gp, pj * .62, (y + naik * .35) * .82, rk * (R.kaki === 3 ? .82 : 1), true)), bl = [-1, 1].map(s => tungkai(s * r * .56 * gp, -pj * .6, (y - naik * .3) * .84, rk * 1.12, false)); kaki.push(...dp, ...bl); bagian.kakiDepan = dp; bagian.kakiBelakang = bl;
      if (R.jempol) dp.forEach((g, i) => K.jala([lancip(w.kuku, .1, .15 + .3 * h, [(i ? -1 : 1) * rk * .8, -y * .82 + .42, .1], [.3, 0, (i ? 1 : -1) * .9], w.kuku)], g));
    }
    const kotak = new THREE.Box3().setFromObject(akar), ukuran = kotak.getSize(V(0, 0, 0)), dasar = [kepala.position.y, leher.rotation.x];
    return {
      akar, tubuh, badan, kepala, leher, ekor, kaki, rahang, bagian, kotak, ukuran, jenis, umur, warna: iw,
      mulut: () => kepala.localToWorld(V(0, -.12, .36 + R.kepala.m[0] * 1.2)),
      gerak(t, { laju = 0, senang = 0, makan = 0, tidur = 0, menunduk = 0, menoleh = 0 } = {}) {
        const a = t * (dua ? 9 : 7.5), k = Math.min(1, laju), n = Math.sin(t * (tidur ? 1.4 : 2.3)), l = senang ? Math.abs(Math.sin(t * 6)) * senang : 0;
        tubuh.position.y = l * .34 + Math.abs(Math.sin(a)) * .07 * k - tidur * .12; kaki.forEach((g, i) => { g.rotation.x = (Math.sin(a + ((dua ? i : i === 0 || i === 3) ? 0 : PI)) * .5 * k) * (1 - tidur); }); tubuh.rotation.z = Math.sin(a) * .025 * k + (senang ? Math.sin(t * 6) * .04 * senang : 0);
        badan.scale.set(1 + n * .009, 1 + n * .013, 1); ekor.rotation.y = Math.sin(t * (senang ? 9 : 1.9)) * (senang ? .34 : .17); ekor.rotation.x = Math.sin(t * 1.3) * .05 - .02;
        leher.rotation.x = Math.sin(t * 1.5) * .03 + menunduk * .5 + tidur * .4 + Math.sin(a * 2) * .025 * k; leher.rotation.y = Math.sin(t * .8) * .1 * (1 - tidur) + menoleh * .5; kepala.rotation.x = -leher.rotation.x * .55 - (senang ? .12 * senang : 0); kepala.rotation.z = Math.sin(t * (senang ? 6 : 1.1)) * (senang ? .11 : .045) * (1 - tidur); kepala.rotation.y = menoleh * .3;
        rahang.rotation.x = makan ? .12 + .3 * Math.abs(Math.sin(t * 11)) * makan : senang ? .24 * senang : .02; (akar.userData.lengan || []).forEach((g, i) => { g.rotation.x = -.35 - (senang ? .6 + Math.sin(t * 13 + i) * .35 : Math.sin(t * 2 + i) * .08); });
        m.forEach(({ buka, tutup }) => { const s = tidur > .6 || senang > .5; buka.visible = !s; tutup.visible = s; tutup.rotation.z = tidur > .6 ? PI : 0; buka.scale.y = t % 3.7 < .13 ? .1 : Math.max(.12, 1 - tidur * 1.1); });
      }
    };
  };
  K.lorong = lorong;
})();
