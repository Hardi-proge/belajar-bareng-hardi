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
    s.uniforms.uWaktu = K.waktu;
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.92,.75) * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * .45;`);
    if (angin) {
      s.vertexShader = 'uniform float uWaktu;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 pw = instanceMatrix * vec4(position, 1.);
        float ay = sin(uWaktu * 1.7 + pw.x * .5 + pw.z * .35) + .4 * sin(uWaktu * 3.9 + pw.x * 1.3);
        transformed.x += ay * ${angin.toFixed(3)} * position.y * position.y;`);
    }
  };
  m.customProgramCacheKey = () => 'k' + angin;
  return m;
};
K.bahanUmum = K.bahan();
K.bahanDua = K.bahan({ side: THREE.DoubleSide });
K.bahanDaun = K.bahan({ side: THREE.DoubleSide, roughness: .75 }, .006);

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
// Sama, tetapi dipisah per pulau supaya pulau yang tidak terlihat tidak ikut digambar
K.banyakPerPulau = (geo, bahan, titik, induk, bayang = true, warna) => {
  const bagian = K.pulau.map(() => []);
  titik.forEach((q, i) => {
    let k = 0; K.pulau.forEach((p, n) => { const a = K.pulau[k]; if (Math.hypot(q[0] - p.x, q[2] - p.z) < Math.hypot(q[0] - a.x, q[2] - a.z)) k = n; });
    bagian[k].push([q, i]);
  });
  for (const isi of bagian) {
    if (!isi.length) continue;
    const m = K.banyak(geo, bahan, isi.map(([q]) => q), induk, bayang);
    if (warna) isi.forEach(([, i], n) => m.setColorAt(n, new THREE.Color(warna[i % warna.length])));
    m.computeBoundingSphere(); m.frustumCulled = true;
  }
};

// ---------- Buah ----------
const daunKecil = (x, y, z, r = 0, s = 1) => K.bagian(K.bola(1, 12), '#4CB85C', [x, y, z], [0, .2, r], [.2 * s, .025 * s, .09 * s]);
K.modelBuah = {
  pisang: () => {
    const c = new THREE.CatmullRomCurve3([[-.42, .3, 0], [-.3, -.02, 0], [0, -.17, 0], [.3, -.02, 0], [.43, .32, 0]].map(p => new THREE.Vector3(...p)));
    const N = 30, R = 14, g = new THREE.TubeGeometry(c, N, .15, R), a = g.attributes.position, p = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { // meruncing di kedua ujung
      const o = c.getPointAt(i / N), k = .3 + .85 * Math.pow(Math.sin(Math.PI * i / N), .75);
      for (let j = 0; j <= R; j++) { const q = i * (R + 1) + j; p.fromBufferAttribute(a, q).sub(o).multiplyScalar(k).add(o); a.setXYZ(q, p.x, p.y, p.z); }
    }
    g.computeVertexNormals();
    return [K.bagian(g, '#FFD23F'), K.bagian(K.kapsul(.045, .1), '#7A5A2B', [.45, .39, 0], [0, 0, -.25]), K.bagian(K.bola(1, 12), '#7A5A2B', [-.425, .315, 0], undefined, [.055, .05, .055])];
  },
  semangka: () => { // satu irisan terbuka di depan
    const potong = 1.25, awal = Math.PI / 2 - potong / 2, b = [
      K.bagian(new THREE.SphereGeometry(.46, 72, 24, awal + potong, Math.PI * 2 - potong), (x, y, z) => { const u = Math.atan2(z, x) * 10 / Math.PI / 2 + .05 * Math.sin(y * 24); return u - Math.floor(u) < .42 ? '#1F7A43' : '#3BAA5C'; }),
      K.bagian(K.kapsul(.025, .1), '#2F9A55', [.04, .5, 0], [0, 0, -.5])];
    [awal, awal + potong].forEach((ph, i) => {
      const m = new THREE.Matrix4().makeRotationY(Math.atan2(-Math.sin(ph), -Math.cos(ph))), s = i ? 1 : -1;
      const bidang = (r, w, z) => K.bagian(new THREE.CircleGeometry(r, 28, -Math.PI / 2, Math.PI), w, [0, 0, s * z], [0, 0, 0]);
      const isi = [bidang(.459, '#1F7A43', 0), bidang(.435, '#F4FFD9', .004), bidang(.395, '#FF5A5F', .008)];
      [[.13, .16], [.27, .09], [.17, -.03], [.3, -.12], [.13, -.21], [.24, .25]].forEach(([x, y]) => isi.push(K.bagian(K.bola(1, 8), '#2B1A1A', [x, y, s * .014], undefined, [.02, .032, .012])));
      b.push(...isi.map(g => g.applyMatrix4(m)));
    });
    return b;
  },
  mangga: () => {
    const g = new THREE.SphereGeometry(1, 30, 22), a = g.attributes.position, kuning = new THREE.Color('#FFA62B'), merah = new THREE.Color('#F2553D');
    for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setX(i, a.getX(i) + .11 * (1 - y) * (1 - y) - .1); }
    g.computeVertexNormals();
    return [K.bagian(g, (x, y) => kuning.clone().lerp(merah, .85 * K.halus(.05, 1.05, x * .55 + y * .75)), undefined, undefined, [.36, .42, .33]),
      K.bagian(K.kapsul(.028, .09), '#94603A', [-.04, .45, 0]), daunKecil(.14, .5, .02, .35)];
  },
  rambutan: () => {
    const b = [K.bagian(K.bola(1, 22), '#E5353F', undefined, undefined, [.33, .36, .33])];
    const n = K.hemat ? 70 : 110;
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), v = new THREE.Vector3(Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r);
      const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().setY(y - .25).normalize())).setPosition(v.x * .33, v.y * .36, v.z * .33);
      b.push(K.bagian(new THREE.ConeGeometry(.026, .19, 5), (x, y) => y > .08 ? '#B9D65A' : '#E5353F', [0, .08, 0]).applyMatrix4(m));
    }
    b.push(K.bagian(K.kapsul(.03, .12), '#94603A', [0, .44, 0]), daunKecil(.18, .48, 0, .3), daunKecil(-.17, .47, .03, -.3, .9));
    return b;
  },
  nanas: () => {
    const b = [K.bagian(K.bola(1, 22), '#E9A32B', [0, -.08, 0], undefined, [.3, .39, .3])];
    const n = K.hemat ? 60 : 90;
    for (let i = 0; i < n; i++) { // sisik
      const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      b.push(K.bagian(new THREE.OctahedronGeometry(.062), i % 2 ? '#F6BE3B' : '#D98A22', [Math.cos(a) * r * .3, y * .39 - .08, Math.sin(a) * r * .3], [0, -a, 0], [.6, 1, 1]));
    }
    for (let i = 0; i < 16; i++) { // mahkota daun
      const a = i * 2.4, d = i < 9 ? .75 : .3, m = new THREE.Matrix4().makeRotationY(a).setPosition(0, .27, 0);
      b.push(K.bagian(new THREE.ConeGeometry(.06, .38, 6), (x, y) => y > 0 ? '#5CC06A' : '#2F8F4E', [Math.sin(d) * .17, .13 * Math.cos(d) + (i < 9 ? 0 : .06), 0], [0, 0, -d], [1, 1, .45]).applyMatrix4(m));
    }
    return b;
  },
  jeruk: () => [K.bagian(K.bola(.36, 26), (x, y) => y > .3 ? '#FF9A1F' : '#FF8A14', undefined, undefined, [1, .92, 1]), K.bagian(K.bola(.05, 10), '#5b8f3a', [0, .33, 0], undefined, [1, .5, 1]),
    K.bagian(K.kapsul(.022, .08), '#7a5a2b', [0, .38, 0]), daunKecil(.17, .41, .02, .3, 1.05)],
  manggis: () => {
    const b = [K.bagian(K.bola(.35, 26), '#6B2A5B', undefined, undefined, [1, .92, 1]), K.bagian(K.kapsul(.045, .1), '#7C8F3E', [0, .42, 0])];
    for (let i = 0; i < 4; i++) b.push(K.bagian(K.bola(1, 14), '#8DB84F', [Math.cos(i * 1.571) * .13, .31, Math.sin(i * 1.571) * .13], [0, -i * 1.571, -.3], [.14, .04, .12]));
    for (let i = 0; i < 6; i++) b.push(K.bagian(K.bola(.035, 8), '#C99A7E', [Math.cos(i * 1.047) * .055, -.325, Math.sin(i * 1.047) * .055], undefined, [1, .4, 1]));
    return b;
  },
  durian: () => {
    const b = [K.bagian(K.bola(1, 20), '#8E9A35', undefined, undefined, [.34, .4, .34]), K.bagian(K.kapsul(.045, .16), '#7a5a2b', [0, .47, 0])];
    const n = K.hemat ? 85 : 130;
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), v = new THREE.Vector3(Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r);
      const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)).setPosition(v.x * .34, v.y * .4, v.z * .34);
      b.push(K.bagian(new THREE.ConeGeometry(.06, .12, 5), (x, q) => q > 0 ? '#D6D867' : '#93A03A', [0, .04, 0]).applyMatrix4(m));
    }
    return b;
  }
};
K.geoBuah = {};
K.buatBuah = jenis => {
  K.geoBuah[jenis] ||= K.gabung(K.modelBuah[jenis]());
  const m = new THREE.Mesh(K.geoBuah[jenis], K.bahanDua);
  m.castShadow = true;
  return m;
};
K.geoBintang = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? .24 : .48, a = i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: .1, bevelSize: .06, bevelThickness: .08, bevelSegments: 3 }).translate(0, 0, -.05);
})();
