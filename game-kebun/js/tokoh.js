// Pak Tani dan teman hewannya. Hewan mengikuti desain "Kancil Panen Buah". Semua menghadap +z, kaki di y = 0.
// Setiap tokoh punya fungsi gerak() untuk animasi.
'use strict';
(() => {
  const W = {
    kancil: '#C8653A', kancilTua: '#8A3E22', perut: '#FFE9C9', kuku: '#4A2A20', telinga: '#F7A79A', syal: '#F2553D', syalTua: '#D13D2B', mata: '#2B1A1A', pipi: '#FF9C86',
    monyet: '#9A5B38', muka: '#FFD9AE', rompi: '#2F7FE0', gajah: '#8FB0CF', gajahTelinga: '#F6B3BE', bunga: '#FF6FA3', kuning: '#FFC629',
    kura: '#7CC66B', tempurung: '#3F8F5B', tempurungTua: '#2C6E48', caping: '#F0C36A', capingTua: '#CF9640'
  };
  const B = K.bagian, S = (warna, pos, skala, putar, n = 22) => B(K.bola(1, n), warna, pos, putar, skala);
  const kapsul = (warna, r, t, pos, putar) => B(K.kapsul(r, t), warna, pos, putar);
  const selang = (warna, titik, r, lancip) => {
    const c = new THREE.CatmullRomCurve3(titik.map(p => new THREE.Vector3(...p))), N = 26, R = 10, g = new THREE.TubeGeometry(c, N, r, R);
    if (lancip) {
      const a = g.attributes.position, p = new THREE.Vector3();
      for (let i = 0; i <= N; i++) { const o = c.getPointAt(i / N), k = lancip(i / N); for (let j = 0; j <= R; j++) { const q = i * (R + 1) + j; p.fromBufferAttribute(a, q).sub(o).multiplyScalar(k).add(o); a.setXYZ(q, p.x, p.y, p.z); } }
    }
    return B(g, warna);
  };
  const senyum = (pos, r) => B(new THREE.TorusGeometry(r, r * .17, 8, 18, Math.PI * .8), W.mata, pos, [0, 0, Math.PI * 1.1]);
  const mekar = (pos, r, warna, putar) => {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...putar)).setPosition(...pos), b = [S(W.kuning, [0, 0, r * .12], [r * .34, r * .34, r * .22], undefined, 12)];
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; b.push(S(warna, [Math.cos(a) * r * .62, Math.sin(a) * r * .62, 0], [r * .45, r * .45, r * .2], undefined, 12)); }
    return b.map(g => g.applyMatrix4(m));
  };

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

  const monyet = () => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0);
    K.jala([
      ...[-1, 1].flatMap(s => [kapsul(W.monyet, .13, .2, [s * .18, .26, 0]), S(W.muka, [s * .19, .09, .08], [.15, .09, .21])]),
      S(W.monyet, [0, .74, 0], [.38, .42, .34]), S(W.muka, [0, .72, .09], [.27, .34, .27]),
      selang(W.monyet, [[0, .5, -.3], [-.25, .4, -.6], [-.65, .55, -.6], [-.72, .95, -.5], [-.5, 1.05, -.45], [-.45, .88, -.45]], .06), S(W.monyet, [-.45, .88, -.45], [.06, .06, .06])
    ], badan);
    K.jala([B(new THREE.SphereGeometry(1, 36, 20, Math.PI / 2 + .5, Math.PI * 2 - 1, .42, 1.55), W.rompi, [0, .76, 0], undefined, [.415, .44, .385])], badan, K.bahanDua);
    const tangan = [-1, 1].map(s => {
      const g = K.sendi(badan, s * .34, .96, 0);
      K.jala([S(W.rompi, [0, 0, 0], [.15, .15, .16]), kapsul(W.monyet, .085, .36, [0, -.26, 0]), S(W.muka, [0, -.52, 0], [.115, .115, .1])], g);
      return g;
    });
    const kepala = K.sendi(badan, 0, 1.5, .04), lancip = t => 1.1 - t * .8;
    K.jala([
      S(W.monyet, [0, 0, 0], [.52, .48, .46], undefined, 30), S(W.muka, [0, -.17, .3], [.32, .215, .23]), S('#6E3B22', [0, -.08, .525], [.055, .035, .03]), senyum([0, -.18, .515], .09),
      ...[-1, 1].flatMap(s => [S(W.monyet, [s * .53, .02, -.02], [.18, .2, .1]), S(W.muka, [s * .545, .02, .055], [.115, .135, .055]), S(W.muka, [s * .17, .07, .29], [.225, .235, .2]), S(W.pipi, [s * .34, -.12, .385], [.075, .05, .04], [0, s * .6, 0])]),
      selang(W.monyet, [[0, .42, .05], [.03, .6, .07], [.14, .64, .1]], .055, lancip), selang(W.monyet, [[-.05, .42, .05], [-.08, .56, .07], [-.17, .58, .1]], .05, lancip)
    ], kepala);
    return { akar, badan, kepala, m: mata(kepala, .18, .07, .475, .115, .2), lengan(w, senang) {
      tangan.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = s * (senang ? 2.5 + Math.sin(w * 13) * .3 : i ? 2.4 + Math.sin(w * 5) * .3 : .5); });
    } };
  };

  const gajah = () => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0), G = W.gajah;
    K.jala([
      S(G, [0, .82, -.15], [.6, .55, .68], undefined, 28),
      ...[[-.3, .22], [.3, .22], [-.3, -.5], [.3, -.5]].flatMap(([x, z]) => [B(K.tabung(.19, .215, .5, 20), G, [x, .29, z]), S(G, [x, .07, z], [.215, .07, .215]),
        ...[-.1, 0, .1].map(d => S('#FFF6E0', [x + d, .07, z + .2 - Math.abs(d) * .35], [.045, .05, .03], undefined, 10))]),
      selang(G, [[0, .95, -.8], [.05, .75, -.95], [.12, .55, -.95]], .04), S('#5F82A3', [.13, .5, -.95], [.06, .08, .06])
    ], badan);
    const kepala = K.sendi(badan, 0, 1.42, .36);
    K.jala([
      S(G, [0, 0, 0], [.57, .54, .5], undefined, 32), ...[-1, 1].map(s => S(W.pipi, [s * .38, -.14, .34], [.09, .06, .04], [0, s * .8, 0])),
      selang(G, [[0, -.05, .38], [0, -.18, .64], [.02, -.42, .76], [.06, -.62, .88], [.12, -.55, 1.06], [.13, -.42, 1.08]], .155, t => 1.15 - t * .55), S(G, [.13, -.42, 1.08], [.09, .03, .09]),
      senyum([-.2, -.29, .4], .07), ...mekar([.26, .46, .24], .2, W.bunga, [-.7, .35, 0]), ...mekar([0, .52, .2], .13, '#FFFFFF', [-.8, 0, 0])
    ], kepala);
    const telinga = [-1, 1].map(s => {
      const g = K.sendi(kepala, s * .5, .06, -.1); g.rotation.set(0, s * -.35, s * -.12);
      K.jala([S(G, [s * .3, 0, 0], [.42, .46, .085]), S(W.gajahTelinga, [s * .31, -.02, .05], [.31, .35, .06])], g);
      return g;
    });
    return { akar, badan, kepala, m: mata(kepala, .27, .08, .425, .125, .4), lengan(w, senang) {
      telinga.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * (.35 + Math.sin(w * (senang ? 13 : 2.4)) * .25); });
    } };
  };

  const kura = () => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0), atas = new THREE.Vector3(0, 1, 0);
    const keping = (th, ph, r) => {
      const x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph);
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(atas, new THREE.Vector3(x / .68, y / .62, z / .76).normalize()));
      return B(K.tabung(r * .86, r, .05, 6), W.tempurungTua, [x * .68, .44 + y * .62, -.05 + z * .76], [e.x, e.y, e.z]);
    };
    K.jala([
      S(W.kura, [0, .45, 0], [.6, .24, .7]), B(new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), W.tempurung, [0, .44, -.05], undefined, [.68, .62, .76]),
      B(new THREE.TorusGeometry(.685, .085, 12, 40), W.kuning, [0, .46, -.05], [Math.PI / 2, 0, 0], [1, 1.12, 1]),
      keping(0, 0, .2), ...[0, 1, 2, 3, 4, 5].map(i => keping(.8, i / 6 * Math.PI * 2 + .52, .17)),
      ...[[-.4, .38], [.4, .38], [-.38, -.45], [.38, -.45]].map(([x, z]) => S(W.kura, [x, .24, z], [.2, .25, .22])),
      S(W.kura, [0, .35, -.82], [.07, .06, .16]), S(W.kura, [0, .72, .68], [.2, .36, .2], [.35, 0, 0])
    ], badan);
    const kepala = K.sendi(badan, 0, 1.18, .85), tinggi = r => .42 * Math.pow(1 - r / .72, 1.15), profil = [];
    K.jala([S(W.kura, [0, 0, 0], [.46, .42, .42], undefined, 30), ...[-1, 1].map(s => S(W.pipi, [s * .31, -.13, .27], [.08, .052, .04], [0, s * .8, 0])), senyum([0, -.12, .4], .09)], kepala);
    for (let i = 0; i <= 16; i++) profil.push(new THREE.Vector2(.72 * i / 16, tinggi(.72 * i / 16)));
    profil.push(new THREE.Vector2(.72, -.03), new THREE.Vector2(.6, .01), new THREE.Vector2(0, .3));
    const topi = K.sendi(kepala, 0, .33, -.03); topi.rotation.x = -.12;
    K.jala([B(new THREE.LatheGeometry(profil, 40), W.caping), ...[.2, .38, .55, .71].map(r => B(new THREE.TorusGeometry(r, .014, 6, 40), W.capingTua, [0, tinggi(r) + .005, 0], [Math.PI / 2, 0, 0]))], topi, K.bahanDua);
    return { akar, badan, kepala, m: mata(kepala, .2, .03, .36, .12, .4), lengan() {} };
  };

  // Teman bulat: satu pola tubuh, beda warna, telinga, dan muka
  const bulat = ({ w, perut, tua = w, telinga, moncong = perut, baju, paruh, lingkarMata, sayap }) => () => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0);
    K.jala([
      S(w, [0, .64, 0], [.43, .48, .39], undefined, 26), S(perut, [0, .6, .1], [.31, .38, .32]), ...[-1, 1].map(s => S(paruh ? '#FF9A2E' : tua, [s * .2, .09, .1], [.17, .1, .23])),
      B(new THREE.TorusGeometry(.27, .09, 12, 26), baju, [0, 1.03, .02], [PI2 - .1, 0, 0]), S(baju, [.14, .9, .3], [.08, .15, .05], [.1, 0, .25]), ...(paruh ? [] : [S(tua, [0, .4, -.4], [.12, .12, .12])])
    ], badan);
    const tangan = [-1, 1].map(s => { const g = K.sendi(badan, s * .37, .92, 0); K.jala(sayap ? [S(tua, [0, -.24, 0], [.09, .3, .19])] : [kapsul(w, .1, .28, [0, -.2, 0]), S(tua, [0, -.42, 0], [.12, .12, .11])], g); return g; });
    const kepala = K.sendi(badan, 0, 1.46, .03);
    K.jala([
      S(w, [0, 0, 0], [.54, .49, .47], undefined, 30), ...telinga,
      ...(paruh ? [B(new THREE.ConeGeometry(.12, .24, 14), '#FF9A2E', [0, -.08, .53], [PI2, 0, 0], [1.3, 1, .8])] : [S(moncong, [0, -.15, .34], [.22, .16, .18]), S('#3A2020', [0, -.07, .515], [.065, .045, .035]), senyum([0, -.15, .515], .07)]),
      ...(lingkarMata ? [-1, 1].map(s => S(lingkarMata, [s * .22, .05, .36], [.16, .18, .12], [0, s * .4, s * -.3])) : []), ...[-1, 1].map(s => S(W.pipi, [s * .37, -.14, .3], [.085, .055, .04], [0, s * .8, 0]))
    ], kepala);
    return { akar, badan, kepala, m: mata(kepala, .21, .05, .43, .115, .32), lengan(w2, senang) { tangan.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = s * (senang ? 2.4 + Math.sin(w2 * 13) * .35 : .35 + Math.sin(w2 * 2) * .06); }); } };
  };
  const PI2 = Math.PI / 2, dua = f => [-1, 1].flatMap(f), kupingBulat = (w, dalam) => dua(s => [S(w, [s * .4, .38, -.02], [.19, .19, .12]), S(dalam, [s * .41, .38, .07], [.11, .11, .06])]);
  const TEMAN = {
    monyet, gajah, kura,
    kelinci: bulat({ w: '#FFFFFF', perut: '#FFE3E8', baju: '#8A6BE8', telinga: dua(s => [S('#FFFFFF', [s * .2, .74, -.03], [.13, .42, .09], [0, 0, s * -.16]), S('#FFB3C2', [s * .205, .74, .045], [.07, .31, .04], [0, 0, s * -.16])]) }),
    beruang: bulat({ w: '#B87A48', perut: '#F3D3A4', tua: '#9A6236', baju: '#43B65E', telinga: kupingBulat('#B87A48', '#F3D3A4') }),
    panda: bulat({ w: '#FFFFFF', perut: '#F4F4F4', tua: '#39424F', baju: '#1FB3A6', lingkarMata: '#39424F', telinga: kupingBulat('#39424F', '#39424F') }),
    kucing: bulat({ w: '#FFA94A', perut: '#FFF0D6', baju: '#2F80E8', telinga: dua(s => [B(new THREE.ConeGeometry(.2, .36, 14), '#FFA94A', [s * .34, .47, 0], [0, 0, s * -.35], [1, 1, .55]), B(new THREE.ConeGeometry(.12, .24, 12), '#FFB3C2', [s * .335, .45, .06], [0, 0, s * -.35], [1, 1, .45])]).concat([-.16, 0, .16].map(x => S('#E3812B', [x, .4, .24], [.035, .12, .06], [-.6, 0, 0], 8))) }),
    ayam: bulat({ w: '#FFD84D', perut: '#FFF0B8', tua: '#F5BE28', baju: '#F2492F', paruh: true, sayap: true, telinga: [-.12, 0, .12].map((x, i) => S('#F2492F', [x, .52 + (i === 1 ? .06 : 0), 0], [.08, .13, .08], undefined, 10)) }),
    bebek: bulat({ w: '#FFFFFF', perut: '#FFF6E0', tua: '#F0E6D2', baju: '#2F80E8', paruh: true, sayap: true, telinga: [S('#FFFFFF', [0, .5, -.05], [.09, .15, .09], undefined, 10), S('#FFFFFF', [.07, .56, -.1], [.06, .12, .06], [0, 0, -.5], 10)] }),
    sapi: bulat({ w: '#FFFFFF', perut: '#FFF1E6', tua: '#5A4038', baju: '#F2492F', moncong: '#FFB9B4', telinga: dua(s => [S('#5A4038', [s * .56, .2, -.02], [.2, .11, .07], [0, 0, s * -.25], 14), S('#FFB9B4', [s * .57, .2, .04], [.12, .06, .04], [0, 0, s * -.25], 10), B(new THREE.ConeGeometry(.08, .26, 10), '#FFE9B8', [s * .27, .53, 0], [0, 0, s * -.35])]).concat([S('#5A4038', [.24, .14, .3], [.2, .24, .18]), S('#5A4038', [-.3, .3, -.2], [.24, .2, .22])]) }),
    domba: bulat({ w: '#F6D3B4', perut: '#FFFFFF', tua: '#8A6250', baju: '#43B65E', telinga: dua(s => [S('#F6D3B4', [s * .56, .02, 0], [.19, .1, .08], [0, 0, s * -.35], 14)]).concat([[0, .46, .1, .26], [.26, .4, .06, .22], [-.26, .4, .06, .22], [.4, .2, -.12, .22], [-.4, .2, -.12, .22], [0, .36, -.26, .3], [.24, .1, -.36, .26], [-.24, .1, -.36, .26], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * .785) * .32, -.82 + i % 2 * .16, Math.sin(i * .785) * .3 - .06, .2])].map(([x, y, z, r]) => S('#FFFFFF', [x, y, z], r, undefined, 12))) })
  };
  K.TEMAN = Object.keys(TEMAN);
  // Caping anyaman. emas: hadiah untuk 100 level
  const profilCaping = [[.001, .5], [.12, .44], [.42, .22], [.78, .01], [.8, -.03], [.76, -.04], [.4, .15], [.001, .36]];
  K.buatCaping = emas => {
    const g = new THREE.Group(), w = emas ? '#FFC629' : W.caping, t = emas ? '#E39A00' : W.capingTua;
    K.jala([B(new THREE.LatheGeometry(profilCaping.map(p => new THREE.Vector2(...p)), 40), w), ...[[.2, .385], [.42, .222], [.6, .117], [.785, .005]].map(([r, y]) => B(new THREE.TorusGeometry(r, emas ? .028 : .016, 6, 44), t, [0, y, 0], [PI2, 0, 0])), S(t, [0, .5, 0], [.06, .05, .06], undefined, 10),
      ...(emas ? Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return S(['#F2553D', '#2F7FE0', '#3FA66B', '#FFFFFF'][i % 4], [Math.cos(a) * .5, .2, Math.sin(a) * .5], [.075, .06, .075], undefined, 12); }) : [])], g, K.bahanDua); g.children[0].castShadow = g.children[0].receiveShadow = false; g.scale.setScalar(.86); return g; // tanpa bayangan supaya mukanya tetap terang
  };
  // Pak Tani: kumis putih, baju hijau, sarung di leher, celana biru, sepatu bot
  K.buatPetani = () => {
    const akar = new THREE.Group(), badan = K.sendi(akar, 0, 0, 0), KULIT = '#E3A577', BAJU = '#3FA35C', TUA = '#2F8449', CELANA = '#3C6FB5', BOT = '#F2B632', RAMBUT = '#F4F1EA';
    const kaki = [-1, 1].map(s => { const g = K.sendi(akar, s * .19, .55, 0); K.jala([kapsul(CELANA, .15, .22, [0, -.12, 0]), B(K.tabung(.165, .17, .24, 18), BOT, [0, -.36, 0]), S(BOT, [0, -.46, .08], [.17, .1, .25])], g); return g; });
    K.jala([
      S(BAJU, [0, .86, 0], [.44, .46, .37], undefined, 28), S(CELANA, [0, .62, 0], [.42, .27, .36], undefined, 24), B(new THREE.TorusGeometry(.4, .04, 8, 30), '#7A4B2E', [0, .72, 0], [PI2, 0, 0], [1.03, .88, 1]), S('#FFC629', [0, .72, .37], [.07, .055, .03], undefined, 10),
      ...[1.0, 1.14].map(y => S('#FFF6E0', [0, y, .37 - (y - 1) * .5], [.03, .03, .02], undefined, 8)),
      B(new THREE.TorusGeometry(.26, .095, 12, 28), W.syal, [0, 1.24, .02], [PI2 - .12, 0, 0]), S(W.syal, [.2, 1.05, .33], [.09, .19, .05], [.1, 0, .25]), S('#FFF6E0', [.215, .98, .37], [.075, .025, .02], [.1, 0, .25], 8)
    ], badan);
    const tangan = [-1, 1].map(s => { const g = K.sendi(badan, s * .4, 1.1, 0); K.jala([S(BAJU, [0, -.03, 0], [.15, .15, .15]), kapsul(BAJU, .12, .2, [0, -.18, 0]), B(new THREE.TorusGeometry(.105, .035, 8, 18), TUA, [0, -.33, 0], [PI2, 0, 0]), kapsul(KULIT, .085, .1, [0, -.42, 0]), S(KULIT, [0, -.55, 0], [.125, .125, .11])], g); return g; });
    const kepala = K.sendi(badan, 0, 1.66, .03);
    K.jala([
      S(KULIT, [0, 0, 0], [.5, .47, .45], undefined, 32), S(RAMBUT, [0, .06, -.1], [.515, .44, .42], undefined, 24), ...dua(s => [S(KULIT, [s * .5, -.02, .02], [.1, .13, .07]), S('#CF8A5E', [s * .515, -.02, .06], [.05, .075, .03], undefined, 10), S(W.pipi, [s * .33, -.13, .32], [.09, .06, .04], [0, s * .75, 0]), S(RAMBUT, [s * .19, .2, .405], [.125, .045, .05], [0, s * .4, s * -.2], 12), S(RAMBUT, [s * .13, -.17, .455], [.165, .07, .07], [0, s * .35, s * .28], 14)]),
      S('#D4895C', [0, -.06, .47], [.085, .08, .075], undefined, 14), S('#8A3E32', [0, -.265, .39], [.085, .05, .04], undefined, 12)
    ], kepala);
    const m = mata(kepala, .19, .05, .4, .095, .35);
    return { akar, kepala, tangan, gerak(t, { senang = false }) {
      const n = Math.sin(t * 2.2); badan.scale.set(1 + n * .006, 1 + n * .012, 1); kepala.rotation.z = Math.sin(t * (senang ? 7 : 1.3)) * (senang ? .1 : .04); kepala.rotation.y = Math.sin(t * .7) * .12;
      tangan.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = s * (senang ? 2.35 + Math.sin(t * 12) * .3 : i ? .3 + n * .05 : 1.9 + Math.sin(t * 3.4) * .22 * (Math.sin(t * .5) > 0 ? 1 : 0) - (Math.sin(t * .5) > 0 ? 0 : 1.55)); }); kaki.forEach((g, i) => { g.rotation.x = senang ? Math.sin(t * 12 + i * Math.PI) * .25 : 0; }); kedip(m, t, senang);
    } };
  };
  const kancil = () => { const k = K.buatKancil(); return { ...k, badan: null, gerak: (w, senang, makan) => { k.gerak(w, { senang: !!senang && !makan }); k.akar.children[0].position.y = senang && !makan ? Math.abs(Math.sin(w * 6.5)) * .4 : 0; if (makan) k.kepala.rotation.x = .16 + Math.sin(w * 15) * .05; } }; };
  K.buatTeman = jenis => {
    if (jenis === 'kancil') return kancil();
    const t = TEMAN[jenis]();
    t.gerak = (w, senang, makan) => { // makan: mengunyah, kepala mengangguk
      const l = senang && !makan ? Math.abs(Math.sin(w * 6.5)) : 0, n = Math.sin(w * 2.2);
      t.badan.position.y = l * .4;
      t.badan.scale.set(1 + n * .008 - l * .03, 1 + n * .014 + l * .05, 1);
      t.kepala.rotation.z = Math.sin(w * (senang ? 6.5 : 1.4)) * (senang ? .12 : .05);
      const k = makan ? Math.sin(w * 15) : 0; t.kepala.scale.set(1 + k * .035, 1 - k * .045, 1 + k * .035); t.kepala.rotation.x = makan ? .16 + k * .05 : 0;
      t.lengan(w, senang); kedip(t.m, w + 1.3, !!senang);
    };
    return t;
  };
})();
