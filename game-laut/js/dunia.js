// Pemandangan 10 perairan: air, dasar laut, karang, rumput laut, gelembung, sinar matahari, dan kawanan ikan kecil.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, { S, G, selang } = K.A;
  // air: [dekat permukaan, dalam], pasir: [terang, gelap], isi: karang yang tumbuh, warna: warna karang
  const biasa = { air: ['#7FE3EE', '#1B86C4'], pasir: ['#FFE9BC', '#E9C78C'], batu: ['#8FA3AE', '#5E7684'], rumput: ['#A6DB5A', '#2F9A5C'], ikan: '#FFD54A', sinar: .13, terang: 2.5, hemi: ['#d8f6ff', '#8fb7b0', 1.25] };
  K.TEMA = [
    { ...biasa, isi: ['otak', 'jari', 'meja', 'rusa'], warna: [['#FF8FA8', '#E05F86'], ['#FFCF40', '#FFF0B0'], ['#B06BF0', '#8443C9'], ['#FF8A3D', '#FFD3A8']] },
    { ...biasa, isi: ['tabung', 'otak', 'rusa', 'meja'], air: ['#96EEDD', '#1C93B0'], ikan: '#FF8FB3', warna: [['#FF8FA8', '#FFD0DC'], ['#7FD98F', '#3FA66B'], ['#FFC23D', '#FFF0B0'], ['#38BDE8', '#1F8FBF']] },
    { ...biasa, isi: ['meja', 'kipas', 'jari', 'otak'], air: ['#A4F0E4', '#239CC9'], pasir: ['#FFF3D2', '#F0D6A0'], ikan: '#FF8A3D', warna: [['#FFA94D', '#E0772A'], ['#FF6F91', '#E0476F'], ['#B78CF5', '#E9DBFF'], ['#FFCF40', '#E3A21C']] },
    { ...biasa, isi: ['kipas', 'tabung', 'meja', 'batu'], air: ['#7CCBF2', '#1767B4'], ikan: '#FFFFFF', warna: [['#FF7A5C', '#D9523A'], ['#38BDE8', '#C9F3FF'], ['#7FD98F', '#3FA66B'], ['#fff', '#fff']] },
    { ...biasa, isi: ['rusa', 'otak', 'jari', 'tabung'], air: ['#8DF0D8', '#17A0A8'], pasir: ['#FFF0CC', '#EFCF98'], ikan: '#7D6BFF', warna: [['#38BDE8', '#D6F6FF'], ['#FFA94D', '#DB7527'], ['#FF6F91', '#FFD3DE'], ['#FFCF40', '#FF8E2B']] },
    { ...biasa, isi: ['otak', 'kipas', 'batu', 'rusa'], air: ['#9ADFE8', '#23759F'], pasir: ['#FFD9C9', '#E8AC98'], ikan: '#FF5E5E', warna: [['#FFCF40', '#E3A21C'], ['#B06BF0', '#8443C9'], ['#fff', '#fff'], ['#FF8FA8', '#FFDCE6']] },
    { ...biasa, isi: ['jari', 'meja', 'tabung', 'otak'], air: ['#B0F2CE', '#1B9C96'], ikan: '#38BDE8', warna: [['#FF8A3D', '#FFD3A8'], ['#7FD98F', '#3FA66B'], ['#B78CF5', '#7A4FCF'], ['#FF8FA8', '#E05F86']] },
    { ...biasa, isi: ['kipas', 'batu', 'rusa', 'tabung'], air: ['#5D9DDB', '#123F86'], pasir: ['#D9D2C4', '#A79C9A'], ikan: '#8FF0C8', terang: 2.1, sinar: .09, hemi: ['#c9e0ff', '#7f8fb8', 1.3], warna: [['#FF6F91', '#E0476F'], ['#fff', '#fff'], ['#FFCF40', '#FFF0B0'], ['#38BDE8', '#8443C9']] },
    { ...biasa, isi: ['batu', 'tabung', 'kipas', 'meja'], air: ['#6FA8E8', '#22459E'], pasir: ['#D8D3E8', '#A79FC4'], batu: ['#7F88B0', '#4F5784'], ikan: '#FFD54A', terang: 2.2, hemi: ['#d2dcff', '#8a8fc0', 1.3], warna: [['#fff', '#fff'], ['#FF8E2B', '#FFD24D'], ['#8FE3FF', '#3FB8E8'], ['#FF8FA8', '#E05F86']] },
    { ...biasa, isi: ['rusa', 'kipas', 'otak', 'jari'], air: ['#A8F2F0', '#1E8FD0'], pasir: ['#FFF3D6', '#F2D3A8'], ikan: '#FF8A3D', sinar: .16, warna: [['#FF6F91', '#FFD3DE'], ['#FFCF40', '#E99A1C'], ['#B06BF0', '#8443C9'], ['#38BDE8', '#C9F3FF']] }
  ];
  const acakBenih = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const campur = (a, b) => { const A = new THREE.Color(a), Z = new THREE.Color(b); return t => A.clone().lerp(Z, K.batas(t, 0, 1)); };
  const batuan = X => { const w = campur(X.batu[1], X.batu[0]), g = new THREE.SphereGeometry(1, 16, 12), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + .13 * Math.sin(x * 4 + y * 3) + .1 * Math.sin(z * 5 - y * 4); a.setXYZ(i, x * k, y * k * .8 + .3, z * k); } return [B(K.haluskan(g, 1.4), (x, y) => w(y * .7 + .3)), ...[[.5, .8, .5], [-.4, .95, .3], [.1, 1.1, -.2]].map(([x, y, z]) => S('#8FD98F', [x, y, z], [.24, .1, .2], undefined, 8))]; };
  const rumputLaut = X => { const w = campur(X.rumput[1], X.rumput[0]), b = []; for (let i = 0; i < 5; i++) { const a = i * 1.257, h = 2.2 + (i % 3) * .6, g = new THREE.PlaneGeometry(.26, h, 1, 9).translate(0, h / 2, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), u = y / h; p.setXYZ(k, p.getX(k) * (1 - u * .7) + Math.sin(y * 1.8 + i) * .14, y, Math.sin(y * 1.3 + i * 2) * .1); } g.computeVertexNormals(); b.push(B(g, (x, y) => w(y / h), [Math.cos(a) * .28, 0, Math.sin(a) * .28], [0, a, 0])); } return b; };

  let langit, matahari, hemi, grup, gelembung, sinar, kawanan, tema, lebarKini = 0; const bantu = new THREE.Object3D();
  // Tinggi dasar laut: rata di daerah bermain, berbukit di belakang
  K.tinggiDasar = (x, z) => { const k = K.halus(-3.5, -16, z); return k * (2.2 + Math.sin(x * .16) * 1.7 + Math.sin(x * .07 + z * .2) * 1.6) + Math.sin(x * .7 + z * .4) * .07 + Math.sin(z * 1.1 - x * .3) * .06; };
  K.buatDunia = adegan => {
    langit = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, k: { value: new THREE.Color() } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform vec3 a;uniform vec3 b;uniform vec3 k;void main(){float h=v.y;vec3 c=mix(k,b,smoothstep(.02,.1,h));c=mix(c,a,smoothstep(.06,.34,h));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); langit.renderOrder = -10; langit.frustumCulled = false; adegan.add(langit);
    adegan.fog = new THREE.Fog('#fff', 20, 80);
    matahari = K.matahari = new THREE.DirectionalLight('#fff7e0', 2.5); matahari.castShadow = true; matahari.shadow.mapSize.setScalar(K.hemat ? 1024 : 2048); Object.assign(matahari.shadow.camera, { left: -13, right: 13, top: 13, bottom: -8, near: 1, far: 50 }); matahari.shadow.normalBias = .05; matahari.shadow.radius = 4; hemi = new THREE.HemisphereLight('#fff', '#ccc', 1); adegan.add(matahari, matahari.target, hemi);
    const n = K.hemat ? 46 : 70, r = acakBenih(5); gelembung = new THREE.InstancedMesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshPhongMaterial({ color: '#ffffff', transparent: true, opacity: .42, shininess: 90, fog: false, depthWrite: false }), n); gelembung.frustumCulled = false; gelembung.userData.d = Array.from({ length: n }, () => [r() * 44, r() * 17, r() * 14 - 11, r()]); adegan.add(gelembung);
    // Berkas sinar dari permukaan
    const bs = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: .1 }, t: K.waktu }, vertexShader: 'varying vec2 u;varying float q;void main(){u=uv;q=modelMatrix[3].x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;varying float q;uniform float k;uniform float t;void main(){float s=sin(u.x*3.1416);gl_FragColor=vec4(1.,.98,.85,s*s*u.y*k*(.65+.35*sin(t*.7+q)));}' });
    sinar = new THREE.Group(); sinar.userData.b = bs; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4 + (i % 3) * 1.6, 30), bs); m.rotation.z = -.34 + (i % 3) * .04; m.position.set(0, 9, -5 - (i % 4) * 3.5); m.userData.x = i * 7; m.renderOrder = 2; sinar.add(m); } adegan.add(sinar);
    const gi = K.gabung([S('#ffffff', [0, 0, 0], [.13, .2, .36], undefined, 9), B(new THREE.ConeGeometry(.2, .26, 4), '#ffffff', [0, 0, -.4], [PI / 2, 0, 0], [.35, 1, 1]), S('#221d33', [.1, .05, .2], .045, undefined, 5), S('#221d33', [-.1, .05, .2], .045, undefined, 5)]);
    kawanan = new THREE.InstancedMesh(gi, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: .12 }), 36); kawanan.frustumCulled = false; adegan.add(kawanan);
  };
  const buang = g => { g.traverse(o => { if (o.geometry && !o.userData.bersama) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); g.removeFromParent(); }; K.buangBenda = buang;
  let kunci = '';
  // luas: panjang laut untuk menyelam; 0 berarti panggung kecil dengan bagian tengah kosong selebar `kosong`
  K.pasangTema = (adegan, d, luas = 0, kosong = 5) => {
    const k = [d, luas, kosong].join(); if (k === kunci) return; kunci = k; if (grup) buang(grup); grup = new THREE.Group(); adegan.add(grup); const X = tema = K.TEMA[d], r = acakBenih(d * 97 + luas), kabut = campur(X.air[1], X.air[0])(.42); lebarKini = luas;
    langit.material.uniforms.a.value.set(X.air[0]).lerp(new THREE.Color('#ffffff'), .35); langit.material.uniforms.b.value.set(X.air[0]).lerp(new THREE.Color(X.air[1]), .35); langit.material.uniforms.k.value.copy(kabut); adegan.fog.color.copy(kabut);
    matahari.intensity = X.terang; hemi.color.set(X.hemi[0]); hemi.groundColor.set(X.hemi[1]); hemi.intensity = X.hemi[2]; sinar.userData.b.uniforms.k.value = X.sinar; kawanan.material.color.set(X.ikan);
    const P = luas / 2 + 46, w = campur(X.pasir[1], X.pasir[0]), g = new THREE.PlaneGeometry(P * 2, 62, Math.round(P * (K.hemat ? 1 : 1.5)), K.hemat ? 34 : 50).rotateX(-PI / 2).translate(0, 0, -17), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, K.tinggiDasar(a.getX(i), a.getZ(i))); g.computeVertexNormals();
    const dasar = K.jala([B(g, (x, y, z) => w(.55 + .28 * Math.sin(x * .9 + Math.sin(z * .8) * 1.6) + .2 * Math.sin(z * 1.7 + x * .3)))], grup); dasar.castShadow = false;
    const letak = {}, taruh = (n, x, z, s) => (letak[n] ||= []).push([x, K.tinggiDasar(x, z) - .06, z, r() * 6, s]), W = luas / 2 + 16, n = Math.round(W * (K.hemat ? .62 : 1));
    const bebas = (x, z) => luas ? z < -2 || z > 3.6 : z < -6.2 || Math.abs(x) > kosong + 1.4 || false;
    for (let i = 0; i < n; i++) { const x = (r() * 2 - 1) * W, z = -2.4 - r() * 5; if (bebas(x, z)) taruh(X.isi[i % 4], x, z, .75 + r() * .7); }
    for (let i = 0; i < n; i++) { const x = (r() * 2 - 1) * (W + 8), z = -8 - r() * 12; taruh(X.isi[(r() * 4) | 0], x, z, 1.3 + r() * 1.3); }
    for (let i = 0; i < n * 1.1; i++) { const x = (r() * 2 - 1) * W, z = -2.2 - r() * 9; if (bebas(x, z)) taruh('rumput', x, z, .7 + r() * .7); }
    for (let i = 0; i < n * .45; i++) { const x = (r() * 2 - 1) * (W + 10), z = -5 - r() * 14; if (bebas(x, z)) taruh('batu', x, z, .7 + r() * 1.7); }
    if (!luas) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) taruh([...X.isi, 'rumput', 'batu'][i], s * (kosong + 2.2 + r() * 5), 2 - i * 1.4, .7 + r() * .5);
    X.isi.forEach((j, i) => { if (j !== 'batu' && letak[j]) K.banyak(K.gabung(K.bagianKarang(j, X.warna[i])), K.bahanDua, letak[j], grup).castShadow = !K.hemat; });
    if (letak.batu) K.banyak(K.gabung(batuan(X)), K.bahanUmum, letak.batu, grup).castShadow = !K.hemat; if (letak.rumput) K.banyak(K.gabung(rumputLaut(X)), K.bahanDaun, letak.rumput, grup, false);
    // Bukit batu jauh
    const bk = [], wb = campur(X.batu[1], X.air[0]); for (let i = 0; i < Math.ceil(W / 6); i++) { const x = (i / Math.ceil(W / 6) * 2 - 1) * (W + 26) + r() * 8, h = 5 + r() * 8; bk.push(B(new THREE.LatheGeometry([[4.5, -2], [3.6, h * .3], [2.9, h * .55], [2.2, h * .8], [1.2, h * .96], [0, h]].map(([x, y]) => new THREE.Vector2(x * (1 + r() * .3), y)), 13), (x, y) => wb(y / h * .5), [x, 0, -30 - r() * 9], [0, r() * 3, 0])); } K.jala(bk, grup).castShadow = false;
    // Bintang laut dan kerang kecil di pasir
    const hias = ['bintang', 'kerang'].map(n => K.buatSimbol(n)), pp = []; hias.forEach((h, q) => { const gg = h.children[0].geometry.clone().rotateX(-PI / 2 + .1).scale(.55, .55, .55), t = []; for (let i = 0; i < W * .35; i++) { const x = (r() * 2 - 1) * W, z = luas ? 1.4 + r() * 3 : 3.4 + r() * 2; if (luas || Math.abs(x) > kosong) t.push([x, K.tinggiDasar(x, z) + .08, z, r() * 6, .7 + r() * .5]); } if (t.length) K.banyak(gg, K.bahanUmum, t, grup, false); buang(h); });
  };
  const bungkus = (v, l) => ((v % l) + l) % l;
  // x: letak kamera, supaya gelembung, sinar, dan bayangan ikut bergeser
  K.gerakDunia = (t, x = 0) => {
    K.waktu.value = t; langit.position.x = x; matahari.position.set(x - 5, 20, 9); matahari.target.position.set(x, 2, 0);
    const G2 = gelembung.userData.d; G2.forEach(([a, b, z, q], i) => { const y = bungkus(b + t * (.5 + q * .8), 17); bantu.position.set(x + bungkus(a + Math.sin(t * 1.2 + i) * .3 - x, 44) - 22, y, z); bantu.rotation.set(0, 0, 0); bantu.scale.setScalar((.35 + q * 1.1) * Math.min(1, y, 17 - y)); bantu.updateMatrix(); gelembung.setMatrixAt(i, bantu.matrix); }); gelembung.instanceMatrix.needsUpdate = true;
    sinar.children.forEach(m => { m.position.x = x + bungkus(m.userData.x - x * .8 + Math.sin(t * .15) * 2, 49) - 24; });
    for (let i = 0; i < 36; i++) { const s = i / 12 | 0, a = i * 2.4, v = s % 2 ? -1 : 1, L = 70, q = bungkus(s * 26 + v * t * (1.1 + s * .25) - x, L) - L / 2; bantu.position.set(x + q + Math.cos(a) * (.6 + (i % 4) * .5), 4.6 + s * 1.9 + Math.sin(a) * 1.1 + Math.sin(t * 1.3 + i) * .14, -8 - s * 3.5 + Math.cos(a * 2)); bantu.rotation.set(0, v * PI / 2 + Math.sin(t * 7 + i) * .14, 0); bantu.scale.setScalar(.85 + (i % 3) * .2); bantu.updateMatrix(); kawanan.setMatrixAt(i, bantu.matrix); } kawanan.instanceMatrix.needsUpdate = true;
  };
  K.pewarnaTema = () => tema;
})();
