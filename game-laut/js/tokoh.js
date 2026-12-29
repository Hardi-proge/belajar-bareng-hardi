// Kancil, mengikuti desain "Kancil Panen Buah". Menghadap +z, kaki di y = 0, dengan fungsi gerak() untuk animasi.
'use strict';
(() => {
  const W = {
    kancil: '#C8653A', kancilTua: '#8A3E22', perut: '#FFE9C9', kuku: '#4A2A20', telinga: '#F7A79A', syal: '#F2553D', syalTua: '#D13D2B', mata: '#2B1A1A', pipi: '#FF9C86'
  };
  const B = K.bagian, S = (warna, pos, skala, putar, n = 22) => B(K.bola(1, n), warna, pos, putar, skala);
  const kapsul = (warna, r, t, pos, putar) => B(K.kapsul(r, t), warna, pos, putar);
  const senyum = (pos, r) => B(new THREE.TorusGeometry(r, r * .17, 8, 18, Math.PI * .8), W.mata, pos, [0, 0, Math.PI * 1.1]);

  // Sepasang mata: berkedip, dan berubah jadi mata senyum saat senang
  const mata = (kepala, x, y, z, r, ry) => [-1, 1].map(s => {
    const buka = K.sendi(kepala, s * x, y, z), tutup = K.sendi(kepala, s * x, y - r * .3, z + r * .25);
    buka.rotation.y = tutup.rotation.y = s * ry;
    K.jala([S(W.mata, [0, 0, 0], [r * .82, r, r * .45]), S('#ffffff', [-r * .24, r * .36, r * .38], [r * .27, r * .3, r * .12], undefined, 10), S('#ffffff', [r * .28, -r * .3, r * .38], [r * .13, r * .13, r * .08], undefined, 8)], buka);
    K.jala([B(new THREE.TorusGeometry(r * .8, r * .2, 8, 18, Math.PI), W.mata)], tutup);
    return { buka, tutup };
  });
  const kedip = (m, t, senang) => m.forEach(({ buka, tutup }) => { buka.visible = !senang; tutup.visible = senang; buka.scale.y = t % 3.4 < .13 ? .1 : 1; });

  K.buatKancil = () => {
    const akar = new THREE.Group(), tubuh = K.sendi(akar, 0, 0, 0), badan = K.sendi(tubuh, 0, 0, 0);
    tubuh.scale.setScalar(.85);
    K.jala([
      S(W.kancil, [0, .78, -.12], [.4, .39, .56]), S(W.perut, [0, .69, -.08], [.345, .35, .5]),
      ...[[-.24, 1.02, -.3], [.24, 1.02, -.3], [-.3, .9, -.46], [.3, .9, -.46], [-.31, .93, -.1], [.31, .93, -.1]].map(p => S(W.perut, p, [.045, .045, .055], undefined, 10)),
      B(new THREE.TorusGeometry(.285, .115, 14, 30), W.syal, [0, 1.02, .24], [Math.PI / 2 - .25, 0, 0]),
      S(W.syalTua, [.2, .97, .5], [.1, .1, .085]), S(W.syal, [.25, .78, .53], [.085, .2, .045], [.1, 0, .22]), S(W.syal, [.13, .8, .56], [.075, .16, .04], [.1, 0, -.15])
    ], badan);
    const ekor = K.sendi(badan, 0, .92, -.62);
    K.jala([S(W.kancil, [0, .06, -.06], [.09, .16, .09], [-.7, 0, 0]), S(W.perut, [0, .03, -.105], [.07, .13, .06], [-.7, 0, 0])], ekor);
    const kepala = K.sendi(badan, 0, 1.5, .3);
    K.jala([
      S(W.kancil, [0, 0, 0], [.56, .5, .5], undefined, 32), S(W.kancilTua, [0, .27, .13], [.15, .235, .34], [-.35, 0, 0]), S(W.perut, [0, -.17, .33], [.3, .215, .26]),
      S('#3A2020', [0, -.075, .575], [.085, .062, .05]), senyum([0, -.185, .575], .075),
      ...[-1, 1].flatMap(s => [S(W.perut, [s * .25, .13, .37], [.135, .075, .07], [-.3, s * .4, s * -.25]), S(W.pipi, [s * .39, -.17, .29], [.085, .055, .04], [0, s * .8, 0])])
    ], kepala);
    const m = mata(kepala, .275, 0, .415, .135, .45);
    const telinga = [-1, 1].map(s => {
      const g = K.sendi(kepala, s * .4, .36, -.03); g.rotation.set(-.1, s * .25, s * -.72);
      K.jala([S(W.kancil, [0, .2, 0], [.165, .31, .085]), S(W.telinga, [0, .19, .055], [.1, .22, .05])], g);
      return g;
    });
    const kaki = [[-.2, .24], [.2, .24], [-.2, -.42], [.2, -.42]].map(([x, z]) => {
      const g = K.sendi(tubuh, x, .6, z);
      K.jala([kapsul(W.kancil, .105, .28, [0, -.2, 0]), kapsul(W.kancil, .085, .1, [0, -.38, 0]), S(W.kuku, [0, -.52, .015], [.1, .085, .115])], g);
      return g;
    });
    return {
      akar, kepala,
      gerak(t, { laju = 0, udara = false, senang = false }) {
        const a = t * 14, k = Math.min(1, laju / 5);
        kaki.forEach((g, i) => { g.rotation.x = udara ? (i < 2 ? -.95 : .85) : Math.sin(a + (i === 0 || i === 3 ? 0 : Math.PI)) * .8 * k; });
        tubuh.rotation.x = udara ? -.18 : 0;
        badan.position.y = udara ? 0 : Math.abs(Math.sin(a)) * .08 * k + Math.sin(t * 2.4) * .012;
        kepala.rotation.set(Math.sin(a + 1) * .05 * k, 0, Math.sin(t * 1.3) * .05 * (1 - k) + (senang ? Math.sin(t * 9) * .14 : 0));
        telinga.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = s * (-.72 - (udara ? .4 : 0) + Math.sin(a) * .14 * k - (Math.sin(t * 1.7 + i * 2) > .96 ? .25 : 0)); });
        ekor.rotation.y = Math.sin(t * (senang ? 22 : 9)) * .5;
        kedip(m, t, senang);
      }
    };
  };
})();
