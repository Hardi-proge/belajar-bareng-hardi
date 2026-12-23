// Balok mainan: bentuk 3D, bahan mengilap, bayangan rencana (tempat kosong), dan penggabungan satu bangunan.
'use strict';
(() => {
  const { WARNA } = window.Level, PI = Math.PI, V2 = (x, y) => new THREE.Vector2(x, y), R = .075; // R: sudut tumpul
  // Garis luar bentuk sebagai daftar titik, berpusat di (0,0), berlawanan arah jarum jam
  const busur = (x, y, rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; });
  const pasKotak = (t, w, h) => { const X = t.map(p => p[0]), Y = t.map(p => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); return t.map(([x, y]) => [((x - a) / (b - a) - .5) * w, ((y - c) / (d - c) - .5) * h]); };
  const segi = (n, putar = PI / 2) => Array.from({ length: n }, (_, i) => [Math.cos(putar + i * 2 * PI / n), Math.sin(putar + i * 2 * PI / n)]);
  K.garis = (b, w, h, m) => {
    const x = w / 2, y = h / 2; let t;
    if (b === 'st' || b === 'kr') t = [[-x, -y], [x, -y], [0, y]];
    else if (b === 'sk') t = [[-x, -y], [x, -y], [-x, y]];
    else if (b === 'lk' || b === 'bl') t = busur(0, 0, x, y, 0, 2 * PI, 48).slice(0, -1);
    else if (b === 'sl') t = busur(0, -y, x, h, 0, PI, 26);
    else if (b === 'tr') { const k = Math.min(w * .22, h * .75); t = [[-x, -y], [x, -y], [x - k, y], [-x + k, y]]; }
    else if (b === 'jg') { const k = Math.min(w * .25, h); t = [[-x, -y], [x - k, -y], [x, y], [-x + k, y]]; }
    else if (b === 'kt') t = [[0, -y], [x, 0], [0, y], [-x, 0]];
    else if (b === 'sv') t = pasKotak(segi(5), w, h);
    else if (b === 'se') t = pasKotak(segi(6, 0), w, h);
    else if (b === 'bt') t = pasKotak(Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, q = i % 2 ? .52 : 1; return [Math.cos(a) * q, Math.sin(a) * q]; }), w, h);
    else if (b === 'lg') { const r = Math.min(w * .32, h * .72); t = [[x, -y], [x, y], [-x, y], [-x, -y], ...busur(0, -y, r, r, PI, 0, 20)]; }
    else t = [[-x, -y], [x, -y], [x, y], [-x, y]];
    return m ? t.map(([a, c]) => [-a, c]).reverse() : t;
  };
  const geser = (t, d) => t.map((p, i) => { // garis luar digeser ke dalam sejauh d
    const a = t[(i + t.length - 1) % t.length], b = t[(i + 1) % t.length], u = V2(p[0] - a[0], p[1] - a[1]).normalize(), v = V2(b[0] - p[0], b[1] - p[1]).normalize(), n = V2(-u.y - v.y, u.x + v.x).normalize(), k = d / Math.max(.35, n.x * -u.y + n.y * u.x);
    return [p[0] + n.x * k, p[1] + n.y * k];
  });
  const putaran = (titik, n) => K.haluskan(new THREE.LatheGeometry(titik.map(p => V2(...p)), n), .7);
  const simpanan = new Map();
  // kasar: tanpa sudut tumpul, untuk kota yang berisi banyak bangunan
  K.geoBalok = (b, w, h, d, m = false, kasar = false) => {
    const kunci = [b, w, h, d, m, kasar].join(); if (simpanan.has(kunci)) return simpanan.get(kunci);
    let g; const N = kasar ? 14 : K.hemat ? 26 : 40, x = w / 2, y = h / 2;
    if (b === 'bl') g = new THREE.SphereGeometry(x, N, N * .6 | 0).scale(1, h / w, 1).toNonIndexed();
    else if (b === 'tb') g = kasar ? new THREE.CylinderGeometry(x, x, h, N).toNonIndexed() : putaran([[.001, -y], [x - R, -y], [x - R * .3, -y + R * .3], [x, -y + R], [x, y - R], [x - R * .3, y - R * .3], [x - R, y], [.001, y]], N);
    else if (b === 'kr') g = kasar ? new THREE.ConeGeometry(x, h, N).toNonIndexed() : putaran([[.001, -y], [x - R, -y], [x - R * .2, -y + R * .4], [x - R * .3, -y + R * 1.3], [R, y - R * 1.1], [R * .7, y - R * .4], [.001, y]], N);
    else {
      const s = new THREE.Shape(K.garis(b, w, h, m).map(p => V2(...p))), r = Math.min(R, w * .12, h * .12, d * .3);
      g = new THREE.ExtrudeGeometry(s, kasar ? { depth: d, bevelEnabled: false } : { depth: d - 2 * r, bevelSize: r, bevelOffset: -r, bevelThickness: r, bevelSegments: 3 }).translate(0, 0, kasar ? -d / 2 : -d / 2 + r);
      if (!kasar) g = K.haluskan(g, .62);
    }
    g.deleteAttribute('uv'); simpanan.set(kunci, g); return g;
  };
  // Pantulan studio mainan: langit terang di atas, lampu lembut di samping
  K.pantulan = render => {
    const s = new THREE.Scene(), kubah = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 a = mix(vec3(.62,.55,.45), vec3(.75,.9,1.05), smoothstep(-.25,.3,p.y)); gl_FragColor = vec4(mix(a, vec3(1.15,1.2,1.25), smoothstep(.3,1.,p.y)), 1.); }' }));
    s.add(kubah); const lampu = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    lampu(-8, 9, 8, 7, 4, 7); lampu(10, 6, 4, 2.5, 7, 4); lampu(0, 12, -6, 10, 3, 3);
    const p = new THREE.PMREMGenerator(render), t = p.fromScene(s, .02).texture; p.dispose(); return t;
  };
  const bahan = {}; let env = null;
  K.pakaiPantulan = t => { env = t; };
  K.bahanBalok = c => bahan[c] ||= new THREE.MeshStandardMaterial({ color: WARNA[c] || c, roughness: c === 'L' ? .12 : .34, metalness: 0, envMap: env, envMapIntensity: c === 'L' ? .85 : .55 });
  K.jalaBalok = p => { const m = new THREE.Mesh(K.geoBalok(p.b, p.w0 || p.w, p.h0 || p.h, p.d, p.m), K.bahanBalok(p.c)); m.castShadow = m.receiveShadow = true; return m; };
  K.pusat = p => new THREE.Vector3(p.x, p.y + p.h / 2, p.z);

  // Tempat kosong: isi tembus pandang dan bingkai terang di sisi depan
  const bingkaiGeo = (b, w, h, m, t) => {
    const A = K.garis(b, w, h, m), D = geser(A, t), v = []; A.forEach((p, i) => { const j = (i + 1) % A.length, q = A[j], r = D[i], s = D[j]; v.push(...p, 0, ...q, 0, ...s, 0, ...p, 0, ...s, 0, ...r, 0); });
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  };
  K.buatTempat = p => {
    const g = new THREE.Group(), isi = new THREE.Mesh(K.geoBalok(p.b, p.w0, p.h0, p.l ? .06 : p.d, p.m), new THREE.MeshBasicMaterial({ color: WARNA[p.c], transparent: true, opacity: .3, depthWrite: false }));
    const tepi = new THREE.Mesh(bingkaiGeo(p.b, p.w0, p.h0, p.m, Math.min(.1, p.w0 * .09, p.h0 * .14)), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false }));
    tepi.position.z = (p.l ? .03 : p.d / 2) + .015; tepi.renderOrder = 3; isi.renderOrder = 2; g.add(isi, tepi); g.position.copy(K.pusat(p)); if (p.l) g.position.z = p.z - p.d / 2 + .05; g.rotation.z = p.r * PI / 2;
    return { g, isi, tepi };
  };

  // Satu bangunan jadi satu bentuk berwarna (untuk contoh kecil, kota, dan piala)
  K.satukan = (daftar, kasar = false, warna = c => WARNA[c]) => {
    const q = new THREE.Matrix4(), w = new THREE.Color();
    return THREE.mergeGeometries(daftar.map(p => {
      const g = K.geoBalok(p.b, p.w0, p.h0, p.d, p.m, kasar).clone().applyMatrix4(q.makeRotationZ(p.r * PI / 2).setPosition(p.x, p.y + p.h / 2, p.z)), n = g.attributes.position.count, c = new Float32Array(n * 3);
      w.set(warna(p.c)); for (let i = 0; i < n; i++) w.toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
    }));
  };
  K.bahanSatu = () => bahan.satu ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, envMap: env, envMapIntensity: .5 });
})();
