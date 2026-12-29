// Pemandangan 10 dunia, tanah, sungai, dan cahaya.
'use strict';
(() => {
  const B = K.bagian, PI = Math.PI, { S, T, Q, N, G, P, C } = K.A;
  const siang = { rumput: ['#8FD65C', '#63BC4B'], daun: ['#a4e65f', '#2f9450'], langit: ['#dff5f0', '#4fb3ee'], gunung: ['#6cc08a', '#a9dcc0'], jauh: ['#8cc7d6', '#c4e6e6'], tanah: '#C99763', jalan: '#EBCB96', air: ['#2FA8D8', '#7FE0EE'], awan: '#ffffff', matahari: ['#ffe9c4', 2.7], hemi: ['#d8f2ff', '#c2b27a', 1.1] };
  K.TEMA = [
    { ...siang, isi: ['pohon', 'pisang', 'semak', 'jerami'], bunga: ['#ffffff', '#FF6FA3', '#FFC629'] },
    { ...siang, isi: ['sakura', 'semak', 'sakura', 'jerami'], bunga: ['#FFB7D0', '#ffffff', '#FF6FA3'], langit: ['#fff0ea', '#7cc4f0'], rumput: ['#A5DB62', '#76C050'], jatuh: '#FFB7D0', gunung: ['#86c98c', '#d5e8c0'] },
    { ...siang, isi: ['palem', 'pisang', 'palem', 'batu'], bunga: ['#FF8FB3', '#ffffff'], rumput: ['#FFE3A0', '#F2C877'], jalan: '#FFF3CC', tanah: '#E0B26C', gunung: ['#5cb97a', '#9ddfae'], laut: true, langit: ['#e6fbf5', '#35b1ee'] },
    { ...siang, isi: ['cemara', 'pohon', 'cemara', 'batu'], bunga: ['#FFC629', '#ffffff'], rumput: ['#A9D65E', '#74B04C'], gunung: ['#5fae7f', '#9fd0b4'], jauh: ['#7fb0c8', '#e6f2f2'], langit: ['#eef8f2', '#5fb2e6'], api: true },
    { ...siang, isi: ['payungPohon', 'jerami', 'payungPohon', 'batu'], bunga: ['#FF8A3D'], rumput: ['#F2CE6A', '#DDAA48'], daun: ['#b9d65a', '#6d9a3c'], tanah: '#C77B45', jalan: '#F7DDA0', gunung: ['#d6a650', '#f2d48a'], jauh: ['#d9b07a', '#f7dfb0'], langit: ['#fff0cf', '#5fc0ea'], awan: '#fff6e8', matahari: ['#ffe2b0', 2.7], hemi: ['#ffeed8', '#c98a55', 1.1] },
    { ...siang, isi: ['rimba', 'jamur', 'pakis', 'jamur'], bunga: ['#8fe6ff', '#FFC629', '#c9a2ff'], rumput: ['#5FBF6E', '#3B9C62'], daun: ['#6fd08a', '#176b52'], gunung: ['#2f8a6b', '#6fbf97'], jauh: ['#5aa79a', '#a5d6c4'], langit: ['#dff7d8', '#4fbdb0'], jatuh: '#FFF3A0', naik: true },
    { ...siang, isi: ['cemara', 'cemara', 'semak', 'batu'], bunga: ['#B9A2FF', '#ffffff'], rumput: ['#9BD98A', '#66B78A'], daun: ['#8fd6a0', '#2f8a72'], gunung: ['#a9d6e0', '#f4fbff'], jauh: ['#c3dcf2', '#ffffff'], langit: ['#f4f8ff', '#8fc0f2'], jatuh: '#ffffff', naik: true, hemi: ['#e4f0ff', '#b4cfa8', 1.1] },
    { ...siang, malam: true, isi: ['rimba', 'pisang', 'jamur', 'lampion'], bunga: ['#FFC629', '#FF8FB3'], rumput: ['#4B9A86', '#33756F'], daun: ['#5fb59a', '#235a62'], tanah: '#6B5A78', jalan: '#A892B4', gunung: ['#2f4684', '#5f74bd'], jauh: ['#3c4f95', '#7f8fd0'], langit: ['#8a7fd0', '#1b2560'], awan: '#7f8bd0', jatuh: '#FFF07A', naik: true, matahari: ['#ffeed8', 2.4], hemi: ['#dcdcff', '#b99a86', 1.2] },
    { ...siang, isi: ['palem', 'bambu', 'pisang', 'bambu'], bunga: ['#ffffff', '#FFC629'], rumput: ['#A8E063', '#6CC24C'], gunung: ['#4fae6a', '#a6e08a'], jauh: ['#6fb7b0', '#c6ecd8'], langit: ['#fff4d8', '#58bdf0'], sawah: true },
    { ...siang, isi: ['sakura', 'palem', 'jamur', 'semak'], bunga: ['#ffffff', '#FF5E8A', '#FFC629'], rumput: ['#8FE08A', '#4FC48A'], gunung: ['#ff9fc4', '#ffe0b8'], jauh: ['#a9c4ff', '#ffe0f3'], langit: ['#fff3dd', '#7fc4ff'], awan: '#ffffff', jatuh: '#FFD6E8', pelangi: true }
  ];
  const acakBenih = b => () => { b = (b + 0x6D2B79F5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const campur = (a, b) => { const A = new THREE.Color(a), Z = new THREE.Color(b); return t => A.clone().lerp(Z, K.batas(t, 0, 1)); };
  const rimbun = (d, titik, gepeng = 1) => { const w = campur(d[1], d[0]); return titik.map(([x, y, z, r]) => B(K.bola(r, 14), (p, q) => w(q / r * .5 + .5), [x, y, z], undefined, [1, gepeng, 1])); };
  const ISI = {
    pisang: t => { const b = [T('#8FBF5A', .2, .3, 2.6, [0, 1.3, 0], [0, 0, .05], 12)]; for (let i = 0; i < 8; i++) { const g = new THREE.PlaneGeometry(2.4, .95, 8, 2).rotateX(-PI / 2).translate(1.2, 0, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), u = x / 2.4; p.setXYZ(k, x * (1 - u * .2), 1.5 * Math.sin(u * 2.1) - u * u * 1.5 - Math.abs(z) * .5, z * Math.sin(Math.min(1, u * .95 + .1) * PI * .95)); } g.computeVertexNormals(); b.push(B(g, x => new THREE.Color(t.daun[1]).lerp(new THREE.Color(t.daun[0]), x / 2.2), [0, 2.5, 0], [0, i * .785, 0], [1, i % 2 ? 1.25 : .8, 1])); } for (let i = 0; i < 10; i++) b.push(P('#FFD23F', .07, .22, [.55 + Math.cos(i * 1.26) * .16, 2.15 - Math.floor(i / 5) * .26, Math.sin(i * 1.26) * .16], [0, 0, -.3])); return b; },
    cemara: t => { const w = campur(t.daun[0], t.daun[1]); return [T('#7d5232', .2, .28, 1, [0, .5, 0], undefined, 8), ...[[1.5, 1.7, 1.5], [1.18, 1.5, 2.6], [.8, 1.4, 3.6]].map(([r, h, y]) => B(new THREE.ConeGeometry(r, h, 14, 3), (p, q) => w(.9 - (q / h + .5) * .9), [0, y, 0]))]; },
    payungPohon: t => [T('#8a5f3c', .16, .3, 3, [0, 1.5, 0], [0, 0, .08], 9), ...[[-.5, 2.8, -.6], [.5, 2.75, .7]].map(([x, y, r]) => T('#8a5f3c', .09, .12, 1.4, [x, y, 0], [0, 0, -r], 7)), ...rimbun(t.daun, [[0, 3.6, 0, 1.6], [1.3, 3.5, .2, 1.1], [-1.4, 3.55, .1, 1.15]], .42)],
    jerami: () => [T('#E9BE58', .85, .85, 1.3, [0, .85, 0], [PI / 2, 0, 0], 26), ...[.66, -.66].flatMap(z => [.65, .42, .2].map(r => C('#C99545', r, .035, [0, .85, z], undefined, undefined, 24))), ...[-.35, .35].map(z => C('#B9743A', .86, .03, [0, .85, z], undefined, undefined, 26))],
    bambu: () => [[0, 0, .05], [.35, .2, -.06], [-.35, .1, .1], [.1, -.35, -.1], [-.2, .4, .02]].flatMap(([x, z, m], i) => [T(i % 2 ? '#7CC457' : '#9AD162', .09, .11, 4.6 + i * .2, [x, 2.3, z], [m, 0, m], 8), ...[1, 2, 3].map(y => T('#5E9C42', .115, .115, .05, [x - m * (y - 2.3), y + .2, z + m * (y - 2.3)], undefined, 8)), ...rimbun(['#A6DE6A', '#4FA650'], [[x * 2 - m * 2.4, 4.6 + i * .15, z * 2 + m * 2.4, .62]], .7)]),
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
    pakis: t => { const b = [], g = new THREE.PlaneGeometry(1.9, .62, 7, 2).rotateX(-PI / 2).translate(.95, 0, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), u = x / 1.9; p.setXYZ(k, x * (1 - u * .12), 1.15 * Math.sin(u * 2.5) - Math.abs(z) * .45, z * Math.sin(Math.min(1, u * .95 + .16) * PI * .92) * 1.2); } g.computeVertexNormals(); const w = campur(t.daun[1], t.daun[0]); for (let i = 0; i < 9; i++) b.push(B(g, x => w(x / 1.7), [0, .05, 0], [0, i * .698 + (i % 2) * .2, 0], [1, i % 2 ? 1.25 : .85, 1])); return b; },
    sikas: t => { const b = [T('#8a5f3c', .42, .56, 1.7, [0, .85, 0], undefined, 10), ...[.35, .85, 1.35].map(y => C('#6f4a2d', .5 - y * .05, .07, [0, y, 0], [PI / 2, 0, 0], undefined, 14))], w = campur(t.daun[1], t.daun[0]); for (let i = 0; i < 10; i++) { const g = new THREE.PlaneGeometry(1.9, .5, 6, 2).rotateX(-PI / 2).translate(.95, 0, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), u = x / 1.9; p.setXYZ(k, x, .75 * Math.sin(u * 2.7) - Math.abs(z) * .4, z * Math.sin(Math.min(1, u * .95 + .18) * PI * .9) * 1.2); } g.computeVertexNormals(); b.push(B(g, x => w(x / 1.8), [0, 1.65, 0], [0, i * .628, 0], [1, i % 2 ? 1.3 : .7, 1])); } return b; },
    batuPanas: () => [[0, .4, 0, .95], [1.05, .22, .3, .5]].map(([x, y, z, r]) => B(new THREE.IcosahedronGeometry(r, 1), '#6E5A5E', [x, y, z], [1, x, 0], [1.2, .85, 1])).concat([S('#FF7A2F', [.1, .9, .5], [.3, .1, .2], [.7, 0, 0], 10), S('#FFC629', [.12, .96, .54], [.14, .06, .1], [.7, 0, 0], 8)]),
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

  const rumah = (x, z, l) => { const X = Math.min(x, -l - 5), dinding = '#FFE3B0'; return [Q(dinding, 4.6, 2.6, 3.6, [X, 1.5, z], undefined, .06), Q('#B97F48', 5, .3, 4, [X, .15, z], undefined, .04), ...K.A.atap('#E0603F', { bubung: u => [X + u * 2.9, 4.9], tepi: u => [X + u * 3.1, 2.6, 2.7], cekung: .25 }).map(g => g.translate(0, 0, z)), ...[-1, 1].map(s => { const f = new THREE.Shape(); f.moveTo(-1.8, 0); f.lineTo(1.8, 0); f.lineTo(0, 1.8); f.closePath(); return B(new THREE.ShapeGeometry(f), '#F4CF90', [X + s * 2.3, 2.8, z], [0, s * PI / 2, 0]); }), Q('#8A5A34', 1, 1.8, .1, [X + .9, 1.2, z + 1.84], undefined, .03), S('#FFC629', [X + 1.2, 1.2, z + 1.92], .07, undefined, 8), Q('#8A5A34', 1.3, 1.1, .1, [X - 1, 1.7, z + 1.83], undefined, .03), Q('#BFEFFF', 1.08, .88, .1, [X - 1, 1.7, z + 1.86], undefined, .02), Q('#FFF6E0', .08, .9, .12, [X - 1, 1.7, z + 1.88], undefined, 0)]; };
  const boneka = (x, z) => [T('#8A5A34', .08, .1, 2.6, [x, 1.3, z], undefined, 8), Q('#8A5A34', 2.3, .12, .12, [x, 1.75, z], undefined, .03), G('#F2553D', [[.75, .9], [.42, 1.6], [.4, 2], [.14, 2.12]], [x, 0, z], 18), ...[-1, 1].flatMap(s => [T('#F2553D', .2, .26, .85, [x + s * .62, 1.76, z], [0, 0, PI / 2], 12), S('#F0CC7C', [x + s * 1.16, 1.76, z], [.18, .13, .13], undefined, 9)]), S('#F6D9A0', [x, 2.42, z], [.38, .37, .36], undefined, 18), ...[-1, 1].map(s => S('#3A2A20', [x + s * .13, 2.47, z + .34], .05, undefined, 8)), C('#3A2A20', .12, .022, [x, 2.38, z + .35], [0, 0, PI * 1.1], PI * .8, 12), N('#E3BF78', .72, .5, [x, 2.88, z], undefined, 22)];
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
  K.LANTAI = 0;
  let kincir, grup, matahari, hemi, awan, jatuh, daftarJ = [], tema; const bantu = new THREE.Object3D();
  K.buatDunia = adegan => {
    adegan.add(langit); adegan.fog = new THREE.Fog('#fff', 45, 150);
    matahari = K.matahari = new THREE.DirectionalLight('#fff', 3); matahari.castShadow = true; matahari.shadow.mapSize.setScalar(K.hemat ? 1024 : 2048); Object.assign(matahari.shadow.camera, { left: -11, right: 11, top: 10, bottom: -9, near: 1, far: 60 }); matahari.shadow.camera.updateProjectionMatrix(); matahari.shadow.normalBias = .06; matahari.shadow.radius = 3;
    matahari.position.set(-9, 20, 13); hemi = new THREE.HemisphereLight('#fff', '#ccc', 1); adegan.add(matahari, matahari.target, hemi);
    jatuh = new THREE.InstancedMesh(new THREE.CircleGeometry(.1, 7), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 70); jatuh.frustumCulled = false; adegan.add(jatuh);
    const r = acakBenih(5); daftarJ = Array.from({ length: 70 }, () => [r() * 34 - 17, r() * 16, r() * 22 - 14, r()]);
  };
  const buang = g => { g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); g.removeFromParent(); };
  let kunci = '';
  // g: lebar sungai (0 = tidak ada), dalam: dalamnya sungai, lebar: setengah lebar daerah bermain yang kosong
  K.pasangTema = (adegan, d, g = 0, dalam = 0, lebar = 3) => {
    const k = [d, g, dalam, lebar].join(); if (k === kunci) return; kunci = k;
    if (grup) buang(grup); grup = new THREE.Group(); grup.position.y = K.LANTAI; adegan.add(grup); const X = tema = K.TEMA[d], r = acakBenih(d * 97 + 11);
    langit.material.uniforms.a.value.set(X.langit[0]); langit.material.uniforms.b.value.set(X.langit[1]); langit.material.uniforms.bintang.value = X.malam ? 1 : 0;
    adegan.fog.color.set(X.langit[0]); matahari.color.set(X.matahari[0]); matahari.intensity = X.matahari[1]; hemi.color.set(X.hemi[0]); hemi.groundColor.set(X.hemi[1]); hemi.intensity = X.hemi[2];
    // Tanah. Kalau ada sungai, tanahnya dua tepi dengan air di tengah
    const w1 = campur(X.rumput[1], X.rumput[0]), petak = (a, b) => { const geo = new THREE.PlaneGeometry(b - a, 110, 40, 60).rotateX(-PI / 2).translate((a + b) / 2, 0, -25); return B(geo, (x, y, z) => w1(.5 + .32 * Math.sin(x * .55 + Math.sin(z * .4) * 1.4) + .25 * Math.sin(z * .7 + x * .2))); };
    const tanah = []; if (g) for (const s of [-1, 1]) { const a = s < 0 ? -80 : g / 2, b = s < 0 ? -g / 2 : 80; tanah.push(petak(a, b), B(new THREE.PlaneGeometry(110, dalam + 1).rotateY(-s * PI / 2).translate(s * g / 2, -(dalam + 1) / 2, -25), (x, y) => y > -.22 ? X.rumput[1] : X.tanah)); } else tanah.push(petak(-80, 80));
    const mt = K.jala(tanah, grup, K.bahanDua); mt.castShadow = false;
    if (g || X.laut) {
      bahanAir.uniforms.a.value.set(X.air[0]); bahanAir.uniforms.b.value.set(X.air[1]); bahanAir.uniforms.k.value.set(X.langit[0]);
      if (g) { const m = new THREE.Mesh(new THREE.PlaneGeometry(g, 110).rotateX(-PI / 2), bahanAir); m.position.set(0, -dalam + .14, -25); grup.add(m); }
      if (X.laut) { const m = new THREE.Mesh(new THREE.PlaneGeometry(220, 90).rotateX(-PI / 2), bahanAir); m.position.set(0, .05, -58); grup.add(m); }
    }
    const datar = (geo, w, y) => { const m = new THREE.Mesh(geo.rotateX(-PI / 2), K.bahanDasar({ color: w, roughness: .95 })); m.position.y = y; m.receiveShadow = true; grup.add(m); return m; };
    if (g) for (const s of [-1, 1]) datar(new THREE.PlaneGeometry(60, 2.5), X.jalan, .012).position.x = s * (g / 2 + 30.02);
    else { // rumpun rumput kecil dan bunga rendah di daerah bermain, supaya halamannya tidak polos
      const p = [], q = []; for (let i = 0; i < 120; i++) { const x = (r() * 2 - 1) * (lebar + 6), z = r() * 17 - 9; (i % 5 ? p : q).push([x, 0, z, r() * 6, .7 + r() * .7]); } const h = campur(X.rumput[1], X.daun[1])(.35).getStyle();
      K.banyak(K.gabung([-1, 0, 1].map(s => N(h, .045, .3 - Math.abs(s) * .08, [s * .09, .12, 0], [0, 0, -s * .4], 5))), K.bahanUmum, p, grup, false).userData.titik = p; if (X.bunga.length) K.banyak(K.gabung([...[0, 1, 2, 3, 4].map(k => S(X.bunga[0], [Math.cos(k * 1.257) * .1, .06, Math.sin(k * 1.257) * .1], [.08, .03, .08], undefined, 7)), S('#ffc629', [0, .08, 0], .05, undefined, 7)]), K.bahanUmum, q, grup, false).userData.titik = q;
    }
    // Bukit
    const bk = []; const wg = campur(X.gunung[0], X.gunung[1]), wj = campur(X.jauh[0], X.jauh[1]);
    for (let i = 0; i < 9; i++) { const R = 9 + r() * 7, T0 = 4 + r() * 4.5, x = (i - 4) * 13 + r() * 5; if (!X.laut || Math.abs(x) > 24) bk.push(B(new THREE.SphereGeometry(1, 26, 14), (p, y) => wg(y * 1.1), [x, -1, -36 - r() * 8], undefined, [R, T0, 7])); bk.push(B(X.kota || X.bulan ? new THREE.SphereGeometry(1, 20, 12) : new THREE.ConeGeometry(1, 2, 7, 4), (p, y) => wj(y * .8 + .3), [x + 6, 2, -72], [0, r() * 3, 0], [15 + r() * 8, 9 + r() * 8, 8])); }
    if (X.kota) for (let i = 0; i < 22; i++) { const h = 6 + r() * 10; bk.push(Q(['#B9CBEA', '#C9D8F2', '#A9BEE2'][i % 3], 3 + r() * 2, h, 3, [(i - 10.5) * 5 + r() * 2, h / 2, -40 - r() * 10], undefined, 0)); }
    if (X.laut) bk.push(...[-15, 17].flatMap((x, i) => [S('#FFE3A0', [x, 0, -46], [7, .8, 3], undefined, 16), S('#5cb97a', [x, .4, -46], [5, 2.4 - i * .6, 2.4], undefined, 16)]));
    K.jala(bk, grup).castShadow = false;
    if (X.bulan) { const bumi = K.jala([B(new THREE.SphereGeometry(6, 36, 24), (x, y, z) => { const n = Math.sin(x * .9 + 1) + Math.sin(y * 1.1 + x * .5) + Math.sin(z * .8 - y * .6); return n > .55 ? '#5CC46B' : y > 5.1 || y < -5.2 ? '#ffffff' : '#3B8DEB'; })], grup, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#223', fog: false })); bumi.position.set(-20, 24, -80); bumi.castShadow = false; grup.userData.bumi = bumi; for (let i = 0; i < 14; i++) { const q = r() * 1.6 + .6, x = (r() < .5 ? -1 : 1) * (lebar + 4 + r() * 13), z = r() * 20 - 16, m = datar(new THREE.RingGeometry(q * .72, q, 26), '#EFF0FA', .02); m.position.set(x, .02, z); const c = datar(new THREE.CircleGeometry(q * .74, 26), '#9499BC', .016); c.position.set(x, .016, z); } }
    // Tanaman di kiri, kanan, dan belakang; tengahnya kosong supaya bangunan terlihat jelas
    const letak = X.isi.map(() => []), taruh = (x, z, i, s) => { if (g && Math.abs(x) < g / 2 + 1.6) return; if (X.laut && z < -11) return; letak[i].push([x, 0, z, r() * 6, s]); };
    for (let i = 0; i < 40; i++) { const x = (r() * 2 - 1) * 34, z = -8 - r() * 20, j = Math.floor(r() * 4); taruh(x, z, j, .85 + r() * .5); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) taruh(s * (lebar + 5.2 + (i % 3) * 3.2 + r() * 1.4), 1 - Math.floor(i / 3) * 3.6 - r() * 1.5, [3, 0, 1][(i + (s > 0 ? 1 : 0)) % 3], .7 + r() * .3);
    X.isi.forEach((n, i) => { if (letak[i].length) K.banyak(K.gabung(ISI[n](X)), n === 'palem' || n === 'payung' ? K.bahanDua : K.bahanUmum, (n === 'boneka' ? letak[i].slice(-3) : letak[i]).map(p => n === 'gedung' ? [p[0] * 1.25, 0, Math.min(p[2], -13), 0, p[4]] : ['lolipop', 'lampion', 'boneka', 'jamur', 'kaktus'].includes(n) ? [p[0], 0, p[2], (p[3] - 3) * .15, p[4]] : p), grup); });
    if (X.bunga.length) X.bunga.forEach(w => { const p = []; for (let i = 0; i < 16; i++) { const x = (r() * 2 - 1) * 16, z = 8 - r() * 16; if (Math.abs(x) > (g ? g / 2 + .8 : lebar + 2.6) && !(g && Math.abs(z) < 1.7)) p.push([x, 0, z, r() * 6, .8 + r() * .6]); } if (p.length) K.banyak(K.gabung([T('#3c8f3f', .025, .03, .36, [0, .18, 0], undefined, 5), ...[0, 1, 2, 3, 4].map(k => B(new THREE.SphereGeometry(.12, 7, 4), w, [Math.cos(k * 1.257) * .15, .38, Math.sin(k * 1.257) * .15], undefined, [1, .5, 1])), B(new THREE.SphereGeometry(.09, 7, 4), '#ffc629', [0, .42, 0])]), K.bahanUmum, p, grup); });
    if (X.api) K.jala([B(new THREE.LatheGeometry([[15, -1], [10, 4], [6, 10], [3.2, 16], [2.4, 17.6], [1.8, 17], [0, 16.4]].map(p => new THREE.Vector2(...p)), 30), (x, y) => wg(y / 17), [20, 0, -60])], grup, K.bahanDua).castShadow = false;
    // Rumah Pak Tani, kincir, dan orang-orangan sawah di belakang; pagar di tepi
    { const b = [...rumah(-10.5, -10.5, lebar), ...boneka(lebar + 3.6, -6)]; for (let x = -26; x <= 26; x += 1.6) { b.push(Q('#FFF6E0', .22, 1, .14, [x, .5, -14.2], undefined, .04)); } for (const y of [.35, .72]) b.push(Q('#F3E4BE', 53, .14, .08, [0, y, -14.2], undefined, 0)); if (!X.laut) K.jala(b, grup, K.bahanDua); else K.jala([...rumah(-10.5, -9, lebar), ...boneka(lebar + 3.6, -5)], grup, K.bahanDua); }
    kincir = K.sendi(grup, 11.5, 5.6, X.laut ? -9.2 : -16.2); K.jala([T('#E9573F', .3, .3, .5, [0, 0, 0], [PI / 2, 0, 0], 16), ...[0, 1, 2, 3].map(i => { const a = i * PI / 2; return Q('#FFF6E0', .7, 2.7, .08, [Math.sin(a) * 1.65, Math.cos(a) * 1.65, .1], [0, 0, -a], .03); })], kincir); K.jala([T((x, y) => Math.floor((y + 3) * 1.2) % 2 ? '#FFE9C8' : '#FFFFFF', .85, 1.5, 6, [0, 0, 0], undefined, 24).translate(11.5, 3, kincir.position.z - 1.3), N('#E9573F', 1.25, 1.5, [11.5, 6.7, kincir.position.z - 1.3], undefined, 24), Q('#8A5A34', .8, 1.5, .1, [11.5, .75, kincir.position.z + .12], undefined, .04)], grup);
    // Sawah berundak
    if (X.sawah) { const b = [], w = campur('#4FB548', '#C4EC6A'); for (let i = 0; i < 5; i++) b.push(B(new THREE.CylinderGeometry(1, 1.04, 1.3, 40), (x, y) => y > .6 ? w(i / 5) : '#9A6E45', [-15 + i * .8, .3 + i * 1.25, -34], undefined, [17 - i * 3, 1, 9 - i * 1.5]), B(new THREE.CylinderGeometry(1, 1.04, 1.3, 40), (x, y) => y > .6 ? w(1 - i / 5) : '#9A6E45', [17 - i * .8, .2 + i * 1.05, -36], undefined, [15 - i * 2.7, 1, 8 - i * 1.3])); K.jala(b, grup).castShadow = false; }
    if (X.pelangi) ['#FF6B6B', '#FFB347', '#FFE066', '#7ED97E', '#6FB8FF', '#B58CFF'].forEach((w, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(34 - i * 1.5, .8, 8, 60, PI), new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: .6, fog: false, depthWrite: false })); m.position.set(-12, -2, -78); grup.add(m); });
    awan = null; if (X.awan) { awan = new THREE.Group(); const bA = new THREE.MeshLambertMaterial({ color: X.awan, emissive: X.awan, emissiveIntensity: .25, fog: false }), geo = K.gabung([[0, 0, 0, 1.7], [1.7, -.25, 0, 1.2], [-1.7, -.3, 0, 1.25], [.7, .75, 0, 1.15]].map(([x, y, z, q]) => new THREE.SphereGeometry(q, 18, 12).toNonIndexed().scale(1, .78, .8).translate(x, y, z))); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(geo, bA); m.position.set((i - 3) * 15 + r() * 6, 13 + r() * 10, -48 - r() * 12); m.scale.setScalar(1 + r() * .9); awan.add(m); } grup.add(awan); }
    jatuh.visible = !!X.jatuh; if (X.jatuh) jatuh.material.color.set(X.jatuh);
  };
  // Rumput di bawah petak, tikar, dan peti disembunyikan
  K.sibakRumput = g => {
    g.updateWorldMatrix(true, true); const kotak = g.children.filter(o => !o.isSprite).map(o => new THREE.Box3().setFromObject(o)).filter(b => !b.isEmpty());
    grup.children.filter(m => m.userData.titik).forEach(m => { m.userData.titik.forEach(([x, y, z, r, s], i) => { bantu.position.set(x, y, z); bantu.rotation.set(0, r, 0); bantu.scale.setScalar(kotak.some(b => x > b.min.x - .15 && x < b.max.x + .15 && z > b.min.z - .15 && z < b.max.z + .15) ? .0001 : s); bantu.updateMatrix(); m.setMatrixAt(i, bantu.matrix); }); m.instanceMatrix.needsUpdate = true; });
  };
  K.gerakDunia = t => {
    K.waktu.value = t; if (awan) awan.children.forEach((m, i) => { m.position.x = ((m.position.x + 55 + .006) % 110) - 55; m.position.y += Math.sin(t * .3 + i) * .002; });
    if (kincir) kincir.rotation.z = -t * .5;
    if (grup?.userData.bumi) grup.userData.bumi.rotation.y = t * .06;
    if (jatuh.visible) { daftarJ.forEach(([x, y, z, q], i) => { const h = (y + (tema.naik ? t * (.25 + q * .3) : -t * (.7 + q * .6))) % 16, H = (h + 16) % 16; bantu.position.set(x + Math.sin(t * .8 + i) * .8, H, z); bantu.rotation.set(t + i, t * .7 + i, 0); bantu.scale.setScalar((.6 + q * .7) * Math.min(1, H, (16 - H) / 3)); bantu.updateMatrix(); jatuh.setMatrixAt(i, bantu.matrix); }); jatuh.instanceMatrix.needsUpdate = true; }
  };
})();
