// Musik dan efek suara dibuat langsung dengan Web Audio, jadi tidak ada berkas suara.
'use strict';
K.suara = (() => {
  let ac, induk, musik, senyap = false, jadwal, langkah = 0, suaraId = null;
  try { senyap = localStorage.getItem('coaster-senyap') === '1'; } catch { /* penyimpanan diblokir */ }
  const nada = (f, saat, lama, kuat = .2, tipe = 'triangle', ke = induk, sampai) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, saat);
    if (sampai) o.frequency.exponentialRampToValueAtTime(sampai, saat + lama);
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .008); g.gain.exponentialRampToValueAtTime(.0008, saat + lama);
    o.connect(g).connect(ke); o.start(saat); o.stop(saat + lama + .02);
  };
  const petik = (f, saat, kuat) => { nada(f, saat, .9, kuat, 'sine', musik); nada(f * 4, saat, .12, kuat * .25, 'sine', musik); };
  const N = i => 261.63 * 2 ** (([0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12); // pentatonik
  const lagu = [5, , 8, 7, 8, , 5, , 6, , 9, 8, 9, , 6, , 7, , 10, 9, 10, 9, 8, 7, 8, , 7, 6, 5, , , ,
    10, , 10, 8, 9, , 9, 7, 8, , 8, 6, 7, , , , 5, 6, 7, 8, 9, , 7, , 8, 9, 10, 8, 10, , , , ,];
  const bas = [0, 2, 1, 3, 2, 4, 3, 0, 3, 2, 1, 2, 0, 2, 3, 0];
  let berikut = 0;
  const putar = () => {
    while (berikut < ac.currentTime + .3) {
      const i = langkah % 64;
      if (lagu[i] !== undefined) petik(N(lagu[i]), berikut, .13);
      if (i % 4 === 0) nada(N(bas[i / 4] - 5), berikut, .5, .16, 'triangle', musik);
      if (i % 4 === 2) petik(N(bas[(i - 2) / 4] + 2), berikut, .05);
      berikut += .15; langkah++;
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
    pasang: (s, n = 0) => { dung(s, 170, .34); kayu(s, N(5 + n % 9), .3); nada(N(10 + n % 9), s + .05, .4, .08, 'sine'); }, // nada naik tiap potongan rel
    lepas: s => { nada(620, s, .16, .13, 'triangle', induk, 330); kayu(s + .04, 300, .12); },
    keliru: s => { nada(300, s, .16, .16, 'triangle'); nada(250, s + .14, .22, .16, 'triangle'); },
    sambung: s => [0, 1, 2, 4].forEach((n, i) => { nada(N(8 + n), s + i * .08, .5, .16); nada(N(3 + n), s + i * .08, .4, .1); }),
    peluit: s => [0, .22].forEach((d, i) => [660, 830, 990].forEach(f => nada(f, s + d, i ? .5 : .14, .08, 'square'))),
    rantai: s => { kayu(s, 210 + Math.random() * 30, .13); desis(s, .03, .1, 2600); },
    wii: s => { for (const [f, d] of [[620, 0], [780, .05], [930, .1]]) { nada(f, s + d, .32, .07, 'triangle', induk, f * 1.55); nada(f * 1.55, s + d + .3, .5, .06, 'triangle', induk, f * 1.05); } },
    byur: s => { desis(s, .9, .5, 900, 'lowpass'); desis(s + .05, .6, .22, 3200); },
    turbo: s => { desis(s, .8, .34, 1500); nada(180, s, .6, .16, 'sawtooth', induk, 720); },
    bintang: s => [1047, 1319, 1568].forEach((f, i) => nada(f, s + i * .06, .5, .14, 'sine')),
    benar: s => [1047, 1319, 1568, 2093].forEach((f, i) => nada(f, s + i * .05, .5, .12, 'sine')),
    hore: s => [5, 7, 8, 10, 8, 10, 12].forEach((n, i) => { nada(N(n), s + i * .12, .5, .2); nada(N(n - 5), s + i * .12, .4, .1); }),
    piala: s => [[5, 0], [5, .14], [5, .28], [8, .42], [7, .7], [8, .84], [10, 1]].forEach(([n, d]) => { const l = d === 1 ? 1.3 : .3; [0, -3, -5].forEach(q => nada(N(n + q), s + d, l, .13)); nada(N(n + 5), s + d, l, .06, 'sine'); }),
    letus: s => nada(700, s, .3, .1, 'sine', induk, 90)
  };
  // Deru angin selama naik kereta: makin kencang makin keras
  let angin;
  const deru = v => {
    if (!ac) return; if (!angin) { if (!v) return; desis(ac.currentTime, .01, .001, 500); const s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = derau; s.loop = true; a.type = 'bandpass'; a.Q.value = .6; g.gain.value = 0; s.connect(a).connect(g).connect(induk); s.start(); angin = { a, g }; }
    angin.g.gain.setTargetAtTime(v * v * .34, ac.currentTime, .12); angin.a.frequency.setTargetAtTime(260 + v * 900, ac.currentTime, .12);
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
    deru,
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
    ganti() { senyap = !senyap; try { localStorage.setItem('coaster-senyap', senyap ? '1' : '0'); } catch { /* abaikan */ } atur(); return senyap; }
  };
})();
