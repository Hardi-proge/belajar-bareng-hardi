// Sepuluh wahana taman. Tiap wahana: { akar, gerak(t), kursi }. Kursi menghadap +z dan dipakai kamera saat anak ikut naik.
'use strict';
(() => {
  const { S, T, Q, N, C, G, P, mata, senyum } = K.A, B = K.bagian, PI = Math.PI, W6 = ['#F2553D', '#FFC629', '#43B65E', '#2F80E8', '#B45BE0', '#FF82AC'], KREM = '#FFF6E6';
  const HEWAN = ['kelinci', 'beruang', 'panda', 'kucing', 'ayam', 'penguin', 'monyet', 'gajah'];
  const hewan = (i, pos, putar, s = .4) => K.patung(HEWAN[i % 8]).clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(putar || [0, 0, 0]))), new THREE.Vector3(s, s, s)));
  const lingkar = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * PI * 2)).flat(), jala = (b, g) => K.jala(b, g, K.bahanDua), alas = (r, w = '#F2553D') => [B(K.tabung(r, r + .12, .24, 36), KREM, [0, .12, 0]), B(K.tabung(r + .13, r + .13, .1, 36), w, [0, .1, 0])];
  const atap = (r, t, y, w = ['#F2553D', KREM]) => lingkar(12, (i, a) => [B(new THREE.ConeGeometry(r, t, 3, 1, true, a, PI / 6), w[i % 2], [0, y, 0]), S(w[i % 2], [Math.sin(a + PI / 12) * r * .97, y - t / 2 - .05, Math.cos(a + PI / 12) * r * .97], [.2 * r / 2, .18, .07], [0, a + PI / 12, 0], 8)]);
  const BUAT = {
    komidi(akar) {
      jala(alas(2.2), akar); const p = K.sendi(akar, 0, .24, 0), kuda = [];
      jala([T('#FFC629', .3, .34, 2.7, [0, 1.35, 0]), ...lingkar(6, (i, a) => [T('#FFE08A', .03, .03, 2.6, [Math.sin(a) * 1.55, 1.3, Math.cos(a) * 1.55], undefined, 6)]), ...atap(2.35, 1.1, 3.1), S('#FFC629', [0, 3.75, 0], .18), ...lingkar(8, (i, a) => [S(W6[i % 6], [Math.sin(a) * .33, 1.5, Math.cos(a) * .33], .09, undefined, 8)])], p);
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, g = K.sendi(p, Math.sin(a) * 1.55, .3, Math.cos(a) * 1.55); g.rotation.y = a + PI / 2; jala([S(W6[i], [0, .28, 0], [.2, .2, .34]), S(W6[i], [0, .55, .32], [.12, .2, .14], [.4, 0, 0], 12), ...[[-.1, .2], [.1, .2], [-.1, -.2], [.1, -.2]].map(([x, z]) => T(W6[i], .045, .04, .3, [x, .04, z], [z, 0, 0], 8)), hewan(i, [0, .36, -.04], undefined, .36)], g); kuda.push(g); }
      const kursi = K.sendi(kuda[0], 0, 1.1, .1); return { kursi, gerak(t) { p.rotation.y = t * .5; kuda.forEach((g, i) => { g.position.y = .42 + Math.sin(t * 2.4 + i * 2.1) * .24; }); } };
    },
    cangkir(akar) {
      jala(alas(2.2, '#FF82AC'), akar); const p = K.sendi(akar, 0, .24, 0), c = []; jala([B(K.tabung(2.05, 2.05, .1, 36), '#FFD6E4', [0, .05, 0]), G('#FFFFFF', [[.001, .1], [.42, .1], [.6, .45], [.5, .8], [.2, .95], [.001, 1]], [0, 0, 0], 24), C('#FFFFFF', .2, .05, [.62, .52, 0]), S('#FF82AC', [0, 1.02, 0], .1, undefined, 10)], p);
      for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2, g = K.sendi(p, Math.sin(a) * 1.35, .1, Math.cos(a) * 1.35), w = W6[(i * 2 + 1) % 6]; jala([G(w, [[.001, .06], [.34, .06], [.55, .34], [.62, .66], [.57, .66], [.48, .3], [.001, .2]], [0, 0, 0], 24), C(KREM, .6, .03, [0, .64, 0], [PI / 2, 0, 0]), C(w, .17, .05, [.68, .38, 0]), B(K.tabung(.74, .6, .05, 24), KREM, [0, .03, 0]), hewan(i + 2, [0, .14, -.12], undefined, .4)], g); c.push(g); }
      const kursi = K.sendi(c[0], 0, .95, .5); return { kursi, gerak(t) { p.rotation.y = t * .45; c.forEach((g, i) => { g.rotation.y = -t * 1.5 * (i % 2 ? 1 : -1); }); } };
    },
    kora(akar) {
      jala([Q(KREM, 4.6, .2, 2.4, [0, .1, 0], undefined, .06), ...[-1, 1].flatMap(z => [-1, 1].map(s => T('#2F80E8', .1, .13, 4.3, [s * .95, 2.1, z * 1], [0, 0, s * .45], 10))), T('#FFC629', .11, .11, 2.3, [0, 4.02, 0], [PI / 2, 0, 0], 12), ...[-1, 1].map(z => S('#F2553D', [0, 4.02, z * 1.15], .2, undefined, 12))], akar);
      const a = K.sendi(akar, 0, 4.02, 0), bodi = K.A.datar([[-1.9, .75], [-1.5, 0], [-.9, -.35], [.9, -.35], [1.5, 0], [1.9, .75], [1.3, .4], [-1.3, .4]], 1, .05);
      jala([B(bodi, '#C2703A', [0, -3.1, 0]), Q('#FFC629', 2.9, .08, 1.16, [0, -2.86, 0], undefined, .03), ...[-1, 1].flatMap(s => [T('#FFF6E6', .05, .05, 2.9, [s * .62, -1.42, 0], [0, 0, s * .43], 8), S('#FFC629', [s * 1.95, -2.2, 0], .17, undefined, 10)]), ...[-1.05, -.45, .45, 1.05].flatMap((x, i) => [hewan(i + 1, [x, -2.92, -.22], [0, x > 0 ? -PI / 2 : PI / 2, 0], .4), hewan(i + 5, [x, -2.92, .24], [0, x > 0 ? -PI / 2 : PI / 2, 0], .4)])], a);
      const kursi = K.sendi(a, -1.5, -1.9, 0); kursi.rotation.y = PI / 2; return { kursi, gerak(t) { a.rotation.z = Math.sin(t * 1.5) * .95; } };
    },
    bianglala(akar) {
      jala([Q(KREM, 3.4, .2, 2.2, [0, .1, 0], undefined, .06), ...[-1, 1].flatMap(z => [-1, 1].map(s => T('#8765E6', .09, .13, 4, [s * .75, 1.95, z * .72], [0, 0, s * .37], 10))), T('#FFC629', .12, .12, 1.7, [0, 3.8, 0], [PI / 2, 0, 0], 12)], akar);
      const r = K.sendi(akar, 0, 3.8, 0), k = []; jala([...[-.42, .42].flatMap(z => [C('#F2553D', 2.7, .06, [0, 0, z], undefined, undefined, 48), C('#FFC629', 1.4, .04, [0, 0, z], undefined, undefined, 36), ...lingkar(8, (i, a) => [T(KREM, .03, .03, 2.7, [Math.sin(a) * 1.35, Math.cos(a) * 1.35, z], [0, 0, -a], 6)])]), ...lingkar(16, (i, a) => [S(W6[i % 6], [Math.sin(a) * 2.7, Math.cos(a) * 2.7, .5], .08, undefined, 8)]), B(K.geoBintang.clone(), '#FFC629', [0, 0, .9], undefined, .8)], r);
      for (let i = 0; i < 8; i++) { const g = K.sendi(akar, 0, 0, 0); jala([Q(W6[i % 6], .72, .3, .6, [0, -.62, 0], undefined, .08), N(W6[i % 6], .5, .24, [0, .02, 0], undefined, 12), ...[-.3, .3].map(x => T(KREM, .02, .02, .55, [x, -.25, 0], undefined, 6)), hewan(i, [0, -.72, 0], undefined, .3)], g); k.push(g); }
      const kursi = K.sendi(k[0], 0, -.12, .34); return { kursi, gerak(t) { r.rotation.z = -t * .32; k.forEach((g, i) => { const a = t * .32 + i / 8 * PI * 2; g.position.set(Math.sin(a) * 2.7, 3.8 + Math.cos(a) * 2.7, 0); g.rotation.z = Math.sin(t * 2 + i) * .06; }); } };
    },
    ayunan(akar) {
      jala([...alas(1.5, '#1FB3A6'), T('#FFF6E6', .28, .42, 3.6, [0, 1.9, 0]), ...lingkar(6, (i, a) => [S(W6[i], [Math.sin(a) * .36, 1.3 + i * .3, Math.cos(a) * .36], .09, undefined, 8)])], akar);
      const p = K.sendi(akar, 0, 3.8, 0), k = []; jala([...atap(1.75, .9, .5, ['#1FB3A6', '#FFE08A']), S('#F2553D', [0, 1.05, 0], .16), B(K.tabung(1.7, 1.3, .16, 36), '#FFC629', [0, 0, 0])], p);
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, q = K.sendi(p, 0, 0, 0); q.rotation.y = a; const g = K.sendi(q, 0, -.05, 1.55); jala([...[-.16, .16].map(x => T('#8A93A3', .014, .014, 1.75, [x, -.88, 0], undefined, 5)), Q(W6[i % 6], .42, .06, .34, [0, -1.78, 0], undefined, .02), hewan(i + 3, [0, -1.76, 0], [0, PI / 2, 0], .3)], g); k.push(g); }
      const kursi = K.sendi(k[0], .1, -1.05, 0); kursi.rotation.y = PI / 2; return { kursi, gerak(t) { p.rotation.y = t * 1.05; k.forEach((g, i) => { g.rotation.x = -.72 + Math.sin(t * 1.2 + i) * .07; }); } };
    },
    gurita(akar) {
      jala(alas(1.4, '#8765E6'), akar); const p = K.sendi(akar, 0, .24, 0), k = []; jala([S('#A77BF0', [0, 1.35, 0], [.95, 1, .95], undefined, 28), ...mata(.3, 1.5, .84, .19, .25), senyum(0, 1.2, .93, .2), S('#8A5AD8', [0, .5, 0], [.8, .45, .8]), ...[-1, 1].map(s => S('#FF9CC4', [s * .58, 1.2, .74], [.13, .08, .05], [0, s * .6, 0], 10))], p);
      for (let i = 0; i < 6; i++) { const q = K.sendi(p, 0, 0, 0); q.rotation.y = i / 6 * PI * 2 + PI / 6; const g = K.sendi(q, 0, .8, .5); jala([K.A.selang('#A77BF0', [[0, 0, 0], [0, .35, .5], [0, .3, 1.1], [0, 0, 1.6]], .15, u => 1.25 - u * .5), G(W6[i], [[.001, 0], [.3, .02], [.44, .3], [.4, .3], [.28, .1], [.001, .08]], [0, -.05, 1.75], 20), hewan(i, [0, 0, 1.72], [0, PI / 2, 0], .32)], g); k.push(g); }
      const kursi = K.sendi(k[0], .1, .7, 1.75); kursi.rotation.y = PI / 2; return { kursi, gerak(t) { p.rotation.y = t * .85; k.forEach((g, i) => { g.rotation.x = -.12 + Math.sin(t * 2 + i * PI * 2 / 3) * .34; }); } };
    },
    menara(akar) {
      jala([...alas(1.5, '#2F80E8'), ...[-1, 1].flatMap(x => [-1, 1].map(z => T('#F2553D', .07, .07, 6.8, [x * .32, 3.5, z * .32], undefined, 8))), ...lingkar(13, i => [Q(KREM, .72, .07, .72, [0, .5 + i * .5, 0], [0, i % 2 * PI / 4, 0], 0)]), Q('#FFC629', 1.1, .3, 1.1, [0, 7, 0], undefined, .08), N('#F2553D', .6, .7, [0, 7.5, 0]), S('#FFC629', [0, 7.95, 0], .14)], akar);
      const g = K.sendi(akar, 0, 1, 0); jala([C('#2F80E8', .78, .16, [0, 0, 0], [PI / 2, 0, 0]), C('#FFC629', .78, .05, [0, .16, 0], [PI / 2, 0, 0]), ...lingkar(6, (i, a) => [Q(W6[i], .5, .5, .12, [Math.sin(a) * .92, .22, Math.cos(a) * .92], [0, a, 0], .05), hewan(i + 1, [Math.sin(a) * 1.12, -.12, Math.cos(a) * 1.12], [0, a, 0], .36)])], g);
      const kursi = K.sendi(g, 0, .75, 1.3); return { kursi, gerak(t) { const u = t % 9; g.position.y = u < 5 ? .8 + 5.2 * K.halus(0, 5, u) : u < 6.4 ? 6 : u < 7.1 ? 6 - 5.2 * ((u - 6.4) / .7) ** 2 : .8 + Math.abs(Math.sin((u - 7.1) * 5)) * .5 * Math.max(0, 1 - (u - 7.1) / 1.4); g.rotation.y = u < 5 ? t * .25 : 0; } };
    },
    balon(akar) {
      jala([...alas(1.3, '#FF8E2B'), T('#8A5A30', .05, .05, .7, [.9, .5, 0], undefined, 8)], akar); const g = K.sendi(akar, 0, 2, 0);
      jala([...lingkar(12, (i, a) => [B(new THREE.SphereGeometry(1.55, 5, 20, a, PI / 6), W6[i % 6], [0, 2.7, 0], undefined, [1, 1.12, 1])]), B(K.tabung(.75, .42, .5, 24), '#F2553D', [0, 1.08, 0]), ...[-1, 1].flatMap(x => [-1, 1].map(z => T('#8A5A30', .02, .02, .75, [x * .33, .58, z * .33], undefined, 5))), Q('#C98A4B', .9, .55, .9, [0, 0, 0], undefined, .08), Q('#8A5A30', .98, .1, .98, [0, .28, 0], undefined, .04), hewan(6, [-.18, -.08, .1], [0, -.3, 0], .36), hewan(0, [.2, -.08, .12], [0, .3, 0], .36)], g);
      const tali = jala([T('#8A5A30', .02, .02, 1, [0, .5, 0], undefined, 5)], akar), kursi = K.sendi(g, 0, .72, .5); return { kursi, gerak(t) { g.position.set(Math.sin(t * .4) * .4, 3 + Math.sin(t * .35 - 1.5) * 2.4, Math.cos(t * .3) * .3); g.rotation.y = t * .16; tali.scale.y = Math.max(.1, g.position.y - .3); tali.rotation.z = -g.position.x / g.position.y; } };
    },
    pesawat(akar) {
      jala([...alas(1.5, '#43B65E'), T(KREM, .3, .45, 1.6, [0, .9, 0])], akar); const p = K.sendi(akar, 0, 1.8, 0), k = []; jala([S('#FFC629', [0, 0, 0], .5), N('#F2553D', .3, .8, [0, .75, 0]), ...lingkar(8, (i, a) => [S(W6[i % 6], [Math.sin(a) * .5, 0, Math.cos(a) * .5], .08, undefined, 8)])], p);
      for (let i = 0; i < 4; i++) { const q = K.sendi(p, 0, 0, 0); q.rotation.y = i / 4 * PI * 2; const g = K.sendi(q, 0, 0, .3), b = K.sendi(g, 0, 0, 1.85), w = W6[i]; jala([T('#FFFFFF', .06, .06, 1.8, [0, 0, .9], [PI / 2, 0, 0], 8)], g); jala([S(w, [0, .1, 0], [.62, .24, .27]), Q(KREM, .34, .06, 1.5, [.12, .1, 0], undefined, .03), Q(w, .2, .34, .06, [-.5, .3, 0], undefined, .02), Q(KREM, .2, .05, .6, [-.5, .16, 0], undefined, .02), S('#FFC629', [.62, .1, 0], .09, undefined, 10), Q('#5B6675', .03, .6, .08, [.7, .1, 0], [.6, 0, 0], .01), hewan(i + 4, [-.06, .06, 0], [0, PI / 2, 0], .36)], b); k.push([g, b]); }
      const kursi = K.sendi(k[0][1], .25, .85, 0); kursi.rotation.y = PI / 2; return { kursi, gerak(t) { p.rotation.y = t * .9; k.forEach(([g, b], i) => { g.rotation.x = -.25 + Math.sin(t * 1.3 + i * PI / 2) * .32; b.rotation.x = -g.rotation.x; b.rotation.z = Math.cos(t * 1.3 + i * PI / 2) * .15; }); } };
    },
    istana(akar) {
      const w = '#FF82AC', k = []; jala([Q('#FFC629', 4, .5, 3.4, [0, .25, 0], undefined, .22), Q('#8FD8FF', 3.4, .2, 2.8, [0, .5, .1], undefined, .1), ...[-1.8, 1.8].flatMap(x => [-1.5, 1.5].flatMap(z => [T(w, .3, .32, 2, [x, 1.2, z]), S(w, [x, 2.2, z], .32), N('#8765E6', .42, .8, [x, 2.8, z])])), Q(w, 3.4, 1.2, .4, [0, 1.1, -1.5], undefined, .18), ...[-1, 0, 1].map(x => Q(w, .6, .5, .4, [x * 1.05, 1.8, -1.5], undefined, .16)), ...[-1.8, 1.8].map(x => Q(w, .36, .7, 2.8, [x, .85, 0], undefined, .16))], akar);
      [[-1, .5], [0, -.3], [1, .6], [.3, .9]].forEach(([x, z], i) => { const g = K.sendi(akar, x, .6, z); jala([hewan(i * 3 + 1, [0, 0, 0], undefined, .5)], g); k.push(g); });
      const kursi = K.sendi(k[1], 0, 1.25, .2); return { kursi, gerak(t) { k.forEach((g, i) => { const u = Math.abs(Math.sin(t * 2.6 + i * .9)); g.position.y = .6 + u * 1.3; g.scale.y = 1 + (u < .25 ? (u - .25) * .9 : 0); if (i !== 1) g.rotation.y = Math.sin(t + i) * .8; }); } };
    }
  };
  K.buatWahana = id => { const akar = new THREE.Group(), w = BUAT[id](akar); w.gerak(0); return { id, akar, ...w }; };
  // Tempat wahana di sekeliling petak rel, menurut urutan terbukanya
  K.tempatWahana = (sx, sz) => [[-3.4, -1], [3.4, -1], [-10.4, -1], [10.4, -1], [-17.2, -1], [17.2, -1]].map(([x]) => [x, -sz - 6, 2.3]).concat([[-1, -2.5], [1, -2.5], [-1, 5], [1, 5]].map(([s, z]) => [s * (sx + 6.4), z + 1, 2.3]));
})();
