// Pulau, laut, langit, tanaman, dan jembatan.
'use strict';
(() => {
  // Letak buah/teman/jamur memakai koordinat lokal pulau. -z = menjauhi kamera.
  K.pulau = [
    { x: 0, z: 0, r: 12, f: .4, teman: [-3, -3.2], jamur: [-7.2, .4],
      palem: [[-8.2, -5], [8.6, -2.5], [-4.8, -8.7], [6.6, -7.4], [9.2, 3.8], [-9.2, 4.2]], pohon: [[-7, -7.2], [8.4, -5.2]],
      buah: { pisang: [[-6, 3.6], [6, 2], [5.4, -4.6]] } },
    { x: 4, z: -31, r: 13, f: 2.1, teman: [4, -2.5], jamur: [-4.6, .6],
      palem: [[-10, 1.5], [10.3, 1], [8, -8], [-9, -6], [-10, 5]], pohon: [[6, -9.6], [-6.6, -8.8], [10, -4.8], [9.6, 5]],
      buah: { semangka: [[-7.4, 3.8], [7, 4.8], [-6.6, -5], [1.4, -7.6]], pisang: [[1.8, 4], [7.8, -4]] } },
    { x: -2, z: -64, r: 14, f: 4.4, teman: [0, -3.2], jamur: [6, .4],
      palem: [[-11, 1], [11.4, 1.5], [9, -8.6], [-9.5, -7.5], [-5, -11.3], [-10.5, 6]], pohon: [[4.6, -11], [0, -11.8], [-11.6, -3.5], [11.6, -4]],
      buah: { mangga: [[-7.6, 2.4], [7.6, -5]], rambutan: [[8.4, 4.8], [-6.4, -6], [-2.6, 6]], semangka: [[2.8, -8]], pisang: [[-9, -1.4]] } }
  ];
  const tepi = (p, a) => p.r * (1 + .06 * Math.sin(3 * a + p.f) + .035 * Math.sin(5 * a + 2 * p.f));

  // Tinggi tanah. 0 = permukaan laut.
  K.tanah = (x, z) => {
    let h = -3;
    for (const p of K.pulau) {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
      if (d > p.r + 7) continue;
      const m = tepi(p, Math.atan2(dz, dx)) - d;
      let t = m > 0 ? 1.25 * (1 - Math.exp(-.42 * m)) : m * .525;
      t += K.halus(1, 6, m) * (.28 * Math.sin(x * .45 + p.f) * Math.cos(z * .5 - p.f) + .1);
      h = Math.max(h, t);
    }
    return Math.max(h, -3);
  };

  // Jembatan lurus sepanjang z; ujungnya dicari di tanah yang cukup tinggi.
  K.jembatan = [[2, -15.5], [1, -47.5]].map(([x, tengah]) => {
    let z1 = tengah, z2 = tengah;
    while (K.tanah(x, z1) < .55) z1 += .1;
    while (K.tanah(x, z2) < .55) z2 -= .1;
    z1 += .5; z2 -= .5;
    return { x, z1, z2, h1: K.tanah(x, z1) + .06, h2: K.tanah(x, z2) + .06, buka: 0 };
  });
  K.tinggiJembatan = (j, z) => { const t = (j.z1 - z) / (j.z1 - j.z2); return j.h1 + (j.h2 - j.h1) * t + Math.sin(t * Math.PI) * .75; };
  K.lantai = (x, z) => {
    let h = K.tanah(x, z);
    for (const j of K.jembatan)
      if (j.buka >= 1 && Math.abs(x - j.x) < 1.15 && z < j.z1 && z > j.z2) h = Math.max(h, K.tinggiJembatan(j, z));
    return h;
  };

  // Jalan setapak: titik mulai/jembatan -> teman -> jembatan berikutnya
  const jalan = [];
  K.pulau.forEach((p, i) => {
    const masuk = i ? [K.jembatan[i - 1].x, K.jembatan[i - 1].z2] : [0, 6.5], t = [p.x + p.teman[0], p.z + p.teman[1] + 1.6];
    jalan.push([masuk, t]);
    if (i < 2) jalan.push([t, [K.jembatan[i].x, K.jembatan[i].z1]]);
  });
  const jarakJalan = (x, z) => {
    let m = 99;
    for (const [[ax, az], [bx, bz]] of jalan) {
      const ux = bx - ax, uz = bz - az, t = K.batas(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1);
      m = Math.min(m, Math.hypot(x - ax - ux * t, z - az - uz * t));
    }
    return m + .25 * Math.sin(x * 1.9 + z) + .15 * Math.sin(z * 2.7);
  };

  K.halangan = []; // lingkaran yang tidak bisa ditembus: {x, z, r}

  K.buatDunia = adegan => {
    adegan.fog = new THREE.Fog('#c9edec', 38, 95);
    const langit = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying float y;
        void main(){
          // warna cakrawala sama dengan kabut supaya laut dan langit menyatu
          vec3 c = mix(vec3(.584,.847,.839), vec3(.09,.44,.78), smoothstep(.02,.5,y));
          c = mix(c, vec3(1.,.86,.66), .55 * smoothstep(.02,.1,y) * smoothstep(.26,.1,y));
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`
    }));
    adegan.add(langit);
    K.langit = langit;

    adegan.add(new THREE.HemisphereLight('#d4f1ff', '#b98f5a', 1.5));
    const matahari = new THREE.DirectionalLight('#ffe2b0', 3.1);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    Object.assign(matahari.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 70 });
    matahari.shadow.bias = -.0006; matahari.shadow.normalBias = .04; matahari.shadow.radius = 4;
    adegan.add(matahari, matahari.target);
    K.matahari = matahari;

    // Tanah
    const pasir = new THREE.Color('#FFD995'), basah = new THREE.Color('#EDBE78'), rumput1 = new THREE.Color('#74C856'), rumput2 = new THREE.Color('#58B24A'), tapak = new THREE.Color('#e6c07c');
    for (const p of K.pulau) {
      const cincin = 64, ruas = 128, pos = [], warna = [], idx = [], c = new THREE.Color();
      for (let i = 0; i <= cincin; i++) for (let j = 0; j <= ruas; j++) {
        const a = j / ruas * Math.PI * 2, d = i / cincin * (p.r + 6.5);
        const x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, y = K.tanah(x, z);
        pos.push(x, y, z);
        const bercak = .5 + .5 * Math.sin(x * .8 + Math.sin(z * .6) * 2) * Math.cos(z * .7);
        c.copy(basah).lerp(pasir, K.halus(-.1, .28, y));
        c.lerp(rumput1.clone().lerp(rumput2, bercak * .8), K.halus(.62, .8, y + .07 * Math.sin(x * 3) * Math.cos(z * 3)));
        c.lerp(tapak, (1 - K.halus(.65, 1.05, jarakJalan(x, z))) * K.halus(.5, .8, y));
        warna.push(c.r, c.g, c.b);
        if (i < cincin && j < ruas) { const k = i * (ruas + 1) + j, l = k + ruas + 1; idx.push(k, k + 1, l, k + 1, l + 1, l); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3));
      g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }));
      m.receiveShadow = true;
      adegan.add(m);
    }

    // Laut: makin dekat pulau makin muda, dengan buih yang bergerak
    const laut = new THREE.Mesh(new THREE.PlaneGeometry(320, 320).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, fog: true,
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uWaktu: K.waktu, uP: { value: K.pulau.map(p => new THREE.Vector4(p.x, p.z, p.r, p.f)) } },
      vertexShader: `varying vec3 vW;
        #include <fog_pars_vertex>
        void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
        }`,
      fragmentShader: `varying vec3 vW; uniform float uWaktu; uniform vec4 uP[3];
        #include <common>
        #include <fog_pars_fragment>
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        void main(){
          float d = 99.;
          for (int i = 0; i < 3; i++) { vec2 q = vW.xz - uP[i].xy; float a = atan(q.y, q.x), f = uP[i].w;
            d = min(d, length(q) - uP[i].z * (1. + .06*sin(3.*a+f) + .035*sin(5.*a+2.*f))); }
          vec2 p = vW.xz; float t = uWaktu;
          float r1 = n(p*.55 + vec2(t*.35, t*.2)), r2 = n(p*1.1 - vec2(t*.3, -t*.25));
          vec3 c = mix(vec3(.2,.76,.68), vec3(.02,.44,.54), smoothstep(0., 9., d + r1*2.));
          float kaustik = 1. - abs(r1 - r2) * 3.2;
          c += vec3(.35,.5,.42) * smoothstep(.72, 1., kaustik) * .5;
          float buih = smoothstep(.35, 0., abs(d - .55 - .3*sin(t*.9) - r1*.7)) * .95;
          buih = max(buih, smoothstep(.16, 0., abs(d - 1.9 - .4*sin(t*.9+1.) - r2*.9)) * .6);
          c = mix(c, vec3(1.), buih);
          float kilau = smoothstep(.9, .97, n(p*2.6 + t*.5) * (.55 + .5*r2)) ;
          c += kilau * .8;
          gl_FragColor = vec4(c, clamp(mix(.55, .97, smoothstep(0., 3., d)) + buih, 0., 1.));
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`
    }));
    adegan.add(laut);

    // ---------- Tanaman ----------
    const batang = [], daun = [], kurva = [[0, 0], [.16, 1.2], [.5, 2.5], [1.0, 3.7]];
    const lurus = new THREE.CatmullRomCurve3(kurva.map(([x, y]) => new THREE.Vector3(x, y, 0)));
    for (let i = 0; i < 11; i++) {
      const t = i / 10, q = lurus.getPoint(t), s = lurus.getTangent(t);
      batang.push(K.bagian(K.tabung(.2 - t * .06, .15 - t * .05, .4, 10), i % 2 ? '#a9764a' : '#bd8b5a', q.toArray(), [0, 0, -Math.atan2(s.x, s.y)]));
    }
    for (let i = 0; i < 3; i++) batang.push(K.bagian(K.bola(.2, 12), '#7a4a26', [1 + Math.cos(i * 2.1) * .22, 3.55, Math.sin(i * 2.1) * .22]));
    for (let i = 0; i < 9; i++) {
      const g = new THREE.PlaneGeometry(2.3, .74, 10, 2).rotateX(-Math.PI / 2).translate(1.15, 0, 0), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k), z = p.getZ(k), t = x / 2.3;
        p.setXYZ(k, x * (1 - t * .15), .55 * Math.sin(t * 2.2) - t * t * 1.35 - Math.abs(z) * .5, z * Math.sin(Math.min(1, t * 1.25 + .12) * Math.PI * .93) * 1.25);
      }
      g.computeVertexNormals();
      daun.push(K.bagian(g, x => new THREE.Color('#2f9a48').lerp(new THREE.Color('#8fd455'), x / 2.3), [1, 3.75, 0], [0, i * Math.PI * 2 / 9 + (i % 2) * .15, i % 2 ? .12 : -.12]));
    }
    const palem = [], pohon = [], batu = [], semak = [], bunga = [], rumput = [], jamur = [];
    const taruh = (daftar, x, z, s, r, putar = K.acak() * 6.28) => { daftar.push([x, K.tanah(x, z) - .04, z, putar, s]); if (r) K.halangan.push({ x, z, r }); };
    for (const p of K.pulau) {
      p.palem.forEach(([x, z]) => taruh(palem, p.x + x, p.z + z, .95 + K.acak() * .3, .45));
      p.pohon.forEach(([x, z]) => taruh(pohon, p.x + x, p.z + z, .95 + K.acak() * .35, .6));
      taruh(jamur, p.x + p.jamur[0], p.z + p.jamur[1], 1, 0);
      const penting = [p.teman, p.jamur, ...Object.values(p.buah).flat(), ...p.palem, ...p.pohon].map(([x, z]) => [p.x + x, p.z + z]);
      const lega = (x, z, j) => penting.every(q => Math.hypot(q[0] - x, q[1] - z) > j) && jarakJalan(x, z) > j;
      const sebar = (n, j, min, isi) => {
        for (let i = 0, c = 0; c < n && i < n * 12; i++) {
          const a = K.acak() * 6.283, d = Math.sqrt(K.acak()) * p.r, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d;
          if (K.tanah(x, z) > min && lega(x, z, j)) { isi(x, z); c++; }
        }
      };
      sebar(5, 1.9, .3, (x, z) => {
        // jangan membuat celah sempit di antara batu dan benda lain
        if (K.halangan.some(h => Math.hypot(h.x - x, h.z - z) < h.r + 1.9) || Math.hypot(p.x + p.teman[0] - x, p.z + p.teman[1] - z) < 3.6) return; taruh(batu, x, z, .6 + K.acak() * .5, .6); penting.push([x, z]); });
      sebar(11, 1.5, .85, (x, z) => { taruh(semak, x, z, .6 + K.acak() * .5, 0); penting.push([x, z]); });
      sebar(60, 1, .85, (x, z) => taruh(bunga, x, z, .8 + K.acak() * .6, 0));
      sebar(1500, .55, .84, (x, z) => taruh(rumput, x, z, .7 + K.acak() * .7, 0));
    }
    K.banyak(K.gabung(batang), K.bahanDaun, palem, adegan);
    K.banyak(K.gabung(daun), K.bahanDaun, palem, adegan);

    const rimbun = (daftar, atas, bawah) => daftar.map(([x, y, z, r]) => K.bagian(new THREE.IcosahedronGeometry(r, 3), (a, b) => new THREE.Color(bawah).lerp(new THREE.Color(atas), b / r * .5 + .5), [x, y, z]));
    K.banyak(K.gabung([K.bagian(K.tabung(.2, .32, 1.7, 12), '#96643b', [0, .85, 0]), K.bagian(K.kapsul(.1, .7), '#96643b', [.35, 1.6, 0], [0, 0, -.8]),
      ...rimbun([[0, 2.7, 0, 1.15], [.95, 2.3, .2, .75], [-.85, 2.35, .3, .8], [.2, 2.4, -.8, .8], [.1, 3.5, .1, .75]], '#9be05a', '#2f8f47')]), K.bahanDaun, pohon, adegan);
    K.banyak(K.gabung(rimbun([[0, .35, 0, .6], [.55, .25, .1, .42], [-.5, .28, .15, .45]], '#8fd85a', '#2f8f47')), K.bahanDaun, semak, adegan);
    const batuan = new THREE.IcosahedronGeometry(.6, 1);
    K.banyak(K.gabung([K.bagian(batuan, '#aab4b0', [0, .2, 0], [.3, 0, .2], [1.1, .8, .9]), K.bagian(batuan, '#93a09e', [.6, .1, .25], [0, .8, 0], [.5, .45, .5])]), K.bahan({ flatShading: true }), batu, adegan);
    const kelopak = [K.bagian(K.tabung(.015, .02, .34, 5), '#3c8f3f', [0, .17, 0]), K.bagian(K.bola(.055, 8), '#ffc629', [0, .37, 0])];
    for (let i = 0; i < 5; i++) kelopak.push(K.bagian(K.bola(.08, 8), '#ffffff', [Math.cos(i * 1.257) * .1, .35, Math.sin(i * 1.257) * .1], [0, 0, 0], [1, .4, 1]));
    const mBunga = K.banyak(K.gabung(kelopak), K.bahanDaun, bunga, adegan, false);
    ['#ffffff', '#FF6FA3', '#FFC629', '#c9a2ff'].forEach((w, k) => { for (let i = k; i < bunga.length; i += 4) mBunga.setColorAt(i, new THREE.Color(w)); });

    // Rumput: tiga helai per rumpun, normal ke atas supaya menyatu dengan tanah
    const helai = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-.045, 0, 0, .045, 0, 0, .05, .32, .05], 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(6, 2));
      helai.push(K.bagian(g, (x, y) => y > .1 ? '#a6e060' : '#58b047', [Math.cos(i * 1.7) * .09, 0, Math.sin(i * 1.7) * .09], [0, i * 1.7, 0]));
    }
    K.banyak(K.gabung(helai), K.bahan({ side: THREE.DoubleSide, roughness: 1 }, .55), rumput, adegan, false);

    // Jamur pantul
    const tutul = [[0, .98, 0, .2], [.5, .82, .2, .14], [-.42, .84, .32, .15], [.05, .82, -.52, .14], [-.3, .85, -.4, .1], [.25, .8, .56, .12]];
    const geoJamur = K.gabung([K.bagian(K.tabung(.24, .34, .6, 16), '#fff0d2', [0, .3, 0]), K.bagian(new THREE.SphereGeometry(.88, 28, 12, 0, 6.3, 0, 1.6), '#F2553D', [0, .46, 0], [0, 0, 0], [1, .6, 1]),
      K.bagian(K.tabung(.86, .3, .16, 24), '#ffd9a8', [0, .42, 0]), ...tutul.map(([x, y, z, r]) => K.bagian(K.bola(r, 12), '#fff', [x, y, z], [z, 0, -x], [1, .3, 1]))]);
    K.jamur = jamur.map(([x, y, z]) => {
      const m = new THREE.Mesh(geoJamur, K.bahanUmum); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; adegan.add(m);
      return { x, y, z, m, pegas: 0 };
    });

    // Jembatan: papan muncul satu per satu
    for (const j of K.jembatan) {
      const n = Math.round((j.z1 - j.z2) / .52), g = new THREE.Group(); adegan.add(g);
      j.papan = [];
      for (let i = 0; i < n; i++) {
        const z = j.z1 - (i + .5) * (j.z1 - j.z2) / n, y = K.tinggiJembatan(j, z);
        const b = [K.bagian(new THREE.BoxGeometry(2.5, .12, .44), i % 2 ? '#d79a5b' : '#c58448', [0, -.06, 0])];
        for (const s of [-1, 1]) {
          b.push(K.bagian(new THREE.BoxGeometry(.09, .09, .54), '#f3dcae', [s * 1.2, .62, 0]));
          if (i % 3 === 1 || i === 0 || i === n - 1) b.push(K.bagian(K.tabung(.08, .1, 1, 10), '#9c6335', [s * 1.2, .25, 0]), K.bagian(K.bola(.12, 10), '#ffc629', [s * 1.2, .8, 0]));
        }
        const m = K.jala(b, g); m.position.set(j.x, y, z); j.papan.push(m);
      }
    }

    // Awan dan kupu-kupu
    const gumpal = [[0, 0, 0, 1.5], [1.6, -.2, .2, 1.1], [-1.5, -.25, 0, 1.15], [.5, .7, -.2, 1.1], [2.6, -.5, 0, .7], [-2.6, -.5, .1, .7]];
    const titik = []; for (let i = 0; i < 16; i++) titik.push([-60 + i * 8 + K.acak() * 5, 11 + K.acak() * 9, -35 - K.acak() * 75, 0, 1 + K.acak() * 1.3]);
    K.awan = K.banyak(K.gabung(gumpal.map(([x, y, z, r]) => K.bagian(K.bola(r, 18), '#ffffff', [x, y, z], [0, 0, 0], [1, .8, 1]))),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#cfe6ee', emissiveIntensity: .5, fog: false }), titik, adegan, false);
    const sayap = K.gabung([K.bagian(new THREE.CircleGeometry(.12, 12), '#fff', [.12, .06, 0], [0, 0, .6], [1.25, .85, 1]), K.bagian(new THREE.CircleGeometry(.085, 12), '#ffe9b8', [.085, -.07, 0], [0, 0, -.5], [1.1, .85, 1])]).rotateX(-Math.PI / 2);
    const badanKupu = K.gabung([K.bagian(K.kapsul(.018, .18), '#3a2420', [0, .02, 0], [Math.PI / 2, 0, 0])]);
    K.kupu = [];
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group(), b = new THREE.MeshStandardMaterial({ vertexColors: true, color: ['#ff7a59', '#ffd34d', '#8f7bff'][i % 3], side: THREE.DoubleSide });
      const a = new THREE.Mesh(sayap, b), c = new THREE.Group(); c.add(new THREE.Mesh(sayap, b)); c.scale.x = -1; g.add(a, c, new THREE.Mesh(badanKupu, K.bahanUmum)); adegan.add(g);
      const p = K.pulau[i % 3]; K.kupu.push({ g, a, c, x: p.x + (K.acak() - .5) * 12, z: p.z + (K.acak() - .5) * 12, f: i * 2 });
    }
  };

  K.gerakDunia = (dt, t) => {
    K.awan.position.x = Math.sin(t * .02) * 14;
    for (const k of K.kupu) {
      const x = k.x + Math.sin(t * .5 + k.f) * 2.6, z = k.z + Math.cos(t * .37 + k.f) * 2.6, s = Math.sin(t * 16 + k.f) * .9;
      k.g.position.set(x, Math.max(K.tanah(x, z), 0) + 1.3 + Math.sin(t * 1.9 + k.f) * .35, z);
      k.g.rotation.set(.7, t * .5 + k.f, 0, 'YXZ'); k.a.rotation.z = s; k.c.rotation.z = s;
    }
    for (const j of K.jamur) { j.pegas = Math.max(0, j.pegas - dt * 1.6); const s = Math.sin(j.pegas * 22) * j.pegas * .35; j.m.scale.set(1 + s, 1 - s, 1 + s); }
    for (const j of K.jembatan) j.papan.forEach((m, i) => {
      const u = K.batas(j.buka * (j.papan.length + 4) - i, 0, 4) / 4;
      m.visible = u > 0; m.scale.setScalar(Math.max(.001, u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 9) : 1));
    });
  };
})();
