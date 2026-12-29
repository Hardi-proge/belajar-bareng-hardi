// Musik dan efek suara dibuat langsung dengan Web Audio, jadi tidak ada berkas suara.
'use strict';
K.suara = (() => {
  let ac, induk, musik, senyap = false, jadwal, langkah = 0, suaraId = null;
  try { senyap = localStorage.getItem('dokter-senyap') === '1'; } catch { /* penyimpanan diblokir */ }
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
    sapu: s => desis(s, .13, .1, 1500 + Math.random() * 900, 'bandpass', .7),
    palu: s => { kayu(s, 520, .4); desis(s, .07, .4, 2400, 'highpass'); },
    pecah: s => { dung(s, 130, .5); for (let i = 0; i < 4; i++) desis(s + i * .04, .09, .3, 900 + i * 500); },
    tulang: (s, n = 0) => { kayu(s, 620, .3); kayu(s + .09, 820, .25); nada(N(7 + n), s + .16, .5, .12, 'sine'); },
    pasang: (s, n = 0) => { kayu(s, 440, .34); nada(N(6 + n), s + .05, .4, .12, 'sine'); },
    elus: s => nada(660 + Math.random() * 240, s, .16, .05, 'sine'),
    krak: (s, n = 0) => { desis(s, .05, .5, 3000, 'highpass'); desis(s + .05, .08, .3, 1900); kayu(s, 300 + n * 50, .3); },
    nyam: s => { nada(190, s, .1, .3, 'triangle', induk, 130); desis(s + .02, .07, .2, 1500); nada(170, s + .16, .1, .24, 'triangle', induk, 120); desis(s + .18, .07, .16, 1300); },
    busa: s => { const f = 500 + Math.random() * 900; nada(f, s, .09, .09, 'sine', induk, f * 1.7); },
    siram: s => { desis(s, .9, .3, 2600, 'bandpass', .5); desis(s + .1, .8, .16, 5200, 'highpass'); },
    bola: s => { nada(210, s, .2, .4, 'sine', induk, 420); desis(s, .04, .2, 900); },
    cabut: s => { nada(320, s, .14, .3, 'sine', induk, 980); },
    kresek: s => { desis(s, .14, .22, 3000, 'bandpass', .5); desis(s + .12, .12, .16, 2300, 'bandpass', .5); },
    nina: s => [9, 7, 5, 7, 5].forEach((n, i) => nada(N(n), s + i * .32, .8, .09, 'sine')),
    // Suara hewan tiruan: [nada awal, nada akhir, lama, bentuk gelombang, berapa kali, serak]
    hewan: (s, i = 0) => { const [a, b, l, w, n, d] = [[620, 380, .5, 'triangle', 1, 0], [1100, 1500, .08, 'sine', 3, 0], [190, 130, .9, 'sawtooth', 1, .1], [700, 980, .1, 'square', 4, 0], [150, 105, .9, 'sawtooth', 1, .15], [430, 300, .14, 'sawtooth', 3, .1], [260, 420, .35, 'triangle', 3, 0], [420, 760, .7, 'sawtooth', 1, .1], [300, 220, .3, 'sine', 2, .1], [240, 190, .5, 'sine', 1, .35], [220, 180, .4, 'sine', 1, .1], [900, 520, .16, 'triangle', 4, 0], [480, 620, .2, 'sawtooth', 3, 0], [150, 90, .8, 'sawtooth', 1, .3], [420, 390, .35, 'sine', 2, 0], [130, 70, 1, 'sawtooth', 1, .4], [520, 420, .3, 'triangle', 2, 0], [170, 110, .5, 'sawtooth', 2, .3], [120, 62, 1.2, 'sawtooth', 1, .45], [760, 1050, .4, 'sawtooth', 2, 0]][i]; for (let k = 0; k < n; k++) { const t = s + k * (l + .07); nada(a, t, l, w === 'sine' ? .22 : w === 'triangle' ? .2 : .1, w, induk, b); if (d) desis(t, l, d, 480, 'lowpass'); } },
    detak: s => { nada(82, s, .16, .9, 'sine', induk, 50); nada(300, s, .05, .12, 'sine'); nada(70, s + .17, .16, .6, 'sine', induk, 45); },
    bip: (s, n = 0) => nada(900 + n * 400, s, .1, .1, 'square'),
    tuang: s => { const f = 380 + Math.random() * 260; nada(f, s, .1, .12, 'sine', induk, f * 1.5); },
    kuman: s => { nada(900, s, .16, .16, 'triangle', induk, 240); desis(s, .08, .16, 2600); },
    dingin: s => [2093, 1760, 1568, 1319].forEach((f, i) => nada(f, s + i * .09, .4, .07, 'sine')),
    tumbuh: s => [0, 2, 4, 6, 8, 10].forEach((n, i) => nada(N(n + 3), s + i * .06, .3, .13, 'triangle')),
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
    ganti() { senyap = !senyap; try { localStorage.setItem('dokter-senyap', senyap ? '1' : '0'); } catch { /* abaikan */ } atur(); return senyap; }
  };
})();
