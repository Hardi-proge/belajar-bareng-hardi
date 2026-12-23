// Musik dan efek suara dibuat langsung dengan Web Audio, jadi tidak ada berkas suara.
'use strict';
K.suara = (() => {
  let ac, induk, musik, senyap = false, jadwal, langkah = 0, suaraId = null;
  try { senyap = localStorage.getItem('koki-senyap') === '1'; } catch { /* penyimpanan diblokir */ }
  const nada = (f, saat, lama, kuat = .2, tipe = 'triangle', ke = induk, sampai) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, saat);
    if (sampai) o.frequency.exponentialRampToValueAtTime(sampai, saat + lama);
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .008); g.gain.exponentialRampToValueAtTime(.0008, saat + lama);
    o.connect(g).connect(ke); o.start(saat); o.stop(saat + lama + .02);
  };
  const petik = (f, saat, kuat) => { nada(f, saat, .9, kuat, 'sine', musik); nada(f * 4, saat, .12, kuat * .25, 'sine', musik); };
  const N = i => 261.63 * 2 ** (([0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12); // pentatonik
  const lagu = [5, , 7, , 8, 7, 5, , 6, , 8, , 9, , , , 10, , 9, 8, 7, , 8, , 6, 7, 6, , 5, , , ,
    8, , 8, 9, 10, , 8, , 9, , 7, , 8, , , , 7, , 7, 8, 9, 8, 7, , 6, , 8, , 5, , , ,];
  const bas = [0, 2, 0, 3, 4, 2, 3, 0, 2, 4, 3, 3, 4, 2, 3, 0];
  let berikut = 0;
  const putar = () => {
    while (berikut < ac.currentTime + .3) {
      const i = langkah % 64;
      if (lagu[i] !== undefined) petik(N(lagu[i]), berikut, .13);
      if (i % 4 === 0) nada(N(bas[i / 4] - 5), berikut, .5, .16, 'triangle', musik);
      if (i % 4 === 2) petik(N(bas[(i - 2) / 4] + 2), berikut, .05);
      berikut += .17; langkah++;
    }
  };
  // Desis dan dentum: bunyi acak yang disaring. Dipakai untuk debu, dentuman, dan roket
  let derau;
  const desis = (saat, lama, kuat, f, tipe = 'bandpass', q = 1) => {
    if (!derau) { derau = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = derau; s.loop = true; a.type = tipe; a.frequency.value = f; a.Q.value = q;
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .01); g.gain.exponentialRampToValueAtTime(.0008, saat + lama); s.connect(a).connect(g).connect(induk); s.start(saat, Math.random() * .5); s.stop(saat + lama + .02);
  };
  const kayu = (s, f, k = .28) => { nada(f, s, .3, k, 'sine'); nada(f * 3.9, s, .06, k * .4, 'sine'); }, dung = (s, f, k = .5) => { nada(f, s, .35, k, 'sine', induk, f * .55); desis(s, .06, k * .3, 900); };
  const E = {
    ambil: s => nada(520, s, .12, .14, 'sine', induk, 760),
    potong: (s, n = 0) => { desis(s, .05, .4, 2600, 'highpass'); kayu(s + .01, 210, .4); nada(N(7 + n), s + .05, .4, .1, 'sine'); },
    cemplung: (s, n = 0) => { nada(260, s, .16, .3, 'sine', induk, 720); desis(s, .18, .12, 1400); nada(N(7 + n), s + .06, .4, .09, 'sine'); },
    taruh: (s, n = 0) => { kayu(s, 380, .22); nada(N(7 + n), s + .04, .4, .1, 'sine'); },
    balik: s => { desis(s, .5, .3, 3800, 'highpass'); nada(420, s, .2, .12, 'sine', induk, 820); },
    ulek: s => { desis(s, .11, .14, 900 + Math.random() * 700, 'bandpass', .8); dung(s, 120, .12); },
    lipat: (s, n = 0) => { desis(s, .2, .2, 1800, 'bandpass', .6); nada(N(7 + n), s + .1, .35, .1, 'sine'); },
    kipas: s => desis(s, .24, .16, 620, 'bandpass', .6),
    kresek: s => desis(s, .05, .07, 5200, 'highpass'),
    nyam: s => { nada(190, s, .1, .3, 'triangle', induk, 130); desis(s + .02, .07, .2, 1500); nada(170, s + .16, .1, .24, 'triangle', induk, 120); desis(s + .18, .07, .16, 1300); },
    pedas: s => { desis(s, 1.1, .35, 700, 'lowpass'); nada(320, s, .9, .16, 'sawtooth', induk, 900); },
    asam: s => { nada(900, s, .5, .14, 'triangle', induk, 1500); nada(1500, s + .4, .3, .1, 'triangle', induk, 700); },
    ting: s => { nada(1568, s, .5, .13, 'sine'); nada(2093, s + .08, .5, .1, 'sine'); },
    keliru: s => { nada(300, s, .16, .16, 'triangle'); nada(250, s + .14, .22, .16, 'triangle'); },
    hore: s => [5, 7, 8, 10, 8, 10, 12].forEach((n, i) => { nada(N(n), s + i * .12, .5, .2); nada(N(n - 5), s + i * .12, .4, .1); }),
    piala: s => [[5, 0], [5, .14], [5, .28], [8, .42], [7, .7], [8, .84], [10, 1]].forEach(([n, d]) => { const l = d === 1 ? 1.3 : .3; [0, -3, -5].forEach(q => nada(N(n + q), s + d, l, .13)); nada(N(n + 5), s + d, l, .06, 'sine'); }),
    letus: s => nada(700, s, .3, .1, 'sine', induk, 90),
    benar: s => [1047, 1319, 1568, 2093].forEach((f, i) => nada(f, s + i * .05, .5, .12, 'sine')),
    lonceng: s => [0, .22, .44].forEach(d => { nada(1568, s + d, .6, .16, 'sine'); nada(2350, s + d, .35, .07, 'sine'); })
  };
  // Bunyi yang berlangsung selama tombol ditahan atau masakan mendesis: goreng, tuang, api
  const RUPA = { goreng: ['highpass', 3400], tuang: ['bandpass', 950], arang: ['lowpass', 420] }, terus = {};
  const bunyiTerus = (nama, kuat) => {
    if (!ac) return; let q = terus[nama];
    if (!q) { if (!kuat) return; desis(ac.currentTime, .02, .001, 800); const s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = derau; s.loop = true; [a.type, a.frequency.value] = RUPA[nama]; g.gain.value = 0; s.connect(a).connect(g).connect(induk); s.start(); q = terus[nama] = { g, k: 0 }; }
    if (Math.abs(q.k - kuat) > .004) { q.k = kuat; q.g.gain.setTargetAtTime(kuat, ac.currentTime, .06); }
  };
  const cariSuara = () => { suaraId = speechSynthesis.getVoices().find(v => /^(id|in)([-_]|$)/i.test(v.lang)) || null; };
  if ('speechSynthesis' in window) { cariSuara(); speechSynthesis.addEventListener?.('voiceschanged', cariSuara); }
  const atur = () => { if (induk) induk.gain.setTargetAtTime(senyap ? 0 : .8, ac.currentTime, .03); if (senyap && 'speechSynthesis' in window) speechSynthesis.cancel(); };
  return {
    mulai() { // harus dipanggil dari sentuhan/klik
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      if (!ac) {
        ac = new A(); induk = ac.createGain(); musik = ac.createGain(); musik.gain.value = .55;
        induk.gain.value = senyap ? 0 : .8; musik.connect(induk); induk.connect(ac.destination);
      }
      ac.resume(); berikut = ac.currentTime + .1;
      clearInterval(jadwal); jadwal = setInterval(putar, 100);
    },
    jeda() { clearInterval(jadwal); jadwal = 0; ac?.suspend(); if ('speechSynthesis' in window) speechSynthesis.cancel(); },
    main(nama, n) { if (ac && !senyap && ac.state === 'running') E[nama](ac.currentTime, n); },
    terus: bunyiTerus,
    // Dibacakan hanya bila perangkat punya suara bahasa Indonesia
    get adaUcapan() { return !!suaraId; },
    siap() { ac?.resume(); }, // efek suara tetap terdengar di buku tanpa musik
    ucap(teks) {
      if (senyap || !suaraId) return;
      speechSynthesis.cancel(); if (!teks) return;
      const u = new SpeechSynthesisUtterance(teks); u.voice = suaraId; u.lang = suaraId.lang; u.pitch = 1.25; u.rate = .95;
      speechSynthesis.speak(u);
    },
    get senyap() { return senyap; },
    ganti() { senyap = !senyap; try { localStorage.setItem('koki-senyap', senyap ? '1' : '0'); } catch { /* abaikan */ } atur(); return senyap; }
  };
})();
