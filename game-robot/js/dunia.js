// Pemandangan: langit, gunung, dan tanah lapang di sekitar papan. Satu tema untuk tiap 10 level.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI;
  const siang = {
    rumput: ['#7CCB58', '#5DB54C'], daun: ['#9be05a', '#2f8f47'], langit: ['#cdeff0', '#58b4e8'], hangat: '#FFEFD5', gunung: ['#7fb7c9', '#a9d5da'], awan: '#ffffff',
    matahari: ['#ffe6bb', 3], hemi: ['#d4f1ff', '#b9a06a', 1.55], bunga: ['#ffffff', '#FF6FA3', '#FFC629', '#c9a2ff'], isi: ['pohon'], batu: '#a9b3b0', pasir: '#EBCB93'
  };
  // `isi`: tanaman dan bangunan di sekitar papan. `ubin`: dua warna kotak jalan dan warna sisinya
  K.TEMA = [
    { ...siang, isi: ['pohon', 'gerigi', 'bungaBesar'], ubin: ['#FFF3D6', '#FFE3AE', '#D9A75F'] },
    { ...siang, isi: ['kaktus', 'kaktus', 'batuTinggi'], rumput: ['#F3CF8B', '#E3B468'], langit: ['#fff0cf', '#6cc3e8'], gunung: ['#c98a5e', '#eab98a'], bunga: ['#FF6FA3', '#FFF6E0'], ubin: ['#CFF1EA', '#A9E0D6', '#4FA39A'] },
    { ...siang, isi: ['batuTinggi', 'cemara', 'batuTinggi'], rumput: ['#9CCB60', '#78B254'], gunung: ['#7b8fa8', '#c3d0dc'], ubin: ['#FFE9BF', '#F9D28C', '#B98345'] },
    { ...siang, isi: ['kristal', 'cemara', 'kristal', 'jamur'], rumput: ['#46A878', '#2E8A66'], daun: ['#57c078', '#1d6b4d'], langit: ['#cdeedd', '#4fae9f'], gunung: ['#4d9c8c', '#8ccbb8'], ubin: ['#F0E6FF', '#D9C6FA', '#8A6BC4'] },
    { ...siang, isi: ['rumah', 'gerigi', 'tangki'], rumput: ['#A9C2C9', '#8FABB6'], langit: ['#d9efff', '#62a9ee'], gunung: ['#8fb0d8', '#bcd4ec'], ubin: ['#FFE08A', '#FFCB4D', '#C78B12'] },
    { ...siang, isi: ['kincir', 'pohon', 'kincir', 'bungaBesar'], rumput: ['#C7CB52', '#A5B244'], daun: ['#f0b24a', '#b8602e'], langit: ['#ffe2bd', '#86b8e0'], hangat: '#ffc98d', gunung: ['#a5709a', '#e3a596'], matahari: ['#ffd9a0', 3], ubin: ['#FFF6E0', '#FFD9C2', '#CF7F5A'] },
    { ...siang, malam: true, isi: ['rumah', 'lampu', 'tangki', 'lampu'], rumput: ['#3E6E8C', '#2F5878'], daun: ['#5fb08c', '#235a5c'], langit: ['#6d8fc7', '#1d2a63'], hangat: '#a98fd0', awan: '#8fa3d6', gunung: ['#33477f', '#5570ab'], matahari: ['#c3d4ff', 2.3], hemi: ['#9db7ff', '#4a5a78', 1.7], batu: '#7f8fae', ubin: ['#B9F3EA', '#86E0D5', '#2B8C8A'] },
    { ...siang, isi: ['cemara', 'esTajam', 'manusiaSalju', 'esTajam'], rumput: ['#F4FAFF', '#D5E8F5'], daun: ['#ffffff', '#5fa59b'], langit: ['#e3f3fb', '#7fb9e6'], gunung: ['#b9d5ea', '#ffffff'], matahari: ['#fff2dc', 2.5], hemi: ['#e4f3ff', '#9db4c8', 1.4], bunga: ['#b9e4ff', '#9fd0f5'], batu: '#cfe8f7', ubin: ['#8FC9F5', '#6FB3EA', '#3C78B0'] },
    { ...siang, pelangi: true, isi: ['permen', 'bungaBesar', 'jamur', 'permen'], rumput: ['#FFB3CF', '#F690B9'], daun: ['#c9a7ff', '#8a63d6'], langit: ['#ffe3f0', '#94b8ff'], hangat: '#fff0c9', gunung: ['#e79ac8', '#ffd9ea'], batu: '#ffd0e4', ubin: ['#FFFFFF', '#FFF0D8', '#C99BC0'] },
    { ...siang, malam: true, isi: ['kubah', 'roket', 'batuTinggi', 'kristal'], rumput: ['#D9714A', '#B9543A'], langit: ['#f0a07a', '#3a2258'], hangat: '#ffb27d', awan: '#c98fa8', gunung: ['#8c3f3f', '#c96f52'], matahari: ['#ffe2c4', 2.8], hemi: ['#ffd9c8', '#8a4a40', 1.6], batu: '#9c4a38', bunga: ['#7DF9E9', '#FFC629'], ubin: ['#E9EEF5', '#C9D5E3', '#6F8199'] }
  ].map((T, i) => ({ nama: Level.DUNIA[i].nama, ...T }));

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
    kaktus: () => [B(K.kapsul(.42, 2), '#4FAE62', [0, 1.4, 0]), ...[[-1, .9, 1.5], [1, .7, 1.9]].flatMap(([s, t, y]) => [B(K.kapsul(.24, .5), '#4FAE62', [s * .6, y - .3, 0], [0, 0, PI / 2]), B(K.kapsul(.24, t), '#5DC46B', [s * .95, y + .15, 0])]), bulat('#FF6FA3', .22, [0, 2.9, 0], [1, .7, 1], 8)],
    batuTinggi: (T, r) => [[0, 1.1, 0, 1.2], [.9, .6, .5, .8], [-.8, .5, .4, .7]].map(([x, y, z, q]) => B(new THREE.IcosahedronGeometry(q, 1), T.batu, [x, y - .2, z], [r(), r() * 6, 0], [1, 1.15, 1])),
    kristal: (T, r) => { const w = ['#B08CFF', '#62D6E8', '#FF8FC0'][r() * 3 | 0]; return [[0, 0, 0, 2.6], [.55, 0, -.35, 1.7], [-.5, 0, .35, 1.9], [.1, .4, .5, 1.2]].map(([x, a, c, t]) => B(new THREE.CylinderGeometry(.02, .34, t, 6, 2), (p, y) => y > t * .1 ? '#F4ECFF' : w, [x, t / 2, a + c * .2], [c * .8, a, -c || -x * .7])); },
    gerigi: (T, r) => { const w = ['#F2553D', '#38C6B8', '#FFC629'][r() * 3 | 0]; return [B(new THREE.TorusGeometry(.95, .28, 8, 26), w, [0, 1.25, 0]), ...Array.from({ length: 10 }, (_, i) => B(new THREE.BoxGeometry(.38, .4, .5), w, [Math.cos(i * PI / 5) * 1.32, 1.25 + Math.sin(i * PI / 5) * 1.32, 0], [0, 0, i * PI / 5])), B(K.tabung(.3, .3, .6, 14), '#5B6B7A', [0, 1.25, 0], [PI / 2, 0, 0]), ...[0, 1, 2].map(i => B(new THREE.BoxGeometry(.18, 1.8, .2), w, [0, 1.25, 0], [0, 0, i * PI / 3]))]; },
    tangki: T => [B(K.tabung(.95, .95, 2.2, 22), '#E9EEF5', [0, 1.5, 0]), B(K.bola(.95, 20), '#38C6B8', [0, 2.6, 0], undefined, [1, .5, 1]), ...[.7, 2.3].map(y => B(K.tabung(1, 1, .16, 22), '#F2553D', [0, y, 0])), ...[0, 1, 2, 3].map(i => B(K.tabung(.09, .09, .8, 7), '#5B6B7A', [Math.cos(i * 1.57 + .78) * .75, .3, Math.sin(i * 1.57 + .78) * .75])), B(K.tabung(.24, .24, .08, 16), T.malam ? '#FFE27A' : '#9BDCF5', [0, 1.6, .94], [PI / 2, 0, 0])],
    kincir: () => [B(K.tabung(.45, .85, 3.2, 14), '#FFF6E0', [0, 1.6, 0]), B(new THREE.ConeGeometry(.62, .8, 14), '#F2553D', [0, 3.6, 0]), B(new THREE.BoxGeometry(.5, .9, .1), '#9C6335', [0, .45, .8]), B(K.bola(.17, 10), '#5B6B7A', [0, 3, .66]), ...[0, 1, 2, 3].map(i => B(new THREE.BoxGeometry(.5, 1.7, .07), i % 2 ? '#FFC629' : '#FFF6E0', [Math.sin(i * PI / 2 + .5) * .98, 3 + Math.cos(i * PI / 2 + .5) * .98, .66], [0, 0, -(i * PI / 2 + .5)]))],
    esTajam: () => [[0, 0, 2.6, .6], [.8, .3, 1.6, .45], [-.7, .2, 1.9, .45]].map(([x, z, t, q]) => B(new THREE.ConeGeometry(q, t, 6, 2), (p, y) => y > 0 ? '#ffffff' : '#A5D8F5', [x, t / 2, z])),
    roket: () => [B(new THREE.LatheGeometry([[.001, 0], [.5, 0], [.68, .7], [.62, 1.7], [.35, 2.5], [.001, 2.9]].map(p => new THREE.Vector2(...p)), 24), (x, y) => y > 1.9 ? '#F2553D' : '#FFF6E0', [0, .6, 0]), B(K.tabung(.24, .24, .1, 18), '#5CC8F2', [0, 2, .6], [PI / 2, 0, 0]), ...[0, 1, 2].map(i => B(new THREE.BoxGeometry(.1, 1, .6), '#F2553D', [Math.sin(i * 2.09) * .7, .7, Math.cos(i * 2.09) * .7], [0, i * 2.09, 0]))],
    kubah: () => [B(new THREE.SphereGeometry(1.5, 26, 10, 0, PI * 2, 0, PI / 2), (x, y) => y > .95 ? '#BDEBF7' : '#FFFFFF', [0, .2, 0]), B(K.tabung(1.6, 1.6, .3, 26), '#5B6B7A', [0, .15, 0]), B(K.kotak(.9, 1, .5, .1), '#F2553D', [0, .6, 1.35]), B(K.kotak(.55, .75, .1, .05), '#12303F', [0, .55, 1.62])],
    lampu: T => [B(K.tabung(.07, .12, 3.2, 8), '#3B4252', [0, 1.6, 0]), bulat(T.malam ? '#FFF1A8' : '#FFF6E0', .36, [0, 3.4, 0]), B(new THREE.ConeGeometry(.42, .3, 10), '#3B4252', [0, 3.8, 0])],
    manusiaSalju: () => [bulat('#fff', .95, [0, .8, 0]), bulat('#fff', .68, [0, 2, 0]), bulat('#fff', .48, [0, 2.95, 0]), B(new THREE.ConeGeometry(.09, .5, 8), '#FF8A2B', [0, 2.95, .65], [PI / 2, 0, 0]), B(K.tabung(.36, .36, .5, 12), '#3B4252', [0, 3.6, 0]), B(K.tabung(.55, .55, .07, 12), '#3B4252', [0, 3.36, 0]), B(new THREE.TorusGeometry(.46, .13, 7, 16), '#F2553D', [0, 2.52, 0], [PI / 2, 0, 0]), ...[-.17, .17].map(x => bulat('#2B1A1A', .06, [x, 3.08, .43], undefined, 6))],
    permen: (T, r) => { const w = ['#F2553D', '#2F9BE0', '#FFC629', '#7D6BFF'][r() * 4 | 0]; return [B(K.tabung(.1, .1, 2.6, 8), '#ffffff', [0, 1.3, 0]), B(new THREE.CylinderGeometry(1.1, 1.1, .4, 26, 1).rotateX(PI / 2), (x, y) => Math.sin(Math.atan2(y, x) * 5 + Math.hypot(x, y) * 4) > 0 ? w : '#ffffff', [0, 3.3, 0]), ...[]]; }
  };

  const bungaKecil = K.bungaKecil = (w, x, y, z, s) => letak([B(K.tabung(.025, .03, .4, 4), '#3c8f3f', [0, .2, 0]), ...[0, 1, 2, 3, 4].map(k => B(new THREE.SphereGeometry(.12, 5, 3), w, [Math.cos(k * 1.257) * .15, .42, Math.sin(k * 1.257) * .15], undefined, [1, .5, 1])), B(new THREE.SphereGeometry(.09, 5, 4), '#ffc629', [0, .45, 0])], x, y, z, 0, s);

  const uL = { bawah: { value: new THREE.Color() }, atas: { value: new THREE.Color() }, hangat: { value: new THREE.Color() }, malam: { value: 0 }, pelangi: { value: 0 } };
  let jauh, gunung, tanah, hiasan;
  K.buatDunia = adegan => {
    adegan.fog = new THREE.Fog('#c9edec', 45, 115); jauh = K.jauh = new THREE.Group(); adegan.add(jauh);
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
    m.position.set(-6, 15, 8); adegan.add(m, m.target);

    // Gunung di kejauhan, puncaknya lebih terang
    const profil = [[.1, 1], [.16, .99], [.3, .72], [.52, .42], [.78, .18], [1, 0], [1.3, -.4], [2.2, -2.2]].map(([x, y]) => new THREE.Vector2(x, y));
    gunung = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
    gunung.userData.rakit = ([a, b]) => K.gabung([[-95, 46, 40], [-38, 40, 27], [30, 48, 37], [88, 42, 30], [140, 50, 34], [-150, 50, 32], [0, 60, 18]].map(([x, l, t]) => B(new THREE.LatheGeometry(profil, 26), (p, y, z) => new THREE.Color(a).lerp(new THREE.Color(b), K.halus(.62 + .06 * Math.sin(Math.atan2(z, p) * 7), .74, y) * .9 + .1 * (1 - y)), [x, -9, -135 + Math.abs(x) * .3], undefined, [l, t, l * .6])));
    jauh.add(gunung);
    const gumpal = [[0, 0, 0, 1.5], [1.6, -.2, .2, 1.1], [-1.5, -.25, 0, 1.15], [.5, .7, -.2, 1.1], [2.6, -.5, 0, .7], [-2.6, -.5, .1, .7]], r = benih(5);
    K.awan = K.banyak(K.gabung(gumpal.map(([x, y, z, q]) => B(K.bola(q, 14), '#fff', [x, y, z], undefined, [1, .75, 1]))), K.bahanDasar({ vertexColors: true, roughness: 1, emissive: '#cfe6ee', emissiveIntensity: .5, fog: false }),
      Array.from({ length: 15 }, (_, i) => [-105 + i * 15 + r() * 8, 20 + r() * 26, -85 - r() * 30, 0, 1.8 + r() * 2]), jauh, false);

    [tanah, hiasan] = [0, 1].map(() => { const x = new THREE.Mesh(new THREE.BufferGeometry(), K.bahanDua); x.receiveShadow = true; x.frustumCulled = false; adegan.add(x); return x; });
    hiasan.castShadow = true;
  };

  // Menyiapkan tema untuk satu level
  let kunci = -1;
  K.pasangTema = (adegan, dunia) => {
    if (kunci === dunia) return; kunci = dunia;
    const T = K.tema = K.TEMA[dunia], r = benih(dunia * 31 + 7), b = [], h = [];
    uL.bawah.value.set(T.langit[0]); uL.atas.value.set(T.langit[1]); uL.hangat.value.set(T.hangat); uL.malam.value = T.malam ? 1 : 0; uL.pelangi.value = T.pelangi ? 1 : 0;
    adegan.fog.color.set(T.langit[0]); K.matahari.color.set(T.matahari[0]); K.matahari.intensity = T.matahari[1];
    K.hemi.color.set(T.hemi[0]); K.hemi.groundColor.set(T.hemi[1]); K.hemi.intensity = T.hemi[2];
    K.awan.material.color.set(T.awan); K.awan.material.emissive.set(T.awan).multiply(new THREE.Color('#cfe6ee'));
    gunung.geometry.dispose(); gunung.geometry = gunung.userData.rakit(T.gunung);
    // Tanah: datar di sekitar papan, berbukit di kejauhan
    const DASAR = -.38, [p, q] = T.rumput.map(w => new THREE.Color(w)), g = new THREE.PlaneGeometry(170, 170, 85, 85).rotateX(-PI / 2), a = g.attributes.position;
    const tinggi = (x, z) => DASAR + K.halus(16, 50, Math.hypot(x, z)) * (2.6 + 1.6 * Math.sin(x * .13 + 1) + 1.5 * Math.cos(z * .15 + x * .05));
    for (let i = 0; i < a.count; i++) a.setY(i, tinggi(a.getX(i), a.getZ(i)));
    g.computeVertexNormals(); b.push(B(g, (x, y, z) => p.clone().lerp(q, .5 + .5 * Math.sin(x * .4) * Math.cos(z * .35))));
    // Bercak warna di tanah supaya tidak polos
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 34, z = (r() - .5) * 26, l = .8 + r() * 1.9; b.push(B(new THREE.CircleGeometry(l, 22).rotateX(-PI / 2), p.clone().lerp(q, i % 2 ? 1.25 : -.25), [x, DASAR + .008 + i * .0012, z], undefined, [1.3, 1, .8])); }
    const pasang = (nama, x, z, s) => h.push(...letak(ISI[nama](T, r), x, tinggi(x, z) - .05, z, ['pohon', 'cemara', 'kaktus', 'batuTinggi', 'kristal', 'jamur'].includes(nama) ? r() * 6.28 : (r() - .5) * .7, s));
    for (let i = 0; i < 13; i++) pasang(T.isi[i % T.isi.length], -27 + i * 4.5 + (r() - .5) * 2, -10.5 - i % 2 * 6 - r() * 2, 1 + r() * .4);
    for (const x of [-10.5, -14.5, 10.5, 14.5]) for (const z of [-5.5, -.5, 4.5]) pasang(T.isi[r() * T.isi.length | 0], x + (r() - .5) * 1.5, z + r() * 1.5, .85 + r() * .3);
    const bebas = (x, z) => Math.abs(x) > 6.9 || Math.abs(z) > 4.7;
    for (let i = 0; i < 70; i++) { const x = (r() - .5) * 32, z = (r() - .5) * 22; if (bebas(x, z)) h.push(...bungaKecil(T.bunga[r() * T.bunga.length | 0], x, tinggi(x, z), z, 1 + r() * .7)); }
    for (let i = 0; i < 16; i++) { const x = (r() - .5) * 30, z = (r() - .5) * 20; if (bebas(x, z)) h.push(B(new THREE.IcosahedronGeometry(.4, 1), T.batu, [x, DASAR + .12, z], [r(), r() * 6, 0], [1.3, .8, 1])); }
    [[tanah, b], [hiasan, h]].forEach(([m, isi]) => { m.geometry.dispose(); m.geometry = K.gabung(isi); });
  };
  K.gerakDunia = t => { K.awan.position.x = Math.sin(t * .02) * 14; };
})();
