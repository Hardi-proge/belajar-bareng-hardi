// Rumah dan bangunan adat. Semua menghadap +z.
'use strict';
(() => {
  const { S, T, C, Q, N, G, datar, atap, limas, tangga, tiang, kisi, geser } = K.A, PI = Math.PI, B = K.bagian;
  const KAYU = '#A0643A', TUA = '#7A4A2A', MUDA = '#C98D55', IJUK = '#4A3B36', JERAMI = '#D3A75A';
  const garis = (a, b, k) => (x, y, z) => Math.sin(y * k) > 0 ? a : b;
  const jendela = (w, x, y, z, l = .34, t = .42, dalam = '#3A2A26') => [Q(w, l, t, .06, [x, y, z], undefined, .015), Q(dalam, l * .66, t * .7, .06, [x, y, z + .02], undefined, 0)];
  const papan = (w, x, y, z, pos, n, w2) => Array.from({ length: n }, (_, i) => Q(i % 2 ? w : w2, x / n, y, z, [pos[0] - x / 2 + x / n * (i + .5), pos[1], pos[2]], undefined, 0));

  Object.assign(K.bendaDari, {
    // Rumah Gadang: badan melebar ke atas, atap gonjong bertingkat
    gadang: () => {
      const badan = new THREE.BoxGeometry(3, 1, 1.25, 14, 1, 1), a = badan.attributes.position; for (let i = 0; i < a.count; i++) { const k = a.getY(i) > 0 ? 1.12 : 1; a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } badan.computeVertexNormals();
      const gonjong = (l, w, y, t, z = 0) => geser(atap((x, q) => q > y + t * .9 ? '#6A5348' : Math.sin(q * 22) > 0 ? IJUK : '#5A4840', { bubung: u => [u * l * (1 + .06 * u * u), y + t * (.42 + .75 * Math.pow(Math.abs(u), 2.6))], tepi: u => [u * l * .97, y - .02 + .2 * u * u, w], cekung: .1 }), g => g.translate(0, 0, z));
      return [...tiang(TUA, .07, .6, kisi(5, 2, 1.35, .5)), B(badan, (x, y) => y > .3 || y < -.38 ? '#E8B23A' : '#B5422F', [0, 1.08, 0]),
        ...[-1.15, -.72, .72, 1.15].flatMap(x => jendela('#F3D27A', x, 1.12, .665)), ...jendela('#F3D27A', 0, 1.02, .665, .46, .78), ...[-1.4, -.94, -.42, .42, .94, 1.4].map(x => Q('#2F7A55', .07, .96, .05, [x * 1.03, 1.08, .67], undefined, 0)),
        ...gonjong(1.85, .98, 1.55, .95), ...gonjong(1.12, .72, 1.98, .98), ...gonjong(.6, .5, 2.34, 1.02), ...[1.95, 1.18, .63].flatMap((x, i) => [-1, 1].map(s => N('#E8B23A', .035, .26, [s * x * 1.005, [2.72, 3.22, 3.62][i], 0], [0, 0, -s * .3], 8))),
        // Atap kecil di atas tangga
        ...tangga(MUDA, .7, .62, .72), ...tiang(TUA, .04, 1.5, [[-.4, 1.25], [.4, 1.25]]), ...geser(atap(IJUK, { bubung: u => [u * .62, 1.72 + .42 * Math.pow(Math.abs(u), 2.4)], tepi: u => [u * .6, 1.5 + .08 * u * u, .42], nu: 14 }), g => g.translate(0, 0, 1.1))];
    },
    // Nuwo Sesat: balai panggung dengan tangga berpayung
    sesat: () => {
      const payung = (w, x, z) => [T('#F4F1E6', .025, .025, 1.25, [x, .75, z], undefined, 6), N(w, .3, .2, [x, 1.42, z], undefined, 14), T(w, .3, .3, .07, [x, 1.29, z], undefined, 14), S('#E8B23A', [x, 1.55, z], .04, undefined, 8)];
      return [...tiang(TUA, .07, .8, kisi(5, 3, 1.35, .6)), Q(MUDA, 3.1, .12, 1.7, [0, .84, 0]), ...papan('#B87644', 2.5, .85, .06, [0, 1.3, .32], 12, '#A86838'), Q('#A86838', 2.5, .85, .9, [0, 1.3, -.16], undefined, 0), ...[-.95, -.55, .55, .95].flatMap(x => jendela('#F1DDAE', x, 1.34, .37)), ...jendela('#F1DDAE', 0, 1.25, .37, .4, .7),
        ...tiang('#E8DCC0', .045, .9, kisi(6, 1, 1.45, 0).map(([x]) => [x, .76]), .88), ...[-1, 1].map(s => Q('#F1DDAE', 1, .07, .05, [s * .98, 1.14, .78], undefined, 0)), ...[-1, 1].flatMap(s => Array.from({ length: 6 }, (_, i) => Q('#F1DDAE', .04, .28, .04, [s * (.55 + i * .17), 1, .78], undefined, 0))),
        limas('#8E4630', [3.5, 2.1], [2.7, 1.1], 1.76, .38), ...atap(garis('#A5553A', '#8E4630', 26), { bubung: u => [u * 1.42, 2.85], tepi: u => [u * 1.4, 2.1, .72], nu: 10 }), ...[-1, 1].map(s => B(datar([[-.68, 0], [.68, 0], [0, .72]], .04, 0), '#F1DDAE', [s * 1.36, 2.1, 0], [0, PI / 2, 0])), Q('#E8B23A', 2.9, .06, .07, [0, 2.87, 0], undefined, 0),
        ...[-1, 1].flatMap(s => [Q('#E8B23A', .06, .42, .05, [s * 1.45, 2.95, .1], [.5, 0, 0], 0), Q('#E8B23A', .06, .42, .05, [s * 1.45, 2.95, -.1], [-.5, 0, 0], 0)]),
        ...tangga(MUDA, .85, .86, .85, 0, 6), ...payung('#FFFFFF', -.62, 1.35), ...payung('#FFC629', .62, 1.35), ...payung('#E5353F', -.62, 1.95), ...payung('#FFFFFF', .62, 1.95)];
    },
    // Julang Ngapak: atap melebar seperti sayap
    julang: () => {
      const bilik = (x, y) => (Math.floor(x * 7) + Math.floor(y * 7)) % 2 ? '#E6C78B' : '#D4AE6C';
      const sayap = new THREE.Shape(); [[0, 2.95], [.92, 1.98], [1.9, 1.72], [1.88, 1.6], [.85, 1.82], [0, 2.72], [-.85, 1.82], [-1.88, 1.6], [-1.9, 1.72], [-.92, 1.98]].forEach(([x, y], i) => sayap[i ? 'lineTo' : 'moveTo'](x, y)); sayap.closePath();
      return [...kisi(4, 3, 1.05, .75).map(([x, z]) => Q('#9A9A94', .2, .3, .2, [x, .15, z], undefined, .03)), Q(KAYU, 2.6, .12, 2, [0, .36, 0]), B(new THREE.BoxGeometry(2.3, 1.25, 1.7, 18, 9, 12), bilik, [0, 1.02, 0]), B(datar([[-1, 0], [1, 0], [0, 1.08]], 1.66, 0), '#DDBB7C', [0, 1.62, 0]),
        ...[-1.13, -.4, .4, 1.13].map(x => Q(TUA, .09, 1.3, .07, [x, 1.02, .87], undefined, 0)), Q(TUA, 2.35, .08, .07, [0, 1.62, .87], undefined, 0), ...jendela(TUA, -.77, 1.1, .87, .48, .52, '#F6E2B4'), ...jendela(TUA, .77, 1.1, .87, .48, .52, '#F6E2B4'), Q(TUA, .62, 1.08, .06, [0, .94, .88], undefined, 0), Q('#8E5D35', .48, .98, .07, [0, .92, .89], undefined, 0),
        B(datar(sayap, 2.35, 0), (x, y, z) => Math.sin(z * 15) > .1 ? '#5B463C' : '#6E564A', [0, 0, 0]), ...[-1, 1].flatMap(s => [1.18, -1.18].map(z => Q('#3F302A', .09, .85, .07, [s * .17, 3.05, z], [0, 0, -s * .72], 0))), Q('#3F302A', .1, .09, 2.4, [0, 2.96, 0], undefined, 0), ...tangga(MUDA, .7, .36, .95, 0, 2)];
    },
    // Joglo: pendapa terbuka dengan atap bertingkat
    joglo: () => {
      const genting = garis('#C2623C', '#A94F2E', 30);
      const tier = ([x1, z1], [x2, z2], y, t) => { const g = limas('#fff', [x1, z1], [x2, z2], y, t); return g; }, warna = (g, w) => { const p = g.attributes.position, c = g.attributes.color, q = new THREE.Color(); for (let i = 0; i < p.count; i++) { q.set(w(0, p.getY(i))); q.toArray(c.array, i * 3); } return g; };
      return [Q('#D8CFBE', 3.6, .2, 2.8, [0, .1, 0]), Q('#C9BEA9', 3.2, .12, 2.4, [0, .25, 0]), ...tiang(TUA, .06, 1.2, [...kisi(5, 2, 1.45, 1.05), [-1.45, 0], [1.45, 0]], .3), ...tiang(KAYU, .1, 1.7, kisi(2, 2, .55, .42), .3), ...kisi(2, 2, .55, .42).map(([x, z]) => Q('#E8B23A', .26, .1, .26, [x, .36, z], undefined, 0)),
        Q(MUDA, 2.6, 1.05, .08, [0, .85, -.85], undefined, 0), ...[-.95, -.32, .32, .95].map(x => Q(TUA, .5, .95, .06, [x, .8, -.8], undefined, .02)), ...[-.95, -.32, .32, .95].map(x => Q('#E8B23A', .3, .3, .05, [x, .95, -.77], undefined, .02)),
        warna(tier([4, 3.15], [2.5, 1.85], 1.42, .3), () => '#A94F2E'), warna(tier([2.6, 1.95], [1.75, 1.1], 1.7, .42), () => '#B85936'), warna(tier([1.75, 1.1], [1.15, .16], 2.1, .95), () => '#C2623C'),
        ...[1.46, 1.52].map((y, i) => Q('#8E4630', 3.98 - i * .3, .03, 3.13 - i * .25, [0, y, 0], undefined, 0)), Q('#8E4630', 1.3, .1, .2, [0, 3.07, 0], undefined, .02), ...[-1, 1].map(s => N('#E8B23A', .08, .26, [s * .62, 3.18, 0], [0, 0, -s * .4], 8)), ...tangga('#C9BEA9', 1.2, .22, 1.35, 0, 2)];
    },
    // Rumah Lamin: panjang, panggung, ukiran Dayak
    lamin: () => {
      const sulur = (x, y, z, s, k = 1) => [C('#FFF6E0', .15 * k, .03, [x, y, z], [0, 0, s > 0 ? 0 : PI], PI * 1.5, 12), C('#E8B23A', .08 * k, .025, [x + s * .2 * k, y + .08 * k, z], [0, 0, s > 0 ? PI : 0], PI * 1.5, 10)];
      return [...tiang(TUA, .07, .95, kisi(8, 3, 2, .55)), Q(KAYU, 4.4, .12, 1.5, [0, .98, 0]), Q('#2B2A2E', 4.1, .85, 1.1, [0, 1.45, -.08], undefined, .02), ...[-1.72, -1.05, 1.05, 1.72].flatMap(x => [...sulur(x - .1, 1.45, .5, 1), S('#E5353F', [x + .13, 1.3, .5], [.05, .05, .02], undefined, 8)]), ...[-1.4, -.68, .68, 1.4].map(x => Q('#E8B23A', .07, .85, .05, [x, 1.45, .49], undefined, 0)), Q(MUDA, .6, .75, .06, [0, 1.4, .5], undefined, .02), ...sulur(-.08, 1.5, .55, 1, .8),
        Q('#E8B23A', 4.4, .07, .06, [0, 1.2, .74], undefined, 0), ...Array.from({ length: 17 }, (_, i) => Q('#E8B23A', .035, .22, .04, [-2.15 + i * .27, 1.1, .74], undefined, 0)).filter((_, i) => i < 7 || i > 9),
        ...atap(garis('#8A5636', '#74452B', 24), { bubung: u => [u * 2.4, 2.75], tepi: u => [u * 2.35, 1.78, .98], nu: 10 }), ...[-1, 1].map(s => B(datar([[-.62, 0], [.62, 0], [0, .8]], .04, 0), '#2B2A2E', [s * 2.06, 1.86, -.02], [0, PI / 2, 0])), Q('#5E3823', 4.8, .08, .1, [0, 2.78, 0], undefined, 0),
        // Ukiran burung enggang di ujung bubungan
        ...[-1, 1].flatMap(s => [K.A.selang('#2B2A2E', [[s * 2.3, 2.75, 0], [s * 2.6, 3, 0], [s * 2.85, 3.3, 0]], .07, t => 1.2 - t * .5, 10), S('#FFF6E0', [s * 2.87, 3.34, 0], [.12, .1, .08], undefined, 10), N('#E8B23A', .07, .34, [s * 3.08, 3.3, 0], [0, 0, -s * 1.8], 8), S('#E5353F', [s * 2.95, 3.44, 0], [.1, .06, .05], undefined, 8)]),
        ...tangga(MUDA, .55, 1, .72, 0, 6), ...[-1, 1].flatMap(s => [T('#2B2A2E', .09, .1, 1.5, [s * .62, .75, 1.4], undefined, 8), S('#E8B23A', [s * .62, 1.55, 1.4], .13, undefined, 10), ...[.4, .8, 1.2].map((y, i) => T(['#E5353F', '#FFF6E0', '#E8B23A'][i], .105, .105, .1, [s * .62, y, 1.4], undefined, 8))])];
    },
    // Candi Bentar: gerbang terbelah dua
    bentar: () => {
      const b = [Q('#A9A49C', 3.7, .18, 1.6, [0, .09, 0]), ...tangga('#BDB8AF', .8, .2, .75, 0, 2)], T5 = [[1.4, .85, .5], [1.2, .75, .62], [1, .66, .5], [.8, .56, .44], [.6, .46, .4], [.4, .36, .36], [.22, .26, .3]];
      for (const s of [-1, 1]) { let y = .18; const dalam = .34;
        T5.forEach(([l, d, t], i) => { b.push(Q('#C2623C', l, t, d, [s * (dalam + l / 2), y + t / 2, 0], undefined, 0), Q('#B9B4AA', l + .09, .1, d + .12, [s * (dalam + (l + .09) / 2), y + t, 0], undefined, 0)); if (i < 6) b.push(N('#B9B4AA', .08, .3, [s * (dalam + l + .02), y + t + .16, d / 2 - .04], [0, 0, -s * .35], 4), N('#B9B4AA', .08, .3, [s * (dalam + l + .02), y + t + .16, -d / 2 + .04], [0, 0, -s * .35], 4)); if (i < 4) b.push(Q('#D9D4C8', l * .42, t * .55, .06, [s * (dalam + l * .52), y + t * .48, d / 2], undefined, .02), S('#C2623C', [s * (dalam + l * .52), y + t * .48, d / 2 + .04], [l * .1, t * .16, .03], undefined, 8)); y += t; });
        b.push(N('#B9B4AA', .1, .35, [s * (dalam + .12), y + .2, 0], undefined, 4), Q('#A9A49C', .7, .7, .5, [s * 2.1, .5, 0], undefined, .02), Q('#C2623C', .72, .2, .52, [s * 2.1, .5, 0], undefined, 0), Q('#B9B4AA', .84, .1, .62, [s * 2.1, .88, 0], undefined, 0));
        // Kain poleng dan bunga
        b.push(Q('#FFF6E0', 1.43, .26, .88, [s * 1.05, .45, 0], undefined, 0), ...Array.from({ length: 7 }, (_, i) => Q('#2B2A2E', .1, .12, .02, [s * (.44 + i * .2), .45 + (i % 2 ? .06 : -.06), .45], undefined, 0)), S('#FF6FA3', [s * .5, .8, .47], .07, undefined, 8), S('#FFC629', [s * .62, .78, .47], .06, undefined, 8)); }
      return b;
    },
    // Mbaru Niang: kerucut jerami
    niang: () => [T('#A9A49C', 1.62, 1.72, .2, [0, .1, 0], undefined, 30), T(KAYU, 1.38, 1.38, .4, [0, .38, 0], undefined, 26), G((x, y) => Math.sin(y * 13 + Math.sin(Math.atan2(x, 1) * 9) * .4) > .1 ? '#8D7355' : '#7A6248', [[1.62, .36], [1.5, .62], [1.2, 1.15], [.85, 1.85], [.5, 2.6], [.2, 3.25], [.001, 3.5]], undefined, 40), G('#5E4A38', [[1.66, .32], [1.66, .42], [1.5, .46]], undefined, 40), ...[.95, 1.7, 2.45].map((y, i) => C('#B79A72', [1.335, .925, .575][i], .035, [0, y, 0], [PI / 2, 0, 0])),
      Q('#5E4A38', .78, .95, .5, [0, .68, 1.18], undefined, .05), Q('#2F211B', .5, .72, .1, [0, .6, 1.42], undefined, .02), limas('#9A7F5E', [1.05, .7], [.3, .5], 1.1, .3).translate(0, 0, 1.2), T(TUA, .035, .035, .6, [0, 3.7, 0], undefined, 6), Q(TUA, .5, .05, .05, [0, 3.85, 0], [0, 0, .25], 0), Q(TUA, .5, .05, .05, [0, 3.85, 0], [0, 0, -.25], 0), ...tangga('#BDB8AF', .7, .2, 1.55, 0, 2)],
    // Tongkonan: atap perahu dan tanduk kerbau. Muka rumah diputar sedikit supaya keduanya terlihat
    tongkonan: () => geser([...tiang('#6A3A28', .075, .9, kisi(3, 5, .55, 1.1)), Q('#8E3B28', 1.4, .12, 2.6, [0, .92, 0]), Q('#2F2422', 1.3, .95, 2.5, [0, 1.42, 0], undefined, 0), ...[1, -1].flatMap(s => [.62, .02, -.58].map(z => Q('#C2432E', .04, .3, .5, [s * .66, 1.42, z + .1], undefined, 0))), ...[-.36, .36].map(x => Q('#C2432E', .36, .34, .04, [x, 1.3, 1.26], undefined, 0)), ...[[-.36, 1.3], [.36, 1.3]].map(([x, y]) => C('#E8B23A', .09, .025, [x, y, 1.29], undefined, PI * 2, 12)), Q('#E8B23A', 1.3, .06, .04, [0, 1.56, 1.27], undefined, 0), Q('#FFF6E0', 1.3, .05, .04, [0, 1.06, 1.27], undefined, 0),
      B(datar([[-.62, 1.85], [.62, 1.85], [0, 2.78]], .06, 0), (x, y) => Math.sin(x * 22) * Math.sin(y * 16) > .2 ? '#E8B23A' : '#B53A28', [0, 0, 1.3]),
      ...geser(atap((x, y, z) => Math.sin(z * 11) > .75 ? '#8A4A36' : '#B0563C', { bubung: u => [u * 2.55, 2.72 + 1.05 * u * u], tepi: u => [u * 1.75, 1.72 + .62 * u * u * u * u, .98], cekung: .06 }), g => g.rotateY(PI / 2)), Q('#6A3A28', .1, 2.7, .1, [0, 1.35, 1.95], undefined, 0),
      ...[0, 1, 2, 3, 4].flatMap(i => [K.A.selang('#F1E6CE', [[-.42 + i * .03, 1.02 + i * .32, 2.08], [-.24, .84 + i * .32, 2.1], [0, .8 + i * .32, 2.08], [.24, .84 + i * .32, 2.1], [.42 - i * .03, 1.02 + i * .32, 2.08]], .045, t => .35 + .9 * Math.sin(t * PI), 14)]), S('#2F2422', [0, 2.35, 2.08], [.13, .19, .13]), ...[-1, 1].map(s => K.A.selang('#F1E6CE', [[s * .08, 2.48, 2.08], [s * .32, 2.5, 2.1], [s * .46, 2.72, 2.08]], .045, t => 1.1 - t * .8, 8))], g => g.rotateY(.88)),
    // Walewangko: panggung dengan sepasang tangga
    walewangko: () => {
      const naik = s => Array.from({ length: 7 }, (_, i) => Q(MUDA, .19, .1, .5, [s * (.5 + i * .19), .98 - i * .135, 1.12], undefined, 0)), pagar = (x1, x2, z) => [Q('#FFF6E0', x2 - x1, .06, .05, [(x1 + x2) / 2, 1.36, z], undefined, 0), ...Array.from({ length: Math.round((x2 - x1) / .17) }, (_, i) => Q('#FFF6E0', .04, .32, .04, [x1 + .08 + i * .17, 1.2, z], undefined, 0))];
      return [...tiang('#EFE4CB', .08, 1, kisi(5, 3, 1.45, .75)), Q(KAYU, 3.3, .12, 1.95, [0, 1.02, .05]), Q('#D99A5C', 2.9, 1, 1.2, [0, 1.55, -.25], undefined, 0), ...papan('#D99A5C', 2.9, 1, .05, [0, 1.55, .36], 16, '#CB8A4C'), ...[-1.05, -.6, .6, 1.05].flatMap(x => jendela('#FFF6E0', x, 1.6, .39, .32, .5, '#58A9B7')), ...jendela('#FFF6E0', 0, 1.48, .39, .46, .8, '#7A4A2A'), ...tiang('#FFF6E0', .05, .98, kisi(5, 1, 1.55, 0).map(([x]) => [x, .95]), 1.08), ...pagar(-1.6, -.45, .97), ...pagar(.45, 1.6, .97),
        Q(MUDA, 1, .1, .5, [0, 1.02, 1.12], undefined, 0), ...naik(1), ...naik(-1), ...pagar(-.45, .45, 1.36), ...[-1, 1].map(s => Q('#FFF6E0', 1.6, .06, .05, [s * 1.15, .84, 1.36], [0, 0, -s * .617], 0)),
        limas('#8C6A48', [3.75, 2.5], [2.6, 1.2], 2.03, .45), limas('#A17B54', [2.6, 1.2], [1.7, .12], 2.48, .62), B(datar([[-.5, 0], [.5, 0], [0, .5]], .5, 0), '#D99A5C', [0, 2.1, .95]), ...geser(atap('#8C6A48', { bubung: u => [u * .45, .62], tepi: u => [u * .45, 0, .68], nu: 2, nv: 2 }), g => g.rotateY(PI / 2).translate(0, 2.06, .95)), T('#FFF6E0', .13, .13, .05, [0, 2.28, 1.23], [PI / 2, 0, 0], 14)];
    },
    // Honai: bulat dengan atap jerami
    honai: () => [T('#9A9A94', 1.3, 1.36, .1, [0, .05, 0], undefined, 28), ...Array.from({ length: 34 }, (_, i) => { const a = i / 34 * PI * 2; return Q(i % 2 ? '#A97243' : '#94603A', .23, 1.05, .1, [Math.sin(a) * 1.17, .6, Math.cos(a) * 1.17], [0, a, 0], .02); }), ...[.45, .85].map(y => C(TUA, 1.23, .035, [0, y, 0], [PI / 2, 0, 0], undefined, 32)),
      G((x, y) => Math.sin(y * 17 + x * 2) > 0 ? JERAMI : '#BE9147', [[1.2, .92], [1.72, .95], [1.68, 1.12], [1.45, 1.55], [1.05, 1.98], [.55, 2.28], [.15, 2.42], [.001, 2.44]], undefined, 38), ...Array.from({ length: 30 }, (_, i) => { const a = i / 30 * PI * 2; return N(i % 3 ? JERAMI : '#B98B42', .13, .34, [Math.sin(a) * 1.67, .92, Math.cos(a) * 1.67], [PI, 0, 0], 5); }), S('#B98B42', [0, 2.46, 0], [.2, .16, .2], undefined, 12), Q(TUA, .72, .86, .1, [0, .52, 1.24], undefined, .03), Q('#2F211B', .5, .72, .1, [0, .46, 1.27], undefined, .02), S('#7A7A76', [.62, .1, 1.5], [.18, .13, .15], undefined, 8), S('#8C8C86', [-.6, .09, 1.52], [.15, .11, .14], undefined, 8)]
  });
})();
