// Musik dan efek suara dibuat langsung dengan Web Audio, jadi tidak ada berkas suara.
'use strict';
K.suara = (() => {
  let ac, induk, musik, senyap = false, jadwal, langkah = 0, suaraId = null;
  try { senyap = localStorage.getItem('kebun-senyap') === '1'; } catch { /* penyimpanan diblokir */ }
  const nada = (f, saat, lama, kuat = .2, tipe = 'triangle', ke = induk, sampai) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, saat);
    if (sampai) o.frequency.exponentialRampToValueAtTime(sampai, saat + lama);
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .008); g.gain.exponentialRampToValueAtTime(.0008, saat + lama);
    o.connect(g).connect(ke); o.start(saat); o.stop(saat + lama + .02);
  };
  const petik = (f, saat, kuat) => { nada(f, saat, .9, kuat, 'sine', musik); nada(f * 4, saat, .12, kuat * .25, 'sine', musik); };
  const N = i => 261.63 * 2 ** (([0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12); // pentatonik
  const lagu = [5, , 5, 6, 7, , 5, , 8, , 7, 6, 7, , , , 6, , 6, 7, 8, , 6, , 9, , 8, 7, 6, , , ,
    5, , 7, , 10, , 8, , 9, 8, 7, , 8, , , , 7, 8, 7, 6, 5, , 6, , 7, , 6, , 5, , , ,];
  const bas = [0, 2, 0, 2, 1, 3, 1, 3, 0, 2, 3, 0, 1, 3, 2, 0];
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
  // Desis dan dentum: bunyi acak yang disaring. Dipakai untuk tanah, air, dan ketukan
  let derau;
  const desis = (saat, lama, kuat, f, tipe = 'bandpass', q = 1) => {
    if (!derau) { derau = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = derau; s.loop = true; a.type = tipe; a.frequency.value = f; a.Q.value = q;
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .01); g.gain.exponentialRampToValueAtTime(.0008, saat + lama); s.connect(a).connect(g).connect(induk); s.start(saat, Math.random() * .5); s.stop(saat + lama + .02);
  };
  const kayu = (s, f, k = .28) => { nada(f, s, .3, k, 'sine'); nada(f * 3.9, s, .06, k * .4, 'sine'); }, dung = (s, f, k = .5) => { nada(f, s, .35, k, 'sine', induk, f * .55); desis(s, .06, k * .3, 900); };
  const E = {
    ambil: s => nada(520, s, .12, .14, 'sine', induk, 760),
    tanam: (s, n = 0) => { nada(180, s, .12, .3, 'sine', induk, 110); desis(s, .07, .22, 900); nada(N(5 + n % 10), s + .06, .35, .12, 'sine'); },
    cabut: (s, n = 0) => { nada(260, s, .13, .26, 'sine', induk, 820); desis(s, .08, .16, 1400); nada(N(6 + n % 10), s + .1, .35, .1, 'sine'); },
    taruh: (s, n = 0) => { kayu(s, 380, .3); nada(N(5 + n % 12), s + .03, .3, .1, 'sine'); },
    hitung: (s, n = 0) => { nada(N(4 + n % 15), s, .3, .2, 'triangle'); nada(N(9 + n % 15), s, .18, .06, 'sine'); },
    siram: s => { desis(s, .5, .22, 2600, 'bandpass', .5); desis(s + .05, .4, .12, 5200, 'highpass'); [0, .12, .22].forEach(d => nada(900 + Math.random() * 500, s + d, .08, .05, 'sine', induk, 1700)); },
    usap: (s, n = 0) => nada(N(5 + n), s, .2, .14, 'sine'),
    ikat: s => { desis(s, .12, .3, 2600, 'bandpass', .6); [7, 9, 12].forEach((n, i) => nada(N(n), s + .06 + i * .07, .4, .14, 'triangle')); },
    kupu: s => [8, 10, 11, 13].forEach((n, i) => nada(N(n), s + i * .05, .3, .1, 'sine')),
    nyam: s => { nada(190, s, .1, .3, 'triangle', induk, 130); desis(s + .02, .07, .2, 1500); nada(170, s + .16, .1, .24, 'triangle', induk, 120); desis(s + .18, .07, .16, 1300); },
    dacin: s => { nada(140, s, .4, .16, 'sine', induk, 100); kayu(s, 260, .14); },
    tumbuh: s => [0, 2, 4, 6, 8].forEach((n, i) => nada(N(n + 3), s + i * .05, .3, .12, 'triangle')),
    ting: s => { nada(1568, s, .5, .13, 'sine'); nada(2093, s + .08, .5, .1, 'sine'); },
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
    ganti() { senyap = !senyap; try { localStorage.setItem('kebun-senyap', senyap ? '1' : '0'); } catch { /* abaikan */ } atur(); return senyap; }
  };
})();
