// Musik dan efek suara dibuat langsung dengan Web Audio, jadi tidak ada berkas suara.
'use strict';
K.suara = (() => {
  let ac, induk, musik, senyap = false, jadwal, langkah = 0, suaraId = null;
  try { senyap = localStorage.getItem('kancil-senyap') === '1'; } catch { /* penyimpanan diblokir */ }
  const nada = (f, saat, lama, kuat = .2, tipe = 'triangle', ke = induk, sampai) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, saat);
    if (sampai) o.frequency.exponentialRampToValueAtTime(sampai, saat + lama);
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .008); g.gain.exponentialRampToValueAtTime(.0008, saat + lama);
    o.connect(g).connect(ke); o.start(saat); o.stop(saat + lama + .02);
  };
  const petik = (f, saat, kuat) => { nada(f, saat, .9, kuat, 'sine', musik); nada(f * 4, saat, .12, kuat * .25, 'sine', musik); };
  const N = i => 261.63 * 2 ** (([0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12); // pentatonik
  const lagu = [5, , 7, , 8, 7, 5, , 4, , 5, , 7, , , , 8, , 9, , 8, 7, 5, , 4, 5, 4, , 2, , , ,
    5, , 7, , 8, 7, 5, , 9, , 10, , 9, , 8, , 7, , 8, 7, 5, , 4, , 5, , 5, , 5, , , ,];
  const bas = [0, 0, 2, 2, 3, 3, 2, 2, 0, 0, 3, 3, 2, 4, 0, 0];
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
  const E = {
    lompat: s => nada(320, s, .2, .22, 'sine', induk, 720),
    pantul: s => { nada(180, s, .38, .32, 'sine', induk, 900); nada(270, s + .05, .3, .14, 'triangle', induk, 1300); },
    ambil: s => [7, 9, 12].forEach((n, i) => nada(N(n), s + i * .06, .3, .2)),
    keliru: s => { nada(300, s, .16, .16, 'triangle'); nada(250, s + .14, .22, .16, 'triangle'); },
    hitung: (s, n = 0) => { nada(N(5 + n), s, .5, .26); nada(N(10 + n), s, .4, .1, 'sine'); },
    bintang: s => [10, 12, 14, 17].forEach((n, i) => nada(N(n), s + i * .07, .5, .15, 'sine')),
    papan: (s, n = 0) => nada(190 + n * 14, s, .09, .22, 'square'),
    hore: s => [5, 7, 8, 10, 8, 10, 12].forEach((n, i) => { nada(N(n), s + i * .12, .5, .2); nada(N(n - 5), s + i * .12, .4, .1); }),
    letus: s => nada(700, s, .3, .1, 'sine', induk, 90),
    klik: s => nada(520, s, .1, .2)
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
    ganti() { senyap = !senyap; try { localStorage.setItem('kancil-senyap', senyap ? '1' : '0'); } catch { /* abaikan */ } atur(); return senyap; }
  };
})();
