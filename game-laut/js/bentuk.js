// Alat bantu untuk menyusun model 3D dari bentuk dasar. Semua aset dibuat lewat kode.
'use strict';
const K = {}; // wadah bersama untuk semua berkas game

// HP dan tablet memakai grafis hemat: bentuk dan cahaya lebih ringan, tampilannya hampir sama
K.hemat = matchMedia('(pointer: coarse)').matches;

K.acak = (benih => () => { // angka acak tetap, supaya pulau selalu sama
  benih = (benih + 0x6D2B79F5) | 0;
  let t = Math.imul(benih ^ (benih >>> 15), 1 | benih);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
})(20);
K.batas = (v, a, b) => Math.min(b, Math.max(a, v));
K.halus = (a, b, v) => { v = K.batas((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
K.waktu = { value: 0 }; // jam bersama untuk angin dan air

K.bola = (r = 1, n = 20) => { if (K.hemat && n > 9) n = Math.max(9, Math.round(n * .72)); return new THREE.SphereGeometry(r, n, Math.max(5, Math.round(n * .7))); };
K.tabung = (a, b, t, n = 12) => new THREE.CylinderGeometry(a, b, t, n);
K.kapsul = (r, t) => new THREE.CapsuleGeometry(r, t, K.hemat ? 3 : 5, K.hemat ? 9 : 12);
K.bahanDasar = ({ roughness, ...o }) => K.hemat ? new THREE.MeshLambertMaterial(o) : new THREE.MeshStandardMaterial({ roughness, ...o });

// Dunia dibuat melengkung ke bawah dan ke samping di kejauhan, supaya laut terasa luas dan berkelok.
// Hanya tampilan: perhitungan permainan tetap memakai jalur lurus.
K.lekuk = { value: new THREE.Vector2(0, 0) }; // x: ke samping, y: ke bawah
K.lengkungkan = s => {
  s.uniforms.uLekuk = K.lekuk;
  s.vertexShader = 'uniform vec2 uLekuk;\n' + s.vertexShader.replace('#include <project_vertex>', THREE.ShaderChunk.project_vertex.replace('gl_Position =', `float jauh = max(0., -mvPosition.z - 12.);
    mvPosition.xyz += jauh * jauh * (uLekuk.x * vec3(1., 0., 0.) + uLekuk.y * (viewMatrix * vec4(0., 1., 0., 0.)).xyz);
    gl_Position =`));
};
K.bahanLengkung = m => { m.onBeforeCompile = K.lengkungkan; return m; };

// Satu bagian model: bentuk + warna + letak. `warna` boleh berupa fungsi (x,y,z) -> warna.
K.bagian = (geo, warna, pos = [0, 0, 0], putar = [0, 0, 0], skala = [1, 1, 1]) => {
  if (typeof skala === 'number') skala = [skala, skala, skala];
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const p = g.attributes.position, c = new Float32Array(p.count * 3), w = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    w.set(typeof warna === 'function' ? warna(p.getX(i), p.getY(i), p.getZ(i)) : warna);
    w.toArray(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.deleteAttribute('uv');
  return g.applyMatrix4(new THREE.Matrix4().compose(
    new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...putar)), new THREE.Vector3(...skala)));
};
K.gabung = daftar => THREE.mergeGeometries(daftar);

// Bahan mirip mainan vinil: agak mengilap, dengan cahaya lembut di tepi.
K.bahan = (opsi = {}, angin = 0) => {
  const m = K.bahanDasar({ vertexColors: true, roughness: .62, ...opsi });
  m.onBeforeCompile = s => {
    s.uniforms.uWaktu = K.waktu; K.lengkungkan(s);
    // Cahaya matahari yang menari di dasar laut
    s.vertexShader = 'varying vec3 vDunia;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 pd = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        pd = instanceMatrix * pd;
      #endif
      vDunia = (modelMatrix * pd).xyz;`);
    s.fragmentShader = 'varying vec3 vDunia; uniform float uWaktu;\n' + s.fragmentShader;
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.92,.75) * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * .45;
      vec2 cq = vDunia.xz * .8 + vDunia.y * .3; float cr = sin(cq.x * 1.6 + uWaktu * .9 + sin(cq.y * 1.4 + uWaktu * .6) * 1.6) + sin(cq.y * 1.9 - uWaktu * .7 + sin(cq.x * 1.2 - uWaktu * .5) * 1.5);
      totalEmissiveRadiance += diffuseColor.rgb * (1. - smoothstep(0., .42, abs(cr))) * .34 * saturate(normal.y + .1);`);
    if (angin) {
      s.vertexShader = 'uniform float uWaktu;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 pw = modelMatrix * vec4(position, 1.);
        #ifdef USE_INSTANCING
          pw = modelMatrix * instanceMatrix * vec4(position, 1.);
        #endif
        float ay = sin(uWaktu * 1.1 + pw.x * .5 + pw.y * .7) + .4 * sin(uWaktu * 2.3 + pw.x * 1.3);
        transformed.x += ay * ${angin.toFixed(3)} * position.y * position.y;`);
    }
  };
  m.customProgramCacheKey = () => 'k' + angin;
  return m;
};
K.bahanUmum = K.bahan();
K.bahanDua = K.bahan({ side: THREE.DoubleSide });
K.bahanDaun = K.bahan({ side: THREE.DoubleSide, roughness: .75 }, .045);

K.jala = (bagian, induk, bahan = K.bahanUmum) => {
  const m = new THREE.Mesh(K.gabung(bagian), bahan);
  m.castShadow = m.receiveShadow = true;
  if (induk) induk.add(m);
  return m;
};
K.sendi = (induk, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); induk.add(g); return g; };
// Banyak salinan satu model dalam sekali gambar. Tiap titik: [x, y, z, putar, skala]
K.banyak = (geo, bahan, titik, induk, bayang = true) => {
  const m = new THREE.InstancedMesh(geo, bahan, titik.length), o = new THREE.Object3D();
  titik.forEach(([x, y, z, r = 0, s = 1], i) => {
    o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
  });
  m.castShadow = bayang; m.receiveShadow = true; m.frustumCulled = false;
  induk.add(m);
  return m;
};
// Menghaluskan sisi yang hampir searah, supaya lengkungan tidak terlihat bersegi
K.haluskan = (g, sudut = .75) => {
  g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, peta = new Map(), asli = Array.from(n.array), batas = Math.cos(sudut);
  const kunci = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2000)).join();
  for (let i = 0; i < p.count; i++) { const k = kunci(i); peta.has(k) ? peta.get(k).push(i) : peta.set(k, [i]); }
  peta.forEach(d => d.forEach(i => {
    const a = asli.slice(i * 3, i * 3 + 3); let x = 0, y = 0, z = 0;
    d.forEach(j => { const [u, v, w] = asli.slice(j * 3, j * 3 + 3); if (u * a[0] + v * a[1] + w * a[2] > batas) { x += u; y += v; z += w; } });
    const l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l);
  }));
  return g;
};
// Kotak bersudut tumpul
K.kotak = (w, h, d, r = .06) => {
  const x = w / 2 - r, y = h / 2 - r, s = new THREE.Shape(), q = Math.min(x, y, r * 1.5);
  s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
  const besar = r >= .1, g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelSize: r, bevelThickness: r, bevelSegments: besar ? 5 : 2, curveSegments: besar ? 7 : 4 }).translate(0, 0, -Math.max(.001, d - 2 * r) / 2);
  return besar ? K.haluskan(g) : g;
};
K.geoBintang = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? .24 : .48, a = i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: .1, bevelSize: .06, bevelThickness: .08, bevelSegments: 3 }).translate(0, 0, -.05);
})();
