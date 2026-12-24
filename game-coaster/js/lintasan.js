// Bentuk 3D rel: garis tengah tiap potongan, rel, bantalan, tiang, dan stasiun.
'use strict';
(() => {
  const { ARAH, KEPING } = window.Rel, { S, T, Q, N, C } = K.A, B = K.bagian, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const SEL = K.SEL = 2, DASAR = K.DASAR = .46; // panjang satu petak, dan tinggi rel di tingkat 0. Satu tingkat = 1 satuan
  K.TINGKAT = ['#FFC629', '#FF8E2B', '#F2553D', '#B45BE0', '#2F80E8', '#1FB3A6']; // satu warna untuk tiap tingkat tinggi
  K.petak = (papan, x, z) => [(x + .5 - papan.w / 2) * SEL, (z + .5 - papan.t / 2) * SEL];
  const landai = k => KEPING[k] ? KEPING[k].naik / (KEPING[k].sel * SEL) : 0;
  // Kemiringan di sambungan dua potongan: hanya miring kalau keduanya sama-sama naik atau sama-sama turun
  K.kemiringan = (a, b) => { const p = landai(a), q = landai(b); return p * q > 0 ? Math.sign(p) * Math.min(Math.abs(p), Math.abs(q)) * 1.15 : 0; };
  const R = 1.2, halus = u => u * u * (3 - 2 * u);
  // Titik di potongan k pada u (0..1): [maju, kanan, atas] dan arah atasnya. m0, m1: kemiringan di ujung. g0, g1: rebah di ujung
  const titik = (k, u, m0, m1, g0, g1) => {
    const K1 = KEPING[k], pj = K1.belok ? PI / 2 : K1.sel * SEL;
    if (k === 'O') {
      if (u < .25) { const v = u * 4; return [[2 * v, -.34 * halus(v), 0], [0, 0, 1]]; } if (u > .75) { const v = (u - .75) * 4; return [[2 + 2 * v, .34 * (1 - halus(v)), 0], [0, 0, 1]]; }
      const v = (u - .25) * 2, a = v * PI * 2; return [[2 + Math.sin(a) * R, -.34 + .68 * v, R - Math.cos(a) * R], [-Math.sin(a), 0, Math.cos(a)]];
    }
    if (k === 'P') { const f = halus(u) * PI * 2, q = .62; return [[4 * u, -Math.sin(f) * q, q - Math.cos(f) * q], [0, Math.sin(f), Math.cos(f)]]; }
    if (k === 'G') return [[4 * u, 0, .38 * (1 - Math.cos(u * PI * 4)) ], [0, 0, 1]];
    const u2 = u * u, u3 = u2 * u, y = K1.naik * (3 * u2 - 2 * u3) + m0 * pj * (u3 - 2 * u2 + u) + m1 * pj * (u3 - u2);
    if (K1.belok) { const a = u * PI / 2, s = K1.belok, g = .5 * (u < .5 ? g0 + (1 - g0) * halus(u * 2) : g1 + (1 - g1) * halus(2 - u * 2)); return [[Math.sin(a), s * (1 - Math.cos(a)), y], [Math.sin(g) * -Math.sin(a), Math.sin(g) * s * Math.cos(a), Math.cos(g)]]; }
    return [[u * pj, 0, y], [0, 0, 1]];
  };
  // Deretan bingkai { p, t, u, r } sepanjang potongan, dalam koordinat dunia
  K.bingkaiRel = (papan, q, m0 = 0, m1 = 0, g0 = 0, g1 = 0) => {
    const { k, s } = q, [fx, fz] = ARAH[s.d], [rx, rz] = ARAH[(s.d + 1) % 4], [cx, cz] = K.petak(papan, s.x, s.z), ax = cx - fx * SEL / 2, az = cz - fz * SEL / 2, n = { O: 46, P: 34, G: 26, A: 11, B: 11 }[k] || (KEPING[k].naik ? 12 : 7), o = [];
    const dunia = ([f, r, y]) => V(ax + fx * f + rx * r, s.h + DASAR + y, az + fz * f + rz * r), arah = ([f, r, y]) => V(fx * f + rx * r, y, fz * f + rz * r);
    for (let i = 0; i <= n; i++) { const u = i / n, [p, a] = titik(k, u, m0, m1, g0, g1), e = .002, t = dunia(titik(k, Math.min(1, u + e), m0, m1, g0, g1)[0]).sub(dunia(titik(k, Math.max(0, u - e), m0, m1, g0, g1)[0])).normalize(), up = arah(a); up.addScaledVector(t, -up.dot(t)).normalize(); o.push({ p: dunia(p), t, u: up, r: V(0, 0, 0).crossVectors(t, up) }); }
    return o;
  };
  const warna = new THREE.Color(), kotakB = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  // Pipa mengikuti bingkai, digeser ke kanan `kx` dan ke atas `ky`
  const pipa = (F, kx, ky, jari, w, sisi = 6) => {
    const n = F.length, P = [], G = [], W = [], v = V(0, 0, 0), a = V(0, 0, 0), ttk = (i, j) => { const f = F[i], x = j / sisi * PI * 2, c = Math.cos(x), s = Math.sin(x); a.copy(f.r).multiplyScalar(c).addScaledVector(f.u, s); v.copy(f.p).addScaledVector(f.r, kx).addScaledVector(f.u, ky).addScaledVector(a, jari); P.push(v.x, v.y, v.z); G.push(a.x, a.y, a.z); W.push(warna.r, warna.g, warna.b); };
    warna.set(w); for (let i = 0; i < n - 1; i++) for (let j = 0; j < sisi; j++) { ttk(i, j); ttk(i, j + 1); ttk(i + 1, j); ttk(i + 1, j); ttk(i, j + 1); ttk(i + 1, j + 1); } // sisi luar menghadap keluar
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(G, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(W, 3)); return g;
  };
  const m4 = new THREE.Matrix4(), bantalan = (f, w) => { m4.makeBasis(f.r, f.u, f.t.clone().negate()); m4.scale(V(.5, .06, .13)); m4.setPosition(f.p.x - f.u.x * .06, f.p.y - f.u.y * .06, f.p.z - f.u.z * .06); return B(kotakB, w).applyMatrix4(m4); };
  // Tiang dengan satu gelang warna untuk tiap tingkat, jadi tingginya bisa dihitung
  K.tiangRel = (x, z, atas, jari = .085) => { const b = [B(K.tabung(jari, jari, atas, 8), '#FFF6E6', [x, atas / 2, z]), B(K.tabung(.2, .26, .1, 12), '#E8D9BC', [x, .05, z])]; for (let i = 0; i < 6 && i + .72 < atas - .1; i++) b.push(B(K.tabung(jari * 1.45, jari * 1.45, .34, 8), K.TINGKAT[i], [x, i + .72, z])); return b; };
  const WARNA_REL = { G: '#43B65E', C: '#2FA8E8', O: '#B45BE0', J: '#F2492F', W: '#8A5AD8', Z: '#FF8E2B', P: '#FF5E9C' };
  K.WARNA_REL = WARNA_REL;
  // Bentuk satu potongan. bawah: apakah tanah di bawahnya kosong (untuk tiang)
  K.geoRel = (papan, q, F, { cat = '#F2553D', bawah = true, polos = false } = {}) => {
    const { k, s } = q, w = WARNA_REL[k] || cat, tua = warna.set(w).multiplyScalar(.72).getStyle(), b = [pipa(F, -.19, 0, .05, w), pipa(F, .19, 0, .05, w), pipa(F, 0, -.2, .085, tua, 7)];
    let jarak = .2; for (let i = 1; i < F.length; i++) { const l = F[i].p.distanceTo(F[i - 1].p); jarak += l; if (jarak > .34) { b.push(bantalan(F[i], '#FFF1D0')); jarak = 0; } }
    if (polos) return K.gabung(b);
    const tengah = F[F.length >> 1], [fx, fz] = ARAH[s.d], [rx, rz] = ARAH[(s.d + 1) % 4], lurus = -Math.atan2(fz, fx), di = (f, r, y) => { const [cx, cz] = K.petak(papan, s.x, s.z); return [cx + fx * (f - 1) + rx * r, y, cz + fz * (f - 1) + rz * r]; }, y0 = s.h + DASAR;
    if (bawah && !'OPG'.includes(k) && tengah.p.y > .3) b.push(...K.tiangRel(tengah.p.x, tengah.p.z, tengah.p.y - .22));
    if (k === 'G' || k === 'P') for (const f of [.12, 3.88]) { if (bawah) { const p = di(f, 0, 0); b.push(...K.tiangRel(p[0], p[2], y0 - .2)); } }
    if (k === 'P') for (const f of [1.1, 2.9]) { const p = di(f, 0, y0 + .62); b.push(C('#FFC629', .98, .06, p, [0, lurus + PI / 2, 0], undefined, 30)); if (bawah) for (const r of [-.98, .98]) { const z = di(f, r, 0); b.push(...K.tiangRel(z[0], z[2], y0 + .62, .06)); } }
    if (k === 'G') for (const f of [1, 3]) if (bawah) { const p = di(f, 0, 0); b.push(...K.tiangRel(p[0], p[2], y0 + .56)); }
    if (k === 'O') { // dua tiang besar mengapit putaran
      for (const r of [-.86, .86]) { const p = di(2, r, 0); if (bawah) b.push(...K.tiangRel(p[0], p[2], y0 + R * 2 + .25, .1)); else b.push(B(K.tabung(.08, .08, R * 2 + .2, 8), '#FFF6E6', di(2, r, y0 + R + .1))); b.push(S('#FFC629', di(2, r, y0 + R * 2 + .32), .17, undefined, 12)); }
      b.push(B(new THREE.BoxGeometry(.12, .12, 1.72), '#FFC629', di(2, 0, y0 + R * 2 + .24), [0, lurus, 0]));
    }
    if (k === 'W') { // terowongan bergaris dengan mulut bundar
      const g = new THREE.CylinderGeometry(.86, .86, 1.84, 26, 6, true, -PI * .62, PI * 1.24).rotateZ(PI / 2).rotateX(-PI / 2); // terbuka di bawah
      b.push(B(g, x => Math.floor((x + 1) * 3.2) % 2 ? '#FFC629' : '#8A5AD8', di(1, 0, y0 + .42), [0, lurus, 0])); for (const f of [.1, 1.9]) b.push(C('#FFF6E6', .87, .09, di(f, 0, y0 + .42), [0, lurus + PI / 2, 0], undefined, 28));
      for (const r of [-.5, 0, .5]) b.push(B(K.geoBintang.clone(), '#FFF6E6', di(1, 0, y0 + 1.36).map((v, i) => v + (i === 0 ? fx * r : i === 2 ? fz * r : 0)), [-PI / 2, 0, 0], .34));
    }
    if (k === 'C') { const o = di(1, 0, .06); b.push(Q('#FFF1D0', 1.9, .12, 1.9, o, undefined, .05), Q('#48BDF0', 1.7, .14, 1.7, [o[0], .07, o[2]], undefined, .05), ...[-.62, .62].flatMap(r => [-.5, .1, .6].map((f, i) => C('#D9F5FF', .1 + i * .03, .018, di(1 + f, r, .15), [PI / 2, 0, 0], undefined, 14)))); }
    if (k === 'Z') for (const f of [.45, 1, 1.55]) for (const r of [-1, 1]) b.push(B(new THREE.BoxGeometry(.5, .05, .13), '#FFE14D', di(f, r * .16, y0 + .07), [0, lurus + r * .75, 0]));
    return K.gabung(b);
  };
  // Stasiun: dua petak lurus, peron dan atapnya di sisi belakang
  K.geoStasiun = (papan, F, cat) => {
    const { x, z, d } = papan.st, [dx, dz] = ARAH[d], [ax, az] = K.petak(papan, x, z), ox = ax + dx, oz = az + dz, b = [pipa(F, -.19, 0, .05, cat), pipa(F, .19, 0, .05, cat), pipa(F, 0, -.2, .085, '#7A4A2A', 7)], W5 = ['#F2553D', '#FFF6E6'];
    for (let i = 1; i < F.length; i++) b.push(bantalan(F[i], '#FFF1D0')); const g = [Q('#C98A52', 4, .22, 1.1, [0, .11, 0], undefined, .04), Q('#FFE9BE', 3.9, .46, .56, [0, .23, -.7], undefined, .05), Q('#F2553D', 3.92, .08, .1, [0, .45, -.43], undefined, .02)];
    for (const s of [-1.7, 1.7]) g.push(T('#FFF6E6', .06, .07, 1.7, [s, 1.25, -.88], undefined, 10));
    for (let i = 0; i < 10; i++) { const u = (i - 4.5) * .41; g.push(Q(W5[i % 2], .41, .09, 1.25, [u, 2.06, -.52], [.2, 0, 0], .02), S(W5[i % 2], [u, 1.9, .1], [.205, .15, .05], undefined, 12)); }
    g.push(Q('#2F6FD0', 1.7, .42, .1, [0, 2.42, -.6], undefined, .05), ...[-.5, 0, .5].map(u => B(K.geoBintang.clone(), '#FFC629', [u, 2.42, -.52], undefined, .28)));
    g.forEach(q => q.translate(ox, 0, oz)); return K.gabung([...b, ...g]);
  };
  K.bingkaiStasiun = papan => { const { x, z, d } = papan.st, [dx, dz] = ARAH[d]; return [...K.bingkaiRel(papan, { k: 'L', s: { x, z, d, h: 0 } }), ...K.bingkaiRel(papan, { k: 'L', s: { x: x + dx, z: z + dz, d, h: 0 } }).slice(1)]; };

  // Lintasan utuh untuk dinaiki. bagian: [{ k, F }], mulai dari stasiun. v0: laju di tanjakan, g: tarikan ke bawah
  K.buatLintasan = (bagian, putus = false, v0 = 2.3, g = 6.2) => {
    const f = [], pj = [0], tempat = []; bagian.forEach(({ k, F }, i) => { const dari = pj[pj.length - 1]; F.forEach((q, j) => { if (j === 0 && f.length) return; if (f.length) pj.push(pj[pj.length - 1] + q.p.distanceTo(f[f.length - 1].p)); f.push({ ...q, k, i, dasar: 'OP'.includes(k) ? V(0, 0, 0).lerpVectors(F[0].p, F[F.length - 1].p, j / (F.length - 1)) : q.p }); }); tempat.push([dari, pj[pj.length - 1]]); });
    const total = pj[pj.length - 1]; let E = f[0].p.y; f.forEach(q => { if (!'OPG'.includes(q.k)) E = Math.max(E, q.p.y); if (q.k === 'Z') E = Math.max(E, q.p.y + 3); q.v = Math.sqrt(v0 * v0 * (E - q.p.y < -.05 ? .8 : 1) + 2 * g * Math.max(0, E - q.p.y)); q.rantai = q.t.y > .12 && E - q.p.y < .05; });
    const cari = s => { let a = 0, b = pj.length - 1; while (b - a > 1) { const m = (a + b) >> 1; pj[m] <= s ? a = m : b = m; } return a; };
    return { total, tempat, tinggi: Math.max(...f.map(q => q.p.y)) - DASAR, cepat: Math.max(...f.map(q => q.v)), dekatPutaran(s) { let w = 0; bagian.forEach(({ k }, i) => { if (k !== 'O' && k !== 'P') return; const [a, z] = tempat[i], q = ((s - a + 4) % total + total) % total + a - 4; w = Math.max(w, K.halus(a - 3.5, a, q) * (1 - K.halus(z + 1, z + 4, q)) * (k === 'O' ? 1 : .55)); }); return w; }, titik(s, o = { p: V(0, 0, 0), t: V(0, 0, 0), u: V(0, 0, 0) }, datar = false) { s = putus ? K.batas(s, 0, total - .001) : ((s % total) + total) % total; const i = cari(s), a = f[i], b = f[i + 1], u = (s - pj[i]) / (pj[i + 1] - pj[i] || 1); o.p.lerpVectors(datar ? a.dasar : a.p, datar ? b.dasar : b.p, u); o.t.lerpVectors(a.t, b.t, u).normalize(); o.u.lerpVectors(a.u, b.u, u).normalize(); if (datar && 'OP'.includes(b.k)) { o.t.subVectors(b.dasar, a.dasar).normalize(); o.u.set(0, 1, 0); } o.v = a.v + (b.v - a.v) * u; o.k = b.k; o.i = b.i; o.rantai = a.rantai; return o; } };
  };
})();
