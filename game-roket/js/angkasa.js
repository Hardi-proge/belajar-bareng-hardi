// Pemandangan angkasa: kabut warna-warni, bintang, debu yang melaju, batu, dan teman dalam gelembung.
'use strict';
(() => {
  // langit: tiga warna kabut. Urutannya sama dengan Level.DUNIA
  K.TEMA = [
    { langit: ['#0f1b52', '#2356b0', '#4aa6d8'], batu: 2 }, { langit: ['#1a1c4a', '#46509a', '#8f9ad8'], batu: 2 }, { langit: ['#3a1040', '#a33a4e', '#f09a4a'], batu: 3 }, { langit: ['#2a1a48', '#7a4a78', '#d08f78'], batu: 3 },
    { langit: ['#2c1650', '#8a3f86', '#f0b070'], batu: 4 }, { langit: ['#2b0f3e', '#8e2f58', '#e8705a'], batu: 4 }, { langit: ['#1f1450', '#6a3f9c', '#e0a07a'], batu: 5 }, { langit: ['#17164f', '#4f45a8', '#d9b46a'], batu: 5 },
    { langit: ['#07264e', '#157a92', '#6fdcc8'], batu: 6 }, { langit: ['#0b1048', '#2a3fc0', '#7a6bf0'], batu: 6 }
  ];
  let kubah, debu, daftarDebu, bintang, tema = -1; const ND = 90, o = new THREE.Object3D();
  K.buatAngkasa = adegan => {
    kubah = new THREE.Mesh(new THREE.SphereGeometry(320, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { peta: { value: K.tekstur('kabut', true) }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() } },
      vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D peta; uniform vec3 a, b, c; varying vec2 u; float lapis(float i) { return texture2D(peta, vec2(u.x, 1. - (i + clamp(1. - u.y, .003, .997)) / 3.)).r; }
        void main() { vec3 n = vec3(lapis(0.), lapis(1.), lapis(2.)); vec3 w = mix(a, b, smoothstep(.34, .8, n.r)); w = mix(w, c, smoothstep(.5, .95, n.g) * .8); w *= .82 + .4 * n.b; gl_FragColor = vec4(w, 1.);
        #include <colorspace_fragment>
      }` })); kubah.rotation.y = -1.2; kubah.renderOrder = -10; kubah.frustumCulled = false; adegan.add(kubah);
    bintang = [[700, 1.6, '#cfe0ff'], [220, 2.6, '#ffffff'], [70, 4, '#fff0c0']].map(([jml, besar, w]) => {
      const a = new Float32Array(jml * 3); for (let i = 0; i < jml; i++) { const u = K.acak() * 2 - 1, v = K.acak() * PI2, q = Math.sqrt(1 - u * u); a.set([q * Math.cos(v) * 300, u * 300, q * Math.sin(v) * 300], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: w, size: besar, sizeAttenuation: false, transparent: true, depthWrite: false, toneMapped: false, map: titikBulat() })); m.userData.besar = besar; m.frustumCulled = false; m.renderOrder = -9; adegan.add(m); return m;
    });
    debu = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, .035, 1), new THREE.MeshBasicMaterial({ color: '#dff0ff', transparent: true, opacity: .55, toneMapped: false }), ND); debu.frustumCulled = false; adegan.add(debu);
    daftarDebu = Array.from({ length: ND }, () => { const a = K.acak() * PI2, r = 6 + K.acak() * 20; return { x: Math.cos(a) * r, y: Math.sin(a) * r * .7, z: -90 + K.acak() * 105 }; });
    K.matahari = new THREE.DirectionalLight('#fff4e2', 2.7); K.matahari.position.set(7, 9, 12); K.hemi = new THREE.HemisphereLight('#e4ecff', '#7a66c8', 1.75); adegan.add(K.matahari, K.hemi);
  };
  const PI2 = Math.PI * 2, titikBulat = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.45, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
  K.pasangTema = d => {
    if (tema === d) return; tema = d; const u = kubah.material.uniforms; ['a', 'b', 'c'].forEach((n, i) => u[n].value.set(K.TEMA[d].langit[i]));
  };
  K.ukuranBintang = m => bintang.forEach(b => { b.material.size = b.userData.besar * m; });
  K.gerakAngkasa = (t, dt, laju, kamera) => {
    kubah.position.copy(kamera.position); bintang.forEach((b, i) => { b.position.copy(kamera.position); b.material.opacity = .75 + .25 * Math.sin(t * (1.3 + i * .7) + i * 2); });
    const l = .25 + laju * .16; daftarDebu.forEach((d, i) => { d.z += laju * 1.6 * dt; if (d.z > 16) d.z -= 106; o.position.set(d.x, d.y, d.z); o.scale.set(1, 1, l); o.updateMatrix(); debu.setMatrixAt(i, o.matrix); }); debu.instanceMatrix.needsUpdate = true; debu.material.opacity = Math.min(.55, laju * .03);
  };

  // Batu angkasa yang bisa tertabrak
  K.geoBatu = () => { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = .95 + .2 * Math.sin(x * 3 + 2) * Math.cos(y * 3.4) + .1 * Math.sin(z * 6 + x * 3); p.setXYZ(i, x * q, y * q * .86, z * q); } return K.bagian(K.haluskan(g, 3), (x, y, z) => Math.sin(x * 5) * Math.cos(y * 6 + z * 4) > .45 ? '#6f5a72' : '#a08aa0'); };
  // Teman melambai dari dalam gelembung
  K.buatGelembung = jenis => {
    const akar = new THREE.Group(), teman = K.buatTeman(jenis); teman.akar.scale.setScalar(.95); teman.akar.position.y = -1.05; akar.add(teman.akar);
    akar.add(new THREE.Mesh(new THREE.SphereGeometry(1.62, 32, 22), new THREE.MeshPhongMaterial({ color: '#c8f2ff', transparent: true, opacity: .2, shininess: 150, specular: '#ffffff', depthWrite: false })));
    const k = new THREE.Mesh(new THREE.TorusGeometry(1.4, .05, 8, 20, .9), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); k.rotation.z = 1.7; k.position.z = .5; akar.add(k);
    return { akar, gerak: t => { teman.gerak(t, true); akar.rotation.z = Math.sin(t * 1.4) * .16; } };
  };
})();
