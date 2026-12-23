// Pemandangan tiap daerah. Kereta diam di tempat; petak tanah yang bergeser ke kiri dan berulang.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, { S, T, Q, N, G, limas, C } = K.A, P = 60, JUMLAH = 4; // P: panjang satu petak
  const siang = { rumput: ['#7CCB58', '#5DB54C'], daun: ['#9be05a', '#2f8f47'], langit: ['#cdeff0', '#58b4e8'], hangat: '#FFEFD5', gunung: ['#7fb7c9', '#a9d5da'], awan: '#ffffff', matahari: ['#ffe6bb', 3], hemi: ['#d4f1ff', '#b9a06a', 1.55], bunga: ['#ffffff', '#FF6FA3', '#FFC629', '#c9a2ff'], bukit: 1 };
  // isi: tanaman dan bangunan. air: [z awal, z akhir] sungai atau laut. sawah: bertingkat. Urutannya sama dengan Level.DAERAH
  K.TEMA = [
    { ...siang, isi: ['pohon', 'palem', 'pohon', 'semak'], rumah: 'gadang', rumput: ['#79C95A', '#4FA84C'], gunung: ['#4f9f8f', '#8fcbb6'], bukit: 1.7 },
    { ...siang, isi: ['pohon', 'semak', 'palem', 'rimba'], rumah: 'sesat', rumput: ['#B4CF5C', '#8DBB4C'], langit: ['#d9f1ea', '#62bde0'] },
    { ...siang, isi: ['cemara', 'teh', 'teh', 'pohon'], rumah: 'julang', rumput: ['#5FBF5E', '#3E9E52'], daun: ['#6fcb74', '#23774c'], langit: ['#d8efe6', '#6cc0dc'], gunung: ['#4d8fa8', '#93c9cf'], bukit: 2 },
    { ...siang, isi: ['pohon', 'palem', 'stupa', 'semak'], rumah: 'joglo', sawah: true, rumput: ['#A8D64F', '#74BC45'], langit: ['#ffeccb', '#74bde8'], hangat: '#FFD9A0', gunung: ['#6f8fc0', '#b7c9e6'] },
    { ...siang, isi: ['rimba', 'rimba', 'palem', 'semak'], rumah: 'lamin', air: [-15, -27], rumput: ['#4FB26B', '#2F8F56'], daun: ['#62c46f', '#176046'], langit: ['#cdeee0', '#4fb0b4'], gunung: ['#3f8f80', '#80c2ae'] },
    { ...siang, isi: ['palem', 'meru', 'pohon', 'penjor'], rumah: 'bentar', sawah: true, rumput: ['#9ADB56', '#5CBB4E'], langit: ['#d6f2f4', '#46aee9'], gunung: ['#5b86bd', '#a9c6e4'] },
    { ...siang, isi: ['lontar', 'semak', 'lontar', 'batu'], rumah: 'niang', rumput: ['#E3C25C', '#C9A046'], daun: ['#c9cf62', '#7f9443'], langit: ['#ffd9b4', '#7fa6dc'], hangat: '#ffbd85', gunung: ['#b0704f', '#e0a878'], awan: '#ffe9da', matahari: ['#ffddb4', 3], hemi: ['#ffe4cc', '#b0804f', 1.55], bukit: 2.2 },
    { ...siang, isi: ['karst', 'pohon', 'palem', 'karst'], rumah: 'tongkonan', rumput: ['#86CF5B', '#5DB352'], langit: ['#dcefff', '#5fa8ec'], gunung: ['#7f9bb0', '#b9cedb'], bukit: 1.3 },
    { ...siang, malam: true, isi: ['palem', 'rimba', 'lampu', 'palem'], rumah: 'walewangko', air: [-24, -120], rumput: ['#4C9A7C', '#357A6C'], daun: ['#5fb08c', '#235a5c'], langit: ['#6d8fc7', '#1d2a63'], hangat: '#a98fd0', awan: '#8fa3d6', gunung: ['#33477f', '#5570ab'], matahari: ['#cbd9ff', 2.5], hemi: ['#a9c0ff', '#56668a', 1.75], bukit: .5 },
    { ...siang, isi: ['cemara', 'rimba', 'cemara', 'semak'], rumah: 'honai', rumput: ['#6CC06A', '#3F9C5C'], daun: ['#57c078', '#1d6b4d'], langit: ['#e3f3fb', '#6fb2e6'], gunung: ['#5f88a8', '#ffffff'], bukit: 2.4 }
  ];

  const benih = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const letak = (bagian, x, y, z, putar = 0, s = 1) => { const m = new THREE.Matrix4().makeRotationY(putar).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z); return bagian.map(g => g.applyMatrix4(m)); };
  const ISI = {
    pohon: T0 => { const a = new THREE.Color(T0.daun[0]), b = new THREE.Color(T0.daun[1]); return [T('#96643b', .2, .34, 1.9, [0, .9, 0], undefined, 8), ...[[0, 2.9, 0, 1.25], [1, 2.4, .2, .85], [-.95, 2.45, .2, .9], [.1, 3.8, 0, .85]].map(([x, y, z, r]) => B(K.bola(r, 13), (p, q) => b.clone().lerp(a, q / r * .5 + .5), [x, y, z]))]; },
    rimba: T0 => { const a = new THREE.Color(T0.daun[0]), b = new THREE.Color(T0.daun[1]); return [T('#7d5a3c', .2, .42, 5, [0, 2.4, 0], undefined, 8), ...[[0, 5.4, 0, 1.9], [1.5, 4.9, .3, 1.2], [-1.5, 5, .2, 1.25]].map(([x, y, z, r]) => B(K.bola(r, 13), (p, q) => b.clone().lerp(a, q / r * .5 + .5), [x, y, z], undefined, [1, .55, 1]))]; },
    cemara: T0 => { const a = new THREE.Color(T0.daun[0]), b = new THREE.Color(T0.daun[1]); return [T('#7d5232', .2, .28, 1, [0, .5, 0], undefined, 7), ...[[1.5, 1.7, 1.5], [1.2, 1.5, 2.5], [.8, 1.4, 3.5]].map(([r, t, y]) => B(new THREE.ConeGeometry(r, t, 11, 2), (p, q) => a.clone().lerp(b, K.batas(q / t + .55, 0, 1)), [0, y, 0]))]; },
    palem: () => {
      const b = []; for (let i = 0; i < 8; i++) b.push(T(i % 2 ? '#a9764a' : '#bd8b5a', .16 - i * .008, .19 - i * .008, .56, [i * i * .018, .25 + i * .5, 0], [0, 0, -i * .035], 7));
      for (let i = 0; i < 8; i++) {
        const g = new THREE.PlaneGeometry(2.3, .7, 6, 2).rotateX(-PI / 2).translate(1.15, 0, 0), p = g.attributes.position;
        for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), t = x / 2.3; p.setXYZ(k, x * (1 - t * .15), .55 * Math.sin(t * 2.2) - t * t * 1.35 - Math.abs(z) * .5, z * Math.sin(Math.min(1, t * 1.25 + .12) * PI * .93) * 1.25); }
        g.computeVertexNormals(); b.push(B(g, x => new THREE.Color('#2f9a48').lerp(new THREE.Color('#9ad95c'), x / 2.3), [.95, 4, 0], [0, i * PI / 4, 0]));
      }
      return [...b, ...[0, 2, 4].map(i => S('#7a4a26', [.95 + Math.cos(i) * .22, 3.8, Math.sin(i) * .22], .2, undefined, 7))];
    },
    lontar: () => [T('#7f6a52', .2, .3, 4.2, [0, 2.1, 0], undefined, 8), ...Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, e = .9 - i * .13; return B(new THREE.CircleGeometry(.95, 9, 0, PI), i % 2 ? '#8FA24A' : '#A9B95A', [Math.cos(a) * Math.cos(e) * .5, 4.4 + Math.sin(e) * .55, Math.sin(a) * Math.cos(e) * .5], [0, -a + PI / 2, 0]); }), S('#6E7C3A', [0, 4.45, 0], [.55, .5, .55], undefined, 9)],
    semak: T0 => [[0, .4, 0, .75], [.7, .3, .2, .55], [-.65, .3, .1, .55]].map(([x, y, z, r], i) => S(i ? T0.daun[1] : T0.daun[0], [x, y, z], [r, r * .75, r], undefined, 10)),
    teh: () => Array.from({ length: 6 }, (_, i) => B(K.kapsul(.4, 1.3), i % 2 ? '#4FAE52' : '#3E9A4A', [i < 3 ? -1.1 : 1.1, .16, -1.1 + (i % 3) * 1.1], [0, 0, PI / 2], [.85, 1, 1])),
    stupa: () => [Q('#8D8A84', 3.4, .5, 3.4, [0, .25, 0], undefined, 0), Q('#A19D95', 2.7, .5, 2.7, [0, .75, 0], undefined, 0), Q('#8D8A84', 2, .4, 2, [0, 1.2, 0], undefined, 0), G('#A9A59C', [[1, 0], [1, .2], [.95, .7], [.7, 1.2], [.3, 1.45], [.3, 1.7], [.16, 1.75], [.08, 2.7], [.001, 2.75]], [0, 1.4, 0], 18), ...[[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].flatMap(([x, z]) => [G('#A9A59C', [[.28, 0], [.26, .25], [.1, .42], [.04, .8], [.001, .82]], [x, .5, z], 10)])],
    meru: () => [Q('#A9A49C', 1.9, .7, 1.9, [0, .35, 0], undefined, 0), Q('#C2623C', 1.3, .8, 1.3, [0, 1, 0], undefined, 0), ...Array.from({ length: 5 }, (_, i) => [limas('#4A3B36', [2.5 - i * .38, 2.5 - i * .38], [1.1 - i * .16, 1.1 - i * .16], 1.4 + i * .82, .5), Q('#C2623C', .7 - i * .08, .4, .7 - i * .08, [0, 2.05 + i * .82, 0], undefined, 0)]).flat(), N('#FFC629', .12, .5, [0, 5.7, 0], undefined, 8)],
    penjor: () => [K.A.selang('#E8D27A', [[0, 0, 0], [0, 3, 0], [.1, 5, 0], [.8, 6.2, 0], [1.7, 6.1, 0], [2, 5.4, 0]], .08, t => 1.2 - t * .7, 20), ...Array.from({ length: 9 }, (_, i) => S(i % 2 ? '#FFF1B8' : '#8CCB4A', [.12, 1 + i * .5, .1], [.22, .1, .08], [0, 0, .6], 7)), T('#FFF1B8', .16, .05, .7, [2, 5, 0], undefined, 8), Q('#C98D55', .5, .5, .4, [.1, 1.4, .3], undefined, 0)],
    karst: T0 => [[0, 2.4, 0, 1.9, 3.4], [2, 1.3, .4, 1.4, 2.1], [-1.9, 1.5, .2, 1.3, 2.5]].map(([x, y, z, r, t]) => B(K.bola(1, 13), (p, q) => q > .35 ? '#5DB352' : q > -.1 && Math.sin(p * 9) > .2 ? '#79B866' : '#B9C0BE', [x, y, z], undefined, [r, t, r])),
    batu: () => [[0, .3, 0, .8], [.9, .2, .3, .5]].map(([x, y, z, r]) => B(new THREE.IcosahedronGeometry(r, 1), '#A98C6C', [x, y, z], [1, x, 0], [1.2, .8, 1])),
    lampu: () => [T('#3B4252', .07, .12, 3.2, [0, 1.6, 0], undefined, 7), S('#FFF1A8', [0, 3.4, 0], .36, undefined, 10), N('#3B4252', .42, .3, [0, 3.8, 0], undefined, 9)]
  };
  const bungaKecil = (w, x, y, z, s) => letak([T('#3c8f3f', .025, .03, .4, [0, .2, 0], undefined, 4), ...[0, 1, 2, 3, 4].map(k => B(new THREE.SphereGeometry(.12, 5, 3), w, [Math.cos(k * 1.257) * .15, .42, Math.sin(k * 1.257) * .15], undefined, [1, .5, 1])), B(new THREE.SphereGeometry(.09, 5, 4), '#ffc629', [0, .45, 0])], x, y, z, 0, s);

  // ---------- Stasiun ----------
  K.PERON = 1; K.PERON_Z = 4.7;
  const stasiun = new THREE.Group(); let papan, tekstur;
  const buatStasiun = () => {
    const b = [Q('#CFC6B4', 21, .92, 5.4, [0, .46, K.PERON_Z], undefined, .05)]; for (let i = 0; i < 21; i++) b.push(Q(i % 2 ? '#D79A5B' : '#C58448', 1, .12, 5.2, [-10 + i, .96, K.PERON_Z], undefined, 0));
    b.push(Q('#FFF6E0', 21, .13, .3, [0, .965, K.PERON_Z - 2.6], undefined, 0));
    for (const x of [-4.4, 4.4]) b.push(T('#8E3B28', .13, .16, 6.4, [x, 3.2, -3.4], undefined, 12), S('#FFC629', [x, 6.5, -3.4], .22, undefined, 12));
    b.push(Q('#8E3B28', 8.6, 1.75, .2, [0, 5.25, -3.4], undefined, .08)); K.jala(b, stasiun);
    papan = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.4), K.bahanDasar({ roughness: .8 })); papan.position.set(0, 5.25, -3.28); stasiun.add(papan);
  };
  K.tulisStasiun = nama => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 175; const x = c.getContext('2d'); x.fillStyle = '#FFF6E0'; x.fillRect(0, 0, 1024, 175); x.fillStyle = '#12404A'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let u = 118; do x.font = `900 ${u -= 4}px Grandstander, sans-serif`; while (x.measureText(nama).width > 960); x.fillText(nama, 512, 98);
    tekstur?.dispose(); tekstur = new THREE.CanvasTexture(c); tekstur.colorSpace = THREE.SRGBColorSpace; tekstur.anisotropy = 4; papan.material.map = tekstur; papan.material.needsUpdate = true;
  };

  const uL = { bawah: { value: new THREE.Color() }, atas: { value: new THREE.Color() }, hangat: { value: new THREE.Color() }, malam: { value: 0 } };
  let jauh, gunung, petak, air;
  K.buatDunia = adegan => {
    K.lekuk.value.set(0, -.0009);
    adegan.fog = new THREE.Fog('#c9edec', 45, 120); jauh = K.jauh = new THREE.Group(); adegan.add(jauh);
    const langit = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: uL,
      vertexShader: 'varying vec3 vA; void main(){ vA = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 vA; uniform vec3 bawah, atas, hangat; uniform float malam;
        void main(){
          vec3 a = normalize(vA); float y = a.y; vec3 c = mix(bawah, atas, smoothstep(-.02,.45,y));
          c = mix(c, hangat, .55 * smoothstep(-.02,.06,y) * smoothstep(.24,.08,y));
          if (malam > .5) { vec2 q = vec2(atan(a.x, abs(a.z)) * 26., y * 34.), sel = floor(q); float h = fract(sin(dot(sel, vec2(127.1, 311.7))) * 43758.5453);
            c += step(.72, h) * smoothstep(.13, .03, length(fract(q) - vec2(.3 + h * .4, .5))) * smoothstep(.02, .2, y); }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`
    }));
    langit.renderOrder = 1; jauh.add(langit);
    K.hemi = new THREE.HemisphereLight(); adegan.add(K.hemi);
    const m = K.matahari = new THREE.DirectionalLight('#fff', 3); m.castShadow = true; m.shadow.mapSize.setScalar(K.hemat ? 1024 : 2048); m.position.set(7, 16, 13);
    Object.assign(m.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 50 }); m.shadow.bias = -.0006; m.shadow.normalBias = .04; m.shadow.radius = 4; adegan.add(m, m.target);

    const profil = [[.1, 1], [.16, .99], [.3, .72], [.52, .42], [.78, .18], [1, 0], [1.3, -.4], [2.2, -2.2]].map(([x, y]) => new THREE.Vector2(x, y));
    gunung = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
    gunung.userData.rakit = ([a, b]) => K.gabung([[-95, 46, 40], [-38, 40, 27], [30, 48, 37], [88, 42, 30], [140, 50, 34], [-150, 50, 32], [0, 60, 18]].map(([x, l, t]) => B(new THREE.LatheGeometry(profil, 26), (p, y, z) => new THREE.Color(a).lerp(new THREE.Color(b), K.halus(.62 + .06 * Math.sin(Math.atan2(z, p) * 7), .74, y) * .9 + .1 * (1 - y)), [x, -14, -135 + Math.abs(x) * .3], undefined, [l, t, l * .6])));
    jauh.add(gunung);
    const gumpal = [[0, 0, 0, 1.5], [1.6, -.2, .2, 1.1], [-1.5, -.25, 0, 1.15], [.5, .7, -.2, 1.1], [2.6, -.5, 0, .7], [-2.6, -.5, .1, .7]], r = benih(5);
    K.awan = K.banyak(K.gabung(gumpal.map(([x, y, z, q]) => B(K.bola(q, 14), '#fff', [x, y, z], undefined, [1, .75, 1]))), K.bahanDasar({ vertexColors: true, roughness: 1, emissive: '#cfe6ee', emissiveIntensity: .5, fog: false }),
      Array.from({ length: 15 }, (_, i) => [-105 + i * 15 + r() * 8, 14 + r() * 24, -85 - r() * 30, 0, 1.8 + r() * 2]), jauh, false);

    petak = Array.from({ length: JUMLAH }, () => { const g = new THREE.Mesh(new THREE.BufferGeometry(), K.bahanDua); g.receiveShadow = true; g.castShadow = false; adegan.add(g); return g; });
    air = new THREE.Mesh(new THREE.PlaneGeometry(260, 1, 60, 12).rotateX(-PI / 2), K.bahanDasar({ roughness: .3 })); air.position.y = -.35; adegan.add(air);
    const lajur = (w, t, l, y, z) => B(new THREE.BoxGeometry(240, t, l, 120, 1, 1), w, [0, y, z]); // beruas-ruas supaya ikut melengkung
    K.jala([...[-.72, .72].map(z => lajur('#8A97A8', .14, .13, K.REL - .07, z)), lajur('#B9A98C', .3, 3.1, .13, 0), lajur('#A89878', .2, 4, .06, 0)], adegan).castShadow = false;
    buatStasiun(); adegan.add(stasiun);
  };

  const w2 = 2 * PI / P, geoPetak = {};
  const rakit = dunia => {
    const T0 = K.TEMA[dunia], r = benih(dunia * 31 + 7), b = [], [p, q] = T0.rumput.map(w => new THREE.Color(w)), D = T0.air;
    const tinggi = (x, z) => {
      let y = K.halus(9, 34, -z) * T0.bukit * (1.7 + 1.1 * Math.sin(x * w2 * 2 + 1 + z * .05) + .8 * Math.cos(z * .17 + x * w2)); if (T0.sawah && z < -9) y = Math.floor((y + K.halus(9, 40, -z) * 3) * 2.2) / 2.2;
      if (D) y -= (y + 1.4) * K.halus(D[0] + 1.5, D[0] - 1.5, z) * K.halus(D[1] - 2, D[1] + 2, z); return y;
    };
    // Tanah rapat di dekat rel, renggang di kejauhan
    const zs = [30, 16, 8, 4, 0, -4, -8]; for (let z = -9.5; z > -46; z -= T0.sawah ? .75 : 1.5) zs.push(z); for (let z = -50; z >= -110; z -= 10) zs.push(z);
    const nx = K.hemat ? 30 : 40, g = new THREE.PlaneGeometry(P, 1, nx, zs.length - 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = zs[Math.floor(i / (nx + 1))]; a.setXYZ(i, x, tinggi(x, z), z); }
    g.computeVertexNormals(); const pasir = new THREE.Color('#EBCB93');
    b.push(B(g, (x, y, z) => { const c = p.clone().lerp(q, T0.sawah && z < -9 ? (Math.round(y * 2.2) % 2 ? .1 : .9) : .5 + .5 * Math.sin(x * w2 * 4) * Math.cos(z * .35)); return D && y < .15 && z < -9 ? c.lerp(pasir, .85) : c; }));
    for (let x = -P / 2 + .6; x < P / 2; x += 1.2) b.push(Q('#8A5A33', .42, .12, 2.5, [x, .32, 0], undefined, 0)); // bantalan rel
    for (const x of [-22.5, -7.5, 7.5, 22.5]) b.push(T('#7A5A3C', .1, .13, 5.4, [x, 2.7, -5.2], undefined, 7), Q('#7A5A3C', .12, .12, 1.5, [x, 5, -5.2], undefined, 0));
    const taruh = (nama, x, z, s) => { const y = tinggi(x, z); if (D && y < -.2) return; b.push(...letak(ISI[nama](T0, r), x, y - .08, z, ['teh', 'penjor'].includes(nama) ? 0 : r() * 6.28, s)); };
    for (let i = 0; i < 18; i++) { const baris = i % 3, x = -P / 2 + (i + .5) * P / 18 + (r() - .5) * 2; taruh(T0.isi[(i + (i / 4 | 0)) % T0.isi.length], x, (D ? [-9.5, -10.5, -31] : [-10, -18, -27])[baris] - r() * 3, 1 + r() * .35 + baris * .12); }
    for (let i = 0; i < 9; i++) taruh('semak', -P / 2 + (i + r()) * P / 9, -7.6 - r() * 1.5, .5 + r() * .5);
    // Kampung: rumah adat daerah itu
    for (const [x, z, s, a2] of D ? [[-17, -11.5, 1.45, .3], [12, -11, 1.35, -.25]] : [[-19, -14, 1.7, .3], [9, -15, 1.7, -.2], [21, -23, 1.7, .1]]) b.push(...letak(K.bendaDari[T0.rumah](), x, tinggi(x, z) - .05, z, a2, s));
    for (let i = 0; i < 44; i++) { const x = (r() - .5) * P, z = r() < .55 ? -6.4 - r() * 3 : 8.2 + r() * 3; b.push(...bungaKecil(T0.bunga[r() * T0.bunga.length | 0], x, tinggi(x, z), z, 1 + r() * .6)); }
    return K.gabung(b);
  };

  let kunci = -1;
  K.pasangTema = (adegan, dunia) => {
    if (kunci === dunia) return; const T0 = K.tema = K.TEMA[dunia];
    uL.bawah.value.set(T0.langit[0]); uL.atas.value.set(T0.langit[1]); uL.hangat.value.set(T0.hangat); uL.malam.value = T0.malam ? 1 : 0;
    adegan.fog.color.set(T0.langit[0]); K.matahari.color.set(T0.matahari[0]); K.matahari.intensity = T0.matahari[1]; K.hemi.color.set(T0.hemi[0]); K.hemi.groundColor.set(T0.hemi[1]); K.hemi.intensity = T0.hemi[2];
    K.awan.material.color.set(T0.awan); K.awan.material.emissive.set(T0.awan).multiply(new THREE.Color('#cfe6ee')); gunung.geometry.dispose(); gunung.geometry = gunung.userData.rakit(T0.gunung);
    if (geoPetak[kunci]) { geoPetak[kunci].dispose(); delete geoPetak[kunci]; } kunci = dunia; geoPetak[dunia] = rakit(dunia); petak.forEach(m => { m.geometry = geoPetak[dunia]; });
    air.visible = !!T0.air; if (T0.air) { const l = T0.air[0] - T0.air[1] + 8; air.scale.z = l; air.position.z = (T0.air[0] + T0.air[1]) / 2; air.material.color.set(T0.malam ? '#5A86C6' : '#4FB9C9'); }
    K.tulisStasiun(window.Level.DAERAH[dunia].nama);
  };
  // s: jarak tempuh kereta; stasiunDi: letak stasiun pada jalur (null kalau tidak ada)
  K.gerakDunia = (t, s, stasiunDi) => {
    petak.forEach((m, i) => { m.position.x = ((i * P - s) % (P * JUMLAH) + P * JUMLAH) % (P * JUMLAH) - P * JUMLAH / 2; });
    stasiun.visible = stasiunDi !== null && Math.abs(stasiunDi - s) < 48; if (stasiun.visible) stasiun.position.x = stasiunDi - s;
    K.awan.position.x = Math.sin(t * .02) * 14 - Math.sin(s * .002) * 8;
  };
})();
