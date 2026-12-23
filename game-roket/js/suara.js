// Musik dan efek suara dibuat langsung dengan Web Audio, jadi tidak ada berkas suara.
'use strict';
K.suara = (() => {
  let ac, induk, musik, senyap = false, jadwal, langkah = 0, suaraId = null;
  try { senyap = localStorage.getItem('roket-senyap') === '1'; } catch { /* penyimpanan diblokir */ }
  const nada = (f, saat, lama, kuat = .2, tipe = 'triangle', ke = induk, sampai) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, saat);
    if (sampai) o.frequency.exponentialRampToValueAtTime(sampai, saat + lama);
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .008); g.gain.exponentialRampToValueAtTime(.0008, saat + lama);
    o.connect(g).connect(ke); o.start(saat); o.stop(saat + lama + .02);
  };
  const petik = (f, saat, kuat) => { nada(f, saat, 1.3, kuat, 'sine', musik); nada(f * 2, saat + .34, .8, kuat * .28, 'sine', musik); nada(f * 3, saat, .2, kuat * .18, 'sine', musik); }; // gema pelan, seperti di angkasa
  const N = i => 261.63 * 2 ** (([0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12); // pentatonik
  const lagu = [5, , , 8, , , 10, , 9, , 8, , 7, , , , 6, , , 8, , , 11, , 10, , 9, , 8, , , ,
    10, , , 12, , , 13, , 12, , 10, , 9, , , , 8, , 9, , 10, , 7, , 8, , , , 5, , , ,];
  const bas = [0, 2, 3, 2, 1, 3, 4, 3, 0, 2, 3, 2, 3, 1, 0, 0];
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
  // Desis dan dentum: bunyi acak yang disaring. Dipakai untuk mesin roket dan tabrakan
  let derau;
  const desis = (saat, lama, kuat, f, tipe = 'bandpass', q = 1) => {
    if (!derau) { derau = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = derau; s.loop = true; a.type = tipe; a.frequency.value = f; a.Q.value = q;
    g.gain.setValueAtTime(0, saat); g.gain.linearRampToValueAtTime(kuat, saat + .01); g.gain.exponentialRampToValueAtTime(.0008, saat + lama); s.connect(a).connect(g).connect(induk); s.start(saat, Math.random() * .5); s.stop(saat + lama + .02);
  };
  const E = {
    ambil: (s, n) => { nada(N(8 + n % 8), s, .28, .13, 'sine'); nada(N(13 + n % 8), s + .05, .2, .06, 'sine'); },
    cincin: s => [8, 10, 12, 15].forEach((n, i) => nada(N(n), s + i * .06, .5, .12, 'triangle')),
    tabrak: s => { nada(150, s, .3, .3, 'sine', induk, 70); desis(s, .18, .2, 500); },
    roket: s => { desis(s, 1.5, .3, 420, 'lowpass'); desis(s + .1, 1.1, .1, 1500); nada(110, s, 1.2, .16, 'sawtooth', musik, 330); },
    datang: s => [12, 10, 8].forEach((n, i) => nada(N(n), s + i * .11, .5, .09, 'sine')),
    hitung: (s, n) => nada(n ? 523 : 1047, s, n ? .25 : .7, .2, 'triangle'),
    keliru: s => { nada(300, s, .16, .16, 'triangle'); nada(250, s + .14, .22, .16, 'triangle'); },
    hore: s => [5, 7, 8, 10, 8, 10, 12].forEach((n, i) => { nada(N(n), s + i * .12, .5, .2); nada(N(n - 5), s + i * .12, .4, .1); }),
    piala: s => [[5, 0], [5, .14], [5, .28], [8, .42], [7, .7], [8, .84], [10, 1]].forEach(([n, d]) => { const l = d === 1 ? 1.3 : .3; [0, -3, -5].forEach(q => nada(N(n + q), s + d, l, .13)); nada(N(n + 5), s + d, l, .06, 'sine'); }),
    letus: s => nada(700, s, .3, .1, 'sine', induk, 90),
    benar: s => [1047, 1319, 1568, 2093].forEach((f, i) => nada(f, s + i * .05, .5, .12, 'sine'))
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
    ganti() { senyap = !senyap; try { localStorage.setItem('roket-senyap', senyap ? '1' : '0'); } catch { /* abaikan */ } atur(); return senyap; }
  };
})();
