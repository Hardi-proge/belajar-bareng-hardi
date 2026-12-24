// Kereta roller coaster. Tiap gerbong menghadap +z, lantainya menempel di rel (y = 0).
'use strict';
(() => {
  const { S, T, Q, N, C, P, mata, senyum } = K.A, B = K.bagian, PI = Math.PI;
  const JENIS = {
    merah: { nama: 'Kereta merah', w: ['#F2553D'], list: '#FFC629', muka: () => [...[-.17, .17].map(x => S('#FFF6C8', [x, .3, .47], [.07, .07, .04], undefined, 12)), B(K.geoBintang.clone(), '#FFC629', [0, .32, .47], undefined, .2)] },
    lebah: { nama: 'Kereta lebah', w: ['#FFC629', '#3A2B22'], list: '#3A2B22', muka: () => [...mata(.13, .36, .46, .085), senyum(0, .27, .49, .08), ...[-1, 1].flatMap(s => [T('#3A2B22', .015, .015, .26, [s * .12, .58, .4], [.3, 0, -s * .3], 6), S('#3A2B22', [s * .16, .7, .44], .045, undefined, 8)])], tiap: () => [-1, 1].map(s => S('#E8F8FF', [s * .42, .46, -.12], [.2, .03, .13], [0, s * .3, s * .4], 12)) },
    hiu: { nama: 'Kereta hiu', w: ['#4E9BD0'], list: '#EAF6FF', muka: () => [S('#4E9BD0', [0, .28, .42], [.27, .2, .3]), S('#FFFFFF', [0, .2, .46], [.22, .12, .27]), ...mata(.18, .34, .56, .06, .5), ...[-.12, -.04, .04, .12].map(x => N('#FFFFFF', .035, .08, [x, .2, .7 - Math.abs(x) * .4], [PI, 0, 0], 6))], tiap: (i, n) => i === 0 || i === n - 1 ? [B(K.A.datar([[-.14, 0], [.16, 0], [-.12, .3]], .05, .02), '#3B7FB0', [0, .4, -.42], [0, -PI / 2, 0])] : [] },
    naga: { nama: 'Kereta naga', w: ['#34B36A', '#2A9C78'], list: '#FFC629', muka: () => [S('#34B36A', [0, .42, .5], [.23, .2, .27]), S('#8CE08F', [0, .34, .68], [.17, .11, .14]), ...mata(.12, .52, .62, .075), ...[-1, 1].flatMap(s => [N('#FFC629', .05, .24, [s * .13, .68, .4], [-.5, 0, -s * .3], 8), S('#1F6B46', [s * .06, .37, .81], .02, undefined, 6), S('#FF8E2B', [s * .26, .42, .4], [.05, .12, .09], [0, 0, -s * .5], 8)])], tiap: () => [-.3, 0].map(z => N('#FF8E2B', .06, .16, [0, .44, z - .1], undefined, 6)).slice(0, 1) },
    roket: { nama: 'Kereta roket', w: ['#F4F6FB'], list: '#2F6FD0', muka: () => [B(new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), '#F2553D', [0, .24, .42], [PI / 2, 0, 0], [.27, .44, .21]), S('#8FD8FF', [0, .4, .5], [.1, .06, .1])], tiap: (i, n) => [...[-1, 1].map(s => Q('#F2553D', .16, .05, .3, [s * .37, .16, -.18], [0, s * .35, 0], .02)), ...(i === n - 1 ? [T('#5B6675', .1, .16, .18, [0, .24, -.48], [PI / 2, 0, 0], 14), N('#FFB02E', .12, .4, [0, .24, -.72], [-PI / 2, 0, 0], 10)] : [])] },
    semangka: { nama: 'Kereta semangka', w: ['#3FAE57'], list: '#F2553D', muka: () => [...mata(.12, .32, .47, .075), senyum(0, .24, .5, .07), S('#7A4A2A', [0, .5, .4], [.02, .08, .02], [.4, 0, 0], 6)], tiap: () => [-.24, 0, .24].flatMap(z => [-1, 1].map(s => S('#1F7A3C', [s * .315, .24, z], [.02, .15, .05], undefined, 8))) },
    pelangi: { nama: 'Kereta pelangi', w: ['#FF6F9F', '#FFB23E', '#5CC46B', '#4FA8F0'], list: '#FFFFFF', muka: () => [S('#FFFFFF', [0, .46, .46], [.17, .19, .2]), S('#FFD9E6', [0, .38, .62], [.12, .1, .12]), ...mata(.1, .5, .6, .06), N('#FFC629', .045, .34, [0, .76, .52], [.35, 0, 0], 10), ...['#FF6F9F', '#FFB23E', '#5CC46B', '#4FA8F0'].map((w, i) => S(w, [0, .66 - i * .1, .3 - i * .04], [.06, .08, .1], undefined, 8))] },
    emas: { nama: 'Kereta emas', w: ['#FFC629'], list: '#D13D55', muka: () => [B(K.geoBintang.clone(), '#FFFFFF', [0, .3, .47], undefined, .3), ...[-.2, 0, .2].map((x, i) => S(['#2F7FE0', '#D13D55', '#3FA66B'][i], [x, .5, .44], .05, undefined, 8))], tiap: () => [-1, 1].map(s => S('#FFFFFF', [s * .33, .3, 0], .05, undefined, 8)) }
  };
  K.KERETA = JENIS;
  K.PANJANG_GERBONG = .98;
  const badan = (J, i, n) => {
    const w = J.w[i % J.w.length], garis = J.w.length === 2 && i % 2 === 0 ? J.w[1] : J.list, b = [
      Q(w, .6, .12, .84, [0, .13, 0], undefined, .05), ...[-1, 1].map(s => Q(w, .1, .3, .84, [s * .27, .27, 0], undefined, .045)), Q(w, .62, .32, .13, [0, .28, .37], undefined, .055), Q(w, .62, .44, .12, [0, .34, -.38], undefined, .055),
      ...[-1, 1].map(s => Q(garis, .03, .07, .76, [s * .325, .27, 0], undefined, .01)), T('#5B6675', .03, .03, .5, [0, .47, .24], [0, 0, PI / 2], 8), ...[-1, 1].flatMap(s => [-.27, .27].map(z => T('#39424F', .09, .09, .08, [s * .2, .05, z], [0, 0, PI / 2], 12)))];
    if (i > 0) b.push(T('#5B6675', .035, .035, .22, [0, .12, .5], [PI / 2, 0, 0], 6)); if (i === 0) b.push(...J.muka()); if (J.tiap) b.push(...J.tiap(i, n)); return b;
  };
  // Kereta lengkap; tiap gerbong punya tempat duduk untuk satu hewan
  K.buatKereta = (jenis, n = 4) => { const J = JENIS[jenis] || JENIS.merah, akar = new THREE.Group(), gerbong = []; for (let i = 0; i < n; i++) { const g = K.sendi(akar, 0, 0, 0); g.userData.badan = K.jala(badan(J, i, n), g, K.bahanDua); g.userData.kursi = K.sendi(g, 0, .02, -.06); gerbong.push(g); } return { akar, gerbong, jenis }; };
  const x = new THREE.Vector3(), m = new THREE.Matrix4(), o = { p: new THREE.Vector3(), t: new THREE.Vector3(), u: new THREE.Vector3() };
  K.taruhKereta = (kereta, L, s) => kereta.gerbong.forEach((g, i) => { L.titik(s - i * K.PANJANG_GERBONG, o); x.crossVectors(o.u, o.t).normalize(); m.makeBasis(x, o.u, o.t); g.quaternion.setFromRotationMatrix(m); g.position.copy(o.p).addScaledVector(o.u, .05); });
})();
