// Pemandangan: langit, gunung, tanah lapang, dan warung. Satu tema untuk tiap 10 level.
// Pembeli berdiri di depan warung (z < 0) dan menghadap ke meja; pemain melihat dari dalam warung (z > 0).
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI;
  const siang = {
    rumput: ['#7CCB58', '#5DB54C'], daun: ['#9be05a', '#2f8f47'], langit: ['#cdeff0', '#58b4e8'], hangat: '#FFEFD5', gunung: ['#7fb7c9', '#a9d5da'], awan: '#ffffff',
    matahari: ['#ffe6bb', 3], hemi: ['#d4f1ff', '#b9a06a', 1.55], bunga: ['#ffffff', '#FF6FA3', '#FFC629', '#c9a2ff'], isi: ['pohon'], batu: '#a9b3b0', pasir: '#EBCB93'
  };
  // `isi`: tanaman dan bangunan yang muncul di tema itu. `tenda`: warna atap warung
  K.TEMA = [
    { nama: 'Warung Kampung', tenda: '#F2553D', ...siang, isi: ['palem', 'pohon', 'gubuk'] },
    { nama: 'Warung Pantai', tenda: '#2F9BE0', ...siang, isi: ['palem', 'palem', 'payung'], rumput: ['#F5D99A', '#9CCB60'], langit: ['#c9f0f2', '#4fb4ea'] },
    { nama: 'Taman Bunga', tenda: '#E8609A', ...siang, isi: ['pohon', 'bungaBesar', 'gubuk'], rumput: ['#A5D64C', '#7DBB3C'], daun: ['#ffc4d8', '#ef7fae'], langit: ['#e4f3dc', '#78c8ea'] },
    { nama: 'Hutan Pinus', tenda: '#2F9A5B', ...siang, isi: ['cemara', 'cemara', 'pohon', 'jamur'], rumput: ['#4FB26B', '#36935A'], daun: ['#57c078', '#1d6b4d'], langit: ['#cdeedd', '#4fae9f'], gunung: ['#4d9c8c', '#8ccbb8'] },
    { nama: 'Pasar Kota', tenda: '#F0A500', ...siang, isi: ['rumah', 'rumah', 'mercu', 'palem'], rumput: ['#93CF63', '#79BC58'], langit: ['#d9efff', '#62a9ee'], gunung: ['#8fb0d8', '#bcd4ec'] },
    { nama: 'Kebun Senja', tenda: '#B8602E', ...siang, isi: ['pohon', 'palem', 'gubuk'], rumput: ['#C2BC50', '#9AA544'], daun: ['#f0b24a', '#b8602e'], langit: ['#ffd2ad', '#8b78c4'], hangat: '#ffb27d', awan: '#ffe3d6', gunung: ['#a5709a', '#e3a596'], matahari: ['#ffb070', 3.1], hemi: ['#ffdcc8', '#a8705a', 1.55] },
    { nama: 'Pasar Malam', tenda: '#7D6BFF', ...siang, malam: true, isi: ['rumah', 'mercu', 'cemara', 'lampu'], rumput: ['#4C9A7C', '#357A6C'], daun: ['#5fb08c', '#235a5c'], pasir: '#c9bb9c', langit: ['#6d8fc7', '#1d2a63'], hangat: '#a98fd0', awan: '#8fa3d6', gunung: ['#33477f', '#5570ab'], matahari: ['#c3d4ff', 2.2], hemi: ['#9db7ff', '#4a5a78', 1.6], batu: '#7f8fae' },
    { nama: 'Bukit Salju', tenda: '#4A9CC9', ...siang, isi: ['cemara', 'cemara', 'manusiaSalju', 'rumah'], rumput: ['#F4FAFF', '#D5E8F5'], daun: ['#ffffff', '#5fa59b'], pasir: '#dcebf5', langit: ['#e3f3fb', '#7fb9e6'], gunung: ['#b9d5ea', '#ffffff'], matahari: ['#fff2dc', 2.5], hemi: ['#e4f3ff', '#9db4c8', 1.4], bunga: ['#ffffff', '#b9e4ff'], batu: '#e6f6ff' },
    { nama: 'Negeri Permen', tenda: '#8A63D6', ...siang, isi: ['permen', 'permen', 'pohon', 'jamur'], rumput: ['#FFB3CF', '#F690B9'], daun: ['#c9a7ff', '#8a63d6'], pasir: '#fff1cf', langit: ['#ffe3f0', '#94b8ff'], hangat: '#fff0c9', gunung: ['#e79ac8', '#ffd9ea'], batu: '#ffd0e4' },
    { nama: 'Pasar Pelangi', tenda: '#3FA66B', ...siang, pelangi: true, isi: ['pohon', 'bungaBesar', 'rumah', 'palem'], rumput: ['#8BD65A', '#4FC08A'], daun: ['#ffd45a', '#f0708a'], langit: ['#ffe9d2', '#8f9cf5'], hangat: '#ffd0e0', gunung: ['#8f86dd', '#d9b6e8'] }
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

  const bungaKecil = (w, x, y, z, s) => letak([B(K.tabung(.025, .03, .4, 4), '#3c8f3f', [0, .2, 0]), ...[0, 1, 2, 3, 4].map(k => B(new THREE.SphereGeometry(.12, 5, 3), w, [Math.cos(k * 1.257) * .15, .42, Math.sin(k * 1.257) * .15], undefined, [1, .5, 1])), B(new THREE.SphereGeometry(.09, 5, 4), '#ffc629', [0, .45, 0])], x, y, z, 0, s);

  // ---------- Warung ----------
  K.MEJA = 1.7; // tinggi permukaan meja
  const papanNama = () => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d');
    x.fillStyle = '#FFF6E0'; x.fillRect(0, 0, 1024, 200); x.fillStyle = '#12404A'; x.font = '900 132px Grandstander, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Warung Kancil', 512, 112);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  // `atas` hanya terlihat di layar judul; saat bermain kamera ada di dalam warung
  const buatWarung = T => {
    let b = []; const kayu = (w, h, d, x, y, z, warna = '#C58448', putar) => b.push(B(K.kotak(w, h, d, .05), warna, [x, y, z], putar));
    kayu(11.4, .22, 3.7, 0, K.MEJA - .11, 1.35, '#E0A468'); // meja
    for (let i = 0; i < 15; i++) kayu(.74, 1.4, .14, -5.25 + i * .75, .8, -.35, i % 2 ? '#C58448' : '#D79A5B');
    for (const x of [-5.6, 5.6]) kayu(.26, 5.6, .26, x, 2.8, -.6, '#9C6335');
    for (let i = 0; i < 9; i++) kayu(1.3, .12, 7.6, -5.2 + i * 1.3, .05, 3.2, i % 2 ? '#B97B45' : '#C58448'); // lantai
    kayu(3, .8, 1.5, 0, .4, -2.1, '#D79A5B'); // bangku pembeli
    const depan = b, N = 14, L = 12.6 / N; b = [];
    // Rak di belakang penjual
    for (const x of [-5.6, 5.6]) kayu(.26, 5.6, .26, x, 2.8, 6.6, '#9C6335');
    for (const y of [.9, 2.3, 3.7]) kayu(10.4, .16, 1.1, 0, y, 6.4, '#D79A5B');
    kayu(10.6, 4.4, .12, 0, 2.4, 7, '#F0C48A');
    // Atap kain bergaris dengan tepi bergelombang
    for (let i = 0; i < N; i++) {
      const w = i % 2 ? '#FFF6E0' : T.tenda, x = -6.3 + L * (i + .5);
      b.push(B(new THREE.BoxGeometry(L, .1, 9.4), w, [x, 6.15, 3], [-.09, 0, 0])); depan.push(B(new THREE.CylinderGeometry(L / 2, L / 2, .1, 16, 1, false, PI / 2, PI).rotateX(PI / 2).rotateZ(PI), w, [x, 5.42, -1.68]), B(new THREE.BoxGeometry(L, .34, .1), w, [x, 5.58, -1.68]));
    }
    // Lampion di kedua tiang
    for (const x of [-5.6, 5.6]) depan.push(bulat(T.malam ? '#FFE27A' : T.tenda, .34, [x, 4.4, -1.1], [1, .9, 1]), B(K.tabung(.13, .13, .1, 12), '#FFC629', [x, 4.72, -1.1]), B(K.tabung(.13, .13, .1, 12), '#FFC629', [x, 4.08, -1.1]), B(K.tabung(.02, .02, .8, 5), '#6E4A2C', [x, 5.1, -1.1]));
    return [depan, b];
  };

  const uL = { bawah: { value: new THREE.Color() }, atas: { value: new THREE.Color() }, hangat: { value: new THREE.Color() }, malam: { value: 0 }, pelangi: { value: 0 } };
  let jauh, gunung, tanah, warung, sisiDepan, sisiBelakang, atap;
  K.buatDunia = adegan => {
    adegan.fog = new THREE.Fog('#c9edec', 40, 110); jauh = K.jauh = new THREE.Group(); adegan.add(jauh);
    const langit = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: uL,
      vertexShader: 'varying vec3 vA; void main(){ vA = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 vA; uniform vec3 bawah, atas, hangat; uniform float malam, pelangi;
        void main(){
          vec3 a = normalize(vA); float y = a.y; vec3 c = mix(bawah, atas, smoothstep(-.02,.45,y));
          c = mix(c, hangat, .55 * smoothstep(-.02,.06,y) * smoothstep(.24,.08,y));
          if (malam > .5) { vec2 q = vec2(atan(a.x, abs(a.z)) * 26., y * 34.), sel = floor(q); float h = fract(sin(dot(sel, vec2(127.1, 311.7))) * 43758.5453);
            c += step(.72, h) * smoothstep(.13, .03, length(fract(q) - vec2(.3 + h * .4, .5))) * smoothstep(.02, .2, y); }
          if (pelangi > .5) { float r = length(vec2(a.x, y + .12) / abs(a.z)), t = (r - .5) / .13;
            if (t > 0. && t < 1.) c = mix(c, clamp(abs(fract((1. - t) * .8 + vec3(0., .6667, .3333)) * 6. - 3.) - 1., 0., 1.) * .8 + .2, .55 * smoothstep(0., .15, t) * smoothstep(1., .85, t)); }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`
    }));
    langit.renderOrder = 1; jauh.add(langit);
    K.hemi = new THREE.HemisphereLight(); adegan.add(K.hemi);
    const m = K.matahari = new THREE.DirectionalLight('#fff', 3); m.castShadow = true; m.shadow.mapSize.setScalar(K.hemat ? 1024 : 2048);
    Object.assign(m.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); m.shadow.bias = -.0006; m.shadow.normalBias = .04; m.shadow.radius = 4;
    adegan.add(m, m.target);

    // Gunung di kejauhan, puncaknya lebih terang
    const profil = [[.1, 1], [.16, .99], [.3, .72], [.52, .42], [.78, .18], [1, 0], [1.3, -.4], [2.2, -2.2]].map(([x, y]) => new THREE.Vector2(x, y));
    gunung = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
    gunung.userData.rakit = ([a, b]) => K.gabung([[-95, 46, 40], [-38, 40, 27], [30, 48, 37], [88, 42, 30], [140, 50, 34], [-150, 50, 32], [0, 60, 18]].map(([x, l, t]) => B(new THREE.LatheGeometry(profil, 26), (p, y, z) => new THREE.Color(a).lerp(new THREE.Color(b), K.halus(.62 + .06 * Math.sin(Math.atan2(z, p) * 7), .74, y) * .9 + .1 * (1 - y)), [x, -9, -135 + Math.abs(x) * .3], undefined, [l, t, l * .6])));
    jauh.add(gunung);
    const gumpal = [[0, 0, 0, 1.5], [1.6, -.2, .2, 1.1], [-1.5, -.25, 0, 1.15], [.5, .7, -.2, 1.1], [2.6, -.5, 0, .7], [-2.6, -.5, .1, .7]], r = benih(5);
    K.awan = K.banyak(K.gabung(gumpal.map(([x, y, z, q]) => B(K.bola(q, 14), '#fff', [x, y, z], undefined, [1, .75, 1]))), K.bahanDasar({ vertexColors: true, roughness: 1, emissive: '#cfe6ee', emissiveIntensity: .5, fog: false }),
      Array.from({ length: 15 }, (_, i) => [-105 + i * 15 + r() * 8, 20 + r() * 26, -85 - r() * 30, 0, 1.8 + r() * 2]), jauh, false);

    [tanah, warung, sisiDepan, sisiBelakang, atap] = [0, 1, 2, 3, 4].map(() => new THREE.Mesh(new THREE.BufferGeometry(), K.bahanDua));
    [tanah, warung, sisiDepan, sisiBelakang, atap].forEach(x => { x.receiveShadow = true; x.frustumCulled = false; adegan.add(x); });
    K.papan = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.05), K.bahanDasar({ roughness: .8 })); K.papan.position.set(0, 6.75, -1.62); K.papan.rotation.y = PI; adegan.add(K.papan);
    const bingkai = K.bingkaiPapan = new THREE.Mesh(K.gabung([B(K.kotak(5.7, 1.35, .16, .06), '#9C6335')]), K.bahanUmum); bingkai.position.set(0, 6.75, -1.52); adegan.add(bingkai); K.papanBaru();
  };
  K.papanBaru = () => { K.papan.material.map?.dispose(); K.papan.material.map = papanNama(); K.papan.material.needsUpdate = true; };

  // Menyiapkan tema untuk satu level
  let kunci = -1;
  K.pasangTema = (adegan, dunia) => {
    if (kunci === dunia) return; kunci = dunia;
    const T = K.tema = K.TEMA[dunia], r = benih(dunia * 31 + 7), b = [], depan = [], belakang = [];
    uL.bawah.value.set(T.langit[0]); uL.atas.value.set(T.langit[1]); uL.hangat.value.set(T.hangat); uL.malam.value = T.malam ? 1 : 0; uL.pelangi.value = T.pelangi ? 1 : 0;
    adegan.fog.color.set(T.langit[0]); K.matahari.color.set(T.matahari[0]); K.matahari.intensity = T.matahari[1];
    K.hemi.color.set(T.hemi[0]); K.hemi.groundColor.set(T.hemi[1]); K.hemi.intensity = T.hemi[2];
    K.awan.material.color.set(T.awan); K.awan.material.emissive.set(T.awan).multiply(new THREE.Color('#cfe6ee'));
    gunung.geometry.dispose(); gunung.geometry = gunung.userData.rakit(T.gunung);
    // Tanah: rumput berbukit di kejauhan, dan jalan setapak tempat pembeli mengantre
    const [p, q] = T.rumput.map(w => new THREE.Color(w)), g = new THREE.PlaneGeometry(170, 170, 85, 85).rotateX(-PI / 2), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), j = Math.hypot(x, z - 2); a.setY(i, K.halus(15, 50, j) * (2.6 + 1.6 * Math.sin(x * .13 + 1) + 1.5 * Math.cos(z * .15 + x * .05))); }
    g.computeVertexNormals(); const tinggi = (x, z) => K.halus(15, 50, Math.hypot(x, z - 2)) * (2.6 + 1.6 * Math.sin(x * .13 + 1) + 1.5 * Math.cos(z * .15 + x * .05));
    b.push(B(g, (x, y, z) => p.clone().lerp(q, .5 + .5 * Math.sin(x * .4) * Math.cos(z * .35))));
    b.push(B(new THREE.PlaneGeometry(60, 5, 60, 1).rotateX(-PI / 2), T.pasir, [0, .03, -3.4]), B(new THREE.CircleGeometry(8.4, 40).rotateX(-PI / 2), T.pasir, [0, .02, 1], undefined, [1.1, 1, 1]));
    // Hiasan di depan warung (terlihat saat bermain) dan di belakangnya (terlihat di layar judul)
    const pasang = (nama, x, z, s, ke) => ke.push(...letak(ISI[nama](T, r), x, tinggi(x, z) - .05, z, ['rumah', 'gubuk'].includes(nama) ? (z < 0 ? 0 : PI) + (r() - .5) * .6 : r() * 6.28, s));
    for (const sisi of [-1, 1]) for (let i = 0; i < 13; i++) { const x = -27 + i * 4.5 + (r() - .5) * 2, baris = i % 2; pasang(T.isi[(i + (sisi > 0)) % T.isi.length], x, sisi < 0 ? -15 - baris * 6 - r() * 2 : 13 + baris * 6 + r() * 2, 1 + r() * .4, sisi < 0 ? depan : belakang); }
    for (const x of [-15, -19, 15, 19]) for (const z of [-1, 6]) pasang(T.isi[r() * T.isi.length | 0], x, z + r() * 2, 1 + r() * .3, b);
    for (let i = 0; i < 60; i++) { const s = r() < .7 ? -1 : 1, x = (r() - .5) * 34, z = s < 0 ? -6.6 - r() * 6 : 11 + r() * 5; (s < 0 ? depan : belakang).push(...bungaKecil(T.bunga[r() * T.bunga.length | 0], x, tinggi(x, z), z, 1 + r() * .7)); }
    for (let i = 0; i < 9; i++) { const x = -26 + i * 6.5 + r() * 2, z = -6.5 - r() * 1.5; b.push(B(new THREE.IcosahedronGeometry(.5, 1), T.batu, [x, .15, z], [r(), r() * 6, 0], [1.3, .8, 1])); }
    tanah.geometry.dispose(); tanah.geometry = K.gabung(b);
    const [w, a2] = buatWarung(T);
    [[warung, w], [atap, a2], [sisiDepan, depan], [sisiBelakang, belakang]].forEach(([m, isi]) => { m.geometry.dispose(); m.geometry = K.gabung(isi); });
  };
  // Yang ada di balik kamera disembunyikan, supaya tidak menghalangi pandangan
  K.lihatDariDepan = ya => { sisiDepan.visible = !ya; [sisiBelakang, atap, K.papan, K.bingkaiPapan].forEach(m => { m.visible = ya; }); };
  // Cahaya selalu datang dari arah kamera, jadi wajah tokoh terang di layar mana pun
  K.arahCahaya = depan => { K.matahari.position.set(depan ? 7 : 6, 15, depan ? -9 : 9); };
  K.gerakDunia = t => { K.awan.position.x = Math.sin(t * .02) * 14; };
})();
