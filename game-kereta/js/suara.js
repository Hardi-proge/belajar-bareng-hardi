// Musik dan efek suara dibuat langsung dengan Web Audio, jadi tidak ada berkas suara.
'use strict';
K.suara = (() => {
  let ac, induk, musik, senyap = false, jadwal, langkah = 0, suaraId = null;
  try { senyap = localStorage.getItem('kereta-senyap') === '1'; } catch { /* penyimpanan diblokir */ }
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
  // Desis dan dentum: bunyi acak yang disaring. Dipakai untuk uap, kepingan logam, dan gendang
  let derau;
  const desis = (saat, lama, kuat, f, tipe = 'bandpass', q = 1) => {
    if (!derau) { derau = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = derau; s.loop = true; a.type = tipe; a.frequency.value = f; a.Q.value = q;
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .01); g.gain.exponentialRampToValueAtTime(.0008, saat + lama); s.connect(a).connect(g).connect(induk); s.start(saat, Math.random() * .5); s.stop(saat + lama + .02);
  };
  // Tiruan bunyi alat musik daerah
  const dung = (s, f, k = .5) => { nada(f, s, .35, k, 'sine', induk, f * .55); desis(s, .06, k * .3, 900); }, tak = (s, k = .3) => { nada(420, s, .1, k, 'triangle', induk, 260); desis(s, .05, k * .6, 2200); };
  const logam = (s, f, lama, k) => [1, 2.01, 2.74, 4.1].forEach((q, i) => nada(f * q, s, lama / (1 + i * .5), k / (1 + i * 1.6), 'sine')), kayu = (s, f, k = .28) => { nada(f, s, .3, k, 'sine'); nada(f * 3.9, s, .06, k * .4, 'sine'); };
  const ALAT = {
    talempong: s => [5, 7, 8, 7, 9, 8].forEach((n, i) => logam(s + i * .17, N(n), .7, .16)), gamolan: s => [5, 7, 8, 10, 8, 7].forEach((n, i) => kayu(s + i * .15, N(n) * 1.5)),
    angklung: s => [5, 7, 8].forEach((n, i) => { for (let k = 0; k < 9; k++) { nada(N(n), s + i * .5 + k * .05, .12, .13, 'triangle'); nada(N(n) * 2, s + i * .5 + k * .05, .09, .06, 'sine'); } }),
    gong: s => { logam(s, 82, 3, .5); nada(84, s, 2.8, .3, 'sine'); }, sampe: s => [5, 8, 9, 8, 10, 9].forEach((n, i) => { nada(N(n) / 2, s + i * .2, .7, .26, 'triangle'); nada(N(n), s + i * .2, .4, .06, 'sawtooth'); }),
    cengceng: s => [0, .18, .27, .36, .54, .72].forEach(d => { desis(s + d, .3, .3, 6500, 'highpass'); nada(2900, s + d, .2, .05, 'square'); }), sasando: s => [5, 7, 8, 10, 12, 10, 13].forEach((n, i) => { nada(N(n), s + i * .13, 1.1, .2, 'sine'); nada(N(n) * 2, s + i * .13, .6, .07, 'triangle'); }),
    ganrang: s => [[0, 1], [.2, 0], [.3, 0], [.45, 1], [.65, 0], [.8, 1]].forEach(([d, b]) => b ? dung(s + d, 130) : tak(s + d)), kolintang: s => [5, 6, 7, 8, 9, 10].forEach((n, i) => [0, .06].forEach(d => kayu(s + i * .16 + d, N(n), .22))), tifa: s => [0, .24, .36, .6, .84].forEach((d, i) => dung(s + d, i % 2 ? 210 : 165, .42))
  };
  const E = {
    alat: (s, id) => ALAT[id]?.(s),
    peluit: s => [0, .32].forEach((d, i) => [622, 740, 932].forEach(f => { nada(f, s + d, i ? .75 : .24, .085, 'triangle'); nada(f * 1.005, s + d, i ? .7 : .22, .05, 'square'); })),
    cus: s => desis(s, .13, .16, 1400, 'bandpass', .8),
    rem: s => { desis(s, .9, .12, 3200, 'highpass'); nada(1500, s, .5, .02, 'sine', induk, 1100); },
    keliru: s => { nada(300, s, .16, .16, 'triangle'); nada(250, s + .14, .22, .16, 'triangle'); },
    hore: s => [5, 7, 8, 10, 8, 10, 12].forEach((n, i) => { nada(N(n), s + i * .12, .5, .2); nada(N(n - 5), s + i * .12, .4, .1); }),
    piala: s => [[5, 0], [5, .14], [5, .28], [8, .42], [7, .7], [8, .84], [10, 1]].forEach(([n, d]) => { const l = d === 1 ? 1.3 : .3; [0, -3, -5].forEach(q => nada(N(n + q), s + d, l, .13)); nada(N(n + 5), s + d, l, .06, 'sine'); }),
    letus: s => nada(700, s, .3, .1, 'sine', induk, 90),
    benar: s => [1047, 1319, 1568, 2093].forEach((f, i) => nada(f, s + i * .05, .5, .12, 'sine')),
    lonceng: s => [0, .22, .44].forEach(d => { nada(1568, s + d, .6, .16, 'sine'); nada(2350, s + d, .35, .07, 'sine'); })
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
    ganti() { senyap = !senyap; try { localStorage.setItem('kereta-senyap', senyap ? '1' : '0'); } catch { /* abaikan */ } atur(); return senyap; }
  };
})();
