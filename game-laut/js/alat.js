// Alat singkat untuk menyusun benda di rumah.js, hewan.js, dan benda.js.
'use strict';
K.A = (() => {
  const B = K.bagian, PI = Math.PI, V2 = p => new THREE.Vector2(...p);
  const A = {
    S: (w, pos, skala, putar, n = 18) => B(K.bola(1, n), w, pos, putar, typeof skala === 'number' ? [skala, skala, skala] : skala), // bulat lonjong
    T: (w, a, b, t, pos, putar, n = 20) => B(K.tabung(a, b, t, n), w, pos, putar),                                                // tabung
    P: (w, r, t, pos, putar) => B(K.kapsul(r, t), w, pos, putar),                                                                 // kapsul
    C: (w, r, tebal, pos, putar, busur = PI * 2, n = 26) => B(new THREE.TorusGeometry(r, tebal, 8, n, busur), w, pos, putar),     // cincin
    Q: (w, x, y, z, pos, putar, r = .04) => B(r ? K.kotak(x, y, z, r) : new THREE.BoxGeometry(x, y, z), w, pos, putar),           // kotak
    N: (w, r, t, pos, putar, n = 16) => B(new THREE.ConeGeometry(r, t, n), w, pos, putar),                                        // kerucut
    G: (w, titik, pos, n = 32) => B(new THREE.LatheGeometry(titik.map(V2), n), w, pos),                                           // putaran
    datar: (titik, d, r = .03) => new THREE.ExtrudeGeometry(Array.isArray(titik) ? new THREE.Shape(titik.map(V2)) : titik, { depth: d, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 12, bevelEnabled: r > 0 }).translate(0, 0, -d / 2),
    selang: (w, titik, r, lancip, N = 26) => {
      if (K.hemat) N = Math.max(4, Math.round(N * .7));
      const c = new THREE.CatmullRomCurve3(titik.map(p => new THREE.Vector3(...p))), R = K.hemat ? 6 : 9, g = new THREE.TubeGeometry(c, N, r, R), a = g.attributes.position, p = new THREE.Vector3();
      if (lancip) { for (let i = 0; i <= N; i++) { const o = c.getPointAt(i / N), k = lancip(i / N); for (let j = 0; j <= R; j++) { const q = i * (R + 1) + j; p.fromBufferAttribute(a, q).sub(o).multiplyScalar(k).add(o); a.setXYZ(q, p.x, p.y, p.z); } } g.computeVertexNormals(); }
      return B(g, w);
    },
    // Atap pelana dari garis bubungan dan garis tepi. u: -1 kiri sampai 1 kanan. Hasilnya dua bidang miring.
    atap: (w, { bubung, tepi, cekung = 0, nu = 28, nv = 5 }) => [-1, 1].map(s => {
      const g = new THREE.PlaneGeometry(2, 1, nu, nv), a = g.attributes.position;
      for (let i = 0; i < a.count; i++) { const u = a.getX(i), v = .5 - a.getY(i), [x1, y1] = bubung(u), [x2, y2, z2] = tepi(u); a.setXYZ(i, x1 + (x2 - x1) * v, y1 + (y2 - y1) * v - cekung * Math.sin(v * PI), s * z2 * v); }
      g.computeVertexNormals(); return B(g, w);
    }),
    // Atap limas: alas x-z, puncak lebih kecil
    limas: (w, [x1, z1], [x2, z2], y, t) => {
      const g = new THREE.BoxGeometry(1, 1, 1, 1, 1, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = a.getY(i) > 0; a.setXYZ(i, Math.sign(a.getX(i)) * (k ? x2 : x1) / 2, k ? y + t : y, Math.sign(a.getZ(i)) * (k ? z2 : z1) / 2); }
      const h = g.toNonIndexed(); h.computeVertexNormals(); return B(h, w);
    },
    tangga: (w, lebar, tinggi, z, x = 0, n = 5) => Array.from({ length: n }, (_, i) => A.Q(w, lebar, tinggi * (i + 1) / n, .17, [x, tinggi * (i + 1) / n / 2, z + (n - i) * .17], undefined, 0)),
    tiang: (w, r, t, titik, y = 0) => titik.map(([x, z]) => A.T(w, r, r * 1.1, t, [x, y + t / 2, z], undefined, 8)),
    kisi: (nx, nz, x, z) => Array.from({ length: nx * nz }, (_, i) => [nx < 2 ? 0 : (i % nx / (nx - 1) * 2 - 1) * x, nz < 2 ? 0 : (Math.floor(i / nx) / (nz - 1) * 2 - 1) * z]),
    mata: (x, y, z, r, tepi = 0) => [-1, 1].flatMap(s => [A.S('#2B1A1A', [s * x, y, z], [r * .85, r, r * .5], [0, s * tepi, 0], 12), A.S('#ffffff', [s * x - r * .2, y + r * .35, z + r * .42], [r * .3, r * .3, r * .15], undefined, 8)]),
    pipi: (x, y, z, r) => [-1, 1].map(s => A.S('#FF9C86', [s * x, y, z], [r, r * .65, r * .4], [0, s * .6, 0], 10)),
    senyum: (x, y, z, r) => A.C('#2B1A1A', r, r * .16, [x, y, z], [0, 0, PI * 1.1], PI * .8, 14),
    geser: (d, f) => d.map(g => (f(g), g))
  };
  return A;
})();
K.bendaDari = {};
