// Model 3D matahari, planet, bulan, komet, dan asteroid. Permukaannya dari tekstur.js.
'use strict';
(() => {
  const PI = Math.PI, simpanan = {};
  // balik: diisi PI kalau kamera melihat dari arah -z.
  // miring: kemiringan sumbu (radian). putar: arah dan laju berputar. arah: sisi yang menghadap pemain di awal
  const SIFAT = {
    matahari: { kabut: '#ffb52e', putar: .12 }, merkurius: { kabut: '#e8c9a8', putar: .1 }, venus: { kabut: '#ffe2a0', putar: -.1, miring: .05 }, bumi: { kabut: '#8fdcff', putar: .16, miring: .41, arah: 2.3 },
    bulan: { kabut: '#dfe6ff', putar: .06, arah: -1.7 }, mars: { kabut: '#ffb08a', putar: .16, miring: .44, arah: -.2 }, jupiter: { kabut: '#ffe0b8', putar: .3, miring: .05, arah: -2.3 }, saturnus: { kabut: '#ffeeb8', putar: .28, miring: .42 },
    uranus: { kabut: '#c8fffa', putar: .2, miring: 1.7 }, neptunus: { kabut: '#7fb0ff', putar: .2, miring: .49, arah: -2.2 }, pluto: { kabut: '#f6dcc0', putar: .08, miring: .3, arah: -1.75 }, komet: { kabut: '#bfeaff', putar: .3 }, asteroid: { putar: .35, miring: .4 }
  };
  const tekstur = K.tekstur = (id, mentah) => simpanan[id] ||= (() => { const t = new THREE.TextureLoader().load(K.TEKSTUR[id]); if (!mentah) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = K.hemat ? 2 : 8; return t; })();

  // Permukaan dengan tepi yang bercahaya lembut
  const bahanPlanet = id => simpanan['b' + id] ||= (() => {
    if (id === 'matahari') return new THREE.MeshBasicMaterial({ map: tekstur(id), toneMapped: false, transparent: true }); // digambar setelah pijarnya
    const m = K.bahanDasar({ map: tekstur(id), roughness: .8 }), w = new THREE.Color(SIFAT[id].kabut || '#ffffff');
    m.onBeforeCompile = s => { s.uniforms.uTepi = { value: w }; s.fragmentShader = 'uniform vec3 uTepi;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uTepi * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * .55;'); };
    return m;
  })();
  // Selubung cahaya di sekeliling planet
  const bahanKabut = (id, kuat) => simpanan['k' + id] ||= new THREE.ShaderMaterial({
    uniforms: { w: { value: new THREE.Color(SIFAT[id].kabut) }, k: { value: kuat } }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 n, p; void main() { vec4 q = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); p = normalize(q.xyz); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'uniform vec3 w; uniform float k; varying vec3 n, p; void main() { gl_FragColor = vec4(w * k * pow(saturate(dot(n, p)) * 1.35, 2.6), 1.); }'.replace('saturate(', 'clamp(').replace('dot(n, p))', 'dot(n, p), 0., 1.)')
  });
  const kanvas = (l, t, f) => { const c = document.createElement('canvas'); c.width = l; c.height = t; f(c.getContext('2d')); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; };
  const pijar = () => simpanan.pijar ||= new THREE.SpriteMaterial({ map: kanvas(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.36, .85], [.5, .34], [.72, .1], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,176,46,${a})`)); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const cincin = (dalam, luar, bahan) => { const g = new THREE.RingGeometry(dalam, luar, K.hemat ? 64 : 96, 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - dalam) / (luar - dalam), .5); const m = new THREE.Mesh(g.rotateX(-PI / 2), bahan); return m; };
  const cincinSaturnus = () => simpanan.cs ||= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, toneMapped: false, map: kanvas(512, 4, c => {
    const r = b => { const x = Math.sin(b * 127.1) * 43758.5; return x - Math.floor(x); };
    for (let x = 0; x < 512; x++) { const u = x / 512, celah = u > .66 && u < .715, a = celah ? .06 : u < .2 ? .25 + u * 2.2 : u > .955 ? (1 - u) * 18 : .93, l = 62 + r(Math.floor(x / 7)) * 14 + (u < .2 ? -22 : u < .66 ? 8 : -4); c.fillStyle = `hsla(${38 + r(x) * 5},58%,${l}%,${a})`; c.fillRect(x, 0, 1, 4); }
  }) });

  // Benda langit berjari-jari r, berpusat di (0,0,0). gerak(t) memutarnya.
  K.buatPlanet = (id, r = 1, halus = 1) => {
    const akar = new THREE.Group(), s = SIFAT[id], sumbu = K.sendi(akar, 0, 0, 0); let isi, ekor;
    sumbu.rotation.set(id === 'saturnus' ? .3 : 0, 0, -(s.miring || 0)); akar.scale.setScalar(r);
    if (id === 'asteroid') {
      const g = new THREE.SphereGeometry(1, 44, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + .13 * Math.sin(x * 3.1 + 1) * Math.cos(z * 2.7) + .1 * Math.sin(y * 5 + x * 2) + .05 * Math.sin(z * 9) * Math.sin(x * 8); p.setXYZ(i, x * q * 1.12, y * q * .74, z * q * .8); }
      isi = new THREE.Mesh(K.haluskan(g, 3), bahanPlanet(id));
    } else isi = new THREE.Mesh(simpanan['g' + halus] ||= new THREE.SphereGeometry(1, Math.round((K.hemat ? 36 : 56) * halus), Math.round((K.hemat ? 24 : 36) * halus)), bahanPlanet(id));
    sumbu.add(isi); isi.rotation.y = s.arah || 0;
    if (id === 'matahari') { const k = new THREE.Sprite(pijar()); k.scale.setScalar(4.1); k.renderOrder = -1; k.raycast = () => {}; akar.add(k); }
    else if (id === 'komet') {
      isi.scale.setScalar(.5); ekor = K.sendi(akar, 0, 0, 0); ekor.rotation.set(0, 0, -2.15);
      [[.6, 3, '#6fc8ff', .5], [.42, 2.5, '#d8f6ff', .75]].forEach(([q, t, w, k]) => { // ekor: kerucut yang memudar di ujung
        const g = new THREE.CylinderGeometry(q, q, t, 26, 12, true).translate(0, t / 2, 0), a = g.attributes.position, c = new Float32Array(a.count * 4), W = new THREE.Color(w);
        for (let i = 0; i < a.count; i++) { const v = a.getY(i) / t, l = .8 + .7 * v; a.setX(i, a.getX(i) * l); a.setZ(i, a.getZ(i) * l); const f = k * Math.pow(1 - v, 1.6) * (.8 + .2 * Math.sin(i * 2.4)); c.set([W.r, W.g, W.b, f], i * 4); }
        g.setAttribute('color', new THREE.BufferAttribute(c, 4)); ekor.add(new THREE.Mesh(g, simpanan.ekor ||= new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
      });
    }
    if (s.kabut) { const k = new THREE.Mesh(simpanan.gk ||= new THREE.SphereGeometry(1, 40, 26), bahanKabut(id, id === 'matahari' ? 0 : id === 'bumi' || id === 'neptunus' || id === 'komet' ? .95 : .5)); k.scale.setScalar(id === 'komet' ? .85 : 1.17); akar.add(k); }
    if (id === 'saturnus') sumbu.add(cincin(1.28, 2.15, cincinSaturnus()));
    if (id === 'uranus') sumbu.add(cincin(1.62, 1.68, simpanan.cu ||= new THREE.MeshBasicMaterial({ color: '#d5f4f6', side: THREE.DoubleSide, transparent: true, opacity: .6 })));
    return { id, akar, sumbu, isi, balik: 0, gerak(t) { isi.rotation.y = (s.arah || 0) + this.balik + t * s.putar; if (id === 'asteroid') isi.rotation.x = t * .2; if (ekor) ekor.scale.y = 1 + Math.sin(t * 5) * .05; } };
  };
  K.siapkanTekstur = () => Promise.all(Object.keys(K.TEKSTUR).map(id => new Promise(ok => { const t = tekstur(id), cek = () => t.image?.complete !== false && t.image ? ok() : setTimeout(cek, 30); cek(); })));
})();
