// Pemandangan laut: langit, gunung, air, pulau-pulau kecil, dan pulau tujuan. Satu tema untuk tiap 10 level.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, PANJANG = 30, RAGAM = 4, TAMPIL = 7;
  const siang = {
    rumput: ['#7CCB58', '#5DB54C'], daun: ['#9be05a', '#2f8f47'], langit: ['#cdeff0', '#58b4e8'], hangat: '#FFEFD5', gunung: ['#7fb7c9', '#a9d5da'], awan: '#ffffff',
    matahari: ['#ffe6bb', 3], hemi: ['#d4f1ff', '#b9a06a', 1.55], bunga: ['#ffffff', '#FF6FA3', '#FFC629', '#c9a2ff'], isi: ['pohon'], batu: '#a9b3b0', laut: ['#7CE2D7', '#26A9C2'], pasir: '#FFE0A3'
  };
  // `isi`: tanaman dan bangunan yang muncul di tema itu. `laut`: warna air dangkal dan dalam
  K.TEMA = [
    { nama: 'Teluk Pagi', ...siang, isi: ['palem', 'pohon', 'gubuk'] },
    { nama: 'Pantai Payung', ...siang, laut: ['#8FEBDD', '#25AFC6'], isi: ['palem', 'palem', 'payung'], rumput: ['#F5D99A', '#9CCB60'], langit: ['#c9f0f2', '#4fb4ea'] },
    { nama: 'Taman Teratai', ...siang, teratai: true, laut: ['#9BE3C0', '#3FA99A'], isi: ['pohon', 'bungaBesar', 'gubuk'], rumput: ['#A5D64C', '#7DBB3C'], daun: ['#ffc4d8', '#ef7fae'], langit: ['#e4f3dc', '#78c8ea'] },
    { nama: 'Pulau Pinus', ...siang, laut: ['#77D9B8', '#1E8F8E'], isi: ['cemara', 'cemara', 'pohon', 'jamur'], rumput: ['#4FB26B', '#36935A'], daun: ['#57c078', '#1d6b4d'], langit: ['#cdeedd', '#4fae9f'], gunung: ['#4d9c8c', '#8ccbb8'] },
    { nama: 'Kampung Nelayan', ...siang, laut: ['#8BD8EC', '#2F86C9'], isi: ['rumah', 'rumah', 'mercu', 'palem'], rumput: ['#93CF63', '#79BC58'], langit: ['#d9efff', '#62a9ee'], gunung: ['#8fb0d8', '#bcd4ec'] },
    { nama: 'Laut Senja', ...siang, laut: ['#F7B9A0', '#5B7FB5'], isi: ['pohon', 'palem', 'gubuk'], rumput: ['#C2BC50', '#9AA544'], daun: ['#f0b24a', '#b8602e'], langit: ['#ffd2ad', '#8b78c4'], hangat: '#ffb27d', awan: '#ffe3d6', gunung: ['#a5709a', '#e3a596'], matahari: ['#ffb070', 3.1], hemi: ['#ffdcc8', '#a8705a', 1.55] },
    { nama: 'Malam Bintang', ...siang, malam: true, laut: ['#5FB8C9', '#1F4A86'], isi: ['rumah', 'mercu', 'cemara', 'lampu'], rumput: ['#4C9A7C', '#357A6C'], daun: ['#5fb08c', '#235a5c'], pasir: '#c9bb9c', langit: ['#6d8fc7', '#1d2a63'], hangat: '#a98fd0', awan: '#8fa3d6', gunung: ['#33477f', '#5570ab'], matahari: ['#c3d4ff', 2.2], hemi: ['#9db7ff', '#4a5a78', 1.6], batu: '#7f8fae' },
    { nama: 'Laut Es', ...siang, es: true, laut: ['#B5ECF3', '#4A9CC9'], isi: ['cemara', 'cemara', 'manusiaSalju', 'rumah'], rumput: ['#F4FAFF', '#D5E8F5'], daun: ['#ffffff', '#5fa59b'], pasir: '#dcebf5', langit: ['#e3f3fb', '#7fb9e6'], gunung: ['#b9d5ea', '#ffffff'], matahari: ['#fff2dc', 2.5], hemi: ['#e4f3ff', '#9db4c8', 1.4], bunga: ['#ffffff', '#b9e4ff'], batu: '#e6f6ff' },
    { nama: 'Laut Permen', ...siang, laut: ['#B9F1EC', '#6FA9EC'], isi: ['permen', 'permen', 'pohon', 'jamur'], rumput: ['#FFB3CF', '#F690B9'], daun: ['#c9a7ff', '#8a63d6'], pasir: '#fff1cf', langit: ['#ffe3f0', '#94b8ff'], hangat: '#fff0c9', gunung: ['#e79ac8', '#ffd9ea'], batu: '#ffd0e4' },
    { nama: 'Laut Pelangi', ...siang, pelangi: true, laut: ['#9BEFE0', '#6C7BE8'], isi: ['pohon', 'bungaBesar', 'rumah', 'palem'], rumput: ['#8BD65A', '#4FC08A'], daun: ['#ffd45a', '#f0708a'], langit: ['#ffe9d2', '#8f9cf5'], hangat: '#ffd0e0', gunung: ['#8f86dd', '#d9b6e8'] }
  ];

  const benih = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const letak = (bagian, x, y, z, putar = 0, s = 1) => { const m = new THREE.Matrix4().makeRotationY(putar).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z); return bagian.map(g => g.applyMatrix4(m)); };
  const bulat = (w, r, pos, skala = [1, 1, 1], n = 14) => B(K.bola(r, n), w, pos, undefined, skala);

  // ---------- Tanaman dan bangunan ----------
  const ISI = {
    pohon: T => { const a = new THREE.Color(T.daun[0]), b = new THREE.Color(T.daun[1]); return [B(K.tabung(.2, .34, 1.9, 9), '#96643b', [0, .9, 0]), ...[[0, 2.9, 0, 1.25], [1, 2.4, .2, .85], [-.95, 2.45, .2, .9], [.1, 3.8, 0, .85]].map(([x, y, z, r]) => bulat((p, q) => b.clone().lerp(a, q / r * .5 + .5), r, [x, y, z]))]; },
    cemara: T => { const a = new THREE.Color(T.daun[0]), b = new THREE.Color(T.daun[1]); return [B(K.tabung(.2, .28, 1, 8), '#7d5232', [0, .5, 0]), ...[[1.5, 1.7, 1.5], [1.2, 1.5, 2.5], [.8, 1.4, 3.5]].map(([r, t, y]) => B(new THREE.ConeGeometry(r, t, 12, 2), (p, q) => a.clone().lerp(b, K.batas(q / t + .55, 0, 1)), [0, y, 0]))]; },
    palem: () => {
      const b = []; for (let i = 0; i < 8; i++) b.push(B(K.tabung(.16 - i * .008, .19 - i * .008, .56, 8), i % 2 ? '#a9764a' : '#bd8b5a', [i * i * .018, .25 + i * .5, 0], [0, 0, -i * .035]));
      for (let i = 0; i < 8; i++) {
        const g = new THREE.PlaneGeometry(2.3, .7, 6, 2).rotateX(-PI / 2).translate(1.15, 0, 0), p = g.attributes.position;
        for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), t = x / 2.3; p.setXYZ(k, x * (1 - t * .15), .55 * Math.sin(t * 2.2) - t * t * 1.35 - Math.abs(z) * .5, z * Math.sin(Math.min(1, t * 1.25 + .12) * PI * .93) * 1.25); }
        g.computeVertexNormals(); b.push(B(g, x => new THREE.Color('#2f9a48').lerp(new THREE.Color('#9ad95c'), x / 2.3), [.95, 4, 0], [0, i * PI / 4, 0]));
      }
      return [...b, ...[0, 2, 4].map(i => bulat('#7a4a26', .2, [.95 + Math.cos(i) * .22, 3.8, Math.sin(i) * .22], undefined, 8))];
    },
    rumah: (T, r) => {
      const d = ['#FFE9BF', '#FFD3C2', '#CFEBE4', '#F6E0F2'][r() * 4 | 0], a = ['#E2583E', '#2F9BE0', '#7D6BFF', '#3FA66B'][r() * 4 | 0], lampu = T.malam ? '#FFE27A' : '#9BDCF5';
      return [B(new THREE.BoxGeometry(3.4, 2.3, 2.8), d, [0, 1.15, 0]), B(new THREE.CylinderGeometry(.001, 2.75, 1.7, 4).rotateY(PI / 4), a, [0, 3.1, 0], undefined, [1.05, 1, .9]), B(new THREE.BoxGeometry(.75, 1.4, .1), '#9C6335', [0, .7, 1.42]), B(new THREE.BoxGeometry(.4, 1, .4), '#C1614B', [.9, 3.2, 0]),
        ...[-1, 1].flatMap(s => [B(new THREE.BoxGeometry(.8, .8, .08), '#ffffff', [s * 1.1, 1.35, 1.41]), B(new THREE.BoxGeometry(.62, .62, .1), lampu, [s * 1.1, 1.35, 1.42])])];
    },
    gubuk: () => [...[[-1, -.8], [1, -.8], [-1, .8], [1, .8]].map(([x, z]) => B(K.tabung(.09, .1, 2.2, 7), '#8a5a30', [x, 1.1, z])), B(new THREE.BoxGeometry(2.5, .16, 2.1), '#c58448', [0, .8, 0]), B(new THREE.CylinderGeometry(.1, 2.3, 1.2, 4, 3).rotateY(PI / 4), (x, y) => Math.sin(y * 14) > 0 ? '#E0B35A' : '#C9963F', [0, 2.7, 0], undefined, [1, 1, .85])],
    payung: () => [B(K.tabung(.06, .06, 2.6, 7), '#ffffff', [0, 1.3, 0]), ...Array.from({ length: 8 }, (_, i) => B(new THREE.SphereGeometry(1.7, 4, 5, i * PI / 4, PI / 4, 0, 1.2), i % 2 ? '#ffffff' : '#F2553D', [0, 1.35, 0], undefined, [1, .75, 1])), B(new THREE.BoxGeometry(.9, .06, 2), '#2F9BE0', [1.5, .05, .4], [0, .2, 0])],
    bungaBesar: (T, r) => { const w = T.bunga[r() * T.bunga.length | 0]; return [B(K.tabung(.08, .11, 2.4, 7), '#3c8f3f', [0, 1.2, 0]), bulat('#4CB85C', .5, [.45, .9, 0], [1, .16, .5]), ...Array.from({ length: 7 }, (_, i) => bulat(w, .42, [Math.sin(i * .898) * .62, 2.6 + Math.cos(i * .898) * .62, 0], [.8, .8, .35], 10)), bulat('#FFC629', .42, [0, 2.6, .1], [1, 1, .5], 12)]; },
    mercu: () => [...[0, 1, 2, 3, 4].map(i => B(K.tabung(.86 - i * .11, .97 - i * .11, 1.1, 18), i % 2 ? '#ffffff' : '#F2553D', [0, .55 + i * 1.1, 0])), B(K.tabung(.75, .75, .16, 18), '#3B4252', [0, 5.55, 0]), B(K.tabung(.38, .38, .7, 14), '#FFF1A8', [0, 5.95, 0]), B(new THREE.ConeGeometry(.66, .6, 18), '#F2553D', [0, 6.55, 0]), B(new THREE.BoxGeometry(.5, .95, .1), '#9C6335', [0, .5, .93])],
    jamur: T => [B(K.tabung(.3, .42, 1.1, 12), '#fff0d2', [0, .55, 0]), B(new THREE.SphereGeometry(1.1, 18, 8, 0, 6.3, 0, 1.6), T.daun[1] === '#8a63d6' ? '#58C9B9' : '#F2553D', [0, .9, 0], undefined, [1, .7, 1]), ...[[0, 1.65, 0], [.6, 1.42, .4], [-.55, 1.45, .4], [.1, 1.4, -.7]].map(p => bulat('#fff', .19, p, [1, .5, 1], 8))],
    lampu: T => [B(K.tabung(.07, .12, 3.2, 8), '#3B4252', [0, 1.6, 0]), bulat(T.malam ? '#FFF1A8' : '#FFF6E0', .36, [0, 3.4, 0]), B(new THREE.ConeGeometry(.42, .3, 10), '#3B4252', [0, 3.8, 0])],
    manusiaSalju: () => [bulat('#fff', .95, [0, .8, 0]), bulat('#fff', .68, [0, 2, 0]), bulat('#fff', .48, [0, 2.95, 0]), B(new THREE.ConeGeometry(.09, .5, 8), '#FF8A2B', [0, 2.95, .65], [PI / 2, 0, 0]), B(K.tabung(.36, .36, .5, 12), '#3B4252', [0, 3.6, 0]), B(K.tabung(.55, .55, .07, 12), '#3B4252', [0, 3.36, 0]), B(new THREE.TorusGeometry(.46, .13, 7, 16), '#F2553D', [0, 2.52, 0], [PI / 2, 0, 0]), ...[-.17, .17].map(x => bulat('#2B1A1A', .06, [x, 3.08, .43], undefined, 6))],
    permen: (T, r) => { const w = ['#F2553D', '#2F9BE0', '#FFC629', '#7D6BFF'][r() * 4 | 0]; return [B(K.tabung(.1, .1, 2.6, 8), '#ffffff', [0, 1.3, 0]), B(new THREE.CylinderGeometry(1.1, 1.1, .4, 26, 1).rotateX(PI / 2), (x, y) => Math.sin(Math.atan2(y, x) * 5 + Math.hypot(x, y) * 4) > 0 ? w : '#ffffff', [0, 3.3, 0]), ...[]]; }
  };

  // Pulau kecil: gundukan pasir dengan rumput di atasnya, dan buih di tepinya
  const gundukan = (T, x, z, r, f, tinggi = 1) => {
    const profil = [[1.32, -.5], [1.1, .02], [.98, .2], [.86, .34], [.78, .6], [.55, .82], [0, .95]].map(([a, y]) => new THREE.Vector2(a * r, y * tinggi)), g = new THREE.LatheGeometry(profil, 30), a = g.attributes.position;
    const tepi = s => 1 + .08 * Math.sin(3 * s + f) + .05 * Math.sin(5 * s + 2 * f);
    for (let i = 0; i < a.count; i++) { const k = tepi(Math.atan2(a.getZ(i), a.getX(i))); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); }
    g.computeVertexNormals();
    const buih = new THREE.RingGeometry(r * 1.02, r * 1.24, 34, 1).rotateX(-PI / 2), b = buih.attributes.position;
    for (let i = 0; i < b.count; i++) { const k = tepi(Math.atan2(b.getZ(i), b.getX(i))); b.setX(i, b.getX(i) * k); b.setZ(i, b.getZ(i) * k); }
    const [p, q] = T.rumput.map(w => new THREE.Color(w));
    return [B(g, (u, y, w) => y > .5 * tinggi ? p.clone().lerp(q, .5 + .5 * Math.sin(u * 1.3 + w)) : T.pasir, [x, 0, z]), B(buih, new THREE.Color(T.laut[0]).lerp(new THREE.Color('#ffffff'), .7), [x, .1, z])];
  };
  const bungaKecil = (w, x, y, z, s) => letak([B(K.tabung(.025, .03, .4, 4), '#3c8f3f', [0, .2, 0]), ...[0, 1, 2, 3, 4].map(k => B(new THREE.SphereGeometry(.12, 5, 3), w, [Math.cos(k * 1.257) * .15, .42, Math.sin(k * 1.257) * .15], undefined, [1, .5, 1])), B(new THREE.SphereGeometry(.09, 5, 4), '#ffc629', [0, .45, 0])], x, y, z, 0, s);
  // Isi satu potongan laut untuk satu sisi; s = -1 kiri, 1 kanan
  const buatHiasan = (T, r, s) => {
    const b = [];
    for (let i = 0; i < 3; i++) {
      const jauhnya = 13 + r() * 5 + (i % 2) * 13, R = 3.2 + r() * 2.2 + (i % 2) * 1.5, x = s * jauhnya, z = -(i + .2 + r() * .6) / 3 * PANJANG;
      b.push(...gundukan(T, x, z, R, r() * 6));
      const n = 2 + (R > 4.4 ? 1 : 0), awal = r() * 6.28;
      for (let k = 0; k < n; k++) { const nama = T.isi[r() * T.isi.length | 0], a = awal + k * 6.283 / n, bangunan = ['rumah', 'gubuk', 'mercu'].includes(nama); b.push(...letak(ISI[nama](T, r), x + Math.cos(a) * R * .42, .72, z + Math.sin(a) * R * .42, bangunan ? -s * 1.1 : r() * 6.28, .72 + r() * .35)); }
      for (let k = 0; k < 6; k++) { const a = r() * 6.283, q = R * (.2 + r() * .45); b.push(...bungaKecil(T.bunga[r() * T.bunga.length | 0], x + Math.cos(a) * q, .62, z + Math.sin(a) * q, .9 + r() * .6)); }
    }
    for (let i = 0; i < 3; i++) { // batu, bongkahan es, atau teratai di dekat jalur perahu
      const x = s * (8 + r() * 4), z = -(i + r() * .8) / 3 * PANJANG, u = .7 + r() * .7;
      if (T.teratai || r() < .25) b.push(...[0, 1, 2].flatMap(k => { const px = x + Math.cos(k * 2.1) * .9 * u, pz = z + Math.sin(k * 2.1) * .9 * u; return [B(new THREE.CylinderGeometry(.62 * u, .6 * u, .07, 16, 1, false, .3, 5.7), k % 2 ? '#4CB85C' : '#5DC76B', [px, .12, pz], [0, k * 2, 0]), ...(k ? [] : [0, 1, 2, 3, 4, 5].map(m => bulat(m % 2 ? '#FFB3CF' : '#FF8FB9', .2, [px + Math.cos(m * 1.047) * .2, .34, pz + Math.sin(m * 1.047) * .2], [.8, 1.2, .8], 8))), ...(k ? [] : [bulat('#FFC629', .13, [px, .4, pz], undefined, 8)])]; }));
      else b.push(B(new THREE.IcosahedronGeometry(.8, 1), T.batu, [x, .15, z], [r(), r() * 6, 0], [u * 1.2, u * (T.es ? 1.4 : .8), u]), B(new THREE.IcosahedronGeometry(.5, 1), T.batu, [x + u, .05, z + .4], [r(), r() * 6, 0], [u, u * .7, u]), B(new THREE.RingGeometry(1.05 * u, 1.4 * u, 18, 1).rotateX(-PI / 2), new THREE.Color(T.laut[0]).lerp(new THREE.Color('#fff'), .7), [x + .2, .09, z + .1], undefined, [1.3, 1, 1]));
    }
    return b;
  };

  // ---------- Air: bergelombang, berkilau, dan melengkung di kejauhan ----------
  const uAir = { dangkal: { value: new THREE.Color() }, dalam: { value: new THREE.Color() } };
  // Tinggi ombak; rumus yang sama dipakai di shader air di bawah
  K.ombak = (x, z, t) => .09 * Math.sin(x * .45 + t * 1.1) + .09 * Math.sin(z * .5 - t * 1.4);
  let air;
  const buatAir = adegan => {
    const g = new THREE.PlaneGeometry(230, 190, K.hemat ? 70 : 110, K.hemat ? 80 : 120).rotateX(-PI / 2).translate(0, 0, -72);
    air = new THREE.Mesh(g, new THREE.ShaderMaterial({
      fog: true, defines: K.hemat ? { HEMAT: 1 } : {}, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uWaktu: K.waktu, uLekuk: K.lekuk, ...uAir },
      vertexShader: `varying vec3 vW; varying float vH, vJ; uniform float uWaktu; uniform vec2 uLekuk;
        #include <fog_pars_vertex>
        void main(){ vec4 w = modelMatrix * vec4(position, 1.); float t = uWaktu; vH = .09 * sin(w.x * .45 + t * 1.1) + .09 * sin(w.z * .5 - t * 1.4); w.y += vH; vW = w.xyz;
          vec4 mvPosition = viewMatrix * w; float jauh = max(0., -mvPosition.z - 12.); vJ = jauh;
          mvPosition.xyz += jauh * jauh * (uLekuk.x * vec3(1., 0., 0.) + uLekuk.y * (viewMatrix * vec4(0., 1., 0., 0.)).xyz); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `varying vec3 vW; varying float vH, vJ; uniform float uWaktu; uniform vec3 dangkal, dalam;
        #include <common>
        #include <fog_pars_fragment>
        float h(vec2 p){ p = mod(p, 289.); return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        void main(){
          vec2 p = vW.xz; float t = uWaktu, r1 = n(p*.5 + vec2(t*.3, t*.2)), r2 = n(p*1. - vec2(t*.28, -t*.24));
          vec3 c = mix(dangkal, dalam, clamp(.42 + .35 * n(p * .06) + (r1 - .5) * .28 - vH * .9, 0., 1.));
          c = mix(c, vec3(1.), .4 * smoothstep(60., 8., vJ) * smoothstep(.8, 1., 1. - abs(r1 - r2) * 3.4));
          #ifndef HEMAT
          c += .6 * smoothstep(45., 5., vJ) * smoothstep(.9, .97, n(p*2.6 + t*.5) * (.55 + .5*r2));
          #endif
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`
    }));
    air.frustumCulled = false; adegan.add(air);
  };

  // ---------- Langit, gunung, awan ----------
  const uL = { bawah: { value: new THREE.Color() }, atas: { value: new THREE.Color() }, hangat: { value: new THREE.Color() }, malam: { value: 0 }, pelangi: { value: 0 } };
  let jauh, gunung, camar, lumba, potongan = [], ragam = [];
  K.buatDunia = adegan => {
    adegan.fog = new THREE.Fog('#c9edec', 45, 118); buatAir(adegan);
    jauh = K.jauh = new THREE.Group(); adegan.add(jauh);
    const langit = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: uL,
      vertexShader: 'varying vec3 vA; void main(){ vA = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 vA; uniform vec3 bawah, atas, hangat; uniform float malam, pelangi;
        void main(){
          vec3 a = normalize(vA); float y = a.y; vec3 c = mix(bawah, atas, smoothstep(-.02,.45,y));
          c = mix(c, hangat, .55 * smoothstep(-.02,.06,y) * smoothstep(.24,.08,y));
          if (malam > .5) { vec2 q = vec2(atan(a.x, -a.z) * 26., y * 34.), sel = floor(q); float h = fract(sin(dot(sel, vec2(127.1, 311.7))) * 43758.5453);
            c += step(.72, h) * smoothstep(.13, .03, length(fract(q) - vec2(.3 + h * .4, .5))) * smoothstep(.02, .2, y); }
          if (pelangi > .5 && a.z < 0.) { float r = length(vec2(a.x, y + .12) / -a.z), t = (r - .5) / .13;
            if (t > 0. && t < 1.) c = mix(c, clamp(abs(fract((1. - t) * .8 + vec3(0., .6667, .3333)) * 6. - 3.) - 1., 0., 1.) * .8 + .2, .55 * smoothstep(0., .15, t) * smoothstep(1., .85, t)); }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`
    }));
    langit.renderOrder = 1; jauh.add(langit);
    K.hemi = new THREE.HemisphereLight(); adegan.add(K.hemi);
    const m = K.matahari = new THREE.DirectionalLight('#fff', 3); m.castShadow = true; m.shadow.mapSize.setScalar(K.hemat ? 1024 : 2048);
    Object.assign(m.shadow.camera, { left: -17, right: 17, top: 19, bottom: -19, near: 1, far: 70 }); m.shadow.bias = -.0006; m.shadow.normalBias = .04; m.shadow.radius = 4;
    adegan.add(m, m.target);

    // Gunung di kejauhan, puncaknya lebih terang
    const profil = [[.1, 1], [.16, .99], [.3, .72], [.52, .42], [.78, .18], [1, 0], [1.3, -.4], [2.2, -2.2]].map(([x, y]) => new THREE.Vector2(x, y));
    gunung = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
    gunung.userData.rakit = ([a, b]) => K.gabung([[-95, 46, 40], [-38, 40, 27], [30, 48, 37], [88, 42, 30], [140, 50, 34], [-150, 50, 32], [0, 60, 18]].map(([x, l, t]) => B(new THREE.LatheGeometry(profil, 26), (p, y, z) => new THREE.Color(a).lerp(new THREE.Color(b), K.halus(.62 + .06 * Math.sin(Math.atan2(z, p) * 7), .74, y) * .9 + .1 * (1 - y)), [x, -9, -135 + Math.abs(x) * .3], undefined, [l, t, l * .6])));
    jauh.add(gunung);
    const gumpal = [[0, 0, 0, 1.5], [1.6, -.2, .2, 1.1], [-1.5, -.25, 0, 1.15], [.5, .7, -.2, 1.1], [2.6, -.5, 0, .7], [-2.6, -.5, .1, .7]], r = benih(5);
    K.awan = K.banyak(K.gabung(gumpal.map(([x, y, z, q]) => B(K.bola(q, 14), '#fff', [x, y, z], undefined, [1, .75, 1]))), K.bahanDasar({ vertexColors: true, roughness: 1, emissive: '#cfe6ee', emissiveIntensity: .5, fog: false }),
      Array.from({ length: 15 }, (_, i) => [-105 + i * 15 + r() * 8, 20 + r() * 26, -85 - r() * 30, 0, 1.8 + r() * 2]), jauh, false);

    // Burung camar dan lumba-lumba
    const sayap = K.gabung([B(new THREE.SphereGeometry(1, 12, 6), x => x > .85 ? '#7d8a9c' : '#ffffff', [.55, 0, 0], undefined, [.6, .05, .2])]), badan = K.gabung([bulat('#ffffff', .17, [0, 0, 0], [1, .9, 2.4]), bulat('#ffffff', .15, [0, .1, .4]), B(new THREE.ConeGeometry(.05, .2, 8), '#FFB02E', [0, .08, .62], [PI / 2, 0, 0])]);
    const putih = K.bahanLengkung(K.bahanDasar({ vertexColors: true, roughness: .8, emissive: '#ffffff', emissiveIntensity: .3, side: THREE.DoubleSide }));
    camar = Array.from({ length: 5 }, (_, i) => { const g = new THREE.Group(), a = new THREE.Mesh(sayap, putih), c = new THREE.Group(); c.add(new THREE.Mesh(sayap, putih)); c.scale.x = -1; g.add(a, c, new THREE.Mesh(badan, putih)); g.scale.setScalar(1.3); adegan.add(g); return { g, a, c, f: i * 1.9 }; });
    const biru = (x, y) => y < -.12 ? '#EAF4FA' : '#5E9BD1', geoL = K.gabung([B(K.bola(1, 20), biru, [0, 0, 0], undefined, [.42, .42, 1.25]), bulat('#5E9BD1', .2, [0, -.06, 1.25], [1, .7, 1.7]), B(new THREE.ConeGeometry(.24, .6, 10), '#4F88BD', [0, .5, -.15], [-.5, 0, 0], [.35, 1, 1]), ...[-1, 1].flatMap(s => [bulat('#4F88BD', .3, [s * .28, .05, -1.4], [1.1, .16, .7]), bulat('#4F88BD', .3, [s * .45, -.2, .35], [1.1, .16, .6]), bulat('#2B1A1A', .06, [s * .36, .08, .8], undefined, 8)])]);
    lumba = [0, 1].map(i => { const m = new THREE.Mesh(geoL, K.bahanUmum); m.castShadow = true; adegan.add(m); return { m, f: i * .22, x: 0, z: 0, u: 1 }; });
  };

  // Menyiapkan tema untuk satu level
  let kunci = -1;
  K.pasangTema = (adegan, dunia) => {
    const T = K.tema = K.TEMA[dunia];
    if (kunci === dunia) return;
    kunci = dunia;
    uL.bawah.value.set(T.langit[0]); uL.atas.value.set(T.langit[1]); uL.hangat.value.set(T.hangat); uL.malam.value = T.malam ? 1 : 0; uL.pelangi.value = T.pelangi ? 1 : 0;
    uAir.dangkal.value.set(T.laut[0]); uAir.dalam.value.set(T.laut[1]);
    adegan.fog.color.set(T.langit[0]); K.matahari.color.set(T.matahari[0]); K.matahari.intensity = T.matahari[1];
    K.hemi.color.set(T.hemi[0]); K.hemi.groundColor.set(T.hemi[1]); K.hemi.intensity = T.hemi[2];
    K.awan.material.color.set(T.awan); K.awan.material.emissive.set(T.awan).multiply(new THREE.Color('#cfe6ee'));
    gunung.geometry.dispose(); gunung.geometry = gunung.userData.rakit(T.gunung);
    ragam.forEach(g => g.dispose()); const r = benih(dunia * 31 + 7);
    ragam = Array.from({ length: RAGAM * 2 }, (_, i) => K.gabung(buatHiasan(T, r, i % 2 ? 1 : -1)));
    if (!potongan.length) for (let i = 0; i < TAMPIL; i++) potongan.push({ sisi: [-1, 1].map(() => { const m = new THREE.Mesh(ragam[0], K.bahanDua); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; adegan.add(m); return m; }) });
    potongan.forEach(p => { p.no = null; });
    // Pulau tujuan ikut warna tema
    tujuan.geometry?.dispose(); const d = [...gundukan(T, 0, 0, 7.4, 1.3, 1.25), B(new THREE.CylinderGeometry(2.1, 2.4, 1.1, 28).scale(1, 1, 1.5), '#ffffff', [-1.6, 1.4, 0]), B(new THREE.CylinderGeometry(1.95, 1.95, .2, 28).scale(1, 1, 1.52), '#58C9B9', [-1.6, 1.98, 0])];
    const isi = ISI[T.isi[0]], lain = ISI[T.isi[1]];
    [[isi, 2.6, -5.2, 1.05], [lain, 3.6, 4.8, .95], [isi, 4.6, 0, 1.1], [lain, 3.9, -2.6, .85]].forEach(([f, x, z, s]) => d.push(...letak(f(T, r), x, .8, z, -1.4, s)));
    for (let i = 0; i < 14; i++) { const a = 1.2 + r() * 3.9, q = 3.6 + r() * 1.7; d.push(...bungaKecil(T.bunga[i % T.bunga.length], Math.cos(a) * q, .8, Math.sin(a) * q * 1.05, 1.1)); }
    // dermaga kecil ke arah perahu
    for (let i = 0; i < 7; i++) d.push(B(new THREE.BoxGeometry(.5, .12, 2.2), i % 2 ? '#d79a5b' : '#c58448', [-6.1 - i * .4, .62, -6.1]));
    [[-6.2, -7], [-6.2, -5.2], [-8.6, -7], [-8.6, -5.2]].forEach(([x, z]) => d.push(B(K.tabung(.12, .12, 1.7, 8), '#9c6335', [x, .3, z]), bulat('#FFC629', .16, [x, 1.2, z], undefined, 8)));
    tujuan.geometry = K.gabung(d);
  };
  const tujuan = new THREE.Mesh(); tujuan.castShadow = tujuan.receiveShadow = true; tujuan.frustumCulled = false; tujuan.material = K.bahanDua;
  K.buatPulauTujuan = () => { const g = new THREE.Group(); g.add(tujuan); return g; };

  // Potongan laut yang sudah lewat dipindah ke depan. `kosong`: rentang z yang dilapangkan untuk pulau tujuan.
  // `belakang`: seberapa jauh air digeser supaya tetap penuh saat kamera tidak menghadap ke depan.
  K.gerakDunia = (z, t, dt, x, kosong, belakang = 0) => {
    const awal = Math.floor(-z / PANJANG) - 1;
    potongan.forEach((p, i) => {
      const no = awal + ((i - awal) % TAMPIL + TAMPIL) % TAMPIL, baru = p.no !== no, atas = -no * PANJANG;
      const ke = kosong && atas > kosong[0] && atas - PANJANG < kosong[1] ? 1 : 0;
      p.no = no; p.geser = baru ? ke : p.geser + (ke - p.geser) * (1 - Math.exp(-dt * 2.5));
      p.sisi.forEach((m, k) => { m.position.set((k ? 13 : innerWidth < innerHeight ? -38 : -16) * p.geser, 0, atas); if (baru) m.geometry = ragam[((no * 7 + (no >> 2)) % RAGAM + RAGAM) % RAGAM * 2 + k]; });
    });
    air.position.set(0, 0, Math.round(z / 2) * 2 + belakang);
    K.awan.position.x = Math.sin(t * .02) * 14;
    camar.forEach(({ g, a, c, f }) => { const q = t * .28 + f, s = Math.sin(t * 6 + f) * .45 * (Math.sin(t * .8 + f) > -.2 ? 1 : .2); g.position.set(x + Math.cos(q) * 13, 7.5 + Math.sin(t * .7 + f) * 1.1, z - 27 + Math.sin(q) * 9); g.rotation.y = -q; a.rotation.z = s; c.rotation.z = s; });
    for (const l of lumba) {
      if (l.u >= 1) { l.jeda = (l.jeda ?? 3 + l.f * 3) - dt; l.m.visible = false; if (l.jeda < 0) { l.jeda = 5; l.u = -l.f; l.x = (Math.floor(t / 7) % 2 ? -1 : 1) * (7.2 + l.f * 6); l.z = z - 30; } continue; }
      l.u += dt * .62; const u = l.u; l.m.visible = u > 0; l.m.position.set(l.x, -1 + Math.sin(Math.max(0, u) * PI) * 3.2, l.z - u * 6); l.m.rotation.set(-Math.cos(u * PI) * 1.05, PI, 0, 'YXZ');
    }
  };
})();
