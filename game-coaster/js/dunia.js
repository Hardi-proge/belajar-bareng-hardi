// Pemandangan 10 dunia di sekeliling taman, dan cahayanya.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, { S, T, Q, N, G, P, C } = K.A;
  const siang = { rumput: ['#8FD65C', '#63BC4B'], daun: ['#a4e65f', '#2f9450'], langit: ['#dff5f0', '#4fb3ee'], gunung: ['#6cc08a', '#a9dcc0'], jauh: ['#8cc7d6', '#c4e6e6'], tanah: '#C99763', jalan: '#EBCB96', air: ['#2FA8D8', '#7FE0EE'], awan: '#ffffff', matahari: ['#ffe9c4', 2.7], hemi: ['#d8f2ff', '#c2b27a', 1.1] };
  K.TEMA = [
    { ...siang, isi: ['pohon', 'pohon', 'palem', 'semak'], bunga: ['#ffffff', '#FF6FA3', '#FFC629'] },
    { ...siang, isi: ['sakura', 'pohon', 'sakura', 'semak'], bunga: ['#FFB7D0', '#ffffff'], langit: ['#fff0ea', '#7cc4f0'], rumput: ['#A5DB62', '#76C050'], jatuh: '#FFB7D0', gunung: ['#86c98c', '#d5e8c0'] },
    { ...siang, isi: ['palem', 'palem', 'payung', 'batu'], bunga: ['#FF8FB3', '#ffffff'], rumput: ['#FFE3A0', '#F2C877'], jalan: '#FFF3CC', tanah: '#E0B26C', gunung: ['#5cb97a', '#9ddfae'], laut: true, langit: ['#e6fbf5', '#35b1ee'] },
    { ...siang, isi: ['gedung', 'pohon', 'gedung', 'lampu'], bunga: ['#FFC629', '#ffffff'], rumput: ['#9AD36A', '#6FBE5C'], gunung: ['#9fb6d6', '#cfdcef'], jauh: ['#a9bfe0', '#dbe6f5'], langit: ['#fff1dc', '#74b4f2'], kota: true },
    { ...siang, isi: ['kaktus', 'batu', 'kaktus', 'palem'], bunga: ['#FF6FA3'], rumput: ['#F6C66E', '#E6A14E'], tanah: '#C77B45', jalan: '#FFE0A0', gunung: ['#d98048', '#f2b26e'], jauh: ['#e09a72', '#f7cfa4'], langit: ['#ffe5bf', '#ff9e6b'], awan: '#fff0e0', matahari: ['#ffd9a0', 2.8], hemi: ['#ffe6cc', '#c98a55', 1.1] },
    { ...siang, isi: ['rimba', 'jamur', 'rimba', 'jamur'], bunga: ['#8fe6ff', '#FFC629', '#c9a2ff'], rumput: ['#5FBF6E', '#3B9C62'], daun: ['#6fd08a', '#176b52'], gunung: ['#2f8a6b', '#6fbf97'], jauh: ['#5aa79a', '#a5d6c4'], langit: ['#dff7d8', '#4fbdb0'], jatuh: '#FFF3A0', naik: true },
    { ...siang, isi: ['cemaraSalju', 'cemaraSalju', 'batu', 'boneka'], bunga: ['#8FD8FF'], rumput: ['#FFFFFF', '#DCEBF7'], tanah: '#A9BFD6', jalan: '#E3D9CC', gunung: ['#a9c8e6', '#ffffff'], jauh: ['#b9d3ec', '#ffffff'], langit: ['#f2f7ff', '#8fb8ee'], air: ['#69B7E2', '#C6F0FF'], jatuh: '#ffffff', matahari: ['#fff0dc', 2.3], hemi: ['#dcecff', '#c6d6ea', 1.0] },
    { ...siang, malam: true, isi: ['lampion', 'rimba', 'lampion', 'pohon'], bunga: ['#FFC629', '#FF8FB3'], rumput: ['#4B9A86', '#33756F'], daun: ['#5fb59a', '#235a62'], tanah: '#6B5A78', jalan: '#A892B4', gunung: ['#2f4684', '#5f74bd'], jauh: ['#3c4f95', '#7f8fd0'], langit: ['#8a7fd0', '#1b2560'], awan: '#7f8bd0', air: ['#22508F', '#6CA8E8'], jatuh: '#FFD98A', naik: true, matahari: ['#e0dcff', 2.2], hemi: ['#a9b6ff', '#8a6f8a', 1.35] },
    { ...siang, malam: true, bulan: true, isi: ['kristal', 'batuBulan', 'kristal', 'batuBulan'], bunga: [], rumput: ['#D9DCEB', '#AEB3CE'], tanah: '#7F84A6', jalan: '#EDEBF5', gunung: ['#8288b4', '#c8cbe2'], jauh: ['#5f659a', '#a5a9d0'], langit: ['#4a4a9c', '#0d1238'], awan: null, air: ['#5B3FC4', '#B79CFF'], matahari: ['#fff4e0', 2.6], hemi: ['#b9c0ff', '#8d8fb5', 1.1] },
    { ...siang, isi: ['lolipop', 'permen', 'lolipop', 'permen'], bunga: ['#ffffff', '#FF5E8A', '#FFC629'], rumput: ['#FFC4DA', '#FF9FC4'], tanah: '#B9734A', jalan: '#FFF1D8', gunung: ['#c79bf0', '#f3d1ff'], jauh: ['#a9c4ff', '#ffe0f3'], langit: ['#fff0dd', '#9fc8ff'], awan: '#ffe3f1', air: ['#8A4B2C', '#C98455'], jatuh: '#ffffff' }
  ];
  const acakBenih = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const campur = (a, b) => { const A = new THREE.Color(a), Z = new THREE.Color(b); return t => A.clone().lerp(Z, K.batas(t, 0, 1)); };
  const rimbun = (d, titik, gepeng = 1) => { const w = campur(d[1], d[0]); return titik.map(([x, y, z, r]) => B(K.bola(r, 14), (p, q) => w(q / r * .5 + .5), [x, y, z], undefined, [1, gepeng, 1])); };
  const ISI = {
    pohon: t => [T('#96643b', .2, .34, 1.9, [0, .9, 0], undefined, 9), ...rimbun(t.daun, [[0, 2.9, 0, 1.3], [1, 2.4, .2, .88], [-.95, 2.45, .2, .92], [.1, 3.8, 0, .88]])],
    sakura: () => [T('#8a5a44', .2, .36, 2, [0, 1, 0], [0, 0, .08], 9), ...rimbun(['#FFDCE8', '#F78FB4'], [[0, 3, 0, 1.3], [1.1, 2.6, .2, .9], [-1.05, 2.55, .2, .95], [.2, 3.9, 0, .85]])],
    rimba: t => [T('#7d5a3c', .22, .45, 4.6, [0, 2.2, 0], undefined, 9), ...rimbun(t.daun, [[0, 5.2, 0, 2], [1.6, 4.6, .3, 1.3], [-1.6, 4.7, .2, 1.35], [0, 6.4, 0, 1.2]], .72)],
    cemaraSalju: () => { const w = campur('#ffffff', '#3E9C7A'); return [T('#7d5232', .2, .28, 1, [0, .5, 0], undefined, 8), ...[[1.6, 1.7, 1.5], [1.25, 1.5, 2.6], [.85, 1.4, 3.6]].map(([r, h, y]) => B(new THREE.ConeGeometry(r, h, 14, 3), (p, q) => w(.95 - (q / h + .5) * 1.1), [0, y, 0]))]; },
    palem: () => {
      const b = []; for (let i = 0; i < 8; i++) b.push(T(i % 2 ? '#a9764a' : '#bd8b5a', .16 - i * .008, .19 - i * .008, .56, [i * i * .018, .25 + i * .5, 0], [0, 0, -i * .035], 8));
      for (let i = 0; i < 8; i++) {
        const g = new THREE.PlaneGeometry(2.3, .7, 6, 2).rotateX(-PI / 2).translate(1.15, 0, 0), p = g.attributes.position;
        for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), t = x / 2.3; p.setXYZ(k, x * (1 - t * .15), .55 * Math.sin(t * 2.2) - t * t * 1.35 - Math.abs(z) * .5, z * Math.sin(Math.min(1, t * 1.25 + .12) * PI * .93) * 1.25); }
        g.computeVertexNormals(); b.push(B(g, x => new THREE.Color('#2f9a48').lerp(new THREE.Color('#9ad95c'), x / 2.3), [.95, 4, 0], [0, i * PI / 4, 0]));
      }
      return [...b, ...[0, 2, 4].map(i => S('#7a4a26', [.95 + Math.cos(i) * .22, 3.8, Math.sin(i) * .22], .2, undefined, 8))];
    },
    semak: t => rimbun(t.daun, [[0, .4, 0, .8], [.75, .3, .2, .58], [-.7, .3, .1, .6]], .8),
    payung: () => [T('#FFF3DC', .06, .06, 2.6, [0, 1.3, 0], [0, 0, .12], 8), ...Array.from({ length: 8 }, (_, i) => B(new THREE.ConeGeometry(1.6, .7, 5, 1, true, i * PI / 4, PI / 4), i % 2 ? '#FFF3DC' : '#F2492F', [-.15, 2.6, 0], [0, 0, .12]))],
    batu: () => [[0, .35, 0, .9], [1, .22, .3, .55]].map(([x, y, z, r]) => B(new THREE.IcosahedronGeometry(r, 1), '#B7A695', [x, y, z], [1, x, 0], [1.2, .8, 1])),
    batuBulan: () => [[0, .3, 0, .9], [1.1, .2, .3, .5], [-.8, .15, .5, .4]].map(([x, y, z, r]) => B(new THREE.IcosahedronGeometry(r, 1), '#A3A8C8', [x, y, z], [1, x, 0], [1.2, .75, 1])),
    kristal: () => [[0, 1.3, 0, .45, 0, '#9C7BFF'], [.55, .9, .1, .32, -.4, '#6FD6FF'], [-.55, .8, .15, .3, .45, '#FF8FD0'], [.1, .6, .5, .26, .1, '#B79CFF']].map(([x, h, z, r, m, w]) => B(new THREE.CylinderGeometry(.02, r, h * 2, 6), w, [x, h * .85, z], [0, 0, m])),
    gedung: () => { const b = []; [[0, 7, '#FFB25E'], [2.3, 5, '#6FA8F0'], [-2.3, 5.8, '#F28AA0']].forEach(([x, h, w]) => { b.push(Q(w, 2.1, h, 2.1, [x, h / 2, 0], undefined, .1), Q('#FFF3DC', 2.3, .25, 2.3, [x, h, 0], undefined, .05)); for (let y = 1; y < h - .6; y += 1.1) for (const d of [-.5, .5]) b.push(Q('#D8F1FF', .55, .6, .06, [x + d, y, 1.07], undefined, 0)); }); return b; },
    lampu: () => [T('#3B4A66', .07, .12, 3.2, [0, 1.6, 0], undefined, 8), S('#FFF1A8', [0, 3.4, 0], .36, undefined, 12), N('#3B4A66', .42, .3, [0, 3.8, 0], undefined, 10)],
    kaktus: () => [P('#4FA85C', .42, 2.2, [0, 1.4, 0]), P('#5DB868', .26, .7, [1, 1.9, 0]), P('#5DB868', .24, .5, [.62, 1.45, 0], [0, 0, PI / 2]), P('#5DB868', .24, .6, [-.95, 1.5, 0]), P('#5DB868', .22, .4, [-.6, 1.1, 0], [0, 0, PI / 2]), S('#FF6FA3', [0, 2.98, 0], [.24, .16, .24], undefined, 10), S('#FF6FA3', [1, 2.55, 0], [.16, .11, .16], undefined, 10)],
    jamur: () => [[0, 0, 1], [1.2, .4, .55], [-1, .6, .42]].flatMap(([x, z, s], i) => [G('#FFF0D8', [[.001, 0], [.4 * s, 0], [.3 * s, .9 * s], [.36 * s, 1.5 * s], [.001, 1.5 * s]], [x, 0, z], 16), B(new THREE.SphereGeometry(1.15 * s, 22, 10, 0, PI * 2, 0, PI / 2), ['#F2492F', '#FF9A3D', '#8A6BE8'][i], [x, 1.35 * s, z], undefined, [1, .82, 1]), B(new THREE.CircleGeometry(1.14 * s, 22), '#FFE0C2', [x, 1.36 * s, z], [PI / 2, 0, 0]), ...[[0, .95, .25], [.65, .6, .62], [-.6, .62, .6], [.1, .55, 1]].map(([a, b, c]) => S('#FFFFFF', [x + a * s, (1.35 + b * .84) * s, z + c * s * .85], .16 * s, undefined, 8))]),
    boneka: () => [S('#FFFFFF', [0, .7, 0], .8), S('#FFFFFF', [0, 1.75, 0], .58), S('#FFFFFF', [0, 2.55, 0], .42), N('#FF8E2B', .08, .45, [0, 2.55, .55], [PI / 2, 0, 0], 8), ...[-.14, .14].map(x => S('#2B1A1A', [x, 2.68, .37], .055, undefined, 8)), C('#F2492F', .4, .1, [0, 2.17, 0], [PI / 2, 0, 0]), T('#3A4656', .3, .32, .5, [0, 3.1, 0]), T('#3A4656', .5, .5, .06, [0, 2.87, 0])],
    lampion: () => [T('#4A3B66', .07, .1, 4.4, [0, 2.2, 0], undefined, 8), Q('#4A3B66', 2.6, .09, .09, [0, 4.3, 0]), ...[[-1.1, '#FF6A4D'], [1.1, '#FFC629']].flatMap(([x, w]) => [S(w, [x, 3.55, 0], [.48, .56, .48], undefined, 16), T('#FFE9A8', .22, .22, .1, [x, 4.08, 0]), T('#FFE9A8', .22, .22, .1, [x, 3.02, 0]), T(w, .03, .06, .4, [x, 2.8, 0], undefined, 6)])],
    lolipop: () => [T('#FFF8EC', .1, .1, 3.2, [0, 1.6, 0], undefined, 10), T('#FF6A9A', 1.15, 1.15, .4, [0, 3.7, 0], [PI / 2, 0, 0], 30), ...[.9, .58, .27].map((r, i) => C(i % 2 ? '#FFC629' : '#FFFFFF', r, .13, [0, 3.7, .18], undefined, undefined, 28))],
    permen: () => [[0, .75, 0, .75, '#8765E6'], [1.35, .5, .3, .5, '#1FB3A6'], [-1.2, .5, .2, .5, '#FFC21F']].flatMap(([x, y, z, r, w]) => [S(w, [x, y, z], r, undefined, 18), C('#FFFFFF', r * .99, r * .1, [x, y, z], [0, .5, .4])])
  };

  const langit = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, bintang: { value: 0 }, t: K.waktu },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 a, b; uniform float bintang, t; float h(vec2 v){ return fract(sin(dot(v, vec2(12.98, 78.23))) * 43758.5); }
      void main(){ vec3 n = normalize(p); vec3 c = mix(a, b, smoothstep(.0, .55, n.y)); if (bintang > 0.) { vec2 q = vec2(atan(n.x, -n.z) * 26., n.y * 34.), g = floor(q), f = fract(q) - .5; float r = h(g); float s = step(.72, r) * smoothstep(.16 * r, 0., length(f - (vec2(h(g + 3.), h(g + 7.)) - .5) * .6)); c += s * bintang * (.6 + .4 * sin(t * 2. + r * 60.)) * smoothstep(.02, .2, n.y); }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  langit.renderOrder = -10;
  const bahanAir = new THREE.ShaderMaterial({ uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, k: { value: new THREE.Color() }, t: K.waktu },
    vertexShader: 'varying vec3 p; varying float j; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; vec4 v = viewMatrix * w; j = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `varying vec3 p; varying float j; uniform vec3 a, b, k; uniform float t;
      void main(){ vec2 q = p.xz; float x = sin(q.x * 1.7 + sin(q.y * .8 + t * .9) * 1.3) + sin(q.y * 1.3 - t * 1.6 + sin(q.x * 1.1) * 1.2); float g = smoothstep(1.35, 1.6, x); vec3 c = mix(a, b, .35 + .22 * sin(q.y * .35 + t * .5) + .12 * x); c = mix(c, vec3(1.), g * .55);
        gl_FragColor = vec4(mix(c, k, smoothstep(40., 120., j)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  let grup, matahari, hemi, awan, jatuh, daftarJ = [], tema; const bantu = new THREE.Object3D();
  K.buatDunia = adegan => {
    adegan.add(langit); adegan.fog = new THREE.Fog('#fff', 45, 150);
    matahari = K.matahari = new THREE.DirectionalLight('#fff', 3); matahari.castShadow = true; matahari.shadow.mapSize.setScalar(K.hemat ? 1024 : 2048); Object.assign(matahari.shadow.camera, { left: -19, right: 19, top: 17, bottom: -17, near: 1, far: 80 }); matahari.shadow.camera.updateProjectionMatrix(); matahari.shadow.normalBias = .04; matahari.shadow.radius = 3;
    matahari.position.set(-16, 34, 20); hemi = new THREE.HemisphereLight('#fff', '#ccc', 1); adegan.add(matahari, matahari.target, hemi);
    jatuh = new THREE.InstancedMesh(new THREE.CircleGeometry(.1, 7), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 70); jatuh.frustumCulled = false; adegan.add(jatuh);
    const r = acakBenih(5); daftarJ = Array.from({ length: 70 }, () => [r() * 40 - 20, r() * 16, r() * 36 - 18, r()]);
  };
  const buang = g => { g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); g.removeFromParent(); };
  let kunci = '';
  // Taman bundar dengan petak rel di tengah. sx, sz: setengah ukuran petak. sisa: tempat wahana [x, z, jari-jari]
  K.pasangTema = (adegan, d, sx, sz, sisa = []) => {
    const k = [d, sx, sz, ...sisa].join(); if (k === kunci) return; kunci = k;
    if (grup) buang(grup); grup = new THREE.Group(); adegan.add(grup); const X = tema = K.TEMA[d], r = acakBenih(d * 97 + 11), LUAS = X.laut ? Math.max(sx, sz) + 15 : 150;
    langit.material.uniforms.a.value.set(X.langit[0]); langit.material.uniforms.b.value.set(X.langit[1]); langit.material.uniforms.bintang.value = X.malam ? 1 : 0;
    adegan.fog.color.set(X.langit[0]); matahari.color.set(X.matahari[0]); matahari.intensity = X.matahari[1]; hemi.color.set(X.hemi[0]); hemi.groundColor.set(X.hemi[1]); hemi.intensity = X.hemi[2];
    const w1 = campur(X.rumput[1], X.rumput[0]), geoT = new THREE.CircleGeometry(1, 72).rotateX(-PI / 2), cincin = new THREE.RingGeometry(.0001, Math.min(LUAS, 46), 72, 40).rotateX(-PI / 2);
    const tanah = [B(cincin, (x, y, z) => w1(.5 + .32 * Math.sin(x * .55 + Math.sin(z * .4) * 1.4) + .25 * Math.sin(z * .7 + x * .2)))]; if (!X.laut) tanah.push(B(geoT, w1(.5), [0, -.04, 0], undefined, [LUAS, 1, LUAS]));
    K.jala(tanah, grup).castShadow = false;
    if (X.laut) { bahanAir.uniforms.a.value.set(X.air[0]); bahanAir.uniforms.b.value.set(X.air[1]); bahanAir.uniforms.k.value.set(X.langit[0]); const m = new THREE.Mesh(new THREE.CircleGeometry(170, 48).rotateX(-PI / 2), bahanAir); m.position.y = -.12; grup.add(m); }
    // Jalan setapak mengelilingi petak rel, dengan cabang ke tiap wahana
    const jl = [], jy = .02, J = (w, t, x, z) => jl.push(B(new THREE.PlaneGeometry(w, t).rotateX(-PI / 2), X.jalan, [x, jy, z])), q = 1.7, ax = sx + 1.6, az = sz + 1.6;
    J(ax * 2 + q, q, 0, -az); J(ax * 2 + q, q, 0, az); J(q, az * 2 - q, -ax, 0); J(q, az * 2 - q, ax, 0); J(2.4, 16, 0, az + 8.8);
    sisa.forEach(([x, z, R]) => { jl.push(B(new THREE.CircleGeometry(R + .5, 40).rotateX(-PI / 2), X.jalan, [x, jy + .004, z])); if (Math.abs(x) > ax) J(Math.abs(x) - ax, 1.3, Math.sign(x) * (Math.abs(x) + ax) / 2, K.batas(z, -az, az)); if (Math.abs(z) > az) J(1.3, Math.abs(z) - az, x, Math.sign(z) * (Math.abs(z) + az) / 2); });
    const mj = K.jala(jl, grup, K.bahanLengkung(K.bahanDasar({ vertexColors: true, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); mj.castShadow = false;
    // Bukit di sekeliling, jadi pemandangan dari atas kereta selalu penuh
    const bk = [], wg = campur(X.gunung[0], X.gunung[1]), wj = campur(X.jauh[0], X.jauh[1]);
    for (let i = 0; i < 22; i++) { const u = (i + r() * .6) / 22 * PI * 2, R = 9 + r() * 7, T0 = 4 + r() * 5, D = 54 + r() * 9; if (!X.laut || i % 5 === 0) bk.push(B(new THREE.SphereGeometry(1, 20, 12), (p, y) => wg(y * 1.1), [Math.cos(u) * D, -1, Math.sin(u) * D], [0, -u + PI / 2, 0], [R, T0, 7])); const v = u + .14, E = 96; bk.push(B(X.kota || X.bulan ? new THREE.SphereGeometry(1, 16, 10) : new THREE.ConeGeometry(1, 2, 7, 4), (p, y) => wj(y * .8 + .3), [Math.cos(v) * E, 2, Math.sin(v) * E], [0, r() * 3, 0], [14 + r() * 8, 9 + r() * 9, 12])); }
    if (X.kota) for (let i = 0; i < 44; i++) { const h = 6 + r() * 11, u = i / 44 * PI * 2, D = 60 + r() * 12; bk.push(Q(['#B9CBEA', '#C9D8F2', '#A9BEE2'][i % 3], 3 + r() * 2, h, 3, [Math.cos(u) * D, h / 2, Math.sin(u) * D], [0, -u, 0], 0)); }
    K.jala(bk, grup).castShadow = false;
    if (X.bulan) { const bumi = K.jala([B(new THREE.SphereGeometry(6, 36, 24), (x, y, z) => { const n = Math.sin(x * .9 + 1) + Math.sin(y * 1.1 + x * .5) + Math.sin(z * .8 - y * .6); return n > .55 ? '#5CC46B' : y > 5.1 || y < -5.2 ? '#ffffff' : '#3B8DEB'; })], grup, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#223', fog: false })); bumi.position.set(-26, 26, -80); bumi.castShadow = false; grup.userData.bumi = bumi; }
    // Tanaman: makin jauh makin tinggi, supaya tidak menutupi rel
    const letak = X.isi.map(() => []), bebas = (x, z, j) => (Math.abs(x) > sx + 2.6 + j || Math.abs(z) > sz + 2.6 + j) && !sisa.some(([a, b, R]) => Math.hypot(x - a, z - b) < R + 1 + j) && !(z > 0 && Math.abs(x) < 1.9 + j) && !(sisa.length && z < -sz && z > -sz - 6 && Math.abs(x) < sx + 8);
    for (let i = 0; i < 170; i++) { const u = r() * PI * 2, D = 9 + Math.sqrt(r()) * 34, x = Math.cos(u) * D * 1.1, z = Math.sin(u) * D, dekat = Math.max(Math.abs(x) - sx, Math.abs(z) - sz) < 6, j = Math.floor(r() * 4), s = dekat ? .42 + r() * .16 : .8 + r() * .5; if (Math.hypot(x, z) > LUAS - 2.5 || !bebas(x, z, dekat ? .3 : 1)) continue; letak[j].push([x, 0, z, r() * 6, s]); }
    X.isi.forEach((n, i) => { if (letak[i].length) K.banyak(K.gabung(ISI[n](X)), n === 'palem' || n === 'payung' ? K.bahanDua : K.bahanUmum, n === 'gedung' ? letak[i].filter(p => p[4] > .7).map(p => [p[0], 0, p[2], 0, p[4] * .7]) : n === 'boneka' ? letak[i].slice(-7) : letak[i], grup); });
    if (X.bunga.length) X.bunga.forEach(w => { const p = []; for (let i = 0; i < 60; i++) { const x = (r() * 2 - 1) * 22, z = (r() * 2 - 1) * 20; if (bebas(x, z, -.2) && Math.hypot(x, z) < LUAS - 2) p.push([x, 0, z, r() * 6, .8 + r() * .6]); } if (p.length) K.banyak(K.gabung([T('#3c8f3f', .025, .03, .36, [0, .18, 0], undefined, 5), ...[0, 1, 2, 3, 4].map(k => B(new THREE.SphereGeometry(.12, 6, 4), w, [Math.cos(k * 1.257) * .15, .38, Math.sin(k * 1.257) * .15], undefined, [1, .5, 1])), B(new THREE.SphereGeometry(.09, 6, 4), '#ffc629', [0, .42, 0])]), K.bahanUmum, p, grup, false); });
    awan = null; if (X.awan) { awan = new THREE.Group(); const bA = new THREE.MeshLambertMaterial({ color: X.awan, emissive: X.awan, emissiveIntensity: .25, fog: false }), geo = K.gabung([[0, 0, 0, 1.7], [1.7, -.25, 0, 1.2], [-1.7, -.3, 0, 1.25], [.7, .75, 0, 1.15]].map(([x, y, z, q]) => new THREE.SphereGeometry(q, 16, 10).toNonIndexed().scale(1, .78, .8).translate(x, y, z))); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(geo, bA), u = i / 12 * PI * 2; m.position.set(Math.cos(u) * 62, 20 + r() * 12, Math.sin(u) * 62); m.rotation.y = -u + PI / 2; m.scale.setScalar(1.1 + r()); awan.add(m); } grup.add(awan); }
    jatuh.visible = !!X.jatuh; if (X.jatuh) jatuh.material.color.set(X.jatuh);
  };
  K.isiTema = d => K.TEMA[d].isi; K.tanaman = (n, d) => ISI[n](K.TEMA[d]);
  K.gerakDunia = t => {
    K.waktu.value = t; if (awan) awan.rotation.y = t * .004;
    if (grup?.userData.bumi) grup.userData.bumi.rotation.y = t * .06;
    if (jatuh.visible) { daftarJ.forEach(([x, y, z, q], i) => { const h = (y + (tema.naik ? t * (.25 + q * .3) : -t * (.7 + q * .6))) % 16, H = (h + 16) % 16; bantu.position.set(x + Math.sin(t * .8 + i) * .8, H, z); bantu.rotation.set(t + i, t * .7 + i, 0); bantu.scale.setScalar((.6 + q * .7) * Math.min(1, H, (16 - H) / 3)); bantu.updateMatrix(); jatuh.setMatrixAt(i, bantu.matrix); }); jatuh.instanceMatrix.needsUpdate = true; }
  };
})();
